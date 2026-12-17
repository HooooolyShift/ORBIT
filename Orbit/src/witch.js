const {integer,balance}=require('./participants'),{info,extra,limits,bonuses}=require('./blessings')
const {observe,score,value}=require('./rules')
const magic=['无附术','多彩','黄金','回溯','王国','回溯并丢弃']
const face=c=>['J','Q','K'].includes(c[0]), digit=c=>+c[0]>=2&&+c[0]<=10
const match=(c,k)=>c[2]===1||c[1]===k
const has=(p,n)=>!!p.extras.powers?.includes(n)
const fresh=()=>({remaining:10,library:[],snapshotAge:0,next:0,temp:0,boost:0,offset:0,used:{},draws:0})
function init(s){
 for(const [i,p] of s.players.entries()){
  p.health=Math.min(10,p.health??10)
  if(i){
   if(!p.extras.public){p.extras={public:true};p.balances={};p.funds=[];p.bonus=0;p.limit=s.cfg.limit;p.points=null}
  }else if(!p.extras.powers)Object.assign(p.extras,fresh(),{powers:[],suits:{}})
 }
 s.turn??=0
 s.round??=1
}
function gold(p,n,cause='reward'){
 if(n>0&&has(p,'孤注一掷'))return
 if(p.balances.main!==null)balance(p,'main',Math.max(0,p.balances.main+n),cause)
 else p.extras.unposted=(p.extras.unposted||0)+n
}
function cap(p,n,perm=false){
 const d=Math.max(1,Math.min(99,p.limit+n))-p.limit
 p.limit+=d
 if(!perm)p.extras.temp=(p.extras.temp||0)+d
}
function grant(p,n,suit,baseline=false){
 if(!Object.hasOwn(info,n)||has(p,n))throw Error('请选择尚未持有的祝福')
 const e=p.extras
 if(!extra.includes(n)&&e.powers.filter(x=>!extra.includes(x)).length>=4)throw Error('普通祝福已满 4 个')
 e.powers.push(n);e.suits[n]=suit
 if(!baseline){cap(p,limits[n]||0,true);p.bonus+=bonuses[n]||0}
}
function draw(s,i,c){
 let p=s.players[i],e=p.extras,h=s.hands[i],prev=h.at(-1),on=n=>has(p,n)
 if(observe(s,i).bust||s.stand[i])throw Error('本轮已结束，请检查席位状态')
 if(i){h.push(c);if(observe(s,i).total>p.limit){p.status='bust';s.stand[i]=true}return}
 if(!e.remaining||h.length>=15)throw Error('已达手牌上限或牌库已空，请同步牌库')
 const matchCard=x=>c[0]===x[0]&&(x[1]===c[1]||x[1]===-1)
 let idx=e.library.findIndex(x=>matchCard(x)&&x[1]===c[1]&&(x[2]||0)===(c[2]||e.next))
 if(idx<0)idx=e.library.findIndex(matchCard)
 const enchant=e.next||(c[2]??e.library[idx]?.[2]??0)
 c.length=2
 e.snapshotAge=(e.snapshotAge||0)+1
 if(idx>=0)e.library.splice(idx,1)
 else if(e.library.length>=e.remaining){e.library=[];e.snapshotAge=0}
 e.remaining--;e.next=0;e.draws++
 if(enchant===2)gold(p,5,'golden')
 if(enchant===4)cap(p,3)
 if(enchant===5){s.discard.push(c);return}
 if(enchant===1||enchant===3)c[2]=enchant
 if(enchant===2||enchant===4){c[2]=0;c[3]=enchant}
 while(on('裁军')&&h.length>=3)s.discard.push(h.shift())
 if(on('忌惮'))s.players.forEach(q=>{if(q.status!=='out')cap(q,2)})
 if(on('一即为三')){e.remaining++;e.library.push(['3',-1])}
 if(on('不义之财'))gold(p,-2,'draw')
 if(on('虚张声势'))cap(p,-5)
 if(c[0]!=='?'){
  if(on('双生子')){if(h.some(x=>x[0]!=='?'&&value(x[0])===value(c[0])))e.boost++;else cap(p,1)}
  if(digit(c)){
   if(on('夺城')&&+c[0]>=8)cap(p,4)
   if(on('歌利亚'))e.offset+=10
   if(on('换血')){if(+c[0]<5)gold(p,1);else c[0]=String(+c[0]-1)}
  }
  if(face(c)){
   if(on('传承')&&prev&&face(prev)){e.boost+=3;if(!enchant)c[2]=2}
   if(on('列王')&&h.every(face)&&(e.used.kings||0)<3){
    e.used.kings=(e.used.kings||0)+1;cap(p,3);gold(p,1)
   }
  }
  if(on('积累')&&prev&&(match(prev,c[1])||c[2]===1)){e.boost++;gold(p,1)}
  if(on('壮大')&&match(c,e.suits.壮大)){cap(p,1);gold(p,1)}
  if(on('绯色之形')&&(match(c,1)||match(c,3)))cap(p,1)
  if(on('黑色幽默')&&(match(c,0)||match(c,2)))cap(p,1)
  const suitNames=['昭示哀悼','昭示赤诚','昭示奔放','昭示规则']
  if(suitNames.some((n,k)=>on(n)&&match(c,k)))e.boost++
 }
 h.push(c)
 // A manual score is a snapshot, including hidden cards. Continue conservatively as hard points.
 if(p.points!==null&&c[0]!=='?')p.points+=score([c],p.limit-p.points).total
 for(const n of e.powers){
  const over=observe(s,i).total-p.limit
  if(over<=0)break
  if(e.used[n])continue
  if(n==='暴君'&&over>=9)cap(p,10)
  else if(n==='7的挽歌'&&over+p.limit<=24)p.points=21
  else if(n==='命结')p.points=over
  else if(n==='复生'){p.health=Math.min(10,p.health+1);cap(p,2,true);gold(p,3)}
  else continue
  e.used[n]=true
 }
 if(observe(s,i).total>p.limit){p.status='bust';s.stand[i]=true}
}
function reward(round,rank){
 integer(round,1,15);integer(rank,0,4)
 const top=Math.min(10,round<=5?6:round+2)
 return [top-[3,0,1,2,2][rank],rank===1?0:round===1?1:round<=3?2:3]
}
function finalScore(s,i){
 let p=s.players[i],h=s.hands[i],e=p.extras,on=n=>has(p,n)
 if(i)return {total:observe(s,i).total,gain:0,hp:0}
 let total=observe(s,i).total+p.bonus+e.boost,gain=on('金块增殖')?3:0,hp=0
 let faces=h.filter(face).length
 if(on('簇拥')){let n=Math.floor(h.length/5)*2;total+=n;gain+=n}
 if(on('末位之金')&&h.length===15)total+=10
 if(on('联姻')&&faces>=2){total+=3;gain+=3}
 if(on('众王之礼'))gain+=faces*2
 if(on('7的赠物')&&h.some(c=>c[0]==='7'))gain+=2
 if(on('消耗战'))total+=Math.floor(e.remaining/3)
 if(on('集群')&&h.length&&[0,1,2,3].some(k=>h.every(c=>c[0]!=='?'&&match(c,k)))){total+=6;gain+=4}
 if(on('花车游行'))total+=Math.min(4,new Set(h.filter(c=>c[2]!==1&&c[0]!=='?').map(c=>c[1])).size+h.filter(c=>c[2]===1).length)
 if(on('7的解放')&&total===21){total*=2;gain+=3}
 if(on('三位魔王')&&h.length===3&&['J','Q','K'].every(r=>h.some(c=>c[0]===r))){total=66;hp=2}
 return {total,gain,hp}
}
function settle(s,ranks){
 if(s.phase!=='live')throw Error('请先完成补录或开始对决')
 if(!s.players.every((p,i)=>s.stand[i]||observe(s,i).bust))throw Error('请先同步所有席位的停牌或爆牌状态')
 for(let j=0;j<4;j++){
  const i=(s.turn+j)%4,p=s.players[i]
  if(p.status==='out')continue
  const rank=integer(ranks[i],0,4)
  if(rank===1&&observe(s,i).bust)throw Error('爆牌者不能为第一名')
  const [money,damage]=reward(s.round,rank),f=finalScore(s,i)
  p.extras.result={rank,money,damage,...f}
  p.health=Math.max(0,Math.min(10,p.health+f.hp)-damage)
  if(!i)gold(p,money+f.gain,'settled')
  if(!p.health)p.status='out'
  else {
   if(has(p,'昭示规则')&&s.hands[i].filter(c=>match(c,3)).length>=3)cap(p,1,true)
  }
 }
 s.phase=s.players.filter(p=>p.status!=='out').length<=1?'finished':'shop'
 if(s.phase==='shop')for(const p of s.players)if(p.status!=='out'){
  if(has(p,'食腐者'))cap(p,2,true)
  if(has(p,'变形'))cap(p,1,true)
 }
}
function next(s){
 if(s.players[0].extras.market?.pack&&s.players[0].status!=='out')throw Error('请先完成所有席位的牌包选牌')
 if(s.phase!=='shop'||s.round>=15)throw Error('没有可用的下一轮结算表')
 s.round++;s.phase='live';s.discard=[]
 s.players.forEach((p,i)=>{
  const e=p.extras
  s.hands[i]=[];s.stand[i]=false;p.points=null
  if(p.status==='out')return
  if(i){p.status='auto';p.limit=s.cfg.limit;p.extras={public:true};return}
  p.status='auto';p.limit=Math.max(1,p.limit-e.temp)
  Object.assign(e,fresh(),e.upcoming||{},{result:null})
  delete e.upcoming
  if(e.remaining&&e.library.length===e.remaining){
   if(has(p,'授勋')&&e.library.every(face))e.boost+=e.remaining
   if(has(p,'同化')&&[0,1,2,3].some(k=>e.library.every(c=>match(c,k))))e.boost+=8
   if(has(p,'分支')){
    const d=Math.floor(e.library.filter(c=>match(c,e.suits.分支)).length/2)
    cap(p,d);e.boost+=d
   }
  }
  if(has(p,'不义之财'))gold(p,9)
  if(has(p,'兵源完备'))cap(p,2*Math.floor(e.remaining/5))
 })
 if(s.players[s.turn].status==='out')s.turn=s.players.findIndex(p=>p.status!=='out')
}
module.exports={init,draw,grant,settle,next,finalScore,reward,magic,has,gold,cap}
