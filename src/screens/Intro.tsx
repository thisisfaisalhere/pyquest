import { BeaconWave } from '../components/BeaconVisuals'
import { Brand, SoundButton } from '../components/ExperienceChrome'
import { Nova } from '../components/Nova'
import { LandingTelemetryCard } from '../components/LandingBurnVisuals'
import type { MissionDefinition, RuntimeStatus } from '../types'

interface IntroProps {
  mission: MissionDefinition
  step: number
  runtimeStatus: RuntimeStatus
  loadError: string
  soundEnabled: boolean
  onToggleSound: () => void
  onNext: () => void
  onOpen: () => void
  onRetry: () => void
}

export function Intro({
  mission,
  step,
  runtimeStatus,
  loadError,
  soundEnabled,
  onToggleSound,
  onNext,
  onOpen,
  onRetry,
}: IntroProps) {
  const current = mission.intro[step]
  const isFinal = step === mission.intro.length - 1
  const isBeacon = mission.id === 'amplify-signal'
  const isLanding = mission.id === 'landing-burn'

  return (
    <div className="mx-auto flex min-h-svh max-w-[1200px] flex-col px-5 sm:px-8">
      <header className="flex h-20 items-center justify-between">
        <Brand />
        <SoundButton enabled={soundEnabled} onClick={onToggleSound} />
      </header>
      <section className="grid flex-1 items-center gap-8 pb-12 lg:grid-cols-2">
        <div className="relative flex min-h-[390px] items-center justify-center">
          <div className="intro-console">
            <span>
              {isLanding
                ? 'MARS DESCENT'
                : isBeacon
                  ? 'MARS APPROACH BEACON'
                  : 'FLIGHT CARD'}
            </span>
            <strong>
              {isLanding
                ? 'WINDOW 01'
                : isBeacon
                  ? '30 / 75'
                  : step >= 1
                    ? 'MARS'
                    : 'ENCRYPTED'}
            </strong>
            <i className="text-warning">
              {isLanding
                ? 'CALCULATION REQUIRED'
                : isBeacon
                  ? 'SIGNAL TOO WEAK'
                  : step >= 1
                    ? 'MEMORY MISMATCH'
                    : 'SCANNING'}
            </i>
          </div>
          {isBeacon && <BeaconWave strength={30} />}
          {isLanding && <LandingTelemetryCard />}
          <Nova
            mood={
              step === 0 && (isBeacon || isLanding) ? 'concerned' : 'thinking'
            }
          />
        </div>

        <div className="glass-panel max-w-xl p-6 sm:p-9">
          <div
            className="mb-8 flex gap-2"
            aria-label={`Story moment ${step + 1} of ${mission.intro.length}`}
          >
            {mission.intro.map((_, index) => (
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
                  ? isLanding
                    ? 'Open landing console'
                    : isBeacon
                      ? 'Open signal console'
                      : 'Open navigation console'
                  : 'Preparing Python console…'}
                {runtimeStatus === 'ready' && <span aria-hidden="true">→</span>}
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
