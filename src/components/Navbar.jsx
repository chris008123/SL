import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import gsap from 'gsap'
import { Sun, Moon } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useLenis } from '../motion/SmoothScroll'
import { prefersReducedMotion } from '../motion/useReducedMotion'
import Button from './ui/Button'

// The five service pillars carry their colour everywhere they appear.
export const pillars = [
  { name: 'Web Development', path: '/services#web-dev', dot: 'bg-web', note: 'Sites, web apps and mobile apps' },
  { name: 'AI & Machine Learning', path: '/services#ai-ml', dot: 'bg-ai', note: 'Automation and smart features' },
  { name: 'Cloud Solutions', path: '/services#cloud', dot: 'bg-cloud', note: 'Hosting, DevOps and scale' },
  { name: 'Cybersecurity', path: '/services#security', dot: 'bg-security', note: 'Audits, testing and monitoring' },
  { name: 'Hardware & Embedded Systems', path: '/services#hardware', dot: 'bg-hardware', note: 'Devices, robotics and firmware' },
]

const pages = [
  { name: 'Home', path: '/' },
  { name: 'About', path: '/about' },
  { name: 'Services', path: '/services' },
  { name: 'Work', path: '/products' },
  { name: 'Careers', path: '/careers' },
  { name: 'Blog', path: '/blog' },
  { name: 'Contact', path: '/contact' },
]

// The site's ease-out, cubic-bezier(0.16, 1, 0.3, 1), is GSAP's expo.out.
const EASE = 'expo.out'
const MENU_OPEN = 'inset(0 0 0% 0)'
const MENU_CLOSED = 'inset(0 0 100% 0)'

function ThemeToggle() {
  const { darkMode, toggleTheme } = useTheme()
  // The icon trails the theme by one short turn: the old icon spins out, then the new one spins in.
  const [iconDark, setIconDark] = useState(darkMode)
  const iconRef = useRef(null)

  useEffect(() => {
    const el = iconRef.current
    const duration = prefersReducedMotion() ? 0 : 0.3
    if (iconDark === darkMode) {
      // Settled, or switched back mid-turn: show the icon fully (nothing moves if it already is).
      const tween = gsap.to(el, { rotate: 0, opacity: 1, scale: 1, duration, ease: EASE, overwrite: true })
      return () => tween.kill()
    }
    const tween = gsap.to(el, {
      rotate: 90,
      opacity: 0,
      scale: 0.6,
      duration,
      ease: EASE,
      overwrite: true,
      onComplete: () => {
        gsap.set(el, { rotate: -90 })
        setIconDark(darkMode)
      },
    })
    return () => tween.kill()
  }, [darkMode, iconDark])

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="grid h-11 w-11 place-items-center rounded-full text-dark-700 transition-colors hover:bg-dark-900/5 dark:text-dark-200 dark:hover:bg-white/10"
      aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      <span ref={iconRef}>{iconDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}</span>
    </button>
  )
}

