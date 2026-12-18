/* EnglishTown mini-game: Market Till (plans/february-build.md, D1 "Count and fill in": the stall scale and the till).
   February, Market Lane. She helps at a stall: a customer asks for something ("Can I have a cabbage, please?"), she takes it
   from the right crate and it goes on the scale; the keeper reads the scale and says the price ("That's fourteen yuan."), and
   she rings it up on the till. Thirteen against thirty is the point: the price keys always hold the number's teen or ty
   partner when she has met it, and its neighbours.
   One game, four stalls, picked by the place that starts it (ctx.place, or the keeper's voice in a job): the vegetable stall
   (Auntie Ping), the fish stall (Auntie Kam, her job), the rice shop (Mrs Choi) and the tea restaurant's till (Fai).
   Tested words: the thing and the price, both recorded (rt.test); the turn's word (a thing or a number) costs the heart, once.
   Levels (rulebook 6): 1 written, 3 crates and 4 price keys; 2 written in the first half of the round, 4 crates, 5 keys;
   3 voice only, 5 crates, 6 keys. The queue at the stall grows faster as the round speeds up.
   On the rulebook (plans/minigame-rulebook.md): the runner gives the clock, hearts, speed, levels, taps and keys.
   Words: numbers and the stall's things from the curriculum (takes), never typed as a list of words to teach; STALL only says
   which of the curriculum's things each stall sells and how a customer asks for them. The stall, the scale and the till are
   code-drawn stand-ins until Francis draws them. Voices: every line is in g.allLines() for the voice builder; the keepers
   speak with their own voices (tools/make_voices.py).
   Needs minigames.js and callkit.js first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register||!MiniGames.call)return;
const {W,H,K,R,txt,wtxt,frame,glow,pick,shuffle,drawIcon,person,hopY,Sound,CUST}=MiniGames.lib;
const CALL=MiniGames.call;
/* a number word's value, from the word itself (one to a hundred) */
const VAL={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,
 sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90,hundred:100};
const val=w=>VAL[String(w&&(w.id||w)).toLowerCase()]|0;
const partner=v=>v>=13&&v<=19?(v-10)*10:v>=30&&v<=90&&v%10===0?v/10+10:0;   /* fourteen <-> forty */
/* the four stalls: who keeps it, their street look, the colours, and how a customer asks for each thing it sells */
const STALL={
 veg:{host:'Auntie Ping',voice:'ping',look:{k:K,h:'#d8d8d8',s:'#f0c9a0',p:'#3f8f4f',b:'#5a4a3a',sheet:'grandma'},awn:['#2e9b57','#f4f1e6'],crate:'#b98b52',max:20,
  sells:{cabbage:'a cabbage',mushroom:'some mushrooms',cucumber:'a cucumber',garlic:'some garlic',tofu:'some tofu',tomato:'some tomatoes',potato:'some potatoes',onion:'an onion',carrot:'some carrots',corn:'some corn'}},
 fishmarket:{host:'Auntie Kam',voice:'kam',look:{k:K,h:'#2b2018',s:'#e8b88a',p:'#3d6895',b:'#333',sheet:'clerk'},awn:['#3d6895','#f4f1e6'],crate:'#9fc8dc',ice:true,max:100,
  sells:{pork:'some pork',duck:'a duck',shrimp:'some shrimp',crab:'a crab',fish:'a fish',chicken:'a chicken'}},
 rice:{host:'Mrs Choi',voice:'choi',look:{k:K,h:'#9a9a9a',s:'#f5d2b8',p:'#9b8ec4',b:'#2b2b2b',sheet:'grandma'},awn:['#c08a4e','#f4f1e6'],crate:'#e6d3a8',max:50,
  sells:{rice:'a bag of rice',sugar:'a bag of sugar',salt:'a bag of salt',noodles:'some noodles',egg:'some eggs'}},
 chaa:{host:'Fai',voice:'fai',look:{k:K,h:'#1e1e1e',s:'#e8c4a0',p:'#f7f7f5',b:'#333',sheet:'waiter'},awn:['#c0504d','#f4f1e6'],crate:'#f3efe6',max:40,tray:true,
  sells:{dumpling:'some dumplings',bun:'a bun',beef:'the beef',soup:'a bowl of soup',noodles:'some noodles',rice:'a bowl of rice'}}};
