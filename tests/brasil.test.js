const test=require('node:test')
const assert=require('node:assert/strict')
const {decode,wave,types}=require('../sources/brasil')
const catalog=require('../domain/catalog')
const now=Date.parse('2026-12-22T16:00Z')
const stamp=new Date(now).toISOString()
function fixture(){
  return Object.fromEntries(Object.keys(types).map(source=>[source,{
    attempt:stamp,expected:1,items:[{id:source+':1',source,x:-48,y:-20,
      name:'Brasil',value:'Teste',observedAt:stamp,receivedAt:stamp}]
  }]))
}
test('camadas brasileiras preservam filtros, seleção e fontes anteriores',()=>{
 const {items}=decode(fixture(),now)
 assert.deepEqual(items.map(i=>i.type),[0,3,4,4])
 let s=catalog.create([{id:'a',type:5,source:'INPE'}])
 s={...s,source:'METAR'}
 for(let i=0;i<2;i++)s=catalog.reduce(s,{kind:'brasil',records:items})
 assert.equal(s.items.length,5)
 assert.equal(s.selected,'a')
 assert.equal(catalog.visible(s).length,1)
})
test('descarta dados vencidos, marca leituras anteriores e valida coordenadas',()=>{
 const data=fixture()
 assert.equal(decode(data,now+25*3600000).items.length,0)
 assert.ok(decode(data,now+4*3600000).items.every(i=>i.cached))
 data.SGB.items[0].x=999
 assert.throws(()=>decode(data,now))
})
test('RJ-4 preserva onda zero e recusa dados vazios, futuros e negativos',()=>{
 const input=[null,-1,0].map(Hsig=>({timestamp:stamp,Hsig}))
 assert.match(wave(input,now).value,/0.00 m/)
 assert.equal(wave(input,now-1000),null)
 assert.equal(wave(input.slice(0,2),now),null)
})
