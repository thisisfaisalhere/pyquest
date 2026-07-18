import type { LessonBeat, MissionDefinition, RunResult } from '../types'
import { friendlyRuntimeError, hasOutput, type BeatValidation } from './shared'

const beats: LessonBeat[] = [
  {
    id: 'memory',
    title: 'Memory',
    inputMode: 'assemble',
    concept:
      'A variable gives information a name so a program can remember it.',
    objective:
      'Build a line that stores the text Mars in a variable named destination.',
    dialogue:
      'My memory core is ready. Give our destination a name, and I can hold onto it.',
    starterCode: '',
    expectedGlobals: ['destination'],
    hints: [
      'Build the line in this order: a name, then =, then the text you want to store.',
      'Place destination under name, = under stores, and "Mars" under text.',
    ],
    continueLabel: 'Continue to Signal',
    assembly: {
      instruction: 'Build your Python line',
      pieces: [
        {
          id: 'destination',
          source: 'destination',
          kind: 'name',
          accessibleLabel: 'variable name destination',
        },
        {
          id: 'equals',
          source: '=',
          kind: 'operator',
          accessibleLabel: 'assignment operator equals',
        },
        {
          id: 'mars',
          source: '"Mars"',
          kind: 'text',
          accessibleLabel: 'text value Mars in quotation marks',
        },
      ],
      slots: [
        { id: 'name', label: 'name', accepts: ['name'] },
        { id: 'operator', label: 'stores', accepts: ['operator'] },
        { id: 'value', label: 'text', accepts: ['text'] },
      ],
      sourceParts: [
        { slotId: 'name' },
        ' ',
        { slotId: 'operator' },
        ' ',
        { slotId: 'value' },
      ],
    },
  },
  {
    id: 'signal',
    title: 'Signal',
    inputMode: 'hybrid',
    concept: 'print() reveals a stored value in the output.',
    objective: 'Show Nova what is stored inside destination.',
    dialogue:
      'Mars is in my memory. Now let’s ask Python to show us what is stored there.',
    starterCode: 'destination = "Mars"\nprint()',
    expectedGlobals: ['destination'],
    hints: [
      'Put the variable name inside the parentheses so print() knows what to show.',
      'Complete the second line like this: print(destination)',
    ],
    continueLabel: 'Continue to Launch',
    hybrid: {
      instruction: 'Drag this into print(), or type it yourself.',
      pieces: [
        {
          id: 'hybrid-destination',
          source: 'destination',
          kind: 'name',
          accessibleLabel: 'variable name destination',
        },
      ],
      target: { before: 'print(', after: ')' },
    },
  },
  {
    id: 'launch',
    title: 'Launch',
    inputMode: 'editor',
    concept: 'Use assignment and print() again without the scaffold.',
    objective:
      'Store the text ready in a variable named status, then print it.',
    dialogue:
      'One last check, Navigator. Store our launch status, then send it to the console.',
    starterCode:
      'destination = "Mars"\nprint(destination)\n\n# Store the launch status, then print it\n',
    expectedGlobals: ['destination', 'status'],
    hints: [
      'Repeat the two patterns you already used: name = "text", then print(name).',
      'Add these lines:\nstatus = "ready"\nprint(status)',
    ],
    continueLabel: 'Restore the route',
  },
]

export const restoreNavigationMission: MissionDefinition = {
  id: 'restore-navigation',
  number: 1,
  title: 'Restore Navigation',
  shortTitle: 'Navigation',
  intro: [
    {
      eyebrow: 'Systems online',
      text: 'Oh—hello. I’m Nova. My navigation system is online… mostly.',
    },
    {
      eyebrow: 'Destination missing',
      text: 'The flight card says Mars, but my memory core has forgotten where we’re going.',
    },
    {
      eyebrow: 'Python link found',
      text: 'My systems understand Python. Help me store the destination, and we can rebuild the route together.',
    },
  ],
  beats,
  celebration: {
    eyebrow: 'All systems ready',
    headline: 'Route restored.',
    supporting: 'You just wrote and ran a real Python program.',
    action: 'View the route',
  },
  completion: {
    eyebrow: 'Mission complete',
    headline: 'You’re officially a Python navigator.',
    supporting:
      'Nova’s route is restored, and your progress is saved on this device.',
    codeLabel: 'Your first program',
    recaps: [
      'Variables give information a name.',
      'Quotation marks identify text.',
      'print() displays a stored value.',
    ],
    footer: 'A new signal is waiting on the navigation map.',
  },
}

export function nextRestoreNavigationCode(
  beatIndex: number,
  currentCode: string,
): string {
  if (beatIndex === 0) return `${currentCode.trim()}\nprint()`
  if (beatIndex === 1) {
    return `${currentCode.trim()}\n\n# Store the launch status, then print it\n`
  }
  return currentCode
}

export function validateRestoreNavigationBeat(
  beatIndex: number,
  result: RunResult,
): BeatValidation {
  if (result.error) {
    return { success: false, message: friendlyRuntimeError(result.error.kind) }
  }
  if (result.globals.destination !== 'Mars') {
    return {
      success: false,
      message:
        'Almost there. Make sure destination stores the text "Mars" with a capital M.',
    }
  }
  if (beatIndex === 0) {
    return {
      success: true,
      message:
        'It worked—Mars is stored in my memory. Python remembered it even though nothing appeared in the output.',
    }
  }
  if (!hasOutput(result, 'Mars')) {
    return {
      success: false,
      message:
        'Mars is stored, but it is still hidden. Print the destination variable to reveal it.',
    }
  }
  if (beatIndex === 1) {
    return {
      success: true,
      message:
        'There it is. print() showed us the value stored inside destination.',
    }
  }
  if (result.globals.status !== 'ready') {
    return {
      success: false,
      message:
        'The destination is working. Now create a status variable that stores the text "ready".',
    }
  }
  if (!hasOutput(result, 'ready')) {
    return {
      success: false,
      message:
        'The launch status is stored. Print the status variable so my console can receive it.',
    }
  }
  return {
    success: true,
    message:
      'Ready received. You stored information and asked Python to show it—all on your own.',
  }
}
