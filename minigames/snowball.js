/* EnglishTown fun break: Snowball Fight (December, the school playground; the job "dec-snowball" with Bo, the boy from the school).
   No English to learn, pure play: three rounds of about 20 seconds, best score, a stamp, at most 2 coins.
   One finger: hold = she stands up behind her snow wall and aims (the ring floats above the finger), let go = throw and duck. The longer
     she holds, the bigger the ball: it bursts wider and knocks more off a wall, but she is standing up all that time. Pulling the finger
     down behind her own wall hides her and keeps the ball. A quick tap throws a small one at that spot.
   Every ball at her is thrown at a ring she can see on her wall about a second before; hiding behind a whole piece of wall is always safe,
     and she crawls to a whole piece by herself, so every hit could have been avoided. Hit = a scarf flies off. Three scarves, and she
     ends up as a snowman (losing is the funniest end). Hiding for long: somebody sneaks round with an armful of snow.
   The other side: Mr Kwok (who started it) throws curved ones; Sophie quick ones; Eric talks and stands up too long; Auntie Fong slow, huge
     ones; Coco from round 2; Lao Si once she is in town (day 24). They duck, get covered, laugh and come back. Walls crumble.
   One surprise a round: Miss Chen, their boss, comes out (everybody freezes and smiles: hit them now); Grandpa Lau walks through, and Mr Kwok
     hides behind him; a giant snowball rolls at her wall. At the end the town cat walks in, and everybody stops.
   Levels: how fast they throw, how often they duck, and how many points win (4, 7, 10).
   Needs minigames.js, parts.js, stage.js and fun.js. Plain script, offline. */
(function(global){
'use strict';
if(!global.MiniGames||!MiniGames.stage||!MiniGames.fun)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,Sound,pic}=L,{R,step,text,textW,panel,wood,INK,GOLD}=P;
const W='assets/world/',C='assets/characters/',BACK=W+'bg-dec-playground.png',FRONT=W+'bg-dec-playground-front.png',BODY=W+'prop-dec-snowman-body.png',BUCKET=W+'prop-dec-snowman-hat-bucket.png',SCARF=['red','blue','green'].map(q=>W+'prop-dec-snowman-scarf-'+q+'.png');
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,rnd=(a,b)=>a+Math.random()*(b-a),ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k);},near=(v,to,s)=>v<to?Math.min(to,v+s):Math.max(to,v-s),hash=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s);};

/* ---------- the two walls, on the painting: x, width, the rows of the picture, how many pieces ---------- */
const THEM={x:176,w:294,y0:182,y1:223,n:8},HER={x:96,w:452,y0:286,y1:342,n:9};
/* ---------- who is who: sheet, voice, height of the head row, how much shows, and how they play ---------- */
const WHO={
 kwok:{spr:'kwok-winter',h0:3,show:60,curve:1,fast:1,duck:0.9,f:210},
 sophie:{spr:'sophie-winter',h0:3,show:58,fast:1.18,duck:1.2,f:420},
 eric:{spr:'eric-winter',h0:3,show:62,fast:0.95,duck:0.35,stay:1.5,f:190},
 fong:{spr:'fong-winter',h0:7,show:52,fast:0.72,duck:0.5,big:1,f:330},
 coco:{spr:'coco-winter',h0:3,show:58,fast:1.12,duck:1,f:460},
 laosi:{spr:'lao-si-winter',h0:7,show:46,fast:1.25,duck:1.5,f:520},
 chen:{spr:'chen-winter',h0:3,show:60,fast:1.1,duck:0.8,f:380}};
const SAY={
 bo:{start:'Stand up, throw, and get down again!',r2:'Our wall is broken! Quick, more snow!',r3:'Here they all come! Throw everything!',good:['Nice one!','Again! Again!','Right in the face!'],three:'Three in a row!',hurt:['Your scarf! Get down, get down!','They got you! Hide!'],last:"That's your last scarf! Be careful!",big:'Hold it longer, and you get a bigger ball.',hide:'Pull it down to hide. You keep your ball.',lau:"Don't hit Grandpa Lau! He's only walking.",giant:'What is THAT? Throw at it! Throw at it!',freeze:"They can't move now! Throw!",sneak:"Somebody's coming! Stand up!",cat:'Stop! Everybody stop! The cat!',won:'The cat won.',lost:'Chloe? Is that you in there?',mid:'You hit it in the air!',broke:'Yes! It broke!'},
 kwok:{taunt:['Missed me!','Too slow!','Is that all?'],hit:['My hair! My beautiful hair!',"Ah! It's in my coat!",'Okay. That was good.'],got:["Sorry! ...No, I'm not.",'That one was free!'],old:"You can't hit me here! Ha ha!",chen:'Nothing, Miss Chen!',who:'So, who won?',more:'One more!',lost:"That's the best snowman in town!",lau:'Uh-oh.'},
 sophie:{taunt:["I'm not behind here!"],hit:["It's so cold!",'Ha! Good one!'],got:['Got you! I can tell everybody!']},
 eric:{taunt:['I have a plan. Everybody, listen!'],hit:['Wait, I was still talking!','Can we talk about this?'],got:['It worked! My plan worked!']},
 fong:{taunt:['This is a big one!'],hit:['My soup is warmer than this!','Who taught you that? ...I did!'],got:['Eat more! You were too slow!']},
 coco:{taunt:['One snowball, coming up!'],hit:['Oh! Cold, cold, cold!'],got:['One free snowball for you!']},
 laosi:{taunt:["You can't see me!"],hit:['Again! Again!'],got:['I got her! I got her!']},
 chen:{look:'What is going on here?',play:"Then I'm playing too!",hers:"Chloe! Okay. Now I'm playing too.",taunt:["Don't be late, Chloe!"],hit:["I'm still your boss!"],got:['That was for Monday!']},
 lau:{walk:"Good morning. Don't stop for me.",who:'Who... threw... that?',done:"I'm old. But I never miss."}};
const VOICE={bo:'kid1'};
/* ---------- the pictures made here: a snowball of any size, and a person covered in snow ---------- */
const SN=['#fbfcfe','#e7edf2','#c8e0f2','#a9c9d9','#6e96ac'],balls={},snowy={};
function ball(c,x,y,r,rot){const q=Math.max(2,Math.round(r)||2),px=q>18?2:1,key=q;let cv=balls[key];
 if(!cv){const n=Math.ceil(q/px)*2+3,m=(n-1)/2,rr=q/px;cv=balls[key]=document.createElement('canvas');cv.width=cv.height=n;cv._p=px;const b=cv.getContext('2d');
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const dx=i-m,dy=j-m,d=Math.hypot(dx,dy),E=rr*(1+0.03*Math.sin(Math.atan2(dy,dx)*5+q));if(d>E)continue;const u=d/E,z=Math.sqrt(Math.max(0,1-u*u)),l=(-dx*0.5-dy*0.72)/E+z*0.42+((i+j)&1)*0.07+(q>18&&hash(i>>1,j>>1)>0.9?-0.3:0);b.fillStyle=SN[d>E-1?4:l>0.6?0:l>0.12?1:l>-0.34?2:3];b.fillRect(i,j,1,1);}}
 const w=cv.width*cv._p;if(rot){c.save();c.translate(x,y);c.rotate(Math.round(rot*8)/8);c.drawImage(cv,-w/2,-w/2,w,w);c.restore();}else c.drawImage(cv,Math.round(x-w/2),Math.round(y-w/2),w,w);}
function heap(c,x,y,w,h){if(!balls[26])ball(c,-999,-999,26);c.drawImage(balls[26],x-w/2,y-h,w,h);}
/* one frame of a sheet with snow on it: only the rows of the head and the shoulders, thick on top */
function snowed(spr,row,h0){const k=spr+row;if(snowy[k])return snowy[k];const im=pic(C+'char-'+spr+'-walk.png');if(!im)return null;const cv=document.createElement('canvas');cv.width=48;cv.height=64;const b=cv.getContext('2d');b.drawImage(im,0,row*64,48,64,0,0,48,64);b.globalCompositeOperation='source-atop';
 for(let y=h0;y<h0+34;y++)for(let x=8;x<42;x++){const d=(y-h0)/34,v=hash(x>>1,(y>>1)+row*9);if(v>d*1.15+(d<0.16?-0.4:row===3?0.05:d<0.5?0.32:0.1)){b.fillStyle=v>0.86?SN[2]:SN[v>0.6?1:0];b.fillRect(x,y,1,1);}}
 return snowy[k]=cv;}
function fig(c,spr,x,foot,k,o){o=o||{};const im=o.snow?snowed(spr,o.row||0,o.h0||3):pic(C+'char-'+spr+(o.talk?'-talk':'-walk')+'.png');if(!im)return;const sx=o.snow?0:(o.talk?48*(2+Math.floor((o.t||0)*7)%2):(o.fr||0)*48),sy=o.snow?0:(o.talk?0:(o.row||0)*64),rows=o.rows||64;
 if(o.lean){c.save();c.translate(x,foot);c.rotate(o.lean);c.drawImage(im,sx,sy,48,rows,-24*k,-63*k,48*k,rows*k);c.restore();}else c.drawImage(im,sx,sy,48,rows,Math.round(x-24*k),Math.round(foot-63*k),48*k,rows*k);}
/* a soft "pff" of snow */
function pff(vol,f,len){const a=Sound.ctx;if(!a||(global.Snd&&global.Snd.muted))return;try{const n=Math.floor(a.sampleRate*len),bf=a.createBuffer(1,n,a.sampleRate),d=bf.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.4);const s=a.createBufferSource(),q=a.createBiquadFilter(),g=a.createGain();s.buffer=bf;q.type='bandpass';q.frequency.value=f;q.Q.value=0.6;g.gain.value=vol;s.connect(q);q.connect(g);g.connect(a.destination);s.start();}catch(e){}}
const laugh=f=>{for(let i=0;i<3;i++)Sound.tone(f*(1.12-i*0.07),0.07,'triangle',0.035,f*0.8,0.18+i*0.11);};
const buzz=n=>{try{if(global.navigator&&navigator.vibrate)navigator.vibrate(n);}catch(e){}};
const TUNE=[[0,392],[1,0],[2,494],[3,392],[4,587],[5,494],[6,440],[7,0],[8,349],[9,0],[10,440],[11,349],[12,523],[13,440],[14,392],[15,0]];

