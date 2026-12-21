import { Link } from 'react-router-dom'
import Magnetic from '../../motion/Magnetic'

const VARIANTS = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  outline: 'btn-outline',
  ghost: 'btn-ghost',
}

const SIZES = {
  sm: 'min-h-[44px] px-4 text-sm',
  md: '',
  lg: 'min-h-[56px] px-8 text-base',
}

/**
 * The one button. Renders a router Link with `to`, an <a> with `href`, otherwise a <button>.
 * `magnetic` makes it lean toward the pointer (use it on one call to action per view).
 */
export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  to,
  href,
  magnetic = false,
  className = '',
  type = 'button',
  ...props
}) {
  const classes = `${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || ''} ${className}`

  let el
  if (to) {
    el = (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    )
  } else if (href) {
    const external = /^https?:/.test(href)
    el = (
      <a href={href} className={classes} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...props}>
        {children}
      </a>
    )
  } else {
    el = (
      <button type={type} className={classes} {...props}>
        {children}
      </button>
    )
  }

  return magnetic ? <Magnetic>{el}</Magnetic> : el
}
