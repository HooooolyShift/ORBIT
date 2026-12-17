// One reveal per active seat. Unknown private cards are marginalized separately.
const {observe,ranks,known}=require('./rules'),{draw,finalScore}=require('./witch')
function pool(s,i){
 const e=i?{remaining:10,library:[]}:s.players[i].extras
 if(!e.remaining||s.hands[i].length>=15)return []
 const out=[],w=require('./library').weight(e)
 for(const [r,k,m] of e.library){
  const part=w/e.library.length
  if(k===-1)for(let suit=0;suit<4;suit++)out.push({c:[r,suit,m||0],p:part/4})
  else out.push({c:[r,k,m||0],p:part})
 }
 const seen=new Set(known(s).map(c=>c[0]+':'+c[1]))
 const cards=ranks.flatMap(r=>[0,1,2,3].map(k=>[r,k,0]))
 let free=cards.filter(c=>!seen.has(c[0]+':'+c[1]))
 if(!free.length)free=cards
 for(const c of free)out.push({c,p:(1-w)/free.length})
 return out
}
function preview(s,i,c){
 const v={...s,players:s.players.map((p,k)=>k===i?JSON.parse(JSON.stringify(p)):{...p,extras:{...p.extras}}),
  stand:s.stand.slice(),hands:s.hands.map(h=>h.slice()),discard:[]}
 draw(v,i,c.slice())
 return {...observe(v,i),final:finalScore(v,i).total}
}
function forecast(s){
 const mine=observe(s,0),p=s.players[0]
 const result={mine,chances:[],bust:0,leader:0}
 const done=(title,code,kind,details)=>({...result,title,code,kind,details})
 if(s.phase==='setup')return done('补录中','SETUP','残局快照','录入各席位后完成补录。')
 if(s.phase==='finished')return done('已结束','END','完成结算','可在日志中标记最终胜负。')
 if(s.phase==='shop')return done('商店','SHOP','轮次已结算','点击左侧巫术商店，记录消费并进入下一轮。')
 if(mine.bust)return done(p.status==='out'?'出局':'爆牌','BUST','本轮无法抽牌','可继续同步其余席位。')
 if(s.players.some((q,i)=>observe(s,i).conflict))return done('待核对','CHECK','点数超过上限','请先核实各席位的状态。')
 if(require('./library').needsOpening(s,0))return done('放首牌','FIRST','等待手动放牌','从下方牌扇拖入自己的首牌。其他席位的首牌也可逐一补录。')
 if(s.stand[0])return done('已停牌','HOLD','等待结算','本轮不能再抽牌。')
 if(!pool(s,0).length)return done('停牌','STAND','已达上限','已无可抽取的牌。')
 const rivals=[]
 for(let i=1;i<4;i++){
  const v=observe(s,i)
  if(v.bust)continue
  const t=finalScore(s,i).total
  result.leader=Math.max(result.leader,v.total)
  const options=!s.stand[i]&&v.total<v.limit-4?pool(s,i):[]
  rivals.push(options.length?options.map(({c,p})=>{const n=preview(s,i,c);return {p,t:n.bust?-1:n.final}}):[{p:1,t}])
 }
 const utility=t=>rivals.reduce((acc,row)=>acc*row.reduce((a,v)=>a+v.p*(v.t<=t?1:0),0),1)
 result.stop=utility(finalScore(s,0).total)
 result.hit=0
 for(const {c,p} of pool(s,0)){
  const next=preview(s,0,c)
  result.chances.push({rank:c[0],next,p,card:c})
  if(next.bust)result.bust+=p
  else result.hit+=p*utility(next.final)
 }
 const take=result.hit>result.stop+1e-9||(!mine.known&&rivals.length)||result.hit===0&&result.stop===0&&result.bust<1-1e-9
 return done(take?'抽牌':'停牌',take?'HIT':'STAND','同步开牌 · 一步估计','预计结算 '+finalScore(s,0).total+' 点。牌库余 '+p.extras.remaining+' 张，快照权重 '+Math.round(100*require('./library').weight(p.extras))+'%。')
}
module.exports=forecast
module.exports.preview=preview
