import { LIGHTS, withinLight, starGoal, LAST_LIGHT } from './constellation'
import { forecast, type WindMode } from './weather'
import { Compass, type Mark, validMark, markInfo, portMark } from './compass'
import { Chorus } from './wild'
import { FIELD } from './field'
import { SPAWN } from './chart'
import { Boat, type Helm } from './boat'
import { newTrail, restoreTrail, recordPassage, type Trail } from './trail'
import { CHAPTERS, BOTTLES } from './mail'
import { clamp, dist, type Point } from './math'
import { safe } from './navigation'

export type Mode = 'auto' | 'light' | 'full'
export type DayMode = 'auto' | 'noon' | 'dusk' | 'night'
export interface Save {
  version: 1
  trail: Trail
  mark: Mark | null
  stars: number
  chapter: number
  found: number[]
  seen: number[]
  pos: Point & { yaw: number }
  distance: number
  seconds: number
  sailing: boolean
  wind: WindMode
  air: 'clear' | 'rain' | 'snow'
  time: DayMode
  mode: Mode
  sound: boolean
  music: boolean
  reduced: boolean
}
export const STORAGE_KEY = 'tidepost-v1'
export function initial(): Save {
  return {
    version: 1,
    trail: newTrail(),
    mark: null,
    stars: 0,
    chapter: 0,
    found: [],
    seen: [],
    pos: { ...SPAWN },
    distance: 0,
    seconds: 0,
    sailing: false,
    wind: 'auto',
    air: 'clear',
    time: 'auto',
    mode: 'auto',
    sound: true,
    music: true,
    reduced: false,
  }
}
export function recover(raw: string | null): Save {
  const fallback = initial()
  if (!raw) return fallback
  try {
    const data = JSON.parse(raw)
    if (data?.version !== 1) return fallback
    const n = (v: unknown, f: number) => (typeof v === 'number' && isFinite(v) ? v : f)
    if (validMark(data.mark)) fallback.mark = data.mark
    const p = data.pos
    if (p && [p.x, p.z, p.yaw].every(Number.isFinite) && safe(p))
      fallback.pos = { x: p.x, z: p.z, yaw: p.yaw }
    fallback.chapter = clamp(Math.floor(n(data.chapter, 0)), 0, CHAPTERS.length)
    if (fallback.chapter === CHAPTERS.length)
      fallback.stars = clamp(Math.floor(n(data.stars, 0)), 0, LIGHTS.length)
    if (
      fallback.mark?.kind === 'star' &&
      (fallback.mark.id !== fallback.stars || fallback.chapter < CHAPTERS.length)
    )
      fallback.mark = null
    fallback.distance = Math.max(0, n(data.distance, 0))
    fallback.trail = restoreTrail(data.trail, fallback.distance) ?? newTrail()
    fallback.seconds = Math.max(0, n(data.seconds, 0))
    if (Array.isArray(data.found))
      fallback.found = BOTTLES.map((_, i) => i).filter((i) => data.found.includes(i))
    if (Array.isArray(data.seen))
      fallback.seen = FIELD.map((_, i) => i).filter((i) => data.seen.includes(i))
    for (const key of ['music', 'sound', 'reduced', 'sailing'] as const) {
      if (typeof data[key] === 'boolean') fallback[key] = data[key]
    }
    if (['auto', 'calm', 'fresh'].includes(data.wind)) fallback.wind = data.wind
    if (['auto', 'noon', 'dusk', 'night'].includes(data.time)) fallback.time = data.time
    if (['auto', 'light', 'full'].includes(data.mode)) fallback.mode = data.mode
    if (['clear', 'rain', 'snow'].includes(data.air)) fallback.air = data.air
    return fallback
  } catch {
    return fallback
  }
}
export function fromBrowser() {
  try {
    return recover(localStorage.getItem(STORAGE_KEY))
  } catch {
    return initial()
  }
}
export class Log {
  sea = forecast(0)
  readonly compass = new Compass()
  readonly chorus = new Chorus()
  get mark() {
    return this.data.mark ?? (this.letter ? portMark(this.letter.island) : null)
  }
  get destination() {
    return this.mark ? markInfo(this.mark) : null
  }
  get deliveryCourse() {
    return !this.done && this.mark?.kind === 'port' && this.mark.id === this.letter.island
  }
  boat: Boat
  afterglow = false
  saved = true
  constructor(public data: Save = fromBrowser()) {
    this.boat = new Boat(data.pos)
    this.boat.distance = data.distance
  }
  step(dt: number, input: Helm) {
    const b = this.boat
    const { x, z, distance } = b
    b.update(dt, input)
    if (b.distance > distance)
      recordPassage(this.data.trail, { x, z }, b, b.distance - distance, !!b.target || b.arrived)
  }
  get onWatch() {
    return this.done && this.mark?.kind === 'star'
  }
  get callStar() {
    return this.onWatch && this.data.stars === LAST_LIGHT && withinLight(this.boat, LAST_LIGHT)
  }
  get tailStar() {
    return this.data.stars === LIGHTS.length
  }
  get moonlit() {
    return this.onWatch || this.afterglow
  }
  get wind() {
    return this.moonlit ? 'calm' : this.data.wind
  }
  get air() {
    return this.moonlit ? 'clear' : this.data.air
  }
  lightStar(reply = false) {
    const i = this.data.stars
    if (!this.onWatch || !withinLight(this.boat, i) || reply !== (i === LAST_LIGHT)) return false
    this.data.stars++
    this.data.mark = this.tailStar ? null : starGoal(this.data.stars)
    this.save()
    return true
  }
  get letter() {
    return CHAPTERS[this.data.chapter]
  }
  get done() {
    return this.data.chapter >= CHAPTERS.length
  }
  get nearbyBottle() {
    return BOTTLES.findIndex((p, i) => !this.data.found.includes(i) && dist(this.boat, p) < 3.4)
  }
  get hours() {
    if (this.moonlit) return 22
    const { time, seconds } = this.data
    return time === 'auto'
      ? (10.08333 + seconds * 0.046) % 24
      : time === 'noon'
        ? 12
        : time === 'dusk'
          ? 18.2
          : 22
  }
  deliver(expected: number) {
    if (this.done || this.data.chapter !== expected || this.boat.docked?.id !== this.letter.island)
      return false
    this.data.mark = null
    this.data.chapter++
    this.save()
    return true
  }
  takeBottle(index: number) {
    if (index < 0 || index !== this.nearbyBottle) return false
    if (this.data.mark?.kind === 'bottle' && this.data.mark.id === index) this.data.mark = null
    this.data.found.push(index)
    this.save()
    return true
  }
  save() {
    const { x, z, yaw, distance } = this.boat
    Object.assign(this.data, { distance, pos: { x, z, yaw } })
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data))
      this.saved = true
    } catch {
      this.saved = false
    }
  }
}
