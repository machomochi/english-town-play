/* EnglishTown mini-game: Pick the Melon (plans/april-plan.md, Green Park's fruit stall; built ahead of April).
   She serves at a fruit stall. Fussy customers ask for a fruit and say what it must be like: "Can I have a big mango, please?
   A fresh one, not old!" On the counter lie several of that fruit and some others; she looks them over (big or small, fresh or
   old with brown spots, ripe or still green) and hands over the one that fits. The wrong one comes back with a face, and costs
   the heart, once.
   Tested words: the fruit (the turn's word) and each describing word in the order (rt.test). The describing words come from
   the curriculum too, so a month that has only big and small asks only about size; fresh, old and ripe join when she has met them.
   Levels (rulebook 6): 1 written order, one thing to look for, 3 fruits on the counter; 2 written in the first half of the round,
   two things to look for, 5 fruits; 3 voice only, two or three things, 6 fruits. The queue grows faster as the round speeds up.
   On the rulebook (plans/minigame-rulebook.md): the runner gives the clock, hearts, speed, levels, taps and keys.
   Words: fruit and describing words from the curriculum (takes), never typed as a list. AXES only says which describing words
   are things you can see on a fruit. Customers are anyone (no story names). Every line is in g.allLines() for the voice builder.
   Needs minigames.js and callkit.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register||!MiniGames.call)return;
const {W,H,K,R,txt,wtxt,frame,glow,pick,shuffle,drawIcon,person,Sound,CUST}=MiniGames.lib;
const CALL=MiniGames.call;
/* what you can see on a fruit: each axis has the word a customer asks for, and what the other kind looks like */
const AXES=[{id:'size',ask:['big','small']},{id:'fresh',ask:['fresh'],other:'old'},{id:'ripe',ask:['ripe'],other:'unripe'}];
const an=s=>/^[aeiou]/i.test(s)?'an '+s:'a '+s;
/* the order, as a customer says it: the size inside the name, the rest after */
function order(fr,want,k){const name=String(fr.t||fr.id).toLowerCase(),sz=want.size?want.size+' ':'';
 let s=[`Can I have ${an(sz+name)}, please?`,`Hi! ${an(sz+name).replace(/^./,c=>c.toUpperCase())}, please.`,`I'd like ${an(sz+name)}, please.`][k%3];
 if(want.fresh)s+=[' A fresh one, not old!',' Is it fresh? I want a fresh one.'][k%2];
 if(want.ripe)s+=[' And a ripe one, please!',' A ripe one, please, not green!'][k%2];
 return s;}
const thanks=['Perfect, thank you!','Lovely! Thanks a lot!','Yes, that one! Thank you!'];
const backs=["Hmm, that's not what I asked for.","No, not that one!","Sorry, that's not right."];

