// Mesmo contrato de leitura da API. Nenhum segredo ou banco no navegador.
const Archive = (() => {
  const base='https://raw.githubusercontent.com/Victor-Enginner/Tecnologia-militar/dados-ambientais/'
  const date=t=>new Date(t).toISOString().slice(0,10)
  async function read(path){
    const response=await fetch(base+path,{cache:'no-store',signal:AbortSignal.timeout(25000)})
    if(!response.ok)throw Error('Arquivo indisponível')
    return response.text()
  }
  function parse(text,source,day){
    const ids=new Set()
    return text.split('\n').filter(Boolean).map(line=>{
      const r=JSON.parse(line)
      if(r.source!==source||typeof r.id!=='string'||!r.id.trim()||ids.has(r.id)||
        typeof r.place!=='string'||typeof r.reading!=='string'||typeof r.utc!=='string'||
        date(r.utc)!==day||!Number.isFinite(r.lon)||Math.abs(r.lon)>180||
        !Number.isFinite(r.lat)||Math.abs(r.lat)>90)throw Error('Registro inválido')
      ids.add(r.id)
      return r
    }).sort((a,b)=>Date.parse(b.utc)-Date.parse(a.utc))
  }
  function client(distance,load=read){
    let status
    const metadata=async()=>JSON.parse(await load('status.json'))
    async function daily(source,day,meta){
      const count=meta.files[source][day]
      if(count===0)return []
      if(!Number.isInteger(count)||count<1||date(day)!==day)throw Error('Dia indisponível')
      const rows=parse(await load(source.toLowerCase()+'/'+day+'.jsonl?v='+encodeURIComponent(meta[source].success)),source,day)
      if(rows.length!==count)throw Error('Lote incompleto')
      return rows
    }
    return async path=>{
      if(path==='collector'){
        status=await metadata()
        return {automatic:true,sources:{INPE:{...status.INPE,problem:status.INPE.error}}}
      }
      if(path==='quakes'){
        const meta=await metadata(),{success:collected,error:problem}=meta.USGS
        const end=Date.parse(collected),start=end-86400000
        const days=[date(end),date(start)].filter(d=>Object.hasOwn(meta.files.USGS,d))
        const rows=(await Promise.all(days.map(d=>daily('USGS',d,meta)))).flat()
        if(!days.length&&meta.USGS.count!==0)throw Error('Sismos indisponíveis')
        const unique=new Map()
        for(const r of rows){
          const time=Date.parse(r.utc)
          if(time>=start&&time<=end&&!unique.has(r.id))unique.set(r.id,{
            type:'Feature',id:r.id,properties:{place:r.place,mag:Number(r.reading),time},
            geometry:{type:'Point',coordinates:[r.lon,r.lat]}})
        }
        return {collected,problem,type:'FeatureCollection',features:[...unique.values()]}
      }
      if(!status)status=await metadata()
      if(path==='days')return Object.entries(status.files.INPE).sort(([a],[b])=>b.localeCompare(a)).map(([day,count])=>({day,count}))
      if(!path.startsWith('history?'))throw Error('Somente leitura')
      const q=new URLSearchParams(path.split('?')[1]),center={x:+q.get('x'),y:+q.get('y')}
      const rows=await daily('INPE',q.get('day'),status)
      const matches=rows.filter(r=>distance(center,{x:r.lon,y:r.lat})<=+q.get('km'))
      return {total:matches.length,items:matches.slice(0,150).map(r=>({
        type:5,id:'INPE:'+r.id,source:'INPE',name:r.place,value:r.reading,x:r.lon,y:r.lat,observedAt:r.utc
      }))}
    }
  }
  return {parse,client}
})()
if(typeof module!=='undefined')module.exports=Archive
else if(location.hostname.endsWith('.github.io')||location.hostname.endsWith('.githack.com')||location.search.includes('archive=1')){
  window.archiveApi=Archive.client(Catalog.distance)
  window.midgardAutomatic=true
}
