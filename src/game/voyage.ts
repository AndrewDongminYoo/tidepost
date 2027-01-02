import { keepLang, lang, say } from '../text'
import { LIGHTS, starGoal } from './constellation'
import { importVoyage, storeVoyage, applyVoyage } from '../ui/transfer'
import { guestCount, inscription } from '../ui/supper'
import { markInfo, portMark, type Mark } from './compass'
import { dist } from './math'
import { FIELD } from './field'
import { clearPictures } from '../ui/observations'
import { ISLANDS } from './chart'
import { BOTTLES, nextPort } from './mail'
import { Controls } from './input'
import { Effects } from '../view/effects'
import { Studio } from '../ui/studio'
import { Log, STORAGE_KEY, type Mode, type DayMode, type Save } from './log'
import { Sounds } from './sound'
import type { Rig, SceneView } from '../view/camera'
import { HUD } from '../ui/hud'
import { Dialogs, type Panel } from '../ui/dialogs'

export class Voyage {
  readonly hud: HUD
  readonly controls: Controls
  readonly dialogs: Dialogs
  readonly audio: Sounds
  readonly studio: Studio
  readonly effects: Effects
  clock = 0
  private prior = 0
  private savedAt = 0
  private pause = false
  private lastDraw = 0
  private celebrate = false
  private waitingForStar = false
  private revealAt = Infinity
  private lastHint = -100
  private soundReady = false
  private fresh = false
  staticMode = false

