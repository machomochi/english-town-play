/* EnglishTown fun break: Crab Catch (July, the rock pools and the crab rocks, with two island children). Plan: plans/07-july/mini-games.md.
   How it plays, quick hands: crabs look out of nine holes and run sideways for the pools. One tap scoops a crab into the bucket.
     - red: easy. Yellow: tiny, very fast, 3 points. Blue: jumps sideways from the first tap. Green: wears a bottle cap or a shell, and
       that comes off first. Purple: holds up one big claw; a tap while it is up is a pinch (a short "ouch"), so she waits until it is down.
     - a tap on empty rock is a stamp of the foot: the crab nearest to it hides. Three in a row without a miss gives one more point.
     - a wave comes over the rocks, washes the runners away and fills the pools; one crab surfs on it (5 points); then they all come out.
     - a gull sits down on the bucket and lets two crabs out if nobody tells it to go.
     - the mossy rock at the bottom is Grandpa, the oldest crab on the island. Once he stands up, and every crab stops to greet him.
   Then they all go home: the bucket is emptied on South Sands, she picks one and cheers (taps), and they race to the sea, sideways.
   Nobody is hurt and nobody is kept. No English test and no hearts (fun.js). Levels: more crabs, faster, more tempers, one more wave.
   Doing nothing ends the round too. Pictures: tools/draft/july/crabs.py on july-rock-pools.png (holes: tools/draft/july/spots.json) and
   july-south-sands.png. Needs minigames.js, parts.js, stage.js and fun.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{Sound,pic,pick,shuffle}=L,{R,step,text,textW,panel,wood,INK,GOLD}=P;
const A='assets/world/july-',POOLS=A+'rock-pools.png',SANDS=A+'south-sands.png',BITS=A+'crabs-bits.png',C='assets/characters/char-si-',KID='nar';
/* where each thing lies on the sheet, and per crab: its middle, then its two eyes (printed by crabs.py) */
const B={old_w:[0,0,120,87],old_g:[121,0,120,60],pailb:[242,0,62,58],pailf:[305,0,62,58],gull_s:[0,88,63,48],gull_t:[64,88,63,48],old_s:[128,88,92,44],big_u:[221,88,53,40],box_u:[275,88,47,38],big_h:[0,137,59,36],gull_f:[60,137,68,36],big_a:[129,137,56,35],big_b:[186,137,56,35],red_u:[243,137,40,31],green_u:[284,137,40,31],gull_d:[0,174,69,30],box_h:[70,174,51,29],green_h:[122,174,42,29],red_h:[165,174,44,28],blue_u:[210,174,42,28],box_a:[253,174,49,28],box_b:[303,174,48,28],green_a:[0,205,41,28],green_b:[42,205,41,28],red_a:[84,205,42,27],red_b:[127,205,42,27],blue_h:[170,205,42,27],blue_a:[213,205,42,26],blue_b:[256,205,42,26],mini_u:[299,205,30,21],mini_h:[330,205,28,20],hat:[0,234,22,20],mini_a:[23,234,30,19],mini_b:[54,234,30,19],cap:[85,234,18,11],feather:[104,234,20,8],board:[125,234,38,8]},
 EYE={red_a:[21,16,4,26,4],red_b:[21,16,4,26,4],red_u:[20,15,8,25,8],red_h:[22,17,4,27,4],mini_a:[16,13,2,19,2],mini_b:[14,11,2,17,2],mini_u:[15,12,4,18,4],mini_h:[14,11,2,17,2],blue_a:[22,17,4,27,4],blue_b:[20,15,4,25,4],blue_u:[21,16,6,26,6],blue_h:[21,16,4,26,4],box_a:[21,16,4,26,4],box_b:[20,15,4,25,4],box_u:[20,15,14,25,14],box_h:[21,16,4,26,4],green_a:[21,17,4,25,4],green_b:[20,16,4,24,4],green_u:[20,16,7,24,7],green_h:[21,17,4,25,4],big_a:[29,23,4,35,4],big_b:[29,23,4,35,4],big_u:[27,21,9,33,9],big_h:[30,24,4,36,4],old_s:[46],old_g:[59,47,29,71,29],old_w:[59,47,56,71,56]};
const clamp=(v,a,b)=>v<a?a:v>b?b:v,rnd=(a,b)=>a+Math.random()*(b-a),hash=n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s);};
/* the nine holes, and the pools a crab from each of them runs to */
const HOLE=[[112,92],[318,84],[524,96],[100,190],[330,184],[544,196],[128,288],[322,286],[520,294]];
const GO=[[[192,138],[26,132]],[[246,130],[398,128]],[[458,128],[606,140]],[[184,234],[30,152]],[[254,232],[398,236]],[[474,238],[610,164]],[[188,252],[40,330]],[[252,254],[404,262]],[[468,262],[606,322]]];
const POINT={red:1,green:2,blue:2,mini:3,box:3,big:4},PAIL={x:462,y:212},GRAN={x:421,y:318},KIDS=[[206,204],[226,310]],HER=[404,206];
const SLOT=[[0,4],[-13,2],[13,2],[-5,-4],[9,-6],[-17,-8],[18,-10],[1,-14],[-11,-19],[12,-21],[1,-28],[-7,-33]];
const LV=[null,
 {time:46,gap:[1.25,0.72],run:[78,108],look:[1.0,0.6],need:8,wave:[13,36],gull:[21],old:27,mix:{red:6,green:2,mini:1,box:1,big:1}},
 {time:48,gap:[1.05,0.58],run:[92,132],look:[0.8,0.45],need:12,wave:[12,37],gull:[19,43],old:27,mix:{red:4,green:2,mini:2,blue:2,box:2,big:1}},
 {time:50,gap:[0.9,0.46],run:[108,158],look:[0.62,0.34],need:16,wave:[11,24,42],gull:[18,37],old:29,mix:{red:3,green:3,mini:3,blue:3,box:2,big:2}}];
const SAY={start:'Shh! Here they come!',first:'Got one!',heavy:"He's heavy!",hat:'Nice hat!',pinch:'Ouch! Big claw!',wave:'A wave! Hold on!',surf:"Look! He's surfing!",gull:'Hey, bird! Go away!',lost:'Oh no! Two got out!',old:"It's Grandpa! Look!",full:'So many crabs!',home:"Okay, crabs! Let's go home!",which:'Which one is yours?',go:'Ready? Go!',mine:'You win! Good crab!',end:'Grandpa is first. Again!',none:"They're too fast! Again?"};

