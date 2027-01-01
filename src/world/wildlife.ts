import { otter } from './otter'
import { rafts } from '../game/shallows'
import { surfaceAt, type SeaState } from '../game/weather'
import * as T from 'three'
import { type Bird, type Whale, type Chorus, flyingGulls, swimmingWhales } from '../game/wild'
import { type Point, dist, TAU } from '../game/math'
import { Model, type V, N, INK, CREAM } from './model'

export function gull(material: T.Material) {
  const body = new Model()
  body.oval([0, 0.013, 0.041], [0.125, 0.139, 0.383], '#fff9eb', 9, [0.136, 0, 0])
  body.oval([0, 0.128, 0.294], [0.122, 0.136, 0.147], '#fff9eb', 8)
  body.cyl([0, 0.096, 0.479], 0.023, 0.069, 0.181, '#f7ac27', 7, [N / 2 + 0.124, 0, 0])
  for (let s of [-1, 1]) {
    body.oval([0.101 * s, 0.149, 0.364], 0.027, INK, 6)
    body.face(
      [
        [0, 0.014, -0.184],
        [0, 0.096, -0.526],
        [s * 0.176, 0.106, -0.611],
        [s * 0.123, 0.012, -0.162],
      ],
      '#e2ebe8',
    )
  }
  const root = new T.Group(),
    bird = body.mesh(material)
  root.add(bird)
  const wingMeshes: T.Group[] = []
  for (let s of [-1, 1]) {
    const wing = new Model(),
      tip = new Model()
    const a: V = [s * 0.06, 0.042, 0.146],
      b: V = [s * 0.56, 0.161, 0.163],
      c: V = [s * 0.621, 0.095, -0.142],
      d: V = [s * 0.006, 0.024, -0.167]
    wing.face([a, b, c, d], '#fffbec')
    wing.face([a, [s * 0.527, 0.126, 0.141], b], '#f3f7f0')
    wing.face([c, b, [s * 0.544, 0.127, -0.126], d], '#dce9e6')
    tip.face(
      [
        [0, 0, 0.009],
        [0.43 * s, -0.133, -0.09],
        [s * 0.386, -0.143, -0.248],
        [s * 0.061, -0.066, -0.305],
      ],
      '#f6f3e3',
    )
    tip.face(
      [
        [0.425 * s, -0.131, -0.087],
        [s * 0.682, -0.244, -0.231],
        [s * 0.386, -0.142, -0.248],
      ],
      INK,
    )
    for (let i = 0; i < 3; i++) {
      const edge = (0.332 + 0.09 * i) * s
      tip.face(
        [
          [edge, -0.163 - i * 0.024, -0.174],
          [(0.462 + 0.09 * i) * s, -0.182 - i * 0.035, -0.295],
          [edge, -0.174 - i * 0.02, -0.227],
        ],
        '#354654',
      )
    }
    const section = new T.Group()
    const tipPart = tip.mesh(material)
    tipPart.position.set(s * 0.56, 0.161, 0.154)
    section.add(tipPart, wing.mesh(material))
    wingMeshes.push(section)
    root.add(section)
  }
  function update(b: Bird) {
    root.position.set(b.x, b.y, b.z)
    root.rotation.set(-0.041, b.yaw, b.roll, 'YXZ')
    root.scale.setScalar(b.scale)
    wingMeshes[0].rotation.z = -b.wings
    wingMeshes[1].rotation.z = b.wings
    wingMeshes[0].children[0].rotation.z = -0.293 * Math.cos(b.phase) * Math.abs(b.wings)
    wingMeshes[1].children[0].rotation.z = 0.293 * Math.cos(b.phase) * Math.abs(b.wings)
  }
  return { root, update }
}

