import { say } from '../text'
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
    ? say.travel.trimmed
    : older
      ? say.travel.older
      : log.boat.distance < 1
        ? say.travel.first
        : say.travel.keep
  return `<div class="travel-view">
   <div class="travel-paper"><canvas width="1800" height="2400" aria-label="${say.travel.canvas}"></canvas></div>
   <div class="travel-data">
    <span class="eyebrow">TIDEPOST · SEA LOG</span>
    <h3>${say.travel.title}</h3>
    <p>${hint}</p>
    <dl>
     <div><dt>${say.common.totalDistance}</dt><dd>${distanceText(log.boat.distance)}</dd></div>
     <div><dt><i></i>${say.travel.hand}</dt><dd>${distanceText(hand)}</dd></div>
     <div><dt><i class="powered"></i>${say.common.autoSail}</dt><dd>${distanceText(pilot)}</dd></div>
    </dl>
    <div class="travel-switch" role="group" aria-label="${say.travel.sea}">
       <button aria-pressed="${!dark}" data-do="ink-day">${icon('Sun', 17)} ${say.travel.day}</button>
       <button aria-pressed="${dark}" data-do="ink-night">${icon('Moon', 17)} ${say.travel.night}</button>
    </div>
    <button class="button primary" data-do="printChart" disabled>${icon('Download', 17)} ${say.travel.save}</button>
    <p class="note" role="status">${say.travel.working}</p>
    <button data-do="journal" class="back-journal">${icon('ChevronLeft', 15)} ${say.common.toNotebook}</button>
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
    note.textContent = say.travel.failed
  }
}
export async function printTravel(panel: HTMLDialogElement) {
  const btn = panel.querySelector<HTMLButtonElement>('[data-do=printChart]')!
  if (btn.disabled) return
  const note = panel.querySelector<HTMLElement>('[role=status]')!
  btn.disabled = true
  try {
    if (!(await downloadCanvas(panel.querySelector('canvas')!, say.travel.file + Date.now())))
      throw Error()
    note.textContent = say.common.pngStarted
  } catch {
    note.textContent = say.travel.saveFailed
  } finally {
    btn.disabled = false
  }
}
