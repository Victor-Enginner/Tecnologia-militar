const $=id=>document.getElementById(id)
const colors=['#00eeff','#ff733a','#ed89ff','#36ff91','#ffed33','#ff3d61']
let state=Catalog.create(window.archiveApi?[]:examples),visible=[],chosen
function node(tag,parent,text,cls){
  const el=document.createElement(tag)
  el.textContent=text||''
  if(cls)el.className=cls
  parent.append(el)
  return el
}
function dispatch(action){state=Catalog.reduce(state,action)}
function dot(parent,type){node('i',parent).style.setProperty('--color',colors[type])}
const layerBoxes=Catalog.types.slice(0,$('history')?6:5).map((name,index)=>{
  const row=node('label',$('layers'))
  dot(row,index)
  node('span',row,name)
  node('small',row,'','n')
  const box=node('input',row)
  box.type='checkbox';box.checked=true;box.onchange=filter
  return box
})
function filter(){
  dispatch({kind:'filter',query:$('query').value,source:$('source').value,enabled:layerBoxes.map(b=>b.checked)})
  refresh()
}
function reset(){
  sortNear=false
  $('query').value=$('source').value=''
  layerBoxes.forEach(box=>box.checked=true)
  filter()
}
function selectEvent(e){
  dispatch({kind:'select',id:e?.id??null})
  closePanels()
  refresh()
}
function showDetail(){
  const box=$('info')
  box.replaceChildren()
  box.hidden=!chosen&&!state.notice
  if(!chosen){
    if(state.notice)node('span',box,state.notice)
    else return
  }else{
    box.style.setProperty('--color',colors[chosen.type])
    const d=node('div',box)
    node('small',d,Catalog.types[chosen.type]+'  /  '+chosen.source)
    node('b',d,chosen.name+' · '+chosen.value)
    node('span',d,chosen.y.toFixed(3)+'°, '+chosen.x.toFixed(3)+'°'+
      (chosen.observedAt?' · '+utc(chosen.observedAt):' · Sem data'),'meta')
    const move=node('button',box,'Localizar')
    move.disabled=typeof focusEvent!=='function'||(document.body.classList.contains('terra')&&!window.mapReady)
    move.onclick=()=>focusEvent(chosen)
  }
  const close=node('button',box,'×','dismiss')
  close.setAttribute('aria-label','Fechar detalhes')
  close.onclick=()=>selectEvent(null)
}
let sortNear=false
function refresh(){
  visible=Catalog.visible(state)
  chosen=visible.find(e=>e.id===state.selected)
  $('count').textContent=layerBoxes.filter(b=>b.checked).length+' / '+layerBoxes.length
  $('total').textContent=visible.length+' / '+state.items.length
  $('export').disabled=!visible.length
  document.querySelectorAll('#layers .n').forEach((el,i)=>el.textContent=state.items.filter(e=>e.type===i).length)
  const near=$('near')
  near.replaceChildren()
  if(chosen && visible.length>1){
    const sort=node('button',near,sortNear?'Distância · '+chosen.name+' ×':'↕  Ordenar por distância')
    sort.setAttribute('aria-pressed',String(sortNear))
    sort.onclick=()=>{sortNear=!sortNear;refresh();$('feed').scrollTop=0;$('near').firstChild.focus()}
    if(sortNear)visible.sort((a,b)=>Catalog.distance(chosen,a)-Catalog.distance(chosen,b))
  }
  const list=$('feed'),scroll=list.scrollTop,focused=document.activeElement?.dataset.event
  list.replaceChildren()
  for(const e of visible){
    const row=node('button',list,'',e===chosen?'on':'')
    row.dataset.event=e.id
    row.setAttribute('aria-pressed',String(e===chosen))
    dot(row,e.type)
    const content=node('span',row)
    node('b',content,e.name)
    node('span',content,e.value+' · '+e.source,'meta')
    if(sortNear&&chosen&&e!==chosen)node('span',content,'≈ '+Catalog.distance(chosen,e).toFixed(1)+' km','meta distance')
    row.onclick=()=>selectEvent(e)
    if(e.id===focused)row.focus({preventScroll:true})
  }
  if(!visible.length)node('p',list,'Nenhum resultado. Limpe os filtros ou atualize a fonte.')
  list.scrollTop=scroll
  showDetail()
  showSource()
  schedule()
}
const utc=s=>new Date(s).toISOString().slice(0,16).replace('T',' ')+' UTC'
function showSource(){
  const received=state.items.filter(e=>e.source==='USGS').length
  const filtered=visible.filter(e=>e.source==='USGS').length
  const error=state.phase==='error'
  const delayed=state.received&&Date.now()-Date.parse(state.received)>900000
  $('usgs').disabled=state.phase==='loading'
  $('usgs').textContent=error?'Tentar novamente':$('usgs').disabled?'Consultando…':'↻  Atualizar sismos'
  $('status').textContent=(error?'Falha · dados preservados. ':delayed?'Coleta atrasada · ':'')+(state.received?
    received+(received===1?' recebido · ':' recebidos · ')+filtered+' no filtro\n'+utc(state.received):window.archiveApi?'Sem consulta válida':'Sem consulta válida · simulação')
  $('status').classList.toggle('error',error)
  $('origin').textContent=error?'USGS indisponível':[...new Set(state.items.map(e=>e.source))].join(' + ')
}
$('usgs').onclick=async()=>{
  dispatch({kind:'begin'})
  const request=state.request
  showSource()
  try{
    const snapshot=window.midgardAutomatic?await api('quakes'):null
    const records=snapshot?Usgs.decode(snapshot):await Usgs.load()
    dispatch({kind:'receive',request,records,at:snapshot?.collected||new Date().toISOString()})
    if(snapshot?.problem)dispatch({kind:'fail',request})
  }catch{dispatch({kind:'fail',request})}
  refresh()
}
$('export').onclick=()=>{
  const a=document.createElement('a')
  a.download='midgard-eventos.geojson'
  a.href=URL.createObjectURL(new Blob([JSON.stringify(Catalog.exportView(state))],{type:'application/geo+json'}))
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
$('query').oninput=filter
$('source').onchange=filter
$('clear').onclick=reset
const panels=[['tLayers','left'],['tFeed','right']]
const narrow=matchMedia('(max-width:1000px)')
function panel(tab,id,open){
  $(id).hidden=!open
  $(tab).setAttribute('aria-expanded',String(open))
}
function closePanels(){if(narrow.matches)panels.forEach(p=>panel(...p,false))}
function layout(){document.body.classList.remove('clean');panels.forEach(p=>panel(...p,!narrow.matches))}
narrow.onchange=layout
layout()
for(const [tab,id] of panels)$(tab).onclick=()=>{
  document.body.classList.remove('clean')
  const open=$(id).hidden
  closePanels();panel(tab,id,open)
}
$('hide').onclick=()=>{
  const show=!narrow.matches&&panels.every(([,id])=>$(id).hidden)
  panels.forEach(p=>panel(...p,show))
  document.body.classList.toggle('clean',!show&&!narrow.matches)
}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){closePanels();selectEvent(null)}
  if(e.key==='/'&&!['INPUT','SELECT'].includes(e.target.tagName)){
    e.preventDefault();closePanels();panel('tFeed','right',true);$('query').focus()
  }
})
function tick(){$('clock').textContent=new Date().toISOString().slice(11,19)+' UTC'}
tick();setInterval(tick,1000)
