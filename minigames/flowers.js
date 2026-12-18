/* EnglishTown mini-game: Flower Stall (Lily's flower stall on Old Street, the flower seller job).
   Rebuilt after Daniel's playtest (18 Dec): "you can always do 1 red, 2 pink", "you can always have more than one person
   and she has to serve who said what", the people and her walking must look real, the flowers at the end not pixelated.
   - Two or three customers stand at the counter at once, each with their own order of two colours ("One red and two
     pink, please."), in a bubble over their own head (level 3: only their voice; R hears the nearest one again).
   - She walks on the stall's floor in 2D, behind the counter: the buckets stand along the back wall, she takes one rose
     at a time (E) and holds the bunch in her arms, then walks to the counter in front of the person who asked and hands
     it over (E). The bin by the wrapping table starts the bunch again. The wrong bunch costs a heart (once per customer).
   - Customers walk in along the street with their walking sheets (the town's people, mini-games' CUST), wait facing the
     stall, and walk away; each has a patience bar in their bubble (the rulebook clock, one per customer).
   - Painted roses: when assets/world/rose-<colour>.png exist (cut from the 18 Dec Gemini sheet), set ROSE_PICS true and
     the buckets, her bunch and the result card use them; until then roses are drawn smooth (not pixel blocks).
   Levels: 1 two colours, small numbers, written, 4 buckets, two customers; 2 two colours up to three of the first,
   written in the first half of the round, 5 buckets, two customers; 3 voice only, 6 buckets, three customers.
   Spoken lines: game/tools/world-lines.js (Flower Stall) lists every order this file can say. Needs minigames.js. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register)return;
const {W,H,K,R,txt,wtxt,txtW,frame,rnd,pick,shuffle,person,hopY,keycap,Sound,PAL,CUST,listenIcon,walkSheet}=MiniGames.lib;
const COLS={red:'#e03a2a',yellow:'#ffd43b',pink:'#ef8fb4',white:'#f3f5f6',purple:'#8e5ac8',blue:'#2f6fd0'};
const DARK={red:'#9e1f17',yellow:'#d39a12',pink:'#c45a86',white:'#c9c4b6',purple:'#5e3590',blue:'#1d4690'};
const NUM=['zero','one','two','three','four','five'];
const ROSE_PICS=false;   /* true once game/assets/world/rose-<colour>.png are in (tools/cut_gen.py, the "roses" sheet) */
/* the stall (map of the painted bg-flowers.png, 320x180): the floor behind the counter, the back row by the buckets,
   the counter edge where she hands a bunch over, the wrapping table on the right, the street in front */
const BACK=104,FRONT=118,XMIN=32,XBACK=210,XMAX=290,BINX=204,BINY=100,STREET=178;
const SLOTS={2:[156,246],3:[124,196,268]};

