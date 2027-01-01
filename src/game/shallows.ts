import { offset, type Point } from './math'

export const kelpBed = { x: -20, z: -35 }
export const gardens = [
  { x: 92, z: 27, radius: 7.8 },
  { x: 34, z: -6, radius: 4.3 },
  { x: 35, z: 29, radius: 6.26 },
  { x: -23, z: 16, radius: 3.72 },
]
export const coralLookout = { x: 92, z: 35 }
export interface Otter extends Point {
  y: number
  yaw: number
  roll: number
  scale: number
  turn: number
  paw: number
  kick: number
}
export function rafts(t: number): Otter[] {
  const family: Otter[] = []
  for (const [j, home] of [kelpBed, { x: 12, z: 26 }, { x: 3, z: -34 }].entries()) {
    const a = t * 0.043 + j * 1.497 + 2.14
    const p = offset(home, a, 0, 5.423)
    const yaw = 0.776 + 0.644 * Math.sin(0.078 * t + j * 0.831) + 0.405 * Math.cos(0.131 * t)
    for (let i = 0; i < 2; i++) {
      const u = t + j * 0.212 + i * 1.37
      const advance = offset(
        p,
        yaw,
        i * (1.452 + 0.174 * Math.cos(t * 0.329)),
        i * (0.13 + 0.182 * Math.sin(t * 0.398)),
      )
      const spin = yaw + (i ? 0.32 : -0.07) + 0.133 * Math.sin(u * 0.655)
      const roll = 0.175 * Math.cos(u * 1.093) + 0.121 * Math.sin(0.43 * u + j)
      const kick = Math.sin(2.374 * u) * 0.196
      const turn = 0.239 * Math.sin(0.873 * u) + 0.113 * Math.sin(u * 1.716)
      const paw = (0.5 + 0.5 * Math.sin(u * 2.711)) ** 1.731
      family.push({
        ...advance,
        y: 0.037 + 0.035 * Math.sin(u * 1.531),
        yaw: spin,
        roll,
        turn,
        paw,
        kick,
        scale: i ? 0.846 : 1.242,
      })
    }
  }
  return family
}
