/**
 * Target shapes for the Home particle scene, in page order.
 *
 * Every shape has the same number of points, so point i of one shape flies to point i of the
 * next. Units: the orb has radius 1. Each point also carries a colour group:
 * 0 web, 1 AI, 2 cloud, 3 security, 4 light accent, 5 hardware.
 */
export const SHAPES = ['orb', 'rings', 'field', 'web', 'ai', 'cloud', 'security', 'hardware', 'cube', 'helix', 'path', 'orb-end']
export const SHAPE = Object.fromEntries(SHAPES.map((name, i) => [name, i]))

// Shapes that turn slowly on their own. The rest face the viewer and only sway.
export const SPIN = [1, 1, 0, 0, 0, 0, 0, 0, 1, 1, 0, 1]
// How strongly the soft light behind each shape shows.
export const HALO = [1, 0.5, 0.12, 0.3, 0.3, 0.3, 0.3, 0.3, 0.35, 0.4, 0.15, 1]

const TAU = Math.PI * 2

/** Small seeded generator, so the shapes are the same on every visit. */
export function random(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function gauss(r) {
  let u = 0
  while (u === 0) u = r()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * r())
}

const jitter = (r, p, s) => [p[0] + gauss(r) * s, p[1] + gauss(r) * s, p[2] + gauss(r) * s]

function sphereDir(r) {
  const z = r() * 2 - 1
  const a = r() * TAU
  const s = Math.sqrt(1 - z * z)
  return [s * Math.cos(a), z, s * Math.sin(a)]
}

/** Points spread evenly by length along a polyline. */
function polyline(points, closed = false) {
  const pts = closed ? [...points, points[0]] : points
  const cum = [0]
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1]
    const b = pts[i]
    cum.push(cum[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]))
  }
  const length = cum[cum.length - 1]
  const at = (u) => {
    const d = u * length
    let lo = 0
    let hi = cum.length - 1
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1
      if (cum[mid] <= d) lo = mid
      else hi = mid
    }
    const a = pts[lo]
    const b = pts[hi]
    const t = (d - cum[lo]) / (cum[hi] - cum[lo] || 1)
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
  }
  return { at, length }
}

function roundRect(cx, cy, w, h, rad, z = 0) {
  const pts = []
  const corners = [
    [cx + w / 2 - rad, cy + h / 2 - rad, 0],
    [cx - w / 2 + rad, cy + h / 2 - rad, 0.25],
    [cx - w / 2 + rad, cy - h / 2 + rad, 0.5],
    [cx + w / 2 - rad, cy - h / 2 + rad, 0.75],
  ]
  for (const [x, y, a0] of corners) {
    for (let s = 0; s <= 8; s++) {
      const a = (a0 + s / 32) * TAU
      pts.push([x + Math.cos(a) * rad, y + Math.sin(a) * rad, z])
    }
  }
  return polyline(pts, true)
}

function arc(cx, cy, rad, a0 = 0, a1 = TAU, z = 0) {
  const pts = []
  for (let s = 0; s <= 48; s++) {
    const a = a0 + ((a1 - a0) * s) / 48
    pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, z])
  }
  return polyline(pts)
}

const line = (a, b) => polyline([a, b])

/** A part that puts points on one of several paths, chosen by length. */
function onPaths(w, g, paths, spread = 0.008) {
  const total = paths.reduce((s, p) => s + p.length, 0)
  return {
    w,
    g,
    at: (r) => {
      let pick = r() * total
      let path = paths[0]
      for (const p of paths) {
        path = p
        if ((pick -= p.length) <= 0) break
      }
      return jitter(r, path.at(r()), spread)
    },
  }
}

const dust = (w, radius = 1.6) => ({
  w,
  at: (r) => {
    const d = sphereDir(r)
    const k = radius * (0.55 + 0.45 * Math.cbrt(r()))
    return [d[0] * k, d[1] * k, d[2] * k, Math.floor(r() * 4)]
  },
})

