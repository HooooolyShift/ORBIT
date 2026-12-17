const market=require('./market'),packs=require('./pack'),library=require('./library'),vitals=require('./vitals')
const {products,names:goods}=require('./products')
const {info,names,extra}=require('./blessings'),{magic}=require('./witch')
const {ranks,who}=require('./rules'),{integer,balance}=require('./participants')
const {isolate}=require('./svg'),{card}=require('./cards'),motion=require('./motion')
const pad=i=>String(i).padStart(2,'0')
const button=(op,label,cls='',disabled=false)=>'<button data-do="'+op+'" class="'+cls+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
const select=(id,opts,k)=>'<select aria-label="'+id+'" id="'+id+'">'+opts.map((v,i)=>'<option value="'+i+'" '+(i===k?'selected':'')+'>'+v+'</option>').join('')+'</select>'
const coin=()=>vitals.svg('gold',0,0,18)
const art=c=>'<svg class="miniCard" viewBox="-66 -90 132 180">'+isolate(()=>card(0,0,120,c[0],Math.max(0,c[1]),0,false,false,c[2]))+'</svg>'
const tabNames=['祝福','卡牌包','牌库改动']
const sections=[names,goods.filter(n=>!products[n].change),goods.filter(n=>products[n].change)]
function mount(panel,api,initial=0,deckOnly=false){
 if(initial!==0)throw Error('仅同步自己的商店与牌库')
 let i=initial,page=0,group=0,suit=0,ench=0,mode=0,chosen=0,drag=null,deck=deckOnly,buf,count,source=[],search=''
 const state=()=>api.data.game,owner=()=>state().players[i],shelf=()=>market.board(state(),i)
 const $=q=>panel.querySelector(q)
 function read(){
  const e=library.target(state(),i)
  buf=e.library.map(c=>c.slice());count=e.remaining
 }
 if(deck)read()
 else if(shelf().pack){
  const spec=products[shelf().pack.name]
  suit=spec.suit??0;ench=spec.magic?1:0
 }
 function commit(action,fn){
  api.commit(fn,action)
  api.render()
 }
 function send(op,params={}){
  const a={type:'market',op,seat:i,...params}
  commit(a,s=>market.apply(s,a))
  if(op==='buy'||op==='refresh'||op==='skip'||op==='choose'){chosen=0;page=0;mode=0
   const spec=products[shelf().pack?.name]
   suit=spec?.suit??0;ench=spec?.magic?1:0
  }
  if(op==='candidate')chosen=shelf().pack.options.length-1
  draw(op)
 }
 function sidebar(s,p,b){
  const powers=market.ordinary(p)
  return '<aside class="checkout"><small>ORBIT　 /　 '+(deck?'LIBRARY':b.pack?'SELECTION':'SUPPLY')+'</small>'+
   '<h2>'+(deck?'个人牌库':b.pack?b.pack.name:'巫术商店')+'</h2>'+
   '<div class="shopHealth"><div>'+vitals.meter(p.health,16)+'<span>'+p.health+'</span></div></div>'+
   '<div class="wallet">'+coin()+'<span>巫术金块</span>'+button('balance',p.balances.main??'同步','amount')+'</div>'+
   '<div class="owned"><div>巫术祝福　'+powers.length+' / 4</div>'+[0,1,2,3].map(k=>'<span>'+pad(k+1)+'　'+(powers[k]||'—')+'</span>').join('')+
   p.extras.powers.filter(n=>extra.includes(n)).map(n=>'<span>＋　'+n+'</span>').join('')+'</div>'+
   (deck?'':button('deck','下轮牌库　›','outline'))+'</aside>'
 }
 function toolbar(s,b){
  const caption=deck?(s.phase==='shop'?'下一轮快照':'剩余牌快照'):b.pack?(b.pack.base?'变化效果':'候选牌')+'　'+b.pack.options.length+' / '+(b.pack.base?4:packs.step(b.pack).limit):'货架　/　'+b.slots.filter(Boolean).length+' 张'
  return '<div class="rackHead"><b>第 '+s.round+' 轮</b>　'+caption+
   (!deck&&!b.pack?button('minus','−')+button('plus','＋'):'')+'<div class="push"></div>'+
   (deck?'':button('undo','撤销')+button('combos','组合策略'))+button('exit',deck&&!deckOnly?'返回商店':'关闭 ×')+'</div>'
 }
 function storeCards(s,p,b){
  return b.slots.map((item,j)=>{
   const n=item?.name,active=chosen===j
   const inner=!item?'<span class="bayNo">'+pad(j+1)+'</span><span>拖入商品</span>':
    '<small>'+(item.sold?'已售出':info[n]?extra.includes(n)?'附加祝福':'巫术祝福':products[n].change?'牌库改动':'卡牌包')+'　'+pad(j+1)+'</small><b>'+n+'</b><div class="price">'+coin()+(item.cost??market.price(s,i,n)??'实价')+'</div>'
   return '<button data-do="slot:'+j+'" data-slot="'+j+'" class="bay '+(item?'filled':'')+(active?' chosen':'')+(item?.sold?' sold':'')+'">'+inner+'</button>'
  }).join('')
 }
 function candidateCards(p,b){
  const opts=b.pack.options,advice=packs.recommendations(p,b.pack),tie=opts.length>1&&advice.every(a=>a.best)
  if(!opts.length)return '<div class="emptyShelf">从下方录入实战中出现的选项</div>'
  return opts.map((o,j)=>button('slot:'+j,(o.card?art(o.card):'<b>'+o.effect+'</b>')+
   '<small>'+(o.card?magic[o.card[2]]:'牌库改动')+'</small>'+(advice[j].best&&!tie&&opts.length>1?'<em>推荐</em>':''),
   'bay candidate '+(j===chosen?'chosen':''))).join('')
 }
 function deckCards(){
  if(!buf.length)return '<div class="emptyShelf">快照可留空　/　下方点选或拖入已知牌</div>'
  return buf.map((c,j)=>button('removeCard:'+j,art(c)+'<small>'+packs.label(c)+' ×</small>','bay pocket')).join('')
 }
 function controls(s,p,b){
  if(deck)return '<b>牌库余量</b><input type="number" id="deckCount" min="0" max="999" value="'+count+'"><span>已录 '+buf.length+' 张　·　点牌移除</span><div class="push"></div>'+button('empty','清空快照')+button('saveDeck','保存快照','hot')
  if(b.pack){
   const o=b.pack.options[chosen]
   if(!o)return '同步选项后，按祝福、花色和点数推荐。<div class="push"></div>'+button('skip','未选牌')
   const tips=packs.recommendations(p,b.pack),r=tips[chosen],best=tips.findIndex(x=>x.best)
   const stage=packs.step(b.pack)
   const selecting=stage.change&&!b.pack.base
   const canRemove=!b.pack.base||stage.change==='random'
   return '<div class="reason"><b>'+(tips.length===1?'已录入':tips.every(x=>x.best)?'当前选项并列':r.best?'推荐当前项':best>=0?'推荐第 '+(best+1)+' 项':'选择目标')+'</b>　'+r.why+'</div>'+
    (canRemove?button('removeOption','移除'):'')+button('skip','未选牌')+button('choose',selecting?'选此牌':'确认选择','hot')
  }
  const item=b.slots[chosen],n=item?.name
  if(!n)return '<div class="reason">把下方商品拖入货架，或点选空位后点击商品。</div><b>'+(market.discount(s,i)?'首个祝福半价 · 3':'祝福 · 6')+'</b>'
  const txt=info[n]||products[n].desc
  const why=market.reason(s,i,n)
  return '<div class="reason"><b>'+n+'</b>　'+txt+'</div>'+(item.sold?'<b>已购买</b>':
   (['壮大','变形','分支','汇聚'].includes(n)?select('selectedSuit',['黑桃','红桃','梅花','方片'],suit):'')+(market.price(s,i,n)==null?'<input id="actualCost" type="number" placeholder="实价">':'')+button('clear','移除')+button('buy',why||'购买 · '+(market.price(s,i,n)??'实价'),'hot',!!why))
 }
 function sourceBar(s,p,b){
  const cards=deck||b.pack
  if(cards){
   const spec=deck?null:products[b.pack.name]
   const effects=!deck&&b.pack.base
   const options=effects?packs.step(b.pack).effects:spec?.ranks||ranks
   source=options.map(x=>!effects?{card:[x,suit,ench]}:{effect:x})
   const pickSuit=spec?.suit!=null?['黑桃','红桃','梅花','方片'][suit]:select('paletteSuit',['♠ 黑桃','♥ 红桃','♣ 梅花','♦ 方片'],suit)
   if(effects&&spec.change!=='random')return '<div class="tools">目标牌　'+packs.label(b.pack.base)+'</div><div class="emptyShelf">选择上方效果，确认后写入下一轮牌库。</div>'
   return '<div class="tools">'+(!effects?pickSuit+select('magic',magic.slice(0,5),ench):'目标牌　'+packs.label(b.pack.base))+
    '<div class="push"></div><span>点选或向上拖入</span></div><div class="palette '+(!effects?'ranks':'effects')+'">'+options.map((v,j)=>'<button data-source="'+j+'">'+(!effects?art(source[j].card):v)+'</button>').join('')+'</div>'
  }
  const list=sections[group].filter(n=>!search||n.includes(search)||info[n]?.includes(search))
  source=list.slice(page*10,page*10+10).map(name=>({name}))
  return '<div class="tools">'+tabNames.map((n,j)=>button('group:'+j,n,!search&&group===j?'on':'',s.round===1&&j>0)).join('')+'<input id="searchGoods" placeholder="搜索商品" maxlength="14"><div class="push"></div>'+button('prev','‹','',!page)+(page+1)+' / '+Math.max(1,Math.ceil(list.length/10))+button('more','›','',(page+1)*10>=list.length)+'</div><div class="palette goods">'+source.map(({name:n},j)=>'<button data-source="'+j+'" class="'+(!info[n]?'special':'')+'">'+n+' <span>'+coin()+(market.price(s,i,n)??'实价')+'</span></button>').join('')+'</div>'
 }
 function bottom(s,p,b){
  if(deck)return '<span>快照仅作参考，权重最高 20%，随抽牌降低。实战牌面优先。</span>'
  if(b.pack)return '<span>'+products[b.pack.name].desc+'　推荐仅作参考。</span>'
  return '<span>已刷新 '+b.refreshes+' 次</span>'+(b.refreshes?'<input id="refreshFee" type="number" min="'+(b.lastFee+1)+'" placeholder="实价 ≥ '+(b.lastFee+1)+'">':'')+
   button('refresh',b.refreshes?'按实价刷新':'免费刷新','refresh')+'<div class="push"></div>'+button('next',s.round<15?'下一轮　→':'后续奖励待确认','hot',s.round>=15)
 }
 function draw(op='open'){
  const s=state(),p=owner(),b=shelf(),old=$('.bays')?.scrollLeft||0,scroll=$('.bays')?.scrollTop||0
  const length=deck?buf.length:b.pack?b.pack.options.length:b.slots.length
  chosen=Math.max(0,Math.min(chosen,length-1))
  panel.hidden=false
  panel.innerHTML='<article class="shop">'+sidebar(s,p,b)+'<section class="counter">'+toolbar(s,b)+
   '<div class="bays '+(!deck&&!b.pack?'shelves':'')+'" data-drop="true">'+(deck?deckCards():b.pack?candidateCards(p,b):storeCards(s,p,b))+'</div><div class="orderLine">'+controls(s,p,b)+'</div><div class="stock">'+sourceBar(s,p,b)+'</div><div class="payline">'+bottom(s,p,b)+'</div></section></article>'
  const root=$('.shop')
  if($('#searchGoods'))$('#searchGoods').value=search
  $('.bays').scrollLeft=old;$('.bays').scrollTop=scroll
  if(op==='resize')$('.bays').scrollTop=$('.bays').scrollHeight
  if(op==='offer')$('.bay.chosen')?.scrollIntoView({block:'nearest',inline:'nearest'})
  if(['candidate','resize','append'].includes(op))$('.bays').scrollLeft=$('.bays').scrollWidth
  if(op==='open')motion.enter(root,18,235)
  else if(['more','prev','group','mode','suit'].includes(op))motion.enter($('.palette'),7,165)
  else if(['refresh','buy','choose','skip'].includes(op)){
   root.querySelectorAll('.bay').forEach((el,k)=>motion.play(el,[{transform:'translateY(15px)',opacity:0},{transform:'none',opacity:1}],205,Math.min(k,6)*34))
  }else{
   motion.enter($('.orderLine'),5,155)
   motion.enter($('.bay.chosen')||$('.bay:last-child'),-6,165)
  }
  bind(root)
 }
 function insert(idx,slot){
  const item=source[idx]
  if(deck){
   buf.push(item.card);count=Math.max(count,buf.length);draw('append')
  }else if(shelf().pack)send('candidate',item)
  else{
   const slots=shelf().slots
   if(slot==null){
    if(!slots[chosen])slot=chosen
    else slot=slots.findIndex(x=>!x)
    if(slot<0)throw Error('货架已满，请拖到要替换的商品上')
   }
   chosen=slot;send('offer',{index:slot,...item})
  }
 }
 function act(code){
  const [op,v]=code.split(':'),k=+v,s=state(),p=owner(),b=shelf()
  if(op==='exit'){
   if(deck&&!deckOnly){deck=false;chosen=0;draw();return}
   api.close();return
  }
  if(op==='balance'){
   $('.wallet').innerHTML='<input id="goldNow" placeholder="当前金块" type="number" min="0" value="'+(p.balances.main??'')+'">'+button('setBalance','保存')
   $('#goldNow').focus();return
  }
  if(op==='setBalance'){
   const amount=integer($('#goldNow').value,0,999999999)
   commit({type:'balance',seat:i,amount},state=>{
    const q=state.players[i]
    balance(q,'main',amount);q.extras.unposted=0
    return '已同步巫术金块'
   });draw(op);return
  }
  if(op==='deck'){deck=true;read();draw();return}
  if(op==='empty'){buf=[];draw(op);return}
  if(op==='removeCard'){buf.splice(k,1);draw(op);return}
  if(op==='saveDeck'){
   commit({type:'snapshot',seat:i,cards:buf,remaining:count},s=>library.save(s,i,buf,count))
   if(deckOnly){api.close();api.hint('个人牌库快照已保存')}
   else{deck=false;draw()}
   return
  }
  if(op==='undo'){api.undo();api.render();if(state().phase==='shop')draw();else api.close();return}
  if(op==='combos'){api.combos();return}
  if(op==='next'){api.next();return}
  if(op==='refresh'){send(op,{fee:$('#refreshFee')?.value});return}
  if(op==='buy'){send(op,{index:chosen,suit:+($('#selectedSuit')?.value||0),fee:$('#actualCost')?.value});return}
  if(op==='plus'||op==='minus'){send('resize',{delta:op==='plus'?1:-1});return}
  if(['clear','removeOption','skip','choose'].includes(op)){send(op,{index:chosen,target:$('#targetCard')?.value});return}
  if(op==='slot')chosen=k
  if(op==='group'){group=k;page=0;search=''}
  if(op==='mode')mode=k
  if(op==='more')page++
  if(op==='prev')page--
  draw(op)
 }
 function bind(root){
  root.onclick=e=>{
   const cmd=e.target.closest('[data-do]')?.dataset.do
   if(cmd)api.safe(()=>act(cmd))
   const tile=e.target.closest('[data-source]')
   if(tile&&e.detail===0)api.safe(()=>insert(+tile.dataset.source))
  }
  root.oninput=e=>{
   if(e.target.id==='deckCount')count=e.target.value
   if(e.target.id==='searchGoods'&&!e.isComposing){
    search=e.target.value.trim();page=0
    const tmp=document.createElement('div');tmp.innerHTML=sourceBar(state(),owner(),shelf())
    $('.palette').replaceWith(tmp.querySelector('.palette'))
    const tools=$('.tools'),field=$('#searchGoods')
    while(field.nextSibling)field.nextSibling.remove()
    const end=tmp.querySelector('input')
    while(end.nextSibling)tools.appendChild(end.nextSibling)
   }
  }
  root.oncompositionend=e=>root.oninput(e)
  root.onchange=e=>{
   if(e.target.id==='paletteSuit'||e.target.id==='magic'){
    if(e.target.id==='paletteSuit')suit=+e.target.value
    else ench=+e.target.value
    draw('suit')
   }
  }
  root.onpointerdown=e=>{
   const tile=e.target.closest('[data-source]')
   if(!tile||drag||e.button!==0)return
   e.preventDefault();root.setPointerCapture(e.pointerId)
   drag={id:e.pointerId,idx:+tile.dataset.source,x:e.clientX,y:e.clientY,tile}
  }
  function clearTarget(){root.querySelectorAll('.over').forEach(el=>el.classList.remove('over'))}
  function target(e){
   const v=document.elementFromPoint(e.clientX,e.clientY)
   return v?.closest(deck||shelf().pack?'[data-drop]':'[data-slot]')
  }
  root.onpointermove=e=>{
   if(drag?.id!==e.pointerId)return
   if(!drag.copy&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)return
   if(!drag.copy){
    const copy=drag.copy=drag.tile.cloneNode(true),r=drag.tile.getBoundingClientRect()
    copy.className='parcel';copy.style.width=r.width+'px';copy.style.height=r.height+'px'
    root.append(copy);drag.tile.classList.add('held')
   }
   drag.copy.style.left=e.clientX+'px';drag.copy.style.top=e.clientY+'px'
   clearTarget();target(e)?.classList.add('over')
  }
  root.onpointercancel=root.onpointerup=e=>{
   if(drag?.id!==e.pointerId)return
   const d=drag,to=target(e);drag=null
   d.copy?.remove();d.tile.classList.remove('held');clearTarget()
   if(e.type==='pointercancel'||d.copy&&!to)return
   api.safe(()=>insert(d.idx,to?.dataset.slot===undefined?null:+to.dataset.slot))
  }
 }
 draw()
}
module.exports=mount
