import { useState } from 'react'
import { views, type Model } from '../data/benchmark'
import { detectionSummary, type Dimension } from '../data/profile'
import './detection.css'

const pct = (n: number, total: number) => ((100 * n) / total).toFixed(2) + '%'
const count = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 })
type Data = ReturnType<typeof detectionSummary>

function ribbon(from: number, to: number, size: number) {
  return `M0 ${from} C50 ${from} 50 ${to} 100 ${to} v${size} C50 ${to + size} 50 ${from + size} 0 ${from + size} Z`
}

function Breakdown({ data, model }: { data: Data; model: Model }) {
  const { total, covered, uncovered, detected, missed } = data
  const [active, setActive] = useState<string | null>(null)
  const height = (n: number) => (n / total) * 150
  const a = height(detected),
    b = height(missed),
    c = height(uncovered)
  const flows = [
    { name: 'Detected', color: '#219573', value: detected, mid: 10, end: 0 },
    { name: 'Covered but missed', color: '#df8a35', value: missed, mid: 10 + a, end: a + 42 },
    { name: 'Uncovered', color: '#9ba4bb', value: uncovered, mid: 84 + a + b, end: 84 + a + b },
  ]
  const highlight = (name: string) => ({
    onPointerEnter: () => setActive(name),
    onPointerLeave: () => setActive(null),
    onFocus: () => setActive(name),
    onBlur: () => setActive(null),
  })
  const dim = (name: string) =>
    !!active && active !== name && !(active === 'Covered' && name !== 'Uncovered')
  return (
    <>
      <p className="profile-note">
        Counts are averaged over {model.trials} trials. Percentages weight defects equally.
        Leaderboard Recall weights apps equally.
      </p>
      <div className="defect-flow">
        <div className="flow-source">
          Defects<b>{count(total)}</b>
        </div>
        <div className="flow-graph">
          <svg viewBox="0 0 100 234" preserveAspectRatio="none" aria-hidden="true">
            <path
              d={ribbon(42, 10, a + b)}
              fill="#8067dc"
              opacity={active === 'Uncovered' ? 0.09 : 0.3}
              {...highlight('Covered')}
            />
            <path
              d={ribbon(42 + a + b, 84 + a + b, c)}
              fill="#9ba4bb"
              opacity={dim('Uncovered') ? 0.09 : 0.38}
              {...highlight('Uncovered')}
            />
          </svg>
          <i style={{ top: 42, height: 150, background: '#7660ce' }} />
          <i className="end" style={{ top: 10, height: a + b, background: '#7660ce' }} />
          <i className="end" style={{ top: 84 + a + b, height: c, background: '#9ba4bb' }} />
          <div
            className="covered-label"
            style={{ top: 10 + (a + b) / 2 }}
            {...highlight('Covered')}
          >
            Covered <b>{count(covered)}</b>
          </div>
        </div>
        <div className="flow-graph">
          <svg viewBox="0 0 100 234" preserveAspectRatio="none" aria-hidden="true">
            {flows.map((f) => (
              <path
                key={f.name}
                d={ribbon(f.mid, f.end, height(f.value))}
                fill={f.color}
                opacity={dim(f.name) ? 0.08 : 0.38}
                {...highlight(f.name)}
              />
            ))}
          </svg>
          {flows.map((f) => (
            <i
              key={f.name}
              className="end"
              style={{ top: f.end, height: height(f.value), background: f.color }}
            />
          ))}
        </div>
        <div className="flow-outcomes">
          {flows.map((f) => (
            <div
              key={f.name}
              tabIndex={0}
              {...highlight(f.name)}
              style={{
                top: Math.max(19, Math.min(215, f.end + height(f.value) / 2)),
                opacity: dim(f.name) ? 0.5 : 1,
              }}
            >
              {f.name}
              <b>
                {count(f.value)} · {pct(f.value, total)}
              </b>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

export function Detection({ model }: { model: Model }) {
  const [dimension, setDimension] = useState<Dimension>('Overall')
  return (
    <section className="panel detection">
      <div className="profile-heading">
        <h2>Defect Detection Breakdown</h2>
        <select
          aria-label="Defect Detection Breakdown dimension"
          value={dimension}
          onChange={(e) => setDimension(e.target.value as Dimension)}
        >
          {views.map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </div>
      <Breakdown model={model} data={detectionSummary(model, dimension)} />
    </section>
  )
}
