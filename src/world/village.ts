import {N,Model,tint,choose,type Paint,type V,INK,CREAM,WINDOW,GOLD,GLASS,IRON,RED,LIGHT,LAMP,WOOD} from './model'
import {type Random,TAU} from '../game/math'
import {type Island} from '../game/chart'
import {tree,pine,tuft,puff} from './coast'
import {pennant} from './ship'
const TILE='#da4b28',WALL='#ffebc3',TRIM='#744029'
export function windowPane(m:Model,at:V,yaw:number,w:number,h:number,col=CREAM){
 m.group(at,yaw,()=>{
  m.box([0,0,0],[w+.147,h+.14,.085],col)
  m.surface(LIGHT,()=>m.box([0,0,.05],[w,h,.048],WINDOW))
  m.box([0,0,.08],[.046,h,.055],col)
  m.box([0,.062,.08],[w,.042,.054],col)
  m.box([0,-h*.5-.06,.044],[w+.24,.106,.22],col)
 })
}
export function cottage(m:Model,at:V,yaw:number,scale:number,rand:Random,roof=TILE,wall=WALL,trim=TRIM){
 m.group(at,yaw,()=>{
   const w=1.94,d=1.55,h=2.55,pitch=.56
   m.box([0,h*.5,0],[w*2,h,d*2],wall)
   m.box([0,.17,0],[w*2+.15,.36,d*2+.15],'#927864')
   for(const s of [-1,1]){
    m.face([[-w*s,h-.005,d*s],[w*s,h-.005,d*s],[0,h+w*pitch,d*s]],wall)
    m.box([0,h-.164,d*s],[w*2,.088,.108],trim)
    for(const side of [-1,1])m.box([s*w,h/2,side*d],[.115,h,.124],trim)
    for(const j of [-1,1]){
     windowPane(m,[j*1.2,1.43,s*d],s===1?0:N,.725,.95,CREAM)
     windowPane(m,[s*w,1.44,j*.724],s*N/2,.59,.91,CREAM)
    }
    m.box([0,1.15,s*(d+.044)],[.95,2.06,.158],trim)
    m.box([0,1.078,s*(d+.109)],[.762,1.979,.108],tint(roof,.83))
    windowPane(m,[0,1.581,s*(d+.17)],s===1?0:N,.436,.454,CREAM)
    m.oval([.26,1.033,s*(d+.228)],.06,GOLD)
    m.box([0,.135,s*(d+.307)],[1.222,.282,.553],'#baa280')
    m.box([0,.071,s*(d+.63)],[1.337,.148,.276],'#c5b397')
    m.cyl([0,2.879,s*(d+.056)],.26,.26,.14,trim,14,[N/2,0,0])
    m.surface(LIGHT,()=>m.cyl([0,2.879,s*(d+.121)],.187,.187,.031,WINDOW,14,[N/2,0,0]))
    m.group([0,h+w*pitch+.09,0],[0,0,-s*Math.atan(pitch)],()=>{
      const len=(w+.284)*Math.sqrt(1+pitch*pitch)
      m.box([s*len*.5,-.118,0],[len,.216,d*2+.639],trim)
      for(let i=0;i<8;i++){
        const x=(i+.5)*len/8
        m.box([s*x,.039,0],[len/8+.021,.104,2*d+.681],tint(roof,rand(.951,1.027)),[0,0,-s*.12])
      }
      for(let i=-9;i<=9;i++){
        m.cyl([s*len*.514,.094,i*.201],.041,.041,len,tint(roof,rand(.957,1.08)),6,[0,0,N/2])
      }
      for(const q of [-1,1])m.box([s*len*.5,.018,q*(d+.358)],[len,.125,.091],tint(roof,.84))
    })
   }
   m.cyl([0,h+w*pitch+.153,0],.121,.121,2*d+.893,tint(roof,.94),10,[N/2,0,0])
   m.box([-1.11,3.51,-.631],[.489,1.639,.561],wall)
   m.box([-1.11,4.33,-.631],[.621,.193,.667],trim)
   m.box([-1.11,4.427,-.631],[.36,.052,.376],INK)
 },scale)
}