const BYVOICE={ping:'veg',kam:'fishmarket',choi:'rice',fai:'chaa'};
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
/* the customer's request and the keeper's price, in whole natural sentences */
function ask(st,id,k){const p=STALL[st].sells[id];return [cap(p)+', please.','Can I have '+p+', please?','Hi! '+cap(p)+', please.'][k%3];}
function price(st,n,k){const t=n.t||n.id;return st==='chaa'?["That's "+t+' yuan, please.',cap(t)+' yuan, please.'][k%2]:["That's "+t+' yuan.',cap(t)+' yuan, please.'][k%2];}
const thanks=['Thank you! Come again!','Thanks! See you tomorrow!','Here you are. Enjoy!'];
function stallOf(ctx){ctx=ctx||{};const p=ctx.place||ctx.shop;if(STALL[p])return p;if(BYVOICE[ctx.voice])return BYVOICE[ctx.voice];return 'veg';}

MiniGames.titles.scale='Market Till';
MiniGames.register('scale',function(){
 const g={voice:'ping',rulebook:true,controls:'tap',clock:[0,16,18,20],cfg:{warm:2,rush:8},minWords:4,maxWords:10,title:'MARKET TILL',hintKey:true,
  card:{host:'Auntie Ping',goal:'Give them what they ask for, then ring up the price.'}};
 g.makeWords=function(list,ctx,opts){const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;
  this.st=stallOf(ctx);const S=STALL[this.st];this.voice=S.voice;this.card={host:S.host,goal:g.card.goal};
  this.nCrate=[0,3,4,5][lv];this.nKey=[0,4,5,6][lv];this.cfg={warm:2,rush:[0,7,8,8][lv]};
  const T=MiniGames.lib.takeWords;
  this.items=T(list,ctx,{takes:['vegetable','food'],n:6,only:w=>!!S.sells[w.id]});
  /* prices start at eleven; a month that has no numbers past ten yet (January) uses the ones it has */
  /* and stay sensible for the stall: an onion is never ninety yuan */
  let nums=T(list,ctx,{takes:['number'],n:8,only:w=>val(w)>=11&&val(w)<=S.max});
  if(nums.length<4)nums=T(list,ctx,{takes:['number'],n:8,only:w=>val(w)>=11});
  if(nums.length<4)nums=T(list,ctx,{takes:['number'],n:8,only:w=>val(w)>=3});
  this.nums=nums;
  /* the turns: mostly prices (the point of the game), some things */
  return nums.slice(0,lv>1?6:5).concat(this.items.slice(0,lv>1?4:3));};
 g.init=function(rt){this.rt=rt;this.ord=null;this.wait=0.6;this.auto={};this.sayT=0;this.hop=0;this.queue=[];this.arrive=1;this.flies=[];this.k=0;
  for(let i=0;i<2;i++)this.queue.push({pal:pick(CUST),x:340});};
 g.sp=function(){return Math.max(0.6,this.rt.speed());};
 g.drawHelp=function(){};
 g.isNum=function(w){return val(w)>0;};
 g.speak=function(s,voice,slow){const v=this.rt.voice;this.rt.voice=voice;this.rt.say(s,slow);this.rt.voice=v;};
 g.onHear=function(){const o=this.ord;if(!o)return;if(o.phase==='item')this.speak(o.said,'nar',this.rt.dir.slow);else this.speak(o.priceSaid,this.voice,this.rt.dir.slow);};
 g.onHint=function(){if(!this.ord)return;this.rt.hint();this.ord.glow=1.6;};
 /* a word's DATA entry for a price key (the round's numbers first) */
 g.numW=function(v){const D=(window.DATA&&DATA.WORDS)||{};const id=Object.keys(VAL).find(k=>VAL[k]===v);return this.nums.find(n=>val(n)===v)||(id&&D[id])||null;};
 g.newOrder=function(t){const w=t.word,S=STALL[this.st];let item,num;
  if(this.isNum(w)){num=w;item=pick(this.items);}else{item=w;num=pick(this.nums);}
  this.k++;const said=ask(this.st,item.id,this.k),priceSaid=price(this.st,num,this.k);
  /* the crates: the thing, the things she mixes up with it, then the rest of the stall */
  const ids=[item.id];this.rt.choices(item,this.nCrate,this.items).concat(shuffle(this.items)).forEach(f=>{if(ids.length<this.nCrate&&ids.indexOf(f.id)<0)ids.push(f.id);});
  const crates=shuffle(ids).map((id,i)=>({id,w:this.items.find(f=>f.id===id)||{id,t:id},x:84+i*34,y:58,shake:0}));
  /* the price keys: the price, its teen or ty partner, its neighbours, then numbers she mixes up with it */
  const v=val(num),keys=[v],add=x=>{if(x>0&&keys.length<this.nKey&&keys.indexOf(x)<0&&this.numW(x))keys.push(x);};
  add(partner(v));add(v+1);add(v-1);this.rt.choices(num,this.nKey,this.nums).forEach(n=>add(val(n)));shuffle(this.nums).forEach(n=>add(val(n)));
  if(keys.length<3)[v+2,v-2,v+10,v-10].forEach(add);
  const kx=Math.round(160-keys.length*29/2)+1;
  this.keys=keys.sort((a,b)=>a-b).map((x,i)=>({v:x,id:'k-'+x,x:kx+i*29,y:136,shake:0}));
  const q=this.queue.shift()||{pal:pick(CUST)};this.queue.push({pal:pick(CUST),x:340});
  this.crates=crates;this.ord={word:w,item,num,said,priceSaid,phase:'item',pal:q.pal,x:q.x||320,glow:0,done:0,leave:0,onScale:0,typed:''};this.auto={};
  this.speak(said,'nar',t.slow||this.rt.dir.slow);};
 g.targets=function(){const o=this.ord;if(!o||o.done||!this.rt.turn||this.rt.turn.done)return [];
  if(o.phase==='item')return this.crates.map(c=>({id:c.id,x:c.x,y:c.y+4,w:32,h:28}));
  return this.keys.map(k=>({id:k.id,x:k.x,y:k.y,w:26,h:26}));};
 g.pick=function(id){const rt=this.rt,o=this.ord,turn=rt.turn;if(!o||o.done||!turn||turn.done)return;const numTurn=this.isNum(o.word);
  if(o.phase==='item'){const cr=this.crates.find(c=>c.id===id);if(!cr)return;
   if(id===o.item.id){rt.test(id,true);Sound.pick();this.flies.push({w:cr.w,x:cr.x+16,y:cr.y+12,t:0});o.phase='price';o.onScale=0.01;
    this.speak(o.priceSaid,this.voice,turn.slow||rt.dir.slow);this.hop=0.3;this.auto={};return;}
   cr.shake=0.5;rt.fxWrong(cr.x+16,cr.y+16);rt.test(o.item.id,false);CALL.say(this,"Hmm, they didn't ask for that.");
   if(!numTurn&&!turn.missed)rt.markMiss();else Sound.boing&&Sound.boing();return;}
  const ky=this.keys.find(k=>k.id===id);if(!ky)return;o.typed=String(ky.v);
  if(ky.v===val(o.num)){rt.test(o.num.id,true);rt.fxRight(ky.x+13,ky.y+8);if(turn.special&&rt.fxHearts)rt.fxHearts(ky.x+13,ky.y);
   CALL.say(this,thanks[this.k%3]);o.done=1;o.leave=0;rt.endTurn();this.wait=1.2/this.sp();if(Sound.coin)Sound.coin();return;}
  ky.shake=0.5;rt.fxWrong(ky.x+13,ky.y+12);rt.test(o.num.id,false);
  /* thirteen for thirty: say it the other way round, the way a keeper would */
  CALL.say(this,partner(val(o.num))===ky.v?'Listen to the end of the number!':'No, listen again.');
  if(numTurn&&!turn.missed)rt.markMiss();else Sound.boing&&Sound.boing();};
 g.onTimeUp=function(turn){const o=this.ord;if(o){o.glow=1.6;o.done=1;o.leave=0;}CALL.say(this,'Never mind, I\'ll do it.',1.6);this.rt.endTurn(turn);this.wait=1.6;};
 g.update=function(dt){const rt=this.rt;if(this.sayT>0)this.sayT-=dt;if(this.hop>0)this.hop-=dt;
  (this.crates||[]).forEach(c=>{if(c.shake>0)c.shake-=dt;});(this.keys||[]).forEach(k=>{if(k.shake>0)k.shake-=dt;});
  this.flies.forEach(f=>f.t+=dt*2.5);this.flies=this.flies.filter(f=>f.t<1);
  this.arrive-=dt*this.sp()*0.3;if(this.arrive<=0){this.arrive=1;if(this.queue.length<3)this.queue.push({pal:pick(CUST),x:340});}
  this.queue.forEach((q,i)=>{const tx=306+i*10;q.x+=(tx-q.x)*Math.min(1,dt*3);});
  const o=this.ord;if(o){if(o.glow>0)o.glow-=dt;o.x+=(284-o.x)*Math.min(1,dt*4);if(o.done)o.leave+=dt;if(o.onScale>0&&o.onScale<1)o.onScale=Math.min(1,o.onScale+dt*2);}
  if(!o||o.done){this.wait-=dt;if(this.wait<=0&&!rt.noMore){const t=rt.nextTurn();if(t)this.newOrder(t);else this.ord=null;}}
  if(o&&!o.done&&rt.isAuto()){if(o.phase==='item')CALL.auto(rt,this.auto,dt,o.item.id,this.crates.map(c=>c.id),id=>this.pick(id));
   else CALL.auto(rt,this.auto,dt,'k-'+val(o.num),this.keys.map(k=>k.id),id=>this.pick(id));}};
 g.draw=function(c,t){const rt=this.rt,o=this.ord,S=STALL[this.st||'veg'];
  /* the market hall: tiled wall, hanging bulbs, the striped awning over the stall */
  R(c,0,0,W,H,'#dfe6df');for(let y=28;y<104;y+=8)for(let x=((y/8)%2)*6;x<W;x+=12)R(c,x,y,11,7,'#d2dbd3');
  for(const lx of [40,160,280]){R(c,lx,0,1,22,K);R(c,lx-3,22,7,5,K);R(c,lx-2,23,5,4,'#ffe9a8');}
  for(let x=0;x<W;x+=16){R(c,x,46,16,8,K);R(c,x+1,46,14,7,(x/16)%2?S.awn[1]:S.awn[0]);R(c,x+1,53,14,3,(x/16)%2?S.awn[1]:S.awn[0]);}
  /* customers waiting, then the one at the stall */
  this.queue.forEach(q=>person(c,q.x,128,q.pal,0,true,true));
  if(o){const lx=o.done?o.x+Math.min(1,o.leave)*90:o.x;person(c,lx,128,o.pal,0,true,true);}
  /* the keeper behind the counter */
  person(c,22,98,S.look,hopY(this.hop),false,true);
  /* the counter: crates on top (on ice at the fish stall), the scale beside the keeper */
  R(c,0,92,262,7,K);R(c,0,93,261,5,'#8a5a32');
  if(S.ice){R(c,80,88,180,6,'#e8f6fb');for(let x=82;x<258;x+=7)R(c,x,89,3,2,'#ffffff');}
  (this.crates||[]).forEach(cr=>{const sx=cr.x+(cr.shake>0?(Math.floor(cr.shake*30)%2?1:-1):0);
   frame(c,sx,cr.y+6,32,26,S.crate,'#5e3a24');R(c,sx+1,cr.y+20,30,1,'#00000022');
   if(!(o&&o.phase!=='item'&&cr.id===o.item.id))drawIcon(c,cr.w,sx+4,cr.y+7,2);
   if(o&&o.glow>0&&o.phase==='item'&&cr.id===o.item.id)glow(c,sx,cr.y+6,32,26,t*2);});
  /* the scale: a dial and a pan; the thing sits on it while she rings it up, and the needle swings. The tea restaurant has a tray */
  if(S.tray){R(c,40,86,42,6,K);R(c,41,86,40,4,'#c0504d');R(c,43,85,36,1,'#e07a6f');}
  else{R(c,46,70,30,22,K);R(c,47,71,28,20,'#d8dde2');frame(c,52,73,18,14,'#fdf8ec');
   const ang=o&&o.onScale&&!o.done?2.4-o.onScale*1.3:2.4;for(let i=0;i<7;i++)R(c,61+Math.round(Math.cos(ang)*i),85-Math.round(Math.sin(ang)*i),1,1,'#c0504d');R(c,60,84,3,2,K);
   R(c,40,66,42,4,K);R(c,41,66,40,3,'#b8c0c8');}
  if(o&&o.onScale>0&&!o.done)drawIcon(c,o.item,52,S.tray?68:48,1.5);
  this.flies.forEach(f=>{const e=Math.min(1,f.t),x=f.x+(61-f.x)*e,y=f.y+((S.tray?76:56)-f.y)*e-Math.sin(e*Math.PI)*24;drawIcon(c,f.w,x-6,y-6,1);});
  /* the counter's front and the till */
  R(c,0,99,262,81,'#a8743e');for(let x=0;x<262;x+=22)R(c,x,99,1,81,'#93622f');
  frame(c,Math.min(...(this.keys||[{x:100}]).map(k=>k.x))-6,124,(this.keys?this.keys.length:4)*29+11,44,'#3a3a44','#1e1e22');
  const sx0=(this.keys&&this.keys.length?this.keys[this.keys.length-1].x+26:200);frame(c,sx0-44,110,44,14,'#1f3a2a','#1e1e22');
  txt(c,o&&o.typed?'\u00a5'+o.typed:'\u00a5 --',sx0-22,117,'#7ee08e',9);
  (this.keys||[]).forEach(k=>{const kx=k.x+(k.shake>0?(Math.floor(k.shake*30)%2?1:-1):0),on=o&&o.phase==='price'&&!o.done;
   frame(c,kx,k.y,26,26,on?'#fdf8ec':'#c9c9c9');txt(c,String(k.v),kx+13,k.y+13,on?K:'#777',10);
   if(on&&o.glow>0&&k.v===val(o.num))glow(c,kx,k.y,26,26,t*2);});
  /* what was said: the customer's request, then the keeper's price */
  if(o&&!o.done)CALL.bubble(c,rt,o.phase==='item'?o.said:o.priceSaid,o.phase==='item'?o.item:o.num,{x:o.phase==='item'?190:120,y:31});
  CALL.sayDraw(c,this);};
 /* every line this game can say, for the voice list (game/tools/minigame-lines.js): the customers in the narrator's voice,
    the prices in each keeper's own. */
 g.allLines=function(){const out=[],seen={},add=(v,s)=>{if(!seen[v+'|'+s]){seen[v+'|'+s]=1;out.push([v,s]);}};
  Object.keys(STALL).forEach(st=>{Object.keys(STALL[st].sells).forEach(id=>{for(let k=0;k<3;k++)add('nar',ask(st,id,k));});
   Object.keys(VAL).forEach(id=>{if(VAL[id]>=3)for(let k=0;k<2;k++)add(STALL[st].voice,price(st,{id,t:id},k));});});
  return out;};
 return g;
});
})();
