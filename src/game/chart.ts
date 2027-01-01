import { offset, TAU, type Point, random, dist } from './math'

export type Island = Point & {
  id: number
  name: string
  subtitle: string
  place: string
  radius: number
  yaw: number
  height: number
  hue: string
  seed: number
  dock: Point
  berth: Point
  edge: Point[]
}
export type Reef = Point & { radius: number; seed: number; green: boolean }
export type Buoy = Point & { hue: string }
export const RIM = 172
export const SPAWN = { x: 5.8, z: 8.2, yaw: -2.08 }

export function shoreRadius(a: number, seed: number) {
  return (
    1 +
    0.078 * Math.sin(a * 3 + seed) +
    0.049 * Math.sin(a * 5 - 0.84 * seed) +
    0.035 * Math.sin(a * 8 + seed * 2) +
    0.026 * Math.cos(a * 13 + 2 * seed)
  )
}
function island(
  id: number,
  name: string,
  subtitle: string,
  place: string,
  x: number,
  z: number,
  radius: number,
  yaw: number,
  height: number,
  hue: string,
): Island {
  const seed = id * 13 + 43
  const p = { x, z }
  const dock = offset(p, yaw, 0, radius + 3.8)
  const berth = offset(dock, yaw, 0, 2.5)
  const edge = Array.from({ length: 64 }, (_, i) => {
    const angle = (i * TAU) / 64
    return offset(p, angle + yaw, 0, radius * shoreRadius(angle, seed))
  })
  return { id, name, subtitle, place, x, z, radius, yaw, height, hue, seed, dock, berth, edge }
}
export const ISLANDS = [
  island(0, '등불섬', '첫 불빛이 닿는 곳', '빨간 등대', -8.9, -10.3, 10.35, 0.53, 2.05, '#d95236'),
  island(1, '바람섬', '보리밭을 지나온 바람', '풍차 방앗간', 68, -46, 12.8, -0.71, 2.0, '#2c8494'),
  island(2, '귤빛섬', '겨울에도 여름 냄새', '노을 과수원', 117, 32, 12.1, -1.1, 1.54, '#e8882d'),
  island(3, '고래여울', '노래를 채집하는 바다', '해양 관측소', 28, 93, 14.8, -2.74, 2.1, '#2e70a4'),
  island(4, '꽃비섬', '오후 세 시의 꽃보라', '언덕 위 학교', -76, 63, 12.2, 1.46, 1.87, '#c05e70'),
  island(5, '달맞이섬', '별이 쉬었다 가는 밤', '해변 천문대', -117, -28, 11.6, 0.88, 2.8, '#615d98'),
  island(6, '물결항', '일곱 물길의 시작', '오래된 우체국', -35, -98, 15.6, 0.05, 1.35, '#227867'),
]
export const REEFS: Reef[] = []
function cluster(x: number, z: number, radius: number, green = false, n = 3) {
  const seed = REEFS.length + 2852,
    rand = random(seed)
  REEFS.push({ x, z, radius, seed, green })
  for (let i = 0; i < n; i++) {
    const p = offset({ x, z }, rand(0, TAU), 0, rand(0.8, 1.57) * radius)
    REEFS.push({ ...p, radius: rand(0.12, 0.47) * radius, seed: seed + i + 1, green: false })
  }
}
cluster(16.5, -5, 2.45, true)
cluster(14.4, -9, 1.05)
cluster(-16.8, 10.7, 2.8, true)
cluster(-14, 12.8, 0.81)
cluster(22, 15.5, 2.38)
cluster(27, 13, 3.3, true)
cluster(28, -26, 4.6, true)
cluster(34, -26.8, 1.9)
cluster(51, -19, 2.4)
cluster(22, -64, 5.7, true)
cluster(-8, -63, 3.3)
cluster(-63, -32, 5.2, true)
cluster(-57, -23, 2.1)
cluster(-39, -6, 2.45)
cluster(83, 2, 4.1, true)
cluster(92, 9, 2.45)
cluster(124, -18, 6.3, true)
cluster(78, 71, 4.6, true)
cluster(46, 46, 4.7)
cluster(-24, 86, 3.4)
cluster(-17, 91, 5.1, true)
cluster(-22, 38, 4.2, true)
cluster(-47, 23, 1.8)
cluster(-89, 18, 3.45)
cluster(-100, 8, 4.4, true)
cluster(-78, -68, 6.7, true)
cluster(-72, -63, 2.6)
cluster(-2, -99, 3.6)
for (let i = 0; i < 19; i++) {
  const p = offset({ x: 0, z: 0 }, (i * TAU) / 19, 0, 146 + Math.cos(3 * i) * 7)
  if (ISLANDS.every((k) => dist(k, p) > 32)) cluster(p.x, p.z, 3.7 + Math.sin(2 * i) * 2.3, i % 2 === 0)
}
export const BUOYS: Buoy[] = [
  { x: 10.4, z: -0.3, hue: '#ee482b' },
  { x: -6.7, z: 7, hue: '#e9ab29' },
  ...ISLANDS.slice(1).flatMap((k) =>
    [-1, 1].map((side) => ({
      ...offset(k.berth, k.yaw, side * 6, 1),
      hue: side < 0 ? '#ee5231' : '#139b85',
    })),
  ),
]
