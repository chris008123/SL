import { Link, useLocation } from 'react-router-dom'
import { Github, Twitter, Linkedin, Instagram, Mail, Phone, MapPin } from 'lucide-react'
import NewsletterSubscribe from './NewsletterSubscribe'
import Button from './ui/Button'
import SplitHeading from '../motion/SplitHeading'
import { pillars } from './Navbar'

const footerLinks = {
  Company: [
    { name: 'About us', path: '/about' },
    { name: 'Careers', path: '/careers' },
    { name: 'Blog', path: '/blog' },
    { name: 'Contact', path: '/contact' },
  ],
  Services: pillars.map(({ name, path, dot }) => ({ name, path, dot })),
  // Real projects only, like the Work page (the old product names were placeholders).
  Work: [
    { name: 'All projects', path: '/products' },
    { name: 'LodgeNest App', path: '/products#lodgenest' },
    { name: 'Miuzicly', path: '/products#miuzicly' },
    { name: 'Tutorly', path: '/products#tutorly' },
  ],
}

const socialLinks = [
  { name: 'GitHub', icon: Github, href: 'https://github.com/techsl9181-hue' },
  { name: 'X (Twitter)', icon: Twitter, href: 'https://x.com/TechSl72541/' },
  { name: 'LinkedIn', icon: Linkedin, href: 'https://www.linkedin.com/in/tech-sl-954995405/' },
  { name: 'Instagram', icon: Instagram, href: 'https://www.instagram.com/techsl9181/' },
]

export default function Footer() {
  const year = new Date().getFullYear()
  // Home ends with its own call to action, so the footer skips this one there.
  const isHome = useLocation().pathname === '/'

  return (
    <footer className="relative z-10 border-t hairline bg-[rgb(var(--surface))]">
      {/* Closing call to action (not on Home, which ends with its own) */}
      <div className={`container-custom grid gap-10 py-20 md:py-28 lg:items-end ${isHome ? 'lg:grid-cols-[1fr_1fr]' : 'lg:grid-cols-[1.4fr_1fr]'}`}>
        {isHome ? (
          <div>
            <p className="font-display text-display-sm font-semibold text-dark-950 dark:text-white">Get our newsletter</p>
            <p className="mt-3 max-w-md text-muted">Short notes on what we are building and what we learn. About once a month.</p>
          </div>
        ) : (
          <div>
            <SplitHeading
              as="p"
              className="font-display text-display-md font-semibold text-dark-950 dark:text-white md:text-display-lg lg:text-display-xl"
            >
              Have an idea? Let&apos;s build it together.
            </SplitHeading>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button to="/contact" size="lg" magnetic>
                Start a project
              </Button>
              <Button href="mailto:techsl9181@gmail.com" variant="secondary" size="lg">
                <Mail className="h-5 w-5" aria-hidden="true" />
                Email us
              </Button>
            </div>
          </div>
        )}
        <div className="card p-6 md:p-8">
          <NewsletterSubscribe
            title={isHome ? 'Subscribe' : 'Get our newsletter'}
            description={isHome ? 'Enter your email and we will send the next issue.' : 'Short notes on what we are building and what we learn. About once a month.'}
            source="footer"
            variant="minimal"
          />
        </div>
      </div>

      <div className="container-custom border-t hairline py-14">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-4 lg:grid-cols-5">
          <div className="col-span-2">
            <Link to="/" className="inline-flex h-11 items-center gap-3" aria-label="SL home">
              <img src="/favicon.svg" alt="" width="28" height="42" className="h-10 w-auto dark:brightness-125" />
              <span className="font-display text-xl font-semibold text-dark-950 dark:text-white">SL</span>
            </Link>
            <p className="mt-4 max-w-sm text-muted">
              Websites, apps, AI, secure cloud systems and hardware, built in Kumasi for clients in Ghana and abroad.
            </p>
            <ul className="mt-6 space-y-1 text-sm">
              <li>
                <a href="mailto:techsl9181@gmail.com" className="flex min-h-[44px] items-center gap-3 text-muted hover:text-primary-700 dark:hover:text-primary-300">
                  <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                  techsl9181@gmail.com
                </a>
              </li>
              <li className="flex min-h-[44px] flex-wrap items-center gap-x-3 text-muted">
                <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                <a href="tel:+233534555395" className="hover:text-primary-700 dark:hover:text-primary-300">+233 53 455 5395</a>
                <span aria-hidden="true">/</span>
                <a href="tel:+233547645984" className="hover:text-primary-700 dark:hover:text-primary-300">+233 54 764 5984</a>
              </li>
              <li className="flex min-h-[44px] items-center gap-3 text-muted">
                <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                Unity Hall Street, Kumasi, Ghana
              </li>
            </ul>
          </div>

          {Object.entries(footerLinks).map(([category, links]) => (
            <nav key={category} aria-label={category}>
              <h2 className="font-sans text-sm font-semibold text-dark-950 dark:text-white">{category}</h2>
              <ul className="mt-3">
                {links.map((link) => (
                  <li key={link.name}>
                    <Link
                      to={link.path}
                      className="flex min-h-[40px] items-center gap-2.5 text-sm text-muted transition-colors hover:text-dark-950 dark:hover:text-white"
                    >
                      {link.dot && <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${link.dot}`} aria-hidden="true" />}
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-14 flex flex-col-reverse items-start justify-between gap-6 border-t hairline pt-8 md:flex-row md:items-center">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-subtle">
            <span>© {year} SL. All rights reserved.</span>
            <Link to="/privacy" className="hover:text-dark-950 dark:hover:text-white">Privacy</Link>
            <Link to="/terms" className="hover:text-dark-950 dark:hover:text-white">Terms</Link>
            <Link to="/unsubscribe" className="hover:text-dark-950 dark:hover:text-white">Unsubscribe</Link>
          </div>
          <ul className="flex items-center gap-1">
            {socialLinks.map((social) => (
              <li key={social.name}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="grid h-11 w-11 place-items-center rounded-full text-dark-600 transition-colors hover:bg-dark-900/5 hover:text-dark-950 dark:text-dark-300 dark:hover:bg-white/10 dark:hover:text-white"
                  aria-label={`SL on ${social.name}`}
                >
                  <social.icon className="h-5 w-5" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  )
}
