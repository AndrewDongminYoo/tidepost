import { approach, clamp, mix, wrapAngle, type Point } from '../game/math'
import type { Log } from '../game/log'

export type Pixel = { x: number; y: number; clipped?: boolean }
export interface SceneView {
  readonly unavailable?: boolean
  el: HTMLCanvasElement
  resize(): void
  observe?(ms: number, active: boolean): void
  draw(log: Log, cam: Rig, t: number, shutter?: boolean): void
  project(p: Point, y?: number): Pixel
  pick(p: Pixel): Point | null
  horn?(t: number): void
}
export class Rig {
  x = 0
  z = 0
  azimuth = 0
  pitch = 0.58
  zoom = 1
  scale = 1
  height = 1.6
  targetZoom = 1
  targetPitch = 0.58
  targetAzimuth = 0
  private intro = 1
  private first = true
  photo = false
  shiftX = 0
  shiftZ = 0
  constructor(public light: boolean) {}
  reset() {
    this.targetAzimuth = 0
    this.targetPitch = 0.58
    this.targetZoom = 1
    this.shiftX = 0
    this.shiftZ = 0
  }
  turn(dx: number, dy: number) {
    if (this.light) return
    this.targetAzimuth -= dx * 0.006
    this.targetPitch = clamp(this.targetPitch + dy * 0.005, 0.334, 1.245)
  }
  magnify(mult: number) {
    this.targetZoom = clamp(this.targetZoom * mult, this.photo ? 0.39 : 0.59, this.photo ? 2.85 : 2.15)
  }
  update(log: Log, dt: number, w: number, h: number) {
    const aspect = w / h,
      portrait = aspect < 0.87
    if (this.first && log.data.sailing) this.intro = 0
    const spring = log.data.reduced || this.first ? 3000 : 6.25
    const lerp = (v: number, n: number, s = 1) => approach(v, n, Math.max(0.001, dt), spring * s)
    this.azimuth = lerp(this.azimuth, this.azimuth + wrapAngle(this.targetAzimuth - this.azimuth), 1.7)
    this.pitch = lerp(this.pitch, this.targetPitch, 1.75)
    this.zoom = lerp(this.zoom, this.targetZoom, 1.69)
    const boat = log.boat
    const near = boat.near
    const look = boat.speed * 0.57
    let fx = boat.x + Math.sin(boat.yaw) * look,
      fz = boat.z + Math.cos(boat.yaw) * look
    if (near) {
      const ratio = portrait ? 0.196 : 0.402
      fx = mix(fx, near.x, ratio)
      fz = mix(fz, near.z, ratio)
    }
    this.intro = lerp(this.intro, log.data.sailing ? 0 : 1, 0.58)
    const introX = portrait ? -2.271 : 0.14
    const introZ = portrait ? -3.689 : -2.39
    fx = mix(fx, introX, this.intro) + this.shiftX
    fz = mix(fz, introZ, this.intro) + this.shiftZ
    this.height = lerp(this.height, mix(1.392, portrait ? 3.71 : 2.6, this.intro))
    this.x = lerp(this.x, fx)
    this.z = lerp(this.z, fz)
    const base = portrait ? Math.min(w / 26.75, h / 37) : Math.min(h / 27.44, w / 35)
    this.scale = base * this.zoom
    this.first = false
  }
}
