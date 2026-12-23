/* EnglishTown fun break: Wrap the Rice Dumplings (June, at Mrs Zhou's table in the lane, the Dragon Boat Festival).
   A game of hands with no English in the way (plans/06-june/mini-games.md, fun break C). One dumpling is six finger movements:
     fold   drag the end of the long leaf round, and it rolls into a cone in the little cup
     fill   hold to pour the rice, let go at the line
     date   tap the rice: a red date goes in there
     top    pull the rest of the leaf down over the rice
     wind   circle the string round it three times
     pull   drag the end of the string until it is tight
   How well each one went shows in the dumpling (neat, a bit fat, thin, leaking, a loose string) and gives 0 to 10 points. The
   finished ones hang in a bunch and go into the steamer after each round. Mrs Zhou wraps her own beside her, faster every round;
   being done before her is worth 3 more. Three rounds, about a minute and a half. The first dumpling shows each movement, then
   only a pause brings the hand back. Nothing touched for a while: the water is ready and the round ends with what there is.
   Every picture is made by tools/draft/june/zongzi.py, which also writes the table between the two ATLAS marks.
   On the fun frame (fun.js): no hearts, a best score, a stamp. Needs minigames.js, parts.js, stage.js and fun.js first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage||!MiniGames.fun)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{Sound,pic,rnd,pick}=L,{R,step,text,textW,panel,wood,INK,GOLD}=P;
const A='assets/world/june-zongzi-',V='shzhou',FIG='assets/characters/figure-shzhou.png',TAU=Math.PI*2;
const AT=/*ATLAS*/{'cv':{'neat0':[-16,-16,-16,-10,-1,8,17,23,-10,-10,-10,-10,-10],'neat1':[-5,-5,-5,4,14,23,32,40,15,-25,-25,-25,-25],'neat2':[0,0,10,19,28,37,46,55,40,0,0,0,0],'fat0':[-16,-16,-16,-9,1,10,19,22,-5,-5,-5,-5,-5],'fat1':[-4,-4,-4,6,16,25,34,39,20,-21,-21,-21,-21],'fat2':[1,1,12,21,30,39,48,55,44,5,5,5,5],'thin0':[-15,-15,-15,-15,-6,3,12,13,-25,-25,-25,-25,-25],'thin1':[-7,-7,-7,-1,8,17,27,33,-1,-1,-1,-1,-1],'thin2':[5,5,5,14,23,32,41,50,24,-16,-16,-16,-16]},'leaf':{'f17':[0,0,208,265,114,220],'f18':[209,0,191,259,99,217],'f16':[401,0,225,252,130,204],'f19':[627,0,177,247,87,206],'f20':[0,266,165,237,77,198],'f15':[166,266,238,231,141,179],'f21':[405,266,155,229,69,191],'f14':[561,266,243,213,144,156],'f13':[0,504,239,189,138,132],'f5':[240,504,248,187,66,130],'f4':[489,504,284,186,74,129],'f6':[0,694,217,186,58,129],'f3':[218,694,326,185,83,128],'f7':[545,694,189,185,50,128],'f8':[0,881,167,184,43,127],'f9':[168,881,152,183,38,126],'f10':[321,881,179,182,72,125],'f11':[501,881,206,181,102,124],'f12':[0,1066,226,180,124,123],'f2':[227,1066,355,161,91,125],'cone':[583,1066,153,150,67,112],'t5':[737,1066,93,140,65,235],'t4':[0,1247,91,136,66,235],'f1':[92,1247,369,132,99,119],'t6':[462,1247,95,125,63,216],'t3':[558,1247,89,123,67,224],'t2':[648,1247,87,100,68,201],'f0':[0,1384,357,97,106,95],'t12':[358,1384,113,94,56,119],'t1':[472,1384,85,92,68,193],'t11':[558,1384,109,92,57,120],'t0':[668,1384,84,90,69,191],'t7':[753,1384,98,88,62,168],'t10':[0,1482,107,80,59,120],'r15':[108,1482,105,68,52,115],'r14':[214,1482,103,66,53,113],'r12':[318,1482,101,65,52,112],'r13':[420,1482,101,65,52,112],'r11':[522,1482,96,59,48,106],'t8':[619,1482,101,58,61,133],'t9':[721,1482,104,57,60,122],'r10':[0,1563,93,53,45,100],'r9':[94,1563,84,46,42,93],'r8':[179,1563,79,45,39,86],'r7':[259,1563,70,44,35,79],'r5':[330,1563,59,42,28,66],'r6':[390,1563,67,38,33,72],'r4':[458,1563,52,32,26,58],'r3':[511,1563,46,27,21,51],'r2':[558,1563,37,10,18,27],'r1':[596,1563,32,9,17,23],'r0':[629,1563,20,8,10,15]},'bits':{'tray':[0,0,217,140,107,74],'d-neat':[218,0,163,134,94,54],'d-fat':[382,0,155,128,89,52],'d-thin':[538,0,140,116,81,47],'s-neat-23':[0,141,164,107,100,35],'s-fat-23':[165,141,160,105,96,35],'s-thin-23':[326,141,146,104,89,30],'s-neat-13':[473,141,145,99,77,34],'s-neat-22':[0,249,145,99,76,26],'s-fat-13':[146,249,143,98,76,34],'steamer':[290,249,92,98,46,75],'s-neat-20':[383,249,152,97,89,30],'s-fat-22':[536,249,141,96,75,26],'s-neat-21':[0,349,152,95,95,32],'s-fat-20':[153,349,148,94,86,29],'s-fat-21':[302,349,146,94,89,32],'basin':[449,349,110,89,50,56],'s-thin-13':[560,349,128,88,68,30],'s-thin-22':[0,445,126,88,67,23],'s-neat-12':[127,445,128,87,66,31],'s-thin-20':[256,445,134,86,79,25],'s-neat-10':[391,445,132,85,78,34],'s-fat-12':[524,445,127,85,65,30],'s-neat-11':[0,534,139,84,90,37],'s-fat-10':[140,534,131,84,76,34],'s-thin-21':[272,534,131,84,81,27],'s-neat-03':[404,534,132,82,82,41],'s-fat-03':[537,534,131,82,81,41],'s-fat-11':[0,619,137,82,87,36],'z2':[138,619,51,81,29,77],'z3':[190,619,51,81,29,77],'s-neat-02':[242,619,107,76,55,37],'s-thin-12':[350,619,109,75,56,26],'s-fat-02':[460,619,107,74,54,36],'s-thin-03':[568,619,114,73,71,37],'s-thin-10':[0,702,114,73,67,29],'s-neat-00':[115,702,111,72,65,38],'s-thin-11':[227,702,120,72,78,31],'s-fat-00':[348,702,110,71,64,38],'s-neat-01':[459,702,118,70,76,39],'s-fat-01':[578,702,117,69,75,39],'s-thin-02':[0,776,91,63,47,31],'s-thin-00':[92,776,93,62,55,34],'s-thin-01':[186,776,99,59,64,34],'lid':[286,776,88,58,44,28],'pour':[375,776,76,57,17,42],'z1':[452,776,53,55,22,51],'reel':[506,776,43,48,18,36],'cup':[550,776,47,47,19,34],'dish':[598,776,63,46,30,27],'z0':[0,840,144,43,43,39],'stack':[145,840,161,36,54,22],'m-neat':[307,840,50,35,29,17],'m-raw':[358,840,50,35,29,17],'m-fat':[409,840,48,34,27,16],'m-thin':[458,840,43,33,25,15],'scoop':[502,840,93,31,18,14],'leak':[596,840,52,28,33,15],'date':[649,840,23,18,12,9],'datein':[673,840,24,16,12,8]},'tips':[[248,-35],[239,-70],[223,-65],[199,-55],[167,-46],[130,-38],[89,-35],[47,-36],[5,-42],[-35,-52],[-71,-67],[-100,-86],[-122,-107],[-137,-131],[-142,-155],[-140,-178],[-129,-202],[-111,-219],[-88,-216],[-60,-197],[-30,-178],[1,-171]],'rim':[-79,52,32]}/*END*/;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=e=>e*e*(3-2*e);
const LV=[null,{n:[2,3,3],tol:0.055,rate:0.36,z:13},{n:[3,3,3],tol:0.045,rate:0.46,z:11},{n:[3,3,4],tol:0.036,rate:0.56,z:9}];
const LINE=11/15,LINEY=-73,LINER=48; /* the rice line inside the cone: how full, how high above the cup, how wide */
const HALF={neat:78,fat:78,thin:68},BASE={neat:24,fat:25,thin:20};
/* what she says while they work: short, friendly, never needed to play */
const SAY={hello:'Come, sit down! Today we make rice dumplings.',fold:'First, roll the leaf round, like this.',fill:'Now the rice. Not too much!',date:'One red date in the middle.',top:'Close it with the leaf.',wind:'Take the string three times round.',pull:'And pull it tight!',
 more:'A little more rice.',
 neat:['Oh, that is a beautiful one!','Very pretty! You have good hands.','My mother made them like that.'],good:['Not bad at all!','That one looks tasty.'],fat:['A bit fat. I like fat ones!','Ha! This one ate too much.'],thin:['So thin! Is it hungry?','A small one, for a small child.'],leak:['Oh no, the rice is coming out!','Quick, eat that one first!'],loose:['The string is sleepy. Pull harder!'],
 first:'You are faster than me!',steam:'Into the steamer!',r2:'My hands are warm now. Can you keep up?',r3:'Last ones! Now I wrap like my mother.',boat:'Look! The dragon boat!',late:'The water is ready. Time to steam them!',end:'Look at them all! Take some home for Daniel.'};

