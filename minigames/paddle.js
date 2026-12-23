/* EnglishTown fun break: Paddle Boat Race (Green Park, the pond, with Mr Reed; April). plans/04-april/april-plan.md, "Fun breaks".
   Three paddle boats race once round the island: hers, her little brother Lao Wu's and Daniel's. She paddles left, right, left, right:
   each stroke in turn pushes the boat on, a stroke on the same side twice only turns it a little and wobbles, and strokes
   too fast splash and do almost nothing. So the trick is an even rhythm, not mashing. Three courses, one per level:
   one lap, two laps, and two laps with the others faster. First home wins; the score is her time.
   In April (Chang'an, 751) it is the Dragon Boat Race on Qujiang Pool: the maids' red boat against Little Five's green one and
   the soldiers' blue one, with Daniel on the drum. She drums for the maids: left, right, left, right, and the crew paddles to
   her beat. The play is the same; its look (from the side, along the bank with the crowd) is drawPool() below.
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

/* ---------- April: dragon boats on Qujiang Pool ---------- */
const DB={},LEN=1500,LANES=[91,117,144],DRAG=[{c:'#c8322c',l:'#ec5f50',d:'#8a1f22',f:'#f2b632'},{c:'#2f8a5a',l:'#5cbb84',d:'#1c5a3c',f:'#f2d04a'},{c:'#2f5f9a',l:'#5b90cc',d:'#1e3c66',f:'#e8e2cc'}];
const CREW=[['sis1','sis2','sis3','sis4','7'],['jay','4','zhou','6','2'],['soldier','soldier','guo','soldier','soldier']],DRUMMER=['her','five','him'];
function pool(){if(DB.bg)return DB;const T=MiniGames.tang,{mk,outl,blob,roof,front}=T,rd=T.seed(26),I='#2b1c1a';
 DB.sky=mk(640,130,P=>{const a=[132,192,224],b=[244,234,208];for(let y=0;y<130;y++){const q=Math.round(Math.min(1,y/92)*12)/12;P(0,y,640,1,'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*q)).join(',')+')');}[[60,16,60],[330,26,80]].forEach(([x,y,w])=>{P(x,y,w,7,'#fffaf0');P(x+10,y-5,w-30,6,'#fffaf0');P(x-8,y+5,w+20,3,'#f1e6cf');});});
 DB.far=mk(1100,110,P=>{for(let x=0;x<1100;x++){const h=30+Math.sin(x*Math.PI*2/1100*3)*12+Math.sin(x*Math.PI*2/1100*8)*5;P(x,100-h,1,h+10,'#b9c7b4');}
  for(let x=0;x<1100;x++)for(let y=0;y<18;y++)P(x,84+y,1,1,y%7===6?'#c8a678':(x%14<8||y>3)?'#dcbd90':'#c3cdbb');
  for(let k=0;k<7;k++){const w=52-k*5,y=84-k*12;P(300-w/2,y,w,14,'#cda37a');P(300-w/2,y,3,14,'#dfbd95');P(300+w/2-6,y,6,14,'#b98c66');P(300-w/2-4,y-1,w+8,2,'#a47a5a');P(300-w/2-3,y+1,w+6,1,'#8d664c');P(297,y+5,6,8,'#7d5848');}P(290,8,20,6,'#a47a5a');P(297,0,6,8,'#8d664c');});
 DB.bank=mk(1280,120,P=>{for(let y=78;y<120;y++)for(let x=0;x<1280;x+=2){const n=rd();P(x,y,2,1,n<0.08?'#7fa84a':n<0.13?'#b0c96a':y<81?'#86a550':'#98b858');}
  [[60,34],[210,28],[420,36],[700,30],[860,36],[1090,30],[1240,34]].forEach(([x,q])=>{P(x-4,40,8,56,I);P(x-3,40,6,56,'#6b4a30');P(x-3,40,2,56,'#94704a');blob(P,rd,x,32,q,20,['#55702f','#7c9a3e','#a9c25a']);for(let k=0;k<30;k++){const sx=x-q+rd()*q*2,l=20+rd()*34;for(let y=0;y<l;y+=2)P(sx+Math.sin(y*0.1+k)*1.5,34+y,2,2,['#55702f','#6f8d39','#8fae49','#b4cb66'][k%4]);}});
  [[300,44],[960,48]].forEach(([x,w])=>{});front(P,520,52,120,34);roof(P,506,30,148,20);P(520,84,120,5,'#a9a294');P(520,84,120,1,'#d6d0c2');
  [[140,'#e59bb0'],[330,'#e59bb0'],[1000,'#e59bb0'],[780,'#e59bb0']].forEach(([x])=>{P(x-3,54,6,38,I);P(x-2,54,4,38,'#5a3a2c');blob(P,rd,x,44,26,18,['#c06a86','#ea9db4','#fbd3dc']);});
  for(let i=0;i<9;i++){const x=20+i*146;P(x-1,46,4,48,I);P(x,46,2,48,'#c99556');for(let y=0;y<26;y++){const w=14-Math.floor(y/26*4);P(x+3,48+y,w,1,i%2?'#c8322c':'#2f7f7a');P(x+3+w,48+y,1,1,I);P(x+6,48+y,2,1,'#f2b632');}P(x+2,47,16,1,I);P(x+3,74,10,1,I);}
  for(let x=0;x<1280;x+=26){P(x,106,25,12,'#a9a294');P(x,106,25,2,'#d6d0c2');P(x+25,106,1,12,'#6e6658');P(x,112,25,1,'#8f887a');}P(0,118,1280,2,'#4e5a50');});
 DB.water=mk(960,240,P=>{for(let y=0;y<240;y++){const f=y/240;P(0,y,960,1,f<0.03?'#4f8a90':f<0.3?'#6fb0b4':f<0.65?'#5fa2aa':'#4f929e');}for(let i=0;i<420;i++){const y=6+rd()*230,w=(6+rd()*22)*(0.5+y/240);P(rd()*940,y,w,1,rd()<0.6?'#9fd2d0':'#478794');if(rd()<0.2)P(rd()*940,y,w*0.5,1,'#d9f0ea');}});
 DB.lotus=mk(60,26,P=>{[[14,16,13,5],[40,19,16,6],[30,10,10,4]].forEach(([x,y,a,b])=>{blob(P,rd,x,y,a+1,b+1,[I,I,I],1);blob(P,rd,x,y,a,b,['#3f7a46','#5c9a4e','#86bd62'],1);P(x-1,y,a,1,'#3f7a46');});outl(P,[[27,4,8,5,'#ea9db4']]);P(29,2,4,3,'#fbd3dc');P(27,5,2,3,'#fbd3dc');});
 DB.drum=mk(24,28,P=>{outl(P,[[3,4,18,18,'#b3302a']]);P(3,4,18,4,'#f3e2b4');P(4,5,16,2,'#fff6dc');P(3,9,3,12,'#d2564a');P(17,9,4,13,'#7e1f1e');for(let i=0;i<5;i++)P(4+i*4,9,2,2,'#e9b949');P(5,22,3,6,I);P(16,22,3,6,I);});
 DB.boat=DRAG.map(q=>mk(304,88,(P)=>{const parts=[];
  for(let i=0;i<34;i++){const f=i/33;parts.push([238+f*20+Math.sin(f*3)*5,62-f*36,17-f*4,6,i%6<2?q.l:q.c]);}                 /* the neck */
  for(let i=0;i<34;i++){const f=i/33;parts.push([40-f*30+Math.sin(f*2.6)*-4,58-f*42,Math.max(3,14-f*11),6,i%6<2?q.l:q.c]);}  /* the tail */
  parts.push([256,14,24,16,q.c],[276,18,20,8,q.c],[278,28,14,5,q.l],[252,8,10,10,q.c]);outl(P,parts);
  P(276,26,16,2,'#7a1420');for(let i=0;i<4;i++)P(279+i*4,25,2,3,'#fff');P(292,17,3,3,q.l);P(294,19,1,1,I);P(258,14,20,3,q.l);P(268,17,7,6,'#fff');P(271,18,3,4,I);P(267,15,9,2,q.d);
  outl(P,[[256,2,3,8,'#f3e2b4'],[251,0,3,9,'#f3e2b4'],[246,-1,6,3,'#f3e2b4']]);for(let i=0;i<7;i++)P(247-i*1.2,14+i*5,7,4,i%2?q.f:'#fff6dc');for(let i=0;i<8;i++)P(296+i*0.6,24+i,2,1,q.f);outl(P,[[280,33,8,5,q.f]]);
  [[4,12],[10,8],[0,20]].forEach(([x,y])=>{outl(P,[[x,y,6,8,q.f]]);});
  for(let y=0;y<26;y++){const x0=26+Math.round(Math.pow(y/26,2)*18),x1=262-Math.round(Math.pow(y/26,2)*22);P(x0-1,56+y,x1-x0+2,1,I);if(y<25)for(let x=x0;x<x1;x++){const m=(x+((Math.floor(y/5)%2)*5))%10,yy=y%5;P(x,56+y,1,1,y<2?'#ffe08a':y<4?q.f:y===4?q.d:(yy===4&&m>2&&m<8)||(yy===3&&(m===2||m===8))||(yy<3&&(m===1||m===9)&&yy>0)?q.d:y<11?q.l:y>19?q.d:q.c);}}}));
 return DB;}
function ln(c,x0,y0,x1,y1,col,w){const n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))*2));for(let i=0;i<=n;i++)R2(c,x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,w||1,w||1,col);}
function R2(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x*2)/2,Math.round(y*2)/2,w,h);}
const PX0=112,LVA=[null,{laps:2,rivals:[0.086,0.079]},{laps:3,rivals:[0.094,0.088]},{laps:4,rivals:[0.104,0.099]}];   /* April's three courses, longer than a lap */
const april=()=>!!(MiniGames.tang&&MiniGames.tang.on());

