/**
 * Shared, mutable state for the Home 3D scene.
 *
 * The page writes to it (scroll progress, pointer, theme); the scene reads it
 * every frame and eases toward the pose for the current scroll position.
 * Nothing here triggers React renders.
 */
export const sceneState = {
  intro: 0, // 0 → 1 once on load: the particles gather
  progress: 0, // chapter index + fraction through it, written by ScrollTriggers
  pointerX: 0, // -1 … 1
  pointerY: 0,
  dark: true,
  portrait: false,
  focus: -1, // services chapter: pillar in focus (i + 0.5 = centred on pillar i), -1 = from scroll
}

// Chapters on the Home page, in order. Each ScrollTrigger reports into one of these.
export const CHAPTERS = ['hero', 'proof', 'services', 'work', 'why', 'process', 'cta']

// Camera distance when the whole ball is in view.
export const CAMERA_FAR = 9

/*
 * Poses along the page. `at` is the scroll position: chapter index + fraction.
 * x, y   position as a fraction of half the viewport (0 = centre)
 * scale  size multiplier          dolly   0 camera at rest → 1 camera inside the orb
 * shape  which particle shape (index into SHAPES in shapes.js; fractions are mid-morph)
 * rotY   extra turn               dim     overall brightness
 * glow   light at the centre      scatter points drift apart
 *
 * The hero is one pinned shot: the headline parts, the camera flies into the orb,
 * the orb opens into four rings around the viewer, then the camera pulls back out.
 * Each later chapter has its own shape; the services chapter picks one per service.
 */
const BASE = { x: 0, y: 0, scale: 1, dolly: 0, shape: 0, rotY: 0, dim: 1, glow: 0.4, scatter: 0 }
const pose = (at, values) => ({ ...BASE, at, ...values })

const DESKTOP = [
  // hero (0): orb behind the headline, then the fly-through
  // (the statement is on screen from about 0.38 to 0.6, so the rings are whole by then)
  pose(0, { scale: 1.3, dim: 0.58, glow: 0.3 }),
  pose(0.2, { scale: 1.3, dolly: 0.5, shape: 0.3, rotY: 0.6, dim: 0.85, glow: 0.45 }),
  pose(0.34, { scale: 1.3, dolly: 1, shape: 1, rotY: 1.2, dim: 0.9, glow: 0.55 }),
  pose(0.6, { scale: 1.3, dolly: 1, shape: 1, rotY: 1.9, dim: 0.9, glow: 0.55 }),
  pose(0.86, { scale: 0.9, shape: 1, rotY: 2.5, dim: 0.8, glow: 0.4 }),
  // proof (1): a wide field of light under the sentence
  pose(1.0, { y: -0.56, scale: 0.95, shape: 2, dim: 0.7, glow: 0.25 }),
  pose(1.6, { y: -0.56, scale: 0.95, shape: 2, dim: 0.7, glow: 0.25 }),
  // services (2): one shape per service beside the panels (see the focus logic below)
  pose(2.0, { x: 0.62, scale: 0.72, shape: 3, glow: 0.4 }),
  pose(2.88, { x: 0.62, scale: 0.72, shape: 7, glow: 0.4 }),
  // work (3): small, in the gap between the heading and the button, above the project images
  // (the camera turns 35% of the way toward the shape, so on screen it sits about 65% as far out)
  pose(3.0, { x: 0.16, y: 1.1, scale: 0.18, shape: 8, dim: 0.65, glow: 0.3 }),
  pose(3.7, { x: 0.16, y: 1.1, scale: 0.18, shape: 8, dim: 0.65, glow: 0.3 }),
  // why (4)
  pose(4.0, { x: -0.5, scale: 0.85, shape: 9 }),
  pose(4.7, { x: -0.5, scale: 0.85, shape: 9 }),
  // process (5): the road through six stops, between the heading and the steps
  pose(5.0, { y: 0.1, scale: 1.35, shape: 10, dim: 0.7, glow: 0.3 }),
  pose(5.7, { y: 0.1, scale: 1.35, shape: 10, dim: 0.7, glow: 0.3 }),
  // cta (6): back to the orb, centre stage and brightest
  pose(6.0, { scale: 1.12, shape: 11, glow: 1 }),
]

// Phones and portrait tablets: everything centred, dimmer behind text.
// The hero orb is larger so it still fills a narrow screen. The proof field stays low,
// under its sentence; the other chapters lift their shape into the upper part of the screen.
const PORTRAIT = DESKTOP.map((k) => ({
  ...k,
  x: 0,
  y: k.at >= 2 && k.at < 6 ? Math.max(k.y, 0.3) : k.y,
  scale: k.scale * (k.at < 1 ? 1.4 : 0.82),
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
  else out.focus = sceneState.focus >= 0 ? sceneState.focus : Math.min((progress - 2) * PILLARS.length, PILLARS.length - 0.001)

  // Each service has its own shape (web 3, AI 4, cloud 5, security 6, hardware 7). It holds while its
  // panel is up and morphs as the next panel takes over.
  if (out.focus >= 0) {
    const f = Math.min(Math.max(out.focus - 0.5, 0), PILLARS.length - 1)
    const i = Math.min(Math.floor(f), PILLARS.length - 2)
    out.shape = 3 + i + smooth(Math.min(Math.max((f - i - 0.4) / 0.4, 0), 1))
  }
  return out
}

// The five pillars, in the order they appear everywhere on the site.
export const PILLARS = [
  { key: 'web', dark: '#f97316', light: '#ea580c' },
  { key: 'ai', dark: '#3b82f6', light: '#2563eb' },
  { key: 'cloud', dark: '#22c55e', light: '#16a34a' },
  { key: 'security', dark: '#a855f7', light: '#9333ea' },
  { key: 'hardware', dark: '#ec4899', light: '#db2777' },
]
