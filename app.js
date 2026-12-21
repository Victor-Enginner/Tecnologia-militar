const $ = id => document.getElementById(id)
const ctx = document.querySelector('canvas').getContext('2d')
const buttons = document.querySelectorAll('nav button')
const pixels = scene()
const fmt = n => n.toFixed(2).replace('.',',')
let layer=2, result
function render() {
  const t = +$('cut').value/100
  result = measure(pixels,t)
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===layer))
  const image = ctx.createImageData(W,H)
  pixels.forEach(({wet,flood,shade:s},i)=>{
    let rgb = wet ? [9,76+s,117+s] : [34+s,59+s,56+s*.6]
    if (layer===1 && flood) rgb=[20,92+s,132+s]
    if (layer>=2 && result.mask[i]) rgb=layer===3&&!flood?[255,137,83]:[76,233,194]
    if (layer===3 && flood && !result.mask[i]) rgb=[203,151,255]
    image.data.set([...rgb,255],4*i)
  })
  ctx.putImageData(image,0,0)
  $('val').textContent=fmt(t)
  $('area').textContent=fmt(result.ha)+' ha'
  $('score').textContent=fmt(result.iou*100)+'%'
  $('errors').textContent=result.fp+' falsos positivos e '+result.fn+' pixels de expansão perdidos.'
  $('legend').textContent=['Azul indica a água de referência antes da cheia.','Azul indica a água de referência durante a cheia.','Verde-claro indica expansão estimada. Azul indica água anterior.','Verde-claro indica acertos, laranja indica falsos positivos e lilás indica expansão perdida.'][layer]+' A IoU mede a sobreposição da expansão estimada com a referência.'
}
buttons.forEach((b,i)=>b.onclick=()=>{layer=i;render()})
$('cut').oninput=render
$('save').onclick=()=>{
  const a=document.createElement('a')
  const {ha,iou,tp,fp,fn}=result
  const csv='cenario,limiar,hectares,iou,tp,fp,fn\n'+['simulado',+$('cut').value/100,ha,iou,tp,fp,fn].join(',')
  a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}))
  a.download='midgard-simulado.csv'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
render()
let last=-1
function receive(event) {
  if(!accept(last,event)) return
  last=event.seq
  $('level').textContent=fmt(event.meters)+' m'
  $('seq').textContent='#'+last
}
if(location.protocol==='file:'||location.hostname.endsWith('.github.io')||location.hostname.endsWith('.githack.com')){
  $('status').textContent='Simulação local no navegador'
  receive(station(0))
  setInterval(()=>receive(station(last+1)),2000)
} else {
  const stream=new EventSource('/events')
  stream.onopen=()=>{last=-1;$('status').textContent='Conectado ao servidor local · SSE'}
  stream.onmessage=e=>receive(JSON.parse(e.data))
  stream.onerror=()=>{$('status').textContent='Sem conexão · tentando reconectar';$('level').textContent='—'}
}
