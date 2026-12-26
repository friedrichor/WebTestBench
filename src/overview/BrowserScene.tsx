import { useLayoutEffect, useRef } from 'react'

import { screenshot } from './screenshot'

function Preview({ slug }: { slug: string }) {
  return (
    <div className="site-window">
      <img src={screenshot(slug)} alt="" width="1280" height="800" />
    </div>
  )
}

function smooth(value: number) {
  const x = Math.max(0, Math.min(1, value))
  return x * x * (3 - 2 * x)
}

export function useCamera() {
  const root = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const section = root.current!
    const camera = section.querySelector<HTMLElement>('.camera')!
    const target = section.querySelector<HTMLElement>('.scheduler')!
    const marker = section.querySelector<HTMLElement>('#demo')!
    const intro = section.querySelector<HTMLElement>('.heroContent')!
    const landing = section.querySelector<HTMLElement>('.landing')!
    const motion = matchMedia('(prefers-reduced-motion: no-preference)')
    let distance = 1,
      frame = 0
    let yaw = 0,
      pitch = 0,
      travel = 0,
      dockX = 0,
      dockY = 0
    let last = -1,
      compact = false
    function draw() {
      frame = 0
      const progress = Math.min(
        1,
        Math.max(0, -section.getBoundingClientRect().top / (distance - 1)),
      )
      if (progress === last) return
      last = progress
      section.classList.toggle('landed', progress === 1)
      if (!motion.matches) {
        intro.inert = landing.inert = false
        camera.style.removeProperty('--view')
        return
      }
      const turn = smooth(progress / 0.36)
      const advance = smooth((progress - 0.24) / 0.72)
      const dock = compact ? smooth((progress - 0.47) / 0.37) : smooth((progress - 0.56) / 0.37)
      const view = camera.style
      view.setProperty(
        '--view',
        `translate3d(${dockX * dock}px,${dockY * dock}px,${advance * travel}px) rotateX(${-pitch * turn}rad) rotateY(${yaw * turn}rad)`,
      )
      view.setProperty('--t', String(progress))
      view.setProperty('--away', String(1 - progress))
      view.setProperty('--hero', String(1 - smooth(progress / 0.26)))
      view.setProperty(
        '--copy',
        String(smooth((progress - (compact ? 0.81 : 0.735)) / (compact ? 0.15 : 0.215))),
      )
      view.setProperty('--roll', -8 * (1 - turn) + 'deg')
      intro.inert = progress > 0.22
      landing.inert = progress < 0.94
    }
    function measure() {
      const w = camera.clientWidth
      const h = Math.min(innerHeight, camera.clientHeight)
      compact = w <= 820
      distance = marker.offsetTop
      const lens = Math.max(w * 0.78, h * 0.88)
      const sx = w * (compact ? 0.3 : w < 1250 ? 0.365 : 0.329)
      const sy = h * (compact ? 0.303 : 0.25)
      const heightLimit =
        w <= 680
          ? (h * (h < 760 ? 0.19 : 0.23) * target.offsetWidth) / target.offsetHeight
          : Infinity
      const width = Math.min(
        w * (compact ? 0.365 : 0.22),
        h * (compact ? 0.21 : 0.39),
        410,
        heightLimit,
      )
      const range = Math.hypot(lens, sx, sy)
      travel = Math.max(range, (range * target.offsetWidth) / width) - lens
      yaw = Math.atan2(sx, lens)
      pitch = Math.atan2(sy, Math.hypot(lens, sx))
      dockX = target.offsetLeft + target.offsetWidth / 2 - w / 2
      dockY = target.offsetTop + target.offsetHeight / 2 - h / 2
      camera.style.setProperty('--lens', lens + 'px')
      camera.style.setProperty('--eye', h / 2 + 'px')
      camera.style.setProperty('--approach', `rotateY(${-yaw}rad) rotateX(${pitch}rad)`)
      camera.style.setProperty('--travel', travel + 'px')
      target.style.setProperty(
        '--origin',
        `${target.offsetWidth / 2 - dockX}px ${target.offsetHeight / 2 - dockY}px`,
      )
      target.style.setProperty('--center', `translate(${-dockX}px,${-dockY}px)`)
      last = -1
      draw()
    }
    function scroll() {
      if (!frame) frame = requestAnimationFrame(draw)
    }
    function move(e: PointerEvent) {
      if (!motion.matches || e.pointerType !== 'mouse' || last === 1) return
      camera.style.setProperty('--dx', (e.clientX / innerWidth - 0.5) * 38 + 'px')
      camera.style.setProperty('--dy', (e.clientY / innerHeight - 0.5) * 28 + 'px')
    }
    const observer = new ResizeObserver(measure)
    observer.observe(camera)
    observer.observe(target)
    motion.addEventListener('change', measure)
    window.addEventListener('pointermove', move)
    window.addEventListener('scroll', scroll)
    measure()
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      motion.removeEventListener('change', measure)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('scroll', scroll)
    }
  }, [])
  return root
}

export function BrowserScene() {
  return (
    <div className="scene" aria-hidden="true">
      {['virtual-laboratory', 'recipe-sharing', 'job-board', 'gallery-crm'].map((slug, i) => (
        <div key={i} className={'passage gate' + i}>
          <div>
            <Preview slug={slug} />
          </div>
        </div>
      ))}
      {[
        'cash-flow-dashboard',
        'wedding-planner',
        'flashcard-library',
        'annual-impact-report',
        'project-board',
        'office-bookings',
        'theater-tickets',
      ].map((slug, j) => (
        <div className={'window w' + j} key={j}>
          <div className="float">
            <Preview slug={slug} />
          </div>
        </div>
      ))}
    </div>
  )
}