/** Fills `count` points from weighted parts, then shuffles them. */
function build(count, seed, parts) {
  const r = random(seed)
  const pos = new Float32Array(count * 3)
  const grp = new Float32Array(count)
  const total = parts.reduce((s, p) => s + p.w, 0)
  let i = 0
  parts.forEach((part, k) => {
    const n = k === parts.length - 1 ? count - i : Math.min(count - i, Math.round((part.w / total) * count))
    for (let j = 0; j < n; j++, i++) {
      const p = part.at(r, j, n)
      pos[i * 3] = p[0]
      pos[i * 3 + 1] = p[1]
      pos[i * 3 + 2] = p[2]
      grp[i] = p.length > 3 ? p[3] : part.g
    }
  })
  // Shuffled, a morph dissolves and re-forms instead of sliding across piece by piece.
  for (let a = count - 1; a > 0; a--) {
    const b = Math.floor(r() * (a + 1))
    for (let c = 0; c < 3; c++) {
      const t = pos[a * 3 + c]
      pos[a * 3 + c] = pos[b * 3 + c]
      pos[b * 3 + c] = t
    }
    const t = grp[a]
    grp[a] = grp[b]
    grp[b] = t
  }
  return { pos, grp }
}

/* ── Rings shared by the orb and the inside shot ── */
function tiltedRing(radius, tiltX, tiltZ) {
  const pts = []
  for (let s = 0; s <= 96; s++) {
    const a = (s / 96) * TAU
    let x = Math.cos(a) * radius
    let y = 0
    let z = Math.sin(a) * radius
    // tilt about X, then Z
    ;[y, z] = [y * Math.cos(tiltX) - z * Math.sin(tiltX), y * Math.sin(tiltX) + z * Math.cos(tiltX)]
    ;[x, y] = [x * Math.cos(tiltZ) - y * Math.sin(tiltZ), x * Math.sin(tiltZ) + y * Math.cos(tiltZ)]
    pts.push([x, y, z])
  }
  return polyline(pts)
}

const RING_TILTS = [
  [1.25, 0.35],
  [1.0, -0.75],
  [1.65, 1.1],
  [0.45, -1.45],
]

/* ── The shapes ── */

// A dotted globe in four spiral bands of colour, four orbits and a bright centre.
function orb(count, seed) {
  const nodes = Math.max(300, Math.round((count * 0.5) / 14))
  const golden = Math.PI * (3 - Math.sqrt(5))
  const dots = []
  for (let k = 0; k < nodes; k++) {
    const y = 1 - (2 * (k + 0.5)) / nodes
    const rad = Math.sqrt(1 - y * y)
    const t = k * golden
    const x = Math.cos(t) * rad
    const z = Math.sin(t) * rad
    const lon = Math.atan2(z, x) / TAU + 0.5
    const band = Math.floor((((lon + (y + 1) * 0.25) % 1) + 1) % 1 * 4) % 4
    dots.push([x, y, z, band])
  }
  const orbits = RING_TILTS.map(([tx, tz], i) => tiltedRing(1.28 + i * 0.05, tx, tz))
  return build(count, seed, [
    {
      w: 50,
      at: (r) => {
        const d = dots[Math.floor(r() * dots.length)]
        return [...jitter(r, d, 0.006), d[3]]
      },
    },
    ...orbits.map((o, i) => onPaths(5, i, [o], 0.006)),
    {
      w: 22,
      g: 4,
      at: (r) => {
        const d = sphereDir(r)
        const k = 0.42 * Math.pow(r(), 1.8)
        return [d[0] * k, d[1] * k, d[2] * k]
      },
    },
    dust(8, 2.1),
  ])
}

// The inside shot: the four orbits open into wide bands around the viewer.
function rings(count, seed) {
  // Each ring is a ribbon of three fine lines, so it still reads as a line up close.
  const bands = RING_TILTS.map(([tx, tz], i) => [0, 0.035, 0.07].map((d) => tiltedRing(1.05 + i * 0.09 + d, tx, tz)))
  return build(count, seed, [
    ...bands.map((b, i) => onPaths(21, i, b, 0.005)),
    {
      w: 5,
      g: 4,
      at: (r) => {
        const d = sphereDir(r)
        const k = 0.16 * Math.pow(r(), 1.5)
        return [d[0] * k, d[1] * k, d[2] * k]
      },
    },
    dust(6, 2.4),
  ])
}

// A wide, rolling field of points, coloured web → AI → cloud → security from left to right.
function field(count, seed) {
  const cols = Math.ceil(Math.sqrt((count * 4.8) / 2.2))
  const rows = Math.ceil(count / cols)
  const tilt = 0.5
  return build(count, seed, [
    {
      w: 1,
      at: (r, j) => {
        const c = j % cols
        const row = Math.floor(j / cols)
        const x = -2.4 + (4.8 * c) / (cols - 1) + gauss(r) * 0.004
        const z = -1.1 + (2.2 * row) / Math.max(rows - 1, 1) + gauss(r) * 0.004
        const y = 0.17 * Math.sin(x * 1.6 + z * 0.8) * Math.cos(z * 2) + 0.06 * Math.sin(x * 4)
        const g = Math.min(3, Math.floor(((x + 2.4) / 4.8) * 4))
        return [x, y * Math.cos(tilt) - z * Math.sin(tilt) - 0.1, y * Math.sin(tilt) + z * Math.cos(tilt), g]
      },
    },
  ])
}

