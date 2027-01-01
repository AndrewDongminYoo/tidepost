import { shoreRadius, type Island,type Reef } from '../game/chart'
import {random,TAU,type Random, mix} from '../game/math'
import {choose,Model, type Paint, type V,tint,N,CREAM, FOLIAGE, WIND, IRON,INK,RED,GOLD,ROPE,WOOD, LIGHT} from './model'
import {envelope,lifeRing,parcel,pennant} from './ship'

const STONE=['#8a8979','#a39981','#8d8875','#777b74','#958971','#aa9c84','#828483']
export const LEAF=['#588640','#619437','#7ea338','#699631','#87b239','#3e8248','#92b634']
export function rock(m:Model,at:V,size:V,rand:Random,shale=STONE){
 const c=choose(shale,rand())
 const sides=5+Math.floor(rand()*3)
 m.group(at,[rand(-.24,.24),rand(-N,N),rand(-.21,.21)],()=>{
   const row=(y:number,s:number)=>Array.from({length:sides},(_,i):V=>{
     const a=i*TAU/sides
     const t=s*rand(.92,1.07)
     return [Math.sin(a)*t,y+rand(-.042,.042),Math.cos(a)*t]
   })
   const bottom=row(-.92,.87),mid=row(.29,1),top=row(.83,rand(.56,.83))
   for(let i=0;i<sides;i++){
     const j=(i+1)%sides
     m.face([bottom[i],bottom[j],mid[j],mid[i]],tint(c,rand(.87,1.02)),[.58,.61,.97,.96])
     m.face([mid[i],mid[j],top[j],top[i]],tint(c,rand(.97,1.05)),[.95,.98,1,1])
   }
   m.face(top,tint(c,1.07))
 },size)
}
export function puff(m:Model,at:V,r:number,rand:Random,col=choose(LEAF,rand())){
 const [x,y,z]=at
 m.surface(FOLIAGE,()=>{
   m.ball([x,y+r*.42,z],[r,r*rand(.66,.98),.87*r],col,0,[rand(),rand(),rand()])
   for(let j=0;j<4;j++){
     const a=j*1.622+rand(-.28,.28)
     const d=rand(.38,.74)*r
     const size=r*rand(.35,.68)
     m.ball([x+Math.sin(a)*d,y+.52*size+rand(0,.22*r),z+Math.cos(a)*d],[size,.89*size,.93*size],tint(col,rand(.9,1.16)),0,a)
   }
 })
}
export function pine(m:Model,at:V,h:number,rand:Random,col=choose(['#377b4e','#39784f','#2f7350','#43894b','#447d43'],rand())){
 m.group(at,rand(0,TAU),()=>{
   m.cyl([0,h*.34,0],h*.017,h*.046,h*.69,'#72462e',8)
   const w=rand(.184,.264)
   m.surface(FOLIAGE,()=>{
    for(let j=0;j<4;j++){
     const r=h*w*(1-.153*j)
     m.cyl([0,h*(.392+j*.154),0],r*(j===3?.048:.147),r,h*(.412-.019*j),tint(col,.79+j*.126),9,j*.5,true)
     m.cyl([0,h*(.18+j*.164),0],r,r*.65,h*.048,tint(col,.67+j*.13),9,j*.5,true)
    }
   })
 })
}
export function tree(m:Model,at:V,h:number,rand:Random,col=choose(LEAF,rand()),fruit?:Paint){
 m.group(at,rand(0,TAU),()=>{
   m.cyl([0,h*.28,0],h*.024,h*.051,h*.57,'#754628',7)
   const lean=rand(-.09,.09)
   m.beam([0,h*.19,0],[lean*h,h*.67,0],.043*h,'#865036',7)
   for(let i=0;i<3;i++){
     const a=i*TAU/3
     m.beam([0,h*.35,0],[Math.sin(a)*h*.15,h*.626,Math.cos(a)*h*.15],.022*h,'#825233')
   }
   const r=h*rand(.235,.335)
   m.surface(FOLIAGE,()=>{
    m.ball([0,h*.695,0],[r*1.08,r*1.1,r],col,1)
    for(let i=0;i<10;i++){
     const a=i*2.4,y=i*.11-.5,d=r*Math.sqrt(.48-.35*y*y)
     const size=r*rand(.46,.731)
     const x=Math.sin(a)*d,z=Math.cos(a)*d
     m.ball([x,h*.711+r*y,z],[size,size*rand(.88,1.23),size],tint(col,1+y*.21+rand(-.086,.086)),i%2,rand())
     if(fruit) m.oval([x*1.81,h*.7+r*y,z*1.81],h*.047,fruit,7)
    }
   })
 })
}
export function tuft(m:Model,at:V,size:number,rand:Random,flower?:string){
 const shade=choose(['#80a73f','#91b52e','#a5be35','#689534','#aec144'],rand())
 m.group(at,rand(0,TAU),()=>{
  m.surface(WIND,()=>{
    for(let i=0;i<4;i++){
     const x=rand(-.4,.4),z=rand(-.39,.39)
     m.face([[x-.13,0,z-.06],[x+.13,0,z+.06],[x+rand(-.6,.59),rand(.63,1.32),z+rand(-.5,.5)]],shade,[.69,.72,1.2])
    }
    if(flower){
     m.beam([0,0,0],[.07,1.29,0],.049,'#5e893a')
     m.ball([.07,1.3,0],[.38,.24,.35],flower,0)
     m.ball([.09,1.49,.07],.14,GOLD,0)
    }
  })
 },size)
}
export function reef(m:Model,k:Reef){
 const rand=random(k.seed+96)
 const r=k.radius,h=r*(k.green?.72:rand(.44,.82))
 rock(m,[0,-.05,0],[r,h,r*.94],rand)
 if(k.green){
   for(let i=0;i<9;i++){
     const a=i*2.4
     const d=rand(.05,.80)*r
     puff(m,[Math.sin(a)*d,h*(.76-.11*d/r),Math.cos(a)*d],r*rand(.16,.37),rand)
   }
   if(r>2){
    for(let i=0;i<3;i++)pine(m,[rand(-.26,.26)*r,h*.58,rand(-.38,.38)*r],r*rand(.74,1.44),rand)
   }
 }
}
export function land(m:Model,k:Island,rand:Random){
 const radius=k.radius,h=k.height,n=k.edge.length
 const row=(y:number,scale:number,jitter:number)=>Array.from({length:n},(_,i):V=>{
   const a=TAU*i/n
   const r=radius*shoreRadius(a,k.seed)*scale+rand(-jitter,jitter)
   return [Math.sin(a)*r,y+rand(-.62,.62)*jitter,Math.cos(a)*r]
 })
 let prev=row(-1.2,1.05,.13)
 function layer(y:number,r:number,v:number,color:Paint,shadow=1){
   const next=row(y,r,v)
   for(let i=0;i<n;i++){
     const j=(i+1)%n
     m.face([prev[i],prev[j],next[j],next[i]],tint(color,rand(.97,1.02)),[shadow,shadow,1,1])
   }
   prev=next
 }
 layer(.22,.985,.085,'#f2ca8e',.76)
 layer(.48,.927,.12,'#ffe1a0',.96)
 layer(h-.23,.823,.16,'#bd9768',.76)
 layer(h-.067,.81,.096,'#8eae36',.77)
 layer(h,.779,0,'#b1c641')
 const center:V=[0,h,0]
 for(let i=0;i<n;i++){
   m.face([center,prev[i],prev[(i+1)%n]],'#b5cb50',[1,1.005,1])
 }
 for(let i=0;i<80;i++){
  const a=i*TAU/80+rand(-.05,.05)
  if(Math.sin(a*.5)<.114)continue
  const r=radius*shoreRadius(a,k.seed)
  const d=r*rand(.86,.934)
  const s=rand(.5,1.44)*radius*.093
  const high=rand(.61,1.28)*(h-.28)
  const x=Math.sin(a)*d,z=Math.cos(a)*d
  rock(m,[x,.32,z],[s*1.12,high,s*1.04],rand)
  if(rand()<.76)rock(m,[x*1.095,-.02,z*1.095],[s*.62,s*.56,s*.656],rand)
  if(rand()<.46)puff(m,[x*.93,h*.72,z*.93],s*.82,rand)
 }
 for(let i=0;i<110;i++){
    const a=rand(.15,TAU-.15)
    const r=radius*shoreRadius(a,k.seed)*rand(.682,.808)
    const x=Math.sin(a)*r,z=Math.cos(a)*r
    const size=rand(.22,1.01)
    puff(m,[x,h-rand(.05,.37),z],size,rand)
    if(i%3===0)tuft(m,[x*.933,h,z*.933],.32,rand,CREAM)
 }
 for(let i=0;i<312;i++){
    const a=rand(0,TAU)
    const r=radius*shoreRadius(a,k.seed)*Math.sqrt(rand(.032,.561))
    const x=Math.sin(a)*r,z=Math.cos(a)*r
    if(Math.abs(x)<1.47&&z>0)continue
    tuft(m,[x,h,z],rand(.099,.297),rand,i%4===1?choose([CREAM,'#ffbd1c',CREAM,'#fa7e41'],rand()):undefined)
 }
}

