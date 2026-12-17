// Store observations belong to the local player. Offers are entered by the player, never randomized here.
const {balance,integer}=require('./participants')
const {grant,has}=require('./witch')
const {info,extra,names}=require('./blessings')
const ordinary=p=>p.extras.powers.filter(n=>!extra.includes(n))
const {products,names:special}=require('./products')
const goods=s=>s.round===1?names:[...special,...names]
function board(s,i){
 const e=s.players[i].extras
 return e.market?.round===s.round?e.market:{round:s.round,slots:Array(12).fill(null),refreshes:0,lastFee:0,pack:null}
}
function enter(s,i){
 const p=s.players[i]
 if(i!==0||s.phase!=='shop'||p.status==='out')throw Error('该席位不能购物')
 return p.extras.market=board(s,i)
}
function discount(s,i){
 return !ordinary(s.players[i]).length&&!(s.receipts||[]).some(x=>x.seat===i&&Object.hasOwn(info,x.name))
}
function price(s,i,n){
 if(products[n])return products[n].cost
 if(n==='刷新')return board(s,i).refreshes?null:0
 if(Object.hasOwn(info,n))return discount(s,i)?3:6
 throw Error('未知商品')
}
function reason(s,i,n){
 let p=s.players[i]
 if(has(p,n))return '已持有'
 if(Object.hasOwn(info,n)&&!extra.includes(n)&&ordinary(p).length>=4)return '祝福已满'
 if(p.balances.main==null)return '请同步余额'
 if(p.balances.main<price(s,i,n))return '金块不足'
 return ''
}
function spend(s,i,name,cost,details={}){
 const p=s.players[i]
 if(cost&&p.balances.main==null)throw Error('请先同步巫术金块')
 if(cost>p.balances.main)throw Error('巫术金块不足')
 if(cost)balance(p,'main',p.balances.main-cost,'settled')
 ;(s.receipts??=[]).push({round:s.round,seat:i,name,cost,...details})
}
function purchase(s,i,slot,suit=0,fee){
 const b=enter(s,i),p=s.players[i],item=b.slots[slot]
 if(!item||item.sold||b.pack)throw Error('请先核对货架')
 const n=item.name
 if(!goods(s).includes(n))throw Error('首次商店只出售祝福')
 const issue=reason(s,i,n)
 if(issue)throw Error(issue)
 const cost=price(s,i,n)??integer(fee,0,9999999)
 if(cost>p.balances.main)throw Error('巫术金块不足')
 if(Object.hasOwn(info,n))grant(p,n,integer(suit,0,3))
 spend(s,i,n,cost,{suit,slot,refresh:b.refreshes})
 item.sold=true;item.cost=cost
 if(products[n])b.pack={name:n,options:[],receipt:s.receipts.length-1}
 return '已购入 '+n+' · −'+cost
}
function apply(s,a){
 const {seat:i,op,index:k}=a,b=enter(s,i)
 if(b.pack)return require('./pack').apply(s,i,b,a)
 if(op==='offer'){
  if(!goods(s).includes(a.name))throw Error('此轮不可录入该商品')
  integer(k,0,b.slots.length-1)
  if(b.slots[k]?.sold)throw Error('此格已售出')
  b.slots[k]={name:a.name}
  return '已同步 '+a.name
 }
 if(op==='resize'){
  if(a.delta===1)b.slots.push(null)
  else if(b.slots.length>1&&!b.slots.at(-1))b.slots.pop()
  else throw Error('保留至少一格，缩减前请清空末格')
  return '已调整货架'
 }
 if(op==='clear'){
  if(b.slots[k]?.sold)throw Error('已售出商品请用撤销修正')
  b.slots[k]=null;return '已清空商品'
 }
 if(op==='buy')return purchase(s,i,k,a.suit,a.fee)
 if(op==='refresh'){
  const fee=b.refreshes?integer(a.fee,b.lastFee+1,9999999):0
  spend(s,i,'刷新',fee,{refresh:b.refreshes+1,previous:b.slots})
  b.refreshes++;b.lastFee=fee;b.slots=b.slots.map(()=>null)
  return fee?'刷新 · −'+fee:'已免费刷新'
 }
 throw Error('操作无效')
}
module.exports={purchase,apply,price,board,discount,reason,goods,ordinary}