// Web: a browser window with a phone in front of it.
function web(count, seed) {
  const zP = 0.3
  return build(count, seed, [
    onPaths(18, 0, [roundRect(-0.25, 0.12, 2.1, 1.4, 0.08)]),
    onPaths(4, 0, [line([-1.3, 0.6, 0], [0.8, 0.6, 0])]),
    onPaths(2, 4, [arc(-1.16, 0.71, 0.028), arc(-1.06, 0.71, 0.028), arc(-0.96, 0.71, 0.028)], 0.004),
    onPaths(
      12,
      4,
      [
        line([-1.15, 0.4, 0], [-0.25, 0.4, 0]),
        line([-1.15, 0.27, 0], [-0.5, 0.27, 0]),
        line([-1.15, 0.08, 0], [-0.3, 0.08, 0]),
        line([-1.15, -0.02, 0], [-0.4, -0.02, 0]),
        line([-1.15, -0.12, 0], [-0.55, -0.12, 0]),
      ],
      0.006,
    ),
    onPaths(3, 0, [roundRect(-0.95, -0.36, 0.4, 0.13, 0.06)]),
    onPaths(6, 0, [roundRect(0.3, 0.02, 0.75, 0.72, 0.05)]),
    {
      w: 5,
      g: 0,
      at: (r) => [0.3 + (r() - 0.5) * 0.66, 0.02 + (r() - 0.5) * 0.62, gauss(r) * 0.01],
    },
    onPaths(12, 0, [roundRect(0.98, -0.28, 0.62, 1.18, 0.1, zP)]),
    onPaths(1, 4, [line([0.9, 0.25, zP], [1.06, 0.25, zP])], 0.006),
    onPaths(
      8,
      4,
      [line([0.78, 0.08, zP], [1.16, 0.08, zP]), line([0.78, -0.02, zP], [1.08, -0.02, zP]), line([0.78, -0.12, zP], [1.12, -0.12, zP])],
      0.006,
    ),
    onPaths(4, 0, [roundRect(0.98, -0.5, 0.44, 0.34, 0.04, zP)]),
    dust(5, 2),
  ])
}

// AI: a small neural network, layer by layer.
function ai(count, seed) {
  const layers = [
    [-1.25, 3],
    [-0.42, 5],
    [0.42, 5],
    [1.25, 3],
  ]
  const nodes = layers.map(([x, n], li) =>
    Array.from({ length: n }, (_, k) => [x, (k - (n - 1) / 2) * 0.42, (((k * 37 + li * 11) % 5) - 2) * 0.06, li === 3 ? 4 : 1]),
  )
  const edges = []
  for (let l = 0; l < nodes.length - 1; l++) {
    for (const a of nodes[l]) for (const b of nodes[l + 1]) edges.push(line(a, b))
  }
  const flat = nodes.flat()
  return build(count, seed, [
    {
      w: 30,
      at: (r) => {
        const n = flat[Math.floor(r() * flat.length)]
        const d = sphereDir(r)
        const k = 0.085 * (0.75 + 0.25 * r())
        return [n[0] + d[0] * k, n[1] + d[1] * k, n[2] + d[2] * k, n[3]]
      },
    },
    onPaths(58, 1, edges, 0.006),
    dust(12, 2),
  ])
}

