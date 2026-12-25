/* EnglishTown mini-game: Pin the Clue (June, Shanghai: the case board in their room at night, with Daniel).
   He reads a short answer from her notebook ("At twelve o'clock.") and the paper slip slides out over the table. Which question does
   it answer? She flicks or drags the slip up to that sheet: WHAT, WHERE, WHO, WHEN, WHICH, HOW, WHY. The night breeze from the
   window pushes the slip along the table: a slip left too long goes over the edge into the basket. A red string runs from pin to
   pin, and when the last clue is up it goes back to the bag they are looking for and the whole case lights up.
     - The wrong sheet is the English mistake (a heart, once a slip): the pin doesn't hold, Daniel says what was wrong ("That's not a
       time.") and reads it again, and the words show; after a second one the right sheet glows.
     - Letting go over nothing costs only time. The right sheet always answers with its whole question ("When does he come?").
     - Every slip fits exactly one sheet: which = "the ... one", who = a person, how = the way, why = because or to.
   Levels: 1 three sheets, his words written on the slip; 2 five sheets, written in the first half; 3 all seven, only his voice.
   Keys: the arrows go from sheet to sheet, E pins the slip there. Words come by id (S.take); the tables only hold their answers.
   Pictures: assets/world/june-pinclue.png (the wall) and june-pinclue-bits.png, made by tools/draft/june/pinclue.py.
   Needs minigames.js, parts.js and stage.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,INK,GOLD}=P;
const A='assets/world/',WALL=A+'june-pinclue.png',BITS=A+'june-pinclue-bits.png',HIM='assets/characters/soft-shhim.png',DAN='bf',HER='nar';
/* where each thing is on the bits picture (printed by the script that makes it) */
const B={bagsk:[416,472,56,48],bask:[473,472,56,46],board:[0,0,468,330],book:[0,583,92,46],but:[421,655,16,16],capsk:[152,583,46,40],corner:[308,472,62,60],cup:[339,583,30,28],curt:[125,472,26,100],keyb:[322,583,16,30],lamp:[265,583,56,30],map:[93,583,58,44],news:[371,472,44,56],note1:[199,583,32,32],note2:[232,583,32,32],ping:[448,655,9,13],pinr:[438,655,9,13],s_ask:[0,630,24,24],s_bag:[450,630,24,24],s_bench:[325,655,24,24],s_bowl:[225,630,24,24],s_box:[225,655,24,24],s_boy:[300,630,24,24],s_bun:[150,655,24,24],s_button:[510,583,24,24],s_cap:[500,630,24,24],s_clock:[100,630,24,24],s_door:[175,630,24,24],s_evening:[250,630,24,24],s_floor:[75,630,24,24],s_flower:[425,630,24,24],s_girl:[400,630,24,24],s_home:[125,630,24,24],s_key:[75,655,24,24],s_left:[525,630,24,24],s_long:[575,630,24,24],s_man:[325,630,24,24],s_monday:[435,583,24,24],s_money:[125,655,24,24],s_moon:[275,630,24,24],s_morning:[200,630,24,24],s_pen:[460,583,24,24],s_people:[375,630,24,24],s_photo:[475,630,24,24],s_pin:[175,655,24,24],s_rain:[100,655,24,24],s_rickshaw:[300,655,24,24],s_run:[25,655,24,24],s_shoes:[0,655,24,24],s_shop:[50,630,24,24],s_slippers:[50,655,24,24],s_small:[250,655,24,24],s_soap:[535,583,24,24],s_station:[25,630,24,24],s_this:[550,630,24,24],s_ticket:[485,583,24,24],s_tram:[275,655,24,24],s_up:[150,630,24,24],s_walk:[200,655,24,24],s_which:[560,583,24,24],s_woman:[350,630,24,24],sash:[0,472,124,110],table:[0,331,590,140],ticket:[350,655,38,20],uni:[265,472,42,86],view:[152,472,112,96],w1:[391,583,24,24],w2:[370,583,20,28],w3:[416,583,18,24],w4:[389,655,18,18],w5:[408,655,12,18]};

/* ---------- the clues: [his line, from level, its little drawing, which of the questions below it answers] ---------- */
const ASK={what:['What is in the bag?','What does he have?'],where:['Where is the boy?','Where is the bag?'],who:['Who is it?','Who knows the boy?'],when:['When does he come?'],
 which:['Which boy is it?','Which bag is it?'],how:['How does he go home?','How does he open the door?'],why:['Why does he run?','Why does he take it?']};
