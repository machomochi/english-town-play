/* August's look (Stillwater, plans/08-august/look.md): the ground, the lake, the light, the shadows, the mist and the things.
   Everything here works only while she is in Stillwater (HERE); any other place gets the game's own code back at once.
   1. The three lights: Places.stillwaterLight() says 'gold' (days 1 to 29, at every hour), 'night' (the end of day 29) or
      'morning' (day 30). For pictures: &light=night in the address, or SW.light = 'night'.
   2. The ground: painted once in squares of 256 px and kept. Under the land lie the lake and the reflections of what stands
      beside it; the long shadows are a second picture that never moves.
   3. The things: Props 'sw-<name>', pictures assets/world/sw-map-prop-<name>.png (tools/draft/stillwater/props.py), and the
      building fronts sw-map-<name>.png (map.py). places/stillwater.js says where everything stands.
   Plain script; needs core/town.js, props.js, view.js, light.js, shadow.js, life.js and places/places.js. */
(function(){
'use strict';
const View=window.View,Town=window.Town,Props=window.Props,Light=window.Light,Shadow=window.Shadow,Places=window.Places;if(!View||!Town||!Props||!Places)return;
const SW=window.SW=window.SW||{},T=16,TS=32,h3=window.Pix.hash;
const HERE=()=>Town.place==='stillwater',OUT=()=>HERE()&&!!window.ET&&ET.G.scene==='out';
const r=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
const img=SW.img=n=>View.img('assets/world/'+(n==='prop-ferry'?n:'sw-map-'+n)+'.png');
const save=()=>(window.ET&&ET.S&&ET.S())||{};

/* ================= the three lights ================= */
const asked=(/[?&]light=(gold|night|morning)\b/.exec(String(location.search||''))||[])[1];
const light=Places.stillwaterLight=function(){if(SW.light||asked)return SW.light||asked;const s=save(),d=+s.day||1;return d>=30?'morning':d===29&&(s.phase==='nap'||s.phase==='asleep')?'night':'gold'};
const TINT={gold:[255,216,150],night:[84,96,168],morning:[255,226,222]};
if(Light){
 const phase0=Light.phase,rain0=Light.rain,apply0=Light.apply,bld0=Light.building,win0=Light.windows;
 // no hour, no rain and no dusk here. In her room the night is still the night while she sleeps
 Light.phase=function(){if(!HERE())return phase0.apply(this,arguments);const s=save();if(!OUT()&&(s.phase==='asleep'||(window.Alive||{}).night))return'night';return light()==='night'?(OUT()?'night':'evening'):light()==='morning'?'morning':'day'};
 Light.rain=function(){return HERE()?false:rain0.apply(this,arguments)};
 Light.building=function(){if(!HERE())return bld0.apply(this,arguments)};      // January's home and cafe have windows and smoke under the same ids
 Light.windows=function(){if(!HERE())return win0.apply(this,arguments)};
 Light.apply=function(c,sc,t){if(!HERE()||sc!=='out')return apply0.apply(this,arguments);const L=light();
  View.screen(c);c.save();c.globalCompositeOperation='multiply';
  if(L==='night'){const m=nightMap();c.drawImage(m,-View.cam[0]*2,-View.cam[1]*2)}else r(c,0,0,View.W,View.H,'rgb('+TINT[L]+')');
  c.restore();shine(c,L);View.world(c)};
}
/* what gives light: [x, y in map pixels, kind]. Lamps are in the order they come on: from the tower down to the dock */
let lamps=[],glass=[];
function lightsList(){const pl=Places.current()||{};lamps=[];glass=[];(pl.things||[]).forEach(o=>{const d=Props.defs[o.p];if(!d||!d.lamp)return;const w=(d.fw||1)*TS;d.lamp.forEach(q=>lamps.push([o.x*TS+w/2+q[0],(o.y+(d.fh||1))*TS+q[1],q[2],(o.y+(d.fh||1))*TS]))});
 lamps.sort((a,b)=>Math.hypot(a[0]-1296,a[1]-352)-Math.hypot(b[0]-1296,b[1]-352));
 (pl.B||[]).forEach(b=>{const f=SW.fronts&&SW.fronts[b.pic];if(!f||!f.glass)return;const L=(b.dx+.5)*TS-f.door,Y=(b.y+b.h)*TS-f.h;if(f.face)lamps.unshift([L+f.face[0],Y+f.face[1],54,(b.y+b.h)*TS]);f.glass.forEach(g=>glass.push([L+g[0],Y+g[1],g[2],g[3],(b.y+b.h)*TS]))})}
SW.lampsLit=1;   // 0 to 1: how many lamps are on tonight (the last evening turns them on one by one)
let NM=null,nKey='';
function nightMap(){const k=SW.lampsLit+'|'+Town.OW+'|'+lamps.length;if(NM&&nKey===k)return NM;lightsList();nKey=SW.lampsLit+'|'+Town.OW+'|'+lamps.length;
 if(!NM){NM=document.createElement('canvas');NM.width=Town.OW*TS;NM.height=Town.OH*TS}const c=NM.getContext('2d');c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';r(c,0,0,NM.width,NM.height,'rgb('+TINT.night+')');View._lm=1;
 try{glass.forEach(g=>{View.glow(c,g[0]+g[2]/2,g[4]+6,Math.max(34,g[2]*1.1),'255,170,80',.2,24);c.save();c.globalCompositeOperation='lighter';r(c,g[0],g[1],g[2],g[3],'rgba(255,196,110,.9)');c.restore()});
  lamps.slice(0,Math.ceil(lamps.length*SW.lampsLit)).forEach(q=>{View.glow(c,q[0],q[3]-2,q[2]*2.5,'255,178,92',.24,q[2]*1.2);View.glow(c,q[0],q[1],q[2]*.8,'255,196,120',.24)})}finally{View._lm=0}return NM}
// what shines by itself, after the tint: softly lit windows and lamp heads in the gold, full ones at night; stars in the lake
function shine(c,L){if(!lamps.length)lightsList();const cx=View.cam[0]*2,cy=View.cam[1]*2,on=(x,y)=>x>cx-90&&y>cy-90&&x<cx+View.W+90&&y<cy+View.H+90;c.save();c.setTransform(1,0,0,1,-Math.round(cx),-Math.round(cy));
 if(L!=='morning'){c.globalCompositeOperation='lighter';const a=L==='night'?.34:.13;glass.forEach(g=>{if(!on(g[0],g[1]))return;r(c,g[0],g[1],g[2],g[3],'rgba(255,196,96,'+a+')');r(c,g[0]+2,g[1]+Math.round(g[3]*.5),g[2]-4,Math.round(g[3]*.5)-2,'rgba(255,214,130,'+a*.6+')')});
  lamps.slice(0,Math.ceil(lamps.length*(L==='night'?SW.lampsLit:1))).forEach(q=>{if(on(q[0],q[1]))View.glow(c,q[0],q[1],L==='night'?26:15,'255,214,130',L==='night'?.5:.34)})}
 c.globalCompositeOperation='source-over';
 if(L==='night'){lamps.slice(0,Math.ceil(lamps.length*SW.lampsLit)).forEach(q=>{if(!on(q[0],q[3]))return;for(let j=0;j<26;j++){const y=q[3]+8+j*5;if(L_(q[0]/TS|0,y/TS|0)!=='W')continue;const w=10-j*.22+(j%3)*3|0;r(c,Math.round(q[0]-w/2+(j%2?2:-2)),y,w,2,'rgba(255,200,104,'+(.6-j*.02).toFixed(2)+')')}});const x0=Math.max(0,cx/TS|0),y0=Math.max(0,cy/TS|0);for(let y=y0;y<y0+13;y++)for(let x=x0;x<x0+View.W/TS+2;x++){if(Town.tile(x,y)!=='W')continue;const k=h3(x,y,71);if(k>.62)continue;const X=x*TS+(k*4177%26|0)+3,Y=y*TS+(k*9311%26|0)+3;r(c,X,Y,2,2,'#fae488');if(k<.07){r(c,X-2,Y,6,2,'#fae488');r(c,X,Y-2,2,6,'#fae488')}else if(k>.4)r(c,X+11,Y-9,1,1,'#fff0c8')}}
 c.restore()}
/* no wind on days 1 to 29: trees stand, nothing drifts, no birds */
const Life=window.Life;if(Life){['slot','queue','air'].forEach(k=>{const f=Life[k];if(f)Life[k]=function(){return HERE()&&(k==='air'||light()!=='morning')?false:f.apply(this,arguments)}})}

/* ================= shadows =================
   Low sun from the left: as long as the thing is tall, thick as the thing is deep, and one flat tone however many cross.
   On day 30 they fall to the left, half as long. At night only a small oval at the feet. */
const DARK='rgb(52,34,66)',dirOf=L=>L==='morning'?-1:1,lenOf=L=>L==='morning'?.5:1,RISE=.14,shp=new Map();
function shape(im,key,sx,sy,sw,sh,deep,L,foot){const k=key+'|'+sx+'|'+sy+'|'+L;let q=shp.get(k);if(q)return q;const len=lenOf(L),lean=Math.ceil(sh*len),up=Math.ceil(sh*RISE*len),cv=document.createElement('canvas');cv.width=sw+lean+2;cv.height=up+deep+2;
 const c=cv.getContext('2d');c.imageSmoothingEnabled=false;const m=dirOf(L);for(let y=0;y<sh;y+=2){const u=(sh-y)*len,v=foot?(1-y/sh-foot)/(1-foot):0,n=!foot?deep:v<0?5:Math.max(5,Math.round(deep*Math.sqrt(Math.max(0,1-Math.pow(v*2-1,2)))));c.drawImage(im,sx,sy+y,sw,2,m>0?Math.round(u):lean-Math.round(u),cv.height-1-Math.round((deep+n)/2)-Math.round(u*RISE),sw,n)}
 c.globalCompositeOperation='source-in';r(c,0,0,cv.width,cv.height,DARK);q={cv,x:m>0?0:-lean,y:-cv.height+1};shp.set(k,q);return q}
if(Shadow){const cast0=Shadow.cast,actor0=Shadow.actor;
 Shadow.cast=function(){return OUT()?false:cast0.apply(this,arguments)};
 Shadow.actor=function(c,who,ux,uy,o){if(!OUT())return actor0.apply(this,arguments);const A=window.Actors,L=light();if(!A)return;o=o||{};const w=A.WHO[who]||{};View.at(c,ux,uy);if(View.actorScale>1)c.scale(View.actorScale,View.actorScale);
  View.oval(c,0,-1,w.small?10:12,w.small?3:4,.34);if(L==='night')return;const f=A.frame(who,o),im=View.img('assets/characters/char-'+who+'-'+f.kind+'.png');if(!im)return;const n=im.naturalWidth/48|0,H=w.fh||64,q=shape(im,im.src,(f.i%n)*48,Math.floor(f.i/n)*H,48,H,5,L);
  c.save();c.globalAlpha=.32;c.drawImage(q.cv,-24+q.x,q.y+1);c.restore()}}

/* ================= the ground =================
   Letters she can walk on: g grass, d dirt path, u path between the tea rows, k lake-stone lane, c Clock Square, t stone steps,
   q jetty planks, b platform. These block her: W the lake, h a tea row, x the railway. */
const WALK='gdukctqb',BLOCK='Whx',NEAR={'.':'k',a:'k',r:'c',p:'k',s:'d',w:'W','=':'k'};
SW.letters={walk:WALK,block:BLOCK};
const L_=(x,y)=>{const t=Town.tile(x,y);return NEAR[t]||t};
const SQ=256,PAD=12,C=SQ+2*PAD,Q=4;let F=null,CH=null,key='',tick=0,LIT='',statics=[];
const TEX=['lake','grass','stone','square','dirt','bed'],tex=n=>img('tex-'+n);
const NZ=(()=>{const o=new Float32Array(16384);[[32,.6],[8,.3],[4,.12]].forEach(([s,a],z)=>{const n=128/s;for(let y=0;y<128;y++)for(let x=0;x<128;x++){const i=x/s|0,j=y/s|0;let u=x/s-i,v=y/s-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const g=(p,q)=>h3(p%n+3,q%n+5,z+7);o[y*128+x]+=a*((g(i,j)*(1-u)+g(i+1,j)*u)*(1-v)+(g(i,j+1)*(1-u)+g(i+1,j+1)*u)*v-.5)}});return o})();
const nz=(x,y)=>NZ[((y&127)<<7)|(x&127)];
function fields(){const W=Town.OW,H=Town.OH,w=W*Q,h=H*Q,nat=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){let t=L_(x,y);if(t==='q'){t='W'}nat.push(t)}
 const soft=(on,rad)=>{let a=new Float32Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)a[y*w+x]=on.indexOf(nat[(y/Q|0)*W+(x/Q|0)])>=0?1:0;for(let k=0;k<2;k++){const b=new Float32Array(w*h),n=2*rad+1;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){let s=0;for(let i=-rad;i<=rad;i++)s+=a[y*w+Math.min(w-1,Math.max(0,x+i))];b[y*w+x]=s/n}for(let y=0;y<h;y++)for(let x=0;x<w;x++){let s=0;for(let i=-rad;i<=rad;i++)s+=b[Math.min(h-1,Math.max(0,y+i))*w+x];a[y*w+x]=s/n}}return a};
 return{w,h,land:soft('gdukctbhx',3),dirt:soft('du',2),stone:soft('kct',1)}}
