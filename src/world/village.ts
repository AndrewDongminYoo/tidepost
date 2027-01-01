import {
  N,
  Model,
  tint,
  choose,
  type V,
  INK,
  CREAM,
  WINDOW,
  GOLD,
  GLASS,
  IRON,
  RED,
  LIGHT,
  LAMP,
} from './model'
import { type Random, TAU } from '../game/math'
import { tree, pine, tuft, puff } from './coast'
import { pennant } from './ship'
const TILE = '#da4b28',
  WALL = '#ffebc3',
  TRIM = '#744029'
export function windowPane(m: Model, at: V, yaw: number, w: number, h: number, col = CREAM) {
  m.group(at, yaw, () => {
    m.box([0, 0, 0], [w + 0.147, h + 0.14, 0.085], col)
    m.surface(LIGHT, () => m.box([0, 0, 0.05], [w, h, 0.048], WINDOW))
    m.box([0, 0, 0.08], [0.046, h, 0.055], col)
    m.box([0, 0.062, 0.08], [w, 0.042, 0.054], col)
    m.box([0, -h * 0.5 - 0.06, 0.044], [w + 0.24, 0.106, 0.22], col)
  })
}
export function cottage(
  m: Model,
  at: V,
  yaw: number,
  scale: number,
  rand: Random,
  roof = TILE,
  wall = WALL,
  trim = TRIM,
) {
  m.group(
    at,
    yaw,
    () => {
      const w = 1.94,
        d = 1.55,
        h = 2.55,
        pitch = 0.56
      m.box([0, h * 0.5, 0], [w * 2, h, d * 2], wall)
      m.box([0, 0.17, 0], [w * 2 + 0.15, 0.36, d * 2 + 0.15], '#927864')
      for (const s of [-1, 1]) {
        m.face(
          [
            [-w * s, h - 0.005, d * s],
            [w * s, h - 0.005, d * s],
            [0, h + w * pitch, d * s],
          ],
          wall,
        )
        m.box([0, h - 0.164, d * s], [w * 2, 0.088, 0.108], trim)
        for (const side of [-1, 1]) m.box([s * w, h / 2, side * d], [0.115, h, 0.124], trim)
        for (const j of [-1, 1]) {
          windowPane(m, [j * 1.2, 1.43, s * d], s === 1 ? 0 : N, 0.725, 0.95, CREAM)
          windowPane(m, [s * w, 1.44, j * 0.724], (s * N) / 2, 0.59, 0.91, CREAM)
        }
        m.box([0, 1.15, s * (d + 0.044)], [0.95, 2.06, 0.158], trim)
        m.box([0, 1.078, s * (d + 0.109)], [0.762, 1.979, 0.108], tint(roof, 0.83))
        windowPane(m, [0, 1.581, s * (d + 0.17)], s === 1 ? 0 : N, 0.436, 0.454, CREAM)
        m.oval([0.26, 1.033, s * (d + 0.228)], 0.06, GOLD)
        m.box([0, 0.135, s * (d + 0.307)], [1.222, 0.282, 0.553], '#baa280')
        m.box([0, 0.071, s * (d + 0.63)], [1.337, 0.148, 0.276], '#c5b397')
        m.cyl([0, 2.879, s * (d + 0.056)], 0.26, 0.26, 0.14, trim, 14, [N / 2, 0, 0])
        m.surface(LIGHT, () =>
          m.cyl([0, 2.879, s * (d + 0.121)], 0.187, 0.187, 0.031, WINDOW, 14, [N / 2, 0, 0]),
        )
        m.group([0, h + w * pitch + 0.09, 0], [0, 0, -s * Math.atan(pitch)], () => {
          const len = (w + 0.284) * Math.sqrt(1 + pitch * pitch)
          m.box([s * len * 0.5, -0.118, 0], [len, 0.216, d * 2 + 0.639], trim)
          for (let i = 0; i < 8; i++) {
            const x = ((i + 0.5) * len) / 8
            m.box(
              [s * x, 0.039, 0],
              [len / 8 + 0.021, 0.104, 2 * d + 0.681],
              tint(roof, rand(0.951, 1.027)),
              [0, 0, -s * 0.12],
            )
          }
          for (let i = -9; i <= 9; i++) {
            m.cyl(
              [s * len * 0.514, 0.094, i * 0.201],
              0.041,
              0.041,
              len,
              tint(roof, rand(0.957, 1.08)),
              6,
              [0, 0, N / 2],
            )
          }
          for (const q of [-1, 1])
            m.box([s * len * 0.5, 0.018, q * (d + 0.358)], [len, 0.125, 0.091], tint(roof, 0.84))
        })
      }
      m.cyl([0, h + w * pitch + 0.153, 0], 0.121, 0.121, 2 * d + 0.893, tint(roof, 0.94), 10, [
        N / 2,
        0,
        0,
      ])
      m.box([-1.11, 3.51, -0.631], [0.489, 1.639, 0.561], wall)
      m.box([-1.11, 4.33, -0.631], [0.621, 0.193, 0.667], trim)
      m.box([-1.11, 4.427, -0.631], [0.36, 0.052, 0.376], INK)
    },
    scale,
  )
}

