import { useRef } from 'react'
import { gsap, useGSAP } from './gsap'
import { prefersReducedMotion } from './useReducedMotion'

/**
 * Reveals content once, as it scrolls into view.
 * Use it on a group (a heading block, a grid) rather than on every card:
 * with `stagger`, the group's direct children (or `selector` matches) arrive in turn.
 * `immediate` plays it on load instead (for content that starts on screen, like a hero).
 */
export default function Reveal({
  as: Tag = 'div',
  children,
  className = '',
  y = 28,
  x = 0,
  scale = 1,
  delay = 0,
  duration = 0.9,
  stagger = 0,
  selector,
  start = 'top 85%',
  immediate = false,
  ...rest
}) {
  const ref = useRef(null)

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      const el = ref.current
      const targets = stagger ? (selector ? el.querySelectorAll(selector) : el.children) : el
      gsap.from(targets, {
        y,
        x,
        scale,
        autoAlpha: 0,
        duration,
        delay,
        stagger,
        ease: 'power3.out',
        clearProps: 'transform,opacity,visibility',
        scrollTrigger: immediate ? undefined : { trigger: el, start, once: true },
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
