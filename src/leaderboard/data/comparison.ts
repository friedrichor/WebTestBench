import comparisons from './matchups.json' with { type: 'json' }
import { modelByKey, models, type Model } from './benchmark.ts'

const prefix = '#/compare/'
const separator = '-vs-'
const ranked = [...models].sort((a, b) => b.scores.f1.value - a.scores.f1.value)

export function comparisonModels(hash: string) {
  const selected = new Set<Model>()
  const keys = hash.startsWith(prefix) ? hash.slice(prefix.length).replaceAll('/', separator) : ''
  for (const key of keys.split(separator)) {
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
  return prefix + rows.map((m) => m.key).join(separator)
}

const matchups: Record<string, number[]> = comparisons

export function headToHead(left: Model, right: Model) {
  const reverse = left.key > right.key
  const key = reverse ? right.key + ':' + left.key : left.key + ':' + right.key
  const shares = matchups[key] ?? []
  return reverse ? [...shares].reverse() : shares
}
