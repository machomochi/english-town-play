/* EnglishTown mini-game: Hopscotch (the pocket park on School Road, with the children after school).
   Rebuilt 22 December 2026 as a rhythm game of call and answer. Everybody claps a steady beat. The girl calls numbers on it,
   one every second clap: "Two, five, three! Your turn!" Then she taps those squares in the same order, on the same beat, and hops there.
   The beat can be seen as well as heard: a ball bounces from pad to pad and lands exactly when a number is called or wanted, and
   the children bob on every clap.
   On the beat is "Good!" or "Perfect!"; too early or too late still hops, but costs that question's coin (a slip of the hand).
   A wrong square is the English mistake (a heart, once per question): the girl says what it was and what she wanted ("Oops,
   that's four. Try for five!"), then she tries again with no hurry. The ear says the numbers again; the hint sends the boy to hop
   them for her; he also shows the example and the first practice.
   Everything is timed by the game's own clock in beats (this.T), never by the sound: each clip starts a little before its beat,
   because the recordings have 0.29 s of quiet in front, so the word itself falls on it.
   Levels: 1 one to three numbers up to six, the words stay written on the pads; 2 up to four numbers up to eight, written only
   while they are called, in the first half of the round; 3 up to four numbers up to ten, voice only, and the squares have words
   chalked on them. Numbers come from the curriculum (takes: number). The tempo follows rt.speed().
   Needs minigames.js, parts.js and stage.js first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,rnd,Sound,pic}=L,{R,step,text,textW,panel,plate,sprite,shadow,INK,GOLD,CREAM}=P;
const NUMS=['one','two','three','four','five','six','seven','eight','nine','ten'];
const SAY={turn:'Your turn!',late:"Too slow! It's my turn now.",good:['Well done!','Nice one! Hop, hop!'],end:'Wow, that was great!'};
const oops=(a,b)=>"Oops, that's "+a+'. Try for '+b+'!';
const BG='assets/world/bg-hopscotch.png',CHEN='assets/characters/figure-chen.png',BALL=S.card('ball');
/* the court, left to right: 1 2 3, 4 over 5, 6, 7 over 8, 9, 10; ROW in halves of a square from the middle line */
const COL=[0,1,2,3,3,4,5,5,6,7],ROW=[-1,-1,-1,-2,0,-1,-2,0,-1,-1],SW=62,CX=86;
const CHALK=['#ff9db4','#ffe27a','#8fd2ff','#a5ea9c','#ffb978'];
const LEAD=0.3,PERFECT=0.17; /* seconds: the quiet in front of a clip; how close is "Perfect!" */

