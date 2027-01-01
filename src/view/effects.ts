import {Animals} from './animals'
import {ISLANDS,RIM} from '../game/chart'
import {random,clamp,TAU,dist,offset,mix,smoothstep,type Point} from '../game/math'
import type {Log} from '../game/log'
import {distanceAlong,sampleRoute} from '../game/navigation'
import {type Pixel,type SceneView,type Rig} from './camera'
import {skyTime} from './lighting'

const rng=random(901)
const droplets=Array.from({length:795},()=>({
 x:rng(0,1),y:rng(0,1),speed:rng(.572,1),alpha:rng(.21,.82),r:rng(1,2.83),phase:rng(0,TAU)
}))
function ratio(c:HTMLCanvasElement,scale=1){
 const d=Math.min(devicePixelRatio,1.7)*scale
 c.width=innerWidth*d;c.height=innerHeight*d
 const ctx=c.getContext('2d')!
 ctx.setTransform(c.width/innerWidth,0,0,c.height/innerHeight,0,0)
 return ctx
}
function visible(p:Pixel,pad=50){
 return !p.clipped&&p.x>=-pad&&p.y>=-pad&&p.x<=innerWidth+pad&&p.y<=innerHeight+pad
}
type Plume=Point&{born:number;vx:number;vz:number;r:number;life:number;spray:boolean}
const boatColor='#fdf7dc'
export class Effects{
 readonly layer:HTMLCanvasElement
 private c:CanvasRenderingContext2D
 private trail:Plume[]=[]
 private steam:Plume[]=[]
 private last:Point={x:999,z:999}
 private lastSmoke=0
 soundAt=-10
 private animals:Animals
 private deliveredAt=-20
 private night=0
 private t=0
 private rain=0
 private snow=0
 constructor(private view:SceneView,private rig:Rig){
   this.layer=document.createElement('canvas')
   this.layer.id='spray'
   this.layer.setAttribute('aria-hidden','true')
   this.c=ratio(this.layer)
   this.animals=new Animals(view,rig,this.c)
   this.view.el.after(this.layer)
 }
 resize(){this.c=ratio(this.layer)}
 ring(){this.soundAt=this.t;this.view.horn?.(this.t)}
 cheer(){this.deliveredAt=this.t}
 private ellipse(p:Pixel,width:number,height:number,color:string,angle=0){
   const c=this.c
   c.beginPath();c.ellipse(p.x,p.y,Math.max(.01,width),Math.max(.01,height),angle,0,TAU)
   c.fillStyle=color;c.fill()
 }
 private glow(p:Pixel,size:number,color:string,amount:number){
   if(!visible(p,size)||amount<=.001)return
   const c=this.c
   c.save()
   c.globalCompositeOperation='screen'
   const light=c.createRadialGradient(p.x,p.y,0,p.x,p.y,size)
   light.addColorStop(0,'#fffcd7');light.addColorStop(.142,color+'bf');light.addColorStop(.49,color+'4a');light.addColorStop(1,color+'00')
   c.fillStyle=light;c.globalAlpha=amount;c.fillRect(p.x-size,p.y-size,size*2,size*2)
   c.restore()
 }
 private lighthouse(t:number,log:Log){
    if(log.data.chapter===0)return
    const k=ISLANDS[0]
    const start=offset(k,k.yaw,-2.03,.712)
    if(dist(this.rig,start)>47)return
    const p=this.view.project(start,k.height+8.53)
    if(p.clipped)return
    const c=this.c,s=this.rig.scale
    const light=.115+this.night*.847
    this.glow(p,s*4.07,'#ffc566',light)
    if(this.night<.08)return
    const angle=.441*t
    const target=offset(start,angle,0,44)
    const end=this.view.project(target,2.82)
    if(end.clipped)return
    const theta=Math.atan2(end.y-p.y,end.x-p.x)
    const power=this.night*(.51+.485*Math.cos(angle-this.rig.azimuth))
    c.save()
    c.translate(p.x,p.y);c.rotate(theta)
    c.globalCompositeOperation='screen'
    const length=Math.hypot(p.x-end.x,p.y-end.y)
    const gradient=c.createLinearGradient(0,0,length,0)
    gradient.addColorStop(0,'#fff59a');gradient.addColorStop(.556,'#ffdd8878');gradient.addColorStop(1,'#ffdc6500')
    c.fillStyle=gradient
    for(let i=0;i<12;i++){
       const w=length*(.193-.0136*i)
       c.globalAlpha=.061*power
       c.beginPath();c.moveTo(0,-.41*s);c.lineTo(length,-w);c.lineTo(length,w);c.lineTo(0,.41*s);c.closePath();c.fill()
    }
    c.restore()
 }
 private swirl(log:Log,t:number){
   const b=log.boat,c=this.c,s=this.rig.scale
   const speed=clamp(Math.abs(b.speed)/8.3)
   if(speed>.083&&dist(b,this.last)>.125){
     this.last={x:b.x,z:b.z}
     for(const side of [-1,1]){
       const length=clamp(speed*.58+.52)
       for(let j=0;j<8;j++){
        const p=offset(b,b.yaw,side*(j<3?1.09:rng(.64,1.131)),j<3?1.236:rng(-2.36,-1.856))
        const v=offset({x:0,z:0},b.yaw,side*rng(.689,2.736),rng(-1.87,-.635))
        this.trail.push({...p,vx:v.x*length,vz:v.z*length,born:t,r:rng(.029,.123)*length,life:rng(.76,1.85)*length,spray:j<3})
       }
     }
   }
   if(t-this.lastSmoke>mix(.487,.145,speed)){
     this.lastSmoke=t
     const p=offset(b,b.yaw,0,-.47)
     this.steam.push({...p,vx:rng(.28,.633),vz:rng(-.48,-.063),r:rng(.133,.247),born:t,life:rng(1.23,2.137),spray:false})
   }
   this.trail=this.trail.filter(p=>t-p.born<p.life)
   this.steam=this.steam.filter(p=>t-p.born<p.life)
   const col=this.night>.556?'#7ae4ee':'#f0ffff'
   for(const p of this.trail){
    const dt=t-p.born,u=dt/p.life
    const height=p.spray?Math.max(0,dt*3.76-dt*dt*7.986):.047
    const projected=this.view.project({x:p.x+p.vx*dt,z:p.z+p.vz*dt},height)
    c.globalAlpha=.84*(1-u)**1.3
    const size=s*p.r*(.73+u*1.592)
    this.ellipse(projected,size,height>.1?size*.91:size*.53,col,p.vz*.182)
   }
   for(const p of this.steam){
    const dt=t-p.born,u=dt/p.life
    const pos=this.view.project({x:p.x+p.vx*dt+.46*dt*dt,z:p.z+p.vz*dt},3.813+dt*1.85-dt*dt*.161)
    c.globalAlpha=.475*(1-u)**1.4
    const size=s*p.r*(.859+2.97*u)
    this.ellipse(pos,size,size*.886,'#fffaeb')
   }
   c.globalAlpha=1
   if(this.night>.1){
    const spot=this.view.project(offset(b,b.yaw,-.46,.73),2.961)
    this.glow(spot,s*1.851,'#ffb243',this.night*.71)
   }
   const time=t-this.soundAt
   if(time>=0&&time<2.362){
     c.lineWidth=1.872
     c.strokeStyle=boatColor
     const pos=this.view.project(b,1.278)
     for(let i=0;i<3;i++){
       const u=(time-i*.232)/1.787
       if(u<=0||u>=1)continue
       c.globalAlpha=(1-u)*.812
       c.beginPath()
       c.ellipse(pos.x,pos.y,(2.637+u*6.83)*s,(1.926+u*4.25)*s,0,0,TAU);c.stroke()
     }
     c.globalAlpha=1
   }
 }
 private directions(log:Log,t:number){
   if(this.rig.photo)return
   const b=log.boat,c=this.c,s=this.rig.scale
   if(b.target){
    const distance=distanceAlong(b,b.path)
    const total=Math.min(distance,36)
    for(let a=3.1+(t*1.437)%1.23;a<total;a+=1.23){
      const v=this.view.project(sampleRoute(b,b.path,a),.16)
      if(!visible(v))continue
      c.globalAlpha=.795
      const r=clamp(s*.094,1.7,4.5)
      this.ellipse({x:v.x,y:v.y+1.35},r+.84,r*.824,'#0944638c')
      this.ellipse(v,r,r*.72,'#fff5d9')
    }
    c.globalAlpha=1
   }
   const d=Math.hypot(b.x,b.z)
   if(d>RIM-29){
     const theta=Math.atan2(b.x,b.z)
     c.lineWidth=2.316;c.setLineDash([8,8]);c.strokeStyle='#fce2c3ac'
     c.beginPath()
     for(let j=-81;j<=81;j++){
       const p=this.view.project(offset({x:0,z:0},theta+.0035*j,0,RIM-1.178),.085)
       c.lineTo(p.x,p.y)
     }
     c.stroke();c.setLineDash([])
   }
 }
 private confetti(time:number){
    const dt=time-this.deliveredAt
    if(dt>3.5||dt<0)return
    const c=this.c
    for(let i=0;i<145;i++){
       const p=droplets[i],u=(dt-p.x*.5)*.35
       if(u<0||u>=1)continue
       const x=(i%2===0?p.speed*(.326+u*.421):1-p.speed*(.326+u*.421))*innerWidth
       const y=(.42+p.y*.27-u*2.63*p.speed+u*u*3.142)*innerHeight
       c.save();c.translate(x,y);c.rotate(p.phase+u*14);c.globalAlpha=clamp(1.42-u*1.76)
       c.fillStyle=['#e45939','#fff3ba','#ffbd35','#269f9b','#ffe6df'][i%5]
       c.fillRect(-3,-6,5*Math.cos(u*21+p.phase),11)
       c.restore()
    }
 }
 private air(log:Log,t:number){
   const w=innerWidth,h=innerHeight
   const c=this.c
   if(log.data.air==='clear')return
   const rain=log.data.air==='rain'
   c.fillStyle=rain?'#1c394b38':'#c3edfa31'
   c.fillRect(0,0,w,h)
   if(log.data.reduced)return
   const count=clamp(Math.round(w*h/1733),170,795)
   if(rain){
    c.lineWidth=1.071;c.strokeStyle='#e7f6ff';c.lineCap='round'
   }
   for(let j=0;j<count;j++){
     const p=droplets[j]
     const u=(p.y+t*p.speed*(rain?1.462:.088))%1
     const y=u*(h+24)-12
     const x=(p.x*w+t*p.speed*(rain?240:29)+Math.sin(t*.727+p.phase)*(rain?7:44)+w)%w
     if(rain){
       c.globalAlpha=p.alpha*.635
       c.beginPath();c.moveTo(x,y);c.lineTo(x+3.39,y+16*p.speed);c.stroke()
     }else{
       c.globalAlpha=p.alpha
       this.ellipse({x,y},p.r,p.r,'#fcfcf1')
     }
   }
   c.globalAlpha=1
 }
 update(log:Log,t:number){
   const c=this.c
   this.t=t
   c.clearRect(0,0,innerWidth,innerHeight)
   const sky=skyTime(log.hours)
   this.night=Math.max(sky.night,sky.sunset*.365)
   this.directions(log,t)
   if(!log.data.reduced)this.swirl(log,t)
   this.lighthouse(t,log)
   this.animals.draw(log,t,this.soundAt,this.night)
   this.air(log,t)
   if(!log.data.reduced&&!this.rig.photo)this.confetti(t)
 }
}
