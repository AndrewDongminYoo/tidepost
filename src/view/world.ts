import {Finish} from './finish'
import * as T from 'three'
import {ISLANDS,BUOYS,REEFS} from '../game/chart'
import {random} from '../game/math'
import {dock,land,reef} from '../world/coast'
import {Model,CREAM,INK,LAMP} from '../world/model'
import {mailBoat} from '../world/ship'
import {lanternIsland} from '../world/village'
import {Lighting,skyTime} from './lighting'
import {Ocean} from '../sea/ocean'
import type {Boat} from '../game/boat'

export class World {
 readonly finish=new Finish()
 readonly scene=new T.Scene()
 readonly light=new Lighting()
 readonly ocean=new Ocean(this.light)
 readonly ship=mailBoat().mesh(this.light.solid)
 readonly camera=new T.PerspectiveCamera(35,1,.32,190)
 readonly renderer:T.WebGLRenderer
 readonly focus=new T.Vector3(.22,2.6,-2.35)
 private buoys:T.Mesh[]=[]
 constructor(readonly el:HTMLCanvasElement){
   this.renderer=new T.WebGLRenderer({canvas:el,antialias:true,alpha:false,powerPreference:'high-performance'})
   this.scene.add(this.ocean.mesh,this.ship)
   for(const k of ISLANDS){
     const rand=random(k.seed),m=new Model()
     land(m,k,rand);dock(m,k,rand)
     m.group([0,k.height,0],0,()=>lanternIsland(m,k,rand))
     const island=m.mesh(this.light.solid)
     island.position.set(k.x,0,k.z);island.rotation.y=k.yaw
     this.scene.add(island)
   }
   for(const r of REEFS){
     const m=new Model()
     reef(m,r)
     const mesh=m.mesh(this.light.solid)
     mesh.position.set(r.x,0,r.z)
     this.scene.add(mesh)
   }
   for(const {x,z,hue} of BUOYS){
     const m=new Model()
     m.cyl([0,.074,0],.442,.506,.392,hue,12)
     m.ring([0,.207,0],.473,.056,INK)
     m.cyl([0,.529,0],.237,.383,.574,hue,12)
     m.cyl([0,.497,0],.298,.354,.154,CREAM)
     m.cyl([0,1.023,0],.057,.076,.726,INK)
     m.cyl([0,1.43,0],.111,.142,.105,hue)
     m.surface(LAMP,()=>m.oval([0,1.576,0],.127,'#ffbd3b'))
     const b=m.mesh(this.light.solid)
     b.position.set(x,0,z)
     this.scene.add(b);this.buoys.push(b)
   }
   this.resize()
 }
 resize(){
   const w=innerWidth,h=innerHeight
   this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.75))
   this.renderer.setSize(w,h,false)
   this.camera.aspect=w/h
   this.camera.updateProjectionMatrix()
 }
 render(boat:Boat,t:number,hours:number){
   const {renderer,scene,ship,camera,focus,light,ocean}=this
   const sky=skyTime(hours)
   light.update(sky,t)
   ship.position.set(boat.x,Math.sin(t*1.631)*.047,boat.z)
   ship.rotation.set(Math.sin(t*1.345)*.014,boat.yaw,Math.sin(t*2.034)*.032-boat.turn*.08,'YXZ')
   for(const [i,b] of this.buoys.entries()){
     b.position.y=Math.sin(2*t+i)*.081
     b.rotation.z=Math.sin(1.834*t+i*3)*.124
   }
   camera.position.set(focus.x,focus.y+24,focus.z+37)
   camera.lookAt(focus)
   camera.updateMatrixWorld()
   ocean.update(boat,focus)
   ocean.mesh.visible=false
   light.shadows(renderer,scene,focus)
   ocean.reflect(renderer,scene,camera,focus)
   ocean.mesh.visible=true
   renderer.setClearColor(new T.Color().fromArray(light.uniforms.mist.value.toArray()).convertSRGBToLinear())
   this.finish.render(renderer,scene,camera,focus,sky.night)
 }
}
