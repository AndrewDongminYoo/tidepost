import { test } from 'node:test'
import assert from 'node:assert/strict'
import { petals } from '../src/game/blossom'
import { ISLANDS } from '../src/game/chart'
import { dist } from '../src/game/math'
import { forecast } from '../src/game/weather'

test('the school grove only sheds petals after delivery and in view, with continuous wind drift', () => {
  const k = ISLANDS[4]
  const sample = (t: number, delivered = true, reduced = false) =>
    petals(k, t, forecast(t, 'fresh'), delivered, reduced)
  assert.deepEqual(sample(12, false), [])
  assert.deepEqual(sample(12, true, true), [])
  assert.deepEqual(petals(ISLANDS[1], 0, forecast(0), true, false), [])
  const a = sample(21.25),
    b = sample(21.26)
  assert(a.length > 100)
  for (const p of a) {
    assert(p.height > 0 && p.size > 0)
    const other = b.find((q) => q.index === p.index)
    if (!other) continue
    assert(dist(p, other) < 0.17 && Math.abs(p.height - other.height) < 0.25)
  }
})
