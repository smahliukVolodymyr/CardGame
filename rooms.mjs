import { strategic, choices, chooseWar, autoWar, settleWar } from './games.mjs'
import { WebSocketServer, WebSocket } from 'ws'
import { randomUUID } from 'node:crypto'
import { start, play, moves, bot, modes, publicBoard, resolvePair } from './games.mjs'
export const IDLE = 5 * 60 * 1000
export const TURN = 30000
export function attachGame(server, upgrade, now = Date.now) {
  const rooms = new Map(),
    buckets = new Map()
  const address = (req) =>
    process.env.RENDER && req.headers['x-forwarded-for']
      ? String(req.headers['x-forwarded-for']).split(',').at(-1).trim()
      : req.socket.remoteAddress
  const wss = new WebSocketServer({ noServer: true, maxPayload: 2048 })
  function allowed(key, max, period) {
    const time = now()
    if (!buckets.has(key) || time >= buckets.get(key).until)
      buckets.set(key, { until: time + period, count: 0 })
    return ++buckets.get(key).count <= max
  }
  function expire() {
    for (const [id, g] of rooms)
      if (g.emptySince != null && now() - g.emptySince >= IDLE) {
        rooms.delete(id)
        clearTimeout(g.timer)
        clearTimeout(g.cleanup)
        for (const ws of wss.clients) if (ws.room === g) ws.close(4004, 'expired')
      }
    for (const [key, b] of buckets) if (now() >= b.until) buckets.delete(key)
  }
  const tick = setInterval(() => {
    expire()
    for (const ws of wss.clients) {
      if (!ws.alive) {
        ws.terminate()
        continue
      }
      ws.alive = false
      ws.ping()
    }
  }, 30000)
  tick.unref()
  server.on('close', () => {
    clearInterval(tick)
    for (const g of rooms.values()) {
      clearTimeout(g.timer)
      clearTimeout(g.cleanup)
    }
    wss.close()
  })
  server.on('upgrade', (req, socket, head) => {
    if (req.url !== '/game') {
      if (upgrade && req.url?.startsWith('/_next/')) return upgrade(req, socket, head)
      return socket.destroy()
    }
    const origin = req.headers.origin
    if (!['https://', 'http://'].some((proto) => origin === proto + req.headers.host))
      return socket.destroy()
    const ip = address(req)
    if (!allowed('connect:' + ip, 60, 60000) || wss.clients.size >= 600) return socket.destroy()
    wss.handleUpgrade(req, socket, head, (ws) => {
      ws.alive = true
      ws.on('close', () => {
        const g = ws.room
        if (!g || !rooms.has(g.id)) return
        if (
          [...wss.clients].some(
            (other) => other !== ws && other.room === g && other.readyState === WebSocket.OPEN,
          )
        )
          return
        g.emptySince = now()
        clearTimeout(g.cleanup)
        g.cleanup = setTimeout(expire, IDLE)
        g.cleanup.unref()
      })
      ws.on('error', () => ws.terminate())
      ws.on('pong', () => (ws.alive = true))
      const connection = randomUUID()
      ws.on('message', (raw) => {
        if (!allowed(connection, 25, 5000)) return ws.close(4008, 'rate')
        try {
          const input = JSON.parse(raw.toString())
          if (
            !input?.action ||
            typeof input.action !== 'string' ||
            (input.action === 'move' && typeof input.value !== 'string')
          )
            throw Error('Дія недоступна')
          if (input.action === 'create' && !allowed('create:' + ip, 10, 60000))
            throw Error('Забагато запитів')
          if (
            ws.room &&
            (ws.room.id !== input.id || ws.key !== input.key || input.action === 'create')
          )
            throw Error('Дія недоступна')
          const { g, me } = request(input)
          if (!ws.room || input.action === 'join') publish(ws, g, me)
          clearTimeout(g.cleanup)
          g.emptySince = null
          ws.room = g
          ws.key = input.key
        } catch (e) {
          ws.send(
            JSON.stringify({
              error:
                !(e instanceof Error) || e instanceof SyntaxError || e instanceof TypeError
                  ? 'Дія недоступна'
                  : e.message,
            }),
          )
        }
      })
    })
  })
  function publish(ws, g, me) {
    if (ws.readyState !== WebSocket.OPEN) return
    if (ws.bufferedAmount > 65536) return ws.terminate()
    ws.send(JSON.stringify(view(g, me)))
  }
  function scheduleWar(g) {
    const x = g.extra
    if (x.reveal) {
      g.timer = setTimeout(() => {
        settleWar(g)
        advance(g)
      }, 2400)
      return
    }
    if (x.pickStart == null) {
      x.pickStart = now()
      x.firstRev = g.rev
    }
    g.deadline = x.pickStart + 15000
    const bots = x.order.some((i) => g.players[i].bot && !x.picks[i])
    const due = bots ? x.pickStart + 1150 : g.deadline
    g.timer = setTimeout(
      () => {
        if (!rooms.has(g.id)) return
        autoWar(g, now() < g.deadline)
        advance(g)
      },
      Math.max(0, due - now()),
    )
  }
  function advance(g) {
    clearTimeout(g.timer)
    g.rev++
    g.deadline = null
    if (g.phase === 'play' && strategic(g)) scheduleWar(g)
    else if (g.phase === 'play') {
      const reveal = g.extra?.pause
      const automatic = reveal || g.players[g.turn].bot
      const delay = automatic ? (g.battle ? 2200 : 1350) : TURN
      if (!automatic) g.deadline = now() + delay
      const revision = g.rev
      g.timer = setTimeout(() => {
        if (!rooms.has(g.id) || revision !== g.rev) return
        if (automatic) {
          if (reveal) resolvePair(g)
          else play(g, bot(g))
          advance(g)
        } else timeout(g)
      }, delay)
    }
    for (const ws of wss.clients)
      if (ws.room === g) {
        const me = g.players.findIndex((p) => p.key === ws.key)
        if (me >= 0) publish(ws, g, me)
      }
  }
  function timeout(g) {
    if (g.deadline == null || now() < g.deadline) return
    if (strategic(g)) {
      autoWar(g, false)
      advance(g)
      return
    }
    const move =
      g.mode !== 'durak' ? bot(g) : g.turn === g.d ? 'take' : g.table.length ? 'pass' : bot(g)
    play(g, move)
    advance(g)
  }
  function request({ id, key, name, icon, action, value, rev }) {
    if (typeof key !== 'string' || !/^[-a-f0-9]{36}$/.test(key)) throw Error('Оновіть сторінку')
    if (action === 'create') {
      expire()
      if (rooms.size >= 50) throw Error('Усі 50 кімнат зайняті')
      id = randomUUID()
      rooms.set(id, {
        id,
        warHand: [0, 3, 5].includes(value?.warHand) ? value.warHand : 3,
        mode: modes.includes(value?.mode) ? value.mode : 'durak',
        size: [36, 52, 102].includes(value?.size) ? value.size : 0,
        noTrump: value?.noTrump === true,
        transfer: value?.transfer === true,
        players: [],
        phase: 'lobby',
        rev: 0,
        emptySince: null,
      })
      action = 'join'
    }
    const g = rooms.get(id)
    if (!g) throw Error('Кімната вже закрита')
    timeout(g)
    let me = g.players.findIndex((p) => p.key === key)
    if (me < 0) {
      if (action !== 'join' || g.phase !== 'lobby' || g.players.length >= 8)
        throw Error('Гра вже почалася або вільних місць немає')
      me = g.players.length
      g.players.push({
        key,
        icon: Number.isInteger(icon) && icon >= 0 && icon < 8 ? icon : me,
        name: String(name || 'Гравець ' + (me + 1)).slice(0, 18),
        hand: [],
      })
      advance(g)
    } else if (action && action !== 'join') {
      const picking = g.phase === 'play' && strategic(g) && action === 'move'
      if (
        rev !== g.rev &&
        !(picking && Number.isInteger(rev) && rev >= g.extra.firstRev && rev < g.rev)
      )
        throw Error('Стіл змінився. Повторіть дію')
      if (picking) chooseWar(g, me, value)
      else if (g.phase === 'play' && me === g.turn && action === 'move') play(g, value)
      else if (me === 0 && g.phase !== 'play') {
        if (action === 'bot' && g.phase === 'lobby' && g.players.length < 8)
          g.players.push({ bot: true, name: 'Бот ' + g.players.length, hand: [] })
        else if (
          action === 'remove' &&
          g.phase === 'lobby' &&
          Number.isInteger(value) &&
          g.players[value]?.bot
        )
          g.players.splice(value, 1)
        else if (action === 'mode' && g.phase === 'lobby' && modes.includes(value)) g.mode = value
        else if (
          action === 'warHand' &&
          g.phase === 'lobby' &&
          g.mode === 'war' &&
          [0, 3, 5].includes(value)
        )
          g.warHand = value
        else if (action === 'size' && [0, 36, 52, 102].includes(value)) g.size = value
        else if (action === 'transfer' || action === 'noTrump') g[action] = !g[action]
        else if (action === 'start' && g.players.length >= 2) start(g)
        else if (action === 'reset' && g.phase === 'end') {
          g.phase = 'lobby'
          for (const k of [
            'turn',
            'deck',
            'battle',
            'extra',
            'table',
            'winner',
            'result',
            'trump',
            'a',
            'd',
            'passed',
            'limit',
            'taking',
            'discard',
          ])
            delete g[k]
          g.players.forEach((p) => (p.hand = []))
        } else throw Error('Дія недоступна')
      } else throw Error('Дія недоступна')
      advance(g)
    }

    return { g, me }
  }
  function view(g, me) {
    const { players, deck, extra, emptySince, cleanup, timer, deadline, ...state } = g
    return {
      ...state,
      board:
        strategic(g) && extra ? { ...publicBoard(g), selected: extra.picks[me] } : publicBoard(g),
      remaining: deadline == null ? null : Math.max(0, deadline - now()),
      me,
      players: players.map(({ name, bot, hand, icon, draw }, i) => ({
        name,
        bot,
        icon,
        draw,
        count: hand.length,
        hand:
          i !== me
            ? undefined
            : g.mode !== 'war'
              ? hand
              : strategic(g)
                ? hand.slice(0, g.warHand - (extra?.reveal && extra.order.includes(me) ? 1 : 0))
                : undefined,
      })),
      stock: deck?.length,
      bottom: g.noTrump ? undefined : deck?.[0],
      moves:
        g.phase !== 'play' ? [] : strategic(g) ? choices(g, me) : g.turn === me ? moves(g) : [],
    }
  }

  return {
    timeout,
    expire,
    rooms,
    wss,
    allowHttp: (req) => allowed('http:' + address(req), 240, 60000),
  }
}
