import { Resolution } from './resolution'
import { Blossom } from '../world/petals'
import { Breeze } from '../game/wind'
import { hullPose, forecast, surfaceAt } from '../game/weather'
import { Wake } from '../game/wake'
import { WakePoints } from './wake'
import { Neighbors } from '../game/neighbors'
import { Residents } from '../world/neighbors'
import { Wildlife } from '../world/wildlife'
import { type Rig, type Pixel, type SceneView } from './camera'
import { type Log } from '../game/log'
import { Finish } from './finish'
import * as T from 'three'
import { ISLANDS, BUOYS, REEFS } from '../game/chart'
import { type Point } from '../game/math'
import { reef } from '../world/coast'
import { Model, CREAM, INK, LAMP, RED } from '../world/model'
import { mailBoat, pennant } from '../world/ship'
import { buildIsland } from '../world/island'
import { Lighting, skyTime } from './lighting'
import { Ocean } from '../sea/ocean'

export class World implements SceneView {
  private resolution = new Resolution()
  readonly finish = new Finish()
  readonly scene = new T.Scene()
  private blossom = new Blossom(this.scene)
  readonly light = new Lighting()
  readonly ocean = new Ocean(this.light)
  readonly wake = new Wake()
  readonly foam = new WakePoints()
  readonly ship = mailBoat(undefined, undefined, false).mesh(this.light.solid)
  private readonly breeze = new Breeze()
  private readonly flag: T.Mesh
  readonly wildlife = new Wildlife(this.scene, this.light.solid)
  private readonly neighbors = new Neighbors()
  private readonly residents = new Residents(this.scene, this.light.solid)
  private alarm = -10
  horn(t: number) {
    this.alarm = t
  }
  readonly camera = new T.PerspectiveCamera(35, 1, 0.32, 190)
  readonly renderer: T.WebGLRenderer
  readonly focus = new T.Vector3(0.22, 2.6, -2.35)
  readonly islands = ISLANDS.map((k) => buildIsland(k, this.light.solid))
  private buoys: T.Mesh[] = []
  constructor(readonly el: HTMLCanvasElement) {
    this.renderer = new T.WebGLRenderer({
      canvas: el,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    })
    const vane = new Model()
    pennant(vane, [0, 0, 0], 1.39, 0.56, RED)
    this.flag = vane.mesh(this.light.solid)
    this.flag.position.set(0, 3.83, 0.48)
    this.ship.add(this.flag)
    this.scene.add(this.ocean.mesh, this.ship, this.foam.mesh)
    this.scene.add(...this.islands.map((i) => i.root))
    for (const r of REEFS) {
      const m = new Model()
      reef(m, r)
      const mesh = m.mesh(this.light.solid)
      mesh.position.set(r.x, 0, r.z)
      this.scene.add(mesh)
    }
    for (const { x, z, hue } of BUOYS) {
      const m = new Model()
      m.cyl([0, 0.074, 0], 0.442, 0.506, 0.392, hue, 12)
      m.ring([0, 0.207, 0], 0.473, 0.056, INK)
      m.cyl([0, 0.529, 0], 0.237, 0.383, 0.574, hue, 12)
      m.cyl([0, 0.497, 0], 0.298, 0.354, 0.154, CREAM)
      m.cyl([0, 1.023, 0], 0.057, 0.076, 0.726, INK)
      m.cyl([0, 1.43, 0], 0.111, 0.142, 0.105, hue)
      m.surface(LAMP, () => m.oval([0, 1.576, 0], 0.127, '#ffbd3b'))
      const b = m.mesh(this.light.solid)
      b.position.set(x, 0, z)
      this.scene.add(b)
      this.buoys.push(b)
    }
    this.resize()
  }
  observe(ms: number, active: boolean) {
    this.resolution.observe(ms, active)
  }
  private buffer(shutter = false) {
    const w = innerWidth,
      h = innerHeight,
      ratio = this.resolution.ratio(w, h, devicePixelRatio, shutter)
    if (
      this.el.width !== Math.floor(w * ratio) ||
      this.el.height !== Math.floor(h * ratio) ||
      this.renderer.getPixelRatio() !== ratio
    ) {
      this.renderer.setDrawingBufferSize(w, h, ratio)
    }
  }
  resize() {
    const w = innerWidth,
      h = innerHeight
    this.buffer()
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
  }
  project(p: Point, y = 0): Pixel {
    const v = new T.Vector3(p.x, y, p.z).project(this.camera)
    return {
      x: ((v.x + 1) * innerWidth) / 2,
      y: ((1 - v.y) * innerHeight) / 2,
      clipped: v.z > 1 || v.z < -1,
    }
  }
  pick(p: Pixel) {
    const ray = new T.Raycaster()
    ray.setFromCamera(
      new T.Vector2((p.x / innerWidth) * 2 - 1, 1 - (2 * p.y) / innerHeight),
      this.camera,
    )
    const hit = ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0)), new T.Vector3())
    return hit ? { x: hit.x, z: hit.z } : null
  }
  draw(log: Log, cam: Rig, t: number, shutter = false) {
    this.buffer(shutter)
    const { boat, hours } = log

    const { renderer, scene, ship, camera, focus, light, ocean } = this
    const sky = skyTime(hours)
    const sea = (log.sea = forecast(t, log.wind, log.air, sky.night))
    const pose = hullPose(boat, t, sea)
    const air = this.breeze
    air.update(sea, boat, t, log.data.chapter > 1)
    light.update(sky, t)
    light.uniforms.wind.value.set(sea.east, sea.south).multiplyScalar(0.1 + sea.wind * 0.142)
    this.flag.rotation.set(0, air.yaw - Math.PI / 2 - boat.yaw, -0.317 * (1 - air.tension), 'YXZ')
    this.flag.scale.x = 0.756 + 0.244 * air.tension
    ship.position.set(boat.x, pose.lift, boat.z)
    ship.rotation.set(pose.pitch, boat.yaw, pose.roll - boat.turn * 0.056, 'YXZ')
    for (const [i, b] of this.buoys.entries()) {
      b.position.y = surfaceAt(BUOYS[i], t, sea)
      b.rotation.z = Math.sin(1.834 * t + i * 3) * (0.041 + 0.169 * sea.waves)
    }
    this.islands.forEach((i, j) => i.update(t, log.data.chapter > j, air.rotor))
    focus.set(cam.x, cam.height, cam.z)
    const len = innerHeight / (cam.scale * 2 * Math.tan((camera.fov * Math.PI) / 360))
    // Portrait cameras pull back much farther on zoom-out. Fog is relative
    // to the focused area so it never erases the boat from a wide view.
    const extra = Math.max(0, len - 62)
    const far = 225 + extra
    if (camera.far !== far) {
      camera.far = far
      camera.near = Math.max(0.32, far / 1056)
      camera.updateProjectionMatrix()
    }
    light.uniforms.focusOffset.value = extra
    const d = len * Math.cos(cam.pitch)
    camera.position.set(
      focus.x + d * Math.sin(cam.azimuth),
      focus.y + len * Math.sin(cam.pitch),
      focus.z + d * Math.cos(cam.azimuth),
    )
    camera.lookAt(focus)
    camera.updateMatrixWorld()
    this.blossom.update(focus, t, log, sky.night)
    this.wildlife.update(t, focus, this.alarm, log.chorus, sea)
    this.residents.update(this.neighbors.update(t, boat, this.alarm, log.data.reduced), focus)
    ocean.update(log, focus, sea, t)
    this.foam.mesh.visible = false
    ocean.mesh.visible = false
    light.shadows(renderer, scene, focus)
    ocean.reflect(renderer, scene, camera, focus)
    ocean.mesh.visible = true
    this.wake.update(boat, t, log.data.reduced)
    this.foam.update(this.wake.spots, this.el.height, sky.night, t, sea)
    renderer.setClearColor(new T.Color().fromArray(light.uniforms.mist.value.toArray()))
    this.finish.render(renderer, scene, camera, focus, sky.night)
  }
}