const CLUES={
 where:[['At the station.',1,'station',0],['Behind the store.',1,'shop',0],['Under the bench.',1,'bench',1],['On the fifth floor.',1,'floor',0],['In front of the clock.',2,'clock',0],['Between the lift and the stairs.',2,'up',1],['Next to the exit.',1,'door',1],['In the lane.',1,'home',0]],
 when:[["At twelve o'clock.",1,'clock',0],['In the morning.',1,'morning',0],['On Monday.',1,'monday',0],['After lunch.',1,'bowl',0],['Every evening.',2,'evening',0],['Between two and three.',2,'clock',0],['At night.',1,'moon',0],['Before the train comes.',2,'tram',0]],
 who:[['A boy with a cap.',1,'boy',0],['The rickshaw driver.',1,'rickshaw',1],['A man with a newspaper.',1,'man',0],['A small boy.',1,'boy',0],['The flower seller.',1,'flower',1],['Somebody at the station.',2,'people',1],['Mrs Zhou.',1,'woman',1],['Two shop girls.',2,'girl',1]],
 what:[['A brown bag.',1,'bag',1],['An old photo.',1,'photo',0],['A pen and a towel.',1,'pen',0],['A tram ticket.',1,'ticket',1],['A blue button.',1,'button',1],['Some soap.',1,'soap',0]],
 how:[['By tram.',1,'tram',0],['On foot.',1,'shoes',0],['By rickshaw.',1,'rickshaw',0],['Very fast.',1,'run',0],['Very quietly.',2,'slippers',1],['With a key.',1,'key',1]],
 which:[['The small one.',1,'small',0],['The one with the cap.',1,'cap',0],['The one on the left.',1,'left',0],['The brown one.',1,'bag',1],['The tall one.',1,'long',0],['This one, not that one.',1,'this',1]],
 why:[["Because he's hungry.",1,'bowl',1],["Because it's raining.",1,'rain',0],['Because he has no money.',1,'money',1],['To buy some food.',1,'bun',1],["Because he's late.",1,'clock',0],['To catch his tram.',1,'tram',0]]};
/* what Daniel says when the pin doesn't hold: what that sheet wanted */
const NOT={what:"No, that's not a thing.",where:"No, that's not a place.",who:"No, that's not a person.",when:"No, that's not a time.",which:"That doesn't tell us which one.",how:"That doesn't tell us how.",why:"That doesn't tell us why."};
/* true even when the slip talks about a person or a thing: "The small one." on WHO, "With a key." on WHAT */
const MIX={which:'There are a lot of them. Which one is it?',how:"No, that's how he does it."};
const not=(on,is)=>is==='which'&&(on==='who'||on==='what')||is==='how'&&on==='what'?MIX[is]:NOT[on];
const SAY={start:"Okay, detective. Here's the first one.",late:'Never mind. It goes here.',end:'Look at that! The whole case is up!'};
const ORDER=['what','where','who','when','which','how','why'],USE=[0,['where','who','when'],['what','where','who','when','how'],ORDER];
const DOOD={what:'box',where:'pin',who:'man',when:'clock',which:'which',how:'walk',why:'ask'};
/* the light: darker in steps away from the lamp, on a 1-pixel dither (made once) */
let DARK=null;
function dark(){if(DARK)return DARK;const w=820,h=640,cv=document.createElement('canvas');cv.width=w;cv.height=h;const q=cv.getContext('2d'),im=q.createImageData(w,h),B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){const d=Math.hypot((x-410)/330,(y-210)/250),v=Math.max(0,Math.min(1,(d-0.62)/0.8))*6,s=Math.floor(v+B4[(y&3)*4+(x&3)]/16);im.data[i]=18;im.data[i+1]=8;im.data[i+2]=30;im.data[i+3]=s*22;}
 q.putImageData(im,0,0);return DARK=cv;}
const bit=(c,k,x,y,w,h)=>{const im=pic(BITS),b=B[k];if(!im||!b)return;c.imageSmoothingEnabled=false;c.drawImage(im,b[0],b[1],w||b[2],h||b[3],Math.round(x),Math.round(y),w||b[2],h||b[3]);};
/* a cloth hanging in the breeze: its rows lean more the lower they are */
const sway=(c,k,x,y,a,t)=>{const im=pic(BITS),b=B[k];if(!im)return;for(let j=0;j<b[3];j+=2){const e=j/b[3];c.drawImage(im,b[0],b[1]+j,b[2],2,Math.round(x+a*e*e+Math.sin(t*3+j*0.16)*Math.abs(a)*0.18*e),Math.round(y+j),b[2],2);}};
const ease=k=>k<0?0:k>1?1:k*k*(3-2*k),mix=(a,b,k)=>a+(b-a)*k,hash=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5;return s-Math.floor(s);};
/* a sheet of paper from her pad: ruled lines, a curled corner, one tone darker at the foot */
function sheet(c,x,y,w,h,seed,o){o=o||{};x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h);
 c.globalAlpha=o.up?0.4:0.32;R(c,x+(o.up?5:2),y+(o.up?8:3),w,h,'#1d0d05');c.globalAlpha=1;R(c,x,y,w,h,'#4a3120');R(c,x+1,y+1,w-2,h-2,'#f3e6c8');R(c,x+1,y+1,w-2,2,'#fffaea');R(c,x+1,y+1,1,h-2,'#fffaea');R(c,x+w-2,y+3,1,h-4,'#d9c49c');R(c,x+1,y+h-3,w-2,2,'#dcc8a0');
 for(let j=30;j<h-6;j+=11)R(c,x+4,y+j,w-8,1,'#d8cdb4');for(let i=0;i<w*h/160;i++)R(c,x+3+Math.floor(hash(seed,i)*(w-6)),y+3+Math.floor(hash(i,seed)*(h-7)),1,1,i%3?'#e2d1ab':'#fff8e6');
 for(let i=0;i<8;i++){R(c,x+w-1-i,y+h-9+i,i+1,1,'#b88752');}R(c,x+w-9,y+h-9,8,1,'#8f7759');for(let i=1;i<8;i++)R(c,x+w-9,y+h-9+i,8-i,1,i<3?'#fff4d8':'#e6d3a8');R(c,x+w-9,y+h-9,1,9,'#8f7759');}
