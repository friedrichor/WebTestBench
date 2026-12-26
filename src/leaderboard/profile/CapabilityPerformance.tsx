import { CapabilityMetric } from '../components/CapabilityMetric'
import { useState } from 'react'
import { logo, metrics, scoreFor, views, type Model, type Metric } from '../data/benchmark'
import { distribution } from '../data/profile'
import './capabilityPerformance.css'

export function CapabilityPerformance({ model }: { model: Model }) {
  const [metric, setMetric] = useState<Metric>('f1')
  const rows = views
    .filter((view) => view !== 'Overall')
    .map((view) => ({
      view,
      ...distribution(model, (m) => scoreFor(m, view, metric)),
    }))
  const ceiling = Math.max(5, Math.ceil(Math.max(...rows.map((row) => row.max.value)) / 5) * 5)
  return (
    <section className="panel dimension-panel">
      <div className="profile-heading">
        <h2>Capability Performance</h2>
        <CapabilityMetric metric={metric} setMetric={setMetric} />
      </div>
      <div className="dimension-row dimension-head">
        <span>Dimension</span>
        <span>{metrics[metric]}</span>
        <span>Gap to leader</span>
        <span>Leader</span>
        <span>Rank</span>
      </div>
      {rows.map(({ view, rank, current, max }) => {
        const best = rank === 1 ? model : max.model
        return (
          <div className="dimension-row" key={view}>
            <strong>{view}</strong>
            <div className="dimension-result">
              <b>{current.toFixed(2)}%</b>
              <div className="dimension-track" aria-hidden="true">
                <div style={{ width: (current / ceiling) * 100 + '%' }} />
                <i style={{ left: (max.value / ceiling) * 100 + '%' }} />
              </div>
            </div>
            <span className="dimension-gap">
              {rank === 1 ? <b>Leader</b> : '−' + (max.value - current).toFixed(2) + ' pp'}
            </span>
            <div className="dimension-best">
              <img src={logo(best)} alt="" />
              <a href={'#/models/' + best.key}>
                {best.name} ({best.effort})
              </a>
              <b>{max.value.toFixed(2)}%</b>
            </div>
            <span className="dimension-rank">#{rank}</span>
          </div>
        )
      })}
    </section>
  )
}
