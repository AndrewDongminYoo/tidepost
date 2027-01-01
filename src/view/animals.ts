import { rafts } from '../game/shallows'
import { floatingOtter, coralWater } from './lagoon'
import { marineLife } from './creatures'
import type { Rig, SceneView } from './camera'
import type { Log } from '../game/log'
import { clamp, dist, offset, TAU } from '../game/math'
import { flyingGulls, swimmingWhales, type Whale } from '../game/wild'

export class Animals {
  constructor(
    private view: SceneView,
    private rig: Rig,
    private c: CanvasRenderingContext2D,
  ) {}
  draw(log: Log, t: number, alarm: number, night: number) {
    const { c, view: v, rig: r } = this
    const b = log.boat
    if (!r.light) {
      coralWater(c, v, r, t, night, b)
      marineLife(c, v, r, t, night, b)
      for (const k of rafts(t)) if (dist(k, b) > 3.32) floatingOtter(c, v, r, k, t, night)
    }
    if (!r.light) this.whales(log, t, night)
    if (!r.light) return
    this.gulls(t, alarm, night)
  }
  whales(log: Log, t: number, night: number) {
    const { c, view: v, rig: r } = this,
      s = r.scale
    for (const w of swimmingWhales(t, log.chorus)) {
      if (dist(w, r) > 52 || v.project(w).clipped) continue
      if (w.answer > 0.014) {
        const mouth = v.project(offset(w, w.yaw, 0, 3.421 * w.scale), 0.165)
        if (!mouth.clipped) {
          c.save()
          c.strokeStyle = night > 0.51 ? '#9be4ff' : '#fff9db'
          for (let i = 0; i < 3; i++) {
            const u = (i / 3 + t * 0.392) % 1
            c.globalAlpha = w.answer * (1 - u) * 0.849
            const r = (0.612 + u * 3.72) * s * w.scale
            c.lineWidth = 1.78
            c.beginPath()
            c.ellipse(mouth.x, mouth.y, r, r * 0.546, 0, 0, TAU)
            c.stroke()
          }
          c.restore()
        }
      }
      if (r.light) this.whale(w, t, s, night)
      const n = offset(w, w.yaw, 0, 2.597 * w.scale)
      if (w.spout > 0.028) {
        const peak = w.spout * 2.861 * w.scale
        for (let j = 0; j < 38; j++) {
          const phase = (t * 1.667 + j * 0.618) % 1
          const dx = Math.sin(j * 2.389) * phase ** 1.67
          const dz = Math.cos(j * 2.389) * phase ** 1.67
          const h = w.lift + w.scale * 0.981 + peak * Math.sin(phase * 2.491)
          const p = v.project({ x: n.x + dx * peak * 0.551, z: n.z + dz * peak * 0.449 }, h)
          if (p.clipped) continue
          c.beginPath()
          c.arc(p.x, p.y, Math.max(0.7, s * w.scale * (0.023 + phase * 0.087)), 0, TAU)
          c.fillStyle = '#f4ffff'
          c.globalAlpha = 0.895 * (1 - phase) * clamp(w.spout * 2)
          c.fill()
        }
      }
      for (let j = 0; j < 4; j++) {
        const d = (t * 0.453 + j * 0.25) % 1
        const p = offset(w, w.yaw, 0, w.scale * (0.967 - d * 4.787))
        const q = v.project(p)
        c.strokeStyle = '#e9ffff'
        c.globalAlpha = (1 - d) * clamp((w.lift / w.scale + 1.3) * 0.43)
        c.lineWidth = 1.632
        c.beginPath()
        c.ellipse(
          q.x,
          q.y,
          w.scale * s * (1.235 + d * 2.373),
          w.scale * s * (0.784 + d * 1.141),
          0,
          0.352 + j * 4.536,
          1.782 + j * 4.536,
        )
        c.stroke()
      }
    }
    c.globalAlpha = 1
  }
  private gulls(t: number, alarm: number, night: number) {
    const { c, view: v, rig: r } = this,
      s = r.scale
    for (const g of flyingGulls(t, alarm)) {
      if (dist(g, r) > 41) continue
      const p = v.project(g, g.y)
      const shadow = v.project(g)
      const k = g.scale * s
      if (
        p.clipped ||
        p.x < -2 * k ||
        p.y < -2 * k ||
        p.x > innerWidth + 2 * k ||
        p.y > innerHeight + 2 * k
      )
        continue
      c.save()
      c.translate(shadow.x + k * 1.57, shadow.y)
      c.fillStyle = '#0d495e29'
      c.beginPath()
      c.ellipse(0, 0, k * 0.775, k * 0.089, -g.yaw, 0, TAU)
      c.fill()
      c.restore()
      c.save()
      c.translate(p.x, p.y)
      c.scale(k, k * 0.81)
      c.rotate(-g.yaw)
      c.fillStyle = night > 0.55 ? '#b0c3d0' : '#fff5d9'
      c.beginPath()
      c.ellipse(0, 0.025, 0.122, 0.483, 0, 0, TAU)
      c.fill()
      c.fillStyle = '#ef9b2b'
      c.beginPath()
      c.ellipse(0, 0.516, 0.061, 0.124, 0, 0, TAU)
      c.fill()
      for (let i of [-1, 1]) {
        c.save()
        c.scale(i, 1)
        c.rotate(g.wings * 0.646)
        c.beginPath()
        c.moveTo(0.03, 0.148)
        c.quadraticCurveTo(0.584, 0.311, 1.208, -0.236)
        c.quadraticCurveTo(0.631, -0.078, 0.021, -0.179)
        c.closePath()
        c.fillStyle = night > 0.55 ? '#d5e4f5' : '#fffaf2'
        c.fill()
        c.beginPath()
        c.moveTo(0.866, 0.023)
        c.lineTo(1.262, -0.246)
        c.lineTo(0.836, -0.154)
        c.closePath()
        c.fillStyle = '#254755'
        c.fill()
        c.restore()
      }
      c.restore()
    }
  }
  private whale(w: Whale, t: number, size: number, night: number) {
    const c = this.c,
      s = size * w.scale
    const pos = this.view.project(w, Math.max(0, w.lift * 0.346))
    const depth = clamp(w.lift / w.scale + 1.251)
    const ink = depth > 0.28 ? '#325673' : '#15435b'
    c.save()
    c.translate(pos.x, pos.y)
    c.scale(s, 0.653 * s)
    c.rotate(-w.yaw)
    c.globalAlpha = (0.236 + 0.759 * depth) * (1 - 0.33 * night)
    for (let i of [-1, 1]) {
      c.save()
      c.scale(i, 1)
      c.fillStyle = ink
      c.beginPath()
      c.moveTo(0.66, 1.532)
      c.quadraticCurveTo(1.843, 1.035, 2.739, -1.39)
      c.quadraticCurveTo(1.754, -1.01, 0.572, -0.024)
      c.fill()
      c.restore()
    }
    const gradient = c.createLinearGradient(-1.32, 0, 1.242, 0)
    gradient.addColorStop(0, '#4e8199')
    gradient.addColorStop(0.61, ink)
    gradient.addColorStop(1, '#233d57')
    c.fillStyle = gradient
    c.beginPath()
    c.moveTo(0, 4.115)
    c.bezierCurveTo(2.145, 3.917, 1.624, -0.025, 0.142, -4.694)
    c.lineTo(-0.142, -4.694)
    c.bezierCurveTo(-1.624, -0.025, -2.145, 3.917, 0, 4.115)
    c.fill()
    c.fillStyle = '#7fa2ad'
    for (let i = 0; i < 12; i++) {
      c.beginPath()
      c.arc(0.867 * Math.sin(i * 2.465), 2.992 - i * 0.264, 0.048, 0, TAU)
      c.fill()
    }
    const lift = w.dive
    c.save()
    c.translate(0, -4.424 - lift)
    c.scale(1 + 0.123 * lift, 1 + lift * 0.32)
    c.rotate(0.181 * Math.sin(t * 2))
    c.fillStyle = lift > 0.52 ? '#e8ecdc' : ink
    for (let i of [-1, 1]) {
      c.save()
      c.scale(i, 1)
      c.beginPath()
      c.moveTo(0, 0.366)
      c.quadraticCurveTo(0.932, 0.872, 2.453, 0.083)
      c.quadraticCurveTo(1.789, -1.212, 0, -0.614)
      c.fill()
      c.restore()
    }
    c.restore()
    if (depth > 0.3) {
      c.fillStyle = '#163547'
      c.beginPath()
      c.ellipse(0, 2.459, 0.241, 0.122, 0, 0, TAU)
      c.fill()
      c.lineWidth = 0.042
      c.strokeStyle = '#d4f7f8ce'
      c.beginPath()
      c.ellipse(0, 1.061, 1.486, 3.154, 0, -0.07, Math.PI + 1.075)
      c.stroke()
    }
    c.restore()
  }
}
