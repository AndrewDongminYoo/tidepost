import {MILL_RATE} from '../game/wind'
import {type Island} from '../game/chart'
import {TAU,random,type Random} from '../game/math'
import {Model,choose,tint,INK,IRON,CREAM,LAMP,LIGHT,RED,GOLD,ROPE,WOOD,N, type Paint, type V} from './model'
import {tree,pine,puff,rock,tuft} from './coast'
import {cottage,fence,lanternIsland,windowPane} from './village'
import {envelope,parcel,pennant} from './ship'

export interface Mechanism {body:Model;at:V;yaw:number;axis:'x'|'y'|'z';rate:number}
function villageGreen(m:Model,k:Island,rand:Random,flora:'pine'|'orange'|'blossom'|'grove'){
 for(let j=0;j<47;j++){
   const r=rand(.27,.71)
   m.cyl([rand(-.562,.562),.027,rand(0,k.radius*.67)],r,r,.025,'#e9c99a',7,rand())
 }
 for(let i=0;i<19;i++){
   const a=1.02+i/18*4.32, r=k.radius*rand(.566,.713)
   const pos:V=[Math.sin(a)*r,0,Math.cos(a)*r]
   if(flora==='pine'||(flora==='grove'&&i%2===0))pine(m,pos,rand(2.6,5.7),rand)
   else if(flora==='blossom')tree(m,pos,rand(2.95,5.42),rand,choose(['#f19094','#ffbfbe','#fb949f','#ffbac4'],rand()))
   else tree(m,pos,rand(2.86,4.21),rand,undefined,flora==='orange'?'#ff9613':undefined)
 }
 for(let i=0;i<21;i++){
  const a=rand(.25,TAU-.25),r=rand(k.radius*.41,k.radius*.709)
  puff(m,[r*Math.sin(a),0,r*Math.cos(a)],rand(.324,.922),rand)
 }
}
function mill(m:Model,k:Island,rand:Random,motion:Mechanism[]){
 villageGreen(m,k,rand,'grove')
 const at:V=[1.87,0,-1.36]
 const yaw=.375
 m.group(at,yaw,()=>{
   m.cyl([0,2.795,0],1.613,2.446,5.617,CREAM,16,0,true)
   m.cyl([0,.367,0],2.416,2.519,.737,'#ad8161',16)
   m.cyl([0,5.556,0],1.969,1.935,.218,'#664638',16)
   m.cyl([0,6.249,0],.173,2.18,1.263,'#287c88',16,0,true)
   m.cyl([0,6.911,0],.136,.245,.271,IRON)
   m.oval([0,7.113,0],.137,GOLD)
   m.box([0,1.003,2.383],[1.21,2.068,.19],'#70402e')
   m.box([0,.957,2.51],[.945,1.91,.16],'#39868a')
   for(const i of [-1,1]){
    m.beam([i*.436,.163,2.607],[-i*.428,1.824,2.607],.046,CREAM)
   }
   for(let i=0;i<8;i++){
    m.group([0,0,0],i*TAU/8,()=>{
      if(i!==0)windowPane(m,[0,2.881,2.009],0,.576,.886,'#804634')
      m.box([0,5.208,1.72],[.169,.562,.22],'#9f7051')
    })
   }
 })
 const rotor=new Model()
 for(let i=0;i<4;i++){
   rotor.group([0,0,0],[0,0,i*N/2],()=>{
     rotor.box([0,2.339,0],[.15,4.77,.19],'#7c492c')
     rotor.box([-.519,2.981,0],[.89,3.526,.076],'#fff6d7')
     for(let j=0;j<10;j++)rotor.box([-.487,1.16+j*.394,.056],[1.063,.036,.053],'#bb8547')
     rotor.box([-.981,2.941,.041],[.055,3.627,.079],'#a65736')
     rotor.box([-.498,4.394,.053],[.849,.346,.053],RED)
   })
 }
 rotor.cyl([0,0,.012],.392,.419,.581,'#4f4237',16,[N/2,0,0])
 rotor.oval([0,0,.323],.247,GOLD)
 motion.push({body:rotor,at:[at[0]+Math.sin(yaw)*2.437,5.443,at[2]+Math.cos(yaw)*2.437],yaw,axis:'z',rate:MILL_RATE})
 cottage(m,[-3.47,0,1.092],.279,1.147,rand,'#367683')
 fence(m,[-6.394,0,3.129],-.911,3.911)
 fence(m,[-3.992,0,6.287],-.278,2.785)
 fence(m,[1.352,0,6.816],.334,3.67)
 for(let j=0;j<7;j++){
   for(let i=0;i<10;i++){
     const x=1.456+i*.44,z=2.231+j*.591
     m.box([x,.083,z],[.463,.164,.561],choose(['#da922c','#d49831','#d9a337'],rand()))
     for(let n=0;n<4;n++){
       const u=x+rand(-.17,.17),v=z+rand(-.19,.19),h=rand(.52,.876)
       m.beam([u,.156,v],[u+.16,h,v],.028,'#e1a732',4)
       m.ball([u+.186,h,v],[.084,.231,.079],choose(['#ffd755','#fff088','#ffba31'],rand()),0,[0,0,-.36])
     }
   }
 }
 for(let i=0;i<5;i++){
  const x=-2.61+i%3*.938,z=4.211+Math.floor(i/3)*1.133
  m.cyl([x,.552,z],.487,.456,1.137,'#f6b444',12,[N/2,0,0])
  for(const s of [-1,1])m.ring([x,.554,z+s*.347],.473,.031,ROPE,[0,0,0],12)
 }
}

