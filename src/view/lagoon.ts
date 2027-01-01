import { type Otter, gardens } from '../game/shallows'
import { random, dist, TAU, offset, clamp, type Point } from '../game/math'
import type { Rig, SceneView } from './camera'
type C = CanvasRenderingContext2D
function egg(c: C, x: number, y: number, w: number, h: number, color: string, rot = 0) {
  c.fillStyle = color
  c.beginPath()
  c.ellipse(x, y, w, h, rot, 0, TAU)
  c.fill()
}
function line(c: C, x: number, y: number, X: number, Y: number, r: number, color: string) {
  c.lineWidth = r
  c.strokeStyle = color
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(X, Y)
  c.stroke()
}
export function floatingOtter(c: C, v: SceneView, rig: Rig, k: Otter, t: number, night: number) {
  if (dist(k, rig) > 43) return
  const p = v.project(k, k.y)
  const s = rig.scale * k.scale
  if (p.clipped || p.x < -s * 3 || p.y < -s * 3 || p.x > innerWidth + s * 3 || p.y > innerHeight + s * 3)
    return
  c.save()
  c.translate(p.x, p.y)
  c.scale(s, s * (rig.light ? 0.766 : clamp(Math.sin(rig.pitch) + 0.213, 0.57, 1)))
  c.rotate(rig.azimuth - k.yaw)
  c.globalAlpha = 0.51 - night * 0.143
  c.lineCap = 'round'
  for (let j = 0; j < 4; j++) {
    const u = (t * 0.351 + j * 0.25) % 1
    c.beginPath()
    c.ellipse(
      0,
      0,
      0.675 + 0.57 * u,
      1.371 + 0.486 * u,
      0,
      j * 1.56 + u * 0.77,
      j * 1.52 + u * 0.71 + 1.042,
    )
    c.strokeStyle = '#cdeeeaba'
    c.lineWidth = 0.032 * (1 - u)
    c.stroke()
  }
  if (!rig.light) {
    c.restore()
    return
  }
  c.globalAlpha = 0.312
  egg(c, 0.143, -0.053, 0.571, 1.306, '#043747')
  c.globalAlpha = 1 - night * 0.331
  const belly = k.roll * 0.415
  egg(c, 0.121, -1.117, 0.117, 0.495, '#4c332d84', 0.377)
  egg(c, 0, -0.082, 0.464, 0.968, '#512f27')
  egg(c, belly, 0.041, 0.446, 0.819, '#794934')
  egg(c, belly, 0.025, 0.367, 0.646, '#b87546')
  egg(c, belly, 0.249, 0.342, 0.323, '#e8b880')
  for (const sign of [-1, 1]) {
    egg(c, sign * 0.236, -0.786, 0.145, 0.303, '#5e3a31', sign * 0.286 + k.kick)
    egg(c, sign * (0.32 + k.kick * 0.19), -0.997, 0.157, 0.213, '#49312d', sign * 0.361 + k.kick)
    for (let j = 0; j < 3; j++)
      egg(c, sign * (0.249 + 0.079 * j + k.kick * 0.19), -1.121, 0.043, 0.075, '#976146', sign * 0.16)
  }
  c.save()
  c.translate(k.turn * 0.162, 0.682)
  c.rotate(k.turn * 0.532)
  for (let sign of [-1, 1]) {
    egg(c, sign * 0.428, 0.191, 0.136, 0.135, '#55332b')
    egg(c, sign * 0.411, 0.181, 0.084, 0.083, '#dc9e72')
  }
  egg(c, 0, 0, 0.487, 0.456, '#74402d')
  egg(c, 0, -0.015, 0.425, 0.396, '#da965f')
  egg(c, 0, -0.04, 0.382, 0.337, '#f0be89')
  for (const sign of [-1, 1]) {
    const blink = Math.sin(t * 1.786 + k.scale * 6.87) > 0.99
    egg(c, sign * 0.188, 0.009, 0.049, blink ? 0.011 : 0.062, '#372725')
    if (!blink) egg(c, sign * 0.188 - 0.012, 0.031, 0.014, 0.015, '#fffed9')
    egg(c, sign * 0.092, -0.134, 0.131, 0.095, '#fff2ca')
    egg(c, sign * 0.275, -0.096, 0.062, 0.036, '#f19372')
    line(c, 0, -0.14, sign * 0.071, -0.196, 0.016, '#5a3229')
    for (let j = 0; j < 3; j++)
      line(c, sign * 0.151, -0.124 + 0.032 * j, sign * 0.43, -0.17 + 0.084 * j, 0.009, '#ffe8c6')
  }
  egg(c, 0, -0.107, 0.074, 0.047, '#3b2a27')
  c.restore()
  c.save()
  c.translate(belly, -0.184 + 0.184 * k.paw)
  egg(c, 0, 0, 0.214, 0.176, '#f7aa71')
  for (let i = -2; i <= 2; i++)
    egg(
      c,
      0.062 * i,
      0.016 - 0.031 * Math.abs(i),
      0.041,
      0.151,
      i % 2 ? '#f48764' : '#fcd887',
      -0.37 * i,
    )
  for (const sign of [-1, 1]) {
    egg(c, sign * 0.281, -0.077, 0.139, 0.29, '#71442e', sign * 0.762)
    egg(c, sign * 0.181, 0.037, 0.114, 0.123, '#4c322b')
    for (let j = 0; j < 3; j++) egg(c, sign * (0.121 + 0.038 * j), 0.128, 0.021, 0.037, '#c1895a')
  }
  c.restore()
  c.restore()
}
let rand = random(723)
function branches(
  c: C,
  x: number,
  y: number,
  yaw: number,
  length: number,
  weight: number,
  ink: string,
  level = 0,
) {
  const ex = x + Math.sin(yaw) * length,
    ey = y - Math.cos(yaw) * length
  line(c, x, y, ex, ey, weight, ink)
  if (level < 3) {
    branches(
      c,
      ex,
      ey,
      yaw + rand(0.177, 0.826),
      length * rand(0.511, 0.884),
      weight * 0.734,
      ink,
      level + 1,
    )
    branches(
      c,
      ex,
      ey,
      yaw - rand(0.177, 0.826),
      length * rand(0.511, 0.884),
      weight * 0.734,
      ink,
      level + 1,
    )
  } else egg(c, ex, ey, weight * 0.741, weight * 0.743, '#fff4dba8')
}
function colony(index: number) {
  rand = random(723 + 91 * index)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 960
  const c = canvas.getContext('2d')!
  c.translate(480, 480)
  c.scale(64, 64)
  c.lineCap = 'round'
  const ink = ['#f97c5d', '#eba183', '#e195bb', '#db615c', '#e7b863', '#916bd5', '#de6d71', '#fcca6e']
  const wash = c.createRadialGradient(0, 0, 0, 0, 0, 7.2)
  wash.addColorStop(0, '#91dfceab')
  wash.addColorStop(0.72, '#6fcabd6e')
  wash.addColorStop(1, '#68ddcd00')
  c.fillStyle = wash
  c.fillRect(-7.5, -7.5, 15, 15)
  const patches = Array.from({ length: 20 }, () => {
    const a = rand(0, TAU),
      r = rand(0.81, 5.63)
    return { x: r * Math.sin(a), y: r * Math.cos(a), s: rand(0.386, 1.216) }
  })
  for (const { x, y, s } of patches) {
    egg(c, x, y, 1.497 * s, s, '#116a7b97', rand(0, 2))
    for (let i = 0; i < 7; i++)
      egg(
        c,
        x + rand(-0.98, 0.98) * s,
        y + rand(-0.63, 0.63) * s,
        rand(0.371, 0.912) * s,
        rand(0.328, 0.68) * s,
        i % 2 ? '#498c70ad' : '#336a6a74',
        rand(0, 2),
      )
  }
  for (const { x, y, s } of patches.sort((a, b) => a.y - b.y)) {
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    for (let j = 0; j < 14; j++)
      egg(
        c,
        rand(-0.82, 0.82),
        rand(-0.58, 0.58),
        0.117,
        rand(0.289, 0.725),
        j % 2 ? '#387952' : '#7dae53',
        rand(-1.6, 1.6),
      )
    const col = ink[Math.floor(rand(0, ink.length))]
    for (let j = 0; j < 13; j++) {
      const vx = rand(-0.836, 0.836),
        vy = rand(-0.51, 0.559),
        r = rand(0.123, 0.326)
      egg(c, vx, vy, r, r * 0.811, col)
      egg(c, vx - 0.013, vy - 0.057, r * 0.692, r * 0.557, '#ffdab680')
      egg(c, vx - 0.013, vy - 0.073, r * 0.427, r * 0.33, '#8c554586')
    }
    for (let j = 0; j < 6; j++) {
      const x = rand(-0.696, 0.696)
      branches(
        c,
        x,
        rand(-0.34, 0.48),
        x * 1.3,
        rand(0.184, 0.648),
        rand(0.089, 0.158),
        j % 2 ? col : '#f58c74',
      )
    }
    c.restore()
  }
  for (let i = 0; i < 450; i++) {
    const a = rand(0, TAU),
      r = rand(0.172, 6.189),
      x = r * Math.sin(a),
      y = r * Math.cos(a)
    egg(c, x, y, rand(0.017, 0.061), 0.027, '#fffecd70')
  }
  return canvas
}
const colonies: HTMLCanvasElement[] = []
export function coralTexture(i: number) {
  return colonies[i] ?? (colonies[i] = colony(i))
}
export function coralWater(
  c: C,
  v: Pick<SceneView, 'project'>,
  r: Rig,
  t: number,
  night: number,
  boat: Point,
) {
  const scale = r.scale
  for (const [i, h] of gardens.entries()) {
    if (dist(h, r) > 52) continue
    const center = v.project(h, -0.109)
    const size = h.radius * scale
    if (
      center.clipped ||
      center.x < -size ||
      center.y < -size ||
      center.x > innerWidth + size ||
      center.y > innerHeight + size
    )
      continue
    if (r.light) {
      const tex = coralTexture(i)
      c.save()
      c.translate(center.x, center.y)
      const yScale = r.light ? 0.581 : Math.sin(r.pitch)
      c.scale(size / 480, (size * yScale) / 480)
      c.rotate(r.azimuth)
      c.globalAlpha = 0.714 * (1 - night * 0.396)
      c.drawImage(tex, -480, -480)
      c.globalCompositeOperation = 'screen'
      c.globalAlpha = 0.171 + night * 0.11
      c.strokeStyle = night > 0.6 ? '#56a5dc' : '#a3edec'
      c.lineWidth = 1.817
      for (let j = 0; j < 14; j++) {
        const a = j * 2.378 + t * 0.031
        const x = Math.cos(a) * 233,
          y = Math.sin(a) * 185
        c.beginPath()
        c.ellipse(x, y, 53 + j * 2.761, 27 + j * 3.33, t * 0.234, a, a + 2.834)
        c.stroke()
      }
      c.restore()
    }
    for (let j = 0; j < 16; j++) {
      const a = j * 0.554 + t * (0.227 + 0.016 * Math.sin(j * 4.188))
      const d = 0.57 + 0.175 * Math.sin(j * 1.238 + t * 0.635)
      const k = offset(h, a, 0, h.radius * d)
      if (!r.light && dist(k, boat) < 3.73) continue
      const p = v.project(k, -0.138)
      c.save()
      c.translate(p.x, p.y)
      c.rotate(-a - 1.571 + r.azimuth)
      c.scale(scale, scale * 0.789)
      const lang = j % 4 === 0 ? '#ffc549' : j % 3 === 0 ? '#ff8453' : '#8de9ec'
      c.globalAlpha = 0.886 - night * 0.421
      egg(c, 0, 0, 0.106, 0.246, lang)
      egg(c, 0, 0.097, 0.107, 0.044, '#fff2db')
      egg(c, 0.038 * Math.sin(9 * t + j), -0.236, 0.105, 0.066, lang)
      egg(c, 0.041, 0.126, 0.021, 0.025, '#154465')
      c.restore()
    }
  }
}
