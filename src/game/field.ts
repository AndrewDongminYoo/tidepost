import { kelpBed, coralLookout, rafts, gardens } from './shallows'
import { dist, offset, type Point } from './math'
import { type Chorus, flyingGulls, swimmingWhales } from './wild'
import { ISLANDS } from './chart'

export const FIELD = [
  {
    name: '괭이갈매기',
    latin: 'Larus crassirostris',
    hint: '등불섬 부두에서 하늘을 살펴보세요.',
    story:
      '날개 끝이 먹빛인 갈매기들이 등대를 돌았다. 한 마리가 배를 따라오더니 뱃고동 소리에 날개를 크게 펼쳤다.',
    anchor: ISLANDS[0].berth,
    land: 0,
    color: '#237287',
  },
  {
    name: '혹등고래',
    latin: 'Megaptera novaeangliae',
    hint: '고래여울 북쪽에서 뱃고동을 울려 보세요.',
    story:
      '긴 가슴지느러미가 번쩍이고 어미와 새끼가 차례로 숨을 쉬었다. 한참을 떠 있던 물보라가 바닷바람에 흩어졌다.',
    anchor: { x: 31, z: 61 },
    land: null,
    color: '#294e86',
  },
  {
    name: '참돌고래',
    latin: 'Delphinus delphis',
    hint: '귤빛섬 서편 물길에서 등을 굽혀 뛰어오릅니다.',
    story:
      '선수에 이는 물결을 타러 왔는지, 셋이 나란히 우편선을 스쳐 갔다. 수면 위로 나올 때마다 옆구리의 노란 무늬가 보였다.',
    anchor: { x: 71, z: 22 },
    land: null,
    color: '#34767e',
  },
  {
    name: '푸른바다거북',
    latin: 'Chelonia mydas',
    hint: '바람섬과 등불섬 사이의 얕은 바다를 살펴보세요.',
    story:
      '해초를 뜯던 거북이 느린 박자로 물을 저었다. 등딱지에 붙은 따개비까지 가만히 바라볼 만큼 가까웠다.',
    anchor: { x: 29, z: -10 },
    land: null,
    color: '#537351',
  },
  {
    name: '가오리',
    latin: 'Batoidea',
    hint: '꽃비섬 북쪽 물속에 날개 같은 그림자가 보입니다.',
    story:
      '바닥에 떨어진 연인 줄 알았다. 두 날개가 물을 위아래로 밀고, 긴 꼬리 끝이 작은 물결을 그렸다.',
    anchor: { x: -57, z: 33 },
    land: null,
    color: '#396184',
  },
  {
    name: '보름달물해파리',
    latin: 'Aurelia coerulea',
    hint: '달맞이섬 동쪽 바다에서 작은 우산을 찾아보세요.',
    story:
      '반투명한 우산 속에 꽃잎 같은 무늬가 네 장. 배가 멈추자 그제야 조류가 어느 쪽으로 흐르는지 알 수 있었다.',
    anchor: { x: -85, z: -23 },
    land: null,
    color: '#796894',
  },
  {
    name: '해달',
    latin: 'Enhydra lutris',
    hint: '등불섬 북서쪽에서 두 마리가 나란히 조개를 깨고 있어요.',
    story:
      '해달의 가슴팍이 조그만 식탁이었다. 파도에 휩쓸릴 때마다 작은 녀석은 조개부터 챙기고, 큰 녀석은 옆으로 한 뼘씩 다가가 주었다.',
    anchor: kelpBed,
    land: null,
    color: '#985f42',
  },
  {
    name: '산호초',
    latin: 'Scleractinia',
    hint: '귤빛섬 서쪽, 알록달록한 산호 사이를 오가는 작은 물고기 떼를 찾아보세요.',
    story:
      '바닷속에도 꽃밭이 있는 줄 알았다. 가까이 들여다보니 조그만 동물들이 모여 살며 오랜 시간에 걸쳐 지은 마을이다. 노란 물고기 한 마리가 골목으로 쏙 들어갔다.',
    anchor: coralLookout,
    land: null,
    color: '#c85958',
  },
] as const
export const SPECIES = ['gull', 'whale', 'dolphin', 'turtle', 'ray', 'jelly', 'otter', 'coral'] as const
export type Species = (typeof SPECIES)[number]
export interface Encounter extends Point {
  kind: Species
  y: number
  yaw: number
  scale: number
  phase: number
}
export function smallAnimals(t: number) {
  const creatures: Encounter[] = []
  for (let k = 2; k < 6; k++) {
    const home = FIELD[k].anchor
    const kind = SPECIES[k]
    const count = [0, 0, 3, 2, 2, 8][k]
    for (let i = 0; i < count; i++) {
      const a =
        t * [0, 0, 0.305, 0.102, 0.144, 0.028][k] + 2.391 * k + (kind === 'turtle' ? 2.939 : 0.247) * i
      const d =
        kind === 'dolphin' ? 8 + i * 1.459 : kind === 'jelly' ? 2.151 + i * 0.889 : 4.936 + i * 2.473
      const p = offset(home, a + (kind === 'jelly' ? i * 2.619 : 0), 0, d)
      const phase = t * [0, 0, 1.722, 2.29, 1.974, 2.424][k] - i * 1.732
      const y =
        kind === 'dolphin'
          ? 1.21 * Math.sin(phase) - 0.456
          : kind === 'turtle'
            ? -0.047 + Math.cos(phase * 0.396) * 0.052
            : -0.151
      const scale =
        kind === 'jelly' ? 0.483 + i * 0.052 : kind === 'turtle' ? 1.251 - i * 0.45 : 1.234 - 0.067 * i
      creatures.push({ kind, ...p, y, yaw: a + Math.PI / 2, phase, scale })
    }
  }
  return creatures
}
export interface Observation extends Point {
  id: number
  height: number
  radius: number
}
export function specimens(t: number, alarm: number, chorus?: Chorus): Observation[] {
  return [
    ...flyingGulls(t, alarm).map((g) => ({ id: 0, x: g.x, z: g.z, height: g.y, radius: g.scale })),
    ...swimmingWhales(t, chorus)
      .filter((w) => w.lift / w.scale > -0.668)
      .map((w) => ({ id: 1, x: w.x, z: w.z, height: w.lift + 0.65 * w.scale, radius: w.scale * 2.38 })),
    ...rafts(t).map((p) => ({ id: 6, x: p.x, z: p.z, height: 0.22, radius: p.scale })),
    ...gardens.map((p) => ({ id: 7, x: p.x, z: p.z, height: 0, radius: p.radius })),
    ...smallAnimals(t)
      .filter((v) => v.y > -0.384)
      .map((v) => ({
        id: SPECIES.indexOf(v.kind),
        x: v.x,
        z: v.z,
        height: Math.max(v.y, 0),
        radius: v.scale,
      })),
  ]
}
export function visibleSubjects(
  subjects: Observation[],
  center: Point,
  width: number,
  height: number,
  project: (p: Point, y: number) => { x: number; y: number; clipped?: boolean },
) {
  const seen = new Set<number>()
  const closest = new Map<number, number>()
  for (const p of subjects) {
    if (dist(p, center) > 36) continue
    const v = project(p, p.height)
    if (v.clipped) continue
    const u = (v.x - width / 2) / width,
      w = (v.y - height / 2) / height
    if (Math.abs(u) > 0.459 || Math.abs(w) > 0.439) continue
    const d = Math.hypot(u, w)
    if (!seen.has(p.id) || d < closest.get(p.id)!) {
      seen.add(p.id)
      closest.set(p.id, d)
    }
  }
  return Array.from(seen).sort((a, b) => closest.get(a)! - closest.get(b)!)
}
