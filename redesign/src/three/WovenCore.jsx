import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { sceneState, sampleKeyframes, PILLARS, CAMERA_FAR } from './sceneState'
import { threadGeometry, threadParticles, tubeIndexCount } from './weave'

const damp = THREE.MathUtils.damp
const FOV = 35 // must match the camera in CoreCanvas

/* ── Core: a soft glass-like sphere lit from its rim, coloured by the four pillars ── */
const coreVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vPos;
  void main() {
    vPos = position;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`

const coreFragment = /* glsl */ `
  uniform float uTime;
  uniform float uGlow;
  uniform float uDim;
  uniform float uDark;
  uniform vec3 uC0, uC1, uC2, uC3;
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vPos;

  vec3 pillarRamp(float a) {
    a = fract(a) * 4.0;
    if (a < 1.0) return mix(uC0, uC1, smoothstep(0.0, 1.0, a));
    if (a < 2.0) return mix(uC1, uC2, smoothstep(1.0, 2.0, a));
    if (a < 3.0) return mix(uC2, uC3, smoothstep(2.0, 3.0, a));
    return mix(uC3, uC0, smoothstep(3.0, 4.0, a));
  }

  void main() {
    float fres = pow(1.0 - abs(dot(normalize(vNormal), normalize(vView))), 2.2);
    float a = atan(vPos.y, vPos.x) / 6.2831853 + vPos.z * 0.15 + uTime * 0.025;
    vec3 col = pillarRamp(a);
    float inner = 0.12 + 0.18 * uGlow;
    vec3 c = col * (inner + fres * (1.1 + uGlow * 1.2));
    float alpha = (0.18 + fres * 0.82) * uDim;
    // Light theme: deeper colour, less additive light.
    c = mix(col * (0.55 + fres * 0.6), c, uDark);
    gl_FragColor = vec4(c, alpha * mix(0.75, 1.0, uDark));
  }
`

/* ── Particles: soft dots that gather onto each thread ── */
const pointsVertex = /* glsl */ `
  uniform float uTime;
  uniform float uIntro;
  uniform float uSpread;
  uniform float uScatter;
  uniform float uSize;
  uniform float uPixelRatio;
  attribute vec3 aOrbit;
  attribute vec3 aScatter;
  attribute float aRand;
  varying float vGather;
  void main() {
    float k = clamp((uIntro - aRand * 0.45) / 0.55, 0.0, 1.0);
    k = k * k * (3.0 - 2.0 * k);
    vec3 home = mix(position, aOrbit, uSpread);
    vec3 p = mix(aScatter, home, k * (1.0 - uScatter));
    p += 0.035 * vec3(
      sin(uTime * 0.7 + aRand * 40.0),
      cos(uTime * 0.9 + aRand * 31.0),
      sin(uTime * 0.5 + aRand * 23.0)
    );
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = min(uSize * uPixelRatio * (0.5 + aRand) * (9.0 / -mv.z), 7.0 * uPixelRatio);
    vGather = 0.3 + 0.7 * k;
  }
`

const pointsFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vGather;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.05, d);
    gl_FragColor = vec4(uColor, a * vGather * uOpacity);
  }
`

function Thread({ index, quality, dark, states }) {
  const color = PILLARS[index][dark ? 'dark' : 'light']
  const meshRef = useRef()
  const haloRef = useRef()
  const pointsRef = useRef()

  const geometry = useMemo(() => threadGeometry(index, 0.011), [index])
  const halo = useMemo(() => threadGeometry(index, 0.034), [index])
  const particles = useMemo(() => threadParticles(index, quality.particles), [index, quality.particles])

  const pointsUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntro: { value: 0 },
      uSpread: { value: 0 },
      uScatter: { value: 0 },
      uSize: { value: quality.pointSize },
      uPixelRatio: { value: 1 },
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: 1 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  useEffect(() => {
    pointsUniforms.uColor.value.set(color)
  }, [color, pointsUniforms])

  useEffect(
    () => () => {
      geometry.dispose()
      halo.dispose()
      particles.dispose()
    },
    [geometry, halo, particles],
  )

  useFrame((state, delta) => {
    const s = states.current
    // Each thread weaves in a little after the one before it.
    const intro = THREE.MathUtils.clamp((sceneState.intro - index * 0.08) / 0.76, 0, 1)
    const drawn = Math.floor(tubeIndexCount * (intro * intro * (3 - 2 * intro)))
    geometry.setDrawRange(0, drawn)
    halo.setDrawRange(0, drawn)

    // In the services chapter, the pillar in focus lights up and the others step back.
    const weight = s.focus < 0 ? 1 : 1 - Math.min(Math.abs(s.focus - index - 0.5) * 1.35, 1) * 0.78
    s.weights[index] = damp(s.weights[index], weight, 5, Math.min(delta, 0.05))
    const w = s.weights[index] * s.dim

    const morph = s.spread
    meshRef.current.morphTargetInfluences[0] = morph
    haloRef.current.morphTargetInfluences[0] = morph

    meshRef.current.material.opacity = 0.25 + 0.75 * w
    meshRef.current.material.emissiveIntensity = (dark ? 0.55 : 0.25) * (0.35 + 0.65 * w) * (1 + s.glow * 0.6)
    haloRef.current.material.opacity = (dark ? 0.13 : 0.07) * w * (1 + s.glow)

    const u = pointsRef.current.material.uniforms
    u.uTime.value = state.clock.elapsedTime
    u.uIntro.value = sceneState.intro
    u.uSpread.value = morph
    u.uScatter.value = s.scatter
    u.uPixelRatio.value = state.gl.getPixelRatio()
    u.uOpacity.value = (dark ? 0.9 : 0.7) * (0.3 + 0.7 * w)
  })

  return (
    <group>
      <mesh ref={meshRef} geometry={geometry} morphTargetInfluences={[0]}>
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={1}
          roughness={0.35}
          metalness={0.15}
          transparent
          toneMapped={false}
        />
      </mesh>
      <mesh ref={haloRef} geometry={halo} morphTargetInfluences={[0]}>
        <meshBasicMaterial
          color={color}
          transparent
          depthWrite={false}
          blending={dark ? THREE.AdditiveBlending : THREE.NormalBlending}
          toneMapped={false}
        />
      </mesh>
      <points ref={pointsRef} geometry={particles}>
        <shaderMaterial
          key={dark ? 'dark' : 'light'}
          vertexShader={pointsVertex}
          fragmentShader={pointsFragment}
          uniforms={pointsUniforms}
          transparent
          depthWrite={false}
          blending={dark ? THREE.AdditiveBlending : THREE.NormalBlending}
        />
      </points>
    </group>
  )
}

function Core({ dark, states }) {
  const ref = useRef()
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uGlow: { value: 0 },
      uDim: { value: 1 },
      uDark: { value: 1 },
      uC0: { value: new THREE.Color() },
      uC1: { value: new THREE.Color() },
      uC2: { value: new THREE.Color() },
      uC3: { value: new THREE.Color() },
    }),
    [],
  )

  useEffect(() => {
    PILLARS.forEach((p, i) => uniforms[`uC${i}`].value.set(p[dark ? 'dark' : 'light']))
    uniforms.uDark.value = dark ? 1 : 0
  }, [dark, uniforms])

  useFrame((state) => {
    const s = states.current
    uniforms.uTime.value = state.clock.elapsedTime
    uniforms.uGlow.value = s.glow
    uniforms.uDim.value = s.dim * THREE.MathUtils.smoothstep(sceneState.intro, 0.15, 0.9)
    const breathe = 1 + Math.sin(state.clock.elapsedTime * 0.8) * 0.015
    const size = (0.56 - s.spread * 0.08 + s.glow * 0.05) * s.core * breathe
    ref.current.scale.setScalar(size)
  })

  return (
    <mesh ref={ref}>
      <icosahedronGeometry args={[1, 24]} />
      <shaderMaterial
        vertexShader={coreVertex}
        fragmentShader={coreFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={dark ? THREE.AdditiveBlending : THREE.NormalBlending}
      />
    </mesh>
  )
}

