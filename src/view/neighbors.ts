import type { Point } from '../game/math'
import { TAU } from '../game/math'
import type { Pose } from '../game/neighbors'
import { apply, figure, frames, JOINTS, type Joint, type Part } from '../world/figure'
import type { Pixel } from './camera'

type C = CanvasRenderingContext2D
type Fixed = { project(p: Point, y?: number): Pixel }
const sin = Math.sin((35 * Math.PI) / 180),
  cos = Math.cos((35 * Math.PI) / 180)
const shapes = new Map<number, Record<Joint, Part[]>>()
const fills = new Map<string, CanvasGradient>()

function shade(color: string, light: number, night: number) {
  const n = Number.parseInt(color.slice(1), 16)
  const at = (shift: number, dark: number) =>
    Math.min(255, Math.round(((n >> shift) & 255) * light * (1 - night * (1 - dark))))
  return `rgb(${at(16, 0.34)},${at(8, 0.42)},${at(0, 0.62)})`
}
// One gradient per color, on a unit circle, lit from the upper left as the sprites are.
function paint(c: C, color: string, night: number) {
  const level = Math.round(night * 8)
  const key = color + level
  let fill = fills.get(key)
  if (!fill) {
    fill = c.createLinearGradient(-0.55, -0.83, 0.55, 0.83)
    fill.addColorStop(0, shade(color, 1.12, level / 8))
    fill.addColorStop(0.5, shade(color, 0.97, level / 8))
    fill.addColorStop(1, shade(color, 0.66, level / 8))
    fills.set(key, fill)
  }
  return fill
}
// Project the same ovals and beams that the 3D view draws, from back to front.
export function drawNeighbor(c: C, view: Fixed, scale: number, pose: Pose, night: number) {
  if (!shapes.has(pose.who)) shapes.set(pose.who, figure(pose.who))
  const shape = shapes.get(pose.who)!
  const matrix = frames(pose)
  const foot = view.project(pose, pose.y)
  const wide = pose.scale * scale * (1 - pose.hop * 0.6)
  c.save()
  c.fillStyle = '#1d3a2c52'
  c.beginPath()
  c.ellipse(foot.x + 0.3 * wide, foot.y + 0.04 * wide, 0.82 * wide, 0.42 * wide, 0, 0, TAU)
  c.fill()
  c.lineCap = 'round'
  const list: { depth: number; draw: () => void }[] = []
  const pixel = ([x, y, z]: [number, number, number]) => view.project({ x, z }, y)
  for (const joint of JOINTS) {
    const m = matrix[joint]
    for (const part of shape[joint]) {
      if ('at' in part) {
        const center = apply(m, part.at)
        // The screen outline of an ellipsoid is the ellipse of B * transpose(B).
        let xx = 0,
          xy = 0,
          yy = 0
        for (let i = 0; i < 3; i++) {
          const x = m[i] * part.r[i] * scale
          const y = (m[i + 8] * sin - m[i + 4] * cos) * part.r[i] * scale
          xx += x * x
          xy += x * y
          yy += y * y
        }
        const a = Math.sqrt(xx) || 0.001,
          b = xy / a
        list.push({
          depth: center[2] * cos + center[1] * sin + (part.layer ?? 0) * pose.scale,
          draw: () => {
            const p = pixel(center)
            c.save()
            c.transform(a, b, 0, Math.sqrt(Math.max(0.01, yy - b * b)), p.x, p.y)
            c.fillStyle = paint(c, part.color, night)
            c.beginPath()
            c.arc(0, 0, 1, 0, TAU)
            c.fill()
            c.restore()
          },
        })
      } else {
        const from = apply(m, part.from),
          to = apply(m, part.to)
        list.push({
          depth: ((from[2] + to[2]) * cos + (from[1] + to[1]) * sin) / 2,
          draw: () => {
            const p = pixel(from),
              q = pixel(to)
            c.strokeStyle = shade(part.color, 0.93, night)
            c.lineWidth = 2 * part.r * pose.scale * scale
            c.beginPath()
            c.moveTo(p.x, p.y)
            c.lineTo(q.x, q.y)
            c.stroke()
          },
        })
      }
    }
  }
  list.sort((a, b) => a.depth - b.depth).forEach((k) => k.draw())
  c.restore()
}
