import {otter} from './otter'
import {rafts} from '../game/shallows'
import {surfaceAt,type SeaState} from '../game/weather'
import * as T from 'three'
import {type Bird,type Whale,type Chorus,flyingGulls,swimmingWhales} from '../game/wild'
import {type Point,dist,TAU} from '../game/math'
import {Model,type V,type Paint,N,INK,GOLD,CREAM,IRON} from './model'

export function gull(material:T.Material){
 const body=new Model(),wings=new Model()
 body.oval([0,.013,.041],[.125,.139,.383],'#fff9eb',9,[.136,0,0])
 body.oval([0,.128,.294],[.122,.136,.147],'#fff9eb',8)
 body.cyl([0,.096,.479],.023,.069,.181,'#f7ac27',7,[N/2+.124,0,0])
 for(let s of [-1,1]){
   body.oval([.101*s,.149,.364],.027,INK,6)
   body.face([[0,.014,-.184],[0,.096,-.526],[s*.176,.106,-.611],[s*.123,.012,-.162]],'#e2ebe8')
 }
 const root=new T.Group(),bird=body.mesh(material)
 root.add(bird)
 const wingMeshes:T.Group[]=[]
 for(let s of [-1,1]){
   const wing=new Model(),tip=new Model()
   const a:V=[s*.06,.042,.146],b:V=[s*.56,.161,.163],c:V=[s*.621,.095,-.142],d:V=[s*.006,.024,-.167]
   wing.face([a,b,c,d],'#fffbec')
   wing.face([a,[s*.527,.126,.141],b],'#f3f7f0')
   wing.face([c,b,[s*.544,.127,-.126],d],'#dce9e6')
   tip.face([[0,0,.009],[.43*s,-.133,-.09],[s*.386,-.143,-.248],[s*.061,-.066,-.305]],'#f6f3e3')
   tip.face([[.425*s,-.131,-.087],[s*.682,-.244,-.231],[s*.386,-.142,-.248]],INK)
   for(let i=0;i<3;i++){
    const edge=(.332+.09*i)*s
    tip.face([[edge,-.163-i*.024,-.174],[(.462+.09*i)*s,-.182-i*.035,-.295],[edge,-.174-i*.02,-.227]],'#354654')
   }
   const section=new T.Group()
   const tipPart=tip.mesh(material)
   tipPart.position.set(s*.56,.161,.154)
   section.add(tipPart,wing.mesh(material))
   wingMeshes.push(section)
   root.add(section)
 }
 function update(b:Bird){
   root.position.set(b.x,b.y,b.z)
   root.rotation.set(-.041,b.yaw,b.roll,'YXZ')
   root.scale.setScalar(b.scale)
   wingMeshes[0].rotation.z=-b.wings;wingMeshes[1].rotation.z=b.wings
   wingMeshes[0].children[0].rotation.z=-.293*Math.cos(b.phase)*Math.abs(b.wings)
   wingMeshes[1].children[0].rotation.z=.293*Math.cos(b.phase)*Math.abs(b.wings)
 }
 return {root,update}
}

