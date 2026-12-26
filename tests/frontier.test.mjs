import test from 'node:test'
import assert from 'node:assert/strict'
import { frontier, models } from '../src/leaderboard/data/benchmark.ts'

test('exclude invalid log costs and dominated points, keep exact ties', () => {
  const points = [
    [null, 99],
    [3, 7],
    [2, 7],
    [1, 4],
    [2, 5],
    [2, 7],
    [4, 9],
    [0, 100],
    [-1, 100],
  ].map(([cost, value]) => ({ cost, scores: { f1: { value } } }))
  assert.deepEqual(frontier(points, 'f1'), [points[3], points[2], points[5], points[6]])
  assert.deepEqual(frontier([points[0]], 'f1'), [])
})

test('cost frontier matches pairwise dominance for each chart metric', () => {
  for (const metric of ['f1', 'precision', 'recall']) {
    const known = models.filter((m) => m.cost > 0)
    const score = (m) => m.scores[metric].value
    const expected = known.filter(
      (m) =>
        !known.some(
          (other) =>
            other.cost <= m.cost &&
            score(other) >= score(m) &&
            (other.cost < m.cost || score(other) > score(m)),
        ),
    )
    assert.deepEqual(
      frontier(models, metric),
      expected.sort((a, b) => a.cost - b.cost),
    )
  }
})
