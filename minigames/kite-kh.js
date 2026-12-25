/* EnglishTown fun break: Kite Flying on Kite Hill (September, the windy hilltop, with Dad). Not April's kite (kite.js, steering through a patch
   of wind): here she has the string in her hands.
   How it plays, one thumb: hold = pull the string in, and the kite climbs; let go = the string runs out, and the kite goes further and lower.
     - The number is the string that is out, in metres. A minute; get as many metres as you can.
     - The wind can be seen coming: a bright wave runs through the grass from the left. When it reaches her she must let go: the string
       runs out fast. Who holds tight then breaks the string, and Little Chloe has to run after the kite.
     - No wind: the grass stands still and the kite sinks. Pull.
     - Daniel's kite never stays up: it flies for four seconds (Little Chloe counts), and it always comes straight for hers. Go over it or
       under it. If they meet, they dance, and ten metres are gone.
     - Down on the grass: it is only sleeping. Dad throws it up again.
   From day 25 her kite has the small orange on its tail. No English test, no hearts (fun.js).
   Pictures: kh-kitehill-back.png, kh-kitehill-kit.png (tools/draft/september/kitehill_kit.py), the month's own people. Units: art pixels of the
   640-wide view; people and grass stand on the painting's own rows (this.G turns them into the screen's; people stand a little lower on a tall screen, this.F).
   Parts of this file: numbers, lines, a round, the wind, the string, Daniel, time, self-play, drawing, the bar and the last card.
   Needs minigames.js, parts.js, stage.js and fun.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage||!MiniGames.fun)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,Sound,pic}=L,{R,step,text,textW,panel,wood,INK,GOLD}=P;
const W='assets/world/',H='assets/characters/',BACK=W+'kh-kitehill-back.png',KIT=W+'kh-kitehill-kit.png',ORANGE=W+'prop-kh-orange.png',DAD='khdad',GIRL='khgirl',HIM='bf';
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k);},rnd=(a,b)=>a+Math.random()*(b-a),px=Math.round;

/* ---------- numbers ---------- */
/* a level: metres for a good flight, seconds between winds, how fast the wind runs through the grass, seconds between Daniel's flights,
   how fast his kite crosses, seconds until a string breaks, whether the wind sometimes stops */
const LV=[null,{need:70,gust:[6.5,8.5],run:135,him:[10,12.5],cross:0.86,snap:1.0,lull:0},{need:80,gust:[5,7],run:170,him:[7.5,9.5],cross:1,snap:0.8,lull:1},{need:85,gust:[4,5.6],run:210,him:[5.5,7.5],cross:1.14,snap:0.62,lull:1}];
const TIME=60,UP=0.50,DOWN=-0.30,FAR=46;
/* the kites in the kit: x, w, h; the same sizes for both, Daniel's 70 rows lower */
const SZ=[[0,54,66,1],[60,47,57,0.86],[120,41,49,0.74],[180,35,43,0.63],[240,31,37,0.54]];
/* where they stand, on the painting */
const AT={her:[178,326],dad:[134,318],girl:[92,336],him:322};
const edge=x=>254+46*Math.pow(clamp(x,0,640)/640,1.7);

const SAY={start:[DAD,'Pull, and it climbs. Let go, and it goes far!'],how:[DAD,'Hold to pull. Let go to give it string. Watch the grass!'],
 gust:[[DAD,'Look at the grass! Let it out!'],[DAD,'Here comes the wind! Give it string!'],[DAD,'Big wind! Let go!']],rode:[[DAD,'Yes! Just like that!'],[DAD,"You've done this before, Miss!"],[GIRL,'Look at it go!'],[GIRL,'Higher! Higher!']],
 tight:[[DAD,"Not so tight! It's a kite, not a dog!"],[DAD,'Let it out! The string will break!']],snap:[[DAD,'Snap! ...I have more string.'],[DAD,'That was my best string. I have ten more.']],back:[[GIRL,'I caught it! It was in a tree.'],[GIRL,'I got it! It was very fast!']],
 low:[[DAD,"Pull! It's looking at the grass!"],[DAD,"It's coming down! Pull it in!"]],ground:[[DAD,"It's only sleeping. Up we go!"],[DAD,'A little rest. Everybody needs one.']],lull:[[DAD,'The wind stopped. Pull it in!'],[DAD,'No wind! Pull! Pull!']],over:[DAD,"It's right over our heads. Let it out!"],
 him:[[HIM,"Watch out! I can't stop it!"],[HIM,"It's flying! It's flying! Oh no."],[HIM,'Left! No! The other left!'],[GIRL,'Careful! Here comes Box Man!']],
 hit:[[HIM,'Sorry! Sorry! Sorry!'],[HIM,'Sorry! It likes your kite!'],[GIRL,"Look, they're dancing!"],[DAD,"Now they're friends."]],miss:[[GIRL,'You missed, Box Man!'],[GIRL,'Ha! Too slow!'],[DAD,'Good eyes, Miss!'],[HIM,'Four seconds! Did you see that?']],
 m25:[GIRL,"It's as small as an orange!"],m50:[GIRL,"Now it's as small as a button!"],m75:[GIRL,"Now it's an ant! A red ant!"],m100:[DAD,'Wait, wait! I have one more string!'],
 win:[[DAD,'That was higher than mine! I let you, of course.'],[DAD,'What a flight! The birds are asking for your name.']],lose:[[DAD,'Good! Tomorrow the wind will try again.'],[DAD,'Not bad! My first kite never left the table.']],
 last:[[DAD,"Don't tell my wife. That string is her washing line."],[GIRL,'Is it my turn now? Is it? Is it?'],[HIM,"Mine is higher than the grass. It's a start."]]};

