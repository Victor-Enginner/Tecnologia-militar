const $=id=>document.getElementById(id)
const types=['Cheias','Incêndios','Sismos','Estações','Boias oceânicas']
const colors=['#00eeff','#ff642b','#e268ff','#36ff91','#ffed33']
const active=types.map(()=>true)
let events=[
 [0,'Porto Alegre',-51.22,-30.03,'Guaíba · 4,2 m'],
 [1,'Pantanal',-56.6,-18.3,'Foco de calor'],
 [2,'Costa do Chile',-72,-33,'Magnitude 4,8'],
 [3,'Manaus',-60,-3.1,'Umidade · 87%'],
 [4,'Atlântico Sul',-30,-19,'Ondas · 2,1 m'],
 [0,'Rio Branco',-67.8,-9.98,'Rio Acre · 14,1 m'],
 [1,'Cerrado',-46,-10,'Foco de calor'],
 [3,'Recife',-34.9,-8,'Vento · 17 km/h'],
 [2,'Andes peruanos',-75,-13,'Magnitude 4,1'],
 [4,'Pacífico Sul',-94,-25,'Ondas · 1,8 m'],
 [3,'Belém',-48.49,-1.45,'Chuva · 8 mm'],
 [3,'Buenos Aires',-58.38,-34.6,'Pressão · 1012 hPa'],
 [4,'Atlântico Norte',-42,16,'Ondas · 1,4 m'],
 [3,'Lisboa',-9.14,38.72,'Umidade · 66%'],
 [2,'Japão',140,36,'Magnitude 4,5'],
 [3,'Cidade do Cabo',18.4,-34,'Vento · 20 km/h'],
 [1,'Austrália',135,-24,'Foco de calor']
].map(([type,name,x,y,value])=>({type,name,x,y,value,source:'Simulado'}))
let chosen=events[0],visible=[]
function node(tag,parent,text,cls){
  const el=document.createElement(tag);parent.append(el);el.textContent=text||''
  if(cls)el.className=cls
  return el
}
function dot(el,type){node('i',el).style.setProperty('--color',colors[type])}
types.forEach((t,i)=>{
  const l=node('label',$('layers'));dot(l,i);node('span',l,t)
  const box=node('input',l);box.type='checkbox';box.checked=true
  box.onchange=()=>{active[i]=box.checked;refresh()}
})
function refresh(){
  const q=$('query').value.trim().toLowerCase()
  visible=events.filter(e=>active[e.type]&&[e.name,e.value,types[e.type]].join(' ').toLowerCase().includes(q))
  if(!visible.includes(chosen))chosen=visible[0]
  $('count').textContent=active.filter(Boolean).length+' / 5'
  $('total').textContent=visible.length+' NO FILTRO'
  $('feed').replaceChildren()
  for(const e of visible){
    const item=node('button',$('feed'),' ',e===chosen?'on':'')
    dot(item,e.type)
    const content=node('span',item)
    node('b',content,e.name);node('span',content,e.value+' · '+e.source,'meta')
    item.onclick=()=>focusEvent(e)
  }
  const box=$('info');box.hidden=false;box.replaceChildren()
  if(!chosen){
    node('p',$('feed'),'Nenhum evento encontrado.')
    node('button',box,'Limpar filtros').onclick=reset
  }else{
    const e=chosen;box.style.setProperty('--color',colors[e.type])
    const data=node('div',box);node('small',data,types[e.type]+' / '+e.source)
    node('b',data,e.name+' · '+e.value)
    node('span',data,e.y.toFixed(3)+'°, '+e.x.toFixed(3)+'°'+(e.date?' · '+e.date:''),'meta')
    node('button',box,'Localizar').onclick=()=>focusEvent(e)
  }
  schedule()
}
function reset(){
  $('query').value='';active.fill(true)
  document.querySelectorAll('#layers input').forEach(i=>i.checked=true)
  refresh()
}
function closePanels(){for(const id of ['left','right'])$(id).classList.remove('show')}
for(const [tab,id] of [['tLayers','left'],['tFeed','right']])$(tab).onclick=()=>{
  const open=$(id).classList.contains('show');closePanels();if(!open)$(id).classList.add('show')
}
$('query').oninput=refresh
$('usgs').onclick=async()=>{
  $('usgs').disabled=true;$('status').textContent='Consultando o USGS…'
  try{
    const res=await fetch('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson',{signal:AbortSignal.timeout(12000)})
    if(!res.ok)throw Error()
    const records=(await res.json()).features.filter(f=>f.geometry?.type==='Point'&&Number.isFinite(f.properties.mag)).map(f=>({
      type:2,x:f.geometry.coordinates[0],y:f.geometry.coordinates[1],name:f.properties.place||'Sismo',
      value:'M '+f.properties.mag.toFixed(1),source:'USGS',date:new Date(f.properties.time).toISOString().slice(0,16).replace('T',' ')+' UTC'
    }))
    events=[...records,...events.filter(e=>e.type!==2)]
    $('status').textContent=records.length+' sismos USGS · últimas 24 h · consulta '+new Date().toISOString().slice(11,16)+' UTC'
    chosen=records[0];reset();$('feed').scrollTop=0
    if(chosen)focusEvent(chosen)
  }catch{$('status').textContent='USGS indisponível. Dados anteriores mantidos.'}
  finally{$('usgs').disabled=false}
}
function tick(){$('clock').textContent=new Date().toISOString().slice(11,19)+' UTC'}
tick();setInterval(tick,1000)


