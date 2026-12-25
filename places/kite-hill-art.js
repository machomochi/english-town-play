/* September's ground and buildings (Kite Hill, 2003): the look of the town. Made the way July's is (sunny-island-art.js).
   1. The ground: every letter of the map (list below), painted once, square by square, with soft natural edges; and what
      moves on it: glints on the stream. Textures: tools/draft/september/map_art.py (kh-tex-*.png, kh-sky.png).
   2. The buildings: one drawer for each kind that starts with "kh-", and the stalls (kind 'stall' with kh: 'stall', so the
      engine gives them no indoor room). Pictures: tools/draft/september/buildings.py, which also writes the size table.
      Each file is a sheet: one row for each variant, and side by side the day picture, the night layer (lit glass and
      lamps, laid over it at dusk) and the light the building gives (added to the evening's light map).
   3. The memory tint (look.md, section 3): a warm day grade and a thin cream layer over the world. Kites fly above it:
      KH.above(fn) draws over the tint, KH.sky(fn) under it (life/kite-hill.js uses them).
   Loaded only for September (levels/later.js). Plain script; needs core/town.js, core/view.js and core/light.js. */
(function(){
'use strict';
const View=window.View,Town=window.Town,Light=window.Light;if(!View||!Town)return;
const KH=window.KH=window.KH||{},T=16,TS=32,K='#302321';
const r=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
const HERE=()=>Town.place==='kite-hill',OUT=()=>!(window.ET&&ET.G)||ET.G.scene==='out';
const isDark=()=>!!(Light&&Light.dark&&Light.dark('out')&&['day','morning','afternoon'].indexOf(Light.phase())<0);

/* ================= the ground =================
   Letters she walks on: g grass, d packed dirt, e red earth, s the swept square, r worn slabs, t stone steps, p the
   platform, b bridge planks, o stepping stones. Letters that stop her: w the stream, i rice, l low stone wall, c a grassy
   bank, x rock or bush, k the railway, y the sky. A place may give `trodden`: lines of tile points where feet have worn a path. */
const LET='gdesrtpbowilcxky',BLOCK='wilcxky';
const L=(x,y)=>{const t=Town.tile(x,y);return LET.indexOf(t)>=0?t:'g'};
KH.letters={walk:'gdesrtpbo',block:BLOCK};
if(Town.BLOCK_TILES){const S=Town.BLOCK_TILES,has=S.has.bind(S);S.has=t=>HERE()?BLOCK.indexOf(t)>=0:has(t)}
const G=Town.groundExtra=Town.groundExtra||{},FLAT={g:'#6a9e48',d:'#c18f60',e:'#9c603f',s:'#d0ab84',r:'#b49883',t:'#b49883',p:'#c0b09a',b:'#9a7044',o:'#8db4c4',w:'#8db4c4',i:'#c9a04e',l:'#a8947c',c:'#57873c',x:'#4d7a38',k:'#8a7a6c',y:'#cfdce4'};
Object.keys(FLAT).forEach(l=>{let was=Object.getOwnPropertyDescriptor(G,l);const mine=(c,x,y,X,Y)=>{r(c,X,Y,TS,TS,FLAT[l])};
 Object.defineProperty(G,l,{configurable:true,enumerable:true,get:()=>HERE()?mine:was&&(was.get?was.get.call(G):was.value),set:v=>{was={value:v}}})});

const h3=(a,b,s)=>{let h=(a*374761393+b*668265263+s*974634257)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
// soft noise that repeats every 256 px, two sizes of bump together, -0.5 to 0.5
const NZ=(()=>{const o=new Float32Array(65536),add=(cell,a,s)=>{const n=256/cell;for(let y=0;y<256;y++)for(let x=0;x<256;x++){const i=x/cell|0,j=y/cell|0;let u=x/cell-i,v=y/cell-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const g=(p,q)=>h3((p+n)%n,(q+n)%n,s);
 o[y*256+x]+=a*((g(i,j)*(1-u)+g(i+1,j)*u)*(1-v)+(g(i,j+1)*(1-u)+g(i+1,j+1)*u)*v-.5)}};add(32,.62,1);add(8,.28,2);add(4,.1,3);return o})();
const nz=(x,y)=>NZ[((y&255)<<8)|(x&255)];

const SQ=256,PAD=8,C=SQ+2*PAD,Q=4;   // a square's side, the margin it is painted with so nothing breaks at its border; Q small cells to a tile for the soft fields
let F=null,CH=null,forTile=null,ready=0;
const TEX=['grass','dirt','earth','square','water','rice'];
const tex=n=>View.img(n==='sky'?'assets/world/kh-sky.png':'assets/world/kh-tex-'+n+'.png');
/* the soft fields: how much of each cell's surroundings is this ground (0 to 1; the edge is at .5) */
function fields(){const W=Town.OW,H=Town.OH,w=W*Q,h=H*Q,m=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)m.push(L(x,y));
 const soft=(on,rad)=>{let a=new Float32Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)a[y*w+x]=on(m[(y/Q|0)*W+(x/Q|0)],x,y)?1:0;
  for(let k=0;k<2;k++){const b=new Float32Array(w*h),n=2*rad+1;for(let y=0;y<h;y++){let s=0;for(let i=-rad;i<=rad;i++)s+=a[y*w+Math.min(w-1,Math.max(0,i))];for(let x=0;x<w;x++){b[y*w+x]=s/n;s+=a[y*w+Math.min(w-1,x+rad+1)]-a[y*w+Math.max(0,x-rad)]}}
   for(let x=0;x<w;x++){let s=0;for(let i=-rad;i<=rad;i++)s+=b[Math.min(h-1,Math.max(0,i))*w+x];for(let y=0;y<h;y++){a[y*w+x]=s/n;s+=b[Math.min(h-1,y+rad+1)*w+x]-b[Math.max(0,y-rad)*w+x]}}}
  return a};
 const pl=window.Places&&Places.current?Places.current()||{}:{},tr=pl.trodden||[];let T1=null;
 if(tr.length)T1=soft((l,x,y)=>{const a=(x+.5)/Q,b=(y+.5)/Q;for(const q of tr){const e=q.w||.8,ln=q.p||q;for(let i=0;i<ln.length-1;i++){const[x0,y0]=ln[i],[x1,y1]=ln[i+1],dx=x1-x0,dy=y1-y0,u=Math.max(0,Math.min(1,((a-x0)*dx+(b-y0)*dy)/((dx*dx+dy*dy)||1)));if(Math.hypot(a-x0-dx*u,b-y0-dy*u)<e)return 1}}return 0},2);
 // under slabs and steps lies dirt, so a lane never breaks where they begin
 return{w,h,W,H,T:T1,Y:soft(l=>l==='y',1),D:soft(l=>'drp'.indexOf(l)>=0,2),E:soft(l=>l==='e'||l==='t',2),S:soft(l=>l==='s',3),R:soft(l=>l==='r',1),W1:soft(l=>'wob'.indexOf(l)>=0,3),I:soft(l=>l==='i',1),P:soft(l=>'drpestbo'.indexOf(l)>=0,2)}}
const smp=(A,X,Y)=>{const w=F.w,h=F.h;let u=X/8-.5,v=Y/8-.5;u=u<0?0:u>w-1.001?w-1.001:u;v=v<0?0:v>h-1.001?h-1.001:v;const i=u|0,j=v|0,p=j*w+i;u-=i;v-=j;return(A[p]*(1-u)+A[p+1]*u)*(1-v)+(A[p+w]*(1-u)+A[p+w+1]*u)*v};
/* is this square wholly in (1), wholly out (0) or crossed by the edge (2)? */
function look(A,X,Y,lo,hi){let a=1,b=0;const x0=Math.max(0,(X>>3)-1),x1=Math.min(F.w-1,((X+C)>>3)+1),y0=Math.max(0,(Y>>3)-1),y1=Math.min(F.h-1,((Y+C)>>3)+1);for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const v=A[y*F.w+x];if(v<a)a=v;if(v>b)b=v}return b<lo?0:a>hi?1:2}
const cv=()=>{const k=document.createElement('canvas');k.width=k.height=C;return k};
let T0=null,M0=null;
function fillTex(c,X,Y,n){const im=tex(n);if(!im){r(c,0,0,C,C,'#7fa858');return}const w=im.width,h=im.height;for(let y=-(((Y%h)+h)%h);y<C;y+=h)for(let x=-(((X%w)+w)%w);x<C;x+=w)c.drawImage(im,x,y)}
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

