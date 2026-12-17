const ranks='A 2 3 4 5 6 7 8 9 10 J Q K'.split(' ')
const value=r=>r==='A'?1:Math.min(+r||10,10)
function score(cards,limit=21){
 let low=0,ace=false
 for(const [r] of cards){if(r==='?')continue;low+=value(r);ace||=r==='A'}
 const soft=ace&&low+10<=limit
 return {low,ace,soft,total:low+(soft?10:0),bust:low>limit}
}
const {init}=require('./participants')
const defaults={limit:21,midgame:false,plugin:'base',count:3,dealer:false,seat:1,soft17:false,replacement:true,ties:true,order:0,goal:0,depth:1,hole:true}
function create(settings={}){
 const cfg={...defaults,...settings}
 require('./variants').variant({cfg}).configure?.(cfg)
 if(cfg.seat>=cfg.count)cfg.seat=1
 if(cfg.order>=cfg.count)cfg.order=0
 return init({cfg,hands:Array.from({length:cfg.count},()=>[]),stand:Array(cfg.count).fill(false),discard:[],log:[]})
}
function who(s,i){return (i===0?'我':'玩家 '+(i+1))+(s.cfg.dealer&&s.cfg.seat===i?' · 庄家':'')}
function known(s){return s.hands.flat().concat(s.discard).filter(c=>c[0]!=='?')}
function check(s,c){
 if(c[0]==='?')return
 if(!ranks.includes(c[0])||![0,1,2,3].includes(c[1]))throw Error('牌面无效')
 const freshDeck=s.cfg.plugin==='witch'&&s.round===1&&!s.cfg.midgame&&!s.players[0].extras.powers.length
 if((!s.cfg.replacement||freshDeck)&&known(s).some(x=>x[0]===c[0]&&x[1]===c[1]))throw Error('这张牌已录入或弃置，请检查花色')
}
function add(s,i,c){
 check(s,c)
 if(!s.cfg.replacement&&s.hands.flat().length+s.discard.length>=52)throw Error('牌库已空')
 if(s.hands[i].length>=(s.cfg.plugin==='witch'?15:22))throw Error('请检查手牌数量')
 const p=s.players[i]
 if(s.phase!=='setup'&&p.status!=='auto'&&p.status!=='active')throw Error('该席位已结束，请先改为进行中')
 if(!['setup','live'].includes(s.phase))throw Error('当前阶段不能抽牌')
 const pack=require('./variants').variant(s)
 if(pack.onDraw&&s.phase==='live')return pack.onDraw(s,i,c.slice())
 if(s.phase==='setup'&&pack.onSnapshot)pack.onSnapshot(s,i,c)
 s.hands[i].push(c.slice())
 if(s.phase==='live')p.points=null
}
function name(c){return c[0]==='?'?'暗牌':['♠','♥','♣','♦'][c[1]]+c[0]}
function observe(s,i){
 let p=s.players[i],offset=p.extras?.offset||0,v=score(s.hands[i],p.limit-offset)
 v.low+=offset;v.total+=offset
 if(p.points!=null)v={low:p.points,ace:false,soft:false,total:p.points,bust:p.points>p.limit}
 const forced=p.status==='bust'||p.status==='out'
 return {...v,limit:p.limit,forced,bust:forced||(p.status==='auto'&&v.bust),conflict:!forced&&p.status!=='auto'&&v.bust,known:p.points!=null||s.hands[i].length>0}
}
module.exports={observe,ranks,value,score,create,known,check,add,who,name,defaults}
