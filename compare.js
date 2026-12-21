// Cada par usa os mesmos nove blocos Web Mercator de nível 9.
const dialog=$('comparison')
function pairDates(){
  const now=new Date()
  for(const id of ['before','after']){
    $(id).max=now.toISOString().slice(0,10)
    $(id).min='2000-02-24'
    $(id).required=true
  }
  if(!dialog.open){
    $('after').value=$('after').max
    $('before').value=new Date(now.getTime()-86400000).toISOString().slice(0,10)
  }
}
pairDates()
let serial=0
function wipe(){
  $('first').style.clipPath='inset(0 '+(100-$('split').value)+'% 0 0)'
  $('divider').style.left=$('split').value+'%'
}
$('split').oninput=wipe
function tileGrid(point,day){
  const tx=(point.x+180)*512/360
  const ty=(1-Math.asinh(Math.tan(point.y*Math.PI/180))/Math.PI)*256
  const grid=document.createDocumentFragment(),images=[]
  const left=Math.round(tx-1.5),top=Math.round(ty-1.5)
  for(let i=0;i<9;i++){
    const x=left+i%3,y=top+Math.floor(i/3)
    const img=new Image()
    img.alt=''
    img.src='https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/MODIS_Terra_CorrectedReflectance_TrueColor/default/'+day+'/GoogleMapsCompatible_Level9/9/'+y+'/'+((x+512)%512)+'.jpg'
    images.push(img)
    grid.append(img)
  }
  return {grid,images}
}
async function compare(){
  const ticket=++serial
  const a=$('before'),b=$('after'),status=$('comparisonStatus')
  $('swipe').hidden=$('split').hidden=true
  if(!a.reportValidity()||!b.reportValidity()||a.value>=b.value){
    status.textContent='Escolha A anterior a B, a partir de 24/02/2000.';return
  }
  const point=$('region').value==='rs'?{x:-51.22,y:-30.03}:mapCenter()
  if(!point||Math.abs(point.y)>84){status.textContent='Escolha outro centro ou Porto Alegre.';return}
  status.textContent='Carregando os dois mosaicos…'
  const first=tileGrid(point,a.value),second=tileGrid(point,b.value)
  try{
    $('first').replaceChildren(first.grid)
    $('second').replaceChildren(second.grid)
    await Promise.all([...first.images,...second.images].map(img=>img.decode()))
    if(ticket!==serial)return
    $('swipe').hidden=$('split').hidden=false
    status.textContent='A · '+a.value+'  ↔  B · '+b.value+'  |  Referência '+point.y.toFixed(2)+'°, '+point.x.toFixed(2)+'°'
    $('split').value=50;wipe()
  }catch(e){
    if(ticket===serial)status.textContent='Par incompleto. Confira a conexão e tente outras datas.'
  }
}
for(const id of ['before','after','region'])$(id).onchange=()=>{
  serial++;$('swipe').hidden=$('split').hidden=true
  $('comparisonStatus').textContent='Pressione Comparar para carregar o novo recorte.'
}
$('compare').onclick=()=>{closePanels();pairDates();dialog.showModal();compare()}
$('loadPair').onclick=compare
$('exit').onclick=()=>dialog.close()
dialog.onclose=()=>serial++
