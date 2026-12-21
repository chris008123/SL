import { useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Share2 } from 'lucide-react'
import Button from '../components/ui/Button'
import useSEO from '../hooks/useSEO'
import useActiveSection from '../hooks/useActiveSection'
import { gsap, useGSAP } from '../motion/gsap'
import { SITE_URL, SITE_NAME, NOT_FOUND_SEO } from '../seoConfig'
import { posts, AUTHOR, categoryLabel, categoryDot } from '../data/posts'

// ── Article text ─────────────────────────────────────────────────────
// posts.js stores each article in a small Markdown subset; this turns it into blocks.

const slugify = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

function parse(content) {
  const lines = content.trim().split('\n')
  const blocks = []
  const used = new Set()
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line) continue
    if (line.startsWith('## ')) {
      const text = line.slice(3)
      let id = slugify(text)
      while (used.has(id)) id += '-2'
      used.add(id)
      blocks.push({ type: 'h2', text, id })
    } else if (line.startsWith('### ')) {
      blocks.push({ type: 'h3', text: line.slice(4) })
    } else if (line.startsWith('- ') || /^\d+\.\s/.test(line)) {
      const ordered = !line.startsWith('- ')
      const items = []
      while (i < lines.length) {
        const l = lines[i].trim()
        if (ordered ? !/^\d+\.\s/.test(l) : !l.startsWith('- ')) break
        items.push(ordered ? l.replace(/^\d+\.\s*/, '') : l.slice(2))
        i++
      }
      i--
      blocks.push({ type: ordered ? 'ol' : 'ul', items })
    } else {
      blocks.push({ type: 'p', text: line })
    }
  }
  return blocks
}

// **bold** and `code` inside a line, as React nodes.
function Inline({ text }) {
  return text.split(/(\*\*.+?\*\*|`.+?`)/g).map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={i} className="font-semibold text-dark-950 dark:text-white">
          {part.slice(2, -2)}
        </strong>
      )
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code key={i} className="rounded-md bg-dark-900/[0.06] px-1.5 py-0.5 font-mono text-[0.88em] text-dark-950 dark:bg-white/10 dark:text-white">
          {part.slice(1, -1)}
        </code>
      )
    }
    return part
  })
}

function Block({ block }) {
  switch (block.type) {
    case 'h2':
      return (
        <h2 id={`${block.id}-title`} className="font-display text-2xl font-semibold tracking-[-0.02em] text-dark-950 first:mt-0 dark:text-white md:text-3xl">
          {block.text}
        </h2>
      )
    case 'h3':
      return <h3 className="mt-10 font-display text-xl font-semibold text-dark-950 dark:text-white">{block.text}</h3>
    case 'ul':
    case 'ol': {
      const List = block.type
      return (
        <List className={`mt-5 space-y-2.5 pl-6 text-[1.0625rem] leading-[1.75] text-dark-700 marker:text-dark-400 dark:text-dark-200 md:text-lg ${block.type === 'ul' ? 'list-disc' : 'list-decimal'}`}>
          {block.items.map((item, i) => (
            <li key={i} className="pl-1">
              <Inline text={item} />
            </li>
          ))}
        </List>
      )
    }
    default:
      return (
        <p className="mt-5 text-[1.0625rem] leading-[1.75] text-dark-700 first:mt-0 dark:text-dark-200 md:text-lg">
          <Inline text={block.text} />
        </p>
      )
  }
}

function Category({ category }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-subtle">
      <span className={`h-2 w-2 rounded-full ${categoryDot(category)}`} aria-hidden="true" />
      {categoryLabel(category)}
    </span>
  )
}

// ── Page ─────────────────────────────────────────────────────────────

