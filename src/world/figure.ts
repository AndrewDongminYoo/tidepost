// The shape of a neighbor, as plain data. The 3D view turns it into meshes and the
// lightweight view paints the same parts, so this file must not import three.
import type { Pose } from '../game/neighbors'

type V = [number, number, number]
// `layer` orders the parts of a hat for the painter, which always looks down on them.
type Oval = { at: V; r: V; color: string; layer?: number }
type Beam = { from: V; to: V; r: number; color: string }
export type Part = Oval | Beam
// A 3 x 4 matrix in rows.
export type Frame = number[]
export const JOINTS = ['ground', 'legL', 'legR', 'body', 'armL', 'armR', 'tool', 'head'] as const
export type Joint = (typeof JOINTS)[number]

const INK = '#253e4a',
  GOLD = '#ffba32',
  IVORY = '#ffecc4',
  NAVY = '#183651',
  ORANGE = '#fb9223',
  LEAF = '#387d68',
  SHOE = '#532f26',
  WOOD = '#b97948'
// 0 to 6 sit at the supper table in this order. The last two go to school.
export const PEOPLE = [
  { skin: '#e79e6a', hair: '#4a2a21', coat: '#e84629', accent: IVORY },
  { skin: '#fadaad', hair: '#b86436', coat: '#35968b', accent: IVORY },
  { skin: '#eab682', hair: '#6b3425', coat: ORANGE, accent: '#fff4d4' },
  { skin: '#ba764d', hair: '#33232d', coat: '#4173a0', accent: IVORY },
  { skin: '#f1af78', hair: '#53334a', coat: '#d65575', accent: IVORY },
  { skin: '#e1ac80', hair: '#c7d0d7', coat: '#7564a1', accent: GOLD },
  { skin: '#f4c19c', hair: '#603e2d', coat: '#228071', accent: '#e6b345' },
  { skin: '#f4c19c', hair: '#3c2b2b', coat: '#f0b13a', accent: '#fff4d4' },
  { skin: '#d8955f', hair: '#57301f', coat: '#4b9fb5', accent: '#fff4d4' },
]

