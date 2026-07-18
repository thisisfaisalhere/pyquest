import { useMemo } from 'react'

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2 font-display font-bold tracking-tight">
      <span className="brand-mark" aria-hidden="true">
        &gt;_
      </span>
      {!compact && <span>PyQuest</span>}
      {compact && <span className="hidden sm:inline">PyQuest</span>}
    </div>
  )
}

export function SoundButton({
  enabled,
  onClick,
  compact = false,
}: {
  enabled: boolean
  onClick: () => void
  compact?: boolean
}) {
  return (
    <button
      type="button"
      className="icon-button"
      onClick={onClick}
      aria-label={enabled ? 'Mute sound' : 'Turn on sound'}
      title={enabled ? 'Mute sound' : 'Turn on sound'}
    >
      <span aria-hidden="true">{enabled ? '♪' : '♪̸'}</span>
      {!compact && (
        <span className="sr-only">{enabled ? 'Sound on' : 'Sound off'}</span>
      )}
    </button>
  )
}

export function Starfield() {
  return (
    <div
      className="starfield pointer-events-none fixed inset-0"
      aria-hidden="true"
    >
      <div />
      <div />
      <div />
    </div>
  )
}

export function StarBurst() {
  const stars = useMemo(() => Array.from({ length: 20 }), [])
  return (
    <div className="star-burst" aria-hidden="true">
      {stars.map((_, index) => (
        <i key={index} style={{ '--i': index } as React.CSSProperties} />
      ))}
    </div>
  )
}
