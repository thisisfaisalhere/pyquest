import { beforeEach, describe, expect, it } from 'vitest'
import {
  LEGACY_STORAGE_KEY,
  STORAGE_KEY,
  createMissionProgress,
  defaultState,
  loadProgress,
  saveProgress,
} from './progress'

describe('local progress', () => {
  beforeEach(() => localStorage.clear())

  it('round-trips V2 journey and per-mission progress', () => {
    saveProgress({
      ...defaultState,
      phase: 'lesson',
      activeMissionId: 'amplify-signal',
      completedMissionIds: ['restore-navigation'],
      missions: {
        'restore-navigation': {
          ...createMissionProgress('complete'),
          completed: true,
        },
        'amplify-signal': {
          ...createMissionProgress('lesson'),
          beatIndex: 1,
          code: 'signal_strength = 30',
        },
      },
    })
    expect(loadProgress()).toMatchObject({
      version: 2,
      phase: 'lesson',
      activeMissionId: 'amplify-signal',
      completedMissionIds: ['restore-navigation'],
      missions: {
        'amplify-signal': {
          beatIndex: 1,
          code: 'signal_strength = 30',
        },
      },
    })
  })

  it('migrates partial V1 progress and preserves sound', () => {
    localStorage.setItem(
      LEGACY_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        phase: 'lesson',
        introStep: 2,
        beatIndex: 1,
        completedBeats: ['memory'],
        code: 'destination = "Mars"\nprint()',
        placements: {},
        hintLevel: 1,
        failedAttempts: 2,
        soundEnabled: true,
        completed: false,
      }),
    )
    expect(loadProgress()).toMatchObject({
      version: 2,
      activeMissionId: 'restore-navigation',
      soundEnabled: true,
      missions: {
        'restore-navigation': {
          phase: 'lesson',
          beatIndex: 1,
          hintLevel: 1,
        },
      },
    })
  })

  it('unlocks Mission 2 when migrating completed V1 progress', () => {
    localStorage.setItem(
      LEGACY_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        phase: 'complete',
        introStep: 2,
        beatIndex: 2,
        completedBeats: ['memory', 'signal', 'launch'],
        code: 'status = "ready"',
        placements: {},
        hintLevel: 0,
        failedAttempts: 0,
        soundEnabled: false,
        completed: true,
      }),
    )
    expect(loadProgress()?.completedMissionIds).toEqual(['restore-navigation'])
  })

  it('ignores malformed and unsupported state', () => {
    localStorage.setItem(STORAGE_KEY, '{"version":3}')
    expect(loadProgress()).toBeNull()

    localStorage.setItem(STORAGE_KEY, 'not json')
    expect(loadProgress()).toBeNull()
  })

  it('rejects out-of-range mission positions before rendering', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 2,
        phase: 'lesson',
        activeMissionId: 'amplify-signal',
        completedMissionIds: ['restore-navigation'],
        soundEnabled: false,
        missions: {
          'amplify-signal': {
            ...createMissionProgress('lesson'),
            beatIndex: 99,
          },
        },
      }),
    )
    expect(loadProgress()).toBeNull()
  })
})
