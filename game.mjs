import { randomInt } from 'node:crypto'
export const suit = (c) => c.slice(-1)
const rank = (c) => parseInt(c)
const next = (g, i) => (i + 1) % g.players.length
function live(g, i) {
  while (!g.players[i].hand.length) i = next(g, i)
  return i
}
const repetitions = new WeakMap()
function round(g, i) {
  const left = g.players.filter((p) => p.hand.length)
  if (left.length < 2) {
    g.phase = 'end'
    g.result = left.length ? 'Програв ' + left[0].name : 'Нічия'
    return
  }
  g.a = g.turn = live(g, i)
  g.d = live(g, next(g, g.a))
  g.limit = Math.min(6, g.players[g.d].hand.length)
  g.taking = false
  g.passed = []
  if (!g.deck.length) {
    const history = repetitions.get(g)
    if (!history) return
    const state = JSON.stringify([g.a, ...g.players.map((p) => [...p.hand].sort())])
    const count = (history.get(state) || 0) + 1
    history.set(state, count)
    if (count >= 3) {
      g.phase = 'end'
      g.result = 'Нічия'
    }
  }
}
export function start(g) {
  repetitions.set(g, new Map())
  const deck = []
  for (
    let i =
      g.size === 102 || g.size === 52 || g.players.length > 6 || (!g.size && g.players.length > 4)
        ? 2
        : 6;
    i <= 14;
    i++
  )
    for (const s of '♠♥♦♣') deck.push(i + s)
  if (g.size === 102)
    deck.push(
      ...deck.filter((c) => rank(c) < 14).map((c) => c.slice(0, -1) + '.' + suit(c)),
      '15★',
      '15☆',
    )
  for (let i = deck.length - 1; i; i--) {
    const j = randomInt(i + 1)
    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }
  while (rank(deck[0]) === 15) deck.push(deck.shift())
  Object.assign(g, {
    phase: 'play',
    battle: null,
    deck,
    trump: g.noTrump ? null : suit(deck[0]),
    table: [],
    discard: 0,
    result: '',
  })
  let first = randomInt(g.players.length),
    low = 15
  g.players.forEach((p, i) => {
    p.draw = 0
    p.hand = deck.splice(-6)
    for (const c of p.hand)
      if (suit(c) === g.trump && rank(c) < low) {
        first = i
        low = rank(c)
      }
  })
  round(g, first)
}
export function isTrump(c, trump) {
  if (!trump) return false
  if (rank(c) === 15) return (suit(c) === '☆') === '♥♦'.includes(trump)
  return suit(c) === trump
}
export function beats(c, target, trump) {
  const high = isTrump(c, trump),
    low = isTrump(target, trump)
  if (high !== low) return high
  if (rank(target) === 15) return false
  return rank(c) === 15 || (suit(c) === suit(target) && rank(c) > rank(target))
}
export function moves(g) {
  const hand = g.players[g.turn].hand
  const cards = g.table.flat()
  if (g.turn !== g.d) {
    const actions = hand.filter((c) => !cards.length || cards.some((x) => rank(c) === rank(x)))
    return cards.length ? [...actions, 'pass'] : actions
  }
  const target = g.table.findLast((pair) => pair.length === 1)[0]
  const actions = hand.filter((c) => beats(c, target, g.trump))
  const to = live(g, next(g, g.d))
  if (
    rank(target) < 15 &&
    to !== g.d &&
    g.transfer &&
    cards.length === g.table.length &&
    cards.length < Math.min(6, g.players[to].hand.length)
  )
    actions.push(...hand.filter((c) => rank(c) === rank(target)).map((c) => '>' + c))
  return [...actions, 'take']
}
function finish(g) {
  g.battle = { table: g.table, taker: g.taking ? g.d : null }
  const cards = g.table.flat()
  if (g.taking) g.players[g.d].hand.push(...cards)
  else g.discard += cards.length
  g.table = []
  const order = [g.a]
  for (let i = next(g, g.a); i !== g.a; i = next(g, i)) if (i !== g.d) order.push(i)
  for (const i of [...order, g.d]) {
    const h = g.players[i].hand
    const before = h.length
    while (h.length < 6 && g.deck.length) h.push(g.deck.pop())
    g.players[i].draw = h.length - before
  }
  round(g, g.taking ? next(g, g.d) : g.d)
}
export function play(g, m) {
  if (!moves(g).includes(m)) throw Error('Недоступний хід')
  g.battle = null
  if (m === 'take') g.taking = true
  else if (m === 'pass') g.passed.push(g.turn)
  else {
    const h = g.players[g.turn].hand
    const c = h.splice(h.indexOf(m.replace('>', '')), 1)[0]
    if (m.startsWith('>')) {
      g.table.push([c])
      g.a = g.d
      g.turn = g.d = live(g, next(g, g.d))
      g.limit = Math.min(6, g.players[g.d].hand.length)
      return
    }
    if (g.turn === g.d) {
      g.table.findLast((pair) => pair.length === 1).push(c)
      if (g.table.some((pair) => pair.length === 1)) return
    } else {
      g.table.push([c])
      if (!g.taking) {
        g.turn = g.d
        return
      }
    }
  }
  if (g.table.length < g.limit) {
    let i = g.a
    do {
      if (i !== g.d && !g.passed.includes(i) && g.players[i].hand.length) {
        g.turn = i
        if (moves(g).length > 1) return
        g.passed.push(i)
      }
      i = next(g, i)
    } while (i !== g.a)
  }
  finish(g)
}
export function bot(g) {
  const cost = (c) => rank(c.replace('>', '')) + (isTrump(c, g.trump) ? 20 : 0)
  return moves(g).sort((a, b) => (cost(a) || 99) - (cost(b) || 99))[0]
}
