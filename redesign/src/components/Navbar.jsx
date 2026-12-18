import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, Sun, Moon, ChevronDown } from 'lucide-react'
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

const navLinks = [
  { name: 'Home', path: '/' },
  { name: 'About', path: '/about' },
  { name: 'Services', path: '/services', dropdown: pillars },
  { name: 'Products', path: '/products' },
  { name: 'Careers', path: '/careers' },
  { name: 'Blog', path: '/blog' },
  { name: 'Contact', path: '/contact' },
]

const ease = [0.16, 1, 0.3, 1]

function ThemeToggle({ className = '' }) {
  const { darkMode, toggleTheme } = useTheme()
  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`grid h-11 w-11 place-items-center rounded-full text-dark-700 transition-colors hover:bg-dark-900/5 dark:text-dark-200 dark:hover:bg-white/10 ${className}`}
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

function ServicesMenu({ link, isActive }) {
  const [open, setOpen] = useState(false)
  const wrapRef = useRef(null)
  const menuId = 'services-menu'

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        wrapRef.current?.querySelector('button')?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <div
      ref={wrapRef}
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onBlur={(e) => {
        if (!wrapRef.current.contains(e.relatedTarget)) setOpen(false)
      }}
    >
      <div className="flex items-center">
        <NavItem to={link.path} label={link.name} isActive={isActive} />
        <button
          type="button"
          aria-expanded={open}
          aria-controls={menuId}
          aria-label="Show services"
          onClick={() => setOpen((v) => !v)}
          className="-ml-2 grid h-11 w-8 place-items-center rounded-full text-dark-500 hover:text-dark-900 dark:text-dark-400 dark:hover:text-white"
        >
          <ChevronDown className={`h-4 w-4 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id={menuId}
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.25, ease }}
            className="absolute left-1/2 top-full w-[22rem] -translate-x-1/2 pt-3"
          >
            <ul className="glass-card p-2 shadow-lift">
              {link.dropdown.map((item) => (
                <li key={item.name}>
                  <Link
                    to={item.path}
                    className="group flex items-start gap-3 rounded-2xl px-4 py-3 transition-colors hover:bg-dark-900/5 dark:hover:bg-white/5"
                  >
                    <span className={`mt-2 h-2 w-2 shrink-0 rounded-full ${item.dot}`} aria-hidden="true" />
                    <span>
                      <span className="block font-medium text-dark-900 dark:text-white">{item.name}</span>
                      <span className="block text-sm text-subtle">{item.note}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function NavItem({ to, label, isActive }) {
  return (
    <NavLink
      to={to}
      end={to === '/'}
      aria-current={isActive ? 'page' : undefined}
      className={`relative flex h-11 items-center rounded-full px-4 text-[0.9375rem] font-medium transition-colors ${
        isActive ? 'text-dark-950 dark:text-white' : 'text-dark-600 hover:text-dark-950 dark:text-dark-300 dark:hover:text-white'
      }`}
    >
      {isActive && (
        <motion.span
          layoutId="nav-active"
          className="absolute inset-0 rounded-full bg-dark-900/[0.06] dark:bg-white/10"
          transition={{ type: 'spring', stiffness: 400, damping: 34 }}
        />
      )}
      <span className="relative">{label}</span>
    </NavLink>
  )
}

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const location = useLocation()
  const lenis = useLenis()

  // Floating pill once you leave the top; hide while scrolling down, return on the way up.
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

  // While the mobile menu is open: stop page scrolling, close on Escape.
  useEffect(() => {
    if (!isOpen) return undefined
    lenis?.stop()
    document.documentElement.style.overflow = 'hidden'
    const onKey = (e) => e.key === 'Escape' && setIsOpen(false)
    document.addEventListener('keydown', onKey)
    return () => {
      lenis?.start()
      document.documentElement.style.overflow = ''
      document.removeEventListener('keydown', onKey)
    }
  }, [isOpen, lenis])

  const isActive = (path) => (path === '/' ? location.pathname === '/' : location.pathname.startsWith(path))
  const showBar = !hidden || isOpen

  return (
    <>
    <header
      className={`fixed inset-x-0 top-0 z-50 flex justify-center px-3 transition-transform duration-500 ease-out ${
        showBar ? 'translate-y-0' : '-translate-y-[120%]'
      }`}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-dark-950"
      >
        Skip to content
      </a>

      <nav
        aria-label="Main"
        className={`flex w-full items-center justify-between transition-[max-width,margin,padding,background-color,box-shadow,border-radius] duration-500 ease-out ${
          scrolled && !isOpen
            ? 'mt-3 max-w-6xl rounded-full bg-white/75 py-1.5 pl-5 pr-2 shadow-lift ring-1 ring-dark-900/[0.06] backdrop-blur-xl dark:bg-dark-950/65 dark:ring-white/10'
            : 'mt-0 max-w-7xl rounded-none bg-transparent px-2 py-5 sm:px-5 lg:px-7'
        }`}
      >
        <Link to="/" className="flex h-11 items-center gap-3" aria-label="SL home">
          <img src="/favicon.svg" alt="" width="28" height="42" className="h-10 w-auto" />
          <span className="font-display text-xl font-semibold tracking-tight text-dark-950 dark:text-white">SL</span>
        </Link>

        <div className="hidden items-center lg:flex">
          {navLinks.map((link) =>
            link.dropdown ? (
              <ServicesMenu key={link.name} link={link} isActive={isActive(link.path)} />
            ) : (
              <NavItem key={link.name} to={link.path} label={link.name} isActive={isActive(link.path)} />
            ),
          )}
        </div>

        <div className="flex items-center gap-1">
          <ThemeToggle />
          <Button to="/contact" size="sm" className="hidden sm:inline-flex" magnetic>
            Start a project
          </Button>
          <button
            type="button"
            onClick={() => setIsOpen((v) => !v)}
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
            aria-label={isOpen ? 'Close menu' : 'Open menu'}
            className="grid h-11 w-11 place-items-center rounded-full text-dark-800 hover:bg-dark-900/5 dark:text-dark-100 dark:hover:bg-white/10 lg:hidden"
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </nav>

    </header>
      {/* Mobile menu: a full-screen sheet with large links */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.6, ease }}
            className="fixed inset-0 z-40 overflow-y-auto bg-[rgb(var(--surface))] px-6 pb-10 pt-28 lg:hidden"
          >
            <ul className="space-y-1">
              {navLinks.map((link, i) => (
                <motion.li
                  key={link.name}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.05, duration: 0.5, ease }}
                >
                  <Link
                    to={link.path}
                    aria-current={isActive(link.path) ? 'page' : undefined}
                    className={`block py-2 font-display text-4xl font-semibold tracking-tight ${
                      isActive(link.path) ? 'text-primary-700 dark:text-primary-300' : 'text-dark-950 dark:text-white'
                    }`}
                  >
                    {link.name}
                  </Link>
                  {link.dropdown && (
                    <ul className="mb-3 mt-1 grid gap-1 pl-1">
                      {link.dropdown.map((item) => (
                        <li key={item.name}>
                          <Link to={item.path} className="flex min-h-[44px] items-center gap-3 text-base text-muted">
                            <span className={`h-2 w-2 rounded-full ${item.dot}`} aria-hidden="true" />
                            {item.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </motion.li>
              ))}
            </ul>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mt-10"
            >
              <Button to="/contact" size="lg" className="w-full">
                Start a project
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
