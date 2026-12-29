import { afterEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_SIZE, SIZES, nextSize, readPreviewSize, renderWidth, storePreviewSize } from '../src/state/previewSize'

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

describe('next size', () => {
  const phone = { width: 326, gap: 12, scale: .8125 }

  it('grows from two columns to one in a single step', () => {
    expect(nextSize(1, 1, phone)).toBe(3)
    expect(nextSize(2, 1, phone)).toBe(3)
  })

  it('shrinks from one column to two in a single step', () => {
    expect(nextSize(4, -1, phone)).toBe(2)
    expect(nextSize(3, -1, phone)).toBe(2)
  })

  it('shrinks past a size with as many columns', () => expect(nextSize(2, -1, phone)).toBe(0))

  it('has no larger size than one column', () => expect(nextSize(3, 1, phone)).toBeNull())

  it('has no smaller size than the most columns', () => expect(nextSize(0, -1, phone)).toBeNull())

  it('takes every size on a full-width shell', () => {
    const desktop = { width: 1478, gap: 12, scale: 1 }
    expect(SIZES.map((_, size) => nextSize(size, 1, desktop))).toEqual([1, 2, 3, 4, null])
  })

  it('takes every size until the grid is measured', () => {
    expect(nextSize(1, 1, null)).toBe(2)
    expect(nextSize(0, -1, null)).toBeNull()
  })
})