/**
 * The woven core: four pillar threads around a glowing centre, with particles.
 * Reads `sceneState` every frame and eases toward the keyframe for the scroll position.
 */
export default function WovenCore({ dark, quality }) {
  const groupRef = useRef()
  const size = useThree((s) => s.size)
  const target = useMemo(() => ({}), [])
  const states = useRef({
    x: 0,
    y: 0,
    scale: 1,
    dolly: 0,
    core: 1,
    spread: 0,
    rotY: 0,
    dim: 1,
    glow: 0.35,
    scatter: 0,
    focus: -1,
    weights: [1, 1, 1, 1],
    px: 0,
    py: 0,
  })

  useFrame((state, delta) => {
    const s = states.current
    const dt = Math.min(delta, 0.05)
    sampleKeyframes(sceneState.progress, sceneState.portrait, target)
    for (const k of ['x', 'y', 'scale', 'dolly', 'core', 'spread', 'rotY', 'dim', 'glow', 'scatter']) {
      s[k] = damp(s[k], target[k], 3.2, dt)
    }
    s.focus = target.focus
    s.px = damp(s.px, sceneState.pointerX, 2.5, dt)
    s.py = damp(s.py, sceneState.pointerY, 2.5, dt)

    // Layout is measured at the resting camera, so flying in never moves the ball.
    const viewH = 2 * CAMERA_FAR * Math.tan(THREE.MathUtils.degToRad(FOV / 2))
    const viewW = viewH * (size.width / size.height)
    const base = Math.min(viewH * 0.3, viewW * 0.24)

    const g = groupRef.current
    g.position.set((s.x * viewW) / 2, (s.y * viewH) / 2, 0)
    g.scale.setScalar(base * s.scale * (0.85 + 0.15 * sceneState.intro))
    g.rotation.y = state.clock.elapsedTime * 0.06 + s.rotY + s.px * 0.3
    g.rotation.x = 0.18 + s.py * 0.18

    // Camera dolly: the hero flies in through the threads, between them and the core, and back out.
    // The inside stop is measured in ball radii, so it lands in the same place on any screen.
    const cam = state.camera
    const camZ = CAMERA_FAR + (base * s.scale * 0.9 - CAMERA_FAR) * s.dolly
    // Tall screens see less sideways, so the lens widens more on the way in.
    const fov = FOV + (size.width < size.height ? 40 : 25) * s.dolly
    if (Math.abs(cam.fov - fov) > 0.01) {
      cam.fov = fov
      cam.updateProjectionMatrix()
    }
    const near = camZ / CAMERA_FAR
    cam.position.set(s.px * 0.25 * near, -s.py * 0.15 * near, camZ)
    cam.lookAt(g.position.x * 0.35, g.position.y * 0.35, 0)
  })

  return (
    <group ref={groupRef}>
      <Core dark={dark} states={states} />
      {[0, 1, 2, 3].map((i) => (
        <Thread key={i} index={i} quality={quality} dark={dark} states={states} />
      ))}
    </group>
  )
}
