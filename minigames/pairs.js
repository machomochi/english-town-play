/* EnglishTown mini-game: Card Table (Banyan Square, cards with Mr Wu and Grandpa Lau's friends).
   Cards lie face up for a few seconds, then face down on the stone table. Mr Wu calls one: "Where is the cat?" She moves to a card and turns it
   over (E). The right card is shown for a moment (a copy flies to her pile) and turned back in the same place; a wrong card
   is shown for a moment and turned back too. Cards never move or change during a round, so remembering where they are pays off. Three wrong cards for one call (two at level 3) cost a heart; each call
   has a time limit. Levels (opts.level): 1 eight cards with pictures and words, 2 ten cards and voice-only calls,
   3 twelve cards that show only the word. Needs minigames.js loaded first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register)return;
const {W,H,K,R,txt,wtxt,txtW,frame,glow,rnd,pick,shuffle,drawIcon,person,hopY,keycap,Sound,PAL,listenIcon,Px}=MiniGames.lib;
const POOL=['cat','dog','bus','car','taxi','bike','apple','banana','cake','bread','egg','hat','bag','shoes','dress','book','phone','key','clock','cup','chair','bed','flower','tree','sun','moon','star','fish','bird','ball','umbrella','glasses'];
const WU={k:K,h:'#3a3a3a',s:'#e8c4a0',p:'#2f6c5a',b:'#333'};
/* the same game as a "Help out" at the clinic (Nurse Amy) and the barber (Mr Kwok): body-part cards (ctx.place) */
const BODY=['eye','ear','nose','mouth','hand','foot','arm','leg','tooth','finger','knee','hair','head','face','neck','shoulder','back'];
const SKIN={square:{title:'CARD TABLE',who:WU,pool:POOL,card:{host:'Mr Wu'}},
 clinic:{title:'CLINIC CARDS',who:{k:K,h:'#2b2b2b',s:'#f0c8a0',p:'#ffffff',b:'#4f7cc9'},pool:BODY,card:{art:'nurse',face:'assets/characters/spring-nurse.png',host:'Nurse Amy'}},
 barber:{title:'BARBER CARDS',who:{k:K,h:'#3a3a3a',s:'#e8c4a0',p:'#d2483c',b:'#333'},pool:BODY,card:{host:'Mr Kwok'}}};
/* Francis's painted clinic (his shops-v1.png, PR ab7fa5b), baked to the game's size */
let clinicImg=null;
function clinicPic(){if(!clinicImg){clinicImg=new Image();clinicImg.onerror=()=>{clinicImg.bad=1;};clinicImg.src='assets/world/clinic-room.png';}return clinicImg.complete&&clinicImg.naturalWidth&&!clinicImg.bad?clinicImg:null;}
const CW=34,CH=44;

