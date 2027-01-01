import { asset } from '../assets/public'
import { FIELD, specimens, visibleSubjects } from '../game/field'
import { contactPrint, loadPicture, storePicture } from './observations'
import { type Log } from '../game/log'
import { ISLANDS } from '../game/chart'
import { clamp, dist } from '../game/math'
import type { Rig, SceneView } from '../view/camera'
import { circle, icon, escapeHTML } from './icons'
import { stamp } from './stamps'
import { type PrintOptions, artwork, downloadCanvas, preloadPrint, printCard } from './print'
import './studio.css'

const styles = ['따뜻한 미색', '복숭아색', '파스텔 연두', '연보라색']
const papers = ['#fff3ca', '#f7bca9', '#aeddbb', '#c8b1e8']
const layouts = ['classic', 'instant', 'photo'] as const
export class Studio {
  private host = document.querySelector<HTMLElement>('#photoUI')!
  private snapshot = document.createElement('canvas')
  private canvas = document.createElement('canvas')
  private opts: PrintOptions = {
    cropX: 0.5,
    cropY: 0.21,
    magnification: 1,
    message: '너에게 이 바다를 보내.',
    sender: '',
    time: 10,
    stamp: -1,
    place: '등불섬',
    skin: 0,
    layout: 'classic',
  }
  private serial = 0
  private lastNames = ''
  private observed: number[] = []
  private alternatives = new Map<number, { previous: string; current: string; selected: boolean }>()
  private photoSaved = true
  private settings = { angle: 0, pitch: 0.58, zoom: 1 }
  private oldFocus: HTMLElement | null = null
  private draft: PrintOptions | null = null
  private ready = false
  private busy = false
  editing = false
  constructor(
    private log: Log,
    private view: SceneView,
    private cam: Rig,
    private capture: () => void,
    private now: () => [number, number],
    private close: () => void,
  ) {
    this.canvas.setAttribute('aria-label', '내가 만든 엽서 미리보기')
    let dragX = 0,
      dragY = 0
    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.opts.layout === 'photo') return
      dragX = e.clientX
      dragY = e.clientY
      this.canvas.setPointerCapture(e.pointerId)
    })
    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.canvas.hasPointerCapture(e.pointerId)) return
      const x = e.clientX,
        y = e.clientY
      this.opts.cropX = clamp(this.opts.cropX - ((x - dragX) * 2.2) / this.canvas.clientWidth)
      this.opts.cropY = clamp(this.opts.cropY - ((y - dragY) * 2.2) / this.canvas.clientHeight)
      dragX = x
      dragY = y
      void this.paint()
    })
    this.host.addEventListener('input', (e) => {
      const field = e.target
      if (field instanceof HTMLTextAreaElement) {
        this.opts.message = field.value
        this.host.querySelector('.counter')!.textContent = field.value.length + '/72'
        void this.paint()
      } else if (field instanceof HTMLInputElement && field.type === 'range') {
        this.opts.magnification = field.valueAsNumber
        void this.paint()
      } else if (field instanceof HTMLInputElement) {
        this.opts.sender = field.value
        void this.paint()
      }
    })
    window.addEventListener('keydown', (event) => {
      if (!this.cam.photo || this.editing || event.defaultPrevented) return
      if (event.code === 'Enter' || event.code === 'Space') {
        if (event.target instanceof HTMLButtonElement) return
        event.preventDefault()
        void this.snap()
      }
    })
  }
  enter() {
    this.oldFocus = document.activeElement as HTMLElement
    this.settings = {
      angle: this.cam.targetAzimuth,
      pitch: this.cam.targetPitch,
      zoom: this.cam.targetZoom,
    }
    this.cam.photo = true
    this.host.hidden = false
    const b = this.log.boat
    const nearest = [...ISLANDS].sort((a, k) => dist(a, b) - dist(k, b))[0]
    this.opts.place = dist(nearest, b) < nearest.radius + 29 ? nearest.name : '먼바다'
    this.opts.time = this.log.hours
    this.opts.layout = innerWidth < innerHeight ? 'instant' : 'classic'
    this.opts.magnification = 1
    this.opts.cropX = 0.5
    this.opts.cropY = innerWidth < innerHeight ? 0.5 : 0.21
    this.opts.stamp = this.log.tailStar ? 8 : this.log.data.chapter - 1
    if (this.opts.stamp < 0) this.opts.stamp = -1
    this.viewfinder()
    void preloadPrint()
  }
  underStars() {
    this.draft = { ...this.opts }
    this.opts = { ...this.opts, time: 22, stamp: 8, message: '네가 부르면 별 일곱 개가 물 위로 떠올라.' }
  }
  remember(photo: HTMLImageElement, line: { message: string; sender: string }) {
    this.draft = { ...this.opts }
    this.opts = {
      ...this.opts,
      ...line,
      layout: 'classic',
      time: 21,
      place: '등불섬',
      stamp: 7,
      cropX: 0.5,
      cropY: 0.5,
      magnification: 1,
    }
    this.observed = []
    this.alternatives.clear()
    this.snapshot.width = photo.naturalWidth
    this.snapshot.height = photo.naturalHeight
    this.snapshot.getContext('2d')!.drawImage(photo, 0, 0)
    this.editing = true
    this.editor()
    void this.paint()
  }
  private restoreDraft() {
    if (this.draft) {
      this.opts = this.draft
      this.draft = null
    }
  }
  leave() {
    this.restoreDraft()
    this.alternatives.clear()
    this.cam.photo = false
    this.cam.targetPitch = this.settings.pitch
    this.cam.targetZoom = this.settings.zoom
    this.cam.targetAzimuth = this.settings.angle
    this.cam.shiftX = this.cam.shiftZ = 0
    this.serial++
    this.host.hidden = true
    this.host.replaceChildren()
    this.editing = false
    this.oldFocus?.focus({ preventScroll: true })
    this.close()
  }
  private viewfinder() {
    this.editing = false
    this.lastNames = ''
    const touch = matchMedia('(pointer:coarse)').matches
    const hint = touch
      ? this.cam.light
        ? '밀어서 구도 이동 · 두 손가락으로 확대'
        : '한 손가락으로 구도 이동 · 두 손가락으로 회전과 확대'
      : (this.cam.light ? '밀어서 구도 이동' : '왼쪽 드래그로 회전 · 오른쪽 드래그로 구도 이동') +
        ' · 휠로 확대'
    this.host.innerHTML = `<div class="shutter-head">
     <span>${icon('Camera', 21)} 엽서 카메라</span>
     ${circle('escape', '돌아가기', 'X')}
    </div>
    <div class="subject-names" hidden></div>
    <div class="finder-frame" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <div class="shutter-commands"><span class="advice">${hint}</span>
    <div class="flex">${circle('zoomOut', '축소', 'Minus')}${circle('zoomIn', '확대', 'Plus')}
    <button class="shutter" aria-label="사진 찍기" data-do="snap"></button>
    ${circle('resetCam', '시점 초기화', 'RotateCcw')}${circle('grid', '안내선', 'ScanLine')}</div></div>`
  }
  find() {
    const [t, alarm] = this.now()
    const near = specimens(t, alarm, this.log.chorus)
    const project = (p: { x: number; z: number }, y: number) => this.view.project(p, y)
    const ids = visibleSubjects(near, this.cam, innerWidth, innerHeight, project)
    const names = ids.map((id) => FIELD[id].name).join(' · ')
    if (this.lastNames !== names) {
      const focus = this.host.querySelector<HTMLElement>('.subject-names')
      if (focus) {
        focus.hidden = !names
        focus.innerHTML = icon('ScanLine', 17) + '<span>' + names + '</span>'
        this.lastNames = names
      }
    }
    return { ids, near }
  }
  private async snap() {
    if (this.busy || this.editing) return
    this.busy = true
    try {
      const source = this.view.el
      const out = this.snapshot
      const c = out.getContext('2d')!
      this.capture()
      if (this.view.unavailable) return
      out.width = source.width
      out.height = source.height
      c.drawImage(source, 0, 0)
      for (const layer of document.querySelectorAll<HTMLCanvasElement>('#spray,#weather')) {
        if (!layer.hidden) c.drawImage(layer, 0, 0, out.width, out.height)
      }
      const { ids, near } = this.find()
      this.observed = []
      this.alternatives.clear()
      this.photoSaved = true
      for (const id of ids) {
        const candidates = near
          .filter((o) => o.id === id && dist(o, this.cam) <= 36)
          .map((o) => this.view.project(o, o.height))
          .filter((p) => !p.clipped)
        const fromCenter = (p: { x: number; y: number }) =>
          Math.hypot(p.x / innerWidth - 0.5, p.y / innerHeight - 0.5)
        const p = candidates.sort((a, b) => fromCenter(a) - fromCenter(b))[0]
        const closeup = [0.62, 1, 0.76, 0.664, 0.758, 0.645, 0.667, 1.05][id]
        const current = contactPrint(out, p, closeup)
        const previous = this.log.data.seen.includes(id) ? loadPicture(id) : null
        if (previous) {
          if (previous !== current) this.alternatives.set(id, { previous, current, selected: false })
        } else {
          if (!storePicture(id, current)) this.photoSaved = false
          if (!this.log.data.seen.includes(id)) this.log.data.seen.push(id)
          this.observed.push(id)
        }
      }
      if (this.observed.length) this.log.save()
      this.editing = true
      this.editor()
      await this.paint()
    } finally {
      this.busy = false
    }
  }
  private editor() {
    this.host.innerHTML = `<div class="studio-backdrop">
    <section class="editor" aria-label="엽서 편집" role="dialog" aria-modal="true">
     <div class="sheet-top"><h2>${icon('Pencil', 22)} 엽서 만들기</h2>
      <div class="spacer"></div>
      <button data-do="retake" class="retake">${icon('Camera', 17)} 다시 찍기</button>
      ${circle('escape', '편집 닫기', 'X', 'small', 18)}
     </div>
     <div class="workbench">
      <div class="proof"><div class="crop-controls"><span>드래그로 구도 이동</span>${icon('ZoomOut', 15)}<input type="range" min="1" max="2.2" step=".025" aria-label="사진 확대" value="${this.opts.magnification}">${icon('ZoomIn', 15)}</div></div>
      <div class="edit-form">
       ${this.observed.length ? '<div class="new-sighting">' + icon('Binoculars', 17) + ' 관찰 일지에 ' + this.observed.map((i) => FIELD[i].name).join(' · ') + ' 기록</div>' : ''}
       ${[...this.alternatives]
         .map(
           ([id, shot]) => `<button class="replace-shot" data-do="pickShot-${id}" aria-pressed="false">
         <img src="${shot.previous}" alt="수첩 사진">${icon('ArrowRight', 14)}<img src="${shot.current}" alt="새 사진"><span><b>${FIELD[id].name}</b><small>수첩 사진 바꾸기</small></span>
       </button>`,
         )
         .join('')}
       <div class="segments">${layouts.map((layout, i) => `<button data-do="layout-${i}" aria-pressed="${this.opts.layout === layout}">${['가로 엽서', '즉석 사진', '원본'][i]}</button>`).join('')}</div>
       <div class="decorations">
         <label class="write">보낼 말 <span class="counter">${this.opts.message.length}/72</span>
          <textarea rows="3" maxlength="72" placeholder="바다에서 쓴 한마디" spellcheck="false">${escapeHTML(this.opts.message)}</textarea>
         </label>
         <label class="write">보낸 이<input maxlength="18" placeholder="이름 또는 별명" value="${escapeHTML(this.opts.sender)}"></label>
         <fieldset class="inks"><legend>종이 색</legend>
         ${papers.map((color, i) => `<button aria-pressed="${this.opts.skin === i}" data-do="paper-${i}" aria-label="${styles[i]}" style="background:${color}">${icon('Check', 16)}</button>`).join('')}
         </fieldset>
         <fieldset class="labels"><legend>우표 <span>${this.log.tailStar ? '9/9' : this.log.data.chapter + '/8'}</span></legend>
          <div><button data-do="seal" aria-label="파도우체국 소인" aria-pressed="${this.opts.stamp === -1}"><img alt="" src="${asset('seal.svg')}"></button>
          ${Array.from({ length: this.log.data.chapter + Number(this.log.tailStar) }, (_, i) => `<button data-do="stamp-${i}" aria-pressed="${i === this.opts.stamp}">${stamp(i)}</button>`).join('')}</div>
          ${!this.log.data.chapter ? '<p>편지를 전하면 섬의 그림 우표를 쓸 수 있어요.</p>' : ''}
         </fieldset>
       </div>
       <div class="spacer"></div>
       <button class="button primary save-print" data-do="download" disabled>${icon('Download', 19)} PNG 저장</button>
       <div class="save-hint" role="status">${this.photoSaved ? '이 기기에만 저장됩니다.' : '저장 공간이 부족해 이번 항해에서만 사진을 볼 수 있어요.'}</div>
      </div>
     </div>
    </section>
   </div>`
    this.host.querySelector('.proof')!.prepend(this.canvas)
    this.host.querySelector<HTMLElement>('.editor .circle')!.focus({ preventScroll: true })
  }
  private async paint() {
    const n = ++this.serial
    const draw = this.host.querySelector<HTMLButtonElement>('.save-print')!
    this.host.querySelector<HTMLElement>('.decorations')!.hidden = this.opts.layout === 'photo'
    this.host.querySelector<HTMLElement>('.crop-controls')!.hidden = this.opts.layout === 'photo'
    this.canvas.style.cursor = this.opts.layout === 'photo' ? 'auto' : 'move'
    this.ready = false
    draw.disabled = true
    try {
      const [pic] = await Promise.all([artwork(this.opts.stamp), preloadPrint()])
      if (!this.editing || n !== this.serial) return
      printCard(this.canvas, this.snapshot, this.opts, pic)
      this.ready = true
      draw.disabled = false
    } catch {
      if (this.editing && n === this.serial) {
        this.host.querySelector('.save-hint')!.textContent =
          '엽서 준비 중 문제가 생겼어요. 다시 촬영해 주세요.'
      }
    }
  }
  async action(cmd: string) {
    const [key, code] = cmd.split('-'),
      id = Number(code)
    switch (key) {
      case 'escape':
        this.leave()
        return
      case 'retake':
        this.restoreDraft()
        this.viewfinder()
        return
      case 'grid':
        this.host.querySelector('.finder-frame')?.classList.toggle('grid')
        return
      case 'zoomIn':
        this.cam.magnify(1.23)
        return
      case 'zoomOut':
        this.cam.magnify(1 / 1.23)
        return
      case 'resetCam':
        this.cam.reset()
        return
      case 'snap':
        await this.snap()
        return
      case 'pickShot': {
        const shot = this.alternatives.get(id)
        if (!this.editing || !shot) return
        shot.selected = !shot.selected
        const button = this.host.querySelector<HTMLButtonElement>('[data-do="' + cmd + '"]')!
        button.setAttribute('aria-pressed', String(shot.selected))
        button.querySelector('small')!.textContent = shot.selected ? '이전 사진으로' : '수첩 사진 바꾸기'
        const saved = storePicture(id, shot.selected ? shot.current : shot.previous)
        this.host.querySelector('.save-hint')!.textContent = !saved
          ? '저장 공간이 부족해 이번 항해에서만 사진을 볼 수 있어요.'
          : shot.selected
            ? '새 사진을 수첩에 담았습니다.'
            : '이전 사진으로 돌아갔어요.'
        return
      }
      case 'seal':
        this.opts.stamp = -1
        break
      case 'stamp':
        this.opts.stamp = id
        break
      case 'layout':
        this.opts.layout = layouts[id]
        if (this.opts.magnification === 1)
          this.opts.cropY = id === 0 && innerWidth >= innerHeight ? 0.21 : 0.5
        break
      case 'paper':
        this.opts.skin = id
        break
      case 'download': {
        if (!this.ready || this.busy) return
        this.busy = true
        try {
          const saved = await downloadCanvas(
            this.canvas,
            'Tidepost-' + this.opts.place + '-' + Date.now(),
          )
          const hint = this.host.querySelector('.save-hint')
          if (hint)
            hint.textContent = saved ? 'PNG 다운로드를 시작했습니다.' : '파일을 만들 수 없었어요.'
        } finally {
          this.busy = false
        }
        return
      }
      default:
        return
    }
    const group = key === 'seal' || key === 'stamp' ? '.labels' : key === 'paper' ? '.inks' : '.segments'
    for (const b of this.host.querySelectorAll<HTMLButtonElement>(group + ' button')) {
      b.setAttribute('aria-pressed', String(b.dataset.do === cmd))
    }
    await this.paint()
  }
}