const ex=(c,X,Y,x,y,w,h,col)=>{const a=Math.max(X,x),b=Math.max(Y,y),p=Math.min(X+TS,x+w),q=Math.min(Y+TS,y+h);if(p>a&&q>b){c.fillStyle=col;c.fillRect(a,b,p-a,q-b)}};
const PL=['#c0986a','#c8a275','#b68e60','#cfac80','#bd9565','#b3895d'],isB=(x,y)=>L(x,y)==='b',WATER={w:1};
function runs(x,y){let a=x,b=x,p=y,q=y;while(a>0&&isB(a-1,y))a--;while(b<F.W-1&&isB(b+1,y))b++;while(p>0&&isB(x,p-1))p--;while(q<F.H-1&&isB(x,q+1))q++;return b-a>q-p}   // true: the walk runs across, so its boards lie up and down
function planks(c,x,y){const X=x*TS,Y=y*TS,up=runs(x,y),n=4;for(let i=0;i<n;i++){const row=(up?x:y)*n+i,sh=Math.floor(h3(row,1,31)*120),pos=(up?Y:X)+sh,seg=Math.floor(pos/104),k=h3(row,seg,32),base=PL[Math.floor(k*6)],a=i*8;
  const p=(u,v,w,h,col)=>up?ex(c,X,Y,X+a+v,u,h,w,col):ex(c,X,Y,u,Y+a+v,w,h,col),o=up?Y:X;
  p(o,0,TS,8,base);p(o,0,TS,1,'#dfc299');p(o,7,TS,1,'#855f3f');p(o,6,TS,1,'#a27b50');
  for(let q=0;q<2;q++){const g=h3(row,o+q,33);if(g>.35)p(o+Math.floor(g*20),2+Math.floor(h3(o,row+q,34)*4),6+Math.floor(g*14),1,q?'#d3b083':'#9c754b')}
  if(h3(row,o,35)>.93){p(o+13,3,4,2,'#7d5839');p(o+14,3,2,1,'#5e3f28')}
  const j=(seg+1)*104-sh;if(j>=o-1&&j<=o+TS){p(j,0,1,8,'#5e3f28');p(j+1,0,1,7,'#dcbd92');[j-4,j+4].forEach(z=>{p(z,2,1,1,'#5a4a44');p(z,5,1,1,'#5a4a44')})}}}
