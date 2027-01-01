import * as T from 'three'
import {petals} from '../game/blossom'
import type {Log} from '../game/log'
import type {Point} from '../game/math'

// A folded, two-lobed petal, lit on both sides and occluded by the classroom,
// trees and railings. Use one instanced draw for the entire grove.
export class Blossom {
 private shape=new T.Object3D()
 private mesh:T.InstancedMesh
 private pink=new T.Color()
 constructor(scene:T.Scene){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute([
     -.14,-.06,-1, -.66,.28,.18, -.42,.345,.91, 0,.12,.62, .46,.339,.956, .625,.215,.126, 0,-.27,.11
   ],3))
   g.setIndex([0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6])
   const material=new T.MeshBasicMaterial({side:T.DoubleSide,transparent:false})
   this.mesh=new T.InstancedMesh(g,material,248)
   this.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
   this.mesh.frustumCulled=false
   this.mesh.visible=false
   scene.add(this.mesh)
 }
 update(center:Point,t:number,log:Log,night:number){
   const batch=petals(center,t,log.sea,log.data.chapter>4,log.data.reduced)
   const {mesh,shape,pink}=this
   mesh.count=batch.length;mesh.visible=batch.length>0
   if(!mesh.visible)return
   for(const [i,k] of batch.entries()){
      shape.position.set(k.x,k.height,k.z)
      shape.rotation.set(k.tilt,k.spin,.681*k.tilt)
      shape.scale.setScalar(k.size)
      shape.updateMatrix()
      mesh.setMatrixAt(i,shape.matrix)
      const salmon=k.index%4===0
      pink.setRGB(1-night*.396,(salmon?.552:.852)-.284*night,(salmon?.672:.866)-.149*night)
      mesh.setColorAt(i,pink)
   }
   mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor!.needsUpdate=true
 }
}
