import { say } from '../text'
import { ISLANDS } from '../game/chart'
import { CHAPTERS } from '../game/mail'
import { pad } from './icons'

const motifs = [
  `<g transform="translate(0 1)">
   <path fill="#fdf8d8" d="M27 63l5-32h14l5 32z"/>
   <path d="M32 32h14l1 8H31zm-2 15h18l1 8H29z" fill="#e24b32"/>
   <path fill="#973b2c" opacity=".22" d="M43 31h3l5 32h-8z"/>
   <path fill="#234757" d="M27 29h24l-5 5H32zm4-10h16v10H31zm6 24h3v4h-3zm-1 12h5v8h-5z"/>
   <path fill="#ffe983" d="M33 20h5v7h-5zm7 0h5v7h-5z"/>
   <path fill="#e7462c" d="M29 19l10-7 10 7z"/>
   <path d="M39 13V8M28 29v-5h22v5" fill="none" stroke="#234757" stroke-width="1.5"/>
   <path fill="#235d55" d="M0 65l17-6 2-9 5 8 6 2 5 5 15-3 6-9 6 9 16 5v6H0z"/>
 </g>`,
  `<path fill="#edb13a" d="M0 64Q22 48 84 60v13H0z"/><path fill="#ffebbb" d="M28 65l5-32h14l6 32z"/>
 <path fill="#216a78" d="M27 36l12-12 13 12ZM37 56h7v10h-7z"/>
 <g transform="rotate(32 40 38)" fill="#fef9db" stroke="#844d2c" stroke-width="1">
 ${[0, 90, 180, 270].map((a) => '<path d="M40 38v-27h6v18h-6" transform="rotate(' + a + ' 40 38)"/>').join('')}</g>
 <circle cx="40" cy="38" r="3" fill="#d8492d"/>`,
  `<path d="M38 33Q28 14 54 13" stroke="#594628" stroke-width="4" fill="none"/>
 <path fill="#287751" d="M39 27Q47 10 69 24Q53 38 39 27M36 26Q15 25 13 10Q32 9 36 26"/>
 <ellipse fill="#f98b19" cx="38" cy="47" rx="23" ry="21"/>
 <path d="M25 41q2-6 9-6" stroke="#ffe477" fill="none" stroke-width="4" stroke-linecap="round"/>
 <path d="M33 27l9 4 3-6" fill="#236443"/>`,
  `<path d="M41 58Q12 57 18 29Q23 19 38 38Q53 19 63 26Q63 47 44 53L51 66H29Z" fill="#1c5277"/>
 <path d="M0 57q17-7 36 1t43-1v17H0z" fill="#458eb0"/><path d="M1 62q14-6 35 1t43-1" fill="none" stroke="#e6ffff" stroke-width="2.3"/>
 <path d="M16 38q-3-2-9 2M55 18q6-9 12-5" fill="none" stroke="#fff" stroke-width="2"/>`,
  `<g fill="#ffaaa6" transform="translate(39 39)">
 ${[0, 72, 144, 216, 288].map((a) => '<path d="M0 0C-19-5-15-26-3-24L0-20 4-25Q20-15 0 0" transform="rotate(' + a + ')"/>').join('')}
 <circle r="7" fill="#f6b642"/>
 ${[0, 72, 144, 216, 288].map((a) => '<circle r="2" cy="-9" fill="#a93b47" transform="rotate(' + a + ')"/>').join('')}</g>`,
  `<path fill="#ffe5a5" d="M48 18a21 21 0 1 0 11 36A24 24 0 0 1 48 18"/>
 <path fill="#faf6ed" d="M26 11l2 5 6 2-6 1-2 6-2-6-5-1 5-2zm29 15 2 7 7 2-7 2-2 7-2-7-7-2 7-2z"/>
 <path fill="#ffc474" d="M6 56h15l-6 8H6zm50-42h6l-3 5z"/>`,
  `<path fill="#f8d48e" d="M19 36h42v29H19z"/><path fill="#dd5234" d="M13 39l27-20 26 20zm21 10h12v16H34z"/>
 <path fill="#24505c" d="M23 47h7v10h-7zm27 0h7v10h-7z"/>
 <rect x="33" y="32" width="14" height="9" fill="#fff4d7"/><path d="M33 32l7 6 7-6" stroke="#db4b35" fill="none" stroke-width="2"/>`,
  `<g transform="rotate(-14 39 41)">
 <rect x="14" y="23" width="50" height="36" rx="4" fill="#f05636"/>
 <path stroke="#fdf5db" d="M15 26l24 18 24-18M15 56l18-16m12 0 18 16" fill="none" stroke-width="3"/>
 <circle cx="39" cy="43" r="5" fill="#a93025"/>
 </g>`,
  `<path d="M6 57q16-6 35-2t33-2v18H6" fill="#257593"/>
 <g fill="#ffdf96"><path d="M34 9q0 9 7 9-7 0-7 8 0-8-7-8 7 0 7-9M57 37q0 6 5 6-5 0-5 6 0-6-5-6 5 0 5-6"/>
 <circle cx="21" cy="31" r="1.3"/><circle cx="50" cy="22" r="1.7"/><circle cx="64" cy="13" r="1.35"/></g>
 <path d="M13 28q9-3 14 12Q48 21 61 37q10 13-9 19-16 6-27-10-8 0-14-6 7-3 11-1Q15 38 13 28" fill="#83cbd6"/>
 <path d="M63 46q-19 15-36-2c11 21 34 15 36 2" fill="#fff1c1"/>
 <path d="M38 46q7 3-4 13 13-2 12-11" fill="#429cbf"/>
 <circle cx="52" cy="43" r="1.82" fill="#142548"/>
 <path d="M42 63h17m-10-3h9M17 55h10m-5 4h6" stroke="#ffdd8e" stroke-linecap="round" stroke-width="1.41"/>`,
]
const background = [
  '#71becf',
  '#8dc4bc',
  '#ffebaa',
  '#93d4d6',
  '#fff0d3',
  '#47507b',
  '#88c8c8',
  '#93c8bb',
  '#203660',
]
export function stampSVG(id: number) {
  const accent = id === 8 ? '#334976' : id === 7 ? '#b14430' : ISLANDS[id].hue
  const dots =
    [...Array(10)]
      .map(
        (_, i) =>
          '<circle cy="0" cx="' +
          (4 + i * 8) +
          '" r="1.6"/><circle cy="96" cx="' +
          (4 + i * 8) +
          '" r="1.6"/>',
      )
      .join('') +
    [...Array(12)]
      .map(
        (_, i) =>
          '<circle cx="0" cy="' +
          (4 + i * 8) +
          '" r="1.6"/><circle cx="80" cy="' +
          (4 + i * 8) +
          '" r="1.6"/>',
      )
      .join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="288" viewBox="0 0 80 96">
 <defs><mask id="dots"><rect width="80" height="96" fill="white"/><g fill="black">${dots}</g></mask></defs>
 <g mask="url(#dots)">
 <path d="M0 0h80v96H0z" fill="#fff8e4"/>
 <rect x="5.5" y="5.5" width="69" height="85" fill="${background[id]}" stroke="${accent}"/>
 ${id < 2 || id === 6 ? `<circle cx="57" cy="21" r="9" fill="#ffcf5a"/><path fill="#f7f4d5" d="M6 33q3-5 8-4 2-7 9-3 5 2 5 7zM46 51q6-7 12-6 8-7 16 2v4z"/><path d="M6 62q18-5 36 0t32-1v13H6" fill="#2a8a93"/>` : ''}
 <svg x="6" y="6" width="68" height="65" viewBox="6 6 68 65" overflow="hidden">${motifs[id]}</svg>
 <path d="M6 69q12-3 23 0t21 0 24 0" fill="none" stroke="#fef4cb" stroke-width="1.74"/>
 <path fill="${accent}" d="M5 72h70v19H5z"/>
 <text x="40" y="84.7" fill="#fff7df" font-family="sans-serif" text-anchor="middle" font-size="8.4" letter-spacing="1.2" font-weight="bold">TIDE ${pad(id + 1)}</text>
 </g></svg>`
}
export const stamps = Array.from(
  { length: CHAPTERS.length + 1 },
  (_, id) => 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(stampSVG(id)),
)
export const stamp = (i: number, cls = 'stamp') =>
  '<img draggable="false" class="' +
  cls +
  '" src="' +
  stamps[i] +
  '" alt="' +
  say.stampAlt(CHAPTERS[i]?.stamp ?? say.stars.stamp) +
  '">'
export const cancellation = (name: string, date: string) =>
  `<svg class="postmark" viewBox="0 0 140 80" fill="none" aria-hidden="true"><g stroke="currentColor" stroke-width="1.4"><circle cx="39" cy="40" r="35"/><circle cx="39" cy="40" r="32" stroke-width=".68"/><path d="M9 31h60M9 49h60"/>${[26, 34, 42, 50].map((y) => '<path d="M76 ' + y + 'q14-9 30 0t30 0"/>').join('')}</g><text x="39" y="24" fill="currentColor" font-size="${Math.min(10, 84 / name.length)}" text-anchor="middle" font-weight="800">${name}</text><text x="39" y="44.6" font-size="12" font-weight="800" text-anchor="middle" fill="currentColor">${date}</text><text x="39" y="62" fill="currentColor" font-size="9" text-anchor="middle" font-weight="800">TIDEPOST</text></svg>`
