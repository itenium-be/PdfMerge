// @vitest-environment happy-dom
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import type { Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from '../src/ui/App'

vi.mock('../src/pdf/thumbs', () => ({ thumbnail: async () => 'data:,' }))

const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0])

let host: HTMLElement
let root: Root

const button = (label: string) =>
  [...host.querySelectorAll('button')].find(b => (b.getAttribute('aria-label') ?? b.textContent?.trim()) === label)!
const click = (label: string) => act(async () => button(label).click())
const pages = () => [...host.querySelectorAll('.pcard b')].map(b => b.textContent)

const add = async (...names: string[]) => {
  const input = host.querySelector<HTMLInputElement>('input[type=file]')!
  Object.defineProperty(input, 'files', { configurable: true, value: names.map(name => new File([PNG], name)) })
  await act(async () => {
    input.dispatchEvent(new Event('change', { bubbles: true }))
  })
  await vi.waitFor(() => act(async () => expect(button('Add files').disabled).toBe(false)))
}

beforeEach(async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  host = document.body.appendChild(document.createElement('div'))
  root = createRoot(host)
  await act(async () => root.render(createElement(App)))
})

afterEach(async () => {
  await act(async () => root.unmount())
  host.remove()
  vi.unstubAllGlobals()
})

describe('remove', () => {
  it('can be undone when it took the last page of a document', async () => {
    await add('a.png', 'b.png')
    await click('Remove page 1')
    await click('Undo')
    expect(pages()).toEqual(['a.png', 'b.png'])
  })
})
