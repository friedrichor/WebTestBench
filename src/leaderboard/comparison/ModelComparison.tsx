import { CapabilityMetric } from '../components/CapabilityMetric'
import { useState, type CSSProperties } from 'react'
import {
  format,
  labs,
  logo,
  metrics,
  resources,
  scoreFor,
  views,
  type Metric,
  type Model,
  type Resource,
} from '../data/benchmark'
import { comparisonLink, headToHead } from '../data/comparison'
import { groupTools, palette, type Category } from '../data/tools'
import { ProfilePicker } from '../components/ProfilePicker'
import './comparison.css'

const dimensions = views.filter((v) => v !== 'Overall')
const percent = (n: number) => n.toFixed(2) + '%'
const decimal = (n: number) => (n > 0 && n < 0.01 ? '<0.01' : n.toFixed(2))
type Entry = { model: Model; color: string }
type Series = {
  label: string
  values: number[]
  display: (n: number) => string
  lower?: boolean
  tint?: string
}

function entries(rows: Model[]) {
  const seen = new Set<string>()
  const alternatives = ['#7954d5', '#09899c', '#c24278']
  return rows.map((model) => {
    const primary = labs[model.lab][1]
    const color = seen.has(primary) ? alternatives.shift()! : primary
    seen.add(primary)
    return { model, color }
  })
}

function HeadToHead({ items }: { items: Entry[] }) {
  const [a, b] = items
  const shares = headToHead(a.model, b.model)
  if (!shares.length) return null
  const colors = [a.color, '#dfe1eb', b.color]
  return (
    <section className="panel duel">
      <div className="profile-heading">
        <h2>Head-to-Head</h2>
        <span>Mean Defect F1 per app</span>
      </div>
      <div className="duel-labels">
        {[a.model.name, 'Ties', b.model.name].map((label, i) => (
          <div key={i}>
            <strong>{Number(shares[i].toFixed(1))}%</strong>
            {label}
            {i !== 1 && ' wins'}
          </div>
        ))}
      </div>
      <div className="duel-track" aria-hidden="true">
        {shares.map((p, i) => (
          <i key={i} style={{ width: p + '%', background: colors[i] }} />
        ))}
      </div>
    </section>
  )
}

