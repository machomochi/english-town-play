/* EnglishTown mini-game: Minibus Run (bus). She drives; Uncle Wong calls go, left, right or stop at each junction.
   On the rulebook (plans/minigame-rulebook.md): controls 'four' (the four keys are the targets), the runner gives the clock
   (time to the junction), hearts, speed, levels and coins. A wrong key or time up is a bump: a heart (once per junction),
   the bus is put back on the road and the next call comes (the word comes back later, as in every game).
   Levels: 1 the call is written (the keys are the pictures); 2 written in the first half of the round; 3 voice only.
   The four words come from the curriculum (takes: direction, action). Needs minigames.js loaded first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register)return;
const {W,H,K,R,txt,wtxt,txtW,spr,frame,glow,rnd,pick,shuffle,drawIcon,iconCanvas,person,hopY,heart,speaker,keycap,Sound,PAL,CUST,NS,GF,bubble,moveToward,Px,listenIcon}=MiniGames.lib;
/* ================= Minibus Run ================= */
const DIRS={go:'up',left:'left',right:'right',stop:'down'};
function cmdOf(w){let k=(w.key||w.t||'').toLowerCase();if(k==='up'||k==='straight')k='go';return DIRS[k]?k:null;}

/* ---- Old Town street pictures (assets/world/, listed in assets/world/art.js; the shelter is read by path) ---- */
const FILES={'street-paint':'assets/world/minibus-street.png','face-driver':'assets/characters/spring-driver.png','face-him':'assets/characters/spring-him.png','bus-shelter':'assets/world/building-stop.png','bust-driver':'assets/characters/bust-driver.png','bust-him':'assets/characters/bust-him.png'};
const pics={};
function art(id){let im=pics[id];if(!im){const src=(window.ART||{})[id]||FILES[id];if(!src)return null;im=pics[id]=new Image();im.onerror=()=>{im.bad=1;};im.src=src;}return im.complete&&im.naturalWidth&&!im.bad?im:null;}
/* the order of lots along the street; the right side runs the same list from further along */
const SEQ=['bld-bakery','bld-noodles','park','bld-stationery','bld-fish','bld-tailor','bld-shoes','garden','bld-barber','bld-laundromat','bld-bookshop','bld-fong','park','bld-kwan','bld-ho','bld-cafe','bld-flowers'];
const PRELOAD=['street-paint','face-driver','face-him'].concat(SEQ.filter(x=>x.startsWith('bld-')).concat(['tex-pavement','tex-road','tex-grass','prop-tree','prop-street-lamp','prop-planter','prop-bench','prop-mailbox','prop-hydrant','prop-bush','prop-flowers','prop-bin','bus-shelter','bust-driver','bust-him']));
const half=v=>Math.round(v*2)/2;
/* a picture at its own pixel size (the world is drawn at 640x360; the game's 320x180 canvas is doubled), bottom centre at (x,y) */
function put(c,id,x,y){const im=art(id);if(!im)return 0;const w=im.naturalWidth/2,h=im.naturalHeight/2;c.drawImage(im,half(x-w/2),half(y-h),w,h);return h;}
/* a tiling texture over a box, its rows moving with the street (oy) */
function tile(c,id,x,y,w,h,oy){const im=art(id);if(!im)return;const tw=im.naturalWidth/2,th=im.naturalHeight/2;c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
 const y0=y-((((y-oy)%th)+th)%th);for(let ty=half(y0);ty<y+h;ty+=th)for(let tx=x;tx<x+w;tx+=tw)c.drawImage(im,tx,ty,tw,th);c.restore();}
