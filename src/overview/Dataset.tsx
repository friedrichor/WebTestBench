import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import sites from './sites.json'
import { media } from '../shared/links'
import { screenshot } from './screenshot'
import './dataset.css'

const domains = ['All', ...new Set(sites.map((s) => s.domain))]

const clip = (slug: string) => media + 'overview/clips/' + slug + '.mp4'
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

function GalleryClip({ slug, paused }: { slug: string; paused: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const video = ref.current!
    if (paused) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= 0.2) {
        if (!video.src) video.src = clip(slug)
        video.play().catch(() => {})
      } else video.pause()
    }, { threshold: 0.2 })
    observer.observe(video)
    return () => {
      observer.disconnect()
      video.pause()
    }
  }, [slug, paused])

  return (
    <video ref={ref} muted loop playsInline preload="none" poster={screenshot(slug)} aria-hidden="true" />
  )
}

type Site = (typeof sites)[number]

function Defects({
  site,
  index,
  change,
}: {
  site: Site
  index: number
  change: (index: number) => void
}) {
  const touch = useRef<{ x: number; y: number } | null>(null)
  const description = useRef<HTMLDivElement>(null)
  useEffect(() => {
    description.current?.scrollTo(0, 0)
  }, [index])
  const count = site.defects.length
  const defect = site.defects[index]
  const step = (offset: number) => change((index + offset + count) % count)
  return (
    <section
      className="defects"
      aria-label="Defects"
      onKeyDown={(event) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
        event.preventDefault()
        step(event.key === 'ArrowLeft' ? -1 : 1)
      }}
      onTouchStart={({ touches }) => {
        const point = touches[0]
        touch.current = touches.length === 1 ? { x: point.clientX, y: point.clientY } : null
      }}
      onTouchEnd={({ changedTouches }) => {
        if (!touch.current) return
        const dx = changedTouches[0].clientX - touch.current.x
        const dy = changedTouches[0].clientY - touch.current.y
        touch.current = null
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1)
      }}
    >
      <div className="defect-nav">
        <h4>Defects</h4>
        <button aria-label="Previous defect" onClick={() => step(-1)}>←</button>
        <span aria-live="polite" aria-atomic="true">{index + 1} of {count}</span>
        <button aria-label="Next defect" onClick={() => step(1)}>→</button>
      </div>
      <div
        ref={description}
        className="defect-description"
        tabIndex={0}
        aria-live="polite"
        aria-atomic="true"
      >
        <h4>Expected Behavior</h4>
        <p>{defect.expected}</p>
        <h4 className="actual">Actual Behavior</h4>
        <p>{defect.observed}</p>
      </div>
    </section>
  )
}

