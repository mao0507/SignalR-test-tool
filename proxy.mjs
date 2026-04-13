/**
 * SignalR CORS Proxy Server
 *
 * 用途：當目標 Server 未設定 CORS 時，透過此 proxy 轉發請求。
 * 啟動：npm run proxy
 * 預設監聽：http://localhost:8765
 *
 * 工具中的自訂 URL 填：http://localhost:8765
 */

import http from 'http'
import httpProxy from 'http-proxy'

const PROXY_PORT = 8765

const proxy = httpProxy.createProxyServer({
  secure: false,        // 忽略 SSL 憑證錯誤
  changeOrigin: true,   // 修改 Origin header
  ws: true,             // 支援 WebSocket
})

proxy.on('error', (err, req, res) => {
  console.error('[proxy error]', err.message)
  if (res && !res.headersSent) {
    res.writeHead(502, { 'Content-Type': 'text/plain' })
    res.end(`Proxy error: ${err.message}`)
  }
})

// 修改 response header，允許瀏覽器接收跨域回應
proxy.on('proxyRes', (proxyRes) => {
  proxyRes.headers['access-control-allow-origin'] = '*'
  proxyRes.headers['access-control-allow-headers'] = '*'
  proxyRes.headers['access-control-allow-methods'] = '*'
  delete proxyRes.headers['access-control-allow-credentials']
})

const server = http.createServer((req, res) => {
  // 取得目標 URL（從 query string 或固定 target）
  const target = getTarget(req)
  if (!target) {
    res.writeHead(400, { 'Content-Type': 'text/plain' })
    res.end('Missing ?_target= query parameter or set PROXY_TARGET env variable')
    return
  }

  // OPTIONS preflight：直接回 200
  if (req.method === 'OPTIONS') {
    res.writeHead(200, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': '*',
      'Access-Control-Allow-Methods': '*',
    })
    res.end()
    return
  }

  proxy.web(req, res, { target, changeOrigin: true })
})

// WebSocket upgrade（SignalR 連線用）
server.on('upgrade', (req, socket, head) => {
  const target = getTarget(req)
  if (!target) {
    socket.destroy()
    return
  }
  // HTTP target → WS target
  const wsTarget = target.replace(/^http/, 'ws')
  proxy.ws(req, socket, head, { target: wsTarget, changeOrigin: true })
})

function getTarget(req) {
  // 優先使用環境變數
  if (process.env.PROXY_TARGET) return process.env.PROXY_TARGET

  // 從 query string 取得：?_target=https://xxx.com
  const url = new URL(req.url, `http://localhost:${PROXY_PORT}`)
  const t = url.searchParams.get('_target')
  if (t) return t

  return null
}

server.listen(PROXY_PORT, () => {
  console.log(`\n✓ SignalR Proxy running on http://localhost:${PROXY_PORT}`)
  console.log('\nUsage:')
  console.log('  PROXY_TARGET=https://your-server.com node proxy.mjs')
  console.log('  or set 自訂 URL in the tool to: http://localhost:8765?_target=https://your-server.com\n')
})
