const presets=require('./presetsWitch'),{extra}=require('./blessings'),{name}=require('./rules')
function check(s,x,need){
 const {create,add,observe}=require('./rules'),{grant,finalScore}=require('./witch')
 const p=s.players[0],e=p.extras,trial=create({plugin:'witch',limit:Math.max(1,p.limit-e.temp)})
 const q=trial.players[0]
 q.bonus=p.bonus
 for(const n of e.powers)grant(q,n,e.suits[n],true)
 for(const n of need)grant(q,n,1)
 for(const c of x.cards){
  add(trial,0,c)
  if(observe(trial,0).bust)return '当前配置复算会爆牌'
 }
 const f=finalScore(trial,0)
 if(f.total<x.runs.at(-1).points)return '按已有祝福复算仅 '+f.total+' 点'
 return ''
}
function rank(s){
 const p=s.players[0],e=p.extras
 const slots=4-e.powers.filter(n=>!extra.includes(n)).length
 return presets.map(x=>{
  const need=x.pair.filter(n=>!e.powers.includes(n))
  const blocked=need.filter(n=>!extra.includes(n)).length>slots
  const cost=need.length?need.length*6-(require('./market').discount(s,0)?3:0):0
  const expensive=cost!=null&&p.balances.main!=null&&cost>p.balances.main
  const pool=s.phase==='shop'?[...(e.upcoming?.library||[])]:[...s.hands[0],...e.library]
  let fit=0
  for(const [r,k] of x.cards){
   const j=pool.findIndex(c=>c[0]===r&&(!x.pair.some(n=>['绯色之形','壮大','集群','积累'].includes(n))||c[1]===k||c[2]===1))
   if(j>=0){fit++;pool.splice(j,1)}
  }
  const risk=blocked?'':check(s,x,need)
  const weight=200*Number(!blocked)+100*Number(!risk)+20*(4-need.length)+fit*.7-Number(expensive)*12+x.runs.at(-1).points/100
  return {...x,weight,risk,need,blocked,expensive,fit,cost,slots}
 }).sort((a,b)=>b.weight-a.weight)
}
function report(s,a){
 const list=rank(s),head=list[0]
 const best=a.chances.filter(c=>!c.next.bust&&c.next.final>=42)
 let html='<div class="comboHead"><b>可用常规槽位　'+head.slots+' / 4</b>　'+(s.players[0].extras.powers.join(' · ')||'尚未持有祝福')+'</div>'
 if(best.length){
  const max=Math.max(...best.map(x=>x.next.final)),options=best.filter(x=>x.next.final===max)
  html+='<h3>当前手牌　/　下一张最高可达 '+max+' 点</h3><p>'+[...new Set(options.map(x=>name(x.card)))].join('　')+'　·　按当前个人牌库估计 '+(options.reduce((a,b)=>a+b.p,0)*100).toFixed(1)+'%</p>'
 }
 html+='<p>按已持祝福、可用槽位、金块和示例牌面匹配度排序。下列试算均从 21 点上限起步，仅携带所列祝福并按示例顺序抽牌。冲突提示另按你的常驻上限、常驻加点和已有祝福从空手复算。实际效果顺序待实战核对。</p>'
 html+='<div class="strategies">'+list.map(({pair,cards,tip,runs,need,risk,blocked,cost,expensive,fit})=>{
  const last=runs.at(-1),status=blocked?'槽位不足':need.length?'缺 '+need.join('、'):'已集齐'
  return '<div class="strategy '+(blocked||risk?'blocked':'')+'"><div><b>'+pair.join(' × ')+'</b><em>'+last.points+' 点</em></div><div class="sample">'+cards.map(c=>'<i class="s'+c[1]+'">'+name(c)+'</i>').join('')+'<small>示例匹配 '+fit+'/3</small></div><p>'+tip+'</p><small>单独持有　'+runs.slice(1,-1).map((v,i)=>pair[i]+' '+(v.bust?'爆牌':v.points+' 点')).join('　/　')+'</small><div class="need">'+(risk||status)+(need.length&&cost!=null?'　约 '+cost+' 金块'+(expensive?' · 余额不足':''):'')+'</div></div>'
 }).join('')+'</div>'
 return html
}
module.exports={rank,report}
