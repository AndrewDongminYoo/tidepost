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
      this.hud.toast(info.name + '까지 자동 항해합니다')
    } else if (mark.kind !== 'point' || this.clock - this.lastHint > 6) {
      this.hud.toast(info.name + ' 방향으로 나침반을 맞췄어요')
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
      msg = d.name + ' 부두에 도착했습니다'
    } else if (mark.kind === 'bottle' && l.nearbyBottle === mark.id) {
      if (b.arrived) {
        this.action('collect')
        return
      }
      if (!b.target) this.hud.toast('유리병을 발견했어요. E 키로 주워 보세요.')
      else return
    } else if (mark.kind === 'field' && !b.target && dist(b, d.position) < 4.86) {
      msg =
        d.name +
        ' 관찰지에 도착했어요. ' +
        (mark.id === 1 ? '뱃고동을 울려 보세요.' : '카메라를 열어 보세요.')
    } else if (mark.kind === 'point' && !b.target && dist(b, d.position) < 1.65)
      msg = '표시한 바다에 도착했습니다'
    else return
    if (msg) this.hud.toast(msg)
    l.data.mark = null
    l.save()
  }
  private reload() {
    const url = new URL(location.href)
    url.searchParams.delete('mode')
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
        info(l.callStar ? '뱃고동을 울려 보세요.' : '불빛을 향해 방향키나 드래그로 배를 몰아 보세요.')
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
        d.fileMessage = '항해 기록은 선택한 기기에만 저장됩니다.'
        this.open('transfer')
        break
      case 'backup':
        storeVoyage(l)
        if (d.current === 'transfer') {
          d.fileMessage = '항해 기록 다운로드를 시작했습니다.'
          d.refresh()
        } else if (d.current === 'incoming') {
          const note = document.querySelector('dialog [role=status]')
          if (note) note.textContent = '현재 항해 기록 다운로드를 시작했습니다.'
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
          info(
            saved
              ? '항해 기록을 불러왔어요.'
              : '이 기기의 저장 공간이 부족해 이번 항해에서만 기록을 볼 수 있어요.',
          )
        }
        break
      case 'seat':
        if (l.done && d.current === 'ending' && i >= 0 && i <= guestCount) {
          const turn = (document.activeElement as HTMLElement)?.getAttribute('aria-label')
          d.seat = i === guestCount ? -1 : i
          d.refresh()
          if (turn === '다음 이야기' || turn === '이전 이야기')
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
            ? '우편 수첩에서 항해를 이어 갈 수 있어요.'
            : l.done
              ? '나침반 표시를 지웠습니다'
              : '다음 편지의 배달지를 가리킵니다',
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
        info('배를 멈췄습니다')
        break
      case 'noPath':
        this.close()
        info('조금 더 넓은 바다를 눌러 주세요')
        break
      case 'rim':
        info('물길이 여기서 끝나요. 지도로 돌아갈 길을 찾아보세요.')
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
          info('저장소를 사용할 수 없어 화면을 전환할 수 없어요.')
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
        else if (key === 'sound') info(s.sound ? '소리를 켰습니다' : '소리를 껐습니다')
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
          info('가까운 물속에서 소리가 들려요…')
        } else if (l.callStar && !l.chorus.responding) info('고래가 숨을 고르면 한 번 더 불러 주세요.')
        else if (!l.chorus.responding) info('뿌우우 —')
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
          this.hud.toast('고래의 노래가 일곱 번째 별을 밝혔어요.')
        } else if (!this.pause) this.hud.toast('고래가 노래로 답했어요')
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
