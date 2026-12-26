import { randomInt } from 'node:crypto'
import * as durak from './game.mjs'
export const modes = ['durak', 'war', 'eights', 'memory', 'president']
const suits = [...'♠♥♦♣']
const suit = (c) => c.at(-1)
const rank = (c) => parseInt(c)
const power = (c) => (rank(c) === 2 ? 15 : rank(c))
function shuffle(cards) {
  for (let i = cards.length - 1; i > 0; i--) {
    const j = randomInt(i + 1)
    ;[cards[i], cards[j]] = [cards[j], cards[i]]
  }
  return cards
}
function end(g, winner) {
  g.phase = 'end'
  g.winner = winner
}
function most(g, values) {
  const best = Math.max(...values)
  end(g, values.filter((x) => x === best).length === 1 ? values.indexOf(best) : null)
}
function next(g, eligible = () => true) {
  for (let i = 0; i < g.players.length; i++) {
    g.turn = (g.turn + 1) % g.players.length
    if (eligible(g.turn)) return
  }
}
export function start(g) {
  if (g.mode === 'durak') return durak.start(g)
  const pack = shuffle(Array.from({ length: 52 }, (_, i) => 2 + Math.floor(i / 4) + suits[i % 4]))
  g.phase = 'play'
  g.turn = randomInt(g.players.length)
  g.winner = null
  g.players.forEach((p) => (p.hand = []))
  const x = (g.extra = { cards: [], scores: g.players.map(() => 0) })
  if (g.mode === 'memory') {
    const pairs = pack.slice(0, 12)
    Object.assign(x, { board: shuffle([...pairs, ...pairs]), open: [], known: {}, pause: false })
  } else if (g.mode === 'eights') {
    for (const p of g.players) p.hand = pack.splice(-5)
    const top = pack.splice(
      pack.findIndex((c) => rank(c) !== 8),
      1,
    )[0]
    Object.assign(x, { stock: pack, cards: [top], suit: suit(top), passes: 0 })
  } else if (g.mode === 'war') {
    const size = Math.floor(52 / g.players.length)
    for (const p of g.players) p.hand = pack.splice(-size)
    Object.assign(x, {
      pot: pack,
      round: 1,
      order: g.players.map((_, i) => (g.turn + i) % g.players.length),
      shown: [],
      picks: {},
      reveal: false,
      pickStart: null,
      last: null,
    })
  } else {
    for (let i = 0; i < pack.length; i++)
      g.players[(g.turn + i) % g.players.length].hand.push(pack[i])
    Object.assign(x, { passed: [], leader: g.turn })
  }
}
export function moves(g) {
  if (g.mode === 'durak') return durak.moves(g)
  const x = g.extra,
    h = g.players[g.turn].hand
  if (g.mode === 'war') return ['flip']
  if (g.mode === 'memory')
    return x.pause ? [] : x.board.flatMap((c, i) => (c && !x.open.includes(i) ? [String(i)] : []))
  if (g.mode === 'eights') {
    const valid = h.flatMap((c) =>
      rank(c) === 8
        ? suits.map((s) => c + ':' + s)
        : suit(c) === x.suit || rank(c) === rank(x.cards.at(-1))
          ? [c]
          : [],
    )
    return valid.length ? valid : ['draw']
  }
  const size = x.cards.length
  const valid = size ? ['pass'] : []
  for (const r of new Set(h.map(rank))) {
    const group = h.filter((c) => rank(c) === r)
    if (size && power(group[0]) <= power(x.cards[0])) continue
    for (let i = 1; i <= group.length; i++) if (!size || size === i) valid.push(r + ':' + i)
  }
  return valid
}
function war(g) {
  const x = g.extra
  if (!x.shown.length) x.last = null
  const c = g.players[g.turn].hand.shift()
  x.pot.push(c)
  x.shown.push({ seat: g.turn, card: c })
  x.order.shift()
  if (x.order.length) {
    g.turn = x.order[0]
    return
  }
  resolveWar(g)
}
function resolveWar(g) {
  const x = g.extra
  const high = Math.max(...x.shown.map((a) => rank(a.card)))
  const tied = x.shown.filter((a) => rank(a.card) === high).map((a) => a.seat)
  const live = (i) => g.players[i].hand.length > 0
  const contenders = tied.filter(live)
  x.last = { shown: x.shown, winner: null }
  x.shown = []
  if (tied.length > 1 && contenders.length > 1) {
    x.order = contenders
    g.turn = contenders[0]
    return
  }
  const winner = contenders[0] ?? tied[0]
  if (tied.length > 1 && !contenders.length) {
    const remaining = g.players.map((_, i) => i).filter(live)
    if (!remaining.length) return end(g, null)
    x.order = remaining
    g.turn = remaining[0]
    return
  }
  x.last.winner = winner
  if (strategic(g)) {
    // The visible prefix is playable. Keep the reserve behind the winnings.
    const hand = g.players[winner].hand
    const at = x.visible[winner]
    hand.splice(at, 0, ...x.pot)
    x.visible[winner] += x.pot.length
    x.last.collected = x.pot.length
  } else g.players[winner].hand.push(...shuffle(x.pot))
  x.pot = []
  const active = g.players.map((_, i) => i).filter(live)
  if (active.length === 1) return end(g, winner)
  if (x.round >= 100)
    return most(
      g,
      g.players.map((p) => p.hand.length),
    )
  x.round++
  g.turn = winner
  x.order = [winner, ...active.filter((i) => i !== winner)]
}
function eights(g, m) {
  const x = g.extra,
    h = g.players[g.turn].hand
  if (m === 'draw') {
    if (!x.stock.length && x.cards.length > 1)
      x.stock = shuffle(x.cards.splice(0, x.cards.length - 1))
    if (x.stock.length) {
      h.push(x.stock.pop())
      x.passes = 0
    } else if (++x.passes >= g.players.length)
      return most(
        g,
        g.players.map((p) => -p.hand.length),
      )
  } else {
    const [c, s] = m.split(':')
    x.cards.push(c)
    h.splice(h.indexOf(c), 1)
    x.suit = s || suit(c)
    x.passes = 0
    if (!h.length) return end(g, g.turn)
  }
  next(g)
}
function president(g, m) {
  const x = g.extra,
    h = g.players[g.turn].hand
  if (m === 'pass') x.passed.push(g.turn)
  else {
    const [r, n] = m.split(':').map(Number)
    x.cards = h.filter((c) => rank(c) === r).slice(0, n)
    g.players[g.turn].hand = h.filter((c) => !x.cards.includes(c))
    if (!g.players[g.turn].hand.length) return end(g, g.turn)
    x.leader = g.turn
  }
  next(g, (i) => !x.passed.includes(i))
  if (g.turn === x.leader) {
    x.cards = []
    x.passed = []
  }
}
export function resolvePair(g) {
  const x = g.extra
  const [a, b] = x.open
  if (x.board[a] === x.board[b]) {
    x.board[a] = x.board[b] = null
    delete x.known[a]
    delete x.known[b]
    x.scores[g.turn]++
    if (!x.board.some(Boolean)) most(g, x.scores)
  } else next(g)
  x.pause = false
  x.open = []
}
export function play(g, m) {
  if (g.mode === 'durak') return durak.play(g, m)
  if (!moves(g).includes(m)) throw Error('Недоступний хід')
  if (g.mode === 'war') return war(g)
  if (g.mode === 'eights') return eights(g, m)
  if (g.mode === 'president') return president(g, m)
  const x = g.extra
  x.open.push(+m)
  x.known[m] = x.board[m]
  x.pause = x.open.length === 2
}
export function bot(g) {
  if (g.mode === 'durak') return durak.bot(g)
  const options = moves(g)
  if (g.mode === 'memory') {
    const x = g.extra
    const target = options.find(
      (i) =>
        x.known[i] &&
        (x.open.length
          ? x.known[i] === x.known[x.open[0]]
          : options.some((j) => i !== j && x.known[i] === x.known[j])),
    )
    return target ?? options.find((i) => !x.known[i]) ?? options[randomInt(options.length)]
  }
  if (g.mode === 'president')
    return (
      options
        .filter((m) => m !== 'pass')
        .sort((a, b) => power(a) - power(b) || +b.split(':')[1] - a.split(':')[1])[0] || 'pass'
    )
  return options.find((m) => rank(m) !== 8) || options[randomInt(options.length)]
}
export function publicBoard(g) {
  if (g.extra && strategic(g)) return warView(g)
  const x = g.extra
  if (!x) return
  switch (g.mode) {
    case 'memory':
      return {
        scores: x.scores,
        board: x.board.map((c, i) => (x.open.includes(i) ? c : c ? 'back' : null)),
        pause: x.pause,
      }
    case 'war':
      return {
        round: x.round,
        pot: x.pot.length,
        shown: x.last?.shown ?? x.shown,
        last: x.last?.winner,
      }
    case 'eights':
      return {
        top: x.cards.at(-1),
        suit: x.suit,
        stock: x.stock.length,
        canDraw: x.stock.length > 0 || x.cards.length > 1,
      }
    case 'president':
      return { cards: x.cards, passed: x.passed, leader: x.leader }
  }
}

