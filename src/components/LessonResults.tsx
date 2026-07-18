import { OutputConsole } from './LessonSupport'
import type {
  ExperienceState,
  LessonBeat,
  MissionDefinition,
  RuntimeStatus,
} from '../types'

export function WorkspaceHeader({
  mission,
  checkpoint,
  title,
  runtimeStatus,
}: {
  mission: MissionDefinition
  checkpoint: number
  title: string
  runtimeStatus: RuntimeStatus
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/8 px-5 py-5 sm:px-7">
      <div>
        <span className="eyebrow">
          Mission {mission.number} · Checkpoint {checkpoint}
        </span>
        <h1 className="mt-1 font-display text-2xl font-semibold">{title}</h1>
      </div>
      <div className="runtime-badge" data-status={runtimeStatus}>
        <span />
        {runtimeStatus === 'ready'
          ? 'Python ready'
          : runtimeStatus === 'running'
            ? 'Running'
            : 'Preparing Python'}
      </div>
    </div>
  )
}

export function WorkspaceResults({
  state,
  beat,
  isRunning,
  isComplete,
  assemblyReady,
  runtimeStatus,
  onRun,
  onContinue,
}: {
  state: ExperienceState
  beat: LessonBeat
  isRunning: boolean
  isComplete: boolean
  assemblyReady: boolean
  runtimeStatus: RuntimeStatus
  onRun: () => void
  onContinue: () => void
}) {
  return (
    <div className="border-t border-white/8 px-5 py-5 sm:px-7">
      <div className="mb-4 flex flex-col-reverse items-stretch justify-between gap-3 sm:flex-row sm:items-center">
        <p className="text-sm text-muted">
          {beat.inputMode === 'assemble' && !assemblyReady
            ? `Place ${beat.assembly?.slots.length === 1 ? 'a piece' : 'all pieces'} to run the code.`
            : 'Your code runs safely inside this browser.'}
        </p>
        {isComplete ? (
          <button type="button" className="primary-button" onClick={onContinue}>
            {beat.continueLabel} <span aria-hidden="true">→</span>
          </button>
        ) : (
          <button
            type="button"
            className="run-button"
            onClick={onRun}
            disabled={
              isRunning ||
              runtimeStatus !== 'ready' ||
              (beat.inputMode === 'assemble' && !assemblyReady)
            }
          >
            {isRunning ? (
              <>
                <span className="spinner" /> Running…
              </>
            ) : (
              <>
                Run code <span aria-hidden="true">▶</span>
              </>
            )}
          </button>
        )}
      </div>

      <OutputConsole
        lines={state.output}
        isRunning={isRunning}
        successful={state.feedbackTone === 'success'}
        errorDetail={state.errorDetail}
      />

      {state.feedback && (
        <div
          className={`feedback-card ${state.feedbackTone}`}
          role="status"
          aria-live="polite"
        >
          <span aria-hidden="true">
            {state.feedbackTone === 'success' ? '✓' : '↗'}
          </span>
          <div>
            <strong>
              {state.feedbackTone === 'success' ? 'Nice work' : 'Not yet'}
            </strong>
            <p>{state.feedback}</p>
          </div>
        </div>
      )}
    </div>
  )
}
