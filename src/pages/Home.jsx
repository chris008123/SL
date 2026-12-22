import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { gsap, ScrollTrigger, useGSAP } from '../motion/gsap'
import useReducedMotion from '../motion/useReducedMotion'
import { useLenis } from '../motion/SmoothScroll'
import Button from '../components/ui/Button'
import { sceneState, CHAPTERS } from '../three/sceneState'
import { detectQuality } from '../three/quality'
import CoreFallback from '../three/CoreFallback'
import AnimatedGradient from '../components/ui/AnimatedGradient'
import { featuredProject, showcaseProjects } from '../data/projects'
import { contact } from '../data/contact'
import { steps } from '../data/process'

const CoreCanvas = lazy(() => import('../three/CoreCanvas'))

// ── Content ──────────────────────────────────────────────────────────
// Facts come from the current site (Services, About and Contact pages), reworded plainly.

const pillarServices = [
  {
    key: 'web',
    id: 'web-dev',
    short: 'Web & mobile',
    title: 'Websites and mobile apps',
    more: 'More about web and mobile development',
    description: 'Websites, web apps and phone apps for Android and iPhone, built with React, Next.js and React Native.',
    features: ['React and Next.js', 'React Native', 'Progressive web apps', 'API integration'],
    dot: 'bg-web',
    ink: 'text-web-ink dark:text-web-glow',
  },
  {
    key: 'ai',
    id: 'ai-ml',
    short: 'AI',
    title: 'AI and machine learning',
    more: 'More about AI and machine learning',
    description: 'Software that reads text, recognises what is in pictures and forecasts from your data, to take routine work off your team.',
    features: ['Neural networks', 'Natural language processing', 'Computer vision', 'Predictive analytics'],
    dot: 'bg-ai',
    ink: 'text-ai-ink dark:text-ai-glow',
  },
  {
    key: 'cloud',
    id: 'cloud',
    short: 'Cloud',
    title: 'Cloud hosting',
    more: 'More about cloud solutions',
    description: 'Hosting on AWS and Azure that grows with your business, with automatic testing and deployment so updates go out safely.',
    features: ['AWS and Azure', 'Serverless architecture', 'DevOps and CI/CD', 'Containers'],
    dot: 'bg-cloud',
    ink: 'text-cloud-ink dark:text-cloud-glow',
  },
  {
    key: 'security',
    id: 'security',
    short: 'Security',
    title: 'Cybersecurity',
    more: 'More about cybersecurity',
    description: 'We test your systems the way an attacker would, check them against the rules you must meet, and watch for trouble after launch.',
    features: ['Penetration testing', 'Compliance audits', 'Security monitoring', 'Incident response'],
    dot: 'bg-security',
    ink: 'text-security-ink dark:text-security-glow',
  },
  {
    key: 'hardware',
    id: 'hardware',
    short: 'Hardware',
    title: 'Hardware and embedded systems',
    more: 'More about hardware',
    description: 'Devices that sense and move, like our joystick-controlled robot arm, with the wiring, the 3D model and the code inside them.',
    features: ['Microcontroller programming', 'Robotics', 'Circuit design', 'Working prototypes'],
    dot: 'bg-hardware',
    ink: 'text-hardware-ink dark:text-hardware-glow',
  },
]

const howWeWork = [
  { title: 'Widely used tools', desc: 'We build with frameworks such as React, Next.js and React Native.' },
  { title: 'Regular demos', desc: 'You see working software at each check-in and can change direction while it takes shape.' },
  { title: 'Room to grow', desc: 'We plan each system so it can take on more users later without starting over.' },
  { title: 'Support at any hour', desc: 'Our support team is available 24/7, and the systems we host have a 99.9% uptime SLA.' },
  { title: 'Security from the start', desc: 'Security checks are part of every build, from the first line of code.' },
]

// Chosen by the company (2026-12-20: Restaurant in place of E-commerce; 2026-12-21: Richie's Bank in place of Miuzicly; 2026-12-22: ResQ in place of Restaurant); the Work page lists everything.
const homeWork = ['richies-bank', 'tutorly', 'rabi', 'uni-cam', 'resq']
const workItems = [featuredProject, ...homeWork.map((id) => showcaseProjects.find((p) => p.id === id)).filter(Boolean)]

