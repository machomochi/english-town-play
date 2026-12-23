/* July's ground and buildings (Sunny Island): the look of the island.
   1. The ground: every letter of the map (list below), painted once, square by square, with soft natural edges; and what
      moves on it: the foam line, glints on the sea.  Textures: tools/draft/july/ground.py and rocks.py (july-tex-*.png).
   2. The buildings: one drawer for each kind that starts with "si-", used by the map in places/sunny-island.js. Pictures:
      tools/draft/july/buildings.py, which also writes the size table. Each file is a sheet as June's: one row for each
      variant, and side by side the day picture, the night layer (lit glass and lamps, laid over it at dusk) and the light
      the building gives (added to the evening's light map).
   Loaded only for July (levels/later.js). Plain script; needs core/town.js, core/view.js and core/light.js. */
(function(){
'use strict';
const View=window.View,Town=window.Town,Light=window.Light;if(!View||!Town)return;
const SI=window.SI=window.SI||{},T=16,TS=32,K='#2a1a16';
const r=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
const isDark=()=>!!(Light&&Light.dark&&Light.dark('out')&&Light.phase()!=='day'&&Light.phase()!=='morning'&&Light.phase()!=='afternoon');

/* ================= the ground =================
   Letters: y dry sand, v wet sand, z ankle-deep shallows, q boardwalk and pier, k village lane slabs, n stone steps,
   j hill grass: all walkable. m turquoise sea, W deep sea, x rock and bush: these block her.
   Other places' letters are read as the nearest of these (ALIAS), so no tile is ever empty.
   The ground is painted here in squares of 256 px, only the ones she can see (and one more a frame round them), and kept.
   Where two natural grounds meet the edge is a smooth line with small bends, worked out from the letters round it.
   A place may give `trodden`: lines of tile points where feet have worn a path in the sand. */
const HERE=()=>/^sunny/.test(Town.place||'');
const LV={W:0,m:1,z:2,v:3,y:4,j:5},ALIAS={g:'j',u:'j',f:'x',h:'x',s:'y',d:'y','.':'k',a:'k',r:'k',p:'q',b:'q','=':'k',t:'n',w:'m'};
const L=(x,y)=>{const t=Town.tile(x,y);return LV[t]!=null||'qknx'.indexOf(t)>=0?t:ALIAS[t]||'y'};
SI.letters={walk:'yvzqknj',block:'mWx'};
if(Town.BLOCK_TILES){const S=Town.BLOCK_TILES,has=S.has.bind(S);S.has=t=>HERE()?t==='m'||t==='W'||(t!=='z'&&has(t)):has(t)}   // June blocks z too, when both months are loaded
const G=Town.groundExtra=Town.groundExtra||{},FLAT={y:'#f4e4c6',v:'#c6a988',z:'#ace4d2',m:'#2bbcbf',W:'#3a729f',q:'#b58a5c',k:'#cbbfa6',n:'#b9ad98',j:'#6fb552',x:'#6f6a5e'};
Object.keys(FLAT).forEach(l=>{let was=Object.getOwnPropertyDescriptor(G,l);const mine=(c,x,y,X,Y)=>{r(c,X,Y,TS,TS,FLAT[l])};
 Object.defineProperty(G,l,{configurable:true,enumerable:true,get:()=>HERE()?mine:was&&(was.get?was.get.call(G):was.value),set:v=>{was={value:v}}})});

const h3=(a,b,s)=>{let h=(a*374761393+b*668265263+s*974634257)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
// soft noise that repeats every 256 px, two sizes of bump together, -0.5 to 0.5
const NZ=(()=>{const o=new Float32Array(65536),add=(cell,a,s)=>{const n=256/cell;for(let y=0;y<256;y++)for(let x=0;x<256;x++){const i=x/cell|0,j=y/cell|0;let u=x/cell-i,v=y/cell-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const g=(p,q)=>h3((p+n)%n,(q+n)%n,s);
 o[y*256+x]+=a*((g(i,j)*(1-u)+g(i+1,j)*u)*(1-v)+(g(i,j+1)*(1-u)+g(i+1,j+1)*u)*v-.5)}};add(32,.62,1);add(8,.28,2);add(4,.1,3);return o})();
const nz=(x,y)=>NZ[((y&255)<<8)|(x&255)];

const SQ=256,PAD=8,C=SQ+2*PAD,Q=4;   // a square's side, the margin it is painted with so nothing breaks at its border; Q small cells to a tile for the soft fields
let F=null,CH=null,FOAM=null,forTile=null,ready=0;
const TEX=['sand','tread','wet','shallow','sea','deep','grass'];
const tex=n=>View.img('assets/world/july-tex-'+n+'.png');
/* the soft fields: how much of each cell's surroundings is this ground or a higher one (0 to 1; the edge is at .5) */
function fields(){const W=Town.OW,H=Town.OH,w=W*Q,h=H*Q,lev=new Int8Array(W*H).fill(-1),q=[];
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const v=LV[L(x,y)];if(v!=null){lev[y*W+x]=v;q.push(y*W+x)}}
 if(!q.length){lev[0]=4;q.push(0)}
 for(let i=0;i<q.length;i++){const p=q[i],x=p%W,y=p/W|0;[[0,1],[-1,0],[1,0],[0,-1]].forEach(d=>{const a=x+d[0],b=y+d[1];if(a<0||b<0||a>=W||b>=H||lev[b*W+a]>=0)return;lev[b*W+a]=lev[p];q.push(b*W+a)})}   // under planks, slabs and rocks lies what is beside them
 const soft=(on,rad)=>{let a=new Float32Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)a[y*w+x]=on((x/Q)|0,(y/Q)|0,x,y);
  for(let k=0;k<2;k++){const b=new Float32Array(w*h),n=2*rad+1;for(let y=0;y<h;y++){let s=0;for(let i=-rad;i<=rad;i++)s+=a[y*w+Math.min(w-1,Math.max(0,i))];for(let x=0;x<w;x++){b[y*w+x]=s/n;s+=a[y*w+Math.min(w-1,x+rad+1)]-a[y*w+Math.max(0,x-rad)]}}
   for(let x=0;x<w;x++){let s=0;for(let i=-rad;i<=rad;i++)s+=b[Math.min(h-1,Math.max(0,i))*w+x];for(let y=0;y<h;y++){a[y*w+x]=s/n;s+=b[Math.min(h-1,y+rad+1)*w+x]-b[Math.max(0,y-rad)*w+x]}}}
  return a};
 const at=(x,y)=>lev[y*W+x],S=[null];for(let l=1;l<6;l++)S[l]=soft((x,y)=>at(x,y)>=l?1:0,l===1?6:l===2?4:3);
 const pl=window.Places&&Places.current?Places.current()||{}:{},tr=pl.trodden||[];let T1=null;
 if(tr.length)T1=soft((X,Y,x,y)=>{const a=(x+.5)/Q,b=(y+.5)/Q;for(const ln of tr)for(let i=0;i<ln.length-1;i++){const[x0,y0]=ln[i],[x1,y1]=ln[i+1],dx=x1-x0,dy=y1-y0,u=Math.max(0,Math.min(1,((a-x0)*dx+(b-y0)*dy)/((dx*dx+dy*dy)||1)));if(Math.hypot(a-x0-dx*u,b-y0-dy*u)<.95)return 1}return 0},2);
 return{w,h,lev,at,S,T:T1,K:soft((x,y)=>L(x,y)==='k'||L(x,y)==='n'?1:0,1),W,H}}
const smp=(A,X,Y)=>{const w=F.w,h=F.h;let u=X/8-.5,v=Y/8-.5;u=u<0?0:u>w-1.001?w-1.001:u;v=v<0?0:v>h-1.001?h-1.001:v;const i=u|0,j=v|0,p=j*w+i;u-=i;v-=j;return(A[p]*(1-u)+A[p+1]*u)*(1-v)+(A[p+w]*(1-u)+A[p+w+1]*u)*v};
/* is this square wholly in (1), wholly out (0) or crossed by the edge (2)? */
function look(A,X,Y,lo,hi){let a=1,b=0;const x0=Math.max(0,(X>>3)-1),x1=Math.min(F.w-1,((X+C)>>3)+1),y0=Math.max(0,(Y>>3)-1),y1=Math.min(F.h-1,((Y+C)>>3)+1);for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const v=A[y*F.w+x];if(v<a)a=v;if(v>b)b=v}return b<lo?0:a>hi?1:2}
const cv=()=>{const k=document.createElement('canvas');k.width=k.height=C;return k};
let T0=null,M0=null;
function fillTex(c,X,Y,n){const im=tex(n);if(!im){r(c,0,0,C,C,'#f4e4c6');return}const w=im.width,h=im.height;for(let y=-(((Y%h)+h)%h);y<C;y+=h)for(let x=-(((X%w)+w)%w);x<C;x+=w)c.drawImage(im,x,y)}
/* lays one ground over the square through its own soft edge. on(s,x,y,X,Y) says whether a pixel is in; lip: colour of the
   1 px edge; under: rows of shade below it */
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function lay(c,X,Y,A,n,o){const k=look(A,X,Y,o.lo||.25,o.hi||.75);if(!k)return;if(k===1){typeof n==='function'?n(c):fillTex(c,X,Y,n);return}
 T0=T0||cv();M0=M0||cv();const t=T0.getContext('2d'),m=M0.getContext('2d'),D=m.createImageData(C,C),d=D.data,E=o.lip||o.under?new Uint8Array(C*C):null,amp=o.amp,thr=o.thr||.5,di=o.dither||0;
 for(let y=0;y<C;y++)for(let x=0;x<C;x++){const s=smp(A,X+x,Y+y);if(s<.02)continue;const g=di?(BAY[((y>>1)&3)*4+((x>>1)&3)]/16-.47)*di:0;if(s+nz(X+x+(o.s||0)*37,Y+y+(o.s||0)*61)*amp*(s>.98?0:1)+g>thr){d[(y*C+x)*4+3]=255;if(E)E[y*C+x]=1}}
 m.putImageData(D,0,0);t.globalCompositeOperation='source-over';t.clearRect(0,0,C,C);typeof n==='function'?n(t):fillTex(t,X,Y,n);t.globalCompositeOperation='destination-in';t.drawImage(M0,0,0);t.globalCompositeOperation='source-over';
 if(o.under){c.fillStyle=o.shade||'rgba(70,46,30,.22)';for(let x=0;x<C;x++)for(let y=1;y<C;y++)if(!E[y*C+x]&&E[(y-1)*C+x]){let q=0;while(q<o.under&&y+q<C&&!E[(y+q)*C+x])q++;c.fillRect(x,y,1,q)}}
 c.drawImage(T0,0,0);
 if(o.lip){for(let x=0;x<C;x++)for(let y=0;y<C;y++){if(!E[y*C+x])continue;const dn=y<C-1&&!E[(y+1)*C+x],up=y>0&&!E[(y-1)*C+x],sd=(x>0&&!E[y*C+x-1])||(x<C-1&&!E[y*C+x+1]);if(dn){c.fillStyle=o.lip;c.fillRect(x,y,1,1);if(o.lip2&&y&&E[(y-1)*C+x]){c.fillStyle=o.lip2;c.fillRect(x,y-1,1,1)}}else if(up&&o.top){c.fillStyle=o.top;c.fillRect(x,y,1,1)}else if(sd&&o.side){c.fillStyle=o.side;c.fillRect(x,y,1,1)}}}}

