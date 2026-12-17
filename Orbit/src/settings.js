const {P,W,B,D,A,R,M,T,H,C,Y,muted,thin,ice,spectrum,start,put,rand,g,end,box,path,line,ell,dot,txt,mid,label,cross,clip,ico,star,stripe,num,bar,write,isolate,zone}=require('./svg')
const {space,patch}=require('./art'),header=require('./header'),{switcher,selectRow}=require('./presets')
function settings(w,h,cfg){
 start(w,h)
 const v=Math.min(w/1680,h/900), ww=w/v,hh=h/v
 g(0,0,v)
 space(ww,hh,hh/490)
 let x=ww-1293,z=x+644,y=(hh-840)/2+28
 path('M'+(x-48)+' 0H'+ww+'V'+hh+'H'+(x-210)+'Z',P)
 spectrum.forEach((c,i)=>path('M'+(x-62+5*i)+' 0l-162 '+hh,'none',c,5.4))
 g(0,y)
 txt(30,699,'21 点',74,W);label(34,744,cfg.plugin==='witch'?'WITCH  /  04':cfg.dealer?'DEALER MODE':'FREE FOR ALL',P,16)
 for(let [xx,n,t] of [[x,'01','对局规则'],[z,'02','策略与扩展']]){
  box(xx,32,51,42,B);mid(xx+25,61,n,20,W);txt(xx+68,66,t,31);bar(xx,97,567,H)}
 const witch=cfg.plugin==='witch'
 const row=(xx,yy,title,key,opts,idx=+cfg[key])=>{
  txt(xx,yy+35,title,22);selectRow(xx+143,yy,423,opts,idx)
  opts.forEach((_,j)=>zone(xx+143+j*427/opts.length,yy,427/opts.length,55,'set-'+key+'-'+j))
 }
 if(witch){
  ;[['对局模式','四人对抗  /  无庄家'],['行动方式','同时决策，统一开牌'],['个人牌库','每轮 10 张  /  手牌最多 15 张'],['萝卜点','初始 10，归零出局'],['巫术金块','结算奖励与商店消费'],['巫术祝福','4 个常规槽位  /  附加不限']].forEach(([k,t],i)=>{
   let yy=150+i*93
   txt(x,yy,k,22,H);txt(x+565,yy,t,23,B,700,'end');bar(x,yy+32,565,'#bfbfae')
  })
  txt(z,167,'策略模型',22);txt(z+145,167,'同步开牌  /  一步估计',24)
  txt(z,230,'按各席位牌库、祝福与剩余点数空间估计。',20,H,500)
 }else{
 let on=cfg.dealer
 txt(x,147,'启用庄家',25);txt(x,185,on?'总人数包括庄家':'所有玩家直接比点',20,H,500)
 switcher(x+490,138,on);zone(x,105,567,95,'toggle-dealer')
 row(x,225,'总人数','count',['2 人','3 人','4 人'],cfg.count-2)
 const seats=Array.from({length:cfg.count},(_,i)=>i?'玩家 '+(i+1):'我')
 if(on){
  row(x,318,'庄家席位','seat',seats)
  row(x,410,'庄家软 17','soft17',['停牌','要牌'])
  row(x,502,'庄家底牌','hole',['明牌','暗牌'])
 }else{
  row(x,318,'我的顺序','order',seats.map((_,i)=>i?'第 '+(i+1)+' 位':'先手'))
  txt(x,445,'相同点数',22);txt(x+145,445,'并列排名',22,H)
  row(x,502,'目标','goal',['争取第一','平均排名','避免垫底'])
 }
 row(x,594,'抽牌方式','replacement',['单副无放回','有放回'])
 row(z,134,'分析档位','depth',['极速','标准','深度'])
 txt(z,230,'向前分析 '+[1,4,21][cfg.depth]+' 次要牌，按固定对手模型估计。',20,H,500)
 }
 bar(z,275,567,'#bfbfae')
 row(z,310,'开局方式','midgame',['正常开局','残局开局'])
 txt(z,402,cfg.midgame?'先同步已有手牌、余额与状态，再开始推算。':'从牌扇手动放入首牌，再逐步记录操作。',20,H,500)
 txt(z,480,'初始上限',22)
 box(z+145,444,65,54,B);mid(z+177,481,'−',26,P)
 mid(z+273,481,cfg.limit+' 点',26);box(z+337,444,65,54,B);mid(z+369,481,'+',26,P)
 zone(z+145,440,65,62,'lower');zone(z+337,440,65,62,'raise')
 txt(z+422,477,'各席可改',18,H,500)
 txt(z,565,'扩展包',22);selectRow(z+143,530,423,['基础模式','巫数乱斗'],+witch)
 zone(z+143,530,212,60,'plugin-base');zone(z+355,530,212,60,'plugin-witch')
 txt(z+143,634,witch?'四人多轮对决，自动切换席位数据。':'切换扩展包将在新局生效。',19,H,500)
 bar(x,686,1210,H)
 box(x+191,711,222,73,B);ico(x+228,747,'history',P,24);txt(x+254,755,'对局日志',24,P);zone(x+191,710,222,76,'logs')
 txt(x,758,'恢复默认',23,H);zone(x-10,710,179,85,'reset')
 txt(z-50,759,'当前对局将自动归档',21,H,500)
 box(ww-377,710,305,75,A);txt(ww-329,757,cfg.midgame?'开始补录':'开始新局',25);ico(ww-119,746,'arr',B,31)
 zone(ww-377,710,305,75,'start')
 end();end();header(w,0,false,true);zone(w-140,0,140,70,'close');put('</svg>')
 return write()
}
module.exports=settings
