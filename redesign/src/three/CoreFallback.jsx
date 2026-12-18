/**
 * A still drawing of the woven core, for reduced motion, data saver, weak devices
 * and browsers without WebGL. Four tilted pillar loops around a soft glow.
 */
const LOOPS = [
  { color: 'var(--web)', rotate: -18, ry: 34 },
  { color: 'var(--ai)', rotate: 32, ry: 30 },
  { color: 'var(--cloud)', rotate: 78, ry: 36 },
  { color: 'var(--security)', rotate: 124, ry: 28 },
]

export default function CoreFallback({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none [--ai:#2563eb] [--cloud:#16a34a] [--security:#9333ea] [--web:#ea580c] dark:[--ai:#60a5fa] dark:[--cloud:#4ade80] dark:[--security:#c084fc] dark:[--web:#fb923c] ${className}`}
    >
      <svg viewBox="-110 -110 220 220" className="h-full w-full overflow-visible">
        <defs>
          <radialGradient id="core-glow">
            <stop offset="0%" stopColor="var(--ai)" stopOpacity="0.55" />
            <stop offset="45%" stopColor="var(--security)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--security)" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle r="92" fill="url(#core-glow)" />
        {LOOPS.map((l) => (
          <g key={l.rotate} transform={`rotate(${l.rotate})`}>
            <ellipse rx="86" ry={l.ry} fill="none" stroke={l.color} strokeOpacity="0.18" strokeWidth="7" />
            <ellipse rx="86" ry={l.ry} fill="none" stroke={l.color} strokeWidth="1.6" />
          </g>
        ))}
        <circle r="30" fill="none" stroke="var(--ai)" strokeOpacity="0.35" strokeWidth="1" />
      </svg>
    </div>
  )
}
