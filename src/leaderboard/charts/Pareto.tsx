import { ModelLink } from '../components/ModelLink'
import { useMemo, useState, type CSSProperties } from 'react'
import { useChartSize } from './useChartSize'
import {
  type ChartMetric,
  format,
  frontier,
  isHighestEffort,
  labs,
  logo,
  metrics,
  type Model,
} from '../data/benchmark'
import './pareto.css'

import { placeLabels } from './paretoLabels'

function costScale(values: number[], width: number) {
  const low = Math.log10(Math.min(...values))
  const high = Math.log10(Math.max(...values))
  const padding = Math.max(0.18, (high - low) * 0.12)
  const min = low - padding,
    max = high + padding
  const position = (v: number) => (Math.log10(v) - min) / (max - min)
  const ticks: number[] = []
  for (let e = Math.floor(min); e <= max; e++) {
    for (const multiple of [1, 2, 5]) {
      const v = multiple * 10 ** e
      const last = ticks.at(-1)
      if (
        position(v) >= 0 &&
        position(v) <= 1 &&
        (!last || (position(v) - position(last)) * width > 48)
      )
        ticks.push(v)
    }
  }
  if (ticks.length < 2)
    return {
      position,
      ticks: [Math.min(...values), Math.max(...values)].filter(
        (v, i, a) => !i || position(v) - position(a[0]) > 0.2,
      ),
    }
  return { position, ticks }
}

function scoreScale(values: number[]) {
  const low = Math.min(...values),
    high = Math.max(...values)
  const span = Math.max(2, high - low)
  const step = 10 ** Math.floor(Math.log10(span / 4))
  const unit = [1, 2, 2.5, 5, 10].map((n) => n * step).find((n) => span / n <= 5)!
  const min = Math.max(0, Math.floor((low - span * 0.15) / unit) * unit)
  const max = Math.ceil((high + span * 0.15) / unit) * unit
  const ticks = Array.from({ length: Math.round((max - min) / unit) + 1 }, (_, i) => min + i * unit)
  return { ticks, position: (v: number) => (v - min) / (max - min) }
}

type ParetoProps = {
  rows: Model[]
  profileBase?: string
  fixedMetric?: ChartMetric
}

export function Pareto({ rows, profileBase, fixedMetric }: ParetoProps) {
  const [selectedMetric, setMetric] = useState<ChartMetric>('f1')
  const metric = fixedMetric ?? selectedMetric
  const [focus, setHover] = useState<Model | null>(null)
  const [highlight, setHighlight] = useState<Model | null>(null)
  const active = focus ?? (metric === 'precision' ? highlight : null)
  const { ref: plot, width, height } = useChartSize(900, 420)
  const available = rows.filter((m) => m.cost !== null && m.cost > 0)
  const emphasis = (m: Model) =>
    active === m ? ' focus' : isHighestEffort(m) ? '' : ' lower-effort'
  const best = frontier(available, metric)
  const xScale = costScale(available.length ? available.map((m) => m.cost!) : [1], width)
  const yScale = scoreScale(available.length ? available.map((m) => m.scores[metric].value) : [0])
  const x = (m: Model) => xScale.position(m.cost!) * width
  const y = (m: Model) => (1 - yScale.position(m.scores[metric].value)) * height
  const labels = useMemo(
    () =>
      placeLabels(
        available.map((model) => ({ model, x: x(model), y: y(model) })),
        width,
        height,
        metric === 'precision' ? best.map((model) => ({ model, x: x(model), y: y(model) })) : [],
      ),
    [rows, metric, width, height],
  )
  return (
    <div className="panel chart">
      <div className="toolbar">
        <h2>Pareto Frontier: WebTestBench</h2>
        {!fixedMetric && (
          <div className="toggle" role="group" aria-label="Performance metric">
            {(['f1', 'precision', 'recall'] as const).map((key) => (
              <button key={key} aria-pressed={metric === key} onClick={() => setMetric(key)}>
                {key === 'f1' ? 'F1' : metrics[key]}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="legend">
        <span>Most attractive quadrant</span>
        <span>Pareto frontier</span>
      </div>
      <div className="plot-scroll">
        <div
          className="plot"
          ref={plot}
          style={{ minWidth: available.length > 8 ? 580 : available.length > 3 ? 520 : 0 }}
        >
          <div className="axis y-axis">{metrics[metric]} (%)</div>
          {!available.length ? (
            <p>No reported cost available.</p>
          ) : (
            <>
              <div className="quadrants" aria-hidden="true" />
              {yScale.ticks.map((t) => (
                <div
                  className="horizontal"
                  key={t}
                  style={{ bottom: yScale.position(t) * 100 + '%' }}
                >
                  <span>{+t.toPrecision(3)}</span>
                </div>
              ))}
              {xScale.ticks.map((t) => (
                <div className="vertical" key={t} style={{ left: xScale.position(t) * 100 + '%' }}>
                  <span>${+t.toPrecision(4)}</span>
                </div>
              ))}
              <svg width="100%" height={height} aria-hidden="true">
                <polyline
                  points={best.map((m) => x(m) + ',' + y(m)).join(' ')}
                  stroke="#7456eb"
                  strokeWidth="2"
                  fill="none"
                  strokeDasharray="6 5"
                />
                {labels
                  .filter((p) => p.showLine || (metric === 'precision' && active === p.model))
                  .map((p) => (
                    <line
                      key={p.model.key}
                      x1={p.x}
                      y1={p.y}
                      x2={p.anchorX}
                      y2={p.anchorY}
                      stroke={active === p.model ? '#6441e8' : '#9298ab'}
                      strokeWidth={active === p.model ? 2 : 1}
                      opacity={active === p.model || isHighestEffort(p.model) ? 1 : 0.5}
                    />
                  ))}
              </svg>
              {labels.map((p) => (
                <ModelLink
                  profileBase={profileBase}
                  model={p.model}
                  highlight={metric === 'precision' ? setHighlight : undefined}
                  key={p.model.key}
                  className={'tag' + emphasis(p.model)}
                  style={{ left: p.left, top: p.top, width: p.width }}
                >
                  {p.text}
                </ModelLink>
              ))}
              {available.map((m) => (
                <span
                  role="img"
                  tabIndex={0}
                  key={m.key}
                  className={'point' + emphasis(m)}
                  style={
                    { left: x(m), top: y(m), '--point-color': labs[m.lab][1] } as CSSProperties
                  }
                  aria-label={
                    m.name +
                    ' (' +
                    m.effort +
                    '), ' +
                    format('cost', m.cost) +
                    ', ' +
                    m.scores[metric].value +
                    '%'
                  }
                  onMouseEnter={() => setHover(m)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={(e) => {
                    if (e.currentTarget.matches(':focus-visible')) setHover(m)
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setHover(null)
                  }}
                  onBlur={() => setHover(null)}
                >
                  <img src={logo(m)} alt="" />
                </span>
              ))}
              {focus && available.includes(focus) && (
                <div
                  className="tooltip"
                  style={{
                    left: Math.max(-35, Math.min(width - 200, x(focus) - 90)),
                    top: y(focus) + (y(focus) > height - 105 ? -110 : 21),
                  }}
                >
                  <b>
                    {focus.name} ({focus.effort})
                  </b>
                  <div>
                    {metrics[metric]} · {focus.scores[metric].value}%
                  </div>
                  <div>{format('cost', focus.cost)} per task</div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
      <div className="axis">Average cost per task (USD, log scale)</div>
    </div>
  )
}
