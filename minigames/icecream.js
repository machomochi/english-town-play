/* EnglishTown mini-game: Leo's Scoops (February, Market Lane, Leo's ice cream shop). Rebuilt 22 December 2026 as roll and stack:
   one long finger movement per scoop.
   Leo calls the order: "Chocolate first, then strawberry on top, please." She puts her finger in a tub and pulls through it: the
   ice cream curls up into a ball, a short pull makes a small ball, a longer one snaps to a big ball, and the scoop leaves a
   groove. Without lifting she carries it over the cone and lifts: it falls, lands with a squash, and the tower sways.
   Where it lands matters: off the middle makes the tower lean and sway more, too far off it slides down and splats on the counter
   (a slip: time and that coin, never a heart). Letting go anywhere else puts the ball back in its tub, so a wrong size can be mended.
   English says which flavour, in which order (first, then, on top) and how big (a big scoop, a small scoop). A wrong one is the
   English mistake (a heart, once per customer): Leo says what it is ("Oh, that's lemon. Mango first, please.") and it comes off.
   Levels: 1 one or two scoops, written, four tubs; 2 two scoops with sizes, written in the first half, five tubs; 3 three scoops,
   voice only, half of them with a size for the top one, six tubs. The last customer wants a taller cone than anyone before (three
   scoops; four at level 3). The time left is the face in Leo's bubble and the ice cream that melts and drips.
   Keys: the arrows choose a tub, E rolls a small ball, E again a big one; then the cone, and E lets it fall while the tower sways.
   Words: flavours by kind (takes: fruit, food); TASTE only says which of them an ice cream shop sells and how that ice cream looks.
   The tubs stay where they are the whole round. The ice cream, the tubs and the scoop are the toy and are drawn in the canvas.
   Needs minigames.js, parts.js and stage.js first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,rnd,Sound,pic}=L,{R,step,text,textW,panel,plate,INK,GOLD}=P;
const A='assets/world/',F='assets/characters/',LEO='leo',ROOM=A+'kitchen-room.png';
/* the ice cream of each flavour, dark to light, and the little bits in it */
const TASTE={strawberry:['#a03f66','#cf6489','#ea8cac','#f6abc3','#fdcbd9','#fff0f3','#c22d4c'],chocolate:['#371b11','#522d1c','#70422a','#8b5738','#a9744e','#dcb08a','#2a130a'],
 mango:['#b05a0c','#dc8216','#f5a127','#ffbb40','#ffd36c','#fff0b8','#e07214'],lemon:['#a08c10','#cfba20','#ecd93a','#f9ea5c','#fff594','#fffee0','#ffffff'],
 banana:['#9c7740','#c7a463','#e3c88c','#f0dcab','#faecc8','#fffbee','#7d562c'],peach:['#ac5138','#d87955','#f09c76','#f9b48e','#fecdad','#ffeede','#e2604a']};
/* the people in the line: their walking sheet and the voice that says thank you */
const FOLK=[['student','chen'],['look-1','chen'],['look-2','chen'],['look-3','ben'],['look-4','ben'],['look-5','mrslee'],['look-6','mrslee'],['look-7','lily'],['look-8','lily'],['look-9','kwok'],['look-10','ben'],['look-11','kwok'],['look-12','lau']];
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1),size=b=>b?'big':'small',tx=w=>w.t||w.id;
/* what Leo says. An order is said in one recording when there is one, else in parts; on the bubble every scoop has its own line */
const SAY={one:t=>'A '+t+' ice cream, please!',two:(a,b)=>cap(a)+' first, then '+b+' on top, please.',three:(a,b,c)=>cap(a)+' first, then '+b+', then '+c+' on top.',
 first:t=>cap(t)+' first,',then:t=>'then '+t+',',scoop:(b,t)=>'A '+size(b)+' scoop of '+t+',',top:(b,t)=>'then a '+size(b)+' scoop of '+t+' on top, please.',
 oh:t=>"Oh, that's "+t+'.',ohSize:b=>"Oh, that's a "+size(b)+' scoop.',want:b=>'A '+size(b)+' one, please.',wantFirst:t=>cap(t)+' first, please.',wantThen:t=>'Then '+t+', please.',thanks:'Thank you so much!',last:'Perfect! Everyone loves your ice creams.'};
/* a ball: small or big, how far she has to pull for it, how far above her finger the scoop holds it */
const RS=27,RB=38,PULL_S=38,PULL_B=128,HOLD=30;

/* ---------- ice cream, in 2-unit pixels ---------- */
const hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s);};
function noise(x,y){const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,p=u*u*(3-2*u),q=v*v*(3-2*v);return (hash(a,b)*(1-p)+hash(a+1,b)*p)*(1-q)+(hash(a,b+1)*(1-p)+hash(a+1,b+1)*p)*q;}
const rgb={},RGB=h=>rgb[h]||(rgb[h]=[1,3,5].map(i=>parseInt(h.substr(i,2),16)));
const made={};
function cells(w,h,f){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d'),im=c.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=f(x,y);if(k){const a=RGB(k),i=(y*w+x)*4;im.data[i]=a[0];im.data[i+1]=a[1];im.data[i+2]=a[2];im.data[i+3]=255;}}c.putImageData(im,0,0);return cv;}
/* one ball: a round top scraped by the scoop, and the ruffled skirt a real scoop has at the bottom */
function ball(id,r){const key=id+r;if(made[key])return made[key];const T=TASTE[id]||TASTE.banana,rc=r/2,w=2*Math.ceil(rc*1.16)+4,cx=w/2,cy=Math.ceil(rc)+2,h=cy+Math.ceil(rc*0.96)+2,sd=id.length*7+id.charCodeAt(0);
 const lumps=[];for(let i=0;i<7;i++){const u=-0.93+i*0.31;lumps.push([u,0.6+0.13*(1-u*u)+0.05*(hash(i,sd)-0.5),0.19+0.07*hash(sd,i)]);}
 const at=(x,y)=>{const u=(x+0.5-cx)/rc,v=(y+0.5-cy)/rc,d=Math.hypot(u,v),re=1+0.05*(noise(Math.atan2(v,u)*2.6+9,sd)-0.5);
  for(const q of lumps){const a=(u-q[0])/q[2],b=(v-q[1])/q[2],e=a*a+b*b;if(e<1){const n=Math.sqrt(1-e);return 0.36-a*0.2-b*0.3+n*0.26+(noise(x*0.6,y*0.6+sd)-0.5)*0.12-Math.max(0,u)*0.12;}}
  if(d>re||v>0.72)return -1;const n=Math.sqrt(Math.max(0,1-d*d));const tex=noise(u*2.2+v*2+sd,v*8-u*2.4)-0.5,fine=noise(x*0.9+sd,y*0.9)-0.5;return 0.33-u*0.3-v*0.36+n*0.3+tex*0.34+fine*0.1-(v>0.42?0.14:0);};
 const val=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++)val.push(at(x,y));const V=(x,y)=>x<0||y<0||x>=w||y>=h?-1:val[y*w+x];
 const cv=cells(w,h,(x,y)=>{const l=V(x,y);if(l<0&&l===-1)return V(x-1,y)!==-1||V(x+1,y)!==-1||V(x,y-1)!==-1||V(x,y+1)!==-1?INK:null;
  const u=(x+0.5-cx)/rc,v=(y+0.5-cy)/rc;if(hash(x+sd,y*3)>0.965&&v<0.5&&l>0.2)return T[6];
  if(u>-0.52&&u<-0.24&&v>-0.66&&v<-0.52||u>-0.62&&u<-0.5&&v>-0.54&&v<-0.36)return T[5];
  return T[Math.max(0,Math.min(5,Math.floor(l*6.2)))];});
 return made[key]={cv,w:w*2,h:h*2,cx:cx*2,cy:cy*2};}
