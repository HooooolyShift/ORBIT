const journal=require('./journal'),store=require('./store'),{download}=require('./archive')
const {skin}=require('./variants')
const results={unknown:'未标记',win:'胜',loss:'负',tie:'平',bust:'爆牌'}
const selected=new Set()
let list=[],node
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const btn=(k,t)=>'<button data-action="'+k+'">'+t+'</button>'
const pad=n=>String(n).padStart(2,'0')
const art=()=>'<svg viewBox="0 0 295 450" preserveAspectRatio="xMidYMid slice">'+require('./svg').isolate(()=>require('./art').space(450,450))+'</svg>'
function draw(){
 const pos=node.querySelector('.register')?.scrollTop||0
 let current=store.data.session.id
 let html='<article class="logs"><aside><div class="print">'+art()+'</div><div class="folio"><b>ORBIT</b> &nbsp; / &nbsp; ARCHIVE</div><div class="stats"><small>本机存档　/　TOTAL</small><strong>'+pad(list.length)+'</strong><span> 局</span><div class="ticks"></div></div></aside>'
 html+='<div class="sheet"><header><div><small>FLIGHT RECORDS　 /　 21</small><strong>对局日志</strong></div><div class="auto">本机自动保存</div>'+btn('close','关闭　×')+'</header>'
 html+='<section>'+btn('alllogs','全选')+btn('manualLogs','仅实战')+btn('noneLogs','清空选择')+'<span>已选 <b id="amount">'+pad(selected.size)+'</b> / '+pad(list.length)+'</span></section>'
 html+='<div class="colhead"><span>开始时间</span><span>模式 / 人数</span><span>操作</span><span>我的点数</span><span>结果标记</span></div><div class="register">'
 if(!list.length)html+='<div class="blank">暂无记录<p>录入第一张牌后，本局会自动存入这里。</p></div>'
 list.forEach((j,i)=>{
  const d=new Date(j.started),t=skin({cfg:{plugin:j.plugin}}).terms
  const time=[d.getHours(),d.getMinutes(),d.getSeconds()].map(pad).join(':'),date=d.getFullYear()+'.'+pad(d.getMonth()+1)+'.'+pad(d.getDate())
  const currentGame=j.id===current
  const tag=(currentGame?'当前局':j.ended?'归档':'未完')+(j.source==='demo'?' · 示例':j.source==='restore'?' · 恢复':j.midgame?' · 残局':'')
  html+='<div class="row '+(selected.has(j.id)?'picked':'')+'"><label><input type="checkbox" data-row="'+i+'" '+(selected.has(j.id)?'checked':'')+'><span>'+esc(time)+'<small>'+esc(date)+'</small></span>'
  html+='<span>'+(j.dealer?'庄家模式':t.mode)+' · '+j.count+'人<small class="'+(currentGame?'live':'')+'">'+tag+(j.plugin==='witch'?' / 第 '+j.round+' 轮':'')+'</small></span>'
  html+='<span>'+j.steps+' 步</span><span class="myPoints">'+j.total+(j.plugin==='witch'?'<small>'+t.health+' '+(j.health??'—')+'</small>':'')+'</span></label>'
  html+='<select aria-label="本局结果" data-result="'+i+'" class="'+j.result+'">'+Object.entries(results).map(([k,v])=>'<option value="'+k+'" '+(j.result===k?'selected':'')+'>'+v+'</option>').join('')+'</select></div>'
 })
 node.innerHTML=html+'</div><footer><div><b>ZIP　/　JSON</b><small>含索引和逐局记录，胜负以手动标记为准。</small></div><button id="download" data-action="exportLogs">打包导出　 ↗</button></footer></div></article>'
 node.querySelector('.register').scrollTop=pos
}
async function show(panel){
 selected.clear();node=panel;node.innerHTML='<article>读取本机日志…</article>';node.hidden=false
 const pending=node.firstChild
 list=await journal.load()
 if(!node.hidden&&pending===node.firstChild)draw()
}
async function update(e){
 let t=e.target
 if(t.dataset.row!==undefined){
  let id=list[+t.dataset.row].id
  if(t.checked)selected.add(id);else selected.delete(id)
  node.querySelector('#amount').textContent=pad(selected.size)
  t.closest('.row').classList.toggle('picked',t.checked)
 }
 if(t.dataset.result!==undefined){
  let j=list[+t.dataset.result]
  if(j.id===store.data.session.id)store.result(t.value)
  else await journal.label(j.id,t.value)
  j.result=t.value;t.className=t.value
 }
}
async function act(code){
 if(code==='noneLogs')selected.clear()
 if(code==='manualLogs'||code==='alllogs'){
  selected.clear();list.filter(j=>code==='alllogs'||j.source==='manual').forEach(j=>selected.add(j.id))
 }
 if(code==='exportLogs'){
  if(!selected.size)throw Error('请先勾选需要导出的牌局')
  const ids=[...selected],records=await journal.load(ids)
  if(records.length!==ids.length)throw Error('部分记录无法读取，请重开日志检查')
  await download(records);return
 }
 draw()
}
module.exports={show,update,act}