/* ---- planks, slabs, steps, rocks: laid in map pixels, tile by tile ---- */
const ex=(c,X,Y,x,y,w,h,col)=>{const a=Math.max(X,x),b=Math.max(Y,y),p=Math.min(X+TS,x+w),q=Math.min(Y+TS,y+h);if(p>a&&q>b){c.fillStyle=col;c.fillRect(a,b,p-a,q-b)}};
const PL=['#c0986a','#c8a275','#b68e60','#cfac80','#bd9565','#b3895d'],isQ=(x,y)=>L(x,y)==='q',WATER={m:1,W:1,z:1};
function runs(x,y){let a=x,b=x,p=y,q=y;while(a>0&&isQ(a-1,y))a--;while(b<F.W-1&&isQ(b+1,y))b++;while(p>0&&isQ(x,p-1))p--;while(q<F.H-1&&isQ(x,q+1))q++;return b-a>q-p}   // true: the walk runs across, so its boards lie up and down
function planks(c,x,y){const X=x*TS,Y=y*TS,up=runs(x,y),n=4;for(let i=0;i<n;i++){const row=(up?x:y)*n+i,sh=Math.floor(h3(row,1,31)*120),pos=(up?Y:X)+sh,seg=Math.floor(pos/104),k=h3(row,seg,32),base=PL[Math.floor(k*6)],a=i*8;
  const p=(u,v,w,h,col)=>up?ex(c,X,Y,X+a+v,u,h,w,col):ex(c,X,Y,u,Y+a+v,w,h,col),o=up?Y:X;
  p(o,0,TS,8,base);p(o,0,TS,1,'#dfc299');p(o,7,TS,1,'#855f3f');p(o,6,TS,1,'#a27b50');
  for(let q=0;q<2;q++){const g=h3(row,o+q,33);if(g>.35)p(o+Math.floor(g*20),2+Math.floor(h3(o,row+q,34)*4),6+Math.floor(g*14),1,q?'#d3b083':'#9c754b')}
  if(h3(row,o,35)>.93){p(o+13,3,4,2,'#7d5839');p(o+14,3,2,1,'#5e3f28')}
  const j=(seg+1)*104-sh;if(j>=o-1&&j<=o+TS){p(j,0,1,8,'#5e3f28');p(j+1,0,1,7,'#dcbd92');[j-4,j+4].forEach(z=>{p(z,2,1,1,'#5a4a44');p(z,5,1,1,'#5a4a44')})}}}
