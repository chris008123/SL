import { useRef } from 'react'
import { gsap, useGSAP } from './gsap'
import { prefersReducedMotion } from './useReducedMotion'

/**
 * Moves its content against the scroll while it crosses the viewport.
 * `speed` 0.2 shifts it 20% of the viewport height over the whole crossing;
 * negative values move it the other way. `scale` adds a slow zoom (1 = none).
 */
export default function Parallax({ as: Tag = 'div', speed = 0.15, scale = 1, children, className = '', ...rest }) {
  const ref = useRef(null)

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      const travel = () => window.innerHeight * speed
      gsap.fromTo(
        ref.current,
        { y: () => travel() / 2, scale },
        {
          y: () => -travel() / 2,
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: ref.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
            invalidateOnRefresh: true,
          },
        },
      )
    },
    { scope: ref },
  )

  return (
    <Tag ref={ref} className={className} {...rest}>
      {children}
    </Tag>
  )
}
