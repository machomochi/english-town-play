/* EnglishTown mini-game: Cat Alley (the maze of back lanes behind Home Lane, for Auntie Fong).
   Auntie Fong's cats have wandered into Cat Alley. She asks for one by colour, later by size too:
   "Can you find my small grey cat?" She walks the lanes and picks the right cat up with E: that answers it,
   and the cat trots home to Auntie Fong at the gate by itself while the next call comes (no walking back: more
   English a minute). Picking up the wrong cat (wrong colour or wrong size) costs a heart, once per cat:
   it hisses and runs off. On the rulebook (plans/mini-games/minigame-rulebook.md): controls 'walk', the runner's clock,
   hearts, speed, levels and coins. What speeds up: the cats don't sit still; they pad to the next lane, and
   more often as the round speeds up (never the one right beside her). H is the usual hint: it costs the coin,
   Auntie Fong says the cat again, the cat glows and she points the way ("She went up!").
   Words: the colours from the curriculum (takes: colour) that cats can be: black, white, brown, grey.
   Levels (opts.level): 1 the call is written, three cats of three colours; 2 big and small too, written in
   the first half of the round; 3 voice only, big and small, more cats. Always daylight: the colour is the lesson.
   Needs minigames.js loaded first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register)return;
const {W,H,K,R,txt,wtxt,txtW,frame,glow,rnd,pick,shuffle,drawIcon,person,hopY,heart,keycap,Sound,PAL,listenIcon,Px,walkOf}=MiniGames.lib;
const COLS={black:'#2b2b2b',white:'#f3f5f6',brown:'#9a6234',grey:'#9aa3ad'};
const CS=16,GW=17,GH=9,OX=40,OY=18; /* 17 by 9 cells of 16 px, from x 40, y 18 */
const FONG={k:K,h:'#555',s:'#f0c9a0',p:'#b0527a',b:'#3d3d3d',sheet:'grandma'};
const DIRW={up:'up',down:'down',left:'left',right:'right'};

