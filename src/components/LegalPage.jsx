import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import useActiveSection from '../hooks/useActiveSection'

// Shared layout for Privacy and Terms: a quiet page with a contents list on wide screens.
// The wording of each policy lives in its page file and is SL's own; this only lays it out.

const slugify = (text) =>
  text
    .replace(/^\d+\.\s*/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

export default function LegalPage({ title, updated, intro, sections, question, email }) {
  const withIds = useMemo(() => sections.map((s) => ({ ...s, id: slugify(s.title) })), [sections])
  const ids = useMemo(() => withIds.map((s) => s.id), [withIds])
  const active = useActiveSection(ids)

  return (
    <div className="container-custom relative pb-24 pt-32 md:pb-32 md:pt-40">
      <h1 className="font-display text-[clamp(2.75rem,6vw,5rem)] font-semibold leading-[0.95] tracking-[-0.045em] text-dark-950 dark:text-white">
        {title}
      </h1>
      <p className="mt-4 text-sm text-subtle">{updated}</p>
      <p className="mt-6 max-w-3xl text-lead text-muted">{intro}</p>

      <div className="hairline mt-12 border-t pt-12 md:mt-16 md:pt-16 lg:grid lg:grid-cols-12 lg:gap-10">
        <nav aria-label="Contents" className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-28">
            <p className="text-sm font-medium text-subtle">Contents</p>
            <ul className="mt-4 space-y-1 border-l border-dark-900/10 dark:border-white/10">
              {withIds.map((s) => {
                const on = active === s.id
                return (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      aria-current={on ? 'location' : undefined}
                      className={`-ml-px flex min-h-[44px] items-center border-l-2 py-1.5 pl-4 text-sm leading-snug transition-colors ${
                        on
                          ? 'border-dark-950 font-semibold text-dark-950 dark:border-white dark:text-white'
                          : 'border-transparent text-dark-600 hover:text-dark-950 dark:text-dark-300 dark:hover:text-white'
                      }`}
                    >
                      {s.title}
                    </a>
                  </li>
                )
              })}
            </ul>
          </div>
        </nav>

        <div className="max-w-[68ch] lg:col-span-8 lg:col-start-5">
          {withIds.map((s, i) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className={i === 0 ? '' : 'mt-14'}>
              <h2 id={`${s.id}-title`} className="font-display text-2xl font-semibold tracking-[-0.02em] text-dark-950 dark:text-white">
                {s.title}
              </h2>
              <ul className="mt-5 list-disc space-y-2.5 pl-6 leading-[1.7] text-dark-700 marker:text-dark-400 dark:text-dark-200">
                {s.content.map((item) => (
                  <li key={item} className="pl-1">
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          ))}

          <section aria-labelledby="questions-title" className="hairline mt-16 border-t pt-12">
            <h2 id="questions-title" className="font-display text-2xl font-semibold tracking-[-0.02em] text-dark-950 dark:text-white">
              {question}
            </h2>
            <a
              href={`mailto:${email}`}
              className="mt-4 inline-flex min-h-[44px] items-center break-all font-display text-xl font-semibold text-dark-950 underline decoration-dark-900/20 decoration-2 underline-offset-[0.2em] transition-colors hover:decoration-current dark:text-white dark:decoration-white/25 md:text-2xl"
            >
              {email}
            </a>
            <p className="mt-2">
              <Link to="/contact" className="link inline-flex min-h-[44px] items-center gap-1.5">
                Or use the contact form
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
