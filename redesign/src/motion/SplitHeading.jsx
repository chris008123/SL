import { useRef } from 'react'
import { gsap, SplitText, useGSAP } from './gsap'
import { prefersReducedMotion } from './useReducedMotion'

/**
 * A heading whose lines rise out of a mask when it scrolls into view
 * (or straight away with `immediate`, for page heroes).
 * On headings SplitText keeps the full text in aria-label, so screen readers hear one heading.
 * aria-label is not allowed on other tags (a <p>, say); whole-line splits read fine there as-is.
 */
export default function SplitHeading({
  as: Tag = 'h2',
  children,
  className = '',
  delay = 0,
  stagger = 0.09,
  immediate = false,
  start = 'top 88%',
  ...rest
}) {
  const ref = useRef(null)

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      SplitText.create(ref.current, {
        type: 'lines',
        mask: 'lines',
        linesClass: 'split-line',
        autoSplit: true,
        aria: /^h[1-6]$/.test(Tag) ? 'auto' : 'none',
        onSplit(self) {
          return gsap.from(self.lines, {
            // Far enough down to clear the extra room in .split-line-mask (index.css).
            yPercent: 140,
            duration: 1.1,
            ease: 'expo.out',
            stagger,
            delay,
            scrollTrigger: immediate ? undefined : { trigger: ref.current, start, once: true },
          })
        },
      })
    },
    { scope: ref },
  )

  return (
    <Tag ref={ref} className={className} {...rest}>
      {children}
    </Tag>
  )
}
