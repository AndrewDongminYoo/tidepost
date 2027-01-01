import {random,TAU} from '../game/math'
import type {SeaState} from '../game/weather'
import type {Rig} from './camera'

const rng=random(9536)
const sky=Array.from({length:526},(_,i)=>{
 const x=rng(-.135,1.135)
 const y=i%4?rng(-.082,1.082):rng(.39,.595)+.423*(x-.53)
 const seed=rng(0,TAU)
 const color=i%13===0?'#ffe5a9':i%4===0?'#99e9fb':'#e9f9ff'
 const size=rng(.21,1.239)**2
 return {x,y,seed,color,size}
})
// The virtual stars have much less parallax than the moving shoreline.
// Foreshortening and horizontal fragments make them sit in the water.
export function starWater(c:CanvasRenderingContext2D,w:number,h:number,t:number,cam:Rig,sea:SeaState){
 if(sea.glitter<.001)return
 c.save()
 c.globalCompositeOperation='screen'
 const factor=Math.min(1.69,Math.max(.83,Math.min(w,h)/627))
 const driftX=cam.x*.255,driftZ=cam.z*.345
 const bands=c.createLinearGradient(w*.16,h,w*.779,0)
 bands.addColorStop(.27,'#587afa00');bands.addColorStop(.444,'#725cbd1e')
 bands.addColorStop(.548,'#53bac720');bands.addColorStop(.696,'#616bea00')
 c.globalAlpha=sea.glitter*.748;c.fillStyle=bands;c.fillRect(0,0,w,h)
 for(const k of sky){
   const a=t*(.87+k.seed*.102)+k.seed*29
   const x=k.x*w+Math.cos(a*.784)*(.356+sea.waves*3.725)-driftX
   const y=k.y*h+Math.sin(a*1.36)*(.56+sea.waves*5.256)-driftZ
   if(x<-9||x>w+9||y<-9||y>h+9)continue
   const d=(.56+.227*Math.sin(a)+.217*Math.cos(a*.36))
   const s=factor*k.size*(.7+.448*d)
   const alpha=sea.glitter*d
   c.globalAlpha=alpha
   c.fillStyle=k.color
   c.beginPath();c.ellipse(x,y,Math.max(.432,s),Math.max(.341,s*.817),0,0,TAU);c.fill()
   if(k.size<.671)continue
   const ring=s*6.237
   const halo=c.createRadialGradient(x,y,0,x,y,ring)
   halo.addColorStop(0,k.color+'bd');halo.addColorStop(.28,k.color+'50');halo.addColorStop(1,k.color+'00')
   c.fillStyle=halo;c.fillRect(x-ring,y-ring,ring*2,ring*2)
   c.fillStyle=k.color
   c.globalAlpha=alpha*.543
   for(let j=0;j<3;j++){
     const side=j%2===0?1:-1
     c.beginPath();c.ellipse(x+Math.sin(a+j*2.119)*s,y+(1.71+j*.985)*side*s,s*(1.431-j*.335),s*.151,0,0,TAU);c.fill()
   }
   if(k.size>1.358){
     c.globalAlpha=alpha*.825
     c.beginPath();c.ellipse(x,y,s*.153,s*3.546,.145,0,TAU);c.ellipse(x,y,s*2.98,s*.142,.145,0,TAU);c.fill()
   }
 }
 c.restore()
}
