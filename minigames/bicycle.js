/* EnglishTown fun break: Two on a Bicycle (September, Kite Hill, Dad's old green bicycle). From the orchard, past the rice, through the
   village to the big tree in the square, with twelve oranges in the front basket. What is still in it at the end is the score.
   One thumb: slide up and down anywhere to steer across the road; a tap anywhere (or the bell in the corner) rings the bell.
     - The bell: Auntie Egg's hens run, and the man who carries a door steps aside. A hen that did not hear it rides in the basket.
     - Steering: puddles, the noodle man's stools, Lao Yi's ball and the buffalo hear nothing. Every bump throws oranges out.
     - Balance: the wind, and the one behind who leans over to wave, pull the bicycle across the road; hard steering makes it wobble.
     - More oranges: some lie on the road, and Dad runs beside them for a moment, shouting advice and throwing three more.
     - The end: Granny Tao's washing. They ride straight through it, come out in the square with a pillowcase on, and the town waves.
   Who rides: Daniel pedals and Chloe sits sideways on the rack; or, for Mum (days 13, 20 and 28), Chloe pedals and Little Chloe sits in the
   bamboo chair. The game picks by itself: Mum's jobs (ctx.voice khmum or ctx.place market) or ctx.rider 'girl' or 'him'; else they take turns.
   About 50 seconds; the levels are faster, fuller and windier. No English test, no hearts (fun.js).
   Pictures: kh-bicycle-riders (tools/draft/september/bicycle_riders.py), kh-bicycle-road and -kit (bicycle_kit.py). Units: art pixels of the
   640-wide view; heights are rows of a 360-high painting (oy moves it), x along the road is in the same pixels.
   Parts of this file: numbers, what they say, the road (what comes when), a round, steering and the bell, what stands on the road, time,
   the washing and the square, self-play, drawing, the bar and the last card.
   Needs minigames.js, parts.js, stage.js and fun.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage||!MiniGames.fun)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,wood,INK,GOLD}=P;
const W='assets/world/',H='assets/characters/',RID=W+'kh-bicycle-riders.png',KIT=W+'kh-bicycle-kit.png',ROAD=W+'kh-bicycle-road.png',SQUARE=W+'bg-kh-square.png',TOP=W+'kh-toporanges-kit.png',STOOL=W+'kh-prop-stool.png',BAM=W+'kh-prop-bamboo.png',TREE=W+'kh-prop-orange-tree.png',BIGTREE=W+'prop-banyan.png',COW=W+'kh-prop-buffalo.png',CRATE=W+'prop-kh-crate.png',EMPTY=W+'prop-kh-crate-empty.png';
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k);},rnd=(a,b)=>a+Math.random()*(b-a),px=Math.round,sheet=(w,k)=>H+'char-'+w+'-'+(k||'walk')+'.png';

/* ---------- numbers ---------- */
/* a level: speed, how long the road is, the space between two things, how strong the wind is, what a good ride keeps */
const LV=[null,{v:138,len:6600,gap:300,wind:34,need:9},{v:164,len:7900,gap:262,wind:46,need:10},{v:190,len:9200,gap:236,wind:58,need:11}];
const START=12,FULL=20,RX=196,LO=254,HI=348,BASKET=31;      /* the saddle on the screen, the road's edges, the basket in front of the saddle */
const CW=112,CH=96,CX=50,CY=92;                             /* a cell of the riders' sheet and the ground under the saddle in it */

/* ---------- what they say: A Daniel with Chloe behind him, B Chloe with Little Chloe behind her ---------- */
const HIM='bf',GIRL='khgirl',DAD='khdad',MUM='khmum',TAO='khtao',YI='khyi',NOOD='khnoodle',EGG='khegg',DOOR='khbarber',CHESS='khchess',RICE='khricer',POST='khposter',FARM='khfarmer';
const A={start:[[HIM,"Hold on! I'm a very good driver."],[HIM,'Hold on tight. This is my first bicycle!']],wet:[[HIM,'My socks! My only dry socks!'],[HIM,'It was a small puddle. With a big hole.'],[HIM,'Sorry! Are you wet, too?']],
 hens:[[HIM,'Good morning, ladies!'],[HIM,'Thank you, ladies!']],oops:[[HIM,'Sorry! Sorry! Sorry!'],[HIM,'She came out of nowhere!']],ride:[[HIM,"There's a hen in the basket."],[HIM,'She wants a ride, I think.']],
 cowbell:[[HIM,"He heard us. He doesn't care."],[HIM,"I rang the bell! He's still here."]],cow:[[HIM,'Excuse me, sir.'],[HIM,'He ate our orange!']],wind:[[HIM,"Whoa! Who's pushing us?"],[HIM,'Hold my hair! No, hold me!']],
 lean:[[HIM,'Sit still, please! ...Okay, wave.'],[HIM,"Don't lean! It goes where you lean!"]],wobble:[[HIM,'Whoa, whoa, whoa!'],[HIM,"I'm fine! We're fine!"]],few:[[HIM,'The basket feels very light.']],
 wash:[HIM,'I see it! I see it!'],dark:[HIM,"Are we there? It's very dark."]};
const B={start:[[GIRL,'Go, Big Sister! Go, go, go!'],[GIRL,"I'm the driver. You do the legs."]],wet:[[GIRL,'Again! Again!'],[GIRL,'My shoes can swim!'],[GIRL,'I drank some!']],
 hens:[[GIRL,'Bye-bye, hens!'],[GIRL,'Run, chicken, run!']],oops:[[GIRL,'She flew! Do it again!'],[GIRL,"Sorry, chicken! She's new!"]],ride:[[GIRL,'Can we keep her?'],[GIRL,'Now there are three of us!']],
 cowbell:[[GIRL,'Move, please! ...He said no.'],[GIRL,"He's sleeping. With his eyes open."]],cow:[[GIRL,"He's bigger than us!"],[GIRL,'He ate it! He likes it!']],wind:[[GIRL,'My hair is flying!'],[GIRL,"Whee! We're a kite!"]],
 lean:[[GIRL,'Look! A snail!'],[GIRL,'Hello! Hello! Look at me!']],wobble:[[GIRL,'Wobble, wobble!'],[GIRL,'Are you dancing?']],few:[[GIRL,'I only ate one.']],
 wash:[GIRL,'Shut your eyes, Big Sister!'],dark:[GIRL,"Big Sister, you're a pillow!"]};
/* no "tomorrow" on the last day: she goes home on the evening train (story.md, day 30) */
const lastDay=ctx=>{let d=ctx&&+ctx.day||0;try{const s=window.ET&&ET.S&&ET.S();if(!d&&s&&!window.PRACTICE)d=s.day|0;}catch(e){}return d>=30;};
const SAY={hens:[[EGG,'Thank you! They never listen to me.']],hit:[[EGG,'Hey! My hens!'],[EGG,'That one was asleep!']],ball:[[YI,'Mine!'],[YI,'My ball! Mine!']],stool:[[NOOD,"My stools! I've just washed them!"],[NOOD,'Hey! That one had four legs!']],stools:[[NOOD,'Careful! Wet stools!']],
 blind:[[DOOR,"Hello? I can't see a thing!"],[DOOR,'Is there a road here?']],aside:[[DOOR,'Oh! Thank you for the bell!'],[DOOR,'I heard that! After you.']],door:[[DOOR,'Ow! Who put a bicycle here?'],[DOOR,'Knock first, please!']],
 dad:[[DAD,'Look at the road! Not at me!'],[DAD,'Not so fast! ...No, faster!'],[DAD,"It's a good bicycle! It only bites a little!"]],toss:[[DAD,'Catch!'],[DAD,'Three more! Catch!']],bye:[[DAD,"Wait. Who's at the stall? Nobody!"],[DAD,'Oh no. I left the stall open!']],
 folk:{kh1:[CHESS,'Two on a bicycle? We were five!'],kh2:[POST,"You're faster than my letters!"],kh3:[RICE,'Nice bell! My buffalo wants one.'],kh4:[FARM,'My oranges! Slowly, please!']},ring:[[CHESS,"I'm old, not deaf!"]],
 wash:[TAO,'My washing! Stop!'],win:[[MUM,'So many! My husband drops more.'],[MUM,"That's nearly all of them! Thank you!"],[DAD,'I told you. A good bicycle!']],lose:[[MUM,'The road has more oranges than we do.'],[DAD,'Good bicycle. Bad road.']],none:[[MUM,'An empty basket. Very clean.']],egg:[[EGG,'And that egg is mine!']],last:[[TAO,"That's my pillowcase."],[DAD,'Same time tomorrow?']]};
const FOLK={kh1:'kh-chess',kh2:'kh-post',kh3:'kh-rice',kh4:'jo',kh5:'kh-kid1',kh6:'kh-tea',kh7:'kh-kid3'};
/* whose arm waves in which sleeve */
const SLEEVE={'kh-mum':'#e6dcc8','kh-dad':'#a9c8e6','kh-tao':'#8a6f9a','kh-post':'#3f6b4c','kh-noodle':'#f3f5f6','kh-egg':'#e8821e','kh-girl':'#f3f5f6','kh-yi':'#8fd6b4',him:'#434c2e','kh-him':'#434c2e'};
let turnAbout=0;                                            /* who rides when nobody says: they take turns */

