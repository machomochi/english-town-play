/* EnglishTown mini-game: Leo's Scoops (plans/february-build.md, D2 "Stack": ice cream scoops in the order Leo says).
   February, Market Lane, Leo's ice cream shop. Leo takes the orders at the window and calls them to her at the freezer:
   "Chocolate first, then strawberry on top, please." She taps the tubs in that order and the scoops stack up, bottom first.
   At level 2 the order also says "in a cone" or "in a cup", so she picks that first.
   Tested words: the flavours (the turn's flavour costs the heart; the others are recorded) and cone or cup when asked.
   Levels (rulebook 6): 1 one scoop, written, 3 tubs; 2 two scoops and the cone or cup, written in the first half, 4 tubs;
   3 three scoops in a cone, voice only, 5 tubs. The queue at the window grows faster as the round speeds up.
   On the rulebook (plans/minigame-rulebook.md): the runner gives the clock, hearts, speed, levels, taps and keys.
   Words: flavours from the curriculum's fruit and food words (takes); TASTE only says which of them an ice cream shop
   would really sell and what colour that ice cream is. Code-drawn until Francis draws it. Every spoken line is in
   g.allLines() for the voice builder (Leo's voice id; the narrator's file until February's voices exist).
   Needs minigames.js and callkit.js first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register||!MiniGames.call)return;
const {W,H,K,R,txt,wtxt,frame,glow,pick,shuffle,drawIcon,person,hopY,Sound,CUST}=MiniGames.lib;
const CALL=MiniGames.call;
/* the flavours an ice cream shop sells: the ice cream's colour and its darker edge */
const TASTE={strawberry:['#f4a6c0','#d8708f'],chocolate:['#8a5232','#5e3420'],mango:['#ffc24a','#e0962a'],lemon:['#fff2a0','#e0cf60'],
 banana:['#f7e7a0','#d9c470'],peach:['#ffc6a0','#e89a70']};
const LEO={k:K,h:'#2b2018',s:'#f0c9a0',p:'#ef8fb4',b:'#3d405b',sheet:'student'};
const ORD=['first','then','then'];
/* Leo's calls, bottom scoop first, in whole sentences */
function line(fl,box,k){const t=fl.map(f=>f.t||f.id);
 if(t.length===1)return ['One '+t[0]+' ice cream, please.','A '+t[0]+' ice cream, please!'][k%2];
 const inA=box?(box==='cup'?'In a cup: ':'In a cone: '):'';
 if(t.length===2)return inA+cap(t[0])+' first, then '+t[1]+' on top, please.';
 return inA+cap(t[0])+' first, then '+t[1]+', then '+t[2]+' on top.';}
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
function oval(c,cx,cy,rx,ry,col){for(let y=-ry;y<=ry;y++){const w=Math.round(rx*Math.sqrt(Math.max(0,1-(y*y)/(ry*ry))));if(w>0)R(c,cx-w,cy+y,w*2,1,col);}}
function scoop(c,x,y,f){const [a,d]=TASTE[f]||['#eee','#bbb'];oval(c,x,y,10,7,K);oval(c,x,y,9,6,a);R(c,x-9,y+3,18,2,d);R(c,x-4,y-4,3,2,'#ffffff');}
function cone(c,x,y){for(let i=0;i<22;i++){const w=Math.round(10-i*0.42);R(c,x-w-1,y+i,w*2+2,1,K);R(c,x-w,y+i,w*2,1,i%4===0?'#c08a4e':'#e0b070');}}
function cup(c,x,y){R(c,x-11,y,22,16,K);R(c,x-10,y+1,20,14,'#f7f7f5');R(c,x-10,y+5,20,3,'#ef8fb4');R(c,x-12,y-1,24,2,K);}

