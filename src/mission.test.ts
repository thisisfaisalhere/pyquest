import { describe, expect, it } from 'vitest'
import { sourceFromPlacements, validateBeat } from './mission'
import type { RunResult } from './types'

function result(
  globals: Record<string, unknown>,
  stdout: string[] = [],
): RunResult {
  return { globals, stdout, stderr: [] }
}

describe('mission validation', () => {
  it('generates ordinary Python from syntax-piece placements', () => {
    expect(
      sourceFromPlacements({
        name: 'destination',
        operator: 'equals',
        value: 'mars',
      }),
    ).toBe('destination = "Mars"')
  })

  it('accepts a stored destination before anything is printed', () => {
    expect(validateBeat(0, result({ destination: 'Mars' })).success).toBe(true)
  })

  it('requires the named destination variable', () => {
    const validation = validateBeat(0, result({ place: 'Mars' }))
    expect(validation.success).toBe(false)
    expect(validation.message).toContain('destination')
  })

  it('accepts harmless extra output in the signal beat', () => {
    const validation = validateBeat(
      1,
      result({ destination: 'Mars' }, ['Checking…', 'Mars']),
    )
    expect(validation.success).toBe(true)
  })

  it('does not accept a literal output without the required status variable', () => {
    const validation = validateBeat(
      2,
      result({ destination: 'Mars' }, ['Mars', 'ready']),
    )
    expect(validation.success).toBe(false)
    expect(validation.message).toContain('status')
  })

  it('completes launch when both required values are printed', () => {
    const validation = validateBeat(
      2,
      result({ destination: 'Mars', status: 'ready' }, ['Mars', 'ready']),
    )
    expect(validation.success).toBe(true)
  })

  it('turns syntax errors into supportive feedback', () => {
    const validation = validateBeat(0, {
      globals: {},
      stdout: [],
      stderr: [],
      error: {
        kind: 'syntax',
        message: 'SyntaxError',
        detail: 'SyntaxError',
      },
    })
    expect(validation.message).toContain('tangled')
  })
})
