import { type Log, type Mode } from '../game/log'
import type { Point } from '../game/math'
import { Rig, type Pixel, type SceneView } from './camera'
import { Lightweight } from './lightweight'

function supports3D(mode: Mode) {
  if (mode === 'light') return false
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    if (!gl) return false
    const debug = gl.getExtension('WEBGL_debug_renderer_info')
    const renderer = debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : ''
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return mode === 'full' || !/swiftshader|llvmpipe|software|softpipe/i.test(renderer)
  } catch {
    return false
  }
}

export async function chooseView(el: HTMLCanvasElement, log: Log, mode: Mode) {
  let fallback = false
  if (supports3D(mode)) {
    try {
      const { World } = await import('./world')
      return { view: new World(el), light: false, fallback }
    } catch {
      // Canvas contexts are exclusive, even if WebGL fails partway through
      // initialization. A fresh canvas is needed before asking for 2D.
      const replacement = el.cloneNode(false) as HTMLCanvasElement
      el.replaceWith(replacement)
      el = replacement
      fallback = true
    }
  } else if (mode === 'full') fallback = true
  const view = new Lightweight(el)
  await view.load(log.hours)
  return { view, light: true, fallback }
}

// The controls, camera, effect layers and letter editor keep this interface
// even when the underlying GPU surface is lost in the middle of a voyage.
export class Screen implements SceneView {
  private recovering = false
  private failed = false
  constructor(
    public current: SceneView,
    private log: Log,
    private rig: Rig,
  ) {
    if (!rig.light)
      this.el.addEventListener(
        'webglcontextlost',
        (event) => {
          event.preventDefault()
          void this.recover()
        },
        { once: true },
      )
  }
  onChange = (_ready: boolean) => {}
  get el() {
    return this.current.el
  }
  get unavailable() {
    return this.recovering || this.failed
  }
  async recover() {
    if (this.rig.light || this.recovering || this.failed) return
    this.recovering = true
    this.onChange(false)
    this.log.save()
    const el = this.el.cloneNode(false) as HTMLCanvasElement
    try {
      const layer = new Lightweight(el)
      await layer.load(this.log.hours)
      this.el.replaceWith(el)
      this.current = layer
      const cam = this.rig
      cam.light = true
      cam.azimuth = cam.targetAzimuth = 0
      cam.pitch = cam.targetPitch = 0.58
      layer.resize()
      this.recovering = false
      this.onChange(true)
    } catch {
      this.failed = true
      this.recovering = false
      showFailure(this.log.saved)
    }
  }
  pick(at: Pixel) {
    return this.unavailable ? null : this.current.pick(at)
  }
  project(p: Point, y?: number) {
    return this.current.project(p, y)
  }
  resize() {
    if (!this.unavailable) this.current.resize()
  }
  horn(t: number) {
    this.current.horn?.(t)
  }
  observe(ms: number, active: boolean) {
    this.current.observe?.(ms, active)
  }
  draw(log: Log, cam: Rig, t: number, shutter = false) {
    if (this.unavailable) return
    try {
      this.current.draw(log, cam, t, shutter)
    } catch (error) {
      if (cam.light) throw error
      console.warn('3D rendering interrupted', error)
      void this.recover()
    }
  }
}
export function showFailure(saved = true) {
  document.documentElement.classList.add('loaded')
  document.documentElement.classList.remove('recovering')
  const pane = document.createElement('section')
  pane.className = 'sea-retry'
  pane.setAttribute('role', 'alert')
  const url = new URL(location.href)
  url.searchParams.set('mode', 'light')
  const retry = document.createElement('a')
  retry.href = url.toString()
  retry.className = 'button primary'
  retry.textContent = '경량 모드로 다시 열기'
  const label = document.createElement('p')
  label.textContent = saved
    ? '바다를 불러오지 못했어요. 연결을 확인한 뒤 다시 시도해 주세요.'
    : '화면을 복구하지 못했어요. 이 기기는 새 항해 기록을 저장할 수 없어요.'
  pane.append(label, retry)
  document.body.appendChild(pane)
}
