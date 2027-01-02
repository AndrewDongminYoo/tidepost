import { say } from '../text'
import { breezeName } from '../game/weather'
import { asset } from '../assets/public'
import { ISLANDS, REEFS } from '../game/chart'
import { BOTTLES, nextPort } from '../game/mail'
import type { Log } from '../game/log'
import { dist, type Point, TAU } from '../game/math'
import { nurseries } from '../game/wild'
import type { SceneView, Rig } from '../view/camera'
import { circle, icon, pad } from './icons'
import { stamp, cancellation } from './stamps'
import './hud.css'

const mailIcon =
  '<svg viewBox="0 0 30 24" width="28" height="23" fill="none" aria-hidden="true"><rect x="2" y="3" width="26" height="19" rx="3" fill="#fff8df"/><path d="M3.4 5l11.6 9L26.6 5M3 21l8-10m8 0 8 10" stroke="#dc4930" stroke-linejoin="round" stroke-width="1.8"/></svg>'
export function distanceText(a: number) {
  const m = Math.max(0, Math.round(a * 10))
  return m >= 1000 ? (m / 1000).toFixed(1) + ' km' : m + ' m'
}
export function timeText(hours: number) {
  const minute = Math.round(hours * 60) % 1440
  return pad(Math.floor(minute / 60)) + ':' + pad(minute % 60)
}

