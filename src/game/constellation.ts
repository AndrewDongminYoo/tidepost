import { say } from '../text'
import { dist, type Point } from './math'

// The seven beacons start offshore from the lighthouse, pass the kelp bed
// and coral shelf, then lead to the nursery north of the observation station.
const BEACONS = [
  { x: -11, z: 23 },
  { x: 3, z: 30 },
  { x: 23, z: 28 },
  { x: 47, z: 33 },
  { x: 60, z: 51 },
  { x: 49, z: 65 },
  { x: 31, z: 61 },
]
export const LIGHTS = BEACONS.map((at, i) => ({ ...at, ...say.lights[i] }))
export const LAST_LIGHT = LIGHTS.length - 1
export const starGoal = (id: number) => ({ kind: 'star' as const, id })
export function withinLight(p: Point, i: number) {
  return !!LIGHTS[i] && dist(p, LIGHTS[i]) <= (i === LAST_LIGHT ? 7.8 : 4.625)
}

// The whale is projected on the sea just beyond the last beacon. The seven
// points use the same coordinates as the illustration in the logbook.
export const SKY_POINTS = [
  [75, 52],
  [92, 95],
  [158, 79],
  [243, 56],
  [328, 93],
  [247, 147],
  [166, 127],
]
export const CHART_BOX = { x: 31, z: 51, width: 31, depth: 20 }
export const WHALE_OUTLINE =
  'M100 95Q88 59 58 45q26-9 48 16 25-13 46-5-27 8-36 34c51 3 78-50 159-46 51 2 81 16 81 48 0 33-54 55-101 48Q159 148 106 108Q81 94 58 98q13-14 42-3'
export const FLIPPER = 'M230 110q31 20 34 50-22-2-56-34'
export const SPRAY = 'M241 34q-2-12-16-15m23 14q3-14 17-17m-21 10-1-13m7 26 12-6'
