import { test } from 'node:test'
import assert from 'node:assert/strict'
import { initial, Log, recover } from '../src/game/log'
import { neutral } from '../src/game/boat'
import { legs, LIMIT, newTrail, recordPassage, restoreTrail } from '../src/game/trail'
import { packLogbook, readLogbook } from '../src/game/archive'
import { ISLANDS } from '../src/game/chart'
import { dist } from '../src/game/math'
test('a course can be steered, continued by pilot and taken back without losing either distance', () => {
  const log = new Log(initial())
  const b = log.boat
  log.step(0.48, { ...neutral, thrust: 1 })
  assert.ok(b.sail(ISLANDS[1].berth))
  for (let i = 0; i < 22; i++) log.step(0.1, neutral)
  const pilot = log.data.trail.pilot
  assert.ok(pilot > 0)
  log.step(0.1, { ...neutral, turn: -1 })
  assert.equal(log.data.trail.pilot, pilot)
  assert.ok(log.data.trail.hand > 0)
  assert.ok(Math.abs(b.distance - log.data.trail.hand - pilot) < 1e-8)
  const draws = legs(log.data.trail, b)
  assert.deepEqual(
    draws.map((l) => l.pilot),
    [false, true, false],
  )
  for (let i = 1; i < draws.length; i++) assert.deepEqual(draws[i - 1].path.at(-1), draws[i].path[0])
  assert.ok(dist(draws.at(-1)!.path.at(-1)!, b) < 0.001)
  log.save()
  const backup = packLogbook(log.data, () => null)
  assert.deepEqual(readLogbook(JSON.stringify(backup)).record, log.data)
  // Legacy logbooks retain total distance. No past sailing mode is inferred.
  const legacy = { ...backup, record: { ...backup.record, trail: undefined } }
  assert.deepEqual(readLogbook(JSON.stringify(legacy)).record.trail, newTrail())
  assert.equal(recover(JSON.stringify(legacy.record)).distance, b.distance)
})
test('the latest route stays within a fixed budget even on very long trips', () => {
  const trail = newTrail()
  let p = { x: 110, z: 0 }
  for (let i = 1; i <= 22000; i++) {
    const q = { x: Math.cos(i * 0.016) * 110, z: Math.sin(i * 0.016) * 110 }
    recordPassage(trail, p, q, dist(p, q), i % 4 === 0)
    p = q
  }
  assert.ok(trail.fixes.length <= LIMIT && trail.fixes.length > LIMIT - 257)
  assert.ok(trail.trimmed && trail.hand > 10000)
  assert.ok(restoreTrail(trail, trail.pilot + trail.hand))
  assert.equal(restoreTrail(trail, 20), undefined)
  assert.equal(restoreTrail({ ...newTrail(), fixes: [[9000, 0, 1]] }, 1), undefined)
  const a = packLogbook(initial(), () => null)
  a.record.trail.fixes = [[0, 9999, 0]]
  assert.throws(() => readLogbook(JSON.stringify(a)))
})
