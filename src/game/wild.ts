import {ISLANDS} from './chart'
import {TAU,offset,dist,type Point} from './math'

export interface Bird extends Point{y:number;yaw:number;phase:number;wings:number;scale:number;roll:number}
export interface Whale extends Point{yaw:number;phase:number;scale:number;lift:number;pitch:number;spout:number;dive:number}

export function flyingGulls(t:number,alarm=-100){
 const birds:Bird[]=[]
 for(const k of ISLANDS)for(let i=0;i<(k.id===0?5:3);i++){
   const seed=i*3.181+k.id*9.618
   const time=t+seed
   const radius=k.radius+2.42+2.181*Math.sin(seed*7.14)
   const side=k.id%2===0?-1:1
   const angle=(i*.219+1.852)+t*side*(.1736-.004*i)+Math.sin(t*.327+i*1.56)*.318
   const p=offset(k,angle,0,radius)
   const rising=Math.max(0,1-Math.abs((t-alarm)-1)*.79)
   const flap=Math.min(1,Math.max(0,.25+.725*Math.sin(time*1.683))+rising*.842)
   const phase=time*(6.123+i*.154)
   const wings=(.109+.46*flap)*Math.sin(phase)
   const roll=.17*Math.sin(time*.843)-.225*side
   const y=4.142+i*.934+Math.sin(time*.964)*.734+rising*1.516
   birds.push({...p,yaw:angle+side*Math.PI/2,y,roll,wings,phase,scale:.79+Math.sin(seed*7.14)*.16})
 }
 return birds
}

export const nurseries=[{x:31,z:61},{x:-36,z:1},{x:53,z:-75},{x:91,z:59},{x:-64,z:-53}]
export function swimmingWhales(t:number,alarm=-100,boat?:Point){
 const whales:Whale[]=[]
 for(const [j,home] of nurseries.entries()){
    const a=t*.073+Math.PI*.547+j*1.432
    const yaw=a+Math.PI/2
    const center=offset(home,a,0,j===0?9:6.7)
    const calling=boat&&dist(home,boat)<38&&t-alarm<8
    const phase0=calling?(t-alarm)*TAU/8-Math.PI*.48:t*.61+2.237+j*1.231
    for(let i=0;i<(j%2===0?2:1);i++){
       const phase=phase0-i*.786
       const p=offset(center,yaw,-i*3.128,-i*3.62)
       const scale=(i===0?1:.548)*(j===0?1.07:.883)
       const rise=Math.sin(phase)
       const lift=(-.67+rise*1.349)*scale
       const pitch=.306*Math.cos(phase)
       const spout=Math.pow(Math.max(0,Math.cos(phase-1.421)),12)
       const dive=Math.pow(Math.max(0,Math.cos(phase-3.286)),7)
       whales.push({...p,yaw,phase,scale,lift,pitch,spout,dive})
    }
 }
 return whales
}
