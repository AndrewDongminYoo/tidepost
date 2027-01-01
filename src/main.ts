import {Log} from './game/log'
import {Lightweight} from './view/lightweight'
import {Rig,type SceneView} from './view/camera'

async function start(){
const log=new Log()
const root=document.querySelector<HTMLCanvasElement>('#sea')!
const q=new URLSearchParams(location.search)
const gl=document.createElement('canvas').getContext('webgl2')
const dbg=gl?.getExtension('WEBGL_debug_renderer_info')
const soft=!gl||dbg&&/swiftshader|llvmpipe|software|softpipe/i.test(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL))
const mode=q.get('mode')??log.data.mode
const light=!gl||mode==='light'||mode==='auto'&&!!soft
const cam=new Rig(light)
let world:SceneView
if(light){
 const lite=new Lightweight(root)
 await lite.load()
 world=lite
}else{
 const {World}=await import('./view/world')
 world=new World(root)
}
window.addEventListener('resize',()=>world.resize())
const boat=log.boat
const keys=new Set<string>()
window.addEventListener('keydown',e=>keys.add(e.code))
window.addEventListener('keyup',e=>keys.delete(e.code))
const held=(k:string)=>Number(keys.has(k))
let down=false
root.addEventListener('click',e=>{
 const p=world.pick({x:e.clientX,y:e.clientY})
 if(p) {boat.sail(p);log.data.sailing=true}
})
let secs=0,last=0
function frame(ms:number){
 const dt=Math.min(.125,(ms-last)/1000)
 last=ms
 secs+=dt
 const input={thrust:held('KeyW')-held('KeyS'),turn:held('KeyA')-held('KeyD'),brake:keys.has('Space')}
 if(input.thrust||input.turn)log.data.sailing=true
 boat.update(dt,input)
 if(log.data.sailing)log.data.seconds+=dt
 cam.update(log,dt,innerWidth,innerHeight)
 world.draw(log,cam,secs)
 if(!q.has('static')) requestAnimationFrame(frame)
}
frame(1000)
Object.assign(window,{world,log,boat,cam,frame})
}
start()
