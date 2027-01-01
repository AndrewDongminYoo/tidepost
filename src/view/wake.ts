import swell from '../sea/waves.glsl?raw'
import type { SeaState } from '../game/weather'
import * as T from 'three'
import type { Foam } from '../game/wake'

// Water foam is a depth-tested draw in the main pass. It never enters the
// shadow map, never masks the ship and never requires a readback from the GPU.
export class WakePoints {
  private capacity = 2048
  private geometry = new T.BufferGeometry()
  private xyz = new T.BufferAttribute(new Float32Array(this.capacity * 3), 3).setUsage(
    T.DynamicDrawUsage,
  )
  private data = new T.BufferAttribute(new Float32Array(this.capacity * 3), 3).setUsage(
    T.DynamicDrawUsage,
  )
  private material = new T.ShaderMaterial({
    uniforms: {
      flow: { value: new T.Vector2(0.89, -0.45) },
      waves: { value: 0.34 },
      height: { value: 1 },
      night: { value: 0 },
      seconds: { value: 0 },
    },
    depthTest: true,
    depthWrite: false,
    transparent: true,
    vertexShader:
      swell +
      `
     attribute vec3 bubble;
     varying vec2 strength;
     uniform float height,seconds;
     void main(){
       vec3 p=position;
       p.y+=seaHeight(p.xz,seconds);
       vec4 view=modelViewMatrix*vec4(p,1.);
       gl_Position=projectionMatrix*view;
       gl_PointSize=max(1.,height*projectionMatrix[1].y*bubble.x/max(.1,-view.z));
       strength=bubble.yz;
     }`,
    fragmentShader: `
     uniform float night;
     varying vec2 strength;
     void main(){
       float r=length((gl_PointCoord-.5)*vec2(2.,2./strength.y));
       float a=1.-smoothstep(.47,1.,r);
       gl_FragColor=vec4(mix(vec3(.932,1.,1.),vec3(.361,.85,.924),night),a*strength.x);
     }`,
  })
  readonly mesh = new T.Points(this.geometry, this.material)
  constructor() {
    this.geometry.setAttribute('position', this.xyz)
    this.geometry.setAttribute('bubble', this.data)
    this.mesh.frustumCulled = false
    this.mesh.visible = false
  }
  update(spots: Foam[], height: number, night: number, time: number, sea: SeaState) {
    const n = Math.min(spots.length, this.capacity)
    this.mesh.visible = n > 0
    if (!n) return
    for (let i = 0; i < n; i++) {
      const p = spots[i]
      this.xyz.setXYZ(i, p.x, p.y, p.z)
      this.data.setXYZ(i, p.r, p.alpha, p.flat)
    }
    this.xyz.needsUpdate = this.data.needsUpdate = true
    this.geometry.setDrawRange(0, n)
    const u = this.material.uniforms
    u.flow.value.set(sea.east, sea.south)
    u.waves.value = sea.waves
    u.height.value = height
    u.night.value = night
    u.seconds.value = time
  }
}
