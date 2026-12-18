import { useState } from 'react'
import { Mail, Send, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react'
import { subscribeNewsletter } from '../services/newsletter'

/**
 * NewsletterSubscribe — Reusable subscription form component.
 *
 * @param {Object} props
 * @param {string} props.title - Heading text (default: "Stay Updated")
 * @param {string} props.description - Subtitle text
 * @param {string} props.source - Tracking source identifier (default: "website")
 * @param {string} props.variant - 'default' | 'minimal' styling preset
 */
export default function NewsletterSubscribe({
  title = 'Stay Updated',
  description = 'Subscribe to our newsletter and get the latest tech insights delivered to your inbox.',
  source = 'website',
  variant = 'default',
}) {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState({ type: null, message: '' })
  const [hpInput] = useState('') // Honeypot anti-spam field (empty for humans)

  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!email || !isValidEmail) {
      setStatus({ type: 'error', message: 'Please enter a valid email address.' })
      return
    }

    setLoading(true)
    setStatus({ type: null, message: '' })

    try {
      const result = await subscribeNewsletter(email, source)
      setStatus({ type: 'success', message: result.message })
      setEmail('')
    } catch (error) {
      // Determine user-friendly message based on HTTP status
      let message = error.message || 'An unexpected error occurred. Please try again.'

      if (error.status === 409) {
        message = 'This email is already subscribed to our newsletter.'
      } else if (error.status === 429) {
        message = 'Too many subscription attempts. Please wait a moment and try again.'
      } else if (error.status === 400) {
        // Validation error — Brevo or Joi should have provided specific message
        // Keep error.message as is
      } else if (error.status >= 500) {
        message = 'Service temporarily unavailable. Please try again in a few minutes.'
      }

      setStatus({ type: 'error', message })
    } finally {
      setLoading(false)
    }
  }

  // Styling variants. 'minimal' sits on a normal surface (footer card); 'default' on a dark or brand panel.
  const containerClasses = variant === 'minimal' ? '' : 'max-w-xl mx-auto text-center'
  const headingClass = variant === 'minimal'
    ? 'font-display text-xl font-semibold mb-2 text-dark-950 dark:text-white'
    : 'font-display text-3xl md:text-4xl font-semibold mb-4 text-white'
  const subtextClass = variant === 'minimal' ? 'text-sm text-muted mb-5' : 'text-lg text-white/80 mb-8'
  const inputClass = variant === 'minimal'
    ? 'min-h-[48px] pl-5 pr-11 rounded-full bg-dark-900/[0.04] ring-1 ring-inset ring-dark-900/10 text-dark-950 placeholder:text-dark-500 dark:bg-white/5 dark:ring-white/15 dark:text-white dark:placeholder:text-dark-400 focus:outline-none focus:ring-2 focus:ring-primary-500'
    : 'min-h-[52px] pl-6 pr-11 rounded-full bg-white/10 ring-1 ring-inset ring-white/25 text-white placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-white'
  const buttonClass = variant === 'minimal'
    ? 'btn-primary whitespace-nowrap'
    : 'btn whitespace-nowrap bg-white text-dark-950 hover:bg-white/90 min-h-[52px] px-8'
  const statusSuccessClass = variant === 'minimal'
    ? 'mt-3 rounded-2xl p-3 text-sm bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30'
    : 'mt-4 rounded-2xl p-4 text-sm bg-emerald-500/20 ring-1 ring-emerald-300/60 text-white'
  const statusErrorClass = variant === 'minimal'
    ? 'mt-3 rounded-2xl p-3 text-sm bg-red-50 text-red-800 ring-1 ring-red-200 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-500/30'
    : 'mt-4 rounded-2xl p-4 text-sm bg-red-500/20 ring-1 ring-red-300/60 text-white'

  return (
    <div className={containerClasses}>
      <h2 className={headingClass}>{title}</h2>
      <p className={subtextClass}>{description}</p>

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
        {/* Email Input */}
        <div className="flex-1 relative">
          <input
            type="email"
            name="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            disabled={loading}
            aria-label="Email address"
            required
            spellCheck={false}
            className={`w-full ${inputClass}`}
          />
          <Mail className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-400" aria-hidden="true" />
        </div>

        {/* Honeypot (invisible to humans) */}
        <div style={{ position: 'absolute', left: '-9999px', top: '-9999px' }}>
          <input
            type="text"
            name="hp_input"
            value={hpInput}
            readOnly
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading || !isValidEmail}
          className={buttonClass}
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              Subscribing...
            </>
          ) : (
            <>
              <Send className="w-4 h-4" aria-hidden="true" />
              Subscribe
            </>
          )}
        </button>
      </form>

      {/* Status Message */}
      {status.type && (
        <div
          className={status.type === 'success' ? statusSuccessClass : statusErrorClass}
          role="alert"
        >
          {status.type === 'success' ? (
            <CheckCircle2 className="inline w-4 h-4 mr-2" />
          ) : (
            <AlertCircle className="inline w-4 h-4 mr-2" />
          )}
          {status.message}
        </div>
      )}
    </div>
  )
}
