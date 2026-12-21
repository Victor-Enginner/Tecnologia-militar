const canvas=$('world'), ctx=canvas.getContext('2d'), sky=$('sky')
const rad=Math.PI/180, {sin,cos,asin,atan2,sqrt}=Math
let lon=-54,lat=-11,zoom=1,w,h,r,cx,cy,texture,drag,frame,markers=[]
function point(x,y){
  const a=(x-lon)*rad,b=y*rad,c=lat*rad
  const z=sin(c)*sin(b)+cos(c)*cos(b)*cos(a)
  return z<=0?null:[cx+r*cos(b)*sin(a),cy-r*(cos(c)*sin(b)-sin(c)*cos(b)*cos(a))]
}
function line(path){
  let pen=false
  for(const [x,y] of path){
    const p=point(x,y)
    if(p){if(pen)ctx.lineTo(...p);else ctx.moveTo(...p)}
    pen=!!p
  }
}
function circle(x,y,size,color,stroke=false){
  ctx.beginPath();ctx.arc(x,y,size,0,2*Math.PI)
  if(stroke){ctx.strokeStyle=color;ctx.stroke()}else{ctx.fillStyle=color;ctx.fill()}
}
function draw(){
  frame=0
  r=Math.min(h*.445,w*(w>1000?.285:.46))*zoom
  cx=w*(w>1000?.48:.5);cy=h*.466
  ctx.clearRect(0,0,w,h)
  const glow=ctx.createRadialGradient(cx,cy,r*.99,cx,cy,r*1.15)
  glow.addColorStop(0,'#4abbff98');glow.addColorStop(.22,'#196ba242');glow.addColorStop(1,'#13669c00')
  circle(cx,cy,r*1.15,glow)
  circle(cx,cy,r,'#06182c')
  if(texture && $('lights').checked){
    const step=drag?3:1
    const left=Math.max(0,Math.floor(cx-r)),top=Math.max(0,Math.floor(cy-r))
    const width=Math.ceil((Math.min(w,cx+r)-left)/step),height=Math.ceil((Math.min(h,cy+r)-top)/step)
    const tmp=document.createElement('canvas');tmp.width=width;tmp.height=height
    const tc=tmp.getContext('2d'),im=tc.createImageData(width,height),d=im.data
    const s=sin(lat*rad),c=cos(lat*rad)
    for(let j=0;j<height;j++){
      const y=(cy-top-j*step)/r
      for(let i=0;i<width;i++){
        const x=(left+i*step-cx)/r,z2=1-x*x-y*y
        if(z2<0)continue
        const z=sqrt(z2),u=Math.floor((540+lon+atan2(x,c*z-s*y)/rad)*10)%3600
        const v=Math.min(1799,Math.floor((90-asin(Math.min(1,Math.max(-1,c*y+s*z)))/rad)*10))
        const k=4*(v*3600+u),n=4*(j*width+i),edge=55*(1-z)**4
        d[n]=texture[k]*1.25+edge*.54
        d[n+1]=texture[k+1]*1.35+edge+6
        d[n+2]=texture[k+2]*1.46+edge*1.6+14
        d[n+3]=255
      }
    }
    tc.putImageData(im,0,0);ctx.drawImage(tmp,left,top,width*step,height*step)
  }
  ctx.lineWidth=1
  circle(cx,cy,r,'#86dfffaa',true)
  if($('grid').checked){
    ctx.beginPath()
    for(let x=-180;x<180;x+=15)line(Array.from({length:181},(_,i)=>[x,i-90]))
    for(let y=-75;y<=75;y+=15)line(Array.from({length:361},(_,i)=>[i-180,y]))
    ctx.strokeStyle='#8ad4ff23';ctx.stroke()
  }
  if($('lines').checked){
    ctx.beginPath();borders.forEach(line);ctx.strokeStyle='#76c8e772';ctx.lineWidth=.8;ctx.stroke()
  }
  ctx.font='600 11px monospace';ctx.textAlign='center';ctx.fillStyle='#cbebff99'
  for(const [name,x,y] of [['B R A S I L',-51,-13],['ARGENTINA',-65,-41],['PERU',-75,-8],['COLÔMBIA',-73,4],['MÉXICO',-102,24],['EUA',-99,38],['ANGOLA',17,-12],['ÍNDIA',79,22],['CHINA',104,35],['AUSTRÁLIA',135,-28]]){
    const p=point(x,y);if(p)ctx.fillText(name,...p)
  }
  markers=[]
  for(const e of [...visible].sort((a,b)=>(a===chosen)-(b===chosen))){
    const p=point(e.x,e.y);if(!p)continue
    const [x,y]=p,color=colors[e.type]
    markers.push({x,y,e})
    circle(x,y,11,color+'2c');circle(x,y,7,color+'aa',true);circle(x,y,3.7,color)
    if(e===chosen){
      circle(x,y,15,color,true)
      ctx.textAlign='left';ctx.font='bold 12px Arial'
      const title=e.name.slice(0,28),width=ctx.measureText(title).width+20
      const xx=x+width+20>w?x-width-18:x+18
      ctx.fillStyle='#051522eb';ctx.fillRect(xx,y-13,width,26)
      ctx.fillStyle=color;ctx.fillRect(xx,y-13,2,26);ctx.fillStyle='#fff';ctx.fillText(title,xx+10,y+4)
    }
  }
  PlaceLabels.draw(w,h,17000000/zoom**1.6,p=>point(p.x,p.y),{x:lon,y:lat})
  $('coords').textContent=lat.toFixed(2)+'° / '+lon.toFixed(2)+'°  ×'+zoom.toFixed(1)
}
function schedule(){if(!frame)frame=requestAnimationFrame(draw)}
function resize(){
  w=sky.width=canvas.width=canvas.clientWidth;h=sky.height=canvas.height=canvas.clientHeight
  const bg=sky.getContext('2d')
  for(let i=0;i<w*h/550;i++){
    bg.fillStyle='rgba(171,210,255,'+Math.random()*.65+')'
    bg.fillRect(Math.random()*w,Math.random()*h,1,1)
  }
  schedule()
}
function focusEvent(e){
  lon=e.x;lat=e.y;selectEvent(e)
}
for(const id of ['lines','grid','lights','names'])$(id).onchange=schedule
function scale(f){zoom=Math.min(6,Math.max(.65,zoom*f));schedule()}
$('plus').onclick=()=>scale(1.25);$('minus').onclick=()=>scale(.8)
$('home').onclick=()=>{lon=-54;lat=-11;zoom=1;schedule()}
canvas.onwheel=e=>{e.preventDefault();scale(e.deltaY>0?.9:1.11)}
canvas.onpointerdown=e=>{
  closePanels();canvas.setPointerCapture(e.pointerId)
  drag={x:e.offsetX,y:e.offsetY,lon,lat}
}
canvas.onpointermove=e=>{
  if(!drag)return
  lon=((drag.lon-(e.offsetX-drag.x)*60/r)%360+540)%360-180
  lat=Math.max(-89,Math.min(89,drag.lat+(e.offsetY-drag.y)*60/r));schedule()
}
canvas.onpointerup=e=>{
  if(drag&&Math.hypot(e.offsetX-drag.x,e.offsetY-drag.y)<6){
    const m=markers.slice().reverse().find(m=>Math.hypot(m.x-e.offsetX,m.y-e.offsetY)<14)
    if(m){selectEvent(m.e);$('feed').querySelector('.on').scrollIntoView({block:'nearest'})}
  }
  drag=null;schedule()
}
canvas.onpointercancel=()=>{drag=null;schedule()}
document.addEventListener('click',schedule);window.onresize=resize;resize();refresh()
const img=new Image()
img.onload=()=>{
  const t=document.createElement('canvas');t.width=3600;t.height=1800
  const c=t.getContext('2d');c.drawImage(img,0,0,3600,1800)
  texture=c.getImageData(0,0,3600,1800).data;schedule()
}
img.src=nightSrc

