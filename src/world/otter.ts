import * as T from 'three'
import {Model,INK,CREAM,N,type V} from './model'
import type {Otter} from '../game/shallows'

const fur='#774633',mink='#613929',seal='#4c332d',gold='#d1874f',blond='#ebbe89',nose='#332829'
export function otter(mat:T.Material){
 const root=new T.Group()
 const body=new Model(),face=new Model(),paws=new Model(),flippers=new Model()
 // An otter floats on its back. Its head looks toward the sky and slightly
 // forward. The curved, tapering tail and webbed feet lie just below the water.
 body.oval([0,.056,-.113],[.452,.337,.87],fur,16,[-.072,0,0])
 body.oval([0,.267,-.058],[.383,.182,.643],gold,16,[-.066,0,0])
 body.oval([0,.289,.253],[.361,.165,.359],blond,14)
 const tail:V[]=[[0,.039,-.636],[.08,-.041,-.893],[.216,-.107,-1.112],[.35,-.164,-1.421]]
 for(let i=1;i<tail.length;i++)body.beam(tail[i-1],tail[i],.212-.049*i,mink,9)
 face.oval([0,0,0],[.489,.394,.452],fur,18)
 face.oval([0,.166,.004],[.454,.302,.392],gold,18)
 face.oval([0,.255,-.016],[.412,.229,.348],blond,18)
 for(let s of [-1,1]){
   face.oval([s*.413,.106,.205],[.132,.081,.13],mink,12)
   face.oval([s*.421,.154,.208],[.085,.066,.079],gold,10)
   face.oval([s*.204,.445,.049],[.051,.046,.069],nose,12)
   face.oval([s*.204-.013,.485,.071],.018,CREAM,9)
   face.oval([s*.092,.449,-.131],[.145,.073,.118],'#fff2cd',14)
   face.beam([0,.487,-.141],[s*.093,.486,-.214],.012,mink)
   face.oval([s*.306,.399,-.066],[.062,.017,.029],'#ef9774',10)
   for(let j=0;j<3;j++){
     const z=-.131+.031*j
     face.beam([s*.188,.478,z],[s*(.414-j*.019),.411,z+(j-1)*.07],.0068,CREAM)
   }
   paws.oval([s*.286,.016,-.034],[.146,.128,.284],mink,14,[.39,-s*.436,0])
   paws.oval([s*.178,.097,.134],[.121,.094,.118],seal,12)
   for(let j=0;j<3;j++){
     paws.oval([s*(.127+.036*j),.161,.178],[.026,.03,.044],gold,9)
   }
   flippers.oval([s*.199,.005,-.127],[.147,.151,.276],mink,12,[-.142,-s*.26,0])
   flippers.oval([s*.276,.063,-.312],[.152,.073,.198],seal,14,[-.534,-s*.31,0])
   for(let j=0;j<3;j++){
     flippers.oval([s*(.177+j*.092),.147,-.434],[.056,.037,.094],tints(j),8,[-.41,-s*.22,0])
   }
 }
 face.oval([0,.523,-.118],[.089,.054,.059],nose,10)
 face.oval([-.025,.568,-.117],.018,'#b5b8b9',8)
 // Shell with radiating oyster ridges.
 paws.oval([0,.074,.111],[.164,.068,.159],'#ec7760')
 for(let i=-2;i<=2;i++){
    const a=i*.375
    paws.oval([.083*Math.sin(a),.123,.082+.072*Math.cos(a)],[.042,.039,.124],i%2?'#ffb085':'#ffdd9e',10,a)
 }
 const head=face.mesh(mat),hands=paws.mesh(mat),feet=flippers.mesh(mat)
 root.add(body.mesh(mat),head,hands,feet)
 head.position.set(0,.236,.616)
 feet.position.set(0,.042,-.677)
 return {root,update(k:Otter){
    root.position.set(k.x,k.y,k.z)
    root.rotation.set(-.018,k.yaw,k.roll,'YXZ')
    root.scale.setScalar(k.scale)
    head.rotation.set(.173+.086*k.paw,k.turn,-k.roll*.631,'YXZ')
    hands.position.set(0,.382+.096*k.paw,-.174+.113*k.paw)
    hands.rotation.x=-.14-k.paw*.343
    feet.rotation.x=k.kick*.874
    feet.rotation.y=k.kick*.637
 }}
}
function tints(j:number){return j%2?'#9a6445':'#77452d'}
