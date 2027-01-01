import * as T from 'three'
import { petals } from '../game/blossom'
import type { Log } from '../game/log'
import type { Point } from '../game/math'

// A folded, two-lobed petal, lit on both sides and occluded by the classroom,
// trees and railings. Use one instanced draw for the entire grove.
export class Blossom {
  private shape = new T.Object3D()
  private mesh: T.InstancedMesh
  private pink = new T.Color()
  constructor(scene: T.Scene) {
    const g = new T.BufferGeometry()
    g.setAttribute(
      'position',
      new T.Float32BufferAttribute(
        [
          -0.14, -0.06, -1, -0.66, 0.28, 0.18, -0.42, 0.345, 0.91, 0, 0.12, 0.62, 0.46, 0.339, 0.956,
          0.625, 0.215, 0.126, 0, -0.27, 0.11,
        ],
        3,
      ),
    )
    g.setIndex([0, 1, 6, 1, 2, 6, 2, 3, 6, 3, 4, 6, 4, 5, 6, 5, 0, 6])
    const material = new T.MeshBasicMaterial({ side: T.DoubleSide, transparent: false })
    this.mesh = new T.InstancedMesh(g, material, 248)
    this.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    this.mesh.frustumCulled = false
    this.mesh.visible = false
    scene.add(this.mesh)
  }
  update(center: Point, t: number, log: Log, night: number) {
    const batch = petals(center, t, log.sea, log.data.chapter > 4, log.data.reduced)
    const { mesh, shape, pink } = this
    mesh.count = batch.length
    mesh.visible = batch.length > 0
    if (!mesh.visible) return
    for (const [i, k] of batch.entries()) {
      shape.position.set(k.x, k.height, k.z)
      shape.rotation.set(k.tilt, k.spin, 0.681 * k.tilt)
      shape.scale.setScalar(k.size)
      shape.updateMatrix()
      mesh.setMatrixAt(i, shape.matrix)
      const salmon = k.index % 4 === 0
      pink.setRGB(
        1 - night * 0.396,
        (salmon ? 0.552 : 0.852) - 0.284 * night,
        (salmon ? 0.672 : 0.866) - 0.149 * night,
      )
      mesh.setColorAt(i, pink)
    }
    mesh.instanceMatrix.needsUpdate = true
    mesh.instanceColor!.needsUpdate = true
  }
}
