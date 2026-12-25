/* EnglishTown mini-game: Ken's Camera (July, the main beach, with Ken, the tourist from 1985). He is "leaving on Monday" and wants one
   good photo of everybody first. She holds his old film camera: the viewfinder slides over the whole wide beach, twice as near as
   the eye, and the beach goes past when she reaches the edge.
     - find    "Find the man who is reading." A woman is reading too, and the man beside her is eating. She frames him and presses.
     - say     "Where is Mimi? What is she doing?" She finds her, takes the photo, tries to say it, then the three captions turn over.
     - still   Ken holds up an earlier photo: "Is he still sleeping?" She looks for him again. People do other things now.
     - two     "Find two people who are dancing." One who dances alone is not two.
     - me      somebody waves at the camera: "What are you doing?" "I'm taking photos."
     - ken     the last photo is always Ken with his suitcase. "What am I doing?" The same beach, the same smile, a little browner.
   Every photo drops onto the string. The counter says 24, and after every photo it rolls back to 24.
   Only one action fits each person: nobody's answer is sitting, standing or looking. Speech is never graded.
   Levels: 1 written; 2 written in the first half; 3 only a voice, and the person she looks for walks away.
   Pictures: july-kencam-bits.png (tools/draft/july/kencam.py) on july-beach-wide.png. Needs minigames.js, parts.js, stage.js. Offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,INK,GOLD,TEAL,RED}=P;
const A='assets/world/',C='assets/characters/',BG=A+'july-beach-wide.png',BITS=A+'july-kencam-bits.png',GULL=A+'july-weatherboard-bits.png',HER='nar',KEN='ken',WW=1600;

/* ---------------- what people do ----------------
   w: the word; g: after "is"; b: the slip without -ing; at: the kind of place it needs; h: how high its middle is over the feet */
/* what an earlier photo may show when Ken asks about it again */
const OLD=['read','sleep','eat','fish','cook'];
const ACT={
 read:{g:'reading',b:'read',at:'land sit',h:30},sleep:{g:'sleeping',b:'sleep',at:'lie sit',h:24},eat:{g:'eating',b:'eat',at:'land sit',h:30},
 fish:{g:'fishing',b:'fish',at:'shore',h:32},write:{g:'writing',b:'write',at:'land sit',h:30},music:{g:'playing music',b:'play music',at:'land',h:30},
 dance:{g:'dancing',b:'dance',at:'land',h:28},cook:{g:'cooking',b:'cook',at:'land',h:26},swim:{g:'swimming',b:'swim',at:'sea',h:10},photo:{g:'taking a photo',b:'take a photo',at:'land',h:32}};
const SOLO=Object.keys(ACT),DUO=['dance','music','eat'];
const PLACE=[['land',142,294],['land',242,300],['land',345,264],['land',412,306],['land',535,294],['land',782,300],['land',856,258],['land',956,268],['land',1010,302],['land',1128,276],['land',1176,308],['land',1290,292],['land',1322,272],['land',1500,294],
 ['sit',456,258],['sit',560,224],['sit',1192,257],['lie',622,297],['shore',292,200],['shore',604,210],['sea',452,160],['sea',838,150],['sea',1150,150]].map((q,i)=>({i,k:q[0],x:q[1],y:q[2]}));
/* people: m a man, f a woman; a name when Ken asks for them by name; do: what suits them */
const WHO={bao:['m','music read eat dance','Mr Bao'],dev:['m','write read photo eat','Dev'],mimi:['f','eat cook dance swim','Mimi'],joe:['m','fish sleep eat read','Captain Joe'],pearl:['f','cook read sleep eat','Auntie Pearl'],li:['m','write read sleep fish','Old Li'],su:['m','cook fish eat dance','Cook Su'],conch:['f','write eat cook sleep','Auntie Conch'],him:['m','sleep eat music','Daniel'],
 guest1:['m','read write eat photo'],guest2:['m','eat sleep write read'],guest4:['m','fish cook sleep eat'],guest6:['m','read sleep photo dance swim'],surfer:['m','swim sleep eat music dance'],band1:['m','music dance read write'],
 guest3:['f','read dance photo write music'],lane:['f','read dance write eat music'],mod:['f','swim photo sleep eat dance'],band3:['f','music dance eat read'],fishwife:['f','fish cook eat sleep'],tang:['f','cook sleep eat write']};
const KIDS=['kid1','kid2'],PAIRS=[['kid1','kid2'],['band1','band2'],['lane','guest3'],['guest6','mod']];
const HE={m:'He',f:'She',p:'They'},IS={m:'is',f:'is',p:'are'};
const right=(x,a)=>HE[x]+' '+IS[x]+' '+ACT[a].g+'.';
const FIND={m:a=>'Find the man who is '+ACT[a].g+'.',f:a=>'Find the woman who is '+ACT[a].g+'.',p:a=>'Find two people who are '+ACT[a].g+'.'};
const DOING={m:'What is he doing?',f:'What is she doing?',p:'What are they doing?'};
const STILL=(x,a)=>'Is '+HE[x].toLowerCase()+' still '+ACT[a].g+'?';
const WAVE=['mimi','pearl','conch'],WAVES='Hey, Chloe! What are you doing?',MINE="I'm taking photos.";
const SAY={hi:'Hold it like this. Slide, and press!',good:['Click! That is a good one.','Nice! Very nice.','Got it! Next one.'],not:'Nice photo, but not this one.',sand:'Ha! That is only sand.',who:'That is not my friend. Look at the picture.',
 slip:'Sorry? Say it again.',look:'Look again. Is that true?',late:'Too slow! But I got it for you.',wave:'Look! Somebody wants to talk to you.',then:'I took this one before. Find that person again.',rain:"Three o'clock. Cover the camera!",me:'Last one. This one is me!',am:'What am I doing?',end:'Same beach, same smile! I go home on Monday.'};
const KENS=['You are packing.','You packing.','You is packing.'],WHICH='Ken... which Monday?';
let micOff='';

/* ---------------- small drawing ---------------- */
const bit=(c,sx,sy,w,h,x,y,flip)=>{const im=pic(BITS);if(!im)return;x=Math.round(x);y=Math.round(y);if(flip){c.save();c.translate(x+w,y);c.scale(-1,1);c.drawImage(im,sx,sy,w,h,0,0,w,h);c.restore();}else c.drawImage(im,sx,sy,w,h,x,y,w,h);};
const sheet=(id,talk)=>pic(C+'char-si-'+id+(talk?'-talk':'-walk')+'.png');
const shade=(c,x,y,w)=>{c.globalAlpha=0.26;c.fillStyle='#3a1a08';for(let j=-3;j<3;j++){const k=Math.round(w*Math.sqrt(1-(j+0.5)*(j+0.5)/9));c.fillRect(Math.round(x)-k,Math.round(y)+j,k*2,1);}c.globalAlpha=1;};
const hash=n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s);};
const letter=(c,s,x,y,z,col)=>{for(const [a,b]of[[-1,0],[1,0],[0,-1],[0,1]])text(c,s,x+a,y+b,z,INK,'center','J');text(c,s,x,y,z,col,'center','J');};

