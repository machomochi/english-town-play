/* EnglishTown fun break: Kite Flying (Green Park, the picnic lawn, with Auntie Fen). April, opens on day 4 (plans/04-april/april-plan.md, "Fun breaks").
   Auntie Fen lends her a kite from her cart. The wind is patchy: the white swirls show where it blows. Inside the wind the kite
   climbs, outside it sinks. She steers the kite left and right to keep it in the wind as the wind wanders, and to reach the
   ribbons that float by (a gold ribbon high up is worth two). Every few seconds a gust shoves the kite sideways (an arrow warns
   first). Higher is harder: the wind is narrower up there. If the kite comes down into the trees, the round ends.
   One minute a round; a good round is 8 ribbons (10 at level 2, 12 at level 3). The score is the ribbons caught.
   In April the setting is Qujiang in Chang'an (751): Auntie Yu's paper kites, the pagoda, the city wall, willows, ladies' skirts
   hung up as a tent on the grass (they really did). It is one theme, drawChangan() below; every other month keeps the old look.
   Controls (style 'slide', like Farm Basket): the arrows or A and D, or a finger or the mouse held down anywhere (the kite
   follows it sideways). No English test (a fun break): Auntie Fen just calls out. On the fun frame (fun.js): no hearts, a best
   score, a stamp, at most 2 coins. Needs minigames.js and fun.js loaded first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register||!MiniGames.fun)return;
const {W,H,K,R,txt,wtxt,frame,rnd,pick,person,Sound,PAL,clockBar}=MiniGames.lib;
const TOP=18,LOW=124,TIME=60;            /* the highest the string lets it go, the tree tops (it comes down there), seconds a round */
const LV=[null,{need:8,hw:46,drift:26,gust:[6,8],push:62,sink:28,steer:105},{need:10,hw:39,drift:34,gust:[5,7],push:76,sink:32,steer:112},{need:12,hw:33,drift:42,gust:[4,6],push:90,sink:36,steer:118}];
const FEN={k:K,h:'#6a6a6a',s:'#f0c9a0',p:'#d9734a',b:'#4a4a52',sheet:'grandma'};
const LINES={start:"Up it goes! Keep it in the wind.",gust:'Here comes the wind!',low:"Careful, it's coming down!",gold:'Oh, a gold one!'};
const KITE=['#d2483c','#f2b632','#2f6cb8','#2e8b57'];

/* a straight line of single pixels (the string), crisp at any slope */
function line(c,x0,y0,x1,y1,col){x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);
 const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx+dy;c.fillStyle=col;
 for(let i=0;i<400;i++){c.fillRect(x0,y0,1,1);if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx;}if(e2<=dx){e+=dx;y0+=sy;}}}

