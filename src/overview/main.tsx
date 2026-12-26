import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Brand, Wordmark } from '../shared/Brand'
import { links, media, resourceLink } from '../shared/links'
import '../shared/base.css'
import { BrowserScene, useCamera } from './BrowserScene'
import { Dataset } from './Dataset'
import { ShiftDemo } from './ShiftDemo'
import { MainResults } from './Results'
import { VisitorCounter } from '../shared/VisitorCounter'
import './overview.css'

const sections = [
  ['overview', 'Home'],
  ['demo', 'Example'],
  ['method', 'Task'],
  ['dataset', 'Dataset'],
  ['results', 'Results'],
]

function Navigation() {
  const [active, setActive] = useState('overview')
  useEffect(() => {
    const update = () => {
      const current = sections.filter(
        ([id]) => document.getElementById(id)!.getBoundingClientRect().top <= innerHeight * 0.42,
      )
      const atBottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2
      setActive((atBottom ? sections : current).at(-1)?.[0] ?? 'overview')
    }
    const initial = sections.find(([id]) => '#' + id === location.hash)
    if (initial) document.getElementById(initial[0])?.scrollIntoView({ behavior: 'instant' })
    update()
    window.addEventListener('scroll', update)
    return () => window.removeEventListener('scroll', update)
  }, [])
  return (
    <header>
      <Brand href="#overview" />
      <nav>
        {sections.map(([id, label]) => (
          <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined}>
            {label}
          </a>
        ))}
      </nav>
      <a className="board" {...resourceLink(links.leaderboard)}>
        Leaderboard ↗
      </a>
    </header>
  )
}

function heroLink(url: string) {
  return url
    ? resourceLink(url)
    : { role: 'link', 'aria-disabled': true as const, tabIndex: 0, 'aria-description': 'Coming soon' }
}

function Hero() {
  const camera = useCamera()
  return (
    <section id="overview" ref={camera}>
      <div id="demo" />
      <div className="camera">
        <div className="landing">
          <ShiftDemo />
        </div>
        <BrowserScene />
        <div className="heroContent">
          <div className="intro">
            <h1>
              <Wordmark />
            </h1>
            <p>
              Can LLMs Perform <span>End-to-End Web Testing?</span>
            </p>
            <div className="links">
              <a className="primary" {...heroLink(links.paper)}>
                <svg viewBox="0 0 24 24">
                  <path d="M14 3H5v18h14V8l-5-5Zm0 0v6h5M9 13h6m-6 4h4" />
                </svg>
                Paper
              </a>
              <a {...heroLink(links.github)}>
                <svg viewBox="0 0 24 24">
                  <path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16" />
                </svg>
                Code
              </a>
              <a {...heroLink(links.dataset)}>
                <svg viewBox="0 0 24 24">
                  <ellipse cx="12" cy="5" rx="8" ry="3" />
                  <path d="M4 5v14a8 3 0 0 0 16 0V5M4 12a8 3 0 0 0 16 0" />
                </svg>
                Dataset
              </a>
              <a {...resourceLink(links.leaderboard)}>
                <svg viewBox="0 0 24 24">
                  <path d="M3 21V10h6v11M9 21V3h6v18M15 21v-7h6v7M2 21h20" />
                </svg>
                Leaderboard
              </a>
            </div>
          </div>
          <a className="scroll" href="#demo">
            Scroll to explore<b>↓</b>
          </a>
        </div>
      </div>
    </section>
  )
}

const stages = [
  [
    'Task inputs',
    'Start with a request to track income and expenses. The agent gets the source repository and a working website. It has to decide which behaviors to check.',
  ],
  [
    'Testing agent',
    'The agent can read the code behind net profit, run shell commands and use Playwright to inspect the live dashboard.',
  ],
  [
    'Rubric writing',
    'Where should a new expense appear? The agent can specify two expectations. Monthly totals should change by the right amount, and the daily chart should show distinct values on its axis.',
  ],
  [
    'Defect detection',
    'The $120 entry updates the totals correctly. The chart shows $120 on hover, yet every tick reads $0k. The same action yields a Pass and a Fail on separate checks.',
  ],
]
function Method() {
  const [step, setStep] = useState(0)
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  useEffect(() => {
    const sync = () => {
      if (!matchMedia('(min-width: 901px) and (min-height: 650px)').matches) return
      const positions = refs.current.map((node) =>
        Math.abs(node!.getBoundingClientRect().top + node!.offsetHeight / 2 - innerHeight / 2),
      )
      setStep(positions.indexOf(Math.min(...positions)))
    }
    sync()
    window.addEventListener('scroll', sync)
    return () => window.removeEventListener('scroll', sync)
  }, [])
  return (
    <section id="method">
      <h2>
        How it <em>works</em>
      </h2>
      <div className="walk">
        <figure>
          <div>
            <img
              src={media + 'overview/overview.png'}
              width={2600}
              height={1030}
              alt="WebTestBench task overview, from the development request to the two verdicts in the expense example"
            />
            <i
              style={{
                left: ['0%', '20%', '37.5%', '68.5%'][step],
                width: ['20%', '17.5%', '31%', '31.5%'][step],
              }}
            />
          </div>
        </figure>
        <div className="stages">
          {stages.map(([title, text], i) => (
            <button
              key={title}
              ref={(node) => {
                refs.current[i] = node
              }}
              aria-pressed={i === step}
              onClick={() => {
                setStep(i)
                if (matchMedia('(min-width: 901px) and (min-height: 650px)').matches)
                  refs.current[i]?.scrollIntoView({ block: 'center' })
              }}
            >
              <strong>
                0{i + 1}　{title}
              </strong>
              <span>{text}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

createRoot(document.getElementById('root')!).render(
  <>
    <Navigation />
    <main>
      <Hero />
      <Method />
      <Dataset />
      <MainResults />
    </main>
    <footer>
      <a href="#overview">↑ Back to top</a>
      <a {...resourceLink(links.leaderboard)}>Explore the leaderboard ↗</a>
    </footer>
    <VisitorCounter page="overview" />
  </>,
)
