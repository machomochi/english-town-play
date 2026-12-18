/* EnglishTown mini-game: Stock the Shelf (May's mini-mart; the same job at Lumi's clothes shop and Mrs Yip's tailor).
   A box comes in on the counter. She picks it up (E), hears what is inside ("Here is the apple box."), walks to the
   shelf with that picture and puts it away (E). The wrong shelf is an English mistake and costs a heart (once per box);
   the right shelf then lights up. Shelves never move during a round.
   On the rulebook (plans/minigame-rulebook.md): the runner gives the clock, hearts, speed, levels and coins.
   Levels: 1 the box's label is written (the shelves are the pictures), 4 shelves; 2 written in the first half of the round,
   5 shelves; 3 no label, she only hears it, 6 shelves. Words come from the curriculum by kind (takes): food and fruit at
   the mart, clothes at Lumi and the tailor. Moved out of minigames.js (it was half of the old CounterGame). Needs minigames.js loaded first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register)return;
const {W,H,K,R,txt,wtxt,txtW,frame,glow,rnd,pick,drawIcon,person,hopY,heart,keycap,Sound,PAL,listenIcon,moveToward,walkOf,pic}=MiniGames.lib;

/* the mini-mart painted by Francis (his PR ab7fa5b, arcade-v1.png), baked to the game's size with our shelf, floor and counter rows */
let shopImg=null;
function shopPic(){if(!shopImg){shopImg=new Image();shopImg.onerror=()=>{shopImg.bad=1;};shopImg.src='assets/world/shelf-shop.png';}return shopImg.complete&&shopImg.naturalWidth&&!shopImg.bad?shopImg:null;}
/* a clothes shop or the tailor when the words are clothes; the code-drawn mart when the painting is missing */
function shopBack(c,t,bq){
 if(!bq){R(c,0,0,W,58,'#fff3e0');R(c,0,0,W,6,'#f28c28');for(let x=6;x<W;x+=40)R(c,x,7,24,1,'#f6d9b0');}
 else if(bq==='tailor'){R(c,0,0,W,58,'#efe3cf');for(let y=8;y<56;y+=8)R(c,0,y,W,1,'#e2d3ba');R(c,0,0,W,5,'#6b4f8a');}
 else{R(c,0,0,W,58,'#fbe3ea');for(let x=0;x<W;x+=12)R(c,x,0,6,58,'#f7d5df');R(c,0,0,W,5,'#c2557a');}
 R(c,0,56,W,2,K);
 if(!bq){/* fridge with drinks */R(c,2,6,26,50,K);R(c,3,7,24,48,'#dfe7ee');R(c,5,9,20,44,'#bfe3f2');
  for(let r=0;r<3;r++){R(c,5,22+r*13,20,1,'#8a9aa8');for(let i=0;i<4;i++){const col=['#e84a5f','#f2b632','#4f7cc9','#2f8f73'][(i+r)%4];R(c,6+i*5,15+r*13,3,7,col);R(c,6+i*5,14+r*13,3,1,'#fff');}}
  c.globalAlpha=0.35;R(c,7,10,3,40,'#fff');c.globalAlpha=1;}
 else if(bq==='tailor'){/* rolls of cloth on a rack */R(c,2,8,26,48,K);R(c,3,9,24,46,'#a8743f');
  ['#d2483c','#4f7cc9','#f2b632','#2f8f73','#c2557a','#ece6da'].forEach((col,i)=>{const ry=11+i*7;R(c,4,ry,22,6,K);R(c,5,ry+1,20,4,col);R(c,5,ry+1,20,1,'rgba(255,255,255,0.35)');});}
 else{/* mirror */R(c,4,6,22,48,K);R(c,5,7,20,46,'#d9b46a');R(c,7,9,16,42,'#cfe6f0');c.globalAlpha=0.5;R(c,9,11,3,30,'#fff');c.globalAlpha=1;}
 /* her floor */
 for(let y=58;y<108;y+=8)for(let x=0;x<W;x+=8)R(c,x,y,8,8,((x>>3)+(y>>3))%2?(bq?'#d9b48c':'#eef1f4'):(bq?'#cfa67c':'#dfe4ea'));
}
function shopFront(c,t,bq){
 /* customer side */
 for(let y=124;y<H;y+=8)for(let x=0;x<W;x+=8)R(c,x,y,8,8,((x>>3)+((y-124)>>3))%2?(bq?'#f3e6d8':'#d3dbe3'):(bq?'#e6d2bf':'#c7d0d9'));
 R(c,0,124,W,2,bq?'#c9a88a':'#a9b4bf');
 /* till on the counter */
 const tx=W-34;R(c,tx,95,24,14,K);R(c,tx+1,96,22,12,'#3a3f4a');R(c,tx+3,97,11,5,'#9fe0b8');R(c,tx+16,98,5,2,'#ffd43b');R(c,tx+3,103,18,3,'#5a606c');
 /* shop sign on the counter front */
 const lab=bq==='tailor'?'TAILOR':bq?'CLOTHES':'MART',sw=bq?48:36,sx=8;R(c,sx,110,sw,13,K);R(c,sx+1,111,sw-2,11,bq==='tailor'?'#6b4f8a':bq?'#c2557a':'#f28c28');txt(c,lab,sx+sw/2,116.5,'#fff',9);
 if(bq==='tailor'){/* a sewing machine on the counter, and a dress form by the door */const mx=W-70;R(c,mx,98,22,11,K);R(c,mx+1,99,20,9,'#2b2b2b');R(c,mx+14,92,6,8,K);R(c,mx+15,93,4,6,'#3a3f4a');R(c,mx+2,104,12,2,'#c9a46a');R(c,mx+16,100,1,6,'#c9ced6');
  R(c,W-24,140,14,20,K);R(c,W-23,141,12,18,'#e8d2b0');R(c,W-22,143,10,2,'#d2483c');R(c,W-18,160,2,14,'#555');R(c,W-24,174,14,2,'#555');}
 if(!bq){/* stacked baskets */for(let i=0;i<3;i++){const by=168-i*4;R(c,W-26,by,20,8,K);R(c,W-25,by+1,18,6,'#d2483c');R(c,W-23,by+2,14,1,'#f28c78');}}
 else if(bq!=='tailor'){/* clothes rail */R(c,W-36,138,32,2,'#555');R(c,W-36,138,2,40,'#555');R(c,W-6,138,2,40,'#555');R(c,W-38,176,36,2,'#555');
  ['#4f7cc9','#e84a5f','#f2b632','#2f8f73'].forEach((col,i)=>{const hx=W-32+i*7;R(c,hx+2,140,1,3,'#333');R(c,hx,143,6,14,K);R(c,hx+1,144,4,12,col);});}
}

