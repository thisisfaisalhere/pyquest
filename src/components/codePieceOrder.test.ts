import { describe, expect, it } from 'vitest'
import type { CodePiece } from '../types'
import { shuffleCodePieces } from './codePieceOrder'

const pieces: CodePiece[] = [
  {
    id: 'name',
    source: 'destination',
    kind: 'name',
    accessibleLabel: 'name',
  },
  {
    id: 'operator',
    source: '=',
    kind: 'operator',
    accessibleLabel: 'operator',
  },
  {
    id: 'value',
    source: '"Mars"',
    kind: 'text',
    accessibleLabel: 'value',
  },
]

describe('code piece ordering', () => {
  it('contains every piece without mutating the mission definition', () => {
    const original = pieces.map((piece) => piece.id)
    const shuffled = shuffleCodePieces(pieces, () => 0)

    expect(shuffled.map((piece) => piece.id).sort()).toEqual(
      [...original].sort(),
    )
    expect(pieces.map((piece) => piece.id)).toEqual(original)
  })

  it('never presents pieces in the answer order', () => {
    const shuffled = shuffleCodePieces(pieces, () => 0.999)
    expect(shuffled.map((piece) => piece.id)).not.toEqual(
      pieces.map((piece) => piece.id),
    )
  })

  it('reverses a two-choice tray when the shuffle is unchanged', () => {
    const shuffled = shuffleCodePieces(pieces.slice(0, 2), () => 0.999)
    expect(shuffled.map((piece) => piece.id)).toEqual(['operator', 'name'])
  })
})
