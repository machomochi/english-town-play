/* EnglishTown fun break: Dragon Boat Race (May, the Golden Pool, day 25). Plan: plans/05-may/mini-games.md. A race in rhythm.
   The red boat needs one more drummer, and it is her. She stands at the head of the boat and faces her ten rowers, so we look up the
   water at her face: the far hall grows, the banks go by, and Daniel's blue boat and Old Qiao's yellow one pull past on the two sides.
   Small drums float down the water on her left and on her right. When one is in the ring, tap that side: she beats the drum, the
   oars of that side dig in, and her tune goes on (a missed one leaves a hole in it). Drums in a row make the boat fly; the beat gets
   faster all the way to the silver bowl. The gold drums, at the end of a line, give a big push.
   Unlike April's race (paddle.js: from the side, at her own pace) this one is played to the beat, and the others are never far away.
   Controls: tap the left or the right half of the picture (two thumbs are best), or the left and right arrows.
   No English test, no hearts (the fun frame, fun.js): the score is her time, first home wins the stamp. Doing nothing ends the race too.
   The world: X right, Y up, Z away; see tools/draft/bianjing/item_dragonboat.py, which draws the boats with the same numbers.
   Needs minigames.js, parts.js, stage.js and fun.js first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,Sound,pic}=L,{R,step,text,textW,panel,wood,INK,GOLD}=P;
const A='assets/may/item-dragonboat-',MAY='assets/may/',CH='assets/characters/',HIM='bf',FACE=CH+'face-bj-him.png';
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,TAU=Math.PI*2;
const HY=116,CAM=0.627,F=300,LEN=2.55,HW=0.4,XR=1.15,ZT=1.62,ROWS=[0.17,0.31,0.45,0.59,0.73];
/* where each picture of a boat lies in its sheet: [how far its stern is, x, y, w, h in the sheet, x, y on the picture] */
const TAB={reda:[245,61,150,245],
 taila:[304,198,52,82],
 bluea:[[-2.2,0,1048,44,32,-60,16,2],[-1.95,941,876,81,48,-60,-8,2],[-1.7,0,876,103,171,-60,-90,2],[-1.45,0,670,117,205,-60,-48,2],[-1.2,118,670,128,199,-60,-20,2],[-0.95,497,670,136,195,-60,0,2],[-0.7,634,670,142,190,-60,14,2],[-0.45,777,670,147,186,-60,24,2],[-0.2,0,0,300,359,-60,35],[0.05,301,0,307,345,-60,43],[0.3,609,0,313,331,-60,49],[0.55,0,360,318,309,-60,54],[0.8,319,360,322,288,-60,58],[1.05,642,360,317,234,-51,62],[1.3,247,670,249,197,20,65],[1.6,104,876,196,166,76,69],[1.95,301,876,156,142,120,72],[2.35,458,876,126,121,153,76],[2.85,585,876,103,104,180,79],[3.5,689,876,83,88,204,83],[4.3,773,876,68,74,223,87],[5.3,842,876,54,63,240,90],[6.6,897,876,43,52,255,94]],
 golda:[[-2.2,0,1048,44,32,612,16,2],[-1.95,941,876,81,48,538,-8,2],[-1.7,0,876,103,171,494,-90,2],[-1.45,0,670,117,205,466,-48,2],[-1.2,118,670,128,199,444,-20,2],[-0.95,497,670,136,195,428,0,2],[-0.7,634,670,142,190,416,14,2],[-0.45,777,670,147,186,406,24,2],[-0.2,0,0,300,359,400,35],[0.05,301,0,307,344,393,43],[0.3,609,0,313,331,387,49],[0.55,0,360,318,309,382,54],[0.8,319,360,322,288,378,58],[1.05,642,360,317,234,374,62],[1.3,247,670,249,197,371,65],[1.6,104,876,196,166,368,69],[1.95,301,876,156,142,364,72],[2.35,458,876,126,121,361,76],[2.85,585,876,103,104,357,79],[3.5,689,876,83,88,353,83],[4.3,773,876,68,74,349,87],[5.3,842,876,54,63,346,90],[6.6,897,876,43,52,342,94]],
 redb:[220,43,200,328],
 tailb:[299,227,70,110],
 blueb:[[-1.95,132,1202,42,25,-60,28,2],[-1.7,59,1202,72,48,-60,-10,2],[-1.45,343,1001,91,168,-60,-104,2],[-1.2,576,735,106,213,-60,-68,2],[-0.95,683,735,116,209,-60,-40,2],[-0.7,800,735,125,206,-60,-22,2],[-0.45,0,1001,131,200,-60,-6,2],[-0.2,0,0,272,387,-60,8],[0.05,273,0,281,376,-60,18],[0.3,555,0,289,361,-60,26],[0.55,0,388,295,346,-60,33],[0.8,296,388,301,325,-60,39],[1.05,598,388,306,304,-60,44],[1.3,0,735,310,265,-60,48],[1.6,311,735,264,223,-9,53],[1.95,132,1001,210,190,50,58],[2.35,435,1001,170,163,94,62],[2.85,606,1001,137,140,132,67],[3.5,744,1001,111,118,164,72],[4.3,856,1001,90,100,190,77],[5.3,947,1001,72,83,213,82],[6.6,0,1202,58,70,232,86]],
 goldb:[[-1.95,132,1202,42,25,616,28,2],[-1.7,59,1202,72,48,556,-10,2],[-1.45,343,1001,91,168,518,-104,2],[-1.2,576,735,106,213,488,-68,2],[-0.95,683,735,116,209,468,-40,2],[-0.7,800,735,125,206,450,-22,2],[-0.45,0,1001,131,200,438,-6,2],[-0.2,0,0,272,387,428,8],[0.05,273,0,281,376,419,18],[0.3,555,0,289,361,411,26],[0.55,0,388,295,346,405,33],[0.8,296,388,301,325,399,39],[1.05,598,388,306,304,394,44],[1.3,0,735,310,265,390,48],[1.6,311,735,264,223,385,53],[1.95,132,1001,210,190,380,58],[2.35,435,1001,170,163,376,62],[2.85,606,1001,137,140,371,67],[3.5,744,1001,111,118,365,72],[4.3,856,1001,90,100,360,77],[5.3,947,1001,72,83,355,82],[6.6,0,1202,58,70,350,86]]};
