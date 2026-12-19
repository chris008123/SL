import { useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import ParticleCore from './ParticleCore'

/**
 * The full-screen WebGL layer behind the Home page. Loaded lazily, so three.js
 * only downloads on Home and only on devices that get the 3D version.
 * It never takes pointer events; the page tracks the pointer itself.
 */
export default function CoreCanvas({ dark, quality, onReady }) {
  const [dpr, setDpr] = useState(quality.dpr[1])
  // Bloom is the most expensive part: it goes first when frames slow down.
  const [bloom, setBloom] = useState(quality.tier === 'full')
  const bloomOn = useRef(bloom) // read inside the monitor's callbacks, which may be stale

  return (
    <Canvas
      dpr={dpr}
      camera={{ position: [0, 0, 9], fov: 35, near: 0.1, far: 60 }}
      gl={{ antialias: quality.antialias, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0)
        onReady?.()
      }}
      style={{ pointerEvents: 'none' }}
      aria-hidden="true"
    >
      {/* Drop resolution if frames slow down; raise it again when there is headroom. */}
      <PerformanceMonitor
        flipflops={3}
        onDecline={() => {
          if (bloomOn.current) {
            bloomOn.current = false
            setBloom(false)
          } else setDpr((d) => Math.max(1, +(d - 0.25).toFixed(2)))
        }}
        onIncline={() => setDpr((d) => Math.min(quality.dpr[1], +(d + 0.25).toFixed(2)))}
        onFallback={() => {
          bloomOn.current = false
          setBloom(false)
          setDpr(1)
        }}
      />
      <ParticleCore dark={dark} quality={quality} />
      {/* Real glow on the brightest points. Dark theme on desktops only: on a light page glow washes out. */}
      {dark && bloom && (
        <EffectComposer multisampling={0} disableNormalPass>
          <Bloom mipmapBlur intensity={0.9} luminanceThreshold={0.18} luminanceSmoothing={0.35} radius={0.7} />
        </EffectComposer>
      )}
    </Canvas>
  )
}
