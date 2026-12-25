/* EnglishTown fun break: Polishing (October, Old Bian's mat in Jade Lane, days 16 to 26). Plan: plans/10-october/mini-games.md.
   His work table from above. A rough green ring lies in the middle. She takes a pinch of wet sand from the bowl and lets it fall on the
   ring, then rubs slow, even circles along it with her finger. Jade can't be cut or scratched: it is only asked, for a long time, with
   sand and water (history.md). Where she rubs slowly the dull stone turns to deep green glass under her finger, and a quiet tune plays,
   one note after the other, as long as her circles are even. Too fast throws the sand about and leaves a dull patch, and Old Bian says
   "Hm."; slow rubbing takes the dull patch away again. Sand that waits too long dries. After five pinches the bowl is empty: he wipes the
   ring with the cloth and holds it up on its cord against the light.
   No clock, no hearts, no failing, no English test (the fun frame, fun.js). The score is the shine, 0 to 100: how bright and how even the
   ring is, and how calm her circles were. Fast never helps. Every visit has another ring (colour, veins, width). Levels: the stone gets
   harder and wants slower hands. If she does nothing, Old Bian polishes it himself and the round ends.
   The ring is worked out here, pixel by pixel (Jade); the table, bowls, cloth and hands are tools/draft/ying/polishing.py.
   Parts of this file: the jade, what he says, the round, her finger, the sand, the look, the card at the end.
   Needs minigames.js, parts.js, stage.js and fun.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{Sound,pic}=L,{R,step,text,textW,panel,wood,INK,GOLD}=P;
const A='assets/october/item-polishing-',BIAN='bian',FACE='assets/characters/face-ying-bian.png',TAU=Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mixc=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),hex=s=>[0,2,4].map(i=>parseInt(s.substr(i,2),16)),ramp=s=>s.split(' ').map(hex),smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};

/* ---------- the jade ---------- */
const NS=90; /* pieces round the ring, each with its own polish, sand and dullness */
const RAW='3a3d38 4d534a 62695d 787f70 8f9583 a7ab98 bfc0ad d6d5c4 e8e6d8';
/* ramp: from the deep shade to the light of the polished stone; vein: the colour of its clouds; ri: how wide the hole is */
const KINDS=[
 {ramp:'0c2f29 12463a 1a5c49 26755a 378e6c 52a881 71bf97 95d3af bae4c8 dcf3de f5fdf0',vein:'dff2cf',ri:0.36,seed:3,v:1.0},
 {ramp:'0a241f 0f362c 164a38 1f5f44 2d7752 449064 63a97a 88c096 b0d6b4 d6ebd2 f2fbea',vein:'0a2a26',ri:0.42,seed:11,v:0.9},
 {ramp:'5e5a3a 7d784c 9a9562 b4af7c c8c494 d8d5ac e4e2c0 eeecd2 f6f4e2 fbfaee fffef8',vein:'c98a3c',ri:0.38,seed:23,v:0.8},
 {ramp:'0e3030 154643 1f5e58 2d766d 418f82 5da896 7fbfab a3d4bf c6e6d4 e2f4e8 f7fdf8',vein:'eef6e6',ri:0.32,seed:37,v:1.1},
 {ramp:'20350f 304c17 446421 5b7d2f 759643 92ae5e afc47e c9d79f dfe7c0 f0f4dc fcfdf2',vein:'8a4a1e',ri:0.40,seed:51,v:0.9},
 {ramp:'16322c 23493f 336253 477b68 5f947e 7bac96 9ac2ae b8d5c5 d3e6da e9f3ec fafdfa',vein:'2c5d58',ri:0.35,seed:67,v:1.2}];
