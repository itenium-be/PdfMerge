const KEY = 'pdfworkbench.preview-size.v1'

/** Minimum card widths in CSS pixels; each one changes the column count at the full 1840px shell. */
export const SIZES = [100, 128, 180, 260, 400]
export const DEFAULT_SIZE = 1

/** The space the cards are laid out in; `scale` is the stylesheet's correction of the minimum widths. */
export type Grid = { width: number; gap: number; scale: number }

const columns = (size: number, { width, gap, scale }: Grid) =>
  Math.max(1, Math.floor((width + gap) / (SIZES[size] * scale + gap)))

/** The nearest size that looks different: on a narrow grid several sizes give the same number of columns. */
export function nextSize(size: number, by: 1 | -1, grid: Grid | null): number | null {
  for (let next = size + by; next in SIZES; next += by) {
    if (!grid || columns(next, grid) !== columns(size, grid)) return next
  }
  return null
}

/* Few widths on purpose: every distinct one is another render of every page. */
const RENDER_WIDTHS = [320, 640, 960]

/** Pixels to render a preview at so it stays sharp on a 2x display. */
export const renderWidth = (size: number) =>
  RENDER_WIDTHS.find(width => width >= SIZES[size] * 2) ?? RENDER_WIDTHS[RENDER_WIDTHS.length - 1]

export function readPreviewSize(): number {
  try {
    const size = Number(localStorage.getItem(KEY) || DEFAULT_SIZE)
    return size in SIZES ? size : DEFAULT_SIZE
  } catch {
    return DEFAULT_SIZE
  }
}

export function storePreviewSize(size: number) {
  try {
    localStorage.setItem(KEY, String(size))
  } catch {
    /* private mode: the size still holds for this session */
  }
}
