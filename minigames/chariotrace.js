/* EnglishTown fun break: Chariot Race (October, the track along the north wall of Ying, from day 5). Plan: plans/10-october/mini-games.md.
   A charioteer lets her take the reins. We run beside her, to the right: along the city wall with the people cheering, round the
   corner tower, back along the river and the horses' long shed, round the second tower, three laps, each one faster.
     - Hold anywhere: the horses go. Let go: they slow down. Swipe up or down: another lane (there are three).
     - A bronze post with a streamer and a sign show each corner early; the raked, darker earth is the corner itself. Too fast in it and
       the near wheel lifts, slowly at first, so she can let go in time. Three lifts in a race and the chariot tips over, gently.
     - Straw bales on every lap, puddles from the second lap, a hen that crosses the track on the third (she always gets away). They cost
       speed and nothing else. The three others really race: they slow down for corners, change lanes and pass.
     - No English test and no hearts (the fun frame, fun.js): the score is her time, and the first one home wins the stamp.
   Keys: hold the right arrow, up and down change lane.
   Distances: this.D is how far her wheel has come on the track. Every line of the track slides by at its own speed (kOf), nearer ones
     faster, so the ground has depth; a thing at distance d stands at HX + (d - D) * k on the line where its feet are.
   Pictures: item-chariotrace-* (tools/draft/ying/chariotrace.py). Needs minigames.js, parts.js, stage.js and fun.js first. Plain script, offline.
   Parts of this file: numbers, a race, her finger, the others, time, sound, drawing (the world, a chariot, things), top bar and card. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage||!MiniGames.fun)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,wood,INK,GOLD}=P;
const I=n=>'assets/october/item-chariotrace-'+n+'.png',CH='assets/characters/',FACE=CH+'face-ying-boatman.png',MAN='boatman',HIM=CH+'char-chu-him-walk.png';
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,mod=(a,n)=>((a%n)+n)%n,TAU=Math.PI*2,rnd=(a,b)=>a+Math.random()*(b-a),ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k);};

/* ---------- numbers ---------- */
const LAP=6300,LAPS=3,CORNER=520,CA=2142,CB=5292,LONG=134;              /* one lap, the two corners on it, how long a chariot is */
const SAFE=0.66,SLOW=0.48;                                              /* of the top speed: safe in a corner; with the reins loose */
const LV=[null,{top:[345,390,432],skill:[0.9,0.925,0.95],bales:[3,3,3],puds:[0,2,2],tilt:1},{top:[365,412,458],skill:[0.92,0.945,0.965],bales:[4,4,4],puds:[0,2,3],tilt:1.15},{top:[385,435,484],skill:[0.935,0.955,0.975],bales:[4,5,5],puds:[1,3,3],tilt:1.3}];
const TEAM=[{row:0,near:0,far:1,dr:0,c:'#d2483c',l:'#f08a6a'},{row:1,near:3,far:3,dr:4,up:7,c:'#3a72a8',l:'#90c0de'},{row:2,near:2,far:2,dr:5,up:8,c:'#3f7a5c',l:'#8abd8c'},{row:3,near:4,far:4,dr:6,up:9,c:'#dca438',l:'#f9e39a'}];
const SAY={ready:'Hold on tight! Watch the drum.',go:'Go, go, go!',corner:'Slow down! A corner!',lift:'Careful! Your wheel is up!',lap2:'Good! One lap done.',wet:'Splash! Now you need a bath!',last:'The last lap! Faster!',hen:'Look out for the hen!',win:'You won! Where did you learn that?',near:'So close! My horses like you.',late:'Not bad! They want to go again.',tip:'Too fast! Are you all right?'};
const FW=108,FH=84,CW=132,CHH=64,DW=220,DH=267;
const lapOf=d=>clamp(Math.floor(d/LAP),0,LAPS-1),onLap=d=>mod(d,LAP);
/* which corner this place is in, or 0 */
const cornerAt=d=>{const p=onLap(d);return p>=CA&&p<CA+CORNER?1:p>=CB&&p<CB+CORNER?2:0;};
/* how far to the next corner from here (0 inside one) */
const toCorner=d=>{const p=onLap(d);return cornerAt(d)?0:p<CA?CA-p:p<CB?CB-p:CA+LAP-p;};

