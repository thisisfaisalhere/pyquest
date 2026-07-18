import { describe, expect, it } from 'vitest'
import { createMissionProgress, defaultState } from './progress'
import { experienceReducer, isMissionUnlocked } from './reducer'

describe('experience reducer', () => {
  it('starts Mission 1 without changing sound preference', () => {
    const state = experienceReducer(
      { ...defaultState, soundEnabled: true },
      { type: 'START' },
    )
    expect(state.phase).toBe('intro')
    expect(state.activeMissionId).toBe('restore-navigation')
    expect(state.soundEnabled).toBe(true)
  })

  it('records mission-scoped placements without mutating previous state', () => {
    const initial = experienceReducer(defaultState, { type: 'START' })
    const state = experienceReducer(initial, {
      type: 'PLACE_PIECE',
      slotId: 'name',
      pieceId: 'destination',
    })
    expect(state.missions['restore-navigation']?.placements.name).toBe(
      'destination',
    )
    expect(initial.missions['restore-navigation']?.placements).toEqual({})
  })

  it('offers help after failed attempts but does not open hints automatically', () => {
    const initial = experienceReducer(defaultState, { type: 'START' })
    const state = experienceReducer(initial, {
      type: 'RUN_FAILURE',
      output: [],
      feedback: 'Try again',
    })
    expect(state.missions['restore-navigation']?.failedAttempts).toBe(1)
    expect(state.missions['restore-navigation']?.hintLevel).toBe(0)
  })

  it('completes Mission 1 and unlocks Mission 2', () => {
    const progress = {
      ...createMissionProgress('lesson'),
      beatIndex: 2,
    }
    const state = experienceReducer(
      {
        ...defaultState,
        phase: 'lesson',
        activeMissionId: 'restore-navigation',
        missions: { 'restore-navigation': progress },
      },
      { type: 'NEXT_BEAT', code: 'status = "ready"' },
    )
    expect(state.phase).toBe('celebration')
    expect(state.missions['restore-navigation']?.completed).toBe(true)
    expect(isMissionUnlocked(state, 'amplify-signal')).toBe(true)
  })

  it('starts and independently resets Mission 2', () => {
    const withMissionOne = {
      ...defaultState,
      phase: 'map' as const,
      completedMissionIds: ['restore-navigation' as const],
      missions: {
        'restore-navigation': {
          ...createMissionProgress('complete'),
          completed: true,
        },
      },
    }
    const started = experienceReducer(withMissionOne, {
      type: 'START_MISSION',
      missionId: 'amplify-signal',
    })
    expect(started.activeMissionId).toBe('amplify-signal')
    expect(started.phase).toBe('intro')
    expect(started.completedMissionIds).toEqual(['restore-navigation'])
  })

  it('unlocks Mission 3 only after Mission 2 and stores piece order once', () => {
    expect(isMissionUnlocked(defaultState, 'landing-burn')).toBe(false)
    expect(
      experienceReducer(defaultState, {
        type: 'START_MISSION',
        missionId: 'landing-burn',
      }),
    ).toBe(defaultState)
    const ready = {
      ...defaultState,
      completedMissionIds: [
        'restore-navigation' as const,
        'amplify-signal' as const,
      ],
    }
    expect(isMissionUnlocked(ready, 'landing-burn')).toBe(true)

    const started = experienceReducer(ready, {
      type: 'START_MISSION',
      missionId: 'landing-burn',
    })
    const ordered = experienceReducer(started, {
      type: 'SET_PIECE_ORDER',
      beatId: 'reserve',
      pieceIds: ['operator-plus', 'operator-minus', 'operator-multiply'],
    })
    const ignoredReplacement = experienceReducer(ordered, {
      type: 'SET_PIECE_ORDER',
      beatId: 'reserve',
      pieceIds: ['operator-minus'],
    })
    expect(
      ignoredReplacement.missions['landing-burn']?.pieceOrders?.reserve,
    ).toEqual(['operator-plus', 'operator-minus', 'operator-multiply'])
  })

  it('restores completed learners to the map between missions', () => {
    const state = experienceReducer(defaultState, {
      type: 'RESTORE',
      progress: {
        version: 2,
        phase: 'complete',
        activeMissionId: 'restore-navigation',
        missions: {
          'restore-navigation': {
            ...createMissionProgress('complete'),
            completed: true,
          },
        },
        completedMissionIds: ['restore-navigation'],
        soundEnabled: false,
      },
    })
    expect(state.phase).toBe('map')
  })
})
