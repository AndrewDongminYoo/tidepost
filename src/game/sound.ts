import {asset} from '../assets/public'
import {type Save} from './log'
import {clamp} from './math'

function sound(source:string,volume:number,loop=false){
 const clip=new Audio(asset('audio/'+source+'.mp3'))
 clip.preload='none'
 clip.volume=volume
 clip.loop=loop
 return clip
}
export class Sounds{
 private whistle=sound('horn',.57)
 private whale=sound('whale',.81)
 private harbor=sound('harbor',.36,true)
 private bay=sound('bay',.35,true)
 private music=sound('islets',.33)
 private playing=false
 private rest=0
 private active=false
 private fade=0
 private ambience:HTMLAudioElement[]=[this.bay,this.harbor]
 private hidden=false
 constructor(private data:Save){
   this.music.addEventListener('ended',()=>{this.rest=32;this.playing=false})
 }
 private play(clip:HTMLAudioElement){
    clip.play().catch(()=>{})
 }
 horn(){
   if(this.data.sound&&this.active){
    if(!this.whistle.paused&&this.whistle.currentTime<1.82)return
    this.whistle.currentTime=0
    this.play(this.whistle)
   }
 }
 answer(){
   if(this.data.sound&&this.active&&this.whale.paused){
     this.whale.currentTime=0
     this.play(this.whale)
   }
 }
 begin(){
   if(!this.data.sound||this.hidden)return
   if(!this.active){
     this.active=true
     for(const clip of this.ambience)this.play(clip)
   }
   if(this.data.music&&!this.playing&&this.rest<=0){
      this.playing=true
      this.music.play().catch(()=>{this.playing=false})
   }
 }
 update(dt:number,speed:number,quiet:boolean,waves:number){
   if(!this.active)return
   this.fade=clamp(this.fade+(quiet?-.64:1.43)*dt,.51,1)
   this.bay.volume=.173+.242*clamp(speed/8)+.253*waves
   this.harbor.volume=.262+.158*waves
   this.music.volume=(this.whale.paused?.368:.168)*this.fade
   if(this.rest>0){this.rest-=dt;if(this.rest<=0)this.begin()}
 }
 suspend(hidden:boolean){
   this.hidden=hidden
   if(hidden||!this.data.sound){
    for(const clip of this.ambience)clip.pause()
    this.music.pause()
    this.whistle.pause()
    this.whale.pause()
    this.active=this.playing=false
   }else{
    if(!this.data.music){this.music.pause();this.playing=false}
    this.begin()
   }
 }
}
