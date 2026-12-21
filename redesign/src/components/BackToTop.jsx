import { useEffect, useState } from 'react'
import { ArrowUp } from 'lucide-react'
import { useLenis } from '../motion/SmoothScroll'

export default function BackToTop() {
  const [isVisible, setIsVisible] = useState(false)
  const lenis = useLenis()

  useEffect(() => {
    const onScroll = () => setIsVisible(window.scrollY > window.innerHeight * 1.5)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const scrollToTop = () => {
    if (lenis) lenis.scrollTo(0, { duration: 1.6 })
    else window.scrollTo({ top: 0, behavior: 'smooth' })
    document.getElementById('main')?.focus({ preventScroll: true })
  }

  // Always in the page; while hidden it is invisible, so it can't be tabbed to or read out.
  // visibility switches at the end of the fade-out and at the start of the fade-in.
  return (
    <button
      type="button"
      onClick={scrollToTop}
      className={`fixed bottom-6 right-6 z-40 grid h-12 w-12 place-items-center rounded-full bg-dark-950 text-white shadow-lift ring-1 ring-white/10 [transition:opacity_300ms_cubic-bezier(0.16,1,0.3,1),transform_300ms_cubic-bezier(0.16,1,0.3,1),visibility_300ms,background-color_150ms_cubic-bezier(0.4,0,0.2,1)] hover:bg-dark-800 dark:bg-white dark:text-dark-950 dark:hover:bg-dark-100 ${
        isVisible ? 'visible scale-100 opacity-100' : 'invisible scale-[0.6] opacity-0'
      }`}
      aria-label="Back to top"
    >
      <ArrowUp className="h-5 w-5" aria-hidden="true" />
    </button>
  )
}
