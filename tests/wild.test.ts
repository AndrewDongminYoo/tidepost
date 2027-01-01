import { rafts, gardens } from '../src/game/shallows'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { safe, route } from '../src/game/navigation'
import { FIELD, smallAnimals, specimens, visibleSubjects } from '../src/game/field'
import { swimmingWhales } from '../src/game/wild'
import { SPAWN } from '../src/game/chart'

test('all sea creatures swim clear of islands and reefs over a full cycle', () => {
  for (let i = 0; i < 1520; i++) {
    for (const p of [...smallAnimals(i / 5), ...rafts(i / 5), ...gardens, ...swimmingWhales(i / 5)]) {
      assert.ok(safe(p), JSON.stringify(p))
    }
  }
})
test('all eight observation areas are reachable and the subjects can be photographed', () => {
  for (const [id, p] of FIELD.entries()) {
    assert.ok(route(SPAWN, p.anchor).length > 0)
    let ok = false
    for (let i = 0; i < 92; i++) {
      const ids = visibleSubjects(specimens(i / 6, -100), p.anchor, 1024, 680, (s, y) => ({
        x: 512 + (s.x - p.anchor.x) * 25,
        y: 340 + ((s.z - p.anchor.z) * 0.56 - y * 0.82) * 25,
      }))
      if (ids.includes(id)) {
        ok = true
        break
      }
    }
    assert.ok(ok, p.name)
  }
})

import { Chorus, nurseries } from '../src/game/wild'
test('repeated horns and leaving the listening radius do not restart a whale dive', () => {
  const calls = new Chorus()
  const home = nurseries[0]
  assert.equal(calls.call(0, SPAWN), false)
  const before = swimmingWhales(8)
  assert.equal(calls.call(8, home), true)
  assert.deepEqual(swimmingWhales(8, calls), before)
  let last = before
  let voices = 0
  for (let i = 0; i < 1800; i++) {
    const t = 8 + i / 60
    if (i % 7 === 0 && i < 940) calls.call(t, home)
    if (calls.listen(t, home)) voices++
    const now = swimmingWhales(t, calls)
    for (let k = 0; k < now.length; k++) {
      assert.ok(Math.abs(now[k].lift - last[k].lift) < 0.036)
      assert.ok(Math.abs(now[k].pitch - last[k].pitch) < 0.009)
      assert.ok(Math.abs(now[k].phase - last[k].phase) < 0.012)
      if (k > 1) assert.equal(now[k].answer, 0)
    }
    last = now
  }
  assert.equal(voices, 3)
  assert.deepEqual(swimmingWhales(39, calls), swimmingWhales(39))
})
