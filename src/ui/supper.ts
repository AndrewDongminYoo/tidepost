import { say } from '../text'
import { asset } from '../assets/public'
import { CHAPTERS } from '../game/mail'
import { icon } from './icons'
import seats from './seats.json'
import './supper.css'

const { guests, lines } = say.supper
export const guestCount = guests.length
export function inscription(i: number) {
  return i >= 0
    ? { sender: guests[i], message: lines[i] }
    : {
        sender: say.common.neighbors,
        message: say.supper.inscription,
      }
}
export function supperPage(selected: number) {
  const name = selected < 0 ? say.supper.title : CHAPTERS[selected].to
  const message = selected < 0 ? say.supper.intro : lines[selected]
  return `<div class="feast">
   <div class="supper-photo">
     <img src="${asset('sprites/supper.webp')}" alt="${say.supper.alt}">
     ${seats.map((p, i) => `<button class="guest" aria-label="${say.supper.story(CHAPTERS[i].to)}" aria-pressed="${selected === i}" data-do="seat-${i}" style="left:${100 * p.x}%;top:${100 * p.y}%"><span>${guests[i]}</span></button>`).join('')}
     <div class="strings" aria-hidden="true">${Array.from({ length: 12 }, (_, i) => `<i style="left:${1 + i * 9}%;top:${4 + 9 * Math.sin((i / 11) * Math.PI)}%;animation-delay:-${i * 0.729}s"></i>`).join('')}</div>
   </div>
   <div class="supper-caption">
      <span class="eyebrow">${say.supper.caption}</span>
      <h3>${name}</h3>
      <p aria-live="polite">${message}</p>
      <div class="turn-page">
        <button type="button" data-do="seat-${selected === -1 ? 6 : selected === 0 ? 7 : selected - 1}" aria-label="${say.supper.previous}">${icon('ChevronLeft', 18)}</button>
        <span>${selected < 0 ? say.supper.hint : say.supper.story(guests[selected]) + ' &nbsp; · &nbsp; ' + (selected + 1) + ' / 7'}</span>
        <button type="button" data-do="seat-${selected === 6 ? 7 : selected + 1}" aria-label="${say.supper.next}">${icon('ChevronRight', 18)}</button>
      </div>
   </div>
  </div>
  <footer>
    <button class="button light" data-do="close">${icon('Ship', 17)} ${say.common.freeVoyage}</button>
    <button class="button light" data-do="stars">${icon('Sparkles', 17)} ${say.common.starVoyage}</button>
    <button class="button primary" data-do="souvenir">${icon('Image', 17)} ${say.supper.souvenir}</button>
  </footer>`
}
