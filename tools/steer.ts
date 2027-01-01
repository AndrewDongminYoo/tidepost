import { Boat } from '../src/game/boat'
import { ISLANDS, SPAWN } from '../src/game/chart'
import { Compass } from '../src/game/compass'
import { dist } from '../src/game/math'
import { safe } from '../src/game/navigation'
let successes = 0,
  failures = 0,
  steps = 0
for (const home of [SPAWN, ...ISLANDS.map((k) => ({ ...k.berth, yaw: k.yaw }))]) {
  for (const island of ISLANDS) {
    if (dist(island.berth, home) < 3) continue
    const b = new Boat(home)
    const guide = new Compass()
    let i = 0
    // The helm only reads the signed correction and range. It uses the same
    // discrete thrust, brake and turn inputs as the player's arrow keys.
    for (; i < 750; i++) {
      guide.sight(b, island.berth, i * 0.1)
      const gap = guide.distance
      const angle = guide.correction
      const turning = Math.abs(angle) > 0.204
      const stop = gap < 3.91
      const brake = stop || (Math.abs(angle) > 0.65 && b.speed > 3.1)
      const thrust = +(gap > 3.91 && Math.abs(angle) < 0.551 && !brake)
      b.update(0.1, { turn: turning ? Math.sign(angle) : 0, brake, thrust })
      if (!safe(b)) throw Error('hit coast')
      if (b.target) throw Error('navigator took control')
      if (b.docked?.id === island.id) break
    }
    steps += i
    if (i < 750) successes++
    else {
      failures++
      console.log('Miss', home, 'to', island.name, 'at', b.x, b.z, 'path', guide.path.slice(0, 1))
    }
  }
}
console.log('Combined keys', { successes, failures, steps })
// Also follow the HUD literally, one key at a time. Sampling a little
// slower used to send the rudder oscillating past the desired bearing.
for (const interval of [0.12, 0.27, 0.35, 0.4, 0.45, 0.5]) {
  let reached = 0
  const frames = Math.round(60 * interval)
  for (const home of [SPAWN, ...ISLANDS.map((k) => ({ ...k.berth, yaw: k.yaw }))]) {
    for (const island of ISLANDS) {
      if (dist(island.berth, home) < 3) continue
      const boat = new Boat(home)
      const guide = new Compass()
      for (let t = 0; t < 55 && boat.docked?.id !== island.id;) {
        guide.sight(boat, island.berth, t)
        const brake = guide.brakeHint(boat.speed)
        const turn = brake ? 0 : guide.turnHint
        const input = { thrust: +(!turn && !brake), turn, brake }
        for (let j = 0; j < frames; j++) {
          boat.update(interval / frames, input)
          t += interval / frames
          if (boat.docked?.id === island.id) break
        }
        if (boat.target || !safe(boat)) throw Error('invalid passage')
      }
      if (boat.docked?.id === island.id) reached++
      else {
        failures++
        console.log('Missed HUD approach', interval, home, island.name)
      }
    }
  }
  console.log('Single key at a time', interval, 'seconds', reached, 'harbors')
}
if (failures) process.exitCode = 1
