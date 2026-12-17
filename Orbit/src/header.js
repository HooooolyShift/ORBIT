const {P,W,B,D,A,R,M,T,H,C,Y,muted,thin,ice,spectrum,start,put,rand,g,end,box,path,line,ell,dot,txt,mid,label,cross,clip,ico,star,stripe,num,bar,write,isolate,zone}=require('./svg')
const {logo}=require('./cards')
function header(w,count,dealer,config=false,skin=require('./variants').skin({cfg:{}})){
 box(0,0,w,62,P)
 path('M0 0H220L194 62H0Z',D);logo(45,31,.75,W)
 spectrum.forEach((c,i)=>path('M'+(219+5*i)+' 0l-26 62','none',c,5.1))
 txt(262,41,'21 点',27);ico(359,31,'down',B,18)
 line(398,14,398,48,'#b3b7ae')
 if(config){
  txt(w-382,40,'v'+require('./updates').version,19,H,500)
  txt(w-272,40,'检查更新',22,B)
  zone(w-400,0,280,62,'updates')
  ico(450,31,'set',B,24);txt(479,40,'开局设置',24);label(609,37,'FLIGHT PLAN',H,15);ico(w-53,31,'close',B,27)
  return
 }
 ico(442,31,dealer?'crown':skin.icons.mode,B,22)
 txt(467,39,dealer?'庄家模式':skin.terms.mode,22)
 ico(584,31,'down',B,17)
 for(let j=2;j<=4;j++){
  let x=630+65*(j-2);box(x,11,63,40,j==count?B:'#d8d8cf')
  mid(x+31,38,j+'人',19,j==count?W:B);if(j==count)box(x,50,63,3,A)}
 ico(880,31,skin.icons.extension,B,23);txt(907,39,skin.terms.extension,21);ico(1010,31,'down',B,16)
 if(w>1700){dot(w-542,31,5,'#4e857c');txt(w-526,38,'离线模式',18,H,500)}
 for(let [x,t,i] of [[w-354,'撤销','undo'],[w-242,'记录','history'],[w-130,'开局设置','set']]){
  ico(x,31,i,B,23);txt(x+24,39,t,20,B)}
 zone(0,0,395,62,'games');zone(400,0,216,62,'settings')
 for(let i=0;i<3;i++)zone(630+i*65,0,65,62,'count-'+(2+i))
 zone(842,0,180,62,'dlc');zone(w-397,0,117,62,'undo');zone(w-280,0,118,62,'history');zone(w-162,0,162,62,'settings')
 line(w-400,15,w-400,47,'#b3b7ae')
}
module.exports=header
