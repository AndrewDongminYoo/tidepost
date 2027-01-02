import { lang, say } from '../text'
import { albumPage, fillAlbum, printAlbum } from './album'
import { starPage, starLink } from './starbook'
import { travelPage, fillTravel, printTravel } from './travel'
import thirdParty from '../assets/THIRD_PARTY_NOTICES.txt?raw'
import { transferPanel, confirmTransfer } from './transfer'
import type { Archive } from '../game/archive'
import { supperPage } from './supper'
import { asset } from '../assets/public'
import { observationList, fieldPage } from './observations'
import { type Log } from '../game/log'
import { ISLANDS } from '../game/chart'
import { BOTTLES, CHAPTERS, nextPort } from '../game/mail'
import { type Rig } from '../view/camera'
import { escapeHTML, icon, circle, pad, type Icon } from './icons'
import { distanceText } from './hud'
import { cancellation, stamp } from './stamps'
import { atlas, drawChart } from './atlas'
import './dialogs.css'
import './atlas.css'
export type Panel =
  | 'album'
  | 'stars'
  | 'travel'
  | 'credits'
  | 'transfer'
  | 'incoming'
  | 'field'
  | 'letter'
  | 'welcome'
  | 'delivered'
  | 'archive'
  | 'map'
  | 'journal'
  | 'options'
  | 'time'
  | 'help'
  | 'visit'
  | 'collect'
  | 'about'
  | 'ending'
  | 'restart'