function market(m:Model,k:Island,rand:Random){
 villageGreen(m,k,rand,'orange')
 cottage(m,[1.322,0,-1.954],.404,1.366,rand,'#d65e21','#ffda80','#9b4e26')
 cottage(m,[-3.084,0,-3.782],.06,.86,rand,'#dc7326')
 for(let i=0;i<9;i++){
   const side=i%2===0?1:-1
   tree(m,[side*rand(2.94,5.63),0,rand(.468,5.449)],rand(2.363,3.17),rand,'#629839','#ff920c')
 }
 m.group([-2.54,0,3.017],.31,()=>{
   for(const x of [-1.544,1.544])m.cyl([x,1.249,0],.054,.087,2.5,'#87472a')
   m.box([0,.517,0],[3.349,1.046,1.176],'#b66937')
   for(let j=0;j<6;j++)m.box([0,j*.147+.155,.59],[3.424,.132,.066],WOOD[j])
   for(let i=0;i<9;i++){
     const c=i%2===0?GOLD:CREAM,x=(i-4)*.442
     m.box([x,2.376,0],[.446,.115,2.034],c,[.186,0,0])
     m.box([x,2.044,1.018],[.445,.34,.065],c)
     m.cyl([x,1.884,1.016],.219,.219,.078,c,12,[N/2,0,0])
   }
   for(let i=0;i<35;i++){
     m.oval([rand(-1.53,1.53),rand(1.1,1.276),rand(-.416,.48)],rand(.124,.178),choose(['#ff9121','#ffa71c','#f17711'],rand()),7)
   }
 })
 fence(m,[1.05,0,5.861],.279,4.034)
 fence(m,[-5,0,4.35],-.381,3.221)
 for(let i=0;i<10;i++){
  parcel(m,[1.861+(i%3)*.892,Math.floor(i/6)*.742+.356,3.19+Math.floor(i/3)%2*.727],rand(-.19,.19),1.326)
 }
}

