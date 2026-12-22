import { useEffect, useRef } from 'react'
import { ArrowRight } from 'lucide-react'
import Button from '../components/ui/Button'
import CoreFallback from '../three/CoreFallback'
import { gsap, ScrollTrigger, useGSAP } from '../motion/gsap'

// Only what the company has stated and can stand behind. Unverified claims
// (a Fortune 500 client, "Series A" funding, six offices) were removed on 2026-12-19.
const milestones = [
  { year: '2025', title: 'SL is founded', desc: 'Five developers start the company.' },
  { year: '2026', title: 'Offices in Accra and Kumasi', desc: 'We open offices in both cities.' },
  { year: '2026', title: '50 projects', desc: 'We pass 50 finished projects for clients.' },
  { year: '2026', title: 'AI and machine learning', desc: 'We start a team dedicated to AI and machine learning.' },
]

const values = [
  { title: 'Innovation', desc: 'We keep learning new tools and use them where they help the project.' },
  { title: 'Integrity', desc: 'Honest communication, an open process and fair business practices.' },
  { title: 'Excellence', desc: 'Care over every line of code, every screen and every interaction.' },
  { title: 'Collaboration', desc: 'We work as an extension of your team, and your project succeeding is our goal too.' },
]

// Rows follow the company's hierarchy (set by the user on 2026-12-19): the founders,
// then Fatimatu, Tracy and Kaf right below them, then everyone else.
const teamRows = [
  {
    label: 'Founders',
    cols: 'sm:grid-cols-2',
    people: [
      { name: 'Chris Aidoo', role: 'Co-founder', initials: 'CA' },
      { name: 'Michael Agyenim Boateng Anning', role: 'Co-founder', initials: 'MABA' },
    ],
  },
  {
    label: 'Operations and finance',
    cols: 'sm:grid-cols-2 lg:grid-cols-3',
    people: [
      { name: 'Fatimatu Abdullah', role: 'Operations assistant', initials: 'FA' },
      { name: 'Tracy Baffoe', role: 'General secretary', initials: 'TB', bio: 'Runs meetings, company records and internal communication, and keeps the office working smoothly.' },
      { name: 'Kaf Makaty', role: 'Financial manager', initials: 'KM', bio: 'Corporate finance, with a background in fintech growth and capital management.' },
    ],
  },
  {
    label: 'Also on the team',
    cols: 'sm:grid-cols-2 lg:grid-cols-4',
    people: [
      { name: 'Siisi Botwe', role: 'Senior graphic designer', initials: 'SB', bio: 'Graphic designer with a background in fintech and healthcare technology.' },
      { name: 'Joe Tibuah', role: 'Data protection officer', initials: 'JT', bio: 'Leads compliance, building privacy into our digital services from the start.' },
      { name: 'Chris Appiah Jnr', role: 'Trading and marketing manager', initials: 'CAJ', bio: 'Runs trading and marketing, with a background in high-frequency trading.' },
      { name: 'Francis Amewoyi Walker', role: 'Junior developer', initials: 'FAW', bio: 'Software engineer working in Python and Django, focused on clean, efficient code.' },
    ],
  },
]

