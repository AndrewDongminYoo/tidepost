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
  album: ['Album', '바다 사진첩'],
  stars: ['Sparkles', '꼬리별을 찾아서'],
  travel: ['Compass', '나의 항해도'],
  credits: ['BookOpen', '제작과 라이선스'],
  transfer: ['Save', '항해 기록 옮기기'],
  incoming: ['FolderOpen', '기록 확인'],
  field: ['Binoculars', '바다 관찰 일지'],
  letter: ['MailOpen', '배달할 편지'],
  welcome: ['MailOpen', '도착한 편지'],
  delivered: ['Stamp', '배달 완료'],
  archive: ['MailOpen', '지난 편지'],
  map: ['Map', '항해 지도'],
  journal: ['NotebookTabs', '우편 수첩'],
  options: ['Settings2', '항해 설정'],
  time: ['Sun', '시간과 날씨'],
  help: ['CircleHelp', '조작 방법'],
  visit: ['Anchor', '섬에 머물기'],
  collect: ['Waves', '유리병 편지'],
  about: ['Ship', '파도우체국'],
  ending: ['Star', '일곱 섬의 저녁 식탁'],
  restart: ['RotateCcw', '항해를 처음부터'],
}
const trips = [
  '불빛은 섬과 섬 사이에서 건네는 인사입니다. 해가 지면 등대가 바다 위로 긴 인사를 보냅니다.',
  '바람이 가장 먼저 도착하는 섬입니다. 보리 이삭 사이에 서면 배 한 척이 밀밭을 가로지르는 소리가 납니다.',
  '귤을 차곡차곡 쌓아 둔 가게에서 껍질을 말립니다. 바닷바람을 타고 옆 섬까지 냄새가 갑니다.',
  '아침부터 관측소 라디오에 노랫소리가 들립니다. 멀리 떨어진 고래의 인사입니다. 이곳에서 뱃고동을 한번 울려 보세요.',
  '섬의 유일한 학교입니다. 종이 칠 때마다 꽃잎이 떨어져 종소리가 분홍색이라고 믿는 아이들이 있습니다.',
  '낮에는 문을 닫고 해가 지면 문을 엽니다. 다른 섬이 모두 잠들 무렵이 천문대의 출근 시간입니다.',
  '이곳의 우편번호는 모두 일곱 자리입니다. 첫 숫자는 섬, 그다음 여섯 자리는 어제와 다른 파도의 수입니다.',
]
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
  ['stamps', '그림 우표'],
  ['mail', '배달 기록'],
  ['bottles', '유리병 편지'],
  ['field', '관찰 일지'],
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
     ${type === 'map' && s.mark && !this.log.deliveryCourse ? '<button data-do="unmark" class="journal-route">' + icon('RotateCcw', 15) + (this.log.done ? '표시 지우기' : '배달지 안내') + '</button>' : ''}
     ${type === 'journal' ? '<button class="journal-route" data-do="travel">' + icon('Compass', 17) + ' 나의 항해도</button>' : ''}
     ${circle('close', '닫기', 'X', 'small', 20)}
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
         <div class="postage">${stamp(i)}${archive ? cancellation(k.name, 'NO. ' + pad(i + 1)) : ''}</div>
        </div>
        <div class="writing"><p>To. ${l.to}</p>
         ${l.lines.map((s) => '<p>' + s + '</p>').join('')}
         <p class="sender">— ${l.from}</p>
        </div>
        ${archive ? '<div class="reply"><b>' + l.to + '</b><p>' + l.reply + '</p></div>' : ''}
        </article>
        <footer>${archive ? primary('journal', '수첩으로', 'BookOpen', 'light') : type === 'welcome' ? primary('confirm-' + i, '편지 전하기', 'Send') : primary('course', b.docked?.id === k.id ? '편지 전하기' : k.name + ' 나침반 설정', 'Compass')}</footer>`
      }
      case 'delivered': {
        const i = s.chapter - 1,
          l = CHAPTERS[i],
          k = ISLANDS[l.island]
        return `<div class="success">
       <div class="collected">${stamp(i)}${cancellation(k.name, 'NO. ' + pad(i + 1))}</div>
       <span class="eyebrow">${pad(i + 1)} / 08 &nbsp; 우표 획득</span>
       <h3>${l.stamp}</h3>
       <div class="reply"><b>${l.to}</b><p>${l.reply}</p></div>
       <p class="effect">${icon('Sparkles', 16)}${l.effect}</p>
      </div>
      <footer>${primary('close', '더 머물기', 'Anchor', 'light')}${log.done ? primary('ending', '식탁에 앉기', 'Star') : primary('course', nextPort(s.chapter).name + ' 나침반 설정', 'Compass')}</footer>`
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
              ? row('letter', 'Mail', l.title, '지금 배달할 편지')
              : '',
        ).join('')
        const bottles = BOTTLES.map((p, i) =>
          s.found.includes(i)
            ? row('read-' + i, 'MailOpen', p.title, p.name)
            : row(
                'bottle-' + i,
                'Waves',
                '떠도는 편지 ' + pad(i + 1),
                distanceText(distTo(b, p)) + ' · 나침반 설정',
                'Navigation',
              ),
        ).join('')
        return `<div class="tab-bar">${tabs.map(([key, title]) => `<button data-do="tab-${key}" aria-pressed="${this.tab === key}">${title}</button>`).join('')}</div>
      ${log.done ? starLink(log) : ''}<div class="journal-content">${this.tab === 'stamps' ? '<div class="stamps">' + stamps + '</div>' : this.tab === 'mail' ? mail : this.tab === 'field' ? observationList(log) : bottles}</div>
      <footer class="journal-foot"><div><b>${s.chapter}/8</b> 배달 &nbsp; <b>${s.found.length}/7</b> 유리병 &nbsp; <b>${distanceText(b.distance)}</b></div>${log.done ? primary('ending', '결말 다시 보기', 'Star', 'light') : primary('map', '지도 보기', 'Map', 'light')}</footer>`
      }
      case 'collect': {
        const p = BOTTLES[this.bottle]
        return `<article class="letter-box"><div class="letter-head"><div><span class="eyebrow">BOTTLE ${pad(this.bottle + 1)} &nbsp;⁄&nbsp; 07</span>
        <h3>${p.title}</h3></div>${icon('Shell', 47, 1.4)}</div><div class="writing"><p>${p.text}</p><p class="sender">— ${p.name}</p></div></article>
        <footer>${primary('tab-bottles', '수첩 보기', 'NotebookTabs', 'light')}${primary('close', '계속 항해', 'Ship')}</footer>`
      }
      case 'visit': {
        const id = this.chosenTrip,
          k = ISLANDS[id]
        return `<div class="island-card"><div class="island-photo"><img src="${asset('sprites/island-' + k.id + '.webp')}" alt="${k.name}"></div><span class="eyebrow">PORT ${pad(id + 1)} · ${k.place}</span>
         <h3>${k.name}</h3>
         <p>${trips[id]}</p></div>
         <footer>${primary('photo', '엽서 찍기', 'Camera', 'light')}${log.done ? primary('map', '다른 섬으로', 'Map') : primary('course', nextPort(s.chapter).name + ' 나침반 설정', 'Compass')}</footer>`
      }
      case 'time':
        if (log.onWatch)
          return `<div class="options-content">
        <h3>별이 보이는 밤</h3>
        <p>별을 찾는 동안은 맑고 잔잔한 밤이 이어집니다. 별빛 항해를 쉬면 원래 설정으로 돌아가요. 찾은 별은 우편 수첩에 남아요.</p></div>
        <footer>${primary('unmark', '잠시 쉬기', 'Pause', 'light')}${primary('close', '별 따라가기', 'Star')}</footer>`
        return `<div class="options-content">
      ${buttons('하늘빛', 'time', s.time, [
        ['auto', '자동', 'Clock3'],
        ['noon', '한낮', 'Sun'],
        ['dusk', '노을'],
        ['night', '밤', 'Moon'],
      ])}
      ${buttons('날씨', 'air', s.air, [
        ['clear', '맑음', 'Sun'],
        ['rain', '비', 'CloudRain'],
        ['snow', '눈', 'Snowflake'],
      ])}
      ${buttons('바람과 파도', 'wind', s.wind, [
        ['auto', '변화', 'Wind'],
        ['calm', '잔잔하게'],
        ['fresh', '세차게', 'Waves'],
      ])}
      <p class="note">맑은 밤에 파도가 잦아들면 별빛이 바다에 비칩니다. 하늘빛을 자동으로 두면 항해 중 약 9분마다 하루가 지나갑니다.</p></div>
      <footer>${primary('close', '항해로 돌아가기', 'Ship')}</footer>`
      case 'options':
        return `<div class="options-content">
      ${row('help', 'CircleHelp', '조작 방법', '방향키로 조종 · H 키로 뱃고동')}
      ${row('time', 'Sun', '시간과 날씨', '한낮, 노을, 밤과 바다의 날씨')}
      ${toggle('sound', 'Volume2', '소리', '바다와 배의 소리', s.sound)}
      ${toggle('music', 'Music2', '배경 음악', '낮과 밤에 다른 곡이 흘러요', s.music)}
      ${toggle('reduced', 'Wind', '움직임 줄이기', '화면 전환과 장식 효과 최소화', s.reduced)}
      ${buttons('그래픽 · 현재 ' + (this.cam.light ? '경량 모드' : '실시간 3D'), 'mode', s.mode, [
        ['auto', '자동'],
        ['full', '실시간 3D'],
        ['light', '경량'],
      ])}
      <p class="note">변경하면 저장한 위치에서 다시 시작합니다. 실시간 3D는 시점 회전과 건물 애니메이션을 지원합니다.</p>
      ${row('horn', 'Bell', '뱃고동 울리기', '근처 바다에 인사하기')}
      ${row('about', 'Ship', '파도우체국 소개', log.saved ? '이 브라우저에 자동 저장 중' : '저장소를 사용할 수 없어 이번 항해만 유지됩니다.')}
      ${row('transfer', 'Save', '항해 기록 옮기기', '파일로 저장하거나 다른 기기에서 이어가기')}
      ${row('restart', 'RotateCcw', '처음부터 다시 시작', '현재 항해 기록 초기화')}
      </div>`
      case 'help':
        return `<div class="help-list">
      <p>나침반의 남색 화살표가 배의 앞머리예요. 붉은 바늘과 방향을 맞추고 앞으로 나아가세요. 암초 앞에서는 바늘이 돌아갈 길을 먼저 알려 줍니다. 부두에 멈추면 편지를 전할 수 있어요.</p>
      ${[['앞으로 · 후진', '↑ ↓ 또는 W S'], ['왼쪽 · 오른쪽', '← → 또는 A D'], ['손으로 조종', '바다를 밀고 있기'], ['나침반 설정', '바다나 섬 누르기'], ['자동 항해', '지도 · 항해 중 배달표'], ['정지', '우편선 누르기 · 스페이스'], ['배달 · 유리병 줍기', 'E · 화면 버튼'], ['고래에게 인사', 'H · 뱃고동 울리기'], ['지도 · 수첩 · 사진', 'M · J · P'], ['확대 · 축소', '두 손가락 · 휠 · + / −'], ...(this.cam.light ? [] : [['시점 회전', '오른쪽 드래그 · 두 손가락']]), ['시점 초기화', '0'], ['소리 · 닫기', 'V · Esc']].map(([a, b]) => '<div><strong>' + a + '</strong><span>' + b + '</span></div>').join('')}
      </div><footer>${primary('close', '알겠어요', 'Check')}</footer>`
      case 'credits':
        return `<div class="license-note">
      <h3>파도우체국</h3><p>섬과 우편선, 우표는 이 항해를 위해 직접 만든 입체 모형과 그림입니다. 음악과 바다의 소리는 OpenAI Sound로 만들었습니다.</p>
      <p>Three.js와 Lucide를 사용했습니다. 글꼴은 프리텐다드, 도현, 감자꽃, 고운바탕, Nunito입니다.</p>
      <details><summary>오픈 소스 및 글꼴 이용 조건</summary><pre>${escapeHTML(thirdParty)}</pre></details></div>
      <footer>${primary('about', '소개로', 'ArrowLeft', 'light')}${primary('close', '바다로', 'Ship')}</footer>`
      case 'about':
        return `<div class="introduction">
      <img src="${asset('seal.svg')}" width="80" alt=""><h3>파도우체국</h3><span class="eyebrow">TIDEPOST · 01</span>
      <p>폭풍이 지나간 아침, 일곱 섬의 시계가 조금씩 어긋났습니다. 우편선에 실린 첫 편지를 등대지기에게 전해 주세요.</p>
      <p>바다에 떠다니는 유리병을 찾아도 좋고, 마음에 드는 풍경으로 나만의 엽서를 만들어도 좋아요.</p><button class="credit-link" data-do="credits">제작과 라이선스</button></div>
      <footer>${primary('help', '조작 방법', 'CircleHelp', 'light')}${primary('close', '바다로', 'Ship')}</footer>`
      case 'ending':
        return supperPage(this.seat)
      case 'restart':
        return `<div class="options-content"><p>배달한 편지 ${s.chapter}통, 모은 유리병 ${s.found.length}개, 관찰 사진 ${s.seen.length}장과 항해 기록이 이 브라우저에서 지워집니다. 내려받은 엽서는 그대로 남습니다.</p></div>
     <footer>${primary('options', '취소', 'ArrowLeft', 'light')}${primary('erase', '기록 지우고 시작', 'RotateCcw')}</footer>`
    }
  }
}
function distTo(a: { x: number; z: number }, b: { x: number; z: number }) {
  return Math.hypot(a.x - b.x, a.z - b.z)
}
