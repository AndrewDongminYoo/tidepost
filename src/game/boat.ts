import { ISLANDS, SPAWN } from './chart'
import { approach, bearing, clamp, dist, offset, smoothstep, wrapAngle, type Point } from './math'
import { pushFree, route, safe } from './navigation'
export const CRUISE = 8.3
export type Helm = { thrust: number; turn: number; brake: boolean; heading?: number }
export const neutral: Helm = { thrust: 0, turn: 0, brake: false }
export class Boat {
  x: number
  z: number
  yaw: number
  speed = 0
  turn = 0
  private heldTurn = 0
  private turnTime = 0
  distance = 0
  path: Point[] = []
  targetName = ''
  targetIsland: number | null = null
  arrived = false
  constructor(p: Point & { yaw: number } = SPAWN) {
    this.x = p.x
    this.z = p.z
    this.yaw = p.yaw
  }
  get target() {
    return this.path.at(-1)
  }
  get near() {
    return ISLANDS.find((k) => dist(k.berth, this) < 4.5)
  }
  get docked() {
    return Math.abs(this.speed) < 1.8 ? this.near : undefined
  }
  sail(point: Point, island: number | null = null, title = '') {
    const path = route(this, point)
    if (!path.length) return false
    this.path = path
    this.targetIsland = island
    this.targetName = title
    this.arrived = false
    return true
  }
  cancel() {
    this.path = []
    this.targetIsland = null
    this.targetName = ''
  }
  update(dt: number, input: Helm = neutral) {
    this.arrived = false
    if (input.thrust || input.turn || input.brake || input.heading !== undefined) this.cancel()
    const key = input.heading === undefined ? Math.sign(input.turn) : 0
    if (!key || key !== this.heldTurn) this.turnTime = 0
    this.heldTurn = key
    while (dt > 0) {
      const step = Math.min(dt, 1 / 60)
      if (this.path.length) this.autopilot(step)
      else this.manual(step, input)
      dt -= step
    }
  }
  private advance(next: Point) {
    const p = safe(next) ? next : pushFree(next)
    if (!safe(p)) return
    const d = dist(this, p)
    this.distance += d
    this.x = p.x
    this.z = p.z
  }
  private manual(dt: number, input: Helm) {
    const thrust = input.brake ? 0 : input.thrust
    // A tap makes a small course correction. Holding the same key opens up
    // the rudder for a full turn. The thumbstick already has a target angle.
    if (this.heldTurn) this.turnTime = Math.min(0.55, this.turnTime + dt)
    const spin =
      input.heading !== undefined
        ? clamp(wrapAngle(input.heading - this.yaw) * 4, -2.6, 2.6)
        : input.turn * (1.65 + 0.4 * smoothstep(0.3, 0.55, this.turnTime))
    this.turn = approach(this.turn, spin, dt, 7)
    this.yaw = wrapAngle(this.yaw + this.turn * dt)
    const desired = thrust * (thrust < 0 ? CRUISE * 0.47 : CRUISE)
    this.speed = approach(this.speed, desired, dt, input.brake ? 6 : thrust ? 1.94 : 1.6)
    const next = offset(this, this.yaw, 0, this.speed * dt)
    this.advance(next)
    if (dist(next, this) > 0.001) this.speed *= Math.exp(-4.5 * dt)
  }
  private autopilot(dt: number) {
    const p = this.path[0],
      remaining = dist(p, this)
    const angle = bearing(this, p),
      err = wrapAngle(angle - this.yaw)
    const corner = this.path.length > 1 ? Math.abs(wrapAngle(angle - bearing(p, this.path[1]))) : Math.PI
    const limit = CRUISE * (1 - clamp(corner / 1.3)) * 0.9
    const goal =
      Math.min(CRUISE, Math.sqrt(remaining * 11 + limit * limit)) * clamp(1 - Math.abs(err) / 1.4, 0, 1)
    this.turn = clamp(err * 4.8, -2.3, 2.3)
    this.yaw = wrapAngle(this.yaw + this.turn * dt)
    this.speed = approach(Math.max(0, this.speed), goal, dt, 4.7)
    const distance = Math.min(remaining, this.speed * dt)
    this.advance(offset(this, angle, 0, distance))
    if (dist(p, this) < 0.02) {
      this.path.shift()
      if (!this.path.length) {
        this.cancel()
        this.speed = 0
        this.turn = 0
        this.arrived = true
      }
    }
  }
}
