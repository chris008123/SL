import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Check, Star } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { gsap, ScrollTrigger, useGSAP } from '../motion/gsap'
import useReducedMotion from '../motion/useReducedMotion'
import { useLenis } from '../motion/SmoothScroll'
import SplitHeading from '../motion/SplitHeading'
import Reveal from '../motion/Reveal'
import CountUp from '../motion/CountUp'
import TiltCard from '../motion/TiltCard'
import Button from '../components/ui/Button'
import SectionHeading from '../components/ui/SectionHeading'
import { sceneState, CHAPTERS } from '../three/sceneState'
import { detectQuality } from '../three/quality'
import CoreFallback from '../three/CoreFallback'
import AnimatedGradient from '../components/ui/AnimatedGradient'
import { featuredProject, showcaseProjects } from '../data/projects'

const CoreCanvas = lazy(() => import('../three/CoreCanvas'))

// ── Content (from the current Home page) ─────────────────────────────

const pillarServices = [
  {
    key: 'web',
    id: 'web-dev',
    short: 'Web & mobile',
    title: 'Web & Mobile Development',
    more: 'More about web and mobile development',
    description: 'Custom applications built with modern frameworks for seamless user experiences across all devices.',
    features: ['React & Next.js', 'React Native', 'Progressive Web Apps', 'API Integration'],
    dot: 'bg-web',
    ink: 'text-web-ink dark:text-web-glow',
  },
  {
    key: 'ai',
    id: 'ai-ml',
    short: 'AI',
    title: 'AI & Machine Learning',
    more: 'More about AI and machine learning',
    description: 'Intelligent solutions powered by advanced algorithms to automate and optimize your business processes.',
    features: ['Neural Networks', 'Natural Language Processing', 'Computer Vision', 'Predictive Analytics'],
    dot: 'bg-ai',
    ink: 'text-ai-ink dark:text-ai-glow',
  },
  {
    key: 'cloud',
    id: 'cloud',
    short: 'Cloud',
    title: 'Cloud Solutions',
    more: 'More about cloud solutions',
    description: 'Scalable infrastructure and deployment strategies that grow with your business needs.',
    features: ['AWS & Azure', 'Serverless Architecture', 'DevOps & CI/CD', 'Containerization'],
    dot: 'bg-cloud',
    ink: 'text-cloud-ink dark:text-cloud-glow',
  },
  {
    key: 'security',
    id: 'security',
    short: 'Security',
    title: 'Cybersecurity',
    more: 'More about cybersecurity',
    description: 'Comprehensive protection for your digital assets with enterprise-grade security measures.',
    features: ['Penetration Testing', 'Compliance Audits', 'Security Monitoring', 'Incident Response'],
    dot: 'bg-security',
    ink: 'text-security-ink dark:text-security-glow',
  },
]

const stats = [
  { value: '50+', label: 'Projects delivered' },
  { value: '50+', label: 'Happy clients' },
  { value: '5+', label: 'Years of experience' },
  { value: '15+', label: 'Tech experts' },
]

const trustedCompanies = ['TechCorp', 'InnovateLabs', 'FutureScale', 'CloudFirst', 'DataDriven', 'NextGen']

const whyItems = [
  { title: 'Cutting-edge technology', desc: 'We use the latest frameworks and tools to deliver future-proof solutions.' },
  { title: 'Agile development', desc: 'Iterative approach with regular demos and fast iterations to ensure your vision becomes reality.' },
  { title: 'Scalable architecture', desc: 'Built to grow with your business, handling millions of users without breaking a sweat.' },
  { title: '24/7 support', desc: 'Dedicated support team available around the clock to address any issues.' },
  { title: 'Security first', desc: 'Enterprise-grade security built into every line of code we write.' },
]

const testimonials = [
  {
    content:
      'SL transformed our digital presence with a stunning website and powerful AI features. Our conversion rates increased by 40% within the first month.',
    author: 'Sarah Chen',
    role: 'CEO, InnovateLabs',
    avatar: 'SC',
  },
  {
    content:
      'Their cloud solutions are exceptional. We scaled from 10k to 1M users seamlessly. The team is responsive, professional, and truly understands our needs.',
    author: 'Michael Rodriguez',
    role: 'CTO, ScaleUp Inc',
    avatar: 'MR',
  },
  {
    content:
      'The AI implementation they built for us automated 60% of our customer support. Incredible ROI and the team was a pleasure to work with.',
    author: 'Emily Watson',
    role: 'VP Product, DataDriven',
    avatar: 'EW',
  },
]

