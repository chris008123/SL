import { useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import WovenCore from './WovenCore'

/**
 * The full-screen WebGL layer behind the Home page. Loaded lazily, so three.js
 * only downloads on Home and only on devices that get the 3D version.
 * It never takes pointer events; the page tracks the pointer itself.
 */
export default function CoreCanvas({ dark, quality, onReady }) {
  const [dpr, setDpr] = useState(quality.dpr[1])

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
        onDecline={() => setDpr((d) => Math.max(1, +(d - 0.25).toFixed(2)))}
        onIncline={() => setDpr((d) => Math.min(quality.dpr[1], +(d + 0.25).toFixed(2)))}
        onFallback={() => setDpr(1)}
      />
      <ambientLight intensity={dark ? 0.25 : 0.8} />
      <directionalLight position={[3, 4, 5]} intensity={dark ? 0.9 : 1.4} />
      <directionalLight position={[-4, -2, -3]} intensity={0.4} color="#e879f9" />
      <WovenCore dark={dark} quality={quality} />
    </Canvas>
  )
}
