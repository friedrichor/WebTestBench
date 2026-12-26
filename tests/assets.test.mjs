import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import test from 'node:test'
import sites from '../src/overview/sites.json' with { type: 'json' }
import { models } from '../src/leaderboard/data/benchmark.ts'

function checkFiles(folder, names) {
  const actual = readdirSync(new URL('../public/' + folder, import.meta.url))
  assert.deepEqual(actual.sort(), [...names].sort(), folder)
}

test('each gallery application has a poster, a recording and an interactive preview', () => {
  const slugs = sites.map((site) => site.slug)
  assert.equal(new Set(slugs).size, slugs.length)
  for (const [folder, extension] of [['sites', 'webp'], ['clips', 'mp4'], ['previews', 'html']]) {
    checkFiles('overview/' + folder, slugs.map((slug) => slug + '.' + extension))
  }
})

test('provider logos match the model list', () => {
  checkFiles('logos', new Set(models.map((model) => model.lab + '.png')))
})
