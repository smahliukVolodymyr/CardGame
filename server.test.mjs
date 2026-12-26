import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { randomUUID } from 'node:crypto'
import WebSocket from 'ws'
import { attachGame, IDLE } from './rooms.mjs'
async function fixture(t) {
  let time = 0
  const server = createServer()
  const control = attachGame(server, null, () => time)
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const host = '127.0.0.1:' + server.address().port
  t.after(() => {
    for (const ws of control.wss.clients) ws.terminate()
    server.close()
  })
  async function connect(key = randomUUID()) {
    const ws = new WebSocket('ws://' + host + '/game', { origin: 'http://' + host })
    await once(ws, 'open')
    const next = async () => JSON.parse((await once(ws, 'message'))[0])
    return {
      ws,
      key,
      next,
      call(action, id, rev, value) {
        const answer = next()
        ws.send(JSON.stringify({ action, id, key, rev, value }))
        return answer
      },
    }
  }
  return {
    connect,
    control,
    advance: (n) => {
      time += n
    },
  }
}
test('private state, push, stale action and reconnect', async (t) => {
  const { connect } = await fixture(t)
  const a = await connect(),
    b = await connect()
  const { id } = await a.call('create')
  const update = a.next()
  await b.call('join', id)
  const lobby = await update
  const pushed = b.next()
  const game = await a.call('start', id, lobby.rev)
  const other = await pushed
  assert.equal(game.players[1].hand, undefined)
  assert.equal(other.players[0].hand, undefined)
  assert.equal(other.players[1].hand.length, 6)
  const re = await connect(a.key)
  assert.deepEqual(await re.call('join', id), game)
  const mover = game.turn ? b : a
  const play = () => mover.call('move', id, game.rev, (game.turn ? other : game).moves[0])
  assert.equal((await play()).table.length, 1)
  assert.ok((await play()).error)
})
test('room creation rate, 50-room cap, expiry and reclaim', async (t) => {
  const { connect, control, advance } = await fixture(t)
  for (let i = 0; i < 50; i++) {
    if (i && i % 10 === 0) advance(61000)
    assert.ok((await (await connect()).call('create')).id)
  }
  const extra = await connect()
  assert.match((await extra.call('create')).error, /Забагато/)
  advance(61000)
  assert.match((await extra.call('create')).error, /50/)
  assert.equal(control.rooms.size, 50)
  advance(IDLE)
  control.expire()
  assert.equal(control.rooms.size, 0)
  assert.ok((await extra.call('create')).id)
})
test('message flood closes only the over-limit connection', async (t) => {
  const { connect } = await fixture(t)
  const a = await connect()
  const closed = once(a.ws, 'close')
  for (let i = 0; i < 26; i++) a.ws.send('{}')
  assert.equal((await closed)[0], 4008)
  assert.ok((await (await connect()).call('create')).id)
})
