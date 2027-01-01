import { Model, type V, type Paint, CREAM, GOLD, INK, IRON, RED, LIGHT, LAMP, ROPE, WINDOW, FLAG, N, WOOD, tint, O } from './model'

export function lifeRing(m:Model,at:V,r:number,yaw:number){
 m.group(at,yaw,()=>{
    m.ring(O,r,r*.28,RED,O,24)
    for(let i=0;i<4;i++){
      const a=(i+.5)*N/2
      m.cyl([-r*Math.sin(a),r*Math.cos(a),0],r*.29,r*.29,r*.49,CREAM,10,[0,0,a-N/2])
    }
 })
}
export function envelope(m:Model,at:V,width:number,yaw:number,face=CREAM,lines=RED){
 m.group(at,yaw,()=>{
   m.box(O,[1,.64,.04],face,0,.016)
   for(const s of [-1,1]){
     m.beam([s*.49,.285,.022],[0,-.085,.022],.031,lines)
     m.beam([s*.465,-.28,.022],[s*.14,.012,.022],.022,lines)
   }
 },width)
}
export function parcel(m:Model,at:V,yaw=0,scale=1,col='#d8954a'){
 m.group(at,yaw,()=>{
   m.box(O,[.7,.54,.53],col)
   m.box([0,0,0],[.063,.556,.543],ROPE)
   m.box([0,0,0],[.708,.548,.056],ROPE)
   m.box([-.18,.08,.269],[.21,.14,.012],CREAM)
   m.box([-.18,.08,.278],[.125,.026,.008],RED)
 },scale)
}
export function pennant(m:Model,at:V,length:number,height:number,col:Paint,yaw=0){
 m.group(at,yaw,()=>{
  const segs=7
  function p(i:number,side:number):V{return [length*i/segs,side*height*(1-.58*i/segs)-.09*Math.sin(i*N/segs),Math.sin(i*1.38)*.1*i/segs]}
  m.surface(FLAG,()=>{
   for(let i=0;i<segs;i++)m.face([p(i,0),p(i+1,0),p(i+1,1),p(i,1)],i===1?CREAM:col)
  })
 })
}
export function mailBoat(body=RED,roof='#ffb32c',flag=true){
 const m=new Model()
 // A bellied displacement hull. The extra lift at the bow keeps the sheer visible.
 const outline=[
   [0,2.84],[.52,2.47],[.91,1.94],[1.14,1.25],[1.21,.51],[1.22,-1.36],
   [1.11,-2.07],[.86,-2.4],[.47,-2.47],[0,-2.48]
 ]
 const half=[...outline,...outline.slice(1,-1).reverse().map(([x,z])=>[-x,z])]
 function contour(y:number,r:number,rz:number):V[]{
   return half.map(([x,z])=>[x*r, y+Math.max(0,z-1)**2*.036,z*rz])
 }
 let prev=contour(-.58,.57,.79)
 function strake(y:number,r:number,rz:number,color:string){
   const row=contour(y,r,rz)
   row.forEach((v,i)=>{
     const j=(i+1)%row.length
     m.face([prev[i],prev[j],row[j],v],color,[.88,.88,1,1])
   })
   prev=row
 }
 strake(.11,.926,.938,'#172f3a')
 strake(.25,.951,.954,INK)
 strake(.31,.961,.965,CREAM)
 strake(.79,.998,.996,body)
 strake(.875,1,1,CREAM)
 strake(.90,1.035,1.018,INK)
 strake(1.018,1.035,1.018,INK)
 strake(1.054,.934,.975,'#f6cc82')
 strake(.95,.929,.967,'#885133')
 m.face(prev,'#c9854c')
 for(let i=-4;i<=4;i++){
   const d=Math.abs(i/4)
   const a=-2.32+d**3*.42, b=2.62-d**1.2*1.15
   m.box([i*.215,1.019,(a+b)/2],[.202,.028,b-a],WOOD[(i+6)%6])
 }
 // Low golden handrails, forward cleats and fenders.
 for(const s of [-1,1]){
  let last:V|undefined
  for(const i of [5,4,3,2,1,0]){
   const [x,z]=outline[i], y=1.36+Math.max(0,z-1)**2*.038
   const here:V=[s*x*.965,y,z*.965]
   m.beam([here[0],1.035,here[2]],here,.027,CREAM)
   if(last) m.beam(last,here,.034,CREAM)
   last=here
  }
  for(const z of [-1.48,1.04]){
    m.beam([s*1.20,1.10,z],[s*1.263,.73,z],.034,ROPE)
    m.ring([s*1.26,.62,z],.202,.094,'#26343b',[0,N/2,0],16)
    m.ring([s*1.27,.62,z],.126,.017,'#718388',[0,N/2,0],16)
  }
  for(let j=0;j<3;j++) m.oval([s*(1.23-.036*j),.56,.18-j*.30],[.024,.06,.06],CREAM,8)
 }
 // Enamel cabin, framed doors, pilothouse and roof.
 m.box([0,1.47,.16],[1.85,.96,2.15],CREAM,0,.09)
 m.box([0,1.24,.16],[1.90,.18,2.18],body)
 m.box([0,1.89,.16],[1.99,.092,2.24],'#bd703a',0,.04)
 m.box([0,2.23,.16],[1.81,.72,2.03],INK,0,.085)
 for(const s of [-1,1]){
   for(let i=-1;i<=1;i++){
     m.box([s*.91,2.24,.16+i*.61],[.024,.52,.516],WINDOW,0,.01)
     m.box([s*.93,2.25,.16+i*.61-.302],[.076,.74,.069],CREAM)
     m.box([s*.926,2.42,.16+i*.61],[.013,.024,.497],'#7bafb3')
     m.box([i*.535,2.24,.16+s*1.024],[.44,.52,.025],WINDOW)
     m.box([i*.535,2.395,.16+s*1.04],[.44,.032,.012],'#97c0bd')
   }
   for(const x of [-.81,-.27,.27,.81])m.box([x,2.23,.16+s*1.023],[.074,.74,.08],CREAM)
   lifeRing(m,[s*.973,1.59,-.39],.28,s*N/2)
   envelope(m,[s*.956,1.61,.58],.62,s*N/2,body,CREAM)
   m.oval([s*.97,2.65,.92],[.116,.126,.118],s>0?'#208673':RED)
   m.oval([s*.967,2.70,.92],[.082,.058,.082],CREAM)
   m.box([s*.931,2.585,.16],[.102,.076,2.11],CREAM)
 }
 m.box([0,2.65,.15],[2.12,.143,2.36],INK,0,.058)
 m.box([0,2.753,.15],[2.201,.188,2.42],roof,0,.082)
 for(const x of [-.86,-.56,.56,.86])m.box([x,2.843,.17],[.035,.026,2.07],tint(roof,.94))
 m.cyl([-.46,2.96,.73],.185,.195,.25,CREAM,14,[N/2,0,0])
 m.surface(LAMP,()=>m.cyl([-.46,2.96,.868],.139,.139,.024,GOLD,14,[N/2,0,0]))
 // Smokestack, horn, mast and a mail pennant.
 m.cyl([0,2.875,-.47],.355,.425,.12,INK,18)
 m.cyl([0,3.23,-.47],.298,.327,.7,body,18)
 m.cyl([0,3.41,-.47],.31,.315,.12,CREAM,18)
 m.cyl([0,3.62,-.47],.36,.358,.161,INK,18)
 m.cyl([0,3.705,-.47],.259,.261,.02,'#162735',18)
 m.beam([0,2.79,.48],[0,4.49,.48],.043,INK,8)
 m.beam([-.53,3.54,.48],[.53,3.54,.48],.031,CREAM)
 m.cyl([0,4.45,.48],.096,.12,.14,GOLD)
 m.surface(LIGHT,()=>m.oval([0,4.57,.48],.103,CREAM))
 if(flag)pennant(m,[0,3.83,.48],1.39,.56,body,1.25)
 m.cyl([.46,3.03,.71],.177,.052,.341,GOLD,12,[N/2,0,0])
 m.cyl([.46,3.03,.885],.122,.122,.01,'#865434',12,[N/2,0,0])
 m.box([.46,2.92,.61],[.088,.245,.14],INK)
 // Cargo, bow coils and anchor winch.
 for(let i=0;i<4;i++)m.ring([.45,1.068+.052*i,1.64],.217-(i%2)*.037,.036,ROPE)
 m.cyl([-.23,1.19,2.03],.106,.115,.31,IRON)
 m.cyl([-.23,1.355,2.03],.181,.181,.065,INK)
 m.box([0,1.505,-.94],[.6,.895,.06],'#875134')
 m.box([0,1.622,-.985],[.412,.27,.041],WINDOW)
 m.oval([.201,1.422,-.997],.048,GOLD)
 parcel(m,[-.535,1.32,-1.54],N+.02,1.12)
 parcel(m,[.352,1.39,-1.47],N-.10,1.33,'#bc6536')
 parcel(m,[.43,1.96,-1.43],N+.18,.79,'#e9b466')
 m.box([-.27,1.35,-2.067],[.78,.64,.337],body,0,.055)
 envelope(m,[-.27,1.39,-2.248],.48,N)
 for(const s of [-1,1]){
   m.cyl([s*.813,1.145,-2.07],.069,.076,.248,INK)
   m.cyl([s*.813,1.26,-2.07],.11,.111,.052,IRON)
 }
 return m
}
