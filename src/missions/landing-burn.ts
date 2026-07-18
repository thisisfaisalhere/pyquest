import type { LessonBeat, MissionDefinition, MissionProgress } from '../types'

const operatorPieces = [
  {
    id: 'operator-plus',
    source: '+',
    kind: 'operator' as const,
    accessibleLabel: 'addition operator plus',
  },
  {
    id: 'operator-minus',
    source: '-',
    kind: 'operator' as const,
    accessibleLabel: 'subtraction operator minus',
  },
  {
    id: 'operator-multiply',
    source: '*',
    kind: 'operator' as const,
    accessibleLabel: 'multiplication operator star',
  },
]

const beats: LessonBeat[] = [
  {
    id: 'reserve',
    title: 'Reserve',
    inputMode: 'assemble',
    concept: '- subtracts one number from another.',
    objective:
      'Subtract the protected reserve from the total fuel, then print usable_fuel.',
    dialogue:
      'First, protect the fuel we cannot spend. Calculate how much remains available for landing.',
    starterCode: '',
    expectedGlobals: ['fuel', 'reserve', 'usable_fuel'],
    hints: [
      'Subtract the protected reserve from the total fuel.',
      'Complete the calculation as usable_fuel = fuel - reserve.',
    ],
    continueLabel: 'Continue to Burn',
    assembly: {
      instruction: 'Choose the operator that protects the reserve',
      pieces: operatorPieces,
      slots: [
        {
          id: 'reserve-operator',
          label: 'operator',
          accepts: ['operator'],
        },
      ],
      sourceParts: [
        'fuel = 100\nreserve = 25\nusable_fuel = fuel ',
        { slotId: 'reserve-operator' },
        ' reserve\nprint(usable_fuel)',
      ],
    },
  },
  {
    id: 'burn',
    title: 'Burn',
    inputMode: 'hybrid',
    concept:
      '* multiplies an amount. Python uses a star instead of the × symbol.',
    objective:
      'Multiply 20 units per second by 3 seconds, then print burn_fuel.',
    dialogue:
      'Now calculate the engine burn. The same fuel amount will be used during each second.',
    starterCode:
      'fuel = 100\nreserve = 25\nusable_fuel = fuel - reserve\nprint(usable_fuel)\n\nfuel_per_second = 20\nburn_seconds = 3\nburn_fuel = fuel_per_second  burn_seconds\nprint(burn_fuel)',
    expectedGlobals: [
      'fuel',
      'reserve',
      'usable_fuel',
      'fuel_per_second',
      'burn_seconds',
      'burn_fuel',
    ],
    hints: [
      'The engine uses 20 units during each of 3 seconds.',
      'Complete the calculation as burn_fuel = fuel_per_second * burn_seconds.',
    ],
    continueLabel: 'Continue to Touchdown',
    hybrid: {
      instruction:
        'Choose an operator for the open space, or type it yourself.',
      pieces: operatorPieces.map((piece) => ({
        ...piece,
        id: `burn-${piece.id}`,
      })),
      target: {
        before: 'burn_fuel = fuel_per_second',
        after: 'burn_seconds',
      },
    },
  },
  {
    id: 'touchdown',
    title: 'Touchdown',
    inputMode: 'editor',
    concept:
      'Calculation results can be stored in variables and used in a new calculation.',
    objective:
      'Subtract burn_fuel from usable_fuel, store remaining_fuel, then print it.',
    dialogue:
      'The landing burn is ready. Confirm what remains after the engines fire, and I can descend.',
    starterCode:
      'fuel = 100\nreserve = 25\nusable_fuel = fuel - reserve\nprint(usable_fuel)\n\nfuel_per_second = 20\nburn_seconds = 3\nburn_fuel = fuel_per_second * burn_seconds\nprint(burn_fuel)\n\n# Subtract burn_fuel from usable_fuel\n# Store the result as remaining_fuel, then print it\n',
    expectedGlobals: [
      'fuel',
      'reserve',
      'usable_fuel',
      'fuel_per_second',
      'burn_seconds',
      'burn_fuel',
      'remaining_fuel',
    ],
    hints: [
      'Use the two results you already calculated: usable fuel and burn fuel.',
      'Add these lines:\nremaining_fuel = usable_fuel - burn_fuel\nprint(remaining_fuel)',
    ],
    continueLabel: 'Begin landing',
  },
]

export const landingBurnMission: MissionDefinition = {
  id: 'landing-burn',
  number: 3,
  title: 'Calculate the Landing Burn',
  shortTitle: 'Landing',
  prerequisiteMissionId: 'amplify-signal',
  intro: [
    {
      eyebrow: 'Landing telemetry',
      text: 'The signal is Mars landing telemetry. We have one safe window to descend.',
    },
    {
      eyebrow: 'Descent window open',
      text: 'Protect our fuel reserve, calculate the landing burn, and we can make it to the surface.',
    },
  ],
  beats,
  celebration: {
    eyebrow: 'Mars surface reached',
    headline: 'Touchdown confirmed.',
    supporting: 'Your Python calculations guided Nova safely onto Mars.',
    action: 'View the landing site',
  },
  completion: {
    eyebrow: 'Mission complete',
    headline: 'Nova has landed on Mars.',
    supporting:
      'The landing was precise, and your complete journey is saved on this device.',
    codeLabel: 'Your landing program',
    recaps: [
      '- subtracts one value from another.',
      '* multiplies or repeats a numeric amount.',
      'Variables can store calculation results.',
      'print() reveals those results.',
    ],
    footer: 'A quiet signal is waiting somewhere across the Martian surface.',
  },
}

export function nextLandingBurnCode(
  beatIndex: number,
  currentCode: string,
): string {
  if (beatIndex === 0) {
    return `${currentCode.trim()}\n\nfuel_per_second = 20\nburn_seconds = 3\nburn_fuel = fuel_per_second  burn_seconds\nprint(burn_fuel)`
  }
  if (beatIndex === 1) {
    return `${currentCode.trim()}\n\n# Subtract burn_fuel from usable_fuel\n# Store the result as remaining_fuel, then print it\n`
  }
  return currentCode
}

export function getLandingFuel(progress: MissionProgress): number {
  if (progress.completedBeats.includes('touchdown')) return 15
  if (progress.completedBeats.includes('burn')) return 60
  if (progress.completedBeats.includes('reserve')) return 75
  return 100
}
