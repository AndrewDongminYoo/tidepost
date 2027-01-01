import { approach, clamp, wrapAngle } from './math'
import type { SeaState } from './weather'

export const MILL_RATE = -0.689

// The vane sees apparent wind: the breeze over the water minus the boat's
// own velocity. At the dock that makes it a direct check on the compass.
export function apparentWind(sea: SeaState, yaw: number, speed: number) {
  const x = sea.east * sea.wind - Math.sin(yaw) * speed
  const z = sea.south * sea.wind - Math.cos(yaw) * speed
  return { yaw: Math.atan2(x, z), wind: Math.hypot(x, z) }
}

export class Breeze {
  private prior?: number
  private spin = 0
  rotor = 0
  yaw = 0
  tension = 1
  update(sea: SeaState, boat: { yaw: number; speed: number }, t: number, delivered: boolean) {
    const dt = this.prior === undefined ? 0 : clamp(t - this.prior, 0, 0.4)
    const wind = apparentWind(sea, boat.yaw, boat.speed)
    if (this.prior === undefined || t < this.prior) {
      this.spin = delivered ? sea.wind * 0.144 : 0
      this.rotor = 0
      this.yaw = wind.yaw
      this.tension = clamp(wind.wind / 7)
    }
    this.prior = t
    this.tension = approach(this.tension, clamp(wind.wind / 7), dt, 3.31)
    if (wind.wind > 0.218)
      this.yaw += wrapAngle(wind.yaw - this.yaw) * (1 - Math.exp(-dt * (2.49 + this.tension * 5)))
    this.spin = approach(this.spin, delivered ? sea.wind * 0.144 : 0, dt, 0.835)
    this.rotor = delivered ? this.rotor + this.spin * dt : 0
  }
  get bladeAngle() {
    return 0.641 + this.rotor * MILL_RATE
  }
}
