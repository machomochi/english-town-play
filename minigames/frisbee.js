/* EnglishTown fun break: Frisbee with Max (Green Park, the dog corner, with Mr Dean and his dog Max). April, opens on day 18
   (plans/04-april/april-plan.md, "Fun breaks").
   She throws a frisbee for Max. He waits out on the grass, then runs for it the moment it leaves her hand; if he gets there
   before it lands, he jumps and catches it, brings it back and trots off to a new spot. The windsock shows the wind: it carries
   the frisbee while it flies, so she aims upwind. A far throw flies longer, so the wind carries it further. Other dogs play
   nearby (one at level 2, two at level 3): if one of them is nearer where it lands, that dog gets it. From level 2 Max keeps
   trotting while he waits, so she throws ahead of him. Max waits 5 seconds (4 at level 3) and then gets bored.
   One miss ends the round; the score is her streak, a best streak to beat. A good round is 5 in a row (7 at level 2, 9 at
   level 3); Max is tired after 15.
   In April (Chang'an, 751) the same play is Polo Practice until there is a horse: she kicks a leather ball (cuju) across the
   polo field to Daniel, Soldier Number Three, whose armour is two sizes too big. The pennants show the wind, a soldier may get
   there first, and Pearl runs off with a ball that lands. He kicks it back himself. Its look is drawPolo() below.
   Controls (style 'tap'): tap or click where to throw; or move the target with the arrows or W A S D and throw with E or Space.
   No English test (a fun break): Mr Dean just calls out. On the fun frame (fun.js): no hearts, a best score, a stamp,
   at most 2 coins. Needs minigames.js and fun.js loaded first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register||!MiniGames.fun)return;
const {W,H,K,R,txt,wtxt,frame,rnd,pick,person,Sound,PAL,clockBar}=MiniGames.lib;
const ME={x:160,y:160},FIELD={x0:18,x1:302,y0:40,y1:128},MAXRUN=15;
const LV=[null,{need:5,wind:22,dogs:0,trot:0,wait:5,speed:62},{need:7,wind:32,dogs:1,trot:22,wait:5,speed:64},{need:9,wind:40,dogs:2,trot:30,wait:4,speed:66}];
const DEAN={k:K,h:'#3a3a3a',s:'#e8b88a',p:'#6a8a5a',b:'#3d405b',sheet:'wu'};
const LINES={start:'Go on, throw it! Max loves this game.',good:'Good boy, Max!',far:'Ooh, nearly!',wind:'Mind the wind!'};
const COATS=[{c:'#f2efe9',d:'#c8c2b8',n:'the poodle'},{c:'#3a3a3a',d:'#1e1e1e',n:'the black dog'},{c:'#c8a46a',d:'#8a6a3a',n:'the little dog'}];

/* a dog seen from the side, x,y at its feet; run: the leg step, up: how high it jumps */
function dog(c,x,y,coat,dk,face,run,up,tag){x=Math.round(x);y=Math.round(y-(up||0));const leg=run?Math.round(Math.sin(run)*1.6):0,tw=Math.round(Math.sin((run||0)*1.5)*1);
 c.save();c.translate(x,y);if(face<0)c.scale(-1,1);
 R(c,-8,-10,15,7,K);R(c,-7,-9,13,5,coat);R(c,-7,-6,13,2,dk);                          /* body */
 R(c,4,-15,8,8,K);R(c,5,-14,6,6,coat);R(c,9,-12,1,1,K);R(c,11,-10,1,1,K);R(c,5,-15,2,4,dk);   /* head, eye, nose, ear */
 if(tag)R(c,4,-8,2,2,tag);
 R(c,-10,-13+tw,2,4,K);                                                              /* tail */
 [[-6,leg],[-3,-leg],[2,leg],[5,-leg]].forEach(([dx,s])=>R(c,dx,-4,2,up?3:4+(s>0?1:0),K));
 c.restore();}