MiniGames.register('minibus',function(){
 const g={voice:'wong',rulebook:true,clock:[0,6,5,4.5],cfg:{warm:3,rush:6},minWords:4,maxWords:4,title:'MINIBUS RUN',card:{art:'driver',face:'assets/characters/spring-driver.png',host:'Uncle Wong',goal:'Listen and drive.'},accepts:w=>!!cmdOf(w),hearHint:true,outro:true};
 g.makeWords=function(list,ctx,opts){const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.cfg={warm:3,rush:[0,15,17,19][lv]};
  const ws=MiniGames.lib.takeWords(list,ctx,{takes:['direction','action'],n:4,only:w=>['go','stop','left','right'].indexOf(w.id)>=0});
  return ws.length>=4?ws:['go','stop','left','right'].map(id=>({id,t:id,key:id}));};
 const JH=40,BUSY=134,LINE=BUSY-20,BX=172;
 /* the street is cut into slots L tall (world rows). Each slot holds one Old Town building or a little park on each side, drawn whole,
    so nothing is ever cut in half. A junction or the last stop takes a whole slot (this.special[k]), and the street scrolls with no seams. */
 const L=76;
 g.init=function(rt){this.rt=rt;this.scroll=0;this.bus={x:BX,y:0,rot:0};this.j=null;this.state='cruise';this.wait=1;this.fade=0;this.choice=null;this.glowKey=null;this.rider=null;this.pressed=null;this.pressT=0;this.obs=null;this.stars=0;this.special={};
  for(const id of PRELOAD)art(id);};
 /* keys (Daniel): A and D turn on the left; STOP on Space and GO on Enter on the right. W and S also work as go and stop. */
 const KEYS=[['left','A'],['right','D'],['stop','Space'],['go','Enter']];
 /* the four keys are the tappable things (rulebook 1.2): a tap or click on one, or its key */
 g.controls='four';
 g.targets=function(){const b=this.keyBox;if(!b)return [];return KEYS.map(([cmd],i)=>({id:cmd,x:b.x+4+i*30+(i>=2?4:0),y:b.y+3,w:28,h:40}));};
 g.pick=function(id){this.onCmd(id);};
 g.drawKeys=function(c,x,y,t){if(this.rt&&this.rt.state==='play')this.keyBox={x,y};
  frame(c,x,y,128,46,'#fdf8ec');
  KEYS.forEach(([cmd,key],i)=>{const tx=x+4+i*30+(i>=2?4:0),ty=y+3,on=this.pressT>0&&this.pressed===cmd||this.choice===cmd,lit=this.glowKey===cmd;
   frame(c,tx,ty,28,40,on?'#ffd43b':cmd==='stop'?'#f9dcd6':cmd==='go'?'#d8f0d4':'#f4ecd8');
   drawIcon(c,{id:cmd,t:cmd},tx+2,ty+2,2);
   if(MiniGames.lib.keysHints()){const kw=key.length>1?28:12;frame(c,tx+14-kw/2,ty+27,kw,12,'#fff');txt(c,key,tx+14,ty+33,K,9);} /* phones tap the key itself (ui/parts/touch.js) */
   if(lit)glow(c,tx,ty,28,40,t);});
  R(c,x+64,y+6,1,34,'#c9c0b0');};
 g.drawHelp=function(c,t){drawBus(c,80,78,0);this.drawKeys(c,124,70,t);};
 g.begin=function(){this.wait=0.6;};
 g.onHear=function(){if(this.j&&this.j.called)this.rt.say(this.j.said||this.j.word,this.rt.dir.slow);};
 g.onKeyName=function(k){if(k==='enter'){this.onCmd('go');return true;}if(k===' '){this.onCmd('stop');return true;}return false;};
 g.onDir=function(d){this.onCmd(Object.keys(DIRS).find(k=>DIRS[k]===d));};
 g.onCmd=function(cmd){
  this.pressed=cmd;this.pressT=0.25;
  if(!this.j||!this.j.called)return;
  if(this.state==='approach'){if(!this.choice){this.choice=cmd;Sound.pick();}return;} /* first key counts: no changing your mind by mashing */
  if(this.state==='wait')this.exec(cmd);
 };
 g.line=function(w){const c=cmdOf(w);return c==='go'?pick(['Go straight on!','Go, go, go!','Keep going!']):c==='stop'?pick(['Stop here, please!','Stop at the bus stop!']):pick(['Turn '+c+' here!','Turn '+c+', please!']);};
 /* said once per question (the ear repeats it); the runner's clock is the time to the junction, and the bus drives to arrive in good time */
 g.call=function(){const rt=this.rt,j=this.j,t=rt.turn;j.called=true;j.said=this.line(j.word);rt.say(j.said,j.slow||rt.dir.slow);
  if(t.demo)this.glowKey=cmdOf(j.word);
  j.limit=t.clock?t.clock.max:0;j.age=0;
  const dist=(LINE-JH-8)-j.y;j.v=j.limit?Math.max(40,dist/(0.55*j.limit)):55;};
 g.onTimeUp=function(){if(this.state==='approach'||this.state==='wait')this.crash('timeout');};
 g.exec=function(cmd){
  const rt=this.rt,j=this.j,want=cmdOf(j.word),ok=cmd===want;this.choice=null;
  if(!ok){this.crash(cmd);return;}
  rt.fxRight(this.bus.x,BUSY-20);if(rt.turn.special)rt.fxHearts(30,30);rt.endTurn();this.glowKey=null;
  j.ok=true;
  if(cmd==='go'){Sound.honk();this.state='straight';}
  else if(cmd==='stop'){Sound.brake();this.state='board';this.actT=0;this.rider={x:214,y:j.y+JH+40,t:0};}
  else{Sound.honk();this.state='turn';this.turnDir=cmd==='left'?-1:1;}
 };
 /* a cartoon bump: wrong key, or time ran out. Cones, a road-works barrier or a parked car; nobody is hurt. */
 g.crash=function(cmd){
  const j=this.j;j.ok=false;this.choice=null;this.state='crash';this.actT=0;this.hit=false;
  const bx=this.bus.x,by=BUSY;
  if(cmd==='timeout')this.obs={kind:'cones',x:bx,y:by-30,dx:0,dy:-1};
  else if(cmd==='go')this.obs={kind:'barrier',x:bx,y:by-30,dx:0,dy:-1};
  else if(cmd==='stop')this.obs={kind:'tail',x:bx,y:H+24,dx:0,dy:0};
  else{const d=cmd==='left'?-1:1;this.obs={kind:'car',x:bx+d*34,y:by-6,dx:d,dy:0};this.bus.rot=d*0.35;}
 };
 g.update=function(dt){
  const rt=this.rt,sp=rt.speed();if(this.pressT>0)this.pressT-=dt;
  const scrollBy=v=>{this.scroll+=v;if(this.j)this.j.y+=v;if(this.arrive)this.arrive.y+=v;};
  if(this.state==='cruise'){scrollBy(70*sp*dt);this.wait-=dt;if(this.wait<=0){const t=rt.noMore?null:rt.nextTurn();
    /* no more calls: the last stop comes into view, the bus pulls in, Uncle Wong says "Here we are!" and the round ends */
    if(!t&&rt.noMore&&!this.arrive){const k=this.freeSlot();this.special[k]='arrive';this.arrive={k,y:k*L+this.scroll+30,t:0,said:false};this.state='arrive';}
    if(t){this.j={y:0,word:t.word,called:false,slow:!!t.slow,tries:0};this.place(this.j);this.state='approach';}}}
  else if(this.state==='approach'){const j=this.j;
   if(!j.called){scrollBy((j.y<-80?150:55)*sp*dt);if(j.y>-JH-10)this.call();}
   else{j.age+=dt;scrollBy((this.choice?150:j.v)*dt);
    if(rt.isAuto()&&!this.choice&&j.age>(rt.turn.demo?1:0.35)){let cmd=cmdOf(j.word);if(rt.auto&&rt.err&&!rt.turn.missed&&Math.random()<rt.err)cmd=pick(['go','left','right','stop'].filter(x=>x!==cmd));this.pressed=cmd;this.pressT=0.3;this.choice=cmd;}}
   if(j.y+JH+8>=LINE){j.y=LINE-JH-8;this.state='wait';Sound.brake();if(this.choice)this.exec(this.choice);}}
  else if(this.state==='wait'){const j=this.j;
   if(rt.isAuto()&&!this.autoDone){this.autoDone=true;this.exec(cmdOf(j.word));}}
  else if(this.state==='arrive'){const a=this.arrive;
   if(a.y<BUSY-36){scrollBy(Math.max(18,Math.min(70*sp,(BUSY-36-a.y)*2.2))*dt);}
   else{if(!a.stopped){a.stopped=true;Sound.brake();this.rider={x:this.bus.x+6,y:BUSY-12,off:true};}
    a.t+=dt;const r=this.rider;if(r&&r.off)r.x+=((art('street-paint')?232:250)-r.x)*Math.min(1,dt*3);
    if(a.t>0.6&&!a.said){a.said=true;rt.say('Here we are!');rt.caption('Here we are!',2.5);Sound.honk();}
    if(a.t>2.6)rt.endRound();}}
  else if(this.state==='straight'){scrollBy(90*sp*dt);if(this.j.y>H+10)this.afterLeave();}
  else if(this.state==='turn'){const j=this.j,cy=BUSY;if(j.y+JH/2<cy){scrollBy(Math.min(80*sp*dt,cy-(j.y+JH/2)));}else{this.bus.rot=this.turnDir;this.bus.x+=this.turnDir*130*sp*dt;if(this.bus.x<-30||this.bus.x>350)this.afterLeave();}}
  else if(this.state==='board'){this.actT+=dt;const r=this.rider;if(r){r.x+=(this.bus.x+12-r.x)*Math.min(1,dt*4);if(this.actT>0.7)this.rider=null;}if(this.actT>0.8){this.state='straight';Sound.honk();}}
  else if(this.state==='crash'){const o=this.obs,j=this.j;this.actT+=dt;
   if(!this.hit){
    if(o.kind==='tail'){o.y-=170*dt;if(o.y<=BUSY+19)o.y=BUSY+19,this.impact();}
    else{this.bus.x+=o.dx*70*dt;this.bus.y+=o.dy*70*dt;
     const gap=o.dx?Math.abs(o.x-this.bus.x)-21:(this.bus.y+BUSY-18)-(o.y+4);if(gap<=0||this.actT>0.4)this.impact();}}
   else{this.stars+=dt;if(this.stars>1.3)this.afterLeave();}}
  else if(this.state==='fade'){this.fade+=dt;
   /* while the screen is dark: a new street, after a turn or a bump; a missed word comes back later (rulebook 2) */
   if(this.fade>=0.3&&!this.reset){this.reset=true;this.bus.x=BX;this.bus.y=0;this.bus.rot=0;this.obs=null;this.stars=0;this.special={};this.glowKey=null;this.j=null;}
   if(this.fade>=0.6){this.fade=0;this.reset=false;if(this.j)this.state='approach';else{this.state='cruise';this.wait=0.3/sp;}}}
  if(this.state!=='wait')this.autoDone=false;
 };
 g.impact=function(){const rt=this.rt,j=this.j;this.hit=true;this.stars=0;
  Sound.bang();rt.shake(0.3);rt.fxWrong(this.bus.x,BUSY-24);rt.markMiss();this.glowKey=cmdOf(j.word);rt.endTurn(); /* the right key lights up, and the question ends */
  for(let i=0;i<10;i++)rt.parts.push(new Px(this.bus.x,BUSY-18+this.bus.y,rnd(-60,60),rnd(-60,20),0.35,i%2?'#ffd43b':'#f47a20'));};
 g.afterLeave=function(){if(this.j&&this.j.ok&&this.state!=='turn'){this.j=null;this.state='cruise';this.wait=0.4/this.rt.speed();this.bus.x=BX;this.bus.y=0;this.bus.rot=0;}else{this.state='fade';this.fade=0;this.reset=false;}};

 /* Old Town on both sides: pavement, one shop (or a little park) per slot, lamps and planters on the kerb, the road in the middle */
 g.street=function(c,t){
  const sc=this.scroll,sp=this.special,j=this.j;c.imageSmoothingEnabled=false;
  tile(c,'tex-pavement',0,0,120,H,sc);tile(c,'tex-pavement',200,0,120,H,sc);
  tile(c,'tex-road',120,0,80,H,sc);
  R(c,118,0,2,H,'#8a857c');R(c,120,0,1,H,'#2f3036');R(c,200,0,2,H,'#8a857c');R(c,199,0,1,H,'#2f3036');
  for(let y=-20;y<H;y+=24)R(c,159,((y+sc)%240+240)%240-20,2,12,'#e8e8e8');
  const k0=Math.floor(-sc/L)-1,k1=Math.floor((H-sc)/L)+1,n=SEQ.length,md=v=>((v%n)+n)%n;
  /* cross streets first, so nothing of a shop is ever under them */
  for(let k=k0;k<=k1;k++)if(sp[k]==='junction'){const y=Math.round(k*L+sc+(L-JH)/2);
   R(c,0,y-1,120,1,'#8a857c');R(c,200,y-1,120,1,'#8a857c');R(c,0,y+JH,120,1,'#8a857c');R(c,200,y+JH,120,1,'#8a857c');
   cross(c,y,'#4a4a4f',JH);}
  for(let k=k0;k<=k1;k++){const top=k*L+sc,kind=sp[k];if(kind==='junction')continue;
   for(const side of[0,1]){const cx=side?272:48,id=SEQ[md(k+side*8)],base=top+L-3;
    if(side&&kind==='arrive'){put(c,'prop-bush',300,base-4);put(c,'bus-shelter',252,base-12);continue;}
    if(id==='park'||id==='garden'){tile(c,'tex-grass',cx-42,top+6,84,L-10,sc);R(c,cx-42,top+L-4,84,1,'#5b7a3a');
     if(id==='park'){put(c,'prop-tree',cx-14,base-8);put(c,'prop-bench',cx+22,base-6);put(c,'prop-flowers',cx+24,base-24);}
     else{put(c,'prop-bush',cx-26,base-34);put(c,'prop-bush',cx+26,base-34);put(c,'prop-flowers',cx-20,base-8);put(c,'prop-flowers',cx,base-12);put(c,'prop-flowers',cx+20,base-8);put(c,'prop-bin',cx+36,base-4);}
     continue;}
    const h=put(c,id,cx,base);
    const im=art(id);if(im&&im.naturalWidth<140){const dx=im.naturalWidth/4+10;put(c,'prop-planter',cx-dx,base);put(c,'prop-planter',cx+dx,base);}}
   /* the kerbs: a lamp each side, and now and then a planter, a postbox or a hydrant */
   put(c,'prop-street-lamp',114,top+10);put(c,'prop-street-lamp',206,top+70);
   if(md(k)%3===1)put(c,'prop-planter',108,top+52);
   if(md(k)%4===2)put(c,'prop-mailbox',110,top+70);
   if(md(k)%3===0&&kind!=='arrive')put(c,'prop-hydrant',217,top+40);}
 };

 /* Francis's painted street (Daniel 16 Dec: "his style fits it perfectly"), baked into one picture that loops with no seam:
    assets/world/minibus-street.png, 640 wide, its road edges on our lanes. Cross streets and the last stop are drawn over it. */
 g.painted=function(c,t){
  const sc=this.scroll,sp=this.special,im=art('street-paint'),th=im.naturalHeight/2;c.imageSmoothingEnabled=false;
  const y0=half(((sc%th)+th)%th-th);for(let y=y0;y<H;y+=th)c.drawImage(im,0,y,W,th);
  for(let y=-20;y<H;y+=24)R(c,159,((y+sc)%240+240)%240-20,2,12,'#f4efe6');
  const k0=Math.floor(-sc/L)-1,k1=Math.floor((H-sc)/L)+1;
  for(let k=k0;k<=k1;k++)if(sp[k]==='junction'){const y=Math.round(k*L+sc+(L-JH)/2);
   /* corners: pavement only beside the roads, never across them */
   for(const [x0,w] of [[0,120],[200,120]]){R(c,x0,y-7,w,7,'#cfb0a5');R(c,x0,y-8,w,1,'#8d7068');R(c,x0,y+JH,w,7,'#cfb0a5');R(c,x0,y+JH+7,w,1,'#8d7068');
    for(let x=x0+3;x<x0+w;x+=10){R(c,x,y-7,1,7,'#b8988e');R(c,x+5,y+JH,1,7,'#b8988e');}}
   cross(c,y,'#524b59',JH);}
  for(let k=k0;k<=k1;k++)if(sp[k]==='arrive'){const top=k*L+sc;put(c,'bus-shelter',236,top+60);}
 };
 /* the first whole slot above the screen */
 g.freeSlot=function(){return Math.floor(-this.scroll/L)-1;};
 g.place=function(j){if(j.k!==undefined)delete this.special[j.k];const k=this.freeSlot();j.k=k;this.special[k]='junction';j.y=k*L+this.scroll+(L-JH)/2;};
 g.draw=function(c,t){
  const rt=this.rt,j=this.j,turn=rt.turn,sc=this.scroll;
  if(art('street-paint')){this.painted(c,t);}else if(art('tex-pavement')&&art('tex-road')){this.street(c,t);}else{
  R(c,0,0,W,H,'#7ec850');
  for(let y=-20;y<H+20;y+=10)for(let x=0;x<W;x+=40)R(c,x+((y/10)%2?12:28),((y+sc)%200+200)%200-10,1,2,'#5fa83a');
  R(c,96,0,24,H,'#cfc7bb');R(c,200,0,24,H,'#cfc7bb');R(c,120,0,80,H,'#4a4a4f');R(c,119,0,1,H,'#8a857c');R(c,200,0,1,H,'#8a857c');
  for(let y=-20;y<H;y+=24)R(c,159,((y+sc)%240+240)%240-20,2,12,'#e8e8e8');
  for(const tx of[30,70,250,290]){for(let k=0;k<3;k++){const ty=(((k*70+tx)+sc)%210+210)%210-20;R(c,tx+5,ty+9,4,6,'#7a4a24');R(c,tx,ty-3,14,13,'#1f5a22');R(c,tx+1,ty-2,12,11,'#2f7d32');R(c,tx+3,ty,4,3,'#4caf50');}}
  if(j){const y=Math.round(j.y);R(c,0,y-6,W,JH+12,'#cfc7bb');R(c,0,y,W,JH,'#4a4a4f');
   for(let x=0;x<W;x+=24)if(x<110||x>210)R(c,x,y+JH/2-1,12,2,'#e8e8e8');
   for(let x=124;x<198;x+=8)R(c,x,y+JH+1,5,5,'#e8e8e8');
   R(c,120,y+JH+10,40,2,'#e8e8e8');}
  if(this.arrive){const sy=Math.round(this.arrive.y);R(c,200,sy-30,24,90,'#cfc7bb');R(c,204,sy,16,20,K);R(c,205,sy+1,14,18,'#9ad0ec');R(c,203,sy-2,18,3,'#2e8b57');}}
  if(j){const y=Math.round(j.y),sy=y+JH+12;R(c,204,sy,16,20,K);R(c,205,sy+1,14,18,'#9ad0ec');R(c,203,sy-2,18,3,'#2e8b57');R(c,218,sy+22,2,10,'#555');frame(c,213,sy+17,12,10,'#2e8b57');txt(c,'B',219,sy+22,'#fff',9);
   if(!this.rider||this.state!=='board')person(c,214,sy+40,CUST[2],0,true);}
  if(this.rider)person(c,this.rider.x,this.rider.y,CUST[2],0,true);
  if(this.arrive){const sy=Math.round(this.arrive.y);
   const lw=Math.ceil(txtW(c,'Last stop',9,true))+10;const lx=art('street-paint')?236:252;frame(c,lx-lw/2,sy-28,lw,13,'#fdf8ec','#2e8b57');wtxt(c,'Last stop',lx,sy-21.5,K,9);
   for(let i=0;i<4;i++)R(c,124+i*18,sy+44,10,3,'#e8e8e8');}
  const o=this.obs;if(o&&o.kind!=='tail')drawObs(c,o);
  const wob=this.state==='crash'&&this.hit&&this.stars<0.4?Math.sin(this.stars*40)*0.08:0;
  drawBus(c,this.bus.x-11,BUSY-18+this.bus.y,this.bus.rot+wob);
  if(o&&o.kind==='tail')drawObs(c,o);
  if(this.state==='crash'&&this.hit){const bx=this.bus.x,by=BUSY-26+this.bus.y;
   for(let i=0;i<3;i++){const a=this.stars*7+i*2.094,sx=Math.round(bx+Math.cos(a)*11),sy=Math.round(by+Math.sin(a)*3);R(c,sx-1,sy,3,1,'#ffd43b');R(c,sx,sy-1,1,3,'#ffd43b');}
   if(this.stars<0.5){c.globalAlpha=1-this.stars*2;txt(c,'BANG!',bx,by-30,'#d2483c',13.5);c.globalAlpha=1;}}
  // passenger window
  /* Uncle Wong's window, bottom left: the top left is the hearts and the R and H keys (rulebook 11) */
  const WY=120;c.save();c.translate(0,WY-4);
  frame(c,4,4,72,46,'#fdf8ec');R(c,5,5,70,11,'#2e8b57');txt(c,'BUS',40,10.5,'#fff',9);
  const pal=turn&&turn.special?PAL.bf:PAL.driver,paint=art(turn&&turn.special?'face-him':'face-driver'),face=art(turn&&turn.special?'bust-him':'bust-driver');
  if(paint){const b=rt.speaking>0?Math.round(Math.abs(Math.sin(t*9))):0;c.imageSmoothingEnabled=true;c.drawImage(paint,5,16-b,34,34*paint.naturalHeight/paint.naturalWidth);c.imageSmoothingEnabled=false;}
  else if(face){const f=rt.speaking>0?(Math.floor(t*8)%2?3:2):(t%3.4)>3.25?1:0;c.imageSmoothingEnabled=false;c.drawImage(face,f*144,0,144,144,5,15,34,34);}
  else{c.save();c.translate(8,18);c.scale(2,2);spr(c,NS,0,0,pal);c.restore();}
  c.restore();
  /* the call: written while rt.written says so; the picture only in Watch or a hint (the keys are the pictures) */
  if(j&&j.called&&turn&&(this.state==='approach'||this.state==='wait'||this.state==='crash')){const showPic=turn.demo||turn.hint,showText=rt.written(turn),lab=j.said||j.word.t,
    bw=(showText?Math.ceil(txtW(c,lab,9,true))+12:36)+(showPic?18:0),bx=4,by=WY-26; /* above his window, on the pavement left of the road */
   frame(c,bx,by,bw,20,'#fff');R(c,bx+20,by+19,4,4,K);R(c,bx+21,by+19,2,2,'#fff');
   if(showPic)drawIcon(c,{id:cmdOf(j.word),t:j.word.t},bx+3,by+3,1.2);
   if(showText)wtxt(c,lab,bx+(showPic?18:0)+(bw-(showPic?18:0))/2,by+10,K,9);else listenIcon(c,bx+(showPic?18:0)+8,by+1,rt.speaking>0,rt.t);
   if(turn.special)heart(c,bx+bw-5,by-3);
   const kind=showPic?'pic':showText?'text':'listen';rt.bubbles[kind]=(rt.bubbles[kind]|0)+1;}
  // keys
  if(this.state!=='arrive')this.drawKeys(c,190,132,t);
  if(this.fade>0){c.globalAlpha=Math.min(1,this.fade<0.3?this.fade/0.3:(0.6-this.fade)/0.3);R(c,0,0,W,H,'#14161c');c.globalAlpha=1;}
 };
 /* every line Uncle Wong can say, for the voice builder (tools/minigame-lines.js) */
 g.allLines=function(){return ['Go straight on!','Go, go, go!','Keep going!','Stop here, please!','Stop at the bus stop!','Turn left here!','Turn left, please!','Turn right here!','Turn right, please!'].map(s=>['wong',s]);};
 return g;
});

