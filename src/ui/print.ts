import { markOf, say } from '../text'
import { asset } from '../assets/public'
import { stamps } from './stamps'
import { random } from '../game/math'
import { timeText } from './hud'

export interface PrintOptions {
  cropX: number
  cropY: number
  magnification: number
  message: string
  sender: string
  stamp: number
  time: number
  place: string
  skin: number
  layout: 'classic' | 'instant' | 'photo'
}

const inks = ['#16465b', '#994836', '#226567', '#483441']
const paperColors = ['#fff6da', '#ffdcd0', '#e2f2d7', '#f2e3fc']
const redColors = ['#d84229', '#d45033', '#b25722', '#ac4367']
const paperCache = new Map<number, HTMLCanvasElement>()
export function paper(skin: number) {
  if (paperCache.has(skin)) return paperCache.get(skin)!
  const tile = document.createElement('canvas')
  tile.width = tile.height = 256
  const c = tile.getContext('2d')!
  c.fillStyle = paperColors[skin]
  c.fillRect(0, 0, 256, 256)
  const p = c.getImageData(0, 0, 256, 256)
  const rand = random(826)
  for (let i = 0; i < p.data.length; i += 4) {
    const shade = rand(-6, 5)
    for (let j = 0; j < 3; j++) p.data[i + j] += shade
  }
  c.putImageData(p, 0, 0)
  paperCache.set(skin, tile)
  return tile
}
export function postmark(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  place: string,
  hours: number,
  ink: string,
) {
  c.save()
  c.translate(x, y)
  c.rotate(-0.198)
  c.strokeStyle = ink
  c.lineWidth = 4.7
  c.globalAlpha = 0.79
  c.globalCompositeOperation = 'multiply'
  c.beginPath()
  c.arc(0, 0, 76, 0, Math.PI * 2)
  c.stroke()
  c.lineWidth = 1.62
  c.beginPath()
  c.arc(0, 0, 69, 0, Math.PI * 2)
  c.stroke()
  c.fillStyle = ink
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.beginPath()
  c.moveTo(-65, -19)
  c.lineTo(65, -19)
  c.moveTo(-65, 19)
  c.lineTo(65, 19)
  c.stroke()
  c.font = '830 20px Port, sans-serif'
  c.fillText(markOf(place), 0, -37, 106)
  c.font = '900 29px Digits, sans-serif'
  c.fillText(timeText(hours), 0, 1)
  c.font = '935 17px Digits, sans-serif'
  c.fillText('TIDEPOST', 0, 40)
  for (let i = 0; i < 4; i++) {
    const y0 = -27 + i * 16
    c.lineWidth = 3.562
    c.beginPath()
    c.moveTo(80, y0)
    c.bezierCurveTo(133, y0 - 32, 175, y0 + 29, 230, y0 - 3)
    c.stroke()
  }
  c.restore()
}
function fit(
  c: CanvasRenderingContext2D,
  s: string,
  x: number,
  y: number,
  w: number,
  size: number,
  style = say.fonts.postcard + ',sans-serif',
) {
  c.font = '400 ' + size + 'px ' + style
  const width = c.measureText(s).width
  c.font = '400 ' + Math.min(size, (size * w) / Math.max(1, width)) + 'px ' + style
  c.fillText(s, x, y)
}
function write(
  c: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  width: number,
  size: number,
  lines = 2,
) {
  const rows: string[] = []
  const paragraphs = text.replace(/\n+/g, '\n').trim().split('\n')
  let typeSize = size
  for (let f = size; f >= 19; f--) {
    c.font = '400 ' + f + 'px ' + say.fonts.postcard + ',sans-serif'
    rows.length = 0
    typeSize = f
    for (const paragraph of paragraphs) {
      let row = ''
      for (const word of paragraph.split(/(\s+)/)) {
        if (!word.trim()) {
          if (row) row += ' '
          continue
        }
        if (c.measureText(row + word).width > width && row.trim()) {
          rows.push(row.trim())
          row = ''
        }
        for (const ch of Array.from(word)) {
          if (c.measureText(row + ch).width > width) {
            rows.push(row.trim())
            row = ''
          }
          row += ch
        }
      }
      if (row.trim()) rows.push(row.trim())
    }
    if (rows.length <= lines) break
  }
  if (rows.length > lines) rows.splice(lines - 1, rows.length, rows.slice(lines - 1).join(' '))
  rows.forEach((line, j) =>
    c.fillText(line, x, y + (j - (rows.length - 1) / 2) * typeSize * 1.102, width),
  )
}
function cover(
  c: CanvasRenderingContext2D,
  src: HTMLCanvasElement,
  x: number,
  y: number,
  w: number,
  h: number,
  options: PrintOptions,
) {
  const s = Math.max(w / src.width, h / src.height) * options.magnification
  const sw = w / s,
    sh = h / s
  c.drawImage(
    src,
    (src.width - sw) * options.cropX,
    (src.height - sh) * options.cropY,
    sw,
    sh,
    x,
    y,
    w,
    h,
  )
}
const pictures = new Map<number, HTMLImageElement>()
export async function artwork(id: number) {
  if (!pictures.has(id)) {
    const img = new Image()
    img.src = id >= 0 ? stamps[id] : asset('seal.svg')
    pictures.set(id, img)
  }
  const pic = pictures.get(id)!
  await pic.decode()
  return pic
}
export async function preloadPrint() {
  await Promise.all([
    document.fonts.load('400 54px Postcard', say.name),
    document.fonts.load('400 54px Pen', say.name),
    document.fonts.load('400 54px Pen', 'Hi'),
    document.fonts.load('400 54px ' + say.fonts.pen, say.name),
    document.fonts.load('400 54px ' + say.fonts.heading, say.name),
    document.fonts.load('800 40px Digits', '10'),
    document.fonts.load('800 40px Port', say.name),
    artwork(-1),
  ])
}

