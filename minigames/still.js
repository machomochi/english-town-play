/* EnglishTown fun break: Stay Still (the film set on Central Square, March; opens on day 18 at the soldiers' bench, with Daniel
   and the extras). plans/03-march/mini-games.md, "Stay Still (new)". She is an extra in a soldier's armour, in the front of a crowd
   of about twenty before the wooden gate. The film camera hangs from a rail and its cone of light sweeps over them.
     the light on her           hands off the screen. Any touch then, or a touch on somebody who stands in the light: "Cut! Who moved?"
     the light somewhere else   things go wrong, and she puts them right before it comes back:
       hat     her helmet slips over her eyes                 tap
       fly     a fly sits on her nose                         swipe it away (a tap only makes it hop)
       sleep   the old soldier beside her falls asleep        poke him, before he topples over
       pigeon  a pigeon lands on a helmet                     tap: it flies off
       turn    Daniel turns his head to look at the camera    drag his head back the other way
   What is still wrong when the light reaches that person spoils the take. (What starts in the light counts only from the next time.)
   The camera gets faster with every good take, and sometimes it stops and comes back early: the rail squeaks and the red lamp
   blinks first, always. A take is 18 seconds (the strip of film along the bottom); the score is good takes in a row; three spoiled takes and
   Mr Fang says "Lunch!". Levels: 1 one thing at a time, Daniel behaves until the third take; 2 two at a time; 3 faster, no marks over people.
   Keys: E, Space or an arrow puts right the thing that is most urgent (never in the light!).
   The fun frame (fun.js): no hearts, a best score, a stamp, at most 2 coins. No English test.
   Pictures: film-still-*.png (made by code from the game's own people, set and square: the big ones are three times the town's size).
   Needs minigames.js, parts.js, stage.js and fun.js first. Plain script, offline. */
(function(){
'use strict';
const MG=window.MiniGames;if(!MG||!MG.register||!MG.fun||!MG.stage)return;
const L=MG.lib,P=MG.parts,S=MG.stage,{rnd,pick,Sound,pic,keysHints}=L,{R,step,text,textW,panel,wood,INK,GOLD,CREAM}=P;
const A='assets/world/film-still-',PPL=A+'people.png',MID=A+'mid.png',SQ=A+'square.png',CAM=A+'camera.png',BIRD='assets/world/film-clap-pigeon.png',CH='assets/characters/char-';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k);};
const TAKE=18,BEST=6,IN=66; /* seconds in a take; the most takes in a row; how near the middle of the light counts as in it */
/* goal: good takes in a row for a good round; v: how fast the light goes, up: faster with every good take; n: how much goes wrong at once;
   gap: seconds between two troubles; eta: at least this long before the light gets there; back: how often it comes back early */
const LV=[null,{goal:2,v:138,up:16,n:1,gap:1.6,eta:2.4,back:0.14,turn:2},{goal:3,v:168,up:18,n:2,gap:1.25,eta:1.85,back:0.28,turn:1},{goal:3,v:192,up:19,n:2,gap:0.95,eta:1.6,back:0.4,turn:0}];
const LIFE={sleep:[6,5,4.2]};
const F='fang',D='bf',QUIET='Quiet, please.',ACTION='And... action!',AGAIN='Again, please.';
const CUT={touch:'Cut! Who moved?',hat:'Cut! Fix your hat!',fly:"Cut! What's on your nose?",sleep:'Cut! Is he sleeping?',fall:'Cut! Wake up, old man!',pigeon:'Cut! No birds, please!',turn:"Cut! Don't look at the camera!"};
const GOOD=['Cut! Very good. One more!','Cut! I love it. One more!','Cut! Nobody moved! One more!'],PERFECT='Cut! Perfect. Thank you, everybody!',LUNCH="OK, that's lunch!",ME='Was I good?';
/* the five in front: their row in the picture, where they stand */
const FRONT=[{id:'lady',row:3,s:-2},{id:'old',row:1,s:-1},{id:'her',row:0,s:0},{id:'him',row:2,s:1},{id:'guard',row:4,s:2}];
/* the crowd: [picture, x, how far down the square]; the middle ones are twice the town's size, the far ones as big as in the town */
const MIDS=[[0,34,0],[2,264,2],[1,376,0],[3,150,4],[1,488,4],[0,606,0]];
const FARS=[['maid',58],['soldier',104],['soldier-3',140],['lady',196],['soldier-2',232],['soldier',300],['soldier-3',342],['maid',404],['soldier',446],['lady',500],['soldier-2',540],['soldier-3',584]];

const layer=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};