MiniGames.titles.paddle='Paddle Boat Race';
MiniGames.register('paddle',function(){const APR=april(),BY=APR?152:140;
 const g={voice:'nar',controls:'four',cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:APR?'DRAGON BOAT RACE':'PADDLE BOAT RACE',hearHint:false,hintKey:false,
  card:APR?{host:'Jay',who:MiniGames.tang.face('jay'),goal:'Beat the drum left, right, left, right. Come home first!'}:{host:'Mr Reed',goal:'Paddle left, right, left, right. Be first round the island!'}};
 g.makeWords=function(list,ctx,opts){this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));return [];};
 g.init=function(rt){this.rt=rt;this.L=(APR?LVA:LV)[this.level];MiniGames.fun(rt,this,{better:'less',unit:s=>s.toFixed(1)+' s',hud:c=>this.hud(c)});
  const nm=(window.CONFIG&&CONFIG.boyfriendName)||'Daniel';BOAT[2].name=nm.charAt(0).toUpperCase()+nm.slice(1).toLowerCase();
  this.boats=[0,1,2].map(i=>({u:0,v:0,lane:i-1,done:0,wob:0}));this.go=-2.4;this.time=0;this.last=null;this.lastT=-9;this.splash=[];this.btn=null;this.order=[];this.done=false;this.over=0;this.autoT=0;this.rv=this.L.rivals.map(v=>v*(0.95+Math.random()*0.1));};
 g.begin=function(){};
 g.drawHelp=function(){};
 g.stroke=function(side){const rt=this.rt;if(this.done||rt.state!=='play')return;this.btn={id:side,t:0.12};const b=this.boats[0];if(this.go<0||b.done)return;
  const gap=this.time-this.lastT;let push;
  if(side===this.last){push=0.003;b.wob=0.4;}            /* the same side twice: it only turns */
  else if(gap<0.16){push=0.004;this.splash.push({t:0});}  /* too fast: splash */
  else push=0.02*Math.min(1,0.55+gap);                  /* an even rhythm: a good push */
  b.v+=push;this.last=side;this.lastT=this.time;if(APR){Sound.tone(side==='left'?120:146,0.2,'sine',0.16,58);b.sync=side!==(b.was||'')&&gap>=0.16;b.was=side;}else Sound.tone(side==='left'?330:392,0.06,'triangle',0.05);};
 g.onDir=function(a){if(a==='left'||a==='right')this.stroke(a);};
 g.targets=function(){return this.done?[]:[{id:'left',x:84,y:BY,w:70,h:25},{id:'right',x:166,y:BY,w:70,h:25}];};
 g.pick=function(id){this.stroke(id);};
 g.update=function(dt){const rt=this.rt;if(this.btn&&(this.btn.t-=dt)<=0)this.btn=null;this.splash.forEach(s=>s.t+=dt);this.splash=this.splash.filter(s=>s.t<0.4);
  if(this.over>0){this.over-=dt;if(this.over<=0){const p=this.order.indexOf(0)+1;
   rt.funEnd({won:p===1,score:p===1?Math.round(this.mine*10)/10:null,text:p===1?'First home! You win!':p===2?'Second! So close.':'Third this time. Again?'});}return;}
  if(this.done)return;
  if(this.go<0){const n=Math.ceil(-this.go/0.8);this.go+=dt;if(APR&&Math.ceil(-this.go/0.8)!==n)Sound.tone(this.go>=0?196:98,0.3,'sine',0.16,50);return;}
  this.time+=dt;const laps=this.L.laps;
  this.boats.forEach((b,i)=>{if(b.wob>0)b.wob-=dt;
   if(i>0&&!b.done){/* the others paddle steadily, a little faster in the second half */b.v=this.rv[i-1]*(1+0.06*Math.sin(this.time*0.7+i));if(APR)b.v*=1+Math.max(-0.07,Math.min(0.09,(this.boats[0].u-b.u)*0.6));/* never far away */}
   if(!b.done){b.u+=b.v*dt;if(i===0)b.v*=Math.pow(0.55,dt);}
   if(!b.done&&b.u>=laps){b.done=1;this.order.push(i);if(i===0)this.mine=this.time;}});
  if(this.boats[0].done||this.order.length>=2){if(!this.boats[0].done){/* she is last: the race is over */this.order.push(0);}this.done=true;this.over=1.6;
   if(this.order[0]===0)rt.fxRight(pos(this.boats[0].u%1,-1).x,pos(this.boats[0].u%1,-1).y);else Sound.wrong();}
  /* self-play: an even rhythm (in a sloppy run, the same side again and again) */
  if(rt.isAuto()){this.autoT-=dt;if(this.autoT<=0){this.autoT=0.22;this.stroke(rt.err&&Math.random()<rt.err?'left':(this.last==='left'?'right':'left'));}}};
 g.hud=function(c){const b=this.boats[0],lap=Math.min(this.L.laps,Math.floor(b.u)+1);frame(c,4,4,70,16,'#fdf8ec');const pl=this.boats.filter((o,i)=>i&&(o.done?!b.done||this.order.indexOf(i)<this.order.indexOf(0):o.u>b.u)).length;wtxt(c,APR?['1st place','2nd place','3rd place'][pl]:'Lap '+lap+' of '+this.L.laps,39,12,K,9);
  frame(c,110,4,60,16,'#fdf8ec');wtxt(c,this.time.toFixed(1)+' s',140,12,K,9);
  if(APR){/* the three boats on their way to the finish */const x0=88,w=150;R(c,x0-4,24,w+14,10,K);R(c,x0-3,25,w+12,8,'#fdf8ec');R(c,x0,29,w,1,'#6fb0b4');for(let i=0;i<4;i++)R(c,x0+w+2+(i%2)*2,25+i*2,2,2,K);
   [2,1,0].forEach(i=>{const x=x0+Math.round(Math.min(1,this.boats[i].u/this.L.laps)*w);R(c,x-3,25+(i?1:0),7,i?6:8,K);R(c,x-2,26+(i?1:0),5,i?4:6,DRAG[i].c);R(c,x+1,26+(i?1:0),2,2,DRAG[i].f);});}};
 function boat(c,x,y,a,col,wob,me){const dx=Math.cos(a+Math.PI/2),dy=Math.sin(a+Math.PI/2)*0.5,X=Math.round(x),Y=Math.round(y)+(wob>0?Math.round(Math.sin(wob*40)):0);
  R(c,X-8,Y-4,17,9,K);R(c,X-7,Y-3,15,7,col);R(c,X-4,Y-6,9,4,K);R(c,X-3,Y-5,7,3,'#f3f5f6');R(c,X-2,Y-1,5,2,'#ffffff');
  R(c,Math.round(X-dx*11),Math.round(Y-dy*11),2,2,'#e6f6ff');if(me){R(c,X-1,Y-12,3,3,K);R(c,X,Y-11,1,1,'#ffd43b');}}
 g.draw=function(c,t){if(APR){this.drawPool(c,t);return;}/* the pond, its grassy bank, the island with a willow, Mr Reed on the jetty */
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
 /* April: the race from the side */
 g.drawPool=function(c,t){const T=MiniGames.tang,A=pool(),me=this.boats[0],cam=me.u*LEN,end=this.L.laps*LEN,loop=(im,off,y)=>{const w=im.width/2,o=((off%w)+w)%w;for(let x=-o;x<W;x+=w)T.blit(c,im,x,y);};
  T.blit(c,A.sky,0,0);loop(A.far,cam*0.04,0);loop(A.bank,cam*0.5,8);
  /* the crowd on the bank, jumping when the boats come by */
  {const o=cam*0.5,N=16,step=40;for(let i=Math.floor((o-30)/step);i*step<o+W+30;i++){const k=((i%N)+N)%N,x=i*step-o+(k*13)%22,ids=['1','5','7','10','3','liu','6','2','9','4','8','motherluo','1','kiteyu','5','6'];T.person(c,x,58+(k%3),ids[k],'down',0,true);if(k%3===0){const up=Math.floor(t*6+k)&1;R(c,x+6,30-up*2,4,9,K);R(c,x+6.5,30.5-up*2,3,8,k%2?'#c8322c':'#f2b632');}}}
  loop(A.water,cam,68);for(let i=0;i<14;i++){const y=72+(i*37)%100,x=W-((i*97+cam*(0.9+y/400)+t*4)%(W+40));R(c,x,y,8+y/12,0.5,'#d9f0ea');}
  const X=u=>PX0+(u-me.u)*LEN;
  /* the start and the finish: two red posts and a rope of little flags over the water */
  [[0,'#2f7f7a'],[this.L.laps,'#c8322c']].forEach(([u,col])=>{const x=X(u)+(u?92:92);if(x<-60||x>W+60)return;R(c,x+14,40,4,40,K);R(c,x+14.5,40.5,3,39,'#b3302a');for(let i=0;i<=20;i++){const f=i/20,a=x+15-f*34,b=44+f*52+Math.sin(f*3.14)*7;R2(c,a,b,2,1,K);if(i%2){R2(c,a-1.5,b+1,4,5,K);R2(c,a-1,b+1,3,4,i%4===1?col:'#f2b632');}}});
  [2,1,0].forEach(i=>{const b=this.boats[i],lane=LANES[2-i],bob=Math.round(Math.sin(t*2.6+i*2)*1.2)*0.5+(b.wob>0?Math.round(Math.sin(b.wob*40)):0),x=X(b.u)-60,y=lane+bob;if(x<-160||x>W+20)return;
   const q=this.go<0?0.9:i===0?Math.min(1,(this.time-this.lastT)/0.42):(this.time*(1.7+b.v*4)+i*0.4)%1,pull=q<0.5,dx=pull?6-12*q*2:-6+12*(q-0.5)*2,lift=pull?0:3+Math.sin((q-0.5)*6.28)*2,lean=pull?Math.round(q*4)*0.5:Math.round((1-q)*4)*0.5;
   /* the shadow on the water, then the crew behind the hull */
   c.globalAlpha=0.25;R(c,x+16,lane+1,118,4,'#12323a');c.globalAlpha=1;
   CREW[i].forEach((id,k)=>{const im=T.sheet(id),px=x+29+k*13.5,hop=this.done&&this.order[0]===i?Math.abs(Math.sin(t*9+k))*4:0;if(im){c.imageSmoothingEnabled=false;c.drawImage(im,0,128,48,42,Math.round((px-12-lean)*2)/2,Math.round((y-32-hop)*2)/2,24,21);}});
   T.blit(c,A.drum,x+89,y-27);const di=T.sheet(DRUMMER[i]);if(di)c.drawImage(di,0,64,48,42,Math.round((x+94)*2)/2,y-36,24,21);
   /* the drummer's two sticks */
   {const hx=x+102,hy=y-20,hitL=i===0?(this.btn&&this.btn.id==='left'):q<0.25,hitR=i===0?(this.btn&&this.btn.id==='right'):q>0.5&&q<0.75;[[0,hitL],[3,hitR]].forEach(([d,h])=>{ln(c,hx+d,hy,hx+d-6,h?hy-4:hy-13,K,2);ln(c,hx+d,hy,hx+d-6,h?hy-4:hy-13,'#e6c98a',1);R2(c,hx+d-7.5,h?hy-5.5:hy-15,3,3,'#c8322c');});}
   T.blit(c,A.boat[i],x-4,y-35);
   /* the paddles on this side */
   CREW[i].forEach((id,k)=>{const px=x+33+k*13.5-lean,hy=y-14-lift*0.5,wx=px+dx,wy=y+5-lift;ln(c,px,hy,wx,wy,K,2);ln(c,px+0.5,hy,wx+0.5,wy,'#c99556',1);R2(c,wx-1,wy-1,4,6,K);R2(c,wx-0.5,wy-0.5,3,5,'#e6c98a');if(pull&&this.go>=0&&wy>=y+4)R2(c,wx-3,y+7,5,1,'#e4f6f2');});
   /* foam at the bow and along the hull */
   const sp=Math.min(1,b.v*9);for(let k=0;k<10;k++){const fx=x+126-((k*13+t*60*sp*2)%118);R2(c,fx,y+5.5+(k%2),6,1,k%3?'#bfe6e2':'#f4fffb');}for(let k=0;k<4;k++)R2(c,x+124+k*2,y+5-((k+Math.floor(t*10))%3)*sp*2,2,1.5,'#f4fffb');
   if(i===0){const ay=y-46-(Math.floor(t*4)&1);for(let k=0;k<5;k++)R(c,x+102+k,ay+k,9-k*2,1,K);for(let k=0;k<4;k++)R(c,x+103+k,ay+k,7-k*2,1,'#ffd43b');}});
  [0,this.L.laps].forEach(u=>{const x=X(u)+92;if(x<-60||x>W+60)return;R(c,x-22,92,5,62,K);R(c,x-21,93,3,60,'#b3302a');R(c,x-21,93,1,60,'#e8584a');R(c,x-23,90,7,4,K);R(c,x-22,91,5,2,'#e9b949');R(c,x-26,153,13,1,'#d9f0ea');});
  this.splash.forEach(s=>{for(let k=0;k<9;k++)R2(c,PX0-30+k*9+Math.cos(k*2)*s.t*20,LANES[2]+2-Math.sin(s.t/0.4*3.14)*(8+k%3*4),2,2,'#f4fffb');});
  for(let i=0;i<4;i++){const x=W+30-((i*131+cam*1.12)%(W+110));T.blit(c,A.lotus,x,160+(i%2)*6);}
  if(this.done&&this.order[0]===0)for(let k=0;k<26;k++){const f=(this.over*0.6+k*0.13)%1;R2(c,(k*47+t*20)%W,20+(1-f)*130,2.5,1.5,['#fbd3dc','#f2b632','#ec5f50'][k%3]);}
  if(this.go<0){const n=Math.ceil(-this.go/0.8);frame(c,CX-16,52,32,30,'#fdf8ec');txt(c,n>0?String(n):'',CX,67,'#b3302a',20);}
  if(!this.done)[['left','LEFT',84],['right','RIGHT',166]].forEach(([id,s,x])=>{const on=this.btn&&this.btn.id===id,next=this.last!==id&&this.go>=0;
   frame(c,x,BY,70,25,on?'#ffe9a8':next?'#fdf8ec':'#d9cdb3',next?'#b3302a':K);R(c,x+1,BY+21,68,3,'#d9cdb3');wtxt(c,s,x+41,BY+12,K,10);T.blit(c,A.drum,x+6,BY+5+(on?1:0));});};
 g.allLines=function(){return [];};
 return g;
});
})();
