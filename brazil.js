const dayInput=$('day')
if(window.archiveApi){
  for(const option of Array.from($('source').options))if(option.value==='Simulado')option.remove()
  $('sync').hidden=true
  $('sync').style.display='none'
  $('today').textContent='Hoje · Brasil · GitHub'
}
dayInput.max=new Date().toISOString().slice(0,10)
dayInput.value=dayInput.max
function mapCenter(){
  if(!viewer)return null
  const C=Cesium,{scene,camera}=viewer
  const ray=camera.getPickRay(new C.Cartesian2(scene.canvas.clientWidth/2,scene.canvas.clientHeight/2))
  const hit=ray&&scene.globe.pick(ray,scene)
  if(!hit)return null
  const c=C.Cartographic.fromCartesian(hit)
  return {x:C.Math.toDegrees(c.longitude),y:C.Math.toDegrees(c.latitude)}
}
async function api(path,method='GET'){
  if(window.archiveApi)return window.archiveApi(path)
  const res=await fetch('/api/'+path,{method,signal:AbortSignal.timeout(60000)})
  if(!res.ok)throw Error('Falha na consulta')
  return res.json()
}
async function dates(){
  const days=await api('days')
  $('days').replaceChildren(new Option('Dias armazenados ('+days.length+')',''))
  for(const d of days)$('days').add(new Option(d.day+' · '+d.count,d.day))
  return days
}
$('days').onchange=()=>{if($('days').value)dayInput.value=$('days').value}
let version=0
async function historyAt(importDay){
  pauseToday()
  const center=mapCenter()
  if(!center){$('archive').textContent='Aguarde o mapa ou centralize a Terra.';return}
  if(!dayInput.reportValidity())return
  const id=++version,day=dayInput.value,km=$('km').value
  $('archive').textContent=window.archiveApi?'Lendo o arquivo público…':importDay?'Importando o CSV do INPE…':'Consultando o PostGIS…'
  $('sync').disabled=$('history').disabled=true
  try{
    if(importDay){await api('inpe/'+day,'POST');await dates()}
    const query=new URLSearchParams({day,km,...center})
    const result=await api('history?'+query)
    if(id!==version)return
    dispatch({kind:'inpe',records:result.items})
    refresh()
    $('archive').textContent=day+' UTC · '+km+' km · '+result.items.length+' de '+result.total+' focos no recorte. '+center.y.toFixed(2)+'°, '+center.x.toFixed(2)+'°'
  }catch{
    $('archive').textContent='Consulta indisponível. O recorte anterior foi preservado. Confira a data e a conexão.'
  }finally{$('sync').disabled=$('history').disabled=false}
}
$('history').onclick=()=>historyAt(false)
$('sync').onclick=()=>historyAt(true)
let autoToday=true,lastAttempt=0,lastQuake=0
function pauseToday(){
  autoToday=false
  version++
  $('fresh').textContent='Atualização INPE pausada · clique em Hoje para retomar'
}
for(const id of ['day','km','days'])$(id).addEventListener('change',pauseToday)
function calendar(){
  dayInput.max=new Date().toISOString().slice(0,10)
  if(autoToday&&dayInput.value!==dayInput.max){dayInput.value=dayInput.max;lastAttempt=0;version++}
}
async function latest(){
  calendar()
  if(!autoToday||$('sync').disabled)return
  lastAttempt=Date.now()
  const id=++version,day=dayInput.max
  $('fresh').textContent='Consultando INPE · '+day+' UTC'
  $('sync').disabled=$('history').disabled=$('today').disabled=true
  try{
    let cached=false
    const health=await api('collector')
    window.midgardAutomatic=health.automatic
    if(window.archiveApi)await dates()
    if(!lastQuake){lastQuake=Date.now();$('usgs').click()}
    const current=health.sources.INPE
    if(health.automatic){
      cached=!current?.success||!!current.problem||Date.now()-Date.parse(current.success)>1200000
    }else{
      try{await api('inpe/'+day,'POST')}catch{cached=true}
    }
    const result=await api('history?day='+day+'&x=-53&y=-12&km=6000')
    if(id!==version)return
    dispatch({kind:'inpe',records:result.items})
    refresh()
    $('fresh').textContent=(cached?'Atraso ou falha · ':'')+'INPE · '+result.total+' focos · '+day+' UTC'+
      (result.items.length?'\nÚltimo foco '+utc(result.items[0].observedAt):' · sem dados hoje')+
      (health.automatic?'\nColetor · '+(current?.success?utc(current.success):'aguardando'):'\nConsulta '+new Date().toISOString().slice(11,16)+' UTC')
    $('archive').textContent='Brasil · '+result.items.length+' de '+result.total+' exibidos'
    if(!window.archiveApi)await dates()
  }catch{if(id===version)$('fresh').textContent='INPE indisponível · dados anteriores preservados'}
  finally{$('sync').disabled=$('history').disabled=$('today').disabled=false}
}
$('today').onclick=()=>{autoToday=true;dayInput.value=new Date().toISOString().slice(0,10);$('days').value='';latest()}
function poll(){
  calendar()
  if(document.hidden)return
  if(autoToday&&Date.now()-lastAttempt>=600000)latest()
  if(window.midgardAutomatic!==undefined&&Date.now()-lastQuake>=300000&&!$('usgs').disabled){lastQuake=Date.now();$('usgs').click()}
}
if(window.archiveApi||location.protocol==='https:'||(location.protocol==='http:'&&location.port!=='8788')){
  poll()
  setInterval(poll,15000)
  document.addEventListener('visibilitychange',poll)
}else dates().catch(()=>{$('archive').textContent='Use a API na porta 8789 para o histórico.'})
