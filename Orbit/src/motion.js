// Local interaction timing. Keep SVG authored transforms on the child of the animated node.
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
const ease='cubic-bezier(.19,.78,.23,1)'
function play(el,frames,ms=200,delay=0){
 if(!el?.animate||reduced())return
 return el.animate(frames,{duration:ms,delay,easing:ease,fill:'backwards'})
}
function enter(el,y=14,time=220){
 play(el,[{opacity:.22,transform:'translateY('+y+'px)'},{opacity:1,transform:'translateY(0)'}],time)
}
function exit(panel){
 if(panel.hidden||reduced()||!panel.firstElementChild)return
 const ghost=panel.cloneNode(true)
 ghost.id='';ghost.className='panelExit'
 for(const el of ghost.querySelectorAll('[id],[data-action],[data-row],[data-result]')){
  for(const key of ['id','data-action','data-row','data-result'])el.removeAttribute(key)
 }
 ghost.setAttribute('aria-hidden','true');ghost.inert=true
 document.body.append(ghost)
 ghost.firstElementChild.scrollTop=panel.firstElementChild.scrollTop
 play(ghost,[{opacity:1},{opacity:0}],160)
 play(ghost.firstElementChild,[{transform:'translateY(0)'},{transform:'translateY(12px)'}],160)
 setTimeout(()=>ghost.remove(),170)
}
function snapshot(root){
 const old={}
 if(root&&!reduced())for(const el of root.querySelectorAll('[data-hand]'))old[el.dataset.hand]=el.getBoundingClientRect()
 return old
}
function flip(root,old,from){
 if(!root||reduced())return
 const f=root.querySelector('svg').getScreenCTM()?.a||1
 for(const el of root.querySelectorAll('[data-hand]')){
  const to=el.getBoundingClientRect(),b=old[el.dataset.hand]||from
  const dx=b?b.left-to.left+(b.width-to.width)/2:0,dy=b?b.top-to.top:to.height*.48
  if(b&&Math.abs(dx)+Math.abs(dy)<.2)continue
  const frames=[{transform:'translate('+dx/f+'px,'+dy/f+'px)',opacity:b?1:.28}]
  if(!old[el.dataset.hand])frames.push({transform:'translate(0px,-5px)',offset:.85,opacity:1})
  frames.push({transform:'translate(0px,0px)',opacity:1})
  play(el,frames,260)
 }
}
module.exports={enter,exit,flip,snapshot,play,reduced}