/* ---------- April: the kite corner at Qujiang ---------- */
const CA={};
function changan(){if(CA.bg)return CA;const T=MiniGames.tang,{mk,outl,blob,roof}=T,rd=T.seed(28),I='#2b1c1a';
 CA.bg=mk(640,360,P=>{
  const top=[126,186,222],bot=[246,234,204];for(let y=0;y<216;y++)for(let x=0;x<640;x+=2){const f=Math.min(1,Math.max(0,(y+((x/2+y)%2?3:-3)*2)/212)),q=Math.round(f*14)/14;if(x===0||y%2)P(x,y,x===0?640:2,1,'rgb('+top.map((v,i)=>Math.round(v+(bot[i]-v)*q)).join(',')+')');}
  for(let x=0;x<640;x++){const a=30+Math.sin(x*0.011)*14+Math.sin(x*0.031+2)*7,b=16+Math.sin(x*0.017+4)*8+Math.sin(x*0.05)*3;P(x,204-a,1,a,'#c3cdbb');P(x,204-b,1,b,'#adbfa4');}
  /* the city wall and its gate tower, pale with distance */
  for(let x=0;x<640;x++)for(let y=0;y<24;y++)P(x,196+y,1,1,y%7===6?'#c8a678':(x%14<8||y>3)?'#dcbd90':'#e9d8b4');for(let x=0;x<640;x+=70)P(x,200,8,20,'#cfae80');
  P(424,176,92,44,'#d2b083');P(460,198,20,22,'#8d6c55');const rf=(x,y,w,h)=>{for(let r=0;r<h;r++){const q=Math.round((h-r)*1.3);P(x+q,y+r,w-2*q,1,r%3===2?'#7f8389':'#94989d');}P(x-3,y+h-1,w+6,2,'#74787e');P(x+h*1.3-2,y-2,w-h*2.6+4,2,'#74787e');};
  P(436,160,68,16,'#efe4cc');for(let q=0;q<6;q++)P(438+q*12,160,3,16,'#bf6a5a');rf(426,148,88,12);P(446,138,48,10,'#efe4cc');for(let q=0;q<4;q++)P(449+q*13,138,3,10,'#bf6a5a');rf(438,127,64,11);
  /* the Wild Goose Pagoda, seven floors */
  for(let k=0;k<7;k++){const w=64-k*7,y=196-k*20,x=112-w/2;P(x,y,w,20,'#cda37a');P(x,y,3,20,'#dfbd95');P(x+w-6,y,6,20,'#b98c66');for(let q=6;q<w-6;q+=9)P(x+q,y+4,1,16,'#bd926b');P(x-5,y-2,w+10,3,'#a47a5a');P(x-3,y+1,w+6,1,'#8d664c');P(x-4,y-3,w+8,1,'#e6c8a0');P(108,y+8,8,11,'#7d5848');P(109,y+7,6,1,'#7d5848');}
  P(98,66,28,7,'#a47a5a');P(102,60,20,6,'#a47a5a');P(108,48,8,12,'#8d664c');P(110,40,4,8,'#8d664c');P(98,65,28,1,'#e6c8a0');
  /* the pool, and a pavilion standing in it */
  P(0,220,640,34,'#8dbfc4');for(let i=0;i<120;i++){const x=rd()*640,y=222+rd()*30;P(x,y,6+rd()*16,1,rd()<0.6?'#b4d9d8':'#74a9b2');}P(0,220,640,1,'#6d8f86');
  P(548,238,66,4,'#8a6a50');for(let q=0;q<5;q++)P(552+q*14,212,3,26,'#b3302a');P(552,228,58,2,'#b3302a');for(let q=0;q<5;q++)P(552+q*14,242,3,7,'#6d5444');roof(P,540,196,82,14);
  /* the grass, with flowers */
  for(let y=252;y<360;y++)for(let x=0;x<640;x+=2){const n=rd();P(x,y,2,1,n<0.07?'#7fa84a':n<0.12?'#b0c96a':y<256?'#86a550':'#98b858');}
  for(let i=0;i<150;i++){const x=rd()*636,y=262+rd()*94;P(x,y,1,4,'#6f9440');P(x+2,y-1,1,5,'#7fa84a');P(x+4,y+1,1,3,'#6f9440');}
  for(let i=0;i<60;i++){const x=rd()*634,y=266+rd()*88,cc=['#f8c9d3','#fff6dc','#f2c14a'][i%3];P(x,y,3,3,'#6f9440');P(x,y,3,2,cc);P(x+1,y,1,1,'#fff');}
  /* willows along the water: where a falling kite ends */
  [[-6,246,40],[74,254,30],[196,250,36],[262,256,28],[352,248,38],[432,256,28],[506,252,32],[640,246,40]].forEach(([x,y,r],i)=>{P(x-4,y+18,8,30,I);P(x-3,y+18,6,30,'#6b4a30');P(x-3,y+18,2,30,'#94704a');blob(P,rd,x,y,r,17,['#55702f','#7c9a3e','#a9c25a']);
   for(let k=0;k<26;k++){const sx=x-r+rd()*r*2,l=18+rd()*22;for(let q=0;q<l;q+=2)P(sx+Math.sin(q*0.12+k)*1.5,y+2+q,2,2,['#55702f','#6f8d39','#8fae49','#b4cb66'][k%4]);}});
  /* spring picnic: skirts hung on a line as a tent, a red cloth, a tray of cakes, a wine jug */
  [[424,266],[486,262],[548,266]].forEach(([x,y])=>{P(x-1,y-1,5,62,I);P(x,y,3,60,'#c99556');P(x,y,1,60,'#e6c98a');});P(426,268,124,1,I);
  [['#c8322c','#e8584a','#8e2320'],['#3e8a7a','#6db3a0','#2a6256'],['#e0a03a','#f3c86a','#ab7424'],['#c8322c','#e8584a','#8e2320']].forEach((q,i)=>{const x=430+i*29;for(let y=0;y<40;y++){const w=12+Math.round(y*0.36),x0=x+13-w/2;P(x0-1,269+y,w+2,1,I);for(let k=0;k<w;k++)P(x0+k,269+y,1,1,k%5===0?q[2]:k%5===1?q[1]:q[0]);}P(x+7,269,12,3,'#f3e2b4');P(x+2,308,24,2,q[2]);});
  for(let y=0;y<30;y++){const x0=424-y*0.7;P(x0-1,318+y,128+y*0.6,1,I);P(x0,318+y,126+y*0.6,1,y<3||y>26?'#e9b949':'#a3262c');}P(436,324,96,1,'#d2564a');P(430,340,104,1,'#7a1d20');
  outl(P,[[446,326,34,6,'#7a4a2c']]);P(446,326,34,2,'#b5784a');[450,458,466,472].forEach((x,i)=>{outl(P,[[x,322,5,4,i%2?'#f3e2b4':'#f0b06a']]);});outl(P,[[500,322,8,12,'#d9dde2'],[502,317,4,5,'#d9dde2'],[508,325,3,5,'#d9dde2']]);P(500,322,2,12,'#fff');outl(P,[[516,330,6,4,'#d9dde2'],[490,334,6,4,'#d9dde2']]);
  /* Auntie Yu's rack of kites */
  [[18,250],[116,250]].forEach(([x,y])=>{P(x-1,y-1,6,88,I);P(x,y,4,86,'#a9b04a');P(x,y,1,86,'#d2d77a');for(let q=12;q<84;q+=18)P(x,y+q,4,1,'#6f7a2c');});[[14,258],[14,296]].forEach(([x,y])=>{P(x-1,y-1,114,5,I);P(x,y,112,3,'#a9b04a');P(x,y,112,1,'#d2d77a');});});
 /* the kites: a hawk of paper on split bamboo (hers), and smaller ones on the rack */
 const bird=(P,w,h,a,b,d)=>{const m=w>>1;for(let y=0;y<h;y++)for(let x=0;x<=m;x++){const u=x/m,v=y/h;const wing=v>0.18+u*0.1&&v<0.5-u*u*0.16+Math.sin(u*9)*0.025,body=u<0.13&&v>0.04&&v<0.7,head=u<0.1&&v<0.16,tail=v>=0.62&&u<0.1+(v-0.62)*0.75&&!(v>0.86&&u<(v-0.86)*0.9);
   if(!(wing||body||head||tail))continue;let cc=a;if(wing&&u>0.62)cc=b;else if(wing&&v>0.36)cc=d;else if(tail)cc=(Math.floor((u+v)*14)%3===0)?b:d;else if(body&&u<0.05)cc='#fff6dc';P(m+x,y,1,1,cc);P(m-x,y,1,1,cc);}};
 const edge=(im)=>mk(im.width+2,im.height+2,(P,g)=>{[[0,1],[2,1],[1,0],[1,2]].forEach(([x,y])=>g.drawImage(im,x,y));g.globalCompositeOperation='source-in';P(0,0,im.width+2,im.height+2,I);g.globalCompositeOperation='source-over';g.drawImage(im,1,1);});
 const big=edge(mk(58,46,P=>{bird(P,57,46,'#c8322c','#f2b632','#2f5f8e');P(24,5,2,2,'#fff');P(31,5,2,2,'#fff');P(25,6,1,1,I);P(31,6,1,1,I);P(27,8,3,3,'#f2b632');for(let x=4;x<54;x++)if(x%2)P(x,13,1,1,'#f3e2b4');P(16,16,4,3,'#fff6dc');P(38,16,4,3,'#fff6dc');P(17,17,2,1,'#c8322c');P(39,17,2,1,'#c8322c');}));
 CA.kite=[-2,-1,0,1,2].map(k=>mk(76,58,(P,g)=>{for(let x=0;x<big.width;x++)g.drawImage(big,x,0,1,big.height,x+8,5+Math.round((x-big.width/2)*k*0.09),1,big.height);}));
 const small=(a,b,d)=>edge(mk(30,26,P=>bird(P,29,26,a,b,d)));CA.rack=[small('#2f7f7a','#f2b632','#c8322c'),small('#f2b632','#c8322c','#2f5f8e'),small('#e59bb0','#fff6dc','#b3405e')];
 CA.swirl=mk(34,14,P=>{const w='#ffffff';P(0,9,24,1,w);P(4,10,16,1,w);P(24,8,3,1,w);P(27,6,2,2,w);P(28,3,1,3,w);P(26,1,2,2,w);P(23,0,3,1,w);P(21,1,2,2,w);P(21,3,2,2,w);P(23,5,2,1,w);});
 CA.ribbon=g=>{const a=g?'#f2b632':'#e0508a',l=g?'#ffe08a':'#f79abf',d=g?'#a8701a':'#9a2c5c';return mk(26,30,P=>{outl(P,[[2,3,9,8,a],[15,3,9,8,a],[10,4,6,6,d],[6,11,4,14,a],[16,11,4,12,a]]);P(3,4,6,2,l);P(16,4,6,2,l);P(4,7,4,2,d);P(18,7,4,2,d);P(6,12,1,12,l);P(16,12,1,10,l);P(6,23,2,2,d);P(18,21,2,2,d);});};CA.rib=[CA.ribbon(false),CA.ribbon(true)];
 CA.cloud=mk(96,26,P=>{[[14,12,70,9],[24,6,34,8],[50,3,20,10],[4,16,86,5]].forEach(([x,y,w,h])=>P(x,y,w,h,'#fffaf0'));P(8,20,80,2,'#eadfc6');P(24,6,30,1,'#ffffff');P(20,16,56,2,'#f6ecd6');});
 return CA;}
