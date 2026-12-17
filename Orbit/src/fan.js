const {B,A,H,spectrum,put,g,end,box,path,line,ell,dot,mid,star,isolate}=require('./svg')
const {card}=require('./cards')
const order='A 2 3 4 5 6 7 8 9 10 J Q K'.split(' ')
const cycle=x=>((x%13)+13)%13
const pitch=(width,tall)=>Math.min(75,(width-158*(tall?.94:1))/12)
const delta=(a,b)=>cycle(a-b+6.5)-6.5
const mix=(a,b,k)=>a+(b-a)*k
const clamp=x=>Math.min(1,Math.max(0,x))
function face(r){
 g(0,0,1,0,'data-fan="'+r+'" data-action="rank-'+r+'"')
 box(-60,0,120,170,'url(#card)',7,'#acb1ac',1.1,'filter="url(#shade)"')
 box(-55,5,110,160,'none',4,'#b3b7af')
 mid(-38,41,r,r==='10'?25:33,B,700,-1)
 line(-48,52,-28,52,'#7b8d90');star(-38,66,8,H)
 dot(0,96,39,'none','#b0bbba')
 ell(0,96,53,14,'none','#8699a1',1,'transform="rotate(-35 0 96)"');dot(43,64,2.5,A)
 g(0,0,1,0,'class="orb"');star(0,93,23,'#536e7a');end()
 for(let j=0;j<3;j++)path('M-55 '+(151-j*4)+'H-35Q-9 '+(151-j*4)+' 6 '+(122-j*4)+'L54 '+(60-j*4),'none',spectrum[2-j],4.2)
 g(0,0,1,0,'class="raised" opacity="0"')
 box(-60,0,120,170,'none',7,A,3)
 mid(0,107,r,r==='10'?44:57,B,700,-2)
 star(42,29,8,H);end();end()
}
function fan(cx,h,width,mode,tall,rank,suit){
 const z=width/2
 g(cx,h)
 box(-z,-99,width,99,'#14263288')
 path('M-'+z+' 2V-104Q0 -158 '+z+' -104V2Z','url(#tray)','#deeaea55',1.5)
 put('<g id="wheel">');order.forEach(face);end()
 put('<g id="suit-fan"></g>');end()
 return origin(cx,h,tall,suit)
}
function origin(cx,h,tall,suit){
 const k=tall?.94:1
 return [cx+(123*k)*(suit-1.5),h-182*k]
}
// The thirteen actual card nodes persist through a gesture. Only the transparent
// card at the far edge crosses the stacking boundary when the wheel wraps.
function controller(root,layout,ui){
 const [cx,h,width,,tall]=layout.args,k=tall?.94:1
 const wheel=root.querySelector('#wheel'),group=root.querySelector('#suit-fan')
 const cards=Array.from(wheel.children).map((node,index)=>({node,index,orb:node.querySelector('.orb'),text:node.querySelector('.raised')}))
 let state={pos:order.indexOf(ui.rank),lift:0,spread:0},id,previous='',suitFaces=[]
 function paint(v){
  state=v
  const {pos,lift,spread}=v
  const gap=mix(pitch(width,tall),Math.min(65,(width*.5-210*k)/5),lift)
  const step=Math.min(40,(width*.5-360*k)/(tall?3:5))
  const sorted=cards.map(c=>({...c,d:delta(c.index,pos)})).sort((a,b)=>a.d-b.d)
  if(sorted[0].node!==wheel.firstElementChild){
   if(sorted[0].node===wheel.lastElementChild)wheel.prepend(wheel.lastElementChild)
   else if(sorted[12].node===wheel.firstElementChild)wheel.append(wheel.firstElementChild)
   else wheel.append(...sorted.map(c=>c.node))
  }
  for(const {node,index,orb,text,d} of sorted){
   const a=Math.abs(d),t=a<1?.5+.5*Math.cos(a*Math.PI):0,hi=clamp(lift*t)
   const shift=Math.sin(Math.min(1,a)*Math.PI/2)*Math.sign(d)
   const x=mix(d*gap+shift*(135*k-gap)*lift,d*step+shift*(304*k-step),spread)
   const y=-96*k+18*(d/6)**2-88*k*t*lift
   const alpha=clamp((6.5-a)*2)*(1-clamp(spread*3)*t)*(tall&&a>4.5?1-clamp(spread):1)
   node.setAttribute('transform','translate('+x+' '+y+') rotate('+d*.62+') scale('+k*(1-.2*spread*(1-t))+')')
   node.setAttribute('opacity',alpha)
   node.style.pointerEvents=alpha<.12?'none':''
   node.dataset.action=ui.mode==='focus'&&order[index]===ui.rank?'split':'rank-'+order[index]
   text.setAttribute('opacity',hi);orb.setAttribute('opacity',1-hi)
  }
  if(spread>.001){
   const key=ui.rank+'/'+ui.suit
   if(previous!==key){
    previous=key
    group.innerHTML=isolate(()=>{
     for(let j=0;j<4;j++){
      put('<g data-action="suit-'+j+'">')
      card(0,0,113,ui.rank,j,0,ui.suit===j)
      if(ui.suit!=null&&ui.suit!==j)box(-56.5,-79,113,158,'#111c264c',8)
      end()
     }
    })
    suitFaces=Array.from(group.children)
   }
   group.style.pointerEvents=['pick','aim','arrow'].includes(ui.mode)?'':'none'
   group.setAttribute('opacity',clamp(spread*3))
   suitFaces.forEach((n,j)=>n.setAttribute('transform','translate('+((j-1.5)*123*k*spread)+' '+(-103*k-85*k*(lift-1))+') scale('+k+')'))
  }else if(previous){group.replaceChildren();previous=''}
  layout.origin=origin(cx,h,tall,ui.suit)
 }
 function move(position,release=false){
  cancelAnimationFrame(id)
  const a=state,drag=position!=null
  if(drag){paint({pos:position,lift:1,spread:0});return}
  const b={pos:a.pos+delta(order.indexOf(ui.rank),a.pos),lift:ui.mode==='idle'?0:1,spread:['pick','aim','arrow'].includes(ui.mode)?1:0}
  if(require('./motion').reduced()||ui.mode==='arrow'||(a.pos===b.pos&&a.lift===b.lift&&a.spread===b.spread&&!release)){paint(b);return}
  const time=performance.now(),duration=release?290:235
  function frame(now){
   const t=clamp((now-time)/duration),z=t-1,back=1+2.6*z*z*z+1.6*z*z
   const ease=1-(1-t)**3
   const oscillation=Math.sin(Math.PI*t)*Math.sin(Math.PI*2*t)
   paint({pos:mix(a.pos,b.pos,release?back:ease),
    lift:mix(a.lift,b.lift,b.lift?back:ease)+(release?.105*oscillation:0),
    spread:mix(a.spread,b.spread,b.spread?back:ease)})
   if(t<1)id=requestAnimationFrame(frame)
  }
  frame(time)
 }
 paint(state)
 return {move,read:()=>state,restore:v=>paint(v),cancel:()=>cancelAnimationFrame(id)}
}
module.exports={fan,order,cycle,pitch,controller}
