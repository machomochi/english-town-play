/* EnglishTown fun break: Paddle Boat Race (Green Park, the pond, with Mr Reed; April). plans/04-april/april-plan.md, "Fun breaks".
   Three paddle boats race once round the island: hers, her little brother Lao Wu's and Daniel's. She paddles left, right, left, right:
   each stroke in turn pushes the boat on, a stroke on the same side twice only turns it a little and wobbles, and strokes
   too fast splash and do almost nothing. So the trick is an even rhythm, not mashing. Three courses, one per level:
   one lap, two laps, and two laps with the others faster. First home wins; the score is her time.
   Controls ('four', like Minibus Run): the LEFT and RIGHT paddle buttons, or the left and right arrows (A and D).
   No English. On the fun frame (fun.js): no hearts, a best time, a stamp, at most 2 coins. Needs minigames.js and fun.js. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register||!MiniGames.fun)return;
const {W,H,K,R,txt,wtxt,frame,rnd,Sound,PAL}=MiniGames.lib;
const CX=160,CY=80,RX=118,RY=52;                    /* the course: an oval round the island */
const LV=[null,{laps:1,rivals:[0.088,0.080]},{laps:2,rivals:[0.092,0.086]},{laps:2,rivals:[0.104,0.098]}];
const BOAT=[{name:'You',c:'#d2483c'},{name:'Lao Wu',c:'#e0a030'},{name:'him',c:'#2f6cb8'}];
function oval(c,cx,cy,rx,ry,col){for(let y=-ry;y<=ry;y++){const w=Math.round(rx*Math.sqrt(Math.max(0,1-(y*y)/(ry*ry))));if(w>0)R(c,cx-w,cy+y,w*2,1,col);}}
const pos=(u,lane)=>{const a=u*Math.PI*2-Math.PI/2,r=1+lane*0.08;return {x:CX+Math.cos(a)*RX*r,y:CY+Math.sin(a)*RY*r,a};};

