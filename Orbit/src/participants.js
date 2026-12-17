// Game-independent participant ledger. null means unknown, never zero.
const states={auto:'自动',active:'进行中',stand:'已停牌',bust:'已爆牌',out:'已出局'}
function createSeat(limit){
 return {limit,status:'auto',points:null,health:null,bonus:0,balances:{main:null},funds:[],extras:{}}
}
function init(s){
 s.players??=s.hands.map((_,i)=>({...createSeat(s.cfg.limit??21),status:s.stand[i]?'stand':'auto'}))
 if(!('turn' in s))s.turn=s.cfg.midgame?null:(s.cfg.count-s.cfg.order)%s.cfg.count
 s.round??=s.cfg.midgame?null:1
 s.phase??=s.cfg.midgame?'setup':'live'
 s.cfg.plugin??='base'
 s.cfg.limit??=21
 for(const p of s.players){p.health??=null;p.bonus??=0}
 require('./variants').variant(s).init?.(s)
 return s
}
function integer(v,min,max,optional=false){
 if(v==null||String(v).trim()===''){if(optional)return null;throw Error('请填写数字')}
 const n=Number(v)
 if(!Number.isSafeInteger(n)||n<min||n>max)throw Error('请输入 '+min+' 到 '+max+' 之间的整数')
 return n
}
function balance(p,unit,amount,cause='unknown',baseline=false){
 if(!/^[a-z][a-z0-9_]{0,31}$/i.test(unit)||['constructor','prototype','__proto__'].includes(unit))throw Error('货币标识无效')
 const from=p.balances[unit]??null
 if(amount===from)return
 if(from!==null&&amount!==null&&!baseline){
  p.funds.push({unit,from,to:amount,delta:amount-from,cause,at:Date.now()})
 }
 p.balances[unit]=amount
}
function update(s,i,patch){
 let p=init(s).players[i]
 if(patch.status!==undefined){
  if(!Object.hasOwn(states,patch.status))throw Error('无效状态')
  p.status=patch.status;s.stand[i]=p.status==='stand'
 }
 if('health' in patch)p.health=integer(patch.health,0,9999,true)
 if('bonus' in patch)p.bonus=integer(patch.bonus,-999,999)
 if('limit' in patch)p.limit=integer(patch.limit,1,99)
 if('points' in patch)p.points=integer(patch.points,0,999,true)
 if('money' in patch)balance(p,'main',integer(patch.money,0,999999999,true),patch.cause,s.phase==='setup')
 if('round' in patch)s.round=integer(patch.round,1,99999,true)
 if(patch.turn)s.turn=i
}
module.exports={states,createSeat,init,integer,balance,update}
