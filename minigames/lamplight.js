/* EnglishTown fun break: Lamp in the Window (August, Stillwater; Mist Point, from day 25). Plan: plans/08-august/mini-games.md.
   The evening is deep gold and the mist lies on the lake. Far out in it is one small warm light: Daniel's lamp. He blinks a
   pattern, short and long, and she blinks it back with her own brass lamp: she holds the shutter open, a moment or longer (while
   she holds, her blink grows on the rail and clicks when it is long). Each time it is right he adds one more blink, his boat comes
   a little nearer and the mist gets thinner: she sees the shape of his boat, and then him, waving.
   A miss, or no answer: he blinks it again, patiently. After three misses it is over for tonight. One time in each pattern she may
   ask him to do it again (the button beside the pause). Level 1 starts with two blinks and slow ones, 2 and 3 with three, faster.
   The first patterns of level 1, and a pattern she missed twice, stay on the rail as faint shapes.
   Controls: press and hold anywhere, or hold one key (E, Enter, Space or an arrow). No English test and no hearts (fun.js): the
   score is the longest pattern she gave back. Pictures: sw-lamplight-* (tools/draft/stillwater/lamplight.py).
   Needs minigames.js, parts.js, stage.js, fun.js, timekit.js. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage||!MiniGames.fun)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{Sound,pic,rnd}=L,{R,step,text,textW,panel,wood,INK,GOLD,CREAM,TEAL}=P;
const A='assets/world/sw-lamplight-',BACK=A+'back.png',MIST=A+'mist.png',BOAT=A+'boat.png',LAMP=A+'lamp.png',RAIL=A+'rail.png',V='nar',WL=176,CUT=70,TOP=12;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k;
/* per level: how many blinks he starts with, how many make a good evening, his short and long blink, the gap, from when a hold is long */
const LV=[null,{from:2,need:5,s:0.26,l:0.86,gap:0.36,hold:0.42},{from:3,need:6,s:0.22,l:0.7,gap:0.3,hold:0.38},{from:3,need:7,s:0.18,l:0.58,gap:0.25,hold:0.34}];
const SAY={hi:"There's his light! He's blinking at me.",me:'Now I can answer him.',near:"He's a little closer now!",boat:'Look, I can see his boat!',wave:"He's waving! Hi, Daniel!",miss:['Oh no. One more time, please!',"Sorry! He's doing it again for me."],bye:'See you soon, Daniel.',lose:'See you tomorrow, Daniel!'};
const HIGH=587,DEEP=392;/* a short blink sounds high, a long one deep: hers and his the same */
/* a flat round light, in whole pixels */
const glow=(c,x,y,r,f,a)=>{c.globalAlpha=a;MiniGames.time.disc(c,x,y,r,f);c.globalAlpha=1;};