MiniGames.titles.kencam="Ken's Camera";
MiniGames.register('kencam',function(){
 const g={view:{minH:288},cfg:{warm:0,rush:5},rulebook:true,controls:'tap',clock:[0,38,34,31],minWords:3,maxWords:9,title:"KEN'S CAMERA",capX:372,outro:true,voice:KEN,
  card:{host:'Ken',who:'si-ken',face:C+'face-si-ken.png',goal:'Find the person Ken wants. Take the photo.'}};
 /* the round's photos: each has its own word, so every one is known before the beach fills up */
 g.makeWords=function(list,ctx,opts){const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1)),want=new Set((list||[]).map(x=>String(x&&x.id||x)));
  const kinds=lv===1?['find','say','find','say','two']:lv===2?['find','say','two','still','find','me']:['find','two','say','still','find','me','say'];
  const acts=shuffle(SOLO).sort((a,b)=>(want.has(b)?1:0)-(want.has(a)?1:0)),duo=pick(DUO);{const e=acts.findIndex(a=>a!==duo&&/read|eat|sleep/.test(a));acts.unshift(acts.splice(e,1)[0]);}
  const pool=acts.filter(a=>a!==duo);this.plan0=kinds.map(k=>k==='two'?{k,a:duo,w:duo}:k==='still'?{k,w:'still'}:k==='me'?{k,w:'doing'}:{k,a:pool[0],w:pool.shift()});this.plan0.push({k:'ken',w:'pack'});
  return this.plan0.map(d=>{const w=Object.assign({},S.word(d.w)||{id:d.w,t:d.w});w.isNew=true;if(w.pic!==true)w.draw=S.hearIcon;return w;});};
 g.init=function(rt){this.rt=rt;this.fin=new S.Finger(this);const d=rt.dir,n=rt.words.length,demo=d.q.some(x=>x.demo);
  d.q=(demo?[{word:rt.words[0],phase:'show',text:true,demo:true}]:[]).concat(rt.words.map((w,i)=>({word:w,phase:i===n-1?'finale':'rush',special:i===n-1})));d.finale=true;
  S.preload([BG,BITS,GULL].concat(Object.keys(WHO).concat(KIDS,'band2').map(i=>C+'char-si-'+i+'-walk.png'),S.hostPics('si-ken'),Object.keys(WHO).filter(i=>WHO[i][2]).map(i=>C+'face-si-'+i+'.png'),WAVE.map(i=>C+'char-si-'+i+'-talk.png')));
  this.ph='gap';this.w=0.5;this.then=()=>this.turnOn();this.q=null;this.cards=null;this.talk=null;this.pics=[];this.fly=null;this.flash=0;this.count=24;this.cntT=0;this.light=0;this.rain=0;this.shut=0;this.nod=0;this.act=0;this.taken=0;this.lock=null;this.lockT=0;this.drag=null;this.over=0;this.show=null;this.mic=null;this.ken=null;this.lens=0;
  this.ax=320;this.ay=230;this.gx=320;this.gy=200;this.cam=0;this.fill();this.onView(rt.vw);this.cam=Math.max(this.c0,0);};
 g.begin=function(){this.ph='gap';this.w=0.35;this.then=()=>this.turnOn();};

 /* ---------- where things are ---------- */
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),big=this.big=fl>430;this.sy=v.H>364?-Math.round((v.H-360)*0.42):S.shift(this.rt,40);this.LW=big?256:208;this.LH=big?172:138;this.ch=big?56:46;this.cy=fl-this.ch-(big?12:6);
  this.c0=v.l;this.c1=Math.max(v.l,WW-(v.W-v.l));this.box=[0,1,2].map(i=>({x:6+i*212,y:this.cy,w:204,h:this.ch}));this.sb={x:594,y:fl-(big?46:38),r:big?36:31};this.bg=null;if(this.fin)this.fin.stop();this.drag=null;};
 g.sx=function(wx){return wx-this.cam;};
 g.mid=function(u){const h=u.walk||u.wave?30:u.place.k==='lie'?9:u.place.k==='sea'?10:ACT[u.a]?ACT[u.a].h:30;return {x:u.x,y:u.y-h};};

 /* ---------- the people on the beach ---------- */
 g.ok=function(id,a){return WHO[id]&&WHO[id][1].split(' ').indexOf(a)>=0;};
 g.free=function(a,near,notSeen){const at=ACT[a].at,l=PLACE.filter(p=>at.indexOf(p.k)>=0&&!this.us.some(u=>(u.place===p)||Math.hypot(u.place.x-p.x,(u.place.y-p.y)*1.5)<(u.s==='p'?66:44)));
  if(near)return l.sort((p,q)=>Math.hypot(p.x-near.x,p.y-near.y)-Math.hypot(q.x-near.x,q.y-near.y))[0];const h=notSeen?l.filter(p=>!this.seen(p)):l;return pick(h.length?h:l);};
 g.seen=function(p){const x=p.x-this.cam;return x>-40&&x<680;};
 g.add=function(id,s,a,o){const p=this.free(a,null,o&&o.hide);if(!p)return null;const u=Object.assign({id,s,a,place:p,x:p.x,y:p.y,sh:hash(this.us.length+p.x)*9,hop:0,n:0},o||{});this.us.push(u);return u;};
 g.has=function(s,a,not){return this.us.find(u=>u!==not&&u.s===s&&u.a===a);};
 /* a beach full of people at the start: a man and a woman for many of the actions, so "he" and "she" both matter */
 g.fill=function(){this.us=[];const men=shuffle(Object.keys(WHO).filter(i=>WHO[i][0]==='m')),wom=shuffle(Object.keys(WHO).filter(i=>WHO[i][0]==='f'));
  const put=(l,n)=>{let k=0;for(const id of l){if(k>=n)break;const a=pick(WHO[id][1].split(' ').filter(q=>!this.has(WHO[id][0],q))||[]);if(a&&this.add(id,WHO[id][0],a))k++;}};put(men,this.level>1?5:4);put(wom,this.level>1?5:4);};
 /* somebody who does this must be on the beach, and nobody else like them may do the same */
 g.cast=function(s,a,named){const fits=q=>q.s===s&&(!named||WHO[q.id][2])&&this.ok(q.id,a);let u=this.us.find(q=>fits(q)&&q.a===a&&!q.walk);
  if(!u){const l=shuffle(this.us.filter(q=>fits(q)&&q!==this.lastU));u=l.find(q=>!this.seen(q))||l[0];
   if(!u){const id=pick(Object.keys(WHO).filter(i=>WHO[i][0]===s&&this.ok(i,a)&&(!named||WHO[i][2])&&!this.us.some(q=>q.id===i)));if(id){if(this.us.length>9)this.leave(this.us.find(q=>q.s===s&&!this.seen(q))||this.us[0]);u={id,s,a:'',place:{i:-1,k:'',x:-999,y:0},x:-999,y:0,sh:hash(id.length+this.us.length)*9,hop:0,n:0};this.us.push(u);}}
   /* nobody else can do it: then the one from the last photo again */if(!u)u=this.us.find(fits);
   if(!u)return null;const old=u.place;u.place={i:-1,x:-999,y:0,k:''};this.room(a,u);const p=this.free(a,null,1);u.place=old;if(!p)return null;this.go(u,p,a);}
  this.us.slice().forEach(q=>{if(q!==u&&q.s===s&&q.a===a&&!this.change(q,null,a))this.leave(q);});return u;};
 g.leave=function(u){const i=this.us.indexOf(u);if(i>=0)this.us.splice(i,1);};
 /* no free place for it: whoever stands there goes home */
 g.room=function(a,u){for(let k=0;k<9&&!this.free(a,null,1);k++){const o=this.us.filter(q=>q!==u&&PLACE.some(p=>ACT[a].at.indexOf(p.k)>=0&&(q.place===p||Math.hypot(q.place.x-p.x,(q.place.y-p.y)*1.5)<66)));if(!o.length)return;this.leave(o.find(q=>!this.seen(q))||o[0]);}};
 /* somebody stops, walks to another place and does something else */
 g.change=function(u,a,not){const l=a?[a]:shuffle(WHO[u.id][1].split(' ').filter(q=>q!==u.a&&q!==not&&!this.has(u.s,q,u)));for(const q of l){const old=u.place;u.place={i:-1,x:-999,y:0,k:''};const near=this.seen(old),p=this.free(q,near?old:null,!near);u.place=old;if(p){this.go(u,p,q);return true;}}
  return false;};
 g.go=function(u,p,a){const seen=this.seen(u)||this.seen(p);u.n++;u.place=p;u.a=a;if(!seen){u.x=p.x;u.y=p.y;u.walk=null;}else{u.walk={x:p.x,y:p.y};u.d=0;}};
 g.stir=function(n){shuffle(this.us.filter(u=>u.s!=='p'&&!u.keep)).slice(0,n).forEach(u=>this.change(u));};

 /* ---------- one photo ---------- */
 g.wait=function(ph,w,then){this.ph=ph;this.w=w;this.then=then;};
 g.kenSays=function(s,parts){this.talk={by:KEN,s};this.nod=0.3;S.speak(this.rt,parts||[[KEN,s]]);};
 g.live=function(){const rt=this.rt,t=rt.turn;return /^(aim|say|ans)$/.test(this.ph)&&!!t&&!t.done&&!(rt.lockT>0)&&!rt.ending;};
 g.turnOn=function(){const rt=this.rt,dq=rt.dir.q;if(dq.length>1&&dq[0].phase==='finale')dq.push(dq.shift());const t=rt.nextTurn();if(!t){this.finish();return;}
  const d=t.demo?this.plan0[0]:this.plan0.find(x=>x.w===t.word.id)||this.plan0[0],q=this.q={k:d.k,a:d.a,miss:0};this.cards=null;this.help=0;this.lost=0;this.talk=null;this.lock=null;this.strollT=0;this.us.forEach(u=>{u.keep=0;u.wave=0;});this.us=this.us.filter(u=>u.s!=='p'||d.k==='two');
  if(d.k==='still'){const old=shuffle(this.pics.filter(p=>p.u&&p.u.s!=='p'&&OLD.indexOf(p.a)>=0&&this.us.indexOf(p.u)>=0));if(!old.length){q.k='say';q.a=pick(['read','eat','sleep']);}else{const o=q.old=old[0],u=q.u=o.u;q.s=u.s;const same=Math.random()<0.45;if(same&&u.a!==o.a){this.room(o.a,u);this.change(u,o.a);}if(!same&&u.a===o.a)this.change(u);this.us.slice().forEach(z=>{if(z!==u&&z.s===u.s&&z.a===o.a&&!this.change(z,null,o.a))this.leave(z);});q.same=u.a===o.a;q.a=u.a;}}
  if(q.k==='find'){q.s=this.demoS==='m'?'f':this.demoS==='f'?'m':pick(['m','f']);this.demoS=null;const can=s=>Object.keys(WHO).some(i=>WHO[i][0]===s&&this.ok(i,q.a));if(!can(q.s))q.s=q.s==='m'?'f':'m';q.u=this.cast(q.s,q.a);const o=q.s==='m'?'f':'m';if((this.level>1||!t.demo)&&!this.has(o,q.a)){const z=shuffle(this.us.filter(x=>x.s===o&&this.ok(x.id,q.a)))[0];if(z)this.change(z,q.a);}}
  if(q.k==='say'){const s=shuffle(['m','f']).find(s=>Object.keys(WHO).some(i=>WHO[i][0]===s&&WHO[i][2]&&this.ok(i,q.a)));if(!s)q.k='find';q.s=s||(q.a==='photo'?'m':'f');q.u=this.cast(q.s,q.a,!!s);if(!q.u)q.u=this.cast(q.s,q.a);if(!WHO[q.u.id][2])q.k='find';}
  if(q.k==='two'){q.s='p';const on=this.us.map(u=>u.id),l=PAIRS.filter(p=>!p.some(i=>on.indexOf(i)>=0));q.u=this.add(pick(l.length?l:[PAIRS[0]]),'p',q.a,{hide:1})||(this.room(q.a),this.add(PAIRS[0],'p',q.a));}
  if(q.k==='me'){const u=this.us.find(z=>WAVE.indexOf(z.id)>=0)||this.add(pick(WAVE),'f','eat',{hide:1});q.u=u;q.s='f';if(u.place.k!=='land'){u.a='dance';const p=this.free('dance');if(p)this.go(u,p,'dance');}u.wave=1;if(u.walk){u.x=u.walk.x;u.y=u.walk.y;u.walk=null;}}
  if(q.k==='ken'){const seen=this.seen({x:1010});this.us=this.us.filter(u=>Math.abs(u.place.x-985)>70||(u.walk={x:u.place.x+(u.place.x<985?-75:75),y:u.place.y+4},u.place={i:-2,k:u.place.k,x:u.walk.x,y:u.walk.y},true));const u=q.u={id:'ken',s:'k',a:'pack',place:{i:-3,k:'land',x:985,y:282},x:this.cam+30,y:320,walk:{x:985,y:282},fast:1,sh:0,hop:0,n:0};if(!seen){u.x=Math.max(this.cam+(985>this.cam?640:-20),0);if(Math.abs(u.x-985)>300)u.x=985-Math.sign(985-u.x)*260;}this.us.push(u);this.ken=u;q.s='k';}
  /* never a question about nobody: if no place could be found, he asks for someone who is there already */
  if(!q.u){const z=shuffle(this.us.filter(x=>(x.s==='m'||x.s==='f')&&FIND[x.s](x.a)))[0];if(z){q.k='find';q.u=z;q.s=z.s;q.a=z.a;}}
  if(q.u)q.u.keep=1;
  this.wait('look',t.demo?0.8:0.25,()=>{this.ask();this.ph='aim';this.act=0;});};
 g.ask=function(){const q=this.q,u=q.u;if(q.k==='find'||q.k==='two'){const s=FIND[q.s](q.a);this.kenSays(s,!this.met?[[KEN,SAY.hi],[KEN,s]]:null);this.met=1;}
  else if(q.k==='say'){const s='Where is '+WHO[u.id][2]+'?';this.kenSays(s+' '+DOING[q.s],[[KEN,s],[KEN,DOING[q.s]]]);}
  else if(q.k==='still'){this.kenSays(STILL(q.s,q.old.a),[[KEN,SAY.then],[KEN,STILL(q.s,q.old.a)]]);}
  else if(q.k==='me')this.kenSays(SAY.wave);else this.kenSays(SAY.me);this.asked=this.talk;};

 /* ---------- the shutter ---------- */
 g.catch1=function(u,a){const cv=document.createElement('canvas');cv.width=104;cv.height=68;const c=cv.getContext('2d');c.imageSmoothingEnabled=false;const m=u?this.mid(u):{x:this.ax,y:this.ay},x=Math.round(m.x)-52,y=Math.round(Math.min(m.y,322-0))-36;c.translate(-x,-y);this.world(c,this.rt.t,x,104);return {cv,u,a:u&&u.a,wide:!!u&&(u.s==='p'||u.place.k==='lie'),cap:'',t:0,x:0,y:0};};
 g.snap=function(){if(this.ph!=='aim'||!this.live())return;const rt=this.rt,q=this.q,u=this.lock,t=rt.turn;this.shut=0.2;this.flash=1;Sound.tone(2100,0.03,'square',0.05,900);Sound.tone(700,0.05,'square',0.045,300,0.06);this.count=23;this.cntT=1.1;this.endDrag();
  if(!u){if(!t.demo)rt.slip();this.lost++;this.kenSays(SAY.sand);this.fly={p:this.catch1(null),t:0,drop:1};this.wait('talk',0.2,()=>this.back());return;}
  const p=this.catch1(u);
  if(u!==q.u){const e=u.id==='ken'?'Ken!':right(u.s==='k'?'m':u.s,u.a);p.cap=e;p.bad=1;this.fly={p,t:0,drop:1};
   if(q.k==='find'||q.k==='two'){rt.markMiss();rt.test(t.word.id,false);q.miss++;rt.fxWrong(438,this.midY()-24);if(q.miss>1)this.help=1;if(rt.failed){this.over=1;return;}this.talk={by:HER,s:e};S.speak(rt,[[HER,e]]);this.wait('talk',0.25,()=>{this.kenSays(SAY.not);this.wait('talk',0.2,()=>this.back());});}
   else{rt.slip();Sound.boing();this.lost++;if(this.lost>1)this.help=1;this.kenSays(SAY.who);this.wait('talk',0.2,()=>this.back());}return;}
  this.shot=p;
  if(q.k==='find'||q.k==='two'){p.cap=right(q.s,q.a);if(!t.missed&&!t.hint)rt.test(t.word.id,true);this.keep(p,p.cap,[[HER,p.cap]]);return;}
  /* the camera stays on them while she tries to say it */
  this.hold=u;this.options();this.askSay();this.ph='say';this.act=0;this.sayT=0;this.flip=0;this.mic=null;this.useMic=this.canHear();};
 g.back=function(){const q=this.q;this.fly=null;if(q.k==='say'&&q.u.id&&this.asked)this.talk=this.asked;else this.talk=this.asked;this.ph='aim';this.act=0;S.speak(this.rt,q.k==='say'?[[KEN,'Where is '+WHO[q.u.id][2]+'?']]:q.k==='still'?[[KEN,STILL(q.s,q.old.a)]]:[[KEN,this.asked.s]]);};
 g.keep=function(p,line,parts){const rt=this.rt,t=rt.turn;this.cards=null;this.hold=null;this.fly={p,t:0};this.taken++;rt.fxRight(438,this.midY()-24);if(t.special)rt.fxHearts(320,this.midY());this.talk={by:HER,s:line};S.speak(rt,parts);this.lastU=p.u;p.u.hop=0.3;
  this.wait('talk',0.55,()=>{rt.endTurn(t);if(t.demo){this.demoS=this.q.s;this.fly=null;this.next();return;}this.pics.push(p);this.fly.go=1;this.fly.t=0;this.light=rt.progress();Sound.place();
   const last=!rt.dir.q.length||(rt.dir.q.length===1&&rt.dir.q[0].phase==='finale');if(p.u.id==='ken'){this.wait('fly',0.75,()=>this.next());return;}
   if(last&&!this.rained){this.rained=1;this.kenSays(SAY.rain);this.rain=0.01;this.rainOn=1;[0,1,2].forEach(i=>Sound.tone(90-i*14,0.5,'sawtooth',0.035,50,i*0.16));this.wait('talk',1.6,()=>{this.rainOn=0;this.light=1;this.next();});return;}
   if(this.taken%2){this.wait('fly',0.75,()=>this.next());return;}this.kenSays(pick(SAY.good));this.wait('talk',0.25,()=>this.next());});};
 g.next=function(){this.talk=null;this.fly=null;this.cards=null;const n=this.rt.turn&&this.rt.turn.demo?0:this.level;this.stir(n);this.wait('gap',0.1,()=>this.turnOn());};
 /* three photos of Ken: the same beach, the same smile, and every time a little browner */
 g.finish=function(){if(this.over)return;this.over=1;this.cards=null;this.talk=null;this.show={t:0};this.kenSays(SAY.end);[523,659,784,1047,1319].forEach((f,i)=>Sound.tone(f,0.5,'sine',0.045,null,i*0.13));
  this.wait('talk',1,()=>{this.talk={by:HER,s:WHICH};S.speak(this.rt,[[HER,WHICH]]);this.wait('talk',1.5,()=>this.rt.endRound());});};
 g.onTimeUp=function(turn){const rt=this.rt,q=this.q,u=q.u;this.hush();if(this.fin.busy())this.fin.stop();this.endDrag();this.cards=null;this.fly=null;if(u.walk){u.x=u.walk.x;u.y=u.walk.y;u.walk=null;}const m=this.mid(u);this.ax=m.x;this.ay=m.y;this.cam=Math.max(this.c0,Math.min(this.c1,m.x-330));this.lock=u;this.lockT=1;this.hold=u;
  if(!this.answers||this.q.k==='find'||this.q.k==='two')this.answers=null;const s=q.k==='find'||q.k==='two'?right(q.s,q.a):(this.options(),this.answers.find(o=>o.ok).s);this.talk={by:HER,s};S.speak(rt,this.parts(s),true);rt.endTurn(turn);
  this.wait('talk',0.9,()=>{const p=this.catch1(u);p.cap=s;this.flash=1;this.hold=null;this.fly={p,t:0};this.pics.push(p);this.kenSays(SAY.late);this.wait('talk',0.3,()=>{this.fly.go=1;this.fly.t=0;this.wait('fly',0.7,()=>this.next());});});};

 /* ---------- the words under the photo ---------- */
 g.options=function(){const q=this.q,u=q.u,s=q.s,a=u.a,A0=ACT[a];let r;
  if(q.k==='ken')r=[{s:KENS[0],ok:1},{s:KENS[1],slip:1},{s:KENS[2],slip:1}];
  else if(q.k==='me')r=[{s:MINE,ok:1},{s:"I taking photos.",slip:1},{s:"I'm take photos.",slip:1}];
  else if(q.k==='still'){const yes='Yes, '+HE[s].toLowerCase()+' is.',no='No. '+right(s,a);r=q.same?[{s:yes,ok:1},{s:'Yes, '+HE[s].toLowerCase()+' does.',slip:1},{s:'No. '+right(s,pick(SOLO.filter(z=>z!==a))),lie:1}]:[{s:no,ok:1},{s:'No. '+HE[s]+' '+pick([A0.g,A0.b])+'.',slip:1},{s:yes,lie:1}];}
  else{const o=s==='m'?'f':'m',wrong=pick(SOLO.filter(z=>z!==a&&!(z==='music'&&a==='dance'))),slips=[HE[s]+' '+A0.g+'.',HE[s]+' is '+A0.b+'.',HE[s]+' '+A0.b+'.'];r=[{s:right(s,a),ok:1},{s:pick(slips),slip:1},Math.random()<0.55||this.level>2?{s:right(o,a),he:1}:{s:right(s,wrong),lie:1}];}
  this.answers=shuffle(r);};
 g.parts=function(s){const m=/^No\. (.+)$/.exec(s);return m?[[HER,'No.'],[HER,m[1]]]:[[HER,s]];};
 g.askSay=function(){const q=this.q;if(q.k==='me'){this.talk={by:q.u.id,s:WAVES,ask:1};S.speak(this.rt,[[q.u.id,WAVES]]);q.u.hop=0.3;return;}const s=q.k==='ken'?SAY.am:q.k==='still'?STILL(q.s,q.old.a):DOING[q.s];this.talk={by:KEN,s,ask:1};this.nod=0.3;S.speak(this.rt,[[KEN,s]],this.rt.dir.slow);};
 g.canHear=function(){const H=window.Hear;if(window.TEST||this.rt.auto||micOff||!H||!H.listen)return false;try{const own=!!(H.builtIn&&H.builtIn()),down=window.Formats&&Formats.mic&&Formats.mic.down?Formats.mic.down():'';return !!(H.can?H.can():H.ok)&&!down&&(own||String(location.protocol)!=='file:');}catch(e){return false;}};
 g.hush=function(){const m=this.mic;this.mic=null;if(m&&m.api&&m.api.stop)try{m.api.stop();}catch(e){}};
 g.listen=function(){if(this.mic||this.ph!=='say')return;const m=this.mic={hot:0,heard:''},mine=()=>this.mic===m&&!this.rt.dead,ok=this.answers.find(o=>o.ok);this.talk=null;this.rt.talkT=0;
  try{m.api=window.Hear.listen({choices:this.answers.map(o=>o.s),listening:()=>{if(mine())m.hot=1;},heard:s=>{if(mine())m.heard=s;},fits:gs=>mine()&&gs.some(s=>window.Hear.sim(s,ok.s)>=0.75),
   done:r=>{if(!mine())return;this.mic=null;if(r&&r.error&&/not-allowed|service|audio-capture/.test(r.error)){micOff=r.error;this.useMic=false;}this.turnCards();}});}catch(e){micOff='broken';this.mic=null;this.useMic=false;}};
 g.turnCards=function(){if(this.ph!=='say')return;this.hush();this.cards=this.answers;this.flip=0;this.ph='ans';this.act=0;Sound.place();if(!this.talk){const q=this.q;this.talk={by:q.k==='me'?q.u.id:KEN,s:q.k==='me'?WAVES:q.k==='ken'?SAY.am:q.k==='still'?STILL(q.s,q.old.a):DOING[q.s],ask:1};}};
 g.choose=function(i){const o=this.cards&&this.cards[i];if(!o||o.off||this.ph!=='ans'||!this.live())return;const rt=this.rt,t=rt.turn,b=this.box[i];
  if(!o.ok){o.off=1;rt.markMiss();rt.test(t.word.id,false);this.q.miss++;rt.fxWrong(b.x+b.w/2,b.y);if(this.q.miss>1)this.help=1;if(rt.failed){this.over=1;return;}this.kenSays(o.slip?SAY.slip:SAY.look);this.wait('talk',0.2,()=>{this.talk=null;this.ph='say';this.turnCards();this.flip=1;});return;}
  o.done=1;if(!t.missed&&!t.hint)rt.test(t.word.id,true);this.shot.cap=o.s;this.keep(this.shot,o.s,this.parts(o.s));};
 g.onHear=function(){if(!this.live())return;if(this.ph==='aim'){const q=this.q;S.speak(this.rt,q.k==='say'?[[KEN,'Where is '+WHO[q.u.id][2]+'?'],[KEN,DOING[q.s]]]:[[KEN,this.asked.s]]);this.nod=0.3;}else this.askSay();};
 /* a hint: an arrow on the viewfinder points to the person; a wrong caption goes away */
 g.onHint=function(){const t=this.rt.turn;if(!this.live()||!t||t.hint)return;this.rt.hint();this.help=1;if(this.ph==='say')this.turnCards();if(this.cards){const w=this.cards.filter(o=>!o.ok&&!o.off);if(w.length>1)w[0].off=1;}};

 /* ---------- her fingers ---------- */
 g.inShut=function(x,y){return Math.hypot(x-this.sb.x,y-this.sb.y)<=this.sb.r+7;};
 g.endDrag=function(){this.drag=null;};
 g.onDown=function(x,y){if(!this.live())return false;
  if(this.ph==='say'){if(P.inBox(this.box[2],x,y,4)){if(this.useMic){if(this.mic)this.turnCards();else this.listen();}else this.turnCards();return true;}if(P.inBox(this.box[1],x,y,4)||P.inBox(this.box[0],x,y,4)){this.turnCards();return true;}return false;}
  if(this.ph==='ans'){for(let i=0;i<3;i++)if(P.inBox(this.box[i],x,y,4)){this.choose(i);return true;}return false;}
  if(this.inShut(x,y)){this.snap();return true;}
  this.drag={x,y,x0:x,y0:y,mv:0};return true;};
 g.onMove=function(x,y){const d=this.drag;if(!d)return;d.x=x;d.y=y;if(Math.hypot(x-d.x0,y-d.y0)>9)d.mv=1;};
 g.onUp=function(){this.drag=null;};
 g.targets=function(){if(!this.live())return [];if(this.ph==='say')return [Object.assign({id:'c2'},this.box[2]),{id:'c1',x:this.box[0].x,y:this.cy,w:416,h:this.ch}];if(this.ph==='ans')return this.cards.map((o,i)=>Object.assign({id:'c'+i,off:o.off},this.box[i])).filter(o=>!o.off);
  const b=this.sb,o=[{id:'snap',x:b.x-b.r,y:b.y-b.r,w:b.r*2,h:b.r*2}];this.us.forEach((u,i)=>{const m=this.mid(u),x=this.sx(m.x),y=m.y-this.sy;if(!u.walk&&x>24&&x<556&&y>48)o.push({id:'u'+i,x:x-18,y:y-26,w:36,h:52});});
  if(this.cam>this.c0+4)o.push({id:'left',x:4,y:this.midY()-24,w:30,h:48});if(this.cam<this.c1-4)o.push({id:'right',x:606,y:this.midY()-24,w:30,h:48});return o;};
 g.pick=function(id){if(id==='snap'){this.snap();return;}if(id==='left'||id==='right'){this.ax=Math.max(40,Math.min(WW-40,this.ax+(id==='left'?-330:330)));this.ay=250;this.seek=1;return;}
  if(id[0]==='u'){const u=this.us[+id.slice(1)];if(u&&this.ph==='aim'){const m=this.mid(u);this.ax=m.x;this.ay=m.y;this.rt.selId='snap';}return;}const q=this.targets().find(o=>o.id===id);if(q)this.onDown(q.x+q.w/2,q.y+q.h/2);};

 /* ---------- the clockwork ---------- */
 g.midY=function(){return Math.round((46+this.rt.vw.top+this.fl)/2);};
 g.update=function(dt){const rt=this.rt,sp=Math.max(0.9,rt.speed()),d=this.drag;S.toastStep(this,dt);
  for(const k of['flash','shut','nod'])if(this[k]>0)this[k]=Math.max(0,this[k]-dt*(k==='flash'?3.2:1));if(this.cntT>0){this.cntT-=dt;if(this.cntT<=0)this.count=24;}
  this.rain+=((this.rainOn?1:0)-this.rain)*(1-Math.pow(0.08,dt));if(this.show)this.show.t+=dt;if(this.fly)this.fly.t+=dt;if(this.cards&&this.ph==='ans'&&this.flip<1)this.flip=Math.min(1,this.flip+dt*4);
  this.lens+=((/say|ans/.test(this.ph)||this.hold?1:0)-this.lens)*(1-Math.pow(0.001,dt));
  /* the camera: the lens goes to her finger (a little above it while she drags), the beach goes past at the edges */
  if(this.ph==='aim'&&d){const gx=d.x,gy=d.y-(d.mv?S.holdY()*1.6:0),e=150,v=gx<e?-(e-gx)/e:gx>640-e?(gx-640+e)/e:0;if(v&&(d.mv||(d.t=(d.t||0)+dt)>0.18))this.cam+=v*Math.abs(v)*620*dt+v*160*dt;this.cam=Math.max(this.c0,Math.min(this.c1,this.cam));
   const k=1-Math.pow(0.00002,dt);this.ax+=(gx+this.cam-this.ax)*k;this.ay+=(gy+this.sy-this.ay)*k;this.seek=0;}
  else if(this.ph!=='gap'||1){const u=this.hold||this.lock;if(u&&this.us.indexOf(u)>=0){const m=this.mid(u),k=1-Math.pow(0.004,dt);this.ax+=(m.x-this.ax)*k;this.ay+=(m.y-this.ay)*k;}
   const x=this.ax-this.cam,to=x<170?this.ax-170:x>470?this.ax-470:this.cam,q=Math.max(this.c0,Math.min(this.c1,to));this.cam+=(q-this.cam)*(1-Math.pow(0.01,dt));}
  this.ax=Math.max(20,Math.min(WW-20,this.ax));this.ay=Math.max(120,Math.min(318,this.ay));
  /* what is in the frame */
  let best=null,bd=1e9;if(this.ph==='aim'||this.hold)for(const u of this.us){if(u.walk)continue;const m=this.mid(u),dx=Math.abs(m.x-this.ax),dy=Math.abs(m.y-this.ay),q=u===this.lock?1.35:1;if(dx<(u.s==='p'?36:25)*q&&dy<34*q){const z=dx+dy*0.7;if(z<bd){bd=z;best=u;}}}
  if(this.hold)best=this.hold;if(best!==this.lock){this.lock=best;this.lockT=0;if(best&&this.ph==='aim'){Sound.tone(1320,0.05,'sine',0.05);Sound.tone(1760,0.06,'sine',0.04,null,0.06);}}if(this.lock)this.lockT+=dt;
  /* the people */
  for(const u of this.us){if(u.hop>0)u.hop-=dt;if(u.walk){const dx=u.walk.x-u.x,dy=u.walk.y-u.y,q=Math.hypot(dx,dy),v=(u.fast?150:78)*dt;u.d=(u.d||0)+v;u.row=Math.abs(dx)>=Math.abs(dy)?(dx<0?1:2):(dy<0?3:0);if(q<=v){u.x=u.walk.x;u.y=u.walk.y;u.walk=null;u.fast=0;if(u.a==='swim'&&this.seen(u))Sound.tone(500,0.12,'sine',0.03,200);}else{u.x+=dx/q*v;u.y+=dy/q*v;}}}
  /* level 3: the one she looks for takes their book and goes to another place */
  if(this.ph==='aim'&&this.level>2&&this.q&&!rt.turn.demo&&/find|say|still/.test(this.q.k)&&!rt.isAuto()){this.strollT+=dt;const u=this.q.u;if(this.strollT>7&&this.lock!==u&&!u.walk&&!this.moved0){this.moved0=u;const old=u.place;u.place={i:-1,x:-999,y:0,k:''};const p=this.free(u.a,old);u.place=old;if(p)this.go(u,p,u.a);}}if(this.ph!=='aim')this.moved0=null;
  if(rt.turn&&!rt.turn.done&&!(rt.talkT>0.05)&&(!/^(aim|say|ans)$/.test(this.ph)||this.mic||(this.q&&this.q.u&&this.q.u.walk)))rt.talkT=0.05;
  if(/^(gap|look|talk|fly)$/.test(this.ph)){const quiet=this.ph!=='talk'&&this.ph!=='look'||!(rt.talkT>0.06);if(quiet){this.w-=dt*sp;if(this.w<=0&&this.then){const f=this.then;this.then=null;f();}}}
  else if(this.ph==='say'){this.sayT+=dt;if(this.sayT>12&&!this.mic&&!rt.isAuto()&&!(rt.talkT>0))this.turnCards();}
  this.auto(dt);this.fin.step(dt);};
 /* self-play: the same slides and presses she makes */
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(f.busy()||rt.talkT>0.06||!this.live())return;const demo=!!rt.turn.demo;this.act+=dt;if(this.act<(demo?0.5:0.3))return;this.act=0;
  const bad=!!(rt.auto&&rt.err&&!demo&&Math.random()<rt.err),go=(x,y,w,x2,y2)=>f.go(x2==null?[[x,y,w||0.08]]:[[x,y,0.02],[x2,y2,w||0.1]],null,demo?460:820);
  if(this.ph==='say'){const b=this.box[2];go(b.x+b.w/2,b.y+b.h/2);return;}
  if(this.ph==='ans'){let i=this.cards.findIndex(o=>o.ok);if(bad){const w=this.cards.map((o,j)=>j).filter(j=>!this.cards[j].ok&&!this.cards[j].off);if(w.length)i=pick(w);}const b=this.box[i];go(b.x+b.w/2,b.y+b.h/2);return;}
  if(!this.wrongU&&bad&&/find|two/.test(this.q.k))this.wrongU=pick(this.us.filter(u=>u!==this.q.u&&!u.walk&&u.s!=='k'&&this.seen(u)));const u=this.wrongU&&this.us.indexOf(this.wrongU)>=0?this.wrongU:this.q.u;if(u.walk&&u===this.q.u&&this.seen(u))return;
  if(this.lock===u){this.wrongU=null;go(this.sb.x,this.sb.y);return;}const m=this.mid(u),x=this.sx(m.x),y=Math.max(110,Math.min(this.fl-60,m.y-this.sy));if(x<36)go(200,y,0.35,24,y);else if(x>540)go(440,y,0.35,616,y);else go(x,y,0.12);};

 /* ---------- the picture ---------- */
 g.back0=function(){const im=pic(BG),v=this.rt.vw,H=Math.ceil(v.H)+2;if(this.bg&&this.bg.ok===!!im)return this.bg;const cv=document.createElement('canvas');cv.width=WW;cv.height=H;const q=cv.getContext('2d');q.imageSmoothingEnabled=false;R(q,0,0,WW,H,'#ecd6ac');if(im){const y=-this.sy;q.drawImage(im,0,y);if(y>0)q.drawImage(im,0,0,WW,3,0,0,WW,y+1);for(let yy=y+360,k=0;yy<H;yy+=14,k++){q.save();q.translate(0,yy+(k%2?0:14));q.scale(1,k%2?1:-1);for(let x=-((k*47)%126),j=0;x<WW;x+=126,j++){q.save();q.translate(x+(j%2?126:0),0);q.scale(j%2?-1:1,1);q.drawImage(im,282,345,126,14,0,0,126,14);q.restore();}q.restore();}}this.bg={cv,ok:!!im,sy:this.sy};return this.bg;};
 /* the whole beach in its own pixels; x0, w: the part that is needed */
 g.world=function(c,t,x0,w){const b=this.back0();x0=Math.max(0,Math.floor(x0));const w1=Math.min(WW-x0,Math.ceil(w)+2);if(w1<=0)return;c.imageSmoothingEnabled=false;c.drawImage(b.cv,x0,0,w1,b.cv.height,x0,b.sy,w1,b.cv.height);
  /* light on the water, gulls, and cloud shadows that slide over the sand */
  for(let i=0;i<70;i++){const x=Math.floor(hash(i)*WW),y=112+Math.floor(hash(i+99)*46),k=(t*0.5+hash(i+7))%1;if(x<x0-4||x>x0+w1||k>0.35)continue;const q=Math.sin(k/0.35*Math.PI);if(this.solid(x,y))continue;c.globalAlpha=q*0.9;R(c,x-1,y,3,1,'#ffffff');if(q>0.7)R(c,x,y-1,1,3,'#ffffff');c.globalAlpha=1;}
  const gl=pic(GULL);if(gl&&this.rain<0.4)for(let i=0;i<4;i++){const x=(i*430+t*(14+i*3))%(WW+60)-30,y=66+i*9+Math.sin(t*1.3+i)*5;c.drawImage(gl,Math.sin(t*4+i*2)>0.3?188:160,44,24,9,Math.round(x),Math.round(y),24,9);}
  if(this.light<0.95)for(let i=0;i<3;i++){const x=(i*640+t*11)%(WW+400)-200,y=236+i*30;c.globalAlpha=0.07+0.06*this.light;c.fillStyle='#3c3660';for(let j=-22;j<22;j+=2){const k=Math.round(130*Math.sqrt(1-j*j/484)/6)*6;c.fillRect(Math.round(x)-k,y+j,k*2,2);}c.globalAlpha=1;}
  this.us.slice().sort((a,b)=>a.y-b.y).forEach(u=>{if(u.x>x0-70&&u.x<x0+w1+70)this.man(c,u,t);});
  /* morning, a grey three o'clock, then gold */
  const l=this.light,mul=(f,a)=>{c.save();c.globalCompositeOperation='multiply';c.globalAlpha=a;R(c,x0,this.sy,w1,b.cv.height,f);c.restore();};if(l>=1)mul('#ffd9a0',0.75);else if(l>0.45)mul('#c4c0d6',(l-0.45)*1.1);if(this.rain>0.03){mul('#8f92b4',0.55*this.rain);
   c.globalAlpha=0.8*this.rain;for(let i=0;i<w1/5;i++){const x=x0+(i*97.3)%w1,y=this.sy+((t*(2.2+(i%5)*0.2)+i*0.619)%1)*(b.cv.height+20)-10;R(c,Math.round(x),Math.round(y),1,7,i%3?'#cfe0ee':'#ffffff');}for(let i=0;i<w1/16;i++){const k=(t*2.3+i*0.37)%1,x=x0+(i*131+Math.floor(t*2.3+i*0.37)*67)%w1,y=196+(i*47+Math.floor(t*2.3+i*0.37)*29)%120,r=1+Math.round(k*4);R(c,x-r,y,2,1,'#fff');R(c,x+r-1,y,2,1,'#fff');}c.globalAlpha=1;}};
 g.solid=function(x,y){return x>48&&x<236||x>278&&x<376||x>470&&x<592||x>624&&x<784||x>866&&x<980||x>1006&&x<1102||x>1210&&x<1345||x>1355||y>150&&x>365&&x<445||y<116&&(x<380||x>800&&x<1225);};
 /* one pose of a person: z is the row of the sheet and the frame */
 const body=(c,id,x,y,row,fr,o)=>{const im=sheet(id,o&&o.talk);if(!im)return;const X=Math.round(x)-24,Y=Math.round(y)-63;c.drawImage(im,(fr||0)*48,(row||0)*64,48,64,X,Y,48,64);};
 const sitting=(c,id,x,y)=>{const im=sheet(id);if(!im)return;const X=Math.round(x)-24,Y=Math.round(y)-63;c.drawImage(im,0,0,48,46,X,Y+5,48,46);c.drawImage(im,0,54,48,10,X,Y+50,48,10);};
 const note=(c,x,y,t,sh,red)=>{for(let i=0;i<2;i++){const k=(t*0.55+sh+i*0.5)%1,q=i^(red?1:0);c.globalAlpha=k<0.8?1:(1-k)*5;bit(c,q?102:92,18,q?11:9,10,x+(i?12:-20)+Math.sin(t*3+i*2)*3,y-k*20);c.globalAlpha=1;}};
 g.one=function(c,id,a,k,x,y,t,sh,flip){const s=Math.floor(t*2+sh)%2;
  if(a==='swim'){const p=(t*0.35+sh)%2,go=p<1,dx=(go?p:2-p)*34-17,X=Math.round(x+dx),bob=Math.round(Math.sin(t*3+sh)),im=sheet(id);if(!im)return;c.globalAlpha=0.35;for(let j=0;j<4;j++)R(c,X-16+j*3,y+5+j,32-j*6,1,'#0d4f66');c.globalAlpha=1;c.drawImage(im,0,(go?2:1)*64,48,35,X-24,y-28+bob,48,35);
   /* the water closes round the shoulders: a dip, a bright rim, and two rings that open behind */
   const D=go?1:-1;for(let i=-15;i<=15;i++){const e=Math.round(Math.sqrt(1-i*i/256)*3)+3+(Math.floor(i/3+t*3)%2?0:1);R(c,X+i,y+e,1,1,'#ffffff');R(c,X+i,y+e+1,1,2,'#6fe0d2');R(c,X+i,y+e+3,1,1,'#2bbcbf');}
   for(let j=0;j<2;j++){const e=(t*0.7+j*0.5)%1,rr=16+e*12;c.globalAlpha=(1-e)*0.9;R(c,Math.round(X-rr),y+4+Math.round(e*2),6,1,'#e9fffd');R(c,Math.round(X+rr-6),y+4+Math.round(e*2),6,1,'#e9fffd');c.globalAlpha=1;}
   const u=(t*1.4+sh)%1;if(u<0.55){const e=Math.sin(u/0.55*Math.PI)*8;for(let i=0;i<4;i++)R(c,Math.round(X+D*(13+i*3)),Math.round(y+2-e*(1-i*0.22)),2,2,i%2?'#ffffff':'#bff3ee');}return;}
  if(a==='sleep'){const br=Math.sin(t*1.7+sh)>0?1:0;
   if(k==='lie'){const im=sheet(id);c.globalAlpha=0.24;R(c,x-31,y+1,62,4,'#3a1a08');c.globalAlpha=1;if(im){c.save();c.translate(Math.round(x)-32,Math.round(y)+15);c.rotate(-Math.PI/2);c.drawImage(im,0,0,48,64,0,0,48,64);c.restore();}
    c.save();c.translate(Math.round(x)-25,Math.round(y)+7);c.rotate(-Math.PI/2);bit(c,100,74,32,11,0,3+br);c.restore();}
   else{sitting(c,id,x,y);bit(c,100,74,32,11,x-16,y-49+br);}
   for(let i=0;i<3;i++){const q=(t*0.4+i/3+sh)%1,X=(k==='lie'?x-18:x+14)+q*14+Math.sin(q*9)*2,Y=(k==='lie'?y-14:y-48)-q*22;c.globalAlpha=q<0.75?1:(1-q)*4;letter(c,q>0.45?'Z':'z',X,Y,q>0.45?16:13,'#dff1ff');c.globalAlpha=1;}return;}
  if(k!=='sit')shade(c,x,y,12);
  if(a==='fish'){const D=flip?-1:1,b=Math.sin(t*2+sh),pull=(t*0.2+sh)%1<0.12?1:0,fx=x+D*40,fy=y-36+Math.round(b)+(pull?3:0),tx=x+D*36,ty=y-66+(pull?5:0);body(c,id,x,y,flip?1:2,0);for(let i=0;i<=30;i++){const q=i/30;R(c,Math.round(x+D*4+(tx-x-D*4)*q),Math.round(y-27+(ty-y+27)*q-Math.sin(q*Math.PI)*3),q<0.35?2:1,q<0.35?2:1,q<0.3?'#4a2a18':'#7a4a28');}
   c.globalAlpha=0.9;for(let i=0;i<(fy-ty);i+=1)R(c,Math.round(tx+(fx-tx)*i/(fy-ty)),ty+i,1,1,i%3?'#f3f5f6':'#cfe0ee');c.globalAlpha=1;R(c,fx-1,fy-2,3,3,'#e5483c');R(c,fx-1,fy+1,3,2,'#ffffff');const r=4+((t*6+sh)%5);R(c,fx-r,fy+3,3,1,'#e9fffd');R(c,fx+r-2,fy+3,3,1,'#e9fffd');bit(c,40,18,12,7,x-D*22-6,y-6);return;}
  if(a==='dance'){const f=Math.floor(t*3.4+sh)%8,row=[0,1,3,2,0,2,3,1][f],h=Math.round(Math.abs(Math.sin((t*3.4+sh)*Math.PI))*5),dx=Math.round(Math.sin((t*3.4+sh)*Math.PI/4)*5);body(c,id,x+dx,y-h,row,f%2?1:3);note(c,x,y-50,t,sh,1);return;}
  if(k==='sit')sitting(c,id,x,y);else body(c,id,x,y-(a==='music'&&s?1:0),0,0);const yy=(k==='sit'?y+4:y)+(id==='kid1'?5:id==='kid2'?10:0);
  if(a==='read')bit(c,(t*0.45+sh)%1<0.1?24:0,0,22,14,x-11,yy-36);
  else if(a==='write'){bit(c,48,0,18,14,x-12,yy-36);bit(c,68,0,9,9,x+Math.round(((t*1.2+sh)%1)*8)-3,yy-41+(s?1:0)+Math.floor((t*0.3+sh)%1*6));}
  else if(a==='eat'){const q=(t*0.8+sh)%1,up=q<0.5?Math.sin(q*2*Math.PI):0;bit(c,80,0,16,11,x-9,yy-31);bit(c,98,0,8,q<0.5?12:7,x+2,yy-39-Math.round(up*7));}
  else if(a==='music'){bit(c,124,0,34,15,x-14,yy-36);R(c,x-1+(s?2:0),yy-28,3,4,'#e8b48c');note(c,x+4,yy-54,t,sh,0);}
  else if(a==='photo'){bit(c,160,0,17,11,x-8,yy-46);const q=(t*0.3+sh)%1;if(q<0.045)bit(c,180,0,15,13,x-7,yy-49);}
  else if(a==='cook'){const q=(t*0.75+sh)%1;bit(c,0,18,28,16,x-12,y-13);if(q<0.45){const e=Math.sin(q/0.45*Math.PI);bit(c,40,18,12,6,x-9,y-18-Math.round(e*17),q>0.22);}else bit(c,40,18,12,6,x-9,y-18);bit(c,30,18,8,11,x+11,y-32+(q<0.2?-3:0));for(let i=0;i<4;i++){const e=(t*0.6+i*0.25+sh)%1;c.globalAlpha=0.6*(1-e);R(c,Math.round(x-6+i*3+Math.sin(e*7+i)*3),Math.round(y-22-e*24),2+(e*3|0),2+(e*3|0),'#ffffff');}c.globalAlpha=1;}
  else if(a==='pack'){bit(c,56,18,26,20,x+14,y-16);const q=(t*0.7)%1;if(q<0.5){const e=q*2;R(c,Math.round(x+8+e*18),Math.round(y-26-Math.sin(e*Math.PI)*14),8,6,INK);R(c,Math.round(x+9+e*18),Math.round(y-25-Math.sin(e*Math.PI)*14),6,4,e*7%2<1?'#f49eab':'#fae488');}}};
 g.man=function(c,u,t){const x=Math.round(u.x),up=u.hop>0?Math.round(Math.sin(u.hop/0.3*Math.PI)*6):0,ids=Array.isArray(u.id)?u.id:[u.id];
  if(u.walk){ids.forEach((id,i)=>{const X=x+(ids.length>1?i*32-16:0),im=sheet(id),wet=u.y<176;if(wet&&im){c.drawImage(im,(Math.floor(u.d/11)%4)*48,u.row*64,48,34,X-24,Math.round(u.y)-34,48,34);R(c,X-12,Math.round(u.y),24,1,'#e9fffd');return;}shade(c,X,u.y,11);body(c,id,X,u.y,u.row,Math.floor(u.d/11)%4);});return;}
  if(u.wave){const h=Math.round(Math.abs(Math.sin(t*5))*4),talk=this.talk&&this.talk.by===u.id&&this.rt.talkT>0;shade(c,x,u.y,11);body(c,u.id,x,u.y-h,0,talk?2+Math.floor(t*7)%2:0,{talk});if(!/say|ans/.test(this.ph)&&!this.hold)P.mark(c,'!',x,u.y-62,null,t);return;}
  ids.forEach((id,i)=>this.one(c,id,u.a,u.place.k,x+(ids.length>1?i*36-18:0),Math.round(u.y)-up,t,u.sh+i*0.5,ids.length>1?i:u.a==='fish'));};

 /* a printed photo: k how big (1 = its own pixels), with or without the words */
 g.photo=function(c,p,x,y,k,o){o=o||{};const w=Math.round(104*k)+10,h=Math.round(68*k)+(p.cap&&k>1?30:12);c.save();c.translate(Math.round(x),Math.round(y));if(o.rot)c.rotate(o.rot);step(c,-w/2+3,-h/2+4,w,h,'rgba(26,12,5,0.35)');R(c,-w/2-1,-h/2-1,w+2,h+2,INK);R(c,-w/2,-h/2,w,h,'#fffaf0');R(c,-w/2,h/2-2,w,2,'#e2d3b8');c.drawImage(p.cv,-w/2+5,-h/2+5,Math.round(104*k),Math.round(68*k));if(p.cap&&k>1.4)text(c,p.cap,0,h/2-13,16,p.bad?'#b0282e':'#23365e','center');c.restore();};
 g.slot=function(i){const n=Math.max(8,this.plan0.length+1),v=this.rt.vw;return {x:232+(i%n)*(396/(n-1))*0.98,y:66+v.top+Math.round(Math.sin(i*1.7)*2)};};
 g.thumb=function(c,p,i,t){const s=this.slot(i),sw=Math.sin(t*1.6+i*1.3)*0.035,w=44,h=40;c.save();c.translate(Math.round(s.x),s.y-20);c.rotate(sw);R(c,-w/2+2,4,w,h,'rgba(26,12,5,0.3)');R(c,-w/2-1,1,w+2,h+2,INK);R(c,-w/2,2,w,h,'#fffaf0');if(p.wide){c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(p.cv,14,2,76,62,-19,5,38,31);c.imageSmoothingEnabled=false;}else c.drawImage(p.cv,33,8,38,31,-19,5,38,31);bit(c,84,18,6,9,-3,-4);c.restore();};
 g.rope=function(c){const y=46+this.rt.vw.top,x0=204,x1=640+Math.ceil(this.rt.vw.r);let ly=null;for(let x=x0;x<x1;x+=2){const yy=Math.round(y+Math.sin((x-x0)/(640-x0)*Math.PI)*5);R(c,x,yy-1,2,3,INK);R(c,x,yy,2,1,'#e6c48a');ly=yy;}};
 g.draw=function(c,t){const rt=this.rt,v=rt.vw,l=-v.l,W=Math.ceil(v.W)+1,sy=this.sy,cam=Math.round(this.cam),turn=rt.turn,LW=this.LW,LH=this.LH;
  const scene=()=>{c.save();c.translate(-cam,-sy);this.world(c,t,cam-v.l,W);c.restore();};scene();
  if(this.show){this.gallery(c,t);this.fin.draw(c);return;}
  const aim=this.ph==='aim'||this.ph==='say'||this.ph==='ans'||this.hold||this.lens>0.03||/look|gap|talk|fly/.test(this.ph),hot=!!this.lock,help=this.help||turn&&turn.demo;
  if(aim){c.globalAlpha=(this.level>2?0.44:this.level>1?0.3:0.17)*(help?0.7:1);R(c,l,0,W,Math.ceil(v.H),'#141c33');c.globalAlpha=1;}
  /* the string of photos */
  this.rope(c);this.pics.forEach((p,i)=>{if(this.fly&&this.fly.p===p)return;if(i<this.pics.length-this.slots())return;this.thumb(c,p,i%this.slots(),t);});
  if(aim&&!(this.fly&&!this.fly.drop)){
   /* the viewfinder */
   const e=this.lens,hx=this.box[0].x+362,hy=Math.max(48+v.top+LH/2,(46+v.top+this.cy)/2-6),x0=Math.max(LW/2+6,Math.min(634-LW/2,this.ax-this.cam)),y0=Math.max(48+v.top+LH/2,Math.min(this.fl-LH/2-6,this.ay-sy)),cx=Math.round(x0+(hx-x0)*e),cy=Math.round(y0+(hy-y0)*e),x=cx-LW/2,y=cy-LH/2;this.lx=cx;this.ly=cy;
   const box=(m,f)=>{c.fillStyle=f;c.fillRect(x-m+6,y-m,LW+2*m-12,LH+2*m);c.fillRect(x-m+3,y-m+1,LW+2*m-6,LH+2*m-2);c.fillRect(x-m+1,y-m+3,LW+2*m-2,LH+2*m-6);c.fillRect(x-m,y-m+6,LW+2*m,LH+2*m-12);};
   c.globalAlpha=0.3;c.translate(3,5);box(9,'#0c0a14');c.translate(-3,-5);c.globalAlpha=1;box(9,INK);box(8,'#5b6572');box(7,'#39424e');box(4,'#232a35');box(1,'#0c0f16');R(c,x+4,y-7,LW-8,1,'#8794a3');
   c.save();c.beginPath();c.rect(x+4,y,LW-8,LH);c.rect(x+1,y+2,LW-2,LH-4);c.rect(x,y+4,LW,LH-8);c.clip();c.translate(cx,cy);c.scale(2,2);const ax=Math.round(this.ax*2)/2,ay=Math.round(this.ay*2)/2;c.translate(-ax,-ay);this.world(c,t,ax-LW/4-1,LW/2+2);c.restore();
   /* corners that close when somebody is in the frame, a cross, and the film counter */
   const on=hot?Math.min(1,this.lockT*6):0,col=hot?'#7dff9a':'#ffffff',m=Math.round(15-on*5+(hot?0:Math.sin(t*3)*1.5)),q=22;for(const [a,b]of[[0,0],[1,0],[0,1],[1,1]]){const X=a?x+LW-m:x+m,Y=b?y+LH-m:y+m,dx=a?-1:1,dy=b?-1:1;for(const [w,f]of[[4,'rgba(12,15,22,0.6)'],[2,col]]){const z=(w-2)/2;R(c,Math.min(X,X+dx*q)-z,Y-(b?2:0)-z,q+2*z,2+2*z,f);R(c,X-(a?2:0)-z,Math.min(Y,Y+dy*q)-z,2+2*z,q+2*z,f);}}
   if(!hot&&this.ph==='aim'){R(c,cx-7,cy-0.5,5,1,'#ffffff');R(c,cx+3,cy-0.5,5,1,'#ffffff');R(c,cx,cy-7,1,5,'#ffffff');R(c,cx,cy+3,1,5,'#ffffff');}
   R(c,x+LW-34,y+LH-24,26,18,'#0c0f16');text(c,String(this.count),x+LW-21,y+LH-14.5+(this.cntT>0?Math.sin(this.cntT*30)*0.6:0),18,'#ff9a4a','center','J');if(Math.sin(t*4)>0){R(c,x+10,y+LH-15,5,5,'#e5483c');}
   if(help&&this.ph==='aim'&&this.q&&this.q.u&&this.lock!==this.q.u){const u=this.mid(this.q.u),a=Math.atan2(u.y-this.ay,u.x-this.ax),k=Math.sin(t*7)*3,px=cx+Math.cos(a)*(LW/2-20+k),py=cy+Math.sin(a)*(LH/2-20+k);c.save();c.translate(px,py);c.rotate(a);for(let i=0;i<11;i++){R(c,-3+i,-11+i,2,22-2*i,INK);}for(let i=0;i<9;i++)R(c,-2+i,-8+i,2,16-2*i,GOLD);c.restore();}}
  if(help&&this.ph==='aim'&&this.q&&this.q.u&&this.lock!==this.q.u){const u=this.mid(this.q.u),x=this.sx(u.x);if(x>-20&&x<660&&Math.abs(x-this.lx)>LW/2+20)S.ring(c,x,u.y-sy,26,t);}
  this.kenHere(c,t);this.lower(c,t);
  const f=this.fly;if(f){const p=f.p,cx=330,cy=this.midY()+4,k0=this.big?2.4:2;if(f.go){const i=this.pics.indexOf(p)%this.slots(),s=this.slot(i),e=Math.min(1,f.t/0.5),q=e*e*(3-2*e);if(e>=1)this.thumb(c,p,i,t);else this.photo(c,p,cx+(s.x-cx)*q,cy+(s.y-cy)*q-Math.sin(q*Math.PI)*24,k0+(0.4-k0)*q,{rot:-0.03+q*0.1});}
   else{const e=Math.min(1,f.t/0.22),fall=f.drop&&f.t>1.5?Math.pow((f.t-1.5)*2,2)*150:0;this.photo(c,p,cx,cy+(1-e)*30+fall,k0*(0.8+0.2*e),{rot:-0.03+fall*0.0015});}}
  if(this.flash>0){c.globalAlpha=Math.min(0.85,this.flash);R(c,l,0,W,Math.ceil(v.H),'#fffdf4');c.globalAlpha=1;}
  this.says(c,t);S.toastDraw(c,this,320,this.cy-32);this.fin.draw(c);};
 g.slots=function(){return Math.max(8,this.plan0.length+1);};
 /* Ken beside her, near the camera; he runs into his own last photo */
 g.kenHere=function(c,t){if(this.ken&&!this.show)return;const k=this.big?3:2,x=this.big?64:46,feet=this.fl+(this.big?44:40)-Math.round(this.lens*(this.ch-(this.big?0:8))),hop=this.nod>0?Math.round(Math.sin(this.nod/0.3*Math.PI)*5):0,talk=this.talk&&this.talk.by===KEN&&this.rt.talkT>0;S.host(c,'si-ken',x,feet-hop,k,{row:talk||/say|ans|talk/.test(this.ph)?0:2,talk,t});};
 /* what is said, and the photo Ken holds up when he means one person */
 g.says=function(c,t){const rt=this.rt,q=this.q,tk=this.talk,k=this.big?3:2,ex=this.big?112:88,ph=/say|ans/.test(this.ph)||this.hold,turn=rt.turn;if(!q||this.ph==='gap')return;
  if((q.k==='say'||q.k==='still')&&this.ph!=='fly'&&!(this.fly&&!this.fly.drop)){const y=this.fl-(ph?this.ch+(this.big?200:146):this.big?196:140),x=this.big?52:42,b=Math.sin(t*2)*1.5;c.save();c.translate(x,y+b);c.rotate(-0.05);const w=this.big?66:54,h=this.big?72:58;R(c,-w/2+3,-h/2+4,w,h,'rgba(26,12,5,0.35)');R(c,-w/2-1,-h/2-1,w+2,h+2,INK);R(c,-w/2,-h/2,w,h,'#fffaf0');const im=q.k==='say'&&pic(C+'face-si-'+q.u.id+'.png');if(im){R(c,-w/2+4,-h/2+4,w-8,h-14,'#9fd6e6');c.save();c.beginPath();c.rect(-w/2+4,-h/2+4,w-8,h-14);c.clip();const iw=im.naturalWidth,ih=im.naturalHeight,z=(w-8)/iw;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,-w/2+4,-h/2+4+Math.max(0,(h-14)-ih*z),iw*z,ih*z);c.restore();c.imageSmoothingEnabled=false;}else if(q.old)c.drawImage(q.old.cv,q.old.wide?10:31,8,q.old.wide?84:w-10,q.old.wide?60:h-14,-w/2+5,-h/2+5,w-10,h-14);c.restore();}
  if(!tk)return;const shown=!tk.ask&&this.ph!=='aim'||rt.written(turn)||q.miss>0||this.lost>1,s=tk.s,rows=l=>{if(textW(c,l,14)<=300||!l)return [{s:l}];const i=l.search(/[.?!] /);if(i>0)return [{s:l.slice(0,i+1)},{s:l.slice(i+2)}];return [{s:l}];},ls=rows(s);
  if(tk.by===KEN&&!this.ken){const y=ph?this.cy-14-ls.length*17:this.fl-(this.big?62:18)-ls.length*17;S.beside(c,rt,{x:ex,y,lines:ls,shown});}
  else if(tk.by===KEN){S.beside(c,rt,{side:'right',x:Math.max(214,(this.lx||330)-this.LW/2-12),y:(this.ly||160)-28,lines:ls,shown});}
  else if(tk.by===HER){if(!this.fly)S.beside(c,rt,{x:ex+20,y:this.cy-14-ls.length*17,lines:ls,shown:true,tail:'left'});}
  else if(this.hold)S.beside(c,rt,{side:'right',x:(this.lx||330)-24,y:(this.ly||160)-this.LH/2+18,lines:ls,shown});};
 /* under her thumb: the shutter, or the three captions */
 const cap=(c,b,o)=>{panel(c,b.x,b.y,b.w,b.h,o.off?'#d9cfbd':o.done?'#c9f2d2':o.lit?'#fff0a0':'#fffaf0',{line:o.done?'#2f9e68':o.lit?'#c9740c':INK,foot:'#e2d3b8'});R(c,b.x+b.w/2-17,b.y-4,34,9,'rgba(250,228,136,0.85)');R(c,b.x+b.w/2-17,b.y-4,34,1,'rgba(255,255,255,0.6)');};
 g.lower=function(c,t){const rt=this.rt,h=this.ch,b=this.box,cy=this.cy;
  if(this.ph==='say'){for(let i=0;i<3;i++){const w=126,x=6+i*139,y=cy+Math.sin(t*3+i)*1.5;cap(c,{x,y,w,h},{});for(let j=0;j<3;j++)R(c,x+14,y+13+j*9,j===2?w*0.45:w-28,3,'#cbbfa8');text(c,'?',x+w-20,y+h/2-2,26,'#8f8375','center','J');}
   const e=b[2],on=this.useMic,m=this.mic;c.globalAlpha=0.35+0.3*Math.sin(t*6);step(c,e.x-3,e.y-3,e.w+6,e.h+6,GOLD);c.globalAlpha=1;panel(c,e.x,e.y,e.w,e.h,m?'#cf4436':TEAL,{lip:m?'#ff9a86':'#8fdcc0',foot:m?'#8c1f1a':'#1c5c49'});const s=m?(m.hot?(m.heard?m.heard.slice(-18):'Listening...'):'Wait...'):on?'Say it':'I said it';text(c,s,e.x+e.w/2+(on||m?12:0),e.y+h/2-2,this.big?20:18,'#fff','center');
   if(on||m){const mx=e.x+30,my=e.y+h/2-3;R(c,mx-4,my-11,8,14,'#fff');R(c,mx-7,my-3,2,7,'#fff');R(c,mx+5,my-3,2,7,'#fff');R(c,mx-6,my+4,12,2,'#fff');R(c,mx-1,my+6,2,5,'#fff');R(c,mx-5,my+10,10,2,'#fff');}return;}
  if(this.cards&&this.ph!=='aim'){this.cards.forEach((o,i)=>{const q=b[i],f=this.flip,lit=this.help&&o.ok&&Math.sin(t*8)>-0.2;if(f<1){const w=Math.max(8,q.w*Math.abs(1-2*f));cap(c,{x:q.x+(q.w-w)/2,y:q.y,w,h:q.h},{});return;}cap(c,q,{off:o.off,done:o.done,lit});let z=this.big?18:16;while(textW(c,o.s,z)>q.w-14&&z>14)z-=0.5;text(c,o.s,q.x+q.w/2,q.y+h/2-1,z,o.off?'#8f8375':'#23365e','center');if(o.off)R(c,q.x+14,q.y+h/2-2,q.w-28,2,RED);});return;}
  if(this.hold||this.fly&&!this.fly.drop)return;
  /* the shutter: a red button on the camera's own metal */
  const q=this.sb,hot=!!this.lock&&this.ph==='aim',dn=this.shut>0?3:0,disc=(x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,7);c.fill();};c.globalAlpha=0.35;disc(q.x+2,q.y+5,q.r,'#0c0a14');c.globalAlpha=1;if(hot){c.globalAlpha=0.5+0.4*Math.sin(t*8);disc(q.x,q.y,q.r+5,'#7dff9a');c.globalAlpha=1;}disc(q.x,q.y,q.r,INK);disc(q.x,q.y,q.r-1.5,'#a9b6c4');disc(q.x,q.y+1.5,q.r-3,'#6f7a86');disc(q.x,q.y+3,q.r-8,INK);disc(q.x,q.y+dn,q.r-9.5,hot?'#e5483c':'#a8524c');disc(q.x-4,q.y-5+dn,q.r-19,hot?'#ff8f80':'#c4837d');
  /* where the rest of the beach is */
  if(this.ph==='aim')for(const s of[-1,1]){if(s<0?this.cam<this.c0+6:this.cam>this.c1-6)continue;const x=s<0?12:628,y=this.midY()+(s>0?(this.big?0:-20):/say|still/.test(this.q.k)?(this.big?70:34):0),k=Math.sin(t*4)*2*s+0;c.globalAlpha=0.85;for(let i=0;i<9;i++)R(c,Math.round(x+k+s*(8-i)-1),y-i-1,3,2*i+2,INK);for(let i=1;i<8;i++)R(c,Math.round(x+k+s*(7-i)),y-i,1.5,2*i,'#fff4dc');c.globalAlpha=1;}};
 /* the end: three photos of Ken from three Mondays */
 g.gallery=function(c,t){const rt=this.rt,v=rt.vw,e=this.show.t,W=Math.ceil(v.W)+1;c.globalAlpha=0.45;R(c,-v.l,0,W,Math.ceil(v.H),'#2a1a2c');c.globalAlpha=1;const im=pic(BITS),big=this.big,k=big?1.75:1.6,w=190,y=Math.round((46+v.top+this.fl-64)/2)+6;
  const yr=y-Math.round(34*k)-16;for(let x=-Math.ceil(v.l);x<640+v.r;x+=2){const yy=Math.round(yr+Math.sin((x+20)/680*Math.PI)*7);R(c,x,yy-1,2,3,INK);R(c,x,yy,2,1,'#e6c48a');}
  if(!this.kens&&im){this.kens=[0,1,2].map(i=>{const cv=document.createElement('canvas');cv.width=104;cv.height=68;const q=cv.getContext('2d'),b=this.back0();q.imageSmoothingEnabled=false;q.drawImage(b.cv,933-i*3,Math.round(218-this.sy),104,68,0,0,104,68);q.globalAlpha=0.3;q.fillStyle='#3a1a08';q.fillRect(40,65,24,3);q.globalAlpha=1;const k0=sheet('ken');if(i<2)q.drawImage(im,i*50,74,48,64,28,4,48,64);else if(k0)q.drawImage(k0,0,0,48,64,28,4,48,64);q.drawImage(im,56,18,26,20,72,47,26,20);if(i===0){q.globalCompositeOperation='multiply';q.globalAlpha=0.35;q.fillStyle='#ffe6c0';q.fillRect(0,0,104,68);}return {cv,cap:''};});}
  if(this.kens)this.kens.forEach((p,i)=>{const a=Math.min(1,Math.max(0,(e-0.35*i)/0.35)),b=1-a;if(a<=0)return;const x=320+(i-1)*(w+16),sw=Math.sin(t*1.5+i)*0.02;c.save();c.translate(x,y-b*b*180);c.rotate(sw);this.photo(c,p,0,0,k,{});bit(c,84,18,6,9,-3,-Math.round(34*k)-12);c.restore();});
  const f=this.fl+(big?44:40),K=big?3:2,tk=this.talk;S.host(c,'si-ken',big?64:46,f,K,{talk:tk&&tk.by===KEN&&rt.talkT>0,t});S.host(c,'si-her',640-(big?64:46),f,K,{row:tk&&tk.by===HER?0:1,talk:tk&&tk.by===HER&&rt.talkT>0,t});
  if(tk)S.beside(c,rt,tk.by===KEN?{x:big?112:88,y:this.fl-(big?74:44),lines:[{s:tk.s}],shown:true}:{side:'right',x:640-(big?112:88),y:this.fl-(big?74:44),lines:[{s:tk.s}],shown:true});};
 g.countPic=(c,x,y)=>{R(c,x,y+4,18,14,INK);R(c,x+5,y+1,8,4,INK);R(c,x+1,y+5,16,12,'#59626b');R(c,x+1,y+5,16,3,'#a9b6c4');R(c,x+5,y+7,8,9,INK);R(c,x+6,y+8,6,7,'#345089');R(c,x+7,y+9,2,2,'#dff1f5');R(c,x+14,y+6,2,2,'#e5483c');};
 /* every line this game can say, for the voice builder (tools/minigame-lines.js) */
 g.allLines=function(){const out=[],seen={},add=(v,s)=>{if(!seen[v+s]){seen[v+s]=1;out.push([v,s]);}},does=(s,a)=>Object.keys(WHO).some(i=>WHO[i][0]===s&&this.ok(i,a));
  ['m','f'].forEach(s=>SOLO.forEach(a=>{if(!does(s,a))return;add(KEN,FIND[s](a));add(HER,right(s,a));}));DUO.forEach(a=>{add(KEN,FIND.p(a));add(HER,right('p',a));});['m','f'].forEach(s=>{add(KEN,DOING[s]);add(HER,'Yes, '+HE[s].toLowerCase()+' is.');OLD.forEach(a=>{if(does(s,a))add(KEN,STILL(s,a));});});
  Object.keys(WHO).forEach(i=>{if(WHO[i][2])add(KEN,'Where is '+WHO[i][2]+'?');});add(HER,'No.');WAVE.forEach(i=>add(i,WAVES));add(HER,MINE);add(HER,KENS[0]);add(HER,WHICH);Object.keys(SAY).forEach(k=>[].concat(SAY[k]).forEach(s=>add(KEN,s)));return out;};
 return g;
});
})();
