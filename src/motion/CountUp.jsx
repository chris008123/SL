import { useRef } from 'react'
import { gsap, useGSAP } from './gsap'
import { prefersReducedMotion } from './useReducedMotion'

const NUMBER = /^(\D*)(\d+(?:\.\d+)?)(.*)$/

/**
 * Counts a stat such as "50+" or "99.9%" up from zero when it scrolls into view.
 * Values without a leading number ("24/7") are shown as they are.
 * Screen readers always get the final value.
 */
export default function CountUp({ value, className = '', duration = 1.8 }) {
  const ref = useRef(null)
  const match = String(value).match(NUMBER)

  useGSAP(
    () => {
      if (!match || prefersReducedMotion()) return
      const [, prefix, num, suffix] = match
      const target = parseFloat(num)
      const decimals = (num.split('.')[1] || '').length
      const counter = { n: 0 }
      const el = ref.current
      el.textContent = `${prefix}${(0).toFixed(decimals)}${suffix}`
      gsap.to(counter, {
        n: target,
        duration,
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        onUpdate: () => {
          el.textContent = `${prefix}${counter.n.toFixed(decimals)}${suffix}`
        },
      })
    },
    { scope: ref, dependencies: [value] },
  )

  return (
    <span className={className}>
      <span ref={ref} aria-hidden="true" className="tabular-nums">
        {value}
      </span>
      <span className="sr-only">{value}</span>
    </span>
  )
}
