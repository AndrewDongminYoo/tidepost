import { say } from '../text'
import { LIGHTS } from './constellation'
import { ISLANDS } from './chart'
import { FIELD } from './field'
import { BOTTLES } from './mail'
import { clearLine, distanceAlong, route, safe } from './navigation'
import { bearing, dist, wrapAngle, type Point } from './math'
import type { Boat } from './boat'

export type Mark =
  { kind: 'port' | 'field' | 'bottle' | 'star'; id: number } | { kind: 'point'; pos: Point }
export function validMark(item: unknown): item is Mark {
  if (!item || typeof item !== 'object' || !('kind' in item)) return false
  if (item.kind === 'point' && 'pos' in item) {
    const p = item.pos as Partial<Point> | null
    return !!p && Number.isFinite(p.x) && Number.isFinite(p.z) && safe(p as Point)
  }
  if (!('id' in item) || typeof item.id !== 'number' || !Number.isInteger(item.id) || item.id < 0)
    return false
  return item.kind === 'star'
    ? !!LIGHTS[item.id]
    : item.kind === 'port'
      ? !!ISLANDS[item.id]
      : item.kind === 'field'
        ? !!FIELD[item.id]
        : item.kind === 'bottle'
          ? !!BOTTLES[item.id]
          : false
}
export function markInfo(mark: Mark) {
  switch (mark.kind) {
    case 'star':
      return { position: LIGHTS[mark.id], name: LIGHTS[mark.id].name, port: null }
    case 'port':
      return { position: ISLANDS[mark.id].berth, name: ISLANDS[mark.id].name, port: mark.id }
    case 'field':
      return { position: FIELD[mark.id].anchor, name: FIELD[mark.id].name, port: FIELD[mark.id].land }
    case 'bottle':
      return { position: BOTTLES[mark.id], name: say.common.bottleLetter, port: null }
    case 'point':
      return { position: mark.pos, name: say.compass.point, port: null }
  }
}
export const portMark = (id: number): Mark => ({ kind: 'port', id })

// Hand steering and powered navigation share the same chart. This instrument
// can suggest a new bearing, but has no access to the throttle or rudder.
export class Compass {
  private origin?: Point
  private target?: Point
  private refresh = -1
  path: Point[] = []
  get next() {
    return this.path[0]
  }
  bearing = 0
  correction = 0
  distance = 0
  // The needle is precise. The key prompt allows enough room for the
  // rudder to settle before asking the player to turn the other way.
  get turnHint() {
    return Math.abs(this.correction) < 0.33 ? 0 : Math.sign(this.correction)
  }
  brakeHint(speed: number, target: Mark['kind'] = 'port') {
    const reach = target === 'point' ? 1.42 : target === 'bottle' ? 3.21 : 4.31
    return this.distance < reach + Math.abs(speed) * 0.174
  }
  sight(boat: Boat, destination: Point | null, t: number) {
    if (!destination) {
      this.path = []
      this.origin = this.target = undefined
      this.distance = 0
      return
    }
    if (boat.target) {
      this.path = boat.path
      this.origin = this.target = undefined
    } else {
      const moved = this.origin ? dist(boat, this.origin) : Infinity
      if (
        !this.target ||
        dist(destination, this.target) > 0.01 ||
        !this.path.length ||
        t < this.refresh ||
        moved > 3.45 ||
        (moved > 0.37 && t - this.refresh > 0.32)
      ) {
        this.target = { ...destination }
        this.origin = { x: boat.x, z: boat.z }
        this.refresh = t
        this.path = clearLine(boat, destination, 0.3) ? [destination] : route(boat, destination)
        // After passing a headland, point at the next visible gap.
        while (
          this.path.length > 1 &&
          dist(boat, this.path[0]) < 1.1 &&
          clearLine(boat, this.path[1], 0.04)
        )
          this.path.shift()
      }
    }
    this.distance = this.path.length ? distanceAlong(boat, this.path) : dist(boat, destination)
    this.bearing = bearing(boat, this.next ?? destination)
    this.correction = wrapAngle(this.bearing - boat.yaw)
  }
}
