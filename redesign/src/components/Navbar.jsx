import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Sun, Moon } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useLenis } from '../motion/SmoothScroll'
import Button from './ui/Button'

// The four service pillars carry their colour everywhere they appear.
export const pillars = [
  { name: 'Web Development', path: '/services#web-dev', dot: 'bg-web', note: 'Sites, web apps and mobile apps' },
  { name: 'AI & Machine Learning', path: '/services#ai-ml', dot: 'bg-ai', note: 'Automation and smart features' },
  { name: 'Cloud Solutions', path: '/services#cloud', dot: 'bg-cloud', note: 'Hosting, DevOps and scale' },
  { name: 'Cybersecurity', path: '/services#security', dot: 'bg-security', note: 'Audits, testing and monitoring' },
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

const ease = [0.16, 1, 0.3, 1]

function ThemeToggle() {
  const { darkMode, toggleTheme } = useTheme()
  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="grid h-11 w-11 place-items-center rounded-full text-dark-700 transition-colors hover:bg-dark-900/5 dark:text-dark-200 dark:hover:bg-white/10"
      aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={darkMode ? 'sun' : 'moon'}
          initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
          animate={{ rotate: 0, opacity: 1, scale: 1 }}
          exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
          transition={{ duration: 0.3, ease }}
        >
          {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </motion.span>
      </AnimatePresence>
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
            solid ? 'bg-[rgb(var(--surface)/0.78)] shadow-[0_1px_0_rgb(var(--line)/0.08)] backdrop-blur-xl' : 'bg-transparent'
          }`}
        >
          <nav aria-label="Main" className="container-custom flex h-[4.5rem] items-center justify-between">
            <Link to="/" className="flex h-11 items-center gap-3" aria-label="SL home">
              <img src="/favicon.svg" alt="" width="28" height="42" className="h-9 w-auto" />
              <span className="font-display text-xl font-semibold tracking-tight text-dark-950 dark:text-white">SL</span>
            </Link>

            <div className="flex items-center gap-1 sm:gap-2">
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
                className="flex h-11 items-center gap-3 rounded-full px-4 text-[0.9375rem] font-medium text-dark-900 transition-colors hover:bg-dark-900/5 dark:text-white dark:hover:bg-white/10"
              >
                <span>{isOpen ? 'Close' : 'Menu'}</span>
                <MenuIcon open={isOpen} />
              </button>
            </div>
          </nav>
        </div>
      </header>

      {/* Full-screen menu, the same on every screen size */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="site-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.65, ease }}
            className="fixed inset-0 z-40 overflow-y-auto bg-[rgb(var(--surface))]"
          >
            <div className="container-custom grid min-h-full gap-14 pb-12 pt-28 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:gap-20 lg:pb-16">
              <nav aria-label="Pages">
                <ul>
                  {pages.map((page, i) => (
                    <motion.li
                      key={page.path}
                      initial={{ opacity: 0, y: 28 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.18 + i * 0.045, duration: 0.6, ease }}
                    >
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
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              </nav>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45, duration: 0.6, ease }}
                className="grid gap-12 sm:grid-cols-2 lg:grid-cols-1"
              >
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
                  <Button to="/contact" size="lg" className="mt-8 w-full sm:hidden">
                    Start a project
                  </Button>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
