import assert from 'node:assert/strict'
import { test } from 'node:test'
import { forecast } from '../src/game/weather'
import { apparentWind, Breeze } from '../src/game/wind'
import { wrapAngle } from '../src/game/math'

test('a moored boat shows true wind and a fast boat outruns a gentle following breeze', () => {
  const sea = forecast(18, 'calm')
  const wind = apparentWind(sea, -0.54, 0)
  assert(Math.abs(wrapAngle(wind.yaw - sea.direction)) < 1e-9)
  assert(Math.abs(wind.wind - sea.wind) < 1e-9)
  const full = apparentWind(sea, sea.direction, 8)
  assert(Math.abs(wrapAngle(full.yaw - sea.direction)) > 3.14)
  assert(Math.abs(full.wind + sea.wind - 8) < 1e-9)
})
test('sails get moving gradually after delivery and coast when a gust ends', () => {
  const breeze = new Breeze()
  const b = { yaw: 0, speed: 0 }
  const gust = forecast(13, 'fresh'),
    calm = forecast(13, 'calm')
  breeze.update(gust, b, 0, false)
  breeze.update(gust, b, 0.1, false)
  assert.equal(breeze.rotor, 0)
  breeze.update(gust, b, 0.2, true)
  const slow = breeze.rotor
  for (let i = 3; i <= 50; i++) breeze.update(gust, b, 0.1 * i, true)
  const atSpeed = breeze.rotor
  breeze.update(calm, b, 5.1, true)
  assert(breeze.rotor - atSpeed > slow * 4)
  const previous = breeze.rotor
  breeze.update(calm, b, 5.1, true)
  assert.equal(breeze.rotor, previous)
})
