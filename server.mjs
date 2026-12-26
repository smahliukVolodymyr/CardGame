import { createServer } from 'node:http'
import next from 'next'
import { attachGame } from './rooms.mjs'
const dev = process.argv.includes('--dev')
const port = Number(process.env.PORT || 3000)
const app = next({ dev, port, webpack: true })
await app.prepare()
const handle = app.getRequestHandler()
const upgrade = app.getUpgradeHandler()
const server = createServer((req, res) => {
  if (req.url === '/healthz') return res.writeHead(200, { 'Content-Type': 'text/plain' }).end('ok')
  res.setHeader('Referrer-Policy', 'no-referrer')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader(
    'Content-Security-Policy',
    "frame-ancestors 'none'; object-src 'none'; base-uri 'self'",
  )
  if (!allowHttp(req)) return res.writeHead(429, { 'Retry-After': '60' }).end()
  return handle(req, res)
})
const { allowHttp } = attachGame(server, upgrade)
server.listen(port, () => console.log('Kozyr listening on ' + port))
