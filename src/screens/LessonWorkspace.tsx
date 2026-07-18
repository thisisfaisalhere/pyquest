import { useEffect } from 'react'
import { BeaconMeter } from '../components/BeaconVisuals'
import { LessonEditorSurface } from '../components/LessonEditorSurface'
import { WorkspaceHeader, WorkspaceResults } from '../components/LessonResults'
import { HintArea, MobileObjective } from '../components/LessonSupport'
import { Nova } from '../components/Nova'
import { FuelTelemetry } from '../components/LandingBurnVisuals'
import {
  codeForNextBeat,
  sourceFromPlacements,
  validateBeat,
} from '../missions'
import { getBeaconStrength } from '../missions/amplify-signal'
import { getLandingFuel } from '../missions/landing-burn'
import type {
  ExperienceEvent,
  ExperienceState,
  MissionDefinition,
  MissionProgress,
  RunResult,
  RuntimeStatus,
} from '../types'

interface LessonWorkspaceProps {
  state: ExperienceState
  mission: MissionDefinition
  progress: MissionProgress
  runtimeStatus: RuntimeStatus
  runCode: (code: string, requestedGlobals: string[]) => Promise<RunResult>
  onDispatch: React.Dispatch<ExperienceEvent>
  onSuccessSound: () => void
  onErrorSound: () => void
}

export function LessonWorkspace({
  state,
  mission,
  progress,
  runtimeStatus,
  runCode,
  onDispatch,
  onSuccessSound,
  onErrorSound,
}: LessonWorkspaceProps) {
  const beat = mission.beats[progress.beatIndex]
  const isRunning = runtimeStatus === 'running'
  const isComplete = progress.completedBeats.includes(beat.id)
  const code =
    beat.inputMode === 'assemble' && beat.assembly
      ? sourceFromPlacements(beat.assembly, progress.placements)
      : progress.code || beat.starterCode
  const assemblyReady =
    !beat.assembly ||
    beat.assembly.slots.every((slot) => progress.placements[slot.id])

  useEffect(() => {
    if (beat.inputMode !== 'assemble' && !progress.code) {
      onDispatch({ type: 'UPDATE_CODE', code: beat.starterCode })
    }
  }, [beat, onDispatch, progress.code])

  async function handleRun() {
    if (isRunning || runtimeStatus !== 'ready') return
    onDispatch({ type: 'UPDATE_CODE', code })
    const result = await runCode(code, beat.expectedGlobals)
    const validation = validateBeat(mission.id, progress.beatIndex, result)

    if (validation.success) {
      onSuccessSound()
      onDispatch({
        type: 'RUN_SUCCESS',
        output: result.stdout,
        feedback: validation.message,
      })
      return
    }

    onErrorSound()
    onDispatch({
      type: 'RUN_FAILURE',
      output: result.stdout.length ? result.stdout : result.stderr,
      feedback: validation.message,
      errorDetail: result.error?.detail,
    })
  }

  function continueJourney() {
    onDispatch({
      type: 'NEXT_BEAT',
      code: codeForNextBeat(mission.id, progress.beatIndex, code),
    })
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
          {mission.id === 'amplify-signal' && (
            <BeaconMeter
              strength={getBeaconStrength(progress)}
              label="Beacon strength"
            />
          )}
          {mission.id === 'landing-burn' && (
            <FuelTelemetry
              fuel={getLandingFuel(progress)}
              label="Landing telemetry"
            />
          )}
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
          <HintArea progress={progress} beat={beat} onDispatch={onDispatch} />
        </aside>

        <section className="workspace-panel">
          <WorkspaceHeader
            mission={mission}
            checkpoint={progress.beatIndex + 1}
            title={beat.title}
            runtimeStatus={runtimeStatus}
          />
          <LessonEditorSurface
            beat={beat}
            code={code}
            progress={progress}
            isRunning={isRunning}
            isComplete={isComplete}
            onDispatch={onDispatch}
          />
          <WorkspaceResults
            state={state}
            beat={beat}
            isRunning={isRunning}
            isComplete={isComplete}
            assemblyReady={assemblyReady}
            runtimeStatus={runtimeStatus}
            onRun={handleRun}
            onContinue={continueJourney}
          />

          <div className="border-t border-white/8 p-5 lg:hidden">
            {mission.id === 'amplify-signal' && (
              <BeaconMeter
                strength={getBeaconStrength(progress)}
                label="Beacon strength"
              />
            )}
            {mission.id === 'landing-burn' && (
              <FuelTelemetry
                fuel={getLandingFuel(progress)}
                label="Landing telemetry"
              />
            )}
            <HintArea progress={progress} beat={beat} onDispatch={onDispatch} />
          </div>
        </section>
      </div>
    </div>
  )
}
