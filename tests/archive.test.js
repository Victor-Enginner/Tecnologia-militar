const test=require('node:test')
const assert=require('node:assert/strict')
const {client,parse}=require('../sources/archive')
const {distance}=require('../domain/catalog')
const {decode}=require('../sources/usgs')
const today='2026-12-21',yesterday='2026-12-20'
const success=today+'T12:00:00Z'
const row={id:'a',utc:today+'T01:12:00Z',source:'INPE',lat:-20,lon:-45,reading:'Foco',place:'Teste'}
const data={
 'status.json':JSON.stringify({INPE:{success},USGS:{success,count:1},files:{INPE:{[today]:1,[yesterday]:0},USGS:{[yesterday]:2}}}),
 ['inpe/'+today+'.jsonl']:JSON.stringify(row),
 ['usgs/'+yesterday+'.jsonl']:['01','23'].map(id=>JSON.stringify({...row,id,source:'USGS',reading:'3',utc:yesterday+'T'+id+':00:00Z'})).join('\n')
}
const api=client(distance,async key=>data[key.split('?')[0]])
test('o histórico usa a mesma revisão do índice mesmo depois de uma nova coleta',async()=>{
 const refs=[]
 let current='primeira'
 const archive=client(distance,async (key,ref)=>{refs.push(ref);return data[key]},async()=>current)
 await archive('collector')
 current='segunda'
 await archive('history?x=-45&y=-20&km=5&day='+today)
 await archive('quakes')
 assert.deepEqual(refs,['primeira','primeira','segunda','segunda'])
})
test('calendário, recorte e dia vazio confirmado',async()=>{
 assert.equal((await api('days'))[0].day,today)
 const query='history?x=-45&y=-20&km=5&day='
 assert.equal((await api(query+today)).items[0].id,'INPE:a')
 assert.equal((await api(query+yesterday)).total,0)
 assert.equal((await api(query.replace('-45','15')+today)).total,0)
 await assert.rejects(api(query+'2020-01-01'))
})
test('sismos das 24 horas anteriores à coleta atravessam meia-noite',async()=>{
 assert.deepEqual(decode(await api('quakes')).map(e=>e.id),['usgs:23'])
})
test('lote inválido, incompleto ou repetido não vira consulta vazia',async()=>{
 for(const item of [{lat:91},{utc:'erro'},{source:'USGS'},{id:''}]){
   assert.throws(()=>parse(JSON.stringify({...row,...item}),'INPE',today))
 }
 assert.throws(()=>parse([row,row].map(r=>JSON.stringify(r)).join('\n'),'INPE',today))
 const incomplete=client(distance,async key=>key==='status.json'?data[key]:'')
 await assert.rejects(incomplete('history?day='+today))
})
