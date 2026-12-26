import { useState } from 'react'
import type { Model } from '../data/benchmark'
import { groupTools, palette, type Category } from '../data/tools'
import './toolUsage.css'

const limit = 7
const decimal = (n: number) => (n > 0 && n < 0.01 ? '<0.01' : n.toFixed(2))

export function ToolUsage({ model }: { model: Model }) {
  const { callsPerTurn } = model.toolUsage
  const { tools, callsPerTask, slices } = groupTools(model.toolUsage)
  const [selected, setSelected] = useState<Category | null>(null)
  const [hover, setHover] = useState<Category | null>(null)
  const [expanded, setExpanded] = useState(false)
  const active = hover ?? selected
  const highlighted = slices.find((s) => s.category === active)
  const filtered = selected ? tools.filter((t) => t.category === selected) : tools
  const visible = expanded ? filtered : filtered.slice(0, limit)
  const percent = (calls: number) => decimal((calls * 100) / callsPerTask) + '%'
  function choose(category: Category | null) {
    setSelected(category === selected ? null : category)
    setExpanded(false)
    setHover(null)
  }
  function highlight(category: Category) {
    return {
      onPointerEnter: () => setHover(category),
      onPointerLeave: () => setHover(null),
      onFocus: () => setHover(category),
      onBlur: () => setHover(null),
    }
  }
  return (
    <section className="panel tool-panel">
      <div className="profile-heading">
        <h2>Tool Usage</h2>
        <span className="tool-harness">{model.harness}</span>
      </div>
      <div className="tool-stats">
        <div>
          Calls per task<strong>{decimal(callsPerTask)}</strong>
        </div>
        <div>
          Calls per turn<strong>{callsPerTurn === null ? '—' : decimal(callsPerTurn)}</strong>
        </div>
      </div>
      {!!callsPerTask && (
        <div className="tool-layout">
          <div>
            <div className="tool-subhead">
              <h3>Tool Distribution</h3>
              {selected && (
                <button className="reset" onClick={() => choose(null)}>
                  Clear filter
                </button>
              )}
            </div>
            <div className="tool-breakdown">
              <div className="tool-ring">
                <svg viewBox="0 0 200 200" aria-hidden="true">
                  {slices.map(({ category, calls }, index) => {
                    const start =
                      (slices.slice(0, index).reduce((sum, s) => sum + s.calls, 0) * 100) /
                      callsPerTask
                    const size = (calls * 100) / callsPerTask
                    const gap = slices.length > 1 ? Math.min(0.45, size * 0.15) : 0
                    return (
                      <circle
                        key={category}
                        cx="100"
                        cy="100"
                        r="82"
                        pathLength="100"
                        fill="none"
                        stroke={palette[category]}
                        strokeWidth={active === category ? 28 : 22}
                        opacity={active && active !== category ? 0.32 : 1}
                        strokeDasharray={`${size - gap} 100`}
                        strokeDashoffset={-start}
                        transform="rotate(-90 100 100)"
                        {...highlight(category)}
                        onClick={() => choose(category)}
                      />
                    )
                  })}
                </svg>
                <div>
                  <b>{decimal(highlighted?.calls ?? callsPerTask)}</b>
                  <span>Calls/task</span>
                  {highlighted && <span>{highlighted.category}</span>}
                </div>
              </div>
              <div className="tool-key" role="group" aria-label="Filter by tool category">
                {slices.map(({ category, calls }) => (
                  <button
                    key={category}
                    aria-pressed={category === selected}
                    {...highlight(category)}
                    onClick={() => choose(category)}
                    className={active === category ? 'emphasis' : ''}
                  >
                    <i style={{ background: palette[category] }} />
                    {category}
                    <span>{percent(calls)}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div>
            <div className="tool-subhead tool-columns">
              <h3>{selected ?? 'Most Used Tools'}</h3>
              <span>Calls/task</span>
              <span>Share</span>
            </div>
            {visible.map(({ name, category, calls }) => (
              <div
                key={name}
                className="tool-line"
                tabIndex={0}
                {...highlight(category)}
                data-muted={!!active && active !== category}
              >
                <span>{name}</span>
                <div>
                  <i
                    style={{
                      width: (calls / filtered[0].calls) * 100 + '%',
                      background: palette[category],
                    }}
                  />
                </div>
                <b>{decimal(calls)}</b>
                <b>{percent(calls)}</b>
              </div>
            ))}
            {filtered.length > limit && (
              <button
                className="tool-expand"
                aria-expanded={expanded}
                onClick={() => setExpanded(!expanded)}
              >
                {expanded ? 'Show less ↑' : 'View all ↓'}
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
