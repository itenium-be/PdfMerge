const KEY = 'pdfworkbench.preview-size.v1'

/** Minimum card widths in CSS pixels; each one changes the column count at the full 1240px shell. */
export const SIZES = [100, 128, 180, 260, 400]
export const DEFAULT_SIZE = 1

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