export default function About() {
  const storyRef = useRef(null)

  // End the line at the last year's dot, however the last entry wraps.
  useEffect(() => {
    const list = storyRef.current?.querySelector('[data-timeline]')
    const last = list?.lastElementChild
    if (!last) return
    const fit = () => list.style.setProperty('--tail', `${last.offsetHeight - 14}px`)
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(last)
    return () => ro.disconnect()
  }, [])

  // The timeline's line draws as you read down it, and each year lights up as the line reaches it.
  // With reduced motion the line and every year simply show in full.
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          '[data-timeline-fill]',
          { scaleY: 0 },
          { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '[data-timeline-track]', start: 'top 65%', end: 'bottom 65%', scrub: true } }
        )
        gsap.utils.toArray('[data-milestone]').forEach((item) => {
          item.dataset.lit = 'false'
          ScrollTrigger.create({
            trigger: item,
            start: 'top 65%',
            onEnter: () => (item.dataset.lit = 'true'),
            onLeaveBack: () => (item.dataset.lit = 'false'),
          })
        })
        return () => gsap.utils.toArray('[data-milestone]').forEach((item) => (item.dataset.lit = 'true'))
      })
    },
    { scope: storyRef }
  )

  return (
    <div className="relative overflow-x-clip">
      <CoreFallback className="pointer-events-none absolute -right-[18vw] -top-[10vw] h-[min(72vw,52rem)] w-[min(72vw,52rem)] opacity-30 dark:opacity-40 lg:-right-[8vw]" />

      <div className="container-custom relative pb-24 pt-32 md:pb-32 md:pt-40">
        <h1 className="font-display text-[clamp(3rem,8vw,7.5rem)] font-semibold leading-[0.92] tracking-[-0.05em] text-dark-950 dark:text-white">
          About SL
        </h1>
        <p className="mt-6 max-w-2xl text-lead text-muted">
          We design and build software for businesses: websites, mobile apps, AI tools and cloud systems. SL started in 2025
          with five developers. Today we are 14 people with offices in Accra and Kumasi, and we have finished 50+ projects for
          50+ clients.
        </p>

        {/* Story: the heading stays in view on wide screens while the timeline draws beside it. */}
        <section ref={storyRef} aria-labelledby="story-title" className="mt-24 grid gap-12 md:mt-32 lg:grid-cols-12">
          <div className="lg:sticky lg:top-32 lg:col-span-5 lg:self-start">
            <h2 id="story-title" className="font-display text-display-sm font-semibold text-dark-950 dark:text-white md:text-5xl">
              Our story so far
            </h2>
            <p className="mt-4 max-w-md text-lead text-muted">Two years, two cities and one team.</p>
          </div>

          <ol data-timeline className="relative lg:col-span-7">
            <span
              data-timeline-track
              className="absolute bottom-[var(--tail,0.75rem)] left-[7px] top-3 w-px bg-dark-900/10 dark:bg-white/10"
              aria-hidden="true"
            />
            <span
              data-timeline-fill
              className="absolute bottom-[var(--tail,0.75rem)] left-[7px] top-3 w-px origin-top bg-primary-600 dark:bg-primary-300"
              aria-hidden="true"
            />
            {milestones.map((m) => (
              <li key={m.title} data-milestone data-lit="true" className="group relative pb-14 pl-12 last:pb-0">
                <span
                  className="absolute left-0 top-1.5 h-[15px] w-[15px] rounded-full bg-[rgb(var(--surface))] ring-2 ring-dark-900/15 transition-[background-color,box-shadow] duration-500 group-data-[lit=true]:bg-primary-600 group-data-[lit=true]:ring-primary-600/30 dark:ring-white/20 dark:group-data-[lit=true]:bg-primary-300 dark:group-data-[lit=true]:ring-primary-300/30"
                  aria-hidden="true"
                />
                <p className="font-display text-sm font-semibold tabular-nums text-subtle transition-colors duration-500 group-data-[lit=true]:text-primary-700 dark:group-data-[lit=true]:text-primary-300">
                  {m.year}
                </p>
                <h3 className="mt-1 font-display text-2xl font-semibold text-dark-950 dark:text-white md:text-3xl">{m.title}</h3>
                <p className="mt-2 text-muted">{m.desc}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="values-title" className="hairline mt-24 border-t pt-20 md:mt-32 md:pt-28">
          <h2 id="values-title" className="font-display text-display-sm font-semibold text-dark-950 dark:text-white md:text-5xl">
            What we value
          </h2>
          <dl className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v) => (
              <div key={v.title} className="hairline border-t pt-5">
                <dt className="font-display text-xl font-semibold text-dark-950 dark:text-white">{v.title}</dt>
                <dd className="mt-2 text-muted">{v.desc}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="team-title" className="hairline mt-24 border-t pt-20 md:mt-32 md:pt-28">
          <h2 id="team-title" className="font-display text-display-sm font-semibold text-dark-950 dark:text-white md:text-5xl">
            The team
          </h2>
          <p className="mt-4 max-w-xl text-lead text-muted">Some of the people behind SL, across design, engineering, marketing, operations and finance.</p>
          <div className="mt-12">
            {teamRows.map((row, r) => (
              <div key={row.label} className={r === 0 ? '' : 'hairline mt-12 border-t pt-10'}>
                <h3 className="text-sm font-medium text-subtle">{row.label}</h3>
                <ul className={`mt-6 grid gap-x-10 gap-y-10 sm:gap-y-12 ${row.cols}`}>
                  {row.people.map((person) => (
                    <li key={person.name} className="flex gap-5 sm:block">
                      <span
                        className={`flex shrink-0 items-center justify-center rounded-2xl bg-primary-50 font-display font-semibold text-primary-800 ring-1 ring-primary-600/15 dark:bg-primary-400/10 dark:text-primary-200 dark:ring-primary-300/20 ${
                          r === 0 ? 'h-20 w-20 text-lg' : 'h-16 w-16 text-base'
                        }`}
                        aria-hidden="true"
                      >
                        {person.initials}
                      </span>
                      <div>
                        <h4
                          className={`font-display font-semibold text-dark-950 dark:text-white sm:mt-5 ${
                            r === 0 ? 'text-2xl md:text-3xl' : 'text-xl'
                          }`}
                        >
                          {person.name}
                        </h4>
                        <p className="mt-1 text-sm font-medium text-primary-700 dark:text-primary-300">{person.role}</p>
                        {person.bio && <p className="mt-3 text-muted">{person.bio}</p>}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="hairline mt-12 border-t pt-10">
              <h3 className="font-display text-xl font-semibold text-dark-950 dark:text-white">Department heads: coming soon</h3>
              <p className="mt-2 max-w-xl text-muted">SL is 14 people, more than are named above. We&apos;ll list the head of each department and the people in it here soon.</p>
            </div>
          </div>
        </section>

        <section aria-labelledby="join-title" className="mt-24 md:mt-32">
          <div className="card px-6 py-12 sm:px-10 md:px-14 md:py-16">
            <h2 id="join-title" className="max-w-2xl font-display text-display-sm font-semibold text-dark-950 dark:text-white md:text-5xl md:leading-[1.05]">
              Work with us
            </h2>
            <p className="mt-5 max-w-xl text-lead text-muted">
              We&apos;re always glad to hear from designers and developers. See how to send us your CV.
            </p>
            <Button to="/careers" size="lg" className="mt-8">
              See careers at SL
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Button>
          </div>
        </section>
      </div>
    </div>
  )
}
