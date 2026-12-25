/* EnglishTown fun break: Brass Cart Dash (November, from the Luggage Hall of The Crossing to platform 2, always open). Plan: plans/11-november/mini-games.md.
   The night train leaves in forty seconds and the bags are still in the hall. She runs behind the brass cart and we run behind her.
     - She puts a finger down and the cart goes where the finger goes. It is heavy: it comes a little late and swings a little too far.
     - Cases stand on the way: drive close and they jump on, always on the lower pile. Every pile leans when she turns. A sharp turn, a
       bump, and the top one is gone, with somebody's socks. The higher the pile, the softer she has to turn. So: how many is enough?
     - Four guests ask her to take one thing along (a helmet, a treasure chest, plants from space, poems), and a dog likes to ride.
     - The Luggage Hall, the lobby, the rooms, platform 2 in the snow: it gets faster, and water and ice make the cart slide.
     - A tap on the cart (E) rings its bell and people step aside.
   At the train everything flies in, one note higher each time. No English test and no hearts (the fun frame, fun.js). Doing nothing ends
   the round too. The only game seen from behind: the walls, the floor and the ceiling are the map's own pictures, laid into the distance.
   Pictures: nov-cartdash.png (tools/draft/november/cartdash.py), the rest is the map's own (places/the-crossing-props-*.js).
   Parts of this file: numbers, the way, a round, her finger, cases, bumps, time, self-play, the corridor, drawing, top bar and card.
   Needs minigames.js, parts.js, stage.js and fun.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage||!MiniGames.fun)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,wood,INK,GOLD}=P;
const KIT='assets/world/nov-cartdash.png',DOG='assets/april/thing-dog-cloud.png',CH='assets/characters/char-',FACE='assets/characters/face-',HER='cx-her',COND='sw-conductor';
const ART={c0:[64,104,32,17],c1:[220,104,30,14],c2:[252,104,28,14],c3:[282,104,28,13],c4:[158,104,30,15],c5:[190,104,28,15],c6:[0,130,28,13],c7:[36,104,26,21],c8:[30,130,33,13],c9:[65,130,30,13],helm:[284,0,28,30],chest:[276,76,34,24],plants:[250,0,32,31],poems:[0,104,34,24],wet:[60,0,32,40],fell:[208,0,40,32],pool:[0,48,76,26],ice:[94,0,112,34],over1:[78,48,136,26],over2:[0,76,136,26],over3:[138,76,136,26],hang:[0,0,58,46],t0:[98,104,18,16],t1:[118,104,18,16],t2:[138,104,18,16]};
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k);},rnd=(a,b)=>a+Math.random()*(b-a),px=Math.round,TAU=Math.PI*2,mod=(a,n)=>((a%n)+n)%n;

/* ---------- numbers ---------- */
/* the corridor, in the map's own pixels: half as wide as HW, WH high; the cart is Z0 away from our eyes; the farthest wall is at ZF */
const HW=192,WH=200,Z0=260,ZF=4200,TIME=40,EDGE=146;
/* how far the top case may stand out over the one under it before it goes. With 15: a pile of three stands a wild pull, five not a pull right
   across, eight only a soft one (measured, 25 Dec) */
const TIP=15;
/* a level: slowest and fastest, seconds between two things in the way, how often two at once, how many cases stand on the way, a good number, how much the way bends */
const LV=[null,{v0:330,v1:500,gap:1.25,two:0.15,cases:10,need:6,bend:0.45},{v0:380,v1:590,gap:1.08,two:0.45,cases:11,need:7,bend:0.8},{v0:430,v1:680,gap:0.95,two:0.7,cases:12,need:8,bend:1.1}];
const LANES=[-132,-46,46,132],CASES=['c0','c1','c2','c3','c4','c5','c6','c7','c8','c9'],SCALE=[392,440,494,523,587,659,698,784,880,988,1047,1175,1319,1397,1568,1760];
const DOOR=247;                                             /* the red door of the first carriage, from the nose of the engine */
/* the four guests who ask, and what they give her */
const ASK={hugh:{sheet:'cxhugh',it:'helm',say:'My helmet! Please take it to my train!'},li:{sheet:'cxli',it:'poems',say:"They're only poems. But they're very heavy."},
 vega:{sheet:'cxvega',it:'plants',say:'My plants are going to the moon. Keep them dry, please!'},pirate:{sheet:'cxpirate',it:'chest',say:"Take my treasure, please. And don't look inside!"}};
const WANT=['helm','poems','plants','chest','dog'];
const HAL='cxhal',WONG='cxwong';
const SAY={start:[HAL,'These bags are late for the train. Run, miss!'],how:[HAL,'Go easy on the turns, or they fall off!'],fall:[HAL,'Oh no. That one had the teapots in it.'],full:[HAL,'Can you still see over that?'],dog:[HAL,"That dog doesn't have a ticket!"],
 hurry:[WONG,"Ten seconds, miss. We're closing the doors!"],good:[WONG,'Every bag has a seat. Well run, miss!'],low:[WONG,'The other bags can take the next train, miss.'],late:[WONG,"Don't worry, miss. There's another train in an hour."]};
/* things that stand in the way: the map's prop, half its width, what happens. solid: it stays and the cart stops; soft: it gives way */
const BLOCK={trunk:{p:'cx-trunk',w:64,hw:30,v:6},armour:{p:'cx-armour',w:32,hw:17,ring:1},haldesk:{p:'cx-haldesk',w:64,hw:31},palm:{p:'cx-palm',w:32,hw:17},chair:{p:'cx-armchair',w:32,hw:18},rope:{p:'cx-rope',w:64,hw:31},column:{p:'cx-column',w:32,hw:17},
 plant:{p:'cx-plant',w:32,hw:16},trolley:{p:'cx-trolley',w:64,hw:29,cloth:1},snowpile:{p:'cx-snowpile',w:64,hw:30,snow:1},bench:{p:'cx-bench',w:64,hw:31},lamp:{p:'cx-lamp',w:32,hw:13},post:{p:'cx-roofpost',w:32,hw:15}};
const PEOPLE=[['cxporter','cxpenny','shman2'],['chu-courta','song-m1','cxpat','si-surfer'],['cxmaid','si-band3','cxhale','shman2'],['cxporter','chu-courta','cxfong','song-m1']];
const MIXES=[['trunk','person','trunk','armour','wet','person','haldesk'],['column','person','palm','wet','rope','person','chair'],['trolley','person','plant','person','wet','trolley'],['snowpile','person','ice','post','bench','ice','lamp']];

