const {create}=require('./rules'),journal=require('./journal')
const key='orbit.v1'
function copy(v){return JSON.parse(JSON.stringify(v))}
function read(){
 try{let s=JSON.parse(localStorage.getItem(key));if(s&&s.game&&s.game.hands.length===s.game.cfg.count)return s}catch{}
 return {game:create(),undo:[],past:[]}
}
const data=read()
const {init}=require('./participants')
;[data.game,...data.undo,...data.past].forEach(init)
data.session??=journal.begin(data.game)
if(data.session.events.length||data.game.hands.some(x=>x.length))journal.save(data.session)
function persist(){
 journal.save(data.session)
 try{localStorage.setItem(key,JSON.stringify(data))}
 catch{
  // Retain the current match when older undo snapshots exhaust the storage quota.
  try{localStorage.setItem(key,JSON.stringify({...data,past:[],undo:data.undo.slice(-5)}))}
  catch{window.dispatchEvent(new Event('orbit-storage-error'))}
 }
}
function commit(change,action={type:'edit'}){
 const current=data.game,next=copy(current)
 let note=change(next);next.log.push(note);next.log=next.log.slice(-80)
 journal.record(data.session,current,next,action,note)
 data.undo.push(current);if(data.undo.length>60)data.undo.shift()
 data.game=next;persist();return note
}
function newGame(s,source='manual',parent=null){
 if(data.session.events.length||data.game.hands.some(a=>a.length)||data.session.startedExplicitly){
  data.session.ended=journal.stamp()
  journal.save(data.session)
  data.past.unshift({...data.game,previousId:data.session.id});data.past=data.past.slice(0,30)
 }
 data.session=journal.begin(s,source,parent);data.session.startedExplicitly=true
 data.game=s;data.undo=[];persist()
}
function undo(){
 if(!data.undo.length)throw Error('没有可撤销的操作')
 let old=data.game;data.game=data.undo.pop()
 const cancelled=new Set(data.session.events.map(e=>e.action.reverses))
 const prior=data.session.events.slice().reverse().find(e=>e.action.type!=='undo'&&!cancelled.has(e.seq))
 journal.record(data.session,old,data.game,{type:'undo',reverses:prior?.seq},'撤销');persist()
}
function result(value){data.session.result=value;data.session.labeledAt=journal.stamp();persist()}
module.exports={data,commit,newGame,undo,copy,result}
