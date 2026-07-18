import { describe, expect, it } from 'vitest'
import type { RunResult } from '../types'
import {
  amplifySignalMission,
  validateAmplifySignalBeat,
} from './amplify-signal'
import { sourceFromPlacements } from './shared'

function result(
  globals: Record<string, unknown>,
  stdout: string[] = [],
): RunResult {
  return { globals, stdout, stderr: [] }
}

describe('Amplify the Signal mission', () => {
  it('generates the complete Tune program from one numeric piece', () => {
    const schema = amplifySignalMission.beats[0].assembly!
    expect(sourceFromPlacements(schema, { value: 'number-30' })).toBe(
      'signal_strength = 30\nprint(signal_strength)',
    )
  })

  it('distinguishes numeric 30 from text 30', () => {
    const text = validateAmplifySignalBeat(
      0,
      result({ signal_strength: '30' }, ['30']),
    )
    expect(text.success).toBe(false)
    expect(text.message).toContain('quotation marks')
    expect(
      validateAmplifySignalBeat(0, result({ signal_strength: 30 }, ['30']))
        .success,
    ).toBe(true)
  })

  it('requires each boost and the final numeric value', () => {
    expect(
      validateAmplifySignalBeat(
        1,
        result({ signal_strength: 50 }, ['30', '50']),
      ).success,
    ).toBe(false)
    expect(
      validateAmplifySignalBeat(
        1,
        result({ signal_strength: 50, boost: 20 }, ['30', '50']),
      ).success,
    ).toBe(true)
    expect(
      validateAmplifySignalBeat(
        2,
        result({ signal_strength: 75, boost: 20, final_boost: 25 }, [
          '30',
          '50',
          '75',
        ]),
      ).success,
    ).toBe(true)
  })

  it('requires 75 as the final line while allowing earlier extra output', () => {
    const globals = { signal_strength: 75, boost: 20, final_boost: 25 }
    expect(
      validateAmplifySignalBeat(
        2,
        result(globals, ['30', '50', '75', 'diagnostic']),
      ).success,
    ).toBe(false)
    expect(
      validateAmplifySignalBeat(
        2,
        result(globals, ['diagnostic', '30', '50', '75']),
      ).success,
    ).toBe(true)
  })

  it('maps syntax and type failures to supportive feedback', () => {
    const syntax = validateAmplifySignalBeat(1, {
      globals: {},
      stdout: [],
      stderr: [],
      error: {
        kind: 'syntax',
        message: 'SyntaxError',
        detail: 'SyntaxError',
      },
    })
    expect(syntax.message).toContain('tangled')

    const type = validateAmplifySignalBeat(1, {
      globals: {},
      stdout: [],
      stderr: [],
      error: { kind: 'type', message: 'TypeError', detail: 'TypeError' },
    })
    expect(type.message).toContain('quotation marks')
  })
})
