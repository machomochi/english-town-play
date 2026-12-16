/* EnglishTown mini-game: Storeroom Stack (the corner shop's storeroom, the shelf stocker job).
   Boxes from the delivery van ride along the ceiling rail. She reads the word on the box and drops it (E)
   onto the pile with the same picture. A box dropped off-centre tips over, a box on the wrong pile has to be
   carried off: both cost a heart. Five boxes make a full pile, which goes into the shop for a coin.
   The rail speeds up as the round goes on. Levels (opts.level): 1 the box shows word and picture,
   2 the word only, 3 a blank box: May says what is inside. Needs minigames.js loaded first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register)return;
const {W,H,K,R,txt,wtxt,txtW,frame,glow,rnd,pick,shuffle,drawIcon,person,hopY,keycap,Sound,CUST,listenIcon,Px}=MiniGames.lib;
const GOODS=['apple','banana','orange','rice','noodles','grape','pear','tomato','potato','onion','carrot','corn','lemon','mango'];
const MAY={k:K,h:'#1e1e1e',s:'#f0c9a0',p:'#f28c28',b:'#3d405b',sheet:'clerk'};
const FLOOR=150,BW=24,BH=16,MAXH=5,RAIL=22;
const PL={banana:'bananas',grape:'grapes',tomato:'tomatoes',potato:'potatoes',onion:'onions',carrot:'carrots',apple:'apples',orange:'oranges',pear:'pears',lemon:'lemons',mango:'mangoes'};
const many=w=>PL[w.id]||w.t;

MiniGames.titles.boxes='Storeroom Stack';
MiniGames.register('boxes',function(){
 const g={bossVoice:true,cfg:{warm:2,rush:8},minWords:3,maxWords:4,title:'STOREROOM STACK',card:{host:'Mr Ho',goal:'Drop each box on the right pile.',zh:'把箱子放到对的那一堆。'}};
 g.makeWords=function(list,ctx,opts){
  const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.cfg={warm:2,rush:[0,7,9,11][lv]};
  const D=window.DATA&&DATA.WORDS,mk=id=>{const w=D&&D[id]?Object.assign({},D[id]):{id,t:id,thing:true};w.id=id;w.t=w.t||id;return w};
  const want=(list||[]).map(x=>typeof x==='object'?String(x.id):String(x)).filter(id=>GOODS.indexOf(id)>=0);
  const known=new Set((ctx&&ctx.known||[]).map(String));
  const ids=want.concat(shuffle(GOODS.filter(f=>want.indexOf(f)<0&&known.has(f))),shuffle(GOODS.filter(f=>want.indexOf(f)<0&&!known.has(f)))).slice(0,lv===1?3:4);
  const ws=ids.map(mk);if(known.size)ws.forEach(w=>{w.isNew=!known.has(w.id)});return ws;};
 g.init=function(rt){this.rt=rt;const n=rt.words.length,gap=Math.floor(176/n);
  this.piles=shuffle(rt.words).map((w,i)=>({w,x:104+Math.round(gap*(i+0.5)),stack:[],shake:0,clear:0}));
  this.hook={x:40,dir:1};this.box=null;this.wait=0.6;this.mayHop=0;this.say='';this.sayT=0;this.crash=[];};
 g.drawHelp=function(c,t){const w=this.rt.words[0];frame(c,112,62,BW,BH,'#e9c58f');wtxt(c,w.t,124,70,K,8);txt(c,'↓',124,88,K,11);
  frame(c,110,96,28,6,'#8a5a32');frame(c,146,96,28,6,'#8a5a32');drawIcon(c,w,118,104,1);keycap(c,184,78,'E',false,false,t);};
 g.begin=function(){this.wait=0.3;};
 g.line=function(w){return pick(['These are '+many(w)+'.','This box is '+many(w)+'.','Here are some '+many(w)+'.']);};
 g.onHear=function(){if(this.box)this.rt.say(this.box.said||many(this.box.word),this.rt.dir.slow);};
 g.talk=function(s,t){this.say=s;this.sayT=t||1.5;};
 g.top=function(p){return p.stack.length?p.stack[p.stack.length-1]:p.x;};
 g.newBox=function(t){const lv=this.level;this.box={word:t.word,state:'ride',x:this.hook.x,y:RAIL+6,vy:0,t:9+(lv===1?3:0),max:9+(lv===1?3:0)};
  if(lv===3&&!t.text||t.demo){this.box.said=this.line(t.word);this.rt.say(this.box.said,t.slow||this.rt.dir.slow);}else this.rt.say(t.word,t.slow||this.rt.dir.slow);};
 g.onAct=function(){const b=this.box;if(!b||b.state!=='ride')return;b.state='drop';b.vy=40;Sound.pick();};
 g.done=function(ok){const rt=this.rt;rt.endTurn();this.box=null;this.wait=ok?0.35:0.8;};
 g.land=function(b){const rt=this.rt,cx=b.x;
  const p=this.piles.find(p=>Math.abs(cx-this.top(p))<BW/2+8&&p.clear<=0);
  if(!p){this.crash.push({x:cx,y:FLOOR-BH,t:0.9,w:b.word});Sound.bang&&Sound.bang();rt.shake(0.2);rt.fxWrong(cx,FLOOR-30);rt.markMiss();this.talk('Oh no! Careful!');this.done(false);return;}
  const off=cx-this.top(p);
  if(p.w.id!==b.word.id){rt.fxWrong(cx,FLOOR-BH*(p.stack.length+1)-10);rt.markMiss();p.shake=0.4;this.mayHop=0.3;this.talk('No, the '+many(b.word)+' go over there.',2);rt.say(this.say);
   const right=this.piles.find(q=>q.w.id===b.word.id);if(right)right.shake=1.2;this.done(false);return;}
  if(Math.abs(off)>(this.level===1?11:9)){/* too far off the top: it tips over */
   this.crash.push({x:cx+Math.sign(off)*10,y:FLOOR-BH,t:0.9,w:b.word});Sound.boing();rt.shake(0.2);rt.fxWrong(cx,FLOOR-BH*(p.stack.length+1)-10);rt.markMiss();this.talk('Oops! It fell off.');this.done(false);return;}
  p.stack.push(cx);Sound.place();rt.fxRight(cx,FLOOR-BH*p.stack.length-8,rt.turn.missed?0:1);if(rt.turn.special)rt.fxHearts(cx,FLOOR-BH*p.stack.length-20);
  if(p.stack.length>=MAXH){p.clear=0.8;rt.addCoins(p.x,FLOOR-60,1);this.mayHop=0.3;this.talk('Great, that pile is full!');}
  this.done(true);};
 g.update=function(dt){
  const rt=this.rt,h=this.hook,sp=rt.speed()*[1,0.85,1.05,1.25][this.level];
  if(this.mayHop>0)this.mayHop-=dt;if(this.sayT>0)this.sayT-=dt;
  this.crash=this.crash.filter(k=>(k.t-=dt)>0);
  for(const p of this.piles){if(p.shake>0)p.shake-=dt;if(p.clear>0){p.clear-=dt;if(p.clear<=0){p.stack=[];rt.poof(p.x,FLOOR-40);}}}
  /* the trolley rides the rail and bounces at the ends */
  h.x+=h.dir*58*sp*dt;if(h.x>278){h.x=278;h.dir=-1;}if(h.x<40){h.x=40;h.dir=1;}
  if(!this.box){this.wait-=dt;if(this.wait<=0){const t=rt.nextTurn();if(t)this.newBox(t);}return;}
  const b=this.box;
  if(b.state==='ride'){b.x=h.x;
   if(!rt.turn.demo){b.t-=dt*(rt.dir.slow?0.75:1);if(b.t<=0){rt.markMiss();Sound.wrong();this.talk('Hurry! The van is waiting.');this.done(false);return;}}
   if(rt.isAuto()){const want=b.autoP||(b.autoP=(rt.auto&&rt.err&&Math.random()<rt.err)?pick(this.piles.filter(p=>p.w.id!==b.word.id))||this.piles[0]:this.piles.find(p=>p.w.id===b.word.id));
    if(want&&want.clear<=0){const d=h.x-this.top(want);if(Math.abs(d)<2.5||(b.lastD!==undefined&&Math.sign(d)!==Math.sign(b.lastD)&&Math.abs(d)<6))this.onAct();b.lastD=d;}}}
  else if(b.state==='drop'){b.vy+=520*dt;b.y+=b.vy*dt;
   const p=this.piles.find(p=>Math.abs(b.x-this.top(p))<BW/2+8&&p.clear<=0),floor=FLOOR-BH*((p?p.stack.length:0)+1);
   if(b.y>=floor){b.y=floor;this.land(b);}}
 };
 function box(c,x,y,w,lab,pic,tilt){x=Math.round(x-BW/2);y=Math.round(y);frame(c,x,y,BW,BH,'#e9c58f');R(c,x+1,y+1,BW-2,2,'#f3d6a6');R(c,x+BW/2-1,y+1,2,4,'#c79a5a');R(c,x+1,y+BH-3,BW-2,2,'#d4ab73');
  if(pic)drawIcon(c,w,x+BW/2-6,y+3,1);else if(lab){const tw=txtW(c,w.t,7,true);if(tw<BW-2)wtxt(c,w.t,x+BW/2,y+9,K,7);else{frame(c,x-2,y+4,tw+6,10,'#fdf8ec');wtxt(c,w.t,x+BW/2,y+9,K,7);}}}
 g.draw=function(c,t){
  const rt=this.rt,b=this.box,turn=rt.turn,lv=this.level;
  /* storeroom: back wall with shelves of stock, the open van door at the left, the ceiling rail */
  /* Francis-style painting from the art thread (wall, stocked shelf, van door, rail, wooden floor); the code scene below is the fallback */
  const painted=MiniGames.lib.paint(c,'assets/world/bg-boxes.png');
  if(!painted){R(c,0,0,W,FLOOR,'#d9cfbd');for(let y=0;y<FLOOR;y+=12)R(c,0,y,W,1,'#cbbfaa');
  for(const [sx,sw] of [[62,70],[150,70],[238,70]]){R(c,sx,44,sw,2,K);R(c,sx,45,sw,1,'#8a5a32');R(c,sx,74,sw,2,K);R(c,sx,75,sw,1,'#8a5a32');
   for(let i=0;i<5;i++){const col=['#e8c48a','#c9a46a','#e3b77a'][(i+sx)%3];R(c,sx+3+i*13,34,11,10,K);R(c,sx+4+i*13,35,9,8,col);R(c,sx+3+i*13,64,11,10,K);R(c,sx+4+i*13,65,9,8,col);}}
  R(c,0,30,34,FLOOR-30,K);R(c,1,31,31,FLOOR-31,'#a9d8f0');R(c,1,FLOOR-34,31,34,'#8f949c');R(c,1,FLOOR-36,31,2,'#c9cdd2');
  R(c,3,62,27,FLOOR-66,K);R(c,4,63,25,FLOOR-68,'#f2f2f0');R(c,4,70,25,4,'#e03a2a');R(c,6,76,9,10,K);R(c,7,77,7,8,'#9ad0ec');R(c,18,76,9,10,K);R(c,19,77,7,8,'#9ad0ec');R(c,16,76,1,FLOOR-80,K);
  R(c,4,FLOOR-14,25,6,'#3a3f4a');R(c,6,FLOOR-8,6,6,K);R(c,21,FLOOR-8,6,6,K);R(c,32,30,2,FLOOR-30,'#8a5a32');
  R(c,0,RAIL-3,W,4,K);R(c,0,RAIL-2,W,2,'#9aa3ad');for(let x=8;x<W;x+=40)R(c,x,0,2,RAIL-2,'#7a7f88');}
  /* floor and pallets with their picture labels */
  if(!painted){R(c,0,FLOOR,W,H-FLOOR,'#8f8a80');for(let x=0;x<W;x+=24)R(c,x,FLOOR,1,H-FLOOR,'#7d786f');R(c,0,FLOOR,W,1,K);}
  for(const p of this.piles){const sx=p.x+(p.shake>0?(Math.floor(p.shake*30)%2?1:-1):0);
   R(c,sx-16,FLOOR,32,5,K);R(c,sx-15,FLOOR+1,30,3,'#a8743f');
   const lw=lv===1?Math.ceil(txtW(c,p.w.t,7,true))+18:16;frame(c,sx-lw/2,FLOOR+7,lw,14,'#fdf8ec');drawIcon(c,p.w,sx-lw/2+2,FLOOR+8,1);if(lv===1)wtxt(c,p.w.t,sx-lw/2+15+(lw-17)/2,FLOOR+14,K,7);
   if(lv>1&&p.shake>0.5)glow(c,sx-8,FLOOR+7,16,14,t);
   if(p.clear>0)c.globalAlpha=Math.max(0,p.clear/0.8);
   p.stack.forEach((x,i)=>box(c,x+(p.shake>0?(Math.floor(p.shake*30)%2?1:-1):0),FLOOR-BH*(i+1),p.w,false,true));c.globalAlpha=1;}
  for(const k of this.crash){c.globalAlpha=Math.min(1,k.t*2);box(c,k.x,k.y,k.w,false,false);R(c,k.x-14,k.y+BH-2,28,2,'#5e3a24');c.globalAlpha=1;}
  /* May at the shop door, right */
  const mh=hopY(this.mayHop);if(!painted){R(c,298,40,22,FLOOR-40,K);R(c,299,41,20,FLOOR-42,'#c08a4e');}person(c,306,FLOOR+2,MAY,mh,true,true);
  /* the trolley and the box on its rope */
  const h=this.hook;R(c,h.x-6,RAIL-5,12,6,K);R(c,h.x-5,RAIL-4,10,4,'#f2b632');
  if(b){const showPic=lv===1||turn&&(turn.demo||turn.hint),showText=lv<3||turn&&turn.text,y=b.state==='ride'?RAIL+6:b.y;
   if(b.state==='ride'){R(c,b.x,RAIL+1,1,5,K);}
   box(c,b.x,y,b.word,showText,showPic&&!showText);
   if(showPic&&showText)drawIcon(c,b.word,b.x+BW/2-2,y-8,1);
   if(!showText&&!showPic&&b.state==='ride')listenIcon(c,b.x-15,y+BH+3,rt.speaking>0,rt.t);
   rt.bubbles[showPic?'pic':showText?'text':'listen']=(rt.bubbles[showPic?'pic':showText?'text':'listen']|0)+1;
   if(b.state==='ride'&&!turn.demo){const f=Math.max(0,b.t/b.max),col=f>0.5?'#2f8f73':f>0.25?'#f2b632':'#d2483c';frame(c,W/2-34,4,68,8,'#fdf8ec');R(c,W/2-33,5,Math.round(66*f),6,col);}
   if(b.state==='ride'&&!rt.isAuto())keycap(c,6,4,'E',false,false,t);}
  if(this.sayT>0&&this.say){const sw=Math.min(220,txtW(c,this.say,9,true)+14);frame(c,294-sw,86,sw,16,'#fff8d6');wtxt(c,this.say,294-sw/2,94,K,9);}
 };
 return g;
});
})();
