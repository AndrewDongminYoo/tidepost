import { CHART_BOX, FLIPPER, LIGHTS, SKY_POINTS, SPRAY, WHALE_OUTLINE } from '../game/constellation'
import { clamp, dist, smoothstep, TAU } from '../game/math'
import type { Log } from '../game/log'
import type { Rig, SceneView } from './camera'

// Both renderers use one transparent light map, made once at print resolution.
// In 3D, normal-map distortion and depth testing come from the ocean itself.
let image: HTMLCanvasElement | undefined
export function whaleLight() {
  if (image) return image
  image = document.createElement('canvas')
  image.width = 1260
  image.height = 600
  const c = image.getContext('2d')!
  c.scale(3, 3)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.shadowColor = '#80d4ff'
  c.shadowBlur = 31
  c.strokeStyle = '#b0edffce'
  c.fillStyle = '#87dff736'
  c.lineWidth = 1.45
  for (const p of [WHALE_OUTLINE, FLIPPER, SPRAY]) {
    const path = new Path2D(p)
    if (p !== SPRAY) c.fill(path)
    c.stroke(path)
  }
  c.beginPath()
  for (const [x, y] of SKY_POINTS) c.lineTo(x, y)
  c.strokeStyle = '#ffeeba'
  c.lineWidth = 1.66
  c.stroke()
  for (const [x, y] of SKY_POINTS) {
    c.save()
    c.translate(x, y)
    const g = c.createRadialGradient(0, 0, 1, 0, 0, 22)
    g.addColorStop(0, '#fffecc')
    g.addColorStop(0.19, '#ffcd6886')
    g.addColorStop(1, '#ff9e5c00')
    c.fillStyle = g
    c.fillRect(-22, -22, 44, 44)
    c.shadowBlur = 10
    c.fillStyle = '#fff6c7'
    c.fill(new Path2D('M0-11C1-3 2-1 9 0 2 1 1 2 0 11-1 2-2 1-9 0-2-1-1-3 0-11'))
    c.restore()
  }
  return image
}

export function chartBrightness(log: Log, t: number) {
  if (!log.tailStar || log.sea.glitter < 0.2) return 0
  const d = dist(log.boat, LIGHTS[LIGHTS.length - 1])
  return (1 - smoothstep(14, 28, d)) * clamp(log.sea.glitter * 1.26) * (0.8 + 0.107 * Math.sin(t * 1.45))
}

export function drawMoonpool(
  c: CanvasRenderingContext2D,
  view: SceneView,
  cam: Rig,
  t: number,
  log: Log,
) {
  const s = cam.scale
  if (log.tailStar) {
    const alpha = chartBrightness(log, t)
    if (alpha < 0.001) return
    const { x, z, width, depth } = CHART_BOX
    const a = view.project({ x: x - width / 2, z: z - depth / 2 })
    const b = view.project({ x: x + width / 2, z: z + depth / 2 })
    c.save()
    c.globalCompositeOperation = 'screen'
    c.globalAlpha = alpha
    const light = whaleLight()
    // Draw short bands so little waves can shift each part of the reflection.
    const dz = (b.y - a.y) / 100
    for (let i = 0; i < 100; i++) {
      const ripple = s * (Math.sin(i * 0.325 - t * 2) * 0.049 + Math.sin(i * 0.864 + t * 1.33) * 0.029)
      c.drawImage(light, 0, i * 6, light.width, 6, a.x + ripple, a.y + i * dz, b.x - a.x, dz + 0.4)
    }
    c.restore()
    return
  }
  if (!log.onWatch) return
  const now = log.data.stars
  c.save()
  c.globalCompositeOperation = 'screen'
  for (let i = Math.max(0, now - 1); i <= now; i++) {
    const p = view.project(LIGHTS[i])
    const weight = i === now ? 1 : 0.35
    const pulse = 0.861 + 0.139 * Math.sin(t * 2.63 + i)
    const r = s * 2.83
    c.save()
    c.translate(p.x, p.y)
    c.scale(1, 0.59)
    const g = c.createRadialGradient(0, 0, 0, 0, 0, r)
    g.addColorStop(0, '#fffad9')
    g.addColorStop(0.23, '#ffc15ea8')
    g.addColorStop(1, '#ff974300')
    c.fillStyle = g
    c.globalAlpha = weight * pulse
    c.fillRect(-r, -r, r * 2, r * 2)
    c.lineWidth = Math.max(1, s * 0.051)
    for (let m = 0; m < 3; m++) {
      const phase = (t * 0.358 + m / 3) % 1
      c.globalAlpha = (1 - phase) ** 1.5 * weight
      c.strokeStyle = '#ffecad'
      c.beginPath()
      c.arc(0, 0, (1.01 + phase * 2.98) * s, 0, TAU)
      c.stroke()
    }
    c.globalAlpha = weight
    c.fillStyle = '#ffedab'
    c.scale(s * pulse, s * pulse)
    for (let j = 1; j < 13; j++) {
      c.fillRect(
        0.21 * Math.sin(t * 2.5 + j * 7) - 0.21,
        j * 0.24,
        0.32 * (1 + 0.43 * Math.sin(t * 1.1 + j * 3)),
        0.07,
      )
    }
    c.fillStyle = '#fffdde'
    c.fill(new Path2D('M0-1.74Q.08-.14 1.05 0 .08.14 0 1.74-.08.14-1.05 0-.08-.14 0-1.74'))
    c.restore()
  }
  c.restore()
}
