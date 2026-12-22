const Brasil=(()=>{
  const types={SGB:0,METAR:3,SiMCosta:4,PIRATA:4}
  const hour=3600000
  function decode(data,now=Date.now(),offline=false){
    const items=[],summary=[],ids=new Set()
    for(const [source,type] of Object.entries(types)){
      const group=data[source]
      if(!Array.isArray(group?.items)||!Number.isInteger(group.expected)||group.expected<1||
         !Number.isFinite(Date.parse(group.attempt)))throw Error('Fonte inválida')
      let fresh=0,saved=0
      for(const item of group.items){
        const {id,name,value,x,y,observedAt,receivedAt}=item
        const age=now-Date.parse(observedAt)
        if(item.source!==source||typeof id!=='string'||!id.startsWith(source+':')||ids.has(id)||
          typeof name!=='string'||typeof value!=='string'||!Number.isFinite(age)||
          !Number.isFinite(Date.parse(receivedAt))||!Number.isFinite(x)||!Number.isFinite(y)||
          x< -75||x> -28||y< -35||y>6)throw Error('Observação inválida')
        ids.add(id)
        if(age>24*hour||age< -5*60000)continue
        const cached=offline||!!item.cached||age>3*hour||now-Date.parse(receivedAt)>3*hour
        if(cached)saved++
        else fresh++
        items.push({...item,type,cached,value:(cached?'Anterior · ':'')+value})
      }
      summary.push({source,fresh,saved,expected:group.expected})
    }
    return {items,summary,attempt:data.SGB.attempt}
  }
  function wave(rows,now){
    const row=rows.filter(r=>Number.isFinite(r.Hsig)&&r.Hsig>=0&&r.Hsig<=35&&
      Date.parse(r.timestamp)<=now&&Date.parse(r.timestamp)>=now-24*hour)
      .sort((a,b)=>Date.parse(b.timestamp)-Date.parse(a.timestamp))[0]
    if(!row)return null
    return {source:'SiMCosta',id:'SiMCosta:12',name:'RJ-4 · Rio de Janeiro',x:-43.1502167,y:-22.97155,
      observedAt:row.timestamp,receivedAt:new Date(now).toISOString(),direct:true,
      value:'Onda significativa · '+row.Hsig.toFixed(2)+' m'}
  }
  return {decode,types,wave}
})()
if(typeof module!=='undefined')module.exports=Brasil
else {
  const cacheKey='midgard.brasil.08'
  const manual=$('brUpdate'),statusBox=$('brStatus')
  for(const source of Object.keys(Brasil.types))$('source').add(new Option(source,source))
  function renderBrazil(data,saved){
    const {items,summary,attempt}=Brasil.decode(data,Date.now(),saved)
    dispatch({kind:'brasil',records:items})
    refresh()
    statusBox.replaceChildren()
    node('small',statusBox,(saved?'Última cópia · ':'Coleta · ')+utc(attempt))
    if(items.some(i=>i.direct))node('small',statusBox,'RJ-4 · leitura direta')
    for(const {source,fresh,expected,saved:old} of summary){
      const button=node('button',statusBox)
      node('span',button,source)
      node('span',button,fresh+'/'+expected+(old?' · '+old+' ant.':''),fresh<expected?'partial':'')
      button.title='Filtrar '+source+' · recentes / previstos e anteriores'
      button.onclick=()=>{
        $('source').value=source
        $('query').value=''
        layerBoxes[Brasil.types[source]].checked=true
        filter()
        if(narrow.matches){closePanels();panel('tFeed','right',true)}
      }
    }
  }
  let last=0,previous
  try{previous=JSON.parse(localStorage.getItem(cacheKey))}catch{}
  async function updateBrazil(){
    if(manual.disabled)return
    manual.disabled=true
    last=Date.now()
    manual.textContent='Consultando…'
    try{
      const data=await Archive.brasil()
      if(previous&&Date.parse(previous.SGB.attempt)>Date.parse(data.SGB.attempt))throw Error('Revisão antiga')
      renderBrazil(data,false)
      const buoy=data.SiMCosta.items[0]
      if(!buoy||buoy.cached||Date.now()-Date.parse(buoy.observedAt)>10800000){
        try{
          const end=Math.floor(Date.now()/1000)
          const response=await fetch('https://simcosta.furg.br/api/intrans_data?boiaID=12&type=json&time1='+
            (end-86400)+'&time2='+end+'&params=Hsig,Avg_Wv_Dir_N',{signal:AbortSignal.timeout(18000)})
          const fresh=response.ok&&Brasil.wave(await response.json(),Date.now())
          const fallback=previous?.SiMCosta?.items?.[0]
          const best=[fresh,buoy,fallback].filter(Boolean).sort((a,b)=>Date.parse(b.observedAt)-Date.parse(a.observedAt))[0]
          if(best)data.SiMCosta.items=[{...best,cached:best!==fresh}]
        }catch{
          const old=previous?.SiMCosta?.items?.[0]
          if(old&&!buoy)data.SiMCosta.items=[{...old,cached:true}]
        }
        renderBrazil(data,false)
      }
      previous=data
      try{localStorage.setItem(cacheKey,JSON.stringify(data))}catch{}
    }catch{
      try{renderBrazil(previous,true)}catch{statusBox.textContent='Sem medições disponíveis.'}
      node('small',statusBox,'Falha na consulta. Tente novamente.','partial')
    }finally{
      manual.disabled=false
      manual.textContent='↻ Atualizar Brasil'
    }
  }
  manual.onclick=updateBrazil
  const pollBrazil=()=>{if(!document.hidden&&Date.now()-last>=600000)updateBrazil()}
  document.addEventListener('visibilitychange',pollBrazil)
  setInterval(pollBrazil,30000)
  updateBrazil()
}