  constructor(
    readonly log: Log,
    readonly view: SceneView,
    readonly cam: Rig,
  ) {
    this.effects = new Effects(view, cam)
    this.hud = new HUD(log, view, cam)
    this.controls = new Controls(log, cam, view, this.action)
    this.dialogs = new Dialogs(log, cam, this.action)
    this.audio = new Sounds(log)
    this.studio = new Studio(
      log,
      view,
      cam,
      () => this.draw(0, true),
      () => [log.data.reduced ? 0 : this.clock, this.effects.soundAt],
      () => {
        this.close()
        this.hud.show(true)
      },
    )
    document.body.classList.toggle('still', log.data.reduced)
    const unlock = () => {
      if (!this.soundReady) {
        this.audio.begin()
        this.soundReady = true
      }
    }
    window.addEventListener('pointerdown', unlock, { once: true })
    window.addEventListener('keydown', unlock, { once: true, capture: true })
    window.addEventListener('resize', () => this.resize())
    window.addEventListener('pagehide', () => {
      if (!this.fresh) log.save()
    })
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.prior = 0
        this.controls.clear()
        if (!this.fresh) log.save()
      }
      if (this.soundReady) this.audio.suspend(document.hidden)
    })
    document.addEventListener('click', (e) => {
      const target = (e.target as Element).closest<HTMLButtonElement>('[data-do]')
      if (!target || target.disabled || target.closest('[hidden]')) return
      this.action(target.dataset.do!)
    })
  }
  resumeView() {
    this.controls.clear()
    this.prior = 0
    this.draw(0)
  }
  private resize() {
    this.view.resize()
    this.effects.resize()
    if (this.staticMode) this.draw(0)
  }
  private open(panel: Panel) {
    if (panel !== 'stars') this.leaveAfterglow()
    this.pause = true
    this.controls.clear()
    this.controls.enabled = false
    this.dialogs.open(panel)
  }
  private leaveAfterglow() {
    this.log.afterglow = false
    this.revealAt = Infinity
  }
  private close() {
    this.leaveAfterglow()
    if (this.dialogs.current) this.dialogs.close()
    this.pause = false
    this.controls.enabled = true
    if (this.celebrate) {
      this.celebrate = false
      this.effects.cheer()
    }
  }
  private guide(mark: Mark | null, automatic = false) {
    const l = this.log,
      b = l.boat
    if (!mark) {
      this.open('map')
      return
    }
    if (mark.kind === 'star') {
      if (!l.done || l.tailStar || mark.id !== l.data.stars) return
      automatic = false
    } else this.waitingForStar = false
    const info = markInfo(mark)
    if (mark.kind === 'port' && b.docked?.id === mark.id) {
      if (l.letter?.island === mark.id) this.action('deliver')
      else this.open('visit')
      return
    }
    if (mark.kind === 'bottle' && l.nearbyBottle === mark.id) {
      this.action('collect')
      return
    }
    b.cancel()
    l.data.mark = mark
    this.close()
    l.data.sailing = true
    if (automatic) {
      if (!b.sail(info.position, info.port, mark.kind === 'port' ? '' : info.name)) {
        this.action('noPath')
        return
      }
      this.hud.toast(say.voyage.autoSail(info.name))
    } else if (mark.kind !== 'point' || this.clock - this.lastHint > 6) {
      this.hud.toast(say.voyage.compassSet(info.name))
      this.lastHint = this.clock
    }
    l.save()
  }
  private checkArrival() {
    const { log: l } = this
    const b = l.boat,
      d = l.destination,
      mark = l.mark
    if (!d || !mark) return
    if (mark.kind === 'star') {
      if (l.lightStar()) this.hud.toast(LIGHTS[mark.id].note)
      return
    }
    let msg = ''
    if (mark.kind === 'port' && b.docked?.id === mark.id) {
      if (b.target) return
      if (!b.arrived && !l.data.mark) return
      msg = say.voyage.arrived(d.name)
    } else if (mark.kind === 'bottle' && l.nearbyBottle === mark.id) {
      if (b.arrived) {
        this.action('collect')
        return
      }
      if (!b.target) this.hud.toast(say.voyage.foundBottle)
      else return
    } else if (mark.kind === 'field' && !b.target && dist(b, d.position) < 4.86) {
      msg =
        say.voyage.arrivedField(d.name) + (mark.id === 1 ? say.voyage.tryHorn : say.voyage.openCamera)
    } else if (mark.kind === 'point' && !b.target && dist(b, d.position) < 1.65)
      msg = say.voyage.arrivedPoint
    else return
    if (msg) this.hud.toast(msg)
    l.data.mark = null
    l.save()
  }
  // The saved setting replaces the one in the address. The other one stays.
  private reload(changed: 'lang' | 'mode' = 'mode') {
    const url = new URL(location.href)
    url.searchParams.delete(changed)
    url.searchParams.delete('static')
    location.replace(url.href)
  }
  action = (cmd: string) => {
    if (this.view.unavailable) return
    if (this.cam.photo) {
      void this.studio.action(cmd)
      return
    }
    const [key, value] = cmd.split('-'),
      i = Number(value)
    const { log: l, cam, hud, dialogs: d } = this
    const { boat: b, data: s, letter } = l
    const k = nextPort(s.chapter)
    const info = (msg: string) => hud.toast(msg)
    switch (key) {
      case 'escape':
      case 'close':
        if (d.current === 'album') this.action('tab-field')
        else if (d.current === 'archive' || d.current === 'field' || d.current === 'travel')
          this.open('journal')
        else if (d.current) this.close()
        else if (b.target) this.action('stop')
        else if (s.mark && !l.deliveryCourse) this.action('unmark')
        else this.open('options')
        break
      case 'album':
        if (s.seen.length) this.open('album')
        break
      case 'stars':
        if (l.done) this.open('stars')
        break
      case 'followStars':
        if (l.done && !l.tailStar) this.guide(starGoal(s.stars))
        break
      case 'starPhoto':
        if (l.tailStar) {
          this.action('photo')
          l.afterglow = true
          this.studio.underStars()
        }
        break
      case 'starHint':
        info(l.callStar ? say.voyage.tryHorn : say.voyage.steerToLight)
        break
      case 'travel':
        this.open('travel')
        break
      case 'ink':
        if (d.current === 'travel') {
          d.darkSea = value === 'night'
          d.refresh()
        }
        break
      case 'printChart':
        d.print()
        break
      case 'transfer':
        d.fileMessage = say.voyage.filesStayHere
        this.open('transfer')
        break
      case 'backup':
        storeVoyage(l)
        if (d.current === 'transfer') {
          d.fileMessage = say.voyage.backupStarted
          d.refresh()
        } else if (d.current === 'incoming') {
          const note = document.querySelector('dialog [role=status]')
          if (note) note.textContent = say.voyage.currentBackupStarted
        }
        break
      case 'restore':
        importVoyage(
          (a) => {
            if (d.current !== 'transfer') return
            d.incoming = a
            this.open('incoming')
          },
          (msg) => {
            if (d.current === 'transfer') {
              d.fileMessage = msg
              d.refresh()
            }
          },
        )
        break
      case 'loadVoyage':
        if (d.current === 'incoming' && d.incoming) {
          this.waitingForStar = false
          const saved = applyVoyage(l, d.incoming)
          d.incoming = null
          this.cam.reset()
          this.close()
          this.draw(3)
          info(saved ? say.voyage.loaded : say.voyage.loadedUnsaved)
        }
        break
      case 'seat':
        if (l.done && d.current === 'ending' && i >= 0 && i <= guestCount) {
          const turn = (document.activeElement as HTMLElement)?.getAttribute('aria-label')
          d.seat = i === guestCount ? -1 : i
          d.refresh()
          if (turn === say.supper.next || turn === say.supper.previous)
            document
              .querySelector<HTMLElement>('.turn-page [aria-label="' + turn + '"]')
              ?.focus({ preventScroll: true })
        }
        break
      case 'souvenir': {
        if (d.current !== 'ending' || !l.done) break
        const photo = document.querySelector<HTMLImageElement>('.supper-photo img')!
        const line = inscription(d.seat)
        if (!photo.complete || !photo.naturalWidth) {
          void photo
            .decode()
            .then(() => {
              if (this.dialogs.current === 'ending') this.action('souvenir')
            })
            .catch(() => this.close())
          break
        }
        this.action('photo')
        this.studio.remember(photo, line)
        break
      }
      case 'photo':
        this.close()
        this.pause = true
        this.controls.clear()
        this.controls.enabled = false
        hud.show(false)
        this.studio.enter()
        break
      case 'go':
        this.guide(l.mark, true)
        break
      case 'course':
        this.guide(l.letter ? portMark(k.id) : null)
        break
      case 'guide':
        this.guide(l.mark)
        break
      case 'unmark': {
        const leavingStars = l.onWatch
        this.waitingForStar = false
        b.cancel()
        s.mark = null
        l.save()
        this.close()
        info(
          leavingStars
            ? say.voyage.starsPaused
            : l.done
              ? say.voyage.markCleared
              : say.voyage.compassToLetter,
        )
        break
      }
      case 'port':
      case 'pilot':
        if (ISLANDS[i]) this.guide(portMark(i), key === 'pilot')
        break
      case 'bottle':
        if (BOTTLES[i]) this.guide({ kind: 'bottle', id: i })
        break
      case 'collect':
        if (l.nearbyBottle !== -1) {
          d.bottle = l.nearbyBottle
          b.cancel()
          b.speed = 0
          if (l.takeBottle(d.bottle)) this.open('collect')
        }
        break
      case 'read':
        if (s.found.includes(i)) {
          d.bottle = i
          this.open('collect')
        }
        break
      case 'stop':
        b.cancel()
        b.speed = 0
        this.close()
        info(say.voyage.stopped)
        break
      case 'noPath':
        this.close()
        info(say.voyage.tooTight)
        break
      case 'rim':
        info(say.voyage.blocked)
        break
      case 'interact':
        if (l.nearbyBottle !== -1) this.action('collect')
        else if (b.docked) {
          if (b.docked.id === letter?.island) this.action('deliver')
          else this.open('visit')
        } else if (b.target) this.action('stop')
        else this.action('guide')
        break
      case 'deliver':
        if (!l.done && b.docked?.id === k.id) {
          b.cancel()
          b.speed = 0
          b.turn = 0
          this.open('welcome')
        } else if (!l.done) this.action('course')
        break
      case 'confirm':
        if (d.current === 'welcome' && l.deliver(i)) {
          this.celebrate = true
          if (l.done) {
            s.time = 'night'
            l.save()
          }
          this.open('delivered')
        }
        break
      case 'letter':
        if (!l.done) this.open('letter')
        else this.open('journal')
        break
      case 'field':
        if (FIELD[i]) {
          d.specimen = i
          this.open('field')
        }
        break
      case 'spot':
        if (FIELD[i]) this.guide({ kind: 'field', id: i })
        break
      case 'archive':
        if (i < s.chapter && i >= 0) {
          d.archive = i
          this.open('archive')
        }
        break
      case 'tab':
        if (['stamps', 'mail', 'bottles', 'field'].includes(value)) {
          d.tab = value as typeof d.tab
          this.open('journal')
        }
        break
      case 'select':
        if (d.current === 'map' && ISLANDS[i]) {
          d.selection = i
          d.refresh()
        }
        break
      case 'map':
      case 'options':
      case 'journal':
      case 'help':
      case 'visit':
      case 'about':
      case 'credits':
      case 'ending':
      case 'restart':
        if (key === 'visit' && !b.docked) break
        if (key === 'ending' && !l.done) break
        this.open(key)
        break
      case 'time':
        if (!value) this.open('time')
        else {
          s.time = value as DayMode
          l.save()
          d.refresh()
        }
        break
      case 'wind':
        s.wind = value as Save['wind']
        l.save()
        d.refresh()
        break
      case 'air':
        s.air = value as Save['air']
        l.save()
        d.refresh()
        break
      case 'mode':
        if (value === s.mode && !(value === 'full' && this.cam.light)) return
        s.mode = value as Mode
        l.save()
        if (l.saved) this.reload()
        else {
          this.close()
          info(say.voyage.noModeChange)
        }
        break
      case 'lang':
        if (value === lang) return
        l.save()
        if (l.saved && keepLang(value)) this.reload('lang')
        else {
          this.close()
          info(say.voyage.noModeChange)
        }
        break
      case 'sound':
      case 'music':
      case 'reduced':
        s[key] = !s[key]
        if (key === 'music' && s.music) s.sound = true
        this.audio.suspend(false)
        hud.showSound()
        document.body.classList.toggle('still', s.reduced)
        if (d.current) d.refresh()
        else if (key === 'sound') info(s.sound ? say.voyage.soundOn : say.voyage.soundOff)
        l.save()
        break
      case 'horn':
        this.close()
        this.effects.ring()
        this.audio.horn()
        if (l.callStar) {
          b.cancel()
          b.speed = 0
          b.turn = 0
        }
        if (l.chorus.call(this.clock, b)) {
          this.waitingForStar = l.callStar
          info(say.voyage.underwater)
        } else if (l.callStar && !l.chorus.responding) info(say.voyage.callAgain)
        else if (!l.chorus.responding) info(say.voyage.horn)
        break
      case 'erase':
        if (d.current === 'restart') {
          try {
            localStorage.removeItem(STORAGE_KEY)
          } catch {}
          clearPictures()
          this.fresh = true
          this.reload()
        }
        break
      case 'zoomIn':
        cam.magnify(1.23)
        break
      case 'zoomOut':
        cam.magnify(1 / 1.23)
        break
      case 'resetCam':
        cam.reset()
        break
    }
  }
  private draw(dt: number, shutter = false) {
    const { cam, log } = this
    cam.update(log, dt, innerWidth, innerHeight)
    this.view.draw(log, cam, log.data.reduced ? 0 : this.clock, shutter)
    this.effects.update(log, log.data.reduced ? 0 : this.clock)
    if (cam.photo && !this.studio.editing) this.studio.find()
    log.compass.sight(log.boat, log.destination?.position ?? null, this.clock)
    this.hud.update(this.clock)
  }
  frame = (ms: number) => {
    const dt = this.prior ? Math.min(0.143, Math.max(0, (ms - this.prior) / 1000)) : 1 / 60
    this.prior = ms
    const { log: l } = this
    if (!this.staticMode)
      this.view.observe?.(ms, !document.hidden && !this.pause && !this.view.unavailable)
    if (!document.hidden && !this.view.unavailable) {
      const b = l.boat
      if (!this.pause) {
        const input = this.controls.read()
        if (input.thrust || input.turn || input.brake) l.data.sailing = true
        if (l.data.sailing) l.data.seconds += dt
        l.step(dt, input)
        if (b.arrived || l.data.mark) this.checkArrival()
        if (this.clock - this.savedAt > 3 && l.data.sailing) {
          this.savedAt = this.clock
          l.save()
        }
      }
      this.clock += dt
      if (l.chorus.listen(this.clock, b)) {
        this.audio.answer()
        if (this.waitingForStar && l.lightStar(true)) {
          if (!this.pause) {
            l.afterglow = true
            this.revealAt = this.clock + (l.data.reduced ? 1.8 : 4.6)
          }
          this.hud.toast(say.voyage.lastStar)
        } else if (!this.pause) this.hud.toast(say.voyage.answer)
        this.waitingForStar = false
      }
      if (this.clock >= this.revealAt) {
        this.revealAt = Infinity
        if (!this.pause) this.open('stars')
      }
      // A modal obscures the sea and pauses navigation. Keep a live preview of weather
      // changes, but avoid spending a frame on every screen refresh behind the paper.
      const idle = this.dialogs.current !== null && ms - this.lastDraw < 125
      if (!this.studio.editing && !idle) {
        this.draw(dt)
        this.lastDraw = ms
      }
      this.audio.update(dt, Math.abs(b.speed), this.pause, l.sea.waves)
    }
    if (!this.staticMode) requestAnimationFrame(this.frame)
  }
}
