/* EnglishTown fun break: Skipping Stones (August, the end of the jetty in Stillwater, with Paul). Plan: plans/08-august/mini-games.md.
   Five flat stones. She pulls back and lets go (a quick flick forward gives it a little more), and the stone flies low over the glass
   lake with the town going by behind it. Each time it touches the water she taps, at the right moment, and it skips on:
     - the ring on the water closes on the place where it will land, and the stone's own reflection comes up to meet it;
     - right on time keeps nearly all its speed; a little off costs some; no tap at all and it drops low, then sinks;
     - the skips get shorter, so the last ones come faster and faster;
     - holding the finger down makes one high, long skip: that is how it gets over a family of ducks;
     - a lily pad throws it on by itself, and the frog on it jumps in.
   Paul counts out loud and jokes. One stone a round is a white one, thin as a coin: it hardly slows down, and it sings. The other
   side of the lake is the dream throw. Her best throw is the score (a small flag floats where it sank).
   Doing nothing: after a while Paul throws the stone himself, so the round always ends. No English test and no hearts (fun.js).
   Pictures: sw-skipstone-lake, -shore, -jetty, -end, -kit (tools/draft/stillwater/skipstone.py). Units: art pixels, like parts.js.
   Parts of this file: numbers, a round, a throw, the flight, self-play, drawing, the bar and the card at the end.
   Needs minigames.js, parts.js, stage.js, timekit.js and fun.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage||!MiniGames.time||!MiniGames.fun)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,TM=MiniGames.time,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,wood,INK,GOLD}=P;
const A='assets/world/sw-skipstone-',CH='assets/characters/char-',PAUL='paul';
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,ease=k=>k*k*(3-2*k),rnd=(a,b)=>a+Math.random()*(b-a),px=Math.round;
/* ---------- numbers ---------- */
const G=640,HERX=236,PAULX=150,TIP=285,HAND=86,FAR=2900,RECORD=11,STONES=5;
const KIND=['grey','red','green','dark','white'];
/* a level: how near a tap must be (just right, early, late, in seconds), how many ducks, what a good round is */
const LV=[null,{ok:0.062,early:0.19,late:0.14,ducks:2,family:0,need:7},{ok:0.055,early:0.16,late:0.12,ducks:3,family:1,need:9},{ok:0.048,early:0.14,late:0.1,ducks:3,family:2,need:11}];
/* the small pictures in the kit: x, y, w, h */
const KIT={duck:[116,0,38,28],duck2:[160,0,38,28],flap:[204,0,36,28],chick:[248,0,20,16],pad:[116,34,44,16],frog:[166,34,20,16],frogj:[190,34,24,16],flag:[218,34,24,28],tiny:[246,34,8,7],reeds:[0,84,118,96],reeds2:[122,84,118,96],lily:[246,84,92,40],boat:[246,130,99,45]};
const N=['','One!','Two!','Three!','Four!','Five!','Six!','Seven!','Eight!','Nine!','Ten!','Eleven!','Twelve!','Thirteen!','Fourteen!','Fifteen!','Sixteen!','Seventeen!','Eighteen!','Nineteen!','Twenty!','Twenty-one!','Twenty-two!','Twenty-three!','Twenty-four!','Twenty-five!','Twenty-six!','Twenty-seven!','Twenty-eight!','Twenty-nine!','Thirty!'];
const SAY={start:'Pull back, low and flat. Then let go!',tap:'Tap when it touches the water!',hold:'Ducks! Hold it for a big jump!',duck:'Sorry, duck!',white:"Ooh, this one's thin as a coin. It's a good one!",record:"Eleven! That's my record!",beat:"Twelve! Hey, that's better than me!",far:"It's on the other side! Nobody ever does that!",
 plop:['Plop! Say hello to the fish.','Plop! That one was very hungry.'],high:'Too high! Keep it low and flat.',ok:['Not bad! Another one!','Nice! My boat never goes that far.'],good:['Wow, look at it go!','Beautiful! You have a good arm.'],mine:'My turn, then. Watch!',mineEnd:'Ha! Easy. Now you.',last:'Last stone. Make it a good one!',end:"No more stones. And still no boat!",endGood:"You're the best on this lake. Don't tell my boat!"};
