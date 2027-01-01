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
        problem('너무 큰 파일이에요. 4MB 이하의 항해 기록을 선택해 주세요.')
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
        problem('항해 기록을 확인할 수 없어요. 파도우체국에서 저장한 JSON 파일을 골라 주세요.')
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
    <p>이 브라우저에 기록한 항해를 파일 하나로 옮길 수 있어요. 저장한 엽서 원본은 기기의 다운로드 폴더에 남아요.</p>
    <div class="reply"><b>현재 항해</b><p>배달 ${log.data.chapter}/8 · 유리병 ${log.data.found.length}/7 · 관찰 ${log.data.seen.length}/8<br>항해 거리 ${distanceText(log.boat.distance)}</p></div>
    <button class="option" data-do="backup">${icon('Download', 21)}<span><strong>항해 기록 저장</strong><small>배의 위치와 편지, 우표, 관찰 사진을 JSON으로 저장</small></span>${icon('ChevronRight', 18)}</button>
    <button class="option" data-do="restore">${icon('FolderOpen', 21)}<span><strong>파일에서 불러오기</strong><small>기록을 확인하고 원하는 지점에서 이어 가기</small></span>${icon('ChevronRight', 18)}</button>
    <p class="note" role="status">${message}</p>
   </div>
   <footer><button class="button light" data-do="options">${icon('ArrowLeft', 17)} 설정으로</button></footer>`
}
export function confirmTransfer(a: Archive) {
  const v = a.record
  const near = ISLANDS.find((k) => Math.hypot(k.berth.x - v.pos.x, k.berth.z - v.pos.z) < 4.5)
  return `<div class="options-content">
  <p>현재 기록이 아래 항해 기록으로 바뀝니다. 소리와 화면 설정은 이 기기에서 쓰던 대로 유지돼요.</p>
  <div class="reply"><b>${new Date(a.savedAt).toLocaleString('ko-KR')}</b>
  <p>${near ? near.name + ' 부두' : '항해 중'} · ${distanceText(v.distance)}<br>배달 ${v.chapter}/8 · 유리병 ${v.found.length}/7 · 관찰 사진 ${a.photos.length}장</p></div>
  <button class="option" data-do="backup">${icon('Save', 20)}<span><strong>지금 항해도 파일로 보관</strong><small>불러오기 전에 현재 기록 사본을 남겨요.</small></span>${icon('Download', 18)}</button>
  <div class="note" role="status"></div></div>
  <footer><button class="button light" data-do="transfer">취소</button><button class="button primary" data-do="loadVoyage">이 기록으로 이어가기 ${icon('Ship', 18)}</button></footer>`
}