function plankEdge(c,x,y){const X=x*TS,Y=y*TS,no=(a,b)=>!isQ(a,b),soft=(a,b)=>LV[L(a,b)]!=null||L(a,b)==='x';
 if(no(x,y+1)&&soft(x,y+1)){const wet=WATER[L(x,y+1)],pd=wet?17:11;r(c,X,Y+TS,TS,wet?15:10,wet?'rgba(16,58,82,.36)':'rgba(84,54,34,.3)');r(c,X+(no(x+1,y)?0:0),Y+TS+(wet?15:10),TS,2,wet?'rgba(16,58,82,.18)':'rgba(84,54,34,.14)');
  if(x%2===0||no(x-1,y)||no(x+1,y)){const px=X+(no(x+1,y)&&!no(x-1,y)?22:3);r(c,px-1,Y+TS+4,8,pd-3,'#4a3020');r(c,px,Y+TS+4,6,pd-4,'#8b6642');r(c,px,Y+TS+4,2,pd-4,'#a98056');if(wet){r(c,px-1,Y+TS+pd-4,8,3,'#56503c');r(c,px-4,Y+TS+pd,14,1,'#effff5');r(c,px-6,Y+TS+pd-1,3,1,'#cdf2e3');r(c,px+9,Y+TS+pd-1,3,1,'#cdf2e3')}else r(c,px-2,Y+TS+pd,10,2,'rgba(84,54,34,.3)')}
  r(c,X,Y+TS-1,TS,1,'#5e3f28');r(c,X,Y+TS,TS,6,'#8a633f');r(c,X,Y+TS,TS,1,'#b98f60');r(c,X,Y+TS+5,TS,1,'#4a3020');if(h3(x,y,41)>.4)r(c,X+Math.floor(h3(x,y,42)*18),Y+TS+3,9,1,'#74512f')}
 else if(no(x,y+1))r(c,X,Y+TS-1,TS,1,'#5e3f28');
 if(no(x,y-1)){r(c,X,Y,TS,1,'#5e3f28');r(c,X,Y+1,TS,2,'#cda87b')}
 if(no(x+1,y)){if(soft(x+1,y))r(c,X+TS,Y+3,5,TS,WATER[L(x+1,y)]?'rgba(16,58,82,.3)':'rgba(84,54,34,.2)');r(c,X+TS-1,Y,1,TS,'#5e3f28');r(c,X+TS-3,Y,2,TS,'#94693f')}
 if(no(x-1,y)){r(c,X,Y,1,TS,'#5e3f28');r(c,X+1,Y,2,TS,'#cda87b')}
 // sand blown over the edge of a walk that lies on the beach
 [[0,-1],[1,0],[-1,0]].forEach((d,i)=>{if(!no(x+d[0],y+d[1])||'yv'.indexOf(L(x+d[0],y+d[1]))<0||h3(x,y*3+i,43)<.45)return;const k=h3(x,y*3+i,44),w=10+Math.floor(k*14),n=3+Math.floor(k*4);for(let j=0;j<n;j++){const u=w-j*3-(j>n-2?2:0),o=Math.floor(k*8)+j;if(u<2)break;if(i===0)r(c,X+o,Y+j-1,u,1,j>n-2?'#e3cca4':'#f0dfbe');else if(i===1)r(c,X+TS-1-j,Y+o,1,u,'#f0dfbe');else r(c,X+j,Y+o,1,u,'#f0dfbe')}})}

