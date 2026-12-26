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
  assert.equal(control.rooms.size, 50)
  const sockets = [...control.wss.clients].filter((s) => s.room)
  const closed = sockets.map((s) => once(s, 'close'))
  sockets.forEach((s) => s.terminate())
  await Promise.all(closed)
  advance(IDLE - 1)
  control.expire()
  assert.equal(control.rooms.size, 50)
  advance(1)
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

test('30 seconds per decision, reconnect keeps time, auto lead, take and pass', async (t) => {
  const { connect, advance, control } = await fixture(t)
  const a = await connect(),
    b = await connect()
  const { id } = await a.call('create')
  const lobby = await b.call('join', id)
  const state = await a.call('start', id, lobby.rev)
  const room = control.rooms.get(id)
  assert.equal(state.remaining, 30000)
  room.players[room.turn].hand = ['7♠', '7♥', '9♦']
  room.trump = '♦'
  advance(29999)
  const re = await connect(a.key)
  assert.equal((await re.call('join', id)).remaining, 1)
  control.timeout(room)
  assert.equal(room.table.length, 0)
  advance(1)
  control.timeout(room)
  assert.equal(room.table.length, 1)
  assert.equal(room.turn, room.d)
  advance(30000)
  control.timeout(room)
  assert.equal(room.taking, true)
  assert.equal(room.turn, room.a)
  advance(30000)
  control.timeout(room)
  assert.equal(room.table.length, 0)
  assert.equal(room.rev, state.rev + 3)
})
test('guests see changes of game and cannot reveal hidden cards', async (t) => {
  const { connect } = await fixture(t)
  const a = await connect(),
    b = await connect()
  const { id } = await a.call('create')
  const update = a.next()
  const lobby = await b.call('join', id)
  await update
  assert.ok((await b.call('mode', id, lobby.rev, 'war')).error)
  const push = b.next()
  const selected = await a.call('mode', id, lobby.rev, 'memory')
  assert.equal((await push).mode, 'memory')
  const state = await a.call('start', id, selected.rev)
  assert.ok(state.board.board.every((c) => c === 'back'))
  assert.equal(state.extra, undefined)
  assert.equal(state.players[1].hand, undefined)
})
test('war accepts concurrent picks, hides cards and preserves the clock', async (t) => {
  const { connect, advance } = await fixture(t)
  const a = await connect(),
    b = await connect()
  const { id } = await a.call('create', null, null, { mode: 'war' })
  const update = a.next()
  await b.call('join', id)
  const pushed = b.next()
  const game = await a.call('start', id, (await update).rev)
  const other = await pushed
  assert.equal(game.moves.length, 3)
  assert.equal(game.remaining, 15000)
  advance(5000)
  const ready = b.next()
  const chosen = await a.call('move', id, game.rev, game.moves[1])
  const hidden = await ready
  assert.equal(chosen.board.selected, game.moves[1])
  assert.equal(hidden.remaining, 10000)
  assert.ok(!JSON.stringify(hidden).includes(game.moves[1]))
  assert.equal(hidden.board.shown.length, 0)
  const re = await connect(a.key)
  assert.deepEqual(await re.call('join', id), chosen)
  const result = await b.call('move', id, game.rev, other.moves[0])
  assert.equal(result.board.shown.length, 2)
  assert.equal(result.remaining, null)
})
test('15 seconds expires all outstanding choices in one reveal', async (t) => {
  const { connect, advance, control } = await fixture(t)
  const a = await connect()
  const lobby = await a.call('create', null, null, { mode: 'war', warHand: 5 })
  const added = await a.call('bot', lobby.id, lobby.rev)
  const game = await a.call('start', lobby.id, added.rev)
  assert.equal(game.moves.length, 5)
  const update = a.next()
  advance(15000)
  control.timeout(control.rooms.get(lobby.id))
  assert.equal((await update).board.shown.length, 2)
})
