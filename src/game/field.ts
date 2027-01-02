import { say } from '../text'
import { kelpBed, coralLookout, rafts, gardens } from './shallows'
import { dist, offset, type Point } from './math'
import { type Chorus, flyingGulls, swimmingWhales } from './wild'
import { ISLANDS } from './chart'

const HABITATS: { latin: string; anchor: Point; land: number | null; color: string }[] = [
  {
    latin: 'Larus crassirostris',
    anchor: ISLANDS[0].berth,
    land: 0,
    color: '#237287',
  },
  {
    latin: 'Megaptera novaeangliae',
    anchor: { x: 31, z: 61 },
    land: null,
    color: '#294e86',
  },
  {
    latin: 'Delphinus delphis',
    anchor: { x: 71, z: 22 },
    land: null,
    color: '#34767e',
  },
  {
    latin: 'Chelonia mydas',
    anchor: { x: 29, z: -10 },
    land: null,
    color: '#537351',
  },
  {
    latin: 'Batoidea',
    anchor: { x: -57, z: 33 },
    land: null,
    color: '#396184',
  },
  {
    latin: 'Aurelia coerulea',
    anchor: { x: -85, z: -23 },
    land: null,
    color: '#796894',
  },
  {
    latin: 'Enhydra lutris',
    anchor: kelpBed,
    land: null,
    color: '#985f42',
  },
  {
    latin: 'Scleractinia',
    anchor: coralLookout,
    land: null,
    color: '#c85958',
  },
]
export const FIELD = HABITATS.map((habitat, i) => ({ ...habitat, ...say.field[i] }))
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
