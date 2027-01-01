import { type Log } from '../game/log'
import { distanceText } from './hud'
import { icon } from './icons'
import { paintChart } from './chart-print'
import { downloadCanvas } from './print'
import './travel.css'

export function travelPage(log: Log, dark: boolean) {
  const { hand, pilot, trimmed } = log.data.trail
  const older = log.boat.distance - hand - pilot > 0.1
  const hint = trimmed
    ? '최근 항로를 그렸어요. 거리와 우표는 항해를 시작한 날부터 쌓인 기록입니다.'
    : older
      ? '이전 버전의 항해는 총거리에만 포함돼요. 지금부터 지나온 길을 그려 드릴게요.'
      : log.boat.distance < 1
        ? '첫 항해를 떠나면 이 지도에 선장님의 길이 그려집니다.'
        : '지나온 길과 모은 우표를 한 장의 그림으로 간직하세요.'
  return `<div class="travel-view">
   <div class="travel-paper"><canvas width="1800" height="2400" aria-label="지나온 항로와 우표가 담긴 항해도"></canvas></div>
   <div class="travel-data">
    <span class="eyebrow">TIDEPOST · SEA LOG</span>
    <h3>우편선이 지나온 길</h3>
    <p>${hint}</p>
    <dl>
     <div><dt>총 항해 거리</dt><dd>${distanceText(log.boat.distance)}</dd></div>
     <div><dt><i></i>직접 조종</dt><dd>${distanceText(hand)}</dd></div>
     <div><dt><i class="powered"></i>자동 항해</dt><dd>${distanceText(pilot)}</dd></div>
    </dl>
    <div class="travel-switch" role="group" aria-label="바다 색">
       <button aria-pressed="${!dark}" data-do="ink-day">${icon('Sun', 17)} 낮바다</button>
       <button aria-pressed="${dark}" data-do="ink-night">${icon('Moon', 17)} 밤바다</button>
    </div>
    <button class="button primary" data-do="printChart" disabled>${icon('Download', 17)} 항해도 저장</button>
    <p class="note" role="status">지도를 그리고 있어요…</p>
    <button data-do="journal" class="back-journal">${icon('ChevronLeft', 15)} 수첩으로</button>
   </div>
 </div>`
}
export async function fillTravel(panel: HTMLDialogElement, log: Log, dark: boolean) {
  const canvas = panel.querySelector('canvas')!
  const btn = panel.querySelector<HTMLButtonElement>('[data-do=printChart]')!
  const note = panel.querySelector<HTMLElement>('[role=status]')!
  try {
    await paintChart(canvas, log, dark)
    btn.disabled = false
    note.textContent = 'PNG  ·  1800 × 2400'
  } catch {
    note.textContent = '지도를 그리지 못했어요. 수첩에서 다시 열어 주세요.'
  }
}
export async function printTravel(panel: HTMLDialogElement) {
  const btn = panel.querySelector<HTMLButtonElement>('[data-do=printChart]')!
  if (btn.disabled) return
  const note = panel.querySelector<HTMLElement>('[role=status]')!
  btn.disabled = true
  try {
    if (!(await downloadCanvas(panel.querySelector('canvas')!, 'Tidepost-항해도-' + Date.now())))
      throw Error()
    note.textContent = 'PNG 다운로드를 시작했습니다.'
  } catch {
    note.textContent = '그림을 저장할 수 없어요.'
  } finally {
    btn.disabled = false
  }
}