/* village slabs: stones of four sizes fitted together in squares of 64 px, a different fit each time, so it is paving and not a wall */
const FIT=[[[0,0,2,2],[2,0,2,1],[2,1,1,1],[3,1,1,2],[0,2,1,2],[1,2,2,1],[1,3,2,1],[3,3,1,1]],[[0,0,1,1],[1,0,2,2],[3,0,1,2],[0,1,1,2],[0,3,2,1],[1,2,1,1],[2,2,2,2]],[[0,0,1,2],[1,0,1,1],[2,0,2,2],[1,1,1,2],[0,2,1,2],[2,2,2,1],[1,3,3,1]],[[0,0,2,1],[2,0,2,2],[0,1,1,1],[1,1,1,2],[0,2,1,2],[2,2,1,1],[3,2,1,2],[1,3,2,1]]];
const SL=['#cfc4ad','#c5b9a1','#d8ceb9','#bfb39c','#cbbda2','#c9bfae'];
function slabs(c,X0,Y0){r(c,0,0,C,C,'#b39c76');const jj=Math.floor(Y0/64);for(let j=jj;j*64<Y0+C;j++){const sh=Math.floor(h3(j,5,50)*4)*16;for(let i=Math.floor((X0-sh)/64);i*64+sh<X0+C;i++)FIT[Math.floor(h3(i,j,51)*4)].forEach(([u,v,ww,hh],n)=>{
   const k=h3(i*9+n,j,53),k2=h3(j*9+n,i,54),a=i*64+sh+u*16-X0+(k2>.6?1:0),b=j*64+v*16-Y0+(k>.6?1:0),w=ww*16-2-(k2>.6?1:0),h=hh*16-2-(k>.6?1:0),t=SL[Math.floor(k*6)];
   r(c,a+1,b,w-2,h,t);r(c,a,b+1,w,h-2,t);r(c,a+2,b,w-4,1,'#e8dfcc');r(c,a,b+2,1,h-4,'#ded3bd');r(c,a+1,b+h-1,w-2,1,'#a4977e');r(c,a+w-1,b+2,1,h-3,'#aa9d85');if(w>16&&h>16){r(c,a,b,2,1,'#b39c76');r(c,a,b,1,2,'#b39c76');r(c,a+w-2,b+h-1,2,1,'#b39c76')}
   for(let q=0;q<ww*hh;q++){const z=h3(n*7+q,i*5+j,55),y=h3(n+q*3,j*7+i,56);r(c,a+2+Math.floor(z*(w-7)),b+3+Math.floor(y*(h-6)),2+Math.floor(z*3),1,q%2?'#e2d8c4':'#b3a78f')}
   if(k2>.9&&hh>1){const m=a+(w>>1);r(c,m,b+1,1,6,'#93866e');r(c,m+1,b+6,1,5,'#93866e');r(c,m+2,b+10,1,h-12,'#93866e')}
   if(k<.2){r(c,a+w-1,b+h-3,3,3,'#7f9a52');r(c,a+w,b+h-5,1,2,'#a5c26c');r(c,a+w+2,b+h-4,1,1,'#a5c26c')}else if(k<.3){r(c,a+2,b+h-1,5,2,'#e5cea8');r(c,a+3,b+h-2,3,1,'#f0dfbe')}})}}
function steps(c,x,y){const X=x*TS,Y=y*TS,no=(a,b)=>L(a,b)!=='n',l=no(x-1,y),e=no(x+1,y);for(let i=0;i<2;i++){const h=16,b=Y+i*16,k=h3(x>>1,y*2+i,61),t=SL[Math.floor(k*5)];r(c,X,b,TS,h,t);r(c,X,b,TS,1,'#efe7d6');r(c,X,b+h-7,TS,1,'#ece3d0');r(c,X,b+h-6,TS,6,'#94866e');r(c,X,b+h-2,TS,1,'#857861');r(c,X,b+h-1,TS,1,'#64583f');const j=X+Math.floor(k*26);r(c,j,b+1,1,h-1,'#9d907a');if(k>.6)r(c,X+Math.floor(k*20),b+3,7,1,'#e2d8c4');if(k<.25){r(c,X+Math.floor(k*90),b+h-3,4,2,'#7f9a52')}}
 const side=a=>{r(c,a-1,Y,8,TS,'#5f5543');r(c,a,Y,6,TS,'#b9ad96');r(c,a,Y,2,TS,'#ded3bd');for(let q=(16-Y%16)%16;q<TS;q+=16){r(c,a,Y+q,6,1,'#7d705b')}};if(l)side(X-1);if(e)side(X+TS-5);if(no(x,y+1))r(c,X,Y+TS,TS,3,'rgba(70,46,30,.24)')}

/* rocks and bushes: pictures side by side in july-tex-rocks.png, foot at the middle of the cell's bottom */
const RK={w:64,h:60,rocks:6,bush:6};
function rock(c,x,y){const im=tex('rocks'),X=x*TS+16,Y=y*TS+TS,k=h3(x,y,71),lv=F.at(x,y),n=lv>=5?(k<.22?1:0):(k<.86?1:0),i=n?Math.floor(k*131)%RK.rocks:RK.rocks+Math.floor(k*131)%RK.bush;if(!im){r(c,X-15,Y-28,30,28,n?'#8a8378':'#3f7d45');return}
 const dx=Math.floor((h3(y,x,72)-.5)*8),dy=Math.floor((h3(y,x,73)-.5)*6)+1;if(lv<=2&&lv>=0){r(c,X+dx-19,Y+dy-3,38,2,'rgba(239,255,245,.8)');r(c,X+dx-15,Y+dy-1,30,2,'rgba(205,242,227,.7)')}
 c.drawImage(im,i*RK.w,0,RK.w,RK.h,X+dx-32,Y+dy-RK.h+4,RK.w,RK.h);if(h3(x,y,74)>.55){const j=lv<3?Math.floor(k*77)%RK.rocks:RK.rocks+Math.floor(k*77)%RK.bush,s=h3(x,y,75)>.5?1:-1;c.drawImage(im,j*RK.w,0,RK.w,RK.h,X+s*13-19,Y-30,38,35)}}

