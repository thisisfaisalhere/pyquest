export type ExperiencePhase =
  'landing' | 'intro' | 'lesson' | 'celebration' | 'map' | 'complete'

export type MissionPhase = Exclude<ExperiencePhase, 'landing' | 'map'>

export type MissionId = 'restore-navigation' | 'amplify-signal' | 'landing-burn'

export type InputMode = 'assemble' | 'hybrid' | 'editor'

export type RuntimeStatus = 'idle' | 'loading' | 'ready' | 'running' | 'failed'

export type RuntimeErrorKind =
  | 'syntax'
  | 'name'
  | 'type'
  | 'unsupported-input'
  | 'timeout'
  | 'initialization'
  | 'unknown'

export interface RuntimeError {
  kind: RuntimeErrorKind
  message: string
  detail: string
}

export interface RunResult {
  stdout: string[]
  stderr: string[]
  globals: Record<string, unknown>
  error?: RuntimeError
}

export interface CodePiece {
  id: string
  source: string
  kind: 'name' | 'operator' | 'text' | 'number'
  accessibleLabel: string
}

export interface DropSlot {
  id: string
  label: string
  accepts: CodePiece['kind'][]
}

export type AssemblySourcePart = string | { slotId: string }

export interface AssemblySchema {
  instruction: string
  pieces: CodePiece[]
  slots: DropSlot[]
  sourceParts: AssemblySourcePart[]
}

export interface HybridSchema {
  instruction: string
  pieces: CodePiece[]
  target: {
    before: string
    after: string
  }
}

export interface LessonBeat {
  id: string
  title: string
  inputMode: InputMode
  concept: string
  objective: string
  dialogue: string
  starterCode: string
  expectedGlobals: string[]
  hints: [string, string]
  assembly?: AssemblySchema
  hybrid?: HybridSchema
  continueLabel: string
}

export interface IntroMoment {
  eyebrow: string
  text: string
}

export interface MissionDefinition {
  id: MissionId
  number: number
  title: string
  shortTitle: string
  prerequisiteMissionId?: MissionId
  intro: IntroMoment[]
  beats: LessonBeat[]
  celebration: {
    eyebrow: string
    headline: string
    supporting: string
    action: string
  }
  completion: {
    eyebrow: string
    headline: string
    supporting: string
    codeLabel: string
    recaps: string[]
    footer: string
  }
}

export interface MissionProgress {
  phase: MissionPhase
  introStep: number
  beatIndex: number
  completedBeats: string[]
  code: string
  placements: Record<string, string>
  pieceOrders?: Record<string, string[]>
  hintLevel: number
  failedAttempts: number
  completed: boolean
}

export interface ProgressV1 {
  version: 1
  phase: ExperiencePhase
  introStep: number
  beatIndex: number
  completedBeats: string[]
  code: string
  placements: Record<string, string>
  hintLevel: number
  failedAttempts: number
  soundEnabled: boolean
  completed: boolean
}

export interface ProgressV2 {
  version: 2
  phase: ExperiencePhase
  activeMissionId: MissionId | null
  missions: Partial<Record<MissionId, MissionProgress>>
  completedMissionIds: MissionId[]
  soundEnabled: boolean
}

export interface ExperienceState extends ProgressV2 {
  feedback: string
  feedbackTone: 'neutral' | 'success' | 'error'
  output: string[]
  errorDetail: string
}

export type ExperienceEvent =
  | { type: 'START' }
  | { type: 'RESTORE'; progress: ProgressV2 }
  | { type: 'START_MISSION'; missionId: MissionId }
  | { type: 'OPEN_DEBRIEF'; missionId: MissionId }
  | { type: 'REPLAY_MISSION'; missionId: MissionId }
  | { type: 'INTRO_NEXT' }
  | { type: 'OPEN_CONSOLE' }
  | { type: 'PLACE_PIECE'; slotId: string; pieceId: string }
  | { type: 'REMOVE_PIECE'; slotId: string }
  | { type: 'SET_PIECE_ORDER'; beatId: string; pieceIds: string[] }
  | { type: 'UPDATE_CODE'; code: string }
  | {
      type: 'RUN_SUCCESS'
      output: string[]
      feedback: string
      errorDetail?: string
    }
  | {
      type: 'RUN_FAILURE'
      output: string[]
      feedback: string
      errorDetail?: string
    }
  | { type: 'NEXT_BEAT'; code: string }
  | { type: 'SHOW_HINT' }
  | { type: 'SHOW_MAP' }
  | { type: 'SHOW_COMPLETE' }
  | { type: 'GO_LANDING' }
  | { type: 'TOGGLE_SOUND' }
  | { type: 'RESET_MISSION' }
  | { type: 'RESET_JOURNEY' }
