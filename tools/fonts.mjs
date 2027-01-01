import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader','--no-sandbox','--disable-dev-shm-usage']})
const page=await browser.newPage({viewport:{width:1440,height:900}})
page.setDefaultTimeout(60000)
const fontLoads=[]
try{
 let unlock
 const hold=new Promise(resolve=>unlock=resolve)
 await page.route('**/*.woff2', async r=>{
   const filename=r.request().url().split('/').at(-1)
   fontLoads.push(filename)
   if(filename.includes('Pretendard'))await hold
   return r.continue()
 })
 await page.addInitScript(()=>{
   const first=new MutationObserver(()=>{
     if(!document.documentElement.classList.contains('loaded'))return
     const ui=document.querySelector('.brand')
     window.onReveal={logo:!!ui,fonts:Array.from(document.fonts).map(f=>[f.family,f.status])}
     first.disconnect()
   })
   first.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
 })
 await page.goto((process.env.URL||'http://localhost:4173/')+'?mode=light&test&static',{waitUntil:'domcontentloaded'})
 await page.waitForTimeout(1650)
 assert.equal(await page.locator('#departure').isVisible(),true)
 assert.equal(await page.locator('#app').isVisible(),false)
 unlock()
 await page.waitForSelector('html.loaded')
 const result=await page.evaluate(()=>window.onReveal)
 assert.equal(result.logo,true)
 for(const face of ['Port','Digits','Heading'])assert(result.fonts.some(([n,v])=>n===face&&v==='loaded'),face)
 await page.evaluate(()=>document.fonts.ready)
 assert.equal(fontLoads.length,6)
 assert.equal(new Set(fontLoads).size,6)
 console.log('No UI during delayed Korean font load. Each face requested once.',result)
}finally{await browser.close()}
