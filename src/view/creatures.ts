import { smallAnimals } from '../game/field'
import { type Point, dist, clamp, TAU } from '../game/math'
import type { Rig, SceneView } from './camera'

type C = CanvasRenderingContext2D
function oval(c: C, x: number, y: number, w: number, h: number, color: string, theta = 0) {
  c.fillStyle = color
  c.beginPath()
  c.ellipse(x, y, w, h, theta, 0, TAU)
  c.fill()
}
function line(c: C, path: string, col: string, width: number) {
  c.strokeStyle = col
  c.lineWidth = width
  c.stroke(new Path2D(path))
}
function shape(c: C, path: string, col: string) {
  c.fillStyle = col
  c.fill(new Path2D(path))
}
const wave = (c: C, t: number, length: number) => {
  c.beginPath()
  c.ellipse(0, 0, length, 0.53 * length, 0, t, t + 3.75)
  c.lineWidth = 0.058
  c.strokeStyle = '#d9ffff74'
  c.stroke()
}
export function turtle(c: C, phase: number) {
  const turn = Math.cos(phase) * 0.479
  for (const i of [-1, 1]) {
    c.save()
    c.scale(i, 1)
    c.save()
    c.translate(0.361, 0.383)
    c.rotate(-turn)
    shape(c, 'M0 .06 Q.552 .239 .9 -.68 Q.383 -.54 0 -.182Z', '#2e6057')
    shape(c, 'M0 .096 Q.492 .228 .836 -.594 Q.454 -.471 0 -.076Z', '#6a9e77')
    for (let j = 1; j < 4; j++) oval(c, 0.202 * j, 0.112 - 0.161 * j, 0.056, 0.051, '#3e7256')
    c.restore()
    oval(c, 0.418, -0.482, 0.138, 0.347, '#356950', -0.769 + turn * 0.3)
    c.restore()
  }
  oval(c, 0, 0.781, 0.185, 0.274, '#75995c')
  for (const i of [-1, 1]) oval(c, i * 0.127, 0.883, 0.047, 0.057, '#172f37')
  oval(c, 0, 0, 0.612, 0.792, '#2d5953')
  oval(c, 0, 0.023, 0.552, 0.716, '#bac472')
  oval(c, 0, 0.015, 0.519, 0.672, '#657d43')
  for (let j = 0; j < 8; j++) {
    c.save()
    c.scale(0.485, 0.63)
    c.rotate((TAU * j) / 8)
    oval(c, 0, 0.684, 0.229, 0.258, j % 2 ? '#76904b' : '#3c6742')
    c.restore()
  }
  oval(c, 0, 0.018, 0.202, 0.354, '#8a9f4b')
  oval(c, -0.165, 0.275, 0.134, 0.147, '#f9eca34c')
}
export function dolphin(c: C, phase: number) {
  const side = Math.cos(phase) * 0.136
  c.save()
  c.rotate(side)
  for (const sign of [-1, 1]) {
    c.save()
    c.scale(sign, 1)
    shape(c, 'M0 -1.01 Q.355 -1.023 .53 -1.372 L.222 -1.281 L0 -1.319Z', '#274956')
    shape(c, 'M.222 .28Q.731 .148 .779 -.394 L.206 -.079Z', '#587889')
    c.restore()
  }
  const g = c.createLinearGradient(-0.4, 0, 0.4, 0)
  g.addColorStop(0, '#6192a0')
  g.addColorStop(0.52, '#365568')
  g.addColorStop(1, '#273e4e')
  c.fillStyle = g
  c.fill(new Path2D('M0 1.174C.641 1.145 .374 -.408 .073 -1.212H-.073C-.374 -.408 -.641 1.145 0 1.174Z'))
  oval(c, 0, 1.169, 0.103, 0.259, '#345363')
  for (const s of [-1, 1]) {
    oval(c, s * 0.216, 0.751, 0.051, 0.127, '#183549')
    oval(c, s * 0.307, 0.263, 0.072, 0.334, '#e3c481', s * -0.077)
  }
  shape(c, 'M-.128 .219 Q-.465 -.011 -.395 -.488 L.072 -.133Z', '#263e51')
  oval(c, -0.124, 0.673, 0.046, 0.154, '#cfebf071')
  c.restore()
}
export function stingray(c: C, t: number) {
  const bend = Math.sin(t) * 0.136
  for (const s of [-1, 1]) {
    c.save()
    c.scale(s, 1)
    const x = 1.62 + Math.cos(t) * 0.234
    shape(c, 'M-.1 .6 Q.2 1.04 ' + x + ' ' + bend + ' Q.624 -.168 .112 -.896 L-.11 -.677Z', '#21465c')
    shape(c, 'M0 .55 Q.23 .803 ' + (x - 0.256) + ' ' + bend + ' L.036 -.45Z', '#306680')
    for (let j = 0; j < 13; j++) {
      oval(
        c,
        0.29 + 0.78 * Math.sin(j * 5.11) ** 2,
        0.28 * Math.cos(j * 2.27) + 0.062,
        0.029,
        0.034,
        '#7db8be',
      )
    }
    c.restore()
  }
  oval(c, 0, 0, 0.341, 0.58, '#245269')
  line(c, 'M0 -.647 Q-.12 -1.421 ' + 0.574 * Math.sin(t * 0.5) + ' -2.336', '#193a4d', 0.063)
  for (const s of [-1, 1]) oval(c, s * 0.185, 0.342, 0.041, 0.088, '#98bdb8')
}
export function jelly(c: C, t: number) {
  const r = 0.573 + 0.101 * Math.cos(t)
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 0.132
    line(
      c,
      'M' +
        x +
        ' .138Q' +
        (x + 0.211 * Math.sin(t + i)) +
        ' -.26 ' +
        x +
        ' -.732T' +
        (x - 0.232 * Math.cos(t + i)) +
        ' -1.224',
      '#e0e8f699',
      0.038,
    )
  }
  oval(c, 0, 0.154, r, r * 0.88, '#edceef9c')
  oval(c, 0, 0.237, r * 0.82, r * 0.661, '#f3e9f599')
  for (let j = 0; j < 4; j++) {
    const a = j * 1.571 + t * 0.237
    c.beginPath()
    c.arc(0.162 * Math.cos(a), 0.246 + 0.146 * Math.sin(a), 0.091, 0.33, TAU * 1.038)
    c.strokeStyle = '#b881bd'
    c.lineWidth = 0.039
    c.stroke()
  }
}

