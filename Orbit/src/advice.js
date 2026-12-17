const {P,W,B,D,A,R,M,T,H,C,Y,muted,thin,ice,spectrum,start,put,rand,g,end,box,path,line,ell,dot,txt,mid,label,cross,clip,ico,star,stripe,num,bar,write,isolate,zone}=require('./svg')
const {score,observe,who}=require('./rules')
const pct=n=>(100*n).toFixed(1)+'%'
function wrap(t,x,y,w,f,ink=B){
 let part='',size=0
 for(let c of t){let add=f*(c.charCodeAt(0)<128?.56:1);if(size+add>w&&!"。，、；！".includes(c)){txt(x,y,part,f,ink,500);y+=f*1.48;part='';size=0}size+=add;part+=c}
 txt(x,y,part,f,ink,500)
}
function folder(w,h,width,s,a,u){
 const scale=width/405,hh=(h-111)/scale
 g(w-width-23,88,scale)
 path('M5 37H96L125 13H382V'+hh+'H5Z','#ac9f7d')
 g(12,26,1,-2);box(0,0,368,hh-38,'#f6f3e7',3,'#cbbf9d');for(let j=0;j<4;j++)bar(18,8+6*j,324,'#acaca1')
 end()
 path('M0 0H171L197 33H405V'+hh+'H0Z','#cdc6ad','none',1,'filter="url(#shade)"')
 path('M0 3H168L194 37H400V'+(hh-4)+'H0Z',P)
 label(21,26,'APOGEE    /    21',H,13);stripe(311,51,89,15)
 let focus=u.mode!=='idle'
 txt(24,91,focus?'录入手牌':'策略建议',25);bar(24,112,351,H)
 if(focus){
  let aimed=u.suit!=null,idx=u.target,valid=idx!=null
  let title=aimed?['黑桃','红桃','梅花','方块'][u.suit]+' '+u.rank:u.mode==='pick'?'选择花色':'点数 '+u.rank
  txt(24,195,title,49)
  txt(25,245,aimed?(valid?'松手加入选中牌区':'移至目标牌区'):u.mode==='pick'?'按住花色牌，拉出箭头':'轻点选中的牌展开花色',22,H,500)
  bar(24,284,350,'#b6b7aa');label(26,336,'TARGET',H,15)
  txt(373,339,valid?who(s,idx):'待选择',23,B,700,'end')
  if(valid){
    let v=observe(s,idx),n=require('./solver').step(v,require('./rules').value(u.rank),v.limit)
    n.bust=n.total>v.limit
    if(s.cfg.plugin==='witch'&&s.phase==='live'&&!s.stand[idx]&&!v.bust){
     try{n=require('./forecast').preview(s,idx,[u.rank,u.suit])}catch{txt(25,383,'请核对牌库或状态',18,R)}
    }
    num(25,430,v.total,70,B);ico(162,404,'arr',H,40)
    num(246,430,n.total,70,n.bust?R:B)
    txt(25,484,n.bust?'预计爆牌':'预计明牌点数',24,n.bust?R:H)
  }else wrap('也可以轻点一张花色牌，再点目标牌区。',25,410,345,22,H)
  bar(24,540,350,'#b6b7aa');txt(25,595,aimed?'移到牌区外松手可取消':'轻点空白处可取消',20,H,500)
 }else{
  txt(21,206,a.title,a.title.length>2?54:78,B,800,'start',-3)
  txt(374,203,a.code,a.code.length>4?34:44,R,700,'end',-1)
  dot(33,252,5,'#497771');txt(49,260,a.kind,20,H,600)
  bar(24,291,350,'#adb1a6')
  wrap(a.details,24,332,350,20)
  if(a.signals.length){
   const evt=a.signals[0]
   txt(24,411,a.branches.some(b=>b.changed)?'潜在购买可能改变建议':('玩家 '+(evt.seat+1)+' 支出 '+(-evt.delta)+(evt.candidates.length?' · 可能购入道具':' · 用途未明')),18,R,600)
  }
  if(a.mine.total>0&&!a.mine.bust&&a.chances.length){
   txt(24,457,'下一张牌',22);txt(374,456,s.cfg.plugin==='witch'?'个人牌库':s.cfg.replacement?'有放回抽牌':'单副牌 · 无放回',17,H,500,'end')
   let cap=a.mine.limit,threshold=Math.min(a.leader||cap,cap)
   let groups=[[],[],[]]
   for(let v of a.chances)groups[(v.next.bust??(v.next.total>cap))?2:v.next.total>=threshold?0:1].push(v)
   let x=24
   groups.forEach((arr,j)=>{
    let prob=arr.reduce((a,b)=>a+b.p,0),c=['#438783','#c59a44','#ca5938'][j]
    if(prob)box(x,478,351*prob,14,c)
    x+=351*prob
    dot(32,530+j*46,6,c);txt(49,538+j*46,[s.cfg.plugin==='witch'?'至少 '+threshold+' 点':threshold===cap?cap+" 点":threshold+"–"+cap+" 点",'低于 '+threshold+' 点','爆牌'][j],20,B,600)
    if(arr.length>0&&arr.length<=3)txt(257,538+j*46,arr.map(v=>v.rank).join(' '),16,H,500,'end')
    num(374,538+j*46,pct(prob),21,B,'end')
   })
  }else{
   label(25,460,'CARD ENTRY',H,15)
   wrap('滑动牌扇，点击抬起的牌选择花色。也可直接点击各席位管理手牌。',25,510,347,22,H)
  }
 }
 if(hh>965){
  bar(25,676,349,'#afb3a5');txt(24,732,'本局记录',22)
  s.log.slice(-Math.min(4,Math.floor((hh-873)/45))).forEach((l,i)=>txt(25,782+i*44,l.slice(0,18),18,H,500))
 }
 bar(25,hh-127,349,'#a6b0a7')
 txt(25,hh-89,s.cfg.plugin==='witch'?'组合策略':'分析档位',19,H,500);txt(334,hh-89,s.cfg.plugin==='witch'?'查看预设':['极速','标准','深度'][s.cfg.depth],20,B,700,'end');ico(360,hh-96,'down',B,17)
 zone(15,hh-127,366,53,s.cfg.plugin==='witch'?'combos':'depth')
 box(24,hh-67,351,47,B);txt(43,hh-35,focus?'查看本局记录':'查看分析依据',20,W);ico(348,hh-43,'arr',P,23)
 zone(20,hh-74,361,59,focus?'history':'details');end()
}
module.exports=folder
