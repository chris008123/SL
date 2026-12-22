import { useMemo, useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import Button from '../components/ui/Button'
import CoreFallback from '../three/CoreFallback'
import { gsap, useGSAP } from '../motion/gsap'
import { featuredProject, showcaseProjects } from '../data/projects'

// The Work page (route /products). Only SL's real projects: the old catalogue of
// products SL does not sell (CloudFlow, Global CDN, price plans, user counts) was removed on 2026-12-19.

// Category names as the data stores them, and how the page says them.
const CATEGORY = {
  Website: { one: 'Website', many: 'Websites' },
  'Mobile App': { one: 'Mobile app', many: 'Mobile apps' },
  SaaS: { one: 'Web app', many: 'Web apps' },
  Dashboard: { one: 'Dashboard', many: 'Dashboards' },
  Hardware: { one: 'Hardware', many: 'Hardware' },
}
const label = (category, form = 'one') => CATEGORY[category]?.[form] ?? category

const listFormat = new Intl.ListFormat('en-GB', { type: 'conjunction' })
const isLive = (project) => Boolean(project.liveUrl && project.liveUrl !== '#')

function VisitLink({ project }) {
  if (!isLive(project)) {
    // Only phone apps are waiting on a store listing; a web project without a link shows nothing.
    if (project.category !== 'Mobile App') return null
    return <p className="flex min-h-[44px] items-center text-sm text-subtle">App store listing coming soon</p>
  }
  return (
    <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-[44px] items-center gap-1.5">
      Visit {project.name}
      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  )
}

// Screens sit a little larger than their frame so they can drift inside it as the page scrolls.
function Screens({ project, eager = false }) {
  return (
    <div className="relative aspect-[16/10] overflow-hidden rounded-[1.75rem] bg-dark-100 ring-1 ring-dark-900/10 dark:bg-dark-900 dark:ring-white/10">
      <div data-drift className="absolute inset-x-0 -inset-y-[6%]">
        <img
          src={project.image}
          alt={`${project.name} screens`}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          className="h-full w-full object-cover"
        />
      </div>
    </div>
  )
}

export default function Products() {
  const [filter, setFilter] = useState('All')
  const pageRef = useRef(null)

  const categories = useMemo(() => {
    const counts = {}
    showcaseProjects.forEach((p) => (counts[p.category] = (counts[p.category] || 0) + 1))
    // Known kinds in a fixed order, then any new kind the data adds.
    const order = Object.keys(CATEGORY)
    const rank = (c) => (order.includes(c) ? order.indexOf(c) : order.length)
    return Object.entries(counts).sort(([a], [b]) => rank(a) - rank(b))
  }, [])

  const shown = filter === 'All' ? showcaseProjects : showcaseProjects.filter((p) => p.category === filter)

  // Each screenshot drifts slowly inside its frame while it crosses the screen. Off under reduced motion.
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray('[data-drift]').forEach((img) => {
          gsap.fromTo(
            img,
            { yPercent: -4 },
            { yPercent: 4, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }
          )
        })
      })
    },
    { scope: pageRef, dependencies: [filter], revertOnUpdate: true }
  )

  const featuredStats = Object.entries(featuredProject.stats || {})

  return (
    <div ref={pageRef} className="relative overflow-x-clip">
      <CoreFallback className="pointer-events-none absolute -right-[18vw] -top-[10vw] h-[min(72vw,52rem)] w-[min(72vw,52rem)] opacity-30 dark:opacity-40 lg:-right-[8vw]" />

      <div className="container-custom relative pb-24 pt-32 md:pb-32 md:pt-40">
        <h1 className="font-display text-[clamp(3rem,8vw,7.5rem)] font-semibold leading-[0.92] tracking-[-0.05em] text-dark-950 dark:text-white">
          Our work
        </h1>
        <p className="mt-6 max-w-2xl text-lead text-muted">
          Websites, mobile apps, dashboards and hardware we designed and built for clients and for ourselves.
        </p>

        {/* Featured project, shown large */}
        {/* Links land on the whole block (id = project id), so the pictures are in view, not just the title */}
        <article id={featuredProject.id} aria-labelledby="featured-title" className="mt-16 grid items-center gap-10 md:mt-24 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <Screens project={featuredProject} eager />
          </div>
          <div className="lg:col-span-5">
            <p className="text-sm text-subtle">{label(featuredProject.category)}</p>
            <h2
              id="featured-title"
              className="mt-2 font-display text-[clamp(2.5rem,5vw,4.25rem)] font-semibold leading-[0.95] tracking-[-0.04em] text-dark-950 dark:text-white"
            >
              {featuredProject.name}
            </h2>
            <p className="mt-5 text-lead text-muted">{featuredProject.description}</p>
            {featuredStats.length > 0 && (
              <dl className="mt-8 grid grid-cols-3 gap-4">
                {featuredStats.map(([key, value]) => (
                  <div key={key} className="hairline border-t pt-3">
                    <dt className="text-xs capitalize text-subtle">{key}</dt>
                    <dd className="mt-1 text-sm font-semibold text-dark-950 dark:text-white">{value}</dd>
                  </div>
                ))}
              </dl>
            )}
            <p className="mt-6 text-sm text-subtle">Built with {listFormat.format(featuredProject.tech)}</p>
            <div className="mt-2">
              <VisitLink project={featuredProject} />
            </div>
          </div>
        </article>

        {/* Everything else, filterable by kind */}
        <section aria-labelledby="all-title" className="hairline mt-24 border-t pt-16 md:mt-32 md:pt-24">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <h2 id="all-title" className="font-display text-display-sm font-semibold text-dark-950 dark:text-white md:text-5xl">
              More projects
            </h2>
            <div role="group" aria-label="Show projects by kind" className="-mx-1 flex flex-wrap gap-2">
              {[['All', showcaseProjects.length], ...categories].map(([value, count]) => {
                const on = filter === value
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setFilter(value)}
                    className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-sm font-medium ring-1 transition-colors ${
                      on
                        ? 'bg-dark-950 text-white ring-dark-950 dark:bg-white dark:text-dark-950 dark:ring-white'
                        : 'text-dark-700 ring-dark-900/15 hover:ring-dark-900/40 dark:text-dark-200 dark:ring-white/15 dark:hover:ring-white/40'
                    }`}
                  >
                    {value === 'All' ? 'All' : label(value, 'many')}
                    <span className={`tabular-nums ${on ? 'opacity-70' : 'text-subtle'}`}>{count}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <p className="sr-only" aria-live="polite">
            {`Showing ${shown.length} ${shown.length === 1 ? 'project' : 'projects'}`}
          </p>

          <ul className="mt-12 grid gap-x-10 gap-y-16 md:grid-cols-2 md:gap-y-20">
            {shown.map((project) => (
              <li key={project.id} id={project.id}>
                <article aria-labelledby={`${project.id}-title`}>
                  <Screens project={project} />
                  <div className="mt-6 flex items-baseline justify-between gap-4">
                    <h3
                      id={`${project.id}-title`}
                      className="font-display text-3xl font-semibold tracking-[-0.03em] text-dark-950 dark:text-white"
                    >
                      {project.name}
                    </h3>
                    <p className="shrink-0 text-sm text-subtle">{label(project.category)}</p>
                  </div>
                  <p className="mt-3 max-w-xl text-muted">{project.description}</p>
                  <p className="mt-2 text-sm text-subtle">Built with {listFormat.format(project.tech)}</p>
                  <div className="mt-2">
                    <VisitLink project={project} />
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="next-title" className="mt-24 md:mt-32">
          <div className="card px-6 py-12 sm:px-10 md:px-14 md:py-16">
            <h2 id="next-title" className="max-w-2xl font-display text-display-sm font-semibold text-dark-950 dark:text-white md:text-5xl md:leading-[1.05]">
              Want something like this?
            </h2>
            <p className="mt-5 max-w-xl text-lead text-muted">
              Tell us what you have in mind and we&apos;ll suggest how to build it. The first consultation is free.
            </p>
            <Button to="/contact" size="lg" className="mt-8">
              Start a project
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Button>
          </div>
        </section>
      </div>
    </div>
  )
}
