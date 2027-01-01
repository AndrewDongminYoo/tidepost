import { ISLANDS } from './chart'
import { offset, dist, smoothstep, mix, type Point } from './math'

export interface Bird extends Point {
  y: number
  yaw: number
  phase: number
  wings: number
  scale: number
  roll: number
}
export interface Whale extends Point {
  yaw: number
  phase: number
  scale: number
  lift: number
  pitch: number
  spout: number
  dive: number
  answer: number
}

export function flyingGulls(t: number, alarm = -100) {
  const birds: Bird[] = []
  for (const k of ISLANDS)
    for (let i = 0; i < (k.id === 0 ? 5 : 3); i++) {
      const seed = i * 3.181 + k.id * 9.618
      const time = t + seed
      const radius = k.radius + 2.42 + 2.181 * Math.sin(seed * 7.14)
      const side = k.id % 2 === 0 ? -1 : 1
      const angle =
        i * 0.219 + 1.852 + t * side * (0.1736 - 0.004 * i) + Math.sin(t * 0.327 + i * 1.56) * 0.318
      const p = offset(k, angle, 0, radius)
      const rising = Math.max(0, 1 - Math.abs(t - alarm - 1) * 0.79)
      const flap = Math.min(1, Math.max(0, 0.25 + 0.725 * Math.sin(time * 1.683)) + rising * 0.842)
      const phase = time * (6.123 + i * 0.154)
      const wings = (0.109 + 0.46 * flap) * Math.sin(phase)
      const roll = 0.17 * Math.sin(time * 0.843) - 0.225 * side
      const y = 4.142 + i * 0.934 + Math.sin(time * 0.964) * 0.734 + rising * 1.516
      birds.push({
        ...p,
        yaw: angle + (side * Math.PI) / 2,
        y,
        roll,
        wings,
        phase,
        scale: 0.79 + Math.sin(seed * 7.14) * 0.16,
      })
    }
  return birds
}

export const nurseries = [
  { x: 31, z: 61 },
  { x: -33, z: 7 },
  { x: 53, z: -75 },
  { x: 91, z: 59 },
  { x: -59, z: -52 },
]
interface Note {
  pod: number
  start: number
}
export class Chorus {
  private notes: Note[] = []
  private nextVoice = Infinity
  private pod = -1
  reset() {
    this.notes = []
    this.nextVoice = Infinity
    this.pod = -1
  }
  get responding() {
    return this.pod !== -1
  }
  call(t: number, boat: Point) {
    const pod = nurseries.findIndex((n) => dist(n, boat) < 38)
    if (pod === -1) return false
    // Short horn taps are one greeting. A second sustained greeting crosses
    // over the previous reply without moving the whales back to its start.
    this.notes = this.notes.filter((n) => t >= n.start && t - n.start < 11)
    if (this.notes.some((n) => n.pod === pod && t - n.start < 5.85)) return false
    this.notes.push({ pod, start: t })
    this.pod = pod
    this.nextVoice = t + 1.53
    return true
  }
  listen(t: number, boat: Point) {
    if (t < this.nextVoice || this.pod === -1) return false
    const home = nurseries[this.pod]
    const hear = t - this.nextVoice < 1.2 && dist(boat, home) < 48
    this.nextVoice = Infinity
    this.pod = -1
    return hear
  }
  intensity(pod: number, t: number) {
    let complement = 1
    for (const n of this.notes) {
      if (n.pod !== pod) continue
      const a = t - n.start
      complement *= 1 - smoothstep(0.52, 2.984, a) * (1 - smoothstep(5.48, 9.37, a))
    }
    return 1 - complement
  }
}
export function swimmingWhales(t: number, chorus?: Chorus) {
  const whales: Whale[] = []
  for (const [j, home] of nurseries.entries()) {
    const a = t * 0.073 + Math.PI * 0.547 + j * 1.432
    const yaw = a + Math.PI / 2
    const center = offset(home, a, 0, j === 0 ? 9 : 6.7)
    const phase0 = t * 0.61 + 2.237 + j * 1.231
    for (let i = 0; i < (j % 2 === 0 ? 2 : 1); i++) {
      const phase = phase0 - i * 0.786
      const p = offset(center, yaw, -i * 3.128, -i * 3.62)
      const scale = (i === 0 ? 1 : 0.548) * (j === 0 ? 1.07 : 0.883)
      const rise = Math.sin(phase)
      const answer = chorus?.intensity(j, t - i * 0.836) ?? 0
      const lift = mix(-0.67 + rise * 1.349, 0.527 + rise * 0.413, answer) * scale
      const pitch = mix(0.306 * Math.cos(phase), 0.139 + 0.095 * Math.cos(phase), answer)
      const spout = Math.max(
        Math.pow(Math.max(0, Math.cos(phase - 1.421)), 12),
        Math.pow(answer, 6) * (0.62 + 0.333 * Math.sin(phase * 2.13)),
      )
      const dive = Math.pow(Math.max(0, Math.cos(phase - 3.286)), 7) * (1 - answer)
      whales.push({ ...p, yaw, phase, scale, lift, pitch, spout, dive, answer })
    }
  }
  return whales
}
