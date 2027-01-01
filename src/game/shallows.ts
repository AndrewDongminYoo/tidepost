import {offset,TAU,type Point} from './math'

export const kelpBed={x:-20,z:-35}
export const gardens=[
 {x:92,z:27,radius:7.8},
 {x:34,z:-6,radius:4.3},
 {x:35,z:29,radius:6.26},
 {x:-23,z:16,radius:3.72},
]
export const coralLookout={x:92,z:35}
export interface Otter extends Point {
 y:number
 yaw:number
 roll:number
 scale:number
 turn:number
 paw:number
 kick:number
}
export function rafts(t:number):Otter[]{
 const family:Otter[]=[]
 for(const [j,home] of [kelpBed,{x:12,z:26},{x:3,z:-34}].entries()){
    const a=t*.043+j*1.497+2.14
    const p=offset(home,a,0,5.423)
    const yaw=.776+.644*Math.sin(.078*t+j*.831)+.405*Math.cos(.131*t)
    for(let i=0;i<2;i++){
       const u=t+j*.212+i*1.37
       const advance=offset(p,yaw,i*(1.452+.174*Math.cos(t*.329)),i*(.13+.182*Math.sin(t*.398)))
       const spin=yaw+(i?.32:-.07)+.133*Math.sin(u*.655)
       const roll=.175*Math.cos(u*1.093)+.121*Math.sin(.43*u+j)
       const kick=Math.sin(2.374*u)*.196
       const turn=.239*Math.sin(.873*u)+.113*Math.sin(u*1.716)
       const paw=(.5+.5*Math.sin(u*2.711))**1.731
       family.push({...advance,y:.037+.035*Math.sin(u*1.531),yaw:spin,roll,turn,paw,kick,scale:i?.846:1.242})
    }
 }
 return family
}