const h2=(x,y,s)=>{const n=Math.sin(x*127.1+y*311.7+s*74.7)*43758.5453;return n-Math.floor(n);};
const noise=(x,y,s)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),a=h2(i,j,s),b=h2(i+1,j,s),c=h2(i,j+1,s),d=h2(i+1,j+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;};
const fbm=(x,y,s,o)=>{let a=0,k=0.5,n=0;for(let i=0;i<(o||4);i++){a+=k*noise(x,y,s+i*7);n+=k;x*=2.03;y*=2.03;k*=0.5;}return a/n;};
const VT=20,QT=9;
function Jade(kind,ro){const K=KINDS[kind],ri=this.ri=Math.round(ro*K.ri);this.ro=ro;this.kind=kind;this.rm=(ro+ri)/2;const N=this.N=ro*2+6,c=N/2;
 this.p=new Float32Array(NS);this.d=new Float32Array(NS);this.s=new Float32Array(NS);this.wet=1;this.back=0;
 const at=[],seg=[],fr=[],nx=[],ny=[],nz=[],tr=[],tp=[],th=[],vc=[],gr=[],gs=[],st=[],ed=[],cl=[];const sd=K.seed;
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const X=x+0.5-c,Y=y+0.5-c,r=Math.hypot(X,Y);if(r>ro||r<ri)continue;const a=Math.atan2(Y,X),t=(r-ri)/(ro-ri),w=2*t-1,q=((a+TAU)%TAU)/TAU*NS;
  at.push(y*N+x);seg.push(Math.floor(q)%NS);fr.push(q-Math.floor(q));
  /* the shape: flat in the middle, rounded to both edges */
  const e=Math.sign(w)*Math.pow(Math.abs(w),3.2)*1.5,l=Math.hypot(e,1),ca=X/r,sa=Y/r;nx.push(ca*e/l);ny.push(sa*e/l);nz.push(1/l);
  const dif=ca*e/l*-0.46+sa*e/l*-0.66+0.60/l;
  /* rough: saw marks, pits and bumps, chalky */
  const g=fbm(X/5.5+40,Y/5.5+9,sd,3),pit=noise(X/2.6+8,Y/2.6,sd+4),saw=Math.sin((X*0.8+Y*0.5)*0.55+3*fbm(X/20,Y/20,sd+2,2));
  tr.push(0.14+0.62*dif+0.50*(g-0.5)+0.10*(pit>0.78?-1.3:pit<0.2?0.7:0)+0.035*saw);
  /* polished: clouds and veins inside, light coming through on the far side */
  const wx=fbm(X/44+3,Y/44+7,sd+8,2)*2.2,wy=fbm(X/44+13,Y/44+1,sd+9,2)*2.2,cloud=fbm(X/34+wx,Y/34+wy,sd+10,3),fine=fbm(X/11+wx,Y/11+wy,sd+14,3),vein=Math.abs(fbm(X/50+wx*0.6+0.3*fine,Y/50+wy*0.6,sd+20,4)-0.49),thin=smooth(0.42,0.6,noise(X/21+5,Y/21,sd+25));
  const thr=clamp((X*0.5+Y*0.72)/ro,-1,1);cl.push(cloud);
  tp.push(0.30+0.26*(dif-0.55)+0.40*(cloud-0.5)+0.09*(fine-0.5)+0.15*thr*(1-Math.abs(w)*0.4)+(vein<0.010*K.v*thin?0.07:0)+(r>ro-2.4&&r<=ro-1&&X+Y<ro*0.5?0.18:0)+(r<ri+2.6&&r>=ri+1&&X+Y>0?0.20:0));
  vc.push(vein<0.007*K.v*thin?2:cloud>0.61&&fine>0.47?1:0);
  th.push(fbm(X/9,Y/9,sd+30,3));gr.push(h2(x,y,sd+31)*0.7+0.3*noise(X/3,Y/3,sd+32)+Math.abs(w)*0.16);gs.push(Math.floor(h2(x,y,sd+33)*4));st.push(noise(r*0.9,a*2.4+20,sd+34));ed.push(r>ro-1||r<ri+1?1:0);}
 const f=o=>Float32Array.from(o);Object.assign(this,{at:Int32Array.from(at),seg:Uint8Array.from(seg),fr:f(fr),nx:f(nx),ny:f(ny),nz:f(nz),tr:f(tr),tp:f(tp),th:f(th),vc:Uint8Array.from(vc),gr:f(gr),gs:Uint8Array.from(gs),st:f(st),ed:Uint8Array.from(ed),cl:f(cl)});
 /* every colour it can have: from dull to polished in steps, plain, clouded and veined */
 const raw=ramp(RAW),J=ramp(K.ramp),V=hex(K.vein),look=(r,k)=>{const x=clamp(k,0,1)*(r.length-1),i=Math.min(r.length-2,Math.floor(x));return mixc(r[i],r[i+1],x-i);},u=q=>(255<<24|q[2]<<16|q[1]<<8|q[0])>>>0;
 this.pal=new Uint32Array(3*(QT+1)*(VT+1));const mid=J[4];for(let v=0;v<3;v++)for(let q=0;q<=QT;q++)for(let i=0;i<=VT;i++){const k=i/VT,a=mixc(look(raw,k),mid,0.10),b=mixc(look(J,k),V,[0,0.16,0.42][v]*(1-k*0.5));this.pal[(v*(QT+1)+q)*(VT+1)+i]=u(mixc(a,b,q/QT).map(Math.round));}
 this.sand=Uint32Array.from(ramp('6b5136 86683f a5835a c2a47a a88f6c c4ae88 dccba6 efe4c8').map(u));this.edge=[hex('2a302a'),mixc(J[0],[16,18,20],0.3)];
 this.cv=document.createElement('canvas');this.cv.width=this.cv.height=N;this.q=this.cv.getContext('2d');this.im=this.q.createImageData(N,N);this.px=new Uint32Array(this.im.data.buffer);
 this.edgeP=new Uint32Array(QT+1);for(let q=0;q<=QT;q++)this.edgeP[q]=u(mixc(this.edge[0],this.edge[1],q/QT).map(Math.round));}
Jade.prototype.mean=function(k){let s=0;for(let i=0;i<NS;i++)s+=this[k][i];return s/NS;};
Jade.prototype.paint=function(t){const {at,seg,fr,nx,ny,nz,tr,tp,th,vc,gr,gs,st,ed,cl,px,pal,sand,edgeP,p,d,s}=this,B=this.back,sw=Math.sin(t*0.45),hx=-0.36+0.12*sw,hy=-0.50+0.07*Math.cos(t*0.37),hz=Math.sqrt(1-hx*hx-hy*hy),bx=0.40+0.1*sw,by=0.55,bz=Math.sqrt(1-bx*bx-by*by),band=(t*0.11%1)*2.6-1.3,ro=this.ro,N=this.N,W=VT+1,wet=this.wet>0.35?0:4;
 for(let i=0;i<at.length;i++){const a=seg[i],b=a+1===NS?0:a+1,f=fr[i],u=s[a]+(s[b]-s[a])*f;
  if(u>0.02&&gr[i]<u*0.86&&!ed[i]){px[at[i]]=sand[gs[i]+wet];continue;}
  const po=p[a]+(p[b]-p[a])*f,du=d[a]+(d[b]-d[a])*f;let q=po*1.34-0.34*th[i];if(du>0.02){const z=du*(0.35+st[i]);q-=z>0.18?z*0.8:0;}q=q<0?0:q>1?1:q;const Q=Math.round(q*QT);
  if(ed[i]){px[at[i]]=edgeP[Q];continue;}
  let v=tr[i];if(Q){const h=nx[i]*hx+ny[i]*hy+nz[i]*hz,g=nx[i]*bx+ny[i]*by+nz[i]*bz;let w=tp[i];
   w+=h>0.992?0.55:h>0.978?0.30:h>0.955?0.10:0;if(g>0.985)w+=0.10;
   /* a slow band of light that slides over the whole stone */
   const y=at[i]/N|0,x=at[i]-y*N,e=Math.abs((x*0.8+y*0.6)/ro-1.4-band);if(e<0.05)w+=0.15;else if(e<0.10)w+=0.06;
   if(B)w+=B*(0.20+0.36*(cl[i]-0.40)+0.10*nz[i]);const k=Q/QT;v+=(w*(0.72+0.28*k)-v)*k;}
  if(du>0.06&&st[i]>0.55)v+=du*0.12;
  px[at[i]]=pal[(vc[i]*(QT+1)+Q)*W+(v<=0?0:v>=1?VT:Math.round(v*VT))];}
 this.q.putImageData(this.im,0,0);return this.cv;};