function headgear(who: number): Part[] {
  const { hair } = PEOPLE[who]
  const turn = (i: number, n: number) => (i / n) * Math.PI * 2
  switch (who) {
    case 0:
      return [
        { at: [0, 0.4, 0.05], r: [0.76, 0.13, 0.74], color: NAVY },
        { at: [0, 0.36, 0.52], r: [0.56, 0.06, 0.4], color: NAVY },
        { at: [0, 0.53, 0], r: [0.82, 0.28, 0.79], color: IVORY },
        { at: [0, 0.47, 0.76], r: [0.11, 0.09, 0.05], color: GOLD },
        { at: [-0.12, -0.27, 0.74], r: [0.16, 0.06, 0.05], color: hair },
        { at: [0.12, -0.27, 0.74], r: [0.16, 0.06, 0.05], color: hair },
      ]
    case 1:
      return [
        { at: [0, 0.55, 0], r: [0.72, 0.24, 0.7], color: '#efdab2' },
        ...Array.from({ length: 6 }, (_, i): Part => {
          const a = turn(i, 6)
          return {
            at: [0.45 * Math.sin(a), 0.88, 0.45 * Math.cos(a)],
            r: [0.36, 0.36, 0.36],
            color: IVORY,
          }
        }),
        { at: [0, 1.06, 0], r: [0.58, 0.36, 0.58], color: IVORY },
      ]
    case 2:
      return [
        { at: [0, 0.45, 0], r: [1.08, 0.08, 1.02], color: '#f6c35d' },
        { at: [0, 0.56, 0], r: [0.68, 0.14, 0.64], color: '#b65a39' },
        { at: [0, 0.64, 0], r: [0.64, 0.33, 0.6], color: '#dfa045' },
        { at: [0.47, 0.62, 0.5], r: [0.17, 0.17, 0.17], color: ORANGE },
        { at: [0.6, 0.78, 0.48], r: [0.14, 0.07, 0.08], color: LEAF },
      ]
    case 3:
      return [
        { at: [0, 0.42, 0], r: [0.79, 0.16, 0.76], color: NAVY },
        { at: [0, 0.58, -0.04], r: [0.76, 0.33, 0.69], color: '#327797' },
        { at: [0, 0.89, -0.04], r: [0.18, 0.18, 0.18], color: ORANGE },
        { at: [-0.8, -0.06, 0.02], r: [0.15, 0.25, 0.24], color: GOLD },
        { at: [0.8, -0.06, 0.02], r: [0.15, 0.25, 0.24], color: GOLD },
      ]
    case 4:
      return [
        { at: [0, 0.68, -0.35], r: [0.37, 0.35, 0.36], color: hair },
        ...Array.from({ length: 5 }, (_, i): Part => {
          const a = turn(i, 5)
          return {
            at: [-0.56 + Math.sin(a) * 0.14, 0.3 + Math.cos(a) * 0.14, 0.52],
            r: [0.12, 0.12, 0.1],
            color: '#ffafbc',
          }
        }),
        { at: [-0.57, 0.3, 0.62], r: [0.08, 0.08, 0.06], color: GOLD },
      ]
    case 5:
      return [
        { at: [0, 0.48, -0.04], r: [0.92, 0.1, 0.86], color: '#594482' },
        { at: [0, 0.63, -0.08], r: [0.55, 0.22, 0.52], color: '#6e5e98' },
        { at: [0.02, 0.84, -0.1], r: [0.36, 0.25, 0.34], color: '#6e5e98' },
        { at: [0.04, 1.05, -0.12], r: [0.18, 0.24, 0.18], color: '#6e5e98' },
        { at: [0.05, 1.29, -0.13], r: [0.11, 0.11, 0.11], color: GOLD },
        { at: [-0.12, -0.27, 0.74], r: [0.16, 0.06, 0.05], color: hair },
        { at: [0.12, -0.27, 0.74], r: [0.16, 0.06, 0.05], color: hair },
      ]
    case 6:
      return [
        { at: [0, 0.42, 0], r: [0.77, 0.14, 0.74], color: '#18454c' },
        { at: [0, 0.37, 0.5], r: [0.6, 0.05, 0.4], color: LEAF },
        { at: [0, 0.54, 0.02], r: [0.8, 0.26, 0.75], color: '#3b8277' },
        { at: [0, 0.5, 0.75], r: [0.2, 0.12, 0.04], color: IVORY },
      ]
    case 7:
      return [
        { at: [-0.72, 0.1, -0.2], r: [0.24, 0.3, 0.24], color: hair },
        { at: [0.72, 0.1, -0.2], r: [0.24, 0.3, 0.24], color: hair },
      ]
    default:
      return [
        { at: [0, 0.4, 0.5], r: [0.5, 0.05, 0.36], color: '#c24344' },
        { at: [0, 0.47, -0.02], r: [0.78, 0.33, 0.72], color: '#e0574c' },
      ]
  }
}
const isHat = (p: Part) => 'at' in p && p.at[1] > 0.33
function head(who: number): Part[] {
  const { skin, hair } = PEOPLE[who]
  const parts: Part[] = [
    { at: [0, 0.03, -0.09], r: [0.76, 0.72, 0.66], color: hair },
    { at: [0, -0.05, 0.12], r: [0.71, 0.65, 0.64], color: skin },
    { at: [0, 0.4, 0.2], r: [0.68, 0.34, 0.5], color: hair, layer: 0.25 },
    { at: [0, -0.18, 0.77], r: [0.07, 0.05, 0.05], color: skin },
    { at: [0, -0.33, 0.7], r: [0.13, 0.08, 0.05], color: '#782d28' },
  ]
  if ([2, 4, 6].includes(who)) parts.push({ at: [0, -0.16, -0.24], r: [0.78, 0.74, 0.5], color: hair })
  for (const s of [-1, 1]) {
    parts.push({ at: [s * 0.7, -0.13, 0.03], r: [0.12, 0.15, 0.11], color: skin })
    parts.push({ at: [s * 0.43, -0.24, 0.63], r: [0.13, 0.07, 0.05], color: '#ed8c78' })
    if (who === 3 || who === 5) {
      parts.push({
        at: [s * 0.26, -0.08, 0.69],
        r: [0.2, 0.2, 0.04],
        color: who === 3 ? NAVY : '#9e6b31',
      })
      parts.push({ at: [s * 0.26, -0.08, 0.71], r: [0.15, 0.15, 0.04], color: '#f7e9cf' })
    }
    parts.push({ at: [s * 0.25, -0.09, 0.745], r: [0.075, 0.105, 0.04], color: INK })
  }
  return [...parts, ...headgear(who).map((p, i) => (isHat(p) ? { ...p, layer: 0.5 + i * 0.5 } : p))]
}
// A sack, a book, a broom or a letter, in the hands.
function tool(who: number): Part[] {
  switch (who) {
    case 0:
      return [
        { from: [0, 0.62, -0.08], to: [0, -0.95, 0.2], r: 0.05, color: WOOD },
        { at: [0, -0.98, 0.21], r: [0.24, 0.1, 0.1], color: '#e84629' },
        { at: [0, -1.06, 0.24], r: [0.3, 0.16, 0.12], color: '#edc788' },
      ]
    case 1:
      return [
        { at: [0, 0.12, 0.12], r: [0.44, 0.5, 0.33], color: '#f3e3bf' },
        { at: [0, 0.6, 0.12], r: [0.2, 0.12, 0.17], color: '#e3cd9e' },
        { at: [0, 0.14, 0.43], r: [0.17, 0.15, 0.04], color: '#35968b' },
      ]
    case 4:
      return [
        { at: [-0.2, 0.13, 0.15], r: [0.23, 0.05, 0.26], color: '#4173a0' },
        { at: [0.2, 0.13, 0.15], r: [0.23, 0.05, 0.26], color: '#4173a0' },
        { at: [-0.19, 0.18, 0.15], r: [0.19, 0.04, 0.22], color: '#fffbe9' },
        { at: [0.19, 0.18, 0.15], r: [0.19, 0.04, 0.22], color: '#fffbe9' },
      ]
    case 6:
      return [
        { at: [0, 0.02, 0.14], r: [0.42, 0.09, 0.3], color: '#bd7a49' },
        { at: [0.03, 0.14, 0.14], r: [0.38, 0.06, 0.27], color: '#fff4d4' },
        { at: [-0.03, 0.23, 0.14], r: [0.36, 0.06, 0.26], color: '#fffbe9' },
        { at: [-0.03, 0.29, 0.16], r: [0.08, 0.03, 0.08], color: '#e84629' },
      ]
  }
  return []
}
// Things that stay on the ground.
function ground(who: number): Part[] {
  if (who === 2)
    return [
      { at: [0, 0.26, 1.1], r: [0.56, 0.3, 0.5], color: '#a84e2b' },
      { at: [0, 0.48, 1.1], r: [0.6, 0.1, 0.54], color: '#e9a452' },
      ...[-0.3, 0, 0.3].flatMap((x, i): Part[] => [
        { at: [x, 0.62, 0.95 + 0.06 * i], r: [0.18, 0.18, 0.18], color: ORANGE },
        { at: [x * 0.8 + 0.06, 0.64, 1.3 - 0.05 * i], r: [0.18, 0.18, 0.18], color: '#ffa71c' },
      ]),
    ]
  if (who === 3)
    return [
      { at: [0.78, 0.22, 0.25], r: [0.28, 0.24, 0.22], color: '#e84629' },
      { at: [0.78, 0.3, 0.46], r: [0.1, 0.1, 0.03], color: '#fff4d4' },
      { from: [0.78, 0.44, 0.25], to: [0.3, 0.9, 0.98], r: 0.03, color: INK },
      { from: [0.3, 0.9, 0.98], to: [0.3, -2, 1.1], r: 0.03, color: INK },
    ]
  if (who === 5) {
    const legs = [-0.42, 0, 0.42].map((x, i): Part => ({
      from: [0, 1.95, 1.25],
      to: [x, 0, i === 1 ? 1.75 : 1],
      r: 0.045,
      color: WOOD,
    }))
    return [
      ...legs,
      { from: [0, 2, 0.95], to: [0, 2.28, 1.45], r: 0.12, color: '#edd184' },
      { from: [0, 2.28, 1.45], to: [0, 2.62, 2.05], r: 0.17, color: '#314968' },
      { at: [0, 2.68, 2.15], r: [0.19, 0.19, 0.12], color: '#88c9cf' },
    ]
  }
  return []
}
export function figure(who: number): Record<Joint, Part[]> {
  const { skin, coat, accent } = PEOPLE[who]
  const leg: Part[] = [
    { at: [0, -0.36, 0], r: [0.21, 0.46, 0.22], color: NAVY },
    { at: [0, -0.72, 0.09], r: [0.21, 0.14, 0.3], color: SHOE },
  ]
  const arm: Part[] = [
    { from: [0, 0, 0], to: [0, -0.56, 0], r: 0.18, color: coat },
    { at: [0, -0.74, 0], r: [0.18, 0.18, 0.18], color: skin },
  ]
  const body: Part[] = [
    { at: [0, 0.42, 0], r: [0.55, 0.62, 0.45], color: coat },
    { at: [0, 0.14, 0], r: [0.53, 0.35, 0.46], color: coat },
    { at: [0, 0.86, 0.03], r: [0.44, 0.15, 0.37], color: accent },
    { at: [0, 0.56, 0.43], r: [0.05, 0.05, 0.04], color: GOLD },
    { at: [0, 0.32, 0.45], r: [0.05, 0.05, 0.04], color: GOLD },
  ]
  // The baker's apron.
  if (who === 1) body.push({ at: [0, 0.25, 0.2], r: [0.4, 0.46, 0.33], color: IVORY })
  // The satchel of a pupil.
  if (who > 6) body.push({ at: [0, 0.45, -0.42], r: [0.38, 0.38, 0.2], color: '#a85132' })
  return {
    ground: ground(who),
    legL: leg,
    legR: leg,
    body,
    armL: arm,
    armR: arm,
    tool: tool(who),
    head: head(who),
  }
}

