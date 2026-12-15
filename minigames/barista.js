/* EnglishTown mini-game: Barista Rush (cafe).
   Customers queue at the counter (1 at first, up to 3 in the rush) and say what they want. She fetches it from
   the right station and hands it over. Each customer has a patience bar: a full bar tips 2 coins, a low one 1,
   an empty one none (the customer waits and says the word again slowly; nobody walks off). A wrong item
   refills some patience and shows the picture as a hint. Needs minigames.js loaded first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register)return;
const L=MiniGames.lib;
const {W,H,K,R,txt,frame,glow,rnd,pick,drawIcon,person,hopY,heart,keycap,Sound,PAL,CUST,bubble,bubbleW,moveToward}=L;
const SLOTS=[44,100,156,212,268];
MiniGames.register('barista',function(){
 const g={cfg:{warm:3,rush:8},minWords:3,maxWords:6,title:'BARISTA RUSH',accepts:L.isFood,concurrent:true};
 g.init=function(rt){
  this.rt=rt;const ws=rt.words,n=ws.length,Lx=32,Rx=278,sp=(Rx-Lx)/n;
  this.st=ws.map((w,i)=>({w,x:Math.round(Lx+sp*(i+0.5)),hop:0,shake:0}));
  this.p={x:140,y:92,face:1,step:0,hop:0,carry:null};
  this.q=[];this.spawnT=0.5;this.autoT=0;this.autoC=null;this.autoS=null;
 };
 g.begin=function(){this.spawnT=0.3;};
 g.drawHelp=function(c,t){
  const w=this.rt.words[0];
  drawIcon(c,w,92,70,2);txt(c,'→',138,82,K);person(c,160,96,PAL.me,0);txt(c,'→',182,82,K);person(c,214,96,CUST[0],0);
  ['W','A','S','D'].forEach((k,i)=>keycap(c,74+i*16,100,k,false,false,t));keycap(c,232,100,'E',false,false,t);
 };
 /* how many customers may wait at once: 1 while she warms up or struggles, 2 for new words, 3 in the rush */
 g.maxQ=function(){const rt=this.rt,cur=rt.turn;if(!cur||(cur.demo&&!cur.done))return 1;if(rt.dir.slow)return 1;
  const nx=rt.dir.q[0],ph=nx?nx.phase:'finale';return ph==='warm'?1:(ph==='new'||ph==='again')?2:(rt.progress()>0.6?4:3);};
 g.spawn=function(){
  const rt=this.rt,t=rt.nextTurn();if(!t)return;
  const used=this.q.filter(c=>c.state==='in'||c.state==='wait').map(c=>c.tx);
  let free=SLOTS.filter(x=>used.every(u=>Math.abs(u-x)>40));if(!free.length)free=SLOTS.slice();
  free.sort((a,b)=>Math.abs(b-this.p.x)-Math.abs(a-this.p.x));
  const tx=free[Math.floor(Math.random()*Math.min(2,free.length))];
  const base=t.demo?99:t.phase==='warm'?22:(t.phase==='rush'||t.phase==='finale')?12:16;
  this.q.push({turn:t,x:t.special?-12:332,tx,y:166,state:'in',pal:t.special?PAL.bf:pick(CUST),hop:0,shake:0,t:0,said:0,
   pat:1,patMax:base/rt.speed()*(rt.dir.slow?1.5:1),help:!!(t.demo||rt.dir.slow),timedOut:false});
  if(t.special)rt.caption('♥',1.5);
 };
 g.stationNear=function(){const p=this.p;if(p.y>90)return null;let best=null,bd=17;for(const s of this.st){const d=Math.abs(s.x-p.x);if(d<bd){bd=d;best=s;}}return best;};
 g.custNear=function(){const p=this.p;if(p.y<100)return null;let b=null,bd=18;for(const c of this.q)if(c.state==='wait'){const d=Math.abs(c.x-p.x);if(d<bd){bd=d;b=c;}}return b;};
 g.nearestWaiting=function(){let b=null,bd=1e9;for(const c of this.q)if(c.state==='wait'){const d=Math.abs(c.x-this.p.x);if(d<bd){bd=d;b=c;}}return b;};
 g.onHear=function(){const cu=this.nearestWaiting();if(cu){cu.hop=0.3;this.rt.say(cu.turn.word,this.rt.dir.slow);}};
 g.onHint=function(){const cu=this.nearestWaiting();if(cu){cu.help=true;this.rt.hint(cu.turn);}};
 g.onAct=function(){
  const rt=this.rt,p=this.p,s=this.stationNear();
  if(s){if(p.carry&&p.carry.id===s.w.id)return;p.carry=s.w;p.hop=0.3;s.hop=0.3;Sound.pick();return;}
  const cu=this.custNear();if(!cu)return;const t=cu.turn;
  if(!p.carry){cu.hop=0.3;rt.say(t.word,rt.dir.slow);return;}
  if(p.carry.id===t.word.id){
   const tip=t.missed?0:(cu.pat>0.5?2:1)+(t.special?1:0);
   rt.fxRight(cu.x,cu.y-18,tip);if(t.special)rt.fxHearts(cu.x,cu.y-22);
   p.carry=null;cu.state='happy';cu.hop=0.3;cu.t=0;rt.endTurn(t);
  }else{
   rt.fxWrong(cu.x,cu.y-18);rt.markMiss(t);t.hint=true;cu.help=true;rt.poof(p.x,p.y-26);p.carry=null;cu.shake=0.3;
   if(!cu.refilled){cu.refilled=true;cu.pat=Math.min(1,cu.pat+0.3);}
  }
 };
 g.update=function(dt){
  const rt=this.rt,p=this.p;
  if(p.hop>0)p.hop-=dt;for(const s of this.st){if(s.hop>0)s.hop-=dt;if(s.shake>0)s.shake-=dt;}
  const active=this.q.filter(c=>c.state==='in'||c.state==='wait').length;
  if(!rt.noMore){
   if(active===0)this.spawnT=Math.min(this.spawnT,0.6);
   this.spawnT-=dt*rt.speed();
   if(this.spawnT<=0&&active<this.maxQ()){this.spawn();const ph=rt.turn&&rt.turn.phase;this.spawnT=(ph==='rush'||ph==='finale')?2.6:4.5;}
  }else if(!this.q.length)rt.endRound();
  for(const cu of this.q){
   cu.t+=dt;if(cu.hop>0)cu.hop-=dt;if(cu.shake>0)cu.shake-=dt;const t=cu.turn;
   if(cu.state==='in'){const d=cu.tx-cu.x;cu.x+=Math.sign(d)*Math.min(Math.abs(d),80*dt);cu.step=(cu.step||0)+dt*8;
    if(Math.abs(d)<1){cu.state='wait';cu.t=0;rt.say(t.word,t.slow||rt.dir.slow);}}
   else if(cu.state==='wait'){
    if(!t.demo){cu.pat=Math.max(0,cu.pat-dt/cu.patMax);
     if(cu.pat<=0&&!cu.timedOut){cu.timedOut=true;rt.markMiss(t);t.hint=true;cu.help=true;cu.shake=0.3;Sound.wrong();}}
    }
   else if(cu.state==='happy'){if(cu.t>0.65)cu.state='out';}
   else if(cu.state==='out'){cu.x-=90*dt;cu.step=(cu.step||0)+dt*8;}
  }
  this.q=this.q.filter(c=>!(c.state==='out'&&c.x<-14));
  if(rt.isAuto())this.autopilot(dt);
  else{let dx=(rt.held('right')?1:0)-(rt.held('left')?1:0),dy=(rt.held('down')?1:0)-(rt.held('up')?1:0);
   if(dx&&dy){dx*=0.707;dy*=0.707;}const sp=95*dt;p.x+=dx*sp;p.y+=dy*sp;if(dx)p.face=dx<0?-1:1;if(dx||dy)p.step+=dt*8;}
  p.x=Math.max(12,Math.min(308,p.x));p.y=Math.max(84,Math.min(107,p.y));
 };
 g.autopilot=function(dt){
  const rt=this.rt,p=this.p;this.autoT-=dt;if(this.autoT>0)return;
  const waiting=this.q.filter(c=>c.state==='wait');if(!waiting.length)return;
  const cu=(this.autoC&&this.autoC.state==='wait')?this.autoC:waiting[0];this.autoC=cu;const t=cu.turn;
  let goal;
  if(!p.carry){if(!this.autoS){const others=this.st.filter(s=>s.w.id!==t.word.id);
    this.autoS=(rt.auto&&rt.err&&!t.missed&&others.length&&Math.random()<rt.err)?pick(others):this.st.find(s=>s.w.id===t.word.id);}
   goal={x:this.autoS.x,y:86};}
  else{this.autoS=null;goal={x:cu.x,y:105};}
  if(moveToward(p,goal.x,goal.y,(t.demo?60:95)*rt.speed(),dt)){this.autoT=t.demo?0.45:0.12;this.onAct();if(!p.carry&&cu.state!=='wait')this.autoC=null;}
 };
 g.draw=function(c,t){
  const rt=this.rt,p=this.p;
  this.drawRoom(c,t);
  const helpIds=new Set(this.q.filter(cu=>cu.state==='wait'&&cu.help).map(cu=>cu.turn.word.id));
  for(const s of this.st){const sx=s.x+(s.shake>0?(Math.floor(s.shake*40)%2?1:-1):0),hy=hopY(s.hop);
   /* each item sits under a glass dome on the back counter, with a little price tag */
   R(c,sx-15,36,30,3,'#5a3a22');frame(c,sx-14,12-hy,28,26,'#f4ecd8');drawIcon(c,s.w,sx-12,13-hy,2);
   c.globalAlpha=0.18;R(c,sx-13,13-hy,8,24,'#ffffff');c.globalAlpha=1;R(c,sx+8,40,7,4,'#fdf8ec');R(c,sx+9,41,1,2,'#d2483c');
   if(helpIds.has(s.w.id))glow(c,sx-16,10,32,46,t);}
  this.drawFront(c,t);
  person(c,p.x,p.y,PAL.me,hopY(p.hop)+(Math.floor(p.step)%2),p.face<0,true);
  if(p.carry){const cy=p.y-46-hopY(p.hop);frame(c,p.x-8,cy,16,16,'#fff');drawIcon(c,p.carry,p.x-6,cy+2,1);}
  for(const cu of this.q){const sx=cu.x+(cu.shake>0?(Math.floor(cu.shake*40)%2?1:-1):0);
   person(c,sx,cu.y,cu.pal,hopY(cu.hop)+((cu.state==='in'||cu.state==='out')?Math.floor(cu.step||0)%2:0),cu.state==='out'||cu.tx<cu.x&&cu.state==='in',true);}
  for(const cu of this.q){if(cu.state!=='wait')continue;const tt=cu.turn,bw=bubbleW(c,tt),left=cu.x+15+bw>W-4,bx=left?cu.x-15-bw:cu.x+15,by=cu.y-38;
   bubble(c,rt,bx,by,tt,!left);
   if(!tt.demo){const fw=bw-2,f=Math.round(fw*cu.pat),col=cu.pat>0.5?'#2f8f73':cu.pat>0.25?'#f2b632':'#d2483c';
    frame(c,bx,by-7,bw,5,'#e6dcc4');if(f>0)R(c,bx+1,by-6,f,3,col);}}
  /* a happy customer says thanks (written only; the word itself is said once, when they order) */
  for(const cu of this.q)if(cu.state==='happy'){const w=58,bx=Math.max(2,Math.min(W-w-2,cu.x-w/2)),by=cu.y-40;frame(c,bx,by,w,13,'#fdf8ec');txt(c,'Thank you!',bx+w/2,by+6,K,8);}
 };
 /* ---- the cafe itself: warm wall, menu board, pendant lamps, espresso machine, till, pastry case ---- */
 g.drawRoom=function(c,t){
  R(c,0,0,W,58,'#8a5432');R(c,0,0,W,3,'#4a2c18');
  for(let y=7;y<36;y+=6)for(let x=(y/6%2)*6;x<W;x+=12)R(c,x,y,11,5,'#93603b'); /* brick */
  for(let y=6;y<36;y+=6)R(c,0,y,W,1,'#7a4a2a');
  R(c,0,34,W,2,'#4a2c18');
  /* back counter */
  R(c,0,36,W,20,'#6b3f22');R(c,0,36,W,2,'#c08a4e');for(let x=4;x<W;x+=20)R(c,x,40,1,15,'#5a3420');R(c,0,56,W,2,K);
  /* sign */
  R(c,3,3,46,11,K);R(c,4,4,44,9,'#1e1e1e');txt(c,'CAFE',26,9,'#ffd43b',8);
  /* espresso machine */
  const ex=3;R(c,ex,17,25,19,K);R(c,ex+1,18,23,17,'#c9ced6');R(c,ex+1,18,23,3,'#eef1f4');R(c,ex+3,22,19,6,'#8a919c');
  R(c,ex+5,23,3,3,'#d2483c');R(c,ex+17,23,3,3,'#2f8f73');R(c,ex+7,28,3,4,K);R(c,ex+15,28,3,4,K);R(c,ex+6,33,5,3,'#fdf8ec');R(c,ex+14,33,5,3,'#fdf8ec');
  const st=(t*1.5)%1;c.globalAlpha=0.5*(1-st);R(c,ex+7,26-Math.round(st*8),2,2,'#ffffff');R(c,ex+15,25-Math.round(st*7),2,2,'#ffffff');c.globalAlpha=1;
  /* pendant lamps with warm light */
  for(const lx of [80,160,240]){R(c,lx,0,1,6,K);R(c,lx-4,6,9,4,K);R(c,lx-3,7,7,2,'#f2b632');
   c.globalAlpha=0.10+0.02*Math.sin(t*2+lx);c.fillStyle='#ffd98a';c.beginPath();c.moveTo(lx-3,10);c.lineTo(lx+4,10);c.lineTo(lx+30,108);c.lineTo(lx-29,108);c.closePath();c.fill();c.globalAlpha=1;}
  /* her side of the counter: wooden boards */
  for(let y=58;y<108;y+=6){R(c,0,y,W,6,(y/6)%2?'#c79a68':'#bd905e');R(c,0,y+5,W,1,'#a87a4c');for(let x=((y*7)%40);x<W;x+=40)R(c,x,y,1,5,'#a87a4c');}
 };
 g.drawFront=function(c,t){
  /* front counter with a pastry case and a cup stack */
  R(c,0,108,W,16,K);R(c,0,109,W,4,'#c08a4e');R(c,0,113,W,10,'#7a4a24');for(let x=10;x<W;x+=30)R(c,x,114,18,8,'#6b3f1f');
  const px=4;R(c,px,99,34,10,K);R(c,px+1,100,32,8,'#bfe3f2');c.globalAlpha=0.5;R(c,px+2,101,6,6,'#ffffff');c.globalAlpha=1;
  R(c,px+4,104,7,3,'#e0a33a');R(c,px+4,103,7,1,'#f2c46d');R(c,px+13,103,6,4,'#f4ecd8');R(c,px+13,103,6,1,'#d46a72');R(c,px+22,104,8,3,'#8a5a32');R(c,px+23,103,6,1,'#c08a4e');
  const cx=42;for(let i=0;i<3;i++){R(c,cx,104-i*3,9,3,K);R(c,cx+1,104-i*3,7,2,'#fdf8ec');}
  /* till on the counter, where customers pay */
  const tx=W-34;R(c,tx,95,24,14,K);R(c,tx+1,96,22,12,'#3a3f4a');R(c,tx+3,97,11,5,'#9fe0b8');R(c,tx+16,98,5,2,'#ffd43b');R(c,tx+3,103,18,3,'#5a606c');R(c,tx+8,92,8,3,K);R(c,tx+9,93,6,1,'#fdf8ec');
  /* menu board on the counter front (chalk scribbles, no words to read) */
  const mx=W/2-22;R(c,mx,111,44,12,K);R(c,mx+1,112,42,10,'#2c3a33');txt(c,'MENU',mx+11,117,'#f4ecd8',8);
  for(let i=0;i<3;i++){R(c,mx+22,113+i*3,12-i*3,1,'#cfd8d0');R(c,mx+37,113+i*3,3,1,'#ffd43b');}
  /* customer side: warm tiles, a plant in each corner */
  for(let y=124;y<H;y+=8)for(let x=0;x<W;x+=8)R(c,x,y,8,8,((x>>3)+((y-124)>>3))%2?'#efe3c8':'#d6b58a');
  R(c,0,124,W,2,'#a87a4c');
  for(const qx of [W-14]){R(c,qx+2,170,10,9,K);R(c,qx+3,171,8,7,'#b5562e');R(c,qx,158,14,13,'#1f5a22');R(c,qx+2,156,10,10,'#2f7d32');R(c,qx+4,158,4,3,'#4caf50');}
 };
 return g;
});
})();