/* small things lying about, each in its own place: never on a tile's grid */
const BIT={
 star:['..o...','.oOo..','ooOOoo','.oOoo.','.oooo.','oo..oo'],fan:['.owo.','owowo','wowow','.owo.','..o..'],spiral:['..ww.','.wowo','wowoo','.ooo.'],cone:['w....','ow...','wow..','.wow.','..oo.']};
const BC=[['star','#d9564f','#f3837a'],['fan','#c98d5e','#f0c68f'],['spiral','#a87c5c','#f1ddbb'],['fan','#cf7b8c','#f8c2be'],['cone','#b98a63','#fbf0d8'],['spiral','#8f7fa0','#dccfe0']];
function bit(c,x,y,k){const q=BC[Math.floor(k*6)%6],m=BIT[q[0]];r(c,x+1,y+m.length,m[0].length,1,'rgba(90,60,36,.28)');m.forEach((s,j)=>{for(let i=0;i<s.length;i++)if(s[i]!=='.')r(c,x+i,y+j,1,1,s[i]==='o'?q[1]:s[i]==='O'?q[2]:'#fff6e4')})}
function blade(c,x,y,h,col,lean){for(let i=0;i<h;i++)r(c,x+Math.round(lean*i*i/h/3),y-i,1,1,i>h-3?'#c4e58a':col)}
const FL=[['#fff6e4','#f9d462'],['#f49eab','#fff0c0'],['#fae488','#e79a3c'],['#f3f5f6','#e8b84a'],['#c9a6e0','#fae488']];
function scatter(c,x,y,X0,Y0){const l=L(x,y),X=x*TS,Y=y*TS,a=h3(x,y,81),b=h3(y,x,82),d=h3(x,y,83),px=X+4+Math.floor(b*20),py=Y+4+Math.floor(d*20);
 const s4=F.S[4],s5=F.S[5];
 if(l==='y'&&smp(s5,px,py)<.3){const s=smp(s4,px,py);if(a<.045)bit(c,px,py,h3(x,y,84));else if(a<.09){for(let i=0;i<4;i++){r(c,px+i*4-(i&1)*2,py+(h3(i,x,85)*7|0),2,1,'#cdb48c');r(c,px+i*4-(i&1)*2,py+1+(h3(i,x,85)*7|0),2,1,'#b2946b')}}
  else if(a<.115){const w=9+Math.floor(d*9);for(let i=0;i<w;i++){const v=py-(i*i/60|0);r(c,px-4+i,v+3,1,1,'rgba(90,60,36,.25)');r(c,px-4+i,v,1,i<w-4?3:2,'#8d6d4d');r(c,px-4+i,v,1,1,'#d2b48c')}for(let i=0;i<4;i++)r(c,px-4+(w>>1)+i,py-1-i,1,1,'#a4835f')}
  else if(a<.2&&s>.85){const n=4+Math.floor(d*4);for(let i=0;i<n;i++)blade(c,px+i*2,py+(i&1),5+Math.floor(h3(i,y,86)*7),i&1?'#8fae58':'#6f9648',(i-n/2)*.8);r(c,px-1,py+1,n*2+2,1,'rgba(90,60,36,.22)')}}
 if(l==='v'&&a<.13){if(a<.07)bit(c,px,py,h3(x,y,87));else{r(c,px-6,py,13,1,'#5f7a4a');r(c,px-3,py+1,14,1,'#7c9a58');r(c,px+2,py-1,5,1,'#5f7a4a')}}
 if(l==='z'&&a<.06){r(c,px,py,4,2,'#8fc2a8');r(c,px,py,3,1,'#c8d8b8')}
 if(l==='j'&&smp(s5,px,py)>.7){if(a<.3){const f=FL[Math.floor(h3(x>>2,y>>2,88)*5)],n=2+Math.floor(d*4);for(let i=0;i<n;i++){const u=px-6+Math.floor(h3(i,x*7+y,89)*22),v=py-5+Math.floor(h3(i,y*7+x,90)*18);r(c,u+1,v+2,1,3,'#3f8a45');r(c,u,v,3,1,f[0]);r(c,u+1,v-1,1,3,f[0]);r(c,u+1,v,1,1,f[1]);r(c,u,v+1,1,1,'rgba(40,70,60,.25)')}}
  else if(a<.44){const n=5+Math.floor(d*4);r(c,px-2,py+1,n*2+3,1,'rgba(30,70,40,.3)');for(let i=0;i<n;i++)blade(c,px+i*2,py+(i&1),6+Math.floor(h3(i,y,91)*6),i&1?'#4f9443':'#5fa64a',(i-n/2)*.9)}
  else if(a<.47){const w=8+(d*5|0);r(c,px-1,py+6,w+3,2,'rgba(30,70,40,.35)');r(c,px+2,py-1,w-4,8,'#5d584f');r(c,px,py+1,w,5,'#5d584f');r(c,px+2,py,w-4,6,'#a39b8c');r(c,px+1,py+2,w-2,3,'#a39b8c');r(c,px+2,py,w-6,2,'#cfc7b6');r(c,px+2,py+5,w-4,1,'#7d766a')}}}
// a ragged fringe of grass leaning over the sand, all along the edge of the hill
function fringe(c,X,Y){const A=F.S[5];if(look(A,X,Y,.3,.7)!==2)return;for(let y=Math.ceil(Y/3)*3;y<Y+C;y+=3)for(let x=Math.ceil(X/4)*4;x<X+C;x+=4){const u=x+Math.floor(h3(x,y,92)*4),v=y+Math.floor(h3(y,x,93)*3),s=smp(A,u,v)+nz(u+185,v+305)*.2;if(s<.47||s>.56||smp(F.K,u,v)>.2)continue;const k=h3(u,v,94);if(k<.42)continue;const n=4+Math.floor(k*6);for(let i=0;i<3;i++)blade(c,u-X+i*2-2,v-Y+3,n-(i&1)*2,['#4f9443','#5fa64a','#7cc05a'][i],(i-1)*1.6)}}