const smp=(A,X,Y)=>{const w=F.w,h=F.h;let u=X/8-.5,v=Y/8-.5;u=u<0?0:u>w-1.001?w-1.001:u;v=v<0?0:v>h-1.001?h-1.001:v;const i=u|0,j=v|0,p=j*w+i;u-=i;v-=j;return(A[p]*(1-u)+A[p+1]*u)*(1-v)+(A[p+w]*(1-u)+A[p+w+1]*u)*v};
const cv=(w,h)=>{const k=document.createElement('canvas');k.width=w||C;k.height=h||w||C;return k};
function fill(c,X,Y,n,x,y,w,h){const im=tex(n);x=x==null?0:x;y=y==null?0:y;w=w||C;h=h||C;if(!im){r(c,x,y,w,h,{lake:'#d3d1b8',grass:'#878243',stone:'#c1a186',square:'#d6c0a4',dirt:'#b89a72',bed:'#7a6c62'}[n]);return}const W=im.naturalWidth;c.save();c.beginPath();c.rect(x,y,w,h);c.clip();for(let j=y-((((Y+y)%W)+W)%W);j<y+h;j+=W)for(let i=x-((((X+x)%W)+W)%W);i<x+w;i+=W)c.drawImage(im,i,j);c.restore()}
let T0=null,M0=null;
/* lays one ground over the square through its soft edge; lip and under: the edge line and the shade below it */
function lay(c,X,Y,A,n,o){let lo=1,hi=0;for(let y=-1;y<=C/8+1;y++)for(let x=-1;x<=C/8+1;x++){const v=A[Math.min(F.h-1,Math.max(0,(Y>>3)+y))*F.w+Math.min(F.w-1,Math.max(0,(X>>3)+x))];if(v<lo)lo=v;if(v>hi)hi=v}
 if(hi<o.thr-.2)return;if(lo>o.thr+.3){typeof n==='string'?fill(c,X,Y,n):r(c,0,0,C,C,n[0]);return}
 T0=T0||cv();M0=M0||cv();const t=T0.getContext('2d'),m=M0.getContext('2d'),D=m.createImageData(C,C),d=D.data,E=new Uint8Array(C*C);
 for(let y=0;y<C;y++)for(let x=0;x<C;x++){const s=smp(A,X+x,Y+y);if(s>.02&&s+nz(X+x+o.s*37,Y+y+o.s*61)*o.amp*(s>.97?0:1)>o.thr){d[(y*C+x)*4+3]=255;E[y*C+x]=1}}
 m.putImageData(D,0,0);t.globalCompositeOperation='source-over';t.clearRect(0,0,C,C);typeof n==='string'?fill(t,X,Y,n):r(t,0,0,C,C,n[0]);t.globalCompositeOperation='destination-in';t.drawImage(M0,0,0);t.globalCompositeOperation='source-over';
 if(o.under){c.fillStyle=o.shade;for(let x=0;x<C;x++)for(let y=1;y<C;y++)if(!E[y*C+x]&&E[(y-1)*C+x])c.fillRect(x,y,1,o.under)}
 c.drawImage(T0,0,0);if(o.lip)for(let x=1;x<C-1;x++)for(let y=1;y<C-1;y++){if(!E[y*C+x])continue;if(!E[(y+1)*C+x]){c.fillStyle=o.lip;c.fillRect(x,y,1,1);if(o.lip2){c.fillStyle=o.lip2;c.fillRect(x,y-1,1,1)}}else if(!E[(y-1)*C+x]){c.fillStyle=o.top;c.fillRect(x,y,1,1)}else if(!E[y*C+x-1]||!E[y*C+x+1]){c.fillStyle=o.side||o.lip;c.fillRect(x,y,1,1)}}}

