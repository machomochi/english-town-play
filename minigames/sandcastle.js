/* EnglishTown fun break: Sandcastle Before Three (July, South Sands, with two island children). It rains every day at three, so a castle
   here has one afternoon. Plan: plans/07-july/mini-games.md.
   How it plays, all with one finger:
     - rub a bucket over the wet sand until it is full, carry it to its place, turn it over, then lift it off slowly. Too fast and
       the sand cracks; very fast and there is only a heap, and she does it again. Round, square and cone buckets each fit one place.
     - the sun dries the sand and dry sand breaks sooner: a tap on the blue pail makes it wet again.
     - once, a wave comes up the beach. She draws a ditch in the sand with her finger; where there is a ditch the wave stops, and the
       water stays in it. Where there is none, the wave takes a bite out of the castle.
     - the children bring things (a door, a feather, shells). When the castle stands she plants the flag and puts shells on it.
   The clock is the three o'clock cloud on its way to the sun. Then the first drops fall, everybody comes to look, and the rain makes
   it all flat again, and the children think that is the best part.
   Taps do everything too (bucket, then place, then bucket: a tap lifts it off slowly by itself), so keys work. Levels: 6, 8 and 10 pieces, and a faster cloud.
   No English test and no hearts (the fun frame, fun.js). Doing nothing ends the round as well: the rain comes anyway.
   Pictures: tools/draft/july/sandcastle.py on july-south-sands.png. Needs minigames.js, parts.js, stage.js and fun.js first. Offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{Sound,pic,pick}=L,{R,step,text,panel,wood,INK,GOLD}=P;
const A='assets/world/july-',BG=A+'south-sands.png',BITS=A+'sandcastle-bits.png',GULL=A+'weatherboard-bits.png',C='assets/characters/char-si-',HER='nar';
/* where each thing lies on the sheet (printed by sandcastle.py) */
const B={pit:[0,0,136,52],R0:[137,0,44,50],R1:[182,0,44,50],R2:[0,53,44,50],bR:[45,53,50,48],bC:[96,53,38,44],cloud:[135,53,92,44],C0:[0,104,32,40],C1:[33,104,32,40],C2:[66,104,32,40],Q0:[99,104,58,36],Q1:[158,104,58,36],Q2:[0,145,58,36],bQ:[59,145,64,36],pail:[124,145,32,30],flag:[157,145,18,23],RH:[176,145,50,22],QH:[0,182,62,20],plank:[63,182,162,20],CH:[0,203,36,16],door:[37,203,15,16],scallop:[53,203,13,11],spiral:[67,203,12,11],star:[80,203,12,11],feather:[93,203,8,11],blue:[102,203,11,8]};
const clamp=(v,a,b)=>v<a?a:v>b?b:v,hash=n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s);};
const CX=326,TALL={R:42,Q:26,C:36},WIDE={R:44,Q:58,C:32},HIGH={R:50,Q:36,C:40};
/* the castle: kind, how far from the middle, where its foot is, and what must stand under it first; from the back to the front */
const PLAN=[null,
 [['R',0,264],['R',-78,292],['R',78,292],['Q',-29,294],['Q',29,294],['C',0,226,0]],
 [['R',0,264],['R',-78,292],['R',78,292],['Q',-29,294],['Q',29,294],['C',0,226,0],['C',-78,254,1],['C',78,254,2]],
 [['R',-42,266],['R',42,266],['R',-92,292],['R',92,292],['Q',-32,294],['Q',32,294],['C',-42,228,0],['C',42,228,1],['C',-92,254,2],['C',92,254,3]]];
const TIME=[0,86,92,96],HOME={R:[34,316],Q:[93,316],C:[143,316]},PIT={x:556,y:284,rx:60,ry:20},PAIL={x:616,y:258};
const DITCH={x0:196,x1:456,y:208},GIFTS=[['door',0,294],['feather',-88,250],['blue',36,284],['star',-22,284],['spiral',64,270]];
const DECO=['flag','scallop','star','spiral','blue','scallop'];
const SAY={start:'Rain at three! Quick, quick!',slow:'Slowly... slowly...',wow:'Look at that!',heap:'Oh no! Again!',dry:'The sand is dry. It needs water.',wave:'A wave! Dig a line!',safe:'Ha! No water here!',bite:'Hey! That is my wall!',flag:"It's a castle! Now make it pretty.",rain:"It's raining! Come and look!",wash:'Bye bye, castle! Again tomorrow!',none:'No castle today. Tomorrow!'};

