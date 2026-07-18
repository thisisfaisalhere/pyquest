import type { ExperienceState, ProgressV1 } from './types'

export const STORAGE_KEY = 'pyquest.progress.v1'

export const defaultState: ExperienceState = {
  version: 1,
  phase: 'landing',
  introStep: 0,
  beatIndex: 0,
  completedBeats: [],
  code: '',
  placements: {},
  hintLevel: 0,
  failedAttempts: 0,
  soundEnabled: false,
  completed: false,
  feedback: '',
  feedbackTone: 'neutral',
  output: [],
  errorDetail: '',
}

export function loadProgress(): ProgressV1 | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    return isProgressV1(parsed) ? parsed : null
  } catch {
    return null
  }
}

export function saveProgress(state: ExperienceState): void {
  const progress: ProgressV1 = {
    version: 1,
    phase: state.phase,
    introStep: state.introStep,
    beatIndex: state.beatIndex,
    completedBeats: state.completedBeats,
    code: state.code,
    placements: state.placements,
    hintLevel: state.hintLevel,
    failedAttempts: state.failedAttempts,
    soundEnabled: state.soundEnabled,
    completed: state.completed,
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
}

export function clearProgress(): void {
  localStorage.removeItem(STORAGE_KEY)
}

function isProgressV1(value: unknown): value is ProgressV1 {
  if (!value || typeof value !== 'object') return false
  const item = value as Partial<ProgressV1>
  return (
    item.version === 1 &&
    typeof item.phase === 'string' &&
    ['landing', 'intro', 'lesson', 'celebration', 'map', 'complete'].includes(
      item.phase,
    ) &&
    typeof item.introStep === 'number' &&
    typeof item.beatIndex === 'number' &&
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
