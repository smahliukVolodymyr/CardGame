import test from 'node:test'
import assert from 'node:assert/strict'
import { start, play, bot } from './game.mjs'
for (let n = 2; n <= 8; n++)
  for (const transfer of [false, true]) {
    test(n + ' players transfer=' + transfer, () => {
      for (let k = 0; k < 20; k++) {
        const g = { players: Array.from({ length: n }, (_, i) => ({ name: String(i) })), transfer }
        start(g)
        const size = n > 4 ? 52 : 36
        assert.equal(g.deck.length, size - 6 * n)
        for (let i = 0; g.phase === 'play'; i++) {
          assert.ok(i < 5000)
          const cards = [...g.deck, ...g.table.flat(), ...g.players.flatMap((p) => p.hand)]
          assert.equal(new Set(cards).size + g.discard, size)
          play(g, bot(g))
        }
      }
    })
  }
test('throw-ins follow seats, skip defender and respect pass even after take', () => {
  const g = {
    phase: 'play',
    a: 0,
    d: 1,
    turn: 0,
    deck: [],
    trump: '♦',
    table: [],
    passed: [],
    limit: 4,
    players: [['6♠', '6♥'], ['7♠', '8♣', '9♣', '10♣'], ['7♥'], ['6♣']].map((hand) => ({ hand })),
  }
  play(g, '6♠')
  play(g, '7♠')
  assert.equal(g.turn, 0)
  play(g, 'pass')
  assert.equal(g.turn, 2)
  play(g, '7♥')
  play(g, 'take')
  assert.equal(g.turn, 3)
  play(g, '6♣')
  assert.equal(g.players[1].hand.length, 7)
  assert.equal(g.table.length, 0)
})
test('transfer shifts defense and caps the number of attacks', () => {
  const g = {
    phase: 'play',
    a: 0,
    d: 1,
    turn: 0,
    deck: [],
    trump: '♦',
    table: [],
    passed: [],
    limit: 3,
    transfer: true,
    players: [
      ['6♠', '6♥'],
      ['6♣', '8♣', '9♣'],
      ['7♥', '7♣'],
    ].map((hand) => ({ hand })),
  }
  play(g, '6♠')
  play(g, '>6♣')
  assert.equal(g.d, 2)
  assert.equal(g.limit, 2)
  play(g, 'take')
  assert.equal(g.table.length, 0)
})
test('double deck has 4 aces, 2 jokers, distinct copies and a normal trump', () => {
  for (let k = 0; k < 40; k++) {
    const g = { size: 102, players: Array.from({ length: 8 }, () => ({})), transfer: true }
    start(g)
    const cards = g.deck.concat(...g.players.map((p) => p.hand))
    assert.equal(cards.length, 102)
    assert.equal(new Set(cards).size, 102)
    assert.equal(cards.filter((c) => parseInt(c) === 14).length, 4)
    assert.equal(cards.filter((c) => parseInt(c) === 15).length, 2)
    assert.ok('♠♥♦♣'.includes(g.trump))
    for (let i = 0; g.phase === 'play'; i++) {
      assert.ok(i < 5000)
      play(g, bot(g))
    }
  }
})
import { beats } from './game.mjs'
test('joker strength follows trump colour and no-trump mode', () => {
  assert.ok(beats('6♥', '15★', '♥'))
  assert.ok(!beats('14♥', '15☆', '♥'))
  assert.ok(beats('15☆', '14♥', '♥'))
  assert.ok(!beats('15★', '6♥', '♥'))
  assert.ok(beats('2♣', '15☆', '♣'))
  assert.ok(beats('15★', '15☆', '♠'))
  assert.ok(!beats('15★', '15☆', null))
  assert.ok(beats('15☆', '14♦', null))
  assert.ok(!beats('6♣', '15☆', null))
  assert.ok(!beats('6.♣', '6♣', '♣'))
})
test('after a transfer each defence targets the next uncovered attack', () => {
  const g = {
    players: [{ hand: ['9♠'] }, { hand: ['8♥'] }, { hand: ['7♥', '7♣'] }],
    a: 1,
    d: 2,
    turn: 2,
    transfer: true,
    trump: '♦',
    table: [['6♣'], ['6♥']],
    limit: 2,
    passed: [],
    discard: 0,
    deck: [],
  }
  play(g, '7♥')
  assert.throws(() => play(g, '8♥'))
  play(g, '7♣')
  assert.equal(g.discard, 4)
})