/* a plain four-way crossing at row y: the cross street open both ways, an empty box in the middle,
   white dashed lines that stop short of the box, zebra crossings on all four sides, and a stop line in the bus's lane */
function cross(c,y,road,JH){const WH='#f4efe6';
 R(c,0,y,W,JH,road);R(c,120,y-16,80,16,road);R(c,120,y+JH,80,18,road);
 for(let x=-4;x<96;x+=24)R(c,x,y+JH/2-1,12,2,WH);for(let x=228;x<W;x+=24)R(c,x,y+JH/2-1,12,2,WH);
 for(let x=124;x<198;x+=8){R(c,x,y-14,4,11,WH);R(c,x,y+JH+3,4,11,WH);}
 for(let yy=y+3;yy<y+JH-2;yy+=7){R(c,102,yy,14,4,WH);R(c,204,yy,14,4,WH);}
 R(c,161,y+JH+15,37,2,WH);}
function cone(c,x,y){x=Math.round(x);y=Math.round(y);R(c,x-1,y-7,2,2,'#f47a20');R(c,x-2,y-5,4,2,'#fff');R(c,x-3,y-3,6,3,'#f47a20');R(c,x-4,y,8,2,'#3a3a3a');}
function drawObs(c,o){const x=Math.round(o.x),y=Math.round(o.y);
 if(o.kind==='cones'){cone(c,x-12,y+4);cone(c,x,y+4);cone(c,x+12,y+4);}
 else if(o.kind==='barrier'){R(c,x-17,y-2,2,8,'#555');R(c,x+15,y-2,2,8,'#555');R(c,x-19,y-4,38,5,K);for(let i=0;i<6;i++)R(c,x-18+i*6,y-3,6,3,i%2?'#fff':'#d2483c');cone(c,x-24,y+6);cone(c,x+24,y+6);}
 else if(o.kind==='car'){R(c,x-10,y-12,20,26,K);R(c,x-9,y-11,18,24,'#4f7cc9');R(c,x-7,y-8,14,6,'#9ad0ec');R(c,x-7,y+5,14,5,'#9ad0ec');}
 else if(o.kind==='tail'){R(c,x-9,y,18,24,K);R(c,x-8,y+1,16,22,'#e0a33a');R(c,x-6,y+3,12,5,'#9ad0ec');R(c,x-7,y,3,1,'#fff6a8');R(c,x+4,y,3,1,'#fff6a8');}
}
function drawBus(c,x,y,rot){
 c.save();c.translate(Math.round(x)+11,Math.round(y)+18);if(rot)c.rotate(rot*Math.PI/2);c.translate(-11,-18);
 R(c,-2,5,2,3,K);R(c,22,5,2,3,K); /* mirrors */
 R(c,0,0,22,36,K);R(c,1,1,20,34,'#fff2c5');R(c,2,2,18,5,'#7fc4d6');R(c,3,3,5,1,'#cdeef4');
 R(c,1,8,20,22,'#1f7a6c');R(c,3,10,16,18,'#fff2c5');R(c,5,12,12,6,'#f1d9a0');R(c,8,13,6,4,'#d3a86e'); /* green roof, cream top, hatch */
 for(let i=0;i<4;i++){R(c,1,10+i*5,1,3,'#8ad4d9');R(c,20,10+i*5,1,3,'#8ad4d9');} /* side windows */
 R(c,1,30,20,1,'#d2483c');R(c,9,0,4,1,'#e03a2a');R(c,2,33,4,2,'#ffd43b');R(c,16,33,4,2,'#ffd43b');R(c,7,34,8,1,'#8a857c');
 c.restore();
}

})();

/* Minibus Run just for fun at the bus stop (Daniel, 16 Dec: replay through games-for-fun). jobs/jobs.js loads after this
   file, so the job is added once every script has run. She walks into the bus stop and Uncle Wong asks; the coins are hers.
   Talking to Uncle Wong himself still opens his lesson and practice as before. */
if(typeof window!=='undefined')window.addEventListener('DOMContentLoaded',()=>{try{
 if(window.Jobs&&Jobs.add&&!Jobs.list['bus-fun'])Jobs.add({id:'bus-fun',place:'old-town',at:{spot:'bus-stop'},pay:false,title:'Minibus Run',boss:'Uncle Wong',voice:'wong',game:'minibus',
  words:['left','right','go','stop'],
  offer:"Do you want to drive the minibus? I'll tell you where to go!",yes:"Yes, let's go!",no:'Not today, sorry.'});}catch(e){}});
