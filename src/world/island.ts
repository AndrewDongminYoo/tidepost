import * as T from 'three'
import { type Island } from '../game/chart'
import { random } from '../game/math'
import { dock, land } from './coast'
import { Model, INK, GOLD } from './model'
import { landmark, bunting } from './landmarks'

export function buildIsland(k: Island, mat: T.Material) {
  const rand = random(k.seed),
    m = new Model()
  land(m, k, rand)
  dock(m, k, rand)
  const root = new T.Group()
  root.position.set(k.x, 0, k.z)
  root.rotation.y = k.yaw
  const surface = new T.Group()
  surface.position.y = k.height
  root.add(surface)
  const model = new Model()
  const motion = landmark(model, k, rand)
  root.add(m.mesh(mat))
  surface.add(model.mesh(mat))
  const rotors = motion.map((p) => {
    const pivot = new T.Group()
    pivot.position.set(...p.at)
    pivot.rotation.y = p.yaw
    const rotor = p.body.mesh(mat)
    if (p.axis === 'z') rotor.rotation.z = 0.641
    pivot.add(rotor)
    surface.add(pivot)
    return { ...p, rotor }
  })
  const festival = new Model()
  for (let s of [-1, 1]) {
    festival.cyl([s * 3.211, 1.865, k.radius * 0.574], 0.046, 0.069, 3.756, INK)
    festival.oval([s * 3.211, 3.816, k.radius * 0.574], 0.113, GOLD)
  }
  bunting(festival, [-3.211, 3.74, k.radius * 0.574], [3.211, 3.74, k.radius * 0.574])
  const garland = festival.mesh(mat)
  surface.add(garland)
  garland.visible = false
  function update(seconds: number, delivered: boolean, windTime = seconds) {
    for (const { rotor, axis, rate } of rotors) {
      const t = delivered ? (axis === 'z' ? windTime : seconds) : 0
      rotor.rotation[axis] =
        axis === 'x'
          ? Math.sin(t * rate) * 0.497
          : axis === 'y'
            ? Math.sin(t * rate) * 1.074
            : 0.641 + t * rate
    }
    garland.visible = delivered
  }
  return { root, update, rotors }
}
