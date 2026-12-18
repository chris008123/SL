/**
 * Shared, mutable state for the Home 3D scene.
 *
 * The page writes to it (scroll progress, pointer, theme); the scene reads it
 * every frame and eases toward the keyframe for the current scroll position.
 * Nothing here triggers React renders.
 */
export const sceneState = {
  intro: 0, // 0 → 1 once on load: threads weave in, particles gather
  progress: 0, // chapter index + fraction through it, written by ScrollTriggers
  pointerX: 0, // -1 … 1
  pointerY: 0,
  dark: true,
  portrait: false,
  focus: -1, // services chapter: pillar in focus (i + 0.5 = centred on pillar i), -1 = from scroll
}

// Chapters on the Home page, in order. Each ScrollTrigger reports into one of these.
export const CHAPTERS = ['hero', 'proof', 'services', 'work', 'why', 'voices', 'cta']

// Keyframes at the start of each chapter.
// x, y: position as a fraction of half the viewport (0 = centre)
// scale: size multiplier, spread: 0 woven ball → 1 four separate orbits
// rotY: extra turn, dim: overall brightness, glow: core intensity, scatter: particles drift apart
const DESKTOP = [
  { x: 0.46, y: 0.02, scale: 1.0, spread: 0, rotY: 0, dim: 1, glow: 0.35, scatter: 0 }, // hero
  { x: 0.5, y: 0.0, scale: 0.82, spread: 0.1, rotY: 0.9, dim: 0.75, glow: 0.3, scatter: 0.05 }, // proof
  { x: 0.42, y: 0.0, scale: 0.78, spread: 1, rotY: 1.6, dim: 1, glow: 0.45, scatter: 0 }, // services
  { x: 0.0, y: 0.55, scale: 0.42, spread: 0.25, rotY: 3.2, dim: 0.35, glow: 0.3, scatter: 0.25 }, // work
  { x: -0.5, y: 0.0, scale: 0.85, spread: 0, rotY: 4.4, dim: 0.9, glow: 0.4, scatter: 0 }, // why
  { x: 0.0, y: 0.6, scale: 0.6, spread: 0.15, rotY: 5.2, dim: 0.4, glow: 0.3, scatter: 0.15 }, // voices
  { x: 0.0, y: 0.0, scale: 1.12, spread: 0, rotY: 6.4, dim: 1, glow: 1, scatter: 0 }, // cta
]

// Phones and portrait tablets: the object sits behind the text, so it stays dimmer.
const PORTRAIT = [
  { x: 0, y: 0.42, scale: 0.78, spread: 0, rotY: 0, dim: 0.9, glow: 0.35, scatter: 0 },
  { x: 0, y: 0.3, scale: 0.7, spread: 0.1, rotY: 0.9, dim: 0.4, glow: 0.3, scatter: 0.1 },
  { x: 0, y: 0.35, scale: 0.62, spread: 1, rotY: 1.6, dim: 0.5, glow: 0.4, scatter: 0 },
  { x: 0, y: 0.6, scale: 0.4, spread: 0.25, rotY: 3.2, dim: 0.25, glow: 0.3, scatter: 0.25 },
  { x: 0, y: 0.35, scale: 0.7, spread: 0, rotY: 4.4, dim: 0.35, glow: 0.4, scatter: 0 },
  { x: 0, y: 0.6, scale: 0.55, spread: 0.15, rotY: 5.2, dim: 0.25, glow: 0.3, scatter: 0.15 },
  { x: 0, y: 0.0, scale: 0.95, spread: 0, rotY: 6.4, dim: 0.85, glow: 1, scatter: 0 },
]

// How far through a chapter the move to the next keyframe starts.
// The hero blends the whole way; chapters with their own story hold their pose first.
const BLEND_FROM = [0, 0.55, 0.88, 0.7, 0.7, 0.7, 1]

const KEYS = Object.keys(DESKTOP[0])
const smooth = (t) => t * t * (3 - 2 * t)

/** Writes the target pose for a scroll position into `out` and returns it. */
export function sampleKeyframes(progress, portrait, out = {}) {
  const frames = portrait ? PORTRAIT : DESKTOP
  const last = frames.length - 1
  const p = Math.min(Math.max(progress, 0), last)
  const i = Math.min(Math.floor(p), last)
  const f = p - i
  const from = BLEND_FROM[i]
  const t = i === last || f <= from ? 0 : smooth((f - from) / (1 - from))
  const a = frames[i]
  const b = frames[Math.min(i + 1, last)]
  for (const k of KEYS) out[k] = a[k] + (b[k] - a[k]) * t

  // Services chapter: which pillar is in focus (pillar i is centred at i + 0.5), or -1 outside it.
  // The pinned panels set sceneState.focus so the 3D and the text always agree.
  if (i !== 2) out.focus = -1
  else out.focus = sceneState.focus >= 0 ? sceneState.focus : Math.min(f * 4, 3.999)
  return out
}

// The four pillars, in the order they appear everywhere on the site.
export const PILLARS = [
  { key: 'web', dark: '#fb923c', light: '#ea580c' },
  { key: 'ai', dark: '#60a5fa', light: '#2563eb' },
  { key: 'cloud', dark: '#4ade80', light: '#16a34a' },
  { key: 'security', dark: '#c084fc', light: '#9333ea' },
]
