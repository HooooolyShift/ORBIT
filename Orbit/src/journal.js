// Append-only event stream per game. Metadata is separate so list views stay small.
const {score,observe}=require('./rules'),{outcome}=require('./solver')
const stamp=()=>new Date().toISOString()
function state(s){
 return {prices:{...s.prices},receipts:s.receipts?.slice(),rules:{...s.cfg},hands:s.hands.map(h=>h.map(c=>c.slice())),totals:s.hands.map((h,i)=>observe(s,i).total),players:JSON.parse(JSON.stringify(s.players.map((p,i)=>s.cfg.plugin==='witch'&&i?{health:p.health,status:p.status}:p))),phase:s.phase,turn:s.turn,round:s.round,observations:s.players.map((p,i)=>observe(s,i)),stood:s.stand.slice(),discard:s.discard.map(c=>c.slice()),plugin:s.cfg.plugin}
}
function begin(s,source='manual',parent=null){
 const id=Date.now().toString(36)+'_'+Array.from(crypto.getRandomValues(new Uint32Array(2)),x=>x.toString(36)).join('')
 return {id,started:stamp(),source,parent,initial:state(s),events:[],result:'unknown',ended:null,version:'0.3.0',solver:s.cfg.plugin==='witch'?'simultaneous-v1':'fixed-policy-v2',terms:require('./variants').skin(s).terms}
}
function decision(s){
 let a=outcome(s)
 const presets=s.cfg.plugin==='witch'?require('./combos').rank(s).filter(x=>!x.blocked&&!x.risk).slice(0,3).map(x=>({powers:x.pair,need:x.need,matched:x.fit,cost:x.cost})):undefined
 return {presets,advice:a.code,kind:a.kind,branches:a.branches,signals:a.signals,bust:a.bust,hitScore:a.hit??null,standScore:a.stop??null,reason:a.details}
}
function record(j,prev,s,action,note){
 const event={seq:j.events.length+1,time:stamp(),action,note,before:decision(prev),after:state(s)}
 if(j.result!=='unknown'){event.priorResult=j.result;j.result='unknown'}
 j.events.push(event);j.ended=null
}
function metadata(j){
 let last=j.events.at(-1)?.after||j.initial
 return {id:j.id,started:j.started,source:j.source,ended:j.ended,plugin:last.rules.plugin,round:last.round,health:last.players?.[0]?.health,money:last.players?.[0]?.balances.main,count:last.rules.count,dealer:last.rules.dealer,total:last.totals[0],midgame:last.rules.midgame,steps:j.events.length,result:j.result}
}
let dbPromise
function open(){
 if(!dbPromise)dbPromise=new Promise((ok,bad)=>{
  const req=indexedDB.open('orbit-journal',1)
  req.onupgradeneeded=()=>{for(const k of ['games','index'])req.result.createObjectStore(k,{keyPath:'id'})}
  req.onsuccess=()=>ok(req.result)
  req.onerror=()=>bad(req.error)
 })
 return dbPromise
}
function write(j){
 return open().then(db=>new Promise((ok,bad)=>{
  const t=db.transaction(['games','index'],'readwrite')
  t.objectStore('games').put(j);t.objectStore('index').put(metadata(j))
  t.oncomplete=()=>ok();t.onabort=()=>bad(t.error)
 }))
}
let saved=Promise.resolve()
function save(j){
 const snap=JSON.parse(JSON.stringify(j))
 saved=saved.then(()=>write(snap)).then(()=>{try{localStorage.removeItem('orbit.fallback.'+j.id)}catch{}}).catch(()=>{
  try{localStorage.setItem('orbit.fallback.'+j.id,JSON.stringify(snap))}
  catch{window.dispatchEvent(new Event('orbit-storage-error'))}
 })
}
async function load(ids){
 await saved
 const rows=new Map()
 try{
  const db=await open()
  await new Promise((ok,bad)=>{
   let tx=db.transaction(ids?'games':'index','readonly')
   if(ids){for(let id of ids){let q=tx.objectStore('games').get(id);q.onsuccess=()=>{if(q.result)rows.set(id,q.result)}}}
   else{let q=tx.objectStore('index').getAll();q.onsuccess=()=>q.result.forEach(j=>rows.set(j.id,j))}
   tx.oncomplete=ok;tx.onabort=()=>bad(tx.error)
  })
 }catch{}
 for(let k=0;k<localStorage.length;k++){
  let name=localStorage.key(k)
  if(!name.startsWith('orbit.fallback.'))continue
  const j=JSON.parse(localStorage.getItem(name))
  if(!ids||ids.includes(j.id))rows.set(j.id,ids?j:metadata(j))
 }
 return [...rows.values()].sort((a,b)=>b.started.localeCompare(a.started))
}
async function label(id,result){
 const [j]=await load([id])
 if(!j)throw Error('找不到该局')
 j.result=result;j.labeledAt=stamp();save(j);await saved
}
module.exports={begin,record,save,load,label,metadata,stamp}
