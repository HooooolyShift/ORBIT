// Stable semantic keys. A pack overrides only its own labels and SVG slots.
const base={
 name:'基础模式',
 terms:{health:'生命值',money:'货币',bonus:'额外点数',power:'增益',store:'商店',draw:'要牌',library:'牌库',marker:'行动人',mode:'全员对抗',extension:'扩展包'},
 icons:{mode:'person',extension:'plug',marker:'order',draw:'plus',health:null,money:null,power:null}
}
const witch={
 name:'巫数乱斗',
 terms:{health:'萝卜点',money:'巫术金块',power:'巫术祝福',store:'巫术商店',draw:'抽牌',marker:'起始标识',mode:'巫数乱斗',extension:'巫术祝福'},
 icons:{health:'carrot',money:'gold',mode:'card',extension:'plug',marker:'order',draw:'card'},
 configure(cfg){Object.assign(cfg,{count:4,dealer:false,replacement:true,order:0,goal:0,ties:true})},
 init(s){require('./witch').init(s)},
 onSnapshot(s,i){
  if(i)return
  const e=s.players[i].extras
  if(!e.manualRemaining)e.remaining=Math.max(0,e.remaining-1)
 },
 onDraw(s,i,c){require('./witch').draw(s,i,c)},

 strategy(s){return require('./forecast')(s)},
 ui:{sidebar(...args){return require('./items')(...args,true)}}
}
const registry={base,witch}
function variant(s){return registry[s.cfg.plugin]||base}
function skin(s){
 const v=variant(s)
 return {name:v.name,terms:{...base.terms,...v.terms},icons:{...base.icons,...v.icons}}
}
module.exports={registry,variant,skin}