MiniGames.titles.paddle='Paddle Boat Race';
MiniGames.register('paddle',function(){
 const g={voice:'nar',controls:'four',cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:'PADDLE BOAT RACE',hearHint:false,hintKey:false,
  card:{host:'Mr Reed',goal:'Paddle left, right, left, right. Be first round the island!'}};
 g.makeWords=function(list,ctx,opts){this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));return [];};
 g.init=function(rt){this.rt=rt;this.L=LV[this.level];MiniGames.fun(rt,this,{better:'less',unit:s=>s.toFixed(1)+' s',hud:c=>this.hud(c)});
  const nm=(window.CONFIG&&CONFIG.boyfriendName)||'Daniel';BOAT[2].name=nm.charAt(0).toUpperCase()+nm.slice(1).toLowerCase();
  this.boats=[0,1,2].map(i=>({u:0,v:0,lane:i-1,done:0,wob:0}));this.go=-2.4;this.time=0;this.last=null;this.lastT=-9;this.splash=[];this.btn=null;this.order=[];this.done=false;this.over=0;this.autoT=0;this.rv=this.L.rivals.map(v=>v*(0.95+Math.random()*0.1));};
 g.begin=function(){};
 g.drawHelp=function(){};
 g.stroke=function(side){const rt=this.rt;if(this.done||rt.state!=='play')return;this.btn={id:side,t:0.12};const b=this.boats[0];if(this.go<0||b.done)return;
  const gap=this.time-this.lastT;let push;
  if(side===this.last){push=0.003;b.wob=0.4;}            /* the same side twice: it only turns */
  else if(gap<0.16){push=0.004;this.splash.push({t:0});}  /* too fast: splash */
  else push=0.02*Math.min(1,0.55+gap);                  /* an even rhythm: a good push */
  b.v+=push;this.last=side;this.lastT=this.time;Sound.tone(side==='left'?330:392,0.06,'triangle',0.05);};
 g.onDir=function(a){if(a==='left'||a==='right')this.stroke(a);};
 g.targets=function(){return this.done?[]:[{id:'left',x:84,y:140,w:70,h:25},{id:'right',x:166,y:140,w:70,h:25}];};
 g.pick=function(id){this.stroke(id);};
 g.update=function(dt){const rt=this.rt;if(this.btn&&(this.btn.t-=dt)<=0)this.btn=null;this.splash.forEach(s=>s.t+=dt);this.splash=this.splash.filter(s=>s.t<0.4);
  if(this.over>0){this.over-=dt;if(this.over<=0){const p=this.order.indexOf(0)+1;
   rt.funEnd({won:p===1,score:p===1?Math.round(this.mine*10)/10:null,text:p===1?'First home! You win!':p===2?'Second! So close.':'Third this time. Again?'});}return;}
  if(this.done)return;
  if(this.go<0){this.go+=dt;return;}
  this.time+=dt;const laps=this.L.laps;
  this.boats.forEach((b,i)=>{if(b.wob>0)b.wob-=dt;
   if(i>0&&!b.done){/* the others paddle steadily, a little faster in the second half */b.v=this.rv[i-1]*(1+0.06*Math.sin(this.time*0.7+i));}
   if(!b.done){b.u+=b.v*dt;if(i===0)b.v*=Math.pow(0.55,dt);}
   if(!b.done&&b.u>=laps){b.done=1;this.order.push(i);if(i===0)this.mine=this.time;}});
  if(this.boats[0].done||this.order.length>=2){if(!this.boats[0].done){/* she is last: the race is over */this.order.push(0);}this.done=true;this.over=1.6;
   if(this.order[0]===0)rt.fxRight(pos(this.boats[0].u%1,-1).x,pos(this.boats[0].u%1,-1).y);else Sound.wrong();}
  /* self-play: an even rhythm (in a sloppy run, the same side again and again) */
  if(rt.isAuto()){this.autoT-=dt;if(this.autoT<=0){this.autoT=0.22;this.stroke(rt.err&&Math.random()<rt.err?'left':(this.last==='left'?'right':'left'));}}};
 g.hud=function(c){const b=this.boats[0],lap=Math.min(this.L.laps,Math.floor(b.u)+1);frame(c,4,4,70,16,'#fdf8ec');wtxt(c,'Lap '+lap+' of '+this.L.laps,39,12,K,9);
  frame(c,110,4,60,16,'#fdf8ec');wtxt(c,this.time.toFixed(1)+' s',140,12,K,9);};
 function boat(c,x,y,a,col,wob,me){const dx=Math.cos(a+Math.PI/2),dy=Math.sin(a+Math.PI/2)*0.5,X=Math.round(x),Y=Math.round(y)+(wob>0?Math.round(Math.sin(wob*40)):0);
  R(c,X-8,Y-4,17,9,K);R(c,X-7,Y-3,15,7,col);R(c,X-4,Y-6,9,4,K);R(c,X-3,Y-5,7,3,'#f3f5f6');R(c,X-2,Y-1,5,2,'#ffffff');
  R(c,Math.round(X-dx*11),Math.round(Y-dy*11),2,2,'#e6f6ff');if(me){R(c,X-1,Y-12,3,3,K);R(c,X,Y-11,1,1,'#ffd43b');}}
 g.draw=function(c,t){/* the pond, its grassy bank, the island with a willow, Mr Reed on the jetty */
  R(c,0,0,W,H,'#6fae4a');for(let y=0;y<H;y+=7)for(let x=(y%14)?4:0;x<W;x+=9)R(c,x,y,2,1,'#5f9a3e');
  oval(c,CX,CY,RX+26,RY+20,K);oval(c,CX,CY,RX+25,RY+19,'#4f8fc0');for(let i=0;i<20;i++){const a=i/20*6.28+t*0.15;R(c,Math.round(CX+Math.cos(a)*(RX+12)),Math.round(CY+Math.sin(a)*(RY+9)),5,1,'#7ab4dc');}
  oval(c,CX,CY,RX-34,RY-26,K);oval(c,CX,CY,RX-35,RY-27,'#79b453');oval(c,CX+4,CY-4,18,12,'#3e6a2e');oval(c,CX+4,CY-6,14,9,'#4f8a3a');R(c,CX+3,CY+6,3,8,'#6a4a2a');
  /* start line */
  const s0=pos(0,0);for(let k=-14;k<=14;k+=4)R(c,Math.round(s0.x)-1,Math.round(s0.y+k*0.9),3,2,(k/4)%2?'#ffffff':K);
  /* boats, back to front */
  this.boats.map((b,i)=>({b,i,p:pos(b.u%1,b.lane)})).sort((a,b)=>a.p.y-b.p.y).forEach(o=>boat(c,o.p.x,o.p.y,o.p.a,BOAT[o.i].c,o.b.wob,o.i===0));
  this.splash.forEach(s=>{const p=pos(this.boats[0].u%1,-1);for(let k=0;k<5;k++)R(c,Math.round(p.x+Math.cos(k)*(4+s.t*20)),Math.round(p.y+Math.sin(k)*(2+s.t*8)),2,2,'#e6f6ff');});
  /* the count-in */
  if(this.go<0){const n=Math.ceil(-this.go/0.8);txt(c,n>0?String(n):'',CX,CY,'#fff',20);}
  /* the paddle buttons */
  if(!this.done)[['left','LEFT',84],['right','RIGHT',166]].forEach(([id,s,x])=>{const on=this.btn&&this.btn.id===id,next=this.last!==id&&this.go>=0;
   frame(c,x,140,70,25,on?'#ffe9a8':next?'#f4ecd8':'#e8e0cc');R(c,x+1,161,68,3,'#d9cdb3');wtxt(c,s,x+35,152,K,10);});
  /* who is where */
  frame(c,254,52,62,38,'#fdf8ec');this.boats.map((b,i)=>({u:b.done?99-this.order.indexOf(i):b.u,i})).sort((a,b)=>b.u-a.u).forEach((o,k)=>{R(c,258,57+k*11,7,7,K);R(c,259,58+k*11,5,5,BOAT[o.i].c);wtxt(c,BOAT[o.i].name,292,61+k*11,K,9);});};
 g.allLines=function(){return [];};
 return g;
});
})();
