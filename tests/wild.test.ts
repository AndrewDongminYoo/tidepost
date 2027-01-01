import {test} from 'node:test'
import assert from 'node:assert/strict'
import {safe,route} from '../src/game/navigation'
import {FIELD,smallAnimals,specimens,visibleSubjects} from '../src/game/field'
import {swimmingWhales} from '../src/game/wild'
import {SPAWN} from '../src/game/chart'

test('all sea creatures swim clear of islands and reefs over a full cycle',()=>{
 for(let i=0;i<1520;i++){
  for(const p of [...smallAnimals(i/5),...swimmingWhales(i/5)]){
    assert.ok(safe(p),JSON.stringify(p))
  }
 }
})
test('all six observation areas are reachable and the subjects can be photographed',()=>{
 for(const [id,p] of FIELD.entries()){
   assert.ok(route(SPAWN,p.anchor).length>0)
   let ok=false
   for(let i=0;i<92;i++){
     const ids=visibleSubjects(specimens(i/6,-100,p.anchor),p.anchor,1024,680,(s,y)=>({x:512+(s.x-p.anchor.x)*25,y:340+((s.z-p.anchor.z)*.56-y*.82)*25}))
     if(ids.includes(id)){ok=true;break}
   }
   assert.ok(ok,p.name)
 }
})
