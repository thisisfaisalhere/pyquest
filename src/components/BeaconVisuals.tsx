export function BeaconMeter({
  strength,
  label,
}: {
  strength: number
  label: string
}) {
  return (
    <div
      className="beacon-meter"
      role="img"
      aria-label={`${label}: ${strength} out of 75`}
    >
      <div>
        <span>{label}</span>
        <strong>{strength} / 75</strong>
      </div>
      <i>
        <b style={{ width: `${(strength / 75) * 100}%` }} />
      </i>
    </div>
  )
}

export function BeaconWave({ strength }: { strength: number }) {
  return (
    <div className="beacon-wave" aria-hidden="true">
      <i />
      <i />
      <i />
      <span>{strength}</span>
    </div>
  )
}

export function JourneyMap({ beaconComplete }: { beaconComplete: boolean }) {
  return (
    <div
      className={`journey-map ${beaconComplete ? 'is-clear' : ''}`}
      role="img"
      aria-label={
        beaconComplete
          ? 'Nova follows a restored route and safe beacon corridor toward Mars'
          : 'Nova follows a restored route toward Mars and a weak approach beacon'
      }
    >
      <div className="journey-ship">NOVA</div>
      <svg viewBox="0 0 1000 280" aria-hidden="true">
        <defs>
          <linearGradient id="journey-line" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#8b7cff" />
            <stop offset="1" stopColor="#4edce7" />
          </linearGradient>
          <filter id="journey-glow">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path
          className="route-path"
          d="M105 205 C300 70, 500 245, 710 112"
          fill="none"
          stroke="url(#journey-line)"
          strokeWidth="5"
          strokeLinecap="round"
          filter="url(#journey-glow)"
        />
        <path
          className="beacon-path"
          d="M710 112 C800 52, 880 125, 955 55"
          fill="none"
          stroke={beaconComplete ? '#6ee7b7' : '#8b7cff'}
          strokeOpacity={beaconComplete ? 0.9 : 0.32}
          strokeWidth="4"
          strokeDasharray={beaconComplete ? undefined : '8 14'}
        />
      </svg>
      <div className="journey-mars" />
      <div className="journey-beacon">
        <span>{beaconComplete ? '75' : '30'}</span>
        <strong>MARS BEACON</strong>
        <i>{beaconComplete ? 'CORRIDOR CLEAR' : 'SIGNAL WEAK'}</i>
      </div>
    </div>
  )
}
