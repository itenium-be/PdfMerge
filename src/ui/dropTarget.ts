export type DropTarget = { card: number; after: boolean }

type Box = Pick<DOMRect, 'left' | 'top' | 'right' | 'bottom'>

/** Which edge of which card a drop at this point lands on. Cards are in reading order, wrapped into rows. */
export function dropTarget(cards: readonly Box[], x: number, y: number): DropTarget {
  const next = cards.findIndex(c => y < c.top || (y <= c.bottom && x < (c.left + c.right) / 2))
  if (next === -1) return { card: cards.length - 1, after: true }
  /* The next card is on a lower row: mark the end of this row, where the pointer is. */
  const endsRow = next > 0 && y < cards[next].top && y <= cards[next - 1].bottom
  return endsRow ? { card: next - 1, after: true } : { card: next, after: false }
}
