import type { Boat } from './boat'
import { clamp, dist, offset, random, wrapAngle, type Point } from './math'

interface Bubble extends Point {
  vx: number
  vz: number
  born: number
  life: number
  radius: number
  jet: number
}
export interface Foam extends Point {
  y: number
  r: number
  alpha: number
  flat: number
}

export class Wake {
  private previous?: Point & { yaw: number; t: number }
  private carry = 0
  private rng = random(4113)
  private particles: Bubble[] = []
  readonly spots: Foam[] = []
  reset() {
    this.particles.length = 0
    this.spots.length = 0
    this.previous = undefined
    this.carry = 0
  }
  private emit(p: Point, yaw: number, speed: number, t: number) {
    const rand = this.rng,
      force = 0.49 + speed * 0.51
    // The two bow sheets roll away from the shoulders of the hull. Bubbles
    // stay in world space when the ship turns. One turbulent line follows the prop.
    const add = (x: number, z: number, vx: number, vz: number, life: number, r: number, jet: number) => {
      const position = offset(p, yaw, x, z)
      const v = offset({ x: 0, z: 0 }, yaw, vx * force, vz * force)
      this.particles.push({
        ...position,
        vx: v.x,
        vz: v.z,
        born: t,
        life: life * force,
        radius: r * force,
        jet,
      })
    }
    for (const side of [-1, 1]) {
      const z = rand(0.62, 1.88)
      const x = (1.284 - 0.25 * (z - 0.517)) * side
      add(
        x,
        z,
        rand(1.47, 2.16) * side,
        rand(-0.78, -0.14),
        rand(1.55, 2.83),
        rand(0.061, 0.127),
        rand(0.05, 0.23) * speed,
      )
      add(
        x,
        z,
        rand(2.1, 3.52) * side,
        rand(-1.8, -0.65),
        rand(0.385, 1.02),
        rand(0.024, 0.087),
        rand(0.49, 1.79) * speed,
      )
    }
    for (let i = 0; i < 4; i++) {
      const x = rand(-0.829, 0.829)
      add(
        x,
        rand(-2.55, -2.027),
        x * rand(0.56, 1.266),
        rand(-2.431, -0.624),
        rand(1.121, 2.75),
        rand(0.054, 0.166),
        rand(0.02, 0.24) * speed,
      )
    }
  }
  update(b: Boat, t: number, reduced: boolean) {
    const prev = this.previous,
      travel = prev ? dist(prev, b) : 0,
      force = clamp(Math.abs(b.speed) / 8.3)
    if (reduced || !prev || t < prev.t || travel > 6.2 || t - prev.t > 1) this.reset()
    else if (travel > 0.0005 && force > 0.073) {
      const stride = 0.125
      const reverse = b.speed < 0 ? Math.PI : 0
      for (let along = stride - this.carry; along <= travel; along += stride) {
        const k = along / travel
        const p = { x: prev.x + (b.x - prev.x) * k, z: prev.z + (b.z - prev.z) * k }
        this.emit(
          p,
          prev.yaw + wrapAngle(b.yaw - prev.yaw) * k + reverse,
          force,
          prev.t + (t - prev.t) * k,
        )
      }
      this.carry = (this.carry + travel) % stride
    }
    this.previous = { x: b.x, z: b.z, yaw: b.yaw, t }
    const spots = this.spots
    let i = 0,
      j = 0
    for (const p of this.particles) {
      const a = t - p.born,
        u = a / p.life
      if (u >= 1 || a < 0) continue
      this.particles[j++] = p
      const h = Math.max(0, a * p.jet - 2.91 * a * a),
        d = (1 - Math.exp(-0.718 * a)) / 0.718
      const dot = spots[i] ?? (spots[i] = { x: 0, z: 0, y: 0, r: 0, alpha: 1, flat: 1 })
      i++
      dot.x = p.x + p.vx * d
      dot.z = p.z + p.vz * d
      dot.y = h + 0.071
      dot.r = p.radius * (0.72 + u * 1.622)
      dot.alpha = 0.886 * (1 - u) ** 1.46
      dot.flat = h > 0.06 ? 0.97 : 0.49
    }
    this.particles.length = j
    spots.length = i
  }
}
