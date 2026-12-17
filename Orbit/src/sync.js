const {observe,who,name,ranks}=require('./rules'),{states,integer,update}=require('./participants')
const {skin}=require('./variants'),witch=require('./witch'),{info,extra,names}=require('./blessings')
const btn=(key,t)=>'<button data-action="'+key+'">'+t+'</button>'
const field=(id,t,v,ph='未知',type='number')=>'<label>'+t+'<input id="'+id+'" type="'+type+'" placeholder="'+ph+'" value="'+(v??'')+'"></label>'
const select=(id,t,opts,value)=>'<label>'+t+'<select id="'+id+'">'+Object.entries(opts).map(([k,n])=>'<option value="'+k+'" '+(String(value)===k?'selected':'')+'>'+n+'</option>').join('')+'</select></label>'
const grid=(...fields)=>'<div class="fields">'+fields.join('')+'</div>'
const suits=['黑桃','红桃','梅花','方片']
const marks=['S','H','C','D']
const seats=s=>s.players.map((p,i)=>who(s,i))
const powerOpts=Object.fromEntries(names.map(n=>[n,n+(extra.includes(n)?' · 附加':'')]))
const powerSelect=(p,shop=false,round=1)=>select('power',shop?'商品':'已获得的祝福',
 {...(shop?{刷新:'刷新',...(round>1?{卡牌包:'巫术卡牌包'}:{})}:{'':'无新增'}),...Object.fromEntries(Object.entries(powerOpts).filter(([n])=>!p?.extras.powers.includes(n)))},'')
