/* EnglishTown mini-game: Lucky Draw (plans/february-build.md, D4: Mr Luk calls a number).
   February, Market Lane, Mr Luk's lucky draw. He turns the drum and calls the winning number ("The lucky number is
   fourteen!"). She holds a row of tickets and taps the one with that number before someone else claims the prize. Her
   tickets always hold the number's teen or ty partner when she has met it (forty for fourteen) and its neighbours, so the
   whole game is hearing the end of the number.
   The build list asked for a timing bar like Hopscotch's; the rulebook (choice E) takes timing out, because timing is not
   English and a phone can't time it the same way, so here she taps the ticket on every device.
   Tested words: the called number (the turn's word: a wrong ticket costs the heart once).
   Levels (rulebook 6): 1 written, 4 tickets; 2 written in the first half, 5 tickets; 3 voice only, 6 tickets. The drum
   turns faster and the other players lean in sooner as the round speeds up (the runner's clock).
   On the rulebook (plans/minigame-rulebook.md): the runner gives the clock, hearts, speed, levels, taps and keys.
   Words: numbers from the curriculum (takes). Code-drawn until Francis draws it. Every spoken line is in g.allLines()
   (Mr Luk's voice id; the narrator's file until February's voices exist). Needs minigames.js and callkit.js first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register||!MiniGames.call)return;
const {W,H,K,R,txt,wtxt,frame,glow,pick,shuffle,person,hopY,Sound,CUST}=MiniGames.lib;
const CALL=MiniGames.call;
const VAL={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,
 sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90,hundred:100};
const val=w=>VAL[String(w&&(w.id||w)).toLowerCase()]|0;
const partner=v=>v>=13&&v<=19?(v-10)*10:v>=30&&v<=90&&v%10===0?v/10+10:0;
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
function line(n,k){const t=n.t||n.id;return ['The lucky number is '+t+'!','Number '+t+'! Who has '+t+'?',cap(t)+'! '+cap(t)+' wins!'][k%3];}
const LUK={k:K,h:'#9a9a9a',s:'#e8b88a',p:'#c0504d',b:'#333',sheet:'driver'};
const PRIZE=[['#c08a4e','#8a5a32'],['#ef8fb4','#c0507a'],['#5aa0d8','#2f6fa8'],['#e8bc42','#b08a20'],['#2e9b57','#1f6a3c']];

MiniGames.titles.lucky='Lucky Draw';
MiniGames.register('lucky',function(){
 const g={voice:'luk',rulebook:true,controls:'tap',clock:[0,9,10,11],cfg:{warm:2,rush:9},minWords:4,maxWords:10,title:'LUCKY DRAW',hintKey:true,
  card:{host:'Mr Luk',goal:'Listen for the lucky number. Tap your ticket if you have it.'}};
 g.makeWords=function(list,ctx,opts){const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.nT=[0,4,5,6][lv];this.cfg={warm:2,rush:[0,8,9,10][lv]};
  const T=MiniGames.lib.takeWords;let nums=T(list,ctx,{takes:['number'],n:10,only:w=>val(w)>=11});
  if(nums.length<4)nums=T(list,ctx,{takes:['number'],n:10,only:w=>val(w)>=1});this.nums=nums;return nums.slice();};
 g.init=function(rt){this.rt=rt;this.call=null;this.wait=0.8;this.auto={};this.sayT=0;this.hop=0;this.k=0;this.spin=0;this.won=[];this.lean=0;this.flash=0;};
 g.sp=function(){return Math.max(0.6,this.rt.speed());};
 g.drawHelp=function(){};
 g.onHear=function(){if(this.call)this.rt.say(this.call.said,this.rt.dir.slow);};
 g.onHint=function(){if(!this.call)return;this.rt.hint();this.call.glow=1.6;};
 g.numW=function(v){const D=(window.DATA&&DATA.WORDS)||{};const id=Object.keys(VAL).find(k=>VAL[k]===v);return this.nums.find(n=>val(n)===v)||(id&&D[id])||null;};
 g.newCall=function(t){const w=t.word,v=val(w),out=[v],add=x=>{if(x>0&&out.length<this.nT&&out.indexOf(x)<0&&this.numW(x))out.push(x);};
  add(partner(v));add(v+1);add(v-1);this.rt.choices(w,this.nT,this.nums).forEach(n=>add(val(n)));shuffle(this.nums).forEach(n=>add(val(n)));
  if(out.length<3)[v+2,v-2,v+10,v-10].forEach(add);
  const step=this.nT>5?30:34,x0=Math.round(160-((out.length-1)*step+28)/2);
  this.tickets=shuffle(out).map((x,i)=>({v:x,id:'t-'+x,x:x0+i*step,y:128,shake:0,tilt:(i%2?1:-1)}));
  this.k++;this.call={word:w,said:line(w,this.k),glow:0,done:0};this.auto={};this.spin=1.2;this.hop=0.3;this.lean=0;
  this.rt.say(this.call.said,t.slow||this.rt.dir.slow);};
 g.targets=function(){const c=this.call;if(!c||c.done||!this.rt.turn||this.rt.turn.done)return [];return this.tickets.map(tk=>({id:tk.id,x:tk.x,y:tk.y,w:28,h:30}));};
 g.pick=function(id){const rt=this.rt,c=this.call,turn=rt.turn;if(!c||c.done||!turn||turn.done)return;const tk=this.tickets.find(x=>x.id===id);if(!tk)return;
  if(tk.v===val(c.word)){rt.test(c.word.id,true);rt.fxRight(tk.x+14,tk.y+10);if(turn.special&&rt.fxHearts)rt.fxHearts(tk.x+14,tk.y);tk.won=1;this.flash=0.8;
   this.won.push(pick(PRIZE));if(this.won.length>6)this.won.shift();CALL.say(this,pick(['A winner! Here is your prize!','Lucky you!','Congratulations!']));this.hop=0.3;
   c.done=1;rt.endTurn();this.wait=1.2/this.sp();Sound.coin&&Sound.coin();return;}
  tk.shake=0.5;rt.fxWrong(tk.x+14,tk.y+12);rt.test(c.word.id,false);
  CALL.say(this,partner(val(c.word))===tk.v?'Listen to the end of the number!':'Not that one. Listen again.');if(!turn.missed)rt.markMiss();else Sound.boing&&Sound.boing();};
 g.onTimeUp=function(turn){const c=this.call;if(c){c.glow=1.6;c.done=1;}CALL.say(this,'Too slow! Somebody else won it.',1.6);this.lean=1;this.rt.endTurn(turn);this.wait=1.6;};
 g.update=function(dt){const rt=this.rt;if(this.sayT>0)this.sayT-=dt;if(this.hop>0)this.hop-=dt;if(this.flash>0)this.flash-=dt;
  this.spin=Math.max(0,this.spin-dt);(this.tickets||[]).forEach(tk=>{if(tk.shake>0)tk.shake-=dt;});
  const c=this.call;if(c&&c.glow>0)c.glow-=dt;
  /* the other players lean in as the clock runs down */
  const cl=rt.turn&&rt.turn.clock;if(c&&!c.done&&cl&&cl.max)this.lean=Math.max(this.lean,1-cl.t/cl.max);else if(this.lean>0)this.lean=Math.max(0,this.lean-dt);
  if(!c||c.done){this.wait-=dt;if(this.wait<=0&&!rt.noMore){const t=rt.nextTurn();if(t)this.newCall(t);else this.call=null;}}
  if(c&&!c.done&&rt.isAuto())CALL.auto(rt,this.auto,dt,'t-'+val(c.word),this.tickets.map(x=>x.id),id=>this.pick(id));};
 g.draw=function(c,t){const rt=this.rt,cl=this.call;
  /* the stall: red and gold, the prize shelf, the drum on its stand, Mr Luk beside it */
  R(c,0,0,W,H,'#7a1c22');for(let x=0;x<W;x+=20)R(c,x,0,10,110,'#8e1c22');
  R(c,0,52,W,3,'#e8bc42');R(c,0,108,W,4,'#e8bc42');
  R(c,206,58,108,4,'#5e3a24');R(c,206,84,108,4,'#5e3a24');
  for(let i=0;i<8;i++){const p=PRIZE[i%5],x=212+(i%4)*25,y=i<4?44:70;R(c,x,y,16,14,K);R(c,x+1,y+1,14,12,p[0]);R(c,x+7,y+1,2,12,p[1]);R(c,x+1,y+6,14,2,p[1]);}
  const sp=this.spin>0?this.spin*9:0.4,a=t*sp;
  R(c,104,96,4,14,K);R(c,148,96,4,14,K);for(let y=-16;y<=16;y++){const w=Math.round(22*Math.sqrt(Math.max(0,1-(y*y)/256)));R(c,128-w,80+y,w*2,1,K);if(w>1)R(c,128-w+1,80+y,w*2-2,1,'#e8bc42');}
  for(let i=0;i<6;i++){const ang=a+i*Math.PI/3,x=128+Math.round(Math.cos(ang)*18),y=80+Math.round(Math.sin(ang)*14);R(c,x-1,y-1,3,3,'#8e1c22');}
  R(c,124,76,8,8,K);R(c,125,77,6,6,'#c0504d');R(c,150,78,10,3,K);
  person(c,176,110,LUK,hopY(this.hop),true,true);
  /* the other players leaning in from the sides */
  const ln=Math.round(this.lean*10);person(c,18+ln,124,CUST[0],0,false,true);person(c,302-ln,124,CUST[4],0,true,true);
  /* the prizes she has won */
  this.won.forEach((p,i)=>{const x=64+i*14;R(c,x,106,12,10,K);R(c,x+1,107,10,8,p[0]);R(c,x+5,107,2,8,p[1]);});
  /* the counter and her tickets */
  R(c,60,116,200,6,K);R(c,61,117,198,4,'#c08a4e');
  (this.tickets||[]).forEach(tk=>{const sx=tk.x+(tk.shake>0?(Math.floor(tk.shake*30)%2?1:-1):0),on=cl&&!cl.done;
   R(c,sx,tk.y,28,30,K);R(c,sx+1,tk.y+1,26,28,tk.won&&this.flash>0?'#ffe9a8':'#fff3d6');R(c,sx+1,tk.y+1,26,6,'#c0504d');
   for(let i=0;i<6;i++)R(c,sx+3+i*4,tk.y+27,2,1,'#c9b28a');txt(c,String(tk.v),sx+14,tk.y+17,on?K:'#777',12);
   if(cl&&cl.glow>0&&tk.v===val(cl.word))glow(c,sx,tk.y,28,30,t*2);});
  if(cl&&!cl.done)CALL.bubble(c,rt,cl.said,null,{x:150,y:31});
  CALL.sayDraw(c,this);};
 g.allLines=function(){const out=[],seen={},add=s=>{if(!seen[s]){seen[s]=1;out.push(['luk',s]);}};
  Object.keys(VAL).forEach(id=>{for(let k=0;k<3;k++)add(line({id,t:id},k));});return out;};
 return g;
});
})();
