// Rodar com node tests/interface.cjs após iniciar o servidor.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const base=process.env.MIDGARD_URL||'http://127.0.0.1:8788/'
const sample={type:'Feature',id:'abc',properties:{time:100,mag:3,place:'Teste Brasil'},geometry:{type:'Point',coordinates:[-50,-10]}}
async function check(browser,mode,width){
 const mobile=width<1000, online=mode==='index.html'
 const p=await browser.newPage({viewport:{width,height:mobile?844:900},reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',e=>{if(e.type()==='error') console.log('Console:',e.text().slice(0,120))})
 let data=[sample]
 const stamp=new Date().toISOString()
 const groups=Object.fromEntries(['SGB','METAR','SiMCosta','PIRATA'].map((source,i)=>[source,{
   attempt:stamp,expected:1,items:[{id:source+':1',source,name:i===1?'Manaus':'Teste '+i,
     value:'Teste',x:-60+i,y:-3+i,observedAt:stamp,receivedAt:stamp}]
 }]))
 await p.route('**/git/ref/heads/dados-ambientais',r=>r.fulfill({json:{object:{sha:'1'.repeat(40)}}}))
 await p.route('**/brasil.json',r=>r.fulfill({json:groups}))
 await p.route('**/2.5_day.geojson',r=>data===null?r.abort():r.fulfill({json:{type:'FeatureCollection',features:data}}))
 await p.goto(base+mode,{timeout:90000})
 if(online)await p.waitForFunction(()=>document.querySelector('#loading').hidden&&viewer?.scene.globe.tilesLoaded,null,{timeout:90000})
 await p.waitForSelector('#total',{state:'attached'})
 const shot=async key=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+key+width+'.png'})}
 await p.waitForFunction(()=>document.querySelectorAll('#placeNames span:not([hidden])').length>0)
 await shot(online?'earth':'night')
 const panel=async id=>{if(!await p.isVisible('#'+id))await p.click(id==='left'?'#tLayers':'#tFeed')}
 const update=async()=>{
   await panel('left')
   await p.click('#usgs')
   await p.waitForFunction(()=>!document.querySelector('#usgs').disabled)
 }
 await panel('right')
 await p.click('#feed button:first-child')
 await panel('right')
 await p.click('#near button')
 assert.ok(await p.locator('.distance').count()>0)
 await p.click('#near button')
 await p.fill('#query','Manaus')
 await p.click('#feed button')
 await panel('left')
 await p.uncheck('#names')
 await p.waitForFunction(()=>document.querySelectorAll('#placeNames span:not([hidden])').length===0)
 await p.check('#names')
 await p.locator('#layers input').nth(1).uncheck()
 await p.locator('#layers input').nth(2).uncheck()
 const before=await p.innerText('#coords')
 await update()
 assert.equal(await p.inputValue('#query'),'Manaus')
 assert.equal(await p.locator('#layers input').nth(1).isChecked(),false)
 assert.match(await p.innerText('#status'),/1 recebido · 0/)
 assert.match(await p.innerText('#info'),/Manaus/)
 assert.equal(await p.innerText('#coords'),before)
 await panel('right')
 await p.click('#clear')
 await p.selectOption('#source','USGS')
 await p.click('#feed button')
 await update()
 assert.match(await p.innerText('#info'),/Teste Brasil/)
 data=null
 await update()
 assert.match(await p.innerText('#status'),/preservados/)
 data=[{}]
 await update()
 assert.match(await p.innerText('#status'),/preservados/)
 data=[]
 await update()
 assert.match(await p.innerText('#info'),/saiu/)
 assert.equal(await p.locator('#feed button').count(),0)
 data=[sample]
 await update()
 await panel('right')
 assert.equal(await p.locator('#feed button').count(),1)
 const [file]=await Promise.all([p.waitForEvent('download'),p.click('#export')])
 assert.equal(JSON.parse(require('node:fs').readFileSync(await file.path())).features[0].id,'usgs:abc')
 await p.keyboard.press('Escape')
 await p.keyboard.press('/')
 assert.equal(await p.evaluate(()=>document.activeElement.id),'query')
 assert.ok(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
 assert.deepEqual(errors,[])
 console.log('PASS',mode,width)
 await p.close()
}
;(async()=>{
 const browser=await chromium.launch({channel:process.env.CHANNEL||'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 for(const mode of process.argv.includes('--offline')?['offline.html']:['offline.html','index.html'])
   for(const width of [1440,390])await check(browser,mode,width)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