const WID=[[0,.34],[.06,.56],[.16,.82],[.32,.98],[.5,1],[.7,.9],[.86,.62],[.95,.36],[1,.12]];
const wid=s=>{s=clamp(s,0,1);let i=1;while(i<8&&WID[i][0]<s)i++;const a=WID[i-1],b=WID[i];return HW*lerp(a[1],b[1],(s-a[0])/(b[0]-a[0]));};
/* level: how fast the beat is at the start and at the end, how fast the others are, what a missed beat costs, the bars it draws from */
const LV=[null,{b:[84,116],need:0.72,miss:0.11,win:0.2,bars:[['L...R...','L...R...'],['L.R.L.R.','L.L.R.R.','L.R.R.L.'],['L.R.LR..','R.L.RL..','L.R.L.R.']]},
 {b:[94,130],need:0.80,miss:0.16,win:0.17,bars:[['L.R.L.R.','L.L.R.R.'],['L.R.LRL.','R.L.RLR.','LR..LR..'],['LRL.RLR.','L.LRL.LR','LR.LR.L.']]},
 {b:[104,142],need:0.86,miss:0.22,win:0.15,bars:[['L.R.LR..','R.L.RL..'],['LRL.RLR.','LR.LR.L.','L.LRR.RL'],['LRLRL.R.','LR.LRLR.','LLR.RRL.','LRLRLRL.']]}];
const LONG=36,UN=1.1;                                   /* the length of the race, and how far one step of it looks */
const TUNE=[392,440,523,587,659,587,523,440,523,587,659,784,659,587,523,587,659,784,880,784,659,587,659,523,440,523,587,523,440,392,440,523];
const SAY={start:["I'm on the blue boat. Are you ready?",'Hi! My boat is very fast. Are you ready?'],pass:['Hey! Wait for me!','No, no, no! Row, boys, row!'],passed:['Bye! See you at the hall!','Look at my boat! It can fly!'],
 near:['I want that silver bowl!','Row! I can see the silver bowl!'],good:["Wow! You're really good at this!",'I really like your drum!'],slow:['Listen to the drum. Left! Right!'],win:["You win! I can't believe it!",'The bowl is yours! I love it!'],lose:["I win! But you're very good.",'So close! Do you want to go again?'],last:['Are you tired? Me too! Sit with me.']};

