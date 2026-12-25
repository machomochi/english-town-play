/* EnglishTown fun break: The Top Oranges (September, the near orchard on Kite Hill, with the orange farmer). Chloe sits on Daniel's
   shoulders with a long bamboo pole, and Little Chloe runs about under the tree with the basket on her head.
   How it plays, one thumb: touch an orange and the pole swings to it; let go and it falls. (Or hold, move the pole about, and let go.)
     - Only the orange ones: a green one is sour, and Little Chloe stands still and makes a face.
     - She can only be in one place at a time: she runs to the orange that lands first. Far apart and too fast, and one goes splat.
     - The big ones at the very top are the sweet ones and count two. Some shake and fall by themselves: hold the pole over one, and
       Little Chloe is there in time.
     - A magpie comes for a ripe one. Poke it with the pole, or it flies away with the orange (poking it is worth one).
     - The wind comes through the tree and everything swings.
   Fifty seconds, and the tree gets quicker all the time. The score is the oranges in the crates. No English test, no hearts (fun.js).
   Pictures: kh-toporanges-back, -crown, -trunk, -kit (tools/draft/september/toporanges_kit.py). Units: art pixels of the 640-wide view.
   Parts of this file: numbers, a round, the oranges, the bird, the pole, Little Chloe, time, self-play, drawing, the bar and the last card.
   Needs minigames.js, parts.js, stage.js and fun.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage||!MiniGames.fun)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,wood,INK,GOLD}=P;
const W='assets/world/',H='assets/characters/',A=W+'kh-toporanges-',BACK=A+'back.png',CROWN=A+'crown.png',TRUNK=A+'trunk.png',KIT=A+'kit.png',CRATE=W+'prop-kh-crate.png';
const FARMER='khfarmer',GIRL='khgirl',HIM='bf';
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k);},rnd=(a,b)=>a+Math.random()*(b-a),px=Math.round;

/* ---------- numbers ---------- */
/* a level: how fast the tree lives, how many hang at once, seconds between birds and between winds, what a good round is */
const LV=[null,{sp:1,n:8,bird:[9,13],wind:[13,17],need:20},{sp:1.18,n:9,bird:[7,10],wind:[10,14],need:30},{sp:1.36,n:10,bird:[5,8],wind:[8,11],need:40}];
const TIME=50,GRAV=430,POLE=640,RUN=178,CATCH=22;
/* where oranges hang, in the painting; the last five are the sweet ones at the top */
const SPOT=[[114,98],[160,116],[206,96],[252,76],[300,78],[350,77],[398,101],[446,116],[494,92],[544,100],[182,72,1],[262,54,1],[338,52,1],[416,60,1],[500,58,1]];
/* the kit: x, y, w, h */
const OR=[[0,0,23,28],[32,0,23,28],[64,0,23,28],[96,0,27,32]],SPLAT=[130,10,26,7],BIRD={sit:[160,16],peck:[192,14],up:[224,13],down:[256,12]},BASK=[300,0,43,16];
/* no "tomorrow" on the last day: she goes home on the evening train (story.md, day 30) */
const lastDay=ctx=>{let d=ctx&&+ctx.day||0;try{const s=window.ET&&ET.S&&ET.S();if(!d&&s&&!window.PRACTICE)d=s.day|0;}catch(e){}return d>=30;};
const SAY={start:[GIRL,"I've got the basket! Go!"],how:[FARMER,'Only the orange ones. The sweet ones are at the top.'],
 sour:[[GIRL,"Yuck! It's sour!"],[GIRL,'Green! Not that one!'],[GIRL,'My face hurts.']],late:[[GIRL,'Wait! I only have two legs!'],[GIRL,"Too far! I'm small!"],[GIRL,'Oops. Orange juice!']],
 ow:[[HIM,'Ow! My head!'],[HIM,'Was that an orange?'],[HIM,'Ow! That one was sweet.']],bird:[[FARMER,'That bird again! Stop it!'],[FARMER,'Hey! Those are my oranges!']],
 shoo:[[GIRL,'Bye-bye, bird!'],[FARMER,'Ha! Go and buy your own!']],stolen:[[FARMER,'He never pays!'],[GIRL,'The bird has a big bag, too!']],wind:[[HIM,'Whoa! Hold on!'],[HIM,'The tree is dancing!']],top:[[GIRL,'A big one!'],[GIRL,'This one smells so good!']],
 half:[HIM,"I can't see a thing. Are we winning?"],win:[[FARMER,"Look at that! You're faster than my ladder!"],[FARMER,'So many! Can you come again tomorrow?']],lose:[[FARMER,'Not bad. The bird did better.'],[FARMER,'A good start! The tree is still full.']],last:[[GIRL,'I only ate three.'],[HIM,'Can I look up now?']]};