export class HUD {
  private dom: HTMLElement
  private breeze: HTMLButtonElement
  private airReadout: HTMLElement
  private vane: HTMLElement
  private readout: HTMLElement
  private compass: HTMLCanvasElement
  private ticket: HTMLElement
  private pin: HTMLButtonElement
  private pinName: HTMLElement
  private course: HTMLElement
  private flasks: HTMLButtonElement[]
  private clock: HTMLElement
  private bottom: HTMLElement
  private nudge: HTMLElement
  private signature = ''
  private hour = ''
  private day = ''
  private lastFrame = -1
  private advice: HTMLButtonElement
  private greeting: HTMLButtonElement
  private prompt: HTMLElement
  constructor(
    private log: Log,
    private view: SceneView,
    private cam: Rig,
  ) {
    const root = document.querySelector('#app')!
    root.innerHTML = `<main id="hud">
    <header class="mast">
      <button data-do="about" class="brand" aria-label="${say.hud.brand}"><img src="${asset('seal.svg')}" alt=""><span>${say.name}<small>${say.brandLine}</small></span></button>
      <div class="tools">
       <button type="button" id="clock" data-do="time" data-hint="${say.hud.weather}" aria-label="${say.hud.weather}"></button>
       ${circle('map', say.hud.map, 'Map', 'menu-map')}
       ${circle('journal', say.hud.notebook, 'NotebookTabs')}
       ${circle('photo', say.hud.camera, 'Camera')}
       <span class="divider"></span>
       ${circle('sound', say.hud.sound, log.data.sound ? 'Volume2' : 'VolumeX', 'menu-sound')}
       ${circle('options', say.hud.settings, 'Menu', 'menu-options')}
      </div>
    </header>
    <aside class="mission" aria-label="${say.hud.deliveries}" id="mission"></aside>
    <button class="beacon" id="beacon"><span class="pin-name"></span><span class="pin-dot">${mailIcon}</span><i></i></button>
    <button class="side-course" id="course" data-do="go" hidden></button>
    <div class="helm" id="helm">
       <button class="breeze" data-do="time" aria-label="${say.hud.wind}"><span>${icon('Navigation', 14)}</span><b></b></button>
       <button data-do="map" class="minimap" aria-label="${say.hud.enlargeMap}">
        <canvas width="348" height="348"></canvas>
        <span class="bearing">N</span>
        <span class="knots"></span>
       </button>
       <div class="zoom">${circle('zoomIn', say.common.zoomIn, 'Plus', 'small', 18)}${circle('zoomOut', say.common.zoomOut, 'Minus', 'small', 18)}</div>
    </div>
    <div id="bottom"></div>
    <button id="steer-hint" data-do="help" hidden><span class="wheel"></span><span class="way"></span></button>
    <button id="greet" data-do="horn" aria-label="${say.hud.hornKey}" hidden>${icon('Bell', 18)}<kbd>H</kbd> ${say.hud.horn}</button>
    <div id="bottles"></div><div id="cursor"></div>
    <div id="joystick" hidden><span></span></div>
    <div id="toasts" role="status" aria-live="polite"></div>
   </main>
   <div id="photoUI" hidden></div>
   <div id="popup"></div>`
    this.dom = root.querySelector('#hud')!
    this.breeze = root.querySelector('.breeze')!
    this.vane = this.breeze.querySelector('span')!
    this.airReadout = this.breeze.querySelector('b')!
    this.readout = root.querySelector('.knots')!
    this.clock = root.querySelector('#clock')!
    this.compass = root.querySelector('canvas')!
    this.ticket = root.querySelector('#mission')!
    this.pin = root.querySelector('#beacon')!
    this.pinName = this.pin.querySelector('.pin-name')!
    this.course = root.querySelector('#course')!
    this.bottom = root.querySelector('#bottom')!
    this.advice = root.querySelector('#steer-hint')!
    this.advice.querySelector('.wheel')!.innerHTML = icon('Navigation', 17)
    this.prompt = this.advice.querySelector('.way')!
    this.greeting = root.querySelector('#greet')!
    const where = root.querySelector('#bottles')!
    this.flasks = BOTTLES.map((_, i) => {
      const btn = document.createElement('button')
      btn.setAttribute('aria-label', say.hud.bottle(i + 1))
      btn.className = 'bottle'
      btn.innerHTML = '<i></i><span>✧</span>'
      btn.hidden = true
      where.append(btn)
      return btn
    })
    this.showSound()
    this.nudge = root.querySelector('#cursor')!
  }
  show(visible: boolean) {
    this.dom.hidden = !visible
  }
  toast(message: string) {
    const toasts = this.dom.querySelector('#toasts')!
    toasts.replaceChildren()
    const toast = document.createElement('div')
    toast.textContent = message
    toast.className = 'toast'
    toasts.append(toast)
    setTimeout(() => toast.remove(), 3100)
  }
  showSound() {
    const btn = this.dom.querySelector('[data-do=sound]')!
    btn.innerHTML = icon(this.log.data.sound ? 'Volume2' : 'VolumeX')
    btn.setAttribute('aria-pressed', String(this.log.data.sound))
  }
  private marker(p: Point, action: string, label: string, height = 1.8) {
    const v = this.view.project(p, height)
    const w = innerWidth,
      h = innerHeight
    const portrait = w < 720
    const nearEdge =
      !!v.clipped ||
      v.x < 63 ||
      v.x > w - 63 ||
      v.y < (portrait ? 156 : 183) ||
      v.y > h - 27 ||
      (v.x < (portrait ? w : 372) && v.y > h - (portrait ? 130 : 169)) ||
      (v.x > w - 200 && v.y > h - 187)
    this.pin.hidden = nearEdge
    this.course.hidden = !nearEdge
    if (!nearEdge) {
      this.pin.style.transform =
        'translate3d(' + v.x.toFixed(2) + 'px,' + v.y.toFixed(2) + 'px,0) translate(-50%,-100%)'
      this.pin.dataset.do = action
      if (this.pinName.textContent !== label) this.pinName.textContent = label
    } else {
      const d = this.log.boat
      const az = this.cam.azimuth
      const tx = (p.x - d.x) * Math.cos(az) - (p.z - d.z) * Math.sin(az)
      const ty = (p.x - d.x) * Math.sin(az) + (p.z - d.z) * Math.cos(az)
      const a = Math.atan2(ty, tx)
      const px = portrait ? 80 : 88
      const py = portrait ? 151 : 120
      const k = Math.min(
        Math.max(40, w * 0.5 - px) / Math.abs(Math.cos(a) || 0.0001),
        Math.max(39, h * 0.5 - py) / Math.abs(Math.sin(a) || 0.0001),
      )
      let sx = w / 2 + Math.cos(a) * k,
        sy = h / 2 + Math.sin(a) * k
      if (!portrait && sy > h - 247) {
        if (sx < 405) sy = h - 249
        else if (sx > w - 215) sy = h - 233
      }
      this.course.style.transform =
        'translate3d(' + sx.toFixed(2) + 'px,' + sy.toFixed(2) + 'px,0) translate(-50%,-50%)'
      this.course.dataset.do = action
      const sig = action + ':' + label
      if (this.course.dataset.sig !== sig) {
        this.course.innerHTML = '<span>' + icon('Navigation', 19) + '</span>' + label
        this.course.dataset.sig = sig
      }
      this.course.querySelector('span')!.style.transform = 'rotate(' + (a + 0.786) + 'rad)'
    }
  }
  private navigation() {
    const { boat: b } = this.log
    const c = this.compass.getContext('2d')!
    const near = 83
    const s = 139 / near
    c.save()
    c.translate(174, 174)
    c.clearRect(-174, -174, 348, 348)
    c.fillStyle = '#b5dad6'
    c.beginPath()
    c.arc(0, 0, 174, 0, TAU)
    c.fill()
    c.rotate(this.cam.azimuth)
    const map = (p: Point) => ({ x: (p.x - b.x) * s, y: (p.z - b.z) * s })
    c.strokeStyle = '#4c8b9b42'
    c.lineWidth = 1.4
    for (let j = 0; j < 2; j++) {
      const origin = -(j === 0 ? b.x : b.z) * s
      for (let i = (origin % 54) - 216; i < 190; i += 54) {
        c.beginPath()
        c.moveTo(i, -176)
        c.lineTo(i, 176)
        c.stroke()
      }
      c.rotate(Math.PI / 2)
    }
    c.rotate(-Math.PI)
    for (const k of ISLANDS) {
      const p = map(k)
      if (Math.hypot(p.x, p.y) > 223) continue
      c.beginPath()
      for (const other of k.edge) {
        const q = map(other)
        c.lineTo(q.x, q.y)
      }
      c.closePath()
      c.strokeStyle = '#ffedbd'
      c.lineWidth = 9
      c.stroke()
      c.fillStyle = '#70955a'
      c.fill()
      c.fillStyle = '#457951'
      c.beginPath()
      c.arc(p.x - 2, p.y - 1, k.radius * s * 0.598, 0, TAU)
      c.fill()
    }
    for (const k of REEFS) {
      if (k.radius < 1.21) continue
      const p = map(k)
      c.fillStyle = '#557f75'
      c.beginPath()
      c.ellipse(p.x, p.y, k.radius * s * 0.84, k.radius * s * 0.756, 0, 0, TAU)
      c.fill()
    }
    for (let i = 0; i < BOTTLES.length; i++)
      if (!this.log.data.found.includes(i)) {
        const p = map(BOTTLES[i])
        c.fillStyle = '#226aa3'
        c.beginPath()
        c.arc(p.x, p.y, 4, 0, TAU)
        c.fill()
        c.lineWidth = 2
        c.strokeStyle = '#fff8e6'
        c.stroke()
      }
    const d = this.log.destination?.position
    const compass = this.log.compass
    if (d) {
      c.beginPath()
      c.moveTo(0, 0)
      c.strokeStyle = '#cc533c'
      c.lineWidth = 4.5
      c.setLineDash([4, 7])
      for (const q of compass.path.length ? compass.path : [d]) {
        const p = map(q)
        c.lineTo(p.x, p.y)
      }
      c.stroke()
      c.setLineDash([])
      const q = map(d)
      const f = Math.min(1, 139 / (Math.hypot(q.x, q.y) || 1))
      c.fillStyle = '#f05839'
      c.beginPath()
      c.arc(q.x * f, q.y * f, 10, 0, TAU)
      c.fill()
      c.strokeStyle = '#fff1ce'
      c.lineWidth = 3
      c.stroke()
      // The vermilion needle suggests the next safe course. The dark arrow
      // shows the ship's heading and remains independent of the suggested course.
      if (compass.distance > 3.8) {
        c.save()
        c.rotate(Math.PI - compass.bearing)
        c.beginPath()
        c.moveTo(0, -162)
        c.lineTo(19, -122)
        c.lineTo(0, -132)
        c.lineTo(-19, -122)
        c.closePath()
        c.fillStyle = '#ee4c2a'
        c.fill()
        c.lineWidth = 5
        c.lineJoin = 'round'
        c.strokeStyle = '#fff5d6'
        c.stroke()
        c.restore()
      }
    }
    c.rotate(Math.PI - b.yaw)
    c.fillStyle = '#193f52'
    c.beginPath()
    c.moveTo(0, -26)
    c.lineTo(16, 17)
    c.lineTo(0, 10)
    c.lineTo(-16, 17)
    c.closePath()
    c.lineWidth = 7
    c.strokeStyle = '#fff9ec'
    c.lineJoin = 'round'
    c.stroke()
    c.fill()
    c.restore()
    const north = this.dom.querySelector<HTMLElement>('.bearing')!
    north.style.setProperty('--angle', this.cam.azimuth + 'rad')
  }
  private makeTicket() {
    const { boat: b, data: s, done, letter } = this.log
    const k = nextPort(s.chapter)
    const docked = b.docked
    const atRecipient = !done && docked?.id === k.id
    const canDeliver = atRecipient && this.log.deliveryCourse
    const sailing = !!b.target
    const pickBottle = this.log.nearbyBottle >= 0
    const index = s.chapter
    const { destination: d, deliveryCourse } = this.log
    const detour = !!d && !deliveryCourse
    const active = s.sailing && !!d && !canDeliver
    const watch = this.log.onWatch,
      signal = this.log.callStar
    const label = watch
      ? say.common.starVoyage
      : sailing
        ? say.hud.sailing
        : canDeliver
          ? say.hud.ready
          : active
            ? say.hud.active
            : done
              ? say.common.freeVoyage
              : say.hud.letter
    const action = watch
      ? signal
        ? 'horn'
        : 'stars'
      : sailing
        ? 'stop'
        : canDeliver
          ? 'deliver'
          : active
            ? 'go'
            : done
              ? 'journal'
              : 'course'
    const text = watch
      ? signal
        ? say.common.horn
        : say.hud.stars
      : sailing
        ? say.hud.stop
        : canDeliver
          ? say.common.deliver
          : active
            ? say.common.autoSail
            : done
              ? say.hud.openNotebook
              : say.hud.followCompass
    const address = watch
      ? signal
        ? say.hud.sayHello
        : say.hud.passStar
      : detour
        ? done
          ? say.hud.notebookName
          : say.hud.nextLetter(k.name)
        : done
          ? say.common.neighbors
          : letter.to
    const title = detour ? d.name : done ? say.hud.done : k.name
    this.ticket.innerHTML = `<div class="rail"></div><div class="details">
     <button type="button" class="ticket-body" data-do="${watch ? 'stars' : done ? 'journal' : 'letter'}" aria-label="${watch ? say.hud.openStars : done ? say.hud.openNotebookLabel : say.hud.currentLetter}">
       <span class="ticket-stamp">${stamp(watch || (this.log.tailStar && done) ? 8 : done ? 7 : index)}${cancellation(say.office, watch ? '22:00' : this.log.tailStar ? 'NO. 09' : 'NO. ' + pad(Math.min(index + 1, 8)))}</span>
       <span class="ticket-text">
         <span class="post-label">${label} <b>${pad(watch ? s.stars + 1 : Math.min(index + 1, 8))} <i>/ ${watch ? '07' : '08'}</i></b></span>
         <strong>${title}</strong>
         <span class="address">${address} ${icon('ChevronRight', 14)}</span>
       </span>
     </button>
     <div class="ticket-act"><span>${icon(watch ? 'Star' : sailing ? 'Navigation' : done ? 'Stamp' : 'MapPin', 16)}<span id="distance"></span></span>
     <button type="button" class="button ${(sailing || active) && !watch ? 'quiet-pilot' : 'primary'}" data-do="${action}">${icon(watch ? (signal ? 'Bell' : 'Star') : sailing ? 'Pause' : canDeliver ? 'MailOpen' : active ? 'Navigation' : done ? 'BookOpen' : 'Compass', 16)}${text}</button></div>
   </div>`
    const instructions =
      '<button data-do="help" class="control-keys"><span class="arrow-keys"><kbd>↑</kbd><kbd>←</kbd><kbd>↓</kbd><kbd>→</kbd></span><span class="desktop-only">' +
      say.hud.keys +
      ' <kbd>Space</kbd> ' +
      say.hud.halt +
      '</span><span class="touch-only">' +
      say.hud.touch +
      '</span></button><i></i><button data-do="horn">' +
      icon('Bell', 16) +
      '<kbd>H</kbd> ' +
      say.hud.horn +
      '</button>'
    const bubble = pickBottle
      ? (['collect', say.hud.collect, 'MailOpen'] as const)
      : atRecipient && !sailing
        ? (['deliver', letter.title, 'MailOpen'] as const)
        : docked && !sailing && !active
          ? (['visit', say.hud.visit(docked.name), 'Anchor'] as const)
          : null
    this.bottom.innerHTML = bubble
      ? '<button type="button" class="action-bubble" data-do="' +
        bubble[0] +
        '">' +
        icon(bubble[2], 19) +
        bubble[1] +
        ' <kbd>E</kbd></button>'
      : !s.sailing
        ? '<div class="controls-guide">' + instructions + '</div>'
        : ''
  }
  update(t: number) {
    if (this.dom.hidden) return
    const { boat: b, data: s, done } = this.log
    const k = nextPort(s.chapter)
    const d = this.log.destination
    const id = d?.port ?? null
    const signature = [
      s.chapter,
      s.stars,
      this.log.callStar,
      s.sailing,
      b.docked?.id,
      b.target ? 'on' : 'off',
      id,
      d?.name,
      this.log.nearbyBottle,
      s.found.length,
    ].join(',')
    if (signature !== this.signature) {
      this.signature = signature
      this.makeTicket()
    }
    const docked = b.docked?.id === k.id && !done && !b.target
    if (docked) {
      this.marker(k.dock, 'deliver', say.common.deliver)
    } else if (id !== null && this.log.mark?.kind === 'port') {
      const island = ISLANDS[id]
      this.marker(island.dock, b.target ? 'stop' : s.sailing ? 'map' : 'course', island.name)
    } else {
      this.pin.hidden = true
      this.course.hidden = true
    }
    if (d && (this.log.mark?.kind === 'field' || this.log.mark?.kind === 'point')) {
      const v = this.view.project(d.position)
      this.nudge.style.transform = 'translate(' + v.x + 'px,' + v.y + 'px)'
      this.nudge.hidden = !!v.clipped
    } else this.nudge.hidden = true
    const guide = this.log.compass
    const nearWhales = nurseries.some((n) => dist(n, b) < 32)
    this.greeting.hidden =
      (this.log.onWatch && !this.log.callStar) || !s.sailing || !nearWhales || !!b.docked
    this.advice.hidden =
      this.log.callStar || !s.sailing || !d || !!b.target || docked || this.log.nearbyBottle !== -1
    if (!this.advice.hidden) {
      const a = guide.correction
      const near = guide.brakeHint(b.speed, this.log.mark?.kind)
      const turn = guide.turnHint
      const delta = near
        ? say.hud.slow
        : !turn
          ? say.hud.straight
          : turn > 0
            ? say.hud.left
            : say.hud.right
      const arrow = !turn ? '↑' : turn > 0 ? '←' : '→'
      this.advice.querySelector<HTMLElement>('.wheel')!.style.transform =
        'rotate(' + (-a - 0.785) + 'rad)'
      // The first ticket button removes the guide. Until the first delivery, keep the
      // gesture beside the advice, because a touch screen has no key to show.
      const gesture = s.chapter ? '' : near ? say.hud.tapStop : say.hud.touch
      const spoken = gesture && matchMedia('(pointer: coarse)').matches ? ' · ' + gesture : ''
      this.advice.setAttribute('aria-label', delta + spoken + say.hud.help)
      const text = delta + gesture
      if (this.prompt.dataset.text !== text) {
        this.prompt.dataset.text = text
        this.prompt.innerHTML =
          delta +
          ' <kbd>' +
          (near ? 'Space' : arrow) +
          '</kbd>' +
          (gesture && '<span class="touch-only">' + gesture + '</span>')
      }
    }
    const hour = timeText(this.log.hours)
    if (this.hour !== hour || this.day !== this.log.air) {
      this.hour = hour
      this.day = this.log.air
      this.clock.innerHTML =
        icon(
          this.log.air === 'rain'
            ? 'CloudRain'
            : this.log.air === 'snow'
              ? 'Snowflake'
              : this.log.hours < 6 || this.log.hours > 18.7
                ? 'Moon'
                : 'Sun',
          21,
          2.47,
        ) +
        '<span>' +
        hour +
        '</span>'
    }
    if (t - this.lastFrame > 0.08 || t < this.lastFrame) {
      this.lastFrame = t
      this.navigation()
      const weather = this.log.sea
      const speed = weather.wind.toFixed(1)
      const desc = weather.bearing + ' ' + speed + ' m/s'
      if (this.breeze.dataset.desc !== desc) {
        this.breeze.dataset.desc = desc
        this.airReadout.innerHTML = weather.bearing + ' ' + speed + ' <small>m/s</small>'
        this.breeze.title =
          desc + ' · ' + breezeName(weather.waves) + ' · ' + say.hud.swell(weather.swell.toFixed(1))
        this.breeze.setAttribute('aria-label', this.breeze.title + say.hud.openWeather)
      }
      this.vane.style.transform =
        'rotate(' + (Math.PI - weather.direction + this.cam.azimuth - 0.785) + 'rad)'
      this.ticket.querySelector('#distance')!.textContent =
        docked && this.log.deliveryCourse ? say.hud.arrived : d ? distanceText(guide.distance) : '8 / 8'
      this.readout.innerHTML = Math.abs(b.speed * 1.94).toFixed(1) + ' <small>kn</small>'
      // Keep the same element from pointerdown through pointerup, even while sailing.
      for (const [i, bottle] of BOTTLES.entries()) {
        const btn = this.flasks[i]
        if (s.found.includes(i) || dist(b, bottle) > 42) {
          btn.hidden = true
          continue
        }
        const q = this.view.project(bottle, 0.86)
        btn.hidden =
          !!q.clipped || q.x < -40 || q.x > innerWidth + 40 || q.y < -40 || q.y > innerHeight + 40
        if (btn.hidden) continue
        btn.dataset.do = this.log.nearbyBottle === i ? 'collect' : 'bottle-' + i
        btn.style.left = q.x + 'px'
        btn.style.top = q.y + 'px'
      }
    }
  }
}
