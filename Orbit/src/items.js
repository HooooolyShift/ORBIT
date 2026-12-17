const {P,W,B,D,A,R,M,T,H,C,Y,muted,thin,ice,spectrum,start,put,rand,g,end,box,path,line,ell,dot,txt,mid,label,cross,clip,ico,star,stripe,num,bar,write,isolate,zone}=require('./svg')
const {cover}=require('./art'),{states}=require('./participants'),{observe}=require('./rules')
function cargo(h,width,s,tall,correction=false,witch=false){
 const {terms:t,icons}=require('./variants').skin(s)
 const action=s.phase==='shop'?t.store:s.phase==='finished'?'结算结果':witch?'轮次结算':'轮次与'+t.marker
 const k=width/304,bh=(h-62)/k,setup=s.phase==='setup',n=s.players.length
 g(0,62,k)
 box(0,0,304,bh,'#101c25e6');line(303,0,303,bh,thin)
 txt(23,49,'对局同步',26,P);label(181,47,'SYNC',T,14);ico(271,38,'set',P,22)
 cover(22,71,260,tall?189:124)
 box(22,71,260,tall?189:124,'#111c265c')
 box(25,76,142,81,'#111c26ed')
 label(35,100,setup?'SNAPSHOT':'ROUND',T,13)
 txt(35,138,setup?'残局补录':'第 '+(s.round??'—')+' 轮',25,W)
 zone(0,0,304,tall?267:197,'round')
 if(witch&&!setup){
  box(161,76,118,50,correction?A:'#162f3e',2,thin)
  mid(220,108,correction?'结束修正':'血量修正',19,W)
  zone(154,68,136,69,'correct')
 }
 const top=tall?294:226,step=Math.min(tall?150:112,(bh-181-top)/4)
 txt(23,top,'席位',18,M);txt(278,top,witch?t.health+' / '+t.money:'上限   /   '+t.money,17,M,500,'end')
 s.players.forEach((p,i)=>{
  let y=top+17+i*step,v=observe(s,i)
  bar(22,y,259)
  if(s.turn===i){box(0,y,304,step,'#8db9b51c');box(0,y,5,step,A)}
  const lineY=y+step/2
  const status=v.conflict?'待核对':p.status!=='auto'?states[p.status]:v.bust?'预计爆牌':v.known?'进行中':'待录入'
  if(!witch||!i)zone(0,y,304,step,'seat-'+i)
  g(0,0,1,0,'pointer-events="none"')
  if(witch){
   const meter=require('./vitals')
   if(i){
    txt(22,lineY-6,'玩家 '+(i+1),20,W)
    txt(278,lineY-6,p.health+' / 10',20,T,700,'end')
    g(21,lineY+5);put(meter.meter(p.health,25));end()
   }else{
   txt(22,lineY-21,i?'玩家 '+(i+1):'我',21,W)
   txt(107,lineY-21,status,17,v.bust?Y:M,500)
   put(meter.svg(icons.money,205,lineY-41,23))
   num(278,lineY-21,p.balances.main??'—',21,Y,'end')
   g(19,lineY-13);put(meter.meter(p.health,21));end()
   txt(278,lineY+6,p.health+'/10',17,P,700,'end')
   txt(22,lineY+33,'上限 '+p.limit+'    余 '+p.extras.remaining,16,T,500)
   txt(278,lineY+33,'祝福 '+require('./market').ordinary(p).length+'/4',16,T,500,'end')
   }
  }else{
   txt(23,lineY-4,(s.cfg.dealer&&s.cfg.seat===i?'庄家 · ':'')+(i?'玩家 '+(i+1):'我'),20,W)
   txt(277,lineY-4,'≤ '+p.limit,20,T,700,'end')
   txt(23,lineY+25,status,17,v.bust?Y:M,500)
   txt(277,lineY+25,t.money+'  '+(p.balances.main??'—'),17,Y,600,'end')
  }
  end()
  if(witch&&(setup||correction))zone(9,y,281,step,'health-'+i)
 })
 let b=bh-136
 box(22,b,260,54,setup?A:'#263e50',2,thin)
 ico(49,b+27,setup?'ok':icons.marker,P,22)
 txt(74,b+35,setup?'完成补录':action,20,P);ico(253,b+27,'next',P,18)
 zone(14,b-3,275,61,setup?'complete':'round')
 ico(38,b+96,'history',M,19);txt(62,b+103,'对局日志',18,M,600);zone(8,b+66,151,62,'logs')
 if(icons.power)ico(181,b+96,icons.power,T,18)
 txt(270,b+103,t.extension,18,M,600,'end');zone(172,b+66,121,62,'dlc')
 end()
}
module.exports=cargo