/* ---- jetties: planks laid across, on round posts that stand in the glass ---- */
const PL=['#a07850','#ac845a','#96704a','#b48c62','#a27a54'],isQ=(x,y)=>L_(x,y)==='q',isW=(x,y)=>L_(x,y)==='W';
function across(x,y){let a=x,b=x,p=y,q=y;while(isQ(a-1,y))a--;while(isQ(b+1,y))b++;while(isQ(x,p-1))p--;while(isQ(x,q+1))q++;return b-a>q-p}
function planks(c,x,y){const X=x*TS,Y=y*TS,up=across(x,y);for(let i=0;i<4;i++){const row=(up?x:y)*4+i,k=h3(row,(up?y:x)>>2,32),p=(u,v,w,h,col)=>up?r(c,X+i*8+v,Y+u,h,w,col):r(c,X+u,Y+i*8+v,w,h,col);p(0,0,TS,8,PL[k*5|0]);p(0,0,TS,1,'#c8a276');p(0,7,TS,1,'#5a3c30');p(0,6,TS,1,'#855f42');
  const g=h3(row,x*3+y,33);if(g>.4)p((g*20)|0,3,5+(g*13|0),1,g>.7?'#bd966a':'#8a6446');if((up?y:x)%3===row%3){p(14,0,1,8,'#5a3c30');p(12,2,1,1,'#3f2c28');p(17,5,1,1,'#3f2c28')}}}
