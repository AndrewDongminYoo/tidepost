import {Boat} from './game/boat'
import {World} from './view/world'
const world=new World(document.querySelector('#sea')!)
const boat=new Boat()
window.addEventListener('resize',()=>world.resize())
Object.assign(window,{world,boat})
let secs=0
function frame(t:number){
 secs=t/1000
 world.render(boat,secs,10)
 requestAnimationFrame(frame)
}
if(location.search.includes("static"))world.render(boat,2,10);else requestAnimationFrame(frame)
