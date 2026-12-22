/* EnglishTown fun break: Late for the Minibus (Old Street, with Uncle Wong). January pick, idea 3 (plans/mini-games/minigame-ideas.md).
   She is late: the minibus is pulling away down Old Street, Uncle Wong leaning out of the door holding it for her. She runs
   along the pavement: jump the puddles, duck under the washing hung across the street, hop over the street cats. It speeds
   up until she is caught out (one trip ends the run; 50 m makes it a good run). The score is how far she ran, in metres; a best score and a stamp.
   Controls (style 'four', like Minibus Run: the buttons on the picture are the controls, no joystick):
     jump  the JUMP button, the up arrow, W, Space or E
     duck  the DUCK button, the down arrow or S
   No English test (a fun break): Uncle Wong just calls out. On the fun frame (fun.js): no hearts, at most 2 coins.
   Needs minigames.js and fun.js loaded first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register||!MiniGames.fun)return;
const {W,H,K,R,txt,wtxt,txtW,frame,rnd,pick,person,Sound,PAL,walkSheet}=MiniGames.lib;
const GY=128,PX=64;                       /* the pavement's top (her feet) and where she runs */
const LV=[null,{v:72,acc:2.2,max:150},{v:86,acc:2.8,max:170},{v:100,acc:3.4,max:190}];
const WONG={k:K,h:'#555',s:'#e8b88a',p:'#2e8b57',b:'#333',sheet:'driver'};
const LINES={start:'Hurry up! The minibus is leaving!',faster:"Come on, you can make it!"};
const SHOPS=['#e6d2b0','#d9e4d0','#f0d9c8','#d6dcea','#efe2b4','#e3cfd6'],AWN=['#c0504d','#2f6cb8','#2e8b57','#e0a030','#8a5ab0'];
/* the town's own shops going by, at half size like the people (22 Dec: the street painting's shop row was cut to roofs over blank walls) */
const ROW=['shop','bakery','boutique','cafe','bookshop','noodles','tailor','laundromat'],HALF=n=>'assets/world/'+n+'.png';
const WASH=['shirt','dress','pants','skirt','socks'];
const CL=['#e07a5f','#f2cc8f','#81b29a','#5aa0d8','#ef8fb4','#f7f7f5'];

