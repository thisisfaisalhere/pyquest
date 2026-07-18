export type ExperiencePhase =
  'landing' | 'intro' | 'lesson' | 'celebration' | 'map' | 'complete'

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
  kind: 'name' | 'operator' | 'text'
  accessibleLabel: string
}

export interface DropSlot {
  id: string
  label: string
  accepts: CodePiece['kind']
}

export interface LessonBeat {
  id: 'memory' | 'signal' | 'launch'
  title: string
  inputMode: InputMode
  concept: string
  objective: string
  dialogue: string
  starterCode: string
  expectedGlobals: string[]
  hints: [string, string]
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

export interface ExperienceState extends ProgressV1 {
  feedback: string
  feedbackTone: 'neutral' | 'success' | 'error'
  output: string[]
  errorDetail: string
}

export type ExperienceEvent =
  | { type: 'START' }
  | { type: 'RESTORE'; progress: ProgressV1 }
  | { type: 'INTRO_NEXT' }
  | { type: 'OPEN_CONSOLE' }
  | { type: 'PLACE_PIECE'; slotId: string; pieceId: string }
  | { type: 'REMOVE_PIECE'; slotId: string }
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
  | { type: 'TOGGLE_SOUND' }
  | { type: 'RESET' }
