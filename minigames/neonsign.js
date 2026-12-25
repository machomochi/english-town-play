/* EnglishTown fun break: Fix the Neon Sign (June 1937, the roof of the Sun store, with Mr Ma). Plan: plans/06-june/mini-games.md, D.
   The big signs on the roof are dark and evening is coming. She turns pieces of glass tube, a tap is a quarter turn, so that the light
   runs from the switch through every letter. Where the light gets to always shows. When it joins, the glow runs along the tube, each
   letter buzzes and lights, and the road below goes pink while people stop and look up.
   No English test and no hearts (the fun frame, fun.js): the score is how many people look up.
   Three signs a round, longer each time. Later signs have two colours, each with its own switch; they must not meet. Pieces on a
   square plate with four screws are fixed. The first sign has no clock; after that it slowly gets dark, and when it is dark Mr Ma
   finishes the sign with his torch.
   Every puzzle is made from a solved path (g.makeBoard), so it can always be solved. A hint turns one right piece and screws it down.
   The tubes, letters and glow are drawn here pixel by pixel from the letter's line (how far a pixel is from the glass), so the same
   letters serve the big sign on the roof and the small ones seen from the road.
   Needs minigames.js, parts.js, stage.js and fun.js first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,wood,INK,GOLD}=P;
const A='assets/world/june-neonsign',CH='assets/characters/char-',MA='shma',HER='shher';
const D=[[0,-1],[1,0],[0,1],[-1,0]],opp=s=>(s+2)%4,key=(x,y)=>x+','+y; /* sides: 0 up, 1 right, 2 down, 3 left */

/* ---------- the signs ---------- */
const WORDS={3:['SUN','TEA','ICE'],4:['HATS','TOYS','CAKE','SILK','BAGS'],5:['DANCE','SHOES','MUSIC']};
/* each sign: how many letters, rows, the empty columns before each letter, how much the tube wanders, how many of the other places
   hold a piece that isn't needed, how many right pieces are screwed down, two colours ('half' or 'turns'), seconds of daylight a turn */
const LV=[null,
 [{n:3,w:'SUN',rows:4,gap:1,wander:0.2,fill:0.15,fix:0.25,mix:0.75},{n:3,rows:4,gap:2,wander:0.6,fill:0.5,fix:0.12,mix:0.8,day:3.2},{n:4,rows:4,gap:1.5,wander:0.7,fill:0.65,fix:0.12,mix:0.8,day:3}],
 [{n:3,rows:4,gap:2,wander:0.7,fill:0.7,fix:0.1,mix:0.85},{n:4,rows:5,gap:1.5,wander:0.7,fill:0.7,fix:0.1,mix:0.85,two:'half',day:2.6},{n:5,rows:5,gap:1.2,wander:0.7,fill:0.75,fix:0.1,mix:0.8,two:'half',day:2.5}],
 [{n:4,rows:5,gap:1.5,wander:0.8,fill:0.85,fix:0.06,mix:0.9,two:'half'},{n:4,rows:5,gap:2,wander:0.8,fill:0.9,fix:0.06,mix:0.9,two:'turns',day:2.2},{n:5,rows:5,gap:1.4,wander:0.8,fill:0.95,fix:0.05,mix:0.9,two:'turns',day:2.1}]];
/* what a piece opens to: a straight piece up and down, a bend up and right, turned r quarter turns */
const opens=(p,r)=>p.k==='I'?[r%4,(r+2)%4]:[r%4,(r+1)%4];
const rotFor=(a,b)=>opp(a)===b?{k:'I',r:Math.min(a,b)}:{k:'L',r:(a+1)%4===b?a:b};

/* a random way from a to b that never touches itself or a used place */
function route(a,b,used,cols,rows,max,rnd){let budget=260;const out=[],seen=new Set();
 const go=(x,y)=>{if(budget--<0)return false;out.push([x,y]);seen.add(key(x,y));if(x===b[0]&&y===b[1])return true;
  const opts=D.map(([dx,dy])=>[x+dx,y+dy]).filter(([u,v])=>u>=0&&v>=0&&u<cols&&v<rows&&!used.has(key(u,v))&&!seen.has(key(u,v))&&out.length+Math.abs(u-b[0])+Math.abs(v-b[1])<max).map(q=>[rnd(),q]).sort((p,q)=>p[0]-q[0]);
  for(const [,q] of opts)if(go(q[0],q[1]))return true;out.pop();return false;};
 return go(a[0],a[1])?out:null;}
/* where the light gets to, colour by colour, one place at a time; two lights that meet stop each other */
function trace(B){const runs=B.sw.map(s=>({x:0,y:s.y,from:3,path:[],on:true})),seen=new Map(),lit=new Set();let clash=null,go=true;
 while(go){go=false;runs.forEach((q,k)=>{if(!q.on||clash)return;const {x,y}=q;
   if(x<0||y<0||x>=B.cols||y>=B.rows){q.on=false;return;}
   const li=B.at[key(x,y)];
   if(li!=null){const l=B.letters[li],ps=l.ports.findIndex(p=>p.x===x&&p.y===y&&p.s===q.from);if(ps<0||l.c!==k||lit.has(li)){q.on=false;q.bad=ps>=0&&l.c!==k;return;}
    lit.add(li);q.path.push({l:li});const o=l.ports[1-ps];if(!o){q.on=false;return;}q.x=o.x+D[o.s][0];q.y=o.y+D[o.s][1];q.from=opp(o.s);go=true;return;}
   const p=B.cells[key(x,y)];if(!p){q.on=false;return;}const op=opens(p,p.r),i=op.indexOf(q.from);if(i<0){q.on=false;return;}
   if(seen.has(key(x,y))){q.on=false;if(seen.get(key(x,y))!==k){clash={x,y};runs.forEach(o=>{o.on=false;});}return;}
   seen.set(key(x,y),k);q.path.push({x,y});q.from=opp(op[1-i]);q.x=x+D[op[1-i]][0];q.y=y+D[op[1-i]][1];go=true;});if(clash)break;}
 return {runs:runs.map(q=>q.path),clash,done:!clash&&lit.size===B.letters.length};}
/* one puzzle, from a solved path. rnd is given, so a check can repeat a board */
function makeBoard(spec,word,rnd){rnd=rnd||Math.random;const n=word.length,rows=spec.rows,ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));
 for(let tries=0;tries<4000;tries++){const loose=tries>1500;
  const gaps=[];for(let i=0;i<n;i++)gaps.push(Math.max(1,Math.floor(spec.gap)+(rnd()<spec.gap%1?1:0)));if(gaps.reduce((a,b)=>a+b,0)+2*n+(spec.two?1:0)>17)continue;
  const top=rows===4?1:ri(1,2),letters=[],at={},used=new Set();let x=0;
  for(let i=0;i<n;i++){x+=gaps[i];const c=!spec.two?0:spec.two==='half'?(i<Math.ceil(n/2)?0:1):i%2;letters.push({ch:word[i],x,y:top,c,ports:[]});for(const [a,b] of [[0,0],[1,0],[0,1],[1,1]]){at[key(x+a,top+b)]=i;used.add(key(x+a,top+b));}x+=2;}
  const cols=x+(spec.two?1:0),nc=spec.two?2:1,sw=[];
  if(nc===1)sw.push({y:ri(0,rows-1)});else{const a=ri(0,1);sw.push({y:a},{y:ri(Math.max(a+2,rows-2),rows-1)});}
  const B={word,cols,rows,letters,at,sw,cells:{},sol:[[],[]]};let ok=true;
  /* the ports: mostly at the sides, now and then on top or below */
  letters.forEach((l,i)=>{const side=()=>rnd()<(loose?0.5:0.72),v=()=>rnd()<(l.c===0?0.75:0.25)?0:2,inn=side()?{x:l.x,y:l.y+ri(0,1),s:3}:null,s1=v();l.ports.push(inn||{x:l.x,y:l.y+(s1?1:0),s:s1});
   if(letters.some((m,j)=>j>i&&m.c===l.c)){const s2=v();l.ports.push(side()?{x:l.x+1,y:l.y+ri(0,1),s:1}:{x:l.x+1,y:l.y+(s2?1:0),s:s2});}});
  /* the tubes between them, left to right */
  const pos=sw.map(s=>({c:[0,s.y],from:3}));
  const order=rnd()<0.5?letters.map((l,i)=>i):letters.map((l,i)=>i).sort((a,b)=>letters[a].c-letters[b].c||a-b);
  for(const i of order){const l=letters[i],p=pos[l.c],q=l.ports[0],to=[q.x+D[q.s][0],q.y+D[q.s][1]];
   if(used.has(key(p.c[0],p.c[1]))||used.has(key(to[0],to[1]))||to[1]<0||to[1]>=rows||to[0]<0){ok=false;break;}
   const dist=Math.abs(p.c[0]-to[0])+Math.abs(p.c[1]-to[1]),way=route(p.c,to,used,cols,rows,dist+1+(loose?12:2*Math.floor(rnd()*(1+spec.wander*4))+(at[key(p.c[0],p.c[1])]==null?4:0)),rnd);if(!way){ok=false;break;}
   let from=p.from;for(let j=0;j<way.length&&ok;j++){const [cx,cy]=way[j],nx=way[j+1],s=nx?D.findIndex(d=>d[0]===nx[0]-cx&&d[1]===nx[1]-cy):opp(q.s);if(s===from){ok=false;break;}
     const t=rotFor(from,s);B.cells[key(cx,cy)]={x:cx,y:cy,k:t.k,sol:t.r,r:t.r,c:l.c};used.add(key(cx,cy));B.sol[l.c].push(key(cx,cy));from=nx?opp(s):null;}
   if(!ok)break;const o=l.ports[1];if(o){const c=[o.x+D[o.s][0],o.y+D[o.s][1]];if(c[1]<0||c[1]>=rows||c[0]>=cols||used.has(key(c[0],c[1]))){ok=false;break;}pos[l.c]={c,from:opp(o.s)};used.delete(key(c[0],c[1]));}}
  if(!ok)continue;
  /* the way out of a letter must not have been taken by the other colour */
  if(!trace(B).done)continue;
  const path=B.sol[0].concat(B.sol[1]);
  /* pieces that aren't needed, then everything is turned */
  for(let cx=0;cx<cols;cx++)for(let cy=0;cy<rows;cy++)if(!used.has(key(cx,cy))&&rnd()<spec.fill)B.cells[key(cx,cy)]={x:cx,y:cy,k:rnd()<0.62?'L':'I',r:ri(0,3),spare:1,fixed:rnd()<spec.fix*0.8};
  if(!trace(B).done)continue; /* (a spare piece never touches a closed path) */
  let need=0;path.forEach(id=>{const p=B.cells[id];if(rnd()<spec.fix){p.fixed=true;return;}if(rnd()<spec.mix){p.r=p.k==='I'?(p.sol+1)%2+2*ri(0,1):(p.sol+ri(1,3))%4;need+=turns(p);}});
  if(need<7||trace(B).done)continue;B.need=need;B.len=path.length;B.tries=tries;return B;}
 return null;}