function place(at: V, x: number, y: number, z: number, scale = 1): Frame {
  const [a, b] = [Math.cos(x), Math.sin(x)],
    [c, d] = [Math.cos(y), Math.sin(y)],
    [e, f] = [Math.cos(z), Math.sin(z)]
  // The order of three's 'YXZ' rotation.
  return [
    (c * e + d * b * f) * scale,
    (d * b * e - c * f) * scale,
    d * a * scale,
    at[0],
    a * f * scale,
    a * e * scale,
    -b * scale,
    at[1],
    (c * b * f - d * e) * scale,
    (d * f + c * b * e) * scale,
    c * a * scale,
    at[2],
  ]
}
function join(m: Frame, n: Frame): Frame {
  return m.map((_, i) => {
    const row = i - (i % 4),
      col = i % 4
    return (
      m[row] * n[col] + m[row + 1] * n[col + 4] + m[row + 2] * n[col + 8] + (col === 3 ? m[row + 3] : 0)
    )
  })
}
export function apply(m: Frame, [x, y, z]: V): V {
  return [0, 4, 8].map((i) => m[i] * x + m[i + 1] * y + m[i + 2] * z + m[i + 3]) as V
}
const HIP = 0.86
// World matrices of every joint.
export function frames(p: Pose): Record<Joint, Frame> {
  const root = place([p.x, p.y + p.hop, p.z], 0, p.yaw, 0, p.scale)
  const body = join(root, place([0, HIP, 0], p.lean, 0, 0))
  const arm = (side: number, [swing, raise]: [number, number]) =>
    join(body, place([side * 0.46, 0.7, 0], swing, 0, side * raise))
  const leg = (side: number) => join(root, place([side * 0.21, HIP, 0], side * p.stride, 0, 0))
  return {
    ground: place([p.anchor.x, p.y, p.anchor.z], 0, p.anchor.yaw, 0, p.scale),
    legL: leg(-1),
    legR: leg(1),
    body,
    armL: arm(-1, p.arms[0]),
    armR: arm(1, p.arms[1]),
    tool: join(body, place([0, 0.3, 0.6], 0, 0, p.tool)),
    head: join(body, place([0, 1.42, 0.03], ...p.head)),
  }
}