MiniGames.titles.kitehill='Kite Flying';
MiniGames.register('kitehill',function(){
 const g={view:{minH:288},voice:DAD,controls:'tap',capX:400,cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:'KITE FLYING',card:{host:'Dad',face:H+'face-kh-dad.png',goal:'Hold to pull the string. Let go when the wind comes!'}};
 g.LV=LV;
 g.makeWords=function(list,ctx,opts){this.level=clamp((opts&&opts.level)|0||1,1,3);let d=ctx&&+ctx.day||0,mon=9;try{const E=window.ET,s=E&&E.S&&E.S();if(!d&&s&&!window.PRACTICE)d=s.day|0;if(window.Levels&&Levels.live)mon=Levels.live()|0;}catch(e){}this.day=d;this.orange=opts&&opts.orange!=null?!!opts.orange:mon>9||mon===9&&d>=25;return [];};

 /* ================= a round ================= */
 g.init=function(rt){
  this.rt=rt;MiniGames.fun(rt,this,{better:'more',unit:s=>s+(s===1?' metre':' metres')});this.frame(rt);
  S.preload([BACK,KIT,ORANGE,H+'face-kh-dad.png',H+'char-kh-her-walk.png'].concat(S.hostPics('kh-dad'),S.hostPics('kh-girl'),S.hostPics('kh-him')));
  this.lv=LV[this.level];this.time=TIME;this.ph='up';this.t0=0;this.e=0.06;this.ve=0;this.m=6;this.T=0;this.hold=false;this.press=false;this.key=0;this.talk=null;this.quiet=1.4;this.pops=[];this.leaves=[];this.streaks=[];this.marks={};this.tilt=0;this.spin=0;this.sway=0;
  this.gust=null;this.gustT=rnd(4.2,5.4);this.gusts=0;this.lull=0;this.lullT=rnd(16,22);this.did={hold:0,free:0};this.taught=0;this.lost=null;this.down=0;this.rideM=0;this.hopD=0;this.hopG=0;this.tick=0;this.aT=0;this.aH=true;
  this.D={st:'rest',t:0,x:512,kx:540,ky:0,row:1,d:0,T:rnd(7.5,9)};this.over=false;this.lowT=0;this.tightT=0;this.phase=Math.random()*9;
  if(rt.vw)this.onView(rt.vw);
  this.tuft=[];let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<150;i++){const x=-110+r()*860;this.tuft.push({x,y:edge(x)+5+Math.pow(r(),0.8)*(470-edge(x)),h:6+r()*7,p:r()*6,c:(r()*3)|0});}this.tuft.sort((a,b)=>a.y-b.y);};
 g.begin=function(){this.say(SAY.start,2.8,1);};
 g.onView=function(v){const h=Math.round(v.H-(v.bot||0));this.h=h;this.dy=S.shift(this.rt,65);this.add=h>360?px((h-360)*0.34):0;this.top=52+(v.top||0);};
 g.G=function(y){return y-this.dy;};g.F=function(y){return y-this.dy+this.add;};
 /* the runner's bar shows hearts and its result card is small: a fun break on a full screen draws its own (as The Top Oranges) */
 g.frame=function(rt){const pr=Object.getPrototypeOf(rt),me=this;rt.drawView=function(){const o=P.hud;P.hud=(c,r)=>me.hud(c,r,o);try{pr.drawView.call(this);}finally{P.hud=o;}};rt.drawResult=c=>me.result(c);rt.plan=()=>({n:TIME,done:Math.min(TIME,Math.floor(TIME-me.time)),open:0});};
 g.speed=function(){return 1+0.45*(1-this.time/TIME);};
 g.say=function(l,len,must){if(!must&&(this.talk||this.quiet>0))return;if(Array.isArray(l[0]))l=pick(l);this.talk={who:l[0],s:l[1],t:len||clamp(0.95+l[1].length*0.042,1.4,2.9)};this.quiet=1.4;S.speak(this.rt,[l]);};
 g.onHear=function(){this.say(this.talk?[this.talk.who,this.talk.s]:SAY.how,2.8,1);};
 g.onHint=function(){this.taught=0;this.did={hold:0,free:0};this.say(SAY.how,3,1);};
 g.pop=function(s,x,y,col,z){this.pops.push({s,x,y,t:0,col:col||'#ffe08a',z:z||24});if(this.pops.length>10)this.pops.shift();};

 /* ================= her finger: hold or let go ================= */
 g.onDown=function(x,y){if(y<36+(this.rt.vw?this.rt.vw.top:0)&&x>480)return false;this.press=true;return true;};
 g.onMove=function(){};
 g.onUp=function(){this.press=false;};
 /* keys: any arrow held pulls; E pulls for a moment */
 g.onDir=function(){this.key=Math.max(this.key,0.12);};
 g.onAct=function(){this.key=0.55;};
 g.pulls=function(){const rt=this.rt;return rt.isAuto()?this.aH:this.press||this.key>0||rt.held('up')||rt.held('down')||rt.held('left')||rt.held('right');};

 /* ================= the wind ================= */
 g.windAt=function(x){const g1=this.gust,b=this.lull>0?0.02:0.16+0.09*Math.sin(this.rt.t*1.3+x*0.013);if(!g1)return b;const d=g1.f-x;return b+(d<0?0:d<34?d/34:d<g1.len?1:Math.max(0,1-(d-g1.len)/70));};
 g.winds=function(dt){
  const v=this.rt.vw||{l:0,r:0},q=this.lv,z=this.speed();
  if(this.gust){const u=this.gust,a=u.f;u.f+=q.run*z*dt;const X=AT.her[0];
   if(a<X&&u.f>=X){u.on=true;this.rideM=this.m;for(let i=0;i<4;i++)Sound.tone(200+i*34,0.7,'sine',0.03,130,i*0.12);}
   if(u.on&&u.f-u.len>X+40){u.on=false;u.done=true;const w=Math.round(this.m-this.rideM);if(w>5&&this.ph==='fly'){const k=this.pos();this.pop('+'+w+' m',k.x,k.y-34,'#ffe08a');Sound.right(Math.min(9,2+this.gusts));this.say(SAY.rode,1.8);this.hopG=0.6;}}
   if(u.f-u.len>640+v.r+160)this.gust=null;}
  else if(this.ph!=='end'&&this.ph!=='stop'){this.gustT-=dt*z;if(this.gustT<=0&&!(this.lull>0)&&(this.level>1||this.D.st==='rest'||this.D.st==='fall')){this.gusts++;this.gustT=rnd(q.gust[0],q.gust[1]);this.gust={f:-v.l-30,len:rnd(200,290),on:false};this.say(SAY.gust,1.9,this.gusts<=2);for(let i=0;i<3;i++)Sound.tone(150+i*20,0.5,'sine',0.018,190,i*0.16);}}
  /* sometimes it stops */
  if(q.lull&&this.ph==='fly'){if(this.lull>0)this.lull-=dt;else{this.lullT-=dt;if(this.lullT<=0&&!this.gust&&this.gustT>1.5){this.lull=2.3;this.lullT=rnd(13,18);this.say(SAY.lull,1.8,1);}}}
  if(this.gust){const u=this.gust;if(Math.random()<dt*22)this.leaf(rnd(Math.max(-v.l,u.f-u.len),u.f),rnd(this.G(250),this.G(340)));if(u.on&&Math.random()<dt*13)this.streaks.push({x:rnd(-v.l-60,420),y:rnd(this.top-6,this.G(240)),l:rnd(50,120),t:0,v:rnd(420,560)});}};
 g.leaf=function(x,y){if(this.leaves.length<44)this.leaves.push({x,y,vx:rnd(120,230),vy:rnd(-46,6),t:0,l:rnd(1,2.2),p:Math.random()*6,c:pick(['#5f9a36','#8cc24a','#2f5f35','#b7d873'])});};

 /* ================= the string and the kite ================= */
 g.far=function(){return 1-Math.exp(-this.m/FAR);};
 g.pos=function(){const v=this.rt.vw||{r:0},d=this.far(),e=clamp(this.e,0,1.04),low=this.G(258);const x=AT.her[0]+12+mix(76,322+Math.min(60,v.r*0.7),d)*(1-0.36*e*e)+this.sway,y=mix(low,this.top+24,e)+Math.sin(this.rt.t*2.3)*2.2;return {x,y,z:1-0.48*d};};
 g.size=function(z){let b=SZ[0];for(const s of SZ)if(Math.abs(s[3]-z)<Math.abs(b[3]-z))b=s;return b;};
 g.flyStep=function(dt){
  const q=this.lv,u=this.gust&&this.gust.on,pull=this.pulls(),l=this.lull>0;if(pull!==this.hold){this.hold=pull;if(pull)this.did.hold++;else this.did.free++;Sound.tone(pull?300:420,0.03,'triangle',0.04);}
  /* up and down */
  let want=pull?(l?0.34:u?0.62:UP):(l?-0.52:u?0.10:DOWN);if(!pull&&!this.did.hold&&this.time>TIME-9&&this.e<0.4)want=-0.05;if(this.e>0.97&&want>0)want=0;this.ve+=(want-this.ve)*Math.min(1,dt*4.2);this.e+=this.ve*dt;if(this.e>1){this.e=1;this.ve=Math.min(0,this.ve);}
  /* the string runs out, or comes in */
  const run=pull?-1.1:(l?0.5:1.15+1.75*this.e)*(u?3.3:1);this.m=Math.max(4,this.m+run*dt);this.run=run;
  /* how tight: holding in the wind, or right overhead */
  const up=pull?(u?1/q.snap:this.e>0.93?0.55:this.T<0.4?1.1:-0.7):-2.6;this.T=clamp(this.T+up*dt,0,1.05);
  if(this.T>0.5&&u&&pull&&!(this.tightT>0)){this.tightT=4;this.say(SAY.tight,1.6,1);}if(this.tightT>0)this.tightT-=dt;if(this.e>0.93&&pull&&!u&&!(this.topT>0)){this.topT=8;this.say(SAY.over,1.8);}if(this.topT>0)this.topT-=dt;
  this.tick+=Math.abs(run)*dt;if(this.tick>1.1){this.tick=0;Sound.tone(pull?170:900,0.012,pull?'triangle':'square',pull?0.03:0.010);}if(this.T>0.62&&Math.random()<dt*9)Sound.tone(500+this.T*600,0.04,'sawtooth',0.02,460+this.T*500);
  if(this.T>=1){this.snap();return;}
  if(this.e<0.17&&this.ve<0){this.lowT-=dt;if(this.lowT<=0){this.lowT=5;this.say(SAY.low,1.5,1);}}
  if(this.e<=0.0){this.e=0;this.ph='ground';this.t0=0;this.m=Math.max(5,this.m-10);const k=this.pos();this.pop('-10 m',k.x,k.y-30,'#ff9a86');Sound.tone(170,0.14,'triangle',0.12,70);this.say(SAY.ground,2,1);return;}
  for(const [n,k] of [[25,'m25'],[50,'m50'],[75,'m75'],[100,'m100']])if(this.m>=n&&!this.marks[n]){this.marks[n]=1;const p=this.pos();this.pop(n+' m!',p.x,p.y-38,'#fff6dc',26);Sound.star(Math.min(2,n/25-1));this.hopG=0.7;this.say(SAY[k],2,n===100);}};
 g.snap=function(){const k=this.pos();this.ph='snap';this.t0=0;this.T=0;this.lost={x:k.x,y:k.y,z:k.z};this.m=Math.max(6,this.m-15);this.e=0.3;this.ve=0;this.pop('-15 m',k.x,k.y-34,'#ff9a86');Sound.tone(1400,0.05,'square',0.09,300);Sound.tone(220,0.3,'triangle',0.08,90,0.05);this.say(SAY.snap,2,1);this.run1={x:AT.girl[0],d:0,back:false};};
 g.tangle=function(){const k=this.pos();this.ph='tangle';this.t0=0;this.T=0;this.mid={x:(k.x+this.D.kx)/2,y:(k.y+this.D.ky)/2};this.m=Math.max(5,this.m-10);this.pop('-10 m',this.mid.x+74,this.mid.y+8,'#ff9a86');Sound.boing();Sound.tone(260,0.2,'triangle',0.08,170,0.1);this.say(SAY.hit,1.9,1);this.D.st='tangle';};

 /* ================= Daniel and his kite ================= */
 g.himStep=function(dt){
  const D=this.D,q=this.lv,z=this.speed(),k=this.pos(),base=this.F(AT.him),v=this.rt.vw||{r:0};D.t+=dt;const go=(x,s)=>{const d=x-D.x,m=Math.min(Math.abs(d),s*dt);if(m<0.3){D.mv=0;return true;}D.x+=Math.sign(d)*m;D.d+=m;D.mv=1;D.row=d<0?1:2;return false;};
  if(D.st==='rest'){D.mv=0;D.row=0;D.kx+=(D.x+26-D.kx)*Math.min(1,dt*4);D.ky=base-10;D.rot=1.2;if(this.ph==='fly'&&this.time>4){D.T-=dt*z;if(D.T<=0&&(this.level>1||!this.gust||this.gust.done)){D.st='run';D.t=0;D.T=rnd(q.him[0],q.him[1]);D.x0=clamp(k.x+rnd(60,140),400,590+v.r*0.6);this.say(SAY.him,1.8,1);}}}
  else if(D.st==='run'){const there=go(D.x0,250);D.kx+=(D.x+(D.row===1?30:-30)-D.kx)*Math.min(1,dt*7);D.ky=base-12-Math.abs(Math.sin(D.t*13))*13;D.rot=Math.sin(D.t*13)*0.8;if(there&&D.t>0.7){D.st='fly';D.t=0;D.n=0;D.hit=false;D.near=99;D.sx=D.kx;D.sy=D.ky;D.cy=null;D.dir=D.kx>k.x?-1:1;}}
  else if(D.st==='fly'){const T=D.t*q.cross,rise=ease(T/1.25);if(D.cy==null){D.aim=k.y;if(T>1.15){D.cy=k.y;Sound.tone(700,0.08,'square',0.03,980);Sound.tone(700,0.08,'square',0.03,980,0.12);}}
   const ty=D.cy==null?D.aim:D.cy,cr=ease((T-1.15)/2.4),X0=D.dir<0?Math.max(D.sx,k.x+92):Math.min(D.sx,k.x-92);D.ex=D.dir<0?Math.min(k.x-120,250):Math.max(k.x+120,560);
   D.kx=mix(mix(D.sx,X0,rise),D.ex,cr);D.ky=mix(D.sy,ty,rise)+Math.sin(D.t*8)*4;D.rot=Math.sin(D.t*9)*0.34+D.dir*0.25*cr;D.row=D.kx<D.x?1:2;D.mv=0;if(Math.abs(D.kx-D.x)>70)go(D.kx+(D.kx<D.x?70:-70),130);
   const n=Math.min(4,Math.floor(D.t)+1);if(n>D.n&&D.t>n-0.92){D.n=n;this.pop(String(n),D.kx,D.ky-30,'#fff6dc',24);Sound.tone(520+n*60,0.05,'triangle',0.05);}
   const d=Math.hypot(D.kx-k.x,(D.ky-k.y)*0.9);D.near=Math.min(D.near,d);if(this.ph==='fly'&&d<35*k.z+3&&T>0.9){this.tangle();return;}
   if(D.t>=4||T>3.75){D.st='fall';D.t=0;D.fx=D.kx;D.fy=D.ky;if(this.ph==='fly'&&D.near<96){this.m+=3;this.pop('+3 m',k.x,k.y-34,'#c8f0a0');this.say(SAY.miss,1.7,1);this.hopG=0.5;}}}
  else if(D.st==='tangle'){D.row=D.kx<D.x?1:2;D.mv=0;}
  else if(D.st==='fall'){const f=clamp(D.t/1.05,0,1);D.kx=mix(D.fx,clamp(D.fx+18,240,600),f)+Math.sin(D.t*13)*9*(1-f);D.ky=mix(D.fy,this.F(edge(D.fx)+34),f*f);D.rot=D.t*7*(1-f)+1.2;if(f>=1&&!D.thud){D.thud=1;Sound.tone(150,0.1,'triangle',0.09,70);}if(D.t>1.4&&go(clamp(D.kx-24,330,600),120)){D.thud=0;D.st='rest';D.t=0;}}};

 /* ================= time ================= */
 g.update=function(dt){
  const rt=this.rt;this.t0+=dt;if(this.quiet>0&&!this.talk)this.quiet-=dt;if(this.talk&&(this.talk.t-=dt)<=0)this.talk=null;if(this.hopD>0)this.hopD-=dt;if(this.hopG>0)this.hopG-=dt;if(this.key>0)this.key-=dt;
  this.auto(dt);this.winds(dt);const w=this.windAt(this.pos().x-60);this.sway+=((w-0.16)*26+Math.sin(rt.t*0.9+this.phase)*7-this.sway)*Math.min(1,dt*2);
  if(this.ph==='up'){/* Dad has thrown it: it climbs by itself, a moment */this.e=mix(0.06,0.46,ease(this.t0/1.3));this.ve=0.1;this.T=0;if(this.t0>=1.3)this.ph='fly';}
  else if(this.ph==='fly')this.flyStep(dt);
  else if(this.ph==='ground'){if(this.t0>1.25){this.ph='up';this.t0=0;this.hopD=0.35;Sound.tone(260,0.2,'triangle',0.08,560);}}
  else if(this.ph==='tangle'){const a=this.t0*9;const m=this.mid;m.y+=16*dt;this.D.kx=m.x+Math.cos(a)*19;this.D.ky=m.y+Math.sin(a)*15;this.D.rot=a;if(this.t0>1.25){this.ph='fly';this.ve=0;this.e=clamp((this.G(258)-m.y)/(this.G(258)-this.top-24),0.3,0.9);this.D.st='fall';this.D.t=0;this.D.fx=this.D.kx;this.D.fy=this.D.ky;}}
  else if(this.ph==='snap'){const k=this.lost,r=this.run1;k.x+=(150+this.t0*60)*dt;k.y+=(this.t0<0.5?-60:46)*dt;const X=640+(rt.vw?rt.vw.r:0)+34;if(!r.back){r.x+=430*dt;r.d+=430*dt;if(r.x>=X){r.back=true;}}else{r.x-=430*dt;r.d+=430*dt;if(r.x<=AT.girl[0]){r.x=AT.girl[0];this.run1=null;this.lost=null;this.ph='up';this.t0=0;this.hopD=0.35;this.say(SAY.back,1.8,1);Sound.tone(260,0.2,'triangle',0.08,560);}}}
  this.himStep(dt);const p=this.pos(),vx=(p.x-(this.lx==null?p.x:this.lx))/Math.max(dt,0.001);this.lx=p.x;this.tilt+=(clamp(vx*0.006+(this.hold?-0.16:0.12)+(w>0.7?0.16:0),-0.5,0.5)-this.tilt)*Math.min(1,dt*5);
  for(const q of this.pops)q.t+=dt;this.pops=this.pops.filter(q=>q.t<1.05);for(const l of this.leaves){l.t+=dt;l.x+=(l.vx+Math.sin(l.t*5+l.p)*22)*dt;l.y+=(l.vy+l.t*20)*dt;}this.leaves=this.leaves.filter(l=>l.t<l.l);for(const l of this.streaks){l.t+=dt;l.x+=l.v*dt;}this.streaks=this.streaks.filter(l=>l.t<1.1);
  if(/fly|up|ground|tangle|snap/.test(this.ph)){const a=this.time;this.time=Math.max(0,this.time-dt);if(this.time<=5&&Math.ceil(this.time)!==Math.ceil(a)&&this.time>0)Sound.tone(1200,0.03,'square',0.03);
   if(this.time<=0){this.score=Math.floor(this.m);this.won=this.score>=this.lv.need;this.ph='stop';this.t0=0;this.lost=null;this.run1=null;if(this.D.st==='tangle'||this.D.st==='fly'){this.D.st='fall';this.D.t=0;this.D.fx=this.D.kx;this.D.fy=this.D.ky;}rt.caption("Time's up!",1.2);}}
  else if(this.ph==='stop'){this.e+=(0.72-this.e)*Math.min(1,dt*2);if(this.t0>1){this.ph='end';this.t0=0;this.say(this.won?SAY.win:this.day>=30?SAY.lose[1]:SAY.lose,2.7,1);if(this.won){this.hopG=1.4;this.hopD=0.7;Sound.star(2);}}}
  else if(this.ph==='end'){this.e+=(0.72-this.e)*Math.min(1,dt*2);if(this.t0>2.8&&!this.lastSaid){this.lastSaid=true;this.say(SAY.last,2.6,1);}if(this.t0>5.6&&!this.over){this.over=true;rt.funEnd({won:this.won,score:this.score,text:this.score>=this.lv.need+25?'High as a bird!':this.won?'What a flight!':'Good try!'});}}};
 /* self-play: pull when it is low, let go when it is high and when the wind comes, over or under Daniel's kite */
 g.auto=function(dt){const rt=this.rt;if(!rt.isAuto())return;this.aT-=dt;if(this.aT>0)return;const bad=rt.err&&Math.random()<rt.err;this.aT=bad?1.6:0.12;if(bad){this.aH=Math.random()<0.5;return;}const D=this.D,k=this.pos();
  if(this.gust&&this.gust.f>AT.her[0]-40&&!this.gust.done){this.aH=this.e<0.16;return;}if(D.st==='fly'&&D.cy!=null&&(D.dir<0?D.kx>k.x-24:D.kx<k.x+24)){const over=D.ky-k.y;this.aH=this.e>0.86?false:this.e<0.22?true:over>=0;return;}this.aH=this.aH?this.e<0.72:this.e<0.40;};

 /* ================= the picture ================= */
 g.grass=function(c,front){const v=this.rt.vw,C=[['#4f7f33','#8fc25a'],['#5f9440','#a8d46c'],['#44702c','#7fb24c']],lim=AT.her[1]+2+this.add;for(const q of this.tuft){if(q.y>lim!==front)continue;const y=px(this.G(q.y));if(y>this.h+14||q.x<-v.l-10||q.x>650+v.r)continue;const w=this.windAt(q.x),b=w*(5.5+Math.sin(this.rt.t*(w>0.5?17:2.6)+q.p+q.x*0.05)*(w>0.5?1.6:0.9)),col=C[q.c],lit=w>0.55;for(let j=-1;j<2;j++){const h=q.h-(j?2.5:0),x=q.x+j*3;for(let i=0;i<4;i++){const k=i/3;R(c,px(x+b*k*k+j*k*1.5),px(y-h*(k*(1-w*0.22))),2,Math.ceil(h/4)+1,i>1?(lit?'#d9ee9a':col[1]):lit?col[1]:col[0]);}}}};
 /* the wind on the hill: a bright wave, brightest at its front */
 g.wave=function(c){const u=this.gust,v=this.rt.vw,t=this.rt.t;if(!u)return;for(let y=this.dy+190;y<this.dy+this.h+6;y+=5){if(y<254)continue;const X=y<300?640*Math.pow((y-254)/46,1/1.7):999,f=u.f-(y-254)*0.34+Math.sin(y*0.12+t*3)*9+Math.sin(y*0.31-t*5)*4,l=u.len+Math.sin(y*0.17)*26,put=(a,b,k)=>{a=Math.max(-Math.ceil(v.l),a);b=Math.min(b,X,640+v.r);if(b<=a)return;c.globalAlpha=k;R(c,px(a),this.G(y),px(b-a),5,'#f3ffb4');};put(f-l,f,0.12);put(f-l*0.72,f,0.09);put(f-58,f,0.15);put(f-20,f-2,0.24);}
  /* and the tips of the grass shine in it */for(const q of this.tuft){const w=this.windAt(q.x+37);if(w<0.5)continue;const y=this.G(q.y)-3,x=q.x+37;c.globalAlpha=0.55*w;const s=Math.sin(t*16+q.p*3)*2;R(c,px(x+s),px(y),7,1.4,'#fbffd8');R(c,px(x+s+5),px(y+9),5,1.4,'#fbffd8');}c.globalAlpha=1;};
 /* the pine leans, more the higher */
 g.pine=function(c,t){const im=pic(KIT),v=this.rt.vw;if(!im)return;const w=clamp(this.windAt(30),0,1),b=w*3.6+Math.sin(t*(1.2+w*9))*(0.5+w*0.9);for(let y=0;y<320;y+=8){const k=1-y/320,X=px(b*k*k*3)/3;c.drawImage(im,324,y,196,8,X,this.G(y),196,8);if(v.l>0){c.save();c.beginPath();c.rect(-v.l-2,this.G(y),v.l+2.4,8);c.clip();c.translate(X,0);c.scale(-1,1);c.drawImage(im,324,y,196,8,0,this.G(y),196,8);c.restore();}}};
 /* a string from hand to kite: loose ones hang */
 g.string=function(c,x0,y0,x1,y1,sag,col,shake){const mx=(x0+x1)/2+(shake?rnd(-1.6,1.6):0),my=(y0+y1)/2+sag+(shake?rnd(-1.6,1.6):0);for(const [w,f] of [[2.6,'rgba(255,255,255,0.35)'],[1.1,col]]){c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(mx,my,x1,y1);c.stroke();}c.lineWidth=1;};
 g.kiteDraw=function(c,x,y,z,rot,hers,o){o=o||{};const im=pic(KIT),q=this.size(z),t=this.rt.t,s=q[3];if(!im)return;const bx=x-Math.sin(rot)*q[2]*0.5,by=y+Math.cos(rot)*q[2]*0.5;
  /* the tail: bows on a string, streaming with the wind; from day 25 a small orange at the end */
  const w=o.still?0:clamp(this.windAt(x),0,1),n=hers?10:6,l=(hers?6.4:5)*s,P0=[[bx,by]];for(let i=1;i<=n;i++){const a=mix(1.35,0.45,w)+Math.sin(t*(5+w*7)-i*0.75)*(0.34+w*0.16)+rot*0.4,p=P0[i-1];P0.push([p[0]+Math.cos(a)*l,p[1]+Math.sin(a)*l]);}
  if(!o.noTail){c.strokeStyle=hers?'#7a1a26':'#24365e';c.lineWidth=1.4;c.beginPath();P0.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke();c.lineWidth=1;const col=hers?['#e8443e','#a81c2c']:['#f2dc9a','#5f8fcc'];for(let i=2;i<=n;i+=hers?2:3){if(hers&&this.orange&&i>=n)continue;const p=P0[i],a=Math.atan2(p[1]-P0[i-1][1],p[0]-P0[i-1][0]),b=4.6*s;c.save();c.translate(p[0],p[1]);c.rotate(a);for(const k of [-1,1]){c.fillStyle=INK;c.beginPath();c.moveTo(0,0);c.lineTo(-b*0.75,k*(b+1.2));c.lineTo(b*0.75,k*(b+1.2));c.fill();c.fillStyle=k<0?col[0]:col[1];c.beginPath();c.moveTo(0,0);c.lineTo(-b*0.5,k*b);c.lineTo(b*0.5,k*b);c.fill();}c.restore();}
   if(hers&&this.orange){const p=P0[n],a=pic(ORANGE);if(a){const k=(s>0.8?15:13)/a.naturalHeight;c.drawImage(a,p[0]-a.naturalWidth*k/2,p[1]-3,a.naturalWidth*k,a.naturalHeight*k);}}}
  c.save();c.translate(x,y);c.rotate(rot);c.drawImage(im,q[0],hers?0:70,q[1],q[2],-q[1]/2,-q[2]/2,q[1],q[2]);c.restore();};
 const limb=(c,x0,y0,x1,y1,w,f)=>{c.lineCap='round';for(const [z,s] of [[w+2.4,INK],[w,f]]){c.strokeStyle=s;c.lineWidth=z;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();}c.lineCap='butt';c.lineWidth=1;};
 const man=(c,who,x,y,row,fr,talk,t)=>{const b=H+'char-'+who,im=pic(b+(talk?'-talk.png':'-walk.png'));if(im)c.drawImage(im,talk?48*(2+Math.floor(t*7)%2):48*fr,talk?0:64*row,48,64,px(x-24),px(y-63),48,64);};
 g.herDraw=function(c,t){const y=this.F(AT.her[1]),lean=this.ph==='fly'?this.T*7:0,x=AT.her[0]+lean,k=this.kitePos(),a=k?Math.atan2(k.y-(y-34),k.x-x):-0.8,pull=this.hold&&this.ph==='fly',s=pull?Math.sin(t*13):0;this.hand0=[x+8+Math.cos(a)*8,y-32+Math.sin(a)*8];
  S.blob(c,x,y-1,14,0.3);man(c,'kh-her',x,y,2,lean>3.4?1:0,false,t);
  /* the reel in one hand, the string in the other: hand over hand when she pulls */
  const h=this.hand0,rx=x+12,ry=y-23,h2=[h[0]-Math.cos(a)*(pull?3+s*4:1),h[1]-Math.sin(a)*(pull?3+s*4:1)];limb(c,x+1,y-31,rx-2,ry,2.4,'#e0a274');c.save();c.translate(rx,ry);c.rotate(pull?-t*9:this.run>3?t*24:this.ph==='fly'?t*8:0);step(c,-5.5,-4.5,11,9,INK);R(c,-4.5,-3.5,9,7,'#c98f4e');R(c,-4.5,-1.5,9,3,'#fff6dc');c.restore();limb(c,x+1,y-33,h2[0],h2[1],2.4,'#ecb688');};
 g.kitePos=function(){if(this.ph==='snap')return null;if(this.ph==='tangle'){const a=this.t0*9+Math.PI,m=this.mid;return {x:m.x+Math.cos(a)*19,y:m.y+Math.sin(a)*15,z:this.pos().z,rot:a};}const p=this.pos();p.rot=this.tilt;if(this.ph==='ground'){p.y=this.F(edge(p.x)+30);p.rot=1.9;}return p;};
 g.people=function(c,t){const tk=this.talk&&this.talk.who,D=this.D,r=this.run1;
  /* Daniel */{const y=this.F(AT.him),x=D.x;S.blob(c,x,y-1,14,0.3);const up=D.st==='fly'||D.st==='tangle';man(c,'kh-him',x,y,D.row,D.mv?Math.floor(D.d/13)%4:0,tk===HIM&&!D.mv&&!up,t);const k=[x+(D.kx<x?-9:9),y-(up?44:30)];D.hand=k;if(D.st!=='rest')limb(c,x+(D.kx<x?-3:3),y-34,k[0],k[1],3,'#ecb688');}
  /* Dad */{const y=this.F(AT.dad[1]),h=this.hopD>0?Math.abs(Math.sin(this.hopD/0.35*Math.PI))*7:0;S.blob(c,AT.dad[0],y-1,14,0.3);man(c,'kh-dad',AT.dad[0],y-h,this.gust&&!this.gust.on&&!this.gust.done?1:2,0,tk===DAD,t);if(this.gust&&!this.gust.on&&!this.gust.done)limb(c,AT.dad[0]-3,y-35,AT.dad[0]-17,y-39+Math.sin(t*9)*2,3,'#ecb688');}
  /* Little Chloe jumps, or runs after the kite */if(!r){const y=this.F(AT.girl[1]),hi=this.hopG>0||this.ph==='fly'&&(this.e>0.62||this.gust&&this.gust.on),j=hi?Math.abs(Math.sin(t*7.5))*12:0;S.blob(c,AT.girl[0],y-1,12-j*0.3,0.3);man(c,'kh-girl',AT.girl[0],y-j,2,j>3?1:0,tk===GIRL&&!hi,t);if(j>2){limb(c,AT.girl[0]-2,y-j-22,AT.girl[0]-8,y-j-37,2.6,'#ecb688');limb(c,AT.girl[0]+4,y-j-22,AT.girl[0]+11,y-j-37,2.6,'#ecb688');}}};
 g.runner=function(c,t){const r=this.run1;if(!r)return;const y=this.F(AT.girl[1]);S.blob(c,r.x,y-1,12,0.3);man(c,'kh-girl',r.x,y,r.back?1:2,Math.floor(r.d/12)%4,false,t);if(r.back){this.kiteDraw(c,r.x,y-66,1,Math.sin(t*8)*0.15,true,{});limb(c,r.x-5,y-24,r.x-9,y-40,2.6,'#ecb688');limb(c,r.x+4,y-24,r.x+8,y-40,2.6,'#ecb688');}};
 g.clouds=function(c,t){const v=this.rt.vw,w=v.W+260;for(let i=0;i<5;i++){const x=((i*211+t*(4+i%3*2.4))%w)-v.l-170,y=this.top+4+((i*53)%89)/89*Math.max(20,this.G(136)-this.top-12);c.globalAlpha=0.55;[[0,0,86],[18,5,104],[-14,10,70],[34,14,58]].forEach(q=>R(c,px(x+q[0]*0.9),px(y+q[1]*0.8),q[2]*(0.8+i%2*0.35),3,'#fdf3dc'));}c.globalAlpha=1;
  /* wild geese go south */const gx=((t*21+120)%(w+500))-v.l-200,gy=this.top+30+Math.sin(t*0.3)*6;for(let i=0;i<7;i++){const a=i?Math.ceil(i/2):0,s=i%2?1:-1,x=gx-a*13,y=gy+a*6*s,f=Math.sin(t*7+i)>0?-2:1;R(c,x-3,y,7,2,'#4c5a68');R(c,x-5,y+f,4,1.6,'#4c5a68');R(c,x+3,y+f,4,1.6,'#4c5a68');}};
 g.draw=function(c,t){
  S.back(this,c,BACK,{y:65,low:44});const v=this.rt.vw;
  this.clouds(c,t);this.wave(c);this.pine(c,t);
  for(const l of this.streaks){c.globalAlpha=0.5*Math.sin(clamp(l.t/1.1,0,1)*Math.PI);R(c,l.x,l.y,l.l,1.6,'#fff');R(c,l.x+l.l*0.3,l.y+5,l.l*0.5,1.2,'#fff');}c.globalAlpha=1;
  const D=this.D,k=this.kitePos(),z=k?k.z:1;this.grass(c,false);
  /* the strings are behind the people, the kites in front of everything far */
  const base=this.hand0||[AT.her[0]+16,this.F(AT.her[1])-38];
  if(D.st!=='rest'&&D.hand)this.string(c,D.hand[0],D.hand[1],D.kx,D.ky,D.st==='fly'?8:22,'#3c4a66',false);
  if(this.ph==='snap'){const l=this.lost;this.string(c,base[0],base[1],base[0]+70,this.F(300),30,'#6b4a40');this.kiteDraw(c,l.x,l.y,l.z,Math.sin(t*9)*0.9,true);}
  else{const T=this.ph==='fly'?this.T:0;this.string(c,base[0],base[1],k.x,k.y-2,this.ph==='ground'?0:(1-clamp(T*2.4,0,1))*(this.hold?8:24)+2,T>0.55&&Math.sin(t*30)>0?'#e0301e':T>0.55?'#ff8a50':'#5a4038',T>0.55);}
  if(D.st==='rest'||D.st==='run'){this.people(c,t);this.kiteDraw(c,D.kx,D.ky,0.63,D.rot||0,false,{still:1,noTail:D.st==='rest'});}else{this.people(c,t);this.kiteDraw(c,D.kx,D.ky,D.st==='fall'?0.74:z,D.rot||0,false,{});}
  this.herDraw(c,t);if(k)this.kiteDraw(c,k.x,k.y,k.z,k.rot,true,{still:this.ph==='ground'});this.runner(c,t);
  /* he is coming: an arrow at his kite's height */
  if(D.st==='fly'&&D.cy!=null&&k&&D.t<2.6){const on=Math.sin(t*14)>0,x=D.kx+D.dir*30;if(on)for(let i=0;i<3;i++){c.fillStyle=INK;c.beginPath();const X=x+D.dir*i*10;c.moveTo(X-D.dir*1,D.ky-7);c.lineTo(X+D.dir*8,D.ky);c.lineTo(X-D.dir*1,D.ky+7);c.fill();c.fillStyle='#ffd43b';c.beginPath();c.moveTo(X,D.ky-4.4);c.lineTo(X+D.dir*5.4,D.ky);c.lineTo(X,D.ky+4.4);c.fill();}}
  this.grass(c,true);
  for(const l of this.leaves){c.globalAlpha=clamp((l.l-l.t)*3,0,1);const f=Math.sin(l.t*8+l.p)>0;R(c,l.x,l.y+0.7,f?6:3.4,f?2.2:3.6,'#2f4a22');R(c,l.x,l.y,f?5.4:2.8,f?1.6:2.8,l.c);}c.globalAlpha=1;
  for(const p of this.pops){const q=p.t/1.05,y=Math.max(this.top-2,p.y-ease(q*1.4)*20),x=clamp(p.x,40,600);c.globalAlpha=clamp((1-q)*3,0,1);for(const [a,b] of [[-2,0],[2,0],[0,-2],[0,2]])text(c,p.s,x+a,y+b,p.z,INK,'center','J');text(c,p.s,x,y,p.z,p.col,'center','J');}c.globalAlpha=1;
  this.help(c,t);this.words(c,t);};
 /* a hand that shows it, until she has done both twice; and again for the first two winds */
 g.help=function(c,t){const rt=this.rt,auto=rt.isAuto();if(this.ph!=='fly'&&!auto)return;const u=this.gust,wind=u&&!u.done&&u.f>AT.her[0]-150&&this.gusts<=2;if(auto){S.hand(c,470,this.F(338),this.aH);return;}
  if(!(this.did.hold<3||this.did.free<2||wind&&this.hold||this.T>0.55))return;const pull=!wind&&this.T<0.5&&(this.hold?this.e<0.74:this.e<0.46),x=430,y=this.F(330);S.hand(c,x,y+4,pull);if(pull)S.ring(c,x,y+2,13,t);P.plate(c,pull?(this.hold?'Pull...':'Hold to pull!'):this.hold?'Let go!':'Let it out...',x+76,y-6,{fill:pull||this.hold?GOLD:P.CREAM,foot:'#d99a1c',lip:'#fff0b8'});};
 g.words=function(c,t){const q=this.talk;if(!q)return;const w=q.who,v=this.rt.vw;
  if(w===HIM){/* beside him, so the kites stay free */const D=this.D,rt=D.x<400;S.beside(c,this.rt,{lines:[{s:q.s}],shown:true,x:D.x+(rt?24:-24),side:rt?'left':'right',y:this.F(AT.him)-56,ty:13});return;}
  const x=w===GIRL?(this.run1?clamp(this.run1.x,40,600):AT.girl[0]):AT.dad[0],y=this.F(AT.dad[1])-66;P.say(c,q.s,x,Math.max(y,72+(v?v.top:0)),{t,quiet:true,min:4,max:636,fill:'#fffdf4'});};

 /* ---------- the top bar and the card at the end ---------- */
 g.hud=function(c,rt,runner){const v=rt.vw,y=5+v.top;c.save();c.beginPath();c.rect(492,0,200+v.r,60+v.top);c.clip();runner(c,rt);c.restore();const im=pic(KIT),n=Math.floor(this.m),s=n+' m',e=' / '+this.lv.need,w1=textW(c,'100 m',20,'J'),w=w1+textW(c,e,20,'J')+42,ok=n>=this.lv.need;
  wood(c,6,y,w,28);if(im)c.drawImage(im,SZ[4][0],0,SZ[4][1],SZ[4][2],12,y+1,20.5,24.5);text(c,s,6+34+w1,y+13.5,20,ok?'#ffe08a':'#fff','right','J');text(c,e,6+34+w1,y+13.5,20,ok?'#ffe08a':'#e8c9a0','left','J');
  const X=6+w+5,WW=150,k=clamp(this.time/TIME,0,1),low=this.time<=10&&this.time>0;wood(c,X,y,WW,28);step(c,X+9,y+9,WW-18,9,INK);step(c,X+10,y+10,WW-20,7,'#5a3a22');step(c,X+10,y+10,Math.max(4,(WW-20)*k),7,low&&Math.sin(rt.t*9)>0?'#ff8a6a':low?'#e0503a':'#ffc93c');const sx=X+10+(WW-20)*k;step(c,sx-6,y+7,13,13,INK);step(c,sx-5,y+8,11,11,'#fff0b8');step(c,sx-3,y+10,7,7,'#ffb13c');};
 g.result=function(c){const rt=this.rt,r=rt.res||rt.makeResult(false),b=rt.resultButtons(),k=L.keysHints(),t=rt.t,on=Math.sin(t*4)>0.6&&rt.stateT>=0.8,bg=pic(BACK),im=pic(KIT),n=r.points==null?Math.floor(this.m):r.points,need=this.lv.need;
  wood(c,37,3,246,176);panel(c,42,24,236,150,'#fff4dc',{flat:1});text(c,r.text||'Good try!',160,14.5,16,'#ffe08a','center','J');
  /* how high it went: the hill, the string, the good flight's line */
  step(c,50,30,220,70,INK);c.save();c.beginPath();c.rect(51,31,218,68);c.clip();if(bg)c.drawImage(bg,0,110,436,190,51,16,218,95);const up=clamp(n/Math.max(need*1.35,1),0.06,0.96)*ease(rt.stateT/1.1),Y=m=>86-clamp(m/Math.max(need*1.35,1),0,1)*46,kx=112+up*110,ky=86-up*46;
  c.globalAlpha=0.9;for(let x=140;x<244;x+=6)R(c,x,Y(need)-0.5,3.4,1,'#fff');c.globalAlpha=1;text(c,need+' m',266,Y(need),9,'#fff','right','J');c.strokeStyle='#5a4038';c.lineWidth=0.8;c.beginPath();c.moveTo(105,87);c.quadraticCurveTo((105+kx)/2+6,(87+ky)/2+7,kx,ky);c.stroke();c.lineWidth=1;
  const d=pic(H+'char-kh-dad-walk.png'),q=pic(H+'char-kh-girl-walk.png'),h=pic(H+'char-kh-her-walk.png');if(h)c.drawImage(h,0,128,48,64,88,75,18,24);if(d)c.drawImage(d,0,128,48,64,74,74,18,24);if(q)c.drawImage(q,0,128,48,64,62,77-Math.abs(Math.sin(t*6))*3,18,24);
  if(im){c.save();c.translate(kx,ky);c.rotate(0.12+Math.sin(t*2)*0.08);c.drawImage(im,SZ[4][0],0,SZ[4][1],SZ[4][2],-8,-9.5,16,19);c.restore();}c.restore();
  text(c,n+(n===1?' metre':' metres'),160,111.5,20,INK,'center','J');text(c,r.best!=null&&r.best>0?(r.newBest&&r.won?'Your best so far!':'Best: '+r.best+' metres'):'A good flight is '+need+' metres.',160,125,11,r.newBest&&r.won?'#2f8f73':'#6b5a45','center');
  if(r.coins){P.coin(c,143,130.5);text(c,'+'+r.coins,158,136.5,15,'#8a5a32','left','J');}
  const btn=(q,s,main,sel)=>{panel(c,q.x,q.y,q.w,q.h,main?(on?'#3aa587':P.TEAL):P.CREAM,main?{lip:'#8fdcc0',foot:'#1c5c49'}:{});text(c,s,q.x+q.w/2-(main&&k?8:0),q.y+q.h/2-0.8,main?14:11,main?'#fff':INK,'center',main?'J':0);if(main&&k){step(c,q.x+q.w-20,q.y+4,12,q.h-9,INK);step(c,q.x+q.w-19,q.y+5,10,q.h-11,P.CREAM);text(c,'E',q.x+q.w-14,q.y+q.h/2-0.8,11,INK,'center','J');}if(sel){c.strokeStyle=GOLD;c.lineWidth=2;c.strokeRect(q.x-2,q.y-2,q.w+4,q.h+4);c.lineWidth=1;}};
  btn(b.again,'Again',false,k&&rt.resultSel===0);btn(b.go,'Go on',true,k&&rt.resultSel===1);};
 /* everything they can say, for the recordings */
 g.allLines=function(){const o=[];for(const k in SAY)(Array.isArray(SAY[k][0])?SAY[k]:[SAY[k]]).forEach(l=>o.push([l[0],l[1]]));return o;};
 return g;});
})();
