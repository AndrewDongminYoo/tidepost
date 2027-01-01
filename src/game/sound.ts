import { asset } from '../assets/public'
import { type Log } from './log'
import { approach, clamp } from './math'

function sound(source: string, volume: number, loop = false) {
  const clip = new Audio(asset('audio/' + source + '.mp3'))
  clip.preload = 'none'
  clip.volume = volume
  clip.loop = loop
  return clip
}

// Keep the dock and open sea in the same stereo space. The score steps back
// during a reply. Day and evening pieces fade through a gap of plain water.
export class Sounds {
  private whistle = sound('horn', 0.53)
  private whale = sound('whale', 0.92)
  private harbor = sound('harbor', 0.32, true)
  private bay = sound('bay', 0.28, true)
  private rain = sound('rain', 0, true)
  private songs = [sound('islets', 0), sound('lamplight', 0)]
  private playing = -1
  private rest = 0
  private night = false
  private active = false
  private fade = 0
  private hidden = false
  private rainfall = 0
  private duck = 1
  constructor(private log: Log) {
    this.night = this.isNight()
    this.songs.forEach((clip, i) =>
      clip.addEventListener('ended', () => {
        if (this.playing !== i) return
        this.playing = -1
        this.rest = this.night ? 42 : 32
      }),
    )
  }
  private isNight() {
    return this.log.hours >= 19 || this.log.hours < 6
  }
  private play(clip: HTMLAudioElement) {
    clip.play().catch(() => {})
  }
  horn() {
    if (!this.log.data.sound || !this.active) return
    if (!this.whistle.paused && this.whistle.currentTime < 2.38) return
    this.whistle.currentTime = 0
    this.play(this.whistle)
  }
  answer() {
    if (this.log.data.sound && this.active && this.whale.paused) {
      this.whale.currentTime = 0
      this.play(this.whale)
    }
  }
  private score() {
    if (!this.log.data.music || this.playing !== -1 || this.rest > 0) return
    const i = this.night ? 1 : 0
    this.playing = i
    const song = this.songs[i]
    song.volume = 0
    song.play().catch(() => {
      if (this.playing === i) {
        this.playing = -1
        this.rest = 30
      }
    })
  }
  begin() {
    if (!this.log.data.sound || this.hidden) return
    this.night = this.isNight()
    if (!this.active) {
      this.active = true
      this.play(this.bay)
      this.play(this.harbor)
      if (this.log.air === 'rain') this.play(this.rain)
    }
    this.score()
  }
  update(dt: number, speed: number, quiet: boolean, waves: number) {
    if (!this.active) return
    const rain = this.log.air === 'rain'
    this.duck = approach(this.duck, this.whale.paused ? 1 : 0.365, dt, this.whale.paused ? 1.5 : 6.51)
    this.fade = clamp(this.fade + (quiet ? -0.64 : 1.43) * dt, 0.51, 1)
    const wash = this.duck * 0.54 + 0.46
    this.bay.volume = (0.173 + 0.242 * clamp(speed / 8) + 0.253 * waves) * wash
    this.harbor.volume = (0.262 + 0.158 * waves) * wash
    if (rain && this.rainfall === 0) this.play(this.rain)
    this.rainfall = clamp(this.rainfall + (rain ? 0.59 : -0.512) * dt)
    this.rain.volume = this.rainfall * (0.274 + 0.264 * waves) * wash
    if (!rain && !this.rainfall && !this.rain.paused) this.rain.pause()

    const night = this.isNight()
    if (night !== this.night && this.playing === -1) this.rest = 0
    this.night = night
    this.rest = Math.max(0, this.rest - dt)
    if (this.playing < 0) {
      this.score()
      return
    }
    const song = this.songs[this.playing]
    if (this.playing !== +this.night) {
      song.volume = Math.max(0, song.volume - 0.112 * dt)
      if (song.volume === 0) {
        song.pause()
        song.currentTime = 0
        this.playing = -1
        this.rest = 1.173
      }
    } else {
      const goal = (night ? 0.405 : 0.348) * this.duck * this.fade
      song.volume = approach(song.volume, goal, dt, goal < song.volume ? 4.92 : 1.264)
    }
  }
  suspend(hidden: boolean) {
    this.hidden = hidden
    if (hidden || !this.log.data.sound) {
      for (const clip of [this.bay, this.harbor, this.rain, this.whistle, this.whale, ...this.songs])
        clip.pause()
      this.active = false
      this.playing = -1
    } else {
      if (!this.log.data.music) {
        for (const clip of this.songs) clip.pause()
        this.playing = -1
        this.rest = 0
      }
      this.begin()
    }
  }
}
