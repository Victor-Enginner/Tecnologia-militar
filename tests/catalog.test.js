const test=require('node:test')
const assert=require('node:assert/strict')
const C=require('../domain/catalog')
const {decode}=require('../sources/usgs')
const raw={type:'Feature',id:'br',geometry:{type:'Point',coordinates:[-51,-30]},properties:{mag:3,time:1,place:'Paraná'}}
const parse=(...features)=>decode({type:'FeatureCollection',features})
const items=[{id:'m',type:3,name:'Manaus',source:'Simulado',x:-60,y:-3},{id:'demo',type:2,name:'Chile'}]
const begin=s=>C.reduce(s,{kind:'begin'})
const receive=(s,records)=>C.reduce(s,{kind:'receive',request:s.request,records,at:'2026-01-01'})
test('consulta mantém filtros, seleção e camada de sismos oculta',()=>{
  const s={...C.create(items),query:'manaus',enabled:[true,false,false,true,true]}
  const next=receive(begin(s),parse(raw))
  assert.deepEqual(C.visible(next),[items[0]])
  assert.equal(next.selected,'m')
  assert.equal(next.items.length,2)
  assert.deepEqual(next.enabled,s.enabled)
})
test('seleção por ID sobrevive a novas instâncias e é limpa se sumir',()=>{
  const s=C.create(parse(raw))
  const fresh=receive(begin(s),parse(raw))
  assert.equal(fresh.selected,'usgs:br')
  const empty=receive(begin(fresh),[])
  assert.equal(empty.selected,null)
  assert.ok(empty.notice)
})
test('erro preserva a última consulta, sucesso vazio substitui apenas sismos',()=>{
  const s=begin(receive(begin(C.create(items)),parse(raw)))
  const failed=C.reduce(s,{kind:'fail',request:s.request})
  assert.equal(failed.received,s.received)
  assert.equal(failed.items,s.items)
  assert.deepEqual(receive(begin(failed),[]).items,[items[0]])
})
test('resposta anterior não sobrescreve nova tentativa',()=>{
  const s=begin(begin(C.create(items)))
  assert.equal(C.reduce(s,{kind:'receive',request:1,records:[]}),s)
})
test('rejeita duplicatas, coordenadas fora da Terra e data inválida',()=>{
  assert.throws(()=>parse(raw,raw))
  assert.throws(()=>parse({...raw,geometry:{type:'Point',coordinates:[-400,0]}}))
  assert.throws(()=>parse({...raw,properties:{mag:2,time:null}}))
  assert.throws(()=>decode({features:[]}))
})
test('GeoJSON segue o filtro de fonte e identifica a origem',()=>{
  const s={...receive(begin(C.create(items)),parse(raw)),query:'parana',source:'USGS'}
  const {features}=C.exportView(s)
  assert.equal(features.length,1)
  assert.equal(features[0].properties.source,'USGS')
  assert.deepEqual(features[0].geometry.coordinates,[-51,-30])
})

test('distância geográfica atravessa o antimeridiano pelo caminho curto',()=>{
 const point={x:179,y:0}
 assert.equal(C.distance(point,point),0)
 assert.ok(Math.abs(C.distance(point,{x:-179,y:0})-222.39)<.1)
})
