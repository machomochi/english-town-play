/* EnglishTown fun break: Dad's Kite (December, day 28 and after, the lookout on Hill Road; the job "dec-dadskite" with Lao Wu).
   The old red kite from Kite Hill, with a mended wing and the small orange on its tail. A quiet game: nobody loses, nothing is counted.
   September's game (kite-kh.js) was hold and let go against the clock. Here the string runs over her finger, and the kite is where the finger is:
     - left and right: the kite comes over her finger. When the wind breathes in, light snow rises in a river; in the river the kite climbs and sings
       (a scale that goes on up). The river wanders, slowly.
     - down is a pull, up lets it run. When the wind breathes out, a few soft pulls hold the kite up. Too hard and it shakes; it never breaks.
   One afternoon, in five parts: 1 she holds the kite up and lets go when the wind comes; Lao Wu flies it, for the first time in his life
     2 he gives her the string: from hand to hand, while the wind is quiet   3 she flies it over the roofs, past the gulls, into the clouds, where
     nobody can see it, only feel it, and out into the evening   4 Daniel holds it a moment, over one finger, the way her dad did
     5 all three: let it all out. The first stars come on round it, and it stays up there.
   It may never say how or when her father died, and nothing in the sky is a ring or a heart (builders-briefs.md, 23).
   Levels: how fast the river wanders and how short the wind breathes. The sky is painted here (it goes up much higher than a picture);
   dec-kite-*.png are the lookout painting's own hill, sea and clouds (tools/draft/dec/kite_layers.py). Units: the painting's pixels; A is how
   high the kite is, cam how far we look up. Needs minigames.js, parts.js, stage.js and fun.js. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage||!MiniGames.fun)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,Sound,pic}=L,{R,step,text,textW,panel,wood,INK,GOLD}=P;
const W='assets/world/',H='assets/characters/',LAND=W+'dec-kite-land.png',DUSK=W+'dec-kite-land-dusk.png',CLOUD=W+'dec-kite-clouds.png',KIT=W+'kh-kitehill-kit.png',ORANGE=W+'prop-kh-orange.png',REEL=W+'prop-dec-reel.png';
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k);},rnd=(a,b)=>a+Math.random()*(b-a),px=Math.round;
const WU='laowu',ME='nar',HIM='bf',FACE={laowu:H+'face-lao-wu-winter.png',nar:H+'face-cx-her.png',bf:H+'face-him-winter.png'},SPR={laowu:'lao-wu-winter',nar:'cx-her',bf:'him-winter'};
/* where they stand: feet, on the painting */
const AT={nar:[196,342],bf:[108,338],laowu:[318,344]};
const LV=[null,{wander:0.30,breath:[7.5,9],lull:[3,3.6]},{wander:0.42,breath:[6,7.5],lull:[3,4]},{wander:0.56,breath:[5,6.5],lull:[3.4,4.4]}];
const SCALE=[392,440,523,587,659,784,880,1047,1175,1319,1568];
/* the sky from the sea up, every 62 pixels: day, sunset, the blue hour */
const SKY=[[[247,230,184],[236,232,204],[201,227,232],[163,210,241],[140,196,238],[118,180,232],[100,164,224],[88,150,214],[76,136,204],[66,122,194],[56,108,182],[48,96,170],[42,86,158]],
 [[255,190,112],[252,160,112],[240,136,124],[214,120,146],[178,110,164],[142,102,172],[110,94,172],[86,84,164],[68,74,152],[54,64,140],[42,54,126],[34,46,112],[28,40,100]],
 [[246,150,104],[198,112,122],[136,86,138],[90,70,140],[62,58,130],[46,48,116],[36,40,100],[28,33,86],[22,27,74],[18,23,64],[15,19,55],[12,16,47],[10,13,40]]];
const SAY={start:[[WU,"You hold it up, and I'll hold the string! Now we wait for the wind."]],early:[[WU,"No wind. That's not a kite, that's a big leaf."],[WU,'Not yet! Wait for it. Can you hear it?']],
 up:[[WU,"It's flying! I'm flying it! Chloe, look! It's ME!"]],teach:[[ME,'Gently. Pull, and let go. Pull, and let go.']],strong:[[WU,"It's pulling me! It's so strong!"]],
 give:[[WU,'Your turn. Take it quickly, before I change my mind!']],wait:[[WU,"Wait, wait! Not now, it's pulling!"]],took:[[ME,"I've got it. Hello, you."]],
 roofs:[[WU,'It can see our house! It can see Mum!']],gulls:[[WU,"The birds think it's a bird!"]],hard:[[WU,"Gently! It's older than me!"]],low:[[WU,"It's coming down! Pull! A little!"]],
 cloud:[[WU,"Where did it go? I can't see it!"]],feel:[[ME,"I can feel it. It's right here, on my finger."]],
 ask:[[HIM,'Can I hold it? Only for a minute.']],him:[[HIM,'Over one finger. Like this.']],wu2:[[WU,"That's how Chloe does it!"]],dad:[[ME,"That's how Dad did it."]],back:[[HIM,'Here. It wants to go higher.']],
 out:[[ME,'Now we let it all out. All of it.']],star:[[WU,'Look, a star! No, two! Wait. Is that one the kite?']],end:[[WU,'Can we leave it up there all night?']],little:[[ME,'A little longer.']]};