MiniGames.titles.cats='Cat Alley';
MiniGames.register('cats',function(){
 const g={rulebook:true,controls:'walk',voice:'fong',clock:[0,24,24,24],cfg:{warm:2,rush:4},minWords:3,maxWords:4,title:'CAT ALLEY',card:{host:'Auntie Fong',goal:'Find the cat. Bring it back.'}};
 g.makeWords=function(list,ctx,opts){
  const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.cfg={warm:2,rush:[0,11,11,11][lv]};
  const ws=MiniGames.lib.takeWords(list,ctx,{takes:['colour'],n:lv===1?3:4,only:w=>!!COLS[w.id]});
  ws.forEach(w=>{const col=COLS[w.id];w.col=col;w.draw=(c,x,y,s)=>{c.save();c.translate(x,y);c.scale(s,s);catPx(c,6,11,col,true,1,false);c.restore();};});return ws;};
 /* a maze with a few loops, so there is more than one way round */
 function maze(){const m=[];for(let y=0;y<GH;y++){m.push([]);for(let x=0;x<GW;x++)m[y].push(1);}
  const st=[[1,1]];m[1][1]=0;
  while(st.length){const [x,y]=st[st.length-1];const n=shuffle([[2,0],[-2,0],[0,2],[0,-2]]).filter(([dx,dy])=>x+dx>0&&x+dx<GW-1&&y+dy>0&&y+dy<GH-1&&m[y+dy][x+dx]);
   if(!n.length){st.pop();continue;}const [dx,dy]=n[0];m[y+dy/2][x+dx/2]=0;m[y+dy][x+dx]=0;st.push([x+dx,y+dy]);}
  for(let k=0;k<7;k++){const x=1+Math.floor(Math.random()*(GW-2)),y=1+Math.floor(Math.random()*(GH-2));if(m[y][x]&&((m[y][x-1]===0&&m[y][x+1]===0)||(m[y-1][x]===0&&m[y+1][x]===0)))m[y][x]=0;}
  m[4][0]=0;m[4][1]=0; /* the gate, on the left */
  return m;}
 g.init=function(rt){this.rt=rt;this.m=maze();this.p={x:20,y:OY+4*CS+12,hop:0,step:0,face:1};this.cats=[];this.order=null;this.wait=0.5;this.say='';this.sayT=0;this.fongHop=0;this.carry=null;this.auto={};this.home=[];
  const lv=this.level,free=this.freeCells();
  for(const w of rt.words){const sizes=lv===1?[pick([true,false])]:lv===3||Math.random()<0.5?[true,false]:[pick([true,false])];for(const big of sizes){const c=free.splice(Math.floor(Math.random()*free.length),1)[0];if(c)this.cats.push({w,big,cx:c[0],cy:c[1],state:'sit',flee:0,blink:rnd(0,3)});}}};
 g.freeCells=function(){const out=[];for(let y=1;y<GH-1;y++)for(let x=4;x<GW-1;x++)if(!this.m[y][x]&&!(y===1&&x>=13)&&!this.cats.some(c=>c.cx===x&&c.cy===y))out.push([x,y]);return out;}; /* not under the jar's counter (top right) */
 g.wall=function(px,py){if(px<OX)return py<OY+4*CS||py>=OY+5*CS?(px>=OX-1):false;const cx=Math.floor((px-OX)/CS),cy=Math.floor((py-OY)/CS);if(cx<0||cy<0||cx>=GW||cy>=GH)return true;return !!this.m[cy][cx];};
 g.cellOf=function(x,y){return [Math.max(0,Math.floor((x-OX)/CS)),Math.floor((y-OY)/CS)];};
 g.drawHelp=function(c,t){const w=this.rt.words[0];catPx(c,112,72,w.col,true,1,false);txt(c,'→',140,74,K,11);person(c,166,84,PAL.me,0,false,false);keycap(c,176,70,'E',false,false,t);txt(c,'→',198,74,K,11);person(c,218,84,FONG,0,true,false);};
 g.begin=function(){this.wait=0.3;};
 g.line=function(o){const n=(o.size?o.size+' ':'')+o.word.t+' cat';return pick(['Can you find my '+n+'?','Where is my '+n+'?','Please bring back my '+n+'.']);};
 g.onHear=function(){if(this.order)this.rt.say(this.order.said,this.rt.dir.slow);};
 g.talk=function(s,t){this.say=s;this.sayT=t||1.6;};
 g.newOrder=function(t){const lv=this.level,cands=this.cats.filter(c=>c.state==='sit'&&c.w.id===t.word.id);
  /* the asked-for cat is one she can reach in time: the nearest of that colour, or any within 18 steps */
  const me=this.cellOf(this.p.x,this.p.y),steps=k=>{const P=this.path(me[0]<0||this.p.x<OX?[0,4]:me,[k.cx,k.cy]);return P?P.length:99;};
  let cat=pick(cands.filter(k=>steps(k)<=18))||cands.slice().sort((a,b)=>steps(a)-steps(b))[0];if(!cat){const f=pick(this.freeCells());cat={w:t.word,big:Math.random()<0.5,cx:f[0],cy:f[1],state:'sit',flee:0,blink:0};this.cats.push(cat);}
  const two=this.cats.filter(c=>c.w.id===t.word.id&&c.state==='sit').length>1,size=lv>=2&&!t.demo||two?(cat.big?'big':'small'):'';
  this.order={word:t.word,cat,size,show:0};this.order.said=this.line(this.order);this.fongHop=0.3;this.rt.say(this.order.said,t.slow||this.rt.dir.slow);};
 g.matches=function(c){const o=this.order;return !!o&&c.w.id===o.word.id&&(!o.size||(o.size==='big')===c.big);};
 g.near=function(){const p=this.p;let best=null,bd=20;for(const c of this.cats){if(c.state!=='sit')continue;const x=OX+c.cx*CS+8,y=OY+c.cy*CS+12,d=Math.hypot(x-p.x,y-p.y);if(d<bd){bd=d;best=c;}}return best;};
 g.onAct=function(){const rt=this.rt,o=this.order;if(!o||this.carry)return;const c=this.near();if(!c)return;
  if(o.size)rt.test(o.size,(o.size==='big')===c.big||c.w.id!==o.word.id);
  if(this.matches(c)){const x=OX+c.cx*CS+8,y=OY+c.cy*CS+12;c.state='run';c.run={pts:(this.path([c.cx,c.cy],[0,4])||[[0,4]]).map(([a,b])=>({x:OX+a*CS+8,y:OY+b*CS+14})).concat([{x:26,y:OY+5*CS+12}]),k:0};
   this.p.hop=0.3;Sound.pick();rt.fxRight(x,y-4);this.talk(pick(['Got you! Go home, kitty!','There you are! Off you go!','Good kitty! Go to Auntie Fong!']),1.4);rt.endTurn();this.order=null;this.wait=0.7;}
  else{rt.markMiss();rt.fxWrong(OX+c.cx*CS+8,OY+c.cy*CS);Sound.wrong();o.show=2.5;const s="Hiss! That's not her.";this.talk(o.size&&c.w.id===o.word.id?'That one is too '+(c.big?'big':'small')+'!':s,1.8);
   const f=pick(this.freeCells().filter(([x,y])=>Math.abs(x-c.cx)+Math.abs(y-c.cy)>3));if(f){c.cx=f[0];c.cy=f[1];}c.flee=0.4;}};
 /* H: the usual hint (it costs the coin): she says the cat again, the cat glows and she points the way */
 g.onHint=function(){const o=this.order,r=this.rt;if(!o)return;r.hint();if(!this.carry)o.show=3;
  const tgt=[o.cat.cx,o.cat.cy],path=this.path(this.cellOf(this.p.x,this.p.y),tgt);
  if(!path||path.length<2)return;const [a,b]=[path[0],path[1]],d=b[0]>a[0]?'right':b[0]<a[0]?'left':b[1]>a[1]?'down':'up';
  this.talk('She went '+DIRW[d]+'!',2);};
 /* time up (the runner's clock): the cat she wanted glows, and she will come home for dinner anyway */
 g.onTimeUp=function(turn){const o=this.order;if(o&&o.cat.state==='sit')o.show=1.5;this.talk("Never mind, she'll come home for dinner.",2);if(this.carry){this.carry.state='sit';this.carry=null;}this.rt.endTurn(turn);this.order=null;this.wait=0.9;};
 /* the cats pad to the next lane now and then, more often as the round speeds up (never the one beside her, never in Watch) */
 g.wander=function(dt){const rt=this.rt,p=this.p;if(rt.turn&&rt.turn.demo)return;
  this.wt=(this.wt==null?3:this.wt)-dt*rt.speed();if(this.wt>0)return;this.wt=[0,7,6,5][this.level]*(0.7+Math.random()*0.6);
  const sit=this.cats.filter(c=>c.state==='sit'&&Math.hypot(OX+c.cx*CS+8-p.x,OY+c.cy*CS+12-p.y)>40);if(!sit.length)return;
  const c=pick(sit),n=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>[c.cx+dx,c.cy+dy]).filter(([x,y])=>x>=4&&x<GW-1&&y>0&&y<GH-1&&!(y===1&&x>=13)&&!this.m[y][x]&&!this.cats.some(k=>k!==c&&k.state==='sit'&&k.cx===x&&k.cy===y));
  if(n.length){const [x,y]=pick(n);c.mx=(x-c.cx)*CS;c.my=(y-c.cy)*CS;c.cx=x;c.cy=y;}};
 g.path=function(from,to){const key=(x,y)=>x+','+y,prev={},q=[from];prev[key(from[0],from[1])]=null;
  while(q.length){const [x,y]=q.shift();if(x===to[0]&&y===to[1]){const out=[];let k=key(x,y),cur=[x,y];while(cur){out.unshift(cur);cur=prev[key(cur[0],cur[1])];}return out;}
   for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=GW||ny>=GH||this.m[ny][nx]||key(nx,ny) in prev)continue;prev[key(nx,ny)]=[x,y];q.push([nx,ny]);}}return null;};
 g.update=function(dt){
  const rt=this.rt,p=this.p,o=this.order;
  if(p.hop>0)p.hop-=dt;if(this.sayT>0)this.sayT-=dt;if(this.fongHop>0)this.fongHop-=dt;
  for(const c of this.cats){c.blink-=dt;if(c.blink<0)c.blink=rnd(2,4);if(c.flee>0)c.flee-=dt;const k=Math.min(1,dt*10);if(c.mx){c.mx-=c.mx*k;if(Math.abs(c.mx)<0.5)c.mx=0;}if(c.my){c.my-=c.my*k;if(Math.abs(c.my)<0.5)c.my=0;}}
  if(!o){this.wait-=dt;if(this.wait<=0){const t=rt.nextTurn();if(t)this.newOrder(t);}}
  else{if(o.show>0)o.show-=dt;this.wander(dt);}
  /* moving, with a nudge round corners */
  let dx=0,dy=0;if(rt.isAuto())[dx,dy]=this.autopilot();else{dx=(rt.held('right')?1:0)-(rt.held('left')?1:0);dy=(rt.held('down')?1:0)-(rt.held('up')?1:0);}
  const v=(rt.turn&&rt.turn.demo?62:78)*Math.min(1.6,Math.pow(Math.max(1,rt.speed()),0.7))*dt,hb=4; /* she walks a little quicker as the round speeds up */
  const free=(x,y)=>!this.wall(x-hb,y-hb-2)&&!this.wall(x+hb,y-hb-2)&&!this.wall(x-hb,y+1)&&!this.wall(x+hb,y+1);
  if(dx){const nx=p.x+dx*v;if(free(nx,p.y))p.x=nx;else if(!dy){const cy=OY+Math.floor((p.y-OY)/CS)*CS+12;if(Math.abs(cy-p.y)>0.5&&free(p.x+dx*2*hb,cy))p.y+=Math.sign(cy-p.y)*Math.min(v,Math.abs(cy-p.y));}}
  if(dy){const ny=p.y+dy*v;if(free(p.x,ny))p.y=ny;else if(!dx){const cx=OX+Math.floor((p.x-OX)/CS)*CS+8;if(p.x>=OX&&Math.abs(cx-p.x)>0.5&&free(cx,p.y+dy*2*hb))p.x+=Math.sign(cx-p.x)*Math.min(v,Math.abs(cx-p.x));}}
  p.x=Math.max(8,Math.min(W-8,p.x));if(dx)p.face=dx<0?-1:1;if(dx||dy)p.step+=dt*8;
  /* a found cat trots home along the lanes to Auntie Fong */
  for(const c of this.cats){if(c.state!=='run')continue;const R2=c.run,q=R2.pts[R2.k];if(!R2.x){R2.x=R2.pts[0].x;R2.y=R2.pts[0].y;}
   const dx=q.x-R2.x,dy=q.y-R2.y,d=Math.hypot(dx,dy),st=110*dt;if(d<=st){R2.x=q.x;R2.y=q.y;R2.k++;if(R2.k>=R2.pts.length){c.state='home';c.run=null;this.home.push({c,t:1.4});this.fongHop=0.3;}}
   else{R2.x+=dx/d*st;R2.y+=dy/d*st;R2.face=dx<-0.5?-1:dx>0.5?1:R2.face||-1;}}
  /* a cat brought home wanders back into the lanes after a moment */
  this.home=this.home.filter(h=>{h.t-=dt;if(h.t<=0){const f=pick(this.freeCells().filter(([x])=>x>6));if(f){h.c.cx=f[0];h.c.cy=f[1];}h.c.state='sit';return false;}return true;});
 };
 g.autopilot=function(){const rt=this.rt,p=this.p,o=this.order,A=this.auto;if(!o)return this.p.x<OX+8?[0,0]:this.follow([0,4],true);
  if(rt.talkT>0)return[0,0];
  if(A.o!==o){A.o=o;A.wrong=rt.auto&&rt.err&&!rt.turn.demo&&Math.random()<rt.err;A.cat=A.wrong?pick(this.cats.filter(c=>c.state==='sit'&&!this.matches(c)))||o.cat:o.cat;}
  const c=A.cat;if(c.state!=='sit'){A.o=null;return[0,0];}
  const tx=OX+c.cx*CS+8,ty=OY+c.cy*CS+12;if(Math.hypot(tx-p.x,ty-p.y)<10){if(!(A.lock>0)){A.lock=1;this.onAct();setTimeout(()=>{A.lock=0;},200/rt.timeScale);A.o=null;}return[0,0];}
  return this.follow([c.cx,c.cy]);};
 g.follow=function(to,home){const p=this.p;const from=this.cellOf(p.x,p.y);if(p.x<OX){const gx=OX+8,gy=OY+4*CS+12;if(home)return[-1,0];return[Math.sign(gx-p.x)||1,Math.abs(gy-p.y)>1?Math.sign(gy-p.y):0];}
  const path=this.path(from,to);if(!path)return[0,0];const nxt=path.length>1?path[1]:path[0];
  if(home&&path.length<=1)return[-1,0];
  const tx=OX+nxt[0]*CS+8,ty=OY+nxt[1]*CS+12;let dx=tx-p.x,dy=ty-p.y;
  /* the autopilot snaps the last few pixels onto the lane's middle, so a big step (a slow phone, a fast round) can't rock to and fro */
  if(Math.abs(dy)<=4){p.y=ty;dy=0;}if(Math.abs(dx)<=4&&p.x>=OX){p.x=tx;dx=0;}
  if(Math.abs(dy)>1.5&&Math.abs(dx)<=1.5)return[0,Math.sign(dy)];if(Math.abs(dx)>1.5&&Math.abs(dy)<=1.5)return[Math.sign(dx),0];
  if(Math.abs(dx)>1.5&&Math.abs(dy)>1.5){const cx=OX+from[0]*CS+8,cy=OY+from[1]*CS+12;if(Math.abs(cy-p.y)<=4)p.y=cy;if(Math.abs(cx-p.x)<=4)p.x=cx;return nxt[0]!==from[0]?[0,Math.abs(cy-p.y)>1?Math.sign(cy-p.y):0]:[Math.abs(cx-p.x)>1?Math.sign(cx-p.x):0,0];}
  return[0,0];};
 function catPx(c,x,y,col,big,dir,dark){const m=["k...k.......","kck.kck.....","kcccck.....k","kwkckwk...kc","kcccck....kc",".kcccckkkkck",".kcccccccck.",".kcccccccck.",".kck.kck.kck","..k...k...k."];
  const s=big?1:1,fl=dir<0,ox=Math.round(x)-6,oy=Math.round(y)-(big?10:8),ink=col===COLS.black?'#5a606c':K;
  for(let j=0;j<m.length;j++)for(let i=0;i<m[j].length;i++){const ch=m[j][fl?m[j].length-1-i:i];if(ch==='.')continue;
   if(!big&&(j===6||j===7)&&i>3)continue;
   c.fillStyle=ch==='k'?ink:ch==='w'?'#f2d23a':col;if(dark&&ch!=='w')continue;c.fillRect(ox+i,oy+j+(!big&&j>7?-2:0),1,1);}}
 g.draw=function(c,t){
  const rt=this.rt,p=this.p,o=this.order,lv=this.level,turn=rt.turn;
  /* the lane outside the gate, and Auntie Fong */
  /* Francis-style painting (the lane, the gate, the walls and roofs around the yard) with his wall and path tiles for the maze; the code scene is the fallback */
  const L=MiniGames.lib,painted=L.paint(c,'assets/world/bg-cats.png'),tw=painted&&L.pic('assets/world/tile-cats-wall.png'),tp=painted&&L.pic('assets/world/tile-cats-path.png');
  if(!painted){R(c,0,0,W,H,'#5e5a54');R(c,0,OY,OX,GH*CS,'#8f8a80');}
  for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){const px=OX+x*CS,py=OY+y*CS;
   if(tw&&tp){c.drawImage(this.m[y][x]?tw:tp,px,py,CS,CS);if(this.m[y][x]&&(x*7+y*3)%11===0&&y>0&&!this.m[y-1][x]){R(c,px+4,py-4,8,6,K);R(c,px+5,py-3,6,4,'#c08a4e');R(c,px+6,py-7,4,4,'#3f8a52');}continue;}
   if(this.m[y][x]){R(c,px,py,CS,CS,'#8a4a32');for(let r=0;r<4;r++){R(c,px,py+r*4,CS,1,'#6e3a26');R(c,px+((r%2)?4:12),py+r*4,1,4,'#6e3a26');}
    if(y+1<GH&&!this.m[y+1][x])R(c,px,py+CS-3,CS,3,'#5e2f1e');if(y===0||!this.m[y-1][x])R(c,px,py,CS,2,'#b46a4a');
    if((x*7+y*3)%11===0&&y>0&&!this.m[y-1][x]){R(c,px+4,py-4,8,6,K);R(c,px+5,py-3,6,4,'#c08a4e');R(c,px+6,py-7,4,4,'#3f8a52');}}
   else{R(c,px,py,CS,CS,(x+y)%2?'#9a958b':'#a39e94');R(c,px,py,CS,1,'#8a857b');}}
  if(!painted){R(c,OX-2,OY+4*CS-3,3,3,K);R(c,OX-2,OY+5*CS,3,3,K);}
  const fh=hopY(this.fongHop);person(c,16,OY+4*CS+14,FONG,fh,false,false);
  for(const h of this.home)catPx(c,26,OY+5*CS+12,h.c.w.col,h.c.big,1,false);
  /* cats */
  const dark=false; /* always daylight: the colour is the lesson (the dusk and night levels went with the rulebook) */
  for(const cat of this.cats){if(cat.state==='run'){catPx(c,cat.run.x||0,cat.run.y||0,cat.w.col,cat.big,cat.run.face||-1,false);continue;}if(cat.state!=='sit')continue;const x=OX+cat.cx*CS+8-(cat.mx||0),y=OY+cat.cy*CS+14-(cat.my||0);
   const near=Math.hypot(x-p.x,y-p.y)<(lv===2?44:32);catPx(c,x+(cat.flee>0?(Math.floor(cat.flee*30)%2?1:-1):0),y,cat.w.col,cat.big,(cat.cx%2)?1:-1,dark&&!near);
   if(o&&o.show>0&&this.matches(cat))glow(c,x-7,y-11,14,11,t);}
  /* her (with the cat in her arms) */
  const hy=hopY(p.hop);person(c,p.x,p.y,PAL.me,hy,p.face<0,false,walkOf(p));
  if(this.carry)catPx(c,p.x+(p.face<0?-4:4),p.y-6-hy,this.carry.w.col,this.carry.big,p.face,false);
  /* dusk: blocky light around her, the cats' eyes still shine */
  if(dark){const rad=lv===2?52:38;for(let y=OY;y<OY+GH*CS;y+=4)for(let x=OX;x<W;x+=4){const d=Math.hypot(x+2-p.x,y+2-(p.y-6));if(d<rad*0.6)continue;const a=Math.min(0.86,(d-rad*0.6)/(rad*0.6)*0.86);c.globalAlpha=a;R(c,x,y,4,4,'#0e1020');}
   c.globalAlpha=1;
   for(const cat of this.cats){if(cat.state!=='sit')continue;const x=OX+cat.cx*CS+8,y=OY+cat.cy*CS+14;if(Math.hypot(x-p.x,y-p.y)<(lv===2?44:32)||cat.blink<0.15)continue;const fl=(cat.cx%2)?1:-1,ex=fl<0?x+2:x-5,ey=y-(cat.big?7:5);R(c,ex,ey,1,1,'#f2d23a');R(c,ex+2,ey,1,1,'#f2d23a');}}
  /* what Auntie Fong asks for */
  /* the call is the words; the cat's picture only in Watch, a hint or after a miss (the cats are the pictures). It sits in the strip
     under the lanes, clear of the hearts, the clock and the jar. */
  if(o&&turn){const showPic=turn.demo||turn.hint||o.show>0,showText=rt.written(turn)||o.show>0,lab=(o.size?o.size+' ':'')+o.word.t+' cat',
    bw=(showText?Math.ceil(txtW(c,lab,10,true))+12:40)+(showPic?22:0),bx=Math.round((W-bw)/2),by=OY+GH*CS+1; /* centred: at the left the phone's joystick covered it (text check 16 Dec) */
   frame(c,bx,by,bw,16,'#fff');if(showPic)catPx(c,bx+11,by+14,o.word.col,o.size?o.size==='big':true,1,false);
   if(showText)wtxt(c,lab,bx+(showPic?22:0)+(bw-(showPic?22:0))/2,by+8,K,10);else listenIcon(c,bx+6,by-1,rt.speaking>0,rt.t);
   rt.bubbles[showPic?'pic':showText?'text':'listen']=(rt.bubbles[showPic?'pic':showText?'text':'listen']|0)+1;
   const n=this.near();if(n&&!this.carry&&!rt.isAuto())keycap(c,OX+n.cx*CS+16,OY+n.cy*CS-6,'E',false,true,t);}
  if(this.sayT>0&&this.say){const sw=Math.min(240,txtW(c,this.say,9,true)+14),sx=Math.max(4,Math.min(W-sw-4,p.x-sw/2)),sy=p.y>90?p.y-40:p.y+8;frame(c,sx,sy,sw,16,'#fff8d6');wtxt(c,this.say,sx+sw/2,sy+8,K,9);}
 };
 return g;
});
})();
