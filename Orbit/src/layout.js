const {P,W,B,D,A,R,M,T,H,C,Y,muted,thin,ice,spectrum,start,put,rand,g,end,box,path,line,ell,dot,txt,mid,label,cross,clip,ico,star,stripe,num,bar,write,isolate,zone}=require('./svg')
function brackets(x,y,w,h,c,l=2,r=18){
 for(let j of [-1,1])for(let k of [-1,1]){
  let u=x+(j<0?w:0),v=y+(k<0?h:0)
  path('M'+u+' '+(v+k*r)+'V'+v+'h'+(j*r),'none',c,l)
 }
}
function target(x,y,w,h){
 box(x,y,w,h,'#ed713d1c',0,'#ff9364ab',1.4)
 brackets(x,y,w,h,A,3,28)
}
module.exports={brackets,target}