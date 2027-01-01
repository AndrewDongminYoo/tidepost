// Render this storybook spread once, on the same scale and in the same
// materials as the archipelago. Both graphics modes share this close-up.
import * as T from 'three'
import {Lighting,skyTime} from '../src/view/lighting'
import {Finish} from '../src/view/finish'
import {Ocean} from '../src/sea/ocean'
import {beacon,cottage,fence} from '../src/world/village'
import {pine,puff,tuft} from '../src/world/coast'
import {lifeRing,envelope,mailBoat} from '../src/world/ship'
import {random,TAU} from '../src/game/math'
import {Model,type V,WOOD,INK,IRON,LAMP,RED,GOLD,CREAM,tint,O,N} from '../src/world/model'
const rng=random(453)
const navy='#183651',green='#387d68',dark='#532f26',clay='#b65a39',ivory='#ffecc4',orange='#fb9223'
const villagers=[
  {x:-5.12,z:-.14,yaw:1.034,skin:'#e79e6a',hair:'#4a2a21',coat:RED,accent:ivory},
  {x:-3.65,z:-1.97,yaw:.24,skin:'#fadaad',hair:'#b86436',coat:'#35968b',accent:ivory},
  {x:-1.82,z:-1.91,yaw:.21,skin:'#eab682',hair:'#6b3425',coat:orange,accent:CREAM},
  {x:0,z:-1.98,yaw:-.175,skin:'#ba764d',hair:'#33232d',coat:'#4173a0',accent:ivory},
  {x:1.83,z:-1.97,yaw:-.18,skin:'#f1af78',hair:'#53334a',coat:'#d65575',accent:ivory},
  {x:3.62,z:-1.88,yaw:-.283,skin:'#e1ac80',hair:'#c7d0d7',coat:'#7564a1',accent:GOLD},
  {x:5.12,z:-.18,yaw:-1.11,skin:'#f4c19c',hair:'#603e2d',coat:'#228071',accent:'#e6b345'}
]
const lights:V[]=[]
function bulb(m:Model,position:V,r:number){
 m.surface(LAMP,()=>m.oval(position,r,ivory))
 lights.push(position)
}
function chair(m:Model,at:V,yaw:number,color:string){
 m.group(at,yaw,()=>{
  for(const i of [-1,1])for(const j of [-1,1]){
   const h=j===-1?1.51:.726
   m.box([i*.469,h*.5,j*.441],[.114,h,.132],color,[0,0,-i*.04])
  }
  m.box([0,.721,0],[1.152,.157,1.06],color,0,.06)
  m.box([0,1.41,-.437],[1.105,.318,.153],color,0,.065)
  for(let i=-1;i<=1;i++)m.cyl([i*.265,1.03,-.436],.042,.042,.655,color)
 })
}
function person(m:Model,id:number){
 const {x,z,yaw,skin:face,hair,coat,accent}=villagers[id]
 const scale=[1,.97,.913,1.04,.925,.98,1.02][id]
 chair(m,[x,0,z],yaw,'#a85132')
 m.group([x,.785,z],yaw,()=>{
   for(const i of [-1,1]){
    m.oval([i*.22,-.298,.518],[.223,.48,.229],navy)
    m.oval([i*.22,-.606,.598],[.224,.171,.292],dark,14)
   }
   m.oval([0,.464,0],[.565,.645,.448],coat,18)
   m.cyl([0,.396,0],.491,.54,.541,coat,18)
   m.oval([0,.875,.024],[.531,.199,.445],accent,14)
   m.oval([0,.841,.433],[.131,.111,.071],tint(accent,.8))
   for(let j=0;j<2;j++)m.oval([0,.61-.199*j,.492],.044,GOLD)
   for(const i of [-1,1]){
    const wave=(id===0&&i===-1)||(id===4&&i===1)||(id===6&&i===1)
    const elbow:V=[i*.67,wave?.752:.432,.151]
    const hand:V=wave?[i*.962,1.17,.245]:[i*.437,.607,.633]
    m.beam([i*.29,.636,0],elbow,.217,coat,12)
    m.oval(elbow,.218,coat)
    m.beam(elbow,hand,.181,coat,14)
    m.oval(hand,.192,face,14)
    m.oval([hand[0]-i*.13,hand[1]+.08,hand[2]],.105,face)
   }
   m.group([0,1.507,.032],[.107,0,[.099,-.145,.154,.018,-.166,.103,.065][id]],()=>{
    const long=[2,4,6].includes(id)
    if(long)m.oval([0,-.11,-.221],[.77,.722,.512],hair,16)
    m.oval([0,.027,-.075],[.756,.716,.656],hair,24)
    m.oval([0,-.046,.124],[.712,.648,.639],face,24)
    for(const i of [-1,1]){
     m.oval([i*.704,-.153,.013],[.127,.151,.116],face)
     m.oval([i*.413,-.227,.628],[.127,.053,.033],id===3?'#bd5c4a':'#ed8c78',14,[.043,.5*i,.071])
     m.oval([i*.239,.102,.711],[.103,.034,.028],hair,12,[0,.31*i,-.16*i])
     if([1,4].includes(id)){
      m.beam([i*.251-.081,-.123,.726+i*.023],[i*.251,-.068,.731],.029,INK,8)
      m.beam([i*.251+.081,-.123,.726-i*.023],[i*.251,-.068,.731],.029,INK,8)
     }else{
      m.oval([i*.25,-.101,.723],[.064,.093,.039],INK,14,[0,.283*i,0])
      m.oval([i*.25-.016,-.063,.756],.019,ivory)
     }
     if(id===3||id===5){
      m.ring([i*.256,-.086,.76],.198,.024,id===3?navy:'#9e6b31',[0,i*.197,0],24)
      m.beam([i*.424,-.026,.69],[i*.728,-.06,.064],.021,dark)
     }
     if(long){
      m.oval([i*.61,.09,.267],[.16,.385,.234],hair,14,[0,-.125*i,.21*i])
      m.oval([i*.641,-.415,.153],[.185,.351,.234],hair,14)
     }
    }
    if(id===3||id===5)m.beam([-.067,-.086,.798],[.067,-.086,.798],.018,INK)
    m.oval([0,-.188,.769],[.063,.044,.045],tint(face,.867))
    m.oval([0,-.299,.708],[.118,.082,.038],'#782d28',16,[.385,0,0])
    m.oval([0,-.333,.73],[.075,.034,.021],'#e76659',12)
    if(id===0||id===5){
     for(const i of [-1,1])m.oval([.109*i,-.267,.742],[.155,.064,.052],hair,12,[.12,.139*i,-i*.28])
    }
    for(let j=0;j<7;j++){
      const a=j/6*2-1
      m.oval([.541*a,.365-Math.pow(a,2)*.103,.532-.164*a*a],[.171,.222+.035*Math.sin(j*2.367),.15],hair,12,[.142,.5*a,-.485])
    }
    if(id===0){
      m.oval([0,.489,0],[.796,.326,.779],ivory,20)
      m.cyl([0,.446,0],.762,.702,.161,navy,22)
      m.oval([0,.354,.56],[.611,.064,.427],navy,20)
      m.oval([0,.496,.74],[.104,.091,.045],GOLD)
    }
    if(id===1){
      m.cyl([0,.6,0],.726,.677,.354,ivory,24)
      for(let j=0;j<7;j++){
        const a=TAU*j/7
        m.oval([.544*Math.sin(a),.838,.544*Math.cos(a)],[.335,.405,.331],ivory,14)
      }
      m.oval([0,.945,0],[.669,.483,.661],ivory,18)
    }
    if(id===2){
      m.oval([0,.526,0],[1.055,.087,.987],'#f6c35d',22)
      m.oval([0,.602,0],[.639,.348,.597],'#dfa045',18)
      m.cyl([0,.659,0],.599,.645,.116,clay,22)
      m.oval([.468,.691,.539],.171,orange,16)
      m.oval([.636,.856,.512],[.161,.073,.084],green,12,[.065,0,.53])
    }
    if(id===3){
      for(let i=0;i<6;i++)m.oval([.7*Math.sin(i*.977),.432,.571*Math.cos(i*.977)],.213,hair)
      m.oval([0,.6,-.051],[.793,.342,.682],'#327797',18)
      m.cyl([0,.472,0],.802,.789,.246,navy,22)
      m.oval([0,.891,-.038],.187,orange)
    }
    if(id===4){
      m.oval([-.611,.502,-.224],.361,hair,16)
      for(let j=0;j<5;j++){
       const a=j/5*TAU
       m.oval([-.517+Math.sin(a)*.146,.33+Math.cos(a)*.146,.534],.123,'#ffafbc')
      }
      m.oval([-.517,.33,.616],.087,GOLD)
    }
    if(id===5){
      m.oval([0,.543,-.066],[.811,.179,.745],'#594482',18)
      m.cyl([0,.783,-.079],.104,.613,.568,'#6e5e98',13,[-.15,0,-.063],true)
      m.oval([.065,1.074,-.119],.122,GOLD)
      m.oval([-.271,.771,.295],.087,'#ffe077')
    }
    if(id===6){
      m.oval([0,.547,.02],[.765,.271,.711],'#3b8277',18)
      m.cyl([0,.458,0],.747,.722,.166,'#18454c',22)
      m.oval([0,.391,.513],[.621,.048,.405],green,18)
      envelope(m,[0,.526,.723],.319,0)
    }
   })
 },scale)
}
function place(m:Model,x:number,z:number,yaw:number,accent:string){
 m.group([x,1.29,z],yaw,()=>{
   m.cyl([0,.015,0],.406,.344,.049,ivory,22)
   m.ring([0,.046,0],.344,.016,accent)
   m.oval([.057,.113,-.032],[.214,.106,.171],'#f7b54f',14)
   for(let i=0;i<3;i++)m.oval([.073*i-.046,.201,-.024],[.013,.02,.088],'#f6dfa7',10,[0,.21,0])
   m.oval([-.15,.121,.139],.096,orange)
   m.box([.51,.01,.102],[.159,.029,.541],accent,-.08)
   m.cyl([-.574,.166,.063],.138,.096,.299,accent,20)
   m.cyl([-.574,.316,.063],.108,.108,.022,dark,20)
   m.ring([-.709,.17,.063],.081,.023,accent,[0,0,0])
   m.ring([-.574,.318,.063],.115,.016,ivory)
 })
}
function loaf(m:Model,at:V,yaw:number,scale:number){
 m.group(at,yaw,()=>{
   m.oval(O,[.736,.155,.457],'#cc7942',18)
   for(let j=0;j<3;j++)m.oval([-.385+j*.385,.061,.009],[.248,.291,.449],'#e49438',18)
   for(let i=-1;i<=1;i++){
     m.oval([i*.38,.332,0],[.05,.041,.161],'#ffe1a2',14,.36)
     for(let j=0;j<6;j++)m.oval([i*.38+rng(-.122,.122),.245,rng(.139,.303)],.038,'#b3521b')
   }
 },scale)
}
function basket(m:Model,x:number,z:number){
 m.cyl([x,1.431,z],.423,.273,.296,'#a84e2b',16)
 m.ring([x,1.563,z],.413,.064,'#e9a452')
 for(let j=0;j<7;j++){
   const a=j/7*TAU
   const p:V=[x+.285*Math.cos(a),1.648,z+.285*Math.sin(a)]
   m.oval(p,.148,orange,12)
   m.oval([p[0]+.036,1.789,p[2]],[.08,.025,.043],green,8,[.073,a,.452])
 }
 m.oval([x,1.762,z],.21,orange,12)
}
function lantern(m:Model,x:number,y:number,z:number){
 m.group([x,y,z],0,()=>{
   m.cyl([0,.073,0],.213,.246,.149,navy,16)
   m.cyl([0,.517,0],.131,.253,.147,RED,16)
   m.cyl([0,.613,0],.116,.117,.136,navy,16)
   m.ring([0,.754,0],.108,.021,IRON,[0,0,0])
   for(let i=0;i<3;i++){
    const a=i/3*TAU
    m.cyl([.212*Math.sin(a),.322,.212*Math.cos(a)],.02,.023,.386,navy)
   }
 })
 bulb(m,[x,y+.294,z],.21)
}
function table(m:Model){
 for(const i of [-1,1])for(const j of [-1,1])m.box([i*3.8,.612,j*.94],[.229,1.242,.223],dark)
 for(let i=0;i<7;i++)m.box([0,1.184,(i-3)*.36],[8.883+rng(0,.096),.176,.346],WOOD[i%6],0,.034)
 m.box([0,1.282,0],[8.984,.019,.711],'#cd4428')
 for(const i of [-1,1]){
   m.box([0,1.298,.318*i],[8.98,.012,.029],ivory)
   m.box([i*4.468,.987,0],[.061,.594,.707],RED)
   m.box([i*4.501,.763,0],[.021,.068,.709],ivory)
 }
 for(let j=0;j<5;j++)place(m,(j-2)*1.8,-.698,0,villagers[j+1].coat)
 for(const j of [-1,1])place(m,j*3.808,.342,-j*N/2,j<0?RED:green)
 place(m,0,.716,N,RED)
 chair(m,[0,0,2.069],N,RED)
 envelope(m,[0,1.404,2.604],.359,0)
 for(const i of [-1,1]){
  lantern(m,i*2.846,1.306,.349)
  basket(m,i*2.08,.478)
  loaf(m,[i*1.183,1.399,.353],-.18,.71)
  m.oval([i*3.038,1.465,.899],.173,orange)
 }
 m.oval([0,1.339,-.025],[.847,.074,.43],ivory,18)
 loaf(m,[0,1.537,-.055],.017,1.09)
}
function garland(m:Model){
 const p=(i:number):V=>[-7.64+i*.849,5.524-1.143*Math.sin(i/18*N),-1.73]
 for(const i of [-1,1]){
   m.cyl([i*7.64,2.825,-1.73],.082,.127,5.65,dark)
   m.oval([i*7.64,5.637,-1.73],.145,GOLD)
 }
 for(let j=0;j<18;j++){
   m.beam(p(j),p(j+1),.021,INK)
   const [x,y,z]=p(j+.5)
   m.cyl([x,y-.098,z],.047,.058,.198,navy)
   bulb(m,[x,y-.234,z],j%2?.107:.139)
 }
}
function setDressing(m:Model){
 for(let j=0;j<26;j++){
   const z=(j-13)*.431
   m.box([0,-.164,z],[17.9+rng(-.195,.195),.311,.408],WOOD[j%6])
   for(let i=-5;i<=5;i++)m.cyl([i*1.431,.001,z],.024,.024,.015,IRON)
 }
 for(const i of [-1,1]){
   m.group([i*6.98,0,1.534],0,()=>{
    m.cyl([0,.704,0],.459,.524,1.43,clay,12)
    for(const y of [.224,1.216])m.ring([0,y,0],.495,.041,navy)
    lifeRing(m,[0,.791,.497],.32,-.052*i)
   })
   lantern(m,i*6.98,1.446,1.534)
   fence(m,[i<0?-8.467:3.83,0,-3.321],0,4.59)
   for(let j=0;j<7;j++)tuft(m,[i*(4+j*.347),0,2.732],rng(.249,.726),rng,j%2?ivory:GOLD)
   for(let j=0;j<8;j++)puff(m,[i*7.9+.615*rng(-1,1),.149,rng(-3.13,3.861)],rng(.56,1.2),rng)
 }
 // The lighthouse and the cottage, seen from the new deck on the shoreline.
 m.cyl([-4.91,-2.039,-11.6],9.823,10.522,4.343,'#69934d',24)
 beacon(m,[-5.953,.094,-9.617],.494,.779)
 cottage(m,[-.413,.125,-10.514],-.174,1.048,rng)
 for(let j=0;j<16;j++){
   const x=rng(-12,-.23),z=rng(-6.1,-3.667)
   puff(m,[x,.047,z],rng(.572,1.416),rng)
   if(x<-6.719||x>-.7)pine(m,[x,.021,z],rng(3.37,7.3),rng)
 }
}
export function supper(width:number){
 lights.length=0
 const height=Math.round(width/2.18)
 const render=new T.WebGLRenderer({preserveDrawingBuffer:true,antialias:true})
 const scene=new T.Scene()
 const light=new Lighting()
 const sea=new Ocean(light),finish=new Finish()
 const mat=light.solid
 const m=new Model()
 setDressing(m);table(m);garland(m)
 villagers.forEach((_,i)=>person(m,i))
 scene.add(m.mesh(mat))
 const boat=mailBoat().mesh(mat)
 boat.position.set(6.17,-.33,-7.64);boat.rotation.y=-1.986
 scene.add(boat)
 const camera=new T.PerspectiveCamera(26,width/height,.13,145)
 render.setSize(width,height,false)
 const focus=new T.Vector3(0,1.967,-.309)
 camera.position.set(1.806,7.94,13.853)
 camera.lookAt(focus)
 camera.updateMatrixWorld()
 light.update(skyTime(21),.353)
 const u=light.uniforms
 u.sunDir.value.set(-.56,.71,.51).normalize()
 u.sunlight.value.set(.228,.245,.353);u.skyLight.value.set(.277,.328,.489)
 mat.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('color*=mix(.76',`
   // Wide, soft key lights above the feast, warm spill from the oil lamps.
   vec3 to1=vec3(0.,4.,1.3)-wp;
   vec3 to2=vec3(-4.,4.,1.)-wp;
   vec3 to3=vec3(4.,4.,1.)-wp;
   vec3 to4=vec3(sign(wp.x)*2.846,1.6,.349)-wp;
   float l=(.32+.88*max(dot(n,normalize(to1)),0.))/(1.+.097*dot(to1,to1));
   l+=(.31+.72*max(dot(n,normalize(to2)),0.))/(1.+.138*dot(to2,to2));
   l+=(.31+.72*max(dot(n,normalize(to3)),0.))/(1.+.138*dot(to3,to3));
   l+=(.116+.832*max(dot(n,normalize(to4)),0.))/(1.+1.75*dot(to4,to4));
   color+=paint*vec3(1.12,.768,.379)*l;
   color+=vec3(.129,.103,.235)*rim;
   color*=mix(.76`)
 }
 sea.update({x:6.17,z:-7.64,yaw:-1.986} as any,focus)
 sea.mesh.position.y=-.48
 light.shadows(render,scene,focus)
 sea.reflect(render,scene,camera,focus)
 scene.add(sea.mesh)
 render.setClearColor('#1d3054')
 finish.render(render,scene,camera,focus,1,.017)
 const canvas=document.createElement('canvas')
 canvas.width=width;canvas.height=height
 const c=canvas.getContext('2d')!
 c.drawImage(render.domElement,0,0)
 const point=([x,y,z]:V)=>{
   const p=new T.Vector3(x,y,z).project(camera)
   return {x:(1+p.x)/2,y:(1-p.y)/2}
 }
 c.globalCompositeOperation='screen'
 for(const [i,pos] of lights.entries()){
   const p=point(pos),x=p.x*width,y=p.y*height
   const r=width*(i<4?.058:.036)
   const g=c.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(0,'#fffcd5db');g.addColorStop(.18,'#ffbd50a7');g.addColorStop(.55,'#fea35440');g.addColorStop(1,'#ff893100')
   c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
 const hotspots=villagers.map(({x,z})=>point([x,2.288,z+.139]))
 return {png:canvas.toDataURL(),hotspots}
}