// On phones the 3D sits behind the text, so text blocks get a soft backing there.
const PHONE_PANEL = 'max-lg:rounded-3xl max-lg:bg-[rgb(var(--surface)/0.74)] max-lg:p-6 max-lg:backdrop-blur-sm'
const listFormat = new Intl.ListFormat('en-GB', { type: 'conjunction' })

// Background behind the 3D: slow swirls of the brand's sky and fuchsia over the page colour.
// Kept dark (or pale) enough that text and the four service colours stay clear on top.
const GRADIENT_BASE = {
  preset: 'custom',
  rotation: 0,
  proportion: 38,
  scale: 0.6,
  speed: 14,
  distortion: 5,
  swirl: 55,
  swirlIterations: 6,
  softness: 100,
  offset: -168,
  shape: 'Checks',
  shapeSize: 26,
}
const GRADIENT_DARK = { ...GRADIENT_BASE, color1: '#020617', color2: '#0b3654', color3: '#4a0d4f' }
const GRADIENT_LIGHT = { ...GRADIENT_BASE, color1: '#f8fafc', color2: '#dcefff', color3: '#f8e3fc' }

// Real, live projects named on the first screen, so the hero shows work and not only a mood.
const liveWork = ["Richie's Bank",'Tutorly', 'Rabi Reigns']
  .map((name) => showcaseProjects.find((p) => p.name === name))
  .filter((p) => p && p.liveUrl && p.liveUrl !== '#')

// The two halves part as you scroll into the core.
const heroLines = ['We build the software', 'your business runs on.']

// ── Pieces ───────────────────────────────────────────────────────────

function WorkCard({ project }) {
  const live = project.liveUrl && project.liveUrl !== '#'
  return (
    // On wide screens the card also follows the screen height, so the pinned Work section fits on short laptops.
    <article className="w-[82vw] shrink-0 snap-start sm:w-[58vw] lg:w-[min(38rem,42vw,calc((100svh_-_29rem)_*_1.6))]">
      <div className="aspect-[16/10] overflow-hidden rounded-[1.75rem] bg-dark-100 ring-1 ring-dark-900/10 dark:bg-dark-900 dark:ring-white/10">
        <img
          data-work-img
          src={project.image}
          alt={`${project.name} screens`}
          loading="lazy"
          decoding="async"
          className="h-full w-full scale-[1.18] object-cover"
        />
      </div>
      <div className="mt-6 flex items-baseline justify-between gap-4">
        <h3 className="font-display text-3xl font-semibold tracking-[-0.03em] text-dark-950 dark:text-white md:text-4xl">
          {project.name}
        </h3>
        <p className="shrink-0 text-sm text-subtle">{project.category}</p>
      </div>
      <p className="mt-3 line-clamp-2 max-w-xl text-muted">{project.description}</p>
      {/* Short laptop screens drop this line so the pinned section fits; the Work page still lists it */}
      <p className="mt-2 text-sm text-subtle lg:[@media(max-height:800px)]:hidden">Built with {listFormat.format(project.tech)}</p>
      {live ? (
        <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="link mt-3 inline-flex min-h-[44px] items-center gap-1.5">
          Visit {project.name}
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      ) : project.category === 'Mobile App' ? (
        <p className="mt-3 flex min-h-[44px] items-center text-sm text-subtle">App store listing coming soon</p>
      ) : null}
    </article>
  )
}

// Four of the services in their colours, so the words match what you see in 3D.
function HeroStatement({ className = '', ...rest }) {
  return (
    <div className={className} {...rest}>
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 -z-10 h-[150%] w-[min(60rem,110vw)] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(closest-side,rgb(var(--surface)/0.8),rgb(var(--surface)/0))]"
      />
      <p className="font-display text-[clamp(2.1rem,5.4vw,5rem)] font-semibold leading-[1.02] tracking-[-0.04em] text-dark-950 dark:text-white">
        <span className="text-web-ink dark:text-web-glow">Web</span>,{' '}
        <span className="text-ai-ink dark:text-ai-glow">AI</span>,{' '}
        <span className="text-cloud-ink dark:text-cloud-glow">cloud</span> and{' '}
        <span className="text-security-ink dark:text-security-glow">security</span>.
      </p>
      <p className="mx-auto mt-5 max-w-lg text-lead text-muted">
        The same team works on all four, so the people who build your app also host it and keep it secure.
      </p>
    </div>
  )
}

