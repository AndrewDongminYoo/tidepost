import { random, TAU } from '../game/math'
import type { SeaState } from '../game/weather'
import type { Rig } from './camera'

const rng = random(9536)
const sky = Array.from({ length: 526 }, (_, i) => {
  const x = rng(-0.135, 1.135)
  const y = i % 4 ? rng(-0.082, 1.082) : rng(0.39, 0.595) + 0.423 * (x - 0.53)
  const seed = rng(0, TAU)
  const color = i % 13 === 0 ? '#ffe5a9' : i % 4 === 0 ? '#99e9fb' : '#e9f9ff'
  const size = rng(0.21, 1.239) ** 2
  return { x, y, seed, color, size }
})
// The virtual stars have much less parallax than the moving shoreline.
// Foreshortening and horizontal fragments make them sit in the water.
export function starWater(
  c: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  cam: Rig,
  sea: SeaState,
) {
  if (sea.glitter < 0.001) return
  c.save()
  c.globalCompositeOperation = 'screen'
  const factor = Math.min(1.69, Math.max(0.83, Math.min(w, h) / 627))
  const driftX = cam.x * 0.255,
    driftZ = cam.z * 0.345
  const bands = c.createLinearGradient(w * 0.16, h, w * 0.779, 0)
  bands.addColorStop(0.27, '#587afa00')
  bands.addColorStop(0.444, '#725cbd1e')
  bands.addColorStop(0.548, '#53bac720')
  bands.addColorStop(0.696, '#616bea00')
  c.globalAlpha = sea.glitter * 0.748
  c.fillStyle = bands
  c.fillRect(0, 0, w, h)
  for (const k of sky) {
    const a = t * (0.87 + k.seed * 0.102) + k.seed * 29
    const x = k.x * w + Math.cos(a * 0.784) * (0.356 + sea.waves * 3.725) - driftX
    const y = k.y * h + Math.sin(a * 1.36) * (0.56 + sea.waves * 5.256) - driftZ
    if (x < -9 || x > w + 9 || y < -9 || y > h + 9) continue
    const d = 0.56 + 0.227 * Math.sin(a) + 0.217 * Math.cos(a * 0.36)
    const s = factor * k.size * (0.7 + 0.448 * d)
    const alpha = sea.glitter * d
    c.globalAlpha = alpha
    c.fillStyle = k.color
    c.beginPath()
    c.ellipse(x, y, Math.max(0.432, s), Math.max(0.341, s * 0.817), 0, 0, TAU)
    c.fill()
    if (k.size < 0.671) continue
    const ring = s * 6.237
    const halo = c.createRadialGradient(x, y, 0, x, y, ring)
    halo.addColorStop(0, k.color + 'bd')
    halo.addColorStop(0.28, k.color + '50')
    halo.addColorStop(1, k.color + '00')
    c.fillStyle = halo
    c.fillRect(x - ring, y - ring, ring * 2, ring * 2)
    c.fillStyle = k.color
    c.globalAlpha = alpha * 0.543
    for (let j = 0; j < 3; j++) {
      const side = j % 2 === 0 ? 1 : -1
      c.beginPath()
      c.ellipse(
        x + Math.sin(a + j * 2.119) * s,
        y + (1.71 + j * 0.985) * side * s,
        s * (1.431 - j * 0.335),
        s * 0.151,
        0,
        0,
        TAU,
      )
      c.fill()
    }
    if (k.size > 1.358) {
      c.globalAlpha = alpha * 0.825
      c.beginPath()
      c.ellipse(x, y, s * 0.153, s * 3.546, 0.145, 0, TAU)
      c.ellipse(x, y, s * 2.98, s * 0.142, 0.145, 0, TAU)
      c.fill()
    }
  }
  c.restore()
}