const FIT=[[[0,0,2,2],[2,0,2,1],[2,1,1,1],[3,1,1,2],[0,2,1,2],[1,2,2,1],[1,3,2,1],[3,3,1,1]],[[0,0,1,1],[1,0,2,2],[3,0,1,2],[0,1,1,2],[0,3,2,1],[1,2,1,1],[2,2,2,2]],[[0,0,1,2],[1,0,1,1],[2,0,2,2],[1,1,1,2],[0,2,1,2],[2,2,2,1],[1,3,3,1]],[[0,0,2,1],[2,0,2,2],[0,1,1,1],[1,1,1,2],[0,2,1,2],[2,2,1,1],[3,2,1,2],[1,3,2,1]]];
function slabs(c,X0,Y0){r(c,0,0,C,C,'#9a7650');const jj=Math.floor(Y0/64);for(let j=jj;j*64<Y0+C;j++){const sh=Math.floor(h3(j,5,50)*4)*16;for(let i=Math.floor((X0-sh)/64);i*64+sh<X0+C;i++)FIT[Math.floor(h3(i,j,51)*4)].forEach(([u,v,ww,hh],n)=>{
   const k=h3(i*9+n,j,53),k2=h3(j*9+n,i,54),a=i*64+sh+u*16-X0+(k2>.6?1:0),b=j*64+v*16-Y0+(k>.6?1:0),w=ww*16-2-(k2>.6?1:0),h=hh*16-2-(k>.6?1:0),t=SL[Math.floor(k*6)];
   r(c,a+1,b,w-2,h,t);r(c,a,b+1,w,h-2,t);r(c,a+2,b,w-4,1,'#d9c7a8');r(c,a,b+2,1,h-4,'#cbb89c');r(c,a+1,b+h-1,w-2,1,'#8f7c67');r(c,a+w-1,b+2,1,h-3,'#978571');if(w>16&&h>16){r(c,a,b,2,1,'#9a7650');r(c,a,b,1,2,'#9a7650');r(c,a+w-2,b+h-1,2,1,'#9a7650')}
   for(let q=0;q<ww*hh;q++){const z=h3(n*7+q,i*5+j,55),y=h3(n+q*3,j*7+i,56);r(c,a+2+Math.floor(z*(w-7)),b+3+Math.floor(y*(h-6)),2+Math.floor(z*3),1,q%2?'#cbb89c':'#9d8a74')}
   if(k2>.9&&hh>1){const m=a+(w>>1);r(c,m,b+1,1,6,'#83705c');r(c,m+1,b+6,1,5,'#83705c');r(c,m+2,b+10,1,h-12,'#83705c')}
   if(k<.2){r(c,a+w-1,b+h-3,3,3,'#7f9a52');r(c,a+w,b+h-5,1,2,'#a5c26c');r(c,a+w+2,b+h-4,1,1,'#a5c26c')}else if(k<.3){r(c,a+2,b+h-1,5,2,'#c8a272');r(c,a+3,b+h-2,3,1,'#d8b98c')}})}}
function blade(c,x,y,h,col,lean){for(let i=0;i<h;i++)r(c,x+Math.round(lean*i*i/h/3),y-i,1,1,i>h-3?'#c4e58a':col)}

/* ---- things laid tile by tile, in map pixels ---- */
const no=(x,y,l)=>L(x,y)!==l;
const HI='#d9c7a8',SL=['#b8a48c','#ad9a83','#c2ae95','#a5927b','#b49f86','#bba78f'];
// stone steps up the hill: two to a tile, the riser in shade
function steps(c,x,y){const X=x*TS,Y=y*TS,a=no(x-1,y,'t')?5:0,e=no(x+1,y,'t')?5:0;for(let i=0;i<2;i++){const b=Y+i*16,k=h3(x>>1,y*2+i,61),t=SL[Math.floor(k*6)];r(c,X+a,b,TS-a-e,16,t);r(c,X+a,b,TS-a-e,1,HI);r(c,X+a,b+9,TS-a-e,1,HI);r(c,X+a,b+10,TS-a-e,6,'#83705c');r(c,X+a,b+15,TS-a-e,1,'#4e4034');r(c,X+a+Math.floor(k*20),b+1,1,14,'#8f7c67');if(k<.4)r(c,X+a+Math.floor(k*50),b+13,5,2,'#6a9e48')}
 if(a){r(c,X+3,Y,3,TS,'#83705c');r(c,X+5,Y,1,TS,'#4e4034')}if(e){r(c,X+TS-6,Y,3,TS,'#83705c');r(c,X+TS-6,Y,1,TS,'#4e4034')}}
// a low wall of field stones, with grass at its foot: the terraces of the orchard
function wall(c,x,y){const X=x*TS,Y=y*TS,h=22,t=Y+8;r(c,X,t+h,TS,3,'rgba(48,35,33,.28)');r(c,X,t,TS,h,'#5e5044');
 for(let row=0;row<3;row++){let u=-Math.floor(h3(x,y*3+row,21)*8);while(u<TS){const w=9+Math.floor(h3(x*TS+u,y*3+row,22)*7),k=h3(x*TS+u,y*3+row,23),a=Math.max(0,u),b=Math.min(TS,u+w-1);if(b>a){r(c,X+a,t+row*7+1,b-a,6,SL[Math.floor(k*6)]);r(c,X+a,t+row*7+1,b-a,1,row?'#cbb89c':'#e3d3b6');r(c,X+a,t+row*7+6,b-a,1,'#8f7c67')}u+=w}}
 r(c,X,t,TS,1,'#8f7c67');for(let i=0;i<5;i++){const k=h3(x*5+i,y,24);if(k>.35)blade(c,X+3+i*6,t+h+2,4+Math.floor(k*4),i&1?'#57873c':'#6a9e48',(k-.5)*3)}for(let i=0;i<4;i++){const k=h3(x*4+i,y,25);if(k>.5)blade(c,X+4+i*8,t+1,3+Math.floor(k*3),'#6a9e48',(k-.5)*3)}
 if(no(x-1,y,'l'))r(c,X,t,1,h,'#4e4034');if(no(x+1,y,'l'))r(c,X+TS-1,t,1,h,'#4e4034')}
// a grassy bank: the hill goes up a step here. The lip catches the light, the face is in shade
function bank(c,x,y){const X=x*TS,Y=y*TS,a=no(x-1,y,'c')&&L(x-1,y)!=='x',e=no(x+1,y,'c')&&L(x+1,y)!=='x';
 for(let i=0;i<TS;i+=2){const k=nz(X+i,y*77),lip=Math.round(4+k*7),end=(a?Math.max(0,6-i):0)+(e?Math.max(0,i-TS+8):0),f=Math.round(25+nz(X+i+90,y*31)*7)-end;if(f<=lip)continue;
  r(c,X+i,Y+lip,2,f-lip,'#4b7536');r(c,X+i,Y+lip,2,2,'#b5d47e');r(c,X+i,Y+lip+2,2,2,'#86b75c');r(c,X+i,Y+f-6,2,6,'#3b6030');r(c,X+i,Y+f,2,3,'rgba(38,58,32,.35)')}
 for(let i=0;i<7;i++){const k=h3(x*7+i,y,26),u=X+2+i*4+Math.floor(k*3),v=Y+13+Math.floor(h3(y,x*7+i,27)*12);blade(c,u,v,5+Math.floor(k*4),k>.5?'#5c8c40':'#6fa04c',(k-.5)*2)}if(h3(x,y,28)>.72){r(c,X+8,Y+17,9,6,'#5e5044');r(c,X+9,Y+17,7,4,'#a5927b');r(c,X+9,Y+17,5,1,'#cbb89c')}}
