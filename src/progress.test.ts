import { beforeEach, describe, expect, it } from 'vitest'
import {
  STORAGE_KEY,
  defaultState,
  loadProgress,
  saveProgress,
} from './progress'

describe('local progress', () => {
  beforeEach(() => localStorage.clear())

  it('round-trips the serializable mission state', () => {
    saveProgress({
      ...defaultState,
      phase: 'lesson',
      beatIndex: 1,
      code: 'destination = "Mars"',
    })
    expect(loadProgress()).toMatchObject({
      version: 1,
      phase: 'lesson',
      beatIndex: 1,
      code: 'destination = "Mars"',
    })
  })

  it('ignores malformed and unsupported state', () => {
    localStorage.setItem(STORAGE_KEY, '{"version":2}')
    expect(loadProgress()).toBeNull()

    localStorage.setItem(STORAGE_KEY, 'not json')
    expect(loadProgress()).toBeNull()
  })
})
