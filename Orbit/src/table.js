const {P,W,B,D,A,R,M,T,H,C,Y,muted,thin,ice,spectrum,start,put,rand,g,end,box,path,line,ell,dot,txt,mid,label,cross,clip,ico,star,stripe,num,bar,write,isolate,zone}=require('./svg')
const {skin}=require('./variants')
const {card}=require('./cards'),{observe}=require('./rules'),{brackets}=require('./layout')
const {starscape}=require('./art'),header=require('./header'),cargo=require('./items'),folder=require('./advice'),{fan}=require('./fan')
function spread(cards,x,y,max,face,seat){
 let n=cards.length
 if(n==0){
  box(x-face/2,y-face*.69,face,face*1.38,'#0d1d293b',8,M,2,'stroke-dasharray="9 7"')
  ico(x,y,'plus',M,32);return
 }
 let step=Math.min(face*.8,(max-face)/Math.max(1,n-1))
 cards.forEach(([r,k,m,spent],i)=>{let f=(i-(n-1)/2)/Math.max(1,(n-1)/2)
  put('<g data-hand="hand'+seat+'-'+i+'-'+r+k+'">')
  card(x+step*(i-(n-1)/2),y+4*Math.abs(f),face,r,k,n>5?0:f*5,false,false,m||spent)
  if(spent){const px=x+step*(i-(n-1)/2);box(px-face*.4,y+face*.44,face*.8,face*.19,B,2);mid(px,y+face*.58,'已消耗',face*.12,P)}
  end()
 })
}
function seat(s,rect,i,tall,lead){
 const [x,y,w,h]=rect,hand=s.hands[i],v=observe(s,i),dealer=s.cfg.dealer&&s.cfg.seat==i
 const c=lead?Y:ice
 g(x,y);box(0,0,w,h,'url(#veil)',1,'#a5b9bd38')
 brackets(0,0,w,h,lead?Y:'#a4bdc3b0',1.6,12)
 box(0,0,5,53,lead?Y:T);txt(19,37,dealer?'庄家':'玩家 '+(i+1),24,W)
 if(lead&&w>320)ico(120,27,'crown',Y,22)
 txt(w-17,36,v.conflict?'待核对':v.bust?(v.forced?(s.players[i].status==='out'?'出局':'已爆牌'):'预计爆牌'):s.stand[i]?'已停牌':hand.length?hand.length+' 张':'待录入',19,v.bust?A:c,500,'end')
 bar(18,54,w-36,thin)
 let midY=(h+54)/2,cw=Math.min((h-95)/1.4,(w-114)/1.8,tall?185:145)
 let sx=w>600?58:17
 num(sx,midY+11,v.known?v.total:'–',w<330?44:60,c)
 txt(sx,midY+47,hand.some(c=>c[0]=='?')?'明牌':'点',19,M,500)
 ico(sx+54,midY+41,'next',M,15)
 spread(hand,w/2+45,midY,w-119,cw,i)
 zone(0,0,w,h,'seat-'+i);end()
}
function mine(s,rect,tall){
 const [x,y,w,h]=rect,hand=s.hands[0],v=observe(s,0)
 g(x,y);box(0,0,w,h,'#0c1c2999',0,'#8db9b54d')
 clip('M0 0H'+w+'V'+h+'H0Z')
 for(let j=0;j<6;j++)ell(w*.5,h*.75,198+j*26,155+j*18,'none','#89a8b337',1,'transform="rotate(-23 '+w*.5+' '+h*.75+')"')
 for(let i=0;i<68;i++){g(w*.5,h*.56,1,i*360/68);line(0,-209,0,i%4?-195:-202,'#d2dbd649');end()}
 end();brackets(0,0,w,h,T,2,19)
 let sy=h*.5
 box(0,0,5,56,A);txt(24,40,s.cfg.dealer&&s.cfg.seat===0?'我 · 庄家':'我的手牌',25,W)
 label(164,38,'上限 '+v.limit,T,15)
 if(s.cfg.plugin==='witch'){txt(w-269,39,'附术卡牌  ›',21,Y,600,'end');txt(w-25,39,'个人牌库  /  '+s.players[0].extras.remaining+' 张  ›',21,T,600,'end')}
 let lx=tall?25:36
 num(lx,sy+33,v.known?v.total:'–',84,W);txt(lx+103,sy+32,'点',23,M)
 dot(lx+6,sy+79,5,A);txt(lx+21,sy+86,v.conflict?'待核对':v.bust?(v.forced?(s.players[0].status==='out'?'出局':'已爆牌'):'预计爆牌'):s.stand[0]?'已停牌':hand.length?(v.soft?'软牌':'硬牌'):'待录入',20,P,500)
 let c=Math.min(tall?170:164,(h-57)/1.4)
 spread(hand,w*.49,sy,w-395,c,0)
 zone(0,0,w,h,'seat-0')
 if(s.cfg.plugin==='witch'){zone(w-247,0,245,55,'library-0');zone(w-432,0,178,55,'spells')}
 const ux=w-(tall?163:208),uw=tall?141:173
 txt(ux,sy-73,'记录操作',18,M,500);bar(ux,sy-55,uw)
 for(let j=0;j<2;j++){
  let uy=sy-34+j*70
  box(ux,uy,uw,55,j?'#203645':'#dfE9df',2,j?'#91a8ac':'none')
  ico(ux+29,uy+27,j?'ok':skin(s).icons.draw,j?P:B,21);mid(ux+uw*.6,uy+35,j?(s.stand[0]?(s.cfg.plugin==='witch'?'已停牌':'继续'):'停牌'):require('./library').needsOpening(s,0)?'放首牌':skin(s).terms.draw,22,j?P:B)
  zone(ux,uy,uw,55,j?'stop-0':'hit')
 }
 end()
}
function table(s,u,w,h,a){
 const tall=w/h<1.8,l=tall?264:304,r=tall?365:405
 const count=s.cfg.count
 start(w,h);starscape(w,h);header(w,count,s.cfg.dealer,false,skin(s))
 require('./plugins').slot(s,'sidebar',[h,l,s,h>1110,u.correct],cargo)
 const x=l+24,bw=w-r-47-x,step=(bw+16)/(count-1),ot=h>1100?117:89,oh=Math.min(410,(h-310-ot)*.54)
 const myY=ot+oh+(h>1100?50:23),myH=h-210-myY
 let rects=[[x,myY,bw,myH]]
 let scores=s.hands.map((h,i)=>observe(s,i)).filter(v=>!v.bust).map(v=>v.total)
 for(let j=1;j<count;j++){
  let r=[x+(j-1)*step,ot,step-16,oh];rects.push(r)
  seat(s,r,j,tall,!s.cfg.dealer&&observe(s,j).known&&!observe(s,j).bust&&observe(s,j).total==Math.max(...scores))
 }
 mine(s,rects[0],tall)
 if(h>1100){label(x,96,'TABLE     /     01',T,14);label(x,myY-18,'PLAYER     /     01',T,14)}
 put('<g id="report">');if(u.spells)require('./enchant').windowPanel(w,h,r,s);else require('./plugins').slot(s,'report',[w,h,r,s,a,u],folder);end()
 put('<g id="rack">')
 const args=[x+bw/2,h,bw,u.mode,tall,u.rank,u.suit]
 const origin=fan(...args);end();put('<g id="pointer" pointer-events="none"></g></svg>')
 return {html:write(),origin,rects,args,r}
}
module.exports=table
