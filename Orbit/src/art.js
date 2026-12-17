const {P,W,B,D,A,R,M,T,H,C,Y,muted,thin,ice,spectrum,start,put,rand,g,end,box,path,line,ell,dot,txt,mid,label,cross,clip,ico,star,stripe,num,bar,write,isolate,zone}=require('./svg')
function tower(x,y,h){
g(x,y,h/200);path('M-14 0L-8 -40V-153H-5V-171H-2L0 -200L2 -171H5V-150H8V-40L15 0Z',D);box(-7,-151,3.5,121,'#7b949e');box(-4,-151,1,121,P)
for(let i=0;i<10;i++){box(-9,-138+i*11,18,2.7,D);box(-6,-138+i*11,2,1.5,W)}
for(let i=0;i<2;i++){
put('<g transform="scale('+(i?1:-1)+' 1)">')
path('M9 0V-83L16 -104V-48L24 -22V0Z',D);box(10,-79,1.6,50,'#768e9c')
box(21,-109,4,109,D);box(30,-128,2,128,D);box(25,-120,8,4,D)
for(let j=0;j<7;j++){let y=-110+j*16;line(22,y,31,y+13,D,1);line(22,y+13,31,y,D,1);box(18,y+13,16,2,D)}
box(19,-110,5,2,A);end()}
box(-41,-16,80,16,D);box(-55,-9,111,9,D)
end()}
function space(w,h,s=1){
box(0,0,w,h,'url(#night)');box(0,0,w,h,'url(#grid)');g(0,0,s)
put(`<defs><linearGradient id="skylight" x2="0.12" y2="1"><stop stop-color="#12202e"/><stop offset=".29" stop-color="#355e7c"/><stop offset=".65" stop-color="#8fb6c9"/><stop offset=".84" stop-color="#f5e4c5"/><stop offset="1" stop-color="#c0a993"/></linearGradient>
<radialGradient id="eclipse" cx=".30" cy=".18" r=".9"><stop stop-color="#0b131e"/><stop offset=".8" stop-color="#13202e"/><stop offset="1" stop-color="#2d4c61"/></radialGradient>
<radialGradient id="aura"><stop stop-color="#fff"/><stop offset=".45" stop-color="#ffdda7"/><stop offset="1" stop-color="#fff5d8" stop-opacity="0"/></radialGradient></defs>`)
clip('M0 0H451L265 950H0Z')
box(0,0,458,455,'url(#skylight)');box(0,449,400,600,D)
dot(115,51,259,'url(#aura)');dot(115,51,178,W);dot(113,47,178,'url(#eclipse)')
for(let i=0;i<370;i++){let x=rand()*450,y=rand()*310;dot(x,y,rand()*.88,'#f6ffff8c')}
for(let i=0;i<3;i++){
ell(115,51,193+i*18,193+i*18,'none','#fffde758',.9)
ell(120,115,359,40+i*54,'none',i==1?'#ffd195':'#e9f5de82',i==1?1.8:.9,'transform="rotate(-29 120 115)"')}
for(let i=0;i<21;i++){
let x=rand()*425,y=rand()*105+229;path('M'+x+' '+y+'l-135 -4l117 -2l42 -3l-21 4l100 3Z','#fff6e640')}
for(let i=0;i<3;i++){
let c=['#a9b4b2','#6b8490','#374855'][i],d='M0 440'
for(let j=0;j<44;j++){let y=315+i*24+Math.sin(j*.4+i*2)*10-rand()*17;d+='L'+j*10+' '+y}
path(d+'V440Z',c)
for(let j=0;j<23;j++){let x=rand()*430,ht=rand()*55+12,y=355+i*21-ht;box(x,y,rand()*15+5,ht,c);line(x+3,y,x+3,y-25*rand(),c,1.3)}
}
for(let i=0;i<5;i++){
let x=46+i*77;line(x,393,x,312+8*i,D,2);path('M'+x+' '+(317+i*8)+'q37 23 78 8','none',D,1)}
tower(53,385,115);tower(291,382,103);tower(176,378,238);
path('M0 361L50 363L82 356L99 362H210L240 369L270 364L319 355L380 343V562H0Z',D)
for(let j=0;j<86;j++){let x=rand()*360,y=rand()*25+366;box(x,y,rand()*3+1,1.4,rand()>.36?'#566b77':'#ffac64')}
line(176,10,176,186,'#fcffff88');line(179,82,179,186,'#fcffff5c',.65)
trail();star(176,83,21,W);dot(176,83,2,W);dot(176,83,28,'none','#fff9e999',.8);dot(176,83,36,'none','#fff9e94c',.8);cross(176,83,44,W,.7)
for(let j=0;j<19;j++){let x=rand()*90+125,y=rand()*68+103;g(x,y,.25+rand()*.9,rand()*34);path('M0 0l4 -6l-1 9l-3 2Z',rand()>.6?'#d8e1de':'#76848e');end()}
end()
line(451,0,265,950,'#d5e5e690',1);line(446,0,260,950,'#d5e5e65c',1)
end()
for(let i=0;i<230;i++){let x=rand()*(w-450*s)+450*s,y=rand()*h;dot(x,y,rand()*1.1,'#fffbee55')}
for(let i=0;i<3;i++)ell(w*.75,0,w*.48+i*26,h*.74+i*23,'none','#e6f0ff18',1,'transform="rotate(-16 '+w*.75+' 0)"')
}
function trail(){
for(let j=2;j>=0;j--){
let u=7*j;
path('M'+(169+u)+' 165V119Q'+(169+u)+' '+(89+u)+' '+(200+u)+' '+(65+u)+'L'+(333+u)+' '+(-36+u),'none',spectrum[j],7.6)}
star(176,148,14,W)}
function starscape(w,h){
 box(0,0,w,h,'url(#night)');box(0,0,w,h,'url(#grid)')
 put(`<defs><linearGradient id="tray" x2=".1" y2="1"><stop stop-color="#d9ebef" stop-opacity=".24"/><stop offset="1" stop-color="#89aab5" stop-opacity=".06"/></linearGradient>
 <linearGradient id="shadeSky" x1="0" y1="0" x2=".8" y2=".6"><stop stop-color="#131f2a" stop-opacity=".94"/><stop offset="1" stop-color="#1b2730" stop-opacity="0"/></linearGradient>
 <linearGradient id="veil" x2=".6" y2="1"><stop stop-color="#385264" stop-opacity=".32"/><stop offset="1" stop-color="#0d1b23" stop-opacity=".53"/></linearGradient></defs>`)
 for(let i=0;i<620;i++)dot(rand()*w,rand()*h,rand()*1.26,'#fffbee4a')
 for(let j=0;j<4;j++)ell(w*.51,h*.68,w*.425+j*12,h*.385+j*20,'none',j==0?'#dbe4dd33':'#c3d9de1f',1.25,'transform="rotate(-13 '+w*.51+' '+h*.68+')"')
}
function patch(x,y,kind,s=1){
 g(x,y,s)
 dot(0,0,39,'#0e1c27','#9bb0b6',1.5);dot(0,0,34,'#263e4f',P,1)
 for(let i=0;i<12;i++){g(0,0,1,30*i);line(0,-37,0,-34,P,1);end()}
 if(kind==0){
  g(0,0,1,-28);stripe(-34,-6,68,12)
  path('M-23 14L-3 -23L4 -5L21 2L4 11L-4 26L-7 12Z',P,D,1.8);dot(-3,-1,5,A,D,1.5);end()
  for(let k of [0,180]){g(0,0,1,k);path('M-24 1Q-25 -20 -4 -25L-10 -29M-4 -25L-9 -18','none',W,2);end()}
 }else if(kind==1){
  g(0,0,1,27);box(-8,4,16,24,H,2,P,1.6);box(-16,-22,32,31,'#527c88',4,P,1.5);box(-18,-18,36,5,A);box(-14,-8,28,10,B);dot(0,-5,10,D,P,2);star(0,-5,9,W);end();star(18,-18,6,Y)
 }else if(kind==2){
  ell(0,1,34,10,'none',A,2.7,'transform="rotate(-25)"');dot(0,0,19,'#1a2939',P,2);path('M0 -13V1L10 6','none',W,3)
  path('M-23 8A25 25 0 1 0 -22 -12L-23 -24M-22 -12L-10 -16','none',Y,2.6)
 }else{
  for(let j=0;j<3;j++)ell(0,0,29,12,'none',j==1?A:P,1.4,'transform="rotate('+j*60+')"');star(0,0,13,P)
 }
 end()
}
function cover(x,y,w,h){
 g(x,y);clip('M0 0H'+w+'V'+h+'H0Z')
 let s=w/358
 g(0,h-378*s,s);space(400,480);end();if(h<200)stripe(w-86,0,86,12)
 box(0,0,w,h,'url(#shadeSky)')
 end();box(0,0,w,h,'none',0,'#77909d',1);end()
}
module.exports={starscape,space,patch,cover}