function cut(c,sheet,key,x,y,o){const a=AT[sheet]&&AT[sheet][key],im=pic(A+sheet+'.png');if(!a||!im)return;if(!o){c.drawImage(im,a[0],a[1],a[2],a[3],Math.round(x)-a[4],Math.round(y)-a[5],a[2],a[3]);return;}
 const kx=o.kx||o.k||1,ky=o.ky||o.k||1;c.save();if(o.a!=null)c.globalAlpha=o.a;c.translate(Math.round(x),Math.round(y));if(o.r)c.rotate(o.r);c.scale(kx,ky);if(o.clip){c.beginPath();c.rect(o.clip[0],-140,o.clip[1]-o.clip[0],280);c.clip();}c.drawImage(im,a[0],a[1],a[2],a[3],-a[4],-a[5],a[2],a[3]);c.restore();}
/* cotton string, twisted, from one place to another; sag: how far it hangs */
function cord(c,x0,y0,x1,y1,sag){const n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)+Math.abs(sag||0))),q=[];for(let i=0;i<=n;i++){const e=i/n;q.push([Math.round(x0+(x1-x0)*e),Math.round(y0+(y1-y0)*e+4*(sag||0)*e*(1-e))]);}
 for(const p of q)R(c,p[0]-2,p[1]-2,5,5,'#4a2d16');q.forEach((p,i)=>{R(c,p[0]-1,p[1]-1,3,3,i%4<2?'#f0d9a6':'#c79a5e');if(i%4===0)R(c,p[0]-1,p[1]-1,1,2,'#fff3d2');});}
const soft=(c,x,y,rx,ry,a,col)=>{c.globalAlpha=a;c.fillStyle=col||'#1e0a06';c.beginPath();c.ellipse(x,y,Math.max(0.5,rx),Math.max(0.5,ry),0,0,7);c.fill();c.globalAlpha=1;};
const rustle=(n,v)=>{for(let i=0;i<(n||3);i++)Sound.tone(rnd(900,2400),0.03,'triangle',v||0.012,rnd(500,900),i*0.03);};