// the platform: big pale slabs, a worn white line, and a brick face where it drops to the rails
function platform(c,x,y){const X=x*TS,Y=y*TS;r(c,X,Y,TS,TS,h3(x,y,31)>.5?'#c5b59e':'#bdac95');r(c,X,Y,TS,1,'#d8c9b1');r(c,X,Y+TS-1,TS,1,'#978571');if(x%2===0)r(c,X,Y,1,TS,'#978571');const k=h3(x,y,32);r(c,X+Math.floor(k*24),Y+6+Math.floor(k*16),5,1,'#a8967f');r(c,X+20-Math.floor(k*14),Y+22,3,1,'#d8c9b1');
 if(no(x,y-1,'p')){r(c,X,Y,TS,2,'#e0d2ba');r(c,X,Y-1,TS,1,'#7d6b59')}
 if(L(x,y+1)==='k'){r(c,X,Y+15,TS,4,'#efe6d2');if(k>.5)r(c,X+Math.floor(k*20),Y+16,6,2,'#c5b59e');r(c,X,Y+25,TS,1,'#e0d2ba')}
 if(no(x-1,y,'p')){r(c,X,Y,1,TS,'#7d6b59')}if(no(x+1,y,'p')){r(c,X+TS-1,Y,1,TS,'#7d6b59')}}
function platformFace(c,x,y){const X=x*TS,Y=y*TS+TS;r(c,X,Y,TS,11,'#7a4a38');for(let i=0;i<2;i++)for(let u=(i*5)%10;u<TS;u+=10)r(c,X+u,Y+1+i*5,9,4,h3(X+u,y+i,33)>.5?'#a45f45':'#94533d');r(c,X,Y,TS,1,'#d9c7a8');r(c,X,Y+11,TS,4,'rgba(48,35,33,.4)')}
// one railway line on its bed of stones: two rows of tiles, the sleepers across both
function rail(c,x,y){const X=x*TS,Y=y*TS,top=no(x,y-1,'k');r(c,X,Y+(top?5:0),TS,top?TS-5:TS-7,'#85776a');for(let i=0;i<34;i++){const a=Math.floor(h3(x*40+i,y,34)*30),b=Math.floor(h3(y*40+i,x,35)*(top?25:23))+(top?6:0),k=h3(i,x+y,36);r(c,X+a,Y+b,2,2,k>.66?'#a89a8a':k>.33?'#968777':'#6b5d52')}
 if(top){r(c,X,Y+4,TS,1,'#6b5d52');r(c,X,Y+5,TS,1,'#a89a8a')}else{r(c,X,Y+TS-8,TS,2,'#6b5d52')}
 for(let u=6;u<TS;u+=16){r(c,X+u,Y+(top?12:0),8,top?20:16,'#4e3a2c');r(c,X+u,Y+(top?12:0),7,top?20:14,'#7a5a3c');r(c,X+u,Y+(top?12:0),1,top?20:14,'#9a7650')}
 const b=top?Y+18:Y+6;r(c,X,b+3,TS,3,'rgba(48,35,33,.4)');r(c,X,b,TS,4,'#5d5a5c');r(c,X,b,TS,1,'#dfe2e2');r(c,X,b+1,TS,1,'#a8a6a8')}
// flat stones across the water, wet at the edge
function stone(c,x,y){const X=x*TS,Y=y*TS,k=h3(x,y,41),w=24+Math.floor(k*4),h=17,a=X+((TS-w)>>1),b=Y+7+Math.floor(k*4);r(c,a-3,b+h-3,w+6,4,'rgba(60,96,116,.5)');r(c,a+2,b,w-4,h,'#6b5d52');r(c,a,b+2,w,h-5,'#6b5d52');r(c,a+3,b+1,w-6,h-6,'#b3a08a');r(c,a+1,b+3,w-2,h-9,'#b3a08a');r(c,a+3,b+1,w-8,2,'#d6c5a9');r(c,a+2,b+h-6,w-4,3,'#8f7c67');r(c,a+6,b+6,6,1,'#8f7c67');r(c,a-4,b+h,9,1,'#e4f1f4');r(c,a+w-6,b+h+1,9,1,'#e4f1f4')}
/* planks over the stream: a rail along each side, posts in the water */
function bridge(c,x,y){planks(c,x,y);const X=x*TS,Y=y*TS;if(no(x,y+1,'b')){r(c,X,Y+TS,TS,6,'#5e4026');r(c,X,Y+TS,TS,1,'#c8a275');r(c,X,Y+TS+6,TS,9,'rgba(48,66,84,.35)');if(x%2){r(c,X+12,Y+TS+4,7,14,'#4a3020');r(c,X+13,Y+TS+4,5,13,'#8b6642')}r(c,X,Y+TS-15,TS,3,'#4a3020');r(c,X,Y+TS-15,TS,2,'#b88f60');r(c,X+14,Y+TS-15,4,15,'#4a3020');r(c,X+15,Y+TS-15,2,15,'#a98056')}
 if(no(x,y-1,'b')){r(c,X,Y-10,TS,3,'#4a3020');r(c,X,Y-10,TS,2,'#b88f60');r(c,X+14,Y-10,4,13,'#4a3020');r(c,X+15,Y-10,2,12,'#a98056')}}
/* rice: the plants stand in rows; at the edge of each field a low bank, and on the south side the stalks in shade */
function paddy(c,x,y){const X=x*TS,Y=y*TS;if(no(x,y+1,'i')){r(c,X,Y+TS-8,TS,5,'rgba(92,64,28,.45)');for(let i=0;i<TS;i+=3){const k=h3(X+i,y,42);r(c,X+i,Y+TS-10+Math.floor(k*3),1,7,'#8c6a30')}r(c,X,Y+TS-3,TS,1,'#8fb7c4')}
 if(no(x,y-1,'i'))for(let i=0;i<TS;i+=2){const k=h3(X+i,y,43);r(c,X+i,Y-1+Math.floor(k*4),1,6,k>.5?'#efd58a':'#d8b45e')}
 for(let i=0;i<3;i++){const k=h3(x*3+i,y,44);if(k>.6)r(c,X+Math.floor(k*28),Y+4+i*9,3,1,'#f3dfa0')}}