MiniGames.titles.crabs='Crab Catch';
MiniGames.register('crabs',function(){
 const g={view:{minH:288},voice:KID,controls:'tap',cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:'CRAB CATCH',card:{host:'An island girl',face:'assets/characters/face-si-kid2.png',goal:'Catch the crabs before they run!'}};
 g.makeWords=function(list,ctx,opts){this.level=clamp((opts&&opts.level)|0||1,1,3);return [];};
 g.init=function(rt){this.rt=rt;MiniGames.fun(rt,this,{better:'more'});this.frame(rt);S.preload([POOLS,SANDS,BITS].concat(['her','kid1','kid2'].map(i=>C+i+'-walk.png'),[C+'kid2-talk.png']));this.fin=new S.Finger(this);
  this.cf=LV[this.level];this.ph='play';this.e=0;this.t0=0;this.cr=[];this.bag=[];this.fx=[];this.fl=[];this.free=[];this.next=1.2;this.ids=0;this.caught=0;this.points=0;this.combo=0;this.ouch=0;this.shake=0;this.jig=0;this.wv=null;this.wn=0;this.gl=null;this.gn=0;this.old={st:'sit',t:0,k:0,hi:0,peep:0};this.wet=0;this.talk=null;this.shown={};this.idle=0;this.act=0;this.lookAt=[320,200];this.wipe=null;this.over=false;this.shot=null;this.rc=null;this.sec=0;this.last='';
  this.kids=[{id:'kid2',hop:0,x:KIDS[0][0],y:KIDS[0][1],row:0},{id:'kid1',hop:0,x:KIDS[1][0],y:KIDS[1][1],row:3}];this.her={hop:0};this.onView(rt.vw);};
 g.begin=function(){this.say(SAY.start,2.6);};
 g.onView=function(v){const b=this.ph==='race';this.sy=v.H>364?-Math.round(b?(v.H-360)*0.7:Math.max(0,v.H-398)):S.shift(this.rt,b?36:26);this.bg=null;if(this.fin)this.fin.stop();};
 /* a fun break on a full screen draws its own top bar and result card (as sandcastle.js does) */
 g.frame=function(rt){const pr=Object.getPrototypeOf(rt),me=this;rt.drawView=function(){const o=P.hud;P.hud=(c,r)=>me.hud(c,r,o);try{pr.drawView.call(this);}finally{P.hud=o;}};rt.drawResult=c=>me.result(c);rt.plan=()=>({n:me.cf.need,done:Math.min(me.cf.need,me.bag.length),open:0});};
 g.say=function(s,t){this.talk={s,t:t||2.2};S.speak(this.rt,[[KID,s]]);};
 g.once=function(k,t){if(this.shown[k])return false;this.shown[k]=1;this.say(SAY[k],t);return true;};
 g.onHear=function(){this.say(this.ph==='race'?(this.rc.st==='pick'?SAY.which:SAY.go):this.gl&&this.gl.st==='sit'?SAY.gull:SAY.start,2.2);};
 g.onHint=function(){this.idle=9;};
 g.grain=function(x,y,n,o){o=o||{};for(let i=0;i<n&&this.fx.length<170;i++)this.fx.push({x:x+(Math.random()-0.5)*(o.w||16),y:y+(Math.random()-0.5)*(o.h||5),vx:(Math.random()-0.5)*(o.v||70),vy:-(o.up||30)*(0.6+Math.random()),l:0.3+Math.random()*0.45,c:pick(o.c||['#efe4d0','#d3c2a8','#b3a08a','#8f7d70']),s:Math.random()<0.45?2:1,g:o.g==null?240:o.g});};
 const WATER=['#ffffff','#befffa','#6fe0d2','#36b3ae'];
 g.splash=function(x,y,n){this.grain(x,y,n||16,{c:WATER,up:62,v:90});Sound.tone(620,0.14,'sine',0.05,240);Sound.tone(900,0.08,'triangle',0.025,400,0.04);};
 g.float=function(s,x,y,col){this.fl.push({s,x:clamp(x,22,618),y,t:0,c:col||'#ffe08a'});};
 g.hopAll=function(k){this.kids.forEach((q,i)=>{q.hop=k+i*0.12;});this.her.hop=k;};

 /* ---------- the crabs ---------- */
 g.prog=function(){return clamp(this.e/this.cf.time,0,1);};
 g.mix=function(a){return a[0]+(a[1]-a[0])*this.prog();};
 g.kind=function(){const m=this.cf.mix,e=this.e;let l=[];for(const k in m){if(e<4&&k!=='red'||e<8&&(k==='box'||k==='blue'||k==='big')||/box|big/.test(k)&&this.cr.some(q=>q.k===k)||k===this.last&&k!=='red')continue;for(let i=0;i<m[k];i++)l.push(k);}const k=pick(l)||'red';this.last=k;return k;};
 g.come=function(k,h,o){if(k==='green'&&h<3)k='red';/* a hat would be under the top bar */const c=Object.assign({id:++this.ids,k,h,x:HOLE[h][0],y:HOLE[h][1]+12,up:0,st:'rise',t:0,seed:Math.random()*9,fl:0,hat:k==='green'?(Math.random()<0.5?'cap':'hat'):null,tease:Math.random()<0.4,hp:k==='big'?3:1},o||{});this.cr.push(c);Sound.tone(300+Math.random()*90,0.05,'triangle',0.025,460);this.grain(c.x,c.y-6,3,{up:18});return c;};
 g.hole=function(){const l=HOLE.map((q,i)=>i).filter(i=>!this.cr.some(c=>c.h===i&&/rise|look|down|out|duck|greet/.test(c.st))&&i!==this.lastH);const h=l.length?pick(l):-1;this.lastH=h;return h;};
 g.runFrom=function(c){const l=GO[c.h==null?4:c.h],q=c.dir?l.slice().sort((a,b)=>(b[0]-a[0])*c.dir)[0]:pick(l);c.st='run';c.t=0;c.up=1;c.tx=q[0]+rnd(-8,8);c.ty=q[1];c.v=this.mix(this.cf.run)*(c.k==='mini'?1.55:c.k==='blue'?1.15:c.k==='big'?0.62:1)*(c.scare?1.3:1);};
 g.can=function(c){return /look|out|run|surf|greet/.test(c.st)||(c.st==='rise'||c.st==='down')&&c.up>0.35;};
 g.clawUp=function(c){return c.k==='box'&&c.st==='out'&&c.t%1.5<0.85;};
 g.step1=function(c,dt){c.t+=dt*(c.tug>0?0.2:1);if(c.tug>0){c.tug-=dt;if(c.st==='run')dt*=0.15;}const to=(v,s)=>{const d=v-c.up;c.up=Math.abs(d)<s*dt?v:c.up+Math.sign(d)*s*dt;return c.up===v;};
  if(c.st==='rise'){if(to(c.low?0.5:0.62,4)){c.st='look';c.t=0;}}
  else if(c.st==='look'){if(c.t>this.mix(this.cf.look)*(c.k==='mini'?0.7:1)){c.t=0;if(c.tease){c.tease=0;c.st='down';}else{c.st='out';Sound.tone(520,0.05,'triangle',0.03,700);}}}
  else if(c.st==='down'){if(to(0,5)&&c.t>0.55){c.st='rise';c.t=0;}}
  else if(c.st==='out'){to(1,6);if(c.k==='box'){if(c.t>3.6)c.st='duck';else if(this.clawUp(c)&&!c.cl){c.cl=1;Sound.tone(240,0.05,'square',0.02,180);Sound.tone(240,0.05,'square',0.02,180,0.12);}else if(!this.clawUp(c))c.cl=0;}else if(c.t>(c.k==='mini'?0.22:c.k==='big'?0.9:0.45))this.runFrom(c);}
  else if(c.st==='greet'){to(1,6);if(this.old.st!=='up'){if(Math.random()<0.5)c.st='duck';else this.runFrom(c);}}
  else if(c.st==='duck'){if(to(0,8))c.dead=1;}
  else if(c.st==='run'){const dx=c.tx-c.x,dy=c.ty-c.y,d=Math.hypot(dx,dy),m=c.v*dt;c.d=(c.d||0)+m;if(d<=m+1){this.splash(c.tx,c.ty);c.dead=1;if(!c.free)this.gone(c);}else{c.x+=dx/d*m;c.y+=dy/d*m;if(Math.random()<dt*9)this.grain(c.x,c.y,1,{up:12,v:20});}}
  else if(c.st==='hop'){const k=Math.min(1,c.t/0.3);c.x=c.x0+(c.x1-c.x0)*k;c.y=c.y0+(c.y1-c.y0)*k-Math.sin(k*Math.PI)*20;if(k>=1){c.y=c.y1;this.runFrom(c);}}
  else if(c.st==='fly'){const k=Math.min(1,c.t/0.46);c.x=c.x0+(PAIL.x-c.x0)*k;c.y=c.y0+(PAIL.y-46-c.y0)*k-Math.sin(k*Math.PI)*(46+Math.abs(PAIL.x-c.x0)*0.12);if(k>=1){c.dead=1;this.bag.push({k:c.k,s:c.seed});this.jig=0.35;Sound.tone(180,0.09,'sine',0.12,110);if(this.bag.length===this.cf.need)this.once('full',2);}}
  else if(c.st==='flee'){const k=clamp(c.t/0.5,0,1);c.x=c.x0+(c.x1-c.x0)*k;c.y=c.y0+(c.y1-c.y0)*k-Math.sin(k*Math.PI)*40;if(k>=1){c.st='run';c.t=0;c.tx=c.x1>c.x0?600:360;c.ty=c.x1>c.x0?164:238;c.v=130;c.free=1;}}
  else if(c.st==='surf'){const w=this.wv;if(!w||w.y<150&&w.k>1.6){c.dead=1;this.splash(c.x,c.y);}else{c.x+=c.v*dt;c.y=w.y+4+Math.sin(c.t*7)*2;if(Math.random()<dt*22)this.grain(c.x-18*Math.sign(c.v),c.y,2,{c:WATER,up:20});}}
  else if(c.st==='swept'){c.y+=60*dt*(c.t<0.5?1:-1);c.x+=Math.sin(c.t*9)*30*dt;if(c.t>0.9)c.dead=1;}};
 g.gone=function(){this.combo=0;};
 g.grab=function(c){const n=POINT[c.k]+(c.st==='surf'?4:0);this.combo++;let p=n;if(this.combo%3===0){p++;this.float('3 in a row!',c.x,c.y-44,'#ffffff');}this.points+=p;this.caught++;c.st='fly';c.t=0;c.x0=c.x;c.y0=c.y;c.up=1;c.spin=c.x<PAIL.x?1:-1;this.float('+'+p,c.x,c.y-26);Sound.right(Math.min(8,this.combo-1));this.grain(c.x,c.y-6,9,{up:44});
  this.kids[this.caught%2].hop=0.4;this.her.hop=0.25;if(this.caught===1)this.once('first',1.4);};
 g.hit=function(c){if(c.k==='box'&&this.clawUp(c)){this.ouch=0.65;this.combo=0;c.t=0;Sound.tone(900,0.05,'square',0.05,300);Sound.tone(200,0.16,'triangle',0.08,120,0.05);this.float('Ouch!',c.x,c.y-40,'#ffb5a6');this.once('pinch',1.8);this.grain(c.x+14,c.y-24,8,{c:['#fff6c8','#ffe08a'],up:40});return;}
  if(c.hat){this.fx.push({x:c.x,y:c.y-30,vx:rnd(-70,70),vy:-170,l:1.1,pic:c.hat,g:330});c.hat=null;c.scare=1;this.float('!',c.x,c.y-34,'#ffffff');Sound.tone(1400,0.12,'triangle',0.06,1900);Sound.tone(2100,0.1,'sine',0.03,null,0.06);this.once('hat',1.6);if(/look|rise|down/.test(c.st)){c.st='out';c.t=0;}else if(c.st==='run')c.v*=1.25;return;}
  if(c.k==='blue'&&!c.jumped&&c.st!=='greet'){c.jumped=1;c.dir=c.x<120?1:c.x>520?-1:Math.random()<0.5?-1:1;c.x0=c.x;c.y0=c.y;c.x1=clamp(c.x+c.dir*46,26,614);c.y1=c.y+(c.h<3?4:c.h>5?-6:rnd(-4,4));c.st='hop';c.t=0;c.up=1;Sound.boing();return;}
  if(c.hp>1){/* the big one: three quick taps, and he comes up a little each time */c.hp--;c.tug=0.3;this.float(c.hp>1?'Heavy!':'Pull!',c.x,c.y-42,'#ffffff');Sound.tone(150+(3-c.hp)*50,0.12,'triangle',0.1,240+(3-c.hp)*60);this.grain(c.x,c.y,6,{up:34});this.once('heavy',1.6);if(/look|rise|down/.test(c.st)){c.st='out';c.t=0;}else if(c.st==='out')c.t=Math.min(c.t,0.1);return;}
  this.grab(c);};

 /* ---------- her finger ---------- */
 g.onDown=function(x,y){this.idle=0;y+=this.sy;this.lookAt=[x,y];
  if(this.ph==='race')return this.cheer(x,y);if(this.ph!=='play'||this.ouch>0||this.wipe)return true;
  const G=this.gl;if(G&&G.st==='sit'&&Math.abs(x-G.x)<34&&Math.abs(y-(G.y-24))<32){this.shoo();return true;}
  let b=null,bd=1e9;for(const c of this.cr)if(this.can(c)){const dx=Math.abs(x-c.x),dy=Math.abs(y-(c.y-(c.k==='big'?18:14))),d=Math.hypot(dx,dy);if(dx<33&&dy<31&&d<bd){bd=d;b=c;}}
  if(b){this.hit(b);return true;}
  if(Math.abs(x-GRAN.x)<50&&y>GRAN.y-50&&y<GRAN.y+8){this.greet();return true;}
  if(this.cr.some(c=>c.st==='hop'&&Math.hypot(x-c.x,y-c.y)<50))return true;
  this.combo=0;this.grain(x,y,8,{up:26});Sound.tone(110,0.09,'sine',0.1,70);const n=this.cr.filter(c=>/look|rise/.test(c.st)&&Math.hypot(x-c.x,y-c.y)<95)[0];if(n){n.st='down';n.t=0;}return true;};
 g.onMove=function(x,y){this.lookAt=[x,y+this.sy];};g.onUp=function(){};
 g.greet=function(){const o=this.old;if(o.st==='up'){if(o.hi<1){o.hi=1;this.points+=3;this.float('+3',GRAN.x,GRAN.y-84);this.hopAll(0.5);this.grain(GRAN.x,GRAN.y-60,14,{c:['#fff6c8','#ffe08a','#f8836f'],up:60,g:90});}o.k=Math.max(o.k,o.t+0.6);[131,165,196].forEach((f,i)=>Sound.tone(f,0.3,'triangle',0.09,null,i*0.12));}else{o.peep=1.3;Sound.tone(98,0.35,'triangle',0.1,82);}};

 /* ---------- the gull, the wave, and Grandpa ---------- */
 g.shoo=function(){const G=this.gl;G.st='off';G.t=0;this.points+=2;this.float('+2',G.x,G.y-50);Sound.tone(1200,0.16,'sawtooth',0.03,700);Sound.tone(1300,0.2,'sawtooth',0.03,650,0.18);this.fx.push({x:G.x,y:G.y-20,vx:-20,vy:-40,l:1.8,pic:'feather',g:50});this.kids[0].hop=0.5;};
 g.bird=function(dt){const G=this.gl;if(!G)return;G.t+=dt;const sx=PAIL.x+14,sy=PAIL.y-38;
  if(G.st==='in'){const k=Math.min(1,G.t/1.3);G.x=690+(sx-690)*k;G.y=-10+(sy+10)*(1-(1-k)*(1-k));if(k>=1){G.st='sit';G.t=0;this.say(SAY.gull,2);Sound.tone(1100,0.14,'sawtooth',0.03,800);}}
  else if(G.st==='sit'){if(Math.floor(G.t*2.5)!==G.n){G.n=Math.floor(G.t*2.5);if(G.n%2)Sound.tone(420,0.04,'square',0.02,300);this.jig=0.12;}if(G.t>(this.level>2?2.6:3.2)){G.st='off';G.t=0;const l=this.bag.splice(-2);l.forEach((q,i)=>{const s=i?1:-1;this.cr.push({id:++this.ids,k:q.k,x:PAIL.x,y:PAIL.y-40,x0:PAIL.x,y0:PAIL.y-40,x1:PAIL.x+s*52,y1:PAIL.y+6,st:'flee',t:-i*0.12,up:1,seed:q.s});});this.say(SAY.lost,2);Sound.tone(500,0.3,'triangle',0.05,250);}}
  else{G.x-=(170+G.t*120)*dt;G.y-=(60+G.t*150)*dt;if(G.y<-60)this.gl=null;}};
 g.wave=function(dt){const w=this.wv;if(!w)return;w.t+=dt;if(w.t<1.5){w.y=14+Math.sin(w.t*5)*4+w.t*12;return;}w.k=w.t-1.5;if(!w.s){w.s=1;for(let i=0;i<4;i++)Sound.tone(420-i*60,0.8,'sine',0.04,150,i*0.14);const d=Math.random()<0.5?1:-1;const c=this.come('red',4,{h:null,st:'surf',x:d>0?120:520,y:20,up:1,v:d*(110+this.level*18)});c.h=null;}
  w.y=30+Math.sin(clamp(w.k/3.2,0,1)*Math.PI)*330;
  if(w.k>0.6)this.once('surf',1.6);
  for(const c of this.cr)if(!/fly|surf|swept|flee/.test(c.st)&&c.y<w.y+4){if(c.h!=null&&/rise|look|down|out|greet|duck/.test(c.st))c.st='duck';else{c.st='swept';c.t=0;}}
  if(w.y>190&&!w.h){w.h=1;this.hopAll(0.7);}if(w.k>1.6)this.wet=1;if(w.k>3.2){this.wv=null;this.next=0.15;this.burst=3;}};
 g.gran=function(dt){const o=this.old;o.t+=dt;if(o.peep>0)o.peep-=dt;
  if(o.st==='wake'){this.shake=0.2;if(Math.random()<dt*30)this.grain(GRAN.x+rnd(-44,44),GRAN.y,2,{up:30});if(o.t>1){o.st='up';o.t=0;o.k=0;this.say(SAY.old,2.4);this.hopAll(0.9);[98,131,165,196].forEach((f,i)=>Sound.tone(f,0.35,'triangle',0.09,null,i*0.14));shuffle([0,1,2,3,4,5,6,7,8]).forEach((h,i)=>{if(!this.cr.some(c=>c.h===h&&c.st!=='run'&&c.st!=='fly')){const c=this.come(i===0?'mini':i%4===3?'green':pick(['red','red',this.level>1?'blue':'red']),h,{tease:0,up:-i*0.35});c.st='greet';}});}}
  else if(o.st==='up'&&o.t>5.4){o.st='done';o.t=0;this.next=1;}};

 /* ---------- the race home ---------- */
 const START=300,SHORE=186,G2={x:424,y:176};
 g.toBeach=function(){this.ph='race';this.t0=0;this.wv=null;this.gl=null;this.wet=0;this.fx=[];this.fl=[];this.fin.stop();this.onView(this.rt.vw);
  const kinds=[...new Set(this.bag.map(q=>q.k))],l=[];while(l.length<Math.min(7,this.bag.length)){const k=kinds[l.length];l.push(k?{k,s:Math.random()*9}:pick(this.bag));}shuffle(l);const n=l.length,w=n>1?Math.min(62,300/(n-1)):0;
  this.rc={st:'pour',t:0,mine:null,l:l.map((q,i)=>({i,k:q.k,seed:q.s,lane:342+(i-(n-1)/2)*w,x:548,y:300,p:0,v:0,z:Math.random()*6,b:0,stop:rnd(0.25,0.7),place:0,out:0})),done:0,cheers:0};
  this.kids[0].x=74;this.kids[0].y=304;this.kids[1].x=118;this.kids[1].y=316;this.kids.forEach(k=>{k.row=2;});this.say(n?SAY.home:SAY.none,2.4);};
 g.cheer=function(x,y){const r=this.rc;if(!r||!/pick|go/.test(r.st))return true;let b=null,bd=34;for(const c of r.l){if(c.place)continue;const d=Math.hypot(x-c.x,y-(c.y-13));if(d<bd){bd=d;b=c;}}
  if(r.st==='pick'){if(!b){return true;}r.mine=b;r.st='ready';r.t=0;this.say(SAY.go,1.8);Sound.right(4);b.hop=0.5;return true;}
  if(r.mine&&!r.mine.place&&(!b||Math.hypot(x-r.mine.x,y-r.mine.y)<90))b=r.mine;if(b){b.b=Math.min(1,b.b+0.42);b.hop=0.25;r.cheers++;Sound.tone(620+Math.min(9,r.cheers)*50,0.06,'triangle',0.05,900);this.grain(b.x,b.y-24,4,{c:['#ff8f9c','#ffe08a','#ffffff'],up:40,g:90});}return true;};
 /* where the crabs swim when they are home: beside the old one, never in front of him */const SWIM=[338,512,296,552,254,592,212];
 g.race=function(dt){const r=this.rc;r.t+=dt;for(const c of r.l){if(c.hop>0)c.hop-=dt;if(c.place)c.x+=clamp(c.sw-c.x,-130*dt,130*dt);}
  if(r.st==='pour'){r.l.forEach((c,i)=>{const k=clamp((r.t-0.7-i*0.16)/0.5,0,1);if(k>0&&!c.out){c.out=1;Sound.pop();}c.k0=k;c.x=548+(c.lane-548)*k;c.y=258+(START-258)*k-Math.sin(k*Math.PI)*46;});if(!r.l.length){if(r.t>2.4)this.finish();return;}if(r.t>1.5+r.l.length*0.16){r.st='pick';r.t=0;this.say(SAY.which,3);}}
  else if(r.st==='pick'){if(r.t>5){r.st='ready';r.t=0;this.say(SAY.go,1.8);}}
  else if(r.st==='ready'){if(r.t>1.3){r.st='go';r.t=0;[523,523,784].forEach((f,i)=>Sound.tone(f,i>1?0.3:0.1,'square',0.04,null,i*0.13));this.hopAll(0.6);}}
  else if(r.st==='go'){for(const c of r.l){if(c.place)continue;c.b=Math.max(0,c.b-dt*0.8);let v=0.135+0.03*Math.sin(c.seed+r.t*1.7)+(c.k==='mini'?0.02:c.k==='big'?-0.012:0)+c.b*0.1;if(c.p>c.stop&&!c.st2){c.st2=0.55;}if(c.st2>0){c.st2-=dt;v=0;if(c.st2<=0)c.st2=-1;}c.p+=v*dt*(r.done?1.5:1);const a=c.p*13+c.z;c.ox=c.x;c.x=c.lane+(Math.asin(Math.sin(a))-Math.asin(Math.sin(c.z)))*13;c.y=START-(START-SHORE)*c.p;c.d=(c.d||0)+(v?dt*60:0);if(v&&Math.random()<dt*7)this.grain(c.x,c.y,1,{c:['#f2d3a0','#cfa06f'],up:14,v:20});
     if(c.p>=1){c.place=++r.done;{const l=SWIM.filter(q=>!r.l.some(o=>o.sw===q)).sort((a,b)=>Math.abs(a-c.x)-Math.abs(b-c.x));c.sw=l[0]||c.x;}this.splash(c.x,SHORE-4,12);if(c.place===1){Sound.right(8);this.float(c===r.mine?'+5  First!':'First!',c.x,c.y-30);if(c===r.mine){this.points+=5;this.say(SAY.mine,2);}this.hopAll(0.9);}else this.float(['','','2','3','4','5','6','7'][c.place]||'',c.x,c.y-24,'#ffffff');}}
   if(r.done===r.l.length||r.t>13){r.st='old';r.t=0;}}
  else if(r.st==='old'){if(r.t>0.9&&!r.s){r.s=1;this.say(SAY.end,3);this.hopAll(1);this.splash(G2.x,G2.y,24);[98,131,165,196,262].forEach((f,i)=>Sound.tone(f,0.4,'triangle',0.09,null,i*0.15));}if(r.t>1.7&&!this.shot)this.shot=this.snap();if(r.t>4)this.finish();}};
 g.finish=function(){if(this.over)return;this.over=true;const n=this.bag.length,won=n>=this.cf.need;this.rt.funEnd({won,score:this.points,text:won?n>=this.cf.need*2.5?'The fastest hands on the island!':'What quick hands!':n?'Fast crabs! Try again?':'The crabs win today!'});};
 g.snap=function(){const cv=document.createElement('canvas');cv.width=260;cv.height=132;const c=cv.getContext('2d');c.imageSmoothingEnabled=false;c.translate(-(G2.x-140),-86);this.ground(c);this.beach(c,this.rt.t);return cv;};

 /* ---------- the clockwork ---------- */
 g.update=function(dt){const rt=this.rt,cf=this.cf;this.t0+=dt;this.idle+=dt;if(this.talk){this.talk.t-=dt*(rt.talkT>0?0.5:1);if(this.talk.t<=0)this.talk=null;}
  for(const f of this.fx){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=f.g*dt;f.l-=dt;}this.fx=this.fx.filter(f=>f.l>0);for(const f of this.fl)f.t+=dt;this.fl=this.fl.filter(f=>f.t<1);
  for(const k of this.kids.concat([this.her]))if(k.hop>0)k.hop-=dt;for(const k of['ouch','shake','jig'])if(this[k]>0)this[k]-=dt;if(this.wet>0)this.wet=Math.max(0,this.wet-dt*0.14);
  if(this.wipe){const w=this.wipe;w.t+=dt;if(w.t>0.75&&!w.s){w.s=1;this.toBeach();}if(w.t>1.6)this.wipe=null;}
  if(this.ph==='play'&&!this.wipe){this.e+=dt;const e=this.e,left=cf.time-e,quiet=this.old.st==='wake'||this.old.st==='up';
   if(left<5&&Math.ceil(left)!==this.sec){this.sec=Math.ceil(left);Sound.tone(520,0.05,'triangle',0.04);}
   if(e>=cf.wave[this.wn]&&!quiet){this.wn++;this.wv={t:0,y:0,k:0};this.say(SAY.wave,2.2);[0,1,2].forEach(i=>Sound.tone(120+i*20,0.6,'sine',0.06,80,i*0.25));}
   if(e>=cf.gull[this.gn]&&!quiet&&!this.wv){if(this.bag.length>2){this.gn++;this.gl={st:'in',t:0,x:690,y:-10};}else if(e>cf.gull[this.gn]+6)this.gn++;}
   if(e>=cf.old&&this.old.st==='sit'&&!this.wv&&!this.gl){this.old.st='wake';this.old.t=0;Sound.tone(60,1,'triangle',0.16,48);}
   this.next-=dt;if(this.next<=0&&!quiet&&!(this.wv&&this.wv.t>0.8)&&left>1.6){const h=this.hole();if(h>=0)this.come(this.kind(),h);if(this.burst>0){this.burst--;this.next=0.18;}else this.next=this.mix(cf.gap)*rnd(0.75,1.25);}
   for(const c of this.cr)this.step1(c,dt);this.cr=this.cr.filter(c=>!c.dead);this.wave(dt);this.bird(dt);this.gran(dt);
   if(left<=0&&!this.cr.some(c=>c.st==='fly')){this.wipe={t:0};Sound.tone(420,0.9,'sine',0.06,120);Sound.tone(300,0.9,'sine',0.05,90,0.15);}}
  else if(this.ph==='race'&&this.rc&&!this.over)this.race(dt);
  this.auto(dt);this.fin.step(dt);};

 /* ---------- keys and self-play: the same taps ---------- */
 g.targets=function(){const o=[],sy=this.sy;if(this.wipe)return o;if(this.ph==='race'){const r=this.rc;if(r&&/pick|go/.test(r.st))r.l.forEach(c=>{if(!c.place)o.push({id:'r'+c.i,x:c.x-22,y:c.y-32-sy,w:44,h:40});});return o;}
  for(const c of this.cr)if(this.can(c))o.push({id:'c'+c.id,x:c.x-24,y:c.y-36-sy,w:48,h:44});const G=this.gl;if(G&&G.st==='sit')o.push({id:'gull',x:G.x-28,y:G.y-50-sy,w:56,h:50});if(this.old.st==='up')o.push({id:'old',x:GRAN.x-46,y:GRAN.y-62-sy,w:92,h:62});return o;};
 g.pick=function(id){const q=this.targets().find(t=>t.id===id);if(q)this.onDown(q.x+q.w/2,q.y+q.h/2);};
 g.auto=function(dt){const rt=this.rt,f=this.fin,sy=this.sy;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(f.busy()||this.wipe)return;this.act+=dt;const e=rt.err||0;if(this.act<0.26+e*0.7)return;this.act=0;const bad=Math.random()<e*0.8,go=(x,y)=>f.go([[x+(bad?rnd(-70,70):0),y-sy+(bad?40:0),0.04]],null,1500);
  if(this.ph==='race'){const r=this.rc;if(r.st==='pick'&&r.t>0.8){const c=r.l[Math.floor(r.l.length/2)];go(c.x,c.y-12);}else if(r.st==='go'){const c=r.mine||r.l.find(q=>!q.place);if(c&&!c.place)go(c.x,c.y-14);}return;}
  if(this.ouch>0)return;const G=this.gl;if(G&&G.st==='sit'&&G.t>0.5){go(G.x,G.y-24);return;}if(this.old.st==='up'&&this.old.hi<1&&this.old.t>0.8){go(GRAN.x,GRAN.y-26);return;}
  const l=this.cr.filter(c=>this.can(c)&&!this.clawUp(c)&&(c.k!=='box'||c.st==='out'&&c.t%1.5<1.2)&&c.t>0.12).sort((a,b)=>(/run|surf/.test(b.st)?1:0)-(/run|surf/.test(a.st)?1:0));const c=l[0];if(!c)return;
  let x=c.x,y=c.y-14;if(c.st==='run'){const dx=c.tx-c.x,dy=c.ty-c.y,d=Math.hypot(dx,dy)||1,m=Math.min(d,c.v*(Math.hypot(f.x-x,f.y+sy-y)/1500+0.02));x+=dx/d*m;y+=dy/d*m;}else if(c.st==='surf')x+=c.v*0.12;go(x,y);};

 /* ---------- the picture ---------- */
 const put=(c,n,x,y)=>{const im=pic(BITS),b=B[n];if(im&&b)c.drawImage(im,b[0],b[1],b[2],b[3],Math.round(x),Math.round(y),b[2],b[3]);};
 const mid=(c,n,x,y)=>put(c,n,x-B[n][2]/2,y-B[n][3]);
 const shade=(c,x,y,rx,ry,a)=>{c.globalAlpha=a||0.28;c.fillStyle='#2b2228';for(let j=-ry;j<ry;j++){const k=Math.round(rx*Math.sqrt(1-(j+0.5)*(j+0.5)/(ry*ry)));c.fillRect(Math.round(x)-k,Math.round(y)+j,k*2,1);}c.globalAlpha=1;};
 const LID={red:'#e4574d',mini:'#efae3c',blue:'#5b92d2',box:'#8a60a6',big:'#d47a45',green:'#84a94c'};
 /* a crab with its feet at x, y. Its eyes follow her finger */
 g.crab=function(c,k,pose,x,y,o){o=o||{};const n=k+'_'+pose,b=B[n],E=EYE[n];x=Math.round(x);y=Math.round(y);const X=x-E[0],Y=y-b[3];put(c,n,X,Y);const t=this.rt.t+(o.seed||0),sm=k==='mini',shut=t%3.1<0.12,q=o.look||this.lookAt,dx=q[0]-x,dy=q[1]-y+18,d=Math.hypot(dx,dy)||1,ex=Math.round(dx/d*(sm?0.6:1.3)),ey=Math.round(dy/d*(sm?0.4:1.2));
  for(let i=0;i<2;i++){const a=X+E[1+i*2],e=Y+E[2+i*2];if(shut&&pose!=='h'){R(c,a-(sm?1:2),e-(sm?1:2),sm?3:5,sm?2:3,LID[k]);continue;}R(c,a-1+ex,e-1+ey,sm?1:2,sm?2:3,'#231320');}
  if(o.hat){const h=B[o.hat];put(c,o.hat,x-h[2]/2+(o.hat==='hat'?1:0),Y+E[2]-h[3]+2);}};
 g.drawCrab=function(c,q,t){const run=q.st==='run'||q.st==='surf'||q.st==='swept',step2=Math.floor((q.d||0)/7)%2,o={hat:q.hat,seed:q.seed};
  if(q.up<=0)return;if(q.st==='fly'||q.st==='flee'){const k=clamp(q.t/0.46,0,1);c.save();c.translate(Math.round(q.x),Math.round(q.y)-13);c.rotate(Math.round(Math.sin(k*Math.PI*2)*(q.spin||1)*4)*0.12);this.crab(c,q.k,'h',0,13,{seed:q.seed,look:[0,-60]});c.restore();return;}
  if(run||q.st==='hop'){if(q.st!=='surf'&&q.st!=='swept')shade(c,q.x,q.y,q.k==='mini'?11:17,3);if(q.st==='surf')put(c,'board',q.x-19,q.y-5);this.crab(c,q.k,q.st==='surf'?'u':q.st==='hop'?'h':step2?'b':'a',q.x,q.y-(q.st==='surf'?4:q.tug>0?Math.round(Math.sin(q.tug/0.3*Math.PI)*9):step2&&q.st==='run'?1:0),o);if(q.st==='swept'){R(c,q.x-16,q.y-4,32,6,'#6fe0d2');R(c,q.x-18,q.y-5,12,2,'#fff');R(c,q.x+4,q.y-4,13,2,'#fff');}return;}
  /* in its hole: only what is over the near rim shows */
  const h=HOLE[q.h],hy=h[1],full=q.up>0.95;c.save();c.beginPath();c.rect(h[0]-42,hy-70,84,72);c.ellipse(h[0],hy+1,32,17,0,0,Math.PI);c.clip();const sh=q.st==='look'?Math.round(Math.sin(t*2.6+q.seed)*4):0,y=hy+12+Math.round((1-q.up)*34);if(full)shade(c,q.x,y,17,3,0.35);
  const pose=q.st==='greet'&&full?(Math.sin(t*9+q.seed)>0?'u':'a'):q.st==='out'?(q.k==='box'?this.clawUp(q)?'u':'a':'u'):'a',jy=q.tug>0?Math.round(Math.sin(q.tug/0.3*Math.PI)*(4-q.hp)*4):q.st==='greet'&&full?Math.round(Math.abs(Math.sin(t*9+q.seed))*4):0;this.crab(c,q.k,pose,q.x+sh,y-jy,o);c.restore();
  if(q.k==='box'&&full&&this.clawUp(q)){const a=Math.floor(t*8)%2;for(let i=0;i<3;i++)R(c,q.x+24+i*3+a,hy-30+i*6-(i===0?4:0),4,2,'#fff6c8');}};
 g.grandpa=function(c,x,y,st,t,peep){const wave=st==='up'&&Math.sin(t*5)>0,n=st==='up'?(wave?'old_w':'old_g'):'old_s',b=B[n],E=EYE[n];shade(c,x+4,y-1,st==='up'?52:48,5,0.4);const X=Math.round(x)-E[0],Y=Math.round(y)-b[3]+(st==='up'?Math.round(Math.sin(t*2.5)):0);put(c,n,X,Y);
  if(st==='up'){const q=this.lookAt,dx=clamp((q[0]-x)/90,-2,2),dy=clamp((q[1]-y+30)/60,-2,2),shut=t%3.3<0.16;for(let i=0;i<2;i++){const a=X+E[1+i*2],e=Y+E[2+i*2];if(shut)R(c,a-5,e-4,10,8,'#cf7c55');else{R(c,a-2+Math.round(dx),e-2+Math.round(dy),5,5,'#231320');R(c,a-1+Math.round(dx),e-2+Math.round(dy),1,1,'#ffffff');}}}
  else if(peep){/* he only opens his eyes a little: is that a rock? */for(const s of[-1,1]){const a=X+E[0]+s*12;step(c,a-7,Y+17,14,9,'#2b2228');R(c,a-5,Y+19,10,5,'#fbf9eb');R(c,a-1+Math.round(clamp((this.lookAt[0]-x)/50,-3,3)),Y+19,3,5,'#231320');}}};
 g.man=function(c,id,x,y,row,fr,talk){const im=pic(C+id+(talk?'-talk':'-walk')+'.png');if(im)c.drawImage(im,fr*48,(talk?0:row)*64,48,64,Math.round(x)-24,Math.round(y)-63,48,64);};
 const hopY=k=>k.hop>0?Math.round(Math.abs(Math.sin(k.hop*10))*7):0;
 g.people=function(c,t){const l=[],talk=!!this.talk&&this.rt.talkT>0;this.kids.forEach((k,i)=>l.push([k.y,()=>{shade(c,k.x,k.y-1,10,3);if(!i&&talk)this.man(c,k.id,k.x,k.y-hopY(k),0,2+Math.floor(t*7)%2,true);else this.man(c,k.id,k.x,k.y-hopY(k),k.row,k.hop>0?1:0);}]));return l;};
 g.bucket=function(c,x,y,t){const j=this.jig>0?Math.round(Math.sin(this.jig*50)*1.6):0,b=B.pailb;x+=j;shade(c,x+5,y-2,27,5,0.34);put(c,'pailb',x-31,y-b[3]);const n=this.bag.length,l=this.bag.slice(-SLOT.length).map((q,i)=>[SLOT[i],q]).sort((a,b)=>a[0][1]-b[0][1]);
  l.forEach(([s,q])=>{const w=Math.sin(t*3+q.s*3),up=Math.sin(t*1.3+q.s*5)>0.55;this.crab(c,q.k,up?'u':'a',x+s[0]*0.8,y-30+s[1]+Math.round(w)-(n<4?-4:0),{seed:q.s});});put(c,'pailf',x-31,y-b[3]);};
 /* the ground of the scene, made once: the painting, and its own edge turned over where a screen is wider or taller */
 g.ground=function(c){const beach=this.ph==='race',im=pic(beach?SANDS:POOLS),v=this.rt.vw,x0=Math.ceil(v.l)+1,key=(im?1:0)+(beach?'b':'p');if(!this.bg||this.bg.key!==key){const cv=document.createElement('canvas'),W=Math.ceil(v.W)+3,H=Math.ceil(v.H)+2,y=-this.sy;cv.width=W;cv.height=H;const q=cv.getContext('2d');q.imageSmoothingEnabled=false;R(q,0,0,W,H,beach?'#ecd6ac':'#a4937d');
   if(im)for(const [sx,fl] of[[x0,0],[x0,1],[x0+1280,1]]){q.save();q.translate(sx,0);if(fl)q.scale(-1,1);q.drawImage(im,0,y);const rows=(from,n,at,flip)=>{q.save();q.translate(0,flip?at+n:at);if(flip)q.scale(1,-1);q.drawImage(im,0,from,640,n,0,0,640,n);q.restore();};
     const up=beach?4:52,dn=38;for(let a=y,k=1;a>0;a-=up,k++)rows(0,up,a-up,k%2===1);if(!beach)for(let a=y+360,k=1;a<H;a+=dn,k++)rows(360-dn,dn,a,k%2===1);q.restore();}
   if(im&&beach)for(let yy=y+360,k=0;yy<H;yy+=12,k++)for(let x=-((k*37)%96),j=0;x<W;x+=96,j++){q.save();q.translate(x+(j%2?96:0),yy+(k%2?0:12));q.scale(j%2?-1:1,k%2?1:-1);q.drawImage(im,104,347,96,12,0,0,96,12);q.restore();}
   this.bg={cv,key,x0};}
  c.drawImage(this.bg.cv,-this.bg.x0,this.sy);};
 /* a sheet of water that comes down over the picture, with a white lip */
 g.sheet=function(c,y,t,full){const v=this.rt.vw,l=-Math.ceil(v.l)-1,r=Math.ceil(v.W-v.l)+1,top=this.sy;for(let x=l;x<r;x+=2){const e=Math.round(y+Math.sin(x*0.021+1)*9+Math.sin(x*0.055+t*1.7)*5+Math.sin(x*0.19+t*5)*1.6);if(e<=top)continue;const m=Math.round(top+(e-top)*0.62);c.globalAlpha=full?1:0.8;R(c,x,top,2,m-top,'#36b3ae');c.globalAlpha=full?1:0.7;R(c,x,m,2,e-m,'#6fe0d2');c.globalAlpha=1;
   for(let j=1;j<6;j++){const q=e-j*j*9-Math.round(Math.sin(x*0.05+j*2+t*2)*4)-6;if(q>top&&((x+j*47+Math.floor(t*14)*(j%2?1:-1)+4000)%74)<34-j*2)R(c,x,q,2,j<3?2:1,j%2?'#e9fffd':'#befffa');}
   R(c,x,e-7,2,3,'#befffa');R(c,x,e-4,2,((x*7)%10)>3?5:4,'#ffffff');c.globalAlpha=0.35;R(c,x,e+1,2,3,'#2b2228');c.globalAlpha=1;}};
 g.rocks=function(c,t){/* light on the pools, bubbles in the empty holes */
  for(let i=0;i<34;i++){const p=[[214,30],[422,28],[218,140],[428,136],[216,240],[436,246],[24,142],[612,148]][i%8],x=Math.round(p[0]+(hash(i)-0.5)*70),y=Math.round(p[1]+(hash(i+50)-0.5)*26),k=(t*0.55+hash(i+7))%1;if(k>0.4)continue;const q=Math.sin(k/0.4*Math.PI);c.globalAlpha=q*0.95;R(c,x-1,y,3,1,'#ffffff');if(q>0.7)R(c,x,y-1,1,3,'#ffffff');c.globalAlpha=1;}
  if(this.wet>0){const v=this.rt.vw;c.save();c.globalCompositeOperation='multiply';c.globalAlpha=this.wet*0.5;R(c,-v.l-1,this.sy,v.W+3,v.H+2,'#8fb0c0');c.restore();for(let i=0;i<40;i++){const x=Math.floor(hash(i+200)*640),y=Math.floor(hash(i+300)*350);if((t*2+hash(i))%1<0.5*this.wet)R(c,x,y,3,1,'#ffffff');}}};
 g.play=function(c,t){const w=this.wv;this.rocks(c,t);if(this.sy<-12)this.sheet(c,-8+Math.sin(t*1.1)*3,t,1);/* a tall screen sees the sea behind the rocks */const inH=q=>!/fly|flee|run|hop|surf|swept/.test(q.st),l=this.people(c,t);this.cr.filter(inH).sort((a,b)=>a.y-b.y).forEach(q=>this.drawCrab(c,q,t));if(w)this.sheet(c,w.y,t);
  this.cr.filter(q=>/run|hop|surf|swept/.test(q.st)).forEach(q=>l.push([q.st==='hop'?q.y+10:q.y,()=>this.drawCrab(c,q,t)]));
  l.push([HER[1],()=>{shade(c,HER[0],HER[1]-1,11,3);this.man(c,'her',HER[0],HER[1]-hopY(this.her),0,this.her.hop>0?1:0);}]);l.push([PAIL.y,()=>this.bucket(c,PAIL.x,PAIL.y,t)]);
  const o=this.old,wk=o.st==='wake'?Math.round(Math.sin(t*50)*1.5):0;l.push([GRAN.y,()=>this.grandpa(c,GRAN.x+wk,GRAN.y,o.st==='up'?'up':'sit',t,o.peep>0||o.st==='wake'||o.st==='sit'&&t%7>6.3)]);
  l.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]());
  if(w)for(const [x,y] of[...KIDS,HER,[PAIL.x,PAIL.y],[GRAN.x,GRAN.y]])if(w.y>y+4){const r=x===GRAN.x?50:x===PAIL.x?26:14;R(c,x-r,y-4,r*2,5,'#6fe0d2');for(let i=-r;i<r;i+=6)R(c,x+i,y-5+Math.round(Math.sin(t*6+i)),5,2,'#ffffff');}
  this.cr.filter(q=>/fly|flee/.test(q.st)).forEach(q=>this.drawCrab(c,q,t));
  const G=this.gl;if(G){const n=G.st==='sit'?(G.t*2.5%1<0.35?'gull_t':'gull_s'):Math.sin(t*(G.st==='off'?26:17))>0?'gull_f':'gull_d';if(G.st==='sit')put(c,n,G.x-44,G.y-B[n][3]);else put(c,n,G.x-36,G.y-44);if(G.st==='sit'&&Math.sin(t*9)>0)S.ring(c,G.x-6,G.y-24,34,t);}};
 g.beach=function(c,t){const r=this.rc,l=this.people(c,t);
  for(let i=0;i<26;i++){const x=Math.floor(hash(i)*640),y=118+Math.floor(hash(i+99)*50),k=(t*0.5+hash(i+7))%1;if(x<120&&y<150||k>0.35)continue;const q=Math.sin(k/0.35*Math.PI);c.globalAlpha=q*0.9;R(c,x-1,y,3,1,'#ffffff');c.globalAlpha=1;}
  r.l.forEach(q=>{if(!q.place)return;const a=t*1.5+q.seed,X=q.x+Math.sin(a)*4,Y=SHORE-13-(q.i%2)*5;c.save();c.beginPath();c.rect(X-30,Y-60,60,54+Math.sin(a*2)*1.5);c.clip();this.crab(c,q.k,Math.sin(a*3)>0?'u':'a',X,Y+3,{seed:q.seed});c.restore();R(c,X-13,Y-7+Math.sin(a*2)*1.5,26,2,'#ffffff');});
  /* the old one is in the water already */
  const up=r.st==='old'&&r.t>0.9;c.save();c.beginPath();c.rect(G2.x-80,40,160,G2.y-40);c.clip();this.grandpa(c,G2.x,G2.y+(up?9:15),up?'up':'sit',t,t%4>3.2);c.restore();for(let i=-54;i<54;i+=6){if(!up&&Math.abs(i)>48)continue;R(c,G2.x+i,G2.y-2+Math.round(Math.sin(t*3+i)),5,2,'#ffffff');R(c,G2.x+i+2,G2.y+1+Math.round(Math.sin(t*3+i)),5,1,'#befffa');}
  /* the line in the sand */
  if(/pick|ready/.test(r.st))for(let x=165;x<515;x++)R(c,x,START+5+Math.round(Math.sin(x*0.1)*1.4),1,2,x%7<5?'#b38058':'#cfa06f');
  l.push([302,()=>{shade(c,598,301,11,3);this.man(c,'her',598,302-hopY(this.her),1,this.her.hop>0?1:0);}]);
  l.push([310,()=>{shade(c,546,308,27,5,0.3);put(c,'pailb',515,252);const n=r.st==='pour'?r.l.filter(q=>!q.out):[];n.slice(0,5).forEach((q,i)=>this.crab(c,q.k,'u',546+(i-1.5)*9,284-(i%2)*4,{seed:q.seed}));put(c,'pailf',515,252);}]);
  r.l.forEach(q=>{if(!q.out||q.place)return;
   l.push([q.y,()=>{const go=r.st==='go',h=q.hop>0?Math.round(Math.abs(Math.sin(q.hop*12))*7):0,st=go&&q.st2>0;if(q===r.mine){c.globalAlpha=0.6;S.ring(c,Math.round(q.x),Math.round(q.y)-11,25,t);c.globalAlpha=1;}else if(r.st==='pick'){const u=Math.round(Math.abs(Math.sin(t*4+q.i))*3);const X=Math.round(q.x),Y=Math.round(q.y)-(q.k==='big'?54:46)-u;for(let i=0;i<8;i++)R(c,X-8+i,Y-1+i,16-2*i,1,INK);for(let i=0;i<5;i++)R(c,X-5+i,Y+i,10-2*i,1,GOLD);}
     if(r.st!=='pour'||q.k0>=1)shade(c,q.x,q.y,q.k==='mini'?11:17,3,0.25);this.crab(c,q.k,r.st==='pour'&&q.k0<1?'h':st||h?'u':go?Math.floor((q.d||0)/7)%2?'b':'a':Math.sin(t*2+q.seed)>0.7?'u':'a',q.x,q.y-h,{seed:q.seed,look:st?null:go?[q.x+(q.x>q.ox?50:-50),q.y]:null});}]);});
  l.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]());};
 g.draw=function(c,t){const rt=this.rt,v=rt.vw,sy=this.sy;c.imageSmoothingEnabled=false;c.save();c.translate(0,-sy+(this.shake>0?Math.round(Math.sin(t*60)):0));this.ground(c);if(this.ph==='play')this.play(c,t);else this.beach(c,t);
  for(const f of this.fx){if(f.pic)put(c,f.pic,f.x-B[f.pic][2]/2,f.y);else R(c,Math.round(f.x),Math.round(f.y),f.s,f.s,f.c);}
  for(const f of this.fl){const y=Math.round(f.y-22*(1-Math.pow(1-Math.min(1,f.t*1.4),3)));c.globalAlpha=f.t>0.75?(1-f.t)*4:1;for(const [a,b] of[[-1.4,0],[1.4,0],[0,-1.4],[0,1.4],[1.4,1.4]])text(c,f.s,f.x+a,y+b,20,INK,'center','J');text(c,f.s,f.x,y,20,f.c,'center','J');c.globalAlpha=1;}
  if(this.wipe){const w=this.wipe.t,k=w<0.75?w/0.75:1-(w-0.75)/0.85;this.sheet(c,sy-20+(v.H+60)*k,t,1);}
  c.restore();if(this.ouch>0){const q=this.lookAt;for(let i=0;i<6;i++){const a=i*Math.PI/3+t*5;R(c,q[0]+Math.cos(a)*20-1,q[1]-sy+Math.sin(a)*14-1,4,4,i%2?'#ffe08a':'#ffffff');}}
  if(this.talk&&!this.wipe){const k=this.kids[0];S.bubble(c,rt,{x:k.x,y:k.y-(this.ph==='race'?66:62)-sy,text:this.talk.s,shown:true,min:6,max:this.ph==='race'?300:320});}
  this.help(c,t);this.fin.draw(c);};
 /* nobody taps for a while: the hand shows what to do */
 g.help=function(c,t){if(this.idle<4||this.rt.isAuto()||this.wipe)return;let q=null;if(this.ph==='race'){const r=this.rc;if(r.st==='pick')q=r.l[0];else if(r.st==='go')q=r.mine;if(q&&q.place)q=null;}else q=this.gl&&this.gl.st==='sit'?{x:this.gl.x,y:this.gl.y-8}:this.cr.find(k=>/look|out|greet/.test(k.st)&&!this.clawUp(k));if(q)S.hand(c,q.x,q.y-14-this.sy,Math.sin(t*9)>0);};
 g.hud=function(c,rt,runner){const v=rt.vw,y=5+v.top;c.save();c.beginPath();c.rect(492,0,200+v.r,60+v.top);c.clip();runner(c,rt);c.restore();
  wood(c,6,y,72,28);{const im=pic(BITS),b=B.pailf;if(im)c.drawImage(im,b[0],b[1],b[2],b[3],11,y+3,22,21);}text(c,String(this.bag.length),70,y+13.5,20,'#fff','right','J');wood(c,82,y,56,28);text(c,String(this.points),110,y+13.5,20,'#ffe08a','center','J');
  if(this.ph!=='play')return;/* the clock: a crab on its way to the sea */const x0=150,w=326,k=clamp(this.e/this.cf.time,0,1);wood(c,x0,y+2,w,24);R(c,x0+6,y+17,w-12,3,'#542c16');R(c,x0+6,y+17,(w-44)*k,3,GOLD);for(let i=0;i<26;i++)R(c,x0+w-34+i,y+12+Math.round(Math.sin(i*0.5+rt.t*3)*1.5),1,11-Math.round(Math.sin(i*0.5+rt.t*3)*1.5),i%5<2?'#befffa':'#36b3ae');const q=this.cf.time-this.e<5&&Math.sin(rt.t*12)>0?2:0;this.crab(c,'mini',Math.floor(rt.t*5)%2?'a':'b',x0+20+(w-62)*k,y+20-q,{look:[9999,0]});};
 g.result=function(c){const rt=this.rt,r=rt.res||rt.makeResult(false),b=rt.resultButtons(),k=L.keysHints(),t=rt.t,on=Math.sin(t*4)>0.6&&rt.stateT>=0.8,s=r.points==null?this.points:r.points,n=this.bag.length;
  wood(c,37,3,246,176);panel(c,42,24,236,150,'#fff4dc',{flat:1});text(c,r.text||'Good try!',160,14.5,15,'#ffe08a','center','J');
  if(this.shot){R(c,84,29,152,80,INK);R(c,85,30,150,78,'#fffaf0');c.imageSmoothingEnabled=false;c.drawImage(this.shot,0,0,260,132,88,33,144,72);R(c,146,26,28,7,'rgba(250,228,136,0.9)');}
  text(c,n+(n===1?' crab, ':' crabs, ')+s+(s===1?' point':' points'),r.coins?142:160,119,16,INK,'center','J');if(r.coins){P.coin(c,204,113);text(c,'+'+r.coins,220,119,16,'#8a5a32','left','J');}if(r.best!=null&&r.best>0)text(c,r.newBest&&r.won?'Your best so far!':'Best: '+r.best+' points',160,134,10,r.newBest&&r.won?'#2f8f73':'#6b5a45','center');
  const btn=(q,s,main,sel)=>{panel(c,q.x,q.y,q.w,q.h,main?(on?'#3aa587':P.TEAL):P.CREAM,main?{lip:'#8fdcc0',foot:'#1c5c49'}:{});text(c,s,q.x+q.w/2-(main&&k?8:0),q.y+q.h/2-0.8,main?14:11,main?'#fff':INK,'center',main?'J':0);if(main&&k){step(c,q.x+q.w-20,q.y+4,12,q.h-9,INK);step(c,q.x+q.w-19,q.y+5,10,q.h-11,P.CREAM);text(c,'E',q.x+q.w-14,q.y+q.h/2-0.8,11,INK,'center','J');}if(sel){c.strokeStyle=GOLD;c.lineWidth=2;c.strokeRect(q.x-2,q.y-2,q.w+4,q.h+4);c.lineWidth=1;}};
  btn(b.again,'Again',false,k&&rt.resultSel===0);btn(b.go,'Go on',true,k&&rt.resultSel===1);};
 g.allLines=function(){return Object.keys(SAY).map(k=>[KID,SAY[k]]);};
 return g;
});
})();