MiniGames.titles.melon='Pick the Melon';
MiniGames.register('melon',function(){
 const g={voice:'nar',rulebook:true,controls:'tap',clock:[0,20,18,16],cfg:{warm:2,rush:8},minWords:4,maxWords:10,title:'PICK THE MELON',hintKey:true,
  card:{host:'The fruit stall',goal:'Give each customer the fruit they ask for.'}};
 g.makeWords=function(list,ctx,opts){const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;
  this.nFruit=[0,3,5,6][lv];this.nAsk=[0,1,2,3][lv];this.cfg={warm:2,rush:[0,7,8,8][lv]};
  const T=MiniGames.lib.takeWords,D=(window.DATA&&DATA.WORDS)||{};
  this.fruit=T(list,ctx,{takes:['fruit'],n:8});
  /* the describing words this month has: an axis is used only when its word exists (and its opposite, for size) */
  this.axes=AXES.filter(a=>a.ask.every(id=>D[id]));
  return this.fruit.slice();};
 g.init=function(rt){this.rt=rt;this.ord=null;this.wait=0.6;this.auto={};this.k=0;this.queue=[];this.arrive=1;this.flies=[];this.tint={};
  for(let i=0;i<2;i++)this.queue.push({pal:pick(CUST),x:340});};
 g.sp=function(){return Math.max(0.6,this.rt.speed());};
 g.drawHelp=function(){};
 g.onHear=function(){const o=this.ord;if(o)this.rt.say(o.said,this.rt.dir.slow);};
 g.onHint=function(){if(!this.ord)return;this.rt.hint();this.ord.glow=1.6;};
 /* a fruit on the counter: which fruit, and how it looks on each axis */
 g.look=function(){const o={};this.axes.forEach(a=>{o[a.id]=a.id==='size'?pick(a.ask):Math.random()<0.5?a.ask[0]:a.other;});return o;};
 g.fits=function(it,o){if(it.w.id!==o.word.id)return false;for(const k in o.want)if(it.l[k]!==o.want[k])return false;return true;};
 g.newOrder=function(t){const w=t.word;this.k++;
  /* what this customer cares about: the size always when there is size, then fresh and ripe */
  const want={},axes=shuffle(this.axes.slice()).sort((a,b)=>(a.id==='size'?-1:0)-(b.id==='size'?-1:0)).slice(0,Math.max(1,this.nAsk));
  axes.forEach(a=>{want[a.id]=a.id==='size'?pick(a.ask):a.ask[0];});
  /* the counter: the right one; the same fruit wrong in one asked way each; other fruits that look right */
  const right={w,l:Object.assign(this.look(),want)},items=[right];
  axes.forEach(a=>{const l=Object.assign(this.look(),want);l[a.id]=a.id==='size'?a.ask.find(x=>x!==want.size):a.other;items.push({w,l});});
  const others=[];this.rt.choices(w,this.nFruit,this.fruit).concat(shuffle(this.fruit)).forEach(f=>{if(f.id!==w.id&&!others.some(x=>x.id===f.id))others.push(f);});
  let i=0;while(items.length<this.nFruit&&others.length){items.push({w:others[i%others.length],l:Object.assign(this.look(),want)});i++;}
  /* never two right ones */
  const list=items.slice(0,this.nFruit).filter((it,j)=>j===0||!this.fits(it,{word:w,want}));
  const n=list.length,gap=Math.min(44,Math.floor(220/n)),x0=Math.round(160-gap*n/2);
  this.items=shuffle(list).map((it,j)=>Object.assign(it,{id:'f'+j,x:x0+j*gap+Math.round((gap-36)/2),y:80,shake:0}));
  const q=this.queue.shift()||{pal:pick(CUST)};this.queue.push({pal:pick(CUST),x:340});
  this.ord={word:w,want,said:order(w,want,this.k),pal:q.pal,x:q.x||320,glow:0,done:0,leave:0,face:0};this.auto={};
  this.rt.say(this.ord.said,t.slow||this.rt.dir.slow);};
 g.targets=function(){const o=this.ord;if(!o||o.done||!this.rt.turn||this.rt.turn.done)return [];return this.items.map(it=>({id:it.id,x:it.x,y:it.y,w:36,h:34}));};
 g.rightId=function(){const o=this.ord;const it=o&&this.items.find(it=>this.fits(it,o));return it?it.id:null;};
 g.pick=function(id){const rt=this.rt,o=this.ord,turn=rt.turn;if(!o||o.done||!turn||turn.done)return;const it=this.items.find(x=>x.id===id);if(!it)return;
  if(this.fits(it,o)){rt.test(o.word.id,true);Object.values(o.want).forEach(v=>rt.test(v,true));rt.fxAt={x:it.x+18,y:it.y+10};rt.fxRight(it.x+18,it.y+10);
   if(turn.special&&rt.fxHearts)rt.fxHearts(it.x+18,it.y);this.flies.push({it,x:it.x+18,y:it.y+16,t:0});it.gone=true;
   CALL.say(this,thanks[this.k%3]);o.done=1;o.leave=0;rt.endTurn();this.wait=1.2/this.sp();Sound.coin&&Sound.coin();return;}
  /* what was wrong with it: the fruit, or the asked words it doesn't have */
  it.shake=0.5;o.face=1.4;rt.fxWrong(it.x+18,it.y+14);
  if(it.w.id!==o.word.id)rt.test(o.word.id,false);Object.keys(o.want).forEach(k=>{if(it.l[k]!==o.want[k])rt.test(o.want[k],false);});
  CALL.say(this,backs[this.k%3]);if(!turn.missed)rt.markMiss();else Sound.boing&&Sound.boing();};
 g.onTimeUp=function(turn){const o=this.ord;if(o){o.glow=1.6;o.done=1;o.leave=0;}CALL.say(this,"Never mind, I'll come back later.",1.6);this.rt.endTurn(turn);this.wait=1.6;};
 g.update=function(dt){const rt=this.rt;(this.items||[]).forEach(it=>{if(it.shake>0)it.shake-=dt;});
  this.flies.forEach(f=>f.t+=dt*2.2);this.flies=this.flies.filter(f=>f.t<1);
  this.arrive-=dt*this.sp()*0.3;if(this.arrive<=0){this.arrive=1;if(this.queue.length<3)this.queue.push({pal:pick(CUST),x:340});}
  this.queue.forEach((q,i)=>{const tx=300+i*10;q.x+=(tx-q.x)*Math.min(1,dt*3);});
  const o=this.ord;if(o){if(o.glow>0)o.glow-=dt;if(o.face>0)o.face-=dt;o.x+=(276-o.x)*Math.min(1,dt*4);if(o.done)o.leave+=dt;}
  if(!o||o.done){this.wait-=dt;if(this.wait<=0&&!rt.noMore){const t=rt.nextTurn();if(t)this.newOrder(t);else this.ord=null;}}
  if(o&&!o.done&&rt.isAuto())CALL.auto(rt,this.auto,dt,this.rightId(),this.items.map(i=>i.id),id=>this.pick(id));};
 /* a fruit's picture: still green (a green wash over it) or old (dull, with brown spots); cached, drawn crisp */
 /* a fruit's picture: still green (a green wash over it) or old (dull, with brown spots). Each fruit keeps its own small
    canvas, painted again every frame, so a card picture that loads late still shows (no stale copy). */
 g.pic=function(it){const cv=it.cv||(it.cv=document.createElement('canvas'));cv.width=cv.height=24;const c=cv.getContext('2d');c.imageSmoothingEnabled=false;drawIcon(c,it.w,0,0,2);
  if(it.l.ripe==='unripe'){c.globalCompositeOperation='source-atop';c.fillStyle='rgba(96,170,70,.55)';c.fillRect(0,0,24,24);}
  if(it.l.fresh==='old'){c.globalCompositeOperation='source-atop';c.fillStyle='rgba(120,90,60,.35)';c.fillRect(0,0,24,24);
   c.fillStyle='#5a3a1e';[[7,8],[14,12],[9,16],[16,6]].forEach(([x,y])=>c.fillRect(x,y,2,2));}
  return cv;};
 g.drawFruit=function(c,it,x,y){const s=it.l.size==='small'?16:30,cv=this.pic(it);c.imageSmoothingEnabled=false;c.drawImage(cv,Math.round(x-s/2),Math.round(y-s),s,s);};
 g.draw=function(c,t){const rt=this.rt,o=this.ord;
  /* the park behind the stall: grass, trees, sky */
  R(c,0,0,W,H,'#bfe0f0');R(c,0,48,W,60,'#8cc477');for(let x=0;x<W;x+=28){R(c,x,34+((x*7)%9),24,18,'#4f8f52');R(c,x+10,52,4,8,'#7a5030');}
  /* customers waiting, then the one at the stall (a face when the fruit is wrong) */
  this.queue.forEach(q=>person(c,q.x,110,q.pal,0,true,true));
  if(o){const lx=o.done?o.x+Math.min(1,o.leave)*90:o.x;person(c,lx,110,o.pal,0,true,true);
   if(o.face>0&&!o.done){R(c,lx-14,62,9,10,K);R(c,lx-13,63,7,8,'#fff');txt(c,'!',lx-9,67,'#d2483c',9);}}
  /* the stall: an awning, the wooden counter with straw, a little scale */
  for(let i=0,x=20;x<260;x+=16,i++){R(c,x,54,16,10,K);R(c,x+1,54,14,9,i%2?'#f4f1e6':'#e0703a');}
  R(c,24,64,2,46,'#7a5030');R(c,252,64,2,46,'#7a5030');
  R(c,18,110,244,8,K);R(c,19,111,242,6,'#c8a46a');for(let x=22;x<258;x+=6)R(c,x,111,3,1,'#e8d38a');
  R(c,18,118,244,62,'#a8743e');for(let x=18;x<262;x+=22)R(c,x,118,1,62,'#93622f');
  [[40,132,'#2e8b57'],[120,132,'#e0a030'],[200,132,'#c0504d']].forEach(([x,y,col])=>{R(c,x,y,40,24,K);R(c,x+1,y+1,38,22,'#c8a46a');R(c,x+3,y+3,34,5,col);});
  /* the fruit on the counter, each on a straw nest */
  (this.items||[]).forEach(it=>{if(it.gone)return;const sx=it.x+(it.shake>0?(Math.floor(it.shake*30)%2?1:-1):0);
   R(c,sx+4,it.y+30,28,3,'#e8d38a');R(c,sx+6,it.y+29,24,1,'#c8a46a');this.drawFruit(c,it,sx+18,it.y+31);
   if(o&&o.glow>0&&!o.done&&this.fits(it,o))glow(c,sx,it.y,36,34,t*2);});
  this.flies.forEach(f=>{const e=Math.min(1,f.t),x=f.x+((o?o.x:276)-14-f.x)*e,y=f.y+(100-f.y)*e-Math.sin(e*Math.PI)*20;this.drawFruit(c,f.it,x,y);});
  if(o&&!o.done)CALL.bubble(c,rt,o.said,o.word,{x:160,y:24});
  CALL.sayDraw(c,this);};
 g.allLines=function(){const out=[],seen={},add=s=>{if(!seen[s]){seen[s]=1;out.push(['nar',s]);}};
  const D=(window.DATA&&DATA.WORDS)||{},axes=AXES.filter(a=>a.ask.every(id=>D[id]));
  Object.values(D).filter(w=>w.group==='fruit').forEach(w=>{
   const sizes=axes.some(a=>a.id==='size')?['big','small']:[null];
   const extra=[{}];axes.forEach(a=>{if(a.id!=='size')extra.slice().forEach(e=>extra.push(Object.assign({},e,{[a.id]:a.ask[0]})));});
   sizes.forEach(sz=>extra.forEach(e=>{const want=Object.assign({},e);if(sz)want.size=sz;for(let k=0;k<6;k++)add(order(w,want,k));}));});
  return out;};
 return g;
});
})();