export function beacon(m:Model,at:V,yaw:number,scale:number,on=true){
 m.group(at,yaw,()=>{
   m.cyl([0,.245,0],1.757,1.891,.523,'#968373',24)
   m.cyl([0,.531,0],1.712,1.787,.181,CREAM,24)
   let last=1.604,y=.57
   for(const [h,c] of [[1.71,CREAM],[1.48,RED],[1.42,CREAM],[1.436,RED],[.42,CREAM]] as const){
     const next=last-.083*h
     m.cyl([0,y+h*.5,0],next,last,h,c,32)
     y+=h;last=next
   }
   for(let i=0;i<16;i++){
     const a=i/16*TAU
     m.group([0,0,0],a,()=>{
       if(i%4===0){
         windowPane(m,[0,4.483,1.286],0,.385,.72,IRON)
         windowPane(m,[0,2.869,1.425],0,.289,.49,CREAM)
       }
       m.box([0,6.895,1.224],[.115,.49,.525],INK,[.664,0,0])
       m.beam([0,7.466,1.556],[0,8.234,1.556],.038,IRON)
     })
   }
   m.box([0,1.366,1.564],[.93,1.83,.16],INK)
   m.box([0,1.352,1.687],[.741,1.783,.14],'#307585')
   m.cyl([0,1.921,1.753],.187,.187,.059,IRON,16,[N/2,0,0])
   m.oval([.217,1.218,1.76],.068,GOLD)
   m.box([0,2.334,1.737],[1.21,.135,.78],RED,[.31,0,0])
   for(let i=0;i<3;i++)m.box([0,.399-i*.166,1.936+.281*i],[1.193+.073*i,.348,.369],'#c4aa88')
   m.cyl([0,7.066,0],1.612,1.132,.382,INK,28)
   m.cyl([0,7.321,0],1.721,1.721,.189,IRON,32)
   m.cyl([0,7.439,0],1.711,1.717,.083,CREAM,32)
   m.cyl([0,7.648,0],1.012,1.138,.374,RED,24)
   for(let i=0;i<2;i++)m.ring([0,7.831+.43*i,0],1.556,.036+i*.017,IRON,[N/2,0,0],28)
   m.surface(on?LAMP:LIGHT,()=>m.cyl([0,8.454,0],.915,.911,1.3,on?'#ffe384':GLASS,12))
   for(let i=0;i<12;i++){
    const a=i/12*TAU
    m.cyl([Math.sin(a)*.93,8.46,Math.cos(a)*.93],.047,.058,1.375,IRON,8)
   }
   m.ring([0,8.483,0],.917,.026,IRON,[N/2,0,0],24)
   m.cyl([0,9.151,0],1.271,1.203,.172,INK,24)
   m.cyl([0,9.507,0],.42,1.364,.615,RED,24)
   m.cyl([0,9.861,0],.19,.44,.123,INK,20)
   m.oval([0,10.051,0],.18,GOLD,12)
   m.cyl([0,10.61,0],.028,.044,1.07,IRON)
   m.oval([0,11.171,0],.074,GOLD)
   pennant(m,[0,10.404,0],1.49,.628,RED,2.907)
 },scale)
}
export function fence(m:Model,at:V,yaw:number,length:number,col=CREAM){
 m.group(at,yaw,()=>{
  const count=Math.ceil(length/1.27)
  for(let i=0;i<=count;i++){
   m.box([i*length/count,.399,0],[.156,.86,.165],col)
   m.cyl([i*length/count,.88,0],.011,.124,.122,col,4,N/4)
  }
  for(const y of [.265,.63])m.box([length/2,y,-.07],[length,.108,.091],col)
 })
}
export function lanternIsland(m:Model,k:Island,rand:Random){
 beacon(m,[-2.03,0,.712],-.189,1)
 cottage(m,[2.45,0,1.51],-.558,.909,rand)
 fence(m,[-5.64,0,2.12],-.865,3.54)
 fence(m,[-3.38,0,4.78],-.286,2.24)
 fence(m,[1.32,0,5.36],.36,3.01)
 for(let j=0;j<20;j++){
  const z=rand(2.85,6.6),w=rand(.334,.85)
  m.cyl([rand(-.8,.8)-.34*(5.693-z),.014,z],w*.74,w*.787,.018,'#e8c580',8,rand())
 }
 for(let i=0;i<14;i++){
   const a=rand(1.447,4.712), r=rand(4.387,7)
   const pos:V=[Math.sin(a)*r,0,Math.cos(a)*r]
   if(i%4===0)tree(m,pos,rand(2.6,3.75),rand)
   else pine(m,pos,rand(3,6.27),rand)
 }
 for(const [x,z,h] of [[5,2.04,2.38],[4.62,3.26,1.69],[-5.3,1.17,3.19],[-4.15,2.89,2.44],[-3.29,3.42,1.57]]){
   tree(m,[x,0,z],h,rand)
 }
 for(let i=0;i<32;i++){
   const side=i%2===0?1:-1
   const z=rand(3.1,6.54),x=side*rand(1.293,3.531)
   if(i%3===1) puff(m,[x,0,z],rand(.243,.572),rand)
   tuft(m,[x,0,z],rand(.207,.351),rand,choose(['#ee6239',CREAM,GOLD],rand()))
 }
}
