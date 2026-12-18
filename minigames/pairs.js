/* EnglishTown mini-game: Card Table (Banyan Square, cards with Mr Wu and Grandpa Lau's friends).
   Cards lie face up for a few seconds, then face down on the stone table. Mr Wu calls one: "Where is the cat?" She taps a card
   (or picks it with the arrows and E) and it turns over. The right card flies to her pile; a wrong one is shown and turned back.
   Cards never move during a round, so remembering where they are pays off.
   On the rulebook (plans/minigame-rulebook.md): the runner gives the clock, the hearts, the taps and keys, levels and coins.
   The first wrong card for a call costs a heart (once per call); later ones cost only time.
   Levels: 1 six cards, the call is written and the cards show pictures; 2 eight cards, the call is written in the first half
   of the round only; 3 ten cards, the call is voice only and the cards show words. Never like with like.
   Words come from the curriculum by kind (takes), never typed here. Needs minigames.js loaded first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register)return;
const {W,H,K,R,txt,wtxt,txtW,frame,glow,rnd,pick,shuffle,drawIcon,person,hopY,Sound,PAL,listenIcon,Px}=MiniGames.lib;
const WU={k:K,h:'#3a3a3a',s:'#e8c4a0',p:'#2f6c5a',b:'#333',sheet:'office-man'};
/* the same game as a "Help out" at the clinic (Nurse Amy), the barber (Mr Kwok) and Auntie Fong's (family photos): its own cards (ctx.place) */
const SKIN={square:{title:'CARD TABLE',who:WU,voice:'wu',takes:['outdoors','transport','fruit','food','clothes','home'],card:{host:'Mr Wu'}},
 clinic:{title:'CLINIC CARDS',who:{k:K,h:'#2b2b2b',s:'#f0c8a0',p:'#ffffff',b:'#4f7cc9',sheet:'nurse'},voice:'amy',takes:['body'],card:{art:'nurse',face:'assets/characters/spring-nurse.png',host:'Nurse Amy'}},
 barber:{title:'BARBER CARDS',who:{k:K,h:'#3a3a3a',s:'#e8c4a0',p:'#d2483c',b:'#333',sheet:'office-man'},voice:'kwok',takes:['body'],card:{host:'Mr Kwok'}},
 /* Auntie Fong's family photo cards on her doorstep table (Help out at 'fong'): only the family words she teaches */
 fong:{title:'FAMILY CARDS',who:{k:K,h:'#d9d9d9',s:'#f0c9a0',p:'#9b8ec4',b:'#2b2b2b',sheet:'grandma'},voice:'fong',takes:['people'],card:{host:'Auntie Fong'},
  only:w=>/^(mother|father|sister|brother|baby|boy|girl|man|woman|family|friend)$/.test(w.id)}};
/* Francis's painted clinic (his shops-v1.png, PR ab7fa5b), baked to the game's size */
let clinicImg=null;
function clinicPic(){if(!clinicImg){clinicImg=new Image();clinicImg.onerror=()=>{clinicImg.bad=1;};clinicImg.src='assets/world/clinic-room.png';}return clinicImg.complete&&clinicImg.naturalWidth&&!clinicImg.bad?clinicImg:null;}
const CW=34,CH=44;
/* painted card back and front (assets/world/card-back.png, card-front.png, 18 Dec; Daniel: "the cards are weird"), smoothed to size */
function cardPic(c,side,x,y,w,h){const im=MiniGames.lib.pic('assets/world/card-'+side+'.png');if(!im)return false;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 c.drawImage(im,Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.round(h));c.imageSmoothingEnabled=false;return true;}

MiniGames.titles.pairs='Card Table';
/* Mr Wu's calls (and the clinic's and the barber's): "Where are the shoes?" for the words that are plural */
function wuLines(w){const are=/^(shoes|noodles|socks|pants|glasses)$/.test(w.id);
 return [(are?'Where are the ':'Where is the ')+w.t+'?','Can you find the '+w.t+'?',(are?'Now, where are the ':"Now, where's the ")+w.t+'?'];}