/* how many taps until this piece is right */
function turns(p){return p.k==='I'?((p.r-p.sol)%2?1:0):((p.sol-p.r)%4+4)%4;}

/* ---------- glass and light, pixel by pixel ---------- */
const HUE=[{core:'#fff4f8',in:'#ffb0cf',body:'#ff5a9d',edge:'#b81e63',glow:[255,52,140],pale:'#b98a99',face:'#7c2440',face2:'#5a1830',lens:'#ff5a9d'},
 {core:'#f2fff8',in:'#a6f7cf',body:'#35dd95',edge:'#128056',glow:[30,226,140],pale:'#86a999',face:'#1f5a48',face2:'#143f33',lens:'#35dd95'}];
const arc=(cx,cy,rx,ry,a,b,n)=>{const o=[];n=n||18;for(let i=0;i<=n;i++){const t=(a+(b-a)*i/n)*Math.PI/180;o.push([cx+rx*Math.cos(t),cy+ry*Math.sin(t)]);}return o;};
const LTR={S:[arc(50,30,27,20,-28,-270).concat(arc(50,70,28,20,-90,152))],U:[[[22,10],[22,62]].concat(arc(50,62,28,28,180,0),[[78,10]])],N:[[[22,90],[22,10],[78,90],[78,10]]],T:[[[14,11],[86,11]],[[50,11],[50,90]]],
 E:[[[77,10],[25,10],[25,90],[79,90]],[[25,49],[68,49]]],A:[[[15,90],[50,9],[85,90]],[[29,63],[71,63]]],H:[[[21,10],[21,90]],[[79,10],[79,90]],[[21,50],[79,50]]],
 D:[[[42,90],[23,90],[23,10],[42,10]].concat(arc(42,50,37,40,-90,90))],C:[arc(53,50,33,40,-42,-318)],K:[[[24,10],[24,90]],[[77,10],[26,56]],[[42,43],[80,90]]],O:[arc(50,50,34,40,0,360,30)],
 Y:[[[15,10],[50,50],[85,10]],[[50,50],[50,90]]],I:[[[50,10],[50,90]]],L:[[[27,10],[27,90],[77,90]]],G:[arc(52,50,33,40,-42,-360).concat([[56,54]])],
 B:[[[48,49],[24,49],[24,10],[48,10]].concat(arc(48,29.5,24,19.5,-90,90)),[[24,49],[24,90],[50,90]].concat(arc(50,69.5,28,20.5,90,-90))],M:[[[15,90],[20,10],[50,62],[80,10],[85,90]]]};
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c;};
const rgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
/* paint(d, nx, ny, x, y) gives [r, g, b, a] for a pixel d away from the line; nx, ny point from the line to the pixel */
function field(w,h,lines,paint){const cv=canvas(w,h),q=cv.getContext('2d'),im=q.createImageData(cv.width,cv.height),seg=[];lines.forEach(l=>{for(let i=1;i<l.length;i++)seg.push([l[i-1][0],l[i-1][1],l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]]);});
 for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++){let b=1e9,bx=0,by=0;const X=x+0.5,Y=y+0.5;for(const s of seg){const m=s[2]*s[2]+s[3]*s[3]||1,t=Math.max(0,Math.min(1,((X-s[0])*s[2]+(Y-s[1])*s[3])/m)),dx=X-s[0]-s[2]*t,dy=Y-s[1]-s[3]*t,d=dx*dx+dy*dy;if(d<b){b=d;bx=dx;by=dy;}}
   const d=Math.sqrt(b),p=paint(d,d?bx/d:0,d?by/d:0,x,y);if(p){const i=(y*cv.width+x)*4;im.data[i]=p[0];im.data[i+1]=p[1];im.data[i+2]=p[2];im.data[i+3]=p[3]==null?255:p[3];}}
 q.putImageData(im,0,0);return cv;}
/* glass that is off: clear and grey, light from the upper left */
const glassPaint=(r,tint)=>{const o=rgb('#0e1320'),t=rgb(tint||'#93a5b6'),hi=rgb('#eef4f7'),lo=rgb('#4d5b70');return (d,nx,ny)=>{const u=-(nx+ny)*0.7071*d;if(d>r+1)return null;if(d>r)return o;return u>r*0.32&&u<r*0.8?hi:u<-r*0.45?lo:t;};};
const litPaint=(r,h)=>{const a=rgb(h.core),b=rgb(h.in),c=rgb(h.body),e=rgb(h.edge);return d=>d>r+1?null:d>r?e:d>r*0.72?c:d>r*0.42?b:a;};
/* the glow is stepped and dithered, so it is made of the same pixels as everything else */
const glowPaint=(reach,g,a)=>(d,nx,ny,x,y)=>{const k=1-d/reach;if(k<=0)return null;const v=a*k*k*14+BAY[(y&3)*4+(x&3)]/16,n=Math.floor(v);return n<=0?null:[g[0],g[1],g[2],Math.min(255,n*255/14)];};
const air=h=>once('air'+h,()=>{const w=200,z=120,cv=canvas(w,z),q=cv.getContext('2d'),im=q.createImageData(w,z),g=HUE[h].glow;for(let y=0;y<z;y++)for(let x=0;x<w;x++){const d=Math.hypot((x-w/2)/(w/2),(y-z/2)/(z/2)),k=Math.max(0,1-d),n=Math.floor(k*k*(3-2*k)*22+BAY[(y&3)*4+(x&3)]/16),i=(y*w+x)*4;im.data[i]=g[0];im.data[i+1]=g[1];im.data[i+2]=g[2];im.data[i+3]=Math.min(255,n*11);}q.putImageData(im,0,0);return cv;});
const spot=h=>once('spot'+h,()=>field(40,40,[[[20,20],[20,20]]],glowPaint(17,HUE[h].glow,1)));
const shift=(ls,s,ox,oy)=>ls.map(l=>l.map(([x,y])=>[x*s+ox,y*s+oy]));
const memo={};const once=(id,f)=>memo[id]||(memo[id]=f());
const tileLine=(k,C)=>k==='I'?[[[C/2,-3],[C/2,C+3]]]:[arc(C,0,C/2,C/2,184,86,14).map(([x,y])=>[x,y])];
const tileR=C=>Math.max(2.6,C*0.085);
/* a piece, turned: off, lit, and its glow (three places wide) */
function rotated(src,r){const w=src.width,cv=canvas(w,w),q=cv.getContext('2d');q.translate(w/2,w/2);q.rotate(r*Math.PI/2);q.imageSmoothingEnabled=false;q.drawImage(src,-w/2,-w/2);return cv;}
const lineTurn=(ls,r,C)=>ls.map(l=>l.map(([x,y])=>{let a=x-C/2,b=y-C/2;for(let i=0;i<r;i++){const t=a;a=-b;b=t;}return [a+C/2,b+C/2];}));
const tube=(k,r,C)=>once('t'+k+(k==='I'?r%2:r)+C,()=>field(C,C,lineTurn(tileLine(k,C),k==='I'?r%2:r,C),glassPaint(tileR(C))));
const tubeLit=(k,r,C,h)=>once('l'+k+(k==='I'?r%2:r)+C+h,()=>field(C,C,lineTurn(tileLine(k,C),k==='I'?r%2:r,C),litPaint(tileR(C),HUE[h])));
const tubeGlow=(k,r,C,h)=>once('g'+k+(k==='I'?r%2:r)+C+h,()=>field(C*3,C*3,shift(lineTurn(tileLine(k,C),k==='I'?r%2:r,C),1,C,C),glowPaint(C*0.62,HUE[h].glow,0.5)));
/* a letter z pixels high: its tin housing with the glass on it, the lit glass, the glow (z more on every side) */
const lines=(ch,z)=>shift(LTR[ch]||[],z/100,0,0);
const letter=(ch,z,h)=>once('L'+ch+z+h,()=>{const H=HUE[h],r=Math.max(1.5,z*0.042),w=r+z*0.07,cv=canvas(z,z),q=cv.getContext('2d'),f1=rgb(H.face),f2=rgb(H.face2),rim=rgb('#c9b48a'),rimD=rgb('#6d5a3e'),o=rgb('#0e1320');
  q.drawImage(field(z,z,lines(ch,z),(d,nx,ny,x,y)=>d>w+2?null:d>w+1?o:d>w-0.4?((nx+ny)<0?rim:rimD):(x*3+y*5)%7===0||d>w-2?f2:f1),0,0);q.drawImage(field(z,z,lines(ch,z),glassPaint(r,H.pale)),0,0);return cv;});
