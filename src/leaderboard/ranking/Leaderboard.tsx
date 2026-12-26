import { ModelLink } from '../components/ModelLink'
import { ModelFilters } from './ModelFilters'
import { ScoreBars } from '../charts/ScoreBars'
import { SortIcon } from '../components/SortIcon'
import { useModelPreview } from '../components/useModelPreview'
import { Columns, extraMetrics, readColumns, usage, type OptionalColumn } from './Columns'
import { useState, type CSSProperties } from 'react'
import {
  defaultModels,
  models,
  shortMetrics,
  format,
  labs,
  logo,
  metrics,
  resources,
  type Metric,
  type Model,
  type Resource,
} from '../data/benchmark'

type Column = Resource | Metric
const score = (m: Model) => m.scores.f1.value
const ranked = [...models].sort((a, b) => score(b) - score(a))

export function Leaderboard() {
  const [chartModels, setChartModels] = useState(defaultModels)
  const { bind, tooltip } = useModelPreview()
  const [sort, setSort] = useState<{ key: Column; asc: boolean } | null>(null)
  const [visible, setVisible] = useState(readColumns)
  const extras = extraMetrics.filter((k) => visible.includes(k))
  const usageKeys = usage.filter((k) => visible.includes(k))
  function changeColumns(next: OptionalColumn[]) {
    if (sort && sort.key !== 'f1' && !next.includes(sort.key)) setSort(null)
    setVisible(next)
  }
  const column = sort?.key ?? 'f1'
  const value = (m: Model) =>
    column in resources ? m[column as Resource] : m.scores[column as Metric].value
  const sorted = !sort
    ? ranked
    : [...ranked].sort((a, b) => {
        const x = value(a),
          y = value(b)
        if (x === null || y === null) return Number(x === null) - Number(y === null)
        return (x - y) * (sort.asc ? 1 : -1)
      })
  function heading(key: Column) {
    const isUsage = key in resources
    const label = isUsage ? resources[key as Resource] + '/task' : metrics[key as Metric]
    const active = sort?.key === key
    const next = !active
      ? { key, asc: key in resources }
      : sort.asc === key in resources
        ? { key, asc: !sort.asc }
        : null
    return (
      <th
        key={key}
        className={isUsage ? 'usage' : 'metric'}
        aria-sort={active ? (sort.asc ? 'ascending' : 'descending') : 'none'}
      >
        <button
          title={
            label +
            ' · ' +
            (next ? (next.asc ? 'Sort ascending' : 'Sort descending') : 'Restore default ranking')
          }
          onClick={() => setSort(next)}
        >
          {isUsage ? label : (key === 'f1' ? label : shortMetrics[key as Metric]) + ' (%)'}{' '}
          <SortIcon />
        </button>
      </th>
    )
  }
  return (
    <>
      <div className="toolbar">
        <h2>Leaderboard</h2>
        <ModelFilters picks={chartModels} change={setChartModels} />
        <Columns visible={visible} change={changeColumns} />
      </div>
      {!chartModels.length ? (
        <div className="panel overview empty">
          No models selected for the chart.{' '}
          <button className="reset" onClick={() => setChartModels(defaultModels)}>
            Restore defaults
          </button>
        </div>
      ) : (
        <ScoreBars rows={chartModels} />
      )}
      <div className="panel">
        <div
          className="scroll comparison"
          role="region"
          aria-label="Model leaderboard"
          tabIndex={0}
        >
          <table style={{ '--extra-count': extras.length } as CSSProperties}>
            <thead>
              <tr>
                <th title="Rank by Defect F1">
                  {sort ? (
                    <button
                      className="reset"
                      title="Reset sorting"
                      aria-label="Reset sorting"
                      onClick={() => setSort(null)}
                    >
                      ↺
                    </button>
                  ) : (
                    '#'
                  )}
                </th>
                <th>Model</th>
                {heading('f1')}
                {extras.map(heading)}
                {usageKeys.map(heading)}
              </tr>
            </thead>
            <tbody>
              {sorted.map((m) => {
                const rank = ranked.findIndex((item) => score(item) === score(m)) + 1
                return (
                  <tr key={m.key} {...bind(m)}>
                    <td>
                      {rank <= 3 ? <span className={`medal place-${rank}`}>{rank}</span> : rank}
                    </td>
                    <td>
                      <span className="model">
                        <img src={logo(m)} alt="" />
                        <ModelLink model={m} />
                        <small>{m.effort}</small>
                      </span>
                    </td>
                    <td className="metric">
                      <div className="score">
                        <div className="track">
                          <div
                            style={{
                              width: (score(m) / score(ranked[0])) * 100 + '%',
                              background: labs[m.lab][1],
                            }}
                          />
                        </div>
                        <strong>{score(m).toFixed(2)}</strong>
                      </div>
                    </td>
                    {extras.map((key) => (
                      <td className="metric" data-label={shortMetrics[key]} key={key}>
                        {m.scores[key].value.toFixed(2)}
                      </td>
                    ))}
                    {usageKeys.map((key) => (
                      <td className="usage" key={key}>
                        {format(key, m[key])}
                      </td>
                    ))}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        {tooltip}
      </div>
    </>
  )
}
