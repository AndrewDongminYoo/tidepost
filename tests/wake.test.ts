import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Boat } from '../src/game/boat'
import { Wake } from '../src/game/wake'
test('propeller bubbles disperse behind, retain the curve and vanish after stopping', () => {
  const boat = new Boat({ x: 0, z: 0, yaw: 0 }),
    wake = new Wake()
  boat.speed = 7
  for (let j = 0; j < 150; j++) {
    boat.z = (j * 7) / 50
    wake.update(boat, j * 0.02, false)
  }
  assert.ok(wake.spots.length > 300 && wake.spots.length < 2048)
  assert.ok(wake.spots.some((p) => p.x < -2 && p.z < boat.z - 6))
  assert.ok(wake.spots.some((p) => p.x > 2 && p.z < boat.z - 6))
  const old = wake.spots[0]
  boat.yaw = Math.PI / 2
  wake.update(boat, 2.98, false)
  assert.deepEqual(wake.spots[0], old)
  boat.speed = 0
  for (let j = 150; j < 310; j++) wake.update(boat, j * 0.02, false)
  assert.equal(wake.spots.length, 0)
})
test('wake emission is independent of monitor refresh rate, and clears in reduced motion', () => {
  const run = (fps: number) => {
    const wake = new Wake(),
      b = new Boat({ x: 0, z: 0, yaw: Math.PI / 2 })
    b.speed = 8
    for (let i = 0; i <= fps; i++) {
      b.x = (8 * i) / fps
      wake.update(b, i / fps, false)
    }
    const count = wake.spots.length
    wake.update(b, 1.2, true)
    assert.equal(wake.spots.length, 0)
    return count
  }
  const counts = [24, 30, 60, 75, 120].map(run)
  assert.ok(Math.max(...counts) - Math.min(...counts) <= 8, counts.join(','))
})
