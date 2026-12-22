import useActiveSection from '../hooks/useActiveSection'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Button from '../components/ui/Button'
import CoreFallback from '../three/CoreFallback'
import { steps } from '../data/process'

// The nine services, grouped under the colours the whole site uses for web, AI, cloud, security and hardware.
const PILLARS = [
  { id: 'web', name: 'Websites and apps', ink: 'text-web-ink dark:text-web-glow', inkWide: 'lg:text-web-ink lg:dark:text-web-glow', dot: 'bg-web' },
  { id: 'ai', name: 'AI and data', ink: 'text-ai-ink dark:text-ai-glow', inkWide: 'lg:text-ai-ink lg:dark:text-ai-glow', dot: 'bg-ai' },
  { id: 'cloud', name: 'Cloud and backend', ink: 'text-cloud-ink dark:text-cloud-glow', inkWide: 'lg:text-cloud-ink lg:dark:text-cloud-glow', dot: 'bg-cloud' },
  { id: 'security', name: 'Security', ink: 'text-security-ink dark:text-security-glow', inkWide: 'lg:text-security-ink lg:dark:text-security-glow', dot: 'bg-security' },
  { id: 'hardware', name: 'Hardware', ink: 'text-hardware-ink dark:text-hardware-glow', inkWide: 'lg:text-hardware-ink lg:dark:text-hardware-glow', dot: 'bg-hardware' },
]

// `form` is the value the contact form's service list uses, so "Ask about" links can preselect it.
const services = [
  {
    id: 'web-dev',
    pillar: 'web',
    title: 'Web development',
    ask: 'web development',
    form: 'Web Development',
    desc: 'Websites and web apps that work on any phone or laptop, from a company site to an online shop, a booking system or a dashboard. We host them and keep them up to date after launch.',
    features: [
      'React and Next.js sites',
      'Node.js and Express backends',
      'Web apps that install like a phone app (PWA)',
      'Online shops',
      'Pages you can edit yourself (CMS)',
      'Connections to payments, maps and other services',
    ],
    tools: ['React', 'Next.js', 'TypeScript', 'Node.js', 'GraphQL', 'PostgreSQL'],
  },
  {
    id: 'mobile',
    pillar: 'web',
    title: 'Mobile apps',
    ask: 'mobile apps',
    form: 'Mobile Development',
    desc: 'Apps for Android and iPhone. We often build one cross-platform app for both, which costs less to build and maintain, and write native code where a feature needs it.',
    features: [
      'iPhone apps in Swift and SwiftUI',
      'Android apps in Kotlin',
      'React Native apps',
      'Flutter apps',
      'App design',
      'App Store and Play Store listings',
    ],
    tools: ['Swift', 'Kotlin', 'React Native', 'Flutter', 'Firebase', 'GraphQL'],
  },
  {
    id: 'design',
    pillar: 'web',
    title: 'UI and UX design',
    ask: 'design',
    form: 'UI/UX Design',
    desc: 'Screens people understand the first time they use them. We research how people work, test the flow with them, and hand developers a design system to build from.',
    features: [
      'User research and testing',
      'Wireframes and clickable prototypes',
      'Design systems',
      'Interaction design',
      'Accessible design',
      'Reviews of existing designs',
    ],
    tools: ['Figma', 'Adobe XD', 'Sketch', 'Framer', 'Principle', 'UsabilityHub'],
  },
  {
    id: 'ai-ml',
    pillar: 'ai',
    title: 'AI and machine learning',
    ask: 'AI',
    form: 'AI & Machine Learning',
    desc: 'AI that does a specific job in your business, such as answering customer questions, reading documents, sorting images or forecasting demand.',
    features: [
      'Custom machine learning models',
      'Language processing: reading and writing text',
      'Computer vision: images and video',
      'Forecasting',
      'Chatbots',
      'Recommendations',
    ],
    tools: ['Python', 'TensorFlow', 'PyTorch', 'scikit-learn', 'OpenAI', 'Hugging Face'],
  },
  {
    id: 'data',
    pillar: 'ai',
    title: 'Data analytics',
    ask: 'data analytics',
    form: 'Data Analytics',
    desc: 'Dashboards and reports built from the records you already keep, updated automatically instead of by hand.',
    features: [
      'Business dashboards',
      'Data warehouses',
      'Data pipelines (ETL)',
      'Live analytics',
      'Charts and reports',
      'Analytics with machine learning',
    ],
    tools: ['Python', 'SQL', 'Tableau', 'Power BI', 'Apache Spark', 'dbt'],
  },
  {
    id: 'cloud',
    pillar: 'cloud',
    title: 'Cloud hosting',
    ask: 'cloud hosting',
    form: 'Cloud Solutions',
    desc: 'We move your systems to the cloud or build new ones there, set up automatic testing and deployment, and keep the monthly bill in check.',
    features: [
      'Cloud migration plans',
      'Serverless systems',
      'Containers and Kubernetes',
      'Automatic testing and deployment (CI/CD)',
      'Running across several cloud providers',
      'Cutting cloud costs',
    ],
    tools: ['AWS', 'Azure', 'Google Cloud', 'Docker', 'Kubernetes', 'Terraform'],
  },
  {
    id: 'backend',
    pillar: 'cloud',
    title: 'APIs and backend systems',
    ask: 'backend systems',
    form: 'API & Backend',
    desc: 'The servers, databases and APIs behind your apps, designed to stay fast as you grow and to connect with the systems you already use.',
    features: [
      'REST and GraphQL APIs',
      'Microservices',
      'Database design and tuning',
      'Sign-in and permissions',
      'Real-time features such as chat and live updates',
      'Connections to older systems',
    ],
    tools: ['Node.js', 'Python', 'Go', 'PostgreSQL', 'MongoDB', 'Redis'],
  },
  {
    id: 'security',
    pillar: 'security',
    title: 'Cybersecurity',
    ask: 'security',
    form: 'Cybersecurity',
    desc: 'We find the weak points in your systems before attackers do, fix them, and help you meet the security rules your industry sets.',
    features: [
      'Penetration testing',
      'Security audits and compliance',
      'Threat modelling',
      'Security monitoring',
      'Incident response',
      'Security training for staff',
    ],
    tools: ['OWASP', 'Burp Suite', 'Nessus', 'Splunk', 'CrowdStrike', 'HashiCorp Vault'],
  },
  {
    id: 'hardware',
    pillar: 'hardware',
    title: 'Hardware and embedded systems',
    short: 'Embedded systems', // for the side list, where its group is already called Hardware
    ask: 'hardware',
    form: 'Hardware & Embedded Systems',
    desc: 'Devices that sense, move and switch things, and the code that runs on them. We take an idea from wiring diagram and 3D model to a working prototype you can hold.',
    features: [
      'Microcontroller programming (firmware)',
      'Robotics and motor control',
      'Sensors, joysticks and displays',
      'Circuit design and wiring diagrams',
      '3D models of parts and enclosures',
      'Prototype building and testing',
    ],
    tools: ['Arduino', 'C++', 'servo drivers', '3D CAD'],
    // Finished hardware on the Work page; the ids match data/projects.js.
    work: [
      { name: 'Robot Arm', id: 'robot-arm' },
      { name: 'Extension Board', id: 'extension-board' },
    ],
  },
]

