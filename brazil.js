const dayInput=$('day')
dayInput.max=new Date().toISOString().slice(0,10)
dayInput.value=new Date(Date.now()-86400000).toISOString().slice(0,10)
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
  const center=mapCenter()
  if(!center){$('archive').textContent='Aguarde o mapa ou centralize a Terra.';return}
  if(!dayInput.reportValidity())return
  const id=++version,day=dayInput.value,km=$('km').value
  $('archive').textContent=importDay?'Importando o CSV do INPE…':'Consultando o PostGIS…'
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
dates().then(days=>{
  if(days.length){dayInput.value=days[0].day;$('archive').textContent='Último dia salvo · '+days[0].day+' UTC'}
}).catch(()=>{$('archive').textContent='Inicie a API FastAPI para consultar o histórico.'})