MiniGames.titles.icecream="Leo's Scoops";
MiniGames.register('icecream',function(){
 const g={voice:'leo',rulebook:true,controls:'tap',clock:[0,14,18,22],cfg:{warm:2,rush:7},minWords:4,maxWords:8,title:"LEO'S SCOOPS",hintKey:true,
  card:{host:'Leo',goal:'Make each ice cream in the order Leo says.'}};
 g.makeWords=function(list,ctx,opts){const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.nTub=[0,3,4,5][lv];this.cfg={warm:2,rush:[0,6,6,6][lv]};
  this.fl=MiniGames.lib.takeWords(list,ctx,{takes:['fruit','food'],n:7,only:w=>!!TASTE[w.id]});
  const D=(window.DATA&&DATA.WORDS)||{};this.boxes=lv===2?['cone','cup'].filter(id=>D[id]):[];
  return this.fl.slice();};
 g.init=function(rt){this.rt=rt;this.ord=null;this.wait=0.6;this.auto={};this.sayT=0;this.hop=0;this.queue=[];this.arrive=1;this.k=0;this.made=[];
  for(let i=0;i<2;i++)this.queue.push({pal:pick(CUST),x:340});};
 g.sp=function(){return Math.max(0.6,this.rt.speed());};
 g.drawHelp=function(){};
 g.onHear=function(){if(this.ord)this.rt.say(this.ord.said,this.rt.dir.slow);};
 g.onHint=function(){if(!this.ord)return;this.rt.hint();this.ord.glow=1.6;};
 g.newOrder=function(t){const lv=this.level,w=t.word,n=lv,others=shuffle(this.fl.filter(f=>f.id!==w.id));
  /* the turn's flavour is in the order, at a random place in it */
  const fl=[w];for(const f of others)if(fl.length<n)fl.push(f);const sh=shuffle(fl);
  const box=this.boxes.length?pick(this.boxes):null;this.k++;
  const need=(box?[{kind:'box',id:box}]:[]).concat(sh.map(f=>({kind:'fl',id:f.id,w:f})));
  /* the tubs: every flavour of the order, then the ones she mixes up with the turn's, then the rest */
  const ids=sh.map(f=>f.id);this.rt.choices(w,this.nTub,this.fl).concat(others).forEach(f=>{if(ids.length<Math.max(this.nTub,ids.length)&&ids.indexOf(f.id)<0)ids.push(f.id);});
  const step=this.nTub>4?35:38,x0=Math.round(160-ids.length*step/2)+2;
  this.tubs=shuffle(ids).map((id,i)=>({id,w:this.fl.find(f=>f.id===id)||{id,t:id},x:x0+i*step,y:114,shake:0}));
  const q=this.queue.shift()||{pal:pick(CUST)};this.queue.push({pal:pick(CUST),x:340});
  this.ord={word:w,fl:sh,box,need,k:0,said:line(sh,box,this.k),pal:q.pal,x:q.x||320,glow:0,done:0,leave:0,made:[],held:box?null:'cone',tried:{}};this.auto={};
  this.rt.say(this.ord.said,t.slow||this.rt.dir.slow);};
 g.targets=function(){const o=this.ord;if(!o||o.done||!this.rt.turn||this.rt.turn.done)return [];
  const out=this.tubs.map(tb=>({id:tb.id,x:tb.x,y:tb.y,w:32,h:34}));
  if(o.box)out.push({id:'b-cone',x:80,y:62,w:28,h:30},{id:'b-cup',x:112,y:62,w:28,h:30});return out;};
 g.pick=function(id){const rt=this.rt,o=this.ord,turn=rt.turn;if(!o||o.done||!turn||turn.done)return;const st=o.need[o.k];if(!st)return;
  const turnStep=st.kind==='fl'&&st.id===o.word.id;
  if(String(id).startsWith('b-')){const b=id.slice(2);
   if(st.kind!=='box'){if(o.held){Sound.boing&&Sound.boing();CALL.say(this,'You have it already. Now the ice cream!');}return;}
   if(b===st.id){rt.test(b,true);o.held=b;o.k++;Sound.pick();this.hop=0.2;}else{rt.test(st.id,false);rt.fxWrong(b==='cone'?94:126,76);Sound.boing&&Sound.boing();CALL.say(this,'Not that one. Listen again.');}return;}
  const tb=this.tubs.find(v=>v.id===id);if(!tb)return;
  if(st.kind==='box'){Sound.boing&&Sound.boing();CALL.say(this,'A cone or a cup first!');return;}
  if(id===st.id){rt.test(id,true);o.made.push(id);o.k++;Sound.pick();
   if(o.k>=o.need.length){rt.fxRight(186,62);if(turn.special&&rt.fxHearts)rt.fxHearts(186,54);CALL.say(this,pick(['Perfect! Thank you!','Yum! Thanks!','Beautiful!']));this.hop=0.3;o.done=1;o.leave=0;rt.endTurn();this.wait=1.3/this.sp();}
   return;}
  /* the wrong flavour, or a flavour of the order at the wrong place */
  tb.shake=0.5;rt.fxWrong(tb.x+16,tb.y+12);const inOrder=o.fl.some(f=>f.id===id);
  rt.test(st.id,false);CALL.say(this,inOrder?'Not yet! Listen to the order.':'Hmm, they didn\'t ask for that.');
  if(turnStep&&!turn.missed)rt.markMiss();else if(!turnStep&&inOrder&&id===o.word.id&&!turn.missed)rt.markMiss();else Sound.boing&&Sound.boing();};
 g.onTimeUp=function(turn){const o=this.ord;if(o){o.glow=1.6;o.done=1;o.leave=0;}CALL.say(this,'Too slow! They went home.',1.6);this.rt.endTurn(turn);this.wait=1.6;};
 g.update=function(dt){const rt=this.rt;if(this.sayT>0)this.sayT-=dt;if(this.hop>0)this.hop-=dt;
  (this.tubs||[]).forEach(tb=>{if(tb.shake>0)tb.shake-=dt;});
  this.arrive-=dt*this.sp()*0.3;if(this.arrive<=0){this.arrive=1;if(this.queue.length<3)this.queue.push({pal:pick(CUST),x:340});}
  this.queue.forEach((q,i)=>{const tx=300+i*10;q.x+=(tx-q.x)*Math.min(1,dt*3);});
  const o=this.ord;if(o){if(o.glow>0)o.glow-=dt;o.x+=(272-o.x)*Math.min(1,dt*4);if(o.done)o.leave+=dt;}
  if(!o||o.done){this.wait-=dt;if(this.wait<=0&&!rt.noMore){const t=rt.nextTurn();if(t)this.newOrder(t);else this.ord=null;}}
  if(o&&!o.done&&rt.isAuto()){const st=o.need[o.k];if(st){const right=st.kind==='box'?'b-'+st.id:st.id,all=st.kind==='box'?['b-cone','b-cup']:this.tubs.map(t=>t.id);
   CALL.auto(rt,this.auto,dt,right,all,id=>this.pick(id));}}};
 g.draw=function(c,t){const rt=this.rt,o=this.ord;
  /* the shop: pastel stripes, a menu board, the window where Leo takes orders, the freezer with its glass front */
  R(c,0,0,W,H,'#fdeef3');for(let x=0;x<W;x+=16)R(c,x,0,8,104,'#f8dde7');
  frame(c,224,50,92,52,'#cfe6f0','#8a5a32');R(c,226,52,88,4,'#ffffff');
  this.queue.forEach(q=>person(c,q.x,104,q.pal,0,true,true));
  if(o){const lx=o.done?o.x+Math.min(1,o.leave)*90:o.x;person(c,lx,104,o.pal,0,true,true);}
  person(c,40,104,LEO,hopY(this.hop),false,true);
  R(c,0,100,W,6,K);R(c,0,101,W,4,'#ef8fb4');R(c,0,106,W,74,'#f7f7f5');for(let x=0;x<W;x+=24)R(c,x,106,1,74,'#e6e0e6');
  /* the cone or cup and the scoops so far, bottom first (on the counter, above the freezer) */
  if(o){const held=o.held,bx=186;if(held==='cup')cup(c,bx,84);else if(held==='cone')cone(c,bx,80);
   o.made.forEach((f,i)=>scoop(c,bx,(held==='cup'?82:78)-i*9,f));
   if(o.fl.length>1){for(let i=0;i<o.fl.length;i++){const x=214+i*14,y=60;frame(c,x,y,12,12,i<o.made.length?'#bfe8c8':'#fdf8ec');txt(c,String(i+1),x+6,y+6,K,9);}}}
  if(o&&o.box){[['cone',94],['cup',126]].forEach(([b,x])=>{frame(c,x-14,62,28,30,o.held===b?'#ffe9a8':'#fdf8ec');if(b==='cone')cone(c,x,68);else cup(c,x,70);
   if(o.glow>0&&o.k===0)if(o.box===b)glow(c,x-14,62,28,30,t*2);});}
  /* the freezer: a tub of each flavour with its fruit on the label */
  frame(c,66,110,188,46,'#bfe4fa','#5e7080');
  (this.tubs||[]).forEach(tb=>{const sx=tb.x+(tb.shake>0?(Math.floor(tb.shake*30)%2?1:-1):0),col=TASTE[tb.id]||['#eee','#bbb'];
   R(c,sx,tb.y+14,32,20,K);R(c,sx+1,tb.y+15,30,18,'#dfe8ee');R(c,sx+2,tb.y+16,28,8,col[0]);R(c,sx+2,tb.y+22,28,2,col[1]);
   frame(c,sx+4,tb.y-2,24,16,'#ffffff');drawIcon(c,tb.w,sx+10,tb.y,1);
   if(o&&o.glow>0){const st=o.need[o.k];if(st&&st.id===tb.id)glow(c,sx,tb.y-2,32,36,t*2);}});
  if(o&&!o.done)CALL.bubble(c,rt,o.said,null,{x:150,y:44});
  CALL.sayDraw(c,this);};
 /* every line this game can say, for the voice list (game/tools/minigame-lines.js): one flavour, two in a cone or a cup,
    or three, in Leo's voice. */
 g.allLines=function(D){const out=[],seen={},add=s=>{if(!seen[s]){seen[s]=1;out.push(['leo',s]);}};const F=Object.keys(TASTE).map(id=>({id,t:id}));
  F.forEach(a=>{add(line([a],null,0));add(line([a],null,1));F.forEach(b=>{if(b.id===a.id)return;[null,'cone','cup'].forEach(bx=>add(line([a,b],bx,0)));
   F.forEach(c=>{if(c.id===a.id||c.id===b.id)return;add(line([a,b,c],null,0));});});});return out;};
 return g;
});
})();
