/* EnglishTown fun break: Kite Flying (Green Park, the picnic lawn, with Auntie Fen). April, opens on day 4 (plans/04-april/april-plan.md, "Fun breaks").
   Auntie Fen lends her a kite from her cart. The wind is patchy: the white swirls show where it blows. Inside the wind the kite
   climbs, outside it sinks. She steers the kite left and right to keep it in the wind as the wind wanders, and to reach the
   ribbons that float by (a gold ribbon high up is worth two). Every few seconds a gust shoves the kite sideways (an arrow warns
   first). Higher is harder: the wind is narrower up there. If the kite comes down into the trees, the round ends.
   One minute a round; a good round is 8 ribbons (10 at level 2, 12 at level 3). The score is the ribbons caught.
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

MiniGames.titles.kite='Kite Flying';
MiniGames.register('kite',function(){
 const g={voice:'fong',controls:'slide',cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:'KITE FLYING',hearHint:false,hintKey:false,
  card:{host:'Auntie Fen',goal:'Keep the kite in the wind. Catch the ribbons!'}};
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
  R(c,9,8,3,8,K);R(c,10,9,1,6,'#d2483c');clockBar(c,110,4,100,Math.max(0,this.time/TIME));};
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
 g.draw=function(c,t){const p=this.p,L=this.L;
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
 g.allLines=function(){return Object.values(LINES).map(s=>['fong',s]);};
 return g;
});
})();