MiniGames.titles.dash='Late for the Minibus';
MiniGames.register('dash',function(){
 const g={voice:'wong',controls:'four',cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:'LATE FOR THE MINIBUS',hearHint:false,hintKey:false,
  card:{host:'Uncle Wong',goal:'Jump the puddles, duck the washing. Catch the minibus!'}};
 g.makeWords=function(list,ctx,opts){this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));return [];};
 g.init=function(rt){this.rt=rt;MiniGames.fun(rt,this,{better:'more',unit:m=>m+' m',hud:c=>this.hud(c)});
  const L=LV[this.level];this.v=L.v;this.acc=L.acc;this.vmax=L.max;this.dist=0;this.obs=[];this.gap=120;this.y=0;this.vy=0;this.duck=0;
  this.p={x:PX,y:GY};this.trip=null;this.over=0;this.done=false;this.started=false;this.told=0;this.btn=null;this.bus=0;this.auto=0;};
 g.begin=function(){};
 g.drawHelp=function(){};
 g.jump=function(){if(this.done||this.trip||this.rt.state!=='play')return;if(this.y<=0.5){this.vy=-220;this.duck=0;Sound.pick&&Sound.pick();this.btn={id:'jump',t:0.15};}};
 g.crouch=function(){if(this.done||this.trip||this.rt.state!=='play')return;if(this.y<=0.5){this.duck=0.45+46/this.v;this.btn={id:'duck',t:0.15};}else this.vy=Math.max(this.vy,160);};
 g.onDir=function(a){if(a==='up')this.jump();else if(a==='down')this.crouch();};
 g.onAct=function(){this.jump();};
 g.targets=function(){if(this.done||this.trip)return [];return [{id:'jump',x:84,y:144,w:70,h:24},{id:'duck',x:166,y:144,w:70,h:24}];};
 g.pick=function(id){if(id==='jump')this.jump();else if(id==='duck')this.crouch();};
 /* what comes next on the pavement, never two that can't both be cleared */
 g.spawn=function(){const x=W+12,n=this.dist/10,k=n<15?pick(['puddle','puddle','cat']):pick(['puddle','cat','wash','wash']);
  if(k==='puddle')this.obs.push({k,x,w:rnd(18,26)|0});
  else if(k==='cat')this.obs.push({k,x,w:12,c:pick(['#f0a050','#3a3a3a','#f7f7f5','#9a8a7a']),walk:Math.random()<0.5?14:0});
  else this.obs.push({k,x,w:48,c:[pick(CL),pick(CL)],p:[pick(WASH),pick(WASH)]});
  const v=this.v;this.gap=Math.max(v*0.95,rnd(120,190)-n*0.6);};
 g.update=function(dt){const rt=this.rt;if(this.btn&&(this.btn.t-=dt)<=0)this.btn=null;
  if(this.over>0){this.over-=dt;this.bus+=dt*60;if(this.over<=0){const m=Math.floor(this.dist/10);
   rt.funEnd({won:m>=50,score:m,text:m>=50?'You ran '+m+' m!':'Missed the minibus! Try again?'});}return;}
  if(this.done)return;
  if(!this.started){this.started=true;rt.say(LINES.start);}
  /* faster and faster */
  this.v=Math.min(this.vmax,this.v+this.acc*dt);const dx=this.v*dt;this.dist+=dx;
  if(this.dist/10>=this.told+60){this.told+=60;rt.say(LINES.faster);}
  /* her jump and duck */
  if(this.vy||this.y>0){this.y-=this.vy*dt;this.vy+=600*dt;if(this.y<=0){this.y=0;this.vy=0;}}
  if(this.duck>0)this.duck-=dt;
  this.p.x=PX;this.p.y=GY-this.y;
  /* the pavement moves past her */
  this.obs.forEach(o=>{o.x-=dx+(o.walk||0)*dt;});this.obs=this.obs.filter(o=>o.x>-40);
  this.gap-=dx;if(this.gap<=0)this.spawn();
  /* caught out? her box: x 58..70; standing 30 high, ducking 16 */
  const top=GY-this.y-(this.duck>0?16:30),feet=GY-this.y;
  for(const o of this.obs){if(o.x+o.w<58||o.x>70)continue;
   if(o.k==='puddle'&&feet>GY-3){this.caught('Splash! Right in the puddle!');break;}
   if(o.k==='cat'&&feet>GY-10){this.caught('Oops! The cat was in the way!');break;}
   if(o.k==='wash'&&top<GY-20){this.caught('Oh no! Caught in the washing!');break;}}
  /* self-play: the right move at the right moment (in a sloppy check run, sometimes the wrong one); it stops after 120 m so a check run ends */
  if(rt.isAuto()&&!this.trip&&this.dist<1200){const o=this.obs.find(o=>o.x+o.w>58&&o.x-70<this.v*0.1);
   if(o&&!o.done){o.done=true;const wrong=rt.err&&Math.random()<rt.err*0.5,k=o.k==='wash'?'duck':'jump';(wrong?(k==='jump'?'duck':'jump'):k)==='jump'?this.jump():this.crouch();}}};
 g.caught=function(why){this.trip={why,t:0};this.done=true;this.over=1.6;Sound.wrong();this.rt.shake&&this.rt.shake(0.3);this.rt.caption&&this.rt.caption(why,1.6);};
 g.hud=function(c){const m=Math.floor(this.dist/10);frame(c,4,4,62,16,'#fdf8ec');wtxt(c,m+' m',35,12,K,9);};
 g.draw=function(c,t){const off=this.dist;
  /* Old Street: the sky, shopfronts going by, the road with the minibus, the pavement she runs on */
  /* painted (Daniel, 18 Dec: no code-drawn streets): the town's shops with trees behind them, painted road and paving
     textures; the code street below is the fallback while they load */
  const L=MiniGames.lib,row=ROW.map(n=>L.pic(HALF('building-'+n))).every(Boolean),tree=L.pic(HALF('prop-tree')),lamp=L.pic(HALF('prop-street-lamp')),road=L.pic('assets/world/tex-road.png'),pave=L.pic('assets/world/tex-pavement.png');
  if(row&&tree&&road&&pave){R(c,0,0,W,H,'#cfe3f0');c.imageSmoothingEnabled=false;
   const put=(im,x,y)=>{const w=im.naturalWidth/2,h=im.naturalHeight/2;if(x<W&&x+w>0)c.drawImage(im,Math.round(x*2)/2,y-h,w,h);};
   R(c,0,58,W,32,'#5a9a52');for(let i=-1,s=(off*0.35)%74;i<11;i++)put(tree,i*37-s,i%2?78:72);
   const all=ROW.map(n=>L.pic(HALF('building-'+n))),GAP=10,len=all.reduce((a,im)=>a+im.naturalWidth/2+GAP,0);
   for(let x=-((off*0.5)%len),i=0;x<W;x+=all[i%all.length].naturalWidth/2+GAP,i++)put(all[i%all.length],x,91);
   const tile=(im,y,h,sp)=>{const tw=im.naturalWidth/2,th=im.naturalHeight/2,o=(off*sp)%tw;for(let x=-o;x<W;x+=tw)for(let yy=y;yy<y+h;yy+=th){const hh=Math.min(th,y+h-yy);c.drawImage(im,0,0,im.naturalWidth,hh*2,Math.round(x),yy,tw,hh);}};
   tile(pave,90,6,0.5);R(c,0,95,W,1,'#7a7060');tile(road,96,22,1);for(let x=-((off)%40);x<W;x+=40)R(c,x,106,20,2,'#e8e2c8');tile(pave,118,62,1);R(c,0,118,W,1,'#7a7060');}
  else{R(c,0,0,W,H,'#cfe3f0');
  for(let i=-1;i<8;i++){const sx=Math.round(i*52-((off*0.5)%52)),k=Math.floor((off*0.5)/52)+i,col=SHOPS[((k%6)+6)%6],aw=AWN[((k%5)+5)%5];
   R(c,sx,22,50,74,K);R(c,sx+1,23,48,73,col);R(c,sx+1,23,48,4,'#8a7a6a');
   for(let r=0;r<2;r++)for(let q=0;q<3;q++){R(c,sx+6+q*14,32+r*14,9,9,K);R(c,sx+7+q*14,33+r*14,7,7,'#9fc3dc');}
   R(c,sx+1,62,48,6,aw);for(let q=0;q<48;q+=8)R(c,sx+1+q,62,4,6,'#f3f5f6');R(c,sx+8,70,14,26,'#5e3a24');R(c,sx+28,72,16,12,'#9fc3dc');}
  R(c,0,96,W,22,'#5a5f68');for(let x=-((off)%40);x<W;x+=40)R(c,x,106,20,2,'#e8e2c8');R(c,0,118,W,62,'#a59c88');R(c,0,118,W,2,'#7a7060');for(let x=-((off)%24);x<W;x+=24)R(c,x,120,1,60,'#958c78');}
  /* the minibus ahead, Uncle Wong holding the door: the painted red minibus, turned to face the way she runs */
  const bx=Math.round(232+this.bus),bus=L.pic('assets/world/prop-bus.png');
  if(bx<W&&bus){c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.translate(bx+76,74);c.scale(-1,1);c.drawImage(bus,0,0,76,39);c.restore();c.imageSmoothingEnabled=false;
   person(c,bx+10,112,WONG,this.trip?0:Math.abs(Math.sin(t*6))*2,false,true);}
  else if(bx<W){R(c,bx,76,74,30,K);R(c,bx+1,77,72,28,'#f3f0e6');R(c,bx+1,92,72,6,'#2e8b57');
   R(c,bx+20,80,10,8,'#9fc3dc');R(c,bx+34,80,10,8,'#9fc3dc');R(c,bx+48,80,10,8,'#9fc3dc');R(c,bx+62,80,9,8,'#9fc3dc');
   R(c,bx+4,79,12,25,'#3d4a52');R(c,bx+8,102,10,6,K);R(c,bx+54,102,10,6,K);
   person(c,bx+10,112,WONG,this.trip?0:Math.abs(Math.sin(t*6))*2,false,true);}
  /* lamp posts go by at her speed */
  for(let x=-((off)%140)+100;x<W+10;x+=140){if(lamp){c.drawImage(lamp,Math.round(x*2)/2-3,91,9,31);continue;}R(c,x,52,3,70,K);R(c,x-3,48,9,6,K);R(c,x-2,49,7,4,'#ffe08a');}
  /* what is on the pavement */
  this.obs.forEach(o=>{const x=Math.round(o.x);
   if(o.k==='puddle'){R(c,x-2,GY-1,o.w+4,5,'#2f6a9e');R(c,x,GY-2,o.w,4,'#5c9bd0');R(c,x+3,GY-1,o.w/3,1,'#e6f6ff');}
   else if(o.k==='cat'&&L.pic('assets/characters/char-companion-walk.png')){/* the town cat, facing her */const im=L.pic('assets/characters/char-companion-walk.png'),fr=o.walk?Math.floor(t*8)%4:0;
    c.globalAlpha=0.3;R(c,x,GY-1,11,2,K);c.globalAlpha=1;c.drawImage(im,fr*48+12,64+42,24,22,x,GY-10.5,12,11);}
   else if(o.k==='cat'){const cc=o.c,ft=o.walk?Math.round(Math.sin(t*12))*1:0;R(c,x,GY-8,12,6,K);R(c,x+1,GY-7,10,4,cc);R(c,x-3,GY-11,6,6,K);R(c,x-2,GY-10,4,4,cc);
    R(c,x-3,GY-13,2,2,K);R(c,x+1,GY-13,2,2,K);R(c,x-1,GY-9,1,1,K);R(c,x+11,GY-12,2,6,K);R(c,x+1,GY-2+ft,2,2,K);R(c,x+8,GY-2-ft,2,2,K);}
   else{R(c,x-4,80,2,GY-80,'#8a5a32');R(c,x+o.w+2,80,2,GY-80,'#8a5a32');R(c,x-4,84,o.w+8,1,K);
    o.c.forEach((cc,i)=>{const sw=Math.round(Math.sin(t*3+i)*1);if(MiniGames.call&&MiniGames.call.clothes)MiniGames.call.clothes(c,o.p[i],cc,x+i*24+sw,83,2);else{R(c,x+2+i*24+sw,85,20,22,K);R(c,x+3+i*24+sw,86,18,20,cc);}});}});
  /* her: running, in the air, or ducking */
  const im=walkSheet&&walkSheet(PAL.me),hx=PX,fy=Math.round(GY-this.y),bob=this.y>0||this.trip?0:Math.round(Math.abs(Math.sin(t*14))*2);
  if(this.trip){c.save();c.translate(hx,fy-6);c.rotate(1.2);if(im){c.imageSmoothingEnabled=false;c.drawImage(im,0,0,48,64,-12,-26,24,32);}else person(c,0,6,PAL.me,0,false,true);c.restore();}
  else if(this.duck>0&&this.y<=0){if(im){c.imageSmoothingEnabled=false;c.drawImage(im,0,0,48,44,hx-13,fy-16,26,16);}else person(c,hx,fy,PAL.me,0,false,false);}
  else person(c,hx,fy+10,PAL.me,bob,false,true);
  /* the two buttons (her thumbs); the pressed one lights up */
  [['jump','JUMP',84],['duck','DUCK',166]].forEach(([id,s,x])=>{const on=this.btn&&this.btn.id===id;frame(c,x,144,70,24,on?'#ffe9a8':'#f4ecd8');R(c,x+1,164,68,3,'#d9cdb3');
   const ax=x+14,ay=156,up=id==='jump';R(c,ax-1,up?ay-1:ay-6,3,7,K);for(let r=0;r<5;r++){const w=9-r*2;R(c,ax+1-Math.ceil(w/2)+0,up?ay-2-r:ay+1+r,w,1,K);}
   wtxt(c,s,x+42,155.5,K,10);});};
 g.allLines=function(){return [['wong',LINES.start],['wong',LINES.faster]];};
 return g;
});
})();