const workItems = [featuredProject, ...showcaseProjects.slice(0, 5)]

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
const liveWork = ['Miuzicly', 'Tutorly', 'RabiReigns']
  .map((name) => showcaseProjects.find((p) => p.name === name))
  .filter((p) => p && p.liveUrl && p.liveUrl !== '#')

// The two halves part as you scroll into the core.
const heroLines = ['We build the software', 'your business runs on.']

// ── Pieces ───────────────────────────────────────────────────────────

function WorkCard({ project }) {
  const live = project.liveUrl && project.liveUrl !== '#'
  return (
    <TiltCard
      as="article"
      max={5}
      className="card w-[82vw] shrink-0 snap-start overflow-hidden sm:w-[58vw] lg:w-[min(36rem,40vw)]"
    >
      <div className="aspect-[16/10] overflow-hidden bg-dark-100 dark:bg-dark-800">
        <img
          data-work-img
          src={project.image}
          alt={`${project.name} screens`}
          loading="lazy"
          decoding="async"
          className="h-full w-full scale-[1.18] object-cover"
        />
      </div>
      <div className="p-6 md:p-8">
        <p className="text-sm text-subtle">{project.category}</p>
        <h3 className="mt-1 text-2xl font-semibold text-dark-950 dark:text-white">{project.name}</h3>
        <p className="mt-3 line-clamp-3 text-muted">{project.description}</p>
        <ul className="mt-5 flex flex-wrap gap-2" aria-label="Built with">
          {project.tech.map((t) => (
            <li key={t} className="rounded-chip bg-dark-900/[0.05] px-2.5 py-1 text-xs font-medium text-dark-700 dark:bg-white/[0.07] dark:text-dark-200">
              {t}
            </li>
          ))}
        </ul>
        {live ? (
          <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="link mt-6 inline-flex min-h-[44px] items-center gap-1.5">
            Visit {project.name}
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        ) : (
          <p className="mt-6 flex min-h-[44px] items-center text-sm text-subtle">App store listing coming soon</p>
        )}
      </div>
    </TiltCard>
  )
}