export function humpback(material: T.Material) {
  const m = new Model(),
    tail = new Model()
  const upper = '#406884',
    white = '#d9e8d8',
    belly = '#a7c8ca'
  // Cross-sections curve from a broad, flattened rostrum to a narrow tailstock.
  const sizes = [
    [4.107, 0.22, 0.22, 0.05],
    [3.832, 0.826, 0.568, 0.015],
    [3.324, 1.224, 0.832, 0],
    [2.368, 1.397, 1.053, -0.035],
    [1.382, 1.412, 1.218, -0.096],
    [0.33, 1.273, 1.263, -0.09],
    [-0.649, 1.058, 1.19, -0.064],
    [-1.569, 0.84, 0.978, -0.162],
    [-2.341, 0.592, 0.72, -0.177],
    [-3.176, 0.404, 0.522, -0.17],
    [-4.052, 0.279, 0.354, -0.118],
    [-4.663, 0.18, 0.24, -0.027],
  ]
  function section(i: number, a: number): V {
    const [z, rx, ry, y] = sizes[i]
    const angle = (a * TAU) / 20
    return [Math.sin(angle) * rx, Math.cos(angle) * ry + y, z]
  }
  for (let i = 0; i < sizes.length - 1; i++) {
    for (let j = 0; j < 20; j++) {
      const shade = j >= 6 && j < 14 ? white : j === 5 || j === 14 ? belly : upper
      m.face([section(i, j), section(i + 1, j), section(i + 1, j + 1), section(i, j + 1)], shade)
    }
  }
  m.oval([0, 0.053, 4.098], [0.223, 0.217, 0.073], upper)
  for (const side of [-1, 1]) {
    m.oval([side * 0.133, 0.935, 2.693], [0.106, 0.074, 0.162], '#1a3646', 8)
    m.oval([side * 1.39, -0.012, 2.193], [0.097, 0.144, 0.154], INK, 8)
    m.oval([side * 1.48, 0.027, 2.234], 0.037, CREAM, 6)
    for (let j = 0; j < 13; j++) {
      const x = (0.279 + Math.sin(j * 0.789) * 0.241) * side,
        z = 3.54 - j * 0.249
      const h = 0.641 + 0.477 * Math.sin((3.694 - z) * 0.77)
      m.oval([x, h - 0.055, z], [0.071, 0.038, 0.113], '#71929c', 6)
    }
    for (let i = 0; i < 5; i++)
      m.beam(section(i, side * 5.5), section(i + 1, side * 5.5), 0.049, '#233a50')
    m.group([side * 1.052, -0.315, 1.132], [0.163, -side * 0.283, -side * 0.36], () => {
      m.oval([side * 0.927, 0, -0.614], [1.626, 0.206, 0.453], belly, 10, [0, side * 0.516, 0])
      m.oval([side * 1.557, -0.074, -0.965], [1.393, 0.166, 0.287], white, 10, [0, side * 0.688, 0])
    })
    const a: V = [0, 0.018, -0.078],
      b: V = [side * 1.478, 0.058, 0.017],
      c: V = [side * 2.65, 0.106, -0.244],
      d: V = [side * 1.846, 0.084, -0.75],
      e: V = [side * 0.636, 0, -1.08],
      f: V = [0, 0.024, -0.634],
      center: V = [side * 0.716, 0.226, -0.493]
    const outline = [a, b, c, d, e, f]
    for (let j = 0; j < outline.length; j++) {
      const k = (j + 1) % outline.length
      tail.face([outline[j], outline[k], center], upper)
      tail.face([outline[k], outline[j], [side * 0.826, -0.206, -0.424]], white)
    }
  }
  m.face(
    [
      [0, 0.859, -1.45],
      [0, 1.388, -2.586],
      [0, 0.183, -2.36],
    ],
    '#365e79',
  )
  const root = new T.Group(),
    flukes = tail.mesh(material)
  flukes.position.set(0, -0.028, -4.347)
  root.add(m.mesh(material), flukes)
  function update(w: Whale) {
    root.position.set(w.x, w.lift, w.z)
    root.scale.setScalar(w.scale)
    root.rotation.set(-w.pitch + w.dive * 0.176, w.yaw, 0.059 * Math.sin(w.phase * 0.786), 'YXZ')
    flukes.rotation.x = -0.148 + Math.sin(w.phase * 3.36) * 0.19 + w.dive * 0.83
  }
  return { root, update }
}

export class Wildlife {
  private birds: ReturnType<typeof gull>[] = []
  private otters: ReturnType<typeof otter>[] = []
  private whales: ReturnType<typeof humpback>[] = []
  constructor(scene: T.Scene, material: T.Material) {
    for (let i = 0; i < 6; i++) {
      const animal = otter(material)
      this.otters.push(animal)
      scene.add(animal.root)
    }
    for (let i = 0; i < 10; i++) {
      const bird = gull(material)
      this.birds.push(bird)
      scene.add(bird.root)
    }
    for (let i = 0; i < 4; i++) {
      const whale = humpback(material)
      this.whales.push(whale)
      scene.add(whale.root)
    }
  }
  update(t: number, focus: Point, alarm: number, chorus: Chorus, sea: SeaState) {
    const family = rafts(t)
    this.otters.forEach((o, i) => {
      const k = family[i]
      o.root.visible = dist(k, focus) < 48
      if (o.root.visible) o.update({ ...k, y: k.y + surfaceAt(k, t, sea) })
    })
    const nearby = flyingGulls(t, alarm).filter((b) => dist(b, focus) < 54)
    this.birds.forEach((o, i) => {
      o.root.visible = !!nearby[i]
      if (nearby[i]) o.update(nearby[i])
    })
    const whales = swimmingWhales(t, chorus).filter((w) => dist(w, focus) < 57)
    this.whales.forEach((o, i) => {
      o.root.visible = !!whales[i]
      if (whales[i]) o.update(whales[i])
    })
  }
}
