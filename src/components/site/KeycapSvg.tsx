/**
 * A flat drawing of the crystal keycap: dark glass faces with prismatic edges. Used where the 3D
 * keycap can't run, and for the small keycaps drifting in the page margins.
 */
export function KeycapSvg({ id, label, className = "" }: { id: string; label?: string; className?: string }) {
  return (
    <svg viewBox="0 0 120 112" className={className} aria-hidden>
      <defs>
        <linearGradient id={`kc-edge-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="0.25" stopColor="#1fa3b8" />
          <stop offset="0.5" stopColor="#4048b0" />
          <stop offset="0.72" stopColor="#1d9c86" />
          <stop offset="1" stopColor="#7a4fc0" />
        </linearGradient>
        <linearGradient id={`kc-left-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1fa3b8" stopOpacity="0.35" />
          <stop offset="0.5" stopColor="#0b0b12" stopOpacity="0.85" />
          <stop offset="1" stopColor="#1d9c86" stopOpacity="0.3" />
        </linearGradient>
        <linearGradient id={`kc-right-${id}`} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3fb8cc" stopOpacity="0.45" />
          <stop offset="0.55" stopColor="#0b0b12" stopOpacity="0.85" />
          <stop offset="1" stopColor="#4048b0" stopOpacity="0.35" />
        </linearGradient>
        <linearGradient id={`kc-top-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.22" />
          <stop offset="0.5" stopColor="#6a3fb5" stopOpacity="0.12" />
          <stop offset="1" stopColor="#3a36a8" stopOpacity="0.2" />
        </linearGradient>
      </defs>
      {/* left and right faces, then the top */}
      <path d="M22 30 L60 50 L60 102 L8 68 Z" fill={`url(#kc-left-${id})`} stroke={`url(#kc-edge-${id})`} strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M60 50 L98 30 L112 68 L60 102 Z" fill={`url(#kc-right-${id})`} stroke={`url(#kc-edge-${id})`} strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M60 10 L98 30 L60 50 L22 30 Z" fill={`url(#kc-top-${id})`} stroke={`url(#kc-edge-${id})`} strokeWidth="1.6" strokeLinejoin="round" />
      {label && (
        <text
          x="0"
          y="0"
          transform="translate(60 31) matrix(0.88 0.46 -0.88 0.46 0 0)"
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize="15"
          fontWeight="600"
          fill="#fff"
          style={{ fontFamily: "var(--font-geist), sans-serif" }}
        >
          {label}
        </text>
      )}
    </svg>
  );
}
