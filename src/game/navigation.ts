import { ISLANDS, REEFS, RIM } from './chart'
import { clamp, dist, nearestOnLine, offset, type Point } from './math'

// Collision and the navigator share the very same shoreline. A union of disks
// covers the islands' coarse interior, irregular edge, pier, and scattered reefs.
type Shallow = Point & { r: number }
const land: Shallow[] = []
for (const k of ISLANDS) {
  land.push({ x: k.x, z: k.z, r: k.radius * 0.84 })
  for (const p of k.edge) {
    const inward = 0.8
    land.push({ x: k.x + (p.x - k.x) * inward, z: k.z + (p.z - k.z) * inward, r: k.radius * 0.205 })
  }
  for (let z = k.radius * 0.7; z <= k.radius + 3.8; z += 0.8)
    land.push({ ...offset(k, k.yaw, 0, z), r: 1.1 })
  land.push({ ...k.dock, r: 1.15 })
}
for (const p of REEFS) land.push({ x: p.x, z: p.z, r: p.radius })
const HULL = 1.06
const CELL = 8
const key = (x: number, z: number) => x * 1000 + z
const cells = new Map<number, Shallow[]>()
for (const reef of land) {
  const m = reef.r + HULL + 3
  for (let x = Math.floor((reef.x - m) / CELL); x <= Math.floor((reef.x + m) / CELL); x++)
    for (let z = Math.floor((reef.z - m) / CELL); z <= Math.floor((reef.z + m) / CELL); z++) {
      const id = key(x, z)
      if (!cells.has(id)) cells.set(id, [])
      cells.get(id)!.push(reef)
    }
}
const nearby = ({ x, z }: Point) => cells.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) ?? []
export function safe(p: Point, pad = 0) {
  if (p.x * p.x + p.z * p.z > (RIM - HULL - pad) ** 2) return false
  for (const c of nearby(p)) {
    if ((p.x - c.x) ** 2 + (p.z - c.z) ** 2 < (c.r + HULL + pad) ** 2) return false
  }
  return true
}
export function clearLine(a: Point, b: Point, pad = 0) {
  // Check every crossed cell's obstacles against the entire segment.
  if (!safe(a, pad) || !safe(b, pad)) return false
  const steps = Math.ceil(dist(a, b) / (CELL * 0.3))
  let last: Shallow[] | undefined
  for (let i = 0; i <= steps; i++) {
    const t = steps ? i / steps : 0
    const group = nearby({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t })
    if (group === last) continue
    for (const c of group) {
      const { x, z } = nearestOnLine(c, a, b)
      if ((x - c.x) ** 2 + (z - c.z) ** 2 < (c.r + HULL + pad) ** 2) return false
    }
    last = group
  }
  return true
}
export function pushFree(p: Point, pad = 0) {
  const result = { x: p.x, z: p.z }
  for (let i = 0; i < 10; i++) {
    const len = Math.hypot(result.x, result.z)
    const max = RIM - HULL - pad - 0.002
    if (len > max) {
      result.x *= max / len
      result.z *= max / len
    }
    let deep = 0.000001
    let dx = 0,
      dz = 0
    for (const c of nearby(result)) {
      const d = dist(result, c)
      const pen = c.r + HULL + pad - d
      if (pen > deep) {
        deep = pen
        dx = d ? (result.x - c.x) / d : 0
        dz = d ? (result.z - c.z) / d : 1
      }
    }
    if (!dx && !dz) return result
    result.x += dx * (deep + 0.002)
    result.z += dz * (deep + 0.002)
  }
  return result
}

const STEP = 2
const margin = 0.56
type Node = { point: Point; g: number; f: number; parent?: Node }
class Queue {
  nodes: Node[] = []
  put(n: Node) {
    let i = this.nodes.length
    while (i > 0) {
      const j = (i - 1) >> 1
      if (this.nodes[j].f <= n.f) break
      this.nodes[i] = this.nodes[j]
      i = j
    }
    this.nodes[i] = n
  }
  take() {
    const head = this.nodes[0],
      n = this.nodes.pop()!
    if (this.nodes.length) {
      let i = 0
      while (i * 2 + 1 < this.nodes.length) {
        let j = i * 2 + 1
        if (j + 1 < this.nodes.length && this.nodes[j + 1].f < this.nodes[j].f) j++
        if (this.nodes[j].f >= n.f) break
        this.nodes[i] = this.nodes[j]
        i = j
      }
      this.nodes[i] = n
    }
    return head
  }
}
export function route(start: Point, destination: Point): Point[] {
  const a = pushFree(start, 0.04),
    b = pushFree(destination, 0.12)
  if (!safe(a) || !safe(b)) return []
  const lead = pushFree(a, margin + 0.04)
  const from = safe(lead, margin) && clearLine(a, lead) ? lead : a
  const result = dist(a, from) > 0.1 ? [from] : []
  if (clearLine(from, b, 0.025)) return result.concat(b)
  const q = new Queue(),
    cost = new Map<number, number>()
  const root = { point: from, g: 0, f: dist(from, b) }
  q.put(root)
  const id = (p: Point) => key(Math.round(p.x / STEP), Math.round(p.z / STEP))
  cost.set(id(from), 0)
  while (q.nodes.length) {
    const n = q.take()
    if (n.g > cost.get(id(n.point))!) continue
    if ((n.g > 0 || dist(n.point, b) < 12) && clearLine(n.point, b, 0.02)) {
      const chain: Point[] = [b]
      for (let t: Node | undefined = n; t?.parent; t = t.parent) chain.unshift(t.point)
      // Pull tight between the points with room to coast around a headland.
      let previous = from
      for (let i = 0; i < chain.length; i++) {
        let j = chain.length - 1
        while (j > i && !clearLine(previous, chain[j], j === chain.length - 1 ? 0.08 : margin * 0.8)) j--
        previous = chain[j]
        result.push(previous)
        i = j
      }
      return result
    }
    const cx = Math.round(n.point.x / STEP),
      cz = Math.round(n.point.z / STEP)
    const radius = n === root ? 2 : 1
    for (let dx = -radius; dx <= radius; dx++)
      for (let dz = -radius; dz <= radius; dz++) {
        if (dx === 0 && dz === 0) continue
        const p = { x: (cx + dx) * STEP, z: (cz + dz) * STEP },
          k = id(p)
        const g = n.g + dist(n.point, p)
        if (
          g >= (cost.get(k) ?? Infinity) - 0.00001 ||
          !safe(p, margin) ||
          !clearLine(n.point, p, n === root ? 0.005 : margin * 0.9)
        )
          continue
        cost.set(k, g)
        q.put({ point: p, g, f: g + dist(p, b) * 1.055, parent: n })
      }
  }
  return []
}
export const distanceAlong = (p: Point, path: Point[]) =>
  path.reduce((s, v, i) => s + dist(i ? path[i - 1] : p, v), 0)
export function sampleRoute(p: Point, path: Point[], distance: number) {
  let a = p
  for (const b of path) {
    const l = dist(a, b)
    if (l >= distance) {
      const t = clamp(distance / (l || 1))
      return { x: a.x + t * (b.x - a.x), z: a.z + t * (b.z - a.z) }
    }
    distance -= l
    a = b
  }
  return a
}
