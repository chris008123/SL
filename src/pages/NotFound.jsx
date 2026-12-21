import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import CoreFallback from '../three/CoreFallback'

// The same pages, in the same order and with the same names, as the menu.
const pages = [
  { name: 'Home', path: '/' },
  { name: 'About', path: '/about' },
  { name: 'Services', path: '/services' },
  { name: 'Work', path: '/products' },
  { name: 'Careers', path: '/careers' },
  { name: 'Blog', path: '/blog' },
  { name: 'Contact', path: '/contact' },
]

export default function NotFound() {
  return (
    <div className="relative overflow-x-clip">
      <CoreFallback className="pointer-events-none absolute -right-[18vw] -top-[10vw] h-[min(72vw,52rem)] w-[min(72vw,52rem)] opacity-30 dark:opacity-40 lg:-right-[8vw]" />

      <div className="container-custom relative pb-24 pt-32 md:pb-32 md:pt-40">
        <p className="text-sm font-medium text-subtle">Error 404</p>
        <h1 className="mt-3 font-display text-[clamp(3rem,8vw,7.5rem)] font-semibold leading-[0.92] tracking-[-0.05em] text-dark-950 dark:text-white">
          Page not found
        </h1>
        <p className="mt-6 max-w-xl text-lead text-muted">
          The address may be mistyped, or the page has moved. These are the pages on the site:
        </p>

        <nav aria-label="Site pages" className="mt-12 max-w-xl">
          <ul>
            {pages.map((p) => (
              <li key={p.path} className="hairline border-t last:border-b">
                <Link
                  to={p.path}
                  className="group flex min-h-[64px] items-center justify-between gap-4 font-display text-2xl font-semibold text-dark-950 transition-colors dark:text-white md:text-3xl"
                >
                  <span className="underline decoration-transparent decoration-2 underline-offset-[0.15em] transition-colors group-hover:decoration-current">
                    {p.name}
                  </span>
                  <ArrowRight
                    className="h-5 w-5 shrink-0 text-dark-400 transition-transform group-hover:translate-x-1 motion-reduce:transition-none dark:text-dark-500"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  )
}
