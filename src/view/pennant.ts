import { ISLANDS } from '../game/chart'
import { offset } from '../game/math'
import type { Breeze } from '../game/wind'
import type { Boat } from '../game/boat'
import type { SceneView } from './camera'

type C = CanvasRenderingContext2D
// Project the same mill pivot and four painted sails as the 3D model.
export function millSails(c: C, v: SceneView, s: number, breeze: Breeze, night: number) {
  const k = ISLANDS[1],
    yaw = k.yaw + 0.375
  const center = offset(offset(k, k.yaw, 1.87, -1.36), yaw, 0, 2.437)
  const p = v.project(center, k.height + 5.443)
  const depth = Math.sin((35 * Math.PI) / 180)
  c.save()
  c.transform(
    s * Math.cos(yaw),
    -s * Math.sin(yaw) * depth,
    0,
    -s * Math.cos((35 * Math.PI) / 180),
    p.x,
    p.y,
  )
  c.rotate(breeze.bladeAngle)
  const oak = night > 0.452 ? '#452f27' : '#76442d'
  const fabric = night > 0.452 ? '#809599' : '#fff5d7'
  for (let i = 0; i < 4; i++) {
    c.rotate(Math.PI / 2)
    c.fillStyle = oak
    c.fillRect(-0.081, 0, 0.162, 4.73)
    c.fillStyle = fabric
    c.fillRect(-0.974, 1.182, 0.94, 3.592)
    c.fillStyle = night > 0.452 ? '#932e31' : '#ec4c31'
    c.fillRect(-0.971, 4.18, 0.912, 0.367)
    c.fillStyle = oak
    c.fillRect(-1.01, 1.146, 0.057, 3.631)
    c.fillStyle = night > 0.452 ? '#5d483d' : '#b28447'
    for (let j = 0; j < 10; j++) c.fillRect(-0.994, 1.18 + 0.393 * j, 1.06, 0.038)
  }
  c.beginPath()
  c.arc(0, 0, 0.437, 0, Math.PI * 2)
  c.fillStyle = oak
  c.fill()
  c.beginPath()
  c.arc(0, 0, 0.263, 0, Math.PI * 2)
  c.fillStyle = '#ffbc3e'
  c.fill()
  c.restore()
}
// Canvas coordinates relative to the centre of the rolling boat sprite.
export function pennant(c: C, boat: Boat, s: number, t: number, breeze: Breeze, night: number) {
  const index = Math.round((boat.yaw * 24) / Math.PI)
  const angle = (index * Math.PI) / 24
  const yaw = breeze.yaw
  const wind = breeze.tension
  const sin = Math.sin((35 * Math.PI) / 180),
    cos = Math.cos((35 * Math.PI) / 180)
  c.save()
  c.scale(s, s)
  c.translate(0.48 * Math.sin(angle), 0.48 * Math.cos(angle) * sin - (3.83 - 1.811) * cos)
  const pin = (u: number, h: number) => {
    const d = (0.814 + 0.57 * wind) * u
    const flap = 0.111 * u * Math.sin(t * 5.47 - u * 8.692)
    const drop = (0.091 + 0.342 * (1 - wind)) * u
    c.lineTo(
      d * Math.sin(yaw) + flap * Math.cos(yaw),
      (d * Math.cos(yaw) - flap * Math.sin(yaw)) * sin + cos * (drop - h * (1 - 0.58 * u) * 0.569),
    )
  }
  for (let i = 0; i < 7; i++) {
    const a = i / 7,
      b = (i + 1) / 7
    c.beginPath()
    pin(a, 0)
    pin(b, 0)
    pin(b, 1)
    pin(a, 1)
    c.closePath()
    c.fillStyle = c.strokeStyle =
      i === 1 ? (night > 0.452 ? '#bac9be' : '#fff5d7') : night > 0.452 ? '#a33233' : '#e74729'
    c.lineWidth = 0.018
    c.fill()
    c.stroke()
  }
  c.restore()
}
