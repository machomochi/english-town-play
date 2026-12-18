/* EnglishTown mini-game: Late for Work (her flat, with him). January pick, idea 263 (plans/minigame-ideas.md).
   It is a busy morning and he can't find anything: "Have you seen my phone? I'm late!" His things lie around the messy flat
   (on the bed, the sofa, the table, the shelf, the floor). She taps the right one and hands it to him; he puts it down
   somewhere else again later, so the mess moves through the round. The wall clock runs towards the minibus.
   On the rulebook (plans/minigame-rulebook.md): the runner gives the clock, hearts, speed, levels, taps and keys.
   A wrong thing costs a heart once per question; time up shows where it was.
   Levels: 1 written, 4 things out; 2 written in the first half of the round, 5 things; 3 voice only, 6 things.
   Words: his things from the curriculum (takes: home and clothes, only things a person mislays), never typed here.
   Needs minigames.js and callkit.js loaded first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register||!MiniGames.call)return;
const {W,H,K,R,txt,wtxt,frame,glow,rnd,pick,shuffle,drawIcon,person,hopY,Sound,PAL}=MiniGames.lib;
const CALL=MiniGames.call;
/* things a person really loses in a flat in the morning */
const LOST=new Set(['key','phone','book','letter','photo','glasses','bag','umbrella','hat','cap','shoes','socks','scarf','cup']);
/* where things can lie (centres, game pixels): bed, pillow, bedside table, table, sofa, floor, the windowsill, by the wall */
const SPOTS0=[[34,100],[72,106],[110,88],[140,104],[176,100],[228,92],[266,96],[104,140],[150,148],[200,142],[252,146],[64,58],[286,132]];
/* in the painted bedroom (assets/world/room-home.png): the bed, the bedside table, the stool, the wardrobe, the hat stand, the shelf,
   the rug, the bag rack and the floor between them */
const SPOTS1=[[34,78],[40,108],[72,70],[112,100],[150,88],[190,76],[226,106],[244,82],[276,80],[300,108],[106,146],[160,150],[210,148]];
let SPOTS=SPOTS1;
const MANY=w=>/s$/.test(w.t);
const LINES=w=>MANY(w)?["I can't find my "+w.t+'!','Have you seen my '+w.t+'?','Where are my '+w.t+"? I'm late!"]
 :["I can't find my "+w.t+'!','Have you seen my '+w.t+'?',"Where's my "+w.t+"? I'm late!"];