// Two bars that cross into an X when the menu is open.
function MenuIcon({ open }) {
  return (
    <span className="relative block h-3 w-5" aria-hidden="true">
      <span
        className={`absolute left-0 h-[2px] w-5 rounded-full bg-current transition-transform duration-300 ${
          open ? 'top-[5px] rotate-45' : 'top-0'
        }`}
      />
      <span
        className={`absolute left-0 h-[2px] w-5 rounded-full bg-current transition-transform duration-300 ${
          open ? 'top-[5px] -rotate-45' : 'top-[10px]'
        }`}
      />
    </span>
  )
}

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const location = useLocation()
  const lenis = useLenis()
  const toggleRef = useRef(null)
  const firstLinkRef = useRef(null)
  const menuRef = useRef(null)
  // The menu stays in the page while it plays its closing animation.
  const [menuMounted, setMenuMounted] = useState(false)
  const showMenu = isOpen || menuMounted

  useEffect(() => {
    if (isOpen) setMenuMounted(true)
  }, [isOpen])

  // Menu motion: the panel wipes down, then the links rise in one after another; closing wipes it back up.
  // Runs before paint, so a fresh menu never flashes fully drawn. Reduced motion: no animation.
  useLayoutEffect(() => {
    const panel = menuRef.current
    if (!panel) return
    const reduce = prefersReducedMotion()
    const time = (s) => (reduce ? 0 : s)
    const risers = panel.querySelectorAll('[data-menu-rise]')

    if (!isOpen) {
      gsap.to(panel, {
        clipPath: MENU_CLOSED,
        duration: time(0.65),
        ease: EASE,
        overwrite: true,
        onComplete: () => setMenuMounted(false),
      })
      return
    }
    if (panel.dataset.revealed) {
      // Opened again while it was still closing: carry on from where it is.
      gsap.to(panel, { clipPath: MENU_OPEN, duration: time(0.65), ease: EASE, overwrite: true })
      gsap.to(risers, { opacity: 1, y: 0, duration: time(0.6), ease: EASE, overwrite: true })
      return
    }
    panel.dataset.revealed = 'true'
    const tl = gsap.timeline({ defaults: { ease: EASE } })
    tl.fromTo(panel, { clipPath: MENU_CLOSED }, { clipPath: MENU_OPEN, duration: time(0.65) }, 0)
    risers.forEach((el) => {
      tl.from(el, { opacity: 0, y: Number(el.dataset.menuRise), duration: time(0.6) }, time(Number(el.dataset.menuDelay)))
    })
  }, [isOpen])

  // A soft bar once you leave the top; hide while scrolling down, return on the way up.
  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 24)
      // Tiny moves keep the previous state, so the bar does not flicker.
      setHidden((prev) => (y > 640 && y > last + 4 ? true : y < last - 4 || y <= 640 ? false : prev))
      last = y
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close the menu on navigation.
  useEffect(() => setIsOpen(false), [location.pathname, location.hash])

  // Wide screens show the pages in the bar and have no Menu button, so close the menu if the window grows.
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 1024px)')
    const onChange = (e) => e.matches && setIsOpen(false)
    wide.addEventListener('change', onChange)
    return () => wide.removeEventListener('change', onChange)
  }, [])

  // While the menu is open: the page behind can't scroll or take focus, and Escape closes it.
  useEffect(() => {
    if (!isOpen) return undefined
    const behind = [document.getElementById('main'), document.querySelector('footer')].filter(Boolean)
    lenis?.stop()
    document.documentElement.style.overflow = 'hidden'
    behind.forEach((el) => el.setAttribute('inert', ''))
    const focusTimer = setTimeout(() => firstLinkRef.current?.focus(), 350)
    const onKey = (e) => e.key === 'Escape' && setIsOpen(false)
    document.addEventListener('keydown', onKey)
    const toggle = toggleRef.current
    return () => {
      clearTimeout(focusTimer)
      lenis?.start()
      document.documentElement.style.overflow = ''
      behind.forEach((el) => el.removeAttribute('inert'))
      document.removeEventListener('keydown', onKey)
      toggle?.focus()
    }
  }, [isOpen, lenis])

  const isActive = (path) => (path === '/' ? location.pathname === '/' : location.pathname.startsWith(path))
  const showBar = !hidden || isOpen
  const solid = scrolled && !isOpen

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-transform duration-500 ease-out ${
          showBar ? 'translate-y-0' : '-translate-y-full'
        }`}
      >
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-dark-950"
        >
          Skip to content
        </a>

        <div
          className={`transition-[background-color,box-shadow] duration-500 ${
            isOpen
              ? // Over the open menu the bar is solid, so menu text scrolling under it never shows through the logo or Close.
                'bg-[rgb(var(--surface))]'
              : solid
              ? 'bg-[rgb(var(--surface)/0.78)] shadow-[0_1px_0_rgb(var(--line)/0.08)] backdrop-blur-xl'
              : // At the top of a page a soft fade keeps the bar readable over busy heroes (the 3D core).
                'bg-gradient-to-b from-[rgb(var(--surface)/0.72)] to-transparent'
          }`}
        >
          <nav aria-label="Main" className="container-custom flex h-[4.5rem] items-center justify-between gap-6 lg:grid lg:grid-cols-[1fr_auto_1fr]">
            <Link to="/" className="flex h-11 shrink-0 items-center gap-3" aria-label="SL home">
              {/* The traced logo has dark navy shading that sinks into the dark theme; lift it a little there. */}
              <img src="/favicon.svg" alt="" width="28" height="42" className="h-9 w-auto dark:brightness-125" />
              <span className="font-display text-xl font-semibold tracking-tight text-dark-950 dark:text-white">SL</span>
            </Link>

            {/* Wide screens: every page in view, the current one marked by a pill as well as colour */}
            <ul className="hidden items-center gap-1 lg:flex">
              {pages.slice(1).map((page) => {
                const active = isActive(page.path)
                return (
                  <li key={page.path}>
                    <Link
                      to={page.path}
                      aria-current={active ? 'page' : undefined}
                      className={`flex h-11 items-center rounded-full px-4 text-[0.9375rem] font-medium transition-colors ${
                        active
                          ? 'bg-dark-900/[0.07] text-dark-950 dark:bg-white/[0.12] dark:text-white'
                          : 'text-dark-700 hover:bg-dark-900/5 hover:text-dark-950 dark:text-dark-200 dark:hover:bg-white/10 dark:hover:text-white'
                      }`}
                    >
                      {page.name}
                    </Link>
                  </li>
                )
              })}
            </ul>

            <div className="flex shrink-0 items-center gap-1 justify-self-end sm:gap-2">
              <ThemeToggle />
              <Button to="/contact" size="sm" className="hidden sm:inline-flex" magnetic>
                Start a project
              </Button>
              <button
                ref={toggleRef}
                type="button"
                onClick={() => setIsOpen((v) => !v)}
                aria-expanded={isOpen}
                aria-controls="site-menu"
                className="flex h-11 items-center gap-3 rounded-full px-4 text-[0.9375rem] font-medium text-dark-900 transition-colors hover:bg-dark-900/5 dark:text-white dark:hover:bg-white/10 lg:hidden"
              >
                <span>{isOpen ? 'Close' : 'Menu'}</span>
                <MenuIcon open={isOpen} />
              </button>
            </div>
          </nav>
        </div>
      </header>

      {/* Full-screen menu, the same on every screen size */}
      {showMenu && (
        <div
          ref={menuRef}
          id="site-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-0 z-40 overflow-y-auto bg-[rgb(var(--surface))]"
        >
          <div className="container-custom grid min-h-full gap-14 pb-12 pt-28 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:gap-20 lg:pb-16">
            <nav aria-label="Pages">
              <ul>
                {pages.map((page, i) => (
                  <li key={page.path} data-menu-rise="28" data-menu-delay={0.18 + i * 0.045}>
                    <Link
                      ref={i === 0 ? firstLinkRef : undefined}
                      to={page.path}
                      aria-current={isActive(page.path) ? 'page' : undefined}
                      className={`group inline-flex items-baseline gap-4 py-1 font-display text-[clamp(2.4rem,6.5vw,5.5rem)] font-semibold leading-[1.02] tracking-[-0.04em] transition-colors ${
                        isActive(page.path)
                          ? 'text-primary-700 dark:text-primary-400'
                          : 'text-dark-950 hover:text-primary-700 dark:text-white dark:hover:text-primary-400'
                      }`}
                    >
                      {page.name}
                      {/* The current page gets a dot, so it is not marked by colour alone */}
                      {isActive(page.path) && (
                        <span className="h-[0.16em] w-[0.16em] shrink-0 self-center rounded-full bg-current" aria-hidden="true" />
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
              {/* Phones have no room for this in the bar; keep it in reach, right under the pages */}
              <div data-menu-rise="16" data-menu-delay={0.18 + pages.length * 0.045} className="mt-8 sm:hidden">
                <Button to="/contact" size="lg" className="w-full">
                  Start a project
                </Button>
              </div>
            </nav>

            <div data-menu-rise="16" data-menu-delay="0.45" className="grid gap-12 sm:grid-cols-2 lg:grid-cols-1">
              <div>
                <h2 className="font-sans text-sm font-semibold text-dark-950 dark:text-white">Services</h2>
                <ul className="mt-4 grid gap-1">
                  {pillars.map((item) => (
                    <li key={item.name}>
                      <Link
                        to={item.path}
                        className="group flex min-h-[44px] items-start gap-3 py-1.5 text-dark-700 transition-colors hover:text-dark-950 dark:text-dark-200 dark:hover:text-white"
                      >
                        <span className={`mt-2 h-2 w-2 shrink-0 rounded-full ${item.dot}`} aria-hidden="true" />
                        <span>
                          <span className="block font-medium">{item.name}</span>
                          <span className="block text-sm text-subtle">{item.note}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h2 className="font-sans text-sm font-semibold text-dark-950 dark:text-white">Talk to us</h2>
                <ul className="mt-4 grid gap-2 text-dark-700 dark:text-dark-200">
                  <li>
                    <a href="mailto:techsl9181@gmail.com" className="link inline-flex min-h-[44px] items-center">
                      techsl9181@gmail.com
                    </a>
                  </li>
                  <li>
                    <a href="tel:+233534555395" className="inline-flex min-h-[44px] items-center hover:text-dark-950 dark:hover:text-white">
                      +233 53 455 5395
                    </a>
                  </li>
                  <li className="text-muted">Unity Hall Street, Kumasi, Ghana</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
