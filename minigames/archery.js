/* EnglishTown fun break: Archery (October, the archery ground in the Minister's Yard, from day 11). Plan: plans/10-october/mini-games.md.
   Archery is what young nobles do all day, and they dare her to try. The ground is seen over her own arms: a big black and red bow, the
   straw target far away. She puts a finger anywhere and pulls back: the string comes back and the bow really bends. Fully drawn, small
   moves of the finger turn the bow; the bronze ring she looks through drifts with her slow breath. She lets go, and the arrow flies in a
   low arc, thuds into the straw and shivers, or lands in the grass.
   Ten arrows. After every two the servant carries the target further back; the wind changes with every arrow and her breath gets quicker.
   The wind shows in the silk flag, the reeds and the flying seeds, and it carries the arrow; far arrows also fall a little. So the first
   arrow at each place teaches the second. Level 1: a silk thread on the ring ends in a jade bead, just where the arrow will go. Level 2:
   the thread shows only some of the wind. Level 3: no thread, more wind. The tenth arrow is for a bronze bell that swings on its frame.
   Fair: the same aim in the same wind always lands in the same place. She may let the string go back before it is fully drawn. After nine
   seconds her arm is tired and the string slips. Doing nothing: the arrow is put down after a while, so the round always ends.
   No English test, no hearts, no reading (the fun frame, fun.js). The score is the points of ten arrows, 100 at most.
   The first three times one arrow is shown first. The bow, hands, arrow, ring, targets, bell and flag: tools/draft/ying/archery.py.
   Parts of this file: numbers, a round, her finger, a shot, self-play, the look, the card at the end.
   Needs minigames.js, parts.js, stage.js and fun.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{Sound,pic}=L,{R,step,text,textW,panel,wood,INK,GOLD}=P;
const A='assets/october/item-archery-',CH='assets/characters/',BG='assets/october/scene-archery.png',FACE=CH+'face-ying-guard.png',MAN='yingman',TAU=Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);},rnd=(a,b)=>a+Math.random()*(b-a),px=Math.round;
/* ---------- numbers ---------- */
const RS=[42,40,38,36,34,32,30,28,26,24,22,20,19],PLACE=[0,0,3,3,6,6,9,9,12,12],HZ=163,CUT=46;
/* wind and drop in pixels at the furthest place, how wide her breath moves the ring, what a good round is */
const LV=[null,{wind:15,drop:9,sway:6.5,need:45},{wind:22,drop:12,sway:8,need:50},{wind:29,drop:15,sway:10,need:55}];
const PULL=58,GAIN=0.55,TIRED=9;
const footY=r=>HZ+1.98*r,placeX=r=>392+(42-r)/23*92;
const BELL={x:462,foot:219};
/* where the ring, the nock and the ends of the bow are, all from G, the hand that holds the bow (the same numbers as archery.py) */
const RING=[56,-48],nock=p=>[-16-104*p,9+61*p],TOP=p=>[-13-36*p,-125+17*p],LOW=p=>[-13-32*p,133-13*p];
const SAY={start:'Pull back slowly. Look through the ring, and let go.',calm:'Take your time. Nobody is laughing.',wind:'Look at the flag. The wind is changing.',bell:'One last arrow. Can you ring the bell?',rang:'Ha! They heard that in the kitchen!',
 great:'Where did you learn that? Tomorrow?',good:'Not bad at all, for someone from tomorrow.',ok:'Well, the grass is afraid of you now.'};