MiniGames.titles.sandcastle='Sandcastle Before Three';
MiniGames.register('sandcastle',function(){
 const g={view:{minH:288},voice:HER,controls:'tap',cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:'SANDCASTLE BEFORE THREE',card:{host:'An island boy',face:'assets/characters/face-si-kid1.png',goal:'Build the castle before the rain comes!'}};
 g.makeWords=function(list,ctx,opts){this.level=clamp((opts&&opts.level)|0||1,1,3);return [];};
 g.init=function(rt){this.rt=rt;MiniGames.fun(rt,this,{better:'more'});this.frame(rt);S.preload([BG,BITS,GULL].concat(['her','kid1','kid2'].map(i=>C+i+'-walk.png'),[C+'her-talk.png']));this.fin=new S.Finger(this);
  this.ps=PLAN[this.level].map((q,i)=>({i,k:q[0],x:CX+q[1],y:q[2],on:q[3],q:0,up:0,pop:0,fall:0}));this.bs=['R','Q','C'].map(k=>({k,x:HOME[k][0],y:HOME[k][1],st:'home',fill:0,p:null,lift:0,vx:0,turn:0}));
  this.T=this.T0=TIME[this.level];this.ph='build';this.t0=0;this.over=false;this.sel=null;this.hold=null;this.wet=1;this.pour=0;this.wv=null;this.ditch=new Uint8Array(DITCH.x1-DITCH.x0);this.moat=0;this.deco=[];this.tray=[];this.fx=[];this.talk=null;this.idle=0;this.made=0;this.gift=0;this.points=0;this.rain=0;this.dim=0;this.sound=0;this.shown={};this.act=0;this.shot=null;this.built0=null;this.usedG=null;this.later=0;this.wv0=0;this.safe=0;this.sec=0;this.fast=0;this.wash=0;
  this.kids=[{id:'kid1',x:216,y:236,hx:216,hy:236,hop:0,d:0},{id:'kid2',x:446,y:240,hx:446,hy:240,hop:0,d:0}];this.her={hop:0};this.onView(rt.vw);};
 g.begin=function(){this.say(SAY.start,3);};
 g.onView=function(v){this.fl=Math.round(v.H-v.bot);this.sy=v.H>364?-Math.round((v.H-360)*0.4):S.shift(this.rt,36);this.bg=null;if(this.fin)this.fin.stop();};
 /* the runner's top bar shows hearts and its result card is small: a fun break on a full screen draws its own */
 g.frame=function(rt){const pr=Object.getPrototypeOf(rt),me=this;rt.drawView=function(){const o=P.hud;P.hud=(c,r)=>me.hud(c,r,o);try{pr.drawView.call(this);}finally{P.hud=o;}};rt.drawResult=c=>me.result(c);rt.plan=()=>({n:me.ps.length,done:me.built(),open:0});};
 g.say=function(s,t){this.talk={s,t:t||2.4};S.speak(this.rt,[[HER,s]]);};
 g.once=function(k,t){if(this.shown[k])return;this.shown[k]=1;this.say(SAY[k],t);};
 g.built=function(){return this.ps.filter(p=>p.q>0&&!p.fall).length;};
 g.open=function(p){return !p.q&&!p.b&&(p.on==null||this.ps[p.on].q>0);};
 g.next=function(k){return this.ps.find(p=>p.k===k&&this.open(p));};
 g.onHear=function(){this.say(this.wv?SAY.wave:this.ph==='deco'?SAY.flag:SAY.start,2.4);};
 g.onHint=function(){this.idle=9;};
 g.grain=function(x,y,n,o){o=o||{};for(let i=0;i<n&&this.fx.length<160;i++)this.fx.push({x:x+(Math.random()-0.5)*(o.w||20),y:y+(Math.random()-0.5)*(o.h||6),vx:(Math.random()-0.5)*(o.v||50),vy:-(o.up||20)-Math.random()*(o.up||20),l:0.35+Math.random()*0.5,c:pick(o.c||['#f2d3a0','#cfa06f','#e3bb86','#8f6042']),s:Math.random()<0.4?2:1,g:o.g==null?220:o.g});};

 /* ---------- her finger ---------- */
 const near=(x,y,a,b,r)=>Math.hypot(x-a,(y-b)*1.1)<r;
 const inPit=(x,y,k)=>((x-PIT.x)/PIT.rx)**2+((y-PIT.y)/PIT.ry)**2<=(k||1)**2;
 g.bucketAt=function(x,y){let best=null,bd=34;for(const b of this.bs){const h=b.k==='Q'?18:23,d=Math.hypot((x-b.x)*(b.k==='Q'?0.8:1),(y-(b.y-h-b.lift))*0.9);if(d<bd){bd=d;best=b;}}return best;};
 g.onDown=function(x,y){this.idle=0;y+=this.sy;if(!/build|deco/.test(this.ph))return false;
  if(this.wv&&this.wv.t<this.wv.at&&y>178&&y<236&&x>170&&x<482&&!(this.bucketAt(x,y)&&this.bucketAt(x,y).st==='down')){this.hold={k:'dig',x,y};this.dig(x,x);return true;}
  if(this.ph==='deco'){let best=null,bd=30;for(const d of this.tray){const q=Math.hypot(x-d.x,y-d.y+6);if(!d.on&&q<bd){bd=q;best=d;}}if(best){this.hold={k:'deco',d:best,x0:x,y0:y,mv:0};best.x=x;best.y=y-S.holdY()*0.7;Sound.pick();return true;}return false;}
  if(near(x,y,PAIL.x,PAIL.y-12,26)){this.water();return true;}
  const b=this.bucketAt(x,y);if(b){if(b.st==='down'){b.self=0;this.hold={k:'lift',b,y0:y,l0:b.lift,y,t:0};this.sel=null;return true;}
   if(b.st==='auto')return true;this.sel=null;b.st='hold';b.turn=0;this.hold={k:'bucket',b,x0:x,y0:y,x,y,mv:0,dx:b.x-x,dy:b.y-y};Sound.pick();return true;}
  if(this.sel){const p=this.ps.filter(p=>this.open(p)&&p.k===this.sel.k).sort((p,q)=>Math.hypot(p.x-x,p.y-20-y)-Math.hypot(q.x-x,q.y-20-y))[0];if(p&&Math.hypot(p.x-x,p.y-22-y)<48){const b2=this.sel;this.sel=null;b2.go={x:p.x,y:p.y-14,p};b2.st='auto';return true;}if(inPit(x,y,1.2)){this.fill(this.sel);return true;}}
  return false;};
 g.onMove=function(x,y){this.idle=0;y+=this.sy;const h=this.hold;if(!h)return;
  if(h.k==='dig'){this.dig(h.x,x);h.x=x;return;}
  if(h.k==='deco'){if(Math.hypot(x-h.x0,y-h.y0)>6)h.mv=1;h.d.x=x;h.d.y=y-S.holdY()*0.7;return;}
  if(h.k==='lift'){h.y=y;return;}
  if(Math.hypot(x-h.x0,y-h.y0)>7)h.mv=1;const b=h.b,up=h.mv?S.holdY()*0.6:0,X=clamp(x+h.dx*0.4,20,620),Y=clamp(y+h.dy-up,200,336),d=Math.hypot(X-b.x,Y-b.y);
  if(inPit(X,Y,1.15)&&b.fill<1){const n=Math.min(d,30);b.fill=Math.min(1,b.fill+n/190);h.s=(h.s||0)+n;if(h.s>16){h.s=0;Sound.tone(190+b.fill*120+Math.random()*50,0.07,'sawtooth',0.02,120);this.grain(X+(X>b.x?18:-18),Y-4,5,{up:36});}if(b.fill>=1){Sound.tone(520,0.08,'triangle',0.07,700);this.grain(X,Y-38,10,{up:50});}}
  b.vx=clamp((X-b.x)*0.5,-6,6);b.x=X;b.y=Y;h.x=x;h.y=y;};
 g.onUp=function(x,y,cancel){const h=this.hold;this.hold=null;if(!h)return;
  if(h.k==='deco'){this.put(h.d,!h.mv);return;}
  if(h.k==='lift'){/* a tap, no slide: it comes off by itself, slowly */if(!cancel&&h.b.st==='down'&&Math.abs(y+this.sy-h.y0)<6&&h.b.lift-h.l0<4)h.b.self=1;return;}if(h.k!=='bucket')return;const b=h.b;
  if(!h.mv&&!cancel){/* a tap: it fills itself, or waits to hear where */if(b.fill>=1){b.st='wait';this.sel=b;b.turn=0;Sound.pop();}else this.fill(b);return;}
  const p=this.ps.filter(p=>this.open(p)).sort((p,q)=>Math.hypot(p.x-b.x,p.y-b.y)-Math.hypot(q.x-b.x,q.y-b.y)).find(p=>Math.hypot(p.x-b.x,(p.y-b.y)*0.8)<44);
  if(p&&p.k===b.k&&b.fill>0.85){this.down(b,p);return;}
  if(p&&b.fill<=0.85)S.toast(this,'Fill it first.',1.2);else if(p){Sound.boing();S.toast(this,'It does not fit here.',1.2);}
  if(inPit(b.x,b.y,1.2)&&b.fill<1){this.fill(b);return;}b.st='back';};
 g.fill=function(b){b.st='auto';b.go={pit:1,t:0};this.sel=null;};
 g.water=function(){if(this.pour>0)return;this.pour=1.1;Sound.tone(700,0.3,'sine',0.05,260);Sound.tone(520,0.35,'sine',0.04,200,0.12);};
 g.down=function(b,p){b.st='down';b.p=p;p.b=b;b.x=p.x;b.y=p.y;b.lift=0;b.stress=0;b.v=0;b.turn=1;b.fill=0;b.t=0;b.jig=0.3;this.sel=null;Sound.tone(150,0.16,'sine',0.16,70);this.grain(p.x,p.y,14,{w:46,v:110,up:24});if(!this.shown.slow)this.once('slow',2);};
 /* the bucket is off: whole, chipped, broken, or a heap */
 g.off=function(b){const p=b.p,s=b.stress;p.b=null;b.p=null;b.st='back';b.lift=0;b.y=p.y-HIGH[p.k]*0.8;const q=s<0.35?3:s<1.1?2:s<2.2?1:0;
  if(!q){p.heap=1.6;Sound.bang?Sound.bang():Sound.boing();this.grain(p.x,p.y-20,40,{w:40,h:30,v:120,up:40});this.say(SAY.heap,1.8);return;}
  p.q=q;p.pop=0.3;p.heap=0;this.made++;p.wet=1;if(q===3){[784,1047,1319].forEach((f,i)=>Sound.tone(f,0.14,'triangle',0.06,null,i*0.07));this.grain(p.x,p.y-HIGH[p.k],14,{w:44,up:50,c:['#fff6c8','#ffe08a','#ffffff'],g:60});S.toast(this,'Perfect!',1);}else{Sound.tone(523,0.12,'triangle',0.06);S.toast(this,q===2?'Good!':'It stands!',1);}
  this.kids.forEach((k,i)=>{k.hop=0.6+i*0.15;});if(this.made===1)this.once('wow',1.6);
  if(this.made%2===0)this.bring();if(this.made===3&&!this.wv0)this.wave();if(this.built()===this.ps.length)this.pretty();};
 g.bring=function(){const n=GIFTS[this.gift];if(!n||(n[0]==='door'&&this.ps.some(p=>p.k==='Q'&&!p.q))){if(n&&n[0]==='door'){const o=GIFTS[this.gift+1];if(!o)return;this.runner(o,1);return;}return;}this.runner(n,0);};
 g.runner=function(n,skip){const k=this.kids[this.gift%2];if(k.job)return;if(skip&&this.later)return;if(skip)this.later=1;if(this.usedG&&this.usedG[n[0]])return;(this.usedG=this.usedG||{})[n[0]]=1;if(!skip)this.gift++;k.job={n,s:0};};

 /* ---------- the wave ---------- */
 g.wave=function(){this.wv0=1;this.wv={t:0,at:this.level>2?5:6.5,hit:0,y:176};this.say(SAY.wave,3);[0,1,2].forEach(i=>Sound.tone(120+i*20,0.6,'sine',0.05,80,i*0.25));};
 g.dig=function(a,b){const D=this.ditch,i0=Math.round(Math.min(a,b))-DITCH.x0-7,i1=Math.round(Math.max(a,b))-DITCH.x0+7;let n=0;for(let i=Math.max(0,i0);i<=Math.min(D.length-1,i1);i++)if(!D[i]){D[i]=1;n++;}if(n){this.ds=(this.ds||0)+n;if(this.ds>12){this.ds=0;Sound.tone(170+Math.random()*60,0.06,'sawtooth',0.02,110);this.grain(b,DITCH.y+2,5,{up:34});}}};
 g.cover=function(a,b){let n=0,t=0;for(let i=Math.max(0,Math.round(a)-DITCH.x0);i<Math.min(this.ditch.length,Math.round(b)-DITCH.x0);i++){t++;n+=this.ditch[i];}return t?n/t:1;};
 g.waving=function(dt){const w=this.wv;if(!w)return;w.t+=dt;if(w.t<w.at)return;const k=w.t-w.at;w.y=176+Math.sin(clamp(k/2.6,0,1)*Math.PI)*92;if(!w.s){w.s=1;for(let i=0;i<4;i++)Sound.tone(420-i*60,0.7,'sine',0.035,160,i*0.12);}
  if(k>1.15&&!w.hit){w.hit=1;const c=this.cover(DITCH.x0,DITCH.x1);this.moat=1;this.wet=1;let bite=0;for(const p of this.ps)if(p.q>0&&this.cover(p.x-WIDE[p.k]/2,p.x+WIDE[p.k]/2)<0.6&&p.on==null){if(p.q>1){p.q--;bite++;this.grain(p.x,p.y-20,16,{up:30});}}
   if(c>0.75){this.safe=1;this.points+=3;this.say(SAY.safe,2);Sound.right(5);this.kids.forEach(q=>{q.hop=1.2;});S.toast(this,'+3',1.2);}else if(bite){this.say(SAY.bite,2);Sound.tone(220,0.2,'sawtooth',0.03,120);}else this.kids.forEach(q=>{q.hop=0.6;});}
  if(k>2.6)this.wv=null;};

 /* ---------- the flag and the shells ---------- */
 g.pretty=function(){if(this.ph!=='build')return;this.ph='deco';this.t0=0;this.hold=null;this.sel=null;this.bs.forEach(b=>{b.st='gone';});this.tray=DECO.map((n,i)=>({n,i,x:17+i*26,y:314,hx:17+i*26,hy:314,on:0}));this.say(SAY.flag,3);Sound.right(8);};
 g.top=function(){return this.ps.filter(p=>p.q>0).sort((a,b)=>(a.y-HIGH[a.k])-(b.y-HIGH[b.k])||Math.abs(a.x-CX)-Math.abs(b.x-CX))[0];};
 g.spots=function(){return [[-29,280],[29,280],[-78,280],[78,280],[0,300],[-52,302],[52,302]].map(q=>[CX+q[0],q[1]]);};
 g.put=function(d,tap){const X=d.x,Y=d.y,t=this.top();
  if(d.n==='flag'){if(t&&(tap||Math.hypot(X-t.x,Y-(t.y-HIGH[t.k]))<50||X>190&&X<462&&Y<300)){d.on=1;d.x=t.x;d.y=t.y-HIGH[t.k]+5+(t.q<3?7:0);this.points+=2;[523,659,784,1047].forEach((f,i)=>Sound.tone(f,0.16,'triangle',0.06,null,i*0.09));this.grain(d.x,d.y-10,16,{c:['#fff6c8','#ffe08a','#f36c68'],up:60,g:80});this.kids.forEach(k=>{k.hop=1;});S.toast(this,'+2',1);}else{d.x=d.hx;d.y=d.hy;}this.check();return;}
  if(tap){const l=this.spots().filter(q=>!this.deco.some(e=>Math.hypot(e.x-q[0],e.y-q[1])<14)&&!this.tray.some(e=>e.on&&e!==d&&Math.hypot(e.x-q[0],e.y-q[1])<14)),q=l[0];if(q){d.x=q[0];d.y=q[1];}}
  if(d.x>180&&d.x<472&&d.y>170&&d.y<318){d.on=1;this.points+=1;Sound.tone(880+d.i*70,0.08,'triangle',0.06);this.grain(d.x,d.y,5,{up:24});this.kids[d.i%2].hop=0.4;}else{d.x=d.hx;d.y=d.hy;}this.check();};
 g.check=function(){if(this.tray.length&&this.tray.every(d=>d.on))this.fast=1;};

 /* ---------- three o'clock ---------- */
 g.storm=function(){this.ph='rain';this.t0=0;this.hold=null;this.sel=null;this.wv=null;if(this.fin.busy())this.fin.stop();this.bs.forEach(b=>{if(b.p){b.p.b=null;b.p=null;}b.st='gone';});this.tray=this.tray.filter(d=>d.on);const n=this.built();for(const p of this.ps)this.points+=p.q>0?p.q:0;[0,1,2].forEach(i=>Sound.tone(80-i*10,0.7,'sawtooth',0.04,45,i*0.2));this.say(n?SAY.rain:SAY.none,3);
  this.kids.forEach((k,i)=>{k.job=null;k.hx=CX+(i?128:-124);k.hy=304;});};
 g.finish=function(){if(this.over)return;this.over=true;const n=this.built0,N=this.ps.length,won=n>=Math.ceil(N/2),s=this.points;this.rt.funEnd({won,score:s,text:n===N&&s>=N*3?'The best castle on the island!':n===N?'What a castle!':won?'Half a castle, all fun!':'The rain was faster!'});};
 g.snap=function(){const cv=document.createElement('canvas');cv.width=260;cv.height=132;const c=cv.getContext('2d');c.imageSmoothingEnabled=false;c.translate(-(CX-130),-184);this.ground(c);this.castle(c,this.rt.t,1);return cv;};

 /* ---------- the clockwork ---------- */
 g.update=function(dt){const rt=this.rt;this.t0+=dt;this.idle+=dt;S.toastStep(this,dt);if(this.talk){this.talk.t-=dt*(rt.talkT>0?0.5:1);if(this.talk.t<=0)this.talk=null;}
  for(const f of this.fx){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=f.g*dt;f.l-=dt;}this.fx=this.fx.filter(f=>f.l>0);for(const p of this.ps){if(p.pop>0)p.pop-=dt;if(p.heap>0)p.heap-=dt;}if(this.her.hop>0)this.her.hop-=dt;
  this.kidsGo(dt);
  if(/build|deco/.test(this.ph)){this.T-=dt*(this.fast?9:1);this.dim=clamp(1-this.T/(this.T0*0.24),0,1);if(this.T<8&&Math.ceil(this.T)!==this.sec&&!this.fast){this.sec=Math.ceil(this.T);Sound.tone(520,0.05,'triangle',0.04);}if(this.T<=0){this.storm();return;}
   this.wet=Math.max(0,this.wet-dt/34);if(this.pour>0){this.pour-=dt;this.wet=Math.min(1,this.wet+dt*1.1);this.grain(PIT.x+(Math.random()-0.5)*70,PIT.y-6,2,{c:['#a9d0f5','#5f8fcf','#befffa'],up:26});}
   if(this.wet<0.3&&this.ph==='build'&&!this.wv)this.once('dry',2.6);this.waving(dt);if(this.ph==='build')this.buckets(dt);}
  else if(this.ph==='rain'){this.dim=1;this.rain=Math.min(1,this.rain+dt*0.6);if(this.t0>0.6&&!this.shot){this.built0=this.built();this.shot=this.snap();}if(this.t0>1.4&&this.built0&&Math.floor(this.t0*2.4)!==this.hp){this.hp=Math.floor(this.t0*2.4);this.kids[this.hp%2].hop=0.35;}
   if(this.t0>(this.built0?4.4:2.4)){if(!this.built0){this.finish();return;}this.ph='wash';this.t0=0;this.say(SAY.wash,3);}}
  else if(this.ph==='wash'){this.wash=clamp(this.t0/2.6,0,1);const l=this.ps.filter(p=>p.q>0&&!p.fall).sort((a,b)=>a.y-b.y||b.x-a.x),o=this.ps.filter(p=>p.on!=null&&p.q>0&&!p.fall);if(l.length&&this.t0>0.3+(this.built0-l.length)*(2/this.built0)){const p=o[0]||l[0];p.fall=1;Sound.tone(140+Math.random()*40,0.2,'sine',0.08,60);this.grain(p.x,p.y-20,18,{w:40,h:24,up:26});this.kids.forEach(k=>{k.hop=0.5;});}if(this.t0>3.6)this.finish();}
  this.auto(dt);this.fin.step(dt);};
 g.buckets=function(dt){for(const b of this.bs){b.vx*=Math.exp(-dt*9);if(b.jig>0)b.jig-=dt;const go=(x,y,v)=>{const dx=x-b.x,dy=y-b.y,d=Math.hypot(dx,dy),m=v*dt;if(d<=m){b.x=x;b.y=y;return true;}b.x+=dx/d*m;b.y+=dy/d*m;b.vx=clamp(dx*0.05,-4,4);return false;};
   if(b.st==='back'){b.turn=Math.max(0,b.turn-dt*4);if(go(HOME[b.k][0],HOME[b.k][1],520))b.st=b.fill>=1?'home':'home';}
   else if(b.st==='wait'){if(this.sel!==b)b.st='back';}
   else if(b.st==='auto'&&b.go){if(b.go.pit){b.go.t+=dt;const x=PIT.x+Math.sin(b.go.t*9)*30;if(b.go.in||go(PIT.x,PIT.y+6,560)){b.go.in=1;b.x=x;b.y=PIT.y+6;b.fill=Math.min(1,b.fill+dt*0.75);if(Math.random()<dt*14){this.grain(b.x+(Math.cos(b.go.t*9)>0?18:-18),b.y-2,3,{up:36});}if(Math.floor(b.go.t*6)!==b.go.n){b.go.n=Math.floor(b.go.t*6);Sound.tone(190+b.fill*120,0.07,'sawtooth',0.018,120);}if(b.fill>=1){b.go=null;b.st='wait';this.sel=b;Sound.tone(520,0.08,'triangle',0.07,700);}}}
    else if(go(b.go.x,b.go.y,560)){const p=b.go.p;b.go=null;if(this.open(p))this.down(b,p);else b.st='back';}}
   else if(b.st==='down'){b.t+=dt;const h=this.hold&&this.hold.b===b&&this.hold.k==='lift'?this.hold:null,H=TALL[b.k]+6,lim=(62+(3-this.level)*8)*(0.55+0.45*this.wet);let to=b.lift;
    if(b.self){to=b.lift+lim*0.86*dt;}else if(h){h.t+=dt;to=clamp(h.l0+(h.y0-h.y),0,H+4);}
    const v=Math.max(0,to-b.lift)/Math.max(dt,0.004);b.v+=(v-b.v)*Math.min(1,dt*16);b.lift=to;b.hot=clamp(b.v/lim,0,2);if(b.v>lim){b.stress+=(b.v-lim)/lim*dt*5;if(Math.random()<dt*40)this.grain(b.p.x,b.p.y-b.lift,3,{w:WIDE[b.k],up:10});}
    if(b.lift>1&&b.lift-(b.ls||0)>5){b.ls=b.lift;Sound.tone(240+b.lift*5,0.05,'triangle',b.v>lim?0.05:0.025,200);}
    if(b.lift>=H){b.ls=0;b.self=0;if(h)this.hold=null;this.off(b);}
    else if(h&&this.fin.busy()===false&&!rtHeld(this)){this.hold=null;}}}};
 const rtHeld=me=>!!me.rt.hand||me.fin.down;
 g.kidsGo=function(dt){this.kids.forEach((k,i)=>{if(k.hop>0)k.hop-=dt;let tx=k.hx,ty=k.hy;const j=k.job;if(j){if(j.s===0){tx=i?690:-50;ty=250;}else{tx=clamp(CX+j.n[1],220,440)+(i?26:-26);ty=300;}}
   const dx=tx-k.x,dy=ty-k.y,d=Math.hypot(dx,dy),v=(j?230:150)*dt;k.mv=d>v;if(k.mv){k.x+=dx/d*v;k.y+=dy/d*v;k.d+=v;k.row=Math.abs(dx)>Math.abs(dy)?(dx<0?1:2):(dy<0?3:0);}else{k.x=tx;k.y=ty;k.row=0;if(j&&j.s===0)j.s=1;else if(j){this.deco.push({n:j.n[0],x:CX+j.n[1],y:j.n[2],pop:1});this.points+=1;k.job=null;k.hop=0.6;Sound.tone(990,0.08,'triangle',0.05,1320);this.grain(CX+j.n[1],j.n[2]-8,6,{c:['#fff6c8','#ffe08a'],up:36,g:60});}}});};

 /* ---------- keys and self-play: the same fingers ---------- */
 g.targets=function(){const o=[],sy=this.sy;if(!/build|deco/.test(this.ph))return o;if(this.wv&&this.wv.t<this.wv.at)o.push({id:'ditch',x:DITCH.x0,y:DITCH.y-16-sy,w:DITCH.x1-DITCH.x0,h:32});
  if(this.ph==='deco')return this.tray.filter(d=>!d.on).map(d=>({id:'d'+d.i,x:d.x-13,y:d.y-20-sy,w:26,h:30}));
  for(const b of this.bs)if(b.st!=='auto'&&b.st!=='hold')o.push({id:'b'+b.k,x:b.x-22,y:b.y-(b.k==='Q'?38:46)-b.lift-sy,w:44,h:46});if(this.sel)this.ps.forEach(p=>{if(this.open(p)&&p.k===this.sel.k)o.push({id:'p'+p.i,x:p.x-22,y:p.y-44-sy,w:44,h:44});});o.push({id:'pail',x:PAIL.x-20,y:PAIL.y-34-sy,w:40,h:40});return o;};
 g.pick=function(id){this.idle=0;if(id==='pail'){this.water();return;}if(id==='ditch'){this.dig(DITCH.x0,DITCH.x1);return;}if(id[0]==='d'){const d=this.tray[+id.slice(1)];if(d&&!d.on)this.put(d,true);return;}
  if(id[0]==='b'){const b=this.bs.find(q=>q.k===id[1]);if(!b)return;if(b.st==='down'){b.self=1;return;}if(b.fill>=1){b.st='wait';this.sel=b;}else this.fill(b);return;}
  if(id[0]==='p'){const p=this.ps[+id.slice(1)],b=this.sel;if(p&&b&&this.open(p)){this.sel=null;b.go={x:p.x,y:p.y-14,p};b.st='auto';}}};
 g.auto=function(dt){const rt=this.rt,f=this.fin,sy=this.sy;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(f.busy()||!/build|deco/.test(this.ph))return;this.act+=dt;if(this.act<0.22)return;this.act=0;const e=rt.err||0,bad=Math.random()<e;if(e>0.9&&Math.random()<0.85)return;
  if(this.wv&&this.wv.t<this.wv.at){if(this.cover(DITCH.x0,DITCH.x1)<0.9&&!this.wv.tried){this.wv.tried=1;f.go([[DITCH.x0-2,DITCH.y-sy],[bad?300:DITCH.x1+2,DITCH.y-sy,0.05]],null,360);return;}}
  if(this.ph==='deco'){const d=this.tray.find(q=>!q.on);if(!d){return;}const t=this.top(),q=d.n==='flag'?[t.x,t.y-HIGH[t.k]+6]:this.spots()[d.i%7];f.go([[d.x,d.y-6-sy,0.05],[q[0],q[1]+S.holdY()*0.7-sy,0.1]],null,520);return;}
  const b=this.bs.find(q=>q.st==='down');if(b){const y=b.y-24-b.lift-sy;f.go([[b.x,y,0.15],[b.x,y-(TALL[b.k]+12-b.lift),0.05]],null,bad?240:46);return;}
  if(this.wet<0.35&&!this.pour){f.go([[PAIL.x,PAIL.y-12-sy,0.1]],null,620);return;}
  const p=this.ps.find(q=>this.open(q));if(!p)return;const u=this.bs.find(q=>q.k===p.k);if(u.st!=='home')return;const h=u.k==='Q'?18:23,up=S.holdY()*0.6,o=[[u.x,u.y-h-sy,0.05]];
  if(u.fill<1){for(let i=0;i<9;i++)o.push([PIT.x+(i%2?34:-34),PIT.y-h+up+2-sy+(i%3)*2]);}o.push([p.x,p.y-h+up-sy,0.12]);f.go(o,null,560);};

 /* ---------- the picture ---------- */
 const put=(c,n,x,y,o)=>{const im=pic(BITS),b=B[n];if(!im||!b)return;o=o||{};x=Math.round(x-b[2]/2);y=Math.round(y);if(o.flip){c.save();c.translate(x,y+(o.h||b[3]));c.scale(1,-1);c.drawImage(im,b[0],b[1],b[2],b[3],0,0,b[2],b[3]);c.restore();}else c.drawImage(im,b[0],b[1],b[2],b[3],x,y,b[2],b[3]);};
 const foot=(c,n,x,y,o)=>put(c,n,x,y-B[n][3]+2,o);
 const shade=(c,x,y,rx,ry,a)=>{c.globalAlpha=a||0.24;c.fillStyle='#5f3a26';for(let j=-ry;j<ry;j++){const k=Math.round(rx*Math.sqrt(1-(j+0.5)*(j+0.5)/(ry*ry)));c.fillRect(Math.round(x)-k,Math.round(y)+j,k*2,1);}c.globalAlpha=1;};
 g.back0=function(){const im=pic(BG),v=this.rt.vw,W=Math.ceil(v.W)+3,H=Math.ceil(v.H)+2;if(this.bg&&this.bg.ok===!!im)return this.bg;const cv=document.createElement('canvas');cv.width=W;cv.height=H;const q=cv.getContext('2d'),x0=Math.ceil(v.l)+1;q.imageSmoothingEnabled=false;R(q,0,0,W,H,'#ecd6ac');
  if(im){const y=-this.sy,strip=(sy,h,dy,dh)=>{q.drawImage(im,0,sy,640,h,x0,dy,640,dh);q.save();q.translate(x0,0);q.scale(-1,1);q.drawImage(im,0,sy,640,h,0,dy,640,dh);q.restore();q.save();q.translate(x0+1280,0);q.scale(-1,1);q.drawImage(im,0,sy,640,h,0,dy,640,dh);q.restore();};strip(0,360,y,360);if(y>0)strip(0,3,0,y+1);
   /* the little painted castle sits under the plank: smooth sand over it, the sand beside it turned round, with a ragged edge */for(let j=0;j<46;j++){const e=(j<13?0:-12)+(j*7)%(j<13?8:11)+(j>41?9:0);q.save();q.translate(x0+102,y+306+j);q.scale(-1,1);q.drawImage(im,102,306+j,58-e,1,0,0,58-e,1);q.restore();}
   for(let yy=y+360,k=0;yy<H;yy+=12,k++)for(let x=-((k*37)%96),j=0;x<W;x+=96,j++){q.save();q.translate(x+(j%2?96:0),yy+(k%2?0:12));q.scale(j%2?-1:1,k%2?1:-1);q.drawImage(im,104,347,96,12,0,0,96,12);q.restore();}}
  this.bg={cv,ok:!!im,x0};return this.bg;};
 g.ground=function(c){const b=this.back0();c.drawImage(b.cv,-b.x0,this.sy);
  /* the ditch: cut into the sand, a ridge on its near side, water in it after the wave */
  const D=this.ditch,y=DITCH.y,t=this.rt.t;for(let i=0;i<D.length;i++){if(!D[i])continue;const x=DITCH.x0+i,e=Math.round(Math.sin(i*0.09)*3+Math.sin(i*0.31)),ed=!D[i-1]||!D[i+1];R(c,x,y+e-4,1,2,'#8f6042');R(c,x,y+e-2,1,6,this.moat?(Math.sin(i*0.4+t*3)>0.75?'#befffa':i%7<4?'#2bbcbf':'#36b3ae'):ed?'#8f6042':'#a87650');R(c,x,y+e+4,1,3,hash(i)>0.5?'#fbe6bd':'#f2d3a0');R(c,x,y+e+7,1,1,'#b38058');}};
 g.plan0=function(c,p,t){/* where a piece goes: its shape drawn in the sand */const w=WIDE[p.k]/2-3,h=HIGH[p.k],x=p.x,y=p.y,on=this.sel?this.sel.k===p.k:this.hold&&this.hold.b?this.hold.b.k===p.k:true,k=0.5+0.5*Math.sin(t*5+p.i),col=on?'#fffaf0':'#c99a6a';c.globalAlpha=on?0.55+0.45*k:0.7;
  const L0=(x0,y0,x1,y1)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));for(let i=0;i<=n;i++)if(i%6<4){const X=Math.round(x0+(x1-x0)*i/n),Y=Math.round(y0+(y1-y0)*i/n);R(c,X+1,Y+1,2,2,'#8f6042');R(c,X,Y,2,2,col);}};
  const tw=p.k==='R'?15:p.k==='Q'?25:4;L0(x-w,y-2,x+w,y-2);L0(x-w,y-2,x-tw,y-h+7);L0(x+w,y-2,x+tw,y-h+7);if(p.k==='C')L0(x-tw,y-h+7,x+tw,y-h+7);else{const n=p.k==='R'?5:7;for(let i=0;i<n;i++){const a=x-tw+tw*2*i/n,b=x-tw+tw*2*(i+1)/n,Y=y-h+(i%2?10:4);L0(a,Y,b,Y);}}c.globalAlpha=1;};
 g.piece=function(c,p){const up=p.pop>0?Math.round(Math.sin(p.pop/0.3*Math.PI)*3):0;if(p.fall){foot(c,p.k+'H',p.x,p.on!=null?this.ps[p.on].y:p.y);return;}if(p.heap>0&&!p.q){c.globalAlpha=Math.min(1,p.heap*2);foot(c,p.k+'H',p.x,p.y);c.globalAlpha=1;return;}
  if(p.q)foot(c,p.k+(3-p.q),p.x,p.y-up);else if(p.b){const b=p.b,s=b.stress,h=Math.round(b.lift);c.save();c.beginPath();c.rect(p.x-34,p.y-h-1,68,h+5);c.clip();foot(c,p.k+(s<0.35?0:s<1.1?1:2),p.x,p.y);c.restore();}};
 g.castle=function(c,t,still){const l=this.ps.filter(p=>p.on==null).sort((a,b)=>a.y-b.y);const one=(p)=>{if((p.q||p.b)&&p.on==null&&!p.fall)shade(c,p.x+7,p.y-1,WIDE[p.k]/2+3,4,0.22);this.piece(c,p);if(!still&&!p.q&&!p.b&&!(p.heap>0)&&this.ph==='build'&&this.open(p))this.plan0(c,p,t);if(p.b&&!still)this.drawBucket(c,p.b,t);};
  for(const y of[...new Set(l.map(p=>p.y))]){const row=l.filter(p=>p.y===y);row.forEach(p=>{one(p);this.ps.filter(q=>q.on===p.i).forEach(one);});}
  if(this.wash<0.6){const f=this.tray.find(d=>d.n==='flag'&&d.on);this.deco.concat(this.tray.filter(d=>d.on&&d!==f)).forEach(d=>put(c,d.n,d.x,d.y-(d.n==='door'?B.door[3]:B[d.n][3]-4)));if(f)this.flag(c,f.x,f.y,t);}};
 g.flag=function(c,x,y,t){const im=pic(BITS),b=B.flag;if(!im)return;const X=Math.round(x)-1,Y=Math.round(y)-20;c.drawImage(im,b[0],b[1],3,b[3],X,Y,3,b[3]);for(let i=3;i<b[2];i++)c.drawImage(im,b[0]+i,b[1],1,9,X+i,Y+Math.round(Math.sin(t*6-i*0.45)*i*0.09),1,9);};
 g.drawBucket=function(c,b,t){if(b.st==='gone')return;const n='b'+b.k,h=B[n][3];if(b.st==='down'){const sh=b.lift>0&&b.hot>0.8?Math.round(Math.sin(t*60)*(b.hot>1?1.5:0.7)):b.jig>0?Math.round(Math.sin(b.jig*40)*1.5):0;put(c,n,b.x+sh,b.y-h+2-b.lift,{flip:1});
   /* how fast: a small bar beside the bucket, green to red, and an arrow that says up */
   const x=Math.round(b.x+B[n][2]/2+5),y=Math.round(b.y-b.lift-h+2),k=clamp((b.hot||0)/1.4,0,1);if(b.lift>0||this.hold&&this.hold.b===b){step(c,x,y,9,h-2,INK);R(c,x+2,y+2,5,h-6,'#fff4dc');const q=Math.round((h-6)*k);R(c,x+2,y+2+(h-6)*0.29,5,1,'#cf4436');R(c,x+2,y+h-4-q,5,q,k>0.71?'#cf4436':k>0.55?'#f2b632':'#2f9e68');}
   else{const u=Math.round(Math.abs(Math.sin(t*4))*5),cx=Math.round(b.x),ay=Math.round(b.y-h-8-u);for(let i=0;i<8;i++)R(c,cx-1-i,ay-9+i,2*i+2,1.2,INK);R(c,cx-4,ay-2,8,8,INK);for(let i=0;i<6;i++)R(c,cx-i,ay-7+i,2*i,1.2,GOLD);R(c,cx-2,ay-3,4,7,GOLD);}
   return;}
  const lift=b.st==='hold'?0:b.st==='wait'?Math.round(Math.abs(Math.sin(t*5))*4):0,x=b.x,y=b.y-lift,on=inPit(b.x,b.y,1.15);if(b.st!=='hold'||!on)shade(c,b.x+4,b.y,B[n][2]/2-4,4,0.25);c.save();c.translate(Math.round(x),Math.round(y)-h/2);if(!on)c.rotate(clamp(b.vx*0.02,-0.12,0.12));c.translate(-Math.round(x),-(Math.round(y)-h/2));foot(c,n,x,y);
  if(b.fill>0){const r=B[n][2]/2-5,top=y-h+(b.k==='Q'?5:7),e=Math.round(b.fill*(b.k==='Q'?5:8));if(b.fill<0.35){R(c,x-r*0.6,top+1,r*1.2,2,'#8f6042');}else for(let i=-Math.round(r);i<=r;i++){const u=i/r,q=Math.round(Math.sqrt(1-u*u)*e);R(c,Math.round(x)+i,top+2-q,1,q+2,u<-0.2?'#e3bb86':u<0.4?'#cfa06f':'#b38058');R(c,Math.round(x)+i,top+2-q,1,1,u<0.3?'#f2d3a0':'#cfa06f');}}c.restore();
  if(b.fill>0&&b.fill<1&&(b.st==='hold'||b.st==='auto')){const X=Math.round(x)-20,Y=Math.round(y-h-14);step(c,X,Y,40,9,INK);R(c,X+2,Y+2,36,5,'#fff4dc');R(c,X+2,Y+2,Math.round(36*b.fill),5,'#c98a4a');}};
 g.man=function(c,id,x,y,row,fr,talk){const im=pic(C+id+(talk?'-talk':'-walk')+'.png');if(im)c.drawImage(im,fr*48,(talk?0:row)*64,48,64,Math.round(x)-24,Math.round(y)-63,48,64);};
 g.sky=function(c,t){/* the clock: the sun, and the cloud that comes for it, between the two halves of the top bar */const v=this.rt.vw,y=26+v.top+this.sy,x0=176,k=clamp(1-this.T/this.T0,0,1),x=462-(462-x0-4)*k;const disc=(X,Y,r,f)=>{c.fillStyle=f;for(let j=-r;j<r;j++){const w=Math.round(Math.sqrt(r*r-(j+0.5)*(j+0.5)));c.fillRect(X-w,Y+j,w*2,1);}};
  for(let i=0;i<10;i++){const a=i*Math.PI/5+t*0.25,q=16+(i%2)*2;for(let j=0;j<4;j++)R(c,Math.round(x0+Math.cos(a)*(q+j))-1,Math.round(y+Math.sin(a)*(q+j))-1,2,2,'#ffd95a');}disc(x0,y,13,'#d98a1f');disc(x0,y,12,'#ffc93c');disc(x0-3,y-3,8,'#ffe08a');for(let X=x0+26;X<x-40;X+=9)R(c,X,y,4,2,'rgba(255,255,255,0.8)');
  if(this.T<8&&this.ph!=='rain'&&Math.sin(t*10)>0&&!this.fast){c.globalAlpha=0.5;R(c,x-4,y+17,3,6,'#cfe0ee');R(c,x+10,y+19,3,6,'#cfe0ee');c.globalAlpha=1;}put(c,'cloud',x+Math.sin(t*1.5),y-22);};
 g.draw=function(c,t){const rt=this.rt,v=rt.vw,l=-v.l,W=Math.ceil(v.W)+1,H=Math.ceil(v.H)+1,sy=this.sy;c.imageSmoothingEnabled=false;c.save();c.translate(0,-sy);this.ground(c);
  for(let i=0;i<26;i++){const x=Math.floor(hash(i)*640),y=118+Math.floor(hash(i+99)*50),k=(t*0.5+hash(i+7))%1;if(x<120&&y<150||k>0.35)continue;const q=Math.sin(k/0.35*Math.PI);c.globalAlpha=q*0.9;R(c,x-1,y,3,1,'#ffffff');if(q>0.7)R(c,x,y-1,1,3,'#ffffff');c.globalAlpha=1;}
  const gl=pic(GULL);if(gl&&this.rain<0.4)for(let i=0;i<2;i++){const x=(i*330+t*(15+i*4))%760-60,y=88+i*12+Math.sin(t*1.3+i)*5;c.drawImage(gl,Math.sin(t*4+i*2)>0.3?188:160,44,24,9,Math.round(x),Math.round(y),24,9);}
  this.sky(c,t);
  /* the wave: a sheet of water with a white lip that runs up the sand; a ditch stops it */
  const w=this.wv;if(w){if(w.t<w.at){const k=w.t/w.at;for(let i=0;i<5;i++){const x=(i*140+t*40)%700-30;R(c,Math.round(x),160+Math.round(Math.sin(t*3+i)*2),40+k*30,2,'#ffffff');R(c,Math.round(x)+6,163+Math.round(Math.sin(t*3+i)*2),30+k*30,2,'#befffa');}
    /* where the ditch goes */const a=0.55+0.45*Math.sin(t*7);for(let x=DITCH.x0;x<DITCH.x1;x+=10){if(this.ditch[x-DITCH.x0]&&this.ditch[x-DITCH.x0+6])continue;c.globalAlpha=a;R(c,x,DITCH.y-1,7,4,INK);R(c,x+1,DITCH.y,5,2,GOLD);c.globalAlpha=1;}}
   else for(let x=211;x<552;x++){const i=x-DITCH.x0,stop=i>=0&&i<this.ditch.length&&this.ditch[i],far=Math.abs(x-CX),e=174+(w.y-176)*Math.sqrt(Math.max(0,1-Math.pow(far/(x<CX?116:226),2)))+Math.sin(x*0.035+1)*6+Math.sin(x*0.13+t*5)*2,y=Math.round(stop?Math.min(e,DITCH.y+1):e);if(y<=175)continue;
    /* deep at the back, thin at the lip, with old foam lines sliding on it */const m=Math.round(174+(y-174)*0.55);c.globalAlpha=0.85;R(c,x,172,1,m-172,'#5fd3cd');c.globalAlpha=0.68;R(c,x,m,1,y-m,'#8ff0e4');c.globalAlpha=1;for(let j=1;j<4;j++){const q=Math.round(172+(y-172)*(j*0.24)+Math.sin(x*0.07+j*2+t*2)*3);if(((x+j*37+Math.floor(t*9))%46)<24)R(c,x,q,1,j===2?2:1,'#e9fffd');}
    R(c,x,y-4,1,2,'#befffa');R(c,x,y-2,1,(x*7)%5>1?3:2,'#ffffff');R(c,x,y+1,1,2,'#b38058');}}
  /* the pit of wet sand, paler when it dries, and the pail */
  put(c,'pit',PIT.x,PIT.y-27);if(this.wet<0.8){c.globalAlpha=(0.8-this.wet)*0.8;c.fillStyle='#fbe6bd';for(let j=-16;j<17;j++){const k=Math.round(50*Math.sqrt(1-j*j/289));for(let i=-k;i<k;i+=2)if(((i+j*3)&3)!==1)c.fillRect(PIT.x+i,PIT.y+j,2,1);}c.globalAlpha=1;}else if(this.wet>0.9){c.globalAlpha=0.5;for(let i=0;i<5;i++)R(c,PIT.x-40+i*18,PIT.y-8+(i*7)%17,7,1,'#befffa');c.globalAlpha=1;}
  shade(c,PAIL.x+3,PAIL.y,15,4);if(this.pour>0){c.save();c.translate(PAIL.x-14,PAIL.y-22);c.rotate(-0.9*Math.sin(clamp(this.pour,0,1)*Math.PI));foot(c,'pail',0,14);c.restore();}else{foot(c,'pail',PAIL.x,PAIL.y);if(this.wet<0.3&&this.ph==='build'&&Math.sin(t*6)>0)S.ring(c,PAIL.x,PAIL.y-14,22,t);}
  /* people behind the castle, the castle, and people in front of it */
  const kid=k=>{const up=k.hop>0?Math.round(Math.abs(Math.sin(k.hop*10))*7):0;shade(c,k.x,k.y-1,9,3);this.man(c,k.id,k.x,k.y-up,k.row||0,k.mv?Math.floor(k.d/9)%4:0);if(k.job&&k.job.s===1)put(c,k.job.n[0],k.x,k.y-64);},hy=268;
  const talk=!!this.talk&&rt.talkT>0;shade(c,176,hy-1,11,3);const hu=this.ph==='rain'&&this.built0?Math.round(Math.abs(Math.sin(t*6))*4):0;this.man(c,'her',176,hy-hu,talk?0:2,talk?2+Math.floor(t*7)%2:0,talk);
  this.kids.filter(k=>k.y<286).forEach(kid);this.castle(c,t);this.kids.filter(k=>k.y>=286).forEach(kid);
  /* the plank, the buckets, or the shells */
  if(/build|deco/.test(this.ph)){shade(c,84,326,82,5,0.2);put(c,'plank',83,307);}
  if(this.ph==='build'){this.bs.filter(b=>b.st!=='down').sort((a,b)=>(a.st==='hold'?1:0)-(b.st==='hold'?1:0)||a.y-b.y).forEach(b=>this.drawBucket(c,b,t));}
  if(this.ph==='deco')this.tray.forEach(d=>{if(d.on)return;const held=this.hold&&this.hold.d===d,y=d.y+(held?0:-Math.round(Math.abs(Math.sin(t*3+d.i))*2));if(!held){c.globalAlpha=0.35;R(c,Math.round(d.x)-6,d.y+1,12,2,'#2a1206');c.globalAlpha=1;}if(d.n==='flag')this.flag(c,d.x,y,t);else{const b=B[d.n],im=pic(BITS);if(im)c.drawImage(im,b[0],b[1],b[2],b[3],Math.round(d.x-b[2]),Math.round(y-b[3]*2+2),b[2]*2,b[3]*2);}});
  if(this.ph==='deco'&&!this.tray[0].on){const p=this.top();if(p)S.ring(c,p.x,p.y-HIGH[p.k]-2,13,t);}
  for(const f of this.fx)R(c,Math.round(f.x),Math.round(f.y),f.s,f.s,f.c);
  if(this.dim>0.01){c.save();c.globalCompositeOperation='multiply';c.globalAlpha=0.62*this.dim;R(c,l,sy,W,H,'#9a96b8');c.restore();}
  if(this.rain>0){c.globalAlpha=0.8*this.rain;for(let i=0;i<150*this.rain;i++){const x=l+(i*97.3)%W,y=sy+((t*(2+(i%5)*0.2)+i*0.619)%1)*(H+20)-10;R(c,Math.round(x),Math.round(y),1,8,i%3?'#cfe0ee':'#ffffff');}for(let i=0;i<34;i++){const k=(t*2.3+i*0.37)%1,x=l+(i*131+Math.floor(t*2.3+i*0.37)*67)%W,y=196+(i*47+Math.floor(t*2.3+i*0.37)*29)%150,r=1+Math.round(k*4);R(c,x-r,y,2,1,'#fff');R(c,x+r-1,y,2,1,'#fff');}c.globalAlpha=1;}
  c.restore();
  if(this.talk)S.bubble(c,rt,{x:172,y:207-sy,text:this.talk.s,shown:true,min:8,max:256});
  S.toastDraw(c,this,CX,Math.max(46+v.top,150-sy));this.help(c,t);this.fin.draw(c);};
 /* nobody moves for a while: the hand shows the next thing to do */
 g.help=function(c,t){if(this.idle<3.2||this.rt.isAuto()||!/build|deco/.test(this.ph))return;const k=(t*0.42)%1,sy=this.sy;let l=null;if(this.wv&&this.wv.t<this.wv.at)l=[[DITCH.x0,DITCH.y],[DITCH.x1,DITCH.y]];else if(this.ph==='deco'){const d=this.tray.find(q=>!q.on),p=this.top();if(d&&p)l=[[d.x,d.y],d.n==='flag'?[p.x,p.y-HIGH[p.k]]:this.spots()[d.i%7]];}
  else{const b=this.bs.find(q=>q.st==='down');if(b)l=[[b.x,b.y-22-b.lift],[b.x,b.y-74]];else{const p=this.ps.find(q=>this.open(q)),u=p&&this.bs.find(q=>q.k===p.k);if(u)l=u.fill<1?[[u.x,u.y-20],[PIT.x-26,PIT.y-6],[PIT.x+26,PIT.y-4],[PIT.x-26,PIT.y-6]]:[[u.x,u.y-20],[p.x,p.y-16]];}}
  if(!l)return;const n=l.length-1,q=Math.min(n-0.001,k*1.2*n),i=Math.floor(q),f=q-i,x=l[i][0]+(l[i+1][0]-l[i][0])*f,y=l[i][1]+(l[i+1][1]-l[i][1])*f-sy;S.hand(c,x,y,true);};
 g.hud=function(c,rt,runner){const y=5+rt.vw.top,v=rt.vw;c.save();c.beginPath();c.rect(492,0,200+v.r,60+v.top);c.clip();runner(c,rt);c.restore();
  wood(c,6,y,82,28);const im=pic(BITS),b=B.R0;if(im)c.drawImage(im,b[0],b[1],b[2],b[3],12,y+3,18,20);text(c,(this.built0!=null?this.built0:this.built())+' / '+this.ps.length,82,y+13.5,20,'#fff','right','J');wood(c,92,y,46,28);text(c,String(this.points+(this.ph==='rain'||this.ph==='wash'?0:this.ps.reduce((a,p)=>a+p.q,0))),115,y+13.5,20,'#ffe08a','center','J');};
 g.result=function(c){const rt=this.rt,r=rt.res||rt.makeResult(false),b=rt.resultButtons(),k=L.keysHints(),t=rt.t,on=Math.sin(t*4)>0.6&&rt.stateT>=0.8,s=r.points==null?this.points:r.points;
  wood(c,37,3,246,176);panel(c,42,24,236,150,'#fff4dc',{flat:1});text(c,r.text||'Good try!',160,14.5,15,'#ffe08a','center','J');
  if(this.shot){R(c,84,29,152,80,INK);R(c,85,30,150,78,'#fffaf0');c.imageSmoothingEnabled=false;c.drawImage(this.shot,0,0,260,132,88,33,144,72);R(c,146,26,28,7,'rgba(250,228,136,0.9)');}
  text(c,s+(s===1?' point':' points')+(s?'!':''),r.coins?136:160,119,18,INK,'center','J');if(r.coins){P.coin(c,184,113);text(c,'+'+r.coins,200,119,16,'#8a5a32','left','J');}if(r.best!=null&&r.best>0)text(c,r.newBest&&r.won?'Your best so far!':'Best: '+r.best+' points',160,134,10,r.newBest&&r.won?'#2f8f73':'#6b5a45','center');
  const btn=(q,s,main,sel)=>{panel(c,q.x,q.y,q.w,q.h,main?(on?'#3aa587':P.TEAL):P.CREAM,main?{lip:'#8fdcc0',foot:'#1c5c49'}:{});text(c,s,q.x+q.w/2-(main&&k?8:0),q.y+q.h/2-0.8,main?14:11,main?'#fff':INK,'center',main?'J':0);if(main&&k){step(c,q.x+q.w-20,q.y+4,12,q.h-9,INK);step(c,q.x+q.w-19,q.y+5,10,q.h-11,P.CREAM);text(c,'E',q.x+q.w-14,q.y+q.h/2-0.8,11,INK,'center','J');}if(sel){c.strokeStyle=GOLD;c.lineWidth=2;c.strokeRect(q.x-2,q.y-2,q.w+4,q.h+4);c.lineWidth=1;}};
  btn(b.again,'Again',false,k&&rt.resultSel===0);btn(b.go,'Go on',true,k&&rt.resultSel===1);};
 g.allLines=function(){return Object.keys(SAY).map(k=>[HER,SAY[k]]);};
 return g;
});
})();
