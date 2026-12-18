/* EnglishTown mini-game: Bargain Street (plans/february-build.md, D5 "Higher or lower with Tony").
   February's story: Tony teaches her never to pay the first price. A seller holds up a thing and calls a price ("This one?
   Fifty yuan!"). Her purse shows what she has (¥35). Too much: she says "Too expensive!" and the seller comes down ("Okay,
   okay. Forty yuan."). When the price is what she has or less, she says "Okay! Deal." Say yes too early and she pays too much;
   say no once it is fine and the seller sells it to someone else.
   The point is hearing the number: the seller's prices step down past the teen or ty partner of the deal price (forty, when
   she can pay fourteen), so fourteen against forty is the question every time.
   Tested words: every price she answers (rt.test); the turn's word is the deal price, and a wrong answer costs the heart once.
   Levels (rulebook 6): 1 written, the seller comes down once or twice; 2 written in the first half, two or three steps;
   3 voice only, three or four steps. The next shopper comes sooner as the round speeds up, and the clock shortens.
   Only two answers, on purpose: what she must choose is a number she hears, not a button, and every step of a turn is a
   question, so a guess fails a turn of three steps seven times in eight.
   On the rulebook (plans/minigame-rulebook.md): the runner gives the clock, hearts, speed, levels, taps and keys.
   Words: numbers from the curriculum (takes); the things on the table are the clothes words, scenery only, never tested.
   Tony (keeper of Bargain Street) stands with her; the seller is a stand-in. Code-drawn until Francis draws it.
   Every spoken line is in g.allLines() for the voice builder. Needs minigames.js and callkit.js first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register||!MiniGames.call)return;
const {W,H,K,R,txt,wtxt,frame,glow,pick,shuffle,drawIcon,person,hopY,Sound,PAL,CUST}=MiniGames.lib;
const CALL=MiniGames.call;
const VAL={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,
 sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90,hundred:100};
const val=w=>VAL[String(w&&(w.id||w)).toLowerCase()]|0;
const partner=v=>v>=13&&v<=19?(v-10)*10:v>=30&&v<=90&&v%10===0?v/10+10:0;
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
/* the seller's calls: the first price, then each step down (never "last price": that would give the answer away) */
function first(n,k){const t=n.t||n.id;return ['This one? '+cap(t)+' yuan!','Very nice! '+cap(t)+' yuan!','For you, '+t+' yuan!'][k%3];}
function down(n,k){const t=n.t||n.id;return ['Okay, okay. '+cap(t)+' yuan.',cap(t)+' yuan. Okay?','Hmm. '+cap(t)+' yuan, then.'][k%3];}
const NO='Too expensive!',YES='Okay! Deal.';
const TONY={k:K,h:'#1e1e1e',s:'#d9a77c',p:'#c0504d',b:'#2b3e5c',sheet:'office-man'};
const SELL=[{k:K,h:'#2b2018',s:'#e8b88a',p:'#e8bc42',b:'#333',sheet:'passer-bo'},{k:K,h:'#555',s:'#f5d2b8',p:'#2e8b57',b:'#2b2b2b',sheet:'passer-lee'}];

