const {g,end,put,box,path,ell,line,dot,mid,txt,zone,star,B,W,P,T,H,A}=require('./svg')
const {magic,gold,cap}=require('./witch'),{observe,name}=require('./rules')
const colors=['','#bcf9ef','#ffcf58','#a5c2fd','#94d9ff']
function defs(){
 const gradient=(id,stops,angle)=>'<linearGradient id="'+id+'" x1="0" y1="0" x2="'+angle+'" y2="1">'+stops.map((c,i)=>'<stop offset="'+i/(stops.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>'
 return gradient('anodized',['#92eff7','#b5a4f1','#f5baeb','#ffe3ac','#67f0cf','#87aeef','#e1b4fc','#d4fbd8'],.83)+
 gradient('bullion',['#a86515','#f5b531','#fff2ab','#df941d','#fae88c','#ffcf59','#a1580e'],.62)+
 gradient('sky',['#d3f4ff','#77cdfb','#46a6e4','#b6ebff'],.35)+
 '<radialGradient id="well"><stop stop-color="#061020"/><stop offset=".48" stop-color="#183054"/><stop offset="1" stop-color="#476b9a"/></radialGradient>'
}
function surface(m){
 if(!m)return
 const fill=['','anodized','bullion','well','sky'][m]
 box(-59,-83,118,166,'url(#'+fill+')',8)
 box(-54,-78,108,156,'none',6,m===3?'#e3f6ffad':'#fffde5ad',1)
 if(m===1){
  for(let j=0;j<18;j++)ell(0,0,49-j*1.7,70-j*2.7,'none',j%2?'#fefbff7a':'#5558c024',1,'transform="rotate('+(j*6-42)+')"')
  path('M-56 4L17 -80H39L-56 44Z','#ffffff3b')
  star(34,-44,13,W);star(-34,44,10,W)
 }else if(m===2){
  for(let j=-74;j<77;j+=2)line(-51,j,51,j,'#fffbdd33',.5)
  path('M-53 35L32 -78H45L-53 57Z M-54 16L17 -78H25L-54 25Z','#fffdd63f')
  box(-50,-74,100,148,'none',5,'#985a1b94',1.4)
  star(-30,-32,10,'#fffbe6');star(34,36,13,W)
 }else if(m===3){
  for(let i=0;i<13;i++){
   const d=52*Math.pow(.846,i)
   dot(0,0,d,'none',i%3?'#a3e5ff9e':'#e7f5ff',Math.max(.65,d*.05))
  }
  for(let j=0;j<24;j++){g(0,0,1,15*j);line(0,-54,0,-46,'#efffff',1);end()}
 }else{
  for(let i=0;i<7;i++)ell(0,0,23+i*4,45+i*4,'none','#e1fbff8a',1)
  path('M-30 -20L-12 -8L-16 -24L0 -42L16 -24L12 -8L30 -20L22 8H-22Z',B)
  path('M-20 12H20L17 17H-17Z M0 -32L5 -20L0 -13L-5 -20Z',B)
  star(0,-19,10,'#cef2ff');star(29,-36,8,W)
 }
}
function windowPanel(w,h,width,s){
 const {card}=require('./cards')
 const k=width/405
 g(w-width-23,88,k)
 const hh=(h-111)/k
 box(0,0,405,hh,'#132635',3,T,1.5)
 require('./svg').stripe(0,0,148,12)
 txt(22,66,'附术卡牌',28,P);txt(377,64,'关闭 ×',19,T,600,'end')
 zone(308,12,95,74,'spells')
 txt(22,110,'拖到我的牌面，或点选后再点牌',20,T,500)
 ;[1,3,4,2].forEach((m,j)=>{
  const x=104+(j%2)*196,y=244+Math.floor(j/2)*258
  put('<g data-action="spell-'+m+'">')
  card(x,y,138,'A',m%4,0,false,false,m)
  mid(x,y+127,magic[m],22,colors[m])
  box(x-89,y-98,178,235,'transparent');end()
 })
 const last=s.hands[0].some(c=>c[2]===3)
 if(last){box(20,hh-119,365,47,'#42596a');mid(202,hh-87,'丢弃最近一张回溯牌',20,P);zone(20,hh-119,365,47,'discardRewind')}
 txt(22,hh-32,'空手时，为下一张牌指定附术',19,T,500)
 end()
}
function apply(s,j,m){
 if(!['live','setup'].includes(s.phase))throw Error('请在对决中操作')
 const p=s.players[0],e=p.extras,c=s.hands[0][j]
 if(m<1||m>4||p.status==='out')throw Error('无法更新附术')
 if(!c){e.next=m;return '下一张牌 · '+magic[m]}
 if(c[3])throw Error('一次性附术已消耗，误录请撤销')
 if(c[2]===m)throw Error('这张牌已有此附术')
 c[2]=m
 if(s.phase==='live'&&(m===4||m===2)){
  c[2]=0;c[3]=m
  if(m===2)gold(p,5,'golden')
  else{
   cap(p,3)
   if(p.status==='bust'&&observe(s,0).total<=p.limit){p.status='auto';s.stand[0]=false}
  }
 }
 return name(c)+' · '+magic[m]+(c[3]?' 已消耗':'')
}
function discard(s){
 const h=s.hands[0]
 const idx=h.map(c=>c[2]).lastIndexOf(3)
 if(idx<0)throw Error('尚无回溯牌')
 s.discard.push(...h.splice(idx,1))
 const p=s.players[0]
 p.points=null
 if(p.status==='bust'&&observe(s,0).total<=p.limit){p.status='auto';s.stand[0]=false}
 return '已丢弃回溯牌'
}
module.exports={defs,surface,windowPanel,apply,discard}