MG.titles.still='Stay Still';
MG.register('still',function(){
 const g={view:{minH:288},voice:F,controls:'tap',cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:'STAY STILL',
  card:{host:'Mr Fang',face:'assets/characters/face-fang.png',goal:"Fix things in the dark. Don't move in the light!"}};
 g.makeWords=function(list,ctx,opts){this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));return [];};
 g.init=function(rt){this.rt=rt;this.L=LV[this.level];MG.fun(rt,this,{better:'more',unit:n=>n+(n===1?' good take':' takes in a row')});this.frame(rt);
  S.preload([PPL,MID,SQ,CAM,BIRD].concat(['maid','lady','soldier','soldier-2','soldier-3'].map(n=>CH+n+'-walk.png')));
  this.f=FRONT.map(p=>Object.assign({tr:null,lit:false,jolt:0,look:0,fid:rnd(0,9),hop:0},p));this.by={};this.f.forEach(p=>this.by[p.id]=p);
  this.far=FARS.map(([w,x],i)=>({w,x:x+rnd(-5,5),dy:(i%3)*7+rnd(0,3),t:rnd(0,8),r:0,fr:0}));this.mid=MIDS.map(([r,x,dy])=>({r,x,dy,t:rnd(0,8),c:0}));
  this.row=0;this.best=0;this.bad=0;this.take=1;this.fx=[];this.dust=[];for(let i=0;i<46;i++)this.dust.push({a:Math.random(),b:rnd(-1,1),s:rnd(0.02,0.07),t:rnd(0,9)});
  this.birds=[];this.sp=null;this.fang=0;this.fin=new S.Finger(this);this.hold=null;this.dk=0;this.act=0;this.seen={};this.over=false;this.fixed=0;this.light={x:-140,d:1,sp:0,to:760,ph:'go',w:0};this.t=0;
  this.st='wait';this.stT=0;this.onView(rt.vw);};
 g.begin=function(){this.ready();};
 g.drawHelp=function(){};
 g.onView=function(v){const H=this.H=Math.round(v.H-v.bot);this.F=H-15;this.z=clamp(H/300,0.96,1.24);const gap=Math.min(118,110*this.z);this.f.forEach(p=>{p.x=Math.round(320+p.s*gap);});
  this.hz=Math.round(Math.max(H*0.5,this.F-150*this.z-(H>340?16:0)));this.railY=v.top+7;};

 /* ---------- talking ---------- */
 g.say=function(id,s,min){this.sp={id,s,t:Math.max(min||0,0.75+s.length*0.05)};S.speak(this.rt,[[id,s]]);};
 g.onHear=g.onHint=function(){};

 /* ---------- a take ---------- */
 g.go=function(st){this.st=st;this.stT=0;};
 g.ready=function(){this.go('ready');this.f.forEach(p=>{p.tr=null;p.lit=false;p.fallD=0;p.look=0;});this.light={x:-150,d:1,sp:0,to:790,ph:'go',w:0};this.cut=null;this.said=0;this.hold=null;this.say(F,this.take===1?QUIET:AGAIN,1.1);};
 g.roll=function(){this.go('roll');this.left=TAKE;this.gap=0.5;this.sp=null;this.plan(1,true);Sound.tone(1500,0.03,'square',0.05);Sound.tone(420,0.07,'square',0.07,160,0.03);};
 /* one way along the rail: to the end, or only part of it */
 g.speed=function(){return (this.L.v+this.L.up*this.row)*rnd(0.9,1.12);};
 g.plan=function(d,first){const l=this.light;l.d=d;l.sp=this.speed();l.ph='go';l.back=false;l.to=d>0?790:-150;
  if(!first&&Math.random()<this.L.back+this.row*0.03){const t=pick([150,250,320,390,490]);if((t-l.x)*d>120){l.to=t;l.back=true;}}};
 /* seconds until the light reaches x (0: it is there now) */
 g.eta=function(x){const l=this.light;if(Math.abs(l.x-x)<IN)return 0;const ahead=(x-l.x)*l.d>0,near=x-l.d*IN;if(l.ph==='go'&&ahead&&(l.to-near)*l.d>=0)return Math.abs(near-l.x)/l.sp;
  const back=l.ph==='go'?Math.abs(l.to-l.x)/l.sp+(l.back?0.95:0.35):Math.max(0,l.w),from=l.ph==='go'?l.to:l.x,sp=(this.L.v+this.L.up*this.row)*1.12;return back+Math.max(0,Math.abs(from-x)-IN)/sp;};
 g.lightStep=function(dt){const l=this.light;if(l.ph==='go'){const left=(l.to-l.x)*l.d,slow=l.back?clamp(left/40+0.25,0.25,1):1;l.x+=l.d*l.sp*slow*dt;
   if(l.back&&left<70&&!l.told){l.told=true;Sound.tone(1900,0.22,'sawtooth',0.03,1300);Sound.tone(2300,0.2,'sawtooth',0.022,1500,0.16);}
   if((l.to-l.x)*l.d<=0){l.x=l.to;l.ph='stop';l.w=l.back?rnd(0.95,1.5):rnd(0.35,1.1);}}
  else{l.w-=dt;if(l.w<=0){l.told=false;this.plan(-l.d);}}
  this.tick2=(this.tick2||0)+dt*l.sp*(l.ph==='go'?1:0);if(this.tick2>46){this.tick2=0;Sound.tone(150,0.03,'square',0.012,110);}};
 g.inLight=function(p){return this.st==='roll'&&Math.abs(this.light.x-p.x)<IN;};

 /* ---------- what goes wrong ---------- */
 g.kinds=function(p){const o=[];if(p.id==='her')o.push('hat','fly');if(p.id==='old')o.push('sleep','sleep');if(p.id==='him'&&this.row+this.bad+ (this.level-1)>=this.L.turn)o.push('turn','turn');if(p.id==='guard'||p.id==='him'||p.id==='old')o.push('pigeon');if(p.id==='lady'&&this.row+this.level>=2)o.push('fly');return o;};
 g.spawn=function(){const L=this.L,max=L.n+(this.row>=3?1:0)+(this.level===1&&this.row>=1&&this.left<11?1:0),now=this.f.filter(p=>p.tr).length;if(now>=max)return false;
  const need=Math.max(1,L.eta-this.row*0.08)+now*0.4,o=[];for(const p of this.f){if(p.tr||p.busy>0||this.inLight(p)||this.eta(p.x)<need)continue;for(const k of this.kinds(p)){if(k==='turn'&&this.eta(p.x)<need+0.2)continue;if(k===this.lastK&&Math.random()<0.7)continue;o.push([p,k]);if(p.id==='her')o.push([p,k]);}}
  if(!o.length)return false;const [p,k]=pick(o);this.lastK=k;this.trouble(p,k);return true;};
 g.trouble=function(p,k){const q=p.tr={k,t:0,p};this.seen[k]=(this.seen[k]||0)+1;if(k==='hat'){Sound.tone(520,0.12,'triangle',0.05,300);}
  if(k==='fly'){q.x=pick([-1,1])*70;q.y=-60;Sound.tone(230,0.35,'sawtooth',0.018,260);}if(k==='pigeon'){q.in=0;q.side=pick([-1,1]);Sound.tone(500,0.08,'sine',0.04,380);Sound.tone(470,0.1,'sine',0.04,360,0.12);}
  if(k==='turn'){q.d=this.light.x<p.x?-1:1;Sound.tone(330,0.08,'triangle',0.04,420);}if(k==='sleep'){q.life=LIFE.sleep[this.level-1]-Math.min(1.2,this.row*0.15);q.d=pick([-1,1]);Sound.tone(190,0.4,'triangle',0.05,120);}};
 g.fix=function(p){const q=p.tr;if(!q)return;p.tr=null;p.busy=0.7;this.fixed++;const y=this.headY(p);if(q.k==='pigeon')this.birds.push({x:p.x,y:y-26,d:q.side,t:0});if(q.k==='sleep'){p.jolt=0.35;p.wide=0.5;}if(q.k==='hat')p.clunk=0.25;if(q.k==='fly')this.birds.push({fly:true,x:p.x,y:y+38,d:pick([-1,1]),t:0});if(q.k==='turn')p.jolt=0.2;
  Sound.right(Math.min(10,2+(this.fixed%5)));for(let i=0;i<9;i++){const a=i/9*6.28;this.fx.push({x:p.x+Math.cos(a)*20,y:y+30+Math.sin(a)*20,vx:Math.cos(a)*90,vy:Math.sin(a)*90,l:0.32,c:i%2?'#ffe08a':'#ffffff'});}};
 g.caught=function(p,why){if(this.st!=='roll')return;this.go('cut');this.cut={p,why};this.bad++;this.was=this.row;this.row=0;this.take++;this.hold=null;this.fin.stop();this.said=0;this.rt.shakeT=0.25;p.jolt=0.3;
  Sound.tone(900,0.16,'sawtooth',0.05,120);Sound.wrong();this.f.forEach(q=>{q.look=q===p?0:q.x<p.x?1:-1;});};

 /* ---------- hands ---------- */
 g.headY=function(p){return this.F-186*this.z;};
 g.at=function(x,y){let b=null,d=58*this.z;if(y<this.headY(this.f[0])-46)return null;for(const p of this.f){const e=Math.abs(p.x-x);if(e<d){d=e;b=p;}}return b;};
 g.touch=function(p){const her=this.by.her;if(this.inLight(her)){this.caught(her,'touch');return true;}if(p&&this.inLight(p)){this.caught(p,'touch');return true;}return false;};
 g.onDown=function(x,y){if(this.st!=='roll')return true;const p=this.at(x,y);if(this.touch(p))return true;this.hold={p,x0:x,y0:y,x,y,done:false};if(!p)return true;const q=p.tr;
  if(!q){p.jolt=0.18;Sound.tone(300,0.05,'triangle',0.03,240);return true;}
  if(q.k==='hat'||q.k==='sleep'||q.k==='pigeon'){this.fix(p);this.hold.done=true;}return true;};
 g.onMove=function(x,y){const h=this.hold;if(!h||h.done||this.st!=='roll')return;h.x=x;h.y=y;const p=h.p,q=p&&p.tr;if(!q)return;const dx=x-h.x0,dy=y-h.y0;
  if(q.k==='fly'&&Math.hypot(dx,dy)>24){if(!this.touch(p))this.fix(p);h.done=true;}
  if(q.k==='turn'){q.pull=clamp(dx*-q.d/30,0,1);if(dx*-q.d>30){if(!this.touch(p))this.fix(p);h.done=true;}}};
 g.onUp=function(){const h=this.hold;this.hold=null;if(!h||h.done||!h.p||!h.p.tr)return;const q=h.p.tr;if(q.k==='turn')q.pull=0;if(q.k==='fly'){q.buzz=0.4;Sound.tone(240,0.2,'sawtooth',0.02,300);}};
 g.onTap=function(){return false;};
 /* a key: the most urgent thing that can be put right without being seen; none, and she only fidgets */
 g.key=function(){if(this.st!=='roll')return;if(this.touch(null))return;const o=this.f.filter(p=>p.tr&&!this.inLight(p)).sort((a,b)=>this.eta(a.x)-this.eta(b.x));if(o.length)this.fix(o[0]);else{const bad=this.f.find(p=>p.tr);if(bad)this.touch(bad);else this.by.her.jolt=0.18;}};
 g.onAct=function(){this.key();};g.onDir=function(){this.key();};

 /* ---------- time ---------- */
 g.update=function(dt){const rt=this.rt;this.t+=dt;this.stT+=dt;const st=this.st;if(this.over)return;
  if(this.sp&&(this.sp.t-=dt)<=0)this.sp=null;
  const want=st==='roll'?1:st==='ready'?clamp(this.stT-0.6,0,1):0.12;this.dk+=(want-this.dk)*Math.min(1,dt*4);
  const fw=st==='ready'||st==='cut'&&this.stT>0.5||st==='good'&&this.stT>0.25||st==='end'?1:0;this.fang+=clamp(fw-this.fang,-dt*3.2,dt*4.5);
  for(const p of this.f){p.jolt=Math.max(0,p.jolt-dt);p.busy=Math.max(0,(p.busy||0)-dt);p.wide=Math.max(0,(p.wide||0)-dt);p.clunk=Math.max(0,(p.clunk||0)-dt);p.fid+=dt;}
  for(const b of this.birds)b.t+=dt;this.birds=this.birds.filter(b=>b.t<1.6);for(const q of this.fx){q.x+=q.vx*dt;q.y+=q.vy*dt;q.l-=dt;}this.fx=this.fx.filter(q=>q.l>0);
  if(st==='ready'){if(this.said===0&&this.stT>(this.take===1?1.7:1.3)){this.said=1;this.say(F,ACTION,1.1);}if(this.said===1&&this.stT>(this.take===1?3.1:2.6))this.roll();}
  else if(st==='roll'){this.left-=dt;this.lightStep(dt);this.gap-=dt;if(this.gap<=0&&this.left>1.2)this.gap=this.spawn()?this.L.gap*rnd(0.75,1.3)*Math.max(0.6,1-this.row*0.06):0.12;
   for(const p of this.f){const lit=this.inLight(p),q=p.tr;if(q){q.t+=dt;if(q.buzz>0)q.buzz-=dt;if(q.k==='sleep'&&q.t>q.life&&!lit){this.caught(p,'fall');return;}}
    if(lit&&!p.lit&&q&&q.t>0.25){this.caught(p,q.k);return;}if(lit&&this.hold&&p.id==='her'){this.caught(p,'touch');return;}if(lit&&!q&&p.id==='her'&&p.lit&&!this.teased&&Math.abs(this.light.x-p.x)<26&&this.left>4){this.teased=true;const l=this.light;if(this.level+this.row>=3&&Math.random()<0.4&&!(l.back&&Math.abs(l.to-p.x)<210))this.trouble(p,'fly');}if(!lit&&p.id==='her')this.teased=false;p.lit=lit;}
   if(this.left<=0){this.row++;this.best=Math.max(this.best,this.row);this.take++;this.go('good');this.said=0;this.hold=null;this.fin.stop();this.f.forEach(p=>{p.tr=null;p.hop=rnd(0,0.3);});Sound.right(6);Sound.tone(523,0.3,'triangle',0.05,null,0.1);Sound.tone(784,0.4,'triangle',0.05,null,0.2);}}
  else if(st==='good'){if(!this.said&&this.stT>0.35){this.said=1;this.say(F,this.row>=BEST?PERFECT:GOOD[(this.take)%GOOD.length],1.5);}if(this.stT>2.9){if(this.row>=BEST)this.finish('Nobody moved! Perfect!');else this.ready();}}
  else if(st==='cut'){if(!this.said&&this.stT>0.6){this.said=1;this.say(F,CUT[this.cut.why],1.7);}
   if(this.said===1&&this.cut.why==='turn'&&this.stT>2.7){this.said=2;this.say(D,ME,1.2);}
   if(this.stT>(this.cut.why==='turn'?4.1:3)){if(this.bad>=3){this.go('end');this.said=0;}else this.ready();}}
  else if(st==='end'){if(!this.said){this.said=1;this.say(F,LUNCH,1.6);this.f.forEach(p=>{p.tr=null;p.look=0;});Sound.tone(660,0.12,'triangle',0.06);Sound.tone(880,0.2,'triangle',0.06,null,0.12);}if(this.stT>2.2)this.finish();}
  this.crowd(dt);this.auto(dt);this.fin.step(dt);};
 g.finish=function(s){if(this.over)return;this.over=true;const n=this.best,w=n>=this.L.goal;this.rt.funEnd({won:w,score:n,text:s||(w?'You are a real actor!':n?'So close! Try again.':'Lunch time! Try again.')});};
 g.crowd=function(dt){for(const q of this.far.concat(this.mid)){const lit=this.st==='roll'&&Math.abs(this.light.x-q.x)<IN+14;q.lit=lit;if(lit)continue;q.t-=dt;if(q.t<=0){q.t=rnd(0.35,1.9);q.r=pick([0,0,0,1,2]);q.fr=pick([0,0,1,3]);q.c=pick([0,0,1,2]);q.up=Math.random()<0.2?0.3:0;}if(q.up>0)q.up-=dt;}};

 /* ---------- it plays itself ---------- */
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(this.st!=='roll'||f.busy()||this.hold)return;this.act-=dt;if(this.act>0)return;const her=this.by.her;
  if(rt.err&&Math.random()<rt.err*0.5){this.act=0.9;if(Math.random()<0.4)f.go([[her.x,this.headY(her)+40,0.05]],null,900);return;}
  if(this.eta(her.x)<0.32)return;const o=this.f.filter(p=>p.tr&&(p.tr.t>0.85||this.eta(p.x)<1)&&this.eta(p.x)>0.25).sort((a,b)=>this.eta(a.x)-this.eta(b.x));if(!o.length)return;const p=o[0],q=p.tr,y=this.headY(p)+44;
  const pts=q.k==='fly'?[[p.x-14,y,0],[p.x+26,y-14,0]]:q.k==='turn'?[[p.x,y,0],[p.x-q.d*40,y,0]]:[[p.x,q.k==='sleep'?y+60:y-14,0.03]];f.go(pts,null,1000);this.act=0.12;};

 /* ---------- the picture ---------- */
 g.draw=function(c,t){const v=this.rt.vw,H=Math.ceil(v.H),l=-Math.ceil(v.l)-1,W=Math.ceil(v.W)+3,F=this.F;
  this.back(c,l,W,H);this.drawFar(c);this.drawMid(c);
  for(const p of this.f)this.man(c,p,t);
  this.dark(c,l,W,H,t);this.rig(c,l,W,t);
  for(const p of this.f)if(p.tr)this.over2(c,p,t);
  for(const p of this.f)if(p.tr&&this.st==='roll')this.mark(c,p,t);
  for(const b of this.birds)this.bird(c,b);
  for(const q of this.fx)R(c,Math.round(q.x)-1,Math.round(q.y)-1,3,3,q.c);
  if(this.st==='cut'&&this.said<2)this.bang(c,t);if(this.take===1&&(this.st==='ready'||this.st==='roll'&&this.stT<1.6)){const X=this.by.her.x,Y=this.headY(this.by.her)-30-Math.abs(Math.sin(t*5))*7;for(let i=0;i<11;i++){R(c,X-12+i,Y+i-1,24-2*i,3,INK);}R(c,X-6,Y-15,12,16,INK);R(c,X-4,Y-13,8,14,GOLD);for(let i=0;i<9;i++)R(c,X-9+i,Y+i,18-2*i,1,GOLD);}
  this.boss(c,t);this.strip(c,l,W,t);if(this.st==='ready')this.slate(c,t);this.talkDraw(c);this.fin.draw(c);};
 g.back=function(c,l,W,H){const im=pic(SQ);if(!im){R(c,l,0,W,H,'#6b6aa0');return;}const y=this.hz-290;if(y>0)R(c,l,0,W,y+1,'#3b4a86');c.drawImage(im,320-450,y);if(y+560<H)R(c,l,y+560,W,H-y-560,'#e2d2ae');};
 g.drawFar=function(c){const y0=this.hz+26;for(const q of this.far.slice().sort((a,b)=>a.dy-b.dy)){const im=pic(CH+q.w+'-walk.png'),y=Math.round(y0+q.dy);P.shadow(c,Math.round(q.x),y-1,11);if(!im)continue;c.drawImage(im,(q.lit?0:q.fr)*48,(q.lit?0:q.r)*64,48,64,Math.round(q.x)-24,y-62-(q.up>0?2:0),48,64);}};
 g.drawMid=function(c){const im=pic(MID),y0=this.hz+Math.round((this.F-this.hz)*0.62);for(const q of this.mid){const y=y0+q.dy;P.shadow(c,q.x,y-2,22);if(im)c.drawImage(im,(q.lit?0:q.c)*96,q.r*128,96,128,q.x-48,y-125-(q.up>0?3:0),96,128);}};
 /* one of the five in front */
 g.man=function(c,p,t){const im=pic(PPL),z=this.z,q=p.tr,st=this.st,free=st!=='roll',lit=this.inLight(p);let col=0,lean=0,dy=0,dx=0;
  if(q&&q.k==='sleep'){const k=clamp(q.t/q.life,0,1);col=1;lean=q.d*(0.04+0.3*k*k)+Math.sin(t*3)*0.015;}
  else if(q&&q.k==='turn')col=q.d<0?3:4;
  else if(p.look)col=p.look<0?3:4;
  else if((p.fid%3.4)<0.13&&!lit)col=1;
  if(p.wide>0)col=2;
  if(st==='cut'&&this.cut.p===p){if(this.cut.why==='fall'){p.fallD=p.fallD||(q&&q.d)||1;lean=p.fallD*(0.34+1.15*ease(this.stT/0.4));col=1;}else if(this.cut.why==='turn')col=2;else col=(this.stT*5|0)%2?2:0;}
  if((st==='good'||st==='end')&&this.stT>p.hop){dy=-Math.abs(Math.sin((this.stT-p.hop)*7))*7*(this.stT<1.6||st==='end'?1:0);col=dy<-3?2:col;}
  if(st==='roll'&&!lit&&!q)dy=Math.round(Math.sin(p.fid*2.2+p.s)*0.8);
  if(p.jolt>0)dx=Math.round(Math.sin(p.jolt*60)*2.5);
  P.shadow(c,p.x,this.F-1,34*z);if(!im)return;c.save();c.translate(p.x+dx,this.F+Math.round(dy));if(lean)c.rotate(lean);c.scale(z,z);c.drawImage(im,col*144,p.row*192,144,192,-72,-189,144,192);
  if(p.id==='her')this.helmet(c,p,im,t);
  if(q&&q.k==='pigeon')this.sit(c,q,p.id==='her'?0:0,t);
  if(q&&q.k==='turn'){/* he smiles at the camera */const s=q.d;R(c,s*26,-138,2,5,'#fff');}
  c.restore();
  };
 /* what must be seen in the dark too: the fly, and that he sleeps */
 g.over2=function(c,p,t){const q=p.tr,z=this.z;if(!q)return;if(q.k==='fly'){c.save();c.translate(p.x,this.F);c.scale(z,z);this.flyOn(c,p,q,t);c.restore();}
  if(q.k==='sleep'&&!(this.st==='cut'&&this.cut.p===p))for(let i=0;i<3;i++){const k=(t*0.6+i/3)%1;c.globalAlpha=1-k*k;const X=p.x+q.d*(22+46*Math.min(1,q.t/q.life))+k*24,Y=this.headY(p)+30-k*46,s2=16+k*12;text(c,'z',X+1.5,Y+1.5,s2,INK,'center','J');text(c,'z',X,Y,s2,'#fff','center','J');c.globalAlpha=1;}};
 g.helmet=function(c,p,im,t){const q=p.tr;let x=0,y=0,a=0;if(q&&q.k==='hat'){const k=Math.min(1,q.t*5);y=21*k;a=0.2*k;x=4*k+Math.sin(t*9)*0.6;}if(p.clunk>0)y=-Math.sin(p.clunk*12)*5;
  if(this.st==='cut'&&this.cut.p===p&&this.cut.why==='hat'){y=21;a=0.2;x=4;}c.save();c.translate(x,-168+y);c.rotate(a);c.drawImage(im,0,192*6,144,60,-72,-33,144,60);c.restore();};
 g.sit=function(c,q,_,t){const im=pic(BIRD),k=ease(Math.min(1,q.t*3.2)),x=q.side*(1-k)*70,y=-186-(1-k)*50;if(im)c.drawImage(im,k<1?26:0,0,26,20,Math.round(x)-22,Math.round(y)-34+(Math.sin(t*6)>0.7?2:0),44,34);};
 g.flyOn=function(c,p,q,t){const k=ease(Math.min(1,q.t*2.6)),b=q.buzz>0?q.buzz*40:0,nose=p.id==='lady'?[5,-126]:[-2,-126],x=mix(q.x,nose[0],k)+(1-k)*Math.sin(t*20)*8+b*Math.sin(t*30),y=mix(-200,nose[1],k)-b*0.7;const f=Math.floor(t*24)%2;
  step(c,x-14+(f?1:0),y-14+(f?3:0),13,10,INK);step(c,x-13+(f?1:0),y-13+(f?3:0),11,8,'#dff0ff');step(c,x+1-(f?1:0),y-14+(f?3:0),13,10,INK);step(c,x+2-(f?1:0),y-13+(f?3:0),11,8,'#dff0ff');step(c,x-7,y-7,14,15,INK);step(c,x-6,y-6,12,13,'#4f6b4a');R(c,x-5,y-1,10,2,'#2c3f2c');R(c,x-5,y+3,10,2,'#2c3f2c');R(c,x-5,y-6,4,4,'#e2584a');R(c,x+1,y-6,4,4,'#e2584a');for(const i of [-9,7])for(const j of [-1,4])R(c,x+i,y+j,3,1,INK);};
 g.bird=function(c,b){if(b.fly){const x=b.x+b.d*b.t*190,y=b.y-b.t*110+Math.sin(b.t*30)*6;R(c,x-3,y-2,6,5,INK);R(c,x-5,y-5,4,3,'#e6f4ff');R(c,x+1,y-5,4,3,'#e6f4ff');return;}const im=pic(BIRD);if(im)c.drawImage(im,Math.floor(b.t*12)%2?26:0,0,26,20,Math.round(b.x+b.d*b.t*170)-22,Math.round(b.y-b.t*150-20*b.t*b.t)-10,44,34);};

 /* ---------- dark and light ---------- */
 g.cone=function(){const l=this.light,F=this.F,tx=320+(l.x-320)*0.55,tilt=clamp((tx-l.x)/420,-0.45,0.45),ax=tx-Math.sin(tilt)*45,ay=this.railY+15+Math.cos(tilt)*45,cy=F-86*this.z,rx=90,ry=F-cy+8;return {tx,tilt,ax,ay,cx:l.x,cy,rx,ry,F};};
 /* the light's edge: from the lens round the bottom of the pool and back */
 function beam(q,o,k){const rx=o.rx*k,ry=o.ry*k;q.beginPath();q.moveTo(o.ax-15,o.ay);q.bezierCurveTo(o.ax-22,o.ay+18,o.cx-rx,o.cy-ry*0.95,o.cx-rx,o.cy+6);q.bezierCurveTo(o.cx-rx,o.cy+ry*0.82,o.cx-rx*0.62,o.cy+ry,o.cx,o.cy+ry);q.bezierCurveTo(o.cx+rx*0.62,o.cy+ry,o.cx+rx,o.cy+ry*0.82,o.cx+rx,o.cy+6);q.bezierCurveTo(o.cx+rx,o.cy-ry*0.95,o.ax+22,o.ay+18,o.ax+15,o.ay);q.closePath();}
 g.dark=function(c,l,W,H,t){const k=this.dk,s=1;if(!this.mk||this.mk.width!==W||this.mk.height!==H){this.mk=layer(W,H);}const q=this.mk.getContext('2d'),on=this.st==='roll'||this.st==='cut',o=this.cone();
  q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-over';q.globalAlpha=1;q.clearRect(0,0,W,H);const m=(a,b)=>Math.round(mix(a,b,k));q.fillStyle='rgb('+m(226,116)+','+m(212,112)+','+m(232,176)+')';q.fillRect(0,0,W,H);q.translate(-l,0);
  if(on){q.globalCompositeOperation='destination-out';for(const [z,a] of [[1.1,0.3],[1.05,0.4],[1,1]]){q.globalAlpha=a;beam(q,o,z);q.fill();}}
  c.save();c.globalCompositeOperation='multiply';c.drawImage(this.mk,l,0);c.restore();
  /* the lanterns on the gate */
  c.save();c.globalCompositeOperation='lighter';for(const x of [-73,64]){const X=320+x,Y=this.hz-68,r=44+Math.sin(t*2+x)*2,gr=c.createRadialGradient(X,Y,2,X,Y,r);gr.addColorStop(0,'rgba(255,150,70,'+(0.25+0.4*k)+')');gr.addColorStop(1,'rgba(255,90,30,0)');c.fillStyle=gr;c.fillRect(X-r,Y-r,r*2,r*2);}
  if(on){const red=this.st==='cut',gr=c.createLinearGradient(o.ax,o.ay,o.cx,o.F);const C=red?'255,120,90':'255,232,170';gr.addColorStop(0,'rgba('+C+',0.58)');gr.addColorStop(0.26,'rgba('+C+',0.2)');gr.addColorStop(0.5,'rgba('+C+',0.07)');gr.addColorStop(1,'rgba('+C+',0.05)');c.fillStyle=gr;beam(c,o,1.05);c.globalAlpha=0.6;c.fill();beam(c,o,1);c.globalAlpha=1;c.fill();beam(c,o,0.62);c.globalAlpha=0.35;c.fill();c.globalAlpha=1;
   /* dust that floats in it */
   for(const d of this.dust){const a=(d.a+t*d.s)%1,y=o.ay+(o.F-o.ay)*a,w=mix(14,o.rx*0.9,Math.min(1,a*1.7)),x=mix(o.ax,o.cx,Math.min(1,a*1.4))+d.b*w+Math.sin(t+d.t)*4;c.globalAlpha=0.35+0.4*Math.sin(t*2+d.t);if(c.globalAlpha>0)R(c,Math.round(x),Math.round(y),2,2,'#fff2c8');}c.globalAlpha=1;}
  c.restore();};
 g.rig=function(c,l,W,t){const y=this.railY,L2=this.light,o=this.cone(),im=pic(CAM);
  R(c,l,y-6,W,3,INK);R(c,l,y-5,W,1,'#76859e');for(let x=l-((l%24)+24)%24;x<l+W;x+=24){for(let i=0;i<12;i++){R(c,x+i,y-4+Math.round(i*0.5),1,2,'#39435a');R(c,x+12+i,y+2-Math.round(i*0.5),1,2,'#39435a');}}R(c,l,y+2,W,4,INK);R(c,l,y+3,W,1,'#8c99ae');
  const x=Math.round(o.tx),tilt=o.tilt,warn=this.st==='roll'&&L2.back&&(L2.told||L2.ph==='stop'),sh=warn?Math.round(Math.sin(t*50)):0;if(!im)return;const w=im.naturalWidth;
  c.save();c.translate(x+sh,y+3);c.drawImage(im,0,0,w,14,-w/2,0,w,14);c.translate(0,12);c.rotate(tilt);c.drawImage(im,0,14,w,im.naturalHeight-14,-w/2,0,w,im.naturalHeight-14);
  const rec=this.st==='roll'&&(warn?Math.sin(t*26)>0:true);if(rec){R(c,10,8,6,6,warn?'#ff5a4a':'#ff3b30');R(c,11,9,2,2,'#ffd0c8');if(warn){c.save();c.globalCompositeOperation='lighter';const gr=c.createRadialGradient(13,11,1,13,11,30);gr.addColorStop(0,'rgba(255,60,40,0.9)');gr.addColorStop(1,'rgba(255,40,20,0)');c.fillStyle=gr;c.fillRect(-18,-20,62,62);c.restore();}}
  c.restore();if(warn)for(let i=0;i<4;i++){const a=(t*5+i*0.27)%1;R(c,x-20+i*13+Math.round(a*6*(i%2?1:-1)),y+4-Math.round(a*2)+Math.round(a*a*14),2,2,a<0.5?'#fff6c8':'#ffb648');}};
 /* over somebody who needs her: a mark, and the first times the hand that shows how */
 g.mark=function(c,p,t){const q=p.tr;if(Math.abs(this.light.x-p.x)<98||q.t<0.2)return;const y=this.headY(p),n=this.seen[q.k];if(this.level<3){const b=Math.round(Math.abs(Math.sin(t*6))*4),X=p.x+38,Y=y+2-b;step(c,X-8,Y-11,16,22,INK);step(c,X-7,Y-10,14,20,GOLD);R(c,X-2,Y-7,4,8,INK);R(c,X-2,Y+4,4,4,INK);}
  if(n<=(this.level===1?2:1)&&!this.rt.isAuto()&&Math.abs(this.light.x-this.by.her.x)>98){const k=(t*1.3)%1;if(q.k==='fly'||q.k==='turn'){const d=q.k==='turn'?-q.d:1;S.hand(c,p.x+d*(-26+52*ease(k*1.3)),y+66,k<0.8);}else S.hand(c,p.x+4,y+(q.k==='sleep'?100:40),k<0.5);}};
 g.bang=function(c,t){const p=this.cut.p,k=Math.min(1,this.stT*7),down=this.cut.why==='fall'?ease(this.stT/0.4):0,y=mix(this.headY(p)-8,this.F-84*this.z,down);c.save();c.translate(p.x+(p.fallD||1)*down*150*this.z,y);c.scale(1.7-0.7*k,1.7-0.7*k);step(c,-10,-16,20,30,INK);step(c,-9,-15,18,28,'#e23b2e');R(c,-2,-11,5,13,'#fff');R(c,-2,5,5,5,'#fff');c.restore();};
 /* Mr Fang comes in from the right, in front of everybody */
 g.boss=function(c,t){if(this.fang<=0)return;const im=pic(PPL),z=this.z*1.06,x=this.fangX(),talk=this.sp&&this.sp.id===F&&(t*8|0)%2;P.shadow(c,x,this.F+3,36*z);if(im)c.drawImage(im,(talk?2:this.st==='ready'||this.st==='cut'?3:0)*144,5*192,144,192,Math.round(x-72*z),Math.round(this.F+4-189*z),Math.round(144*z),Math.round(192*z));};
 g.fangX=function(){const v=this.rt.vw;return Math.round(mix(700+v.r,572,ease(this.fang)));};
 g.talkDraw=function(c){const q=this.sp;if(!q)return;const him=this.by.him,x=q.id===F?this.fangX():him.x,y=this.headY(him)-(q.id===F?8:2);P.say(c,q.s,x,Math.max(y,78+this.rt.vw.top),{quiet:true,max:634});};
 /* the film that runs along the bottom: how much of the take is done */
 g.strip=function(c,l,W,t){const y=this.H-11,k=this.st==='roll'?1-this.left/TAKE:this.st==='good'?1:this.st==='cut'?1-this.left/TAKE:0,bot=Math.ceil(this.rt.vw.H)-y;R(c,l,y,W,bot,'#14110f');const x1=Math.round(l+(W)*clamp(k,0,1));
  for(let x=l-((l%16)+16)%16;x<l+W;x+=16){R(c,x+5,y+1,4,1,'#cbb894');R(c,x+5,y+9,4,1,'#cbb894');const done=x+8<x1;R(c,x+1,y+3,14,5,done?(this.st==='cut'?'#b8433a':'#ffc93c'):'#3a332d');if(done)R(c,x+1,y+3,14,1,this.st==='cut'?'#e07a6a':'#ffe9a0');}
  R(c,x1-1,y-3,3,bot+3,INK);R(c,x1,y-2,1,bot+2,'#fff');};
 /* the clapperboard before a take */
 g.slate=function(c,t){const e=this.stT,go=this.said===1,k=ease(Math.min(1,e*3))*(go?1-ease((e-(this.take===1?2.7:2.2))*4):1),x=Math.round(mix(-150,96,k)),y=Math.round(this.F-150),open=go?0.32*(1-ease((e-(this.take===1?2.2:1.8))*9)):0.32;
  panel(c,x-60,y,120,74,'#262c38',{lip:'#4a5468',foot:'#161a22'});text(c,'TAKE',x-22,y+38,20,'#cbd3e0','center','J');text(c,String(this.take),x+28,y+36,40,'#fff','center','J');R(c,x-50,y+62,100,1,'#5a6478');
  const bar=()=>{step(c,0,-13,120,13,INK);for(let i=0;i<8;i++){c.fillStyle=i%2?'#f4ecd8':'#1c2028';c.beginPath();c.moveTo(3+i*14.5,-1.5);c.lineTo(10+i*14.5,-11.5);c.lineTo(24+i*14.5,-11.5);c.lineTo(17+i*14.5,-1.5);c.fill();}};c.save();c.beginPath();c.restore();
  c.save();c.translate(x-60,y+2);c.rotate(-open);bar();c.restore();};

 /* ---------- the frame: her own score, and a card in the full-screen look ---------- */
 g.hud=function(c,rt){const y=5+rt.vw.top,s=String(this.row),q=P.hudBoxes(rt).pause;wood(c,6,y,66,28);/* a reel of film: good takes in a row */{const X=22,Y=y+13;const D=(r,f)=>{c.fillStyle=f;c.beginPath();c.arc(X,Y,r,0,7);c.fill();};D(10,INK);D(8.8,'#c9ced6');D(7.4,'#aab2bf');for(let i=0;i<5;i++){const a=i*1.2566-1.57;c.fillStyle=INK;c.beginPath();c.arc(X+Math.cos(a)*5,Y+Math.sin(a)*5,1.9,0,7);c.fill();}R(c,X-1,Y-1,2,2,INK);}text(c,s,52,y+13.5,22,'#fff','center','J');
  wood(c,76,y,72,28);for(let i=0;i<3;i++){const x=83+i*21,bad=i<this.bad;step(c,x,y+10,17,12,INK);R(c,x+1,y+11,15,10,bad?'#6b3f2c':'#f4ecd8');if(!bad){R(c,x+3,y+14,11,1.5,'#a89a80');R(c,x+3,y+17,7,1.5,'#a89a80');}c.save();c.translate(x,y+9);c.rotate(bad?0:-0.24);R(c,0,-3,17,5,INK);for(let j=0;j<4;j++)R(c,1.5+j*4,-2,2.2,3,bad?'#6b3f2c':'#f4ecd8');c.restore();
   if(bad)for(let j=-6;j<=6;j++){R(c,x+7.5+j,y+14+j*0.8,2.4,2.4,'#ff5a48');R(c,x+7.5+j,y+14-j*0.8,2.4,2.4,'#ff5a48');}}
  wood(c,q.x,q.y,q.w,q.h);const mx=q.x+q.w/2,my=q.y+q.h/2-1.5;R(c,mx-6,my-6,4,12,'#fff');R(c,mx+2,my-6,4,12,'#fff');if(keysHints())text(c,'P',q.x+q.w-5,q.y+q.h-9,14,'#f3cf8a','right','J');};
 g.frame=function(rt){const pr=Object.getPrototypeOf(rt),me=this,swap=(k,f,run)=>{const o=P[k];P[k]=f(o);try{return run();}finally{P[k]=o;}};
  rt.drawView=function(){swap('hud',()=>(c,r)=>me.hud(c,r),()=>pr.drawView.call(this));};
  rt.pointer=function(x,y,e){return swap('hudHit',o=>(r,a,b)=>o(r,a,b)==='pause'?'pause':null,()=>pr.pointer.call(this,x,y,e));};
  rt.payCoin=function(){if(this.jar+this.jarPending<2)this.jarPending++;};rt.drawResult=function(c){me.result(c,this);};};
 g.result=function(c,rt){const r=rt.res||rt.makeResult(false),k=keysHints(),t=rt.stateT,im=pic(PPL),b=rt.resultButtons(),on=Math.sin(rt.t*4)>0.6&&t>=0.8;
  wood(c,37,3,246,176);panel(c,42,24,236,150,CREAM,{flat:1});text(c,r.text||'Well done!',160,14.5,16,'#ffe08a','center','J');
  /* the two of them, and what Daniel wants to know */
  if(im){c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';const h=Math.abs(Math.sin(Math.min(t,1.3)*8))*4;S.blob(c,72,96,15,0.25);S.blob(c,108,96,15,0.25);c.drawImage(im,(r.won?2:0)*144,0,144,192,48,32-(r.won?h:0),48,64);c.drawImage(im,0,192*6,144,60,48,28-(r.won?h:0),48,20);c.drawImage(im,(t*7|0)%2&&t<1.6?288:0,192*2,144,192,84,32,48,64);c.imageSmoothingEnabled=false;}
  const s=ME,w=textW(c,s,12)+16;panel(c,136,46,w,24,'#fff');for(let i=0;i<4;i++){R(c,136-i,54+i,1.2,8-2*i,INK);if(i<3)R(c,137-i,55+i,1.2,6-2*i,'#fff');}text(c,s,136+w/2,56.8,12,INK,'center');
  if(r.points!=null)text(c,r.points===1?'1 good take':r.points+' takes in a row',160,109,20,INK,'center','J');if(r.best!=null&&!r.newBest)text(c,'Best: '+r.best,160,125,11,'#6b5a45','center');
  if(r.newBest){const z=Math.max(1,1.8-t*2.4);c.save();c.translate(160,128);c.rotate(-0.06);c.scale(z,z);const w2=textW(c,'NEW BEST!',14,'J')+14;step(c,-w2/2,-9,w2,18,P.RED);step(c,-w2/2+2,-7,w2-4,14,'#fff8ea');text(c,'NEW BEST!',0,0.3,14,P.RED,'center','J');c.restore();}
  const btn=(q,s2,main,key)=>{panel(c,q.x,q.y,q.w,q.h,main?(on?'#3aa587':P.TEAL):CREAM,main?{lip:'#8fdcc0',foot:'#1c5c49'}:{});text(c,s2,q.x+q.w/2-(key?8:0),q.y+q.h/2-0.8,main?14:11,main?'#fff':INK,'center',main?'J':0);if(key){step(c,q.x+q.w-20,q.y+4,12,q.h-9,INK);step(c,q.x+q.w-19,q.y+5,10,q.h-11,CREAM);text(c,key,q.x+q.w-14,q.y+q.h/2-0.8,11,INK,'center','J');}};
  if(r.coins){P.coin(c,141,142);text(c,'+'+r.coins,157,148,16,'#8a5a32','left','J');}btn(b.again,'Again',false);btn(b.go,'Go on',true,k?'E':'');
  if(k&&rt.resultSel>=0){const q=rt.resultSel===0?b.again:b.go;c.strokeStyle=GOLD;c.lineWidth=2;c.strokeRect(q.x-2,q.y-2,q.w+4,q.h+4);c.lineWidth=1;}};
 g.allLines=function(){return [[F,QUIET],[F,ACTION],[F,AGAIN],[F,PERFECT],[F,LUNCH],[D,ME]].concat(GOOD.map(s=>[F,s]),Object.values(CUT).map(s=>[F,s]));};
 return g;
});
})();