MiniGames.titles.shelf='Stock the Shelf';
MiniGames.register('shelf',function(){
 const g={rulebook:true,clock:[0,16,15,14],cfg:{warm:2,rush:8},minWords:4,maxWords:6,title:'STOCK THE SHELF'};
 const CLOTHES_SHOP={tailor:1,lumi:1,clothes:1,boutique:1};
 g.makeWords=function(list,ctx,opts){
  const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.cfg={warm:2,rush:[0,15,17,19][lv]};
  const pl=ctx&&ctx.place,clothes=!!CLOTHES_SHOP[pl]||((ctx&&ctx.shopWords)||[]).some(x=>{const D=window.DATA&&DATA.WORDS,w=D&&D[String(x&&x.id||x)];return w&&w.group==='clothes';});
  this.boutique=pl==='tailor'?'tailor':clothes?'boutique':null;
  if(!this.boutique){this.voice='may';this.card={art:'clerk',face:'assets/characters/spring-clerk.png',host:'May',goal:'Listen. Put it on the right shelf.'};}
  else this.card={host:pl==='tailor'?'Mrs Yip':'Coco',goal:'Listen. Put it on the right shelf.'};
  return MiniGames.lib.takeWords(list,ctx,{takes:clothes?['clothes']:['food','fruit','vegetable'],n:lv+3});};
 g.init=function(rt){
  this.rt=rt;const ws=rt.words,n=ws.length,L=70,Rt=264,sp=(Rt-L)/n; /* between the hearts and keys (left) and the jar and counter (right) */
  if(!this.boutique)shopPic();
  this.st=ws.map((w,i)=>({w,x:Math.round(L+sp*(i+0.5)),stock:0,hop:0,shake:0}));
  this.p={x:140,y:92,face:1,step:0,hop:0,carry:null};
  this.box=null;this.wait=0.5;this.glowId=null;this.autoT=0;this.bf=null;
 };
 g.drawHelp=function(c,t){const w=this.rt.words[0];
  frame(c,92,74,26,18,'#e9c58f');txt(c,'→',138,82,K);person(c,160,96,PAL.me,0);txt(c,'→',182,82,K);frame(c,200,62,28,30,'#c9a46a');drawIcon(c,w,202,64,2);
  ['W','A','S','D'].forEach((k,i)=>keycap(c,74+i*16,100,k,false,false,t));keycap(c,232,100,'E',false,false,t);};
 g.line=function(w){return pick(['Here is the '+w.t+' box.','This is the '+w.t+' box.','Can you put the '+w.t+' box away?']);};
 g.stationNear=function(){const p=this.p;if(p.y>90)return null;let best=null,bd=17;for(const s of this.st){const d=Math.abs(s.x-p.x);if(d<bd){bd=d;best=s;}}return best;};
 g.counterNear=function(){const p=this.p;if(p.y<100)return false;const tx=this.box&&this.box.x;return tx!=null&&Math.abs(tx-p.x)<18;};
 g.targetStation=function(){const w=this.rt.turn&&this.rt.turn.word;return w&&this.st.find(s=>s.w.id===w.id);};
 g.begin=function(){this.wait=0.3;};
 g.onHear=function(){const t=this.rt.turn;if(t&&(this.box||this.p.carry))this.rt.say(t.said||t.word,this.rt.dir.slow);};
 g.onAct=function(){
  const rt=this.rt,p=this.p,turn=rt.turn;if(!turn)return;
  const s=this.stationNear();
  if(!p.carry&&this.box&&this.box.state==='wait'&&this.counterNear()){p.carry=this.box.word;this.box=null;p.hop=0.3;Sound.pick();return;}
  if(p.carry&&s){
   if(s.w.id===turn.word.id){s.stock++;s.hop=0.3;Sound.place();rt.fxRight(s.x,34);if(turn.special)rt.fxHearts(s.x,30);
    p.carry=null;this.glowId=null;rt.endTurn();this.wait=0.6/Math.max(0.6,rt.speed());if(this.bf)this.bf.state='out';}
   else{rt.fxWrong(s.x,34);rt.markMiss();s.shake=0.3;this.glowId=turn.word.id;}}
 };
 /* time up (the runner's clock): the right shelf lights up, the box goes back to the van, and the next box comes */
 g.onTimeUp=function(turn){const rt=this.rt;this.glowId=turn.word.id;this.glowT=1.4;this.p.carry=null;this.box=null;if(this.bf)this.bf.state='out';rt.endTurn(turn);this.wait=1.4;};
 g.update=function(dt){
  const rt=this.rt,p=this.p,turn=rt.turn,sp=rt.speed();
  if(p.hop>0)p.hop-=dt;for(const s of this.st){if(s.hop>0)s.hop-=dt;if(s.shake>0)s.shake-=dt;}
  if(this.glowT>0&&(this.glowT-=dt)<=0)this.glowId=null;
  /* the next box rolls in along the counter: faster as the round speeds up (rulebook 5) */
  if(!this.box&&!p.carry&&(!turn||turn.done)){this.wait-=dt;if(this.wait<=0){const t=rt.nextTurn();if(t){let tx,n=0;do{tx=rnd(40,226);}while(Math.abs(tx-p.x)<40&&++n<20); /* never on the till or the basket at the right end of the counter (Daniel, 18 Dec: a box sat on the till) */
    this.box={word:t.word,x:332,tx:Math.round(tx),state:'in'};t.said=this.line(t.word);rt.say(t.said,t.slow||rt.dir.slow);
    if(t.special){this.bf={x:-12,tx:Math.round(tx)+22,state:'in',hop:0};rt.caption('♥',1.5);}
    if(t.demo)this.glowId=t.word.id;}}}
  if(this.box&&this.box.state==='in'){const b=this.box,d=b.tx-b.x;b.x+=Math.sign(d)*Math.min(Math.abs(d),110*dt*sp);if(Math.abs(d)<1){b.state='wait';Sound.place();}}
  if(this.bf){const f=this.bf;if(f.state==='in'){const d=f.tx-f.x;f.x+=Math.sign(d)*Math.min(Math.abs(d),70*dt);if(Math.abs(d)<1)f.state='wait';}else if(f.state==='out'){f.x-=80*dt;if(f.x<-14)this.bf=null;}}
  if(rt.isAuto())this.autopilot(dt);
  else{let dx=(rt.held('right')?1:0)-(rt.held('left')?1:0),dy=(rt.held('down')?1:0)-(rt.held('up')?1:0);
   if(dx&&dy){dx*=0.707;dy*=0.707;}const v=90*dt;p.x+=dx*v;p.y+=dy*v;if(dx)p.face=dx<0?-1:1;if(dx||dy)p.step+=dt*8;}
  p.x=Math.max(12,Math.min(308,p.x));p.y=Math.max(84,Math.min(107,p.y));
 };
 g.autopilot=function(dt){
  const rt=this.rt,p=this.p,turn=rt.turn;if(!turn||turn.done)return;
  this.autoT-=dt;if(this.autoT>0)return;
  const wrongPick=()=>{if(rt.auto&&rt.err&&!turn.demo&&!turn.missed&&Math.random()<rt.err){const o=this.st.filter(s=>s.w.id!==turn.word.id);return o.length?pick(o):null;}return null;};
  let goal=null;
  if(!p.carry){if(!this.box||this.box.state!=='wait')return;goal={x:this.box.x,y:105};}
  else{if(!this.autoStation)this.autoStation=wrongPick()||this.targetStation();goal={x:this.autoStation.x,y:86};}
  if(moveToward(p,goal.x,goal.y,turn.demo?60:90,dt)){this.autoT=turn.demo?0.45:0.25;const had=p.carry;this.onAct();if(had)this.autoStation=null;}
 };
 g.draw=function(c,t){
  const rt=this.rt,p=this.p,turn=rt.turn,lv=this.level;
  const painted=!this.boutique&&shopPic();
  if(painted)c.drawImage(painted,0,0,W,H); /* Francis's painted shop (Daniel 16 Dec) */
  else shopBack(c,t,this.boutique);
  /* the shelves: each shows its picture (the box is the word or the voice, never like with like) */
  for(const s of this.st){const sx=s.x+(s.shake>0?(Math.floor(s.shake*40)%2?1:-1):0),hy=hopY(s.hop);
   /* below the clock and the caption (rulebook 11) */
   frame(c,sx-14,32,28,38,this.boutique?'#e8d2b0':'#c9a46a');R(c,sx-13,57,26,2,'#8a5a32');
   drawIcon(c,s.w,sx-12,33-hy,2);
   for(let i=0;i<Math.min(s.stock,2);i++)drawIcon(c,s.w,sx-12+i*12,58,1);
   if(this.glowId===s.w.id)glow(c,sx-14,32,28,38,t);}
  if(!painted){R(c,0,108,W,16,K);R(c,0,109,W,4,'#f6c08a');R(c,0,113,W,10,'#e0a060');shopFront(c,t,this.boutique);}
  /* her (behind the counter), with the box she carries */
  person(c,p.x,p.y,PAL.me,hopY(p.hop),p.face<0,true,walkOf(p));
  /* The box (Daniel's playtest, 18 Dec: "a tomato box with a sign that says tomato"): a cardboard box with a paper sign
     on its front, the word written on the sign while rt.written(turn) says so, else the ear (level 3: she only hears it).
     The sign shows the word, never the picture: the shelves are the pictures, so a picture on the box would make it a
     matching game with no English in it. The painted box (assets/world/shelf-box.png, tools/cut_shop_props.py) when it
     is there (PAINTED_BOX, set once the picture is in the folder); drawn here until then. A word too long for the sign
     gets a label above the box, as before. */
  const PAINTED_BOX=false;
  const BW=44,BH=28,boxAt=(w,cx,by)=>{const x=Math.round(cx-BW/2),y=Math.round(by),im=PAINTED_BOX&&pic('assets/world/shelf-box.png');
   if(im){c.imageSmoothingEnabled=false;c.drawImage(im,x,y,BW,BH);}
   else{frame(c,x,y,BW,BH,'#d9a866');R(c,x+1,y+1,BW-2,4,'#e9c58f');R(c,x+BW/2-1,y+1,2,BH-2,'#c79a5a');frame(c,x+4,y+9,BW-8,14,'#fdf8ec');}
   const sx=x+4,sw=BW-8,sy=y+9,sh=14,cy0=sy+sh/2;
   if(turn&&rt.written(turn)){const size=9;/* never smaller than 9 (rulebook 11) */
    if(txtW(c,w.t,size,true)<=sw-2){if(im){R(c,sx,sy,sw,sh,'#fdf8ec');}wtxt(c,w.t,cx,cy0+0.5,K,size);}
    else{const lw=Math.ceil(txtW(c,w.t,10,true))+10,lx=Math.max(2,Math.min(W-2-lw,cx-lw/2));frame(c,lx,y-17,lw,15,'#fdf8ec');wtxt(c,w.t,lx+lw/2,y-9.5,K,10);}
    rt.bubbles.text=(rt.bubbles.text|0)+1;}
   else{if(im){R(c,sx,sy,sw,sh,'#fdf8ec');}listenIcon(c,cx-9,sy+1,rt.speaking>0,rt.t);rt.bubbles.listen=(rt.bubbles.listen|0)+1;}};
  if(p.carry){boxAt(p.carry,p.x,p.y-59-hopY(p.hop));}
  if(this.bf){person(c,this.bf.x,170,PAL.bf,0,false,true);heart(c,this.bf.x-3,134);}
  if(this.box){const b=this.box;boxAt(b.word,b.x,84);
   if(turn&&turn.special)heart(c,b.x+14,124);
   if(b.state==='wait'&&this.counterNear()&&!rt.isAuto())keycap(c,b.x+24,86,'E',false,true,t);}
  if(p.carry&&!rt.isAuto()){const s=this.stationNear();if(s)keycap(c,s.x+16,46,'E',false,true,t);}
 };
 /* every line May can say, for the voice builder (tools/minigame-lines.js): the corner shop's goods (the boutique boxes have no recorded voice yet) */
 g.allLines=function(D){const out=[];Object.values(D||{}).forEach(w=>{if(['food','fruit','vegetable'].includes(w.group)&&(w.month||1)<=2)['Here is the '+w.t+' box.','This is the '+w.t+' box.','Can you put the '+w.t+' box away?'].forEach(s=>out.push(['may',s]));});return out;};
 return g;
});
})();
