import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import Button from '../components/ui/Button'
import CoreFallback from '../three/CoreFallback'
import { contact, formServices, formBudgets } from '../data/contact'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

const EMPTY = { name: '', email: '', company: '', service: '', budget: '', message: '' }

// Shown on the budget buttons; the values sent stay as the backend has always received them.
const budgetLabel = (b) => b.replace(/\s*-\s*/, ' to ').replace(/K/g, 'k')

// The same rules the backend checks, so mistakes show next to the field before anything is sent.
function validate(d) {
  const errors = {}
  if (d.name.trim().length < 2) errors.name = 'Enter your name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())) errors.email = 'Enter an email address, like name@company.com.'
  if (!d.service) errors.service = 'Choose the service you need.'
  const length = d.message.trim().length
  if (length < 10) errors.message = 'Describe the project in at least 10 characters.'
  else if (length > 2000) errors.message = 'Keep the description under 2,000 characters.'
  return errors
}

const FIELD_ORDER = ['name', 'email', 'service', 'message']

function Field({ id, label, optional = false, hint, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="flex items-baseline justify-between gap-3 text-sm font-medium text-dark-800 dark:text-dark-100">
        <span>{label}</span>
        {optional && <span className="text-xs font-normal text-subtle">Optional</span>}
      </label>
      <div className="mt-2">{children}</div>
      {error ? (
        <p id={`${id}-error`} className="mt-2 text-sm font-medium text-red-700 dark:text-red-400">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="mt-2 text-sm text-subtle">
            {hint}
          </p>
        )
      )}
    </div>
  )
}

// aria props for a field: points at its error or hint, and marks it invalid.
const describe = (id, errors, hasHint = false) => ({
  'aria-invalid': errors[id] ? 'true' : undefined,
  'aria-describedby': errors[id] ? `${id}-error` : hasHint ? `${id}-hint` : undefined,
})

