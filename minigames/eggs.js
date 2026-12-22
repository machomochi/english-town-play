/* EnglishTown mini-game: Farm Basket (Riverside Farm, the farm hand job).
   Farmer Jo asks for a number of one thing: "Three eggs, please!" Eggs roll out of the hen house, fruit drops
   from the trees. She catches only what Jo asked for, counts it in her basket and hands it over with E.
   Handing over too few or too many costs a heart (once per order); so does the runner's clock running out.
   A wrong fruit bounces out of the basket: a slip of the hand, so it costs time and the coin, never a heart.
   Teaches numbers (one to six) with egg and fruit words. On the rulebook (plans/mini-games/minigame-rulebook.md):
   level 1 Jo's order is written (words, never the picture: the falling things are the pictures), level 2 written in the
   first half of the round only, level 3 voice only and the number is the second thing to listen for.
   Fruit comes from the curriculum (takes: fruit). Needs minigames.js loaded first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register)return;
const {W,H,K,R,txt,wtxt,txtW,frame,glow,rnd,pick,shuffle,drawIcon,person,hopY,keycap,Sound,PAL,listenIcon,Px,walkOf}=MiniGames.lib;
const NUM=['zero','one','two','three','four','five','six'];
const plural=MiniGames.lib.plural;
const JO={k:K,h:'#5e3a24',s:'#e8b88a',p:'#3f8a52',b:'#3d4f6e',sheet:'waiter'};

MiniGames.titles.eggs='Farm Basket';
MiniGames.lib.pic('assets/world/bg-eggs.png'); /* start loading the painting with the page, so init() knows where the nests and trees are */
MiniGames.register('eggs',function(){
 const g={voice:'jo',rulebook:true,clock:[0,18,26,32],cfg:{warm:2,rush:7},minWords:3,maxWords:5,title:'FARM BASKET',card:{host:'Farmer Jo',goal:'Catch what Jo asks for. Count it.'},hintKey:true};
 const TRAY=142,GROUND=170;
 /* egg always; fruit she has met first, then any farm fruit */
 g.makeWords=function(list,ctx,opts){
  const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.cfg={warm:2,rush:[0,12,12,13][lv]};
  /* the hens' eggs, and fruit from the curriculum (3, 4 or 5 kinds to choose between) */
  const L=MiniGames.lib,egg=L.takeWords(['egg'],{},{takes:['food'],only:w=>w.id==='egg',n:1}),known=new Set((ctx&&ctx.known||[]).map(String));
  const ws=egg.concat(L.takeWords(list,ctx,{takes:['fruit'],n:lv+1}));
  if(known.size)ws.forEach(w=>{w.isNew=!known.has(w.id)});else ws.forEach((w,i)=>{w.isNew=i>=ws.length-1});
  return ws;};
 g.init=function(rt){this.rt=rt;this.p={x:120,hop:0,step:0,face:1};this.items=[];this.wave=null;this.wait=0.6;this.spawnT=0;this.since=0;this.joHop=0;this.say='';this.sayT=0;this.splats=[];
  /* where each thing comes from: eggs from the hen house nests, each fruit from its own tree */
  /* with Francis-style painting the nest holes and trees are where the art thread painted them (landed.md); eggs start lower, so they fall slower to keep the same time to catch */
  this.painted=!!MiniGames.lib.pic(BG);const P=this.painted,trees=P?PTREES:[104,148,192,236];this.src={};let i=0;
  for(const w of rt.words){if(w.id==='egg')this.src.egg=P?{xs:PNEST,y:86,egg:true,k:0.4}:{xs:[22,40,58],y:40,egg:true};else{this.src[w.id]={xs:[trees[i%4]-10,trees[i%4],trees[i%4]+10],y:P?40:30,tree:trees[i%4]};i++;}}};
 g.drawHelp=function(c,t){const ws=this.rt.words;wtxt(c,'3',110,74,K,13);drawIcon(c,ws[0],120,66,2);txt(c,'?',152,74,K,11);
  frame(c,170,84,24,10,'#c08a4e');drawIcon(c,ws[0],174,80,1);drawIcon(c,ws[0],182,80,1);keycap(c,200,82,'E',false,false,t);
  keycap(c,96,98,'A',false,false,t);keycap(c,114,98,'D',false,false,t);};
 g.begin=function(){this.wait=0.3;};
 g.line=function(wv){return (NUM[wv.need]||String(wv.need)).replace(/^./,ch=>ch.toUpperCase())+' '+plural(wv.word,wv.need)+', please!';};
 g.onHear=function(){if(this.wave)this.rt.say(this.line(this.wave),this.rt.dir.slow);};
 g.onHint=function(){const wv=this.wave;if(!wv)return;this.rt.hint();wv.show=3;};
 g.talk=function(s,t){this.say=s;this.sayT=t||1.6;};
 g.newWave=function(t){const lv=this.level,lo=[0,1,2,3][lv],hi=[0,3,5,6][lv];
  const need=t.demo?2:Math.max(1,Math.min(6,Math.floor(rnd(lo,hi+1))));
  this.wave={word:t.word,need,got:0,show:0};this.basket=[];this.spawnT=0.5;this.since=0;this.joHop=0.3;this.say='';
  this.rt.say(this.line(this.wave),t.slow||this.rt.dir.slow);};
 g.finish=function(ok){const rt=this.rt,wv=this.wave,p=this.p;
  if(ok){p.hop=0.3;this.joHop=0.3;rt.fxRight(260,TRAY-20);if(rt.turn.special)rt.fxHearts(280,90);this.talk(pick(['Thank you!','Lovely, thanks!','Perfect!']));}
  rt.endTurn();this.wave=null;this.basket=[];this.wait=0.9;
  for(const o of this.items)if(o.state==='fall'){o.state='gone';rt.parts.push(new Px(o.x+12,o.y+12,0,-20,0.2,'#d9d4c7'));}};
 /* E: hand the basket to Jo */
 g.onAct=function(){const rt=this.rt,wv=this.wave;if(!wv||!wv.got)return;
  /* the number is a word she has to understand too (rulebook 10.2) */
  const nid=NUM[wv.need];if(nid&&!rt.turn.demo)rt.test(nid,wv.got===wv.need);
  if(wv.got===wv.need){this.finish(true);return;}
  rt.markMiss();rt.fxWrong(250,TRAY-20);wv.show=2.5;
  if(wv.got<wv.need)this.talk("That's only "+NUM[wv.got]+'. I need '+NUM[wv.need]+'.',2.4);
  else{this.talk("That's too many! I need "+NUM[wv.need]+'.',2.4);wv.got=0;this.basket=[];}
  rt.say(this.say);};
 /* time up (the runner's clock): Jo shows what he wanted, and the next order */
 g.onTimeUp=function(){const wv=this.wave;if(!wv)return this.rt.endTurn();this.talk('Never mind. The hens ate it!',1.6);wv.show=2;this.finish(false);};
 g.update=function(dt){
  const rt=this.rt,p=this.p,sp=rt.speed();
  if(p.hop>0)p.hop-=dt;if(this.joHop>0)this.joHop-=dt;if(this.sayT>0)this.sayT-=dt;
  this.splats=this.splats.filter(s=>(s.t-=dt)>0);
  if(!this.wave){this.wait-=dt;if(this.wait<=0){const t=rt.nextTurn();if(t)this.newWave(t);}}
  const wv=this.wave;
  if(wv){if(wv.show>0)wv.show-=dt;
   this.spawnT-=dt*sp;
   if(this.spawnT<=0){this.spawnT=rnd(0.75,1.05);
    const others=rt.words.filter(w=>w.id!==wv.word.id);const tFalling=this.items.filter(it=>it.state==='fall'&&it.w.id===wv.word.id).length;
    const isT=(tFalling<2&&(this.since>=2||Math.random()<0.5))||!others.length;const w=isT?wv.word:pick(others);this.since=isT?0:this.since+1;
    const s=this.src[w.id];if(s){let x=pick(s.xs)+rnd(-3,3);if(isT&&!rt.isAuto()&&Math.abs(x-p.x)<14)x=pick(s.xs);
     this.items.push({w,x:x-12,y:s.y,vy:(s.egg?rnd(26,32):rnd(30,38))*(s.k||1),state:s.egg?'roll':'fall',rollT:s.egg?0.35:0,egg:!!s.egg});}}}
  for(const it of this.items){
   if(it.state==='roll'){it.rollT-=dt;it.x+=10*dt;if(it.rollT<=0)it.state='fall';continue;}
   if(it.state==='fall'){it.y+=it.vy*sp*dt;
    if(wv&&it.y+24>=TRAY-2&&it.y+24<=TRAY+10&&Math.abs(it.x+12-p.x)<18){
     if(it.w.id===wv.word.id){it.state='gone';wv.got++;this.basket.push(it.w);p.hop=0.2;Sound.pick();
      if(rt.turn.demo&&wv.got>=wv.need)setTimeout(()=>{if(this.wave===wv)this.onAct();},350/rt.timeScale);}
     /* a wrong thing bounces out: a slip of the hand (time and the coin), never a heart; the count at the hand-over is the English part */
     else{it.state='bounce';it.vy=-120;it.vx=(it.x+12<p.x?-1:1)*80;Sound.boing();rt.slip();this.talk("No, not "+plural(it.w,2)+'!',1.4);}}
    if(it.y+24>=GROUND+6){it.state='gone';if(it.egg)this.splats.push({x:it.x+12,t:1.2});else this.splats.push({x:it.x+12,t:0.6,fruit:it.w});}}
   else if(it.state==='bounce'){it.x+=it.vx*dt;it.y+=it.vy*dt;it.vy+=320*dt;if(it.y>H||it.x<-20||it.x>W+20)it.state='gone';}}
  this.items=this.items.filter(it=>it.state!=='gone');
  let dx=0;
  if(rt.isAuto()){if(wv){const wrong=rt.auto&&rt.err&&!rt.turn.missed&&(wv.autoWrong===undefined?(wv.autoWrong=Math.random()<rt.err):wv.autoWrong);
    if(wv.got>=wv.need||(wrong&&wv.got===wv.need-1&&wv.need>1)){if(!rt.turn.demo&&!(this.lockT>0)){this.lockT=0.4;this.onAct();}}
    else{let tgt=null;for(const it of this.items)if(it.state==='fall'&&it.w.id===wv.word.id&&it.y<TRAY)if(!tgt||it.y>tgt.y)tgt=it;
     if(tgt){const d=tgt.x+12-p.x;if(Math.abs(d)>2)dx=Math.sign(d);
      for(const it of this.items)if(it.state==='fall'&&it.w.id!==wv.word.id&&it.y+24>=TRAY-16&&it.y+24<=TRAY+10){const nx=p.x+dx*6;if(Math.abs(it.x+12-nx)<20){dx=Math.abs(it.x+12-p.x)<19?Math.sign(p.x-(it.x+12))||1:0;break;}}}}}
   if(this.lockT>0)this.lockT-=dt;}
  else dx=(rt.held('right')?1:0)-(rt.held('left')?1:0);
  p.x=Math.max(14,Math.min(262,p.x+dx*(rt.turn&&rt.turn.demo?80:125)*dt));if(dx){p.face=dx;p.step+=dt*8;}
 };
 const BG='assets/world/bg-eggs.png',PTREES=[96,174,248,30],PNEST=[19,32,45];
 /* fruit hanging on a painted tree (canopy centre about y 45) */
 function fruitOn(c,x,fruit){if(fruit)for(const [fx,fy] of [[-20,46],[12,28],[20,54],[-4,62],[-22,26]])drawIcon(c,fruit,x+fx-4,fy-4,0.67);}
 function tree(c,x,t,fruit){R(c,x-3,30,6,40,K);R(c,x-2,30,4,40,'#8a5a32');R(c,x-1,30,1,40,'#a8743f');
  c.fillStyle=K;c.beginPath();c.arc(x,24,21,0,7);c.fill();c.fillStyle='#3f8a52';c.beginPath();c.arc(x,24,20,0,7);c.fill();
  c.fillStyle='#57a865';c.beginPath();c.arc(x-6,18,11,0,7);c.fill();c.fillStyle='#6fbd72';c.beginPath();c.arc(x-8,15,5,0,7);c.fill();
  if(fruit)for(const [fx,fy] of [[-12,26],[8,14],[12,30],[-4,34],[-14,12]])drawIcon(c,fruit,x+fx-4,fy-4,0.67);}
 g.draw=function(c,t){
  const rt=this.rt,p=this.p,wv=this.wave,turn=rt.turn;
  /* Francis-style painting (sky, hen house, four trees, fence, grass); the code scene is the fallback */
  if(this.painted&&MiniGames.lib.paint(c,BG)){
   for(const nx of PNEST){const bob=Math.round(Math.sin(t*3+nx)*0.6);R(c,nx-3,93+bob,7,5,K);R(c,nx-2,94+bob,5,4,'#f7f7f5');R(c,nx+1,92+bob,2,2,'#d8343a');R(c,nx+3,95+bob,2,1,'#f2a91a');}
   const tr={};for(const id in this.src)if(this.src[id].tree)tr[this.src[id].tree]=rt.words.find(w=>w.id===id);
   for(const x of PTREES)fruitOn(c,x,tr[x]);
  }else{
  /* morning sky, the hill and the stream behind the farm */
  R(c,0,0,W,62,'#a9d8f0');R(c,0,44,W,18,'#c4e4f2');
  c.fillStyle='#8cc27a';c.beginPath();c.ellipse(250,70,120,26,0,0,7);c.fill();
  for(let x=0;x<W;x+=1){const y=58+Math.round(Math.sin(x/23)*2);R(c,x,y,1,62-y+4,'#7cb86a');}
  R(c,0,62,W,H-62,'#9ccc6a');for(let y=66;y<H;y+=6)for(let x=(y%12)?0:5;x<W;x+=11)R(c,x,y,2,1,'#86b85a');
  /* hen house with three nest holes and the hens */
  R(c,4,22,64,42,K);R(c,5,23,62,40,'#c8443a');for(let x=6;x<66;x+=6)R(c,x,23,1,40,'#a8322c');
  c.fillStyle=K;c.beginPath();c.moveTo(0,24);c.lineTo(36,6);c.lineTo(72,24);c.fill();c.fillStyle='#7a4e2a';c.beginPath();c.moveTo(4,23);c.lineTo(36,8);c.lineTo(68,23);c.fill();
  for(const nx of [22,40,58]){R(c,nx-7,34,14,10,K);R(c,nx-6,35,12,8,'#3a2a1a');R(c,nx-6,41,12,2,'#e8c86a');
   const bob=Math.round(Math.sin(t*3+nx)*0.6);R(c,nx-4,35+bob,9,6,K);R(c,nx-3,36+bob,7,5,'#f7f7f5');R(c,nx+3,35+bob,2,2,'#d8343a');R(c,nx+4,37+bob,2,1,'#f2a91a');}
  txt(c,'HENS',36,56,'#fff',9);
  /* the fruit trees: each tree shows the fruit it drops */
  const tr={};for(const id in this.src)if(this.src[id].tree)tr[this.src[id].tree]=rt.words.find(w=>w.id===id);
  for(const x of [104,148,192,236])tree(c,x,t,tr[x]);
  /* fence and the crate by Farmer Jo */
  for(let x=0;x<W;x+=16){R(c,x+2,64,3,12,K);R(c,x+3,65,1,10,'#e8dcc0');}R(c,0,67,W,2,K);R(c,0,72,W,2,K);
  }
  /* Farmer Jo with his straw hat, and his patience */
  const jh=hopY(this.joHop);person(c,292,GROUND+4,JO,jh,true,true);
  R(c,280,GROUND-23-jh,24,3,K);R(c,281,GROUND-22-jh,22,1,'#f2d26a');R(c,286,GROUND-29-jh,12,7,K);R(c,287,GROUND-28-jh,10,6,'#f2d26a');R(c,287,GROUND-24-jh,10,1,'#c8443a');
  frame(c,256,GROUND-6,22,14,'#c08a4e');R(c,257,GROUND-2,20,1,'#8a5a32');drawIcon(c,{id:'egg',t:'egg'},260,GROUND-12,1);
  /* what Jo asks for */
  /* never like with like (rulebook 10.3): the order is written, the falling things are pictures; the picture only in Watch, a hint or after a miss */
  if(wv&&turn){const showPic=turn.demo||wv.show>0||turn.hint,showText=showPic||rt.written(turn),
    label=NUM[wv.need]+' '+plural(wv.word,wv.need),bw=showPic?Math.ceil(txtW(c,label,10,true))+56:showText?txtW(c,label,10,true)+16:44,bx=Math.min(W-bw-4,282-bw+8),by=84;
   frame(c,bx,by,bw,30,'#fff');R(c,bx+bw-14,by+29,4,4,K);R(c,bx+bw-13,by+29,2,2,'#fff');
   if(showPic){txt(c,String(wv.need),bx+12,by+15,'#8e1c22',18);drawIcon(c,wv.word,bx+22,by+3,2);wtxt(c,label,bx+48+(bw-56)/2,by+15,K,10);}
   else if(showText)wtxt(c,label,bx+bw/2,by+15,K,10);
   else listenIcon(c,bx+7,by+6,rt.speaking>0,rt.t);
   if(turn.special){R(c,bx+bw-8,by-4,6,5,'#e84a5f');}
   rt.bubbles[showPic?'pic':showText?'text':'listen']=(rt.bubbles[showPic?'pic':showText?'text':'listen']|0)+1;
  }
  if(this.sayT>0&&this.say){const sw=Math.min(200,txtW(c,this.say,9,true)+14);frame(c,286-sw,124,sw,16,'#fff8d6');wtxt(c,this.say,286-sw/2,132,K,9);}
  /* broken eggs and dropped fruit */
  for(const s of this.splats){if(s.fruit){drawIcon(c,s.fruit,s.x-6,GROUND,1);continue;}R(c,s.x-6,GROUND+4,12,3,'#fff');R(c,s.x-3,GROUND+3,6,5,'#fff');R(c,s.x-2,GROUND+4,4,3,'#f2c230');}
  for(const it of this.items)drawIcon(c,it.w,it.x,it.y,2);
  /* her with the basket */
  const hy=hopY(p.hop);person(c,p.x,177,PAL.me,hy,p.face<0,true,walkOf(p));
  R(c,p.x-17,TRAY-hy,34,12,K);R(c,p.x-16,TRAY+1-hy,32,10,'#c08a4e');for(let i=0;i<4;i++)R(c,p.x-16,TRAY+3+i*2-hy,32,1,'#a8743f');R(c,p.x-12,TRAY-8-hy,2,8,K);R(c,p.x+10,TRAY-8-hy,2,8,K);R(c,p.x-12,TRAY-9-hy,24,2,K);
  (this.basket||[]).slice(-6).forEach((w,i)=>drawIcon(c,w,p.x-15+(i%3)*10,TRAY-7-Math.floor(i/3)*5-hy,1));
  if(wv&&wv.got){txt(c,String(wv.got),p.x,TRAY+18-hy,'#fff',9);if(!rt.isAuto())keycap(c,p.x+20,TRAY-6-hy,'E',false,wv.got===wv.need,t);}
 };
 return g;
});
})();
