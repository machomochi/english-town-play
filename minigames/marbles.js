/* EnglishTown fun break: Marbles (September, the square of Kite Hill, under the big tree, with Little Chloe and Lao Yi). A ring in the dust,
   seen from above, close enough to see their faces.
   How it plays: touch anywhere, pull back, let go. The marble flies the other way, and what it knocks over the line is hers.
     - A marble over the line: she shoots again (three times at most). A miss: a child shoots, Little Chloe and Lao Yi in turn.
     - A touch on the line itself walks round the ring, to shoot from there.
     - Little Chloe cheats, and is proud of it: she moves her hand inside the ring, draws the line again, blows, takes a marble from
       the bowl, or says the miss was practice. Touch her hand in time and she has to stop.
     - Lao Yi is four. She doesn't flick, she throws. And one marble is missing: she is sitting on it. Touch her.
     - A hen walks through once. Touch the hen too.
   Three rounds, the last with the big one in the middle (it counts three). Most marbles wins. No English test, no hearts (fun.js).
   The marbles: one circle on a plane, friction, clean hits (physics below), and every one is drawn as real glass that rolls (glass below).
   Pictures: kh-marbles-kids.png (tools/draft/september/marbles_kit.py), the square's own ground. Units: art pixels of the 640-wide view; the
   ring's own units are 100 to its line, times this.k.
   Parts of this file: numbers, lines, glass, hands, physics, a round, turns, cheats, the hen, her finger, time, self-play, drawing, the card.
   Needs minigames.js, parts.js, stage.js and fun.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage||!MiniGames.fun)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,wood,INK,GOLD}=P;
const W='assets/world/',H='assets/characters/',KIDS=W+'kh-marbles-kids.png',DUST=W+'kh-tex-square.png',BOWL=W+'prop-kh-bowl.png';
const GIRL='khgirl',YI='khyi',HIM='bf',FW=130,FH=184;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k);},rnd=(a,b)=>a+Math.random()*(b-a),px=Math.round,TAU=Math.PI*2;

/* ---------- numbers ---------- */
/* a level: how far Little Chloe's shots go wrong (radians), how good Lao Yi's luck is, seconds to shoot in round 1 and 3, how many
   times she cheats, seconds to catch her at it, how much of the way the dots show */
const LV=[null,{err:0.26,luck:0.12,time:[14,10],cheats:2,hand:2.2,dots:1},{err:0.17,luck:0.2,time:[11,8],cheats:3,hand:1.75,dots:0.62},{err:0.085,luck:0.3,time:[9,6],cheats:4,hand:1.35,dots:0.36}];
const RAD=9.6,SHOT=11.4,BIG=15,DRAG=88,VMAX=352,REST=0.93,TURNS=3,STREAK=3;
/* the marbles of the three rounds, in ring units */
const C6=(n,r,a)=>Array.from({length:n},(v,i)=>[Math.cos(a+i*TAU/n)*r,Math.sin(a+i*TAU/n)*r]);
const LAY=[()=>pick([C6(6,24,0.5).concat([[0,0]]),[[0,0],[-21,-10],[21,-10],[0,-24],[-42,-20],[42,-20],[0,24]],C6(4,26,0.78).concat(C6(3,50,0.5))]),
 ()=>pick([C6(3,14,0.5).concat(C6(5,50,0.3)),[[-46,-30],[-23,-30],[0,-30],[23,-30],[46,-30],[-23,8],[0,8],[23,8]],C6(8,40,0.4)]),
 ()=>pick([C6(7,37,0.45),C6(4,28,0.2).concat(C6(3,56,0.52)),[[-30,0],[30,0],[-52,0],[52,0],[0,-30],[0,30],[0,-52]]]).concat([[0,0,1]])];

/* ---------- what they say ---------- */
const SAY={start:[GIRL,"I'm the best in town. Ask anyone!"],how:[GIRL,'Pull back, then let go. Over the line is yours!'],
 good:[[GIRL,'Lucky!'],[GIRL,'Hey! I wanted that one!'],[GIRL,'Not bad, Big Sister.'],[YI,'Again!'],[GIRL,'Who taught you that?']],two:[[GIRL,'Two?! At the same time?'],[GIRL,"That's not fair!"],[YI,'Wow.']],
 miss:[[GIRL,'Nearly! Nearly is zero.'],[YI,'Ha ha.'],[GIRL,"You're thinking too much."],[GIRL,'My turn!']],slow:[[GIRL,"Too slow! It's our turn."],[GIRL,'Did you fall asleep?']],
 got:[[GIRL,'See? Easy.'],[GIRL,'That one liked me.'],[GIRL,'Mine! Thank you!']],bad:[[GIRL,'The ground moved.'],[GIRL,'My hand is cold.'],[GIRL,'I let you win that one.']],
 yiGot:[[YI,'Mine!'],[YI,'Boom!'],[YI,'Mine. All mine.']],yiBad:[[YI,'Bad marble!'],[YI,'It ran away.'],[YI,'...Again?']],
 closer:[[GIRL,'What? My arm is long.'],[GIRL,'This is where I always sit.']],line:[[GIRL,'The line was always here.'],[GIRL,"Look! It's out!"]],blow:[[GIRL,'That was the wind!'],[GIRL,'I was only breathing.']],steal:[[GIRL,'This one is mine. I know its face.'],[GIRL,'You have too many!']],again:[[GIRL,'That was only practice.'],[GIRL,"That one didn't count."]],
 stop:[[GIRL,'Okay, okay!'],[GIRL,'You have good eyes, Big Sister.'],[GIRL,'I was cleaning it!'],[GIRL,'Fine. But it was a good trick!']],
 lost:[GIRL,'Wait. One marble is missing. Lao Yi?'],notme:[YI,'Not me.'],sat:[YI,'...Oh. It was cold.'],up:[YI,'My bottom hurts.'],
 hen:[[GIRL,'Hey! Who asked the hen?'],[GIRL,'Shoo! This is not dinner!']],henGot:[GIRL,"Good girl! That's my hen."],
 r2:[GIRL,'Now I play for real.'],r3:[GIRL,'The big one! It counts three.'],bigGot:[GIRL,'My big one! Nooo!'],bigMine:[GIRL,'The big one! It loves me!'],
 win:[[GIRL,'You won! Keep them. They are all Lao Yi\'s.'],[GIRL,'Again! Now! One more time!']],lose:[[GIRL,'I won! And I only cheated a little.'],[GIRL,'Winner! Buy me an orange?']],tie:[GIRL,'The same? Nobody ever gets the same!'],
 him:{win:[HIM,'You beat yourself. Are you happy, or sad?'],lose:[HIM,'You lost... to yourself?'],tie:[HIM,"Of course it's the same."]}};

/* ---------- glass ---------- */
/* every kind: g the glass, a and b the colours inside, t: 'eye' (twisted ribbons in clear glass), 'swirl' (bands on a solid marble), 'stars' */
const KIND=[{t:'eye',g:[176,222,238],a:[30,92,214],b:[240,246,255],o:[22,52,96]},{t:'eye',g:[190,232,200],a:[26,140,84],b:[250,214,70],o:[16,74,52]},{t:'eye',g:[246,222,196],a:[214,44,36],b:[255,160,44],o:[110,30,26]},
 {t:'swirl',g:[250,244,232],a:[222,62,72],b:[250,244,232],o:[112,58,62]},{t:'stars',g:[58,36,124],a:[255,222,120],b:[140,96,220],o:[28,16,64]},{t:'swirl',g:[234,150,44],a:[126,62,20],b:[255,206,96],o:[86,42,14]},
 {t:'eye',g:[214,204,240],a:[150,60,190],b:[120,220,236],o:[70,34,100]},{t:'swirl',g:[70,178,178],a:[238,250,240],b:[24,110,128],o:[14,66,78]},{t:'eye',g:[236,240,206],a:[240,190,30],b:[40,130,70],o:[96,82,20]}];
const MOON={t:'swirl',g:[232,238,250],a:[104,146,228],b:[255,226,190],o:[52,70,128]},MINE={t:'eye',g:[255,228,190],a:[244,122,20],b:[216,36,40],o:[122,46,14]},HERS={t:'eye',g:[255,214,220],a:[206,24,44],b:[255,250,240],o:[104,14,30]},YIS={t:'eye',g:[206,244,226],a:[70,196,150],b:[255,255,255],o:[24,92,70]};
const DUSTC=[202,170,128];
const turnBy=(m,x,y,a)=>{/* roll about the axis (x, y, 0) */const c=Math.cos(a),s=Math.sin(a),k=1-c,r=[c+x*x*k,x*y*k,y*s,x*y*k,c+y*y*k,-x*s,-y*s,x*s,c],o=new Array(9);for(let i=0;i<3;i++)for(let j=0;j<3;j++)o[i*3+j]=r[i*3]*m[j]+r[i*3+1]*m[3+j]+r[i*3+2]*m[6+j];return o;};
const anyTurn=()=>{let m=[1,0,0,0,1,0,0,0,1];for(let i=0;i<3;i++){const a=rnd(0,TAU);m=turnBy(m,Math.cos(a),Math.sin(a),rnd(0,3));}return m;};
/* one marble as pixels: look along the sight line into the ball, meet the ribbon or not, then the light */
function glass(m){
 const r=m.rr,n=Math.ceil(r)*2+3,o=(n-1)/2;if(!m.cv||m.cv.width!==n){m.cv=document.createElement('canvas');m.cv.width=m.cv.height=n;m.cx=m.cv.getContext('2d');m.im=m.cx.createImageData(n,n);}
 const D=m.im.data,K=m.kind,M=m.rot,q=(v)=>Math.round(v/11)*11;
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const e=(j*n+i)*4,x=(i-o)/r,y=(j-o)/r,d2=x*x+y*y;if(d2>1.06){D[e+3]=0;continue;}
  const z=Math.sqrt(Math.max(0,1-d2)),d=Math.sqrt(d2);let R0,G0,B0;
  if(K.t==='eye'){const f=clamp(0.62+0.55*(x*0.55+y*0.68)-0.12*z,0.3,1.2);R0=mix(DUSTC[0],K.g[0],0.72)*f;G0=mix(DUSTC[1],K.g[1],0.72)*f;B0=mix(DUSTC[2],K.g[2],0.72)*f;
   for(let s=0;s<9;s++){const zz=z-(s+0.5)/9*2*z,sx=x*(1-0.12*s/9),sy=y*(1-0.12*s/9),u=M[0]*sx+M[3]*sy+M[6]*zz,v=M[1]*sx+M[4]*sy+M[7]*zz,w=M[2]*sx+M[5]*sy+M[8]*zz,lim=0.7*Math.sqrt(Math.max(0,1-w*w*1.15));if(u*u+v*v>lim*lim)continue;
    const a=w*1.7,ca=Math.cos(a),sa=Math.sin(a),p1=Math.abs(-sa*u+ca*v),p2=Math.abs(ca*u+sa*v),h=p1<0.13?K.a:p2<0.10?K.b:null;if(h){const lt=1.12-0.045*s-0.12*d;R0=h[0]*lt;G0=h[1]*lt;B0=h[2]*lt;break;}}}
  else{const u=M[0]*x+M[3]*y+M[6]*z,v=M[1]*x+M[4]*y+M[7]*z,w=M[2]*x+M[5]*y+M[8]*z,sh=clamp(1.02-0.42*(x*0.5+y*0.62)-0.34*d2*d2,0.4,1.25);let h=K.g;
   if(K.t==='swirl'){const b=Math.sin(w*5.2+Math.sin(Math.atan2(v,u)*2+w*2)*1.5);h=b>0.42?K.a:b<-0.55?K.b:K.g;}else{const c=Math.sin(u*9.1+v*4.3)*Math.sin(v*8.7-w*5.1)*Math.sin(w*9.9+u*3.7);h=c>0.52?K.a:Math.sin(u*2.2+w*3.1)>0.45?K.b:K.g;}R0=h[0]*sh;G0=h[1]*sh;B0=h[2]*sh;}
  if(d>0.84){const k=clamp((d-0.84)*5,0,0.75);R0=mix(R0,K.o[0],k);G0=mix(G0,K.o[1],k);B0=mix(B0,K.o[2],k);}
  /* the light through the far side, the sky on top */
  const gl=Math.hypot(x+0.36,y+0.42);if(gl<0.2){R0=G0=B0=255;}else if(gl<0.36){R0=mix(R0,255,0.42);G0=mix(G0,255,0.42);B0=mix(B0,255,0.42);}
  if(d>0.62&&d<0.8&&x*0.62+y*0.72>0.6*d+0.08){R0=mix(R0,255,0.4);G0=mix(G0,250,0.4);B0=mix(B0,235,0.36);}
  if(d>0.985){R0=K.o[0];G0=K.o[1];B0=K.o[2];}
  D[e]=q(R0);D[e+1]=q(G0);D[e+2]=q(B0);D[e+3]=255;}
 m.cx.putImageData(m.im,0,0);m.old=false;}