// ── Page ─────────────────────────────────────────────────────────────

export default function Home() {
  const { darkMode } = useTheme()
  const reduced = useReducedMotion()
  const lenis = useLenis()
  const [quality] = useState(detectQuality)
  const use3D = !reduced && quality.tier !== 'static'
  const [ready, setReady] = useState(false)
  const [activePillar, setActivePillar] = useState(0)

  const rootRef = useRef(null)
  const canvasWrapRef = useRef(null)
  const servicesTrigger = useRef(null)
  const activeRef = useRef(0)

  // Keep the scene in step with the theme, the screen shape and the pointer.
  useEffect(() => {
    sceneState.dark = darkMode
  }, [darkMode])

  useEffect(() => {
    const onResize = () => {
      sceneState.portrait = window.innerWidth < 1024 || window.innerHeight > window.innerWidth
    }
    const onPointer = (e) => {
      sceneState.pointerX = (e.clientX / window.innerWidth) * 2 - 1
      sceneState.pointerY = (e.clientY / window.innerHeight) * 2 - 1
    }
    onResize()
    window.addEventListener('resize', onResize)
    window.addEventListener('pointermove', onPointer, { passive: true })
    return () => {
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onPointer)
      Object.assign(sceneState, { progress: 0, focus: -1, intro: 0, pointerX: 0, pointerY: 0 })
    }
  }, [])

  // The one orchestrated moment: once the canvas exists, the particles gather into the orb.
  useEffect(() => {
    if (!ready) return undefined
    sceneState.intro = 0
    const tween = gsap.to(sceneState, { intro: 1, duration: 2.8, ease: 'power2.inOut', delay: 0.1 })
    return () => tween.kill()
  }, [ready])

  useGSAP(
    () => {
      const root = rootRef.current
      const q = (sel) => root.querySelector(sel)
      const qa = (sel) => gsap.utils.toArray(root.querySelectorAll(sel))
      const mm = gsap.matchMedia()

      // Hero, any screen size. Kept apart from the breakpoint block below so a resize never replays the entrance.
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // The entrance clock starts on the first frame the browser draws, not when this setup runs. This setup and the
        // page's first layout are one long moment (about half a second on a phone); a clock started here ran through it,
        // so the headline first showed already part-way up and the text arrived with it instead of after it.
        const entrance = gsap
          .timeline({ paused: true })
          .from(qa('[data-hero-line-inner]'), { yPercent: 140, duration: 1.2, ease: 'expo.out', stagger: 0.12 }, 0.15)
          // The headline has mostly landed 0.3 s in (expo.out), so the text below follows then (it used to wait 0.62 s):
          // the hero reads as one movement and its text, the page's main content, shows sooner.
          .from(qa('[data-hero-intro]'), { y: 24, autoAlpha: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1 }, 0.45)
        const startEntrance = requestAnimationFrame(() => entrance.play())

        // Pinned for two screens of scrolling. Timeline units: 1 = a tenth of a screen.
        // The 3D follows the same scroll through sceneState (fly-in ≈ 7–11, inside ≈ 11–15, pull back ≈ 15–21).
        const statement = q('[data-hero-statement]')
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: q('[data-pin="hero"]'),
            start: 'top top',
            end: () => `+=${window.innerHeight * 2}`,
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        })
        tl.to(q('[data-hero-sub]'), { autoAlpha: 0, y: 40, duration: 3 }, 0.5)
          .to(q('[data-hero-line="0"]'), { xPercent: -42, yPercent: -40, scale: 1.3, opacity: 0, duration: 7, ease: 'power1.in' }, 1)
          .to(q('[data-hero-line="1"]'), { xPercent: 42, yPercent: 40, scale: 1.3, opacity: 0, duration: 7, ease: 'power1.in' }, 1)
        if (statement) {
          // Opacity only (not visibility), so screen readers can still reach the text.
          tl.fromTo(statement, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 2.5, ease: 'power2.out' }, 9.5).to(
            statement,
            { opacity: 0, y: -30, duration: 2.5, ease: 'power2.in' },
            15,
          )
        }
        tl.set({}, {}, 20)
        return () => cancelAnimationFrame(startEntrance)
      })

      mm.add(
        {
          desktop: '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
          mobile: '(max-width: 1023px) and (prefers-reduced-motion: no-preference)',
        },
        (ctx) => {
          const { desktop } = ctx.conditions

          const panels = qa('[data-pillar-panel]')

          if (desktop) {
            // Services: pin the section and step through the services, one screen of scrolling each.
            const last = panels.length - 1
            gsap.set(q('[data-panels]'), { display: 'grid' })
            gsap.set(panels, { gridArea: '1 / 1' })
            gsap.set(q('[data-pillar-tabs]'), { display: 'flex' })
            const tl = gsap.timeline({
              defaults: { duration: 0.4, ease: 'power2.inOut' },
              scrollTrigger: {
                trigger: q('[data-pin="services"]'),
                start: 'top top',
                end: () => `+=${window.innerHeight * last}`,
                pin: true,
                scrub: 0.6,
                invalidateOnRefresh: true,
                onUpdate: (self) => {
                  sceneState.focus = self.progress * last + 0.5
                  const idx = Math.min(last, Math.round(self.progress * last))
                  if (idx !== activeRef.current) {
                    activeRef.current = idx
                    setActivePillar(idx)
                  }
                },
              },
            })
            for (let k = 1; k <= last; k++) {
              tl.to(panels[k - 1], { autoAlpha: 0, y: -40 }, k - 0.7).fromTo(
                panels[k],
                { autoAlpha: 0, y: 40 },
                { autoAlpha: 1, y: 0 },
                k - 0.5,
              )
            }
            tl.set({}, {}, last)
            servicesTrigger.current = tl.scrollTrigger

            // Work: pin and slide the projects sideways; images drift inside their frames.
            const track = q('[data-work-track]')
            const distance = () => Math.max(0, track.offsetWidth - window.innerWidth)
            const slide = gsap.to(track, {
              x: () => -distance(),
              ease: 'none',
              scrollTrigger: {
                trigger: q('[data-pin="work"]'),
                start: 'top top',
                end: () => `+=${distance()}`,
                pin: true,
                scrub: 0.8,
                invalidateOnRefresh: true,
              },
            })
            qa('[data-work-img]').forEach((img) => {
              gsap.fromTo(
                img,
                { xPercent: -7 },
                {
                  xPercent: 7,
                  ease: 'none',
                  scrollTrigger: { trigger: img, containerAnimation: slide, start: 'left right', end: 'right left', scrub: true },
                },
              )
            })
          } else {
            // Phones: panels stack; whichever is in view picks the shape.
            panels.forEach((panel, i) => {
              ScrollTrigger.create({
                trigger: panel,
                start: 'top 65%',
                end: 'bottom 35%',
                onToggle: (self) => {
                  if (self.isActive) sceneState.focus = i + 0.5
                },
              })
            })
          }

          // Scroll progress through each chapter drives the 3D pose.
          CHAPTERS.forEach((name, i) => {
            ScrollTrigger.create({
              trigger: q(`[data-chapter="${name}"]`),
              start: i === 0 ? 'top top' : 'top center',
              end: 'bottom center',
              onUpdate: (self) => {
                sceneState.progress = i + self.progress
              },
              onLeave: () => {
                sceneState.progress = i + 1
              },
            })
          })

          // The canvas fades away as the footer arrives.
          if (canvasWrapRef.current) {
            gsap.fromTo(
              canvasWrapRef.current,
              { autoAlpha: 1 },
              {
                autoAlpha: 0,
                ease: 'none',
                scrollTrigger: { trigger: document.querySelector('footer'), start: 'top bottom', end: 'top 35%', scrub: true },
              },
            )
          }

          // Triggers made by child components were created before the pins: re-sort them.
          ScrollTrigger.sort()
          ScrollTrigger.refresh()
        },
      )
    },
    { scope: rootRef, dependencies: [use3D] },
  )

  const goToPillar = (i) => {
    const st = servicesTrigger.current
    if (!st) return
    const y = st.start + ((st.end - st.start) * i) / (pillarServices.length - 1)
    if (lenis) lenis.scrollTo(y, { duration: 1.2 })
    else window.scrollTo({ top: y, behavior: 'smooth' })
  }

  return (
    <div ref={rootRef} className="relative">
      {/* Fixed stage behind the page: the animated gradient, with the 3D core in front of it */}
      {quality.tier !== 'static' && (
        <div ref={canvasWrapRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
          <AnimatedGradient
            config={darkMode ? GRADIENT_DARK : GRADIENT_LIGHT}
            paused={reduced}
            resolution={quality.tier === 'lite' ? 0.35 : 0.5}
          />
          {use3D && (
            <div className={`absolute inset-0 transition-opacity duration-1000 ${ready ? 'opacity-100' : 'opacity-0'}`}>
              <Suspense fallback={null}>
                <CoreCanvas dark={darkMode} quality={quality} onReady={() => setReady(true)} />
              </Suspense>
            </div>
          )}
        </div>
      )}

      <div className="relative z-10">
        {/* ── Hero: one pinned shot. The headline parts and the camera flies into the core. ── */}
        <div data-chapter="hero">
          <section
            data-pin="hero"
            className="relative flex h-[100svh] min-h-[34rem] flex-col items-center justify-center overflow-hidden px-5 pt-16 text-center"
          >
            {!use3D && (
              <CoreFallback className="pointer-events-none absolute left-1/2 top-1/2 h-[80vmin] w-[80vmin] -translate-x-1/2 -translate-y-1/2 opacity-50" />
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[70vmin] w-[120vmin] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(closest-side,rgb(var(--surface)/0.55),rgb(var(--surface)/0))]"
            />

            <h1 className="font-display text-[clamp(2.6rem,7.4vw,8rem)] font-semibold leading-[0.92] tracking-[-0.05em] text-dark-950 dark:text-white">
              {heroLines.map((line, i) => (
                <span key={line} data-hero-line={i} className="-mb-[0.12em] -mt-[0.17em] block overflow-hidden pb-[0.2em] pt-[0.17em]">
                  <span data-hero-line-inner className="block">
                    {line}
                  </span>
                </span>
              ))}
            </h1>

            <div data-hero-sub className="relative isolate mt-8 flex flex-col items-center md:mt-10">
              {/* Keeps the small text readable over the brightest points */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-24 -inset-y-12 -z-10 bg-[radial-gradient(closest-side,rgb(var(--surface)/0.78),rgb(var(--surface)/0))]"
              />
              <p data-hero-intro className="max-w-xl text-lead text-muted">
                SL is a software team in Kumasi, Ghana. We design and build websites, mobile apps, AI tools and cloud
                systems, and we keep them secure.
              </p>
              <div data-hero-intro className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Button to="/contact" size="lg" magnetic>
                  Start a project
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </Button>
                <Button to="/products" variant="secondary" size="lg">
                  See our work
                </Button>
              </div>
              {liveWork.length > 0 && (
                <p data-hero-intro className="mt-8 text-sm text-subtle">
                  Live now:{' '}
                  {liveWork.map((p, i) => (
                    <span key={p.id}>
                      {i > 0 && (i === liveWork.length - 1 ? ' and ' : ', ')}
                      <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="link">
                        {p.name}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    </span>
                  ))}
                </p>
              )}
            </div>

            {/* Shown while the camera is inside the core */}
            {!reduced && (
              <HeroStatement
                data-hero-statement
                className="pointer-events-none absolute inset-x-5 top-1/2 -translate-y-1/2 opacity-0"
              />
            )}
          </section>
        </div>
        {reduced && <HeroStatement className="container-custom relative py-20 text-center md:py-28" />}

        {/* ── Proof: the numbers, said as a sentence, over a field of light ── */}
        <section data-chapter="proof" aria-labelledby="proof-title" className="relative flex min-h-[100svh] items-start py-28 md:py-36">
          <div className="container-custom">
            <h2
              id="proof-title"
              className="max-w-[15ch] font-display text-[clamp(2.5rem,6.4vw,6.5rem)] font-semibold leading-[0.98] tracking-[-0.045em] text-dark-950 dark:text-white"
            >
              We have shipped 50+ projects for 50+ clients.
            </h2>
            <p className="mt-8 max-w-md text-lead text-muted">Every one of them built by the same team in Kumasi, Ghana.</p>
          </div>
        </section>

        {/* ── Services: five pillars, one at a time, each with its own shape ── */}
        <div data-chapter="services">
          <section data-pin="services" aria-labelledby="services-title" className="relative lg:flex lg:h-screen lg:items-center lg:pt-[4.5rem]">
            <div className="container-custom grid py-24 md:py-32 lg:grid-cols-2 lg:py-0">
              <div>
                <h2 id="services-title" className="font-display text-display-sm font-semibold text-dark-950 dark:text-white">
                  What we build
                </h2>

                {/* Desktop: jump between pillars (shown only while the section is pinned) */}
                <ol data-pillar-tabs className="mt-5 hidden w-max gap-1" aria-label="Services">
                  {pillarServices.map((p, i) => (
                    <li key={p.key}>
                      <button
                        type="button"
                        onClick={() => goToPillar(i)}
                        aria-current={activePillar === i ? 'step' : undefined}
                        className={`flex min-h-[44px] items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors ${
                          activePillar === i
                            ? 'bg-dark-900/[0.07] text-dark-950 dark:bg-white/10 dark:text-white'
                            : 'text-dark-600 hover:text-dark-950 dark:text-dark-300 dark:hover:text-white'
                        }`}
                      >
                        <span className={`h-2 w-2 rounded-full ${p.dot}`} aria-hidden="true" />
                        {p.short}
                      </button>
                    </li>
                  ))}
                </ol>

                <div data-panels className="mt-10 grid gap-6 lg:mt-14 lg:[@media(max-height:700px)]:mt-8">
                  {pillarServices.map((p) => (
                    <article
                      key={p.key}
                      data-pillar-panel
                      aria-labelledby={`pillar-${p.key}`}
                      className={PHONE_PANEL}
                    >
                      <h3
                        id={`pillar-${p.key}`}
                        className={`font-display text-[clamp(2.1rem,4.2vw,4.25rem)] font-semibold leading-[1] tracking-[-0.04em] ${p.ink}`}
                      >
                        {p.title}
                      </h3>
                      <p className="mt-5 max-w-lg text-lead text-dark-700 dark:text-dark-200">{p.description}</p>
                      <ul className="mt-7 grid max-w-lg grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2" aria-label="Includes">
                        {p.features.map((f) => (
                          <li key={f} className="flex items-center gap-2.5 text-sm text-muted">
                            <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${p.dot}`} aria-hidden="true" />
                            {f}
                          </li>
                        ))}
                      </ul>
                      <Link to={`/services#${p.id}`} className="link mt-6 inline-flex min-h-[44px] items-center">
                        {p.more}
                      </Link>
                    </article>
                  ))}
                </div>

                <p className="mt-10 text-muted lg:[@media(max-height:700px)]:mt-6">
                  We also do data analytics.{' '}
                  <Link to="/services" className="link">
                    See all services
                  </Link>
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* ── Work: real projects, sliding past ─────────────── */}
        <div data-chapter="work">
          <section data-pin="work" aria-labelledby="work-title" className="relative overflow-hidden lg:h-screen">
            {/* Wide screens: centre below the bar; if it still overflows, overflow at the bottom, never cutting the heading */}
            <div className="flex h-full flex-col justify-center py-24 md:py-32 lg:py-0 lg:pt-[4.5rem] lg:[justify-content:safe_center]">
              <div className="container-custom mb-10 flex items-end justify-between gap-6 lg:mb-12 lg:[@media(max-height:700px)]:mb-8">
                <div>
                  <h2 id="work-title" className="font-display text-display-sm font-semibold text-dark-950 dark:text-white md:text-display-md">
                    Recent work
                  </h2>
                  <p className="mt-3 max-w-md text-lead text-muted">Websites and apps we designed, built and launched.</p>
                </div>
                <Button to="/products" variant="secondary" className="hidden shrink-0 md:inline-flex">
                  See all projects
                </Button>
              </div>
              <div
                data-work-track
                className="flex snap-x snap-mandatory gap-6 overflow-x-auto px-5 pb-4 [scrollbar-width:none] sm:px-8 lg:w-max lg:snap-none lg:gap-12 lg:overflow-visible lg:px-[max(2.5rem,calc((100vw-80rem)/2+2.5rem))] lg:pb-0 [&::-webkit-scrollbar]:hidden"
              >
                {workItems.map((project) => (
                  <WorkCard key={project.id} project={project} />
                ))}
                <div className="flex w-[70vw] shrink-0 snap-start flex-col justify-center sm:w-[40vw] lg:w-[22rem]">
                  <Link
                    to="/products"
                    className="font-display text-display-sm font-semibold text-dark-950 underline decoration-dark-900/20 decoration-2 underline-offset-[0.2em] transition-colors hover:decoration-current dark:text-white dark:decoration-white/25"
                  >
                    See every project
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* ── How we work, beside the helix ──────────────────── */}
        <section data-chapter="why" aria-labelledby="why-title" className="relative flex min-h-[100svh] items-center py-24 md:py-32">
          <div className="container-custom grid w-full lg:grid-cols-2">
            <div className="hidden lg:block" aria-hidden="true" />
            <div>
              <h2 id="why-title" className="font-display text-display-sm font-semibold text-dark-950 dark:text-white md:text-display-md">
                How we work
              </h2>
              <dl className={`mt-10 grid gap-8 md:mt-12 ${PHONE_PANEL}`}>
                {howWeWork.map((item) => (
                  <div key={item.title}>
                    <dt className="font-display text-xl font-semibold tracking-[-0.02em] text-dark-950 dark:text-white md:text-2xl">
                      {item.title}
                    </dt>
                    <dd className="mt-2 max-w-lg text-muted">{item.desc}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* ── How a project runs: six steps, under the road of light ── */}
        <section
          data-chapter="process"
          aria-labelledby="process-title"
          className="relative flex min-h-[100svh] flex-col justify-between gap-[34svh] py-24 md:py-32 lg:gap-16"
        >
          <div className="container-custom">
            <h2 id="process-title" className="font-display text-display-sm font-semibold text-dark-950 dark:text-white md:text-display-md">
              How a project runs
            </h2>
            <p className="mt-3 max-w-md text-lead text-muted">From the first conversation to launch, and support after it.</p>
          </div>
          <div className="container-custom">
            <ol className={`grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-6 ${PHONE_PANEL}`}>
              {steps.map((step, i) => (
                <li key={step.title} className="border-t pt-5 hairline">
                  <span className="font-display text-sm font-semibold tabular-nums text-subtle">{i + 1}</span>
                  <h3 className="mt-1 font-display text-xl font-semibold tracking-[-0.02em] text-dark-950 dark:text-white">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm text-muted">{step.desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ── Close: back to the orb, with the real ways to reach SL ── */}
        <section data-chapter="cta" aria-labelledby="cta-title" className="relative flex min-h-[100svh] items-center py-24">
          <div className="container-custom relative text-center">
            <div
              aria-hidden="true"
              className="absolute inset-x-0 -inset-y-16 -z-10 mx-auto max-w-4xl bg-[radial-gradient(closest-side,rgb(var(--surface)/0.86),rgb(var(--surface)/0))]"
            />
            <h2
              id="cta-title"
              className="mx-auto max-w-[14ch] font-display text-[clamp(2.6rem,7vw,7rem)] font-semibold leading-[0.95] tracking-[-0.05em] text-dark-950 dark:text-white"
            >
              Tell us what you want to build.
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-lead text-muted">
              The first consultation is free. Describe your idea and we&apos;ll suggest how to build it.
            </p>
            <div className="mt-10 flex justify-center">
              <Button to="/contact" size="lg" magnetic>
                Start a project
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Button>
            </div>
            <ul aria-label="Contact details" className="mt-10 flex flex-col items-center justify-center gap-x-10 text-muted sm:flex-row">
              <li>
                <a href={`mailto:${contact.email}`} className="link inline-flex min-h-[44px] items-center">
                  {contact.email}
                </a>
              </li>
              <li>
                <a href={contact.phones[0].href} className="link inline-flex min-h-[44px] items-center">
                  {contact.phones[0].label}
                </a>
              </li>
              <li className="flex min-h-[44px] items-center">{contact.office}</li>
            </ul>
          </div>
        </section>
      </div>
    </div>
  )
}