const letterLit=(ch,z,h)=>once('M'+ch+z+h,()=>{const H=HUE[h],r=Math.max(1.5,z*0.042),w=r+z*0.07,cv=canvas(z,z),q=cv.getContext('2d'),g=H.glow;q.drawImage(field(z,z,lines(ch,z),d=>d>w-0.4?null:[g[0],g[1],g[2],Math.round(210*(1-0.55*d/w))]),0,0);q.drawImage(field(z,z,lines(ch,z),litPaint(r,H)),0,0);return cv;});
const letterGlow=(ch,z,h)=>once('G'+ch+z+h,()=>field(z*2,z*2,shift(lines(ch,z),1,z/2,z/2),glowPaint(z*0.5,HUE[h].glow,0.62)));
/* the plate under a piece: round and turning, or square with four screws */
const base=(C,fixed)=>once('b'+C+(fixed?1:0),()=>{const cv=canvas(C,C),q=cv.getContext('2d'),m=C/2;
 if(fixed){step(q,2,2,C-4,C-4,'#0e1320');step(q,3,3,C-6,C-6,'#7c6a4c');step(q,4,4,C-7,C-7,'#40382f');step(q,4,4,C-8,C-8,'#544a3c');for(let y=6;y<C-6;y+=4)R(q,5,y,C-10,1,'#4a4135');[[5,5],[C-9,5],[5,C-9],[C-9,C-9]].forEach(([x,y])=>{R(q,x,y,4,4,'#1a1510');R(q,x,y,3,3,'#e8bc42');R(q,x+1,y+1,2,1,'#835217');});return cv;}
 const r=m-1.5;for(let y=0;y<C;y++)for(let x=0;x<C;x++){const dx=x+0.5-m,dy=y+0.5-m,d=Math.hypot(dx,dy);if(d>r)continue;const up=dx+dy<0;R(q,x,y,1,1,d>r-1?'#0e1320':d>r-2.4?(up?'#7d8ba3':'#39445a'):d>r-3.4?'#1a2132':((x+y*2)%9===0&&d<r-5?'#2b3549':dy<-r*0.35?'#2e384d':'#252e41'));}
 return cv;});

/* ---------- the game ---------- */
const SAY={start:'Can you make it light up?',more:'Beautiful! Try the next one.',two:'Two colours now. Keep them apart!',tip:'There! That one is right.',meet:'Oh! The two colours must not meet.',dark:"It's dark now. I'll help you.",last:'Look at the road! Look at the people!',idle:'Let me help you.'};
const POOL=['shlady1','shman1','shboy1','shlady3','shman2','shflower','shboy2','shman3','shlady2','shahfu','shboy3','shtony'];
const ease=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k);};