function plankEdge(c,x,y){const X=x*TS,Y=y*TS;if(isW(x,y+1)){r(c,X,Y+TS-1,TS,1,'#3a2622');r(c,X,Y+TS,TS,7,'#7c5442');r(c,X,Y+TS,TS,1,'#a07456');r(c,X,Y+TS+6,TS,1,'#3a2622');r(c,X,Y+TS+7,TS,9,'rgba(70,84,74,.42)');r(c,X,Y+TS+16,TS,10,'rgba(110,124,106,.26)');
  if(x%2===0||!isQ(x+1,y)){const u=X+(isQ(x+1,y)?6:22);r(c,u-1,Y+TS+4,9,18,'#3a2622');r(c,u,Y+TS+4,7,17,'#7c5442');r(c,u,Y+TS+4,2,17,'#a07456');r(c,u+5,Y+TS+4,2,17,'#5a3c30');r(c,u-3,Y+TS+22,13,1,'#e9e6d2');for(let j=0;j<16;j+=2)r(c,u,Y+TS+24+j,7,1,'rgba(90,72,58,'+(.5-j*.026).toFixed(2)+')')}}
 if(!isQ(x,y-1)&&isW(x,y-1)){r(c,X,Y-1,TS,1,'#3a2622');r(c,X,Y,TS,2,'#c8a276')}
 [[-1,X-1,X],[1,X+TS,X+TS-2]].forEach(q=>{if(!isW(x+q[0],y))return;r(c,q[1],Y,1,TS,'#3a2622');r(c,q[2],Y,2,TS,q[0]<0?'#c8a276':'#6b4836');if(q[0]>0)r(c,X+TS+1,Y+4,5,TS,'rgba(70,84,74,.3)');
  if(y%3===0){const u=q[0]<0?X-8:X+TS;r(c,u,Y-8,8,26,'#3a2622');r(c,u+1,Y-7,6,24,'#7c5442');r(c,u+1,Y-7,2,24,'#a07456');r(c,u+1,Y-7,6,3,'#c89c74');r(c,u-2,Y+18,12,1,'#e9e6d2');for(let j=0;j<14;j+=2)r(c,u+1,Y+20+j,6,1,'rgba(90,72,58,'+(.45-j*.028).toFixed(2)+')')}})}
/* ---- steps, tea rows, the railway, the edges of the promenade ---- */
function steps(c,x,y){const X=x*TS,Y=y*TS,no=(a)=>L_(a,y)!=='t',k=h3(x,y,61),k2=h3(y,x,62);   // one broad step to a tile: a worn tread and a dark front
 r(c,X,Y,TS,TS,['#c9ab90','#c1a186','#bfa28a','#cfb498'][k*4|0]);r(c,X,Y,TS,1,'#ecdcc2');r(c,X,Y+1,TS,1,'#dcc4a6');for(let i=0;i<4;i++)r(c,X+(h3(i,x+y*7,63)*26|0),Y+4+(h3(i,y+x*5,64)*14|0),3+(k2*4|0),1,i&1?'#dcc4a6':'#a58c76');if(k2<.55)r(c,X+4+(k*22|0),Y+1,1,20,'#a08a74');
 r(c,X,Y+20,TS,2,'#e0ceb4');r(c,X,Y+22,TS,10,'#8a7460');r(c,X,Y+22,TS,1,'#a58c76');for(let i=0;i<2;i++)r(c,X+((i*16+(y&1)*8+k*6)|0),Y+23,1,8,'#6a5a50');r(c,X,Y+29,TS,3,'#75624f');r(c,X,Y+31,TS,1,'#4c4448');if(k<.35){r(c,X+(k*60|0),Y+27,7,4,'#6f7a44');r(c,X+(k*60|0)+2,Y+25,4,2,'#a9a457')}
 [[no(x-1),X],[no(x+1),X+TS-6]].forEach(q=>{if(!q[0])return;r(c,q[1]-1,Y,8,TS,'#5f5046');r(c,q[1],Y,6,TS,'#b89a80');r(c,q[1],Y,2,TS,'#e0ceb4');r(c,q[1],Y+15,6,1,'#7a6858')})}
function teaRow(c,x,y){const im=img('prop-teabush'),X=x*TS,Y=y*TS;fill(c,c._X,c._Y,'dirt',0,0,1,1);if(im)c.drawImage(im,(x&1)*32,0,32,30,X,Y+4,32,30);r(c,X,Y+34,TS,3,'rgba(60,40,40,.28)')}
function rail(c,x,y){const X=x*TS,Y=y*TS,up=L_(x,y-1)!=='x';for(let i=0;i<2;i++){const u=X+3+i*16;r(c,u,up?Y+12:Y,10,up?20:18,'#3a2622');r(c,u+1,up?Y+13:Y,8,up?19:17,'#7c5442');r(c,u+1,up?Y+13:Y,2,up?19:17,'#a07456')}
 const ry=up?Y+18:Y+6;r(c,X,ry,TS,7,'#3a333c');r(c,X,ry+1,TS,2,'#d8d2c4');r(c,X,ry+3,TS,2,'#8c838a')}
