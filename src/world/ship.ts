import {
  Model,
  type V,
  type Paint,
  CREAM,
  GOLD,
  INK,
  IRON,
  RED,
  LIGHT,
  LAMP,
  ROPE,
  WINDOW,
  FLAG,
  N,
  WOOD,
  tint,
  O,
} from './model'

export function lifeRing(m: Model, at: V, r: number, yaw: number) {
  m.group(at, yaw, () => {
    m.ring(O, r, r * 0.28, RED, O, 24)
    for (let i = 0; i < 4; i++) {
      const a = ((i + 0.5) * N) / 2
      m.cyl([-r * Math.sin(a), r * Math.cos(a), 0], r * 0.29, r * 0.29, r * 0.49, CREAM, 10, [
        0,
        0,
        a - N / 2,
      ])
    }
  })
}
export function envelope(m: Model, at: V, width: number, yaw: number, face = CREAM, lines = RED) {
  m.group(
    at,
    yaw,
    () => {
      m.box(O, [1, 0.64, 0.04], face, 0, 0.016)
      for (const s of [-1, 1]) {
        m.beam([s * 0.49, 0.285, 0.022], [0, -0.085, 0.022], 0.031, lines)
        m.beam([s * 0.465, -0.28, 0.022], [s * 0.14, 0.012, 0.022], 0.022, lines)
      }
    },
    width,
  )
}
export function parcel(m: Model, at: V, yaw = 0, scale = 1, col = '#d8954a') {
  m.group(
    at,
    yaw,
    () => {
      m.box(O, [0.7, 0.54, 0.53], col)
      m.box([0, 0, 0], [0.063, 0.556, 0.543], ROPE)
      m.box([0, 0, 0], [0.708, 0.548, 0.056], ROPE)
      m.box([-0.18, 0.08, 0.269], [0.21, 0.14, 0.012], CREAM)
      m.box([-0.18, 0.08, 0.278], [0.125, 0.026, 0.008], RED)
    },
    scale,
  )
}
export function pennant(m: Model, at: V, length: number, height: number, col: Paint, yaw = 0) {
  m.group(at, yaw, () => {
    const segs = 7
    function p(i: number, side: number): V {
      return [
        (length * i) / segs,
        side * height * (1 - (0.58 * i) / segs) - 0.09 * Math.sin((i * N) / segs),
        (Math.sin(i * 1.38) * 0.1 * i) / segs,
      ]
    }
    m.surface(FLAG, () => {
      for (let i = 0; i < segs; i++)
        m.face([p(i, 0), p(i + 1, 0), p(i + 1, 1), p(i, 1)], i === 1 ? CREAM : col)
    })
  })
}
export function mailBoat(body = RED, roof = '#ffb32c', flag = true) {
  const m = new Model()
  // A bellied displacement hull. The extra lift at the bow keeps the sheer visible.
  const outline = [
    [0, 2.84],
    [0.52, 2.47],
    [0.91, 1.94],
    [1.14, 1.25],
    [1.21, 0.51],
    [1.22, -1.36],
    [1.11, -2.07],
    [0.86, -2.4],
    [0.47, -2.47],
    [0, -2.48],
  ]
  const half = [
    ...outline,
    ...outline
      .slice(1, -1)
      .reverse()
      .map(([x, z]) => [-x, z]),
  ]
  function contour(y: number, r: number, rz: number): V[] {
    return half.map(([x, z]) => [x * r, y + Math.max(0, z - 1) ** 2 * 0.036, z * rz])
  }
  let prev = contour(-0.58, 0.57, 0.79)
  function strake(y: number, r: number, rz: number, color: string) {
    const row = contour(y, r, rz)
    row.forEach((v, i) => {
      const j = (i + 1) % row.length
      m.face([prev[i], prev[j], row[j], v], color, [0.88, 0.88, 1, 1])
    })
    prev = row
  }
  strake(0.11, 0.926, 0.938, '#172f3a')
  strake(0.25, 0.951, 0.954, INK)
  strake(0.31, 0.961, 0.965, CREAM)
  strake(0.79, 0.998, 0.996, body)
  strake(0.875, 1, 1, CREAM)
  strake(0.9, 1.035, 1.018, INK)
  strake(1.018, 1.035, 1.018, INK)
  strake(1.054, 0.934, 0.975, '#f6cc82')
  strake(0.95, 0.929, 0.967, '#885133')
  m.face(prev, '#c9854c')
  for (let i = -4; i <= 4; i++) {
    const d = Math.abs(i / 4)
    const a = -2.32 + d ** 3 * 0.42,
      b = 2.62 - d ** 1.2 * 1.15
    m.box([i * 0.215, 1.019, (a + b) / 2], [0.202, 0.028, b - a], WOOD[(i + 6) % 6])
  }
  // Low golden handrails, forward cleats and fenders.
  for (const s of [-1, 1]) {
    let last: V | undefined
    for (const i of [5, 4, 3, 2, 1, 0]) {
      const [x, z] = outline[i],
        y = 1.36 + Math.max(0, z - 1) ** 2 * 0.038
      const here: V = [s * x * 0.965, y, z * 0.965]
      m.beam([here[0], 1.035, here[2]], here, 0.027, CREAM)
      if (last) m.beam(last, here, 0.034, CREAM)
      last = here
    }
    for (const z of [-1.48, 1.04]) {
      m.beam([s * 1.2, 1.1, z], [s * 1.263, 0.73, z], 0.034, ROPE)
      m.ring([s * 1.26, 0.62, z], 0.202, 0.094, '#26343b', [0, N / 2, 0], 16)
      m.ring([s * 1.27, 0.62, z], 0.126, 0.017, '#718388', [0, N / 2, 0], 16)
    }
    for (let j = 0; j < 3; j++)
      m.oval([s * (1.23 - 0.036 * j), 0.56, 0.18 - j * 0.3], [0.024, 0.06, 0.06], CREAM, 8)
  }
  // Enamel cabin, framed doors, pilothouse and roof.
  m.box([0, 1.47, 0.16], [1.85, 0.96, 2.15], CREAM, 0, 0.09)
  m.box([0, 1.24, 0.16], [1.9, 0.18, 2.18], body)
  m.box([0, 1.89, 0.16], [1.99, 0.092, 2.24], '#bd703a', 0, 0.04)
  m.box([0, 2.23, 0.16], [1.81, 0.72, 2.03], INK, 0, 0.085)
  for (const s of [-1, 1]) {
    for (let i = -1; i <= 1; i++) {
      m.box([s * 0.91, 2.24, 0.16 + i * 0.61], [0.024, 0.52, 0.516], WINDOW, 0, 0.01)
      m.box([s * 0.93, 2.25, 0.16 + i * 0.61 - 0.302], [0.076, 0.74, 0.069], CREAM)
      m.box([s * 0.926, 2.42, 0.16 + i * 0.61], [0.013, 0.024, 0.497], '#7bafb3')
      m.box([i * 0.535, 2.24, 0.16 + s * 1.024], [0.44, 0.52, 0.025], WINDOW)
      m.box([i * 0.535, 2.395, 0.16 + s * 1.04], [0.44, 0.032, 0.012], '#97c0bd')
    }
    for (const x of [-0.81, -0.27, 0.27, 0.81])
      m.box([x, 2.23, 0.16 + s * 1.023], [0.074, 0.74, 0.08], CREAM)
    lifeRing(m, [s * 0.973, 1.59, -0.39], 0.28, (s * N) / 2)
    envelope(m, [s * 0.956, 1.61, 0.58], 0.62, (s * N) / 2, body, CREAM)
    m.oval([s * 0.97, 2.65, 0.92], [0.116, 0.126, 0.118], s > 0 ? '#208673' : RED)
    m.oval([s * 0.967, 2.7, 0.92], [0.082, 0.058, 0.082], CREAM)
    m.box([s * 0.931, 2.585, 0.16], [0.102, 0.076, 2.11], CREAM)
  }
  m.box([0, 2.65, 0.15], [2.12, 0.143, 2.36], INK, 0, 0.058)
  m.box([0, 2.753, 0.15], [2.201, 0.188, 2.42], roof, 0, 0.082)
  for (const x of [-0.86, -0.56, 0.56, 0.86])
    m.box([x, 2.843, 0.17], [0.035, 0.026, 2.07], tint(roof, 0.94))
  m.cyl([-0.46, 2.96, 0.73], 0.185, 0.195, 0.25, CREAM, 14, [N / 2, 0, 0])
  m.surface(LAMP, () => m.cyl([-0.46, 2.96, 0.868], 0.139, 0.139, 0.024, GOLD, 14, [N / 2, 0, 0]))
  // Smokestack, horn, mast and a mail pennant.
  m.cyl([0, 2.875, -0.47], 0.355, 0.425, 0.12, INK, 18)
  m.cyl([0, 3.23, -0.47], 0.298, 0.327, 0.7, body, 18)
  m.cyl([0, 3.41, -0.47], 0.31, 0.315, 0.12, CREAM, 18)
  m.cyl([0, 3.62, -0.47], 0.36, 0.358, 0.161, INK, 18)
  m.cyl([0, 3.705, -0.47], 0.259, 0.261, 0.02, '#162735', 18)
  m.beam([0, 2.79, 0.48], [0, 4.49, 0.48], 0.043, INK, 8)
  m.beam([-0.53, 3.54, 0.48], [0.53, 3.54, 0.48], 0.031, CREAM)
  m.cyl([0, 4.45, 0.48], 0.096, 0.12, 0.14, GOLD)
  m.surface(LIGHT, () => m.oval([0, 4.57, 0.48], 0.103, CREAM))
  if (flag) pennant(m, [0, 3.83, 0.48], 1.39, 0.56, body, 1.25)
  m.cyl([0.46, 3.03, 0.71], 0.177, 0.052, 0.341, GOLD, 12, [N / 2, 0, 0])
  m.cyl([0.46, 3.03, 0.885], 0.122, 0.122, 0.01, '#865434', 12, [N / 2, 0, 0])
  m.box([0.46, 2.92, 0.61], [0.088, 0.245, 0.14], INK)
  // Cargo, bow coils and anchor winch.
  for (let i = 0; i < 4; i++)
    m.ring([0.45, 1.068 + 0.052 * i, 1.64], 0.217 - (i % 2) * 0.037, 0.036, ROPE)
  m.cyl([-0.23, 1.19, 2.03], 0.106, 0.115, 0.31, IRON)
  m.cyl([-0.23, 1.355, 2.03], 0.181, 0.181, 0.065, INK)
  m.box([0, 1.505, -0.94], [0.6, 0.895, 0.06], '#875134')
  m.box([0, 1.622, -0.985], [0.412, 0.27, 0.041], WINDOW)
  m.oval([0.201, 1.422, -0.997], 0.048, GOLD)
  parcel(m, [-0.535, 1.32, -1.54], N + 0.02, 1.12)
  parcel(m, [0.352, 1.39, -1.47], N - 0.1, 1.33, '#bc6536')
  parcel(m, [0.43, 1.96, -1.43], N + 0.18, 0.79, '#e9b466')
  m.box([-0.27, 1.35, -2.067], [0.78, 0.64, 0.337], body, 0, 0.055)
  envelope(m, [-0.27, 1.39, -2.248], 0.48, N)
  for (const s of [-1, 1]) {
    m.cyl([s * 0.813, 1.145, -2.07], 0.069, 0.076, 0.248, INK)
    m.cyl([s * 0.813, 1.26, -2.07], 0.11, 0.111, 0.052, IRON)
  }
  return m
}
