import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Search, X } from 'lucide-react'
import CoreFallback from '../three/CoreFallback'
import NewsletterSubscribe from '../components/NewsletterSubscribe'
import { posts, AUTHOR, FEATURED_ID, CATEGORY, categoryLabel, categoryDot } from '../data/posts'

const featured = posts.find((p) => p.id === FEATURED_ID)

// Filter buttons: every category that has posts, in the order CATEGORY lists them.
const categories = (() => {
  const counts = {}
  posts.forEach((p) => (counts[p.category] = (counts[p.category] || 0) + 1))
  const order = Object.keys(CATEGORY)
  const rank = (c) => (order.includes(c) ? order.indexOf(c) : order.length)
  return Object.entries(counts).sort(([a], [b]) => rank(a) - rank(b))
})()

function Category({ category }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-subtle">
      <span className={`h-2 w-2 rounded-full ${categoryDot(category)}`} aria-hidden="true" />
      {categoryLabel(category)}
    </span>
  )
}

export default function Blog() {
  const [filter, setFilter] = useState('All')
  const [query, setQuery] = useState('')

  const q = query.trim().toLowerCase()
  const browsing = filter === 'All' && !q

  const shown = useMemo(
    () =>
      posts.filter((post) => {
        // The featured guide has its own block while nothing is filtered.
        if (browsing && post.id === FEATURED_ID) return false
        if (filter !== 'All' && post.category !== filter) return false
        if (!q) return true
        return [post.title, post.excerpt, categoryLabel(post.category), ...post.tags].some((t) => t.toLowerCase().includes(q))
      }),
    [browsing, filter, q]
  )

  const reset = () => {
    setFilter('All')
    setQuery('')
  }

  return (
    <div className="relative overflow-x-clip">
      <CoreFallback className="pointer-events-none absolute -right-[18vw] -top-[10vw] h-[min(72vw,52rem)] w-[min(72vw,52rem)] opacity-30 dark:opacity-40 lg:-right-[8vw]" />

      <div className="container-custom relative pb-24 pt-32 md:pb-32 md:pt-40">
        <h1 className="font-display text-[clamp(3rem,8vw,7.5rem)] font-semibold leading-[0.92] tracking-[-0.05em] text-dark-950 dark:text-white">
          Blog
        </h1>
        <p className="mt-6 max-w-2xl text-lead text-muted">
          Guides from the SL team on building websites and apps, using AI and data, hosting in the cloud and keeping
          systems secure.
        </p>

        {browsing && featured && (
          <article aria-labelledby="featured-title" className="relative mt-16 max-w-4xl md:mt-24">
            <Category category={featured.category} />
            <h2
              id="featured-title"
              className="mt-4 font-display text-[clamp(2.25rem,5vw,4.25rem)] font-semibold leading-[0.98] tracking-[-0.04em] text-dark-950 dark:text-white"
            >
              <Link
                to={`/blog/${featured.id}`}
                className="underline decoration-transparent decoration-2 underline-offset-[0.12em] transition-colors hover:decoration-current"
              >
                {featured.title}
              </Link>
            </h2>
            <p className="mt-5 max-w-2xl text-lead text-muted">{featured.excerpt}</p>
            <p className="mt-5 text-sm text-subtle">
              By the {AUTHOR}, {featured.readTime}
            </p>
            <Link
              to={`/blog/${featured.id}`}
              className="link mt-3 inline-flex min-h-[44px] items-center gap-1.5"
            >
              Read the guide
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </article>
        )}

        <section aria-labelledby="all-title" className="hairline mt-24 border-t pt-16 md:mt-32 md:pt-24">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <h2 id="all-title" className="font-display text-display-sm font-semibold text-dark-950 dark:text-white md:text-5xl">
              {browsing ? 'More articles' : 'Articles'}
            </h2>

            <form role="search" onSubmit={(e) => e.preventDefault()} className="relative w-full lg:max-w-sm">
              <label htmlFor="blog-search" className="sr-only">
                Search articles
              </label>
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-dark-400" aria-hidden="true" />
              <input
                id="blog-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search articles"
                autoComplete="off"
                className="field w-full rounded-full pl-12 pr-12 [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-dark-500 transition-colors hover:text-dark-950 dark:text-dark-300 dark:hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                  <span className="sr-only">Clear search</span>
                </button>
              )}
            </form>
          </div>

          <div role="group" aria-label="Show articles by topic" className="-mx-1 mt-8 flex flex-wrap gap-2">
            {[['All', posts.length], ...categories].map(([value, count]) => {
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
                  {value !== 'All' && <span className={`h-2 w-2 rounded-full ${categoryDot(value)}`} aria-hidden="true" />}
                  {value === 'All' ? 'All' : categoryLabel(value)}
                  <span className={`tabular-nums ${on ? 'opacity-70' : 'text-subtle'}`}>{count}</span>
                </button>
              )
            })}
          </div>

          <p className="sr-only" aria-live="polite">
            {browsing ? '' : `${shown.length} ${shown.length === 1 ? 'article' : 'articles'} found`}
          </p>

          {shown.length === 0 ? (
            <div className="mt-12 border-t border-dark-900/10 py-16 dark:border-white/10">
              <p className="text-lead text-dark-950 dark:text-white">
                No articles match {q ? <>&ldquo;{query.trim()}&rdquo;</> : 'this topic'}
                {q && filter !== 'All' ? ` in ${categoryLabel(filter)}` : ''}.
              </p>
              <button type="button" onClick={reset} className="link mt-3 inline-flex min-h-[44px] items-center">
                Show all articles
              </button>
            </div>
          ) : (
            <ul className="mt-12">
              {shown.map((post) => (
                <li key={post.id} className="group relative hairline border-t py-8 md:grid md:grid-cols-12 md:gap-10 md:py-10">
                  <div className="md:col-span-3">
                    <Category category={post.category} />
                  </div>
                  <div className="mt-3 md:col-span-7 md:mt-0">
                    <h3 className="font-display text-2xl font-semibold leading-tight tracking-[-0.02em] text-dark-950 dark:text-white md:text-3xl">
                      {/* The link covers the whole row, so the row is one large target. */}
                      <Link
                        to={`/blog/${post.id}`}
                        className="underline decoration-transparent decoration-2 underline-offset-[0.15em] transition-colors after:absolute after:inset-0 group-hover:decoration-current"
                      >
                        {post.title}
                      </Link>
                    </h3>
                    <p className="mt-3 max-w-xl text-muted">{post.excerpt}</p>
                  </div>
                  <p className="mt-3 text-sm text-subtle md:col-span-2 md:mt-1 md:text-right">{post.readTime}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-label="Newsletter" className="mt-24 md:mt-32">
          <div className="card max-w-3xl px-6 py-10 sm:px-10 md:px-12 md:py-12">
            <NewsletterSubscribe
              title="Get new articles by email"
              description="We'll email you when we publish a new guide. You can unsubscribe at any time."
              source="blog"
              variant="minimal"
            />
          </div>
        </section>
      </div>
    </div>
  )
}
