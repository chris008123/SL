import SplitHeading from '../../motion/SplitHeading'
import Reveal from '../../motion/Reveal'

/**
 * Section title + optional supporting line.
 * The old `badge` eyebrow is not shown: it repeated the title in smaller words.
 * Pass `kicker` only when it adds information the title does not (a count, a date, a place).
 */
export default function SectionHeading({
  title,
  subtitle,
  kicker,
  align = 'left',
  as = 'h2',
  className = '',
  // eslint-disable-next-line no-unused-vars
  badge,
}) {
  const centered = align === 'center'

  return (
    <div className={`mb-12 md:mb-16 ${centered ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'} ${className}`}>
      {kicker && <p className="kicker mb-4">{kicker}</p>}
      <SplitHeading
        as={as}
        className="font-display text-display-sm font-semibold text-dark-950 dark:text-white md:text-display-md"
      >
        {title}
      </SplitHeading>
      {subtitle && (
        <Reveal as="p" delay={0.15} y={16} className={`mt-5 text-lead text-muted ${centered ? 'mx-auto' : ''} max-w-2xl`}>
          {subtitle}
        </Reveal>
      )}
    </div>
  )
}
