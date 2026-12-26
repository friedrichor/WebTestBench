import { media } from '../../shared/links.ts'
import results from './results.json' with { type: 'json' }

export const models = results.map(({ displayName, ...row }) => ({ ...row, name: displayName }))
export type Model = (typeof models)[number]
export const views = ['Overall', 'Completeness', 'Correctness', 'Constraint'] as const
export type View = (typeof views)[number]
export function scoreFor(m: Model, view: View, key: Metric) {
  return view === 'Overall' ? m.scores[key].value : m.dimensions[view][key]
}
export const metrics = {
  f1: 'Defect F1',
  coverage: 'Coverage',
  precision: 'Precision',
  recall: 'Recall',
}
export const shortMetrics = { f1: 'F1', coverage: 'Cov', precision: 'P', recall: 'R' }
export type Metric = keyof typeof metrics
export const resources = { cost: 'Cost', tokens: 'Tokens', turns: 'Turns' }
export type Resource = keyof typeof resources
export const labs: Record<string, [string, string]> = {
  claude: ['Anthropic', '#cc785c'],
  openai: ['OpenAI', '#1f1f1f'],
  gemini: ['Google', '#31996c'],
  minimax: ['MiniMax', '#f04468'],
  kimi: ['Moonshot AI', '#047AFE'],
  qwen: ['Qwen', '#ff7018'],
  deepseek: ['DeepSeek', '#396bef'],
  zai: ['Z.ai', '#1c7ff8'],
}
export function modelByKey(key: string) {
  return models.find((m) => m.key === key)
}

export const effortOrder = ['max', 'xhigh', 'high', 'medium', 'low']
export function isHighestEffort(model: Model) {
  return !models.some(
    (other) =>
      other.name === model.name &&
      other.lab === model.lab &&
      effortOrder.indexOf(other.effort) < effortOrder.indexOf(model.effort),
  )
}
const optInModels = new Set(['qwen3.7-max', 'deepseek-v4-pro', 'qwen3.8-27b'])
export const defaultModels = models.filter((m) => !optInModels.has(m.key) && isHighestEffort(m))
export const hasCosts = models.every((m) => m.cost !== null)
export const logo = (m: Model) => media + 'logos/' + m.lab + '.png'
export function format(axis: Resource, value: number | null) {
  if (value === null) return '—'
  if (axis === 'cost') return '$' + value.toFixed(2)
  return value.toFixed(2) + (axis === 'tokens' ? 'M' : '')
}

export type ChartMetric = Exclude<Metric, 'coverage'>
export function frontier(rows: Model[], metric: ChartMetric) {
  const points = rows
    .filter((m) => m.cost !== null && m.cost > 0)
    .sort((a, b) => a.cost! - b.cost! || b.scores[metric].value - a.scores[metric].value)
  let best = -Infinity
  let spend: number | undefined
  return points.filter((m) => {
    const score = m.scores[metric].value
    if (score < best || (score === best && spend !== m.cost)) return false
    best = score
    spend = m.cost!
    return true
  })
}