MiniGames.titles.zongzi='Wrap the Rice Dumplings';
MiniGames.register('zongzi',function(){
 const g={view:{minH:288},voice:V,controls:'tap',cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:'RICE DUMPLINGS',hudX:-900,capX:320,
  card:{host:'Mrs Zhou',face:'assets/characters/face-shzhou.png',goal:'Wrap rice dumplings with your finger.'}};
 g.makeWords=function(list,ctx,opts){this.level=clamp((opts&&opts.level)|0||1,1,3);return [];};
 g.init=function(rt){this.rt=rt;S.preload([A+'lane.png',A+'table.png',A+'leaf.png',A+'bits.png',FIG,'assets/world/june-prop-dragonside.png'].concat(['shlady1','shman1','shman2','shman3','shyi','shboy1','shwen'].map(w=>'assets/characters/char-'+w+'-walk.png')));
  MiniGames.fun(rt,this,{better:'more',unit:s=>s+(s===1?' point':' points')});
rt.drawResult=function(c){g.resultCard(c,this);};
  this.lv=LV[this.level];this.fin=new S.Finger(this);this.all=[];this.score=0;this.shown=0;this.round=-1;this.bunch=[];this.fall=[];this.puffs=[];this.walkers=[];this.nextWalk=2;this.steamT=0;this.idle=0;this.touch=null;this.talk=null;this.nod=0;this.guide=0;this.jig=0;this.swing=0;this.streak=0;this.pops=[];this.said={};this.lid=0;this.hers=[];this.boat=null;this.over=false;this.act=0;
  this.tipA=[];let last=0;(AT.tips||[]).forEach(p=>{let a=Math.atan2((p[1]+34)/0.62,p[0]);while(a<last-1)a+=TAU;last=a;this.tipA.push(a);});
  this.ph='wait';this.w=0.3;this.then=()=>this.startRound();this.step='';this.d=null;this.onView(rt.vw);};
 g.onView=function(v){const H=this.H=v.H,ex=Math.max(0,H-288);this.TE=Math.round(118+ex*0.52);this.cx=342;this.cy=Math.round(this.TE+116+ex*0.16);this.basin={x:496,y:this.TE+38+Math.round(ex*0.05)};this.steamer={x:588,y:this.TE+22};this.hook={x:448,y:Math.max(42,this.TE-76)};
  this.zc={x:146,y:this.TE+44};this.dish={x:206,y:this.cy+Math.min(24,H-this.cy-24)};this.reel={x:602,y:this.cy+Math.min(20,H-this.cy-20)};this.stack={x:70,y:Math.min(H-24,this.cy+34)};this._bg=null;};
 g.begin=function(){};

 /* ---------- rounds ---------- */
 g.startRound=function(){this.round++;const r=this.round;this.need=this.lv.n[r];this.made=0;this.hers=[];this.zt=0;this.zT=this.lv.z*[1,0.85,0.7][r];this.beat=false;this.idle=0;this.say(r===0?SAY.hello:r===1?SAY.r2:SAY.r3,true);
  if(r===2){this.boat={x:-240};}this.newLeaf();};
 g.newLeaf=function(){this.d={kind:'neat',q:{},tilt:[0,0,0]};this.u=0;this.uT=0;this.lev=0;this.q=0;this.qT=0;this.date=null;this.wa=0;this.dir=0;this.bands=[];this.pl=0;this.go('new');};
 g.go=function(st){this.step=st;this.st=0;this.touch=null;this.idleStep=0;this.settle=0;if(SAY[st]&&!this.said[st]&&this.round===0){if(!(this.rt.talkT>0.8)||st==='fold'&&this.rt.talkT<=0){this.say(SAY[st],true);this.said[st]=1;}else this.wantSay=st;}};
 g.first=function(){return this.all.length===0&&this.round===0;};
 g.say=function(s,now){const rt=this.rt;if(!now&&(this.talk||rt.talkT>0))return;this.wantSay=null;this.last=s;this.talk={s,t:Math.max(2.1,1+s.length*0.055)};this.nod=0.3;S.speak(rt,[[V,s]]);};
 g.onHear=function(){this.say(this.last||SAY.hello,true);};
 g.onHint=function(){this.guide=5;};
 /* ---------- one step is done: how good it was, 0 to 1 ---------- */
 g.done=function(name,q){const d=this.d;d.q[name]=clamp(q,0,1);const n={fold:'fill',fill:'date',date:'top',top:'flip',wind:'pull',pull:'show'}[name],i=['fold','fill','date','top','wind','pull'].indexOf(name);
  Sound.tone([523,587,659,698,784,880][i],0.09,'triangle',0.07);if(q>=0.85){Sound.tone([523,587,659,698,784,880][i]*2,0.12,'sine',0.04,null,0.05);this.sparkle(this.cx,this.cy-60,6);}this.jig=0.3;
  if(name==='fill'){const e=this.lev-LINE,t=this.lv.tol;d.kind=e>t*1.5?'fat':e<-t*1.5?'thin':'neat';}
  this.go(n);if(n==='show')this.finishOne();};
 g.finishOne=function(){const d=this.d,q=d.q,v=['fold','fill','date','top','wind','pull'].map(k=>q[k]||0),m=v.reduce((a,b)=>a+b,0)/6;d.leak=q.fold<0.7||q.top<0.7;d.loose=q.pull<0.7;d.pts=Math.max(1,Math.round(m*10-(d.leak?1:0)));d.neat=d.pts>=9&&d.kind==='neat'&&!d.leak&&!d.loose;
  this.streak=d.neat?this.streak+1:0;this.score+=d.pts;const word=d.leak?'It leaks!':d.loose?'A loose string':d.kind==='fat'?'A bit fat!':d.kind==='thin'?'A bit thin':d.neat?(this.streak>1?'Perfect again!':'Perfect!'):'Good!';this.pops.push({s:word,p:'+'+d.pts,x:this.cx,y:this.cy-104,t:0,c:d.neat?GOLD:'#fff4dc'});
  if(d.neat){Sound.right(Math.min(8,2+this.streak*2));this.sparkle(this.cx,this.cy-40,16);}else if(d.leak||d.loose)Sound.tone(330,0.2,'triangle',0.06,240);else Sound.right(1);
  this.say(pick(SAY[d.leak?'leak':d.loose?'loose':d.kind!=='neat'?d.kind:d.neat?'neat':'good']),!(this.rt.talkT>1.2));};
 g.hang=function(){const d=this.d;this.all.push(d);this.bunch.push(d);this.made++;this.swing=1;Sound.place();
  if(this.made>=this.need){if(this.hers.length<this.need&&!this.beat){this.beat=true;this.score+=3;this.pops.push({s:'First!',p:'+3',x:178,y:this.TE-10,t:0,c:GOLD});this.say(SAY.first,true);P.bell();}this.endOfRound(0.7);}else this.newLeaf();};
 g.endOfRound=function(w,late){this.step='';this.d=null;this.touch=null;this.ph='wait';this.w=w;this.late=late;this.then=()=>{this.say(late?SAY.late:SAY.steam,true);this.ph='steam';this.w=0;this.hop=this.bunch.map((d,i)=>({k:d.kind,x:this.hook.x+HANG[i%5][0],y:this.hook.y+HANG[i%5][1]})).concat(this.hers.map((d,i)=>({k:'neat',x:this.herAt(i).x,y:this.herAt(i).y})));this.bunch=[];this.hers=[];this.zt=-99;};};
 const HANG=[[-15,34],[15,40],[-3,58],[24,64],[-24,66]];
 g.herAt=function(i){return {x:31+(i%3)*37,y:this.TE+48+Math.floor(i/3)*18+(i%3)*2};};

 /* ---------- the finger ---------- */
 g.ang=function(x,y,ox,oy,k){return Math.atan2((y-oy)/k,x-ox);};
 g.onDown=function(x,y){if(this.ph!=='wrap'||!this.d)return false;this.idle=0;this.idleStep=0;const s=this.step,cx=this.cx,cy=this.cy;
  if(s==='fold'){this.touch={x,y,a:this.ang(x,y,cx,cy-34,0.62)};rustle(2);return true;}
  if(s==='fill'){this.touch={x,y};this.settle=0;return true;}
  if(s==='date'){let dx=(x-cx)/LINER,dy=(y-(cy+this.riceY()))/29,d=Math.hypot(dx,dy);if(d>2.2)d=Math.hypot(dx=rnd(-0.2,0.2),dy=0.1);if(d>0.82){dx*=0.82/d;dy*=0.82/d;}this.date={x:dx*LINER,y:dy*28,t:0,q:d<0.36?1:clamp(1.15-d*0.6,0.4,1)};Sound.pick();this.touch={x,y};return true;}
  if(s==='top'){this.touch={x,y,y0:y,q:this.qT};rustle(2);return true;}
  if(s==='wind'){this.touch={x,y,a:this.ang(x,y,cx,this.dy0(),0.8)};return true;}
  if(s==='pull'){this.touch={x,y,x0:x,y0:y,p:this.pl};Sound.pick();return true;}
  return false;};
 const turnBy=(a,b)=>{let d=b-a;while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;return d;};
 g.onMove=function(x,y){const h=this.touch;if(!h||this.ph!=='wrap')return;this.idle=0;this.idleStep=0;const s=this.step,cx=this.cx,cy=this.cy;h.x=x;h.y=y;
  if(s==='fold'){const a=this.ang(x,y,cx,cy-34,0.62),d=turnBy(h.a,a);h.a=a;if(Math.hypot(x-cx,(y-cy+34)/0.62)<24)return;const o=this.uT;this.uT=clamp(this.uT+d/3.7,0,1);if(Math.floor(o*9)!==Math.floor(this.uT*9))rustle(1);if(this.uT>=1){this.touch=null;this.done('fold',1);}}
  else if(s==='top'){const o=this.qT;this.qT=clamp(h.q+(y-h.y0)/92,0,1);if(Math.floor(o*6)!==Math.floor(this.qT*6))rustle(1);if(this.qT>=1){this.touch=null;rustle(4,0.02);this.done('top',1);}}
  else if(s==='wind'){const a=this.ang(x,y,cx,this.dy0(),0.8);let d=turnBy(h.a,a);h.a=a;if(Math.hypot(x-cx,y-this.dy0())<16)return;if(!this.dir){h.t0=(h.t0||0)+d;if(Math.abs(h.t0)<0.12)return;this.dir=h.t0>0?1:-1;this.w0=this.top0(a);d=0;}
   const o=this.wa;this.wa=clamp(this.wa+d*this.dir,0,TAU*3);if(Math.floor(o/0.8)<Math.floor(this.wa/0.8))Sound.tone(300+this.wa*14,0.04,'triangle',0.04,220);this.lay(y);if(this.wa>=TAU*2.78){this.touch=null;this.wa=TAU*3;for(let i=0;i<3;i++)this.bands[i]={a:0,b:1,v:this.bands[i]?this.bands[i].v:0};this.done('wind',1-this.bands.filter(b=>b.v).length*0.13);}}
  else if(s==='pull'){const o=this.pl;this.pl=clamp(h.p+(Math.max(0,x-h.x0)+Math.max(0,y-h.y0)*0.4)/84,0,1);if(Math.floor(o*7)<Math.floor(this.pl*7))Sound.tone(180+this.pl*260,0.05,'sawtooth',0.018,150+this.pl*260);if(this.pl>=1)this.tight(1);}};
 g.onUp=function(x,y,cancel){const h=this.touch;this.touch=null;if(!h||this.ph!=='wrap')return;const s=this.step;
  if(s==='fill'){this.settle=this.lev>LINE-0.17?0.45:0;if(!this.settle&&this.lev>0.12)this.say(SAY.more);}
  else if(s==='fold'||s==='top')this.settle=(s==='fold'?this.uT:this.qT)>0.72?0.6:0;else if(s==='pull')this.settle=this.pl>0.6?0.5:0;};
 g.tight=function(q){this.touch=null;Sound.tone(196,0.12,'triangle',0.12,130);Sound.tone(980,0.08,'square',0.025,null,0.05);this.done('pull',q);};
 /* winding: how far round from the back, in the way she goes; the front half of each turn lays one line of string */
 g.dy0=function(){return this.cy-BASE[this.d?this.d.kind:'neat']-4;};
 g.top0=function(a){let w=(this.dir>0?a+Math.PI/2:-a-Math.PI/2);while(w<0)w+=TAU;while(w>=TAU)w-=TAU;return w>Math.PI*1.4?w-TAU:w;};
 g.lay=function(fy){const w=this.w0+this.wa,k=clamp(Math.floor(w/TAU),0,2),f=clamp(((w-k*TAU)-Math.PI/2)/Math.PI,0,1);for(let i=0;i<k;i++)if(this.bands[i])this.bands[i].b=1;
  if(f>0||this.bands[k]){let b=this.bands[k];if(!b){const e=fy-this.dy0();b=this.bands[k]={a:this.wa<0.4?clamp((this.w0-Math.PI/2)/Math.PI,0,0.6):0,b:0,v:this.wa>1&&Math.abs(e)>34?(e>0)===(this.dir>0)?1:2:0};}b.b=Math.max(b.a,Math.min(1,f));}};
 g.riceY=function(){const h=20+80.4*Math.pow(Math.min(1,this.lev*15/12),0.85);return -(h-1)*0.788-(this.lev>LINE?(this.lev-LINE)*46:0);};

 /* ---------- keys: E on the work does the step (the runner's own gold outline shows it) ---------- */
 g.targets=function(){if(this.ph!=='wrap'||this.fin.busy()||'fold fill date top wind pull'.indexOf(this.step)<0||!this.step)return [];return [{id:'work',x:this.cx-110,y:this.cy-120,w:220,h:Math.min(160,this.H-this.cy+116)}];};
 g.pick=function(){this.keyed=true;this.play(0);};
 /* the finger that plays by itself */
 g.play=function(err){const f=this.fin,cx=this.cx,cy=this.cy,s=this.step,sl=err&&Math.random()<err,lo=this.H-9,pts=[];
  if(s==='fold'){const n=22,to=sl?rnd(3,3.4):3.95;for(let i=0;i<=n;i++){const a=0.06+to*i/n,r=210-120*Math.min(1,i/9);pts.push([cx+Math.cos(a)*r,Math.min(lo,cy-34+Math.sin(a)*r*0.62),0]);}f.go(pts,null,620);}
  else if(s==='fill'){const want=Math.max(0.02,LINE-this.lev+(sl?pick([-0.13,0.12,0.2]):rnd(-0.02,0.02)));f.go([[cx+40,cy-50,want/this.rate()+0.12]],null,900);}
  else if(s==='date')f.go([[cx+(sl?rnd(-36,36):rnd(-8,8)),cy+this.riceY()+(sl?rnd(-14,14):0),0.05]],null,900);
  else if(s==='top')f.go([[cx-20,cy-150,0.05],[cx-6,cy-90,0],[cx,cy-150+(sl?76:104),0]],null,420);
  else if(s==='wind'){const n=60,dy=this.dy0();for(let i=0;i<=n;i++){const a=-0.5+TAU*2.95*i/n;pts.push([cx+Math.cos(a)*98,Math.min(lo,dy+Math.sin(a)*(sl?66:50)+(sl?Math.cos(a)*24:0)),0]);}f.go(pts,null,900);}
  else if(s==='pull')f.go([[cx+92,cy-20,0.05],[cx+92+(sl?60:96),cy-10,0]],null,360);};
 g.rate=function(){return this.lv.rate*(1+0.12*this.round);};

 /* ---------- time ---------- */
 g.sparkle=function(x,y,n){for(let i=0;i<n;i++)this.rt.parts.push(new this.rt.FX.Px(x+rnd(-46,46),y+rnd(-24,24),rnd(-50,50),rnd(-80,-10),0.45,pick(['#ffe9a0','#fff8dc','#bedd8a','#ffc93c'])));};
 g.puff=function(x,y,n,big){for(let i=0;i<n;i++)this.puffs.push({x:x+rnd(-26,26),y:y+rnd(-4,4),v:rnd(12,24)*(big?1.7:1),r:rnd(5,9)*(big?1.4:1),t:0,l:rnd(1.6,2.6),p:rnd(0,6)});};
 g.update=function(dt){const rt=this.rt;this.st+=dt;this.t=(this.t||0)+dt;if(this.nod>0)this.nod-=dt;if(this.jig>0)this.jig-=dt;if(this.guide>0)this.guide-=dt;if(this.swing>0)this.swing=Math.max(0,this.swing-dt*0.45);
  if(this.talk&&!(rt.speaking>0.2&&this.talk.t<0.3)){this.talk.t-=dt;if(this.talk.t<=0)this.talk=null;}
  if(this.wantSay&&!this.talk&&!(rt.talkT>0)){const w=this.wantSay;this.wantSay=null;if(w===this.step&&!this.said[w]){this.said[w]=1;this.say(SAY[w],true);}}
  this.shown+=(this.score-this.shown)*Math.min(1,dt*9);
  for(const p of this.pops)p.t+=dt;this.pops=this.pops.filter(p=>p.t<1.5);
  /* steam, falling rice, people in the lane */
  this.steamT-=dt;if(this.steamT<=0&&this.puffs.length<60){this.steamT=0.16;this.puff(this.steamer.x,this.steamer.y-(this.lid>0?46:62),1,this.lid>0);}
  for(const p of this.puffs){p.t+=dt;p.y-=p.v*dt;p.x+=Math.sin(p.t*2+p.p)*8*dt;}this.puffs=this.puffs.filter(p=>p.t<p.l);
  for(const f of this.fall){f.vy+=520*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;if(f.y>f.to){f.n=(f.n||0)+1;f.y=f.to;f.vy*=-0.3;f.vx*=0.5;f.d=(f.d||0)+dt;}f.t+=dt;}this.fall=this.fall.filter(f=>f.t<(f.l||0.8));
  this.nextWalk-=dt;if(this.nextWalk<=0&&this.walkers.length<2&&!this.boat){this.nextWalk=rnd(4,8);const l=Math.random()<0.5;this.walkers.push({who:pick(['shlady1','shman1','shyi','shboy1','shwen','shman2'].filter(w=>w!==this.lastWalk&&!this.walkers.some(o=>o.who===w))),x:l?-60:700,y:0,v:(l?1:-1)*rnd(26,44)});this.lastWalk=this.walkers[this.walkers.length-1].who;}
  for(const w of this.walkers)w.x+=w.v*dt;this.walkers=this.walkers.filter(w=>w.x>-90&&w.x<730);
  if(this.boat){this.boat.x+=dt*86;if(!this.boat.said&&this.boat.x>-60){this.boat.said=1;this.say(SAY.boat,true);}if(Math.floor(this.boat.x/43)!==this.boat.b){this.boat.b=Math.floor(this.boat.x/43);Sound.tone(110,0.12,'sine',0.09,70);}if(this.boat.x>760)this.boat=null;}
  if(this.ph==='wait'){this.w-=dt;if(this.w<=0){const f=this.then;this.then=null;this.ph='wrap';f&&f();}}
  else if(this.ph==='steam')this.steaming(dt);
  else if(this.ph==='table'){this.w+=dt;if(this.all.length&&Math.random()<dt*7)this.puff(this.cx+rnd(-40,40),this.cy-34,1,true);if(this.w>2.8&&!this.over){this.over=true;const max=this.lv.n.reduce((a,b)=>a+b,0),ok=this.all.length>=max/2,k=this.score/(max*10);rt.funEnd({won:ok,score:ok?this.score:null,text:!ok?'Good try!':k>0.88?'Golden hands!':k>0.7?'Well wrapped!':'Dinner is ready!'});}}
  else if(this.ph==='wrap'&&this.d){this.zhou(dt);this.work(dt);
   if(!rt.isAuto()&&!this.touch&&!this.fin.busy()){this.idle+=dt;this.idleStep+=dt;if(this.idle>22){this.idle=0;this.quitting=true;this.endOfRound(0.1,true);return;}}}
  this.auto(dt);this.fin.step(dt);};
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(this.keyed){if(!f.busy())this.keyed=false;}else if(f.busy())f.stop();return;}
  if(f.busy()||this.ph!=='wrap'||!this.d||this.settle>0||'fold fill date top wind pull'.indexOf(this.step)<0||(this.step==='date'&&this.date))return;this.act+=dt;if(this.act<(this.first()?0.45:0.16))return;this.act=0;this.play(rt.err||0);};
 g.zhou=function(dt){if(this.hers.length>=this.need)return;const o=Math.floor(this.zt/this.zT*6);this.zt+=dt;const n=Math.floor(this.zt/this.zT*6);if(n!==o)this.nod=0.3;if(this.zt>=this.zT){this.zt=0;this.hers.push(1);Sound.tone(440,0.06,'triangle',0.03);}};
 g.work=function(dt){const s=this.step,k=Math.min(1,dt*18);
  this.u+=(this.uT-this.u)*k;this.q+=(this.qT-this.q)*k;
  if(this.settle>0){this.settle-=dt;if(this.settle<=0){if(s==='fill')this.pourEnd();else if(s==='fold')this.done('fold',0.35+(this.uT-0.72)*1.6),this.uT=1;else if(s==='top'){const q=this.qT;this.qT=Math.max(0.9,q);this.done('top',0.35+(q-0.72)*1.6);}else if(s==='pull')this.tight(0.3+(this.pl-0.6)*0.9);return;}}
  if(s==='new'){if(this.st>0.34)this.go('fold');}
  else if(s==='fold'){if(!this.touch&&!(this.settle>0)&&this.uT>0)this.uT=Math.max(0,this.uT-dt*0.35);}
  else if(s==='top'){if(!this.touch&&!(this.settle>0)&&this.qT>0)this.qT=Math.max(0,this.qT-dt*0.6);}
  else if(s==='pull'){if(!this.touch&&!(this.settle>0)&&this.pl>0)this.pl=Math.max(0,this.pl-dt*1.2);}
  else if(s==='fill'){const on=!!this.touch;this.arm=clamp((this.arm||0)+dt*(on?7:-5),0,1);if(on&&this.arm>=1){this.lev=Math.min(1,this.lev+dt*this.rate());if((this.pt=(this.pt||0)-dt)<=0){this.pt=0.045;Sound.tone(rnd(1800,3600),0.02,'triangle',0.012);}
    if(Math.random()<dt*30)this.fall.push({x:this.cx+rnd(-20,20),y:this.cy+this.riceY()-4,vx:rnd(-40,40),vy:rnd(-90,-30),to:this.cy+this.riceY()+rnd(-6,12),t:0,l:0.4});
    if(this.lev>0.86&&Math.random()<dt*50)this.fall.push({x:this.cx+pick([-1,1])*rnd(38,54),y:this.cy-76,vx:rnd(-30,30),vy:0,to:this.cy+rnd(-4,14),t:0,l:1.6});if(this.lev>=1){this.touch=null;this.pourEnd();}}}
  else if(s==='date'){if(this.date){this.date.t+=dt*3.6;if(this.date.t>=1&&!this.date.in){this.date.in=1;Sound.tone(240,0.1,'sine',0.12,120);for(let i=0;i<8;i++)this.fall.push({x:this.cx+this.date.x+rnd(-8,8),y:this.cy+this.riceY()+this.date.y,vx:rnd(-70,70),vy:rnd(-120,-50),to:this.cy+this.riceY()+rnd(-8,14),t:0,l:0.45});this.jig=0.3;}if(this.date.t>=1.5)this.done('date',this.date.q);}}
  else if(s==='flip'){if(!this.fl&&this.st>0.2){this.fl=1;rustle(3,0.02);}if(this.st>0.46){this.fl=0;Sound.place();this.jig=0.3;this.go('wind');}}
  else if(s==='show'){if(this.st>1.05&&this.st-dt<=1.05)Sound.pick();if(this.st>1.5){this.go('');this.hang();}}};
 g.pourEnd=function(){const e=Math.abs(this.lev-LINE),t=this.lv.tol;this.settle=0;this.done('fill',e<=t?1:clamp(1-(e-t)*4.6,0.25,0.84));};
 g.steaming=function(dt){this.w+=dt;const w=this.w;this.lid=w<1.35?clamp(w/0.3,0,1):clamp(1-(w-1.35)/0.2,0,1);if(w>1.55&&w-dt<=1.55){Sound.place();P.bell();this.puff(this.steamer.x,this.steamer.y-58,14,true);}
  this.hop.forEach((h,i)=>{const e=(w-0.3-i*0.09)/0.4;if(e>=1&&!h.in){h.in=1;Sound.tone(500+i*40,0.05,'triangle',0.05,300);}h.e=clamp(e,0,1);});
  if(w>2.15){this.lid=0;this.hop=[];if(this.round>=2||this.quitting){this.ph='table';this.w=0;this.d=null;this.step='';this.say(this.all.length?SAY.end:SAY.late,true);this.puff(this.cx,this.cy-30,16,true);if(this.all.length)Sound.right(6);}else this.startRound(this.ph='wrap');}};

 /* ---------- the picture ---------- */
 g.back=function(c){const v=this.rt.vw,im=[pic(A+'lane.png'),pic(A+'table.png'),pic(A+'bits.png')],key=[v.W,v.H,v.S,v.l,!!im[0],!!im[1],!!im[2]].join();if(!this._bg||this._bg.key!==key){const cv=document.createElement('canvas');cv.width=Math.ceil(v.W*v.S);cv.height=Math.ceil(v.H*v.S);const q=cv.getContext('2d');q.imageSmoothingEnabled=false;q.setTransform(v.S,0,0,v.S,Math.round(v.l*v.S),0);
   const wide=(p,y)=>{if(!p)return;for(const m of[-1,0,1]){q.save();q.translate(m*640+(m?640:0),y);if(m)q.scale(-1,1);q.drawImage(p,0,0);q.restore();}};R(q,-v.l-1,0,v.W+2,this.TE,'#22272c');wide(im[0],this.TE-250);this._lane=cv;
   const c2=document.createElement('canvas');c2.width=cv.width;c2.height=cv.height;const w2=c2.getContext('2d');w2.imageSmoothingEnabled=false;w2.setTransform(v.S,0,0,v.S,Math.round(v.l*v.S),0);{const p=im[1];if(p)for(const m of[-1,0,1]){w2.save();w2.translate(m*640+(m?640:0),this.TE);if(m)w2.scale(-1,1);w2.drawImage(p,0,0);w2.restore();}}
   cut(w2,'bits','stack',this.stack.x,this.stack.y);cut(w2,'bits','tray',this.cx,this.cy);cut(w2,'bits','reel',this.reel.x,this.reel.y);cut(w2,'bits','dish',this.dish.x,this.dish.y);cut(w2,'bits','steamer',this.steamer.x,this.steamer.y);cut(w2,'bits','basin',this.basin.x,this.basin.y);this._bg={cv,c2,key};}
  return this._bg;};
 const blit=(c,cv)=>{c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(cv,0,0);c.restore();};
 g.draw=function(c,t){const rt=this.rt,TE=this.TE,cx=this.cx,cy=this.cy,b=this.back(c);blit(c,b.cv);
  /* people going by, and once the dragon boat on its way to the river */
  for(const w of this.walkers){const f=P.walkFrame(w);P.sprite(c,w.who,w.x,TE+3,f.row,f.fr);}
  if(this.boat){const x=Math.round(this.boat.x),fr=Math.floor(this.boat.x/11)%4;['shman1','shman3','shman2','shman1'].forEach((w,i)=>P.sprite(c,w,x+30+i*50,TE+3,2,(fr+i)%4));const im=pic('assets/world/june-prop-dragonside.png');if(im)c.drawImage(im,x,TE-86-(fr%2));}
  /* Mrs Zhou on the other side of the table */
  const fh=Math.round(148+Math.min(90,(rt.vw.H-288)*0.55)),fw=Math.round(fh*189/400),fx=62-fw/2,hop=L.hopY(this.nod)*0.7;S.cover(c,FIG,Math.round(fx),Math.round(TE-fh*0.565-hop),fw,fh);
  blit(c,b.c2);this.bunchDraw(c,t);
  this.herWork(c);this.steamDraw(c,t);
  /* the scoop rests in the rice when it isn't pouring */
  if(!(this.step==='fill'&&this.arm>0))cut(c,'bits','scoop',this.basin.x+6,this.basin.y-32,{kx:-1,ky:1});
  if(this.ph==='table')this.heap(c,t);else if(this.d)this.workDraw(c,t);
  for(const f of this.fall){R(c,Math.round(f.x)-2,Math.round(f.y)-1,4,3,'#7d766c');R(c,Math.round(f.x)-1,Math.round(f.y)-1,3,2,'#fdfaf2');}
  if(this.d&&this.ph==='wrap')this.guideDraw(c,t);
  this.top(c);
  if(this.talk)S.beside(c,rt,{x:Math.round(62+fw*0.5+4),y:Math.max(42,TE-fh*0.5+4),lines:[{s:this.talk.s}],shown:true});
  for(const p of this.pops){const y=Math.max(40,p.y-Math.min(1,p.t*5)*14),w=textW(c,p.s,18,'J')+textW(c,p.p,22,'J')+30,k=p.t>1.2?(1.5-p.t)/0.3:1;c.globalAlpha=clamp(k,0,1);panel(c,p.x-w/2,y,w,28,p.c,{foot:p.c===GOLD?'#d99a1c':'#e2c48f'});text(c,p.s,p.x-w/2+11,y+13,18,INK,'left','J');text(c,p.p,p.x+w/2-11,y+13,22,'#8e1c22','right','J');c.globalAlpha=1;}
  this.fin.draw(c);};
 /* how many are done, and the points */
 g.top=function(c){const y=5+this.rt.vw.top,n=this.need||this.lv.n[0],r=Math.max(0,this.round),s=String(Math.round(this.shown));const w=20+n*25;wood(c,6,y,w,28);for(let i=0;i<n;i++){const d=this.bunch[i]||(this.ph==='steam'||this.ph==='table'?{kind:'neat'}:null),x=22+i*25,a=i<this.made;cut(c,'bits','m-'+(a&&d?d.kind:'neat'),x,y+16,{k:0.56,a:a?1:0.36});}
  const w2=textW(c,s,22,'J')+36;wood(c,w+12,y,w2,28);L.drawStar&&(()=>{c.save();c.translate(w+27,y+7);c.scale(0.5,0.5);L.drawStar(c,0,0,true);c.restore();})();text(c,s,w+12+w2-9,y+13.5,22,'#fff','right','J');
  const x3=w+w2+27;wood(c,x3-9,y,59,28);for(let i=0;i<3;i++){step(c,x3+i*15,y+8,11,11,INK);step(c,x3+1+i*15,y+9,9,9,i<r||this.ph==='table'?'#2f9e68':i===r?GOLD:'#5b3524');}};
 g.bunchDraw=function(c,t){const h=this.hook,sw=Math.sin(t*3.2)*(0.02+0.12*this.swing);R(c,h.x-1,0,3,h.y-4,'#4a2d16');R(c,h.x,0,1,h.y-4,'#d9b57c');R(c,h.x-5,h.y-6,11,7,INK);R(c,h.x-4,h.y-5,9,5,'#c0861a');R(c,h.x-4,h.y-5,9,2,'#faeb66');
  this.bunch.forEach((d,i)=>{const q=HANG[i%5],x=h.x+q[0]*Math.cos(sw)-q[1]*Math.sin(sw),y=h.y+q[1]*Math.cos(sw)+q[0]*Math.sin(sw);c.strokeStyle='#4a2d16';c.lineWidth=3;c.beginPath();c.moveTo(h.x,h.y);c.lineTo(x,y-10);c.stroke();c.strokeStyle='#e8cf9a';c.lineWidth=1;c.beginPath();c.moveTo(h.x,h.y);c.lineTo(x,y-10);c.stroke();});
  this.bunch.forEach((d,i)=>{const q=HANG[i%5],x=h.x+q[0]*Math.cos(sw)-q[1]*Math.sin(sw),y=h.y+q[1]*Math.cos(sw)+q[0]*Math.sin(sw);this.small(c,d,x,y);});};
 g.small=function(c,d,x,y,k){cut(c,'bits','m-'+d.kind,x,y,k?{k}:null);if(d.leak)cut(c,'bits','leak',x-9,y+12,{k:(k||1)*0.4});};
 g.herWork=function(c){this.hers.forEach((h,i)=>{const p=this.herAt(i);soft(c,p.x+3,p.y+14,19,6,0.3);cut(c,'bits','m-neat',p.x,p.y);});if(this.ph!=='wrap'||this.hers.length>=this.need)return;const e=this.zt/this.zT*6,i=Math.floor(e),z=this.zc,j=(e-i)<0.14?-3:0;if(i<4)cut(c,'bits','z'+i,z.x-(i===0?16:0),z.y+j);else{soft(c,z.x+3,z.y+2,20,6,0.3);cut(c,'bits',i===4?'m-raw':'m-neat',z.x,z.y-12+j);}};
 g.steamDraw=function(c,t){const s=this.steamer,l=this.lid;if(this.ph==='steam')for(const h of this.hop){if(h.e>=1)continue;const e=ease(h.e),x=h.x+(s.x-h.x)*e,y=h.y+(s.y-44-h.y)*e-Math.sin(e*3.1416)*40;cut(c,'bits','m-'+h.k,x,y);}
  cut(c,'bits','lid',s.x+l*26,s.y-47-l*26+(l?0:Math.round(Math.sin(t*22)*0.6)),l?{r:l*0.35}:null);
  for(const p of this.puffs){const a=Math.min(1,p.t*4)*(1-p.t/p.l)*0.42,r=p.r*(0.6+p.t*0.7);soft(c,Math.round(p.x),Math.round(p.y),r,r*0.8,a,'#fffaf0');}};
 g.workDraw=function(c,t){const cx=this.cx,cy=this.cy,s=this.step,d=this.d,jy=this.jig>0?Math.round(Math.sin(this.jig*42)*this.jig*9):0;
  if(s==='new'||s==='fold'){const e=s==='new'?1-ease(clamp(this.st/0.32,0,1)):0,i=clamp(Math.round(this.u*21),0,21);cut(c,'bits','cup',cx,cy);cut(c,'leaf','f'+i,cx-e*330,cy+e*20-Math.sin(e*3.14)*40);return;}
  const conic=s==='fill'||s==='date'||s==='top'||(s==='flip'&&this.st<0.22);
  if(conic){let y=cy+jy,o=null;cut(c,'bits','cup',cx,cy);if(s==='flip'){const e=this.st/0.22;y=cy-Math.sin(e*1.5708)*44;o={kx:1-e*0.25,ky:1+e*0.08};}
   const k=clamp(Math.round(this.q*12),0,12),r=clamp(Math.round(this.lev*15),0,15),put=(sh,n)=>cut(c,sh,n,cx,y,o);
   if(k<4)put('leaf','t'+k);put('leaf','cone');
   if(s==='fill'&&this.lev<LINE-0.02){for(let i=0;i<=26;i++){const a=Math.PI*(1+i/26);if(i%3===2)continue;const x=cx+Math.cos(a)*LINER,yy=y+LINEY+Math.sin(a)*29;R(c,Math.round(x)-2,Math.round(yy)-2,5,5,'#1c3a20');R(c,Math.round(x)-1,Math.round(yy)-1,4,3,i%3?'#ffd75e':'#fff6cc');}
     for(const m of[-1,1]){const x=Math.round(cx+m*(LINER+11+Math.sin(t*5)*1.5)),yy=Math.round(y+LINEY);for(let i=0;i<7;i++)R(c,x+m*i-(m<0?1:0),yy-i-1.5,2,2*i+3,INK);for(let i=1;i<6;i++)R(c,x+m*i-(m<0?1:0),yy-i+0.5,1.5,2*i-1,GOLD);}}
   if(this.lev>0.02)put('leaf','r'+r);
   if(this.date){const q=this.date;if(q.in)cut(c,'bits','datein',cx+q.x,y+this.riceY()+q.y-1);else{const e=Math.min(1,q.t),x0=this.dish.x,y0=this.dish.y-12,x=x0+(cx+q.x-x0)*e,yy=y0+(cy+this.riceY()+q.y-y0)*e-Math.sin(e*3.14)*50;cut(c,'bits','date',x,yy);}}
   if(k>=4)put('leaf','t'+k);
   if(s==='fill'&&this.arm>0){const e=ease(this.arm),x0=this.basin.x-4,y0=this.basin.y-32,x=x0+(cx+22-x0)*e,yy=y0+(cy-142-y0)*e-Math.sin(e*3.14)*18;if(e>=1){const to=cy+this.riceY();for(let i=0;i<34;i++){const f=((t*3.1+i*0.619)%1),px=cx+8-10*f+Math.sin(i*7.3)*(3+3*f),py=yy+4+(to-yy-4)*f*f*0.55+(to-yy-4)*f*0.45;R(c,Math.round(px)-1,Math.round(py)-1,3,5,'#8d867b');R(c,Math.round(px)-1,Math.round(py)-1,2,4,i%4?'#fdfaf2':'#e4ddd0');}}cut(c,'bits',e>0.4?'pour':'scoop',x,yy,e>0.4?null:{kx:-1,ky:1});}
   return;}
  /* the wrapped dumpling: string behind it, itself, the string in front */
  const cu=ease(clamp(s==='flip'?(this.st-0.2)/0.24:1,0,1));let y=cy-BASE[d.kind]+jy,x=cx,o={},k=1;cut(c,'bits','cup',cx+cu*(-122),cy-cu*26);
  if(s==='flip'){const e=clamp((this.st-0.22)/0.24,0,1);y-=Math.cos(e*1.5708)*44;o={kx:0.8+e*0.2,ky:1.08-e*0.08};}
  if(s==='pull'){const p=this.pl;x+=Math.round(p*5+(this.touch&&p>0.3?Math.sin(t*50)*p*1.2:0));o={kx:1-p*0.035,ky:1+p*0.02};}
  let mini=false;if(s==='show'&&this.st>1.05){const e=ease(clamp((this.st-1.05)/0.42,0,1)),q=HANG[this.bunch.length%5];x=cx+(this.hook.x+q[0]-cx)*e;y=y+(this.hook.y+q[1]-y)*e-Math.sin(e*3.14)*26;k=1-e*0.68;o={k};mini=e>0.72;if(mini){this.small(c,d,x,y);return;}}
  else if(s==='show'){const j=this.st;y-=Math.abs(Math.sin(Math.min(1,j/0.5)*Math.PI*2))*10*(1-Math.min(1,j/0.5));}
  if(k===1)soft(c,cx+10,cy+6,HALF[d.kind]*0.86,26,0.30);
  const f=this.endAt(t),back=f&&f.back;if(back)cord(c,f.x0,f.y0,f.x1,f.y1,f.sag);
  cut(c,'bits','d-'+d.kind,x,y,o);
  for(let i=0;i<3;i++){const b=this.bands[i];if(!b||b.b<=b.a)continue;const w=HALF[d.kind]+14,A0=this.dir>0?w-2*w*b.b:-w+2*w*b.a,B0=this.dir>0?w-2*w*b.a:-w+2*w*b.b,v=d.loose||(s==='pull'&&this.pl<0.45)?3:b.v;cut(c,'bits','s-'+d.kind+'-'+i+v,x,y,Object.assign({},o,b.a>0||b.b<1?{clip:[A0,B0]}:{}));}
  if(d.leak&&s==='show')cut(c,'bits','leak',x-34*k,y+38*k,{k});
  if(s==='show')this.knot(c,x+14*k,y+18*k,k);
  if(f&&!back)cord(c,f.x0,f.y0,f.x1,f.y1,f.sag);};
 /* a small bow where the string is tied */
 g.knot=function(c,x,y,k){if(k<0.6)return;x=Math.round(x);y=Math.round(y);cord(c,x,y,x-13,y-8,-3);cord(c,x,y,x+13,y-7,-3);cord(c,x-13,y-8,x-2,y+1,4);cord(c,x+13,y-7,x+2,y+1,4);cord(c,x,y,x-7,y+14,2);cord(c,x,y,x+9,y+13,2);R(c,x-3,y-3,7,7,'#4a2d16');R(c,x-2,y-2,5,5,'#f0d9a6');R(c,x-2,y-2,3,2,'#fff3d2');};
 /* the loose end of the string: from where it leaves the dumpling to her finger, or lying ready beside it */
 g.endAt=function(t){const s=this.step,d=this.d,cx=this.cx,cy=this.cy;if(s!=='wind'&&s!=='pull')return null;const dy=this.dy0(),h=HALF[d.kind];
  if(s==='pull'){const p=this.pl,x1=cx+104+p*84,y1=cy-14+p*4;return {x0:cx+h*0.72+p*4,y0:dy+8,x1,y1,sag:(1-p)*16};}
  const q=this.touch;if(!this.dir||!this.bands.length&&!q){const x1=q?q.x:cx+100,y1=q?q.y:cy-8+Math.sin(t*3)*2;return {x0:cx+h*0.7,y0:dy+12,x1,y1,sag:12,back:false};}
  const w=(this.w0+this.wa)%TAU,front=w>Math.PI/2&&w<Math.PI*1.5,f=(w-Math.PI/2)/Math.PI,a=q?q:{x:cx+(this.dir>0?1:-1)*Math.sin(w)*104,y:dy-Math.cos(w)*60};
  if(front){const x=clamp((this.dir>0?1:-1)*(h+14)*(1-2*f),-h*0.94,h*0.94),k=clamp(Math.floor((this.w0+this.wa)/TAU),0,2),cv=(AT.cv||{})[d.kind+k]||[],i=clamp((x+96)/16,0,11.99),n=Math.floor(i),e=i-n;return {x0:cx+x,y0:cy-BASE[d.kind]+(cv[n]||0)*(1-e)+(cv[n+1]||0)*e,x1:a.x,y1:a.y,sag:2};}
  return {x0:cx+(this.dir>0?1:-1)*Math.sin(w)*h*0.6,y0:dy-10,x1:a.x,y1:a.y,sag:2,back:true};};
 /* show the movement: always on the first dumpling, later only after a pause or the hint button */
 g.guideDraw=function(c,t){const rt=this.rt,s=this.step,cx=this.cx,cy=this.cy;if(rt.isAuto()||this.touch||this.fin.busy()||this.settle>0||this.st<0.25)return;if(!(this.first()||this.idleStep>3.2||this.guide>0))return;let pts=null;const lo=this.H-26;
  if(s==='fold'){pts=[];const a0=(this.uT||0)*3.7;for(let i=0;i<=26;i++){const a=a0+(3.85-a0)*i/26,r=215-115*Math.min(1,(a/3.85)*2.4);pts.push([cx+Math.cos(a)*r,Math.min(lo,cy-34+Math.sin(a)*r*0.62)]);}}
  else if(s==='top')pts=[[cx-26,cy-148],[cx-14,cy-116],[cx-6,cy-84],[cx-2,cy-46]];
  else if(s==='wind'){pts=[];const dy=this.dy0();for(let i=0;i<=30;i++){const a=-0.1+TAU*i/30;pts.push([cx+Math.cos(a)*104,Math.min(lo,dy+Math.sin(a)*58)]);}}
  else if(s==='pull')pts=[[cx+104,cy-14],[cx+150,cy-12],[cx+196,cy-10]];
  if(pts){const n=pts.length-1,seg=[];let len=0;for(let i=0;i<n;i++){const l=Math.hypot(pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1]);seg.push(l);len+=l;}
   const at=d=>{for(let i=0;i<n;i++){if(d<=seg[i]||i===n-1){const e=seg[i]?Math.min(1,d/seg[i]):0;return [pts[i][0]+(pts[i+1][0]-pts[i][0])*e,pts[i][1]+(pts[i+1][1]-pts[i][1])*e];}d-=seg[i];}return pts[n];};
   for(let d=0;d<len-10;d+=13){const p=at((d+t*26%13));step(c,p[0]-4,p[1]-4,8,8,INK);step(c,p[0]-2.5,p[1]-2.5,5,5,GOLD);}
   const e=at(len),b=at(len-9),an=Math.atan2(e[1]-b[1],e[0]-b[0]);c.save();c.translate(e[0],e[1]);c.rotate(an);c.fillStyle=INK;c.beginPath();c.moveTo(13,0);c.lineTo(-8,-13);c.lineTo(-8,13);c.fill();c.fillStyle=GOLD;c.beginPath();c.moveTo(9,0);c.lineTo(-5,-8.5);c.lineTo(-5,8.5);c.fill();c.restore();
   const k=(t*0.55)%1.25,p=at(Math.min(1,ease(Math.min(1,k)))*len);S.hand(c,p[0],p[1],k<1);return;}
  if(s==='fill'){const k=(t*0.5)%1,on=k<0.72,x=cx+98,y=cy-52;if(on)S.dial(c,x,y,17,k/0.72);S.hand(c,x,y,on);}
  else if(s==='date'&&!this.date){const y=cy+this.riceY(),k=(t*1.4)%1;S.ring(c,cx,y,12,t);S.hand(c,cx+2,y+4,k<0.4);}};
 /* the end: everything they made, on the tray, steaming */
 g.heap=function(c,t){const n=this.all.length,cx=this.cx,cy=this.cy,e=Math.min(1,this.w/0.5),rows=[[5,0],[4,-19],[3,-38],[2,-56],[1,-73]],k=[];let i=0;const tot=Math.min(15,Math.max(n,1)+(n?6:0));for(const r of rows){for(let j=0;j<r[0]&&i<tot;j++,i++)k.push([cx+(j-(Math.min(r[0],tot-i+j)-1)/2)*38,cy+14+r[1]]);}
  if(!n)return;soft(c,cx+6,cy+28,96,20,0.3);k.forEach((p,m)=>{const d=this.all[m]||{kind:'neat'},f=clamp(e*1.8-m*0.05,0,1);if(f<=0)return;this.small(c,d,p[0],p[1]-(1-ease(f))*46);});};
 /* the result, in the same wood and paper as the other full-screen games (parts.js), on the runner's 320x180 card and buttons */
 g.resultCard=function(c,rt){const r=rt.res||rt.makeResult(false),k=L.keysHints(),b=rt.resultButtons(),n=this.all.length,lit=Math.sin(rt.t*4)>0.6&&rt.stateT>=0.8;wood(c,37,3,246,176);panel(c,42,24,236,150,P.CREAM,{flat:1});text(c,r.text||'Well done!',160,14.5,16,'#ffe08a','center','J');
  const gap=Math.min(26,214/Math.max(1,n));this.all.forEach((d,i)=>{const e=clamp(rt.stateT*5-i*0.6,0,1);if(e>0)this.small(c,d,160+(i-(n-1)/2)*gap,48-(1-e)*10,0.56);});if(!r.won)text(c,n?'The steamer is only half full. Wrap some more?':'No dumplings yet. Shall we try again?',160,n?84:70,11,INK,'center');
  if(r.points!=null&&r.won)text(c,r.points+(r.points===1?' point':' points'),160,75,22,'#8a3a1c','center','J');if(r.best!=null)text(c,'Best: '+r.best,160,94,10,'#6b5a45','center');
  if(r.won&&rt.stateT>0.7){const s=r.newBest?'NEW BEST!':'Stamp collected',w=textW(c,s,15,'J')+16,z=1+Math.max(0,0.95-rt.stateT)*1.6;c.save();c.translate(160,116);c.rotate(-0.09);c.scale(z,z);R(c,-w/2,-10,w,20,'#c23a2e');R(c,-w/2+2,-8,w-4,16,P.CREAM);text(c,s,0,0,15,'#c23a2e','center','J');c.restore();}
  if(r.coins){P.coin(c,144,134);text(c,'+'+r.coins,160,140,16,'#8a5a32','left','J');}
  [[b.again,'Again',0],[b.go,'Go on',1]].forEach(([q,s,m])=>{panel(c,q.x,q.y,q.w,q.h,m?(lit?'#3aa587':P.TEAL):P.CREAM,m?{lip:'#8fdcc0',foot:'#1c5c49'}:{});text(c,s,q.x+q.w/2,q.y+q.h/2-0.8,m?14:11,m?'#fff':INK,'center',m?'J':0);if(k&&rt.resultSel===m){c.strokeStyle=GOLD;c.lineWidth=2;c.strokeRect(q.x-2,q.y-2,q.w+4,q.h+4);c.lineWidth=1;}});};
 /* every line she can say, for the voice builder (tools/minigame-lines.js) */
 g.allLines=function(){const out=[];Object.keys(SAY).forEach(k=>[].concat(SAY[k]).forEach(s=>out.push([V,s])));return out;};
 return g;
});
})();
