import { JourneyMap } from '../components/BeaconVisuals'
import { MarsSurfaceMap } from '../components/LandingBurnVisuals'
import { orderedMissions } from '../missions'
import { isMissionUnlocked } from '../reducer'
import type { ExperienceState, MissionId } from '../types'

interface MissionMapProps {
  state: ExperienceState
  onOpenMission: (missionId: MissionId) => void
  onReviewMission: (missionId: MissionId) => void
  onHome: () => void
}

export function MissionMap({
  state,
  onOpenMission,
  onReviewMission,
  onHome,
}: MissionMapProps) {
  const beaconComplete = state.completedMissionIds.includes('amplify-signal')
  const landingComplete = state.completedMissionIds.includes('landing-burn')

  return (
    <div className="mx-auto flex min-h-[calc(100svh-72px)] max-w-[1200px] flex-col px-5 py-10 sm:px-8">
      <div className="text-center">
        <span className="eyebrow">Navigation map</span>
        <h1 className="mt-3 font-display text-4xl font-semibold sm:text-6xl">
          {landingComplete
            ? 'Touchdown on Mars.'
            : beaconComplete
              ? 'The landing window is open.'
              : 'Mars is ahead.'}
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-muted">
          {landingComplete
            ? 'Three real Python programs carried Nova from a lost route to the Martian surface.'
            : beaconComplete
              ? 'The safe corridor revealed the calculations needed for Nova’s descent.'
              : 'The restored route has revealed a weak Mars approach beacon.'}
        </p>
      </div>

      {landingComplete ? (
        <MarsSurfaceMap />
      ) : (
        <JourneyMap beaconComplete={beaconComplete} />
      )}

      <div className="mission-node-grid">
        {orderedMissions.map((mission) => {
          const complete = state.completedMissionIds.includes(mission.id)
          const unlocked = isMissionUnlocked(state, mission.id)
          const started = !!state.missions[mission.id]
          return (
            <MissionNodeCard
              key={mission.id}
              number={String(mission.number).padStart(2, '0')}
              title={mission.title}
              description={missionDescriptions[mission.id]}
              state={complete ? 'complete' : unlocked ? 'active' : 'locked'}
              action={
                complete
                  ? 'Review mission'
                  : started
                    ? 'Continue mission'
                    : mission.id === 'amplify-signal'
                      ? 'Investigate signal'
                      : mission.id === 'landing-burn'
                        ? 'Calculate descent'
                        : 'Begin mission'
              }
              onClick={() =>
                complete
                  ? onReviewMission(mission.id)
                  : onOpenMission(mission.id)
              }
            />
          )
        })}
        {landingComplete && (
          <div
            className="future-node-card"
            aria-label="Quiet non-interactive surface signal"
          >
            <span>MARS SURFACE</span>
            <strong>Quiet surface signal</strong>
            <p>A faint pulse crosses the dust. For now, Nova is listening.</p>
          </div>
        )}
      </div>

      <div className="mt-8 text-center">
        <p className="font-display text-xl leading-8">
          {landingComplete
            ? '“Touchdown, Navigator. We made it to Mars together.”'
            : beaconComplete
              ? '“One careful calculation stands between us and the surface.”'
              : '“That beacon needs us, Navigator. I think Python can make it stronger.”'}
        </p>
        <p className="mt-2 text-sm text-muted">— Nova</p>
        <button
          type="button"
          className="secondary-button mt-6"
          onClick={onHome}
        >
          Return to start
        </button>
      </div>
    </div>
  )
}

const missionDescriptions: Record<MissionId, string> = {
  'restore-navigation': 'Variables, text, and print()',
  'amplify-signal': 'Numbers, addition, and updating values',
  'landing-burn': 'Subtraction, multiplication, and calculated results',
}

function MissionNodeCard({
  number,
  title,
  description,
  state,
  action,
  onClick,
}: {
  number: string
  title: string
  description: string
  state: 'active' | 'complete' | 'locked'
  action: string
  onClick: () => void
}) {
  return (
    <article className={`mission-node-card is-${state}`}>
      <div>
        <span>{number}</span>
        <i>
          {state === 'complete'
            ? '✓ COMPLETE'
            : state === 'locked'
              ? 'AWAITING SIGNAL'
              : 'SIGNAL ACTIVE'}
        </i>
      </div>
      <h2>{title}</h2>
      <p>{description}</p>
      {state !== 'locked' && (
        <button type="button" className="node-action" onClick={onClick}>
          {action} <span aria-hidden="true">→</span>
        </button>
      )}
    </article>
  )
}
