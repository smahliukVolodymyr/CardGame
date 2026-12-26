import test from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
process.env.PORT='0'
const {server}=await import('./server.mjs')
test('invite, reconnect, private hands, stale move',async t=>{
 t.after(()=>server.close())
 const a=randomUUID(),b=randomUUID()
 let id
 async function call(key,action,rev,value){
  const r=await fetch('http://127.0.0.1:'+server.address().port,{method:'POST',body:JSON.stringify({key,action,id,rev,value,icon:5,name:'Кіт'})})
  return r.json()
 }
 id=(await call(a,'create')).id
 const lobby=await call(b,'join')
 const game=await call(a,'start',lobby.rev)
 assert.equal(game.players[1].hand,undefined)
 assert.equal(game.players[0].icon,5)
 assert.deepEqual(await call(a,'join'),game)
 const key=game.turn?b:a
 const state=await call(key)
 const move=()=>call(key,'move',state.rev,state.moves[0])
 assert.equal((await move()).table.length,1)
 assert.ok((await move()).error)
})
