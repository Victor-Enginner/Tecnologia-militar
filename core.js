// Cada célula representa 10 × 10 metros em uma grade local fictícia.
const W = 480, H = 300, CELL = 10
function ndwi(green, nir) {
  return green + nir === 0 ? NaN : (green - nir) / (green + nir)
}
function station(seq) {
  return {seq, meters: +(2.5 + 1.8 * Math.sin(seq * Math.PI / 24) ** 2).toFixed(2)}
}
function accept(last, event) {
  return Number.isSafeInteger(event.seq) && event.seq > last && Number.isFinite(event.meters)
}
function scene() {
  let seed = 321
  const rand = () => ((seed = seed * 16807 % 2147483647) / 2147483647)
  const pixels = []
  for (let y=0; y<H; y++) {
    const river = 220 + 58*Math.sin(y/43) + 24*Math.cos(y/20)
    for (let x=0; x<W; x++) {
      const d = Math.min(Math.abs(x-river), Math.abs(x-river-95*Math.sin(Math.PI*y/H)) * 3)
      const bank = 16 + 4*Math.sin(y/13) + rand()*2
      const wet = d < bank
      const flood = !wet && d < bank + 23 + 11*Math.sin(x/19+y/26) + 5*rand()
      const field = Math.sin(Math.floor((x+y*.32)/31)*37 + Math.floor((y-x*.32)/23)*21)
      const shade = field*10 + rand()*18
      // Água turva e solos escuros têm respostas espectrais parcialmente sobrepostas.
      const before = ndwi(0.25, wet ? .07+rand()*.12 : .32+rand()*.23)
      const after = ndwi(.25, wet ? .07+rand()*.12 : flood ? .10+rand()*.16 :
        field > .95 ? .19+rand()*.11 : .32+rand()*.23)
      pixels.push({wet, flood, before, after, shade})
    }
  }
  return pixels
}
function measure(pixels, threshold) {
  const mask = new Uint8Array(pixels.length)
  let tp=0, fp=0, fn=0
  pixels.forEach((p,i) => {
    if (!Number.isFinite(p.before) || !Number.isFinite(p.after)) return
    if (p.before <= threshold && p.after > threshold) {
      mask[i]=1
      if (p.flood) tp++
      else fp++
    } else if (p.flood) fn++
  })
  return {mask,tp,fp,fn,ha:(tp+fp)*CELL**2/10000,iou:tp/(tp+fp+fn || 1)}
}
if (typeof module !== 'undefined') module.exports={ndwi,station,accept,scene,measure}
