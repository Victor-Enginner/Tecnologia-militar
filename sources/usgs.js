const Usgs = (() => {
  const url='https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson'
  function decode(data) {
    if(data?.type!=='FeatureCollection'||!Array.isArray(data.features))throw Error('Coleção inválida')
    const ids=new Set()
    return data.features.map(f=>{
      const [x,y]=f?.geometry?.coordinates??[]
      const p=f?.properties
      if(f?.type!=='Feature'||f.geometry?.type!=='Point'||typeof f.id!=='string'||!f.id.trim()||
        ids.has(f.id)||!Number.isFinite(x)||Math.abs(x)>180||!Number.isFinite(y)||Math.abs(y)>90||
        !Number.isFinite(p?.mag)||!Number.isSafeInteger(p.time)||p.time<0||p.time>8640000000000000)
        throw Error('Registro inválido ou repetido')
      ids.add(f.id)
      return {id:'usgs:'+f.id,type:2,x,y,source:'USGS',observedAt:new Date(p.time).toISOString(),
        name:typeof p.place==='string'&&p.place.trim()?p.place:'Sismo',value:'M '+p.mag.toFixed(1)}
    })
  }
  async function load(){
    const res=await fetch(url,{signal:AbortSignal.timeout(12000),cache:'no-store'})
    if(!res.ok)throw Error('HTTP '+res.status)
    return decode(await res.json())
  }
  return {decode,load}
})()
if(typeof module!=='undefined') module.exports=Usgs
