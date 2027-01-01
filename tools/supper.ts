// Render this storybook spread once, on the same scale and in the same
// materials as the archipelago. Both graphics modes share this close-up.
import * as T from 'three'
import { Lighting, skyTime } from '../src/view/lighting'
import { Finish } from '../src/view/finish'
import { Ocean } from '../src/sea/ocean'
import { beacon, cottage, fence } from '../src/world/village'
import { pine, puff, tuft } from '../src/world/coast'
import { lifeRing, envelope, mailBoat } from '../src/world/ship'
import { random, TAU } from '../src/game/math'
import { Model, type V, WOOD, INK, IRON, LAMP, RED, GOLD, CREAM, tint, O, N } from '../src/world/model'
const rng = random(453)
const navy = '#183651',
  green = '#387d68',
  dark = '#532f26',
  clay = '#b65a39',
  ivory = '#ffecc4',
  orange = '#fb9223'
const villagers = [
  { x: -5.12, z: -0.14, yaw: 1.034, skin: '#e79e6a', hair: '#4a2a21', coat: RED, accent: ivory },
  { x: -3.65, z: -1.97, yaw: 0.24, skin: '#fadaad', hair: '#b86436', coat: '#35968b', accent: ivory },
  { x: -1.82, z: -1.91, yaw: 0.21, skin: '#eab682', hair: '#6b3425', coat: orange, accent: CREAM },
  { x: 0, z: -1.98, yaw: -0.175, skin: '#ba764d', hair: '#33232d', coat: '#4173a0', accent: ivory },
  { x: 1.83, z: -1.97, yaw: -0.18, skin: '#f1af78', hair: '#53334a', coat: '#d65575', accent: ivory },
  { x: 3.62, z: -1.88, yaw: -0.283, skin: '#e1ac80', hair: '#c7d0d7', coat: '#7564a1', accent: GOLD },
  {
    x: 5.12,
    z: -0.18,
    yaw: -1.11,
    skin: '#f4c19c',
    hair: '#603e2d',
    coat: '#228071',
    accent: '#e6b345',
  },
]
const lights: V[] = []
function bulb(m: Model, position: V, r: number) {
  m.surface(LAMP, () => m.oval(position, r, ivory))
  lights.push(position)
}
function chair(m: Model, at: V, yaw: number, color: string) {
  m.group(at, yaw, () => {
    for (const i of [-1, 1])
      for (const j of [-1, 1]) {
        const h = j === -1 ? 1.51 : 0.726
        m.box([i * 0.469, h * 0.5, j * 0.441], [0.114, h, 0.132], color, [0, 0, -i * 0.04])
      }
    m.box([0, 0.721, 0], [1.152, 0.157, 1.06], color, 0, 0.06)
    m.box([0, 1.41, -0.437], [1.105, 0.318, 0.153], color, 0, 0.065)
    for (let i = -1; i <= 1; i++) m.cyl([i * 0.265, 1.03, -0.436], 0.042, 0.042, 0.655, color)
  })
}
function person(m: Model, id: number) {
  const { x, z, yaw, skin: face, hair, coat, accent } = villagers[id]
  const scale = [1, 0.97, 0.913, 1.04, 0.925, 0.98, 1.02][id]
  chair(m, [x, 0, z], yaw, '#a85132')
  m.group(
    [x, 0.785, z],
    yaw,
    () => {
      for (const i of [-1, 1]) {
        m.oval([i * 0.22, -0.298, 0.518], [0.223, 0.48, 0.229], navy)
        m.oval([i * 0.22, -0.606, 0.598], [0.224, 0.171, 0.292], dark, 14)
      }
      m.oval([0, 0.464, 0], [0.565, 0.645, 0.448], coat, 18)
      m.cyl([0, 0.396, 0], 0.491, 0.54, 0.541, coat, 18)
      m.oval([0, 0.875, 0.024], [0.531, 0.199, 0.445], accent, 14)
      m.oval([0, 0.841, 0.433], [0.131, 0.111, 0.071], tint(accent, 0.8))
      for (let j = 0; j < 2; j++) m.oval([0, 0.61 - 0.199 * j, 0.492], 0.044, GOLD)
      for (const i of [-1, 1]) {
        const wave = (id === 0 && i === -1) || (id === 4 && i === 1) || (id === 6 && i === 1)
        const elbow: V = [i * 0.67, wave ? 0.752 : 0.432, 0.151]
        const hand: V = wave ? [i * 0.962, 1.17, 0.245] : [i * 0.437, 0.607, 0.633]
        m.beam([i * 0.29, 0.636, 0], elbow, 0.217, coat, 12)
        m.oval(elbow, 0.218, coat)
        m.beam(elbow, hand, 0.181, coat, 14)
        m.oval(hand, 0.192, face, 14)
        m.oval([hand[0] - i * 0.13, hand[1] + 0.08, hand[2]], 0.105, face)
      }
      m.group(
        [0, 1.507, 0.032],
        [0.107, 0, [0.099, -0.145, 0.154, 0.018, -0.166, 0.103, 0.065][id]],
        () => {
          const long = [2, 4, 6].includes(id)
          if (long) m.oval([0, -0.11, -0.221], [0.77, 0.722, 0.512], hair, 16)
          m.oval([0, 0.027, -0.075], [0.756, 0.716, 0.656], hair, 24)
          m.oval([0, -0.046, 0.124], [0.712, 0.648, 0.639], face, 24)
          for (const i of [-1, 1]) {
            m.oval([i * 0.704, -0.153, 0.013], [0.127, 0.151, 0.116], face)
            m.oval(
              [i * 0.413, -0.227, 0.628],
              [0.127, 0.053, 0.033],
              id === 3 ? '#bd5c4a' : '#ed8c78',
              14,
              [0.043, 0.5 * i, 0.071],
            )
            m.oval([i * 0.239, 0.102, 0.711], [0.103, 0.034, 0.028], hair, 12, [0, 0.31 * i, -0.16 * i])
            if ([1, 4].includes(id)) {
              m.beam(
                [i * 0.251 - 0.081, -0.123, 0.726 + i * 0.023],
                [i * 0.251, -0.068, 0.731],
                0.029,
                INK,
                8,
              )
              m.beam(
                [i * 0.251 + 0.081, -0.123, 0.726 - i * 0.023],
                [i * 0.251, -0.068, 0.731],
                0.029,
                INK,
                8,
              )
            } else {
              m.oval([i * 0.25, -0.101, 0.723], [0.064, 0.093, 0.039], INK, 14, [0, 0.283 * i, 0])
              m.oval([i * 0.25 - 0.016, -0.063, 0.756], 0.019, ivory)
            }
            if (id === 3 || id === 5) {
              m.ring(
                [i * 0.256, -0.086, 0.76],
                0.198,
                0.024,
                id === 3 ? navy : '#9e6b31',
                [0, i * 0.197, 0],
                24,
              )
              m.beam([i * 0.424, -0.026, 0.69], [i * 0.728, -0.06, 0.064], 0.021, dark)
            }
            if (long) {
              m.oval([i * 0.61, 0.09, 0.267], [0.16, 0.385, 0.234], hair, 14, [0, -0.125 * i, 0.21 * i])
              m.oval([i * 0.641, -0.415, 0.153], [0.185, 0.351, 0.234], hair, 14)
            }
          }
          if (id === 3 || id === 5) m.beam([-0.067, -0.086, 0.798], [0.067, -0.086, 0.798], 0.018, INK)
          m.oval([0, -0.188, 0.769], [0.063, 0.044, 0.045], tint(face, 0.867))
          m.oval([0, -0.299, 0.708], [0.118, 0.082, 0.038], '#782d28', 16, [0.385, 0, 0])
          m.oval([0, -0.333, 0.73], [0.075, 0.034, 0.021], '#e76659', 12)
          if (id === 0 || id === 5) {
            for (const i of [-1, 1])
              m.oval([0.109 * i, -0.267, 0.742], [0.155, 0.064, 0.052], hair, 12, [
                0.12,
                0.139 * i,
                -i * 0.28,
              ])
          }
          for (let j = 0; j < 7; j++) {
            const a = (j / 6) * 2 - 1
            m.oval(
              [0.541 * a, 0.365 - Math.pow(a, 2) * 0.103, 0.532 - 0.164 * a * a],
              [0.171, 0.222 + 0.035 * Math.sin(j * 2.367), 0.15],
              hair,
              12,
              [0.142, 0.5 * a, -0.485],
            )
          }
          if (id === 0) {
            m.oval([0, 0.489, 0], [0.796, 0.326, 0.779], ivory, 20)
            m.cyl([0, 0.446, 0], 0.762, 0.702, 0.161, navy, 22)
            m.oval([0, 0.354, 0.56], [0.611, 0.064, 0.427], navy, 20)
            m.oval([0, 0.496, 0.74], [0.104, 0.091, 0.045], GOLD)
          }
          if (id === 1) {
            m.cyl([0, 0.6, 0], 0.726, 0.677, 0.354, ivory, 24)
            for (let j = 0; j < 7; j++) {
              const a = (TAU * j) / 7
              m.oval([0.544 * Math.sin(a), 0.838, 0.544 * Math.cos(a)], [0.335, 0.405, 0.331], ivory, 14)
            }
            m.oval([0, 0.945, 0], [0.669, 0.483, 0.661], ivory, 18)
          }
          if (id === 2) {
            m.oval([0, 0.526, 0], [1.055, 0.087, 0.987], '#f6c35d', 22)
            m.oval([0, 0.602, 0], [0.639, 0.348, 0.597], '#dfa045', 18)
            m.cyl([0, 0.659, 0], 0.599, 0.645, 0.116, clay, 22)
            m.oval([0.468, 0.691, 0.539], 0.171, orange, 16)
            m.oval([0.636, 0.856, 0.512], [0.161, 0.073, 0.084], green, 12, [0.065, 0, 0.53])
          }
          if (id === 3) {
            for (let i = 0; i < 6; i++)
              m.oval([0.7 * Math.sin(i * 0.977), 0.432, 0.571 * Math.cos(i * 0.977)], 0.213, hair)
            m.oval([0, 0.6, -0.051], [0.793, 0.342, 0.682], '#327797', 18)
            m.cyl([0, 0.472, 0], 0.802, 0.789, 0.246, navy, 22)
            m.oval([0, 0.891, -0.038], 0.187, orange)
          }
          if (id === 4) {
            m.oval([-0.611, 0.502, -0.224], 0.361, hair, 16)
            for (let j = 0; j < 5; j++) {
              const a = (j / 5) * TAU
              m.oval([-0.517 + Math.sin(a) * 0.146, 0.33 + Math.cos(a) * 0.146, 0.534], 0.123, '#ffafbc')
            }
            m.oval([-0.517, 0.33, 0.616], 0.087, GOLD)
          }
          if (id === 5) {
            m.oval([0, 0.543, -0.066], [0.811, 0.179, 0.745], '#594482', 18)
            m.cyl([0, 0.783, -0.079], 0.104, 0.613, 0.568, '#6e5e98', 13, [-0.15, 0, -0.063], true)
            m.oval([0.065, 1.074, -0.119], 0.122, GOLD)
            m.oval([-0.271, 0.771, 0.295], 0.087, '#ffe077')
          }
          if (id === 6) {
            m.oval([0, 0.547, 0.02], [0.765, 0.271, 0.711], '#3b8277', 18)
            m.cyl([0, 0.458, 0], 0.747, 0.722, 0.166, '#18454c', 22)
            m.oval([0, 0.391, 0.513], [0.621, 0.048, 0.405], green, 18)
            envelope(m, [0, 0.526, 0.723], 0.319, 0)
          }
        },
      )
    },
    scale,
  )
}
function place(m: Model, x: number, z: number, yaw: number, accent: string) {
  m.group([x, 1.29, z], yaw, () => {
    m.cyl([0, 0.015, 0], 0.406, 0.344, 0.049, ivory, 22)
    m.ring([0, 0.046, 0], 0.344, 0.016, accent)
    m.oval([0.057, 0.113, -0.032], [0.214, 0.106, 0.171], '#f7b54f', 14)
    for (let i = 0; i < 3; i++)
      m.oval([0.073 * i - 0.046, 0.201, -0.024], [0.013, 0.02, 0.088], '#f6dfa7', 10, [0, 0.21, 0])
    m.oval([-0.15, 0.121, 0.139], 0.096, orange)
    m.box([0.51, 0.01, 0.102], [0.159, 0.029, 0.541], accent, -0.08)
    m.cyl([-0.574, 0.166, 0.063], 0.138, 0.096, 0.299, accent, 20)
    m.cyl([-0.574, 0.316, 0.063], 0.108, 0.108, 0.022, dark, 20)
    m.ring([-0.709, 0.17, 0.063], 0.081, 0.023, accent, [0, 0, 0])
    m.ring([-0.574, 0.318, 0.063], 0.115, 0.016, ivory)
  })
}
function loaf(m: Model, at: V, yaw: number, scale: number) {
  m.group(
    at,
    yaw,
    () => {
      m.oval(O, [0.736, 0.155, 0.457], '#cc7942', 18)
      for (let j = 0; j < 3; j++)
        m.oval([-0.385 + j * 0.385, 0.061, 0.009], [0.248, 0.291, 0.449], '#e49438', 18)
      for (let i = -1; i <= 1; i++) {
        m.oval([i * 0.38, 0.332, 0], [0.05, 0.041, 0.161], '#ffe1a2', 14, 0.36)
        for (let j = 0; j < 6; j++)
          m.oval([i * 0.38 + rng(-0.122, 0.122), 0.245, rng(0.139, 0.303)], 0.038, '#b3521b')
      }
    },
    scale,
  )
}
function basket(m: Model, x: number, z: number) {
  m.cyl([x, 1.431, z], 0.423, 0.273, 0.296, '#a84e2b', 16)
  m.ring([x, 1.563, z], 0.413, 0.064, '#e9a452')
  for (let j = 0; j < 7; j++) {
    const a = (j / 7) * TAU
    const p: V = [x + 0.285 * Math.cos(a), 1.648, z + 0.285 * Math.sin(a)]
    m.oval(p, 0.148, orange, 12)
    m.oval([p[0] + 0.036, 1.789, p[2]], [0.08, 0.025, 0.043], green, 8, [0.073, a, 0.452])
  }
  m.oval([x, 1.762, z], 0.21, orange, 12)
}
function lantern(m: Model, x: number, y: number, z: number) {
  m.group([x, y, z], 0, () => {
    m.cyl([0, 0.073, 0], 0.213, 0.246, 0.149, navy, 16)
    m.cyl([0, 0.517, 0], 0.131, 0.253, 0.147, RED, 16)
    m.cyl([0, 0.613, 0], 0.116, 0.117, 0.136, navy, 16)
    m.ring([0, 0.754, 0], 0.108, 0.021, IRON, [0, 0, 0])
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU
      m.cyl([0.212 * Math.sin(a), 0.322, 0.212 * Math.cos(a)], 0.02, 0.023, 0.386, navy)
    }
  })
  bulb(m, [x, y + 0.294, z], 0.21)
}
function table(m: Model) {
  for (const i of [-1, 1])
    for (const j of [-1, 1]) m.box([i * 3.8, 0.612, j * 0.94], [0.229, 1.242, 0.223], dark)
  for (let i = 0; i < 7; i++)
    m.box([0, 1.184, (i - 3) * 0.36], [8.883 + rng(0, 0.096), 0.176, 0.346], WOOD[i % 6], 0, 0.034)
  m.box([0, 1.282, 0], [8.984, 0.019, 0.711], '#cd4428')
  for (const i of [-1, 1]) {
    m.box([0, 1.298, 0.318 * i], [8.98, 0.012, 0.029], ivory)
    m.box([i * 4.468, 0.987, 0], [0.061, 0.594, 0.707], RED)
    m.box([i * 4.501, 0.763, 0], [0.021, 0.068, 0.709], ivory)
  }
  for (let j = 0; j < 5; j++) place(m, (j - 2) * 1.8, -0.698, 0, villagers[j + 1].coat)
  for (const j of [-1, 1]) place(m, j * 3.808, 0.342, (-j * N) / 2, j < 0 ? RED : green)
  place(m, 0, 0.716, N, RED)
  chair(m, [0, 0, 2.069], N, RED)
  envelope(m, [0, 1.404, 2.604], 0.359, 0)
  for (const i of [-1, 1]) {
    lantern(m, i * 2.846, 1.306, 0.349)
    basket(m, i * 2.08, 0.478)
    loaf(m, [i * 1.183, 1.399, 0.353], -0.18, 0.71)
    m.oval([i * 3.038, 1.465, 0.899], 0.173, orange)
  }
  m.oval([0, 1.339, -0.025], [0.847, 0.074, 0.43], ivory, 18)
  loaf(m, [0, 1.537, -0.055], 0.017, 1.09)
}
function garland(m: Model) {
  const p = (i: number): V => [-7.64 + i * 0.849, 5.524 - 1.143 * Math.sin((i / 18) * N), -1.73]
  for (const i of [-1, 1]) {
    m.cyl([i * 7.64, 2.825, -1.73], 0.082, 0.127, 5.65, dark)
    m.oval([i * 7.64, 5.637, -1.73], 0.145, GOLD)
  }
  for (let j = 0; j < 18; j++) {
    m.beam(p(j), p(j + 1), 0.021, INK)
    const [x, y, z] = p(j + 0.5)
    m.cyl([x, y - 0.098, z], 0.047, 0.058, 0.198, navy)
    bulb(m, [x, y - 0.234, z], j % 2 ? 0.107 : 0.139)
  }
}
function setDressing(m: Model) {
  for (let j = 0; j < 26; j++) {
    const z = (j - 13) * 0.431
    m.box([0, -0.164, z], [17.9 + rng(-0.195, 0.195), 0.311, 0.408], WOOD[j % 6])
    for (let i = -5; i <= 5; i++) m.cyl([i * 1.431, 0.001, z], 0.024, 0.024, 0.015, IRON)
  }
  for (const i of [-1, 1]) {
    m.group([i * 6.98, 0, 1.534], 0, () => {
      m.cyl([0, 0.704, 0], 0.459, 0.524, 1.43, clay, 12)
      for (const y of [0.224, 1.216]) m.ring([0, y, 0], 0.495, 0.041, navy)
      lifeRing(m, [0, 0.791, 0.497], 0.32, -0.052 * i)
    })
    lantern(m, i * 6.98, 1.446, 1.534)
    fence(m, [i < 0 ? -8.467 : 3.83, 0, -3.321], 0, 4.59)
    for (let j = 0; j < 7; j++)
      tuft(m, [i * (4 + j * 0.347), 0, 2.732], rng(0.249, 0.726), rng, j % 2 ? ivory : GOLD)
    for (let j = 0; j < 8; j++)
      puff(m, [i * 7.9 + 0.615 * rng(-1, 1), 0.149, rng(-3.13, 3.861)], rng(0.56, 1.2), rng)
  }
  // The lighthouse and the cottage, seen from the new deck on the shoreline.
  m.cyl([-4.91, -2.039, -11.6], 9.823, 10.522, 4.343, '#69934d', 24)
  beacon(m, [-5.953, 0.094, -9.617], 0.494, 0.779)
  cottage(m, [-0.413, 0.125, -10.514], -0.174, 1.048, rng)
  for (let j = 0; j < 16; j++) {
    const x = rng(-12, -0.23),
      z = rng(-6.1, -3.667)
    puff(m, [x, 0.047, z], rng(0.572, 1.416), rng)
    if (x < -6.719 || x > -0.7) pine(m, [x, 0.021, z], rng(3.37, 7.3), rng)
  }
}
export function supper(width: number) {
  lights.length = 0
  const height = Math.round(width / 2.18)
  const render = new T.WebGLRenderer({ preserveDrawingBuffer: true, antialias: true })
  const scene = new T.Scene()
  const light = new Lighting()
  const sea = new Ocean(light),
    finish = new Finish()
  const mat = light.solid
  const m = new Model()
  setDressing(m)
  table(m)
  garland(m)
  villagers.forEach((_, i) => person(m, i))
  scene.add(m.mesh(mat))
  const boat = mailBoat().mesh(mat)
  boat.position.set(6.17, -0.33, -7.64)
  boat.rotation.y = -1.986
  scene.add(boat)
  const camera = new T.PerspectiveCamera(26, width / height, 0.13, 145)
  render.setSize(width, height, false)
  const focus = new T.Vector3(0, 1.967, -0.309)
  camera.position.set(1.806, 7.94, 13.853)
  camera.lookAt(focus)
  camera.updateMatrixWorld()
  light.update(skyTime(21), 0.353)
  const u = light.uniforms
  u.sunDir.value.set(-0.56, 0.71, 0.51).normalize()
  u.sunlight.value.set(0.228, 0.245, 0.353)
  u.skyLight.value.set(0.277, 0.328, 0.489)
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      'color*=mix(.76',
      `
   // Wide, soft key lights above the feast, warm spill from the oil lamps.
   vec3 to1=vec3(0.,4.,1.3)-wp;
   vec3 to2=vec3(-4.,4.,1.)-wp;
   vec3 to3=vec3(4.,4.,1.)-wp;
   vec3 to4=vec3(sign(wp.x)*2.846,1.6,.349)-wp;
   float l=(.32+.88*max(dot(n,normalize(to1)),0.))/(1.+.097*dot(to1,to1));
   l+=(.31+.72*max(dot(n,normalize(to2)),0.))/(1.+.138*dot(to2,to2));
   l+=(.31+.72*max(dot(n,normalize(to3)),0.))/(1.+.138*dot(to3,to3));
   l+=(.116+.832*max(dot(n,normalize(to4)),0.))/(1.+1.75*dot(to4,to4));
   color+=paint*vec3(1.12,.768,.379)*l;
   color+=vec3(.129,.103,.235)*rim;
   color*=mix(.76`,
    )
  }
  sea.update({ x: 6.17, z: -7.64, yaw: -1.986 } as any, focus)
  sea.mesh.position.y = -0.48
  light.shadows(render, scene, focus)
  sea.reflect(render, scene, camera, focus)
  scene.add(sea.mesh)
  render.setClearColor('#1d3054')
  finish.render(render, scene, camera, focus, 1, 0.017)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const c = canvas.getContext('2d')!
  c.drawImage(render.domElement, 0, 0)
  const point = ([x, y, z]: V) => {
    const p = new T.Vector3(x, y, z).project(camera)
    return { x: (1 + p.x) / 2, y: (1 - p.y) / 2 }
  }
  c.globalCompositeOperation = 'screen'
  for (const [i, pos] of lights.entries()) {
    const p = point(pos),
      x = p.x * width,
      y = p.y * height
    const r = width * (i < 4 ? 0.058 : 0.036)
    const g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, '#fffcd5db')
    g.addColorStop(0.18, '#ffbd50a7')
    g.addColorStop(0.55, '#fea35440')
    g.addColorStop(1, '#ff893100')
    c.fillStyle = g
    c.fillRect(x - r, y - r, 2 * r, 2 * r)
  }
  const hotspots = villagers.map(({ x, z }) => point([x, 2.288, z + 0.139]))
  return { png: canvas.toDataURL(), hotspots }
}
