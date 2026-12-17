const assert=require('node:assert/strict')
const {create,add}=require('../src/rules'),market=require('../src/market')
const {newer}=require('../src/updates'),{products,names}=require('../src/products')
const {settle,next}=require('../src/witch')
const game=()=>{
 const s=create({plugin:'witch'})
 s.round=2;s.phase='shop';s.players[0].balances.main=50
 return s
}
let s=game()
const op=(op,data={})=>market.apply(s,{seat:0,op,...data})
function buy(name,index=0,fee){
 op('offer',{name,index});op('buy',{index,fee})
}
assert.equal(names.length,11)
for(const name of names){
 s=game()
 buy(name,0,5)
 const spec=products[name],p=s.players[0]
 assert.equal(p.balances.main,50-(spec.cost??5))
 assert.throws(()=>next(s))
 if(spec.ranks)assert.throws(()=>op('candidate',{card:['A',0,0]}))
 if(spec.magic)assert.throws(()=>op('candidate',{card:['K',0,0]}))
 if(spec.suit!=null)assert.throws(()=>op('candidate',{card:['A',(spec.suit+1)%4,0]}))
 for(let j=0;j<spec.limit;j++)op('candidate',{card:[spec.ranks?.[j]||String(j+2),spec.suit??j%4,spec.magic?1:0]})
 assert.throws(()=>op('candidate',{card:['A',0,0]}))
 op('choose',{index:0})
 if(spec.change){
  if(spec.change==='random'){
   for(const effect of ['变为 A','删除','变为 7','附术·多彩'])op('candidate',{effect})
   assert.throws(()=>op('candidate',{effect:'附术·黄金'}))
  }
  op('choose',{index:0})
  assert.equal(s.receipts[0].viewed.length,7)
  assert.equal(s.receipts[0].options.length,4)
  assert.equal(p.extras.upcoming.remaining,10)
 }else assert.equal(p.extras.upcoming.remaining,11)
 next(s);assert.equal(p.extras.library.length,1)
}
s=game()
buy('容器扩张');buy('列王',1);buy('联姻',2);buy('扩军',3)
assert.deepEqual(s.receipts.map(x=>x.cost),[3,6,6,6])
assert.throws(()=>buy('集群',4))
op('refresh');assert.equal(s.receipts.at(-1).cost,0)
assert.throws(()=>op('refresh',{fee:0}))
op('refresh',{fee:1});assert.throws(()=>op('refresh',{fee:1}))
s=game();s.phase='live';s.stand.fill(true)
settle(s,[1,1,3,4]);assert.deepEqual(s.players.map(p=>p.health),[10,10,8,8])
assert.equal(s.players[1].balances.main,undefined)
assert.equal(s.players[1].extras.library,undefined)
assert.ok(newer('v0.10.0')&&!newer('v0.3.0')&&!newer('v0.4.0-beta')&&!newer('v0.1.0'))
console.log('PASS 8 packs, 3 change products, discounts, refresh, ties, public seats and semver')
