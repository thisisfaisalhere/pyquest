import { useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { CodeAssembly } from './components/CodeAssembly'
import { HybridInsert } from './components/HybridInsert'
import { Nova } from './components/Nova'
import {
  PythonEditor,
  type PythonEditorHandle,
} from './components/PythonEditor'
import { lessonBeats, sourceFromPlacements, validateBeat } from './mission'
import {
  clearProgress,
  defaultState,
  loadProgress,
  saveProgress,
} from './progress'
import { experienceReducer } from './reducer'
import type {
  ExperienceState,
  LessonBeat,
  ProgressV1,
  RuntimeStatus,
} from './types'
import { usePythonRuntime } from './usePythonRuntime'

const introDialogue = [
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
]

function App() {
  const [savedProgress, setSavedProgress] = useState<ProgressV1 | null>(() =>
    loadProgress(),
  )
  const [state, dispatch] = useReducer(experienceReducer, {
    ...defaultState,
    soundEnabled: savedProgress?.soundEnabled ?? false,
  })
  const runtime = usePythonRuntime()

  useEffect(() => {
    if (
      (state.phase === 'intro' || state.phase === 'lesson') &&
      runtime.status === 'idle'
    ) {
      runtime.initialize()
    }
  }, [runtime, state.phase])

  useEffect(() => {
    if (state.phase === 'landing') return
    saveProgress(state)
    setSavedProgress({
      version: 1,
      phase: state.phase,
      introStep: state.introStep,
      beatIndex: state.beatIndex,
      completedBeats: state.completedBeats,
      code: state.code,
      placements: state.placements,
      hintLevel: state.hintLevel,
      failedAttempts: state.failedAttempts,
      soundEnabled: state.soundEnabled,
      completed: state.completed,
    })
  }, [state])

  function startFresh() {
    clearProgress()
    setSavedProgress(null)
    dispatch({ type: 'START' })
  }

  function restart() {
    if (
      state.phase !== 'landing' &&
      !window.confirm('Restart the mission from the beginning?')
    ) {
      return
    }
    clearProgress()
    setSavedProgress(null)
    dispatch({ type: 'RESET' })
  }

  function returnHome() {
    clearProgress()
    setSavedProgress(null)
    dispatch({ type: 'RESET' })
  }

  const sound = useSound(state.soundEnabled)

  return (
    <div className="relative min-h-svh overflow-hidden bg-canvas text-ink">
      <Starfield />
      {state.phase !== 'landing' &&
        state.phase !== 'intro' &&
        state.phase !== 'complete' && (
          <MissionHeader
            state={state}
            onToggleSound={() => dispatch({ type: 'TOGGLE_SOUND' })}
            onRestart={restart}
          />
        )}

      <main className="relative z-10">
        {state.phase === 'landing' && (
          <Landing
            savedProgress={savedProgress}
            soundEnabled={state.soundEnabled}
            onToggleSound={() => dispatch({ type: 'TOGGLE_SOUND' })}
            onStart={() => {
              sound('soft')
              startFresh()
            }}
            onContinue={() => {
              if (!savedProgress) return
              sound('soft')
              dispatch({ type: 'RESTORE', progress: savedProgress })
            }}
            onRestart={startFresh}
          />
        )}
        {state.phase === 'intro' && (
          <Intro
            step={state.introStep}
            runtimeStatus={runtime.status}
            loadError={runtime.loadError}
            soundEnabled={state.soundEnabled}
            onToggleSound={() => dispatch({ type: 'TOGGLE_SOUND' })}
            onNext={() => {
              sound('soft')
              dispatch({ type: 'INTRO_NEXT' })
            }}
            onOpen={() => {
              sound('success')
              dispatch({ type: 'OPEN_CONSOLE' })
            }}
            onRetry={runtime.initialize}
          />
        )}
        {state.phase === 'lesson' && (
          <LessonWorkspace
            state={state}
            runtimeStatus={runtime.status}
            runCode={runtime.run}
            onDispatch={dispatch}
            onSuccessSound={() => sound('success')}
            onErrorSound={() => sound('error')}
          />
        )}
        {state.phase === 'celebration' && (
          <Celebration
            onContinue={() => {
              sound('success')
              dispatch({ type: 'SHOW_MAP' })
            }}
          />
        )}
        {state.phase === 'map' && (
          <MissionMap onContinue={() => dispatch({ type: 'SHOW_COMPLETE' })} />
        )}
        {state.phase === 'complete' && (
          <Completion
            code={state.code}
            soundEnabled={state.soundEnabled}
            onToggleSound={() => dispatch({ type: 'TOGGLE_SOUND' })}
            onReplay={() => {
              sound('soft')
              startFresh()
            }}
            onHome={returnHome}
          />
        )}
      </main>
    </div>
  )
}

function Landing({
  savedProgress,
  soundEnabled,
  onToggleSound,
  onStart,
  onContinue,
  onRestart,
}: {
  savedProgress: ProgressV1 | null
  soundEnabled: boolean
  onToggleSound: () => void
  onStart: () => void
  onContinue: () => void
  onRestart: () => void
}) {
  const hasProgress = !!savedProgress && !savedProgress.completed
  const completed = !!savedProgress?.completed

  return (
    <div className="mx-auto flex min-h-svh max-w-[1320px] flex-col px-5 sm:px-8">
      <header className="flex h-20 items-center justify-between">
        <Brand />
        <SoundButton enabled={soundEnabled} onClick={onToggleSound} />
      </header>

      <section className="grid flex-1 items-center gap-8 py-8 lg:grid-cols-[1.05fr_.95fr] lg:py-12">
        <div className="mx-auto max-w-2xl text-center lg:mx-0 lg:text-left">
          <span className="eyebrow">A 10-minute Python adventure</span>
          <h1 className="mt-5 font-display text-5xl leading-[.98] font-semibold tracking-[-0.045em] text-balance sm:text-6xl lg:text-7xl">
            Learn Python by helping Nova find her way to{' '}
            <span className="text-gradient">Mars.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-8 text-muted lg:mx-0">
            A short, hands-on adventure. No setup required.
          </p>

          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row lg:justify-start">
            <button
              type="button"
              className="primary-button w-full sm:w-auto"
              onClick={hasProgress ? onContinue : onStart}
            >
              {completed
                ? 'Replay mission'
                : hasProgress
                  ? 'Continue mission'
                  : 'Start the adventure'}
              <span aria-hidden="true">→</span>
            </button>
            {(hasProgress || completed) && (
              <button
                type="button"
                className="secondary-button w-full sm:w-auto"
                onClick={onRestart}
              >
                Start over
              </button>
            )}
          </div>

          <ul className="mt-10 grid gap-3 text-left sm:grid-cols-3">
            {[
              'Build with real Python',
              'Start with guided pieces',
              'Write your first program',
            ].map((promise) => (
              <li
                key={promise}
                className="flex items-center gap-2 text-sm text-[#c8d0e8]"
              >
                <span className="promise-check" aria-hidden="true">
                  ✓
                </span>
                {promise}
              </li>
            ))}
          </ul>
        </div>

        <div className="hero-orbit" aria-hidden="true">
          <div className="planet-mars" />
          <div className="route-dash route-dash-hero" />
          <Nova mood="idle" />
          <div className="nav-card">
            <span>DESTINATION</span>
            <strong>— — —</strong>
            <i>MEMORY OFFLINE</i>
          </div>
        </div>
      </section>
    </div>
  )
}

function Intro({
  step,
  runtimeStatus,
  loadError,
  soundEnabled,
  onToggleSound,
  onNext,
  onOpen,
  onRetry,
}: {
  step: number
  runtimeStatus: RuntimeStatus
  loadError: string
  soundEnabled: boolean
  onToggleSound: () => void
  onNext: () => void
  onOpen: () => void
  onRetry: () => void
}) {
  const current = introDialogue[step]
  const isFinal = step === introDialogue.length - 1

  return (
    <div className="mx-auto flex min-h-svh max-w-[1200px] flex-col px-5 sm:px-8">
      <header className="flex h-20 items-center justify-between">
        <Brand />
        <SoundButton enabled={soundEnabled} onClick={onToggleSound} />
      </header>
      <section className="grid flex-1 items-center gap-8 pb-12 lg:grid-cols-2">
        <div className="relative flex min-h-[390px] items-center justify-center">
          <div className="intro-console">
            <span>FLIGHT CARD</span>
            <strong>{step >= 1 ? 'MARS' : 'ENCRYPTED'}</strong>
            <i className={step >= 1 ? 'text-warning' : ''}>
              {step >= 1 ? 'MEMORY MISMATCH' : 'SCANNING'}
            </i>
          </div>
          <Nova mood={step === 1 ? 'concerned' : 'thinking'} />
        </div>

        <div className="glass-panel max-w-xl p-6 sm:p-9">
          <div
            className="mb-8 flex gap-2"
            aria-label={`Story moment ${step + 1} of 3`}
          >
            {introDialogue.map((_, index) => (
              <span
                key={index}
                className={`h-1.5 flex-1 rounded-full ${
                  index <= step ? 'bg-primary' : 'bg-white/10'
                }`}
              />
            ))}
          </div>
          <span className="eyebrow">{current.eyebrow}</span>
          <p className="mt-4 font-display text-3xl leading-tight font-medium text-balance sm:text-4xl">
            “{current.text}”
          </p>

          <div className="mt-9">
            {!isFinal ? (
              <button type="button" className="primary-button" onClick={onNext}>
                Continue <span aria-hidden="true">→</span>
              </button>
            ) : runtimeStatus === 'failed' ? (
              <div>
                <p className="mb-3 text-sm text-error">
                  The console didn’t wake up. {loadError}
                </p>
                <button
                  type="button"
                  className="primary-button"
                  onClick={onRetry}
                >
                  Try again
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="primary-button"
                onClick={onOpen}
                disabled={runtimeStatus !== 'ready'}
              >
                {runtimeStatus === 'ready'
                  ? 'Open navigation console'
                  : 'Preparing navigation console…'}
                {runtimeStatus === 'ready' && <span aria-hidden="true">→</span>}
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}

function LessonWorkspace({
  state,
  runtimeStatus,
  runCode,
  onDispatch,
  onSuccessSound,
  onErrorSound,
}: {
  state: ExperienceState
  runtimeStatus: RuntimeStatus
  runCode: (
    code: string,
    requestedGlobals: string[],
  ) => Promise<import('./types').RunResult>
  onDispatch: React.Dispatch<import('./types').ExperienceEvent>
  onSuccessSound: () => void
  onErrorSound: () => void
}) {
  const beat = lessonBeats[state.beatIndex]
  const editorRef = useRef<PythonEditorHandle>(null)
  const isRunning = runtimeStatus === 'running'
  const isComplete = state.completedBeats.includes(beat.id)
  const assemblySource = sourceFromPlacements(state.placements)
  const code =
    beat.inputMode === 'assemble'
      ? assemblySource
      : state.code || beat.starterCode
  const assemblyReady = Object.keys(state.placements).length === 3

  useEffect(() => {
    if (beat.inputMode !== 'assemble' && !state.code) {
      onDispatch({ type: 'UPDATE_CODE', code: beat.starterCode })
    }
  }, [beat, onDispatch, state.code])

  async function handleRun() {
    if (isRunning || runtimeStatus !== 'ready') return
    onDispatch({ type: 'UPDATE_CODE', code })
    const result = await runCode(code, beat.expectedGlobals)
    const validation = validateBeat(state.beatIndex, result)

    if (validation.success) {
      onSuccessSound()
      onDispatch({
        type: 'RUN_SUCCESS',
        output: result.stdout,
        feedback: validation.message,
      })
    } else {
      onErrorSound()
      onDispatch({
        type: 'RUN_FAILURE',
        output: result.stdout.length ? result.stdout : result.stderr,
        feedback: validation.message,
        errorDetail: result.error?.detail,
      })
    }
  }

  function continueJourney() {
    let nextCode = code
    if (state.beatIndex === 0) nextCode = `${code}\nprint()`
    if (state.beatIndex === 1) {
      nextCode = `${code.trim()}\n\n# Store the launch status, then print it\n`
    }
    onDispatch({ type: 'NEXT_BEAT', code: nextCode })
  }

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-5 sm:px-7 sm:py-8">
      <MobileObjective beat={beat} />
      <div className="lesson-grid">
        <aside className="story-panel hidden lg:flex">
          <Nova
            mood={
              state.feedbackTone === 'success'
                ? 'relieved'
                : state.feedbackTone === 'error'
                  ? 'concerned'
                  : 'thinking'
            }
            compact
          />
          <div>
            <span className="eyebrow">Nova</span>
            <p className="mt-3 font-display text-xl leading-snug">
              “{beat.dialogue}”
            </p>
          </div>
          <div className="concept-card">
            <span>NEW IDEA</span>
            <p>{beat.concept}</p>
          </div>
          <div>
            <span className="text-xs font-bold tracking-[.16em] text-muted uppercase">
              Your objective
            </span>
            <p className="mt-2 leading-7 text-[#dbe1f3]">{beat.objective}</p>
          </div>
          <HintArea state={state} beat={beat} onDispatch={onDispatch} />
        </aside>

        <section className="workspace-panel">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/8 px-5 py-5 sm:px-7">
            <div>
              <span className="eyebrow">Checkpoint {state.beatIndex + 1}</span>
              <h1 className="mt-1 font-display text-2xl font-semibold">
                {beat.title}
              </h1>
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

          <div className={`code-area ${isRunning ? 'is-running' : ''}`}>
            {beat.inputMode === 'assemble' ? (
              <CodeAssembly
                placements={state.placements}
                onPlace={(slotId, pieceId) =>
                  onDispatch({ type: 'PLACE_PIECE', slotId, pieceId })
                }
                onRemove={(slotId) =>
                  onDispatch({ type: 'REMOVE_PIECE', slotId })
                }
                disabled={isRunning || isComplete}
              />
            ) : beat.inputMode === 'hybrid' ? (
              <HybridInsert
                disabled={isRunning || isComplete}
                onInsert={() =>
                  editorRef.current?.insertInsidePrint('destination')
                }
              >
                <PythonEditor
                  ref={editorRef}
                  value={code}
                  onChange={(nextCode) =>
                    onDispatch({ type: 'UPDATE_CODE', code: nextCode })
                  }
                  readOnly={isRunning || isComplete}
                />
              </HybridInsert>
            ) : (
              <div className="editor-shell">
                <PythonEditor
                  ref={editorRef}
                  value={code}
                  onChange={(nextCode) =>
                    onDispatch({ type: 'UPDATE_CODE', code: nextCode })
                  }
                  readOnly={isRunning || isComplete}
                />
              </div>
            )}
          </div>

          <div className="border-t border-white/8 px-5 py-5 sm:px-7">
            <div className="mb-4 flex flex-col-reverse items-stretch justify-between gap-3 sm:flex-row sm:items-center">
              <p className="text-sm text-muted">
                {beat.inputMode === 'assemble' && !assemblyReady
                  ? 'Place all three pieces to run the code.'
                  : 'Your code runs safely inside this browser.'}
              </p>
              {isComplete ? (
                <button
                  type="button"
                  className="primary-button"
                  onClick={continueJourney}
                >
                  {state.beatIndex === 0
                    ? 'Continue to Signal'
                    : state.beatIndex === 1
                      ? 'Continue to Launch'
                      : 'Restore the route'}
                  <span aria-hidden="true">→</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="run-button"
                  onClick={handleRun}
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

          <div className="border-t border-white/8 p-5 lg:hidden">
            <HintArea state={state} beat={beat} onDispatch={onDispatch} />
          </div>
        </section>
      </div>
    </div>
  )
}

function HintArea({
  state,
  beat,
  onDispatch,
}: {
  state: ExperienceState
  beat: LessonBeat
  onDispatch: React.Dispatch<import('./types').ExperienceEvent>
}) {
  const hint = state.hintLevel ? beat.hints[state.hintLevel - 1] : ''
  return (
    <div className="mt-auto">
      {hint && (
        <div className="hint-copy">
          <span>Nova’s hint {state.hintLevel}/2</span>
          <p className="whitespace-pre-line">{hint}</p>
        </div>
      )}
      {state.hintLevel < 2 && (
        <button
          type="button"
          className={`hint-button ${state.failedAttempts >= 2 ? 'needs-attention' : ''}`}
          onClick={() => onDispatch({ type: 'SHOW_HINT' })}
        >
          <span aria-hidden="true">✦</span>
          {state.failedAttempts >= 2 && state.hintLevel === 0
            ? 'Need a hint?'
            : state.hintLevel === 0
              ? 'Show a hint'
              : 'One more hint'}
        </button>
      )}
    </div>
  )
}

function OutputConsole({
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

function MobileObjective({ beat }: { beat: LessonBeat }) {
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

function MissionHeader({
  state,
  onToggleSound,
  onRestart,
}: {
  state: ExperienceState
  onToggleSound: () => void
  onRestart: () => void
}) {
  return (
    <header className="relative z-20 border-b border-white/8 bg-canvas/70 backdrop-blur-xl">
      <div className="mx-auto flex min-h-18 max-w-[1380px] items-center justify-between gap-4 px-4 sm:px-7">
        <Brand compact />
        <div
          className="hidden flex-1 items-center justify-center gap-2 sm:flex"
          aria-label={`Mission progress: ${state.completedBeats.length} of 3 checkpoints complete`}
        >
          {lessonBeats.map((beat, index) => {
            const completed = state.completedBeats.includes(beat.id)
            const active = state.phase === 'lesson' && state.beatIndex === index
            return (
              <div
                key={beat.id}
                className={`checkpoint ${completed ? 'is-complete' : ''} ${active ? 'is-active' : ''}`}
              >
                <span>{completed ? '✓' : index + 1}</span>
                <strong>{beat.title}</strong>
              </div>
            )
          })}
        </div>
        <div className="flex items-center gap-2">
          <SoundButton
            enabled={state.soundEnabled}
            onClick={onToggleSound}
            compact
          />
          <button
            type="button"
            className="icon-button"
            onClick={onRestart}
            aria-label="Restart mission"
            title="Restart mission"
          >
            ↻
          </button>
        </div>
      </div>
    </header>
  )
}

function Celebration({ onContinue }: { onContinue: () => void }) {
  return (
    <div className="relative flex min-h-[calc(100svh-72px)] items-center justify-center px-5 py-12 text-center">
      <StarBurst />
      <div className="relative z-10 max-w-2xl">
        <div className="mx-auto mb-5 w-52">
          <Nova mood="celebrating" />
        </div>
        <span className="eyebrow text-success">All systems ready</span>
        <h1 className="mt-4 font-display text-5xl font-semibold tracking-tight sm:text-7xl">
          Route restored.
        </h1>
        <p className="mx-auto mt-5 max-w-lg text-lg leading-8 text-muted">
          You just wrote and ran a real Python program.
        </p>
        <button
          type="button"
          className="primary-button mt-8"
          onClick={onContinue}
        >
          View the route <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  )
}

function MissionMap({ onContinue }: { onContinue: () => void }) {
  return (
    <div className="mx-auto flex min-h-[calc(100svh-72px)] max-w-[1200px] flex-col px-5 py-10 sm:px-8">
      <div className="text-center">
        <span className="eyebrow">Navigation map</span>
        <h1 className="mt-3 font-display text-4xl font-semibold sm:text-6xl">
          Mars is ahead.
        </h1>
      </div>
      <RouteMap />
      <div className="mx-auto max-w-xl text-center">
        <p className="font-display text-xl leading-8">
          “Mars is ahead. And somewhere beyond it… I think another signal is
          waiting.”
        </p>
        <p className="mt-2 text-sm text-muted">— Nova</p>
        <button
          type="button"
          className="primary-button mt-7"
          onClick={onContinue}
        >
          Review mission <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  )
}

function Completion({
  code,
  soundEnabled,
  onToggleSound,
  onReplay,
  onHome,
}: {
  code: string
  soundEnabled: boolean
  onToggleSound: () => void
  onReplay: () => void
  onHome: () => void
}) {
  return (
    <div className="mx-auto flex min-h-svh max-w-[1100px] flex-col px-5 sm:px-8">
      <header className="flex h-20 items-center justify-between">
        <Brand />
        <SoundButton enabled={soundEnabled} onClick={onToggleSound} />
      </header>
      <section className="grid flex-1 items-center gap-8 py-8 lg:grid-cols-2">
        <div>
          <span className="eyebrow text-success">Mission complete</span>
          <h1 className="mt-4 font-display text-5xl leading-tight font-semibold tracking-tight">
            You’re officially a Python navigator.
          </h1>
          <p className="mt-5 text-lg leading-8 text-muted">
            Nova’s route is restored, and your progress is saved on this device.
          </p>
          <ul className="mt-7 space-y-3">
            {[
              'Variables give information a name.',
              'Quotation marks identify text.',
              'print() displays a stored value.',
            ].map((item) => (
              <li key={item} className="recap-item">
                <span aria-hidden="true">✓</span>
                {item}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button type="button" className="primary-button" onClick={onReplay}>
              Replay mission <span aria-hidden="true">↻</span>
            </button>
            <button type="button" className="secondary-button" onClick={onHome}>
              Return to start
            </button>
          </div>
        </div>

        <div className="glass-panel overflow-hidden">
          <div className="flex items-center justify-between border-b border-white/8 px-5 py-4">
            <span className="text-xs font-bold tracking-[.16em] text-muted uppercase">
              Your first program
            </span>
            <span className="rounded-full bg-success/10 px-3 py-1 text-xs font-bold text-success">
              COMPLETE
            </span>
          </div>
          <pre className="overflow-auto p-6 font-mono text-sm leading-7 text-[#dce5ff]">
            <code>{code.trim()}</code>
          </pre>
        </div>
      </section>
      <footer className="py-6 text-center text-sm text-muted">
        Nova’s journey will continue.
      </footer>
    </div>
  )
}

function RouteMap() {
  return (
    <div className="route-map" aria-label="Nova's restored route to Mars">
      <div className="ship-node">
        <span>01</span>
        <strong>NOVA</strong>
        <i>LAUNCHED</i>
      </div>
      <svg viewBox="0 0 1000 320" aria-hidden="true">
        <defs>
          <linearGradient id="route-line" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#8b7cff" />
            <stop offset="1" stopColor="#4edce7" />
          </linearGradient>
          <filter id="route-glow">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path
          className="route-path"
          d="M145 218 C330 70, 535 280, 760 122"
          fill="none"
          stroke="url(#route-line)"
          strokeWidth="5"
          strokeLinecap="round"
          filter="url(#route-glow)"
        />
        <circle cx="145" cy="218" r="10" fill="#8b7cff" />
        <circle cx="760" cy="122" r="10" fill="#4edce7" />
        <path
          d="M850 95 C910 70, 945 100, 980 58"
          fill="none"
          stroke="#8b7cff"
          strokeOpacity=".25"
          strokeWidth="3"
          strokeDasharray="8 14"
        />
        <circle
          className="future-signal"
          cx="980"
          cy="58"
          r="7"
          fill="#8b7cff"
        />
      </svg>
      <div className="mars-node">
        <div />
        <strong>MARS</strong>
        <span>ROUTE LOCKED</span>
      </div>
      <div className="signal-label">distant signal</div>
    </div>
  )
}

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2 font-display font-bold tracking-tight">
      <span className="brand-mark" aria-hidden="true">
        &gt;_
      </span>
      {!compact && <span>PyQuest</span>}
      {compact && <span className="hidden sm:inline">PyQuest</span>}
    </div>
  )
}

function SoundButton({
  enabled,
  onClick,
  compact = false,
}: {
  enabled: boolean
  onClick: () => void
  compact?: boolean
}) {
  return (
    <button
      type="button"
      className="icon-button"
      onClick={onClick}
      aria-label={enabled ? 'Mute sound' : 'Turn on sound'}
      title={enabled ? 'Mute sound' : 'Turn on sound'}
    >
      <span aria-hidden="true">{enabled ? '♪' : '♪̸'}</span>
      {!compact && (
        <span className="sr-only">{enabled ? 'Sound on' : 'Sound off'}</span>
      )}
    </button>
  )
}

function Starfield() {
  return (
    <div
      className="starfield pointer-events-none fixed inset-0"
      aria-hidden="true"
    >
      <div />
      <div />
      <div />
    </div>
  )
}

function StarBurst() {
  const stars = useMemo(() => Array.from({ length: 20 }), [])
  return (
    <div className="star-burst" aria-hidden="true">
      {stars.map((_, index) => (
        <i key={index} style={{ '--i': index } as React.CSSProperties} />
      ))}
    </div>
  )
}

function useSound(enabled: boolean) {
  return (type: 'soft' | 'success' | 'error') => {
    if (!enabled) return
    const AudioContextClass =
      window.AudioContext ??
      (
        window as typeof window & {
          webkitAudioContext?: typeof AudioContext
        }
      ).webkitAudioContext
    if (!AudioContextClass) return
    const context = new AudioContextClass()
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = type === 'error' ? 'triangle' : 'sine'
    oscillator.frequency.value =
      type === 'success' ? 660 : type === 'error' ? 180 : 420
    gain.gain.setValueAtTime(0.0001, context.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.08, context.currentTime + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.18)
    oscillator.connect(gain).connect(context.destination)
    oscillator.start()
    oscillator.stop(context.currentTime + 0.2)
    oscillator.addEventListener('ended', () => void context.close())
  }
}

export default App