MiniGames.titles.pinclue='Pin the Clue';
MiniGames.register('pinclue',function(){
 const g={view:{minH:288},cfg:{warm:2,rush:7},rulebook:true,controls:'tap',outro:true,voice:DAN,clock:[0,13,12,11],minWords:3,maxWords:7,title:'PIN THE CLUE',capX:352,
  card:{host:'Daniel',face:'assets/characters/face-shhim.png',goal:'Listen, then pin the clue to the question it answers.'}};
 g.makeWords=function(list,ctx,opts){const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1)),use=this.use=USE[lv];this.cfg={warm:2,rush:7};
  const got=S.take(list,ctx,{only:w=>use.indexOf(w.id)>=0,n:7,month:6});use.forEach(id=>{if(!got.some(w=>w.id===id)){const w=Object.assign({},S.word(id)||{id,t:id});w.isNew=false;w.draw=S.hearIcon;got.push(w);}});return got;};
 g.init=function(rt){this.rt=rt;
  /* every sheet on the wall gets a clue: the fast part of the round goes round all the questions, the ones not asked yet first */
  const q=rt.dir.q,rush=q.filter(x=>x.phase==='rush'),had=q.filter(x=>x.phase!=='rush'&&!x.demo).map(x=>x.word.id);let list=shuffle(rt.words.filter(w=>had.indexOf(w.id)<0)),last=had[had.length-1];
  rush.forEach(x=>{let i=list.findIndex(w=>w.id!==last);if(i<0){list=list.concat(shuffle(rt.words));i=list.findIndex(w=>w.id!==last);}x.word=list.splice(Math.max(0,i),1)[0];last=x.word.id;});
  S.preload([WALL,BITS,HIM]);this.fin=new S.Finger(this);this.bag={};this.pins=[];this.sl=null;this.held=null;this.ph='start';this.w=0.3;this.talk=null;this.strip=null;this.shake={};this.act=0;this.glow=0;this.mood=0;this.swing=0.05;this.sv=0;this.sa=1;this.end=0;this.show=0;this.onView(rt.vw);};

 /* ---------- where things are ---------- */
 g.onView=function(v){const H=this.H=Math.round(v.H-v.bot),ex=this.ex=Math.max(0,H-288),T=this.T=Math.round(H-84-ex*0.2),r=this.region={x:20,y:51,w:444,h:T-19-51};this.sy=T+53+Math.round(ex*0.07);this.x0=352;this.x1=70;
  const S7=this.sheets={},put=(id,x,y,w,h)=>{S7[id]={id,x:Math.round(x),y:Math.round(y),w,h:Math.round(h)};},rh=Math.floor((r.h-7)/2);
  if(this.level===1){const h=Math.min(178,r.h-22),e=this.low=r.h-22-h,o=Math.round(e*0.25);put('where',26,r.y+3+o,122,h);put('who',181,r.y+20+o,122,h);put('when',336,r.y+1+o,122,h);}
  else if(this.level===2){put('what',24,r.y+1,112,rh);put('where',150,r.y,112,rh);put('who',276,r.y+2,112,rh);put('when',96,r.y+rh+8,112,rh-1);put('how',222,r.y+rh+7,112,rh-1);}
  else{[['what',22,1],['where',133,0],['who',244,2],['when',355,0]].forEach(q=>put(q[0],q[1],r.y+q[2],104,rh));[['which',76,1],['how',187,0],['why',298,1]].forEach(q=>put(q[0],q[1],r.y+rh+7+q[2],104,rh-1));}
  this.start={1:[r.x+298,r.y+10],2:[430,r.y+rh+20],3:[434,r.y+rh+20]}[this.level];this.bagAt=this.level===1?[137,r.y+r.h-50]:[402,r.y+rh+16];this.start=[this.bagAt[0]+28,this.bagAt[1]+5];
  this.dh=Math.round(132+ex*0.32);this._key='pc'+this.level;const s=this.sl;if(s&&!this.held&&s.st==='table')s.y=this.sy;};
 g.spot=function(id,i){const b=this.sheets[id],cw=33,rw=32,cols=Math.max(1,Math.floor((b.w-10)/cw)),rows=Math.max(1,Math.floor((b.h-25)/rw)),n=cols*rows,k=i%n,lap=Math.floor(i/n);return {x:b.x+6+(k%cols)*cw+lap*7,y:b.y+26+Math.floor(k/cols)*rw-lap*4+(k%2)*2};};
 g.over=function(c){const r=this.region,T=this.T,bh=T-6-41,b=B.board;c.globalAlpha=0.4;R(c,12,46,468,bh,'#1a0c05');c.globalAlpha=1;bit(c,'board',8,41,468,bh-12);const im=pic(BITS);if(im)c.drawImage(im,b[0],b[1]+b[3]-12,468,12,8,41+bh-12,468,12);
  bit(c,'view',488,48);const lv=this.level,sh=this.sheets,bx=(k,x,y)=>{c.globalAlpha=0.3;R(c,x+2,y+3,B[k][2],B[k][3]-2,'#1d0d05');c.globalAlpha=1;bit(c,k,x,y);};
  if(lv===1){bx('ticket',198,r.y-1);bx('capsk',302,r.y+r.h-38);bit(c,'keyb',156,r.y+6);bit(c,'but',311,r.y+40);if(this.low>60){bx('map',58,r.y+r.h-54);bx('news',386,r.y+r.h-62);}}
  else if(lv===2){bx('news',408,r.y+1);bx('map',26,r.y+rhOf(r)+14);bx('capsk',346,r.y+rhOf(r)+12);bit(c,'but',214,r.y+rhOf(r)*2-14);bit(c,'keyb',447,r.y+r.h-34);if(r.h>200)bx('ticket',30,r.y+rhOf(r)+66);}
  else{bx('capsk',23,r.y+rhOf(r)+16);bit(c,'but',62,r.y+rhOf(r)+(r.h>200?66:50));if(r.h>200){bx('ticket',28,r.y+rhOf(r)+68);bx('news',414,r.y+rhOf(r)+72);}}
  bx('bagsk',this.bagAt[0],this.bagAt[1]);
  /* the floor by the table, her uniform on its hook */
  const l=Math.ceil(this.rt.vw.l);for(let x=-60;x>-l-62;x-=61)bit(c,'corner',x,this.H-46);bit(c,'corner',0,this.H-46);
  c.globalAlpha=0.3;R(c,606,62,30,72,'#1d0d05');c.globalAlpha=1;};
 const rhOf=r=>Math.floor((r.h-7)/2);
 /* ---------- a round ---------- */
 g.begin=function(){this.ph='say';this.w=0.2;this.talk={s:SAY.start};S.speak(this.rt,[[DAN,SAY.start]]);this.then=()=>this.next();};
 g.clue=function(id){const lv=this.level;let b=this.bag[id];if(!b||!b.length)b=this.bag[id]=shuffle(CLUES[id].filter(q=>q[1]<=Math.max(lv,1)&&q!==this.lastQ));
  /* near pairs on purpose: "At the station." after "At twelve o'clock." */
  let i=0;if(lv>1&&this.lastQ&&Math.random()<0.6){const f=this.lastQ[0].split(' ')[0],j=b.findIndex(q=>q[0].split(' ')[0]===f);if(j>=0)i=j;}
  const q=b.splice(i,1)[0];this.lastQ=q;return q;};
 g.next=function(){const rt=this.rt,t=rt.nextTurn();if(!t){this.finish();return;}
  this.word=t.word;this.q=this.clue(t.word.id);this.tries=0;this.show=0;this.glow=0;this.talk=null;if(this.strip)this.strip.t=Math.min(this.strip.t,0.6);this.ph='ask';this.act=0;
  this.sl={x:500,y:this.sy-6,st:'in',t:0,rot:0.12};t.said=this.q[0];Sound.tone(900,0.05,'triangle',0.03,1500);S.speak(rt,[[DAN,this.q[0]]],t.slow||rt.dir.slow);};
 g.live=function(){const t=this.rt.turn,s=this.sl;return this.ph==='ask'&&!!t&&!t.done&&!t.timeUp&&!(this.rt.lockT>0)&&!!s&&(s.st==='table'||s.st==='in'&&s.t>0.25||s.st==='held');};
 g.onHear=function(){const rt=this.rt;if(this.ph==='ask')S.speak(rt,[[DAN,this.q[0]]],rt.dir.slow);};
 /* a hint: the words on the slip, a drawing on every sheet, and only two sheets left to choose from */
 g.onHint=function(){const t=this.rt.turn;if(this.ph!=='ask'||!t||t.done||t.hint)return;this.rt.hint();this.left=[this.word.id,pick(this.use.filter(i=>i!==this.word.id))];S.speak(this.rt,[[DAN,this.q[0]]],true);};
 g.shown=function(){return this.show>0||this.rt.written();};
 g.pinTo=function(id){const s=this.sl,b=this.sheets[id];if(!this.live()||!b)return;const p=this.spot(id,this.pins.filter(q=>q.id===id).length);this.held=null;s.st='fly';s.t=0;s.fx=s.x;s.fy=s.y;s.tx=p.x+15;s.ty=p.y+14;s.to=id;s.d=0.12+Math.min(0.16,Math.hypot(s.tx-s.x,s.ty-s.y)/1600);
  const cl=this.rt.turn.clock;if(cl)cl.t=Math.max(cl.t,0.7);Sound.tone(700,0.12,'sine',0.04,1300);};
 g.land=function(){const rt=this.rt,s=this.sl,id=s.to,t=rt.turn;
  if(id===this.word.id){const early=rt.progress()<0.5||rt.dir.slow||t.demo||t.missed;this.pins.push({id,k:this.q[2],x:s.tx,y:s.ty-11,n:this.pins.filter(q=>q.id===id).length});this.sa=0;this.sl=null;this.talk=null;this.mood=1;this.sv+=0.35;
   Sound.tone(190,0.07,'square',0.07,90);rt.fxRight(s.tx,s.ty);if(t.special)rt.fxHearts(s.tx,s.ty-8);rt.endTurn();this.answer(early?1.9:1.5);this.ph='say';this.then=()=>this.next();
   if(early){this.w=0.35;S.speak(rt,[[HER,ASK[id][this.q[3]]]]);}else this.w=0.75/Math.max(0.8,rt.speed());return;}
  rt.fxWrong(s.tx,s.ty);if(!t.missed)rt.markMiss();this.tries++;this.show=1;this.shake[id]=0.5;this.mood=-1.4;s.st='back';s.t=0;s.fx=s.x;s.fy=s.y;this.talk={s:not(id,this.word.id),t:2.8};
  const cl=t.clock;if(cl)cl.t=Math.max(cl.t,cl.max*[0,0.55,0.35][this.tries]||0);if(this.tries>1)this.glow=9;if(!rt.failed)S.speak(rt,[[DAN,not(id,this.word.id)],[DAN,this.q[0]]],rt.dir.slow);};
 /* the whole question and its answer on a strip of paper */
 g.answer=function(sec){this.strip={q:ASK[this.word.id][this.q[3]],a:this.q[0],t:sec,at:0};};
 g.onTimeUp=function(turn){const s=this.sl;this.held=null;if(s){s.st='fall';s.t=0;s.fx=s.x;s.fy=s.y;}this.mood=-1.2;this.glow=2.6;this.talk={s:SAY.late,t:2.4};this.answer(2.8);this.rt.endTurn(turn);this.ph='say';this.w=1.2;this.then=()=>this.next();if(!this.rt.failed)S.speak(this.rt,[[DAN,SAY.late],[HER,ASK[this.word.id][this.q[3]]]]);};
 g.finish=function(){if(this.end)return;this.end=0.01;this.ph='end';this.w=3;this.sa=0;this.sl=null;this.sv+=1.1;this.mood=6;this.talk={s:SAY.end};this.strip=null;S.speak(this.rt,[[DAN,SAY.end]]);};

 /* ---------- her finger ---------- */
 g.width=function(){const c=this.rt.c;return this.shown()?Math.max(124,textW(c,this.q[0],16)+34):136;};
 g.onDown=function(x,y){const s=this.sl;if(!this.live()||s.st==='held')return false;const w=this.width()/2+10;if(Math.abs(x-s.x)>w||Math.abs(y-s.y)>28)return false;
  this.held={dx:s.x-x,dy:s.y-y,h:[]};s.st='held';this.onMove(x,y);Sound.pick();return true;};
 g.onMove=function(x,y){const h=this.held,s=this.sl;if(!h||!s||s.st!=='held')return;const nx=x+h.dx*0.4,ny=y+h.dy*0.4-S.holdY();s.rot=mix(s.rot,Math.max(-0.16,Math.min(0.16,(nx-s.x)*0.02)),0.3);s.x=nx;s.y=ny;h.h.push([performance.now(),nx,ny]);if(h.h.length>8)h.h.shift();};
 /* how fast the finger is going, from its last moments */
 g.vel=function(){const h=this.held&&this.held.h,b=h&&h[h.length-1];if(!b||this.rt.isAuto()||performance.now()-b[0]>140)return null;let a=b;for(const k of h)if(b[0]-k[0]<=90){a=k;break;}const dt=(b[0]-a[0])/1000;if(dt<0.012)return null;const vx=(b[1]-a[1])/dt,vy=(b[2]-a[2])/dt;return {vx,vy,sp:Math.hypot(vx,vy)};};
 /* a flick goes on the way it was thrown: the sheet nearest to that line */
 g.thrown=function(v){const s=this.sl;let best=null,bd=0.5;for(const id of this.use){const q=this.sheets[id],an=Math.abs(Math.atan2(q.y+q.h/2-s.y,q.x+q.w/2-s.x)-Math.atan2(v.vy,v.vx));if(an<bd){bd=an;best=id;}}return best;};
 /* the sheet the slip would land on now: under it, or further on when it is thrown fast over a nearer one; that sheet is lit */
 g.aim=function(){const s=this.sl;if(!s||s.st!=='held')return null;const v=this.vel();if(v&&v.sp>480&&v.vy<-200){const id=this.thrown(v);if(id)return id;}if(s.y>this.T-2)return null;
  let best=null,bd=34;for(const id of this.use){const b=this.sheets[id],d=Math.hypot(Math.max(b.x-s.x,0,s.x-b.x-b.w),Math.max(b.y-s.y,0,s.y-b.y-b.h));if(d<bd){bd=d;best=id;}}return best;};
 g.onUp=function(x,y,cancel){const h=this.held,s=this.sl;if(!h||!s||s.st!=='held')return;const v=this.vel(),to=cancel?null:this.aim()||(v&&v.sp>260&&v.vy<-120?this.thrown(v):null);this.held=null;s.st='back';s.t=0;s.fx=s.x;s.fy=s.y;
  if(to){s.st='table';this.pinTo(to);}else if(!cancel)Sound.pop();};
 g.targets=function(){return this.live()?this.use.map(id=>{const b=this.sheets[id];return {id,x:b.x,y:b.y,w:b.w,h:b.h};}):[];};
 g.pick=function(id){if(this.sl&&this.sl.st==='held')return;this.pinTo(id);};

 /* ---------- time ---------- */
 g.update=function(dt){const rt=this.rt,s=this.sl,gust=this.gust=0.5+rt.progress()*1.3;
  if(this.mood>0)this.mood=Math.max(0,this.mood-dt);else if(this.mood<0)this.mood=Math.min(0,this.mood+dt);if(this.glow>0)this.glow-=dt;this.sa=Math.min(1,this.sa+dt*2.6);for(const k in this.shake)this.shake[k]=Math.max(0,this.shake[k]-dt);
  if(this.talk&&this.talk.t){this.talk.t-=dt;if(this.talk.t<=0)this.talk=null;}if(this.strip){this.strip.at+=dt;this.strip.t-=dt;if(this.strip.t<=0)this.strip=null;}
  /* the lamp swings: a push when a pin goes in, a big one at the end */
  this.sv+=(-this.swing*7+Math.sin(rt.t*1.7)*0.02*gust)*dt;this.sv*=Math.pow(0.55,dt);this.swing+=this.sv*dt;
  if(s){s.t+=dt;const cl=rt.turn&&rt.turn.clock,k=cl?1-Math.max(0,cl.t/cl.max):0,home=mix(this.x0,this.x1,k),near=k>0.72?Math.sin(rt.t*16)*0.06:0;
   if(s.st==='in'){const e=ease(s.t/0.4);s.x=mix(500,this.x0,e);s.y=mix(this.sy-6,this.sy,e);s.rot=mix(0.12,0,e);if(s.t>=0.4)s.st='table';}
   else if(s.st==='table'){s.x+=(home-s.x)*Math.min(1,dt*6);s.y=this.sy;s.rot=Math.sin(rt.t*2.2*gust)*0.012*gust+near;}
   else if(s.st==='held')s.rot*=Math.pow(0.02,dt);
   else if(s.st==='back'){const e=ease(s.t/0.45);s.x=mix(s.fx,home,e);s.y=mix(s.fy,this.sy,e)-Math.sin(e*3.14)*10;s.rot=Math.sin(e*9)*0.3*(1-e);if(e>=1)s.st='table';}
   else if(s.st==='fly'){const e=Math.min(1,s.t/s.d);s.x=mix(s.fx,s.tx,e);s.y=mix(s.fy,s.ty,e);s.k=1-e*0.55;s.rot=(1-e)*0.2;if(e>=1){s.k=1;this.land();}}
   else if(s.st==='fall'){const e=Math.min(1,s.t/0.7);s.x=mix(s.fx,30,ease(e*1.3));s.y=mix(s.fy,this.H-30,e*e);s.rot=-e*2.4;s.k=1-e*0.6;if(e>=1){this.sl=null;Sound.tone(240,0.09,'triangle',0.06,120);this.bump=0.3;}}}
  if(this.bump>0)this.bump-=dt;
  if(this.ph==='say'&&!(rt.talkT>0)){this.w-=dt;if(this.w<=0&&!(this.sl&&this.sl.st==='fall')){const f=this.then;this.then=null;f&&f();}}
  if(this.ph==='end'){this.end+=dt;const n=this.pins.length,at=e=>Math.floor((e-0.4)/1.5*(n+1)),k=at(this.end);if(k!==at(this.end-dt)&&k>=0&&k<=n){const p=k<n?this.pins[k]:{x:this.start[0],y:this.start[1]};Sound.tone(523*Math.pow(2,[0,2,4,7,9,12,14,16,19,21,24,26,28,31][Math.min(13,k)]/12),0.16,'triangle',0.05);for(let i=0;i<5;i++)rt.parts.push(new P.FX.Px(p.x,p.y,(Math.random()-0.5)*90,-30-Math.random()*50,0.45,i%2?GOLD:'#fff3b8'));if(k===n){P.bell();this.sv+=0.9;rt.fxHearts(this.start[0],this.start[1]);}}if(!(rt.talkT>0)){this.w-=dt;if(this.w<=0&&!this.closed){this.closed=true;rt.endRound();}}}
  this.auto(dt);this.fin.step(dt);};
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(f.busy()||rt.talkT>0||rt.lockT>0||!this.live()||this.sl.st!=='table')return;
  this.act+=dt;if(this.act<(rt.turn.demo?0.7:0.4))return;this.act=0;const bad=!!(rt.auto&&rt.err&&!rt.turn.demo&&Math.random()<rt.err),id=bad?pick(this.use.filter(i=>i!==this.word.id)):this.word.id,b=this.sheets[id],s=this.sl;
  f.x=s.x+60;f.y=s.y+50;f.go([[s.x+10,s.y+8,0.12],[b.x+b.w/2,b.y+b.h/2+S.holdY(),0.14]],null,rt.turn.demo?300:620);};

 /* ---------- the picture ---------- */
 g.string=function(c){const pts=[[this.start[0],this.start[1]]].concat(this.pins.map(p=>[p.x,p.y]));if(this.end&&pts.length>2)pts.push(pts[0]);const n=pts.length-1,run=this.end?(this.end-0.4)/1.5*n:-9;
  for(let i=0;i<n;i++){const a=pts[i],b=pts[i+1],last=i===n-1,k=last?ease(this.sa):1,d=Math.hypot(b[0]-a[0],b[1]-a[1]),sag=Math.min(16,4+d*0.05)*(last?1+Math.sin(this.sa*14)*(1-this.sa)*1.5:1),m=Math.max(2,Math.ceil(d/1.6));
   for(let pass=last||this.end?0:1;pass<2;pass++)for(let j=0;j<=m*k;j++){const e=j/m,x=Math.round(mix(a[0],b[0],e)),y=Math.round(mix(a[1],b[1],e)+Math.sin(e*3.1416)*sag);if(!pass){c.globalAlpha=0.3;R(c,x+1,y+3,2,2,'#1d0d05');c.globalAlpha=1;}else{const u=run-i-e;R(c,x,y,2,2,this.end?u>0&&u<0.6?'#fffbe0':u>0?j%3?'#ffc93c':'#f08a2c':'#9c2f2b':last?j%3?'#e0403a':'#a01f24':j%3?'#b03a34':'#8a2a26');}}}};
 /* every pin the light has reached */
 g.halos=function(c,t){const n=this.pins.length,k=(this.end-0.4)/1.5*(n+1);this.pins.concat({x:this.start[0],y:this.start[1]}).forEach((p,i)=>{if(k<i)return;const r=5+Math.min(1,k-i)*5+Math.sin(t*6+i)*1.5;c.fillStyle='#ffe08a';for(const [f,o] of [[1,0.22],[0.65,0.3],[0.35,0.6]]){c.globalAlpha=o;const s=Math.round(r*f);step(c,Math.round(p.x)-s,Math.round(p.y)-s,s*2+1,s*2+1,'#ffe08a');}});c.globalAlpha=1;};
 g.sheetDraw=function(c,id,t){const rt=this.rt,b=this.sheets[id],up=this.aimed===id?1:0,sk=this.shake[id]>0?Math.round(Math.sin(t*50)*3*this.shake[id]/0.5):0,x=b.x+sk-(up?1:0),y=b.y-(up?4:0),turn=rt.turn,hint=this.ph==='ask'&&turn&&turn.hint,off=hint&&this.left&&this.left.indexOf(id)<0,glow=this.glow>0&&this.word&&id===this.word.id,won=this.end>0&&(this.end>1.9||this.pins.some((p,i)=>p.id===id&&(this.end-0.4)/1.5*(this.pins.length+1)>i+0.9));
  if(up||glow||won){const a=glow?0.6+0.4*Math.sin(t*8):won?0.85+0.15*Math.sin(t*6+ORDER.indexOf(id)):1;c.globalAlpha=Math.max(0.15,a);step(c,x-4,y-4,b.w+8,b.h+8,up?'#fff0a0':GOLD);c.globalAlpha=1;}
  sheet(c,x,y,b.w,b.h,ORDER.indexOf(id)+3,{up});
  if(this.level<3||hint)bit(c,'s_'+DOOD[id],x+b.w-(b.w<110?27:30),y+2,24,22);
  /* its own two bits of tape */
  c.globalAlpha=0.75;R(c,x+b.w/2-12,y-4,22,8,'#d9c08a');R(c,x+b.w/2-12,y-4,22,1,'#f0dfb4');c.globalAlpha=1;
  for(const p of this.pins)if(p.id===id){const q=this.spot(id,p.n),px=q.x+sk-(up?1:0),py=q.y-(up?4:0);c.globalAlpha=0.28;R(c,px+2,py+3,30,28,'#1d0d05');c.globalAlpha=1;bit(c,p.n%2?'note2':'note1',px,py);bit(c,'s_'+p.k,px+4,py+6);bit(c,p.n%2?'ping':'pinr',px+11,py-1);}
  b.off=off;b.dx=x-b.x;b.dy=y-b.y;if(off){c.globalAlpha=0.55;R(c,x,y,b.w,b.h,'#2c1a10');c.globalAlpha=1;}};
 /* the headings go over the string, so it never crosses out a word */
 g.heads=function(c){const big=this.level===1?20:18;for(const id of this.use){const b=this.sheets[id],x=b.x+(b.dx||0),y=b.y+(b.dy||0),s=id.toUpperCase(),w=textW(c,s,big);if(!b.off){c.globalAlpha=0.75;R(c,x+6,y+5,w+4,17,'#f3e6c8');c.globalAlpha=1;}R(c,x+8,y+24,w,1,'#b2282b');text(c,s,x+8,y+14,big,b.off?'#7d6a58':'#26345a');}};
 g.slip=function(c){const s=this.sl;if(!s)return;const rt=this.rt,full=this.width(),k=s.k||1,w=full,h=32,held=s.st==='held'||s.st==='fly',lift=held?12:2;
  c.save();c.translate(Math.round(s.x)+(held?5:1),Math.round(s.y)+lift);c.rotate(s.rot);c.scale(k,k);c.globalAlpha=held?0.3:0.38;R(c,-w/2,-h/2,w,h,'#140a04');c.restore();c.globalAlpha=1;
  c.save();c.translate(Math.round(s.x),Math.round(s.y));c.rotate(s.rot);c.scale(k,k);const x=-Math.round(w/2),y=-Math.round(h/2);R(c,x,y,w,h,'#4a3120');R(c,x+1,y+1,w-2,h-2,'#fff6dc');R(c,x+1,y+1,w-2,2,'#ffffff');R(c,x+1,y+h-3,w-2,2,'#e0cda2');
  for(let i=0;i<h;i+=4){R(c,x+w-1-(i%8?0:2),y+i,3,4,i%8?'#e9d8b0':'#4a3120');}R(c,x+5,y+1,1,h-2,'#e8a59a');
  if(this.shown())text(c,this.q[0],x+14,0,16,'#26345a');
   else{/* his writing is too small to read: only the voice helps */P.speaker(c,x+14,-5,rt.speaking>0,rt.t);for(let r=0;r<2;r++)for(let i=0;i<9;i++){const q=hash(this.q[0].length+r*7,i+r);R(c,x+34+i*10,-7+r*11+Math.round(q*2),5+Math.round(q*4),2,'#7f8cab');}}
  c.restore();};
 g.draw=function(c,t){const rt=this.rt,V=rt.vw,T=this.T,l=-V.l,gust=this.gust||0.5;this.aimed=this.aim()||(this.sl&&this.sl.st==='fly'?this.sl.to:null);
  S.back(this,c,WALL,{y:0,key:this._key+(pic(BITS)?1:0)+T,over:q=>this.over(q)});
  /* outside the window: the washing in the breeze, then the frame */
  c.save();c.beginPath();c.rect(488,48,112,96);c.clip();for(let i=0;i<56;i++)R(c,488+i*2,Math.round(53+Math.sin(i/56*3.14)*4),2,1,'#0c0e15');
  [['w1',492],['w2',520],['w4',543],['w3',564],['w5',586]].forEach((q,i)=>sway(c,q[0],q[1],54+Math.sin((q[1]-488)/112*3.14)*4,-(3+Math.sin(t*(1.3+gust)+i)*3)*gust,t+i));c.restore();bit(c,'sash',482,42);
  sway(c,'curt',480,45,-4*gust,t*0.8);sway(c,'curt',583,45,-(5+Math.sin(t*2)*3)*gust,t);sway(c,'uni',597,47,-1.5*gust,t*0.6);
  for(const id of this.use)if(id!==this.aimed)this.sheetDraw(c,id,t);if(this.aimed)this.sheetDraw(c,this.aimed,t);this.string(c);this.heads(c);
  /* the lamplight moves with the lamp */
  const a=this.swing,ax=462+Math.sin(a)*30;c.globalAlpha=0.8;c.drawImage(dark(),Math.round(330-410+Math.sin(a)*70),Math.round(140-210));c.globalAlpha=1;
  if(this.end){const k=(this.end-0.4)/1.5;c.globalAlpha=k<0?0.5*Math.min(1,this.end/0.3):Math.max(0,0.5*(1-k));R(c,l,0,Math.ceil(V.W),T,'#140818');c.globalAlpha=1;this.halos(c,t);}
  /* Daniel at the table, the notebook in front of him */
  const im=pic(HIM),dh=this.dh,say=rt.speaking>0&&(this.ph==='ask'||!!this.talk),fr=this.mood>0?4:this.mood<0&&!say?5:say?(Math.floor(t*7)%2?3:2):t%3.6>3.45?1:0,dx=Math.round(546-dh/2),dy=Math.round(T+12-dh+(say?Math.sin(t*9)*0.6:0));
  if(im){c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,fr*256,0,256,256,dx,dy,dh,dh);c.imageSmoothingEnabled=false;}
  this.table(c,T);
  /* the basket under the end of the table */
  bit(c,'bask',3,this.H-48+(this.bump>0?2:0));
  bit(c,'book',500,T-22);for(const h of[498,582]){step(c,h,T-2,13,14,'#6b3b22');step(c,h+1,T-1,11,11,'#f0b48c');R(c,h+2,T+3,9,1,'#c98a62');R(c,h+2,T+6,9,1,'#c98a62');}
  bit(c,'cup',602,T+22);if(this.H-T>112){bit(c,'map',560,T+72);bit(c,'pinr',520,T+92);bit(c,'ping',534,T+84);}
  if(this.strip)this.stripDraw(c);this.slip(c);
  /* the lamp */
  c.save();c.translate(462,0);c.rotate(-a);R(c,-1,0,2,16,'#17100c');for(const [r,o] of [[26,0.1],[17,0.13],[10,0.2]]){c.globalAlpha=o;step(c,-r,40-r*0.6,r*2,r*1.2,'#ffe9a8');}c.globalAlpha=1;bit(c,'lamp',-28,14);c.restore();
  if(this.talk)S.beside(c,rt,{x:488,tail:'right',side:'right',y:T-27,lines:[{s:this.talk.s}],shown:true});
  this.fin.draw(c);};
 g.table=function(c,T){const V=this.rt.vw,w=590,x=58,h=Math.ceil(V.H)-T+1;c.globalAlpha=0.35;R(c,x,T-3,Math.ceil(V.W),4,'#1a0c05');R(c,x-6,T+6,8,h,'#1a0c05');c.globalAlpha=1;bit(c,'table',x,T,w,Math.min(140,h));const im=pic(BITS),b=B.table;if(!im)return;
  for(let q=x+w;q<640+V.r;q+=500)c.drawImage(im,b[0]+60,b[1],500,Math.min(140,h),q,T,500,Math.min(140,h));};
 g.stripDraw=function(c){const s=this.strip,e=ease(s.at*5)*ease(s.t*6),z=15,q=s.q.split(' '),w0=textW(c,q[0],z),w1=textW(c,' '+q.slice(1).join(' '),z),w2=textW(c,s.a,z),w=w0+w1+w2+40,x=Math.round(Math.max(66,282-w/2)),y=Math.round(this.T+5+(1-e)*8);if(e<=0)return;c.globalAlpha=e;
  panel(c,x,y,w,25,'#fff8e2',{foot:'#dcc8a0'});text(c,q[0],x+10,y+12,z,'#c22f30');text(c,' '+q.slice(1).join(' '),x+10+w0,y+12,z,'#26345a');R(c,x+w0+w1+18,y+5,1,14,'#c9ae88');text(c,s.a,x+w0+w1+27,y+12,z,'#2f6b57');c.globalAlpha=1;};
 g.countPic=(c,x,y)=>{R(c,x+2,y+4,14,16,INK);R(c,x+3,y+5,12,14,'#fff6dc');R(c,x+5,y+11,8,1,'#7f8cab');R(c,x+5,y+14,6,1,'#7f8cab');step(c,x+6,y,7,8,INK);R(c,x+7,y+1,5,5,'#d8483f');R(c,x+7,y+1,2,2,'#f08070');};
 /* every line this game can say, for the voice builder (tools/minigame-lines.js) */
 g.allLines=function(){const out=[];for(const k in SAY)out.push([DAN,SAY[k]]);for(const k in MIX)out.push([DAN,MIX[k]]);ORDER.forEach(id=>{out.push([DAN,NOT[id]]);CLUES[id].forEach(q=>out.push([DAN,q[0]]));ASK[id].forEach(q=>out.push([HER,q]));});return out;};
 return g;
});
})();