MiniGames.titles.flowers='Flower Stall';
MiniGames.register('flowers',function(){
 const g={rulebook:true,outro:true,clock:[0,26,30,32],cfg:{warm:2,rush:6},minWords:4,maxWords:6,title:'FLOWER STALL',
  card:{host:'Lily',goal:'Make the bunch each customer asks for.'}};
 g.makeWords=function(list,ctx,opts){
  const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.cfg={warm:2,rush:[0,9,10,11][lv]};
  /* colour words from the curriculum that roses come in (COLS is only how each one is painted) */
  const ws=MiniGames.lib.takeWords(list,ctx,{takes:['colour'],n:[0,4,5,6][lv],only:w=>!!COLS[w.id]});
  ws.forEach(w=>{w.col=COLS[w.id];w.dark=DARK[w.id];w.draw=(c,x,y,s)=>bunchPic(c,w,x,y,12*s);});
  return ws;};
 g.init=function(rt){this.rt=rt;const n=rt.words.length,gap=Math.min(36,Math.floor(162/n));
  /* the runner draws one clock for its newest question; here every customer carries their own, in their bubble */
  rt.drawClock=()=>false;
  this.buckets=rt.words.map((w,i)=>({w,x:Math.round(40+gap*i+gap/2),hop:0}));
  this.p={x:120,y:FRONT-2,hop:0,step:0,dir:0,moving:false};this.hand=[];this.custs=[];this.spawnT=0.4;this.say='';this.sayT=0;this.auto={};};
 g.drawHelp=function(c,t){const w=this.rt.words[0],v=this.rt.words[1]||w;
  frame(c,96,60,64,22,'#fff');txt(c,'1',104,71,K,11);bunchPic(c,w,108,62,16);txt(c,'2',130,71,K,11);bunchPic(c,v,134,62,16);
  keycap(c,170,64,'E',false,false,t);txt(c,'→',196,71,K,11);bunchPic(c,w,206,60,20);bunchPic(c,v,214,62,20);};
 g.begin=function(){this.spawnT=0.3;};
 /* "one red and two pink": the pattern game/tools/world-lines.js records (1 to 3 of the first colour, 1 or 2 of the second) */
 g.text=function(o){return o.parts.map(p=>NUM[p.n]+' '+p.w.t).join(' and ');};
 g.line=function(o){const s=this.text(o);return s.charAt(0).toUpperCase()+s.slice(1)+', please.';};
 g.talk=function(s,t){this.say=s;this.sayT=t||1.6;};
 g.cap=function(){const t=this.rt.turn;if(this.custs.some(c=>c.turn.demo))return 1;return this.level>=3?3:2;};
 g.focus=function(){const w=this.custs.filter(c=>c.state==='wait');if(!w.length)return null;const p=this.p;return w.slice().sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];};
 g.onHear=function(){const cu=this.focus();if(cu)this.rt.say(cu.said,this.rt.dir.slow);};
 g.onHint=function(){const cu=this.focus();if(cu)this.rt.hint(cu.turn);};
 g.spawn=function(){const rt=this.rt,cap=this.cap(),used=this.custs.map(c=>c.slot);
  const slots=SLOTS[this.level>=3?3:2].filter(x=>used.indexOf(x)<0);if(!slots.length||this.custs.length>=cap)return;
  const t=rt.nextTurn();if(!t)return;
  /* every order mixes two colours (Daniel: "you can always do 1 red, 2 pink"); the turn's word is the first colour */
  const lv=this.level,o=pick(rt.words.filter(w=>w.id!==t.word.id))||t.word;
  const parts=[{w:t.word,n:t.demo?1:1+Math.floor(Math.random()*(lv===1?2:3))},{w:o,n:t.demo?2:1+Math.floor(Math.random()*2)}];
  const clock=t.clock?{t:t.clock.t,max:t.clock.max}:null;t.clock=null;   /* the runner's clock moves to the customer */
  const taken=this.custs.map(c=>c.pal);const pal=pick(CUST.filter(p=>taken.indexOf(p)<0))||pick(CUST);
  const slot=t.demo?SLOTS[2][0]:pick(slots);
  const cu={turn:t,parts,pal,slot,x:W+18,y:STREET,state:'in',show:0,hop:0,step:0,spoke:false,clock,reply:'',replyT:0};
  cu.said=this.line(cu);this.custs.push(cu);
  if(t.demo||!this.hand.length)this.hand=this.hand||[];};
 g.counts=function(list){const m={};list.forEach(w=>{m[w.id]=(m[w.id]||0)+1});return m;};
 g.bucketAt=function(){const p=this.p;if(p.y>BACK+6)return null;return this.buckets.find(b=>Math.abs(b.x-p.x)<12)||null;};
 g.custAt=function(){const p=this.p;if(p.y<FRONT-5)return null;return this.custs.find(c=>c.state==='wait'&&Math.abs(c.x-p.x)<22)||null;};
 g.atBin=function(){const p=this.p;return p.y<BACK+6&&Math.abs(p.x-BINX)<10;};
 g.onAct=function(){const rt=this.rt,p=this.p;
  if(this.atBin()){if(this.hand.length){this.hand=[];rt.poof(BINX,BINY-10);this.talk('Oops! Let\'s start again.',1.4);}return;}
  const cu=this.custAt();
  if(cu){if(!this.hand.length){cu.show=2;return;}
   const want=this.counts(cu.parts.reduce((a,q)=>a.concat(Array(q.n).fill(q.w)),[])),got=this.counts(this.hand);
   const ok=Object.keys(want).length===Object.keys(got).length&&Object.keys(want).every(k=>want[k]===got[k]);
   /* every word she had to understand (rulebook 10.2): both colours and both numbers */
   if(!cu.turn.demo)cu.parts.forEach((q,i)=>{if(i)rt.test(q.w.id,got[q.w.id]===q.n);if(NUM[q.n])rt.test(NUM[q.n],got[q.w.id]===q.n);});
   if(ok){cu.hop=0.3;cu.state='out';cu.got=this.hand.slice();cu.reply=pick(['They\'re beautiful. Thank you!','Lovely! Thank you!','Perfect, thanks!']);cu.replyT=2;
    rt.fxRight(cu.x,STREET-40);if(cu.turn.special)rt.fxHearts(cu.x,STREET-44);rt.endTurn(cu.turn);this.hand=[];this.spawnT=Math.max(this.spawnT,0.9);}
   else{rt.fxWrong(cu.x,STREET-40);rt.markMiss(cu.turn);cu.show=3;cu.reply='Hmm, I asked for '+this.text(cu)+'.';cu.replyT=2.6;this.hand=[];}
   return;}
  const b=this.bucketAt();if(!b)return;if(this.hand.length>=6){this.talk('Your hands are full!',1.2);return;}
  this.hand.push(b.w);b.hop=0.25;p.hop=0.15;Sound.pick();};
 /* time up (a customer's own clock): they leave, the right bunch shown in their bubble a moment, and the next one comes */
 g.onTimeUp=function(turn){const cu=this.custs.find(c=>c.turn===turn);if(cu){cu.show=2;cu.state='out';cu.reply='Sorry, I have to go.';cu.replyT=1.8;}this.rt.endTurn(turn);};
 /* she stays on the floor behind the counter: the back row by the buckets, the front row by the counter (as far as the table) */
 function walkable(x,y){if(y<BACK-2||y>FRONT)return false;if(x<XMIN)return false;return y>=FRONT-6?x<=XMAX:x<=XBACK;}
 g.update=function(dt){
  const rt=this.rt,p=this.p,sp=rt.speed();
  if(p.hop>0)p.hop-=dt;if(this.sayT>0)this.sayT-=dt;for(const b of this.buckets)if(b.hop>0)b.hop-=dt;
  /* customers come while there is room at the counter */
  this.spawnT-=dt*sp;if(this.spawnT<=0&&!rt.noMore&&this.custs.length<this.cap()){this.spawnT=2.6;this.spawn();}
  for(const cu of this.custs){if(cu.hop>0)cu.hop-=dt;if(cu.show>0)cu.show-=dt;if(cu.replyT>0)cu.replyT-=dt;
   if(cu.state==='in'){cu.x-=48*Math.min(1.6,sp)*dt;cu.step+=dt*7;if(cu.x<=cu.slot){cu.x=cu.slot;cu.state='wait';}}
   else if(cu.state==='wait'){
    /* one voice at a time: a customer gives their order when nobody else is talking */
    if(!cu.spoke&&rt.talkT<=0&&!(rt.speaking>0)){cu.spoke=true;rt.say(cu.said,cu.turn.slow||rt.dir.slow);}
    const cl=cu.clock;if(cl&&cu.spoke&&rt.talkT<=0&&!cu.turn.done&&!cu.turn.timeUp){cl.t-=dt;if(cl.t<=0){cl.t=0;cu.turn.timeUp=true;rt.timeUp(cu.turn);}}}
   else if(cu.state==='out'&&cu.replyT<=0.8){cu.x+=52*dt;cu.step+=dt*7;}}
  this.custs=this.custs.filter(c=>c.x<W+24);
  if(rt.noMore&&!this.custs.length)rt.endRound();
  let dx=0,dy=0;if(rt.isAuto()){const a=this.autopilot(dt);dx=a[0];dy=a[1];}else{dx=(rt.held('right')?1:0)-(rt.held('left')?1:0);dy=(rt.held('down')?1:0)-(rt.held('up')?1:0);}
  const v=(rt.turn&&rt.turn.demo?64:88)*dt,n=Math.hypot(dx,dy)||1,nx=p.x+dx/n*v,ny=p.y+dy/n*v*0.8;
  if(walkable(nx,ny)){p.x=nx;p.y=ny;}else if(walkable(nx,p.y)){p.x=nx;}else if(walkable(p.x,ny)){p.y=ny;}
  p.moving=!!(dx||dy);if(p.moving){p.step+=dt*8;p.dir=Math.abs(dx)>=Math.abs(dy)?(dx<0?1:2):(dy<0?3:0);}
 };
 /* the self-player (Watch. and the automatic checks): roses in order, then the counter in front of the customer */
 g.autopilot=function(dt){const rt=this.rt,p=this.p,A=this.auto;const cu=A.c&&A.c.state==='wait'?A.c:this.custs.find(c=>c.state==='wait'&&c.spoke);
  if(!cu)return[0,0];
  if(A.c!==cu){A.c=cu;A.plan=[];cu.parts.forEach(q=>{for(let i=0;i<q.n;i++)A.plan.push(q.w.id)});if(rt.auto&&rt.err&&Math.random()<rt.err)A.plan.push(A.plan[0]);A.t=0;}
  if(A.t>0){A.t-=dt;return[0,0];}
  const need=A.plan[this.hand.length];
  const gx=need?this.buckets.find(b=>b.w.id===need).x:cu.x,gy=need?BACK:FRONT-1;
  const ex=gx-p.x,ey=gy-p.y;
  if(Math.abs(ex)<2&&Math.abs(ey)<2){this.onAct();A.t=rt.turn&&rt.turn.demo?0.45:0.2;if(!need)A.c=null;return[0,0];}
  /* across the floor: up or down first in the open middle, then along the row */
  return[Math.abs(ex)<2?0:Math.sign(ex),Math.abs(ey)<2?0:Math.sign(ey)];};

 /* ---------- pictures ---------- */
 const PICS={};function rosePic(id){if(!ROSE_PICS)return null;return MiniGames.lib.pic('assets/world/rose-'+id+'.png');}
 /* a smooth rose head (no pixel blocks): petals as soft overlapping circles with a darker heart */
 function softRose(c,x,y,r,w){c.fillStyle=w.dark;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
  c.fillStyle=w.col;for(let i=0;i<5;i++){const a=i*1.256+0.4;c.beginPath();c.arc(x+Math.cos(a)*r*0.38,y+Math.sin(a)*r*0.38,r*0.62,0,Math.PI*2);c.fill();}
  c.strokeStyle=w.dark;c.lineWidth=Math.max(0.6,r*0.16);c.beginPath();c.arc(x,y,r*0.42,0.3,Math.PI*1.7);c.stroke();c.beginPath();c.arc(x+r*0.08,y-r*0.05,r*0.2,Math.PI,Math.PI*2.6);c.stroke();
  c.fillStyle='rgba(255,255,255,0.35)';c.beginPath();c.arc(x-r*0.35,y-r*0.4,r*0.22,0,Math.PI*2);c.fill();}
 /* a small bunch in a box of size s at (x, y): three roses on stems in a paper cone (the result card and the help card) */
 function bunchPic(c,w,x,y,s){const im=rosePic(w.id);c.save();
  if(im){c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';const k=Math.min(s/im.naturalWidth,s/im.naturalHeight);c.drawImage(im,x+(s-im.naturalWidth*k)/2,y+(s-im.naturalHeight*k)/2,im.naturalWidth*k,im.naturalHeight*k);c.restore();return;}
  const u=s/12;c.strokeStyle='#2e7d4f';c.lineWidth=Math.max(0.8,u*0.7);
  [[4,3.6],[6.2,2.6],[8.2,3.8]].forEach(([hx,hy])=>{c.beginPath();c.moveTo(x+hx*u,y+hy*u);c.lineTo(x+6*u,y+10*u);c.stroke();});
  c.fillStyle='#3f8a52';c.beginPath();c.ellipse(x+3.6*u,y+7*u,1.6*u,0.8*u,-0.6,0,Math.PI*2);c.fill();c.beginPath();c.ellipse(x+8.4*u,y+7.2*u,1.6*u,0.8*u,0.6,0,Math.PI*2);c.fill();
  c.fillStyle='#f6ead0';c.strokeStyle='#b89a6a';c.lineWidth=Math.max(0.6,u*0.4);c.beginPath();c.moveTo(x+3*u,y+7.4*u);c.lineTo(x+9*u,y+7.4*u);c.lineTo(x+6.6*u,y+11.6*u);c.lineTo(x+5.4*u,y+11.6*u);c.closePath();c.fill();c.stroke();
  [[4,3.6],[8.2,3.8],[6.2,2.6]].forEach(([hx,hy])=>softRose(c,x+hx*u,y+hy*u,1.9*u,w));c.restore();}
 /* one rose head and a bit of stem, at (x, y) its middle; in buckets, in her arms and in the bubbles */
 function rose(c,x,y,w,r){r=r||2.4;const im=rosePic(w.id);
  if(im){c.save();c.imageSmoothingEnabled=true;const s=r*4;c.drawImage(im,x-s/2,y-s/2,s,s);c.restore();return;}
  c.save();c.strokeStyle='#2e7d4f';c.lineWidth=1;c.beginPath();c.moveTo(x,y+r*0.6);c.lineTo(x,y+r*3);c.stroke();softRose(c,x,y,r,w);c.restore();}
 function bucket(c,x,y,w){const rs=[[-7,-17],[-2,-21],[4,-18],[-5,-12],[1,-14],[7,-11],[-8,-8],[6,-7]];
  for(const [fx,fy] of rs)rose(c,x+fx,y+fy,w,2.6);
  R(c,x-11,y-9,22,10,K);R(c,x-10,y-8,20,8,'#9aa3ad');R(c,x-10,y-8,20,2,'#c9cdd2');R(c,x-10,y-3,20,1,'#7a7f88');}
 function bin(c){R(c,BINX-6,BINY-11,12,12,K);R(c,BINX-5,BINY-10,10,10,'#6a4a32');R(c,BINX-7,BINY-13,14,3,K);R(c,BINX-6,BINY-12,12,1,'#8a6a4e');}
 /* a person from their walking sheet (48x64, rows down/left/right/up, four steps) at half size, feet at (x, y) */
 function walker(c,pal,x,y,row,step,moving,hop){const im=walkSheet(pal);
  if(!im){person(c,x,y,pal,hop||0,row===1,true);return;}
  const f=moving?1+(Math.floor(step)%3):0;c.imageSmoothingEnabled=false;c.drawImage(im,f*48,row*64,48,64,Math.round(x)-12,Math.round(y)-32-(hop||0),24,32);}
 g.draw=function(c,t){
  const rt=this.rt,p=this.p;
  const painted=MiniGames.lib.paint(c,'assets/world/bg-flowers.png');
  if(!painted){R(c,0,0,W,FRONT+2,'#3f8a52');for(let x=0;x<W;x+=8)R(c,x,0,1,FRONT,'#357a47');
   for(let x=0;x<W;x+=24){R(c,x,0,12,14,'#f3c9d6');R(c,x+12,0,12,14,'#fdf3f6');}
   R(c,0,FRONT+2,W,12,'#8a5a32');R(c,0,FRONT+14,W,H-FRONT-14,'#e8dcc0');R(c,226,74,64,40,'#c08a4e');}
  const anyShow=this.custs.some(cu=>cu.state==='wait'&&(cu.turn.hint||cu.show>0));
  /* back to front: buckets and bin, then her (her bunch in her arms), then the counter's people on the street */
  for(const b of this.buckets){bucket(c,b.x,BACK-6-hopY(b.hop),b.w);
   if(anyShow){const tw=Math.ceil(txtW(c,b.w.t,9,true))+6;frame(c,b.x-tw/2,BACK-44,tw,12,'#fdf8ec');wtxt(c,b.w.t,b.x,BACK-38,K,9);}}
  bin(c);
  const hy=hopY(p.hop),arms=()=>{this.hand.slice(0,6).forEach((w,i)=>rose(c,p.x-5+(i%3)*5,p.y-15-Math.floor(i/3)*4-hy,w,2.2));};
  if(p.dir===3)arms();
  walker(c,PAL.me,p.x,p.y,p.dir,p.step,p.moving,hy);
  if(p.dir!==3)arms();
  if(this.hand.length){frame(c,p.x+9,p.y-40-hy,12,11,'#fff');txt(c,String(this.hand.length),p.x+15,p.y-34-hy,K,9);}
  for(const cu of this.custs.slice().sort((a,b)=>a.x-b.x)){
   const row=cu.state==='wait'?3:cu.state==='in'?1:2;walker(c,cu.pal,cu.x,cu.y,row,cu.step,cu.state!=='wait',hopY(cu.hop));
   if(cu.state==='out'&&cu.got)cu.got.slice(0,3).forEach((w,i)=>rose(c,cu.x-3+i*3,cu.y-16,w,2));}
  /* the bubbles, over each person's head (over the counter rail, never on her floor) */
  for(const cu of this.custs)this.bubble(c,cu,t);
  if(!rt.isAuto()){const b=this.bucketAt(),cu=this.custAt();
   if(this.atBin()&&this.hand.length)keycap(c,BINX,BINY-28,'E',false,true,t);
   else if(cu&&this.hand.length)keycap(c,p.x+12,p.y-30,'E',false,true,t);
   else if(b)keycap(c,b.x+12,BACK-34,'E',false,false,t);}
  if(this.sayT>0&&this.say){const sw=Math.min(200,txtW(c,this.say,9,true)+14);frame(c,Math.max(4,Math.min(W-sw-4,p.x-sw/2)),p.y-56,sw,14,'#fff8d6');wtxt(c,this.say,Math.max(4,Math.min(W-sw-4,p.x-sw/2))+sw/2,p.y-49,K,9);}
 };
 /* a customer's bubble: their order (pictures in Watch, with a hint or after a miss; the words when written), a listen
    icon when only their voice says it; their reply when they leave; their patience as a thin bar along the bottom */
 g.bubble=function(c,cu,t){const rt=this.rt,turn=cu.turn;if(cu.state==='in')return;
  if(cu.state==='out'&&cu.replyT<=0)return;
  const by0=cu.y-60;
  if(cu.replyT>0&&cu.reply){const s=cu.reply,sw=Math.min(150,Math.ceil(txtW(c,s,9,true))+12),lines=sw>=150?2:1,bh=lines===2?24:14,bx=Math.max(84,Math.min(W-sw-2,cu.x-sw/2)),by=by0-bh+12;
   frame(c,bx,by,sw,bh,'#fff8d6');if(lines===1)wtxt(c,s,bx+sw/2,by+7,K,9);else{const m=s.lastIndexOf(' ',Math.floor(s.length/2)+4);wtxt(c,s.slice(0,m),bx+sw/2,by+7,K,9);wtxt(c,s.slice(m+1),bx+sw/2,by+17,K,9);}
   if(cu.state==='out')return;}
  if(cu.state!=='wait'||(cu.replyT>0&&cu.reply))return;
  const showPic=turn.demo||turn.hint||cu.show>0,showText=rt.written(turn)||cu.show>0;
  const L=cu.parts.map(q=>NUM[q.n]+' '+q.w.t),tw=showText?Math.max(...L.map(s=>Math.ceil(txtW(c,s,9,true)))):0;
  const pw=showPic?3*6+4:0,bw=Math.max(showText?tw+pw+10:pw+24,30),bh=26,bx=Math.max(84,Math.min(W-bw-2,Math.round(cu.x-bw/2))),by=by0-bh+12;
  frame(c,bx,by,bw,bh,'#fff');R(c,cu.x-2,by+bh-1,4,3,K);R(c,cu.x-1,by+bh-1,2,2,'#fff');
  cu.parts.forEach((q,i)=>{const ly=by+7+i*10;
   if(showPic)for(let k=0;k<q.n;k++)rose(c,bx+6+k*6,ly,q.w,2.3);
   if(showText)wtxt(c,L[i],bx+pw+5+tw/2,ly,K,9);});
  if(!showText)listenIcon(c,bx+bw-20,by+5,rt.speaking>0&&cu===this.focus(),rt.t);
  const cl=cu.clock;if(cl&&cl.max){const f=Math.max(0,cl.t/cl.max);R(c,bx+2,by+bh-4,Math.round((bw-4)*f),2,f>0.5?'#2f8f73':f>0.25?'#f2b632':'#d2483c');}
  rt.bubbles[showPic?'pic':showText?'text':'listen']=(rt.bubbles[showPic?'pic':showText?'text':'listen']|0)+1;};
 return g;
});
})();