/* what a pull gives: how fast it goes forward and up (pw 0 to 1, a the angle) */
const GO=(pw,a)=>({vx:(165+180*pw)*(0.5+0.5*Math.cos(a)),vh:Math.sin(clamp(a,-0.1,1.1))*(150+190*pw)});
const TUNE=[523,587,659,784,880,1047,1175,1319,1568,1760,2093,2349,2637];
MiniGames.titles&&(MiniGames.titles.skipstone='Skipping Stones');
MiniGames.register('skipstone',function(){
 const g={view:{minH:288},voice:PAUL,controls:'tap',cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:'SKIPPING STONES',card:{host:'Paul',who:undefined,face:TM.who.paul.face,goal:'Skip the stones across the lake!'}};
 g.LV=LV;
 g.makeWords=function(list,ctx,opts){this.level=clamp((opts&&opts.level)|0||1,1,3);return [];};
 /* ---------- a round ---------- */
 g.init=function(rt){this.rt=rt;MiniGames.fun(rt,this,{better:'more',label:'Skips',unit:s=>String(s)});this.frame(rt);
  S.preload(['lake','shore','jetty','end','kit'].map(n=>A+n+'.png').concat([CH+'sw-her-walk.png'],S.hostPics('sw-paul'),S.hostPics('sw-boy'),S.hostPics('sw-girl'),[TM.who.paul.face]));
  this.fin=new S.Finger(this);this.lv=LV[this.level];this.onView(rt.vw);
  const ks=shuffle([0,1,2,3]).concat([shuffle([0,1,2,3])[0]]);ks[1+Math.floor(Math.random()*3)]=4;this.kinds=ks;
  this.n=-1;this.throws=[];this.best=0;this.bestX=0;this.talk=null;this.fx=[];this.rings=[];this.cam=0;this.learn=0;this.shown={};this.over=false;this.cheer=0;this.birds=[];this.next();};
 g.begin=function(){this.say(SAY.start,4);this.idle=0;};
 g.onView=function(v){const H=v.H;this.hz=px(230-(480-H)*0.48);this.lane=this.hz+px((H-this.hz)*0.6);this.H=H;};
 /* the runner's top bar shows hearts and its result card is small: a fun break on a full screen draws its own */
 g.frame=function(rt){const pr=Object.getPrototypeOf(rt),me=this;rt.drawView=function(){const o=P.hud;P.hud=(c,r)=>me.hud(c,r,o);try{pr.drawView.call(this);}finally{P.hud=o;}};rt.drawResult=c=>me.result(c);rt.plan=()=>({n:STONES,done:Math.min(STONES,me.throws.length),open:0});};
 g.say=function(s,t){this.talk={s,t:t||3};S.speak(this.rt,[[PAUL,s]]);};
 g.onHear=function(){this.say(this.talk?this.talk.s:this.ph==='aim'?SAY.start:SAY.tap,3);};
 g.onHint=function(){this.helpT=4;if(this.ph==='aim')this.say(SAY.start,3);};
 g.to=function(ph){this.ph=ph;this.t0=0;};
 /* the next stone: new ducks and lily pads on the water */
 g.next=function(){this.n++;const lv=this.lv,D=[],spots=[[560,820],[1010,1240],[1420,1700],[1880,2160]];this.kind=this.kinds[this.n];this.pull=null;this.idle=0;this.held=false;this.st=null;this.count=0;this.paulT=false;this.run=0;this.tapped=null;
  const fam=this.n>0?lv.family:0,use=shuffle(spots).slice(0,this.n===0?1:Math.min(spots.length,lv.ducks));
  use.forEach((s,i)=>D.push({x:rnd(s[0],s[1])+(this.n===0?250:0),v:rnd(8,16)*(Math.random()<0.5?-1:1),fam:i<fam,t:Math.random()*9,up:0,ox:0,oy:0}));this.ducks=D;
  this.pads=[rnd(890,940),rnd(1760,1820),rnd(2270,2380)].slice(this.level>2?1:0).map((x,i)=>({x,frog:i!==1,j:0,b:0}));
  this.reeds=[];let x=430;while(x<FAR*1.35){x+=rnd(170,420);this.reeds.push({x,k:Math.random()<0.55?'reeds':'reeds2',y:rnd(40,60)});}
  this.to('aim');if(this.kind===4)this.say(SAY.white,3.4);else if(this.n===STONES-1)this.say(SAY.last,2.6);};
 /* ---------- a throw: pull back, let go ---------- */
 g.onDown=function(x,y){this.idle=0;if(this.ph==='aim'){this.pull={x,y,X:x,Y:y,log:[]};Sound.tone(210,0.07,'triangle',0.05,260);return true;}
  if(this.ph==='fly'){this.tap();return true;}
  if(this.ph==='sunk'&&this.t0>0.9){this.t0=9;return false;}return false;};
 g.onMove=function(x,y){this.idle=0;const p=this.pull;if(this.ph!=='aim'||!p)return;p.X=x;p.Y=y;p.log.push([this.rt.t,x,y]);if(p.log.length>24)p.log.shift();};
 g.shot=function(X,Y){const p=this.pull,dx=p.x-X,dy=Y-p.y,d=Math.hypot(dx,dy),pw=clamp(d/92,0,1),a=dx<4&&dy<8?0:Math.atan2(dy,Math.max(1,dx));return {d:dx<0&&dy<10?0:d,pw,a:clamp(a,-0.12,1.15)};};
 g.onUp=function(x,y,cancel){this.held=false;const p=this.pull;if(this.ph!=='aim'||!p)return;
  /* a flick: the furthest pull of the last third of a second counts, not where the finger ended */
  let b=this.shot(p.X,p.Y),t=this.rt.t,far=b;for(const l of p.log)if(t-l[0]<0.34){const q=this.shot(l[1],l[2]);if(q.d>far.d)far=q;}const flick=far.d>b.d+24;if(flick)b=far;this.pull=null;
  if(cancel||b.d<20){this.idle=0;return;}this.throwIt(b.pw,b.a,flick);};
 /* how good the first throw is: strong and low. A steep one goes up and comes down like a brick. */
 g.throwIt=function(pw,a,flick){const low=1-clamp((a-0.42)/0.55,0,1),white=this.kind===4;pw=Math.min(1.06,pw+(flick?0.08:0));
  this.st={x:TIP-6,h:HAND+4,vx:GO(pw,a).vx*(white?1.05:1),vh:GO(pw,a).vh,T:(0.44+0.4*pw)*(0.42+0.58*low),n:0,spin:0,first:true,low};this.high=low<0.55;
  this.to('fly');this.tapped=null;this.throwT=0.5;this.cam0=this.cam;Sound.tone(280,0.2,'sine',0.06,980);Sound.tone(1200,0.12,'triangle',0.02,2400,0.05);if(flick)this.puff(TIP-10,HAND,8);
  if(this.n===0&&this.learn<2&&!this.paulT)this.say(SAY.tap,2.4);};
 g.onAct=function(){if(this.ph==='aim'){const p=0.72+0.28*Math.abs(Math.sin(this.rt.t*2.1));this.throwIt(p,0.2,false);}else if(this.ph==='fly'){this.tap();this.keyHold=0.2;}else if(this.ph==='sunk'&&this.t0>0.9)this.t0=9;};
 g.targets=function(){return this.ph==='aim'?[{id:'stone',x:HERX-40,y:this.lane-140,w:90,h:130}]:[];};
 g.pick=function(){this.onAct();};
 /* ---------- the flight ---------- */
 const GR=640;
 g.left=function(){const s=this.st;return s.skid!=null?-s.skid:(s.vh+Math.sqrt(s.vh*s.vh+2*GR*Math.max(0,s.h)))/GR;};
 g.tap=function(){const s=this.st;if(!s||this.ph!=='fly'||s.end)return;this.held=true;if(s.skid!=null){this.skip(s.skid<this.lv.ok?2:1);return;}
  const t=this.left();if(this.tapped)return;if(t<=this.lv.early)this.tapped={q:t<=this.lv.ok?2:1};else if(s.vh<0||t<0.4){this.tapped={q:0};s.wob=0.35;Sound.tone(190,0.09,'triangle',0.05,150);}};
 /* q: 2 just right, 1 a little off, 0 no good tap */
 g.skip=function(q){const s=this.st,x=s.x,white=this.kind===4;this.tapped=null;s.skid=null;s.h=0;s.first=false;
  if(q===0){s.T*=0.52;s.vx*=0.64;this.run=0;this.ring(x,0.7,0);this.splash(x,5);Sound.tone(300,0.12,'sine',0.08,140);if(s.T<0.2||s.n===0&&this.high){this.sink();return;}}
  else{if(q===2){s.T*=s.T<0.3?0.975:white?0.955:0.935;s.vx*=white?0.993:0.985;this.run++;}else{s.T*=white?0.925:0.89;s.vx*=white?0.975:0.955;this.run=0;}
   this.learn++;this.ring(x,q===2?1.25:0.95,q);this.splash(x,q===2?9:6);
   const f=TUNE[Math.min(TUNE.length-1,s.n)];Sound.tone(f,0.11,white?'sine':'triangle',q===2?0.085:0.06);if(q===2)Sound.tone(f*1.5,0.14,'sine',0.045,null,0.05);if(white)Sound.tone(f*2,0.4,'sine',0.04,null,0.03);Sound.tone(520,0.07,'sine',0.05,230);
   if(q===2)this.puff(x,4,this.run>4?8:4);if(s.T<(q===2?0.2:0.24)||s.vx<95){s.n++;this.score();this.sink();return;}}
  if(this.ducks.some(d=>!d.up&&d.x>s.x&&d.x-s.x<s.vx*s.T*1.05))this.holds=(this.holds|0)+1;s.n++;s.q=q;s.pop=0;s.vh=GR*s.T/2;s.air=0;this.score();};
 g.score=function(){const n=this.st.n;if(this.paulT){this.counting(n);return;}if(n===RECORD&&!this.shown.rec){this.shown.rec=true;this.say(SAY.record,2);this.cheer=2;}else if(n===RECORD+1&&!this.shown.beat){this.shown.beat=true;this.say(SAY.beat,2.2);this.cheer=2;}else this.counting(n);};
 /* he says each number, but never cuts one in half when they come too fast */
 g.counting=function(n){const t=this.rt.t;if(t-(this.cT||0)<0.42||(this.talk&&this.talk.t>0.3&&this.rt.talkT>0.3&&n<3))return;this.cT=t;if(N[n])S.speak(this.rt,[[PAUL,N[n]]]);};
 g.sink=function(){const s=this.st;s.end=true;s.h=0;s.dr=0;s.drx=s.vx*0.4;this.to('dribble');};
 g.quack=function(d){d.up=0.01;const s=this.st;s.vx*=0.55;s.T*=0.62;s.vh=Math.max(90,GR*s.T/2);s.h=Math.max(s.h,10);this.run=0;this.tapped=null;s.skid=null;this.splash(s.x,12);this.ring(d.x,1.1,0);[0,0.16].forEach((q,i)=>Sound.tone(430-i*50,0.11,'sawtooth',0.045,300,q));this.rt.shake&&this.rt.shake(0.12);if(!this.shown.duck||Math.random()<0.4){this.shown.duck=true;this.say(SAY.duck,1.6);}};
 g.ring=function(x,k,q){for(let i=0;i<3;i++)this.rings.push({x,t:-i*0.14,k:k*(1-i*0.2),q});if(this.rings.length>60)this.rings.splice(0,this.rings.length-60);};
 g.splash=function(x,n){for(let i=0;i<n&&this.fx.length<90;i++)this.fx.push({x:x+rnd(-5,5),y:0,vx:rnd(-46,60),vy:rnd(50,125),l:rnd(0.25,0.5),c:i%3?'#fff6dc':'#e8d4a0',g:380,z:i%2+1});};
 g.puff=function(x,h,n){for(let i=0;i<n&&this.fx.length<90;i++)this.fx.push({x:x+rnd(-8,8),y:h+rnd(-2,8),vx:rnd(-30,50),vy:rnd(14,66),l:rnd(0.3,0.65),c:pick(['#ffd86a','#fff6dc','#f6cf4e']),g:60,z:2,star:i%2===0});};
 g.fly=function(dt){const s=this.st,lv=this.lv;
  /* the first touches of the first stone go by slowly, so she sees when to tap */
  const t=this.left();if(this.learn<3&&!this.rt.isAuto()&&!this.paulT&&t<0.34&&t>-0.05&&!s.end)dt*=this.n===0?0.42:0.7;if(this.paulT)this.paulTap(t);
  s.pop=(s.pop||0)+dt;s.spin+=dt*(10+s.vx/24);if(s.wob>0)s.wob-=dt;s.x+=s.vx*dt;if(this.keyHold>0){this.keyHold-=dt;if(this.keyHold<=0)this.held=false;}
  if(s.skid!=null){s.skid+=dt;s.vx*=1-dt*0.9;if(Math.random()<dt*40)this.fx.push({x:s.x-8,y:0,vx:rnd(-40,0),vy:rnd(20,60),l:0.25,c:'#fff6dc',g:300,z:1});if(s.skid>=lv.late)this.skip(0);}
  else{s.air=(s.air||0)+dt;const up=this.held&&!s.first&&s.air<0.26&&s.vh>0;s.vh-=GR*(up?-0.1:1)*dt;s.h+=s.vh*dt;if(up)s.vx*=1-dt*0.12;
   if(s.h<=0){s.h=0;s.vh=0;const pad=this.pads.find(p=>Math.abs(p.x-s.x)<25&&!p.b);
    if(pad){pad.b=0.01;pad.j=0.01;s.T=Math.min(0.84,s.T*1.14+0.06);s.vx=Math.min(360,s.vx*1.06);s.n++;s.q=2;s.pop=0;s.first=false;s.vh=GR*s.T/2;s.air=1;this.tapped=null;Sound.boing();this.puff(s.x,10,8);this.ring(s.x,1,2);this.score();}
    else if(this.tapped)this.skip(this.tapped.q);else s.skid=0;}}
  for(const d of this.ducks){if(d.up)continue;const w=d.fam?46:19,cx=d.x+(d.fam?-14:0);if(Math.abs(cx-s.x)<w&&s.h<(d.fam?26:22)&&!s.end)this.quack(d);else if(!this.shown.hold&&!this.paulT&&d.x-s.x<430&&d.x>s.x&&s.n>0&&!this.rt.isAuto()){this.shown.hold=true;this.say(SAY.hold,2.6);}}
  if(s.x>=FAR+34&&!s.end){s.end=true;this.arrive();}};
 /* the dream: it lands on the other side */
 g.arrive=function(){const s=this.st;s.n++;s.far=true;this.to('far');this.cheer=4;s.vx=0;s.hop=0;this.say(SAY.far,3.6);Sound.right(8);[0,0.12,0.24,0.36,0.5].forEach((q,i)=>Sound.tone([784,988,1175,1568,2093][i],0.2,'triangle',0.06,null,q));this.puff(s.x,40,26);for(let i=0;i<7;i++)this.birds.push({x:s.x+rnd(-160,120),y:rnd(6,30),t:-i*0.12,v:rnd(50,90)});};
 g.finishThrow=function(){const s=this.st,n=s.n;if(!this.paulT){this.throws.push(n);this.newBest=n>this.best;if(n>this.best){this.best=n;this.bestX=Math.min(s.x,FAR-30);}}else this.throws.push(-1);/* his own stone: it doesn't count */this.last=n;
  if(this.paulT){this.say(SAY.mineEnd,2.4);return;}if(s.far)return;
  if(n<=2)this.say(this.high?SAY.high:pick(SAY.plop),2.8);else if(n>=RECORD){}else this.say(pick(n>=7?SAY.good:SAY.ok),2.6);};
 g.paulTap=function(t){if(!this.tapped&&this.st.skid==null&&t<0.05){const q=this.st.n<5?2:0;this.tapped={q};}};
 g.update=function(dt){const rt=this.rt,ph=this.ph;this.t0+=dt;this.idle+=dt;if(this.talk){this.talk.t-=dt*(rt.talkT>0?0.4:1);if(this.talk.t<=0)this.talk=null;}if(this.helpT>0)this.helpT-=dt;if(this.throwT>0)this.throwT-=dt;if(this.cheer>0)this.cheer-=dt;
  for(const r of this.rings)r.t+=dt;this.rings=this.rings.filter(r=>r.t<2.2);for(const f of this.fx){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy-=f.g*dt;f.l-=dt;}this.fx=this.fx.filter(f=>f.l>0&&f.y>-2);
  for(const d of this.ducks){d.t+=dt;d.x+=d.v*dt;if(d.up){d.up+=dt;d.ox+=dt*70;d.oy+=dt*(60+d.up*70);}}for(const p of this.pads){if(p.b)p.b+=dt;if(p.j)p.j+=dt;}for(const b of this.birds)b.t+=dt;this.birds=this.birds.filter(b=>b.t<4);
  let to=this.cam;
  if(ph==='aim'){to=0;if(this.idle>11&&!rt.isAuto()&&!this.pull){this.paulT=true;this.say(SAY.mine,2);this.idle=0;this.to('paul');}}
  else if(ph==='paul'){if(this.t0>1.3)this.throwIt(0.8,0.2,false);}
  else if(ph==='fly'){this.fly(dt);}
  else if(ph==='dribble'){const s=this.st;s.x+=s.drx*dt;s.drx*=1-dt*2.4;s.spin+=dt*8;const k=Math.floor(this.t0/0.11);if(k>s.dr&&k<=3){s.dr=k;this.ring(s.x,0.34,0);Sound.tone(360-k*40,0.05,'sine',0.045,240);}s.h=k<3?Math.abs(Math.sin(this.t0/0.11*Math.PI))*3:0;if(this.t0>0.42){s.gone=true;this.ring(s.x,1,1);Sound.tone(260,0.24,'sine',0.09,90);this.splash(s.x,7);this.to('sunk');this.finishThrow();}}
  else if(ph==='far'){const s=this.st;s.hop+=dt;s.x+=Math.max(0,60-s.hop*70)*dt;s.h=44+Math.abs(Math.sin(Math.min(3,s.hop*3.2)*Math.PI))*Math.max(0,22-s.hop*22);s.spin+=dt*Math.max(0,12-s.hop*12);if(this.t0>1&&!s.told){s.told=true;this.finishThrow();}if(this.t0>4.6)this.after();}
  else if(ph==='sunk'){if(this.t0>1.7&&(this.t0>8||!(rt.talkT>0.2)||this.t0>3.2))this.after();}
  else if(ph==='back'){const k=ease(clamp(this.t0/this.backT,0,1));this.cam=mix(this.cam1,0,k);if(k>=1){if(this.n>=STONES-1)this.finish();else this.next();}return;}
  if(ph==='fly'||ph==='dribble'||ph==='sunk'||ph==='far'){const s=this.st,k=clamp((s.x-TIP)/170,0,1);to=clamp(s.x-mix(300,ph==='far'?380:226,ease(k)),0,FAR-330);this.cam=ph==='fly'?mix(this.cam,to,Math.min(1,dt*(6+10*k))):mix(this.cam,to,Math.min(1,dt*5));}
  else if(ph==='aim'||ph==='paul')this.cam=mix(this.cam,to,Math.min(1,dt*6));
  this.auto(dt);this.fin.step(dt);};
 g.after=function(){this.cam1=this.cam;this.backT=clamp(0.5+this.cam/2600,0.5,1.5);this.to('back');};
 g.finish=function(){if(this.over)return;this.over=true;this.to('end');const b=this.best,w=b>=this.lv.need;this.say(w?SAY.endGood:SAY.end,3.4);this.rt.funEnd({won:w,score:b,text:b>=20?'Across the lake!':b>RECORD?'A new lake record!':w?'Great throwing!':'Nice try!'});};
 /* ---------- it plays itself, with the same finger ---------- */
 g.auto=function(){const rt=this.rt,f=this.fin,e=rt.err||0;if(!rt.isAuto()){if(f.busy())f.stop();return;}
  if(this.ph==='aim'&&this.t0>0.7&&!f.busy()&&!this.pull){const y=this.lane-60;f.go([[HERX,y,0.05],[HERX-64,y+8],[HERX-(e>0.5?rnd(30,95):96),y+(e>0.5?rnd(0,70):20),0.35]],null,330);}
  else if(this.ph==='fly'&&this.st&&!this.st.end){const s=this.st,t=this.left();if(this.aim==null||this.aimN!==s.n){this.aimN=s.n;this.aim=Math.random()<e*0.6?-9:rnd(0,0.05)+Math.random()*0.1*e;const d=this.ducks.find(d=>!d.up&&d.x>s.x&&d.x-s.x<s.vx*(t+s.T));this.jump=!!d;}
   if(!f.busy()&&!this.tapped&&this.aim>=0&&t<=this.aim+0.01&&(s.vh<0||s.skid!=null)){f.x=clamp(s.x-this.cam+70,200,420);f.y=this.lane+30;f.go([[f.x,f.y,this.jump?0.26:0.06]]);}}
  else if(this.ph==='sunk'&&f.busy())f.stop();};

 /* ---------- the picture ---------- */
 const kit=(c,n,x,y,flip)=>{const im=pic(A+'kit.png'),k=KIT[n];if(!im)return;x=px(x);y=px(y);if(flip){c.save();c.translate(x+k[2],y);c.scale(-1,1);c.drawImage(im,k[0],k[1],k[2],k[3],0,0,k[2],k[3]);c.restore();}else c.drawImage(im,k[0],k[1],k[2],k[3],x,y,k[2],k[3]);};
 const stone=(c,kind,x,y,f)=>{const im=pic(A+'kit.png');if(im)c.drawImage(im,(((f|0)%4)+4)%4*28,kind*16,26,14,px(x)-13,px(y)-7,26,14);};
 /* the town's people in the light of seven o'clock, bent a little (lean: whole pixels at the head) */
 const tint={},lit=src=>{const im=pic(src);if(!im)return null;let q=tint[src];if(q)return q;q=tint[src]=document.createElement('canvas');q.width=im.naturalWidth;q.height=im.naturalHeight;const d=q.getContext('2d');d.drawImage(im,0,0);d.globalCompositeOperation='multiply';d.fillStyle='#ffe2b4';d.fillRect(0,0,q.width,q.height);d.globalCompositeOperation='destination-in';d.drawImage(im,0,0);return q;};
 const person=(c,who,x,y,row,fr,lean,talk)=>{const im=lit(CH+who+(talk?'-talk.png':'-walk.png'));if(!im)return;x=px(x);y=px(y);if(!lean){c.drawImage(im,fr*48,talk?0:row*64,48,64,x-48,y-126,96,128);return;}for(let r=0;r<64;r+=2)c.drawImage(im,fr*48,row*64+r,48,2,x-48+px(lean*Math.pow((64-r)/64,1.3)),y-126+r*2,96,4);};
 const oval=(c,x,y,rx,ry,col,a,w)=>{if(rx<1)return;c.fillStyle=col;c.globalAlpha=a;const n=Math.ceil(rx),pw=w||1;let ly=null;for(let i=-n;i<=n;i++){const d=Math.sqrt(Math.max(0,1-(i/rx)*(i/rx)))*ry,Y=px(d),h=ly==null?1:Math.max(1,Math.abs(Y-ly));c.fillRect(x+i,y+Math.min(Y,ly==null?Y:ly),1,Math.max(pw,h));c.fillRect(x+i,y-Math.max(Y,ly==null?Y:ly),1,Math.max(1,h));ly=Y;}c.globalAlpha=1;};
 g.draw=function(c,t){const v=this.rt.vw,cam=px(this.cam),l=Math.ceil(v.l),hz=this.hz,lane=this.lane,W0=-l-2,W1=640+Math.ceil(v.r)+2;
  /* the still picture behind; wider screens see its edge mirrored */
  const bg=pic(A+'lake.png');R(c,W0,0,W1-W0,Math.ceil(v.H)+2,'#dcb684');if(bg){const y=hz-230;c.drawImage(bg,0,y);if(l||v.r){c.save();c.scale(-1,1);c.drawImage(bg,0,y);c.restore();c.save();c.translate(1280,0);c.scale(-1,1);c.drawImage(bg,0,y);c.restore();}}
  for(const b of this.birds)if(b.t>0){const x=b.x-cam+b.t*b.v,y=lane-b.y-b.t*46,f=Math.floor(b.t*9)%2;R(c,px(x)-5,px(y)-(f?3:0),5,2,INK);R(c,px(x)+1,px(y)-(f?3:0),5,2,INK);R(c,px(x)-1,px(y),3,2,'#fff6dc');}
  const sh=pic(A+'shore.png'),sx=-60-px(cam*0.235);if(sh){c.drawImage(sh,sx,hz-138);if(sx>W0)c.drawImage(sh,1500-(sx-W0)-2,0,sx-W0+2,212,W0,hz-138,sx-W0+2,212);}
  this.water(c,t,W0,W1);
  const jx=-140-cam;/* the jetty's end stands at TIP */
  if(jx+430>W0){this.jetty(c,t,jx,W0);}
  if(FAR-cam<W1+60)this.far(c,t,FAR-24-cam);
  if(this.bestX&&!(this.st&&this.st.far&&this.ph==='far')){const x=this.bestX-cam;if(x>W0-30&&x<W1+30){const b=px(Math.sin(t*1.7));oval(c,px(x)+5,lane-10,15,4,'#fff0c0',0.6);kit(c,'flag',x-6,lane-36+b);}}
  for(const p of this.pads){const x=p.x-cam;if(x<W0-60||x>W1+60)continue;const d=p.b?px(Math.sin(Math.min(1,p.b*4)*Math.PI)*5):0;oval(c,px(x),lane+3+d,26,7,'#fff0c0',0.4);kit(c,'pad',x-22,lane-8+d);if(p.frog&&!p.j)kit(c,Math.sin(t*0.9+p.x)>0.96?'frogj':'frog',x-6,lane-19+d);else if(p.frog&&p.j<0.7){const q=p.j/0.7;kit(c,'frogj',x-6-q*52,lane-19-Math.sin(q*Math.PI)*34);if(q>0.93&&!p.s){p.s=1;this.ring(p.x-56,0.6,0);this.splash(p.x-56,5);}}}
  this.drawRings(c,cam,W0,W1);
  for(const d of this.ducks)this.duck(c,d,cam,t,W0,W1);
  this.drawStone(c,t,cam);
  for(const f of this.fx){const x=px(f.x-cam),y=px(lane-f.y);c.globalAlpha=Math.min(1,f.l*4);if(f.star){R(c,x-1,y-3,2,6,f.c);R(c,x-3,y-1,6,2,f.c);}else R(c,x,y,f.z,f.z,f.c);c.globalAlpha=1;}
  /* reeds near her, going by faster */
  for(const r of this.reeds){const x=r.x*1.0-cam*1.35;if(x<W0-130||x>W1)continue;kit(c,r.k,x,this.H-r.y,r.x%2>1);}
  if(this.ph==='aim'||this.ph==='paul')this.aimed(c,t);
  this.counter(c,t,cam);this.words(c,t);this.fin.draw(c);};
 /* flat bars of light on the glass: nearer ones go by faster */
 g.water=function(c,t,W0,W1){const hz=this.hz,H=this.H,n=54;for(let i=0;i<n;i++){const k=Math.pow((i+0.5)/n,1.5),y=hz+5+px(k*(H-hz-6)),z=y-hz,f=mix(0.26,1.25,clamp(z/(this.lane-hz)*0.72,0,1.2)),span=W1-W0+160,s=((Math.sin(i*127.1+3)*43758.5453)%1+1)%1*span,w=8+(i*53)%26+k*22,x=W0-80+(((s-this.cam*f)%span)+span)%span;c.globalAlpha=0.5;R(c,px(x),y,px(w),k>0.5?2:1,i%2?'#fff0c0':(k>0.4?'#4e5a50':'#b9976a'));c.globalAlpha=1;}};
 g.jetty=function(c,t,jx,W0){const im=pic(A+'jetty.png'),y=this.lane-34-116+3,rt=this.rt;if(im){if(jx>W0)for(let x=jx-98*2;x>W0-196;x-=196)c.drawImage(im,98,0,196,230,x,y,196,230);if(jx>W0)c.drawImage(im,98,0,196,230,jx-196,y,196,230);c.drawImage(im,jx,y);}
  const dy=this.lane-34-0,cam=px(this.cam),talk=this.talk&&rt.talkT>0,ph=this.ph,deck=y+116+1;
  /* the stones still to throw, on the boards beside Paul */
  for(let i=this.n+1;i<STONES;i++)stone(c,this.kinds[i],PAULX-52+[0,-26,-13,-38][i-this.n-1]-cam,deck-6-(i-this.n>2?9:0),1);
  /* Paul */
  const look=ph==='fly'||ph==='dribble',hop=this.cheer>0?Math.abs(Math.sin(t*9))*9:0,mine=this.paulT&&(ph==='paul'||this.throwT>0),px0=mine?PAULX+26:PAULX;S.blob(c,px0-cam+5,deck-1,26,0.3);
  if(mine)person(c,'sw-paul',px0-cam,deck,2,ph==='paul'?1:3,ph==='paul'?-10:9);else if(look||this.cam>60)person(c,'sw-paul',px0-cam,deck-px(hop),2,0,0);else person(c,'sw-paul',px0-cam,deck-px(hop),0,talk?2+Math.floor(t*7)%2:0,0,!!talk);
  /* Chloe: she leans back as she pulls, and into the throw */
  const p=this.pull&&this.shot(this.pull.X,this.pull.Y),pw=p?p.pw:0,th=this.throwT>0&&!this.paulT?this.throwT/0.5:0,x=HERX-cam;S.blob(c,x+5,deck-1,24,0.3);
  const lean=p?-pw*13:th>0?Math.sin(Math.min(1,(1-th)*2.2)*Math.PI*0.5)*13*Math.min(1,th*2.5):0,fr=p&&pw>0.12?1:th>0?3:0;person(c,'sw-her',x,deck,2,fr,px(lean));
  if(this.ph==='aim'){const hx=fr?x-16+lean*0.4:x-1,hy=fr?deck-48:deck-46;stone(c,this.kind,hx,hy,0);if(this.kind===4){const s=Math.floor(t*5)%4;R(c,px(hx)-12+s*7,px(hy)-9,2,6,'#fff');R(c,px(hx)-14+s*7,px(hy)-7,6,2,'#fff');}}
  if(th>0.35){const k=1-th;c.globalAlpha=0.8*(1-k*1.4);for(let i=0;i<16;i++){const a=2.7-(i/16)*2.5*Math.min(1,k*3);R(c,px(x+4+Math.cos(a)*34),px(deck-58+Math.sin(a)*20),3,3,i%2?'#fff6dc':'#ffe39a');}c.globalAlpha=1;}};
 g.far=function(c,t,x){const im=pic(A+'end.png'),y=this.lane-34-116+3;if(im)c.drawImage(im,x,y-130);
  const up=this.st&&this.st.far,hop=i=>up?Math.abs(Math.sin(t*8+i))*14:0,d=y+118;[['sw-girl',92,0],['sw-boy',212,1.4]].forEach(([w,ox,i])=>{S.blob(c,x+ox+5,d-1,18,0.28);const q=lit(CH+w+'-walk.png');person(c,w,x+ox,d-px(hop(i)),up?0:1,up?0:0,0);});
  if(up)for(let i=0;i<3;i++)oval(c,px(x+155),d-64,10+i*9+px(Math.sin(t*5)*2),10+i*9,'#ffe39a',0.4-i*0.1,2);};
 g.duck=function(c,d,cam,t,W0,W1){const x=d.x-cam+d.ox,lane=this.lane;if(x<W0-90||x>W1+90)return;const f=d.v<0,b=px(Math.sin(d.t*2.4));
  if(d.up){if(d.oy>260)return;kit(c,Math.floor(d.up*14)%2?'flap':'duck2',x-18,lane-24-d.oy,false);if(d.up<1){const s='Quack!',w=textW(c,s,18,'J')+14;panel(c,x-w/2,lane-62-d.oy,w,24,'#fffdf4');text(c,s,x,lane-51-d.oy,18,INK,'center','J');}}
  else{oval(c,px(x),lane+2,24,5,'#fff0c0',0.55);kit(c,Math.floor(d.t*3)%2?'duck':'duck2',x-19,lane-22+b,f);c.globalAlpha=0.6;R(c,px(x)-(f?-22:36),lane+4,14,1,'#fff6dc');c.globalAlpha=1;}
  if(d.fam&&!d.up)for(let i=0;i<2;i++){const X=x+(f?1:-1)*(34+i*22);oval(c,px(X),lane+3,12,3,'#fff0c0',0.5);kit(c,'chick',X-10,lane-11+px(Math.sin(d.t*3+i*2)),f);}};
 /* rings: wide flat ovals that open and catch the low sun on the left */
 g.drawRings=function(c,cam,W0,W1){const sunX=128;for(const r of this.rings){if(r.t<=0)continue;const k=r.t/2.2,rx=9+(1-Math.pow(1-k,2.6))*92*r.k,x=px(r.x-cam);if(x+rx<W0||x-rx>W1)continue;const near=clamp(1-Math.abs(x-sunX)/190,0,1),a=Math.min(1,(1-k)*1.5)*(0.75+0.25*near);
   oval(c,x,this.lane+1,rx,rx*0.24,'#4e5a50',a*0.5);oval(c,x,this.lane,rx,rx*0.24,r.q===2||near>0.5?'#ffd86a':'#fff6dc',a,k<0.6?2:1);if(near>0.3){c.globalAlpha=a*near;R(c,px(x-rx*0.5),this.lane-px(rx*0.2),px(rx*0.34),2,'#fffbe6');R(c,px(x+rx*0.1),this.lane+px(rx*0.22),px(rx*0.4),2,'#fffbe6');c.globalAlpha=1;}}};
 g.drawStone=function(c,t,cam){const s=this.st;if(!s||s.gone||!/fly|dribble|far/.test(this.ph))return;const x=s.x-cam,y=this.lane-s.h,lane=this.lane,run=this.run>3||this.kind===4;
  if(!s.far){/* its own picture in the glass comes up to meet it */c.globalAlpha=0.45;const w=26;c.save();c.beginPath();c.rect(x-20,lane+1,40,this.H);c.clip();const ry=lane+s.h*0.42+3;R(c,px(x-w/2)+3,px(ry)-2,w-6,2,'#4a4a48');R(c,px(x-w/2)+1,px(ry),w-2,3,'#4a4a48');R(c,px(x-w/2)+5,px(ry)+4,w-10,1,'#4a4a48');c.restore();c.globalAlpha=1;}
  if(this.ph==='fly'){/* where it will land: the ring closes on the place */
   const l=this.left();if(l>0&&s.skid==null&&!this.paulT){const X=x+s.vx*l,k=clamp(l/0.6,0,1),ok=l<=this.lv.ok*1.5,r=15+k*46,first=this.learn<3;oval(c,px(X),lane,15,4.5,'#fffbe6',0.9,2);oval(c,px(X),lane,r,r*0.28,ok?'#ffffff':GOLD,first?1:0.8,first?3:2);
    const duck=(this.holds|0)<4&&this.ducks.some(d=>!d.up&&d.x>s.x+s.vx*l&&d.x-s.x-s.vx*l<s.vx*s.T*1.05);if((first||duck)&&l<0.3){const say=duck?'Hold!':'Tap!',w=duck?66:58,b=px(Math.abs(Math.sin(t*10))*3),yy=lane+22+b;panel(c,X-w/2,yy,w,30,GOLD,{foot:'#d99a1c',lip:'#fff0b8'});for(let i=0;i<5;i++)R(c,px(X)-i,yy-5+i,i*2+1,1,INK);text(c,say,X,yy+13.5,20,INK,'center','J');}}
   if(s.skid!=null)oval(c,px(x),lane,18,5,'#ffffff',1,2);
   /* the way it came */
   for(let i=1;i<9;i++){const b=i*0.022,h=s.h-s.vh*b-GR*b*b/2;if(h<0||s.air<b&&!s.first)break;c.globalAlpha=0.55*(1-i/9);R(c,px(x-s.vx*b)-(run?3:2),px(lane-h)-1,run?6:4,run?3:2,run?'#ffd86a':'#fff6dc');}c.globalAlpha=1;}
  const w=s.wob>0?px(Math.sin(s.wob*50)*3):0;stone(c,this.kind,x,y-3+w,Math.floor(s.spin));
  if(run&&Math.floor(t*12)%2){R(c,px(x)+6,px(y)-14,2,6,'#fffbe6');R(c,px(x)+4,px(y)-12,6,2,'#fffbe6');}};
 /* the pull: her stone's way through the air, up to where it touches first */
 g.aimed=function(c,t){const p=this.pull,lane=this.lane;if(!p){if(this.rt.isAuto()||this.ph==='paul')return;if(this.idle>0.8||this.helpT>0){/* a hand shows it: back, and let go */const k=(t*0.55)%1,q=k<0.6?ease(k/0.6):1,x=HERX+6-q*78,y=lane-76+q*16;if(k<0.86){for(let i=1;i<9;i++){const e=q*(1-i/9);R(c,px(HERX+6-e*78)-1,px(lane-76+e*16)+2,4,4,'#fff6dc');}S.hand(c,x,y,k<0.8);}else{for(let i=0;i<5;i++)R(c,px(TIP+14+i*20),px(lane-84+i*i*2.4),8,3,'#fff6dc');}}return;}
  const s=this.shot(p.X,p.Y);if(s.d<20)return;const good=s.a<0.5&&s.pw>0.75,col=good?GOLD:'#fff6dc',{vx,vh}=GO(s.pw,s.a);let x=TIP-6,h=HAND+4;
  for(let i=0;i<60;i++){const a=i*0.034+((t*0.5)%0.034),X=TIP-6+vx*a,Y=HAND+4+vh*a-GR*a*a/2;if(Y<0||X>632)break;x=X;h=Y;if(i%2===0){step(c,px(X)-4,px(lane-Y)-4,8,8,INK);R(c,px(X)-3,px(lane-Y)-3,6,6,col);}}
  if(h<26)oval(c,px(x),lane,20,6,col,1,2);
  /* how hard: the bar beside her */
  const bx=HERX-52,by=lane-124,H=72;panel(c,bx-8,by-4,17,H+9,'#fff4dc');R(c,bx-3,by+1,7,H-3,'#cbb68c');const k=px((H-3)*s.pw);R(c,bx-3,by+1+H-3-k,7,k,s.pw>0.92?'#2f9e68':s.pw>0.6?GOLD:'#d9734a');R(c,bx-5,by+7,11,1,INK);};
 /* the count, big, over the stone; at the end how many it was */
 g.counter=function(c,t,cam){const s=this.st;if(!s||!s.n&&this.ph!=='sunk')return;if(this.ph==='fly'||this.ph==='dribble'){const k=clamp((s.pop||0)*6,0,1),z=px(mix(54,40,k)),x=clamp(s.x-cam,40,600),y=Math.max(66,this.lane-118),str=String(s.n),col=s.q===2?'#ffe08a':'#ffffff';for(const [a,b] of [[-2,0],[2,0],[0,-2],[0,2],[2,3],[-2,3],[0,4]])text(c,str,x+a,y+b,z,INK,'center','J');text(c,str,x,y,z,col,'center','J');
    if(this.run>2&&this.ph==='fly'){const f=Math.min(6,this.run-2);for(let i=0;i<f;i++)R(c,px(x)-f*5+i*10+2,y+26,6,4,i%2?'#ffd86a':'#fff6dc');}}
  if((this.ph==='sunk'&&this.t0>0.25)||(this.ph==='far'&&this.t0>1.2)){const k=ease(clamp((this.t0-0.25)*5,0,1)),str=s.n===0?'Plop!':s.n+(s.n===1?' skip!':' skips!'),nb=this.newBest&&!this.paulT&&this.throws.length>1&&s.n>0,w=Math.max(124,textW(c,str,34,'J')+36),h=nb?58:42,x=s.far?178:clamp(s.x-cam,w/2+8,632-w/2),y=this.lane-(s.far?128:150)+px((1-k)*12);panel(c,x-w/2,y,w,h,nb?GOLD:'#fff4dc',nb?{foot:'#d99a1c',lip:'#fff0b8'}:{});text(c,str,x,y+20,34,INK,'center','J');if(nb)text(c,'Your best stone!',x,y+43,15,'#6b3a10','center');}};
 /* what Paul says: from his mouth on the jetty, or with his face in the corner when he is far behind */
 g.words=function(c,t){if(!this.talk||this.ph==='end')return;const s=this.talk.s,near=this.cam<50,w=textW(c,s,15)+26,top=this.rt.vw.top;
  if(near){const y=Math.max(42+top,this.lane-34-162),x=clamp(PAULX-46,8,628-w);panel(c,x,y,w,30,'#fffdf4');for(let i=0;i<7;i++){R(c,PAULX-7+i,y+28+i,14-2*i,1,INK);if(i<6)R(c,PAULX-5+i,y+27+i,10-2*i,1,'#fffdf4');}text(c,s,x+w/2,y+13,15,INK,'center');}
  else{const y=this.H-46-(this.rt.vw.bot||0),x=8,im=lit(CH+'sw-paul-talk.png');panel(c,x,y,w+48,38,'#fffdf4');c.save();c.beginPath();c.rect(x+3,y-16,46,49);c.clip();if(im)c.drawImage(im,(this.rt.talkT>0?2+Math.floor(t*7)%2:0)*48,0,48,30,x+2-24,y-24,96,60);c.restore();text(c,s,x+48+w/2-4,y+17,15,INK,'center');}};

 /* ---------- the top bar and the card at the end ---------- */
 g.hud=function(c,rt,runner){const y=5+rt.vw.top,v=rt.vw;c.save();c.beginPath();c.rect(492,0,200+v.r,60+v.top);c.clip();runner(c,rt);c.restore();
  wood(c,6,y,STONES*25+13,28);const im=pic(A+'kit.png');for(let i=0;i<STONES;i++){const x=12+i*25,used=i<this.throws.length,now=i===this.n&&!used;if(used){const s=this.throws[i]<0?'-':String(this.throws[i]);text(c,s,x+13,y+13.5,20,this.throws[i]===this.best&&this.best?'#ffe08a':'#e6c8a0','center','J');}else if(im){c.globalAlpha=now&&this.ph!=='aim'?0.35:1;c.drawImage(im,28,this.kinds[i]*16,26,14,x+1,y+7,24,13);c.globalAlpha=1;}}
  /* the lake as a small map: her stone goes over it to the other side */
  const X=150,WW=246,s=this.st;wood(c,X,y,WW,28);R(c,X+7,y+7,WW-14,12,'#c9b07c');R(c,X+7,y+7,WW-14,3,'#ecd9a4');R(c,X+7,y+11,18,3,'#6b3a1e');R(c,X+10,y+13,2,6,'#6b3a1e');R(c,X+20,y+13,2,6,'#6b3a1e');step(c,X+WW-30,y+8,23,11,'#7d8a42');R(c,X+WW-24,y+5,4,6,'#50602f');R(c,X+WW-27,y+4,10,4,'#50602f');
  const at=q=>X+26+(WW-58)*clamp((q-TIP)/(FAR-TIP),0,1);for(let i=0;i<9;i++)R(c,X+38+i*20,y+14,8,1,'#a08a5c');if(this.bestX){const q=px(at(this.bestX));R(c,q,y+4,2,12,INK);step(c,q+1,y+4,8,6,'#cf4436');}
  if(s&&this.ph!=='aim'&&this.ph!=='paul'){const q=px(at(s.x));step(c,q-4,y+10,9,7,INK);R(c,q-3,y+11,7,5,'#fffbe6');}};
 g.result=function(c){const rt=this.rt,r=rt.res||rt.makeResult(false),b=rt.resultButtons(),k=L.keysHints(),t=rt.t,on=Math.sin(t*4)>0.6&&rt.stateT>=0.8,im=pic(A+'kit.png'),bg=pic(A+'lake.png');
  wood(c,37,3,246,176);panel(c,42,24,236,150,'#fff4dc',{flat:1});text(c,r.text||'Nice try!',160,14.5,16,'#ffe08a','center','J');
  /* the five throws, each as far across the lake as it went */
  step(c,50,30,220,64,INK);c.save();c.beginPath();c.rect(51,31,218,62);c.clip();if(bg)c.drawImage(bg,60,196,436,124,51,31,218,62);const m=Math.max(12,this.best);this.throws.forEach((n,i)=>{if(n<0)return;const y=56+i*8.2;let x=57,d=Math.min(24,176/m*1.7);R(c,55,px(y)-2,3,3,'#6b3a1e');for(let q=0;q<n;q++){d*=n>14?0.97:0.94;const x2=Math.min(236,x+d);for(let e=1;e<6;e++)R(c,px(x+(x2-x)*e/6),px(y-Math.sin(e/6*Math.PI)*d*0.28),1,1,'#fffbe6');R(c,px(x2)-2,px(y),4,1,'#fffbe6');x=x2;}if(im)c.drawImage(im,28,this.kinds[i]*16,26,14,px(x)-3,px(y)-4,11,6);text(c,String(n),px(x)+15,y-0.5,9.5,'#3a1c08','center','J');});c.restore();
  text(c,(r.points==null?this.best:r.points)+(this.best===1?' skip!':' skips!'),160,106,20,INK,'center','J');if(r.best!=null&&r.best>0)text(c,r.newBest&&r.won?'Your best so far!':'Best: '+r.best+(r.best===1?' skip':' skips'),160,121,11,r.newBest&&r.won?'#2f8f73':'#6b5a45','center');
  if(r.coins){P.coin(c,143,129);text(c,'+'+r.coins,158,135,16,'#8a5a32','left','J');}
  const btn=(q,s,main,sel)=>{panel(c,q.x,q.y,q.w,q.h,main?(on?'#3aa587':P.TEAL):P.CREAM,main?{lip:'#8fdcc0',foot:'#1c5c49'}:{});text(c,s,q.x+q.w/2-(main&&k?8:0),q.y+q.h/2-0.8,main?14:11,main?'#fff':INK,'center',main?'J':0);if(main&&k){step(c,q.x+q.w-20,q.y+4,12,q.h-9,INK);step(c,q.x+q.w-19,q.y+5,10,q.h-11,P.CREAM);text(c,'E',q.x+q.w-14,q.y+q.h/2-0.8,11,INK,'center','J');}if(sel){c.strokeStyle=GOLD;c.lineWidth=2;c.strokeRect(q.x-2,q.y-2,q.w+4,q.h+4);c.lineWidth=1;}};
  btn(b.again,'Again',false,k&&rt.resultSel===0);btn(b.go,'Go on',true,k&&rt.resultSel===1);};
 /* everything Paul can say, for the recordings */
 g.allLines=function(){const o=N.slice(1).map(s=>[PAUL,s]);for(const k in SAY)[].concat(SAY[k]).forEach(s=>o.push([PAUL,s]));return o;};
 return g;
});
})();
