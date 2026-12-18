function hasWebGL() {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'))
  } catch {
    return false
  }
}

/**
 * Picks how much 3D this device should get.
 * - full: desktops and strong laptops
 * - lite: phones, tablets and modest machines (fewer particles, lower resolution)
 * - static: no WebGL, data saver on, or very weak hardware (a still illustration instead)
 */
export function detectQuality() {
  if (typeof window === 'undefined' || !hasWebGL()) return { tier: 'static' }

  const nav = navigator
  const saveData = nav.connection?.saveData === true
  const cores = nav.hardwareConcurrency || 4
  const memory = nav.deviceMemory || 4
  const coarse = window.matchMedia('(pointer: coarse)').matches
  const small = Math.min(window.screen.width, window.screen.height) < 768

  if (saveData || cores <= 2 || memory <= 2) return { tier: 'static' }
  if (coarse || small || cores <= 4 || memory <= 4) {
    return { tier: 'lite', particles: 150, pointSize: 3.4, dpr: [1, 1.5], antialias: false }
  }
  return { tier: 'full', particles: 420, pointSize: 3, dpr: [1, 1.75], antialias: true }
}