MiniGames.titles.bicycle='Two on a Bicycle';
MiniGames.register('bicycle',function(){
 const g={view:{minH:288},voice:DAD,controls:'tap',capX:392,cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:'TWO ON A BICYCLE',card:{host:'Dad',face:H+'face-kh-dad.png',goal:'Slide to steer. Tap for the bell. Keep the oranges in!'}};
 g.LV=LV;
 g.makeWords=function(list,ctx,opts){this.level=clamp((opts&&opts.level)|0||1,1,3);this.ctx=ctx||{};this.lastDay=lastDay(ctx);return [];};
 g.who=function(){const c=this.ctx||{};if(c.rider)return c.rider==='girl'?1:0;if(c.voice===MUM||c.place==='market')return 1;return turnAbout++%2;};

 /* ================= the road: what comes when ================= */
 /* each one puts its things on the road from X on and says how long it is */
 const LANE=[266,300,334],PUD=[[58,16,224,30],[44,13,286,30],[34,10,334,30]];
 const puddle=(x,y,n)=>({k:'puddle',x,y,n,hw:PUD[n][0]/2-7,hd:PUD[n][1]/2-1});
 const COME={
  puddle(g,X){g.add(puddle(X,pick(LANE),0));return 40;},
  puddles(g,X){const l=g.level,o=shuffle(LANE);for(let i=0;i<=l;i++)g.add(puddle(X+i*(150-l*8),o[i%3]+rnd(-6,6),i%2?1:0));return l*(150-l*8);},
  row(g,X){const p=rnd(0,6),a=rnd(24,36);for(let i=0;i<4;i++)g.add({k:'orange',x:X+i*46,y:300+Math.sin(p+i*0.8)*a,hw:4,hd:9});if(g.level>1){const y=300+Math.sin(p+2.4)*a;g.add(puddle(X+230,y,2));}return 200;},
  hens(g,X){const n=4+g.level;for(let i=0;i<n;i++)g.add({k:'hen',x:X+rnd(0,70),y:mix(LO+4,HI-2,(i+0.5)/n)+rnd(-4,4),c:i%3,f:Math.random()<0.5,ph:rnd(0,6),hw:7,hd:7,z:0});g.folk(X+40,'kh-egg',EGG);return 90;},
  ball(g,X){g.add({k:'ball',x:X+60,y:LO+8,d:1,sp:62+g.level*14,t:0,hw:6,hd:7,z:0});g.folk(X+90,'kh-yi',YI,SAY.ball[0]);return 130;},
  buffalo(g,X){const up=Math.random()<0.5;g.add({k:'cow',x:X+50,y:up?284:330,hw:42,hd:13,up});if(g.level>1)g.add(puddle(X+230+rnd(0,30),up?272:326,1));g.folk(X+20,'kh-kid3');return g.level>1?260:110;},
  stools(g,X){const n=1+g.level,d=168-g.level*8;let q=1+(Math.random()*2|0);for(let i=0;i<n;i++){for(let r=0;r<5;r++)if(r!==q&&r!==q+1)g.add({k:'stool',x:X+i*d,y:260+r*20,hw:9,hd:6,z:0});const o=[0,1,2,3].filter(v=>v!==q&&Math.abs(v-q)<3);q=pick(o);}g.folk(X+30,'kh-noodle',NOOD,SAY.stools[0]);return (n-1)*d+20;},
  door(g,X){g.add({k:'door',x:X+150,y:rnd(280,320),hw:15,hd:9,d:0});return 150;},
  dad(g,X){g.add({k:'dad',x:X,ev:1});return LV[g.level].v*4.4;},
  wind(g,X){const d=pick([-1,1]);g.add({k:'wind',x:X,ev:1,d});g.add(puddle(X+210,d>0?332:268,0));if(g.level>1)g.add(puddle(X+360,300,1));return g.level>1?380:240;},
  look(g,X){g.add({k:'look',x:X,ev:1});g.add(puddle(X+250,262,1));return 270;}};
 g.add=function(o){this.items.push(o);return o;};
 g.folk=function(x,who,id,line,y){this.items.push({k:'folk',x,y:y||246,who,id,line,ph:rnd(0,6)});};
 g.lay=function(){const q=this.lv,parts=[[['puddle','hens'],['row','puddles','ball','wind']],[shuffle(['buffalo','dad','hens']),['row','puddles','wind','look','ball']],[shuffle(['stools','door','ball']),['hens','look','puddles','stools','door']]];
  let X=420;parts.forEach(([must,rest],i)=>{const end=q.len*(i+1)/3-(i===2?240:0);let list=must.concat(shuffle(rest));while(X<end-120&&list.length){X+=COME[list.shift()](this,X)+q.gap*rnd(0.9,1.15);if(!list.length)list=shuffle(rest);}});
  /* people at the side of the road, where nothing else stands */
  const L1=this.len,at=[['kh4',L1*0.05],['kh3',L1*0.46],['kh7',L1*0.55],['kh1',L1*0.72],['kh2',L1*0.86],['kh5',L1*0.79],['kh6',L1*0.93]];
  for(const [k,x] of at){let y=x;while(this.items.some(o=>o.k==='folk'&&Math.abs(o.x-y)<70))y+=40;this.folk(y,FOLK[k],SAY.folk[k]&&SAY.folk[k][0],SAY.folk[k]);}};

 /* ================= a round ================= */
 g.init=function(rt){
  this.rt=rt;MiniGames.fun(rt,this,{better:'more',unit:s=>s+(s===1?' orange':' oranges')});this.frame(rt);
  S.preload([RID,KIT,ROAD,SQUARE,TOP,STOOL,BAM,TREE,BIGTREE,COW,CRATE,EMPTY,H+'face-kh-dad.png'].concat(...['kh-dad','kh-mum','kh-girl','kh-yi','kh-tao','kh-noodle','kh-egg','kh-post','kh-rice','kh-barber','kh-tea','kh-chess','kh-kid3','kh-him','jo'].map(S.hostPics)));
  this.lv=LV[this.level];this.len=this.lv.len;this.pair=this.who();this.T=this.pair?B:A;this.ph='ride';this.t0=0;this.dist=0;this.v=this.lv.v*0.5;this.y=300;this.want=300;this.vy=0;this.tick=0;
  this.n=START;this.fly=[];this.toss=[];this.hop=0;this.hopV=0;this.seat=0;this.seatV=0;this.safe=0;this.slow=0;this.fright=0;this.wob=0;this.lean=0;this.wind=0;this.windT=0;this.look=0;this.bellT=9;this.cool=0;this.rings=0;this.jolt=0;
  this.henIn=null;this.egg=false;this.dad=null;this.wash=null;this.talk=null;this.quiet=0.5;this.pops=[];this.bits=[];this.leaves=[];this.fing=null;this.used={slide:false,bell:false};this.glow=0;this.auD=0;this.auT=300;this.auN=0;this.few=false;this.henN=0;this.items=[];this.lay();
  if(rt.vw)this.onView(rt.vw);};
 g.begin=function(){this.say(this.T.start,2.2,1);};
 g.onView=function(v){this.h=px(v.H);this.oy=v.H<=360?px(v.H-360):px((v.H-360)*0.55);this.dy=S.shift(this.rt,65);this.hi=Math.min(HI,this.h-(v.bot||0)-this.oy-8);this.bell={x:8-Math.min(v.l,0),y:this.h-(v.bot||0)-58,w:60,h:50};};
 /* its own score instead of the hearts, its own last card, and a second finger that rings while the first one steers */
 g.frame=function(rt){const pr=Object.getPrototypeOf(rt),me=this;rt.drawView=function(){const o=P.hud;P.hud=(c,r)=>me.hud(c,r,o);try{pr.drawView.call(this);}finally{P.hud=o;}};rt.drawResult=c=>me.result(c);
  rt.plan=()=>({n:100,done:Math.min(100,Math.floor(100*me.dist/me.len)),open:0});
  rt.pointer=function(x,y,e){if(this.hand&&this.state==='play'&&!this.paused&&e&&e.pointerId!==this.hand.id&&!e.isPrimary){me.ring();return true;}return pr.pointer.call(this,x,y,e);};};
 /* one short line at a time; must: it cuts in. at: what it stands over ({x along the road, y} or nothing for the riders) */
 g.say=function(l,len,must,at){if(!l||!must&&(this.talk||this.quiet>0))return;if(Array.isArray(l[0]))l=pick(l);this.talk={who:l[0],s:l[1],at,t:len||clamp(0.9+l[1].length*0.045,1.4,2.8)};this.quiet=0.7;S.speak(this.rt,[l]);};
 g.onHear=function(){this.say(this.talk?[this.talk.who,this.talk.s]:this.T.start,2.2,1,this.talk&&this.talk.at);};
 g.onHint=function(){this.glow=3.2;};
 g.pop=function(s,x,y,col){this.pops.push({s,x,y,t:0,col:col||'#ffe08a'});if(this.pops.length>8)this.pops.shift();};
 g.bit=function(x,y,n,cols,up){for(let i=0;i<n&&this.bits.length<90;i++)this.bits.push({x:x+rnd(-8,8),y,z:rnd(0,6),vx:rnd(-60,70),vy:rnd(-14,14),vz:rnd(up*0.4,up),t:0,l:rnd(0.35,0.8),c:pick(cols),s:pick([2,2,3])});};

 /* ================= steering and the bell ================= */
 g.onDown=function(x,y){if(this.ph!=='ride'||y<36+(this.rt.vw?this.rt.vw.top:0))return false;const b=this.bell;this.fing={x,y,y0:y,t:0,far:0,bell:x<b.x+b.w+6&&y>b.y-6};if(this.fing.bell)this.ring();return true;};
 g.onMove=function(x,y){const f=this.fing;if(!f)return;const d=y-f.y;f.y=y;f.far=Math.max(f.far,Math.abs(y-f.y0));if(f.far<4)return;this.want=clamp(this.want+d*1.35,LO-4,this.hi+2);if(f.far>14)this.used.slide=true;};
 g.onUp=function(x,y,cancel){const f=this.fing;this.fing=null;if(f&&!cancel&&!f.bell&&f.far<7&&f.t<0.45)this.ring();};
 g.onAct=function(){this.ring();};
 g.sx=function(x){return RX+x-this.dist;};
 g.ring=function(){
  if(this.ph!=='ride'||this.cool>0)return;this.cool=0.32;this.bellT=0;[0,0.09].forEach(d=>{Sound.tone(2093,0.16,'sine',0.07,null,d);Sound.tone(2637,0.22,'sine',0.05,null,d+0.02);});
  let heard=false,hens=false;
  for(const o of this.items){const d=o.x-this.dist;if(d<-10||d>330)continue;
   if(o.k==='hen'&&!o.run){heard=true;const up=o.y<this.y+rnd(-10,10)&&o.y<330;o.run=up?-1:1;o.wait=rnd(0,0.18);o.ah=rnd(20,90);hens=true;}
   else if(o.k==='door'&&!o.aside){heard=true;o.aside=o.y<304?-1:1;this.say(SAY.aside,1.8,1,o);}
   else if(o.k==='cow'&&!o.rung){heard=true;o.rung=true;Sound.tone(130,0.5,'sawtooth',0.05,95);o.moo=1.2;this.say(this.T.cowbell,2.2);}}
  if(heard){this.used.bell=true;this.rings=0;if(hens&&!this.talk){this.henN=(this.henN|0)+1;const e=this.items.find(q=>q.k==='folk'&&q.who==='kh-egg'&&Math.abs(q.x-this.dist-150)<330);if(this.henN%2===0&&e)this.say(SAY.hens,1.8,1,e);else this.say(this.T.hens,1.6,1);}}else if(++this.rings>=5){this.rings=0;const o=this.items.find(q=>q.k==='folk'&&q.who==='kh-chess'&&Math.abs(this.sx(q.x)-320)<260);if(o)this.say(SAY.ring,1.8,1,o);}
  if(this.henIn&&this.henIn.t>0.8)this.henOff();};

 /* ================= oranges out, oranges in ================= */
 g.basket=function(){return {x:this.dist+BASKET,z:46+this.hop};};
 g.out=function(n){for(let i=0;i<n&&this.n>0;i++){this.n--;const b=this.basket();this.fly.push({x:b.x+rnd(-5,5),y:this.y+rnd(-2,4),z:b.z+4,vx:this.v*0.55+rnd(-20,60),vy:rnd(-46,46),vz:rnd(80,140),t:0});}
  if(this.n<=3&&!this.few&&this.n>0){this.few=true;this.say(this.T.few,1.8);}};
 g.bump=function(n,hard){if(this.safe>0)return false;this.safe=1.05;this.slow=Math.max(this.slow,hard?0.9:0.45);this.fright=0.95;this.hopV=95;this.seatV=165;this.jolt=0.5;const had=this.n;this.out(n);if(had>this.n)this.pop('-'+(had-this.n),RX+BASKET+4,this.y-66,'#ff9a7a');Sound.boing();return true;};
 g.into=function(n,x,y,z){this.toss.push({x,y,z:z||6,t:0,n});};

 /* ================= what stands on the road ================= */
 g.touch=function(o){const d=o.x-this.dist;return d<36+(o.hw||0)&&d>-30-(o.hw||0)&&Math.abs(o.y-this.y)<5+(o.hd||0);};
 g.things=function(dt){
  const y=this.y,T=this.T,t=this.rt.t;
  for(const o of this.items){
   if(o.gone)continue;const d=o.x-this.dist;if(d<-440){o.gone=true;continue;}if(d>560)continue;
   if(o.ev){if(d<=0){o.gone=true;this[o.k+'On'](o);}continue;}
   if(o.k==='puddle'){if(!o.hit&&this.touch(o)&&this.hop<4){o.hit=true;this.bit(this.dist+24,y,16,['#8fc0d6','#b9dcea','#ffffff','#5f8fae'],170);Sound.tone(520,0.16,'sawtooth',0.035,140);if(this.bump(1))this.say(T.wet,1.8);}}
   else if(o.k==='orange'){if(this.touch(o)){o.gone=true;this.into(1,o.x,o.y);}}
   else if(o.k==='hen')this.hen(o,dt,d);
   else if(o.k==='ball'){
    if(o.kick){o.x+=o.vx*dt;o.y+=o.vy*dt;o.vz-=420*dt;o.z=Math.max(0,o.z+o.vz*dt);if(o.z<=0&&o.vz<0)o.vz*=-0.55;o.vx*=1-dt*0.8;o.t+=dt*3;continue;}
    if(d<430){o.t+=dt;o.y+=o.d*o.sp*dt;if(o.y>this.hi-4)o.d=-1;if(o.y<LO+2)o.d=1;o.z=Math.abs(Math.sin(o.t*4.2))*15;
     if(o.z<11&&this.touch(o)){o.kick=1;o.vx=this.v+rnd(60,110);o.vy=rnd(-40,-10);o.vz=150;if(this.bump(1))this.say(SAY.ball,1.6,1,o);}}}
   else if(o.k==='cow'){if(o.moo>0)o.moo-=dt;if(!o.hit&&this.touch(o)){o.hit=true;o.moo=1.4;o.ate=2.6;this.v=0;this.dist-=10;this.bump(2,1);this.slow=1.3;Sound.tone(130,0.6,'sawtooth',0.06,90);this.say(T.cow,2,1);this.push=o.up?this.hi-10:LO+2;}if(o.ate>0)o.ate-=dt;}
   else if(o.k==='stool'){if(o.kick){o.x+=o.vx*dt;o.y+=o.vy*dt;o.vz-=430*dt;o.z+=o.vz*dt;o.rot+=o.vr*dt;if(o.z<=0){o.z=0;if(o.vz<-60){o.vz*=-0.4;o.vx*=0.5;}else{o.vx=o.vy=o.vr=0;}}}
    else if(this.touch(o)){o.kick=1;o.vx=this.v+rnd(20,80);o.vy=rnd(-30,30);o.vz=150;o.rot=0;o.vr=pick([-7,7]);Sound.tone(220,0.09,'square',0.05,120);if(this.bump(1))this.say(SAY.stool,1.9,1,this.items.find(q=>q.who==='kh-noodle'&&Math.abs(q.x-o.x)<620));}}
   else if(o.k==='door'){
    if(o.aside){const to=o.aside<0?242:this.hi+18;if(d>-60)o.y+=clamp(to-o.y,-130*dt,130*dt);o.mv=Math.abs(to-o.y)>1;}
    else if(d<470){o.x-=30*dt;o.mv=true;if(!o.said&&d<400){o.said=true;this.say(SAY.blind,1.9,1,o);}if(!o.hit)o.y+=clamp(clamp(y,266,this.hi-8)-o.y,-34*dt,34*dt);
     if(!o.hit&&this.touch(o)){o.hit=true;o.spin=0.7;this.bump(2,1);Sound.bang&&Sound.tone(110,0.18,'square',0.08,60);this.say(SAY.door,2,1,o);o.aside=o.y<304?-1:1;}}if(o.spin>0)o.spin-=dt;}
   else if(o.k==='folk'){if(o.line&&!o.said&&d<230&&d>-20&&!this.talk){o.said=true;this.say(o.line,2.1,0,o);}}}
  this.items=this.items.filter(o=>!o.gone);};
 g.hen=function(o,dt,d){
  if(o.up){o.t+=dt;o.vz-=300*dt;o.z+=o.vz*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;if(o.z<=0&&o.vz<0){o.up=false;o.z=0;o.run=o.y<300?-1:1;o.wait=0;o.ah=0;o.hit=true;}return;}
  if(o.run){if(o.wait>0){o.wait-=dt;return;}const e=o.run<0?238+(o.ph*2|0):372;if(Math.abs(e-o.y)>2){o.y+=o.run*108*dt;o.mv=true;if(o.ah>0&&d<220){o.x+=(this.v*0.55)*dt;o.ah-=dt*60;}o.z=Math.abs(Math.sin(this.rt.t*16+o.ph))*4;if(Math.random()<dt*2)this.feather(o);}else{o.mv=false;o.z=0;if(o.run>0)o.gone=true;}}
  if(!o.hit&&this.touch(o)&&o.y>LO-6){o.hit=true;for(let i=0;i<5;i++)this.feather(o);[0,0.08,0.18].forEach(q=>Sound.tone(900+rnd(-80,200),0.09,'sawtooth',0.05,600,q));
   const first=this.bump(1);if(!this.henIn&&first){o.gone=true;this.henIn={t:0,c:o.c,l:rnd(5,6.5),f:0};this.say(this.T.ride,2,1);}else{o.up=true;o.t=0;o.vz=rnd(120,170);o.vx=this.v*0.9+rnd(-30,60);o.vy=o.y<this.y?-60:60;if(first)this.say(Math.random()<0.5?this.T.oops:SAY.hit,1.8,1);}}};
 g.feather=function(o){if(this.leaves.length<60)this.leaves.push({x:o.x+rnd(-6,6),y:o.y-10-(o.z||0),vx:this.v*0.3+rnd(-30,30),vy:rnd(-40,10),g:26,t:0,l:rnd(0.8,1.5),p:rnd(0,6),k:o.c});};
 g.henOff=function(){const h=this.henIn;if(!h)return;this.henIn=null;const b=this.basket();this.add({k:'hen',x:b.x,y:this.y+2,c:h.c,z:b.z,up:true,t:0,vz:90,vx:this.v+50,vy:this.y<300?52:-52,hit:true,hw:7,hd:7,ph:0});for(let i=0;i<4;i++)this.feather({x:b.x,y:this.y,z:50,c:h.c});if(!this.egg){this.egg=true;this.pop('An egg!',RX+BASKET+14,this.y-72,'#fff6dc');}[0,0.1,0.22].forEach(q=>Sound.tone(760,0.08,'sawtooth',0.04,980,q));};
 /* ---------- Dad runs beside them ---------- */
 g.dadOn=function(){this.dad={x:this.dist-RX-60,t:0,y:LO-6,n:0,st:'run'};};
 g.dadStep=function(dt){const q=this.dad;if(!q)return;q.t+=dt;
  if(q.st==='run'){const to=this.dist+92,gap=to-q.x;q.x+=this.v*dt+clamp(gap,-160*dt,230*dt);
   if(!q.a&&q.t>0.9){q.a=1;this.say(SAY.dad,2,1,q);}if(q.t>2.2+q.n*0.85&&q.n<3){if(!q.n)this.say(SAY.toss,1.5,1,q);q.n++;q.arm=0.35;const T=1.25;this.fly.push({air:1,x0:q.x+8,y0:q.y,x:q.x,y:q.y,z:40,t:0,T,x1:this.dist+this.v*T+BASKET,y1:clamp(this.y+pick([-1,1])*rnd(26,50+this.level*6),LO+6,this.hi-6)});Sound.pop();}
   if(q.arm>0)q.arm-=dt;if(q.t>5.3){q.st='stop';q.t=0;this.say(SAY.bye,2.1,1,q);}}
  else if(q.t>1){q.x-=150*dt;q.back=true;if(q.x<this.dist-RX-80-(this.rt.vw?this.rt.vw.l:0))this.dad=null;}};
 g.windOn=function(o){this.wind=o.d;this.windT=2.7;this.say(this.T.wind,1.7);for(let i=0;i<5;i++)Sound.tone(190+i*34,0.6,'sine',0.035,120,i*0.15);};
 g.lookOn=function(){this.look=2.1;this.say(this.T.lean,2,1);};

 /* ================= time ================= */
 g.update=function(dt){
  const rt=this.rt;this.t0+=dt;if(this.quiet>0&&!this.talk)this.quiet-=dt;if(this.talk&&(this.talk.t-=dt)<=0)this.talk=null;if(this.cool>0)this.cool-=dt;if(this.glow>0)this.glow-=dt;this.bellT+=dt;if(this.fing)this.fing.t+=dt;
  if(this.ph==='ride'||this.ph==='wash')this.ride(dt);else if(this.ph==='square')this.square(dt);
  /* the bounce: the bicycle a little, the people more */
  this.hopV-=520*dt;this.hop=Math.max(0,this.hop+this.hopV*dt);if(this.hop<=0&&this.hopV<0)this.hopV=0;this.seatV-=640*dt;this.seat=Math.max(0,this.seat+this.seatV*dt);if(this.seat<=0&&this.seatV<0)this.seatV=0;if(this.jolt>0)this.jolt-=dt;if(this.fright>0)this.fright-=dt;
  for(const p of this.pops)p.t+=dt;this.pops=this.pops.filter(p=>p.t<0.95);for(const b of this.bits){b.t+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vz-=520*dt;b.z=Math.max(0,b.z+b.vz*dt);}this.bits=this.bits.filter(b=>b.t<b.l);
  for(const l of this.leaves){l.t+=dt;l.x+=(l.vx+Math.sin(l.t*6+l.p)*20)*dt;l.vy+=(l.g||0)*dt;l.y+=l.vy*dt;}this.leaves=this.leaves.filter(l=>l.t<l.l);
  this.air(dt);if(this.wash)this.washing(dt);};
 g.ride=function(dt){
  const q=this.lv,rt=this.rt,k=clamp(this.dist/this.len,0,1);let vt=q.v*(0.9+0.32*k)*(this.slow>0?0.42:1);if(this.slow>0)this.slow-=dt;if(this.safe>0)this.safe-=dt;
  /* the first puddle and the first hens wait a little, until she has found out how */
  if(this.level===1&&!rt.isAuto()&&this.ph==='ride'){const f=this.items.find(o=>o.k==='puddle'),h=this.items.find(o=>o.k==='hen'&&!o.run&&!o.hit);if(!this.used.slide&&f&&f.x-this.dist<230&&f.x>this.dist)vt*=0.5;if(!this.used.bell&&h&&h.x-this.dist<250&&h.x>this.dist)vt*=0.42;}
  this.v+=(vt-this.v)*Math.min(1,dt*2.6);this.dist+=this.v*dt;this.tick+=this.v*dt/9.2;
  /* across the road: her finger or keys, the wind, the one behind */
  let d=(rt.held('down')?1:0)-(rt.held('up')?1:0);if(d&&this.ph==='ride')this.used.slide=true;if(rt.isAuto())d=this.auto(dt);if(this.ph==='wash')d=0;this.want+=d*185*dt;
  if(this.windT>0){this.windT-=dt;this.want+=this.wind*q.wind*dt;if(Math.random()<dt*46)this.leaves.push({x:this.dist-RX+rnd(-60,640),y:this.wind>0?rnd(120,230):rnd(330,370),vx:rnd(-30,60),vy:this.wind*rnd(90,170),t:0,l:rnd(0.8,1.4),p:rnd(0,6),c:pick(['#5f9a36','#8cc24a','#e0a83a'])});if(Math.random()<dt*9)this.leaves.push({x:this.dist-RX+rnd(0,640),y:this.wind>0?rnd(150,250):rnd(300,370),vx:20,vy:this.wind*260,t:0,l:rnd(0.35,0.6),p:0,st:rnd(22,40)});}
  if(this.look>0){this.look-=dt;this.want-=(q.wind*0.8)*dt;}
  if(this.push!=null){this.want+=clamp(this.push-this.want,-150*dt,150*dt);if(Math.abs(this.push-this.want)<2||this.slow<=0)this.push=null;}
  if(this.ph==='wash')this.want+=(300-this.want)*Math.min(1,dt*2);this.want=clamp(this.want,LO-4,this.hi+2);
  const tv=clamp((this.want-this.y)*9,-205,205),a=clamp(tv-this.vy,-1150*dt,1150*dt);this.vy+=a;this.y+=this.vy*dt;
  /* the wobble: from hard steering, the wind, a leaning friend and the soft edge */
  const edge=this.y<LO-1||this.y>this.hi;this.wob+=((Math.abs(a)/dt>900&&Math.abs(this.vy)>70?1.25:0)+(edge?0.95:0)+(this.windT>0||this.look>0?0.16:0)-0.52)*dt;if(edge&&Math.random()<dt*20)this.bit(this.dist-20,this.y,1,['#8cc24a','#c9905a'],60);
  if(this.wob<0)this.wob=0;if(this.wob>1&&this.ph==='ride'){this.wob=0.25;if(this.safe<=0){this.safe=0.7;this.fright=0.8;this.jolt=0.4;this.hopV=50;this.seatV=80;const had=this.n;this.out(1);if(had>this.n)this.pop('-1',RX+BASKET+4,this.y-66,'#ff9a7a');Sound.tone(420,0.2,'triangle',0.06,240);this.say(this.T.wobble,1.6);}}
  this.lean+=(clamp(this.vy*0.03,-5,5)+Math.sin(rt.t*15)*Math.max(0,this.wob-0.25)*7-this.lean)*Math.min(1,dt*14);
  if(this.henIn){const h=this.henIn;h.t+=dt;if(h.t>h.l)this.henOff();}
  this.dadStep(dt);if(this.ph==='ride')this.things(dt);
  if(this.ph==='ride'&&this.dist>=this.len){this.ph='wash';this.t0=0;this.fing=null;this.dad=null;if(this.henIn)this.henOff();const v=rt.vw;this.wash={x:640+(v?v.r:0)+30,v:0};const o={k:'folk',x:this.dist+300,y:250,who:'kh-tao',ph:0,near:1};this.items.push(o);this.say(SAY.wash,1.1,1,o);}};
 /* oranges in the air: the ones that fall out, the ones Dad throws, the ones that hop into the basket */
 g.air=function(dt){
  for(const o of this.fly){o.t+=dt;
   if(o.air){const k=o.t/o.T;o.x=mix(o.x0,o.x1,k);o.y=mix(o.y0,o.y1,k);o.z=40*(1-k)+Math.sin(k*Math.PI)*62+(k*26);if(k>=1){o.gone=true;const d=o.x1-this.dist-BASKET;if(Math.abs(o.y1-this.y)<17&&Math.abs(d)<34){this.score(1);this.row=(this.row|0)+1;}else{this.fly.push({x:o.x1,y:o.y1,z:6,vx:20,vy:0,vz:0,t:9,flat:1});Sound.tone(150,0.1,'sawtooth',0.045,70);this.bit(o.x1,o.y1,7,['#ffb13c','#ffd98a','#f58a1f'],90);}}continue;}
   if(o.flat)continue;o.x+=o.vx*dt;o.y=clamp(o.y+o.vy*dt,LO-8,HI+8);o.vz-=430*dt;o.z+=o.vz*dt;if(o.z<=0){o.z=0;if(o.vz<-50){o.vz*=-0.5;Sound.tone(300,0.03,'triangle',0.03,200);}else o.vz=0;o.vx*=0.72;o.vy*=0.6;}}
  this.fly=this.fly.filter(o=>!o.gone&&o.x>this.dist-420);
  for(const q of this.toss){q.t+=dt*3.4;if(q.t>=1){this.score(q.n);q.done=true;}}this.toss=this.toss.filter(q=>!q.done);};
 g.score=function(n){this.n=Math.min(FULL,this.n+n);this.jolt=0.25;this.pop('+'+n,RX+BASKET+4,this.y-66,'#fff6dc');Sound.right(Math.min(9,this.n-8));};
 /* ---------- the washing: it covers the picture, and behind it is the square ---------- */
 const SW=138;
 g.washing=function(dt){const q=this.wash,v=this.rt.vw,W0=v.W;q.v+=(1050-q.v)*Math.min(1,dt*1.6);q.x-=q.v*dt;q.n=Math.ceil(W0/SW)+2;const end=q.x+q.n*SW;
  if(!q.said&&q.x<430){q.said=true;this.say(this.T.wash,1.1,1);}
  if(!q.in&&q.x<=-v.l-10&&end>640+v.r){q.in=true;this.ph='square';this.t0=0;this.sqx=-90;this.cloth={on:1,t:0};this.fly=[];this.toss=[];this.leaves=[];this.bits=[];this.items=[];this.fright=0;this.slow=0;this.wob=0;this.lean=0;this.windT=this.look=0;this.talk=null;this.keep=this.n;this.crate=0;Sound.tone(260,0.5,'sine',0.05,130);}
  if(end<-v.l-20)this.wash=null;};
 g.square=function(dt){
  const rt=this.rt,X=212,d=X-this.sqx,q=this.t0;if(q>0.25){const s=Math.min(d*2.4,250);this.sqx+=s*dt;this.v=s;if(d>1)this.tick+=s*dt/9.2;}
  if(q>1.1&&!this.sA){this.sA=1;this.say(this.T.dark,2,1);}
  if(q>2.9&&this.cloth&&this.cloth.on===1){this.cloth.on=2;Sound.tone(500,0.16,'sine',0.05,900);}if(this.cloth&&this.cloth.on===2){this.cloth.t+=dt;if(this.cloth.t>1)this.cloth=null;}
  /* the oranges go into the crates, one by one, and everybody counts */
  if(q>3.2&&this.crate<this.keep){this.ct=(this.ct||0)-dt;if(this.ct<=0){this.ct=Math.max(0.09,1.5/Math.max(1,this.keep));this.crate++;this.n--;this.toss.push({sq:1,t:0,i:this.crate});Sound.right(Math.min(9,this.crate>>1));}}
  for(const o of this.toss)if(o.sq){o.t+=dt*2.3;if(o.t>=1){o.done=true;this.crT=0.2;}}this.toss=this.toss.filter(o=>!o.done);if(this.crT>0)this.crT-=dt;
  if(q>3.4&&this.crate>=this.keep&&!this.toss.length&&!this.sB){this.sB=q;this.won=this.keep>=this.lv.need;this.say(this.keep===0?SAY.none:this.won?SAY.win:SAY.lose,2.3,1);if(this.won){[523,659,784,1047].forEach((f,i)=>Sound.tone(f,0.16,'square',0.05,null,i*0.11));this.cheer=1;}}
  if(this.sB&&q>this.sB+2.4&&!this.sC){this.sC=1;this.say(this.egg?SAY.egg:this.lastDay?SAY.last[0]:SAY.last,1.9,1);}
  if(this.sB&&q>this.sB+4.2&&!this.over){this.over=true;rt.funEnd({won:this.won,score:this.keep,text:this.keep>START?'More than at the start!':this.keep===START?'Not one is missing!':this.won?'What a ride!':'Good try!'});}};

 /* ================= self-play: look ahead, take the freest row, ring for whoever can hear ================= */
 g.auto=function(dt){
  const rt=this.rt;if(this.ph!=='ride')return 0;this.auN-=dt;
  if(rt.err&&Math.random()<rt.err){if(this.auN<=0){this.auN=0.4;this.auT=pick(LANE);}}
  else{if(this.items.some(o=>(o.k==='hen'&&!o.run&&!o.hit||o.k==='door'&&!o.aside)&&o.x-this.dist<240&&o.x>this.dist))this.ring();
   if(this.auN<=0){this.auN=0.12;let best=this.want,bc=1e9;for(let y=LO+6;y<=this.hi-4;y+=6){let c=Math.abs(y-this.y)*0.35+Math.abs(y-300)*0.02;
     for(const o of this.items){const d=o.x-this.dist;if(d<-34-(o.hw||0)||d>250||o.ev||o.k==='folk'||o.kick||o.hit||o.k==='hen'&&o.run)continue;const g1=Math.abs(o.y-y);if(o.k==='orange'){if(g1<8&&d>10)c-=26;}else if(o.k==='ball'){const tt=Math.max(0,d-30)/this.v,yy=o.y+o.d*o.sp*tt;if(Math.abs(yy-y)<26)c+=9000/(Math.max(d,0)+60);}else if(g1<o.hd+13)c+=(o.hd+16-g1)*900/(Math.max(d-(o.hw||0),0)+40);}
     for(const f of this.fly)if(f.air&&Math.abs(f.y1-y)<8)c-=60;if(c<bc){bc=c;best=y;}}this.auT=best;}}
  const e=this.auT-this.want;return Math.abs(e)<3?0:clamp(e/9,-1,1);};

 /* ================= the picture ================= */
 const kit=(c,q,x,y,flip)=>{const im=pic(KIT);if(!im)return;if(flip){c.save();c.translate(px(x)+q[2],px(y));c.scale(-1,1);c.drawImage(im,q[0],q[1],q[2],q[3],0,0,q[2],q[3]);c.restore();}else c.drawImage(im,q[0],q[1],q[2],q[3],px(x),px(y),q[2],q[3]);};
 const ORG=[424,24,9,11],BIG=[64,0,23,28],SPL=[130,10,26,7],big=(c,x,y,w,h)=>{const im=pic(TOP);if(im)c.drawImage(im,BIG[0],BIG[1],BIG[2],BIG[3],x,y,w,h);};
 const orange=(c,x,y)=>kit(c,ORG,x-4,y-10),limb=(c,p,w,f)=>{c.lineCap='round';c.lineJoin='round';for(const [z,s] of [[w+2.2,INK],[w,f]]){c.strokeStyle=s;c.lineWidth=z;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke();}c.lineCap='butt';c.lineWidth=1;};
 const HEAP=[[3,4],[9,4],[15,4],[6,1],[12,1],[1,1],[17,0],[4,-2],[10,-3],[15,-3],[7,-6],[12,-6],[2,-5],[17,-6],[9,-9],[5,-9],[13,-9],[8,-12],[11,-12],[9,-15]];
 const cell=document.createElement('canvas');cell.width=CW;cell.height=CH+20;const qc=cell.getContext('2d');
 /* the bicycle and the two on it: x the saddle, y the ground (painting rows); mood 0 riding, 1 waving, 2 a fright */
 g.rider=function(c,x,y,mood,o){o=o||{};const im=pic(RID),t=this.rt.t;S.blob(c,x+1,y,36,0.32*(1-this.hop/60));if(!im)return;
  const f=((px(this.tick)%8)+8)%8,row=this.pair*5,up=px(this.hop),seat=up+px(this.seat*0.6),bz=px(Math.max(0,Math.sin(this.dist*0.11))*(this.v>40?1:0));qc.clearRect(0,0,CW,CH+20);
  const put=(r,dy)=>qc.drawImage(im,f*CW,(row+r)*CH,CW,CH,0,20-dy,CW,CH);put(0,(up+seat)>>1);put(1,up);
  /* the basket: its inside, what is in it, its front */
  const bx=CX+19,by=CY-45+20-up,k=pic(KIT);if(k){qc.drawImage(k,424,0,22,6,bx,by,22,6);if(this.egg&&!this.henIn)qc.drawImage(k,446,20,16,20,bx+5,by-16-(this.n>9?4:0),16,20);
   for(let i=0;i<Math.min(FULL,this.n);i++){const [ox,oy]=HEAP[i],j=this.jolt>0?px(Math.abs(Math.sin(t*24+i*1.7))*this.jolt*8):0;qc.drawImage(k,ORG[0],ORG[1],9,11,bx+ox-2,by+oy-5-j,9,11);}
   if(this.henIn){const h=this.henIn;qc.drawImage(k,(Math.sin(h.t*9)>0.75?1:6)*32,h.c*36,32,36,bx-4,by-26-(h.t<0.3?px(Math.sin(h.t/0.3*Math.PI)*14):0),32,36);}
   qc.drawImage(k,450,0,22,18,bx,by,22,18);}
  put(2+mood,seat+bz);
  if(o.cloth&&k){const hx=this.pair?CX-1:CX-3;qc.drawImage(k,384,62,32,26,hx-15,CY-(this.pair?81:82)+20-seat,32,26);}
  /* it leans by moving its rows sideways, whole pixels only */
  const X=px(x)-CX,Y=px(y)-CY-20;if(Math.abs(this.lean)<0.6)c.drawImage(cell,X,Y);else for(let r=0;r<CH+20;r+=4)c.drawImage(cell,0,r,CW,4,X+px(this.lean*(CY+20-r)/CY),Y+r,CW,4);
  if(this.bellT<0.45){const k1=this.bellT/0.45;c.globalAlpha=1-k1;for(const r of [10,18,26]){c.strokeStyle=INK;c.lineWidth=4;c.beginPath();c.arc(x+18,y-44,r+k1*12,-0.9,0.7);c.stroke();c.strokeStyle='#ffe08a';c.lineWidth=2;c.beginPath();c.arc(x+18,y-44,r+k1*12,-0.9,0.7);c.stroke();}c.globalAlpha=1;c.lineWidth=1;}};
 /* a townsperson; hop, an arm that waves in their own sleeve */
 g.man=function(c,who,x,y,o){o=o||{};S.blob(c,x,y-1,who==='kh-yi'||who==='kh-girl'?10:12,0.3);const t=this.rt.t,hop=px(o.hop||0),yi=who==='kh-yi',kid=yi||who==='kh-girl';if(o.wave){const s=o.side||1,a=Math.sin(t*9+(o.ph||0)),sh=yi?20:kid?22:34,ax=x+s*(kid?6:9);limb(c,[ax,y-sh-hop,ax+s*(kid?6:8),y-sh-7-hop,ax+s*(kid?7:9)+a*4,y-sh-(kid?16:19)-hop],3.4,SLEEVE[who]||'#ecb688');R(c,ax+s*(kid?7:9)+a*4-2,y-sh-(kid?19:22)-hop,4,4,'#ecb688');}S.host(c,who,x,y-hop,1,{talk:o.talk,t:t,row:o.row,fr:o.fr});};
 g.speaks=function(o){return !!(this.talk&&this.talk.at===o);};
 g.thing=function(c,o,t){const x=this.sx(o.x),y=o.y;
  if(o.k==='puddle')kit(c,[PUD[o.n][2],PUD[o.n][3],PUD[o.n][0],PUD[o.n][1]],x-PUD[o.n][0]/2,y-PUD[o.n][1]/2);
  else if(o.k==='orange'){S.blob(c,x,y,6,0.3);big(c,px(x)-7,px(y)-15-Math.abs(Math.sin(t*4+o.x))*3,14,17);}
  else if(o.k==='hen'){S.blob(c,x,y,8,0.28*(1-Math.min(0.7,(o.z||0)/60)));const pk=!o.run&&!o.up,f=o.up||o.z>1.5&&o.run&&Math.sin(t*22+o.ph)>0?4+(Math.floor(t*16+o.ph)%2):o.mv?2+(Math.floor(t*14+o.ph)%2):pk&&Math.sin(t*3+o.ph)>0.2&&Math.sin(t*13+o.ph)>-0.2?1:0;kit(c,[f*32,o.c*36,32,36],x-16,y-30-(o.z||0),pk||!o.mv?o.f:false);}
  else if(o.k==='ball'){S.blob(c,x,y,7,0.3);kit(c,[224+(Math.floor(o.t*9)%4)*24,0,24,24],x-12,y-18-o.z);}
  else if(o.k==='stool'){S.blob(c,x,y-1,11,0.3);const im=pic(STOOL);if(im){if(o.kick&&o.rot){c.save();c.translate(px(x),px(y-10-o.z));c.rotate(px(o.rot/0.785)*0.785);c.drawImage(im,-11,-10);c.restore();}else c.drawImage(im,px(x)-11,px(y-20-o.z));}}
  else if(o.k==='cow'){S.blob(c,x,y-2,44,0.34);const im=pic(COW),m=o.moo>0?px(Math.sin(t*20)):0;if(im)c.drawImage(im,px(x)-48,px(y)-62+m);if(o.moo>0){const w=textW(c,'Moo.',14)+18;P.say(c,'Moo.',x+38,y-60,{quiet:true,min:x-20,max:x+90+w});}if(o.ate>0)orange(c,x+41+Math.sin(t*16),y-30);}
  else if(o.k==='door'){const st=o.mv||o.x-this.dist<470,fr=st?Math.floor(t*(o.aside?11:7))%4:0;S.blob(c,x,y-1,18,0.32);const dx=o.spin>0?Math.sin(o.spin*28)*3:0;S.host(c,'kh-barber',x+4,y,1,{row:1,fr});const im=pic(KIT);if(im)c.drawImage(im,384,0,34,58,px(x-20+dx),px(y-62+(fr%2)),34,58);R(c,px(x+11+dx),px(y-36),4,4,INK);R(c,px(x+12+dx),px(y-35),3,3,'#ecb688');R(c,px(x-19+dx),px(y-28),4,4,INK);R(c,px(x-19+dx),px(y-27),3,3,'#ecb688');}
  else if(o.k==='folk'){const n=o.near||Math.abs(x-RX-60)<210;this.man(c,o.who,x,y,{wave:n&&!this.speaks(o),side:x>RX?-1:1,ph:o.ph,hop:n?Math.max(0,Math.sin(t*5+o.ph))*2:0,talk:this.speaks(o)});}
  else if(o.dad)this.dadDraw(c,o.dad,t);};
 g.dadDraw=function(c,q,t){const x=this.sx(q.x);if(q.st==='stop'&&!q.back)this.man(c,'kh-dad',x,q.y,{talk:true});else this.man(c,'kh-dad',x,q.y,{row:q.back?1:2,fr:Math.floor(t*13)%4,hop:Math.abs(Math.sin(t*13))*2});if(q.arm>0)limb(c,[x+3,q.y-34,x+13,q.y-46,x+18,q.y-56],3.4,'#a9c8e6');};
 g.flyDraw=function(c,o){const x=this.sx(o.x),y=o.y;if(o.flat){const im=pic(TOP);if(im)c.drawImage(im,SPL[0],SPL[1],SPL[2],SPL[3],px(x)-13,px(y)-4,26,7);return;}
  if(o.air){const k=o.t/o.T,X=RX+BASKET+(o.x1-this.dist-BASKET-this.v*(o.T-o.t)),r=8+(1-k)*12;c.strokeStyle=INK;c.lineWidth=4;c.beginPath();c.ellipse(X,o.y1,r,r*0.36,0,0,7);c.stroke();c.strokeStyle='#ffc93c';c.lineWidth=2;c.beginPath();c.ellipse(X,o.y1,r,r*0.36,0,0,7);c.stroke();c.lineWidth=1;big(c,px(X+(o.x-o.x1)*0.999)-8,px(y-o.z)-18,16,20);return;}
  S.blob(c,x,y,5,0.28);orange(c,x,y-o.z);};
 g.world=function(c,t){
  const v=this.rt.vw,im=pic(ROAD),l=-Math.ceil(v.l)-1,r=640+Math.ceil(v.r)+1,oy=this.oy,H0=this.h-oy;c.save();c.translate(0,oy);R(c,l,-oy,r-l,H0+oy,'#b7c9cd');
  if(!im){R(c,l,234,r-l,H0-234,'#bd8553');c.restore();return;}
  const strip=(sy,h,y,off,w0)=>{let x=-(((off%1280)+1280)%1280);while(x>l)x-=1280;for(;x<r;x+=1280){const a=Math.max(0,l-x),b=Math.min(1280,r-x);if(b>a)c.drawImage(im,a,sy,b-a,h,px(x)+a,y,b-a,h);}};
  strip(660,126,0,this.dist*0.12);
  /* the three places of the ride: the rice always starts and ends with its own edge, and bamboo stands where the orchard wall stops */
  const D=this.dist-RX,c1=px(this.len*0.32),c2=c1+2560,part=(i,x0,x1,from)=>{const a=Math.max(l,x0-D),b=Math.min(r,x1-D);if(b<=a)return;for(let q=from+Math.floor((a+D-from)/1280)*1280;q-D<b;q+=1280){const u=Math.max(a,q-D),w=Math.min(b,q+1280-D);if(w>u){const m=Math.floor(u-(q-D)),n=Math.min(Math.ceil(w-u)+1,1280-m);c.drawImage(im,m,i*220,n,220,px(u),30,n,220);}}};
  part(0,-1e6,c1,c1);part(1,c1,c2,c1);part(2,c2,1e6,c2);{const b=pic(BAM);if(b)for(const [x,y] of [[-58,150],[6,146],[-24,156]])c.drawImage(b,px(c1-D+x),y+90-b.height);}
  strip(850,126,240,D);for(let y=366,k=1;y<H0;y+=60,k++){c.save();c.beginPath();c.rect(l,y,r-l,60);c.clip();if(k%2){c.translate(0,2*y);c.scale(1,-1);strip(850,126,y-126,D);}else strip(850,126,y-66,D);c.restore();}
  /* everything on the road, from the far side to the near side */
  const list=this.items.filter(o=>!o.ev&&this.sx(o.x)>l-80&&this.sx(o.x)<r+80).map(o=>({y:o.k==='puddle'?0:o.y,o}));if(this.dad)list.push({y:this.dad.y,o:{dad:this.dad}});for(const f of this.fly)list.push({y:f.flat?0:f.air?400:f.y,f});for(const b of this.bits)list.push({y:b.y+1,b});list.push({y:this.y,me:1});list.sort((a,b)=>a.y-b.y);
  for(const q of list){if(q.me)this.rider(c,RX,this.y,this.fright>0?2:this.look>0?1:0);else if(q.o)this.thing(c,q.o,t);else if(q.f)this.flyDraw(c,q.f);else R(c,px(this.sx(q.b.x)),px(q.b.y-q.b.z),q.b.s,q.b.s,q.b.c);}
  for(const q of this.toss)if(!q.sq){const k=q.t,x=mix(this.sx(q.x),RX+BASKET,k),y=mix(q.y,this.y-46,k)-Math.sin(k*Math.PI)*26;big(c,px(x)-7,px(y)-12,14,17);}
  this.flying(c);this.marks(c,t);this.popsDraw(c);c.restore();};
 g.flying=function(c){for(const l of this.leaves){const x=this.sx(l.x),f=Math.sin(l.t*8+l.p)>0;c.globalAlpha=clamp((l.l-l.t)*3,0,1);if(l.st){c.globalAlpha*=0.5;R(c,x,l.y,2,l.st,'#fff8e6');}else if(l.k!=null)kit(c,[464+l.k*14,24,14,14],x-7,l.y-7,f);else{R(c,px(x),px(l.y),f?8:5,f?4:6,INK);R(c,px(x)+1,px(l.y)+1,f?6:3,f?2:4,l.c);}}c.globalAlpha=1;};
 /* a small bell over whoever can hear it, until she knows (and always at level 1) */
 g.marks=function(c,t){if(this.rt.isAuto()&&!this.showMarks)return;const seen={};for(const o of this.items){const d=o.x-this.dist;if(d<30||d>400)continue;const k=o.k==='hen'&&!o.run&&!o.hit?'hen':o.k==='door'&&!o.aside?'door':null;if(!k||seen[k]||this.level>1&&this.used.bell&&this.glow<=0)continue;seen[k]=1;const x=this.sx(o.x)+(k==='hen'?24:0),y=(k==='hen'?LO+6:o.y-66)-22+Math.sin(t*6)*2;panel(c,x-17,y-16,34,32,GOLD,{foot:'#d99a1c',lip:'#fff0b8'});c.save();c.translate(x,y-1);c.rotate(Math.sin(t*16)*0.14);kit(c,[420,62,28,28],-14,-13);c.restore();}};
 g.popsDraw=function(c){for(const p of this.pops){const k=p.t/0.95,y=p.y-ease(k*1.4)*22,z=p.s.length>3?20:26;c.globalAlpha=clamp((1-k)*3,0,1);for(const [a,b] of [[-2,0],[2,0],[0,-2],[0,2]])text(c,p.s,p.x+a,y+b,z,INK,'center','J');text(c,p.s,p.x,y,z,p.col,'center','J');}c.globalAlpha=1;};
 /* ---------- Granny Tao's washing, right in front of us ---------- */
 const cloths={};
 function clothPic(i,h){const key=i+'|'+h;if(cloths[key])return cloths[key];const w=SW+12,cv=document.createElement('canvas');cv.width=w;cv.height=h;const q=cv.getContext('2d'),f=(x,y,a,b,s)=>{q.fillStyle=s;q.fillRect(x,y,a,b);};
  const base=['#f1ede2','#dfe9f1','#f3dcc4','#e4ecd6','#f6f1e4','#d9e4ea'][i];f(0,0,w,h,base);
  if(i===1)for(let x=4;x<w;x+=20)f(x,0,9,h,'#86a9cc');
  if(i===3)for(let x=0;x<w;x+=26){f(x,0,11,h,'rgba(110,150,96,.42)');}if(i===3)for(let y=0;y<h;y+=26)f(0,y,w,11,'rgba(110,150,96,.42)');
  if(i===2||i===5)for(let y=14,k=0;y<h;y+=34,k++)for(let x=(k%2?10:28);x<w-10;x+=38){const a=i===2?'#d98a5c':'#6d93b4',b=i===2?'#f7c64a':'#f3f5f6';f(x,y-4,4,12,a);f(x-4,y,12,4,a);f(x-2,y-2,8,8,a);f(x,y,4,4,b);if(i===2)f(x+8,y+6,6,3,'#7fa05a');}
  if(i===4){f(0,30,w,5,'#c9905a');f(0,40,w,2,'#c9905a');f(34,h*0.45,30,26,'#8fb2c9');for(let k=0;k<30;k+=6){f(34+k,h*0.45-1,3,1.5,INK);f(34+k,h*0.45+25,3,1.5,INK);}}
  /* folds, and a dark line at both sides */
  for(let x=0;x<w;x++){const s=Math.sin(x*0.085+i*1.7)+0.5*Math.sin(x*0.21+i);if(s>0.55)f(x,0,1,h,'rgba(60,50,80,.13)');if(s>1)f(x,0,1,h,'rgba(60,50,80,.1)');if(s<-0.9)f(x,0,1,h,'rgba(255,255,255,.35)');}
  f(0,0,2,h,INK);f(w-2,0,2,h,INK);f(0,0,w,2,INK);return cloths[key]=cv;}
 g.washDraw=function(c,t){const q=this.wash;if(!q)return;const top=-6,h=this.h+20;R(c,q.x-60,this.h*0.02+2,q.n*SW+120,3,INK);R(c,q.x-60,this.h*0.02+3,q.n*SW+120,1,'#c9b45a');
  for(let i=0;i<q.n;i++){const x=q.x+i*SW,im=clothPic(i%6,h);if(x>660+this.rt.vw.r||x+SW+20<-this.rt.vw.l-10)continue;const sw=Math.sin(t*7+i)*5;for(let y=0;y<h;y+=24)c.drawImage(im,0,y,im.width,24,px(x+sw*(y/h)+Math.sin(t*9+y*0.03+i)*2),top+y,im.width,24);for(const a of [14,SW-20]){R(c,x+a,0,7,17,INK);R(c,x+a+1,1,5,15,'#dda76e');}}};
 /* ---------- the square: the town is waiting ---------- */
 g.squareDraw=function(c,t){
  const dy=this.dy,Y=y=>y-dy;S.back(this,c,SQUARE,{y:65,low:44,over:q=>{/* a taller screen: more of the plain ground from the left of the painting */const im=pic(SQUARE);if(im)for(let y=360-dy,j=0;y<this.h;y+=54,j++)for(let x=-Math.ceil(this.rt.vw.l)-1,i=0;x<641+this.rt.vw.r;x+=290,i++){q.save();q.translate(x+(i%2?290:0),y+(j%2?0:54));q.scale(i%2?-1:1,j%2?1:-1);q.drawImage(im,4,306,290,54,0,0,290,54);q.restore();}}});
  const won=this.cheer,q=this.t0,T=this.talk,CROWD=[['kh-noodle',44,266],['kh-egg',98,254,EGG],['kh-post',150,262],['kh-tao',408,262,TAO],['kh-mum',344,322,MUM],['kh-dad',386,316,DAD],[this.pair?'kh-him':'kh-girl',426,332],['kh-yi',462,340,YI]];
  const list=CROWD.map(([w,x,y,id],i)=>({y,f:()=>{const talk=T&&T.who===id&&!!id,wv=(q<3.2||won)&&!talk;this.man(c,w,x,Y(y),{talk,wave:wv,side:i%2?1:-1,ph:i,hop:wv?Math.abs(Math.sin(t*(won?8:5)+i*1.3))*(won?6:3):0});}}));
  list.push({y:326,f:()=>this.rider(c,this.sqx,Y(326),0,{cloth:this.cloth&&this.cloth.on===1})});
  list.push({y:338,f:()=>{const im=pic(CRATE),e=pic(EMPTY),n=this.crate-this.toss.length,full=Math.floor(n/5),rest=n%5;for(let i=0;i<=Math.min(3,full);i++){const x=264+(i%2)*34-(i>>1)*0,y=Y(346)-(i>>1)*17-(this.crT>0&&i===full?2:0);if(i===full&&!rest&&i>0)break;if(!(i>>1))S.blob(c,x+16,y,17,0.3);if(i<full){if(im)c.drawImage(im,px(x),px(y-26));}else{if(e)c.drawImage(e,px(x),px(y-26));for(let k=0;k<rest;k++)orange(c,x+8+k*4,y-12-(k%2)*2);}}}});
  list.sort((a,b)=>a.y-b.y).forEach(o=>o.f());
  for(const o of this.toss){if(!o.sq)continue;const i=Math.min(3,Math.floor((o.i-1)/5)),x=mix(this.sqx+BASKET,280+(i%2)*34,o.t),y=Y(mix(326-46,336-(i>>1)*17,o.t))-Math.sin(o.t*Math.PI)*34;big(c,px(x)-6,px(y)-8,13,16);}
  if(this.cloth&&this.cloth.on===2){const k=this.cloth.t;c.globalAlpha=clamp((1-k)*3,0,1);c.save();c.translate(this.sqx+mix(0,-70,ease(k)),Y(326)-76-Math.sin(k*2.6)*34);c.rotate(Math.sin(k*9)*0.35);kit(c,[384,62,32,26],-16,-13);c.restore();c.globalAlpha=1;}
  if(q>3.3&&this.crate>0&&!this.sB){const s=String(this.crate),z=this.crT>0?52:46,x=296,y=Y(300)-34;for(const [a,b] of [[-3,0],[3,0],[0,-3],[0,3]])text(c,s,x+a,y+b,z,INK,'center','J');text(c,s,x,y,z,'#ffe08a','center','J');}};
 g.draw=function(c,t){if(this.ph==='square')this.squareDraw(c,t);else this.world(c,t);this.washDraw(c,t);this.words(c,t);if(this.ph==='ride'){this.bellDraw(c,t);this.help(c,t);}};
 g.bellDraw=function(c,t){const b=this.bell,dn=this.bellT<0.2,on=!this.used.bell&&this.items.some(o=>o.k==='hen'&&!o.run&&!o.hit&&o.x-this.dist<360&&o.x>this.dist)||this.glow>0,y=b.y+(dn?2:0);panel(c,b.x,y,b.w,b.h,on&&Math.sin(t*9)>0?GOLD:P.CREAM,{flat:dn});c.save();c.translate(b.x+b.w/2,y+b.h/2);if(dn)c.rotate(Math.sin(this.bellT*70)*0.2);kit(c,[420,62,28,28],-14,-15);c.restore();if(L.keysHints())text(c,'E',b.x+b.w-6,y+b.h-11,14,'#8a5a32','right','J');};
 /* a hand shows the slide before the first puddle and the tap before the first hens */
 g.help=function(c,t){if(this.rt.isAuto())return;const f=this.items.find(o=>o.k==='puddle'&&o.x>this.dist),h=this.items.find(o=>o.k==='hen'&&!o.run&&!o.hit&&o.x>this.dist),kb=L.keysHints();
  if(!this.used.slide&&this.t0>0.5&&f&&f.x-this.dist<420||this.glow>1.6){const X=RX+84,Y=this.oy+300,a=Math.sin(t*3.2)*26;for(const s of [-1,1]){const y=Y+s*46;for(let i=0;i<8;i++){R(c,X-i-1.5,y-s*i*1.2-1.5,2*i+3,4.5,INK);}for(let i=1;i<7;i++)R(c,X-i+0.5,y-s*i*1.2-0.6,2*i-1,2.6,'#ffe08a');}R(c,X-2.5,Y-32,5,64,INK);R(c,X-1,Y-31,2,62,'#ffe08a');if(kb){const k=(s,y,on)=>{panel(c,X+14,y-11,24,22,on?GOLD:P.CREAM,{flat:1});text(c,s,X+26,y-1.5,16,INK,'center','J');};k('W',Y-20,a<0);k('S',Y+8,a>0);}else S.hand(c,X+4,Y+a,true);}
  else if((!this.used.bell&&h&&h.x-this.dist<300||this.glow>0)&&!kb){const b=this.bell,k=(t*1.6)%1;S.hand(c,b.x+b.w/2+4,b.y+b.h/2+2+(k<0.5?6:0),k<0.5);}};
 g.words=function(c,t){const q=this.talk;if(!q)return;let x,y;const sq=this.ph==='square',R0=sq?this.sqx:RX,by=sq?326-this.dy:this.y+this.oy;
  if(q.who===HIM&&!(sq&&this.pair)){x=R0+4;y=by-82;}else if(q.who===GIRL){x=sq&&!this.pair?426:R0-24;y=sq&&!this.pair?332-this.dy-58:by-76;}
  else if(sq){const p={[TAO]:[408,262],[MUM]:[344,322],[DAD]:[386,316],[EGG]:[98,254]}[q.who]||[386,316];x=p[0];y=p[1]-this.dy-64;}
  else if(q.at){x=this.sx(q.at.x);y=q.at.y+this.oy-(q.who===YI?48:66);}else{x=RX;y=by-84;}
  const v=this.rt.vw,mn=4,mx=636;P.say(c,q.s,clamp(x,mn+8,mx-8),Math.max(y,72+v.top),{t,quiet:true,min:mn,max:mx,fill:'#fffdf4'});};

 /* ---------- the top bar and the card at the end ---------- */
 g.hud=function(c,rt,runner){const v=rt.vw,y=5+v.top;c.save();c.beginPath();c.rect(492,0,200+v.r,60+v.top);c.clip();runner(c,rt);c.restore();
  const n=this.ph==='square'?this.keep:this.n,s=String(n),w=textW(c,'20',24,'J')+44,up=this.pops.some(p=>p.t<0.15)?2:0;wood(c,6,y,w,28);big(c,12,y+1-up,18,22);text(c,s,6+w-10,y+13,24,n>=this.lv.need?'#fff':'#ff9a7a','right','J');
  /* the way: from the orange tree to the big tree */
  const X=6+w+5,WW=204,k=this.ph==='ride'?clamp(this.dist/this.len,0,1):1,a=X+27,b=X+WW-28;wood(c,X,y,WW,28);step(c,a,y+11,b-a,6,INK);R(c,a+1,y+12,b-a-2,4,'#bd8553');R(c,a+1,y+12,(b-a-2)*k,4,GOLD);
  const small=(src,x,y0,w1,h1,q)=>{const im=pic(src);if(!im)return;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';if(q)c.drawImage(im,q[0],q[1],q[2],q[3],x,y0,w1,h1);else c.drawImage(im,x,y0,w1,h1);c.imageSmoothingEnabled=false;};
  small(TREE,X+4,y+1,20,24);small(BIGTREE,X+WW-29,y+2,26,23);const bx=a+(b-a)*k;small(RID,bx-15,y-1,30,28,[8,(this.pair*5+1)*CH+8,84,84]);small(RID,bx-15,y-1,30,28,[8,(this.pair*5+2)*CH+8,84,84]);};
 g.result=function(c){const rt=this.rt,r=rt.res||rt.makeResult(false),b=rt.resultButtons(),k=L.keysHints(),t=rt.t,on=Math.sin(t*4)>0.6&&rt.stateT>=0.8,bg=pic(SQUARE),im=pic(CRATE),e=pic(EMPTY),rd=pic(RID),n=r.points==null?this.n:r.points;
  wood(c,37,3,246,176);panel(c,42,24,236,150,'#fff4dc',{flat:1});text(c,r.text||'Good try!',160,14.5,16,'#ffe08a','center','J');
  step(c,50,30,220,64,INK);c.save();c.beginPath();c.rect(51,31,218,62);c.clip();if(bg)c.drawImage(bg,0,206,436,124,51,31,218,62);
  if(rd)for(const q of [0,1,rt.stateT%3<1.5?3:2])c.drawImage(rd,0,(this.pair*5+q)*CH,CW,CH,72,40,CW/2,CH/2);
  const full=Math.floor(n/5),rest=n%5,N=Math.max(1,full+(rest?1:0)),sh=Math.min(N,Math.floor(rt.stateT/0.16)+1);for(let i=0;i<sh;i++){const x=150+i*25,y=66,last=i===N-1&&(rest||!n);if(last&&e){c.drawImage(e,x,y,26,21);for(let q=0;q<rest;q++)big(c,x+3+q*4,y-1-(q%2),9,11);}else if(im)c.drawImage(im,x,y,26,21);}c.restore();
  text(c,n+(n===1?' orange':' oranges'),160,106,20,INK,'center','J');if(r.best!=null&&r.best>0)text(c,r.newBest&&r.won?'Your best so far!':'Best: '+r.best,160,121,11,r.newBest&&r.won?'#2f8f73':'#6b5a45','center');else if(!r.won)text(c,'A good ride keeps '+this.lv.need+'.',160,121,11,'#6b5a45','center');
  if(r.coins){P.coin(c,143,129);text(c,'+'+r.coins,158,135,16,'#8a5a32','left','J');}
  const btn=(q,s,main,sel)=>{panel(c,q.x,q.y,q.w,q.h,main?(on?'#3aa587':P.TEAL):P.CREAM,main?{lip:'#8fdcc0',foot:'#1c5c49'}:{});text(c,s,q.x+q.w/2-(main&&k?8:0),q.y+q.h/2-0.8,main?14:11,main?'#fff':INK,'center',main?'J':0);if(main&&k){step(c,q.x+q.w-20,q.y+4,12,q.h-9,INK);step(c,q.x+q.w-19,q.y+5,10,q.h-11,P.CREAM);text(c,'E',q.x+q.w-14,q.y+q.h/2-0.8,11,INK,'center','J');}if(sel){c.strokeStyle=GOLD;c.lineWidth=2;c.strokeRect(q.x-2,q.y-2,q.w+4,q.h+4);c.lineWidth=1;}};
  btn(b.again,'Again',false,k&&rt.resultSel===0);btn(b.go,'Go on',true,k&&rt.resultSel===1);};
 /* everything they can say, for the recordings */
 g.allLines=function(){const o=[],add=v=>{if(!v)return;if(!Array.isArray(v))Object.keys(v).forEach(k=>add(v[k]));else if(Array.isArray(v[0]))v.forEach(add);else o.push([v[0],v[1]]);};[A,B,SAY].forEach(add);return o;};
 return g;});
})();
