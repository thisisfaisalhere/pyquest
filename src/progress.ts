import type {
  ExperiencePhase,
  ExperienceState,
  MissionId,
  MissionPhase,
  MissionProgress,
  ProgressV1,
  ProgressV2,
} from './types'
import { missions } from './missions'

export const STORAGE_KEY = 'pyquest.progress.v2'
export const LEGACY_STORAGE_KEY = 'pyquest.progress.v1'

export function createMissionProgress(
  phase: MissionPhase = 'intro',
): MissionProgress {
  return {
    phase,
    introStep: 0,
    beatIndex: 0,
    completedBeats: [],
    code: '',
    placements: {},
    pieceOrders: {},
    hintLevel: 0,
    failedAttempts: 0,
    completed: false,
  }
}

export const defaultState: ExperienceState = {
  version: 2,
  phase: 'landing',
  activeMissionId: null,
  missions: {},
  completedMissionIds: [],
  soundEnabled: false,
  feedback: '',
  feedbackTone: 'neutral',
  output: [],
  errorDetail: '',
}

export function loadProgress(): ProgressV2 | null {
  try {
    const current = localStorage.getItem(STORAGE_KEY)
    if (current) {
      const parsed: unknown = JSON.parse(current)
      return isProgressV2(parsed) ? parsed : null
    }

    const legacy = localStorage.getItem(LEGACY_STORAGE_KEY)
    if (!legacy) return null
    const parsed: unknown = JSON.parse(legacy)
    return isProgressV1(parsed) ? migrateProgressV1(parsed) : null
  } catch {
    return null
  }
}

export function saveProgress(state: ExperienceState): ProgressV2 {
  const progress: ProgressV2 = {
    version: 2,
    phase: state.phase,
    activeMissionId: state.activeMissionId,
    missions: state.missions,
    completedMissionIds: state.completedMissionIds,
    soundEnabled: state.soundEnabled,
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
  return progress
}

export function clearProgress(): void {
  localStorage.removeItem(STORAGE_KEY)
  localStorage.removeItem(LEGACY_STORAGE_KEY)
}

export function migrateProgressV1(progress: ProgressV1): ProgressV2 {
  const completed = progress.completed
  const missionPhase: MissionPhase = completed
    ? 'complete'
    : isMissionPhase(progress.phase)
      ? progress.phase
      : 'lesson'

  return {
    version: 2,
    phase: progress.phase,
    activeMissionId: 'restore-navigation',
    missions: {
      'restore-navigation': {
        phase: missionPhase,
        introStep: progress.introStep,
        beatIndex: progress.beatIndex,
        completedBeats: progress.completedBeats,
        code: progress.code,
        placements: progress.placements,
        pieceOrders: {},
        hintLevel: progress.hintLevel,
        failedAttempts: progress.failedAttempts,
        completed,
      },
    },
    completedMissionIds: completed ? ['restore-navigation'] : [],
    soundEnabled: progress.soundEnabled,
  }
}

function isProgressV2(value: unknown): value is ProgressV2 {
  if (!value || typeof value !== 'object') return false
  const item = value as Partial<ProgressV2>
  if (
    item.version !== 2 ||
    !isExperiencePhase(item.phase) ||
    !(item.activeMissionId === null || isMissionId(item.activeMissionId)) ||
    !item.missions ||
    typeof item.missions !== 'object' ||
    !Array.isArray(item.completedMissionIds) ||
    !item.completedMissionIds.every(isMissionId) ||
    typeof item.soundEnabled !== 'boolean'
  ) {
    return false
  }

  return Object.entries(item.missions).every(
    ([id, progress]) => isMissionId(id) && isMissionProgress(progress, id),
  )
}

function isProgressV1(value: unknown): value is ProgressV1 {
  if (!value || typeof value !== 'object') return false
  const item = value as Partial<ProgressV1>
  return (
    item.version === 1 &&
    isExperiencePhase(item.phase) &&
    isIntegerInRange(item.introStep, 0, 2) &&
    isIntegerInRange(item.beatIndex, 0, 2) &&
    Array.isArray(item.completedBeats) &&
    typeof item.code === 'string' &&
    !!item.placements &&
    typeof item.placements === 'object' &&
    typeof item.hintLevel === 'number' &&
    typeof item.failedAttempts === 'number' &&
    typeof item.soundEnabled === 'boolean' &&
    typeof item.completed === 'boolean'
  )
}

function isMissionProgress(
  value: unknown,
  missionId: MissionId,
): value is MissionProgress {
  if (!value || typeof value !== 'object') return false
  const item = value as Partial<MissionProgress>
  const mission = missions[missionId]
  return (
    isMissionPhase(item.phase) &&
    isIntegerInRange(item.introStep, 0, mission.intro.length - 1) &&
    isIntegerInRange(item.beatIndex, 0, mission.beats.length - 1) &&
    Array.isArray(item.completedBeats) &&
    item.completedBeats.every((beat) => typeof beat === 'string') &&
    typeof item.code === 'string' &&
    !!item.placements &&
    typeof item.placements === 'object' &&
    (item.pieceOrders === undefined ||
      (!!item.pieceOrders &&
        typeof item.pieceOrders === 'object' &&
        Object.values(item.pieceOrders).every(
          (order) =>
            Array.isArray(order) &&
            order.every((pieceId) => typeof pieceId === 'string'),
        ))) &&
    typeof item.hintLevel === 'number' &&
    typeof item.failedAttempts === 'number' &&
    typeof item.completed === 'boolean'
  )
}

function isExperiencePhase(value: unknown): value is ExperiencePhase {
  return (
    typeof value === 'string' &&
    ['landing', 'intro', 'lesson', 'celebration', 'map', 'complete'].includes(
      value,
    )
  )
}

function isMissionPhase(value: unknown): value is MissionPhase {
  return (
    typeof value === 'string' &&
    ['intro', 'lesson', 'celebration', 'complete'].includes(value)
  )
}

function isMissionId(value: unknown): value is MissionId {
  return (
    value === 'restore-navigation' ||
    value === 'amplify-signal' ||
    value === 'landing-burn'
  )
}

function isIntegerInRange(
  value: unknown,
  minimum: number,
  maximum: number,
): value is number {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= minimum &&
    value <= maximum
  )
}
