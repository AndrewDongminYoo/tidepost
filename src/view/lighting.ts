import * as T from 'three'
import common from './light.glsl?raw'
import vert from './solid.vert?raw'
import frag from './solid.frag?raw'
import {smoothstep,random,TAU} from '../game/math'

export interface Sky {
 hours:number
 night:number
 sunset:number
 light:number
}
export function skyTime(hours:number):Sky{
 const height=Math.cos((hours-12.5)*TAU/24)
 const night=1-smoothstep(-.27,.085,height)
 const sunset=smoothstep(-.28,-.01,height)*(1-smoothstep(.05,.63,height))
 return {hours,night,sunset,light:1-night}
}
function noiseTexture(){
 const width=256,data=new Uint8Array(width*width*4)
 const rand=random(8149)
 const values=new Float32Array(width*width)
 for(let i=0;i<values.length;i++)values[i]=rand()
 function sample(i:number,j:number,scale:number){
   const a=Math.floor(i/scale),b=Math.floor(j/scale),d=width/scale
   const at=(x:number,y:number)=>values[(y%d)*width+x%d]
   const u=smoothstep(0,1,i/scale-a),v=smoothstep(0,1,j/scale-b)
   return (at(a,b)*(1-u)+at(a+1,b)*u)*(1-v)+(at(a,b+1)*(1-u)+at(a+1,b+1)*u)*v
 }
 for(let i=0;i<width;i++)for(let j=0;j<width;j++){
  const idx=(j*width+i)*4
  data[idx]=255*(sample(i,j,16)*.54+sample(i,j,8)*.24+sample(i,j,4)*.13+sample(i,j,2)*.07+sample(i,j,1)*.02)
  data[idx+1]=255*sample(i,j,4)
  data[idx+2]=255*sample(i,j,8)
  data[idx+3]=255*sample(i,j,1)
 }
 const t=new T.DataTexture(data,width,width,T.RGBAFormat)
 t.wrapS=t.wrapT=T.RepeatWrapping
 t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true
 return t
}
const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export class Lighting{
 readonly uniforms={
  focusOffset:{value:0},wind:{value:new T.Vector2(1,0)},seconds:{value:0},night:{value:0},sunset:{value:0},reflection:{value:0},
  sunlight:{value:v()},skyLight:{value:v()},bounce:{value:v()},mist:{value:v()},
  sunDir:{value:v(-.56,.78,.34).normalize()},
  shadowMatrix:{value:new T.Matrix4()},shadowDepth:{value:null as T.Texture|null},
  shadowStep:{value:1/2048},grain:{value:noiseTexture()}
 }
 readonly solid=new T.ShaderMaterial({
    uniforms:this.uniforms,defines:{SOFT:1},vertexShader:vert,fragmentShader:common+frag,side:T.DoubleSide
 })
 private depth=new T.MeshDepthMaterial({side:T.DoubleSide})
 private shadowCamera=new T.OrthographicCamera(-27,27,27,-27,.5,124)
 private map=new T.WebGLRenderTarget(2048,2048,{depthTexture:new T.DepthTexture(2048,2048)})
 constructor(){
   this.uniforms.shadowDepth.value=this.map.depthTexture
   this.update(skyTime(10.2),0)
 }
 update(sky:Sky,seconds:number){
   const u=this.uniforms
   u.seconds.value=seconds
   u.night.value=sky.night;u.sunset.value=sky.sunset
   function color(out:{value:T.Vector3},day:number[],dusk:number[],night:number[]){
     out.value.fromArray(day).lerp(v().fromArray(dusk),sky.sunset).lerp(v().fromArray(night),sky.night)
   }
   color(u.sunlight,[.59,.539,.402],[.85,.426,.18],[.176,.245,.367])
   color(u.skyLight,[.605,.673,.787],[.616,.55,.643],[.243,.31,.496])
   color(u.bounce,[.38,.417,.47],[.39,.31,.41],[.133,.152,.249])
   color(u.mist,[.687,.864,.867],[1,.728,.546],[.104,.19,.29])
   u.sunDir.value.set(-.56,.78-sky.sunset*.52,.34-sky.sunset*.67).normalize()
 }
 shadows(renderer:T.WebGLRenderer,scene:T.Scene,focus:T.Vector3){
   const camera=this.shadowCamera
   const to=focus.clone()
   to.x=Math.round(to.x);to.z=Math.round(to.z);to.y=1
   camera.position.copy(to).addScaledVector(this.uniforms.sunDir.value,55)
   camera.lookAt(to)
   camera.updateMatrixWorld()
   this.uniforms.shadowMatrix.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
   scene.overrideMaterial=this.depth
   renderer.setRenderTarget(this.map)
   renderer.render(scene,camera)
   scene.overrideMaterial=null
   renderer.setRenderTarget(null)
 }
}