MiniGames.register('dragonboat',function(){
 const g={view:{minH:288},voice:HIM,controls:'four',cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:'DRAGON BOAT RACE',card:{host:' Daniel ',face:FACE,/* the spaces keep this month's face: the runner puts his modern one on every card of 'Daniel' */goal:'You are the drummer! Tap the drums in the rings.'}};
 g.makeWords=function(list,ctx,opts){this.level=clamp((opts&&opts.level)|0||1,1,3);return [];};
 g.init=function(rt){this.rt=rt;MiniGames.fun(rt,this,{better:'less',label:'Time',unit:s=>s.toFixed(1)+' seconds'});this.frame(rt);this.lv=LV[this.level];this.size();
  S.preload([MAY+'scene-pool.png',MAY+'bld-goldenpool.png',A+'crew.png',A+'drum.png',A+'prize.png',A+'beats.png',FACE].concat(['red','tail','blue','gold'].map(n=>A+n+'-'+this.kn+'.png')));
  this.me={x:0,v:0};this.riv=[{n:'blue',x:0,v:0,sd:-1,who:11,k:0,ph:0.3},{n:'gold',x:0,v:0,sd:1,who:12,k:-0.05,ph:2.1}];this.flow=0.35;this.combo=0;this.bestCombo=0;this.boost=0;
  this.now=-3.2;this.time=0;this.ph='ready';this.notes=[];this.beats=[];this.nt=0;this.bar=0;this.t0=0;this.flowZ=0;this.arm=[0,0];this.oar=[1,1];this.fx=[];this.pops=[];this.talk=null;this.said={};this.surge=0;this.shake=0;this.tn=0;this.idle=0;this.order=[];this.place=1;this.slowmo=1;this.shot=null;this.hits=0;this.count=4;this.rung=[0,0];this.missed=0;this.late=0;this.over=false;this.fast=[];this.tip=0;this.pulse=0;this.b0=null;
  this.water=[];for(let i=0;i<120;i++)this.water.push({x:(Math.random()*2-1)*4.1,z:0.75+Math.random()*13,w:0.1+Math.random()*0.5,k:Math.random()});
  const who=[['m1','m2','w1','m3','kid','w2','m4','w3','guo','kid2','monk','ye','wang','sun','zhang'],['w2','kid2','m4','m1','w3','mei','m2','kid','ming','w1','clerk','m3','hu','liu','fai']];this.bank=[];
  for(let s=0;s<2;s++)for(let i=0;i<30;i++){const t=i%5===0?(i%10?'prop-bj-willow':'prop-bj-willow2'):i%5===3&&i%2?'prop-bj-banner-blue':null;this.bank.push({s:s?1:-1,z:i*1.05+s*0.4,t,p:t?null:[0,1].map(k=>who[s][(i*2+k)%15]),r:Math.random()});}
  while(this.nt<6)this.more();};
 g.begin=function(){this.say('start');};
 g.size=function(){const v=this.rt.vw||{H:360,W:640,l:0,r:0,top:0};this.K=v.H<330?1:1.35;this.kn=this.K===1?'a':'b';this.RX=this.K===1?118:150;this.RY=HY+188*this.K/ZT;};
 g.onView=function(){const k=this.kn;this.size();if(k!==this.kn)S.preload(['red','tail','blue','gold'].map(n=>A+n+'-'+this.kn+'.png'));};
 /* the runner's top bar shows hearts and its result card is small: a fun break on a full screen draws its own */
 g.frame=function(rt){const pr=Object.getPrototypeOf(rt),me=this;rt.drawView=function(){const o=P.hud;P.hud=(c,r)=>me.hud(c,r,o);try{pr.drawView.call(this);}finally{P.hud=o;}};rt.drawResult=c=>me.result(c);rt.plan=()=>({n:1,done:me.ph==='end'?1:0,open:0});};
 g.say=function(k){if(this.said[k]>1||(this.talk&&this.talk.t>0.6&&k!=='win'&&k!=='lose'&&k!=='last'))return;this.said[k]=(this.said[k]|0)+1;const s=pick(SAY[k]);this.talk={s,t:3};S.speak(this.rt,[[HIM,s]]);};
 g.onHear=function(){if(this.talk)S.speak(this.rt,[[HIM,this.talk.s]]);else this.say('slow');};
 g.onHint=function(){this.tip=4;};
 /* ---------- the beat: one bar at a time, a little faster each bar ---------- */
 g.more=function(){const n=this.bar++,V=this.lv,k=clamp(n/15,0,1),d=30/lerp(V.b[0],V.b[1],k),set=V.bars[n<2?0:n<8?1:2];let b=n%4===3&&n>2?(this.b0||pick(set)):pick(set);if(n%4===0)this.b0=b;if(n%2)b=b.replace(/[LR]/g,q=>q==='L'?'R':'L');
  for(let i=0;i<8;i++){const t=this.nt+i*d;if(i%2===0)this.beats.push({t,n:i/2});if(b[i]!=='.')this.notes.push({t,s:b[i]==='L'?-1:1,gold:false});}if(n%2===1)this.notes[this.notes.length-1].gold=true;this.nt+=8*d;if(n===5||n===10)this.fast.push(this.nt-8*d);};
 /* ---------- her drum ---------- */
 g.hit=function(s){const rt=this.rt,i=s<0?0:1;if(rt.state!=='play'||this.ph==='end')return;this.idle=0;this.arm[i]=1;this.oar[i]=0;this.rung[i]=0.2;const x=320+s*this.RX,y=this.RY;
  if(this.ph==='ready'){this.boom(s,0.6);return;}
  const V=this.lv,n=this.notes.find(q=>!q.hit&&!q.miss&&q.s===s&&Math.abs(q.t-this.now)<=V.win),d=n?Math.abs(n.t-this.now):1;
  if(!n){this.boom(s,0.5);const o=this.notes.find(q=>!q.hit&&!q.miss&&q.s!==s&&Math.abs(q.t-this.now)<0.12);if(o){o.miss=true;this.lost(x,y);}else this.flow=Math.max(0,this.flow-0.03);return;}
  n.hit=true;this.hits++;this.missed=0;const top=d<=V.win*0.48;this.combo++;this.bestCombo=Math.max(this.bestCombo,this.combo);this.flow=Math.min(1,this.flow+(top?0.1:0.055)+(n.gold?0.12:0));this.surge=n.gold?1.5:top?1:0.6;if(n.gold){this.boost=1.1;this.shake=0.18;}
  this.boom(s,1,n.gold);const f=TUNE[this.tn++%TUNE.length];Sound.tone(f,0.17,'triangle',0.075);Sound.tone(f*2,0.12,'sine',0.03);if(n.gold){Sound.tone(f*1.5,0.22,'triangle',0.06,null,0.05);Sound.tone(f*2,0.26,'triangle',0.05,null,0.1);}
  this.pops.push({s:n.gold?'Super!':top?'Perfect!':'Good!',x,y:y-30,t:0,c:n.gold?'#ffd43b':top?'#fff4c0':'#d8f4e4',ring:1,g:n.gold});this.splash(x,y,n.gold?20:top?12:7,n.gold?150:105);};
 g.boom=function(s,v,big){Sound.tone(s<0?118:148,0.24,'sine',0.2*v,46);Sound.tone(s<0?236:296,0.05,'triangle',0.08*v,120);this.noise(0.16,0.05*v,big?900:1500);};
 /* the oars in the water: a short breath of noise */
 g.noise=function(d,v,f){const a=Sound.ctx;if(!a||(window.Snd&&Snd.muted)||this.rt.opts.silent)return;try{if(!g.nb||g.nb.sampleRate!==a.sampleRate){const n=Math.floor(a.sampleRate*0.4);g.nb=a.createBuffer(1,n,a.sampleRate);const q=g.nb.getChannelData(0);for(let i=0;i<n;i++)q[i]=Math.random()*2-1;}
  const o=a.createBufferSource(),b=a.createBiquadFilter(),k=a.createGain(),t=a.currentTime;o.buffer=g.nb;b.type='bandpass';b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(f*0.45,t+d);b.Q.value=0.8;k.gain.setValueAtTime(v,t);k.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(b);b.connect(k);k.connect(a.destination);o.start(t,Math.random()*0.2,d);}catch(e){}};
 g.lost=function(x,y){if(this.combo>7)this.pops.push({s:'Oh no!',x:320,y:this.RY-78,t:0,c:'#ffd0c0'});this.combo=0;this.missed++;this.flow=Math.max(0,this.flow-this.lv.miss);this.tn=Math.max(0,this.tn-1);};
 g.splash=function(x,y,n,v){for(let i=0;i<n&&this.fx.length<150;i++){const a=-Math.PI/2+(Math.random()-0.5)*2.2,q=v*(0.35+Math.random()*0.75);this.fx.push({x:x+(Math.random()-0.5)*22,y:y+(Math.random()-0.5)*6,vx:Math.cos(a)*q,vy:Math.sin(a)*q,l:0.35+Math.random()*0.35,r:Math.random()<0.4?3:2,c:pick(['#ffffff','#e6fbf2','#bfe8da'])});}};
 g.onDir=function(a){if(a==='left')this.hit(-1);else if(a==='right')this.hit(1);};
 g.targets=function(){if(this.ph==='end')return [];const v=this.rt.vw,y=42+v.top;return [{id:'l',x:-v.l,y,w:320+v.l,h:v.H-y},{id:'r',x:320,y,w:320+v.r,h:v.H-y}];};
 g.pick=function(id){this.hit(id==='l'?-1:1);};
 /* ---------- the race ---------- */
 g.update=function(dt){const rt=this.rt;if(this.talk){this.talk.t-=dt*(rt.talkT>0?0.5:1);if(this.talk.t<=0)this.talk=null;}
  /* the last strokes of a close race go slowly */
  const left=LONG-Math.max(this.me.x,this.riv[0].x),close=this.ph==='race'&&left<1.3&&left>0&&Math.abs(this.me.x-this.riv[0].x)<1.6;this.slowmo+=((close?0.55:1)-this.slowmo)*Math.min(1,dt*8);const real=dt;dt*=this.slowmo;
  const was=this.now;this.now+=dt;this.t0+=dt;this.idle+=dt;for(let i=0;i<2;i++){this.arm[i]=Math.max(0,this.arm[i]-dt*5.5);this.oar[i]=Math.min(1,this.oar[i]+dt*2.9);this.rung[i]=Math.max(0,this.rung[i]-dt);}
  this.surge*=Math.exp(-dt*5);if(this.shake>0)this.shake-=dt;if(this.tip>0)this.tip-=dt;if(this.boost>0)this.boost-=dt;
  for(const b of this.fx){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=330*dt;b.l-=dt;}this.fx=this.fx.filter(b=>b.l>0);for(const p of this.pops)p.t+=dt;this.pops=this.pops.filter(p=>p.t<0.8);
  if(this.ph==='ready'){const n=Math.ceil(-this.now/0.62);if(n<this.count&&n>=0&&this.now>-2.5){this.count=n;Sound.tone(n?98:196,0.3,'sine',0.18,48);Sound.tone(n?392:784,0.12,'triangle',0.05);if(n)this.arm[n%2]=1;}if(this.now>=0){this.ph='race';this.t0=0;}}
  while(this.nt<this.now+5)this.more();
  /* the drums that pass, and the beat under them */
  while(this.beats.length&&this.beats[0].t<=this.now){const b=this.beats.shift();this.pulse=1;if(this.ph==='race'){Sound.tone(b.n?1100:1500,0.03,'square',b.n?0.012:0.02);if(b.n===0)Sound.tone(98,0.3,'triangle',0.07,96);else if(b.n===2)Sound.tone(147,0.22,'triangle',0.05,144);}}
  this.pulse=Math.max(0,this.pulse-dt*3.5);
  if(this.fast.length&&this.fast[0]<=this.now){this.fast.shift();if(this.ph==='race'){this.pops.push({s:'Faster!',x:320,y:this.RY-84,t:-0.7,c:'#ffd43b',big:1});[0,0.07,0.14,0.21].forEach((q,i)=>Sound.tone(110+i*24,0.12,'sine',0.13,60,q));}}
  if(rt.isAuto()&&this.ph==='race')for(const n of this.notes)if(!n.hit&&!n.miss&&!n.no&&n.t<=this.now+0.004){if(rt.err&&Math.random()<rt.err)n.no=true;else this.hit(n.s);}
  for(const n of this.notes)if(!n.hit&&!n.miss&&n.t<this.now-this.lv.win){n.miss=true;if(this.ph==='race')this.lost();}
  while(this.notes.length&&this.notes[0].t<this.now-1.2)this.notes.shift();
  const me=this.me;
  if(this.ph==='race'){this.time+=dt;this.flow=Math.max(0,this.flow-dt*0.02);const p=me.x/LONG,V=this.lv;
   me.v+=((0.34+0.64*this.flow+(this.boost>0?0.13:0))-me.v)*Math.min(1,dt*2.6);me.x+=me.v*dt;
   for(const r of this.riv){const gap=me.x-r.x,end=clamp((r.x/LONG-0.86)/0.1,0,1),wave=0.09*Math.sin(this.time*0.42+r.ph)+0.04*Math.sin(this.time*1.1+r.ph*3),b0=clamp((gap-0.4)*0.22,-0.2,0.27),band=b0*(1-end*(b0<0?1:0.35));const to=(V.need+r.k+wave*(1-end)+band+end*0.03)*Math.min(1,this.time*0.7+0.25);r.v+=(to-r.v)*Math.min(1,dt*2);const a=r.x-me.x;r.x+=r.v*dt;const b=r.x-me.x;
    if(r.sd<0&&this.time>5&&p<0.84){if(a>-0.4&&b<=-0.4)this.say('pass');else if(a<0.4&&b>=0.4)this.say('passed');}r.oar=((r.oar||r.ph)+dt*r.v*1.75)%1;if(r.x>=LONG&&!this.order.includes(r))this.order.push(r);}
   if(p>0.8&&!this.said.near)this.say('near');if(this.combo>=14&&!this.said.good)this.say('good');if(this.missed>=5&&this.time>5){this.missed=0;if(!(this.said.slow>1)){this.say('slow');this.tip=5;}}
   this.place=1+this.riv.filter(r=>r.x>me.x).length;if(me.x>=LONG){this.order.push(me);this.finish(this.order.indexOf(me)+1);}else if(this.order.length&&(this.late+=dt)>4.5)this.finish(this.riv.filter(r=>r.x>me.x).length+1);}
  else if(this.ph==='end'){me.v*=Math.exp(-dt*0.5);me.x+=me.v*dt;for(const r of this.riv){r.v*=Math.exp(-dt*0.45);r.x+=r.v*dt;r.oar=((r.oar||0)+dt*r.v*1.2)%1;}if(this.t0>0.5&&!this.shot)this.photo();
   if(this.place===1&&this.fx.length<120&&this.t0<3)for(let i=0;i<2;i++)this.fx.push({x:320+(Math.random()-0.5)*420,y:44,vx:(Math.random()-0.5)*40,vy:20,l:1.6,r:3,c:pick(['#ffd43b','#e8604a','#7fd0a0','#f3a6c0','#fff4dc']),f:1});
   if(this.t0>3.2&&!this.over&&!(rt.talkT>0&&this.t0<6)){this.over=true;const p=this.place;rt.funEnd({won:p===1,score:p===1?Math.round(this.time*10)/10:null,text:p===1?'First! The bowl is yours!':p===2?'Second! So close!':'Third! Good drumming!'});}}
  /* the water and the banks come toward us as fast as she goes */
  const go=(this.ph==='ready'?0.12:me.v)*3.1*dt;this.flowZ+=go;for(const w of this.water){w.z-=go;if(w.z<0.72){w.z+=13;w.x=(Math.random()*2-1)*4.1;}}for(const b of this.bank){b.z-=go;if(b.z<1.4)b.z+=31.5;}
  if(this.ph!=='ready'&&this.oar[0]<0.35&&Math.random()<dt*50)this.drip(-1);if(this.ph!=='ready'&&this.oar[1]<0.35&&Math.random()<dt*50)this.drip(1);
  /* when the boat flies, white water comes off its sides */
  if(this.ph==='race'&&this.flow>0.7&&Math.random()<dt*(this.flow-0.6)*110){const s=Math.random()<0.5?-1:1,z=1.5+Math.random()*1.7,p=at(s*wid((z-1)/LEN),0.02,z),u=1/z;this.fx.push({x:p[0],y:p[1],vx:s*(60+Math.random()*90)*u,vy:-(50+Math.random()*90)*u,l:0.4+Math.random()*0.3,r:z<2.2?3:2,c:pick(['#ffffff','#dff8ee'])});}};
 g.drip=function(s){const i=(Math.random()*5)|0,q=this.blade(0,1,i,s,0.4);this.splash(q[0],q[1],2,46/q[2]+30);};
 g.finish=function(p){this.ph='end';this.t0=0;this.place=p;this.arm=[1,1];if(p===1){[0,0.12,0.24,0.36,0.5].forEach((d,i)=>Sound.tone([523,659,784,1047,1319][i],0.3,'triangle',0.09,null,d));this.shake=0.3;}else [0,0.18].forEach((d,i)=>Sound.tone([523,440][i],0.3,'triangle',0.07,null,d));
  this.pops.push({s:p===1?'First!':p===2?'Second!':'Third!',x:320,y:this.RY-70,t:-1.8,c:p===1?'#ffd43b':'#fff4dc',big:2});this.said={};this.talk=null;this.say(p===1?'win':p===2?'lose':'last');};
 /* the picture of the finish, for the card at the end */
 g.photo=function(){try{const cv=document.createElement('canvas');cv.width=492;cv.height=150;const q=cv.getContext('2d'),b=this._back&&this._back.cv,v=this.rt.vw,y=52;if(b)q.drawImage(b,(v.l+74)*v.S,y*v.S,492*v.S,150*v.S,0,0,492,150);if(this.buf)q.drawImage(this.buf,Math.ceil(v.l)+74,y,492,150,0,0,492,150);this.shot=cv;}catch(e){this.shot=document.createElement('canvas');}};

 /* ---------- the picture ---------- */
 const K_=()=>g.K*F,at=(X,Y,Z)=>[320+K_()*X/Z,HY+K_()*(CAM-Y)/Z,Z];
 g.blade=function(X0,Z0,i,s,ph){/* the end of an oar: it waits forward and up, digs in, sweeps back, and comes home */const w=wid(ROWS[i]),z=Z0+ROWS[i]*LEN,dig=ph<0.12?ph/0.12:ph<0.5?1:ph<0.65?1-(ph-0.5)/0.15:0,sw=ph<0.12?0.2:ph<0.55?lerp(0.2,-0.24,(ph-0.12)/0.43):lerp(-0.24,0.2,(ph-0.55)/0.45);return at(X0+s*(w+lerp(0.17,0.27,dig)),lerp(0.24,-0.02,dig),z+sw).concat([dig]);};
 const spr=(q,n,sx,sy,w,h,x,y,W,H)=>{const im=pic(n);if(im){q.imageSmoothingEnabled=W<w;q.drawImage(im,sx,sy,w,h,x,y,W,H);q.imageSmoothingEnabled=true;}};
 const ell=(q,x,y,rx,ry,col)=>{q.fillStyle=col;q.beginPath();q.ellipse(x,y,rx,ry,0,0,TAU);q.fill();};
 /* one boat: the hull, the drummer with the drum, then the rowers from the far end to us, each with an oar */
 g.boat=function(q,o){const Z0=o.z,X0=o.X,k=K_(),t=this.rt.t;
  /* white water along it */
  const sp=clamp(o.v,0,1.1);if(sp>0.08){for(let i=0;i<16;i++){const f=((i/16+this.flowZ*0.37)%1),z=Z0+LEN*(1.02-f*1.5);if(z<0.74||z>16)continue;const s=(z-Z0)/LEN,w=(s<0?wid(0)*(1+s*0.4):wid(s)*0.82)+0.02+f*f*0.26;for(const d of [-1,1]){const p=at(X0+d*w,0,z),l=k/z*(0.05+0.09*sp),h=Math.max(1,k/z*0.018);q.globalAlpha=clamp(1.15-f,0,1)*(0.35+0.55*sp);q.fillStyle=i%3?'#eefcf4':'#c4ecdc';q.fillRect(Math.round(p[0]-l/2),Math.round(p[1]-h/2),Math.ceil(l),Math.ceil(h));}}
   if(Z0>0.76)for(let i=0;i<9;i++){const f=(i/9+this.flowZ*0.6)%1,z=Z0-f*0.9*Math.min(1,Z0/1.4)*0.34,p=at(X0+Math.sin(i*2.4)*0.13,0,Math.max(0.6,z)),l=k/z*0.1*(1-f*0.4);q.globalAlpha=0.75*(1-f)*sp;q.fillStyle='#f4fff8';q.fillRect(Math.round(p[0]-l/2),Math.round(p[1]),Math.ceil(l),2);}q.globalAlpha=1;}
  if(o.sheet){const T=TAB[o.sheet+this.kn],bow=Z0+LEN;let b=null,m=9;for(const f of T){const d=Math.abs(Math.log((f[0]+LEN)/bow));if(d<m){m=d;b=f;}}if(bow<0.7)return;const a=(b[0]+LEN)/bow,r=at(X0,0,bow),r0=at(X0,0,b[0]+LEN),im=pic(A+o.sheet+'-'+this.kn+'.png');if(im)q.drawImage(im,b[1],b[2],b[3],b[4],r[0]+(b[5]-r0[0])*a,r[1]+(b[6]-r0[1])*a,b[3]*a*(b[7]||1),b[4]*a*(b[7]||1));}
  else{const T=TAB['red'+this.kn];spr(q,A+'red-'+this.kn+'.png',0,0,T[2],T[3],T[0],T[1],T[2],T[3]);}
  const man=(n,X,Y,Z,h,lean,cut)=>{const u=k*h/Z/92,p=at(X,Y,Z),H_=cut||92;spr(q,A+'crew.png',n*96,0,96,H_,p[0]-48*u,p[1]-H_*u+(lean||0)*k/Z,96*u,H_*u);return u;};
  /* the drummer */
  {const z=Z0+0.875*LEN;if(z>0.85){const s0=o.me?1.5:1.1,h=0.44*s0,Y=0.25,b=o.me&&this.ph==='end'&&this.place===1?Math.abs(Math.sin(t*9))*0.05:0;man(o.drummer,X0,Y+b,z,h);const zd=z-0.12,u=k*(o.me?0.46:0.40)/zd/96,d=at(X0,0.2,zd),hit=Math.max(o.arm[0],o.arm[1]);spr(q,A+'drum.png',0,0,96,74,d[0]-48*u,d[1]-74*u+(hit>0.6?u*3:0),96*u,74*u);
    for(const s of [-1,1]){const a=o.arm[s<0?0:1],cheer=b?1:0,sh=at(X0+s*0.105*s0,Y+0.245*s0+b,z-0.02),y=cheer?Y+0.5:lerp(Y+0.40,Y+0.17,a>0.55?1:a/0.55),ha=at(X0+s*(cheer?0.2:lerp(0.215,0.13,a)),y,z-0.08),e=at(X0+s*(cheer?0.24:lerp(0.13,0.06,a)),y+(cheer?0.2:lerp(0.15,-0.045,a)),z-0.12),w=k/z;
     q.lineCap='round';const ln=(x0,y0,x1,y1,c,g_)=>{q.strokeStyle=c;q.lineWidth=g_;q.beginPath();q.moveTo(x0,y0);q.lineTo(x1,y1);q.stroke();};ln(sh[0],sh[1],ha[0],ha[1],INK,w*0.075+2);ln(sh[0],sh[1],ha[0],ha[1],o.sleeve,w*0.075);ln(ha[0],ha[1],e[0],e[1],INK,w*0.022+2);ln(ha[0],ha[1],e[0],e[1],'#e9c98a',w*0.022);ell(q,e[0],e[1],w*0.028+1,w*0.028+1,INK);ell(q,e[0],e[1],w*0.028,w*0.028,'#d2483c');ell(q,ha[0],ha[1],w*0.034+1,w*0.034+1,INK);ell(q,ha[0],ha[1],w*0.034,w*0.034,'#f2c096');}
   if(b>0||o.me&&this.ph==='end'&&this.place===1){const p=at(X0,Y+0.7+b,z-0.1),w=k*0.42/z;spr(q,A+'prize.png',26,0,68,44,p[0]-w/2,p[1]-w*0.4,w,w*44/68);}}}
  for(let i=4;i>=0;i--){const z=Z0+ROWS[i]*LEN;if(z<0.72)continue;const w=wid(ROWS[i]),px=k/z;
   for(const s of [-1,1]){const ph=o.oar[s<0?0:1],pull=ph<0.55?Math.sin(ph/0.55*Math.PI):0,X=X0+s*w*(i%2?0.36:0.56),b=this.blade(X0,Z0,i,s,ph);man(o.crew[(i*2+(s>0?1:0))%10],X-s*pull*0.02,0.1,z-pull*0.03,0.335,pull*0.022,74);
    const h=at(X+s*0.07,0.26,z+0.05),m=[lerp(h[0],b[0],0.62),lerp(h[1],b[1],0.62)],up=[h[0]-(b[0]-h[0])*0.12,h[1]-(b[1]-h[1])*0.12];q.lineCap='butt';const ln=(x0,y0,x1,y1,c,g_)=>{q.strokeStyle=c;q.lineWidth=g_;q.beginPath();q.moveTo(x0,y0);q.lineTo(x1,y1);q.stroke();};
    ln(up[0],up[1],b[0],b[1],INK,px*0.022+1.6);ln(m[0],m[1],b[0],b[1],INK,px*0.062+2);ln(up[0],up[1],m[0],m[1],'#dcae6a',px*0.022);ln(m[0],m[1],b[0],b[1],o.blade,px*0.062);ell(q,h[0],h[1],px*0.026,px*0.022,'#e8b48a');
    if(b[3]>0.5&&z>0.8){q.globalAlpha=0.85;q.fillStyle='#f2fff8';const l=px*0.15;q.fillRect(Math.round(b[0]-l/2),Math.round(b[1]-1),Math.ceil(l),Math.max(1,Math.round(px*0.02)));q.globalAlpha=1;}}}
  if(!o.sheet){const T=TAB['tail'+this.kn];spr(q,A+'tail-'+this.kn+'.png',0,0,T[2],T[3],T[0]+Math.sin(t*3)*1.5,T[1],T[2],T[3]);}};
 g.draw=function(c,t){const v=this.rt.vw,lx=Math.ceil(v.l),W=Math.ceil(v.W)+2,H=Math.ceil(v.H),k=K_();S.back(this,c,MAY+'scene-pool.png',{low:230});
  let B=this.buf;if(!B||B.width!==W||B.height!==H){B=this.buf=document.createElement('canvas');B.width=W;B.height=H;}
  const q=B.getContext('2d');q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,W,H);q.imageSmoothingEnabled=true;q.imageSmoothingQuality='high';q.setTransform(1,0,0,1,lx,0);const go=this.ph==='ready'?0.1:this.me.v;
  if(this.shake>0)q.translate(Math.round(Math.sin(t*70)*2*this.shake*5),Math.round(Math.cos(t*83)*1.5*this.shake*5));
  /* the hall at the end of the pool, and its picture in the water */
  const pr=clamp(this.me.x/LONG,0,1),zh=lerp(34,12.5,pr),hs=9.6/zh,hy=HY+Math.min(16,188/zh*1.02),hall=pic(MAY+'bld-goldenpool.png');
  if(hall){const w=284*hs,h=204*hs;q.save();q.beginPath();q.rect(-lx,hy,W,40);q.clip();q.globalAlpha=0.26;q.translate(320,hy);q.scale(1,-0.42);q.drawImage(hall,-w/2,-h,w,h);q.restore();q.drawImage(hall,320-w/2,hy-h+1,w,h);}
  /* the light on the water, running toward us */
  for(const w of this.water){const p=at(w.x,0,w.z);if(p[1]>H||Math.abs(w.x)>4)continue;const near=w.z<1.7,l=Math.min(76,w.w*k/w.z*(0.5+go*0.5)),h=near?2:Math.max(1,Math.round(k/w.z*0.008*(1+w.k))),x=Math.round(p[0]-l/2),y=Math.round(p[1]);q.globalAlpha=(w.k<0.3?0.3:near?0.38:0.5)*clamp((13.5-w.z)/4,0,1);q.fillStyle=w.k<0.3?'#2c6470':w.k<0.8?'#cdeedd':'#fffbe0';q.fillRect(x,y,Math.ceil(l),h);if(near){q.fillRect(x+Math.ceil(l*0.3),y-2,Math.ceil(l*0.45),2);q.fillRect(x-Math.ceil(l*0.2),y+3,Math.ceil(l*0.5),1);}}q.globalAlpha=1;
  /* the two banks go by: willows, banners, and half the city */
  for(const b of this.bank.slice().sort((a,z)=>z.z-a.z)){if(b.z>26||b.z<2)continue;const X=b.s*(b.t?5.1:4.42);let p=at(X,0.12,b.z);if(p[0]<-90-lx||p[0]>730+v.r)continue;const u=k/b.z;q.globalAlpha=clamp((26-b.z)/5,0,1);
   if(b.t){const im=pic(MAY+b.t+'.png');if(im){const h=u*(b.t.includes('willow')?1.75:1.3)*(0.9+b.r*0.2),w=h*im.width/im.height;q.drawImage(im,p[0]-w/2,p[1]-h,w,h);}}
   else if(b.z<15)b.p.forEach((n,i)=>{const im=pic(CH+'char-song-'+n+'-walk.png');if(!im)return;p=at(X+b.s*i*0.34,0.12,b.z+i*0.3);const h=u*0.62,jump=Math.abs(Math.sin(t*(5+b.r*2)+i*2+b.r*6))*(0.02+0.05*Math.max(0,1-Math.abs(LONG-this.me.x)/8)+(b.r>0.6?0.04:0))*u,row=b.s<0?2:1;ell(q,p[0],p[1],h*0.2,h*0.05,'rgba(40,50,30,.35)');q.drawImage(im,0,row*64,48,64,p[0]-h*0.375,p[1]-h-jump,h*0.75,h);});}q.globalAlpha=1;
  /* the end of the race: two poles, a line of flags, and the silver bowl */
  const zf=1+LEN+(LONG-this.me.x)*UN;if(zf>1.2&&zf<30){const u=k/zf,pl=[-2.35,2.35].map(X=>[at(X,0,zf),at(X,1.5,zf)]);q.globalAlpha=clamp((30-zf)/5,0,1);for(const [a,b] of pl){q.fillStyle=INK;q.fillRect(a[0]-u*0.03-1,b[1],u*0.06+2,a[1]-b[1]);q.fillStyle='#c8322c';q.fillRect(a[0]-u*0.03,b[1],u*0.06,a[1]-b[1]);ell(q,b[0],b[1],u*0.07,u*0.07,'#f1c848');}
   const n=18;for(let i=0;i<=n;i++){const f=i/n,x=lerp(pl[0][1][0],pl[1][1][0],f),y=pl[0][1][1]+Math.sin(f*Math.PI)*u*0.16;if(i<n){const x1=lerp(pl[0][1][0],pl[1][1][0],(i+1)/n),y1=pl[0][1][1]+Math.sin((i+1)/n*Math.PI)*u*0.16;q.strokeStyle='#5a3a24';q.lineWidth=Math.max(1,u*0.014);q.beginPath();q.moveTo(x,y);q.lineTo(x1,y1);q.stroke();const m=(x+x1)/2,w=(x1-x)*0.42;q.fillStyle=['#d2483c','#f1c848','#3a8f78','#fff4dc','#4f7fc0'][i%5];q.beginPath();q.moveTo(m-w,(y+y1)/2);q.lineTo(m+w,(y+y1)/2);q.lineTo(m+Math.sin(t*6+i)*u*0.02,(y+y1)/2+u*0.2);q.fill();}}
   if(this.ph!=='end'||this.place>1){const p=at(-0.62,0,zf),h=u*1.15;spr(q,A+'prize.png',0,0,120,260,p[0]-h*0.23,p[1]-h,h*120/260,h);}q.globalAlpha=1;}
  this.lanes(q,t,true);
  /* the boats, the far ones first */
  const y0=Math.round(-this.surge*4+Math.sin(t*2.3)*1.2),bob=i=>Math.sin(t*2+i*2)*0.012,list=this.riv.map((r,i)=>({z:1+(r.x-this.me.x)*UN,X:r.sd*XR,v:r.v,sheet:r.n,drummer:r.who,arm:[r.oar<0.12||r.oar>0.94?1:0.2,r.oar>0.44&&r.oar<0.62?1:0.2],oar:[r.oar||0,r.oar||0],crew:[9,2,4,8,5,1,6,3,7,0].map(n=>(n+i*3)%10),sleeve:i?'#3e5073':'#7a5638',blade:i?'#c8322c':'#58b0a0'})).filter(o=>o.z<12&&o.z>-2.3);
  const mine={z:1,X:0,v:go,me:1,drummer:10,arm:this.arm,oar:this.oar,crew:[0,1,2,3,4,5,6,7,8,9],sleeve:'#f3e4c0',blade:'#f1c848'};
  for(const o of list.sort((a,b)=>b.z-a.z)){q.save();q.translate(0,Math.round(Math.sin(t*2+o.X)*1));this.boat(q,o);q.restore();}
  q.save();q.translate(Math.round(Math.sin(t*1.7)*1),y0);this.boat(q,mine);q.restore();
  this.lanes(q,t,false);
  for(const b of this.fx){q.globalAlpha=Math.min(1,b.l*4);q.fillStyle=b.c;const r=b.r;q.fillRect(Math.round(b.x+(b.f?Math.sin(t*6+b.x)*4:0)),Math.round(b.y),r,b.f?r+1:r);}q.globalAlpha=1;
  c.imageSmoothingEnabled=false;c.drawImage(B,-lx,0);
  this.front(c,t);};
 /* the two lines of floating drums and the rings: first what lies on the water, then the ring that must stay in sight */
 g.lanes=function(q,t,low){const k=K_(),XN=this.RX*ZT/k,rw=this.K===1?66:84,ring=(s,al)=>{const i=s<0?0:1,b=1+(this.rung[i]>0?0.12:0)+this.pulse*0.04,w=rw*b,h=w*52/96,x=320+s*this.RX,y=this.RY;q.globalAlpha=al;spr(q,A+'beats.png',192,0,96,52,x-w/2,y-h/2,w,h);if(this.rung[i]>0){q.globalAlpha=this.rung[i]*3;ell(q,x,y,w*0.42,h*0.4,'#fff6c8');}q.globalAlpha=1;};
  if(low){for(const s of [-1,1]){ell(q,320+s*this.RX,this.RY,rw*0.44,rw*0.235,'rgba(20,60,74,.42)');ring(s,1);}}
  else{for(const s of [-1,1])ring(s,0.5);
   for(let i=this.notes.length-1;i>=0;i--){const n=this.notes[i],d=n.t-this.now;if(n.hit||d>2.3||this.ph==='end')continue;const z=ZT+d*2.35;if(z<0.8)continue;const p=at(n.s*XN,0,z),w=rw*0.96*ZT/z*(n.gold?1.12:1),h=w*52/96,y=p[1]+Math.sin(t*4+i)*0.8;q.globalAlpha=n.miss?clamp(0.6+d*1.6,0,0.5):clamp((2.3-d)*4,0,1);ell(q,p[0]+1,y+h*0.12,w*0.46,h*0.42,'rgba(16,52,66,.4)');spr(q,A+'beats.png',n.gold?96:0,0,96,52,p[0]-w/2,y-h/2,w,h);q.globalAlpha=1;}}};
 /* what lies over the picture: words that pop up, the row of drums, the first help, what Daniel says */
 g.front=function(c,t){const rt=this.rt,K=this.K;
  for(const p of this.pops){if(p.t<0&&!p.big)continue;const a=clamp((0.8-p.t)*4,0,1),z=p.big?Math.max(0,1-(p.t+(p.big===2?1.8:0.7))*7):Math.max(0,1-p.t*9);if(p.ring){const r=(p.g?44:34)*K*(0.8+p.t*1.6);c.globalAlpha=clamp(1-p.t*2.6,0,1);c.strokeStyle=p.c;c.lineWidth=p.g?4:3;c.beginPath();c.ellipse(p.x,p.y+30,r,r*0.45,0,0,TAU);c.stroke();}
   c.globalAlpha=a;const fs=(p.big===2?44:p.big?30:p.g?22:18)*(1+z*0.5),y=p.y-(p.big?0:Math.min(1,p.t*5)*12);for(const [dx,dy] of [[-2,0],[2,0],[0,-2],[0,2],[2,3],[-2,3],[0,4]])text(c,p.s,p.x+dx,y+dy,fs,INK,'center','J');text(c,p.s,p.x,y,fs,p.c,'center','J');c.globalAlpha=1;}
  /* on a tablet there is room for two big drums under her thumbs */
  if(rt.vw.H>=430&&this.ph!=='end'){const im=pic(A+'drum.png');for(const s of [-1,1]){const i=s<0?0:1,x=320+s*224,y=rt.vw.H-14,d=this.rung[i]*22;if(im){c.globalAlpha=0.3;c.fillStyle='#0c2c38';c.beginPath();c.ellipse(x+3,y-8,66,18,0,0,TAU);c.fill();c.globalAlpha=1;c.imageSmoothingEnabled=false;c.drawImage(im,0,0,96,74,x-62-d/2,y-96+d,124+d,96-d);}}}
  if(this.combo>=4&&this.ph==='race'){const y=this.RY+(K===1?42:58),s=this.combo+' in a row!',w=textW(c,s,16,'J')+20,hot=this.combo>=12;panel(c,320-w/2,y-12,w,24,hot?GOLD:'#fff4dc',{foot:hot?'#d99a1c':'#e2c48f'});text(c,s,320,y-0.5,16,INK,'center','J');}
  if(this.ph==='ready'){const n=this.count;if(n<4){const s=n?String(n):'Go!',z=1+Math.max(0,((-this.now/0.62)%1)-0.6);for(const [dx,dy] of [[-2,0],[2,0],[0,-2],[0,2],[0,4]])text(c,s,320+dx,this.RY-68+dy,46*z,INK,'center','J');text(c,s,320,this.RY-68,46*z,'#ffd43b','center','J');}}
  /* the first drums, and later when she is lost: a hand (or the arrow keys) shows the tap */
  const first=this.level===1&&this.hits<4||this.hits<2;if(!rt.isAuto()&&this.ph!=='end'&&(first||this.tip>0)){const n=this.notes.find(q=>!q.hit&&!q.miss&&q.t>this.now-0.1);for(const s of [-1,1]){const on=n&&n.s===s,near=on&&n.t-this.now<0.09,x=320+s*this.RX,y=this.RY;if(L.keysHints()){const kx=x+s*(K===1?46:58),d=near?2:0;panel(c,kx-13,y-13+d,26,24,on?GOLD:'#fff4dc');text(c,s<0?'\u2190':'\u2192',kx,y-1.5+d,17,INK,'center');}else if(on)S.hand(c,x+6,y+(near?0:-12)+4,near);}}
  if(this.talk){const y=44+rt.vw.top,s=this.talk.s,w=textW(c,s,15)+24,im=pic(FACE);panel(c,8,y,38,38,'#bfe0ea');if(im){c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,28,20,200,200,10,y+2,34,32);c.imageSmoothingEnabled=false;}panel(c,52,y+4,w,27,'#fffdf4');for(let i=0;i<6;i++)R(c,46+i,y+17-i*0.8,8-i,2+i*0.8,'#fffdf4');text(c,s,52+w/2,y+16,15,INK,'center');}};

 /* ---------- the top bar and the card at the end ---------- */
 const ORD=['','1st','2nd','3rd'],COL={red:['#d2483c','#ffd43b'],blue:['#3a72b8','#7fd0b4'],gold:['#e8ac34','#d2483c']};
 const mini=(c,x,y,k,big)=>{const q=COL[k],s=big?1.1:0.85;const r=(a,b,w,h,f)=>R(c,x+a*s,y+b*s,w*s,h*s,f);r(-10,-1,20,7,INK);r(7,-8,8,10,INK);r(-12,-5,5,8,INK);r(-9,0,18,5,q[0]);r(-9,0,18,1.6,q[1]);r(8,-7,5,8,q[0]);r(10,-7,4,3,q[1]);r(-11,-4,3,6,q[0]);for(let i=0;i<3;i++){r(-6+i*4.5,-4,3,4,'#3a2a2c');}};
 g.hud=function(c,rt,runner){const v=rt.vw,y=5+v.top;c.save();c.beginPath();c.rect(492,0,200+v.r,60+v.top);c.clip();runner(c,rt);c.restore();
  const p=this.place,hop=this.wasP!==p?1:0;this.wasP=p;if(hop)this.hopT=rt.t;const z=Math.max(0,0.3-(rt.t-(this.hopT||-9)))*18;wood(c,6,y,58,28);text(c,ORD[p],35,y+13.5-z,21,p===1?'#ffd43b':p===2?'#e4ecf2':'#e8b080','center','J');wood(c,68,y,58,28);text(c,this.time.toFixed(1),97,y+13.5,18,'#fff','center','J');
  wood(c,130,y,356,28);const X=x=>150+clamp(x/LONG,0,1)*300;R(c,146,y+17,312,5,INK);R(c,147,y+18,310,3,'#6fb6ac');R(c,147,y+18,Math.max(0,X(this.me.x)-147),3,'#cdeedd');R(c,462,y+4,2,19,'#f3cf8a');for(let i=0;i<9;i++)R(c,464+i%3*5,y+5+((i/3)|0)*4,5,4,(i%3+((i/3)|0))%2?INK:'#fff4dc');
  const o=this.riv.map(r=>[r.x,r.n]).concat([[this.me.x,'red']]);o.forEach(q=>mini(c,X(q[0]),y+(q[1]==='blue'?9:q[1]==='gold'?21:15),q[1],q[1]==='red'));};
 g.result=function(c){const rt=this.rt,r=rt.res||rt.makeResult(false),b=rt.resultButtons(),k=L.keysHints(),t=rt.t,on=Math.sin(t*4)>0.6&&rt.stateT>=0.8;
  wood(c,37,3,246,176);panel(c,42,24,236,150,'#fff4dc',{flat:1});text(c,r.text||'Good try!',160,14.5,16,'#ffe08a','center','J');
  R(c,47,29,226,71,INK);if(this.shot&&this.shot.width===492){c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(this.shot,48,30,224,69);c.imageSmoothingEnabled=false;}else R(c,48,30,224,69,'#5fa79c');
  text(c,r.points!=null?r.points.toFixed(1)+' seconds':this.bestCombo>1?this.bestCombo+' drums in a row!':'Listen to the drum!',160,110,17,INK,'center','J');if(r.best!=null)text(c,r.newBest&&r.won?'Your best so far!':'Best: '+r.best.toFixed(1)+' seconds',160,123,11,r.newBest&&r.won?'#2f8f73':'#6b5a45','center');
  if(r.coins){P.coin(c,143,130);text(c,'+'+r.coins,158,136,16,'#8a5a32','left','J');}
  const btn=(q,s,main,sel)=>{panel(c,q.x,q.y,q.w,q.h,main?(on?'#3aa587':P.TEAL):P.CREAM,main?{lip:'#8fdcc0',foot:'#1c5c49'}:{});text(c,s,q.x+q.w/2-(main&&k?8:0),q.y+q.h/2-0.8,main?14:11,main?'#fff':INK,'center',main?'J':0);if(main&&k){step(c,q.x+q.w-20,q.y+4,12,q.h-9,INK);step(c,q.x+q.w-19,q.y+5,10,q.h-11,P.CREAM);text(c,'E',q.x+q.w-14,q.y+q.h/2-0.8,11,INK,'center','J');}if(sel){c.strokeStyle=GOLD;c.lineWidth=2;c.strokeRect(q.x-2,q.y-2,q.w+4,q.h+4);c.lineWidth=1;}};
  btn(b.again,'Again',false,k&&rt.resultSel===0);btn(b.go,'Go on',true,k&&rt.resultSel===1);};
 /* everything Daniel can say, for the recordings */
 g.allLines=function(){const o=[];for(const k in SAY)SAY[k].forEach(s=>o.push([HIM,s]));return o;};
 return g;
});
MiniGames.titles&&(MiniGames.titles.dragonboat='Dragon Boat Race');
})();
