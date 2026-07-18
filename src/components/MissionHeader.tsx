import { Brand, SoundButton } from './ExperienceChrome'
import type {
  ExperiencePhase,
  MissionDefinition,
  MissionProgress,
} from '../types'

interface MissionHeaderProps {
  mission: MissionDefinition
  progress: MissionProgress
  phase: ExperiencePhase
  soundEnabled: boolean
  onToggleSound: () => void
  onRestart: () => void
  onMap: () => void
}

export function MissionHeader({
  mission,
  progress,
  phase,
  soundEnabled,
  onToggleSound,
  onRestart,
  onMap,
}: MissionHeaderProps) {
  return (
    <header className="relative z-20 border-b border-white/8 bg-canvas/70 backdrop-blur-xl">
      <div className="mx-auto flex min-h-18 max-w-[1380px] items-center justify-between gap-4 px-4 sm:px-7">
        <Brand compact />
        <div
          className="hidden flex-1 items-center justify-center gap-2 sm:flex"
          aria-label={`Mission progress: ${progress.completedBeats.length} of ${mission.beats.length} checkpoints complete`}
        >
          {mission.beats.map((beat, index) => {
            const completed = progress.completedBeats.includes(beat.id)
            const active = phase === 'lesson' && progress.beatIndex === index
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
          {phase !== 'map' && (
            <button
              type="button"
              className="icon-button"
              onClick={onMap}
              aria-label="Open mission map"
              title="Mission map"
            >
              ◇
            </button>
          )}
          <SoundButton enabled={soundEnabled} onClick={onToggleSound} compact />
          {phase !== 'map' && (
            <button
              type="button"
              className="icon-button"
              onClick={onRestart}
              aria-label="Restart mission"
              title="Restart mission"
            >
              ↻
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
