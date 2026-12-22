/* EnglishTown fun break: Fountain Toss (Central Square, March). plans/03-march/march-plan.md, "Fun breaks".
   Seen from above: the round fountain pool, a stone lily pad drifting in the middle. She aims and throws: a tap on the pool
   throws at that point, or she moves the aim ring (arrows, W A S D, the joystick) and throws with E or the THROW button. The coin takes a moment to fly, the lily keeps drifting, and the
   wind (the arrow and the blowing leaves) pushes the coin on the way. So she has to lead the lily and allow for the wind.
   A round is ten coins in 20 seconds; the score is how many landed on the lily. Level 1 shows where the coin will land (a faint
   ring), and the wind is gentle; level 2 hides it; level 3 the lily drifts faster and the wind changes more often.
   Five on the lily (six at level 2, seven at 3) is a good round. No English. Controls: the THROW button, a tap anywhere on
   the pool throws there; arrows / joystick and E / THROW. On the fun frame (fun.js): no hearts, a best score, a stamp, at most 2 coins.
   Needs minigames.js and fun.js loaded first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register||!MiniGames.fun)return;
const {W,H,K,R,txt,wtxt,frame,rnd,pick,person,Sound,PAL,clockBar}=MiniGames.lib;
const CX=150,CY=84,RX=96,RY=58,FLY=0.7,TIME=20;
const LV=[null,{ghost:true,lily:0.35,wind:10,gust:5,goal:5},{ghost:false,lily:0.45,wind:16,gust:4,goal:6},{ghost:false,lily:0.6,wind:22,gust:2.5,goal:7}];
function oval(c,cx,cy,rx,ry,col){for(let y=-ry;y<=ry;y++){const w=Math.round(rx*Math.sqrt(Math.max(0,1-(y*y)/(ry*ry))));if(w>0)R(c,cx-w,cy+y,w*2,1,col);}}

MiniGames.titles.toss='Fountain Toss';
MiniGames.register('toss',function(){
 const g={voice:'nar',controls:'walk',cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:'FOUNTAIN TOSS',hearHint:false,hintKey:false,
  card:{host:'The fountain',goal:'Throw your coins onto the stone lily.'}};
 g.makeWords=function(list,ctx,opts){this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));return [];};
 g.init=function(rt){this.rt=rt;this.L=LV[this.level];MiniGames.fun(rt,this,{better:'more',unit:n=>n+' on the lily',hud:c=>this.hud(c)});
  this.time=TIME;this.hits=0;this.thrown=0;this.coins=[];this.stuck=[];this.aim={x:CX,y:CY+20};this.p=this.aim;this.la=Math.random()*6;this.wind={x:0,y:0};this.wt=0;this.newWind();
  this.done=false;this.over=0;this.splash=[];this.leaves=[];this.cool=0;this.autoT=0.6;};
 g.begin=function(){};
 g.drawHelp=function(){};
 g.newWind=function(){const L=this.L,a=Math.random()*Math.PI*2,s=L.wind*(0.4+Math.random()*0.6);this.wind={x:Math.cos(a)*s,y:Math.sin(a)*s*0.6};this.wt=L.gust*(0.7+Math.random()*0.6);};
 /* where the aim ring is at time t from now, and the lily */
 g.lilyAt=function(a){return {x:CX+Math.cos(a)*RX*0.35+Math.sin(a*2.1)*10,y:CY+Math.sin(a*0.8)*RY*0.3};};
 g.landing=function(){const p=this.aim;return {x:p.x+this.wind.x*FLY,y:p.y+this.wind.y*FLY};};
 g.throwIt=function(){if(this.done||this.cool>0||this.rt.state!=='play'||this.thrown>=10)return;const land=this.landing();
  this.coins.push({fx:160,fy:H-6,tx:land.x,ty:land.y,t:0});this.thrown++;this.cool=0.45;Sound.pick&&Sound.pick();};
 g.onAct=function(){this.throwIt();};
 g.onTap=function(x,y){const dx=(x-CX)/RX,dy=(y-CY)/RY;if(dx*dx+dy*dy>1)return;this.aim.x=x;this.aim.y=y;this.throwIt();};
 g.clampAim=function(){const a=this.aim,dx=(a.x-CX)/RX,dy=(a.y-CY)/RY,d=Math.hypot(dx,dy);if(d>0.95){a.x=CX+dx/d*0.95*RX;a.y=CY+dy/d*0.95*RY;}};
 g.onDir=function(d){const v={up:[0,-6],down:[0,6],left:[-6,0],right:[6,0]}[d];if(v){this.aim.x+=v[0];this.aim.y+=v[1];this.clampAim();}};
 g.targets=function(){return this.done?[]:[{id:'throw',x:118,y:140,w:84,h:25}];};
 g.pick=function(id){if(id==='throw')this.throwIt();};
 g.update=function(dt){const rt=this.rt,L=this.L;
  if(this.over>0){this.over-=dt;if(this.over<=0){const n=this.hits;rt.funEnd({won:n>=L.goal,score:n,text:n>=L.goal?n+' coins on the lily!':n>0?'Only '+n+' on the lily. Again?':'Splash! None on the lily.'});}return;}
  if(this.done)return;
  this.time-=dt;if(this.time<=0||this.thrown>=10){this.time=Math.max(0,this.time);if(!this.coins.length){this.done=true;this.over=1.2;return;}}
  if(this.cool>0)this.cool-=dt;
  /* held keys or the joystick glide the aim ring */
  const ks=rt.keys||{},sp=70*dt;if(ks.up)this.aim.y-=sp;if(ks.down)this.aim.y+=sp;if(ks.left)this.aim.x-=sp;if(ks.right)this.aim.x+=sp;this.clampAim();this.la+=dt*L.lily;this.wt-=dt;if(this.wt<=0)this.newWind();
  if(Math.random()<dt*4)this.leaves.push({x:rnd(0,W),y:rnd(10,150),t:1.2});this.leaves.forEach(l=>{l.x+=this.wind.x*dt*2;l.y+=this.wind.y*dt*2;l.t-=dt;});this.leaves=this.leaves.filter(l=>l.t>0);
  const lily=this.lilyAt(this.la);
  this.stuck.forEach(s=>{s.x=lily.x+s.dx;s.y=lily.y+s.dy;});
  for(const k of this.coins){k.t+=dt/FLY;if(k.t>=1&&!k.done){k.done=true;
    const dx=k.tx-lily.x,dy=(k.ty-lily.y)*1.5;
    if(dx*dx+dy*dy<=13*13){this.hits++;rt.fxRight(k.tx,k.ty);this.stuck.push({dx,dy:k.ty-lily.y,x:k.tx,y:k.ty});}
    else{Sound.boing&&Sound.boing();this.splash.push({x:k.tx,y:k.ty,t:0});}}}
  this.coins=this.coins.filter(k=>!k.done);this.splash.forEach(s=>s.t+=dt);this.splash=this.splash.filter(s=>s.t<0.6);
  /* self-play: throws when the landing point will meet the lily (in a sloppy run, at random) */
  if(rt.isAuto()){this.autoT-=dt;if(this.autoT<=0){this.autoT=1;const fut=this.lilyAt(this.la+L.lily*FLY);
   if(rt.err&&Math.random()<rt.err){this.aim.x=CX+rnd(-80,80);this.aim.y=CY+rnd(-45,45);}else{this.aim.x=fut.x-this.wind.x*FLY;this.aim.y=fut.y-this.wind.y*FLY;}this.clampAim();this.throwIt();}}};
 g.hud=function(c){frame(c,4,4,70,16,'#fdf8ec');R(c,10,8,7,8,K);R(c,11,9,5,6,'#ffd43b');wtxt(c,(10-this.thrown)+' left',45,12,K,9);frame(c,224,4,32,16,'#fdf8ec');wtxt(c,String(this.hits),240,12,'#1f7a6c',9);
  clockBar(c,110,4,100,Math.max(0,this.time/TIME));};
 g.draw=function(c,t){const L=this.L;
  /* the square's paving, the fountain's stone rim and its water */
  R(c,0,0,W,H,'#d8cfbd');for(let y=0;y<H;y+=12)for(let x=(y/12%2)*12;x<W;x+=24)R(c,x,y,23,11,'#cfc5b0');
  oval(c,CX,CY,RX+10,RY+8,K);oval(c,CX,CY,RX+9,RY+7,'#b9b2a4');oval(c,CX,CY,RX+1,RY+1,K);oval(c,CX,CY,RX,RY,'#5c9bd0');
  for(let i=0;i<14;i++){const a=i/14*6.28+t*0.2;R(c,Math.round(CX+Math.cos(a)*RX*0.8),Math.round(CY+Math.sin(a)*RY*0.75),6,1,'#8cc0e8');}
  /* old coins on the bottom */
  [[100,60],[190,110],[130,118],[210,70],[90,96]].forEach(([x,y])=>{R(c,x,y,4,3,'#c8a43a');});
  /* the lily pad and the coins on it */
  const lily=this.lilyAt(this.la);oval(c,Math.round(lily.x),Math.round(lily.y),15,10,K);oval(c,Math.round(lily.x),Math.round(lily.y),14,9,'#9aa39a');oval(c,Math.round(lily.x)-3,Math.round(lily.y)-2,6,3,'#b8c0b8');
  R(c,Math.round(lily.x)+4,Math.round(lily.y)-9,6,9,'#5c9bd0');
  this.stuck.forEach(s=>{R(c,Math.round(s.x)-2,Math.round(s.y)-2,5,4,K);R(c,Math.round(s.x)-1,Math.round(s.y)-1,3,2,'#ffd43b');});
  /* splashes */
  this.splash.forEach(s=>{const r=3+s.t*16;for(let i=0;i<8;i++){const a=i/8*6.28;R(c,Math.round(s.x+Math.cos(a)*r),Math.round(s.y+Math.sin(a)*r*0.6),2,2,'#e6f6ff');}});
  /* her aim ring, and at level 1 where the coin will land */
  if(!this.done){const p=this.aim,col=Math.sin(t*8)>0?'#ffffff':'#ffd43b';for(let i=0;i<12;i++){const a=i/12*6.28;R(c,Math.round(p.x+Math.cos(a)*7),Math.round(p.y+Math.sin(a)*5),2,2,col);}
   if(L.ghost){const q=this.landing();c.globalAlpha=0.5;for(let i=0;i<8;i++){const a=i/8*6.28;R(c,Math.round(q.x+Math.cos(a)*5),Math.round(q.y+Math.sin(a)*4),1,1,'#fff');}c.globalAlpha=1;}}
  /* coins in the air */
  this.coins.forEach(k=>{const e=k.t,x=k.fx+(k.tx-k.fx)*e,y=k.fy+(k.ty-k.fy)*e-Math.sin(e*Math.PI)*40,s=e<0.5?5:4;R(c,Math.round(x)-2,Math.round(y)-2,s,s,K);R(c,Math.round(x)-1,Math.round(y)-1,s-2,s-2,'#ffd43b');});
  /* blowing leaves and the wind arrow */
  this.leaves.forEach(l=>{R(c,Math.round(l.x),Math.round(l.y),3,2,'#7aa04a');});
  frame(c,254,52,60,44,'#fdf8ec');const wx=284,wy=74,m=Math.hypot(this.wind.x,this.wind.y)||1,ux=this.wind.x/m,uy=this.wind.y/m,len=6+m*0.7;
  for(let k=-len;k<=len;k++)R(c,Math.round(wx+ux*k),Math.round(wy+uy*k),2,2,'#2f6cb8');
  for(let k=0;k<6;k++){const bx=wx+ux*len-ux*k,by=wy+uy*len-uy*k;R(c,Math.round(bx-uy*k*0.7),Math.round(by+ux*k*0.7),2,2,'#2f6cb8');R(c,Math.round(bx+uy*k*0.7),Math.round(by-ux*k*0.7),2,2,'#2f6cb8');}
  /* the throw button (her hand) */
  if(!this.done){const on=this.cool>0;frame(c,118,140,84,25,on?'#e8e0cc':'#f4ecd8');R(c,119,161,82,3,'#d9cdb3');R(c,150,146,9,10,K);R(c,151,147,7,8,'#ffd43b');R(c,163,150,12,2,K);R(c,171,147,2,8,K);R(c,173,149,2,4,K);}};
 g.allLines=function(){return [];};
 return g;
});
})();
