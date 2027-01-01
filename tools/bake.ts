import * as T from 'three'
import { BUOYS, ISLANDS, REEFS } from '../src/game/chart'
import { Lighting, skyTime } from '../src/view/lighting'
import { Finish } from '../src/view/finish'
import { Ocean } from '../src/sea/ocean'
import { buildIsland } from '../src/world/island'
import { mailBoat } from '../src/world/ship'
import { reef } from '../src/world/coast'
import { Model } from '../src/world/model'
import { TAU } from '../src/game/math'

const render = new T.WebGLRenderer({
  preserveDrawingBuffer: true,
  alpha: true,
  premultipliedAlpha: false,
})
const lighting = new Lighting()
const water = new Ocean(lighting)
const fx = new Finish()
const LIGHT = lighting.solid
const angle = (35 * Math.PI) / 180
const temp = new T.Scene()
const cutter = mailBoat(undefined, undefined, false).mesh(LIGHT)
const standard = mailBoat().mesh(LIGHT)
const reefs = [REEFS[0], REEFS[1], REEFS[3], REEFS[5], REEFS[9]]
const zero = new T.Vector3()
export function sprite(type: 'island' | 'boat' | 'rock', index: number, hour = 10, live = false) {
  const ship = live ? cutter : standard
  const scene = new T.Scene()
  let width = 8,
    height = 8,
    px = 36,
    x = 0,
    z = 0,
    h = 0,
    radius = 0
  lighting.update(skyTime(hour), 0.57)
  if (type === 'boat') {
    ship.rotation.y = (TAU * index) / 48
    scene.add(ship)
    h = 1.811
    lighting.solid.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        'if(reflection>',
        'if(wp.y<.018)discard; if(reflection>',
      )
    }
    lighting.solid.customProgramCacheKey = () => 'ship'
    lighting.solid.needsUpdate = true
    px = 40
  } else {
    lighting.solid.onBeforeCompile = () => {}
    lighting.solid.customProgramCacheKey = () => 'land'
    lighting.solid.needsUpdate = true
    if (type === 'island') {
      const k = ISLANDS[index]
      const island = buildIsland(k, LIGHT)
      scene.add(island.root)
      if (live && index === 1) island.rotors.forEach((m) => (m.rotor.visible = false))
      if (hour === 22) px = 27
      radius = k.radius
      x = k.x
      z = k.z
      width = Math.ceil(radius * 2.39 + 12)
      height = 36
      h = 2
    } else {
      const k = reefs[index]
      const m = new Model()
      reef(m, k)
      const b = m.mesh(LIGHT)
      b.position.set(k.x, 0, k.z)
      scene.add(b)
      x = k.x
      z = k.z
      radius = k.radius
      width = radius * 5.31
      height = width
      px = Math.ceil(740 / width)
    }
  }
  const focus = new T.Vector3(x, h, z)
  const camera = new T.OrthographicCamera(-width / 2, width / 2, height / 2, -height / 2, 0.2, 132)
  camera.position.set(x, h + 35 * Math.sin(angle), z + 35 * Math.cos(angle))
  camera.lookAt(focus)
  camera.updateMatrixWorld()
  render.setSize(Math.round(width * px), Math.round(height * px), false)
  lighting.shadows(render, scene, focus)
  if (type !== 'boat') {
    water.update({ x: 999, z: 999, yaw: 0 } as any, focus)
    const u = water.mesh.material.uniforms
    u.cutout.value = radius
    u.center.value.set(x, z)
    water.reflect(render, scene, camera, focus)
    scene.add(water.mesh)
  }
  render.setClearColor(0x000000, 0)
  fx.render(render, scene, camera, focus, skyTime(hour).night, 0)
  const png = render.domElement.toDataURL()
  scene.traverse((o) => {
    if (o instanceof T.Mesh && o !== ship && o !== water.mesh) o.geometry.dispose()
  })
  return { png, width, height, h, radius }
}

export function seaTexture() {
  const camera = new T.OrthographicCamera(-30, 30, 20, -20, 0.2, 180)
  camera.position.set(0, 49, 0)
  camera.up.set(0, 0, -1)
  camera.lookAt(0, 0, 0)
  camera.updateMatrixWorld()
  render.setSize(1680, 1120, false)
  const blank = new T.Scene()
  lighting.shadows(render, blank, zero)
  water.reflect(render, blank, camera, zero)
  const u = water.mesh.material.uniforms
  const pixels = new T.DataTexture(new Uint8Array([255]), 1, 1, T.RedFormat)
  pixels.needsUpdate = true
  u.coast.value = pixels
  u.cutout.value = 0
  u.ship.value.set(9999, 9999)
  const mat = water.mesh.material
  mat.fragmentShader = mat.fragmentShader
    .replace('vec3 v=normalize(cameraPosition-wp);', 'vec3 v=vec3(.11,.692,.713);')
    .replace('haze(col,d)', 'col')
  mat.needsUpdate = true
  blank.add(water.mesh)
  render.render(blank, camera)
  return render.domElement.toDataURL()
}
