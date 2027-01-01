import './ui/base.css'
import {Log} from './game/log'
import {Voyage} from './game/voyage'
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
 const app=new Voyage(log,world,cam)
 if(import.meta.env.DEV||q.has('test')){
    app.staticMode=q.has('static')
    Object.assign(window,{app,world,log,boat:log.boat,cam,frame:app.frame})
 }
 app.frame(performance.now())
 document.documentElement.classList.add('loaded')
}
start().catch(err=>{
 console.error(err)
 document.querySelector('#app')!.innerHTML='<div class="fail">바다를 불러오지 못했어요. <a href="?mode=light">경량 모드로 열기</a></div>'
})
