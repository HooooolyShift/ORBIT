const {P,W,B,D,A,R,M,T,H,C,Y,muted,thin,ice,spectrum,start,put,rand,g,end,box,path,line,ell,dot,txt,mid,label,cross,clip,ico,star,stripe,num,bar,write,isolate,zone}=require('./svg')
const suits=[
 'M0 -55C-7 -37 -48 -18 -48 10C-48 35 -23 43 -7 25L-9 37L-22 49H22L9 37L7 25C23 43 48 35 48 10C48 -18 7 -37 0 -55Z',
 'M0 51L-39 9C-66 -23 -27 -66 0 -32C27 -66 66 -23 39 9Z',
 'M-15 -10C-36 -35 -15 -53 0 -53C15 -53 36 -35 15 -10C53 -26 62 26 33 32Q18 37 7 23L9 37L22 49H-22L-9 37L-7 23Q-18 37 -33 32C-62 26 -53 -26 -15 -10Z',
 'M0 -56L15 -30L43 0L15 30L0 56L-15 30L-43 0L-15 -30Z'
]
function suit(x,y,i,size,col=i%2?R:B,ang=0){
g(x,y,size/100,ang)
const aperture=['M0 -25Q3 -3 19 1Q3 4 0 24Q-3 4 -19 1Q-3 -3 0 -25Z',
'M0 -26Q3 -9 18 -6Q3 -3 0 14Q-3 -3 -18 -6Q-3 -9 0 -26Z',
'M0 -22Q3 -4 18 0Q3 4 0 19Q-3 4 -18 0Q-3 -4 0 -22Z',
'M0 -27L6 -7L18 0L6 7L0 27L-6 7L-18 0L-6 -7Z']
path(suits[i]+aperture[i],col,'none',0,'fill-rule="evenodd"')
if(size>=20&&col!=W&&col!=P){
 // One continuous elliptical track. The portion in front is knocked out of the silhouette.
 const oy=[5,8,5,2][i]
 const arc='M-57 0C-57 13 57 13 57 0'
 function track(front){
   g(0,oy,1,-24)
   path(arc,'none',front?P:col,front?4.4:3.2)
   if(!front){
     path('M-57 0Q-57 -6 -24 -8M57 0Q57 -6 24 -8','none',col,3.2)
     dot(55,3,4.4,col)
   }
   end()
 }
 track(false)
 clip(suits[i])
 track(true)
 end()
}
end()}
function logo(x,y,s=1,c=B){
g(x,y,s);suit(0,0,0,55,c);ell(0,0,40,10,'none',A,4,'transform="rotate(-28)"');path('M-35 18Q-12 12 28 -14L20 -5Q-8 12 -35 18',A);dot(27,-20,4.6,A);txt(46,14,'ORBIT',40,c,700,'start',-1.6);end()}
function cosmo(x,y,s,ink,rank){
g(x,y,s);box(-32,-42,64,84,ink,1);box(-30,-40,60,80,B);dot(0,0,26,rank=='Q'?T:A);ell(0,0,34,11,'none',P,1,'transform="rotate(-40)"');star(-20,-27,6,P);star(22,25,5,W)
for(let i of [0,180]){
g(0,0,1,i);path('M-25 -1L-23 -13L-12 -18H11L23 -12L26 -1L4 3Z',P,B,1.2)
box(-20,-22,9,16,M,1,B);box(-10,-10,19,9,W,1,B);box(-7,-8,6,4,A);box(1,-8,5,4,B)
dot(0,-22,15,W,B,1.3);box(-10,-31,21,17,B,7);path('M-6 -22Q-6 -30 5 -28Z',M);star(5,-22,4,P);if(rank=='Q'){path('M-12 -34L-7 -40L0 -36L7 -40L12 -34L0 -31Z',Y,D,1);dot(0,-36,1.5,P)}end()}
end()}
function card(x,y,w,r,k=0,rot=0,selected=false,ghost=false,m=0){
g(x,y,w/120,rot,ghost?'opacity=".3"':'');box(-60,-84,120,168,'url(#card)',9,selected?A:'#c9c1ae',selected?4:1.2,'filter="url(#shade)"')
if(r=='?'){
box(-54,-78,108,156,B,5);box(-49,-73,98,146,'url(#grid)',4,P,1.5)
for(let j=0;j<7;j++)ell(0,0,43,61,'none',M,.8,'transform="rotate('+(j*8-24)+')"')
stripe(-48,-9,96,18,0);dot(0,0,30,A);suit(0,0,0,41,W);ell(0,0,38,11,'none',P,2,'transform="rotate(-28)"');star(-33,-54,8,P);star(33,54,8,P);end();return}
if(m)require('./enchant').surface(m)
let ink=m===3?(k%2?'#ffbeaf':W):k%2?R:B;
for(let i of [0,180]){
g(0,0,1,i);mid(-45,-53,r,r=='10'?24:32,ink,700,-1);suit(-46,-35,k,17);end()}
if(m){
 const y=m===4?39:0
 if(m!==3)dot(0,y,m===4?18:28,'#fffcdfad',ink,1.25)
 if(m===3)dot(0,0,19,'#0c2037')
 suit(0,y,k,m===4?21:30,ink)
 end();return
}
if(r=='A'){suit(0,0,k,74);ell(0,0,44,12,'none',A,2.8,'transform="rotate(-32)"');}
else if(isNaN(+r)){cosmo(0,0,.97,ink,r)}
else{
let v=+r;
let pips=v<4?[-48,48]:v<6?[-51,51]:v<9?[-52,0,52]:[-54,-18,18,54];
for(let a of v<4?[0]:[-19,19])for(let b of pips)suit(a,b,k,v==10?18:20,ink,b>0?180:0)
for(let b of ({3:[0],5:[0],7:[-26],8:[-26,26],9:[0],10:[-36,36]}[v]||[]))suit(0,b,k,20,ink,b>0?180:0)}
end()}
function plain(x,y,s,rank){
g(x,y,s)
box(-81,-114,162,228,'url(#card)',8,'#fffbef',2,'filter="url(#shade)"')
box(-73,-106,146,212,'none',3,'#929a99')
for(let r of [0,180]){g(0,0,1,r);mid(-53,-76,rank,rank=='10'?24:32);star(55,-89,8,B);end()}
dot(0,-5,55,'none','#9faab0',.8)
ell(0,-5,68,19,'none','#7b8f98',1,'transform="rotate(-35)"')
dot(52,-41,4,A)
for(let i=0;i<3;i++)path('M-73 '+(91-5*i)+'H-46Q-23 '+(91-5*i)+' 2 '+(58-5*i)+'L73 '+(-37-5*i),'none',spectrum[2-i],5.2)
mid(-4,26,rank,rank=='10'?72:101,B);star(-42,-45,10,B);label(-64,-57,'',B,9);end()}
module.exports={card,plain,suit,logo}