/* one square of ground, from the bottom of the sea up */
let W0=null;
function paintSq(i,j){const X=i*SQ-PAD,Y=j*SQ-PAD;W0=W0||cv();const c=W0.getContext('2d'),S=F.S;c.setTransform(1,0,0,1,0,0);
 fillTex(c,X,Y,'deep');lay(c,X,Y,S[1],'sea',{amp:.3,s:1,dither:.34,lo:.1,hi:.9});lay(c,X,Y,S[2],'shallow',{amp:.26,s:2,dither:.12,lo:.15,hi:.85});
 lay(c,X,Y,S[3],'wet',{amp:.2,s:3,lip:'#c8b592',top:'#94724f'});
 lay(c,X,Y,S[4],'sand',{amp:.24,s:4,under:2,shade:'rgba(110,76,50,.2)',lip:'#dcc49a',lip2:'#ead6b4'});
 if(F.T)lay(c,X,Y,F.T,'tread',{amp:.34,s:6,dither:.16,lo:.2,hi:.8});
 lay(c,X,Y,S[5],'grass',{amp:.2,s:5,under:4,shade:'rgba(92,72,34,.3)',lip:'#3f7d3c',lip2:'#4f9443',top:'#9bd46c',side:'#4f9443'});
 lay(c,X,Y,F.K,k=>slabs(k,X,Y),{amp:.4,s:7,lo:.2,hi:.8,thr:.4,under:3,shade:'rgba(84,60,34,.3)',lip:'#7d705b',top:'#e8dfcc',side:'#93866e'});
 fringe(c,X,Y);c.setTransform(1,0,0,1,-X,-Y);const x0=Math.max(0,(X>>5)-1),x1=Math.min(F.W-1,((X+C)>>5)+1),y0=Math.max(0,(Y>>5)-1),y1=Math.min(F.H-1,((Y+C)>>5)+1),each=f=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)f(x,y,L(x,y))};
 each((x,y)=>scatter(c,x,y));each((x,y,l)=>{if(l==='q')planks(c,x,y)});each((x,y,l)=>{if(l==='q')plankEdge(c,x,y);if(l==='n')steps(c,x,y)});each((x,y,l)=>{if(l==='x')rock(c,x,y)});c.setTransform(1,0,0,1,0,0);
 const k=document.createElement('canvas');k.width=k.height=SQ;k.getContext('2d').drawImage(W0,-PAD,-PAD);return k}

/* ---- what moves: the foam runs up the sand and slides back, a second line follows it in, glints on the sea ----
   Every shore tile has one strip of 16 small pictures, made the first time she sees it. */
const NF=16,PER=7,DRY={q:1,k:1,n:1,x:1};
function foamStrip(x,y){const X=x*TS,Y=y*TS,A=F.S[3];let a=1,b=0;for(let v=0;v<=TS;v+=8)for(let u=0;u<=TS;u+=8){const s=smp(A,X+u,Y+v);if(s<a)a=s;if(s>b)b=s}if(b<.04||a>.72||DRY[L(x,y)]||L(x,y+1)==='x')return 0;
 const k=document.createElement('canvas');k.width=TS*NF;k.height=TS;const c=k.getContext('2d'),D=c.createImageData(TS*NF,TS),d=D.data,put=(f,u,v,q)=>{const p=(v*TS*NF+f*TS+u)*4;d[p]=q[0];d[p+1]=q[1];d[p+2]=q[2];d[p+3]=q[3]};
 const WHT=[246,255,250,255],LAC=[216,246,234,235],FILM=[178,226,208,150],DAMP=[176,146,115,255],LN=[222,250,240,220];
 for(let v=0;v<TS;v++)for(let u=0;u<TS;u++){const px=X+u,py=Y+v,s=smp(A,px,py),e0=s+nz(px+111,py+183)*.2*(s>.98?0:1),n=nz(px*2,py*3),n2=nz(px*3+90,py*4+20),ph=nz(px>>1,py>>1)*.35,deep=smp(F.S[2],px,py);if(s<.02||e0>.78)continue;
  for(let f=0;f<NF;f++){const t=(f/NF+ph+1)%1,e=.5+.1*Math.cos(t*6.2832)-.015+n*.03,w=.032+n2*.05;
   if(e0>.5&&e0<e-0)put(f,u,v,FILM);else if(e0<=.5&&e0>e)put(f,u,v,DAMP);
   if(e0>e-w&&e0<=e)put(f,u,v,WHT);else if(e0>e-.17&&e0<e-w&&Math.abs(n2)<.035+.05*(1-(e-e0)/.17))put(f,u,v,LAC);
   const q=.1+.3*t,g=1-Math.abs(t-.55)*1.7,z=e0-q;if(z>-.014&&z<.014&&n+.12<g*.36&&e0<e-.12&&deep>.45)put(f,u,v,LN)}}
 c.putImageData(D,0,0);return k}
const dim=()=>isDark();
function moving(c,t){const cx=View.cam[0],cy=View.cam[1],x0=Math.max(0,Math.floor(cx/T)),y0=Math.max(0,Math.floor(cy/T)),x1=Math.min(F.W-1,Math.floor((cx+View.UW)/T)),y1=Math.min(F.H-1,Math.floor((cy+View.UH)/T)),still=View.still&&View.still(),s=still?1.4:t,f=Math.floor((s/PER%1)*NF),nt=dim();let made=0;
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*F.W+x;let k=FOAM[i];if(k===undefined&&made<24){k=FOAM[i]=foamStrip(x,y);if(k)made++}if(k){View.at(c,x*T,y*T);c.drawImage(k,f*TS,0,TS,TS,0,0,TS,TS)}}
 View.world(c);for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const l=L(x,y);if(l!=='m'&&l!=='W'&&l!=='z')continue;const k=h3(x,y,95),k2=h3(y,x,96),ph=((s*.32+k*5)%3.4);if(ph>1)continue;const a=Math.sin(ph*3.1416),X=x*T+Math.round((k*9+ph*5)*2)/2,Y=y*T+2+Math.round(k2*24)/2,w=l==='z'?2:3+Math.round(a*5)/2;
  c.fillStyle=(nt?'rgba(255,226,170,':'rgba(240,255,250,')+(a*(l==='W'?.55:.8)).toFixed(2)+')';c.fillRect(X,Y,w,.5);if(l!=='z'){c.fillRect(X-1,Y+.5,1,.5);c.fillRect(X+w,Y+.5,1,.5);if(k2>.8&&a>.7){c.fillRect(X+w/2,Y-1,.5,2.5);c.fillRect(X+w/2-1,Y,2.5,.5)}}}}
