import { say } from './text'
import './ui/base.css'
import { Log } from './game/log'
import { Voyage } from './game/voyage'
import { Rig } from './view/camera'
import { Screen, chooseView, showFailure } from './view/screen'

async function start() {
  // Resolve every face used by the HUD, letters, and journal before the first
  // reveal. Only free-form postcards need the much larger handwriting face.
  const ready = Promise.allSettled([
    document.fonts.load('700 16px Port', say.panels.help),
    document.fonts.load('400 28px Heading', say.name),
    document.fonts.load('850 15px Digits', 'TIDEPOST 01/08'),
    document.fonts.load('400 18px Book', say.chapters[0].to),
    document.fonts.load('400 24px Pen', say.studio.message + ' Tidepost'),
  ])
  const log = new Log()
  const root = document.querySelector<HTMLCanvasElement>('#sea')!
  const q = new URLSearchParams(location.search)
  const mode = q.get('mode')
  const selected = mode === 'light' || mode === 'full' || mode === 'auto' ? mode : log.data.mode
  const { view, light, fallback } = await chooseView(root, log, selected)
  const cam = new Rig(light)
  const screen = new Screen(view, log, cam)
  const debug = import.meta.env.DEV || q.has('test')
  await ready
  const app = new Voyage(log, screen, cam)
  screen.onChange = (ready) => {
    document.documentElement.classList.toggle('recovering', !ready)
    app.controls.clear()
    if (!ready) return
    if (debug) Object.assign(window, { world: screen.current })
    app.controls.enabled = !app.dialogs.current && !app.cam.photo
    if (app.dialogs.current === 'options') app.dialogs.refresh()
    app.hud.toast(say.screen.continued)
    app.resumeView()
  }
  if ('renderer' in view)
    view.renderer.debug.onShaderError = () => {
      queueMicrotask(() => void screen.recover())
    }
  if (debug) {
    app.staticMode = q.has('static')
    Object.assign(window, { app, world: view, log, boat: log.boat, cam, frame: app.frame })
  }
  app.frame(performance.now())
  document.documentElement.classList.add('loaded')
  if (fallback) app.hud.toast(say.screen.started)
}
start().catch((err) => {
  console.error(err)
  showFailure()
})
