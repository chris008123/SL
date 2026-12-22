import { ArrowRight, Mail } from 'lucide-react'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import SectionHeading from '../components/ui/SectionHeading'
import SplitHeading from '../motion/SplitHeading'
import Reveal from '../motion/Reveal'
import CountUp from '../motion/CountUp'
import TiltCard from '../motion/TiltCard'
import Parallax from '../motion/Parallax'
import { pillars } from '../components/Navbar'

const surfaces = [
  { name: 'Surface', light: '#F8FAFC', dark: '#020617', note: 'Page background' },
  { name: 'Raised', light: '#FFFFFF', dark: '#0F172A', note: 'Cards and panels' },
  { name: 'Ink', light: '#020617', dark: '#F8FAFC', note: 'Headings and body text' },
  { name: 'Muted', light: '#475569', dark: '#CBD5E1', note: 'Secondary text, 7.2:1 / 13.6:1' },
  { name: 'Action', light: '#0369A1', dark: '#38BDF8', note: 'Buttons and links, 5.7:1 / 9.4:1' },
  { name: 'Brand accent', light: '#C026D3', dark: '#E879F9', note: 'Brand gradient only' },
]

const pillarSwatches = [
  { name: 'Web', base: '#F97316', ink: '#C2410C', glow: '#FB923C' },
  { name: 'AI', base: '#3B82F6', ink: '#1D4ED8', glow: '#60A5FA' },
  { name: 'Cloud', base: '#22C55E', ink: '#15803D', glow: '#4ADE80' },
  { name: 'Security', base: '#A855F7', ink: '#7E22CE', glow: '#C084FC' },
  { name: 'Hardware', base: '#EC4899', ink: '#BE185D', glow: '#F472B6' },
]

const typeScale = [
  { cls: 'text-display-2xl', label: 'Display 2XL, 96' },
  { cls: 'text-display-xl', label: 'Display XL, 76' },
  { cls: 'text-display-lg', label: 'Display L, 60' },
  { cls: 'text-display-md', label: 'Display M, 48' },
  { cls: 'text-display-sm', label: 'Display S, 38' },
]

function Block({ title, children }) {
  return (
    <section className="border-t hairline py-16">
      <h2 className="mb-8 font-sans text-sm font-semibold text-subtle">{title}</h2>
      {children}
    </section>
  )
}

export default function Styleguide() {
  return (
    <div className="container-custom pb-24 pt-36">
      <SplitHeading as="h1" immediate className="text-display-md font-semibold md:text-display-xl">
        SL design system
      </SplitHeading>
      <p className="mb-16 mt-6 max-w-2xl text-lead text-muted">
        Tokens, components and motion used across the redesign. Switch the theme in the header to check both
        appearances.
      </p>

      <Block title="Colour roles">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {surfaces.map((c) => (
            <div key={c.name} className="card overflow-hidden">
              <div className="flex h-20">
                <div className="flex-1" style={{ background: c.light }} />
                <div className="flex-1" style={{ background: c.dark }} />
              </div>
              <div className="p-4">
                <p className="font-semibold">{c.name}</p>
                <p className="text-sm text-subtle">
                  {c.light} / {c.dark}
                </p>
                <p className="mt-1 text-sm text-muted">{c.note}</p>
              </div>
            </div>
          ))}
        </div>
      </Block>

      <Block title="Service pillars">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {pillarSwatches.map((p, i) => (
            <div key={p.name} className="card p-4">
              <div className="mb-4 flex h-16 overflow-hidden rounded-chip">
                <div className="flex-1" style={{ background: p.ink }} />
                <div className="flex-1" style={{ background: p.base }} />
                <div className="flex-1" style={{ background: p.glow }} />
              </div>
              <p className="font-semibold">{pillars[i].name}</p>
              <p className="text-sm text-subtle">
                Text on light {p.ink}, on dark {p.glow}
              </p>
            </div>
          ))}
        </div>
        <p className="mt-8 font-display text-display-sm font-semibold">
          <span className="pillar-text">Web, AI, cloud and security, woven together.</span>
        </p>
      </Block>

      <Block title="Type: Lexend display, Inter text">
        <div className="space-y-6">
          {typeScale.map((t) => (
            <div key={t.cls} className="flex flex-col gap-1 md:flex-row md:items-baseline md:gap-8">
              <span className="w-44 shrink-0 text-sm text-subtle">{t.label}</span>
              <span className={`${t.cls} font-display font-semibold`}>Build the future</span>
            </div>
          ))}
          <div className="flex flex-col gap-1 md:flex-row md:items-baseline md:gap-8">
            <span className="w-44 shrink-0 text-sm text-subtle">Lead, 19</span>
            <p className="max-w-prose text-lead text-muted">
              We craft software that helps businesses grow, from AI to cloud infrastructure.
            </p>
          </div>
          <div className="flex flex-col gap-1 md:flex-row md:items-baseline md:gap-8">
            <span className="w-44 shrink-0 text-sm text-subtle">Body, 16</span>
            <p className="max-w-prose">
              Body text stays at 16px or larger with a 1.6 line height and lines under 70 characters, so long pages
              stay easy to read on a phone.
            </p>
          </div>
        </div>
      </Block>

      <Block title="Buttons (48px tall, 44px minimum hit area)">
        <div className="flex flex-wrap items-center gap-3">
          <Button magnetic>
            Start a project <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button variant="secondary">
            <Mail className="h-4 w-4" aria-hidden="true" /> Email us
          </Button>
          <Button variant="outline">Learn more</Button>
          <Button variant="ghost">Cancel</Button>
          <Button size="sm">Small</Button>
          <Button size="lg">Large</Button>
          <Button disabled>Disabled</Button>
        </div>
      </Block>

      <Block title="Surfaces">
        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <h3 className="text-xl font-semibold">Card</h3>
            <p className="mt-2 text-muted">The default raised surface, 24px radius.</p>
          </Card>
          <Card hover>
            <h3 className="text-xl font-semibold">Card with hover</h3>
            <p className="mt-2 text-muted">Lifts slightly under the pointer.</p>
          </Card>
          <TiltCard className="card p-8">
            <h3 className="text-xl font-semibold">Tilt card</h3>
            <p className="mt-2 text-muted">Leans toward the pointer in 3D. Used for project work.</p>
          </TiltCard>
        </div>
      </Block>

      <Block title="Motion kit">
        <SectionHeading
          title="Section headings rise line by line"
          subtitle="SplitHeading masks each line and lifts it into place once, when the heading scrolls into view."
        />
        <Reveal stagger={0.1} className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {['50+', '99.9%', '15+', '24/7'].map((v) => (
            <div key={v} className="card p-6">
              <CountUp value={v} className="font-display text-display-sm font-semibold" />
              <p className="mt-1 text-sm text-subtle">CountUp</p>
            </div>
          ))}
        </Reveal>
        <div className="mt-10 overflow-hidden rounded-panel">
          <Parallax speed={0.25} scale={1.15}>
            <img src="/images/projects/sl-hub.webp" alt="SL Hub app screens" className="aspect-[16/7] w-full object-cover" />
          </Parallax>
        </div>
      </Block>
    </div>
  )
}
