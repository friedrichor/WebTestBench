import { ProfilePicker } from '../components/ProfilePicker'
import { useState, type CSSProperties } from 'react'
import {
  format,
  frontier,
  labs,
  logo,
  metrics,
  models,
  resources,
  type Model,
  type Metric,
  type Resource,
} from '../data/benchmark'
import { CapabilityPerformance } from './CapabilityPerformance'
import { Detection } from './Detection'
import { ToolUsage } from './ToolUsage'
import { distribution, statistics } from '../data/profile'
import './profile.css'

const performance = Object.keys(metrics) as Metric[]
const usage = Object.keys(resources) as Resource[]
const efficient = frontier(models, 'f1')
const percent = (n: number) => n.toFixed(2) + '%'

function Measure({
  label,
  data,
  display,
}: {
  label: string
  data: ReturnType<typeof distribution>
  display: (n: number) => string
}) {
  const { ordered, min, max, current, median, rank, position, leader } = data
  return (
    <div className="measure" tabIndex={0}>
      <div className="measure-label">{label}</div>
      <strong>{display(current)}</strong>
      <div className="scale" aria-hidden="true">
        {ordered.map((item) => (
          <i key={item.model.key} style={{ left: position(item.value) + '%' }} />
        ))}
        <i className="midpoint" style={{ left: position(median) + '%' }} />
        <i
          className="leader-point"
          style={{
            left: position(leader.value) + '%',
            background: rank === 1 ? 'var(--provider)' : labs[leader.model.lab][1],
          }}
        />
        {rank !== 1 && <i className="selected-point" style={{ left: position(current) + '%' }} />}
      </div>
      <div className="measure-rank">
        <span>#{rank}</span> of {ordered.length}
      </div>
      <div className="range-info" role="tooltip">
        <div>
          {leader === min ? 'Leader' : 'Min'} · {min.model.name} ({min.model.effort}){' '}
          <b>{display(min.value)}</b>
        </div>
        <div>
          Median <b>{display(median)}</b>
        </div>
        <div>
          {leader === max ? 'Leader' : 'Max'} · {max.model.name} ({max.model.effort}){' '}
          <b>{display(max.value)}</b>
        </div>
      </div>
    </div>
  )
}

export function ModelProfile({ model }: { model: Model }) {
  const [stat, setStat] = useState<(typeof statistics)[number]>('Mean')
  const [developer, color] = labs[model.lab]
  const scores = performance.map((key) => ({
    key,
    data: distribution(model, (m) => m.scores[key].value),
  }))
  const f1 = scores.find((item) => item.key === 'f1')!.data
  return (
    <div className="profile" style={{ '--provider': color } as CSSProperties}>
      <div className="profile-nav">
        <div className="crumb">
          <a href="#leaderboard">Leaderboard</a> <span>/</span> Model Profile
        </div>
        <ProfilePicker model={model} />
      </div>
      <div className="profile-title">
        <img src={logo(model)} alt="" />
        <h1>
          {model.name} <span>({model.effort})</span>
        </h1>
      </div>
      <section className="panel summary" aria-label="Model Overview">
        <div className="headline">
          <div>
            Rank<strong>#{f1.rank}</strong>
          </div>
          <div>
            Defect F1<strong>{percent(f1.current)}</strong>
          </div>
          {efficient.includes(model) && <span className="frontier-badge">Pareto Frontier</span>}
        </div>
        <dl>
          <div>
            <dt>Developer</dt>
            <dd>{developer}</dd>
          </div>
          <div>
            <dt>Harness</dt>
            <dd>{model.harness}</dd>
          </div>
          <div>
            <dt>Reasoning effort</dt>
            <dd>{model.effort}</dd>
          </div>
          <div>
            <dt>Trials</dt>
            <dd>{model.trials}</dd>
          </div>
        </dl>
      </section>
      <section className="panel">
        <div className="profile-heading">
          <h2>Performance Overview</h2>
          <div className="scale-key">
            <span>{model.name}</span>
            <span>All models</span>
            <span className="leader-key">Top 1</span>
          </div>
        </div>
        <div className="measures">
          {scores.map(({ key, data }) => (
            <Measure key={key} label={metrics[key]} data={data} display={percent} />
          ))}
        </div>
      </section>
      <section className="panel">
        <div className="profile-heading">
          <h2>Cost, Tokens, and Turns</h2>
          <div className="toggle" role="group" aria-label="Per-task statistic">
            {statistics.map((s) => (
              <button key={s} aria-pressed={s === stat} onClick={() => setStat(s)}>
                {s}
              </button>
            ))}
          </div>
        </div>
        <div className="measures" aria-live="polite">
          {usage.map((key) => (
            <Measure
              key={key}
              label={resources[key] + ' per task'}
              data={distribution(
                model,
                (m) => (stat === 'Mean' ? m[key] : m.percentiles[stat][key]),
                'lower',
              )}
              display={(v) => format(key, v)}
            />
          ))}
        </div>
      </section>
      <CapabilityPerformance model={model} />
      <ToolUsage key={model.key} model={model} />
      <Detection model={model} />
    </div>
  )
}
