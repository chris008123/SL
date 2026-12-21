import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { gsap, ScrollTrigger } from './gsap'
import useReducedMotion from './useReducedMotion'

const LenisContext = createContext(null)

/** The Lenis instance, or null when smooth scrolling is off (reduced motion). */
export const useLenis = () => useContext(LenisContext)

const HEADER_OFFSET = -96

/**
 * Smooth scrolling for the whole site, driven by GSAP's ticker so ScrollTrigger
 * and Lenis stay in step. Touch devices keep native scrolling.
 * Also owns route-change scrolling: top of page, or the #hash target.
 */
export default function SmoothScroll({ children }) {
  const reduced = useReducedMotion()
  const [lenis, setLenis] = useState(null)
  const { pathname, hash } = useLocation()
  const lastPath = useRef(null)

  // Pinned, scroll-driven sections only make sense from the top, so a reload starts there
  // instead of the browser restoring a spot in the middle of a pin.
  useEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual'
  }, [])

  useEffect(() => {
    if (reduced) return undefined

    const instance = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      autoRaf: false,
    })
    instance.on('scroll', ScrollTrigger.update)

    const tick = (time) => instance.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    setLenis(instance)

    return () => {
      gsap.ticker.remove(tick)
      instance.destroy()
      setLenis(null)
    }
  }, [reduced])

  // Route change: jump to the top, or to the element named in the hash.
  useEffect(() => {
    const scrollTo = (target, immediate) => {
      if (lenis) lenis.scrollTo(target, { immediate, offset: typeof target === 'number' ? 0 : HEADER_OFFSET, force: true })
      else if (typeof target === 'number') window.scrollTo(0, target)
      else {
        const top = target.getBoundingClientRect().top + window.scrollY + HEADER_OFFSET
        window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' })
      }
    }

    // A new page starts at the top; a link to a spot on the same page scrolls straight there.
    const samePage = lastPath.current === pathname
    lastPath.current = pathname
    if (!samePage) scrollTo(0, true)

    let frame
    if (hash) {
      // Wait two frames so the new page has rendered before measuring.
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          const el = document.getElementById(decodeURIComponent(hash.slice(1)))
          if (el) scrollTo(el, false)
        })
      })
    }

    // New page, new layout: recalculate every trigger once it has painted.
    const refresh = setTimeout(() => ScrollTrigger.refresh(), 120)
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(refresh)
    }
  }, [pathname, hash, lenis, reduced])

  // Images and fonts change the page height after first paint; keep triggers accurate.
  useEffect(() => {
    let timer
    const ro = new ResizeObserver(() => {
      clearTimeout(timer)
      timer = setTimeout(() => ScrollTrigger.refresh(), 200)
    })
    ro.observe(document.body)
    return () => {
      clearTimeout(timer)
      ro.disconnect()
    }
  }, [])

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>
}
