import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--no-sandbox','--disable-dev-shm-usage']})
const page=await browser.newPage({viewport:{width:1136,height:738}})
page.setDefaultTimeout(40000)
const errors=[]
page.on('pageerror',err=>{console.error(err);errors.push(err.message)})
try{
 const url=(process.env.URL||'http://localhost:5173/')+'?test=1&mode=light&static=1'
 await page.goto(url)
 await page.waitForFunction(()=>window.app?.log)
 const action=async cmd=>page.evaluate(cmd=>app.action(cmd),cmd)
 const click=async cmd=>page.locator('button[data-do="'+cmd+'"]:visible').first().click()
 for(let i=0;i<6;i++){
   await action('tab-field')
   await click('field-'+i)
   await click('spot-'+i)
   await action('go')
   const state=await page.evaluate(i=>{
     if(!boat.target)throw Error('no route for '+i)
     for(let n=0;n<660&&boat.target;n++)boat.update(1/8)
     cam.update(log,5,innerWidth,innerHeight)
     app.action('photo')
     app.draw(0)
     for(let n=0;n<86;n++){
       app.clock=5+n*.361
       if(app.studio.find().ids.includes(i))break
     }
     app.draw(0)
     return [i,app.clock,app.studio.find().ids]
   },i)
   console.log('Wildlife shot',state)
   assert(state[2].includes(i))
   await click('snap')
   await page.waitForFunction(()=>app.studio.ready)
   await click('escape')
   const found=await page.evaluate(()=>log.data.seen)
   assert(found.includes(i))
 }
 await page.reload()
 await page.waitForFunction(()=>window.app?.log)
 await action('tab-field')
 await page.waitForSelector('.gallery')
 await page.waitForTimeout(750)
 console.log('Photos saved',await page.locator('.thumbnail img').count())
 assert.equal(await page.locator('.thumbnail img').count(),6)
 await page.screenshot({path:'artifacts/gallery.png'})
 assert.deepEqual(errors,[])
}finally{await browser.close()}
