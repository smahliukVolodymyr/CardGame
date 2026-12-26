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
  if (!allowHttp(req)) return res.writeHead(429, { 'Retry-After': '60' }).end()
  return handle(req, res)
})
const { allowHttp } = attachGame(server, upgrade)
server.listen(port, () => console.log('Kozyr listening on ' + port))
