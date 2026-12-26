import { ModelLink } from '../components/ModelLink'
import { useModelPreview } from '../components/useModelPreview'
import { labs, logo, type Model } from '../data/benchmark'
import './scoreBars.css'

export function ScoreBars({ rows, profileBase }: { rows: Model[]; profileBase?: string }) {
  const { bind, tooltip } = useModelPreview()
  const ranked = [...rows].sort((a, b) => b.scores.f1.value - a.scores.f1.value)
  const step = Math.max(1, Math.ceil(ranked[0].scores.f1.value / 4))
  return (
    <div className="panel overview">
      <h3>Defect F1 (%)</h3>
      <div className="bar-scroll">
        <div className="bars" style={{ minWidth: ranked.length * 43 + 65 }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="tick" style={{ bottom: i * 25 + '%' }}>
              <span>{step * i}</span>
            </div>
          ))}
          {ranked.map((m) => (
            <div key={m.key} className="bar" {...bind(m)}>
              <span
                className="column"
                style={{
                  height: (m.scores.f1.value / (4 * step)) * 100 + '%',
                  background: labs[m.lab][1],
                }}
              >
                <strong>{m.scores.f1.value.toFixed(2)}</strong>
              </span>
              <img className="bar-logo" src={logo(m)} alt="" />
              <ModelLink profileBase={profileBase} model={m} className="bar-label">
                {m.name} <small>({m.effort})</small>
              </ModelLink>
            </div>
          ))}
        </div>
      </div>
      {tooltip}
    </div>
  )
}