export function Dataset() {
  const [domain, setDomain] = useState('All')
  const [selected, setSelected] = useState<Site>()
  const [defectIndex, setDefectIndex] = useState(0)
  const [session, setSession] = useState(0)
  const [live, setLive] = useState(false)
  const [paused, setPaused] = useState(reduceMotion)
  const [manual, setManual] = useState(false)
  const launch = useRef<HTMLButtonElement>(null)
  const back = useRef<HTMLButtonElement>(null)
  const strip = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (selected) dialog.current?.showModal()
  }, [selected])
  useEffect(() => {
    if (live) back.current?.focus()
  }, [live])
  const all = domain === 'All'
  const [first, setFirst] = useState(0)
  const visible = all
    ? [...sites.slice(first), ...sites.slice(0, first)]
    : sites.filter((site) => site.domain === domain)
  const shift = useRef(0)

  function columnWidth(el: HTMLDivElement) {
    return el.children[2].getBoundingClientRect().left - el.children[0].getBoundingClientRect().left
  }

  // Rotate whole columns offscreen and keep the visible cards at their current coordinates.
  function recenter(el: HTMLDivElement) {
    if (shift.current || el.matches(':focus-within')) return
    const width = columnWidth(el)
    if (!width) return
    const offset = el.scrollLeft - (el.scrollWidth - el.clientWidth) / 2
    if (Math.abs(offset) < width * 0.65) return
    const columns = Math.round(offset / width)
    shift.current = columns * width
    setFirst((start) => (start + 2 * columns + sites.length) % sites.length)
  }

  useLayoutEffect(() => {
    const el = strip.current!
    if (shift.current) {
      el.scrollLeft -= shift.current
      shift.current = 0
    }
  }, [first])

  useLayoutEffect(() => {
    const el = strip.current!
    el.scrollLeft = 0
    if (!all) return
    recenter(el)
    let timer: number
    function settle() {
      clearTimeout(timer)
      timer = window.setTimeout(() => recenter(el), 120)
    }
    el.addEventListener('scroll', settle)
    return () => {
      clearTimeout(timer)
      el.removeEventListener('scroll', settle)
    }
  }, [domain])

  useEffect(() => {
    if (!all || selected || paused || manual) return
    const el = strip.current!
    let frame = 0, last = 0, remainder = 0
    function pan(now: number) {
      if (last && !el.matches(':hover, :focus-within')) {
        remainder += Math.min(64, now - last) * 0.033
        if (remainder >= 1) {
          el.scrollLeft += Math.floor(remainder)
          remainder %= 1
          recenter(el)
        }
      }
      last = now
      frame = requestAnimationFrame(pan)
    }
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (entry.isIntersecting) frame = requestAnimationFrame(pan)
    })
    observer.observe(el)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [all, paused, selected, manual])

  function filterDomain(next: string) {
    setManual(false)
    if (next === domain) return
    setDomain(next)
    shift.current = 0
    setFirst(0)
  }

  function move(direction: number) {
    setManual(true)
    const el = strip.current!
    el.scrollBy({
      left: direction * columnWidth(el),
      behavior: reduceMotion() ? 'instant' : 'smooth',
    })
  }

  return (
    <section id="dataset">
      <div className="collection">
        <h2>
          Explore the <em>dataset</em>
        </h2>
        <p>
          WebTestBench spans <b>100 web applications</b> across <b>7 domains</b>,{' '}
          <span>with <b>1,750 verification checks</b> and <b>448 defects</b>.</span>
        </p>
      </div>
      <div className="gallery-tools">
        <div className="domains" role="group" aria-label="Filter examples by domain">
          {domains.map((d) => (
            <button
              key={d}
              aria-pressed={domain === d}
              onClick={() => filterDomain(d)}
            >
              {d}
            </button>
          ))}
        </div>
        <div className="domain-picker">
          <select
            aria-label="Filter examples by domain"
            value={domain}
            onChange={(event) => filterDomain(event.target.value)}
          >
            {domains.map((d) => (
              <option key={d} value={d}>{d === 'All' ? 'All domains' : d}</option>
            ))}
          </select>
        </div>
        <div className="gallery-controls">
          {all && (
            <button aria-label="Previous applications" onClick={() => move(-1)}>
              ←
            </button>
          )}
          <button
            className="playback"
            aria-label={paused ? 'Play gallery' : 'Pause gallery'}
            onClick={() => {
              setManual(false)
              setPaused(!paused)
            }}
          >
            {paused ? '▶' : 'Ⅱ'}
          </button>
          {all && (
            <button aria-label="Next applications" onClick={() => move(1)}>
              →
            </button>
          )}
        </div>
      </div>
      <div
        className={'gallery' + (all ? '' : ' pair')}
        ref={strip}
        onTouchStart={() => setManual(true)}
        onWheel={(e) => {
          if (e.deltaX) setManual(true)
        }}
      >
        {visible.map((site) => (
          <button
            key={site.slug}
            className="sample"
            aria-haspopup="dialog"
            onClick={() => {
              setDefectIndex(0)
              setSelected(site)
            }}
          >
            <GalleryClip slug={site.slug} paused={paused || !!selected} />
            <span>
              <b>{site.name} <i aria-hidden="true">↗</i></b>
              <small>{site.domain}</small>
            </span>
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        className={live ? 'playing-app' : ''}
        onClose={() => {
          setSelected(undefined)
          setLive(false)
        }}
        aria-labelledby="site-name"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close()
        }}
      >
        {selected && (
          <article>
            <div className="sample-head">
              <h3 id="site-name">{selected.name}</h3>
              {live && (
                <>
                  <button
                    ref={back}
                    className="sample-tool"
                    onClick={() => {
                      setLive(false)
                      requestAnimationFrame(() => launch.current?.focus())
                    }}
                  >
                    ← Details
                  </button>
                  <button className="sample-tool" onClick={() => setSession((n) => n + 1)}>
                    Reset
                  </button>
                </>
              )}
              <button autoFocus aria-label="Close example" onClick={() => dialog.current!.close()}>
                ×
              </button>
            </div>
            {live ? (
              <iframe
                key={selected.slug + session}
                title={selected.name}
                src={media + 'overview/previews/' + selected.slug + '.html'}
                sandbox="allow-scripts"
              />
            ) : (
              <div className="details">
                <div className="walkthrough">
                  <video
                    aria-label={selected.name + ' interaction demo'}
                    src={clip(selected.slug)}
                    poster={screenshot(selected.slug)}
                    autoPlay={!paused}
                    muted
                    loop
                    playsInline
                    controls
                  />
                  <div className="demo-actions">
                    <small>Interaction demo</small>
                    <button
                      ref={launch}
                      className="try-app"
                      onClick={() => {
                        dialog.current!.scrollTop = 0
                        setLive(true)
                      }}
                    >
                      Try it yourself <span aria-hidden="true">↗</span>
                    </button>
                  </div>
                </div>
                <div className="sample-notes">
                  <h4>Development Requirement</h4>
                  <p className="requirement" tabIndex={0}>{selected.request}</p>
                  <Defects site={selected} index={defectIndex} change={setDefectIndex} />
                </div>
              </div>
            )}
          </article>
        )}
      </dialog>
    </section>
  )
}
