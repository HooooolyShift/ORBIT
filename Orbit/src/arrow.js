const {P,W,B,D,A,R,M,T,H,C,Y,muted,thin,ice,spectrum,start,put,rand,g,end,box,path,line,ell,dot,txt,mid,label,cross,clip,ico,star,stripe,num,bar,write,isolate,zone}=require('./svg')
function pointerArrow(origin,c1,c2,tip,scale){
 // Cubic curve with evenly spaced markers, tangent-aligned head and touch ring.
 const [x,y]=origin,[ex,ey]=tip
 const curve=t=>origin.map((v,i)=>v*(1-t)**3+3*c1[i]*t*(1-t)**2+3*c2[i]*t*t*(1-t)+tip[i]*t**3)
 const samples=[{x,y,d:0}]
 for(let i=1;i<=200;i++){
   let [a,b]=curve(i/200),p=samples[i-1]
   samples.push({x:a,y:b,d:p.d+Math.hypot(a-p.x,b-p.y)})
 }
 const len=samples[200].d
 let angle=Math.atan2(ey-c2[1],ex-c2[0])*180/Math.PI
 const steps=Math.max(4,Math.round((len-60*scale)/(19*scale)))
 put('<g id="aim-arrow">')
 dot(ex,ey,33*scale,'#ff762726','#ffaf65',2.2)
 dot(ex,ey,25*scale,'#ffc48a22','#fff2cfab',1)
 dot(ex,ey,5*scale,W)
 dot(x,y,13*scale,D,W,1.7);dot(x,y,9*scale,A);star(x,y,7*scale,W)
 for(let i=1;i<=steps;i++){
   let t=i/steps,pt=samples.find(p=>p.d>=(len-55*scale)*t)
   let r=(4.1+5.4*t)*scale
   dot(pt.x,pt.y,r+2.4*scale,D)
   dot(pt.x,pt.y,r,t<.3?'#ffd272':t<.65?'#ff9947':'#ff692f','#ffdfa6',1)
 }
 g(ex,ey,scale,angle)
 path('M-4 0L-60 -26L-48 0L-60 26Z','#ff6026',D,6,'stroke-linejoin="round"')
 path('M-4 0L-60 -26L-48 0L-60 26Z','none','#ffe2a6',2,'stroke-linejoin="round"')
 path('M-17 0L-45 -11L-39 0L-45 11Z','#fff1ce')
 end();end()
}
module.exports=pointerArrow