export function printCard(
  out: HTMLCanvasElement,
  src: HTMLCanvasElement,
  opts: PrintOptions,
  pic: HTMLImageElement,
) {
  const { layout, skin, message, sender, place, time } = opts
  const c = out.getContext('2d')!
  if (layout === 'photo') {
    out.width = src.width
    out.height = src.height
    c.drawImage(src, 0, 0)
    return
  }
  const instant = layout === 'instant'
  const width = instant ? 1200 : 1800,
    height = instant ? 1532 : 1200
  out.width = width
  out.height = height
  const ink = inks[skin],
    red = redColors[skin]
  c.fillStyle = c.createPattern(paper(skin), 'repeat')!
  c.fillRect(0, 0, width, height)
  const margin = instant ? 58 : 46
  const bottom = instant ? 1154 : 927
  const pw = width - margin * 2,
    ph = bottom - margin
  cover(c, src, margin, margin, pw, ph, opts)
  c.strokeStyle = '#493f2326'
  c.lineWidth = 2
  c.strokeRect(margin, margin, pw, ph)
  if (!instant) {
    for (let i = -1; i < 45; i++) {
      c.fillStyle = i % 2 ? ink : red
      c.beginPath()
      c.moveTo(i * 44, 0)
      c.lineTo(i * 44 + 27, 0)
      c.lineTo(i * 44 + 15, 15)
      c.lineTo(i * 44 - 12, 15)
      c.fill()
      c.beginPath()
      c.moveTo(i * 44, height - 15)
      c.lineTo(i * 44 + 27, height - 15)
      c.lineTo(i * 44 + 15, height)
      c.lineTo(i * 44 - 12, height)
      c.fill()
    }
  }
  c.fillStyle = ink
  const x = instant ? 75 : 84
  c.textAlign = 'left'
  c.textBaseline = 'middle'
  c.fillStyle = red
  c.font = '1000 21px Digits, sans-serif'
  c.fillText('P O S T C A R D     /     T I D E P O S T', x, bottom + 45)
  c.fillStyle = ink
  write(
    c,
    message,
    x,
    bottom + (instant ? 156 : 116),
    instant ? 784 : 1250,
    instant ? 52 : 56,
    instant ? 3 : 2,
  )
  if (sender) {
    c.fillStyle = ink
    fit(c, '— ' + sender, x, height - (instant ? 67 : 64), instant ? 657 : 948, 41)
  }
  const sx = width - (instant ? 258 : 273),
    sy = height - (instant ? 313 : 275)
  c.save()
  c.translate(sx + 92, sy + 105)
  c.rotate(instant ? 0.077 : -0.073)
  c.shadowColor = '#543d2452'
  c.shadowBlur = 6
  c.shadowOffsetY = 5
  c.drawImage(pic, -91, -105, 184, opts.stamp < 0 ? 184 : 221)
  c.restore()
  postmark(c, sx - 31, sy + 125, place, time, ink)
  c.fillStyle = ink
  c.font = '725 20px Port, sans-serif'
  c.textAlign = 'right'
  if (instant) c.fillText(say.studio.addressed(place), width - 72, height - 66)
  else c.fillText(say.studio.addressed(place), width - 430, height - 65)
  c.textAlign = 'left'
}

export function downloadCanvas(canvas: HTMLCanvasElement, name: string) {
  return new Promise<boolean>((resolve) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        resolve(false)
        return
      }
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = name + '.png'
      document.body.append(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(url), 60000)
      resolve(true)
    }, 'image/png')
  })
}