/* ---------- what he says ---------- */
const SAY={start:'Sit. First, take some wet sand.',rub:'Now go round and round. Slowly.',hm:'Hm.',slow:'Slowly. The stone has time.',sand:'It needs more sand.',dry:'The sand is dry. Take some more.',half:'Ah. The stone is waking up.',last:"That's the last of the sand.",more:'Here. Take some more. No hurry.',help:'Like this. Very slowly.',cloth:'Good. Now the cloth.',
 great:'Look at that! This one is worth two hens.',good:'Good. I can sell this one for a hen.',ok:'Hm. Maybe for half a hen.'};
const LV=[null,{hi:300,gain:0.170},{hi:260,gain:0.155},{hi:220,gain:0.145}],PINCH=34,TUNE=[0,2,4,7,9,7,12,9,7,4,9,7,4,2,0,2,4,7,12,14,12,9,7,4],NOTE=n=>293.66*Math.pow(2,n/12);
let lastKind=-1;
const X0=320,PY=236,RO=96; /* where the ring lies in the painting */
MiniGames.titles.polishing='Polishing';
MiniGames.register('polishing',function(){
 const g={view:{minH:288},voice:BIAN,controls:'tap',calm:true,cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:'POLISHING',card:{host:'Old Bian',face:FACE,goal:'Take wet sand. Polish the ring slowly.'}};
 g.makeWords=function(list,ctx,opts){this.level=clamp((opts&&opts.level)|0||1,1,3);return [];};
 g.init=function(rt){this.rt=rt;MiniGames.fun(rt,this,{better:'more',label:'Shine',unit:s=>'Shine '+s});this.frame(rt);S.preload([A+'table.png',A+'bowl.png',A+'water.png',A+'cloth.png',A+'pad.png',A+'hands.png',A+'pinch.png',FACE]);
  let k;do{k=Math.floor(Math.random()*KINDS.length);}while(k===lastKind);lastKind=k;this.ring=new Jade(k,RO);this.lv=LV[this.level];this.fin=new S.Finger(this);
  this.fx=[];this.talk=null;this.pinches=5;this.carry=null;this.hold=null;this.pad={a:-Math.PI/2,r:this.ring.rm,on:0,v:0,dir:1};this.idle=0;this.fast=0;this.hmT=0;this.hms=0;this.tot=0;this.ok=0;this.lap=0;this.note=0;this.tick=0;this.took=0;this.rubbed=0;this.dryT=0;this.lead=0;this.leadA=0;this.help=false;this.told={};this.own=0;this.over=false;this.seq=0;this.glow=0;
  this.to('play');this.onView(rt.vw);};
 g.begin=function(){this.say(SAY.start,4);};
 g.onView=function(){this.dy=-S.shift(this.rt,70);this.cy=PY+this.dy;this.bowl={x:104,y:262+this.dy};this._back=null;};
 g.frame=function(rt){const pr=Object.getPrototypeOf(rt),me=this;rt.drawView=function(){const o=P.hud;P.hud=(c,r)=>me.hud(c,r,o);try{pr.drawView.call(this);}finally{P.hud=o;}};rt.drawResult=c=>me.result(c);rt.plan=()=>({n:5,done:5-me.pinches,open:0});};
 g.say=function(s,t){this.talk={s,t:t||3};S.speak(this.rt,[[BIAN,s]]);};
 g.once=function(k,t){if(this.told[k])return false;this.told[k]=1;this.say(SAY[k],t);return true;};
 g.onHear=function(){this.say(this.talk?this.talk.s:this.sandy()?SAY.rub:SAY.start,3);};
 g.onHint=function(){if(this.ph!=='play')return;if(this.sandy()){this.lead=5;this.leadA=this.pad.a;this.say(SAY.rub,2.6);}else{this.idle=Math.max(this.idle,3);this.took=Math.min(this.took,0);this.say(SAY.sand,2.6);}};
 g.to=function(ph){this.ph=ph;this.t0=0;};
 g.sandy=function(){return this.ring.mean('s')>0.05;};

 /* ---------- her finger ---------- */
 const polar=(x,y,cy)=>[Math.atan2(y-cy,x-X0),Math.hypot(x-X0,y-cy)],wrap=a=>{while(a>Math.PI)a-=TAU;while(a<-Math.PI)a+=TAU;return a;};
 g.inBowl=function(x,y){return ((x-this.bowl.x)/76)**2+((y-this.bowl.y)/60)**2<1;};
 g.onDown=function(x,y){if(this.ph!=='play')return false;this.idle=0;this.help=false;const [a,r]=polar(x,y,this.cy);
  if(this.inBowl(x,y)){if(this.pinches<=0||this.carry)return false;this.take(x,y);return true;}
  if(r<RO+34&&r>7&&!this.carry){const p=this.pad;this.hold={x,y};if(p.on<=0){p.a=a;p.r=clamp(r,this.ring.ri+15,RO-15);p.v=0;}this.spin=0;return true;}
  return false;};
 g.onMove=function(x,y){this.idle=0;if(this.carry&&!this.carry.auto){this.carry.x=x;this.carry.y=y;this.carry.far=Math.max(this.carry.far,Math.hypot(x-this.carry.x0,y-this.carry.y0));}else if(this.hold){this.hold.x=x;this.hold.y=y;}};
 g.onUp=function(x,y,cancel){const c=this.carry;if(c&&!c.auto){const q=this.drop();if(cancel){this.pinches++;this.carry=null;}
    else if(c.far<16){c.auto=0.01;}/* a tap on the bowl: the pinch goes round by itself */
    else if(this.overRing(q.x,q.y)){this.pour(q,c.m,12);this.carry=null;}
    else if(c.m>0.9){this.pinches++;this.carry=null;Sound.tone(200,0.12,'sine',0.03);}else this.carry=null;}
  this.hold=null;};
 g.take=function(x,y){this.pinches--;this.took++;this.carry={x,y,x0:x,y0:y,m:1,far:0,up:0,auto:0};this.hiss(0.10,0.035,1700);Sound.tone(180,0.10,'sine',0.03,130);this.puff(this.bowl.x,this.bowl.y-4,9);};
 /* where the sand falls from her fingertips: the hand floats above her finger so she sees it land */
 g.drop=function(){const c=this.carry,u=c.auto?0:S.holdY()*c.up;return {x:c.x,y:c.y-u+7};};
 g.overRing=function(x,y){const [,r]=polar(x,y,this.cy);return r>this.ring.ri-9&&r<RO+9;};
 g.targets=function(){if(this.ph!=='play')return [];const o=[];if(this.pinches>0&&!this.carry)o.push({id:'bowl',x:this.bowl.x-60,y:this.bowl.y-46,w:120,h:92});o.push({id:'ring',x:X0-RO,y:this.cy-RO,w:RO*2,h:RO*2});return o;};
 g.pick=function(id){if(this.ph!=='play')return;this.idle=0;this.help=false;if(id==='bowl'&&this.pinches>0&&!this.carry){this.take(this.bowl.x,this.bowl.y);this.carry.auto=0.01;}else if(id==='ring')this.spin=1.2;};

 /* ---------- the sand ---------- */
 g.pour=function(q,m,wide){const [a]=polar(q.x,q.y,this.cy),c=Math.round(((a+TAU)%TAU)/TAU*NS),s=this.ring.s;let w=0;const k=[];for(let i=-wide;i<=wide;i++){const v=Math.exp(-((i/wide*1.7)**2));k.push(v);w+=v;}
  for(let i=-wide;i<=wide;i++){const j=(c+i+NS*2)%NS;s[j]=Math.min(1,s[j]+PINCH*1.35*m*k[i+wide]/w);}this.ring.wet=1;this.dryT=0;};
 g.puff=function(x,y,n,v){for(let i=0;i<n&&this.fx.length<90;i++){const a=Math.random()*TAU,s=(v||22)*(0.4+Math.random());this.fx.push({k:0,x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s*0.8,l:0.25+Math.random()*0.35,c:['#8a6b48','#bf9f76','#e9d6b0'][i%3]});}};
 g.star=function(x,y,c){if(this.fx.length<90)this.fx.push({k:1,x,y,vx:0,vy:-5,l:0.55,m:0.55,c:c||'#f7fff0'});};
 g.hiss=function(d,v,f){const a=Sound.ctx;if(!a||(window.Snd&&Snd.muted)||this.rt.opts.silent)return;try{if(!g.nb||g.nb.sampleRate!==a.sampleRate){const n=a.sampleRate|0;g.nb=a.createBuffer(1,n,a.sampleRate);const q=g.nb.getChannelData(0);for(let i=0;i<n;i++)q[i]=Math.random()*2-1;}
  const o=a.createBufferSource(),b=a.createBiquadFilter(),k=a.createGain(),t=a.currentTime;o.buffer=g.nb;b.type='bandpass';b.frequency.value=f;b.Q.value=0.7;k.gain.setValueAtTime(0.0001,t);k.gain.linearRampToValueAtTime(v,t+d*0.4);k.gain.linearRampToValueAtTime(0.0001,t+d);o.connect(b);b.connect(k);k.connect(a.destination);o.start(t,Math.random()*0.6,d+0.02);}catch(e){}};
 g.sprinkle=function(dt){const c=this.carry;c.up=Math.min(1,c.up+dt*6);
  if(c.auto){c.auto+=dt;const go=clamp(c.auto/0.7,0,1),a=-Math.PI*0.85+Math.max(0,c.auto-0.6)*3.45,rm=this.ring.rm,tx=X0+Math.cos(a)*rm,ty=this.cy+Math.sin(a)*rm-7,k=smooth(0,1,go);c.x=c.x0+(tx-c.x0)*k;c.y=c.y0+(ty-c.y0)*k-Math.sin(k*Math.PI)*24*(go<1?1:0);if(go<1)return;}
  const q=this.drop();if(this.overRing(q.x,q.y)){const n=Math.min(c.m,dt*0.50);c.m-=n;this.pour(q,n,5);c.gt=(c.gt||0)+dt;while(c.gt>0.016){c.gt-=0.016;if(this.fx.length<90)this.fx.push({k:2,x:q.x+(Math.random()-0.5)*13,y:q.y-7,vx:(Math.random()-0.5)*18,vy:16+Math.random()*30,l:0.16+Math.random()*0.14,c:['#a5835a','#c2a47a','#efe4c8'][Math.floor(Math.random()*3)]});}
   c.st=(c.st||0)+dt;if(c.st>0.07){c.st=0;this.hiss(0.09,0.012,4200+Math.random()*1500);}}
  if(c.m<=0.001){this.carry=null;if(this.took===1&&!this.help)this.once('rub',3);else if(this.pinches===0)this.once('last',2.6);}};

 /* ---------- rubbing ---------- */
 /* one little step along the ring at piece q, len pieces long */
 const KW=[0.35,0.75,1,1,1,0.75,0.35];
 g.rubAt=function(q,len,over){const j=this.ring,b=Math.round(q),dry=j.wet>0.35?1:0.35;let sandy=0;
  for(let i=-3;i<=3;i++){const k=(b+i+NS*2)%NS,w=KW[i+3]*len*0.2,e=Math.min(1,j.s[k]/0.16)*dry;sandy+=e/7;
   if(over>0){j.p[k]=Math.min(1,j.p[k]+w*this.lv.gain*0.35*e);j.d[k]=Math.min(1,j.d[k]+w*0.55*over*(0.3+e));j.s[k]=Math.max(0,j.s[k]-w*0.5);}
   else{const was=j.p[k];j.p[k]=Math.min(1,was+w*this.lv.gain*e*(0.85+0.3*this.glow));j.d[k]=Math.max(0,j.d[k]-w*0.42*e);j.s[k]=Math.max(0,j.s[k]-w*0.27);if(was<0.97&&j.p[k]>=0.97&&Math.random()<0.5){const a=k/NS*TAU,r=j.ri+8+Math.random()*(RO-j.ri-16);this.star(X0+Math.cos(a)*r,this.cy+Math.sin(a)*r);}}}
  return sandy;};
 g.rub=function(dt){const p=this.pad,j=this.ring,L_=this.lv;let da=0;
  if(this.hold){const [a,r]=polar(this.hold.x,this.hold.y,this.cy);if(r>10){da=wrap(a-p.a)*Math.min(1,dt*20);p.r+=(clamp(r,j.ri+14,RO-14)-p.r)*Math.min(1,dt*12);}p.on=0.5;}
  else if(this.spin>0){da=150/j.rm*dt;this.spin-=da/TAU;p.r+=(j.rm-p.r)*Math.min(1,dt*6);p.on=0.5;}
  else{p.on-=dt;p.v*=Math.exp(-dt*8);this.fast=0;return;}
  const len=Math.abs(da)*j.rm,v=dt>0?len/dt:0;p.v+=(v-p.v)*Math.min(1,dt*7);if(Math.abs(da)>1e-4)p.dir=da>0?1:-1;
  const over=p.v>L_.hi?clamp((p.v-L_.hi)/L_.hi*2.4+0.25,0,1):0,pieces=Math.abs(da)/TAU*NS,n=Math.max(1,Math.ceil(pieces)),q0=((p.a+TAU)%TAU)/TAU*NS;let e=0;
  if(len>0.05)for(let i=1;i<=n;i++)e+=this.rubAt(q0+(da/TAU*NS)*i/n,pieces/n,over)/n;
  p.a=wrap(p.a+da);const x=X0+Math.cos(p.a)*p.r,y=this.cy+Math.sin(p.a)*p.r;
  if(len>0.05){this.rubbed+=len;if(e>0.15)this.dryT=0;this.tick+=len;if(e>0.12){this.tot+=len;if(!over)this.ok+=len;if(this.hold)this.own+=len;}
   const calm=!over&&p.v>22&&e>0.12;this.glow+=((calm?1:0)-this.glow)*Math.min(1,dt*(calm?1.1:5));
   if(this.tick>24){this.tick=0;this.hiss(over?0.10:0.17,(over?0.030:0.014)*(e>0.1?1:0.35),over?3600:1500+j.mean('p')*900);}
   if(calm){this.lap+=Math.abs(da);if(this.lap>TAU/6){this.lap-=TAU/6;const k=TUNE[this.note++%TUNE.length],b=j.mean('p');Sound.tone(NOTE(k),1.1,'sine',0.030+b*0.018);if(b>0.45)Sound.tone(NOTE(k+12),0.8,'sine',0.010*b);}}
   if(over&&e>0.05&&Math.random()<dt*50)this.puff(x-Math.cos(p.a+Math.PI/2)*8*p.dir,y-Math.sin(p.a+Math.PI/2)*8*p.dir,2,90);}
  /* too fast */
  this.fast=over?this.fast+dt:Math.max(0,this.fast-dt*2);if(this.fast>0.30&&this.hmT<=0&&e>0.05){this.hmT=4.5;this.hms++;Sound.tone(150,0.35,'sine',0.05,120);this.say(this.hms%3===2?SAY.slow:SAY.hm,this.hms%3===2?2.4:1.5);this.lead=3.2;this.leadA=p.a;}
  if(!over&&!this.told.half&&j.mean('p')>0.5&&!(this.talk))this.once('half',2.6);};

 g.update=function(dt){const rt=this.rt,j=this.ring;this.t0+=dt;this.idle+=dt;if(this.hmT>0)this.hmT-=dt;if(this.talk){this.talk.t-=dt*(rt.talkT>0?0.4:1);if(this.talk.t<=0)this.talk=null;}
  for(const f of this.fx){f.x+=f.vx*dt;f.y+=f.vy*dt;if(!f.k){f.vx*=Math.exp(-dt*5);f.vy*=Math.exp(-dt*5);}f.l-=dt;}this.fx=this.fx.filter(f=>f.l>0);
  if(this.ph==='play')this.playing(dt);
  else if(this.ph==='wipe'){const k=smooth(0,1,(this.t0-0.5)/1.9),n=Math.floor(k*NS*1.04);for(let i=0;i<Math.min(NS,n);i++){const q=(i+NS-Math.floor(NS/4))%NS;j.s[q]=0;}if(this.t0>0.5&&n>(this.wn||0)+7&&n<NS){this.wn=n;this.hiss(0.2,0.012,900);const a=(n/NS-0.25)*TAU;this.star(X0+Math.cos(a)*j.rm,this.cy+Math.sin(a)*j.rm);}
   if(this.t0>2.9){this.to('lift');const sc=this.score();this.say(sc>=88?SAY.great:sc>=62?SAY.good:SAY.ok,4.5);[0,4,7,12,16].forEach((n,i)=>Sound.tone(NOTE(n),1.8,'sine',0.035,null,0.25+i*0.17));}}
  else if(this.ph==='lift'){j.back=smooth(0.3,1.8,this.t0);if(this.t0<4.6&&Math.random()<dt*7){const a=Math.random()*TAU,r=j.ri+Math.random()*(RO-j.ri);this.star(X0+Math.cos(a)*r,this.liftY()+Math.sin(a)*r);}if(this.t0>5.6&&!this.over)this.finish();}
  this.auto(dt);this.fin.step(dt);};
 g.playing=function(dt){const j=this.ring,rt=this.rt;if(this.carry)this.sprinkle(dt);this.rub(dt);
  const s=j.mean('s'),p=j.mean('p');if(this.lead>0)this.lead-=dt;{const st=150/j.rm*dt,d=wrap(this.pad.a+0.75*this.pad.dir-this.leadA);this.leadA=wrap(this.leadA+(this.hold?clamp(d,-st*1.6,st*1.6):st));}
  /* sand that waits dries out */
  if(s>0.05&&!this.hold&&!(this.spin>0)&&!this.carry){this.dryT+=dt;if(this.dryT>7)j.wet=Math.max(0,j.wet-dt/2.5);if(j.wet<0.35&&!this.told.dry&&this.pinches>0)this.once('dry',3);}
  if(s<0.03&&this.took&&this.pinches>0&&!this.carry&&!this.talk&&p<0.98&&this.rubbed>120){this.needT=(this.needT||0)+dt;if(this.needT>0.5&&!this.told['s'+this.took]){this.told['s'+this.took]=1;if(this.took<3)this.say(SAY.sand,2.2);}}else this.needT=0;
  /* if she only watches, he does it */
  if(this.idle>(this.help?0.6:11)&&!this.carry&&!(this.spin>0)&&!this.hold&&!rt.isAuto()){if(!this.help){this.help=true;this.say(SAY.help,3);}if(s<0.05&&this.pinches>0&&p<0.985){const i=this.idle;this.take(this.bowl.x,this.bowl.y);this.carry.auto=0.01;this.idle=i;}else if(s>=0.05){if(j.wet<0.35)j.wet=1;this.spin=1;}}
  const done=p>=0.988&&j.mean('d')<0.02,out=this.pinches<=0&&!this.carry&&(s<0.035||j.wet<0.05||(!this.sandy()&&!this.hold&&!(this.spin>0)&&this.idle>1.5));/* a last thin trace that nobody rubs counts as empty, or the round would never end */
  /* the bowl is empty and the ring is still dull: he fills it again, once */
  if(out&&!done&&p<0.8&&!this.told.more){this.once('more',3);this.pinches=3;this.puff(this.bowl.x,this.bowl.y-4,16);this.hiss(0.35,0.04,1500);return;}
  if((done||out)&&!this.carry){this.endT=(this.endT||0)+dt;if(this.endT>0.5){this.hold=null;this.spin=0;this.to('wipe');this.wn=0;this.say(SAY.cloth,2.4);}}else this.endT=0;};
 /* bright, even and calm */
 g.score=function(){const j=this.ring,q=[];for(let i=0;i<NS;i++)q.push(j.p[i]*(1-0.6*j.d[i]));const m=q.reduce((a,b)=>a+b,0)/NS,sd=Math.sqrt(q.reduce((a,b)=>a+(b-m)**2,0)/NS),calm=this.tot?this.ok/this.tot:0.5,own=this.own>200||this.rt.isAuto()?1:0.6;return clamp(Math.round(100*(0.60*m+0.15*(1-Math.min(1,sd*5))+0.25*calm)*own),1,100);};
 g.finish=function(){this.over=true;const s=this.score(),mine=this.own>200;this.pict();/* a ring he had to polish alone is his, not hers */this.rt.funEnd({won:mine,score:mine?s:null,text:!mine?'Old Bian made this one':s>=88?'A beautiful ring!':s>=62?'A good ring!':'A ring for a hen'});};
 g.pict=function(){const j=this.ring;j.back=0.55;const s=j.paint(2.4),c=document.createElement('canvas');c.width=c.height=j.N;c.getContext('2d').drawImage(s,0,0);this.shot=c;};

 /* ---------- it plays itself ---------- */
 g.auto=function(){const rt=this.rt,f=this.fin,j=this.ring;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(f.busy()||this.ph!=='play'||this.carry||this.t0<0.7)return;const up=S.holdY(),rm=j.rm;
  if(!this.sandy()){if(this.pinches<=0)return;const o=[[this.bowl.x+8,this.bowl.y+4,0.15]],a0=-2.7;for(let i=0;i<=26;i++){const a=a0+i/26*TAU*0.96;o.push([X0+Math.cos(a)*rm,this.cy+Math.sin(a)*rm+up-7]);}f.go(o,null,230);}
  else{const bad=rt.err&&Math.random()<rt.err,o=[],n=bad?70:48;for(let i=0;i<=n;i++){const a=this.pad.a+i/24*TAU;o.push([X0+Math.cos(a)*rm,this.cy+Math.sin(a)*rm]);}f.go(o,null,bad?620:175);}};

 /* ---------- the look ---------- */
 const sp=(c,n,x,y)=>{const im=pic(A+n+'.png');if(im)c.drawImage(im,Math.round(x),Math.round(y));},shade=(c,x,y,rx,ry,a)=>{c.globalAlpha=a;c.fillStyle='#1c0b08';c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill();c.globalAlpha=1;};
 /* the green light the ring throws on the wood: through it, down to the right, and in the hole */
 g.cast=function(c,k){if(k<0.02)return;const r=this.ring,cy=this.cy,col=KINDS[r.kind].ramp.split(' ');c.save();c.globalCompositeOperation='screen';[[RO+30,0.10],[RO+19,0.12],[RO+9,0.15]].forEach(([q,a])=>{c.globalAlpha=a*k;c.fillStyle='#'+col[4];c.beginPath();c.ellipse(X0+9,cy+12,q,q*0.97,0,0,7);c.fill();});
  c.globalAlpha=0.30*k;c.fillStyle='#'+col[5];c.beginPath();c.arc(X0,cy,r.ri,0,7);c.fill();c.globalAlpha=0.40*k;c.fillStyle='#'+col[7];c.beginPath();c.arc(X0,cy,r.ri-2,0.05,1.75);c.arc(X0-5,cy-7,r.ri-1,1.55,0.25,true);c.fill();c.restore();c.globalAlpha=1;};
 g.liftY=function(){return this.cy+(Math.round(this.rt.vw.H*0.52)-this.cy)*smooth(0.1,1.5,this.t0);};
 g.draw=function(c,t){const j=this.ring,cy=this.cy,dy=this.dy,b=this.bowl,ph=this.ph,p=j.mean('p');S.back(this,c,A+'table.png',{y:70,low:16});
  shade(c,96,166+dy,46,37,0.30);sp(c,'water',40,120+dy);shade(c,556,322+dy,50,34,0.26);if(ph!=='wipe'||this.t0<0.25)sp(c,'cloth',490,270+dy);
  if(this.talk&&this.talk.s===SAY.hm)sp(c,'hands',452,115+dy-Math.round(Math.max(0,Math.sin(this.talk.t*9))*2));else{sp(c,'hands',452,116+dy);}
  shade(c,b.x+8,b.y+14,66,50,0.32);{const im=pic(A+'bowl.png');if(im)c.drawImage(im,this.pinches*136,0,136,112,b.x-68,b.y-50,136,112);}
  const want=ph==='play'&&!this.carry&&!this.hold&&this.pinches>0&&!this.sandy()&&!this.rt.isAuto()&&!(this.spin>0);
  if(want&&this.t0>0.8){const k=0.5+0.5*Math.sin(t*3.2);c.globalAlpha=0.35+0.45*k;c.strokeStyle='#ffe9b0';c.lineWidth=2;c.beginPath();c.ellipse(b.x,b.y,67+k*2,51+k*2,0,0,7);c.stroke();c.globalAlpha=1;c.lineWidth=1;}
  const lift=ph==='lift',up=lift?smooth(0,1.3,this.t0):0;
  /* on the table */
  if(up<1){c.globalAlpha=0.38*(1-up);c.fillStyle='#1c0b08';c.beginPath();c.arc(X0+5+up*22,cy+7+up*34,RO+1,0,TAU);c.arc(X0+5+up*22,cy+7+up*34,j.ri-3,0,TAU,true);c.fill();c.globalAlpha=1;this.cast(c,p*(1-up));}
  if(lift)this.against(c,t,up);
  const im=j.paint(t),y0=lift?Math.round(this.liftY()):cy,sw=lift?Math.round(Math.sin(t*0.9)*3*up):0;
  if(!lift)c.drawImage(im,X0-j.N/2,cy-j.N/2);else this.hang(c,im,sw,y0,up);
  /* the light to follow, slow and even */
  const teach=ph==='play'&&this.sandy()&&!this.rt.isAuto()&&(this.lead>0||this.ok<j.rm*TAU*0.8)&&!this.carry&&!(this.spin>0);
  if(teach){const a=this.leadA;for(let i=9;i>=0;i--){const q=a-i*0.075*this.pad.dir,x=Math.round(X0+Math.cos(q)*j.rm),y=Math.round(cy+Math.sin(q)*j.rm);c.globalAlpha=i?0.42*(1-i/10):1;const w=i?4:8;step(c,x-w/2-1,y-w/2-1,w+2,w+2,i?'#ffe9b0':INK);step(c,x-w/2,y-w/2,w,w,i?'#ffe9b0':'#fff6d8');}c.globalAlpha=1;
   if(!this.hold)S.hand(c,X0+Math.cos(a)*j.rm,cy+Math.sin(a)*j.rm,true);}
  if(ph==='play'&&this.pad.on>0&&!this.carry){const d=this.pad,x=Math.round(X0+Math.cos(d.a)*d.r),y=Math.round(cy+Math.sin(d.a)*d.r);shade(c,x+3,y+4,19,14,0.34);sp(c,'pad',x-21,y-17);}
  if(ph==='wipe'&&this.t0>0.25){const k=smooth(0,1,(this.t0-0.5)/1.9),a=k*TAU-Math.PI/2,go=smooth(0.2,0.6,this.t0),out=smooth(2.4,2.9,this.t0),tx=X0+Math.cos(a)*j.rm,ty=cy+Math.sin(a)*j.rm,x=549+(tx-549)*(go-out),y=312+dy+(ty-312-dy)*(go-out);shade(c,x+5,y+8,50,32,0.28);sp(c,'cloth',x-59,y-42);}
  for(const f of this.fx){if(f.k===1){const k=f.l/f.m,s=Math.round((k>0.5?1-k:k)*2*5)+1,x=Math.round(f.x),y=Math.round(f.y);R(c,x-s,y,s*2+1,1,f.c);R(c,x,y-s,1,s*2+1,f.c);R(c,x-1,y-1,3,3,'#ffffff');}else{c.globalAlpha=Math.min(1,f.l*6);R(c,Math.round(f.x),Math.round(f.y),f.k?1:2,f.k?2:1,f.c);c.globalAlpha=1;}}
  if(this.carry){const q=this.drop(),x=q.x,y=q.y-7,k=this.carry.up;c.globalAlpha=0.22;c.fillStyle='#1c0b08';c.beginPath();c.ellipse(x+34,y+66,24,46,-0.45,0,7);c.fill();c.globalAlpha=1;sp(c,'pinch',x-14,y-14-k*2);}
  else if(want&&this.took===0&&this.t0>1.4){const k=(this.t0*0.42)%1,m=smooth(0.2,0.75,k),x=b.x+(X0-64-b.x)*m,y=b.y+(cy-28-b.y)*m-Math.sin(m*Math.PI)*26;c.globalAlpha=k<0.1?k*10:k>0.88?(1-k)*8:1;S.hand(c,x,y,k>0.14&&k<0.86);c.globalAlpha=1;}
  this.bubble(c);this.fin.draw(c);};
 /* held up against the light */
 g.against=function(c,t,up){const V=this.rt.vw,y=Math.round(this.liftY()),x0=-V.l-2,w=V.W+4;  /* a warm glow in small steps, woven at the edges like the painted places (worked out once for each screen) */
  const gw=Math.ceil(V.W)+4,gh=Math.ceil(V.H)+4,key=gw+'|'+gh+'|'+KINDS[this.ring.kind].seed;if(!this.gl||this.gl.key!==key){const cv=document.createElement('canvas');cv.width=gw;cv.height=gh;const q=cv.getContext('2d'),im=q.createImageData(gw,gh),px=new Uint32Array(im.data.buffer),B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],G=ramp('1d1210 271812 331f15 42291a 553720 6b4828 845d33 9f7641 ba9152 d3ae69 e6c984 f4e0a6 fdf1c8'),gy=Math.round(V.H*0.52)+2,gx=X0-x0;
    for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){const d=Math.hypot((x-gx)/330,(y-gy)/250),v=Math.pow(clamp(1-d,0,1),1.35)*11.4+0.55*(noise(x/26,y/2.2,5)-0.5),k=clamp(Math.floor(v+(B[(y&3)*4+(x&3)]+0.5)/16),0,12),z=G[k];px[y*gw+x]=(255<<24|z[2]<<16|z[1]<<8|z[0])>>>0;}q.putImageData(im,0,0);this.gl={cv,key};}
  c.globalAlpha=up;c.drawImage(this.gl.cv,Math.round(x0),-2);c.globalAlpha=1;c.save();c.globalCompositeOperation='screen';
  /* the evening sun comes in from the upper left, slowly turning dust in it */
  c.globalAlpha=0.16*up;c.fillStyle='#ffdf9a';[[-150,60],[-40,44],[60,70]].forEach(([d,q],i)=>{const s=Math.sin(t*0.3+i)*8;c.beginPath();c.moveTo(X0-300+d+s,-4);c.lineTo(X0-300+d+q+s,-4);c.lineTo(X0+190+d+q*1.8+s,V.H+4);c.lineTo(X0+100+d+s,V.H+4);c.fill();});
  for(let i=0;i<34;i++){const a=(i*97.3+t*(5+i%5))%V.W-V.l,b=(i*53.7+Math.sin(t*0.5+i)*14+V.H-t*(3+i%4))%V.H;c.globalAlpha=up*(0.25+0.35*Math.abs(Math.sin(t*0.8+i)));R(c,Math.round(a),Math.round((b+V.H)%V.H),1+(i%3===0?1:0),1+(i%3===0?1:0),'#ffe9b0');}c.restore();c.globalAlpha=1;};
 g.hang=function(c,im,sw,y,up){const j=this.ring,V=this.rt.vw,x=X0+sw,top=-6,yb=y-j.ri+1; /* the cord goes through the hole and up out of the picture, two strands with a small knot */
  const cord=(x0,y0,x1,y1)=>{const n=Math.ceil(Math.abs(y1-y0));for(let i=0;i<=n;i++){const q=Math.round(x0+(x1-x0)*i/n),v=Math.round(y0+(y1-y0)*i/n);R(c,q-2,v,4,1,'#3b2a18');R(c,q-1,v,2,1,(v>>1)%3?'#c6a068':'#eed9a8');}};
  const a=c.globalAlpha,kn=Math.round(y-RO-20),hang=top+(1-up)*-RO;c.globalAlpha=up;cord(x-1,kn,x-4,yb);c.globalAlpha=a;c.drawImage(im,Math.round(x-j.N/2),Math.round(y-j.N/2));c.globalAlpha=up;cord(x+1,kn,x+4,yb);cord(X0,hang,x,kn);step(c,x-5,kn-5,10,10,'#3b2a18');step(c,x-4,kn-4,8,8,'#c6a068');R(c,x-2,kn-3,3,2,'#eed9a8');R(c,x-4,kn,8,1,'#8a6438');
  c.globalAlpha=a;};
 g.bubble=function(c){if(!this.talk)return;const s=this.talk.s,w=Math.max(70,textW(c,s,14)+54),x=Math.round(clamp(320-w/2,156,484-w)),y=6+this.rt.vw.top,im=pic(FACE);panel(c,x,y,w,30,'#fffdf4');if(im){c.save();c.beginPath();c.rect(x+4,y-3,34,30);c.clip();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,x+3,y-4,36,36);c.restore();c.imageSmoothingEnabled=false;}
  text(c,s,x+42,y+13.5,14,INK);};

 /* ---------- the top bar and the card at the end ---------- */
 g.hud=function(c,rt,runner){const y=5+rt.vw.top,v=rt.vw,j=this.ring,m=j.mean('p'),K=KINDS[j.kind].ramp.split(' ');c.save();c.beginPath();c.rect(492,0,200+v.r,60+v.top);c.clip();runner(c,rt);c.restore();
  wood(c,6,y,140,28);c.lineWidth=5;c.strokeStyle=INK;c.beginPath();c.arc(20,y+12.5,6.5,0,7);c.stroke();c.lineWidth=3;c.strokeStyle='#'+K[4+Math.round(m*3)];c.beginPath();c.arc(20,y+12.5,6.5,0,7);c.stroke();c.lineWidth=1;
  step(c,34,y+6,104,14,INK);step(c,35,y+7,102,12,'#4b3a34');const w=Math.round(100*m);if(w>1){R(c,36,y+8,w,10,'#'+K[4]);R(c,36,y+8,w,3,'#'+K[6]);R(c,36,y+16,w,2,'#'+K[2]);const s=Math.floor(rt.t*26)%160;if(s<w-3)R(c,36+s,y+8,3,10,'#'+K[8]);}};
 g.result=function(c){const rt=this.rt,r=rt.res||rt.makeResult(false),b=rt.resultButtons(),k=L.keysHints(),t=rt.t,on=Math.sin(t*4)>0.6&&rt.stateT>=0.8;
  wood(c,37,3,246,176);panel(c,42,24,236,150,'#fff4dc',{flat:1});text(c,r.text||'Good try!',160,14.5,16,'#ffe08a','center','J');
  step(c,52,33,98,96,INK);step(c,53,34,96,94,'#3a241a');step(c,57,38,88,86,'#573b24');if(this.shot){R(c,100,34,2,34,'#c6a068');c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(this.shot,59,39,84,84);c.imageSmoothingEnabled=false;}
  if(r.points==null){text(c,'Your turn',212,66,20,'#2f7f5c','center','J');text(c,'next time!',212,84,20,'#2f7f5c','center','J');}else{text(c,'Shine',212,43,14,'#6b5a45','center');text(c,String(r.points),212,69,38,'#2f7f5c','center','J');}if(r.points!=null&&r.best!=null)text(c,r.newBest?'Your best so far!':'Best: '+r.best,212,95,11,r.newBest?'#2f8f73':'#6b5a45','center');
  if(r.coins){P.coin(c,195,106);text(c,'+'+r.coins,211,112,16,'#8a5a32','left','J');}
  const btn=(q,s,main,sel)=>{panel(c,q.x,q.y,q.w,q.h,main?(on?'#3aa587':P.TEAL):P.CREAM,main?{lip:'#8fdcc0',foot:'#1c5c49'}:{});text(c,s,q.x+q.w/2-(main&&k?8:0),q.y+q.h/2-0.8,main?14:11,main?'#fff':INK,'center',main?'J':0);if(main&&k){step(c,q.x+q.w-20,q.y+4,12,q.h-9,INK);step(c,q.x+q.w-19,q.y+5,10,q.h-11,P.CREAM);text(c,'E',q.x+q.w-14,q.y+q.h/2-0.8,11,INK,'center','J');}if(sel){c.strokeStyle=GOLD;c.lineWidth=2;c.strokeRect(q.x-2,q.y-2,q.w+4,q.h+4);c.lineWidth=1;}};
  btn(b.again,'Again',false,k&&rt.resultSel===0);btn(b.go,'Go on',true,k&&rt.resultSel===1);};
 g.Jade=Jade;g.KINDS=KINDS; /* for looking at all the rings side by side */
 g.allLines=function(){return Object.keys(SAY).map(k=>[BIAN,SAY[k]]);};
 return g;
});
})();
