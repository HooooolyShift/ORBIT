// The solver only consumes an observation. It never changes the recorded game.
const {observe,score,value,ranks,known}=require('./rules')
function deck(s){
 const weights=ranks.map(()=>4)
 if(!s.cfg.replacement)for(const [r] of known(s))weights[ranks.indexOf(r)]--
 return weights
}
function step(state,v,limit=21){
 const low=state.low+v,ace=state.ace||v===1,soft=ace&&low+10<=limit
 return {low,ace,soft,total:low+(soft?10:0)}
}
function options(hand,weights,limit=21){
 const sum=weights.reduce((a,b)=>a+b,0)
 return ranks.map((r,i)=>({rank:r,next:step(hand,value(r),limit),p:weights[i]/sum})).filter(x=>x.p>0)
}
function solve(s){
 let mine=observe(s,0),cap=mine.limit,cfg=s.cfg,weights=deck(s)
 let chances=options(mine,weights,cap),bust=chances.reduce((n,x)=>n+(x.next.total>cap?x.p:0),0)
 const result={mine,bust,chances,leader:0,details:'',title:'请录牌',code:'INPUT',kind:'等待手牌'}
 const done=(title,code,kind,details)=>({...result,title,code,kind,details})
 if(s.phase==='setup')return done('补录中','SETUP','残局快照','录入各席位后，点击左侧完成补录。')
 if(mine.bust)return done(mine.forced&&s.players[0].status==='out'?'出局':'爆牌','BUST',mine.forced?'手动确认':'按点数推算','当前上限 '+cap+' 点。请检查牌面或开新局。')
 if(s.players.some((p,i)=>observe(s,i).conflict))return done('待核对','CHECK','状态与点数不符','请检查席位的点数、状态与爆牌上限。')
 if(s.players[0].points==null&&(s.hands[0].length<2||s.hands[0].some(c=>c[0]==='?')))return done('请录牌','INPUT','等待手牌','请录入自己的手牌，或在席位中填写实际点数。')
 if(s.stand[0])return done('已停牌','HOLD','操作已记录','点击继续可恢复录入。')
 if(!chances.length)return done('停牌','STAND','牌库已空','没有可抽取的牌。')
 if(cfg.dealer&&cfg.seat===0){
  const draw=mine.total<cap&&(mine.total<17||(mine.total===17&&mine.soft&&cfg.soft17))
  return done(draw?'要牌':'停牌',draw?'HIT':'STAND','庄家规则','庄家不足 17 点要牌，软 17 '+(cfg.soft17?'要牌。':'停牌。'))
 }
 const opponents=s.hands.map((hand,i)=>({hand,i,v:observe(s,i)})).filter(x=>x.i&&(!cfg.dealer||x.i===cfg.seat)&&!x.v.bust)
 result.leader=Math.max(0,...opponents.map(o=>o.v.total))
 if(!opponents.length)return done('停牌','STAND','对手均已结束','其余有效对手均已爆牌或出局。')
 if(mine.total===cap)return done('停牌','STAND','已达 '+cap+' 点','已达到当前上限。')
 if(opponents.some(x=>!x.v.known||(cfg.dealer&&s.players[x.i].points==null&&x.hand.every(c=>c[0]==='?'))))return done('待补牌','INPUT','对手信息不足','请补录对手牌面、实际点数或确认出局。')
 if(!cfg.replacement&&known(s).length+s.hands.flat().filter(c=>c[0]==='?').length>=52)return done('停牌','STAND','牌库已空','没有可抽取的牌。')
 const distMemo=new Map()
 // Opponents follow the chosen fixed stopping policy. Hidden cards are marginalized.
 function distribution(hand,hidden,stand,limit){
  let key=[hand.low,hand.ace,hidden,stand,limit].join('/')
  if(distMemo.has(key))return distMemo.get(key)
  let row=new Float64Array(limit+1)
  if(hand.total>limit)row[0]=1
  else if(!hidden&&(stand||hand.total===limit||hand.total>17||(hand.total==17&&!(cfg.dealer&&hand.soft&&cfg.soft17))))row[hand.total]=1
  else for(let {p,next} of options(hand,weights,limit)){
   let d=distribution(next,Math.max(0,hidden-1),stand,limit)
   for(let j=0;j<=limit;j++)row[j]+=p*d[j]
  }
  distMemo.set(key,row);return row
 }
 const others=opponents.map(({hand,i})=>{
  let hidden=hand.filter(c=>c[0]==='?').length
  if(cfg.dealer&&hand.length===1&&cfg.hole&&!s.stand[i])hidden++
  return distribution(observe(s,i),s.players[i].points!=null?0:hidden,s.stand[i],s.players[i].limit)
 })
 function utility(t){
  if(t>cap)return 0
  let probs=others.map(row=>row.reduce((a,p,j)=>a+p*(j<t?1:j===t?(cfg.dealer?.5:1):0),0))
  return cfg.goal===1&&!cfg.dealer?probs.reduce((a,b)=>a+b,0)/others.length:cfg.goal===2&&!cfg.dealer?1-probs.reduce((a,b)=>a*(1-b),1):probs.reduce((a,b)=>a*b,1)
 }
 const memo=new Map(),maxDepth=[1,4,!cfg.replacement&&cap>25?6:21][cfg.depth]
 function choose(hand,pool,depth){
  let stop=utility(hand.total)
  if(hand.total>=cap||depth==0)return {stop,hit:0,best:stop}
  const key=[hand.low,hand.ace,depth,cfg.replacement?'':pool.join('')].join('|')
  if(memo.has(key))return memo.get(key)
  let hit=0
  for(const {p,next,rank} of options(hand,pool,cap)){
   if(next.total>cap)continue
   let rest=pool
   if(!cfg.replacement){rest=pool.slice();rest[ranks.indexOf(rank)]--}
   hit+=p*choose(next,rest,depth-1).best
  }
  let r={stop,hit,best:Math.max(stop,hit)}
  memo.set(key,r);return r
 }
 let r=choose(mine,weights,maxDepth)
 Object.assign(result,r)
 const take=r.hit>r.stop+1e-10
 let detail=cfg.dealer?'比较停牌和要牌的预期收益，平局按半分计。':('对手明牌最高 '+result.leader+' 点。'+(mine.total<result.leader?'停牌无法追平该点数。':'按可见信息比较两种操作。'))
 if(!cfg.dealer&&opponents.some(({hand})=>hand.some(c=>c[0]=='?')))detail='含暗牌，按剩余牌分布估计。'
 if(!cfg.replacement&&cap>25&&cfg.depth===2)detail='高上限单副牌模式前瞻 6 步。'
 if(s.players.some(p=>p.points!=null))detail='手填点数按硬点估计，不推断隐藏的 A。'
 return done(take?'要牌':'停牌',take?'HIT':'STAND',cfg.dealer?'庄家模型估计':'多人模型估计',detail)
}
function outcome(s){return require('./plugins').assess(s,solve)}
module.exports={outcome,deck,step,options}