type Tabs = 'field' | 'stamps' | 'mail' | 'bottles'
const titles: Record<Panel, [Icon, string]> = {
  album: ['Album', say.panels.album],
  stars: ['Sparkles', say.panels.stars],
  travel: ['Compass', say.panels.travel],
  credits: ['BookOpen', say.panels.credits],
  transfer: ['Save', say.panels.transfer],
  incoming: ['FolderOpen', say.panels.incoming],
  field: ['Binoculars', say.panels.field],
  letter: ['MailOpen', say.panels.letter],
  welcome: ['MailOpen', say.panels.welcome],
  delivered: ['Stamp', say.panels.delivered],
  archive: ['MailOpen', say.panels.archive],
  map: ['Map', say.panels.map],
  journal: ['NotebookTabs', say.panels.journal],
  options: ['Settings2', say.panels.options],
  time: ['Sun', say.panels.time],
  help: ['CircleHelp', say.panels.help],
  visit: ['Anchor', say.panels.visit],
  collect: ['Waves', say.panels.collect],
  about: ['Ship', say.panels.about],
  ending: ['Star', say.panels.ending],
  restart: ['RotateCcw', say.panels.restart],
}
const { trips } = say
function primary(action: string, label: string, ico: Icon = 'ArrowRight', extra = 'primary') {
  return (
    '<button type="button" class="button ' +
    extra +
    '" data-do="' +
    action +
    '">' +
    label +
    ' ' +
    icon(ico, 17) +
    '</button>'
  )
}
const tabs = [
  ['stamps', say.dialogs.tabs.stamps],
  ['mail', say.dialogs.tabs.mail],
  ['bottles', say.dialogs.tabs.bottles],
  ['field', say.dialogs.tabs.field],
] as const
function row(action: string, ico: Icon, title: string, info: string, end: Icon = 'ChevronRight') {
  return `<button class="option" data-do="${action}">${icon(ico, 21)}<span><strong>${title}</strong><small>${info}</small></span>${icon(end, 18)}</button>`
}
function toggle(action: string, ico: Icon, title: string, info: string, on: boolean) {
  return `<button class="option" data-do="${action}" role="switch" aria-checked="${on}">${icon(ico, 21)}<span><strong>${title}</strong><small>${info}</small></span><i class="toggle"></i></button>`
}
function buttons(title: string, action: string, current: string, opts: [string, string, Icon?][]) {
  return `<fieldset><legend>${title}</legend><div class="segments">${opts.map(([name, text, ico]) => `<button type="button" data-do="${action}-${name}" aria-pressed="${current === name}">${ico ? icon(ico, 18) : ''}${text}</button>`).join('')}</div></fieldset>`
}
export class Dialogs {
  current: Panel | null = null
  tab: Tabs = 'stamps'
  selection = 0
  archive = 0
  bottle = 0
  specimen = 0
  seat = -1
  darkSea = false
  incoming: Archive | null = null
  fileMessage = ''
  private host: HTMLElement
  private dlg: HTMLDialogElement
  private focus: HTMLElement | null = null
  private chosenTrip = 0
  constructor(
    private log: Log,
    private cam: Rig,
    private command: (s: string) => void,
  ) {
    this.host = document.querySelector('#popup')!
    this.host.innerHTML = '<dialog id="dialog" aria-labelledby="dialog-title"></dialog>'
    this.dlg = this.host.querySelector('dialog')!
    this.dlg.addEventListener('cancel', (e) => {
      e.preventDefault()
      this.command('close')
    })
    this.dlg.addEventListener('pointerdown', (e) => {
      if (e.target !== this.dlg) return
      const r = this.dlg.getBoundingClientRect()
      if (e.clientX < r.left || e.clientY < r.top || e.clientX > r.right || e.clientY > r.bottom)
        this.command('close')
    })
  }
  close() {
    this.current = null
    this.dlg.close()
    this.dlg.replaceChildren()
    this.focus?.focus({ preventScroll: true })
    this.focus = null
  }
  open(type: Panel, refresh = false) {
    if (type !== 'incoming') this.incoming = null
    if (!this.current) this.focus = document.activeElement as HTMLElement
    const { data: s, boat: b } = this.log
    if (type === 'map' && !refresh) {
      const target = this.log.mark
      this.selection = target ? (target.kind === 'port' ? target.id : -1) : (b.docked?.id ?? 0)
    }
    if (type === 'travel' && !refresh) this.darkSea = this.log.hours >= 19 || this.log.hours < 6
    if (type === 'ending' && !refresh) this.seat = -1
    if (type === 'visit') this.chosenTrip = b.docked?.id ?? 0
    this.current = type
    const [ico, title] = titles[type]
    const body = this.contents(type)
    const focusAction = (document.activeElement as HTMLElement)?.dataset.do
    const scroll = this.dlg.querySelector('.pages')?.scrollTop || 0
    this.dlg.className = 'paper ' + type
    this.dlg.innerHTML = `<div class="rail"></div>
   <div class="sheet-top">
     <h2 id="dialog-title">${icon(ico, 22, 2.2)}${title}</h2>
     <div class="spacer"></div>
     ${type === 'map' && s.mark && !this.log.deliveryCourse ? '<button data-do="unmark" class="journal-route">' + icon('RotateCcw', 15) + (this.log.done ? say.dialogs.clearMark : say.dialogs.routeToLetter) + '</button>' : ''}
     ${type === 'journal' ? '<button class="journal-route" data-do="travel">' + icon('Compass', 17) + ' ' + say.panels.travel + '</button>' : ''}
     ${circle('close', say.common.close, 'X', 'small', 20)}
   </div>
   <div class="pages">${body}</div>`
    if (type === 'album') void fillAlbum(this.dlg, this.log)
    if (type === 'travel') void fillTravel(this.dlg, this.log, this.darkSea)
    if (type === 'map') drawChart(this.dlg.querySelector('canvas')!, this.log, this.selection)
    if (!this.dlg.open) this.dlg.showModal()
    else if (!refresh)
      this.dlg.querySelector<HTMLElement>('.sheet-top [data-do=close]')?.focus({ preventScroll: true })
    if (refresh) {
      this.dlg.querySelector('.pages')!.scrollTop = scroll
      if (focusAction)
        this.dlg
          .querySelector<HTMLElement>('[data-do="' + focusAction + '"]')
          ?.focus({ preventScroll: true })
    } else this.dlg.querySelector('.pages')!.scrollTop = 0
  }
  print() {
    if (this.current === 'travel') void printTravel(this.dlg)
    else if (this.current === 'album') void printAlbum(this.dlg)
  }
  refresh() {
    if (this.current) this.open(this.current, true)
  }
  private contents(type: Panel) {
    const log = this.log,
      { data: s, boat: b } = log
    switch (type) {
      case 'travel':
        return travelPage(log, this.darkSea)
      case 'album':
        return albumPage(log)
      case 'stars':
        return starPage(log)
      case 'transfer':
        return transferPanel(log, this.fileMessage)
      case 'incoming':
        return confirmTransfer(this.incoming!)
      case 'field':
        return fieldPage(this.log, this.specimen)
      case 'map':
        return atlas(log, this.selection)
      case 'welcome':
      case 'letter':
      case 'archive': {
        const i = type === 'archive' ? this.archive : s.chapter
        const l = CHAPTERS[i]
        const k = ISLANDS[l.island]
        const archive = type === 'archive'
        return `<article class="letter-box">
        <div class="letter-head">
         <div><span class="eyebrow">LETTER ${pad(i + 1)} &nbsp;⁄&nbsp; ${k.name}</span>
         <h3>${l.title}</h3></div>
         <div class="postage">${stamp(i)}${archive ? cancellation(k.mark, 'NO. ' + pad(i + 1)) : ''}</div>
        </div>
        <div class="writing"><p>${say.letterTo(l.to)}</p>
         ${l.lines.map((s) => '<p>' + s + '</p>').join('')}
         <p class="sender">— ${l.from}</p>
        </div>
        ${archive ? '<div class="reply"><b>' + l.to + '</b><p>' + l.reply + '</p></div>' : ''}
        </article>
        <footer>${archive ? primary('journal', say.common.toNotebook, 'BookOpen', 'light') : type === 'welcome' ? primary('confirm-' + i, say.common.deliver, 'Send') : primary('course', b.docked?.id === k.id ? say.common.deliver : say.dialogs.compassTo(k.name), 'Compass')}</footer>`
      }
      case 'delivered': {
        const i = s.chapter - 1,
          l = CHAPTERS[i],
          k = ISLANDS[l.island]
        return `<div class="success">
       <div class="collected">${stamp(i)}${cancellation(k.mark, 'NO. ' + pad(i + 1))}</div>
       <span class="eyebrow">${pad(i + 1)} / 08 &nbsp; ${say.dialogs.stampEarned}</span>
       <h3>${l.stamp}</h3>
       <div class="reply"><b>${l.to}</b><p>${l.reply}</p></div>
       <p class="effect">${icon('Sparkles', 16)}${l.effect}</p>
      </div>
      <footer>${primary('close', say.dialogs.stay, 'Anchor', 'light')}${log.done ? primary('ending', say.dialogs.sitDown, 'Star') : primary('course', say.dialogs.compassTo(nextPort(s.chapter).name), 'Compass')}</footer>`
      }
      case 'journal': {
        const stamps = CHAPTERS.map(
          (l, i) => `<button class="keepsake" data-do="archive-${i}" ${i >= s.chapter ? 'disabled' : ''}>
       ${i < s.chapter ? stamp(i) : '<span class="missing">' + pad(i + 1) + '</span>'}
       <span>${i < s.chapter ? l.stamp : ISLANDS[l.island].name}</span></button>`,
        ).join('')
        const mail = CHAPTERS.map((l, i) =>
          i < s.chapter
            ? row('archive-' + i, 'MailOpen', l.title, ISLANDS[l.island].name + ' · ' + l.to)
            : i === s.chapter
              ? row('letter', 'Mail', l.title, say.dialogs.letterNow)
              : '',
        ).join('')
        const bottles = BOTTLES.map((p, i) =>
          s.found.includes(i)
            ? row('read-' + i, 'MailOpen', p.title, p.name)
            : row(
                'bottle-' + i,
                'Waves',
                say.dialogs.driftingLetter(pad(i + 1)),
                say.dialogs.bottleInfo(distanceText(distTo(b, p))),
                'Navigation',
              ),
        ).join('')
        return `<div class="tab-bar">${tabs.map(([key, title]) => `<button data-do="tab-${key}" aria-pressed="${this.tab === key}">${title}</button>`).join('')}</div>
      ${log.done ? starLink(log) : ''}<div class="journal-content">${this.tab === 'stamps' ? '<div class="stamps">' + stamps + '</div>' : this.tab === 'mail' ? mail : this.tab === 'field' ? observationList(log) : bottles}</div>
      <footer class="journal-foot"><div><b>${s.chapter}/8</b> ${say.dialogs.delivered} &nbsp; <b>${s.found.length}/7</b> ${say.dialogs.bottlesLabel} &nbsp; <b>${distanceText(b.distance)}</b></div>${log.done ? primary('ending', say.dialogs.endingAgain, 'Star', 'light') : primary('map', say.dialogs.mapShow, 'Map', 'light')}</footer>`
      }
      case 'collect': {
        const p = BOTTLES[this.bottle]
        return `<article class="letter-box"><div class="letter-head"><div><span class="eyebrow">BOTTLE ${pad(this.bottle + 1)} &nbsp;⁄&nbsp; 07</span>
        <h3>${p.title}</h3></div>${icon('Shell', 47, 1.4)}</div><div class="writing"><p>${p.text}</p><p class="sender">— ${p.name}</p></div></article>
        <footer>${primary('tab-bottles', say.dialogs.notebookShow, 'NotebookTabs', 'light')}${primary('close', say.dialogs.keepSailing, 'Ship')}</footer>`
      }
      case 'visit': {
        const id = this.chosenTrip,
          k = ISLANDS[id]
        return `<div class="island-card"><div class="island-photo"><img src="${asset('sprites/island-' + k.id + '.webp')}" alt="${k.name}"></div><span class="eyebrow">PORT ${pad(id + 1)} · ${k.place}</span>
         <h3>${k.name}</h3>
         <p>${trips[id]}</p></div>
         <footer>${primary('photo', say.dialogs.takePostcard, 'Camera', 'light')}${log.done ? primary('map', say.dialogs.otherIslands, 'Map') : primary('course', say.dialogs.compassTo(nextPort(s.chapter).name), 'Compass')}</footer>`
      }
      case 'time':
        if (log.onWatch)
          return `<div class="options-content">
        <h3>${say.dialogs.calmNight}</h3>
        <p>${say.dialogs.calmNightInfo}</p></div>
        <footer>${primary('unmark', say.common.rest, 'Pause', 'light')}${primary('close', say.dialogs.followStars, 'Star')}</footer>`
        return `<div class="options-content">
      ${buttons(say.dialogs.sky, 'time', s.time, [
        ['auto', say.dialogs.auto, 'Clock3'],
        ['noon', say.dialogs.skyOptions.noon, 'Sun'],
        ['dusk', say.dialogs.skyOptions.dusk],
        ['night', say.dialogs.skyOptions.night, 'Moon'],
      ])}
      ${buttons(say.dialogs.weather, 'air', s.air, [
        ['clear', say.dialogs.weatherOptions.clear, 'Sun'],
        ['rain', say.dialogs.weatherOptions.rain, 'CloudRain'],
        ['snow', say.dialogs.weatherOptions.snow, 'Snowflake'],
      ])}
      ${buttons(say.dialogs.wind, 'wind', s.wind, [
        ['auto', say.dialogs.windOptions.auto, 'Wind'],
        ['calm', say.dialogs.windOptions.calm],
        ['fresh', say.dialogs.windOptions.fresh, 'Waves'],
      ])}
      <p class="note">${say.dialogs.timeNote}</p></div>
      <footer>${primary('close', say.dialogs.backToSailing, 'Ship')}</footer>`
      case 'options':
        return `<div class="options-content">
      ${row('help', 'CircleHelp', say.panels.help, say.dialogs.helpInfo)}
      ${row('time', 'Sun', say.panels.time, say.dialogs.timeInfo)}
      ${toggle('sound', 'Volume2', say.dialogs.sound, say.dialogs.soundInfo, s.sound)}
      ${toggle('music', 'Music2', say.dialogs.music, say.dialogs.musicInfo, s.music)}
      ${toggle('reduced', 'Wind', say.dialogs.reduced, say.dialogs.reducedInfo, s.reduced)}
      ${buttons(
        say.dialogs.graphics(this.cam.light ? say.dialogs.graphicsLightMode : say.dialogs.graphicsFull),
        'mode',
        s.mode,
        [
          ['auto', say.dialogs.auto],
          ['full', say.dialogs.graphicsFull],
          ['light', say.dialogs.graphicsLight],
        ],
      )}
      <p class="note">${say.dialogs.graphicsNote}</p>
      ${buttons(say.dialogs.language, 'lang', lang, [
        ['ko', say.dialogs.languages.ko],
        ['en', say.dialogs.languages.en],
      ])}
      ${row('horn', 'Bell', say.common.horn, say.dialogs.hornInfo)}
      ${row('about', 'Ship', say.dialogs.aboutRow, log.saved ? say.dialogs.aboutInfo : say.dialogs.aboutUnsaved)}
      ${row('transfer', 'Save', say.panels.transfer, say.dialogs.transferInfo)}
      ${row('restart', 'RotateCcw', say.dialogs.restart, say.dialogs.restartInfo)}
      </div>`
      case 'help':
        return `<div class="help-list">
      <p>${say.dialogs.help}</p>
      ${[...say.dialogs.helpRows, ...(this.cam.light ? [] : [say.dialogs.helpTurn]), ...say.dialogs.helpRowsEnd].map(([a, b]) => '<div><strong>' + a + '</strong><span>' + b + '</span></div>').join('')}
      </div><footer>${primary('close', say.dialogs.helpOk, 'Check')}</footer>`
      case 'credits':
        return `<div class="license-note">
      <h3>${say.name}</h3><p>${say.dialogs.credits[0]}</p>
      <p>${say.dialogs.credits[1]}</p>
      <details><summary>${say.dialogs.creditsTerms}</summary><pre>${escapeHTML(thirdParty)}</pre></details></div>
      <footer>${primary('about', say.dialogs.toAbout, 'ArrowLeft', 'light')}${primary('close', say.common.toSea, 'Ship')}</footer>`
      case 'about':
        return `<div class="introduction">
      <img src="${asset('seal.svg')}" width="80" alt=""><h3>${say.name}</h3><span class="eyebrow">${say.brandLine} · 01</span>
      <p>${say.dialogs.about[0]}</p>
      <p>${say.dialogs.about[1]}</p><button class="credit-link" data-do="credits">${say.panels.credits}</button></div>
      <footer>${primary('help', say.panels.help, 'CircleHelp', 'light')}${primary('close', say.common.toSea, 'Ship')}</footer>`
      case 'ending':
        return supperPage(this.seat)
      case 'restart':
        return `<div class="options-content"><p>${say.dialogs.restartWarning(s.chapter, s.found.length, s.seen.length)}</p></div>
     <footer>${primary('options', say.dialogs.cancel, 'ArrowLeft', 'light')}${primary('erase', say.dialogs.erase, 'RotateCcw')}</footer>`
    }
  }
}
function distTo(a: { x: number; z: number }, b: { x: number; z: number }) {
  return Math.hypot(a.x - b.x, a.z - b.z)
}
