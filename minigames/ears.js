/* EnglishTown mini-game: Hearing Check, "ship or sheep" (plans/research/README.md idea 6; 17 Dec). At the clinic.
   Nurse Amy plays short clips on her tablet: one person from town says one word ("sheep") and she taps the word she
   heard. The two cards differ by one sound that Mandarin speakers find hard to hear: n and l (night, light), l and r
   (light, right), i and ee (ship, sheep), th (three, tree), v and w, the end sound (bag, back) and a and u (cap, cup).
   Hearing the same pair from many different voices is what trains the ear (high-variability training, finding F6), so
   every clip is one of six voices (amy, ben, may, coco, lily, bf), never the same one twice in a row.
   The pairs and their order live in curriculum/pairs.csv (game/levels/pairs.js, window.EAR_PAIRS), never here. The
   first rounds use n-l and l-r; one more sound joins every two rounds played (S.games.ears, kept by the runner).
   The newest sound's words are this round's new words.
   On the rulebook (plans/minigame-rulebook.md): the runner gives the clock, hearts, speed, levels, taps and keys.
   The call is voice only at every level (it is a hearing game: the written word would give it away); the cards show the
   word, and its picture when the word has a card. A wrong card or time up costs a heart once, then Amy plays the right
   word again so she hears the difference, and the word comes back later.
   Levels (rulebook 6, choices on screen): 1 the two words of the pair; 2 the pair and one more word with the same
   sound; 3 two pairs with the same sound. The waiting room fills as the round speeds up (rt.speed()).
   Choices I made: the clip is the word alone, as hearing checks and minimal-pair training do (rulebook 10.5 asks for
   whole sentences, which would hide the one sound she is listening for); many pair words are not curriculum words
   (lap, sheep), so the runner's result keeps only the ones that are, and her word memory never gets the rest.
   Code-drawn until Francis draws it. Every clip is in g.allLines() (six voices x every pair word). Needs minigames.js
   and callkit.js first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register||!MiniGames.call)return;
const {W,H,K,R,txt,wtxt,txtW,frame,glow,drawIcon,listenIcon,pick,shuffle,person,hopY,Sound}=MiniGames.lib;
const CALL=MiniGames.call;
/* the six people whose voices are on Amy's tablet: voice id and the sprite sheet that draws them */
const PEOPLE=[{v:'amy',sheet:'nurse',h:'#2b2b2b',p:'#ffffff'},{v:'ben',sheet:'barista',h:'#6b3e26',p:'#7a4b2a'},{v:'may',sheet:'clerk',h:'#1e1e1e',p:'#f28c28'},
 {v:'coco',sheet:'boutique-owner',h:'#3a2418',p:'#e86a9a'},{v:'lily',sheet:'passer-lily',h:'#2a1a12',p:'#6fb36f'},{v:'bf',sheet:'him',h:'#1e1e1e',p:'#2f6cb8'}]
 .map(q=>Object.assign({k:K,s:'#f0c8a0',b:'#3d405b'},q));
const AMY={k:K,h:'#2b2b2b',s:'#f0c8a0',p:'#ffffff',b:'#4f7cc9',sheet:'nurse'};
const PAT=[{k:K,h:'#5b3a29',s:'#e8b88a',p:'#c0504d',b:'#333'},{k:K,h:'#2b2b2b',s:'#f0c8a0',p:'#3aa66a',b:'#555'},{k:K,h:'#9a9a9a',s:'#e8c0a0',p:'#e8bc42',b:'#3d3a34'},{k:K,h:'#1e1e1e',s:'#d9a77c',p:'#5aa0d8',b:'#2f2f2f'}];
const PRAISE=['Good ears!','Yes, that one!','Right!','Well heard!'];
function pairs(){return Array.isArray(window.EAR_PAIRS)?window.EAR_PAIRS.filter(p=>p&&p.a&&p.b&&p.c):[];}
function contrasts(){const out=[];pairs().forEach(p=>{if(out.indexOf(p.c)<0)out.push(p.c);});return out;}
function partnerOf(w){const p=pairs().find(x=>x.a===w||x.b===w);return p?(p.a===w?p.b:p.a):null;}
/* a picture only when the word has a card (a curriculum word marked pic); else the card shows the word alone */
function hasPic(id){const D=(window.DATA&&DATA.WORDS)||{},d=D[id];return !!(d&&!d.col&&d.pic===true);}