MiniGames.titles.neonsign='Fix the Neon Sign';
MiniGames.register('neonsign',function(){
 const g={view:{minH:288},voice:MA,controls:'tap',cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:'FIX THE NEON SIGN',card:{host:'Mr Ma',face:'assets/characters/face-shma.png',who:MA,goal:'Turn the glass until the light reaches every letter.'}};
 g.makeBoard=makeBoard;g.trace=trace;g.turnsLeft=turns;g.LV=LV;g.WORDS=WORDS;
 g.makeWords=function(list,ctx,opts){this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));return [];};
 g.init=function(rt){this.rt=rt;MiniGames.fun(rt,this,{better:'more',unit:s=>s+' people looked up'});this.frame(rt);
  S.preload([A+'.png',A+'-lights.png',A+'-street.png',A+'-street-lights.png',CH+MA+'-walk.png',CH+HER+'-walk.png','assets/world/june-prop-tram.png'].concat(POOL.map(p=>CH+p+'-walk.png')));
  this.used=[];this.signs=[];this.people=0;this.fixed=0;this.crowd=[];this.fin=new S.Finger(this);this.parts=[];this.talk=null;this.n=-1;this.act=0;this.hold=0;
  const lv=LV[this.level];this.plan=lv.map((s,i)=>{let w=s.w;if(!w){const o=WORDS[s.n].filter(x=>!this.used.includes(x)&&!(x==='BAGS'&&this.used.includes('TEA')));w=pick(o);}this.used.push(w);return {spec:s,word:w};});
  this.next();};
 g.begin=function(){this.say('start',4);};
 /* the runner's top bar shows hearts and its result card is small: a fun break on a full screen draws its own */
 g.frame=function(rt){const pr=Object.getPrototypeOf(rt),me=this;rt.drawView=function(){const o=P.hud;P.hud=(c,r)=>me.hud(c,r,o);try{pr.drawView.call(this);}finally{P.hud=o;}};rt.drawResult=c=>me.result(c);rt.plan=()=>({n:3,done:Math.min(3,me.signs.length),open:0});};
 g.next=function(){this.n++;const p=this.plan[this.n];this.B=makeBoard(p.spec,p.word)||makeBoard(LV[1][0],'SUN');const B=this.B;this.flow=B.sw.map(()=>0);this.runs=B.sw.map(()=>[]);this.lb=B.letters.map(()=>0);
  this.ph='in';this.t0=0;this.idle=0;this.tips=0;this.met=0;this.day=this.dayMax=p.spec.day?Math.round(26+B.need*p.spec.day):0;this.spin={};this.helped=false;this.birds=[0,1,2,3].map(i=>({k:[0.2,0.24,0.63,0.9][i]+Math.random()*0.03,f:i%2?1:-1,x:0,y:0,away:0,t:Math.random()*9}));this.look();this.flow=this.flow.map(()=>0);if(this.rt.vw)this.onView(this.rt.vw);if(this.n&&p.spec.two&&!this.told){this.told=true;this.say('two',4);}else if(!this.n&&p.spec.two)this.told=true;};
 g.say=function(k,t){const s=SAY[k];this.talk={s,t:t||3};S.speak(this.rt,[[MA,s]]);};
 g.onHear=function(){const s=this.talk?this.talk.s:SAY.start;this.talk={s,t:3};S.speak(this.rt,[[MA,s]]);};

 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),B=this.B;this.floor=Math.round(v.H)-58;const top=42+v.top,room=this.floor-8-top;
  this.C=Math.max(25,Math.min(room>200?48:44,Math.floor(580/B.cols),Math.floor(room/B.rows)));const w=this.C*B.cols,h=this.C*B.rows;this.x0=Math.round(Math.min(634-w,(640-w)/2+14));this.y0=Math.round(top+(room-h)*0.55);this.w=w;this.h=h;this.fr=null;};
 g.cx=function(x){return this.x0+x*this.C+this.C/2;};g.cy=function(y){return this.y0+y*this.C+this.C/2;};

 /* ---------- turning ---------- */
 g.look=function(){const T=trace(this.B),old=this.runs;this.T=T;this.runs=T.runs;this.flow=T.runs.map((p,k)=>{let i=0;const o=old[k]||[];while(i<p.length&&i<o.length&&p[i].x===o[i].x&&p[i].y===o[i].y&&p[i].l===o[i].l)i++;return Math.min(this.flow[k],i);});
  if(T.clash&&!this.wasClash){this.met++;this.zap(this.cx(T.clash.x),this.cy(T.clash.y),14);Sound.tone(95,0.22,'square',0.05,60);if(this.met===1&&this.ph==='play')this.say('meet',3.5);}this.wasClash=!!T.clash;};
 g.turn=function(p,quiet){if(p.fixed)return false;p.r=(p.r+1)%4;this.spin[key(p.x,p.y)]=1;Sound.tone(quiet?980:1180+Math.random()*160,0.05,'triangle',0.06,760);this.look();return true;};
 g.pieceAt=function(x,y){const B=this.B,cx=Math.floor((x-this.x0)/this.C),cy=Math.floor((y-this.y0)/this.C);return B.cells[key(cx,cy)]||null;};
 g.tap=function(x,y){if(this.ph==='street'){if(this.t0>1.6)this.t0=Math.max(this.t0,this.streetT-0.5);return true;}if(this.ph!=='play')return false;const p=this.pieceAt(x,y);if(!p)return false;this.idle=0;
  if(p.fixed){Sound.tone(210,0.08,'square',0.03,180);p.no=0.3;return true;}this.turn(p);return true;};
 g.onDown=function(x,y){return this.tap(x,y);};g.onMove=function(){};g.onUp=function(){};
 g.targets=function(){if(this.ph!=='play')return [];const C=this.C;return Object.values(this.B.cells).filter(p=>!p.fixed).map(p=>({id:key(p.x,p.y),x:this.x0+p.x*C,y:this.y0+p.y*C,w:C,h:C}));};
 g.pick=function(id){const p=this.B.cells[id];if(p&&this.ph==='play'){this.idle=0;this.turn(p);}};
 /* the next piece of the made path that isn't right yet */
 g.wrongPiece=function(){for(const k of [0,1])for(const id of this.B.sol[k])if(turns(this.B.cells[id]))return this.B.cells[id];return null;};
 g.fixOne=function(){const p=this.wrongPiece();if(!p)return false;p.r=p.sol;p.fixed=true;p.gold=1.6;this.spin[key(p.x,p.y)]=1;Sound.tone(1320,0.06,'triangle',0.06,990);Sound.tone(1760,0.08,'sine',0.04,null,0.08);this.look();return true;};
 g.onHint=function(){if(this.ph!=='play')return;if(this.fixOne()){this.tips++;this.idle=0;this.say('tip',1.8);}};

 g.zap=function(x,y,n,col){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=30+Math.random()*110;this.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-30,l:0.25+Math.random()*0.4,col:col||pick(['#ffffff','#ffe08a','#ffc93c'])});}};
 g.update=function(dt){const rt=this.rt;this.t0+=dt;if(this.talk&&!(rt.talkT>0)){this.talk.t-=dt;if(this.talk.t<=0)this.talk=null;}else if(this.talk)this.talk.t-=dt*0.4;
  for(const p of this.parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=300*dt;p.l-=dt;}this.parts=this.parts.filter(p=>p.l>0);
  for(const k in this.spin){this.spin[k]-=dt*7.5;if(this.spin[k]<=0)delete this.spin[k];}
  for(const p of Object.values(this.B.cells)){if(p.no>0)p.no-=dt;if(p.gold>0)p.gold-=dt;}
  this.crowdStep(dt);
  if(this.ph==='in'){if(this.t0>0.75){this.ph='play';this.t0=0;}}
  else if(this.ph==='play'||this.ph==='dark'){this.idle+=dt;
   this.runs.forEach((p,k)=>{const f0=Math.floor(this.flow[k]);if(this.flow[k]<p.length){this.flow[k]=Math.min(p.length,this.flow[k]+dt*15);const f1=Math.floor(this.flow[k]);if(f1>f0){const q=p[f1-1];if(q.l!=null){Sound.tone(k?165:131,0.16,'sawtooth',0.03);Sound.tone(660+f1*12,0.12,'sine',0.03);this.zap(this.x0+(this.B.letters[q.l].x+1)*this.C,this.y0+(this.B.letters[q.l].y+1)*this.C,6);}else Sound.tone(420+Math.min(24,f1)*26,0.03,'sine',0.018);}}});
   this.B.letters.forEach((l,i)=>{const k=l.c,at=this.runs[k].findIndex(q=>q.l===i),on=at>=0&&at<this.flow[k];this.lb[i]+=((on?0.5:0)-this.lb[i])*Math.min(1,dt*(on?9:14));});
   if(this.T.done&&this.runs.every((p,k)=>this.flow[k]>=p.length)){this.lightUp();return;}
   if(this.ph==='dark'){this.w8-=dt;if(this.w8<=0){this.w8=0.28;this.fixOne();}}
   else{if(this.dayMax){this.day-=dt;if(this.day<=0){this.day=0;this.helped=true;this.ph='dark';this.w8=1.4;this.say('dark',3);}}
    else if(this.idle>24){if(!this.helped){this.helped=true;this.say('idle',3);}this.idle=22;this.fixOne();}}
   this.auto(dt);}
  else if(this.ph==='run'){const B=this.B;B.letters.forEach((l,i)=>{const u=this.t0-0.75-i*0.26;if(u<0)return;if(!this.rung[i]){this.rung[i]=1;Sound.tone(98+i*8,0.3,'sawtooth',0.045);Sound.tone([523,587,659,784,880][i],0.3,'triangle',0.05,null,0.12);this.zap(this.x0+(l.x+1)*this.C,this.y0+(l.y+1)*this.C,10);}
     this.lb[i]=u<0.32?((Math.floor(u*28)*7)%5<2?0.15:0.95):1;});
   const end=0.75+B.letters.length*0.26+0.35;if(this.t0>end&&!this.boom){this.boom=true;this.flash=1;Sound.right(6);Sound.tone(262,0.9,'triangle',0.05);Sound.tone(392,0.9,'triangle',0.04,null,0.05);}
   if(this.t0>end+1.35)this.toStreet();}
  else if(this.ph==='street'){if(this.t0>this.streetT){if(this.n>=2)this.finish();else this.next();}}
  for(const b of this.birds){b.t+=dt;if(this.ph==='run'&&this.t0>0.7&&!b.away){b.away=0.01;b.vx=(b.k<0.5?-1:1)*(70+Math.random()*60);}if(b.away){b.away+=dt;b.x+=b.vx*dt;b.y-=(50+b.away*60)*dt;}}
  if(this.flash>0)this.flash-=dt*1.4;this.fin.step(dt);};
 g.lightUp=function(){this.ph='run';this.t0=0;this.rung={};this.boom=false;this.fin.stop&&this.fin.p&&this.fin.stop();this.talk=null;Sound.tone(300,0.7,'sine',0.05,1200);};
 /* people who stop: more for a longer sign, more when it is still light, fewer for each hint */
 g.toStreet=function(){const B=this.B,won=!this.helped,n=won?Math.max(5,Math.round(6+B.len*0.55+(B.sw.length>1?4:0)+(this.dayMax?10*this.day/this.dayMax:0)-this.tips*3)):3;if(won)this.fixed++;
  this.signs.push({word:B.word,c:B.letters.map(l=>l.c),n});this.from=this.people;this.people+=n;this.ph='street';this.t0=0;this.streetT=this.n>=2?6.2:4.6;
  const add=won?4:2,k0=this.crowd.length,xs=[96,548,206,452,40,604,150,500,262,392,320,66];for(let i=0;i<add&&k0+i<POOL.length;i++){const j=k0+i,tx=xs[j]+Math.round(Math.random()*10-5),l=tx<320;this.crowd.push({who:POOL[j],x:l?-50-i*26:690+i*26,tx,dy:j%2?0:-9,wait:0.3+i*0.3,hop:0});}
  if(this.n>=2)this.say('last',4);else this.say('more',3);};
 g.finish=function(){if(this.over)return;this.over=true;this.ph='end';const f=this.fixed;this.rt.funEnd({won:f>=2,score:this.people,text:f>=3?'Every sign is on!':f===2?'You fixed two signs!':'It got dark!'});};
 g.crowdStep=function(dt){for(const q of this.crowd){if(q.wait>0){q.wait-=dt;continue;}const d=q.tx-q.x;if(Math.abs(d)>1){q.x+=Math.sign(d)*Math.min(Math.abs(d),dt*150);q.go=1;q.st=(q.st||0)+dt*8;}else if(q.go){q.go=0;q.hop=0.5;}if(q.hop>0)q.hop-=dt;}};
 /* ---------- it plays itself ---------- */
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(this.ph!=='play'||f.busy())return;this.act+=dt;if(this.act<0.12)return;this.act=0;
  let p=this.wrongPiece();if(rt.err&&Math.random()<rt.err*0.8)p=pick(Object.values(this.B.cells).filter(q=>!q.fixed));if(!p||p.fixed)return;f.go([[this.cx(p.x),this.cy(p.y),0.06]],null,640);};

 /* ---------- the picture ---------- */
 /* a 640 x 480 painting that stands on the bottom of the screen, its edges mirrored on wider ones */
 g.paint=function(c,src,o){const im=pic(src),v=this.rt.vw,H=Math.ceil(v.H);if(!im)return false;const y=H-im.naturalHeight,w=im.naturalWidth;c.drawImage(im,0,y);for(const s of [-1,1])if(s<0?v.l>0:v.W-v.l>w){c.save();c.translate(s<0?0:2*w,0);c.scale(-1,1);c.drawImage(im,0,y);c.restore();}
  if(y>0&&o)R(c,-v.l,0,Math.ceil(v.W)+2,y+1,o);return true;};
 g.nightAt=function(){const n=this.n,d=this.dayMax?1-this.day/this.dayMax:0;return Math.min(1,[0.12,0.3,0.45][n]+d*[0,0.45,0.5][n]);};
 g.draw=function(c,t){const v=this.rt.vw,H=v.H;let off=0,st=false;
  /* the camera goes down to the road and up again */
  if(this.ph==='street'||this.ph==='end'){const e=this.ph==='end'?1:Math.min(ease(this.t0/0.55),1);off=e;st=true;}
  else if(this.ph==='in'&&this.n>0){off=1-ease(this.t0/0.7);st=off>0;}
  c.save();if(!st||off<1){c.save();c.translate(0,-Math.round(off*H));this.roof(c,t);c.restore();}
  if(st&&off>0){c.save();c.translate(0,Math.round((1-off)*H));c.beginPath();c.rect(-v.l,0,v.W+2,H+1);c.clip();this.street(c,t);c.restore();}
  c.restore();};
 g.roof=function(c,t){const v=this.rt.vw,l=-v.l,W=Math.ceil(v.W)+2,H=Math.ceil(v.H),B=this.B,C=this.C,n=this.nightAt();
  if(!this.paint(c,A+'.png','#233452')){const gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#2c4768');gr.addColorStop(0.7,'#dca079');R(c,l,0,W,H,gr);R(c,l,this.floor,W,H,'#39445a');}
  c.save();c.globalCompositeOperation='multiply';c.globalAlpha=n*0.92;R(c,l,0,W,H,'#3b3f7c');c.restore();
  c.globalAlpha=Math.min(1,0.25+n*0.95);this.paint(c,A+'-lights.png');c.globalAlpha=1;
  const lit=this.litLayer(),full=this.ph==='run'?Math.min(1,this.t0/2):this.ph==='street'||this.ph==='end'?1:0,sum=this.lb.reduce((a,b)=>a+b,0)/this.lb.length;
  /* the light on the sky and the wet roof */
  if(sum>0.02){c.save();c.globalCompositeOperation='lighter';B.sw.forEach((sw,k)=>{const ls=B.letters.map((q,i)=>[q,i]).filter(o=>o[0].c===k),b=ls.reduce((a,o)=>a+this.lb[o[1]],0)/ls.length,x1=this.x0+Math.min(...ls.map(o=>o[0].x))*C,x2=this.x0+Math.max(...ls.map(o=>o[0].x+2))*C,m=(x1+x2)/2,w=(x2-x1)*1.1+260,h=this.h*1.35+120;c.globalAlpha=b*(0.2+0.2*full);c.drawImage(air(k),m-w/2,this.y0+this.h/2-h/2,w,h);});c.restore();}
  this.mirror(c,lit,t,0.55+0.4*full);
  this.iron(c,t,full);
  /* the pieces */
  for(const p of Object.values(B.cells)){const x=this.x0+p.x*C,y=this.y0+p.y*C,j=p.no>0?Math.round(Math.sin(p.no*60)*1.5):0;c.drawImage(base(C,p.fixed),x+j,y);const sp=this.spin[key(p.x,p.y)];
   if(sp>0){c.save();c.translate(x+C/2,y+C/2);c.rotate(-sp*Math.PI/2);c.drawImage(tube(p.k,p.r,C),-C/2,-C/2);c.restore();}else c.drawImage(tube(p.k,p.r,C),x+j,y);}
  B.letters.forEach((q,i)=>{const z=C*2,x=this.x0+q.x*C,y=this.y0+q.y*C;this.ports(c,q,this.lb[i]);c.drawImage(letter(q.ch,z,q.c),x,y);});
  if(!(this.ph==='street'||this.ph==='end'))this.birds.forEach(b=>this.bird(c,b));
  /* the light in them */
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha=0.85+0.08*Math.sin(t*31);c.drawImage(lit.glow,l,0);c.restore();c.drawImage(lit.tube,l,0);
  B.letters.forEach((q,i)=>{const b=this.lb[i];if(b<0.02)return;const z=C*2,x=this.x0+q.x*C,y=this.y0+q.y*C,k=b>0.99?1:b*(0.86+0.14*Math.sin(t*50+i*2));c.globalAlpha=Math.min(1,k*1.15);c.drawImage(letterLit(q.ch,z,q.c),x,y);c.save();c.globalCompositeOperation='lighter';c.globalAlpha=k;c.drawImage(letterGlow(q.ch,z,q.c),x-z/2,y-z/2);if(full>0.5){c.globalAlpha=(full-0.5)*0.9;c.drawImage(letterGlow(q.ch,z,q.c),x-z/2,y-z/2);}c.restore();c.globalAlpha=1;});
  for(const p of Object.values(B.cells))if(p.gold>0){c.globalAlpha=Math.min(1,p.gold);c.strokeStyle=GOLD;c.lineWidth=3;c.strokeRect(this.x0+p.x*C+1,this.y0+p.y*C+1,C-2,C-2);c.lineWidth=1;c.globalAlpha=1;}
  if(this.ph==='play'||this.ph==='dark')this.tips2(c,t);
  if(this.ph==='run')this.pulse(c,t);
  this.folk(c,t);
  for(const p of this.parts)R(c,Math.round(p.x),Math.round(p.y),2,2,p.col);
  if(this.flash>0){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=this.flash*0.35;R(c,l,0,W,H,'#ff8fc0');c.restore();}
  this.fin.draw(c);};
 /* everything lit in the tubes, drawn once until it changes */
 g.litLayer=function(){const v=this.rt.vw,B=this.B,C=this.C,W=Math.ceil(v.W)+2,H=Math.ceil(v.H),k=[W,H,C,this.x0,this.y0,this.n].join()+'|'+this.runs.map((p,i)=>p.slice(0,Math.floor(this.flow[i])).map(q=>q.l!=null?'L'+q.l:q.x+'.'+q.y+(B.cells[key(q.x,q.y)].r)).join(' ')).join('/')+'|'+Object.keys(this.spin).join();
  if(this.lay&&this.lay.k===k)return this.lay;const a=this.lay||{glow:canvas(1,1),tube:canvas(1,1)};for(const n of ['glow','tube']){if(a[n].width!==W||a[n].height!==H){a[n].width=W;a[n].height=H;}else a[n].getContext('2d').clearRect(0,0,W,H);}
  const ql=a.glow.getContext('2d'),qt=a.tube.getContext('2d'),o=v.l;ql.globalCompositeOperation='lighter';this.runs.forEach((p,i)=>p.slice(0,Math.floor(this.flow[i])).forEach(q=>{if(q.l!=null||this.spin[key(q.x,q.y)])return;const z=B.cells[key(q.x,q.y)],x=Math.round(this.x0+q.x*C+o),y=this.y0+q.y*C;ql.drawImage(tubeGlow(z.k,z.r,C,i),x-C,y-C);qt.drawImage(tubeLit(z.k,z.r,C,i),x,y);}));
  B.sw.forEach((s,i)=>{const y=this.cy(s.y);R(qt,Math.round(this.x0-9+o),Math.round(y-2),9,4,HUE[i].body);R(qt,Math.round(this.x0-9+o),Math.round(y-1),9,2,HUE[i].core);});
  a.k=k;this.lay=a;return a;};
 /* the wet roof gives the sign back, upside down and broken up */
 g.mirror=function(c,lit,t,a){const v=this.rt.vw,B=this.B,C=this.C,y1=this.y0+this.h+4,h=this.fl+v.bot-this.floor;c.save();c.globalCompositeOperation='lighter';c.beginPath();c.rect(-v.l,this.floor,v.W+2,h+2);c.clip();
  for(let y=0;y<h;y+=2){const src=y1-6-y*3.1;if(src<this.y0)break;const w=Math.round(Math.sin(t*1.7+y*0.55)*(1+y*0.05));c.globalAlpha=a*(1-y/h*0.55)*0.75;c.drawImage(lit.glow,0,Math.max(0,src-6),lit.glow.width,6,-v.l+w,this.floor+y,lit.glow.width,2);c.drawImage(lit.tube,0,Math.max(0,src-3),lit.tube.width,3,-v.l+w,this.floor+y,lit.tube.width,2);}
  B.letters.forEach((q,i)=>{const b=this.lb[i];if(b<0.03)return;const z=C*2,x=this.x0+q.x*C,gl=letterGlow(q.ch,z,q.c),lt=letterLit(q.ch,z,q.c),top=this.floor+4+(B.rows-q.y-2)*5;for(let y=0;y<46;y+=2){const s=z*(1-y/46);if(s<2)break;const w=Math.round(Math.sin(t*1.7+y*0.55+i)*(1+y*0.06));c.globalAlpha=b*a*0.8*(1-y/60);c.drawImage(lt,0,s-2,z,2,x+w,top+y,z,2);c.globalAlpha=b*a*0.5;c.drawImage(gl,0,s+z/2-2,z*2,4,x-z/2+w,top+y,z*2,2);}});
  c.restore();};
 /* the iron frame: rails, posts, legs, cross braces, a row of small bulbs, the switches */
 g.iron=function(c,t,full){const C=this.C,B=this.B,x0=this.x0,y0=this.y0,w=this.w,h=this.h;
  if(!this.fr){const m=14,H=this.floor+22-y0+m,cv=canvas(w+m*2,H),q=cv.getContext('2d'),bar=(x,y,W,Hh)=>{R(q,x-1,y-1,W+2,Hh+2,'#0e1320');R(q,x,y,W,Hh,'#39435a');if(W>Hh){R(q,x,y,W,1,'#76859e');R(q,x,y+Hh-1,W,1,'#232b3d');}else{R(q,x,y,1,Hh,'#76859e');R(q,x+W-1,y,1,Hh,'#232b3d');}},
    line=(x1,y1,x2,y2)=>{const n=Math.max(Math.abs(x2-x1),Math.abs(y2-y1));for(let i=0;i<=n;i++){const x=Math.round(x1+(x2-x1)*i/n),y=Math.round(y1+(y2-y1)*i/n);R(q,x-1,y-1,4,4,'#0e1320');}for(let i=0;i<=n;i++){const x=Math.round(x1+(x2-x1)*i/n),y=Math.round(y1+(y2-y1)*i/n);R(q,x,y,2,2,'#333d52');R(q,x,y,1,1,'#66748c');}};
   /* legs down to the roof, with braces */
   const yB=m+h+4,yF=this.floor+10-y0+m,legs=[];const nl=Math.max(3,Math.round(w/130)+1);for(let i=0;i<nl;i++)legs.push(Math.round(m+4+(w-12)*i/(nl-1)));
   for(let i=1;i<nl;i++){line(legs[i-1]+2,yB,legs[i]+2,yF-3);line(legs[i]+2,yB,legs[i-1]+2,yF-3);}legs.forEach(x=>{bar(x,yB-6,5,yF-yB+6);R(q,x-5,yF-2,15,5,'#0e1320');R(q,x-4,yF-1,13,3,'#5a6880');});
   /* thin bars behind the pieces, thick rails above and below */
   for(let i=0;i<=B.cols;i++){R(q,m+i*C-1,m-4,3,h+8,'#10151f');R(q,m+i*C-1,m-4,1,h+8,'#3d475c');}for(let i=1;i<B.rows;i++){R(q,m-4,m+i*C-1,w+8,3,'#10151f');R(q,m-4,m+i*C-1,w+8,1,'#3d475c');}
   bar(m-8,m-9,w+16,7);bar(m-8,m+h+3,w+16,7);bar(m-8,m-9,6,h+19);bar(m+w+3,m-9,6,h+19);
   for(let x=m-5;x<m+w+8;x+=C/2){R(q,Math.round(x),m-6,2,2,'#8c99ae');R(q,Math.round(x),m+h+6,2,2,'#8c99ae');}
   this.fr={cv,m};}
  c.drawImage(this.fr.cv,x0-this.fr.m,y0-this.fr.m);
  /* bulbs along the rails; they run when the sign is on */
  const n=Math.round(w/15);for(const top of [0,1])for(let i=0;i<=n;i++){const x=Math.round(x0+w*i/n)-2,y=top?y0+h+4:y0-8,on=full>0.6&&(i+Math.floor(t*7))%3!==0;R(c,x-1,y-1,6,6,'#0e1320');R(c,x,y,4,4,on?'#ffe08a':'#8d7a58');R(c,x,y,2,2,on?'#ffffff':'#d9c79e');if(on){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=0.32;R(c,x-3,y-1,10,6,'#ffb347');R(c,x-1,y-3,6,10,'#ffb347');c.restore();}}
  /* a switch for each colour, on its own box, with the light already on */
  B.sw.forEach((s,k)=>{const y=Math.round(this.cy(s.y)),x=x0-34;R(c,x+24,y-3,12,7,'#0e1320');R(c,x+24,y-2,12,5,'#926e5b');step(c,x,y-17,26,34,'#0e1320');step(c,x+1,y-16,24,32,'#c4bba6');step(c,x+2,y-15,23,31,'#8a8073');step(c,x+2,y-15,22,30,'#dfd8c6');R(c,x+5,y-2,5,12,'#0e1320');R(c,x+6,y-1,3,10,'#5f5146');R(c,x+4,y-9,7,9,'#0e1320');R(c,x+5,y-8,5,7,'#b2191b');R(c,x+5,y-8,2,5,'#ea5c5b');
   R(c,x+14,y-6,9,9,'#0e1320');R(c,x+15,y-5,7,7,HUE[k].body);R(c,x+16,y-4,3,3,'#ffffff');c.save();c.globalCompositeOperation='lighter';c.globalAlpha=0.45+0.1*Math.sin(t*9+k);c.drawImage(spot(k),x-1,y-21);c.restore();});};
 /* the black ends of a letter's glass, where the light goes in and out */
 g.ports=function(c,q,b){const C=this.C,Z=C*2,m=this.arms||(this.arms=new Map()),id=C+'|'+this.n+'|'+q.x;if(!m.has(id)){const ls=lines(q.ch,Z),out=q.ports.map(p=>{const px=(p.x-q.x)*C+C/2+D[p.s][0]*C/2,py=(p.y-q.y)*C+C/2+D[p.s][1]*C/2;let best=1e9,to=[Z/2,Z/2];ls.forEach(l=>{for(let i=1;i<l.length;i++)for(let k=0;k<=8;k++){const x=l[i-1][0]+(l[i][0]-l[i-1][0])*k/8,y=l[i-1][1]+(l[i][1]-l[i-1][1])*k/8,d=Math.hypot(x-px,y-py);if(d<best){best=d;to=[x,y];}}});return [[px,py],to];}),r=Math.max(1.6,tileR(C)*0.62);
   m.set(id,{off:field(Z,Z,out,glassPaint(r,'#5f6b80')),on:field(Z,Z,out,litPaint(r,HUE[q.c]))});}
  const a=m.get(id);c.drawImage(a.off,this.x0+q.x*C,this.y0+q.y*C);if(b>0.02){c.globalAlpha=Math.min(1,b*1.3);c.drawImage(a.on,this.x0+q.x*C,this.y0+q.y*C);c.globalAlpha=1;}
  q.ports.forEach(p=>{const x=this.x0+p.x*C+C/2+D[p.s][0]*C/2,y=this.y0+p.y*C+C/2+D[p.s][1]*C/2,h=D[p.s][0]!==0,dx=-D[p.s][0]*5,dy=-D[p.s][1]*5,z=Math.round(tileR(C)+2);const X=Math.round(x+dx),Y=Math.round(y+dy);
   if(h){R(c,X-7,Y-z,14,z*2,'#0e1320');R(c,X-6,Y-z+1,12,z*2-2,HUE[q.c].face);R(c,X-6,Y-z+1,12,2,'#c9b48a');}else{R(c,X-z,Y-7,z*2,14,'#0e1320');R(c,X-z+1,Y-6,z*2-2,12,HUE[q.c].face);R(c,X-z+1,Y-6,2,12,'#c9b48a');}});};
 /* sparks where the light stops, so she sees which piece is next */
 g.tips2=function(c,t){this.runs.forEach((p,k)=>{if(this.flow[k]<p.length||this.T.done)return;const e=this.tipAt(k);if(!e)return;const r=2+Math.floor(t*9+k*3)%3,a=Math.sin(t*13+k)>-0.3;c.save();c.globalCompositeOperation='lighter';c.globalAlpha=0.8+0.2*Math.sin(t*8);c.drawImage(spot(k),e.x-20,e.y-20);c.restore();
   if(a){R(c,e.x-1,e.y-r-2,2,r*2+4,'#fff');R(c,e.x-r-2,e.y-1,r*2+4,2,'#fff');R(c,e.x-r,e.y-r,2,2,'#ffe08a');R(c,e.x+r-1,e.y+r-1,2,2,'#ffe08a');R(c,e.x+r-1,e.y-r,2,2,'#ffe08a');R(c,e.x-r,e.y+r-1,2,2,'#ffe08a');}});};
 g.tipAt=function(k){const B=this.B,p=this.runs[k],C=this.C;let x=0,y=B.sw[k].y,from=3;for(const q of p){let o;if(q.l!=null){const l=B.letters[q.l],i=l.ports.findIndex(r=>r.x===x&&r.y===y&&r.s===from),b=l.ports[1-i];if(!b)return null;x=b.x;y=b.y;o=b.s;}else{const z=B.cells[key(q.x,q.y)],op=opens(z,z.r);o=op[1-op.indexOf(from)];}
   x+=D[o][0];y+=D[o][1];from=opp(o);}
  return {x:Math.round(this.x0+x*C+C/2+D[from][0]*C/2),y:Math.round(this.y0+y*C+C/2+D[from][1]*C/2)};};
 /* a white pulse runs along the glass when it joins up */
 g.pulse=function(c,t){const C=this.C;this.runs.forEach(p=>{const at=this.t0/0.75*p.length;p.forEach((q,i)=>{const d=at-i;if(d<0||d>3)return;c.save();c.globalCompositeOperation='lighter';c.globalAlpha=0.6*(1-d/3);c.fillStyle='#ffffff';const x=q.l!=null?this.x0+(this.B.letters[q.l].x+1)*C:this.cx(q.x),y=q.l!=null?this.y0+(this.B.letters[q.l].y+1)*C:this.cy(q.y);c.beginPath();c.arc(x,y,q.l!=null?C*0.8:C*0.42,0,7);c.fill();c.restore();});});};
 g.bird=function(c,b){const x=Math.round(this.x0+this.w*b.k+b.x),y=Math.round(this.y0-10+b.y),f=b.away?Math.sign(b.vx):Math.floor(b.t/3)%2?b.f:-b.f,r=(a,q,w,h,col)=>R(c,f>0?x+a:x-a-w,y+q,w,h,col);
  if(b.away){const u=Math.floor(b.t*14)%2;r(-4,-3,8,3,'#0e1320');r(-3,-3,6,2,'#6f7374');r(3,-4,3,3,'#6f7374');if(u)r(-3,-8,5,5,'#8c8f92');else r(-3,-1,5,4,'#5f5f66');return;}
  const n=Math.floor(b.t*1.3)%5===0?1:0;r(-5,-5,9,5,'#0e1320');r(-7,-3,3,2,'#0e1320');r(1,-9+n,5,5,'#0e1320');r(-4,-5,7,4,'#7d8296');r(-4,-5,7,1,'#b3b3ba');r(-3,-3,4,1,'#5f5f66');r(2,-8+n,3,4,'#5d7a8c');r(3,-7+n,1,1,'#0e1320');r(5,-6+n,2,1,'#d47b42');r(-1,0,1,2,'#d47b42');r(1,0,1,2,'#d47b42');};
 g.who=function(c,who,x,y,row,fr){const im=pic(CH+who+'-walk.png');P.shadow(c,x,y-2,11);if(im)c.drawImage(im,(fr||0)*48,row*64,48,64,Math.round(x-24),Math.round(y-63),48,64);};
 g.folk=function(c,t){const y=this.fl-7,run=this.ph==='run'&&this.boom,hop=run?L.hopY(0.3+0.3*Math.sin(t*9)):0;this.who(c,MA,52,y,this.ph==='run'?3:0);this.who(c,HER,592,y-(run?Math.abs(Math.sin(t*8))*5:0),this.ph==='run'||this.ph==='play'?3:0);
  if(this.ph==='dark'){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=0.16;const p=this.wrongPiece()||{x:this.B.cols/2,y:2},x=this.cx(p.x),yy=this.cy(p.y);c.fillStyle='#fff0b8';c.beginPath();c.moveTo(66,y-34);c.lineTo(x-26,yy-14);c.lineTo(x+26,yy+20);c.fill();c.globalAlpha=0.25;c.beginPath();c.arc(x,yy,C2(this.C),0,7);c.fill();c.restore();}
  if(this.talk&&this.talk.t>0){const s=this.talk.s,w=textW(c,s,14)+34;S.beside(c,this.rt,{x:82,y:this.fl-52,ty:14,lines:[{s}],shown:true});}};
 /* how wide a letter stands in a small sign (I is narrow) */
 const wide=(w,z)=>{let x=0;return [...w].map(ch=>{const k=ch==='I'?0.56:1,o=x-(1-k)*z/2;x+=k*z+2;return o;}).concat(x);};
 const C2=C=>C*0.8;

 /* ---------- from the road ---------- */
 g.street=function(c,t){const v=this.rt.vw,H=Math.ceil(v.H),l=-v.l,W=Math.ceil(v.W)+2,T=this.ph==='end'?9:this.t0,n=0.35+this.n*0.18,by=H-480,z=Math.min(34,Math.floor(430/this.plan.reduce((a,p)=>a+p.word.length,0))-2);
  if(!this.paint(c,A+'-street.png','#233452')){R(c,l,0,W,H,'#2c4768');R(c,40,H-196,560,110,'#a59c88');R(c,l,H-84,W,84,'#39445a');}
  c.save();c.globalCompositeOperation='multiply';c.globalAlpha=n;R(c,l,0,W,H,'#4a4d8c');c.restore();c.globalAlpha=Math.min(1,0.45+n*0.6);this.paint(c,A+'-street-lights.png');c.globalAlpha=1;
  /* the three signs on the long roof */
  const all=this.plan.map((p,i)=>({w:p.word,s:this.signs[i],ww:wide(p.word,z)[p.word.length]})),tot=all.reduce((a,q)=>a+q.ww,0)+2*30;let x=Math.round(320-tot/2);const y=by+284-z,glow=this.sl||(this.sl=canvas(W,120));if(glow.width!==W){glow.width=W;}const q=glow.getContext('2d');q.clearRect(0,0,W,120);
  all.forEach((o,i)=>{const w=o.ww;for(const px of [x-2,x+w/2-1,x+w])R(c,px,y+z-2,3,13,'#0e1320');R(c,x-5,y+z+2,w+10,3,'#0e1320');R(c,x-5,y+z+2,w+10,1,'#76859e');R(c,x-5,y-5,w+10,3,'#0e1320');R(c,x-5,y-5,w+10,1,'#76859e');for(const px of [x-5,x+w+2])R(c,px,y-5,3,z+10,'#0e1320');
   const now=i===this.signs.length-1,b=o.s?(now?(T<0.55?0:T<0.95?((Math.floor(T*26)*7)%5<2?0.2:1):1):1):0;
   const at=wide(o.w,z);[...o.w].forEach((ch,j)=>{const lx=Math.round(x+at[j])+1,h=o.s?o.s.c[j]:this.colourOf(i,j);c.drawImage(letter(ch,z,h),lx,y);if(b){q.globalAlpha=b;q.drawImage(letterLit(ch,z,h),lx+v.l,40);q.globalCompositeOperation='lighter';q.drawImage(letterGlow(ch,z,h),lx+v.l-z/2,40-z/2);q.globalCompositeOperation='source-over';}});
   if(b){for(let j=0;j<=w;j+=9)R(c,Math.round(x+j)-1,y-7,2,2,(j/9+Math.floor(t*7))%3<2?'#ffe08a':'#8d7a58');}x+=w+30;});
  const on=this.signs.length,k=Math.min(1,Math.max(0,(T-0.7)/0.8)),pow=(on-1+k)/3;
  /* pink on the stone, the windows and the road */
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha=0.16+0.34*pow*(on?1:0);c.drawImage(air(0),320-330,y+z/2-130,660,260);
  const gr=c.createLinearGradient(0,by+292,0,by+400);gr.addColorStop(0,'rgba(255,70,150,0.42)');gr.addColorStop(1,'rgba(255,70,150,0.05)');c.globalAlpha=pow;R(c,46,by+293,548,107,gr);c.globalAlpha=pow*0.55;R(c,l,by+308,46-l,92,gr);R(c,594,by+302,W+l-594,98,gr);c.globalAlpha=pow;
  const g2=c.createLinearGradient(0,by+398,0,H);g2.addColorStop(0,'rgba(255,60,145,0.34)');g2.addColorStop(1,'rgba(255,60,145,0.10)');R(c,l,by+398,W,82,g2);
  c.globalAlpha=1;c.drawImage(glow,l,y-40);
  for(let i=0;i<80;i+=2){const s=40+z+10-i*0.75,w=Math.round(Math.sin(t*2+i*0.5)*(1+i*0.06)+Math.sin(t*3.1+i*1.7));c.globalAlpha=0.75*(1-i/105);if(s>1)c.drawImage(glow,0,Math.max(0,s-3),W,3,l+w,by+400+i,W,2);}
  c.restore();
  /* a tram goes by low in front of the store, then the people */
  const tr=pic('assets/world/june-prop-tram.png');if(tr){const q0=this.n%2?1:-1,tx=Math.round(320+q0*(-540+T*330)),ty=by+440,w=tr.naturalWidth;c.globalAlpha=0.35;R(c,tx-w/2+6,ty-2,w-12,6,'#0b0d18');c.globalAlpha=1;c.drawImage(tr,tx-(w>>1),ty-tr.naturalHeight);
   if(pow>0){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=0.16*pow;R(c,tx-w/2+20,ty-tr.naturalHeight+26,w-40,10,'#ff5a9d');c.restore();}}
  this.crowd.slice().sort((a,b)=>a.dy-b.dy).forEach(o=>{const row=o.go?(o.tx>o.x?2:1):3,hop=o.hop>0?Math.round(Math.sin(o.hop/0.5*Math.PI)*6):0;this.who(c,o.who,o.x,H-6+o.dy-hop,row,o.go?Math.floor(o.st||0)%4:0);});
  const num=Math.round((this.from||0)+(this.people-(this.from||0))*Math.min(1,Math.max(0,(T-1.1)/1.4)));if(T>0.9){const s=num+' people look up!',w=textW(c,s,20,'J')+30,yy=5+v.top;panel(c,312-w/2,yy,w,28,GOLD,{foot:'#d99a1c',lip:'#fff0b8'});text(c,s,312,yy+13,20,INK,'center','J');}};
 g.colourOf=function(i,j){const s=this.plan[i].spec,n=this.plan[i].word.length;return !s.two?0:s.two==='half'?(j<Math.ceil(n/2)?0:1):j%2;};

 /* ---------- the top bar and the card at the end ---------- */
 g.hud=function(c,rt,runner){const y=5+rt.vw.top,v=rt.vw;c.save();c.beginPath();c.rect(480,0,200+v.r,60+v.top);c.clip();runner(c,rt);c.restore();
  wood(c,6,y,68,28);const s=Math.min(3,this.n+1)+' / 3';for(let i=0;i<2;i++)R(c,14+i*12,y+20,3,4,'#0e1320');step(c,11,y+5,22,16,'#0e1320');step(c,12,y+6,20,14,'#3a2433');text(c,'A',22,y+14,14,'#ff8fbd','center','J');text(c,s,68,y+13.5,20,'#fff','right','J');
  const up=rt.jarBump>0?2:0;wood(c,78,y,50,28);P.coin(c,86,y+7-up);text(c,String(rt.jar),103,y+13.5,20,'#fff','left','J');
  /* the daylight left: the sun goes down behind the roofs */
  if(this.dayMax&&(this.ph==='play'||this.ph==='in')){const k=Math.max(0,this.day/this.dayMax),x=132,w=116;wood(c,x,y,w,28);const sx=x+5,sw=w-10,sy=y+4,sh=18;c.save();c.beginPath();c.rect(sx,sy,sw,sh);c.clip();R(c,sx,sy,sw,sh,k>0.6?'#85aacc':k>0.3?'#638ab1':'#2c4768');R(c,sx,sy+sh*0.45,sw,sh,k>0.6?'#ecb688':k>0.3?'#dca079':'#3d6895');
   const px=sx+8+(sw-16)*(1-k),py=sy+4+(1-k)*(1-k)*13;c.fillStyle=k>0.3?'#ffe08a':'#ffb060';c.beginPath();c.arc(px,py,5.5,0,7);c.fill();for(let i=0;i<sw;i+=7){const h=3+((i*13)%5);R(c,sx+i,sy+sh-h,6,h,'#181e2e');if(k<0.5&&i%14===0)R(c,sx+i+2,sy+sh-h+1,1,1,'#ffe08a');}c.restore();}};
 g.result=function(c){const rt=this.rt,r=rt.res||rt.makeResult(false),b=rt.resultButtons(),k=L.keysHints(),t=rt.t,z=22,on=Math.sin(t*4)>0.6&&rt.stateT>=0.8;
  wood(c,37,3,246,176);panel(c,42,24,236,150,'#fff4dc',{flat:1});text(c,r.text||'Good try!',160,14.5,16,'#ffe08a','center','J');
  step(c,52,32,216,54,'#0e1320');step(c,53,33,214,52,'#1c2340');for(let i=0;i<30;i++)R(c,56+(i*47)%208,36+(i*29)%30,1,1,'#5a6aa0');for(let i=0;i<214;i+=11){const h=6+((i*7)%9);R(c,53+i,85-h,Math.min(10,213-i),h-(i<9||i>200?1:0),'#141a30');R(c,56+i,87-h,1,1,'#ffe08a');}
  const ws=this.plan.map(p=>p.word),n=ws.join('').replace(/I/g,'').length+ws.join('').replace(/[^I]/g,'').length*0.56,zz=Math.min(22,Math.floor(186/(n*0.76)));let x=160-(n*zz*0.76+20)/2;
  ws.forEach((w,i)=>{[...w].forEach((ch,j)=>{const h=this.colourOf(i,j),k=ch==='I'?0.56:1,lx=x-(1-k)*zz*0.38-zz*0.12,Z=zz*2,lit=!!this.signs[i];c.imageSmoothingEnabled=true;c.drawImage(lit?letterLit(ch,Z,h):letter(ch,Z,h),lx,47,zz,zz);if(lit){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=0.7;c.drawImage(letterGlow(ch,Z,h),lx-zz/2,47-zz/2,zz*2,zz*2);c.restore();}c.imageSmoothingEnabled=false;x+=zz*0.76*k;});x+=10;});
  text(c,(r.points==null?0:r.points)+' people looked up!',160,102,20,INK,'center','J');if(r.best!=null&&r.best>0)text(c,r.newBest&&r.won?'Your best so far!':'Best: '+r.best+' people',160,120,11,r.newBest&&r.won?'#2f8f73':'#6b5a45','center');
  if(r.coins){P.coin(c,143,130);text(c,'+'+r.coins,158,136,16,'#8a5a32','left','J');}
  const btn=(q,s,main,sel)=>{panel(c,q.x,q.y,q.w,q.h,main?(on?'#3aa587':P.TEAL):P.CREAM,main?{lip:'#8fdcc0',foot:'#1c5c49'}:{});text(c,s,q.x+q.w/2-(main&&k?8:0),q.y+q.h/2-0.8,main?14:11,main?'#fff':INK,'center',main?'J':0);if(main&&k){step(c,q.x+q.w-20,q.y+4,12,q.h-9,INK);step(c,q.x+q.w-19,q.y+5,10,q.h-11,P.CREAM);text(c,'E',q.x+q.w-14,q.y+q.h/2-0.8,11,INK,'center','J');}if(sel){c.strokeStyle=GOLD;c.lineWidth=2;c.strokeRect(q.x-2,q.y-2,q.w+4,q.h+4);c.lineWidth=1;}};
  btn(b.again,'Again',false,k&&rt.resultSel===0);btn(b.go,'Go on',true,k&&rt.resultSel===1);};
 g.allLines=function(){return Object.keys(SAY).map(k=>[MA,SAY[k]]);};
 return g;
});
})();