// Cloud: a soft cloud with lines down to three devices.
function cloud(count, seed) {
  const balls = [
    [-0.75, -0.1, 0, 0.5],
    [-0.2, 0.22, 0, 0.62],
    [0.45, 0.05, 0, 0.55],
    [0.95, -0.15, 0, 0.38],
  ]
  const weights = balls.map((b) => b[3] * b[3])
  const sum = weights.reduce((a, b) => a + b, 0)
  const surface = (r) => {
    for (let tries = 0; tries < 30; tries++) {
      let pick = r() * sum
      let ball = balls[0]
      for (let i = 0; i < balls.length; i++) {
        ball = balls[i]
        if ((pick -= weights[i]) <= 0) break
      }
      const d = sphereDir(r)
      const p = [ball[0] + d[0] * ball[3], ball[1] + d[1] * ball[3], ball[2] + d[2] * ball[3] * 0.7]
      if (p[1] < -0.42) continue
      const inside = balls.some((o) => o !== ball && Math.hypot(p[0] - o[0], p[1] - o[1], (p[2] - o[2]) / 0.7) < o[3] * 0.98)
      if (!inside) return p
    }
    return [0, 0.1, 0]
  }
  const drops = [-0.5, 0, 0.5].map((x) => line([x, -0.48, 0], [x, -1.02, 0]))
  const devices = [-0.5, 0, 0.5].map((x) => arc(x, -1.1, 0.07))
  return build(count, seed, [
    { w: 66, g: 2, at: (r) => jitter(r, surface(r), 0.008) },
    {
      w: 10,
      g: 4,
      at: (r) => {
        const b = balls[Math.floor(r() * balls.length)]
        const d = sphereDir(r)
        const k = b[3] * 0.55 * Math.cbrt(r())
        return [b[0] + d[0] * k, b[1] + d[1] * k, d[2] * k * 0.7]
      },
    },
    onPaths(9, 4, drops, 0.006),
    onPaths(6, 2, devices, 0.006),
    dust(9, 2),
  ])
}