function platform(c,x,y){const X=x*TS,Y=y*TS;if(L_(x,y+1)==='x'||L_(x,y+1)==='g'){r(c,X,Y+TS-10,TS,3,'#f7e9ce');r(c,X,Y+TS-5,TS,5,'#8a7460');r(c,X,Y+TS-5,TS,1,'#ecdcc2');r(c,X,Y+TS-1,TS,1,'#5f5046')}if(L_(x,y-1)==='x'){r(c,X,Y,TS,1,'#5f5046');r(c,X,Y+1,TS,2,'#ecdcc2');r(c,X,Y+7,TS,3,'#f7e9ce')}}
function quay(c,x,y){const X=x*TS,Y=y*TS,n=isW(x,y+1);if(n){r(c,X,Y+TS-9,TS,9,'#c9ab90');r(c,X,Y+TS-9,TS,1,'#a58c76');r(c,X,Y+TS-8,TS,2,'#ecdcc2');r(c,X+((x*13)%24),Y+TS-7,1,7,'#a58c76');r(c,X,Y+TS,TS,17,'#8a7460');for(let i=0;i<2;i++){r(c,X+1+i*16,Y+TS+1,14,7,i?'#a08a74':'#968370');r(c,X+1+i*16,Y+TS+1,14,1,'#c1a186');r(c,X-7+i*16+(i?0:8),Y+TS+9,i?14:7,7,'#8a7460')}r(c,X,Y+TS+8,TS,1,'#5f5046');r(c,X,Y+TS+16,TS,1,'#4c4448');
  r(c,X,Y+TS+17,TS,1,'#e9e6d2');r(c,X,Y+TS+18,TS,14,'rgba(84,94,82,.4)');r(c,X,Y+TS+32,TS,8,'rgba(110,124,106,.22)');if(h3(x,y,9)>.6){r(c,X+8,Y+TS+13,8,3,'#878243');r(c,X+10,Y+TS+11,4,2,'#a9a457')}}
 if(isW(x+1,y))r(c,X+TS-3,Y,3,TS,'#8a7460');if(isW(x-1,y))r(c,X,Y,3,TS,'#ecdcc2')}
/* Clock Square: the paving is a clock too, twelve brass marks round the sundial */
function clockFloor(c){const cx=1296,cy=448,ring=(R,w,col)=>{for(let a=0;a<720;a++){const q=a/360*Math.PI;r(c,Math.round(cx+Math.cos(q)*R)-(w>>1),Math.round(cy+Math.sin(q)*R*.92)-(w>>1),w,w,col)}};
 ring(88,7,'#8a7460');ring(88,5,'#a88c72');ring(89,1,'#c8ac8e');ring(58,3,'#a58c76');for(let i=0;i<12;i++){const a=i*Math.PI/6-Math.PI/2,x=Math.round(cx+Math.cos(a)*73),y=Math.round(cy+Math.sin(a)*67),b=i%3===0?6:4;r(c,x-b-1,y-b-1,b*2+2,b*2+2,'#6a4a2c');r(c,x-b,y-b,b*2,b*2,'#c99130');r(c,x-b,y-b,b*2-2,b*2-2,'#f6cf4e');r(c,x-b,y-b,b,2,'#fae488')}}
const TUFT=['#5c6a40','#6f7a44','#a9a457'];
function scatter(c,x,y){const l=L_(x,y),X=x*TS,Y=y*TS,a=h3(x,y,81),b=h3(y,x,82),px=X+4+(b*20|0),py=Y+6+(h3(x,y,83)*20|0);
 if(l==='g'&&smp(F.land,px,py)>.8&&smp(F.stone,px,py)<.2&&smp(F.dirt,px,py)<.2){if(a<.2){const w=a<.1?['#fffdf4','#f6cf4e']:['#fae488','#c99130'];for(let i=0;i<3+(b*3|0);i++){const u=px-6+(h3(i,x*7+y,89)*22|0),v=py-5+(h3(i,y*7+x,90)*18|0);r(c,u+1,v+2,1,3,'#465850');r(c,u,v,3,1,w[0]);r(c,u+1,v-1,1,3,w[0]);r(c,u+1,v,1,1,w[1])}}
  else if(a<.42)for(let i=0;i<7;i++){const h=5+(h3(i,x+y,91)*6|0);r(c,px+i*2-4,py-h+(i&1),1,h,TUFT[i%3]);r(c,px+i*2-4+(i>3?1:-1),py-h-1,1,2,TUFT[2])}else if(a>.96){r(c,px-1,py+7,13,2,'rgba(60,50,60,.3)');r(c,px+1,py-1,8,9,'#4c4448');r(c,px-1,py+1,12,6,'#4c4448');r(c,px+1,py,8,7,'#a58c76');r(c,px,py+2,10,4,'#a58c76');r(c,px+1,py,6,2,'#dcc4a6')}}
 if(l==='d'&&smp(F.land,px,py)<.93)for(let i=0;i<7;i++){const u=X+(h3(i,x*5+y,97)*28|0),v=Y+(h3(i,y*5+x,98)*28|0),k=h3(i,x+y,99);r(c,u,v+1,6,3,'#6a5a50');r(c,u+1,v,4,4,'#6a5a50');r(c,u+1,v,4,2,k>.5?'#dcc4a6':'#b2a9ac');r(c,u+1,v+2,4,1,'#968370')}
 if(l==='W'){const s=smp(F.land,px,py);if(s>.12&&s<.4&&a<.3){r(c,px,py,7,4,'#7a6c5e');r(c,px+1,py,4,1,'#c1a186');r(c,px-2,py+4,11,1,'#e9e6d2')}}}
/* what stands in the town and never moves: for its shadow and its reflection */
function list(){const pl=Places.current()||{},o=[];(pl.B||[]).forEach(b=>{const im=Town.art(b),f=SW.fronts[b.pic];if(im&&f)o.push({im,k:b.pic,x:(b.dx+.5)*TS-f.door,y:(b.y+b.h)*TS,w:im.naturalWidth,h:im.naturalHeight,deep:Math.round(Math.min(b.h*13,96)),wet:0})});
 (pl.things||[]).forEach(t=>{const d=Props.defs[t.p];if(!d||!d.sw)return;const im=img(d.sw);if(!im)return;const w=im.naturalWidth;o.push({im,k:d.sw,x:Math.round((t.x+(d.fw||1)/2)*TS-w/2)+(d.ox||0),y:(t.y+(d.fh||1))*TS+(t.dy||0),w,h:im.naturalHeight,deep:d.deep||6,foot:d.foot||0,none:d.noShade,wet:1})});return o}
function reflect(c,X,Y,q){if(q.y>Y+C||q.y+q.h<Y||q.x>X+C||q.x+q.w<X)return;const k=cv(q.w,q.h),x=k.getContext('2d');x.translate(0,q.h);x.scale(1,-1);x.drawImage(q.im,0,0);x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-atop';r(x,0,0,q.w,q.h,'rgba(142,164,147,.5)');x.globalCompositeOperation='destination-out';for(let y=3;y<q.h;y+=5+(y>>5))r(x,0,y,q.w,1,'#000');
 c.save();c.globalAlpha=.62;c.drawImage(k,q.x-X,q.y-X*0-Y-1);c.restore()}
