import type { MissionDefinition, MissionId, RunResult } from '../types'
import {
  amplifySignalMission,
  nextAmplifySignalCode,
  validateAmplifySignalBeat,
} from './amplify-signal'
import {
  nextRestoreNavigationCode,
  restoreNavigationMission,
  validateRestoreNavigationBeat,
} from './restore-navigation'

export { sourceFromPlacements } from './shared'

export const missions: Record<MissionId, MissionDefinition> = {
  'restore-navigation': restoreNavigationMission,
  'amplify-signal': amplifySignalMission,
}

export function codeForNextBeat(
  missionId: MissionId,
  beatIndex: number,
  currentCode: string,
): string {
  return missionId === 'restore-navigation'
    ? nextRestoreNavigationCode(beatIndex, currentCode)
    : nextAmplifySignalCode(beatIndex, currentCode)
}

export function validateBeat(
  missionId: MissionId,
  beatIndex: number,
  result: RunResult,
) {
  return missionId === 'restore-navigation'
    ? validateRestoreNavigationBeat(beatIndex, result)
    : validateAmplifySignalBeat(beatIndex, result)
}
