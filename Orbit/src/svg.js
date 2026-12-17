const P='#eae7d8', W='#fffef8', B='#162633', D='#111c26', A='#ed713d', R='#c53721', M='#a7babe', T='#8db9b5', H='#344b54';
let out='', n=0, seed=231;
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function put(s){out+=s}
function g(x=0,y=0,s=1,r=0,extra=''){put(`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" ${extra}>`)}
const end=()=>put('</g>'),sty=(c,b,l,e)=>`fill="${c}" stroke="${b}" stroke-width="${l}" ${e}`;
function box(x,y,w,h,c='none',r=0,b='none',l=1,e=''){put(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${sty(c,b,l,e)}/>`)}
function path(d,c='none',b='none',l=1,e=''){put(`<path d="${d}" ${sty(c,b,l,e)}/>`)}
function line(x,y,u,v,b,l=1,e=''){path('M'+x+' '+y+' L'+u+' '+v,'none',b,l,e)}
function ell(x,y,a,z,c,b='none',l=1,e=''){put(`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${z}" ${sty(c,b,l,e)}/>`)}
function dot(x,y,r,c,b,l,e){ell(x,y,r,r,c,b,l,e)}
function txt(x,y,t,f,c=B,w=700,anchor='start',spacing=0,more=''){put(`<text x="${x}" y="${y}" font-size="${f}" font-weight="${w}" fill="${c}" text-anchor="${anchor}" letter-spacing="${spacing}" ${more}>${String(t).replaceAll("&","&amp;").replaceAll("<","&lt;")}</text>`)}
function mid(x,y,t,f,c=B,w=700,spacing=0){txt(x,y,t,f,c,w,'middle',spacing)}
function label(x,y,t,c=M,f=14){txt(x,y,t,f,c,700,'start',1.8)}
function cross(x,y,r,c,l=1){line(x-r,y,x+r,y,c,l);line(x,y-r,x,y+r,c,l)}
function clip(d){let id='mask'+n++;put(`<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">`)}
function start(w,h){
seed=321;n=0;out=`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" font-family="OrbitSwiss, Swis721 BT, Helvetica, Arial, Noto Sans SC, sans-serif">
<defs>
${require('./enchant').defs()}
<linearGradient id="night" x2="0.74" y2="0.9"><stop stop-color="#314d5e"/><stop offset=".5" stop-color="#203743"/><stop offset="1" stop-color="#111c26"/></linearGradient>
<linearGradient id="ocean" x2=".2" y2="1"><stop stop-color="#89cccc"/><stop offset=".23" stop-color="#418598"/><stop offset="1" stop-color="#113347"/></linearGradient>
<linearGradient id="sun" x2="0" y2="1"><stop stop-color="#ffb657"/><stop offset=".62" stop-color="#ff5727"/><stop offset="1" stop-color="#dc3721"/></linearGradient>
<linearGradient id="card" x2=".27" y2="1"><stop stop-color="#fffef9"/><stop offset="1" stop-color="#ecebe5"/></linearGradient>
<pattern id="dot" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".86" fill="#162633" opacity=".48"/></pattern>
<pattern id="sl" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M0 9L9 0" stroke="#122937" stroke-width="4"/></pattern>
<pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M0 60V0H60" stroke="#8ad7d1" fill="none" stroke-width="1.2" opacity=".07"/></pattern>
<filter id="shade" x="-40%" y="-40%" width="180%" height="200%"><feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#020c19" flood-opacity=".44"/></filter>
<filter id="blur"><feGaussianBlur stdDeviation="13"/></filter><linearGradient id="frost" x2=".12" y2="1"><stop stop-color="#ecf9ff" stop-opacity=".37"/><stop offset="1" stop-color="#bdcfde" stop-opacity=".09"/></linearGradient><filter id="ink"><feTurbulence type="fractalNoise" baseFrequency=".66" numOctaves="3" stitchTiles="stitch"/></filter>
</defs>`;box(0,0,w,h,P)}
const icons={
down:'M4 8L12 16L20 8',back:'M13 4L5 12L13 20M5 12H22',next:'M10 4L18 12L10 20',arr:'M2 12H22M14 4L22 12L14 20',undo:'M9 4L2 11L9 18M3 11H15Q22 11 22 18V20',
plug:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 17.5H21M17.5 14V21',
set:'M2 5H8M12 5H22M2 12H14M18 12H22M2 19H6M10 19H22M8 3H12V7H8ZM14 10H18V14H14ZM6 17H10V21H6Z',
history:'M3 12A9 9 0 1 1 5 18M3 5V12H9M12 7V13L16 15',
crown:'M2 6L7 10L12 3L17 10L22 6L20 17H4ZM5 21H19',
order:'M3 6H21L17 2M21 18H3L7 22M3 12H21',
ok:'M3 12L9 18L21 5',plus:'M3 12H21M12 3V21',card:'M5 18L2 4L13 2M8 7H21V22H8Z',clear:'M3 6H21M9 3H15M6 6L7 21H17L18 6M10 10V17M14 10V17',person:'M5 21V18C5 10 19 10 19 18V21ZM8 6A4 4 0 1 1 16 6A4 4 0 1 1 8 6Z',close:'M4 4L20 20M20 4L4 20',edit:'M4 16L17 3L21 7L8 20L3 21ZM14 6L18 10'};
function ico(x,y,id,c=B,size=26){g(x-size/2,y-size/2,size/24);path(icons[id],'none',c,2,'stroke-linecap="round" stroke-linejoin="round"');end()}
function star(x,y,r,c){g(x,y,r);path('M0 -1Q0 0 .72 0Q0 0 0 1Q0 0 -.72 0Q0 0 0 -1',c);end()}
const spectrum=['#a9d4ad','#ffd261','#de4539']
function stripe(x,y,w,h,rot=0){g(x,y,1,rot);spectrum.forEach((c,i)=>box(0,h/3*i,w,h/3+.2,c));end()}
const Y='#dcc477', C='#b8dbbe', muted='#647271', thin='#657f8b80',ice='#cce0df'
function num(x,y,v,f,c=W,anchor='start'){txt(x,y,v,f,c,700,anchor,-.8,'style="font-variant-numeric:tabular-nums"')}
function bar(x,y,w,c=thin){line(x,y,x+w,y,c,1.3)}

function write(){const v=out;out='';return v}
function isolate(fn){const prev=out;out='';fn();const v=out;out=prev;return v}
function zone(x,y,w,h,action){box(x,y,w,h,'transparent',0,'none',0,'data-action="'+action+'"')}
module.exports={P,W,B,D,A,R,M,T,H,C,Y,muted,thin,ice,spectrum,start,put,rand,g,end,box,path,line,ell,dot,txt,mid,label,cross,clip,ico,star,stripe,num,bar,write,isolate,zone}
