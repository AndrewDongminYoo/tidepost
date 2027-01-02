import { say } from '../text'
import type { Log } from '../game/log'
import { FIELD } from '../game/field'
import { random } from '../game/math'
import { loadPicture } from './observations'
import { downloadCanvas, paper, postmark, artwork } from './print'
import { icon, pad } from './icons'
import { distanceText } from './hud'
import './album.css'

const ink = '#173f50'
const teal = '#286c70'
const red = '#cf4832'
type Context = CanvasRenderingContext2D
export function albumPage(log: Log) {
  const count = log.data.seen.length
  return `<div class="travel-view">
  <div class="travel-paper"><canvas aria-label="${say.album.canvas}" width="1800" height="2400"></canvas></div>
  <div class="travel-data">
    <span class="eyebrow">TIDEPOST · FIELD NOTES</span>
    <h3>${say.album.title}</h3>
    <p>${say.album.intro}</p>
    <dl>
      <div><dt>${say.common.fieldNotes}</dt><dd>${count} / ${FIELD.length}</dd></div>
      <div><dt>${say.common.totalDistance}</dt><dd>${distanceText(log.boat.distance)}</dd></div>
    </dl>
    <button class="button primary" data-do="printChart" disabled>${icon('Download', 17)} ${say.album.save}</button>
    <p class="note" role="status">${say.album.working}</p>
    <button class="back-journal" data-do="tab-field">${icon('ChevronLeft', 15)} ${say.album.back}</button>
  </div>
 </div>`
}
function title(
  c: Context,
  s: string,
  x: number,
  y: number,
  font: string,
  color = ink,
  align: CanvasTextAlign = 'left',
  max = 1580,
) {
  c.font = font
  c.fillStyle = color
  c.textAlign = align
  c.textBaseline = 'middle'
  c.fillText(s, x, y, max)
}
function sheet(c: Context, log: Log, images: (HTMLImageElement | null)[], seal: HTMLImageElement) {
  const rng = random(19211)
  c.save()
  c.fillStyle = c.createPattern(paper(0), 'repeat')!
  c.fillRect(0, 0, 1800, 2400)
  c.lineCap = 'round'
  c.strokeStyle = '#5293922c'
  c.lineWidth = 1.3
  for (let k = 0; k < 54; k++) {
    const y = 249 + k * 40
    c.beginPath()
    c.moveTo(44, y)
    c.lineTo(1756, y)
    c.stroke()
  }
  c.lineWidth = 2
  c.strokeStyle = '#ce5a434e'
  c.beginPath()
  c.moveTo(61, 40)
  c.lineTo(61, 2360)
  c.stroke()
  c.drawImage(seal, 104, 70, 128, 128)
  title(c, say.album.title, 259, 138, '400 88px ' + say.fonts.heading)
  title(c, 'T I D E P O S T   /   F I E L D   N O T E S', 1690, 100, '950 25px Digits', red, 'right')
  title(c, say.album.subtitle, 1692, 161, '400 46px ' + say.fonts.pen, teal, 'right')
  const tapes = ['#f3b96a9e', '#97c8bdba', '#ebb0afa3', '#79bacc8c']
  FIELD.forEach((f, id) => {
    const x = 495 + (id % 2) * 815,
      y = 505 + Math.floor(id / 2) * 491
    c.save()
    c.translate(x, y)
    c.rotate(rng(-0.019, 0.019))
    c.shadowColor = '#55381631'
    c.shadowBlur = 12
    c.shadowOffsetY = 7
    c.fillStyle = '#fffff5'
    c.fillRect(-380, -205, 760, 410)
    c.shadowColor = 'transparent'
    const image = images[id]
    const seen = log.data.seen.includes(id)
    const col = seen ? f.color : '#74858a'
    const u = -358,
      v = -177,
      w = 435,
      h = 305
    if (image) c.drawImage(image, u, v, w, h)
    else {
      c.fillStyle = col + '18'
      c.fillRect(u, v, w, h)
      c.save()
      c.strokeStyle = col + '85'
      c.setLineDash([9, 9])
      c.lineWidth = 2.5
      c.strokeRect(u + 15, v + 15, w - 30, h - 30)
      c.restore()
      title(
        c,
        seen ? say.common.observed : say.album.unseen,
        u + w / 2,
        v + h / 2,
        '400 39px ' + say.fonts.pen,
        col,
        'center',
      )
    }
    const a = 110
    title(c, 'NO.  ' + pad(id + 1), a, -143, '950 30px Digits,Port', col)
    title(c, f.name, a, -76, '830 ' + say.album.nameSize + 'px Port', ink, 'left', 242)
    const latin = f.latin.split(' ')
    latin.forEach((s, i) => title(c, s, a, -18 + 34 * i, 'italic 26px Georgia,serif', col, 'left', 235))
    c.fillStyle = col
    c.fillRect(a, 60, 118, 4)
    title(c, seen ? say.common.observed : say.album.notYet, a, 109, '670 26px Port', col)
    title(c, seen ? f.note : f.hint, -355, 167, '400 36px ' + say.fonts.pen, ink, 'left', 702)
    c.save()
    c.translate(-86, -203)
    c.rotate(rng(-0.125, 0.125))
    c.fillStyle = tapes[(id + 1) % 4]
    c.fillRect(-101, -25, 202, 50)
    c.restore()
    c.restore()
  })
  c.save()
  c.translate(1441, 2272)
  c.scale(0.938, 0.938)
  postmark(c, 0, 0, say.office, log.hours, teal)
  c.restore()
  title(c, say.common.fieldNotes, 117, 2271, '710 31px Port', teal)
  title(c, log.data.seen.length + ' / 8', 289, 2273, '900 47px Digits', ink)
  title(c, say.common.totalDistance, 564, 2271, '710 31px Port', teal)
  title(c, distanceText(log.boat.distance), 801, 2273, '900 47px Digits,Port', ink)
  c.restore()
}

export async function fillAlbum(panel: HTMLDialogElement, log: Log) {
  const canvas = panel.querySelector('canvas')!
  const btn = panel.querySelector<HTMLButtonElement>('[data-do=printChart]')!
  const note = panel.querySelector<HTMLElement>('[role=status]')!
  try {
    const photos = FIELD.map(async (_, i) => {
      if (!log.data.seen.includes(i)) return null
      const src = loadPicture(i)
      if (!src) return null
      const img = new Image()
      img.src = src
      try {
        await img.decode()
        return img
      } catch {
        return null
      }
    })
    const [images, seal] = await Promise.all([Promise.all(photos), artwork(-1)])
    if (!canvas.isConnected) return
    sheet(canvas.getContext('2d')!, log, images, seal)
    btn.disabled = false
    note.textContent = 'PNG  ·  1800 × 2400'
  } catch {
    note.textContent = say.album.failed
  }
}
export async function printAlbum(panel: HTMLDialogElement) {
  const btn = panel.querySelector<HTMLButtonElement>('[data-do=printChart]')!
  if (btn.disabled) return
  const note = panel.querySelector<HTMLElement>('[role=status]')!
  btn.disabled = true
  try {
    const ok = await downloadCanvas(panel.querySelector('canvas')!, say.album.file + Date.now())
    note.textContent = ok ? say.common.pngStarted : say.album.saveFailed
  } finally {
    btn.disabled = false
  }
}
