interface NovaProps {
  mood?: 'idle' | 'thinking' | 'concerned' | 'relieved' | 'celebrating'
  compact?: boolean
}

export function Nova({ mood = 'idle', compact = false }: NovaProps) {
  const happy = mood === 'relieved' || mood === 'celebrating'
  const concerned = mood === 'concerned'

  return (
    <div
      className={`nova ${compact ? 'nova-compact' : ''} nova-${mood}`}
      aria-label={`Nova the robot is ${mood}`}
      role="img"
    >
      <div className="nova-glow" />
      <svg viewBox="0 0 280 300" aria-hidden="true">
        <defs>
          <linearGradient id="nova-shell" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f4f5ff" />
            <stop offset=".52" stopColor="#bec8ec" />
            <stop offset="1" stopColor="#6e78a5" />
          </linearGradient>
          <linearGradient id="nova-face" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#13284c" />
            <stop offset="1" stopColor="#071120" />
          </linearGradient>
        </defs>

        <path
          className="nova-antenna"
          d="M140 62V32"
          stroke="#a8b2db"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <circle cx="140" cy="24" r="13" fill="#8b7cff" />
        <circle cx="140" cy="24" r="6" fill="#f4f5ff" />

        <g className="nova-arm nova-arm-left">
          <rect
            x="25"
            y="161"
            width="70"
            height="26"
            rx="13"
            fill="url(#nova-shell)"
            transform="rotate(-18 25 161)"
          />
          <circle cx="32" cy="181" r="19" fill="#8b7cff" />
        </g>
        <g className="nova-arm nova-arm-right">
          <rect
            x="185"
            y="156"
            width="70"
            height="26"
            rx="13"
            fill="url(#nova-shell)"
            transform="rotate(16 255 170)"
          />
          <circle cx="252" cy="182" r="19" fill="#8b7cff" />
        </g>

        <rect
          x="72"
          y="132"
          width="136"
          height="126"
          rx="55"
          fill="url(#nova-shell)"
        />
        <circle cx="140" cy="205" r="27" fill="#202c55" />
        <circle cx="140" cy="205" r="17" fill="#4edce7" opacity=".85" />
        <circle cx="140" cy="205" r="8" fill="#e8ffff" />

        <rect
          x="49"
          y="57"
          width="182"
          height="119"
          rx="55"
          fill="url(#nova-shell)"
        />
        <rect x="66" y="73" width="148" height="87" rx="38" fill="#081226" />
        <rect
          x="72"
          y="79"
          width="136"
          height="75"
          rx="33"
          fill="url(#nova-face)"
          stroke="#4edce7"
          strokeOpacity=".45"
          strokeWidth="2"
        />

        {happy ? (
          <>
            <path
              d="M98 117q10-18 20 0"
              fill="none"
              stroke="#9bf7ee"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <path
              d="M162 117q10-18 20 0"
              fill="none"
              stroke="#9bf7ee"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <path
              d="M124 134q16 13 32 0"
              fill="none"
              stroke="#9bf7ee"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </>
        ) : concerned ? (
          <>
            <circle cx="108" cy="115" r="7" fill="#9bf7ee" />
            <circle cx="172" cy="115" r="7" fill="#9bf7ee" />
            <path
              d="M124 140q16-12 32 0"
              fill="none"
              stroke="#9bf7ee"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <rect
              x="99"
              y="108"
              width="17"
              height="11"
              rx="5.5"
              fill="#9bf7ee"
            />
            <rect
              x="164"
              y="108"
              width="17"
              height="11"
              rx="5.5"
              fill="#9bf7ee"
            />
            <path
              d="M128 137h24"
              fill="none"
              stroke="#9bf7ee"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </>
        )}

        <path
          d="M102 259l-18 28M178 259l18 28"
          stroke="#9ca8d3"
          strokeWidth="14"
          strokeLinecap="round"
        />
        <ellipse cx="77" cy="288" rx="25" ry="9" fill="#4edce7" opacity=".35" />
        <ellipse
          cx="203"
          cy="288"
          rx="25"
          ry="9"
          fill="#4edce7"
          opacity=".35"
        />
      </svg>
    </div>
  )
}