MiniGames.titles.dadskite="Dad's Kite";
MiniGames.register('dadskite',function(){
 const g={view:{minH:288},voice:WU,controls:'tap',capX:320,cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:"DAD'S KITE",noLose:true,card:{host:'Lao Wu',face:FACE.laowu,goal:'Put a finger on the string. Pull gently, and follow the wind!'}};
 g.makeWords=function(list,ctx,opts){this.level=clamp((opts&&opts.level)|0||1,1,3);return [];};
 g.init=function(rt){
  this.rt=rt;MiniGames.fun(rt,this,{});const pr=Object.getPrototypeOf(rt),me=this;rt.drawView=function(){const o=P.hud;P.hud=(c,r)=>me.hud(c,r,o);try{pr.drawView.call(this);}finally{P.hud=o;}};rt.drawResult=c=>me.result(c);rt.plan=()=>({n:5,done:me.part,open:0});
  S.preload([LAND,DUSK,CLOUD,KIT,ORANGE,REEL,FACE.laowu,FACE.nar,FACE.bf].concat(S.hostPics(SPR.laowu),S.hostPics(SPR.nar),S.hostPics(SPR.bf)));
  this.lv=LV[this.level];this.part=0;this.ph='wait';this.t0=0;this.A=20;this.kx=AT.nar[0]+42;this.vx=0;this.va=0;this.cam=0;this.tod=0.02;this.wind=0;this.breath=0;this.wT=2.2;this.phase=rnd(0,6);this.hand=null;this.fx=430;this.fy=0;this.P=0;this.P0=0;this.T=0;this.tilt=0;this.shake=0;this.note=0;this.noteT=0;this.inT=0;this.who=WU;this.lean=0;
  this.talk=null;this.que=[];this.said={};this.idle=0;this.fin=new S.Finger(this);this.fin.x=430;this.fin.y=230;this.river=[];this.puffs=[];this.stars=[];this.lit=0;this.over=false;this.shot=null;this.reel=null;this.wu={x:AT.laowu[0],d:0,to:AT.laowu[0],row:2};this.pulls=0;this.flyT=0;this.hop=0;this.free=0;this.aT=0;this.ghost=0;
  this.flakes=[];for(let i=0;i<40;i++)this.flakes.push([rnd(-120,760),rnd(0,480),rnd(10,24),rnd(0,6)]);
  let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<120;i++)this.stars.push([-130+r()*900,-640+Math.pow(r(),0.8)*790,r()*6,r()<0.16?2:1,r()]);
  /* clouds: which, where, how big, how near. Those at -60 to -190 close over the kite */
  this.clouds=[[0,60,118,1,0.3],[1,470,92,1,0.3],[2,330,40,1,0.45],[3,120,6,1,0.5],[0,470,-34,2,0.8],[2,60,-66,2,0.85],[3,300,-92,2,1.05],[0,190,-128,2,1.12],[2,420,-150,2,1.1],[0,-60,-150,2,1],[0,520,-186,2,1.05],[2,170,-196,2,1.15],[1,360,-216,2,0.9],[3,20,-236,2,0.8],[1,250,-330,1,0.4],[3,520,-380,1,0.4]].map(q=>q.concat([r()*6]));
  if(rt.vw)this.onView(rt.vw);};
 g.begin=function(){this.say('start');};
 g.onView=function(v){this.h=v.H-(v.bot||0);this.dy=S.shift(this.rt,64);this.top=46+(v.top||0);};
 g.Y=function(y){return y-this.dy+this.cam;};
 g.ky=function(){return 236-this.A;}; /* the kite on the painting */

 /* ---------- talking: one after the other, never over each other ---------- */
 g.say=function(k,once){if(once&&this.said[k])return;this.said[k]=1;const l=pick(SAY[k]);if(this.talk&&!once){this.que.push(l);return;}if(this.talk)return;this.line(l);};
 g.line=function(l){this.talk={who:l[0],s:l[1],t:clamp(1.5+l[1].length*0.05,2.1,4.4)};S.speak(this.rt,[l]);};
 g.onHear=function(){this.que=[];this.line(this.talk?[this.talk.who,this.talk.s]:SAY.teach[0]);};
 g.onHint=function(){this.ghost=6;this.que=[];this.line(SAY.teach[0]);};
 g.onAct=function(){this.free=3;}; /* a key: the wind does it for her */

 /* ================= her finger ================= */
 g.onDown=function(x,y){if(y<40+this.top-46&&x>492)return false;this.idle=0;if(!this._fin&&!this.rt.isAuto())this.fin.stop();
  if(this.ph==='wait'||this.ph==='drop'){if(this.ph==='wait')this.hand={k:'kite',x,y,x0:x,y0:y};return true;}
  if(this.ph==='give'){const q=this.reel;if(q&&!q.go&&Math.hypot(x-q.x,y-q.y)<58)this.hand={k:'reel',x,y};return true;}
  this.hand={k:'string',x,y};this.P0=y;this.fx=x;this.fy=y;this.twang=0.3;Sound.tone(330,0.12,'triangle',0.03,300);return true;};
 g.onMove=function(x,y){const h=this.hand;if(!h)return;this.idle=0;h.x=x;h.y=y;};
 g.onUp=function(x,y){const h=this.hand;this.hand=null;if(!h)return;
  if(h.k==='kite'){if(this.wind>0.5||this.free>0)this.launch();else if(Math.hypot(h.x-h.x0,h.y-h.y0)>8||this.t0>1){this.ph='drop';this.t0=0;this.dropA=this.A;this.que=[];this.talk=null;this.say('early');}}
  else if(h.k==='reel'){const to=AT[this.reel.to],d=Math.hypot(h.x-to[0]-14,h.y-this.Y(to[1]-62));if(d<72){if(this.wind<0.5)this.take();else{this.talk=null;this.que=[];this.say('wait');Sound.tone(240,0.16,'triangle',0.06,160);}}}};

 /* ================= the parts of the afternoon ================= */
 g.launch=function(){this.ph='fly';this.part=1;this.t0=0;this.flyT=0;this.who=WU;this.va=95;this.goal=165;this.hop=1.2;this.talk=null;this.que=[];this.say('up');Sound.tone(260,0.5,'sine',0.07,720);for(let i=0;i<3;i++)Sound.tone(SCALE[2+i*2],0.5,'sine',0.04,null,0.12+i*0.13);};
 g.offer=function(from,to,k){this.ph='give';this.t0=0;this.from=from;this.to=to;this.hand=null;this.fin.stop();this.reel={from,to,x:0,y:0,go:0,ready:0};this.breath=0;this.wT=2.6;if(k)this.say(k);};
 g.take=function(){const q=this.reel;q.go=0.01;q.x0=q.x;q.y0=q.y;Sound.tone(523,0.3,'sine',0.05);Sound.tone(784,0.5,'sine',0.05,null,0.12);};
 g.given=function(){const to=this.reel.to;this.reel=null;this.who=to;this.t0=0;this.hop=0.5;this.wT=0.4;this.breath=0;
  if(this.part===1){this.part=2;this.ph='fly';this.flyT=0;this.goal=476;this.say('took');}
  else if(this.part===2){this.part=3;this.ph='his';this.say('him');}
  else{this.part=4;this.ph='last';this.flyT=0;this.A=Math.max(this.A,476);this.goal=640;this.say('out');}};

 /* ================= the wind breathes ================= */
 g.riverX=function(y){const t=this.rt.t*this.lv.wander+this.phase;return 432+(92*Math.sin(t)+34*Math.sin(t*2.3+1))*clamp(this.flyT/6,0.15,1)+Math.sin(y*0.011+t*1.4)*26;};
 g.windStep=function(dt){this.wT-=dt;if(this.wT<=0){this.breath=this.breath?0:1;const q=this.ph==='wait'?(this.breath?[2.4,2.9]:[1.9,2.5]):this.ph==='give'?(this.breath?[1.9,2.4]:[2.6,3.2]):this.breath?this.lv.breath:this.lv.lull;this.wT=rnd(q[0],q[1])*(this.part===1&&this.ph==='fly'&&this.breath?0.7:1);if(this.breath)for(let i=0;i<3;i++)Sound.tone(150+i*26,0.9,'sine',0.02,215,i*0.2);}
  const want=this.ph==='his'||this.ph==='last'?0.8:this.ph==='end'?0.3:this.breath;this.wind+=(want-this.wind)*Math.min(1,dt*(want>this.wind?1.5:2.2));
  /* the air itself: soft noise that rises and falls with it. It fades by itself when the game stands still */
  const a=Sound.ctx;if(a&&!(window.Snd&&Snd.muted)&&!this.rt.isAuto())try{if(!this.air||this.air.a!==a){const n=a.sampleRate*2,b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);let q=0;for(let i=0;i<n;i++){q=q*0.96+(Math.random()*2-1)*0.04;d[i]=q*6*Math.min(1,i/4000,(n-i)/4000);}const s=a.createBufferSource(),f=a.createBiquadFilter(),v=a.createGain();s.buffer=b;s.loop=true;f.type='bandpass';f.frequency.value=420;f.Q.value=0.6;v.gain.value=0;s.connect(f);f.connect(v);v.connect(a.destination);s.start();this.air={a,f,v,s};}
   const n=a.currentTime,v=this.air.v.gain;v.cancelScheduledValues(n);v.setTargetAtTime(0.012+0.05*this.wind,n,0.25);v.setTargetAtTime(0,n+0.5,0.25);this.air.f.frequency.setTargetAtTime(300+420*this.wind+this.cam*0.4,n,0.3);}catch(e){}};
 g.sing=function(k){const n=SCALE[Math.min(SCALE.length-1,this.note)];this.note=(this.note+1)%SCALE.length;Sound.tone(n,0.9,'sine',0.045*(k||1));Sound.tone(n*2,0.5,'triangle',0.010*(k||1),null,0.02);};

 /* ================= time ================= */
 g.update=function(dt){
  const rt=this.rt,auto=rt.isAuto();this.t0+=dt;this.idle+=dt;for(const k of ['hop','ghost','free','twang'])if(this[k]>0)this[k]-=dt;if(this.talk&&(this.talk.t-=dt)<=0){this.talk=null;if(this.que.length)this.line(this.que.shift());}
  this.windStep(dt);if(auto||this.idle>14&&this.ph!=='fly'){if(!this.fin.busy()&&!this.hand)this.plan();}if(this.fin.busy()){const i=this.idle;this._fin=true;this.fin.step(dt);this._fin=false;if(!auto)this.idle=i;}
  if(this.ph==='wait'){const h=this.hand,X=AT.nar[0]+42,b=h?clamp(h.y0-h.y,-10,64)*0.5:0;this.A=mix(this.A,28+b+Math.sin(rt.t*1.7)*2,Math.min(1,dt*9));this.kx+=((h?clamp(X+(h.x-h.x0)*0.4,X-30,X+50):X)-this.kx)*Math.min(1,dt*9);}
  else if(this.ph==='drop'){this.A=Math.max(-92,this.A-(40+this.t0*70)*dt);this.kx+=Math.sin(this.t0*7)*46*dt+24*dt;if(this.t0>2.2){this.ph='wait';this.t0=0;this.A=0;}}
  else if(this.ph==='fly'||this.ph==='last')this.flyStep(dt);
  else if(this.ph==='give')this.giveStep(dt);
  else if(this.ph==='his'){this.A+=(Math.sin(rt.t*0.6)*6)*dt;this.kx+=(430+Math.sin(rt.t*0.5)*40-this.kx)*dt*0.8;if(this.t0>3.1)this.say('wu2',1);if(this.t0>6&&!this.said.dad&&!this.talk){this.que=[];this.say('dad',1);this.sing(1.2);}if(this.t0>9.6&&!this.talk)this.offer(HIM,ME,'back');}
  else if(this.ph==='end')this.endStep(dt);
  /* the light goes slowly, and faster while she looks up */
  const T=[0.04,0.16,0.16+0.46*clamp(this.A/476,0,1),0.68,0.72+0.28*clamp((this.A-476)/140,0,1),1][this.part];this.tod+=(Math.max(this.tod,T)-this.tod)*Math.min(1,dt*0.7);
  /* where we look: with the kite while it is flown, back at the hill when hands meet */
  const want=this.ph==='fly'?Math.max(0,this.A-this.seat()):this.ph==='last'?Math.max(0,this.A-this.seat()):0;const s=Math.min(1,dt*(this.ph==='fly'||this.ph==='last'?1.6:1.15));this.cam+=(want-this.cam)*s;
  const p=this.kitePos(),vx=(p.x-(this.lx==null?p.x:this.lx))/Math.max(dt,0.001);this.lx=p.x;this.tilt+=(clamp(vx*0.006+(this.P-0.3)*0.12,-0.55,0.55)-this.tilt)*Math.min(1,dt*4);
  /* the river of snow */
  if(this.wind>0.25&&Math.random()<dt*70*this.wind){const y=this.h+20;this.river.push({s:rnd(-1,1),y,v:rnd(170,270),l:rnd(8,26),t:0});}for(const q of this.river){q.y-=q.v*dt*(0.5+0.5*this.wind);q.t+=dt;}this.river=this.river.filter(q=>q.y>-40&&q.t<3.2);
  for(const f of this.flakes){f[1]+=(f[2]*(1-this.wind*0.7)-this.wind*14)*dt;f[0]+=(Math.sin(rt.t*0.7+f[3])*6+this.wind*46)*dt;if(f[1]>this.h+6)f[1]=-6;if(f[1]<-8)f[1]=this.h;if(f[0]>768)f[0]=-124;}
  for(const q of this.puffs){q.t+=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;}this.puffs=this.puffs.filter(q=>q.t<q.l);
  /* Lao Wu runs under it */const w=this.wu;if(this.ph==='fly'&&this.part===2){if(Math.abs(w.to-w.x)<4)w.to=rnd(270,430);}else w.to=AT.laowu[0];const d=w.to-w.x;w.mv=Math.abs(d)>3;if(w.mv){const m=Math.min(Math.abs(d),(this.part===2?120:90)*dt);w.x+=Math.sign(d)*m;w.d+=m;w.row=d<0?1:2;}else w.row=2;};
 /* the kite's own height on the screen while we follow it */
 g.seat=function(){return 236-this.dy-(this.top+52+(this.h>330?30:0));};
 g.flyStep=function(dt){
  const h=this.hand,rt=this.rt;this.flyT+=dt;const last=this.ph==='last';
  /* the finger: over it stands the kite; down pulls */
  if(h){this.fx=h.x;this.fy=h.y;if(h.y<this.P0)this.P0=h.y;const p=clamp((h.y-this.P0)/78,0,1),v=(p-this.P)/Math.max(dt,0.001);this.P=p;
   if(v>0.15){const hard=v>5.2;this.va+=Math.min(v,5)*dt*(hard?30:74);if(hard){this.shake=0.5;this.T=Math.min(1,this.T+dt*6);}if(!this.pd&&p>0.35){this.pd=1;this.pulls++;if(!hard){Sound.tone(196+this.pulls%3*24,0.4,'sine',0.05,220);if(this.wind<0.5)this.sing(0.7);}}}if(p<0.12)this.pd=0;
   /* pulled in and held there all the time: it stands and shakes, and slowly the pull wears off */if(p>0.55)this.P0+=26*dt;}
  else{this.P+=(0-this.P)*Math.min(1,dt*5);this.pd=0;}
  const tx=h?clamp(h.x,210,620):last?432:430+Math.sin(rt.t*0.5)*34;this.vx+=((tx-this.kx)*7-this.vx*4.4)*dt;this.kx+=this.vx*dt;
  const rx=this.riverX(this.ky()),inn=this.wind>0.45&&Math.abs(this.kx-rx)<54;this.inr=inn;
  const slow=clamp((this.flyT-24)/16,0,1),lift=last?34:inn?46+slow*20:mix(-17,8,this.wind)+slow*22;this.va+=(lift-this.va)*Math.min(1,dt*1.7);if(this.T>0.6&&h&&this.P>0.6)this.va-=60*dt;
  this.A+=this.va*dt;if(this.A<34){this.A=34;this.va=Math.max(this.va,6);if(this.flyT>3)this.say('low',1);}
  this.T=Math.max(0,this.T-dt*0.9);if(this.shake>0)this.shake-=dt;if(this.T>0.85&&!this.hardT){this.hardT=8;this.said.hard=0;this.say('hard',1);}if(this.hardT>0)this.hardT=Math.max(0,this.hardT-dt);
  if(inn||last){this.inT+=dt;this.noteT-=dt;if(this.noteT<=0){this.noteT=last?0.8:0.52;this.sing(last?0.8:1);const p=this.kitePos();for(let i=0;i<4;i++)this.puffs.push({x:p.x+rnd(-14,14),y:p.y+rnd(-10,18),vx:rnd(-16,16),vy:rnd(-30,-4),t:0,l:rnd(0.6,1.2),g:1});}}else{this.noteT=0.1;if(this.wind<0.3)this.note=Math.max(0,Math.min(this.note,5));}
  if(this.part===1){if(this.A>this.goal+16){this.A=this.goal+16;this.va=Math.min(this.va,4);}if(this.wind<0.4&&this.flyT>3)this.say('teach',1);else if(this.flyT>6)this.say('strong',1);if((this.A>=this.goal&&this.flyT>9||this.flyT>26)&&!this.talk){this.A=Math.min(this.A,this.goal+20);this.offer(WU,ME,'give');}}
  else if(this.part===2){if(this.A>150)this.say('roofs',1);if(this.A>225)this.say('gulls',1);const y=this.ky();this.inCloud=y<-74&&y>-196;if(this.inCloud){this.A=Math.min(this.A,384+(this.said.feel&&!this.talk?120:0));this.say('cloud',1);if(this.said.cloud&&!this.talk)this.say('feel',1);}
   if(this.A>=this.goal+30&&!this.talk&&this.flyT>16)this.offer(ME,HIM,'ask');if(this.A>this.goal+44)this.A=this.goal+44;}
  else if(last){const n=clamp((this.A-500)/130,0,1);const m=Math.floor(n*14);if(m>this.lit){this.lit=m;Sound.tone([1568,1760,2093,2349,2637][m%5],1.1,'sine',0.028);if(m===2)this.say('star',1);}if(this.A>=this.goal){this.ph='end';this.part=5;this.t0=0;this.lit=14;this.hand=null;this.fin.stop();}}};
 g.giveStep=function(dt){const q=this.reel,a=AT[q.from],h=this.hand,rt=this.rt;const hx=(q.from===WU?this.wu.x:a[0])+14,hy=this.Y(a[1]-(q.from===WU?46:62));
  this.kx+=(430+Math.sin(rt.t*0.5)*30-this.kx)*dt;if(this.cam>14){q.x=hx;q.y=hy;q.ready=0;return;}q.ready=Math.min(1,q.ready+dt*2);
  if(q.go){q.go+=dt*3;const b=AT[q.to],k=ease(q.go);q.x=mix(q.x0,b[0]+14,k);q.y=mix(q.y0,this.Y(b[1]-62),k);if(q.go>=1)this.given();return;}
  const k=Math.min(1,dt*16);q.x+=((h?h.x:hx+(this.wind>0.5?rnd(-2,2):0))-q.x)*k;q.y+=((h?h.y-S.holdY()*0.6:hy)-q.y)*k;if(!h&&this.idle>16&&this.wind<0.3)this.take();};
 g.endStep=function(dt){/* down again to the three on the hill; the kite stays up */
  if(this.t0>2.6)this.say('end',1);if(this.said.end&&!this.talk&&this.t0>5)this.say('little',1);if(this.t0<4&&Math.floor(this.t0*1.6)!==Math.floor((this.t0-dt)*1.6))this.sing(0.6);
  if(this.t0>9.4&&!this.snap)this.snap=1;if(this.t0>10.4&&!this.over){this.over=true;for(const [i,f] of [[0,523],[1,659],[2,784],[3,1047]])Sound.tone(f,1.6,'sine',0.04,null,i*0.16);this.rt.funEnd({won:true,score:null,text:'It still flies.'});}};
 /* self-play, with a finger */
 g.plan=function(){const f=this.fin,t=this.rt.t;
  if(this.ph==='wait'){if(this.t0>0.8&&this.wind>0.55)f.go([[this.kx,this.Y(this.ky())+20,0.05],[this.kx+16,this.Y(this.ky())-24,0.1]],null,260);return;}
  if(this.ph==='give'){const q=this.reel;if(q&&q.ready>=1&&!q.go&&this.wind<0.2&&this.t0>1.6&&!this.breath){const b=AT[q.to];f.go([[q.x,q.y,0.05],[b[0]+14,this.Y(b[1]-62)+S.holdY()*0.6,0.15]],null,300);}return;}
  if(this.ph==='fly'){const rx=clamp(this.riverX(this.ky()-20)+(this.rt.err?rnd(-90,90)*this.rt.err:0),220,610),y=this.h-96;if(this.wind>0.35)f.go([[clamp(f.x,220,610),y,0],[rx,y,0.35]],null,150);else f.go([[clamp(f.x,220,610),y-14,0],[clamp(f.x,220,610),y+58,0.12],[clamp(f.x,220,610),y-10,0]],null,150);}};

 /* ================= the picture ================= */
 g.kitePos=function(){const z=1-0.5*clamp((this.A-60)/560,0,1);let x=this.kx,y=this.Y(this.ky());
  /* when we look back down it is still there, small, at the top of the sky */const k=this.ph==='fly'||this.ph==='last'?0:clamp((this.A-this.seat())/60,0,1);if(k>0)y=Math.max(y,mix(y,this.top+(this.ph==='end'?26:22)+(this.h>330?26:0),1));
  const s=this.shake>0?rnd(-2.4,2.4):0;return {x:x+s,y:y+Math.sin(this.rt.t*1.9)*2.4+s,z:this.ph==='end'?mix(z,0.42,ease(this.t0/4)):z};};
 const lerp3=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k],rgb=q=>'rgb('+(q[0]|0)+','+(q[1]|0)+','+(q[2]|0)+')';
 g.sky=function(c,t){const v=this.rt.vw,k=this.tod<0.62?this.tod/0.62:1+(this.tod-0.62)/0.38,i=Math.min(1,Math.floor(k)),f=ease(k-i),a=SKY[i],b=SKY[i+1],x0=-Math.ceil(v.l)-1,w=Math.ceil(v.W)+3,B=10;const bot=this.Y(224);
  for(let y=Math.min(this.h+(v.bot||0)+B,bot);y>-B;y-=B){const u=clamp((bot-y)/62,0,11.99),n=Math.floor(u),q=u-n,m=lerp3(lerp3(a[n],b[n],f),lerp3(a[n+1],b[n+1],f),q);R(c,x0,Math.floor(y-B),w,B+1,rgb(m));}
  /* the sun, low over the sea, then only its light */const sun=clamp(this.tod/0.3,0,1)*clamp((0.86-this.tod)/0.2,0,1);if(sun>0&&bot<this.h+60){const y=bot-46+this.tod*66;c.save();c.beginPath();c.rect(x0,0,w,bot);c.clip();for(const [r,o] of [[58,0.10],[40,0.14],[26,0.22]]){c.globalAlpha=o*sun;c.fillStyle='#fff0c0';c.beginPath();c.arc(232,y,r,0,7);c.fill();}c.globalAlpha=sun;c.fillStyle='#fff2c4';c.beginPath();c.arc(232,y,14,0,7);c.fill();c.restore();c.globalAlpha=1;}
  /* stars: the high ones first; the last part lights the brightest one by one */const on=clamp((this.tod-0.66)/0.3,0,1);for(const q of this.stars){let k=clamp(on*2.2-q[4]*1.3+(this.cam-300)/900,0,1);if(this.part<4&&this.tod<0.6)k=0;if(k<=0)continue;const y=this.Y(q[1]*0.55-40);if(y<-6||y>bot-26)continue;const tw=0.55+0.45*Math.sin(t*(1.3+q[4])+q[2]),x=q[0];c.globalAlpha=k*tw;if(q[3]>1){R(c,x-2.4,y-0.5,5,1.2,'#fff4d0');R(c,x-0.5,y-2.4,1.2,5,'#fff4d0');}R(c,x-0.8,y-0.8,1.8,1.8,'#fff');}c.globalAlpha=1;};
 /* the first stars, round the kite */
 g.near=function(c,t){if(!this.lit)return;const p=this.kitePos(),A=[[-92,-26],[64,-34],[-40,42],[112,20],[-150,30],[26,58],[-118,-58],[150,-30],[84,64],[-196,-14],[-70,78],[190,40],[-226,52],[8,-62]];for(let i=0;i<this.lit;i++){const q=A[i],x=p.x+q[0]*1.1,y=p.y+q[1]*0.8,tw=0.7+0.3*Math.sin(t*2+i*1.7);if(y<6||y>this.h-30)continue;c.globalAlpha=tw*0.25;c.fillStyle='#cfe0ff';c.beginPath();c.arc(x,y,6,0,7);c.fill();c.globalAlpha=tw;R(c,x-3.4,y-0.7,7,1.5,'#fff6da');R(c,x-0.7,y-3.4,1.5,7,'#fff6da');R(c,x-1.4,y-1.4,3,3,'#fff');}c.globalAlpha=1;};
 g.cloud=function(c,q,t,front){const im=pic(CLOUD);if(!im||(q[4]>=1)!==front)return;const src=[[0,186,60],[190,104,60],[300,162,60],[470,138,60]][q[0]],w=src[1]*q[3],h=60*q[3],v=this.rt.vw,span=v.W+w+40;let x=((q[1]+t*(3+q[4]*6)+v.l+w)%span+span)%span-v.l-w,y=this.Y(q[2])+Math.sin(t*0.4+q[5])*2+(q[4]-0.5)*0;if(y>this.h+70||y<-h-10)return;
  const p=this.kitePos();c.globalAlpha=front&&Math.abs(p.x-x-w/2)<w*0.55&&Math.abs(p.y-y-h*0.7)<h*0.5?0.86:0.96;c.drawImage(im,src[0],0,src[1],60,px(x),px(y),w,h);
  /* the evening on it */const k=clamp((this.tod-0.22)/0.4,0,1);if(k>0)this.tint(c,im,src,x,y,w,h,k);c.globalAlpha=1;};
 /* a cloud's own shape in one colour, laid on it: pink at sunset, blue later */
 g.tint=function(c,im,s,x,y,w,h,k){const n=this.tod>0.8?1:0,key=s[0]+'|'+n;this.tc=this.tc||{};let cv=this.tc[key];if(!cv){cv=this.tc[key]=document.createElement('canvas');cv.width=s[1];cv.height=60;const q=cv.getContext('2d');q.drawImage(im,s[0],0,s[1],60,0,0,s[1],60);q.globalCompositeOperation='source-in';const gr=q.createLinearGradient(0,14,0,60);if(n){gr.addColorStop(0,'#6a6aa8');gr.addColorStop(1,'#3c3f7c');}else{gr.addColorStop(0,'#ffc9a8');gr.addColorStop(1,'#d9809a');}q.fillStyle=gr;q.fillRect(0,0,s[1],60);}c.globalAlpha=k*(n?0.86:0.72);c.drawImage(cv,px(x),px(y),w,h);};
 g.land=function(c){const v=this.rt.vw,y=this.Y(0);if(y>this.h-190+0)if(this.Y(190)>this.h+(v.bot||0))return;const k=ease((this.tod-0.42)/0.5);for(const [src,a] of [[LAND,1],[DUSK,k]]){const im=pic(src);if(!im||a<=0)continue;c.globalAlpha=a;c.drawImage(im,0,y);for(const s of [-1,1]){if(s<0?v.l<=0:v.r<=0)continue;c.save();c.translate(s<0?0:1280,0);c.scale(-1,1);c.drawImage(im,0,y);c.restore();}}c.globalAlpha=1;
  /* a tall screen (a tablet) sees more of the hill than the painting has: soft drifts */const y1=y+350;if(v.H>y1+4){const w=Math.ceil(v.W)+4,h=136;let f=this.drift;if(!f||f.width!==w){f=this.drift=document.createElement('canvas');f.width=w;f.height=h;const q=f.getContext('2d');let s=9;const r=()=>(s=(s*16807)%2147483647)/2147483647,C=['#e4ecf7','#eef3fb','#cfdef2','#e8eff9','#d8e4f4'];R(q,0,9,w,h,'#dfe8f6');for(let i=0;i<70;i++){const X=r()*w,Y=5+Math.pow(r(),0.8)*h,a=40+r()*96,b=4+r()*9;q.fillStyle=C[i%5];for(let n=-b;n<=b;n+=2){const e=Math.round(a*Math.sqrt(1-n*n/b/b)/4)*4;q.fillRect(Math.round(X-e),Math.round(Y+n),e*2,2);}}this.drift2=document.createElement('canvas');this.drift2.width=w;this.drift2.height=h;const z=this.drift2.getContext('2d');z.drawImage(f,0,0);z.globalCompositeOperation='source-atop';z.globalAlpha=0.75;R(z,0,0,w,h,'#3b4fbe');}
   c.drawImage(f,-v.l-2,px(y1));if(k>0){c.globalAlpha=k;c.drawImage(this.drift2,-v.l-2,px(y1));c.globalAlpha=1;}}
  /* the lighthouse turns */if(this.tod>0.6){const X=567,Y=this.Y(201),a=this.rt.t*0.7,w=Math.cos(a);c.save();c.globalAlpha=0.3*clamp((this.tod-0.6)*4,0,1)*(0.4+0.6*Math.abs(w));const gr=c.createLinearGradient(X,0,X+(w||0.01)*300,0);gr.addColorStop(0,'rgba(255,242,176,1)');gr.addColorStop(1,'rgba(255,242,176,0)');c.fillStyle=gr;c.beginPath();c.moveTo(X,Y);c.lineTo(X+w*330,Y-24-Math.sin(a)*8);c.lineTo(X+w*330,Y+20);c.fill();c.globalAlpha=clamp((this.tod-0.6)*4,0,1);R(c,X-3,Y-3,6,5,'#fff6cc');c.restore();}};

 /* the red kite of September, one wing mended, the small orange on its tail */
 const SZ=[[0,54,66,1],[60,47,57,0.86],[120,41,49,0.74],[180,35,43,0.63],[240,31,37,0.54]];
 g.kiteDraw=function(c,x,y,z,rot,wave){const im=pic(KIT),t=this.rt.t;if(!im)return;let q=SZ[0];for(const s of SZ)if(Math.abs(s[3]-z)<Math.abs(q[3]-z))q=s;const s=z<0.5?z:q[3],W1=q[1]*(z<0.5?z/q[3]:1),H1=q[2]*(z<0.5?z/q[3]:1),bx=x-Math.sin(rot)*H1*0.5,by=y+Math.cos(rot)*H1*0.5,n=10,l=7*s,w=clamp(wave,0,1),Q=[[bx,by]];
  for(let i=1;i<=n;i++){const a=mix(1.45,0.75,w)+Math.sin(t*(3.4+w*4.4)-i*0.7)*(0.28+w*0.2)+rot*0.4,p=Q[i-1];Q.push([p[0]+Math.cos(a)*l,p[1]+Math.sin(a)*l]);}c.strokeStyle='#7a1a26';c.lineWidth=1.4;c.beginPath();Q.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke();c.lineWidth=1;
  for(let i=2;i<n;i+=2){const p=Q[i],a=Math.atan2(p[1]-Q[i-1][1],p[0]-Q[i-1][0]),b=4.8*s;c.save();c.translate(p[0],p[1]);c.rotate(a);for(const k of [-1,1]){c.fillStyle=INK;c.beginPath();c.moveTo(0,0);c.lineTo(-b*0.75,k*(b+1.1));c.lineTo(b*0.75,k*(b+1.1));c.fill();c.fillStyle=k<0?'#e8443e':'#a81c2c';c.beginPath();c.moveTo(0,0);c.lineTo(-b*0.5,k*b);c.lineTo(b*0.5,k*b);c.fill();}c.restore();}
  const o=pic(ORANGE),p=Q[n];if(o){const k=15*Math.max(0.5,s)/o.naturalHeight;c.drawImage(o,p[0]-o.naturalWidth*k/2,p[1]-3,o.naturalWidth*k,o.naturalHeight*k);}
  c.save();c.translate(x,y);c.rotate(rot);c.drawImage(im,q[0],0,q[1],q[2],-W1/2,-H1/2,W1,H1);
  /* the mended wing: a piece of another red, sewn on by hand */const u=W1/54;c.save();c.translate(9*u,-7*u);c.rotate(0.12);R(c,-6*u,-6*u,13*u,11*u,'#8e1c22');R(c,-5*u,-5*u,11*u,9*u,'#f07a5c');c.fillStyle='#fff0d0';for(let i=0;i<4;i++){c.fillRect((-5+i*3)*u,-7*u,1.3*u,3*u);c.fillRect((-5+i*3)*u,3*u,1.3*u,3*u);}for(let i=0;i<2;i++){c.fillRect(-7*u,(-3+i*4)*u,3*u,1.3*u);c.fillRect(5*u,(-3+i*4)*u,3*u,1.3*u);}c.restore();c.restore();};
 /* the string: from the hand on the hill, over her finger, up to the kite */
 g.string=function(c,x0,y0,k,t){const h=this.hand&&this.hand.k==='string'?this.hand:null,dusk=this.tod>0.6,col=this.T>0.6?'#ff9a6a':dusk?'#f2e6d8':'#5a4038',sag=(1-this.wind)*(h?14:34)*(1-this.P),wob=(this.twang>0?Math.sin(t*60)*3*this.twang:0)+(this.inr&&this.ph==='fly'?Math.sin(t*34)*0.9:0);
  const seg=(ax,ay,bx,by,s)=>{for(const [w,f] of [[2.8,dusk?'rgba(30,20,60,0.35)':'rgba(255,255,255,0.45)'],[1.2,col]]){c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.moveTo(ax,ay);c.quadraticCurveTo((ax+bx)/2+wob,(ay+by)/2+s+wob,bx,by);c.stroke();}c.lineWidth=1;};
  if(h){seg(x0,y0,h.x,h.y,sag*0.6);seg(h.x,h.y,k.x,k.y,sag*0.5);const r=9+Math.sin(t*5)*1.5+this.T*5;c.globalAlpha=0.35;c.fillStyle=this.T>0.6?'#ff9a6a':'#fff4c0';c.beginPath();c.arc(h.x,h.y,r+5,0,7);c.fill();c.globalAlpha=1;}else seg(x0,y0,k.x,k.y,sag);};
 const limb=(c,x0,y0,x1,y1,w,f)=>{c.lineCap='round';for(const [z,s] of [[w+3,INK],[w,f]]){c.strokeStyle=s;c.lineWidth=z;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();}c.lineCap='butt';c.lineWidth=1;};
 const SLEEVE={nar:'#3a5f8c',bf:'#26324f',laowu:'#e8b84a'};
 g.people=function(c0,t){const Y=this.Y(300);this.grip=null;if(Y>this.h+130)return;const v=this.rt.vw,Z=v.S,ps=[];let cv=this.pcv;if(!cv||cv.width!==640*Z){cv=this.pcv=document.createElement('canvas');cv.width=640*Z;cv.height=230*Z;}const oy=this.Y(130),c=cv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.setTransform(Z,0,0,Z,0,-oy*Z);c.imageSmoothingEnabled=false;const tk=this.talk&&this.talk.who,holds=this.ph==='give'?(this.reel&&this.reel.go?null:this.reel&&this.reel.from):this.who;
  for(const id of [HIM,ME,WU]){const a=AT[id],w=this.wu,x=id===WU?w.x:a[0],y=this.Y(a[1]),hop=id===WU&&(this.hop>0||this.ph==='last'&&this.lit)?Math.abs(Math.sin(t*8))*8:0;c.globalAlpha=1;S.blob(c,x,y-1,24,0.22);const mv=id===WU&&w.mv,talk=tk===id&&!mv&&!(holds===id);const face=this.ph==='give'&&id!==WU&&this.reel?(this.reel.from===id||this.reel.to===id?(this.reel.from===WU||this.reel.to===HIM&&id===HIM?2:id===ME&&this.reel.to===HIM?1:2):2):2;
   S.host(c,SPR[id],x,y-hop,2,{t,talk,row:talk?0:id===WU&&!mv?2:id===WU?w.row:face,fr:mv?Math.floor(w.d/18)%4:0});
   /* the evening on their clothes comes with the hill's */
   if(holds===id&&this.ph!=='wait'&&this.ph!=='drop'){const small=id===WU,sx=x+8,sy=y-(small?50:70)-hop,k=this.kitePos(),an=Math.atan2(k.y-sy,k.x-sx),hx=sx+Math.cos(an)*20+4,hy=sy+Math.sin(an)*14-2;limb(c,sx,sy+4,hx-5,hy+4,6,SLEEVE[id]);step(c,hx-5,hy-3,9,9,INK);step(c,hx-4,hy-2,7,7,'#ecb688');this.grip=[hx,hy];const r=pic(REEL);if(r&&this.ph!=='give')c.drawImage(r,px(x-4),px(y-(small?40:54)-hop),36,30);}
   if(id===ME&&(this.ph==='wait'||this.ph==='drop'&&this.t0<0.2)){const k=this.kitePos();ps.push(()=>{limb(c,x+4,y-73,k.x-7,k.y+27,6,SLEEVE.nar);limb(c,x+10,y-70,k.x+3,k.y+31,6,SLEEVE.nar);for(const [a,b] of [[-6,26],[4,30]]){step(c,k.x+a-4,k.y+b-5,9,9,INK);step(c,k.x+a-3,k.y+b-4,7,7,'#ecb688');}});}
   if(id===WU&&(this.ph==='wait'||this.ph==='drop')){const r=pic(REEL);if(r)c.drawImage(r,px(x-20),px(y-46),36,30);this.grip=[x-4,y-36];}}
  for(const f of ps)f();
  /* the evening lies on them, in their own shape */const k=ease((this.tod-0.4)/0.55);if(k>0){c.globalCompositeOperation='source-atop';c.globalAlpha=0.52*k;R(c,0,oy,640,230,'#1d2766');c.globalAlpha=1;c.globalCompositeOperation='source-over';}
  c0.drawImage(cv,0,oy,640,230);};
 g.gulls=function(c,t){if(!(this.part===2&&this.ph==='fly'))return;const k=clamp((this.A-190)/40,0,1)*clamp((372-this.A)/40,0,1);if(k<=0)return;const p=this.kitePos();for(let i=0;i<4;i++){const a=t*0.55+i*1.6,x=p.x-110+i*66+Math.sin(a)*34-(1-k)*320,y=p.y+34+Math.cos(a*1.3)*22-(i%2)*46,f=Math.sin(t*6+i*2),w=11;for(const s of [-1,1]){R(c,x+s*w*0.35-3,y-(f>0?2:0),6,2.4,'#fff');R(c,x+s*w*0.9-3.5,y-(f>0?5:-2),7,2.4,'#dfe8f0');R(c,x+s*w*1.35-2,y-(f>0?6:-4),4,2.2,'#4c5a68');}R(c,x-3,y-1.5,8,4,'#fff');R(c,x+5,y-1,3,2,'#f0a030');}};
 g.draw=function(c,t){const v=this.rt.vw,k=this.kitePos();
  this.sky(c,t);for(const q of this.clouds)this.cloud(c,q,t,false);this.near(c,t);this.land(c);
  /* the river of light snow */if(this.wind>0.1&&this.ph!=='end'){const lum=this.tod>0.5?'#ffe9c8':'#ffffff';for(const q of this.river){const wy=q.y+this.dy-this.cam,x=(this.ph==='fly'?this.riverX(wy):this.ph==='wait'||this.ph==='drop'?AT.nar[0]+60+q.s*60+(this.h-q.y)*0.5:432+q.s*60)+q.s*46;c.globalAlpha=0.62*this.wind*clamp(q.t*3,0,1)*(1-Math.abs(q.s)*0.45);const x2=this.ph==='fly'?this.riverX(wy+q.l)+q.s*46:x-q.l*0.3;c.strokeStyle=lum;c.lineWidth=2;c.beginPath();c.moveTo(x,q.y);c.lineTo(x2,q.y+q.l);c.stroke();}c.lineWidth=1;c.globalAlpha=1;}
  this.people(c,t);
  this.gulls(c,t);
  const gr=this.grip||[AT[this.who][0]+30,this.Y(AT[this.who][1]-70)];if(this.ph==='give'&&this.reel){const q=this.reel;this.string(c,q.x,q.y-6,k,t);}else this.string(c,gr[0],gr[1],k,t);
  this.kiteDraw(c,k.x,k.y,k.z,this.ph==='drop'?Math.sin(this.t0*7)*0.7:this.tilt+Math.sin(t*1.3)*0.05,this.wind);
  for(const q of this.puffs){c.globalAlpha=clamp((1-q.t/q.l)*1.4,0,1);R(c,q.x-1.2,q.y-1.2,2.6,2.6,'#fff2c0');}c.globalAlpha=1;
  for(const q of this.clouds)this.cloud(c,q,t,true);
  /* inside the clouds: white all round, and only the string to feel */const fg=this.ph==='fly'&&this.part===2?clamp(1-Math.abs(this.ky()+142)/62,0,1):0;if(fg>0){const n=ease(fg*1.5),y0=k.y;for(let i=0;i<9;i++){const im=pic(CLOUD);if(!im)break;const a=[[0,186],[300,162]][i%2],x=((i*137+t*(12+i%3*7))%(v.W+420))-v.l-330,y=y0-128+(i*53)%150+Math.sin(t*0.5+i)*5;c.globalAlpha=n*0.9;const q=[0,0,a[1],1];c.drawImage(im,a[0],0,a[1],60,px(x),px(y),a[1]*2,120);const kk=clamp((this.tod-0.22)/0.4,0,1);if(kk>0)this.tint(c,im,[a[0],a[1],60],x,y,a[1]*2,120,kk*n);}c.globalAlpha=n*0.5;R(c,-v.l,0,v.W+1,v.H,this.tod>0.4?'#f2c0bc':'#eef4fb');c.globalAlpha=1;
   /* where it is, she feels: rings on the string at her finger */const h=this.hand,X=h?h.x:this.kx,Y=h?h.y:this.h-90;for(let i=0;i<3;i++){const r=((t*0.8+i/3)%1);c.globalAlpha=n*(1-r)*0.8;c.lineWidth=2;c.strokeStyle='#8e1c22';c.beginPath();c.arc(X,Y,8+r*30,0,7);c.stroke();}c.lineWidth=1;c.globalAlpha=1;}
  c.globalAlpha=0.8;for(const f of this.flakes)R(c,f[0],f[1],2,2,'#fff');c.globalAlpha=1;
  if(this.ph==='give'&&this.reel)this.reelDraw(c,t);
  if(this.snap&&!this.shot){const cv=document.createElement('canvas'),s=v.S,y0=Math.max(0,k.y-40),h=Math.min(this.h,this.Y(356))-y0,w=Math.min(v.W,h*2),x=clamp(300-w/2,-v.l,640+v.r-w);cv.width=w*s;cv.height=h*s;try{cv.getContext('2d').drawImage(c.canvas,(v.l+x)*s,y0*s,w*s,h*s,0,0,cv.width,cv.height);}catch(e){}this.shot=cv;}
  this.guide(c,t);this.words(c,t);if(this.fin.busy())S.hand(c,this.fin.x,this.fin.y,this.fin.down);};
 g.reelDraw=function(c,t){const q=this.reel,b=AT[q.to],calm=this.wind<0.5,r=pic(REEL),X=b[0]+14,Y=this.Y(b[1]-62);if(q.ready<=0)return;c.globalAlpha=q.ready;if(!q.go){c.lineWidth=5;c.strokeStyle='rgba(46,26,16,0.5)';c.beginPath();c.arc(X,Y,24,0,7);c.stroke();c.lineWidth=2.6;c.strokeStyle=calm?GOLD:'#c9d2dc';c.setLineDash([8,6]);c.lineDashOffset=-t*18;c.beginPath();c.arc(X,Y,24,0,7);c.stroke();c.setLineDash([]);c.lineWidth=1;if(calm)S.ring(c,q.x,q.y,26,t);}
  if(r)c.drawImage(r,px(q.x-24),px(q.y-20),48,40);c.globalAlpha=1;};
 /* a hand that shows it: hold it up; soft pulls when the wind is out; follow the river when it is in */
 g.guide=function(c,t){if(this.rt.isAuto()||this.fin.busy())return;const show=this.ghost>0||this.idle>5;
  if(this.ph==='wait'&&!this.hand){const k=this.kitePos(),u=(t*0.7)%1;if(this.wind>0.5||this.ghost>0)S.hand(c,k.x+4,k.y+34-ease(u*1.4)*34,u<0.75);return;}
  if(this.ph==='give'&&this.reel&&this.reel.ready>=1&&!this.hand&&!this.reel.go&&this.wind<0.5&&this.t0>1){const q=this.reel,b=AT[q.to],u=ease(((t*0.55)%1)*1.3);S.hand(c,mix(q.x,b[0]+14,u),mix(q.y,this.Y(b[1]-62),u)+6,true);return;}
  if(this.ph==='fly'&&(this.part===1&&this.pulls<3&&!this.hand||show)){const y=this.h-84;if(this.wind<0.45){const u=(t*0.8)%1;S.hand(c,this.kx,y+ease(u*1.5)*44,u<0.7);}else S.hand(c,mix(this.kx,this.riverX(this.ky()),0.5+0.5*Math.sin(t*2)),y,true);}};
 /* lines of about the same length: never one word alone on the last one */const wrap=(c,s,max)=>{const f=w=>{const o=[];let l='';for(const z of s.split(' ')){const q=l?l+' '+z:z;if(l&&textW(c,q,14)>w){o.push(l);l=z;}else l=q;}o.push(l);return o;};let b=f(max);for(let w=max-10;w>70;w-=10){const o=f(w);if(o.length>b.length||o.some(q=>textW(c,q,14)>w))break;b=o;}return b;};
 g.words=function(c,t){const q=this.talk;if(!q)return;const v=this.rt.vw,a=AT[q.who],x=q.who===WU?this.wu.x:a[0],y=this.Y(a[1])-(q.who===WU?104:134),wide=y>this.h-60,ls=wrap(c,q.s,wide?300:230);const w=Math.max(...ls.map(s=>textW(c,s,14))),h=ls.length*17+9;
  if(wide){/* they are far below us: only the voice, with a face */const im=pic(FACE[q.who]),X=8,Y=this.top-40+(v.top?0:0),HH=Math.max(44,h);panel(c,X,Y,w+62,HH,'#fffdf4');if(im){c.save();c.beginPath();c.rect(X+4,Y+4,40,HH-10);c.clip();c.imageSmoothingEnabled=true;const k=40/im.naturalWidth;c.drawImage(im,X+4,Y+4,40,im.naturalHeight*k);c.imageSmoothingEnabled=false;c.restore();}ls.forEach((s,i)=>text(c,s,X+52,Y+HH/2-1.5+(i-(ls.length-1)/2)*17,14,INK));return;}
  const W0=w+18,bx=px(clamp(x-W0/2,q.who===WU&&(this.ph==='wait'||this.ph==='drop')?288:6,634-W0)),by=Math.max(this.top-4,px(y-h-7)),tx=clamp(x,bx+10,bx+W0-10);panel(c,bx,by,W0,h,'#fffdf4');for(let i=0;i<6;i++){R(c,tx-6+i,by+h-1.5+i,12-2*i,1.2,INK);if(i<5)R(c,tx-4.6+i,by+h-2+i,9.2-2*i,1.2,'#fffdf4');}ls.forEach((s,i)=>text(c,s,bx+W0/2,by+13+i*17,14,INK,'center'));};
 /* no score in the bar, only the three buttons */
 g.hud=function(c,rt,runner){const v=rt.vw;c.save();c.beginPath();c.rect(492,0,200+v.r,60+v.top);c.clip();runner(c,rt);c.restore();};
 g.result=function(c){const rt=this.rt,b=rt.resultButtons(),k=L.keysHints(),t=rt.t,on=Math.sin(t*4)>0.6&&rt.stateT>=0.8,a=ease(rt.stateT/0.6);
  wood(c,37,3,246,176);panel(c,42,24,236,150,'#fff4dc',{flat:1});text(c,'It still flies.',160,14.5,16,'#ffe08a','center','J');
  c.save();c.translate(160,mix(44,83,a));c.rotate(mix(0.25,0.02,a));c.globalAlpha=0.3;R(c,-95,-49,196,106,'#3a1a08');c.globalAlpha=1;R(c,-98,-53,196,106,INK);R(c,-97,-52,194,104,'#fdfaf2');if(this.shot){c.imageSmoothingEnabled=true;const q=this.shot,sh=Math.min(q.height,q.width/2);c.drawImage(q,0,0,q.width,sh,-92,-47,184,92);c.imageSmoothingEnabled=false;}c.restore();
  const r=rt.res||{};if(r.coins){P.coin(c,143,142);text(c,'+'+r.coins,158,148,15,'#8a5a32','left','J');}
  const btn=(q,s,main,sel)=>{panel(c,q.x,q.y,q.w,q.h,main?(on?'#3aa587':P.TEAL):P.CREAM,main?{lip:'#8fdcc0',foot:'#1c5c49'}:{});text(c,s,q.x+q.w/2-(main&&k?8:0),q.y+q.h/2-0.8,main?14:11,main?'#fff':INK,'center',main?'J':0);if(main&&k){step(c,q.x+q.w-20,q.y+4,12,q.h-9,INK);step(c,q.x+q.w-19,q.y+5,10,q.h-11,P.CREAM);text(c,'E',q.x+q.w-14,q.y+q.h/2-0.8,11,INK,'center','J');}if(sel){c.strokeStyle=GOLD;c.lineWidth=2;c.strokeRect(q.x-2,q.y-2,q.w+4,q.h+4);c.lineWidth=1;}};
  btn(b.again,'Again',false,k&&rt.resultSel===0);btn(b.go,'Go on',true,k&&rt.resultSel===1);};
 g.allLines=function(){const o=[];for(const k in SAY)SAY[k].forEach(l=>o.push([l[0],l[1]]));return o;};
 return g;});
})();
