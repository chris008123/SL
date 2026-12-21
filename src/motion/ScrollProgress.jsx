import { useRef } from 'react'
import { gsap, useGSAP } from './gsap'

/**
 * A thin bar under the header that fills as you read.
 * Pass `target` (a ref) to measure one element, such as an article; otherwise the whole page.
 * It is decorative: the scrollbar already tells assistive tech where you are.
 */
export default function ScrollProgress({ target, className = '' }) {
  const ref = useRef(null)

  useGSAP(
    () => {
      gsap.fromTo(
        ref.current,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: target?.current || document.documentElement,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.3,
          },
        },
      )
    },
    { dependencies: [target] },
  )

  return (
    <div aria-hidden="true" className={`fixed inset-x-0 top-0 z-[60] h-[3px] ${className}`}>
      <div ref={ref} className="h-full origin-left bg-gradient-to-r from-web via-ai to-security" />
    </div>
  )
}