const pillarOf = Object.fromEntries(PILLARS.map((p) => [p.id, p]))
const listFormat = new Intl.ListFormat('en-GB', { type: 'conjunction' })

// Marks the service being read, so the list beside it can show where you are.
const SERVICE_IDS = services.map((s) => s.id)

export default function Services() {
  const active = useActiveSection(SERVICE_IDS)

  return (
    <div className="relative overflow-x-clip">
      <CoreFallback className="pointer-events-none absolute -right-[18vw] -top-[10vw] h-[min(72vw,52rem)] w-[min(72vw,52rem)] opacity-30 dark:opacity-40 lg:-right-[8vw]" />
    <div className="container-custom relative pb-24 pt-32 md:pb-32 md:pt-40">
      <h1 className="font-display text-[clamp(3rem,8vw,7.5rem)] font-semibold leading-[0.92] tracking-[-0.05em] text-dark-950 dark:text-white">
        Services
      </h1>
      <p className="mt-6 max-w-2xl text-lead text-muted">
        Nine services from one team in Kumasi: websites and apps, AI and data, cloud and backend systems, security, and hardware.
      </p>

      <div className="mt-14 grid gap-12 lg:mt-20 lg:grid-cols-12 lg:gap-12">
        {/* On wide screens this list stays beside the text and marks the service being read. */}
        <nav aria-label="Services on this page" className="lg:sticky lg:top-28 lg:col-span-3 lg:self-start">
          <div className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-1 lg:gap-y-7 lg:[@media(max-height:740px)]:gap-y-4">
            {PILLARS.map((p) => (
              <div key={p.id}>
                <p className={`flex items-center gap-2 text-sm font-semibold ${p.ink}`}>
                  <span className={`h-2 w-2 rounded-full ${p.dot}`} aria-hidden="true" />
                  {p.name}
                </p>
                <ul className="mt-1">
                  {services
                    .filter((s) => s.pillar === p.id)
                    .map((s) => {
                      const current = active === s.id
                      return (
                        <li key={s.id}>
                          <Link
                            to={`#${s.id}`}
                            aria-current={current ? 'location' : undefined}
                            // The marker shows only on wide screens, where the list stays beside the text.
                            className={`flex min-h-[44px] items-center border-l-2 border-transparent pl-3 text-muted transition-colors hover:text-dark-950 dark:hover:text-white lg:min-h-[40px] lg:[@media(max-height:740px)]:min-h-[32px] ${
                              current ? `lg:border-current lg:font-semibold ${p.inkWide}` : ''
                            }`}
                          >
                            {s.short ?? s.title}
                          </Link>
                        </li>
                      )
                    })}
                </ul>
              </div>
            ))}
          </div>
        </nav>

        <div className="lg:col-span-9">
          {services.map((s, i) => {
            const p = pillarOf[s.pillar]
            return (
              <section
                key={s.id}
                id={s.id}
                aria-labelledby={`${s.id}-title`}
                className={`py-14 md:py-20 ${i === 0 ? 'pt-0 md:pt-0' : 'hairline border-t'}`}
              >
                <h2
                  id={`${s.id}-title`}
                  className={`font-display text-[clamp(2.25rem,5vw,4rem)] font-semibold leading-[1] tracking-[-0.035em] ${p.ink}`}
                >
                  {s.title}
                </h2>
                <p className="mt-5 max-w-2xl text-lead text-dark-800 dark:text-dark-100">{s.desc}</p>

                <div className="mt-10 grid gap-10 md:grid-cols-[1.4fr_1fr]">
                  <div>
                    <h3 className="text-sm font-semibold text-dark-950 dark:text-white">What&apos;s included</h3>
                    <ul className="mt-4 grid gap-3">
                      {s.features.map((f) => (
                        <li key={f} className="flex gap-3 text-muted">
                          <span className={`mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full ${p.dot}`} aria-hidden="true" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-dark-950 dark:text-white">Tools we use</h3>
                    <p className="mt-4 text-muted">{listFormat.format(s.tools)}.</p>
                    {s.work && (
                      <>
                        <h3 className="mt-8 text-sm font-semibold text-dark-950 dark:text-white">What we&apos;ve built</h3>
                        <ul className="mt-2">
                          {s.work.map((w) => (
                            <li key={w.id}>
                              <Link to={`/products#${w.id}`} className="link inline-flex min-h-[44px] items-center">
                                {w.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </>
                    )}
                    <Link
                      to={`/contact?service=${encodeURIComponent(s.form)}`}
                      className="link mt-6 inline-flex min-h-[44px] items-center gap-1.5"
                    >
                      Ask about {s.ask}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </section>
            )
          })}
        </div>
      </div>

      {/* The same steps as Home, numbered because they run in order. */}
      <section aria-labelledby="process-title" className="hairline mt-10 border-t pt-20 md:pt-28">
        <h2 id="process-title" className="font-display text-display-sm font-semibold text-dark-950 dark:text-white md:text-5xl">
          How a project runs
        </h2>
        <p className="mt-4 max-w-xl text-lead text-muted">Every service follows the same six steps.</p>
        <ol className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {steps.map((step, i) => (
            <li key={step.title} className="hairline border-t pt-5">
              <span className="font-display text-sm font-semibold tabular-nums text-subtle">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="mt-2 font-display text-xl font-semibold text-dark-950 dark:text-white">{step.title}</h3>
              <p className="mt-2 text-muted">{step.desc}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="unsure-title" className="mt-24 md:mt-32">
        <div className="card px-6 py-12 sm:px-10 md:px-14 md:py-16">
          <h2 id="unsure-title" className="max-w-2xl font-display text-display-sm font-semibold text-dark-950 dark:text-white md:text-5xl md:leading-[1.05]">
            Not sure which service you need?
          </h2>
          <p className="mt-5 max-w-xl text-lead text-muted">
            Describe the problem and we&apos;ll suggest how to solve it. The first consultation is free.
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
