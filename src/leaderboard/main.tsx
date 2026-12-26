import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Brand, Wordmark } from '../shared/Brand'
import { links, resourceLink } from '../shared/links'
import { VisitorCounter } from '../shared/VisitorCounter'
import '../shared/base.css'
import { Leaderboard } from './ranking/Leaderboard'
import { Capability } from './charts/Capability'
import { Pareto } from './charts/Pareto'
import { ModelProfile } from './profile/ModelProfile'
import { modelByKey, models, type Model } from './data/benchmark'
import { ModelComparison } from './comparison/ModelComparison'
import { comparisonLink, comparisonModels } from './data/comparison'
import './leaderboard.css'

const leader = models.reduce((a, b) => (a.scores.f1.value >= b.scores.f1.value ? a : b))
const navigationGroups = [
  {
    title: 'Overview',
    links: [
      {
        id: 'leaderboard',
        label: 'Leaderboard',
        icon: 'M4 20v-9h5v9M9 20V4h6v16m0-12h5v12M2 20h20',
      },
      { id: 'cost', label: 'Cost vs. Performance', icon: 'M3 3v18h18M7 15l4-5 4 2 6-8' },
      {
        id: 'capability',
        label: 'Capability',
        icon: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
      },
    ],
  },
  {
    title: 'Models',
    links: [
      { id: 'profile', label: 'Model Profile', icon: 'M4 3h16v18H4zM8 8h8M8 12h8M8 16h4' },
      {
        id: 'compare',
        label: 'Model Comparison',
        icon: 'M4 7h16l-4-4m4 14H4l4 4M20 7l-4 4M4 17l4-4',
      },
    ],
  },
]

const compact = window.matchMedia('(max-width: 1199px)')

function Navigation({
  profile,
  comparing,
  compareHref,
}: {
  profile?: Model
  comparing: boolean
  compareHref: string
}) {
  const [mobile, setMobile] = useState(compact.matches)
  const [collapsed, setCollapsed] = useState(false)
  useEffect(() => {
    const resize = () => setMobile(compact.matches)
    compact.addEventListener('change', resize)
    return () => compact.removeEventListener('change', resize)
  }, [])
  const [active, setActive] = useState('leaderboard')
  useEffect(() => {
    if (profile || comparing) return
    const sections = [...document.querySelectorAll('main section')]
    const update = () => {
      const atBottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 1
      const current = sections.filter(
        (section) => section.getBoundingClientRect().top <= innerHeight * 0.32,
      )
      setActive((atBottom ? sections : current).at(-1)?.id ?? 'leaderboard')
    }
    window.addEventListener('resize', update)
    update()
    window.addEventListener('scroll', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [profile, comparing])
  return (
    <>
      <header>
        <div className="topbar">
          <button
            aria-label="Section navigation"
            aria-controls="sections"
            aria-expanded={mobile ? undefined : !collapsed}
            popoverTarget={mobile ? 'sections' : undefined}
            onClick={mobile ? undefined : () => setCollapsed(!collapsed)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={mobile ? 'M3 6h18M3 12h18M3 18h18' : 'M3 4h18v16H3zM9 4v16'} />
            </svg>
          </button>
          <Brand href="#top" />
          <div className="topbar-links">
            <a {...resourceLink(links.overview)}>
              Overview<span aria-hidden="true"> ↗</span>
            </a>
            <a {...resourceLink(links.github)}>
              GitHub<span aria-hidden="true"> ↗</span>
            </a>
          </div>
        </div>
      </header>
      <nav
        id="sections"
        aria-label="Benchmark"
        popover={mobile ? 'auto' : undefined}
        className={!mobile && collapsed ? 'collapsed' : ''}
      >
        {navigationGroups.map(({ title, links }) => (
          <div className="nav-group" role="group" aria-label={title} key={title}>
            <span className="nav-title" aria-hidden="true">
              {title}
            </span>
            {links.map(({ id, label, icon }) => (
              <a
                key={id}
                href={
                  id === 'compare'
                    ? compareHref
                    : id === 'profile'
                      ? '#/models/' + (profile ?? leader).key
                      : '#' + id
                }
                title={label}
                aria-label={label}
                aria-current={
                  (comparing ? 'compare' : profile ? 'profile' : active) === id
                    ? 'location'
                    : undefined
                }
                onClick={(event) => mobile && event.currentTarget.closest('nav')?.hidePopover()}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d={icon} />
                </svg>
                <span>{label}</span>
              </a>
            ))}
          </div>
        ))}
      </nav>
    </>
  )
}

function currentProfile() {
  const prefix = '#/models/'
  if (location.hash.startsWith(prefix)) {
    return modelByKey(location.hash.slice(prefix.length))
  }
}

function isComparison() {
  return /^#\/compare(?:\/|$)/.test(location.hash)
}

function App() {
  const [profile, setProfile] = useState(currentProfile)
  const [comparing, setComparing] = useState(isComparison)
  const [selection, setSelection] = useState(() => comparisonModels(location.hash))
  useEffect(() => {
    const navigate = () => {
      setProfile(currentProfile())
      setComparing(isComparison())
      if (isComparison()) setSelection(comparisonModels(location.hash))
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])
  useEffect(() => {
    if (!comparing) return
    const link = comparisonLink(selection)
    if (location.hash !== link) history.replaceState(history.state, '', link)
  }, [comparing, selection])
  useEffect(() => {
    document.title = comparing
      ? 'Model Comparison · WebTestBench'
      : profile
        ? profile.name + ' · WebTestBench'
        : 'WebTestBench · Agent Leaderboard'
    if (profile || comparing) window.scrollTo({ top: 0, behavior: 'instant' })
    else if (location.hash)
      document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
  }, [profile, comparing])
  return (
    <>
      <Navigation profile={profile} comparing={comparing} compareHref={comparisonLink(selection)} />
      <main>
        {comparing ? (
          <ModelComparison rows={selection} />
        ) : profile ? (
          <ModelProfile model={profile} />
        ) : (
          <>
            <div className="hero" id="top">
              <h1>
                <Wordmark />
              </h1>
              <p>Can LLMs Perform End-to-End Web Testing?</p>
            </div>
            <section id="leaderboard">
              <Leaderboard />
            </section>
            <section id="cost">
              <Pareto rows={models} />
            </section>
            <section id="capability">
              <Capability />
            </section>
          </>
        )}
      </main>
      <VisitorCounter page="leaderboard" />
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
