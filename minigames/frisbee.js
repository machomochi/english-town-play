/* EnglishTown fun break: Frisbee with Max (Green Park, the dog corner, with Mr Dean and his dog Max). April, opens on day 18
   (plans/04-april/april-plan.md, "Fun breaks").
   She throws a frisbee for Max. He waits out on the grass, then runs for it the moment it leaves her hand; if he gets there
   before it lands, he jumps and catches it, brings it back and trots off to a new spot. The windsock shows the wind: it carries
   the frisbee while it flies, so she aims upwind. A far throw flies longer, so the wind carries it further. Other dogs play
   nearby (one at level 2, two at level 3): if one of them is nearer where it lands, that dog gets it. From level 2 Max keeps
   trotting while he waits, so she throws ahead of him. Max waits 5 seconds (4 at level 3) and then gets bored.
   One miss ends the round; the score is her streak, a best streak to beat. A good round is 5 in a row (7 at level 2, 9 at
   level 3); Max is tired after 15.
   Controls (style 'tap'): tap or click where to throw; or move the target with the arrows or W A S D and throw with E or Space.
   No English test (a fun break): Mr Dean just calls out. On the fun frame (fun.js): no hearts, a best score, a stamp,
   at most 2 coins. Needs minigames.js and fun.js loaded first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register||!MiniGames.fun)return;
const {W,H,K,R,txt,wtxt,frame,rnd,pick,person,Sound,PAL,clockBar}=MiniGames.lib;
const ME={x:160,y:160},FIELD={x0:18,x1:302,y0:40,y1:128},MAXRUN=15;
const LV=[null,{need:5,wind:22,dogs:0,trot:0,wait:5,speed:62},{need:7,wind:32,dogs:1,trot:22,wait:5,speed:64},{need:9,wind:40,dogs:2,trot:30,wait:4,speed:66}];
const DEAN={k:K,h:'#3a3a3a',s:'#e8b88a',p:'#6a8a5a',b:'#3d405b',sheet:'wu'};
const LINES={start:'Go on, throw it! Max loves this game.',good:'Good boy, Max!',far:'Ooh, nearly!',wind:'Mind the wind!'};
const COATS=[{c:'#f2efe9',d:'#c8c2b8',n:'the poodle'},{c:'#3a3a3a',d:'#1e1e1e',n:'the black dog'},{c:'#c8a46a',d:'#8a6a3a',n:'the little dog'}];

/* a dog seen from the side, x,y at its feet; run: the leg step, up: how high it jumps */
function dog(c,x,y,coat,dk,face,run,up,tag){x=Math.round(x);y=Math.round(y-(up||0));const leg=run?Math.round(Math.sin(run)*1.6):0,tw=Math.round(Math.sin((run||0)*1.5)*1);
 c.save();c.translate(x,y);if(face<0)c.scale(-1,1);
 R(c,-8,-10,15,7,K);R(c,-7,-9,13,5,coat);R(c,-7,-6,13,2,dk);                          /* body */
 R(c,4,-15,8,8,K);R(c,5,-14,6,6,coat);R(c,9,-12,1,1,K);R(c,11,-10,1,1,K);R(c,5,-15,2,4,dk);   /* head, eye, nose, ear */
 if(tag)R(c,4,-8,2,2,tag);
 R(c,-10,-13+tw,2,4,K);                                                              /* tail */
 [[-6,leg],[-3,-leg],[2,leg],[5,-leg]].forEach(([dx,s])=>R(c,dx,-4,2,up?3:4+(s>0?1:0),K));
 c.restore();}

