export type Point = { x: number; z: number }
export const TAU = Math.PI * 2
export const DEGREES = Math.PI / 180
export const clamp = (x: number, low = 0, high = 1) => Math.max(low, Math.min(high, x))
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const approach = (a: number, b: number, dt: number, rate: number) =>
  mix(a, b, 1 - Math.exp(-dt * rate))
export function smoothstep(edge0: number, edge1: number, v: number) {
  const x = clamp((v - edge0) / (edge1 - edge0))
  return x * x * (3 - 2 * x)
}
export const wrapAngle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))
export const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z)
export const bearing = (a: Point, b: Point) => Math.atan2(b.x - a.x, b.z - a.z)
export function offset(p: Point, yaw: number, right: number, forward: number): Point {
  const s = Math.sin(yaw),
    c = Math.cos(yaw)
  return { x: p.x + right * c + forward * s, z: p.z + forward * c - right * s }
}
export function nearestOnLine(p: Point, a: Point, b: Point): Point {
  const x = b.x - a.x,
    z = b.z - a.z
  const t = clamp(((p.x - a.x) * x + (p.z - a.z) * z) / (x * x + z * z || 1))
  return { x: a.x + x * t, z: a.z + z * t }
}
// Independent random streams keep island scenery stable as other islands change.
export function random(seed: number) {
  let state = seed | 0
  return (lo = 0, hi = 1) => {
    let a = (state = (state + 0x6d2b79f5) | 0)
    a = Math.imul(a ^ (a >>> 15), a | 1)
    a ^= a + Math.imul(a ^ (a >>> 7), a | 61)
    return mix(lo, hi, ((a ^ (a >>> 14)) >>> 0) / 4294967296)
  }
}
export type Random = ReturnType<typeof random>