function shoreNear(q){const x=(q.x+q.w/2)/TS|0,y=q.y/TS|0;for(let j=0;j<4;j++)if(isW(x,y+j))return true;return false}
let W0=null;
function paint(i,j){const X=i*SQ-PAD,Y=j*SQ-PAD;W0=W0||cv();const c=W0.getContext('2d');c._X=X;c._Y=Y;c.setTransform(1,0,0,1,0,0);fill(c,X,Y,'lake');
 lay(c,X,Y,F.land,['#bcc6ac'],{thr:.2,amp:.16,s:1});statics.forEach(q=>{if(q.near==null)q.near=shoreNear(q);if(q.near)reflect(c,X,Y,q)});
 lay(c,X,Y,F.land,['#a88c72'],{thr:.42,amp:.2,s:2,lip:'#5f5046',lip2:'#7a6858',top:'#dcc4a6',under:3,shade:'rgba(84,94,82,.4)'});
 lay(c,X,Y,F.land,'grass',{thr:.53,amp:.2,s:3,lip:'#4f5a34',lip2:'#6f7a44',top:'#b9b46a',side:'#6f7a44'});
 lay(c,X,Y,F.dirt,'dirt',{thr:.45,amp:.3,s:4,lip:'#8f7250',top:'#8f7250',side:'#9a7c58'});
 lay(c,X,Y,F.stone,'stone',{thr:.44,amp:.12,s:5,lip:'#7a6858',lip2:'#a58c76',top:'#ecdcc2',side:'#8a7460',under:2,shade:'rgba(60,50,40,.3)'});
 c.setTransform(1,0,0,1,-X,-Y);const x0=Math.max(0,(X>>5)-1),x1=Math.min(Town.OW-1,((X+C)>>5)+1),y0=Math.max(0,(Y>>5)-1),y1=Math.min(Town.OH-1,((Y+C)>>5)+1),each=f=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)f(x,y,L_(x,y))};
 const whole=(x,y,n)=>{c.setTransform(1,0,0,1,0,0);fill(c,X,Y,n,x*TS-X,y*TS-Y,TS,TS);c.setTransform(1,0,0,1,-X,-Y)};
 each((x,y,l)=>{if(l==='c'||l==='b')whole(x,y,'square');else if(l==='x')whole(x,y,'bed');else if(l==='k'&&(isW(x,y+1)||isW(x-1,y)||isW(x+1,y)))whole(x,y,'stone')});
 each((x,y,l)=>{if(l!=='c')return;const X0=x*TS,Y0=y*TS;[[0,-1,X0,Y0,TS,5],[0,1,X0,Y0+TS-5,TS,5],[-1,0,X0,Y0,5,TS],[1,0,X0+TS-5,Y0,5,TS]].forEach((q,n)=>{if(L_(x+q[0],y+q[1])==='c')return;r(c,q[2],q[3],q[4],q[5],'#a88c72');r(c,q[2],q[3],n<2?TS:1,n<2?1:TS,'#dcc4a6');r(c,n===3?q[2]+4:q[2],n===1?q[3]+4:q[3],n<2?TS:1,n<2?1:TS,'#8a7460')})});
 if(X<1400&&X+C>1190&&Y<560&&Y+C>340)clockFloor(c);
 each((x,y)=>scatter(c,x,y));each((x,y,l)=>{if(l==='t')steps(c,x,y);else if(l==='x')rail(c,x,y);else if(l==='b')platform(c,x,y);else if(l==='h')teaRow(c,x,y);else if(l==='q')planks(c,x,y)});
 each((x,y,l)=>{if(l==='k')quay(c,x,y)});each((x,y,l)=>{if(l==='q')plankEdge(c,x,y)});c.setTransform(1,0,0,1,0,0);
 const k=cv(SQ);k.getContext('2d').drawImage(W0,-PAD,-PAD);const L=light();let s=null;
 if(L!=='night'){s=cv(SQ);const x=s.getContext('2d');let any=0;const ox=i*SQ,oy=j*SQ;statics.forEach(q=>{if(q.none)return;const sh=shape(q.im,q.k,0,0,q.w,q.h,q.deep,L,q.foot),a=q.x+sh.x-ox,b=q.y+sh.y-oy;if(a>SQ||b>SQ||a+sh.cv.width<0||b+sh.cv.height<0)return;any=1;x.drawImage(sh.cv,Math.round(a),Math.round(b))});if(!any)s=null}
 return{g:k,s,m:L==='morning'?null:mist(i,j)}}

/* ================= the mist =================
   A flat pale bank with stepped edges that doesn't drift. SW.fogAt(x, y) in tiles: 0 clear, 1 all white. */
const cl=v=>v<0?0:v>1?1:v;
SW.fogAt=function(x,y){const n=nz(x*9,y*13)*1.5,n2=nz(x*23+40,y*31)*.5,k=n+n2;let v=0;
 v=Math.max(v,cl((x+k*2.2-75.6)/3)*cl((y+k*2-28.5)/4));v=Math.max(v,cl((x+k*2-75.8)/2.6)*cl((10.6-y+k*2)/3.4));v=Math.max(v,cl((y+k*1.6-41.6)/2.6)*cl((x+k*2-19)/4));v=Math.max(v,cl((11-Math.hypot(x-82,(y-46)*1.1)+k*3)/3));
 if(y<8&&x<8)v=Math.max(v,cl((3.2-Math.hypot(x+1,(y-4.6)*1.3)+k*1.2)/2));return v};
function mist(i,j){let any=0;const k=cv(SQ),c=k.getContext('2d'),H=8,W=16;for(let y=0;y<SQ;y+=H)for(let x=0;x<SQ;x+=W){const X=i*SQ+x,Y=j*SQ+y,off=(Y/H%2)*8,v=SW.fogAt((X+off)/TS,Y/TS);if(v<.12)continue;any=1;const a=v>.72?1:v>.42?.78:v>.24?.5:.24;r(c,x+off,y,W,H,'rgba(232,224,204,'+a+')');if(v>.42&&SW.fogAt((X+off)/TS,(Y-H)/TS)<v-.14)r(c,x+off,y,W,2,'rgba(247,233,206,.9)')}return any?k:null}

