const http = require('node:http')
const fs = require('node:fs')
const {station} = require('./core')
const started = Date.now()
const files = {'/sources/archive.js':'sources/archive.js','/labels.js':'labels.js','/sources/cities.js':'sources/cities.js','/brazil.js':'brazil.js','/compare.js':'compare.js','/domain/catalog.js':'domain/catalog.js','/sources/examples.js':'sources/examples.js','/sources/usgs.js':'sources/usgs.js','/earth.js':'earth.js','/events.js':'events.js','/offline.html':'offline.html','/':'index.html','/index.html':'index.html','/lab.html':'lab.html','/atlas.js':'atlas.js','/map.css':'map.css','/map.js':'map.js','/core.js':'core.js','/app.js':'app.js'}
http.createServer((req,res) => {
  req.url=req.url.split('?')[0]
  if (req.url === '/events') {
    res.writeHead(200, {'Content-Type':'text/event-stream','Cache-Control':'no-cache'})
    function send() {
      const seq = Math.floor((Date.now()-started)/2000)
      res.write('id: '+seq+'\ndata: '+JSON.stringify(station(seq))+'\n\n')
    }
    send()
    const timer = setInterval(send,2000)
    res.on('close',()=>clearInterval(timer))
  } else if (Object.hasOwn(files,req.url)) {
    res.setHeader('Content-Type', (req.url==='/map.css'?'text/css':req.url==='/'||req.url.endsWith('.html')?'text/html':'text/javascript')+'; charset=utf-8')
    res.end(fs.readFileSync(__dirname+'/'+files[req.url]))
  } else res.writeHead(404).end()
}).listen(8788,'127.0.0.1',()=>{
  console.log('http://127.0.0.1:8788')
  if(process.argv.includes('--open') && process.platform==='win32')
    require('node:child_process').execFile('explorer.exe',['http://127.0.0.1:8788'])
})




