import { useEffect, useRef } from 'react'
import { hasCosts, metrics, resources, shortMetrics } from '../data/benchmark'

export const extraMetrics = ['coverage', 'precision', 'recall'] as const
export const usage = (['turns', 'tokens', 'cost'] as const).filter((k) => k !== 'cost' || hasCosts)
const labels = {
  ...resources,
  coverage: metrics.coverage + ' (' + shortMetrics.coverage + ')',
  precision: metrics.precision + ' (' + shortMetrics.precision + ')',
  recall: metrics.recall + ' (' + shortMetrics.recall + ')',
}
const options = [...extraMetrics, ...usage]
export type OptionalColumn = (typeof options)[number]
const storageKey = 'webtestbench.columns.v1'

export function readColumns(): OptionalColumn[] {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null')
    return Array.isArray(saved) ? options.filter((key) => saved.includes(key)) : usage
  } catch {
    return usage
  }
}

export function Columns({
  visible,
  change,
}: {
  visible: OptionalColumn[]
  change: (next: OptionalColumn[]) => void
}) {
  const menu = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    const close = (event: PointerEvent) => {
      if (menu.current?.open && !menu.current.contains(event.target as Node))
        menu.current.open = false
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [])
  function apply(next: OptionalColumn[]) {
    change(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      return
    }
  }
  return (
    <details
      className="columns"
      ref={menu}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.currentTarget.open = false
          e.currentTarget.querySelector('summary')?.focus()
        }
      }}
    >
      <summary>
        <svg
          viewBox="0 0 18 18"
          width="16"
          height="16"
          stroke="currentColor"
          strokeWidth="1.5"
          fill="none"
          aria-hidden="true"
        >
          <rect x="1.5" y="2.5" width="15" height="13" rx="2" />
          <path d="M6.5 3v12m5-12v12" />
        </svg>
        Columns
      </summary>
      <div className="column-options">
        {options.map((key) => (
          <label key={key}>
            <input
              type="checkbox"
              checked={visible.includes(key)}
              onChange={(e) =>
                apply(e.target.checked ? [...visible, key] : visible.filter((k) => k !== key))
              }
            />
            {labels[key]}
          </label>
        ))}
        <button className="reset" onClick={() => apply(usage)}>
          Restore defaults
        </button>
      </div>
    </details>
  )
}
