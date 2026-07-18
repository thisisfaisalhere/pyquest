import type {
  LessonBeat,
  MissionDefinition,
  MissionProgress,
  RunResult,
} from '../types'
import {
  friendlyRuntimeError,
  hasOutput,
  lastNonEmptyOutput,
  type BeatValidation,
} from './shared'

const beats: LessonBeat[] = [
  {
    id: 'tune',
    title: 'Tune',
    inputMode: 'assemble',
    concept: 'Numbers are written without quotation marks.',
    objective:
      'Store the beacon strength as the number 30, then show it in the output.',
    dialogue:
      'The display can look the same while Python remembers something different. Tune this as a real number.',
    starterCode: '',
    expectedGlobals: ['signal_strength'],
    hints: [
      'The beacon strength is a number, so it does not need quotation marks.',
      'Place 30, not "30", after the equals sign.',
    ],
    continueLabel: 'Continue to Boost',
    assembly: {
      instruction: 'Choose the Python value',
      pieces: [
        {
          id: 'number-30',
          source: '30',
          kind: 'number',
          accessibleLabel: 'number 30 without quotation marks',
        },
        {
          id: 'text-30',
          source: '"30"',
          kind: 'text',
          accessibleLabel: 'text 30 in quotation marks',
        },
      ],
      slots: [{ id: 'value', label: 'number', accepts: ['number', 'text'] }],
      sourceParts: [
        'signal_strength = ',
        { slotId: 'value' },
        '\nprint(signal_strength)',
      ],
    },
  },
  {
    id: 'boost',
    title: 'Boost',
    inputMode: 'hybrid',
    concept:
      '+ adds numbers. Assigning the result back to a variable updates its stored value.',
    objective:
      'Add the 20-point boost to signal_strength, then print the new strength.',
    dialogue:
      'We have a clean reading. Add the first boost and store the stronger signal under the same name.',
    starterCode:
      'signal_strength = 30\nprint(signal_strength)\n\nboost = 20\nsignal_strength = signal_strength  boost\nprint(signal_strength)',
    expectedGlobals: ['signal_strength', 'boost'],
    hints: [
      'Use the addition operator between the current strength and the boost.',
      'Complete the line as signal_strength = signal_strength + boost.',
    ],
    continueLabel: 'Continue to Decode',
    hybrid: {
      instruction: 'Drag + into the open space, or type it yourself.',
      pieces: [
        {
          id: 'hybrid-plus',
          source: '+',
          kind: 'operator',
          accessibleLabel: 'addition operator plus',
        },
      ],
      target: {
        before: 'signal_strength = signal_strength',
        after: 'boost',
      },
    },
  },
  {
    id: 'decode',
    title: 'Decode',
    inputMode: 'editor',
    concept:
      'Create a number, add it, update stored information, and print the result.',
    objective:
      'Create final_boost with 25, add it to signal_strength, then print signal_strength.',
    dialogue:
      'One final boost should clear the channel. This time, the controls are yours.',
    starterCode:
      'signal_strength = 30\nprint(signal_strength)\n\nboost = 20\nsignal_strength = signal_strength + boost\nprint(signal_strength)\n\n# Create a final_boost of 25\n# Add it to signal_strength, then print signal_strength\n',
    expectedGlobals: ['signal_strength', 'boost', 'final_boost'],
    hints: [
      'Repeat the number assignment and addition patterns from the first two checkpoints.',
      'Add these lines:\nfinal_boost = 25\nsignal_strength = signal_strength + final_boost\nprint(signal_strength)',
    ],
    continueLabel: 'Clear the signal',
  },
]

