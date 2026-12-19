import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import CoreFallback from '../three/CoreFallback'
import { contact } from '../data/contact'

// On 2026-12-19 the user confirmed SL has no open roles listed and that the old benefits
// (401(k), $5,000 learning budget, unlimited time off, equity) were template text. Add real
// roles here when there are some; each should name a way to apply.
const openRoles = []

// The culture points the old page listed, said plainly.
const culture = [
  { title: 'Open communication', desc: 'We talk honestly with each other and with clients.' },
  { title: 'Learning', desc: 'Time and support to keep learning and growing.' },
  { title: 'Balance', desc: 'Room for a life outside work.' },
  { title: 'Inclusion', desc: 'A team open to people of every background.' },
  { title: 'New ideas', desc: 'Good ideas are welcome from anyone, whatever their role.' },
  { title: 'Clients first', desc: 'We measure our work by what it does for the people who use it.' },
]

const cvMail = `mailto:${contact.email}?subject=${encodeURIComponent('CV for SL')}`

export default function Careers() {
  return (
    <div className="relative overflow-x-clip">
      <CoreFallback className="pointer-events-none absolute -right-[18vw] -top-[10vw] h-[min(72vw,52rem)] w-[min(72vw,52rem)] opacity-30 dark:opacity-40 lg:-right-[8vw]" />

      <div className="container-custom relative pb-24 pt-32 md:pb-32 md:pt-40">
        <h1 className="font-display text-[clamp(3rem,8vw,7.5rem)] font-semibold leading-[0.92] tracking-[-0.05em] text-dark-950 dark:text-white">
          Careers
        </h1>
        <p className="mt-6 max-w-2xl text-lead text-muted">
          SL is a team of 10+ people in Accra and Kumasi. We design and build websites, mobile apps, AI tools and cloud
          systems for businesses.
        </p>

        <section aria-labelledby="roles-title" className="mt-16 md:mt-24">
          <div className="card px-6 py-12 sm:px-10 md:px-14 md:py-16">
            {openRoles.length === 0 ? (
              <>
                <h2 id="roles-title" className="max-w-2xl font-display text-display-sm font-semibold text-dark-950 dark:text-white md:text-5xl md:leading-[1.05]">
                  No open roles right now
                </h2>
                <p className="mt-5 max-w-xl text-lead text-muted">
                  We still want to hear from designers and developers. Email your CV with a link to your work, say what kind of
                  work you want to do, and we&apos;ll be in touch when a role fits.
                </p>
                <a
                  href={cvMail}
                  className="mt-8 inline-flex min-h-[44px] items-center break-all font-display text-2xl font-semibold tracking-[-0.02em] text-dark-950 underline decoration-dark-900/20 decoration-2 underline-offset-[0.2em] transition-colors hover:decoration-current dark:text-white dark:decoration-white/25 md:text-4xl"
                >
                  {contact.email}
                </a>
              </>
            ) : (
              <>
                <h2 id="roles-title" className="font-display text-display-sm font-semibold text-dark-950 dark:text-white md:text-5xl">
                  Open roles
                </h2>
                {/* Each role: { title, place, type, desc } */}
                <ul className="mt-8">
                  {openRoles.map((role) => (
                    <li key={role.title} className="hairline flex flex-col gap-3 border-t py-6 md:flex-row md:items-center md:justify-between">
                      <div>
                        <h3 className="font-display text-2xl font-semibold text-dark-950 dark:text-white">{role.title}</h3>
                        <p className="mt-1 text-sm text-subtle">
                          {role.place}, {role.type}
                        </p>
                        {role.desc && <p className="mt-2 max-w-xl text-muted">{role.desc}</p>}
                      </div>
                      <a
                        href={`mailto:${contact.email}?subject=${encodeURIComponent(`Application: ${role.title}`)}`}
                        className="link inline-flex min-h-[44px] shrink-0 items-center gap-1.5"
                      >
                        Apply by email
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </section>

        <section aria-labelledby="culture-title" className="hairline mt-24 border-t pt-20 md:mt-32 md:pt-28">
          <h2 id="culture-title" className="font-display text-display-sm font-semibold text-dark-950 dark:text-white md:text-5xl">
            Working at SL
          </h2>
          <dl className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {culture.map((c) => (
              <div key={c.title} className="hairline border-t pt-5">
                <dt className="font-display text-xl font-semibold text-dark-950 dark:text-white">{c.title}</dt>
                <dd className="mt-2 text-muted">{c.desc}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-14 flex flex-wrap gap-x-10 gap-y-2">
            <Link to="/about" className="link inline-flex min-h-[44px] items-center gap-1.5">
              Meet the team
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link to="/products" className="link inline-flex min-h-[44px] items-center gap-1.5">
              See what we build
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  )
}
