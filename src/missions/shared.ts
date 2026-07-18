import type { AssemblySchema, RunResult } from '../types'

export interface BeatValidation {
  success: boolean
  message: string
}

export function sourceFromPlacements(
  schema: AssemblySchema,
  placements: Record<string, string>,
): string {
  return schema.sourceParts
    .map((part) => {
      if (typeof part === 'string') return part
      const pieceId = placements[part.slotId]
      return schema.pieces.find((piece) => piece.id === pieceId)?.source ?? ''
    })
    .join('')
}

export function hasOutput(result: RunResult, expected: string): boolean {
  return result.stdout.some((line) => line.trim() === expected)
}

export function lastNonEmptyOutput(result: RunResult): string {
  return (
    result.stdout
      .map((line) => line.trim())
      .filter(Boolean)
      .at(-1) ?? ''
  )
}

export function friendlyRuntimeError(
  kind: NonNullable<RunResult['error']>['kind'],
): string {
  switch (kind) {
    case 'syntax':
      return 'Python got tangled on this line. Check the quotes, operators, and parentheses.'
    case 'name':
      return 'Python doesn’t know that name yet. Check how the variable is spelled.'
    case 'type':
      return 'Those values cannot be calculated yet. Check whether a number accidentally has quotation marks.'
    case 'unsupported-input':
      return 'This console cannot ask for typed input yet. Use the values already in your program.'
    case 'timeout':
      return 'That program kept running, so I stopped it safely. Let’s try a smaller command.'
    case 'initialization':
      return 'The Python console did not wake up. Try preparing it again.'
    default:
      return 'That did not work yet, but your code is safe. Check the console details and try again.'
  }
}
