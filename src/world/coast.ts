import { shoreRadius, type Island, type Reef } from '../game/chart'
import { random, TAU, type Random, mix } from '../game/math'
import {
  choose,
  Model,
  type Paint,
  type V,
  tint,
  N,
  CREAM,
  FOLIAGE,
  WIND,
  IRON,
  INK,
  RED,
  GOLD,
  ROPE,
  WOOD,
  LIGHT,
} from './model'
import { envelope, lifeRing, parcel, pennant } from './ship'

const STONE = ['#8a8979', '#a39981', '#8d8875', '#777b74', '#958971', '#aa9c84', '#828483']
export const LEAF = ['#588640', '#619437', '#7ea338', '#699631', '#87b239', '#3e8248', '#92b634']
export function rock(m: Model, at: V, size: V, rand: Random, shale = STONE) {
  const c = choose(shale, rand())
  const sides = 5 + Math.floor(rand() * 3)
  m.group(
    at,
    [rand(-0.24, 0.24), rand(-N, N), rand(-0.21, 0.21)],
    () => {
      const row = (y: number, s: number) =>
        Array.from({ length: sides }, (_, i): V => {
          const a = (i * TAU) / sides
          const t = s * rand(0.92, 1.07)
          return [Math.sin(a) * t, y + rand(-0.042, 0.042), Math.cos(a) * t]
        })
      const bottom = row(-0.92, 0.87),
        mid = row(0.29, 1),
        top = row(0.83, rand(0.56, 0.83))
      for (let i = 0; i < sides; i++) {
        const j = (i + 1) % sides
        m.face(
          [bottom[i], bottom[j], mid[j], mid[i]],
          tint(c, rand(0.87, 1.02)),
          [0.58, 0.61, 0.97, 0.96],
        )
        m.face([mid[i], mid[j], top[j], top[i]], tint(c, rand(0.97, 1.05)), [0.95, 0.98, 1, 1])
      }
      m.face(top, tint(c, 1.07))
    },
    size,
  )
}
export function puff(m: Model, at: V, r: number, rand: Random, col = choose(LEAF, rand())) {
  const [x, y, z] = at
  m.surface(FOLIAGE, () => {
    m.ball([x, y + r * 0.42, z], [r, r * rand(0.66, 0.98), 0.87 * r], col, 0, [rand(), rand(), rand()])
    for (let j = 0; j < 4; j++) {
      const a = j * 1.622 + rand(-0.28, 0.28)
      const d = rand(0.38, 0.74) * r
      const size = r * rand(0.35, 0.68)
      m.ball(
        [x + Math.sin(a) * d, y + 0.52 * size + rand(0, 0.22 * r), z + Math.cos(a) * d],
        [size, 0.89 * size, 0.93 * size],
        tint(col, rand(0.9, 1.16)),
        0,
        a,
      )
    }
  })
}
export function pine(
  m: Model,
  at: V,
  h: number,
  rand: Random,
  col = choose(['#377b4e', '#39784f', '#2f7350', '#43894b', '#447d43'], rand()),
) {
  m.group(at, rand(0, TAU), () => {
    m.cyl([0, h * 0.34, 0], h * 0.017, h * 0.046, h * 0.69, '#72462e', 8)
    const w = rand(0.184, 0.264)
    m.surface(FOLIAGE, () => {
      for (let j = 0; j < 4; j++) {
        const r = h * w * (1 - 0.153 * j)
        m.cyl(
          [0, h * (0.392 + j * 0.154), 0],
          r * (j === 3 ? 0.048 : 0.147),
          r,
          h * (0.412 - 0.019 * j),
          tint(col, 0.79 + j * 0.126),
          9,
          j * 0.5,
          true,
        )
        m.cyl(
          [0, h * (0.18 + j * 0.164), 0],
          r,
          r * 0.65,
          h * 0.048,
          tint(col, 0.67 + j * 0.13),
          9,
          j * 0.5,
          true,
        )
      }
    })
  })
}
export function tree(
  m: Model,
  at: V,
  h: number,
  rand: Random,
  col = choose(LEAF, rand()),
  fruit?: Paint,
) {
  m.group(at, rand(0, TAU), () => {
    m.cyl([0, h * 0.28, 0], h * 0.024, h * 0.051, h * 0.57, '#754628', 7)
    const lean = rand(-0.09, 0.09)
    m.beam([0, h * 0.19, 0], [lean * h, h * 0.67, 0], 0.043 * h, '#865036', 7)
    for (let i = 0; i < 3; i++) {
      const a = (i * TAU) / 3
      m.beam(
        [0, h * 0.35, 0],
        [Math.sin(a) * h * 0.15, h * 0.626, Math.cos(a) * h * 0.15],
        0.022 * h,
        '#825233',
      )
    }
    const r = h * rand(0.235, 0.335)
    m.surface(FOLIAGE, () => {
      m.ball([0, h * 0.695, 0], [r * 1.08, r * 1.1, r], col, 1)
      for (let i = 0; i < 10; i++) {
        const a = i * 2.4,
          y = i * 0.11 - 0.5,
          d = r * Math.sqrt(0.48 - 0.35 * y * y)
        const size = r * rand(0.46, 0.731)
        const x = Math.sin(a) * d,
          z = Math.cos(a) * d
        m.ball(
          [x, h * 0.711 + r * y, z],
          [size, size * rand(0.88, 1.23), size],
          tint(col, 1 + y * 0.21 + rand(-0.086, 0.086)),
          i % 2,
          rand(),
        )
        if (fruit) m.oval([x * 1.81, h * 0.7 + r * y, z * 1.81], h * 0.047, fruit, 7)
      }
    })
  })
}
export function tuft(m: Model, at: V, size: number, rand: Random, flower?: string) {
  const shade = choose(['#80a73f', '#91b52e', '#a5be35', '#689534', '#aec144'], rand())
  m.group(
    at,
    rand(0, TAU),
    () => {
      m.surface(WIND, () => {
        for (let i = 0; i < 4; i++) {
          const x = rand(-0.4, 0.4),
            z = rand(-0.39, 0.39)
          m.face(
            [
              [x - 0.13, 0, z - 0.06],
              [x + 0.13, 0, z + 0.06],
              [x + rand(-0.6, 0.59), rand(0.63, 1.32), z + rand(-0.5, 0.5)],
            ],
            shade,
            [0.69, 0.72, 1.2],
          )
        }
        if (flower) {
          m.beam([0, 0, 0], [0.07, 1.29, 0], 0.049, '#5e893a')
          m.ball([0.07, 1.3, 0], [0.38, 0.24, 0.35], flower, 0)
          m.ball([0.09, 1.49, 0.07], 0.14, GOLD, 0)
        }
      })
    },
    size,
  )
}
export function reef(m: Model, k: Reef) {
  const rand = random(k.seed + 96)
  const r = k.radius,
    h = r * (k.green ? 0.72 : rand(0.44, 0.82))
  rock(m, [0, -0.05, 0], [r, h, r * 0.94], rand)
  if (k.green) {
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4
      const d = rand(0.05, 0.8) * r
      puff(
        m,
        [Math.sin(a) * d, h * (0.76 - (0.11 * d) / r), Math.cos(a) * d],
        r * rand(0.16, 0.37),
        rand,
      )
    }
    if (r > 2) {
      for (let i = 0; i < 3; i++)
        pine(m, [rand(-0.26, 0.26) * r, h * 0.58, rand(-0.38, 0.38) * r], r * rand(0.74, 1.44), rand)
    }
  }
}
export function land(m: Model, k: Island, rand: Random) {
  const radius = k.radius,
    h = k.height,
    n = k.edge.length
  const row = (y: number, scale: number, jitter: number) =>
    Array.from({ length: n }, (_, i): V => {
      const a = (TAU * i) / n
      const r = radius * shoreRadius(a, k.seed) * scale + rand(-jitter, jitter)
      return [Math.sin(a) * r, y + rand(-0.62, 0.62) * jitter, Math.cos(a) * r]
    })
  let prev = row(-1.2, 1.05, 0.13)
  function layer(y: number, r: number, v: number, color: Paint, shadow = 1) {
    const next = row(y, r, v)
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n
      m.face([prev[i], prev[j], next[j], next[i]], tint(color, rand(0.97, 1.02)), [shadow, shadow, 1, 1])
    }
    prev = next
  }
  layer(0.22, 0.985, 0.085, '#f2ca8e', 0.76)
  layer(0.48, 0.927, 0.12, '#ffe1a0', 0.96)
  layer(h - 0.23, 0.823, 0.16, '#bd9768', 0.76)
  layer(h - 0.067, 0.81, 0.096, '#8eae36', 0.77)
  layer(h, 0.779, 0, '#b1c641')
  const center: V = [0, h, 0]
  for (let i = 0; i < n; i++) {
    m.face([center, prev[i], prev[(i + 1) % n]], '#b5cb50', [1, 1.005, 1])
  }
  for (let i = 0; i < 80; i++) {
    const a = (i * TAU) / 80 + rand(-0.05, 0.05)
    if (Math.sin(a * 0.5) < 0.114) continue
    const r = radius * shoreRadius(a, k.seed)
    const d = r * rand(0.86, 0.934)
    const s = rand(0.5, 1.44) * radius * 0.093
    const high = rand(0.61, 1.28) * (h - 0.28)
    const x = Math.sin(a) * d,
      z = Math.cos(a) * d
    rock(m, [x, 0.32, z], [s * 1.12, high, s * 1.04], rand)
    if (rand() < 0.76) rock(m, [x * 1.095, -0.02, z * 1.095], [s * 0.62, s * 0.56, s * 0.656], rand)
    if (rand() < 0.46) puff(m, [x * 0.93, h * 0.72, z * 0.93], s * 0.82, rand)
  }
  for (let i = 0; i < 110; i++) {
    const a = rand(0.15, TAU - 0.15)
    const r = radius * shoreRadius(a, k.seed) * rand(0.682, 0.808)
    const x = Math.sin(a) * r,
      z = Math.cos(a) * r
    const size = rand(0.22, 1.01)
    puff(m, [x, h - rand(0.05, 0.37), z], size, rand)
    if (i % 3 === 0) tuft(m, [x * 0.933, h, z * 0.933], 0.32, rand, CREAM)
  }
  for (let i = 0; i < 312; i++) {
    const a = rand(0, TAU)
    const r = radius * shoreRadius(a, k.seed) * Math.sqrt(rand(0.032, 0.561))
    const x = Math.sin(a) * r,
      z = Math.cos(a) * r
    if (Math.abs(x) < 1.47 && z > 0) continue
    tuft(
      m,
      [x, h, z],
      rand(0.099, 0.297),
      rand,
      i % 4 === 1 ? choose([CREAM, '#ffbd1c', CREAM, '#fa7e41'], rand()) : undefined,
    )
  }
}