// Security: a shield with a padlock.
function shieldOutline(scale, z) {
  const right = []
  for (let s = 0; s <= 12; s++) {
    const x = (0.82 * s) / 12
    right.push([x, 1.0 - 0.09 * (x / 0.82) ** 2])
  }
  for (let s = 1; s <= 10; s++) right.push([0.82 - 0.02 * (s / 10), 0.91 - 0.76 * (s / 10)])
  for (let s = 1; s <= 24; s++) {
    const t = s / 24
    const p0 = [0.8, 0.15]
    const c = [0.78, -0.62]
    const p1 = [0, -1.1]
    right.push([
      (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * c[0] + t * t * p1[0],
      (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * c[1] + t * t * p1[1],
    ])
  }
  const left = right
    .slice(1, -1)
    .reverse()
    .map(([x, y]) => [-x, y])
  const outline = [...right, ...left].map(([x, y]) => [x * scale, y * scale + 0.02, z])
  return outline
}

function inside(poly, x, y) {
  let c = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]
    const [xj, yj] = poly[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c
  }
  return c
}

function security(count, seed) {
  const front = shieldOutline(1, 0.07)
  const back = shieldOutline(1, -0.07)
  const innerLine = shieldOutline(0.84, 0)
  const lock = [
    roundRect(0, -0.2, 0.52, 0.42, 0.06),
    arc(0, 0.12, 0.16, 0, Math.PI),
    line([0.16, 0.12, 0], [0.16, 0.01, 0]),
    line([-0.16, 0.12, 0], [-0.16, 0.01, 0]),
    arc(0, -0.14, 0.05),
    line([0, -0.19, 0], [0, -0.3, 0]),
  ]
  return build(count, seed, [
    onPaths(34, 3, [polyline(front, true), polyline(back, true)]),
    onPaths(16, 3, [polyline(innerLine, true)]),
    onPaths(22, 4, lock, 0.007),
    {
      w: 8,
      g: 4,
      at: (r) => [(r() - 0.5) * 0.48, -0.2 + (r() - 0.5) * 0.38, gauss(r) * 0.01],
    },
    {
      w: 12,
      g: 3,
      at: (r) => {
        for (let tries = 0; tries < 40; tries++) {
          const x = (r() * 2 - 1) * 0.8
          const y = -1.05 + r() * 2.05
          if (inside(innerLine, x, y)) return [x, y, gauss(r) * 0.02]
        }
        return [0, 0.5, 0]
      },
    },
    dust(8, 2),
  ])
}

// Hardware: a robot arm lifting a small block of light, standing on circuit traces.
function hardware(count, seed) {
  const floor = -1.08
  const base = [-0.55, 0]
  const shoulder = [-0.55, -0.6]
  const elbow = [-0.22, 0.62]
  const wrist = [0.78, 0.5]

  // A circle lying flat, like the turntable the arm stands on.
  const flat = (rad, y) =>
    polyline(Array.from({ length: 49 }, (_, s) => [base[0] + Math.cos((s / 48) * TAU) * rad, y, Math.sin((s / 48) * TAU) * rad]))
  // One link of the arm: two side plates that taper toward the far joint.
  const link = (a, b, wa, wb, depth) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1])
    const n = [-(b[1] - a[1]) / len, (b[0] - a[0]) / len]
    const side = (z, k) => line([a[0] + n[0] * wa * k, a[1] + n[1] * wa * k, z], [b[0] + n[0] * wb * k, b[1] + n[1] * wb * k, z])
    const edges = []
    for (const z of [-depth, depth]) for (const k of [-1, 1]) edges.push(side(z, k))
    // Cross-bracing between the two edges of each plate.
    const steps = 6
    for (const z of [-depth, depth]) {
      for (let s = 0; s < steps; s++) {
        const at = (u, k) => {
          const w = (wa + (wb - wa) * u) * k
          return [a[0] + (b[0] - a[0]) * u + n[0] * w, a[1] + (b[1] - a[1]) * u + n[1] * w, z]
        }
        const k = s % 2 ? 1 : -1
        edges.push(line(at(s / steps, k), at((s + 1) / steps, -k)))
      }
    }
    return edges
  }
  const joint = ([x, y], rad, depth) => [arc(x, y, rad, 0, TAU, depth), arc(x, y, rad, 0, TAU, -depth)]
  const hub = ([x, y], rad, depth) => [arc(x, y, rad * 0.42, 0, TAU, depth), arc(x, y, rad * 0.42, 0, TAU, -depth)]

  const links = [...link(shoulder, elbow, 0.13, 0.1, 0.1), ...link(elbow, wrist, 0.1, 0.065, 0.08)]
  const joints = [...joint(shoulder, 0.2, 0.13), ...joint(elbow, 0.165, 0.12), ...joint(wrist, 0.11, 0.1)]
  const hubs = [...hub(shoulder, 0.2, 0.13), ...hub(elbow, 0.165, 0.12), ...hub(wrist, 0.11, 0.1)]
  const stand = [flat(0.46, floor), flat(0.46, floor + 0.14), flat(0.3, floor + 0.2)]
  for (const x of [-0.17, 0.17]) {
    for (const z of [-0.11, 0.11]) stand.push(line([base[0] + x, floor + 0.2, z], [shoulder[0] + x * 0.8, shoulder[1], z]))
  }

  // The gripper hangs from the wrist and closes on the block.
  const [gx, gy] = [wrist[0], wrist[1] - 0.24]
  const gripper = [line([wrist[0], wrist[1] - 0.1, 0], [gx, gy, 0]), line([gx - 0.17, gy, 0], [gx + 0.17, gy, 0])]
  for (const k of [-1, 1]) {
    for (const z of [-0.05, 0.05]) {
      gripper.push(polyline([[gx + 0.17 * k, gy, z], [gx + 0.2 * k, gy - 0.18, z], [gx + 0.125 * k, gy - 0.36, z]]))
    }
  }
  const block = [gx, gy - 0.34, 0]

  // Circuit traces run out from the base across the floor, each ending in a pad.
  const routes = [
    [[-0.09, 0.1], [0.25, 0.1], [0.45, 0.3], [1.25, 0.3]],
    [[-0.09, -0.02], [0.5, -0.02], [0.6, 0.08], [1.45, 0.08]],
    [[-0.09, -0.14], [0.3, -0.14], [0.45, -0.29], [1.1, -0.29]],
    [[-0.25, 0.36], [-0.05, 0.56], [0.85, 0.56]],
    [[-1.01, 0.06], [-1.45, 0.06]],
    [[-0.88, 0.33], [-1.1, 0.55], [-1.35, 0.55]],
  ]
  const traces = routes.map((pts) => polyline(pts.map(([x, z]) => [x, floor, z])))
  const pads = routes.map((pts) => {
    const [x, z] = pts[pts.length - 1]
    return polyline(Array.from({ length: 25 }, (_, s) => [x + Math.cos((s / 24) * TAU) * 0.055, floor, z + Math.sin((s / 24) * TAU) * 0.055]))
  })

  return build(count, seed, [
    onPaths(33, 5, links, 0.007),
    onPaths(15, 5, joints, 0.007),
    onPaths(6, 4, hubs, 0.006),
    onPaths(15, 5, stand, 0.007),
    onPaths(8, 5, gripper, 0.006),
    { w: 6, g: 4, at: (r) => [block[0] + (r() - 0.5) * 0.19, block[1] + (r() - 0.5) * 0.19, (r() - 0.5) * 0.19] },
    onPaths(9, 5, traces, 0.005),
    onPaths(3, 4, pads, 0.005),
    dust(7, 2),
  ])
}

