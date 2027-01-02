import { Breeze } from '../game/wind'
import { Neighbors } from '../game/neighbors'
import { Animals } from './animals'
import { drawNeighbor } from './neighbors'
import { millSails, pennant } from './pennant'
import { rafts } from '../game/shallows'
import { floatingOtter, coralWater } from './lagoon'
import { marineLife } from './creatures'
import { drawMoonpool } from './moonpool'
import { petals } from '../game/blossom'
import { starWater } from './starlight'
import { hullPose, forecast, surfaceAt, type SeaState } from '../game/weather'
import { Wake } from '../game/wake'
import { asset } from '../assets/public'
import { BUOYS, ISLANDS, REEFS } from '../game/chart'
import { type Log } from '../game/log'
import { dist, offset, random, TAU, type Point } from '../game/math'
import meta from '../sea/sprites.json'
import { type Rig, type Pixel, type SceneView } from './camera'
import { skyTime } from './lighting'

const cos = Math.cos((35 * Math.PI) / 180),
  sin = Math.sin((35 * Math.PI) / 180)
const randomStream = random(313)
const sparkles = Array.from({ length: 940 }, () => ({
  x: randomStream(0, 58),
  z: randomStream(0, 77),
  phase: randomStream(0, TAU),
  size: randomStream(0.02, 0.32),
}))
export class Lightweight implements SceneView {
  readonly wake = new Wake()
  private breeze = new Breeze()
  private readonly neighbors = new Neighbors()
  private alarm = -10
  private night = 0
  private overlay?: Animals
  private moon?: Promise<void>
  readonly ctx: CanvasRenderingContext2D
  assets = new Map<string, HTMLImageElement>()
  w = 1
  h = 1
  scale = 1
  x = 0
  z = 0
  height = 0
  constructor(readonly el: HTMLCanvasElement) {
    this.ctx = el.getContext('2d', { alpha: false })!
    this.resize()
  }
  async load(hours = 10) {
    const base = this.decode([
      'sea',
      'boat',
      'mill-0',
      ...ISLANDS.filter((k) => k.id !== 1).map((k) => 'island-' + k.id),
      ...meta.rock.map((_, i) => 'rock-' + i),
    ])
    if (hours < 7 || hours >= 17) await this.moonlight()
    await base
  }
  private moonlight() {
    if (!this.moon)
      this.moon = this.decode(['night-boat', ...ISLANDS.map((k) => 'night-island-' + k.id)]).catch(
        () => {},
      )
    return this.moon
  }
  private async decode(names: string[]) {
    await Promise.all(
      names.map(async (name) => {
        const image = new Image()
        image.src = asset('sprites/' + name + '.webp')
        await image.decode()
        this.assets.set(name, image)
      }),
    )
  }
  horn(t: number) {
    this.alarm = t
  }
  resize() {
    const ratio = Math.min(devicePixelRatio, 1.67)
    this.w = innerWidth
    this.h = innerHeight
    this.el.width = this.w * ratio
    this.el.height = this.h * ratio
    this.ctx.setTransform(this.el.width / this.w, 0, 0, this.el.height / this.h, 0, 0)
  }
  project(p: Point, y = 0): Pixel {
    const s = this.scale
    return {
      x: this.w * 0.5 + (p.x - this.x) * s,
      y: this.h * 0.5 + ((p.z - this.z) * sin - (y - this.height) * cos) * s,
    }
  }
  pick(p: Pixel) {
    return {
      x: this.x + (p.x - this.w * 0.5) / this.scale,
      z: this.z + ((p.y - this.h * 0.5) / this.scale - this.height * cos) / sin,
    }
  }
  private sea(t: number, sea: SeaState) {
    const { ctx: c, scale: s, w, h } = this
    const a = this.project({ x: 0, z: 0 })
    const tile = this.assets.get('sea')!,
      tw = s * 48,
      th = (tw * tile.height) / tile.width
    let x0 = (a.x + Math.sin(t * 0.24) * s * 0.36) % tw
    let y0 = (a.y + Math.cos(t * 0.39) * s * 0.106) % th
    if (x0 > 0) x0 -= tw
    if (y0 > 0) y0 -= th
    for (let x = x0; x < w; x += tw)
      for (let y = y0; y < h; y += th) c.drawImage(tile, x, y, tw + 1, th + 1)
    c.fillStyle = '#fffddd'
    if (sea.waves > 0.53) {
      c.save()
      c.globalCompositeOperation = 'screen'
      const strength = (sea.waves - 0.53) * 0.596
      const angle = Math.atan2(sea.south * sin, sea.east)
      for (let i = 0; i < 439; i++) {
        const k = sparkles[i],
          cross = t * (0.589 + k.size * 1.84) + k.phase
        const x = ((((a.x + k.x * 29 + Math.sin(cross) * 19) % (w + 88)) + w + 88) % (w + 88)) - 44
        const y = ((((a.y + k.z * 22 + Math.cos(cross) * 9) % (h + 88)) + h + 88) % (h + 88)) - 44
        c.globalAlpha = Math.max(0, Math.sin(cross * 0.97)) * strength * 0.628
        c.beginPath()
        c.ellipse(x, y, (k.size + 0.023) * s * 0.14, (k.size + 0.195) * s * 1.824, angle, 0, TAU)
        c.fill()
      }
      c.restore()
    }
    const minX = this.x - w / (2 * s),
      maxX = this.x + w / (2 * s)
    const minZ = this.z - h / (2 * s * sin) - (this.height * cos) / sin,
      maxZ = minZ + h / (s * sin)
    for (const k of sparkles) {
      const q = Math.sin(t * (0.856 + sea.waves * 2.056 + k.size * 4) + k.phase)
      if (q < 0.27) continue
      const x = k.x + Math.sin(t * 0.648 + k.phase) * 0.34,
        z = k.z + Math.sin(t * 0.66 + k.phase) * 0.17
      const r = k.size * s * q
      c.globalAlpha = (q - 0.27) * (0.293 + 0.957 * sea.waves) * (1 - sea.glitter * 0.89)
      for (let i = x + Math.ceil((minX - x) / 58) * 58; i < maxX; i += 58)
        for (let j = z + Math.ceil((minZ - z) / 77) * 77; j < maxZ; j += 77) {
          const x1 = a.x + s * i,
            y1 = a.y + s * j * sin
          c.beginPath()
          c.ellipse(x1, y1, r, Math.max(0.41, r * 0.163), -0.157, 0, TAU)
          c.fill()
          if (q > 0.972 && k.size > 0.277) {
            c.beginPath()
            c.ellipse(x1, y1, r * 0.084, r * 0.674, 0.182, 0, TAU)
            c.fill()
          }
        }
    }
    c.globalAlpha = 1
  }
  private land(index: number, log: Log, t: number) {
    const { ctx: c, scale: s } = this
    const k = ISLANDS[index],
      m = meta.island[index]
    const pos = this.project(k, m.h),
      w = s * m.width,
      h = s * m.height
    const moon = this.assets.get('night-island-' + index)
    const night = moon ? this.night : 0
    if (night < 0.995) {
      c.globalAlpha = 1 - night * night
      c.drawImage(
        this.assets.get(index === 1 ? 'mill-0' : 'island-' + index)!,
        pos.x - w * 0.5,
        pos.y - h * 0.5,
        w,
        h,
      )
    }
    if (moon && night > 0.005) {
      c.globalAlpha = night
      c.drawImage(moon, pos.x - w * 0.5, pos.y - h * 0.5, w, h)
    }
    c.globalAlpha = 1
    const people = this.neighbors.poses.filter((p) => dist(p, k) < k.radius + 4)
    for (const p of people.sort((a, b) => a.z - b.z)) drawNeighbor(c, this, s, p, this.night)
    if (index === 4) {
      c.save()
      for (const k of petals(this, t, log.sea, log.data.chapter > 4, log.data.reduced)) {
        const p = this.project(k, k.height)
        const size = k.size * s
        c.fillStyle = k.index % 4 === 0 ? '#ff8d9f' : '#ffdae0'
        c.globalAlpha = 1 - night * 0.38
        c.beginPath()
        c.ellipse(p.x, p.y, size, size * (0.21 + 0.467 * Math.abs(Math.cos(k.tilt))), k.spin, 0, TAU)
        c.fill()
      }
      c.restore()
    }
    if (index === 1) millSails(c, this, s, this.breeze, night)
    if (log.data.chapter > index) {
      const left = this.project(offset(k, k.yaw, -3.21, k.radius * 0.574), k.height + 3.74)
      const right = this.project(offset(k, k.yaw, 3.21, k.radius * 0.574), k.height + 3.74)
      c.strokeStyle = '#453934'
      c.lineWidth = 0.043 * s
      for (const sign of [-1, 1]) {
        const p = this.project(offset(k, k.yaw, sign * 3.21, k.radius * 0.574), k.height + 3.74)
        c.beginPath()
        c.moveTo(p.x, p.y)
        c.lineTo(p.x, p.y + 3.74 * cos * s)
        c.stroke()
      }
      const cord = (u: number) => ({
        x: left.x + (right.x - left.x) * u,
        y: left.y + (right.y - left.y) * u + s * 0.63 * Math.sin(u * Math.PI),
      })
      for (let j = 0; j < 17; j++) {
        const a = cord(j / 17),
          b = cord((j + 1) / 17)
        c.beginPath()
        c.moveTo(a.x, a.y)
        c.lineTo(b.x, b.y)
        c.stroke()
        c.lineTo((a.x + b.x) * 0.5 + 0.11 * s * Math.sin(j + t * 2), (a.y + b.y) * 0.5 + 0.426 * s)
        c.fillStyle = ['#fff7ca', '#fdbf29', '#ee4527', '#209b9b'][j % 4]
        c.fill()
      }
    }
  }
  private boat(log: Log, t: number) {
    const { ctx: c, scale: s } = this
    const b = log.boat
    const night = this.assets.get('night-boat')
    const amount = night ? this.night : 0
    const sprite = this.assets.get('boat')!
    const frame = (Math.round((b.yaw / TAU) * 48) + 48) % 48
    const sx = (frame % 8) * 320,
      sy = Math.floor(frame / 8) * 320
    const pose = hullPose(b, t, log.sea)
    const p = this.project(b, meta.boat[0].h + pose.lift)
    const waterline = this.project(b)
    c.save()
    c.translate(waterline.x, waterline.y)
    c.scale(1, sin)
    c.rotate(-b.yaw)
    c.fillStyle = '#002e4794'
    c.beginPath()
    c.ellipse(0.13, 0, 1.27 * s, 2.68 * s, 0, 0, TAU)
    c.fill()
    c.strokeStyle = '#d8fffb99'
    c.lineWidth = 0.043 * s
    for (let j = 0; j < 14; j++) {
      const a = (j * TAU) / 14,
        d = 1.19 + Math.sin(j * 7 + t * 2.73) * 0.172
      c.beginPath()
      c.ellipse(0, 0, d * s, 1.991 * d * s, 0, a, a + 0.31)
      c.stroke()
    }
    c.restore()
    c.save()
    c.translate(waterline.x, waterline.y)
    c.globalAlpha = 0.182
    c.scale(1, -0.627)
    c.drawImage(
      night && amount > 0.54 ? night : sprite,
      sx,
      sy,
      320,
      320,
      -4 * s,
      p.y - waterline.y - 3.162 * s,
      8 * s,
      8 * s,
    )
    c.restore()
    c.save()
    c.translate(p.x, p.y)
    c.rotate(pose.roll * Math.cos(b.yaw) - pose.pitch * Math.sin(b.yaw) + b.turn * 0.012)
    if (amount < 0.995) c.drawImage(sprite, sx, sy, 320, 320, -4 * s, -4 * s, 8 * s, 8 * s)
    if (amount > 0.005 && night) {
      c.globalAlpha = amount
      c.drawImage(night, sx, sy, 320, 320, -4 * s, -4 * s, 8 * s, 8 * s)
      c.globalAlpha = 1
    }
    pennant(c, b, s, t, this.breeze, this.night)
    c.restore()
  }
  draw(log: Log, cam: Rig, t: number) {
    this.x = cam.x
    this.z = cam.z
    this.height = cam.height
    this.scale = cam.scale
    const { ctx: c, w, h, scale: s } = this
    const sky = skyTime(log.hours)
    const sea = (log.sea = forecast(t, log.wind, log.air, sky.night))
    if (log.hours >= 17 || log.hours < 7) void this.moonlight()
    this.breeze.update(sea, log.boat, t, log.data.chapter > 1)
    this.night = sky.night
    this.neighbors.update(t, log.boat, this.alarm, log.data.reduced)
    this.sea(t, sea)
    coralWater(c, this, cam, t, sky.night, log.boat)
    if (sky.night > 0.001) {
      c.globalAlpha = sky.night * (0.79 - 0.092 * sea.glitter)
      c.fillStyle = '#071434'
      c.fillRect(0, 0, w, h)
      c.globalAlpha = 1
    }
    starWater(c, w, h, t, cam, sea)
    drawMoonpool(c, this, cam, t, log)
    marineLife(c, this, cam, t, sky.night)
    for (const k of rafts(t)) floatingOtter(c, this, cam, k, t, sky.night)
    this.overlay ??= new Animals(this, cam, c)
    this.overlay.whales(log, t, sky.night)
    this.wake.update(log.boat, t, log.data.reduced)
    c.fillStyle = sky.night > 0.556 ? '#7ae4ee' : '#f0ffff'
    for (const dot of this.wake.spots) {
      const p = this.project(dot, dot.y + surfaceAt(dot, t, sea))
      const radius = dot.r * s
      c.globalAlpha = dot.alpha
      c.beginPath()
      c.ellipse(p.x, p.y, radius, radius * dot.flat, 0, 0, TAU)
      c.fill()
    }
    c.globalAlpha = 1
    const list: { z: number; paint: () => void }[] = []
    for (const k of REEFS) {
      const q = this.project(k),
        d = k.radius * s * 5.31
      if (q.x < -d / 2 || q.y < -d / 2 || q.x > w + d / 2 || q.y > h + d / 2) continue
      list.push({
        z: k.z,
        paint: () => {
          const i = k.green ? 0 : 1 + (k.seed % 4)
          c.globalAlpha = 1 - sky.night * 0.52
          c.drawImage(this.assets.get('rock-' + i)!, q.x - d * 0.5, q.y - d * 0.5, d, d)
          c.globalAlpha = 1
        },
      })
    }
    for (const k of ISLANDS) {
      const q = this.project(k),
        d = s * meta.island[k.id].width * 0.54
      if (q.x < -d || q.y < -d || q.x > w + d || q.y > h + d) continue
      list.push({ z: k.z, paint: () => this.land(k.id, log, t) })
    }
    for (const k of BUOYS) {
      const q = this.project(k)
      if (q.x < 0 || q.y < 0 || q.x > w || q.y > h + 64) continue
      list.push({
        z: k.z,
        paint: () => {
          c.save()
          c.translate(q.x, q.y - surfaceAt(k, t, sea) * s * cos)
          c.scale(s, s)
          c.rotate(0.06 * Math.cos(t + k.z))
          c.fillStyle = '#0347629c'
          c.beginPath()
          c.ellipse(0.179, 0.105, 0.552, 0.263, -0.48, 0, TAU)
          c.fill()
          c.fillStyle = k.hue
          c.beginPath()
          c.moveTo(-0.467, -0.1)
          c.lineTo(-0.149, -0.66)
          c.lineTo(0.155, -0.66)
          c.lineTo(0.47, -0.103)
          c.fill()
          c.beginPath()
          c.ellipse(0, -0.11, 0.467, 0.276, 0, 0, TAU)
          c.fill()
          c.fillStyle = '#fff1c1'
          c.beginPath()
          c.ellipse(0, -0.375, 0.317, 0.129, 0, 0, TAU)
          c.fill()
          c.fillStyle = k.hue
          c.beginPath()
          c.ellipse(0, -0.548, 0.221, 0.152, 0, 0, TAU)
          c.fill()
          c.fillStyle = '#294451'
          c.fillRect(-0.048, -1.262, 0.092, 0.661)
          c.fillStyle = '#ffbd1f'
          c.beginPath()
          c.arc(0, -1.281, 0.127, 0, TAU)
          c.fill()
          c.restore()
        },
      })
    }
    list.push({ z: log.boat.z, paint: () => this.boat(log, t) })
    list.sort((a, b) => a.z - b.z).forEach((k) => k.paint())
    if (sky.sunset > 0.01) {
      const g = c.createLinearGradient(0, 0, w, h)
      g.addColorStop(0, '#ff994b')
      g.addColorStop(0.68, '#c55342')
      g.addColorStop(1, '#58275f')
      c.globalAlpha = sky.sunset * 0.46
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
    }
    c.globalAlpha = 1
    const vig = c.createRadialGradient(
      w * 0.5,
      h * 0.5,
      h * 0.173,
      w * 0.5,
      h * 0.5,
      Math.hypot(w, h) * 0.535,
    )
    vig.addColorStop(0, '#00497800')
    vig.addColorStop(1, '#00324835')
    c.fillStyle = vig
    c.fillRect(0, 0, w, h)
  }
}
