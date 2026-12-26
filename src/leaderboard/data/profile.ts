import { models, type Model } from './benchmark.ts'

export const statistics = ['Mean', 'P25', 'P50', 'P95'] as const

export function distribution(
  model: Model,
  value: (m: Model) => number,
  direction: 'higher' | 'lower' = 'higher',
) {
  const ordered = models
    .map((m) => ({ model: m, value: value(m) }))
    .sort((a, b) => a.value - b.value)
  const min = ordered[0]
  const max = ordered[ordered.length - 1]
  const middle = Math.floor(ordered.length / 2)
  const median = (ordered[middle].value + ordered[Math.floor((ordered.length - 1) / 2)].value) / 2
  const current = value(model)
  const lower = direction === 'lower'
  const rank =
    1 + ordered.filter((item) => (lower ? item.value < current : item.value > current)).length
  const leader = lower ? min : max
  const position = (v: number) =>
    max.value === min.value ? 50 : (100 * (v - min.value)) / (max.value - min.value)
  return { ordered, min, max, current, median, rank, position, leader }
}

export type Dimension = keyof Model['defects'] | 'Overall'

export function detectionSummary(model: Model, dimension: Dimension) {
  const parts = dimension === 'Overall' ? Object.values(model.defects) : [model.defects[dimension]]
  const detected = parts.reduce((sum, d) => sum + d.detected, 0)
  const missed = parts.reduce((sum, d) => sum + d.missed, 0)
  const uncovered = parts.reduce((sum, d) => sum + d.uncovered, 0)
  const covered = detected + missed
  return { total: Math.round(covered + uncovered), detected, missed, uncovered, covered }
}
