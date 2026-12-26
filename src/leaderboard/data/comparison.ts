import comparisons from './matchups.json' with { type: 'json' }
import { modelByKey, models, type Model } from './benchmark.ts'

const ranked = [...models].sort((a, b) => b.scores.f1.value - a.scores.f1.value)

export function comparisonModels(hash: string) {
  const selected = new Set<Model>()
  for (const key of hash.split('/').slice(2)) {
    const model = modelByKey(key)
    if (model) selected.add(model)
    if (selected.size === 4) break
  }
  for (const model of ranked) {
    if (selected.size >= 2) break
    selected.add(model)
  }
  return [...selected]
}

export function comparisonLink(rows: Model[]) {
  return '#/compare/' + rows.map((m) => m.key).join('/')
}

const matchups: Record<string, number[]> = comparisons

export function headToHead(left: Model, right: Model) {
  const reverse = left.key > right.key
  const key = reverse ? right.key + ':' + left.key : left.key + ':' + right.key
  const shares = matchups[key] ?? []
  return reverse ? [...shares].reverse() : shares
}
