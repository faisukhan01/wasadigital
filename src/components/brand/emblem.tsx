/** WASA emblem — faithful SVG recreation of the official agency logo (deck, image1.png).
 *  The gear ring rotates once every 12 seconds like a running machine;
 *  paused under prefers-reduced-motion. Server-safe. */
export function Emblem({ size = 28, spin = true }: { size?: number; spin?: boolean }) {
  const uid = `wg${size}${spin ? "s" : "n"}`;
  return (
    <svg
      viewBox="0 0 100 118"
      width={size}
      height={Math.round(size * 1.18)}
      role="img"
      aria-label="WASA Digital emblem"
    >
      <defs>
        <linearGradient id={`${uid}-drop`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#00A8DC" />
          <stop offset="1" stopColor="#0086B8" />
        </linearGradient>
        <clipPath id={`${uid}-clip`}>
          <circle cx="50" cy="50" r="26" />
        </clipPath>
      </defs>
      <g className={spin ? "wasa-gear-ring" : undefined}>
        <circle cx="50" cy="50" r="36" fill="none" stroke="#9EAAB6" strokeWidth="8" />
        <g fill="#9EAAB6">
          {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((a) => (
            <rect key={a} x="46" y="4" width="8" height="14" rx="2.5" transform={`rotate(${a} 50 50)`} />
          ))}
        </g>
      </g>
      <circle cx="50" cy="50" r="26" fill="#0A3B82" />
      <g clipPath={`url(#${uid}-clip)`} stroke="#FFFFFF" strokeWidth="3.2" fill="none">
        <path d="M20 46 Q29 40 38 46 T56 46 T74 46" />
        <path d="M16 56 Q25 50 34 56 T52 56 T70 56 T88 56" />
        <path d="M22 66 Q31 60 40 66 T58 66 T76 66" />
      </g>
      <path
        d="M50 5 C46.5 13.5 37.5 23.5 37.5 33 a12.5 12.5 0 0 0 25 0 C62.5 23.5 53.5 13.5 50 5 Z"
        fill={`url(#${uid}-drop)`}
        stroke="#FFFFFF"
        strokeWidth="2.6"
      />
      <ellipse cx="44.6" cy="31" rx="2.8" ry="5" fill="#FFFFFF" opacity=".5" transform="rotate(-18 44.6 31)" />
      <text
        x="50" y="112" textAnchor="middle"
        fontFamily="var(--font-sora), sans-serif" fontWeight="800" fontSize="16.5"
        letterSpacing="1.5" fill="#0099C8"
      >
        WASA
      </text>
    </svg>
  );
}

/** Square mark for favicons / tight spaces (no wordmark). */
export function EmblemMark({ size = 28, spin = false }: { size?: number; spin?: boolean }) {
  const uid = `wm${size}`;
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label="WASA">
      <defs>
        <clipPath id={`${uid}-clip`}><circle cx="50" cy="52" r="22" /></clipPath>
        <linearGradient id={`${uid}-drop`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#00A8DC" /><stop offset="1" stopColor="#0086B8" />
        </linearGradient>
      </defs>
      <g className={spin ? "wasa-gear-ring wasa-spin-slow" : undefined}>
        <circle cx="50" cy="52" r="30" fill="none" stroke="#9EAAB6" strokeWidth="7" />
        <g fill="#9EAAB6">
          {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((a) => (
            <rect key={a} x="47" y="12" width="7" height="12" rx="2.2" transform={`rotate(${a} 50 52)`} />
          ))}
        </g>
      </g>
      <circle cx="50" cy="52" r="22" fill="#0A3B82" />
      <g clipPath={`url(#${uid}-clip)`} stroke="#FFFFFF" strokeWidth="2.8" fill="none">
        <path d="M24 50 Q32 45 40 50 T56 50 T72 50" />
        <path d="M22 58 Q30 53 38 58 T54 58 T70 58 T86 58" />
        <path d="M26 66 Q34 61 42 66 T58 66 T74 66" />
      </g>
      <path d="M50 10 C47.2 16.6 40 24.6 40 32 a10 10 0 0 0 20 0 C60 24.6 52.8 16.6 50 10 Z" fill={`url(#${uid}-drop)`} stroke="#FFFFFF" strokeWidth="2.2" />
    </svg>
  );
}