MiniGames.titles.toporanges='The Top Oranges';
MiniGames.register('toporanges',function(){
 const g={view:{minH:288},voice:FARMER,controls:'tap',capX:392,cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:'THE TOP ORANGES',card:{host:'Orange farmer',face:H+'face-jo.png',goal:'Touch a ripe orange, then let go. Watch the bird!'}};
 g.LV=LV;
 g.makeWords=function(list,ctx,opts){this.level=clamp((opts&&opts.level)|0||1,1,3);this.lastDay=lastDay(ctx);return [];};

 /* ---------- a round ---------- */
 g.init=function(rt){
  this.rt=rt;MiniGames.fun(rt,this,{better:'more',unit:s=>s+(s===1?' orange':' oranges')});this.frame(rt);
  S.preload([BACK,CROWN,TRUNK,KIT,CRATE,H+'face-jo.png',H+'char-kh-girl-walk.png'].concat(S.hostPics('jo'),S.hostPics('kh-girl')));
  this.fin=new S.Finger(this);this.lv=LV[this.level];this.time=TIME;this.score=0;this.n=0;this.row=0;this.ph='play';this.t0=0;this.talk=null;this.quiet=2;this.pops=[];this.splats=[];this.toss=[];this.leaves=[];this.bird=null;this.birdT=rnd(6,9);this.wind=0;this.windT=rnd(9,12);this.windOn=0;
  this.fing=null;this.aim=null;this.job=null;this.used=false;this.idle=0;this.inB=0;this.crates=0;this.halfSaid=false;this.act=0;this.cool=0;this.hopP=0;
  this.pair={x:250,row:0,d:0,moving:0};this.lc={x:320,v:0,row:0,d:0,stun:0,hop:0,moving:0};this.tip={x:300,y:150};
  if(rt.vw)this.onView(rt.vw);
  this.or=[];const first=shuffle([1,3,5,7,9]).slice(0,3),all=shuffle(SPOT.map((s,i)=>i).filter(i=>first.indexOf(i)<0));first.concat(all.slice(0,this.lv.n-3)).forEach((i,k)=>this.grow(i,k<3?'ripe':k<5?'green':null));};
 g.begin=function(){this.say(SAY.start,2.2,1);};
 g.onView=function(v){const h=Math.round(v.H-(v.bot||0)),more=Math.max(0,h-295);this.h=h;this.dy=S.shift(this.rt,65);this.cy=px(more*0.3+(v.top||0)*0.6);this.gy=h<=360?h-9:px(351+(h-360)*0.45);this.py=this.gy-15;if(this.tip&&this.tip.y<60)this.tip.y=150;};
 /* the runner's bar shows hearts and its result card is small: a fun break on a full screen draws its own (as Skipping Stones) */
 g.frame=function(rt){const pr=Object.getPrototypeOf(rt),me=this;rt.drawView=function(){const o=P.hud;P.hud=(c,r)=>me.hud(c,r,o);try{pr.drawView.call(this);}finally{P.hud=o;}};rt.drawResult=c=>me.result(c);rt.plan=()=>({n:TIME,done:Math.min(TIME,Math.floor(TIME-me.time)),open:0});};
 g.speed=function(){return this.lv.sp*(1+0.65*(1-this.time/TIME));};
 /* one short line at a time; must: it cuts in */
 g.say=function(l,len,must){if(!must&&(this.talk||this.quiet>0))return;if(Array.isArray(l[0]))l=pick(l);this.talk={who:l[0],s:l[1],t:len||clamp(0.9+l[1].length*0.04,1.4,2.8)};this.quiet=1.6;S.speak(this.rt,[l]);};
 g.onHear=function(){this.say(this.talk?[this.talk.who,this.talk.s]:SAY.how,2.6,1);};
 g.onHint=function(){this.glow=3;this.say(SAY.how,2.8,1);};
 g.pop=function(s,x,y,col){this.pops.push({s,x,y,t:0,col:col||'#ffe08a'});if(this.pops.length>12)this.pops.shift();};

 /* ---------- the oranges ---------- */
 g.grow=function(i,st){const s=SPOT[i],o={i,ax:s[0],ay:s[1],top:!!s[2],st:st||'green',k:0,ph:Math.random()*6,t:0,sh:0,vx:0};o.life=this.span(o);if(!st)o.t=rnd(0,o.life*0.6);else if(st==='ripe')o.t=rnd(0,0.6);this.or.push(o);this.at(o,0);return o;};
 g.span=function(o){const q=this.speed();return o.st==='green'?rnd(2.2,4.6)/q:o.st==='mid'?0.8/q:(o.top?rnd(4,5.5):rnd(5,7.5))/q;};
 g.hang=function(o){return o.st==='green'||o.st==='mid'||o.st==='ripe';};
 g.at=function(o,t){const a=(o.top?3.5:2)+this.wind*(o.top?22:15),w=1.5+this.wind*1.1;o.x=o.ax+Math.sin(t*w+o.ph*0.35+o.ax*0.012)*a;o.y=o.ay+this.cy+Math.abs(Math.sin(t*w*0.5+o.ph))*1.5+(o.sh>0?Math.sin(t*45)*1.6:0);};
 g.drop=function(o,own){o.st='fall';o.ripe=o.was!=='green'&&o.was!=='mid';o.vy=20;o.vx=Math.cos(this.rt.t*(1.5+this.wind*1.1)+o.ph*0.35+o.ax*0.012)*this.wind*26;o.own=own;o.rot=0;for(let i=0;i<4;i++)this.leaf(o.x+rnd(-10,10),o.y-12);};
 g.leaf=function(x,y,w){if(this.leaves.length<50)this.leaves.push({x,y,vx:w?rnd(130,260):rnd(-18,18),vy:rnd(18,46),t:0,l:rnd(1,2.4),p:Math.random()*6,c:pick(['#5f9a36','#41752a','#8cc24a'])});};
 g.time2=function(o,y){const d=y-o.y;return d<=0?0:(-o.vy+Math.sqrt(o.vy*o.vy+2*GRAV*d))/GRAV;};
 g.rim=function(){return this.gy-58;};
 g.oranges=function(dt){
  const t=this.rt.t,q=this.lv;
  for(const o of this.or){
   if(this.hang(o)){o.k=Math.min(1,o.k+dt*3);if(o.eat)continue;o.t+=dt;this.at(o,t);
    if(o.st==='green'&&o.t>=o.life){o.st='mid';o.t=0;o.life=this.span(o);}else if(o.st==='mid'&&o.t>=o.life){o.st='ripe';o.t=0;o.life=this.span(o);o.pop=0.3;}
    else if(o.st==='ripe'&&o.t>=o.life){o.sh+=dt;if(o.sh>0.9&&this.ph==='play'){o.was='ripe';this.drop(o,true);Sound.tone(300,0.06,'triangle',0.05,180);}}
    if(o.pop>0)o.pop-=dt;continue;}
   if(o.st!=='fall')continue;
   const y0=o.y;o.vy+=GRAV*dt;o.y+=o.vy*dt;o.x+=o.vx*dt;o.rot+=dt*4;
   /* somebody's head is in the way: Daniel can't see it coming */
   const hy=this.py-70;if(!o.bonk&&y0<hy&&o.y>=hy&&Math.abs(o.x-this.pair.x)<11){o.bonk=1;o.vy=-105;o.vx=(o.x<this.pair.x?-1:1)*rnd(34,52);this.hopP=0.25;Sound.boing();this.say(o.ripe?SAY.ow:SAY.ow.slice(0,2),1.5);continue;}
   const rim=this.rim();if(y0<rim+3&&o.y>=rim+3&&Math.abs(o.x-this.lc.x)<CATCH+(o.top?2:0)&&!(this.lc.stun>0)){this.caught(o);continue;}
   if(o.y>=this.gy-6){o.st='gone';this.splats.push({x:o.x,y:this.gy-2,t:0,g:!o.ripe});Sound.tone(170,0.12,'sawtooth',0.05,70);Sound.tone(90,0.1,'triangle',0.1,50);if(o.ripe){this.row=0;this.say(SAY.late,1.7);}}}
  this.or=this.or.filter(o=>o.st!=='gone');
  /* new ones grow while there is time; there are always one or two to go for */
  if(this.ph==='play'){const n=this.or.filter(o=>this.hang(o)).length;this.grT=(this.grT||0)-dt*this.speed();if(n<q.n&&this.grT<=0){this.grT=rnd(0.45,1.05);const free=SPOT.map((s,i)=>i).filter(i=>!this.or.some(o=>o.i===i&&this.hang(o)));const tops=this.or.filter(o=>o.top&&this.hang(o)).length;const f=free.filter(i=>!SPOT[i][2]||tops<2);if(f.length){const few=this.or.filter(o=>o.st==='ripe').length<2;this.grow(pick(f),few&&Math.random()<0.6?'mid':'green');}}}};
 g.caught=function(o){
  o.st='gone';const l=this.lc,rt=this.rt,y=this.rim()-8;
  if(!o.ripe){l.stun=1.35;this.row=0;this.pop('Sour!',l.x+(this.pair.x>l.x?-26:26),y-14,'#c8f08a');Sound.wrong();this.say(SAY.sour,1.5);return;}
  const v=o.top?2:1;this.score+=v;this.row++;this.inB++;l.hop=0.22;this.pop('+'+v,l.x+(Math.abs(this.pair.x-l.x)<46?(this.pair.x>l.x?-20:20):0),y-12,o.top?'#ffd43b':'#fff6dc');Sound.right(Math.min(9,this.row-1));for(let i=0;i<(o.top?12:6);i++)rt.parts.push(new rt.FX.Px(l.x+rnd(-10,10),y,rnd(-50,50),rnd(-70,-20),0.32,pick(['#ffd43b','#fff','#ffb13c'])));
  if(o.top)this.say(SAY.top,1.4);
  if(this.inB>=5){this.inB=0;this.empty();}};
 /* the basket is full: five oranges fly into a crate */
 g.empty=function(){for(let i=0;i<5;i++)this.toss.push({x:this.lc.x+rnd(-10,10),y:this.rim(),t:-i*0.07,last:i===4});};

 /* ---------- the bird ---------- */
 g.birds=function(dt){
  const b=this.bird,q=this.speed(),X=640+(this.rt.vw?this.rt.vw.r:0)+30;
  if(!b){this.birdT-=dt;if(this.birdT<=0&&this.ph==='play'){const os=this.or.filter(o=>o.st==='ripe'&&!o.sh&&o!==(this.job&&this.job.o)&&o!==this.aim);if(!os.length){this.birdT=0.6;return;}const o=pick(os);this.bird={x:X,y:30+this.cy+rnd(0,40),o,st:'in',t:0,f:1};this.birdT=rnd(this.lv.bird[0],this.lv.bird[1]);[0,0.12].forEach(d=>Sound.tone(1100,0.07,'sawtooth',0.03,760,d));}return;}
  b.t+=dt;const o=b.o;
  if(b.st==='in'){const tx=o.x+13,ty=o.y-13,dx=tx-b.x,dy=ty-b.y,d=Math.hypot(dx,dy),v=210*Math.min(1.5,q);if(!this.hang(o)||o.st!=='ripe'){b.st='off';b.vx=170;b.vy=-90;return;}if(d<5){b.st='eat';b.t=0;o.eat=1;this.say(SAY.bird,1.7);return;}b.x+=dx/d*Math.min(d,v*dt);b.y+=dy/d*Math.min(d,v*dt)+Math.sin(b.t*9)*0.7;}
  else if(b.st==='eat'){this.at(o,this.rt.t);b.x=o.x+13;b.y=o.y-13;if(Math.floor(b.t*4)!==Math.floor((b.t-dt)*4))Sound.tone(900,0.02,'square',0.02);if(!this.hang(o)){b.st='off';b.vx=190;b.vy=-110;return;}if(b.t>2.5/Math.sqrt(q)){b.st='take';b.vx=150;b.vy=-46;o.st='bird';this.row=0;this.say(SAY.stolen,1.7);}}
  else{b.x+=b.vx*dt;b.y+=b.vy*dt+Math.sin(b.t*12)*0.6;if(b.st==='take'){o.x=b.x-4;o.y=b.y+14;}if(b.x>X+20||b.y<-40){if(b.st==='take')o.st='gone';this.bird=null;}}};
 g.shoo=function(){const b=this.bird;if(!b||b.st==='off'||b.st==='take')return;if(b.o)b.o.eat=0;b.st='off';b.t=0;b.vx=230;b.vy=-120;this.score++;this.pop('+1  Shoo!',b.x,b.y-14,'#fff6dc');[0,0.09,0.18].forEach(d=>Sound.tone(1300,0.06,'sawtooth',0.035,800,d));for(let i=0;i<5;i++)this.leaf(b.x+rnd(-8,8),b.y);this.say(SAY.shoo,1.5);};

 /* ---------- her pole ---------- */
 g.near=function(x,y){const h=S.holdY();let best=null,bd=31;const b=this.bird,D=(a,q)=>Math.min(Math.hypot(a-x,q-y),h?Math.hypot(a-x,q-(y-h))+4:99);if(b&&/in|eat/.test(b.st)){const d=D(b.x-2,b.y);if(d<bd){bd=d-7;best=b;}}for(const o of this.or)if(this.hang(o)){const d=D(o.x,o.y);if(d<bd){bd=d;best=o;}}return best;};
 g.onDown=function(x,y){if(this.ph!=='play'||y<36+(this.rt.vw?this.rt.vw.top:0))return false;this.idle=0;this.used=true;this.fing={x,y};this.aim=this.near(x,y);if(this.aim)Sound.pop();return true;};
 g.onMove=function(x,y){if(!this.fing)return;this.idle=0;const a=this.aim;this.fing={x,y};this.aim=this.near(x,y);if(this.aim&&this.aim!==a)Sound.tone(520,0.03,'triangle',0.03);};
 g.onUp=function(x,y,cancel){const f=this.fing;this.fing=null;if(!f||cancel||this.ph!=='play'){this.aim=null;return;}const a=this.aim;this.aim=null;if(a)this.job={o:a,t:0};else{this.job={x:clamp(x,100,600),y:clamp(y-S.holdY(),50,this.py-60),t:0};Sound.tone(240,0.05,'triangle',0.03,180);}};
 g.targets=function(){if(this.ph!=='play')return [];const o=this.or.filter(o=>this.hang(o)&&(o.st==='ripe'||L.keysHints())).sort((a,b)=>(b.st==='ripe')-(a.st==='ripe')||(b.life-b.t)-(a.life-a.t)).map(o=>({id:'o'+o.i,x:o.x-15,y:o.y-15,w:30,h:30}));if(this.bird&&/in|eat/.test(this.bird.st))o.push({id:'bird',x:this.bird.x-16,y:this.bird.y-12,w:32,h:24});return o;};
 g.pick=function(id){if(this.ph!=='play')return;this.idle=0;this.used=true;const o=id==='bird'?this.bird:this.or.find(q=>'o'+q.i===id&&this.hang(q));if(o)this.job={o,t:0};};
 /* E with nothing chosen: the ripe one nearest to the pole */
 g.onAct=function(){const T=this.tip,o=this.or.filter(q=>q.st==='ripe').sort((a,b)=>Math.hypot(a.x-T.x,a.y-T.y)-Math.hypot(b.x-T.x,b.y-T.y))[0];if(o)this.pick('o'+o.i);};
 g.pole=function(dt){
  const T=this.tip,j=this.job,h=S.holdY();let x=null,y=null;if(this.cool>0)this.cool-=dt;
  if(j){j.t+=dt;if(j.o){x=j.o.x;y=j.o.y;if(j.o!==this.bird&&!this.hang(j.o)&&!(j.o===this.bird)){this.job=null;return;}}else{x=j.x;y=j.y;}}
  else if(this.fing){if(this.aim){x=this.aim.x;y=this.aim.y+8;}else{x=clamp(this.fing.x,100,600);y=clamp(this.fing.y-h,46,this.py-60);}}
  if(x==null)return;const dx=x-T.x,dy=y-T.y,d=Math.hypot(dx,dy),m=Math.min(d,POLE*dt);if(d>0.1){T.x+=dx/d*m;T.y+=dy/d*m;}
  if(j&&d-m<7){this.job=null;this.cool=0.08;if(j.o===this.bird&&j.o)this.shoo();else if(j.o){const o=j.o;if(o.eat&&this.bird)this.shoo();o.was=o.st;o.eat=0;this.snip=0.18;Sound.tone(1500,0.03,'square',0.05,900);Sound.tone(700,0.05,'triangle',0.05,320,0.03);this.drop(o);}}};
 g.walkers=function(dt){
  const p=this.pair,l=this.lc,T=this.tip,go=(o,x,v)=>{const d=x-o.x,m=Math.min(Math.abs(d),v*dt);if(m<0.2){o.moving=0;o.still=(o.still||0)+dt;if(o.still>0.12)o.row=0;return;}o.still=0;o.moving=1;o.x+=Math.sign(d)*m;o.d+=m;o.row=d<0?1:2;};
  const want=T.x<176?T.x+36:clamp(T.x-36,112,520),far=Math.abs(want-p.x);if(far>16||p.moving&&far>3)go(p,want,far>90?235:140);else go(p,p.x,1);if(this.hopP>0)this.hopP-=dt;
  /* Little Chloe: the orange from the pole that lands first; if none is falling, she waits under the pole (one that falls by itself is
     only caught when the pole is over it) */
  if(l.hop>0)l.hop-=dt;if(l.stun>0){l.stun-=dt;l.moving=0;l.row=0;return;}
  const f=this.or.filter(o=>o.st==='fall'&&!o.own&&o.y<this.rim()).map(o=>{const k=this.time2(o,this.rim()+3);return {o,k,x:o.x+o.vx*k};}).filter(q=>Math.abs(q.x-l.x)-CATCH<RUN*this.lv.sp*q.k+30).sort((a,b)=>a.k-b.k)[0];
  const x=clamp(f?f.x:T.x,96,556);if(Math.abs(x-l.x)>(f?2:9)||l.moving&&Math.abs(x-l.x)>2)go(l,x,RUN*(0.9+0.1*this.speed())*(f?1.12:1));else go(l,l.x,1);};

 /* ================= time ================= */
 g.update=function(dt){
  const rt=this.rt;this.t0+=dt;this.idle+=dt;if(this.quiet>0&&!this.talk)this.quiet-=dt;if(this.talk&&(this.talk.t-=dt)<=0)this.talk=null;if(this.snip>0)this.snip-=dt;if(this.glow>0)this.glow-=dt;
  /* the wind */
  if(this.windOn>0){this.windOn-=dt;this.wind=Math.min(1,this.wind+dt*1.6);if(Math.random()<dt*14)this.leaf(rnd(-20,420),rnd(30,150)+this.cy,1);}else{this.wind=Math.max(0,this.wind-dt*0.9);if(this.ph==='play'){this.windT-=dt;if(this.windT<=0){this.windT=rnd(this.lv.wind[0],this.lv.wind[1]);this.windOn=3.2;this.say(SAY.wind,1.5);for(let i=0;i<4;i++)Sound.tone(190+i*30,0.6,'sine',0.03,120,i*0.14);}}}
  this.oranges(dt);this.birds(dt);this.pole(dt);this.walkers(dt);
  for(const p of this.pops)p.t+=dt;this.pops=this.pops.filter(p=>p.t<0.95);for(const s of this.splats)s.t+=dt;this.splats=this.splats.filter(s=>s.t<2.4);
  for(const l of this.leaves){l.t+=dt;l.x+=(l.vx+Math.sin(l.t*5+l.p)*22)*dt;l.y+=l.vy*dt;}this.leaves=this.leaves.filter(l=>l.t<l.l&&l.y<this.gy+4);
  for(const q of this.toss){const a=q.t;q.t+=dt*1.7;if(a<1&&q.t>=1){Sound.place();if(q.last){this.crates++;this.crT=0.3;}}}this.toss=this.toss.filter(q=>q.t<1);if(this.crT>0)this.crT-=dt;
  if(this.ph==='play'){const a=this.time;this.time=Math.max(0,this.time-dt);if(this.time<=5&&Math.ceil(this.time)!==Math.ceil(a)&&this.time>0)Sound.tone(1200,0.03,'square',0.03);
   if(!this.halfSaid&&this.time<TIME*0.52){this.halfSaid=true;this.say(SAY.half,2.2);}
   if(this.time<=0){this.ph='stop';this.t0=0;this.fing=this.aim=null;this.job={x:330,y:120+this.cy,t:0};rt.caption("Time's up!",1.2);}}
  else if(this.ph==='stop'){if(!this.or.some(o=>o.st==='fall')&&this.t0>0.7||this.t0>2.2){if(this.inB)this.empty();this.ph='end';this.t0=0;this.won=this.score>=this.lv.need;this.say(this.won?this.lastDay?SAY.win[0]:SAY.win:SAY.lose,2.4,1);if(this.won)this.lc.hop=0.3;}}
  else if(this.ph==='end'){if(this.t0>2.4&&!this.lastSaid){this.lastSaid=true;this.say(SAY.last,1.7,1);}if(this.t0>3.9&&!this.over){this.over=true;rt.funEnd({won:this.won,score:this.score,text:this.score>=this.lv.need+10?'What a day!':this.won?'Sweet!':'Good try!'});}}
  this.auto(dt);this.fin.step(dt);};
 /* self-play: birds first, then the ripe one that Little Chloe can reach, the sweet ones when they are near */
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(this.ph!=='play'||f.busy()||this.job)return;this.act+=dt;if(this.act<0.22)return;this.act=0;const b=this.bird;if(rt.err&&Math.random()<rt.err){/* a bad day: the green ones, or no orange at all */const g1=pick(this.or.filter(o=>o.st==='green')),x=rnd(140,520);f.go([g1&&Math.random()<0.7?[g1.x,g1.y,0.04]:[x,this.py-120,0.04]],null,620);return;}
  if(b&&b.st==='eat'){f.go([[b.x,b.y,0.04]],null,620);return;}const fall=this.or.filter(o=>o.st==='fall');if(fall.length>1)return;const x=fall.length?fall[0].x:this.lc.x;const o=this.or.filter(o=>o.st==='ripe'&&!o.eat&&Math.abs(o.x-x)<(fall.length?90:400)).sort((a,c)=>Math.abs(a.x-x)-(a.top?70:0)-Math.abs(c.x-x)+(c.top?70:0))[0];if(o)f.go([[o.x,o.y,0.04]],null,620);};

 /* ================= the picture ================= */
 const kit=(c,q,x,y,w,h)=>{const im=pic(KIT);if(im)c.drawImage(im,q[0],q[1],q[2],q[3],x,y,w||q[2],h||q[3]);};
 g.orange=function(c,o,t){
  const s=o.st==='fall'||o.st==='bird'?(o.ripe===false?(o.was==='mid'?1:0):o.top?3:2):o.st==='green'?0:o.st==='mid'?1:o.top?3:2,q=OR[s],k=(o.k==null?1:0.35+0.65*ease(o.k))*(o.pop>0?1+Math.sin(o.pop/0.3*Math.PI)*0.25:1)*(o.top&&s<2?1.15:1),cx=q[2]/2,cyy=(q[3]+5)/2;
  c.save();c.translate(o.x,o.y);if(o.st==='fall')c.rotate(o.rot||0);else{const a=Math.sin(t*1.6+o.ph)*0.08+(o.sh>0?Math.sin(t*40)*0.12:0);c.rotate(a);R(c,-1,-cyy-9,2,12,'#4a2f16');}
  if(o===this.aim||this.job&&this.job.o===o||this.glow>0&&o.st==='ripe'){c.strokeStyle=INK;c.lineWidth=5;c.beginPath();c.arc(0,0,q[2]/2+3,0,7);c.stroke();c.strokeStyle='#fff6dc';c.lineWidth=2.4;c.beginPath();c.arc(0,0,q[2]/2+3,0,7);c.stroke();}
  c.scale(k,k);const im=pic(KIT);if(im)c.drawImage(im,q[0],q[1],q[2],q[3],-cx,-cyy,q[2],q[3]);c.restore();
  /* the sweet ones shine */
  if(s===3&&o.st==='ripe'){const a=(t*0.9+o.ph)%1.6;if(a<0.5){const z=Math.sin(a/0.5*Math.PI)*5;R(c,o.x+5-0.75,o.y-6-z,1.5,z*2,'#fff');R(c,o.x+5-z,o.y-6-0.75,z*2,1.5,'#fff');}}};
 g.birdDraw=function(c,t){const b=this.bird;if(!b)return;const im=pic(KIT);if(!im)return;const fly=b.st!=='eat',n=fly?(Math.floor(b.t*11)%2?'up':'down'):(b.t*2.4%1<0.45?'peck':'sit'),q=BIRD[n],flip=b.st==='off'||b.st==='take';
  if(b===this.aim||this.job&&this.job.o===b){c.strokeStyle='#fff6dc';c.lineWidth=2.4;c.beginPath();c.arc(b.x,b.y,19,0,7);c.stroke();}
  c.save();c.translate(px(b.x),px(b.y));if(flip)c.scale(-1,1);c.drawImage(im,q[0],0,32,q[1],-15,-q[1]/2,32,q[1]);c.restore();if(b.st==='eat'&&Math.sin(t*10)>0){panel(c,b.x+10,b.y-26,16,20,GOLD,{foot:'#d99a1c',lip:'#fff0b8'});text(c,'!',b.x+18,b.y-17,20,'#cf4436','center','J');}};
 /* a long thing from one point to another: dark edge, bamboo, a light side, knots */
 const rod=(c,x0,y0,x1,y1)=>{const d=Math.hypot(x1-x0,y1-y0);c.save();c.translate(x0,y0);c.rotate(Math.atan2(y1-y0,x1-x0));R(c,0,-2.6,d,5.2,INK);R(c,0.8,-1.5,d-1.6,3,'#c9b45a');R(c,0.8,-1.5,d-1.6,1,'#ecdc94');for(let q=16;q<d-6;q+=26)R(c,q,-2.2,1.6,4.4,'#7d6a28');c.restore();};
 const limb=(c,x0,y0,x1,y1,w,f)=>{c.lineCap='round';for(const [z,s] of [[w+2.4,INK],[w,f]]){c.strokeStyle=s;c.lineWidth=z;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();}c.lineCap='butt';c.lineWidth=1;};
 g.pairDraw=function(c,t){
  const p=this.pair,im=pic(KIT),T=this.tip,hop=this.hopP>0?Math.sin(this.hopP/0.25*Math.PI)*5:0,fr=p.moving?Math.floor(p.d/11)%4:0,x=px(p.x),y=this.py-hop,top=y-95;S.blob(c,x,this.py-1,17,0.34);if(!im)return;
  /* her hands hold the pole beside her head; it leans to where the tip is */
  const hx=x+(p.row===1?-7:8),hy=top+25+(fr%2),d=Math.hypot(T.x-hx,T.y-hy)||1,ux=(T.x-hx)/d,uy=(T.y-hy)/d,sn=this.snip>0?Math.sin(this.snip/0.18*Math.PI)*4:0;
  const row=p.row===0?[0,64]:p.row===1?[192,64]:[0,160];c.drawImage(im,row[0]+fr*48,row[1],48,96,x-24,top,48,96);
  rod(c,hx-ux*24,hy-uy*24,T.x-ux*(12+sn),T.y-uy*(12+sn));
  /* the hook: a split end tied with string */
  {const a=Math.atan2(uy,ux),bx=T.x-ux*(12+sn),by=T.y-uy*(12+sn);c.save();c.translate(bx,by);c.rotate(a);const o=this.snip>0?2:6;limb(c,0,0,11,-o,2,'#c9b45a');limb(c,0,0,11,o,2,'#c9b45a');R(c,-5,-3.4,5,6.8,INK);R(c,-4,-2.6,3,5.2,'#f3e2b4');c.restore();}
  /* two short arms, white sleeves */
  const sy=top+30+(fr%2),h2x=hx-ux*9,h2y=hy-uy*9;limb(c,x-5,sy,h2x,h2y,3,'#ecb688');limb(c,x+6,sy,hx,hy,3,'#ecb688');};
 g.girlDraw=function(c,t){
  const l=this.lc,fr=l.moving?Math.floor(l.d/8)%4:0,hop=l.hop>0?Math.sin(l.hop/0.22*Math.PI)*5:0,x=px(l.x),y=this.gy-hop,b=fr%2,sour=l.stun>0,sx=sour?Math.sin(t*34)*1:0;S.blob(c,x,this.gy-1,14,0.34);
  const talk=this.talk&&this.talk.who===GIRL&&!l.moving,im=pic(H+'char-kh-girl-'+(talk&&!l.row?'talk':'walk')+'.png');if(!im)return;const by=y-58+b,armY=y-23+b;
  /* the oranges look out of the basket, and the basket stands on her head */
  for(let i=0;i<Math.min(5,this.inB);i++)kit(c,OR[2],x-20+i*7,by-9-(i%2)*2,18,22);
  c.imageSmoothingEnabled=false;c.drawImage(im,talk&&!l.row?48*(2+Math.floor(t*7)%2):48*fr,talk&&!l.row?0:64*l.row,48,64,x-24+sx,y-63,48,64);
  limb(c,x-8,armY,x-17,by+13,2.6,'#ecb688');limb(c,x+8,armY,x+17,by+13,2.6,'#ecb688');kit(c,BASK,x-21.5,by,43,16);
  if(sour){R(c,x-1+sx,y-34,5,2,INK);for(let i=0;i<3;i++){const a=t*5+i*2.1;R(c,x+Math.cos(a)*24-1,y-54+Math.sin(a)*8-1,3,3,'#c8f08a');}}};
 g.stackDraw=function(c,t){const im=pic(CRATE),X=577,y=this.py-3;this.farmerDraw(c,t);if(im)for(let i=0;i<Math.min(10,this.crates);i++){const col=i%2,r=i>>1,h=i===this.crates-1&&this.crT>0?Math.sin(this.crT/0.3*Math.PI)*5:0;if(!r)S.blob(c,X+col*31+16,y,16,0.3);c.drawImage(im,X+col*31,px(y-26-r*17-h));}
  if(!this.crates){const e=pic(W+'prop-kh-crate-empty.png');S.blob(c,X+16,y,16,0.3);if(e)c.drawImage(e,X,y-26);}};
 g.farmerDraw=function(c,t){const talk=this.talk&&this.talk.who===FARMER;S.blob(c,562,this.py-13,14,0.32);S.host(c,'jo',562,this.py-12-(this.ph==='end'&&this.won?Math.abs(Math.sin(t*7))*4:0),1,{talk,t});};
 g.draw=function(c,t){
  const v=this.rt.vw,cy=this.cy,cr=pic(CROWN),tr=pic(TRUNK);S.back(this,c,BACK,{y:65,low:44});
  if(tr)c.drawImage(tr,8,84-this.dy);
  /* the crown: it moves a little, and a lot in the wind */
  if(cr){const a=1+this.wind*5,m=Math.sin(t*(1.1+this.wind*1.6))*a;for(let i=0;i<4;i++){const h=i<3?65:65,k=(i+1)/4;c.drawImage(cr,0,i*65,800,h,-80+m*k,cy-90+i*65,800,h);}if(v.r>78||v.l>78){c.save();c.translate(1360,0);c.scale(-1,1);c.drawImage(cr,0,cy-90);c.restore();c.save();c.translate(-80,0);c.scale(-1,1);c.drawImage(cr,0,cy-90);c.restore();}}
  for(const o of this.or)if(this.hang(o))this.orange(c,o,t);
  for(const s of this.splats){c.globalAlpha=clamp((2.4-s.t)*1.5,0,1);if(s.g)c.filter='none';kit(c,SPLAT,px(s.x)-13,px(s.y)-4);for(let i=0;i<4&&s.t<0.35;i++)R(c,s.x+(i-1.5)*(10+s.t*50),s.y-6-Math.sin(s.t/0.35*Math.PI)*12,3,3,s.g?'#9cc552':'#ffb13c');}c.globalAlpha=1;
  this.stackDraw(c,t);this.pairDraw(c,t);this.girlDraw(c,t);
  for(const o of this.or)if(!this.hang(o))this.orange(c,o,t);this.birdDraw(c,t);
  for(const q of this.toss){if(q.t<=0)continue;const k=q.t,x=mix(q.x,600,k),y=mix(q.y,this.py-30-((this.crates>>1)*17),k)-Math.sin(k*Math.PI)*46;kit(c,OR[2],x-10,y-12,18,22);}
  for(const l of this.leaves){c.globalAlpha=clamp((l.l-l.t)*3,0,1);const f=Math.sin(l.t*8+l.p)>0;R(c,l.x,l.y,f?6:4,f?2.5:4,INK);R(c,l.x+0.7,l.y+0.7,f?4.6:2.6,f?1.2:2.6,l.c);}c.globalAlpha=1;
  for(const p of this.pops){const k=p.t/0.95,y=p.y-ease(k*1.4)*20,x=clamp(p.x,40,600);c.globalAlpha=clamp((1-k)*3,0,1);for(const [a,b] of [[-2,0],[2,0],[0,-2],[0,2]])text(c,p.s,x+a,y+b,24,INK,'center','J');text(c,p.s,x,y,24,p.col,'center','J');}c.globalAlpha=1;
  this.words(c,t);this.help(c,t);this.fin.draw(c);};
 /* until she has picked her first one: a hand shows it */
 g.help=function(c,t){if(this.used||this.rt.isAuto()||this.ph!=='play'||this.t0<0.8)return;const o=this.or.filter(q=>q.st==='ripe').sort((a,b)=>b.life-b.t-a.life+a.t)[0];if(!o)return;const k=(t*0.8)%1,dn=k>0.3&&k<0.7;S.ring(c,o.x,o.y,16,t);S.hand(c,o.x+3,o.y+4+(dn?0:7),dn);};
 g.words=function(c,t){const q=this.talk;if(!q)return;const w=q.who,x=w===GIRL?this.lc.x:w===HIM?this.pair.x:578,y=w===GIRL?(Math.abs(this.lc.x-this.pair.x)<30+textW(c,q.s,14)/2?this.py-98:this.rim()-14):w===HIM?this.py-93:Math.abs(562-this.pair.x)<40+textW(c,q.s,14)/2?this.py-98:this.py-76;const v=this.rt.vw;P.say(c,q.s,x,Math.max(y,72+(v?v.top:0)),{t,quiet:true,min:4,max:636,fill:'#fffdf4'});};

 /* ---------- the top bar and the card at the end ---------- */
 g.hud=function(c,rt,runner){const v=rt.vw,y=5+v.top;c.save();c.beginPath();c.rect(492,0,200+v.r,60+v.top);c.clip();runner(c,rt);c.restore();
  const s=this.score+' / '+this.lv.need,w=textW(c,s,20,'J')+42,up=this.pops.some(p=>p.t<0.15&&p.s[0]==='+')?2:0;wood(c,6,y,w,28);kit(c,OR[2],12,y+1-up,18,22);text(c,s,6+w-9,y+13.5,20,this.score>=this.lv.need?'#ffe08a':'#fff','right','J');
  /* the time: the sun goes along the bar */
  const X=6+w+5,WW=150,k=clamp(this.time/TIME,0,1),low=this.time<=10&&this.ph==='play';wood(c,X,y,WW,28);step(c,X+9,y+9,WW-18,9,INK);step(c,X+10,y+10,WW-20,7,'#5a3a22');step(c,X+10,y+10,Math.max(4,(WW-20)*k),7,low&&Math.sin(rt.t*9)>0?'#ff8a6a':low?'#e0503a':'#ffc93c');const sx=X+10+(WW-20)*k;step(c,sx-6,y+7,13,13,INK);step(c,sx-5,y+8,11,11,'#fff0b8');step(c,sx-3,y+10,7,7,'#ffb13c');};
 g.result=function(c){const rt=this.rt,r=rt.res||rt.makeResult(false),b=rt.resultButtons(),k=L.keysHints(),t=rt.t,on=Math.sin(t*4)>0.6&&rt.stateT>=0.8,bg=pic(BACK),cr=pic(CROWN),im=pic(CRATE),n=r.points==null?this.score:r.points;
  wood(c,37,3,246,176);panel(c,42,24,236,150,'#fff4dc',{flat:1});text(c,r.text||'Good try!',160,14.5,16,'#ffe08a','center','J');
  /* what she picked, in crates under the tree */
  step(c,50,30,220,64,INK);c.save();c.beginPath();c.rect(51,31,218,62);c.clip();if(bg)c.drawImage(bg,120,196,436,124,51,31,218,62);if(cr)c.drawImage(cr,150,150,436,80,51,27,218,40);const full=Math.floor(n/5),rest=n%5,N=Math.min(12,full+(rest?1:0)),sh=Math.min(N,Math.floor(rt.stateT/0.12)+1),e=pic(W+'prop-kh-crate-empty.png');
  for(let i=0;i<sh;i++){const row=i<6?0:1,cnt=row?N-6:Math.min(6,N),x=160-cnt*13+(row?i-6:i)*26,y=88-21-row*15,last=i===N-1&&rest&&full<12;if(last&&e){c.drawImage(e,x,y,26,21);for(let q=0;q<rest;q++)kit(c,OR[2],x+3+q*4,y-1-(q%2),9,11);}else if(im)c.drawImage(im,x,y,26,21);}c.restore();
  text(c,n+(n===1?' orange':' oranges'),160,106,20,INK,'center','J');if(r.best!=null&&r.best>0)text(c,r.newBest&&r.won?'Your best so far!':'Best: '+r.best,160,121,11,r.newBest&&r.won?'#2f8f73':'#6b5a45','center');else if(!r.won)text(c,'A good round is '+this.lv.need+'.',160,121,11,'#6b5a45','center');
  if(r.coins){P.coin(c,143,129);text(c,'+'+r.coins,158,135,16,'#8a5a32','left','J');}
  const btn=(q,s,main,sel)=>{panel(c,q.x,q.y,q.w,q.h,main?(on?'#3aa587':P.TEAL):P.CREAM,main?{lip:'#8fdcc0',foot:'#1c5c49'}:{});text(c,s,q.x+q.w/2-(main&&k?8:0),q.y+q.h/2-0.8,main?14:11,main?'#fff':INK,'center',main?'J':0);if(main&&k){step(c,q.x+q.w-20,q.y+4,12,q.h-9,INK);step(c,q.x+q.w-19,q.y+5,10,q.h-11,P.CREAM);text(c,'E',q.x+q.w-14,q.y+q.h/2-0.8,11,INK,'center','J');}if(sel){c.strokeStyle=GOLD;c.lineWidth=2;c.strokeRect(q.x-2,q.y-2,q.w+4,q.h+4);c.lineWidth=1;}};
  btn(b.again,'Again',false,k&&rt.resultSel===0);btn(b.go,'Go on',true,k&&rt.resultSel===1);};
 /* everything they can say, for the recordings */
 g.allLines=function(){const o=[];for(const k in SAY)(Array.isArray(SAY[k][0])?SAY[k]:[SAY[k]]).forEach(l=>o.push([l[0],l[1]]));return o;};
 return g;});
})();