function research(m:Model,k:Island,rand:Random,motion:Mechanism[]){
 villageGreen(m,k,rand,'pine')
 cottage(m,[-1.731,0,-.483],.32,1.503,rand,'#3170a1','#e6f2e0')
 m.group([3.868,0,-1.675],-.65,()=>{
   m.cyl([0,1.876,0],1.902,2.031,3.788,'#428fb5',22)
   m.cyl([0,3.92,0],2.127,2.156,.356,CREAM,22)
   for(let i=0;i<10;i++)m.group([0,0,0],i*TAU/10,()=>windowPane(m,[0,2.73,1.966],0,.46,.689))
   m.cyl([0,4.464,0],.212,.384,1.331,IRON)
   m.ring([0,4.44,0],1.927,.056,GOLD)
   for(let i=0;i<12;i++)m.cyl([Math.sin(i*TAU/12)*1.929,4.211,Math.cos(i*TAU/12)*1.929],.031,.031,.573,IRON)
 })
 const antenna=new Model()
 antenna.group([0,0,0],[1.016,0,0],()=>{
   antenna.cyl([0,0,0],1.76,.413,.947,CREAM,24)
   antenna.ring([0,.49,0],1.773,.064,'#9fc5c8')
   for(let i=0;i<3;i++)antenna.beam([1.49*Math.sin(i*TAU/3),.456,1.49*Math.cos(i*TAU/3)],[0,1.705,0],.044,IRON)
   antenna.oval([0,1.75,0],.197,RED)
 })
 motion.push({body:antenna,at:[3.868,5.71,-1.675],yaw:-.37,axis:'y',rate:.32})
 for(const i of [-1,1])fence(m,[i*1.675,0,7.642],i===1?.55:2.57,4.91)
 // Weathered whale ribs frame the path from the docks.
 for(let i=0;i<5;i++)for(const s of [-1,1]){
   const z=3.425+i*.813
   let prev:V=[s*1.836,0,z]
   for(let j=1;j<=6;j++){
    const a=j*.223
    const next:V=[s*1.836*Math.cos(a),Math.sin(a)*(3.891-i*.29),z-.523*a]
    m.beam(prev,next,.25-j*.029,'#f6e1b3',8)
    prev=next
   }
 }
 for(let i=0;i<12;i++){
   rock(m,[rand(3.1,6.4),.251,rand(2.74,5.52)],[.647,rand(.45,1.172),.976],rand)
 }
}
function school(m:Model,k:Island,rand:Random,motion:Mechanism[]){
 villageGreen(m,k,rand,'blossom')
 for(const i of [-1,1]){
   m.group([i*2.79,0,-1.847],0,()=>{
    m.box([0,1.347,0],[3.616,2.744,3.959],'#ffe4a6')
    m.box([0,2.754,0],[3.872,.163,4.113],'#96462c')
    for(let j=0;j<2;j++)windowPane(m,[-.736+1.472*j,1.376,1.98],0,1.036,1.326,'#956242')
    for(let j=0;j<7;j++)m.box([0,3.39-j*.12,-1.672+j*.61],[3.754,.255,.78],'#ae4b3c',[.166,0,0])
    for(let j=0;j<2;j++)windowPane(m,[1.811*i,1.397,-.737+1.47*j],N*i/2,.829,1.244)
   })
 }
 cottage(m,[0,0,-.519],0,.894,rand,'#c24344','#ffe7b3')
 m.cyl([0,3.624,-.862],.864,.937,1.838,CREAM,4,N/4,true)
 m.cyl([0,5.061,-.861],.048,1.322,1.494,'#ac493e',4,N/4,true)
 m.cyl([0,4.029,-.179],.437,.437,.105,'#674e3f',24,[N/2,0,0])
 m.cyl([0,4.029,-.116],.359,.359,.025,CREAM,24,[N/2,0,0])
 m.beam([0,4.02,-.092],[0,4.347,-.092],.031,INK)
 m.beam([0,4.02,-.09],[.217,4.02,-.09],.035,INK)
 for(const i of [-1,1]){
   tree(m,[i*4.048,0,2.191],rand(4.357,5.11),rand,'#ffabbb')
   fence(m,[i*1.28,0,6.031],i>0?.342:2.845,4.141)
 }
 for(let i=0;i<150;i++){
   m.oval([rand(-4.024,4.71),.051,rand(1.177,5.93)],[.078,.014,.046],choose(['#fff2c9','#ffb7bf','#ff8b93'],rand()),5,rand(0,N))
 }
 m.group([-2.44,0,3.964],.168,()=>{
   for(const s of [-1,1])for(const j of [-1,1])m.beam([s*1.109,0,j*.816],[s*1.11,2.564,0],.072,RED)
   m.beam([-1.274,2.526,0],[1.274,2.526,0],.091,RED)
 })
 const swing=new Model()
 for(let i of [-1,1])swing.beam([i*.642,0,0],[i*.642,-1.841,0],.038,IRON)
 swing.box([0,-1.836,0],[1.403,.108,.521],GOLD)
 motion.push({body:swing,at:[-2.44,2.526,3.964],yaw:.168,axis:'x',rate:1.831})
}

