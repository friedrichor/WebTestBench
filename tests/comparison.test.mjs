import test from 'node:test'
import assert from 'node:assert/strict'
import { models } from '../src/leaderboard/data/benchmark.ts'
import { comparisonLink, comparisonModels, headToHead } from '../src/leaderboard/data/comparison.ts'

test('comparison links separate model keys with -vs- and accept slash-separated links', () => {
  for (const count of [2, 3, 4]) {
    const rows = models.slice(-count).reverse()
    const keys = rows.map((model) => model.key)
    const link = '#/compare/' + keys.join('-vs-')
    assert.equal(comparisonLink(rows), link)
    assert.deepEqual(comparisonModels(link), rows)
    assert.deepEqual(comparisonModels('#/compare/' + keys.join('/')), rows)
  }
})

test('comparison links preserve order, ignore invalid keys and enforce two to four distinct models', () => {
  const four = models.slice(0, 4).reverse()
  assert.deepEqual(comparisonModels(comparisonLink([...four, ...models])), four)
  const pair = comparisonModels('#/compare/unknown/' + four[0].key + '/' + four[0].key)
  assert.equal(pair.length, 2)
  assert.equal(pair[0], four[0])
  assert.notEqual(pair[0], pair[1])
})

test('every model pair has a complete percentage breakdown', () => {
  for (const [i, model] of models.entries()) {
    for (const other of models.slice(i + 1)) {
      const shares = headToHead(model, other)
      assert.equal(shares.length, 3)
      assert.ok(shares.every((n) => n >= 0 && n <= 100))
      assert.ok(Math.abs(shares.reduce((sum, n) => sum + n, 0) - 100) < 1e-8)
    }
  }
})

test('swapping models reverses the result without changing the original', () => {
  const [left, right] = models
  const shares = [...headToHead(left, right)]
  assert.deepEqual(headToHead(right, left), [...shares].reverse())
  assert.deepEqual(headToHead(left, right), shares)
})