MiniGames.titles.late='Late for Work';
MiniGames.register('late',function(){
 const g={voice:'bf',rulebook:true,controls:'tap',clock:[0,15,14,13],cfg:{warm:2,rush:8},minWords:5,maxWords:9,title:'LATE FOR WORK',hintKey:true,
  card:{art:'him',host:'Daniel',goal:'Find his things before the bus goes.'}};
 /* his name on the card, as set in config.js (title case) */
 {const n=String((window.CONFIG&&CONFIG.boyfriendName)||'Daniel');g.card.host=n.charAt(0).toUpperCase()+n.slice(1).toLowerCase();}
 g.makeWords=function(list,ctx,opts){const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.cfg={warm:2,rush:[0,12,13,14][lv]};this.n=[0,4,5,6][lv];
  return MiniGames.lib.takeWords(list,ctx,{takes:['home','clothes','tableware'],n:[0,6,7,8][lv],only:w=>LOST.has(w.id)});};
 g.init=function(rt){this.rt=rt;this.out=[];this.ask=null;this.wait=0.6;this.auto={};this.sayT=0;this.hop=0;this.clockT=0;
  const free=shuffle(SPOTS.map((p,i)=>i));rt.words.slice(0,this.n).forEach((w,i)=>this.out.push({w,spot:free[i],shake:0,drop:0}));};
 g.sp=function(){return Math.max(0.6,this.rt.speed());};
 g.drawHelp=function(){};
 g.onHear=function(){if(this.ask)this.rt.say(this.ask.said,this.rt.dir.slow);};
 g.onHint=function(){if(!this.ask)return;this.rt.hint();this.ask.glow=1.6;};
 g.freeSpot=function(not){const used=new Set(this.out.map(o=>o.spot));const f=shuffle(SPOTS.map((p,i)=>i).filter(i=>!used.has(i)&&i!==not));return f.length?f[0]:not;};
 /* the thing he asks for is always somewhere in the room; the tricky ones (rt.choices) are out too */
 g.newAsk=function(t){const w=t.word;let o=this.out.find(x=>x.w.id===w.id);
  if(!o){const keep=new Set(this.rt.choices(w,this.n-1).map(v=>v.id));let drop=this.out.find(x=>!keep.has(x.w.id))||this.out[0];
   if(this.out.length<this.n)this.out.push(o={w,spot:this.freeSpot(),shake:0,drop:0.3});else{drop.w=w;drop.drop=0.3;o=drop;}}
  this.ask={word:w,said:pick(LINES(w)),glow:0,done:0,tried:{}};this.auto={};this.hop=0.3;this.rt.say(this.ask.said,t.slow||this.rt.dir.slow);};
 g.box=function(o){const p=SPOTS[o.spot];return {x:p[0]-13,y:p[1]-13,w:26,h:26};};
 g.targets=function(){if(!this.ask||this.ask.done||!this.rt.turn||this.rt.turn.done)return [];return this.out.map(o=>Object.assign({id:o.w.id},this.box(o)));};
 g.pick=function(id){const rt=this.rt,a=this.ask,turn=rt.turn;if(!a||a.done||!turn||turn.done)return;const o=this.out.find(x=>x.w.id===id);if(!o)return;const b=this.box(o);
  if(id===a.word.id){Sound.pick();rt.fxRight(b.x+13,b.y+13);if(turn.special)rt.fxHearts(b.x+13,b.y);CALL.say(this,pick(['Thank you!','Oh, there it is!','You are a star!']));
   o.fly={x:b.x+13,y:b.y+13,t:0};a.done=1;rt.endTurn();this.wait=1.0/this.sp();return;}
  if(a.tried[id])return;a.tried[id]=1;o.shake=0.5;rt.fxWrong(b.x+13,b.y+13);if(!turn.missed)rt.markMiss();else Sound.boing();CALL.say(this,'No, not that!');};
 g.onTimeUp=function(turn){const a=this.ask;if(a){a.glow=1.6;a.done=1;}CALL.say(this,'Oh, there it was!',1.6);this.rt.endTurn(turn);this.wait=1.6;};
 g.update=function(dt){const rt=this.rt;if(this.sayT>0)this.sayT-=dt;if(this.hop>0)this.hop-=dt;this.clockT+=dt*this.sp();
  if(this.ask&&this.ask.glow>0)this.ask.glow-=dt;
  this.out.forEach(o=>{if(o.shake>0)o.shake-=dt;if(o.drop>0)o.drop-=dt;
   /* he takes it, and later puts it down somewhere else: the mess moves */
   if(o.fly){o.fly.t+=dt*2.2;if(o.fly.t>=1){o.fly=null;o.spot=this.freeSpot(o.spot);o.drop=0.3;}}});
  const a=this.ask;if(!a||a.done){this.wait-=dt;if(this.wait<=0&&!rt.noMore&&!this.out.some(o=>o.fly)){const t=rt.nextTurn();if(t)this.newAsk(t);else this.ask=null;}}
  if(a&&!a.done&&rt.isAuto())CALL.auto(rt,this.auto,dt,a.word.id,this.out.map(o=>o.w.id),id=>this.pick(id));};
 g.draw=function(c,t){const rt=this.rt,a=this.ask;
  /* the flat: back wall, window, door, wooden floor, a rug */
  const painted=CALL.room(c,'room-home');SPOTS=painted?SPOTS1:SPOTS0;
  if(!painted){
  R(c,0,0,W,H,'#f1e4cc');R(c,0,70,W,110,'#c8945c');for(let y=74;y<H;y+=10)R(c,0,y,W,1,'#b8844e');R(c,0,70,W,2,'#8a5a32');
  frame(c,40,34,48,34,'#bfe4fa','#6b4a2e');R(c,63,35,2,32,'#6b4a2e');R(c,41,50,46,2,'#6b4a2e');R(c,44,60,40,8,'#f6e3ea');
  frame(c,104,18,32,54,'#a0522d','#5e3a24');R(c,130,46,3,3,'#f2c230');
  /* the wall clock: the hand runs towards the bus */
  }
  frame(c,10,38,22,22,'#fff');R(c,20,48,2,2,K);const ang=-Math.PI/2+(this.clockT*0.15)%(Math.PI*2);for(let k=1;k<8;k++)R(c,21+Math.round(Math.cos(ang)*k),49+Math.round(Math.sin(ang)*k),1,1,'#d2483c');R(c,21,42,1,6,K);
  if(!painted){
  c.globalAlpha=0.6;R(c,92,120,140,48,'#b0527a');c.globalAlpha=1;R(c,96,124,132,40,'#c86a92');
  /* bed with a pillow and a crumpled duvet */
  frame(c,8,86,90,40,'#f3f5f6','#5e3a24');R(c,10,88,24,12,'#fff');R(c,36,92,60,32,'#85aacc');R(c,44,98,20,2,'#6e93b5');R(c,70,108,18,2,'#6e93b5');R(c,8,124,4,10,'#5e3a24');R(c,94,124,4,10,'#5e3a24');
  /* table and a chair */
  frame(c,124,94,68,8,'#a87444','#5e3a24');R(c,128,102,4,22,'#5e3a24');R(c,184,102,4,22,'#5e3a24');frame(c,196,104,14,18,'#b8844e','#5e3a24');
  /* sofa and the shelf */
  frame(c,208,78,84,30,'#3f8a52','#2b5a3a');R(c,210,98,80,12,'#57a865');R(c,208,108,4,8,'#2b5a3a');R(c,288,108,4,8,'#2b5a3a');
  frame(c,100,96,20,30,'#a87444','#5e3a24');R(c,102,108,16,1,'#5e3a24');frame(c,240,40,30,22,'#fdf8ec','#6b4a2e');R(c,244,44,22,14,'#85aacc');R(c,250,50,10,6,'#3f8a52');
  /* bits of mess that are not his things */
  R(c,118,150,16,6,'#e8bc42');R(c,119,151,14,4,'#f2d27a');R(c,276,136,14,8,'#d2483c');R(c,20,104,10,6,'#f6e3ea');R(c,272,82,10,10,'#ef8fb4');}
  /* his things */
  this.out.forEach(o=>{if(o.fly)return;const b=this.box(o),sx=b.x+(o.shake>0?(Math.floor(o.shake*30)%2?1:-1):0),dy=o.drop>0?-Math.round(o.drop*20):0;
   R(c,sx+3,b.y+23,20,3,'rgba(0,0,0,0.18)');drawIcon(c,o.w,sx+1,b.y+1+dy,2);if(a&&a.glow>0&&o.w.id===a.word.id)glow(c,sx,b.y,26,26,t*2);});
  /* him by the door, ready to go; a thing she found flies to him */
  person(c,120,78,PAL.bf,hopY(this.hop),false,true);
  this.out.forEach(o=>{if(!o.fly)return;const e=Math.min(1,o.fly.t),x=o.fly.x+(120-o.fly.x)*e,y=o.fly.y+(60-o.fly.y)*e-Math.sin(e*Math.PI)*20;drawIcon(c,o.w,x-6,y-6,1);});
  if(a&&!a.done)CALL.bubble(c,rt,a.said,a.word,{x:170,y:31});
  CALL.sayDraw(c,this);};
 g.allLines=function(D){const out=[];LOST.forEach(id=>{if(D&&D[id])LINES(D[id]).forEach(l=>out.push(['bf',l]));});return out;};
 return g;
});
})();
