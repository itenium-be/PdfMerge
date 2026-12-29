import { afterEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_SIZE, SIZES, readPreviewSize, renderWidth, storePreviewSize } from '../src/state/previewSize'

const storage = (initial?: string) => {
  let value = initial ?? null
  vi.stubGlobal('localStorage', { getItem: () => value, setItem: (_: string, v: string) => { value = v } })
}

afterEach(() => vi.unstubAllGlobals())

describe('preview size', () => {
  it('starts at the default', () => {
    storage()
    expect(readPreviewSize()).toBe(DEFAULT_SIZE)
  })

  it('remembers the last choice', () => {
    storage()
    storePreviewSize(3)
    expect(readPreviewSize()).toBe(3)
  })

  it.each(['-1', '1.5', String(SIZES.length), 'big', ''])('ignores a stored value of "%s"', stored => {
    storage(stored)
    expect(readPreviewSize()).toBe(DEFAULT_SIZE)
  })

  it('works without storage', () => {
    vi.stubGlobal('localStorage', undefined)
    expect(() => storePreviewSize(2)).not.toThrow()
    expect(readPreviewSize()).toBe(DEFAULT_SIZE)
  })

  it.each(SIZES.map((min, size) => [size, min]))('renders size %i with two pixels per CSS pixel of its %ipx minimum', (size, min) => {
    expect(renderWidth(size)).toBeGreaterThanOrEqual(min * 2)
  })
})
