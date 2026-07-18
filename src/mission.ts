import type { CodePiece, DropSlot, LessonBeat, RunResult } from './types'

export const pieces: CodePiece[] = [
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
]

export const slots: DropSlot[] = [
  { id: 'name', label: 'name', accepts: 'name' },
  { id: 'operator', label: 'stores', accepts: 'operator' },
  { id: 'value', label: 'text', accepts: 'text' },
]

export const lessonBeats: LessonBeat[] = [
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
  },
]

export function sourceFromPlacements(
  placements: Record<string, string>,
): string {
  return slots
    .map((slot) => {
      const piece = pieces.find((item) => item.id === placements[slot.id])
      return piece?.source ?? ''
    })
    .filter(Boolean)
    .join(' ')
}

export function validateBeat(
  beatIndex: number,
  result: RunResult,
): { success: boolean; message: string } {
  if (result.error) {
    return { success: false, message: friendlyRuntimeError(result.error.kind) }
  }

  const destination = result.globals.destination
  if (destination !== 'Mars') {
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

  if (!result.stdout.some((line) => line.trim() === 'Mars')) {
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

  if (!result.stdout.some((line) => line.trim() === 'ready')) {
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

function friendlyRuntimeError(
  kind: RunResult['error'] extends infer _T
    ? NonNullable<RunResult['error']>['kind']
    : never,
): string {
  switch (kind) {
    case 'syntax':
      return 'Python got tangled on this line. Check the quotes and parentheses.'
    case 'name':
      return 'Python doesn’t know that name yet. Check how the variable is spelled.'
    case 'type':
      return 'Those pieces do not fit together yet. Check which value each line is using.'
    case 'unsupported-input':
      return 'This console cannot ask for typed input yet. Use the values already in your program.'
    case 'timeout':
      return 'That program kept running, so I stopped it safely. Let’s try a smaller command.'
    case 'initialization':
      return 'The navigation console did not wake up. Try preparing it again.'
    default:
      return 'That did not work yet, but your code is safe. Check the console details and try again.'
  }
}
