// Projeção em coordenadas da tela. Somente os glifos recebem desfoque.
const PlaceLabels=(()=>{
  const major=new Set(['São Paulo','Rio de Janeiro','Brasília','Manaus','Fortaleza','Salvador','Belém','Recife','Porto Alegre','Curitiba','Belo Horizonte','Cuiabá','Goiânia'])
  const uf='11RO 12AC 13AM 14RR 15PA 16AP 17TO 21MA 22PI 23CE 24RN 25PB 26PE 27AL 28SE 29BA 31MG 32ES 33RJ 35SP 41PR 42SC 43RS 50MS 51MT 52GO 53DF'.split(' ')
  const places=municipalities.map(([name,x,y,cap,id])=>({
    name,x,y,id,rank:cap?(major.has(name)?3:2):1,
    title:name+' · '+uf.find(s=>s.startsWith(id.slice(0,2)))?.slice(2)
  }))
  function style(d,rank){
    const t=Math.max(0,Math.min(1,(d-.14)/.8))
    return {opacity:1-.55*t,blur:1.15*t,size:Math.round(14+rank+2*(1-t)-4*t)}
  }
  const root=$('placeNames')
  const pool=[]
  function draw(w,h,height,project,center){
    const blocked=['left','right','info','dest','tools','tabs'].map(id=>$(id)).filter(e=>e&&e.offsetWidth)
      .map(e=>[e.offsetLeft-(e.id==='dest'||e.id==='info'?e.offsetWidth/2:0),e.offsetTop,e.offsetWidth,e.offsetHeight])
    const points=[]
    const threshold=height>7000000?3:height>1600000?2:1
    let nearest=null,min=Infinity
    if($('names').checked)for(const p of places){
      if(p.rank<threshold)continue
      if(center&&height<1600000){
        const diff=(p.x-center.x)**2*.7+(p.y-center.y)**2
        if(diff<min){nearest=p;min=diff}
        if(diff>(height/32000+.45)**2)continue
      }
      const pos=project(p)
      if(!pos)continue
      const [x,y]=pos
      if(x<12||y<20||x>w-12||y>h-20)continue
      const d=Math.hypot((x-w/2)*2/w,(y-h/2)*2/h)
      points.push({p,x,y,d,priority:d-p.rank*.14})
    }
    points.sort((a,b)=>a.priority-b.priority)
    const used=[]
    for(const {p,x,y,d} of points){
      const {opacity,blur,size}=style(d,p.rank)
      const width=p.name.length*size*.61+24
      const top=y-28,left=x-width/2
      if(left<0||left+width>w||top<0)continue
      if(blocked.some(([a,b,c,f])=>left<a+c&&left+width>a&&top<b+f&&y>b))continue
      if(used.some(u=>Math.abs(x-u.x)<(width+u.width)/2&&Math.abs(y-u.y)<36))continue
      let label=pool[used.length]
      if(!label){label=document.createElement('span');pool.push(label);root.append(label)}
      if(label.textContent!==p.name)label.textContent=p.name
      Object.assign(label.style,{transform:'translate('+Math.round(x)+'px,'+Math.round(y-8)+'px) translate(-50%,-100%)',
        opacity:String(opacity),fontSize:size+'px',filter:blur>.04?'blur('+blur.toFixed(2)+'px)':'none'})
      label.hidden=false
      used.push({x,y,width})
      if(used.length>=(w<600?10:28))break
    }
    for(let i=used.length;i<pool.length;i++)pool[i].hidden=true
    const context=$('placeContext')
    context.hidden=!(nearest&&min<.16&&height<60000&&$('names').checked)
    if(!context.hidden)context.textContent='Sede próxima · '+nearest.title
  }
  function attach(viewer){
    const C=Cesium,{scene,camera}=viewer
    const V=C.Cartesian3,delta=new V(),screen=new C.Cartesian2()
    const redraw=()=>{
      const w=scene.canvas.clientWidth,h=scene.canvas.clientHeight
      const ray=camera.getPickRay(new C.Cartesian2(w/2,h/2))
      const hit=camera.pickEllipsoid(new C.Cartesian2(w/2,h/2))
      const c=hit&&C.Cartographic.fromCartesian(hit)
      const center=c&&{x:C.Math.toDegrees(c.longitude),y:C.Math.toDegrees(c.latitude)}
      draw(w,h,camera.positionCartographic.height,p=>{
        if(!p.pos)p.pos=V.fromDegrees(p.x,p.y)
        if(V.dot(V.subtract(camera.positionWC,p.pos,delta),p.pos)<0)return
        if(V.dot(delta,camera.directionWC)>=0)return
        const world=p.pos
        const q=C.SceneTransforms.worldToWindowCoordinates(scene,world,screen)
        return q&&[q.x,q.y]
      },center)
    }
    scene.postRender.addEventListener(redraw)
    $('names').onchange=redraw
    new ResizeObserver(()=>scene.requestRender()).observe($('right'))
    document.addEventListener('click',()=>scene.requestRender())
  }
  return {draw,attach,places}
})()
