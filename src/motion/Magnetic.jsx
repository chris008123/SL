import { useRef } from 'react'
import { gsap, useGSAP } from './gsap'
import { hasFinePointer, prefersReducedMotion } from './useReducedMotion'

/**
 * Pulls its child gently toward the pointer, then springs back on leave.
 * Mouse and trackpad only; touch and reduced-motion visitors get a still button.
 */
export default function Magnetic({ children, strength = 0.3, className = 'inline-flex' }) {
  const ref = useRef(null)

  useGSAP(
    (context, contextSafe) => {
      if (!hasFinePointer() || prefersReducedMotion()) return undefined
      const el = ref.current
      const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' })
      const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' })

      const onMove = contextSafe((e) => {
        const r = el.getBoundingClientRect()
        xTo((e.clientX - (r.left + r.width / 2)) * strength)
        yTo((e.clientY - (r.top + r.height / 2)) * strength)
      })
      const onLeave = contextSafe(() => {
        gsap.to(el, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, 0.4)' })
      })

      el.addEventListener('pointermove', onMove)
      el.addEventListener('pointerleave', onLeave)
      return () => {
        el.removeEventListener('pointermove', onMove)
        el.removeEventListener('pointerleave', onLeave)
      }
    },
    { scope: ref },
  )

  return (
    <span ref={ref} className={className}>
      {children}
    </span>
  )
}
