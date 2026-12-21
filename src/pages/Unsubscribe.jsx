import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Loader2 } from 'lucide-react'
import Button from '../components/ui/Button'
import { unsubscribeNewsletter } from '../services/newsletter'
import { contact } from '../data/contact'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function Unsubscribe() {
  const [email, setEmail] = useState('')
  const [fieldError, setFieldError] = useState('')
  const [sendError, setSendError] = useState(null)
  const [done, setDone] = useState('')
  const [loading, setLoading] = useState(false)
  const inputRef = useRef(null)
  const doneRef = useRef(null)

  const submit = async (e) => {
    e.preventDefault()
    const value = email.trim()
    if (!EMAIL.test(value)) {
      setFieldError('Enter the email address you subscribed with, like name@example.com.')
      inputRef.current?.focus()
      return
    }
    setFieldError('')
    setSendError(null)
    setLoading(true)
    try {
      await unsubscribeNewsletter(value)
      setDone(value)
      requestAnimationFrame(() => doneRef.current?.focus())
    } catch (err) {
      // err.status is set only when the server answered; anything else is a network problem.
      setSendError(err.status ? err.message : "We couldn't reach our server. Check your connection and try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container-custom pb-24 pt-32 md:pb-32 md:pt-40">
      <div className="max-w-xl">
        <h1 className="font-display text-[clamp(2.75rem,6vw,5rem)] font-semibold leading-[0.95] tracking-[-0.045em] text-dark-950 dark:text-white">
          Unsubscribe
        </h1>

        {done ? (
          <div className="mt-8">
            <h2 ref={doneRef} tabIndex={-1} className="font-display text-2xl font-semibold text-dark-950 outline-none dark:text-white">
              You&apos;re unsubscribed
            </h2>
            <p className="mt-3 text-lead text-muted">
              We won&apos;t send the newsletter to <span className="font-medium text-dark-950 dark:text-white">{done}</span> any more.
            </p>
            <Link to="/" className="link mt-6 inline-flex min-h-[44px] items-center gap-1.5">
              Go to the home page
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <>
            <p className="mt-6 text-lead text-muted">
              Enter the email address you subscribed with and we&apos;ll stop sending you the newsletter.
            </p>

            <form onSubmit={submit} noValidate className="mt-10">
              <label htmlFor="unsubscribe-email" className="block text-sm font-medium text-dark-950 dark:text-white">
                Email address
              </label>
              <input
                ref={inputRef}
                id="unsubscribe-email"
                type="email"
                name="email"
                autoComplete="email"
                spellCheck={false}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (fieldError) setFieldError('')
                }}
                aria-invalid={fieldError ? 'true' : undefined}
                aria-describedby={fieldError ? 'unsubscribe-email-error' : undefined}
                className="field mt-2"
              />
              {fieldError && (
                <p id="unsubscribe-email-error" className="mt-2 text-sm text-red-700 dark:text-red-300">
                  {fieldError}
                </p>
              )}

              <Button type="submit" size="lg" disabled={loading} className="mt-6 w-full sm:w-auto">
                {loading && <Loader2 className="h-5 w-5 animate-spin motion-reduce:animate-none" aria-hidden="true" />}
                {loading ? 'Unsubscribing' : 'Unsubscribe'}
              </Button>
            </form>

            {sendError && (
              <div role="alert" className="mt-6 rounded-2xl bg-red-50 p-4 text-sm text-red-800 ring-1 ring-red-200 dark:bg-red-500/10 dark:text-red-200 dark:ring-red-500/30">
                <p>{sendError}</p>
                <p className="mt-1">
                  Or email{' '}
                  <a href={`mailto:${contact.email}?subject=${encodeURIComponent('Unsubscribe')}`} className="font-semibold underline">
                    {contact.email}
                  </a>{' '}
                  and we&apos;ll remove you.
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
