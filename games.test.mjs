import test from 'node:test'
import assert from 'node:assert/strict'
import { start, moves, play, bot, resolvePair, publicBoard } from './games.mjs'
function game(mode, n = 2) {
  const g = { mode, players: Array.from({ length: n }, () => ({})) }
  start(g)
  return g
}
for (const mode of ['memory', 'war', 'president', 'eights']) {
  test(mode + ' finishes for 2–8 players and supports rematches', () => {
    for (let n = 2; n <= 8; n++)
      for (let k = 0; k < 8; k++) {
        const g = game(mode, n)
        for (let i = 0; g.phase === 'play'; i++) {
          assert.ok(i < 5000)
          if (g.extra.pause) {
            resolvePair(g)
            continue
          }
          const m = bot(g)
          assert.ok(moves(g).includes(m))
          play(g, m)
        }
        assert.ok(g.winner === null || g.players[g.winner])
        start(g)
        assert.equal(g.phase, 'play')
      }
  })
}
test('memory hides cards, blocks third flip and awards another turn', () => {
  const g = game('memory'),
    first = g.turn
  assert.ok(publicBoard(g).board.every((c) => c === 'back'))
  const match = g.extra.board.lastIndexOf(g.extra.board[0])
  play(g, '0')
  assert.throws(() => play(g, '0'))
  play(g, String(match))
  assert.deepEqual(moves(g), [])
  resolvePair(g)
  assert.equal(g.turn, first)
  assert.equal(publicBoard(g).scores[first], 1)
})
test('eights require a declared suit and prevent an illegal draw', () => {
  const g = game('eights')
  g.players[g.turn].hand = ['8♥', '4♣']
  assert.throws(() => play(g, 'draw'))
  play(g, '8♥:♦')
  assert.equal(g.extra.suit, '♦')
})
test('president must beat equal count, two beats ace, passes clear table', () => {
  const g = game('president')
  g.turn = 0
  g.players[0].hand = ['14♦', '14♣', '7♣']
  g.players[1].hand = ['2♥', '2♣', '6♥']
  play(g, '14:2')
  assert.throws(() => play(g, '2:1'))
  play(g, '2:2')
  play(g, 'pass')
  assert.equal(g.turn, 1)
  assert.deepEqual(g.extra.cards, [])
})
test('war ties are resolved by tied players only', () => {
  const g = game('war', 3)
  g.turn = 0
  g.extra.order = [0, 1, 2]
  g.players.forEach(
    (p, i) =>
      (p.hand = [
        ['8♥', '4♠'],
        ['8♣', '5♠'],
        ['7♥', '14♣'],
      ][i]),
  )
  for (let i = 0; i < 3; i++) play(g, 'flip')
  assert.deepEqual(g.extra.order, [0, 1])
  play(g, 'flip')
  play(g, 'flip')
  assert.equal(g.extra.last.winner, 1)
})
import { autoWar, chooseWar, choices, settleWar } from './games.mjs'
test('strategic war keeps 52 cards with 2–8 seats and 3 or 5 visible cards', () => {
  for (const warHand of [3, 5])
    for (let n = 2; n <= 8; n++) {
      const g = game('war', n)
      g.warHand = warHand
      for (let round = 0; g.phase === 'play'; round++) {
        assert.ok(round < 500)
        autoWar(g, false)
        assert.ok(g.extra.reveal)
        settleWar(g)
        const cards = [...g.extra.pot, ...g.players.flatMap((p) => p.hand)]
        assert.equal(cards.length, 52)
        assert.equal(new Set(cards).size, 52)
      }
    }
})
test('only tied seats play again and cannot reach their reserve', () => {
  const g = game('war', 3)
  g.warHand = 3
  g.extra.order = [0, 1, 2]
  g.players.forEach(
    (p, i) =>
      (p.hand = [
        ['4♦', '9♥', '8♦', '14♠'],
        ['9♣', '4♣'],
        ['6♠', '7♠'],
      ][i]),
  )
  assert.throws(() => chooseWar(g, 0, '14♠'))
  chooseWar(g, 0, '9♥')
  assert.throws(() => chooseWar(g, 0, '4♦'))
  chooseWar(g, 2, '7♠')
  chooseWar(g, 1, '9♣')
  settleWar(g)
  assert.deepEqual(choices(g, 0), ['4♦', '8♦', '14♠'])
  assert.deepEqual(choices(g, 2), [])
  assert.deepEqual(g.extra.order, [0, 1])
})
test('ace wins the three and both can be played immediately, reserve stays hidden', () => {
  const g = game('war')
  g.warHand = 3
  g.players[0].hand = ['14♠', '4♥', '8♣', '5♠']
  g.players[1].hand = ['3♦', '6♣', '10♥', '11♠']
  chooseWar(g, 0, '14♠')
  chooseWar(g, 1, '3♦')
  settleWar(g)
  assert.deepEqual(new Set(choices(g, 0)), new Set(['4♥', '8♣', '14♠', '3♦']))
  assert.deepEqual(choices(g, 1), ['6♣', '10♥', '11♠'])
  assert.equal(g.players[0].hand.length, 5)
  chooseWar(g, 0, '3♦')
  chooseWar(g, 1, '11♠')
  settleWar(g)
  assert.deepEqual(choices(g, 0), ['4♥', '8♣', '14♠'])
  assert.ok(choices(g, 1).includes('3♦'))
})