MiniGames.titles.haggle='Bargain Street';
MiniGames.register('haggle',function(){
 const g={voice:'nar',rulebook:true,controls:'tap',clock:[0,18,20,22],cfg:{warm:2,rush:7},minWords:4,maxWords:8,title:'BARGAIN STREET',hintKey:true,
  card:{host:'Tony',goal:"Never pay the first price. Say yes only when you have the money."}};
 g.makeWords=function(list,ctx,opts){const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.cfg={warm:2,rush:[0,6,7,7][lv]};
  this.steps=[0,[1,2],[2,3],[3,4]][lv];
  const T=MiniGames.lib.takeWords;
  let nums=T(list,ctx,{takes:['number'],n:10,only:w=>val(w)>=11});
  if(nums.length<4)nums=T(list,ctx,{takes:['number'],n:10,only:w=>val(w)>=2});
  this.nums=nums.slice().sort((a,b)=>val(a)-val(b));
  this.things=T(list,ctx,{takes:['clothes'],n:8});
  /* the deal prices: never the highest number (there must be a higher first price to say no to) */
  const top=val(this.nums[this.nums.length-1]);return shuffle(this.nums.filter(n=>val(n)<top)).slice(0,lv>1?7:6);};
 g.init=function(rt){this.rt=rt;this.deal=null;this.wait=0.6;this.auto={};this.sayT=0;this.hop=0;this.k=0;this.shopper=null;this.seller=pick(SELL);};
 g.sp=function(){return Math.max(0.6,this.rt.speed());};
 g.drawHelp=function(){};
 g.speak=function(s,voice,slow){const v=this.rt.voice;this.rt.voice=voice||'nar';this.rt.say(s,slow);this.rt.voice=v;};
 g.onHear=function(){const d=this.deal;if(d&&!d.done)this.speak(d.said,'nar',this.rt.dir.slow);};
 /* a hint: the right answer to this price glows, and the price is said again (costs the coin, not a heart) */
 g.onHint=function(){const d=this.deal,rt=this.rt,turn=rt.turn;if(!d||d.done||!turn)return;if(!turn.hint){turn.hint=true;if(!turn.demo)rt.ctx.hints=(rt.ctx.hints|0)+1;Sound.pop&&Sound.pop();}
  d.glow=1.8;this.speak(d.said,'nar',true);};
 g.newDeal=function(t){const dv=val(t.word),V=this.nums.map(val);
  /* what she has: from the deal price up to just under the next price above it */
  const above=V.filter(v=>v>dv),nextUp=above.length?Math.min(...above):dv+10,purse=dv+Math.floor(Math.random()*Math.max(1,Math.min(10,nextUp-dv)));
  /* the steps down: prices above her purse, high to low, with the deal price's partner among them when it is higher */
  const n=pick(this.steps),hi=above.filter(v=>v>purse),p=partner(dv);let ladder=[];
  if(p>purse&&V.indexOf(p)>=0)ladder.push(p);
  shuffle(hi).forEach(v=>{if(ladder.length<n&&ladder.indexOf(v)<0)ladder.push(v);});
  if(!ladder.length)ladder.push(nextUp);
  ladder.sort((a,b)=>b-a);ladder.push(dv);
  const W=x=>this.nums.find(w=>val(w)===x)||{id:String(x),t:String(x)};
  this.k++;const thing=this.things.length?pick(this.things):null;
  this.deal={word:t.word,purse,ladder:ladder.map(W),i:0,thing,glow:0,done:0,said:'',t:0};this.auto={};this.say(t);};
 g.say=function(t){const d=this.deal,n=d.ladder[d.i];d.said=d.i===0?first(n,this.k):down(n,this.k+d.i);this.hop=0.3;this.speak(d.said,'nar',(t&&t.slow)||this.rt.dir.slow);};
 g.price=function(){const d=this.deal;return d?val(d.ladder[d.i]):0;};
 g.right=function(){return this.price()<=this.deal.purse?'yes':'no';};
 g.targets=function(){const d=this.deal;if(!d||d.done||!this.rt.turn||this.rt.turn.done)return [];return [{id:'no',x:72,y:138,w:86,h:28},{id:'yes',x:166,y:138,w:82,h:28}];};
 g.pick=function(id){const rt=this.rt,d=this.deal,turn=rt.turn;if(!d||d.done||!turn||turn.done)return;const n=d.ladder[d.i],ok=id===this.right();
  this.her=id==='yes'?YES:NO;this.herT=1.4;
  if(ok){rt.test(n.id,true);
   if(id==='no'){Sound.pick();d.i++;d.glow=0;this.auto={};this.say(turn);return;}
   rt.fxRight(206,152);if(turn.special&&rt.fxHearts)rt.fxHearts(206,144);CALL.say(this,pick(['Good deal!','Nice! You never pay the first price.','Well done!']));
   d.done=1;d.bought=1;rt.endTurn();this.wait=1.3/this.sp();Sound.coin&&Sound.coin();return;}
  /* wrong: too early (she paid too much) or too late (someone else buys it) */
  rt.test(n.id,false);rt.fxWrong(id==='yes'?206:114,152);if(!turn.missed)rt.markMiss();
  CALL.say(this,id==='yes'?'Too much! You only have \u00a5'+d.purse+'.':'Oh no, she bought it!',1.8);
  if(id==='no')this.shopper={x:330,t:0};d.done=1;d.glow=1.6;rt.endTurn();this.wait=1.8;};
 g.onTimeUp=function(turn){const d=this.deal;if(d){d.done=1;d.glow=1.6;}this.shopper={x:330,t:0};CALL.say(this,'Too slow! Someone else bought it.',1.6);this.rt.endTurn(turn);this.wait=1.6;};
 g.update=function(dt){const rt=this.rt;if(this.sayT>0)this.sayT-=dt;if(this.hop>0)this.hop-=dt;if(this.herT>0)this.herT-=dt;
  if(this.shopper){this.shopper.t+=dt;this.shopper.x+=(252-this.shopper.x)*Math.min(1,dt*3);if(this.shopper.t>2)this.shopper=null;}
  const d=this.deal;if(d&&d.glow>0)d.glow-=dt;
  if(!d||d.done){this.wait-=dt;if(this.wait<=0&&!rt.noMore){const t=rt.nextTurn();if(t){this.seller=pick(SELL);this.newDeal(t);}else this.deal=null;}}
  if(d&&!d.done&&rt.isAuto())CALL.auto(rt,this.auto,dt,this.right(),['yes','no'],id=>this.pick(id));};
 g.draw=function(c,t){const rt=this.rt,d=this.deal;
  /* Bargain Street at dusk: shop fronts, a string of lights, clothes hanging on a rail behind the stall */
  R(c,0,0,W,H,'#2d3557');R(c,0,60,W,70,'#5a4a6a');for(let x=0;x<W;x+=40){R(c,x,62,38,66,'#6a5878');R(c,x+6,72,26,20,'#f2c86a');R(c,x+7,73,24,8,'#ffe29a');}
  for(let x=0;x<W;x+=8){const y=56+Math.round(Math.sin(x/26)*3);R(c,x,y,8,1,'#1e1e22');if(x%16===0){R(c,x+2,y+1,3,3,(x/16)%3===0?'#ff9a8a':(x/16)%3===1?'#ffe29a':'#9ae0ff');}}
  R(c,0,128,W,52,'#7a7470');for(let x=0;x<W;x+=20)R(c,x,128,1,52,'#6c6662');
  R(c,180,64,120,2,K);[188,204,222,242,262,282].forEach((x,i)=>{R(c,x,66,1,4,K);R(c,x-6,70,13,18,K);R(c,x-5,71,11,16,['#c0504d','#3d6895','#e8bc42','#2e8b57','#9b8ec4','#f28c28'][i]);});
  /* the seller behind the table, the shopper who wants the same thing */
  person(c,266,110,this.seller,hopY(this.hop),true,true);
  if(this.shopper)person(c,this.shopper.x,130,CUST[2],0,true,true);
  R(c,190,104,110,6,K);R(c,191,104,108,5,'#c0504d');R(c,192,110,106,18,'#8e1c22');for(let x=196;x<296;x+=10)R(c,x,110,4,18,'#a83a3a');
  if(d&&d.thing&&!(d.done&&d.bought))drawIcon(c,d.thing,206,80,2);
  /* her and Tony, side by side on the street */
  person(c,62,130,PAL.me,0,false,true);person(c,92,130,TONY,0,false,true);
  /* her purse: what she has */
  if(d){frame(c,6,62,58,22,'#fdf8ec');R(c,10,68,10,10,K);R(c,11,69,8,8,'#c08a4e');R(c,13,66,4,3,K);txt(c,'\u00a5'+d.purse,40,73,K,12);}
  /* her two answers (her own words, always written) */
  if(d&&!d.done&&rt.state==='play'){const on=id=>this.rt.selId===id;
   frame(c,72,138,86,28,on('no')?'#ffd9d4':'#fbe3df','#8e1c22');wtxt(c,NO,115,152,'#8e1c22',10);
   frame(c,166,138,82,28,on('yes')?'#d4f3da':'#e3f6e7','#1f7a4c');wtxt(c,YES,207,152,'#1f7a4c',10);
   if(d.glow>0){const id=this.right();glow(c,id==='no'?72:166,138,id==='no'?86:82,28,t*2);}}
  if(this.herT>0&&this.her){const w=MiniGames.lib.txtW(c,this.her,9,true)+12;frame(c,Math.round(70-w/2+10),92,Math.round(w),14,'#fff');wtxt(c,this.her,80,99,K,9);}
  /* the seller's call */
  if(d&&!d.done)CALL.bubble(c,rt,d.said,null,{x:214,y:40});
  CALL.sayDraw(c,this);};
 /* every line this game can say, for the voice list (game/tools/minigame-lines.js) */
 g.allLines=function(){const out=[],seen={},add=s=>{if(!seen[s]){seen[s]=1;out.push(['nar',s]);}};
  Object.keys(VAL).forEach(id=>{if(VAL[id]<2)return;const n={id,t:id};for(let k=0;k<3;k++){add(first(n,k));add(down(n,k));}});add(NO);add(YES);return out;};
 return g;
});
})();
