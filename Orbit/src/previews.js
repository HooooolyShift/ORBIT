const {P,W,B,D,A,R,M,T,H,C,Y,muted,thin,ice,spectrum,start,put,rand,g,end,box,path,line,ell,dot,txt,mid,label,cross,clip,ico,star,stripe,num,bar,write,isolate,zone}=require('./svg')
const {starscape,patch}=require('./art'),{card,logo}=require('./cards'),{brackets}=require('./layout')
function chip(x,y,f,c){for(let i=0;i<f;i++){let b=y-i*5;ell(x,b,28,15,c,D,2);ell(x,b,23,11,'none',P,3,'stroke-dasharray="6 5"');ell(x,b,13,7,'none',P,1)}}
function preview(game,role,turn,street){
 let dd=game=='ddz',w=2000,h=900
 start(w,h);starscape(w,h);box(0,0,w,66,P);path('M0 0H217L192 66H0Z',D);stripe(195,58,66,15,-68);logo(44,33,.75,W)
 txt(256,43,dd?'斗地主':'德州扑克',26);ico(412,33,'down',B,19);zone(0,0,462,65,'games')
 txt(502,41,'界面预览',22,R);txt(1862,42,'返回 21 点',23);ico(1832,34,'back',B,22);zone(1750,0,250,66,'play')
 box(0,66,292,834,'#0d1b25aa');box(1613,90,358,784,P);stripe(1866,90,105,16)
 txt(1639,151,dd?'出牌记录':'下注记录',29);bar(1639,178,305,H)
 function tabs(y,names,k,id){names.forEach((t,i)=>{box(26,y+i*76,240,59,i===k?P:'#233743');mid(146,y+i*76+38,t,22,i===k?B:P);zone(26,y+i*76,240,59,id+'-'+i)})}
 txt(26,127,dd?'我的角色':'牌局阶段',26,P)
 if(dd){
  tabs(159,['地主','农民 · 地主上家','农民 · 地主下家'],role,'role')
  txt(26,461,'出牌顺序',26,P);tabs(489,['先手','后手'],turn,'turn')
  txt(28,760,'本局倍数',19,T);num(28,840,'× 4',58,P)
  for(let i=0;i<2;i++){
   let x=325+640*i
   box(x,96,610,277,'url(#veil)');brackets(x,96,610,277,M)
   let master=role===i+1
   txt(x+25,147,(i?'上家':'下家')+'  /  '+(master?'地主':'农民'),26,W)
   num(x+27,255,master?18:i?15:12,66,master?Y:W);txt(x+30,301,'剩余张数',19,M)
   if(i)mid(x+390,241,'不出',43,M)
   else{card(x+333,236,124,'7',3,-6);card(x+450,236,124,'7',0,6)}
  }
  txt(337,440,'地主底牌',23,P)
  ;['3','8','A'].forEach((r,i)=>card(521+67*i,433,56,r,(role?[1,2,1]:[1,0,3])[i]))
  txt(332,538,'我的手牌',28,P)
  let cards=['3','3','4','4','5','6','7','8','8','9','9','10','J','J','Q','K','K','A','A','2']
  if(role)cards.splice(0,3)
  txt(1549,539,cards.length+' 张',25,W,700,'end')
  cards.forEach((r,i)=>card(419+i*1048/(cards.length-1),715-(r=='8'?38:0),170,r,[1,0,2,3,2,3,1,0,1,0,3,2,1,2,0,3,1,0,3,2][i+(role?3:0)],0,r==='8'))
 }else{
  tabs(160,['翻牌前','翻牌','转牌','河牌'],street,'street')
  txt(27,555,'盲注',21,T);num(27,605,'50 / 100',36)
  txt(27,719,'我的筹码',22,T);num(27,799,'8,450',51)
  ell(950,461,600,328,'#112f3ab5',T,2)
  ell(950,461,588,315,'none',thin)
  ;['小盲','大盲','枪口位','关煞位'].forEach((n,i)=>{
   let x=343+i*311;box(x,94,288,126,B,3,thin);txt(x+15,128,n,21,T);num(x+15,188,['4,200','9,060','6,800','5,550'][i],29)
   card(x+198,157,59,'?',0,-9);card(x+239,157,59,'?',0,7)
  })
  chip(852,321,4,R);chip(899,319,6,Y)
  txt(953,308,'底池',22,P);num(1017,311,'1,450',37)
  ;['10','J','6','Q','4'].forEach((r,i)=>{
   let x=605+173*i
   if(i<[0,3,4,5][street])card(x,467,149,r,[0,0,2,1,3][i])
   else box(x-74,362,148,210,'none',9,M,2,'stroke-dasharray="9 7"')
  })
  card(882,731,168,'A',0,-6);card(1013,731,168,'K',0,6)
  txt(550,730,'我  /  按钮位',26,P);dot(761,720,28,P);mid(761,729,'D',24,B)
  chip(1195,718,9,R);chip(1245,719,7,Y)
 }
 let rows=dd?['上家     单张 A','我         不出','下家     对 7','上家     不出']:['小盲      下注 50','大盲      下注 100','枪口位   跟注','关煞位   加注']
 rows.forEach((r,i)=>{txt(1641,241+i*72,r,22);bar(1639,267+i*72,305,'#afb2a6')})
 txt(1641,652,'策略分析',24);txt(1641,705,'此玩法仅展示示例牌局。',20,H,500)
 box(1638,764,309,71,B);mid(1792,810,'切换玩法',22,W);zone(1638,764,309,71,'games')
 put('</svg>');return write()
}
module.exports=preview