// Work: a cube of light with a turned cube inside it.
function cube(count, seed) {
  const h = 0.72
  const edges = { x: [], y: [], z: [] }
  for (const a of [-h, h]) {
    for (const b of [-h, h]) {
      edges.x.push(line([-h, a, b], [h, a, b]))
      edges.y.push(line([a, -h, b], [a, h, b]))
      edges.z.push(line([a, b, -h], [a, b, h]))
    }
  }
  const s = 0.36
  const c = Math.cos(Math.PI / 4)
  const turn = ([x, y, z]) => [x * c - z * c, y, x * c + z * c]
  const innerEdges = []
  for (const a of [-s, s]) {
    for (const b of [-s, s]) {
      innerEdges.push(line(turn([-s, a, b]), turn([s, a, b])))
      innerEdges.push(line(turn([a, -s, b]), turn([a, s, b])))
      innerEdges.push(line(turn([a, b, -s]), turn([a, b, s])))
    }
  }
  const corners = []
  for (const x of [-h, h]) for (const y of [-h, h]) for (const z of [-h, h]) corners.push([x, y, z])
  return build(count, seed, [
    onPaths(18, 0, edges.x),
    onPaths(18, 1, edges.y),
    onPaths(18, 2, edges.z),
    onPaths(22, 3, innerEdges),
    {
      w: 10,
      g: 4,
      at: (r) => {
        const p = corners[Math.floor(r() * corners.length)]
        const d = sphereDir(r)
        const k = 0.06 * r()
        return [p[0] + d[0] * k, p[1] + d[1] * k, p[2] + d[2] * k]
      },
    },
    dust(14, 2),
  ])
}

// Why SL: four strands that wind around each other, one per software service.
function helix(count, seed) {
  const strands = [0, 1, 2, 3].map((i) => {
    const pts = []
    for (let s = 0; s <= 160; s++) {
      const y = -1.3 + (2.6 * s) / 160
      const a = y * 2.4 + (i * Math.PI) / 2
      pts.push([Math.cos(a) * 0.55, y, Math.sin(a) * 0.55])
    }
    return polyline(pts)
  })
  const rungs = []
  for (let k = 0; k < 15; k++) {
    const y = -1.2 + k * 0.17
    const a = y * 2.4 + (k % 2) * (Math.PI / 2)
    rungs.push(line([Math.cos(a) * 0.55, y, Math.sin(a) * 0.55], [-Math.cos(a) * 0.55, y, -Math.sin(a) * 0.55]))
  }
  return build(count, seed, [
    ...strands.map((p, i) => onPaths(17.5, i, [p], 0.022)),
    onPaths(15, 4, rungs, 0.006),
    dust(15, 2),
  ])
}

// How a project runs: a road that winds into the distance through six stops, one per step.
// The road shifts from the web colour to the security colour along its length.
function path(count, seed) {
  const pts = []
  for (let s = 0; s <= 240; s++) {
    const u = s / 240
    pts.push([-1.75 + 3.5 * u, Math.sin(u * Math.PI * 2.2) * 0.2, Math.cos(u * Math.PI * 1.6) * 0.45])
  }
  const road = polyline(pts)
  const stops = [0, 1, 2, 3, 4, 5].map((k) => road.at((k + 0.5) / 6))
  const rings = stops.map((c) => arc(c[0], c[1], 0.15, 0, TAU, c[2]))
  return build(count, seed, [
    {
      w: 46,
      at: (r) => {
        const u = r()
        const p = jitter(r, road.at(u), 0.014)
        return [p[0], p[1], p[2], Math.min(3, Math.floor(u * 4))]
      },
    },
    {
      w: 22,
      at: (r) => {
        const c = stops[Math.floor(r() * stops.length)]
        const d = sphereDir(r)
        const k = 0.07 * Math.cbrt(r())
        return [c[0] + d[0] * k, c[1] + d[1] * k, c[2] + d[2] * k, 4]
      },
    },
    onPaths(20, 4, rings, 0.005),
    dust(12, 2.2),
  ])
}

// Builders in `SHAPES` order; the last shape ('orb-end') is the orb again. Each keeps a fixed seed, so every
// shape is identical wherever it is built (here or in shapes.worker.js) and whatever is added around it.
const BUILDERS = [orb, rings, field, web, ai, cloud, security, hardware, cube, helix, path]
const SEEDS = [11, 12, 13, 14, 15, 16, 17, 21, 18, 19, 20]

/** Builds one shape, by its index in `SHAPES`. */
export function buildShape(index, count) {
  const k = index === SHAPES.length - 1 ? 0 : index
  return BUILDERS[k](count, SEEDS[k])
}
