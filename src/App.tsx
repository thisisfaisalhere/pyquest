import { useEffect, useReducer, useState } from 'react'
import { Starfield } from './components/ExperienceChrome'
import { MissionHeader } from './components/MissionHeader'
import { useSound } from './hooks/useSound'
import { missions } from './missions'
import {
  clearProgress,
  defaultState,
  loadProgress,
  saveProgress,
} from './progress'
import { experienceReducer } from './reducer'
import { Celebration } from './screens/Celebration'
import { Completion } from './screens/Completion'
import { Intro } from './screens/Intro'
import { Landing } from './screens/Landing'
import { LessonWorkspace } from './screens/LessonWorkspace'
import { MissionMap } from './screens/MissionMap'
import type { ProgressV2 } from './types'
import { usePythonRuntime } from './usePythonRuntime'

function App() {
  const [savedProgress, setSavedProgress] = useState<ProgressV2 | null>(() =>
    loadProgress(),
  )
  const [state, dispatch] = useReducer(experienceReducer, {
    ...defaultState,
    soundEnabled: savedProgress?.soundEnabled ?? false,
  })
  const runtime = usePythonRuntime()
  const currentMission = state.activeMissionId
    ? missions[state.activeMissionId]
    : null
  const currentProgress = state.activeMissionId
    ? state.missions[state.activeMissionId]
    : null
  const sound = useSound(state.soundEnabled)

  useEffect(() => {
    if (
      (state.phase === 'intro' || state.phase === 'lesson') &&
      runtime.status === 'idle'
    ) {
      runtime.initialize()
    }
  }, [runtime, state.phase])

  useEffect(() => {
    if (!Object.keys(state.missions).length) return
    setSavedProgress(saveProgress(state))
  }, [state])

  function startFresh() {
    clearProgress()
    setSavedProgress(null)
    dispatch({ type: 'START' })
  }

  function restartMission() {
    if (!window.confirm('Restart this mission from the beginning?')) return
    dispatch({ type: 'RESET_MISSION' })
  }

  return (
    <div className="relative min-h-svh overflow-hidden bg-canvas text-ink">
      <Starfield />
      {state.phase !== 'landing' &&
        state.phase !== 'intro' &&
        state.phase !== 'complete' &&
        currentMission &&
        currentProgress && (
          <MissionHeader
            mission={currentMission}
            progress={currentProgress}
            phase={state.phase}
            soundEnabled={state.soundEnabled}
            onToggleSound={() => dispatch({ type: 'TOGGLE_SOUND' })}
            onRestart={restartMission}
            onMap={() => dispatch({ type: 'SHOW_MAP' })}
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
        {state.phase === 'intro' && currentMission && currentProgress && (
          <Intro
            mission={currentMission}
            step={currentProgress.introStep}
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
        {state.phase === 'lesson' && currentMission && currentProgress && (
          <LessonWorkspace
            state={state}
            mission={currentMission}
            progress={currentProgress}
            runtimeStatus={runtime.status}
            runCode={runtime.run}
            onDispatch={dispatch}
            onSuccessSound={() => sound('success')}
            onErrorSound={() => sound('error')}
          />
        )}
        {state.phase === 'celebration' && currentMission && (
          <Celebration
            mission={currentMission}
            onContinue={() => {
              sound('success')
              dispatch({ type: 'SHOW_MAP' })
            }}
          />
        )}
        {state.phase === 'map' && (
          <MissionMap
            state={state}
            onOpenMission={(missionId) => {
              sound('soft')
              dispatch({ type: 'START_MISSION', missionId })
            }}
            onReviewMission={(missionId) =>
              dispatch({ type: 'OPEN_DEBRIEF', missionId })
            }
            onHome={() => dispatch({ type: 'GO_LANDING' })}
          />
        )}
        {state.phase === 'complete' && currentMission && currentProgress && (
          <Completion
            mission={currentMission}
            code={currentProgress.code}
            soundEnabled={state.soundEnabled}
            onToggleSound={() => dispatch({ type: 'TOGGLE_SOUND' })}
            onReplay={() => {
              sound('soft')
              dispatch({
                type: 'REPLAY_MISSION',
                missionId: currentMission.id,
              })
            }}
            onMap={() => dispatch({ type: 'SHOW_MAP' })}
            onHome={() => dispatch({ type: 'GO_LANDING' })}
          />
        )}
      </main>
    </div>
  )
}

export default App
