import { CHART_BOX, LIGHTS } from '../game/constellation'
import { whaleLight, chartBrightness } from '../view/moonpool'
import type { Log } from '../game/log'
import guide from './guide.glsl?raw'
import { coralTexture } from '../view/lagoon'
import { gardens } from '../game/shallows'
import swell from './waves.glsl?raw'
import stars from './stars.glsl?raw'
import { forecast } from '../game/weather'
import * as T from 'three'
import common from '../view/light.glsl?raw'
import waterVS from './water.vert?raw'
import waterFS from './water.frag?raw'
import { shallows, SPAN } from './shore'
import type { Lighting } from '../view/lighting'

export class Ocean {
  readonly mesh: T.Mesh<T.PlaneGeometry, T.ShaderMaterial>
  private mirror = new T.WebGLRenderTarget(640, 400)
  private camera: T.PerspectiveCamera | T.OrthographicCamera = new T.PerspectiveCamera()
  constructor(private light: Lighting) {
    const surface = new T.PlaneGeometry(210, 210, 200, 200)
    // Keep short, dense crests around the ship. Only the outer rows stretch
    // into the fog, well beyond the far plane at the lowest viewing angle.
    const vertices = surface.getAttribute('position')
    const stretch = (v: number) => v + Math.sign(v) * 0.254 * Math.max(0, Math.abs(v) - 70) ** 2
    for (let i = 0; i < vertices.count; i++) {
      vertices.setXY(i, stretch(vertices.getX(i)), stretch(vertices.getY(i)))
    }
    surface.rotateX(-Math.PI / 2)
    const coral = new T.CanvasTexture(coralTexture(0))
    coral.flipY = false
    const locations = gardens.map((g) => new T.Vector3(g.x, g.z, g.radius))
    const { x, z, width, depth } = CHART_BOX
    const chartBox = { value: new T.Vector4(x, z, width, depth) }
    const beacons = { value: new T.Vector4() }
    const skyChart = { value: null as T.CanvasTexture | null }
    const paint = new T.ShaderMaterial({
      uniforms: {
        ...light.uniforms,
        chartBox,
        beacons,
        skyChart,
        moonLight: { value: 0 },
        coral: { value: coral },
        gardens: { value: locations },
        flow: { value: new T.Vector2(0.89, -0.45) },
        waves: { value: 0.34 },
        starlight: { value: 0 },
        coast: { value: shallows() },
        span: { value: SPAN },
        reflectVP: { value: new T.Matrix4() },
        mirror: { value: this.mirror.texture },
        ship: { value: new T.Vector2() },
        heading: { value: 0 },
        cutout: { value: 0 },
        center: { value: new T.Vector2() },
      },
      defines: { SOFT: 1, GARDEN_COUNT: gardens.length },
      vertexShader: swell + waterVS,
      fragmentShader: common + swell + stars + guide + waterFS,
    })
    this.mesh = new T.Mesh(surface, paint)
    this.mesh.renderOrder = 2
  }
  update(log: Log, focus: T.Vector3, sea = forecast(0), t = 0) {
    const boat = log.boat
    this.mesh.position.set(Math.round(focus.x), 0, Math.round(focus.z))
    const u = this.mesh.material.uniforms
    u.flow.value.set(sea.east, sea.south)
    u.waves.value = sea.waves
    u.starlight.value = sea.glitter
    u.moonLight.value = log.onWatch ? -1 : chartBrightness(log, t)
    if (log.onWatch) {
      const a = LIGHTS[log.data.stars],
        b = LIGHTS[log.data.stars - 1]
      u.beacons.value.set(a.x, a.z, b?.x ?? -1000, b?.z ?? -1000)
    } else if (u.moonLight.value > 0 && !u.skyChart.value) {
      u.skyChart.value = new T.CanvasTexture(whaleLight())
      u.skyChart.value.flipY = false
    }
    u.ship.value.set(boat.x, boat.z)
    u.heading.value = boat.yaw
  }
  reflect(
    renderer: T.WebGLRenderer,
    scene: T.Scene,
    view: T.PerspectiveCamera | T.OrthographicCamera,
    focus: T.Vector3,
  ) {
    if (this.camera.type !== view.type) this.camera = view.clone()
    const sub = this.camera
    sub.copy(view)
    if (sub instanceof T.PerspectiveCamera) sub.fov *= 1.11
    sub.position.y *= -1
    sub.up.set(0, -1, 0)
    sub.lookAt(focus.x, -focus.y, focus.z)
    sub.updateProjectionMatrix()
    sub.updateMatrixWorld()
    this.mesh.material.uniforms.reflectVP.value.multiplyMatrices(
      sub.projectionMatrix,
      sub.matrixWorldInverse,
    )
    const u = this.light.uniforms
    u.reflection.value = 1
    renderer.setRenderTarget(this.mirror)
    renderer.setClearColor(0x000000, 0)
    renderer.render(scene, sub)
    renderer.setRenderTarget(null)
    u.reflection.value = 0
  }
}
