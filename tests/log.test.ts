import test from 'node:test'
import assert from 'node:assert/strict'
import { Log, initial, recover } from '../src/game/log'
import { ISLANDS, SPAWN } from '../src/game/chart'
import { BOTTLES, CHAPTERS } from '../src/game/mail'
import { route, safe } from '../src/game/navigation'

test('only the current letter and its recipient can advance the story', () => {
  const log = new Log(initial())
  assert.equal(log.deliver(0), false)
  for (const [n, c] of CHAPTERS.entries()) {
    log.boat.sail(ISLANDS[c.island].berth, c.island)
    for (let i = 0; log.boat.target && i < 1100; i++) log.boat.update(0.07)
    assert.equal(log.deliver(n + 1), false)
    assert.equal(log.deliver(n), true)
    assert.equal(log.deliver(n), false)
  }
  assert.equal(log.done, true)
  assert.equal(log.deliver(CHAPTERS.length), false)
})
test('each bottle is reachable and unique', () => {
  const log = new Log(initial())
  for (const [n, p] of BOTTLES.entries()) {
    assert.ok(safe(p))
    assert.ok(route(log.boat, p).length)
    assert.ok(log.boat.sail(p))
    for (let i = 0; log.boat.target && i < 1100; i++) log.boat.update(0.07)
    assert.equal(log.nearbyBottle, n)
    assert.equal(log.takeBottle(n), true)
    assert.equal(log.takeBottle(n), false)
  }
  assert.equal(log.data.found.length, BOTTLES.length)
})
test('damaged or unknown saves recover without placing a boat on dry land', () => {
  assert.deepEqual(recover(null), initial())
  assert.deepEqual(recover('not json'), initial())
  assert.deepEqual(recover('{"version":21}'), initial())
  const invalid = JSON.stringify({
    ...initial(),
    pos: { ...ISLANDS[0] },
    chapter: 238,
    seconds: -4,
    found: [-1, 0, null, 5, 5, 8, 17],
  })
  const log = recover(invalid)
  assert.deepEqual(log.pos, SPAWN)
  assert.equal(log.chapter, 8)
  assert.equal(log.seconds, 0)
  assert.deepEqual(log.found, [0, 5])
})