MiniGames.titles.chariotrace='Chariot Race';
MiniGames.register('chariotrace',function(){
 const g={view:{minH:288},voice:MAN,controls:'four',cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:'CHARIOT RACE',card:{host:'A charioteer',face:FACE,goal:'Hold to go fast. Let go in the corners!'}};
 g.makeWords=function(list,ctx,opts){this.level=clamp((opts&&opts.level)|0||1,1,3);return [];};

 /* ================= a race ================= */
 g.init=function(rt){this.rt=rt;MiniGames.fun(rt,this,{better:'less',label:'Time',unit:s=>s.toFixed(1)+' seconds'});this.frame(rt);const lv=this.lv=LV[this.level];
  S.preload([FACE,HIM].concat(['horses','cars','drivers','things','posts','crowd','sky','far','wall','out','tower','earth','corner','rail','grass','reeds'].map(I)));
  const demo=rt.watch!==false;
  this.me={i:0,d:demo?-1830:0,v:0,L:1,to:1,ph:0,tilt:0,hop:0,hv:0,lean:0,wob:0,hit:0,mood:0,turn:0};
  this.riv=[1,2,3].map((i,n)=>({i,d:[96,150,-70][n],L:[0,2,2][n],to:[0,2,2][n],v:0,ph:n*0.31,tilt:0,hop:0,hv:0,lean:0,wob:0,hit:0,mood:0,turn:n,skill:lv.skill[[2,1,0][n]],th:n*0.07,wig:n*2.1,off:[-230,270,-520][n],done:0}));
  this.me.L=this.me.to=1;this.obs=this.lay();this.hold=false;this.y0=0;this.tap=0;this.held=0;this.bits=[];this.dust=[];this.lines=[];this.pan=0;this.lifts=0;this.liftT=0;this.time=0;this.order=[];this.place=4;this.ph=demo?'demo':'grid';this.pt=0;this.count=4;this.talk=null;this.told={};this.cam=0;this.shot=null;this.snap=0;this.wh=null;this.lapT=0;this.late=0;this.over=false;this.beat=0;this.crowdT=0;this.auto={down:false,x:470,y:210,t:0,mv:null,ty:210};this.wave=0;this.wet=0;this.lapWas=0;this.sign=0;this.used={hold:0,lane:0};
  if(demo){rt.turn.demo=true;this.obs.push({k:'bale',d:-1310,l:1,done:0});}
  if(rt.vw)this.onView(rt.vw);};
 g.begin=function(){if(this.ph==='demo')this.rt.caption('Watch.',99);else this.toGrid();};
 g.drawHelp=function(){};
 /* what lies on the track: never in a corner or just behind one, never in all three lanes, and always room to change lane between two */
 g.lay=function(){const out=[],lv=this.lv;for(let n=0;n<LAPS;n++){const spots=[];for(let p=n?420:780;p<LAP-260;p+=300)if(!(p>CA-330&&p<CA+CORNER+240)&&!(p>CB-330&&p<CB+CORNER+240))spots.push(p);
   const kinds=[];for(let i=0;i<lv.bales[n];i++)kinds.push('bale');for(let i=0;i<lv.puds[n];i++)kinds.push('pud');if(n===2)kinds.push('hen');
   const at=[];let tries=0;while(at.length<kinds.length&&tries++<400){const p=pick(spots);if(at.every(q=>Math.abs(q-p)>=520-tries*0.7))at.push(p);}
   shuffle(kinds);let was=-1;at.sort((a,b)=>a-b).forEach((p,i)=>{let l=pick([0,1,2]);if(l===was)l=(l+pick([1,2]))%3;was=l;const k=kinds[i],o={k,d:n*LAP+p+rnd(-30,30),l,done:0};if(k==='hen'){o.l=2;o.L=2.45;o.go=0;}out.push(o);
    if(k==='bale'&&n>0&&Math.random()<0.4+0.2*this.level)out.push({k:'bale',d:o.d+rnd(-8,8),l:(l+1)%3,done:0});});}
  return out;};
 g.toGrid=function(){const rt=this.rt;this.ph='grid';this.pt=0;this.count=4;this.hold=false;this.held=0;if(rt.turn.demo){rt.turn.demo=false;rt.turn.start=rt.t;rt.cap=null;rt.letGo&&rt.letGo(true);}const m=this.me;m.d=0;m.v=0;m.L=m.to=1;m.tilt=0;this.obs=this.obs.filter(o=>o.d>0);this.auto.down=false;this.auto.mv=null;this.say('ready');};
 g.frame=function(rt){const pr=Object.getPrototypeOf(rt),me=this;rt.drawView=function(){const o=P.hud;P.hud=(c,r)=>me.hud(c,r,o);try{pr.drawView.call(this);}finally{P.hud=o;}};rt.drawResult=c=>me.result(c);rt.plan=()=>({n:LAPS,done:me.ph==='end'?LAPS:lapOf(Math.max(0,me.me.d)),open:0});};
 g.onView=function(v){const H=this.H=Math.ceil(v.H),E=clamp(H-290,0,190),grass=Math.round(27+E*0.26),track=Math.round(116+E*0.3);this.Y1=H-grass;this.Y0=this.Y1-track;this.TH=track;this.xl=-Math.ceil(v.l)-1;this.xr=640+Math.ceil(v.r)+1;this.W=this.xr-this.xl;this.S=v.S||2;};
 g.laneY=function(l){return this.Y0+this.TH*(0.27+0.295*l);};
 g.kOf=function(y){return 0.8+0.2*(y-this.Y0)/this.TH;};
 g.X=function(d,y){return this.HX+(d-this.me.d)*this.kOf(y);};
 g.say=function(k,t){if(this.told[k]&&k!=='lift')return;if(k==='lift'&&(this.told.lift|0)>1)return;this.told[k]=(this.told[k]|0)+1;this.talk={k,t:t||2.6};S.speak(this.rt,[[MAN,SAY[k]]]);};
 g.onHear=function(){const k=this.talk?this.talk.k:'corner';this.talk={k,t:2.6};S.speak(this.rt,[[MAN,SAY[k]]]);};
 g.onHint=function(){this.sign=5;};

 /* ================= her finger: hold, let go, swipe ================= */
 const live=()=>g.ph==='race'||g.ph==='grid'||g.ph==='demo';
 g.onDown=function(x,y){if(!live())return false;this.hold=true;this.y0=y;this.used.hold++;return true;};
 g.onMove=function(x,y){if(!this.hold)return;const d=y-this.y0;if(Math.abs(d)>20){this.side(d<0?-1:1);this.y0=y;}};
 g.onUp=function(){this.hold=false;};
 g.onDir=function(a){if(a==='up')this.side(-1);else if(a==='down')this.side(1);};
 g.onAct=function(){this.tap=0.5;};
 g.targets=function(){return this.ph==='race'||this.ph==='grid'?[{id:'go',x:0,y:this.Y0,w:640,h:this.TH}]:[];};
 g.pick=function(){this.tap=0.5;};
 g.side=function(s){const m=this.me;if(this.ph!=='race'&&this.ph!=='demo'||m.out)return;const to=clamp(m.to+s,0,2);if(to===m.to)return;this.used.lane++;
  const r=this.riv.find(r=>Math.abs(r.to-to)<0.5&&Math.abs(r.d-m.d)<112);if(this.ph==='race'&&r){/* somebody is there: a knock, and back */m.L+=s*0.3;m.wob=0.4;r.wob=0.4;r.yield=0.9;/* he makes room: the next try goes */this.knock();return;}
  m.to=to;m.lean=s;this.noise(0.14,0.05,1800,600);for(let i=0;i<5;i++)this.puff(m,rnd(-20,110),1.2);};
 g.knock=function(){if(this.kT>0)return;this.kT=0.35;Sound.tone(170,0.09,'square',0.05,90);Sound.tone(420,0.05,'triangle',0.06,240);};

 /* ================= the others ================= */
 g.all=function(){return [this.me].concat(this.riv);};
 g.free=function(r,l){for(const o of this.all())if(o!==r&&!o.out&&(Math.abs(o.to-l)<0.5||Math.abs(o.L-l)<0.5)){const q=o.d-r.d;if(q>-(o===this.me?LONG+66:LONG+16)&&q<LONG+30)return false;}return !this.obs.some(o=>!o.done&&o.l===l&&o.k!=='hen'&&o.d-r.d>-20&&o.d-r.d<330);};
 g.drive=function(r,dt){const lap=lapOf(Math.max(0,r.d)),lv=this.lv,m=this.me,left=LAPS*LAP-r.d,end=clamp(1-left/1400,0,1),gap=m.d-r.d;
  if(r.done||this.ph==='end'&&r.d<m.d&&r.d>LAPS*LAP-200){r.v+=(150-r.v)*Math.min(1,dt*1.3);}
  else{/* each of them likes his own place, one ahead, one just behind, one further back, and drifts about it; toward the end only his horses count */const off=r.off*(1-1.25*Math.max(0,r.d)/(LAPS*LAP)*(r.off>0?1:0.3))+120*Math.sin(this.time*0.31+r.wig),band=clamp((gap+off)/1100,-0.17,0.1)*(1-end*0.6),top=lv.top[lap]*(r.skill+band+0.018*Math.sin(this.time*0.5+r.wig));let to=top;
   const c=toCorner(r.d),near=(r.v*r.v-(top*SAFE)*(top*SAFE))/(2*300)+20;if(cornerAt(r.d))to=lv.top[lap]*SAFE*(1.0+r.skill*0.06);else if(c<near)to=lv.top[lap]*SAFE;
   /* three side by side in front of her: the first one of them goes on, so there is a way through */
   if(gap<0&&gap>-520){const f=this.riv.filter(o=>!o.done&&o.d>m.d&&o.d<m.d+520);if(new Set(f.map(o=>o.to)).size>2&&f.every(o=>o.d<=r.d))to*=1.13;}
   const front=this.all().filter(o=>o!==r&&!o.out&&Math.abs(o.L-r.L)<0.6&&o.d>r.d&&o.d-r.d<LONG+60).sort((a,b)=>a.d-b.d)[0];if(front)to=Math.min(to,front.v*(front.d-r.d<LONG+14?0.9:1));
   if(r.yield>0){r.yield-=dt;to*=0.8;}
   if(r.wet>0){r.wet-=dt;to*=0.72;}
   r.v+=clamp(to-r.v,-330*dt,(front?120:190)*dt);
   r.th-=dt;if(r.th<=0&&Math.abs(r.L-r.to)<0.05){r.th=0.16;const see=this.obs.find(o=>!o.done&&(o.k==='hen'?Math.abs((o.L==null?2:o.L)-r.to)<0.8:o.l===r.to)&&o.d-r.d>30&&o.d-r.d<330+r.v*0.25),slow=this.all().find(o=>o!==r&&!o.out&&Math.abs(o.to-r.to)<0.5&&o.d-r.d>0&&o.d-r.d<LONG+110&&o.v<top*0.99);
    if(see||(slow&&!cornerAt(r.d))){const opt=shuffle([r.to-1,r.to+1].filter(l=>l>=0&&l<=2)).find(l=>this.free(r,l));if(opt!=null){r.to=opt;r.th=0.6;}}}}
  this.roll(r,dt);if(!r.done)this.meet(r);if(!r.done&&r.d>=LAPS*LAP){r.done=1;this.order.push(r);r.mood=1;}};

 /* ================= time ================= */
 /* wheels, legs, lane, the hop over a bump */
 g.roll=function(o,dt){const v=o.v;o.d+=v*dt;const f=o.ph;o.ph=(o.ph+dt*(v<4?0:0.75+v/215))%1;const d=o.to-o.L,sp=3.3*dt;if(Math.abs(d)<=sp)o.L=o.to;else o.L+=Math.sign(d)*sp*(0.55+Math.min(0.45,Math.abs(d)));
  o.hv-=620*dt;o.hop=Math.max(0,o.hop+o.hv*dt);if(o.hop<=0&&o.hv<0)o.hv=0;if(o.wob>0)o.wob-=dt;if(o.hit>0)o.hit-=dt;o.lean*=Math.exp(-dt*5);o.turn=((o.turn||0)+v*dt/19)%TAU;
  if(v>60&&Math.random()<dt*v*0.075)this.puff(o,rnd(-24,4),1);if(v>60&&(f<0.1&&o.ph>=0.1||f<0.5&&o.ph>=0.5))this.puff(o,f<0.3?30:88,0.8);};
 /* bales, puddles, the hen */
 g.meet=function(o){for(const q of this.obs){if(q.done||q.d-o.d>112||q.d-o.d<-10)continue;const l=q.k==='hen'?q.L:q.l;if(Math.abs(l-o.L)>(q.k==='hen'?0.5:0.44))continue;const me=o===this.me,y=this.laneY(l),x=this.X(q.d,y),seen=x>this.xl-80&&x<this.xr+80;
   if(q.k==='hen'){q.done=1;q.fly=0;q.fy=0;if(seen){for(let i=0;i<12;i++)this.bit(x,y-18,rnd(-60,90),rnd(-130,-20),pick(['#e49a50','#fff4dc','#a84c22']),0.9,2,90);if(me||o.d-this.me.d<300){Sound.tone(880,0.08,'square',0.04,1320);Sound.tone(700,0.1,'square',0.04,1180,0.1);Sound.tone(900,0.16,'square',0.035,1500,0.22);}}if(me){o.v*=0.86;this.wave=1.2;}continue;}
   if(o.hit>0&&q.k==='bale')continue;q.done=q.k==='pud'?0:1;
   if(q.k==='pud'){if(q['w'+o.i])continue;q['w'+o.i]=1;o.v*=me?0.66:0.8;o.hv=70;if(seen){for(let i=0;i<30;i++)this.bit(x+rnd(-26,26),y-3,rnd(-150,190),rnd(-250,-60),pick(['#9db0a8','#dcdcc8','#819b98','#f4eedd']),0.7,pick([2,3]),520);}if(me){this.wet=1.6;this.rt.shakeT=0.12;this.noise(0.4,0.16,2600,500);if(!this.told.wet)this.say('wet');}continue;}
   o.hit=0.7;o.v*=me?0.58:0.8;o.hv=150;o.wob=0.3;if(seen)for(let i=0;i<26;i++)this.bit(x+rnd(-20,20),y-rnd(4,26),rnd(-90,200),rnd(-210,-40),pick(['#dcc47c','#efe0a8','#c6a558','#a68444']),0.9,pick([2,2,3]),420,5);if(me){this.rt.shakeT=0.16;this.noise(0.22,0.18,1400,300);Sound.tone(120,0.16,'sine',0.14,50);this.me.mood=0.6;}}};
 g.puff=function(o,dx,k){if(this.dust.length>110)return;const y=this.laneY(o.L),c=cornerAt(o.d+dx);this.dust.push({d:o.d+dx,y:y+rnd(-3,3),h:rnd(1,5),t:0,m:rnd(0.4,0.75),r:rnd(3,6.5)*k*(c?1.25:1),v:o.v*rnd(0.1,0.3),c:c?'#b08757':pick(['#ecd2a0','#e4c795'])});};
 g.bit=function(x,y,vx,vy,c,l,r,gr,w){if(this.bits.length<170)this.bits.push({x,y,vx,vy,c,l,r,g:gr==null?420:gr,w:w||r});};
 g.speed=function(m,dt){/* what her horses want to do */const top=this.lv.top[lapOf(Math.max(0,m.d))],go=this.hold||this.tap>0||this.rt.held('right');this.top=top;if(this.tap>0)this.tap-=dt;
  const to=go?top:top*SLOW;if(m.v<to)m.v=Math.min(to,m.v+(go?270*(1.12-m.v/top*0.72):150)*dt);else m.v=Math.max(to,m.v-(go?60:330)*dt);
  this.held=clamp(this.held+(go?dt*5:-dt*6),0,1);
  for(const r of this.riv)if(this.ph==='race'&&!r.out&&Math.abs(r.L-m.L)<0.55){const q=r.d-m.d;if(q>0&&q<LONG){if(m.v>r.v+4){if(!(this.kT>0)){m.wob=0.25;r.wob=0.2;}this.knock();}m.v=Math.min(m.v,r.v*0.97);m.d-=Math.min(3,(LONG-q)*0.2);}}
  /* the corner: how far the wheel comes up depends on how much too fast she is */
  const c=cornerAt(m.d+30),over=m.v/(top*SAFE)-1.08,want=c&&over>0?0.25+over*2.9*this.lv.tilt:0;if(want>m.tilt)m.tilt=Math.min(want,m.tilt+1.75*dt);else m.tilt=Math.max(want,m.tilt-(this.liftT>0.35?0.35:2.6)*dt);if(this.liftT>0){/* one lift a corner at most */this.liftT=c?Math.max(0.01,this.liftT-dt):0;m.tilt=Math.min(m.tilt,0.72);}
  if(m.tilt>0.35&&Math.random()<dt*30)this.puff(m,rnd(-16,12),1.4);if(m.tilt>0.3&&!(this.creak>0)){this.creak=0.16;Sound.tone(240+m.tilt*260,0.1,'sawtooth',0.016+m.tilt*0.02,200+m.tilt*300);}if(this.creak>0)this.creak-=dt;
  if(m.tilt>=1){this.lifts++;this.liftT=1.3;this.rt.shakeT=0.25;this.lost=0.8;Sound.tone(150,0.3,'sawtooth',0.07,60);this.noise(0.3,0.16,900,200);if(this.lifts>=3&&this.ph==='race'){this.tip();return;}m.v*=0.6;m.mood=1;m.tilt=0.72;m.hv=60;this.say('lift',2);}
  this.pan+=c?m.v*dt*0.42:0;};
 g.tip=function(){const m=this.me;this.ph='tip';this.pt=0;m.out=1;m.fall=0;m.mood=2;this.wh={d:m.d,v:m.v*1.2+40,h:25,hv:70,r:0,t:0,L:m.L};{const y=this.laneY(m.L),x=this.X(m.d,y);for(let i=0;i<22;i++)this.bit(x+rnd(-20,20),y-rnd(6,30),rnd(-120,160),rnd(-220,-50),pick(['#8a5a34','#c23a30','#e8bc42','#6e452c']),0.9,pick([2,3]),460,pick([2,5]));}this.hold=false;this.talk=null;this.say('tip',3);};
 g.update=function(dt){const rt=this.rt,m=this.me;this.pt+=dt;if(this.talk&&(this.talk.t-=dt*(rt.talkT>0?0.6:1))<=0)this.talk=null;if(this.kT>0)this.kT-=dt;if(this.lost>0)this.lost-=dt;if(this.lapT>0)this.lapT-=dt;if(this.sign>0)this.sign-=dt;if(this.wet>0)this.wet-=dt;if(this.wave>0)this.wave-=dt;if(m.mood>0&&m.mood<=1&&this.ph!=='end')m.mood=Math.max(0,m.mood-dt*0.8);
  const t0=m.d;
  if(this.ph==='demo'){this.teach(dt);this.speed(m,dt);const left=-m.d;if(left<330)m.v=Math.min(m.v,Math.max(26,left*1.05));this.roll(m,dt);this.meet(m);if(m.d>=-2)this.toGrid();}
  else if(this.ph==='grid'){this.speedIdle(dt);const n=Math.ceil((3.1-this.pt)/0.7);if(n<this.count&&n>=0&&this.pt>1&&n<4){this.count=n;this.hitDrum=0.2;Sound.tone(n?98:147,0.4,'sine',0.24,48);this.noise(0.12,0.1,500,150);if(!n)Sound.tone(294,0.4,'triangle',0.06);}if(this.pt>=3.1){this.ph='race';this.pt=0;this.say('go',1.4);this.crowdT=0;for(const o of this.all())o.v=30;}}
  else if(this.ph==='race'){this.time+=dt;if(rt.isAuto())this.self(dt);this.speed(m,dt);if(this.ph==='race'){this.roll(m,dt);this.meet(m);}for(const r of this.riv)this.drive(r,dt);
   this.place=1+this.riv.filter(r=>r.done||r.d>m.d).length;const lap=lapOf(m.d);if(lap>this.lapWas){this.lapWas=lap;this.lapT=1.6;this.hitDrum=0.2;Sound.tone(98,0.4,'sine',0.24,48);Sound.tone(147,0.4,'sine',0.2,60,0.16);this.say(lap===2?'last':'lap2',2);}
   const c=toCorner(m.d);if(c<620&&c>0&&!this.told.corner)this.say('corner',2.2);const hen=this.obs.find(o=>o.k==='hen');if(hen&&!hen.done&&hen.d-m.d<900&&hen.d>m.d)this.say('hen',2);
   if(m.d>=LAPS*LAP){this.order.push(m);this.finish(this.order.length);}else if(this.order.length>=3&&(this.late+=dt)>4)this.finish(4);}
  else{/* over the line, or over on one side */if(this.ph==='tip'){m.v=Math.max(0,m.v-150*dt);m.fall=Math.min(1,(m.fall||0)+dt*3.4);if(m.v>30&&Math.random()<dt*50)this.puff(m,rnd(-20,16),1.5);const w=this.wh;w.v=Math.max(0,w.v-(w.v>120?165:75)*dt);w.d+=w.v*dt;w.r+=w.v*dt/19;w.hv-=520*dt;w.h+=w.hv*dt;if(w.h<=0){w.h=0;w.hv=w.hv<-60?-w.hv*0.5:0;if(w.hv)Sound.tone(190,0.07,'triangle',0.08,110);}if(w.v<34)w.t=Math.min(1,w.t+dt*1.9);}else m.v+=(215-m.v)*Math.min(1,dt*0.8);
   this.roll(m,dt);for(const r of this.riv)this.drive(r,dt);if(this.ph==='end'&&this.pt>0.7&&!this.shot&&!this.snap)this.snap=1;if(this.ph==='tip'&&this.pt>1.9&&!this.shot&&!this.snap)this.snap=1;
   if(this.ph==='end'&&this.place===1&&this.pt<2.6&&Math.random()<dt*40)this.bit(rnd(60,580),rnd(20,60),rnd(-20,20),rnd(10,40),pick(['#d2483c','#e8bc42','#fff4dc','#8abd8c']),2,3,30,4);
   if(this.pt>3.1&&!this.over&&!(rt.talkT>0&&this.pt<6)){this.over=true;const p=this.place,out=this.ph==='tip';rt.funEnd({won:!out&&p===1,score:!out&&p===1?Math.round(this.time*10)/10:null,text:out?'Over she goes! Again?':p===1?'First home! You win!':p===2?'Second! So close!':p===3?'Third! Again?':'Last, but still smiling!'});}}
  /* the hen walks over from our side when a chariot comes near */
  for(const o of this.obs)if(o.k==='hen'&&!o.done){const near=o.d-m.d;if(near<1250&&!o.go)o.go=1;if(o.go)o.L-=dt*0.36;if(o.L<-0.5)o.done=1;}else if(o.fly!=null){o.fly+=dt;o.fy=Math.sin(Math.min(1,o.fly/1.3)*Math.PI)*58;o.d+=dt*(o.fly<1.3?90:0);o.L-=dt*(o.L>-0.6?1.1:0);}
  /* small things in the air */
  const go=(m.d-t0);for(const b of this.bits){b.x+=b.vx*dt-go*0.9;b.y+=b.vy*dt;b.vy+=b.g*dt;b.l-=dt;}this.bits=this.bits.filter(b=>b.l>0);for(const u of this.dust){u.t+=dt;u.d+=u.v*dt*(1-u.t);u.h+=dt*14;}this.dust=this.dust.filter(u=>u.t<u.m);
  const fast=clamp((m.v-300)/150,0,1);if(this.ph!=='grid'&&Math.random()<dt*22*fast)this.lines.push({x:this.xr+20,y:rnd(this.Y0-80,this.Y1+10),w:rnd(50,150)});for(const l of this.lines)l.x-=(m.v*1.9+260)*dt;this.lines=this.lines.filter(l=>l.x>this.xl-160);
  this.cam+=((clamp(m.v/430,0,1.1))-this.cam)*Math.min(1,dt*1.6);this.sounds(dt);};
 g.speedIdle=function(dt){const a=this.all();for(const o of a){o.v=0;o.hv=0;o.hop=0;o.wob=Math.max(0,o.wob-dt);}};
 g.finish=function(p){const m=this.me;this.ph='end';this.pt=0;this.place=p;this.hold=false;m.tilt=0;m.mood=p===1?3:0;this.talk=null;this.hitDrum=0.2;this.wave=4;Sound.tone(98,0.5,'sine',0.25,46);
  if(p===1)[0,0.13,0.26,0.39,0.56].forEach((d,i)=>Sound.tone([392,440,523,587,784][i],0.34,'triangle',0.09,null,d));else[0,0.2].forEach((d,i)=>Sound.tone([440,392][i],0.3,'triangle',0.07,null,d));this.say(p===1?'win':p===2?'near':'late',3);};

 /* ================= the shown example, and self-play for the checks: the same finger ================= */
 g.fin=function(down){const a=this.auto;if(down&&!a.down){a.down=true;this.onDown(a.x,a.y);}else if(!down&&a.down){a.down=false;this.onUp();}};
 g.swipe=function(s){const a=this.auto;if(!a.mv)a.mv={s,t:0,y:a.y};};
 g.finger=function(dt){const a=this.auto;if(a.mv){const q=a.mv;q.t+=dt/0.16;const was=a.down;if(!was)this.fin(true);a.y=q.y+q.s*34*Math.min(1,q.t);this.onMove(a.x,a.y);if(q.t>=1){a.mv=null;}}else a.y+=(this.Y0+this.TH*0.62-a.y)*Math.min(1,dt*2),this.y0=a.y;};
 g.teach=function(dt){const m=this.me,d=m.d;this.auto.x=470;this.finger(dt);const c=toCorner(d+30);if(d>-1480&&!this.swiped){this.swiped=1;this.swipe(1);}else if(d>-1130&&this.swiped===1){this.swiped=2;this.swipe(-1);}
  const slow=cornerAt(d+30)||c<150;this.fin(this.pt>0.7&&!slow&&d<-250||!!this.auto.mv);};
 g.self=function(dt){const m=this.me,a=this.auto,rt=this.rt,top=this.top||340,c=toCorner(m.d+30),bad=rt.err||0;this.finger(dt);a.t-=dt;
  const need=(m.v*m.v-(top*SAFE)*(top*SAFE))/660+m.v*0.1;let go;if(cornerAt(m.d+30)){if(a.c==null)a.c=Math.random()<bad?1:0;go=a.c?true:m.v<top*SAFE*1.02;}else{if(c>400)a.c=null;go=c>need;}
  if(a.t<=0&&!a.mv&&m.L===m.to){a.t=0.1;const cost=l=>{let k=0;for(const o of this.obs){const q=o.d-m.d,ol=o.k==='hen'?o.L-0.36*Math.max(0,(q-60)/Math.max(120,m.v)):o.l;if(!o.done&&q>10&&q<430&&Math.abs(ol-l)<(o.k==='hen'?0.75:0.5))k+=600-q;}for(const r of this.riv){const q=r.d-m.d;if(r.to===l||Math.abs(r.L-l)<0.5){if(l!==m.to&&Math.abs(q)<118)k+=q>-LONG&&r.yield>0?200:420;else if(q>0&&q<330&&r.v<m.v+30)k+=420-q;}}return k;};
   const now=cost(m.to),o=[m.to-1,m.to+1].filter(l=>l>=0&&l<=2).map(l=>[cost(l)+20,l]).sort((x,y)=>x[0]-y[0])[0];if(now>0&&o&&o[0]<now&&!(Math.random()<bad*0.6)){this.swipe(o[1]-m.to);a.t=0.3;}else if(now>0&&bad)a.t=0.4;}
  this.fin(go||!!a.mv);};

 /* ================= sound ================= */
 g.noise=function(d,v,f,f2,q){const a=Sound.ctx;if(!a||(window.Snd&&Snd.muted)||this.rt.opts.silent||this.rt.timeScale>3)return;try{if(!g.nb||g.nb.sampleRate!==a.sampleRate){const n=a.sampleRate|0;g.nb=a.createBuffer(1,n,a.sampleRate);const z=g.nb.getChannelData(0);for(let i=0;i<n;i++)z[i]=Math.random()*2-1;}
  const o=a.createBufferSource(),b=a.createBiquadFilter(),k=a.createGain(),t=a.currentTime;o.buffer=g.nb;b.type='bandpass';b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(f2||f,t+d);b.Q.value=q||0.8;k.gain.setValueAtTime(0.0001,t);k.gain.linearRampToValueAtTime(v,t+Math.min(0.012+d*0.1,0.09));k.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(b);b.connect(k);k.connect(a.destination);o.start(t,Math.random()*0.5,d+0.02);}catch(e){}};
 /* a gallop is three beats and a breath; the crowd is loud where the people are */
 g.sounds=function(dt){const m=this.me,p=m.ph;if(m.v>50){const was=this.beat;for(const [i,q] of [[0,0.02],[1,0.2],[2,0.4]])if((was<q&&p>=q)||(was>p&&q<=p)){const v=0.05+0.05*m.v/430;this.noise(0.07,v*(i===2?1.3:0.9),i===2?340:520,170,1.4);Sound.tone(i===2?92:112,0.07,'sine',v*1.1,52);}}this.beat=p;
  this.crowdT-=dt;if(this.crowdT<=0&&this.ph!=='demo'){this.crowdT=0.3;const w=this.wallAt(m.d+150),hot=this.ph==='end'&&this.pt<2.4||this.ph==='grid'&&this.count<4;if(w||hot)this.noise(0.55,hot?0.05:0.026,rnd(700,1150),rnd(600,900),0.9);}
  if(m.v>120){this.rum=(this.rum||0)-dt;if(this.rum<=0){this.rum=0.11;this.noise(0.17,0.012+0.022*m.v/430,150,130,0.7);}}};
 g.wallAt=d=>{const p=onLap(d);return p<CA+CORNER/2||p>CB+CORNER/2;};

 /* ================= drawing: the world ================= */
 const snap=v=>Math.round(v*g.S)/g.S;
 /* a layer that repeats, between two places on the screen */
 g.strip=function(c,im,off,y,x0,x1){const w=im.naturalWidth,h=im.naturalHeight;x0=Math.max(x0,this.xl);x1=Math.min(x1,this.xr);if(x1<=x0)return;for(let x=x0-mod(x0-off,w);x<x1;x+=w){const a=Math.max(x,x0),b=Math.min(x+w,x1);if(b-a<0.01)continue;if(a===x&&b===x+w)c.drawImage(im,snap(x),y);else{const l=snap(a),r=snap(b);if(r>l)c.drawImage(im,clamp(l-snap(x),0,w),0,Math.min(r-l,w),h,l,y,r-l,h);}}};
 g.world=function(c,t){const D=this.me.d,Y0=this.Y0,Y1=this.Y1,im=n=>pic(I(n)),B=Y0-146,k=0.76,HX=this.HX,xl=this.xl,xr=this.xr;R(c,xl,0,this.W,this.H,'#dedbcb');
  const sky=im('sky'),far=im('far'),wall=im('wall'),out=im('out'),tw=im('tower'),earth=im('earth'),cor=im('corner'),rail=im('rail');if(!(sky&&far&&wall&&out&&earth&&cor))return;
  this.strip(c,sky,-(D*0.015+this.pan*0.5+t*3),0,xl,xr);this.strip(c,far,-(D*0.05+this.pan),Y0-190,xl,xr);
  /* the wall on one side, the river on the other; a tower stands where they meet */
  const X=d=>HX+(d-D)*k,a=D-(HX-xl)/k-200,b=D+(xr-HX)/k+LAP,joins=[];for(let n=Math.floor(a/LAP)-1;n*LAP<b;n++){joins.push([n*LAP+CA+CORNER/2,0],[n*LAP+CB+CORNER/2,1]);}
  for(let i=0;i<joins.length-1;i++)this.strip(c,joins[i][1]?wall:out,HX-D*k,B,X(joins[i][0]),X(joins[i+1][0]));
  this.people(c,t,k,B);for(const j of joins){const x=X(j[0]);if(tw&&x>xl-160&&x<xr+160)c.drawImage(tw,snap(x-140),B-10);}
  const kr=0.79;if(rail)this.strip(c,rail,HX-D*kr,Y0-26,xl,xr);
  /* the ground, line by line */
  const h=4;for(let y=Y0;y<Y1+14;y+=h){const q=y-Y0,ky=this.kOf(y),off=HX-D*ky;for(let x=xl-mod(xl-off,640);x<xr;x+=640)c.drawImage(earth,0,q,640,h,snap(x),y,640,h);
   for(let n=Math.floor((D-600)/LAP);n*LAP<D+900;n++)for(const e of [CA,CB]){const x0=HX+(n*LAP+e-D)*ky,x1=x0+CORNER*ky;if(x1<xl||x0>xr)continue;const l=Math.max(xl,x0),r=Math.min(xr,x1);for(let x=l-mod(l-off,640);x<r;x+=640){const p=Math.max(x,l),s=Math.min(x+640,r);if(s>p)c.drawImage(cor,p-x,q,s-p,h,p,y,s-p,h);}R(c,x0-1.5,y,3,h,'#5a3a22');R(c,x1-1.5,y,3,h,'#5a3a22');}
   for(let n=0;n<=LAPS;n++){const x=HX+(n*LAP+LONG-D)*ky;if(x>xl-12&&x<xr+12&&y<Y1+4){R(c,x-5,y,10,h,(q/h)%2?'#f4eedd':'#e4dcc0');}}
   }
  /* the two worn lines between the lanes: tufts and stones, so the lanes can be seen at any speed */
  for(const l of [0.5,1.5]){const y=Math.round(this.laneY(l))-1,ky=this.kOf(y),gap=46,o=HX-D*ky;for(let i=Math.floor((xl-o)/gap)-1;i*gap+o<xr+gap;i++){const x=snap(i*gap+o);R(c,x,y+1.5,24,2,'#7f5a34');R(c,x,y-0.5,24,2,'#fbf0cc');}}
  /* the shade of the rail */c.globalAlpha=0.16;R(c,xl,Y0,this.W,6,'#3a2010');c.globalAlpha=1;};
 /* the people behind the rail: they jump up when the chariots come by */
 g.people=function(c,t,k,B){const im=pic(I('crowd')),him=pic(HIM);if(!im)return;const D=this.me.d,HX=this.HX,o=HX-D*k,gap=27,y=this.Y0-14,hot=this.wave>0||this.ph==='grid'&&this.pt>2.6;
  for(let i=Math.floor((this.xl-30-o)/gap);i*gap+o<this.xr+30;i++){const h=mod(Math.sin(i*127.1)*43758.5,1),d=i*gap/k;if(!this.wallAt(d-70)||!this.wallAt(d+70)||h<0.16)continue;const x=i*gap+o+(h*9-4),who=Math.floor(mod(h*97,10)),near=Math.abs(x-HX-60)<190||hot,wild=near||mod(h*31,1)<0.3,up=near?Math.abs(Math.sin(t*9+i*1.7))*5:wild?Math.abs(Math.sin(t*6+i))*2.5:0,fr=wild?2+(Math.floor(t*7+h*9)&1):0;
   const xx=snap(x-24),yy=snap(y-72-up+(i%2?0:3));if(h*13%1<0.5)c.drawImage(im,who*48,fr*72,48,72,xx,yy,48,72);else{c.save();c.translate(xx+48,yy);c.scale(-1,1);c.drawImage(im,who*48,fr*72,48,72,0,0,48,72);c.restore();}}
  /* Daniel stands by the drum at the line */
  const dr=pic(I('posts'));for(let n=0;n<=LAPS;n++){const x=o+(n*LAP+LONG+36)*k;if(x<this.xl-120||x>this.xr+60)continue;if(dr)c.drawImage(dr,100,56,106,112,snap(x-18),this.Y0-94,80,84);if(him)c.drawImage(him,(Math.floor(t*6)%2)*48,0,48,64,snap(x+52),snap(y-64-Math.abs(Math.sin(t*8))*(near(this,n)?6:2)),48,64);if(this.hitDrum>0){c.globalAlpha=this.hitDrum*4;c.strokeStyle='#fff4dc';c.lineWidth=2;c.beginPath();c.arc(x+16,this.Y0-62,34+(0.2-this.hitDrum)*90,0,7);c.stroke();c.lineWidth=1;c.globalAlpha=1;}}};
 const near=(g,n)=>Math.abs(n*LAP-g.me.d)<500;

 /* ================= drawing: a chariot, from the far side to the near side ================= */
 g.car=function(c,o,t){const T=TEAM[o.i],y=Math.round(this.laneY(o.L)*2)/2,x=snap(this.X(o.d,y));if(x<this.xl-150||x>this.xr+60)return;const hs=pic(I('horses')),cs=pic(I('cars')),ds=pic(I('drivers'));if(!hs||!cs||!ds)return;
  const run=o.v>22,shake=run?Math.sin(t*41+o.i)*Math.min(1,o.v/300)*0.7:0,wob=o.wob>0?Math.sin(o.wob*46)*2.4:0,tl=Math.min(1.15,o.tilt),fall=o.out?(o.fall<0.7?Math.pow(o.fall/0.7,2):1-Math.sin((o.fall-0.7)/0.3*Math.PI)*0.18):0,up=o.hop+tl*25,body=-(o.hop*0.6+tl*13)*(1-fall)+fall*19+shake,rot=-tl*0.1-(o.out?fall*0.1:0)+(o.hop>0?-0.03:0),dy=(o.to-o.L)*3;
  /* shadows */c.globalAlpha=0.3;c.fillStyle='#2a1206';c.beginPath();c.ellipse(x+2,y+1,30,5,0,0,7);c.fill();c.beginPath();c.ellipse(x+68,y,46,5,0,0,7);c.fill();c.globalAlpha=1;
  const horse=(row,dx,yy,p)=>{const f=run?Math.floor(p*10)%10:10,b=run?-3.4*Math.sin(TAU*(f/10+0.1))*0.78:0,pit=run?2.3*Math.sin(TAU*(f/10-0.05)):0;c.drawImage(hs,f*FW,row*FH,FW,FH,snap(x+dx),snap(yy-80),FW,FH);return [x+dx+94,yy-54+b-pit,x+dx+76,yy-50+b];};
  const lift=o.hit>0.35?Math.sin((o.hit-0.35)/0.35*Math.PI)*9:0,nose=horse(T.far,19,y-7+dy-lift,(o.ph+0.34)%1);
  /* on one wheel: the far one stays on the ground, and an axle runs up to the near one */const one=tl>0.12;if(one){c.save();c.translate(x+7,y-23);c.save();if(o.v>150)c.rotate(o.turn*1.7);c.drawImage(cs,(o.v>150?5:2)*CW+11,T.row*CHH+21,38,38,-17,-17,34,34);c.restore();c.globalAlpha=0.38;c.fillStyle='#2a1206';c.beginPath();c.arc(0,0,16.5,0,7);c.fill();c.globalAlpha=1;if(!o.out)for(const [w,cc] of [[7,INK],[4,'#8a5a34']]){c.strokeStyle=cc;c.lineWidth=w;c.beginPath();c.moveTo(0,0);c.lineTo(-7,4-up);c.stroke();}c.lineWidth=1;c.restore();}
  c.save();c.translate(x,y-19+body);c.rotate(rot);/* the back of the box, the pole */c.drawImage(cs,0,T.row*CHH,CW,one?36:CHH,-30,-40,CW,one?36:CHH);
  /* who drives */
  const k=0.375,win=o.mood===3||o.i&&o.done&&this.order[0]===o,cell=o.i?(win?T.up:T.dr):o.mood===3?2:o.mood===2?3:o.mood>0||o.tilt>0.45?1:0,lean=clamp((o.v-250)/900,-0.06,0.12)+(win?Math.sin(t*9)*0.05:0)+tl*0.34*(1-fall)+o.lean*0.07;
  const fx=-3,fy=2;c.save();c.translate(fx,fy);c.rotate(lean);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';const bob=win?-Math.abs(Math.sin(t*9))*4:run?Math.sin(o.ph*TAU*2)*0.8:0;c.drawImage(ds,cell%5*DW,Math.floor(cell/5)*DH,DW,DH,-85*k,-(470*0.667)*k+bob,DW*k,DH*k);c.imageSmoothingEnabled=false;
  const m=c.getTransform();c.restore();
  c.drawImage(cs,CW,T.row*CHH,CW,CHH,-30,-40,CW,CHH);c.restore();
  /* the near wheel: it leaves the ground when she is too fast */
  if(!o.out){const wf=o.v>150?5:2+Math.floor(o.turn/(TAU/48))%3;c.save();c.translate(x,y-19-up+shake*0.4);if(o.v>150)c.rotate(o.turn*1.7);if(tl>0.2)c.transform(1,0,0,1-tl*0.2,0,0);c.drawImage(cs,wf*CW+11,T.row*CHH+21,38,38,-19,-19,38,38);c.restore();}
  const bit=horse(T.near,11,y+2+dy*1.3-lift,o.ph);
  /* the yoke, the band on his chest, the reins */
  const line=(pts,w,col)=>{c.strokeStyle=INK;c.lineWidth=w+1.6;c.beginPath();c.moveTo(pts[0],pts[1]);c.quadraticCurveTo(pts[2],pts[3],pts[4],pts[5]);c.stroke();c.strokeStyle=col;c.lineWidth=w;c.stroke();};c.lineCap='round';
  line([bit[2]-3,bit[3]-4,bit[2]+12,bit[3]+12,bit[2]+8,bit[3]+25],2.2,T.c);line([bit[2]+7,bit[3]+20,x+60,y-34+wob,x+26,y-24+body],1.5,'#6e452c');
  if(!win){const q=c.getTransform().inverse().multiply(m),hx=(202-85)*k,hy=(-470*0.667+206)*k,ax=q.a*hx+q.c*hy+q.e,ay=q.b*hx+q.d*hy+q.f,s=6+3*Math.sin(o.ph*TAU);c.lineWidth=2.6;c.strokeStyle=INK;for(const e of [nose,bit]){c.beginPath();c.moveTo(ax,ay);c.quadraticCurveTo((ax+e[0])/2,Math.max(ay,e[1])+s-4,e[0],e[1]);c.stroke();}c.lineWidth=1.2;c.strokeStyle='#d8a470';for(const e of [nose,bit]){c.beginPath();c.moveTo(ax,ay);c.quadraticCurveTo((ax+e[0])/2,Math.max(ay,e[1])+s-4,e[0],e[1]);c.stroke();}}
  c.lineCap='butt';c.lineWidth=1;
  /* a ribbon of her team flies behind the box */
  const rx=x-22,ry=y-46+body-tl*3,w=clamp(o.v/330,0.12,1.1);for(const [ox,cc] of [[1,INK],[0,0]])for(let i=0;i<13;i++){const px=rx-i*2.6*w,py=ry+i*2.2*(1-w)+Math.sin(t*15-i*0.55+o.i)*i*0.28*w;if(ox)R(c,px-1,py-1.5,4.6,6-i*0.12,INK);else R(c,px,py-0.5,2.8,4-i*0.14,i%4===3?T.l:T.c);}
  if(o===this.me&&this.wet>0)for(let i=0;i<4;i++)R(c,x-14+i*9,y-70+((t*60+i*17)%34),2,4,'#9ec4c8');
  /* an arrow over her for the first moments, so she knows which one is hers */
  if(!o.i&&(this.ph==='grid'||this.ph==='race'&&this.pt<2.2)){const ay=y-140+Math.sin(t*6)*3;for(let i=0;i<9;i++)R(c,x-13+i+4,ay+i,18-i*2,1.2,INK);for(let i=0;i<7;i++)R(c,x-10+i+4,ay+1+i,12-i*1.72,1.1,GOLD);}};

 /* the wheel that came off: it rolls on alone, slows down and lies down */
 g.loose=function(c){const w=this.wh,cs=pic(I('cars'));if(!w||!cs)return;const y=this.laneY(w.L)+3,x=this.X(w.d,y),q=w.t*w.t;S.blob(c,x,y,16,0.3);c.save();c.translate(snap(x),y-w.h-19*(1-q)-6*q);c.rotate(q*0.12);c.scale(1,1-q*0.66);c.rotate(w.r*(w.v>150?1.7:1));c.drawImage(cs,(w.v>150?5:2)*CW+11,21,38,38,-19,-19,38,38);c.restore();};

 /* ================= drawing: things on the track, everything in its place ================= */
 g.thing=function(c,o,t){const im=pic(I('things')),l=o.L==null?o.l:o.L,y=this.laneY(l),x=this.X(o.d,y);if(!im||x<this.xl-60||x>this.xr+60)return;let f=o.k==='bale'?(o.done?1:0):o.k==='pud'?2:3+(Math.floor(t*9)&1);if(o.fly!=null&&o.fly<1.3)f=5+(Math.floor(t*14)&1);if(o.k!=='pud'){S.blob(c,x,y,o.k==='hen'?14:34,0.28);}if(o.k==='hen'&&o.done&&o.fly==null)return;
  if(o.k==='hen'){c.save();c.translate(snap(x),snap(y-(o.fy||0)));c.scale(o.fly!=null?1.1:-1.1,1.1);c.drawImage(im,f*80,0,80,72,-40,-68,80,72);c.restore();}else c.drawImage(im,f*80,0,80,72,snap(x-40),snap(y-(o.k==='pud'?59:66)),80,72);};
 g.streamer=function(c,x,y,t,n,w,cols){for(const o of [1,0])for(let i=0;i<n;i++){const px=x-i*3,py=y+Math.sin(t*8-i*0.42)*i*0.32+i*0.34;if(o)R(c,px-1.2,py-1.2,5.2,w+2.4,INK);else{R(c,px,py,3.2,w,cols[Math.floor(i/3)%2]);R(c,px,py,3.2,1.6,cols[2]);}}};
 g.post=function(c,d,y,which,t){const im=pic(I('posts')),x=this.X(d,y);if(!im||x<this.xl-90||x>this.xr+90)return;S.blob(c,x,y,13,0.3);if(which==='corner')this.streamer(c,x-7,y-140,t,20,9,['#d2483c','#a3241f','#f08a6a']);c.drawImage(im,which==='corner'?0:50,0,40,170,snap(x-20),snap(y-164),40,170);};
 /* the finish: two tall posts and a rope of small flags over the track */
 g.flags=function(c,d,t){const y0=this.Y0-2,y1=this.Y1+7,x0=this.X(d,y0),x1=this.X(d,y1);if(Math.max(x0,x1)<this.xl-60||Math.min(x0,x1)>this.xr+60)return;const a=[x0,y0-150],b=[x1,y1-150],n=15,q=i=>{const f=i/n;return [mix(a[0],b[0],f)+Math.sin(f*Math.PI)*-10,mix(a[1],b[1],f)+Math.sin(f*Math.PI)*16];};
  c.strokeStyle=INK;c.lineWidth=2;c.beginPath();for(let i=0;i<=n;i++){const p=q(i);i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]);}c.stroke();c.lineWidth=1;for(let i=1;i<n;i++){const p=q(i),w=Math.sin(t*9+i)*2,cc=['#d2483c','#e8bc42','#3a72a8','#3f7a5c'][i%4];for(let j=0;j<10;j++){const s=9-j*0.85;R(c,p[0]-s/2-1+w*j/10-j*0.6,p[1]+j,s+2,1.2,INK);if(j<9)R(c,p[0]-s/2+w*j/10-j*0.6,p[1]+j,s,1.2,cc);}}};
 g.draw=function(c,t){this.HX=132-this.cam*30;this.world(c,t);const D=this.me.d,list=[];
  for(const u of this.dust)u.x=this.X(u.d,u.y);
  for(let n=Math.floor((D-900)/LAP);n*LAP<D+1300;n++)for(const e of [CA,CB])list.push([this.Y0+4,()=>this.post(c,n*LAP+e-40,this.Y0+4,'corner',t)]);
  for(let n=0;n<=LAPS;n++){const d=n*LAP+LONG;if(Math.abs(d-D)>1000)continue;list.push([this.Y0-2,()=>this.post(c,d,this.Y0-2,'end',t)],[this.Y1+6,()=>{this.flags(c,d,t);this.post(c,d,this.Y1+7,'end',t);}]);}
  for(const o of this.obs)if(Math.abs(o.d-D)<1000)list.push([o.k==='pud'?this.Y0+1:this.laneY(o.L==null?o.l:o.L)+(o.done&&o.k==='bale'?-20:0),()=>this.thing(c,o,t)]);
  if(this.wh)list.push([this.laneY(this.wh.L)+3,()=>this.loose(c)]);
  for(const o of this.all())list.push([this.laneY(o.L)+(o.i?0:0.5),()=>this.car(c,o,t)]);
  for(const u of this.dust)list.push([u.y+(u.r>5?1.5:-1),()=>{const z=u.t/u.m;c.globalAlpha=0.62*(1-z);c.fillStyle=u.c;const r=u.r*(0.7+z*1.2);c.beginPath();c.arc(u.x,u.y-u.h,r,0,7);c.arc(u.x+r*0.9,u.y-u.h-r*0.3,r*0.66,0,7);c.fill();c.globalAlpha=1;}]);
  list.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]());
  for(const b of this.bits)R(c,Math.round(b.x),Math.round(b.y),b.w,b.r,b.c);
  /* our side: grass, and reeds that rush by */
  const gr=pic(I('grass')),re=pic(I('reeds')),HX=this.HX;if(gr)this.strip(c,gr,HX-D*1.16,this.Y1-14,this.xl,this.xr);
  if(re){const kk=1.5,o=HX-D*kk;for(let i=Math.floor((this.xl-140-o)/930);i*930+o<this.xr;i++){const x=i*930+o+mod(i*377,400);c.drawImage(re,snap(x),this.H-46-Math.round((this.H-this.Y1)*0.25),130,86);}}
  if(this.lines.length){c.globalAlpha=0.34;for(const l of this.lines)R(c,Math.round(l.x),Math.round(l.y),l.w,1.5,'#fffaf0');c.globalAlpha=1;}
  if(this.snap===1){this.snap=2;this.photo(c);}
  this.signs(c,t);
  if(this.ph==='grid'&&this.pt>1&&this.count>0&&this.count<4){const z=1+Math.max(0,this.hitDrum||0)*2;c.save();c.translate(320,this.Y0-34);c.scale(z,z);step(c,-24,-24,48,48,INK);step(c,-22,-22,44,44,'#f3e2b4');step(c,-19,-19,38,38,'#fff4dc');text(c,String(this.count),0,1,34,'#b2191b','center','J');c.restore();}
  if(this.ph==='end')this.big(c,this.place===1?'First!':this.place===2?'Second!':this.place===3?'Third!':'Home!',this.place===1?GOLD:'#fff4dc');else if(this.lapT>0)this.big(c,this.lapWas===2?'Last lap!':'Lap 2',GOLD);
  this.host(c,t);if(this.auto.down||this.rt.turn&&this.rt.turn.demo)if(this.rt.isAuto()&&!this.rt.auto)S.hand(c,this.auto.x,this.auto.y,this.auto.down);
  if(this.hitDrum>0)this.hitDrum-=1/60;if(this.lapT>0)this.lapT-=1/60;};
 g.big=function(c,s,col){const y=this.Y0-54,w=textW(c,s,34,'J')+34;wood(c,330-w/2,y-20,w,42);text(c,s,330,y+0.5,34,col,'center','J');};
 g.photo=function(c){try{const v=this.rt.vw,m=this.me,out=this.ph==='tip',w=406,h=125,gy=this.laneY(m.L),y=clamp(gy-114,0,this.H-h),x0=clamp(this.X(m.d,gy)-(out?96:120),this.xl,this.xr-w),cv=document.createElement('canvas');cv.width=1120;cv.height=344;cv.getContext('2d').drawImage(c.canvas,(v.l+x0)*v.S,y*v.S,w*v.S,h*v.S,0,0,1120,344);this.shot=cv;}catch(e){this.shot=document.createElement('canvas');}};

 /* ================= signs, the man's words, the top bar, the card ================= */
 /* what is coming: a corner (slow down: red while she is too fast, green when it's fine), and what lies on each lane */
 g.signs=function(c,t){if(!live()||this.ph==='grid')return;const m=this.me,top=this.top||340,d=toCorner(m.d+30),inC=cornerAt(m.d+30),y=44+this.rt.vw.top;
  if(inC||d<760||this.sign>0){const fast=m.v>top*SAFE*1.08,close=inC||d<330,x=586,q=fast&&close?Math.sin(t*22)*1.5:0,col=fast?(close?'#cf3a30':'#e8a030'):'#2f9e68';panel(c,x-26+q,y,52,46,col,{lip:'rgba(255,255,255,0.55)',foot:'rgba(0,0,0,0.28)'});c.lineCap='butt';for(const [w,cc] of [[9,INK],[5,'#fff']]){c.strokeStyle=cc;c.lineWidth=w;c.beginPath();c.moveTo(x-15+q,y+34);c.lineTo(x-4+q,y+34);c.quadraticCurveTo(x+9+q,y+34,x+9+q,y+20);c.stroke();c.fillStyle=cc;const e=w>5?2.5:0;c.beginPath();c.moveTo(x-1-e+q,y+21+e*0.6);c.lineTo(x+19+e+q,y+21+e*0.6);c.lineTo(x+9+q,y+8-e);c.fill();}c.lineWidth=1;}
  const im=pic(I('things'));if(im)for(const o of this.obs){if(o.done)continue;const l=o.L==null?o.l:clamp(Math.round(o.L-0.5),0,2),yy=this.laneY(l),x=this.X(o.d,yy);if(x<this.xr+30||x>this.xr+m.v*0.95||(o.k==='pud'&&o.w0))continue;const b=Math.sin(t*10)*2;panel(c,596+b,yy-33,38,30,'#fff4dc');const f=o.k==='bale'?0:o.k==='pud'?2:3;c.imageSmoothingEnabled=true;c.drawImage(im,f*80,f===2?40:22,80,f===2?32:50,600+b,yy-(f===2?25:29),30,f===2?12:19);c.imageSmoothingEnabled=false;}};
 g.host=function(c,t){if(!this.talk||this.rt.state!=='play')return;const s=SAY[this.talk.k],y=40+this.rt.vw.top,w=textW(c,s,14)+58,im=pic(FACE);panel(c,6,y,w,34,'#fff4dc');if(im){c.save();c.beginPath();c.rect(8,y+2,34,28);c.clip();S.cover(c,im,9,y+1,32,32);c.restore();}text(c,s,46,y+16,14,INK);};
 const wheel=(c,x,y,on)=>{const im=pic(I('cars'));if(!im)return;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';if(!on)c.globalAlpha=0.22;c.drawImage(im,2*CW+11,21,38,38,x,y,18,18);c.globalAlpha=1;c.imageSmoothingEnabled=false;if(!on){c.lineCap='round';for(const [w,cc] of [[4.5,INK],[2.2,'#ff8a75']]){c.strokeStyle=cc;c.lineWidth=w;c.beginPath();c.moveTo(x+4,y+4);c.lineTo(x+14,y+14);c.moveTo(x+14,y+4);c.lineTo(x+4,y+14);c.stroke();}c.lineCap='butt';c.lineWidth=1;}};
 g.hud=function(c,rt,runner){const v=rt.vw,y=5+v.top;c.save();c.beginPath();c.rect(492,0,200+v.r,60+v.top);c.clip();runner(c,rt);c.restore();
  const p=this.place;if(this.wasP!==p){this.wasP=p;this.hopT=rt.t;}const z=Math.max(0,0.3-(rt.t-(this.hopT==null?-9:this.hopT)))*10,race=this.ph!=='demo'&&this.ph!=='grid'&&this.ph!=='tip';
  wood(c,6,y,58,28);text(c,race?['','1st','2nd','3rd','4th'][p]:'-',35,y+13.5-z,21,p===1?'#ffd43b':'#fff','center','J');
  wood(c,68,y,68,28);for(let i=0;i<3;i++)wheel(c,73+i*20,y+4+(this.lost>0&&i===3-this.lifts?Math.sin(this.lost*50)*2:0),i<3-this.lifts);
  /* the three laps as one long road, the corners on it, and everybody's place */
  wood(c,140,y,346,28);const x0=152,w=318,X=d=>x0+clamp(d/(LAPS*LAP),0,1)*w;R(c,x0-3,y+15,w+6,7,INK);R(c,x0-2,y+16,w+4,5,'#e4bf86');for(let n=0;n<LAPS;n++)for(const e of [CA,CB])R(c,X(n*LAP+e),y+16,X(CORNER)-x0+1,5,'#8a5a32');for(let n=0;n<=LAPS;n++){const x=X(n*LAP);R(c,x-1.5,y+4,3,19,INK);R(c,x-0.5,y+5,1.2,17,'#f4eedd');if(n)for(let i=0;i<5;i++)R(c,x+1.5,y+4+i,8-i*1.6,1,i?'#d2483c':'#f08a6a');}
  const dot=(d,col,me)=>{const x=X(Math.max(0,d)),r=me?5.6:4,yy=y+(me?18:18);c.fillStyle=INK;c.beginPath();c.arc(x,yy,r+1.4,0,7);c.fill();c.fillStyle=col;c.beginPath();c.arc(x,yy,r,0,7);c.fill();if(me){c.fillStyle='#fff4dc';c.beginPath();c.arc(x,yy,2,0,7);c.fill();}};this.riv.slice().sort((a,b)=>a.d-b.d).forEach(r=>dot(r.d,TEAM[r.i].c));dot(this.me.d,TEAM[0].c,true);};
 g.result=function(c){const rt=this.rt,r=rt.res||rt.makeResult(false),b=rt.resultButtons(),k=L.keysHints(),t=rt.t,on=Math.sin(t*4)>0.6&&rt.stateT>=0.8;
  wood(c,37,3,246,176);panel(c,42,24,236,150,'#fff4dc',{flat:1});text(c,r.text||'Good try!',160,14.5,16,'#ffe08a','center','J');
  R(c,47,29,226,71,INK);if(this.shot&&this.shot.width===1120){c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(this.shot,48,30,224,69);c.imageSmoothingEnabled=false;}else R(c,48,30,224,69,'#d6b37f');
  text(c,r.points!=null?r.points.toFixed(1)+' seconds':this.lifts>2?'Let go in the corners!':['','','Only one was faster!','Only two were faster!','Hold on longer next time!'][this.place]||'',160,110,17,INK,'center','J');if(r.best!=null)text(c,r.newBest&&r.won?'Your best so far!':'Best: '+r.best.toFixed(1)+' seconds',160,123,11,r.newBest&&r.won?'#2f8f73':'#6b5a45','center');
  if(r.coins){P.coin(c,143,130);text(c,'+'+r.coins,158,136,16,'#8a5a32','left','J');}
  const btn=(q,s,main,sel)=>{panel(c,q.x,q.y,q.w,q.h,main?(on?'#3aa587':P.TEAL):P.CREAM,main?{lip:'#8fdcc0',foot:'#1c5c49'}:{});text(c,s,q.x+q.w/2-(main&&k?8:0),q.y+q.h/2-0.8,main?14:11,main?'#fff':INK,'center',main?'J':0);if(main&&k){step(c,q.x+q.w-20,q.y+4,12,q.h-9,INK);step(c,q.x+q.w-19,q.y+5,10,q.h-11,P.CREAM);text(c,'E',q.x+q.w-14,q.y+q.h/2-0.8,11,INK,'center','J');}if(sel){c.strokeStyle=GOLD;c.lineWidth=2;c.strokeRect(q.x-2,q.y-2,q.w+4,q.h+4);c.lineWidth=1;}};
  btn(b.again,'Again',false,k&&rt.resultSel===0);btn(b.go,'Go on',true,k&&rt.resultSel===1);};

 /* everything the charioteer can say, for the recordings */
 g.allLines=function(){return Object.values(SAY).map(s=>[MAN,s]);};
 return g;
});
})();