MiniGames.titles.archery='Archery';
MiniGames.register('archery',function(){
 const g={view:{minH:288},voice:MAN,controls:'tap',cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:'ARCHERY',card:{host:'A young officer',face:FACE,goal:'Pull back. Aim. Let go!'}};
 g.makeWords=function(list,ctx,opts){this.level=clamp((opts&&opts.level)|0||1,1,3);return [];};
 g.init=function(rt){this.rt=rt;MiniGames.fun(rt,this,{better:'more',unit:s=>s+' points'});this.frame(rt);S.preload([BG,FACE].concat(['bow','grip','draw','arrow','ring','targets','bell','frame','pole','silk','reeds'].map(n=>A+n+'.png'),['guard','folk1','servant'].map(n=>CH+'figure-ying-'+n+'.png')));
  this.lv=LV[this.level];this.n=0;this.score=0;this.marks=[];this.stuck=[];this.fx=[];this.pops=[];this.talk=null;this.hold=null;this.pull=0;this.full=false;this.wind=0;this.windTo=0;this.gust=0;this.place=0;this.idle=0;this.idles=0;this.over=false;this.demo=false;this.cheer=0;this.sad=0;this.ghost=null;this.bell={a:0,v:0,lit:0,rang:false};this.phase=0;this.servant=null;this.open=0;this.told={};this.focus=0;this.birds=0;
  this.seeds=[];for(let i=0;i<30;i++)this.seeds.push({x:Math.random()*640,y:60+Math.random()*250,z:0.5+Math.random()*0.9,s:Math.random()*9});
  this.sx=0;this.sy=0;this.onView(rt.vw);this.newWind();this.to('ready');this.rest();};
 g.begin=function(){this.say(SAY.start,4.5);if(this.rt.watch&&!this.rt.isAuto())this.demo=true;};
 g.onView=function(){this.dy=-S.shift(this.rt,CUT);this._back=null;};
 g.frame=function(rt){const pr=Object.getPrototypeOf(rt),me=this;rt.drawView=function(){const o=P.hud;P.hud=(c,r)=>me.hud(c,r,o);try{pr.drawView.call(this);}finally{P.hud=o;}};rt.drawResult=c=>me.result(c);rt.plan=()=>({n:10,done:me.n,open:0});};
 g.say=function(s,t){this.talk={s,t:t||3};S.speak(this.rt,[[MAN,s]]);};
 g.onHear=function(){this.say(this.talk?this.talk.s:this.n===9?SAY.bell:SAY.start,3);};
 g.onHint=function(){this.tip=6;}; /* shows where the arrow would go now, for a while */
 g.to=function(ph){this.ph=ph;this.t0=0;};
 /* the middle of what she shoots at, on the screen, and how big it is */
 g.goal=function(){if(this.n>=9){const b=this.bell;return {x:BELL.x+Math.sin(b.a)*34,y:BELL.foot-82+Math.cos(b.a)*34+this.dy,r:22,bell:true};}const r=this.rad();return {x:placeX(r),y:footY(r)-1.35*r+this.dy,r};};
 g.rad=function(){const i=Math.floor(this.place),k=this.place-i;return mix(RS[i],RS[Math.min(12,i+1)],k);};
 g.newWind=function(){const s=this.windTo,m=rnd(0.35,1);this.windTo=(Math.random()<0.62&&s?-Math.sign(s):Math.random()<0.5?-1:1)*m;if(this.demo||this.n===0)this.windTo*=0.6;};
 /* how far this wind and this distance carry the arrow from the ring */
 g.carry=function(){const k=0.42+0.58*this.place/12;return [this.wind*this.lv.wind*k,this.lv.drop*Math.pow(this.place/12,1.2)];};
 g.rest=function(){const q=this.goal();this.bx=q.x+(q.x>440?-26:20);this.by=q.y+q.r*0.4+30;this.aim=[this.bx,this.by];};

 /* ---------- her finger ---------- */
 g.can=function(){return (this.ph==='aim'||this.ph==='ready')&&!this.over;};
 g.onDown=function(x,y){this.idle=0;if(this.demo){this.demo=false;this.ghost=null;this.release(true);return false;}if(!this.can()||this.hold)return false;return this.take(x,y);};
 g.take=function(x,y){this.hold={x,y,x0:x,y0:y,t:0,far:0};this.full=false;this.moved=0;return true;};
 g.onMove=function(x,y){const h=this.hold;if(!h||this.demo)return;h.x=x;h.y=y;this.idle=0;};
 g.onUp=function(x,y,cancel){if(this.demo||!this.hold)return;this.release(cancel);};
 g.release=function(cancel){const h=this.hold;this.hold=null;if(!h)return;if(this.full&&!cancel&&this.ph==='aim')this.loose();else if(this.pull>0.15)Sound.tone(150,0.12,'sine',0.03,110);this.full=false;};
 g.targets=function(){return this.can()&&!this.demo?[{id:'bow',x:200,y:90,w:240,h:150}]:[];};
 /* keys: E draws the bow, the arrows turn it, E again lets go */
 g.pick=function(){this.idle=0;if(this.hold&&this.hold.key){if(this.full)this.release(false);}else if(this.can()&&!this.hold){this.take(320,200);this.hold.key=true;}};
 g.aiming=function(dt){const h=this.hold,q=this.goal();
  if(h){h.t+=dt;if(h.key){h.far=Math.min(PULL+1,h.t*110);if(this.full){const v=60*dt;h.x+=((this.rt.held('right')?1:0)-(this.rt.held('left')?1:0))*v;h.y+=((this.rt.held('down')?1:0)-(this.rt.held('up')?1:0))*v;}}
   else if(!this.full)h.far=Math.hypot(h.x-h.x0,h.y-h.y0);
   const want=clamp(h.far/PULL,0,1),was=this.pull;this.pull+=(want-this.pull)*Math.min(1,dt*13);if(Math.floor(this.pull*6)>Math.floor(was*6))this.creak(this.pull);
   if(!this.full&&want>=1&&this.pull>0.93&&this.ph==='aim'){this.full=true;h.fx=h.x;h.fy=h.y;h.ft=0;/* the bow comes up beside the target, never right on it */const a=rnd(0,TAU),d=rnd(20,30);this.fx0=q.x-this.carry()[0]*0.5+Math.cos(a)*d*1.25;this.fy0=q.y+Math.abs(Math.sin(a))*d*0.7+4;Sound.tone(520,0.05,'triangle',0.03);}
   if(this.full){h.ft+=dt;const sp=0.85+0.06*this.n,A_=this.lv.sway*(0.75+0.05*this.n)*(1+Math.max(0,h.ft-5)*0.28)*smooth(0,0.8,h.ft);this.phase+=dt*sp;const t=this.phase;
    const dx=A_*(Math.sin(t*1.9)+0.45*Math.sin(t*3.3+1)),dy=A_*0.75*(Math.sin(t*1.45+2)+0.4*Math.sin(t*2.7));
    const tx=clamp(this.fx0+(h.x-h.fx)*GAIN,150,610),ty=clamp(this.fy0+(h.y-h.fy)*GAIN,50,this.rt.vw.H-60);this.sx+=(tx-this.sx)*Math.min(1,dt*10);this.sy+=(ty-this.sy)*Math.min(1,dt*10);this.aim=[this.sx+dx,this.sy+dy];
    if(h.ft>TIRED){Sound.boing();this.release(false);}return;}
   const k=this.pull;this.aim=[mix(this.bx,q.x,k*0.6),mix(this.by,q.y+16,k*0.6)];this.sx=this.aim[0];this.sy=this.aim[1];return;}
  this.pull+=(0-this.pull)*Math.min(1,dt*10);this.aim[0]+=(this.bx-this.aim[0])*Math.min(1,dt*6);this.aim[1]+=(this.by-this.aim[1])*Math.min(1,dt*6);this.sx=this.aim[0];this.sy=this.aim[1];};

 /* ---------- a shot ---------- */
 g.loose=function(){const c=this.carry(),q=this.goal(),r=q.r,x=this.aim[0]+c[0],y=this.aim[1]+c[1],G=[this.aim[0]-RING[0],this.aim[1]-RING[1]],T=0.46+0.030*this.place;
  this.shot={x0:G[0]+12,y0:G[1]-8,x,y,T,k:0,h:12+this.place*1.5,r,trail:[]};this.pull=0;this.twang=1;this.open=0.5;this.to('fly');
  Sound.tone(196,0.35,'triangle',0.09,98);Sound.tone(392,0.18,'sine',0.04,180);this.hiss(T*0.9,0.05,2600,900);};
 g.flying=function(dt){const s=this.shot;if(!s)return;s.k+=dt/s.T;const k=Math.min(1,s.k);s.px=mix(s.x0,s.x,1-Math.pow(1-k,1.35));s.py=mix(s.y0,s.y,1-Math.pow(1-k,1.35))-Math.sin(Math.PI*k)*s.h;s.trail.push([s.px,s.py]);if(s.trail.length>7)s.trail.shift();if(s.k>=1)this.land();};
 g.land=function(){const s=this.shot,q=this.goal();this.shot=null;const dx=s.x-q.x,dy=s.y-q.y;let pts=0,x=s.x,y=s.y;
  if(q.bell){const a=this.bell.a,u=dx*Math.cos(a)-dy*Math.sin(a),v=dx*Math.sin(a)+dy*Math.cos(a),w=16+(v+22)*0.13;if(Math.abs(u)<w&&v>-25&&v<27)pts=10;}
  else{const d=Math.hypot(dx,dy)/q.r;pts=d<0.21?10:d<0.37?8:d<0.61?6:d<0.87?4:d<1.02?2:0;}
  if(pts&&q.bell){this.bell.rang=true;this.bell.lit=2.6;this.bell.v+=(dx<0?1:-1)*3.4+2.2;this.ringBell();this.birds=0.01;this.cheer=2.2;this.spark(x,y,'#ffe9a0',16);this.fall={x,y,vy:-20,vx:-26,a:0.6};if(!this.demo)this.say(SAY.rang,3);}
  else if(pts){this.stuck.push({x:dx/q.r,y:dy/q.r,on:true,t:0,len:clamp(q.r*0.62,13,26)});this.thud(pts);this.spark(x,y,'#e8cd83',pts>7?14:9);if(pts>=10)this.cheer=1.1;this.knock=0.25;}
  else{/* past the target, or short of it: into the grass */const g0=(q.bell?BELL.foot:footY(q.r))+this.dy,y1=y>g0-4?Math.min(y,this.rt.vw.H-8):g0-q.r*0.22-Math.min(14,Math.max(0,g0-y)*0.06);this.stuck.push({x,y:y1,on:false,t:0,len:clamp(q.r*0.55,12,24)});y=y1;this.spark(x,y1,'#849b43',8);this.hiss(0.12,0.06,700,500);Sound.tone(110,0.1,'sine',0.06,70);this.sad=1;}
  if(!this.demo){this.marks.push({x:q.bell?0:dx/q.r,y:q.bell?0:dy/q.r,p:pts,b:q.bell});this.score+=pts;if(pts)this.pops.push({x,y:Math.min(y,q.y-q.r)-6,s:String(pts),t:0,big:pts>=10});}
  this.to('stuck');};
 g.thud=function(p){Sound.tone(120,0.13,'sine',0.14,62);this.hiss(0.07,0.10,900,500);if(p>=10){Sound.tone(784,0.12,'triangle',0.05,null,0.12);Sound.tone(1175,0.3,'triangle',0.05,null,0.22);}else if(p>=8)Sound.tone(659,0.16,'triangle',0.04,null,0.12);};
 g.ringBell=function(){[[262,2.6,0.10],[524,2.2,0.06],[786,1.6,0.045],[1105,1.1,0.03],[1568,0.7,0.02]].forEach(([f,d,v])=>Sound.tone(f,d,'sine',v));Sound.tone(131,3,'sine',0.06,null,0.02);};
 g.creak=function(k){Sound.tone(90+k*70,0.07,'triangle',0.022+0.02*k,110+k*90);};
 g.hiss=function(d,v,f,f2){const a=Sound.ctx;if(!a||(window.Snd&&Snd.muted)||this.rt.opts.silent)return;try{if(!g.nb||g.nb.sampleRate!==a.sampleRate){const n=a.sampleRate|0;g.nb=a.createBuffer(1,n,a.sampleRate);const q=g.nb.getChannelData(0);for(let i=0;i<n;i++)q[i]=Math.random()*2-1;}
  const o=a.createBufferSource(),b=a.createBiquadFilter(),k=a.createGain(),t=a.currentTime;o.buffer=g.nb;b.type='bandpass';b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(f2||f,t+d);b.Q.value=0.8;k.gain.setValueAtTime(v,t);k.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(b);b.connect(k);k.connect(a.destination);o.start(t,Math.random()*0.4,d+0.02);}catch(e){}};
 g.spark=function(x,y,col,n){for(let i=0;i<n;i++){const a=rnd(-Math.PI,0.4),v=rnd(20,75);this.fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:rnd(0.3,0.7),c:i%3?col:'#fff4d0'});}};
 /* the next arrow: the target goes further back after every second one */
 g.next=function(){this.tip=0;if(this.demo){this.demo=false;this.ghost=null;this.stuck=[];this.newWind();this.rest();this.to('ready');return;}
  this.n++;if(this.n>=10){this.to('end');this.endT=0;return;}
  this.newWind();const to=PLACE[this.n];if(this.n===9){this.stuck=this.stuck.filter(s=>!s.on);this.servant={a:this.place,b:12,t:0,out:true};this.to('move');this.say(SAY.bell,3.4);}
  else if(to!==PLACE[this.n-1]){this.stuck=this.stuck.filter(s=>!s.on);this.servant={a:this.place,b:to,t:0};this.to('move');if(this.n===2&&!this.told.wind){this.told.wind=1;this.say(SAY.wind,3);}}
  else{this.rest();this.to('ready');}};
 g.update=function(dt){const rt=this.rt;this.t0+=dt;this.idle+=dt;if(this.talk){this.talk.t-=dt*(rt.talkT>0?0.4:1);if(this.talk.t<=0)this.talk=null;}
  /* the wind breathes too, but never while the string is fully drawn: what she sees is what the arrow gets */
  this.gust+=dt;const w=this.windTo*(this.full?1:0.92+0.08*Math.sin(this.gust*1.1));this.wind+=(w-this.wind)*Math.min(1,dt*(this.ph==='move'||this.ph==='ready'?2.4:3.4));
  for(const s of this.seeds){s.x+=(this.wind*62*s.z+4)*dt;s.y+=(Math.sin(this.gust*1.3+s.s)*7+3)*dt;const V=rt.vw;if(s.x>646+V.r)s.x=-6-V.l;if(s.x<-6-V.l)s.x=646+V.r;if(s.y>V.H)s.y=50;}
  for(const f of this.fx){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=150*dt;f.l-=dt;}this.fx=this.fx.filter(f=>f.l>0);for(const p of this.pops)p.t+=dt;this.pops=this.pops.filter(p=>p.t<1.25);for(const s of this.stuck)s.t+=dt;
  if(this.twang>0)this.twang-=dt*2.6;if(this.open>0)this.open-=dt;if(this.cheer>0)this.cheer-=dt;if(this.sad>0)this.sad-=dt;if(this.knock>0)this.knock-=dt;if(this.tip>0)this.tip-=dt;if(this.birds)this.birds+=dt;if(this.fall){const f=this.fall;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=240*dt;f.a+=dt*7;if(f.y>BELL.foot+this.dy){this.stuck.push({x:f.x,y:BELL.foot+this.dy,on:false,t:9,len:13});this.fall=null;}}
  /* the bell hangs on a cord */
  {const b=this.bell;b.v+=(-b.a*7.5-b.v*0.32+this.wind*0.45*Math.sin(this.gust*1.7))*dt;b.a=clamp(b.a+b.v*dt,-0.42,0.42);if(b.lit>0)b.lit-=dt;}
  this.focus+=((this.full?1:this.pull*0.35)-this.focus)*Math.min(1,dt*5);
  if(this.ph==='ready'){if(this.t0>0.45)this.to('aim');this.aiming(dt);}
  else if(this.ph==='aim'){this.aiming(dt);if(!rt.isAuto()&&!this.demo&&!this.hold){if(this.idle>8&&!this.told.calm){this.told.calm=1;this.say(SAY.calm,3);}if(this.idle>(this.idles?4.5:15)&&this.t0>4){this.idles++;this.marks.push({x:0,y:0,p:0,none:true});this.to('stuck');}}}
  else if(this.ph==='fly'){this.follow(dt);this.flying(dt);}
  else if(this.ph==='stuck'){this.follow(dt);if(this.t0>(this.n===9&&!this.demo?2.4:1.15))this.next();}
  else if(this.ph==='move'){this.follow(dt);const s=this.servant;s.t+=dt;const k=smooth(0.25,1.55,s.t);if(!s.out)this.place=mix(s.a,s.b,k);if(s.t>1.6){this.place=s.b;this.rest();if(s.out)this.servant=null;this.to('ready');}}
  else if(this.ph==='end'&&!this.over){this.endT+=dt;this.follow(dt);if(!this.told.end){this.told.end=1;const s=this.score;this.say(s>=80?SAY.great:s>=this.lv.need?SAY.good:SAY.ok,4);}if(this.endT>3.2)this.finish();}
  if(this.servant&&this.ph!=='move')this.servant.t+=dt;this.auto(dt);};
 /* the bow after a shot: it rings, then she lowers it for the next arrow */
 g.follow=function(dt){this.pull+=(0-this.pull)*Math.min(1,dt*20);const q=this.goal(),k=this.ph==='fly'?0:1;if(k){const tx=q.x+(q.x>440?-26:20),ty=q.y+q.r*0.4+30;this.aim[0]+=(tx-this.aim[0])*Math.min(1,dt*3);this.aim[1]+=(ty-this.aim[1])*Math.min(1,dt*3);}};
 g.finish=function(){if(this.over)return;this.over=true;const s=this.score;this.rt.funEnd({won:s>=this.lv.need,score:s,text:s>=80?'A master archer!':s>=this.lv.need?'Fine shooting!':'So many arrows in the grass!'});};

 /* ---------- it plays itself (the checks, and the one arrow she is shown first) ---------- */
 g.auto=function(dt){const rt=this.rt,on=rt.isAuto()||this.demo;if(!on){this.ghost=null;return;}
  if(rt.isAuto()&&this.demo){this.demo=false;this.ghost=null;}
  if(this.ph!=='aim'){if(this.ph!=='ready')this.ghost=null;return;}const G=this.ghost||(this.ghost={x:430,y:this.rt.vw.H-88,down:false,t:0});G.t+=dt;if(G.t<(this.demo?1.2:0.25))return;
  if(!this.hold){if(this.full)return;G.down=true;G.miss=!this.demo&&rt.err&&Math.random()<rt.err?[rnd(24,52)*(Math.random()<0.5?-1:1),rnd(-10,26)]:[rnd(-3,3),rnd(-3,3)];this.take(G.x,G.y);G.tx=G.x-48;G.ty=G.y+44;return;}
  const h=this.hold,sp=(this.demo?85:210)*dt;if(!this.full){const dx=G.tx-G.x,dy=G.ty-G.y,d=Math.hypot(dx,dy),m=Math.min(sp,d);if(d>0){G.x+=dx/d*m;G.y+=dy/d*m;}h.x=G.x;h.y=G.y;return;}
  const q=this.goal(),c=this.carry(),ex=q.x+(q.bell?this.bell.v*Math.cos(this.bell.a)*34*0.7:0)-c[0]+G.miss[0]-this.aim[0],ey=q.y-c[1]+G.miss[1]-this.aim[1],v=Math.hypot(ex,ey),m=Math.min(v/GAIN*0.10+0.2,150*dt);if(v>0.5){G.x+=ex/v*m;G.y+=ey/v*m;}h.x=G.x;h.y=G.y;
  if(h.ft>(this.demo?1.7:0.9)&&(v<(q.bell?4:2.6)||h.ft>4.5)){G.down=false;this.release(false);}};

 /* ---------- the look ---------- */
 const cell=(c,n,sx,sy,w,h,x,y)=>{const im=pic(A+n+'.png');if(im)c.drawImage(im,sx,sy,w,h,px(x),px(y),w,h);},whole=(c,n,x,y)=>{const im=pic(A+n+'.png');if(im)c.drawImage(im,px(x),px(y));};
 const shade=(c,x,y,rx,ry,a)=>{c.globalAlpha=a;c.fillStyle='#141f1c';c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill();c.globalAlpha=1;};
 const line=(c,x0,y0,x1,y1,w,col)=>{const n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));for(let i=0;i<=n;i++)R(c,px(x0+(x1-x0)*i/n-w/2+0.01),px(y0+(y1-y0)*i/n-w/2+0.01),w,w,col);};
 /* a small arrow far away: its head at (x, y), its tail towards us */
 const dart=(c,x,y,len,ang)=>{const u=Math.cos(ang),v=Math.sin(ang),tx=x+u*len,ty=y+v*len,fat=len>17?2:1;line(c,x,y,tx,ty,fat+2,INK);line(c,x,y,tx,ty,fat,'#dcb67c');const f=Math.max(3,len*0.34);for(const s of [-1,1]){const w=len>17?3:2;line(c,tx-u*f+v*s*w,ty-v*f-u*s*w,tx+v*s*w,ty-u*s*w,fat+1,INK);line(c,tx-u*f+v*s*w,ty-v*f-u*s*w,tx+v*s*w,ty-u*s*w,fat,s<0?'#f6f0e4':'#b9aea4');}R(c,px(tx)-1,px(ty)-1,fat+1,fat+1,'#d0312a');};
 g.drawFlag=function(c,t){const x=572,top=98+this.dy,w=this.wind,m=Math.abs(w),d=w<0?-1:1,im=pic(A+'silk.png');shade(c,x+4,top+148,14,3,0.35);whole(c,'pole',x-7,top);if(!im)return;let X=x+d*2,Y=top+22;
  for(let i=0;i<76;i++){const k=i/76,droop=(1-Math.pow(m,0.55))*1.35*smooth(0,0.25,k),f=droop+Math.sin(i*0.13-t*(4+m*7))*(0.10+0.42*k)*(0.55+0.45*m);X+=d*Math.cos(f);Y+=Math.sin(f);const l=Math.cos(i*0.13-t*(4+m*7));c.drawImage(im,i,0,1,26,px(X),px(Y-13),2,26);if(l>0.35){c.globalAlpha=0.16;R(c,px(X),px(Y-12),1,24,'#ffffff');}else if(l<-0.35){c.globalAlpha=0.20;R(c,px(X),px(Y-12),1,24,'#2c0a12');}c.globalAlpha=1;}};
 g.drawReeds=function(c,x,y,t,flip){const im=pic(A+'reeds.png');if(!im)return;for(let r=0;r<92;r+=2){const k=(92-r)/92,b=k*k*(this.wind*26+Math.sin(t*2.3+r*0.02+x)*(1.5+3*Math.abs(this.wind)));if(flip){c.save();c.translate(px(x+96+b),px(y-92+r));c.scale(-1,1);c.drawImage(im,0,r,96,2,0,0,96,2);c.restore();}else c.drawImage(im,0,r,96,2,px(x+b),px(y-92+r),96,2);}};
 g.person=function(c,who,x,foot,t,o){o=o||{};const im=pic(CH+'figure-ying-'+who+'.png');if(!im)return;const h=o.h||(foot-HZ)*1.07,w=im.naturalWidth*h/im.naturalHeight,up=o.up||0;shade(c,x+2,foot+this.dy,w*0.42,h*0.035,0.36);S.cover(c,im,px(x-w/2),px(foot+this.dy-h-up),w,h,o.flip);};
 g.officers=function(c,t){const hop=i=>this.cheer>0?Math.abs(Math.sin(t*8+i))*7*Math.min(1,this.cheer*2):0,turn=i=>this.sad>0.25&&this.sad<0.75&&i!==1;this.person(c,'folk1',176,232,t,{up:hop(2)*0.7,flip:turn(2)});this.person(c,'guard',44,258,t,{up:hop(0),flip:turn(0)});this.person(c,'folk1',106,250,t,{up:hop(1)});};
 g.drawTarget=function(c,t){const r=this.rad(),i=clamp(px(this.place),0,12),x=placeX(r),foot=footY(r)+this.dy,s=this.servant,move=this.ph==='move'&&s&&!s.out,bob=move?Math.abs(Math.sin(s.t*11))*2*smooth(0.1,0.3,s.t)*(1-smooth(1.45,1.6,s.t)):0,kn=this.knock>0?Math.sin(this.knock*60)*1.2:0;
  if(s){const f=s.out?null:s.t<1.6?0:clamp((s.t-1.6)/2.6,0,1);if(f===0)this.person(c,'servant',x-r*0.2,footY(r)-3,t,{h:r*2.5,up:bob});else if(f!=null&&this.n<9){const sx=mix(x-r*0.2,250,smooth(0,1,f));this.person(c,'servant',sx,footY(r)-4,t,{h:r*2.42,up:f<1?Math.abs(Math.sin(s.t*10))*2:0,flip:f<1});}}
  if(this.n>=9&&!(s&&s.out&&s.t<0.8))return;shade(c,x+r*0.16,foot-1,r*1.05,r*0.16,0.42);cell(c,'targets',i*98,0,98,104,x-49+kn,foot-104+3-bob);
  for(const a of this.stuck)if(a.on){const q=Math.sin(a.t*42)*0.35*Math.exp(-a.t*5);dart(c,x+a.x*r+kn,foot-1.35*r+a.y*r-bob,a.len,2.52+q);}};
 g.drawBell=function(c,t){if(this.n<9||this.demo)return;const s=this.servant,k=s&&s.out?smooth(0.5,1.1,s.t):1,x=BELL.x,foot=BELL.foot+this.dy;c.globalAlpha=k;shade(c,x+5,foot-1,48,5,0.36*k);c.globalAlpha=k;whole(c,'frame',x-52,foot-97);const b=this.bell,i=clamp(px(b.a/(5.5*Math.PI/180))+4,0,8);cell(c,'bell',(8-i)*70,b.lit>0?68:0,70,68,x-34-1,foot-97+13);
  if(b.lit>0){const q=(2.6-b.lit);c.strokeStyle='#fff0b8';c.lineWidth=2;for(let j=0;j<3;j++){const r=26+((q*46+j*24)%74);c.globalAlpha=clamp(b.lit/2,0,1)*0.75*(1-(r-26)/74);c.beginPath();c.ellipse(x+Math.sin(b.a)*34,foot-46,r,r*0.92,0,0,7);c.stroke();}c.lineWidth=1;}c.globalAlpha=1;};
 g.flock=function(c,t){if(!this.birds||this.birds>5)return;const u=this.birds;for(let i=0;i<9;i++){const k=u-0.15-(i*5%9)*0.07;if(k<0)continue;const x=598-(i*37%70)-k*(34+i*8),y=190+(i*13%16)-k*(44+(i*7%5)*7)+Math.sin(k*3+i)*3+this.dy,w=Math.sin(k*14+i*2),n=i%3?3:4;c.globalAlpha=clamp(k*6,0,1)*clamp((5-u)*1.5,0,1);for(const d of [-1,1])for(let q=1;q<=n;q++)R(c,px(x+d*q*1.5),px(y-w*q*(q>n/2?0.7:1)),2,1,'#37424f');R(c,px(x)-1,px(y),3,2,'#232b36');}c.globalAlpha=1;};
 /* the edges go quiet while she aims */
 g.quiet=function(c){if(this.focus<0.03)return;const V=this.rt.vw,W=720,H=520;if(!this.vig){const cv=document.createElement('canvas');cv.width=W;cv.height=H;const q=cv.getContext('2d'),im=q.createImageData(W,H),p=new Uint32Array(im.data.buffer),B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=clamp((Math.hypot((x-W/2)/300,(y-H/2)/190)-0.55)/0.8,0,1),v=Math.floor(d*6+(B[(y&3)*4+(x&3)]+0.5)/16)/6;p[y*W+x]=((Math.round(v*150)<<24)|(0x1a<<16)|(0x12<<8)|0x18)>>>0;}q.putImageData(im,0,0);this.vig=cv;}
  const q=this.goal(),x=px(q.x-W/2),y=px(q.y-H/2);c.globalAlpha=0.72*this.focus;c.drawImage(this.vig,x,y);const e='rgba(24,18,26,0.59)',l=-V.l-2,r=V.W-V.l+2;if(x>l)R(c,l,-2,x-l,V.H+4,e);if(x+W<r)R(c,x+W,-2,r-x-W,V.H+4,e);if(y>0)R(c,x,-2,W,y+2,e);if(y+H<V.H)R(c,x,y+H,W,V.H-y-H+2,e);c.globalAlpha=1;};
 g.drawBow=function(c,t){const p=this.pull,low=this.ph==='stuck'?smooth(0.45,1,this.t0):this.ph==='move'?1:this.ph==='ready'?1-smooth(0,0.42,this.t0):this.ph==='end'?smooth(0,0.8,this.t0):0,sh=this.twang>0?Math.sin(this.twang*50)*this.twang*2:0,breath=Math.sin(t*1.6)*1.2*(this.full?0:1),arrow=this.ph==='aim'||this.ph==='ready';
  const gx=this.aim[0]-RING[0]-low*26,gy=this.aim[1]-RING[1]+low*170+breath+sh*0.6,N=nock(p),u=TOP(p),d=LOW(p),f=clamp(px(p*8),0,8);
  /* the string: tight, and it sings after the shot */
  const nx=gx+N[0]+(arrow?0:Math.sin(t*90)*Math.max(0,this.twang)*3),ny=gy+N[1];for(const e of [u,d]){line(c,gx+e[0],gy+e[1],nx,ny,3,'#3b2a28');line(c,gx+e[0],gy+e[1],nx,ny,1,'#f4e8d0');}
  cell(c,'bow',f*84,0,84,284,gx-62+sh,gy-136);whole(c,'ring',gx+RING[0]-62+sh*0.5,gy+RING[1]-18);whole(c,'grip',gx-306,gy-40);
  if(arrow)whole(c,'arrow',nx-10,ny-88);
  /* her string hand: it follows the string back, opens, and comes for the next arrow */
  const o=!arrow&&this.open>0,back=arrow?0:1,hx=arrow?nx:gx-118-14*back,hy=arrow?ny:gy+72+10*back;cell(c,'draw',o||!arrow?330:0,0,330,330,hx-300,hy-34);
  this.G=[gx,gy];if(this.full&&(this.level<3||this.tip>0)&&this.ph==='aim'||this.full&&this.tip>0)this.thread(c,t);};
 g.thread=function(c,t){const k=this.tip>0||this.level===1?1:0.55,v=this.carry(),x0=this.aim[0]-5,y0=this.aim[1]+12,x1=this.aim[0]+v[0]*k,y1=this.aim[1]+(k===1?v[1]:0),n=26,q=[];for(let i=0;i<=n;i++){const s=i/n,b=Math.sin(s*Math.PI);q.push([mix(x0,x1,s)+Math.sin(t*9+s*7)*1.6*b+this.wind*7*b,mix(y0,y1,s)+b*9]);}
  for(let i=1;i<=n;i++)line(c,q[i-1][0],q[i-1][1],q[i][0],q[i][1],2,i%7<1?'#fbb98a':'#d0312a');if(k===1){step(c,px(x1)-4,px(y1)-4,8,8,INK);step(c,px(x1)-3,px(y1)-3,6,6,'#4fc9a6');R(c,px(x1)-2,px(y1)-2,2,2,'#eafff6');}};
 g.draw=function(c,t){S.back(this,c,BG,{y:CUT,low:60});const V=this.rt.vw,dy=this.dy;
  this.officers(c,t);this.drawFlag(c,t);for(const a of this.stuck)if(!a.on&&a.y<footY(this.rad())+dy-1)dart(c,a.x,a.y,a.len,-1.95+Math.sin(a.t*38)*0.3*Math.exp(-a.t*5));
  this.drawTarget(c,t);this.drawBell(c,t);this.flock(c,t);for(const a of this.stuck)if(!a.on&&a.y>=footY(this.rad())+dy-1)dart(c,a.x,a.y,a.len,-1.95+Math.sin(a.t*38)*0.3*Math.exp(-a.t*5));if(this.fall)dart(c,this.fall.x,this.fall.y,13,this.fall.a);
  if(this.shot){const s=this.shot,k=clamp(s.k,0,1),n=s.trail.length;for(let i=1;i<n;i++){c.globalAlpha=0.30*i/n;line(c,s.trail[i-1][0],s.trail[i-1][1],s.trail[i][0],s.trail[i][1],1,'#fff8e6');}c.globalAlpha=1;const l=mix(74,s.r*0.62,Math.pow(k,0.5)),a=n>1?Math.atan2(s.trail[n-2][1]-s.trail[n-1][1],s.trail[n-2][0]-s.trail[n-1][0]):2.6;dart(c,s.px,s.py,l,k<0.75?a:mix(a<0?a+TAU:a,2.52,(k-0.75)*4));}
  for(const f of this.fx){c.globalAlpha=Math.min(1,f.l*4);R(c,px(f.x),px(f.y),2,2,f.c);}c.globalAlpha=1;
  this.quiet(c);{const y=Math.max(336+dy,V.H+6);this.drawReeds(c,556,y,t,false);if(V.H>330)this.drawReeds(c,20-V.l,y+8,t,true);}
  for(const s of this.seeds){const x=px(s.x),y=px(s.y);if(s.z>1){R(c,x,y,2,2,'#fffaf0');R(c,x-1,y-1,1,1,'#fff4dc');R(c,x+2,y-1,1,1,'#fff4dc');R(c,x-1*Math.sign(this.wind||1),y+2,1,1,'#b9aea4');}else R(c,x,y,1,1,'#fffaf0');}
  this.drawBow(c,t);
  for(const p of this.pops){const k=p.t,y=px(Math.max(66+V.top,p.y)-Math.min(1,k*5)*12),z=p.big?34:26,w=textW(c,p.s,z,'J')+20;c.globalAlpha=clamp((1.25-k)*5,0,1);panel(c,px(p.x-w/2),y-16,w,p.big?36:30,p.big?GOLD:'#fff4dc',p.big?{foot:'#d99a1c',lip:'#fff0b8'}:{});text(c,p.s,px(p.x),y+(p.big?1:-1.5),z,INK,'center','J');c.globalAlpha=1;}
  /* a hand shows how, until she has drawn the bow once */
  if(this.ghost&&this.ph==='aim')S.hand(c,this.ghost.x,this.ghost.y,this.ghost.down);
  else if(this.ph==='aim'&&!this.hold&&!this.rt.isAuto()&&!this.demo&&(this.n===0||this.idle>5)&&this.idle>1.6){const k=(this.idle*0.5)%1,m=smooth(0.15,0.65,k),y=V.H-96;c.globalAlpha=k<0.08?k*12:k>0.86?Math.max(0,(1-k)*7):1;S.hand(c,440-m*46,y+m*42,k>0.1&&k<0.84);c.globalAlpha=1;}
  this.bubble(c);};
 g.bubble=function(c){if(!this.talk)return;const s=this.talk.s,z=textW(c,s,14)>272?13:14,w=Math.max(70,textW(c,s,z)+50),x=px(clamp(336-w/2,186,490-w)),y=6+this.rt.vw.top,im=pic(FACE);
  /* a long line goes on two rows */
  if(w>300){const a=s.split(' ');let i=a.length;const half=textW(c,s,14)/2;for(i=1;i<a.length&&textW(c,a.slice(0,i).join(' '),14)<half;i++);const r=[a.slice(0,i).join(' '),a.slice(i).join(' ')],W2=Math.max(textW(c,r[0],14),textW(c,r[1],14))+54,X=px(clamp(336-W2/2,186,490-W2));panel(c,X,y,W2,44,'#fffdf4');face(c,im,X,y+7);r.forEach((q,j)=>text(c,q,X+42,y+12.5+j*17,14,INK));return;}
  panel(c,x,y,w,30,'#fffdf4');face(c,im,x,y);text(c,s,x+42,y+13.5,14,INK);};
 const face=(c,im,x,y)=>{if(!im)return;c.save();c.beginPath();c.rect(x+3,y-3,37,30);c.clip();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,x+3,y-4,36,36);c.restore();c.imageSmoothingEnabled=false;};

 /* ---------- the top bar and the card at the end ---------- */
 g.hud=function(c,rt,runner){const y=5+rt.vw.top,v=rt.vw;c.save();c.beginPath();c.rect(492,0,200+v.r,60+v.top);c.clip();runner(c,rt);c.restore();
  wood(c,6,y,118,28);for(let i=0;i<10;i++){const x=14+i*10.5,m=this.marks[i],on=i>=this.marks.length;if(on){R(c,x+1,y+6,2,14,'#e8cd83');R(c,x,y+15,4,5,'#f6f0e4');R(c,x+1,y+15,2,5,'#d0312a');R(c,x,y+5,4,3,'#ecc24a');}else{step(c,x-2,y+8,8,8,INK);step(c,x-1,y+9,6,6,m.p>=10?GOLD:m.p>=6?'#e2664a':m.p?'#dcc6a2':'#542c16');}}
  wood(c,128,y,50,28);text(c,String(this.score),153,y+13.5,20,'#ffe08a','center','J');};
 g.result=function(c){const rt=this.rt,r=rt.res||rt.makeResult(false),b=rt.resultButtons(),k=L.keysHints(),t=rt.t,on=Math.sin(t*4)>0.6&&rt.stateT>=0.8,im=pic(A+'targets.png');
  wood(c,37,3,246,176);panel(c,42,24,236,150,'#fff4dc',{flat:1});text(c,r.text||'Good try!',160,14.5,16,'#ffe08a','center','J');
  /* her target with all its arrows, and the bell beside it if it rang */
  if(im)c.drawImage(im,0,0,98,104,54,28,98,104);const show=Math.floor(rt.stateT*9);this.marks.forEach((m,i)=>{if(i>show||m.b||m.none||!m.p)return;const x=103+m.x*42,y=28+104-3-57+m.y*42;dart(c,x,y,15,2.52);});
  const sc=r.points==null?this.score:r.points;text(c,String(sc),212,56,40,INK,'center','J');text(c,sc===1?'point':'points',212,78,13,'#6b5a45','center');if(r.best!=null&&r.best>0)text(c,r.newBest&&r.won?'Your best so far!':'Best: '+r.best,212,95,11,r.newBest&&r.won?'#2f8f73':'#6b5a45','center');
  if(this.bell.rang){const q=pic(A+'bell.png');if(q)c.drawImage(q,280,68,70,68,212-50,102,35,34);}if(r.coins){const x=this.bell.rang?212:197;P.coin(c,x,112);text(c,'+'+r.coins,x+17,118,16,'#8a5a32','left','J');}
  const btn=(q,s,main,sel)=>{panel(c,q.x,q.y,q.w,q.h,main?(on?'#3aa587':P.TEAL):P.CREAM,main?{lip:'#8fdcc0',foot:'#1c5c49'}:{});text(c,s,q.x+q.w/2-(main&&k?8:0),q.y+q.h/2-0.8,main?14:11,main?'#fff':INK,'center',main?'J':0);if(main&&k){step(c,q.x+q.w-20,q.y+4,12,q.h-9,INK);step(c,q.x+q.w-19,q.y+5,10,q.h-11,P.CREAM);text(c,'E',q.x+q.w-14,q.y+q.h/2-0.8,11,INK,'center','J');}if(sel){c.strokeStyle=GOLD;c.lineWidth=2;c.strokeRect(q.x-2,q.y-2,q.w+4,q.h+4);c.lineWidth=1;}};
  btn(b.again,'Again',false,k&&rt.resultSel===0);btn(b.go,'Go on',true,k&&rt.resultSel===1);};
 g.allLines=function(){return Object.keys(SAY).map(k=>[MAN,SAY[k]]);};
 return g;
});
})();
