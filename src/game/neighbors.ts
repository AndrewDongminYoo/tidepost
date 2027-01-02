import { ISLANDS } from './chart'
import {
  approach,
  bearing,
  clamp,
  dist,
  mix,
  offset,
  smoothstep,
  TAU,
  wrapAngle,
  type Point,
} from './math'

type Chore = 'sweep' | 'carry' | 'pick' | 'listen' | 'read' | 'gaze' | 'play'
type Spot = [right: number, forward: number]
export interface Neighbor {
  // The index in PEOPLE. 0 to 6 match the islands and the supper seats.
  who: number
  island: number
  chore: Chore
  spot: Spot
  // The other end of a walk.
  to?: Spot
  // The direction of the work, relative to the dock.
  face: number
  // Standing on the level end of the dock instead of the grass.
  deck?: boolean
  child?: boolean
}
// Spots keep clear of the scenery, and nothing in front of them hides a person
// from the fixed camera of the lightweight mode. tests/neighbors.test.ts checks both.
export const NEIGHBORS: Neighbor[] = [
  { who: 0, island: 0, chore: 'sweep', spot: [-0.9, 6.1], to: [0.9, 5.7], face: 0 },
  { who: 1, island: 1, chore: 'carry', spot: [0.4, 2.6], to: [0.4, 7.4], face: 0 },
  { who: 2, island: 2, chore: 'pick', spot: [-0.2, 5.3], face: 0.5 },
  { who: 3, island: 3, chore: 'listen', spot: [0.7, 15.9], face: 1.57, deck: true },
  { who: 4, island: 4, chore: 'read', spot: [2, 7.6], face: -1.5 },
  { who: 7, island: 4, chore: 'play', spot: [0.1, 6.6], face: 0, child: true },
  { who: 8, island: 4, chore: 'play', spot: [0.1, 6.6], face: Math.PI, child: true },
  { who: 5, island: 5, chore: 'gaze', spot: [-0.4, 7], face: 0.35 },
  { who: 6, island: 6, chore: 'carry', spot: [0.6, 3], to: [0.6, 8.6], face: 0 },
]
type Arm = [swing: number, raise: number]
export interface Stance extends Point {
  yaw: number
  // Radians of the leg swing.
  stride: number
  lean: number
  hop: number
  head: [pitch: number, turn: number, tilt: number]
  arms: [left: Arm, right: Arm]
  // Side to side angle of the thing in the hands.
  tool: number
}
export interface Pose extends Stance {
  who: number
  y: number
  scale: number
  // Where a basket or a telescope stands while its owner turns around.
  anchor: Point & { yaw: number }
}
const DECK = 1.1

// What a neighbor does after a number of seconds of undisturbed work.
export function work(n: Neighbor, seconds: number): Stance {
  const k = ISLANDS[n.island]
  const home = k.yaw + n.face
  const s: Stance = {
    ...offset(k, k.yaw, ...n.spot),
    yaw: home,
    stride: 0,
    lean: 0,
    hop: 0,
    head: [0, 0, 0],
    arms: [
      [0, 0.16],
      [0, 0.16],
    ],
    tool: 0,
  }
  const both = (swing: number, raise: number) => {
    s.arms = [
      [swing, raise],
      [swing, raise],
    ]
  }
  if (n.to) {
    const pace = n.chore === 'sweep' ? 0.34 : 0.92
    const rest = n.chore === 'sweep' ? 1.2 : 2.8
    const length = Math.hypot(n.to[0] - n.spot[0], n.to[1] - n.spot[1])
    const leg = length / pace
    const time = seconds % (2 * (leg + rest))
    const back = time >= leg + rest
    const now = back ? time - leg - rest : time
    const u = clamp(now / leg)
    const along = back ? 1 - u : u
    Object.assign(s, offset(k, k.yaw, mix(n.spot[0], n.to[0], along), mix(n.spot[1], n.to[1], along)))
    const course = Math.atan2(n.to[0] - n.spot[0], n.to[1] - n.spot[1])
    const turned = smoothstep(rest * 0.55, rest, now - leg)
    s.yaw = k.yaw + course + Math.PI * ((back ? 1 : 0) + turned)
    const moving = clamp(Math.min(now, leg - now) * 3)
    const step = u * length * 4.6
    s.stride = Math.sin(step) * moving * (n.chore === 'sweep' ? 0.24 : 0.52)
    s.hop = Math.abs(Math.cos(step)) * 0.035 * moving
  }
  switch (n.chore) {
    case 'sweep':
      s.tool = Math.sin(seconds * 3.1) * 0.34
      both(-0.95 - s.tool * 0.25, -0.24)
      s.lean = 0.13
      s.head = [0.2, s.tool * 0.5, 0]
      break
    case 'carry':
      both(-1.18, -0.26)
      s.lean = -0.06
      break
    case 'pick': {
      const reach = 0.5 - 0.5 * Math.cos(seconds * 1.35)
      s.lean = 0.12 + reach * 0.43
      s.arms = [
        [-0.72 - 0.3 * reach, -0.18],
        [-1.5 + 0.65 * reach, -0.18],
      ]
      s.head = [0.22 - reach * 0.12, Math.sin(seconds * 0.675) * 0.2, 0]
      break
    }
    case 'listen':
      // One hand on the headphones, nodding along with the whales.
      s.lean = 0.07
      s.arms = [
        [-0.7 + Math.sin(seconds * 0.9) * 0.1, 0.05],
        [-0.3, 2.45],
      ]
      s.head = [0.1 + 0.09 * Math.sin(seconds * 1.9), 0, -0.13 + 0.08 * Math.sin(seconds * 0.95)]
      break
    case 'read':
      both(-1.02, -0.3)
      s.head = [0.27, Math.sin(seconds * 0.8) * 0.16, 0]
      break
    case 'gaze':
      s.lean = 0.16 + Math.sin(seconds * 0.5) * 0.03
      s.arms = [
        [-1.55, -0.2],
        [-1.15 + 0.1 * Math.sin(seconds * 1.1), -0.2],
      ]
      s.head = [-0.2, 0, 0.05 * Math.sin(seconds * 0.5)]
      break
    case 'play': {
      const a = n.face + seconds * 1.25 + 0.5 * Math.sin(seconds * 0.43)
      Object.assign(s, offset(offset(k, k.yaw, ...n.spot), k.yaw + a, 0, 0.8))
      s.yaw = k.yaw + a + TAU / 4
      s.stride = Math.sin(seconds * 9 + n.who) * 0.72
      s.hop = Math.abs(Math.cos(seconds * 9 + n.who)) * 0.11
      s.lean = 0.14
      s.arms = [
        [s.stride * 0.9, 0.5],
        [-s.stride * 0.9, 0.5],
      ]
      break
    }
  }
  return s
}

