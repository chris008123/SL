/**
 * A still drawing of the particle orb, for reduced motion, data saver, weak devices
 * and browsers without WebGL: a dotted globe in the four service colours, with four orbits.
 */
const COLORS = ['var(--web)', 'var(--ai)', 'var(--cloud)', 'var(--security)']
const ORBITS = [
  { rotate: -18, ry: 30 },
  { rotate: 32, ry: 26 },
  { rotate: 78, ry: 32 },
  { rotate: 124, ry: 24 },
]

// Dots on a sphere (same spiral colour bands as the 3D orb), tilted toward the viewer.
const DOTS = (() => {
  const out = []
  const count = 420
  const golden = Math.PI * (3 - Math.sqrt(5))
  const tilt = 0.35
  for (let k = 0; k < count; k++) {
    const y = 1 - (2 * (k + 0.5)) / count
    const rad = Math.sqrt(1 - y * y)
    const t = k * golden
    const x = Math.cos(t) * rad
    const z = Math.sin(t) * rad
    const lon = Math.atan2(z, x) / (2 * Math.PI) + 0.5
    const band = Math.floor((((lon + (y + 1) * 0.25) % 1) + 1) % 1 * 4) % 4
    const y2 = y * Math.cos(tilt) - z * Math.sin(tilt)
    const z2 = y * Math.sin(tilt) + z * Math.cos(tilt)
    out.push({ x: +(x * 78).toFixed(1), y: +(-y2 * 78).toFixed(1), depth: (z2 + 1) / 2, band })
  }
  return out.sort((a, b) => a.depth - b.depth)
})()

export default function CoreFallback({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none [--ai:#2563eb] [--cloud:#16a34a] [--security:#9333ea] [--web:#ea580c] dark:[--ai:#60a5fa] dark:[--cloud:#4ade80] dark:[--security:#c084fc] dark:[--web:#fb923c] ${className}`}
    >
      <svg viewBox="-110 -110 220 220" className="h-full w-full overflow-visible">
        <defs>
          <radialGradient id="core-glow">
            <stop offset="0%" stopColor="var(--ai)" stopOpacity="0.5" />
            <stop offset="45%" stopColor="var(--security)" stopOpacity="0.18" />
            <stop offset="100%" stopColor="var(--security)" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle r="92" fill="url(#core-glow)" />
        {ORBITS.map((o, i) => (
          <ellipse
            key={o.rotate}
            transform={`rotate(${o.rotate})`}
            rx="100"
            ry={o.ry}
            fill="none"
            stroke={COLORS[i]}
            strokeOpacity="0.55"
            strokeWidth="0.8"
            strokeDasharray="0.6 2.4"
            strokeLinecap="round"
          />
        ))}
        {DOTS.map((d, i) => (
          <circle
            key={i}
            cx={d.x}
            cy={d.y}
            r={0.7 + d.depth * 1.3}
            fill={COLORS[d.band]}
            fillOpacity={0.15 + d.depth * 0.85}
          />
        ))}
        <circle r="10" fill="var(--ai)" fillOpacity="0.35" />
      </svg>
    </div>
  )
}