MiniGames.titles.lamplight='Lamp in the Window';
MiniGames.register('lamplight',function(){
 const g={voice:V,controls:'tap',view:{minH:288},cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:'LAMP IN THE WINDOW',hearHint:false,hintKey:false,
  card:{host:'Chloe',face:MiniGames.time.who.her.face,goal:'Watch his lamp. Then blink the same back to him!'}};
 g.makeWords=function(list,ctx,opts){this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));return [];};
 g.init=function(rt){this.rt=rt;MiniGames.fun(rt,this,{better:'more',unit:n=>n+(n===1?' blink':' blinks')});this.frame(rt);this.fin=new S.Finger(this);S.preload([BACK,MIST,BOAT,LAMP,RAIL]);
  const v=this.L=LV[this.level];this.seq=[];for(let i=0;i<v.from;i++)this.more();this.sent=[];this.bad=0;this.tries=0;this.best=0;this.near=0;this.nearNow=0;this.shut=0;this.lit=0;this.his=0;this.hold=-1;this.ph='hello';this.w=1;this.wave=0;this.idle=0;this.pop=0;this.sky=[];this.asked=false;this.said={};this.fly=[];this.act=0;this.over=null;this.onView(rt.vw);};
 /* never three the same in a row, so a pattern has a shape */
 g.more=function(){const q=this.seq,n=q.length,a=q[n-1],l=n>1&&a===q[n-2]?!a:n===1?!a:Math.random()<0.5;q.push(!!l);};
 g.begin=function(){};g.drawHelp=function(){};
 g.onView=function(v){this.fl=Math.round(v.H-v.bot);this.hor=WL-S.shift(this.rt,CUT);this.top=this.fl-44;this.lx=390;this.ly=this.top+8-208;};
 g.speak=function(s,k){if(k&&this.said[k])return;if(k)this.said[k]=1;S.toast(this,s,Math.max(2,s.length*0.075));S.speak(this.rt,[[V,s]]);};
 g.pace=function(){return Math.max(0.68,1-0.035*(this.seq.length-this.L.from));};
 g.tone=function(l,own){Sound.tone(l?DEEP:HIGH,l?0.55*(own?1:this.pace()):0.26,'sine',own?0.1:0.075);Sound.tone((l?DEEP:HIGH)*2,l?0.4:0.2,'sine',0.018);};

 /* ---------- his turn ---------- */
 g.show=function(){this.ph='show';this.i=-1;this.w=0.7;this.his=0;this.sent=[];this.hold=-1;};
 g.showStep=function(dt){const v=this.L,k=this.pace();this.w-=dt;if(this.w>0)return;
  if(this.his){this.his=0;this.w=v.gap*k;return;}
  this.i++;if(this.i>=this.seq.length){this.ph='turn';this.idle=0;this.act=0;this.i=-1;Sound.tone(784,0.09,'triangle',0.04);return;}
  const l=this.seq[this.i];this.his=l?2:1;this.w=(l?v.l:v.s)*k;this.tone(l);};

 /* ---------- hers: press, hold, let go ---------- */
 g.press=function(){if(this.ph!=='turn'||this.hold>=0)return false;this.hold=0;this.idle=0;this.click=false;Sound.tone(HIGH,0.24,'sine',0.1);return true;};
 g.lift=function(){if(this.hold<0)return;const l=this.hold>=this.L.hold;this.hold=-1;if(this.ph!=='turn')return;const i=this.sent.length,ok=this.seq[i]===l;this.sent.push({l,ok});this.idle=0;
  const s=this.slot(i);this.fly.push({x:s.x,y:s.y,l,t:0});
  if(!ok){this.miss();return;}
  if(this.sent.length>=this.seq.length)this.good();};
 g.good=function(){const rt=this.rt,n=this.seq.length,o=this.spot();this.best=Math.max(this.best,n);this.tries=0;this.ph='good';this.w=1.5;rt.fxRight(320,this.top-18);Sound.right(Math.min(8,n));
  this.near=clamp((n-this.L.from+1)/8,0,1);const seen=n-this.L.from+1;
  if(n>=TOP){this.wave=4;this.finish(true);return;}
  if(seen>=5||n>=7){this.wave=2.8;this.w=3;rt.fxHearts(o.x+34,o.y-66);this.speak(SAY.wave,'wave');if(!this.said.w2){this.said.w2=1;}else Sound.star(1);}
  else if(seen>=3){this.w=2.2;this.speak(SAY.boat,'boat');}else if(seen===1)this.speak(SAY.near,'near');};
 g.miss=function(late){const rt=this.rt;this.bad++;this.tries++;this.ph='miss';this.w=1.5;this.shake=0.35;Sound.wrong();if(!late)rt.fxWrong(this.slot(this.sent.length-1).x,this.top-6);if(this.bad>=3){this.finish(false);return;}this.speak(SAY.miss[this.bad-1]);};
 g.finish=function(full){const won=this.best>=this.L.need;this.ph='bye';this.w=full?3.4:won?2.8:2;if(won)this.wave=Math.max(this.wave,3);this.speak(won?SAY.bye:SAY.lose);this.over={won,score:this.best,text:full?'All the way through the mist!':won?'He saw your light!':this.best?'He saw you! Try again?':'Try again?'};};
 g.again=function(){if(this.ph!=='turn'||this.asked||this.hold>=0||this.rt.isAuto())return;this.asked=true;Sound.pop();this.show();};
 g.onHear=g.onHint=function(){this.again();};
 g.onDown=function(){return this.press();};g.onMove=function(){};
 g.onUp=function(x,y,cancel){if(cancel){this.hold=-1;return;}this.lift();};
 /* one key: down is open, up is shut */
 g.onKeyName=function(k){this.key=k;return false;};g.onAct=function(){if(!this.press())this.key=null;};
 g.onDir=function(a){if(this.press())this.dir=a;};

 g.update=function(dt){const rt=this.rt;S.toastStep(this,dt);if(this.shake>0)this.shake-=dt;if(this.wave>0)this.wave-=dt;this.nearNow+=(this.near-this.nearNow)*Math.min(1,dt*0.9);
  if(this.hold>=0){this.hold+=dt;if(!this.click&&this.hold>=this.L.hold){this.click=true;Sound.tone(DEEP,0.6,'sine',0.11);this.pop=0.25;}if(this.dir&&!rt.keys[this.dir]){this.dir=null;this.lift();}else if(this.hold>2.6)this.lift();}
  if(this.pop>0)this.pop-=dt;
  /* the shutter follows her hand; his light comes and goes a little softer */
  const open=this.hold>=0||this.ph==='bye'&&this.over.won&&this.w<2&&this.w>0.9;this.shut=clamp(this.shut+(open?dt*14:-dt*10),0,1);this.lit=clamp(this.lit+(this.his||this.ph==='bye'&&this.over.won&&this.w<1.1?dt*16:-dt*9),0,1);
  this.fly.forEach(f=>f.t+=dt*1.5);this.fly=this.fly.filter(f=>f.t<1);
  if(this.ph==='hello'){if(!this.said.hi&&this.w<0.6)this.speak(SAY.hi,'hi');this.w-=dt;if(this.w<=0&&!(rt.talkT>0))this.show();}
  else if(this.ph==='show')this.showStep(dt);
  else if(this.ph==='turn'){if(this.hold<0)this.idle+=dt;if(this.idle>1.2&&!this.sent.length&&!rt.isAuto()&&!(rt.talkT>0))this.speak(SAY.me,'me');if(this.idle>8)this.miss(true);}
  else if(this.ph==='good'){this.w-=dt;if(this.w<=0&&!(rt.talkT>0)){this.more();this.asked=false;this.show();}}
  else if(this.ph==='miss'){this.w-=dt;if(this.w<=0&&!(rt.talkT>0))this.show();}
  else if(this.ph==='bye'){this.w-=dt;if(this.w<=0&&!(rt.talkT>0)){this.ph='end';rt.funEnd(this.over);}}
  this.auto(dt);this.fin.step(dt);};
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()||this.ph!=='turn'||f.busy()||this.hold>=0||rt.talkT>0)return;this.act+=dt;if(this.act<0.24)return;this.act=0;
  let l=this.seq[this.sent.length];if(rt.err&&Math.random()<rt.err*(rt.err>0.9?1:0.3))l=!l;f.x=this.lx+140;f.y=this.ly+130;f.go([[f.x,f.y,l?this.L.hold+0.3:0.12]]);};

 /* ---------- the picture ---------- */
 g.spot=function(){const p=this.nearNow,far=this.fl>420?1.5:1,x=Math.round(lerp(214,238,p)),y=Math.round(this.hor+lerp(9,(this.top-this.hor)*0.52,p)+0*far);return {x,y,p};};
 g.slot=function(i){const n=this.seq.length,w=Math.min(38,Math.floor((this.lx-34)/n));return {x:Math.round(205-w*n/2)+w*i+w/2,y:this.top+29,w};};
 g.light=function(c,o,k,t){/* his lamp: a core, its light in the mist, and the bars it lays on the water */
  const p=o.p,big=lerp(1,2,p),{x,y}=this.lampAt(o);
  if(k>0){const f=Math.sin(t*23)>0?1:0;c.globalCompositeOperation='lighter';glow(c,x,y,Math.round((30+f)*big*k),'#ff9a3c',0.13);glow(c,x,y,Math.round((19+f)*big*k),'#ffb452',0.2);glow(c,x,y,Math.round(11*big*k),'#ffd27a',0.4);c.globalCompositeOperation='source-over';
   for(let i=0;i<Math.round(lerp(9,17,p));i++){const w=Math.round((11-i*0.45)*big*(0.7+0.3*Math.sin(i*2.4+Math.floor(t*6)))),yy=o.y+3+i*4;c.globalAlpha=0.85*k*(1-i/20);R(c,x-Math.round(w/2),yy,w,2,i%3?'#ffd98a':'#fff3c4');}c.globalAlpha=1;
   const q=Math.round(3*big);MiniGames.time.disc(c,x,y,q+1,'#ffd060');MiniGames.time.disc(c,x,y,q,'#fffbe0');R(c,x-q-4,y,q*2+8,1,'#ffe9a0');R(c,x,y-q-4,1,q*2+8,'#ffe9a0');}
  else{/* shut: an ember, so she knows where to look */const z=1+Math.round(p*2);c.globalCompositeOperation='lighter';glow(c,x,y,7+z*2,'#ff9a3c',0.12+0.03*Math.sin(t*2));c.globalCompositeOperation='source-over';MiniGames.time.disc(c,x,y,z+1,'#c8702a');R(c,x-z+1,y-1,z,2,'#ffc36a');}};
 g.lampAt=function(o){const z=[.4,.55,.7,.85,1][this.size(o.p)];return {x:o.x-Math.round(27*z),y:o.y-Math.round(45*z)};};
 g.size=p=>Math.min(4,Math.floor(p*5.4));
 g.banks=function(c,n,x,y,a){const im=pic(MIST);if(!im||a<=0.01)return;const q=[[0,60],[64,88],[156,112]][n];c.globalAlpha=a;c.drawImage(im,0,q[0],760,q[1],Math.round(x),Math.round(y),760,q[1]);c.globalAlpha=1;};
 g.lake=function(c,t){const o=this.spot(),p=o.p,v=this.rt.vw,h=this.hor,m=1-p*0.85-(this.wave>0?0.15*Math.min(1,this.wave):0),apart=(1-m)*190,d=n=>Math.sin(t*0.13+n*2)*10,W=-Math.ceil(v.l)-60;
  this.banks(c,0,W-apart*0.5+d(0),h-42,0.8*m+0.1);this.banks(c,0,W+190+apart+d(1),h-26,0.8*m+0.08);
  /* the boat: nothing but a light at first, then a shape, then him */
  const im=pic(BOAT),s=this.size(p),seen=clamp((p-0.16)*4,0,1);if(im&&seen>0){const fr=this.wave>0?1+(Math.floor(t*4)%2):0,by=o.y+Math.round(Math.sin(t*0.9)*1);c.globalAlpha=seen*0.35;c.save();c.translate(0,by*2-2);c.scale(1,-1);c.drawImage(im,fr*128,s*104+52,128,52,o.x-64,by-52,128,52);c.restore();c.globalAlpha=seen;c.drawImage(im,fr*128,s*104,128,104,o.x-64,by-103,128,104);c.globalAlpha=1;}
  this.banks(c,1,W+30-apart*1.2+d(2),h-18,0.62*m);
  this.light(c,o,this.lit,t);
  this.banks(c,1,W+150+apart*1.3+d(3),h+34,0.42*m);const low=(this.top-h)*0.5;this.banks(c,2,W-40-apart*0.8+d(4),h+low-10,0.3*m);if(this.fl>400)this.banks(c,2,W+120+apart+d(5),h+low+70,0.2*m);
  /* her own light goes over the water to him */
  if(this.shut>0){const k=this.shut,x1=this.lx+36,y1=this.ly+118;c.globalCompositeOperation='lighter';const q=this.lampAt(o);for(let x=q.x+4;x<x1;x+=4){const u=(x-q.x)/(x1-q.x),yy=lerp(q.y,y1,u),hh=Math.round(lerp(2,40,u)/2)*2;c.globalAlpha=(0.05+0.13*u)*k;R(c,x,Math.round(yy-hh),4,hh*2,'#ff9a3c');R(c,x,Math.round(yy-hh/2),4,hh,'#ff9a3c');}
   c.globalAlpha=1;glow(c,this.lx+78,y1,Math.round(150*k),'#ff9a3c',0.07);glow(c,this.lx+78,y1,Math.round(104*k),'#ff9a3c',0.1);glow(c,this.lx+78,y1,Math.round(74*k),'#ffb452',0.16);c.globalCompositeOperation='source-over';
   for(let i=0;i<13;i++){const w=Math.round((66-i*2.5)*(0.6+0.4*Math.sin(i*1.9+Math.floor(t*7)))),yy=this.top-6-i*6;if(yy<h+4)break;c.globalAlpha=0.6*k*(1-i/15);R(c,this.lx-34-i*4-Math.round(w/2),yy,w,2,i%3?'#ffc36a':'#ffe9a0');}c.globalAlpha=1;}
  /* each blink she sends flies over the lake to him */
  for(const f of this.fly){const u=f.t*f.t*(3-2*f.t),q=this.lampAt(o),x=Math.round(lerp(this.lx+40,q.x,u)),y=Math.round(lerp(this.ly+118,q.y,u)-Math.sin(u*3.14)*30),w=f.l?16:7;c.globalAlpha=1-u*0.4;step(c,x-w/2-1,y-4,w+2,9,'#ffb452');step(c,x-w/2,y-3,w,7,'#fff6cc');c.globalAlpha=1;}};
 /* one place on the rail: an empty brass hole, or a light in it */
 g.bead=function(c,x,y,w,kind,o){o=o||{};const h=16;x=Math.round(x-w/2);y=Math.round(y-h/2);step(c,x-2,y-2,w+4,h+4,INK);step(c,x-1,y-1,w+2,h+2,o.bad?'#cf4436':o.now?GOLD:'#b87c2a');step(c,x,y,w,h,'#2c1a1c');if(kind==='on'){step(c,x,y,w,h,o.bad?'#8e3a30':'#ffb93c');step(c,x+2,y+2,w-4,h-5,o.bad?'#d2695a':'#ffe58a');R(c,x+4,y+4,Math.max(2,w-10),3,o.bad?'#f0a090':'#fffdf0');}
  else if(kind==='ghost'){c.globalAlpha=0.5;step(c,x+2,y+2,w-4,h-4,'#ffb93c');c.globalAlpha=1;step(c,x+4,y+4,w-8,h-8,'#2c1a1c');}};
 g.rail=function(c,t){const im=pic(RAIL),y=this.top-47,v=this.rt.vw;if(im){c.drawImage(im,0,y);if(v.l>0){c.save();c.scale(-1,1);c.drawImage(im,0,y);c.restore();}if(v.r>0){c.save();c.translate(1280,0);c.scale(-1,1);c.drawImage(im,0,y);c.restore();}}
  const n=this.seq.length,help=this.level===1&&n<=3||this.tries>=2,mine=this.ph==='turn';
  if(this.ph==='hello')return;
  for(let i=0;i<n;i++){const s=this.slot(i),big=Math.min(30,s.w-7),q=this.sent[i],l=this.seq[i],now=mine&&i===this.sent.length,jx=q&&!q.ok&&this.shake>0?Math.round(Math.sin(this.shake*50)*3):0;
   if(q){this.bead(c,s.x+jx,s.y,q.l?big:16,'on',{bad:!q.ok});continue;}
   if(now&&this.hold>=0){const k=clamp(this.hold/this.L.hold,0,1);this.bead(c,s.x,s.y,Math.round(lerp(16,big,k*k)/2)*2,'on',{now:true});if(this.pop>0){c.globalAlpha=this.pop*3;step(c,s.x-big/2-4,s.y-13,big+8,26,'#fff6cc');c.globalAlpha=1;}continue;}
   /* what he is sending now, for the first ones and after two misses */
   const g1=help&&(this.ph==='show'?i<=this.i:mine);this.bead(c,s.x,s.y,g1&&l?big:16,g1?(this.ph==='show'&&i===this.i&&this.his?'on':'ghost'):'',{now:now&&Math.sin(t*6)>-0.2});}};
 g.lamp=function(c,t){const im=pic(LAMP);if(!im)return;const s=this.shut>0.75?2:this.shut>0.15?1:0;S.blob(c,this.lx+78,this.top+9,66,0.35);c.drawImage(im,s*250,0,250,262,this.lx,this.ly,250,262);};
 /* whose turn it is */
 g.sign=function(c,t){const s=this.ph==='show'?'Watch his light.':this.ph==='turn'?(this.sent.length||this.hold>=0?'':'Your turn!'):'';if(!s||this._tt>0&&this.fl<330)return;const w=textW(c,s,15)+24,x=Math.round(205-w/2),y=this.top-31;panel(c,x,y,w,25,this.ph==='turn'?GOLD:CREAM,this.ph==='turn'?{foot:'#d99a1c',lip:'#fff0b8'}:{});text(c,s,x+w/2,y+11,15,INK,'center');};
 /* the sun's road glitters, bar by bar; a fish makes a ring now and then */
 g.glint=function(c,t){for(let i=0;i<9;i++){const u=t*0.6+i*0.37,n=Math.floor(u),f=u-n,q=k=>{const s=Math.sin((n*7+i*13+k*31)*12.9898)*43758.5;return s-Math.floor(s);};if(f>0.45)continue;const y=this.hor+8+Math.round(q(1)*(this.top-this.hor-60)),x=92+Math.round((q(2)-0.5)*(12+(y-this.hor)*0.3)),w=6+Math.round(q(3)*14);R(c,x-(w>>1),y,w,1,'#fff3c4');}
  const u=t/7.3,n=Math.floor(u),f=(u-n)*3;if(f<1){const x=[300,60,340,150][n%4],y=this.hor+[70,96,58,84][n%4],r=Math.round(4+f*20);c.globalAlpha=(1-f)*0.8;for(let j=-1;j<=1;j+=2)R(c,x-Math.round(r*0.7),y+j*Math.round(r*0.26),Math.round(r*1.4),1,'#f2cc88');R(c,x-r,y-1,2,3,'#f2cc88');R(c,x+r-1,y-1,2,3,'#f2cc88');c.globalAlpha=1;}};
 g.draw=function(c,t){S.back(this,c,BACK,{y:CUT,fill:'#6e3c3a'});this.glint(c,t);this.lake(c,t);this.rail(c,t);this.lamp(c,t);
  if(this.ph==='turn'&&this.hold<0&&!this.rt.isAuto()&&this.idle>0.8&&(this.best===0||this.idle>4))S.hand(c,this.lx+78,this.ly+128,this.idle%1.7<(this.seq[this.sent.length]&&(this.level===1||this.tries)?1:0.25));/* the hand shows how long, too */
  this.sign(c,t);S.toastDraw(c,this,232,44+this.rt.vw.top);this.fin.draw(c);};

 /* ---------- the top bar and the last card ---------- */
 const tiny=(c,x,y,on)=>{R(c,x+4,y,4,2,INK);R(c,x+1,y+2,10,3,INK);R(c,x+2,y+3,8,1,on?'#e8b440':'#7a5a40');R(c,x+1,y+5,10,11,INK);R(c,x+2,y+6,8,9,on?'#ffb93c':'#4a3228');if(on){R(c,x+4,y+7,4,7,'#ffe58a');R(c,x+5,y+9,2,4,'#ffffff');}R(c,x,y+16,12,3,INK);R(c,x+1,y+17,10,1,on?'#e8b440':'#7a5a40');};
 g.askBox=function(rt){return P.hudBoxes(rt).hint;};
 g.hud=function(c,rt){const y=5+rt.vw.top,q=P.hudBoxes(rt).pause,a=this.askBox(rt),k=L.keysHints();wood(c,6,y,66,28);for(let i=0;i<3;i++)tiny(c,14+i*18,y+4,i<3-this.bad);
  const s=String(this.best)+' / '+this.L.need,w=textW(c,s,20,'J')+42;wood(c,76,y,w,28);step(c,84,y+10,6,7,'#ffe58a');step(c,92,y+10,14,7,'#ffe58a');text(c,s,76+w-8,y+13.5,20,this.best>=this.L.need?'#a8f0b8':'#fff','right','J');
  wood(c,q.x,q.y,q.w,q.h);const mx=q.x+q.w/2,my=q.y+q.h/2-1.5;R(c,mx-6,my-6,4,12,'#fff');R(c,mx+2,my-6,4,12,'#fff');if(k)text(c,'P',q.x+q.w-5,q.y+q.h-9,14,'#f3cf8a','right','J');
  /* once in each pattern: "again, please" */
  c.globalAlpha=this.asked||this.ph!=='turn'?0.45:1;wood(c,a.x,a.y,a.w,a.h);const X=a.x+a.w/2,Y=a.y+a.h/2-1;c.strokeStyle='#fff4dc';c.lineWidth=2.5;c.beginPath();c.arc(X,Y,8.5,-0.6,4.3);c.stroke();c.lineWidth=1;c.fillStyle='#fff4dc';c.beginPath();c.moveTo(X+2,Y-7);c.lineTo(X+11,Y-9);c.lineTo(X+9,Y+0.5);c.fill();step(c,X-2.5,Y-2.5,5,5,'#ffd060');if(k)text(c,'R',a.x+a.w-5,a.y+a.h-9,14,'#f3cf8a','right','J');c.globalAlpha=1;};
 g.frame=function(rt){const pr=Object.getPrototypeOf(rt),me=this,swap=(k,f,run)=>{const o=P[k];P[k]=f(o);try{return run();}finally{P[k]=o;}};
  rt.drawView=function(){swap('hud',()=>(c,r)=>me.hud(c,r),()=>pr.drawView.call(this));};
  rt.pointer=function(x,y,e){return swap('hudHit',o=>(r,a,b)=>{const k=o(r,a,b);return k==='hear'?null:k;},()=>pr.pointer.call(this,x,y,e));};
  rt.onKey=function(e,down){if(!down&&me.key&&(e.key||'').toLowerCase()===me.key){me.key=null;me.lift();}return pr.onKey.call(this,e,down);};
  rt.drawResult=function(c){me.result(c,this);};};
 g.result=function(c,rt){const r=rt.res||rt.makeResult(false),k=L.keysHints(),t=rt.stateT,b=rt.resultButtons(),on=Math.sin(rt.t*4)>0.6&&t>=0.8,im=pic(BACK),bo=pic(BOAT),la=pic(LAMP);
  wood(c,37,3,246,176);panel(c,42,24,236,150,CREAM,{flat:1});text(c,r.text||'Good try!',160,14.5,16,'#ffe08a','center','J');
  /* the lake, his boat as near as it came, and both lamps lit in turn */
  if(im){const mine=Math.floor(rt.t/1.1)%2===0;R(c,51,30,218,68,INK);c.drawImage(im,60,112,432,132,52,31,216,66);if(bo){const s=this.size(this.near);c.drawImage(bo,(r.won?1+Math.floor(rt.t*3)%2:0)*128,s*104,128,104,96,33,64,52);if(!mine){c.globalAlpha=0.4;MiniGames.time.disc(c,112,70,9,'#ffb452');c.globalAlpha=1;MiniGames.time.disc(c,112,70,3,'#fffbe0');}}if(la){c.save();c.beginPath();c.rect(52,31,216,66);c.clip();c.drawImage(la,(mine?2:0)*250,0,250,262,196,28,83,87);c.restore();}}
  text(c,rt.res&&r.points===1?'1 blink':(r.points|0)+' blinks in a row',160,111,20,INK,'center','J');if(r.best)text(c,r.newBest&&r.won?'Your best so far!':'Best: '+r.best,160,127,11,r.newBest&&r.won?'#2f8f73':'#6b5a45','center');
  const btn=(q,s,main,sel)=>{panel(c,q.x,q.y,q.w,q.h,main?(on?'#3aa587':TEAL):CREAM,main?{lip:'#8fdcc0',foot:'#1c5c49'}:{});text(c,s,q.x+q.w/2-(main&&k?8:0),q.y+q.h/2-0.8,main?14:11,main?'#fff':INK,'center',main?'J':0);if(main&&k){step(c,q.x+q.w-20,q.y+4,12,q.h-9,INK);step(c,q.x+q.w-19,q.y+5,10,q.h-11,CREAM);text(c,'E',q.x+q.w-14,q.y+q.h/2-0.8,11,INK,'center','J');}if(sel){c.strokeStyle=GOLD;c.lineWidth=2;c.strokeRect(q.x-2,q.y-2,q.w+4,q.h+4);c.lineWidth=1;}};
  if(r.coins){P.coin(c,143,134);text(c,'+'+r.coins,158,140,16,'#8a5a32','left','J');}btn(b.again,'Again',false,k&&rt.resultSel===0);btn(b.go,'Go on',true,k&&rt.resultSel===1);};
 g.allLines=function(){return [].concat(...Object.values(SAY)).map(s=>[V,s]);};
 return g;
});
})();