const ARRIVE = 19,
  LEAVE = 23,
  HEAR = 34
// A greeting, then a longer stretch of work while the boat stays.
const GREETING = 6.4,
  ROUND = 21
interface Resident {
  n: Neighbor
  worked: number
  notice: number
  cheer: number
  yaw: number
  since: number | null
  // The last horn, and whether it sounded within earshot.
  horn: number
  heard: boolean
  // The waving hand: 0 left, 1 right.
  hand: 0 | 1
}
export class Neighbors {
  private residents: Resident[] = NEIGHBORS.map((n) => ({
    n,
    // The pupils share one clock, so they stay on opposite sides of their circle.
    worked: n.island * 3.7,
    notice: 0,
    cheer: 0,
    yaw: 0,
    since: null,
    horn: -100,
    heard: false,
    hand: 1,
  }))
  private last = -Infinity
  poses: Pose[] = []
  // With reduced motion the clock stands at 0: a raised hand, and no movement.
  update(t: number, boat: Point, alarm = -100, still = false) {
    const gap = t - this.last
    const jump = still || gap < 0 || gap > 1
    const dt = jump ? 0 : gap
    this.last = t
    this.poses = this.residents.map((r) => {
      const { n } = r
      const k = ISLANDS[n.island]
      r.worked += dt * (1 - r.notice)
      const pose = work(n, r.worked)
      // Measure from the middle of the work, so that both pupils notice the boat together.
      const [right, forward] = n.to ? n.spot.map((v, i) => (v + n.to![i]) / 2) : n.spot
      const range = dist(offset(k, k.yaw, right, forward), boat)
      if (range > LEAVE) r.since = null
      else if (range < ARRIVE) r.since ??= t
      if (r.since !== null && r.since > t) r.since = t
      if (alarm !== r.horn) {
        r.horn = alarm
        r.heard = range < HEAR
      }
      const answering = r.heard && t - alarm > 0.35 && t - alarm < 4.4
      const greeting = answering || (r.since !== null && (still || (t - r.since) % ROUND < GREETING))
      const ease = (a: number, b: number, rate: number) => (jump ? b : approach(a, b, dt, rate))
      // Wave with the hand on the side of the default camera, unless it holds the headphones.
      if (greeting && (jump || r.notice < 0.05))
        r.hand = n.chore === 'listen' || Math.sin(bearing(pose, boat)) > 0 ? 0 : 1
      r.notice = ease(r.notice, greeting ? 1 : 0, 4.2)
      r.cheer = ease(r.cheer, answering ? 1 : 0, 5)
      const target = greeting ? bearing(pose, boat) : pose.yaw
      r.yaw = jump ? target : approach(r.yaw, r.yaw + wrapAngle(target - r.yaw), dt, 5.5)

      const a = r.notice
      const up = Math.sin(t * (8.2 + n.who * 0.23))
      // Out to the side and a little forward, or the big head hides the hand.
      const wave = (sign: number): Arm => [0.34, 2.08 + 0.36 * up * sign]
      const free = n.chore !== 'carry' && n.chore !== 'sweep' && n.chore !== 'read'
      const other = n.child ? a : free ? r.cheer : 0
      const blend = (from: Arm, to: Arm, u: number): Arm => [
        mix(from[0], to[0], u),
        mix(from[1], to[1], u),
      ]
      const jumping = Math.max(n.child ? a * 0.8 : 0, r.cheer * 0.6)
      const leap = still ? 0 : Math.abs(Math.sin(t * 5.3 + n.who)) * 0.26 * jumping
      return {
        ...pose,
        who: n.who,
        y: n.deck ? DECK : k.height,
        scale: n.child ? 0.43 : 0.6,
        anchor: { ...offset(k, k.yaw, ...n.spot), yaw: k.yaw + n.face },
        yaw: r.yaw,
        stride: pose.stride * (1 - a),
        lean: pose.lean * (1 - a),
        hop: pose.hop * (1 - a) + leap,
        tool: pose.tool * (1 - a),
        head: [mix(pose.head[0], -0.1, a), pose.head[1] * (1 - a), mix(pose.head[2], 0.09 * up, a)],
        arms: [
          blend(pose.arms[0], wave(r.hand ? -1 : 1), r.hand ? other : a),
          blend(pose.arms[1], wave(r.hand ? 1 : -1), r.hand ? a : other),
        ],
      }
    })
    return this.poses
  }
}
