import {
  useEffect,
  useId,
  useRef,
  useState,
  type PointerEvent,
  type FocusEvent,
  type KeyboardEvent,
} from 'react'
import { labs, logo, metrics, scoreFor, type View, type Model } from '../data/benchmark'

function position(x: number, y: number) {
  const left = x + 260 < window.innerWidth ? x + 14 : Math.max(6, x - 250)
  const top = Math.max(6, Math.min(y + 12, window.innerHeight - 210))
  return { left, top }
}

export function useModelPreview() {
  const id = useId()
  const card = useRef<HTMLDivElement>(null)
  const [preview, setPreview] = useState<
    ({ model: Model; view?: View } & ReturnType<typeof position>) | null
  >(null)
  const hide = () => setPreview(null)
  useEffect(() => {
    window.addEventListener('scroll', hide, true)
    window.addEventListener('blur', hide)
    return () => {
      window.removeEventListener('scroll', hide, true)
      window.removeEventListener('blur', hide)
    }
  }, [])
  function bind(model: Model, view?: View) {
    return {
      tabIndex: 0,
      'aria-describedby': preview?.model === model && preview.view === view ? id : undefined,
      onPointerEnter(e: PointerEvent) {
        if (e.pointerType !== 'touch')
          setPreview({ model, view, ...position(e.clientX, e.clientY) })
      },
      onPointerMove(e: PointerEvent) {
        if (!card.current) return
        const { left, top } = position(e.clientX, e.clientY)
        card.current.style.left = left + 'px'
        card.current.style.top = top + 'px'
      },
      onPointerLeave: hide,
      onFocus(e: FocusEvent) {
        if (!e.currentTarget.matches(':focus-visible')) return
        const box = e.currentTarget.getBoundingClientRect()
        setPreview({ model, view, ...position(box.left + box.width / 2, box.top + box.height / 2) })
      },
      onBlur: hide,
      onKeyDown(e: KeyboardEvent) {
        if (e.key === 'Escape') hide()
      },
    }
  }
  const m = preview?.model
  const tooltip = m && preview && (
    <div
      ref={card}
      role="tooltip"
      id={id}
      className="model-preview"
      style={{ left: preview.left, top: preview.top, borderColor: labs[m.lab][1] }}
    >
      <div>
        <img src={logo(m)} alt="" />
        <strong>
          {m.name} ({m.effort})
        </strong>
      </div>
      <span>
        {m.harness}
        {preview.view && ' · ' + preview.view}
      </span>
      {(['f1', 'coverage', 'precision', 'recall'] as const).map((key) => (
        <div className="preview-score" key={key}>
          {metrics[key]} <b>{scoreFor(m, preview.view ?? 'Overall', key).toFixed(2)}%</b>
        </div>
      ))}
    </div>
  )
  return { bind, tooltip }
}