const suitSelect=()=>select('suit','指定花色',suits,0)
function powers(p){
 const e=p.extras
 return '<h3>巫术祝福　'+e.powers.filter(n=>!extra.includes(n)).length+' / 4</h3>'+
 e.powers.map(n=>'<p><b>'+n+(extra.includes(n)?' · 附加':'')+'</b>　'+info[n]+'</p>').join('')+
 grid(powerSelect(p),suitSelect())+'<p>补记已有祝福时请填写当前上限和额外点数，不会重复叠加获得效果。指定花色仅用于变形、汇聚、壮大和分支。</p>'
}
function seat(s,i){
 const p=s.players[i],e=p.extras,t=skin(s).terms,dlc=!!e.powers,v=observe(s,i)
 if(i&&s.cfg.plugin==='witch')return '<p>仅记录桌上公开的牌与结果，萝卜点由结算自动更新。</p><div class="hand">'+s.hands[i].map((c,j)=>btn('remove-'+i+'-'+j,name(c)+' ×')).join('')+'</div>'+btn('addto-'+i,'放入明牌')+btn('stop-'+i,'记录停牌')+btn('bust-'+i,'确认爆牌')
 const shopping=s.phase==='shop',lib=shopping?e.upcoming?.library||[]:e.library
 const deck=lib?.map(([r,k,m])=>r+(marks[k]||'')+(m?witch.magic[m]:'')).join(' ')
 let text='<div class="hand">'+s.hands[i].map((c,j)=>btn('remove-'+i+'-'+j,name(c)+(c[3]?' · '+witch.magic[c[3]]+' 已消耗':c[2]?' · '+witch.magic[c[2]]:'')+' ×')).join('')+'</div>'
 text+=btn('addto-'+i,'添加明牌')+(i?btn('hidden-'+i,'添加暗牌'):'')+(!dlc||!s.stand[i]?btn('stop-'+i,s.stand[i]?'继续'+t.draw:'记录停牌'):'')
 text+='<h3>实战同步　/　'+(v.known?v.total+' 点':'未录牌')+'</h3>'
 text+=grid(select('status','实际状态',states,p.status),field('limit','点数上限',p.limit),field('points','实际点数',p.points,'按牌面计算'),
 dlc?'<label>'+t.health+'<input id="health" type="hidden" value="'+p.health+'"><button class="seatHp" data-action="wheel-'+i+'" '+(s.phase==='setup'?'':'disabled')+'>'+require('./vitals').meter(p.health,15)+' <b>'+p.health+'</b></button></label>':field('health',t.health,p.health),field('money',t.money,p.balances.main),select('cause','余额变动原因',{unknown:'未知用途',purchase:'可能购买',other:'其他 / 校正'},'unknown'))
 if(dlc){
  text+=grid(field('bonus',t.bonus+' · 常驻',p.bonus),field('boost',t.bonus+' · 本轮',e.boost),field('temp','上限中本轮增减',e.temp),
   field('remaining',shopping?'下一轮牌库张数':'剩余牌数',shopping?e.upcoming?.remaining??10:e.remaining),select('enchant','下次抽牌附术',witch.magic,e.next))
  if(e.unposted)text+='<p>未提供起始余额，期间累计变动 '+e.unposted+'。请录入当前实际金块。</p>'
  text+='<div class="library">'+field('library',shopping?'下一轮已知牌 · 空格分隔':'牌库快照 · 可选',deck,'如 AS 7H QC 10D 6','text')+'</div><p>快照参考权重最高 20%，可留空。S 黑桃　H 红桃　C 梅花　D 方片。可只填点数，附术写作 7H黄金、AS回溯、K多彩、8王国。按实况改牌，剩余牌数含未知牌。</p>'+powers(p)
 }
 text+='<p>实际点数留空时按牌面计算。状态可更正误录。'+(dlc?'手牌移除只校正牌面，撤回抽牌效果请使用撤销。':'')+'</p>'
 return text+'<footer>'+btn('sync-'+i,'保存席位')+'</footer>'
}
function round(s){
 const w=s.cfg.plugin==='witch',t=skin(s).terms
 if(s.phase==='shop'||s.phase==='finished'){
  let html=s.players.map((p,i)=>{
   const r=p.extras.result
   return '<p><b>'+who(s,i)+'</b>　'+(r?(r.rank?'第 '+r.rank+' 名':'未列名次')+'　'+r.total+' 点　':'')+t.health+' '+p.health+(i?'':'　'+t.money+' '+(p.balances.main??'—'))+(p.status==='out'?'　出局':'')+'</p>'
  }).join('')
  if(s.phase==='finished')return html+btn('logs','标记对局结果')
  return html+btn('round','进入巫术商店')
 }
 let html=grid(field('round','当前轮次',s.round),select('actor',t.marker,{...(!w?{'':'未指定'}:{}),...seats(s)},s.turn??''))+btn('saveRound','同步轮次')
 if(s.phase==='setup')return html+'<p>请先保存轮次与各席位数据，完成补录后开始推算。</p>'+btn('complete','完成补录')
 if(!w)return html
 html+='<h3>本轮结算　/　按实战名次确认</h3>'
 let valid=s.players.map((p,i)=>({i,total:witch.finalScore(s,i).total})).filter(x=>!observe(s,x.i).bust).sort((a,b)=>b.total-a.total)
 let fields=[]
 for(let j=0;j<4;j++){
  const i=(s.turn+j)%4,p=s.players[i]
  if(p.status==='out')continue
  const v=observe(s,i),f=witch.finalScore(s,i),rank=v.bust?0:1+valid.filter(x=>x.total>f.total).length
  fields.push(select('place'+i,who(s,i)+' · '+(v.bust?'爆牌':f.total+' 点')+(s.stand[i]||v.bust?'':' · 进行中'),['未列名次','第 1 名','第 2 名','第 3 名','第 4 名'],rank))
 }
 return html+grid(...fields)+'<p>需全员停牌或爆牌。并列、爆牌名次与随机效果请以实战为准。结算将按已保存的轮次和起始标识执行。</p>'+btn('settle','确认结算 · 第 '+s.round+' 轮')
}
function dlc(s){
 if(s.cfg.plugin!=='witch')return '<h3>巫数乱斗　/　4 人</h3><p>同步抽牌、独立牌库、巫术祝福与商店。开新局时加载，当前对局自动归档。</p>'+btn('loadWitch','前往开局设置')
 return btn('combos','组合策略')+btn('round',s.phase==='shop'?'巫术商店':'查看轮次')+btn('settings','切换扩展包')+'<p>萝卜点按结算自动更新，补录或修正时可调整。点击自己的席位同步巫术金块和祝福。随机附术、牌库变化、可选效果和复杂联动请按实际结果补录。</p>'+
 '<h3>附术卡牌</h3><p>多彩可匹配任意花色。黄金获得 5 金块，王国本轮上限 +3，两者抽取后消耗。回溯可直接选择丢弃。</p>'+
 '<h3>巫术祝福　/　'+names.length+'</h3>'+names.map(n=>'<p><b>'+n+(extra.includes(n)?' · 附加':'')+'</b>　'+info[n]+'</p>').join('')
}
function parseDeck(text){
 if(!text.trim())return []
 return text.trim().toUpperCase().split(/[\s,，]+/).map(x=>{
  const m=witch.magic.findIndex((n,i)=>i>0&&i<5&&x.endsWith(n))
  if(m>0)x=x.slice(0,-witch.magic[m].length)
  const k=marks.indexOf(x.slice(-1)),r=k<0?x:x.slice(0,-1)
  if(!ranks.includes(r))throw Error('请按示例填写牌库，如 AS 7H 10D')
  return m>0?[r,k,m]:[r,k]
 })
}
function apply(s,key,i,get){
 const w=s.cfg.plugin==='witch'
 if(key==='complete'){s.resumeRound=s.round;s.phase='live';return '已完成补录'}
 if(key==='saveRound'){
  s.round=integer(get('round'),1,w?15:99999,!w)
  s.turn=integer(get('actor'),0,s.cfg.count-1,!w)
  return '已同步轮次'
 }
 if(key==='sync'){
  const p=s.players[i],e=p.extras
  update(s,i,Object.fromEntries(['limit','status','health','points','money','cause'].map(k=>[k,get(k)])))
  if(w){
   p.health=integer(get('health'),0,10)
   if(!p.health){p.status='out';s.stand[i]=true}
   if(p.balances.main!=null)e.unposted=0
   p.bonus=integer(get('bonus'),-999,999)
   e.boost=integer(get('boost'),-999,999);e.temp=integer(get('temp'),-98,98)
   const pool=s.phase==='shop'?(e.upcoming={}):e
   if(s.phase==='setup'&&(+get('remaining')!==e.remaining||get('library').trim()))e.manualRemaining=true
   pool.remaining=integer(get('remaining'),0,999)
   pool.library=parseDeck(get('library'))
   if(get('library').trim())pool.snapshotAge=0
   if(pool.library.length>pool.remaining)throw Error('已知牌数量超过剩余牌数')
   e.next=integer(get('enchant'),0,5)
   if(get('power'))witch.grant(p,get('power'),+get('suit'),true)
  }
  return who(s,i)+' 已同步'
 }
 if(key==='settle'){witch.settle(s,s.players.map((p,j)=>get('place'+j)));return '已结算第 '+s.round+' 轮'}
 if(key==='next'){witch.next(s);return '第 '+s.round+' 轮开始'}
}
module.exports={seat,round,dlc,apply,parseDeck}