const april=()=>!!(MiniGames.tang&&MiniGames.tang.on());

MiniGames.titles.kite='Kite Flying';
MiniGames.register('kite',function(){const APR=april();
 const g={voice:APR?'kiteyu':'fong',controls:'slide',cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:'KITE FLYING',hearHint:false,hintKey:false,
  card:{host:APR?'Auntie Yu':'Auntie Fen',who:APR?MiniGames.tang.face('kiteyu'):undefined,goal:'Keep the kite in the wind. Catch the ribbons!'}};
 g.makeWords=function(list,ctx,opts){this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));return [];};
 g.init=function(rt){this.rt=rt;MiniGames.fun(rt,this,{better:'more',unit:n=>n+(n===1?' ribbon':' ribbons'),hud:c=>this.hud(c)});
  const L=this.L=LV[this.level];this.p={x:160,y:70};this.vy=0;this.vx=0;this.time=TIME;this.score=0;this.rib=[];this.ribT=1.2;
  this.wx=160;this.wt=160;this.wtT=5;/* a calm start: the wind stays over her for the first five seconds */this.gust=null;this.gustT=rnd(L.gust[0],L.gust[1]);this.puffs=[];
  this.over=0;this.done=false;this.started=false;this.lowT=0;this.tail=[];this.msg='';this.msgT=0;this.autoX=160;this.autoT=0;
  for(let i=0;i<10;i++)this.tail.push({x:160,y:80+i*3});
  for(let i=0;i<26;i++)this.puffs.push({u:Math.random(),y:rnd(TOP,LOW),s:rnd(0.6,1.2)});};
 g.begin=function(){this.rt.lockT=0.4;};   /* a breath before she steers, so the joystick is up before the first gust */
 g.drawHelp=function(){};
 /* how wide the wind is at this height: narrower higher up */
 g.hw=function(y){return this.L.hw*(0.55+0.45*Math.max(0,Math.min(1,(y-TOP)/(LOW-TOP))));};
 g.inWind=function(x,y){return Math.abs(x-this.wx)<=this.hw(y);};
 g.hud=function(c){frame(c,4,4,72,16,'#fdf8ec');wtxt(c,this.score+' / '+this.L.need,40,12,K,9);
  if(APR)MiniGames.tang.blit(c,changan().rib[0],8,5);else{R(c,9,8,3,8,K);R(c,10,9,1,6,'#d2483c');}clockBar(c,110,4,100,Math.max(0,this.time/TIME));};
 g.spawn=function(){const hi=Math.random()<0.2+this.level*0.08,y=hi?rnd(TOP+4,48):rnd(52,112);
  this.rib.push({x:rnd(30,290),y,gold:hi,t:0,life:rnd(8,11),ph:Math.random()*6});};
 g.say=function(s){this.msg=s;this.msgT=1.6;this.rt.say(s);};
 g.end=function(won,text){if(this.done)return;this.done=true;this.over=won?0.8:1.4;this.res={won,score:this.score,text};
  if(won)Sound.right&&Sound.right(4);else{Sound.wrong();this.rt.shake&&this.rt.shake(0.3);}};
 g.update=function(dt){const rt=this.rt,L=this.L,p=this.p;if(this.msgT>0)this.msgT-=dt;
  if(this.over>0){this.over-=dt;if(this.done&&!this.res.won)p.y=Math.min(150,p.y+60*dt);if(this.over<=0)rt.funEnd(this.res);return;}
  if(this.done)return;
  if(!this.started){this.started=true;this.say(LINES.start);}
  this.time-=dt;if(this.time<=0){this.time=0;const w=this.score>=L.need;this.end(w,w?'You caught '+this.score+' ribbons!':"Time's up! "+this.score+(this.score===1?' ribbon.':' ribbons.'));return;}
  /* the wind wanders across the sky */
  this.wtT-=dt;if(this.wtT<=0){this.wtT=rnd(2.5,4.5);let t;do{t=rnd(55,265);}while(Math.abs(t-this.wx)<50);this.wt=t;}
  const dw=this.wt-this.wx;this.wx+=Math.sign(dw)*Math.min(Math.abs(dw),L.drift*dt);
  this.puffs.forEach(f=>{f.u=(f.u+dt*0.35*f.s)%1;});
  /* gusts: an arrow first, then a shove sideways */
  this.gustT-=dt;if(!this.gust&&this.gustT<=0){this.gust={d:Math.random()<0.5?-1:1,warn:1.1,t:1.0};if(Math.random()<0.6)this.say(LINES.gust);}
  if(this.gust){const gu=this.gust;if(gu.warn>0)gu.warn-=dt;else{gu.t-=dt;this.vx=gu.d*L.push;if(gu.t<=0){this.gust=null;this.vx=0;this.gustT=rnd(L.gust[0],L.gust[1]);}}}
  /* her steering: keys or a finger (the runner turns a drag into left / right), or self-play */
  let dir=(rt.held('left')?-1:0)+(rt.held('right')?1:0);
  if(rt.isAuto())dir=this.autoDir(dt);
  p.x+=(dir*L.steer+this.vx)*dt;p.x=Math.max(14,Math.min(306,p.x));
  /* in the wind it climbs, out of it it sinks */
  const want=this.inWind(p.x,p.y)?-44:L.sink;this.vy+=(want-this.vy)*Math.min(1,dt*3);p.y+=this.vy*dt;
  if(p.y<TOP){p.y=TOP;this.vy=Math.max(0,this.vy);}
  if(p.y>LOW-16){this.lowT-=dt;if(this.lowT<=0){this.lowT=6;this.say(LINES.low);}}
  if(p.y>=LOW){this.end(false,'The kite came down! Try again?');return;}
  /* the tail follows */
  let hx=p.x,hy=p.y+7;this.tail.forEach(s=>{s.x+=(hx-s.x)*Math.min(1,dt*14);s.y+=(hy+3-s.y)*Math.min(1,dt*14);hx=s.x;hy=s.y;});
  /* ribbons float by; the kite catches one it touches */
  this.ribT-=dt;if(this.ribT<=0&&this.rib.length<3){this.spawn();this.ribT=rnd(1.4,2.6);}
  this.rib.forEach(r=>{r.t+=dt;r.x+=Math.sin(r.t*0.9+r.ph)*6*dt;});
  for(const r of this.rib){if(r.got)continue;if(Math.abs(r.x-p.x)<11&&Math.abs(r.y-p.y)<11){r.got=true;this.score+=r.gold?2:1;Sound.pick&&Sound.pick();rt.fxRight&&rt.fxRight(r.x,r.y);if(r.gold&&Math.random()<0.5)this.say(LINES.gold);}}
  this.rib=this.rib.filter(r=>!r.got&&r.t<r.life);};
 /* self-play: stay in the wind when low, go for the nearest ribbon, drop out of the wind to reach a low one.
    In a sloppy check run it now and then steers the wrong way for a moment. It stops steering after 70 s so a check run ends. */
 g.autoDir=function(dt){const p=this.p,rt=this.rt;this.autoT-=dt;
  if(this.autoT<=0){this.autoT=0.12;let tx=this.wx;
   const r=this.rib.filter(r=>!r.got).sort((a,b)=>Math.abs(a.x-p.x)+Math.abs(a.y-p.y)-Math.abs(b.x-p.x)-Math.abs(b.y-p.y))[0];
   if(r&&p.y<LOW-50){const hw=this.hw(p.y);
    if(p.y>r.y+6)tx=Math.max(this.wx-hw*0.6,Math.min(this.wx+hw*0.6,r.x));
    else if(p.y<r.y-6)tx=Math.abs(r.x-this.wx)>hw+8?r.x:(r.x<this.wx?this.wx-hw-14:this.wx+hw+14);
    else tx=r.x;}
   if(this.gust&&this.gust.warn<=0)tx-=this.gust.d*30;
   if(rt.err&&Math.random()<rt.err*0.4)tx=p.x+(Math.random()<0.5?-80:80);
   if(rt.t>70)tx=p.x;
   this.autoX=tx;}
  const d=this.autoX-p.x;return Math.abs(d)<3?0:Math.sign(d);};
 g.draw=function(c,t){if(APR){this.drawChangan(c,t);return;}const p=this.p,L=this.L;
  /* the sky over Green Park, far hills, the tree line, the picnic lawn */
  const sky=['#9fd0ec','#a9d5ee','#b4daf0','#bfdff1','#cae5f3','#d5eaf5'];sky.forEach((col,i)=>R(c,0,i*22,W,22,col));
  [[30,20],[150,34],[250,16]].forEach(([x,y],i)=>{const cx=Math.round((x+t*(3+i))%(W+60))-30;R(c,cx,y,34,7,'#f7fbfd');R(c,cx+6,y-4,20,5,'#f7fbfd');R(c,cx+4,y+6,26,2,'#e4eff6');});
  for(let x=0;x<W;x+=32){const h=10+((x*7)%13);R(c,x,118-h,34,h+6,'#9cc59a');}
  for(let x=-6;x<W;x+=18){const h=8+((x*5)%7);R(c,x,LOW-h+4,20,h+8,'#3f7a46');R(c,x+3,LOW-h+2,14,5,'#4f8f52');}
  R(c,0,LOW+10,W,H-LOW-10,'#6fae5a');for(let y=LOW+14;y<H;y+=6)for(let x=(y%12);x<W;x+=22)R(c,x,y,2,1,'#5f9c4c');
  /* picnic blankets, a basket, Auntie Fen's kite cart */
  R(c,214,150,44,16,K);for(let i=0;i<4;i++)for(let j=0;j<2;j++)R(c,215+i*11,151+j*7,11,7,(i+j)%2?'#f3f5f6':'#d2483c');
  R(c,240,144,12,9,K);R(c,241,145,10,7,'#c8a46a');R(c,243,141,6,2,K);
  R(c,22,138,40,22,K);R(c,23,139,38,20,'#c0504d');R(c,23,139,38,4,'#e8d8b0');R(c,26,160,6,6,K);R(c,52,160,6,6,K);
  KITE.forEach((col,i)=>{const kx=28+i*9,ky=128;R(c,kx,ky,7,9,K);R(c,kx+1,ky+1,5,7,col);});
  person(c,72,170,FEN,0,true,true);
  /* the wind: white swirls drifting through where it blows */
  this.puffs.forEach(f=>{const hw=this.hw(f.y),x=Math.round(this.wx-hw+f.u*hw*2),a=Math.sin(f.u*Math.PI);if(a<0.15)return;
   c.globalAlpha=0.55*a;R(c,x,Math.round(f.y),7,1,'#ffffff');R(c,x+5,Math.round(f.y)-1,3,1,'#ffffff');c.globalAlpha=1;});
  /* a gust coming: arrows at the side it blows from */
  if(this.gust){const gu=this.gust,on=gu.warn>0?Math.sin(t*14)>0:true,x0=gu.d>0?10:W-30;if(on)for(let k=0;k<3;k++){const y=50+k*24,x=x0+(gu.warn>0?0:Math.round(((t*120)%30)*gu.d));
   R(c,x,y,16,2,'#ffffff');for(let r=0;r<4;r++)R(c,gu.d>0?x+16+r:x-1-r,y-3+r,1,8-r*2,'#ffffff');}}
  /* ribbons */
  this.rib.forEach(r=>{const x=Math.round(r.x),y=Math.round(r.y),f=r.life-r.t<1.5&&Math.sin(t*12)>0,col=r.gold?'#f2b632':'#ef6fa0',dk=r.gold?'#b07a12':'#b0406e';if(f)return;
   R(c,x-4,y-3,9,5,K);R(c,x-3,y-2,3,3,col);R(c,x+1,y-2,3,3,col);R(c,x-1,y-2,3,3,dk);
   const s=Math.round(Math.sin(t*6+r.ph));R(c,x-2,y+2,2,4+s,K);R(c,x+1,y+2,2,4-s,K);R(c,x-2,y+2,1,3+s,col);R(c,x+2,y+2,1,3-s,col);});
  /* the string from her hands, the kite and its tail */
  const hx=Math.round(160+(p.x-160)*0.2),fy=174;
  line(c,hx+5,fy-20,p.x,p.y+6,'#5d5850');
  this.tail.forEach((s,i)=>{if(i%2)R(c,Math.round(s.x),Math.round(s.y),1,2,'#5d5850');else{R(c,Math.round(s.x)-2,Math.round(s.y),5,3,K);R(c,Math.round(s.x)-1,Math.round(s.y)+1,3,1,KITE[(i/2)%4]);}});
  const kx=Math.round(p.x),ky=Math.round(p.y),tilt=Math.round(Math.max(-2,Math.min(2,(this.vx/30)+(this.rt.held('left')?-1:0)+(this.rt.held('right')?1:0))));
  for(let r=0;r<8;r++){const w=r*2+1;R(c,kx-r-1+Math.round(tilt*(r-7)/7),ky-7+r,w+2,1,K);}for(let r=0;r<6;r++){const w=(5-r)*2+1;R(c,kx-6+r+tilt,ky+1+r,w+2,1,K);}
  for(let r=1;r<8;r++){const w=r*2-1;R(c,kx-r+Math.round(tilt*(r-7)/7),ky-7+r,Math.ceil(w/2),1,'#d2483c');R(c,kx+Math.round(tilt*(r-7)/7),ky-7+r,Math.ceil(w/2),1,'#f2b632');}
  for(let r=0;r<5;r++){const w=(5-r)*2-1;R(c,kx-5+r+tilt,ky+1+r,Math.ceil(w/2),1,'#2f6cb8');R(c,kx+tilt,ky+1+r,Math.ceil(w/2),1,'#2e8b57');}
  R(c,kx+tilt,ky-6,1,12,K);R(c,kx-6,ky,13,1,K);
  /* her, holding the string */
  person(c,hx,fy,PAL.me,0,false,true);
  if(this.msgT>0&&this.msg){const sw=Math.min(240,MiniGames.lib.txtW(c,this.msg,9,true)+14);frame(c,160-sw/2,26,sw,14,'#fff8d6');wtxt(c,this.msg,160,33,K,9);}};
 /* April: the same play over Qujiang */
 g.drawChangan=function(c,t){const T=MiniGames.tang,A=changan(),p=this.p,half=v=>Math.round(v*2)/2,day=((window.ET&&ET.S&&ET.S()||{}).day|0);
  T.blit(c,A.bg,0,0);[[20,8,3],[150,30,4.5],[262,14,2.4]].forEach(([x,y,v])=>T.blit(c,A.cloud,(x+t*v)%(W+60)-50,y));
  for(let i=0;i<9;i++){const x=(i*71+t*(3+i%3))%W,y=112+(i*5)%13;R(c,x,y,5,0.5,'#e4f4f0');}
  A.rack.forEach((im,i)=>{const s=Math.round(Math.sin(t*2+i*1.7))*0.5;R(c,17+i*17,130,0.5,3,K);T.blit(c,im,9.5+i*17,133+s);});T.blit(c,A.rack[1],18,152);T.blit(c,A.rack[0],38,152);
  T.person(c,74,171,'kiteyu','right',0);T.person(c,210,166,'5','right',0);T.person(c,262,163,'3','left',0);
  if(day>=28)T.person(c,104,173,'five','right',Math.floor(t*4)&3);
  /* the wind: white curls, and petals racing along inside it */
  this.puffs.forEach((f,i)=>{const hw=this.hw(f.y),x=this.wx-hw+f.u*hw*2,a=Math.sin(f.u*Math.PI);if(a<0.15)return;
   c.globalAlpha=Math.min(1,1.3*a);if(i%3)T.blit(c,A.swirl,x-8,f.y);else{const y=half(f.y+Math.sin(f.u*9+i)*4);R(c,half(x),y,2,1.5,'#fbd3dc');R(c,half(x)+0.5,y+1,1.5,1,'#ea9db4');}c.globalAlpha=1;});
  if(this.gust){const gu=this.gust,on=gu.warn>0?Math.sin(t*14)>0:true,x0=gu.d>0?10:W-30;if(on)for(let k=0;k<3;k++){const y=50+k*24,x=x0+(gu.warn>0?0:Math.round(((t*120)%30)*gu.d));
   R(c,x-1,y-1,18,4,K);R(c,x,y,16,2,'#ffffff');for(let r=0;r<5;r++)R(c,gu.d>0?x+16+r:x-1-r,y-4+r,1,10-r*2,K);for(let r=0;r<4;r++)R(c,gu.d>0?x+16+r:x-1-r,y-3+r,1,8-r*2,'#ffffff');}}
  this.rib.forEach(r=>{if(r.life-r.t<1.5&&Math.sin(t*12)>0)return;T.blit(c,A.rib[r.gold?1:0],r.x-6.5,r.y-6+Math.sin(t*3+r.ph));if(r.gold&&Math.floor(t*5+r.ph)%3===0)R(c,r.x+4,r.y-6,1,1,'#fff');});
  /* the string from her hand, the kite and its paper tail */
  const hx=Math.round(160+(p.x-160)*0.2),fy=174;c.save();c.scale(0.5,0.5);line(c,(hx+6)*2,(fy-17)*2,p.x*2,(p.y+2)*2,'#6a4426');c.restore();
  const tc=['#c8322c','#fff6dc','#2f5f8e','#f2b632'];this.tail.forEach((s,i)=>{const x=half(s.x),y=half(s.y+8);if(i%2)R(c,x,y,0.5,3,'#6a4426');else{const w=5-i*0.25;R(c,x-w/2-0.5,y-0.5,w+1,3.5,K);R(c,x-w/2,y,w,2.5,tc[(i/2)%4]);R(c,x-w/2,y,w,0.5,'#fff6dc');}});
  const k=Math.max(0,Math.min(4,2+Math.round((this.vx/40)+(this.rt.held('left')?-1:0)+(this.rt.held('right')?1:0))));T.blit(c,A.kite[k],p.x-19,p.y-13);
  T.person(c,hx,fy,'her','right',0);
  if(this.msgT>0&&this.msg){const sw=Math.min(240,MiniGames.lib.txtW(c,this.msg,9,true)+14);frame(c,160-sw/2,26,sw,14,'#fff8d6');wtxt(c,this.msg,160,33,K,9);}};
 g.allLines=function(){return Object.values(LINES).map(s=>[APR?'kiteyu':'fong',s]);};
 return g;
});
})();