MiniGames.titles.hopscotch='Hopscotch';
MiniGames.register('hopscotch',function(){
 const g={view:{minH:288},rulebook:true,controls:'tap',clock:[0,15,15,15],cfg:{warm:2,rush:6},minWords:4,maxWords:10,title:'HOPSCOTCH',voice:'girl',capX:400,outro:true,
  card:{host:'Miss Chen',goal:'Hear the numbers, then hop them on the beat.'}};
 g.makeWords=function(list,ctx,opts){const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.cfg={warm:2,rush:6};const top=[0,6,8,10][lv];
  const ws=L.takeWords(list,ctx,{takes:['number'],n:top,only:w=>{const n=NUMS.indexOf(w.id);return n>=0&&n<top;}});ws.forEach(w=>{w.n=NUMS.indexOf(w.id);});return ws;};
 g.init=function(rt){this.rt=rt;S.preload([BG,CHEN,BALL].concat(['her','student','passer-bo','look-1'].map(k=>'assets/characters/char-'+k+'-walk.png')));
  this.T=0;this.bp=0.7;this.ph='rest';this.ev=[];this.pat=[];this.pos=0;this.said=-1;this.slot=0;this.free=false;this.show=0;this.talk=null;this.labels=[];this.lit={};this.jump=0;this.bx=null;this.sid=0;this.seen=0;this.rx=0;
  const m=(who,face)=>({who,x:0,y:0,hx:0,hy:0,face:face||0,h:null});this.her=m('her',2);this.kids=[m('student'),m('passer-bo'),m('look-1')];this.fin=new S.Finger(this);this.onView(rt.vw);};
 /* the pavement under the fence; the children stand at the back of it, the court lies in front of them */
 g.onView=function(v){const fl=Math.round(v.H-v.bot),pv=157-S.shift(this.rt,72),ky=this.ky=Math.round(pv+59+Math.max(0,v.H-360)*0.36);this.fl=fl;this.key=[v.H,v.W].join();
  this.cy=ky+8;this.sh=Math.min(66,Math.floor((fl-this.cy-10)/2));this.mid=this.cy+this.sh;this.py=ky-113;
  const home=(m,x,y)=>{m.hx=x;m.hy=y;m.h=null;m.x=x;m.y=y;};home(this.her,60,this.mid+24);home(this.kids[0],320,ky);home(this.kids[1],250,ky-3);home(this.kids[2],392,ky-3);
  if(this.on!=null&&this.on>=0){const q=this.foot(this.on);this.her.x=q[0];this.her.y=q[1];}};
 g.box=function(i){return {x:CX+COL[i]*SW,y:this.mid+ROW[i]*this.sh/2,w:SW,h:this.sh};};
 /* where someone stands on a square: to the right of the number, near its foot, so the number stays in sight */
 g.foot=function(i){const b=this.box(i);return [b.x+SW-19,b.y+this.sh-7];};
 g.hop=function(m,x,y,o){o=o||{};m.h={x0:m.x,y0:m.y,x,y,t:0,d:o.d||0.26,up:o.up||22};};
 g.go=function(m,i,o){const q=this.foot(i);this.hop(m,q[0],q[1],o);};
 g.home=function(m){if(Math.abs(m.x-m.hx)+Math.abs(m.y-m.hy)>2||m.h)this.hop(m,m.hx,m.hy,{d:0.4});};

 /* ---------- the beat: a soft drum with a low note, then a clap ---------- */
 g.at=function(b,f){this.ev.push({b,f});};
 g.tempo=function(){this.bp=Math.max(0.56,Math.min(0.76,0.67/Math.pow(Math.max(0.5,this.rt.speed()),0.45)));};
 const even=x=>Math.ceil(x/2)*2;
 g.tick=function(b){if(b%2===0){Sound.tone(125,0.13,'sine',0.11,58);Sound.tone([131,98,110,87][(b/2)%4]*2,0.3,'triangle',0.035);}else{Sound.tone(1500,0.03,'triangle',0.035,700);Sound.tone(950,0.05,'triangle',0.03,420,0.012);}};
 /* how many numbers: it grows through the round */
 g.len=function(t){const lv=this.level,p=this.rt.progress(),n=t.demo?2:t.phase==='warm'?(lv===1&&this.seen<1?1:2):lv===1?(p<0.6?2:3):lv===2?(p<0.35?2:p<0.75?3:4):(p<0.5?3:4);return Math.max(1,this.rt.dir.slow?n-1:n);};
 g.next=function(){const rt=this.rt,t=rt.nextTurn();if(!t){if(!rt.ending)this.party();return;}
  this.tempo();const n=this.len(t),rest=shuffle(rt.words.filter(w=>w.id!==t.word.id)).slice(0,n-1),k=Math.floor(Math.random()*n);rest.splice(k,0,t.word);this.pat=rest;
  this.pos=0;this.on=-1;this.show=0;this.free=false;this.good=0;this.talk=null;this.bad=rt.auto&&rt.err&&!t.demo&&Math.random()<rt.err?Math.floor(Math.random()*n):-1;S.moreTime(t,0.7+n*0.15);this.home(this.her);
  this.call(t.demo||t.phase==='warm'&&this.seen<1?'show':'call');if(!t.demo)this.seen++;};
 /* the call: a number on every second beat, then "Your turn!", then her answer. how: 'call'; 'show', the boy hops it too; 'late', the girl hops it herself and that is all */
 g.call=function(how){const rt=this.rt,slow=!!rt.dir.slow,ld=(slow?LEAD/0.7:LEAD)/this.bp,from=how==='late'?this.pos:0,n=this.pat.length,boy=how!=='call',who=this.kids[how==='late'?0:1],c0=even(this.T+ld+0.4+(how==='late'?2.6/this.bp:0)),turn=rt.turn;
  this.ev=[];this.ph=how==='late'?'late':'call';this.said=from-1;this.c0=c0-from*2;this.sid=rt.sayId;this.how=how;
  for(let k=from;k<n;k++){const b=this.c0+k*2,w=this.pat[k];this.at(b-ld,()=>{this.talk=null;S.speak(rt,[[this.voice,w.t]],slow);});
   if(boy)this.at(b-0.26/this.bp,()=>this.go(who,w.n));this.at(b,()=>{this.said=k;if(how!=='late')this.hop(this.kids[0],this.kids[0].hx,this.kids[0].hy,{up:7,d:0.24});if(boy)this.lit[w.n]=0.6;});}
  const e=this.c0+n*2;this.at(e-0.2,()=>{if(boy)this.home(who);});
  if(how==='late'){this.at(e+0.5,()=>this.next());return;}
  this.at(e-ld,()=>S.speak(rt,[[this.voice,SAY.turn]]));this.at(e,()=>{if(turn.done)return;this.said=n;this.yt=2;this.tapN=0;this.ph='ans';this.slot=e+2;this.free=false;});};
 g.live=function(){const rt=this.rt,t=rt.turn;return this.ph==='ans'&&!!t&&!t.done&&!rt.ending&&!(rt.lockT>0)&&this.pos<this.pat.length;};
 g.onHear=function(){const t=this.rt.turn;if(t&&!t.done&&this.ph==='ans')this.call('call');};
 g.onHint=function(){const rt=this.rt,t=rt.turn;if(!t||t.done||this.ph!=='ans')return;rt.say=()=>{};rt.hint();delete rt.say;/* the boy hops it instead of the one word */this.call('show');};

 /* ---------- her hop ---------- */
 g.label=function(s,m,fill){this.labels=this.labels.filter(l=>l.t<0.25);this.labels.push({s,x:m.h?m.h.x:m.x,y:(m.h?m.h.y:m.y)-86,t:0,fill});};
 g.tap=function(i,keys){const rt=this.rt,t=rt.turn;if(!this.live())return;this.yt=0;const w=this.pat[this.pos],b=this.box(i),her=this.her;
  if(i!==w.n){this.back=this.on;this.go(her,i,{up:14});this.backT=1;rt.fxWrong(b.x+b.w/2,b.y+b.h/2);if(!t.missed)this.blame(t);rt.markMiss();
   if(this.free)this.show=1;this.free=true;if(rt.failed)return;const s=oops(NUMS[i],w.t);this.talk={s,t:2.6};S.speak(rt,[[this.voice,s]]);return;}
  /* the right one: how close to the beat? With the arrow keys any beat will do, since the way there takes longer */
  const off=(this.T-this.slot)*this.bp,bt=(this.T-Math.round(this.T))*this.bp,d=keys?bt:off,ok=keys||this.free||Math.abs(off)<=this.bp*0.78,top=Math.abs(d)<=PERFECT&&!this.free;
  this.talk=null;this.backT=0;this.on=i;this.go(her,i,{up:top?34:20});this.lit[i]=0.7;Sound.tone([523,587,659,784,880,1047][this.pos],0.12,'triangle',0.09);if(top)Sound.tone([1047,1175,1319,1568,1760,2093][this.pos],0.16,'sine',0.05,null,0.06);
  if(!this.free){this.label(top?'Perfect!':ok?'Good!':off<0?'Too early!':'Too late!',her,top?GOLD:ok?'#c9f0c4':'#ece4d6');if(top){this.good++;for(let k=0;k<7;k++)rt.parts.push(new rt.FX.Px(b.x+SW-19,b.y+this.sh-34,rnd(-50,50),rnd(-70,-20),0.35,pick([GOLD,'#fff','#ffb3c7'])));}else if(!ok&&t.phase!=='warm')rt.slip();}
  this.slot=this.free||keys||!ok?even(this.T+1.1):this.slot+2;this.free=false;this.show=0;this.pos++;this.tapN++;rt.fxAt={x:b.x+SW/2,y:b.y};
  if(this.pos>=this.pat.length)this.done(b);};
 g.done=function(b){const rt=this.rt,t=rt.turn,n=this.pat.length;this.pat.forEach(w=>{if(w!==t.word&&!rt.dir.miss[w.id])rt.test(w.id,true);});rt.fxRight(b.x+SW/2,b.y+this.sh/2);if(t.special)rt.fxHearts(b.x+SW/2,b.y-10);rt.endTurn();
  this.ph='cheer';this.jump=2.2;const all=this.good===n&&n>1&&!t.demo;this.ev=[];const e=even(this.T+(all?3:1.6));
  if(all)this.at(this.T+0.4,()=>{this.talk={s:pick(SAY.good),t:1.5};S.speak(rt,[[this.voice,this.talk.s]]);});this.at(e-0.9,()=>this.next());};
 g.blame=function(t){const w=this.pat[this.pos],d=this.rt.dir;t.word=w;this.rt.test(w.id,false);if(d.met.indexOf(w)<0)d.met.push(w);};/* the number she missed is the one that comes back */
 g.onTimeUp=function(turn){this.blame(turn);this.rt.endTurn(turn);this.fin.stop();if(this.rt.ending)return;this.home(this.her);this.on=-1;this.talk={s:SAY.late,t:2.4};S.speak(this.rt,[[this.voice,SAY.late]]);this.call('late');};
 /* the end: everybody hops on the court together */
 g.party=function(){const p=even(this.T+0.5),all=[this.her].concat(this.kids);this.ph='party';this.ev=[];this.pat=[];this.bp=0.56;
  this.at(p-0.4,()=>{this.talk={s:SAY.end,t:9,chen:1};S.speak(this.rt,[['chen',SAY.end]]);});
  const W=[[1,3,6,8],[2,4,7,9],[0,3,5,8],[2,4,6,9],[1,4,5,7],[2,3,7,8]];
  W.forEach((q,i)=>this.at(p+i-0.45,()=>{all.forEach((m,j)=>{const k=q[j];this.go(m,k,{up:30});this.lit[k]=0.5;});const f=this.foot(q[0]);Sound.tone([523,659,784,880,784,1047][i],0.14,'triangle',0.08);if(i%2)this.rt.fxHearts(f[0],f[1]-60);}));
  this.at(p+6.5,()=>this.rt.endRound());};

 /* ---------- fingers and keys ---------- */
 g.hit=function(x,y){let best=-1,bd=1e9;for(let i=0;i<10;i++){const b=this.box(i);if(P.inBox(b,x,y,8)){const d=Math.hypot(x-b.x-b.w/2,y-b.y-b.h/2);if(d<bd){bd=d;best=i;}}}return best;};
 g.onDown=function(x,y){const i=this.hit(x,y);if(i<0)return false;if(!this.live()){if((this.ph==='call')&&!this.rt.isAuto())S.toast(this,'Wait for "Your turn!"',1.4);return true;}this.tap(i);return true;};
 g.onMove=function(){};g.onUp=function(){};
 g.targets=function(){if(!this.live())return [];const o=[];const cut=Math.max(0,this.sh-58);/* the runner's arrow keys go to the nearest middle: the squares in a pair must not look further away than the one behind them */
  for(let i=0;i<10;i++){const b=this.box(i);if(ROW[i]===-2)b.y+=cut;if(ROW[i]!==-1)b.h-=cut;o.push(Object.assign({id:'s'+i},b));}return o;};
 g.pick=function(id){this.tap(+String(id).slice(1),this.rt.selId!=null);};

 g.update=function(dt){const rt=this.rt,b0=Math.floor(this.T),t=rt.turn;S.toastStep(this,dt);
  this.T+=dt/this.bp;for(let b=b0+1;b<=Math.floor(this.T);b++)this.tick(b);
  /* a pause in the middle of the call: it starts again, so no number is lost */
  if(this.ph==='call'&&rt.sayId!==this.sid&&t&&!t.done)this.call(this.how);
  if(this.ph==='rest'){this.ph='wait';this.at(1,()=>this.next());}
  for(let k=0;k<this.ev.length;){const l=this.ev,e=l[k];if(this.T>=e.b){l.splice(k,1);e.f();if(this.ev!==l)k=0;}else k++;}
  for(const m of[this.her].concat(this.kids)){const h=m.h;if(!h)continue;h.t+=dt;const f=Math.min(1,h.t/h.d);m.x=h.x0+(h.x-h.x0)*f;m.y=h.y0+(h.y-h.y0)*f;m.z=Math.sin(f*Math.PI)*h.up;if(f>=1){m.h=null;m.z=0;}}
  for(const k in this.lit)if((this.lit[k]-=dt)<=0)delete this.lit[k];for(const l of this.labels)l.t+=dt;this.labels=this.labels.filter(l=>l.t<0.95);
  if(this.jump>0)this.jump-=dt/this.bp;if(this.yt>0)this.yt-=dt/this.bp;if(this.talk&&(this.talk.t-=dt)<=0)this.talk=null;
  if(this.backT>0&&(this.backT-=dt)<=0){if(this.back>=0)this.go(this.her,this.back);else this.home(this.her);}
  if(t&&t.clock&&!t.done&&this.ph!=='ans')t.clock.t=t.clock.max; /* her time starts with her turn */
  /* a beat went by without her: the ball comes round again, and it is late */
  if(this.ph==='ans'&&!this.free&&t&&!t.done&&this.T>this.slot+1.02){this.slot+=2;if(rt.selId==null&&t.phase!=='warm'&&!t.demo){if(!t.slip&&!t.missed)this.label('Too late!',this.her,'#ece4d6');rt.slip();}}
  this.auto(dt);this.fin.step(dt);};
 g.auto=function(){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(f.busy()||rt.lockT>0||!this.live()||(this.free&&rt.talkT>0))return;
  const left=this.free?0.4:(this.slot-this.T)*this.bp;if(left>0.8||left<0)return;let i=this.pat[this.pos].n;if(this.bad===this.pos){this.bad=-1;const o=this.rt.words.filter(w=>w.n!==i);i=pick(o).n;}
  const b=this.box(i),x=b.x+24,y=b.y+b.h*0.62;if(!f.on){f.on=1;f.x=x;}if(Math.hypot(x-f.x,y-f.y)<30)f.y=y+44;f.go([[x,y,0.1]],null,Math.max(1,Math.hypot(x-f.x,y-f.y)/Math.max(0.03,left)));};

 /* ---------- the picture ---------- */
 /* one chalk line: broken up a little, like chalk on stone; drawn once, with the painting */
 function chalk(q,x,y,w,h,col,sd){const n=Math.max(w,h);for(let k=0;k<n;k+=2){const r=Math.sin((k+sd)*12.9898)*43758.5453,f=r-Math.floor(r);q.globalAlpha=f<0.05?0.5:0.8+f*0.2;const j=Math.round(Math.sin((k+sd*3)*0.07)*0.7);if(w>h)R(q,x+k,y+j,2,h,col);else R(q,x+j,y+k,w,2,col);}q.globalAlpha=1;}
 g.court=function(q){for(let i=0;i<10;i++){const b=this.box(i),s=i*37+5,x=b.x,y=Math.round(b.y),h=b.h;q.save();q.beginPath();q.rect(x+4,y+4,SW-7,h-7);q.clip();q.globalAlpha=0.3;R(q,x,y,SW,h,CHALK[i%5]);q.strokeStyle=CHALK[i%5];q.lineWidth=2.5;q.globalAlpha=0.38;
   for(let k=-h;k<SW;k+=7){q.beginPath();q.moveTo(x+k,y+h);q.lineTo(x+k+h*0.9,y);q.stroke();}q.restore();q.lineWidth=1;
   chalk(q,x,y,SW,3,'#fffdf4',s);chalk(q,x,y+h-1,SW,3,'#fffdf4',s+9);chalk(q,x,y,3,h,'#fffdf4',s+17);chalk(q,x+SW-1,y,3,h,'#fffdf4',s+23);}
  /* what else they drew: a flower, a star, a heart and a sun */
  const st=(x,y,col,f)=>{q.save();q.translate(x,y);q.strokeStyle=col;q.lineWidth=2;q.globalAlpha=0.8;q.beginPath();f();q.stroke();q.restore();},yb=this.mid+this.sh*0.5+Math.min(20,this.sh*0.27);
  st(CX+SW*1.5,yb,'#ffd1dc',()=>{for(let a=0;a<5;a++){const p=a*1.2566;q.moveTo(Math.cos(p)*6+4,Math.sin(p)*6);q.arc(Math.cos(p)*6,Math.sin(p)*6,4,0,7);}});
  st(CX+SW*6.5,yb,'#fff0a8',()=>{for(let a=0;a<=5;a++){const p=a*2.5133-1.5708;q[a?'lineTo':'moveTo'](Math.cos(p)*10,Math.sin(p)*10);}});
  st(CX+SW*4.5,yb-1,'#ffd1dc',()=>{q.moveTo(0,8);q.bezierCurveTo(-14,-3,-7,-11,0,-4);q.bezierCurveTo(7,-11,14,-3,0,8);});
  if(this.fl>420)st(300,this.fl-26,'#fff0a8',()=>{q.arc(0,0,9,0,7);for(let a=0;a<8;a++){const p=a*0.7854;q.moveTo(Math.cos(p)*13,Math.sin(p)*13);q.lineTo(Math.cos(p)*18,Math.sin(p)*18);}});};
 g.someone=function(c,m,z){const h=m.h,mv=h&&Math.abs(h.x-h.x0)+Math.abs(h.y-h.y0)>4,row=mv?(Math.abs(h.x-h.x0)>=Math.abs(h.y-h.y0)*0.6?(h.x<h.x0?1:2):h.y<h.y0?3:0):m.x===m.hx&&m.y===m.hy?m.face:0;
  shadow(c,m.x,m.y-2,Math.max(6,11-z*0.12));sprite(c,m.who,m.x,m.y-z,row,mv?1:0,true);};
 g.draw=function(c,t){const rt=this.rt,turn=rt.turn,fl=this.fl,sh=this.sh,ans=this.ph==='ans',T=this.T,beat=Math.abs(Math.sin(T*Math.PI)),bob=Math.round((1-beat)*3);
  S.back(this,c,BG,{y:72,low:56,key:this.key,over:q=>this.court(q)});
  /* the numbers in chalk: soft while the girl calls, bright when it is her turn */
  const bright=this.ph!=='call'&&this.ph!=='late';
  for(let i=0;i<10;i++){const b=this.box(i),lt=this.lit[i],hint=this.show&&ans&&this.pos<this.pat.length&&this.pat[this.pos].n===i;
   if(lt||hint){c.globalAlpha=hint?0.45+0.35*Math.sin(t*8):Math.min(0.85,lt*1.6);R(c,b.x+3,b.y+3,SW-4,sh-4,GOLD);c.globalAlpha=1;}
   c.globalAlpha=bright?1:0.75;const w=this.level>2,s=w?NUMS[i]:String(i+1),x=w?b.x+SW/2+1:b.x+(i===9?19:16),y=b.y+(w?17:22);
   if(w){for(const[a,e]of[[-1,0],[1,0],[0,-1],[0,1.5]])text(c,s,x+a,y+e,17,'#6a4526','center');text(c,s,x,y,17,'#fff','center');}
   else{for(const[a,e]of[[-1.5,0],[1.5,0],[0,-1.5],[0,2]])text(c,s,x+a,y+e,34,'#6a4526','center','J');text(c,s,x,y,34,'#fff','center','J');}c.globalAlpha=1;}
  /* a chalk ring under her that beats with the claps while it is her turn */
  if(ans&&!this.her.h){c.globalAlpha=0.4+0.6*(1-beat);c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.ellipse(this.her.x,this.her.y-2,15+(1-beat)*5,(15+(1-beat)*5)*0.36,0,0,7);c.stroke();c.lineWidth=1;c.globalAlpha=1;}
  /* Miss Chen by the bench, the children, and her */
  const ci=pic(CHEN),ch=84,cw=ci?ch*ci.naturalWidth/ci.naturalHeight:0,cj=this.jump>0||this.ph==='party'?Math.round(beat*4):0;if(ci){S.blob(c,540,this.ky-6,15);S.cover(c,ci,540-cw/2,this.ky-5-ch-cj+(cj?0:Math.round(bob/2)),cw,ch);}
  [this.her].concat(this.kids).sort((a,b)=>(a.h?a.h.y:a.y)-(b.h?b.h.y:b.y)).forEach(m=>{let z=m.z||0;if(!m.h){if(m!==this.her)z=this.jump>0?beat*7:beat*3;else z=ans?0:beat*2;}this.someone(c,m,Math.round(z));});
  this.pads(c,t);
  if(this.talk&&this.talk.chen)S.beside(c,rt,{x:540-cw/2-9,side:'right',y:this.ky-ch-2,ty:20,lines:[{s:this.talk.s}],shown:true});
  if(this.yt>0&&turn&&!turn.done)plate(c,'Your turn!',Math.max(46,this.her.x),this.her.y-92,{fill:GOLD,foot:'#d99a1c',z:16,h:24});
  for(const l of this.labels){c.globalAlpha=Math.min(1,(0.95-l.t)*4);plate(c,l.s,Math.max(44,Math.min(596,l.x)),l.y-Math.min(1,l.t*7)*8,{fill:l.fill,foot:'rgba(60,30,10,0.18)',z:16,h:23,flat:1});c.globalAlpha=1;}
  S.toastDraw(c,this,320,fl-30);this.fin.draw(c);};
 /* what the girl calls: a bubble with a pad for each number, and the ball that lands on each one on its beat */
 g.pads=function(c,t){const rt=this.rt,turn=rt.turn,n=this.pat.length,x0=320,y=this.py,h=47,T=this.T;
  const g0=this.kids[0],tail=w=>{panel(c,Math.round(x0-w/2),y,w,h,'#ffffff');if(Math.abs(g0.x-g0.hx)<3)for(let i=0;i<5;i++){R(c,x0-6+i,y+h-1.5+i,12-2*i,1.2,INK);if(i<4)R(c,x0-4.6+i,y+h-2+i,9.2-2*i,1.2,'#fff');}};
  if(this.talk&&!this.talk.chen){const w=textW(c,this.talk.s,16)+44;tail(w);text(c,this.talk.s,x0-w/2+13,y+h/2-1,16);P.speaker(c,x0+w/2-20,y+17,rt.speaking>0,t);return;}
  if(!n||!turn||this.ph==='party')return;const PW=62,GP=5,w=n*(PW+GP)-GP+54,xl=Math.round(x0-w/2),px=k=>xl+14+k*(PW+GP);tail(w);P.speaker(c,xl+w-24,y+26,rt.speaking>0,t);
  const wr=rt.written(turn),call=this.ph==='call'||this.ph==='late',keep=this.level===1||turn.hint||turn.demo||rt.dir.slow;rt.bubbles[wr?'text':'listen']=(rt.bubbles[wr?'text':'listen']|0)+1;
  for(let k=0;k<n;k++){const ok=k<this.pos,now=call?k===this.said:this.ph==='ans'&&k===this.pos,show=ok||this.ph==='late'&&k<=this.said||wr&&(call?k<=this.said:keep),up=now?Math.round((1-Math.abs(Math.sin(T*Math.PI)))*2):0,q={x:px(k),y:y+17+up};
   panel(c,q.x,q.y,PW,24,ok?'#c9f0c4':now?'#fff0a0':'#f3ead8',{flat:1,line:now?'#c9740c':INK,foot:ok?'#8fce94':now?'#e5b43a':'#dccfb4'});
   if(show){text(c,this.pat[k].t,q.x+PW/2,q.y+11,16,INK,'center');}else if(call&&k===this.said)P.speaker(c,q.x+PW/2-5,q.y+6,true,t);else for(let d=-1;d<2;d++)R(c,q.x+PW/2-1.5+d*7,q.y+10,3,3,'#a8957a');}
  /* the ball: one small bounce between two pads, then down on the next one exactly on its beat */
  let to,f;if(this.ph==='call'||this.ph==='late'){const e=T-this.c0;to=e<=0?0:Math.min(n-1,Math.ceil(e/2));f=e<=0?1:e>=(n-1)*2?1:(e/2)%1||1;}
  else{to=Math.min(n-1,this.pos);f=Math.max(0,Math.min(1,(T-this.slot+2)/2));}
  const a=px(this.ph==='ans'&&this.yt>0&&this.slot-T>0&&this.tapN===0?n-1:Math.max(0,to-1))+PW/2,b=px(to)+PW/2;this.ball(c,a+(b-a)*f,y+5);};
 g.ball=function(c,x,y){const up=Math.abs(Math.sin(this.T*Math.PI))*15;S.cover(c,BALL,x-10,y-10-up+4,20,20);};
 g.countPic=(c,x,y)=>{for(const[a,b,f]of[[0,2,'#ffd1dc'],[9,2,'#fff0a8'],[4.5,11,'#bfe3ff']]){step(c,x+a,y+b,10,10,INK);R(c,x+a+1.5,y+b+1.5,7,7,f);}};
 /* every line this game can say, for the voice builder (tools/minigame-lines.js) */
 g.allLines=function(D){const v=g.voice,ns=Object.values(D||{}).filter(w=>w.group==='number'&&NUMS.includes(w.id)).map(w=>w.t),o=[[v,SAY.turn],[v,SAY.late],['chen',SAY.end]].concat(SAY.good.map(s=>[v,s]));
  ns.forEach(a=>{o.push([v,a]);ns.forEach(b=>{if(a!==b)o.push([v,oops(a,b)]);});});return o;};
 return g;
});
})();
