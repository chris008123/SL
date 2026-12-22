import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { sceneState, sampleKeyframes, CAMERA_FAR } from './sceneState'
import { buildShape, random, SPIN, HALO, SHAPE, SHAPES } from './shapes'

const damp = THREE.MathUtils.damp
const FOV = 35 // must match the camera in CoreCanvas
const TAU = Math.PI * 2
const EASED = ['x', 'y', 'scale', 'dolly', 'rotY', 'dim', 'glow', 'scatter']

// Point colours by group: web, AI, cloud, security, a light accent, then hardware.
const PALETTE = {
  dark: ['#fb923c', '#60a5fa', '#4ade80', '#c084fc', '#bae6fd', '#f472b6'],
  light: ['#ea580c', '#2563eb', '#16a34a', '#9333ea', '#0369a1', '#db2777'],
}

/* ── Points: one buffer, morphing from the current shape (position) to the next (aTo) ── */
const pointsVertex = /* glsl */ `
  uniform float uTime;
  uniform float uMix;
  uniform float uIntro;
  uniform float uScatter;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uDim;
  uniform float uGlow;
  uniform float uPulse;
  uniform float uDark;
  uniform vec3 uPal[6];
  attribute vec3 aTo;
  attribute float aGroupFrom;
  attribute float aGroupTo;
  attribute vec4 aRand;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    // Each point leaves a little earlier or later than its neighbours.
    float m = clamp((uMix - aRand.x * 0.35) / 0.65, 0.0, 1.0);
    m = m * m * (3.0 - 2.0 * m);
    vec3 p = mix(position, aTo, m);

    // In flight, points loop out of line, so a shape dissolves and re-forms.
    vec3 swirl = vec3(
      sin(aRand.y * 40.0 + uTime * 0.8),
      cos(aRand.z * 33.0 + uTime * 0.7),
      sin(aRand.w * 27.0 + uTime * 0.6)
    );
    p += swirl * sin(m * 3.14159) * 0.38;

    // On load, points gather in from a wide cloud.
    vec3 far = normalize(aRand.yzw - 0.5 + 0.0001) * (2.4 + aRand.x * 2.6);
    float k = clamp((uIntro - aRand.x * 0.45) / 0.55, 0.0, 1.0);
    k = k * k * (3.0 - 2.0 * k);
    p = mix(far, p, k * (1.0 - uScatter));

    // A faint, constant shimmer.
    p += 0.01 * vec3(
      sin(uTime * 0.9 + aRand.x * 50.0),
      cos(uTime * 1.1 + aRand.y * 40.0),
      sin(uTime * 0.7 + aRand.z * 30.0)
    );

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float depth = max(-mv.z, 0.001);
    float size = uSize * (0.55 + 0.9 * aRand.w) * pow(${CAMERA_FAR.toFixed(1)} / depth, 0.7);
    gl_PointSize = min(size, 6.0) * uPixelRatio;

    vec3 c = mix(uPal[int(aGroupFrom + 0.5)], uPal[int(aGroupTo + 0.5)], m);
    // The light accent burns a little hotter, so the centre reads as light rather than grey.
    float accent = mix(1.0 - step(0.5, abs(aGroupFrom - 4.0)), 1.0 - step(0.5, abs(aGroupTo - 4.0)), m);
    c *= 1.0 + accent * 0.6 * uDark;
    // Bands of light run across the shape, strongest on the AI network.
    float band = pow(max(sin(uTime * 2.2 - p.x * 3.2 - p.y * 1.1), 0.0), 14.0) * uPulse;
    vColor = c * mix(1.0, (0.8 + uGlow * 0.5) * (1.0 + band), uDark);
    // Points right in front of the lens fade, so flying through never smears the screen.
    float nearFade = smoothstep(0.12, 0.8, depth);
    vAlpha = uDim * (0.25 + 0.75 * k) * nearFade * mix(0.85 + band * 0.15, 1.0, uDark);
  }
`

const pointsFragment = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d > 1.0) discard;
    gl_FragColor = vec4(vColor, pow(1.0 - d, 1.6) * vAlpha);
  }
`

/* ── Halo: soft light behind the shape, always facing the camera ── */
const haloVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const haloFragment = /* glsl */ `
  uniform vec3 uInner;
  uniform vec3 uOuter;
  uniform float uIntensity;
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float a = exp(-d * d * 5.0) * (1.0 - smoothstep(0.8, 1.0, d)) * uIntensity;
    gl_FragColor = vec4(mix(uInner, uOuter, smoothstep(0.0, 0.9, d)) * a, a);
  }
