import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Resolution } from '../src/view/resolution'

test('sustained slow frames lower 3D cost, with a full-size shutter and slow recovery', () => {
  const quality = new Resolution()
  const ratio = (still = false) => quality.ratio(1440, 900, 2, still)
  let ms = 1
  const run = (n: number, dt: number, active = true) => {
    for (let i = 0; i < n; i++) quality.observe((ms += dt), active)
  }
  run(30, 16)
  run(1, 550)
  run(90, 16)
  assert.equal(ratio(), 1.75)
  run(60, 125, false)
  run(12, 100)
  assert.equal(ratio(), 1.75)
  run(125, 94)
  assert(ratio() < 1)
  assert.equal(ratio(true), 1.75)
  const low = ratio()
  run(190, 16)
  assert.equal(ratio(), low)
  run(1700, 16)
  assert.equal(ratio(), 1.75)
})
test('tiny windows never upscale and huge displays use a bounded number of samples', () => {
  const q = new Resolution()
  assert.equal(q.ratio(320, 480, 1), 1)
  assert.equal(q.ratio(2816, 1584, 1), 1)
  const scale = q.ratio(5120, 2880, 2, true)
  assert(5120 * 2880 * scale * scale <= 6300001)
})
