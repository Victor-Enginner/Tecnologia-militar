const test = require('node:test')
const assert = require('node:assert/strict')
const {ndwi,scene,measure,accept}=require('./core')
test('índice normalizado e ausência de sinal',()=>{
  assert.equal(ndwi(3,1),.5)
  assert.ok(Number.isNaN(ndwi(0,0)))
})
test('água permanente e dados ausentes ficam de fora',()=>{
  const r=measure([{before:.4,after:.5},{before:NaN,after:.8},
    {before:0,after:.5,flood:true},{before:0,after:.4},{before:0,after:.1,flood:true}],.1)
  assert.deepEqual([...r.mask],[0,0,1,1,0])
  assert.equal(r.ha,.02)
  assert.equal(r.iou,1/3)
})
test('cena reproduzível e sensível ao limiar',()=>{
  const a=measure(scene(),.1)
  assert.equal(a.tp,measure(scene(),.1).tp)
  assert.ok(a.fp>0 && a.fn>0 && a.tp>0)
  assert.ok(a.ha>measure(scene(),.3).ha)
})
test('descarta duplicatas, atrasos e leituras inválidas',()=>{
  for(const seq of [2,3]) assert.ok(!accept(3,{seq,meters:2}))
  assert.ok(!accept(3,{seq:4,meters:NaN}))
  assert.ok(accept(3,{seq:4,meters:2}))
})