MiniGames.titles.ears='Hearing Check';
MiniGames.register('ears',function(){
 const g={voice:'amy',rulebook:true,controls:'tap',clock:[0,9,8,7],cfg:{warm:2,rush:14},minWords:4,maxWords:12,title:'HEARING CHECK',hintKey:true,
  card:{art:'nurse',face:'assets/characters/spring-nurse.png',host:'Nurse Amy',goal:'Listen. Tap the word you hear.'}};
 g.makeWords=function(list,ctx,opts){const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.nC=[0,2,3,4][lv];this.cfg={warm:2,rush:[0,14,15,16][lv]};
  const C=contrasts(),s=window.ET&&ET.S&&ET.S(),gs=s&&s.games&&s.games.ears,played=gs?(gs.n|0):0;
  const open=Math.max(1,Math.min(C.length,2+Math.floor(played/2))),newest=C[open-1],on=C.slice(0,open);
  this.on=on;
  /* the newest sound's words first (new this round), then words from the sounds she has had, mixed */
  const mk=(w,c,isNew)=>({id:w,t:w,c,isNew});
  const fresh=shuffle(pairs().filter(p=>p.c===newest)).slice(0,3).flatMap(p=>[mk(p.a,p.c,true),mk(p.b,p.c,true)]);
  const old=shuffle(pairs().filter(p=>p.c!==newest&&on.indexOf(p.c)>=0)).slice(0,3).flatMap(p=>[mk(p.a,p.c,false),mk(p.b,p.c,false)]);
  let ws=open>1?shuffle(old).concat(fresh):fresh.concat(shuffle(pairs().filter(p=>p.c===newest)).slice(3,5).flatMap(p=>[mk(p.a,p.c,false),mk(p.b,p.c,false)]));
  if(open===1)ws.forEach((w,i)=>{w.isNew=i<2;});
  return ws.slice(0,this.maxWords);};
 g.init=function(rt){this.rt=rt;this.call=null;this.wait=0.8;this.auto={};this.sayT=0;this.amyHop=0;this.last=null;this.who=PEOPLE[0];this.wave=0;this.queue=[];};
 g.sp=function(){return Math.max(0.6,this.rt.speed());};
 g.drawHelp=function(){};
 g.onHear=function(){const c=this.call;if(c&&!c.done){this.rt.voice=c.who.v;this.rt.say(c.word,true);this.wave=1.4;}};
 g.onHint=function(){if(!this.call||this.call.done)return;this.rt.hint();this.call.glow=1.6;this.onHear();};
 /* the cards: the word, its pair partner, and at levels 2 and 3 more words with the same sound */
 g.cards=function(w){const out=[w.t],add=x=>{if(x&&out.length<this.nC&&out.indexOf(x)<0)out.push(x);};add(partnerOf(w.t));
  shuffle(pairs().filter(p=>p.c===w.c&&p.a!==w.t&&p.b!==w.t)).forEach(p=>{if(this.nC-out.length>=2){add(p.a);add(p.b);}else add(pick([p.a,p.b]));});
  const n=out.length,cw=n>3?40:46,gap=n>3?6:10,x0=Math.round(160-(n*cw+(n-1)*gap)/2);
  return shuffle(out).map((t,i)=>({t,id:'c-'+t,x:x0+i*(cw+gap),y:104,w:cw,h:46,pic:hasPic(t),shake:0}));};
 g.newCall=function(t){const w=t.word,rt=this.rt;let who=pick(PEOPLE.filter(q=>q!==this.last));this.last=who;this.who=who;
  this.call={word:w,who,cards:this.cards(w),glow:0,done:0,in:0};this.auto={};this.wave=1.2;
  rt.voice=who.v;rt.say(w,t.slow||rt.dir.slow);};
 g.targets=function(){const c=this.call;if(!c||c.done||!this.rt.turn||this.rt.turn.done)return [];return c.cards.map(k=>({id:k.id,x:k.x,y:k.y,w:k.w,h:k.h}));};
 /* after a miss: Amy plays the right word again, in the same voice, so she hears the two side by side */
 g.replay=function(){const c=this.call;if(!c)return;setTimeout(()=>{if(this.call===c&&this.rt&&!this.rt.dead){this.rt.voice=c.who.v;this.rt.say(c.word,true);this.wave=1.2;}},500);};
 g.pick=function(id){const rt=this.rt,c=this.call,turn=rt.turn;if(!c||c.done||!turn||turn.done)return;const k=c.cards.find(x=>x.id===id);if(!k)return;
  if(k.t===c.word.t){k.ok=1;rt.fxRight(k.x+k.w/2,k.y+12);if(turn.special&&rt.fxHearts)rt.fxHearts(k.x+k.w/2,k.y);CALL.say(this,pick(PRAISE));this.amyHop=0.3;
   c.done=1;rt.endTurn();this.wait=1.1/this.sp();Sound.coin&&Sound.coin();return;}
  k.shake=0.5;k.no=1;rt.fxWrong(k.x+k.w/2,k.y+14);c.glow=1.8;CALL.say(this,'Listen again: '+c.word.t+'.',1.8);rt.markMiss();
  c.done=1;rt.endTurn();this.wait=2.2;this.replay();};
 g.onTimeUp=function(turn){const c=this.call;if(c){c.glow=1.8;c.done=1;}CALL.say(this,c?'It was '+c.word.t+'. Listen again.':'Time is up!',1.8);this.rt.endTurn(turn);this.wait=2.2;this.replay();};
 g.update=function(dt){const rt=this.rt;if(this.sayT>0)this.sayT-=dt;if(this.amyHop>0)this.amyHop-=dt;if(this.wave>0)this.wave-=dt;
  const c=this.call;if(c){if(c.glow>0)c.glow-=dt;if(c.in<1)c.in=Math.min(1,c.in+dt*4);c.cards.forEach(k=>{if(k.shake>0)k.shake-=dt;});}
  /* the waiting room fills as the round speeds up */
  const want=Math.max(1,Math.min(4,Math.round((this.sp()-0.6)*3)));if(this.queue.length<want)this.queue.push({pal:pick(PAT),x:14+this.queue.length*13});else if(this.queue.length>want)this.queue.pop();
  if(!c||c.done){this.wait-=dt;if(this.wait<=0&&!rt.noMore){const t=rt.nextTurn();if(t)this.newCall(t);else this.call=null;}}
  if(c&&!c.done&&rt.isAuto())CALL.auto(rt,this.auto,dt,'c-'+c.word.t,c.cards.map(x=>x.id),id=>this.pick(id));};
 g.draw=function(c,t){const rt=this.rt,cl=this.call;
  /* the clinic: pale tiles, a blue stripe, the red cross, an eye chart, the waiting room door */
  /* the painted clinic (the same room as Where does it hurt?; Daniel, 18 Dec: no code-drawn rooms); the code room is the fallback */
  if(!MiniGames.lib.paint(c,'assets/world/room-clinic.png')){
  R(c,0,0,W,H,'#eef3f6');for(let y=0;y<H;y+=10)for(let x=0;x<W;x+=10)R(c,x,y,1,10,'#dde6ec');R(c,0,30,W,4,'#4f7cc9');R(c,0,140,W,40,'#dfe8ee');R(c,0,140,W,1,'#c4d0d8');
  frame(c,6,40,22,22,'#fff');R(c,14,44,6,14,'#d2483c');R(c,10,48,14,6,'#d2483c');
  frame(c,92,42,22,30,'#fff');[[103,47,6],[103,54,4],[103,60,3],[103,65,2]].forEach(([x,y,s])=>R(c,x-s/2,y,s,s-1,K));
  frame(c,34,62,40,78,'#c9d6de');R(c,36,64,36,76,'#a9bccb');R(c,66,100,3,4,'#f2c230');}
  this.queue.forEach((q,i)=>person(c,q.x+4,150+(i%2),q.pal,0,false,true));
  /* the desk, Amy, and her tablet with the person who is talking */
  R(c,78,97,164,5,K);R(c,79,98,162,3,'#c08a4e');
  person(c,272,152,AMY,hopY(this.amyHop),true,true);
  const tx=138,ty=56;frame(c,tx-2,ty-2,48,42,'#3d405b');R(c,tx+1,ty+1,40,34,'#dfeef6');
  if(cl&&cl.who){c.save();c.beginPath();c.rect(tx+1,ty+1,40,34);c.clip();person(c,tx+21,ty+37,cl.who,0,false,true);c.restore();}
  /* the sound bars beside the tablet while a voice is talking */
  const on=this.wave>0||rt.speaking>0;for(let i=0;i<3;i++){const hh=on?3+Math.round(4*Math.abs(Math.sin(t*9+i))):2;R(c,tx+50+i*4,ty+18-hh,2,hh*2,'#4f7cc9');}
  /* the cards on the desk: the word, and its picture when it has one */
  if(cl)cl.cards.forEach(k=>{const sx=k.x+(k.shake>0?(Math.floor(k.shake*30)%2?1:-1):0),sy=k.y+Math.round((1-cl.in)*8);
   frame(c,sx,sy,k.w,k.h,k.ok?'#d6efdf':k.no?'#f3d6d2':'#fffaf0');
   if(k.pic){drawIcon(c,{id:k.t,t:k.t},sx+Math.round(k.w/2)-12,sy+3,2);wtxt(c,k.t,sx+k.w/2,sy+36,K,txtW(c,k.t,10,true)>k.w-4?9:10);}
   else wtxt(c,k.t,sx+k.w/2,sy+k.h/2,K,txtW(c,k.t,12,true)>k.w-4?10:12);
   if(cl.glow>0&&k.t===cl.word.t)glow(c,sx,sy,k.w,k.h,t*2);});
  /* the call is never written (it is a hearing game): only the listen strip under the clock */
  if(cl&&!cl.done&&rt.turn){frame(c,142,31,36,20,'#fff');listenIcon(c,150,32,rt.speaking>0||this.wave>0,rt.t);rt.bubbles.listen=(rt.bubbles.listen|0)+1;}
  CALL.sayDraw(c,this);};
 /* every clip: each pair word in all six voices, and the narrator's copy as the fallback */
 g.allLines=function(){const out=[],seen={},add=(v,s)=>{const k=v+'|'+s;if(!seen[k]){seen[k]=1;out.push([v,s]);}};
  pairs().forEach(p=>[p.a,p.b].forEach(w=>{PEOPLE.forEach(q=>add(q.v,w));add('nar',w);}));return out;};
 return g;
});
})();
