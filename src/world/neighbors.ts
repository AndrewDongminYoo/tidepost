import * as T from 'three'
import { dist, type Point } from '../game/math'
import { NEIGHBORS, type Pose } from '../game/neighbors'
import { figure, frames, JOINTS } from './figure'
import { Model } from './model'

export class Residents {
  private people: { root: T.Group; joints: (T.Mesh | null)[] }[]
  constructor(scene: T.Scene, material: T.Material) {
    this.people = NEIGHBORS.map(({ who }) => {
      const parts = figure(who)
      const root = new T.Group()
      const joints = JOINTS.map((joint) => {
        if (!parts[joint].length) return null
        const m = new Model()
        for (const p of parts[joint]) {
          if ('at' in p) m.oval(p.at, p.r, p.color, Math.max(...p.r) > 0.3 ? 16 : 10)
          else {
            m.beam(p.from, p.to, p.r, p.color, 10)
            if (p.r > 0.1) for (const end of [p.from, p.to]) m.oval(end, p.r, p.color)
          }
        }
        const mesh = m.mesh(material)
        mesh.matrixAutoUpdate = false
        root.add(mesh)
        return mesh
      })
      scene.add(root)
      return { root, joints }
    })
  }
  update(poses: Pose[], focus: Point) {
    this.people.forEach(({ root, joints }, i) => {
      root.visible = dist(poses[i], focus) < 54
      if (!root.visible) return
      const matrix = frames(poses[i])
      JOINTS.forEach((joint, j) => {
        const mesh = joints[j]
        if (!mesh) return
        const m = matrix[joint]
        mesh.matrix.set(
          m[0],
          m[1],
          m[2],
          m[3],
          m[4],
          m[5],
          m[6],
          m[7],
          m[8],
          m[9],
          m[10],
          m[11],
          0,
          0,
          0,
          1,
        )
      })
    })
  }
}
