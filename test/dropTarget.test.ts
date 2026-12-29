import { describe, expect, test } from 'vitest'
import { dropTarget } from '../src/ui/dropTarget'

const card = (left: number, top: number) => ({ left, top, right: left + 100, bottom: top + 150 })
/* Two rows: 0 1 / 2, with a 10px gap and an empty cell after the last card. */
const cards = [card(0, 0), card(110, 0), card(0, 160)]

describe('dropTarget', () => {
  test('lands before a card when over its left half', () => {
    expect(dropTarget(cards, 120, 50)).toEqual({ card: 1, after: false })
  })

  test('lands before the next card when over the right half', () => {
    expect(dropTarget(cards, 90, 50)).toEqual({ card: 1, after: false })
  })

  test('lands after the card that ends a row, not before the one on the next row', () => {
    expect(dropTarget(cards, 200, 50)).toEqual({ card: 1, after: true })
  })

  test('lands after the last card when over its right half', () => {
    expect(dropTarget(cards, 90, 200)).toEqual({ card: 2, after: true })
  })

  test('lands after the last card when over the empty space beside or below it', () => {
    expect(dropTarget(cards, 180, 200)).toEqual({ card: 2, after: true })
    expect(dropTarget(cards, 50, 315)).toEqual({ card: 2, after: true })
  })
})
