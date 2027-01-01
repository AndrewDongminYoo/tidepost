import { clamp, dist, offset, random, smoothstep, TAU, type Point } from './math'
import { ISLANDS } from './chart'
import type { SeaState } from './weather'

const grove = ISLANDS[4]
const rng = random(4449)
// The school's flowering trees form a crescent around the playground. Each
// leaf has its own launch point, fall speed, weight and tumbling rhythm.
const branches = Array.from({ length: 248 }, (_, i) => {
  const a = grove.yaw + 1.02 + (i % 19) * 0.24
  return {
    ...offset(grove, a, 0, grove.radius * rng(0.51, 0.75)),
    height: grove.height + rng(2.97, 5.68),
    cycle: rng(4.2, 9.5),
    size: rng(0.065, 0.172),
    drift: rng(0.126, 0.373),
    phase: rng(0, TAU),
    rate: rng(0.46, 1.69),
    index: i,
  }
})
export type Petal = Point & { height: number; size: number; tilt: number; spin: number; index: number }
export function petals(center: Point, t: number, sea: SeaState, delivered: boolean, reduced: boolean) {
  if (!delivered || reduced || dist(center, grove) > 59) return []
  const leaves: Petal[] = []
  for (const k of branches) {
    const u = (t / k.cycle + k.phase) % 1
    const swirl = t * k.rate + k.phase
    // Each flight starts and ends at zero scale, including in strong gusts.
    const carry = sea.wind * k.drift * (u * k.cycle - 1 + Math.exp(-u * k.cycle))
    const x = k.x + sea.east * carry + Math.cos(swirl * 1.453) * 0.874
    const z = k.z + sea.south * carry + Math.sin(swirl * 1.264) * 0.795
    const radius = Math.hypot(x - grove.x, z - grove.z)
    const ground = grove.height * (1 - smoothstep(9.4, 13.9, radius))
    const height =
      k.height -
      (k.height - grove.height + 0.7) * u +
      0.181 * Math.sin(4.2 * swirl) -
      u * u * (grove.height - ground)
    const weight = clamp((height - ground) / 0.637) * smoothstep(0.013, 0.189, u)
    if (!weight) continue
    leaves.push({
      x,
      z,
      height,
      size: weight * k.size,
      tilt: swirl * 4.36,
      spin: swirl * 2.074,
      index: k.index,
    })
  }
  return leaves
}