export function dock(m:Model,k:Island,rand:Random){
 const h=k.height
 const r=k.radius
 const z0=r*.624,z1=r+3.88
 const planks=30
 const step=(z1-z0)/planks
 const level=(z:number)=>mix(h+.085,1.02,Math.min(1,(z-z0)/(r*.42)))
 const slope=Math.atan2(h+.085-1.02,r*.42)
 for(const s of [-1,1]){
   m.beam([s*.81,h-.13,z0],[s*.81,.84,z0+r*.42],.146,'#744b37')
   m.beam([s*.81,.84,z0+r*.42],[s*.81,.84,z1],.146,'#744b37')
 }
 for(let i=0;i<planks;i++){
   const z=z0+step*(i+.5),y=level(z)
   const w=i>=planks-9?3.99:2.48
   m.box([0,y,z],[w+rand(-.10,.10),.16,step-.021],choose(WOOD,rand()),[z-z0<r*.42?slope:0,rand(-.013,.013),0])
   for(let s of [-1,1]){
     m.cyl([s*.888,y+.085,z],.027,.027,.02,'#604133',6)
     if(i%5===0&&i<planks-9){
       m.cyl([s*1.109,y-.66,z],.114,.161,2.62,'#704732',9)
       m.cyl([s*1.109,y+.64,z],.126,.14,.108,'#d5985b',9)
       m.cyl([s*1.109,y+.463,z],.14,.14,.102,ROPE,10)
       if(i>=5)m.beam([s*1.109,level(z-5*step)+.487,z-5*step],[s*1.109,y+.487,z],.044,ROPE)
     }
   }
 }
 for(const s of [-1,1]){
  for(let z of [z1-.244,z1-2.06]){
   m.cyl([s*1.812,.61,z],.17,.196,2.09,'#694633',10)
   for(let i=0;i<3;i++)m.ring([s*1.812,1.339+i*.058,z],.18,.038,ROPE,[N/2,0,0],10)
   m.cyl([s*1.812,1.661,z],.166,.188,.078,'#c4945d')
  }
  m.ring([s*2.05,.72,z1-1.08],.322,.122,INK,[0,N/2,0])
  m.beam([s*1.82,1.34,z1-2.05],[s*2.06,1.02,z1-1.08],.038,ROPE)
  m.ring([s*.99,.7,z1+.033],.277,.11,INK,[0,0,0])
 }
 const z=z1-2.48
 m.cyl([-1.19,2.69,z],.047,.084,3.32,IRON)
 m.oval([-1.19,4.42,z],.097,GOLD)
 pennant(m,[-1.19,3.58,z],1.46,.74,k.hue,2.33)
 m.beam([-1.19,3.21,z],[-.57,3.21,z],.059,INK)
 m.surface(LIGHT,()=>m.cyl([-.57,2.973,z],.116,.15,.34,'#ffda64',8))
 m.cyl([-.57,3.181,z],.113,.222,.111,INK,8)
 m.cyl([-.57,2.786,z],.156,.123,.074,INK,8)
 lifeRing(m,[-1.19,1.933,z+.11],.339,0)
 parcel(m,[1.27,1.452,z1-1.64],.124,1.33)
 parcel(m,[1.33,2.012,z1-1.64],-.12,.74,'#ba7651')
 m.cyl([-1.13,1.48,z1-.879],.071,.078,.809,IRON)
 m.box([-1.13,2.03,z1-.879],[.76,.684,.561],RED,0,.118)
 m.box([-1.13,2.196,z1-.582],[.47,.062,.016],INK)
 envelope(m,[-1.13,1.986,z1-.572],.369,0,RED,CREAM)
}
