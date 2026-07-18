import { lessonBeats } from './mission'
import { defaultState } from './progress'
import type { ExperienceEvent, ExperienceState } from './types'

export function experienceReducer(
  state: ExperienceState,
  event: ExperienceEvent,
): ExperienceState {
  switch (event.type) {
    case 'START':
      return {
        ...defaultState,
        soundEnabled: state.soundEnabled,
        phase: 'intro',
      }
    case 'RESTORE':
      return {
        ...defaultState,
        ...event.progress,
        phase: event.progress.completed ? 'complete' : event.progress.phase,
      }
    case 'INTRO_NEXT':
      return { ...state, introStep: Math.min(state.introStep + 1, 2) }
    case 'OPEN_CONSOLE':
      return { ...state, phase: 'lesson', beatIndex: 0 }
    case 'PLACE_PIECE':
      return {
        ...state,
        placements: {
          ...state.placements,
          [event.slotId]: event.pieceId,
        },
      }
    case 'REMOVE_PIECE': {
      const placements = { ...state.placements }
      delete placements[event.slotId]
      return { ...state, placements }
    }
    case 'UPDATE_CODE':
      return { ...state, code: event.code }
    case 'RUN_SUCCESS': {
      const beatId = lessonBeats[state.beatIndex]?.id
      return {
        ...state,
        feedback: event.feedback,
        feedbackTone: 'success',
        output: event.output,
        errorDetail: event.errorDetail ?? '',
        completedBeats:
          beatId && !state.completedBeats.includes(beatId)
            ? [...state.completedBeats, beatId]
            : state.completedBeats,
      }
    }
    case 'RUN_FAILURE':
      return {
        ...state,
        feedback: event.feedback,
        feedbackTone: 'error',
        output: event.output,
        errorDetail: event.errorDetail ?? '',
        failedAttempts: state.failedAttempts + 1,
      }
    case 'NEXT_BEAT':
      if (state.beatIndex >= lessonBeats.length - 1) {
        return {
          ...state,
          code: event.code,
          phase: 'celebration',
          completed: true,
          feedback: '',
          output: [],
          errorDetail: '',
        }
      }
      return {
        ...state,
        beatIndex: state.beatIndex + 1,
        code: event.code,
        hintLevel: 0,
        failedAttempts: 0,
        feedback: '',
        feedbackTone: 'neutral',
        output: [],
        errorDetail: '',
      }
    case 'SHOW_HINT':
      return { ...state, hintLevel: Math.min(2, state.hintLevel + 1) }
    case 'SHOW_MAP':
      return { ...state, phase: 'map' }
    case 'SHOW_COMPLETE':
      return { ...state, phase: 'complete' }
    case 'TOGGLE_SOUND':
      return { ...state, soundEnabled: !state.soundEnabled }
    case 'RESET':
      return { ...defaultState, soundEnabled: state.soundEnabled }
  }
}
