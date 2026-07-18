import { describe, expect, it } from 'vitest'
import type { RunResult } from '../types'
import {
  restoreNavigationMission,
  validateRestoreNavigationBeat,
} from './restore-navigation'
import { sourceFromPlacements } from './shared'

function result(
  globals: Record<string, unknown>,
  stdout: string[] = [],
): RunResult {
  return { globals, stdout, stderr: [] }
}

describe('Restore Navigation mission', () => {
  it('generates ordinary Python from its assembly schema', () => {
    const schema = restoreNavigationMission.beats[0].assembly!
    expect(
      sourceFromPlacements(schema, {
        name: 'destination',
        operator: 'equals',
        value: 'mars',
      }),
    ).toBe('destination = "Mars"')
  })

  it('requires the mission variables rather than literal output', () => {
    expect(
      validateRestoreNavigationBeat(0, result({ destination: 'Mars' })).success,
    ).toBe(true)
    expect(
      validateRestoreNavigationBeat(
        2,
        result({ destination: 'Mars' }, ['Mars', 'ready']),
      ).success,
    ).toBe(false)
    expect(
      validateRestoreNavigationBeat(
        2,
        result({ destination: 'Mars', status: 'ready' }, ['Mars', 'ready']),
      ).success,
    ).toBe(true)
  })
})
