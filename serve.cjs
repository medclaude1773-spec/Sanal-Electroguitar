const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const { spawn } = require('node:child_process')

const root = path.join(__dirname, 'www')
const serverOnly = process.argv.includes('--server-only')
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.wasm': 'application/wasm',
  '.tflite': 'application/octet-stream',
  '.binarypb': 'application/octet-stream',
  '.data': 'application/octet-stream',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png'
}

let clients = 0
let shutdownTimer = null

const server = http.createServer((req, res) => {
  const addr = `127.0.0.1:${server.address().port}`
  if (req.headers.host !== addr || req.method !== 'GET') {
    res.writeHead(403)
    res.end('Forbidden')
    return
  }
  const reqPath = decodeURIComponent((req.url || '/').split('?')[0])
  if (!serverOnly && reqPath === '/alive') {
    clients++
    if (shutdownTimer) { clearTimeout(shutdownTimer); shutdownTimer = null }
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive'
    })
    res.write(': ok\n\n')
    req.on('close', () => {
      clients--
      if (clients <= 0) {
        shutdownTimer = setTimeout(() => { server.close(); process.exit(0) }, 3000)
      }
    })
    return
  }
  const rel = reqPath === '/' ? 'index.html' : reqPath.replace(/^\/+/, '')
  const filePath = path.resolve(root, rel)
  if (!filePath.startsWith(root + path.sep) && filePath !== root) {
    res.writeHead(403)
    res.end('Forbidden')
    return
  }
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404)
      res.end('Not found')
      return
    }
    let body = data
    if (!serverOnly && rel === 'index.html') {
      body = Buffer.from(data.toString('utf8').replace('</html>', '<script>new EventSource("/alive")</script></html>'))
    }
    res.writeHead(200, {
      'Content-Type': types[path.extname(filePath)] || 'application/octet-stream',
      'X-Frame-Options': 'DENY'
    })
    res.end(body)
  })
})

const desiredPort = serverOnly ? 0 : 47321
const onListen = () => {
  const url = `http://127.0.0.1:${server.address().port}/`
  console.log('SANAL GITAR | Gitar Atolyesi', url)
  if (!fs.existsSync(path.join(root, 'mp', 'hands.js'))) {
    console.log('Uyari: www/mp/hands.js bulunamadi. Kamera el takibi icin MediaPipe dosyalarini acin.')
  }
  console.log('Bu pencereyi ders boyunca acik tut. Cikmak icin Ctrl+C veya pencereyi kapat.')
  if (serverOnly) return
  const edgePaths = ['ProgramFiles(x86)', 'ProgramFiles', 'LOCALAPPDATA']
    .map(k => process.env[k])
    .filter(Boolean)
    .map(base => path.join(base, 'Microsoft', 'Edge', 'Application', 'msedge.exe'))
    .filter(p => fs.existsSync(p))
  if (edgePaths.length) {
    spawn(edgePaths[0], ['--app=' + url], { detached: true, stdio: 'ignore' }).unref()
  } else {
    spawn('rundll32.exe', ['url.dll,FileProtocolHandler', url], { detached: true, stdio: 'ignore' }).unref()
  }
}
server.once('error', err => {
  if (err && err.code === 'EADDRINUSE' && desiredPort !== 0) {
    server.listen(0, '127.0.0.1', onListen)
  } else {
    throw err
  }
})
server.listen(desiredPort, '127.0.0.1', onListen)
