import type { MissionDefinition, MissionId, RunResult } from '../types'
import {
  amplifySignalMission,
  nextAmplifySignalCode,
  validateAmplifySignalBeat,
} from './amplify-signal'
import { landingBurnMission, nextLandingBurnCode } from './landing-burn'
import { validateLandingBurnBeat } from './landing-burn-validation'
import {
  nextRestoreNavigationCode,
  restoreNavigationMission,
  validateRestoreNavigationBeat,
} from './restore-navigation'

export { sourceFromPlacements } from './shared'

export const missions: Record<MissionId, MissionDefinition> = {
  'restore-navigation': restoreNavigationMission,
  'amplify-signal': amplifySignalMission,
  'landing-burn': landingBurnMission,
}

export const orderedMissions = [
  restoreNavigationMission,
  amplifySignalMission,
  landingBurnMission,
]

export function codeForNextBeat(
  missionId: MissionId,
  beatIndex: number,
  currentCode: string,
): string {
  switch (missionId) {
    case 'restore-navigation':
      return nextRestoreNavigationCode(beatIndex, currentCode)
    case 'amplify-signal':
      return nextAmplifySignalCode(beatIndex, currentCode)
    case 'landing-burn':
      return nextLandingBurnCode(beatIndex, currentCode)
  }
}

export function validateBeat(
  missionId: MissionId,
  beatIndex: number,
  result: RunResult,
) {
  switch (missionId) {
    case 'restore-navigation':
      return validateRestoreNavigationBeat(beatIndex, result)
    case 'amplify-signal':
      return validateAmplifySignalBeat(beatIndex, result)
    case 'landing-burn':
      return validateLandingBurnBeat(beatIndex, result)
  }
}
