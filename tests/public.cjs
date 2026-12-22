// Teste de integração opcional com os serviços públicos reais.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const base=process.env.MIDGARD_URL||'https://victor-enginner.github.io/Tecnologia-militar/'
async function check(browser,width){
  const page=await browser.newPage({viewport:{width,height:850}})
  const problems=[]
  page.on('pageerror',e=>problems.push(e.message))
  page.on('request',r=>{if(new URL(r.url()).pathname.startsWith('/api/'))problems.push(r.url())})
  page.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,130))})
  try{
    await page.goto(base,{waitUntil:'domcontentloaded',timeout:60000})
    await page.waitForFunction(()=>window.mapReady&&document.querySelector('#loading').hidden&&
      state.received&&document.querySelector('#days').options.length>1,null,{timeout:90000})
    await page.waitForFunction(()=>!document.querySelector('#brUpdate').disabled&&
      state.items.some(r=>r.type===0)&&state.items.some(r=>r.type===3)&&state.items.some(r=>r.type===4))
    const counts=await page.evaluate(()=>state.items.reduce((tot,e)=>{
      tot[e.source]=(tot[e.source]||0)+1
      return tot
    },{}))
    assert.ok(!counts.Simulado)
    assert.ok(await page.isHidden('#sync'))
    assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth))
    console.log(width,counts,await page.textContent('#fresh'),await page.textContent('#status'))
    if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/public'+width+'.png'})
    if(width>1000){
      for(const source of ['SGB','METAR','PIRATA']){
        if(!counts[source])continue
        await page.selectOption('#source',source)
        assert.equal(await page.locator('#feed button').count(),counts[source])
      }
      await page.selectOption('#source','USGS')
      const before=await page.textContent('#total')
      await page.route('**/status.json',route=>route.abort())
      await page.click('#usgs')
      await page.waitForFunction(()=>state.phase==='error')
      assert.equal(await page.textContent('#total'),before)
      assert.equal(await page.inputValue('#source'),'USGS')
      await page.unroute('**/status.json')
      await page.click('#usgs')
      await page.waitForFunction(()=>state.phase==='ready')
    }
    assert.deepEqual(problems,[])
  }catch(e){
    console.log(problems,await page.textContent('body').then(t=>t.slice(0,500)))
    throw e
  }finally{await page.close()}
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{for(const width of [1440,390])await check(browser,width)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