export function strategic(g) {
  return g.mode === 'war' && g.warHand > 0
}
export function playableWarHand(g, seat) {
  return g.players[seat].hand.slice(0, g.extra?.visible?.[seat] ?? g.warHand)
}
export function choices(g, seat) {
  const x = g.extra
  if (!x.order.includes(seat) || x.picks[seat] || x.reveal) return []
  return playableWarHand(g, seat)
}
export function chooseWar(g, seat, card) {
  if (!choices(g, seat).includes(card)) throw Error('Недоступний хід')
  const x = g.extra
  x.picks[seat] = card
  if (!x.order.every((i) => x.picks[i])) return
  x.reveal = true
  x.visible ??= g.players.map((p) => Math.min(p.hand.length, g.warHand))
  for (const i of x.order) {
    const c = x.picks[i]
    const hand = g.players[i].hand
    x.visible[i]--
    hand.splice(hand.indexOf(c), 1)
    x.pot.push(c)
    x.shown.push({ seat: i, card: c })
  }
}
export function autoWar(g, botsOnly) {
  for (const i of g.extra.order) {
    if (botsOnly && !g.players[i].bot) continue
    const hand = choices(g, i)
    if (hand.length) chooseWar(g, i, hand[randomInt(hand.length)])
  }
}
export function settleWar(g) {
  const x = g.extra
  if (!x.reveal) throw Error('Недоступний хід')
  x.picks = {}
  x.reveal = false
  x.pickStart = null
  resolveWar(g)
  x.visible = x.visible.map((count, i) =>
    Math.min(g.players[i].hand.length, Math.max(count, g.warHand)),
  )
}
export function warView(g) {
  const x = g.extra
  const high = Math.max(...x.shown.map((a) => rank(a.card)))
  const top = x.shown.filter((a) => rank(a.card) === high).map((a) => a.seat)
  return {
    round: x.round,
    pot: x.pot.length,
    order: x.order,
    ready: Object.keys(x.picks).map(Number),
    shown: x.shown,
    reveal: x.reveal,
    top,
    duel: !!x.last && x.last.winner === null,
    previous: x.last?.winner,
    collected: x.last?.collected,
  }
}
