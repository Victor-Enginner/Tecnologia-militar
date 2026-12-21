const cities=[
 ['Rio de Janeiro',-43.176,-22.95,7200],['São Paulo',-46.65,-23.558,6700],
 ['Franca',-47.401,-20.539,5500],['Brasília',-47.87,-15.796,7500],
 ['Porto Alegre',-51.23,-30.034,7500],['Belo Horizonte',-43.94,-19.93,6800],
 ['Salvador',-38.51,-12.98,7000],['Recife',-34.88,-8.06,6300],
 ['Manaus',-60.02,-3.12,7000],['Curitiba',-49.27,-25.43,6800],
 ['Florianópolis',-48.55,-27.59,6200],['Tóquio',139.75,35.68,7800],
 ['Nova York',-74,40.72,8100],['Alpes · Chamonix',6.87,45.92,12500]
]
for(const [i,city] of cities.entries())$('city').add(new Option(city[0],i))
const brazilPlaces=PlaceLabels.places.filter(p=>!cities.some(c=>c[0]===p.name&&Math.abs(p.x-c[1])<.2))
const group=document.createElement('optgroup')
group.label='Municípios brasileiros'
for(const p of brazilPlaces){
  group.append(new Option(p.title,cities.length))
  cities.push([p.name,p.x,p.y,20000])
}
$('city').append(group)
let viewer,provider,inclined=false
const url='https://cdn.jsdelivr.net/npm/cesium@1.132.0/Build/Cesium/'
window.CESIUM_BASE_URL=url
const lib=document.createElement('script')
lib.src=url+'Cesium.js'
lib.onerror=()=>fail('CesiumJS indisponível. Verifique a internet.')
lib.onload=()=>start().catch(err=>{console.error(err);fail('Falha ao iniciar o globo. Verifique WebGL 2 e a rede.')})
refresh()
if(location.protocol==='file:')fail('Para usar o 3D, execute Iniciar-Midgard.cmd ou node server.js.')
else document.head.append(lib)
function fail(message){
  $('loading').hidden=false
  $('loading').firstChild.nodeValue=message+' '
}
function schedule(){
  if(!viewer)return
  const C=Cesium
  const ids=new Set(visible.map(e=>e.id))
  for(const entity of [...viewer.entities.values]){
    if(entity.eventRecord&&!ids.has(entity.id))viewer.entities.remove(entity)
  }
  for(const e of visible){
    const color=C.Color.fromCssColorString(colors[e.type])
    const previous=viewer.entities.getById(e.id)
    if(previous){
      if(previous.eventRecord!==e)previous.position=C.Cartesian3.fromDegrees(e.x,e.y)
      previous.eventRecord=e
      previous.point.pixelSize=e===chosen?14:9
      continue
    }
    const entity=viewer.entities.add({id:e.id,
      position:C.Cartesian3.fromDegrees(e.x,e.y),
      point:{pixelSize:e===chosen?14:9,color,outlineWidth:4,outlineColor:color.withAlpha(.38),
        heightReference:C.HeightReference.CLAMP_TO_GROUND,disableDepthTestDistance:50000}
    })
    entity.eventRecord=e
  }
  viewer.scene.requestRender()
}
function fly(x,y,range,tilted){
  if(!viewer)return
  const C=Cesium
  inclined=tilted
  $('tilt').textContent=tilted?'2D':'3D'
  const target=C.Cartesian3.fromDegrees(x,y)
  viewer.camera.flyToBoundingSphere(new C.BoundingSphere(target,1),{
    offset:new C.HeadingPitchRange(0,C.Math.toRadians(tilted?-32:-90),range),duration:matchMedia('(prefers-reduced-motion: reduce)').matches?0:2.4
  })
}
function focusEvent(e){
  selectEvent(e);fly(e.x,e.y,29000,true)
}
function surface(){
  if(!viewer)return
  const on=$('terrain').checked
  $('exag').disabled=!on
  viewer.scene.verticalExaggeration=on&&$('exag').checked?2:1
  if(on&&!provider){$('surface').textContent='Conectando ao terreno…';return}
  viewer.terrainProvider=on?provider:new Cesium.EllipsoidTerrainProvider()
  $('surface').textContent=on?'Esri · Terrain3D':'Superfície sem relevo'
  viewer.scene.requestRender()
}
async function start(){
  const C=Cesium
  viewer=new C.Viewer('viewer',{
    baseLayer:false,baseLayerPicker:false,animation:false,timeline:false,geocoder:false,
    fullscreenButton:false,homeButton:false,navigationHelpButton:false,sceneModePicker:false,
    infoBox:false,selectionIndicator:false,skyBox:false,scene3DOnly:true,
    creditContainer:$('credits'),requestRenderMode:true,maximumRenderTimeChange:Infinity
  })
  const {scene,camera}=viewer
  scene.backgroundColor=C.Color.BLACK
  scene.globe.baseColor=C.Color.fromCssColorString('#180509')
  scene.globe.showGroundAtmosphere=false
  scene.screenSpaceCameraController.minimumZoomDistance=35
  scene.screenSpaceCameraController.maximumZoomDistance=32000000
  camera.setView({destination:C.Cartesian3.fromDegrees(-53,-12,17000000)})
  $('fly').onclick=()=>{const [,x,y,r]=cities[$('city').selectedIndex];selectEvent(null);fly(x,y,r,true)}
  $('home').onclick=()=>{fly(-53,-12,17000000,false)}

  $('terrain').onchange=$('exag').onchange=surface
  for(const id of ['plus','minus'])$(id).onclick=()=>{
    const distance=Math.max(20,camera.positionCartographic.height*.42)
    if(id==='plus')camera.zoomIn(distance)
    else camera.zoomOut(distance)
    scene.requestRender()
  }
  $('tilt').onclick=()=>{
    const ray=camera.getPickRay(new C.Cartesian2(scene.canvas.clientWidth/2,scene.canvas.clientHeight/2))
    const center=scene.globe.pick(ray,scene)
    if(!center)return
    const pos=C.Cartographic.fromCartesian(center)
    fly(C.Math.toDegrees(pos.longitude),C.Math.toDegrees(pos.latitude),Math.max(5000,Math.min(32000,C.Cartesian3.distance(camera.positionWC,center))),!inclined)
  }
  viewer.screenSpaceEventHandler.setInputAction(evt=>{
    closePanels()
    const e=scene.pick(evt.position)?.id?.eventRecord
    if(e){selectEvent(e);$('feed').querySelector('.on')?.scrollIntoView({block:'nearest'})}
  },C.ScreenSpaceEventType.LEFT_CLICK)
  scene.postRender.addEventListener(()=>{
    const p=camera.positionCartographic
    $('coords').textContent=C.Math.toDegrees(p.latitude).toFixed(3)+'°  '+C.Math.toDegrees(p.longitude).toFixed(3)+'°   ↑ '+(p.height>1000?(p.height/1000).toFixed(1)+' km':Math.round(p.height)+' m')
  })
  PlaceLabels.attach(viewer)
  window.mapReady=true
  refresh()
  C.ArcGISTiledElevationTerrainProvider.fromUrl('https://elevation3d.arcgis.com/arcgis/rest/services/WorldElevation3D/Terrain3D/ImageServer')
    .then(p=>{provider=p;surface();p.errorEvent.addEventListener(()=>{$('surface').textContent='Relevo com falhas de rede'})})
    .catch(()=>{$('terrain').checked=false;surface();$('surface').textContent='Relevo indisponível · recarregue para tentar de novo'})
  const imagery=await C.ArcGisMapServerImageryProvider.fromUrl('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer')
  viewer.imageryLayers.addImageryProvider(imagery)
  $('loading').firstChild.nodeValue='Carregando imagens… '
  const stop=scene.postRender.addEventListener(()=>{
    if(scene.globe.tilesLoaded&&scene.globe.pick(camera.getPickRay(new C.Cartesian2(scene.canvas.clientWidth/2,scene.canvas.clientHeight/2)),scene)){
      $('loading').hidden=true
      stop()
    }
  })
  scene.requestRender()
  imagery.errorEvent.addEventListener(()=>{$('hint').textContent='Algumas imagens não carregaram. Verifique a conexão.'})
}