/* ---------- April: the polo field by the barracks ---------- */
const PO={};
const PLINES={start:"Kick it to him! That helmet is very big.",good:'Good! Number Three has it!',far:'Oh, so close!',wind:'Careful! The wind is strong.'};
function polo(){if(PO.bg)return PO;const T=MiniGames.tang,{mk,outl,blob,roof,front}=T,rd=T.seed(23),I='#2b1c1a';
 PO.bg=mk(640,360,P=>{
  for(let y=0;y<64;y++)P(0,y,640,1,y<14?'#9fcbdd':y<26?'#b7d6dc':y<40?'#d6e2d2':y<44?'#5d626d':'#dccfb2');P(0,40,640,1,'#8b919c');P(0,44,640,1,I);
  /* the long barracks, the stable with its hay, trees between */
  [[-20,24,20],[250,26,18],[470,22,20]].forEach(([x,y,r])=>blob(P,rd,x+20,y,r+8,r,['#4f6b34','#6f8f43','#97b257']));
  front(P,24,38,206,30);roof(P,12,14,230,22);front(P,292,40,150,28);roof(P,280,18,174,20);
  P(494,36,146,32,'#5e3a24');for(let q=0;q<5;q++){P(494+q*34,36,6,32,'#7a5232');P(494+q*34,36,2,32,'#a5754f');}roof(P,482,12,170,22);for(let i=0;i<60;i++)P(502+rd()*28,52+rd()*14,7,1,rd()<0.5?'#e8c866':'#c4983a');
  /* the low earth wall round the field */
  for(let x=0;x<640;x++)for(let y=0;y<18;y++)P(x,62+y,1,1,y<2?'#ecd0a2':y===2?'#a27a4a':y%7===6?'#a87c48':'#c4965c');P(0,80,640,2,'#7a5a3a');
  /* the field: smooth packed earth, scuffs and hoof marks, a lime line */
  for(let y=82;y<300;y++)for(let x=0;x<640;x+=2){const n=rd();P(x,y,2,1,n<0.05?'#cfa56c':n<0.1?'#ecce9c':y<90?'#cda672':'#dfb986');}
  for(let i=0;i<60;i++){const x=rd()*630,y=92+rd()*196;P(x,y,5,2,'#c4965c');P(x+1,y-1,3,1,'#c4965c');P(x+1,y+2,4,1,'#f0d8ac');}
  for(let i=0;i<14;i++){const x=rd()*560,y=96+rd()*186,w=26+rd()*40;for(let k=0;k<w;k+=2)P(x+k,y+Math.sin(k*0.08)*3,2,1,'#c99e66');}
  for(let x=10;x<630;x+=2){if(rd()<0.92)P(x,96,2,2,'#f6ead0');if(rd()<0.92)P(x,284,2,2,'#f6ead0');}for(let y=96;y<285;y+=2){if(rd()<0.92)P(10,y,2,2,'#f6ead0');if(rd()<0.92)P(628,y,2,2,'#f6ead0');}
  /* the grass at the front, where she stands */
  for(let y=296;y<360;y++)for(let x=0;x<640;x+=2){const n=rd();P(x,y+(y===296&&n<0.5?-1:0),2,1,n<0.07?'#7f9a44':n<0.12?'#b0bd62':y<300?'#86944c':'#98ab54');}
  for(let i=0;i<90;i++){const x=rd()*634,y=302+rd()*52;P(x,y,1,4,'#6f8a3a');P(x+2,y-1,1,5,'#7f9a44');P(x+4,y+1,1,3,'#6f8a3a');}
  /* a rack of polo mallets, a drum on its stand */
  outl(P,[[28,280,4,44,'#7a5232'],[96,280,4,44,'#7a5232'],[24,288,80,4,'#9a6a40']]);P(24,288,80,1,'#c99556');[40,52,64,76,86].forEach((x,i)=>{P(x-1,270,4,50,I);P(x,270,2,50,i%2?'#c99556':'#b3302a');P(x-1,268,12,6,I);P(x,269,10,4,'#e6c98a');P(x+7,265,4,5,I);P(x+8,266,2,4,'#e6c98a');});
  for(let y=-15;y<=15;y++)for(let x=-15;x<=15;x++){const d=Math.hypot(x,y);if(d<16)P(560+x,314+y,1,1,d>14.4?I:d>11.5?(x+y<0?'#d2564a':'#8e2320'):x+y<-6?'#fff6dc':'#ecd9ac');}P(557,311,6,6,'#b3302a');outl(P,[[546,328,4,16,'#7a5232'],[570,328,4,16,'#7a5232']]);});
 PO.wall=mk(640,20,(P,g)=>g.drawImage(PO.bg,0,62,640,20,0,0,640,20));
 const horse=(o,l,d,mane)=>mk(92,74,P=>{outl(P,[[26,48,5,22,d],[64,48,5,22,d],[20,48,6,24,o],[58,48,6,24,o],[18,28,50,22,o],[14,12,12,26,o],[2,10,18,9,o],[0,14,8,7,l],[15,5,4,7,o],[68,30,5,8,mane],[70,36,5,18,mane]]);
  P(19,28,48,3,l);P(14,14,3,20,l);P(4,10,14,2,l);P(8,13,2,2,I);P(2,18,2,1,I);P(20,46,46,4,d);[[18,69],[56,69],[24,68],[62,68]].forEach(([x,y])=>P(x,y,8,3,I));for(let i=0;i<7;i++)P(22+i,6+i*4,4,4,mane);P(16,3,5,4,mane);
  outl(P,[[34,24,20,12,'#a3262c'],[38,20,12,5,'#7a5232']]);P(34,34,20,2,'#e9b949');P(18,24,3,14,'#7a2320');P(6,16,14,1,'#7a2320');P(56,30,12,1,'#7a2320');[34,40,46,52].forEach(x=>P(x,37,2,4,'#e9b949'));P(70,42,5,2,'#c8322c');});
 PO.horse=[horse('#8a5230','#b5784a','#5e3420','#2e1d18'),horse('#e6ddcc','#fffaf0','#b8ab95','#8d8272')];
 PO.ball=[0,1,2,3].map(k=>mk(18,18,P=>{for(let y=-8;y<8;y++)for(let x=-8;x<8;x++){const d=Math.hypot(x+0.5,y+0.5);if(d>8)continue;const a=(k*Math.PI/6),u=(x+0.5)*Math.cos(a)-(y+0.5)*Math.sin(a),v=(x+0.5)*Math.sin(a)+(y+0.5)*Math.cos(a),an=(Math.atan2(v,u)+Math.PI*2)%(Math.PI*2/3),seam=d>2.6?Math.abs(Math.sin(an-Math.PI/3)*d)<0.75:d>1.6;P(9+x,9+y,1,1,d>7?I:seam?'#7a4a2c':x+y<-4?'#fbeccb':x+y<5?'#e6c795':'#c09a66');}}));
 return PO;}
