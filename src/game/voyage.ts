import {FIELD} from './field'
import {clearPictures} from '../ui/observations'
import {ISLANDS} from './chart'
import {BOTTLES,nextPort} from './mail'
import {Controls} from './input'
import {Effects} from '../view/effects'
import {Studio} from '../ui/studio'
import {Log,STORAGE_KEY,type Mode,type DayMode,type Save} from './log'
import {Sounds} from './sound'
import type {Rig,SceneView} from '../view/camera'
import {HUD} from '../ui/hud'
import {Dialogs,type Panel} from '../ui/dialogs'

export class Voyage {
 readonly hud:HUD
 readonly controls:Controls
 readonly dialogs:Dialogs
 readonly audio:Sounds
 readonly studio:Studio
 readonly effects:Effects
 clock=0
 private prior=0
 private savedAt=0
 private pause=false
 private lastDraw=0
 private celebrate=false
 private spotting:number|null=null
 private soundReady=false
 private fresh=false
 staticMode=false

 constructor(readonly log:Log,readonly view:SceneView,readonly cam:Rig){
   this.effects=new Effects(view,cam)
   this.hud=new HUD(log,view,cam)
   this.controls=new Controls(log,cam,view,this.action)
   this.dialogs=new Dialogs(log,cam,this.action)
   this.audio=new Sounds(log.data)
   this.studio=new Studio(log,view,cam,()=>this.draw(0),()=>[log.data.reduced?0:this.clock,this.effects.soundAt],()=>{
     this.close()
     this.hud.show(true)
   })
   document.body.classList.toggle('still',log.data.reduced)
   const unlock=()=>{
    if(!this.soundReady){
     this.audio.begin()
     this.soundReady=true
    }
   }
   window.addEventListener('pointerdown',unlock,{once:true})
   window.addEventListener('keydown',unlock,{once:true})
   window.addEventListener('resize',()=>this.resize())
   window.addEventListener('pagehide',()=>{if(!this.fresh)log.save()})
   document.addEventListener('visibilitychange',()=>{
     if(document.hidden){this.prior=0;this.controls.clear();if(!this.fresh)log.save()}
     if(this.soundReady)this.audio.suspend(document.hidden)
   })
   document.addEventListener('click',e=>{
    const target=(e.target as Element).closest<HTMLButtonElement>('[data-do]')
    if(!target||target.disabled||target.closest('[hidden]'))return
    this.action(target.dataset.do!)
   })
 }
 private resize(){
    this.view.resize()
    this.effects.resize()
    if(this.staticMode)this.draw(0)
 }
 private open(panel:Panel){
   this.pause=true
   this.controls.clear()
   this.controls.enabled=false
   this.dialogs.open(panel)
 }
 private close(){
   if(this.dialogs.current)this.dialogs.close()
   this.pause=false
   this.controls.enabled=true
   if(this.celebrate){this.celebrate=false;this.effects.cheer()}
 }
 private start(){
   this.close()
   this.log.data.sailing=true
 }
 private reload(){
    const url=new URL(location.href)
    url.searchParams.delete('mode')
    url.searchParams.delete('static')
    location.replace(url.href)
 }
 action=(cmd:string)=>{
   if(this.cam.photo){void this.studio.action(cmd);return}
   const [key,value]=cmd.split('-'),i=Number(value)
   const {log:l,cam,hud,dialogs:d}=this
   const {boat:b,data:s,letter}=l
   const k=nextPort(s.chapter)
   const info=(msg:string)=>hud.toast(msg)
   switch(key){
     case 'escape':case 'close':
        if(d.current==='archive'||d.current==='field')this.open('journal')
        else if(d.current)this.close()
        else if(b.target)this.action('stop')
        else this.open('options')
        break
     case 'photo':
       this.close()
       this.pause=true
       this.controls.clear()
       this.controls.enabled=false
       hud.show(false)
       this.studio.enter()
       break
     case 'go':{
        if(l.done){this.open('journal');break}
        if(b.docked?.id===k.id)this.action('deliver')
        else this.action('port-'+k.id)
        break
     }
     case 'port':{
       const port=ISLANDS[i]
       if(!port)return
       if(b.docked?.id===i){
         if(letter?.island===i)this.action('deliver')
         else this.open('visit')
         return
       }
       if(b.sail(port.berth,i)){
         this.start()
         if(!this.log.data.reduced&&i!==0)info(port.name+' 부두로 출발합니다')
       }else this.action('noPath')
       break
     }
     case 'bottle':
       if(l.nearbyBottle===i)this.action('collect')
       else if(BOTTLES[i]&&b.sail(BOTTLES[i],null,'유리병 편지')){this.start();info('유리병을 향해 갑니다')}
       else this.action('noPath')
       break
     case 'collect':
        if(l.nearbyBottle!==-1){
           d.bottle=l.nearbyBottle
           b.cancel();b.speed=0
           if(l.takeBottle(d.bottle))this.open('collect')
        }
        break
     case 'read':
       if(s.found.includes(i)){d.bottle=i;this.open('collect')}
       break
     case 'sail':this.start();break
     case 'stop':
       b.cancel();b.speed=0;this.close();info('배를 멈췄습니다')
       break
     case 'noPath':this.close();info('조금 더 넓은 바다를 눌러 주세요');break
     case 'rim':info('물길이 여기서 끝나요. 지도로 돌아갈 길을 찾아보세요.');break
     case 'interact':
       if(l.nearbyBottle!==-1)this.action('collect')
       else if(b.docked){
         if(b.docked.id===letter?.island)this.action('deliver')
         else this.open('visit')
       }else if(b.target)this.action('stop')
       else this.action('go')
       break
     case 'deliver':
       if(!l.done&&b.docked?.id===k.id){
        b.cancel();b.speed=0;b.turn=0;this.open('welcome')
       }else if(!l.done)this.action('go')
       break
     case 'confirm':
       if(d.current==='welcome'&&l.deliver(i)){
          this.celebrate=true
          if(l.done){s.time='night';l.save()}
          this.open('delivered')
       }
       break
     case 'letter':
       if(!l.done)this.open('letter')
       else this.open('journal')
       break
     case 'field':
       if(FIELD[i]){d.specimen=i;this.open('field')}
       break
     case 'spot':{
       const field=FIELD[i]
       if(!field)return
       if(b.sail(field.anchor,field.land,field.name)){
         this.start();this.spotting=i
         info(field.name+' 관찰지로 출발합니다')
       }else this.action('noPath')
       break
     }
     case 'archive':
       if(i<s.chapter&&i>=0){d.archive=i;this.open('archive')}
       break
     case 'tab':
       if(['stamps','mail','bottles','field'].includes(value)){
        d.tab=value as typeof d.tab
        this.open('journal')
       }
       break
     case 'select':
       if(d.current==='map'&&ISLANDS[i]){d.selection=i;d.refresh()}
       break
     case 'map':case 'options':case 'journal':case 'help':case 'visit':case 'about':case 'ending':case 'restart':
       if(key==='visit'&&!b.docked)break
       if(key==='ending'&&!l.done)break
       this.open(key);break
     case 'time':
       if(!value)this.open('time')
       else {s.time=value as DayMode;l.save();d.refresh()}
       break
     case 'air':
        s.air=value as Save['air'];l.save();d.refresh()
        break
     case 'mode':
       if(value===s.mode)return
       s.mode=value as Mode
       l.save()
       if(l.saved)this.reload()
       else {this.close();info('저장소를 사용할 수 없어 화면을 전환할 수 없어요.')}
       break
     case 'sound':case 'music':case 'reduced':
       s[key]=!s[key]
       if(key==='music'&&s.music)s.sound=true
       this.audio.suspend(false)
       hud.showSound()
       document.body.classList.toggle('still',s.reduced)
       if(d.current)d.refresh()
       else if(key==='sound') info(s.sound?'소리를 켰습니다':'소리를 껐습니다')
       l.save()
       break
     case 'horn':
       this.close()
       this.effects.ring()
       this.audio.horn()
       if(l.chorus.call(this.clock,b))info('가까운 물속에서 소리가 들려요…')
       else if(!l.chorus.responding)info('뿌우우 —')
       break
     case 'erase':
       if(d.current==='restart'){
        try{localStorage.removeItem(STORAGE_KEY)}catch{}
        clearPictures()
        this.fresh=true
        this.reload()
       }
       break
     case 'zoomIn':cam.magnify(1.23);break
     case 'zoomOut':cam.magnify(1/1.23);break
     case 'resetCam':cam.reset();break
   }
 }
 private draw(dt:number){
   const {cam,log}=this
   cam.update(log,dt,innerWidth,innerHeight)
   this.view.draw(log,cam,log.data.reduced?0:this.clock)
   this.effects.update(log,log.data.reduced?0:this.clock)
   if(cam.photo&&!this.studio.editing)this.studio.find()
   this.hud.update(this.clock)
 }
 frame=(ms:number)=>{
   const dt=this.prior?Math.min(.143,Math.max(0,(ms-this.prior)/1000)):1/60
   this.prior=ms
   const {log:l}=this
   if(!document.hidden){
     const b=l.boat
     if(!this.pause){
       const input=this.controls.read()
       if(input.thrust||input.turn||input.brake)l.data.sailing=true
       if(l.data.sailing)l.data.seconds+=dt
       b.update(dt,input)
       if(!b.arrived&&this.spotting!==null&&b.target!==FIELD[this.spotting].anchor&&(!b.target||Math.hypot(b.target.x-FIELD[this.spotting].anchor.x,b.target.z-FIELD[this.spotting].anchor.z)>.5))this.spotting=null
       if(b.arrived){
          if(this.spotting!==null){
             this.hud.toast(FIELD[this.spotting].name+' 관찰지에 도착했어요. 카메라를 열어 보세요.')
             this.spotting=null
          }
          else if(l.nearbyBottle!==-1)this.action('collect')
          else if(b.docked)this.hud.toast(b.docked.name+' 부두에 도착했습니다')
          l.save()
       }
       if(this.clock-this.savedAt>3&&l.data.sailing){this.savedAt=this.clock;l.save()}
     }
     this.clock+=dt
     if(l.chorus.listen(this.clock,b)){
       this.audio.answer()
       if(!this.pause)this.hud.toast('고래가 노래로 답했어요')
     }
     // A modal obscures the sea and pauses navigation. Keep a live preview of weather
     // changes, but avoid spending a frame on every screen refresh behind the paper.
     const idle=this.dialogs.current!==null&&ms-this.lastDraw<125
     if(!this.studio.editing&&!idle){
       this.draw(dt)
       this.lastDraw=ms
     }
     this.audio.update(dt,Math.abs(b.speed),this.pause)
   }
   if(!this.staticMode)requestAnimationFrame(this.frame)
 }
}
