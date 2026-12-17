// A variant provides optional UI slots and a catalogue of legal effects.
// Never run code from a log, user input or imported JSON.
const {registry,variant,skin}=require('./variants')
function slot(s,name,props,standard){
 const renderer=variant(s).ui?.[name]||standard
 return renderer(...props)
}
function catalogue(s,pack){return (pack.catalogue||[]).concat(pack.prices?.(s)||[])}
function changes(s,pack=variant(s)){
 let events=[]
 for(let i=1;i<s.players.length;i++){
  let seat=s.players[i]
  for(let e of seat.funds){
   if(e.delta>=0||e.cause!=='unknown'&&e.cause!=='purchase')continue
   const candidates=catalogue(s,pack).filter(v=>v.unit===e.unit&&v.cost===-e.delta&&(!v.allowed||v.allowed(s,i,e)))
   events.push({seat:i,...e,candidates:candidates.map(v=>({id:v.id,name:v.name,limitBonus:v.limitBonus||0}))})
  }
 }
 return events.sort((a,b)=>b.at-a.at)
}
// A separate sensitivity branch, never silently turn a hypothesis into a purchase.
function assess(s,solve,pack=variant(s)){
 solve=pack.strategy||solve
 const baseline=solve(s)
 const signals=changes(s,pack),branches=[]
 const seen=new Set()
 for(const evt of signals){
  if(evt.cause==='settled')continue
  for(const item of evt.candidates){
   const key=evt.seat+'-'+item.id
   if(seen.has(key)||branches.length>=12)continue
   seen.add(key)
   const spec=catalogue(s,pack).find(v=>v.id===item.id)
   const copy=JSON.parse(JSON.stringify(s))
   if(spec.simulate)spec.simulate(copy,evt.seat,evt)
   else if(item.limitBonus)copy.players[evt.seat].limit=Math.min(99,copy.players[evt.seat].limit+item.limitBonus)
   else continue
   const a=solve(copy)
   branches.push({seat:evt.seat,item:item.name,advice:a.code,hit:a.hit,stand:a.stop,changed:a.code!==baseline.code})
  }
 }
 return {...baseline,signals,branches}
}
module.exports={registry,variant,skin,slot,assess,changes}
