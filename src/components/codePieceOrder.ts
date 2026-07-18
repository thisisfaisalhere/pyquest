import type { CodePiece } from '../types'

export function shuffleCodePieces(
  pieces: CodePiece[],
  random: () => number = Math.random,
): CodePiece[] {
  if (pieces.length < 2) return [...pieces]

  const shuffled = [...pieces]
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1))
    const current = shuffled[index]
    shuffled[index] = shuffled[swapIndex]
    shuffled[swapIndex] = current
  }

  const unchanged = shuffled.every(
    (piece, index) => piece.id === pieces[index].id,
  )
  if (unchanged) {
    shuffled.push(shuffled.shift()!)
  }

  return shuffled
}