const ground0=Town.drawGround;
Town.drawGround=function(c,t){if(!HERE())return ground0.apply(this,arguments);const pl=Places.current&&Places.current(),key=TEX.concat('rocks').map(n=>tex(n)?1:0).join('');
 if(forTile!==Town.tile||ready!==key){forTile=Town.tile;ready=key;F=fields();CH={};FOAM=new Array(F.W*F.H)}
 const cx=Math.round(View.cam[0]*2),cy=Math.round(View.cam[1]*2),i0=Math.max(0,Math.floor(cx/SQ)),j0=Math.max(0,Math.floor(cy/SQ)),i1=Math.min(Math.ceil(F.W*TS/SQ)-1,Math.floor((cx+View.UW*2)/SQ)),j1=Math.min(Math.ceil(F.H*TS/SQ)-1,Math.floor((cy+View.UH*2)/SQ));
 View.screen(c);let made=0;const get=(i,j)=>CH[i+','+j]||(made++,CH[i+','+j]=paintSq(i,j));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)c.drawImage(get(i,j),i*SQ-cx,j*SQ-cy);
 if(!made)ring:for(let j=j0-1;j<=j1+1;j++)for(let i=i0-1;i<=i1+1;i++)if(i>=0&&j>=0&&i*SQ<F.W*TS&&j*SQ<F.H*TS&&!CH[i+','+j]){get(i,j);break ring}   // the next square, before she walks into it
 moving(c,t||0)};
SI.repaint=()=>{forTile=null};   // after a change of letters
SI.level=(tx,ty)=>F?F.at(tx,ty):-1;   // 0 deep to 5 hill: the natural ground under a tile

/* ================= the buildings ================= */
const A=/*SIZES*/{
"bikes":{"w":128,"h":104,"v":[{"door":[48,60,32,40],"pools":[],"wall":123}]},
"cafe":{"w":160,"h":156,"v":[{"door":[68,86,24,60],"pools":[[80,8,90],[30,4,44],[130,4,44]],"wall":153}]},
"house":{"w":128,"h":156,"v":[{"door":[65,84,30,61],"pools":[[80,6,56],[34,4,40]],"wall":119},{"door":[65,90,30,55],"pools":[[80,6,56],[34,4,40]],"wall":119},{"door":[65,80,30,65],"pools":[[80,6,56],[34,4,40]],"wall":118},{"door":[65,94,30,51],"pools":[[80,6,56],[34,4,40]],"wall":119},{"door":[65,90,30,55],"pools":[[80,6,56],[34,4,40]],"wall":119},{"door":[65,86,30,59],"pools":[[80,6,56],[34,4,40]],"wall":119}]},
"inn":{"w":192,"h":226,"v":[{"door":[72,146,62,68],"pools":[[103,6,90],[40,4,40],[158,4,40],[96,-90,70]],"wall":181}]},
"ken":{"w":96,"h":112,"v":[{"door":[33,56,30,46],"pools":[[48,8,60]],"wall":89}]},
"lighthouse":{"w":96,"h":238,"v":[{"door":[34,178,28,48],"pools":[[48,6,46]],"wall":77},{"door":[34,178,28,48],"pools":[[48,6,46]],"wall":77}]},
"noodle":{"w":216,"h":198,"v":[{"door":[94,108,28,74],"pools":[[108,8,90],[56,4,50,"255,170,90"],[166,4,44]],"wall":192,"steam":[[152,12],[156,8]],"ox":-28}]},
"phone":{"w":160,"h":160,"v":[{"door":[65,88,30,61],"pools":[[80,8,70],[35,4,46],[126,4,44]],"wall":153}]},
"poet":{"w":96,"h":126,"v":[{"door":[20,64,26,51],"pools":[[34,6,40],[64,4,36]],"wall":87}]},
"shed":{"w":128,"h":124,"v":[{"door":[40,72,48,40],"pools":[[64,4,44]],"wall":121},{"door":[52,57,32,55],"pools":[],"wall":119}]},
"shop":{"w":128,"h":138,"v":[{"door":[66,76,28,51],"pools":[[80,6,56],[34,4,48]],"wall":119,"steam":[[106,0]]},{"door":[66,76,28,51],"pools":[[80,6,56],[34,4,48]],"wall":120},{"door":[66,76,28,51],"pools":[[80,6,56],[34,4,48]],"wall":119}]},
"stall":{"w":128,"h":116,"v":[{"door":[48,44,32,70],"pools":[[64,8,60]],"wall":123}]},
"surf":{"w":128,"h":142,"v":[{"door":[65,72,32,59],"pools":[[80,6,50]],"wall":119}]},
"ticket":{"w":128,"h":134,"v":[{"door":[65,72,30,51],"pools":[[80,6,52],[38,4,44]],"wall":118},{"door":[65,72,30,51],"pools":[[80,6,52],[38,4,44]],"wall":118}]}}/*END*/;
const GOODS={shop:['bakery','driedfish','seafood']};
const file=k=>'assets/world/july-bld-'+k+'.png';
const day=()=>{const s=window.ET&&ET.S?ET.S():null;return s&&s.day||1};
const row=(k,b)=>{const n=A[k].v.length,g=GOODS[k];if(g)return Math.max(0,g.indexOf(b.goods));if(k==='ticket'&&b.v==null)return day()>=28?1:0;if(k==='lighthouse'&&b.v==null)return day()===28||day()===29?1:0;return(((b.v|0)%n)+n)%n};
SI.art={sizes:A,goods:GOODS,row};
const SIGN={cafe:1,noodle:1,phone:1,ken:1,shop:1,ticket:1,surf:1};   // only a shop hangs out a CLOSED sign