const ground0=Town.drawGround;
Town.drawGround=function(c,t){if(!HERE())return ground0.apply(this,arguments);
 const lit=light();if(!CH||lit!==LIT||tick--<=0){LIT=lit;const pl=Places.current(),got=TEX.map(n=>tex(n)?1:0).join('')+(img('prop-teabush')?1:0),now=got+light()+(pl.things||[]).map(o=>{const d=Props.defs[o.p];return d&&d.sw?(img(d.sw)?d.sw:'-'):''}).join()+pl.B.map(b=>Town.art(b)?1:0).join('');tick=got.indexOf('0')<0?30:3;if(now!==key||!CH){key=now;if(!F||F.of!==Town.tile){F=fields();F.of=Town.tile}statics=list();CH={};lightsList();NM=null}}
 const cx=Math.round(View.cam[0]*2),cy=Math.round(View.cam[1]*2),nx=Math.ceil(Town.OW*TS/SQ)-1,ny=Math.ceil(Town.OH*TS/SQ)-1,i0=Math.max(0,Math.floor(cx/SQ)),j0=Math.max(0,Math.floor(cy/SQ)),i1=Math.min(nx,Math.floor((cx+View.W)/SQ)),j1=Math.min(ny,Math.floor((cy+View.H)/SQ));let made=0;
 const get=(i,j)=>CH[i+','+j]||(made++,CH[i+','+j]=paint(i,j));View.screen(c);const show=[];for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)show.push([get(i,j),i*SQ-cx,j*SQ-cy]);
 show.forEach(q=>c.drawImage(q[0].g,q[1],q[2]));if(light()==='morning')ripples(c,cx,cy,t||0);c.save();c.globalAlpha=light()==='morning'?.24:.36;show.forEach(q=>{if(q[0].s)c.drawImage(q[0].s,q[1],q[2])});c.restore();
 View.queue(99990,k=>{View.screen(k);show.forEach(q=>{if(q[0].m)k.drawImage(q[0].m,q[1],q[2])})});
 if(!made)ring:for(let j=j0-1;j<=j1+1;j++)for(let i=i0-1;i<=i1+1;i++)if(i>=0&&j>=0&&i<=nx&&j<=ny&&!CH[i+','+j]){get(i,j);break ring}};
SW.preload=()=>{Object.keys(Props.defs).forEach(k=>{const d=Props.defs[k];if(d.sw)img(d.sw)});Object.keys(SW.fronts).forEach(img);TEX.forEach(tex);img('prop-teabush')};
SW.repaint=()=>{CH=null;F=null;NM=null};
// day 30: the first ripples in forty years, slow lines two pixels long to ten
function ripples(c,cx,cy,t){const still=View.still&&View.still();for(let y=Math.max(0,cy/TS|0);y<(cy+View.H)/TS;y++)for(let x=Math.max(0,cx/TS|0);x<(cx+View.W)/TS;x++){if(L_(x,y)!=='W')continue;const k=h3(x,y,95),p=((still?1:t)*.22+k*4)%2;if(p>1)continue;const a=Math.sin(p*3.14);r(c,x*TS+(k*20|0)+Math.round(p*10)-cx,y*TS+(k*733%28|0)-cy,4+Math.round(a*12),2,'rgba(255,252,240,'+(a*.6).toFixed(2)+')')}}
if(Town.BLOCK_TILES){const S=Town.BLOCK_TILES,has=S.has.bind(S);S.has=t=>HERE()?BLOCK.indexOf(t)>=0:has(t)}
const art0=Town.art;Town.art=b=>b&&HERE()?(b.pic?img(b.pic):null):art0(b);

/* ================= the building fronts =================
   door: px from the picture's left to the middle of the door; board: where the sign is lettered; glass: windows that are lit */
SW.fronts={
 teahouse:{w:254,h:242,door:126,board:[68,120,120,17],text:'TEA HOUSE',glass:[[37,58,64,30],[157,58,64,30],[22,168,70,50],[162,168,72,50]]},home:{w:116,h:226,door:35,glass:[[27,57,60,30]]},
 clocks:{w:186,h:139,door:142,board:[48,21,90,17],text:'CLOCKS',glass:[[26,84,84,38]]},classroom:{w:314,h:185,door:157,board:[119,31,76,14],text:'SCHOOL',glass:[[24,104,40,30],[76,104,40,30],[194,104,40,30],[246,104,40,30]]},
 phone:{w:232,h:190,door:116,board:[52,87,128,20],text:'POST OFFICE',glass:[[24,114,42,42],[167,114,42,42],[90,122,22,58],[120,122,22,58]]},sweets:{w:154,h:131,door:117,board:[28,30,96,17],text:'SWEETS',glass:[[24,77,58,32],[104,80,22,26]]},
 lamps:{w:154,h:128,door:122,board:[32,20,90,15],text:'LAMPS',glass:[[18,64,68,42]]},teashop:{w:154,h:110,door:119,board:[100,41,37,14],text:'TEA',glass:[[18,52,72,36]]},mapshop:{w:154,h:100,door:76,board:[13,36,44,14],text:'MAPS',glass:[[101,44,36,30]]},
 baths:{w:186,h:188,door:138,board:[34,80,118,15],text:'BATHS',glass:[[34,130,84,30]]},dress:{w:195,h:148,door:154,board:[126,46,58,16],text:'DRESSES',glass:[[20,80,98,50]]},dryshed:{w:154,h:111,door:77},hut:{w:154,h:119,door:50,glass:[[92,68,22,18]]},
 housea:{w:122,h:89,door:64,glass:[[16,44,22,18]]},houseb:{w:122,h:89,door:58,glass:[[83,47,22,18]]},housec:{w:154,h:119,door:104,glass:[[36,67,22,18]]},paul:{w:154,h:123,door:77,glass:[[23,74,22,16],[108,74,22,16]]},
 boathut:{w:186,h:136,door:95,board:[65,40,56,13],text:'BOATS'},dock:{w:109,h:86,door:54,board:[29,24,53,14],text:'DOCK'},tower:{w:160,h:338,door:80,face:[80,156],glass:[[48,222,12,32],[100,222,12,32],[36,272,9,18],[116,272,9,18]]},
 station:{w:322,h:192,door:161,board:[111,68,100,22],text:'STILLWATER',glass:[[24,120,35,36],[64,120,35,36],[224,120,35,36],[264,120,35,36],[142,120,16,26],[164,120,16,26]]}};