`

const lerpTable = (table, i, f) => table[i] + (table[i + 1] - table[i]) * f

/**
 * The Home scene: one cloud of particles that takes a new shape in each chapter.
 * Reads `sceneState` every frame and eases toward the pose for the scroll position.
 */
export default function ParticleCore({ dark, quality }) {
  const size = useThree((s) => s.size)
  const count = quality.count
  // Shape cache. The opening frame needs the orb and the first morph target, so those two are built now;
  // a worker builds the rest off the main thread (building them all here froze the hero entrance for ~0.3 s).
  // A shape needed before the worker delivers it is built on the spot (shapeAt), exactly as before.
  const shapes = useMemo(() => {
    const list = new Array(SHAPES.length).fill(null)
    list[0] = list[SHAPES.length - 1] = buildShape(0, count)
    list[1] = buildShape(1, count)
    return list
  }, [count])
  const shapeAt = (i) => shapes[i] ?? (shapes[i] = buildShape(i, count))

  useEffect(() => {
    const missing = shapes.flatMap((s, i) => (s ? [] : [i]))
    if (!missing.length || typeof Worker === 'undefined') return undefined
    let worker
    try {
      worker = new Worker(new URL('./shapes.worker.js', import.meta.url), { type: 'module' })
    } catch {
      return undefined // no worker: shapes are built on the spot as they are reached
    }
    worker.onmessage = ({ data }) => {
      if (data.count === count && !shapes[data.index]) shapes[data.index] = { pos: data.pos, grp: data.grp }
    }
    worker.onerror = () => worker.terminate()
    worker.postMessage({ count, indices: missing })
    return () => worker.terminate()
  }, [shapes, count])
  const target = useMemo(() => ({}), [])
  const outerRef = useRef()
  const innerRef = useRef()
  const haloRef = useRef()
  const pairRef = useRef(-1)
  const states = useRef({
    x: 0,
    y: 0,
    scale: 1,
    dolly: 0,
    shape: 0,
    rotY: 0,
    dim: 1,
    glow: 0.3,
    scatter: 0,
    spin: 1,
    turn: 0,
    px: 0,
    py: 0,
  })

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const dynamic = (array, itemSize) => new THREE.BufferAttribute(array, itemSize).setUsage(THREE.DynamicDrawUsage)
    g.setAttribute('position', dynamic(new Float32Array(count * 3), 3))
    g.setAttribute('aTo', dynamic(new Float32Array(count * 3), 3))
    g.setAttribute('aGroupFrom', dynamic(new Float32Array(count), 1))
    g.setAttribute('aGroupTo', dynamic(new Float32Array(count), 1))
    const r = random(7)
    const rand = new Float32Array(count * 4)
    for (let i = 0; i < rand.length; i++) rand[i] = r()
    g.setAttribute('aRand', new THREE.BufferAttribute(rand, 4))
    pairRef.current = -1
    return g
  }, [count])

  const pointsUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMix: { value: 0 },
      uIntro: { value: 0 },
      uScatter: { value: 0 },
      uSize: { value: quality.pointSize },
      uPixelRatio: { value: 1 },
      uDim: { value: 1 },
      uGlow: { value: 0.3 },
      uPulse: { value: 0.3 },
      uDark: { value: 1 },
      uPal: { value: PALETTE.dark.map((c) => new THREE.Color(c)) },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  const haloUniforms = useMemo(
    () => ({
      uInner: { value: new THREE.Color('#7dd3fc') },
      uOuter: { value: new THREE.Color('#c026d3') },
      uIntensity: { value: 0 },
    }),
    [],
  )

  useEffect(() => {
    PALETTE[dark ? 'dark' : 'light'].forEach((c, i) => pointsUniforms.uPal.value[i].set(c))
    pointsUniforms.uDark.value = dark ? 1 : 0
    haloUniforms.uInner.value.set(dark ? '#7dd3fc' : '#bae6fd')
    haloUniforms.uOuter.value.set(dark ? '#c026d3' : '#f5d0fe')
  }, [dark, pointsUniforms, haloUniforms])

  useEffect(() => () => geometry.dispose(), [geometry])

  // Loads shape i into the "from" buffers and shape i + 1 into the "to" buffers.
  const loadPair = (i) => {
    const a = shapeAt(i)
    const b = shapeAt(i + 1)
    const at = geometry.attributes
    at.position.array.set(a.pos)
    at.aTo.array.set(b.pos)
    at.aGroupFrom.array.set(a.grp)
    at.aGroupTo.array.set(b.grp)
    at.position.needsUpdate = true
    at.aTo.needsUpdate = true
    at.aGroupFrom.needsUpdate = true
    at.aGroupTo.needsUpdate = true
    pairRef.current = i
  }

  useFrame((state, delta) => {
    const s = states.current
    const dt = Math.min(delta, 0.05)
    const t = state.clock.elapsedTime
    sampleKeyframes(sceneState.progress, sceneState.portrait, target)
    for (const k of EASED) s[k] = damp(s[k], target[k], 3.2, dt)
    s.shape = damp(s.shape, target.shape, 2.4, dt)
    s.px = damp(s.px, sceneState.pointerX, 2.5, dt)
    s.py = damp(s.py, sceneState.pointerY, 2.5, dt)

    // Which two shapes we are between, and how far.
    const i = Math.min(Math.max(Math.floor(s.shape), 0), shapes.length - 2)
    const f = THREE.MathUtils.clamp(s.shape - i, 0, 1)
    if (i !== pairRef.current) loadPair(i)

    // Round shapes turn on their own. Shapes with a front ease back to face the viewer.
    s.spin = damp(s.spin, lerpTable(SPIN, i, f), 2, dt)
    s.turn += dt * 0.12 * s.spin
    s.turn = damp(s.turn, Math.round(s.turn / TAU) * TAU, 1.6 * (1 - s.spin), dt)
    const sway = Math.sin(t * 0.35) * 0.16 * (1 - s.spin)

    // Layout is measured at the resting camera, so flying in never moves the shape.
    const viewH = 2 * CAMERA_FAR * Math.tan(THREE.MathUtils.degToRad(FOV / 2))
    const viewW = viewH * (size.width / size.height)
    const base = Math.min(viewH * 0.3, viewW * 0.24)

    const outer = outerRef.current
    outer.position.set((s.x * viewW) / 2, (s.y * viewH) / 2, 0)
    outer.scale.setScalar(base * s.scale * (0.85 + 0.15 * sceneState.intro))
    innerRef.current.rotation.set(0.18 + s.py * 0.16, s.rotY + s.turn + sway + s.px * 0.3, 0)

    // Camera dolly: the hero flies in through the orb's shell and stops part way to the centre,
    // so the rings pass around the viewer at a readable distance. The stop is measured in orb radii, so it lands in the same place on any screen.
    const cam = state.camera
    const camZ = CAMERA_FAR + (base * s.scale * 0.7 - CAMERA_FAR) * s.dolly
    // Tall screens see less sideways, so the lens widens more on the way in.
    const fov = FOV + (size.width < size.height ? 40 : 25) * s.dolly
    if (Math.abs(cam.fov - fov) > 0.01) {
      cam.fov = fov
      cam.updateProjectionMatrix()
    }
    const near = camZ / CAMERA_FAR
    cam.position.set(s.px * 0.25 * near, -s.py * 0.15 * near, camZ)
    cam.lookAt(outer.position.x * 0.35, outer.position.y * 0.35, 0)

    const u = pointsUniforms
    u.uTime.value = t
    u.uMix.value = f
    u.uIntro.value = sceneState.intro
    u.uScatter.value = s.scatter
    u.uPixelRatio.value = state.gl.getPixelRatio()
    u.uDim.value = s.dim
    u.uGlow.value = s.glow
    u.uPulse.value = 0.3 + 1.3 * Math.max(0, 1 - Math.abs(s.shape - SHAPE.ai))

    // The halo sits behind the shape and dims while the camera is inside the orb.
    const halo = haloRef.current
    halo.quaternion.copy(cam.quaternion)
    halo.scale.setScalar(3.2 * (0.8 + 0.4 * s.glow))
    haloUniforms.uIntensity.value =
      lerpTable(HALO, i, f) * (0.35 + s.glow) * s.dim * sceneState.intro * (1 - 0.65 * s.dolly) * (dark ? 0.5 : 0.3)
  })

  return (
    <group ref={outerRef}>
      <mesh ref={haloRef} renderOrder={-1}>
        <planeGeometry args={[1, 1]} />
        <shaderMaterial
          key={dark ? 'halo-dark' : 'halo-light'}
          vertexShader={haloVertex}
          fragmentShader={haloFragment}
          uniforms={haloUniforms}
          transparent
          depthWrite={false}
          depthTest={false}
          blending={dark ? THREE.AdditiveBlending : THREE.NormalBlending}
        />
      </mesh>
      <group ref={innerRef}>
        <points geometry={geometry} frustumCulled={false}>
          <shaderMaterial
            key={dark ? 'points-dark' : 'points-light'}
            vertexShader={pointsVertex}
            fragmentShader={pointsFragment}
            uniforms={pointsUniforms}
            transparent
            depthWrite={false}
            blending={dark ? THREE.AdditiveBlending : THREE.NormalBlending}
          />
        </points>
      </group>
    </group>
  )
}