/* Auntie Fong's calls: her relatives are "my mother"; the other people in the photos are "the baby" (never "my man") */
function fongLines(w){if(w.id==='family')return ['Where is my whole family?','Can you find my family?'];if(w.id==='friend')return ['Where is my friend?','Can you find my old friend?'];
 if(/^(mother|father|sister|brother)$/.test(w.id))return ['Where is my '+w.t+'?','Can you find my '+w.t+'?','Which one is my '+w.t+'?'];
 return ['Where is the '+w.t+'?','Can you find the '+w.t+'?','Which one is the '+w.t+'?'];}
MiniGames.register('pairs',function(){
 const g={cfg:{warm:2,rush:7},rulebook:true,controls:'tap',clock:[0,14,13,13],minWords:6,maxWords:10,title:'CARD TABLE',hintKey:true};
 g.makeWords=function(list,ctx,opts){
  const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.cfg={warm:2,rush:[0,13,14,15][lv]};this.n=[0,6,8,10][lv];
  const pl=ctx&&ctx.place,sk=SKIN[pl]?pl:'square';this.skin=sk;this.title=SKIN[sk].title;this.voice=SKIN[sk].voice;
  this.card=Object.assign({goal:'Find the card you hear.'},SKIN[sk].card);if(sk==='clinic')clinicPic();
  /* level 3 cards show the word, so it has to fit on a card at a readable size */
  const own=SKIN[sk].only;return MiniGames.lib.takeWords(list,ctx,{takes:SKIN[sk].takes,n:this.n,only:w=>(!own||own(w))&&(lv<3||String(w.t).length<=6)});};
 g.init=function(rt){this.rt=rt;const n=rt.words.length,cols=Math.ceil(n/2),x0=Math.round((W-cols*(CW+6)+6)/2);
  this.cards=shuffle(rt.words).map((w,i)=>({id:'c'+i,w,x:x0+(i%cols)*(CW+6),y:60+Math.floor(i/cols)*(CH+6),up:0,flip:0,shake:0}));
  this.cols=cols;this.call=null;this.wait=0.6;this.peek=0;this.say='';this.sayT=0;this.wuHop=0;this.pile=0;this.won=[];this.auto={seen:{}};};
 g.drawHelp=function(c,t){const w=this.rt.words[0];if(!cardPic(c,'back',118,64,22,28))frame(c,118,64,22,28,'#3d6895');if(!cardPic(c,'front',150,64,22,28))frame(c,150,64,22,28,'#fdf8ec');drawIcon(c,w,155,70,1);txt(c,'?',190,78,K,11);};
 /* something visible speeds up (rulebook 5): the look at the start, the gap between calls and how long a card stays up */
 g.sp=function(){return Math.max(0.6,this.rt.speed());};
 g.begin=function(){/* a look at every card first, then they are turned over */this.peek=[0,5,4.5,4][this.level]/this.sp();this.cards.forEach(k=>{k.up=1;k.flip=0.15;});this.wait=0;this.talk('Look carefully!',this.peek);
  this.cards.forEach((k,i)=>{if(Math.random()<0.75)this.auto.seen[k.w.id]=k.id;});};
 g.line=function(w){if(this.skin==='fong')return pick(fongLines(w));
  return pick(wuLines(w));};
 /* every line Auntie Fong and Mr Wu can say, for the voice builder (tools/minigame-lines.js) */
 g.allLines=function(D){const out=[],sq=SKIN.square.takes;Object.values(D||{}).forEach(w=>{if(SKIN.fong.only(w))fongLines(w).forEach(s=>out.push(['fong',s]));
  /* Mr Wu's calls for every January picture word he can lay down (recorded in the narrator's voice, like tools/world-lines.js) */
  if((w.month||1)===1&&sq.includes(w.group)&&w.pic!==false)wuLines(w).forEach(s=>out.push(['nar',s]));});return out;};
 g.onHear=function(){if(this.call)this.rt.say(this.call.said,this.rt.dir.slow);};
 g.talk=function(s,t){this.say=s;this.sayT=t||1.4;};
 g.onHint=function(){const cl=this.call;if(!cl)return;this.rt.hint();const k=this.cards.find(k=>k.w.id===cl.word.id);if(k)k.shake=1.2;};
 /* the runner does taps, arrows and E (rulebook 1.2): the face-down cards are the targets */
 g.targets=function(){if(!this.call||this.peek>0)return [];return this.cards.filter(k=>!k.up).map(k=>({id:k.id,x:k.x,y:k.y,w:CW,h:CH}));};
 g.pick=function(id){const k=this.cards.find(k=>k.id===id);if(k)this.turnOver(k);};
 g.newCall=function(t){this.call={word:t.word,show:0};this.call.said=this.line(t.word);this.wuHop=0.3;this.rt.say(this.call.said,t.slow||this.rt.dir.slow);};
 g.turnOver=function(k){const rt=this.rt,cl=this.call,turn=rt.turn;if(!cl||!k||k.up||k.flip>0||!turn||turn.done)return;
  k.up=1;k.flip=0.15;Sound.pick();this.auto.seen[k.w.id]=k.id;const stay=1.0/this.sp();
  if(k.w.id===cl.word.id){k.back=stay;this.won.push({w:k.w,x:k.x,y:k.y,t:0});rt.fxRight(k.x+CW/2,k.y);if(turn.special)rt.fxHearts(k.x+CW/2,k.y-10);
   this.talk(pick(['Yes, that one!','Well done!','Good memory!']));rt.say(k.w);rt.endTurn();this.call=null;this.wait=1.1/this.sp();}
  else{k.back=stay;rt.say(k.w);
   /* the first wrong card costs a heart (once per call, never in the warm-up); later ones cost only time */
   if(!turn.missed){rt.markMiss();rt.fxWrong(k.x+CW/2,k.y);cl.show=1.2;}else Sound.boing();}};
 /* time up (the runner's clock): the right card is shown, then the next call */
 g.onTimeUp=function(turn){const cl=this.call;if(cl){const k=this.cards.find(k=>k.w.id===cl.word.id);if(k&&!k.up){k.up=1;k.flip=0.15;k.back=1.4;}}
  this.talk('It was this one!',1.4);this.rt.endTurn(turn);this.call=null;this.wait=1.4;};
 g.update=function(dt){
  const rt=this.rt;if(this.sayT>0)this.sayT-=dt;if(this.wuHop>0)this.wuHop-=dt;
  for(const k of this.cards){if(k.flip>0)k.flip-=dt;if(k.shake>0)k.shake-=dt;
   if(k.back>0){k.back-=dt;if(k.back<=0){k.up=0;k.flip=0.15;}}}
  /* the copy of a won card flies to her pile */
  for(const f of this.won){f.t+=dt;if(f.t>=0.6&&!f.done){f.done=true;this.pile++;Sound.pop&&Sound.pop();}}this.won=this.won.filter(f=>f.t<0.6);
  if(this.peek>0){this.peek-=dt;if(this.peek<=0)this.cards.forEach(k=>{k.up=0;k.flip=0.15;});return;}
  const cl=this.call;
  if(!cl){this.wait-=dt;if(this.wait<=0&&!this.cards.some(k=>k.back>0)){const t=rt.nextTurn();if(t){/* the called card is always on the table */
     if(!this.cards.some(k=>k.w.id===t.word.id)){const k=pick(this.cards.filter(k=>!k.up));if(k){delete this.auto.seen[k.w.id];k.w=t.word;}}this.newCall(t);}}}
  else if(cl.show>0)cl.show-=dt;
  if(rt.isAuto())this.autopilot(dt);
 };
 /* a player with a fair memory: turns a card she has seen, else one she hasn't */
 g.autopilot=function(dt){const rt=this.rt,cl=this.call,A=this.auto;if(!cl||rt.talkT>0||this.cards.some(k=>k.back>0))return;
  if(A.wait==null)A.wait=rt.turn&&rt.turn.demo?0.9:0.9+Math.random()*0.8; /* a person's pace: a moment to remember */
  A.wait-=dt;if(A.wait>0)return;A.wait=null;
  let goal=A.seen[cl.word.id];const gk=goal&&this.cards.find(k=>k.id===goal);if(!gk||gk.w.id!==cl.word.id)goal=null;
  if(goal==null||(rt.auto&&rt.err&&Math.random()<rt.err)){const unseen=this.cards.filter(k=>!k.up&&A.seen[k.w.id]!==k.id);goal=(unseen.length?pick(unseen):this.cards.find(k=>k.w.id===cl.word.id)).id;}
  rt.selId=goal;this.pick(goal);};
 g.draw=function(c,t){
  const rt=this.rt,lv=this.level,cl=this.call,turn=rt.turn;
  /* Banyan Square: plaza stones, the tree's shade, the stone table */
  if(this.skin==='clinic'&&clinicPic()){c.imageSmoothingEnabled=false;c.drawImage(clinicPic(),0,0,W,H);}
  else if(this.skin==='clinic'){/* the clinic: pale tiles, a blue stripe, the red cross, a body chart on the wall */
   R(c,0,0,W,H,'#eef3f6');for(let y=0;y<H;y+=10)for(let x=0;x<W;x+=10)R(c,x,y,1,10,'#dde6ec');R(c,0,30,W,4,'#4f7cc9');
   frame(c,6,64,22,22,'#fff');R(c,14,68,6,14,'#d2483c');R(c,10,72,14,6,'#d2483c');
   frame(c,4,96,26,44,'#fdf8ec');R(c,15,100,5,5,'#e8c4a0');R(c,14,106,7,13,'#4f7cc9');R(c,11,106,2,10,'#e8c4a0');R(c,22,106,2,10,'#e8c4a0');R(c,14,119,3,15,'#3a3f4a');R(c,18,119,3,15,'#3a3f4a');}
  else if(this.skin==='barber'&&MiniGames.lib.paint(c,'assets/world/bg-barber.png')){/* Mr Kwok's painted shop (18 Dec) */}
  else if(this.skin==='barber'){/* the barber: checked floor, a long mirror, the striped pole */
   for(let y=0;y<H;y+=10)for(let x=0;x<W;x+=10)R(c,x,y,10,10,((x+y)/10)%2?'#f4f1ea':'#3a3f4a');R(c,0,0,W,36,'#e6dccb');R(c,0,36,W,2,K);
   frame(c,60,4,140,26,'#cfe6f0');c.globalAlpha=0.5;R(c,70,8,4,18,'#fff');R(c,150,8,3,18,'#fff');c.globalAlpha=1;
   R(c,10,60,12,44,K);R(c,11,61,10,42,'#fff');for(let i=0;i<7;i++){R(c,11,62+i*6,10,3,i%2?'#4f7cc9':'#d2483c');}R(c,8,58,16,3,'#c9ced6');R(c,8,103,16,3,'#c9ced6');}
  else if(this.skin==='fong'&&MiniGames.lib.paint(c,'assets/world/bg-cats.png')){/* Auntie Fong's painted courtyard, the same one as her cats game (18 Dec) */}
  else if(this.skin==='fong'){/* Auntie Fong's doorstep on Home Lane: brick wall, her green door, pot plants, a folding table */
   R(c,0,0,W,H,'#c9b79a');for(let y=0;y<44;y+=6)for(let x=(y/6)%2?0:8;x<W;x+=16)R(c,x,y,15,5,'#b5523f');R(c,0,44,W,2,K);
   frame(c,250,4,34,40,'#2f7a5a');R(c,256,10,22,14,'#3f8a6a');R(c,276,26,3,3,'#f2c230');
   for(const px of [8,226,292]){frame(c,px,30,18,14,'#a0522d');R(c,px+2,18,14,12,'#3f8a52');R(c,px+5,14,8,6,'#57a865');}
   for(let y=46;y<H;y+=12)R(c,0,y,W,1,'#b8a688');}
  else if(MiniGames.lib.paint(c,'assets/world/bg-pairs.png')){/* Francis-style Banyan Square from the art thread */}
  else{
  R(c,0,0,W,H,'#d9cfbd');for(let y=0;y<H;y+=12)for(let x=(y/12)%2?0:12;x<W;x+=24){R(c,x,y,23,11,'#e3dac8');}
  c.globalAlpha=0.18;c.fillStyle='#2e5a3a';c.beginPath();c.ellipse(70,20,110,40,0,0,7);c.fill();c.globalAlpha=1;
  R(c,0,0,W,10,'#3f8a52');for(let x=0;x<W;x+=14){c.fillStyle='#57a865';c.beginPath();c.arc(x+7,9,8,0,7);c.fill();}}
  const tx=Math.min(...this.cards.map(k=>k.x))-10,tw=this.cols*(CW+6)+14;{const cl=this.skin==='clinic',th=2*(CH+6)+10,rr=(x,y,w,h,r,col)=>{c.fillStyle=col;c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);c.fill();};/* a smooth tray (wood edge, felt or clinic mat) so it sits with the painted rooms */
   rr(tx+2,55,tw,th,6,'rgba(40,25,15,0.35)');rr(tx,52,tw,th,6,cl?'#7fa596':'#7a4e2f');rr(tx+3,55,tw-6,th-6,4,cl?'#dcebe3':'#2f6b4f');c.fillStyle=cl?'rgba(255,255,255,0.35)':'rgba(255,255,255,0.08)';c.fillRect(tx+5,57,tw-10,3);}
  /* Mr Wu behind the table; her pile of won cards at the right, clear of the jar and the pause button */
  const wh=hopY(this.wuHop);const onPaint=this.skin==='square'&&MiniGames.lib.pic('assets/world/bg-pairs.png');
  /* on the painting he stands in front of the banyan's stone ring, not inside the trunk */
  const fg=this.skin==='fong';person(c,onPaint?30:fg?26:24,onPaint?107:fg?106:46,SKIN[this.skin].who,wh,false,true);
  const px=W-34,py=118;
  for(let i=Math.min(this.pile,5);i>=0;i--)if(!cardPic(c,'back',px,py-i*2,22,28)){frame(c,px,py,22,28,'#3d6895');for(let i=0;i<Math.min(this.pile,5);i++)R(c,px+1,py-1-i*2,20,2,'#2c4f78');break;}txt(c,String(this.pile),px+11,py+14-Math.min(this.pile,5)*2,'#fff',9);
  /* the cards: pictures at levels 1 and 2 (the call is written), words at level 3 (the call is voice only) */
  this.cards.forEach(k=>{const sx=k.x+(k.shake>0?(Math.floor(k.shake*30)%2?1:-1):0),squash=k.flip>0?Math.max(2,Math.round(CW*Math.abs(1-k.flip/0.075))):CW,off=(CW-squash)/2,y=k.y;
   if(!k.up||k.flip>0.075){if(!cardPic(c,'back',sx+off,y,squash,CH)){frame(c,sx+off,y,squash,CH,'#3d6895');if(squash>10){R(c,sx+off+3,y+3,squash-6,CH-6,'#2c4f78');R(c,sx+CW/2-3,y+CH/2-3,6,6,'#f2c230');}}}
   else{if(!cardPic(c,'front',sx,y,CW,CH))frame(c,sx,y,CW,CH,'#fdf8ec');if(lv<3)drawIcon(c,k.w,sx+5,y+10,2);else wtxt(c,k.w.t,sx+CW/2,y+CH/2,K,k.w.t.length>6?9:10);}
   if(cl&&cl.show>0&&k.w.id===cl.word.id&&!k.up)glow(c,sx,y,CW,CH,t*2);});
  /* won cards flying to her pile */
  for(const f of this.won){const e=Math.min(1,f.t/0.6),x=f.x+(px-f.x)*e,y=f.y+(py-f.y)*e-Math.sin(e*Math.PI)*16;c.globalAlpha=1-e*0.3;if(!cardPic(c,'front',x,y,CW*(1-e*0.35),CH*(1-e*0.35)))frame(c,x,y,CW*(1-e*0.35),CH*(1-e*0.35),'#fdf8ec');c.globalAlpha=1;}
  /* the call, top centre under the clock (rulebook 11): written at level 1, in the first half at level 2, a hint shows the picture */
  if(cl&&turn){const showText=rt.written(turn),showPic=turn.hint||cl.show>0||turn.demo,lab=cl.said,
    bw=(showText?Math.ceil(txtW(c,lab,9,true))+14:36)+(showPic?18:0),bx=Math.round(W/2-bw/2),by=31;
   frame(c,bx,by,bw,20,'#fff');
   if(showPic)drawIcon(c,cl.word,bx+3,by+3,1.2);
   if(showText)wtxt(c,lab,bx+(showPic?18:0)+(bw-(showPic?18:0))/2,by+10,K,9);else listenIcon(c,bx+(showPic?18:0)+8,by+1,rt.speaking>0,rt.t);
   const kind=showPic?'pic':showText?'text':'listen';rt.bubbles[kind]=(rt.bubbles[kind]|0)+1;}
  if(this.sayT>0&&this.say){const sw=Math.min(200,txtW(c,this.say,9,true)+14);frame(c,W/2-sw/2,165,sw,13,'#fff8d6');wtxt(c,this.say,W/2,171.5,K,9);}
 };
 return g;
});
})();