export function beacon(m: Model, at: V, yaw: number, scale: number, on = true) {
  m.group(
    at,
    yaw,
    () => {
      m.cyl([0, 0.245, 0], 1.757, 1.891, 0.523, '#968373', 24)
      m.cyl([0, 0.531, 0], 1.712, 1.787, 0.181, CREAM, 24)
      let last = 1.604,
        y = 0.57
      for (const [h, c] of [
        [1.71, CREAM],
        [1.48, RED],
        [1.42, CREAM],
        [1.436, RED],
        [0.42, CREAM],
      ] as const) {
        const next = last - 0.083 * h
        m.cyl([0, y + h * 0.5, 0], next, last, h, c, 32)
        y += h
        last = next
      }
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * TAU
        m.group([0, 0, 0], a, () => {
          if (i % 4 === 0) {
            windowPane(m, [0, 4.483, 1.286], 0, 0.385, 0.72, IRON)
            windowPane(m, [0, 2.869, 1.425], 0, 0.289, 0.49, CREAM)
          }
          m.box([0, 6.895, 1.224], [0.115, 0.49, 0.525], INK, [0.664, 0, 0])
          m.beam([0, 7.466, 1.556], [0, 8.234, 1.556], 0.038, IRON)
        })
      }
      m.box([0, 1.366, 1.564], [0.93, 1.83, 0.16], INK)
      m.box([0, 1.352, 1.687], [0.741, 1.783, 0.14], '#307585')
      m.cyl([0, 1.921, 1.753], 0.187, 0.187, 0.059, IRON, 16, [N / 2, 0, 0])
      m.oval([0.217, 1.218, 1.76], 0.068, GOLD)
      m.box([0, 2.334, 1.737], [1.21, 0.135, 0.78], RED, [0.31, 0, 0])
      for (let i = 0; i < 3; i++)
        m.box([0, 0.399 - i * 0.166, 1.936 + 0.281 * i], [1.193 + 0.073 * i, 0.348, 0.369], '#c4aa88')
      m.cyl([0, 7.066, 0], 1.612, 1.132, 0.382, INK, 28)
      m.cyl([0, 7.321, 0], 1.721, 1.721, 0.189, IRON, 32)
      m.cyl([0, 7.439, 0], 1.711, 1.717, 0.083, CREAM, 32)
      m.cyl([0, 7.648, 0], 1.012, 1.138, 0.374, RED, 24)
      for (let i = 0; i < 2; i++)
        m.ring([0, 7.831 + 0.43 * i, 0], 1.556, 0.036 + i * 0.017, IRON, [N / 2, 0, 0], 28)
      m.surface(on ? LAMP : LIGHT, () =>
        m.cyl([0, 8.454, 0], 0.915, 0.911, 1.3, on ? '#ffe384' : GLASS, 12),
      )
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU
        m.cyl([Math.sin(a) * 0.93, 8.46, Math.cos(a) * 0.93], 0.047, 0.058, 1.375, IRON, 8)
      }
      m.ring([0, 8.483, 0], 0.917, 0.026, IRON, [N / 2, 0, 0], 24)
      m.cyl([0, 9.151, 0], 1.271, 1.203, 0.172, INK, 24)
      m.cyl([0, 9.507, 0], 0.42, 1.364, 0.615, RED, 24)
      m.cyl([0, 9.861, 0], 0.19, 0.44, 0.123, INK, 20)
      m.oval([0, 10.051, 0], 0.18, GOLD, 12)
      m.cyl([0, 10.61, 0], 0.028, 0.044, 1.07, IRON)
      m.oval([0, 11.171, 0], 0.074, GOLD)
      pennant(m, [0, 10.404, 0], 1.49, 0.628, RED, 2.907)
    },
    scale,
  )
}
export function fence(m: Model, at: V, yaw: number, length: number, col = CREAM) {
  m.group(at, yaw, () => {
    const count = Math.ceil(length / 1.27)
    for (let i = 0; i <= count; i++) {
      m.box([(i * length) / count, 0.399, 0], [0.156, 0.86, 0.165], col)
      m.cyl([(i * length) / count, 0.88, 0], 0.011, 0.124, 0.122, col, 4, N / 4)
    }
    for (const y of [0.265, 0.63]) m.box([length / 2, y, -0.07], [length, 0.108, 0.091], col)
  })
}
export function lanternIsland(m: Model, rand: Random) {
  beacon(m, [-2.03, 0, 0.712], -0.189, 1)
  cottage(m, [2.45, 0, 1.51], -0.558, 0.909, rand)
  fence(m, [-5.64, 0, 2.12], -0.865, 3.54)
  fence(m, [-3.38, 0, 4.78], -0.286, 2.24)
  fence(m, [1.32, 0, 5.36], 0.36, 3.01)
  for (let j = 0; j < 20; j++) {
    const z = rand(2.85, 6.6),
      w = rand(0.334, 0.85)
    m.cyl(
      [rand(-0.8, 0.8) - 0.34 * (5.693 - z), 0.014, z],
      w * 0.74,
      w * 0.787,
      0.018,
      '#e8c580',
      8,
      rand(),
    )
  }
  for (let i = 0; i < 14; i++) {
    const a = rand(1.447, 4.712),
      r = rand(4.387, 7)
    const pos: V = [Math.sin(a) * r, 0, Math.cos(a) * r]
    if (i % 4 === 0) tree(m, pos, rand(2.6, 3.75), rand)
    else pine(m, pos, rand(3, 6.27), rand)
  }
  for (const [x, z, h] of [
    [5, 2.04, 2.38],
    [4.62, 3.26, 1.69],
    [-5.3, 1.17, 3.19],
    [-4.15, 2.89, 2.44],
    [-3.29, 3.42, 1.57],
  ]) {
    tree(m, [x, 0, z], h, rand)
  }
  for (let i = 0; i < 32; i++) {
    const side = i % 2 === 0 ? 1 : -1
    const z = rand(3.1, 6.54),
      x = side * rand(1.293, 3.531)
    if (i % 3 === 1) puff(m, [x, 0, z], rand(0.243, 0.572), rand)
    tuft(m, [x, 0, z], rand(0.207, 0.351), rand, choose(['#ee6239', CREAM, GOLD], rand()))
  }
}
