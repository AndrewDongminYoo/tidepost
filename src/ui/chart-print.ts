import { lang, say } from '../text'
import { asset } from '../assets/public'
import { ISLANDS, REEFS, RIM } from '../game/chart'
import type { Log } from '../game/log'
import { type Point, TAU, random } from '../game/math'
import { BOTTLES } from '../game/mail'
import { legs } from '../game/trail'
import meta from '../sea/sprites.json'
import { distanceText } from './hud'
import { pad } from './icons'
import { artwork, paper, postmark } from './print'

type Ink = CanvasRenderingContext2D
type Picture = HTMLImageElement
const navy = '#144451',
  red = '#d54c2f',
  cream = '#fff7dd'
const grid = 4.51
const px = (p: Point) => p.x * grid,
  py = (p: Point) => p.z * grid
const display = say.fonts.heading + ', sans-serif'
const body = 'Port, sans-serif'
const digits = 'Digits, Port, sans-serif'
const pen = say.fonts.pen + ', sans-serif'
function circle(c: Ink, x: number, y: number, r: number) {
  c.beginPath()
  c.arc(x, y, r, 0, TAU)
}
function round(c: Ink, x: number, y: number, w: number, h: number, r = 0) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
}
function outline(c: Ink, color: string, width: number) {
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}
function fill(c: Ink, color: string) {
  c.fillStyle = color
  c.fill()
}
function text(
  c: Ink,
  message: string,
  x: number,
  y: number,
  size: number,
  weight = 700,
  font = body,
  color = navy,
  align: CanvasTextAlign = 'center',
  limit = 2400,
) {
  c.textAlign = align
  c.textBaseline = 'middle'
  c.fillStyle = color
  c.font = weight + ' ' + size + 'px ' + font
  c.fillText(message, x, y, limit)
}
function line(c: Ink, x1: number, y1: number, x2: number, y2: number, color: string, width = 2) {
  c.beginPath()
  c.moveTo(x1, y1)
  c.lineTo(x2, y2)
  outline(c, color, width)
}
function rose(c: Ink, x: number, y: number, dark: boolean) {
  c.save()
  c.translate(x, y)
  const ink = dark ? '#d4eddd' : navy
  for (const r of [87, 97]) {
    circle(c, 0, 0, r)
    outline(c, ink, r === 87 ? 3 : 1.8)
  }
  for (let i = 0; i < 64; i++) {
    c.rotate(TAU / 64)
    line(c, 0, -87, 0, i % 4 === 0 ? -75 : -81, ink, 2)
  }
  for (let i = 0; i < 8; i++) {
    const w = i % 2 ? 13 : 21,
      h = i % 2 ? 71 : 112
    c.beginPath()
    c.moveTo(-w, 0)
    c.lineTo(0, -h)
    c.lineTo(w, 0)
    c.closePath()
    fill(c, i === 0 ? '#f8754e' : dark ? '#d4eddd' : cream)
    outline(c, dark ? '#0f3b51' : navy, 1.8)
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(w, 0)
    c.lineTo(0, -h)
    fill(c, i === 0 ? '#be452d' : '#205664')
    c.rotate(TAU / 8)
  }
  circle(c, 0, 0, 17)
  fill(c, cream)
  outline(c, navy, 3)
  circle(c, 0, 0, 8)
  fill(c, red)
  text(c, 'N', 0, -137, 38, 975, digits, ink)
  for (const [i, word] of ['E', 'S', 'W'].entries())
    text(c, word, 133 * Math.cos((i * TAU) / 4), 133 * Math.sin((i * TAU) / 4), 26, 880, digits, ink)
  c.restore()
}
function water(c: Ink, dark: boolean) {
  const dice = random(6354)
  const gradient = c.createLinearGradient(-424, -908, 275, 822)
  gradient.addColorStop(0, dark ? '#114862' : '#7bc8cb')
  gradient.addColorStop(0.47, dark ? '#173b59' : '#a1d8ce')
  gradient.addColorStop(1, dark ? '#132846' : '#61b9c1')
  c.fillStyle = gradient
  c.fillRect(-900, -900, 1800, 1800)
  for (let i = 0; i < 640; i++) {
    const x = dice(-890, 890),
      y = dice(-890, 890)
    c.beginPath()
    c.ellipse(x, y, dice(12, 206), dice(7, 95), -0.051, 0, TAU)
    fill(c, i % 2 ? '#f5e9b60b' : '#0a48600a')
  }
  const gridInk = dark ? '#a3f9f42b' : '#18788847'
  for (let i = 0; i < 2; i++) {
    for (let j = -9; j <= 9; j++) {
      const pos = j * grid * 20
      line(c, pos, -856, pos, 856, gridInk, j % 2 === 0 ? 2 : 1)
      if (i === 0 && Math.abs(j) < 7 && j !== 0 && j % 2 === 0) {
        text(
          c,
          Math.abs(j * 200) + (j < 0 ? ' W' : ' E'),
          pos,
          779,
          19,
          820,
          digits,
          dark ? '#81b3c4' : '#357582',
        )
      }
    }
    c.rotate(Math.PI * 0.5)
  }
  c.rotate(-Math.PI)
  circle(c, 0, 0, RIM * grid + 65)
  outline(c, dark ? '#0c1e3955' : '#18647b10', 132)
  circle(c, 0, 0, RIM * grid)
  outline(c, dark ? '#95c5cd73' : '#2a717680', 2)
  c.setLineDash([2, 12])
  circle(c, 0, 0, RIM * grid - 16)
  outline(c, dark ? '#95c5cd73' : '#2a717680', 3)
  c.setLineDash([])
  for (let i = 0; i < (dark ? 500 : 194); i++) {
    const x = dice(-840, 840),
      y = dice(-825, 825)
    if (dark && i % 3 !== 0) {
      const r = dice(1, 5.2)
      circle(c, x, y, r * 0.65)
      fill(c, '#fef3bfcb')
      if (i % 5 === 1) {
        line(c, x - r * 2.5, y, x + r * 2.5, y, cream, 2)
        line(c, x, y - r * 3.2, x, y + r * 3.2, cream, 2)
      }
    } else {
      c.beginPath()
      c.moveTo(x, y)
      for (let j = 0; j < 3; j++) c.quadraticCurveTo(x + j * 12 + 6, y + 6.62, x + (j + 1) * 12, y)
      outline(c, dark ? '#64c4ca55' : '#ffffe484', 3.3)
    }
  }
  for (const k of REEFS) {
    if (k.radius < 0.62) continue
    const r = k.radius * grid,
      x = px(k),
      y = py(k)
    c.beginPath()
    c.ellipse(x, y + 3, r * 1.56, r * 0.994, 0, 0, TAU)
    fill(c, dark ? '#34b2bb61' : '#deffdd80')
    c.beginPath()
    c.moveTo(x - r, y + 2)
    c.lineTo(x - r * 0.51, y - r * 0.77)
    c.lineTo(x + r * 0.22, y - r * 0.9)
    c.lineTo(x + r, y + r * 0.12)
    c.lineTo(x + r * 0.31, y + r * 0.56)
    c.lineTo(x - r * 0.672, y + r * 0.436)
    c.closePath()
    fill(c, dark ? '#286177' : '#4d8877')
    c.beginPath()
    c.moveTo(x - r, y + 2)
    c.lineTo(x - r * 0.51, y - r * 0.77)
    c.lineTo(x + r * 0.22, y - r * 0.9)
    c.lineTo(x - r * 0.118, y - r * 0.08)
    fill(c, dark ? '#53989e' : '#75ad91')
  }
  rose(c, -628, -616, dark)
  const ink = dark ? '#daebd8' : navy
  const x = 458,
    y = 674
  for (let j = 0; j < 5; j++) {
    c.fillStyle = j % 2 === 0 ? ink : dark ? '#274261' : cream
    c.fillRect(x + j * 10 * grid, y, 10 * grid, 11)
  }
  round(c, x, y, grid * 50, 11)
  outline(c, ink, 2)
  text(c, '0', x, y + 36, 25, 850, digits, ink)
  text(c, '500 m', x + 50 * grid, y + 36, 25, 850, digits, ink)
  for (const [x, y, s] of [
    [511, -607, 1],
    [567, -639, 0.8],
    [573, -566, 0.628],
    [-534, 534, 0.8],
    [-575, 582, 1.182],
  ]) {
    c.beginPath()
    c.moveTo(x - s * 28, y - 5 * s)
    c.quadraticCurveTo(x - 14 * s, y - 9 * s, x, y + 6 * s)
    c.quadraticCurveTo(x + 12 * s, y - 11 * s, x + s * 27, y - 14 * s)
    outline(c, dark ? '#bededf8c' : '#fffbda', 5 * s)
  }
}
function routes(c: Ink, log: Log, dark: boolean) {
  const sections = legs(log.data.trail, log.boat)
  for (const shade of [true, false]) {
    for (const { path, pilot } of sections) {
      c.beginPath()
      c.moveTo(px(path[0]), py(path[0]))
      for (const p of path) c.lineTo(px(p), py(p))
      if (pilot) c.setLineDash([13, 16])
      outline(
        c,
        shade
          ? dark
            ? '#102939ad'
            : '#fff8eccc'
          : pilot
            ? dark
              ? '#87deed'
              : '#245872'
            : dark
              ? '#ffac5b'
              : '#e1492c',
        shade ? 14 : 7.8,
      )
      c.setLineDash([])
    }
  }
  for (const i of log.data.found) {
    const p = BOTTLES[i]
    c.save()
    c.translate(px(p), py(p))
    c.rotate(0.424)
    round(c, -11, -26, 22, 17, 4)
    fill(c, '#c17838')
    outline(c, cream, 3)
    round(c, -14, -13, 28, 38, 6)
    fill(c, '#216380')
    outline(c, cream, 4)
    round(c, -8, -4, 16, 19, 3)
    fill(c, '#fff0b8')
    line(c, -4, -6, -4, 9, '#fffef7', 2)
    c.restore()
  }
}
const labels = [
  [105, -114],
  [91, -131],
  [134, 62],
  [0, 112],
  [-66, 105],
  [-110, -116],
  [-83, -140],
]
function scenery(c: Ink, log: Log, islands: Picture[], ship: Picture, dark: boolean) {
  for (const k of ISLANDS) {
    const x = px(k),
      y = py(k)
    const m = meta.island[k.id]
    const scale = 7.8
    const w = m.width * scale,
      h = m.height * scale
    c.beginPath()
    c.ellipse(x, y, k.radius * scale * 1.31, k.radius * scale * 0.723, 0, 0, TAU)
    fill(c, dark ? '#4088894f' : '#eefddd57')
    outline(c, dark ? '#5d969d' : '#edffe5b6', 3)
    c.drawImage(islands[k.id], x - w / 2, y - h / 2 - m.h * scale * 0.821, w, h)
    const [dx, dy] = labels[k.id]
    const name = k.name
    const visited = log.data.chapter > k.id
    c.font = '400 37px ' + display
    // Hangul syllables share one width. Latin letters do not.
    const nameWidth = lang === 'ko' ? 35 * name.length : c.measureText(name).width
    const labelWidth = nameWidth + 48 + (visited ? 19 : 0)
    round(c, x + dx - labelWidth / 2, y + dy - 29, labelWidth, 56, 21)
    fill(c, cream)
    outline(c, navy, 2.4)
    if (visited) {
      circle(c, x + dx - labelWidth / 2 + 22, y + dy - 1, 10.4)
      fill(c, red)
      line(
        c,
        x + dx - labelWidth / 2 + 17,
        y + dy - 2,
        x + dx - labelWidth / 2 + 21,
        y + dy + 2,
        cream,
        2.7,
      )
      line(
        c,
        x + dx - labelWidth / 2 + 21,
        y + dy + 2,
        x + dx - labelWidth / 2 + 27,
        y + dy - 4,
        cream,
        2.7,
      )
    }
    text(c, name, x + dx + (visited ? 10 : 0), y + dy + 2, 37, 400, display)
  }
  const b = log.boat
  const frame = ((Math.round((b.yaw / TAU) * 48) % 48) + 48) % 48
  const x = px(b),
    y = py(b)
  c.beginPath()
  c.ellipse(x, y, 50, 22, 0, 0, TAU)
  fill(c, '#fffbda80')
  outline(c, cream, 4)
  c.drawImage(ship, (frame % 8) * 320, Math.floor(frame / 8) * 320, 320, 320, x - 83, y - 110, 166, 166)
}
function border(c: Ink) {
  c.save()
  for (let k = 0; k < 2; k++) {
    c.save()
    for (let side = 0; side < 2; side++) {
      const n = side === 0 ? 30 : 40
      for (let i = 0; i < n; i++) {
        const x = i * 60 + 10
        c.beginPath()
        c.moveTo(x, 24)
        c.lineTo(x + 13, 6)
        c.lineTo(x + 48, 6)
        c.lineTo(x + 35, 24)
        c.closePath()
        fill(c, i % 2 ? '#25738a' : '#e05b41')
      }
      c.translate(n * 60, 0)
      c.rotate(Math.PI / 2)
    }
    c.restore()
    c.translate(1800, 2400)
    c.rotate(Math.PI)
  }
  c.restore()
}
function renderPrint(
  c: Ink,
  log: Log,
  dark: boolean,
  islands: Picture[],
  ship: Picture,
  seal: Picture,
  stamps: Picture[],
) {
  c.save()
  c.imageSmoothingQuality = 'high'
  c.fillStyle = c.createPattern(paper(0), 'repeat')!
  c.fillRect(0, 0, 1800, 2400)
  c.lineCap = c.lineJoin = 'round'
  border(c)
  c.drawImage(seal, 69, 68, 129, 129)
  text(c, say.travel.title, 227, 136, 93, 400, display, navy, 'left')
  text(c, 'T I D E P O S T   /   S E A   L O G', 1250, 100, 27, 930, digits, red)
  text(c, say.travel.subtitle, 1250, 157, 40, 400, pen)
  c.save()
  c.translate(1644, 126)
  c.scale(0.91, 0.91)
  postmark(c, 0, 0, say.office, log.hours, navy)
  c.restore()
  c.save()
  c.translate(900, 1080)
  round(c, -840, -840, 1680, 1680, 29)
  c.clip()
  water(c, dark)
  routes(c, log, dark)
  scenery(c, log, islands, ship, dark)
  c.restore()
  round(c, 60, 240, 1680, 1680, 29)
  outline(c, navy, 4)
  round(c, 70, 250, 1660, 1660, 20)
  outline(c, '#fff9dcad', 3)
  const { hand, pilot, trimmed } = log.data.trail
  const stats = [
    [trimmed ? say.travel.recentDistance : say.common.totalDistance, distanceText(log.boat.distance)],
    [say.travel.hand, distanceText(hand)],
    [say.common.autoSail, distanceText(pilot)],
    [say.travel.bottles, log.data.found.length + ' / 7'],
    [say.common.fieldNotes, log.data.seen.length + ' / 8'],
  ]
  stats.forEach(([label, val], i) => {
    const x = 228 + 336 * i
    if (i) line(c, x - 168, 1978, x - 168, 2078, '#b3ab8b', 2)
    if (i === 1 || i === 2) {
      if (i === 2) c.setLineDash([10, 13])
      line(
        c,
        x - 103,
        1992,
        x - 40,
        1992,
        i === 1 ? (dark ? '#e88730' : '#e1492c') : dark ? '#39a7ba' : '#245872',
        7,
      )
      c.setLineDash([])
    }
    text(c, label, x + (i === 1 || i === 2 ? 39 : 0), 1995, 34, 760, body, '#416269')
    text(c, val, x, 2055, 57, 940, digits)
  })
  line(c, 69, 2131, 1730, 2131, '#987c5385')
  const dice = random(668)
  const total = log.tailStar ? 9 : 8
  for (let i = 0; i < total; i++) {
    const x = 900 + (i - (total - 1) / 2) * (log.tailStar ? 186 : 211)
    c.save()
    c.translate(x, 2244)
    if (i < stamps.length) {
      c.rotate(dice(-0.111, 0.111))
      c.shadowBlur = 10
      c.shadowColor = '#46341536'
      c.shadowOffsetY = 6
      c.drawImage(stamps[i], -67.5, -81, 135, 162)
    } else {
      round(c, -63, -76, 126, 151, 6)
      c.setLineDash([6, 10])
      outline(c, '#b5ac91', 3)
      text(c, pad(i + 1), 0, 0, 39, 920, digits, '#b4ab93')
    }
    c.restore()
  }
  c.restore()
}
export async function paintChart(canvas: HTMLCanvasElement, log: Log, dark: boolean) {
  async function load(name: string) {
    const image = new Image()
    image.src = asset('sprites/' + name + '.webp')
    await image.decode()
    return image
  }
  const [islands, ship, seal, stamps] = await Promise.all([
    Promise.all(ISLANDS.map((k) => load('island-' + k.id))),
    load('boat'),
    artwork(-1),
    Promise.all(Array.from({ length: log.data.chapter + Number(log.tailStar) }, (_, i) => artwork(i))),
    document.fonts.load('400 40px ' + say.fonts.pen, say.name),
    document.fonts.load('400 40px ' + say.fonts.heading, say.travel.title),
  ])
  if (!canvas.isConnected) return
  renderPrint(canvas.getContext('2d')!, log, dark, islands, ship, seal, stamps)
}
