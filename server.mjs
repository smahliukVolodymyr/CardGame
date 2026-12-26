import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {randomUUID} from 'node:crypto'
import {start,play,moves,bot} from './game.mjs'

const html=readFileSync(new URL('index.html',import.meta.url))
const rooms=new Map()
setInterval(()=>{
  for(const [id,g] of rooms) if(Date.now()-g.seen>86400000) rooms.delete(id)
},60000).unref()

function advance(g){
  g.rev++
  if(g.phase==='play'&&g.players[g.turn].bot)
    setTimeout(()=>{play(g,bot(g));advance(g)},g.battle?2200:1350)
}
function request({id,key,name,icon,action,value,rev}){
  if(typeof key!=='string'||!/^[-a-f0-9]{36}$/.test(key)) throw Error('Оновіть сторінку')
  if(action==='create'){
    id=randomUUID()
    rooms.set(id,{id,size:[36,52,102].includes(value?.size)?value.size:0,noTrump:value?.noTrump===true,transfer:value?.transfer===true,players:[],phase:'lobby',rev:0,seen:Date.now()})
    action='join'
  }
  const g=rooms.get(id)
  if(!g) throw Error('Кімната вже закрита')
  let me=g.players.findIndex(p=>p.key===key)
  if(me<0){
    if(action!=='join'||g.phase!=='lobby'||g.players.length>=8) throw Error('Гра вже почалася або вільних місць немає')
    me=g.players.length
    g.players.push({key,icon:Number.isInteger(icon)&&icon>=0&&icon<8?icon:me,name:String(name||'Гравець '+(me+1)).slice(0,18),hand:[]})
    advance(g)
  }else if(action&&action!=='join'){
    if(rev!==g.rev) throw Error('Стіл змінився. Повторіть дію')
    if(g.phase==='play'&&me===g.turn&&action==='move') play(g,value)
    else if(me===0&&g.phase!=='play'){
      if(action==='bot'&&g.phase==='lobby'&&g.players.length<8)
        g.players.push({bot:true,name:'Бот '+g.players.length,hand:[]})
      else if(action==='remove'&&g.phase==='lobby'&&Number.isInteger(value)&&g.players[value]?.bot) g.players.splice(value,1)
      else if(action==='size'&&[0,36,52,102].includes(value)) g.size=value
      else if(action==='transfer'||action==='noTrump') g[action]=!g[action]
      else if(action==='start'&&g.players.length>=2) start(g)
      else if(action==='reset'&&g.phase==='end'){
        g.phase='lobby'
        g.players.forEach(p=>p.hand=[])
      }else throw Error('Дія недоступна')
    }else throw Error('Дія недоступна')
    advance(g)
  }
  g.seen=Date.now()
  const {players,deck,seen,...state}=g
  return {...state,me,players:players.map(({name,bot,hand,icon,draw},i)=>({name,bot,icon,draw,count:hand.length,hand:i===me?hand:undefined})),
    stock:deck?.length,bottom:g.noTrump?undefined:deck?.[0],moves:g.phase==='play'&&g.turn===me?moves(g):[]}
}
export const server=createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store')
  if(req.method==='GET') return res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(html)
  res.setHeader('Content-Type','application/json')
  try{
    let body=''
    req.setEncoding('utf8')
    for await(const part of req){
      body+=part
      if(body.length>2048) throw Error('Завеликий запит')
    }
    res.end(JSON.stringify(request(JSON.parse(body))))
  }catch(e){res.end(JSON.stringify({error:e.message}))}
}).listen(Number(process.env.PORT||3000))
