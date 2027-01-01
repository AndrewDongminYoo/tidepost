import { test } from 'node:test'
import assert from 'node:assert/strict'
import { forecast, hullPose, surfaceAt } from '../src/game/weather'
import { SPAWN } from '../src/game/chart'

test('clear night reflects stars only on calm water and wind varies independently of daylight', () => {
  const values = Array.from({ length: 2000 }, (_, i) => forecast(i / 4, 'auto', 'clear', 1))
  assert(values.some((v) => v.glitter > 0.96))
  assert(values.some((v) => v.glitter === 0 && v.waves > 0.65))
  assert(new Set(values.map((v) => v.bearing)).size === 8)
  for (let i = 0; i < values.length; i++) {
    const v = values[i]
    assert(v.wind > 0.1 && v.wind < 12)
    assert.equal(forecast(i / 4, 'auto', 'clear', 0).glitter, 0)
    assert.equal(forecast(i / 4, 'calm', 'clear', 1).glitter, 1)
    assert.equal(forecast(i / 4, 'fresh', 'clear', 1).glitter, 0)
  }
})
test('a vessel rises and rolls smoothly with the same sea as its wake', () => {
  const pose = (t: number) => hullPose(SPAWN, t, forecast(t, 'fresh', 'rain'))
  let prior = pose(0)
  for (let i = 1; i < 2400; i++) {
    const t = i / 60,
      next = pose(t)
    assert(Math.abs(prior.lift - next.lift) < 0.032)
    assert(Math.abs(prior.roll - next.roll) < 0.016)
    assert(Math.abs(surfaceAt(SPAWN, t, forecast(t, 'auto', 'clear'))) < 0.55)
    prior = next
  }
})
