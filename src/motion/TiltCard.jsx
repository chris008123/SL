import { useRef } from 'react'
import { gsap, useGSAP } from './gsap'
import { hasFinePointer, prefersReducedMotion } from './useReducedMotion'

/**
 * A surface that tilts toward the pointer in 3D, with a soft light that follows it.
 * Mouse and trackpad only. Children keep their own layout and focus order.
 */
export default function TiltCard({ as: Tag = 'div', children, className = '', max = 8, glare = true, ...rest }) {
  const ref = useRef(null)
  const lightRef = useRef(null)

  useGSAP(
    (context, contextSafe) => {
      if (!hasFinePointer() || prefersReducedMotion()) return undefined
      const el = ref.current
      gsap.set(el, { transformPerspective: 1000, transformStyle: 'preserve-3d' })
      const rx = gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3.out' })
      const ry = gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3.out' })

      const onMove = contextSafe((e) => {
        const r = el.getBoundingClientRect()
        const px = (e.clientX - r.left) / r.width
        const py = (e.clientY - r.top) / r.height
        ry((px - 0.5) * max * 2)
        rx(-(py - 0.5) * max * 2)
        if (lightRef.current) {
          lightRef.current.style.opacity = '1'
          lightRef.current.style.background = `radial-gradient(420px circle at ${px * 100}% ${py * 100}%, rgb(255 255 255 / 0.14), transparent 60%)`
        }
      })
      const onLeave = contextSafe(() => {
        rx(0)
        ry(0)
        if (lightRef.current) lightRef.current.style.opacity = '0'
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
    <Tag ref={ref} className={`relative will-change-transform ${className}`} {...rest}>
      {children}
      {glare && (
        <span
          ref={lightRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-500"
        />
      )}
    </Tag>
  )
}