MiniGames.titles.frisbee='Frisbee with Max';
MiniGames.register('frisbee',function(){
 const g={voice:'wu',controls:'tap',cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:'FRISBEE WITH MAX',hearHint:false,hintKey:false,
  card:{host:'Mr Dean',goal:'Throw where Max can catch it. Mind the wind!'}};
 g.makeWords=function(list,ctx,opts){this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));return [];};
 g.init=function(rt){this.rt=rt;MiniGames.fun(rt,this,{better:'more',unit:n=>n+' in a row',hud:c=>this.hud(c)});
  const L=this.L=LV[this.level];this.streak=0;this.max={x:200,y:80,face:-1,run:0,up:0,vx:0,vy:0,hold:false};this.aim={x:160,y:90};
  this.others=[];for(let i=0;i<L.dogs;i++){const k=COATS[i];this.others.push({x:i?60:270,y:i?100:60,face:1,run:0,up:0,c:k.c,d:k.d,n:k.n,tx:0,ty:0,tT:0,hold:false});}
  this.disc=null;this.phase='spot';this.phT=0.2;this.wait=L.wait;this.wind=0;this.over=0;this.done=false;this.started=false;
  this.msg='';this.msgT=0;this.autoT=0;};
 g.begin=function(){};
 g.drawHelp=function(){};
 g.hud=function(c){frame(c,4,4,78,16,'#fdf8ec');wtxt(c,this.streak+' in a row',43,12,K,9);
  if(this.phase==='wait')clockBar(c,110,4,100,Math.max(0,this.wait/this.L.wait));
  /* the wind, also in numbers of arrows: none, one, two or three */
  const n=Math.round(Math.abs(this.wind)/(this.L.wind/3)),d=Math.sign(this.wind);frame(c,4,22,78,16,'#fdf8ec');wtxt(c,'Wind',24,30,K,9);   /* under the score: the coin jar is top right */
  if(!n)R(c,50,29,14,2,'#9a948a');for(let i=0;i<n;i++){const x=d>0?46+i*8:66-i*8;R(c,x,28,5,3,'#2f6cb8');R(c,d>0?x+5:x-1,27,1,5,'#2f6cb8');}};
 g.say=function(s,voice){this.msg=s;this.msgT=1.6;if(voice!==false)this.rt.say(s);};
 /* a new spot for Max, away from her and from the other dogs; a new wind */
 g.newSpot=function(){const m=this.max,L=this.L;let x,y,k=0;
  do{x=rnd(FIELD.x0+20,FIELD.x1-20);y=rnd(FIELD.y0+6,FIELD.y1-14);k++;}while(k<40&&(Math.hypot(x-ME.x,y-ME.y)<70||this.others.some(o=>Math.hypot(o.x-x,o.y-y)<46)));
  m.tx=x;m.ty=y;const w=L.wind*Math.min(1,0.35+this.streak*0.12);this.wind=Math.round(rnd(-w,w));if(Math.abs(this.wind)>L.wind*0.6&&Math.random()<0.5)this.say(LINES.wind);
  m.vx=L.trot?(Math.random()<0.5?-1:1)*L.trot:0;m.vy=L.trot?rnd(-0.4,0.4)*L.trot:0;};
 g.throwAt=function(x,y){if(this.done||this.phase!=='wait'||this.rt.state!=='play')return;
  x=Math.max(FIELD.x0,Math.min(FIELD.x1,x));y=Math.max(FIELD.y0-6,Math.min(FIELD.y1+6,y));
  const d=Math.hypot(x-ME.x,y-ME.y),T=0.4+d/240,lx=Math.max(4,Math.min(W-4,x+this.wind*T));
  this.disc={x0:ME.x+6,y0:ME.y-20,ax:x,ay:y,lx,ly:y,T,t:0};this.phase='fly';Sound.pop&&Sound.pop();
  /* who gets there first: Max runs for where it will land; a nearby dog runs for it too */
  const m=this.max;m.go={x:lx,y,t:0};this.others.forEach(o=>{o.go=Math.hypot(o.x-lx,o.y-y)<64?{x:lx,y,t:0}:null;});};
 g.onTap=function(x,y){if(this.phase!=='wait')return false;if(y>FIELD.y1+12)return false;this.aim={x,y};this.throwAt(x,y);return true;};
 g.onAct=function(){this.throwAt(this.aim.x,this.aim.y);};
 g.miss=function(why){this.phase='miss';this.done=true;this.over=1.6;Sound.wrong();this.say(why,false);
  const w=this.streak>=this.L.need;this.res={won:w,score:this.streak,text:w?this.streak+' in a row! Well done!':why};};
 g.step=function(a,tx,ty,sp,dt){const dx=tx-a.x,dy=ty-a.y,d=Math.hypot(dx,dy);if(d<1)return true;const s=Math.min(d,sp*dt);a.x+=dx/d*s;a.y+=dy/d*s;if(Math.abs(dx)>0.5)a.face=Math.sign(dx);a.run+=dt*18;return d-s<1;};
 g.update=function(dt){const rt=this.rt,L=this.L,m=this.max;if(this.msgT>0)this.msgT-=dt;
  if(this.over>0){this.over-=dt;if(this.over<=0)rt.funEnd(this.res);}
  if(!this.started&&rt.state==='play'){this.started=true;this.say(LINES.start);}
  /* the other dogs sniff about */
  this.others.forEach(o=>{if(o.go||o.hold)return;o.tT-=dt;if(o.tT<=0){o.tT=rnd(1.5,3);o.tx=rnd(FIELD.x0+10,FIELD.x1-10);o.ty=rnd(FIELD.y0+10,FIELD.y1-6);}this.step(o,o.tx,o.ty,18,dt);});
  if(this.done)return;
  /* the aim moves with held keys (laptop) */
  const kx=(rt.held('left')?-1:0)+(rt.held('right')?1:0),ky=(rt.held('up')?-1:0)+(rt.held('down')?1:0);
  if(kx||ky){this.aim.x=Math.max(FIELD.x0,Math.min(FIELD.x1,this.aim.x+kx*120*dt));this.aim.y=Math.max(FIELD.y0,Math.min(FIELD.y1,this.aim.y+ky*100*dt));}
  if(this.phase==='spot'){/* Max trots out to his spot */
   if(!m.tx)this.newSpot();if(this.step(m,m.tx,m.ty,70,dt)){this.phase='wait';this.wait=L.wait;m.hold=false;}return;}
  if(this.phase==='wait'){this.wait-=dt;
   if(L.trot){m.x+=m.vx*dt;m.y+=m.vy*dt;m.run+=dt*10;if(m.x<FIELD.x0+14||m.x>FIELD.x1-14){m.vx=-m.vx;}if(m.y<FIELD.y0+4||m.y>FIELD.y1-8)m.vy=-m.vy;m.face=Math.sign(m.vx)||m.face;}
   if(this.wait<=0){this.miss('Max got bored! Throw sooner.');return;}
   if(rt.isAuto()){this.autoT-=dt;if(this.autoT<=0){this.autoT=0.4;this.autoThrow();}}return;}
  if(this.phase==='fly'){const d=this.disc;d.t+=dt;
   /* Max reacts a moment after the throw, then runs */
   m.go.t+=dt;if(m.go.t>0.3)this.step(m,m.go.x,m.go.y,L.speed,dt);
   this.others.forEach(o=>{if(o.go){o.go.t+=dt;if(o.go.t>0.4)this.step(o,o.go.x,o.go.y,L.speed*0.95,dt);}});
   const e=Math.min(1,d.t/d.T),cx=d.x0+(d.lx-d.x0)*e,cy=d.y0+(d.ly-d.y0)*e;d.cx=cx;d.cy=cy;
   if(e>0.55){/* low enough to catch: whoever is right under it gets it */
    const near=[m].concat(this.others).filter(a=>Math.hypot(a.x-cx,a.y-cy)<9).sort((a,b)=>Math.hypot(a.x-cx,a.y-cy)-Math.hypot(b.x-cx,b.y-cy))[0];
    if(near){near.up=6;near.hold=true;this.disc=null;
     if(near===m){this.streak++;Sound.right&&Sound.right(Math.min(4,1+(this.streak>>1)));rt.fxRight&&rt.fxRight(cx,cy-8);if(this.streak%3===0||this.streak===1)this.say(LINES.good);
      if(this.streak>=MAXRUN){this.done=true;this.over=1.2;this.res={won:true,score:this.streak,text:'Max is tired! '+this.streak+' in a row!'};return;}
      this.phase='back';}
     else this.miss('Oh no, '+near.n+' got it!');
     return;}}
   if(e>=1){const gap=Math.round(Math.hypot(m.x-d.lx,m.y-d.ly));this.disc={x0:d.lx,y0:d.ly,lx:d.lx,ly:d.ly,T:1,t:1,cx:d.lx,cy:d.ly,down:true};
    this.miss(gap<24?'Just missed! So close.':'Too far for Max!');}return;}
  if(this.phase==='back'){/* he brings it back to her, then off he goes again */
   if(this.step(m,ME.x+18,ME.y-6,80,dt)){m.hold=false;m.tx=0;this.phase='spot';this.others.forEach(o=>{o.go=null;o.hold=false;});}}};
 /* self-play aims where Max will be when it lands, upwind of him. A sloppy check run sometimes aims badly. */
 g.autoThrow=function(){const m=this.max,rt=this.rt;let x=m.x,y=m.y-2;
  for(let i=0;i<4;i++){const T=0.4+Math.hypot(x-ME.x,y-ME.y)/240,ft=T;x=m.x+m.vx*ft-this.wind*T;y=m.y+m.vy*ft-2;}
  if(rt.err&&Math.random()<rt.err*0.6)x+=Math.random()<0.5?-50:50;
  if(rt.t>150)return;
  this.aim={x,y};this.throwAt(x,y);};
 g.draw=function(c,t){const m=this.max;
  /* the dog corner: grass, a low fence, a bench, a tree, a water bowl, the path at the front */
  R(c,0,0,W,H,'#78b862');for(let y=30;y<H;y+=7)for(let x=(y*3)%17;x<W;x+=19)R(c,x,y,2,1,'#69a755');
  R(c,0,0,W,30,'#a9d5ee');for(let x=0;x<W;x+=26){const h=6+((x*7)%9);R(c,x,24-h,28,h+6,'#4f8f52');}
  R(c,0,28,W,3,'#8a5a32');for(let x=4;x<W;x+=14){R(c,x,24,3,10,K);R(c,x+1,25,1,8,'#c8a46a');}R(c,0,26,W,1,'#c8a46a');
  R(c,0,146,W,34,'#d9cdb3');R(c,0,146,W,2,'#b8ab8e');for(let x=0;x<W;x+=22)R(c,x,152,1,28,'#c8bc9e');
  R(c,262,136,40,6,K);R(c,263,137,38,3,'#a0643a');R(c,265,142,3,6,K);R(c,296,142,3,6,K);
  R(c,10,108,8,40,K);R(c,11,109,6,38,'#7a5030');R(c,-6,88,40,26,'#3f7a46');R(c,0,84,28,10,'#4f8f52');
  R(c,236,140,10,5,K);R(c,237,141,8,3,'#5aa0d8');
  person(c,282,138,DEAN,0,true,true);
  /* where she aims (laptop keys and while waiting) */
  if(this.phase==='wait'&&!this.rt.isAuto()){const a=this.aim,on=Math.sin(t*6)>0;c.globalAlpha=on?0.9:0.6;R(c,a.x-6,a.y,4,1,'#fff');R(c,a.x+3,a.y,4,1,'#fff');R(c,a.x,a.y-6,1,4,'#fff');R(c,a.x,a.y+3,1,4,'#fff');c.globalAlpha=1;}
  /* the windsock on its pole */
  {const px=110,py=34,d=Math.sign(this.wind)||1,s=Math.min(1,Math.abs(this.wind)/36),len=Math.round(6+s*12),fl=Math.round(Math.sin(t*8)*(1-s+0.3));
   R(c,px,py,2,22,K);for(let i=0;i<len;i++){const x=d>0?px+2+i:px-1-i,hh=Math.max(2,5-Math.floor(i/5))+0;R(c,x,py+1+fl*(i>len/2?1:0),1,hh,i%6<3?'#d2483c':'#f3f5f6');}}
  /* the dogs, sorted by their feet */
  const all=[{a:m,max:true}].concat(this.others.map(o=>({a:o})));all.sort((p,q)=>p.a.y-q.a.y);
  all.forEach(({a,max})=>{const run=(this.phase==='fly'||this.phase==='back'||this.phase==='spot'||(max&&this.L.trot&&this.phase==='wait'))||a.go?a.run:0;
   if(a.up>0)a.up=Math.max(0,a.up-0.6);R(c,Math.round(a.x)-7,Math.round(a.y)-1,15,2,'rgba(30,60,30,.35)');
   dog(c,a.x,a.y,max?'#d9a05b':a.c,max?'#a86a2e':a.d,a.face,run,a.up,max?'#d2483c':null);
   if(a.hold){const f=a.face<0?-1:1,x=Math.round(a.x+f*11)-3,y=Math.round(a.y-10-(a.up||0));R(c,x-1,y,9,3,K);R(c,x,y+1,7,1,'#f2b632');}});
  /* the frisbee: its shadow on the grass, and the disc in the air */
  const d=this.disc;if(d&&d.cx!=null){const e=Math.min(1,d.t/d.T),hgt=d.down?0:Math.round(Math.sin(e*Math.PI)*22+(1-e)*14);
   R(c,Math.round(d.cx)-4,Math.round(d.cy)-1,9,2,'rgba(30,60,30,.4)');const x=Math.round(d.cx)-4,y=Math.round(d.cy)-hgt-4;R(c,x,y,9,3,K);R(c,x+1,y+1,7,1,'#f2b632');R(c,x+2,y,5,1,'#ffe08a');}
  /* her, at the front of the lawn */
  person(c,ME.x,ME.y+10,PAL.me,0,false,true);
  if(this.msgT>0&&this.msg){const sw=Math.min(240,MiniGames.lib.txtW(c,this.msg,9,true)+14);frame(c,160-sw/2,44,sw,14,'#fff8d6');wtxt(c,this.msg,160,51,K,9);}};
 g.allLines=function(){return Object.values(LINES).map(s=>['wu',s]);};
 return g;
});
})();
