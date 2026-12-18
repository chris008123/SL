import * as THREE from 'three'

/**
 * A closed loop that runs around a sphere and weaves over and under itself.
 * `waves` sets how many times it crosses the equator, `amp` how far it swings,
 * `tilt` turns the whole loop so the four threads cross each other.
 */
export class WeaveCurve extends THREE.Curve {
  constructor({ radius = 1, waves = 5, amp = 0.3, phase = 0, tilt = [0, 0, 0] } = {}) {
    super()
    this.radius = radius
    this.waves = waves
    this.amp = amp
    this.phase = phase
    this.euler = new THREE.Euler(...tilt)
  }

  getPoint(u, target = new THREE.Vector3()) {
    const t = u * Math.PI * 2
    target.set(Math.cos(t), Math.sin(t), this.amp * Math.sin(this.waves * t + this.phase))
    return target.normalize().applyEuler(this.euler).multiplyScalar(this.radius)
  }
}

// Woven ball: four loops at radius 1, crossing at different angles.
const WEAVE = [
  { waves: 5, amp: 0.42, phase: 0.0, tilt: [0.35, 0.0, 0.0] },
  { waves: 6, amp: 0.38, phase: 1.3, tilt: [1.25, 0.9, 0.2] },
  { waves: 5, amp: 0.45, phase: 2.1, tilt: [-0.9, 1.7, 0.6] },
  { waves: 7, amp: 0.34, phase: 0.6, tilt: [2.2, -0.6, 1.1] },
]

// Unwound: four near-flat orbits at growing radii, each with its own tilt.
const ORBIT = [
  { radius: 1.2, waves: 3, amp: 0.05, phase: 0.0, tilt: [1.35, 0.0, 0.15] },
  { radius: 1.55, waves: 3, amp: 0.05, phase: 1.0, tilt: [1.5, 0.35, -0.25] },
  { radius: 1.9, waves: 4, amp: 0.04, phase: 2.0, tilt: [1.2, -0.3, 0.35] },
  { radius: 2.25, waves: 4, amp: 0.04, phase: 3.0, tilt: [1.62, 0.15, -0.1] },
]

export const SEGMENTS = 420
const RADIAL = 8

/**
 * Tube geometry for thread `i` in its woven shape, with its orbit shape stored
 * as a morph target, so `morphTargetInfluences[0]` unwinds it (0 woven → 1 orbit).
 */
export function threadGeometry(i, thickness) {
  const woven = new THREE.TubeGeometry(new WeaveCurve(WEAVE[i]), SEGMENTS, thickness, RADIAL, true)
  const orbit = new THREE.TubeGeometry(new WeaveCurve(ORBIT[i]), SEGMENTS, thickness, RADIAL, true)
  woven.morphAttributes.position = [orbit.attributes.position]
  woven.morphAttributes.normal = [orbit.attributes.normal]
  woven.morphTargetsRelative = false
  orbit.dispose()
  // Orbits reach radius 2.25: widen the bounds so the thread is never culled mid-morph.
  woven.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 2.6)
  return woven
}

/** Index count for the whole tube, used with setDrawRange to weave it in. */
export const tubeIndexCount = SEGMENTS * RADIAL * 6

/**
 * Particles that cling to thread `i`: positions along the woven loop, matching
 * positions along the orbit, and a scattered start point far out.
 */
export function threadParticles(i, count) {
  const woven = new WeaveCurve(WEAVE[i])
  const orbit = new WeaveCurve(ORBIT[i])
  const home = new Float32Array(count * 3)
  const ring = new Float32Array(count * 3)
  const scatter = new Float32Array(count * 3)
  const rand = new Float32Array(count)
  const a = new THREE.Vector3()
  const b = new THREE.Vector3()
  const jitter = new THREE.Vector3()

  for (let n = 0; n < count; n++) {
    const u = Math.random()
    woven.getPoint(u, a)
    orbit.getPoint(u, b)
    jitter.randomDirection().multiplyScalar(0.03 + Math.random() * 0.14)
    a.add(jitter)
    b.add(jitter)
    home.set([a.x, a.y, a.z], n * 3)
    ring.set([b.x, b.y, b.z], n * 3)
    jitter.randomDirection().multiplyScalar(4 + Math.random() * 6)
    scatter.set([jitter.x, jitter.y, jitter.z], n * 3)
    rand[n] = Math.random()
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(home, 3))
  geo.setAttribute('aOrbit', new THREE.BufferAttribute(ring, 3))
  geo.setAttribute('aScatter', new THREE.BufferAttribute(scatter, 3))
  geo.setAttribute('aRand', new THREE.BufferAttribute(rand, 1))
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 12)
  return geo
}
