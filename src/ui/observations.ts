import { say } from '../text'
import { pictureUrl, type Archive } from '../game/archive'
import { FIELD } from '../game/field'
import { type Log } from '../game/log'
import { icon } from './icons'

const PREFIX = 'tidepost-encounter-'
const inMemory = new Map<number, string>()
export function loadPicture(id: number) {
  const copy = inMemory.get(id)
  if (copy) return copy
  try {
    const data = localStorage.getItem(PREFIX + id)
    if (pictureUrl(data)) return data
  } catch {}
  return null
}
export function clearPictures() {
  inMemory.clear()
  for (let i = 0; i < FIELD.length; i++) {
    try {
      localStorage.removeItem(PREFIX + i)
    } catch {}
  }
}
export function restorePictures(photos: Archive['photos']) {
  clearPictures()
  let saved = true
  for (const { id, jpeg } of photos) {
    inMemory.set(id, jpeg)
    try {
      localStorage.setItem(PREFIX + id, jpeg)
    } catch {
      saved = false
    }
  }
  return saved
}
export function contactPrint(src: HTMLCanvasElement, point: { x: number; y: number }, framing = 1) {
  const canvas = document.createElement('canvas')
  canvas.width = 440
  canvas.height = 308
  const c = canvas.getContext('2d')!
  const ratio = src.width / innerWidth
  const w = Math.min(src.width, Math.min(innerWidth * 0.633, 494) * ratio * framing, src.height / 0.7)
  const h = w * 0.7
  const x = Math.min(src.width - w, Math.max(0, point.x * ratio - w / 2))
  const y = Math.min(src.height - h, Math.max(0, point.y * ratio - h / 2))
  c.drawImage(src, x, y, w, h, 0, 0, 440, 308)
  return canvas.toDataURL('image/jpeg', 0.87)
}
export function storePicture(id: number, url: string) {
  inMemory.set(id, url)
  try {
    localStorage.setItem(PREFIX + id, url)
    return true
  } catch {
    return false
  }
}
export function observationList(log: Log) {
  return `<div class="field-notes"><div class="field-intro">${icon('Binoculars', 23)}<p>${say.observations.intro}</p><b>${log.data.seen.length} / ${FIELD.length}</b>
 ${log.data.seen.length ? `<button data-do="album" class="album-link">${icon('Album', 16)} ${say.observations.album}</button>` : ''}</div>
 <div class="gallery">${FIELD.map((f, id) => {
   const seen = log.data.seen.includes(id)
   const picture = seen ? loadPicture(id) : null
   return `<button data-do="field-${id}" class="sighting">
     <span class="thumbnail" style="--shell:${f.color}">${picture ? '<img src="' + picture + '" alt="">' : icon(id === 0 ? 'Wind' : id === 1 ? 'Waves' : id === 5 ? 'Sparkles' : id === 6 ? 'Shell' : id === 7 ? 'Waves' : 'Fish', 32, 1.56)}</span>
     <span>${f.name}</span>
     <small>${seen ? icon('Check', 13) + ' ' + say.common.observed : icon('MapPin', 13) + ' ' + say.observations.clue}</small>
   </button>`
 }).join('')}</div></div>`
}
export function fieldPage(log: Log, id: number) {
  const f = FIELD[id]
  const seen = log.data.seen.includes(id),
    picture = seen ? loadPicture(id) : null
  return `<div class="field-detail">${picture ? '<figure><img src="' + picture + '" alt="' + say.observations.photo(f.name) + '"></figure>' : ''}
 <span class="eyebrow">${f.latin}</span>
 <h3>${f.name}</h3>
 ${seen ? '<p class="writing-notes">' + f.story + '</p>' : ''}
 <div class="reply"><b>${say.observations.place}</b><p>${f.hint}</p></div>
 </div>
 <footer><button class="button light" data-do="tab-field">${say.common.toNotebook}</button><button class="button primary" data-do="spot-${id}">${icon('Compass', 16)} ${say.common.setCompass}</button></footer>`
}
