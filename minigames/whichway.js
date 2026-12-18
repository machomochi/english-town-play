/* EnglishTown mini-game: Which Way? (plans/march-plan.md, Central Square's Minibus Terminus; idea 277, tour guide).
   She helps at the minibus stop. A tourist gets off and asks the way ("Excuse me! Where is the bank?"). On the little map of
   the square she finds the place, then tells the tourist the way, one tap at a time: "Go straight." "Turn left." "Turn right."
   The tourist walks each step as she says it, so left and right are the TOURIST's left and right: when the tourist walks down
   the map, their left is her right. A step that doesn't bring the tourist closer is a mistake: the tourist stops and frowns
   ("Hmm? Are you sure?") and it costs the heart, once. The minibus leaving is the clock.
   Tested words: the place (the turn's word) and the direction words she taps (rt.test).
   Levels (rulebook 6): 1 written question, the way is 1 or 2 steps, 4 places on the map; 2 written in the first half of the
   round, 2 or 3 steps, 5 places; 3 voice only, 3 or 4 steps, 6 places, and the tourist sometimes starts facing sideways.
   Tourists come faster as the round speeds up (the queue at the stop grows).
   On the rulebook (plans/minigame-rulebook.md): the runner gives the clock, hearts, speed, levels, taps and keys.
   Words: places from the curriculum (takes: place), never typed as a list; the three ways to go are the game's buttons.
   The lines are neutral (no story names), so they fit whoever runs the stop. Every line is in g.allLines() for the voice builder.
   Needs minigames.js and callkit.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register||!MiniGames.call)return;
const {W,H,K,R,txt,wtxt,frame,glow,pick,shuffle,drawIcon,person,Sound,CUST}=MiniGames.lib;
const CALL=MiniGames.call;
/* the map: 4 x 3 street corners */
const COLS=4,ROWS=3,JX=[64,128,192,256],JY=[70,98,126];
const DIRS=[[0,-1],[1,0],[0,1],[-1,0]];          /* up, right, down, left on the map: a heading is an index */
const ACT={go:0,right:1,left:3};                 /* how each button turns the heading */
const SAY={go:'Go straight.',left:'Turn left.',right:'Turn right.'};
const WORD={go:'straight',left:'left',right:'right'};
const NOT=['street','road','home'];              /* places she can't send a tourist to */
const asks=['Excuse me! Where is the %?','Hi! How do I get to the %?','Sorry, where is the %, please?'];
const thanks=['Thank you so much!','Great, thanks for your help!','Oh, there it is! Thank you!'];
const ask=(w,k)=>asks[k%3].replace('%',(w.t||w.id).toLowerCase());
const key=(x,y,h)=>x+','+y+','+h;
const inMap=(x,y)=>x>=0&&x<COLS&&y>=0&&y<ROWS;
/* fewest steps from every corner and heading to the corner (tx,ty) */
function distTo(tx,ty){const d={},q=[];for(let h=0;h<4;h++){d[key(tx,ty,h)]=0;q.push([tx,ty,h]);}
 /* walk backwards: a state (x,y,h) is one step from (x+dx,y+dy,h') if h' is h turned by one of the actions */
 while(q.length){const [x,y,h2]=q.shift(),n=d[key(x,y,h2)];
  const [dx,dy]=DIRS[h2],px=x-dx,py=y-dy;if(!inMap(px,py))continue;
  for(const a of Object.values(ACT)){const h=(h2-a+4)%4,k=key(px,py,h);if(d[k]==null){d[k]=n+1;q.push([px,py,h]);}}}
 return d;}
function step(s,a){const h=(s.h+ACT[a])%4,[dx,dy]=DIRS[h];return {x:s.x+dx,y:s.y+dy,h};}

