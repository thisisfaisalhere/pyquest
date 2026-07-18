import { missions } from './missions'
import { createMissionProgress, defaultState } from './progress'
import type {
  ExperienceEvent,
  ExperienceState,
  MissionId,
  MissionProgress,
} from './types'

const transientReset = {
  feedback: '',
  feedbackTone: 'neutral' as const,
  output: [] as string[],
  errorDetail: '',
}

export function experienceReducer(
  state: ExperienceState,
  event: ExperienceEvent,
): ExperienceState {
  const current = currentProgress(state)

  switch (event.type) {
    case 'START': {
      const progress = createMissionProgress()
      return {
        ...defaultState,
        soundEnabled: state.soundEnabled,
        phase: 'intro',
        activeMissionId: 'restore-navigation',
        missions: { 'restore-navigation': progress },
      }
    }
    case 'RESTORE': {
      const activeProgress = event.progress.activeMissionId
        ? event.progress.missions[event.progress.activeMissionId]
        : undefined
      const betweenMissions =
        !activeProgress ||
        activeProgress.completed ||
        event.progress.phase === 'map' ||
        event.progress.phase === 'complete'
      return {
        ...defaultState,
        ...event.progress,
        phase: betweenMissions
          ? event.progress.completedMissionIds.length
            ? 'map'
            : 'landing'
          : activeProgress.phase,
      }
    }
    case 'START_MISSION': {
      if (!isMissionUnlocked(state, event.missionId)) return state
      const saved = state.missions[event.missionId]
      const progress =
        saved && !saved.completed ? saved : createMissionProgress()
      return {
        ...state,
        ...transientReset,
        activeMissionId: event.missionId,
        missions: { ...state.missions, [event.missionId]: progress },
        phase: progress.phase,
      }
    }
    case 'OPEN_DEBRIEF': {
      const progress = state.missions[event.missionId]
      if (!progress?.completed) return state
      return {
        ...state,
        ...transientReset,
        activeMissionId: event.missionId,
        phase: 'complete',
      }
    }
    case 'REPLAY_MISSION': {
      const progress = createMissionProgress()
      return {
        ...state,
        ...transientReset,
        activeMissionId: event.missionId,
        missions: { ...state.missions, [event.missionId]: progress },
        completedMissionIds: state.completedMissionIds.filter(
          (id) => id !== event.missionId,
        ),
        phase: 'intro',
      }
    }
    case 'INTRO_NEXT':
      if (!current || !state.activeMissionId) return state
      return updateCurrent(state, {
        ...current,
        introStep: Math.min(
          current.introStep + 1,
          missions[state.activeMissionId].intro.length - 1,
        ),
      })
    case 'OPEN_CONSOLE':
      if (!current) return state
      return {
        ...updateCurrent(state, { ...current, phase: 'lesson', beatIndex: 0 }),
        ...transientReset,
        phase: 'lesson',
      }
    case 'PLACE_PIECE':
      if (!current) return state
      return updateCurrent(state, {
        ...current,
        placements: {
          ...current.placements,
          [event.slotId]: event.pieceId,
        },
      })
    case 'REMOVE_PIECE': {
      if (!current) return state
      const placements = { ...current.placements }
      delete placements[event.slotId]
      return updateCurrent(state, { ...current, placements })
    }
    case 'SET_PIECE_ORDER':
      if (!current || current.pieceOrders?.[event.beatId]) return state
      return updateCurrent(state, {
        ...current,
        pieceOrders: {
          ...current.pieceOrders,
          [event.beatId]: event.pieceIds,
        },
      })
    case 'UPDATE_CODE':
      return current
        ? updateCurrent(state, { ...current, code: event.code })
        : state
    case 'RUN_SUCCESS': {
      if (!current || !state.activeMissionId) return state
      const beatId =
        missions[state.activeMissionId].beats[current.beatIndex]?.id
      return {
        ...updateCurrent(state, {
          ...current,
          completedBeats:
            beatId && !current.completedBeats.includes(beatId)
              ? [...current.completedBeats, beatId]
              : current.completedBeats,
        }),
        feedback: event.feedback,
        feedbackTone: 'success',
        output: event.output,
        errorDetail: event.errorDetail ?? '',
      }
    }
    case 'RUN_FAILURE':
      if (!current) return state
      return {
        ...updateCurrent(state, {
          ...current,
          failedAttempts: current.failedAttempts + 1,
        }),
        feedback: event.feedback,
        feedbackTone: 'error',
        output: event.output,
        errorDetail: event.errorDetail ?? '',
      }
    case 'NEXT_BEAT': {
      if (!current || !state.activeMissionId) return state
      const finalBeat =
        current.beatIndex >= missions[state.activeMissionId].beats.length - 1
      if (finalBeat) {
        const progress: MissionProgress = {
          ...current,
          code: event.code,
          phase: 'celebration',
          completed: true,
        }
        return {
          ...updateCurrent(state, progress),
          ...transientReset,
          phase: 'celebration',
          completedMissionIds: state.completedMissionIds.includes(
            state.activeMissionId,
          )
            ? state.completedMissionIds
            : [...state.completedMissionIds, state.activeMissionId],
        }
      }
      return {
        ...updateCurrent(state, {
          ...current,
          beatIndex: current.beatIndex + 1,
          code: event.code,
          placements: {},
          pieceOrders: current.pieceOrders,
          hintLevel: 0,
          failedAttempts: 0,
        }),
        ...transientReset,
      }
    }
    case 'SHOW_HINT':
      return current
        ? updateCurrent(state, {
            ...current,
            hintLevel: Math.min(2, current.hintLevel + 1),
          })
        : state
    case 'SHOW_MAP':
      return { ...state, ...transientReset, phase: 'map' }
    case 'SHOW_COMPLETE':
      if (!current) return state
      return {
        ...updateCurrent(state, { ...current, phase: 'complete' }),
        ...transientReset,
        phase: 'complete',
      }
    case 'GO_LANDING':
      return { ...state, ...transientReset, phase: 'landing' }
    case 'TOGGLE_SOUND':
      return { ...state, soundEnabled: !state.soundEnabled }
    case 'RESET_MISSION':
      if (!state.activeMissionId) return state
      return {
        ...state,
        ...transientReset,
        phase: 'intro',
        missions: {
          ...state.missions,
          [state.activeMissionId]: createMissionProgress(),
        },
        completedMissionIds: state.completedMissionIds.filter(
          (id) => id !== state.activeMissionId,
        ),
      }
    case 'RESET_JOURNEY':
      return { ...defaultState, soundEnabled: state.soundEnabled }
  }
}

function currentProgress(state: ExperienceState): MissionProgress | undefined {
  return state.activeMissionId
    ? state.missions[state.activeMissionId]
    : undefined
}

function updateCurrent(
  state: ExperienceState,
  progress: MissionProgress,
): ExperienceState {
  if (!state.activeMissionId) return state
  return {
    ...state,
    missions: {
      ...state.missions,
      [state.activeMissionId]: progress,
    },
  }
}

export function isMissionUnlocked(
  state: Pick<ExperienceState, 'completedMissionIds'>,
  missionId: MissionId,
): boolean {
  const prerequisite = missions[missionId].prerequisiteMissionId
  return !prerequisite || state.completedMissionIds.includes(prerequisite)
}
