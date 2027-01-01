import { Boat } from '../src/game/boat'
import { ISLANDS, SPAWN, REEFS, RIM } from '../src/game/chart'
import { random, dist, TAU, offset, type Point } from '../src/game/math'
import { safe, pushFree, route, clearLine } from '../src/game/navigation'
const rng = random(370)
const steps = Number(process.argv[2] || 2500)
const shore: Point[] = []
for (const p of [...ISLANDS, ...REEFS]) {
  for (let i = 0; i < 16; i++) {
    const pos = pushFree(offset(p, (i * TAU) / 16, 0, p.radius + 0.85))
    if (safe(pos)) shore.push(pos)
  }
}
const failures = { noRoute: 0, intersects: 0, stuck: 0, land: 0 }
const first: Record<string, unknown> = {}
function fail(k: keyof typeof failures, args: unknown) {
  failures[k]++
  first[k] ??= args
}
for (let i = 0; i < steps; i++) {
  const start = shore[Math.floor(rng(0, shore.length))]
  const dest = ISLANDS[i % 7].berth
  const b = new Boat({ ...start, yaw: rng(-Math.PI, Math.PI) })
  if (!b.sail(dest)) {
    fail('noRoute', { start, dest })
    continue
  }
  const path = b.path.slice()
  for (const [j, p] of path.entries()) {
    if (!clearLine(path[j - 1] ?? start, p)) fail('intersects', { start, dest, path })
  }
  for (let j = 0; j < 650 && b.target; j++) {
    b.update(0.138)
    if (!safe(b)) fail('land', { start, dest, path })
  }
  if (dist(b, dest) > 0.36) fail('stuck', { start, dest, path, b })
  if (i % 500 === 0) console.log('tested', i, failures)
}
console.log('Summary', steps, JSON.stringify({ failures, first }, null, 1))