/* the hands: SW.time = [hour, minute]; the tower has said seven for forty years, until the end of day 29 */
SW.time=null;
SW.clock=function(){if(SW.time)return SW.time;const L=light();return L==='night'?[9,0]:L==='morning'?[7,30]:[7,0]};
function hand(c,x,y,a,n,w,col){const s=Math.sin(a),k=-Math.cos(a);for(let i=-3;i<=n;i++)r(c,Math.round(x+s*i-w/2),Math.round(y+k*i-w/2),w,w,col)}
function hands(c,x,y,R){const q=SW.clock(),h=(q[0]%12+q[1]/60)*Math.PI/6,m=q[1]*Math.PI/30,b=R>20?4:2;hand(c,x,y,h,Math.round(R*.5),b+1,'#3a2622');hand(c,x,y,m,Math.round(R*.78),b-1,'#3a2622');if(R>20){r(c,x-4,y-4,8,8,'#3a2622');r(c,x-2,y-2,4,4,'#c99130')}}
const letter0=Town.queue;
Town.queue=function(c,t,glow){letter0.apply(this,arguments);if(!OUT())return;(Town.B||[]).forEach(b=>{const q=b.pic==='tower'?[80,156,34]:b.pic==='station'?[161,48,13]:null;if(!q)return;const f=SW.fronts[b.pic];View.queue((b.y+b.h)*T+.02,k=>{View.at(k,((b.dx+.5)*TS-f.door)/2,((b.y+b.h)*TS-f.h)/2);hands(k,q[0],q[1],q[2])})})};

/* ================= the things =================
   sw: the picture; deep: how thick its shadow is; lamp: [x from the middle, y from the foot, reach]; tall: she can stand behind it */
const D=(id,fw,o)=>Props.def('sw-'+id,Object.assign({sw:'prop-'+id,fw,fh:1,shadow:false,draw(c,w,h,q){const im=img(this.sw);if(!im)return;const x=Math.round(w/2-im.naturalWidth/2)+(this.ox||0),y=-im.naturalHeight+(q.dy||0);let a=1;
  if(this.tall){const P=window.ET&&ET.P,ux=(q.x+this.fw/2)*T,uy=(q.y+1)*T;if(P&&P.y<uy-2&&P.y>uy-im.naturalHeight/2+6&&Math.abs(P.x-ux)<im.naturalWidth/4+4)a=.45}
  if(a<1)c.globalAlpha=a;if(q.flip){c.save();c.translate(2*x+im.naturalWidth,0);c.scale(-1,1)}c.drawImage(im,x,y);if(q.flip)c.restore();c.globalAlpha=1;if(this.over)this.over(c,x,y,q,im)}},o||{}));
D('willow',1,{tall:1,deep:44,foot:.08});D('willow2',1,{tall:1,deep:38,foot:.08});D('tree',1,{tall:1,deep:46,foot:.24});D('bush',1,{deep:14});D('reeds',2,{deep:8});D('reeds2',1,{deep:8,solid:false});D('lily',1,{noShade:1,solid:false});D('flowers',1,{solid:false,deep:6});D('planter',1,{deep:12});
D('bench',2,{deep:12});D('bridebench',2,{deep:12});D('lamp',1,{deep:3,lamp:[[0,-50,44]]});D('boat',3,{noShade:1});D('twobowls',4,{noShade:1,over(c,x,y){View.pixText(c,'TWO BOWLS',x+66,y+122,1,'#3a2622')}});D('ducks',1,{noShade:1,solid:false});D('rope',1,{deep:5,solid:false});
D('stonelight',2,{deep:18,lamp:[[0,-65,60]]});D('sundial',1,{deep:14});D('bell',1,{deep:5});D('easel',2,{deep:8});D('canvases',2,{deep:8});D('booth',2,{deep:22,lamp:[[0,-60,46]]});D('gate',2,{deep:6});D('buffer',2,{deep:14});D('cart',2,{deep:20,lamp:[[0,-44,40]]});D('swings',3,{deep:10});
D('washing',3,{deep:6});D('bags',1,{deep:14});D('suitcase',1,{deep:10,solid:false});D('signpost',2,{deep:4,ox:8,over(c,x,y){View.pixText(c,'STILLWATER',x+38,y+20,1,'#3a2622');View.pixText(c,light()==='morning'?'THE HILLS':'STILLWATER',x+37,y+38,1,'#3a2622')}});D('pavilion',5,{fh:2,deep:50});
D('baskets',2,{deep:12});D('hedge',2,{deep:14});D('wall',2,{deep:8});D('teatable',2,{deep:14});
D('flags',5,{solid:false,noShade:1});
Props.def('sw-none',{solid:false,shadow:false,draw(){}});
Props.def('sw-ferry',{sw:'prop-ferry',fw:14,fh:2,noShade:1,shadow:false,draw(c){const im=img('prop-ferry');if(im)c.drawImage(im,0,-im.naturalHeight)}});
/* the station board: empty, then a chalk line more each time she teaches (days 7, 13 on), full on day 30 */
const ROWS=['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY'],FULL=['7:00  THE HILLS','8:30  THE RIVER','9:00  THE CITY','10:15  THE SEA','12:00  THE HILLS','3:30  THE CITY','6:00  THE SEA'];
D('board',4,{deep:8,over(c,x,y){const d=light()==='morning'?30:+save().day||1,rows=d>=30?FULL:d>=13?ROWS.map((s,i)=>i<Math.min(7,(d-11)>>1)?s.slice(0,3)+'  '+(7+i)+':'+(i%2?'30':'00'):s):d>=7?ROWS:[];rows.forEach((s,i)=>View.pixText(c,s.replace(/:/g,'.'),x+60,y+22+i*7,1,'#eeddc4'))}});
if(SW.live?SW.live():true)SW.preload();
})();