/* rocks and bushes: July's own (july-tex-rocks.png: six rocks, then six bushes, 64 by 60, foot at the bottom middle) */
function bush(c,x,y){const im=View.img('assets/world/july-tex-rocks.png'),X=x*TS+16,Y=y*TS+TS,k=h3(x,y,71),i=6+Math.floor(k*131)%6;if(!im){r(c,X-15,Y-28,30,28,'#4d7a38');return}
 const dx=Math.floor((h3(y,x,72)-.5)*8);c.drawImage(im,i*64,0,64,60,X+dx-32,Y-55,64,60);if(h3(x,y,74)>.6)c.drawImage(im,(6+Math.floor(k*77)%6)*64,0,64,60,X+(k>.5?6:-32),Y-30,38,35)}

/* small things lying about: flowers and tufts in the grass, stones and straw on the lanes, wheel marks */
const FL=[['#fff6e4','#f0c24e'],['#f3e2a0','#d3a355'],['#e9e2f0','#e8b84a'],['#c9b4dc','#f3e2a0']];
function scatter(c,x,y){const l=L(x,y),X=x*TS,Y=y*TS,a=h3(x,y,81),b=h3(y,x,82),d=h3(x,y,83),px=X+4+Math.floor(b*20),py=Y+4+Math.floor(d*20),lane=smp(F.P,px,py),wet=smp(F.W1,px,py);
 if(l==='g'&&lane<.25&&wet<.2){
  if(a<.16){const pn=(window.Places&&Places.current()||{}).plain;if(pn&&x>=pn[0]&&x<pn[0]+pn[2]&&y>=pn[1]&&y<pn[1]+pn[3])return;const f=FL[Math.floor(h3(x>>2,y>>2,88)*4)],n=2+Math.floor(d*3);for(let i=0;i<n;i++){const u=px-6+Math.floor(h3(i,x*7+y,89)*20),v=py-4+Math.floor(h3(i,y*7+x,90)*16);r(c,u+1,v+2,1,3,'#3f7d3c');r(c,u,v,3,1,f[0]);r(c,u+1,v-1,1,3,f[0]);r(c,u+1,v,1,1,f[1])}}
  else if(a<.36){const n=4+Math.floor(d*4);r(c,px-2,py+1,n*2+3,1,'rgba(30,60,36,.3)');for(let i=0;i<n;i++)blade(c,px+i*2,py+(i&1),5+Math.floor(h3(i,y,91)*6),i&1?'#57873c':'#6a9e48',(i-n/2)*.9)}
  else if(a<.39){r(c,px-1,py+5,11,2,'rgba(30,60,36,.35)');r(c,px,py,9,6,'#5e5044');r(c,px+1,py+1,7,4,'#a5927b');r(c,px+1,py+1,5,1,'#cbb89c')}}
 if((l==='d'||l==='e')&&lane>.8){if(a<.12){for(let i=0;i<3;i++){const u=px+Math.floor(h3(i,x+y*9,92)*12),v=py+Math.floor(h3(i,x*9+y,93)*8);r(c,u,v+2,4,1,l==='e'?'#6f3f28':'#8f6540');r(c,u,v,3,2,l==='e'?'#c08a68':'#dcc09a')}}
  else if(a<.19&&l==='d'){for(let i=0;i<4;i++)r(c,px+Math.floor(h3(i,x,94)*14),py+Math.floor(h3(i,y,95)*8),4+Math.floor(d*4),1,i&1?'#e2c98a':'#a87a4c')}
  else if(a<.23){const n=3+Math.floor(d*2);for(let i=0;i<n;i++)blade(c,px+i*2,py,3+Math.floor(h3(i,y,91)*3),'#7ba552',(i-n/2)*.8)}}
 if(l==='s'&&a<.2)for(let i=0;i<3;i++)r(c,X+4+i*7,Y+6+((x+i)%3)*2,9,1,'rgba(150,108,72,.35)');   // the marks of the broom
 if(l==='g'&&wet>.12&&wet<.42&&a<.5){for(let i=0;i<4;i++)blade(c,px+i*3,py+6,8+Math.floor(h3(i,x+y,96)*8),i&1?'#6a9e48':'#8aa84e',(i-1.5)*1.4)}}
/* a ragged fringe of grass leaning over the lanes */
function fringe(c,X,Y){const A=F.P;if(look(A,X,Y,.3,.7)!==2)return;for(let y=Math.ceil(Y/3)*3;y<Y+C;y+=3)for(let x=Math.ceil(X/4)*4;x<X+C;x+=4){const u=x+Math.floor(h3(x,y,92)*4),v=y+Math.floor(h3(y,x,93)*3),s=smp(A,u,v);if(s>.52||s<.36||smp(F.W1,u,v)>.2||smp(F.I,u,v)>.2||smp(F.Y,u,v)>.1)continue;const k=h3(u,v,94);if(k<.55)continue;const n=3+Math.floor(k*5);for(let i=0;i<3;i++)blade(c,u-X+i*2-2,v-Y+3,n-(i&1)*2,['#4f8438','#5f9142','#7fae58'][i],(i-1)*1.4)}}
/* two bicycle tracks along the middle of a lane (place.tracks: lines of tile points) */
function tracks(c){const pl=window.Places&&Places.current&&Places.current()||{};c.fillStyle='rgba(128,86,52,.34)';(pl.tracks||[]).forEach((ln,q)=>{for(let i=0;i<ln.length-1;i++){const[x0,y0]=ln[i],[x1,y1]=ln[i+1],n=Math.ceil(Math.hypot(x1-x0,y1-y0)*8);for(let j=0;j<n;j++){const u=j/n,x=(x0+(x1-x0)*u)*TS,y=(y0+(y1-y0)*u)*TS,k=nz(Math.round(x+q*40),Math.round(y))*14;if(h3(j>>2,q,97)<.2)continue;if(Math.abs(x1-x0)>Math.abs(y1-y0))c.fillRect(Math.round(x/2)*2,Math.round((y+k)/1),3,1);else c.fillRect(Math.round(x+k),Math.round(y/2)*2,1,3)}}})}