export default function BlogPost() {
  const { id } = useParams()
  const post = posts.find((p) => String(p.id) === String(id))

  // SEO runs on every render (hooks can't be conditional), so it sits before the not-found return.
  const postPath = `/blog/${id}`
  useSEO(
    post
      ? {
          title: `${post.title} | ${SITE_NAME} Blog`,
          description: post.excerpt.length > 155 ? `${post.excerpt.slice(0, 152)}...` : post.excerpt,
          path: postPath,
          type: 'article',
          jsonLd: {
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: post.title,
            description: post.excerpt,
            author: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
            mainEntityOfPage: `${SITE_URL}${postPath}`,
            publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
          },
        }
      : { ...NOT_FOUND_SEO, path: postPath }
  )

  if (!post) return <ArticleNotFound />
  return <Article key={post.id} post={post} />
}

function Article({ post }) {
  const blocks = useMemo(() => parse(post.content), [post.content])
  const contents = useMemo(() => blocks.filter((b) => b.type === 'h2'), [blocks])
  // Each ## heading and the text under it become one section, so the "On this page" marker can
  // follow whole sections (a lone heading is too short for the band useActiveSection watches).
  const sections = useMemo(() => {
    const out = [{ id: null, blocks: [] }]
    blocks.forEach((b) => {
      if (b.type === 'h2') out.push({ id: b.id, blocks: [b] })
      else out[out.length - 1].blocks.push(b)
    })
    return out.filter((s) => s.blocks.length)
  }, [blocks])
  const contentIds = useMemo(() => contents.map((b) => b.id), [contents])
  const active = useActiveSection(contentIds)

  const pageRef = useRef(null)
  const bodyRef = useRef(null)
  const [shareNote, setShareNote] = useState('')

  // The bar along the top of the screen fills as you read. It follows the scroll position
  // exactly (no easing), so it stays on with reduced motion.
  useGSAP(
    () => {
      gsap.fromTo(
        '[data-progress]',
        { scaleX: 0 },
        { scaleX: 1, ease: 'none', scrollTrigger: { trigger: bodyRef.current, start: 'top 75%', end: 'bottom bottom', scrub: true } }
      )
    },
    { scope: pageRef }
  )

  const share = async () => {
    const url = window.location.href
    if (navigator.share) {
      try {
        await navigator.share({ title: post.title, url })
      } catch {
        // Closing the share sheet is not an error worth showing.
      }
      return
    }
    try {
      await navigator.clipboard.writeText(url)
      setShareNote('Link copied')
    } catch {
      setShareNote("Couldn't copy the link. Copy it from the address bar.")
    }
    window.setTimeout(() => setShareNote(''), 4000)
  }

  const related = [
    ...posts.filter((p) => p.id !== post.id && p.category === post.category),
    ...posts.filter((p) => p.id !== post.id && p.category !== post.category),
  ].slice(0, 3)

  return (
    <div ref={pageRef} className="relative overflow-x-clip">
      <div
        data-progress
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left scale-x-0 bg-primary-500 dark:bg-primary-300"
      />

      <div className="container-custom relative pb-24 pt-32 md:pb-32 md:pt-40">
        <Link to="/blog" className="link inline-flex min-h-[44px] items-center gap-1.5">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          All articles
        </Link>

        <header className="mt-8 max-w-4xl">
          <Category category={post.category} />
          <h1 className="mt-4 font-display text-[clamp(2.5rem,6vw,5.25rem)] font-semibold leading-[0.96] tracking-[-0.045em] text-dark-950 dark:text-white">
            {post.title}
          </h1>
          <p className="mt-6 max-w-2xl text-lead text-muted">{post.excerpt}</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-1">
            <p className="text-sm text-subtle">
              By the {AUTHOR}, {post.readTime}
            </p>
            <button type="button" onClick={share} className="link inline-flex min-h-[44px] items-center gap-1.5 text-sm">
              <Share2 className="h-4 w-4" aria-hidden="true" />
              Share
            </button>
            <p className="text-sm text-subtle" aria-live="polite">
              {shareNote}
            </p>
          </div>
        </header>

        <div className="hairline mt-12 border-t pt-12 md:mt-16 md:pt-16 lg:grid lg:grid-cols-12 lg:gap-10">
          {contents.length > 2 && (
            <nav aria-label="On this page" className="hidden lg:col-span-3 lg:block">
              <div className="sticky top-28">
                <p className="text-sm font-medium text-subtle">On this page</p>
                <ul className="mt-4 space-y-1 border-l border-dark-900/10 dark:border-white/10">
                  {contents.map((h) => {
                    const on = active === h.id
                    return (
                      <li key={h.id}>
                        <a
                          href={`#${h.id}`}
                          aria-current={on ? 'location' : undefined}
                          className={`-ml-px flex min-h-[44px] items-center border-l-2 py-1.5 pl-4 text-sm leading-snug transition-colors ${
                            on
                              ? 'border-dark-950 font-semibold text-dark-950 dark:border-white dark:text-white'
                              : 'border-transparent text-dark-600 hover:text-dark-950 dark:text-dark-300 dark:hover:text-white'
                          }`}
                        >
                          {h.text}
                        </a>
                      </li>
                    )
                  })}
                </ul>
              </div>
            </nav>
          )}

          <div ref={bodyRef} className="max-w-[68ch] lg:col-span-8 lg:col-start-5">
            {sections.map((section, s) =>
              section.id ? (
                <section key={section.id} id={section.id} aria-labelledby={`${section.id}-title`} className={s === 0 ? '' : 'mt-14'}>
                  {section.blocks.map((block, i) => (
                    <Block key={i} block={block} />
                  ))}
                </section>
              ) : (
                <div key="intro">
                  {section.blocks.map((block, i) => (
                    <Block key={i} block={block} />
                  ))}
                </div>
              )
            )}
          </div>
        </div>

        <section aria-labelledby="next-title" className="hairline mt-24 border-t pt-16 md:mt-32 md:pt-20">
          <h2 id="next-title" className="font-display text-display-sm font-semibold text-dark-950 dark:text-white md:text-5xl">
            Keep reading
          </h2>
          <ul className="mt-10">
            {related.map((r) => (
              <li key={r.id} className="group relative hairline border-t py-7 md:grid md:grid-cols-12 md:gap-10">
                <div className="md:col-span-3">
                  <Category category={r.category} />
                </div>
                <h3 className="mt-3 font-display text-2xl font-semibold leading-tight tracking-[-0.02em] text-dark-950 dark:text-white md:col-span-7 md:mt-0">
                  <Link
                    to={`/blog/${r.id}`}
                    className="underline decoration-transparent decoration-2 underline-offset-[0.15em] transition-colors after:absolute after:inset-0 group-hover:decoration-current"
                  >
                    {r.title}
                  </Link>
                </h3>
                <p className="mt-2 text-sm text-subtle md:col-span-2 md:mt-1 md:text-right">{r.readTime}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="help-title" className="mt-24 md:mt-32">
          <div className="card px-6 py-12 sm:px-10 md:px-14 md:py-16">
            <h2 id="help-title" className="max-w-2xl font-display text-display-sm font-semibold text-dark-950 dark:text-white md:text-5xl md:leading-[1.05]">
              Want help with this?
            </h2>
            <p className="mt-5 max-w-xl text-lead text-muted">
              Tell us what you&apos;re working on and we&apos;ll suggest how to approach it. The first consultation is free.
            </p>
            <Button to="/contact" size="lg" className="mt-8">
              Start a project
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Button>
          </div>
        </section>
      </div>
    </div>
  )
}

function ArticleNotFound() {
  return (
    <div className="container-custom pb-24 pt-32 md:pb-32 md:pt-40">
      <h1 className="font-display text-[clamp(2.5rem,6vw,5.25rem)] font-semibold leading-[0.96] tracking-[-0.045em] text-dark-950 dark:text-white">
        Article not found
      </h1>
      <p className="mt-6 max-w-xl text-lead text-muted">This article may have moved or been taken down.</p>
      <Link to="/blog" className="link mt-6 inline-flex min-h-[44px] items-center gap-1.5">
        See all articles
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </div>
  )
}
