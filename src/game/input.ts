import { type Helm } from './boat'
import { clamp, dist } from './math'
import { RIM, ISLANDS } from './chart'
import { pushFree, safe } from './navigation'
import type { Rig, Pixel, SceneView } from '../view/camera'
import type { Log } from './log'

type Hand = { from: Pixel; now: Pixel; type: 'steer' | 'camera' | 'pan'; touch: boolean; moved: boolean }
export class Controls {
  private keys = new Set<string>()
  private hands = new Map<number, Hand>()
  private pinch = 0
  private stick: HTMLElement
  enabled = true
  constructor(
    public log: Log,
    public cam: Rig,
    public view: SceneView,
    private action: (s: string) => void,
  ) {
    const el = view.el.parentElement!
    this.stick = document.querySelector('#joystick')!
    const point = (e: PointerEvent) => ({ x: e.clientX, y: e.clientY })
    window.addEventListener('keydown', (e) => {
      if (view.unavailable || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return
      if (e.code === 'Escape') {
        e.preventDefault()
        if (!e.repeat) this.action('escape')
        return
      }
      if (
        !this.enabled ||
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      )
        return
      if (
        e.target instanceof HTMLButtonElement &&
        (e.code === 'Enter' ||
          (e.code === 'Space' && !this.keys.size && Math.abs(log.boat.speed) < 0.1 && !log.boat.target))
      )
        return
      if (
        ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowRight', 'ArrowLeft'].includes(
          e.code,
        ) &&
        document.activeElement instanceof HTMLButtonElement
      )
        document.activeElement.blur()
      const quick: Record<string, string> = {
        KeyM: 'map',
        KeyP: 'photo',
        KeyJ: 'journal',
        KeyV: 'sound',
        KeyH: 'horn',
        KeyE: 'interact',
        Equal: 'zoomIn',
        Minus: 'zoomOut',
        Digit0: 'resetCam',
        Slash: 'help',
        Enter: 'interact',
      }
      if (quick[e.code] && !e.repeat) {
        this.action(quick[e.code])
        e.preventDefault()
        return
      }
      if (
        [
          'KeyW',
          'KeyS',
          'KeyA',
          'KeyD',
          'Space',
          'ArrowUp',
          'ArrowDown',
          'ArrowRight',
          'ArrowLeft',
        ].includes(e.code)
      ) {
        this.keys.add(e.code)
        e.preventDefault()
      }
    })
    window.addEventListener('keyup', (e) => this.keys.delete(e.code))
    window.addEventListener('blur', () => this.clear())
    window.addEventListener('pointerdown', (e) => {
      if (e.target === view.el) {
        const b = document.activeElement
        if (b instanceof HTMLButtonElement) b.blur()
      }
    })
    el.addEventListener('contextmenu', (e) => e.preventDefault())
    el.addEventListener('pointerdown', (e) => {
      if (view.unavailable || (!this.enabled && !cam.photo)) return
      el.setPointerCapture(e.pointerId)
      const type = cam.photo
        ? e.button === 2 || cam.light || e.pointerType === 'touch'
          ? 'pan'
          : 'camera'
        : e.button === 2 || e.button === 1
          ? 'camera'
          : 'steer'
      this.hands.set(e.pointerId, {
        type,
        from: point(e),
        now: point(e),
        touch: e.pointerType !== 'mouse',
        moved: false,
      })
      if (this.hands.size > 1) {
        for (const h of this.hands.values()) {
          h.moved = true
          h.type = 'camera'
        }
        this.stick.hidden = true
        this.pinch = this.pinchSize()
      }
    })
    el.addEventListener('pointermove', (e) => {
      const hand = this.hands.get(e.pointerId)
      if (!hand) return
      const p = point(e)
      const dx = p.x - hand.now.x,
        dy = p.y - hand.now.y
      hand.now = p
      if (this.hands.size > 1) {
        const size = this.pinchSize()
        if (size > 10 && this.pinch > 10) cam.magnify(size / this.pinch)
        this.pinch = size
        if (!cam.light) cam.turn(dx * 0.5, dy * 0.5)
        return
      }
      const sx = p.x - hand.from.x,
        sy = p.y - hand.from.y,
        d = Math.hypot(sx, sy)
      if (d < 6 && !hand.moved) return
      hand.moved = true
      if (hand.type === 'steer') {
        this.stick.hidden = false
        this.stick.style.left = hand.from.x + 'px'
        this.stick.style.top = hand.from.y + 'px'
        const k = Math.min(1, 35 / Math.max(1, d))
        this.stick.querySelector('span')!.style.transform =
          'translate(' + sx * k + 'px,' + sy * k + 'px)'
      } else if (hand.type === 'pan') {
        const s = cam.scale,
          a = cam.azimuth
        cam.shiftX = clamp(cam.shiftX - (dx * Math.cos(a) + dy * Math.sin(a) * 1.5) / s, -14, 14)
        cam.shiftZ = clamp(cam.shiftZ - (-dx * Math.sin(a) + dy * Math.cos(a) * 1.5) / s, -14, 14)
      } else cam.turn(dx, dy)
    })
    el.addEventListener('pointerup', (e) => {
      const hand = this.hands.get(e.pointerId)
      if (!hand) return
      this.hands.delete(e.pointerId)
      if (this.hands.size === 1) {
        // Release a pinch without sending the boat towards the remaining finger.
        for (const hand of this.hands.values()) {
          hand.from = hand.now
          hand.type = cam.photo && (hand.touch || cam.light) ? 'pan' : 'camera'
        }
      }
      this.stick.hidden = true
      if (hand.moved || e.button !== 0 || cam.photo || !this.enabled) return
      const pt = point(e)
      const p = this.view.pick(pt)
      if (!p) return
      if (dist(p, log.boat) < 1.685) {
        this.action('stop')
        return
      }
      if (log.onWatch) {
        this.action(log.callStar ? 'horn' : 'starHint')
        return
      }
      for (const k of ISLANDS) {
        if (dist(p, k) < k.radius * 1.09 || dist(p, k.dock) < 2.431) {
          if (log.boat.docked?.id === k.id) this.action('interact')
          else this.action('port-' + k.id)
          return
        }
      }
      if (Math.hypot(p.x, p.z) > RIM) {
        this.action('rim')
        return
      }
      const pos = pushFree(p, 0.18)
      if (!safe(pos)) this.action('noPath')
      else {
        log.data.mark = { kind: 'point', pos }
        this.action('guide')
      }
    })
    for (const ev of ['pointercancel', 'lostpointercapture']) {
      el.addEventListener(ev, (e) => {
        this.hands.delete((e as PointerEvent).pointerId)
        this.stick.hidden = true
      })
    }
    el.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault()
        if (this.enabled || cam.photo) cam.magnify(Math.exp(-clamp(e.deltaY, -200, 200) * 0.00156))
      },
      { passive: false },
    )
  }
  private pinchSize() {
    const [a, b] = this.hands.values()
    return Math.hypot(a.now.x - b.now.x, a.now.y - b.now.y)
  }
  clear() {
    this.hands.clear()
    this.stick.hidden = true
    this.keys.clear()
  }
  read(): Helm {
    const down = (...names: string[]) => Number(names.some((k) => this.keys.has(k)))
    const hand = [...this.hands.values()].find((h) => h.type === 'steer' && h.moved)
    if (hand && this.enabled) {
      const dx = hand.now.x - hand.from.x,
        dy = hand.now.y - hand.from.y,
        d = Math.hypot(dx, dy)
      return {
        heading: Math.atan2(dx, dy) + this.cam.azimuth,
        thrust: clamp((d - 5) / 40),
        turn: 0,
        brake: d < 6,
      }
    }
    return {
      thrust: down('KeyW', 'ArrowUp') - down('KeyS', 'ArrowDown'),
      turn: down('KeyA', 'ArrowLeft') - down('KeyD', 'ArrowRight'),
      brake: !!down('Space'),
    }
  }
}
