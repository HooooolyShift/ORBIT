const {integer}=require('./participants'),{ranks}=require('./rules')
function target(s,i){
 const e=s.players[i].extras
 return s.phase==='shop'?(e.upcoming||{remaining:10,library:[]}):e
}
function weight(e){
 return e.library.length&&e.remaining?0.2*Math.min(1,e.library.length/e.remaining)*Math.pow(.82,e.snapshotAge||0):0
}
function save(s,i,cards,count){
 if(i)throw Error('仅可同步自己的牌库')
 const e=s.players[i].extras
 const upcoming=s.phase==='shop'
 const v=upcoming?(e.upcoming??={}):e
 v.remaining=integer(count,0,999)
 if(cards.length>v.remaining)throw Error('快照张数不能超过牌库余量')
 v.library=cards.map(([r,k,m])=>{
  if(!ranks.includes(r))throw Error('无效点数')
  const c=[r,integer(k,-1,3)]
  if(m)c.push(integer(m,1,4))
  return c
 })
 v.snapshotAge=0
 if(s.phase==='setup')e.manualRemaining=true
 return '已同步个人牌库快照'
}
function needsOpening(s,i){
 const p=s.players[i]
 return s.cfg.plugin==='witch'&&s.phase==='live'&&(!s.cfg.midgame||s.round!==s.resumeRound&&s.resumeRound!=null)&&!s.hands[i].length&&!p.extras.draws&&p.points==null&&p.status!=='out'
}
module.exports={weight,target,save,needsOpening}