export function dock(m: Model, k: Island, rand: Random) {
  const h = k.height
  const r = k.radius
  const z0 = r * 0.624,
    z1 = r + 3.88
  const planks = 30
  const step = (z1 - z0) / planks
  const level = (z: number) => mix(h + 0.085, 1.02, Math.min(1, (z - z0) / (r * 0.42)))
  const slope = Math.atan2(h + 0.085 - 1.02, r * 0.42)
  for (const s of [-1, 1]) {
    m.beam([s * 0.81, h - 0.13, z0], [s * 0.81, 0.84, z0 + r * 0.42], 0.146, '#744b37')
    m.beam([s * 0.81, 0.84, z0 + r * 0.42], [s * 0.81, 0.84, z1], 0.146, '#744b37')
  }
  for (let i = 0; i < planks; i++) {
    const z = z0 + step * (i + 0.5),
      y = level(z)
    const w = i >= planks - 9 ? 3.99 : 2.48
    m.box([0, y, z], [w + rand(-0.1, 0.1), 0.16, step - 0.021], choose(WOOD, rand()), [
      z - z0 < r * 0.42 ? slope : 0,
      rand(-0.013, 0.013),
      0,
    ])
    for (let s of [-1, 1]) {
      m.cyl([s * 0.888, y + 0.085, z], 0.027, 0.027, 0.02, '#604133', 6)
      if (i % 5 === 0 && i < planks - 9) {
        m.cyl([s * 1.109, y - 0.66, z], 0.114, 0.161, 2.62, '#704732', 9)
        m.cyl([s * 1.109, y + 0.64, z], 0.126, 0.14, 0.108, '#d5985b', 9)
        m.cyl([s * 1.109, y + 0.463, z], 0.14, 0.14, 0.102, ROPE, 10)
        if (i >= 5)
          m.beam(
            [s * 1.109, level(z - 5 * step) + 0.487, z - 5 * step],
            [s * 1.109, y + 0.487, z],
            0.044,
            ROPE,
          )
      }
    }
  }
  for (const s of [-1, 1]) {
    for (let z of [z1 - 0.244, z1 - 2.06]) {
      m.cyl([s * 1.812, 0.61, z], 0.17, 0.196, 2.09, '#694633', 10)
      for (let i = 0; i < 3; i++)
        m.ring([s * 1.812, 1.339 + i * 0.058, z], 0.18, 0.038, ROPE, [N / 2, 0, 0], 10)
      m.cyl([s * 1.812, 1.661, z], 0.166, 0.188, 0.078, '#c4945d')
    }
    m.ring([s * 2.05, 0.72, z1 - 1.08], 0.322, 0.122, INK, [0, N / 2, 0])
    m.beam([s * 1.82, 1.34, z1 - 2.05], [s * 2.06, 1.02, z1 - 1.08], 0.038, ROPE)
    m.ring([s * 0.99, 0.7, z1 + 0.033], 0.277, 0.11, INK, [0, 0, 0])
  }
  const z = z1 - 2.48
  m.cyl([-1.19, 2.69, z], 0.047, 0.084, 3.32, IRON)
  m.oval([-1.19, 4.42, z], 0.097, GOLD)
  pennant(m, [-1.19, 3.58, z], 1.46, 0.74, k.hue, 2.33)
  m.beam([-1.19, 3.21, z], [-0.57, 3.21, z], 0.059, INK)
  m.surface(LIGHT, () => m.cyl([-0.57, 2.973, z], 0.116, 0.15, 0.34, '#ffda64', 8))
  m.cyl([-0.57, 3.181, z], 0.113, 0.222, 0.111, INK, 8)
  m.cyl([-0.57, 2.786, z], 0.156, 0.123, 0.074, INK, 8)
  lifeRing(m, [-1.19, 1.933, z + 0.11], 0.339, 0)
  parcel(m, [1.27, 1.452, z1 - 1.64], 0.124, 1.33)
  parcel(m, [1.33, 2.012, z1 - 1.64], -0.12, 0.74, '#ba7651')
  m.cyl([-1.13, 1.48, z1 - 0.879], 0.071, 0.078, 0.809, IRON)
  m.box([-1.13, 2.03, z1 - 0.879], [0.76, 0.684, 0.561], RED, 0, 0.118)
  m.box([-1.13, 2.196, z1 - 0.582], [0.47, 0.062, 0.016], INK)
  envelope(m, [-1.13, 1.986, z1 - 0.572], 0.369, 0, RED, CREAM)
}
