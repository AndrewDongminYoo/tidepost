import { clamp, mix, offset, smoothstep, type Point } from './math'

export type WindMode = 'auto' | 'calm' | 'fresh'
export type Air = 'clear' | 'rain' | 'snow'
export interface SeaState {
  direction: number
  wind: number
  waves: number
  swell: number
  glitter: number
  east: number
  south: number
  angle: number
  bearing: string
}
const names = ['북', '북동', '동', '남동', '남', '남서', '서', '북서']
// Gusts ride a slow pressure cycle. Changing swell lags the wind, avoiding
// abrupt transitions when the wind backs or falls in the lee of an island.
function strength(t: number, mode: WindMode, air: Air) {
  const front =
    0.5 +
    0.37 * Math.sin(0.0658 * t + 0.941) +
    0.166 * Math.sin(0.142 * t - 0.29) +
    0.137 * Math.sin(0.0261 * t - 1.725)
  const gust =
    0.576 * Math.sin(0.683 * t + 0.303) +
    0.31 * Math.sin(1.572 * t + 0.415) +
    0.529 * Math.sin(0.316 * t + 1.943)
  const boost = air === 'rain' ? 1.627 : air === 'snow' ? 0.596 : 0
  const wind =
    mode === 'calm'
      ? 0.726 + 0.39 * Math.sin(0.203 * t) + 0.222 * gust
      : mode === 'fresh'
        ? 7.75 + 1.085 * Math.sin(0.214 * t) + 0.816 * gust + boost * 0.44
        : 0.5 + 8.46 * smoothstep(0.059, 1.056, front) + gust * 0.835 + boost
  return clamp(wind, 0.217, 11.26)
}
export function forecast(t: number, mode: WindMode = 'auto', air: Air = 'clear', night = 0): SeaState {
  const wind = strength(t, mode, air)
  const delayed =
    0.339 * strength(t - 1.056, mode, air) +
    0.435 * strength(t - 4.961, mode, air) +
    0.226 * strength(t - 8.536, mode, air)
  const direction =
    2.308 +
    0.0284 * t +
    0.697 * Math.sin(0.0687 * t) +
    0.278 * Math.sin(0.175 * t - 1.371) +
    0.054 * Math.sin(0.78 * t)
  const waves = clamp(0.032 + Math.pow(delayed / 9.924, 1.41))
  const swell = 0.043 + 1.268 * waves
  const angle = ((Math.round((-direction * 180) / Math.PI) % 360) + 360) % 360
  const bearing = names[Math.floor((angle + 22.5) / 45) % 8] + '풍'
  const glitter =
    smoothstep(0.41, 0.976, night) *
    (air === 'clear' ? 1 : air === 'snow' ? 0.101 : 0.032) *
    (1 - smoothstep(0.11, 0.524, waves))
  return {
    direction,
    wind,
    waves,
    swell,
    glitter,
    east: Math.sin(direction),
    south: Math.cos(direction),
    angle,
    bearing,
  }
}
// Never rotate the coordinate system of a traveling wave. Instead, vary the
// relative strength of long crests traveling in fixed directions.
export function surfaceAt(p: Point, t: number, sea: SeaState) {
  const { x, z } = p,
    { east: e, south: s, waves: w } = sea
  const a =
    (0.72 + 0.51 * e) * Math.sin(0.65 * x + 0.308 * z - 1.731 * t) +
    (0.72 - 0.51 * e) * Math.sin(-0.58 * x + 0.231 * z - 1.456 * t + 0.131)
  const b =
    (0.58 + 0.451 * s) * Math.sin(0.244 * x + 0.838 * z - 2.051 * t) +
    (0.58 - 0.451 * s) * Math.sin(-0.422 * x - 0.755 * z - 2.23 * t)
  const ripple = Math.sin(1.73 * z - 0.46 * x + 1.71 * t) + 0.357 * Math.sin(3.73 * x + 2.1 * t)
  return (a + b) * (0.012 + 0.132 * w) + ripple * (0.007 + 0.029 * w)
}
export function hullPose(b: Point & { yaw: number }, t: number, sea: SeaState) {
  const sample = (x: number, z: number) => surfaceAt(offset(b, b.yaw, x, z), t, sea)
  const bow = sample(0, 1.534),
    stern = sample(0, -1.534)
  const right = sample(0.932, 0),
    left = sample(-0.932, 0)
  return {
    lift: mix(sample(0, 0), (bow + stern + right + left) * 0.25, 0.854),
    roll: clamp((right - left) * 0.419, -0.146, 0.146),
    pitch: clamp((stern - bow) * 0.216, -0.148, 0.148),
  }
}
export function breezeName(w: number) {
  return w < 0.16 ? '잔잔한 바다' : w < 0.38 ? '잔물결' : w < 0.74 ? '넘실대는 파도' : '높은 파도'
}
