import { describe, expect, it } from 'vitest'
import type { RunResult } from '../types'
import { landingBurnMission } from './landing-burn'
import { validateLandingBurnBeat } from './landing-burn-validation'
import { sourceFromPlacements } from './shared'

function result(
  globals: Record<string, unknown>,
  stdout: string[] = [],
): RunResult {
  return { globals, stdout, stderr: [] }
}

const reserveGlobals = { fuel: 100, reserve: 25, usable_fuel: 75 }
const burnGlobals = {
  ...reserveGlobals,
  fuel_per_second: 20,
  burn_seconds: 3,
  burn_fuel: 60,
}

describe('Calculate the Landing Burn mission', () => {
  it('assembles each real arithmetic option without hiding wrong results', () => {
    const schema = landingBurnMission.beats[0].assembly!
    expect(
      sourceFromPlacements(schema, {
        'reserve-operator': 'operator-minus',
      }),
    ).toContain('usable_fuel = fuel - reserve')
    expect(
      sourceFromPlacements(schema, {
        'reserve-operator': 'operator-plus',
      }),
    ).toContain('usable_fuel = fuel + reserve')
    expect(
      sourceFromPlacements(schema, {
        'reserve-operator': 'operator-multiply',
      }),
    ).toContain('usable_fuel = fuel * reserve')
  })

  it('requires subtraction and the named numeric reserve values', () => {
    expect(
      validateLandingBurnBeat(0, result(reserveGlobals, ['75'])).success,
    ).toBe(true)
    expect(
      validateLandingBurnBeat(
        0,
        result({ fuel: 100, reserve: 25, usable_fuel: 125 }, ['125']),
      ).success,
    ).toBe(false)
    expect(
      validateLandingBurnBeat(
        0,
        result({ fuel: '100', reserve: 25, usable_fuel: 75 }, ['75']),
      ).success,
    ).toBe(false)
  })

  it('requires the multiplication inputs, result, and final output', () => {
    expect(
      validateLandingBurnBeat(1, result(burnGlobals, ['75', '60'])).success,
    ).toBe(true)
    expect(
      validateLandingBurnBeat(
        1,
        result({ ...burnGlobals, burn_fuel: 23 }, ['75', '23']),
      ).success,
    ).toBe(false)
    expect(
      validateLandingBurnBeat(1, result(burnGlobals, ['60', 'diagnostic']))
        .success,
    ).toBe(false)
  })

  it('requires remaining_fuel rather than hard-coded output', () => {
    expect(
      validateLandingBurnBeat(2, result({ ...burnGlobals }, ['75', '60', '15']))
        .success,
    ).toBe(false)
    expect(
      validateLandingBurnBeat(
        2,
        result({ ...burnGlobals, remaining_fuel: 15 }, [
          'diagnostic',
          '75',
          '60',
          '15',
        ]),
      ).success,
    ).toBe(true)
  })

  it('maps runtime errors to friendly feedback', () => {
    const validation = validateLandingBurnBeat(2, {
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
