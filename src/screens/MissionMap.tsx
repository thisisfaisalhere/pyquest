import { JourneyMap } from '../components/BeaconVisuals'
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
  const navigationComplete =
    state.completedMissionIds.includes('restore-navigation')
  const navigationStarted = !!state.missions['restore-navigation']
  const beaconComplete = state.completedMissionIds.includes('amplify-signal')
  const beaconUnlocked = isMissionUnlocked(state, 'amplify-signal')
  const beaconStarted = !!state.missions['amplify-signal']

  return (
    <div className="mx-auto flex min-h-[calc(100svh-72px)] max-w-[1200px] flex-col px-5 py-10 sm:px-8">
      <div className="text-center">
        <span className="eyebrow">Navigation map</span>
        <h1 className="mt-3 font-display text-4xl font-semibold sm:text-6xl">
          {beaconComplete ? 'The approach is clear.' : 'Mars is ahead.'}
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-muted">
          {beaconComplete
            ? 'Two real Python programs are guiding Nova safely toward Mars.'
            : 'The restored route has revealed a weak Mars approach beacon.'}
        </p>
      </div>

      <JourneyMap beaconComplete={beaconComplete} />

      <div className="mission-node-grid">
        <MissionNodeCard
          number="01"
          title="Restore Navigation"
          description="Variables, text, and print()"
          state={navigationComplete ? 'complete' : 'active'}
          action={
            navigationComplete
              ? 'Review mission'
              : navigationStarted
                ? 'Continue mission'
                : 'Begin mission'
          }
          onClick={() =>
            navigationComplete
              ? onReviewMission('restore-navigation')
              : onOpenMission('restore-navigation')
          }
        />
        <MissionNodeCard
          number="02"
          title="Amplify the Signal"
          description="Numbers, addition, and updating values"
          state={
            beaconComplete ? 'complete' : beaconUnlocked ? 'active' : 'locked'
          }
          action={
            beaconComplete
              ? 'Review mission'
              : beaconStarted
                ? 'Continue mission'
                : 'Investigate signal'
          }
          onClick={() =>
            beaconComplete
              ? onReviewMission('amplify-signal')
              : onOpenMission('amplify-signal')
          }
        />
        <div
          className="future-node-card"
          aria-label="Unidentified atmospheric signal"
        >
          <span>DEEP SPACE</span>
          <strong>Unidentified echo</strong>
          <p>A quiet signal flickers beyond the mapped corridor.</p>
        </div>
      </div>

      <div className="mt-8 text-center">
        <p className="font-display text-xl leading-8">
          {beaconComplete
            ? '“The corridor is stable. Mars is closer than ever.”'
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
        <i>{state === 'complete' ? '✓ COMPLETE' : 'SIGNAL ACTIVE'}</i>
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
