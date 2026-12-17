const motion=require('./motion'),vitals=require('./vitals'),library=require('./library')
const logs=require('./logview')
const rules=require('./rules'),{outcome}=require('./solver'),{data,commit,newGame,undo,copy}=require('./store'),{slot}=require('./plugins')
const table=require('./table'),settings=require('./settings'),preview=require('./previews'),screen=require('./panels')
const {fan,order,cycle,pitch,controller}=require('./fan'),{target}=require('./layout'),arrow=require('./arrow'),folder=require('./advice'),{isolate}=require('./svg')
const el=id=>document.getElementById(id),view=el('view'),panel=el('panel')
let w,h,layout,analysis,draft=null,game='play',role=0,turn=0,street=2,gesture=null,timer
let ui={rank:'6',mode:'idle',target:null,suit:null},pending=null
const reset=()=>{ui.correct=false;ui.spells=false;ui.spell=null;ui.mode='idle';ui.suit=ui.target=pending=null}
function hint(s){
 clearTimeout(timer);el('toast').textContent=s;timer=setTimeout(()=>el('toast').textContent='',2100)
}
let lastPage='',carousel,landing=null
function render(){
 const before=carousel?.read()
 carousel?.cancel();carousel=null
 const old=motion.snapshot(view)
 const page=game!=='play'?game:draft?'settings':'table'
 const transition=page!==lastPage
 lastPage=page
 function show(html){
  view.innerHTML=html
  if(page==='table'){
   carousel=controller(el('rack'),layout,ui)
   if(before&&!transition)carousel.restore(before)
   carousel.move()
  }
  if(transition)motion.enter(view.firstElementChild,page==='settings'?20:-10,230)
  else if(page==='table'){
   motion.flip(view,old,landing)
   motion.enter(el('report'),6,165)
  }else motion.play(view.firstElementChild,[{opacity:.72},{opacity:1}],145)
  landing=null
 }
 const ratio=view.clientWidth/Math.max(view.clientHeight,1)
 w=Math.max(1600,Math.min(2130,Math.round(900*ratio)));h=Math.max(900,Math.min(1300,Math.round(w/ratio)))
 if(game!=='play'){show(preview(game,role,turn,street));return}
 if(draft){show(settings(w,h,draft));return}
 analysis=outcome(data.game)
 layout=table(data.game,ui,w,h,analysis)
 show(layout.html)
}
function hoverReport(){
 if(ui.spells)return
 el('report').innerHTML=isolate(()=>slot(data.game,'report',[w,h,layout.r,data.game,analysis,ui],folder))
}
function rack(position,release=false){
 carousel?.move(position,release)
 hoverReport()
}
const reduced=motion.reduced
function close(){motion.exit(panel);panel.hidden=true;panel.innerHTML=''}
function storeView(i=0,deck=false){
 if(i)throw Error('仅同步个人牌库')
 require('./shopui')(panel,{data,commit,undo,render,close,hint,safe,next:()=>action('next'),combos:()=>modal('combos')},i,deck)
}
function modal(key,i){
 if(key==='round'&&data.game.phase==='shop'){storeView();return}
 panel.innerHTML=screen(key,i,data,analysis);panel.hidden=false
 motion.enter(panel.firstElementChild)
}
let operation={type:'edit'}
function change(fn,action=operation){let text=commit(fn,action);close();reset();render();hint(text)}
function receive(i){
 const c=[ui.rank,ui.suit]
 landing=view.querySelector('[data-action="suit-'+ui.suit+'"]')?.getBoundingClientRect()
 const first=library.needsOpening(data.game,i)
 change(s=>{
  rules.add(s,i,c);return rules.who(s,i)+' 录入 '+rules.name(c)
 },{type:first?'opening':'add',seat:i,card:c})
 if(!reduced())view.querySelector('[data-action="seat-'+i+'"]')?.parentNode.animate?.([{opacity:.55},{opacity:1}],{duration:220})
}
function pickFor(i){close();pending=i;ui.mode='focus';ui.suit=null;ui.target=i;rack();hint('请选择点数和花色 · '+rules.who(data.game,i))}
function back(){
 if(vitals.cancel())return true
 if(!panel.hidden){close();return true}
 if(ui.spells){reset();render();return true}
 if(draft||game!=='play'||ui.mode!=='idle'){reset();draft=null;game='play';render();return true}
 return false
}
window.orbitBack=back
function action(code){
 const [key,id,j]=code.split('-'),i=Number(id)
 operation={type:key,args:code.split('-').slice(1)}
 if(key==='close'){back();return}
 if(key==='spells'){
  const opening=!ui.spells;reset();ui.spells=opening;render();motion.enter(el('report'));return
 }
 if(key==='spell'){ui.spell=i;hint('请点选自己的目标牌');return}
 if(key==='discardRewind'){change(s=>require('./enchant').discard(s));return}
 if(ui.spells&&key===''){reset();render();return}
 if(ui.spells&&key==='rank'){ui.spells=false;ui.spell=null;render()}
 if(key==='bust'){change(s=>{s.players[i].status='bust';s.stand[i]=true;return '已确认爆牌'});return}
 if(key==='correct'){ui.correct=!ui.correct;render();return}
 if(key==='library'){storeView(i,true);return}
 if(key==='wheel'||key==='health'){
  const s=data.game
  if(s.phase!=='setup'&&!ui.correct)throw Error('请先开启血量修正')
  vitals.open(key==='wheel'?+el('health').value:s.players[i].health,rules.who(s,i),n=>safe(()=>{
   if(key==='wheel'){
    el('health').value=n
    panel.querySelector('.seatHp').innerHTML=vitals.meter(n,15)+' <b>'+n+'</b>'
    if(!n)el('status').value='out'
    else if(el('status').value==='out')el('status').value='auto'
   }else change(next=>{
    vitals.set(next.players[i],n);next.stand[i]=next.players[i].status==='stand'
    return rules.who(next,i)+' 萝卜点 '+n
   },{type:'health',seat:i,amount:n})
  }));return
 }
 if(key==='updates'){require('./updates').show(panel);return}
 if(key==='logs'){logs.show(panel).catch(e=>hint(e.message));return}
 if(['manualLogs','noneLogs','alllogs','exportLogs'].includes(key)){logs.act(key).catch(e=>hint(e.message));return}
 if(['games','history','details','seat','dlc','round','depth','combos'].includes(key)){
  if(key==='seat'&&ui.suit!==null){receive(i);return}
  modal(key,i);return
 }
 if(['play','ddz','poker'].includes(key)){close();draft=null;game=key;reset();render();return}
 if(key==='role'||key==='turn'||key==='street'){
  if(key==='role')role=i;else if(key==='turn')turn=i;else street=i
  render();return
 }
 if(key==='loadWitch'||key==='settings'||key==='count'){
  close();reset();draft=copy(data.game.cfg)
  if(key==='loadWitch')draft.plugin='witch'
  if(key==='count'&&i<4)draft.plugin='base'
  if(key==='count'){draft.count=i;if(draft.seat>=i)draft.seat=1;if(draft.order>=i)draft.order=0}
  render();return
 }
 if(draft){
  if(key==='plugin')draft.plugin=id
  if(key==='lower'||key==='raise')draft.limit=Math.max(1,Math.min(99,draft.limit+(key==='lower'?-1:1)))
  if(key==='set'){
   let v=Number(j)
   draft[id]=id==='count'?v+2:typeof draft[id]==='boolean'?!!v:v
   if(draft.order>=draft.count)draft.order=0
   if(draft.seat>=draft.count)draft.seat=1
  }
  if(key==='toggle')draft[id]=!draft[id]
  if(key==='reset')draft=copy(rules.defaults)
  if(key==='start'){
   const s=rules.create(draft)
   if(s.cfg.dealer&&draft.hole&&draft.seat>0&&!draft.midgame)s.hands[draft.seat].push(['?',0])
   newGame(s);draft=null;reset()
  }
  render();return
 }
 if(key==='rank'){
  if(ui.mode==='focus'&&ui.rank===id){ui.mode='pick'}
  else{ui.rank=id;ui.mode='focus'}
  ui.target=pending;ui.suit=null;rack();return
 }
 if(key==='split'){ui.mode='pick';rack();return}
 if(key==='suit'){
  ui.suit=i
  if(pending!==null){receive(pending);return}
  ui.mode='aim';ui.target=null;rack();hint('点选目标牌区');return
 }
 if(key==='undo'){undo();close();reset();render();return}
 if(key==='demo'){
  let s=rules.create({count:4})
  s.hands=[[['Q',0],['2',2],['6',1]],[['10',2],['K',1]],[['9',0],['8',3]],[['Q',3],['9',2]]]
  s.stand=[false,true,false,true];s.players[1].status=s.players[3].status='stand';s.log=['示例牌局'];newGame(s,'demo');reset();close();render();return
 }
 if(key==='restore'){newGame(copy(data.past[i]),'restore',data.past[i].previousId);reset();close();render();return}
 if(key==='level'){change(s=>{s.cfg.depth=i;return '分析档位已更新'});return}
 if(key==='addto'||key==='hit'){pickFor(key==='hit'?0:i);return}
 if(key==='hidden'){change(s=>{rules.add(s,i,['?',0]);return rules.who(s,i)+' 添加暗牌'});return}
 if(key==='remove'){change(s=>{
  if(s.phase==='shop'||s.phase==='finished')throw Error('已结算，请先撤销结算')
  if(!i&&s.phase==='setup'&&s.cfg.plugin==='witch'&&!s.players[i].extras.manualRemaining)s.players[i].extras.remaining++
  let c=s.hands[i].splice(+j,1)[0];s.stand[i]=false;s.players[i].status='auto'
  return '移除 '+rules.name(c)
 });return}
 if(key==='stop'){change(s=>{
  if(library.needsOpening(s,i))throw Error('请先放入首牌')
  if(!['setup','live'].includes(s.phase)||rules.observe(s,i).bust)throw Error('当前席位已结束')
  if(s.stand[i]&&s.cfg.plugin==='witch')throw Error('本轮已停牌，误录请撤销')
  require('./participants').update(s,i,{status:s.stand[i]?'auto':'stand'})
  return rules.who(s,i)+(s.stand[i]?' 停牌':' 继续')
 });return}
 if(['sync','saveRound','complete','settle','next'].includes(key)){
  const values=Object.fromEntries([...panel.querySelectorAll('input,select')].map(x=>[x.id,x.value]))
  change(s=>require('./sync').apply(s,key,i,k=>values[k]),{...operation,values})
  if(key==='settle')modal('round')
  return
 }
 if(ui.mode!=='idle'){reset();rack()}
}
function safe(cb){try{cb()}catch(e){hint(e.message);if(ui.suit!=null){reset();render()}}}
function xy(e){
 let m=view.querySelector('svg').getScreenCTM()
 return [(e.clientX-m.e)/m.a,(e.clientY-m.f)/m.d]
}
function targetAt([a,b]){
 let i=layout.rects.findIndex(([x,y,w,h])=>a>=x&&a<x+w&&b>=y&&b<=y+h)
 return i<0?null:i
}
view.addEventListener('pointerdown',e=>{
 if(gesture||e.button!==0)return
 let code=e.target.closest('[data-action]')?.dataset.action||''
 let [x,y]=xy(e)
 gesture={id:e.pointerId,x,y,code,initial:ui.rank,origin:carousel?.read().pos}
 view.setPointerCapture(e.pointerId)
})
function setSpell(m,e){
 const list=[...view.querySelectorAll('[data-hand^="hand0-"]')]
 const rects=list.map(n=>n.getBoundingClientRect())
 let j=rects.length-1
 for(let i=0;i<rects.length;i++){
  const r=rects[i]
  if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)j=i
 }
 change(s=>require('./enchant').apply(s,j,m),{type:'enchant',index:j,effect:m})
 motion.enter(view.querySelectorAll('[data-hand^="hand0-"]')[j],-24,260)
}
function point(pos){
 const i=targetAt(pos),from=layout.origin,[x,y]=pos
 if(i!==ui.target){ui.target=i;hoverReport()}
 const d=Math.hypot(x-from[0],y-from[1])
 el('pointer').innerHTML=isolate(()=>{
  if(i!==null)target(...layout.rects[i])
  if(d<22)return
  const bend=Math.min(d*.4,245)*(x>=from[0]?1:-1)
  arrow(from,[from[0]+bend,from[1]-d*.13],[x+bend*.5,y+d*.28],pos,Math.min(1,d/130))
 })
}
view.addEventListener('pointermove',e=>{
 let p=gesture;if(!p||p.id!==e.pointerId||draft||game!=='play')return
 let [x,y]=xy(e),dx=x-p.x
 if(Math.hypot(dx,y-p.y)<10&&!p.moved)return
 p.moved=true
 if(p.code.startsWith('spell-')){
  p.enchant=+p.code.slice(-1)
  el('pointer').innerHTML=isolate(()=>{
   if(targetAt([x,y])===0)target(...layout.rects[0])
   arrow([p.x,p.y],[p.x-52,p.y-65],[x+67,y-45],[x,y],.85)
  })
 }else if(p.code.startsWith('suit-')){
  if(!p.aim){p.aim=true;ui.suit=+p.code.slice(-1);ui.mode='arrow';rack()}
  point([x,y])
 }else if(p.code.startsWith('rank-')||p.code==='split'){
  p.scrolling=true
  p.position=p.origin-dx/pitch(layout.args[2],layout.args[4])
  ui.rank=order[cycle(Math.round(p.position))];ui.mode='focus';ui.suit=null
  rack(p.position)
 }
})
view.addEventListener('pointerup',e=>safe(()=>{
 const p=gesture;if(!p||p.id!==e.pointerId)return
 gesture=null
 if(p.enchant||ui.spell&&p.code==='seat-0'){
  el('pointer').innerHTML=''
  if(targetAt(xy(e))===0)setSpell(p.enchant||ui.spell,e)
  else hint('拖到自己的手牌区以更新附术')
  return
 }
 if(p.aim){
  const i=targetAt(xy(e))
  if(i!==null)receive(i)
  else{reset();ui.mode='focus';render()}
 }else if(p.scrolling){
  rack(null,true)
 }else action(p.code)
}))
view.addEventListener('pointercancel',()=>{gesture=null;reset();render()})
window.addEventListener('orbit-storage-error',()=>hint('本机空间不足，保存可能失败，请及时导出日志'))
panel.addEventListener('change',e=>logs.update(e).catch(err=>hint(err.message)))
let pressed=false
panel.addEventListener('pointerdown',()=>pressed=true)
panel.addEventListener('pointercancel',()=>pressed=false)
panel.addEventListener('click',e=>{if(!pressed&&e.detail)return;pressed=false;let code=e.target.closest('[data-action]')?.dataset.action;if(code)safe(()=>action(code));else if(e.target===panel)close()})
document.addEventListener('keydown',e=>safe(()=>{
 if(e.key==='Escape'){back();return}
 if(!panel.hidden||draft||game!=='play')return
 if(e.ctrlKey&&e.key==='z'){action('undo');return}
 let key=e.key.toUpperCase()
 if(order.includes(key)||key==='0')action('rank-'+(key==='0'?'10':key))
 if(key==='ENTER'&&ui.mode==='focus')action('split')
}))
window.addEventListener('resize',()=>{gesture=null;render()})
render()