function marble(c,m,x,y,o){o=o||{};const r=m.rr;if(!m.cv||m.old)glass(m);const n=m.cv.width,h=o.up||0;
 if(!o.bare){/* the shadow, and the light that comes through the glass */const k=K=>'rgb('+K.map(v=>px(mix(v,255,0.35))).join(',')+')';c.fillStyle='#3a2412';c.globalAlpha=0.34;c.beginPath();c.ellipse(x+r*0.42+h*0.5,y+r*0.55+h*0.6,r*0.98,r*0.82,0.6,0,7);c.fill();if(m.kind.t==='eye'){c.fillStyle=k(m.kind.a);c.globalAlpha=0.5;c.beginPath();c.ellipse(x+r*0.78+h*0.5,y+r*0.96+h*0.6,r*0.42,r*0.28,0.7,0,7);c.fill();}c.globalAlpha=1;}
 c.imageSmoothingEnabled=false;c.drawImage(m.cv,Math.round((x-n/2)*3)/3,Math.round((y-n/2-h)*3)/3);
 if(o.shine){const a=(o.t*0.7+m.ph)%3.2;if(a<0.45){const z=Math.sin(a/0.45*Math.PI)*r*0.6,X=x-r*0.36,Y=y-r*0.42-h;R(c,X-0.7,Y-z,1.4,z*2,'#fff');R(c,X-z,Y-0.7,z*2,1.4,'#fff');}}}
const newMarble=(kind,r,x,y)=>({kind,r,rr:r,x,y,vx:0,vy:0,rot:anyTurn(),old:true,ph:rnd(0,3),on:true});

/* ---------- arms and hands: thick round lines, row by row, so they stay pixels at any angle ---------- */
function rows(x0,y0,x1,y1,r0,r1){const A={},n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)));for(let i=0;i<=n;i++){const k=i/n,x=mix(x0,x1,k),y=mix(y0,y1,k),r=mix(r0,r1,k);for(let q=Math.ceil(y-r);q<=y+r;q++){const w=Math.sqrt(Math.max(0,r*r-(q-y)*(q-y))),a=Math.round(x-w),b=Math.round(x+w),z=A[q];if(!z)A[q]=[a,b];else{if(a<z[0])z[0]=a;if(b>z[1])z[1]=b;}}}return A;}
const fillRows=(c,A,col,dx,dy)=>{c.fillStyle=col;for(const y in A){const q=A[y];if(q[1]>q[0])c.fillRect(q[0]+(dx||0),+y+(dy||0),q[1]-q[0],1);}};
const SKIN={l:'#ffcf9c',m:'#f7b27a',d:'#d98a52',o:'#6a3420'},WHITE={long:30,l:'#ffffff',m:'#f0eee6',d:'#c9c6c4',o:'#4a4250'},MINT={l:'#a8ecce',m:'#7ad6ac',d:'#54a884',o:'#2a5446'},HERSK={l:'#ffc88e',m:'#fba764',d:'#d47440',o:'#5a2418'};
function tube(c,x0,y0,x1,y1,r0,r1,k,part){if(part!==2)fillRows(c,rows(x0,y0,x1,y1,r0,r1),k.o);if(part===1)return;fillRows(c,rows(x0,y0,x1,y1,r0-1.3,r1-1.3),k.d);fillRows(c,rows(x0-0.7,y0-0.7,x1-0.7,y1-0.7,r0-2.1,r1-2.1),k.m);if(r0>5)fillRows(c,rows(x0-r0*0.3,y0-r0*0.34,x1-r1*0.3,y1-r1*0.34,r0*0.26,r1*0.26),k.l);}
/* an arm from the shoulder to the wrist w: a short sleeve, then skin, a little bent when it is near */
function arm(T,sx,sy,w,sleeve,k){const d=Math.hypot(sx-w[0],sy-w[1])||1,b=Math.max(0,1-d/110)*16*(w[0]>sx?1:-1),mx=(sx+w[0])/2-(w[1]-sy)/d*b,my=(sy+w[1])/2+(w[0]-sx)/d*b,q=Math.min(0.62,(sleeve.long||21)/(d/2));const D=(p,q,r0,r1,o)=>T(p,q,r0,r1,null,o);D([sx,sy],[mx,my],7,6.2,1);D([mx,my],w,6.3,5.4,1);D([sx,sy],[mx,my],7,6.2,2);D([mx,my],w,6.3,5.4,2);T([sx,sy],[mix(sx,mx,q),mix(sy,my,q)],9,8.4,sleeve);}
/* a hand that is about to flick: x, y the marble; a the way it will fly; k its size; th how far the thumb has gone (0 to 1) */
function flick(c,x,y,a,k,th,sk,sleeve,sx,sy){const u=Math.cos(a),v=Math.sin(a),at=(f,s)=>[x+(u*f-v*s)*k,y+(v*f+u*s)*k],T=(p,q,r0,r1,s,o)=>tube(c,p[0],p[1],q[0],q[1],r0*k,r1*k,s||sk,o),w=at(-24,3);
 arm(T,sx,sy,w,sleeve,k);
 /* the three fingers under it, folded; then the first finger, round the marble; the back of the hand; the thumb behind it */
 T(at(-9,16),at(-17,12),4.2,4.6);T(at(-5,14.5),at(-14,10),4.5,4.8);T(at(-13,-2),at(-19,5),9.6,9);T(at(-13,8),at(0,12.5),4.8,4.3);T(at(0,12.5),at(6,8.5),4.2,3.7);T(at(-20,-7),at(mix(-9.5,1,th),mix(-3,-1,th)),4.8,4.1);}
/* a hand with one finger out: it points, rubs, pushes and takes. x, y the tip */
function point(c,x,y,k,sk,sleeve,sx,sy,hold){const a=Math.atan2(y-sy,x-sx),u=Math.cos(a),v=Math.sin(a),at=(f,s)=>[x+(u*f-v*s)*k,y+(v*f+u*s)*k],T=(p,q,r0,r1,s,o)=>tube(c,p[0],p[1],q[0],q[1],r0*k,r1*k,s||sk,o),w=at(-30,0);arm(T,sx,sy,w,sleeve,k);T(at(-23,0),at(-18,0),9.4,9);T(at(-14,6),at(-10,7),4.3,4);T(at(-12,2),at(-7,3),4.4,4.1);if(hold){T(at(-14,-4),at(-1,-5),4.4,3.8);T(at(-19,7),at(-2,6.5),4.6,3.8);}else{T(at(-14,-4),at(0,0),4.4,3.6);T(at(-22,6),at(-12,8),4.4,3.8);}}