/* one square of ground, from the grass up */
let W0=null;
function skyIn(c,X,Y){const im=tex('sky');r(c,0,0,C,C,'#cfdce4');if(im)c.drawImage(im,-X,-Y)}
function paintSq(i,j){const X=i*SQ-PAD,Y=j*SQ-PAD;W0=W0||cv();const c=W0.getContext('2d');c.setTransform(1,0,0,1,0,0);
 fillTex(c,X,Y,'grass');
 if(F.T)lay(c,X,Y,F.T,'dirt',{amp:.4,s:6,dither:.2,lo:.2,hi:.8});
 lay(c,X,Y,F.D,'dirt',{amp:.3,s:4,under:2,shade:'rgba(60,70,34,.25)',lip:'#a87a4c',top:'#8f6540'});
 lay(c,X,Y,F.E,'earth',{amp:.3,s:5,under:2,shade:'rgba(60,70,34,.25)',lip:'#7d4a30',top:'#6f3f28'});
 lay(c,X,Y,F.S,'square',{amp:.24,s:7,dither:.1,lo:.2,hi:.8});
 fringe(c,X,Y);
 lay(c,X,Y,F.R,k=>slabs(k,X,Y),{amp:.5,s:8,lo:.2,hi:.8,thr:.42,under:2,shade:'rgba(84,60,34,.3)',lip:'#7d6b59',top:'#e0d2ba',side:'#8f7c67'});
 lay(c,X,Y,F.W1,k=>r(k,0,0,C,C,'#8b7a5c'),{amp:.26,s:2,thr:.4,lo:.15,hi:.85,top:'#6a5a42',side:'#7a6a4e'});
 lay(c,X,Y,F.W1,'water',{amp:.26,s:2,thr:.52,lo:.25,hi:.9,top:'#5f8ba2',lip:'#d9ebee',side:'#77a3b6'});
 lay(c,X,Y,F.I,k=>r(k,0,0,C,C,'#a07a4c'),{amp:.05,s:3,thr:.34,lo:.1,hi:.9,top:'#c8a272',lip:'#7d5a34',side:'#8f6a40'});
 lay(c,X,Y,F.I,'rice',{amp:.05,s:3,thr:.6,lo:.3,hi:.95,side:'#8c6a30'});
 lay(c,X,Y,F.Y,k=>skyIn(k,X,Y),{amp:.1,s:9,lo:.1,hi:.9});
 c.setTransform(1,0,0,1,-X,-Y);tracks(c);const x0=Math.max(0,(X>>5)-1),x1=Math.min(F.W-1,((X+C)>>5)+1),y0=Math.max(0,(Y>>5)-1),y1=Math.min(F.H-1,((Y+C)>>5)+1),each=f=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)f(x,y,L(x,y))};
 each((x,y)=>scatter(c,x,y));
 each((x,y,l)=>{if(l==='y'&&L(x,y+1)!=='y')for(let i=0;i<TS;i+=2){const k=h3(x*TS+i,y,98);blade(c,x*TS+i,y*TS+TS+3,4+Math.floor(k*7),k>.5?'#5f9142':'#7fae58',(k-.5)*3)}});
 each((x,y,l)=>{if(l==='k')rail(c,x,y);else if(l==='p')platform(c,x,y);else if(l==='t')steps(c,x,y);else if(l==='i')paddy(c,x,y);else if(l==='o')stone(c,x,y)});
 each((x,y,l)=>{if(l==='p'&&L(x,y+1)==='k')platformFace(c,x,y);if(l==='b')bridge(c,x,y)});
 each((x,y,l)=>{if(l==='c')bank(c,x,y);else if(l==='l')wall(c,x,y);else if(l==='x')bush(c,x,y)});c.setTransform(1,0,0,1,0,0);
 const k=document.createElement('canvas');k.width=k.height=SQ;k.getContext('2d').drawImage(W0,-PAD,-PAD);return k}

/* ---- what moves: the stream runs south, in short pale lines; the rice bends when the wind goes over it ---- */
function moving(c,t){const cx=View.cam[0],cy=View.cam[1],x0=Math.max(0,Math.floor(cx/T)),y0=Math.max(0,Math.floor(cy/T)),x1=Math.min(F.W-1,Math.floor((cx+View.UW)/T)),y1=Math.min(F.H-1,Math.floor((cy+View.UH)/T)),still=View.still&&View.still(),s=still?1.4:t,nt=isDark();
 View.world(c);for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const l=L(x,y);
  if(l==='w'){for(let i=0;i<2;i++){const k=h3(x*2+i,y,95),k2=h3(y,x*2+i,96),ph=(s*(.35+k*.2)+k2*3)%1.7;if(ph>1)continue;const a=Math.sin(ph*3.1416),X=x*T+Math.round((2+k*9)*2)/2,Y=y*T+Math.round((ph*14)*2)/2;c.fillStyle=(nt?'rgba(255,226,170,':'rgba(240,250,252,')+(a*.75).toFixed(2)+')';c.fillRect(X,Y,k2>.5?1.5:3,.5);c.fillRect(X+1,Y+.5,2,.5)}}
  else if(l==='i'&&!nt){const g=Math.sin(x*.42+y*.2-s*1.15);if(g>.72){c.fillStyle='rgba(255,240,186,'+((g-.72)*.62).toFixed(2)+')';c.fillRect(x*T,y*T,T,T)}}}}
