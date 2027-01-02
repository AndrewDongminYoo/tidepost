import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { ISLANDS } from '../src/game/chart'
import { bearing, dist, offset, wrapAngle } from '../src/game/math'
import { NEIGHBORS, Neighbors, work, type Pose } from '../src/game/neighbors'
import { buildIsland } from '../src/world/island'

const raised = (p: Pose) => Math.max(p.arms[0][1], p.arms[1][1])
const away = { x: 999, z: 999 }
// Every ray below stays within 0.3 of a person's x, so the other triangles cannot matter.
function scenery(root: T.Object3D, low: number, high: number) {
  const kept: number[] = []
  const v = new T.Vector3()
  // The hidden garland hangs above the heads, and only after a delivery.
  root.traverseVisible((o) => {
    if (!(o instanceof T.Mesh)) return
    const { index, attributes } = o.geometry
    const points = Array.from({ length: attributes.position.count }, (_, i) =>
      v.fromBufferAttribute(attributes.position, i).applyMatrix4(o.matrixWorld).toArray(),
    )
    for (let i = 0; i < index.count; i += 3) {
      const face = [0, 1, 2].map((j) => points[index.getX(i + j)])
      const xs = face.map((p) => p[0])
      if (Math.max(...xs) >= low && Math.min(...xs) <= high) kept.push(...face.flat())
    }
  })
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(kept, 3))
  return new T.Mesh(geometry, new T.MeshBasicMaterial({ side: T.DoubleSide }))
}
test('neighbors stand on the ground, in the open, and in view of the fixed camera', () => {
  const angle = (35 * Math.PI) / 180
  const camera = new T.Vector3(0, Math.sin(angle), Math.cos(angle))
  const problems = new Set<string>()
  const standing = new Neighbors().update(0, away)
  for (const k of ISLANDS) {
    const { root } = buildIsland(k, new T.MeshBasicMaterial())
    root.updateMatrixWorld(true)
    for (const [id, n] of NEIGHBORS.entries()) {
      if (n.island !== k.id) continue
      const { y } = standing[id]
      const stances = Array.from({ length: 24 }, (_, i) => work(n, i * 1.37))
      const xs = stances.map((p) => p.x)
      const solid = scenery(root, Math.min(...xs) - 0.35, Math.max(...xs) + 0.35)
      for (const p of stances) {
        const at = (h: number) => new T.Vector3(p.x, y + h, p.z)
        const hit = (from: T.Vector3, to: T.Vector3, far: number) =>
          new T.Raycaster(from, to, 0, far).intersectObject(solid)[0]
        const ground = hit(at(1.2), new T.Vector3(0, -1, 0), 5)
        if (!ground || Math.abs(ground.point.y - y) > 0.13)
          problems.add(`${n.who} floats or sinks: ${ground?.point.y} instead of ${y}`)
        for (const h of [0.6, 1.3, 1.8]) {
          const front = hit(at(h), camera, 40)
          if (front) problems.add(`${n.who} is hidden at height ${h}, ${front.distance.toFixed(1)} away`)
        }
        for (let j = 0; j < 8; j++) {
          const side = offset({ x: 0, z: 0 }, (j * Math.PI) / 4, 0, 1)
          if (hit(at(0.9), new T.Vector3(side.x, 0, side.z), 0.3))
            problems.add(`${n.who} touches scenery`)
        }
      }
    }
  }
  assert.deepEqual([...problems], [])
})
test('a neighbor works, greets an arriving boat, and returns to work', () => {
  const people = new Neighbors()
  const k = ISLANDS[0]
  let t = 0
  const run = (seconds: number, boat = away, alarm = -100) => {
    for (const end = t + seconds; t < end; t += 1 / 30) people.update(t, boat, alarm)
    return people.poses[0]
  }
  const before = run(3)
  assert.ok(raised(before) < 0.5)
  const moved = run(3)
  assert.ok(dist(before, moved) > 0.2, 'The work goes on')
  const greeting = run(2.5, k.berth)
  assert.ok(raised(greeting) > 1.6, 'The hand is up')
  assert.ok(Math.abs(wrapAngle(greeting.yaw - bearing(greeting, k.berth))) < 0.1, 'Facing the boat')
  assert.ok(raised(run(7, k.berth)) < 0.5, 'Back to work beside a moored boat')
  assert.ok(raised(run(2, k.berth, t)) > 1.6, 'The horn gets an answer')
})
test('reduced motion shows one raised hand that does not move', () => {
  const people = new Neighbors()
  const first = structuredClone(people.update(0, ISLANDS[0].berth, -10, true))
  assert.ok(raised(first[0]) > 1.6)
  assert.ok(raised(first[1]) < 0.5, 'Distant neighbors work')
  assert.deepEqual(people.update(0, ISLANDS[0].berth, -10, true), first)
})
test('the two pupils keep their distance while a slow boat comes and goes', () => {
  const people = new Neighbors()
  const k = ISLANDS[4]
  const [a, b] = NEIGHBORS.flatMap((n, i) => (n.chore === 'play' ? [i] : []))
  let least = Infinity
  for (let t = 0; t < 90; t += 1 / 30) {
    const boat = offset(k, k.yaw, 0, 18 + Math.abs(t - 45) * 0.5)
    const poses = people.update(t, boat, t > 70 ? 70 : -100)
    least = Math.min(least, dist(poses[a], poses[b]))
  }
  assert.ok(least > 1.2, 'Closest: ' + least)
})
test('only the neighbors who were near when the horn sounded answer it', () => {
  const k = ISLANDS[0]
  const answer = (start: number, speed: number) => {
    const people = new Neighbors()
    let most = 0
    for (let t = 0; t < 5; t += 1 / 30) {
      const boat = offset(k, k.yaw, 0, 5.9 + start + t * speed)
      most = Math.max(most, raised(people.update(t, boat, t < 1 ? -100 : 1)[0]))
    }
    return most > 1.6
  }
  assert.ok(answer(28, 5), 'The boat left after the horn')
  assert.ok(!answer(49, -5), 'The boat came near after the horn')
})
