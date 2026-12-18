/**
 * Shared, mutable state for the Home 3D scene.
 *
 * The page writes to it (scroll progress, pointer, theme); the scene reads it
 * every frame and eases toward the pose for the current scroll position.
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

// Camera distance when the whole ball is in view.
export const CAMERA_FAR = 9

/*
 * Poses along the page. `at` is the scroll position: chapter index + fraction.
 * x, y   position as a fraction of half the viewport (0 = centre)
 * scale  size multiplier          dolly   0 camera at rest → 1 camera inside the ball
 * core   core size multiplier     spread  0 woven ball → 1 rings
 * rotY   extra turn
 * dim    overall brightness       glow    core intensity
 * scatter particles drift apart
 *
 * The hero is one pinned shot: the headline parts, the camera flies into the core,
 * the threads unwind into rings around the viewer, then the camera pulls back out.
 */
const BASE = { x: 0, y: 0, scale: 1, dolly: 0, core: 1, spread: 0, rotY: 0, dim: 1, glow: 0.4, scatter: 0 }
const pose = (at, values) => ({ ...BASE, at, ...values })

const DESKTOP = [
  // hero (0): a large, dimmed backdrop behind the headline, then the fly-through
  pose(0, { scale: 1.3, dim: 0.42, glow: 0.28 }),
  pose(0.3, { scale: 1.3, dolly: 0.55, rotY: 0.7, dim: 0.7, glow: 0.45 }),
  pose(0.44, { scale: 1.3, dolly: 1, core: 0.45, spread: 0.3, rotY: 1.25, dim: 0.8, glow: 0.6, scatter: 0.12 }),
  pose(0.62, { scale: 1.3, dolly: 1, core: 0.45, spread: 1, rotY: 1.85, dim: 0.8, glow: 0.7 }),
  pose(0.86, { scale: 0.9, spread: 1, rotY: 2.5, dim: 0.7, glow: 0.45 }),
  // proof (1): the rings fold back and dim behind the numbers
  pose(1.0, { scale: 0.78, spread: 0.2, rotY: 2.8, dim: 0.42, glow: 0.3, scatter: 0.05 }),
  pose(1.6, { scale: 0.78, spread: 0.2, rotY: 3.0, dim: 0.42, glow: 0.3, scatter: 0.05 }),
  // services (2): rings again, beside the pillar panels
  pose(2.0, { x: 0.42, scale: 0.78, spread: 1, rotY: 3.4, glow: 0.45 }),
  pose(2.88, { x: 0.42, scale: 0.78, spread: 1, rotY: 3.9, glow: 0.45 }),
  // work (3): small and quiet above the project cards
  pose(3.0, { y: 0.55, scale: 0.42, spread: 0.25, rotY: 4.8, dim: 0.35, glow: 0.3, scatter: 0.25 }),
  pose(3.7, { y: 0.55, scale: 0.42, spread: 0.25, rotY: 5.2, dim: 0.35, glow: 0.3, scatter: 0.25 }),
  // why (4)
  pose(4.0, { x: -0.5, scale: 0.85, rotY: 5.8 }),
  pose(4.7, { x: -0.5, scale: 0.85, rotY: 6.2 }),
  // voices (5)
  pose(5.0, { y: 0.6, scale: 0.6, spread: 0.15, rotY: 6.6, dim: 0.4, glow: 0.3, scatter: 0.15 }),
  pose(5.7, { y: 0.6, scale: 0.6, spread: 0.15, rotY: 7.0, dim: 0.4, glow: 0.3, scatter: 0.15 }),
  // cta (6): centre stage, brightest
  pose(6.0, { scale: 1.12, rotY: 7.8, glow: 1 }),
]

// Phones and portrait tablets: everything centred, dimmer behind text.
// The hero ball is larger so it still fills a narrow screen.
const PORTRAIT = DESKTOP.map((k) => ({
  ...k,
  x: 0,
  y: k.at >= 1 && k.at < 6 ? Math.max(k.y, 0.3) : k.y,
  scale: k.scale * (k.at < 1 ? 1.4 : 0.82),
  core: k.core < 1 ? k.core * 0.6 : k.core, // a tall screen sees less sideways, so the core shrinks more
  dim: k.at >= 1 && k.at < 6 ? Math.min(k.dim, 0.45) : k.dim,
}))

const KEYS = Object.keys(BASE)
const smooth = (t) => t * t * (3 - 2 * t)

/** Writes the target pose for a scroll position into `out` and returns it. */
export function sampleKeyframes(progress, portrait, out = {}) {
  const frames = portrait ? PORTRAIT : DESKTOP
  const p = Math.min(Math.max(progress, 0), frames[frames.length - 1].at)
  let j = 0
  while (j < frames.length - 2 && frames[j + 1].at <= p) j++
  const a = frames[j]
  const b = frames[j + 1] || a
  const span = b.at - a.at
  const t = span > 0 ? smooth(Math.min(Math.max((p - a.at) / span, 0), 1)) : 0
  for (const k of KEYS) out[k] = a[k] + (b[k] - a[k]) * t

  // Services chapter: which pillar is in focus (pillar i is centred at i + 0.5), or -1 outside it.
  // The pinned panels set sceneState.focus so the 3D and the text always agree.
  const chapter = Math.floor(progress)
  if (chapter !== 2) out.focus = -1
  else out.focus = sceneState.focus >= 0 ? sceneState.focus : Math.min((progress - 2) * 4, 3.999)
  return out
}

// The four pillars, in the order they appear everywhere on the site.
export const PILLARS = [
  { key: 'web', dark: '#f97316', light: '#ea580c' },
  { key: 'ai', dark: '#3b82f6', light: '#2563eb' },
  { key: 'cloud', dark: '#22c55e', light: '#16a34a' },
  { key: 'security', dark: '#a855f7', light: '#9333ea' },
]
