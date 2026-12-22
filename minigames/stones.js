/* EnglishTown fun break: Stepping Stones (by the boat hut, with Mr Tam). January pick, idea 159 (plans/mini-games/minigame-ideas.md).
   Daniel's game: hop across the water from stone to stone. Each stone sinks when she leaves it, and she must step on every
   one before she jumps onto the far bank, so she has to plan her path. The tide comes in: about 15 seconds a crossing.
   A splash (a hop into open water), getting stuck with stones left, or the tide ends the round. A quick break with no English
   test (Daniel: "a quick 15-second one"). More stones and a faster tide each level. The score is the seconds she had left.
   Controls: hop with the arrows, W A S D or the joystick, or tap a stone next to her. Every crossing is made from a real
   path, so it can always be solved. On the fun frame (fun.js): no hearts, a best score, a stamp, at most 2 coins.
   Needs minigames.js and fun.js loaded first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register||!MiniGames.fun)return;
const {W,H,K,R,txt,wtxt,frame,glow,rnd,pick,shuffle,person,Sound,PAL,clockBar}=MiniGames.lib;
const CW=36,RH=26;   /* the size of one stone place; the grid is centred in the water (this.x0, this.y0) */
const LV=[null,{c:4,r:3,n:[7,8],tide:18},{c:5,r:3,n:[9,11],tide:16},{c:6,r:4,n:[12,15],tide:15}];
const TAM={k:K,h:'#555',s:'#e8b88a',p:'#2f6cb8',b:'#333',sheet:'driver'};
const DIR={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
/* a random path from the near bank to the far bank that visits each place once: the stones are its places */
function makePath(cols,rows,min,max){for(let tries=0;tries<4000;tries++){const start=[0,Math.floor(Math.random()*rows)],path=[start],seen=new Set([start.join()]);
  while(path.length<max){const [x,y]=path[path.length-1];const opts=shuffle(Object.values(DIR)).map(([dx,dy])=>[x+dx,y+dy]).filter(([a,b])=>a>=0&&a<cols&&b>=0&&b<rows&&!seen.has(a+','+b));
   if(!opts.length)break;const nx=opts.sort((p,q)=>(Math.random()<0.6?q[0]-p[0]:0))[0];path.push(nx);seen.add(nx.join());
   if(nx[0]===cols-1&&path.length>=min&&Math.random()<0.5)break;}
  const end=path[path.length-1];if(end[0]===cols-1&&path.length>=min&&path.length<=max)return path;}
 return Array.from({length:cols},(v,i)=>[i,0]);}

MiniGames.titles.stones='Stepping Stones';
MiniGames.register('stones',function(){
 const g={voice:'tam',controls:'walk',cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:'STEPPING STONES',hearHint:false,hintKey:false,
  card:{host:'Mr Tam',goal:'Step on every stone, then reach the far side.'}};
 g.makeWords=function(list,ctx,opts){this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));return [];};
 g.init=function(rt){this.rt=rt;MiniGames.fun(rt,this,{better:'more',unit:s=>s.toFixed(1)+' s left',hud:(c)=>this.hud(c)});
  const L=LV[this.level];this.cols=L.c;this.rows=L.r;this.x0=Math.round((W-L.c*CW)/2);this.y0=Math.round(40+(126-L.r*RH)/2);this.path=makePath(L.c,L.r,L.n[0],L.n[1]);
  this.stones=this.path.map(([x,y],i)=>({x,y,i,sunk:0,wob:0}));this.at={x:-1,y:this.path[0][1]};this.hop=null;this.tide=L.tide;this.tideMax=L.tide;
  this.over=0;this.step=0;this.splash=null;this.msg='';this.msgT=0;this.done=false;this.auto=0;};
 g.begin=function(){};
 g.drawHelp=function(){};
 /* on the painted harbour (assets/world/bg-stones.png, 18 Dec) the quays are fixed: she starts at x 36 and lands at x 282 */
 g.sx=function(x){const X0=this.x0,pt=this.painted;return x<0?(pt?36:X0-16):x>=this.cols?(pt?282:X0+this.cols*CW+16):X0+x*CW+CW/2;};
 g.sy=function(y){return this.y0+y*RH+RH/2;};
 g.left=function(){return this.stones.filter(s=>!s.sunk).length;};
 g.stoneAt=function(x,y){return this.stones.find(s=>s.x===x&&s.y===y&&!s.sunk);};
 g.hud=function(c){const n=this.left();frame(c,4,4,70,16,'#fdf8ec');wtxt(c,n+(n===1?' stone':' stones'),39,12,K,9);
  clockBar(c,110,4,100,Math.max(0,this.tide/this.tideMax));};
 g.move=function(dx,dy){if(this.done||this.hop||this.rt.state!=='play')return;const nx=this.at.x+dx,ny=this.at.y+dy;
  const from=this.stoneAt(this.at.x,this.at.y);
  if(nx>=this.cols){/* the far bank: only once every other stone has sunk */
   if(this.at.x===this.cols-1&&this.left()===1&&from){this.jump(nx,ny,from);return;}
   if(this.at.x===this.cols-1){this.say('Not yet! Step on every stone.');Sound.boing&&Sound.boing();}return;}
  if(nx<0||ny<0||ny>=this.rows)return;
  if(this.at.x<0&&!(nx===0&&ny===this.at.y))return;
  this.jump(nx,ny,from);};
 g.jump=function(nx,ny,from){this.hop={fx:this.at.x,fy:this.at.y,tx:nx,ty:ny,t:0,from};Sound.pick();};
 g.land=function(){const h=this.hop;this.hop=null;if(h.from){h.from.sunk=0.01;}this.at={x:h.tx,y:h.ty};this.step++;
  if(h.tx>=this.cols){this.win();return;}
  const s=this.stoneAt(h.tx,h.ty);if(!s){this.lose('Splash!');this.splash={x:this.sx(h.tx),y:this.sy(h.ty),t:0};return;}
  s.wob=0.25;
  /* stuck: no stone next to her and not at the far side */
  const moves=Object.values(DIR).some(([dx,dy])=>this.stoneAt(h.tx+dx,h.ty+dy))||(h.tx===this.cols-1&&this.left()===1);
  if(!moves)this.lose('Stuck! No stone to jump to.');};
 g.win=function(){this.done=true;Sound.right&&Sound.right(4);this.rt.fxRight(this.sx(this.cols),this.sy(this.at.y));this.rt.funEnd({won:true,score:Math.round(this.tide*10)/10,text:'You made it across!'});};
 g.lose=function(why){this.done=true;this.msg=why;this.msgT=2;Sound.wrong();setTimeout(()=>{},0);this.over=1.3;this.why=why;};
 g.say=function(s){this.msg=s;this.msgT=1.4;};
 g.onDir=function(a){const d=DIR[a];if(d)this.move(d[0],d[1]);};
 /* taps: a stone next to her, or the far bank */
 g.targets=function(){if(this.done)return [];const out=[];Object.entries(DIR).forEach(([k,[dx,dy]])=>{const x=this.at.x+dx,y=this.at.y+dy;
   if(this.stoneAt(x,y)&&(this.at.x>=0||(dx===1)))out.push({id:k,x:this.sx(x)-15,y:this.sy(y)-13,w:30,h:26});});
  if(this.at.x===this.cols-1&&this.left()===1)out.push({id:'right',x:this.sx(this.cols)-14,y:this.sy(this.at.y)-14,w:28,h:28});return out;};
 g.pick=function(id){if(!this.hop)this.onDir(id);};
 g.update=function(dt){const rt=this.rt;if(this.msgT>0)this.msgT-=dt;
  this.stones.forEach(s=>{if(s.sunk>0&&s.sunk<1)s.sunk=Math.min(1,s.sunk+dt*2.5);if(s.wob>0)s.wob-=dt;});
  if(this.splash)this.splash.t+=dt;
  if(this.over>0){this.over-=dt;if(this.over<=0)rt.funEnd({won:false,score:0,text:this.why||'Splash!'});return;}
  if(this.done)return;
  /* the tide: it runs out faster as the level goes up */
  {this.tide-=dt;if(this.tide<=0){this.tide=0;this.lose('The tide came in!');return;}}
  if(this.hop){this.hop.t+=dt*4.5;if(this.hop.t>=1)this.land();}
  /* self-play follows the path (or, in a sloppy check run, sometimes hops into the water) */
  if(rt.isAuto()&&!this.hop){this.auto-=dt;if(this.auto<=0){this.auto=0.3;const next=this.path[this.step]||[this.cols,this.at.y];
   let dx=next[0]-this.at.x,dy=next[1]-this.at.y;if(rt.err&&Math.random()<rt.err*0.5){dx=0;dy=this.at.y>0?-1:1;}this.move(dx,dy);}}};
 g.draw=function(c,t){
  /* the harbour by the boat hut: two banks of stone, water between */
  const X0=this.x0,fx=X0+this.cols*CW+8;
  this.painted=MiniGames.lib.paint(c,'assets/world/bg-stones.png');
  if(this.painted)person(c,294,104,TAM,0,true,true);
  else{
  R(c,0,0,W,H,'#3d7fb8');for(let y=40;y<H;y+=8)for(let x=((y/8)%2)*12;x<W;x+=24){const k=Math.sin(t*2+x*0.1+y)*2;R(c,x+k,y,10,1,'#5c9bd0');}
  R(c,0,0,W,36,'#cdd9e0');R(c,0,30,W,4,'#9fb4c2');R(c,0,34,W,3,'#8aa0ae');
  /* the far shore behind: hills and the boat hut's roof line */
  for(let x=0;x<W;x+=40){R(c,x,22-((x/40)%3)*3,40,10,'#b5c8a8');}
  /* the banks: old stone quays with bollards, a coil of rope, a lamp */
  R(c,0,36,X0-8,H-36,'#a59c88');R(c,X0-10,36,2,H-36,'#7a7060');R(c,fx,36,W-fx,H-36,'#a59c88');R(c,fx,36,2,H-36,'#7a7060');
  for(let y=44;y<H;y+=12){R(c,4,y,Math.max(0,X0-16),1,'#958c78');R(c,fx+6,y,W-fx-10,1,'#958c78');}
  [[X0-20,48],[fx+10,48]].forEach(([x,y])=>{R(c,x-3,y-6,7,9,K);R(c,x-2,y-5,5,7,'#4a4a52');R(c,x-2,y-5,5,2,'#6a6a74');});
  R(c,X0-24,66,9,5,K);R(c,X0-23,67,7,3,'#c8a46a');R(c,X0-21,68,3,1,'#8a6a3a');
  R(c,fx+22,40,2,30,K);R(c,fx+19,38,8,5,K);R(c,fx+20,39,6,3,'#ffe08a');
  /* a rowing boat tied up in the corner of the water, and a gull */
  const by=40+Math.round(Math.sin(t*1.5));R(c,X0+4,by,28,6,K);R(c,X0+5,by+1,26,4,'#c0504d');R(c,X0+8,by+1,20,1,'#e8d8b0');
  R(c,fx+8,44+Math.round(Math.sin(t*3)),5,3,'#fff');R(c,fx+12,43+Math.round(Math.sin(t*3)),2,2,'#fff');
  person(c,fx+20,104,TAM,0,true,true);}
  /* stones */
  this.stones.forEach(s=>{if(s.sunk>=1)return;const x=this.sx(s.x),y=this.sy(s.y),d=Math.round(s.sunk*8),wb=s.wob>0?1:0;c.globalAlpha=1-s.sunk*0.7;
   if(this.painted){/* a smooth stepping stone with a wet rim and a lit top, to sit in the painted water */
    const yy=y+d+wb,el=(cx,cy,rx,ry,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(cx,cy,Math.max(0.5,rx),Math.max(0.5,ry),0,0,7);c.fill();};
    el(x,yy+5,15,6,'rgba(20,70,90,0.45)');el(x,yy+1,14,8-d/2,'#5d5a55');el(x,yy,13,7-d/2,'#9a948a');el(x-3,yy-2,8,3.5-d/4,'#bdb7ab');el(x-5,yy-3,3,1.5,'#d8d2c6');c.globalAlpha=1;return;}
   R(c,x-14,y-8+d+wb,28,16-d,K);R(c,x-13,y-7+d+wb,26,14-d,'#9a948a');R(c,x-11,y-6+d+wb,14,4,'#b9b3a8');R(c,x-13,y+5,26,2,'#2f6a9e');c.globalAlpha=1;});
  this.drawTargets&&0;
  /* her */
  let px,py,lift=0;if(this.hop){const h=this.hop,e=Math.min(1,h.t);px=this.sx(h.fx)+(this.sx(h.tx)-this.sx(h.fx))*e;py=this.sy(h.fy)+(this.sy(h.ty)-this.sy(h.fy))*e;lift=Math.sin(e*Math.PI)*10;}
  else{px=this.sx(this.at.x);py=this.sy(this.at.y);}
  if(!this.splash)person(c,px,py+4,PAL.me,lift,false,true);
  if(this.splash){const s=this.splash;for(let i=0;i<6;i++){const a=i/6*Math.PI*2,r=4+s.t*18;R(c,s.x+Math.cos(a)*r,s.y+Math.sin(a)*r*0.5,3,3,'#e6f6ff');}}
  if(this.msgT>0&&this.msg){const sw=Math.min(240,MiniGames.lib.txtW(c,this.msg,9,true)+14);frame(c,160-sw/2,150,sw,14,'#fff8d6');wtxt(c,this.msg,160,157,K,9);}};
 return g;
});
})();
