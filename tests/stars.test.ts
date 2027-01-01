import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Log, initial, recover } from '../src/game/log'
import { ISLANDS } from '../src/game/chart'
import { CHAPTERS } from '../src/game/mail'
import { safe } from '../src/game/navigation'
import { packLogbook, readLogbook } from '../src/game/archive'
import { LAST_LIGHT, LIGHTS, starGoal } from '../src/game/constellation'

const afterSupper = () => {
  const state = initial()
  const home = ISLANDS[0]
  state.chapter = CHAPTERS.length
  state.pos = { ...home.berth, yaw: home.yaw }
  state.mark = starGoal(0)
  state.wind = 'fresh'
  state.air = 'rain'
  state.time = 'noon'
  return new Log(state)
}

test('old logbooks remain valid and an out-of-order beacon cannot skip a chapter', () => {
  const state = { ...initial(), stars: undefined }
  const packed = packLogbook(initial(), () => null)
  const legacy = { ...packed, record: state }
  assert.deepEqual(readLogbook(JSON.stringify(legacy)).record, initial())
  for (const [chapter, stars, id] of [
    [0, 0, 0],
    [8, 1, 2],
    [8, 8, 8],
    [8, 7, 7],
  ]) {
    const data = { ...initial(), chapter, stars, mark: starGoal(id) }
    const record = recover(JSON.stringify(data))
    assert.equal(record.mark, null)
    assert.throws(() => readLogbook(JSON.stringify({ ...packed, record: data })))
  }
})
test('all seven beacons are reachable manually and the last one needs a whale reply', () => {
  let log = afterSupper()
  assert.deepEqual([log.air, log.wind, log.hours], ['clear', 'calm', 22])
  let t = 0
  for (let n = 0; n < LIGHTS.length; n++) {
    assert.ok(safe(LIGHTS[n]))
    assert.equal(log.onWatch, true)
    assert.equal(log.data.stars, n)
    const b = log.boat,
      guide = log.compass
    for (let i = 0; i < 670; i++) {
      guide.sight(b, log.destination!.position, t)
      const abs = Math.abs(guide.correction)
      const brake = abs > 0.65 && b.speed > 3.1
      log.step(0.1, {
        thrust: +(!brake && abs < 0.55),
        turn: abs > 0.204 ? Math.sign(guide.correction) : 0,
        brake,
      })
      t += 0.1
      assert.equal(b.target, undefined)
      assert.ok(safe(b))
      if (log.lightStar() || log.callStar) break
    }
    if (n === LAST_LIGHT) {
      assert.equal(log.callStar, true)
      assert.equal(log.lightStar(), false)
      assert.equal(log.chorus.call(t, b), true)
      assert.equal(log.chorus.call(t + 0.82, b), false)
      assert.equal(log.chorus.listen(t + 1.3, b), false)
      assert.equal(log.chorus.listen(t + 1.6, b), true)
      assert.equal(log.lightStar(true), true)
    }
    assert.equal(log.data.stars, n + 1)
    assert.equal(log.lightStar(true), false)
    const snapshot = packLogbook(log.data, () => null)
    log = new Log(readLogbook(JSON.stringify(snapshot)).record)
    assert.equal(log.data.stars, n + 1)
  }
  assert.equal(log.tailStar, true)
  assert.equal(log.onWatch, false)
  assert.equal(log.mark, null)
  assert.deepEqual([log.air, log.wind, log.hours], ['rain', 'fresh', 12])
})
