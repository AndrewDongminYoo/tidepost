import { dist, type Point } from './math'

// The seven beacons start offshore from the lighthouse, pass the kelp bed
// and coral shelf, then lead to the nursery north of the observation station.
export const LIGHTS = [
  { x: -11, z: 23, name: '꼬리 끝', note: '먼저 작은 꼬리 하나를 찾았어요.' },
  { x: 3, z: 30, name: '두 갈래', note: '꼬리 양쪽에 불빛이 하나씩 켜졌어요.' },
  { x: 23, z: 28, name: '푸른 등', note: '물 위로 둥근 등이 솟아납니다.' },
  { x: 47, z: 33, name: '숨구멍', note: '고래가 내쉰 숨이 하얗게 피어올라요.' },
  { x: 60, z: 51, name: '눈맞춤', note: '작은 눈 하나가 이쪽을 바라봐요.' },
  { x: 49, z: 65, name: '지느러미', note: '지느러미로 가만히 물을 짚었어요.' },
  { x: 31, z: 61, name: '노랫소리', note: '마지막 별은 뱃고동을 듣고 깨어납니다.' },
] as const
export const LAST_LIGHT = LIGHTS.length - 1
export const starGoal = (id: number) => ({ kind: 'star' as const, id })
export function withinLight(p: Point, i: number) {
  return !!LIGHTS[i] && dist(p, LIGHTS[i]) <= (i === LAST_LIGHT ? 7.8 : 4.625)
}

// The whale is projected on the sea just beyond the last beacon. The seven
// points use the same coordinates as the illustration in the logbook.
export const SKY_POINTS = [
  [75, 52],
  [92, 95],
  [158, 79],
  [243, 56],
  [328, 93],
  [247, 147],
  [166, 127],
]
export const CHART_BOX = { x: 31, z: 51, width: 31, depth: 20 }
export const WHALE_OUTLINE =
  'M100 95Q88 59 58 45q26-9 48 16 25-13 46-5-27 8-36 34c51 3 78-50 159-46 51 2 81 16 81 48 0 33-54 55-101 48Q159 148 106 108Q81 94 58 98q13-14 42-3'
export const FLIPPER = 'M230 110q31 20 34 50-22-2-56-34'
export const SPRAY = 'M241 34q-2-12-16-15m23 14q3-14 17-17m-21 10-1-13m7 26 12-6'