/* the ball at its centre: r as big as it is now, sq a squash (0 to 1), a its tilt */
function drawBall(c,id,x,y,r,sq,a){const b=ball(id,r<=RS+0.5?RS:RB),k=r/(r<=RS+0.5?RS:RB),q=sq||0;c.save();c.translate(x,y+r*0.7);if(a)c.rotate(a);c.scale(k*(1+q*0.22),k*(1-q*0.26));c.imageSmoothingEnabled=false;c.drawImage(b.cv,-b.cx,-b.cy-r/k*0.7,b.w,b.h);c.restore();}
/* what is left of a ball that fell on the counter */
function puddle(id){const key='p'+id;if(made[key])return made[key];const T=TASTE[id]||TASTE.banana,w=48,h=20;const ins=(x,y)=>{const u=(x-24)/21,v=(y-10)/7.4,a=Math.atan2(v,u);return Math.hypot(u,v)<0.8+0.3*noise(a*2.4+5,id.length);};
 return made[key]=cells(w,h,(x,y)=>{if(!ins(x,y))return ins(x-1,y)||ins(x+1,y)||ins(x,y-1)||ins(x,y+1)?INK:null;const n=noise(x*0.3,y*0.5);return !ins(x,y-2)?T[4]:!ins(x,y+2)?T[1]:T[n>0.66?4:n<0.3?2:3];});}

/* a tub: a small height map, so a pull really leaves a groove with light and shade in it */
function Tub(w,x,y,wd,h){this.w=w;this.x=x;this.y=y;this.wd=wd;this.h=h;this.nx=Math.floor((wd-12)/2);this.ny=Math.floor((h-20)/2);this.ix=x+(wd-this.nx*2)/2;this.iy=y+13;this.sd=x*0.13+w.id.length*5;
 const n=this.nx*this.ny;this.h0=new Float32Array(n);for(let j=0;j<this.ny;j++)for(let i=0;i<this.nx;i++){const q=noise(i*0.13+this.sd,j*0.16);this.h0[j*this.nx+i]=Math.sin(i*0.34+j*0.2+q*7)*0.5+q*1.5+(noise(i*0.7,j*0.7+this.sd)-0.5)*0.5;}
 this.hm=Float32Array.from(this.h0);this.cv=document.createElement('canvas');this.cv.width=this.nx;this.cv.height=this.ny;this.cx=this.cv.getContext('2d');this.im=this.cx.createImageData(this.nx,this.ny);this.dirty=true;this.rest=9;}
Tub.prototype.dig=function(px,py,len){const i0=(px-this.ix)/2,j0=(py-this.iy)/2,r=6.2,nx=this.nx,ny=this.ny,dep=-2.5+Math.sin(len*0.32)*0.35;
 for(let j=Math.max(0,Math.floor(j0-r-3));j<Math.min(ny,j0+r+3);j++)for(let i=Math.max(0,Math.floor(i0-r-3));i<Math.min(nx,i0+r+3);i++){const d=Math.hypot(i-i0,j-j0),k=j*nx+i;
  if(d<r){const t=dep*(1-(d/r)*(d/r))+this.h0[k]*0.22;if(t<this.hm[k])this.hm[k]=t;}else if(d<r+2.4&&this.hm[k]>-0.6)this.hm[k]=Math.min(2.7,this.hm[k]+0.22);}
 this.dirty=true;this.rest=0;};
/* the groove fills up again slowly when nobody is scooping there */
Tub.prototype.step=function(dt){this.rest+=dt;if(this.rest<2.5||this.rest>14)return;this.ht=(this.ht||0)+dt;if(this.ht<0.12)return;const k=1-Math.pow(0.55,this.ht);this.ht=0;for(let i=0;i<this.hm.length;i++)this.hm[i]+=(this.h0[i]-this.hm[i])*k;this.dirty=true;};
Tub.prototype.paint=function(){if(!this.dirty)return;this.dirty=false;const nx=this.nx,ny=this.ny,H=this.hm,T=TASTE[this.w.id]||TASTE.banana,d=this.im.data;
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const k=j*nx+i,l=H[i?k-1:k],r=H[i<nx-1?k+1:k],u=H[j?k-nx:k],b=H[j<ny-1?k+nx:k];let s=3.05+(r-l)*0.75+(b-u)*1.05+Math.min(0,H[k])*0.42;if(j<4)s-=(4-j)*0.55;if(i<2)s-=0.7;if(i>nx-3)s-=0.4;if(j>ny-3)s+=0.4;
  let q=Math.max(0,Math.min(5,Math.round(s)));const a=RGB(hash(i+this.sd|0,j*7)>0.978&&q>1?T[6]:T[q]),o=k*4;d[o]=a[0];d[o+1]=a[1];d[o+2]=a[2];d[o+3]=255;}
 this.cx.putImageData(this.im,0,0);};

