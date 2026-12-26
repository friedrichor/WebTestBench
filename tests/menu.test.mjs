import test from 'node:test'
import assert from 'node:assert/strict'
import { defaultModels, models } from '../src/leaderboard/data/benchmark.ts'
import { providers } from '../src/leaderboard/data/modelMenu.ts'

test('provider menus contain every model once and keep series in release order', () => {
  const all = providers.flatMap((p) => p.options)
  assert.equal(all.length, models.length)
  assert.deepEqual(new Set(all), new Set(models))
  const names = all.map((m) => m.name)
  for (const [a, b] of [
    ['Claude Fable 5.2', 'Claude Opus 5.5'],
    ['Claude Opus 5.5', 'Claude Opus 5'],
    ['GPT-6.2 Astra', 'GPT-6.2 Sol'],
    ['GPT-6.2 Sol', 'GPT-6.1 Sol'],
    ['GPT-6.1 Sol', 'GPT-6 Astra'],
  ]) {
    assert.ok(names.indexOf(a) >= 0 && names.indexOf(a) < names.indexOf(b))
  }
})

test('default bars show one primary effort per visible model while menus retain all efforts', () => {
  const names = new Set(models.map((m) => m.name))
  for (const name of ['Qwen3.7 Max', 'DeepSeek V4 Pro', 'Qwen3.8 27B']) {
    assert.ok(names.delete(name))
  }
  assert.equal(defaultModels.length, names.size)
  assert.deepEqual(new Set(defaultModels.map((m) => m.name)), names)
  for (const name of ['Claude Opus 5.5', 'GPT-6.2 Sol']) {
    const efforts = (rows) => rows.filter((m) => m.name === name).map((m) => m.effort)
    assert.deepEqual(efforts(defaultModels), ['max'])
    assert.deepEqual(efforts(providers.flatMap((p) => p.options)), ['max', 'high', 'medium', 'low'])
  }
})
