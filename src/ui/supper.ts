import { asset } from '../assets/public'
import { CHAPTERS } from '../game/mail'
import { icon } from './icons'
import seats from './seats.json'
import './supper.css'

const stories = ['여울', '밀로', '소담', '로운', '봄', '하늘', '은파']
const lines = [
  '불을 켠 순간, 저 멀리서 작은 불빛이 일곱 번 반짝였어요. 알고 보니 선장님 배의 유리창이었어요.',
  '빵 한가운데를 봐요. 닻 모양으로 칼집을 넣었어요. 가장 바삭한 귀퉁이는 선장님 몫이에요.',
  '밀로네 할머니 빵 냄새가 나지요? 한 입만 먹으려고 했는데, 벌써 세 번째 접시를 감췄어요.',
  '잠깐 귀를 기울여 봐요. 꼬리별이 우리 식탁 밑을 지나가요. 뱃고동 소리를 기억하나 봐요.',
  '내일 수업은 쉬기로 했어요. 아이들이 오늘 밤을 일기장 한 쪽에 다 쓰려면 아침까지 걸릴 거래요.',
  '저기 별 하나가 물에 비쳤지요? 하늘에 하나, 바다에 하나. 이름을 빌려줘도 괜찮은 이유예요.',
  '선장님, 오늘은 가방을 내려놓아요. 내일 아침 첫 편지는 제가 직접 들고 갈 테니까요.',
]
export const guestCount = stories.length
export function inscription(i: number) {
  return i >= 0
    ? { sender: stories[i], message: lines[i] }
    : {
        sender: '일곱 섬의 이웃들',
        message: '다음번에도 이 자리에서 만나요. 배를 묶고, 손을 씻고, 한 식탁에서.',
      }
}
export function supperPage(selected: number) {
  const name = selected < 0 ? '식탁 끝에서 끝까지' : CHAPTERS[selected].to
  const message =
    selected < 0
      ? '일곱 섬의 시계가 나란히 아홉 시를 가리켰습니다. 한 덩이의 빵이 손에서 손으로 건너와 당신 앞에 멈췄습니다.'
      : lines[selected]
  return `<div class="feast">
   <div class="supper-photo">
     <img src="${asset('sprites/supper.webp')}" alt="등대 아래, 일곱 이웃이 빵과 귤을 차려 놓고 붉은 의자의 주인을 기다립니다.">
     ${seats.map((p, i) => `<button class="guest" aria-label="${CHAPTERS[i].to}의 이야기" aria-pressed="${selected === i}" data-do="seat-${i}" style="left:${100 * p.x}%;top:${100 * p.y}%"><span>${stories[i]}</span></button>`).join('')}
     <div class="strings" aria-hidden="true">${Array.from({ length: 12 }, (_, i) => `<i style="left:${1 + i * 9}%;top:${4 + 9 * Math.sin((i / 11) * Math.PI)}%;animation-delay:-${i * 0.729}s"></i>`).join('')}</div>
   </div>
   <div class="supper-caption">
      <span class="eyebrow">등불섬 &nbsp; · &nbsp; 21:00 &nbsp; / &nbsp; 여덟 번째 우표</span>
      <h3>${name}</h3>
      <p aria-live="polite">${message}</p>
      <div class="turn-page">
        <button type="button" data-do="seat-${selected === -1 ? 6 : selected === 0 ? 7 : selected - 1}" aria-label="이전 이야기">${icon('ChevronLeft', 18)}</button>
        <span>${selected < 0 ? '이웃을 눌러 이야기를 들어 보세요' : stories[selected] + '의 이야기 &nbsp; · &nbsp; ' + (selected + 1) + ' / 7'}</span>
        <button type="button" data-do="seat-${selected === 6 ? 7 : selected + 1}" aria-label="다음 이야기">${icon('ChevronRight', 18)}</button>
      </div>
   </div>
  </div>
  <footer>
    <button class="button light" data-do="close">${icon('Ship', 17)} 자유 항해</button>
    <button class="button light" data-do="stars">${icon('Sparkles', 17)} 별빛 항해</button>
    <button class="button primary" data-do="souvenir">${icon('Image', 17)} 기념 엽서 만들기</button>
  </footer>`
}