MiniGames.titles.icecream="Leo's Scoops";
MiniGames.register('icecream',function(){
 const g={view:{minH:288},voice:LEO,rulebook:true,controls:'tap',clock:[0,24,28,34],cfg:{warm:2,rush:7},minWords:4,maxWords:6,title:"LEO'S SCOOPS",capX:352,
  card:{host:'Leo',face:F+'portrait-passer-bo.png',goal:'Make each ice cream in the order Leo says.'}};
 g.makeWords=function(list,ctx,opts){const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.cfg={warm:2,rush:[0,7,7,6][lv]};const D=(window.DATA&&DATA.WORDS)||{};this.sized=lv>1&&!!(D.big&&D.small);
  return L.takeWords(list,ctx,{takes:['fruit','food'],n:[0,4,5,6][lv],only:w=>!!TASTE[w.id]});};
 g.init=function(rt){this.rt=rt;S.preload([ROOM,...S.hostPics('passer-bo'),S.card('cone')].concat(rt.words.map(w=>S.card(w.id)),FOLK.map(f=>F+'char-'+f[0]+'-walk.png')));
  this.order=shuffle(rt.words);this.fin=new S.Finger(this);this.o=null;this.ph='start';this.w=0.3;this.held=null;this.fly=[];this.tower=[];this.k=1;this.phi=0;this.wob=0;this.wobT=9;this.lean=0;this.talk=null;this.act=0;this.nod=0;this.splats=[];this.sparks=[];this.drops=[];this.bag=[];this.cu=null;this.bye=[];this.n=0;this.keyed=false;this.onView(rt.vw);};
 /* the shop's back wall, Leo and the customer behind the freezer, the tubs in it, the counter with the cone on the right */
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),ex=Math.max(0,fl-288);this.T=Math.round(188+ex*0.42);const h=Math.round(Math.min(134,82+ex*0.34));this.F=this.T+7+h+6;
  const ws=this.order,n=ws.length||1,x0=11,W=426,gap=5,wd=Math.floor((W-gap*(n-1))/n);this.tubs=ws.map((w,i)=>new Tub(w,x0+i*(wd+gap),this.T+7,wd,h));
  this.cx=502;this.ring=Math.round(this.F-22-Math.min(14,ex*0.1));this.vis=Math.round(74+Math.min(20,ex*0.2));this.held=null;this.hx=592;if(this.cu&&this.cu.x<650)this.cu.x=this.hx;};
 g.oy=function(){return this.ring-this.vis*(this.k<1?0.78:1);};

 /* ---------- the tower: how high and how far to the side every ball is, counted from the opening of the cone ---------- */
 g.sway=function(h){return (this.lean+this.amp()*Math.sin(this.phi)+this.wob*Math.sin(this.wobT*15)*Math.exp(-this.wobT*3.2))*Math.pow(Math.max(0,h)/120,1.2);};
 g.amp=function(){const n=this.tower.length;return n<1?0:([0,6,12,16,18][n]+Math.abs(this.lean)*0.35)*[0,0.75,1,1.1][this.level];};
 g.stack=function(add){let y=0,x=0,p=0;const out=[];for(const b of this.tower.concat(add?[{r:add,off:0}]:[])){y-=p?0.57*(p+b.r):b.r*0.62;p=b.r;x+=b.off;out.push([x+this.sway(-y),y]);}return out;};
 /* where a ball of this size would land, on the screen */
 g.spot=function(r){const q=this.stack(r).pop();return {x:this.cx+q[0]*this.k,y:this.oy()+q[1]*this.k};};
 g.tol=function(r){const t=this.tower[this.tower.length-1];return (t?(r+t.r)*0.38:34)*this.k;};

 /* ---------- a customer ---------- */
 g.who=function(){if(!this.bag.length)this.bag=shuffle(FOLK);const f=this.bag.shift();return {f,x:640+this.rt.vw.r+70,y:0,hop:0,hold:null};};
 g.next=function(t){const lv=this.level,rt=this.rt,easy=t.demo||t.phase==='warm',fin=!!t.special;
  const most=Math.max(1,rt.words.length),n=Math.min(most,fin?(lv===3?4:3):lv===1?(t.demo?2:t.phase==='warm'?1:Math.random()<0.75?2:1):lv===2?2:t.demo||t.phase==='warm'&&!this.n?2:3);
  /* the turn's flavour at any place, the others the ones she mixes up with it */
  const fl=[t.word];for(const w of rt.choices(t.word,n,rt.words).concat(shuffle(rt.words)))if(fl.length<n&&!fl.some(f=>f.id===w.id))fl.push(w);
  const st=shuffle(fl).map(w=>({w,big:null})),z=st[n-1];let units,parts,m=st.map(s=>tx(s.w));
  if(n===1){units=[SAY.one(m[0])];parts=units;}
  else if(n===2&&this.sized&&lv===2){st[0].big=Math.random()<0.5;st[1].big=t.demo?!st[0].big:Math.random()<0.4?st[0].big:!st[0].big;units=[SAY.scoop(st[0].big,m[0]),SAY.top(st[1].big,m[1])];parts=units;}
  else if(n>3||(n===3&&this.sized&&lv===3&&this.n%2)){if(this.sized)z.big=Math.random()<0.5;units=m.map((q,i)=>!i?SAY.first(q):i<n-1?SAY.then(q):this.sized?SAY.top(z.big,q):'then '+q+' on top, please.');parts=units;}
  else if(n===2){units=[SAY.first(m[0]),'then '+m[1]+' on top, please.'];parts=[SAY.two(m[0],m[1])];}
  else{units=[SAY.first(m[0]),SAY.then(m[1]),'then '+m[2]+' on top.'];parts=[SAY.three(m[0],m[1],m[2])];}
  this.n++;this.o={t,st,units,parts:parts.map(s=>[LEO,s]),k:0,tries:0,late:false};S.moreTime(t,n===1?0.7:n>3?1.3:n>2&&lv<3?1.3:1);
  this.k=n>3&&this.fl<350?2/3:1;this.tower=[];this.lean=0;this.wob=0;this.talk=null;this.held=null;this.keyed=false;this.cu=this.who();this.ph='walk';this.act=0;};
 g.live=function(){const t=this.rt.turn;return this.ph==='ask'&&!!t&&!t.done&&!this.rt.noMore&&!this.fly.some(f=>f.to==='cone');};
 g.onHear=function(){if(this.o&&this.ph==='ask'){this.talk=null;S.speak(this.rt,this.o.parts,this.rt.dir.slow);}};
 g.onHint=function(){if(!this.o||this.ph!=='ask'||!this.live())return;this.rt.hint();this.talk=null;S.speak(this.rt,this.o.parts,true);};
 g.tell=function(ls){this.talk=ls;this.nod=0.3;S.speak(this.rt,ls.map(s=>[LEO,s]));};
 /* the tub to take from is shown: in the example, after a hint, after a second mistake */
 g.show=function(){const o=this.o;return !!o&&this.ph==='ask'&&(o.t.hint||o.tries>1);};

 /* ---------- her finger ---------- */
 g.tubAt=function(x,y){return this.tubs.find(b=>x>=b.x-2&&x<=b.x+b.wd+2&&y>=this.T-34&&y<=this.F+8);};
 g.onDown=function(x,y){if(!this.live())return false;const b=this.tubAt(x,y);if(!b)return false;if(this.held)this.home(this.held);this.keyed=false;this.held={b,w:b.w,len:0,r:12,fx:x,fy:y,x,y:y-12,up:12,sizeT:0,inn:true,big:null};this.dig(x,y,x,y);Sound.tone(210,0.08,'triangle',0.05,260);return true;};
 g.dig=function(x0,y0,x,y){const h=this.held,b=h.b,cl=(q,a,z)=>Math.max(a,Math.min(z,q)),d=Math.hypot(x-x0,y-y0),n=Math.max(1,Math.ceil(d/4));for(let i=1;i<=n;i++){const px=x0+(x-x0)*i/n,py=y0+(y-y0)*i/n;b.dig(cl(px,b.ix+9,b.ix+b.nx*2-9),cl(py,b.iy+12,b.iy+b.ny*2-8),h.len+d*i/n);}};
 g.onMove=function(x,y){const h=this.held;if(!h||h.key)return;const b=h.b,d=Math.hypot(x-h.fx,y-h.fy);h.inn=x>=b.x-3&&x<=b.x+b.wd+3&&y>=b.y-6&&y<=this.F+8;
  if(h.inn){this.dig(h.fx,h.fy,x,y);this.roll(h,d);}h.fx=x;h.fy=y;};
 g.roll=function(h,d){const was=h.big;h.len+=d;h.tick=(h.tick||0)+d;if(h.tick>16){h.tick=0;Sound.tone(150+Math.min(150,h.len)+rnd(-12,12),0.05,'triangle',0.035);}
  h.big=h.len>=PULL_B?true:h.len>=PULL_S?false:null;h.r=h.big===null?12+(RS-15)*h.len/PULL_S:h.big?RB:RS+(h.len-PULL_S)/(PULL_B-PULL_S)*6;
  if(h.big!==was){h.sizeT=0.25;if(h.big)Sound.tone(392,0.16,'triangle',0.1,523);else Sound.tone(587,0.1,'triangle',0.09,784);}};
 g.onUp=function(x,y,cancel){const h=this.held;if(!h||h.key)return;this.held=null;if(cancel||!this.live()){this.home(h);return;}
  if(h.big===null){this.home(h);S.toast(this,'Pull your finger through the ice cream.',2);return;}this.drop(h);};
 /* over the cone it falls; anywhere else it goes back into its tub */
 g.drop=function(h){h.r=h.big?RB:RS;const s=this.spot(h.r),low=this.tower.length?this.tower[this.tower.length-1].r:46;if(Math.abs(h.x-s.x)>(h.r+low)*0.92*this.k||h.y>this.oy()+34){this.home(h);if(!h.inn&&!h.key)S.toast(this,'Let go over the cone.',1.6);return;}
  this.fly.push({to:'cone',w:h.w,big:h.big,r:h.r,b:h.b,x:h.x,y:h.y,v:0,a:0});};
 g.home=function(h){this.fly.push({to:'tub',w:h.w,big:h.big,r:h.r,b:h.b,x:h.x,y:h.y,x0:h.x,y0:h.y,t:0});};
 /* keys: a tub rolls a ball (again: a bigger one), the cone lets it fall */
 g.targets=function(){if(!this.live())return [];const o=this.tubs.map((b,i)=>({id:'t'+i,x:b.x,y:b.y,w:b.wd,h:b.h}));if(this.held&&this.held.key)o.push({id:'cone',x:this.cx-50,y:this.oy()-50,w:100,h:100});return o;};
 g.pick=function(id){if(!this.live())return;const h=this.held;if(id==='cone'){if(h&&h.key){this.held=null;h.x=this.cx+this.k*(this.tower.reduce((a,b)=>a+b.off,0)+this.lean*0.8);h.y=this.spot(RB).y-34;this.drop(h);}return;}
  const b=this.tubs[+id.slice(1)];if(!b)return;if(h&&h.b!==b){this.held=null;this.home(h);}const a=this.held;if(a&&a.big){this.held=null;this.home(a);return;}
  const q=a||(this.held={key:true,b,w:b.w,len:0,r:12,up:HOLD,sizeT:0,inn:true,big:null,x:b.x+b.wd/2,y:b.y+b.h*0.4,fx:0,fy:0}),want=a?PULL_B:PULL_S+4,x0=b.ix+14,x1=b.ix+b.nx*2-14,yy=b.iy+b.ny*(a?1.45:0.85);this.dig(x0,yy,x1,yy);this.roll(q,want-q.len);};

 /* ---------- a ball lands ---------- */
 g.land=function(f){const s=this.spot(f.r),off=f.x-s.x,tol=this.tol(f.r),rt=this.rt;
  if(Math.abs(off)>tol){/* too far off the middle: it slides down the side */f.to='floor';f.dir=Math.sign(off)||1;f.vx=f.dir*(80+Math.abs(off));f.v=-70;f.s=1;this.wob=-f.dir*9;this.wobT=0;Sound.tone(420,0.3,'sine',0.08,150);if(!this.o.t.demo)rt.slip();return;}
  const real=off/this.k;this.tower.push({w:f.w,big:f.big,r:f.r,off:real*(this.tower.length?0.85:0.35),sq:0.32,b:f.b,sd:Math.random()});this.lean=this.tower.reduce((a,b)=>a+b.off,0)*0.4;this.wob=(real>=0?1:-1)*(3+Math.abs(real)*0.5);this.wobT=0;
  Sound.place();Sound.tone(150,0.12,'sine',0.12,90);if(Math.abs(off)<6*this.k)for(let i=0;i<6;i++)this.sparks.push({x:s.x+rnd(-44,44),y:s.y+rnd(-20,30),r:rnd(4,8),t:-i*0.03,d:0.45});
  if(f.auto)return;this.judge();};
 g.judge=function(){const o=this.o,rt=this.rt,b=this.tower[this.tower.length-1],st=o.st[o.k],okW=b.w.id===st.w.id,okS=st.big===null||st.big===b.big,p=this.top();
  if(!o.t.missed||!okW)rt.test(st.w.id,okW);if(okW&&st.big!==null)rt.test(size(st.big),okS);
  if(okW&&okS){b.ok=true;o.k++;o.tries=0;this.talk=null;if(o.k<o.st.length){Sound.right&&Sound.tone(523+o.k*131,0.12,'square',0.045,null,0.05);b.tick=0.9;return;}
   rt.fxRight(p.x+34,p.y+22);if(o.t.special)rt.fxHearts(this.cx,p.y);rt.endTurn();this.ph='cheer';this.w=0.35;return;}
  rt.fxWrong(p.x-38*this.k,p.y+16);b.bad=true;o.tries++;this.act=0;if(!o.t.missed)rt.markMiss();this.ph='back';this.w=0.5;
  if(!rt.ending)this.tell(okW?[SAY.ohSize(b.big),SAY.want(st.big)]:[SAY.oh(tx(b.w)),o.st.length===1?SAY.one(tx(st.w)):o.k?SAY.wantThen(tx(st.w)):SAY.wantFirst(tx(st.w))]);};
 g.top=function(){const q=this.stack().pop()||[0,0];return {x:this.cx+q[0]*this.k,y:this.oy()+q[1]*this.k};};
 g.takeOff=function(){const p=this.top(),b=this.tower.pop();if(!b)return;this.lean=this.tower.reduce((a,q)=>a+q.off,0)*0.4;this.wob=4;this.wobT=0;this.fly.push({to:'tub',w:b.w,big:b.big,r:b.r,b:this.tubs.find(t=>t.w.id===b.w.id)||b.b,x:p.x,y:p.y,x0:p.x,y0:p.y,t:0});Sound.pop();};
 /* time up: Leo makes the rest himself, one ball after the other, and says the order again */
 g.onTimeUp=function(turn){const o=this.o;if(this.held){this.home(this.held);this.held=null;}this.fly=this.fly.filter(f=>f.to==='tub');while(this.tower.length>(o?o.k:0))this.takeOff();this.rt.endTurn(turn);if(!o)return;o.late=true;this.ph='late';this.w=0.7;this.talk=null;S.speak(this.rt,o.parts);};

 g.update=function(dt){const rt=this.rt,o=this.o,sp=Math.max(0.8,rt.speed()),hold=s=>{if(!(rt.talkT>s))rt.talkT=s;};S.toastStep(this,dt);if(this.nod>0)this.nod-=dt;
  this.phi+=dt*(1.7+0.7*sp);this.wobT+=dt;for(const b of this.tubs)b.step(dt);for(const b of this.tower){if(b.sq>0)b.sq-=dt;if(b.tick>0)b.tick-=dt;}
  for(const s of this.sparks)s.t+=dt;this.sparks=this.sparks.filter(s=>s.t<s.d);for(const s of this.splats)s.t+=dt;this.splats=this.splats.filter(s=>s.t<2.6);
  const h=this.held;if(h){if(h.sizeT>0)h.sizeT-=dt;const up=h.inn?16+h.r*0.35:HOLD+h.r*0.3;h.up+=(up-h.up)*(1-Math.pow(0.0001,dt));if(!h.key){h.x=h.fx;h.y=h.fy-h.up;}}
  this.flying(dt,sp);this.melt(dt);
  /* people */
  const cu=this.cu;if(cu){if(cu.hop>0)cu.hop-=dt;const d=this.hx-cu.x,m=Math.min(Math.abs(d),dt*190*sp);cu.x+=Math.sign(d)*m;}
  for(const b of this.bye){if(b.hop>0)b.hop-=dt;b.x+=dt*150*sp;}this.bye=this.bye.filter(b=>b.x<700+rt.vw.r);
  if(this.ph==='walk'){if(cu&&Math.abs(cu.x-this.hx)<1){this.ph='ask';this.nod=0.3;S.speak(rt,o.parts,o.t.slow||rt.dir.slow);}else hold(0.06);}
  else if(this.ph==='back'){this.w-=dt;if(this.w<=0&&this.tower.length&&this.tower[this.tower.length-1].bad)this.takeOff();if(this.w<-0.35&&!(rt.talkT>0.031)){this.ph='ask';this.act=0;}else hold(0.03);}
  else if(this.ph==='late'){this.w-=dt;if(this.w<=0&&!this.fly.length){if(o.k<o.st.length){const s=o.st[o.k++],b=this.tubs.find(t=>t.w.id===s.w.id),r=s.big===false?RS:RB;this.fly.push({to:'cone',auto:true,w:s.w,big:s.big!==false,r,b,x:b.x+b.wd/2,y:b.y+b.h/2,x0:b.x+b.wd/2,y0:b.y+b.h/2,t:0,v:0,a:0});b.dig(b.ix+b.nx,b.iy+b.ny,0);this.w=0.16;}
    else if(!(rt.talkT>0))this.hand();}}
  else if(this.ph==='cheer'){this.w-=dt;if(this.w<=0)this.hand();}
  else if(this.ph==='hand'){this.w+=dt*1.35;if(this.w>=1){this.ph='bye';this.w=o.late?0.4:o.t.special?2.2:0.95;cu.hold=this.tower.map(b=>Object.assign({},b,{sq:0}));this.tower=[];if(!o.late){cu.hop=0.3;this.nod=0.3;P.bell();for(let i=0;i<(o.t.special?34:9);i++)this.sparks.push(o.t.special?{x:rnd(20,620),y:rnd(50,this.T-20),r:rnd(6,14),t:-i*0.05,d:0.7}:{x:cu.x+rnd(-56,44),y:this.T-66+rnd(-60,50),r:rnd(5,10),t:-i*0.05,d:0.55});
     S.speak(rt,[[cu.f[1],SAY.thanks]].concat(o.t.special?[[LEO,SAY.last]]:[]));if(o.t.special)this.talk=[SAY.last];}else Sound.place();}}
  else if(this.ph==='bye'){if(cu&&!o.late&&cu.hop<=0&&this.w>0.3)cu.hop=0.3;this.w-=dt*sp;if(this.w<=0&&!(rt.talkT>0)){this.bye.push(cu);this.cu=null;this.o=null;this.talk=null;this.ph='gap';this.w=0.25/sp;}}
  else if(!rt.noMore&&(this.ph==='start'||this.ph==='gap')){this.w-=dt;if(this.w<=0){const t=rt.nextTurn();if(t)this.next(t);}}
  this.auto(dt);this.fin.step(dt);};
 g.hand=function(){this.ph='hand';this.w=0;this.lean=0;this.wob=0;Sound.pick();};
 g.flying=function(dt,sp){for(const f of this.fly){
   if(f.to==='tub'){f.t+=dt/0.32;const k=Math.min(1,f.t);f.x=f.x0+(f.b.x+f.b.wd/2-f.x0)*k;f.y=f.y0+(f.b.y+f.b.h*0.55-f.y0)*k-Math.sin(k*3.14)*26;f.sh=1-k*0.6;if(k>=1){f.done=true;Sound.tone(190,0.07,'triangle',0.05);}}
   else if(f.auto&&f.t<1){f.t=Math.min(1,f.t+dt/0.34);const s=this.spot(f.r),k=f.t;f.x=f.x0+(s.x-f.x0)*k;f.y=f.y0+(s.y-26-f.y0)*k-Math.sin(k*3.14)*40;}
   else if(f.to==='cone'){const s=this.spot(f.r);if(f.up==null)f.up=f.y>s.y-12;if(f.up){f.y-=dt*420;if(f.y<s.y-16)f.up=false;}else{f.v+=1700*dt;f.y+=f.v*dt;if(f.y>=s.y){f.y=s.y;f.done=true;this.land(f);if(f.to==='floor')f.done=false;}}}
   else if(f.to==='floor'){f.v+=900*dt;f.y+=f.v*dt;f.x+=f.vx*dt;f.a+=f.dir*dt*5;const y=this.ring+4;if(f.y>=y){f.done=true;this.splats.push({id:f.w.id,x:Math.max(462,Math.min(606,f.x)),y,z:f.r/RB*this.k,t:0});Sound.tone(130,0.16,'triangle',0.14,60);Sound.tone(300,0.06,'square',0.03,120);S.toast(this,'Oops! It fell off.',1.4);}}}
  this.fly=this.fly.filter(f=>!f.done);};
 /* how far the ice cream has melted, 0 to 1: her time, in drips */
 g.warm=function(){const p=S.left(this.rt);return this.ph==='late'?1:p==null||this.ph==='hand'?0:1-p;};
 g.melt=function(dt){const m=this.warm();for(const d of this.drops){d.v+=600*dt;d.y+=d.v*dt;}this.drops=this.drops.filter(d=>d.y<this.ring+6);if(m>0.45&&this.tower.length&&this.ph==='ask'){this.dt=(this.dt||0)+dt*m;if(this.dt>0.7){this.dt=0;const b=pick(this.tower),oy=this.oy();this.drops.push({x:this.cx+rnd(-26,26)*this.k,y:oy+26*this.k,v:0,id:b.w.id});}}};
 /* the example and the checks: the same pull, carry and drop */
 g.auto=function(dt){const rt=this.rt,f=this.fin,o=this.o;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(f.busy()&&f.p&&this.held&&!this.held.inn&&this.held.big!==null){const q=f.p[f.p.length-1];if(!f._end)q[0]=this.spot(this.held.big?RB:RS).x;}/* it follows the sway */
  if(!this.live()||f.busy()||rt.talkT>0||this.held)return;const demo=rt.turn.demo;
  this.act+=dt;if(this.act<(demo?0.5:0.3))return;this.act=0;const st=o.st[o.k];let w=st.w,big=st.big===null?(o.k===0):st.big;
  if(rt.auto&&rt.err&&!demo&&Math.random()<rt.err){if(st.big!==null&&Math.random()<0.4)big=!big;else w=pick(rt.words.filter(q=>q.id!==w.id))||w;}
  const b=this.tubs.find(t=>t.w.id===w.id);if(!b)return;const xa=b.ix+12,xb=b.ix+b.nx*2-12,y0=b.iy+b.ny*2*0.42,pts=[[xa,y0,0.08]];let len=0,x=xa,y=y0,i=0;const need=big?PULL_B+6:PULL_S+6;
  while(len<need){const to=x===xa?xb:xa,d=Math.min(Math.abs(to-x),need-len);x+=Math.sign(to-x)*d;len+=d;pts.push([x,y,0]);if(len<need&&i<3){y+=13;len+=13;pts.push([x,y,0]);}i++;}
  pts[pts.length-1][2]=demo?0.35:0.08;const r=big?RB:RS,s=this.spot(r),up=HOLD+r*0.3;pts.push([s.x-30,s.y-26+up,0],[s.x,s.y-26+up,demo?0.45:0.18]);f.go(pts,null,demo?210:460);};

 /* ---------- the picture ---------- */
 const cone=(c,x,y,z)=>{const im=pic(S.card('cone'));if(!im)return;c.imageSmoothingEnabled=z%1!==0;c.drawImage(im,x-23.5*z,y-6.7*z,48*z,48*z);c.imageSmoothingEnabled=false;};
 /* the count in the top bar: ice creams */
 g.countPic=(c,x,y)=>{const im=pic(S.card('cone'));if(im){c.imageSmoothingEnabled=true;c.drawImage(im,x-1,y+4,20,20);c.imageSmoothingEnabled=false;}const b=ball('strawberry',RS);c.imageSmoothingEnabled=true;c.drawImage(b.cv,x+2.4,y-1,13,11.5);c.imageSmoothingEnabled=false;};
 /* a cone with everything on it; (x, y) is the opening, z its size, tw the balls with where they are */
 g.tall=function(c,tw,pos,x,y,z,m){c.save();c.translate(x,y);c.scale(z,z);cone(c,0,0,3);
  tw.forEach((b,i)=>{const q=pos[i],sq=b.sq>0?Math.sin(b.sq/0.32*3.14):0;drawBall(c,b.w.id,q[0]+(b.bad?Math.sin(this.rt.t*40)*2:0),q[1],b.r,sq,i?(q[0]-pos[i-1][0])*0.006:0);
   if(!i&&!b.big){c.save();c.beginPath();c.moveTo(-50,-2);c.lineTo(-38,0);c.quadraticCurveTo(-30,15,0,16);c.quadraticCurveTo(30,15,38,0);c.lineTo(50,-2);c.lineTo(50,120);c.lineTo(-50,120);c.closePath();c.clip();cone(c,0,0,3);c.restore();}
   if(m>0.08){const T=TASTE[b.w.id];[[-0.62,1],[0.12,0.7],[0.66,0.86]].forEach((d,j)=>{const l=Math.round((m-0.08)*(16+14*hash(i,j+3))*d[1]/2)*2;if(l<3)return;const dx=Math.round((q[0]+d[0]*b.r)/2)*2,dy=Math.round((q[1]+b.r*(0.76-Math.abs(d[0])*0.16))/2)*2;step(c,dx-4,dy-2,8,l+4,INK);R(c,dx-2,dy-4,4,l+4,T[3]);R(c,dx-2,dy-4,1.5,l+2,T[4]);});}});
  c.restore();};
 g.person=function(c,o,face){const im=pic(F+'char-'+o.f[0]+'-walk.png');if(!im)return;const w=P.walkFrame(o,face),x=Math.round(o.x)-72,y=this.T-134-L.hopY(o.hop)*2;c.imageSmoothingEnabled=false;c.drawImage(im,w.fr*48,w.row*64,48,64,x,y,144,192);
  if(o.hold){const s=this.hands(o);if(face===2)s.x=o.x+34;this.tall(c,o.hold,this.still(o.hold),s.x,s.y,s.z,0);}};
 g.hands=function(o){return {x:o.x-36,y:this.T-42-L.hopY(o.hop)*2,z:0.38};};
 g.still=function(tw){let y=0,x=0,p=0;return tw.map(b=>{y-=p?0.57*(p+b.r):b.r*0.62;p=b.r;x+=b.off;return [x,y];});};
 /* the freezer and the counter beside it: white enamel, a steel edge, a cold blue well for the tubs, a pink front */
 g.box=function(c){const l=-Math.ceil(this.rt.vw.l)-2,W=Math.ceil(this.rt.vw.W)+4,T=this.T,Fr=this.F,b=Math.ceil(this.fl+this.rt.vw.bot)+2;
  c.globalAlpha=0.3;R(c,l,T-4,W,4,'#1a0c05');c.globalAlpha=1;R(c,l,T-1,W,b-T,INK);R(c,l,T+1,W,Fr-T,'#efe6da');R(c,l,T+1,W,2,'#ffffff');
  /* the counter on the right: pale stone with a few flecks */
  for(let i=0;i<46;i++){const x=446+hash(i,3)*(196+this.rt.vw.r),y=T+6+hash(i,9)*(Fr-T-12);R(c,Math.round(x),Math.round(y),i%3?2:4,2,i%2?'#dccfbf':'#fbf6ee');}
  /* the well */
  step(c,4,T+2,440,Fr-T-3,INK);step(c,6,T+4,436,Fr-T-7,'#8fa9b4');R(c,8,T+4,432,2,'#e8f4f6');R(c,8,Fr-6,432,2,'#5f7a86');R(c,9,T+6,430,Fr-T-12,'#2f4a57');R(c,9,T+6,430,3,'#1d323d');
  /* the front */
  R(c,l,Fr,W,2,'#ffffff');R(c,l,Fr+2,W,5,'#d5c9bb');R(c,l,Fr+7,W,2,INK);const top=Fr+9;if(b>top){R(c,l,top,W,b-top,'#ec9ab6');R(c,l,top,W,3,'#c96f90');
   if(b-top>16){const h=Math.min(this.fl-top-10,86);for(let x=-124;x<770;x+=128){step(c,x,top+8,118,h,'#c96f90');step(c,x+2,top+10,114,h-4,'#f8c3d3');step(c,x+2,top+12,114,h-6,'#f3adc3');R(c,x+8,top+14,3,Math.max(4,h-14),'#fbd9e3');}}}};
 g.tub=function(c,b){const x=b.x,y=b.y;b.paint();step(c,x-1,y-1,b.wd+2,b.h+2,'#16262e');step(c,x,y,b.wd,b.h,'#c5d3d8');R(c,x+2,y,b.wd-4,2,'#ffffff');R(c,x,y+2,2,b.h-4,'#eef6f7');R(c,x+b.wd-2,y+2,2,b.h-4,'#8b9fa8');R(c,x+2,y+b.h-2,b.wd-4,2,'#7a8f99');
  R(c,b.ix-2,b.iy-9,b.nx*2+4,b.ny*2+11,'#46606c');R(c,b.ix-2,b.iy-9,b.nx*2+4,3,'#2d424c');c.imageSmoothingEnabled=false;c.drawImage(b.cv,b.ix,b.iy,b.nx*2,b.ny*2);R(c,b.ix-2,b.iy,2,b.ny*2,'#7f96a0');};
 /* its flavour, on a little sign stuck in at the back */
 g.sign=function(c,b){const x=Math.round(b.x+b.wd/2),y=this.T-31;R(c,x-3,y+40,6,17,INK);R(c,x-2,y+40,4,16,'#d9a868');panel(c,x-25,y,50,46,'#fff8ea');const im=pic(S.card(b.w.id));if(im)c.drawImage(im,x-21,y+1,42,42);};
 /* Leo's scoop, under the ball in her hand */
 g.tool=function(c,x,y,r,len){const w=Math.round(r*0.86/2)*2,y1=Math.round(y+r*0.62);step(c,x-5,y1+10,10,len+34,INK);R(c,x-3,y1+12,6,12,'#b9c6cd');R(c,x-3,y1+12,2,12,'#f4fafb');step(c,x-7,y1+22,14,len+22,INK);step(c,x-5,y1+24,10,len+18,'#e0597f');R(c,x-3,y1+26,2,len+12,'#ffa9c1');
  for(let i=0;i<7;i++){const k=Math.sqrt(Math.max(0,1-(i/7)*(i/7))),q=Math.round((w+4)*k/2)*2;R(c,x-q-2,y1+i*2,q*2+4,2.4,INK);if(i<6){R(c,x-q,y1+i*2,q*2,2.4,i<2?'#dfe8ec':i<4?'#aebcc4':'#7f8f99');R(c,x-q,y1+i*2,Math.max(2,q*0.5),2.4,i<4?'#ffffff':'#c3d0d6');}}};
 const dots=(c,x,y,r,col,n)=>{for(let i=0;i<n;i++){const a=i/n*6.283;R(c,Math.round(x+Math.cos(a)*r)-1.5,Math.round(y+Math.sin(a)*r)-1.5,3,3,col);}};
 /* the order, said by Leo: one line for every scoop, ticked when it sits on the cone */
 g.bubble=function(c){const rt=this.rt,o=this.o,k=this.talk,shown=!!k||(o&&(rt.written(o.t)||o.late)),fs=14,p=k?null:S.left(rt),hasF=p!=null&&!o.late,px=hasF?20:0,ls=[];
  if(shown)(k||o.units).forEach((u,i)=>{const done=!k&&i<o.k,max=244-px-(i?done?30:16:done?48:34),ws=u.split(' ');let cut=[u];/* too long: two even lines */if(textW(c,u,fs)>max){let bw=1e9;for(let j=1;j<ws.length;j++){const a=ws.slice(0,j).join(' '),b=ws.slice(j).join(' '),m=Math.max(textW(c,a,fs),textW(c,b,fs));if(m<bw){bw=m;cut=[a,b];}}}cut.forEach((s,j)=>ls.push({s,done,tick:done&&j===cut.length-1,now:!k&&i===o.k&&o.units.length>1}));});
  rt.bubbles[shown?'text':'listen']=(rt.bubbles[shown?'text':'listen']|0)+1;const w=shown?Math.max(...ls.map((q,i)=>textW(c,q.s,fs)+(q.tick?14:0)+(i?16:34)))+px:hasF?52:30,h=shown?10+ls.length*17:27,x=Math.round(Math.max(6-rt.vw.l,300-w)),y=Math.round(Math.max(43,this.T-(shown?118:104)-Math.max(0,ls.length-3)*12)),ty=y+Math.min(h-14,h/2);
  panel(c,x,y,w,h,'#ffffff');for(let i=0;i<5;i++){R(c,x+w+i-0.5,ty-6+i,1.2,12-2*i,INK);if(i<4)R(c,x+w+i-1,ty-4.5+i,1.2,9-2*i,'#fff');}
  if(hasF)P.face(c,x+8+P.faceX(p,rt.t),y+6,p,15/13);P.speaker(c,x+w-17,y+8,rt.speaking>0,rt.t);ls.forEach((q,i)=>{const yy=y+13+i*17;text(c,q.s,x+8+px,yy,fs,q.done?'#8f8375':INK);if(q.tick)P.tick(c,x+10+px+textW(c,q.s,fs),yy-5,1.4,'#2f9e68');});};
 /* the painting is a kitchen: its own shelf of jars goes on where the pans and the bread hang */
 g.shelf=function(q){const im=pic(ROOM);if(!im)return;const dy=-S.shift(this.rt,46),h=113;q.save();q.beginPath();[[439,-1],[594,-1],[598,45],[602,72],[608,113],[439,113]].forEach((a,i)=>q[i?'lineTo':'moveTo'](a[0],a[1]+dy));q.clip();/* up to the curtain */q.save();q.translate(878,0);q.scale(-1,1);q.drawImage(im,352,0,87,h,352,dy,87,h);q.restore();q.drawImage(im,352,0,75,h,526,dy,75,h);q.drawImage(im,432,0,7,h,601,dy,7,h);q.restore();};
 g.draw=function(c,t){const rt=this.rt,o=this.o,T=this.T,h=this.held;S.back(this,c,ROOM,{y:46,over:q=>this.shelf(q)});
  /* Leo behind his freezer, the customer behind the counter */
  S.host(c,'passer-bo',352,T+29-L.hopY(this.nod)*2,3,{talk:rt.speaking>0,t});
  for(const b of this.bye)this.person(c,b,2);if(this.cu)this.person(c,this.cu,0);
  this.box(c);for(const b of this.tubs)this.tub(c,b);const nx=this.show()?this.tubs.find(b=>b.w.id===o.st[o.k].w.id):null;
  if(nx){c.globalAlpha=0.6+0.4*Math.sin(t*6);c.strokeStyle=GOLD;c.lineWidth=4;c.strokeRect(nx.x+1,nx.y+1,nx.wd-2,nx.h-2);c.lineWidth=1;c.globalAlpha=1;}
  for(const b of this.tubs)this.sign(c,b);if(nx){const s=o.st[o.k];P.map(c,['#########','.#######.','..#####..','...###...','....#....'],nx.x+nx.wd/2-13.5,T-52+Math.sin(t*6)*3,3,INK);P.map(c,['#######','.#####.','..###..','...#...'],nx.x+nx.wd/2-10.5,T-51+Math.sin(t*6)*3,3,GOLD);if(s.big!==null)plate(c,size(s.big),nx.x+nx.wd/2,nx.y+nx.h-28,{z:16,h:23,fill:GOLD,foot:'#d99a1c'});}
  /* the steel ring in the counter, and the cone in it */
  const cx=this.cx,ry=this.ring,oy=this.oy(),k=this.k,ring=(a,b,f)=>{c.fillStyle=f;for(let i=-b;i<b;i+=2){const w=Math.round(a*Math.sqrt(Math.max(0,1-(i+1)*(i+1)/(b*b)))/2)*2;c.fillRect(cx-w,ry+i,w*2,2.3);}};
  S.blob(c,cx+5,ry+18,54,0.24);const at=(dy,f)=>{c.save();c.translate(0,dy);f();c.restore();};at(14,()=>{ring(46,11,INK);ring(44,9,'#8fa1ab');});at(12,()=>ring(44,9,'#dfe9ed'));for(let i=13;i>=0;i--)at(i,()=>ring(36,10,i>12||i===0?INK:'#9fb0b9'));
  R(c,cx-34,ry+3,5,11,'#eef5f7');R(c,cx-27,ry+6,4,12,'#c4d1d7');R(c,cx+24,ry+5,8,10,'#74868f');ring(34,9,'#eef5f7');ring(28,7,INK);ring(26,6,'#22323b');
  for(const s of this.splats){const p=puddle(s.id);c.globalAlpha=Math.min(1,(2.6-s.t)*2);const q=Math.min(1,s.t*9);c.drawImage(p,s.x-48*s.z*q,s.y-14*s.z,96*s.z*q,38*s.z);c.globalAlpha=1;}
  const m=this.warm();if(o&&this.ph!=='bye'&&this.ph!=='gap'&&this.ph!=='hand'){const pos=this.stack();c.save();c.beginPath();c.rect(-rt.vw.l,-20,rt.vw.W,ry+20);c.ellipse(cx,ry-0.5,26,6,0,0,7);c.clip();this.tall(c,this.tower,pos,cx,oy,k,m);c.restore();
   this.tower.forEach((b,i)=>{if(b.tick>0){const x=cx+(pos[i][0]+b.r+6)*k,y=oy+pos[i][1]*k-9;step(c,x,y,20,19,INK);step(c,x+1.5,y+1.5,17,16,'#2f9e68');P.tick(c,x+3.5,y+5,1.8,'#fff');}});}
  for(const d of this.drops)step(c,d.x-3,d.y-4,6,8,(TASTE[d.id]||[])[2]);
  /* where the ball in her hand would land */
  if(h&&h.big!==null&&!h.inn){const r=h.big?RB:RS,s=this.spot(r),off=Math.abs(h.x-s.x),low=(this.tower.length?this.tower[this.tower.length-1].r:46);if(off<(r+low)*0.92*k&&h.y<oy+34){const ok=off<=this.tol(r),col=ok?'#ffffff':'#ff6a55';for(let y=h.y+r*k+6;y<s.y-r*k;y+=9)R(c,Math.round(h.x)-1.5,y,3,5,col);if(h.y<s.y-10){dots(c,h.x,s.y+1,r*k,INK,26);dots(c,h.x,s.y,r*k,col,26);}}}
  for(const f of this.fly)drawBall(c,f.w.id,f.x,f.y,Math.max(8,f.r*(f.sh||1)*k),0,f.a||0);
  if(this.ph==='hand'&&this.cu){const e=x=>x<0?0:x>1?1:x*x*(3-2*x),a=e(this.w/0.35),b=e((this.w-0.3)/0.7),s=this.hands(this.cu),x=cx+(s.x-cx)*b,y=oy-46*a*(1-b)+(s.y-oy)*b-Math.sin(b*3.14)*22,z=k+(s.z-k)*b;c.save();if(b<0.06){/* still on its way out of the holder */c.beginPath();c.rect(-rt.vw.l,-20,rt.vw.W,ry+20);c.ellipse(cx,ry-0.5,26,6,0,0,7);c.clip();}this.tall(c,this.tower,this.still(this.tower),x,y,z,0);c.restore();}
  for(const s of this.sparks)if(s.t>0)spark(c,s.x,s.y,s.r*Math.sin(s.t/s.d*3.14));
  if(o&&(this.talk||this.ph==='ask'||this.ph==='late'||this.ph==='back'))this.bubble(c);
  if(h){const pop=h.sizeT>0?Math.sin(h.sizeT/0.25*3.14)*5:0,r=(h.r+pop)*k;if(!h.key)this.tool(c,Math.round(h.x),h.y,r,Math.max(0,Math.round(h.up-26)));else S.blob(c,h.x,h.y+r+6,r*0.8,0.3);drawBall(c,h.w.id,h.x,h.y,r,0,h.inn?Math.sin(h.len*0.06)*0.12:0);
   /* how big it is: rings for small and big, and the word when it snaps */
   if(h.inn&&h.big!==true){dots(c,h.x,h.y,(h.big===null?RS:RB)*k+2,INK,30);dots(c,h.x,h.y-1,(h.big===null?RS:RB)*k+2,'#fff8d6',30);}
   if(this.sized&&h.big!==null&&h.x<436)plate(c,size(h.big),Math.round(h.x+r+30),Math.round(h.y-14-pop),{z:h.big?19:16,h:h.big?28:23,pad:16,fill:h.big?GOLD:'#fff8d6',foot:h.big?'#d99a1c':undefined});}
  S.toastDraw(c,this,224,this.F-34);this.fin.draw(c);};
 function spark(c,x,y,r){if(r<=0.5)return;c.fillStyle='#fff6c8';c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,q=i%2?r*0.28:r;c[i?'lineTo':'moveTo'](x+Math.sin(a)*q,y-Math.cos(a)*q);}c.closePath();c.fill();}
 /* every line this game can say, for the voice list (game/tools/minigame-lines.js) */
 g.allLines=function(){const out=[],add=(s,v)=>out.push([v||LEO,s]),T=Object.keys(TASTE);T.forEach(a=>{add(SAY.one(a));add(SAY.first(a));add(SAY.then(a));add(SAY.oh(a));add(SAY.wantFirst(a));add(SAY.wantThen(a));[true,false].forEach(b=>{add(SAY.scoop(b,a));add(SAY.top(b,a));});
   T.forEach(b=>{if(b===a)return;add(SAY.two(a,b));T.forEach(d=>{if(d!==a&&d!==b)add(SAY.three(a,b,d));});});});
  [true,false].forEach(b=>{add(SAY.ohSize(b));add(SAY.want(b));});add(SAY.last);Array.from(new Set(FOLK.map(f=>f[1]))).forEach(v=>add(SAY.thanks,v));return out;};
 return g;
});
})();