MiniGames.titles.whichway='Which Way?';
MiniGames.register('whichway',function(){
 const g={voice:'nar',rulebook:true,controls:'tap',clock:[0,30,26,22],cfg:{warm:2,rush:8},minWords:4,maxWords:9,title:'WHICH WAY?',hintKey:true,
  card:{host:'The minibus stop',goal:'Find the place, then tell the tourist the way.'}};
 g.makeWords=function(list,ctx,opts){const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;
  this.nPlace=[0,4,5,6][lv];this.cfg={warm:2,rush:[0,6,7,8][lv]};
  this.places=MiniGames.lib.takeWords(list,ctx,{takes:['place'],n:8,only:w=>NOT.indexOf(w.id)<0});
  return this.places.slice();};
 g.init=function(rt){this.rt=rt;this.tour=null;this.wait=0.6;this.auto={};this.k=0;this.queue=[pick(CUST),pick(CUST)];this.btn=null;this.marks=[];};
 g.sp=function(){return Math.max(0.6,this.rt.speed());};
 g.drawHelp=function(){};
 g.onHear=function(){const o=this.tour;if(o)this.rt.say(o.said,this.rt.dir.slow);};
 g.onHint=function(){if(!this.tour)return;this.rt.hint();this.tour.glow=2;};
 /* a new tourist: where the place is, where they start, and which other places are on the map */
 g.newTour=function(t){const w=t.word,lv=this.level,steps=lv+(Math.random()<0.5?0:1);
  const sx=pick([1,2]),h0=lv>=3&&Math.random()<0.4?pick([1,3]):0,start={x:sx,y:ROWS-1,h:h0};
  /* the place goes on a corner exactly that many steps away (or the furthest there is) */
  const spots=[];for(let x=0;x<COLS;x++)for(let y=0;y<ROWS;y++){if(x===sx&&y===ROWS-1)continue;const d=distTo(x,y)[key(start.x,start.y,start.h)];spots.push({x,y,d});}
  const best=Math.min(steps,Math.max(...spots.map(s=>s.d)));const far=shuffle(spots.filter(s=>s.d===best));const tgt=far[0];
  /* the other places: tricky ones first (rt.choices), on other corners */
  const others=[];this.rt.choices(w,this.nPlace,this.places).concat(shuffle(this.places)).forEach(p=>{if(p.id!==w.id&&others.length<this.nPlace-1&&!others.some(o=>o.id===p.id))others.push(p);});
  const free=shuffle(spots.filter(s=>!(s.x===tgt.x&&s.y===tgt.y)));
  const marks=[{w,x:tgt.x,y:tgt.y,goal:true}].concat(others.map((p,i)=>free[i]?{w:p,x:free[i].x,y:free[i].y}:null).filter(Boolean));
  this.k++;const said=ask(w,this.k);
  this.marks=marks;this.tour={word:w,said,tx:tgt.x,ty:tgt.y,s:start,px:JX[start.x]-24,py:JY[start.y],walk:null,glow:0,done:0,leave:0,frown:0,pal:this.queue.shift()||pick(CUST),dist:distTo(tgt.x,tgt.y),arrived:false};
  this.queue.push(pick(CUST));this.auto={};
  /* they walk over from the minibus stop to the corner first */
  this.tour.walk={fx:JX[start.x]-24,fy:JY[start.y],tx:JX[start.x],ty:JY[start.y],t:0};
  this.rt.say(said,t.slow||this.rt.dir.slow);};
 g.targets=function(){const o=this.tour;if(!o||o.done||o.walk||!this.rt.turn||this.rt.turn.done)return [];
  return [{id:'left',x:84,y:138,w:48,h:26},{id:'go',x:136,y:138,w:48,h:26},{id:'right',x:188,y:138,w:48,h:26}];};
 /* the right button now: the one that brings the tourist a step closer */
 g.rightAct=function(){const o=this.tour;if(!o)return null;const now=o.dist[key(o.s.x,o.s.y,o.s.h)];
  for(const a of ['go','left','right']){const n=step(o.s,a);if(inMap(n.x,n.y)&&o.dist[key(n.x,n.y,n.h)]===now-1)return a;}return null;};
 g.pick=function(id){const rt=this.rt,o=this.tour,turn=rt.turn;if(!o||o.done||o.walk||!turn||turn.done||!ACT.hasOwnProperty(id))return;
  this.btn={id,t:0.2};const n=step(o.s,id),ok=id===this.rightAct();
  if(ok){rt.test(WORD[id],true);Sound.pick&&Sound.pick();o.s=n;o.walk={fx:o.px,fy:o.py,tx:JX[n.x],ty:JY[n.y],t:0};return;}
  /* the wrong way: they take a step, stop, and look back at her */
  rt.test(WORD[id],false);o.frown=1.4;rt.fxWrong(o.px,o.py-10);CALL.say(this,inMap(n.x,n.y)?'Hmm? Are you sure?':"There's no road there!");
  if(!turn.missed)rt.markMiss();else Sound.boing&&Sound.boing();
  if(inMap(n.x,n.y)){o.walk={fx:o.px,fy:o.py,tx:o.px+(JX[n.x]-o.px)*0.3,ty:o.py+(JY[n.y]-o.py)*0.3,t:0,back:true};}};
 g.onTimeUp=function(turn){const o=this.tour;if(o){o.glow=2;o.done=1;o.leave=0;}CALL.say(this,"Never mind, I'll ask someone else.",1.6);this.rt.endTurn(turn);this.wait=1.6;};
 g.reach=function(){const rt=this.rt,o=this.tour,turn=rt.turn;o.done=1;o.leave=0;o.arrived=true;rt.fxAt={x:o.px,y:o.py};rt.fxRight(o.px,o.py-12);
  if(turn&&turn.special&&rt.fxHearts)rt.fxHearts(o.px,o.py-12);CALL.say(this,thanks[this.k%3]);rt.endTurn();this.wait=1.3/this.sp();Sound.coin&&Sound.coin();};
 g.update=function(dt){const rt=this.rt;if(this.btn&&(this.btn.t-=dt)<=0)this.btn=null;
  this.arrive_q=(this.arrive_q||1)-dt*this.sp()*0.25;if(this.arrive_q<=0){this.arrive_q=1;if(this.queue.length<4)this.queue.push(pick(CUST));}
  const o=this.tour;
  if(o){if(o.glow>0)o.glow-=dt;if(o.frown>0)o.frown-=dt;if(o.done)o.leave+=dt;
   if(o.walk){const wk=o.walk;wk.t+=dt*2.2*this.sp();const e=Math.min(1,wk.t);o.px=wk.fx+(wk.tx-wk.fx)*e;o.py=wk.fy+(wk.ty-wk.fy)*e;
    if(e>=1){if(wk.back){o.walk={fx:o.px,fy:o.py,tx:JX[o.s.x],ty:JY[o.s.y],t:0};}else{o.walk=null;if(!o.done&&o.s.x===o.tx&&o.s.y===o.ty)this.reach();}}}}
  if(!o||o.done){this.wait-=dt;if(this.wait<=0&&!rt.noMore){const t=rt.nextTurn();if(t)this.newTour(t);else this.tour=null;}}
  if(o&&!o.done&&!o.walk&&rt.isAuto()){const r=this.rightAct();CALL.auto(rt,this.auto,dt,r,['go','left','right'],id=>this.pick(id));}};
 g.draw=function(c,t){const rt=this.rt,o=this.tour;
  /* the square from above: paving, the streets, a fountain in the middle, trees */
  R(c,0,0,W,H,'#e6dcc6');for(let y=0;y<H;y+=10)for(let x=(y/10%2)*10;x<W;x+=20)R(c,x,y,10,10,'#ded3bb');
  for(let y=0;y<ROWS;y++)R(c,JX[0]-6,JY[y]-5,JX[COLS-1]-JX[0]+12,10,'#8a8f98');
  for(let x=0;x<COLS;x++)R(c,JX[x]-5,JY[0]-6,10,JY[ROWS-1]-JY[0]+12,'#8a8f98');
  for(let y=0;y<ROWS;y++)for(let x=0;x+1<COLS;x++)for(let k=JX[x]+9;k<JX[x+1]-8;k+=8)R(c,k,JY[y],4,1,'#e8e2c8');
  for(let x=0;x<COLS;x++)for(let y=0;y+1<ROWS;y++)for(let k=JY[y]+9;k<JY[y+1]-8;k+=8)R(c,JX[x],k,1,4,'#e8e2c8');
  /* the fountain, between the middle streets */
  {const fx=173,fy=84;R(c,fx-14,fy-8,28,16,K);R(c,fx-13,fy-7,26,14,'#5c9bd0');R(c,fx-2,fy-4,4,8,'#e6f6ff');const s=Math.round(Math.sin(t*6));R(c,fx-6+s,fy-2,2,2,'#e6f6ff');R(c,fx+4-s,fy,2,2,'#e6f6ff');}
  [[112,112],[240,112],[112,84],[240,84]].forEach(([x,y])=>{R(c,x-6,y-6,12,10,'#3f7a46');R(c,x-4,y-7,8,3,'#4f8f52');R(c,x-1,y+4,2,3,'#7a5030');});
  /* the minibus stop at the bottom, the queue of tourists */
  frame(c,4,112,40,14,'#2e8b57');wtxt(c,'BUS',24,119,'#fff',9);R(c,23,126,2,6,K);
  this.queue.forEach((p,i)=>person(c,10+i*9,146,p,0,false,false));
  /* the places on their corners: pictures only (the tourist's question is the words) */
  this.marks.forEach(m=>{const x=JX[m.x],y=JY[m.y],bx=m.x===COLS-1?x-26:x+6,by=y-22;R(c,x+1,y-6,2,6,K);frame(c,bx-2,by-2,22,22,'#fdf8ec');drawIcon(c,m.w,bx,by,1.5);
   if(o&&m.goal&&o.glow>0)glow(c,bx-2,by-2,22,22,t*2);});
  /* the tourist, with an arrow for the way they face */
  if(o){const lx=o.done?o.px:o.px,ly=o.py;const h=o.s.h,[dx,dy]=DIRS[h];
   if(!o.done&&!o.walk){const ax=Math.round(lx+dx*10),ay=Math.round(ly-5+dy*10);/* an arrow: the way the tourist faces */
    for(let i=0;i<5;i++){const w=9-i*2;if(dx)R(c,ax+dx*i-(dx<0?0:0),ay-Math.floor(w/2),1,w,'#d2483c');else R(c,ax-Math.floor(w/2),ay+dy*i,w,1,'#d2483c');}}
   if(!(o.done&&o.leave>0.9))person(c,lx,ly+4,o.pal,o.frown>0?0:(o.walk?Math.abs(Math.sin(t*14)):0),h===3,false);
   if(o.frown>0){R(c,lx+5,ly-16,5,7,K);R(c,lx+6,ly-15,3,5,'#fff');txt(c,'?',lx+7,ly-12,K,9);}}
  /* her three answers */
  const on=!!(o&&!o.done&&!o.walk&&rt.turn&&!rt.turn.done);
  [['left','Turn left',84],['go','Go straight',136],['right','Turn right',188]].forEach(([id,s,x])=>{const hit=this.btn&&this.btn.id===id;
   frame(c,x,138,48,26,!on?'#c9c9c9':hit?'#ffe9a8':'#fdf8ec');
   const ax=x+24,ay=145;if(id==='go'){R(c,ax-1,ay-3,3,7,K);R(c,ax-3,ay-1,7,1,K);R(c,ax-2,ay-2,5,1,K);}else{const d=id==='left'?-1:1;R(c,ax-3,ay+1,7,2,K);R(c,ax+d*3-1,ay-1,3,6,K);}
   wtxt(c,s,x+24,157,on?K:'#777',9);});
  if(o&&!o.done)CALL.bubble(c,rt,o.said,o.word,{x:160,y:24});
  CALL.sayDraw(c,this);};
 g.allLines=function(){const out=[],seen={},add=s=>{if(!seen[s]){seen[s]=1;out.push(['nar',s]);}};
  const D=(window.DATA&&DATA.WORDS)||{};Object.values(D).filter(w=>w.group==='place'&&NOT.indexOf(w.id)<0).forEach(w=>{for(let k=0;k<3;k++)add(ask(w,k));});
  return out;};
 return g;
});
})();