function observatory(m:Model,k:Island,rand:Random,motion:Mechanism[]){
 villageGreen(m,k,rand,'pine')
 m.group([-.69,0,-1.38],.604,()=>{
  m.cyl([0,1.798,0],2.66,2.86,3.65,'#ede0c6',24)
  m.cyl([0,.43,0],2.831,2.949,.897,'#966553',24)
  m.cyl([0,3.51,0],3.214,2.805,.428,'#987558',24)
  m.cyl([0,3.754,0],3.236,3.21,.267,CREAM,24)
  m.ring([0,4.47,0],3.061,.037,GOLD,[N/2,0,0],24)
  for(let i=0;i<12;i++)m.group([0,0,0],N/6*i,()=>{
    if(i!==0)windowPane(m,[0,1.931,2.767],0,.538,1.204,'#665054')
    m.cyl([0,4.186,3.063],.041,.046,.647,IRON)
    m.cyl([.742,4.186,2.959],.026,.029,.644,IRON)
  })
  m.box([0,1.134,2.844],[1.353,2.218,.245],'#6a3941')
  m.box([0,1.119,3.013],[1.14,2.142,.098],'#394568')
  m.oval([0,2.676,2.789],.302,GOLD)
 })
 const dome=new Model()
 dome.oval([0,.217,0],[2.616,2.601,2.616],'#466987',24)
 dome.cyl([0,.236,0],2.681,2.687,.442,'#35435d',24)
 dome.ring([0,.454,0],2.661,.086,GOLD,[N/2,0,0],32)
 for(let i=0;i<8;i++)dome.group([0,0,0],i*TAU/8,()=>{
    let prev:V=[0,.243,2.621]
    for(let j=0;j<10;j++){
      const a=(j+1)*N/20
      const p:V=[0,.243+Math.sin(a)*2.603,Math.cos(a)*2.628]
      dome.beam(prev,p,.048,'#90afb6')
      prev=p
    }
 })
 dome.group([0,.406,0],[.859,0,0],()=>{
   dome.cyl([0,3.433,0],.601,.861,3.131,'#314968',16)
   dome.cyl([0,3.153,0],.831,.864,1.083,'#edd184',16)
   dome.cyl([0,4.781,0],.751,.703,.547,'#b78247',16)
   dome.cyl([0,5.076,0],.591,.592,.08,INK,16)
   dome.oval([0,5.142,0],[.461,.09,.464],'#88c9cf')
 })
 motion.push({body:dome,at:[-.69,3.913,-1.38],yaw:.644,axis:'y',rate:.163})
 cottage(m,[-4.599,0,1.085],.637,.689,rand,'#545583')
 for(let i=0;i<6;i++){
   m.cyl([i%2?1.431:-1.414,.357,3.359+Math.floor(i/2)*1.403],.136,.223,.801,'#796454')
   m.surface(LIGHT,()=>m.oval([i%2?1.431:-1.414,.905,3.359+Math.floor(i/2)*1.403],.193,GOLD))
 }
}

function port(m:Model,k:Island,rand:Random){
 villageGreen(m,k,rand,'grove')
 const color=['#df4a2c','#328787','#cf6623','#30526a','#a5443f','#597f3e']
 for(let side of [-1,1])for(let i=0;i<3;i++){
  const roof=choose(color,rand())
  cottage(m,[side*(5.24+i*.21),0,-4.873+i*4.392],-side*1.138,rand(.827,1.091),rand,roof,choose([CREAM,'#ffd476','#f9de9a'],rand()))
 }
 cottage(m,[0,0,-2.41],0,1.486,rand,RED,'#ffc864')
 m.box([0,3.393,.011],[3.929,.921,.291],RED)
 envelope(m,[0,3.37,.197],1.074,0,RED,CREAM)
 for(let s of [-1,1])for(let j=0;j<3;j++)m.box([s*(1+j*.139),3.536-j*.176,.186],[.593+j*.237,.067,.073],CREAM)
 for(let side of [-1,1]){
   fence(m,[side*1.321,0,8.129],side===1?.442:2.702,4.978)
   for(let j=0;j<4;j++){
     const x=2.469*side,z=2.147+j*1.491
     m.box([x,.883,z],[.848,1.784,.728],j%2===0?RED:'#266671',0,.114)
     m.box([x,1.433,z+.374],[.563,.093,.054],INK)
     envelope(m,[x,1.077,z+.384],.569,0,RED,CREAM)
   }
 }
}
export function bunting(m:Model,from:V,to:V){
 let p=from
 for(let j=1;j<=17;j++){
   const u=j/17
   const x=from[0]+u*(to[0]-from[0]),z=from[2]+u*(to[2]-from[2])
   const y=from[1]+u*(to[1]-from[1])-Math.sin(u*N)*.756
   const q:V=[x,y,z]
   m.beam(p,q,.019,INK,4)
   m.face([p,q,[(x+p[0])*.5,y-.522,z+.065]],[CREAM,GOLD,RED,'#2f9fa5'][j%4])
   p=q
 }
}
export function landmark(m:Model,k:Island,rand:Random){
 const motion:Mechanism[]=[]
 switch(k.id){
  case 0:lanternIsland(m,k,rand);break
  case 1:mill(m,k,rand,motion);break
  case 2:market(m,k,rand);break
  case 3:research(m,k,rand,motion);break
  case 4:school(m,k,rand,motion);break
  case 5:observatory(m,k,rand,motion);break
  case 6:port(m,k,rand);break
 }
 return motion
}
