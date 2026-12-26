import { CapabilityMetric } from '../components/CapabilityMetric'
import { ModelLink } from '../components/ModelLink'
import { RankFlow } from './RankFlow'
import { useState } from 'react'
import {
  models,
  logo,
  metrics,
  views,
  scoreFor,
  type View,
  type Model,
  type Metric,
} from '../data/benchmark'
import { SortIcon } from '../components/SortIcon'
import { useModelPreview } from '../components/useModelPreview'
import './capability.css'

const limit = 15
const measures = Object.keys(metrics) as Metric[]
const scales = new Map(
  measures.map((key) => {
    const peak = Math.max(...models.flatMap((m) => views.map((view) => scoreFor(m, view, key))))
    return [key, Math.max(5, Math.ceil(peak / 5) * 5)]
  }),
)

export function Capability() {
  const [metric, setMetric] = useState<Metric>('f1')
  const [flow, setFlow] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [sort, setSort] = useState<{ view: View; asc: boolean } | null>(null)
  const { bind, tooltip } = useModelPreview()
  const ranked = [...models].sort((a, b) => b.scores.f1.value - a.scores.f1.value)
  const visible = expanded ? ranked : ranked.slice(0, limit)
  const value = (m: Model, view: View) => scoreFor(m, view, metric)
  if (sort && !flow)
    visible.sort((a, b) => (value(a, sort.view) - value(b, sort.view)) * (sort.asc ? 1 : -1))
  return (
    <>
      <div className="toolbar">
        <h2>Capability Breakdown</h2>
        <div className="toggle view-mode" role="group" aria-label="Capability display">
          <button
            aria-label="Rank changes"
            title="Rank changes"
            aria-pressed={flow}
            onClick={() => setFlow(true)}
          >
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M2 2v16h16M5 13l5-6 3 3 5-6" />
            </svg>
          </button>
          <button
            aria-label="Scores"
            title="Scores"
            aria-pressed={!flow}
            onClick={() => setFlow(false)}
          >
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M3 2h14v5H3zM3 7h10v5H3zM3 12h6v5H3z" />
            </svg>
          </button>
        </div>
        <CapabilityMetric metric={metric} setMetric={setMetric} />
      </div>
      <div className="panel capabilities">
        <div id="capability-scores">
          {flow ? (
            <RankFlow metric={metric} rows={visible} />
          ) : (
            <div className="comparison" role="region" aria-label="Capability scores" tabIndex={0}>
              <table aria-label={metrics[metric] + ' by capability, percent'}>
                <thead>
                  <tr>
                    <th scope="col">Model</th>
                    {views.map((view) => {
                      const active = sort?.view === view
                      const next = !active
                        ? { view, asc: false }
                        : sort.asc
                          ? null
                          : { view, asc: true }
                      return (
                        <th
                          key={view}
                          scope="col"
                          aria-sort={active ? (sort.asc ? 'ascending' : 'descending') : 'none'}
                        >
                          <button
                            title={
                              view === 'Constraint'
                                ? 'Implicit rules and state constraints · Lowest average F1 in the benchmark'
                                : view
                            }
                            onClick={() => setSort(next)}
                          >
                            {view}
                            <SortIcon />
                          </button>
                        </th>
                      )
                    })}
                  </tr>
                </thead>
                <tbody>
                  {visible.map((m) => (
                    <tr key={m.key}>
                      <th scope="row">
                        <div>
                          <img src={logo(m)} alt="" />
                          <ModelLink model={m} />{' '}
                          <small>{m.effort}</small>
                        </div>
                      </th>
                      {views.map((view) => (
                        <td
                          key={view}
                          {...bind(m, view)}
                          aria-label={
                            m.name +
                            ' · ' +
                            view +
                            ' · ' +
                            metrics[metric] +
                            ' ' +
                            value(m, view).toFixed(2) +
                            '%'
                          }
                        >
                          <div className="meter">
                            <div
                              style={{
                                width: (value(m, view) / scales.get(metric)!) * 100 + '%',
                              }}
                            />
                          </div>
                          <span>{value(m, view).toFixed(2)}%</span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        {models.length > limit && (
          <button
            className="expand"
            aria-expanded={expanded}
            aria-controls="capability-scores"
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? 'Show top ' + limit : 'Show all models'}
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <path d="m3 5 4 4 4-4" />
            </svg>
          </button>
        )}
      </div>
      {tooltip}
    </>
  )
}
