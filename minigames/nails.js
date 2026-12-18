/* EnglishTown mini-game: Kiki's Nails (plans/february-build.md, D3 "Paint and style").
   February, Market Lane, Kiki's nail salon. A customer sits down and puts out her hands; Kiki says what she wants ("Pink,
   please." / "Pink on this hand, and gold on that hand."). She picks the bottle, then taps the hand to paint it, before the
   next customer sits down. "This hand" is the one near her, "that hand" the one further away: February's this and that.
   Tested words: the colours (the turn's colour costs the heart; the other is recorded) and this or that when it is said.
   Levels (rulebook 6): 1 one hand, written, 4 bottles; 2 two hands with this and that, written in the first half,
   5 bottles; 3 two hands, voice only, 6 bottles. The waiting chairs fill faster as the round speeds up.
   On the rulebook (plans/minigame-rulebook.md): the runner gives the clock, hearts, speed, levels, taps and keys.
   Words: colours from the curriculum (takes: colour), drawn in the word's own colour. Code-drawn until Francis draws it.
   Every spoken line is in g.allLines() (Kiki's voice id; the narrator's file until February's voices exist).
   Needs minigames.js and callkit.js first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register||!MiniGames.call)return;
const {W,H,K,R,txt,wtxt,frame,glow,pick,shuffle,person,hopY,Sound,CUST}=MiniGames.lib;
const CALL=MiniGames.call;
/* a colour word's paint: the word's own colour from the curriculum, or these */
const PAINT={red:'#e03a2a',blue:'#2f6fd0',green:'#2e9b57',yellow:'#ffd43b',black:'#1a1a1a',white:'#f7f7f5',pink:'#ef8fb4',purple:'#8a5ab0',
 brown:'#8a5a32',grey:'#9a9a9a',gold:'#c99a2e',silver:'#c8ccd4',orange:'#f28c28'};
const col=w=>PAINT[w.id]||w.col||'#ccc';
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
function line(a,b,k){const s=a.t||a.id;if(!b)return [cap(s)+', please.','Can I have '+s+' nails, please?'][k%2];
 return cap(s)+' on this hand, and '+(b.t||b.id)+' on that hand.';}
const KIKI={k:K,h:'#3b2418',s:'#f5d2b8',p:'#ef8fb4',b:'#2b2b2b',sheet:'passer-lily'};
const SKIN=['#f5d2b8','#e8b88a','#f0c9a0','#d9a77c'];
/* a hand seen from above, fingers up; nails painted in p (or bare). Near hand at scale 2, far hand at scale 1 and higher up */
function hand(c,x,y,s,skin,p,glowOn,t){const r=(a,b,w,h,cl)=>R(c,x+a*s,y+b*s,w*s,h*s,cl);
 r(0,8,16,12,K);r(1,9,14,10,skin);
 [[1,2,3],[5,0,3],[9,1,3],[13,4,3]].forEach(([fx,fy,fw])=>{r(fx-1,fy-1,fw+2,11-fy+1,K);r(fx,fy,fw,11-fy,skin);r(fx,fy,fw,3,p||'#fbe7dc');if(!p)r(fx,fy,fw,1,'#e8c8bc');});
 r(-3,10,4,4,K);r(-2,11,3,3,skin);r(-2,11,2,2,p||'#fbe7dc');
 if(glowOn)MiniGames.lib.glow(c,x-4*s,y-2*s,22*s,24*s,t*2);}

