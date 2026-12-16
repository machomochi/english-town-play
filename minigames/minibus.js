/* EnglishTown mini-game: Minibus Run (bus). She drives; the passenger calls go, left, right or stop. Needs minigames.js loaded first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register)return;
const {W,H,K,R,txt,wtxt,txtW,spr,frame,glow,rnd,pick,shuffle,drawIcon,iconCanvas,person,hopY,heart,speaker,keycap,Sound,PAL,CUST,NS,GF,bubble,moveToward,Px}=MiniGames.lib;
/* ================= Minibus Run ================= */
const DIRS={go:'up',left:'left',right:'right',stop:'down'};
function cmdOf(w){let k=(w.key||w.t||'').toLowerCase();if(k==='up'||k==='straight')k='go';return DIRS[k]?k:null;}
MiniGames.register('minibus',function(){
 const g={cfg:{warm:3,rush:6},minWords:4,maxWords:4,title:'MINIBUS RUN',accepts:w=>!!cmdOf(w),hearHint:true,outro:true};
 const JH=40,BUSY=134,LINE=BUSY-20,BX=172;
 /* time from hearing the call to the junction: shrinks by phase and as the round speeds up (rt.speed rises through the round) */
 const LIMIT={show:99,warm:5,new:4,again:4.5,rush:3,finale:3};
 g.init=function(rt){this.rt=rt;this.scroll=0;this.bus={x:BX,y:0,rot:0};this.j=null;this.state='cruise';this.wait=1;this.fade=0;this.choice=null;this.glowKey=null;this.rider=null;this.pressed=null;this.pressT=0;this.obs=null;this.stars=0;};
 /* keys (Daniel): A and D turn on the left; STOP on Space and GO on Enter on the right. W and S also work as go and stop. */
 const KEYS=[['left','A'],['right','D'],['stop','Space'],['go','Enter']];
 g.drawKeys=function(c,x,y,t){
  frame(c,x,y,128,46,'#fdf8ec');
  KEYS.forEach(([cmd,key],i)=>{const tx=x+4+i*30+(i>=2?4:0),ty=y+3,on=this.pressT>0&&this.pressed===cmd||this.choice===cmd,lit=this.glowKey===cmd;
   frame(c,tx,ty,28,40,on?'#ffd43b':cmd==='stop'?'#f9dcd6':cmd==='go'?'#d8f0d4':'#f4ecd8');
   drawIcon(c,{id:cmd,t:cmd},tx+2,ty+2,2);
   if(!window.PHONE){const kw=key.length>1?26:12;frame(c,tx+14-kw/2,ty+28,kw,10,'#fff');txt(c,key,tx+14,ty+33,K,8);} /* phones tap the key itself (ui/parts/touch.js) */
   if(lit)glow(c,tx,ty,28,40,t);});
  R(c,x+64,y+6,1,34,'#c9c0b0');};
 g.drawHelp=function(c,t){drawBus(c,80,78,0);this.drawKeys(c,124,70,t);};
 g.begin=function(){this.wait=0.6;};
 g.onHear=function(){if(this.j&&this.j.called)this.rt.say(this.j.word,this.rt.dir.slow);};
 g.onKeyName=function(k){if(k==='enter'){this.onCmd('go');return true;}if(k===' '){this.onCmd('stop');return true;}return false;};
 g.onDir=function(d){this.onCmd(Object.keys(DIRS).find(k=>DIRS[k]===d));};
 g.onCmd=function(cmd){
  this.pressed=cmd;this.pressT=0.25;
  if(!this.j||!this.j.called)return;
  if(this.state==='approach'){if(!this.choice){this.choice=cmd;Sound.pick();}return;} /* first key counts: no changing your mind by mashing */
  if(this.state==='wait')this.exec(cmd);
 };
 g.call=function(){const rt=this.rt,j=this.j,t=rt.turn;j.called=true;if(!j.tries)rt.say(j.word,j.slow||rt.dir.slow); /* said once per question; after a crash the picture and the glowing key help, Q replays it */
  if(t.demo||rt.dir.slow||j.tries>=2)this.glowKey=cmdOf(j.word);
  const base=LIMIT[t.phase]||4;
  j.limit=(t.demo||j.tries>=2)?0:Math.max(1.5,base/rt.speed())*(rt.dir.slow?1.5:1)*(j.tries?1.4:1);
  j.left=j.limit;j.age=0;
  const dist=(LINE-JH-8)-j.y;j.v=j.limit?Math.max(40,dist/(0.55*j.limit)):55;};
 g.exec=function(cmd){
  const rt=this.rt,j=this.j,want=cmdOf(j.word),ok=cmd===want;this.choice=null;
  if(!ok){this.crash(cmd);return;}
  const tip=rt.turn.missed?0:1+(rt.turn.special?1:0);rt.fxRight(this.bus.x,BUSY-20,tip);if(rt.turn.special)rt.fxHearts(30,30);rt.endTurn();this.glowKey=null;
  j.ok=true;
  if(cmd==='go'){Sound.honk();this.state='straight';}
  else if(cmd==='stop'){Sound.brake();this.state='board';this.actT=0;this.rider={x:214,y:j.y+JH+40,t:0};}
  else{Sound.honk();this.state='turn';this.turnDir=cmd==='left'?-1:1;}
 };
 /* a cartoon bump: wrong key, or time ran out. Cones, a road-works barrier or a parked car; nobody is hurt. */
 g.crash=function(cmd){
  const j=this.j;j.ok=false;this.choice=null;this.state='crash';this.actT=0;this.hit=false;
  const bx=this.bus.x,by=BUSY;
  if(cmd==='timeout')this.obs={kind:'cones',x:bx,y:by-30,dx:0,dy:-1};
  else if(cmd==='go')this.obs={kind:'barrier',x:bx,y:by-30,dx:0,dy:-1};
  else if(cmd==='stop')this.obs={kind:'tail',x:bx,y:H+24,dx:0,dy:0};
  else{const d=cmd==='left'?-1:1;this.obs={kind:'car',x:bx+d*34,y:by-6,dx:d,dy:0};this.bus.rot=d*0.35;}
 };
 g.update=function(dt){
  const rt=this.rt,sp=rt.speed();if(this.pressT>0)this.pressT-=dt;
  const scrollBy=v=>{this.scroll+=v;if(this.j)this.j.y+=v;if(this.arrive)this.arrive.y+=v;};
  if(this.state==='cruise'){scrollBy(70*sp*dt);this.wait-=dt;if(this.wait<=0){const t=rt.noMore?null:rt.nextTurn();
    /* no more calls: the last stop comes into view, the bus pulls in, Uncle Wong says "Here we are!" and the round ends */
    if(!t&&rt.noMore&&!this.arrive){this.arrive={y:-70,t:0,said:false};this.state='arrive';}
    if(t){this.j={y:-JH-30,word:t.word,called:false,slow:!!t.slow,tries:0};this.state='approach';if(t.special)rt.caption('♥',1.5);}}}
  else if(this.state==='approach'){const j=this.j;
   if(!j.called){scrollBy(55*sp*dt);if(j.y>-JH-10)this.call();}
   else{j.age+=dt;scrollBy((this.choice?150:j.v)*dt);
    if(rt.isAuto()&&!this.choice&&j.age>(rt.turn.demo?1:0.35)){let cmd=cmdOf(j.word);if(rt.auto&&rt.err&&!rt.turn.missed&&Math.random()<rt.err)cmd=pick(['go','left','right','stop'].filter(x=>x!==cmd));this.pressed=cmd;this.pressT=0.3;this.choice=cmd;}}
   if(j.called&&j.limit){j.left-=dt;if(j.left<=0&&!this.choice){this.crash('timeout');return;}}
   if(j.y+JH+8>=LINE){j.y=LINE-JH-8;this.state='wait';Sound.brake();if(this.choice)this.exec(this.choice);}}
  else if(this.state==='wait'){const j=this.j;
   if(j.limit){j.left-=dt;if(j.left<=0){this.crash('timeout');return;}}
   if(rt.isAuto()&&!this.autoDone){this.autoDone=true;this.exec(cmdOf(j.word));}}
  else if(this.state==='arrive'){const a=this.arrive;
   if(a.y<BUSY-36){scrollBy(Math.max(18,Math.min(70*sp,(BUSY-36-a.y)*2.2))*dt);}
   else{if(!a.stopped){a.stopped=true;Sound.brake();this.rider={x:this.bus.x+6,y:BUSY-12,off:true};}
    a.t+=dt;const r=this.rider;if(r&&r.off)r.x+=(222-r.x)*Math.min(1,dt*3);
    if(a.t>0.6&&!a.said){a.said=true;rt.say('Here we are!');rt.caption('Here we are!',2.5);Sound.honk();}
    if(a.t>2.6)rt.endRound();}}
  else if(this.state==='straight'){scrollBy(90*sp*dt);if(this.j.y>H+10)this.afterLeave();}
  else if(this.state==='turn'){const j=this.j,cy=BUSY;if(j.y+JH/2<cy){scrollBy(Math.min(80*sp*dt,cy-(j.y+JH/2)));}else{this.bus.rot=this.turnDir;this.bus.x+=this.turnDir*130*sp*dt;if(this.bus.x<-30||this.bus.x>350)this.afterLeave();}}
  else if(this.state==='board'){this.actT+=dt;const r=this.rider;if(r){r.x+=(this.bus.x+12-r.x)*Math.min(1,dt*4);if(this.actT>0.7)this.rider=null;}if(this.actT>0.8){this.state='straight';Sound.honk();}}
  else if(this.state==='crash'){const o=this.obs,j=this.j;this.actT+=dt;
   if(!this.hit){
    if(o.kind==='tail'){o.y-=170*dt;if(o.y<=BUSY+19)o.y=BUSY+19,this.impact();}
    else{this.bus.x+=o.dx*70*dt;this.bus.y+=o.dy*70*dt;
     const gap=o.dx?Math.abs(o.x-this.bus.x)-21:(this.bus.y+BUSY-18)-(o.y+4);if(gap<=0||this.actT>0.4)this.impact();}}
   else{this.stars+=dt;if(this.stars>1.3)this.afterLeave();}}
  else if(this.state==='fade'){this.fade+=dt;if(this.fade>=0.3&&!this.reset){this.reset=true;this.bus.x=BX;this.bus.y=0;this.bus.rot=0;this.obs=null;this.stars=0;
    if(this.j.ok){this.j=null;this.state='cruise';this.wait=0.5/sp;this.fade=0;this.reset=false;}
    else{const j=this.j;j.y=-JH-30;j.called=false;j.ok=undefined;j.said=false;j.rep=0;j.tries++;j.slow=true;}}
   if(this.fade>=0.6){this.fade=0;this.reset=false;if(this.j)this.state='approach';}}
  if(this.state!=='wait')this.autoDone=false;
 };
 g.impact=function(){const rt=this.rt,j=this.j;this.hit=true;this.stars=0;
  Sound.bang();rt.shake(0.3);rt.fxWrong(this.bus.x,BUSY-24);rt.markMiss();rt.turn.hint=true;this.glowKey=cmdOf(j.word);
  for(let i=0;i<10;i++)rt.parts.push(new Px(this.bus.x,BUSY-18+this.bus.y,rnd(-60,60),rnd(-60,20),0.35,i%2?'#ffd43b':'#f47a20'));};
 g.afterLeave=function(){if(this.j&&this.j.ok){this.j=null;this.state='cruise';this.wait=0.4/this.rt.speed();this.bus.x=BX;this.bus.y=0;this.bus.rot=0;}else{this.state='fade';this.fade=0;this.reset=false;}};
 g.draw=function(c,t){
  const rt=this.rt,j=this.j,turn=rt.turn,sc=this.scroll;
  R(c,0,0,W,H,'#7ec850');
  for(let y=-20;y<H+20;y+=10)for(let x=0;x<W;x+=40)R(c,x+((y/10)%2?12:28),((y+sc)%200+200)%200-10,1,2,'#5fa83a');
  R(c,96,0,24,H,'#cfc7bb');R(c,200,0,24,H,'#cfc7bb');R(c,120,0,80,H,'#4a4a4f');R(c,119,0,1,H,'#8a857c');R(c,200,0,1,H,'#8a857c');
  for(let y=-20;y<H;y+=24)R(c,159,((y+sc)%240+240)%240-20,2,12,'#e8e8e8');
  for(const tx of[30,70,250,290]){for(let k=0;k<3;k++){const ty=(((k*70+tx)+sc)%210+210)%210-20;R(c,tx+5,ty+9,4,6,'#7a4a24');R(c,tx,ty-3,14,13,'#1f5a22');R(c,tx+1,ty-2,12,11,'#2f7d32');R(c,tx+3,ty,4,3,'#4caf50');}}
  if(j){const y=Math.round(j.y);R(c,0,y-6,W,JH+12,'#cfc7bb');R(c,0,y,W,JH,'#4a4a4f');
   for(let x=0;x<W;x+=24)if(x<110||x>210)R(c,x,y+JH/2-1,12,2,'#e8e8e8');
   for(let x=124;x<198;x+=8)R(c,x,y+JH+1,5,5,'#e8e8e8');
   R(c,120,y+JH+10,40,2,'#e8e8e8');
   const sy=y+JH+12;R(c,204,sy,16,20,K);R(c,205,sy+1,14,18,'#9ad0ec');R(c,203,sy-2,18,3,'#2e8b57');R(c,218,sy+22,2,10,'#555');frame(c,214,sy+18,10,8,'#2e8b57');txt(c,'B',219,sy+22,'#fff',8);
   if(!this.rider||this.state!=='board')person(c,214,sy+40,CUST[2],0,true);}
  if(this.rider)person(c,this.rider.x,this.rider.y,CUST[2],0,true);
  if(this.arrive){const sy=Math.round(this.arrive.y);R(c,200,sy-30,24,90,'#cfc7bb');R(c,204,sy,16,20,K);R(c,205,sy+1,14,18,'#9ad0ec');R(c,203,sy-2,18,3,'#2e8b57');R(c,218,sy+22,2,10,'#555');frame(c,214,sy+18,10,8,'#2e8b57');txt(c,'B',219,sy+22,'#fff',8);
   const lw=Math.ceil(txtW(c,'Last stop',8,true))+8;frame(c,226,sy+2,lw,11,'#fdf8ec');wtxt(c,'Last stop',226+lw/2,sy+7.5,K,8);
   for(let i=0;i<4;i++)R(c,124+i*18,sy+44,10,3,'#e8e8e8');}
  const o=this.obs;if(o&&o.kind!=='tail')drawObs(c,o);
  const wob=this.state==='crash'&&this.hit&&this.stars<0.4?Math.sin(this.stars*40)*0.08:0;
  drawBus(c,this.bus.x-11,BUSY-18+this.bus.y,this.bus.rot+wob);
  if(o&&o.kind==='tail')drawObs(c,o);
  if(this.state==='crash'&&this.hit){const bx=this.bus.x,by=BUSY-26+this.bus.y;
   for(let i=0;i<3;i++){const a=this.stars*7+i*2.094,sx=Math.round(bx+Math.cos(a)*11),sy=Math.round(by+Math.sin(a)*3);R(c,sx-1,sy,3,1,'#ffd43b');R(c,sx,sy-1,1,3,'#ffd43b');}
   if(this.stars<0.5){c.globalAlpha=1-this.stars*2;txt(c,'BANG!',bx,by-30,'#d2483c',13.5);c.globalAlpha=1;}}
  // passenger window
  frame(c,4,4,72,46,'#fdf8ec');R(c,5,5,70,10,'#2e8b57');txt(c,'BUS',40,10,'#fff',8);
  const pal=turn&&turn.special?PAL.bf:PAL.driver;c.save();c.translate(8,18);c.scale(2,2);spr(c,NS,0,0,pal);c.restore();
  if(j&&j.called&&(this.state==='approach'||this.state==='wait'||this.state==='crash'))bubble(c,rt,38,18,turn,true);
  // time left before the junction
  if(j&&j.called&&j.limit&&(this.state==='approach'||this.state==='wait')){const f=Math.max(0,j.left/j.limit),fw=Math.round(66*f),col=f>0.5?'#2f8f73':f>0.25?'#f2b632':'#d2483c';
   frame(c,4,53,72,8,'#fdf8ec');R(c,7,55,66,4,'#3a3f4a');R(c,7,55,fw,4,col);}
  // keys
  if(this.state!=='arrive')this.drawKeys(c,190,132,t);
  if(this.fade>0){c.globalAlpha=Math.min(1,this.fade<0.3?this.fade/0.3:(0.6-this.fade)/0.3);R(c,0,0,W,H,'#14161c');c.globalAlpha=1;}
 };
 return g;
});
function cone(c,x,y){x=Math.round(x);y=Math.round(y);R(c,x-1,y-7,2,2,'#f47a20');R(c,x-2,y-5,4,2,'#fff');R(c,x-3,y-3,6,3,'#f47a20');R(c,x-4,y,8,2,'#3a3a3a');}
function drawObs(c,o){const x=Math.round(o.x),y=Math.round(o.y);
 if(o.kind==='cones'){cone(c,x-12,y+4);cone(c,x,y+4);cone(c,x+12,y+4);}
 else if(o.kind==='barrier'){R(c,x-17,y-2,2,8,'#555');R(c,x+15,y-2,2,8,'#555');R(c,x-19,y-4,38,5,K);for(let i=0;i<6;i++)R(c,x-18+i*6,y-3,6,3,i%2?'#fff':'#d2483c');cone(c,x-24,y+6);cone(c,x+24,y+6);}
 else if(o.kind==='car'){R(c,x-10,y-12,20,26,K);R(c,x-9,y-11,18,24,'#4f7cc9');R(c,x-7,y-8,14,6,'#9ad0ec');R(c,x-7,y+5,14,5,'#9ad0ec');}
 else if(o.kind==='tail'){R(c,x-9,y,18,24,K);R(c,x-8,y+1,16,22,'#e0a33a');R(c,x-6,y+3,12,5,'#9ad0ec');R(c,x-7,y,3,1,'#fff6a8');R(c,x+4,y,3,1,'#fff6a8');}
}
function drawBus(c,x,y,rot){
 c.save();c.translate(Math.round(x)+11,Math.round(y)+18);if(rot)c.rotate(rot*Math.PI/2);c.translate(-11,-18);
 R(c,0,0,22,36,K);R(c,1,1,20,34,'#f2ead3');R(c,1,8,20,20,'#2e8b57');R(c,3,10,16,16,'#f2ead3');R(c,2,2,18,5,'#8fc3e8');R(c,9,0,4,1,'#e03a2a');R(c,2,33,4,2,'#ffd43b');R(c,16,33,4,2,'#ffd43b');
 c.restore();
}

})();