export function humpback(material:T.Material){
 const m=new Model(),tail=new Model()
 const upper='#406884',white='#d9e8d8',belly='#a7c8ca'
 // Cross-sections curve from a broad, flattened rostrum to a narrow tailstock.
 const sizes=[
 [4.107,.22,.22,.05],[3.832,.826,.568,.015],[3.324,1.224,.832,0],
 [2.368,1.397,1.053,-.035],[1.382,1.412,1.218,-.096],[.33,1.273,1.263,-.09],
 [-.649,1.058,1.19,-.064],[-1.569,.84,.978,-.162],[-2.341,.592,.72,-.177],
 [-3.176,.404,.522,-.17],[-4.052,.279,.354,-.118],[-4.663,.18,.24,-.027]]
 function section(i:number,a:number):V{
    const [z,rx,ry,y]=sizes[i]
    const angle=a*TAU/20
    return [Math.sin(angle)*rx,Math.cos(angle)*ry+y,z]
 }
 for(let i=0;i<sizes.length-1;i++){
  for(let j=0;j<20;j++){
   const shade=j>=6&&j<14?white:j===5||j===14?belly:upper
   m.face([section(i,j),section(i+1,j),section(i+1,j+1),section(i,j+1)],shade)
  }
 }
 m.oval([0,.053,4.098],[.223,.217,.073],upper)
 for(const side of [-1,1]){
  m.oval([side*.133,.935,2.693],[.106,.074,.162],'#1a3646',8)
  m.oval([side*1.39,-.012,2.193],[.097,.144,.154],INK,8)
  m.oval([side*1.48,.027,2.234],.037,CREAM,6)
  for(let j=0;j<13;j++){
    const x=(.279+Math.sin(j*.789)*.241)*side,z=3.54-j*.249
    const h=.641+.477*Math.sin((3.694-z)*.77)
    m.oval([x,h-.055,z],[.071,.038,.113],'#71929c',6)
  }
  for(let i=0;i<5;i++)m.beam(section(i,side*5.5),section(i+1,side*5.5),.049,'#233a50')
  m.group([side*1.052,-.315,1.132],[.163,-side*.283,-side*.36],()=>{
   m.oval([side*.927,0,-.614],[1.626,.206,.453],belly,10,[0,side*.516,0])
   m.oval([side*1.557,-.074,-.965],[1.393,.166,.287],white,10,[0,side*.688,0])
  })
  const a:V=[0,.018,-.078],b:V=[side*1.478,.058,.017],c:V=[side*2.65,.106,-.244],d:V=[side*1.846,.084,-.75],e:V=[side*.636,0,-1.08],f:V=[0,.024,-.634],center:V=[side*.716,.226,-.493]
  const outline=[a,b,c,d,e,f]
  for(let j=0;j<outline.length;j++){
    const k=(j+1)%outline.length
    tail.face([outline[j],outline[k],center],upper)
    tail.face([outline[k],outline[j],[side*.826,-.206,-.424]],white)
  }
 }
 m.face([[0,.859,-1.45],[0,1.388,-2.586],[0,.183,-2.36]],'#365e79')
 const root=new T.Group(),flukes=tail.mesh(material)
 flukes.position.set(0,-.028,-4.347)
 root.add(m.mesh(material),flukes)
 function update(w:Whale){
   root.position.set(w.x,w.lift,w.z)
   root.scale.setScalar(w.scale)
   root.rotation.set(-w.pitch+w.dive*.176,w.yaw,.059*Math.sin(w.phase*.786),'YXZ')
   flukes.rotation.x=-.148+Math.sin(w.phase*3.36)*.19+w.dive*.83
 }
 return {root,update}
}

export class Wildlife {
 private birds:ReturnType<typeof gull>[]=[]
 private otters:ReturnType<typeof otter>[]=[]
 private whales:ReturnType<typeof humpback>[]=[]
 constructor(scene:T.Scene,material:T.Material){
    for(let i=0;i<6;i++){
      const animal=otter(material)
      this.otters.push(animal);scene.add(animal.root)
    }
    for(let i=0;i<10;i++){
      const bird=gull(material)
      this.birds.push(bird);scene.add(bird.root)
    }
    for(let i=0;i<4;i++){
      const whale=humpback(material)
      this.whales.push(whale);scene.add(whale.root)
    }
 }
 update(t:number,focus:Point,alarm:number,chorus:Chorus,sea:SeaState){
    const family=rafts(t)
    this.otters.forEach((o,i)=>{
      const k=family[i]
      o.root.visible=dist(k,focus)<48
      if(o.root.visible)o.update({...k,y:k.y+surfaceAt(k,t,sea)})
    })
    const nearby=flyingGulls(t,alarm).filter(b=>dist(b,focus)<54)
    this.birds.forEach((o,i)=>{
      o.root.visible=!!nearby[i]
      if(nearby[i])o.update(nearby[i])
    })
    const whales=swimmingWhales(t,chorus).filter(w=>dist(w,focus)<57)
    this.whales.forEach((o,i)=>{
      o.root.visible=!!whales[i]
      if(whales[i])o.update(whales[i])
    })
 }
}
