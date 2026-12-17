const {P,W,B,D,A,R,M,T,H,C,Y,muted,thin,ice,spectrum,start,put,rand,g,end,box,path,line,ell,dot,txt,mid,label,cross,clip,ico,star,stripe,num,bar,write,isolate,zone}=require('./svg')
function switcher(x,y,on){
 box(x,y,76,39,on?'#287b72':'#828c8e',20)
 dot(x+(on?56:20),y+19.5,15.5,W)
 if(on)ico(x+20,y+20,'ok',W,16)
}
function selectRow(x,y,w,items,active){
 let dx=(w+4)/items.length
 items.forEach((t,i)=>{
  let xx=x+dx*i
  box(xx,y,dx-4,52,i==active?B:'#d4d6cf',2)
  mid(xx+(dx-4)/2,y+34,t,21,i==active?P:B,600)
  if(i==active)box(xx,y+49,dx-4,3,A)
 })
}
module.exports={switcher,selectRow}