// The four pillars in their service colours, so the words match what you see in 3D.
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
        gsap
          .timeline({ delay: 0.15 })
          .from(qa('[data-hero-line-inner]'), { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: 0.12 })
          .from(qa('[data-hero-intro]'), { y: 24, autoAlpha: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1 }, '-=0.7')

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
            // Services: pin the section and step through the four pillars.
            gsap.set(q('[data-panels]'), { display: 'grid' })
            gsap.set(panels, { gridArea: '1 / 1' })
            gsap.set(q('[data-pillar-tabs]'), { display: 'flex' })
            const tl = gsap.timeline({
              defaults: { duration: 0.4, ease: 'power2.inOut' },
              scrollTrigger: {
                trigger: q('[data-pin="services"]'),
                start: 'top top',
                end: () => `+=${window.innerHeight * 3}`,
                pin: true,
                scrub: 0.6,
                invalidateOnRefresh: true,
                onUpdate: (self) => {
                  sceneState.focus = self.progress * 3 + 0.5
                  const idx = Math.min(3, Math.round(self.progress * 3))
                  if (idx !== activeRef.current) {
                    activeRef.current = idx
                    setActivePillar(idx)
                  }
                },
              },
            })
            for (let k = 1; k < 4; k++) {
              tl.to(panels[k - 1], { autoAlpha: 0, y: -40 }, k - 0.7).fromTo(
                panels[k],
                { autoAlpha: 0, y: 40 },
                { autoAlpha: 1, y: 0 },
                k - 0.5,
              )
            }
            tl.set({}, {}, 3)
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

            // Testimonials drift sideways as the section passes.
            const row = q('[data-voices-row]')
            gsap.fromTo(
              row,
              { x: () => window.innerWidth * 0.12 },
              {
                x: () => -(row.offsetWidth - window.innerWidth * 0.88),
                ease: 'none',
                scrollTrigger: {
                  trigger: q('[data-chapter="voices"]'),
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: true,
                  invalidateOnRefresh: true,
                },
              },
            )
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
    const y = st.start + ((st.end - st.start) * i) / 3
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
                <span key={line} data-hero-line={i} className="block overflow-hidden pb-[0.08em]">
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

        {/* ── Proof: numbers and names ─────────────────────── */}
        <section data-chapter="proof" className="relative py-20 md:py-28">
          <div className="container-custom">
            <Reveal stagger={0.08} className="grid grid-cols-2 gap-y-10 border-y hairline py-10 lg:grid-cols-4">
              {stats.map((s, i) => (
                <div key={s.label} className={`px-1 lg:px-8 ${i > 0 ? 'lg:border-l hairline' : ''}`}>
                  <CountUp value={s.value} className="font-display text-display-sm font-semibold text-dark-950 dark:text-white md:text-display-md" />
                  <p className="mt-1 text-muted">{s.label}</p>
                </div>
              ))}
            </Reveal>
            <div className="mt-10 flex flex-col gap-4 md:flex-row md:items-center md:gap-10">
              <p className="shrink-0 text-sm text-subtle">Trusted by teams at</p>
              <Reveal as="ul" stagger={0.05} y={10} className="flex flex-wrap gap-x-8 gap-y-3">
                {trustedCompanies.map((name) => (
                  <li key={name} className="font-display text-lg font-medium text-dark-500 dark:text-dark-400">
                    {name}
                  </li>
                ))}
              </Reveal>
            </div>
          </div>
        </section>

        {/* ── Services: four pillars, one at a time ──────────── */}
        <div data-chapter="services">
          <section data-pin="services" className="relative lg:flex lg:h-screen lg:items-center">
            <div className="container-custom grid py-20 md:py-28 lg:grid-cols-2 lg:py-0">
              <div>
                <SectionHeading
                  title="Comprehensive tech solutions"
                  subtitle="End-to-end development services tailored to your unique business requirements."
                  className="!mb-10"
                />

                {/* Desktop: jump between pillars (shown only while the section is pinned) */}
                <ol data-pillar-tabs className="mb-8 hidden flex-wrap gap-2" aria-label="Services">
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

                <div data-panels className="grid gap-6">
                  {pillarServices.map((p) => (
                    <article key={p.key} data-pillar-panel className="card p-7 md:p-9">
                      <p className={`flex items-center gap-2 text-sm font-semibold ${p.ink}`}>
                        <span className={`h-2.5 w-2.5 rounded-full ${p.dot}`} aria-hidden="true" />
                        {p.short}
                      </p>
                      <h3 className="mt-3 text-2xl font-semibold text-dark-950 dark:text-white md:text-3xl">{p.title}</h3>
                      <p className="mt-3 text-muted">{p.description}</p>
                      <ul className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {p.features.map((f) => (
                          <li key={f} className="flex items-center gap-2 text-sm text-dark-700 dark:text-dark-200">
                            <Check className={`h-4 w-4 shrink-0 ${p.ink}`} aria-hidden="true" />
                            {f}
                          </li>
                        ))}
                      </ul>
                      <Link to={`/services#${p.id}`} className="link mt-7 inline-flex min-h-[44px] items-center gap-1.5">
                        {p.more}
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </article>
                  ))}
                </div>

                <p className="mt-8 text-muted">
                  We also help with data analytics and digital transformation.{' '}
                  <Link to="/services" className="link">
                    See all services
                  </Link>
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* ── Work: real projects ──────────────────────────── */}
        <div data-chapter="work">
          <section data-pin="work" className="relative overflow-hidden lg:h-screen">
            <div className="flex h-full flex-col justify-center py-20 md:py-28 lg:py-0">
              <div className="container-custom mb-10 flex items-end justify-between gap-6">
                <SectionHeading
                  title="Recent work"
                  subtitle="Products we have designed, built and shipped."
                  className="!mb-0"
                />
                <Button to="/products" variant="secondary" className="hidden shrink-0 md:inline-flex">
                  See all projects
                </Button>
              </div>
              <div
                data-work-track
                className="flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 [scrollbar-width:none] sm:px-8 lg:w-max lg:snap-none lg:overflow-visible lg:px-[max(2.5rem,calc((100vw-80rem)/2+2.5rem))] lg:pb-0 [&::-webkit-scrollbar]:hidden"
              >
                {workItems.map((project) => (
                  <WorkCard key={project.id} project={project} />
                ))}
                <Link
                  to="/products"
                  className="card group flex w-[70vw] shrink-0 snap-start flex-col justify-end p-8 sm:w-[40vw] lg:w-[22rem]"
                >
                  <span className="font-display text-display-sm font-semibold text-dark-950 dark:text-white">
                    See every project
                  </span>
                  <span className="link mt-4 inline-flex items-center gap-1.5">
                    Go to our work
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </Link>
              </div>
            </div>
          </section>
        </div>

        {/* ── Why SL ─────────────────────────────────────────── */}
        <section data-chapter="why" className="relative py-20 md:py-32">
          <div className="container-custom grid lg:grid-cols-2">
            <div className="hidden lg:block" aria-hidden="true" />
            <div>
              <SectionHeading
                title="Building tomorrow's technology today"
                subtitle="We're not just developers. We're strategic partners invested in your success."
              />
              <Reveal as="ul" stagger={0.07} y={18} className="divide-y border-y hairline [&>li]:border-dark-900/10 dark:[&>li]:border-white/10">
                {whyItems.map((item) => (
                  <li key={item.title} className="flex gap-4 py-5">
                    <Check className="mt-1 h-5 w-5 shrink-0 text-primary-700 dark:text-primary-300" aria-hidden="true" />
                    <div>
                      <h3 className="font-sans text-base font-semibold text-dark-950 dark:text-white">{item.title}</h3>
                      <p className="mt-1 text-muted">{item.desc}</p>
                    </div>
                  </li>
                ))}
              </Reveal>
              <div className="mt-10 grid grid-cols-2 gap-6">
                <div>
                  <CountUp value="99.9%" className="font-display text-display-sm font-semibold text-dark-950 dark:text-white" />
                  <p className="mt-1 text-muted">Uptime SLA</p>
                </div>
                <div>
                  <CountUp value="24/7" className="font-display text-display-sm font-semibold text-dark-950 dark:text-white" />
                  <p className="mt-1 text-muted">Support available</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Voices: testimonials ───────────────────────────── */}
        <section data-chapter="voices" className="relative overflow-hidden py-20 md:py-32">
          <div className="container-custom">
            <SectionHeading
              title="What our clients say"
              subtitle="Don't just take our word for it. Hear from the companies we've helped transform."
            />
          </div>
          <div data-voices-row className="flex flex-col gap-6 px-5 sm:px-8 lg:w-max lg:flex-row lg:px-0">
            {testimonials.map((t) => (
              <figure key={t.author} className="card flex flex-col p-7 md:p-9 lg:w-[34rem]">
                <div className="flex gap-1" role="img" aria-label="Rated 5 out of 5">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Star key={i} className="h-4 w-4 fill-current text-amber-500 dark:text-amber-400" aria-hidden="true" />
                  ))}
                </div>
                <blockquote className="mt-5 flex-1 font-display text-xl leading-snug text-dark-900 dark:text-dark-50 md:text-2xl">
                  “{t.content}”
                </blockquote>
                <figcaption className="mt-8 flex items-center gap-4">
                  <span className="gradient-bg grid h-11 w-11 place-items-center rounded-full text-sm font-semibold text-white" aria-hidden="true">
                    {t.avatar}
                  </span>
                  <span>
                    <span className="block font-semibold text-dark-950 dark:text-white">{t.author}</span>
                    <span className="block text-sm text-subtle">{t.role}</span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* ── Closing call to action ─────────────────────────── */}
        <section data-chapter="cta" className="relative flex min-h-[100svh] items-center py-24">
          <div className="container-custom relative text-center">
            <div
              aria-hidden="true"
              className="absolute inset-x-0 -inset-y-16 -z-10 mx-auto max-w-4xl bg-[radial-gradient(closest-side,rgb(var(--surface)/0.86),rgb(var(--surface)/0))]"
            />
            <SplitHeading className="mx-auto max-w-4xl text-display-md font-semibold text-dark-950 dark:text-white md:text-display-xl">
              Ready to transform your business?
            </SplitHeading>
            <Reveal as="p" delay={0.2} y={16} className="mx-auto mt-6 max-w-xl text-lead text-muted">
              Let&apos;s build something extraordinary together. Schedule a free consultation with our experts.
            </Reveal>
            <Reveal delay={0.3} y={16} className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
              <Button to="/contact" size="lg" magnetic>
                Start a project
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Button>
              <Button to="/about" variant="secondary" size="lg">
                Learn more about us
              </Button>
            </Reveal>
          </div>
        </section>
      </div>
    </div>
  )
}