/* the lights come on over a second and a half at dusk; the lighthouse lamp (row 1) burns only on days 28 and 29 */
let lum=0,lastT=0;
function level(t){const to=isDark()?1:0;if(t!==lastT){const d=Math.min(.1,Math.max(0,t-lastT));lastT=t;lum+=Math.sign(to-lum)*Math.min(Math.abs(to-lum),d/1.5)}return lum}
// the lighthouse beam: two long pale arms that turn slowly over the sea
function beam(c,x,y,t){const a=(View.still&&View.still()?.6:t*.35),L=Math.cos(a)*300;[1,-1].forEach(s=>{const e=L*s,n=Math.abs(e)/6|0;for(let i=1;i<n;i++){const d=i*6*Math.sign(e),h=2+i*.9;c.fillStyle='rgba(255,240,176,'+(.42*(1-i/n)).toFixed(3)+')';c.fillRect(Math.round(x+d),Math.round(y-h+i*.8*Math.sin(a)*s),6,Math.round(h*2))}})}
function steam(c,x,y,t,s){for(let i=0;i<5;i++){const p=((t*.3+i*.2+s)%1),w=3+Math.round(p*8);c.globalAlpha=.5*(1-p)*Math.min(1,p*6);r(c,Math.round(x+Math.sin(p*5+i*2)*5-w/2),Math.round(y-p*36),w,Math.max(2,w-2),'#fbf6ec')}c.globalAlpha=1}
function closed(c,x,y){r(c,x-17,y,34,14,K);r(c,x-16,y+1,32,12,'#8a5a3a');r(c,x-15,y+2,30,10,'#f8ecd0');View.pixText(c,'CLOSED',x,y+7,1,'#9a3a2e')}

function draw(k,c,b,glow,t){const S=A[k],im=View.img(file(k));
 if(!im){if(View.imgBad&&View.imgBad(file(k)))Town.drawBuilding(c,b,glow,t);return}
 const n=row(k,b),m=S.v[n],w=S.w,h=S.h,ox=m.ox||0,on=level(t);
 // the game lays every building's shadow along the edge of its tiles: carry it on to the wall, which stands a little inside
 if(m.wall&&b.w*TS>m.wall+ox){r(c,m.wall+ox,-b.h*TS+20,b.w*TS-m.wall-ox,b.h*TS-16,'rgba(28,18,40,.2)')}
 c.drawImage(im,0,n*h,w,h,ox,-h,w,h);
 if(on>0){c.globalAlpha=on;c.drawImage(im,w,n*h,w,h,ox,-h,w,h);c.globalAlpha=1;}
 if(m.steam&&b.steam!==0)m.steam.forEach((q,i)=>steam(c,ox+q[0],-h+q[1],t,i*.37));
 const d=m.door;if(d){const dx=ox+d[0],dy=-h+d[1];if(glow){r(c,dx-3,dy-3,d[2]+6,3,'#f1d413');r(c,dx-3,dy,3,d[3],'#f1d413');r(c,dx+d[2],dy,3,d[3],'#f1d413')}
  if(b.closedSign!==0&&SIGN[k]&&b.id&&b.open!==undefined&&!(Town.isOpen?Town.isOpen(b):b.open)&&b.id!=='home')closed(c,dx+(d[2]>>1),dy+Math.round(d[3]*.4))}
 // the evening's light map is kept until a light changes: tell it that this building's picture has arrived
 if(Light&&Light.building&&!b._siLit){b._siLit=1;Light.setWindows('si-'+b.id,[]);Light.building('si-'+b.id,{naturalWidth:w,naturalHeight:h},b.x*T,(b.y+b.h)*T-h/2)}}
Object.keys(A).forEach(k=>{Town.drawers['si-'+k]=(c,b,glow,t)=>draw(k,c,b,glow,t)});

const queue0=Town.queue;
Town.queue=function(c,t){queue0.apply(this,arguments);if(!HERE()||lum<=0)return;(Town.B||[]).forEach(b=>{if(b.kind==='si-lighthouse'&&row('lighthouse',b)===1&&View.img(file('lighthouse')))View.queue((b.y+b.h)*T+400,cc=>{View.at(cc,b.x*T,(b.y+b.h)*T);cc.save();cc.globalCompositeOperation='lighter';cc.globalAlpha=lum;beam(cc,48,-A.lighthouse.h+38,t);cc.restore()})})};

/* January's own paintings go by the building's id (home, cafe ...): never on one of these */
const paint=Town.art;Town.art=b=>b&&b.kind&&b.kind.slice(0,3)==='si-'?null:paint(b);

/* what the buildings add to the evening: their own glass at full strength, a halo round it, and pools on the ground */
const before=Town.lights;
Town.lights=function(c,t,dark){before(c,t,dark);if(!dark||!View._lm||!isDark())return;
 (Town.B||[]).forEach(b=>{const k=b.kind&&b.kind.slice(0,3)==='si-'&&b.kind.slice(3);if(!k||!A[k])return;const im=View.img(file(k));if(!im)return;
  const S=A[k],n=row(k,b),m=S.v[n],w=S.w,h=S.h,ox=m.ox||0;View.at(c,b.x*T,(b.y+b.h)*T);c.save();c.globalCompositeOperation='lighter';
  c.drawImage(im,2*w,n*h,w,h,ox,-h,w,h);c.restore();
  (m.pools||[]).forEach(q=>View.glow(c,ox+q[0],q[1],q[2],q[3]||'255,190,110',.75,Math.round(q[2]*.42)))})};
})();
