import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Boat } from '../src/game/boat'
import { ISLANDS, SPAWN, RIM } from '../src/game/chart'
import { clearLine, safe } from '../src/game/navigation'
import { dist, random } from '../src/game/math'
test('start and every port are clear', () => {
  for (const p of [SPAWN, ...ISLANDS.map((k) => k.berth)]) assert.ok(safe(p, 0.05), JSON.stringify(p))
})
test('every pair of harbors can be sailed between without getting stuck', () => {
  for (const a of [SPAWN, ...ISLANDS.map((k) => k.berth)])
    for (const b of ISLANDS) {
      if (a === b.berth) continue
      const boat = new Boat({ ...a, yaw: 2.7 })
      assert.ok(boat.sail(b.berth, b.id))
      let prev = a
      for (const p of boat.path) {
        assert.ok(clearLine(prev, p))
        prev = p
      }
      for (let i = 0; boat.target && i < 60 * 30; i++) {
        boat.update(1 / 30)
        assert.ok(safe(boat))
      }
      assert.ok(boat.arrived)
      assert.equal(boat.docked?.id, b.id)
      assert.ok(dist(boat, b.berth) < 0.1)
    }
})
test('manual input takes the helm and the boat stays afloat', () => {
  const rand = random(1234),
    boat = new Boat()
  boat.sail(ISLANDS[4].berth)
  for (let i = 0; i < 10000; i++) {
    boat.update(0.07, { thrust: rand(-0.2, 1), turn: rand(-1, 1), brake: false })
    assert.equal(boat.target, undefined)
    assert.ok(safe(boat))
    assert.ok(Math.hypot(boat.x, boat.z) < RIM)
  }
})
