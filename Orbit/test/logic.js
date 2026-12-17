const assert=require('node:assert/strict')
const {add,score,create}=require('../src/rules'),{outcome,deck}=require('../src/solver')
let s=create({count:2,replacement:false})
const cards=r=>r.split(' ').map((v,i)=>[v,i%4])
assert.equal(score(cards('A A 9')).total,21)
assert.equal(score(cards('A A K')).total,12)
assert.equal(score(cards('A 6')).soft,true)
assert.equal(score(cards('A 6 K')).soft,false)
add(s,0,['9',0]);assert.throws(()=>add(s,1,['9',0]))
assert.equal(deck(s).reduce((a,b)=>a+b),51)
s=create({count:2,dealer:true});s.hands=[cards('K 6'),cards('6 ?')]
assert.equal(outcome(s).code,'STAND')
s.cfg.seat=0;s.hands[0]=cards('A 6');assert.equal(outcome(s).code,'STAND')
s.cfg.soft17=true;assert.equal(outcome(s).code,'HIT')
s=create({count:4});s.hands=[cards('Q 2 6'),cards('K K'),cards('9 8'),cards('9 Q')]
s.stand[1]=true;assert.equal(outcome(s).code,'HIT')
assert.ok(Math.abs(outcome(s).bust-10/13)<1e-10)
s.hands[0]=cards('A Q');assert.equal(outcome(s).code,'STAND')
s.hands[0]=cards('K K 2');assert.equal(outcome(s).code,'BUST')
for(let n=2;n<=4;n++)for(let goal=0;goal<3;goal++)for(let dealer of [true,false])for(let replacement of [true,false])for(let depth=0;depth<3;depth++){
 s=create({count:n,goal,dealer,replacement,depth})
 s.hands=[cards('3 4'),cards('6 ?'),cards('8 9'),cards('Q 7')].slice(0,n)
 let v=outcome(s);assert.ok(v.best>=0&&v.best<=1.000001)
 assert.ok(Math.abs(v.chances.reduce((sum,r)=>sum+r.p,0)-1)<1e-8)
}
for(let mode of ['ddz','poker'])for(let i=0;i<3;i++){
 const svg=require('../src/previews')(mode,i,0,2)
 assert.doesNotMatch(svg,/NaN|undefined|rotate\(true|rotate\(false/)
}
console.log('Rules, DLC, 108 solver setups and preview layouts passed')
