/**
 * A raised surface. Entrances are handled by <Reveal> on the group, not per card,
 * so a grid arrives as one movement instead of a dozen.
 * `hover` lifts it on pointer hover; `as` changes the element (article, li, Link...).
 */
export default function Card({
  as: Tag = 'div',
  children,
  className = '',
  hover = false,
  padding = true,
  // `delay` is accepted for compatibility with older pages and ignored.
  // eslint-disable-next-line no-unused-vars
  delay,
  ...props
}) {
  return (
    <Tag className={`card ${padding ? 'p-6 md:p-8' : ''} ${hover ? 'card-hover' : ''} ${className}`} {...props}>
      {children}
    </Tag>
  )
}
