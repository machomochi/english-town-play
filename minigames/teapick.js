/* EnglishTown fun break: Tea Picking (August, the tea hills over Stillwater, with Auntie Fan). Plan: plans/08-august/mini-games.md.
   She walks along the rows with a basket on her back and the bushes go by in front of her, the golden lake behind.
     - Young shoots are small and bright (two leaves and a bud): a tap picks one and it flies into the basket.
     - Old leaves are big and dark: they go in too, and Auntie Fan throws them out again (two good ones go with them).
     - A ladybird sits on some shoots. Leave it, and it flies off by itself; then the shoot is free.
     - A golden shoot, once a row, counts for five.
     - Eight clean ones in a row and her hands fly: for a few seconds shoots come up all over and one finger drawn over them picks them all.
   Three rows, one above the other, each one faster. Forty-five seconds. The score is the leaves in the basket.
   No English test and no hearts (fun.js). Doing nothing ends the round too: the rows go by.
   Pictures: sw-teapick-back, -mid, -row, -kit (tools/draft/stillwater/teapick.py). Units: art pixels, like parts.js.
   Parts of this file: numbers, a round, picking, moving on, self-play, drawing, the bar and the card at the end.
   Needs minigames.js, parts.js, stage.js, timekit.js and fun.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage||!MiniGames.time||!MiniGames.fun)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,TM=MiniGames.time,{pick,Sound,pic}=L,{R,step,text,textW,panel,wood,INK,GOLD}=P;
const A='assets/world/sw-teapick-',CH='assets/characters/char-',FAN='fan';
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,ease=k=>k*k*(3-2*k),rnd=(a,b)=>a+Math.random()*(b-a),px=Math.round;
/* ---------- numbers ---------- */
const TIME=45,ROWS=3,ROWT=TIME/ROWS,CLEAN=8,FAST=4.2,HERX=116,FANX=528,TILE=660,GAP=0.9;
/* a level: how fast the first row goes by and the last, how many of ten things are old, a pair of old leaves that looks like a shoot, a good basket */
const LV=[null,{v:[46,96],old:3,pair:false,need:30},{v:[56,116],old:3.8,pair:true,need:40},{v:[66,138],old:4.4,pair:true,need:50}];
const KIT={y0:[0,0,52,52],y1:[56,0,52,52],y2:[112,0,52,52],gold:[168,0,52,52],o0:[0,56,60,52],o1:[64,56,60,52],o2:[128,56,60,52],cut:[192,56,16,16],bird:[212,56,24,18],bird2:[240,56,24,18],birdf:[268,56,24,16],fly:[296,56,20,14],fly2:[320,56,20,14],b0:[0,112,44,64],b1:[48,112,44,64],b2:[96,112,44,64],b3:[144,112,44,64]};
const SAY={start:'Only the small, bright leaves, dear!',old:['Not that one, dear. Too old!','No, no. That one is for the goat!'],bird:'Leave the ladybird. She works here too!',fast:'Look at your hands go!',gold:'Ooh, a golden one! The best tea on the hill.',row:'Up to the next row. A little faster!',last:'The last row. Quick, quick!',idle:'Tap the bright ones, dear.',good:'What a basket! The kettle is on.',end:"That's enough for a small pot. Sit down, dear!"};
/* how low the top of the bushes is at a place in the row (the three round bushes of sw-teapick-row.png) */
const edge=x=>{const q=((x%TILE)+TILE)%TILE;let m=99;for(const [cx,y] of [[-110,8],[110,4],[330,14],[550,8],[770,4]]){const d=(q-cx)/132;if(Math.abs(d)<1)m=Math.min(m,y+146-146*Math.sqrt(1-d*d));}return m;};
const TUNE=[523,587,659,784,880,1047,1175,1319,1568];
MiniGames.titles&&(MiniGames.titles.teapick='Tea Picking');
MiniGames.register('teapick',function(){
 const g={view:{minH:288},voice:FAN,controls:'tap',cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:'TEA PICKING',card:{host:'Auntie Fan',face:TM.who.fan.face,goal:'Pick only the small, bright leaves!'}};
 g.LV=LV;
 g.makeWords=function(list,ctx,opts){this.level=clamp((opts&&opts.level)|0||1,1,3);return [];};
 /* ---------- a round ---------- */
 g.init=function(rt){this.rt=rt;MiniGames.fun(rt,this,{better:'more',label:'Leaves',unit:s=>String(s)});this.frame(rt);
  S.preload(['back','mid','row','kit'].map(n=>A+n+'.png').concat([CH+'sw-her-walk.png',CH+'sw-picker-walk.png'],S.hostPics('sw-fan'),[TM.who.fan.face]));
  this.fin=new S.Finger(this);this.lv=LV[this.level];this.onView(rt.vw);
  this.time=TIME;this.sx=0;this.midx=0;this.items=[];this.nextX=250;this.lane=-1;this.flying=[];this.cuts=[];this.fx=[];this.pop=[];this.score=0;this.run=0;this.fast=0;this.row=0;this.rowT=0;this.goldAt=rnd(5,10);this.talk=null;this.over=false;this.idle=0;this.shown={};this.bump=0;this.jump=0;this.walk=0;this.shake=0;this.goneOld=0;this.helpT=0;
  this.flies=[0,1].map(i=>({x:rnd(150,500),y:rnd(0,30),t:i*3+rnd(0,2)}));this.fill();this.items.forEach(i=>{i.g=1;});};
 g.begin=function(){this.say(SAY.start,3.4);if(this.level===1)this.helpT=2.6;/* the first moments show which ones */};
 g.onView=function(v){const H=v.H;this.H=H;this.hz=px(74+(H-288)*0.5);this.top=px(170+(H-288)*0.56);const a=H-this.top,n=a<140?3:a<175?4:5;this.lanes=[];for(let i=0;i<n;i++)this.lanes.push(px(this.top+26+(a-56)*i/(n-1)));};
 g.frame=function(rt){const pr=Object.getPrototypeOf(rt),me=this;rt.drawView=function(){const o=P.hud;P.hud=(c,r)=>me.hud(c,r,o);try{pr.drawView.call(this);}finally{P.hud=o;}};rt.drawResult=c=>me.result(c);rt.plan=()=>({n:ROWS,done:Math.min(ROWS,me.row),open:0});};
 g.say=function(s,t){this.talk={s,t:t||3};S.speak(this.rt,[[FAN,s]]);};
 g.onHear=function(){this.say(this.talk?this.talk.s:SAY.start,3);};
 g.onHint=function(){this.helpT=5;this.say(SAY.idle,2.4);};
 /* the row ahead: shoots, old leaves, now and then a ladybird; never two in the same place */
 g.fill=function(){const lv=this.lv,W=700+this.rt.vw.r;while(this.nextX-this.sx<W){let l;do{l=Math.floor(Math.random()*this.lanes.length);}while(l===this.lane);this.lane=l;const old=Math.random()*10<lv.old&&(this.olds|0)<3;this.olds=old?(this.olds|0)+1:0;
   const it={x:this.nextX,l,dy:rnd(-6,6),k:old?'o'+(lv.pair&&Math.random()<0.42?2:Math.random()<0.7?0:1):'y'+Math.floor(Math.random()*3),old,g:0,ph:Math.random()*6};
   if(!old&&this.sx>150&&Math.random()<0.1)it.bird=rnd(300,430);if(!old&&this.time<TIME-this.goldAt-this.row*ROWT&&!this.goldRow){this.goldRow=true;it.k='gold';it.bird=0;}
   this.items.push(it);this.nextX+=rnd(44,66)-this.row*3;}};
 g.at=function(it){return {x:it.x-this.sx,y:this.ly(it)+this.rowY()};};
 g.ly=function(it){if(it.e==null)it.e=edge(it.x);return Math.max(this.lanes[Math.min(it.l,this.lanes.length-1)]+(it.dy||0),this.top+px(it.e)+14);};
 g.rowY=function(){if(!(this.rowT>0))return 0;const k=1-this.rowT/GAP,a=this.H-this.top+30;return px(k<0.45?ease(k/0.45)*a:(1-ease((k-0.45)/0.55))*a);};
 /* ---------- picking ---------- */
 g.near=function(x,y,r,only){let b=null,bd=r;for(const it of this.items){if(it.done||only&&(it.old||it.bird))continue;const p=this.at(it),d=Math.hypot(p.x-x,(p.y-y)*0.95)+(it.old?4:0);if(d<bd){bd=d;b=it;}}return b;};
 g.onDown=function(x,y){this.idle=0;if(this.over||this.rowT>0||y<this.top-14)return false;this.last=[x,y];const it=this.near(x,y,this.fast>0?40:33,this.fast>0);if(it)this.take(it);else if(this.fast<=0)this.rustle(x,y);return true;};
 g.onMove=function(x,y){this.idle=0;if(this.fast<=0||this.over||this.rowT>0){this.last=[x,y];return;}const l=this.last||[x,y],n=Math.max(1,Math.ceil(Math.hypot(x-l[0],y-l[1])/14));for(let i=1;i<=n;i++){const X=mix(l[0],x,i/n),Y=mix(l[1],y,i/n);let it;while((it=this.near(X,Y,34,true)))this.take(it);if(this.fx.length<90&&Y>this.top)this.fx.push({x:X,y:Y,vx:rnd(-10,10),vy:rnd(-30,0),l:0.3,c:pick(['#ffe39a','#fff6dc']),g:0,z:3});}this.last=[x,y];};
 g.onUp=function(){this.last=null;};
 g.targets=function(){if(this.over||this.rowT>0)return [];return this.items.filter(i=>!i.done).map(i=>{const p=this.at(i);return {id:i.id||(i.id='t'+(this.ids=(this.ids|0)+1)),x:p.x-23,y:p.y-23,w:46,h:46};}).filter(t=>t.x>0&&t.x<594);};
 g.pick=function(id){this.idle=0;const it=this.items.find(i=>i.id===id&&!i.done);if(it)this.take(it);};
 g.rustle=function(x,y){Sound.tone(150,0.05,'triangle',0.03,110);for(let i=0;i<3;i++)this.fx.push({x,y,vx:rnd(-30,30),vy:rnd(-40,-10),l:0.3,c:'#5f7a38',g:160,z:2});};
 g.take=function(it){const p=this.at(it),rt=this.rt;
  if(it.bird){this.fly(it);it.wob=0.4;this.lose();Sound.tone(520,0.1,'square',0.03,760);if(!this.shown.bird||Math.random()<0.5){this.shown.bird=true;this.say(SAY.bird,2.6);}return;}
  it.done=true;const gold=it.k==='gold';this.flying.push({k:it.k,x:p.x,y:p.y,t:0,old:it.old,gold,d:this.fast>0?0.3:0.42});this.jump=0.18;
  if(it.old){this.lose();Sound.wrong();this.shake=0.3;this.bump=0;return;}
  this.cuts.push({x:it.x,l:it.l,dy:it.dy,e:it.e});this.run++;const n=this.fast>0?8:Math.min(8,this.run-1);Sound.tone(TUNE[n]*(this.fast>0?1+0.12*(this.run%3):1),0.07,'triangle',0.06);Sound.tone(900,0.03,'square',0.018,1500);
  for(let i=0;i<(gold?14:5);i++)this.fx.push({x:p.x+rnd(-6,6),y:p.y+rnd(-8,6),vx:rnd(-55,55),vy:rnd(-85,-15),l:rnd(0.25,0.55),c:gold?pick(['#ffd86a','#fff6dc']):pick(['#d5f07a','#a5d047','#fff6dc']),g:170,z:gold?3:2,star:gold&&i%2});
  if(gold){Sound.star(2);this.pop.push({s:'+5',x:p.x,y:p.y-26,t:0,c:'#ffe08a'});this.say(SAY.gold,2.6);}
  if(this.fast<=0&&this.run>=CLEAN)this.goFast();};
 g.lose=function(){if(this.fast<=0)this.run=0;};
 g.fly=function(it){const p=this.at(it);it.bird=0;this.birds=(this.birds||[]);this.birds.push({x:p.x+6,y:p.y-18,t:0});};
 /* her hands fly: shoots come up everywhere, one finger over them picks them all */
 g.goFast=function(){this.fast=FAST;this.say(SAY.fast,2.2);[0,0.07,0.14,0.21].forEach((d,i)=>Sound.tone([784,988,1175,1568][i],0.12,'triangle',0.06,null,d));this.pop.push({s:'Fast hands!',x:320,y:this.top-8,t:0,big:true});
  for(const it of this.items){if(it.bird)this.fly(it);if(it.old&&!it.done&&it.x-this.sx>40){it.hide=true;it.done=true;}}
  const x0=this.sx+30;for(let x=x0;x<this.sx+600;x+=72)for(let l=0;l<this.lanes.length;l++){const X=x+(l%2)*36+rnd(-12,12);if(this.items.some(i=>!i.done&&i.l===l&&Math.abs(i.x-X)<46))continue;this.items.push({x:X,l,dy:rnd(-7,7),k:'y'+Math.floor(Math.random()*3),old:false,g:-rnd(0,0.5)-(x-x0)/900,ph:Math.random()*6,extra:true});}};
 /* ---------- moving on ---------- */
 g.update=function(dt){const rt=this.rt,H=this.H;this.idle+=dt;if(this.talk){this.talk.t-=dt*(rt.talkT>0?0.4:1);if(this.talk.t<=0)this.talk=null;}
  for(const k of ['bump','jump','shake','helpT'])if(this[k]>0)this[k]-=dt;
  for(const f of this.fx){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=f.g*dt;f.l-=dt;}this.fx=this.fx.filter(f=>f.l>0);for(const p of this.pop)p.t+=dt;this.pop=this.pop.filter(p=>p.t<(p.big?1.3:0.9));
  for(const b of this.birds||[])b.t+=dt;if(this.birds)this.birds=this.birds.filter(b=>b.t<2.4);for(const b of this.flies)b.t+=dt;
  for(const f of this.flying){f.t+=dt/f.d;if(f.t>=1&&!f.in){f.in=true;this.arrive(f);}if(f.out)f.o=(f.o||0)+dt;}this.flying=this.flying.filter(f=>!f.in||f.out&&f.o<1.1);
  if(this.over)return;
  this.time-=dt;if(this.time<=0){this.time=0;if(!this.flying.length)this.finish();return;}
  if(this.time<5&&Math.ceil(this.time)!==this.sec){this.sec=Math.ceil(this.time);Sound.tone(660,0.05,'triangle',0.04);}
  if(this.fast>0){this.fast-=dt;if(this.fast<=0){this.fast=0;this.run=0;}}
  /* the next row up the hill */
  const r=Math.min(ROWS-1,Math.floor((TIME-this.time)/ROWT));if(r>this.row&&!(this.rowT>0)&&this.fast<=0){this.rowT=GAP;this.swap=false;this.say(r===ROWS-1?SAY.last:SAY.row,2.4);[0,0.09,0.18].forEach((d,i)=>Sound.tone([392,494,587][i],0.09,'triangle',0.05,null,d));this.row=r;this.goldRow=false;this.goldAt=rnd(3,8);}
  if(this.rowT>0){this.rowT-=dt;if(this.rowT<GAP*0.55&&!this.swap){this.swap=true;this.items=[];this.cuts=[];this.nextX=this.sx+200;this.fill();}}
  const lv=this.lv,want=mix(lv.v[0],lv.v[1],clamp((this.row*ROWT+(TIME-this.time-this.row*ROWT)*0.4)/TIME*1.15,0,1))*(this.fast>0?0.7:1);this.v=mix(this.v||want,want,Math.min(1,dt*3));
  this.sx+=this.v*dt;this.midx+=this.v*0.3*dt;this.walk+=this.v*dt/22;this.fill();
  for(const it of this.items){if(it.g<1)it.g=Math.min(1,it.g+dt*3.4);if(it.wob>0)it.wob-=dt;const x=it.x-this.sx;if(it.bird&&x<it.bird)this.fly(it);}
  this.items=this.items.filter(i=>i.x-this.sx>-60-rt.vw.l);this.cuts=this.cuts.filter(i=>i.x-this.sx>-30-rt.vw.l);
  if(this.idle>9&&!rt.isAuto()){this.idle=0;this.helpT=5;this.say(SAY.idle,2.4);}
  this.auto(dt);this.fin.step(dt);};
 g.arrive=function(f){this.bump=0.22;if(f.old){f.out=true;f.o=0;const was=this.score;this.score=Math.max(0,this.score-2);this.pop.push({s:was?'- '+(was-this.score):'Oops!',x:HERX+4,y:this.top-96,t:0,c:'#ff9a80'});if(!this.shown.old||Math.random()<0.45){this.shown.old=true;this.say(pick(SAY.old),2.4);}return;}
  this.score+=f.gold?5:1;Sound.tone(330,0.05,'sine',0.035,220);if(this.score>=this.lv.need&&!this.shown.need){this.shown.need=true;Sound.right(5);this.pop.push({s:'A full basket!',x:320,y:this.top-8,t:0,big:true});}};
 g.finish=function(){if(this.over)return;this.over=true;const n=this.score,w=n>=this.lv.need;this.say(w?SAY.good:SAY.end,3);this.rt.funEnd({won:w,score:n,text:w?(n>=this.lv.need*1.6?'The best hands on the hill!':'A full basket!'):'A small basket!'});};
 /* ---------- it plays itself, with the same finger ---------- */
 g.auto=function(){const rt=this.rt,f=this.fin,e=rt.err||0;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(f.busy()||this.rowT>0)return;
  if(this.fast>0){const o=[],s=Math.random()<0.5;for(let i=0;i<8;i++)o.push([s?560-i*66:98+i*66,i%2?this.lanes[0]:this.lanes[this.lanes.length-1]]);f.go(o,null,820);return;}
  this.waitT=(this.waitT||0)-0.016;if(this.waitT>0)return;const bad=Math.random()<e*0.55,c=this.items.filter(i=>!i.done&&!i.bird&&i.g>=1&&!!i.old===bad).map(i=>[i,this.at(i)]).filter(q=>q[1].x>70&&q[1].x<560).sort((a,b)=>a[1].x-b[1].x);if(!c.length)return;
  const p=c[0][1],d=Math.hypot(p.x-f.x,p.y-f.y)/760;f.go([[p.x-this.v*d,p.y,0.03]],null,760);this.waitT=0.16+Math.random()*0.16+e*0.5;};

 /* ---------- the picture ---------- */
 const kit=(c,n,x,y,flip)=>{const im=pic(A+'kit.png'),k=KIT[n];if(!im)return;x=px(x);y=px(y);if(flip){c.save();c.translate(x+k[2],y);c.scale(-1,1);c.drawImage(im,k[0],k[1],k[2],k[3],0,0,k[2],k[3]);c.restore();}else c.drawImage(im,k[0],k[1],k[2],k[3],x,y,k[2],k[3]);};
 const tint={},lit=src=>{const im=pic(src);if(!im)return null;let q=tint[src];if(q)return q;q=tint[src]=document.createElement('canvas');q.width=im.naturalWidth;q.height=im.naturalHeight;const d=q.getContext('2d');d.drawImage(im,0,0);d.globalCompositeOperation='multiply';d.fillStyle='#ffe2b4';d.fillRect(0,0,q.width,q.height);d.globalCompositeOperation='destination-in';d.drawImage(im,0,0);return q;};
 const person=(c,who,x,y,row,fr,k,talk)=>{const im=lit(CH+who+(talk?'-talk.png':'-walk.png'));if(im)c.drawImage(im,fr*48,talk?0:row*64,48,64,px(x)-24*k,px(y)-63*k,48*k,64*k);};
 const tile=(c,im,w,off,y,W0,W1)=>{let x=W0-(((off+W0)%w)+w)%w;for(;x<W1;x+=w)c.drawImage(im,px(x),px(y));};
 g.draw=function(c,t){const v=this.rt.vw,W0=-Math.ceil(v.l)-2,W1=640+Math.ceil(v.r)+2,H=Math.ceil(v.H)+2,hz=this.hz,top=this.top,ry=this.rowY();
  const bg=pic(A+'back.png'),y0=hz-200;R(c,W0,0,W1-W0,H,'#c48c54');if(bg){c.drawImage(bg,0,y0);if(W0<-2||W1>642){c.save();c.scale(-1,1);c.drawImage(bg,0,y0);c.restore();c.save();c.translate(1280,0);c.scale(-1,1);c.drawImage(bg,0,y0);c.restore();}}
  /* the terrace below: two pickers behind its bushes */
  const mid=pic(A+'mid.png'),my=top-58+px(ry*0.12);[[250,0.9],[420,1.3]].forEach(([x,k],i)=>{const X=((x+this.midx*(k-1)*1.4-W0)%(W1-W0+120)+(W1-W0+120))%(W1-W0+120)+W0-60,w=Math.sin(t*0.4+i*2)>0.2;person(c,'sw-picker',X,my+30,w?2:0,w?Math.floor(t*4+i)%4:0,1);});if(mid){tile(c,mid,640,this.midx,my,W0,W1);for(let y=my+130;y<H;y+=70)for(let x=W0-((this.midx+W0)%640+640)%640;x<W1;x+=640)c.drawImage(mid,0,58,640,72,px(x),y-1,640,72);}
  for(const b of this.flies){const x=b.x+Math.sin(b.t*0.7)*90+Math.sin(b.t*2.3)*14,y=top-20-b.y+Math.sin(b.t*1.9)*13;kit(c,Math.floor(b.t*9)%2?'fly':'fly2',x,y);}
  this.people(c,t,ry);
  /* her row */
  const im=pic(A+'row.png');if(im){tile(c,im,TILE,this.sx,top-2+ry,W0,W1);const low=top-2+ry+250;if(low<H)R(c,W0,low,W1-W0,H-low,'#141c12');}
  for(const q of this.cuts)kit(c,'cut',q.x-this.sx-8,this.ly(q)+12+ry);
  this.leaves(c,t);
  for(const b of this.birds||[]){const k=b.t;kit(c,Math.floor(k*16)%2?'birdf':'bird',b.x+k*70+Math.sin(k*7)*8-12,b.y-k*70-k*k*20);}
  this.air(c,t);for(const f of this.fx){const x=px(f.x),y=px(f.y);c.globalAlpha=Math.min(1,f.l*4);if(f.star){R(c,x-1,y-4,2,8,f.c);R(c,x-4,y-1,8,2,f.c);}else R(c,x,y,f.z,f.z,f.c);}c.globalAlpha=1;
  if(this.fast>0){const k=clamp(this.fast/FAST,0,1);for(let i=0;i<14;i++){const q=(t*0.7+i*0.37)%1,X=W0+((i*97+Math.floor(t*0.7+i*0.37)*53)%(W1-W0)),Y=mix(H-6,top+10,q);c.globalAlpha=Math.sin(q*Math.PI)*0.9*Math.min(1,k*5);R(c,px(X)-1,px(Y)-4,2,8,'#ffe39a');R(c,px(X)-4,px(Y)-1,8,2,'#ffe39a');}c.globalAlpha=1;}
  for(const p of this.pop){const k=p.t,y=p.y-Math.min(1,k*4)*12;if(p.big){const w=textW(c,p.s,34,'J')+36;panel(c,p.x-w/2,y-20,w,40,GOLD,{foot:'#d99a1c',lip:'#fff0b8'});text(c,p.s,p.x,y-1,34,INK,'center','J');}else{c.globalAlpha=clamp((0.9-k)*4,0,1);for(const [a,b] of [[-2,0],[2,0],[0,-2],[0,3]])text(c,p.s,p.x+a,y+b,34,INK,'center','J');text(c,p.s,p.x,y,34,p.c,'center','J');c.globalAlpha=1;}}
  if(this.fast>0&&this.idle>0.6&&!this.rt.isAuto()){/* a finger shows it: draw over them */const q=t*2.6,X=320+Math.sin(q)*170,Y=this.lanes[1]+Math.sin(q*2)*20;for(let i=1;i<9;i++){c.globalAlpha=0.7*(1-i/9);R(c,px(320+Math.sin(q-i*0.1)*170)-3,px(this.lanes[1]+Math.sin((q-i*0.1)*2)*20)-3,7,7,'#fff6dc');}c.globalAlpha=1;S.hand(c,X,Y,true);}
  this.bubble(c,t);this.fin.draw(c);};
 g.people=function(c,t,ry){const feet=this.top+48,w=this.v||40,hop=this.rowT>0?px(Math.sin((1-this.rowT/GAP)*Math.PI)*16):0,fr=this.over?0:Math.floor(this.walk*0.55)%4,b=px(Math.max(0,Math.sin(clamp(this.jump/0.18,0,1)*Math.PI))*-3);
  /* Chloe, the basket on her back filling up */
  const n=this.score<=0?0:this.score<this.lv.need*0.4?1:this.score<this.lv.need?2:3,by=feet-90-hop+(this.bump>0?px(Math.sin(this.bump/0.22*Math.PI)*4):0)+(fr%2?1:0);kit(c,'b'+n,HERX-54,by);person(c,'sw-her',HERX,feet-hop+b,2,fr,2);R(c,HERX-14,feet-hop+b-66,3,14,'#6b3a1e');R(c,HERX-13,feet-hop+b-66,1,14,'#a86a38');
  if(this.fast>0){for(let i=0;i<7;i++){const a=t*16+i*0.9;R(c,px(HERX+30+Math.cos(a)*17),px(feet-44+Math.sin(a)*11),4,3,i%2?'#fff6dc':'#ffd86a');}}
  /* Auntie Fan, a few steps ahead */
  const talk=this.talk&&this.rt.talkT>0,face=this.talk||this.over;person(c,'sw-fan',FANX,feet-hop,face?0:2,face?(talk?2+Math.floor(t*7)%2:0):(fr+2)%4,2,!!talk&&!!face);};
 g.leaves=function(c,t){const it0=this.items;for(const pass of [0,1])for(const it of it0){if(it.done||!!it.old!==!pass)continue;const p=this.at(it);if(p.x<-60||p.x>700)continue;const k=KIT[it.k],gr=clamp(it.g,0,1),wob=it.wob>0?px(Math.sin(it.wob*40)*3):px(Math.sin(t*1.8+it.ph)*1),x=p.x-k[2]/2+wob,y=p.y-k[3]/2+px((1-ease(gr))*22);if(gr<=0)continue;
   if(!it.old){/* a dark nest behind, so the bright ones stand out */c.globalAlpha=0.35*gr;R(c,px(p.x)-15,px(p.y)+4,30,16,'#0e1a10');R(c,px(p.x)-10,px(p.y)-10,20,14,'#0e1a10');c.globalAlpha=1;}
   if(gr<1){c.save();c.beginPath();c.rect(p.x-32,p.y-30,64,58);c.clip();kit(c,it.k,x,y);c.restore();}else kit(c,it.k,x,y);
   if(it.k==='gold'){const s=Math.floor(t*6+it.ph)%4;R(c,px(p.x)-18+s*11,px(p.y)-20+(s%2)*12,2,8,'#fffbe0');R(c,px(p.x)-21+s*11,px(p.y)-17+(s%2)*12,8,2,'#fffbe0');}
   if(it.bird)kit(c,Math.floor(t*5+it.ph)%2?'bird':'bird2',p.x-13+wob,p.y-23);
   if(this.helpT>0&&!it.old&&!it.bird&&gr>=1)S.ring(c,p.x,p.y-2,24,t+it.ph);}};
 /* leaves on their way to the basket; an old one comes out again */
 g.air=function(c,t){const X=HERX-34,Y=this.top-40;for(const f of this.flying){const k=KIT[f.k];if(!f.in){const e=f.t,x=mix(f.x,X,e),y=mix(f.y,Y,e)-Math.sin(e*Math.PI)*(34+Math.abs(f.x-X)*0.1);for(let i=1;i<5;i++){const q=Math.max(0,e-i*0.06),a=mix(f.x,X,q),b=mix(f.y,Y,q)-Math.sin(q*Math.PI)*(34+Math.abs(f.x-X)*0.1);c.globalAlpha=0.5-i*0.1;R(c,px(a)-3,px(b)-3,6,6,f.gold?'#ffd86a':f.old?'#4b7650':'#d5f07a');}c.globalAlpha=1;kit(c,f.k,x-k[2]/2,y-k[3]/2,Math.floor(e*6)%2===1);}
   else if(f.out){const o=f.o;kit(c,f.k,X-26-o*70-k[2]/2+20,Y-o*150+o*o*330-k[3]/2,Math.floor(o*8)%2===1);}}};
 g.bubble=function(c,t){if(!this.talk||this.over&&this.rt.state!=='play')return;const s=this.talk.s,w=textW(c,s,15)+26,y=Math.max(42+this.rt.vw.top,this.top-114),x=clamp(FANX-w*0.6,8,632-w);panel(c,x,y,w,30,'#fffdf4');for(let i=0;i<7;i++){R(c,FANX-7+i,y+28+i,14-2*i,1,INK);if(i<6)R(c,FANX-5+i,y+27+i,10-2*i,1,'#fffdf4');}text(c,s,x+w/2,y+13,15,INK,'center');};

 /* ---------- the top bar and the card at the end ---------- */
 g.hud=function(c,rt,runner){const y=5+rt.vw.top,v=rt.vw,im=pic(A+'kit.png'),need=this.lv.need;c.save();c.beginPath();c.rect(492,0,200+v.r,60+v.top);c.clip();runner(c,rt);c.restore();
  wood(c,6,y,104,28);if(im)c.drawImage(im,0,0,52,52,12,y+2,24,24);text(c,this.score+' / '+need,103,y+13.5,20,this.score>=need?'#ffe08a':'#fff','right','J');
  /* clean ones in a row: eight make her hands fly */
  const X=116,W=CLEAN*13+14;wood(c,X,y,W,28);if(this.fast>0){const k=clamp(this.fast/FAST,0,1);step(c,X+7,y+7,W-14,12,INK);R(c,X+9,y+9,px((W-18)*k),8,Math.sin(rt.t*14)>0?'#ffe39a':GOLD);}else for(let i=0;i<CLEAN;i++){const on=i<this.run;step(c,X+7+i*13,y+7,11,12,on?'#2f5a1c':'#5a2f18');if(on){step(c,X+8+i*13,y+8,9,10,'#a5d047');R(c,X+10+i*13,y+9,4,3,'#d5f07a');}}
  /* the time: three rows */
  const TX=X+W+6,TW=488-TX;wood(c,TX,y,TW,28);const bw=TW-16,k=clamp(1-this.time/TIME,0,1);step(c,TX+8,y+8,bw,10,INK);R(c,TX+10,y+10,bw-4,6,'#5a2f18');R(c,TX+10,y+10,px((bw-4)*(1-k)),6,this.time<6&&Math.sin(rt.t*12)>0?'#ff8a4a':GOLD);for(let i=1;i<ROWS;i++)R(c,TX+10+px((bw-4)*i/ROWS),y+9,2,8,INK);};
 g.result=function(c){const rt=this.rt,r=rt.res||rt.makeResult(false),b=rt.resultButtons(),k=L.keysHints(),t=rt.t,on=Math.sin(t*4)>0.6&&rt.stateT>=0.8,bg=pic(A+'back.png'),im=pic(A+'kit.png'),n=r.points==null?this.score:r.points,cups=Math.floor(n/3);
  wood(c,37,3,246,176);panel(c,42,24,236,150,'#fff4dc',{flat:1});text(c,r.text||'A small basket!',160,14.5,16,'#ffe08a','center','J');
  /* her basket on the hill, and the cups of tea in it */
  step(c,50,30,220,64,INK);c.save();c.beginPath();c.rect(51,31,218,62);c.clip();if(bg)c.drawImage(bg,20,190,436,124,51,31,218,62);const f=n<=0?0:n<this.lv.need*0.4?1:n<this.lv.need?2:3;if(im){const q=KIT['b'+f];c.drawImage(im,q[0],q[1],q[2],q[3],62,29,44,64);}
  const show=Math.min(cups,24),N=clamp(Math.floor((rt.stateT||0)*14),0,show);for(let i=0;i<N;i++){const x=116+(i%8)*18,y=39+Math.floor(i/8)*18;if(i%8===0){R(c,111,y+10,156,4,INK);R(c,112,y+11,154,2,'#a8683a');}step(c,x,y,13,9,INK);step(c,x+1,y+1,11,7,'#fff8e4');R(c,x+2,y+1,9,2,'#b9782c');R(c,x+13,y+2,2,4,INK);R(c,x+3,y+9,7,1,INK);if(i%3===0)R(c,x+6,y-4-(Math.floor(t*3+i)%2),1,3,'#ffffff');}c.restore();
  text(c,n+(n===1?' leaf!':' leaves!')+(cups>1?' '+cups+' cups of tea.':''),160,106,18,INK,'center','J');if(r.best!=null&&r.best>0)text(c,r.newBest&&r.won?'Your best so far!':'Best: '+r.best+(r.best===1?' leaf':' leaves'),160,121,11,r.newBest&&r.won?'#2f8f73':'#6b5a45','center');
  if(r.coins){P.coin(c,143,129);text(c,'+'+r.coins,158,135,16,'#8a5a32','left','J');}
  const btn=(q,s,main,sel)=>{panel(c,q.x,q.y,q.w,q.h,main?(on?'#3aa587':P.TEAL):P.CREAM,main?{lip:'#8fdcc0',foot:'#1c5c49'}:{});text(c,s,q.x+q.w/2-(main&&k?8:0),q.y+q.h/2-0.8,main?14:11,main?'#fff':INK,'center',main?'J':0);if(main&&k){step(c,q.x+q.w-20,q.y+4,12,q.h-9,INK);step(c,q.x+q.w-19,q.y+5,10,q.h-11,P.CREAM);text(c,'E',q.x+q.w-14,q.y+q.h/2-0.8,11,INK,'center','J');}if(sel){c.strokeStyle=GOLD;c.lineWidth=2;c.strokeRect(q.x-2,q.y-2,q.w+4,q.h+4);c.lineWidth=1;}};
  btn(b.again,'Again',false,k&&rt.resultSel===0);btn(b.go,'Go on',true,k&&rt.resultSel===1);};
 /* everything Auntie Fan can say, for the recordings */
 g.allLines=function(){const o=[];for(const k in SAY)[].concat(SAY[k]).forEach(s=>o.push([FAN,s]));return o;};
 return g;
});
})();
