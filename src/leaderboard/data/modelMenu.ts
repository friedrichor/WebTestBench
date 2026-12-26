import { effortOrder, labs, models, type Model } from './benchmark.ts'

const families: Record<string, string[]> = {
  claude: ['Fable', 'Opus', 'Sonnet', 'Haiku'],
  openai: ['Astra', 'Sol'],
  qwen: ['Max', 'Plus', 'Flash'],
}

function order(m: Model) {
  const [major, minor = 0] = (m.name.match(/\d+(?:\.\d+)?/)?.[0] ?? '0').split('.').map(Number)
  const index = families[m.lab]?.findIndex((name) => m.name.includes(name)) ?? -1
  const family = index < 0 ? Number.MAX_SAFE_INTEGER : index
  if (m.lab === 'claude') return [-major, family, -minor]
  return [-major, -minor, family]
}

function compare(a: Model, b: Model) {
  const x = order(a)
  const y = order(b)
  return (
    x[0] - y[0] ||
    x[1] - y[1] ||
    x[2] - y[2] ||
    a.name.localeCompare(b.name, 'en', { numeric: true }) ||
    effortOrder.indexOf(a.effort) - effortOrder.indexOf(b.effort) ||
    a.key.localeCompare(b.key)
  )
}

export const providers = Object.keys(labs)
  .map((lab) => ({
    name: labs[lab][0],
    options: models.filter((m) => m.lab === lab).sort(compare),
  }))
  .filter((provider) => provider.options.length)