export const amplifySignalMission: MissionDefinition = {
  id: 'amplify-signal',
  number: 2,
  title: 'Amplify the Signal',
  shortTitle: 'Beacon',
  prerequisiteMissionId: 'restore-navigation',
  intro: [
    {
      eyebrow: 'Signal identified',
      text: 'That signal is a Mars approach beacon—but it’s barely reaching us.',
    },
    {
      eyebrow: 'Strength: 30',
      text: 'Raise it to 75, and it can guide us through safely.',
    },
  ],
  beats,
  celebration: {
    eyebrow: 'Beacon stable',
    headline: 'Signal amplified.',
    supporting: 'Your Python turned a weak beacon into a clear flight path.',
    action: 'View the corridor',
  },
  completion: {
    eyebrow: 'Mission complete',
    headline: 'The safe approach is clear.',
    supporting:
      'The Mars beacon is stable, and your progress is saved on this device.',
    codeLabel: 'Your beacon program',
    recaps: [
      'Numbers do not use quotation marks.',
      '+ adds numeric values.',
      'Assigning a new result updates what a variable stores.',
      'print() reveals the current value.',
    ],
    footer: 'Nova is following the safe corridor toward Mars.',
  },
}

export function nextAmplifySignalCode(
  beatIndex: number,
  currentCode: string,
): string {
  if (beatIndex === 0) {
    return `${currentCode.trim()}\n\nboost = 20\nsignal_strength = signal_strength  boost\nprint(signal_strength)`
  }
  if (beatIndex === 1) {
    return `${currentCode.trim()}\n\n# Create a final_boost of 25\n# Add it to signal_strength, then print signal_strength\n`
  }
  return currentCode
}

export function getBeaconStrength(progress: MissionProgress): number {
  if (progress.completedBeats.includes('decode')) return 75
  if (progress.completedBeats.includes('boost')) return 50
  return 30
}

export function validateAmplifySignalBeat(
  beatIndex: number,
  result: RunResult,
): BeatValidation {
  if (result.error) {
    return { success: false, message: friendlyRuntimeError(result.error.kind) }
  }

  const strength = result.globals.signal_strength
  if (beatIndex === 0) return validateTune(strength, result)

  if (result.globals.boost !== 20) {
    return {
      success: false,
      message: 'Keep boost set to the number 20 for this beacon.',
    }
  }
  if (beatIndex === 1) return validateBoost(strength, result)

  if (result.globals.final_boost !== 25) {
    return {
      success: false,
      message:
        'Create final_boost and store the number 25 before updating the signal.',
    }
  }
  if (strength !== 75) {
    return {
      success: false,
      message:
        'Add final_boost to the current signal_strength and store the result back in signal_strength.',
    }
  }
  if (lastNonEmptyOutput(result) !== '75') {
    return {
      success: false,
      message:
        'The beacon is at 75. Print signal_strength so Nova can decode the corridor.',
    }
  }
  return {
    success: true,
    message:
      'Channel clear. You created numbers, added them, and updated the signal to 75 on your own.',
  }
}

function validateTune(strength: unknown, result: RunResult): BeatValidation {
  if (strength === '30') {
    return {
      success: false,
      message:
        'The display says 30, but quotation marks made it text. Choose the number 30 so we can add to it.',
    }
  }
  if (strength !== 30) {
    return {
      success: false,
      message: 'Tune signal_strength to the number 30 without quotation marks.',
    }
  }
  if (!hasOutput(result, '30')) {
    return {
      success: false,
      message:
        'The strength is stored. Print signal_strength so the beacon display can read it.',
    }
  }
  return {
    success: true,
    message:
      'Frequency matched. Python stored 30 as a number, so we can strengthen it next.',
  }
}

function validateBoost(strength: unknown, result: RunResult): BeatValidation {
  if (strength !== 50) {
    return {
      success: false,
      message: 'The beacon needs its current strength plus the 20-point boost.',
    }
  }
  if (lastNonEmptyOutput(result) !== '50') {
    return {
      success: false,
      message:
        'The signal reached 50. Print signal_strength again to send the updated reading.',
    }
  }
  return {
    success: true,
    message:
      'Boost received. Python added 20 and stored the new strength—50—under the same name.',
  }
}
