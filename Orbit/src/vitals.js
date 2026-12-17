const {integer}=require('./participants')
const glyphs={
 carrot:'<path fill="#ff8b36" d="M6 9 9 6 15 6 18 9 17 13 12 23 10.8 23 8.4 16H12L7.7 14.3 6.8 11.5H12Z"/><path fill="#ffc079" d="M9 7H14L10.3 9.5H7.8Z"/><path fill="#b6e3b4" d="M10.5 5 8 1 11 2 12 4 14 0 16 0 14 5Z"/>',
 gold:'<path fill="#ffcd4f" d="M12 1 23 9 19 22H5L1 9Z"/><path fill="#ffeaa0" d="M12 1 23 9 17 10 12 6 7 10 1 9Z"/><path fill="#d49028" d="M7 10 12 6 17 10 15 16H9Z"/><path fill="#ffe078" d="M9 16 15 16 19 22H5Z"/>'
}
function svg(key,x=0,y=0,size=24,active=true){
 return '<svg class="resource '+key+(active?'':' spent')+'" x="'+x+'" y="'+y+'" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" style="width:'+size+'px;height:'+size+'px;overflow:visible"><g transform="'+(key==='carrot'?'rotate(23 12 12)':'')+'">'+glyphs[key]+'</g></svg>'
}
function meter(n,size=19){return Array.from({length:10},(_,i)=>svg('carrot',i*size,0,size,i<n)).join('')}
function set(p,n){
 p.health=integer(n,0,10)
 if(!n)p.status='out'
 else if(p.status==='out')p.status='auto'
}
let dismiss=null
function cancel(){if(!dismiss)return false;dismiss(false);return true}
function open(value,who,save){
 cancel()
 const overlay=document.createElement('div')
 overlay.className='altimeter'
 overlay.innerHTML='<div class="altBody"><small>ORBIT　/　HP</small><b>'+who+' · 萝卜点</b><div class="dial" role="slider" aria-label="萝卜点" aria-valuemin="0" aria-valuemax="10" tabindex="0"><div class="reel">'+Array.from({length:11},(_,j)=>'<div data-value="'+(10-j)+'">'+(10-j)+'</div>').join('')+'</div><div class="datum"></div></div><div class="hpDots"></div><small>上下拖动 · 点空白应用</small></div>'
 document.body.append(overlay)
 const dial=overlay.querySelector('.dial'),reel=overlay.querySelector('.reel')
 let n=value,drag=null
 function move(x,instant=false){
  n=Math.round(Math.min(10,Math.max(0,x)))
  reel.style.transition=instant?'none':''
  reel.style.transform='translateY('+((instant?Math.min(10,Math.max(0,x)):n)-10.5)*reel.firstElementChild.offsetHeight+'px)'
  dial.setAttribute('aria-valuenow',n)
  overlay.querySelector('.hpDots').innerHTML=meter(n,16)
  for(const v of reel.children)v.classList.toggle('aimed',+v.dataset.value===n)
 }
 const keys=e=>{
  if(e.key==='Escape'||e.key==='Enter'){e.preventDefault();e.stopImmediatePropagation();dismiss(e.key==='Enter')}
  else if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();move(n+(e.key==='ArrowUp'?1:-1))}
 }
 const resize=()=>move(n,true)
 dismiss=apply=>{
  dismiss=null;window.removeEventListener('resize',resize);document.removeEventListener('keydown',keys,true)
  overlay.classList.add('leaving');setTimeout(()=>overlay.remove(),160)
  if(apply&&value!==n)save(n)
 }
 document.addEventListener('keydown',keys,true);window.addEventListener('resize',resize)
 overlay.onpointerdown=e=>{if(e.target===overlay&&dismiss)dismiss(true)}
 dial.onpointerdown=e=>{
  if(drag)return
  dial.setPointerCapture(e.pointerId)
  drag={y:e.clientY,v:n,id:e.pointerId,t:e.target.dataset.value}
 }
 dial.onpointermove=e=>{
  if(drag?.id===e.pointerId)move(drag.v+(e.clientY-drag.y)/reel.firstElementChild.offsetHeight,true)
 }
 dial.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return
  move(Math.abs(e.clientY-drag.y)<5&&drag.t!==undefined?+drag.t:n)
  drag=null
 }
 dial.onpointercancel=()=>{drag=null;move(n)}
 dial.onwheel=e=>{e.preventDefault();move(n-Math.sign(e.deltaY))}
 move(n,true);dial.focus({preventScroll:true})
}
module.exports={open,cancel,svg,meter,set}