MiniGames.titles.pairs='Card Table';
MiniGames.register('pairs',function(){
 const g={cfg:{warm:2,rush:7},minWords:8,maxWords:12,title:'CARD TABLE',hintKey:true};
 g.makeWords=function(list,ctx,opts){
  const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.cfg={warm:2,rush:[0,6,8,9][lv]};this.n=[0,8,10,12][lv];
  const pl=ctx&&ctx.place;this.skin=SKIN[pl]?pl:'square';this.title=SKIN[this.skin].title;
  this.card=Object.assign({goal:'Find the card you hear.',zh:'找出你听到的卡片。'},SKIN[this.skin].card);if(this.skin==='clinic')clinicPic();const POOL=SKIN[this.skin].pool;
  const D=window.DATA&&DATA.WORDS,mk=id=>{const w=D&&D[id]?Object.assign({},D[id]):{id,t:id,thing:true};w.id=id;w.t=w.t||id;return w};
  const ids0=[].concat((ctx&&ctx.shopWords)||[],list||[]).map(x=>typeof x==='object'?String(x.id):String(x));
  const want=ids0.filter((id,i)=>POOL.indexOf(id)>=0&&ids0.indexOf(id)===i);
  const known=new Set((ctx&&ctx.known||[]).map(String));
  const ids=want.concat(shuffle(POOL.filter(f=>want.indexOf(f)<0&&known.has(f))),shuffle(POOL.filter(f=>want.indexOf(f)<0&&!known.has(f)))).filter((x,i,a)=>a.indexOf(x)===i).slice(0,this.n);
  const ws=ids.map(mk);if(known.size)ws.forEach(w=>{w.isNew=!known.has(w.id)});return ws;};
 g.init=function(rt){this.rt=rt;const n=rt.words.length,cols=n/2,x0=Math.round((W-cols*(CW+6)+6)/2);
  this.cards=shuffle(rt.words).map((w,i)=>({w,x:x0+(i%cols)*(CW+6),y:58+Math.floor(i/cols)*(CH+8),up:0,flip:0,gone:0,shake:0}));
  this.cols=cols;this.sel=0;this.call=null;this.wait=0.6;this.peek=0;this.say='';this.sayT=0;this.wuHop=0;this.pile=0;this.won=[];this.auto={seen:{}};};
 g.drawHelp=function(c,t){const w=this.rt.words[0];frame(c,104,64,22,28,'#3d6895');frame(c,134,64,22,28,'#fdf8ec');drawIcon(c,w,139,68,1);wtxt(c,w.t,145,86,K,7);
  keycap(c,166,70,'E',false,false,t);txt(c,'?',190,78,K,11);};
 g.begin=function(){/* a look at every card first, then they are turned over */this.peek=[0,4.5,4,3.5][this.level];this.cards.forEach(k=>{k.up=1;k.flip=0.15;});this.wait=0;this.talk('Look carefully!',this.peek);
  this.cards.forEach((k,i)=>{if(Math.random()<0.75)this.auto.seen[k.w.id]=i;});};
 g.line=function(w){return pick(['Where is the '+w.t+'?','Can you find the '+w.t+'?','Find me the '+w.t+'.']);};
 g.onHear=function(){if(this.call)this.rt.say(this.call.said,this.rt.dir.slow);};
 g.talk=function(s,t){this.say=s;this.sayT=t||1.4;};
 g.onHint=function(){const cl=this.call;if(!cl)return;this.rt.hint();const k=this.cards.find(k=>k.w.id===cl.word.id);if(k)k.shake=1.2;};
 g.onDir=function(d){if(this.rt.isAuto())return;const n=this.cards.length,c=this.cols;let s=this.sel;
  if(d==='left'&&s%c>0)s--;if(d==='right'&&s%c<c-1)s++;if(d==='up'&&s>=c)s-=c;if(d==='down'&&s+c<n)s+=c;if(s!==this.sel){this.sel=s;Sound.pop();}};
 /* a tap on a card turns that card over */
 g.onTap=function(x,y){const i=this.cards.findIndex(k=>!(k.gone>0)&&x>=k.x&&x<k.x+CW&&y>=k.y&&y<k.y+CH);if(i<0)return false;if(i!==this.sel){this.sel=i;}this.onAct();return true;};
 g.newCall=function(t){const lv=this.level,tl=[0,14,12,12][lv];this.call={word:t.word,t:tl,max:tl,wrong:0,show:0};this.call.said=this.line(t.word);this.wuHop=0.3;this.rt.say(this.call.said,t.slow||this.rt.dir.slow);};
 g.onAct=function(){const rt=this.rt,cl=this.call,k=this.cards[this.sel];if(!cl||!k||k.up||k.flip>0)return;
  k.up=1;k.flip=0.15;Sound.pick();this.auto.seen[k.w.id]=this.sel;
  if(k.w.id===cl.word.id){k.back=1.0;this.won.push({w:k.w,x:k.x,y:k.y,t:0});rt.fxRight(k.x+CW/2,k.y,rt.turn.missed?0:1);if(rt.turn.special)rt.fxHearts(k.x+CW/2,k.y-10);this.talk(pick(['Yes, that one!','Well done!','Good memory!']));rt.say(k.w);rt.endTurn();this.call=null;this.wait=1.1;}
  else{k.back=1.0;cl.wrong++;rt.say(k.w);if(cl.wrong>=(this.level<3?3:2)&&!rt.turn.missed){rt.markMiss();rt.fxWrong(k.x+CW/2,k.y);cl.show=2;}else Sound.boing();}};
 g.update=function(dt){
  const rt=this.rt,lv=this.level;if(this.sayT>0)this.sayT-=dt;if(this.wuHop>0)this.wuHop-=dt;
  for(const k of this.cards){if(k.flip>0)k.flip-=dt;if(k.shake>0)k.shake-=dt;
   if(k.back>0){k.back-=dt;if(k.back<=0){k.up=0;k.flip=0.15;}}
  }
  /* the copy of a won card flies to her pile */
  for(const f of this.won){f.t+=dt;if(f.t>=0.6&&!f.done){f.done=true;this.pile++;Sound.pop&&Sound.pop();}}this.won=this.won.filter(f=>f.t<0.6);
  if(this.peek>0){this.peek-=dt;if(this.peek<=0)this.cards.forEach(k=>{k.up=0;k.flip=0.15;});return;}
  const cl=this.call;
  if(!cl){this.wait-=dt;if(this.wait<=0&&!this.cards.some(k=>k.back>0)){const t=rt.nextTurn();if(t){/* the called card is always on the table */
     if(!this.cards.some(k=>k.w.id===t.word.id)){const k=pick(this.cards.filter(k=>!k.up));if(k){delete this.auto.seen[k.w.id];k.w=t.word;}}this.newCall(t);}}}
  else{if(cl.show>0)cl.show-=dt;if(!rt.turn.demo){cl.t-=dt*(rt.dir.slow?0.75:1);if(cl.t<=0){rt.markMiss();Sound.wrong();const k=this.cards.find(k=>k.w.id===cl.word.id);if(k){k.up=1;k.back=1.2;}this.talk('It was this one!',1.4);rt.endTurn();this.call=null;this.wait=1.4;}}}
  if(rt.isAuto())this.autopilot(dt);
 };
 /* a player with a fair memory: goes to a card she has seen, else tries one she hasn't */
 g.autopilot=function(dt){const rt=this.rt,cl=this.call,A=this.auto;if(!cl||this.cards.some(k=>k.back>0))return;
  A.t=(A.t||0)-dt;if(A.t>0)return;A.t=rt.turn.demo?0.5:0.3;
  let goal=A.seen[cl.word.id];if(goal!=null&&this.cards[goal].w.id!==cl.word.id)goal=null;
  if(goal==null||(rt.auto&&rt.err&&Math.random()<rt.err)){const unseen=this.cards.map((k,i)=>i).filter(i=>!this.cards[i].up&&A.seen[this.cards[i].w.id]!==i);goal=unseen.length?pick(unseen):this.cards.findIndex(k=>k.w.id===cl.word.id);}
  const c=this.cols,s=this.sel;if(s===goal){this.onAct();return;}
  if(goal%c<s%c)this.sel--;else if(goal%c>s%c)this.sel++;else if(goal<s)this.sel-=c;else this.sel+=c;};
 g.draw=function(c,t){
  const rt=this.rt,lv=this.level,cl=this.call,turn=rt.turn;
  /* Banyan Square: plaza stones, the tree's shade, the stone table */
  if(this.skin==='clinic'&&clinicPic()){c.imageSmoothingEnabled=false;c.drawImage(clinicPic(),0,0,W,H);}
  else if(this.skin==='clinic'){/* the clinic: pale tiles, a blue stripe, the red cross, a body chart on the wall */
   R(c,0,0,W,H,'#eef3f6');for(let y=0;y<H;y+=10)for(let x=0;x<W;x+=10)R(c,x,y,1,10,'#dde6ec');R(c,0,30,W,4,'#4f7cc9');
   frame(c,6,64,22,22,'#fff');R(c,14,68,6,14,'#d2483c');R(c,10,72,14,6,'#d2483c');
   frame(c,4,96,26,44,'#fdf8ec');R(c,15,100,5,5,'#e8c4a0');R(c,14,106,7,13,'#4f7cc9');R(c,11,106,2,10,'#e8c4a0');R(c,22,106,2,10,'#e8c4a0');R(c,14,119,3,15,'#3a3f4a');R(c,18,119,3,15,'#3a3f4a');}
  else if(this.skin==='barber'){/* the barber: checked floor, a long mirror, the striped pole */
   for(let y=0;y<H;y+=10)for(let x=0;x<W;x+=10)R(c,x,y,10,10,((x+y)/10)%2?'#f4f1ea':'#3a3f4a');R(c,0,0,W,36,'#e6dccb');R(c,0,36,W,2,K);
   frame(c,60,4,140,26,'#cfe6f0');c.globalAlpha=0.5;R(c,70,8,4,18,'#fff');R(c,150,8,3,18,'#fff');c.globalAlpha=1;
   R(c,10,60,12,44,K);R(c,11,61,10,42,'#fff');for(let i=0;i<7;i++){R(c,11,62+i*6,10,3,i%2?'#4f7cc9':'#d2483c');}R(c,8,58,16,3,'#c9ced6');R(c,8,103,16,3,'#c9ced6');}
  else if(MiniGames.lib.paint(c,'assets/world/bg-pairs.png')){/* Francis-style Banyan Square from the art thread */}
  else{
  R(c,0,0,W,H,'#d9cfbd');for(let y=0;y<H;y+=12)for(let x=(y/12)%2?0:12;x<W;x+=24){R(c,x,y,23,11,'#e3dac8');}
  c.globalAlpha=0.18;c.fillStyle='#2e5a3a';c.beginPath();c.ellipse(70,20,110,40,0,0,7);c.fill();c.globalAlpha=1;
  R(c,0,0,W,10,'#3f8a52');for(let x=0;x<W;x+=14){c.fillStyle='#57a865';c.beginPath();c.arc(x+7,9,8,0,7);c.fill();}}
  const tx=Math.min(...this.cards.map(k=>k.x))-10,tw=this.cols*(CW+6)+14;{const cl=this.skin==='clinic';frame(c,tx,48,tw,2*(CH+8)+12,cl?'#cfe0d6':'#a8a398',cl?'#5d7f73':'#5f5b54');R(c,tx+2,50,tw-4,2,cl?'#e6f0ea':'#bfbab0');}
  /* Mr Wu behind the table, his tea, and her pile of won cards */
  const wh=hopY(this.wuHop);const onPaint=this.skin==='square'&&MiniGames.lib.pic('assets/world/bg-pairs.png');
  /* on the painting he stands in front of the banyan's stone ring, not inside the trunk */
  person(c,onPaint?30:24,onPaint?107:46,SKIN[this.skin].who,wh,false,true);
  const px=W-84,py=14;R(c,px-16,py+20,9,8,K);R(c,px-15,py+21,7,6,'#f4efe2');R(c,px-14,py+22,5,2,'#a8743a');R(c,px-8,py+22,2,3,K);
  frame(c,px,py,22,28,'#3d6895');for(let i=0;i<Math.min(this.pile,5);i++)R(c,px+1,py-1-i*2,20,2,'#2c4f78');txt(c,String(this.pile),px+11,py+14,'#fff',9);
  /* the cards */
  this.cards.forEach((k,i)=>{const sx=k.x+(k.shake>0?(Math.floor(k.shake*30)%2?1:-1):0),squash=k.flip>0?Math.max(2,Math.round(CW*Math.abs(1-k.flip/0.075))):CW,off=(CW-squash)/2,y=k.y-(k.gone>0?Math.round((0.7-k.gone)*30):0);
   if(k.gone>0)c.globalAlpha=Math.max(0,k.gone/0.7);
   if(!k.up||k.flip>0.075){frame(c,sx+off,y,squash,CH,'#3d6895');if(squash>10){R(c,sx+off+3,y+3,squash-6,CH-6,'#2c4f78');R(c,sx+CW/2-3,y+CH/2-3,6,6,'#f2c230');}}
   else{frame(c,sx,y,CW,CH,'#fdf8ec');if(lv<3)drawIcon(c,k.w,sx+5,y+4,2);const fs=k.w.t.length>7?7:8;wtxt(c,k.w.t,sx+CW/2,lv<3?y+36:y+CH/2,K,lv<3?fs:9);}
   c.globalAlpha=1;
   if(i===this.sel&&!rt.isAuto())glow(c,sx,y,CW,CH,t);
   if(cl&&cl.show>0&&k.w.id===cl.word.id&&!k.up)glow(c,sx,y,CW,CH,t*2);});
  /* won cards flying to her pile (top right) */
  for(const f of this.won){const e=Math.min(1,f.t/0.6),x=f.x+(W-84-f.x)*e,y=f.y+(14-f.y)*e-Math.sin(e*Math.PI)*16;c.globalAlpha=1-e*0.3;frame(c,x,y,CW*(1-e*0.35),CH*(1-e*0.35),'#fdf8ec');c.globalAlpha=1;}
  /* the call */
  if(cl&&turn){const showText=lv===1||turn.text||turn.demo||cl.show>0||turn.hint,showPic=turn.hint||cl.show>0,lab=cl.said,bw=(showText?Math.ceil(txtW(c,lab,9,true))+14:40)+(showPic?26:0),bx=44,by=16;
   frame(c,bx,by,bw,24,'#fff');R(c,bx-3,by+14,4,3,K);R(c,bx-1,by+15,2,1,'#fff');
   if(showPic)drawIcon(c,cl.word,bx+4,by+0,2);
   if(showText)wtxt(c,lab,bx+(showPic?26:0)+(bw-(showPic?26:0))/2,by+12,K,9);else listenIcon(c,bx+8,by+3,rt.speaking>0,rt.t);
   rt.bubbles[showPic?'pic':showText?'text':'listen']=(rt.bubbles[showPic?'pic':showText?'text':'listen']|0)+1;
   if(!turn.demo){const f=Math.max(0,cl.t/cl.max),col=f>0.5?'#2f8f73':f>0.25?'#f2b632':'#d2483c',bl=Math.max(20,Math.min(54,W-104-(bx+bw+4)));R(c,bx+bw+4,by+9,bl,6,K);R(c,bx+bw+5,by+10,Math.round((bl-2)*f),4,col);}
   if(!rt.isAuto()){const k=this.cards[this.sel];if(k)keycap(c,k.x+CW-6,k.y-8,'E',false,false,t);}}
  if(this.sayT>0&&this.say){const sw=Math.min(200,txtW(c,this.say,9,true)+14);frame(c,W/2-sw/2,165,sw,13,'#fff8d6');wtxt(c,this.say,W/2,171.5,K,9);}
 };
 return g;
});
})();
