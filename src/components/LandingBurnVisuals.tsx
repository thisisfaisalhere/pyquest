export function FuelTelemetry({
  fuel,
  label,
}: {
  fuel: number
  label: string
}) {
  const displayValue = fuel === 60 ? '60 burn' : `${fuel} fuel`
  return (
    <div
      className="landing-telemetry"
      role="img"
      aria-label={`${label}: ${displayValue}`}
    >
      <div>
        <span>{label}</span>
        <strong>{displayValue}</strong>
      </div>
      <i>
        <b style={{ width: `${Math.min(fuel, 100)}%` }} />
      </i>
      <small>
        {fuel === 100
          ? 'RESERVE UNCALCULATED'
          : fuel === 75
            ? 'RESERVE PROTECTED'
            : fuel === 60
              ? 'BURN LOCKED'
              : 'TOUCHDOWN RESERVE'}
      </small>
    </div>
  )
}

export function LandingTelemetryCard() {
  return (
    <div className="landing-intro-visual" aria-hidden="true">
      <span>ALTITUDE</span>
      <strong>12.4 KM</strong>
      <i>ONE SAFE WINDOW</i>
      <div>
        <b />
        <b />
        <b />
      </div>
    </div>
  )
}

export function MarsSurfaceMap() {
  return (
    <div
      className="mars-surface-map"
      role="img"
      aria-label="Nova has landed on Mars after completing all three Python missions"
    >
      <div className="mars-sun" />
      <div className="surface-horizon" />
      <div className="landed-ship">
        <span>NOVA</span>
        <i />
      </div>
      <div className="landing-marker">
        <span>TOUCHDOWN</span>
        <strong>15 FUEL REMAINING</strong>
      </div>
      <div className="surface-signal">
        <i />
        <span>QUIET SURFACE SIGNAL</span>
      </div>
    </div>
  )
}