MiniGames.titles.cartdash='Brass Cart Dash';
MiniGames.register('cartdash',function(){
 const g={view:{minH:288},voice:HAL,controls:'tap',cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:'BRASS CART DASH',card:{host:'Hal, the porter',face:FACE+'cxhal.png',goal:'Take the bags to the train!'}};
 g.makeWords=function(list,ctx,opts){this.level=clamp((opts&&opts.level)|0||1,1,3);return [];};

 /* ---------- the way: what stands where, made new for every round ---------- */
 g.build=function(){const V=this.lv,D=this.D=px(33*(V.v0+V.v1)/2);this.B=[0,0.26,0.5,0.74].map(k=>px(k*D));this.END=D+Z0+DOOR+30;const T=this.things=[];this.lamps=[];for(let p=420;p<D+300;p+=330)this.lamps.push(p);
  let lane=1+(Math.random()*2|0),n=0,p=880;const left=[0,0,0,0],asks=shuffle(Object.keys(ASK)),at=[0.13,0.37,0.60,0.84],dogAt=rnd(0.42,0.55);let ai=0,dog=false,need=V.cases,rows=Math.floor((D-1100)/((V.v0+V.v1)/2*V.gap));
  while(p<D-260){const f=p/D,sec=this.secAt(p),near=this.B.some(b=>b&&Math.abs(p-b)<130),v=mix(V.v0,V.v1,f),gap=v*V.gap*rnd(0.92,1.1);
   if(near){p+=140;continue;}
   if(ai<4&&f>at[ai]){/* somebody asks: they stand at the side, the thing in front of them */const k=asks[ai++],side=pick([-1,1]);T.push({k:'guest',who:k,p:p+26,x:side*166,side},{k:'case',id:ASK[k].it,ask:k,p,x:side*118});{const w=this.block('person',sec,p+10,LANES[side>0?0:3]);w.m=pick(['come','go']);T.push(w);}lane=side>0?3:0;p+=gap;n++;continue;}
   if(!dog&&f>dogAt){dog=true;const side=pick([-1,1]);T.push({k:'dog',p,x:side*150,dir:-side,t:0});p+=gap*0.8;continue;}
   const next=clamp(lane+pick([-1,0,1,lane>1?-1:1]),0,3),free=[0,1,2,3].filter(i=>i!==next);let bad=shuffle(free).slice(0,Math.random()<V.two&&n>2?2:1);
   /* two at once never close the way she has to take */
   if(bad.length===2&&Math.abs(next-lane)>1)bad.pop();
   const M=MIXES[sec];for(const i of bad){const kind=bad.length>1&&(M[left[sec]%M.length]==='wet'||M[left[sec]%M.length]==='ice')?'person':M[left[sec]%M.length];left[sec]++;T.push(this.block(kind,sec,p+(i%2)*20,LANES[i]));if(kind==='wet')T.push({k:'sign',p:p-34,x:LANES[i]+(LANES[i]>0?-26:26)});}
   if(need>0&&rows>0&&Math.random()<need/rows+0.12){need--;/* a case: mostly on the free way, sometimes right beside something */const risky=Math.random()<0.3;T.push({k:'case',id:CASES[(n*7+(this.seed|0))%10],p:p+(risky?-10:gap*0.42),x:LANES[next]+rnd(-14,14)});}
   lane=next;p+=gap;n++;rows--;}
  while(need-->0)T.push({k:'case',id:pick(CASES),p:rnd(1000,D-300),x:pick(LANES)});
  T.push({k:'guest',cond:true,p:this.END-DOOR+66,x:150,side:1});};
 g.block=function(kind,sec,p,x){if(kind==='wet'||kind==='ice')return {k:'pool',ice:kind==='ice',p,x};
  if(kind==='person'){const m=pick(['cross','come','go','cross']);return {k:'person',who:pick(PEOPLE[sec]),m,p,x,dir:x>0?-1:1,hw:15,d:rnd(0,50),sp:rnd(34,58)};}
  const b=BLOCK[kind];return {k:'block',kind,b,p,x,hw:b.hw,o:b.v?{v:Math.random()*b.v|0}:{}};};
 g.secAt=function(p){const B=this.B;return p>=B[3]?3:p>=B[2]?2:p>=B[1]?1:0;};

 /* ---------- a round ---------- */
 g.init=function(rt){this.rt=rt;MiniGames.fun(rt,this,{better:'more',unit:n=>n+(n===1?' bag':' bags')});this.frame(rt);this.lv=LV[this.level];this.seed=Math.random()*10|0;
  S.preload([KIT,DOG].concat([FACE+'cxhal.png',FACE+'cxhugh.png',FACE+'cxli.png',FACE+'cxvega.png',FACE+'cxpirate.png'],[HER,COND].concat(Object.keys(ASK).map(k=>ASK[k].sheet),[].concat.apply([],PEOPLE)).map(n=>CH+n+'-walk.png')));
  this.build();this.pos=0;this.v=0;this.x=0;this.vx=0;this.tx=0;this.cam=0;this.K=0;this.piles=[[],[]];this.loose=[];this.fx=[];this.pops=[];this.out=[];this.home=[];
  ['c0','c1','c3','c2'].forEach((id,i)=>this.piles[i%2].push({id,f:1,j:rnd(-1.5,1.5)}));
  this.time=TIME;this.live=false;this.over=false;this.lean=0;this.lv_=0;this.last=0;this.took=this.gone=null;this.slip=0;this.safe=0;this.fallT=0;this.shove=0;this.bellT=0;this.hop=0;this.hv=0;this.n=0;this.lost=0;this.told={};this.talk=null;this.idle=0;this.hold=null;this.roll=0;this.d=0;this.smooth=0;this.train=0;this.tv=0;this.cheer=0;this.bumpT=0;this.count=0;this.steam=0;
  this.flakes=[];for(let i=0;i<70;i++)this.flakes.push({x:rnd(-60,700),y:rnd(0,480),z:rnd(0.6,2),s:rnd(0,9)});
  this.onView(rt.vw);this.to('play');};
 g.begin=function(){this.say('start',3.2);};
 g.onView=function(v){const H=v.H;this.H=H;this.hor=px(H*0.30);this.s0=clamp(1.5+(H-296)*0.0034,1.4,2);this.foot=H-26;this.camH=(this.foot-this.hor)/this.s0;this.f=this.s0*Z0;};
 g.frame=function(rt){const pr=Object.getPrototypeOf(rt),me=this;rt.drawView=function(){const o=P.hud;P.hud=(c,r)=>me.hud(c,r,o);try{pr.drawView.call(this);}finally{P.hud=o;}};rt.drawResult=c=>me.result(c);rt.plan=()=>({n:4,done:Math.min(4,me.secAt(me.pos+Z0)+(me.ph==='play'?0:1)),open:0});};
 g.say=function(k,t){const q=SAY[k]||[ASK[k].sheet,ASK[k].say];this.talk={s:q[1],face:q[0],t:t||3};S.speak(this.rt,[[q[0],q[1]]]);};
 g.onHear=function(){this.say(this.live?'how':'start',3);};
 g.onHint=function(){this.tip=5;this.say('how',2.8);};
 g.to=function(ph){this.ph=ph;this.t0=0;};
 g.total=function(){return this.piles[0].length+this.piles[1].length;};

 /* ---------- her finger: the cart goes where it goes ---------- */
 g.can=function(){return !this.over&&this.ph==='play'&&this.rt.state==='play';};
 g.toX=function(x){return clamp((x-320)/(0.7*this.s0),-EDGE,EDGE);};
 g.cartX=function(){return 320+(this.x-this.cam)*this.s0;};
 g.onDown=function(x,y){this.idle=0;if(!this.can())return false;this.live=true;this.n++;this.hold={x0:x,y0:y,t:0,on:Math.abs(x-this.cartX())<70&&y>this.foot-150};this.tx=this.toX(x);return true;};
 g.onMove=function(x,y){if(!this.hold)return;this.idle=0;if(Math.abs(x-this.hold.x0)>9)this.hold.on=false;this.tx=this.toX(x);};
 g.onUp=function(x,y,cancel){const h=this.hold;if(!h)return;this.hold=null;if(!cancel&&h.on&&h.t<0.28)this.bell();};
 g.targets=function(){return this.can()?[{id:'cart',x:this.cartX()-50,y:this.foot-90,w:100,h:96}]:[];};
 g.pick=function(){if(!this.can())return;this.live=true;this.n++;this.bell();};
 /* ding ding: people ahead step out of the way */
 g.bell=function(){if(this.bellT>0)return;this.bellT=0.9;[0,0.16].forEach(d=>{Sound.tone(1568,0.5,'sine',0.07,null,d);Sound.tone(3136,0.3,'sine',0.03,null,d);Sound.tone(4710,0.16,'triangle',0.012,null,d);});
  for(const q of this.things){const z=q.p-this.pos-Z0;if(q.k!=='person'||q.hit||z<-10||z>520||Math.abs(q.x-this.x)>74)continue;const to=clamp(q.x+(q.x>=this.x?1:-1)*84,-170,170);q.aside=Math.abs(to-q.x)<40?q.x-(q.x>=this.x?1:-1)*150:to;q.up=0.35;}};

 /* ---------- cases: on, and off again ---------- */
 g.add=function(id,x,y){const a=this.piles,p=a[0].length<=a[1].length?a[0]:a[1],it={id,f:0,x,y,j:rnd(-1.5,1.5)};if(p.length&&p[p.length-1].id==='dog'&&id!=='dog')p.splice(p.length-1,0,it);else p.push(it);
  const n=this.total();Sound.tone(SCALE[Math.min(15,n-1)],0.16,'triangle',0.07,null,0.2);Sound.tone(SCALE[Math.min(15,n-1)]*2,0.22,'sine',0.03,null,0.22);Sound.tone(150,0.08,'sine',0.09,90,0.3);this.hiss(0.18,0.05,700,1900);this.pop('+1',this.cartX()+(p===a[0]?-44:44),this.foot-70-p.length*12*this.s0);this.count=0.3;
  if(n===12&&!this.told.full){this.told.full=1;this.say('full',2.4);}};
 /* the top one goes. The dog never falls: he only sits one case lower */
 g.drop=function(p,dir,hard){let i=p.length-1;if(i>=0&&p[i].id==='dog')i--;if(i<0)return false;const it=p.splice(i,1)[0],h=26+i*14,side=p===this.piles[0]?-1:1;this.lost++;this.fallT=hard?0.9:0.75;
  this.loose.push({id:it.id,x:this.x+side*30+dir*8,y:h,p:this.pos+Z0-6,vx:dir*rnd(90,150)+this.vx*0.4,vy:rnd(110,190),vp:this.v*rnd(0.35,0.6),a:0,va:dir*rnd(4,9),t:0});
  if(it.id[0]==='c'&&it.id!=='chest'||it.id==='c7')for(let k=0;k<3;k++)this.loose.push({id:'t'+k,cloth:true,x:this.x+side*30,y:h+10,p:this.pos+Z0-4,vx:dir*rnd(20,140),vy:rnd(150,300),vp:this.v*rnd(0.4,0.8),a:rnd(0,6),va:rnd(-6,6),t:0});
  Sound.tone(520,0.3,'triangle',0.06,190);Sound.tone(120,0.12,'sine',0.14,60,0.34);this.hiss(0.12,0.08,900,300,0.34);if(!this.pops.some(q=>q.k==='say'&&q.t<0.4))this.pop('Oops!',this.cartX()+side*50+dir*20,this.foot-60-h*this.s0*0.8,'bad');
  if(!this.told.fall){this.told.fall=1;this.say('fall',2.4);}return true;};
 g.pop=function(s,x,y,k){this.pops.push({s,x,y,k,t:0});if(this.pops.length>5)this.pops.shift();};
 g.hiss=function(d,v,f,f2,wait){const a=Sound.ctx;if(!a||(window.Snd&&Snd.muted)||this.rt.opts.silent)return;try{if(!g.nb||g.nb.sampleRate!==a.sampleRate){const n=a.sampleRate|0;g.nb=a.createBuffer(1,n,a.sampleRate);const q=g.nb.getChannelData(0);for(let i=0;i<n;i++)q[i]=Math.random()*2-1;}
  const o=a.createBufferSource(),b=a.createBiquadFilter(),k=a.createGain(),t=a.currentTime+(wait||0);o.buffer=g.nb;b.type='bandpass';b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(f2||f,t+d);b.Q.value=0.8;k.gain.setValueAtTime(v,t);k.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(b);b.connect(k);k.connect(a.destination);o.start(t,Math.random()*0.4,d+0.02);}catch(e){}};
 g.whistle=function(){[[740,0.9,0],[932,0.9,0.02],[740,1.3,1.05],[932,1.3,1.07]].forEach(q=>{Sound.tone(q[0],q[1],'triangle',0.05,q[0]*0.97,q[2]);Sound.tone(q[0]*1.5,q[1],'sine',0.02,null,q[2]);});this.hiss(2.2,0.05,2600,2100);this.steam=2.2;};

 /* ---------- bumps ---------- */
 g.bump=function(q){const dir=q.x>=this.x?-1:1,soft=q.k==='person'||q.kind==='snowpile';q.hit=0.001;this.safe=1.1;this.bumpT=0.4;this.smooth=0;this.rt.shake&&this.rt.shake(soft?0.18:0.35);
  Sound.tone(110,0.22,'sine',0.2,45);this.hiss(0.14,0.13,500,160);
  if(soft){this.v*=0.42;q.fly=dir*-1;q.up=0.5;}else{this.v=-70;this.shove=dir;if(Math.abs(q.x+dir*(q.hw+44))>EDGE+8)this.shove=-dir;}
  if(q.k==='person'){this.pop(pick(['Excuse me!','Sorry!','Careful!']),this.at(q.x,0,Z0).x,this.at(0,78,Z0).y,'say');Sound.boing&&Sound.boing();}
  else if(q.b){if(q.b.ring)[[620,0.6],[930,0.5],[1410,0.35]].forEach(w=>Sound.tone(w[0],w[1],'triangle',0.04));if(q.b.snow)this.burst(q.x,14,26,['#ffffff','#cfe0ea']);if(q.b.cloth)for(let k=0;k<4;k++)this.loose.push({id:'t'+(k%3),cloth:true,x:q.x,y:50,p:q.p,vx:rnd(-120,120),vy:rnd(160,300),vp:this.lv.v0*rnd(0.2,0.7),a:0,va:rnd(-6,6),t:0});else this.burst(q.x,30,10,['#f6cf4e','#fff0b4']);}
  const a=this.piles,p=a[0].length>=a[1].length?a[0]:a[1];this.drop(p,-dir,true);this.lv_+=dir*-22;this.hv=110;};
 g.burst=function(x,y,n,cols){for(let i=0;i<n&&this.fx.length<120;i++)this.fx.push({x:x+rnd(-14,14),y:y+rnd(-6,10),p:this.pos+Z0+rnd(-8,10),vx:rnd(-120,120),vy:rnd(40,220),vp:this.v*0.5,l:rnd(0.3,0.8),c:cols[i%cols.length],z:i%3?2:3});};

 /* ---------- time ---------- */
 g.update=function(dt){const rt=this.rt,V=this.lv;this.t0+=dt;this.idle+=dt;
  if(this.talk){this.talk.t-=dt*(rt.talkT>0?0.35:1);if(this.talk.t<=0)this.talk=null;}
  for(const k of ['slip','safe','fallT','bellT','tip','count','bumpT','cheer','steam'])if(this[k]>0)this[k]-=dt;if(this.hold)this.hold.t+=dt;
  for(const f of this.flakes){f.y+=(40+f.z*34)*dt;f.x+=(Math.sin(this.d*0.01+f.s)*12+(f.x-320)*this.v*0.0011)*f.z*dt;if(f.y>this.H+4||f.x<-70||f.x>710){f.y=rnd(-8,this.hor);f.x=rnd(-20,660);}}
  if(!this.live&&this.ph==='play'&&this.t0>6)this.live=true; /* the clock does not wait for ever; the cart does wait for her */
  if(!this.n&&this.ph==='play'&&!this.told.how&&this.t0>7){this.told.how=1;this.tip=9;this.say('how',2.8);}
  this.auto(dt);
  /* the clock */
  if(this.ph==='play'&&this.live){const was=this.time;this.time-=dt;if(was>10&&this.time<=10){this.say('hurry',2.6);this.whistle();}if(this.time<8&&Math.ceil(was)!==Math.ceil(this.time)&&this.time>0)Sound.tone(1100,0.05,'square',0.022);
   if(this.time<=0){this.time=0;this.hold=null;this.to('late');this.say('late',3.6);this.whistle();}}
  /* forward */
  const f=clamp(this.pos/this.D,0,1);let want=this.n?mix(V.v0,V.v1,f):0;if(this.ph==='late')want=0;if(this.ph==='brake')want=Math.max(0,(this.stop-this.pos)*2.6);
  if(this.shove){this.v+=(40-this.v)*Math.min(1,dt*6);}else this.v+=clamp(want-this.v,-900*dt,(this.v<want*0.6?420:240)*dt);
  if(this.ph==='brake')this.v=Math.min(this.v,want+6);this.pos+=this.v*dt;this.d+=Math.abs(this.v)*dt;this.smooth=this.v>want*0.9&&want>50?this.smooth+dt:0;
  /* sideways: a heavy thing on small wheels. Water and ice take the grip away */
  if((rt.held('left')||rt.held('right'))&&this.can()){this.live=true;this.n++;this.tx=clamp(this.tx+((rt.held('right')?1:0)-(rt.held('left')?1:0))*330*dt,-EDGE,EDGE);this.idle=0;}
  const ice=this.slip>0,grip=ice?0.16:1;let ax=clamp((this.tx-this.x)*34*grip-this.vx*(ice?0.7:9.5),-1700*grip,1700*grip);if(this.shove)ax=clamp((this.shove*300-this.vx)*12,-2400,2400);if(this.v<30&&!this.shove)ax=-this.vx*9;
  this.vx+=ax*dt;this.x+=this.vx*dt;if(Math.abs(this.x)>EDGE+3){this.x=Math.sign(this.x)*(EDGE+3);if(Math.abs(this.vx)>120){Sound.tone(150,0.12,'triangle',0.09,90);this.lv_+=Math.sign(this.vx)*12;}this.vx=0;}
  const K=this.secAt(this.pos+700)===3?0:V.bend*Math.sin(this.pos/1250+this.seed)*clamp((this.pos-300)/900,0,1);this.K+=(K-this.K)*Math.min(1,dt*1.2);
  this.cam+=(this.x*0.3-this.cam)*Math.min(1,dt*9);this.roll+=(clamp(this.vx*0.00022,-0.09,0.09)+(ice?Math.sin(this.t0*9)*0.05:0)-this.roll)*Math.min(1,dt*10);
  /* the piles lean the other way, swing back, and the top one goes when it leans too far */
  this.lv_+=(-this.lean*62-this.lv_*5.2-ax*0.150-this.K*this.v*0.05)*dt;this.lean+=this.lv_*dt;this.worst=Math.max(this.worst||0,Math.abs(this.lean));
  if(!(this.fallT>0)&&(this.ph==='play'))for(const p of this.piles){const n=p.length;if(n>1&&Math.abs(this.lean)*(Math.pow(n,1.6)-Math.pow(n-1,1.6))>TIP&&this.drop(p,Math.sign(this.lean)))break;}
  this.hv-=620*dt;this.hop+=this.hv*dt;if(this.hop<0){if(this.hv<-60){Sound.tone(170,0.06,'triangle',0.05,100);this.hv*=-0.35;}else this.hv=0;this.hop=0;}
  for(const p of this.piles)for(const it of p)if(it.f<1)it.f=Math.min(1,it.f+dt/0.34);
  this.steps(dt);this.meet(dt);
  for(const o of this.loose){o.t+=dt;o.vy-=(o.cloth?260:720)*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.p+=o.vp*dt;o.a+=o.va*dt;if(o.y<0){o.y=0;if(!o.cloth&&o.vy<-90){Sound.tone(130,0.08,'triangle',0.05,80);o.vy*=-0.42;o.vx*=0.6;o.vp*=0.55;o.va*=0.5;}else{o.vy=0;o.vx=0;o.vp=0;o.va=0;}}}this.loose=this.loose.filter(o=>o.p-this.pos>150&&o.t<6);
  for(const o of this.fx){o.l-=dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.vy-=520*dt;o.p+=o.vp*dt;}this.fx=this.fx.filter(o=>o.l>0&&o.y>-2);
  for(const q of this.pops)q.t+=dt;this.pops=this.pops.filter(q=>q.t<(q.k==='say'?1.1:0.9));
  /* the end of the way */
  if(this.ph==='play'&&this.pos>this.D-130){this.stop=this.END-DOOR-Z0-10;this.hold=null;this.tx=64;this.to('brake');this.hiss(0.9,0.09,2300,900);}
  else if(this.ph==='brake'&&(this.v<14&&this.t0>0.6||this.t0>3)){this.to('load');this.v=0;this.num=this.total();this.next=0.25;}
  else if(this.ph==='load'){this.v=0;this.next-=dt;if(this.next<=0&&this.total()){const a=this.piles,p=a[0].length>=a[1].length?a[0]:a[1],i=p.length-1,q=this.place(p===a[0]?0:1,i);const it=p.pop();this.out.push({id:it.id,x:q.x,y:q.y,t:0});this.next=0.15;this.hiss(0.14,0.05,900,2200);}
   for(const o of this.out){o.t+=dt/0.42;if(o.t>=1&&!o.in){o.in=true;this.home.push(o.id);const n=this.home.length;Sound.tone(SCALE[Math.min(15,n-1)],0.3,'triangle',0.09);Sound.tone(SCALE[Math.min(15,n-1)]*2,0.4,'sine',0.04);this.count=0.3;}}
   if(!this.total()&&this.out.every(o=>o.in)){this.won=this.home.length>=V.need;this.to('go');this.whistle();this.cheer=this.won?5:0;this.say(this.won?'good':'low',3.4);if(this.won)[0,4,7,12].forEach((k,i)=>Sound.tone(392*Math.pow(2,k/12),0.5,'triangle',0.06,null,0.1+i*0.09));}}
  else if(this.ph==='go'||this.ph==='late'){if(this.t0>0.9){this.tv=Math.min(260,this.tv+95*dt);this.train+=this.tv*dt;this.puff=(this.puff||0)-dt;if(this.puff<=0){this.puff=Math.max(0.16,0.55-this.tv*0.0016);this.hiss(0.16,0.07,420,240);}}
   if(this.t0>3.5&&!this.over){this.over=true;const s=this.ph==='go'?this.home.length:this.total();rt.funEnd({won:!!this.won,score:s,text:!this.won?(this.ph==='late'?'The train is gone!':'A light train!'):s>=V.need+5?'What a tower!':'Just in time!'});}}};
 /* feet and wheels */
 g.steps=function(dt){const n=Math.floor(this.d/92);if(n!==this.dn&&this.v>60){this.dn=n;const s=this.secAt(this.pos+Z0),soft=s===2||s===3;Sound.tone(soft?90:150,0.05,'triangle',soft?0.02:0.03,70);if(n%2)this.hiss(0.05,soft?0.018:0.03,soft?600:1500,500);}
  if(this.ride&&n%6===0&&this.v>200&&n!==this.sq){this.sq=n;Sound.tone(1900,0.07,'sine',0.008,2300);}};
 /* what the cart meets */
 g.meet=function(dt){const T=this.things,me=Z0+this.pos;for(const q of T){const dz=q.p-me;if(dz>1700)continue;
   if(q.up>0)q.up=Math.max(0,q.up-dt);
   if(q.hit){q.hit+=dt;if(q.fly){q.x+=q.fly*150*dt*Math.max(0,1-q.hit*1.6);q.x=clamp(q.x,-172,172);}}
   if(q.k==='person'&&!q.hit&&this.n){if(q.aside!=null){const d=q.aside-q.x;q.x+=clamp(d,-300*dt,300*dt);q.d+=200*dt;}else if(dz<1300){q.d+=q.sp*dt;if(q.m==='cross'){q.x+=q.dir*q.sp*dt;if(q.x>150)q.dir=-1;if(q.x<-150)q.dir=1;}else q.p+=(q.m==='come'?-1:1)*q.sp*0.8*dt;}}
   if(q.k==='dog'&&!q.got){q.t+=dt;if(dz<900){q.x+=q.dir*74*dt;if(Math.abs(q.x)>140)q.dir=-Math.sign(q.x);}}
   if(q.k==='guest'){if(q.who&&dz<(this.told['g'+q.who]?0:900)&&this.ph==='play'&&!this.told['g'+q.who]&&!(this.talk&&this.talk.t>0.9)){this.told['g'+q.who]=1;this.say(q.who,2.7);}continue;}
   if(this.ph!=='play'||dz>30||dz<-34)continue;const dx=Math.abs(q.x-this.x);
   if(q.k==='case'&&!q.got&&dx<62){q.got=true;const s=this.at(q.x,10,q.p-this.pos);this.add(q.id,(s.x-this.cartX())/this.s0,(s.y-this.foot)/this.s0);if(q.ask){const w=T.find(o=>o.who===q.ask);if(w)w.joy=1.4;[659,880,1175].forEach((n,i)=>Sound.tone(n,0.25,'sine',0.05,null,0.3+i*0.08));}}
   else if(q.k==='dog'&&!q.got&&dx<60){q.got=true;const s=this.at(q.x,10,q.p-this.pos);this.add('dog',(s.x-this.cartX())/this.s0,(s.y-this.foot)/this.s0);[620,760].forEach((n,i)=>Sound.tone(n,0.09,'square',0.035,n*0.7,0.1+i*0.16));this.say('dog',2.3);}
   else if(q.k==='pool'&&!q.used&&dx<50&&dz<12){q.used=true;this.slip=q.ice?1.15:0.85;this.hiss(0.6,0.08,2600,900);this.burst(q.x,4,12,q.ice?['#ffffff','#b8dcee']:['#8fbfd2','#dff2f8']);this.vx*=1.15;}
   else if(q.k==='sign'&&!q.hit&&dx<44){q.hit=0.001;q.fly=q.x>=this.x?2.2:-2.2;q.vy=260;Sound.tone(330,0.1,'triangle',0.08,200);this.v*=0.86;this.lv_+=-Math.sign(q.fly)*7;}
   else if((q.k==='block'||q.k==='person')&&!q.hit&&!(this.safe>0&&q.k==='person')&&dx<q.hw+34)this.bump(q);}
  /* pushed along the side of something solid until it is free */
  if(this.shove){const w=T.find(q=>q.k==='block'&&q.hit&&q.kind!=='snowpile'&&Math.abs(q.p-me)<44&&Math.abs(q.x-this.x)<q.hw+38);if(!w){this.shove=0;this.tx=this.hold||this.rt.isAuto()?this.tx:this.x;}else if(Math.abs(this.x)>EDGE+1)this.shove=-this.shove;}
  /* over a doorstep everything jumps */
  for(const b of this.B)if(b&&this.pos+Z0>=b&&!(this.told['b'+b])){this.told['b'+b]=1;this.hv=150;Sound.tone(120,0.1,'triangle',0.1,70);Sound.tone(140,0.1,'triangle',0.08,80,0.09);}
  this.things=T.filter(q=>q.p-this.pos>140);};

 /* ---------- it plays itself, with the same finger ---------- */
 g.auto=function(dt){const rt=this.rt;if(!rt.isAuto()){if(this.ghost){this.ghost=null;this.hold=null;}return;}
  const G=this.ghost||(this.ghost={x:320,y:this.H-58,w:0,to:0});if(!this.can()){G.down=false;return;}if(!this.live){if(this.t0>0.7){G.down=true;this.onDown(G.x,G.y);}return;}
  G.w-=dt;if(G.w<=0){G.w=0.1;const me=this.pos+Z0;let best=1e9,bx=0;for(let x=-140;x<=140;x+=28){let k=Math.abs(x-this.x)*0.012;for(const q of this.things){const dz=q.p-me;if(dz<-30||dz>560)continue;const near=1-dz/620,d=Math.abs(q.x+(q.m==='cross'?q.dir*q.sp*dz/Math.max(200,this.v):0)-x);
     if((q.k==='block'||q.k==='person')&&!q.hit&&d<q.hw+46)k+=9*near;if(q.k==='pool'&&d<54)k+=3*near;if((q.k==='case'||q.k==='dog')&&!q.got&&d<44)k-=(q.ask?5:3.5)*near;}
    if(k<best){best=k;bx=x;}}
   G.to=bx;if(Math.random()<(rt.err||0)*0.16){G.to=rnd(-140,140);G.w=0.5;G.jerk=0.5;}}
  if(G.jerk>0)G.jerk-=dt;const tx=320+G.to*0.7*this.s0,d=tx-G.x;G.x+=clamp(d,-(G.jerk>0?900:330)*dt,(G.jerk>0?900:330)*dt);G.down=true;if(!this.hold)this.onDown(G.x,G.y);else this.onMove(G.x,G.y);this.hold.on=false;};

 /* ============================================ the corridor, laid into the distance ============================================ */
 /* the way bends: far things move over */
 g.bend=function(z){return z>Z0?this.K*58*Math.pow((z-Z0)/600,2):0;};
 g.at=function(x,y,z){const s=this.f/z;return {x:320+(x-this.cam+this.bend(z))*s,y:this.hor+(this.camH-y)*s,s};};
 const canvas=(w,h,fn)=>{const cv=document.createElement('canvas');cv.width=Math.max(1,w|0);cv.height=Math.max(1,h|0);const q=cv.getContext('2d');q.imageSmoothingEnabled=false;fn(q);return cv;};
 /* a small copy for far away, so that nothing flickers there */
 const small=(cv,fx,fy)=>{let a=cv;while(fx>1||fy>1){const x=fx>1?2:1,y=fy>1?2:1,b=a;a=canvas(b.width/x,b.height/y,q=>{q.imageSmoothingEnabled=true;q.drawImage(b,0,0,b.width/x,b.height/y);});fx/=x;fy/=y;}return a;};
 const wallOf=(w,fn)=>{const cv=canvas(w,WH,fn);return {L:w,cv,far:small(cv,8,2)};};
 /* floors, walls and ceilings of the four places: painted once from the map's own things */
 g.paint=function(){if(this._tex)return this._tex;const CX=window.CX,ok=CX&&CX.draw&&CX.wall&&CX.floor;const D=(q,id,x,y,o)=>{if(ok)CX.draw(q,id,x,y,o||{},1.3);},wall=(q,k,w,c)=>{if(ok)CX.wall(q,k,0,0,w,WH,0);else R(q,0,0,w,WH,c);};
  const glow=(q,x,y,r)=>{for(let i=0;i<3;i++){q.globalAlpha=0.10;q.fillStyle='#ffe2a0';q.beginPath();q.arc(x,y,r*(1-i*0.28),0,7);q.fill();}q.globalAlpha=1;},sconce=(q,x,y)=>{glow(q,x+16,y-44,30);D(q,'cx-sconce',x,y);};
  const foot=(q,w)=>{R(q,0,WH-3,w,3,'rgba(20,10,14,.55)');},B=WH,sky=(q,w)=>{['#1b2550','#22305c','#2b3a63','#34466f','#445a84'].forEach((c,i)=>R(q,0,i*30,w,31,c));R(q,0,150,w,50,'#5a7299');for(let i=0;i<w/9;i++)R(q,(i*61.7)%w,(i*37.3)%140,i%4?1:2,i%4?1:2,i%3?'#aebfd8':'#f4f9fd');};
  const train=(q,x)=>{if(!ok)return R(q,x,60,512,130,'#23584b');CX.draw(q,'cx-train',x,WH+13,{from:0,w:16},1.3);};
  const T={left:[wallOf(768,q=>{wall(q,'brick',768,'#9a5b45');for(const x of [40,424])D(q,'cx-pipes',x,B-6);D(q,'cx-luglift',196,B-8);D(q,'cx-notice',268,B-34);for(const x of [66,300,590])D(q,'cx-smallwindow',x,B-94);D(q,'cx-cases',580,B-4);D(q,'cx-trunk',648,B-4,{v:2});D(q,'cx-hatbox',720,B-4);sconce(q,384,B-20);sconce(q,548,B-60);foot(q,768);}),
     wallOf(768,q=>{wall(q,'marble',768,'#f1e6d2');D(q,'cx-fire',30,B-3);D(q,'cx-painting',62,B-96,{v:0});sconce(q,150,B-28);D(q,'cx-clocks',196,B-40);D(q,'cx-palm',330,B-2);D(q,'cx-lift',374,B-3);D(q,'cx-lift',452,B-3);D(q,'cx-palm',524,B-2);D(q,'cx-homewindow',574,B-4);sconce(q,716,B-28);foot(q,768);}),
     wallOf(768,q=>{wall(q,'green',768,'#2f6b58');[1937,751,2026,1102].forEach((n,i)=>{const x=20+i*192;D(q,'cx-door',x,B-3,{n});R(q,x-3,B-70,3,67,'#c99130');R(q,x+33,B-70,3,67,'#c99130');R(q,x-3,B-72,39,3,'#f6cf4e');sconce(q,x+50,B-26);if(i%2)D(q,'cx-cwindow',x+92,B-32);else{D(q,'cx-painting',x+92,B-34,{v:i/2});D(q,'cx-plant',x+146,B-2);}});foot(q,768);}),
     wallOf(512,q=>{sky(q,512);R(q,0,B-96,512,96,'#33445f');wall(q,'glass',0,'#24333f');if(ok){q.save();q.beginPath();q.rect(0,B-92,512,92);q.clip();CX.wall(q,'glass',0,B-92,512,92,0);q.restore();}for(let x=0;x<512;x+=8)R(q,x,B-97+(x*7%3),8,5,'#f4f9fd');for(const x of [30,286]){R(q,x-2,B-78,72,72,'rgba(255,226,160,.35)');D(q,'cx-doorbox',x+180,B-2);}D(q,'cx-chute',60,B-2);D(q,'cx-bench',330,B-2);foot(q,512);})],
   right:[wallOf(768,q=>{wall(q,'brick',768,'#9a5b45');D(q,'cx-cases',20,B-4);D(q,'cx-trunk',90,B-4,{v:0});D(q,'cx-harp',164,B-4);D(q,'cx-smallwindow',90,B-96);sconce(q,220,B-22);D(q,'cx-pipes',270,B-6);D(q,'cx-smallwindow',420,B-94);D(q,'cx-trunk',420,B-4,{v:5});D(q,'cx-armour',496,B-3);D(q,'cx-cases',550,B-4);D(q,'cx-cage',624,B-4);sconce(q,668,B-22);D(q,'cx-trunk',700,B-4,{v:1});foot(q,768);}),
     wallOf(768,q=>{wall(q,'marble',768,'#f1e6d2');D(q,'cx-keys',22,B-34);sconce(q,160,B-28);D(q,'cx-palm',200,B-2);D(q,'cx-armchair',240,B-2);D(q,'cx-painting',236,B-90,{v:1});D(q,'cx-armchair',280,B-2);D(q,'cx-lift',334,B-3);sconce(q,410,B-28);D(q,'cx-notice',452,B-34);D(q,'cx-palm',556,B-2);D(q,'cx-fire',600,B-3);D(q,'cx-painting',632,B-96,{v:1});sconce(q,718,B-28);foot(q,768);}),
     wallOf(768,q=>{wall(q,'green',768,'#2f6b58');[762,2126,1602,2003].forEach((n,i)=>{const x=60+i*192;D(q,'cx-door',x,B-3,{n});R(q,x-3,B-70,3,67,'#c99130');R(q,x+33,B-70,3,67,'#c99130');R(q,x-3,B-72,39,3,'#f6cf4e');sconce(q,x-38,B-26);if(i%2){D(q,'cx-painting',x+52,B-34,{v:(i-1)/2});}else D(q,'cx-cwindow',x+54,B-32);});D(q,'cx-linen',674,B-3);foot(q,768);}),
     wallOf(288,q=>{sky(q,288);train(q,-224);R(q,0,B-8,288,8,'#e4eef5');R(q,0,B-9,288,1,'#2a1a12');})],
   nose:wallOf(512,q=>{sky(q,512);train(q,0);R(q,0,B-8,512,8,'#e4eef5');R(q,0,B-9,512,1,'#2a1a12');}),night:wallOf(256,q=>{sky(q,256);R(q,0,B-34,256,34,'#dbe7f1');R(q,0,B-36,256,2,'#ffffff');for(let x=8;x<256;x+=16){R(q,x,B-62,3,34,'#2a3346');R(q,x-1,B-64,5,3,'#f4f9fd');}R(q,0,B-52,256,2,'#2a3346');}),
   floor:[0,1,2,3].map(i=>{const cv=canvas(HW*2,256,q=>{for(let y=0;y<8;y++)for(let x=0;x<12;x++){const n=i===0?'wood':i===1?(x>3&&x<8?'carpet':'marble'):i===2?(x>0&&x<11?'carpet':'wood'):x>1&&x<10?'path':'snow';
     if(ok)CX.floor(q,n,x*32,y*32,x,y,(a)=>i===1?(a>3&&a<8?'cx-carpet':'cx-marble'):i===2?(a>0&&a<11?'cx-carpet':'cx-wood'):'cx-'+n);else R(q,x*32,y*32,32,32,['#734528','#eeddc4','#781b29','#e4eef5'][i]);}
     if(i===3){R(q,HW*2-26,0,6,256,'#f2b632');for(let y=0;y<256;y+=32)R(q,HW*2-26,y,6,3,'#c9821c');R(q,HW*2-12,0,12,256,'#8193a8');}else{R(q,0,0,5,256,'rgba(24,10,20,.35)');R(q,5,0,5,256,'rgba(24,10,20,.16)');R(q,HW*2-5,0,5,256,'rgba(24,10,20,.35)');R(q,HW*2-10,0,5,256,'rgba(24,10,20,.16)');}});return {L:256,cv,far:small(cv,2,8)};}),
   ceil:[0,1,2,3].map(i=>{const cv=canvas(HW*2,256,q=>{const W=HW*2;if(i===3){R(q,0,0,W,256,'#26335c');for(let k=0;k<60;k++)R(q,(k*83.3)%W,(k*47.1)%256,k%3?1:2,k%3?1:2,'#c9d6ea');for(let x=0;x<=W;x+=64)R(q,x-2,0,5,256,'#1a2440');for(let y=0;y<256;y+=64){R(q,0,y,W,7,'#1a2440');R(q,0,y,W,2,'#51628a');R(q,0,y+7,W,3,'#e4eef5');}return;}
     const c=[['#5a3522','#6b4029','#3e2316'],['#efe2c8','#f7edd8','#cdb88f'],['#e6d6b4','#f1e5c9','#bda878']][i];R(q,0,0,W,256,c[0]);for(let y=0;y<256;y+=64)for(let x=0;x<W;x+=64){R(q,x+8,y+10,48,46,c[1]);R(q,x+8,y+10,48,3,c[2]);R(q,x+8,y+53,48,3,c[2]);if(i){R(q,x+12,y+14,40,1,'#c99130');R(q,x+12,y+51,40,1,'#c99130');}}for(let y=0;y<256;y+=64){R(q,0,y,W,8,c[2]);R(q,0,y,W,2,i?'#f6cf4e':'#8a5a3a');}});return {L:256,cv,far:small(cv,2,8)};})};
  if(ok)this._tex=T;return T;};
 g.corridor=function(c){const v=this.rt.vw,q=this.fine||(v.S>=1.8?2:1),l=Math.ceil(v.l)+2,W=640+l+Math.ceil(v.r)+2,H=Math.ceil(v.H)+1,T=this.paint();let O=this._off;if(!O||O.width!==W*q||O.height!==H*q)O=this._off=canvas(W*q,H*q,()=>{});
  const o=O.getContext('2d'),f=this.f,hor=this.hor,ch=this.camH,top=WH-ch,pos=this.pos,s0=f/ZF,me=this;o.setTransform(q,0,0,q,l*q,0);o.imageSmoothingEnabled=false;const sec=this.secAt(pos+Z0);
  const far=this.at(0,0,ZF);R(o,-l,0,W,H,this.secAt(pos+ZF)===3?'#2b3a63':'#3a2018');
  /* rows of the ceiling and the floor */
  const row=(y,s,t)=>{const z=f/s,p=pos+z,dz=z/Math.abs(y+0.5-hor),b=this.bend(z),x0=320+(-HW-this.cam+b)*s,w=HW*2*s,L=t.L,u=L-1-mod(p,L);if(dz>3)o.drawImage(t.far,0,Math.min(31,u/8|0),HW,1,x0,y,w,1);else o.drawImage(t.cv,0,u|0,HW*2,1,x0,y,w,1);};
  for(let y=0;y<hor-top*s0;y++){const s=(hor-y-0.5)/top;row(y,s,T.ceil[p2(pos+f/s)]);}
  for(let y=Math.ceil(hor+ch*s0);y<H;y++){const s=(y+0.5-hor)/ch;row(y,s,T.floor[p2(pos+f/s)]);}
  function p2(p){return me.secAt(p);}
  /* the walls: thin strips, the far ones first */
  const r1=x=>Math.round(x*q)/q,ds=0.0105;
  R(o,r1(far.x-HW*far.s)-1,r1(hor-top*far.s)-1,HW*2*far.s+2,WH*far.s+2,this.secAt(pos+ZF)===3?'#34466f':'#e8b765');
  for(let sa=s0,sb;sa<3.3;sa=sb){sb=sa+(sa<0.2?0.006:ds);const za=f/sa,zb=f/sb,pa=pos+za,pb=pos+zb,ba=this.bend(za),bb=this.bend(zb),k=this.secAt(pb),y=hor-top*sb,h=WH*sb,w=pa-pb;
   for(let side=-1;side<2;side+=2){const xa=r1(320+(side*HW-this.cam+ba)*sa),xb=r1(320+(side*HW-this.cam+bb)*sb),x0=Math.min(xa,xb),x1=Math.max(xa,xb);if(x1<=x0||x1<-l||x0>640+l||(side<0?xb>xa:xb<xa))continue;
    let t=(side<0?T.left:T.right)[k],u;if(side<0)u=pb;else if(k===3){u=this.END+this.train-pa;if(u<0)t=T.night;else if(u<512)t=T.nose;else u-=512;}else u=-pa;if(side<0&&pb>this.END+40)t=T.night;u=mod(u,t.L);
    if(w>5)o.drawImage(t.far,u/8,0,Math.max(1,Math.min(w,t.L-u)/8),WH/2,x0,y,x1-x0,h);else o.drawImage(t.cv,u,0,Math.max(0.5,Math.min(w,t.L-u)),WH,x0,y,x1-x0,h);}}
  /* far away it is darker, in flat steps */
  const fog=sec===3||this.secAt(pos+900)===3?'#22305c':'#2a140e';let xl=-999,xr=1999;for(const [s,a] of [[0.62,0.10],[0.42,0.14],[0.30,0.18],[0.22,0.22],[0.15,0.24]]){const z=f/s,b=this.bend(z);xl=Math.max(xl,r1(320+(-HW-this.cam+b)*s));xr=Math.min(xr,r1(320+(HW-this.cam+b)*s));if(xr<=xl)break;o.globalAlpha=a;o.fillStyle=fog;o.fillRect(xl,r1(hor-top*s),xr-xl,r1(WH*s));}o.globalAlpha=1;
  c.imageSmoothingEnabled=false;c.drawImage(O,0,0,O.width,O.height,-l,0,W,H);};

 /* ---------- one thing in the corridor ---------- */
 const kit=(c,n,x,y,k)=>{const im=pic(KIT),q=ART[n];if(!im||!q)return;k=k||1;c.drawImage(im,q[0],q[1],q[2],q[3],x-q[2]*k/2,y-q[3]*k,q[2]*k,q[3]*k);};
 const keep={};
 const prop=(c,id,w,o,x,y,s)=>{const CX=window.CX;if(!CX||!CX.draw)return R(c,x-w*s/2,y-40*s,w*s,40*s,'#6b3f26');const key=id+'|'+(o.v|0)+'|'+(o.load|0);let k=keep[key];if(!k){const cv=canvas(w+48,216,q=>{CX.draw(q,id,24,196,o,1.3);});k=keep[key]={cv,far:small(cv,2,2)};}
  const far=s<0.55,im=far?k.far:k.cv;c.imageSmoothingEnabled=s<0.8;c.drawImage(im,x-(w/2+24)*s,y-196*s,(w+48)*s,216*s);c.imageSmoothingEnabled=false;};
 const man=(c,who,x,y,s,row,fr)=>{const im=pic(CH+who+'-walk.png');if(!im)return;c.imageSmoothingEnabled=s<0.8;c.drawImage(im,fr*48,row*64,48,64,x-24*s,y-63*s,48*s,64*s);c.imageSmoothingEnabled=false;};
 const shade=(c,x,y,w,a)=>{c.globalAlpha=a||0.3;c.fillStyle='#1c0e14';c.beginPath();c.ellipse(x,y,w,w*0.2,0,0,7);c.fill();c.globalAlpha=1;};
 const itemH=id=>id==='dog'?33:ART[id][3]-1;
 const item=(c,id,x,y,k)=>{if(id==='dog'){const im=pic(DOG);if(im)c.drawImage(im,x-18*k,y-35*k,36*k,36*k);}else kit(c,id,x,y,k);};
 const arrow=(c,x,y,k)=>{for(let i=0;i<9;i++)R(c,x-(10-i)*k,y+(i-1)*k,(20-i*2)*k,k+0.4,INK);for(let i=0;i<7;i++)R(c,x-(7-i)*k,y+i*k,(14-i*2)*k,k+0.4,GOLD);};
 /* round the bend: a wall that is nearer hides it */
 g.hidden=function(x,z){if(Math.abs(this.K)<0.03||z<700)return false;for(let k=0.25;k<0.95;k+=0.12){const w=Z0+(z-Z0)*k,m=this.at(this.K>0?HW:-HW,0,w).x;if(this.K>0?x>m:x<m)return true;}return false;};
 g.drawThing=function(c,q,t){const z=q.p-this.pos;if(z>ZF*0.7||z<142)return;const a=this.at(q.x||0,0,z),s=a.s;if(this.hidden(a.x,z))return;const up=q.up>0?Math.sin(clamp(q.up/0.35,0,1)*Math.PI)*15:0;
  if(q.door!=null){/* a doorway: two posts, a beam, and the name of the next place */const w=26*s,x0=a.x-HW*s,x1=a.x+HW*s,yt=a.y-WH*s,y=a.y-(WH-44)*s;for(const x of [x0,x1-w]){R(c,x,yt,w,WH*s,INK);R(c,x+1*s,yt,w-2*s,WH*s,'#74382a');R(c,x+4*s,yt,3*s,WH*s,'#c99130');R(c,x+w-7*s,yt,3*s,WH*s,'#82592d');R(c,x,a.y-16*s,w,16*s,'#4c2118');}R(c,x0,yt,x1-x0,44*s,INK);R(c,x0,yt,x1-x0,42*s,'#74382a');R(c,x0,y-8*s,x1-x0,3*s,'#f6cf4e');R(c,x0,y-3*s,x1-x0,2*s,'#4c2118');c.imageSmoothingEnabled=s<0.8;kit(c,'over'+q.door,a.x,y-4*s,s*1.25);c.imageSmoothingEnabled=false;R(c,x0,a.y-2*s,x1-x0,4*s,'#c99130');R(c,x0,a.y-2*s,x1-x0,1*s,'#f6cf4e');return;}
  if(q.lamp){if(this.secAt(q.p)===3)return;const y=a.y-(WH-46)*s;c.globalAlpha=clamp((0.95-s)*0.3,0,0.10);c.fillStyle='#ffe9a8';for(let i=0;i<3&&s<0.95;i++){c.beginPath();c.arc(a.x,y-10*s,(54-i*14)*s,0,7);c.fill();}c.globalAlpha=1;c.imageSmoothingEnabled=s<0.8;kit(c,'hang',a.x,y,s);c.imageSmoothingEnabled=false;return;}
  if(q.loose){const y=a.y-q.y*s,o=q.o;c.globalAlpha=clamp((6-o.t)*2,0,1);if(q.y<40)shade(c,a.x,a.y,13*s*(1-q.y/60),0.25);c.globalAlpha=1;c.save();c.translate(a.x,y-7*s);c.rotate(o.y>0?o.a:px(o.a/Math.PI*2)*Math.PI/2*0);kit(c,o.id,0,8*s,s);c.restore();return;}
  if(q.k==='pool'){const n=q.ice?'ice':'pool',A=ART[n],im=pic(KIT),b=this.at(q.x,0,z+30),e=this.at(q.x,0,Math.max(150,z-30)),w=(q.ice?112:84);if(im)c.drawImage(im,A[0],A[1],A[2],A[3],a.x-w/2*s,b.y,w*s,e.y-b.y);return;}
  if(q.k==='sign'){if(q.hit){const k=Math.min(1,q.hit*2.6),y=Math.sin(k*Math.PI)*46;shade(c,a.x,a.y,16*s);c.save();c.translate(a.x+q.fly*14*k*s,a.y-(16+y)*s);c.rotate(k*TAU*Math.sign(q.fly));kit(c,k<1?'wet':'fell',0,(k<1?20:16)*s,s);c.restore();}else{shade(c,a.x,a.y,17*s);c.imageSmoothingEnabled=s<0.8;kit(c,'wet',a.x,a.y+1,s);c.imageSmoothingEnabled=false;}return;}
  if(q.k==='case'){if(q.got)return;const b=Math.abs(Math.sin(t*4+q.p))*3,k=q.ask?1.15:1.1;c.globalAlpha=0.30;c.fillStyle='#fae488';c.beginPath();c.ellipse(a.x,a.y,(24+b)*s,(7+b*0.3)*s,0,0,7);c.fill();c.globalAlpha=1;c.imageSmoothingEnabled=s<0.8;kit(c,q.id,a.x,a.y-b*s,s*k);c.imageSmoothingEnabled=false;if(z>Z0+20)arrow(c,a.x,a.y-(itemH(q.id)*k+20+b)*s,s*0.8);return;}
  if(q.k==='dog'){if(q.got)return;const h=Math.abs(Math.sin(q.t*8))*11,im=pic(DOG);shade(c,a.x,a.y,15*s);if(im){c.imageSmoothingEnabled=s<0.8;c.save();c.translate(a.x,a.y-h*s);if(q.dir<0)c.scale(-1,1);c.drawImage(im,-22*s,-43*s,44*s,44*s);c.restore();c.imageSmoothingEnabled=false;}if(z>Z0+20)arrow(c,a.x,a.y-(66+h)*s,s*0.8);return;}
  if(q.k==='guest'){const joy=q.joy>0?Math.abs(Math.sin(t*10))*10:0;shade(c,a.x,a.y,16*s);man(c,q.cond?COND:ASK[q.who].sheet,a.x,a.y-joy*s,s,q.side>0?1:2,0);return;}
  if(q.k==='person'){const go=!q.hit,row=q.hit?0:q.aside!=null?(q.aside>q.x+2?2:q.aside<q.x-2?1:0):q.m==='cross'?(q.dir>0?2:1):q.m==='come'?0:3,sh=q.hit&&q.hit<0.7?Math.sin(q.hit*50)*3:0,h=q.hit&&q.hit<0.5?Math.sin(q.hit*TAU)*22:up;shade(c,a.x,a.y,15*s);man(c,q.who,a.x+sh*s,a.y-Math.max(0,h)*s,s,row,go?Math.floor(q.d/11)%4:0);return;}
  if(q.k==='block'){const j=q.hit&&q.hit<0.5?Math.sin(q.hit*60)*4*(1-q.hit*2):0;shade(c,a.x,a.y,q.hw*1.1*s);if(q.kind==='snowpile'&&q.hit){prop(c,q.b.p,q.b.w,q.o,a.x,a.y+10*s,s*0.6);return;}prop(c,q.b.p,q.b.w,q.o,a.x+j*s,a.y,s);}};

 /* ---------- the cart, its piles, and Chloe behind it ---------- */
 /* where case i of a pile sits, seen from the middle of the cart's foot, in the map's pixels */
 g.seat=function(side,i){const p=this.piles[side];let y=-18;for(let k=0;k<i;k++)y-=itemH(p[k].id);return {x:(side?30:-30)+p[i].j+this.lean*0.55*Math.pow(i,1.45),y:y-(i?this.hop*0.06*i:0),a:clamp(this.lean*0.016*i,-0.5,0.5)};};
 g.place=function(side,i){const q=this.seat(side,i),b=this.base||{x:320,y:this.foot,s:this.s0};return {x:b.x+q.x*b.s,y:b.y+q.y*b.s};};
 g.drawPiles=function(c){for(let a=0;a<2;a++)this.piles[a].forEach((it,i)=>{const q=this.seat(a,i),k=ease(it.f),x=it.f<1?mix(it.x,q.x,k):q.x,y=it.f<1?mix(it.y,q.y,k)-Math.sin(k*Math.PI)*44:q.y,n=it.f<1?0.8+0.3*Math.sin(k*Math.PI)+0.2*k:1;c.save();c.translate(x,y);c.rotate(it.f<1?(1-k)*(a?-1.6:1.6):q.a);item(c,it.id,0,0,n);c.restore();});};
 g.drawCart=function(c,t){const s=this.s0,x=this.cartX(),y=this.foot-this.hop*s,fast=this.v>30,ride=this.ride=this.smooth>1.5&&this.v>250,jig=fast&&!ride?Math.sin(this.d*0.12)*0.7:0;this.base={x,y,s};
  shade(c,x,this.foot-3*s,56*s,0.34);c.save();c.translate(x,y);c.rotate(this.roll);c.scale(s,s);prop(c,'cx-cart',96,{load:0},0,jig*0.5,1);c.save();c.translate(0,jig);this.drawPiles(c);c.restore();
  if(this.bellT>0.5)for(let i=0;i<3;i++){const r=8+(0.9-this.bellT)*60+i*7;c.strokeStyle='#fff0b4';c.lineWidth=1.4;c.globalAlpha=clamp(this.bellT-0.3,0,1);c.beginPath();c.arc(0,-98,r,-2.6,-0.5);c.stroke();}c.globalAlpha=1;c.restore();
  /* she runs; when it goes well she jumps on the edge and rides */
  this.ry=(this.ry==null?7:this.ry)+((ride?-9:7)-(this.ry==null?7:this.ry))*0.25;const fr=ride||!fast?0:Math.floor(this.d/30)%4,tilt=clamp(-this.vx*0.0007+this.lean*0.02,-0.22,0.22),lift=this.bumpT>0?Math.sin(this.bumpT/0.4*Math.PI)*10:0;
  if(!ride)shade(c,x-this.vx*0.02,this.foot+7*s,15*s,0.3);c.save();c.translate(x-this.vx*0.02,this.foot+(this.ry-(ride?this.hop:0)-lift)*s);c.rotate(tilt);man(c,HER,0,0,s,3,fr);c.restore();
  if(ride&&this.v>200)for(let i=0;i<3;i++){const k=(t*3+i/3)%1;R(c,x+(i-1)*46*s,this.foot+4+k*22,2,8+k*10,'rgba(255,255,255,'+(0.35*(1-k)).toFixed(2)+')');}};

 /* ---------- platform 2, from the side: the cases go in, and the train leaves ---------- */
 g.side=function(){return this.ph==='load'||this.ph==='go'||this.ph==='late'&&this.t0>0.45;};
 g.platform=function(c,t){const v=this.rt.vw,H=this.H,l=-Math.ceil(v.l)-2,r=642+Math.ceil(v.r),gy=this.gy=px(H*0.71),CX=window.CX,ok=CX&&CX.draw,k=1.5,X0=-34-this.train*k,key=[v.W,v.H,v.S,ok?1:0].join('|');
  if(!this._bg||this._bg.key!==key)this._bg={key,cv:canvas(Math.ceil(v.W*v.S),Math.ceil(v.H*v.S),q=>{q.setTransform(v.S,0,0,v.S,v.l*v.S,0);const w=r-l;['#1b2550','#22305c','#2b3a63','#34466f','#445a84','#5a7299'].forEach((cc,i)=>R(q,l,px(i*gy/6),w,px(gy/6)+2,cc));for(let i=0;i<60;i++)R(q,l+(i*97.3)%w,(i*53.7)%(gy*0.7),i%5?1:2,i%5?1:2,i%3?'#aebfd8':'#f4f9fd');
    for(let x=l;x<r;x+=2){const h=px(34+14*Math.sin(x*0.011)+8*Math.sin(x*0.027+2));R(q,x,gy-h,2,h,'#8296ae');R(q,x,gy-h,2,2,'#cfe0ea');}for(let x=l;x<r;x+=16){R(q,x,gy-38,3,38,'#2a3346');R(q,x-1,gy-40,5,3,'#f4f9fd');}R(q,l,gy-26,w,2,'#2a3346');
    R(q,l,gy-12,w,14,'#2c1a18');for(let x=l;x<r;x+=18)R(q,x,gy-7,11,4,'#5a4030');R(q,l,gy-9,w,2,'#b9c0c8');
    for(let y=0;gy+y*32<H+4;y++)for(let x=Math.floor(l/32);x*32<r;x++){if(ok)CX.floor(q,y?'path':'snow',x*32,gy+y*32,x,y,()=>y?'cx-path':'cx-snow');else R(q,x*32,gy+y*32,32,32,'#e4eef5');}R(q,l,gy,w,5,'#8193a8');R(q,l,gy,w,1,'#f4f9fd');R(q,l,gy+8,w,4,'#f2b632');})};
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(this._bg.cv,0,0);c.restore();
  /* the train; whoever has their things looks out of a window */
  const base=gy-4+(this.tv>4?Math.sin(t*26)*0.6:0);c.save();c.translate(X0,base);c.scale(k,k);c.imageSmoothingEnabled=false;if(ok){CX.draw(c,'cx-train',0,0,{from:0,w:16},t);c.save();c.beginPath();c.rect(512,-140,600,150);c.clip();CX.draw(c,'cx-train',288,0,{from:0,w:16},t);c.restore();}else R(c,0,-116,512,110,'#23584b');
  let w=0;for(const n of Object.keys(ASK)){if(this.home.indexOf(ASK[n].it)<0)continue;const x=WIN[w++],im=pic(CH+ASK[n].sheet+'-walk.png'),wave=Math.abs(Math.sin(t*5+w))*2;if(!im)continue;c.save();c.beginPath();c.rect(x,-83,18,23);c.clip();c.drawImage(im,10,3,28,28,x-2,-80-wave+3,22,22);c.restore();}
  c.restore();
  /* steam from the funnel */
  if(this.steam>0||this.tv>0)for(let i=0;i<7;i++){const a=(t*0.8+i/7)%1,x=X0+30*k+a*70+this.tv*a*0.3,y=base-112*k-a*46,rr=5+a*15;c.globalAlpha=0.55*(1-a);c.fillStyle='#e4eef5';c.beginPath();c.arc(x,y,rr,0,7);c.fill();}c.globalAlpha=1;
  /* cart, Chloe, the Conductor */
  const fy=this.fy=H-30,cx=118;this.base={x:cx,y:fy,s:k};const joy=this.cheer>0?Math.abs(Math.sin(t*8))*9:0;shade(c,cx,fy-3,78,0.26);c.save();c.translate(cx,fy);c.scale(k,k);prop(c,'cx-cart',96,{load:0},0,0,1);this.drawPiles(c);c.restore();
  shade(c,232,fy+2,22,0.26);man(c,HER,232,fy+4-joy*k,k,this.ph==='load'?2:this.won?0:2,0);shade(c,436,gy+36,22,0.26);man(c,COND,436,gy+38,k,this.ph==='load'?1:0,0);
  const door={x:X0+DOOR*k,y:base-50*k};if(this.ph==='load'){c.globalAlpha=0.9;R(c,door.x-13,door.y-32,26,66,INK);R(c,door.x-11,door.y-30,22,64,'#ffd98a');R(c,door.x-11,door.y+18,22,16,'#e6b43c');c.globalAlpha=1;}
  for(const o of this.out){if(o.in)continue;const a=ease(o.t),x=mix(o.x,door.x,a),y=mix(o.y,door.y+22,a)-Math.sin(a*Math.PI)*46;c.save();c.translate(x,y);c.rotate(a*TAU);item(c,o.id,0,8,k*(1-a*0.35));c.restore();}
  if(this.ph==='load'||this.ph==='go'&&this.t0<1.6){const n=this.home.length,b=this.count>0?1+this.count*0.8:1;if(n){const z=px(30*b),wd=textW(c,String(n),z,'J')+26,yy=door.y-74;panel(c,px(330-wd/2),px(yy-20),wd,38,GOLD,{foot:'#d99a1c',lip:'#fff0b8'});text(c,String(n),330,yy-2,z,INK,'center','J');}}};
 const WIN=[264,291,318,345,372];

 g.draw=function(c,t){const v=this.rt.vw,l=-Math.ceil(v.l)-2,w=Math.ceil(v.W)+4,H=this.H;c.imageSmoothingEnabled=false;
  if(this.side())this.platform(c,t);
  else{/* a slow phone gets the corridor in larger pixels */const now=window.performance?performance.now():0;this.corridor(c);if(now&&!this.fine){const f=this.last?Math.min(120,now-this.last):16;this.last=now;this.took=(this.took==null?0:this.took)*0.96+(performance.now()-now)*0.04;this.gone=(this.gone==null?16:this.gone)*0.97+f*0.03;if(this.t0>1.5&&(this.took>9||this.gone>30))this.fine=1;}
   const list=this.things.concat(this.lamps.filter(p=>p>this.pos+150).map(p=>({lamp:1,p,x:0})),[1,2,3].map(i=>({door:i,p:this.B[i],x:0})),this.loose.map(o=>({loose:1,o,p:o.p,x:o.x,y:o.y}))).sort((a,b)=>b.p-a.p),me=this.pos+Z0;let done=false;
   for(const q of list){if(!done&&q.p<me-(q.loose||q.k==='pool'?0:12)){done=true;this.drawCart(c,t);}this.drawThing(c,q,t);}if(!done)this.drawCart(c,t);
   /* where the finger wants the cart */
   if(this.can()&&this.live&&Math.abs(this.tx-this.x)>12){const a=this.at(this.tx,0,Z0+34);c.globalAlpha=0.7;R(c,a.x-13,a.y-1,26,3,INK);R(c,a.x-12,a.y,24,1,GOLD);c.globalAlpha=1;}
   for(const q of this.fx){const a=this.at(q.x,q.y,Math.max(150,q.p-this.pos));c.globalAlpha=Math.min(1,q.l*4);R(c,px(a.x),px(a.y),q.z*1.4,q.z*1.4,q.c);}c.globalAlpha=1;}
  if(this.side()||this.secAt(this.pos+Z0)===3)for(const s of this.flakes){const z=s.z>1.4?3:2;R(c,px(s.x),px(s.y),z,z,s.z>1.1?'#ffffff':'#cfe0ea');}
  /* steam between the corridor and the platform */
  const u=this.ph==='brake'?(this.t0-0.5)/0.45:this.ph==='late'&&this.t0<0.45?this.t0/0.45:this.ph==='load'?1-this.t0/0.5:this.ph==='late'?1-(this.t0-0.45)/0.5:0;
  if(u>0){const k=ease(u);for(let i=0;i<26;i++){const x=l+((i*137)%w),y=(i*89)%(H+40)-10,rr=(46+i%5*13)*k;c.globalAlpha=0.96;c.fillStyle=i%3?'#e4eef5':'#f4f9fd';c.beginPath();c.arc(x,y,rr*1.35,0,7);c.fill();}c.globalAlpha=clamp((k-0.7)*3.4,0,1);R(c,l,0,w,H+2,'#eef4f9');c.globalAlpha=1;}
  for(const p of this.pops){const say=p.k==='say',z=say?16:22,ww=textW(c,p.s,z,'J')+20,x=clamp(px(p.x),6+ww/2,634-ww/2),y=px(Math.max(62+v.top,p.y)-ease(p.t*3)*(say?6:16));c.globalAlpha=clamp(((say?1.1:0.9)-p.t)*6,0,1);panel(c,x-ww/2,y-14,ww,29,p.k==='bad'?'#f0a08a':say?'#fffdf4':GOLD,p.k==='bad'?{foot:'#c2543c',lip:'#ffd2c4'}:say?{}:{foot:'#d99a1c',lip:'#fff0b8'});text(c,p.s,x,y-1,z,INK,'center','J');c.globalAlpha=1;}
  /* a hand shows it, until her first touch */
  if(this.can()&&!this.hold&&!this.rt.isAuto()&&(this.n===0||this.tip>0)){const k=Math.sin(t*2.6),x=320+k*92,y=this.foot-6;for(let i=-3;i<=3;i++)R(c,320+i*28-2,y+1,4,4,'#ffffff');S.hand(c,x,y,true);}
  if(this.ghost&&this.rt.isAuto()&&this.ph==='play')S.hand(c,this.ghost.x,this.ghost.y,this.ghost.down);
  this.words(c);};
 /* who is talking: a face and the line, under the top bar at the left, where nothing comes at her */
 g.words=function(c){if(!this.talk)return;const s=this.talk.s,cond=this.talk.face===WONG?pic(CH+COND+'-walk.png'):null,im=cond||this.talk.face===WONG?null:pic(FACE+this.talk.face+'.png'),max=172;let ls=[s];if(textW(c,s,14)>max){ls=[''];for(const w of s.split(' ')){const q=ls[ls.length-1],a=q?q+' '+w:w;if(textW(c,a,14)>max&&q)ls.push(w);else ls[ls.length-1]=a;}}
  const w=Math.max.apply(null,ls.map(q=>textW(c,q,14)))+64,h=Math.max(44,14+ls.length*17),x=6,y=39+this.rt.vw.top;panel(c,x,y,w,h,'#fffdf4');c.save();c.beginPath();c.rect(x+4,y+3,44,h-7);c.clip();if(cond){c.imageSmoothingEnabled=false;c.drawImage(cond,8,2,32,30,x+4,y+h-45,44,41);}else if(im){c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,x+4,y+h-47,44,44);}c.restore();c.imageSmoothingEnabled=false;
  ls.forEach((q,i)=>text(c,q,x+54,y+(h-3)/2+(i-(ls.length-1)/2)*17,14,INK));};

 /* ---------- the top bar and the card at the end ---------- */
 g.hud=function(c,rt,runner){const y=5+rt.vw.top,v=rt.vw;c.save();c.beginPath();c.rect(492,0,200+v.r,60+v.top);c.clip();runner(c,rt);c.restore();
  const n=this.ph==='load'||this.ph==='go'?this.home.length:this.total(),b=this.count>0?this.count*14:0;wood(c,6,y,70,28);c.imageSmoothingEnabled=false;kit(c,'c1',25,y+20,0.85);text(c,String(n),57,y+13.5-b*0.4,20+px(b),n>=this.lv.need?'#8ff0c0':'#ffe08a','center','J');
  /* the way to the train, and the seconds until it leaves */
  wood(c,80,y,166,28);const x0=90,w=100,k=clamp(this.pos/Math.max(1,this.D-130),0,1),low=this.time<10;R(c,x0-1,y+17,w+2,4,INK);R(c,x0,y+18,w,2,'#8a5a32');R(c,x0,y+18,px(w*k),2,'#7ed6a5');for(let i=1;i<4;i++)R(c,x0+px(w*this.B[i]/this.D)-1,y+14,2,7,'#f6cf4e');
  /* a small engine at the end, a small cart on the way */
  const ex=x0+w-4;R(c,ex,y+9,16,10,INK);R(c,ex+1,y+10,9,8,'#3a7463');R(c,ex+9,y+5,7,13,INK);R(c,ex+10,y+6,5,11,'#c8434a');R(c,ex+11,y+8,3,3,'#ffe9a8');R(c,ex+2,y+5,3,5,INK);const cx=x0+px((w-8)*k);R(c,cx-6,y+5,12,13,INK);R(c,cx-5,y+6,10,3,'#f6cf4e');R(c,cx-5,y+9,10,5,'#c8434a');R(c,cx-5,y+14,10,2,'#f6cf4e');R(c,cx-4,y+17,2,2,'#fff0b4');R(c,cx+2,y+17,2,2,'#fff0b4');
  text(c,String(Math.ceil(this.time)),226,y+13.5,20,low&&Math.sin(rt.t*9)>0?'#ff9a80':'#fff','center','J');};
 g.result=function(c){const rt=this.rt,r=rt.res||rt.makeResult(false),b=rt.resultButtons(),k=L.keysHints(),t=rt.t,on=Math.sin(t*4)>0.6&&rt.stateT>=0.8;
  wood(c,37,3,246,176);panel(c,42,24,236,150,'#fff4dc',{flat:1});text(c,r.text||'Good try!',160,14.5,16,'#ffe08a','center','J');
  const sc=r.points==null?0:r.points;c.imageSmoothingEnabled=false;/* two small heaps of cases */
  for(const [x,d] of [[70,1],[250,-1]]){const m=Math.min(5,Math.ceil(sc/2));let y=78;for(let i=0;i<m;i++){const id=['c0','c1','c2','c3','c7'][d>0?i:(i+1)%4+(i===4?1:0)]||'c1';kit(c,id,x+Math.sin(t*2.2+x)*i*0.7,y,0.95);y-=itemH(id)*0.95;}}
  text(c,String(sc),160,44,36,INK,'center','J');text(c,sc===1?'bag':'bags',160,62,12,'#6b5a45','center');if(r.best!=null&&r.best>0)text(c,r.newBest&&r.won?'Your best so far!':'Best: '+r.best,160,76,10.5,r.newBest&&r.won?'#2f8f73':'#6b5a45','center');
  text(c,'What did you bring?',160,91,10.5,INK,'center');const nf=WANT.filter(w=>this.home.indexOf(w)>=0).length;WANT.forEach((w,i)=>{const x=74+i*36,y=98,f=this.home.indexOf(w)>=0;step(c,x-1,y-1,30,30,f?'#c9740c':'#b39a6c');step(c,x,y,28,28,f?'#cfe0ea':'#e6d3ab');c.imageSmoothingEnabled=false;if(f){const h=itemH(w);item(c,w,x+14,y+14+h*0.4,0.8);}else text(c,'?',x+14,y+14,18,'#a08c6c','center','J');});
  if(nf===5&&rt.stateT>0.6)text(c,'Everything!',160,135,11,'#2f8f73','center');if(r.coins){P.coin(c,140,146);text(c,'+'+r.coins,156,152,16,'#8a5a32','left','J');}
  const btn=(q,s,main,sel)=>{panel(c,q.x,q.y,q.w,q.h,main?(on?'#3aa587':P.TEAL):P.CREAM,main?{lip:'#8fdcc0',foot:'#1c5c49'}:{});text(c,s,q.x+q.w/2-(main&&k?8:0),q.y+q.h/2-0.8,main?14:11,main?'#fff':INK,'center',main?'J':0);if(main&&k){step(c,q.x+q.w-20,q.y+4,12,q.h-9,INK);step(c,q.x+q.w-19,q.y+5,10,q.h-11,P.CREAM);text(c,'E',q.x+q.w-14,q.y+q.h/2-0.8,11,INK,'center','J');}if(sel){c.strokeStyle=GOLD;c.lineWidth=2;c.strokeRect(q.x-2,q.y-2,q.w+4,q.h+4);c.lineWidth=1;}};
  btn(b.again,'Again',false,k&&rt.resultSel===0);btn(b.go,'Go on',true,k&&rt.resultSel===1);};
 g.allLines=function(){return Object.keys(SAY).map(k=>SAY[k].slice()).concat(Object.keys(ASK).map(k=>[ASK[k].sheet,ASK[k].say]));};
 return g;
});
})();