const ground0=Town.drawGround;
Town.drawGround=function(c,t){if(!HERE())return ground0.apply(this,arguments);const key=TEX.concat('sky').map(n=>tex(n)?1:0).join('')+(View.img('assets/world/july-tex-rocks.png')?1:0);
 if(forTile!==Town.tile||ready!==key){forTile=Town.tile;ready=key;F=fields();CH={}}
 const cx=Math.round(View.cam[0]*2),cy=Math.round(View.cam[1]*2),i0=Math.max(0,Math.floor(cx/SQ)),j0=Math.max(0,Math.floor(cy/SQ)),i1=Math.min(Math.ceil(F.W*TS/SQ)-1,Math.floor((cx+View.UW*2)/SQ)),j1=Math.min(Math.ceil(F.H*TS/SQ)-1,Math.floor((cy+View.UH*2)/SQ));
 View.screen(c);let made=0;const get=(i,j)=>CH[i+','+j]||(made++,CH[i+','+j]=paintSq(i,j));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)c.drawImage(get(i,j),i*SQ-cx,j*SQ-cy);
 if(!made)ring:for(let j=j0-1;j<=j1+1;j++)for(let i=i0-1;i<=i1+1;i++)if(i>=0&&j>=0&&i*SQ<F.W*TS&&j*SQ<F.H*TS&&!CH[i+','+j]){get(i,j);break ring}   // the next square, before she walks into it
 moving(c,t||0)};
KH.repaint=()=>{forTile=null};   // after a change of letters

/* ================= the buildings ================= */
const A=/*SIZES*/{
"clinic":{"w":224,"h":158,"v":[{"w":224,"h":158,"door":[92,90,40,62],"pools":[[112,8,80],[51,4,44],[177,4,44]],"wall":216}]},
"family":{"w":192,"h":152,"v":[{"w":192,"h":152,"door":[72,74,48,65],"pools":[[96,10,104,"255,196,116"],[39,2,36],[155,2,36]],"wall":185}]},
"halt":{"w":128,"h":104,"v":[{"w":128,"h":104,"door":[28,46,36,54],"pools":[[46,4,60],[99,2,40]],"wall":120}]},
"house":{"w":160,"h":142,"v":[{"w":160,"h":138,"door":[66,79,30,58],"pools":[[81,6,56],[32,2,40]],"wall":152},{"w":160,"h":140,"door":[98,79,30,58],"pools":[[113,6,56],[50,2,40]],"wall":152},{"w":160,"h":136,"door":[66,79,30,58],"pools":[[81,6,56],[128,2,40]],"wall":152},{"w":160,"h":142,"door":[34,79,30,58],"pools":[[49,6,56],[108,2,40]],"wall":152}]},
"inn":{"w":192,"h":206,"v":[{"w":192,"h":206,"door":[73,144,46,56],"pools":[[96,6,80],[40,2,40],[158,2,40],[42,-96,50],[146,-96,40]],"wall":183}]},
"noodles":{"w":192,"h":152,"v":[{"w":192,"h":152,"door":[100,87,28,60],"pools":[[112,6,96],[34,4,50,"255,170,90"],[152,4,40,"190,220,240"]],"wall":185,"steam":[[26,88],[47,90]]}]},
"school":{"w":320,"h":214,"v":[{"w":320,"h":214,"door":[138,138,44,70],"pools":[[160,8,90],[99,4,44],[221,4,44]],"wall":310}]},
"shed":{"w":128,"h":122,"v":[{"w":128,"h":122,"door":[56,62,30,56],"pools":[[64,4,60]],"wall":121},{"w":128,"h":122,"door":[62,66,28,52],"pools":[[76,4,44]],"wall":118}]},
"shop":{"w":160,"h":146,"v":[{"w":160,"h":146,"door":[92,79,34,62],"pools":[[108,6,60],[46,4,56]],"wall":152},{"w":160,"h":146,"door":[92,79,34,62],"pools":[[108,6,60],[46,4,56]],"wall":152},{"w":160,"h":146,"door":[92,79,34,62],"pools":[[108,6,60],[46,4,56]],"wall":152},{"w":160,"h":146,"door":[92,79,34,62],"pools":[[108,6,60],[46,4,56]],"wall":152},{"w":160,"h":146,"door":[90,83,32,58],"pools":[[106,6,60],[46,4,56]],"wall":152}]},
"stall":{"w":128,"h":112,"v":[{"w":128,"h":112,"door":[50,30,28,60],"pools":[[64,4,54]],"wall":117,"seller":78},{"w":96,"h":98,"door":[34,44,28,60],"pools":[[48,4,54]],"wall":85,"seller":78},{"w":96,"h":98,"door":[34,44,28,60],"pools":[[48,4,54]],"wall":85,"seller":78},{"w":96,"h":98,"door":[34,44,28,60],"pools":[[48,4,54]],"wall":85,"seller":78},{"w":96,"h":98,"door":[34,44,28,60],"pools":[[48,4,54]],"wall":85,"seller":78},{"w":96,"h":98,"door":[34,44,28,60],"pools":[[48,4,54]],"wall":85,"seller":78},{"w":96,"h":98,"door":[34,44,28,60],"pools":[[48,4,54]],"wall":85,"seller":78}]},
"tiled":{"w":160,"h":178,"v":[{"w":160,"h":178,"door":[90,117,30,56],"pools":[[105,6,56],[53,2,44]],"wall":152},{"w":160,"h":178,"door":[38,117,30,56],"pools":[[53,6,56],[109,2,44]],"wall":152}]}}/*END*/;
const file=k=>'assets/world/kh-bld-'+k+'.png';
const kindOf=b=>b&&(b.kh||(b.kind&&b.kind.slice(0,3)==='kh-'?b.kind.slice(3):''))||'';
const row=(k,b)=>{const n=A[k].v.length;return(((b.v|0)%n)+n)%n};
KH.art={sizes:A,row,kindOf};
const SIGN={noodles:1,clinic:1,shop:1};   // only a shop hangs out a CLOSED sign

