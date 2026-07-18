import { Nova } from '../components/Nova'
import { Brand, SoundButton } from '../components/ExperienceChrome'
import type { ProgressV2 } from '../types'
import { orderedMissions } from '../missions'

interface LandingProps {
  savedProgress: ProgressV2 | null
  soundEnabled: boolean
  onToggleSound: () => void
  onStart: () => void
  onContinue: () => void
  onRestart: () => void
}

export function Landing({
  savedProgress,
  soundEnabled,
  onToggleSound,
  onStart,
  onContinue,
  onRestart,
}: LandingProps) {
  const started =
    !!savedProgress && Object.keys(savedProgress.missions).length > 0
  const active = savedProgress?.activeMissionId
    ? savedProgress.missions[savedProgress.activeMissionId]
    : null
  const unfinished = !!active && !active.completed
  const allComplete =
    !!savedProgress &&
    orderedMissions.every((mission) =>
      savedProgress.completedMissionIds.includes(mission.id),
    )

  return (
    <div className="mx-auto flex min-h-svh max-w-[1320px] flex-col px-5 sm:px-8">
      <header className="flex h-20 items-center justify-between">
        <Brand />
        <SoundButton enabled={soundEnabled} onClick={onToggleSound} />
      </header>

      <section className="grid flex-1 items-center gap-8 py-8 lg:grid-cols-[1.05fr_.95fr] lg:py-12">
        <div className="mx-auto max-w-2xl text-center lg:mx-0 lg:text-left">
          <span className="eyebrow">Three connected Python missions</span>
          <h1 className="mt-5 font-display text-5xl leading-[.98] font-semibold tracking-[-0.045em] text-balance sm:text-6xl lg:text-7xl">
            Learn Python by helping Nova find her way to{' '}
            <span className="text-gradient">Mars.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-8 text-muted lg:mx-0">
            Short, hands-on adventures. No setup required.
          </p>

          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row lg:justify-start">
            <button
              type="button"
              className="primary-button w-full sm:w-auto"
              onClick={started ? onContinue : onStart}
            >
              {allComplete
                ? 'Review journey'
                : unfinished
                  ? 'Continue mission'
                  : started
                    ? 'Continue journey'
                    : 'Start the adventure'}
              <span aria-hidden="true">→</span>
            </button>
            {started && (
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
              'Write code independently',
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
            <span>MARS BEACON</span>
            <strong>
              {allComplete ? 'LANDED' : started ? '30 → 75' : '— — —'}
            </strong>
            <i>
              {allComplete
                ? 'MARS SURFACE'
                : started
                  ? 'SIGNAL DETECTED'
                  : 'AWAITING NAVIGATOR'}
            </i>
          </div>
        </div>
      </section>
    </div>
  )
}
