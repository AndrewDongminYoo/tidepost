import { Animals } from './animals'
import { ISLANDS, RIM } from '../game/chart'
import { random, clamp, TAU, dist, offset, mix, smoothstep, type Point } from '../game/math'
import type { Log } from '../game/log'
import { distanceAlong, sampleRoute } from '../game/navigation'
import { type Pixel, type SceneView, type Rig } from './camera'
import { skyTime } from './lighting'

const rng = random(901)
const droplets = Array.from({ length: 795 }, () => ({
  x: rng(0, 1),
  y: rng(0, 1),
  speed: rng(0.572, 1),
  alpha: rng(0.21, 0.82),
  r: rng(1, 2.83),
  phase: rng(0, TAU),
}))
function ratio(c: HTMLCanvasElement, scale = 1) {
  const d = Math.min(devicePixelRatio, 1.7) * scale
  c.width = innerWidth * d
  c.height = innerHeight * d
  const ctx = c.getContext('2d')!
  ctx.setTransform(c.width / innerWidth, 0, 0, c.height / innerHeight, 0, 0)
  return ctx
}
function visible(p: Pixel, pad = 50) {
  return !p.clipped && p.x >= -pad && p.y >= -pad && p.x <= innerWidth + pad && p.y <= innerHeight + pad
}
type Plume = Point & { born: number; vx: number; vz: number; r: number; life: number; spray: boolean }
const boatColor = '#fdf7dc'
export class Effects {
  readonly layer: HTMLCanvasElement
  private c: CanvasRenderingContext2D
  private steam: Plume[] = []
  private lastSmoke = 0
  soundAt = -10
  private animals: Animals
  private deliveredAt = -20
  private night = 0
  private t = 0
  private precipitationDrift = 0
  private weatherTime = 0
  constructor(
    private view: SceneView,
    private rig: Rig,
  ) {
    this.layer = document.createElement('canvas')
    this.layer.id = 'spray'
    this.layer.setAttribute('aria-hidden', 'true')
    this.c = ratio(this.layer)
    this.animals = new Animals(view, rig, this.c)
    this.view.el.after(this.layer)
  }
  resize() {
    this.c = ratio(this.layer)
  }
  ring() {
    if (this.t - this.soundAt < 2.38) return
    this.soundAt = this.t
    this.view.horn?.(this.t)
  }
  cheer() {
    this.deliveredAt = this.t
  }
  private ellipse(p: Pixel, width: number, height: number, color: string, angle = 0) {
    const c = this.c
    c.beginPath()
    c.ellipse(p.x, p.y, Math.max(0.01, width), Math.max(0.01, height), angle, 0, TAU)
    c.fillStyle = color
    c.fill()
  }
  private glow(p: Pixel, size: number, color: string, amount: number) {
    if (!visible(p, size) || amount <= 0.001) return
    const c = this.c
    c.save()
    c.globalCompositeOperation = 'screen'
    const light = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, size)
    light.addColorStop(0, '#fffcd7')
    light.addColorStop(0.142, color + 'bf')
    light.addColorStop(0.49, color + '4a')
    light.addColorStop(1, color + '00')
    c.fillStyle = light
    c.globalAlpha = amount
    c.fillRect(p.x - size, p.y - size, size * 2, size * 2)
    c.restore()
  }
  private lighthouse(t: number, log: Log) {
    if (log.data.chapter === 0) return
    const k = ISLANDS[0]
    const start = offset(k, k.yaw, -2.03, 0.712)
    if (dist(this.rig, start) > 47) return
    const p = this.view.project(start, k.height + 8.53)
    if (p.clipped) return
    const c = this.c,
      s = this.rig.scale
    // The first delivery lights the lamp in the morning, when the beam is too faint to
    // see. Sweep it once over the bay, so that the reward matches the words.
    const lit = t - this.deliveredAt
    const first =
      log.data.chapter === 1 && this.night < 0.08
        ? smoothstep(0, 0.9, lit) * (1 - smoothstep(4.2, 6, lit))
        : 0
    const light = 0.115 + Math.max(this.night, first) * 0.847
    this.glow(p, s * 4.07, '#ffc566', light)
    if (this.night < 0.08 && first === 0) return
    const angle = first > 0 ? this.rig.azimuth + 1.9 - 0.5 * lit : 0.441 * t
    const target = offset(start, angle, 0, 44)
    // Clip in front of the camera. A beam pointing toward the eye must
    // still cross the near edge, even if its far endpoint is behind us.
    let end = this.view.project(target, 2.82)
    const maxLength = Math.hypot(innerWidth, innerHeight) * 1.82
    if (end.clipped || Math.hypot(end.x - p.x, end.y - p.y) > maxLength) {
      const sample = this.view.project(
        offset(start, angle, 0, 1),
        k.height + 8.53 - (k.height + 8.53 - 2.82) / 44,
      )
      const factor = maxLength / (Math.hypot(sample.x - p.x, sample.y - p.y) || 1)
      end = { x: p.x + factor * (sample.x - p.x), y: p.y + factor * (sample.y - p.y) }
    }
    const theta = Math.atan2(end.y - p.y, end.x - p.x)
    const power = Math.max(this.night, first * 2.2) * (0.51 + 0.485 * Math.cos(angle - this.rig.azimuth))
    c.save()
    c.translate(p.x, p.y)
    c.rotate(theta)
    c.globalCompositeOperation = 'screen'
    const length = Math.hypot(p.x - end.x, p.y - end.y)
    const gradient = c.createLinearGradient(0, 0, length, 0)
    gradient.addColorStop(0, '#fff59a')
    gradient.addColorStop(0.556, '#ffdd8878')
    gradient.addColorStop(1, '#ffdc6500')
    c.fillStyle = gradient
    for (let i = 0; i < 12; i++) {
      const w = length * (0.193 - 0.0136 * i)
      c.globalAlpha = 0.061 * power
      c.beginPath()
      c.moveTo(0, -0.41 * s)
      c.lineTo(length, -w)
      c.lineTo(length, w)
      c.lineTo(0, 0.41 * s)
      c.closePath()
      c.fill()
    }
    c.restore()
  }
  private swirl(log: Log, t: number) {
    const b = log.boat,
      c = this.c,
      s = this.rig.scale
    const speed = clamp(Math.abs(b.speed) / 8.3)
    const breeze = log.sea
    if (t < this.lastSmoke) {
      this.lastSmoke = t
      this.steam.length = 0
    }
    if (t - this.lastSmoke > mix(0.487, 0.145, speed)) {
      this.lastSmoke = t
      const p = offset(b, b.yaw, 0, -0.47)
      this.steam.push({
        ...p,
        vx: breeze.east * breeze.wind * 0.194 + rng(-0.083, 0.083),
        vz: breeze.south * breeze.wind * 0.194 + rng(-0.083, 0.083),
        r: rng(0.133, 0.247),
        born: t,
        life: rng(1.23, 2.137),
        spray: false,
      })
    }
    this.steam = this.steam.filter((p) => t - p.born < p.life)
    for (const p of this.steam) {
      const dt = t - p.born,
        u = dt / p.life
      const pos = this.view.project(
        { x: p.x + p.vx * dt * (0.68 + dt * 0.362), z: p.z + p.vz * dt * (0.68 + dt * 0.362) },
        3.813 + dt * 1.85 - dt * dt * 0.161,
      )
      if (!visible(pos, s)) continue
      c.globalAlpha = 0.475 * (1 - u) ** 1.4
      const size = s * p.r * (0.859 + 2.97 * u)
      this.ellipse(pos, size, size * 0.886, '#fffaeb')
    }
    c.globalAlpha = 1
    if (this.night > 0.1) {
      const spot = this.view.project(offset(b, b.yaw, -0.46, 0.73), 2.961)
      this.glow(spot, s * 1.851, '#ffb243', this.night * 0.71)
    }
    const time = t - this.soundAt
    if (time >= 0 && time < 2.362) {
      c.lineWidth = 1.872
      c.strokeStyle = boatColor
      const pos = this.view.project(b, 1.278)
      for (let i = 0; i < 3; i++) {
        const u = (time - i * 0.232) / 1.787
        if (u <= 0 || u >= 1) continue
        c.globalAlpha = (1 - u) * 0.812
        c.beginPath()
        c.ellipse(pos.x, pos.y, (2.637 + u * 6.83) * s, (1.926 + u * 4.25) * s, 0, 0, TAU)
        c.stroke()
      }
      c.globalAlpha = 1
    }
  }
  private directions(log: Log, t: number) {
    if (this.rig.photo) return
    const b = log.boat,
      c = this.c,
      s = this.rig.scale
    if (b.target) {
      const distance = distanceAlong(b, b.path)
      const total = Math.min(distance, 36)
      for (let a = 3.1 + ((t * 1.437) % 1.23); a < total; a += 1.23) {
        const v = this.view.project(sampleRoute(b, b.path, a), 0.16)
        if (!visible(v)) continue
        c.globalAlpha = 0.795
        const r = clamp(s * 0.094, 1.7, 4.5)
        this.ellipse({ x: v.x, y: v.y + 1.35 }, r + 0.84, r * 0.824, '#0944638c')
        this.ellipse(v, r, r * 0.72, '#fff5d9')
      }
      c.globalAlpha = 1
    }
    const d = Math.hypot(b.x, b.z)
    if (d > RIM - 29) {
      const theta = Math.atan2(b.x, b.z)
      c.lineWidth = 2.316
      c.setLineDash([8, 8])
      c.strokeStyle = '#fce2c3ac'
      c.beginPath()
      for (let j = -81; j <= 81; j++) {
        const p = this.view.project(offset({ x: 0, z: 0 }, theta + 0.0035 * j, 0, RIM - 1.178), 0.085)
        c.lineTo(p.x, p.y)
      }
      c.stroke()
      c.setLineDash([])
    }
  }
  private confetti(time: number) {
    const dt = time - this.deliveredAt
    if (dt > 3.5 || dt < 0) return
    const c = this.c
    for (let i = 0; i < 145; i++) {
      const p = droplets[i],
        u = (dt - p.x * 0.5) * 0.35
      if (u < 0 || u >= 1) continue
      const x =
        (i % 2 === 0 ? p.speed * (0.326 + u * 0.421) : 1 - p.speed * (0.326 + u * 0.421)) * innerWidth
      const y = (0.42 + p.y * 0.27 - u * 2.63 * p.speed + u * u * 3.142) * innerHeight
      c.save()
      c.translate(x, y)
      c.rotate(p.phase + u * 14)
      c.globalAlpha = clamp(1.42 - u * 1.76)
      c.fillStyle = ['#e45939', '#fff3ba', '#ffbd35', '#269f9b', '#ffe6df'][i % 5]
      c.fillRect(-3, -6, 5 * Math.cos(u * 21 + p.phase), 11)
      c.restore()
    }
  }
  private air(log: Log, t: number) {
    const w = innerWidth,
      h = innerHeight
    const c = this.c
    if (log.air === 'clear') return
    const rain = log.air === 'rain'
    c.fillStyle = rain ? '#1c394b38' : '#c3edfa31'
    c.fillRect(0, 0, w, h)
    if (log.data.reduced) return
    const { wind, east, south } = log.sea
    const az = this.rig.azimuth
    const lateral = (east * Math.cos(az) - south * Math.sin(az)) * wind
    const gust = lateral * (rain ? 41 : 9)
    this.precipitationDrift += gust * clamp(t - this.weatherTime, 0, 0.136)
    this.weatherTime = t
    const count = clamp(Math.round((w * h) / 1733), 170, 795)
    if (rain) {
      c.lineWidth = 1.071
      c.strokeStyle = '#e7f6ff'
      c.lineCap = 'round'
    }
    for (let j = 0; j < count; j++) {
      const p = droplets[j]
      const u = (p.y + t * p.speed * (rain ? 1.462 : 0.088)) % 1
      const y = u * (h + 24) - 12
      const x =
        (((p.x * w +
          this.precipitationDrift * p.speed +
          Math.sin(t * 0.727 + p.phase) * (rain ? 7 : 44)) %
          w) +
          w) %
        w
      if (rain) {
        c.globalAlpha = p.alpha * 0.635
        c.beginPath()
        c.moveTo(x, y)
        c.lineTo(x + gust * 0.017 * p.speed, y + 16 * p.speed)
        c.stroke()
      } else {
        c.globalAlpha = p.alpha
        this.ellipse({ x, y }, p.r, p.r, '#fcfcf1')
      }
    }
    c.globalAlpha = 1
  }
  update(log: Log, t: number) {
    const c = this.c
    this.t = t
    c.clearRect(0, 0, innerWidth, innerHeight)
    const sky = skyTime(log.hours)
    this.night = Math.max(sky.night, sky.sunset * 0.365)
    this.directions(log, t)
    if (!log.data.reduced) this.swirl(log, t)
    this.lighthouse(t, log)
    this.animals.draw(log, t, this.soundAt, this.night)
    this.air(log, t)
    if (!log.data.reduced && !this.rig.photo) this.confetti(t)
  }
}
