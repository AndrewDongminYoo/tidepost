import { RIM } from './chart'
import { dist, type Point } from './math'

// Coordinates in tenths of a chart unit (one display metre). The last item
// describes how the ship reached that point. The log never stores device GPS.
export type Fix = [east: number, south: number, pilot: 0 | 1]
export interface Trail {
  fixes: Fix[]
  hand: number
  pilot: number
  trimmed: boolean
}
export const LIMIT = 4096
export const newTrail = (): Trail => ({ fixes: [], hand: 0, pilot: 0, trimmed: false })
const point = ([east, south]: Fix) => ({ x: east / 10, z: south / 10 })
const fix = (p: Point, pilot: 0 | 1): Fix => [Math.round(p.x * 10), Math.round(p.z * 10), pilot]

export function restoreTrail(raw: Trail | undefined, total: number) {
  if (!raw || !Array.isArray(raw.fixes) || raw.fixes.length > LIMIT || typeof raw.trimmed !== 'boolean')
    return
  const meters = [raw.hand, raw.pilot]
  if (!meters.every((n) => Number.isFinite(n) && n >= 0) || raw.hand + raw.pilot > total + 0.001) return
  const fixes: Fix[] = []
  for (const f of raw.fixes) {
    if (
      !Array.isArray(f) ||
      f.length !== 3 ||
      !Number.isInteger(f[0]) ||
      !Number.isInteger(f[1]) ||
      Math.hypot(f[0], f[1]) > RIM * 10 ||
      (f[2] !== 0 && f[2] !== 1)
    )
      return
    fixes.push([f[0], f[1], f[2]])
  }
  return { fixes, hand: raw.hand, pilot: raw.pilot, trimmed: raw.trimmed }
}

export function recordPassage(trail: Trail, from: Point, to: Point, distance: number, powered: boolean) {
  if (distance <= 0) return
  const pilot = powered ? 1 : 0
  if (powered) trail.pilot += distance
  else trail.hand += distance
  const a = trail.fixes
  if (a.length === 0) a.push(fix(from, pilot))
  const last = a[a.length - 1]
  if (last[2] !== pilot && dist(point(last), from) > 0.075) a.push(fix(from, last[2]))
  if (last[2] !== pilot || dist(point(last), to) >= 1.14) a.push(fix(to, pilot))
  // Keep bounded memory even after many hours of free sailing. Totals span
  // the entire voyage. Cropping never joins two disconnected stretches.
  if (a.length > LIMIT) {
    a.splice(0, 256)
    trail.trimmed = true
  }
}

// Return consecutive legs for the two different line styles on the print.
export function legs(trail: Trail, boat: Point) {
  const { fixes: a } = trail
  const paths: { pilot: boolean; path: Point[] }[] = []
  if (a.length === 0) return paths
  for (let i = 1; i < a.length; i++) {
    const pilot = !!a[i][2]
    if (paths.at(-1)?.pilot !== pilot) paths.push({ pilot, path: [point(a[i - 1])] })
    paths.at(-1)!.path.push(point(a[i]))
  }
  if (!paths.length) paths.push({ pilot: !!a[0][2], path: [point(a[0])] })
  paths.at(-1)!.path.push(boat)
  return paths
}
