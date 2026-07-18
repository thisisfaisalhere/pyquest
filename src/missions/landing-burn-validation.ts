import type { RunResult } from '../types'
import {
  friendlyRuntimeError,
  lastNonEmptyOutput,
  type BeatValidation,
} from './shared'

export function validateLandingBurnBeat(
  beatIndex: number,
  result: RunResult,
): BeatValidation {
  if (result.error) {
    return { success: false, message: friendlyRuntimeError(result.error.kind) }
  }
  if (result.globals.fuel !== 100 || result.globals.reserve !== 25) {
    return {
      success: false,
      message: 'Keep fuel at 100 and the protected reserve at 25.',
    }
  }
  if (result.globals.usable_fuel !== 75) {
    return {
      success: false,
      message:
        'Subtract the reserve from the total fuel to find the usable fuel.',
    }
  }
  if (beatIndex === 0) {
    return requireFinalOutput(
      result,
      '75',
      'Usable fuel confirmed. Python subtracted the reserve and stored 75 for the descent.',
      'The calculation is stored. Print usable_fuel so the flight display can read it.',
    )
  }
  if (
    result.globals.fuel_per_second !== 20 ||
    result.globals.burn_seconds !== 3
  ) {
    return {
      success: false,
      message:
        'Keep fuel_per_second at 20 and burn_seconds at 3 for this landing window.',
    }
  }
  if (result.globals.burn_fuel !== 60) {
    return {
      success: false,
      message:
        'Multiply the fuel used each second by the 3-second burn duration.',
    }
  }
  if (beatIndex === 1) {
    return requireFinalOutput(
      result,
      '60',
      'Burn locked. Python multiplied 20 by 3 and stored the 60-unit landing burn.',
      'The burn is calculated. Print burn_fuel so Nova can lock it in.',
    )
  }
  if (result.globals.remaining_fuel !== 15) {
    return {
      success: false,
      message:
        'Subtract burn_fuel from usable_fuel and store the result as remaining_fuel.',
    }
  }
  return requireFinalOutput(
    result,
    '15',
    'Reserve confirmed. You combined subtraction, multiplication, variables, and print() to land on Mars.',
    'The remaining fuel is stored. Print remaining_fuel to confirm touchdown.',
  )
}

function requireFinalOutput(
  result: RunResult,
  expected: string,
  successMessage: string,
  missingOutputMessage: string,
): BeatValidation {
  return lastNonEmptyOutput(result) === expected
    ? { success: true, message: successMessage }
    : { success: false, message: missingOutputMessage }
}
