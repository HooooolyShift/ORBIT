const {products,validate}=require('./products')
const {integer}=require('./participants'),{ranks,name,value}=require('./rules')
const {magic,has,gold}=require('./witch')
const effects=['附术·多彩','附术·黄金','附术·回溯','附术·王国','变为 A','变为 7','变为黑桃','变为红桃','变为梅花','变为方片','删除']
const pool=p=>p.extras.upcoming||{remaining:10,library:[]}
const label=c=>(c[1]===-1?c[0]:name(c))+(c[2]?' · '+magic[c[2]]:'')
function convert(c,effect){
 const out=c.slice(),j=effects.indexOf(effect)
 if(j<0)throw Error('未知牌库改动')
 if(j<4)out[2]=j+1
 else if(j<6)out[0]=j===4?'A':'7'
 else if(j<10)out[1]=j-6
 else return null
 return out
}
// Relative card fit, not a probability. Use only the owner's observed blessings and known cards.
function fit(p,c,lib){
 if(!c)return {score:0,why:'移除低适配牌'}
 const [r,k,m]=c,on=n=>has(p,n),suit=j=>m===1||k===j
 let score=0,why=[]
 function plus(points,reason){score+=points;why.push(reason)}
 if(r==='A')plus(4,'A 可切换 1 / 11 点')
 if(['J','Q','K'].includes(r)){
  for(let n of ['众王之礼','列王','传承','联姻','授勋'])if(on(n))plus(3,'契合'+n)
  if(on('三位魔王'))plus(lib.some(v=>v[0]===r)?2:8,'补齐 J / Q / K')
 }else if(on('列王')||on('授勋'))plus(-3,'影响全肖像组合')
 if(r==='7'&&p.extras.powers.some(n=>n.startsWith('7的')))plus(5,'契合 7 系祝福')
 if(r==='8'&&on('换血')&&on('7的解放'))plus(5,'换血后为 7')
 if(on('夺城')&&+r>=8)plus(3,'夺城提高上限')
 if(on('歌利亚')&&+r>=2)plus(-2,'歌利亚增加爆牌风险')
 for(const n of ['壮大','汇聚','分支','变形'])if(on(n)&&suit(p.extras.suits[n]))plus(3,'命中'+n+'花色')
 if(on('绯色之形')&&(suit(1)||suit(3))||on('黑色幽默')&&(suit(0)||suit(2)))plus(2,'花色提高上限')
 if(['昭示哀悼','昭示赤诚','昭示奔放','昭示规则'].some((n,j)=>on(n)&&suit(j)))plus(2,'命中昭示花色')
 if(['集群','同化','积累'].some(on)&&lib.some(x=>suit(x[1])||x[2]===1))plus(3,'同花协同')
 if(m===1)plus(2,'多彩可匹配任意花色')
 if(m===2&&!on('孤注一掷'))plus(4,'抽到可得 5 金块')
 if(m===3)plus(3,'回溯可丢弃')
 if(m===4)plus(4,'本轮上限 +3')
 if(value(r)<=5&&r!=='A')plus(1,'低点数便于补牌')
 return {score,why:why.slice(0,2).join(' · ')||'常规点数牌'}
}
function evaluate(p,o){
 const {library:lib}=pool(p)
 if(o.card)return fit(p,o.card,lib)
 let best={score:null,why:'先同步下一轮牌库'}
 lib.forEach((c,j)=>{
  const rest=lib.filter((_,k)=>k!==j),n=convert(c,o.effect)
  const result=fit(p,n,rest),score=result.score-fit(p,c,rest).score
  if(best.score==null||score>best.score)best={score,target:j,why:label(c)+' → '+(n?label(n):'移除')}
 })
 return best
}
function assess(p,options){
 const scores=options.map(o=>evaluate(p,o)),top=Math.max(...scores.map(x=>x.score??-Infinity))
 return scores.map(x=>({...x,best:x.score===top}))
}
function step(pack){
 const spec=products[pack.name]
 const change=spec?.change
 return {change,limit:spec?.limit||3,effects:change==='magic'?effects.slice(0,4):change==='suit'?effects.slice(6,10):effects}
}
function recommendations(p,pack){
 const {change}=step(pack)
 if(!change)return assess(p,pack.options)
 if(pack.base){
  const evals=pack.options.map(o=>{
   const after=convert(pack.base,o.effect)
   return {...fit(p,after,pool(p).library),display:after}
  })
  const top=Math.max(...evals.map(x=>x.score))
  return evals.map(x=>({...x,best:x.score===top}))
 }
 return pack.options.map(()=>({why:'选定要变化的牌'}))
}
function apply(s,i,b,a){
 const p=s.players[i],pack=b.pack,opts=pack.options
 const stage=step(pack),limit=pack.base?4:stage.limit
 if(a.op==='candidate'){
  if(opts.length>=limit)throw Error('已录满 '+limit+' 项，请先移除误录项')
  if(pack.base&&a.card||!pack.base&&!a.card)throw Error('选项类型不符')
  if(a.card){
   let [r,k,m]=a.card
   if(!ranks.includes(r))throw Error('请选择点数')
   validate(products[pack.name],a.card)
   opts.push({card:[r,integer(k,0,3),integer(m,0,4)]})
  }else{
   if(!stage.effects.includes(a.effect)||opts.some(o=>o.effect===a.effect))throw Error('请选择候选项')
   opts.push({effect:a.effect})
  }
  return '已录入候选'
 }
 if(a.op==='removeOption'){opts.splice(integer(a.index,0,opts.length-1),1);return '已移除候选'}
 if(a.op!=='choose'&&a.op!=='skip')throw Error('请先完成选牌')
 const record=s.receipts[pack.receipt]
 record.options=opts;record.advice=recommendations(p,pack)
 if(a.op==='choose'){
  const o=opts[integer(a.index,0,opts.length-1)],deck=pool(p)
  record.choice=a.index
  if(stage.change&&!pack.base){
   record.viewed=opts;record.selectedCard=a.index
   pack.base=o.card
   pack.options=stage.change==='random'?[]:stage.effects.map(effect=>({effect}))
   return '已选牌 · 请确认变化效果'
  }
  if(o.card){
   const count=has(p,'扩军')?2:1
   for(let j=0;j<count;j++){
    deck.library.push(o.card.slice());deck.remaining++
    if(has(p,'汇聚')&&(p.extras.suits.汇聚===o.card[1]||o.card[2]===1)){
     p.limit=Math.min(99,p.limit+1);gold(p,1)
    }
   }
  }else{
   const k=deck.library.findIndex(c=>c[0]===pack.base[0]&&(c[1]===pack.base[1]||c[1]===-1))
   const c=convert(pack.base,o.effect)
   record.before=pack.base;record.after=c
   if(k>=0)deck.library.splice(k,1)
   if(c){
    if(deck.library.length>=deck.remaining)deck.library.pop()
    deck.library.push(c);deck.remaining=Math.max(deck.remaining,deck.library.length)
   }else{
    deck.remaining=Math.max(0,deck.remaining-1)
    deck.library.length=Math.min(deck.library.length,deck.remaining)
   }
  }
  p.extras.upcoming=deck
 }else record.choice=null
 b.pack=null
 return a.op==='skip'?'未选牌 · 已记录':'已更新下一轮牌库'
}
module.exports={step,recommendations,effects,label,assess,apply,pool}
