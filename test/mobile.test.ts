// @vitest-environment happy-dom
import { readFileSync } from 'node:fs'
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import type { Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from '../src/ui/App'

vi.mock('../src/pdf/thumbs', () => ({ thumbnail: async () => 'data:,' }))

const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0])
const css = readFileSync('src/index.css', 'utf8')

let host: HTMLElement
let style: HTMLElement
let root: Root

const resize = (width: number) =>
  (window as unknown as { happyDOM: { setViewport(v: { width: number }): void } }).happyDOM.setViewport({ width })
const button = (label: string) => [...host.querySelectorAll('button')].find(b => b.textContent?.trim() === label)!
const labelHidden = (label: string) => {
  const span = button(label).querySelector('.label')
  return span !== null && getComputedStyle(span).position === 'absolute'
}
const display = (selector: string) => getComputedStyle(host.querySelector(selector)!).display
const rename = async (name: string) => {
  await act(async () => host.querySelector<HTMLElement>('.rename')!.click())
  const field = host.querySelector<HTMLInputElement>('.rename-field')!
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(field, name)
    field.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

beforeEach(async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  style = document.head.appendChild(document.createElement('style'))
  style.textContent = css
  host = document.body.appendChild(document.createElement('div'))
  root = createRoot(host)
  await act(async () => root.render(createElement(App)))

  const input = host.querySelector<HTMLInputElement>('input[type=file]')!
  Object.defineProperty(input, 'files', { configurable: true, value: ['a.png', 'b.png'].map(n => new File([PNG], n)) })
  await act(async () => {
    input.dispatchEvent(new Event('change', { bubbles: true }))
  })
  await vi.waitFor(() => act(async () => expect(button('Add files').disabled).toBe(false)))
  await act(async () => host.querySelector<HTMLElement>('[aria-label="Split before page 2"]')!.click())
})

afterEach(async () => {
  await act(async () => root.unmount())
  host.remove()
  style.remove()
  vi.unstubAllGlobals()
})

it('shows an icon on the "Remove split" button', () => {
  expect(button('Remove split').querySelector('svg')).not.toBeNull()
})

describe('on a phone', () => {
  beforeEach(() => resize(390))

  it.each(['Undo', 'Redo', 'Clear', 'Remove split', 'Download PDF'])('hides the "%s" label', label => {
    expect(labelHidden(label)).toBe(true)
  })

  it('hides the page range', () => expect(display('.range')).toBe('none'))
  it('hides the detail rail', () => expect(display('.aside')).toBe('none'))
  it('hides the scissors in front of the file name', () => expect(display('.tag > svg')).toBe('none'))
  it('shows the rename button without hovering', () =>
    expect(getComputedStyle(host.querySelector('.rename')!).opacity).toBe('1'))
  it('confirms a new file name with the check button', async () => {
    await rename('invoice')
    expect(display('.rename-done')).toBe('grid')
    await act(async () => host.querySelector<HTMLElement>('.rename-done')!.click())
    expect(host.querySelector('.rename-field')).toBeNull()
    expect(host.querySelector('.tag b')!.textContent).toBe('invoice.pdf')
  })
  it('keeps the field focused while the check button is pressed', async () => {
    await rename('invoice')
    const press = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
    await act(async () => host.querySelector('.rename-done')!.dispatchEvent(press))
    expect(press.defaultPrevented).toBe(true)
  })
  it('gives the title a row of its own', () =>
    expect(getComputedStyle(host.querySelector('.wordmark')!).flexBasis).toBe('100%'))
})

describe('on a desktop', () => {
  beforeEach(() => resize(1280))

  it('shows the scissors in front of the file name', () => expect(display('.tag > svg')).not.toBe('none'))
  it('has no check button while renaming', async () => {
    await rename('invoice')
    expect(display('.rename-done')).toBe('none')
  })

  it.each(['Undo', 'Redo', 'Clear', 'Remove split', 'Download PDF'])('shows the "%s" label', label => {
    expect(labelHidden(label)).toBe(false)
  })

  it('shows the page range', () => expect(display('.range')).not.toBe('none'))
  it('shows the detail rail', () => expect(display('.aside')).not.toBe('none'))
})