export function marineLife(c: C, v: SceneView, r: Rig, t: number, night: number, boat?: Point) {
  const s = r.scale
  for (const k of smallAnimals(t)) {
    if (dist(k, r) > 48 || (boat && dist(k, boat) < 2.71)) continue
    const p = v.project(k, Math.max(0, k.y))
    if (
      p.clipped ||
      p.x < -s * 3 ||
      p.y < -s * 3 ||
      p.x > innerWidth + s * 3 ||
      p.y > innerHeight + s * 3
    )
      continue
    const base = v.project(k, 0)
    const pixel = s * k.scale
    const phase = k.phase
    c.save()
    c.translate(base.x, base.y)
    c.scale(pixel, pixel)
    if (k.kind === 'dolphin' || k.kind === 'turtle') {
      if (k.y > 0.12) oval(c, 0.239, 0.106, 0.666, 0.226, '#153e5543', -k.yaw + r.azimuth)
      wave(c, phase * 0.287, 1.11 + 0.17 * Math.sin(phase))
    }
    if (k.kind === 'jelly' && night > 0.11) {
      c.globalCompositeOperation = 'screen'
      const glow = c.createRadialGradient(0, 0, 0, 0, 0, 2.77)
      glow.addColorStop(0, '#66e5ffba')
      glow.addColorStop(1, '#4dacff00')
      c.globalAlpha = night
      c.fillStyle = glow
      c.fillRect(-3, -3, 6, 6)
      c.globalAlpha = 1
    }
    c.restore()
    c.save()
    c.translate(p.x, p.y)
    c.scale(pixel, pixel * (r.light ? 0.81 : clamp(Math.sin(r.pitch) + 0.216, 0.58, 1)))
    c.rotate(-k.yaw + r.azimuth)
    c.globalAlpha =
      (k.kind === 'dolphin' ? clamp(1 + k.y * 0.536, 0.19, 1) : k.kind === 'ray' ? 0.62 : 0.919) *
      (1 - night * 0.23)
    if (k.kind === 'turtle') turtle(c, phase)
    if (k.kind === 'dolphin') dolphin(c, phase)
    if (k.kind === 'ray') stingray(c, phase)
    if (k.kind === 'jelly') jelly(c, phase)
    c.restore()
  }
}
