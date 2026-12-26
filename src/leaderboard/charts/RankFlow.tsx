import { ModelLink } from '../components/ModelLink'
import { useState } from 'react'
import { useChartSize } from './useChartSize'
import {
  labs,
  logo,
  metrics,
  scoreFor,
  views,
  type Metric,
  type Model,
} from '../data/benchmark'
import { useModelPreview } from '../components/useModelPreview'

const gutter = 275
const rowHeight = 37
const y = (slot: number) => 64 + slot * rowHeight

export function RankFlow({ rows, metric }: { rows: Model[]; metric: Metric }) {
  const { ref, width } = useChartSize(1108)
  const chartWidth = Math.max(width, 990)
  const x = views.map((_, i) => gutter + (i * (chartWidth - 2 * gutter)) / (views.length - 1))
  const [highlight, setHighlight] = useState<Model | null>(null)
  const { bind, tooltip } = useModelPreview()
  const orders = views.map((view) => {
    const sorted = [...rows].sort((a, b) => scoreFor(b, view, metric) - scoreFor(a, view, metric))
    return new Map(
      sorted.map((m, slot) => {
        const score = scoreFor(m, view, metric)
        const rank = 1 + sorted.findIndex((item) => scoreFor(item, view, metric) === score)
        return [m, { slot, rank, score }]
      }),
    )
  })
  const series = rows
    .map((m) => {
      const nodes = orders.map((order) => order.get(m)!)
      const path = nodes
        .map(({ slot }, i) => {
          if (i === 0) return 'M' + x[0] + ' ' + y(slot)
          const mid = (x[i - 1] + x[i]) / 2
          return 'C' + [mid, y(nodes[i - 1].slot), mid, y(slot), x[i], y(slot)].join(' ')
        })
        .join(' ')
      return {
        m,
        nodes,
        path,
        color: labs[m.lab][1],
        active: highlight === m,
        top: nodes[0].rank <= 3,
      }
    })
    .sort((a, b) => Number(a.top) - Number(b.top))
  return (
    <div className="rank-scroll" ref={ref}>
      <svg
        className="rank-flow"
        viewBox={`0 0 ${chartWidth} ${56 + rows.length * rowHeight}`}
        role="group"
        aria-label={metrics[metric] + ' rank changes across capabilities'}
      >
        {views.map((view, i) => (
          <text className="rank-heading" key={view} x={x[i]} y={28} textAnchor="middle">
            {view}
          </text>
        ))}
        {rows.map((m, i) => (
          <line
            key={m.key}
            x1={x[0]}
            y1={y(i)}
            x2={x[3]}
            y2={y(i)}
            stroke="#d7d9e2"
            strokeDasharray="4 4"
          />
        ))}
        {series.map(({ m, nodes, path, color, active, top }) => {
          const strong = active || top
          return (
            <g
              key={m.key}
              className="rank-series"
              opacity={highlight && !active ? 0.22 : 1}
              onPointerEnter={() => setHighlight(m)}
              onPointerLeave={() => setHighlight(null)}
              onFocus={() => setHighlight(m)}
              onBlur={() => setHighlight(null)}
            >
              <path d={path} stroke="transparent" fill="none" strokeWidth={12} />
              <path
                d={path}
                stroke={color}
                strokeWidth={strong ? 3.4 : 1.55}
                fill="none"
                opacity={strong ? 1 : 0.79}
              />
              {[0, 3].map((i) => {
                const left = i === 0
                const pos = y(nodes[i].slot)
                return (
                  <g
                    key={i}
                    className="rank-name"
                    transform={'translate(' + (x[i] + (left ? -44 : 44)) + ',' + pos + ')'}
                  >
                    <image href={logo(m)} x={left ? 7 : -25} y={-9} width={18} height={18} />
                    <ModelLink model={m}>
                      <text
                        textAnchor={left ? 'end' : 'start'}
                        dy="0.35em"
                        fontWeight={strong ? 650 : 480}
                        fill={strong ? '#1d2035' : '#515668'}
                      >
                        {m.name} <tspan fontSize={12}>({m.effort})</tspan>
                      </text>
                    </ModelLink>
                  </g>
                )
              })}
            </g>
          )
        })}
        {series.map(({ m, nodes, color, active, top }) => (
          <g
            key={m.key}
            opacity={highlight && !active ? 0.22 : 1}
            onPointerEnter={() => setHighlight(m)}
            onPointerLeave={() => setHighlight(null)}
            onFocus={() => setHighlight(m)}
            onBlur={() => setHighlight(null)}
          >
            {nodes.map(({ slot, rank, score }, i) => {
              const numbered = top || active || rank <= 3
              return (
                <g
                  key={views[i]}
                  className="rank-node"
                  transform={'translate(' + x[i] + ',' + y(slot) + ')'}
                  {...bind(m, views[i])}
                  role="img"
                  aria-label={
                    m.name + ' · ' + views[i] + ' · rank ' + rank + ' · ' + score.toFixed(2) + '%'
                  }
                >
                  <circle r={14} fill="transparent" />
                  <circle r={numbered ? 11 : 4} stroke="white" strokeWidth="1.6" fill={color} />
                  {numbered && (
                    <text
                      textAnchor="middle"
                      dy=".35em"
                      fill="white"
                      fontSize="12"
                      fontWeight="700"
                    >
                      {rank}
                    </text>
                  )}
                </g>
              )
            })}
          </g>
        ))}
      </svg>
      {tooltip}
    </div>
  )
}
