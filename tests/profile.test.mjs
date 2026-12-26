import test from 'node:test'
import assert from 'node:assert/strict'
import { models, resources } from '../src/leaderboard/data/benchmark.ts'
import { groupTools } from '../src/leaderboard/data/tools.ts'
import { distribution, detectionSummary } from '../src/leaderboard/data/profile.ts'

test('each profile has a unique route and ordered resource percentiles', () => {
  assert.equal(new Set(models.map((m) => m.key)).size, models.length)
  for (const model of models) {
    assert.match(model.key, /^[\w.-]+$/)
    assert.ok(model.trials > 0)
    for (const key of Object.keys(resources)) {
      const { P25, P50, P95 } = model.percentiles
      assert.ok(0 <= P25[key] && P25[key] <= P50[key] && P50[key] <= P95[key])
    }
  }
})

test('equal values share ranks and flat distributions stay centered', () => {
  const flat = distribution(models[0], () => 2)
  assert.equal(flat.rank, 1)
  assert.equal(flat.position(2), 50)
  assert.equal(flat.median, 2)
  const tied = distribution(models[2], (m) => (models.indexOf(m) < 2 ? 9 : 3))
  assert.equal(tied.rank, 3)
  assert.equal(tied.position(3), 0)
  assert.equal(tied.position(9), 100)
})

test('tool names are unique and suitable for display', () => {
  for (const model of models) {
    const names = model.toolUsage.tools.map((tool) => tool.name)
    assert.equal(names.length, new Set(names).size)
    for (const name of names) assert.match(name, /^[A-Za-z]+(?:_[a-z]+)*$/)
  }
})

test('tool categories preserve displayed totals', () => {
  for (const model of models) {
    const { callsPerTask, slices } = groupTools(model.toolUsage)
    assert.deepEqual(Object.keys(model.toolUsage).sort(), ['callsPerTurn', 'tools'])
    for (const tool of model.toolUsage.tools)
      assert.deepEqual(Object.keys(tool).sort(), ['callsPerTask', 'name'])
    assert.ok(Math.abs(slices.reduce((sum, s) => sum + s.calls, 0) - callsPerTask) < 1e-9)
    assert.ok(Math.abs(callsPerTask / model.toolUsage.callsPerTurn - model.turns) <= 0.0051)
  }
})

test('the overview combines the selected dimensions', () => {
  const model = {
    defects: {
      Completeness: { detected: 2, missed: 1.25, uncovered: 0.75 },
      Correctness: { detected: 0, missed: 0, uncovered: 1 },
    },
  }
  assert.deepEqual(detectionSummary(model, 'Overall'), {
    total: 5,
    detected: 2,
    covered: 3.25,
    missed: 1.25,
    uncovered: 1.75,
  })
  assert.equal(detectionSummary(model, 'Correctness').covered, 0)
})

test('defect totals match the flow diagram', () => {
  for (const model of models) {
    for (const dimension of Object.keys(model.defects)) {
      const d = detectionSummary(model, dimension)
      assert.ok(Number.isInteger(d.total))
      assert.ok(d.missed >= 0 && d.uncovered >= 0)
      assert.ok(Math.abs(d.total - d.detected - d.missed - d.uncovered) < 1e-10)
    }
  }
})

test('resource ranks prefer smaller values, preserving ties at every percentile', () => {
  for (const stat of ['Mean', 'P25', 'P50', 'P95']) {
    for (const key of Object.keys(resources)) {
      const value = (m) => (stat === 'Mean' ? m[key] : m.percentiles[stat][key])
      const values = models.map(value).sort((a, b) => a - b)
      for (const m of models) {
        const { rank, leader } = distribution(m, value, 'lower')
        assert.equal(rank, values.indexOf(value(m)) + 1)
        assert.equal(leader.value, values[0])
      }
    }
  }
})
