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
const notes = [
  '하얀 날개 끝에 묻은 먹빛',
  '어미와 새끼가 차례로 내쉰 숨',
  '나란히 뛰어오른 세 친구',
  '등딱지 위에 쉬어 가는 따개비',
  '물속에서 날개를 편 연',
  '우산 속에 숨은 꽃잎 네 장',
  '가슴팍에 차린 조그만 식탁',
  '작은 물고기가 지나가는 골목',
]
export function albumPage(log: Log) {
  const count = log.data.seen.length
  return `<div class="travel-view">
  <div class="travel-paper"><canvas aria-label="관찰한 생물과 사진을 모은 일지" width="1800" height="2400"></canvas></div>
  <div class="travel-data">
    <span class="eyebrow">TIDEPOST · FIELD NOTES</span>
    <h3>바다에서 만난 이웃들</h3>
    <p>직접 찍은 사진을 모았어요. 다시 만난 이웃의 사진은 엽서 편집 화면에서 바꿀 수 있습니다.</p>
    <dl>
      <div><dt>관찰 일지</dt><dd>${count} / ${FIELD.length}</dd></div>
      <div><dt>총 항해 거리</dt><dd>${distanceText(log.boat.distance)}</dd></div>
    </dl>
    <button class="button primary" data-do="printChart" disabled>${icon('Download', 17)} 사진첩 저장</button>
    <p class="note" role="status">사진을 모으고 있어요…</p>
    <button class="back-journal" data-do="tab-field">${icon('ChevronLeft', 15)} 관찰 일지로</button>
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
  title(c, '바다에서 만난 이웃들', 259, 138, '400 88px Heading,Port')
  title(c, 'T I D E P O S T   /   F I E L D   N O T E S', 1690, 100, '950 25px Digits', red, 'right')
  title(c, '일곱 섬 바다 관찰 일지', 1692, 161, '400 46px Pen,Port', teal, 'right')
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
        seen ? '관찰 완료' : '아직 만나지 못한 이웃',
        u + w / 2,
        v + h / 2,
        '400 39px Pen,Port',
        col,
        'center',
      )
    }
    const a = 110
    title(c, 'NO.  ' + pad(id + 1), a, -143, '950 30px Digits,Port', col)
    title(c, f.name, a, -76, '830 40px Port', ink, 'left', 242)
    const latin = f.latin.split(' ')
    latin.forEach((s, i) => title(c, s, a, -18 + 34 * i, 'italic 26px Georgia,serif', col, 'left', 235))
    c.fillStyle = col
    c.fillRect(a, 60, 118, 4)
    title(c, seen ? '관찰 완료' : '관찰 전', a, 109, '670 26px Port', col)
    title(c, seen ? notes[id] : f.hint, -355, 167, '400 36px Pen,Port', ink, 'left', 702)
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
  postmark(c, 0, 0, '파도우체국', log.hours, teal)
  c.restore()
  title(c, '관찰 일지', 117, 2271, '710 31px Port', teal)
  title(c, log.data.seen.length + ' / 8', 289, 2273, '900 47px Digits', ink)
  title(c, '총 항해 거리', 564, 2271, '710 31px Port', teal)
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
    note.textContent = '사진을 모으지 못했어요. 수첩에서 다시 열어 주세요.'
  }
}
export async function printAlbum(panel: HTMLDialogElement) {
  const btn = panel.querySelector<HTMLButtonElement>('[data-do=printChart]')!
  if (btn.disabled) return
  const note = panel.querySelector<HTMLElement>('[role=status]')!
  btn.disabled = true
  try {
    const ok = await downloadCanvas(panel.querySelector('canvas')!, 'Tidepost-사진첩-' + Date.now())
    note.textContent = ok ? 'PNG 다운로드를 시작했습니다.' : '사진을 저장하지 못했어요.'
  } finally {
    btn.disabled = false
  }
}