/* the lights come on over a second and a half at dusk */
let lum=0,lastT=0;
function level(t){const to=isDark()?1:0;if(t!==lastT){const d=Math.min(.1,Math.max(0,t-lastT));lastT=t;lum+=Math.sign(to-lum)*Math.min(Math.abs(to-lum),d/1.5)}return lum}
KH.lum=()=>lum;
function steam(c,x,y,t,s){for(let i=0;i<5;i++){const p=((t*.3+i*.2+s)%1),w=3+Math.round(p*8);c.globalAlpha=.5*(1-p)*Math.min(1,p*6);r(c,Math.round(x+Math.sin(p*5+i*2)*5-w/2),Math.round(y-p*36),w,Math.max(2,w-2),'#fbf6ec')}c.globalAlpha=1}
function closed(c,x,y){r(c,x-17,y,34,14,K);r(c,x-16,y+1,32,12,'#8a5a3a');r(c,x-15,y+2,30,10,'#f8ecd0');View.pixText(c,'CLOSED',x,y+7,1,'#9a3a2e')}


function draw(k,c,b,glow,t){const S=A[k],im=View.img(file(k));if(b.when&&!b.when())return;
 if(!im){if(View.imgBad&&View.imgBad(file(k)))stall0?stall0(c,b,glow,t):0;return}
 const n=row(k,b),m=S.v[n],w=S.w,h=S.h,ox=(b.ox||0)+Math.round((b.w*TS-m.w)/2),on=b.dark?0:level(t);
 c.drawImage(im,0,n*h,w,h,ox,-h,w,h);
 if(on>0){c.globalAlpha=on;c.drawImage(im,w,n*h,w,h,ox,-h,w,h);c.globalAlpha=1}
 if(m.steam&&b.steam!==0)m.steam.forEach((q,i)=>steam(c,ox+q[0],-h+q[1],t,i*.37));
 const d=m.door;if(d){const dx=ox+d[0],dy=-h+d[1];if(glow&&k!=='stall'){r(c,dx-3,dy-3,d[2]+6,3,'#f1d413');r(c,dx-3,dy,3,d[3],'#f1d413');r(c,dx+d[2],dy,3,d[3],'#f1d413')}
  if(b.closedSign!==0&&SIGN[k]&&b.id&&b.open!==undefined&&!(Town.isOpen?Town.isOpen(b):b.open)&&b.id!=='home')closed(c,dx+(d[2]>>1),dy+Math.round(d[3]*.4))}
 // the evening's light map is kept until a light changes: tell it that this building's picture has arrived
 if(Light&&Light.building&&!b._khLit){b._khLit=1;Light.setWindows('kh-'+b.id,[]);Light.building('kh-'+b.id,{naturalWidth:w,naturalHeight:h},b.x*T,(b.y+b.h)*T-h/2)}}
const stall0=Town.drawers.stall;
Object.keys(A).forEach(k=>{if(k!=='stall')Town.drawers['kh-'+k]=(c,b,glow,t)=>draw(k,c,b,glow,t)});
Town.drawers.stall=function(c,b,glow,t){if(b&&b.kh)return draw(b.kh,c,b,glow,t);return stall0&&stall0.apply(this,arguments)};

/* every building here is one of these, so they are queued here, each with its own outline as its shadow (town.js would lay a
   straight strip along the edge of its tiles) */
const queue0=Town.queue;
Town.queue=function(c,t,glowId){if(!HERE())return queue0.apply(this,arguments);const B=Town.B,all=B.slice(),cx=View.cam[0]/T,cy=View.cam[1]/T;B.length=0;try{queue0.apply(this,arguments)}finally{all.forEach(b=>B.push(b))}
 all.forEach(b=>{if(b.when&&!b.when())return;if(b.x+b.w<cx-3||b.x>cx+View.UW/T+2||b.y+b.h<cy-1||b.y+b.h>cy+View.UH/T+8)return;const dr=Town.drawers[b.kind],k=kindOf(b),S=A[k],im=S&&View.img(file(k));
  View.queue((b.y+b.h)*T,cc=>{View.at(cc,b.x*T,(b.y+b.h)*T);dr(cc,b,glowId===b.id,t)},im&&window.Shadow?cc=>{const n=row(k,b),m=S.v[n];View.at(cc,b.x*T,(b.y+b.h)*T);Shadow.cast(cc,im,0,n*S.h+S.h-m.h,m.w,m.h,(b.ox||0)+Math.round((b.w*TS-m.w)/2),0,.22)}:null)})};

/* January's own paintings go by the building's id (home, clinic, market ...): never on one of these */
const paint=Town.art;Town.art=b=>kindOf(b)?null:paint(b);

/* what the buildings add to the evening: their own glass at full strength, a halo round it, and pools on the ground */
const before=Town.lights;
Town.lights=function(c,t,dark){before(c,t,dark);if(!HERE()||!dark||!View._lm||!isDark())return;
 (Town.B||[]).forEach(b=>{const k=kindOf(b);if(!k||!A[k]||b.dark||(b.when&&!b.when()))return;const im=View.img(file(k));if(!im)return;
  const S=A[k],n=row(k,b),m=S.v[n],w=S.w,h=S.h,ox=(b.ox||0)+Math.round((b.w*TS-m.w)/2);View.at(c,b.x*T,(b.y+b.h)*T);c.save();c.globalCompositeOperation='lighter';
  c.drawImage(im,2*w,n*h,w,h,ox,-h,w,h);c.restore();
  (m.pools||[]).forEach(q=>View.glow(c,ox+q[0],q[1],q[2],q[3]||'255,190,110',.75,Math.round(q[2]*.42)))})};

/* ================= the memory tint, and what flies ================= */
const under=[],above=[];
KH.sky=fn=>{under.push(fn)};KH.above=fn=>{above.push(fn)};
if(Light&&Light.apply){const apply0=Light.apply;
 Light.apply=function(c,sc,t){const me=HERE()&&sc==='out',go=l=>l.forEach(fn=>{try{fn(c,t||performance.now()/1000)}catch(e){}});if(me)go(under);
  if(me&&!isDark()){View.screen(c);c.save();c.globalCompositeOperation='multiply';r(c,0,0,View.W,View.H,'rgb(255,246,226)');c.restore();r(c,0,0,View.W,View.H,'rgba(247,233,206,.06)');View.world(c)}
  apply0.apply(this,arguments);if(me){go(above);View.world(c)}}}
})();