export default function Contact() {
  // "Ask about" links on the Services page pass the service, e.g. /contact?service=Cybersecurity.
  const [params] = useSearchParams()
  const [data, setData] = useState(() => {
    const asked = params.get('service')
    return formServices.includes(asked) ? { ...EMPTY, service: asked } : EMPTY
  })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | sending | sent | failed
  const [failure, setFailure] = useState('')
  const [sentTo, setSentTo] = useState(null)
  const formRef = useRef(null)
  const sentRef = useRef(null)

  useEffect(() => {
    if (status === 'sent') sentRef.current?.focus()
  }, [status])

  const update = (e) => {
    const next = { ...data, [e.target.name]: e.target.value }
    setData(next)
    // Once a field has shown an error, clear it as soon as the entry is fixed.
    if (errors[e.target.name]) {
      const again = validate(next)
      setErrors((prev) => ({ ...prev, [e.target.name]: again[e.target.name] }))
    }
  }

  const submit = async (e) => {
    e.preventDefault()
    const found = validate(data)
    setErrors(found)
    const first = FIELD_ORDER.find((k) => found[k])
    if (first) {
      formRef.current?.elements[first]?.focus()
      return
    }

    setStatus('sending')
    setFailure('')
    try {
      const response = await fetch(`${API_URL}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const body = await response.json().catch(() => ({}))
      if (!response.ok) {
        const error = new Error(body.errors ? body.errors.join(' ') : body.message || '')
        error.fromServer = true
        throw error
      }
      setSentTo({ name: data.name.trim().split(/\s+/)[0], email: data.email.trim() })
      setData(EMPTY)
      setStatus('sent')
    } catch (err) {
      // Only the server's own wording is shown; a dropped connection gets the plain sentence below.
      setFailure(err.fromServer ? err.message : '')
      setStatus('failed')
    }
  }

  const sending = status === 'sending'

  return (
    <div className="relative overflow-hidden">
      <CoreFallback className="pointer-events-none absolute -right-[18vw] -top-[10vw] h-[min(72vw,52rem)] w-[min(72vw,52rem)] opacity-30 dark:opacity-40 lg:-right-[8vw]" />

      <div className="container-custom relative pb-24 pt-32 md:pb-32 md:pt-40">
        <h1 className="font-display text-[clamp(3rem,8vw,7.5rem)] font-semibold leading-[0.92] tracking-[-0.05em] text-dark-950 dark:text-white">
          Start a project
        </h1>
        <p className="mt-6 max-w-xl text-lead text-muted">
          Tell us what you need. The first consultation is free, and we reply within 24 hours.
        </p>

        <div className="mt-14 grid gap-16 lg:mt-20 lg:grid-cols-12 lg:gap-12">
          {/* The form comes first for screen readers and on phones; on wide screens it sits on the right. */}
          <section aria-labelledby="form-title" className="lg:col-span-7 lg:col-start-6 lg:row-start-1">
            <div className="card p-6 sm:p-8 md:p-10">
              {status === 'sent' ? (
                <div className="py-6">
                  <h2
                    id="form-title"
                    ref={sentRef}
                    tabIndex={-1}
                    className="font-display text-display-sm font-semibold text-dark-950 outline-none dark:text-white"
                  >
                    Message sent
                  </h2>
                  <p className="mt-4 max-w-md text-lead text-muted">
                    Thanks, {sentTo?.name}. We&apos;ll reply to {sentTo?.email} within 24 hours.
                  </p>
                  <Button variant="secondary" className="mt-8" onClick={() => setStatus('idle')}>
                    Send another message
                  </Button>
                </div>
              ) : (
                <>
                  <h2 id="form-title" className="font-display text-2xl font-semibold text-dark-950 dark:text-white">
                    Send a message
                  </h2>
                  <form ref={formRef} onSubmit={submit} noValidate className="mt-8 grid gap-6">
                    <div className="grid gap-6 md:grid-cols-2">
                      <Field id="name" label="Your name" error={errors.name}>
                        <input
                          id="name"
                          name="name"
                          type="text"
                          autoComplete="name"
                          value={data.name}
                          onChange={update}
                          className="field"
                          {...describe('name', errors)}
                        />
                      </Field>
                      <Field id="email" label="Email" error={errors.email}>
                        <input
                          id="email"
                          name="email"
                          type="email"
                          inputMode="email"
                          autoComplete="email"
                          value={data.email}
                          onChange={update}
                          className="field"
                          {...describe('email', errors)}
                        />
                      </Field>
                    </div>

                    <div className="grid gap-6 md:grid-cols-2">
                      <Field id="company" label="Company" optional>
                        <input
                          id="company"
                          name="company"
                          type="text"
                          autoComplete="organization"
                          value={data.company}
                          onChange={update}
                          className="field"
                        />
                      </Field>
                      <Field id="service" label="Service" error={errors.service}>
                        <select
                          id="service"
                          name="service"
                          value={data.service}
                          onChange={update}
                          className="field appearance-auto"
                          {...describe('service', errors)}
                        >
                          <option value="">Choose a service</option>
                          {formServices.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </Field>
                    </div>

                    <fieldset>
                      <legend className="flex w-full items-baseline justify-between gap-3 text-sm font-medium text-dark-800 dark:text-dark-100">
                        <span>Budget</span>
                        <span className="text-xs font-normal text-subtle">Optional</span>
                      </legend>
                      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-5">
                        {[...formBudgets, ''].map((b) => (
                          <label key={b || 'unsure'} className="cursor-pointer">
                            <input
                              type="radio"
                              name="budget"
                              value={b}
                              checked={data.budget === b}
                              onChange={update}
                              className="peer sr-only"
                            />
                            <span className="flex min-h-[48px] items-center justify-center rounded-xl px-3 text-center text-sm text-dark-700 ring-1 ring-dark-900/15 transition-colors peer-checked:bg-primary-600 peer-checked:font-semibold peer-checked:text-white peer-checked:ring-primary-600 peer-focus-visible:ring-2 peer-focus-visible:ring-primary-600 dark:text-dark-200 dark:ring-white/15 dark:peer-checked:bg-primary-400 dark:peer-checked:text-dark-950 dark:peer-checked:ring-primary-400 dark:peer-focus-visible:ring-primary-300">
                              {b ? budgetLabel(b) : 'Not sure yet'}
                            </span>
                          </label>
                        ))}
                      </div>
                    </fieldset>

                    <Field
                      id="message"
                      label="About the project"
                      hint="What it should do, who will use it, and when you need it."
                      error={errors.message}
                    >
                      <textarea
                        id="message"
                        name="message"
                        rows={6}
                        value={data.message}
                        onChange={update}
                        className="field resize-y"
                        {...describe('message', errors, true)}
                      />
                    </Field>

                    {status === 'failed' && (
                      <div role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800 ring-1 ring-red-200 dark:bg-red-950/40 dark:text-red-200 dark:ring-red-900">
                        <p className="font-semibold">Your message didn&apos;t send.</p>
                        <p className="mt-1">
                          {failure ? `${failure} ` : 'Check your connection and try again. '}
                          You can also email us at{' '}
                          <a href={`mailto:${contact.email}`} className="font-semibold underline underline-offset-2">
                            {contact.email}
                          </a>
                          .
                        </p>
                      </div>
                    )}

                    <div>
                      <Button type="submit" size="lg" disabled={sending} aria-disabled={sending}>
                        {sending ? 'Sending…' : 'Send message'}
                        {!sending && <ArrowRight className="h-5 w-5" aria-hidden="true" />}
                      </Button>
                    </div>
                  </form>
                </>
              )}
            </div>
          </section>

          {/* Direct ways in, set large: most people want the email or a number. */}
          <aside aria-labelledby="direct-title" className="lg:col-span-5 lg:col-start-1 lg:row-start-1">
            <h2 id="direct-title" className="font-display text-2xl font-semibold text-dark-950 dark:text-white">
              Or reach us directly
            </h2>
            <dl className="mt-8 grid gap-8">
              <div>
                <dt className="text-sm text-subtle">Email</dt>
                <dd className="mt-1">
                  <a
                    href={`mailto:${contact.email}`}
                    className="inline-flex min-h-[44px] items-center break-all font-display text-2xl font-semibold tracking-[-0.02em] text-dark-950 underline decoration-dark-900/20 decoration-2 underline-offset-[0.2em] transition-colors hover:decoration-current dark:text-white dark:decoration-white/25 md:text-3xl"
                  >
                    {contact.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-sm text-subtle">Phone</dt>
                {contact.phones.map((p) => (
                  <dd key={p.href}>
                    <a
                      href={p.href}
                      className="inline-flex min-h-[44px] items-center font-display text-2xl font-semibold tracking-[-0.02em] text-dark-950 underline decoration-dark-900/20 decoration-2 underline-offset-[0.2em] transition-colors hover:decoration-current dark:text-white dark:decoration-white/25 md:text-3xl"
                    >
                      {p.label}
                    </a>
                  </dd>
                ))}
              </div>
              <div>
                <dt className="text-sm text-subtle">Office</dt>
                <dd className="mt-1 text-lead text-dark-900 dark:text-dark-50">
                  {contact.office}, {contact.country}
                </dd>
                <dd className="text-muted">{contact.hours}</dd>
                <dd>
                  <a href={contact.mapUrl} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-[44px] items-center gap-1.5">
                    Open in Google Maps
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-sm text-subtle">Elsewhere</dt>
                <dd className="mt-1 flex flex-wrap gap-x-6">
                  {contact.social.map((s) => (
                    <a
                      key={s.name}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link inline-flex min-h-[44px] items-center"
                    >
                      {s.name}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ))}
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      </div>
    </div>
  )
}