MiniGames.titles.nails="Kiki's Nails";
MiniGames.register('nails',function(){
 const g={voice:'kiki',rulebook:true,controls:'tap',clock:[0,14,18,20],cfg:{warm:2,rush:7},minWords:4,maxWords:8,title:"KIKI'S NAILS",hintKey:true,
  card:{host:'Kiki',goal:'Paint the nails the colour Kiki says.'}};
 g.makeWords=function(list,ctx,opts){const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.nB=[0,4,5,6][lv];this.cfg={warm:2,rush:[0,6,6,6][lv]};
  this.cols=MiniGames.lib.takeWords(list,ctx,{takes:['colour'],n:8,only:w=>!!PAINT[w.id]||!!w.col});
  const D=(window.DATA&&DATA.WORDS)||{};this.thisW=D['this']||null;this.thatW=D['that']||null;return this.cols.slice();};
 g.init=function(rt){this.rt=rt;this.job=null;this.wait=0.6;this.auto={};this.sayT=0;this.hop=0;this.k=0;this.chairs=1;this.fill=1;this.sel=null;};
 g.sp=function(){return Math.max(0.6,this.rt.speed());};
 g.drawHelp=function(){};
 g.onHear=function(){if(this.job)this.rt.say(this.job.said,this.rt.dir.slow);};
 g.onHint=function(){if(!this.job)return;this.rt.hint();this.job.glow=1.8;};
 g.newJob=function(t){const w=t.word,two=this.level>1&&this.cols.length>1;let a=w,b=null;
  if(two){const o=pick(this.cols.filter(c=>c.id!==w.id));if(Math.random()<0.5){a=w;b=o;}else{a=o;b=w;}}
  this.k++;const ids=[a.id];if(b)ids.push(b.id);
  this.rt.choices(w,this.nB,this.cols).concat(shuffle(this.cols)).forEach(c=>{if(ids.length<this.nB&&ids.indexOf(c.id)<0)ids.push(c.id);});
  const step=this.nB>5?30:34,x0=Math.round(160-((ids.length-1)*step+26)/2);
  this.bottles=shuffle(ids).map((id,i)=>({id,w:this.cols.find(c=>c.id===id)||{id,t:id},x:x0+i*step,y:134,shake:0}));
  /* the hands: near (this) and, from level 2, far (that); each wants a colour */
  const need=[{hand:'near',w:a}];if(b)need.push({hand:'far',w:b});
  this.job={word:w,need,done:0,said:line(a,b,this.k),painted:{},glow:0,skin:pick(SKIN),pal:pick(CUST),tried:{}};this.sel=null;this.auto={};
  this.rt.say(this.job.said,t.slow||this.rt.dir.slow);};
 g.want=function(h){const n=this.job.need.find(x=>x.hand===h);return n?n.w:null;};
 g.nextStep=function(){const j=this.job;return j.need.find(n=>!j.painted[n.hand]);};
 g.targets=function(){const j=this.job;if(!j||j.done||!this.rt.turn||this.rt.turn.done)return [];
  const out=this.bottles.map(b=>({id:'b-'+b.id,x:b.x,y:b.y,w:26,h:30}));
  out.push({id:'near',x:144,y:84,w:40,h:44});if(j.need.length>1)out.push({id:'far',x:210,y:62,w:26,h:26});return out;};
 g.pick=function(id){const rt=this.rt,j=this.job,turn=rt.turn;if(!j||j.done||!turn||turn.done)return;
  if(String(id).startsWith('b-')){this.sel=id.slice(2);Sound.pick();return;}
  const h=id,want=this.want(h);if(!want)return;if(j.painted[h]){CALL.say(this,'That hand is done!');return;}
  if(!this.sel){Sound.boing&&Sound.boing();CALL.say(this,'Pick a colour first.');return;}
  if(this.sel===want.id){rt.test(want.id,true);if(j.need.length>1){const tw=h==='near'?this.thisW:this.thatW;if(tw)rt.test(tw.id,true);}
   j.painted[h]=this.sel;this.sel=null;Sound.pick();rt.fxRight(h==='near'?164:222,h==='near'?96:74);
   if(!this.nextStep()){j.done=1;this.hop=0.3;CALL.say(this,pick(['Beautiful! Thank you!','I love them!','So pretty!']));rt.endTurn();this.wait=1.3/this.sp();Sound.coin&&Sound.coin();}
   return;}
  /* the wrong colour on this hand: maybe the colour meant for the other hand (this and that), maybe another colour */
  const other=j.need.find(n=>n.hand!==h),swap=other&&other.w.id===this.sel;
  rt.fxWrong(h==='near'?164:222,h==='near'?100:76);rt.test(want.id,false);if(swap){const tw=h==='near'?this.thisW:this.thatW;if(tw)rt.test(tw.id,false);}
  CALL.say(this,swap?(h==='near'?'Not on this hand. On that hand!':'Not on that hand. On this hand!'):'Hmm, not that colour.');
  this.sel=null;if(!turn.missed)rt.markMiss();else Sound.boing&&Sound.boing();};
 g.onTimeUp=function(turn){const j=this.job;if(j){j.glow=1.6;j.done=1;}CALL.say(this,'Never mind, I\'ll finish them.',1.6);this.rt.endTurn(turn);this.wait=1.6;};
 g.update=function(dt){const rt=this.rt;if(this.sayT>0)this.sayT-=dt;if(this.hop>0)this.hop-=dt;(this.bottles||[]).forEach(b=>{if(b.shake>0)b.shake-=dt;});
  this.fill-=dt*this.sp()*0.25;if(this.fill<=0){this.fill=1;this.chairs=Math.min(3,this.chairs+1);}
  const j=this.job;if(j&&j.glow>0)j.glow-=dt;
  if(!j||j.done){this.wait-=dt;if(this.wait<=0&&!rt.noMore){const t=rt.nextTurn();if(t){this.chairs=Math.max(0,this.chairs-1);this.newJob(t);}else this.job=null;}}
  if(j&&!j.done&&rt.isAuto()){const st=this.nextStep();if(st){if(this.sel!==st.w.id)CALL.auto(rt,this.auto,dt,'b-'+st.w.id,this.bottles.map(b=>'b-'+b.id),id=>this.pick(id));
   else CALL.auto(rt,this.auto,dt,st.hand,j.need.map(n=>n.hand),id=>this.pick(id));}}};
 g.draw=function(c,t){const rt=this.rt,j=this.job;
  /* the salon: pink wall, a mirror with bulbs, the waiting chairs by the door, the little table */
  R(c,0,0,W,H,'#fbe3ee');for(let y=0;y<112;y+=10)R(c,0,y,W,1,'#f6d2e2');
  frame(c,14,40,60,50,'#dff0f6','#c08a4e');for(let i=0;i<5;i++){R(c,18+i*12,36,5,5,K);R(c,19+i*12,37,3,3,'#ffe9a8');}
  for(let i=0;i<3;i++){const x=262+i*18;R(c,x,96,14,12,K);R(c,x+1,97,12,10,'#c0507a');if(i<this.chairs)person(c,x+7,104,CUST[(i+2)%CUST.length],0,true,false);}
  /* Kiki, the customer across the table, the table with the hands on it */
  person(c,100,112,KIKI,hopY(this.hop),false,true);
  if(j)person(c,226,64,j.pal,0,true,true);
  R(c,120,62,140,6,K);R(c,121,63,138,4,'#f7f7f5');R(c,120,68,140,62,'#e8e0e6');R(c,120,128,140,2,K);
  if(j){const nearW=this.want('near'),farW=this.want('far'),st=this.nextStep();
   if(farW)hand(c,214,64,1,j.skin,j.painted.far?col(this.cols.find(x=>x.id===j.painted.far)||{id:j.painted.far}):null,j.glow>0&&st&&st.hand==='far',t);
   hand(c,150,82,2,j.skin,j.painted.near?col(this.cols.find(x=>x.id===j.painted.near)||{id:j.painted.near}):null,j.glow>0&&st&&st.hand==='near',t);}
  /* the bottles on the shelf in front: pick one, then tap the hand */
  R(c,60,164,200,3,'#c08a4e');
  (this.bottles||[]).forEach(b=>{const sx=b.x+(b.shake>0?(Math.floor(b.shake*30)%2?1:-1):0),on=this.sel===b.id,p=col(b.w);
   if(on)frame(c,sx-2,b.y-4,30,36,'#ffe9a8','#e0b030');R(c,sx+9,b.y,8,8,K);R(c,sx+10,b.y+1,6,6,'#2b2b2b');R(c,sx+4,b.y+8,18,20,K);R(c,sx+5,b.y+9,16,18,p);R(c,sx+7,b.y+11,3,8,'#ffffff88');
   /* gold and silver shine, so gold never looks like yellow nor silver like grey */
   if(b.id==='gold'||b.id==='silver'){const sh=b.id==='gold'?'#fff3b0':'#ffffff',dk=b.id==='gold'?'#9a6a10':'#8a8e96';R(c,sx+5,b.y+22,16,5,dk);R(c,sx+12,b.y+12,2,2,sh);R(c,sx+16,b.y+16,2,2,sh);R(c,sx+14,b.y+20,1,1,sh);if(Math.floor(t*3+b.x)%3===0)R(c,sx+17,b.y+11,1,3,sh);}
   if(j&&j.glow>0){const st=this.nextStep();if(st&&st.w.id===b.id&&this.sel!==b.id)glow(c,sx,b.y,26,30,t*2);}});
  if(j&&!j.done)CALL.bubble(c,rt,j.said,null,{x:170,y:31});
  CALL.sayDraw(c,this);};
 g.allLines=function(){const out=[],seen={},add=s=>{if(!seen[s]){seen[s]=1;out.push(['kiki',s]);}};const C=Object.keys(PAINT).map(id=>({id,t:id}));
  C.forEach(a=>{add(line(a,null,0));add(line(a,null,1));C.forEach(b=>{if(b.id!==a.id)add(line(a,b,0));});});return out;};
 return g;
});
})();
