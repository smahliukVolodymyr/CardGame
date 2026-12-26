import test from 'node:test'
import assert from 'node:assert/strict'
import {start,play,bot,moves} from './game.mjs'
for(let n=2;n<=8;n++) for(const transfer of [false,true]){
 test(n+' players transfer='+transfer,()=>{
  for(let k=0;k<20;k++){
   const g={players:Array.from({length:n},(_,i)=>({name:String(i)})),transfer}
   start(g)
   const size=n>4?52:36
   assert.equal(g.deck.length,size-6*n)
   for(let i=0;g.phase==='play';i++){
    assert.ok(i<5000)
    const cards=[...g.deck,...g.table.flat(),...g.players.flatMap(p=>p.hand)]
    assert.equal(new Set(cards).size+g.discard,size)
    play(g,bot(g))
   }
  }
 })
}
test('throw-ins follow seats, skip defender and respect pass even after take',()=>{
 const g={phase:'play',a:0,d:1,turn:0,deck:[],trump:'♦',table:[],passed:[],limit:4,
 players:[['6♠','6♥'],['7♠','8♣','9♣','10♣'],['7♥'],['6♣']].map(hand=>({hand}))}
 play(g,'6♠')
 play(g,'7♠')
 assert.equal(g.turn,0)
 play(g,'pass')
 assert.equal(g.turn,2)
 play(g,'7♥')
 play(g,'take')
 assert.equal(g.turn,3)
 play(g,'6♣')
 assert.equal(g.players[1].hand.length,7)
 assert.equal(g.table.length,0)
})
test('transfer shifts defense and caps the number of attacks',()=>{
 const g={phase:'play',a:0,d:1,turn:0,deck:[],trump:'♦',table:[],passed:[],limit:3,transfer:true,
 players:[['6♠','6♥'],['6♣','8♣','9♣'],['7♥','7♣']].map(hand=>({hand}))}
 play(g,'6♠')
 play(g,'>6♣')
 assert.equal(g.d,2)
 assert.equal(g.limit,2)
 play(g,'take')
 assert.equal(g.table.length,0)
})
