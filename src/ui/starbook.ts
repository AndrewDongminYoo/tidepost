import { say } from '../text'
import type { Log } from '../game/log'
import { LIGHTS, SKY_POINTS, FLIPPER, WHALE_OUTLINE, SPRAY } from '../game/constellation'
import { random } from '../game/math'
import { icon } from './icons'
import { stamp } from './stamps'
import './starbook.css'

export function starLink(log: Log) {
  return `<button class="star-link" data-do="stars"><span>${icon('Sparkles', 18)} ${say.common.starVoyage}</span>
 <span>${log.tailStar ? say.stars.stampName : log.data.stars ? say.stars.continueCount(log.data.stars) : say.stars.title} ${icon('ChevronRight', 14)}</span></button>`
}

function whaleChart(count: number) {
  const rand = random(1057)
  const stars = SKY_POINTS
  const sky = Array.from({ length: 90 }, () => {
    const x = rand(9, 411),
      y = rand(6, 155),
      r = rand(0.32, 1.48)
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffebc6" opacity="${rand(0.25, 0.91)}"/>`
  }).join('')
  const links = stars
    .map(([x, y], i) => {
      const visited = i < count
      const [a, b] = stars[i - 1] ?? [x, y]
      return `<path d="M${a} ${b}L${x} ${y}" stroke="${visited ? '#ffedae' : '#b1e0eb'}" stroke-opacity="${visited ? 0.92 : 0.575}" stroke-width="1.55" stroke-dasharray="${visited ? 'none' : '2 4'}" />`
    })
    .join('')
  const beacons = stars
    .map(([x, y], i) => {
      const visited = i < count,
        next = i === count
      const color = visited ? '#ffe5a1' : next ? '#ffbd6a' : '#b1e0eb'
      return `<g transform="translate(${x} ${y})">
     ${visited ? `<circle r="23" fill="url(#star-bloom)"/>` : ''}
     ${next ? `<circle r="12" fill="none" stroke="${color}" stroke-width="1.4"/>` : ''}
     <path fill="${color}" opacity="${next || visited ? 1 : 0.62}" d="M0-11C1-3 2-1 9 0 2 1 1 2 0 11-1 2-2 1-9 0-2-1-1-3 0-11"/>
     <circle r="1.95" fill="#fff9dc"/></g>`
    })
    .join('')
  const foam = Array.from({ length: 19 }, (_, i) => {
    const x = rand(0, 360),
      y = rand(160, 198),
      w = rand(5, 31)
    return `<path d="M${x} ${y}h${w}" stroke="${i % 4 === 0 ? '#ffe6aa' : '#8ad8e2'}" opacity="${rand(0.4, 0.93)}" stroke-linecap="round" stroke-width="${rand(1, 2)}"/>`
  }).join('')
  return `<svg class="star-chart" viewBox="0 0 420 200" aria-label="${say.stars.chart(count)}" role="img">
 <defs>
   <linearGradient id="star-sky" x2="0" y2="1"><stop stop-color="#142744"/><stop offset=".74" stop-color="#365888"/><stop offset="1" stop-color="#d89fa4"/></linearGradient>
   <linearGradient id="star-dip" x2="0" y2="1"><stop stop-color="#32718b"/><stop offset="1" stop-color="#153550"/></linearGradient>
   <radialGradient id="star-bloom"><stop stop-color="#fff5aa" stop-opacity=".72"/><stop offset="1" stop-color="#ffaa42" stop-opacity="0"/></radialGradient>
 </defs>
 <rect width="420" height="200" fill="url(#star-sky)"/>${sky}
 <path d="M387 26a15 15 0 1 1-21 18 18 18 0 1 0 21-18" fill="#fff1b4"/>
 <path d="M0 154l20-14 22-3 14 9 13 1 32 11 211 3 33-13 16 1 19-11 27-5 13 5v28H0" fill="#284468"/>
 <path d="M0 151q29-2 69 4t134 0 112 1 105-5v49H0" fill="url(#star-dip)"/>${foam}
 <g fill="#ffeab6" opacity=".86"><rect x="365" y="158" width="27" height="2" rx="1"/><rect x="371" y="163" width="19" height="2" rx="1"/><rect x="374" y="169" width="8" height="2" rx="1"/><rect x="370" y="176" width="11" height="1.6" rx=".8"/></g>
 <g stroke="#b1e0eb" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">
 <path d="${WHALE_OUTLINE}" fill="#3c84a7" fill-opacity=".57"/>
 <path d="M350 108q-41 27-96 20-88 4-136-22 50 40 134 36 68 2 98-34" fill="#a0deeb" opacity=".62" stroke="none"/>
 <path d="${FLIPPER}" fill="#4887a9"/>
 <path d="${SPRAY}" fill="none"/>
 </g>
 ${links}${beacons}
 </svg>`
}

export function starPage(log: Log) {
  const count = log.data.stars,
    found = log.tailStar,
    watch = log.onWatch
  const label = found ? say.stars.found : count ? say.stars.next(LIGHTS[count].name) : say.stars.reply
  const message = found ? say.stars.foundLetter : say.stars.letter
  const handle = found ? 'starPhoto' : watch ? (log.callStar ? 'horn' : 'close') : 'followStars'
  const button = found
    ? say.stars.photo
    : watch && log.callStar
      ? say.common.horn
      : count || watch
        ? say.stars.continue
        : say.stars.start
  const info = found ? say.stars.foundInfo : watch && log.callStar ? say.stars.lastInfo : say.stars.info
  return `<div class="star-letter">
 ${whaleChart(count)}
 <div class="star-counter"><b>${label}</b><span>${icon('Star', 15)} ${count} / 7</span></div>
 ${found ? stamp(8) : ''}<p>${message}</p><p class="signature">― ${found ? say.stars.foundSender : say.stars.sender}</p>
 <p class="note">${info}</p></div>
 <footer>
 <button class="button light" data-do="${watch ? 'unmark' : 'close'}">${watch ? say.common.rest : say.common.toSea}</button>
 <button class="button primary" data-do="${handle}">${icon(found ? 'Camera' : watch && log.callStar ? 'Bell' : 'Compass', 17)}${button}</button>
 </footer>`
}
