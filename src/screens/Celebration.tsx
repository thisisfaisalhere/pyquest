import { StarBurst } from '../components/ExperienceChrome'
import { Nova } from '../components/Nova'
import type { MissionDefinition } from '../types'

export function Celebration({
  mission,
  onContinue,
}: {
  mission: MissionDefinition
  onContinue: () => void
}) {
  return (
    <div className="relative flex min-h-[calc(100svh-72px)] items-center justify-center px-5 py-12 text-center">
      <StarBurst />
      <div className="relative z-10 max-w-2xl">
        <div className="mx-auto mb-5 w-52">
          <Nova mood="celebrating" />
        </div>
        <span className="eyebrow text-success">
          {mission.celebration.eyebrow}
        </span>
        <h1 className="mt-4 font-display text-5xl font-semibold tracking-tight sm:text-7xl">
          {mission.celebration.headline}
        </h1>
        <p className="mx-auto mt-5 max-w-lg text-lg leading-8 text-muted">
          {mission.celebration.supporting}
        </p>
        <button
          type="button"
          className="primary-button mt-8"
          onClick={onContinue}
        >
          {mission.celebration.action} <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  )
}
