import { say } from '../text'
import { packLogbook, readLogbook, MAX_ARCHIVE_BYTES, type Archive } from '../game/archive'
import { Log } from '../game/log'
import { Boat } from '../game/boat'
import { ISLANDS } from '../game/chart'
import { distanceText } from './hud'
import { icon } from './icons'
import { loadPicture, restorePictures } from './observations'

export function storeVoyage(log: Log) {
  log.save()
  const a = packLogbook(log.data, loadPicture)
  const file = new Blob([JSON.stringify(a)], { type: 'application/json' })
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.download = 'Tidepost-' + a.savedAt.slice(0, 10) + '-' + a.record.chapter + '.json'
  link.href = url
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 60000)
}
export function importVoyage(receive: (a: Archive) => void, problem: (message: string) => void) {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.json,application/json'
  input.addEventListener(
    'change',
    async () => {
      const file = input.files?.[0]
      if (!file) return
      if (file.size > MAX_ARCHIVE_BYTES) {
        problem(say.transfer.tooLarge)
        return
      }
      try {
        const a = readLogbook(await file.text())
        for (const photo of a.photos) {
          const img = new Image()
          img.src = photo.jpeg
          await img.decode()
          if (img.naturalWidth !== 440 || img.naturalHeight !== 308) throw Error()
        }
        receive(a)
      } catch {
        problem(say.transfer.unreadable)
      }
    },
    { once: true },
  )
  input.click()
}
export function applyVoyage(log: Log, a: Archive) {
  const v = a.record
  // Preserve settings chosen for this device, including graphics and sound.
  const { sound, music, reduced, mode } = log.data
  Object.assign(log.data, v, { sound, music, reduced, mode })
  Object.assign(log.boat, new Boat(log.data.pos), { distance: v.distance })
  log.compass.sight(log.boat, null, 0)
  log.chorus.reset()
  const photosSaved = restorePictures(a.photos)
  log.save()
  return photosSaved && log.saved
}
export function transferPanel(log: Log, message: string) {
  return `<div class="options-content">
    <p>${say.transfer.intro}</p>
    <div class="reply"><b>${say.transfer.current}</b><p>${say.transfer.counts(log.data.chapter, log.data.found.length, log.data.seen.length, distanceText(log.boat.distance))}</p></div>
    <button class="option" data-do="backup">${icon('Download', 21)}<span><strong>${say.transfer.backup}</strong><small>${say.transfer.backupInfo}</small></span>${icon('ChevronRight', 18)}</button>
    <button class="option" data-do="restore">${icon('FolderOpen', 21)}<span><strong>${say.transfer.restore}</strong><small>${say.transfer.restoreInfo}</small></span>${icon('ChevronRight', 18)}</button>
    <p class="note" role="status">${message}</p>
   </div>
   <footer><button class="button light" data-do="options">${icon('ArrowLeft', 17)} ${say.transfer.toSettings}</button></footer>`
}
export function confirmTransfer(a: Archive) {
  const v = a.record
  const near = ISLANDS.find((k) => Math.hypot(k.berth.x - v.pos.x, k.berth.z - v.pos.z) < 4.5)
  return `<div class="options-content">
  <p>${say.transfer.confirm}</p>
  <div class="reply"><b>${new Date(a.savedAt).toLocaleString(say.locale)}</b>
  <p>${say.transfer.incoming(near ? say.transfer.at(near.name) : say.transfer.atSea, distanceText(v.distance), v.chapter, v.found.length, a.photos.length)}</p></div>
  <button class="option" data-do="backup">${icon('Save', 20)}<span><strong>${say.transfer.keep}</strong><small>${say.transfer.keepInfo}</small></span>${icon('Download', 18)}</button>
  <div class="note" role="status"></div></div>
  <footer><button class="button light" data-do="transfer">${say.dialogs.cancel}</button><button class="button primary" data-do="loadVoyage">${say.transfer.load} ${icon('Ship', 18)}</button></footer>`
}
