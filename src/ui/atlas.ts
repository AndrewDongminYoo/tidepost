import { say } from '../text'
import { ISLANDS, REEFS, RIM } from '../game/chart'
import { BOTTLES } from '../game/mail'
import { type Log } from '../game/log'
import { type Point, dist, TAU, random } from '../game/math'
import { route, distanceAlong } from '../game/navigation'
import { icon, pad } from './icons'
import { distanceText } from './hud'

const span = 358
const px = (v: number) => 50 + (v * 100) / span + '%'
function dot(p: Point) {
  return 'left:' + px(p.x) + ';top:' + px(p.z)
}
export function atlas(log: Log, selection: number) {
  const { boat: b, data: s } = log,
    k = ISLANDS[selection]
  const detour = selection < 0 ? log.destination : null
  const near = !!k && b.docked?.id === selection
  const main = log.letter?.island === selection
  const active = !!b.target && (!!detour || (log.mark?.kind === 'port' && b.targetIsland === selection))
  const btn = near
    ? main
      ? say.common.deliver
      : say.atlas.explore
    : active
      ? say.atlas.stop
      : detour
        ? say.atlas.follow
        : say.common.setCompass
  const goal = detour ? detour.position : k.berth
  const caption = detour
    ? log.onWatch
      ? say.common.starVoyage + ' · ' + (log.data.stars + 1) + ' / 7'
      : log.mark?.kind === 'field'
        ? say.atlas.field
        : log.mark?.kind === 'bottle'
          ? say.atlas.drifting
          : say.atlas.point
    : k.subtitle
  const path = active ? b.path : route(b, goal)
  const name = detour ? detour.name : k.name
  const selected = near
    ? main
      ? 'deliver'
      : 'visit'
    : active
      ? 'stop'
      : detour
        ? 'close'
        : 'port-' + selection
  const tag = detour ? say.atlas.compass : 'PORT ' + pad(k.id + 1)
  const distance = distanceText(path.length ? distanceAlong(b, path) : dist(b, goal))
  return `<div class="map-view">
 <div class="chart">
  <canvas width="1352" height="1352" aria-label="${say.atlas.canvas}"></canvas>
  ${ISLANDS.map(
    (
      i,
      j,
    ) => `<button class="map-pin ${selection === j ? 'selected' : ''} ${log.letter?.island === j ? 'current' : ''}" data-do="select-${j}" style="${dot(i)}" aria-pressed="${selection === j}">
    <span>${log.letter?.island === j ? icon('Mail', 14) : j < s.chapter ? icon('Check', 14) : ''}${i.name}</span>
  </button>`,
  ).join('')}
  ${BOTTLES.map((p, i) => (s.found.includes(i) ? '' : `<button data-do="bottle-${i}" style="${dot(p)}" class="map-bottle" aria-label="${say.atlas.bottleCompass(i + 1)}" title="${say.atlas.bottleCompassTitle}"><i></i></button>`)).join('')}
  ${detour && log.mark?.kind !== 'bottle' ? '<div class="chart-destination" style="' + dot(goal) + '" aria-label="' + name + '">' + icon('MapPin', 24) + '</div>' : ''}
  <div class="you" style="${dot(b)};--az:${Math.PI - b.yaw}rad">${icon('Navigation', 25, 2.4)}</div>
  <div class="chart-north">N<svg width="27" height="34" viewBox="0 0 20 32"><path d="M10 0l10 21-10-5-10 5z" fill="#b33d2b"/><path d="M10 0v16L0 21Z" fill="#f6674a"/><path d="M10 32L4 19l6-3 6 3z" fill="#1e5061"/></svg></div>
 </div>
 <aside class="chart-list">
  <div class="chart-place">
   <span class="eyebrow">${tag} · ${near ? say.atlas.berthed : distance}</span>
   <h3>${name}</h3><p>${caption}</p>
  </div>
  <div class="map-ports">
    ${ISLANDS.map((i, j) => `<button data-do="select-${j}" class="map-row ${selection === j ? 'selected' : ''}" aria-pressed="${selection === j}"><b>${pad(j + 1)}</b><span>${i.name}</span>${log.letter?.island === j ? icon('Mail', 17) : j < s.chapter ? icon('Check', 15) : ''}<i>${distanceText(dist(b, i.berth))}</i></button>`).join('')}
  </div>
  <div class="chart-actions">
  <button class="button primary" data-do="${selected}">${icon(near ? (main ? 'MailOpen' : 'Anchor') : active ? 'Pause' : 'Compass', 17)}${btn}</button>
  ${near || active || (detour && log.onWatch) ? '' : '<button class="chart-auto" data-do="' + (detour ? 'go' : 'pilot-' + selection) + '">' + icon('Navigation', 14) + ' ' + say.common.autoSail + '</button>'}
  </div>
 </aside>
 <div class="map-key"><span>${icon('Navigation', 15)}${say.atlas.ship}</span><span>${icon('Mail', 15)}${say.atlas.destination}</span><span><i class="flask"></i>${say.atlas.flask}</span><span>${icon('Check', 16)}${say.atlas.delivered}</span></div>
 </div>`
}
export function drawChart(canvas: HTMLCanvasElement, log: Log, selection: number) {
  const c = canvas.getContext('2d')!
  const s = canvas.width / span
  c.setTransform(s, 0, 0, s, canvas.width / 2, canvas.height / 2)
  const rand = random(725)
  c.fillStyle = '#b8dfda'
  c.fillRect(-span / 2, -span / 2, span, span)
  for (let i = 0; i < 480; i++) {
    c.fillStyle = 'rgba(80,144,152,' + rand(0.008, 0.035) + ')'
    c.beginPath()
    c.arc(rand(-169, 169), rand(-169, 169), rand(1, 36), 0, TAU)
    c.fill()
  }
  for (let i = 0; i < 2; i++) {
    c.strokeStyle = '#22718132'
    c.lineWidth = 0.4
    for (let j = -9; j <= 9; j++) {
      c.beginPath()
      c.moveTo(j * 20, -span / 2)
      c.lineTo(j * 20, span / 2)
      c.stroke()
    }
    c.rotate(Math.PI / 2)
  }
  c.rotate(-Math.PI)
  c.strokeStyle = '#27637270'
  c.lineWidth = 0.53
  c.beginPath()
  c.arc(0, 0, RIM - 1.5, 0, TAU)
  c.stroke()
  c.lineWidth = 14
  c.strokeStyle = '#8db4b832'
  c.beginPath()
  c.arc(0, 0, RIM + 5.5, 0, TAU)
  c.stroke()
  for (let i = 0; i < 115; i++) {
    const x = rand(-165, 165),
      y = rand(-165, 165)
    c.strokeStyle = '#fffde878'
    c.lineWidth = 0.732
    c.beginPath()
    c.moveTo(x, y)
    for (let j = 0; j < 4; j++)
      c.quadraticCurveTo(x + j * 2.784 + 1.392, y + 0.935, x + (j + 1) * 2.784, y)
    c.stroke()
  }
  for (const k of REEFS) {
    c.fillStyle = '#70877b'
    c.strokeStyle = '#f7edc0'
    c.lineWidth = 1.196
    c.beginPath()
    c.ellipse(k.x, k.z, k.radius, k.radius * 0.891, rand(0, TAU), 0, TAU)
    c.stroke()
    c.fill()
  }
  for (const k of ISLANDS) {
    c.beginPath()
    for (const p of k.edge) c.lineTo(p.x, p.z)
    c.closePath()
    for (const [color, width] of [
      ['#e0f4e2', 8],
      ['#6fbebb', 5],
      ['#fbe2a1', 3],
    ] as const) {
      c.strokeStyle = color
      c.lineWidth = width
      c.stroke()
    }
    c.fillStyle = k.id === 4 ? '#eea09d' : '#90b364'
    c.fill()
    c.save()
    c.clip()
    for (let i = 0; i < 29; i++) {
      const x = k.x + rand(-1, 1) * k.radius,
        z = k.z + rand(-1, 1) * k.radius
      c.fillStyle = i % 3 === 0 ? '#4972509c' : '#b9ca647e'
      c.beginPath()
      c.arc(x, z, rand(1, 4), 0, TAU)
      c.fill()
    }
    c.restore()
    c.beginPath()
    c.moveTo(k.x, k.z)
    c.lineTo(k.dock.x, k.dock.z)
    c.lineWidth = 2.7
    c.strokeStyle = '#a76a43'
    c.stroke()
  }
  const goal = ISLANDS[selection]?.berth ?? log.destination?.position
  if (!goal) return
  const b = log.boat
  const path = b.target && dist(b.target, goal) < 0.001 ? b.path : route(b, goal)
  c.lineJoin = 'round'
  c.setLineDash([2, 3])
  c.lineCap = 'round'
  c.beginPath()
  c.moveTo(log.boat.x, log.boat.z)
  for (const p of path) c.lineTo(p.x, p.z)
  c.lineWidth = 2.692
  c.strokeStyle = '#ffecd3'
  c.stroke()
  c.lineWidth = 1.553
  c.strokeStyle = '#d7472a'
  c.stroke()
}