const april=()=>!!(MiniGames.tang&&MiniGames.tang.on());

MiniGames.titles.frisbee='Frisbee with Max';
MiniGames.register('frisbee',function(){const APR=april(),SAY=APR?PLINES:LINES,F=APR?Object.assign({},FIELD,{y0:56}):FIELD;
 const g={voice:APR?'guo':'wu',controls:'tap',cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:APR?'POLO PRACTICE':'FRISBEE WITH MAX',hearHint:false,hintKey:false,
  card:APR?{host:'Sergeant Guo',who:MiniGames.tang.face('guo'),goal:'Kick the ball to Number Three. Watch the wind!'}:{host:'Mr Dean',goal:'Throw where Max can catch it. Mind the wind!'}};
 g.makeWords=function(list,ctx,opts){this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));return [];};
 g.init=function(rt){this.rt=rt;MiniGames.fun(rt,this,{better:'more',unit:n=>n+' in a row',hud:c=>this.hud(c)});
  const L=this.L=LV[this.level];this.streak=0;this.max={x:200,y:80,face:-1,run:0,up:0,vx:0,vy:0,hold:false};this.aim={x:160,y:90};
  this.others=[];for(let i=0;i<L.dogs;i++){const k=COATS[i];this.others.push({x:i?60:270,y:i?100:60,face:1,run:0,up:0,c:k.c,d:k.d,n:k.n,pearl:i===1,tx:0,ty:0,tT:0,hold:false});}
  this.disc=null;this.phase='spot';this.phT=0.2;this.wait=L.wait;this.wind=0;this.over=0;this.done=false;this.started=false;
  this.msg='';this.msgT=0;this.autoT=0;};
 g.begin=function(){};
 g.drawHelp=function(){};
 g.hud=function(c){frame(c,4,4,78,16,'#fdf8ec');wtxt(c,this.streak+' in a row',43,12,K,9);
  if(this.phase==='wait')clockBar(c,110,4,100,Math.max(0,this.wait/this.L.wait));
  /* the wind, also in numbers of arrows: none, one, two or three */
  const n=Math.round(Math.abs(this.wind)/(this.L.wind/3)),d=Math.sign(this.wind);frame(c,4,22,78,16,'#fdf8ec');wtxt(c,'Wind',24,30,K,9);   /* under the score: the coin jar is top right */
  if(!n)R(c,50,29,14,2,'#9a948a');for(let i=0;i<n;i++){const x=d>0?46+i*8:66-i*8;R(c,x,28,5,3,'#2f6cb8');R(c,d>0?x+5:x-1,27,1,5,'#2f6cb8');}};
 g.say=function(s,voice){this.msg=s;this.msgT=1.6;if(voice!==false)this.rt.say(s);};
 /* a new spot for Max, away from her and from the other dogs; a new wind */
 g.newSpot=function(){const m=this.max,L=this.L;let x,y,k=0;
  do{x=rnd(F.x0+20,F.x1-20);y=rnd(F.y0+6,F.y1-14);k++;}while(k<40&&(Math.hypot(x-ME.x,y-ME.y)<70||this.others.some(o=>Math.hypot(o.x-x,o.y-y)<46)));
  m.tx=x;m.ty=y;const w=L.wind*Math.min(1,0.35+this.streak*0.12);this.wind=Math.round(rnd(-w,w));if(Math.abs(this.wind)>L.wind*0.6&&Math.random()<0.5)this.say(SAY.wind);
  m.vx=L.trot?(Math.random()<0.5?-1:1)*L.trot:0;m.vy=L.trot?rnd(-0.4,0.4)*L.trot:0;};
 g.throwAt=function(x,y){if(this.done||this.phase!=='wait'||this.rt.state!=='play')return;
  x=Math.max(F.x0,Math.min(F.x1,x));y=Math.max(F.y0-6,Math.min(F.y1+6,y));
  const d=Math.hypot(x-ME.x,y-ME.y),T=0.4+d/240,lx=Math.max(4,Math.min(W-4,x+this.wind*T));
  this.disc={x0:ME.x+6,y0:ME.y-20,ax:x,ay:y,lx,ly:y,T,t:0};this.phase='fly';Sound.pop&&Sound.pop();
  /* who gets there first: Max runs for where it will land; a nearby dog runs for it too */
  const m=this.max;m.go={x:lx,y,t:0};this.others.forEach(o=>{o.go=Math.hypot(o.x-lx,o.y-y)<64?{x:lx,y,t:0}:null;});};
 g.onTap=function(x,y){if(this.phase!=='wait')return false;if(y>F.y1+12)return false;this.aim={x,y};this.throwAt(x,y);return true;};
 g.onAct=function(){this.throwAt(this.aim.x,this.aim.y);};
 g.miss=function(why){this.phase='miss';this.done=true;this.over=1.6;Sound.wrong();this.say(why,false);
  const w=this.streak>=this.L.need;this.res={won:w,score:this.streak,text:w?this.streak+' in a row! Well done!':why};};
 g.step=function(a,tx,ty,sp,dt){const dx=tx-a.x,dy=ty-a.y,d=Math.hypot(dx,dy);if(d<1)return true;const s=Math.min(d,sp*dt);a.x+=dx/d*s;a.y+=dy/d*s;if(Math.abs(dx)>0.5)a.face=Math.sign(dx);a.run+=dt*18;return d-s<1;};
 g.update=function(dt){const rt=this.rt,L=this.L,m=this.max;if(this.msgT>0)this.msgT-=dt;
  if(this.over>0){this.over-=dt;if(this.over<=0)rt.funEnd(this.res);}
  if(!this.started&&rt.state==='play'){this.started=true;this.say(SAY.start);}
  /* the other dogs sniff about */
  this.others.forEach(o=>{if(o.go||o.hold)return;o.tT-=dt;if(o.tT<=0){o.tT=rnd(1.5,3);o.tx=rnd(F.x0+10,F.x1-10);o.ty=rnd(F.y0+10,F.y1-6);}this.step(o,o.tx,o.ty,18,dt);});
  if(this.done)return;
  /* the aim moves with held keys (laptop) */
  const kx=(rt.held('left')?-1:0)+(rt.held('right')?1:0),ky=(rt.held('up')?-1:0)+(rt.held('down')?1:0);
  if(kx||ky){this.aim.x=Math.max(F.x0,Math.min(F.x1,this.aim.x+kx*120*dt));this.aim.y=Math.max(F.y0,Math.min(F.y1,this.aim.y+ky*100*dt));}
  if(this.phase==='spot'){/* Max trots out to his spot */
   if(!m.tx)this.newSpot();if(this.step(m,m.tx,m.ty,70,dt)){this.phase='wait';this.wait=L.wait;m.hold=false;}return;}
  if(this.phase==='wait'){this.wait-=dt;
   if(L.trot){m.x+=m.vx*dt;m.y+=m.vy*dt;m.run+=dt*10;if(m.x<F.x0+14||m.x>F.x1-14){m.vx=-m.vx;}if(m.y<F.y0+4||m.y>F.y1-8)m.vy=-m.vy;m.face=Math.sign(m.vx)||m.face;}
   if(this.wait<=0){this.miss(APR?'Too slow! He is tired now.':'Max got bored! Throw sooner.');return;}
   if(rt.isAuto()){this.autoT-=dt;if(this.autoT<=0){this.autoT=0.4;this.autoThrow();}}return;}
  if(this.phase==='fly'){const d=this.disc;d.t+=dt;
   /* Max reacts a moment after the throw, then runs */
   m.go.t+=dt;if(m.go.t>0.3)this.step(m,m.go.x,m.go.y,L.speed,dt);
   this.others.forEach(o=>{if(o.go){o.go.t+=dt;if(o.go.t>0.4)this.step(o,o.go.x,o.go.y,L.speed*0.95,dt);}});
   const e=Math.min(1,d.t/d.T),cx=d.x0+(d.lx-d.x0)*e,cy=d.y0+(d.ly-d.y0)*e;d.cx=cx;d.cy=cy;
   if(e>0.55){/* low enough to catch: whoever is right under it gets it */
    const near=[m].concat(this.others).filter(a=>Math.hypot(a.x-cx,a.y-cy)<9).sort((a,b)=>Math.hypot(a.x-cx,a.y-cy)-Math.hypot(b.x-cx,b.y-cy))[0];
    if(near){near.up=6;near.hold=true;this.disc=null;
     if(near===m){this.streak++;Sound.right&&Sound.right(Math.min(4,1+(this.streak>>1)));rt.fxRight&&rt.fxRight(cx,cy-8);if(this.streak%3===0||this.streak===1)this.say(SAY.good);
      if(this.streak>=MAXRUN){this.done=true;this.over=1.2;this.res={won:true,score:this.streak,text:(APR?'He is tired! ':'Max is tired! ')+this.streak+' in a row!'};return;}
      this.phase='back';}
     else this.miss(APR?(near.pearl?'Oh no, Pearl has the ball!':'Oh no, a soldier has it!'):'Oh no, '+near.n+' got it!');
     return;}}
   if(e>=1){const gap=Math.round(Math.hypot(m.x-d.lx,m.y-d.ly));this.disc={x0:d.lx,y0:d.ly,lx:d.lx,ly:d.ly,T:1,t:1,cx:d.lx,cy:d.ly,down:true};
    this.miss(APR?(gap<24?SAY.far:'Too far for him!'):gap<24?'Just missed! So close.':'Too far for Max!');}return;}
  if(this.phase==='back'&&APR){/* he kicks it back along the ground, already on his way to the next spot */
   const b=this.ret||(this.ret={x:m.x,y:m.y,x0:m.x,y0:m.y,t:-0.35});b.t+=dt;if(b.t>0){m.hold=false;const e=Math.min(1,b.t/0.6);b.x=b.x0+(ME.x+6-b.x0)*e;b.y=b.y0+(ME.y+8-b.y0)*e;if(!b.k){b.k=1;Sound.place&&Sound.place();m.tx=0;this.newSpot();}
    this.step(m,m.tx,m.ty,70,dt);if(e>=1){this.ret=null;this.phase='spot';this.others.forEach(o=>{o.go=null;o.hold=false;});}}return;}
  if(this.phase==='back'){/* he brings it back to her, then off he goes again */
   if(this.step(m,ME.x+18,ME.y-6,80,dt)){m.hold=false;m.tx=0;this.phase='spot';this.others.forEach(o=>{o.go=null;o.hold=false;});}}};
 /* self-play aims where Max will be when it lands, upwind of him. A sloppy check run sometimes aims badly. */
 g.autoThrow=function(){const m=this.max,rt=this.rt;let x=m.x,y=m.y-2;
  for(let i=0;i<4;i++){const T=0.4+Math.hypot(x-ME.x,y-ME.y)/240,ft=T;x=m.x+m.vx*ft-this.wind*T;y=m.y+m.vy*ft-2;}
  if(rt.err&&Math.random()<rt.err*0.6)x+=Math.random()<0.5?-50:50;
  if(rt.t>150)return;
  this.aim={x,y};this.throwAt(x,y);};
 g.draw=function(c,t){if(APR){this.drawPolo(c,t);return;}const m=this.max;
  /* the dog corner: grass, a low fence, a bench, a tree, a water bowl, the path at the front */
  R(c,0,0,W,H,'#78b862');for(let y=30;y<H;y+=7)for(let x=(y*3)%17;x<W;x+=19)R(c,x,y,2,1,'#69a755');
  R(c,0,0,W,30,'#a9d5ee');for(let x=0;x<W;x+=26){const h=6+((x*7)%9);R(c,x,24-h,28,h+6,'#4f8f52');}
  R(c,0,28,W,3,'#8a5a32');for(let x=4;x<W;x+=14){R(c,x,24,3,10,K);R(c,x+1,25,1,8,'#c8a46a');}R(c,0,26,W,1,'#c8a46a');
  R(c,0,146,W,34,'#d9cdb3');R(c,0,146,W,2,'#b8ab8e');for(let x=0;x<W;x+=22)R(c,x,152,1,28,'#c8bc9e');
  R(c,262,136,40,6,K);R(c,263,137,38,3,'#a0643a');R(c,265,142,3,6,K);R(c,296,142,3,6,K);
  R(c,10,108,8,40,K);R(c,11,109,6,38,'#7a5030');R(c,-6,88,40,26,'#3f7a46');R(c,0,84,28,10,'#4f8f52');
  R(c,236,140,10,5,K);R(c,237,141,8,3,'#5aa0d8');
  person(c,282,138,DEAN,0,true,true);
  /* where she aims (laptop keys and while waiting) */
  if(this.phase==='wait'&&!this.rt.isAuto()){const a=this.aim,on=Math.sin(t*6)>0;c.globalAlpha=on?0.9:0.6;R(c,a.x-6,a.y,4,1,'#fff');R(c,a.x+3,a.y,4,1,'#fff');R(c,a.x,a.y-6,1,4,'#fff');R(c,a.x,a.y+3,1,4,'#fff');c.globalAlpha=1;}
  /* the windsock on its pole */
  {const px=110,py=34,d=Math.sign(this.wind)||1,s=Math.min(1,Math.abs(this.wind)/36),len=Math.round(6+s*12),fl=Math.round(Math.sin(t*8)*(1-s+0.3));
   R(c,px,py,2,22,K);for(let i=0;i<len;i++){const x=d>0?px+2+i:px-1-i,hh=Math.max(2,5-Math.floor(i/5))+0;R(c,x,py+1+fl*(i>len/2?1:0),1,hh,i%6<3?'#d2483c':'#f3f5f6');}}
  /* the dogs, sorted by their feet */
  const all=[{a:m,max:true}].concat(this.others.map(o=>({a:o})));all.sort((p,q)=>p.a.y-q.a.y);
  all.forEach(({a,max})=>{const run=(this.phase==='fly'||this.phase==='back'||this.phase==='spot'||(max&&this.L.trot&&this.phase==='wait'))||a.go?a.run:0;
   if(a.up>0)a.up=Math.max(0,a.up-0.6);R(c,Math.round(a.x)-7,Math.round(a.y)-1,15,2,'rgba(30,60,30,.35)');
   dog(c,a.x,a.y,max?'#d9a05b':a.c,max?'#a86a2e':a.d,a.face,run,a.up,max?'#d2483c':null);
   if(a.hold){const f=a.face<0?-1:1,x=Math.round(a.x+f*11)-3,y=Math.round(a.y-10-(a.up||0));R(c,x-1,y,9,3,K);R(c,x,y+1,7,1,'#f2b632');}});
  /* the frisbee: its shadow on the grass, and the disc in the air */
  const d=this.disc;if(d&&d.cx!=null){const e=Math.min(1,d.t/d.T),hgt=d.down?0:Math.round(Math.sin(e*Math.PI)*22+(1-e)*14);
   R(c,Math.round(d.cx)-4,Math.round(d.cy)-1,9,2,'rgba(30,60,30,.4)');const x=Math.round(d.cx)-4,y=Math.round(d.cy)-hgt-4;R(c,x,y,9,3,K);R(c,x+1,y+1,7,1,'#f2b632');R(c,x+2,y,5,1,'#ffe08a');}
  /* her, at the front of the lawn */
  person(c,ME.x,ME.y+10,PAL.me,0,false,true);
  if(this.msgT>0&&this.msg){const sw=Math.min(240,MiniGames.lib.txtW(c,this.msg,9,true)+14);frame(c,160-sw/2,44,sw,14,'#fff8d6');wtxt(c,this.msg,160,51,K,9);}};
 /* April: the polo field */
 g.who=function(c,a,id,t,moving,down){const dx=a.x-(a.lx==null?a.x:a.lx),dy=a.y-(a.ly==null?a.y:a.ly);a.lx=a.x;a.ly=a.y;const go=Math.abs(dx)+Math.abs(dy)>0.02;
  if(go)a.dir=Math.abs(dx)>Math.abs(dy)*0.8?(dx<0?'left':'right'):dy<0?'up':'down';if(go)a.still=0;else a.still=(a.still||0)+1;const run=moving&&a.still<8;
  if(a.up>0)a.up=Math.max(0,a.up-0.5);c.globalAlpha=0.28;R(c,a.x-7,a.y-1,14,2,K);R(c,a.x-5,a.y+1,10,1,K);c.globalAlpha=1;
  MiniGames.tang.person(c,a.x,a.y-(a.up||0),id,run?a.dir:down||'down',run?Math.floor(t*9)&3:0,true);};
 g.drawPolo=function(c,t){const T=MiniGames.tang,A=polo(),m=this.max,half=v=>Math.round(v*2)/2,ball=(x,y,k)=>T.blit(c,A.ball[((Math.floor(k)%4)+4)%4],x-4.5,y-9);
  T.blit(c,A.bg,0,0);T.blit(c,A.horse[1],252,3);T.blit(c,A.horse[0],214,3);
  /* soldiers watching over the low wall; they hop when he gets it */
  const joy=this.phase==='back'?Math.round(Math.abs(Math.sin(t*12))*3):0;[[100,'soldier'],[118,'6'],[142,'soldier'],[184,'soldier'],[200,'2']].forEach(([x,id],i)=>T.person(c,x,41-(i%2?joy:Math.max(0,joy-1)),id,'down',0,true));T.blit(c,A.wall,0,31);
  /* pennants along the wall: which way the wind blows, and how hard */
  const wd=Math.sign(this.wind)||1,ws=Math.min(1,Math.abs(this.wind)/36);[90,162,232,308].forEach((x,k)=>{R(c,x-0.5,5,2.5,33,K);R(c,x,5,1.5,32,'#c99556');R(c,x-0.5,3,2.5,2.5,'#e9b949');const n=22;for(let i=0;i<n;i++){const f=i/n,sag=(1-ws)*f*f*13+Math.sin(t*(5+ws*7)-i*0.5+k)*(0.6+ws)*f,rl=i*(0.45+0.55*ws),px=half(x+0.5+wd*(1.5+rl)),h=8-f*6;R(c,px,half(6+sag+f*2.5),1,h+1,K);R(c,px,half(6.5+sag+f*2.5),1,h,i%7===6?'#e9b949':k%2?'#c8322c':'#2f6f7a');}});
  T.person(c,288,141,'guo','left',0);
  if(this.phase==='wait'&&!this.rt.isAuto()){const a=this.aim,on=Math.sin(t*6)>0?0:1;[[-8,-1,4,2],[4,-1,4,2],[-1,-7,2,3],[-1,4,2,3]].forEach(([x,y,w,h])=>{const ox=x<-2?-on:x>2?on:0,oy=y<-2?-on:y>2?on:0;R(c,a.x+x+ox-0.5,a.y+y+oy-0.5,w+1,h+1,K);R(c,a.x+x+ox,a.y+y+oy,w,h,'#fff6dc');});}
  /* the ball on the ground after a miss: Pearl comes for it */
  const d=this.disc;if(this.done&&d&&d.down&&!this.pearl)this.pearl={x:d.cx<160?-14:W+14,y:d.cy+1,go:d};
  const all=[{a:m,id:'him'}].concat(this.others.map(o=>({a:o,id:o.pearl?'pearl':'soldier'})));if(this.pearl)all.push({a:this.pearl,id:'pearl',thief:true});all.sort((p,q)=>p.a.y-q.a.y);
  all.forEach(({a,id,thief})=>{
   if(id==='pearl'){if(thief){const q=a.got?(a.home>0?W+30:-30):a.go.cx,s=Math.sign(q-a.x)*Math.min(Math.abs(q-a.x),2.6);if(!a.home)a.home=a.x<0?-1:1;a.x+=s;a.face=Math.sign(s)||a.face||1;if(!a.got&&Math.abs(a.go.cx-a.x)<3)a.got=a.go.got=true;}
    const f=thief||a.go||a.tT>0?Math.floor(t*10)&1:0;c.globalAlpha=0.28;R(c,a.x-6,a.y-1,12,2,K);c.globalAlpha=1;c.save();c.translate(half(a.x),half(a.y-(a.up||0)));if(a.face<0)c.scale(-1,1);T.blit(c,this.dogs()[f],-9,-13);c.restore();if(a.hold||a.got)ball(a.x+a.face*9,a.y-1,0);return;}
   this.who(c,a,id,t,true,id==='him'?'down':'down');
   if(a.hold)ball(a.x+4,a.y+2,0);
   if(id==='him'&&this.phase!=='back'&&!this.done){/* here he is: a small arrow, and he hops to be seen */const b=Math.floor(t*4)&1;for(let k=0;k<5;k++){R(c,a.x-4.5+k,a.y-42+k-b,9-k*2,1,K);}for(let k=0;k<4;k++)R(c,a.x-3.5+k,a.y-42+k-b,7-k*2,1,'#ffd43b');}
   if(id==='him'&&this.phase==='back'&&this.ret&&this.ret.t<0.5){const y=a.y-40-(this.ret.t+0.35)*8;R(c,a.x-3,y,3,2.5,'#e84a5f');R(c,a.x+0.5,y,3,2.5,'#e84a5f');R(c,a.x-2.5,y+2,5.5,1.5,'#e84a5f');R(c,a.x-1,y+3.5,2.5,1,'#e84a5f');}});
  if(this.ret&&this.ret.t>0){const b=this.ret;c.globalAlpha=0.3;R(c,b.x-4,b.y-1,9,2,K);c.globalAlpha=1;ball(b.x,b.y,t*20);}
  if(d&&d.cx!=null&&!d.got){const e=Math.min(1,d.t/d.T),hgt=d.down?0:Math.sin(e*Math.PI)*30+(1-e)*4,sw=4+hgt*0.05;c.globalAlpha=0.35;R(c,d.cx-sw,d.cy-1,sw*2,2,K);c.globalAlpha=1;ball(d.cx,d.cy-hgt,d.down?1:t*18);}
  /* her, at the front; the ball waits at her feet, and her foot goes out when she kicks */
  const kick=this.phase==='fly'&&d&&d.t<0.22,left=(d||this.aim).lx<ME.x||(!d&&this.aim.x<ME.x);T.person(c,ME.x,ME.y+12,'her',kick?(left?'left':'right'):'up',kick?1:0);
  if(this.phase==='wait'||this.phase==='spot')ball(ME.x+8,ME.y+14,0);
  if(this.msgT>0&&this.msg){const sw=Math.min(250,MiniGames.lib.txtW(c,this.msg,9,true)+14);frame(c,176-sw/2,22,sw,14,'#fff8d6');wtxt(c,this.msg,176,29,K,9);}};
 g.dogs=function(){if(PO.dog)return PO.dog;const {mk,outl}=MiniGames.tang,I='#2b1c1a',w='#fbf7ee',s='#d8cdbd';return PO.dog=[0,1].map(f=>mk(40,30,P=>{outl(P,[[8,10,18,9,w],[24,5,10,9,w],[33,9,4,4,w],[4,6,5,6,w],[f?9:12,19,3,7,w],[f?23:19,19,3,7,w],[f?14:9,19,2,5,s],[f?18:23,19,2,5,s]]);P(24,5,3,7,s);P(9,16,16,3,s);P(30,8,2,2,I);P(36,9,2,2,I);P(20,12,4,3,'#d2483c');}));};
 g.allLines=function(){return Object.values(SAY).map(s=>[APR?'guo':'wu',s]);};
 return g;
});
})();
