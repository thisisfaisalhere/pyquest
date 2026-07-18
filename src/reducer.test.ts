import { describe, expect, it } from 'vitest'
import { defaultState } from './progress'
import { experienceReducer } from './reducer'

describe('experience reducer', () => {
  it('starts a fresh introduction without changing sound preference', () => {
    const state = experienceReducer(
      { ...defaultState, soundEnabled: true },
      { type: 'START' },
    )
    expect(state.phase).toBe('intro')
    expect(state.soundEnabled).toBe(true)
  })

  it('records piece placements without mutating previous state', () => {
    const state = experienceReducer(defaultState, {
      type: 'PLACE_PIECE',
      slotId: 'name',
      pieceId: 'destination',
    })
    expect(state.placements.name).toBe('destination')
    expect(defaultState.placements).toEqual({})
  })

  it('offers help after failed attempts but does not open hints automatically', () => {
    const state = experienceReducer(defaultState, {
      type: 'RUN_FAILURE',
      output: [],
      feedback: 'Try again',
    })
    expect(state.failedAttempts).toBe(1)
    expect(state.hintLevel).toBe(0)
  })

  it('advances from launch into celebration', () => {
    const state = experienceReducer(
      { ...defaultState, phase: 'lesson', beatIndex: 2 },
      { type: 'NEXT_BEAT', code: 'status = "ready"' },
    )
    expect(state.phase).toBe('celebration')
    expect(state.completed).toBe(true)
  })

  it('restores a completed mission at the debrief', () => {
    const state = experienceReducer(defaultState, {
      type: 'RESTORE',
      progress: {
        version: 1,
        phase: 'map',
        introStep: 2,
        beatIndex: 2,
        completedBeats: ['memory', 'signal', 'launch'],
        code: 'status = "ready"',
        placements: {},
        hintLevel: 0,
        failedAttempts: 0,
        soundEnabled: false,
        completed: true,
      },
    })
    expect(state.phase).toBe('complete')
  })
})
