// @vitest-environment happy-dom
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import type { Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from '../src/ui/App'

vi.mock('../src/pdf/thumbs', () => ({ thumbnail: async (_doc: unknown, _page: number, width: number) => `data:,${width}` }))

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
  localStorage.clear()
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

describe('clear', () => {
  it('has nothing to clear on an empty workbench', () => {
    expect(button('Clear').disabled).toBe(true)
  })

  it('empties the workbench', async () => {
    await add('a.png', 'b.png')
    expect(pages()).toEqual(['a.png', 'b.png'])
    await click('Clear')
    expect(pages()).toEqual([])
    expect(button('Clear').disabled).toBe(true)
  })

  it('is undone and redone as one edit', async () => {
    await add('a.png', 'b.png')
    await click('Split before page 2')
    await click('Clear')
    await click('Undo')
    expect(pages()).toEqual(['a.png', 'b.png'])
    expect(host.querySelectorAll('.output')).toHaveLength(2)
    await click('Redo')
    expect(pages()).toEqual([])
  })

  it('can be undone after new files were added', async () => {
    await add('a.png')
    await click('Clear')
    await add('b.png')
    await click('Undo')
    await click('Undo')
    expect(pages()).toEqual(['a.png'])
  })

  it('leaves no selection behind when redone', async () => {
    await add('a.png', 'b.png')
    await click('Clear')
    await click('Undo')
    await act(async () => host.querySelector<HTMLInputElement>('[aria-label="Select page 1"]')!.click())
    await act(async () => host.querySelector<HTMLInputElement>('[aria-label="Select page 2"]')!.click())
    expect(host.querySelector('.actionbar')).not.toBeNull()
    await click('Redo')
    expect(host.querySelector('.actionbar')).toBeNull()
  })
})

describe('remove', () => {
  it('can be undone when it took the last page of a document', async () => {
    await add('a.png', 'b.png')
    await click('Remove page 1')
    await click('Undo')
    expect(pages()).toEqual(['a.png', 'b.png'])
  })
})

describe('preview size', () => {
  const card = () => host.querySelector<HTMLElement>('.canvas')!.style.getPropertyValue('--card')
  const src = () => host.querySelector('.pcard img')!.getAttribute('src')

  it('has nothing to resize on an empty workbench', () => {
    expect(button('Larger previews').disabled).toBe(true)
    expect(button('Smaller previews').disabled).toBe(true)
  })

  it('grows and shrinks the cards', async () => {
    await add('a.png')
    expect(card()).toBe('128px')
    await click('Larger previews')
    expect(card()).toBe('180px')
    await click('Smaller previews')
    await click('Smaller previews')
    expect(card()).toBe('100px')
  })

  it('stops at both ends', async () => {
    await add('a.png')
    await click('Smaller previews')
    expect(button('Smaller previews').disabled).toBe(true)
    for (let i = 0; i < 4; i++) await click('Larger previews')
    expect(card()).toBe('400px')
    expect(button('Larger previews').disabled).toBe(true)
  })

  it('renders larger previews sharper', async () => {
    await add('a.png')
    expect(src()).toBe('data:,320')
    for (let i = 0; i < 3; i++) await click('Larger previews')
    expect(src()).toBe('data:,960')
  })

  it('is not an edit', async () => {
    await add('a.png')
    await click('Larger previews')
    await click('Undo')
    expect(pages()).toEqual([])
  })
})