MiniGames.titles.snowball='Snowball Fight';
MiniGames.register('snowball',function(){
 const g={view:{minH:288},voice:'kid1',controls:'tap',hearHint:false,hintKey:false,cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:'SNOWBALL FIGHT',card:{host:'Bo',face:C+'face-bo-kid.png',goal:'Hold to stand up and aim. Let go to throw, and hide again!'}};
 g.makeWords=function(list,ctx,opts){this.level=clamp((opts&&opts.level)|0||1,1,3);return [];};
 const day=()=>{try{const s=global.ET&&ET.S&&ET.S();return s&&global.Levels&&Levels.live&&Levels.live()===12?+s.day||1:24;}catch(e){return 24;}};
 const cat=()=>{try{return DATA.LEVEL.costume.companion||'companion';}catch(e){return 'companion';}};
 g.init=function(rt){
  this.rt=rt;MiniGames.fun(rt,this,{unit:n=>n+(n===1?' point':' points')});const pr=Object.getPrototypeOf(rt),me=this;rt.drawView=function(){const o=P.hud;P.hud=(c,r)=>me.hud(c,r,o);try{pr.drawView.call(this);}finally{P.hud=o;}};rt.drawResult=c=>me.result(c);rt.plan=()=>({n:3,done:me.wave,open:0});
  this.cat=cat();S.preload([BACK,FRONT,BODY,BUCKET,W+'prop-dec-snowman-twig-l.png',W+'prop-dec-snowman-twig-r.png',W+'prop-dec-snowman-coal.png'].concat(SCARF,S.hostPics('cx-her'),S.hostPics('lao-wu-friend'),S.hostPics('lau-winter'),S.hostPics(this.cat)));for(const k in WHO)S.preload(S.hostPics(WHO[k].spr));
  this.goal=[4,7,10][this.level-1];this.quick=[1,1.14,1.28][this.level-1];this.pts=0;this.hits=0;this.streak=0;this.scarf=3;this.wave=0;this.st='intro';this.t0=0;this.throws=0;
  this.order=(rt.round|0)%2?['lau','chen','giant']:['chen','lau','giant'];
  this.wt=[0,1].map(i=>{const q=i?HER:THEM,o=[];for(let j=0;j<q.n;j++)o.push({hp:3,v:1});return o;});
  this.her={x:300,up:0,want:false,s:0,inv:0,fr:0,lean:0,snow:0,toss:0};this.bo={x:170,up:0,t:1.5,st:'down',snow:0};
  this.hold=null;this.fire=null;this.mine=[];this.theirs=[];this.bits=[];this.flo=[];this.lens=[];this.talk=null;this.gap=0;this.said={};this.freeze=0;this.idle=0;this.extra=null;this.stop=0;this.tip='aim';this.tipT=0;this.ban=null;this.shot=null;this.beat=0;this.note=0;this.over=false;this.white=0;this.shoot=0;
  this.men=[];['kwok','sophie','eric'].forEach(k=>this.join(k));
  this.fin=new S.Finger(this);this.fin.x=330;this.fin.y=250;this.aT=1.2;this.flakes=[];for(let i=0;i<90;i++)this.flakes.push([rnd(-120,760),rnd(0,480),rnd(16,44),rnd(0,6),i%4?2:3]);if(rt.vw)this.onView(rt.vw);};
 g.join=function(k){if(this.men.some(m=>m.k===k))return;const w=WHO[k];this.men.push({k,w,x:rnd(212,434),to:0,up:0,st:'down',t:rnd(0.4,1.6),bob:rnd(0,6),snow:0,lean:0,hits:0});};
 g.begin=function(){this.speak('bo',SAY.bo.start,2.3);};
 g.onView=function(v){this.dy=S.shift(this.rt,64);this.h=v.H-(v.bot||0);};
 g.onHear=g.onHint=function(){this.speak('bo',this.throws%2?SAY.bo.hide:SAY.bo.big,2.6);};
 g.onAct=function(){if(this.st!=='fight'||this.fire)return;const m=this.target();if(m)this.fire={x:m.x,y:m.y,s:0.6};};
 g.onDir=function(d){if(this.st==='fight'&&(d==='left'||d==='right'))this.her.x=clamp(this.her.x+(d==='left'?-40:40),120,530);};

 /* ================= talking: one bubble at a time ================= */
 g.speak=function(k,s,len,force){if(Array.isArray(s))s=pick(s);if(this.talk&&!force&&this.talk.t>0.5)return;this.talk={k,s,t:len||clamp(1+s.length*0.045,1.5,3)};this.gap=1.1;S.speak(this.rt,[[VOICE[k]||k,s]]);};
 g.chat=function(k,q,odds){if(this.gap>0||this.talk||Math.random()>(odds==null?1:odds))return;const s=SAY[k]&&SAY[k][q];if(s)this.speak(k,s);};
 g.once=function(q,force){if(this.said[q])return;this.said[q]=1;this.speak('bo',SAY.bo[q],0,force);};

 /* ================= walls ================= */
 g.piece=(q,x)=>clamp(Math.floor((x-q.x)/q.w*q.n),0,q.n-1);
 g.top=function(i,x){const q=i?HER:THEM,p=this.wt[i][this.piece(q,x)],full=q.y1-q.y0-3;return q.y1-full*(0.12+0.88*p.v)+2;};
 g.chip=function(i,x,n){const q=i?HER:THEM,j=this.piece(q,x),p=this.wt[i][j];if(p.hp<=0)return false;const a=p.hp;p.hp=Math.max(0,p.hp-n);const cx=q.x+(j+0.5)*q.w/q.n,cy=this.top(i,x);
  for(let k=0;k<4+n*4;k++)this.bits.push({x:cx+rnd(-16,16),y:cy+rnd(0,18),vx:rnd(-70,70),vy:rnd(-150,-30),g:420,t:0,l:rnd(0.5,0.9),z:i?rnd(5,9):rnd(3,6),c:pick([SN[0],SN[1],SN[2],SN[3]]),fl:i?342:224});if(a>0&&p.hp<=0){Sound.tone(180,0.16,'triangle',0.07,90);pff(0.2,500,0.3);}return true;};
 g.whole=function(){let best=null,bd=1e9;this.wt[1].forEach((p,j)=>{const x=HER.x+(j+0.5)*HER.w/HER.n;if(p.hp>0&&x>118&&x<532){const d=Math.abs(x-this.her.x);if(d<bd){bd=d;best=x;}}});return best;};

 /* ================= her finger ================= */
 g.off=function(){return S.holdY()*1.15;};
 g.aimAt=function(){const h=this.hold;return h?{x:h.ax,y:h.ay}:null;};
 g.onDown=function(x,y){this.idle=0;y+=this.dy;if(this.st==='cat'||this.st==='lost'||this.st==='group')return true;if(this.her.inv>0.7)return true;this.hold={x,y,t:0,ax:x,ay:y,x0:x,y0:y};Sound.tone(300,0.05,'triangle',0.03,420);return true;};
 g.onMove=function(x,y){const h=this.hold;this.idle=0;if(!h)return;h.x=x;h.y=y+this.dy;};
 g.onUp=function(x,y,cancel){const h=this.hold;this.hold=null;this.idle=0;if(!h||cancel||this.st!=='fight'&&this.st!=='rest'&&this.st!=='intro')return;
  if(h.t<0.17&&Math.hypot(h.x-h.x0,h.y-h.y0)<14){if(h.y0>HER.y0+4)return;this.fire={x:h.x0,y:h.y0,s:0.12};return;}
  if(h.low)return;this.fire={x:h.ax,y:h.ay,s:this.her.s};};
 /* anybody the ring is over: for the pull and the gold ring */
 g.marks=function(){const o=[];for(const m of this.men){if(m.out)continue;if(m.st==='hit'||m.up<0.45)continue;o.push({x:m.x,y:this.head(m)+24,m});}
  const e=this.extra;if(e){if(e.k==='giant'&&!e.done)o.push({x:e.x,y:e.y-e.r,big:e.r});if(e.k==='sneak'&&!e.back)o.push({x:e.x,y:e.y-52*e.z});if(e.k==='lau'&&e.st==='walk')o.push({x:e.x+27,y:this.lauY()-66});if(e.k==='chen'&&e.st==='look')o.push({x:e.x,y:120});}return o;};
 g.target=function(){const q=this.marks(),w=o=>o.big?0:o.m?1+Math.abs(o.x-this.her.x)/900:0.5;return q.sort((a,b)=>w(a)-w(b))[0]||null;};
 g.launch=function(f){const s=f.s,h=this.her;this.throws++;h.toss=0.16;h.s=0;this.mine.push({x0:h.x+24,y0:this.herTop()+6,x:h.x+24,y:this.herTop()+6,r:8+8*s,tx:f.x,ty:f.y,t:0,T:0.34+0.1*s,s,r0:8+8*s,r1:4+5*s,rot:rnd(0,6)});Sound.tone(420+s*-120,0.13,'sine',0.05,1100-s*300);pff(0.08,1400,0.12);if(this.tip==='aim'&&this.throws>1)this.tip=null;};
 g.herTop=function(){const h=this.her;return 356-120+(1-h.up)*56;};
 g.head=function(m){return mix(THEM.y0-3,THEM.y0-m.w.show,m.up)+Math.sin(this.rt.t*5+m.bob)*(m.up>0.8?1:0);};
 g.lauY=()=>252;

 /* ================= snow that flies ================= */
 g.burst=function(x,y,n,v,z){for(let i=0;i<n;i++){const a=rnd(0,6.28),q=rnd(0.25,1)*v;this.bits.push({x:x+Math.cos(a)*4,y:y+Math.sin(a)*4,vx:Math.cos(a)*q,vy:Math.sin(a)*q-v*0.35,g:v*2.4,t:0,l:rnd(0.3,0.75),z:rnd(2,z||6),c:SN[i%5===4?3:i%3]});}this.bits.push({ring:1,x,y,t:0,l:0.22,z:10+n*0.8});if(this.bits.length>260)this.bits.splice(0,this.bits.length-260);};
 g.float=function(s,x,y,col,z){this.flo.push({s,x:clamp(x,40,600),y,t:0,col:col||'#ffe08a',z:z||24});};
 g.splat=function(x,y,r){const o=[];for(let i=0;i<7;i++){const a=rnd(0,6.28),d=rnd(0.3,1)*r;o.push([Math.cos(a)*d,Math.sin(a)*d*0.9,rnd(0.25,0.6)*r]);}this.lens.push({x,y,r,o,t:0,l:rnd(1,1.5),v:0});if(this.lens.length>9)this.lens.shift();};
 g.score=function(n,x,y){this.pts+=n;this.hits++;this.streak++;this.float('+'+n,x,y,n>1?'#ffb347':'#ffe08a',n>1?32:26);Sound.right(Math.min(this.streak,7));this.stop=0.05;buzz(14);
  if(this.streak%3===0){this.float(this.streak+' in a row!',x,y+22,'#ffffff',18);this.once('three');}};

 /* ================= hits ================= */
 g.hitMan=function(m,x,y,s,n){m.st='hit';m.t=1.15;m.snow=5;m.lean=(m.x<x?-1:1)*rnd(0.12,0.26);m.hits++;this.burst(m.x,this.head(m)+22,16+Math.round(s*14),130+s*70,7);pff(0.28,900,0.28);Sound.tone(190,0.1,'sine',0.1,80);laugh(m.w.f);if(n)this.score(n,m.x,this.head(m)-4);if(this.freeze<=0)this.chat(m.k,'hit',0.75);};
 g.land=function(b){const x=b.tx,y=b.ty,s=b.s,rad=13+15*s,e=this.extra;let hit=0;
  if(e&&e.k==='giant'&&!e.done&&Math.hypot(x-e.x,y-(e.y-e.r))<e.r+rad*0.5){e.hp-=0.7+1.4*s;e.z=Math.max(0,e.z-0.035);e.kick=0.2;this.burst(x,y,14,150,9);pff(0.3,600,0.3);Sound.tone(120,0.15,'sine',0.12,60);this.stop=0.05;buzz(20);if(e.hp<=0){this.score(3,e.x,e.y-e.r*2);this.breakGiant(false);}else this.float(['Crack!','Again!','More!'][Math.floor(Math.random()*3)],x,y-14,'#fff',18);return;}
  if(e&&e.k==='sneak'&&!e.back&&Math.abs(x-e.x)<22+rad*0.5&&y>e.y-118*e.z*0.8&&y<e.y+14){e.back=1;e.m.snow=5;this.burst(e.x,e.y-70,24,170,8);pff(0.3,900,0.3);laugh(e.m.w.f);this.score(2,e.x,e.y-110);this.chat(e.m.k,'hit',1);return;}
  if(e&&e.k==='lau'&&e.st==='walk'){const Y=this.lauY();if(y>Y-104&&y<Y+8){if(Math.abs(x-e.x)<15+rad*0.25){this.burst(e.x,Y-80,18,140,7);pff(0.3,800,0.3);e.snow=1;this.lauHit(true);return;}
    const k=this.man('kwok');if(k&&k.out&&e.near&&!e.kh&&Math.abs(x-e.x-27)<17+rad*0.4){e.kh=1;k.snow=5;this.burst(e.x+27,Y-76,20,150,7);pff(0.3,900,0.3);laugh(210);this.score(2,e.x+30,Y-104);this.speak('kwok',SAY.kwok.hit,0,true);e.t=Math.max(e.t,4.6);return;}}}
  if(e&&e.k==='chen'&&(e.st==='look')&&Math.abs(x-e.x)<20+rad*0.5&&y>70&&y<180){this.burst(e.x,100,20,150,7);pff(0.3,900,0.3);e.snow=1;this.score(2,e.x,76);this.chenJoins(true);return;}
  for(const m of this.men){if(m.out||m.st==='hit'&&this.freeze<=0)continue;const hd=this.head(m),lid=Math.min(this.top(0,m.x)+10,THEM.y1);if(m.up<0.3&&lid-hd<26)continue;if(Math.abs(x-m.x)<14+rad*0.55&&y>hd-9-rad*0.3&&y<lid+rad*0.35){this.hitMan(m,x,y,s,this.freeze>0?2:1);hit++;}}
  if(hit>1)this.float('Two at once!',x,y-40,'#ffffff',20);
  if(x>THEM.x&&x<THEM.x+THEM.w&&y>this.top(0,x)-10&&y<230){this.chip(0,x,hit?s:0.6+1.5*s);if(!hit){this.burst(x,Math.max(y,this.top(0,x)),10+Math.round(s*10),110+s*50,6);pff(0.2,1000,0.22);this.streak=0;if(this.wave>0)this.chat(pick(this.men.filter(m=>!m.out)).k,'taunt',0.22);}return;}
  if(!hit){this.burst(x,y,8+Math.round(s*8),90,5);pff(0.13,1200,0.2);this.streak=0;if(this.st==='fight'){const m=this.men.filter(q=>!q.out&&Math.abs(q.x-x)<60)[0];if(m)this.chat(m.k,'taunt',0.5);}}};
 g.gotHer=function(b){const h=this.her;if(h.inv>0||this.st!=='fight')return;this.scarf--;h.inv=1.7;h.snow=2.2;h.s=0;this.hold=null;this.fire=null;this.fin.stop();this.streak=0;this.stop=0.1;this.rt.shake(0.32);buzz(60);const y=this.herTop()+30;
  this.burst(h.x,y,34,220,9);pff(0.45,700,0.4);Sound.tone(150,0.2,'sine',0.16,60);Sound.tone(520,0.3,'triangle',0.05,200,0.08);for(let i=0;i<3;i++)this.splat(clamp(h.x+rnd(-150,150),60,580),rnd(80,240),rnd(16,34));
  this.fly={x:h.x,y,vx:rnd(-60,60),vy:-250,r:0,p:SCARF[this.scarf],t:0};
  if(this.scarf<=0){this.lose(b);return;}
  if(this.scarf===1)this.speak('bo',SAY.bo.last,2.2,true);else if(b&&b.k&&SAY[b.k]&&SAY[b.k].got&&Math.random()<0.7)this.speak(b.k,SAY[b.k].got,0,true);else this.speak('bo',SAY.bo.hurt,0,true);};
 g.resolve=function(b){const h=this.her,x=b.tx,close=Math.abs(x-h.x)<(b.big?32:24),wall=this.wt[1][this.piece(HER,x)],up=h.up>0.5;
  if(close&&up){this.gotHer(b);if(h.inv<1.6)this.burst(x,this.herTop()+20,12,120,6);return;}
  if(wall.hp>0){this.chip(1,x,b.big?2:1);this.burst(x,this.top(1,x)+4,b.big?26:14,b.big?190:130,b.big?9:7);pff(b.big?0.32:0.2,b.big?500:800,0.28);if(b.big)this.rt.shake(0.16);if(close&&h.inv<=0){this.float('Phew!',h.x,this.herTop()-6,'#d6ecff',18);}}
  else if(close)this.gotHer(b);else{this.burst(x,330,12,110,6);pff(0.16,900,0.2);}
  if(Math.abs(x-this.bo.x)<24&&this.bo.up>0.5){this.bo.snow=3;this.burst(this.bo.x,270,16,140,7);laugh(560);}};
 g.man=function(k){return this.men.find(m=>m.k===k);};

 /* ================= the surprises ================= */
 g.surprise=function(){const k=this.order[this.wave-1];this.done=true;
  if(k==='chen'){this.extra={k,st:'in',x:668+this.rt.vw.r,t:0};}
  else if(k==='lau'){this.extra={k,st:'walk',x:676+this.rt.vw.r,t:0,near:0};this.man('kwok').out=true;this.speak('bo',SAY.bo.lau,2.2,true);}
  else {const a=[this.man('eric'),this.man('sophie')];a.forEach(m=>{m.out=true;});this.extra={k,x:rnd(250,400),z:0,y:232,r:26,hp:4.6+this.level*0.7,rot:0,t:0,m:a,kick:0};this.speak('bo',SAY.bo.giant,2.2,true);Sound.tone(70,0.9,'sine',0.14,110);}};
 g.sneak=function(){const q=this.men.filter(m=>!m.out&&m.k!=='kwok');if(!q.length)return;const m=pick(q);m.out=true;this.extra={k:'sneak',m,x:m.x,y:232,z:0,t:0,sd:m.x<this.her.x?-1:1,x0:m.x};this.speak('bo',SAY.bo.sneak,1.8,true);};
 g.chenJoins=function(hers){const e=this.extra;e.st='throw';e.t=0;this.freeze=Math.min(this.freeze,0.6);this.speak('chen',hers?SAY.chen.hers:SAY.chen.play,1.7,true);};
 g.lauHit=function(hers){const e=this.extra;e.st='hit';e.t=0;e.hers=hers;this.freeze=2.6;this.speak('lau',SAY.lau.who,1.8,true);Sound.tone(220,0.5,'triangle',0.06,140);};
 g.breakGiant=function(crash){const e=this.extra;e.done=1;e.t=0;this.burst(e.x,e.y-e.r,70,crash?300:260,13);pff(0.6,450,0.6);Sound.bang();this.rt.shake(crash?0.5:0.3);buzz(crash?90:50);for(let i=0;i<2;i++)this.splat(clamp(e.x+rnd(-170,170),60,580),rnd(70,220),rnd(18,34));
  if(crash){for(let d=-1;d<=1;d++)this.chip(1,clamp(e.x+d*50,HER.x+4,HER.x+HER.w-4),3);if(this.her.up>0.5&&Math.abs(this.her.x-e.x)<74)this.gotHer({k:'eric'});else this.speak('eric',SAY.eric.got,0,true);}
  else this.speak('bo',SAY.bo.broke,1.6,true);e.m.forEach(m=>{m.snow=5;});};
 g.stepExtra=function(dt){const e=this.extra;if(!e)return;e.t+=dt;
  if(e.k==='chen'){
   if(e.st==='in'){e.x-=dt*96;if(e.x<=516){e.x=516;e.st='look';e.t=0;this.freeze=5.4;this.theirs.forEach(b=>{b.t=Math.max(b.t,b.T*0.2);});this.speak('chen',SAY.chen.look,1.5,true);}}
   else if(e.st==='look'){if(e.t>1.5&&!e.a){e.a=1;this.speak('bo',SAY.bo.freeze,1.6,true);}if(e.t>3.2&&!e.b){e.b=1;this.speak('kwok',SAY.kwok.chen,1.5,true);}if(e.t>5.2)this.chenJoins(false);}
   else if(e.st==='throw'){const k=this.man('kwok');if(e.t>0.9&&!e.a2){e.a2=1;this.pals=[{x0:e.x-14,y0:92,m:k,t:0,T:0.42,r:9}];pff(0.1,1300,0.14);}if(e.t>1.5){e.x-=dt*70;e.dn=(e.dn||0)+dt*60;if(e.dn>46){this.join('chen');const m=this.man('chen');m.x=clamp(e.x,210,436);m.t=1;this.extra=null;}}}}
  else if(e.k==='lau'){const k=this.man('kwok'),Y=this.lauY();
   if(e.st==='walk'){e.x-=dt*(e.x>560?90:33);if(e.x<600&&!e.a){e.a=1;this.speak('lau',SAY.lau.walk,2,true);}if(e.x<566&&!e.near){e.nk=(e.nk||0)+dt/0.7;if(e.nk>=1){e.near=1;e.t=0;this.speak('kwok',SAY.kwok.old,1.8,true);}}
    if(e.near){e.w=(e.w||1)-dt;if(e.w<0&&e.t<4.8){e.w=1.7/this.quick;this.toss(k,e.x+40,Y-80);}if(e.t>6){e.snow=1;this.burst(e.x,Y-86,16,130,7);pff(0.28,800,0.3);this.lauHit(false);}}}
   else if(e.st==='hit'){if(e.t>1.7&&!e.b){e.b=1;this.speak('kwok',SAY.kwok.lau,0.9,true);}if(e.t>2.5){e.st='big';e.t=0;}}
   else if(e.st==='big'){if(e.t>0.85&&!e.c){e.c=1;this.burst(e.x+30,Y-60,60,280,12);pff(0.6,500,0.5);Sound.bang();this.rt.shake(0.35);buzz(50);k.snow=9;e.kd=1;if(e.hers)this.score(3,e.x+36,Y-110);laugh(190);}if(e.t>1.5&&!e.d){e.d=1;this.speak('lau',SAY.lau.done,2.2,true);}if(e.t>2.2){e.st='go';e.t=0;}}
   else {e.x-=dt*60;if(e.t<1&&!e.f){e.f=1;k.out=false;k.x=clamp(e.x+30,210,436);k.st='down';k.t=1.4;k.up=0;}if(e.x<-40-this.rt.vw.l)this.extra=null;}}
  else if(e.k==='giant'){e.kick=Math.max(0,e.kick-dt);
   if(!e.done){if(!e.kick)e.z+=dt/(7.4/this.quick);e.rot+=dt*(1.6-e.z*0.5);e.x+=Math.sin(e.t*0.9)*dt*16;e.y=mix(234,322,e.z);e.r=mix(24,60,e.z)*(0.62+0.38*clamp(e.hp/5,0,1));e.rum=(e.rum||0)-dt;if(e.rum<0){e.rum=0.26;Sound.tone(60+e.z*30,0.2,'sine',0.08+e.z*0.08,44);}if(e.z>=1)this.breakGiant(true);}
   else if(e.t>0.9&&!e.b){e.b=1;}if(e.done&&e.t>1.9){e.m.forEach(m=>{m.out=false;m.x=clamp(m.x,210,436);m.st='down';m.t=0.9;m.up=0;});this.extra=null;}}
  else if(e.k==='sneak'){if(!e.back){e.z=Math.min(1,e.z+dt/3);const q=ease(e.z),tx=clamp(this.her.x+e.sd*46,60,590);e.x=mix(e.x0,tx,q)+Math.sin(q*3.14)*e.sd*70;e.y=mix(232,344,q);if(e.z>0.72&&this.her.up>0.6){e.back=1;this.float('Aah!',e.x,e.y-124,'#fff',20);Sound.tone(700,0.2,'triangle',0.05,1200);}else if(e.z>=1){e.back=1;this.gotHer({k:e.m.k});if(this.st==='fight'&&this.her.inv<1)this.her.inv=1;}}
   else{e.z-=dt/1.3;const q=ease(e.z);e.x=mix(e.x0,e.x,q>0.02?0.985:0);e.y=mix(232,344,q);if(e.z<=0){e.m.out=false;e.m.x=clamp(e.x,210,436);e.m.st='down';e.m.t=1;e.m.up=0;this.extra=null;this.hid=0;}}}};

 /* ================= the other side ================= */
 g.toss=function(m,x,y){const h=this.her,w=m.w,atBo=Math.random()<0.14&&Math.abs(this.bo.x-h.x)>50,T=Math.max(0.78,[1.42,1.24,1.08][this.wave-1||0]/this.quick/w.fast);this.theirs.push({k:m.k,x0:x,y0:y,x,y,tx:atBo?this.bo.x:clamp(h.x+rnd(-12,12),104,544),t:0,T,curve:w.curve?rnd(70,130)*(Math.random()<0.5?-1:1):rnd(-12,12),big:w.big,r:4,rot:rnd(0,6)});Sound.tone(880,0.12,'sine',0.035,420);};
 g.stepMen=function(dt){const busy=this.theirs.length+this.men.filter(m=>m.st==='wind').length,e=this.extra,conc=e&&(e.k==='giant'||e.k==='sneak')?1:e&&e.k==='chen'?0:Math.min(3,this.wave+(this.level>2?1:0));this.cool-=dt;
  for(const m of this.men){m.snow=Math.max(0,m.snow-dt);if(m.out)continue;const still=this.freeze>0||this.st==='cat'||this.st==='lost';
   if(m.st==='hit'){m.t-=dt;m.lean=near(m.lean,0,dt*(m.t<0.4?0.8:0.05));if(!still&&m.t<0.55)m.up=near(m.up,0,dt*3.4);if(m.t<=0){m.st='down';m.t=rnd(1.1,2.1)/this.quick;this.pickTo(m);}continue;}
   for(const q of this.men)if(q!==m&&!q.out&&Math.abs(q.x-m.x)<42){m.x=clamp(m.x+(m.x>q.x||m.x===q.x&&m.k>q.k?1:-1)*dt*46,210,436);}
   m.lean=near(m.lean,0,dt*1.5);if(still){m.st='still';m.up=near(m.up,1,dt*6);continue;}if(m.st==='still'){m.st='look';m.t=rnd(0.1,0.9);}
   if(this.st!=='fight'){m.st='down';m.up=near(m.up,0,dt*5);m.t=rnd(0.3,1.2);continue;}
   m.t-=dt;if(m.dg>0){m.dg-=dt;if(m.dg<=0&&(m.st==='look'||m.st==='after')){m.st='dodge';m.t=rnd(0.45,0.8);this.float('!',m.x+16,this.head(m),'#fff',18);}}
   if(m.st==='down'){m.up=near(m.up,0,dt*6);m.x=near(m.x,m.to||m.x,dt*78);if(m.t<=0){m.st='look';m.t=rnd(0.35,0.8)*(m.w.stay||1);}}
   else if(m.st==='look'){m.up=near(m.up,1,dt*6.5);if(this.wave>2)m.x=clamp(m.x+Math.sin(this.t0*2+m.bob)*dt*36,210,436);if(m.t<=0){if(busy<conc&&this.cool<=0){m.st='wind';m.t=0.55/m.w.fast;this.cool=[1.5,0.95,0.62][this.wave-1]/this.quick;}else if(Math.random()<0.35){m.st='down';m.t=rnd(0.5,1.2);this.pickTo(m);}else m.t=rnd(0.25,0.5);}}
   else if(m.st==='wind'){m.up=near(m.up,1,dt*6);if(m.t<=0){this.toss(m,m.x+14,this.head(m)+8);m.st='after';m.t=rnd(0.3,0.6)*(m.w.stay||1);m.lean=0.13;}}
   else if(m.st==='after'){if(m.t<=0){m.st='down';m.t=rnd(0.7,1.6)/this.quick;this.pickTo(m);}}
   else if(m.st==='dodge'){m.up=near(m.up,0,dt*8);if(m.t<=0){m.st='look';m.t=rnd(0.2,0.6);if(Math.random()<0.4)this.chat(m.k,'taunt');}}}};
 g.pickTo=function(m){for(let i=0;i<8;i++){m.to=clamp(m.x+rnd(-120,120),210,436);if(!this.men.some(q=>q!==m&&!q.out&&Math.abs((q.to||q.x)-m.to)<40))return;}};
 g.stepBo=function(dt){const b=this.bo;b.snow=Math.max(0,b.snow-dt);b.t-=dt;const far=this.her.x<330?rnd(430,500):rnd(140,200);if(Math.abs(b.x-this.her.x)<86&&b.st==='down'&&!b.to)b.to=far;if(b.to){b.x=near(b.x,b.to,dt*170);if(Math.abs(b.x-b.to)<1)b.to=0;}
  const e=this.extra;if(this.st==='cat'||this.st==='lost'||this.talk&&this.talk.k==='bo'){b.up=near(b.up,1,dt*7);b.st='down';b.t=Math.max(b.t,0.5);return;}
  if(b.st==='down'){b.up=near(b.up,0,dt*6);if(b.t<=0&&this.st==='fight'&&!b.to){b.st='up';b.t=0.75;}}
  else{b.up=near(b.up,1,dt*7);if(b.t<=0){b.st='down';b.t=rnd(2.4,4.2);const m=pick(this.men.filter(q=>!q.out&&q.up>0.7).concat([null]));this.mine.push({bo:1,x0:b.x+16,y0:262,tx:m?m.x+rnd(-40,40):rnd(190,460),ty:m?this.head(m)+rnd(-24,20):rnd(110,200),t:0,T:0.5,s:0.15,r0:8,r1:4,rot:0,r:8,x:b.x+16,y:262});Sound.tone(520,0.1,'sine',0.03,900);}}};

 /* ================= the round ================= */
 const LONG=[14,16,18];
 g.next=function(){this.wave++;this.wT=0;this.done=false;this.cool=1.2;this.hid=0;this.ban={s:'Round '+this.wave,t:0};if(this.wave===2)this.join('coco');if(this.wave===3&&day()>=24)this.join('laosi');
  [0,1].forEach(i=>this.wt[i].forEach(p=>{p.hp=Math.min(3,Math.floor(p.hp)+2);}));[523,659,784].forEach((f,i)=>Sound.tone(f,0.12,'square',0.035,null,i*0.09));if(this.wave>1)this.speak('bo',SAY.bo['r'+this.wave],0,true);};
 g.lose=function(b){this.st='lost';this.t0=0;this.theirs=[];this.mine=[];this.extra&&this.extra.m&&[].concat(this.extra.m).forEach(m=>{m.out=false;});const k=this.man('kwok');k.out=false;this.extra=null;this.talk=null;this.freeze=0;this.burst(this.her.x,300,90,260,14);pff(0.6,420,0.6);Sound.bang();this.rt.shake(0.5);this.by=b&&b.k;};
 g.toCat=function(){this.st='cat';this.t0=0;this.theirs.forEach(b=>this.burst(b.x,b.y,6,60,4));this.theirs=[];this.hold=null;this.fire=null;this.her.s=0;this.freeze=0;this.fin.stop();this.cx=-30-this.rt.vw.l;this.speak('bo',SAY.bo.cat,2.2,true);};
 g.update=function(dt){const rt=this.rt,h=this.her;if(this.over)return;dt=Math.min(dt,0.05);
  this.flakes.forEach((f,i)=>{f[1]+=f[2]*dt;f[0]+=Math.sin(rt.t*0.8+f[3])*dt*9;if(f[1]>484){f[1]=-6;f[0]=rnd(-120,760);}});
  if(this.talk){this.talk.t-=dt;if(this.talk.t<=0)this.talk=null;}else this.gap-=dt;
  if(this.stop>0){this.stop-=dt;return;}
  this.t0+=dt;this.white=Math.max(0,this.white-dt*1.6);if(this.ban){this.ban.t+=dt;if(this.ban.t>1.7)this.ban=null;}
  /* bits, words, the snow on the glass, the scarf */
  this.bits=this.bits.filter(b=>{b.t+=dt;if(b.ring)return b.t<b.l;b.vy+=b.g*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.fl&&b.y>b.fl){b.y=b.fl;b.vx*=0.6;b.vy*=-0.2;}return b.t<b.l;});
  this.flo=this.flo.filter(f=>(f.t+=dt)<1.05);this.lens=this.lens.filter(q=>{q.t+=dt;q.v+=dt*46;q.y+=q.v*dt;return q.t<q.l;});
  if(this.fly){const f=this.fly;f.t+=dt;f.vy+=480*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.r+=dt*5;if(f.t>1.6)this.fly=null;}
  if(this.st==='fight'||this.st==='rest'){this.beat-=dt;if(this.beat<=0){this.beat+=[0.2,0.172,0.146][Math.max(0,this.wave-1)];const n=TUNE[this.note%16][1];if(n&&!(this.freeze>0))Sound.tone(n,0.09,'triangle',0.017);if(this.note%4===0&&!(this.freeze>0))Sound.tone([98,98,87,110][(this.note>>2)%4],0.14,'sine',0.05);this.note++;}}
  for(const i of [0,1])this.wt[i].forEach(p=>{p.v=near(p.v,p.hp/3,dt*(p.v>p.hp/3?5:0.8));});
  if(this.st==='group'){this.stepGroup(dt);return;}
  /* her finger, and she */
  if(rt.isAuto())this.play(dt);
  const H=this.hold;if(H){H.t+=dt;const off=this.off();if(H.y<296)H.seen=1;H.low=!!H.seen&&H.y>304;const low0=!H.seen&&H.y0>296;let ax=H.x,ay=low0?Math.min(H.y-off,204):H.y-off;ay=Math.max(ay,this.dy+42);
   const q=this.marks();let b=null,bd=26;q.forEach(m=>{const d=Math.max(0,Math.hypot(ax-m.x,(ay-m.y)*0.8)-(m.big?m.big*0.6:0));if(d<bd){bd=d;b=m;}});H.on=!!b;if(b){const k=b.big?0:0.55*(1-bd/26)+0.2;ax=mix(ax,b.x,k);ay=mix(ay,b.y,k);}
   H.ax=mix(H.ax,ax,Math.min(1,dt*24));H.ay=mix(H.ay,ay,Math.min(1,dt*24));}
  if(this.fire&&this.st!=='cat')this.fire.w=(this.fire.w||0)+dt;
  const calm=this.st==='cat',lost=this.st==='lost';h.inv=Math.max(0,h.inv-dt);h.snow=Math.max(0,h.snow-dt);h.toss=Math.max(0,h.toss-dt);
  h.want=calm||lost||h.inv<1.2&&(!!(H&&!H.low)||!!this.fire||h.toss>0.04);h.up=near(h.up,h.want?1:0,dt/(h.want?0.12:0.13));
  /* she steps aside when the ring is on something close, so she never hides it */const to=H&&!H.low?clamp(H.ax-6+(H.ax>320?-60:66)*clamp((H.ay-196)/26,0,1),120,530):null;let mv=0;if(to!=null){mv=clamp(to-h.x,-dt*330,dt*330);if(Math.abs(to-h.x)<5)mv=0;}else if(!this.fire&&h.up<0.4){const p=this.wt[1][this.piece(HER,h.x)];if(p.hp<=0||h.x<116||h.x>534){const w=this.whole();if(w!=null)mv=clamp(w-h.x,-dt*230,dt*230);}}
  if(calm&&Math.abs(h.x-322)<84)mv=(h.x<322?-1:1)*dt*120;h.x+=mv;h.mv=Math.abs(mv)>0.4;h.fr=h.mv?(h.fr+dt*9)%4:0;
  if(H&&!H.low&&h.up>0.6){const a=h.s;h.s=Math.min(1,h.s+dt/0.95);if(a<1&&h.s>=1){Sound.tone(988,0.07,'square',0.03);Sound.tone(1319,0.09,'square',0.03,null,0.06);}else if(Math.floor(a*5)<Math.floor(h.s*5))Sound.tone(300+h.s*260,0.04,'triangle',0.03);}
  if(this.fire&&h.up>0.7){this.launch(this.fire);this.fire=null;}
  /* balls */
  this.mine=this.mine.filter(b=>{b.t+=dt;const k=clamp(b.t/b.T,0,1);b.x=mix(b.x0,b.tx,k);b.y=mix(b.y0,b.ty,k)-Math.sin(k*3.14)*22;b.r=mix(b.r0,b.r1,k);b.rot+=dt*9;if(!b.bo&&!b.seen){b.seen=1;this.men.forEach(m=>{if(!m.out&&(m.st==='look'||m.st==='after')&&Math.abs(m.x-b.tx)<30&&Math.random()<m.w.duck*[0.14,0.26,0.38][this.level-1])m.dg=b.T*0.45;});}
   if(!b.bo)for(let i=0;i<this.theirs.length;i++){const q=this.theirs[i];if(Math.abs((1-q.t/q.T)-k)<0.15&&Math.hypot(q.x-b.x,q.y-b.y)<b.r+(q.r||6)+9){this.theirs.splice(i,1);this.burst(b.x,b.y,30,190,8);pff(0.3,800,0.3);this.score(2,b.x,b.y-14);this.once('mid');return false;}}
   if(k>=1){if(b.bo){const m=this.men.find(q=>!q.out&&q.st!=='hit'&&q.up>0.5&&Math.abs(q.x-b.tx)<16&&Math.abs(this.head(q)+22-b.ty)<24);if(m&&this.freeze<=0){this.hitMan(m,b.tx,b.ty,0,0);this.float("Bo's!",m.x,this.head(m)-6,'#bfe6ff',18);}else{this.burst(b.tx,b.ty,8,80,5);if(b.tx>THEM.x&&b.tx<THEM.x+THEM.w&&b.ty>this.top(0,b.tx)-6)this.chip(0,b.tx,0.4);}}else if(this.st!=='cat')this.land(b);else this.burst(b.tx,b.ty,8,80,5);return false;}return true;});
  if(this.pals)this.pals=this.pals.filter(b=>{b.t+=dt;if(b.t>=b.T){if(!b.m.out)this.hitMan(b.m,b.m.x+4,0,0.8,0);return false;}return true;});
  const land=[];this.theirs=this.theirs.filter(b=>{b.t+=dt;const k=clamp(b.t/b.T,0,1),y1=this.wt[1][this.piece(HER,b.tx)].hp>0?276:300;b.x=mix(b.x0,b.tx,k)+Math.sin(k*3.14)*b.curve;b.y=mix(b.y0,y1,k)-Math.sin(k*3.14)*(b.big?64:40);b.r=mix(4,b.big?24:13,k*k);b.rot+=dt*7;if(k>=1){land.push(b);return false;}return true;});land.forEach(b=>{if(this.st==='fight')this.resolve(b);});
  this.freeze=Math.max(0,this.freeze-dt);this.stepMen(dt);this.stepBo(dt);
  /* what happens when */
  if(this.st==='intro'){if(this.t0>1.4||this.throws){this.st='fight';this.next();}}
  else if(this.st==='fight'){this.wT+=dt;this.stepExtra(dt);if(this.st!=='fight')return;this.hid=h.up>0.6||this.freeze>0?0:(this.hid||0)+dt;if(this.hid>7&&!this.extra&&this.wT<LONG[this.wave-1]-3)this.sneak();
   if(!this.done&&!this.extra&&this.wT>(this.wave===1?5:4))this.surprise();if(this.tip!=='aim'&&!this.said.tip2&&this.theirs.length&&h.up>0.6&&this.hold&&this.hold.t>0.8&&this.wave>0){this.said.tip2=1;this.tip='hide';this.tipT=3;}
   if(this.tip==='hide'){this.tipT-=dt;if(this.tipT<=0)this.tip=null;}
   if(this.done&&(!this.extra||this.extra.st==='go')&&this.wT>LONG[this.wave-1]){if(this.wave>=3){if(!this.theirs.length)this.toCat();}else{this.st='rest';this.t0=0;}}}
  else if(this.st==='rest'){this.stepExtra(dt);if(this.t0>1.1&&!this.theirs.length){this.st='fight';this.next();}}
  else if(this.st==='cat'){this.cx=Math.min(322,this.cx+dt*92);if(this.cx>=322){if(!this.ct){this.ct=0.001;Sound.tone(720,0.16,'triangle',0.05,1050);Sound.tone(1050,0.24,'triangle',0.05,620,0.16);}this.ct+=dt;if(this.ct>1.5){this.white=1;this.st='group';this.t0=0;this.lens=[];this.bits=[];this.flo=[];}}}
  else if(this.st==='lost'){const t=this.t0;if(t>0.9&&!this.a1){this.a1=1;this.speak('bo',SAY.bo.lost,2,true);}if(t>2.5&&!this.a2){this.a2=1;Sound.tone(420,0.1,'square',0.05,300);Sound.tone(300,0.2,'triangle',0.08,140,0.05);this.burst(h.x,256,14,90,5);}if(t>3&&!this.a3){this.a3=1;this.speak('kwok',SAY.kwok.lost,2.2,true);[210,420,190,330].forEach((f,i)=>setTimeout(()=>{if(!rt.dead&&!rt.paused)laugh(f);},i*170));}if(t>4.7&&!this.shoot&&!this.shot){this.shoot=1;}if(t>5.6)this.end(false);}
  if(!this.hold&&!this.throws)this.idle+=dt;};
 g.stepGroup=function(dt){const t=this.t0;if(t>0.5&&!this.b1){this.b1=1;this.speak('kwok',SAY.kwok.who,1.7,true);}if(t>2.3&&!this.b2){this.b2=1;this.speak('bo',SAY.bo.won,1.8,true);this.hop=1.3;[210,420,560,330].forEach((f,i)=>setTimeout(()=>{if(!this.rt.dead&&!this.rt.paused)laugh(f);},300+i*160));}
  this.hop=Math.max(0,(this.hop||0)-dt);if(t>4.1&&!this.shot&&!this.shoot){this.shoot=1;}if(t>4.9&&!this.b3){this.b3=1;this.speak('kwok',SAY.kwok.more,1.2,true);}
  if(t>6&&!this.b4){this.b4=1;this.last=[];this.line().forEach((q,i)=>this.last.push({x:q.x,y:q.y-86,tx:rnd(90,550),ty:rnd(80,250),t:-i*0.09,T:0.42}));Sound.tone(500,0.2,'sine',0.05,1300);}
  if(this.last){this.last.forEach(b=>{const a=b.t;b.t+=dt;if(a<b.T&&b.t>=b.T){this.splat(b.tx,b.ty,rnd(50,86));pff(0.35,600,0.35);buzz(20);}});if(t>7.1&&!this.b5){this.b5=1;Sound.bang();}if(t>7.1)this.cover=Math.min(1,(this.cover||0)+dt*3.4);if(t>7.7)this.end(true);}};
 g.end=function(cat){if(this.over)return;this.over=true;const won=cat&&this.pts>=this.goal;this.lost=!cat;this.rt.funEnd({won,score:this.pts,text:cat?won?'The cat won':'The cat won. Throw more!':'A very good snowman'});};
 /* where everybody stands for the picture at the end */
 g.line=function(){const o=this.men.filter(m=>m.k!=='kwok'),l=[];l.push({spr:'cx-her',h0:3,x:318,y:266,snow:this.scarf<3,her:1});l.push({spr:'lao-wu-friend',h0:11,x:364,y:270,snow:0,bo:1});l.push({spr:'kwok-winter',h0:3,x:270,y:262,snow:1,k:'kwok'});
  o.forEach((m,i)=>{const s=i%2?1:-1,n=Math.floor(i/2);l.push({spr:m.w.spr,h0:m.w.h0,x:s<0?222-n*48:412+n*48,y:264-(n%2)*4,snow:m.hits>0,k:m.k});});return l;};

 /* ================= playing by itself: the same finger ================= */
 g.play=function(dt){const f=this.fin,h=this.her;f.step(dt);if(this.st!=='fight'||h.inv>0.7){if(f.busy())f.stop();return;}
  const near1=this.theirs.some(b=>b.t>0&&b.T-b.t<0.42&&Math.abs(b.tx-h.x)<44);if(near1&&f.busy()&&this.hold&&!this.careless){f.stop();return;}this.aT-=dt;if(f.busy()||this.aT>0||near1&&!this.careless)return;
  const m=this.target();if(!m)return;const err=Math.random()<(this.rt.err||0),off=this.off(),x=clamp(m.x+(err?rnd(-60,60):rnd(-3,3)),30,610),y=clamp(m.y+(err?rnd(-20,40):0)-this.dy+off,44,this.h-8);this.careless=err;const w=m.big||Math.random()<0.3?1.05:rnd(0.3,0.6);f.go([[clamp(x+rnd(-40,40),20,620),y+10,0],[x,y,w]],null,900);this.aT=rnd(0.25,0.6);};

 /* ================= the picture ================= */
 g.drawWall=function(c,i){const im=pic(FRONT);if(!im)return;const q=i?HER:THEM,w=q.w/q.n/3,full=q.y1-q.y0;for(let j=0;j<q.n;j++){const p=this.wt[i][j];for(let k=0;k<3;k++){const sx=Math.round(q.x+(j*3+k)*w),ww=Math.round(q.x+(j*3+k+1)*w)-sx,br=1-p.v,z=hash(j*3+k,i+3),hh=Math.round(clamp(full*(0.1+0.9*p.v)-br*z*full*0.24,5,full));c.drawImage(im,sx,q.y0,ww,hh,sx,q.y1-hh,ww,hh);if(br>0.05&&hh<full-3){R(c,sx,q.y1-3,ww,3,'#8fb2cc');if(z>0.45)ball(c,sx+ww/2,q.y1-1,i?4+z*3:2+z*2);}}}};
 g.bigFig=function(c,spr,x,up,o){const base=357,foot=356+(1-up)*56;c.save();c.beginPath();c.rect(x-70,0,140,base);c.clip();fig(c,spr,x,foot,2,o);c.restore();};
 g.draw=function(c){const rt=this.rt,v=rt.vw,dy=this.dy,h=this.her,H=this.hold,e=this.extra,t=rt.t;
  S.back(this,c,BACK,{y:64,low:14,fill:'#e7edf2',over:q=>{const im=pic(BACK);if(!im)return;/* the painted walls go under a patch of the snow between them: ours can crumble */
   const patch=(x,y,w,hh,sy)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=hh;const b=cv.getContext('2d');for(let yy=0;yy<hh;yy+=44)b.drawImage(im,x,sy,w,Math.min(44,hh-yy),0,yy,w,Math.min(44,hh-yy));b.globalCompositeOperation='destination-out';for(let k=0;k<10;k++){b.globalAlpha=1-k/10;b.fillRect(k*2,0,2,hh);b.fillRect(w-2-k*2,0,2,hh);if(k<5){b.fillRect(0,k,w,1);b.fillRect(0,hh-1-k,w,1);}}q.drawImage(cv,x,y-dy);};patch(152,179,344,52,232);patch(74,282,496,68,232);
   /* a tablet sees more snow below: the same snow, there and back, never the last rows drawn out */for(let y=354-dy,k=0;y<v.H;y+=48,k++)for(let x=-520,j=0;x<v.W;x+=510,j++){q.save();q.translate(x+(j%2?510:0),y+(k%2?0:48));q.scale(j%2?-1:1,k%2?1:-1);q.drawImage(im,66,231,510,48,0,0,510,48);q.restore();}}});
  c.save();c.translate(0,-dy);
  if(this.st==='group'){this.drawGroup(c);c.restore();this.over2(c);return;}
  /* Miss Chen, behind their wall */
  if(e&&e.k==='chen'){const m=e.st;c.save();c.beginPath();c.rect(e.x-60,0,120,m==='throw'&&e.dn?190:400);c.clip();S.blob(c,e.x,178,18,0.2);fig(c,'chen-winter',e.x,178+(e.dn||0),1.4,{row:m==='in'?1:e.a2&&e.t<1.2?1:0,fr:m==='in'||e.dn?Math.floor(t*8)%4:0,talk:this.talk&&this.talk.k==='chen',t,snow:e.snow&&m!=='in',h0:3});if(m==='throw'&&!e.a2)ball(c,e.x-20,96-Math.sin(e.t*4)*6,6+e.t*4);c.restore();}
  /* the other side, behind their wall */
  c.save();c.beginPath();c.rect(100,0,440,THEM.y1-3);c.clip();
  this.men.slice().sort((a,b)=>a.x-b.x).forEach(m=>{if(m.out)return;const hd=this.head(m),K=1.5,foot=hd+(63-m.w.h0)*K,sh=m.st==='hit'&&m.t>0.55?Math.sin(t*50)*1.5:0,wind=m.st==='wind'?1-clamp(m.t/0.55*m.w.fast,0,1):0;fig(c,m.w.spr,m.x+sh,foot+(m.st==='after'?3:0)-wind*3,K,{lean:m.lean-wind*0.14,snow:m.snow>0.4,h0:m.w.h0,row:0,fr:m.st==='down'&&Math.abs((m.to||m.x)-m.x)>2?Math.floor(t*8)%4:0,talk:this.talk&&this.talk.k===m.k&&m.snow<=0.4,t});
   if(m.st==='wind')ball(c,m.x+17-wind*4,hd+10-wind*16,(m.w.big?6:4)+wind*(m.w.big?9:4));if(m.st==='still'&&this.freeze>0&&this.st==='fight'&&!(e&&e.k==='lau')&&Math.floor(t*2.5+m.bob)%3===0)text(c,'...',m.x+24,hd+4,16,'#fff','center');});c.restore();
  this.drawWall(c,0);
  /* on the snow between the walls */
  if(e)this.drawExtra(c,e,t);
  if(this.st==='cat'){const x=this.cx,sit=x>=322;S.blob(c,x,258,16,0.22);fig(c,this.cat,x,260+(sit?0:-Math.abs(Math.sin(t*9))*1.5),2,{row:sit?0:2,fr:sit?0:Math.floor(t*9)%4});}
  (this.pals||[]).forEach(b=>{const k=b.t/b.T;ball(c,mix(b.x0,b.m.x,k),mix(b.y0,this.head(b.m)+14,k)-Math.sin(k*3.14)*18,b.r);});
  /* where their balls come down: a shadow on the snow and a ring on her wall */
  this.theirs.forEach(b=>{const k=b.t/b.T;c.globalAlpha=0.16+0.12*k;step(c,b.x-b.r,mix(228,336,k),b.r*2,Math.max(3,b.r*0.6),'#25425e');c.globalAlpha=1;});
  this.drawWall(c,1);
  this.theirs.forEach(b=>{const k=b.t/b.T,r=mix(b.big?46:34,b.big?22:14,k),hot=Math.abs(b.tx-h.x)<(b.big?32:24)&&h.up>0.5,y=this.wt[1][this.piece(HER,b.tx)].hp>0?this.top(1,b.tx)+16:318,col=hot?(Math.floor(t*12)%2?'#ff4b3e':'#ffd43b'):'#ff7a59';c.globalAlpha=0.65+0.35*k;c.lineWidth=5.5;c.strokeStyle='rgba(43,22,27,.55)';c.beginPath();c.ellipse(b.tx,y,r,r*0.62,0,0,7);c.stroke();c.lineWidth=3;c.strokeStyle=col;c.beginPath();c.ellipse(b.tx,y,r,r*0.62,0,0,7);c.stroke();c.lineWidth=1;c.globalAlpha=1;});
  /* Bo and Chloe, on this side */
  const b=this.bo;S.blob(c,b.x,356,24,0.2);this.bigFig(c,'lao-wu-friend',b.x,b.up,{row:this.talk&&this.talk.k==='bo'&&this.st!=='fight'?0:3,fr:b.to?Math.floor(t*8)%4:0,snow:b.snow>0,h0:11,lean:0});
  if(this.st==='lost')this.drawSnowman(c);else{S.blob(c,h.x,356,28,0.22);const s=h.s,full=s>=1,lean=(H?clamp((H.ax-h.x)/900,-0.1,0.1):0)+(h.toss>0?0.1:H&&!H.low?-0.05*s:0),sh=full?Math.sin(t*46)*0.7:0;
   if(!(h.inv>0&&h.inv<1.4&&Math.floor(t*14)%2))this.bigFig(c,'cx-her',h.x+sh,h.up,{row:3,fr:Math.floor(h.fr),snow:h.snow>0,h0:3,lean});
   if((H||this.fire)&&h.toss<=0){const bx=h.x+27+sh,by=this.herTop()+16-s*6;ball(c,bx,by,5+s*9,0);if(full){c.globalAlpha=0.5+0.4*Math.sin(t*16);c.strokeStyle='#ffe08a';c.lineWidth=2;c.beginPath();c.arc(bx,by,17,0,7);c.stroke();c.lineWidth=1;c.globalAlpha=1;}}}
  /* a line of snow in front of the two of them, where they kneel */
  if(this.st!=='lost'){[[b.x,b.up,50],[h.x,h.up,66]].forEach(q=>{if(q[1]<0.98){c.globalAlpha=1-q[1];heap(c,q[0],364,q[2],18);c.globalAlpha=1;}});}
  if(this.fly){const f=this.fly,im=pic(f.p);if(im){c.save();c.translate(f.x,f.y);c.rotate(f.r);c.drawImage(im,-46,-34,92,68);c.restore();}}
  /* balls in the air */
  this.theirs.forEach(b=>{const k=b.t/b.T;for(let i=1;i<4;i++){const kk=Math.max(0,k-i*0.05);c.globalAlpha=0.32-i*0.08;const rr=mix(3,b.big?18:9,kk*kk);R(c,mix(b.x0,b.tx,kk)+Math.sin(kk*3.14)*b.curve-rr/2,b.y-i*(4-k*7)-rr/2,rr,rr,'#fff');}c.globalAlpha=1;ball(c,b.x,b.y,b.r,b.r>9?b.rot:0);});
  this.mine.forEach(b=>{const k=b.t/b.T;for(let i=1;i<4;i++){c.globalAlpha=0.36-i*0.09;const kk=Math.max(0,k-i*0.07),rr=b.r*(1-i*0.18);R(c,mix(b.x0,b.tx,kk)-rr/2,mix(b.y0,b.ty,kk)-Math.sin(kk*3.14)*22-rr/2,rr,rr,'#fff');}c.globalAlpha=1;ball(c,b.x,b.y,b.r,0);});
  this.bits.forEach(q=>{const k=q.t/q.l;if(q.ring){c.globalAlpha=(1-k)*0.8;c.strokeStyle='#fff';c.lineWidth=5*(1-k)+1;c.beginPath();c.arc(q.x,q.y,q.z*(0.5+k*1.3),0,7);c.stroke();c.lineWidth=1;c.globalAlpha=1;return;}const z=q.z*(1-k*0.5);c.globalAlpha=k>0.7?(1-k)/0.3:1;R(c,q.x-z/2,q.y-z/2,z,z,q.c);if(z>3)R(c,q.x-z/2,q.y+z/2-1.2,z,1.2,'#a9c9d9');});c.globalAlpha=1;
  /* the ring */
  if(H&&!H.low&&this.st!=='cat'&&this.st!=='lost'){const s=h.s,r=15+13*s,x=H.ax,y=H.ay,col=s>=1?'#ffd43b':H.on?'#ffe08a':'#fff',x0=h.x+27,y0=this.herTop();for(let i=1;i<9;i++){const k=i/9,q=((t*1.6)%1)/9;const kk=k+q;if(kk<0.94){const X=mix(x0,x,kk),Y=mix(y0,y,kk)-Math.sin(kk*3.14)*22;R(c,X-2.5,Y-2.5,5,5,'rgba(43,22,27,.55)');R(c,X-1.5,Y-1.5,3,3,'#fff');}}
   c.lineWidth=6;c.strokeStyle='rgba(43,22,27,.75)';c.beginPath();c.arc(x,y,r,0,7);c.stroke();c.lineWidth=3;c.strokeStyle='#ffffff';c.beginPath();c.arc(x,y,r,0,7);c.stroke();c.strokeStyle=s>=1?'#ffd43b':'#3fb5e8';c.lineWidth=4;c.beginPath();c.arc(x,y,r,-1.5708,-1.5708+6.2832*s);c.stroke();c.lineWidth=1;R(c,x-3.5,y-3.5,7,7,INK);R(c,x-2.5,y-2.5,5,5,col);}
  this.flo.forEach(f=>{const k=f.t/1.05,z=f.z*(k<0.12?0.6+k*3.6:1);c.globalAlpha=k>0.7?(1-k)/0.3:1;const y=f.y-26*ease(k*1.4);for(const d of [[-1.5,0],[1.5,0],[0,-1.5],[0,1.5],[1.5,2.5]])text(c,f.s,f.x+d[0],y+d[1],z,INK,'center','J');text(c,f.s,f.x,y,z,f.col,'center','J');});c.globalAlpha=1;
  c.restore();this.over2(c);};
 g.drawExtra=function(c,e,t){
  if(e.k==='lau'){const Y=this.lauY(),k=this.man('kwok'),K=1.65;
   if(k.out){const kx=e.near?e.x+27:mix(k.x,e.x+27,ease(e.nk||0)),ky=e.near?Y-6:mix(THEM.y1+4,Y-6,ease(e.nk||0));if(e.nk||e.near){S.blob(c,kx,ky,18,0.2);if(e.kd)ball(c,kx+2,ky-18,30,0);fig(c,'kwok-winter',kx,ky+(e.kd?14:0),e.kd?1.6:K-0.05,{row:e.st==='walk'?(e.near?1:kx>k.x?2:1):0,fr:e.st==='walk'?Math.floor(t*7)%4:0,snow:k.snow>0.3,h0:3,rows:e.kd?28:64,lean:e.kd?0.1:0});if(e.near&&e.w<0.45&&e.st==='walk')ball(c,kx+14,Y-96+e.w*20,8);}
    else{const hd=THEM.y0-k.w.show;}}
   S.blob(c,e.x,Y,20,0.22);fig(c,'lau-winter',e.x,Y,K,{row:e.st==='hit'?0:e.st==='big'?(e.t<1.4?2:0):1,fr:e.st==='walk'||e.st==='go'?Math.floor(t*(e.x>560?7:4.5))%4:0,snow:e.snow,h0:5,talk:this.talk&&this.talk.k==='lau'&&!e.snow&&e.st!=='walk',t});if(e.st==='big'&&!e.c){const r=6+ease(e.t/0.7)*18;ball(c,e.x+4,Y-98-r+(e.t>0.7?(e.t-0.7)*120:0),r,0);if(e.t>0.72){const q=(e.t-0.72)/0.13;ball(c,mix(e.x+4,e.x+27,q),Y-110+q*40,24);}}}
  else if(e.k==='giant'){const z=e.z,k=mix(1.45,1.9,z);e.m.forEach((m,i)=>{m.x=e.x+(i?1:-1)*(e.done?30+e.t*40:e.r*0.62);const y=e.y-(e.done?0:e.r*0.35)-(e.done?e.t*34:0);S.blob(c,m.x,y,16,0.2);fig(c,m.w.spr,m.x,y,k,{row:e.done&&e.t>0.8?3:0,fr:e.done?(e.t>0.8?Math.floor(t*10)%4:0):Math.floor(t*8)%4,snow:e.done&&e.t<=0.8,h0:m.w.h0});});
   if(!e.done){const r=e.r;S.blob(c,e.x,e.y,r*1.1,0.3);c.save();if(e.kick)c.translate(rnd(-2,2),rnd(-2,2));ball(c,e.x,e.y-r,r,0);for(let i=0;i<7;i++){const a=e.rot*1.3+i*0.9,sx=Math.sin(i*2.4)*0.72,yy=Math.sin(a),zz=Math.cos(a);if(zz<0.1)continue;const w=Math.max(2,r*0.16*zz*(1+i%3*0.4));R(c,e.x+sx*r*0.95*Math.sqrt(1-yy*yy*0.6)-w/2,e.y-r+yy*r*0.8-w*0.3,w,w*0.6,i%3===0?'#a9c9d9':i%3===1?'#8c98a6':'#d6e6f2');}c.restore();
    const n=Math.max(0,e.hp)/(4.6+this.level*0.7);R(c,e.x-32,e.y-r*2-15,64,9,INK);R(c,e.x-30,e.y-r*2-13,60,5,'#5b3524');R(c,e.x-30,e.y-r*2-13,60*n,5,'#ff7a59');}}
  else if(e.k==='sneak'){const q=ease(clamp(e.z,0,1)),k=mix(1.5,2,q);S.blob(c,e.x,e.y,18,0.22);fig(c,e.m.w.spr,e.x,e.y-(e.back?0:Math.abs(Math.sin(t*7))*3),k,{row:e.back?3:0,fr:Math.floor(t*(e.back?12:6))%4,snow:e.m.snow>0.4,h0:e.m.w.h0});if(!e.back)ball(c,e.x,e.y-(63-e.m.w.h0)*k-14,12+q*8,0);}};
 /* she lost: her own head on a snowman */
 g.drawSnowman=function(c){const x=this.her.x,t=this.t0,im=pic(BODY),hd=pic(C+'char-cx-her-walk.png'),bk=pic(BUCKET),pop=ease(t/0.35),w=120,hh=104*pop,wob=t<1?Math.sin(t*22)*(1-t)*0.08:0;S.blob(c,x,356,60,0.3);c.save();c.translate(x,357);c.rotate(wob);
  if(im)c.drawImage(im,-w/2,-hh,w,hh);for(const d of [-1,1]){const a=pic(W+'prop-dec-snowman-twig-'+(d<0?'l':'r')+'.png');if(a&&t>0.5)c.drawImage(a,d<0?-w/2-38:w/2-10,-hh+14+Math.sin(t*5+d)*2,48,38);}
  if(hd)c.drawImage(hd,0,0,48,24,-48,-hh-45,96,48);for(let i=-3;i<=3;i++)ball(c,i*7,-hh+4+Math.abs(i)*1.2,6);const co=pic(W+'prop-dec-snowman-coal.png');if(co)for(let i=0;i<3;i++)c.drawImage(co,-6+(i%2)*2,-hh+22+i*17,11,11);
  if(bk&&t>2.1){const y=mix(-300,-hh-50,Math.min(1,(t-2.1)/0.4));c.save();c.translate(1,y);c.rotate(-0.16);c.drawImage(bk,-28,-26,57,51);c.restore();}c.restore();};
 g.drawGroup=function(c){const t=this.rt.t;this.drawWall(c,0);const l=this.line().sort((a,b)=>a.y-b.y);l.forEach((q,i)=>{const hop=this.hop>0?Math.abs(Math.sin(t*9+i*1.3))*7:0,tk=this.talk&&(this.talk.k===q.k||q.bo&&this.talk.k==='bo');S.blob(c,q.x,q.y,20,0.22);fig(c,q.spr,q.x,q.y-hop,1.75,{row:0,snow:q.snow,h0:q.h0,talk:tk&&!q.snow,t});if(this.b3&&!this.last)ball(c,q.x+22,q.y-(63-q.h0)*1.75+8-Math.min(1,(this.t0-4.9)*3)*14,6+Math.min(1,(this.t0-4.9))*4);});
  S.blob(c,318,288,16,0.24);fig(c,this.cat,318,290,2,{row:0,fr:this.hop>0?Math.floor(t*4)%2:0});this.drawWall(c,1);if(this.last)this.last.forEach(b=>{if(b.t<0||b.t>=b.T)return;const k=b.t/b.T;ball(c,mix(b.x,b.tx,k),mix(b.y,b.ty+this.dy,k),mix(6,46,k*k),0);});};
 /* over everything: falling snow, the snow on the glass, who talks, the round, the tips */
 g.over2=function(c){const rt=this.rt,v=rt.vw,h=this.h,t=rt.t,n=[46,46,66,90][this.wave]||46;c.globalAlpha=0.85;for(let i=0;i<n;i++){const f=this.flakes[i];if(f[0]>-v.l-4&&f[0]<v.W&&f[1]<v.H)R(c,f[0],f[1],f[4],f[4],'#fff');}c.globalAlpha=1;
  this.lens.forEach(q=>{const k=q.t/q.l;c.globalAlpha=k<0.55?0.95:(1-k)/0.45*0.95;q.o.forEach(o=>ball(c,q.x+o[0],q.y+o[1],o[2],0));ball(c,q.x,q.y,q.r*0.62,0);c.globalAlpha=1;});
  if(this.shoot===1){this.shoot=2;const cv=document.createElement('canvas'),s=v.S,w=this.st==='lost'?500:440,hh=w*0.5,y=this.st==='lost'?clamp(356-this.dy-hh,0,999):clamp(300-this.dy-hh,0,999),x=this.st==='lost'?clamp(this.her.x-w/2,0,640-w):98;cv.width=w*s;cv.height=hh*s;try{cv.getContext('2d').drawImage(c.canvas,(v.l+x)*s,y*s,w*s,hh*s,0,0,cv.width,cv.height);}catch(e){}this.shot=cv;this.white=0.8;Sound.tone(2200,0.03,'square',0.07,900);Sound.tone(1500,0.05,'square',0.05,500,0.07);}
  const tk=this.talk;if(tk){const p=this.where(tk.k);if(p)S.bubble(c,rt,{x:p[0],y:Math.max(62,p[1]-this.dy),text:tk.s,shown:true,min:Math.max(4,206-(p[1]-this.dy>90?200:0)),max:p[1]-this.dy>90?636:488});}
  if(this.ban){const b=this.ban,k=b.t<0.25?ease(b.t/0.25):b.t>1.35?1-ease((b.t-1.35)/0.35):1,w=190,x=320-w/2+(1-k)*(b.t<0.5?-500:500);wood(c,x,92,w,44);text(c,b.s,x+w/2,114,32,'#ffe08a','center','J');}
  if(this.tip&&!(this.extra&&this.extra.k==='giant'&&this.tip==='hide')&&!(tk&&(tk.k==='bo'||this.extra&&this.extra.k==='sneak'))&&(this.st==='fight'||this.st==='intro')){const s=this.tip==='aim'?'Hold to aim. Let go to throw.':'Pull down to hide.',w=textW(c,s,17)+30,y=230-this.dy;panel(c,320-w/2,y,w,30,'#fff8d6');text(c,s,320,y+14,17,INK,'center');}
  if(this.white>0||this.cover){c.globalAlpha=Math.min(1,Math.max(this.white,this.cover||0));R(c,-v.l,0,v.W+2,v.H,'#fbfcfe');c.globalAlpha=1;}
  this.fin.draw(c);};
 g.where=function(k){const e=this.extra;if(this.st==='group'){const q=this.line().find(m=>m.k===k||m.bo&&k==='bo');return q?[q.x,q.y-(63-q.h0)*1.75-8]:null;}
  if(k==='bo')return [this.bo.x,mix(300,246,this.bo.up)];if(k==='lau')return e&&e.k==='lau'?[e.x,this.lauY()-104]:null;if(k==='chen'&&e&&e.k==='chen')return [e.x,86];const m=this.man(k);if(!m)return null;
  if(m.out&&e){if(e.k==='lau'&&(e.near||e.nk))return [e.x+27,this.lauY()-102];if(e.k==='sneak')return [e.x,e.y-(63-m.w.h0)*2-4];if(e.k==='giant')return [m.x,e.y-104];}return [m.x,Math.max(110,this.head(m)-5)];};
 g.hud=function(c,rt,runner){const v=rt.vw,y=5+v.top;c.save();c.beginPath();c.rect(492,0,200+v.r,60+v.top);c.clip();runner(c,rt);c.restore();if(this.st==='group'||this.st==='cat'&&this.t0>99)return;
  wood(c,6,y,124,30);for(let i=0;i<3;i++){const im=pic(SCARF[i]),on=i<this.scarf;if(im){c.globalAlpha=on?1:0.22;c.drawImage(im,10+i*39,y+1,37,27);c.globalAlpha=1;}}
  wood(c,135,y,66,30);ball(c,151,y+14.5,8,0);text(c,String(this.pts),178,y+14.5,22,'#fff','center','J');};

 /* ================= the card ================= */
 g.result=function(c){const rt=this.rt,b=rt.resultButtons(),k=L.keysHints(),t=rt.t,on=Math.sin(t*4)>0.6&&rt.stateT>=0.8,a=ease(rt.stateT/0.6),r=rt.res||{};
  wood(c,37,3,246,176);panel(c,42,24,236,150,'#fff4dc',{flat:1});text(c,r.text||'Snowball Fight',160,14.5,16,'#ffe08a','center','J');
  c.save();c.translate(135,mix(30,80,a));c.rotate(mix(0.25,-0.025,a));c.scale(0.92,0.92);c.globalAlpha=0.3;R(c,-81,-45,166,96,'#3a1a08');c.globalAlpha=1;R(c,-84,-49,168,96,INK);R(c,-83,-48,166,94,'#fdfaf2');if(this.shot){c.imageSmoothingEnabled=true;c.drawImage(this.shot,-79,-44,158,79);c.imageSmoothingEnabled=false;}c.restore();
  text(c,String(this.pts),247,60,34,'#c1442e','center','J');text(c,this.pts===1?'point':'points',247,80,12,'#5d5850','center');if(r.newBest)text(c,'New best!',246,98,11,'#1f7a6c','center');else if(r.best!=null)text(c,'Best: '+r.best,247,98,12,'#5d5850','center');if(!r.won&&!this.lost)text(c,this.goal+' to win',247,113,12,'#5d5850','center');
  if(r.coins){P.coin(c,143,142);text(c,'+'+r.coins,158,148,15,'#8a5a32','left','J');}
  const btn=(q,s,main,sel)=>{panel(c,q.x,q.y,q.w,q.h,main?(on?'#3aa587':P.TEAL):P.CREAM,main?{lip:'#8fdcc0',foot:'#1c5c49'}:{});text(c,s,q.x+q.w/2-(main&&k?8:0),q.y+q.h/2-0.8,main?14:11,main?'#fff':INK,'center',main?'J':0);if(main&&k){step(c,q.x+q.w-20,q.y+4,12,q.h-9,INK);step(c,q.x+q.w-19,q.y+5,10,q.h-11,P.CREAM);text(c,'E',q.x+q.w-14,q.y+q.h/2-0.8,11,INK,'center','J');}if(sel){c.strokeStyle=GOLD;c.lineWidth=2;c.strokeRect(q.x-2,q.y-2,q.w+4,q.h+4);c.lineWidth=1;}};
  btn(b.again,'Again',false,k&&rt.resultSel===0);btn(b.go,'Go on',true,k&&rt.resultSel===1);};
 g.allLines=function(){const o=[];for(const w in SAY)for(const k in SAY[w])[].concat(SAY[w][k]).forEach(s=>o.push([VOICE[w]||w,s]));return o;};
 return g;});
})(window);