MiniGames.titles.marbles='Marbles';
MiniGames.register('marbles',function(){
 const g={view:{minH:288},voice:GIRL,controls:'tap',capX:400,cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:'MARBLES',card:{host:'Little Chloe',face:H+'face-kh-girl.png',goal:'Knock the marbles over the line. Watch my hands!'}};
 g.LV=LV;
 g.makeWords=function(list,ctx,opts){this.level=clamp((opts&&opts.level)|0||1,1,3);return [];};

 /* ================= a round ================= */
 g.init=function(rt){
  this.rt=rt;MiniGames.fun(rt,this,{better:'more',unit:s=>s+(s===1?' marble':' marbles')});this.frame(rt);
  S.preload([KIDS,DUST,BOWL,H+'face-kh-girl.png',H+'face-kh-dad.png',H+'char-kh-him-talk.png',H+'char-kh-him-walk.png',H+'portrait-her.png']);
  this.fin=new S.Finger(this);this.lv=LV[this.level];this.t0=0;this.ph='deal';this.round=0;this.talk=null;this.quiet=0;this.pops=[];this.dust=[];this.puffs=[];this.fly=[];this.leaves=[];this.leafT=2;this.scr=[];
  this.got={me:[],c:[],y:[]};this.m=[];this.kid='y';this.who='me';this.ang=Math.PI/2;this.angTo=Math.PI/2;this.pull=null;this.drag=null;this.used=false;this.walked=false;this.streak=0;this.turns=0;this.clock=0;this.aimK={a:-Math.PI/2};
  this.look={c:'aim',y:'scowl'};this.lookT={c:0,y:0};this.hop={c:0,y:0};this.dent=[];for(let i=0;i<96;i++)this.dent.push(0);this.jit=[];for(let i=0;i<96;i++)this.jit.push(Math.sin(i*1.7)*0.9+Math.sin(i*0.6+2)*0.9);
  this.sat=null;this.satSaid=false;this.hen=null;this.henDone=false;this.hand=null;this.cheat=null;this.cheats=shuffle(['closer','line','blow','steal','again']);this.cheatN=0;this.caught=0;this.over=false;this.act=0;
  if(rt.vw)this.onView(rt.vw);this.deal(true);};
 g.begin=function(){this.say(SAY.start,2.4,1);};
 g.onView=function(v){const h=Math.round(v.H-(v.bot||0)),top=36+(v.top||0);this.h=h;this.k=clamp((h-top-53)/206,1,1.42);this.cx=320;this.cy=px(top+13+100*this.k+Math.max(0,h-top-60-206*this.k)*0.4);this.ky=px(this.cy-108+Math.max(0,this.k-1)*26);this.bowl={x:190-(this.k-1)*46,y:Math.min(h-26,this.cy+100*this.k+16)};
  this.all((m)=>{m.rr=m.r*this.k;m.old=true;});};
 g.all=function(f){(this.m||[]).forEach(f);['me','c','y'].forEach(k=>this.got&&this.got[k].forEach(f));(this.fly||[]).forEach(q=>f(q.m));};
 g.mk=function(kind,r,x,y){const m=newMarble(kind,r,x,y);m.rr=r*(this.k||1);return m;};
 /* the marbles of a round drop into the ring one after the other */
 g.deal=function(first){const ks=shuffle(KIND.slice()),t=LAY[this.round]();this.m=t.map((q,i)=>{const m=this.mk(q[2]?MOON:ks[i%ks.length],q[2]?BIG:RAD,q[0]+rnd(-1,1),q[1]+rnd(-1,1));m.big=!!q[2];m.fall=0.25+i*0.09;return m;});this.ph='deal';this.t0=0;this.turns=0;this.who='me';this.streak=0;for(let i=0;i<96;i++)this.dent[i]=0;this.scr=[];
  if(this.round===1&&!this.sat){/* one of them is under Lao Yi */const m=this.m.splice((Math.random()*this.m.length)|0,1)[0];m.fall=0;this.sat=m;}};
 /* the runner's bar shows hearts and its result card is small: a fun break on a full screen draws its own (as The Top Oranges) */
 g.frame=function(rt){const pr=Object.getPrototypeOf(rt),me=this;rt.drawView=function(){const o=P.hud;P.hud=(c,r)=>me.hud(c,r,o);try{pr.drawView.call(this);}finally{P.hud=o;}};rt.drawResult=c=>me.result(c);rt.plan=()=>({n:3,done:me.round,open:0});};
 g.count=function(k){return this.got[k].reduce((a,m)=>a+(m.big?3:1),0);};
 g.say=function(l,len,must){if(!l||!must&&(this.talk||this.quiet>0))return;if(Array.isArray(l[0]))l=pick(l);this.talk={who:l[0],s:l[1],t:len||clamp(0.95+l[1].length*0.045,1.4,2.9)};this.quiet=0.8;S.speak(this.rt,[l]);};
 g.onHear=function(){this.say(this.talk?[this.talk.who,this.talk.s]:SAY.how,2.8,1);};
 g.onHint=function(){this.show=5;this.say(SAY.how,2.8,1);};
 g.face=function(k,l,t){this.look[k]=l;this.lookT[k]=t||1.6;};
 g.pop=function(s,x,y,col){this.pops.push({s,x,y,t:0,col:col||'#ffe08a'});};
 g.X=function(x){return this.cx+x*this.k;};g.Y=function(y){return this.cy+y*this.k;};
 /* how far the line is from the middle, that way */
 g.lineAt=function(a){const f=((a/TAU)%1+1)%1*96,i=Math.floor(f)%96,k=f-Math.floor(f),q=j=>100-this.dent[j%96];return mix(q(i),q(i+1),k);};
 g.isOut=function(m){return Math.hypot(m.x,m.y)>this.lineAt(Math.atan2(m.y,m.x))+m.r*0.15;};

 /* ================= physics ================= */
 /* one small step: friction takes the same speed off every second (so nothing creeps), hits are along the line between the middles */
 const stepAll=(ms,dt,hit)=>{let go=false;for(const m of ms){if(!m.on)continue;const v=Math.hypot(m.vx,m.vy);if(v<=0)continue;const n=Math.max(0,v-(110+v*0.8)*dt);if(n<2.5){m.vx=m.vy=0;continue;}go=true;m.vx*=n/v;m.vy*=n/v;m.x+=m.vx*dt;m.y+=m.vy*dt;m.roll=(m.roll||0)+n*dt;}
  for(let i=0;i<ms.length;i++){const a=ms[i];if(!a.on)continue;for(let j=i+1;j<ms.length;j++){const b=ms[j];if(!b.on)continue;const dx=b.x-a.x,dy=b.y-a.y,s=a.r+b.r,d2=dx*dx+dy*dy;if(d2>=s*s||d2===0)continue;const d=Math.sqrt(d2),nx=dx/d,ny=dy/d,ma=a.r*a.r*a.r,mb=b.r*b.r*b.r,ov=s-d,rv=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;
    a.x-=nx*ov*mb/(ma+mb);a.y-=ny*ov*mb/(ma+mb);b.x+=nx*ov*ma/(ma+mb);b.y+=ny*ov*ma/(ma+mb);if(rv<=0)continue;const J=(1+REST)*rv/(1/ma+1/mb);a.vx-=J/ma*nx;a.vy-=J/ma*ny;b.vx+=J/mb*nx;b.vy+=J/mb*ny;go=true;if(hit)hit(a,b,rv,a.x+nx*a.r,a.y+ny*a.r);}}return go;};
 g.clack=function(v){const k=clamp(v/330,0.1,1),f=rnd(0.94,1.07);Sound.tone(3150*f,0.03,'triangle',0.05+0.12*k,2500*f);Sound.tone(5200*f,0.022,'sine',0.03+0.07*k);if(k>0.45)Sound.tone(1500*f,0.05,'sine',0.05*k,1100);};
 g.roll=function(dt){/* real marbles on the screen: small steps, sounds, dust, and what goes over the line */
  const ms=this.m.concat(this.shot&&this.shot.live?[this.shot]:[]);let go=false;const n=Math.max(1,Math.ceil(dt*300));
  for(let i=0;i<n;i++)if(stepAll(ms,dt/n,(a,b,v,x,y)=>{if(v>14){this.clack(v);if(v>110)for(let q=0;q<Math.min(7,v/45);q++)this.puffs.push({x:x+rnd(-2,2),y:y+rnd(-2,2),vx:rnd(-40,40),vy:rnd(-40,40),t:0,l:0.28,c:'#fff',s:1.6});}}))go=true;
  for(const m of ms){if(m.roll){const v=Math.hypot(m.vx,m.vy)||1;m.dir=Math.hypot(m.vx,m.vy)>1?[-m.vy/v,m.vx/v]:m.dir;if(m.dir){m.rot=turnBy(m.rot,m.dir[0],m.dir[1],m.roll/m.r);m.old=true;}if(v>90&&Math.random()<dt*24)this.puffs.push({x:m.x-m.vx/v*m.r,y:m.y-m.vy/v*m.r,vx:rnd(-8,8)-m.vx*0.06,vy:rnd(-8,8)-m.vy*0.06,t:0,l:0.45,c:'#e4c69a',s:2.4});m.roll=0;}
   if(m!==this.shot&&m.on&&!m.out&&this.isOut(m)){m.out=true;this.overLine(m);}
   if(Math.abs(m.x)>330||Math.abs(m.y)>190){m.vx*=0.6;m.vy*=0.6;if(m===this.shot||m.out){m.vx=m.vy=0;}}}
  return go;};
 /* nothing can get over the line any more: no need to watch it crawl */
 g.settled=function(){return this.m.every(m=>{const v=Math.hypot(m.vx,m.vy);return m.out||v<16;})&&(!this.shot||!this.shot.live||Math.hypot(this.shot.vx,this.shot.vy)<30);};
 g.overLine=function(m){const w=this.owner||this.who,v=m.big?3:1,x=this.X(m.x),y=this.Y(m.y);m.by=w;this.outN=(this.outN||0)+1;
  this.pop('+'+v,x,y-14,w==='me'?'#ffe08a':w==='c'?'#ff9d94':'#a8f0d0');if(w==='me')Sound.right(Math.min(9,this.streak*2+this.outN));else Sound.tone(500,0.08,'triangle',0.05,760);
  for(let i=0;i<8;i++)this.puffs.push({x:m.x,y:m.y,vx:rnd(-50,50),vy:rnd(-50,50),t:0,l:0.4,c:pick(['#ffe9b0','#fff','#ffd43b']),s:2});
  if(m.big){this.rt.shakeT=0.15;}};
 /* everything has stopped: what is out flies to its new home */
 g.collect=function(){for(const m of this.m)if(m.out){const k=m.by||this.who;this.fly.push({m,k,x:this.X(m.x),y:this.Y(m.y),t:-0.06*this.fly.length});}this.m=this.m.filter(m=>!m.out);};
 g.home=function(k){return k==='me'?{x:this.bowl.x,y:this.bowl.y-6}:k==='c'?{x:44,y:this.ky+196}:{x:640-52,y:this.ky+196};};
 /* the way out: what the shot would do, for the kids and for self-play */
 g.simulate=function(x,y,a,p,sr){const s={x,y,vx:Math.cos(a)*p,vy:Math.sin(a)*p,r:sr||SHOT,on:true},ms=this.m.map(m=>({x:m.x,y:m.y,vx:0,vy:0,r:m.r,on:true,big:m.big})).concat([s]);for(let i=0;i<260;i++)if(!stepAll(ms,1/110))break;let n=0;for(const m of ms)if(m!==s){const d=Math.hypot(m.x,m.y);if(this.isOut(m))n+=m.big?3:1;else n+=Math.max(0,d-40)/600;}return n;};
 g.best=function(x,y,n){let b=null;for(const m of this.m){const a0=Math.atan2(m.y-y,m.x-x);for(let i=0;i<(n||5);i++){const a=a0+(i-((n||5)-1)/2)*0.05;for(const p of [VMAX*0.72,VMAX]){const v=this.simulate(x,y,a,p);if(!b||v>b.v)b={a,p,v};}}}return b||{a:Math.atan2(-y,-x),p:VMAX*0.8,v:0};};

 /* ================= turns ================= */
 g.spot=function(k){const a=k==='me'?this.ang:k==='c'?Math.PI-0.12:0.2,r=this.lineAt(a)+SHOT*0.4;return {x:Math.cos(a)*r,y:Math.sin(a)*r};};
 g.myTurn=function(more){this.cheat=null;this.ph='aim';this.t0=0;this.who='me';this.owner=null;if(!more){this.streak=0;this.turns++;}const q=this.lv.time;this.clock=this.clockMax=mix(q[0],q[1],this.round/2);this.shot=this.mk(MINE,SHOT,0,0);this.shot.rot=[1,0,0,0,0,-1,0,1,0];this.place();this.outN=0;this.drag=null;this.pull=null;const s=this.spot('me'),near=this.m.slice().sort((a,b)=>Math.hypot(a.x-s.x,a.y-s.y)-Math.hypot(b.x-s.x,b.y-s.y))[0];this.aimK.a=near?Math.atan2(near.y-s.y,near.x-s.x):-Math.PI/2;this.autoT=0;};
 g.place=function(){const s=this.spot('me');if(this.shot){this.shot.x=s.x;this.shot.y=s.y;}};
 g.shoot=function(a,p,lob){const s=this.shot;s.vx=Math.cos(a)*p;s.vy=Math.sin(a)*p;s.live=true;s.on=!lob;this.shotA=a;this.ph='roll';this.t0=0;this.outN=0;this.thumb=1;Sound.tone(620,0.03,'square',0.05,300);Sound.tone(190,0.05,'triangle',0.09,90);};
 g.kidTurn=function(k,more){if(!more)this.streakC=0;this.who=k;this.owner=null;this.ph='kid';this.t0=0;this.outN=0;this.kidShot=null;this.shot=this.mk(k==='c'?HERS:YIS,k==='c'?SHOT:SHOT-0.6,0,0);const s=this.spot(k);this.shot.x=s.x;this.shot.y=s.y;this.kidK=0;this.face(k,k==='c'?'aim':'scowl',9);
  /* does she cheat this time? */
  if(k==='c'&&!more&&this.cheatN<this.lv.cheats&&(this.round>0||Math.random()<0.6)){const q=this.cheats.find(n=>this.can(n));if(q&&q!=='again'){this.cheats.splice(this.cheats.indexOf(q),1);this.startCheat(q);}}};
 g.next=function(){/* after a shot has been counted */
  const got=this.outN;if(this.who==='me'){if(got&&this.streak<STREAK-1&&this.m.length){this.streak++;this.pop('Again!',320,this.cy,'#fff6dc');this.myTurn(true);return;}}
  else if(this.who==='c'&&got&&!this.wasTrick&&this.streakC<this.level-1&&this.streakC<1&&this.m.length){this.streakC++;this.kidTurn('c',true);return;}
  else if(this.who==='c'&&!got&&this.cheats.indexOf('again')>=0&&this.cheatN<this.lv.cheats&&this.m.length&&Math.random()<0.7){this.cheats.splice(this.cheats.indexOf('again'),1);this.cheatN++;this.face('c','sly',2.2);this.say(SAY.again,2,1);this.kidTurn('c');return;}
  if(!this.m.length||(this.who!=='me'&&this.turns>=TURNS)){this.endRound();return;}
  if(!this.henDone&&this.round>=1&&this.who!=='me'&&(this.round===2||Math.random()<0.5)&&this.m.length>2){this.startHen();return;}
  if(this.who==='me'){this.kidTurn(this.kid);this.kid=this.kid==='c'?'y':'c';}else this.myTurn();};
 g.endRound=function(){this.round++;if(this.round>=3){this.round=3;this.finish();return;}
  if(this.round===2&&this.sat){/* nobody looked: she gets up by herself, and it is hers */const m=this.sat;this.sat=null;this.hop.y=0.4;this.face('y','oh',2);this.say(SAY.up,1.8,1);this.fly.push({m,k:'y',x:584,y:this.ky+150,t:0});}
  this.shot=null;this.ph='between';this.t0=0;};
 g.finish=function(){this.ph='end';this.t0=0;this.shot=null;const a=this.count('me'),b=Math.max(this.count('c')+this.fly.filter(q=>q.k==='c').length,this.count('y'));this.res3=a>b?'win':a===b?'tie':'lose';this.won=a>b;this.face('c',this.won?'oh':'laugh',9);this.face('y',this.won?'scowl':'grin',9);if(!this.won)this.hop.c=0.4;this.say(SAY[this.res3],2.6,1);this.said=0;};

 /* ================= Little Chloe's tricks ================= */
 g.can=function(n){if(n==='steal')return this.got.me.length>1;if(n==='line'||n==='blow')return !!this.edgy(n);return true;};
 /* a marble near the line on her side */
 g.edgy=function(n){return this.m.filter(m=>!m.big&&(n==='blow'?m.x<0:m.x<-24&&Math.abs(m.y)<74)).map(m=>({m,d:Math.hypot(m.x,m.y)})).filter(q=>q.d>(n==='line'?38:26)).sort((a,b)=>b.d-a.d).map(q=>q.m)[0];};
 g.startCheat=function(n){this.cheatN++;this.ph='cheat';this.t0=0;const c=this.cheat={n,t:0,k:0,done:false,stop:false};if(n==='line'||n==='blow'){c.m=this.edgy(n);c.a=Math.atan2(c.m.y,c.m.x);}this.face('c','sly',9);this.sniff=0;Sound.tone(980,0.09,'sine',0.03,1240);Sound.tone(1240,0.12,'sine',0.03,1040,0.1);};
 /* where her hand is while she does it (screen), for drawing and for catching it */
 g.cheatAt=function(){const c=this.cheat;if(!c)return null;const k=ease(c.t/(this.lv.hand*0.5)),b=c.stop?1-ease(c.t/0.35):1;
  if(c.n==='closer'){const s=this.spot('c'),x=mix(s.x,s.x+44,k*b);return {x:this.X(x),y:this.Y(s.y+Math.sin(c.t*9)*0.6)};}
  if(c.n==='line'){const a=c.a+Math.sin(c.t*7)*0.3,r=mix(108,Math.hypot(c.m.x,c.m.y)-c.m.r-8,ease(c.t/this.lv.hand));return {x:mix(96,this.X(Math.cos(a)*r),b),y:mix(this.ky+150,this.Y(Math.sin(a)*r),b)};}
  if(c.n==='steal'){const o=this.bowl;return {x:mix(96,o.x-4,k*b),y:mix(this.ky+150,o.y-12,k*b)};}
  return {x:86,y:this.ky+66,head:true};};
 g.cheatStep=function(dt){const c=this.cheat,T=this.lv.hand;c.t+=dt;
  if(c.stop){if(c.t>0.9){this.cheat=null;this.ph='kid';this.t0=0;this.kidK=0;this.shaken=true;}return;}
  if(c.n==='line'&&Math.random()<dt*20){const q=this.cheatAt();this.puffs.push({x:(q.x-this.cx)/this.k,y:(q.y-this.cy)/this.k,vx:rnd(-14,14),vy:rnd(-14,14),t:0,l:0.5,c:'#e4c69a',s:2.6});}
  if(c.n==='line'&&Math.floor(c.t*7)!==Math.floor((c.t-dt)*7))Sound.tone(240,0.06,'sawtooth',0.02,170);
  if(c.n==='blow'&&c.t>T*0.45&&Math.random()<dt*50)this.puffs.push({x:(98-this.cx)/this.k,y:(this.ky+70-this.cy)/this.k,vx:rnd(120,210),vy:(c.m.y-(this.ky+70-this.cy)/this.k)*rnd(0.9,1.2),t:0,l:0.6,c:'#ffffff',s:2});
  if(c.t<T)return;
  /* she did it */
  const n=c.n;this.cheat=null;this.face('c','laugh',2.4);this.hop.c=0.3;this.say(SAY[n],2.3,1);this.ph='kid';this.t0=0;this.kidK=0;this.owner='c';
  if(n==='closer'){this.shot.x+=44;this.kidK=0.001;this.near=true;}
  else if(n==='line'){const m=c.m,r=Math.hypot(m.x,m.y)-m.r-6;for(let i=0;i<96;i++){let d=Math.abs(i/96*TAU-((c.a%TAU)+TAU)%TAU);d=Math.min(d,TAU-d);if(d<0.62)this.dent[i]=Math.max(this.dent[i],(100-r)*(0.5+0.5*Math.cos(d/0.62*Math.PI)));}this.ph='roll';this.shot.on=false;this.shot.live=false;this.trick=true;for(const q of this.m)if(!q.out&&this.isOut(q)){q.out=true;this.overLine(q);}}
  else if(n==='blow'){const a=c.a,d=this.lineAt(a)-Math.hypot(c.m.x,c.m.y);c.m.vx=Math.cos(a)*(110+d*1.5);c.m.vy=Math.sin(a)*(110+d*1.5);this.ph='roll';this.shot.live=false;this.trick=true;}
  else if(n==='steal'){const m=this.got.me.pop();this.fly.push({m,k:'c',x:this.bowl.x,y:this.bowl.y-8,t:0});this.pop('-'+(m.big?3:1),this.bowl.x,this.bowl.y-30,'#ff8a6a');}};
 g.catchHer=function(){const c=this.cheat;if(!c||c.stop)return;c.stop=true;c.t=0;this.caught++;this.face('c','oh',1.8);this.say(SAY.stop,1.9,1);this.pop('Stop!',px(this.cheatAt().x)+10,this.cheatAt().y-26,'#fff6dc');Sound.boing();};
 g.touchYi=function(){this.hop.y=0.34;if(this.sat){const m=this.sat;this.sat=null;this.face('y','oh',2);this.say(SAY.sat,2,1);this.fly.push({m,k:'me',x:584,y:this.ky+150,t:-0.15});this.pop('+1',560,this.ky+128,'#ffe08a');Sound.right(3);}else{this.face('y',Math.random()<0.5?'scowl':'away',1.4);Sound.boing();}};

 /* ================= the hen ================= */
 g.startHen=function(){this.henDone=true;this.ph='hen';this.t0=0;this.hen={x:214,y:rnd(-34,30),t:0,v:52+this.level*7,peck:0,run:0,r:15};this.owner='c';this.outN=0;this.say(SAY.hen,2,1);this.face('c','oh',2);this.cluck();};
 g.cluck=function(){[0,0.13,0.26].forEach((d,i)=>Sound.tone(i===2?760:520,i===2?0.16:0.06,'sawtooth',0.03,i===2?430:460,d));};
 g.henStep=function(dt){const n=this.hen;n.t+=dt;if(n.peck>0)n.peck-=dt;else n.x-=(n.run?230:n.v)*dt;n.y+=Math.sin(n.t*2.1)*7*dt;
  if(!n.run&&!n.pk&&n.x<16){n.pk=true;n.peck=0.8;Sound.tone(1900,0.03,'square',0.04,1200,0.25);Sound.tone(1900,0.03,'square',0.04,1200,0.55);}
  /* her feet push the marbles */
  for(const m of this.m){const dx=m.x-n.x,dy=m.y-n.y-4,d=Math.hypot(dx,dy),s=m.r+n.r-3;if(d<s&&d>0){const u=dx/d,v=dy/d;m.x=n.x+u*s;m.y=n.y+4+v*s;const sp=n.run?190:92,k=m.vx*u+m.vy*v;if(k<sp){m.vx+=(sp-k)*u;m.vy+=(sp-k)*v;if(sp-k>40)this.clack(80);}}}
  const go=this.roll(dt);if(Math.random()<dt*0.7&&!n.run)this.cluck();
  if(n.x<-230&&!go){this.hen=null;const k=this.outN;this.collect();if(k){this.say(SAY.henGot,2,1);this.face('c','laugh',2);this.hop.c=0.3;}this.outN=0;if(!this.m.length)this.endRound();else this.myTurn();}};
 g.shooHen=function(){const n=this.hen;if(!n||n.run)return;n.run=1;n.peck=0;this.cluck();this.pop('Shoo!',this.X(n.x),this.Y(n.y)-34,'#fff6dc');for(let i=0;i<8;i++)this.leaves.push({x:this.X(n.x)+rnd(-10,10),y:this.Y(n.y)-14,vx:rnd(-40,40),vy:rnd(-30,10),t:0,l:rnd(0.7,1.4),p:Math.random()*6,c:pick(['#fff','#e8a85c','#c97c3c']),z:1});};

 /* ================= her finger ================= */
 g.onDown=function(x,y){const c=this.cheat;if(y<36+(this.rt.vw?this.rt.vw.top:0)&&x>480)return false;
  if(c&&!c.stop){const q=this.cheatAt();if(q&&Math.hypot(x-q.x,y-q.y)<(q.head?52:44)||x<112&&y>this.ky&&y<this.ky+130){this.catchHer();return true;}}
  if(this.hen&&Math.hypot(x-this.X(this.hen.x),y-this.Y(this.hen.y)+12)<34){this.shooHen();return true;}
  if(x>524&&y>this.ky-4&&y<this.ky+184&&!(this.hop.y>0)){this.touchYi();return true;}
  if(this.ph!=='aim')return false;this.drag={x,y,t:0};this.pull=null;return true;};
 g.onMove=function(x,y){const d=this.drag;if(!d)return;const dx=d.x-x,dy=d.y-y,q=Math.hypot(dx,dy);d.far=Math.max(d.far||0,q);if(q<9&&d.far<9){this.pull=null;return;}const p=clamp((q-4)/DRAG,0.06,1);if(this.pull&&Math.floor(p*8)!==Math.floor(this.pull.p*8))Sound.tone(180+p*160,0.03,'triangle',0.03);this.pull={a0:Math.atan2(dy,dx),a:Math.atan2(dy,dx),p,x,y};this.used=true;};
 g.onUp=function(x,y,cancel){const d=this.drag,q=this.pull;this.drag=null;this.pull=null;if(!d||cancel||this.ph!=='aim')return;
  if(q&&Math.hypot(d.x-x,d.y-y)>=9){this.shoot(q.a,VMAX*q.p);return;}
  /* a touch on the line: walk there (not where the children are) */
  const a=Math.atan2(y-this.cy,x-this.cx),r=Math.hypot(x-this.cx,y-this.cy)/this.k;if((d.far||0)<9&&Math.abs(r-100)<24){this.angTo=this.fit(a);this.walked=true;Sound.pop();}};
 /* the lower half of the ring, from one child to the other */
 g.fit=function(a){a=((a%TAU)+TAU)%TAU;if(a>Math.PI*1.5)a=0;return clamp(a,0.42,Math.PI-0.42);};
 /* keys: the arrows choose a marble, E shoots at it (not quite as straight as a good finger) */
 g.targets=function(){const o=[];if(this.cheat){if(!this.cheat.stop){const q=this.cheatAt();o.push({id:'hand',x:q.x-20,y:q.y-20,w:40,h:40});}}else if(this.hen){if(!this.hen.run)o.push({id:'hen',x:this.X(this.hen.x)-18,y:this.Y(this.hen.y)-34,w:36,h:40});}
  else if(this.ph==='aim'&&!this.drag)this.m.forEach((m,i)=>o.push({id:'m'+i,x:this.X(m.x)-15,y:this.Y(m.y)-15,w:30,h:30}));return o;};
 g.pick=function(id){if(id==='hand')this.catchHer();else if(id==='hen')this.shooHen();else if(this.ph==='aim'){const m=this.m[+id.slice(1)],s=this.shot;if(!m||!s)return;this.used=true;this.shoot(Math.atan2(m.y-s.y,m.x-s.x)+rnd(-0.05,0.05)*this.level,VMAX*0.9);}};
 g.onAct=function(){if(this.cheat)this.catchHer();else if(this.hen)this.shooHen();else if(this.ph==='aim'){const s=this.shot;let b=0,bd=1e9;this.m.forEach((m,i)=>{const d=Math.hypot(m.x-s.x,m.y-s.y);if(d<bd){bd=d;b=i;}});this.pick('m'+b);}};

 /* ================= time ================= */
 g.update=function(dt){
  const rt=this.rt;this.t0+=dt;if(this.quiet>0&&!this.talk)this.quiet-=dt;if(this.talk&&(this.talk.t-=dt)<=0)this.talk=null;if(this.show>0)this.show-=dt;if(this.thumb>0)this.thumb=Math.max(0,this.thumb-dt*3.4);
  for(const k of ['c','y']){if(this.hop[k]>0)this.hop[k]-=dt;if(this.lookT[k]>0&&(this.lookT[k]-=dt)<=0)this.look[k]=k==='c'?'aim':this.sat?'away':'scowl';}
  for(const p of this.puffs){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-3*dt;p.vy*=1-3*dt;}this.puffs=this.puffs.filter(p=>p.t<p.l);for(const p of this.pops)p.t+=dt;this.pops=this.pops.filter(p=>p.t<1);
  this.leafT-=dt;if(this.leafT<=0){this.leafT=rnd(2.5,5);this.leaves.push({x:rnd(60,640),y:-6,vx:rnd(-24,-8),vy:rnd(16,26),t:0,l:14,p:Math.random()*6,c:pick(['#7da23c','#c9a23c','#5f8a36'])});}for(const l of this.leaves){l.t+=dt;l.x+=(l.vx+Math.sin(l.t*2+l.p)*16)*dt;l.y+=l.vy*dt;}this.leaves=this.leaves.filter(l=>l.t<l.l&&l.y<(this.h||360)+10);
  for(const f of this.fly){const a=f.t;f.t+=dt*1.8;if(a<1&&f.t>=1){this.got[f.k].push(f.m);f.m.rr=f.m.r*this.k;f.m.rot=anyTurn();f.m.old=true;this.clack(f.k==='me'?170:90);if(f.k==='me')this.bump=0.2;}}this.fly=this.fly.filter(f=>f.t<1);if(this.bump>0)this.bump-=dt;
  /* walking round the ring */
  if(this.ang!==this.angTo){const d=this.angTo-this.ang,m=Math.min(Math.abs(d),dt*2.6);this.ang+=Math.sign(d)*m;if(this.ph==='aim')this.place();}
  if(this.ph==='deal'){for(const m of this.m)if(m.fall>0){const a=m.fall;m.fall-=dt;if(m.fall<=0){m.fall=0;this.clack(60+Math.random()*60);for(let i=0;i<5;i++)this.puffs.push({x:m.x,y:m.y+m.r,vx:rnd(-30,30),vy:rnd(-10,10),t:0,l:0.4,c:'#e4c69a',s:2.4});}}
   if(this.t0>1.25&&!this.m.some(m=>m.fall>0)&&(this.round||this.t0>2)){if(this.round===1&&this.sat&&!this.satSaid){this.satSaid=true;this.say(SAY.lost,2.4,1);this.face('c','oh',2.4);this.face('y','away',99);this.ph='ask';this.t0=0;}else this.myTurn();}}
  else if(this.ph==='ask'){if(this.t0>2.5&&!this.asked){this.asked=true;if(this.sat)this.say(SAY.notme,1.5,1);}if(this.t0>3.7)this.myTurn();}
  else if(this.ph==='aim'){{/* as hard as she can: her hand shakes */const q=this.pull;if(q&&q.a0!=null)q.a=q.a0+(q.p>0.86?Math.sin(rt.t*31)*0.075*(q.p-0.86)/0.14:0);}if(this.shot){this.shot.r=SHOT;}if(!this.show||this.used)this.clock-=dt*(this.drag?0.6:1);if(this.clock<3&&Math.ceil(this.clock)!==Math.ceil(this.clock+dt)&&this.clock>0)Sound.tone(1200,0.03,'square',0.03);if(this.clock<=0&&!this.drag){this.pull=null;this.say(SAY.slow,1.9,1);this.face('c','laugh',1.6);this.kidTurn(this.kid);this.kid=this.kid==='c'?'y':'c';}}
  else if(this.ph==='kid')this.kidStep(dt);
  else if(this.ph==='cheat')this.cheatStep(dt);
  else if(this.ph==='hen')this.henStep(dt);
  else if(this.ph==='roll')this.rollStep(dt);
  else if(this.ph==='count'){if(this.t0>0.42&&!this.fly.length)this.next();}
  else if(this.ph==='between'){if(this.t0>0.8&&!this.fly.length||this.t0>2.4){this.deal();this.say(this.round===1?SAY.r2:SAY.r3,2.2,1);}}
  else if(this.ph==='end'){if(this.t0>2.7&&!this.said){this.said=1;this.say(SAY.him[this.res3],2.6,1);}if(this.t0>5.5&&!this.over){this.over=true;rt.funEnd({won:this.won,score:this.count('me'),text:this.res3==='win'?'You beat the best in town!':this.res3==='tie'?'The same! Again?':'So close!'});}}
  this.auto(dt);this.fin.step(dt);};
 g.kidStep=function(dt){const k=this.who,s=this.shot;this.kidK+=dt;if(this.owner==='c'&&!this.near)this.owner=null;
  if(!this.kidShot&&this.kidK>0.15){let b;if(k==='c'){b=this.best(s.x,s.y,5);b.a+=(Math.random()+Math.random()-1)*(this.shaken?0.2:this.near?0.05:this.lv.err)*2;}
   else{/* four years old: somewhere at the marbles, very hard */b=Math.random()<this.lv.luck?this.best(s.x,s.y,3):{a:Math.atan2(rnd(-55,55)-s.y,-s.x),p:VMAX};b.p=VMAX*1.02;b.a+=rnd(-0.09,0.09);}this.kidShot=b;this.shaken=false;this.near=false;}
  if(this.kidShot&&this.kidK>(k==='c'?0.8:0.95)){this.owner=null;const b=this.kidShot;this.kidShot=null;if(k==='y'){/* up it goes, and down it comes */const d=62;this.lob={x0:s.x,y0:s.y,x1:s.x+Math.cos(b.a)*d,y1:s.y+Math.sin(b.a)*d,t:0,b};s.live=true;s.on=false;s.vx=s.vy=0;this.ph='roll';this.t0=0;this.outN=0;this.hop.y=0.3;Sound.tone(300,0.25,'sine',0.05,900);this.face('y','grin',1.4);}else this.shoot(b.a,b.p);}};
 g.rollStep=function(dt){const s=this.shot,q=this.lob;
  if(q){q.t+=dt/0.42;const k=Math.min(1,q.t);s.x=mix(q.x0,q.x1,k);s.y=mix(q.y0,q.y1,k);s.up=Math.sin(k*Math.PI)*46;s.rot=turnBy(s.rot,0.7,0.7,dt*14);s.old=true;if(q.t>=1){this.lob=null;s.up=0;s.on=true;s.vx=Math.cos(q.b.a)*q.b.p*0.86;s.vy=Math.sin(q.b.a)*q.b.p*0.86;Sound.tone(110,0.14,'triangle',0.16,60);this.rt.shakeT=0.1;for(let i=0;i<14;i++)this.puffs.push({x:s.x,y:s.y,vx:rnd(-70,70),vy:rnd(-50,50),t:0,l:0.55,c:'#e4c69a',s:3.4});}return;}
  const go=this.roll(dt);if(go&&this.t0<7&&!(this.t0>0.5&&this.settled()))return;if(this.t0<0.35)return;
  for(const m of this.m)m.vx=m.vy=0;this.wasTrick=!!this.trick;const n=this.outN,w=this.trick?'x':this.who,big=this.m.some(m=>m.out&&m.big);this.trick=false;this.collect();this.ph='count';this.t0=0;
  if(w==='me'){if(big){this.say(SAY.bigGot,2,1);this.face('c','oh',2);}else if(n>1){this.say(SAY.two,1.9,1);this.face('c','oh',1.8);}else if(n){this.say(SAY.good,1.7);if(this.talk&&this.talk.who===YI)this.face('y','oh',1.5);}else{this.say(SAY.miss,1.7);this.face('c','laugh',1.6);}}
  else if(w==='c'){if(big)this.say(SAY.bigMine,2,1);else this.say(n?SAY.got:SAY.bad,1.8,1);this.face('c',n?'laugh':'sly',1.8);if(n)this.hop.c=0.3;}
  else if(w==='y'){this.say(n?SAY.yiGot:SAY.yiBad,1.6,1);this.face('y',n?'grin':'scowl',1.8);if(n)this.hop.y=0.3;}};
 /* self-play: the best shot she can find; on a bad day, any shot. It catches the tricks and shoos the hen */
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(f.busy())return;this.act+=dt;const bad=rt.err&&Math.random()<rt.err;
  if(this.cheat&&!this.cheat.stop&&this.cheat.t>0.6&&this.act>0.3){this.act=0;if(!bad){const q=this.cheatAt();f.go([[q.x,q.y,0.06]],null,900);}return;}
  if(this.hen&&!this.hen.run&&this.hen.x<60&&this.act>0.4){this.act=0;f.go([[this.X(this.hen.x),this.Y(this.hen.y)-12,0.06]],null,900);return;}
  if(this.ph==='aim'&&this.t0>0.35&&this.act>0.3){this.act=0;if(this.sat&&this.satSaid&&!bad){f.go([[584,this.ky+100,0.06]],null,900);return;}const s=this.shot,b=this.best(s.x,s.y,7);if(bad){b.a+=rnd(-0.9,0.9);b.p*=0.5;}const q=b.p/VMAX*DRAG+4,x0=320+Math.cos(b.a)*30,y0=this.cy+20;f.go([[x0,y0,0.05],[x0-Math.cos(b.a)*q,y0-Math.sin(b.a)*q,0.25]],null,420);}};

 /* ================= the picture ================= */
 g.ground=function(c){const v=this.rt.vw,im=pic(DUST),key=v.W+'|'+v.H+'|'+v.S+'|'+(im?1:0);if(!this._g||this._gk!==key){this._gk=key;const w=Math.ceil(v.W)+2,h=Math.ceil(v.H)+1,cv=this._g=document.createElement('canvas');cv.width=w;cv.height=h;const q=cv.getContext('2d');R(q,0,0,w,h,'#cda982');if(im)for(let y=-90;y<h;y+=256)for(let x=-40;x<w;x+=256)q.drawImage(im,x,y);
   /* the shade of the big tree, small stones, old leaves */
   const l=Math.ceil(v.l);let sd=7;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let i=0;i<46;i++){const x=r()*w,y=r()*h,a=2+r()*3;if(Math.hypot(x-l-this.cx,y-this.cy)<112*this.k)continue;R(q,px(x),px(y+1),px(a)+1,2,'#a5835c');R(q,px(x),px(y),px(a),2,'#dcc09a');}}
  c.drawImage(this._g,-Math.ceil(v.l),0);
  const t=this.rt.t;c.fillStyle='#4a3a4e';c.globalAlpha=0.2;/* leaf shade, moving a little */c.beginPath();for(let i=0;i<46;i++){const e=i/46,x=300+e*(360+v.r)+Math.sin(t*0.7+i)*2.5,y=-10+((i*37)%23)*(0.7+e*2.6)+Math.sin(t*0.9+i*2)*1.5,a=((i*53)%31)/31*3.1,rx=15+(i%4)*4;c.moveTo(x+rx*Math.cos(a),y+rx*Math.sin(a));c.ellipse(x,y,rx,7+(i%3)*2,a,0,TAU);}c.fill();c.globalAlpha=1;};
 /* the line: drawn with a stick, a dark furrow with a pale side */
 g.ringDraw=function(c){const P0=(i,o)=>{const a=i/96*TAU,r=(100-this.dent[i%96]+this.jit[i%96]+o)*this.k;return [this.cx+Math.cos(a)*r,this.cy+Math.sin(a)*r];};
  c.globalAlpha=0.10;c.fillStyle='#fff0cc';c.beginPath();for(let i=0;i<=96;i++){const p=P0(i,0);i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]);}c.fill();c.globalAlpha=1;
  /* where the old line was: rubbed out */
  if(this.dent.some(d=>d>4)){c.globalAlpha=0.4;for(let i=0;i<96;i++)if(this.dent[i]>4&&i%3!==1){const a=i/96*TAU;R(c,px(this.cx+Math.cos(a)*100*this.k)-2,px(this.cy+Math.sin(a)*100*this.k)-1,4,2,'#b18a5e');}c.globalAlpha=1;}
  for(const [o,w,col] of [[1.6,5.4,'#e9cf9f'],[0,3.4,'#8a5f3a'],[-0.7,1.4,'#6b4528']]){c.strokeStyle=col;c.lineWidth=w;c.lineJoin='round';c.beginPath();for(let i=0;i<=96;i++){const p=P0(i,o);i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]);}c.stroke();}c.lineWidth=1;};
 const CL={laugh:0,sly:1,oh:2,aim:3},YL={scowl:0,oh:1,grin:2,away:3};
 g.kidsDraw=function(c,t){const im=pic(KIDS),y=this.ky,hc=this.hop.c>0?Math.abs(Math.sin(this.hop.c/0.3*Math.PI))*7:0,hy=this.hop.y>0?Math.sin(clamp(this.hop.y/0.34,0,1)*Math.PI)*11:0,br=k=>Math.sin(t*2.2+k)>0?1:0;
  const tk=this.talk&&this.talk.who;S.blob(c,60,y+178,46,0.3);S.blob(c,578,y+172,52,0.3);if(!im)return;const ch=this.cheat,lean=ch&&ch.n==='blow'&&!ch.stop?ease(ch.t/0.5)*16:0;c.imageSmoothingEnabled=false;
  const cl=CL[tk===GIRL&&this.look.c==='aim'?'laugh':this.look.c]||0,yl=YL[this.look.y]||0,tc=tk===GIRL&&Math.floor(t*7)%2?1:0,ty=tk===YI&&Math.floor(t*7)%2?1:0;
  /* the body stays, the head breathes and talks */
  const fig=(f,row,x,yy,flip,b,sx)=>{c.save();c.translate(x,yy);if(flip)c.scale(-1,1);c.drawImage(im,f*FW,row*FH+88,FW,FH-88,0,88,FW,FH-88);c.drawImage(im,f*FW,row*FH,FW,88,sx||0,b,FW,88);c.restore();};
  if(this.sat){/* a bit of glass under Lao Yi */const m=this.sat;c.save();marble(c,m,548,y+168,{bare:true});c.restore();}
  fig(cl,0,-8,px(y-hc),false,br(0)-tc,lean);fig(yl,1,648,px(y-hy),true,br(1)-ty,0);};
 /* the arms and hands: whose turn it is, and what she is up to */
 g.handsDraw=function(c,t){const q=this.shot,k=this.k,y=this.ky,cs=[62,y+112],ys=[578,y+116],ch=this.cheat;
  const rest=(w)=>{if(w==='c'){const b=Math.sin(t*1.7)*1;point(c,118,y+142+b,0.8,HERSK,{l:'#fff6e4',m:'#f4dcc0',d:'#cfa98c',o:'#5a3432'},cs[0],cs[1]);}else point(c,520,y+146+Math.sin(t*1.5+1)*1,0.74,HERSK,MINT,ys[0],ys[1]);};const SL={l:'#fff6e4',m:'#f4dcc0',d:'#cfa98c',o:'#5a3432'};
  /* Little Chloe */
  if(ch){const p=this.cheatAt();if(ch.n==='closer'){const a=ch.stop?0:0.02;this.shot.x=(p.x-this.cx)/k;flick(c,p.x,p.y,a,0.86*k,0,HERSK,SL,cs[0],cs[1]);}else if(ch.n==='blow')rest('c');else{point(c,p.x,p.y,0.86,HERSK,SL,cs[0],cs[1],ch.n==='steal');}}
  else if(this.who==='c'&&q&&(this.ph==='kid'||this.ph==='roll'&&this.t0<0.4&&!this.trick)){const s=this.ph==='kid'?q:this.kidFrom||q,a=this.ph==='kid'?(this.kidShot?this.kidShot.a:Math.atan2(-s.y,-s.x)):this.shotA;if(this.ph==='kid')this.kidFrom={x:q.x,y:q.y};flick(c,this.X(s.x),this.Y(s.y),a,0.86*k,this.ph==='roll'?1:0,HERSK,SL,cs[0],cs[1]);}else rest('c');
  /* Lao Yi winds up like a windmill */
  if(this.who==='y'&&q&&this.ph==='kid'){const w=this.kidK*11,s=q,hx=this.X(s.x)+26+Math.cos(w)*9,hy=this.Y(s.y)-10+Math.sin(w)*13;q.up=0;this.yiHand={x:hx,y:hy};point(c,hx,hy,0.8,HERSK,MINT,ys[0],ys[1],true);}else rest('y');
  /* hers, at the ring */
  if(q&&this.who==='me'&&(this.ph==='aim'||this.ph==='roll'&&this.t0<0.45)){const s=this.ph==='aim'?q:this.meFrom||q,x=this.X(s.x),yy=this.Y(s.y);if(this.ph==='aim')this.meFrom={x:q.x,y:q.y};const p=this.pull,a=this.ph==='aim'?(p?p.a:this.aimK.a):this.shotA,b=this.ph==='aim'&&p?p.p*7:0,e=clamp((this.ang-Math.PI/2),-1,1);
    flick(c,x-Math.cos(a)*b*0.0,yy-Math.sin(a)*b*0.0,a,k,this.ph==='roll'?1:-p_(p)*0.5,SKIN,WHITE,this.cx-e*90*k+(x-this.cx)*0.55+26,(this.h||295)+34);}};
 const p_=p=>p?p.p:0;
 /* where it will go: dots to the first marble it meets, then a short line for that one */
 g.aimDraw=function(c,t){const p=this.pull,s=this.shot;if(this.ph!=='aim'||!p||!s)return;const u=Math.cos(p.a),v=Math.sin(p.a),reach=40+p.p*210;let far=reach,hit=null;for(const m of this.m){const dx=m.x-s.x,dy=m.y-s.y,al=dx*u+dy*v;if(al<=0)continue;const o=Math.abs(dx*v-dy*u),rr=m.r+SHOT;if(o>=rr)continue;const d=al-Math.sqrt(rr*rr-o*o);if(d<far){far=d;hit=m;}}
  const show=far*(this.lv.dots>0.9?1:hit?Math.max(0.45,this.lv.dots):this.lv.dots),hot=p.p>0.86;for(let d=SHOT+34+p.p*30+((t*34)%11);d<show;d+=11){const x=this.X(s.x+u*d),y=this.Y(s.y+v*d);c.fillStyle='#5a3a22';c.beginPath();c.arc(x,y,2.7,0,7);c.fill();c.fillStyle=hot?'#ffd166':'#fff';c.beginPath();c.arc(x,y,1.7,0,7);c.fill();}
  if(hit&&this.lv.dots>0.5){const gx=s.x+u*far,gy=s.y+v*far,d=Math.hypot(hit.x-gx,hit.y-gy)||1,nx=(hit.x-gx)/d,ny=(hit.y-gy)/d;c.strokeStyle='#fff';c.lineWidth=1.4;c.globalAlpha=0.85;c.beginPath();c.arc(this.X(gx),this.Y(gy),SHOT*this.k-1,0,7);c.stroke();c.globalAlpha=1;for(let q=0;q<(this.lv.dots>0.9?4:2);q++){const e=hit.r+7+q*8;R(c,this.X(hit.x+nx*e)-1.5,this.Y(hit.y+ny*e)-1.5,3,3,'#ffe08a');}c.lineWidth=1;}
  /* how hard: an arrow, longer and redder */
  const e0=SHOT+4,e1=e0+8+p.p*30,X=q=>this.X(s.x+q[0]*u-q[1]*v),Y=q=>this.Y(s.y+q[0]*v+q[1]*u),A=[[e0,-2.6],[e1,-3.4],[e1,-8],[e1+11,0],[e1,8],[e1,3.4],[e0,2.6]];c.beginPath();A.forEach((q,i)=>i?c.lineTo(X(q),Y(q)):c.moveTo(X(q),Y(q)));c.closePath();c.lineJoin='round';c.strokeStyle=INK;c.lineWidth=3.4;c.stroke();c.fillStyle=p.p>0.86?'#ff6a4a':p.p>0.45?'#ffb13c':'#9adb74';c.fill();c.lineWidth=1;};
 g.henDraw=function(c,t){const n=this.hen;if(!n)return;const x=px(this.X(n.x)),y=px(this.Y(n.y))+8,run=n.run,st=n.peck>0?0:Math.floor(n.t*(run?18:8))%4,pk=n.peck>0&&Math.sin(n.peck*21)>0,b=st%2,fl=run?Math.floor(n.t*16)%2*4:0;S.blob(c,x,y,17,0.32);
  const im=pic(KIDS),f1=st===1?-3:st===3?3:0;c.save();c.translate(x,y-b);[-3+f1,5-f1].forEach(a=>{R(c,a-1,-10,4,10+b,INK);R(c,a-4,-2+b,8,3,INK);R(c,a,-10,2,9+b,'#d98a1c');R(c,a-3,-1+b,6,1.5,'#f0a828');});
  if(im)c.drawImage(im,FW*4,pk?60:0,60,52,-31,-50-fl,60,52);
  c.restore();};
 /* the marbles each of them has: Little Chloe and Lao Yi in the dust, hers in a bowl */
 g.piles=function(c,t){for(const k of ['c','y']){const a=this.got[k],h=this.home(k),n=this.count(k),nm=k==='c'?'Little Chloe':'Lao Yi',left=k==='c';let i=0;const x0=left?14:566,s=n>10?13:17;for(const m of a.slice(-8)){marble(c,m,x0+(i%4)*17+(i>3?8:0),Math.min((this.h||295)-32,h.y)-(i>3?0:0)+(i>3?14:0)-8,{});i++;}
   const w=textW(c,nm,14)+textW(c,String(n),20,'J')+26,y=(this.h||295)-25,x=left?6:634-w,lead=n>0&&n>=Math.max(this.count('me'),this.count('c'),this.count('y')),on=this.who===k&&/kid|roll|cheat/.test(this.ph);panel(c,x,y,w,21,on?'#ffe9a8':'#fff4dc');text(c,nm,x+8,y+9.5,14,INK);text(c,String(n),x+w-8,y+9.5,20,left?'#c8322c':'#2f8f73','right','J');}
  const b=this.bowl,im=pic(BOWL),up=this.bump>0?Math.sin(this.bump/0.2*Math.PI)*3:0;S.blob(c,b.x+2,b.y+9,28,0.32);
  /* an enamel bowl, from above */c.save();c.translate(b.x,b.y-up);const el=(x,y,rx,ry,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill();};el(0,2,29,20,INK);el(0,1,28,19,'#dfe6ea');el(0,0,28,18,'#2f5f9e');el(0,0,26,16.4,'#fbfdfd');el(0,1.5,22.5,13.6,'#d3dde4');el(1,3,20,11,'#eef3f6');c.restore();
  const g1=this.got.me,N=Math.min(12,g1.length);for(let i=0;i<N;i++){const m=g1[g1.length-N+i],a=i*2.4,r=i<1?0:4+Math.sqrt(i)*4.4;marble(c,m,b.x+Math.cos(a)*r*1.25,b.y-up+Math.sin(a)*r*0.72-1-(i>6?4:0),{bare:true});}};
 g.draw=function(c,t){
  this.ground(c);this.ringDraw(c);const v=this.rt.vw;
  for(const p of this.puffs)if(p.c==='#e4c69a'){c.globalAlpha=clamp(1-p.t/p.l,0,1)*0.8;const s=p.s*(1+p.t*2);R(c,this.X(p.x)-s/2,this.Y(p.y)-s/2,s,s,p.c);}c.globalAlpha=1;
  this.kidsDraw(c,t);this.piles(c,t);
  const ms=this.m.slice().sort((a,b)=>a.y-b.y);for(const m of ms){if(m.fall>0){const f=m.fall;if(f<0.28)marble(c,m,this.X(m.x),this.Y(m.y),{up:f/0.28*(f/0.28)*90});continue;}marble(c,m,this.X(m.x),this.Y(m.y),{shine:true,t});}
  const s=this.shot,held=s&&(this.ph==='aim'||this.ph==='kid'||this.ph==='cheat');
  this.aimDraw(c,t);
  if(held&&this.who==='me'||held&&this.who==='c'){marble(c,s,this.X(s.x),this.Y(s.y),{shine:true,t});}
  this.handsDraw(c,t);
  if(held&&this.who==='y'&&this.yiHand)marble(c,s,this.yiHand.x-2,this.yiHand.y,{bare:true});
  if(s&&s.live&&this.ph!=='between')marble(c,s,this.X(s.x),this.Y(s.y),{up:s.up||0});
  this.henDraw(c,t);
  for(const f of this.fly){if(f.t<0){marble(c,f.m,f.x,f.y,{bare:true});continue;}const h=this.home(f.k),k=ease(f.t),x=mix(f.x,h.x,k),y=mix(f.y,h.y,k)-Math.sin(k*Math.PI)*52;marble(c,f.m,x,y,{bare:true});}
  for(const p of this.puffs)if(p.c!=='#e4c69a'){c.globalAlpha=clamp((1-p.t/p.l)*1.6,0,1);R(c,this.X(p.x)-p.s/2,this.Y(p.y)-p.s/2,p.s,p.s,p.c);}c.globalAlpha=1;
  for(const l of this.leaves){const f=Math.sin(l.t*5+l.p)>0;c.globalAlpha=clamp((l.l-l.t)*3,0,1);if(l.z){R(c,l.x,l.y,f?7:4,f?3:5,INK);R(c,l.x+0.8,l.y+0.8,f?5.4:2.4,f?1.4:3.4,l.c);}else{const a=Math.sin(l.t*2.2+l.p)*0.9+0.5,w=f?1:0.55;c.save();c.translate(l.x,l.y);c.rotate(a);for(const [e,z] of [[INK,1],[l.c,0]]){c.fillStyle=e;c.beginPath();c.moveTo(-7-z,0);c.quadraticCurveTo(0,(-5-z)*w,7+z,0);c.quadraticCurveTo(0,(5+z)*w,-7-z,0);c.fill();}R(c,-6,-0.4,11,0.8,'#4a5a22');c.restore();}}c.globalAlpha=1;
  for(const p of this.pops){const k=p.t,y=p.y-ease(k*1.4)*20,x=clamp(p.x,40,600);c.globalAlpha=clamp((1-k)*3,0,1);for(const [a,b] of [[-2,0],[2,0],[0,-2],[0,2]])text(c,p.s,x+a,y+b,24,INK,'center','J');text(c,p.s,x,y,24,p.col,'center','J');}c.globalAlpha=1;
  if(this.sat&&this.satSaid&&this.asked&&/ask|aim/.test(this.ph)&&this.turns<=1)S.ring(c,550,this.ky+166,12,t);
  this.dial(c);this.help(c,t);this.words(c,t);this.fin.draw(c);};
 /* how long she still has: a ring round her marble */
 g.dial=function(c){if(this.ph!=='aim'||!this.shot||this.clock>this.clockMax*0.62)return;const x=this.X(this.shot.x),y=this.Y(this.shot.y),k=clamp(this.clock/this.clockMax,0,1),r=SHOT*this.k+6,low=this.clock<3;c.lineWidth=5;c.strokeStyle=INK;c.beginPath();c.arc(x,y,r,-Math.PI/2,-Math.PI/2+TAU*k);c.stroke();c.lineWidth=2.6;c.strokeStyle=low&&Math.sin(this.rt.t*10)>0?'#ff8a6a':low?'#e0503a':'#ffe08a';c.beginPath();c.arc(x,y,r,-Math.PI/2,-Math.PI/2+TAU*k);c.stroke();c.lineWidth=1;};
 /* until she has done it once: a hand that shows it; the trick she can stop */
 g.help=function(c,t){if(this.rt.isAuto())return;if(this.ph==='aim'&&(!this.used||this.show>0)&&!this.drag&&this.t0>0.5&&this.shot){const s=this.shot,near=this.m.slice().sort((a,b)=>Math.hypot(a.x-s.x,a.y-s.y)-Math.hypot(b.x-s.x,b.y-s.y))[0];if(!near)return;const a=Math.atan2(near.y-s.y,near.x-s.x),k=(t*0.55)%1,p=ease(clamp((k-0.15)/0.5,0,1)),x=this.X(s.x)+64,y=this.Y(s.y)-44;c.globalAlpha=0.9;const q=this.pull;this.pull={a,p:Math.max(0.1,p*0.9)};if(k<0.72)this.aimDraw(c,t);this.pull=q;c.globalAlpha=1;S.hand(c,x-Math.cos(a)*p*52,y-Math.sin(a)*p*44,k>0.12&&k<0.72);}
  const ch=this.cheat;if(ch&&!ch.stop&&ch.t>0.25){const q=this.cheatAt();S.ring(c,q.x-(q.head?0:6),q.y,q.head?34:24,t);if(!this.caught)P.plate(c,'Touch her hand!'.replace('hand',q.head?'nose':'hand'),clamp(q.x+(q.head?92:0),70,570),q.head?q.y-12:q.y+52>(this.h||295)-28?q.y-54:q.y+28,{fill:GOLD,foot:'#d99a1c',lip:'#fff0b8'});}};
 g.words=function(c,t){const q=this.talk;if(!q)return;const w=q.who,y=this.ky;if(w===HIM){this.himDraw(c,t,q.s);return;}/* two or three short rows, so the ring stays free */
  const max=w===GIRL?122:104,ls=[];for(const x of q.s.split(' ')){const a=ls.length?ls[ls.length-1]+' '+x:x;if(ls.length&&textW(c,a,14)<=max)ls[ls.length-1]=a;else ls.push(x);}
  const o={lines:ls.map(s=>({s})),shown:true,y:y+(w===GIRL?56:52)-ls.length*8,ty:5+ls.length*8,x:w===GIRL?108:532,side:w===GIRL?'left':'right'};S.beside(c,this.rt,o);};
 /* Daniel looks in from the edge at the very end, and says it quietly */
 g.himDraw=function(c,t,s){const im=pic(H+'char-kh-him-talk.png'),k=ease(this.t0-2.7<0.3?(this.t0-2.7)/0.3:1),y=(this.h||295)+66-k*66;S.blob(c,320,y-1,16,0.3);if(im)c.drawImage(im,48*(2+Math.floor(t*7)%2),0,48,64,296,px(y-65),48,64);if(k>0.9)P.say(c,s,320,y-68,{t,quiet:true,min:4,max:636,fill:'#fffdf4'});};

 /* ---------- the top bar and the card at the end ---------- */
 g.hud=function(c,rt,runner){const v=rt.vw,y=5+v.top;c.save();c.beginPath();c.rect(492,0,200+v.r,60+v.top);c.clip();runner(c,rt);c.restore();
  const n=this.count('me'),s=String(n),w=textW(c,'You',14)+textW(c,s,20,'J')+48,me=this.who==='me'&&this.ph==='aim';wood(c,6,y,w,28);if(!this._m){this._m=this.mk(MINE,8,0,0);this._m.rr=8;this._m.rot=[1,0,0,0,0,-1,0,1,0];}marble(c,this._m,19,y+13-(this.bump>0?2:0),{bare:true});text(c,'You',33,y+13,14,me?'#ffe08a':'#fff');text(c,s,6+w-9,y+13.5,20,'#fff','right','J');
  const X=6+w+5,b=[0,1,2];wood(c,X,y,92,28);text(c,'Round',X+9,y+13,14,'#fff');b.forEach(i=>{const q=X+58+i*10;step(c,q-1,y+9,9,9,INK);step(c,q,y+10,7,7,i<this.round?'#8fd06a':i===this.round?'#ffd43b':'#5a3a22');});};
 g.result=function(c){const rt=this.rt,r=rt.res||rt.makeResult(false),b=rt.resultButtons(),k=L.keysHints(),t=rt.t,on=Math.sin(t*4)>0.6&&rt.stateT>=0.8,im=pic(DUST),kd=pic(KIDS),A=[['You',this.count('me'),'me'],['Little Chloe',this.count('c'),'c'],['Lao Yi',this.count('y'),'y']];
  wood(c,37,3,246,176);panel(c,42,24,236,150,'#fff4dc',{flat:1});text(c,r.text||'Good try!',160,14.5,16,'#ffe08a','center','J');
  /* the three heaps, side by side in the dust */
  step(c,50,30,220,74,INK);c.save();c.beginPath();c.rect(51,31,218,72);c.clip();if(im)c.drawImage(im,10,20,218,72,51,31,218,72);const sh=Math.floor(rt.stateT/0.07),top=Math.max(A[0][1],A[1][1],A[2][1]);
  A.forEach((q,i)=>{const x=87+i*73,a=this.got[q[2]];if(i&&kd){c.drawImage(kd,(q[2]==='c'?(this.won?2:0):(this.won?0:2))*FW,(i-1)*FH,FW-26,82,x-22,33,44,35);}else if(!i){const f=pic(H+'portrait-her.png');if(f)c.drawImage(f,0,0,f.naturalWidth,f.naturalHeight,x-20,32,40,40*f.naturalHeight/f.naturalWidth);}
   for(let j=0;j<Math.min(14,a.length,sh);j++){const m=a[j],z=m.cv?0:(glass(m),0),d=m.big?11:7.5;c.drawImage(m.cv,x-27+(j%7)*8+z,(j<7?82:75)-(m.big?3:0)-(sh-j<3?3:0),d,d);}
   const n=String(q[1]),w=textW(c,q[0],8)+textW(c,n,12,'J')+12;panel(c,x-w/2,90,w,11.5,q[1]===top?'#ffe08a':'#fff4dc',{flat:1});text(c,q[0],x-w/2+4,95,8,INK);text(c,n,x+w/2-4,95.2,12,INK,'right','J');});c.restore();
  const n=r.points==null?this.count('me'):r.points;text(c,n+(n===1?' marble':' marbles'),160,114.5,17,INK,'center','J');text(c,r.best!=null&&r.best>0?(r.newBest&&r.won?'Your best so far!':'Best: '+r.best):'Most marbles wins.',160,126.5,10,r.newBest&&r.won?'#2f8f73':'#6b5a45','center');
  if(r.coins){P.coin(c,143,131.5);text(c,'+'+r.coins,158,137.5,15,'#8a5a32','left','J');}
  const btn=(q,s,main,sel)=>{panel(c,q.x,q.y,q.w,q.h,main?(on?'#3aa587':P.TEAL):P.CREAM,main?{lip:'#8fdcc0',foot:'#1c5c49'}:{});text(c,s,q.x+q.w/2-(main&&k?8:0),q.y+q.h/2-0.8,main?14:11,main?'#fff':INK,'center',main?'J':0);if(main&&k){step(c,q.x+q.w-20,q.y+4,12,q.h-9,INK);step(c,q.x+q.w-19,q.y+5,10,q.h-11,P.CREAM);text(c,'E',q.x+q.w-14,q.y+q.h/2-0.8,11,INK,'center','J');}if(sel){c.strokeStyle=GOLD;c.lineWidth=2;c.strokeRect(q.x-2,q.y-2,q.w+4,q.h+4);c.lineWidth=1;}};
  btn(b.again,'Again',false,k&&rt.resultSel===0);btn(b.go,'Go on',true,k&&rt.resultSel===1);};
 /* everything they can say, for the recordings */
 g.allLines=function(){const o=[],add=q=>{if(!Array.isArray(q)){for(const k in q)add(q[k]);return;}(Array.isArray(q[0])?q:[q]).forEach(l=>o.push([l[0],l[1]]));};for(const k in SAY)add(SAY[k]);return o;};
 return g;});
})();
