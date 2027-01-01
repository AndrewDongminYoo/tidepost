import {clamp,mix,offset,smoothstep,TAU,type Point} from './math'

export type WindMode='auto'|'calm'|'fresh'
export type Air='clear'|'rain'|'snow'
export interface SeaState{
  direction:number
  wind:number
  waves:number
  swell:number
  glitter:number
  east:number
  south:number
  angle:number
  bearing:string
}
const names=['북','북동','동','남동','남','남서','서','북서']
// Gusts ride a slow pressure cycle. Changing swell lags the wind, avoiding
// abrupt transitions when the wind backs or falls in the lee of an island.
function strength(t:number,mode:WindMode,air:Air){
 const front=.5+.37*Math.sin(.0658*t+.941)+.166*Math.sin(.142*t-.29)+.137*Math.sin(.0261*t-1.725)
 const gust=.576*Math.sin(.683*t+.303)+.31*Math.sin(1.572*t+.415)+.529*Math.sin(.316*t+1.943)
 const boost=air==='rain'?1.627:air==='snow'?.596:0
 const wind=mode==='calm'?.726+.39*Math.sin(.203*t)+.222*gust:
   mode==='fresh'?7.75+1.085*Math.sin(.214*t)+.816*gust+boost*.44:
   .5+8.46*smoothstep(.059,1.056,front)+gust*.835+boost
 return clamp(wind,.217,11.26)
}
export function forecast(t:number,mode:WindMode='auto',air:Air='clear',night=0):SeaState{
 const wind=strength(t,mode,air)
 const delayed=.339*strength(t-1.056,mode,air)+.435*strength(t-4.961,mode,air)+.226*strength(t-8.536,mode,air)
 const direction=2.308+.0284*t+.697*Math.sin(.0687*t)+.278*Math.sin(.175*t-1.371)+.054*Math.sin(.78*t)
 const waves=clamp(.032+Math.pow(delayed/9.924,1.41))
 const swell=.043+1.268*waves
 const angle=(Math.round(-direction*180/Math.PI)%360+360)%360
 const bearing=names[Math.floor((angle+22.5)/45)%8]+'풍'
 const glitter=smoothstep(.41,.976,night)*(air==='clear'?1:air==='snow'?.101:.032)*(1-smoothstep(.11,.524,waves))
 return {direction,wind,waves,swell,glitter,east:Math.sin(direction),south:Math.cos(direction),angle,bearing}
}
// Never rotate the coordinate system of a traveling wave. Instead, vary the
// relative strength of long crests traveling in fixed directions.
export function surfaceAt(p:Point,t:number,sea:SeaState){
 const {x,z}=p,{east:e,south:s,waves:w}=sea
 const a=(.72+.51*e)*Math.sin(.65*x+.308*z-1.731*t)+(.72-.51*e)*Math.sin(-.58*x+.231*z-1.456*t+.131)
 const b=(.58+.451*s)*Math.sin(.244*x+.838*z-2.051*t)+(.58-.451*s)*Math.sin(-.422*x-.755*z-2.23*t)
 const ripple=Math.sin(1.73*z-.46*x+1.71*t)+.357*Math.sin(3.73*x+2.1*t)
 return (a+b)*(.012+.132*w)+ripple*(.007+.029*w)
}
export function hullPose(b:Point&{yaw:number},t:number,sea:SeaState){
 const sample=(x:number,z:number)=>surfaceAt(offset(b,b.yaw,x,z),t,sea)
 const bow=sample(0,1.534),stern=sample(0,-1.534)
 const right=sample(.932,0),left=sample(-.932,0)
 return {
   lift:mix(sample(0,0),(bow+stern+right+left)*.25,.854),
   roll:clamp((right-left)*.419,-.146,.146),
   pitch:clamp((stern-bow)*.216,-.148,.148)
 }
}
export function breezeName(w:number){
 return w<.16?'잔잔한 바다':w<.38?'잔물결':w<.74?'넘실대는 파도':'높은 파도'
}