function Matrix({
  items,
  series,
  ceiling,
}: {
  items: Entry[]
  series: Series[]
  ceiling?: number
}) {
  return (
    <div className="compare-scroll">
      <table
        style={{
          minWidth: `calc(var(--metric-width, 174px) + ${items.length} * var(--model-width, 210px))`,
        }}
      >
        <thead>
          <tr>
            <th scope="col">Metric</th>
            {items.map(({ model, color }) => (
              <th key={model.key} scope="col">
                <i style={{ background: color }} />
                {model.name} <small>({model.effort})</small>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {series.map(({ label, values, display, lower, tint }) => {
            const max = Math.max(...values)
            const min = Math.min(...values)
            const scale = ceiling ?? max
            return (
              <tr key={label}>
                <th scope="row">
                  {tint && <i style={{ background: tint }} />}
                  {label}
                </th>
                {items.map(({ model, color }, i) => {
                  const value = values[i]
                  const best = !tint && min !== max && value === (lower ? min : max)
                  return (
                    <td key={model.key}>
                      <div className="compare-value">
                        <span className={best ? 'best' : ''}>{display(value)}</span>
                        <div aria-hidden="true">
                          <i
                            style={{
                              width: (scale ? (100 * value) / scale : 0) + '%',
                              background: color,
                            }}
                          />
                        </div>
                        {lower && min > 0 && <small>{(value / min).toFixed(2)}×</small>}
                      </div>
                    </td>
                  )
                })}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function CapabilityRadar({ items }: { items: Entry[] }) {
  const [metric, setMetric] = useState<Metric>('f1')
  const [focus, setFocus] = useState<number>()
  const series = dimensions.map((view) => ({
    label: view,
    values: items.map(({ model }) => scoreFor(model, view, metric)),
  }))
  const ceiling = Math.max(10, Math.ceil(Math.max(...series.flatMap((s) => s.values)) / 10) * 10)
  const axes = [
    [180, 34],
    [296, 235],
    [64, 235],
  ]
  const point = (i: number, v: number) => [
    180 + (axes[i][0] - 180) * v,
    168 + (axes[i][1] - 168) * v,
  ]
  const polygon = (values: number[]) => values.map((v, i) => point(i, v).join(',')).join(' ')
  return (
    <section className="panel">
      <div className="profile-heading">
        <h2>Capability Radar</h2>
        <CapabilityMetric metric={metric} setMetric={setMetric} />
      </div>
      <div className="radar-layout">
        <svg viewBox="0 0 360 267" aria-hidden="true">
          {[0.25, 0.5, 0.75, 1].map((v) => (
            <polygon key={v} points={polygon([v, v, v])} fill="none" stroke="#dce0eb" />
          ))}
          {axes.map(([x, y]) => (
            <line key={x} x1="180" y1="168" x2={x} y2={y} stroke="#dce0eb" />
          ))}
          {items.map(({ color, model }, i) => {
            const values = series.map((row) => row.values[i] / ceiling)
            return (
              <g
                key={model.key}
                opacity={focus === undefined || focus === i ? 1 : 0.12}
                fill={color}
              >
                <polygon
                  points={polygon(values)}
                  fillOpacity=".09"
                  stroke={color}
                  strokeWidth="2.2"
                />
                {values.map((v, j) => {
                  const [x, y] = point(j, v)
                  return <circle key={j} cx={x} cy={y} r="4" stroke="white" />
                })}
              </g>
            )
          })}
          {dimensions.map((label, i) => (
            <text key={label} textAnchor="middle" x={axes[i][0]} y={i ? 257 : 16}>
              {label}
            </text>
          ))}
          <text x="191" y="38">
            {ceiling}%
          </text>
        </svg>
        <div onMouseLeave={() => setFocus(undefined)}>
          {items.map(({ model, color }, i) => (
            <div
              className="radar-detail"
              key={model.key}
              tabIndex={0}
              onMouseEnter={() => setFocus(i)}
              onFocus={() => setFocus(i)}
              onBlur={() => setFocus(undefined)}
            >
              <i style={{ background: color }} />
              {model.name} <small>({model.effort})</small>
              <div>
                {series.map((row) => (
                  <span key={row.label}>
                    {row.label}
                    <b>{percent(row.values[i])}</b>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function ToolComparison({ items }: { items: Entry[] }) {
  const grouped = items.map(({ model }) => groupTools(model.toolUsage))
  const categories = (Object.keys(palette) as Category[])
    .map((category) => ({
      label: category,
      tint: palette[category],
      display: decimal,
      values: grouped.map((g) => g.slices.find((s) => s.category === category)?.calls ?? 0),
    }))
    .filter((row) => row.values.some(Boolean))
  return (
    <section className="panel">
      <div className="profile-heading">
        <h2>Tool Usage</h2>
        <span>Average calls per task</span>
      </div>
      {items.map(({ model }, i) => (
        <div className="tool-compare" key={model.key}>
          <span>{model.name}</span>
          <div>
            {categories.map(({ label, tint, values }) => {
              const share = grouped[i].callsPerTask ? values[i] / grouped[i].callsPerTask : 0
              return (
                <i
                  key={label}
                  title={
                    label + ' · ' + decimal(values[i]) + ' calls/task · ' + percent(100 * share)
                  }
                  style={{ background: tint, width: share * 100 + '%' }}
                />
              )
            })}
          </div>
          <strong>{decimal(grouped[i].callsPerTask)}</strong>
        </div>
      ))}
      <Matrix
        items={items}
        series={categories}
        ceiling={Math.max(...categories.flatMap((c) => c.values), 0)}
      />
    </section>
  )
}

export function ModelComparison({ rows }: { rows: Model[] }) {
  const items = entries(rows)
  function change(next: Model[]) {
    location.hash = comparisonLink(next)
  }
  const performance = (Object.keys(metrics) as Metric[]).map((key) => ({
    label: metrics[key],
    values: rows.map((m) => m.scores[key].value),
    display: percent,
  }))
  const usage = (Object.keys(resources) as Resource[]).map((key) => ({
    label: resources[key] + '/task',
    values: rows.map((m) => m[key]),
    display: (v: number) => format(key, v),
    lower: true,
  }))
  return (
    <div className="profile compare-page">
      <div className="crumb">
        <a href="#leaderboard">Leaderboard</a> <span>/</span> Model Comparison
      </div>
      <div className="profile-title">
        <h1>Model Comparison</h1>
        {rows.length < 4 && (
          <ProfilePicker exclude={rows} onPick={(m) => change([...rows, m])}>
            + Add model
          </ProfilePicker>
        )}
      </div>
      <div className="compare-picks">
        {items.map(({ model, color }, i) => (
          <div
            className="compare-pick"
            key={model.key}
            style={{ '--accent': color } as CSSProperties}
          >
            <ProfilePicker
              model={model}
              exclude={rows}
              onPick={(m) => change(rows.map((item) => (item === model ? m : item)))}
            >
              <img src={logo(model)} alt="" />
              <span>
                {model.name} <small>({model.effort})</small>
                <small>{model.harness}</small>
              </span>
            </ProfilePicker>
            {rows.length > 2 && (
              <button
                aria-label={'Remove ' + model.name}
                onClick={() => change(rows.filter((_, j) => i !== j))}
              >
                ×
              </button>
            )}
          </div>
        ))}
      </div>
      {items.length === 2 && <HeadToHead items={items} />}
      <section className="panel">
        <div className="profile-heading">
          <h2>Performance</h2>
          <span>Higher is better</span>
        </div>
        <Matrix items={items} series={performance} ceiling={100} />
      </section>
      <section className="panel">
        <div className="profile-heading">
          <h2>Cost &amp; Efficiency</h2>
          <span>Relative to the lowest mean in each row</span>
        </div>
        <Matrix items={items} series={usage} />
      </section>
      <CapabilityRadar items={items} />
      <ToolComparison items={items} />
    </div>
  )
}
