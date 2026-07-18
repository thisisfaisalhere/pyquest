import type { ExperienceEvent, LessonBeat, MissionProgress } from '../types'

export function HintArea({
  progress,
  beat,
  onDispatch,
}: {
  progress: MissionProgress
  beat: LessonBeat
  onDispatch: React.Dispatch<ExperienceEvent>
}) {
  const hint = progress.hintLevel ? beat.hints[progress.hintLevel - 1] : ''
  return (
    <div className="mt-auto">
      {hint && (
        <div className="hint-copy">
          <span>Nova’s hint {progress.hintLevel}/2</span>
          <p className="whitespace-pre-line">{hint}</p>
        </div>
      )}
      {progress.hintLevel < 2 && (
        <button
          type="button"
          className={`hint-button ${progress.failedAttempts >= 2 ? 'needs-attention' : ''}`}
          onClick={() => onDispatch({ type: 'SHOW_HINT' })}
        >
          <span aria-hidden="true">✦</span>
          {progress.failedAttempts >= 2 && progress.hintLevel === 0
            ? 'Need a hint?'
            : progress.hintLevel === 0
              ? 'Show a hint'
              : 'One more hint'}
        </button>
      )}
    </div>
  )
}

export function OutputConsole({
  lines,
  isRunning,
  successful,
  errorDetail,
}: {
  lines: string[]
  isRunning: boolean
  successful: boolean
  errorDetail: string
}) {
  return (
    <div className="output-console">
      <div className="output-header">
        <span>Python output</span>
        <div aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
      </div>
      <div
        className="min-h-16 p-4 font-mono text-sm leading-6"
        aria-live="polite"
      >
        {isRunning ? (
          <span className="text-cyan">Executing your program…</span>
        ) : lines.length ? (
          lines.map((line, index) => (
            <div key={`${line}-${index}`} className="output-line">
              {line}
            </div>
          ))
        ) : successful ? (
          <span className="text-muted">
            Program finished. Nothing was printed.
          </span>
        ) : (
          <span className="text-[#657196]">
            Output from print() will appear here.
          </span>
        )}
      </div>
      {errorDetail && (
        <details className="border-t border-white/8 px-4 py-3 text-xs text-muted">
          <summary className="cursor-pointer">Technical details</summary>
          <pre className="mt-3 overflow-auto whitespace-pre-wrap font-mono">
            {errorDetail}
          </pre>
        </details>
      )}
    </div>
  )
}

export function MobileObjective({ beat }: { beat: LessonBeat }) {
  return (
    <details className="mobile-objective mb-4 lg:hidden" open>
      <summary>
        <span>
          <small>{beat.title}</small>
          {beat.objective}
        </span>
        <i aria-hidden="true">⌄</i>
      </summary>
      <p>{beat.concept}</p>
    </details>
  )
}
