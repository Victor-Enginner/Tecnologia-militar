// Estado independente de DOM, rede e posição da câmera.
const Catalog = (() => {
  const types = ['Rios e cheias','Incêndios','Sismos','Estações','Boias oceânicas','Focos INPE']
  const normalize = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
  function create(items) {
    return {items, selected:items[0]?.id, query:'', source:'', enabled:types.map(()=>true),
      phase:'demo', request:0, received:null, notice:''}
  }
  function visible(state) {
    const q=normalize(state.query)
    return state.items.filter(e=>state.enabled[e.type] && (!state.source || e.source===state.source)
      && normalize([e.name,types[e.type],e.value,e.source].join(' ')).includes(q))
  }
  function reduce(s,a) {
    switch(a.kind) {
      case 'filter': return {...s,query:a.query,enabled:a.enabled,source:a.source}
      case 'select': return {...s,selected:a.id,notice:''}
      case 'brasil':
      case 'inpe': {
        const items=[...a.records,...s.items.filter(e=>a.kind==='brasil'?![0,3,4].includes(e.type):e.source!=='INPE')]
        const removed=s.selected&&!items.some(e=>e.id===s.selected)
        return {...s,items,selected:removed?null:s.selected,notice:removed?'A seleção anterior saiu do recorte.':''}
      }
      case 'begin': return {...s,phase:'loading',request:s.request+1}
      case 'fail': return a.request===s.request ? {...s,phase:'error'} : s
      case 'receive': {
        if(a.request!==s.request) return s
        const items=[...a.records,...s.items.filter(e=>e.type!==2)]
        const removed=!!s.selected && !items.some(e=>e.id===s.selected)
        return {...s,items,selected:removed?null:s.selected,received:a.at,phase:'ready',
          notice:removed?'A ocorrência selecionada saiu da consulta.':''}
      }
      default: throw new Error('Transição desconhecida')
    }
  }
  // Distância de grande círculo sobre uma Terra esférica, em quilômetros.
  function distance(a,b){
    const rad=Math.PI/180
    const h=Math.sin((a.y-b.y)*rad/2)**2+
      Math.cos(a.y*rad)*Math.cos(b.y*rad)*Math.sin((a.x-b.x)*rad/2)**2
    return 12742*Math.asin(Math.sqrt(Math.min(1,h)))
  }
  function exportView(s) {
    return {type:'FeatureCollection',features:visible(s).map(({id,x,y,type,...props})=>({
      type:'Feature',id,geometry:{type:'Point',coordinates:[x,y]},
      properties:{...props,category:types[type],receivedAt:props.source==='USGS'?s.received:props.receivedAt??null}
    }))}
  }
  return {distance,create,reduce,visible,types,exportView}
})()
if(typeof module!=='undefined') module.exports=Catalog
