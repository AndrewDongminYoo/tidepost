import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { clamp } from '../game/math'

export type V = [number, number, number]
export type Paint = string
export const O: V = [0, 0, 0]
export const N = Math.PI
const up = new THREE.Vector3(0, 1, 0)
const geometries = new Map<string, THREE.BufferGeometry>()
function cached(key: string, create: () => THREE.BufferGeometry) {
  if (!geometries.has(key)) geometries.set(key, create())
  return geometries.get(key)!
}
export function tint(c: Paint, factor: number) {
  const n = Number.parseInt(c.substring(1), 16)
  return (
    '#' +
    [n >> 16, (n >> 8) & 255, n & 255]
      .map((x) =>
        Math.round(clamp(x * factor, 0, 255))
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  )
}
export function choose<T>(items: readonly T[], v: number) {
  return items[Math.floor(v * items.length) % items.length]
}
const vector = new THREE.Vector3()
const euler = new THREE.Euler()
const q = new THREE.Quaternion()
const m = new THREE.Matrix4(),
  n = new THREE.Matrix3()
const temp = new THREE.Vector3(),
  temp2 = new THREE.Vector3()
function transform(at: V, rot: V | number, scale: V | number) {
  euler.set(...(typeof rot === 'number' ? ([0, rot, 0] as V) : rot), 'YXZ')
  return new THREE.Matrix4().compose(
    vector.set(...at),
    q.setFromEuler(euler),
    typeof scale === 'number' ? temp.setScalar(scale) : temp.set(...scale),
  )
}
// Batch the tiny, differently painted parts of one model into one indexed draw.
// The alpha channel encodes a material tag (window, leaf, grass, etc.).
export class Model {
  private xyz: number[] = []
  private normal: number[] = []
  private paint: number[] = []
  private indices: number[] = []
  private matrix = new THREE.Matrix4()
  tag = 0
  group(pos: V, rotation: V | number, build: (b: this) => void, scale: number | V = 1) {
    const prior = this.matrix
    this.matrix = prior.clone().multiply(transform(pos, rotation, scale))
    build(this)
    this.matrix = prior
  }
  surface(tag: number, build: (b: this) => void) {
    const before = this.tag
    this.tag = tag
    build(this)
    this.tag = before
  }
  private vertex(c: number) {
    this.xyz.push(vector.x, vector.y, vector.z)
    this.normal.push(Math.round(127 * temp.x), Math.round(127 * temp.y), Math.round(127 * temp.z))
    this.paint.push(c >> 16, (c >> 8) & 255, c & 255, this.tag)
  }
  private draw(geo: THREE.BufferGeometry, color: Paint, mat: THREE.Matrix4) {
    const pos = geo.attributes.position,
      norm = geo.attributes.normal
    const start = this.xyz.length / 3
    const c = parseInt(color.slice(1), 16)
    m.multiplyMatrices(this.matrix, mat)
    n.getNormalMatrix(m)
    for (let i = 0; i < pos.count; i++) {
      vector.fromBufferAttribute(pos, i).applyMatrix4(m)
      temp.fromBufferAttribute(norm, i).applyNormalMatrix(n)
      this.vertex(c)
    }
    if (geo.index) {
      const a = geo.index.array
      for (let i = 0; i < a.length; i++) this.indices.push(start + a[i])
    } else {
      for (let i = 0; i < pos.count; i++) this.indices.push(start + i)
    }
  }
  box(at: V, size: V, col: Paint, rot: V | number = 0, round = 0) {
    if (round) {
      const key = 'r' + size.join(',') + ':' + round
      this.draw(
        cached(key, () => new RoundedBoxGeometry(...size, 1, round)),
        col,
        transform(at, rot, 1),
      )
    } else
      this.draw(
        cached('box', () => new THREE.BoxGeometry()),
        col,
        transform(at, rot, size),
      )
  }
  ball(at: V, r: V | number, col: Paint, detail = 1, rot: V | number = 0) {
    this.draw(
      cached('ball' + detail, () => new THREE.IcosahedronGeometry(1, detail)),
      col,
      transform(at, rot, r),
    )
  }
  oval(at: V, r: V | number, col: Paint, detail = 10, rot: V | number = 0) {
    this.draw(
      cached('oval' + detail, () => new THREE.SphereGeometry(1, detail, Math.ceil(detail * 0.6))),
      col,
      transform(at, rot, r),
    )
  }
  cyl(
    at: V,
    top: number,
    base: number,
    h: number,
    col: Paint,
    sides = 12,
    rot: V | number = 0,
    flat = false,
  ) {
    const ratio = Math.round((top / Math.max(base, 0.0001)) * 1000) / 1000
    const geo = cached('tube' + ratio + '/' + sides + '/' + flat, () => {
      const tube = new THREE.CylinderGeometry(ratio, 1, 1, sides)
      if (!flat) return tube
      const g = tube.toNonIndexed()
      g.computeVertexNormals()
      return g
    })
    this.draw(geo, col, transform(at, rot, [base, h, base]))
  }
  ring(at: V, r: number, tube: number, col: Paint, rot: V = [N / 2, 0, 0], sides = 20) {
    const w = Math.round((tube / r) * 1000) / 1000
    this.draw(
      cached('ring' + w + '/' + sides, () => new THREE.TorusGeometry(1, w, 6, sides)),
      col,
      transform(at, rot, r),
    )
  }
  beam(from: V, to: V, r: number, col: Paint, sides = 6) {
    const dir = temp2.set(...to).sub(vector.set(...from))
    const len = dir.length()
    if (len < 0.0001) return
    const geom = cached('pole' + sides, () => new THREE.CylinderGeometry(1, 1, 1, sides))
    this.draw(
      geom,
      col,
      new THREE.Matrix4().compose(
        vector.addScaledVector(dir, 0.5),
        q.setFromUnitVectors(up, dir.normalize()),
        temp.set(r, len, r),
      ),
    )
  }
  face(points: V[], color: Paint, shade?: number[]) {
    const start = this.xyz.length / 3
    const c = parseInt(color.slice(1), 16)
    n.getNormalMatrix(this.matrix)
    temp
      .set(...points[1])
      .sub(vector.set(...points[0]))
      .cross(temp2.set(...points[2]).sub(vector))
      .normalize()
      .applyNormalMatrix(n)
    for (let i = 0; i < points.length; i++) {
      vector.set(...points[i]).applyMatrix4(this.matrix)
      this.vertex(shade ? parseInt(tint(color, shade[i]).slice(1), 16) : c)
      if (i > 1) this.indices.push(start, start + i - 1, start + i)
    }
  }
  build() {
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.xyz, 3))
    geo.setAttribute('normal', new THREE.Int8BufferAttribute(this.normal, 3, true))
    geo.setAttribute('ink', new THREE.Uint8BufferAttribute(this.paint, 4, true))
    geo.setIndex(this.indices)
    geo.computeBoundingSphere()
    return geo
  }
  mesh(mat: THREE.Material) {
    return new THREE.Mesh(this.build(), mat)
  }
}

export const INK = '#253e4a',
  CREAM = '#fff4d4',
  ROPE = '#edc788',
  IRON = '#344f58',
  RED = '#e84629',
  GOLD = '#ffba32',
  WINDOW = '#3a6772',
  GLASS = '#719ea6'
export const WOOD = ['#b97948', '#c58b55', '#d09561', '#d69a5c', '#c4844c', '#b77945']
export const LIGHT = 10,
  LAMP = 20,
  FOLIAGE = 40,
  WIND = 60,
  FLAG = 80
