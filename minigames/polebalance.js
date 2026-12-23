/* EnglishTown fun break: Pole Balance (May, the acrobats' ring in Sang's Yard). Plan: plans/05-may/mini-games.md. True to the Song: the
   pole acrobats of the Bianjing fairs, with bowls, chairs and children on top.
   Chloe has a bamboo pole on her shoulder and an acrobat stands on it. She pulls left and right under her finger (or with the arrow
   keys) to keep him up, and all the time he wants more: a bowl on his head, a chair over it, his little sister on the chair, and more
   bowls on her. The show lasts one minute. Every second, each thing that is up there gives a point, so a high tower pays more. If they
   fall it is only funny: he jumps up again, and the things come back faster than the first time.
   Level 1: slow and soft. Level 2: quicker, with a little wind, and a bird that sits down on his hand. Level 3: quicker again.
   The acrobat calls "Left! Left!" and "Right! Right!", always the way to pull. No English test and no hearts (the fun frame, fun.js).
   How it stands: one angle that falls over by itself, slowly at first (G), and her pull against it (F), which is always the stronger;
   each thing on top trails a little behind the one under it, which is only for the eye.
   The show is over after a minute, also when she does nothing. Needs minigames.js, parts.js, stage.js and fun.js first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,Sound,pic}=L,{R,step,text,textW,panel,wood,INK,GOLD}=P;
const A='assets/may/item-polebalance-',SC='assets/may/scene-ring.png',MAN='bjplayer',SIS='bjkid',FACE=A+'face.png';
const clamp=(v,a,b)=>v<a?a:v>b?b:v,TAU=Math.PI*2,FALL=0.52,SHOW=60,FLOOR=246;
/* G: how fast they tip over by themselves; F: how strong her pull is; D: how slowly it all moves; ease: how well they settle in the middle; more: how much worse each thing on top makes it */
const LV=[null,{G:1.1,F:2.3,D:1.3,ease:6,more:0.07,drift:0.18,gap:5.2,wind:0,win:80},{G:1.55,F:2.9,D:1.3,ease:5.2,more:0.07,drift:0.20,gap:4.7,wind:1,win:80},{G:1.9,F:3.3,D:1.25,ease:4.6,more:0.07,drift:0.22,gap:4.2,wind:1,win:80}];
/* what goes up, in this order */
const UP=['man','bowl','chair','girl','bowl','bowl','bowl','bowl'];
const MK=0.18,GK=0.165,CK=0.235,HK=0.72,POLE=62;
const SAY={start:"Hold the pole! I'm coming up!",go:'Left and right! Keep me up!',bowl:'A bowl, please!',chair:'Now I want a chair!',girl:'Come up, little sister!',more:'More bowls, please!',L:'Left! Left!',R:'Right! Right!',
 wind:"Oh no! It's windy!",bird:"A bird? This isn't your tree!",easy:'Look! No problem!',high:"We're so high! I can see the river!",strong:"You're very strong!",slow:'Slowly! Slowly!',
 end:'Thank you, everyone! Thank you!',endlow:'I like the ground. The ground is good!'};
const DOWN=["Ouch! I'm OK! Again!","I'm fine! I'm fine!","Oh, my hat! Up again!","Ha ha! Again!"],SISTER={up:"I'm coming!",high:'Hello, moon!',down:'Again! Again!'};

MiniGames.register('polebalance',function(){
 const g={view:{minH:288},voice:MAN,controls:'four',cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:'POLE BALANCE',card:{host:'The acrobat',face:FACE,goal:'Pull left and right. Keep him up!'}};
 g.LV=LV;
 g.makeWords=function(list,ctx,opts){this.level=clamp((opts&&opts.level)|0||1,1,3);return [];};
 g.init=function(rt){this.rt=rt;MiniGames.fun(rt,this,{better:'more',unit:s=>s+' points'});this.frame(rt);S.preload([SC,A+'sky.png',A+'crowd.png',A+'things.png',FACE].concat(['man','girl','chloe'].flatMap(n=>[A+n+'.png',A+n+'-arm.png'])));
  this.lv=LV[this.level];this.talk=null;this.over=false;this.time=SHOW;this.score=0;this.frac=0;this.most=0;this.top=0;this.falls=0;this.cam=0;this.pan=0;this.cheer=0;this.u=0;this.fx=null;this.key=0;this.idle=0;this.used=false;this.clock=0;this.parts=[];this.flow=[];this.fly=null;this.bird=null;this.wind=0;this.windT=13;this.birdT=20;this.said={};this.callT=0;this.pops=[];this.lag=[];this.stars=0;this.beat=0;this.sx=446;
  this.mount(0.9);};
 g.begin=function(){this.say(SAY.start,3);};
 /* the runner's top bar shows hearts and its result card is small: a fun break on a full screen draws its own */
 g.frame=function(rt){const pr=Object.getPrototypeOf(rt),me=this;rt.drawView=function(){const o=P.hud;P.hud=(c,r)=>me.hud(c,r,o);try{pr.drawView.call(this);}finally{P.hud=o;}};rt.drawResult=c=>me.result(c);rt.plan=()=>({n:SHOW,done:Math.round(SHOW-me.time),open:0});};
 g.say=function(s,t,who){this.talk={s,t:t||2.4,who:who||MAN};S.speak(this.rt,[[who||MAN,s]]);};
 g.quiet=function(){return !this.talk&&!(this.rt.talkT>0);};
 g.once=function(k,t,who){if(this.said[k])return false;this.said[k]=true;this.say(who?SISTER[k]:SAY[k],t,who);return true;};
 g.onHear=function(){this.say(this.talk?this.talk.s:SAY.go,2.4,this.talk?this.talk.who:MAN);};
 g.onHint=function(){this.help=3;};
 /* ---------- her hand ---------- */
 g.targets=function(){return this.ph==='up'?[{id:'pole',x:250,y:150,w:140,h:90}]:[];};
 g.pick=function(){this.idle=0;};
 g.onDown=function(x){this.fx=x;this.idle=0;this.used=true;return true;};
 g.onMove=function(x){if(this.fx!=null){this.fx=x;this.idle=0;}};
 g.onUp=function(){this.fx=null;};
 g.onDir=function(a){this.idle=0;this.used=true;if(a==='left')this.key=-0.16;if(a==='right')this.key=0.16;};
 g.pull=function(dt){const rt=this.rt;let to=0,v=11;if(this.fx!=null){const d=this.fx-320;to=clamp((Math.abs(d)<6?0:d-Math.sign(d)*6)/125,-1,1);}
  else{const l=rt.held&&rt.held('left'),r=rt.held&&rt.held('right');if(l||r){to=(r?0.9:0)-(l?0.9:0);v=6;this.idle=0;}else if(this.key){to=Math.sign(this.key);this.key-=Math.sign(this.key)*Math.min(Math.abs(this.key),dt);v=6;}}
  this.u+=(to-this.u)*Math.min(1,dt*v);};
 /* ---------- the show ---------- */
 g.mount=function(t){this.ph='mount';this.t0=0;this.mt=t;this.n=0;this.th=0;this.w=0;this.lag=[];this.from=this.lie||{x:236,y:FLOOR-2,r:0};this.lie=null;};
 g.stand=function(){this.ph='up';this.t0=0;this.n=1;this.safe=1.1;this.nextT=this.top>1?1.5:this.lv.gap*0.8;this.th=0;this.w=(Math.random()<0.5?-1:1)*0.12;this.hop(0.6);Sound.place();if(!this.said.go){this.said.go=true;this.say(SAY.go,2.6);}};
 g.hop=function(k){this.cheer=Math.max(this.cheer,k);};
 g.world=function(){return {x:320+this.th*46,y:FLOOR-54.5};};
 /* where each thing stands now, from the shoulder up: x, y, and how far it leans */
 g.chain=function(){const o=[],b=this.world();let a=this.th,x=b.x+Math.sin(a)*POLE,y=b.y-Math.cos(a)*POLE;const go=d=>{x+=Math.sin(a)*d;y-=Math.cos(a)*d;};
  for(let i=0;i<Math.min(this.n+(this.fly?1:0),UP.length);i++){a=this.th*(1+i*0.05)+(this.lag[i]||0);o.push({k:UP[i],x,y,r:a,i});go(i===0?69:i===1?-5:i===2?14:i===3?55:6);}return o;};
 g.fallDown=function(){const c=this.chain().slice(0,this.n),d=Math.sign(this.th)||1;this.ph='down';this.t0=0;this.falls++;this.talk=null;this.asked=false;this.cheer=0;this.top=Math.max(this.top,this.n);
  this.parts=c.map((q,i)=>({k:q.k,i,x:q.x,y:q.y,r:q.r,vx:q.k==='man'?d*30:q.k==='girl'?d*-14:d*(14+i*7+Math.random()*34)+this.w*8,vy:-40-Math.random()*50,vr:d*(2.4+Math.random()*2.5),g:q.k==='man'?FLOOR-4:q.k==='girl'?FLOOR-20:FLOOR-8+((i*7)%13),hit:0}));
  if(this.fly){this.parts.push({k:this.fly.k,i:9,x:this.fly.x,y:this.fly.y,r:0,vx:-20,vy:0,vr:3,g:FLOOR+4,hit:0});this.fly=null;}if(this.bird&&this.bird.sit){this.bird.sit=false;this.bird.go=true;}
  this.pole={r:this.th,v:d*2.2};this.n=0;this.wind=0;Sound.boing();Sound.tone(420,0.5,'sine',0.06,110);this.rt.shake&&this.rt.shake(0.25);};
 g.landed=function(q){Sound.tone(q.k==='bowl'?900+Math.random()*300:120,q.k==='bowl'?0.07:0.12,q.k==='bowl'?'triangle':'sine',0.06,q.k==='bowl'?700:60);for(let i=0;i<4;i++)this.pops.push({x:q.x+(Math.random()-0.5)*20,y:q.g,vx:(Math.random()-0.5)*60,vy:-20-Math.random()*30,l:0.5,c:'#d9b48c',s:3});};
 g.throwUp=function(){const k=UP[this.n];if(!k)return;const from=k==='girl'?[this.sx,FLOOR-8]:k==='chair'?[486,FLOOR-14]:[521,216];this.fly={k,t:0,d:k==='girl'?0.95:0.8,x0:from[0],y0:from[1],x:from[0],y:from[1],r:0};
  const again=this.n<this.top;if(k==='girl'){Sound.tone(300,0.3,'sine',0.06,900);if(!again)this.once('up',1.6,SIS);}else Sound.tone(420,0.2,'sine',0.05,760);};
 g.caught=function(){const k=this.fly.k;this.fly=null;this.n++;this.w-=k==='bowl'?0.12:k==='chair'?0.2:0.26;this.lag[this.n-1]=-0.12;if(this.n>this.most){this.most=this.n;this.pop={s:'x'+this.n,t:0};}this.nextT=this.n<this.top?1.9:this.lv.gap;this.hop(0.5+this.n*0.07);Sound.right(this.n);
  if(this.n>=4)for(let i=0;i<this.n-1;i++)this.toss();
  if(this.n===2)this.once('easy',2);if(this.n===5)this.once('high',2.6);if(this.n===6)this.once('strong',2);};
 g.toss=function(){this.flow.push({x:60+Math.random()*520,y:FLOOR+20,vx:0,vy:-190-Math.random()*90,c:(Math.random()*4)|0,r:Math.random()*6,l:3});const q=this.flow[this.flow.length-1];q.vx=(320-q.x)*(0.3+Math.random()*0.4);};
 g.update=function(dt){const rt=this.rt,lv=this.lv;this.t0+=dt;this.clock+=dt;this.idle+=dt;if(this.help>0)this.help-=dt;
  if(this.talk){this.talk.t-=dt*(rt.talkT>0?0.4:1);if(this.talk.t<=0)this.talk=null;}if(this.pop){this.pop.t+=dt;if(this.pop.t>1)this.pop=null;}
  this.cheer=Math.max(0,this.cheer-dt*0.55);if(this.callT>0)this.callT-=dt;
  for(const q of this.pops){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=120*dt;q.l-=dt;}this.pops=this.pops.filter(q=>q.l>0);
  for(const q of this.flow){if(q.y<q.vy*0.001+FLOOR-2||q.vy<0){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=230*dt;q.r+=dt*4;}q.l-=dt;}this.flow=this.flow.filter(q=>q.l>0);
  if(!this.over&&rt.state==='play'&&this.ph!=='bow'){if(!(this.ph==='mount'&&!this.falls))this.time-=dt;if(this.time<=0){this.time=0;this.bow();}}
  this.auto(dt);this.pull(dt);
  if(this.ph==='mount'){if(this.t0>=this.mt+(this.falls?0:0.9)){this.stand();}}
  else if(this.ph==='up'){this.sway(dt);
   if(this.ph==='up'){this.frac+=dt*this.n;if(this.frac>=1){const k=Math.floor(this.frac);this.score+=k;this.frac-=k;}
    if(this.fly){const f=this.fly;f.t+=dt/f.d;const q=this.chain()[this.n]||{x:320,y:100,r:0},k=clamp(f.t,0,1),h=70+Math.max(0,f.y0-q.y)*0.25;f.x=f.x0+(q.x-f.x0)*k;f.y=f.y0+(q.y-f.y0)*k-Math.sin(k*Math.PI)*h;f.r=f.k==='girl'?-(1-k)*TAU:f.k==='bowl'?(1-k)*-3:-(1-k)*TAU*0.5+q.r*k;if(f.t>=1)this.caught();}
    else if(this.n<UP.length&&this.time>3){this.nextT-=dt;const k=UP[this.n];if(this.nextT<1.5&&this.n>=this.top&&!this.asked&&this.quiet()){this.asked=true;if(this.n<5)this.say(this.n===4?SAY.more:SAY[k],1.8);}
     const still=Math.abs(this.th)<0.2&&Math.abs(this.w)<0.45;if(this.nextT<=0&&(still||this.nextT<-3)){this.asked=false;this.throwUp();}}
    if(this.n>=4&&this.time<30&&this.quiet())this.once('high',1.6,SIS);}}
  else if(this.ph==='down'){for(const q of this.parts){if(q.to)q.r+=(q.to-q.r)*Math.min(1,dt*14);q.vy+=520*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.r+=q.vr*dt;if(q.y>=q.g){q.y=q.g;if(!q.hit)this.landed(q);q.hit++;if((q.k==='man'||q.k==='girl')&&q.hit===1){q.to=(Math.sign(q.r)||1)*1.4;q.r=q.r%TAU;if(Math.abs(q.r)>2.4)q.r=q.to*1.5;}q.vy=q.hit<3&&q.vy>60?-q.vy*(q.k==='bowl'?0.5:0.32):0;q.vx*=0.55;q.vr*=0.4;q.x=clamp(q.x,60,580);}}
   if(this.pole){this.pole.r+=this.pole.v*dt;this.pole.r=clamp(this.pole.r,-1.2,1.2);this.pole.v*=1-dt*3;}
   if(this.t0>0.95&&!this.ouch){this.ouch=true;if(Math.random()<0.4&&this.top>=4)this.say(SISTER.down,1.6,SIS);else this.say(DOWN[(this.falls-1)%DOWN.length],1.8);}
   if(this.t0>2.1){const m=this.parts[0];this.ouch=false;this.parts=[];this.mount(0.75);this.from={x:m.x,y:m.g,r:m.r};}}
  else if(this.ph==='bow'){this.th+=(0-this.th)*Math.min(1,dt*4);if(!this.fin&&((this.t0>2.6&&!(rt.talkT>0))||this.t0>6)){this.fin=true;this.over=true;const w=this.score>=lv.win;rt.funEnd({won:w,score:this.score,text:this.score>=lv.win*2.4?'What a show!':w?'Good balance!':'Funny show!'});}if(this.n>1&&Math.random()<dt*9)this.toss();this.hop(0.5);}
  /* each thing trails a little behind the one under it */
  for(let i=1;i<8;i++){const to=this.ph==='up'?clamp(-this.w*0.05*Math.min(i,5),-0.2,0.2)+Math.sin(this.clock*2.2+i)*0.012:0;this.lag[i]=(this.lag[i]||0)+(to-(this.lag[i]||0))*Math.min(1,dt*7);}
  /* the picture goes up with the tower */
  const c=this.ph==='up'||this.ph==='bow'?this.chain():[],tp=c.length?c[c.length-1]:null,h=tp?(tp.k==='girl'?56:tp.k==='chair'?38:tp.k==='man'?74:14):0,need=tp?clamp(30-(tp.y-h)-this.base(),0,150):0;this.pan+=(need-this.pan)*Math.min(1,dt*2.2);
  this.beat-=dt;if(this.ph==='up'&&this.beat<=0){this.beat=clamp(0.62-Math.abs(this.th)*0.9-this.n*0.02,0.16,0.62);Sound.tone(98,0.09,'sine',0.05,70);}};
 g.base=function(){const v=this.rt.vw;return Math.max(0,Math.round(((v?v.H:288)-290)*0.55));};
 g.sway=function(dt){const lv=this.lv,t=this.clock;if(this.safe>0){this.safe-=dt;this.w*=1-Math.min(1,dt*2);}
  /* wind and the bird */
  if(lv.wind&&this.n>1){this.windT-=dt;if(this.windT<=0&&!this.wind){this.wind=(Math.random()<0.5?-1:1)*2.6;this.windT=11+Math.random()*5;if(this.quiet())this.say(SAY.wind,1.6);Sound.tone(500,1.4,'sawtooth',0.008,900);}
   this.birdT-=dt;if(this.birdT<=0&&!this.bird&&!this.fly&&(this.n===2||this.n===4||this.n===5)){this.bird={s:Math.random()<0.5?-1:1,t:0,x:0,y:0};this.birdT=22;}}
  let q=0;if(this.wind){const s=Math.sign(this.wind);q+=s*0.5*Math.min(1,Math.abs(this.wind))*lv.G;this.wind-=s*dt;if(this.wind*s<=0)this.wind=0;}
  const b=this.bird;if(b&&b.sit){q+=b.s*0.26*lv.G;b.t+=dt;if(b.t>4.5||b.s*this.u<-0.93&&b.t>2.4){b.sit=false;b.go=true;}}
  q+=lv.drift*lv.G*(Math.sin(t*0.83)+0.7*Math.sin(t*1.9+1.3));
  const k=this.safe>0?0.15:1,G=lv.G*(1+lv.more*(this.n-1));this.w+=((G*Math.sin(this.th)+q)*k+lv.F*this.u-lv.D*this.w)*dt;
  /* a fair hand: when she brings them back to the middle, they settle there and do not swing over to the other side */
  if(this.th*this.w<0&&Math.abs(this.th)<0.2&&(this.fx!=null||Math.abs(this.u)>0.05))this.w*=1-Math.min(1,dt*lv.ease*(1-Math.abs(this.th)/0.2));this.th+=this.w*dt;
  if(Math.abs(this.th)>FALL){this.fallDown();return;}
  if(Math.abs(this.th)>0.2&&this.th*this.w>0&&this.callT<=0&&!(this.talk&&this.talk.t>0.6)){this.callT=2.6;const s=this.th>0?SAY.L:SAY.R;this.say(s,1.1);}
  else if(Math.abs(this.w)>1.3&&this.callT<=0&&this.quiet()){this.callT=4;this.say(SAY.slow,1.2);}};
 g.bow=function(){if(this.ph==='bow')return;const up=this.ph==='up';this.ph='bow';this.t0=0;this.fly=null;this.parts=[];if(this.bird)this.bird.go=true;if(!up){this.n=1;this.th=0;}this.w=0;this.hop(1);const w=this.score>=this.lv.win;Sound.star&&Sound.star();[0,0.12,0.24,0.4].forEach((d,i)=>Sound.tone([523,659,784,1047][i],0.2,'square',0.04,null,d));this.say(w?SAY.end:SAY.endlow,3);};
 /* ---------- it plays itself: the same pull, a little late ---------- */
 g.auto=function(dt){const rt=this.rt;if(!rt.isAuto()){if(this.own){this.own=false;this.fx=null;}return;}this.idle=0;if(this.ph!=='up'){if(this.own){this.own=false;this.onUp();}return;}
  this.at=(this.at||0)-dt;if(this.at>0)return;const e=rt.err||0;this.at=0.12+e*0.25;const want=clamp(-(this.th*3.4+this.w*1.7)*(e>0.7?0.3:1)+(Math.random()-0.5)*(0.25+e),-1,1),x=320+want*125+Math.sign(want)*6;if(!this.own){this.own=true;this.onDown(x,236);}else this.onMove(x,236);};

 /* ---------- the picture ---------- */
 const TH=(c,sx,sy,w,h,x,y,r,k,ox,oy)=>{const im=pic(A+'things.png');if(!im)return;c.save();c.translate(x,y);if(r)c.rotate(r);if(k&&k!==1){c.scale(k,k);c.imageSmoothingEnabled=true;}c.drawImage(im,sx,sy,w,h,-(ox==null?w/2:ox),-(oy==null?h:oy),w,h);c.restore();c.imageSmoothingEnabled=false;};
 const wide=(c,rt,src,y,sy,h)=>{const im=pic(src),v=rt.vw;if(!im)return;const w=im.naturalWidth;h=h||im.naturalHeight;c.drawImage(im,0,sy||0,w,h,0,y,w,h);[[v.l>0,0],[v.r>0||v.W-v.l>w,w*2]].forEach(q=>{if(q[0]){c.save();c.translate(q[1],0);c.scale(-1,1);c.drawImage(im,0,sy||0,w,h,0,y,w,h);c.restore();}});};
 /* one arm, hanging in its picture; out: how far it is raised, 0 down, PI straight up */
 const arm=(c,name,px,py,x,y,out,right,k)=>{const im=pic(A+name+'-arm.png');if(!im)return;c.save();c.translate(x,y);c.scale(right?-k:k,k);c.rotate(out);c.drawImage(im,-px,-py);c.restore();};
 const smooth=c=>{c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';};
 /* the acrobat, his feet on x,y; f: 0 calm, 1 oh, 2 laughing; l and r: his arms */
 g.man=function(c,x,y,r,f,l,q){const im=pic(A+'man.png');if(!im)return;c.save();c.translate(x,y);c.rotate(r);c.scale(MK,MK);smooth(c);arm(c,'man',50,28,-40,-398+182,l,false,1);arm(c,'man',50,28,40,-398+182,q,true,1);c.drawImage(im,f*184,0,184,400,-92,-398,184,400);c.restore();c.imageSmoothingEnabled=false;};
 g.girl=function(c,x,y,r,f,l,q){const im=pic(A+'girl.png');if(!im)return;c.save();c.translate(x,y);c.rotate(r);c.scale(GK,GK);smooth(c);arm(c,'girl',44,20,-21,-342+160,l,false,1);arm(c,'girl',44,20,21,-342+160,q,true,1);c.drawImage(im,f*135,0,135,344,-67,-342,135,344);c.restore();c.imageSmoothingEnabled=false;};
 g.chloe=function(c,t){const im=pic(A+'chloe.png');if(!im)return;const b=this.world(),down=this.ph==='down'||this.ph==='mount'&&this.falls>0,pr=this.ph==='down'&&this.pole?this.pole.r:this.ph==='mount'?0:this.th,x=b.x-9.5,go=Math.abs(this.w)>0.12&&this.ph==='up',st=go?Math.abs(Math.sin(this.clock*11))*2.4:0,r=-pr*0.16+(go?Math.sin(this.clock*11)*0.02:0);
  c.save();c.globalAlpha=0.34;c.fillStyle='#2a1018';c.beginPath();c.ellipse(x,FLOOR,27,7,0,0,7);c.fill();c.restore();
  c.save();c.translate(x,FLOOR-st);c.rotate(r);c.scale(CK,CK);smooth(c);const oh=Math.abs(this.th)>0.3||this.ph==='down'&&this.t0<1.2;
  arm(c,'chloe',50,24,-30,-398+182,(this.ph==='up'?1.25+this.u*0.35+pr*0.9+(oh?Math.sin(this.clock*17)*0.25:0):this.ph==='bow'?2.1+Math.sin(t*9)*0.3:0.5),false,1);
  c.restore();
  /* the pole, the board on it, and her hand round it */
  const fx=b.x+r*-54,fy=b.y-st;c.save();c.translate(fx,fy);c.rotate(pr);smooth(c);R(c,-3.6,-POLE,7.2,POLE,INK);R(c,-2.6,-POLE,5.2,POLE,'#d8b45e');R(c,-1.8,-POLE,1.6,POLE,'#f4dc92');R(c,1.4,-POLE,1.2,POLE,'#a87e36');for(let i=1;i<5;i++)R(c,-3.2,-i*14,6.4,1.6,'#7a5722');c.restore();TH(c,40,20,40,7,fx+Math.sin(pr)*POLE,fy-Math.cos(pr)*POLE,pr,0.86,20,4);
  c.save();c.translate(x,FLOOR-st);c.rotate(r);c.scale(CK,CK);smooth(c);arm(c,'chloe',50,24,40,-398+182,Math.PI-pr*0.9-0.42,true,1);c.drawImage(im,(oh?1:0)*164,0,164,400,-82,-398,164,400);c.restore();c.imageSmoothingEnabled=false;
  TH(c,88,20,26,16,fx-0.5,fy-1.5,r,0.62,13,1);};
 g.thing=function(c,q,t){const k=q.k,up=this.ph==='up'||this.ph==='bow',bad=this.ph==='up'&&Math.abs(this.th)>0.25,wv=Math.sin(this.clock*16)*0.35;
  if(k==='man'){const chair=up&&this.n>=3,f=this.ph==='down'||bad?1:this.ph==='bow'||this.cheer>0.45?2:0,tl=this.th*1.5;let l=1.36+tl,r=1.36-tl;if(chair){l=2.78;r=2.78;}else if(bad){l+=wv;r-=wv;}if(this.ph==='down'){l=1.5+wv*2;r=1.5-wv*2;}if(this.ph==='bow'&&!chair){l=r=2.3+Math.sin(t*9)*0.25;}this.man(c,q.x,q.y+(up?0:3),q.r,f,l,r);}
  else if(k==='girl'){const f=this.ph==='down'||bad?1:this.ph==='bow'||this.cheer>0.4?2:0,tl=this.th*1.7;let l=1.25+tl,r=1.25-tl;if(bad){l+=wv;r-=wv;}if(this.ph==='down')l=r=1.8+wv*2;if(this.ph==='bow')l=r=2.2+Math.sin(t*9+1)*0.3;this.girl(c,q.x,q.y+1,q.r,f,l,r);}
  else if(k==='chair')TH(c,0,0,36,52,q.x,q.y,q.r,HK,17,50);
  else TH(c,40+28*((q.i||0)%3),0,26,14,q.x,q.y+1,q.r,0.92,13,13);};
 g.draw=function(c,t){const rt=this.rt,cam=Math.round(this.base()+this.pan);R(c,-rt.vw.l-2,0,rt.vw.W+4,cam+4,'#2b2f58');wide(c,rt,A+'sky.png',cam-200);wide(c,rt,SC,cam);
  c.save();c.translate(0,cam);
  if(this.wind){const s=Math.sign(this.wind);for(let i=0;i<16;i++){const x=((this.clock*s*330+i*97)%720+720)%720-40,y=30+(i*53)%190;c.globalAlpha=0.5*Math.min(1,Math.abs(this.wind));R(c,x,y+Math.sin(x*0.02+i)*6,26+i%4*8,1.5,'#fff0dc');}c.globalAlpha=1;}
  /* what waits beside the mat */
  const has=k=>(this.ph==='up'||this.ph==='bow')&&(UP.indexOf(k)<this.n||(this.fly&&this.fly.k===k))||this.parts.some(p=>p.k===k);const sh=(x,y,w)=>{c.globalAlpha=0.32;c.fillStyle='#2a1018';c.beginPath();c.ellipse(x,y,w,w*0.26,0,0,7);c.fill();c.globalAlpha=1;};
  if(!has('chair')){sh(486,FLOOR-15,17);TH(c,0,0,36,52,486,FLOOR-14,0,HK,17,50);}if(!has('girl')){const j=this.cheer>0.3?Math.abs(Math.sin(this.clock*9))*5:0;sh(this.sx,FLOOR-8,15);this.girl(c,this.sx,FLOOR-7-j,0,this.cheer>0.3?2:0,0.25+(j?1.9:0),this.ph==='up'&&this.n<4&&this.quiet()&&Math.sin(this.clock*0.9)>0.4?2.3+Math.sin(this.clock*10)*0.3:0.25+(j?1.9:0));}
  if(this.ph==='mount'){const k=clamp((this.t0-(this.falls?0:0.9))/this.mt,0,1),f=this.from,b=this.world(),tx=b.x,ty=b.y-POLE,x=f.x+(tx-f.x)*k,y=f.y+(ty-f.y)*k-Math.sin(k*Math.PI)*52,a=k>0?1.9:0.3;if(k<=0)sh(f.x,f.y+1,20);this.chloe(c,t);this.man(c,x,y+(k<=0?2:0),k>0?f.r*(1-k)+k*TAU:f.r,2,k<=0?2.3+Math.sin(t*10)*0.3:a,a);}
  else{this.chloe(c,t);
   if(this.ph==='down')this.parts.slice().sort((a,b)=>a.g-b.g).forEach(q=>{sh(q.x,q.g+2,q.k==='bowl'?11:24);if(q.k==='man'||q.k==='girl'){const lay=clamp(Math.abs(q.r)/1.45,0,1);this.thing(c,Object.assign({},q,{x:q.x-Math.sin(q.r)*30*lay,y:q.y-6*lay}),t);if(q.hit)for(let i=0;i<4;i++){const a=t*5+i*TAU/4;step(c,q.x+Math.sin(q.r)*28+Math.cos(a)*17-3,q.y-22+Math.sin(a)*5-3,6,6,'#7a4a12');step(c,q.x+Math.sin(q.r)*28+Math.cos(a)*17-2,q.y-22+Math.sin(a)*5-2,4,4,'#ffd84a');}}else this.thing(c,q,t);});
   else{const ch=this.chain().slice(0,this.n),o=ch.filter(q=>q.k==='chair').concat(ch.filter(q=>q.k!=='chair'));/* the chair is held behind his head */o.forEach(q=>this.thing(c,q,t));
    if(this.ph==='up'&&Math.abs(this.th)>0.27&&ch[0]){const m=ch[0],hx=m.x+Math.sin(m.r)*58,hy=m.y-Math.cos(m.r)*58;for(let i=0;i<4;i++){const k=(this.clock*2.2+i*0.25)%1,s=i%2?1:-1;R(c,hx+s*(15+k*13),hy-6-k*9+k*k*20,2.4,4,'#bfe6ff');}}
    if(this.fly)this.thing(c,{k:this.fly.k,x:this.fly.x,y:this.fly.y,r:this.fly.r,i:this.n},t);this.birds(c,ch);}}
  for(const q of this.flow)TH(c,40+14*q.c,36,11,11,q.x,q.y,q.y>FLOOR-3?0:q.r,1,5.5,5.5);
  for(const q of this.pops){c.globalAlpha=Math.min(1,q.l*2.4);step(c,q.x-q.s,q.y-q.s,q.s*2,q.s*2,q.c);c.globalAlpha=1;}
  /* the people in front */
  const j=(k,f)=>this.cheer>0.05?Math.round(Math.abs(Math.sin(this.clock*f+k))*9*Math.min(1,this.cheer*1.6)):Math.round(Math.sin(this.clock*1.3+k)*0.8);wide(c,rt,A+'crowd.png',240-j(0,8),0,300);wide(c,rt,A+'crowd.png',247-j(1.4,9.5),300,300);
  c.restore();
  if(this.pop&&this.ph!=='down'){const k=this.pop.t,s=this.pop.s,w=textW(c,s,34,'J')+30,y=118-Math.min(1,k*5)*12,x=this.talk&&this.bl?434:206;panel(c,x-w/2,y-20,w,40,GOLD,{foot:'#d99a1c',lip:'#fff0b8'});text(c,s,x,y-1,34,INK,'center','J');}
  this.gauge(c,t);this.bubble(c,cam);};
 /* a small bird comes and sits down on a hand */
 g.birds=function(c,ch){const b=this.bird;if(!b)return;const q=ch[this.n>=4?3:0];if(!q&&!b.go){this.bird=null;return;}const big=this.n>=4,h=big?33:42,o=big?26:31,tx=q?q.x+Math.sin(q.r)*h+Math.cos(q.r)*b.s*o:b.x,ty=q?q.y-Math.cos(q.r)*h+Math.sin(q.r)*b.s*o-4+(this.th*b.s*0):b.y;
  if(b.go){if(b.g0==null){b.g0=this.clock;b.x0=b.x;b.y0=b.y;}const e=this.clock-b.g0;b.x=b.x0+b.s*e*150;b.y=b.y0-e*90;if(e>2.4){this.bird=null;return;}}
  else if(!b.sit){if(b.c0==null)b.c0=this.clock;const k=clamp((this.clock-b.c0)/1.8,0,1),e=k*k*(3-2*k);b.x=320+b.s*340+(tx-320-b.s*340)*e;b.y=20+(ty-20)*e-Math.sin(k*Math.PI)*16;if(k>=1){b.sit=true;b.t=0;if(this.quiet())this.say(SAY.bird,1.8);Sound.tone(1800,0.07,'sine',0.04,2400);Sound.tone(2100,0.07,'sine',0.04,2600,0.1);}}
  else{b.x=tx;b.y=ty;}
  const f=b.sit?2:(Math.floor(this.clock*11)%2),left=b.go?b.s<0:b.s>0;c.save();c.translate(b.x,b.y);c.scale(left?-1:1,1);TH(c,124+f*32,0,32,27,0,2,0,1,16,26);c.restore();};
 /* the bar under her: how far they lean, and which way she pulls */
 g.gauge=function(c,t){if(this.ph==='bow')return;const v=this.rt.vw,y=Math.round(v.H-31-(v.bot||0)),x=320,w=170,dem=!this.used&&!this.rt.isAuto()||this.help>0,on=Math.abs(this.th)>0.2;wood(c,x-w/2-34,y,w+68,26);
  step(c,x-w/2,y+5,w,14,INK);const col=['#c23a2e','#e58a3a','#e9c04a','#5fae62','#e9c04a','#e58a3a','#c23a2e'],q=[0,18,40,62,w-62,w-40,w-18,w];for(let i=0;i<7;i++)R(c,x-w/2+q[i]+(i?0:2),y+7,q[i+1]-q[i]-(i===0||i===6?2:0),10,col[i]);R(c,x-0.5,y+7,1,10,'#2f6a3a');
  const nx=x+clamp(this.ph==='up'?this.th/FALL:0,-1,1)*(w/2-5);step(c,nx-5,y+1,10,22,INK);step(c,nx-4,y+2,8,20,'#fff8e6');R(c,nx-0.5,y+6,1,12,'#8a5a32');
  const tri=(s)=>{const a=this.ph==='up'&&this.u*s>0.12,want=on&&this.th*s<0&&Math.sin(t*14)>-0.2,X=x+s*(w/2+17);step(c,X-12,y+2,24,21,a?'#2f8f73':want?GOLD:'#f4e4bf');for(let i=0;i<7;i++)R(c,X+s*(5-i*1.6)-0.8,y+12.5-i*0.95,1.8,i*1.9+0.8,a?'#fff':INK);};tri(-1);tri(1);
  if(dem&&this.ph==='up'){const e=Math.sin(t*2.6);S.hand(c,x+e*64,y-20,true);}};
 g.bubble=function(c,cam){if(!this.talk)return;const s=this.talk.s,v=this.rt.vw,girl=this.talk.who===SIS,w=Math.max(70,textW(c,s,16)+26),up=this.ph==='up'||this.ph==='bow',ch=up?this.chain():[],q=girl?ch[3]&&this.n>=4?ch[3]:{x:this.sx,y:FLOOR-7,r:0}:this.ph==='down'&&this.parts[0]?{x:this.parts[0].x,y:this.parts[0].g+8,r:0}:this.ph==='mount'?{x:this.from.x,y:this.from.y,r:0}:ch[0];if(!q)return;
  const h=girl?47:60,hx=q.x+Math.sin(q.r)*h,hy=q.y-Math.cos(q.r)*h+cam,left=this.bl=girl?hx>400:hx<300,x=clamp(left?hx-w-26:hx+26,4,636-w),y=clamp(hy-(this.ph==='mount'?44:this.ph==='down'?52:16),46+v.top,v.H-74);panel(c,x,y,w,28,'#fffdf4');const s1=left?1:-1,ex=left?x+w:x;for(let i=0;i<7;i++)R(c,ex+s1*i-(left?2:0),y+12+i*0.6,2.6,8-i,'#fffdf4');for(let i=0;i<8;i++){R(c,ex+s1*i-(left?1:1),y+11+i*0.6,2,1.6,INK);R(c,ex+s1*i-(left?1:1),y+20-i*0.5,2,1.6,INK);}text(c,s,x+w/2,y+12.5,16,INK,'center');};

 /* ---------- the top bar and the card at the end ---------- */
 g.hud=function(c,rt,runner){const y=5+rt.vw.top,v=rt.vw,n=this.ph==='up'||this.ph==='bow'?this.n:0;c.save();c.beginPath();c.rect(492,0,200+v.r,60+v.top);c.clip();runner(c,rt);c.restore();
  const low=this.time<10&&this.ph!=='bow';wood(c,6,y,66,28);c.fillStyle=INK;c.beginPath();c.arc(23,y+13,9,0,7);c.fill();c.fillStyle='#fff8e6';c.beginPath();c.arc(23,y+13,7.4,0,7);c.fill();c.fillStyle=low?'#c23a2e':'#e59a3a';c.beginPath();c.moveTo(23,y+13);c.arc(23,y+13,6,-Math.PI/2,-Math.PI/2+TAU*this.time/SHOW);c.fill();text(c,String(Math.ceil(this.time)),65,y+13.5,20,low&&Math.sin(rt.t*9)>0?'#ff9a7a':'#fff','right','J');
  wood(c,76,y,64,28);text(c,String(this.score),108,y+13.5,20,'#ffe08a','center','J');
  if(n>0){wood(c,144,y,42,28);text(c,'x'+n,165,y+13.5,20,'#fff','center','J');}};
 g.result=function(c){const rt=this.rt,r=rt.res||rt.makeResult(false),b=rt.resultButtons(),k=L.keysHints(),t=rt.t,on=Math.sin(t*4)>0.6&&rt.stateT>=0.8,pts=r.points==null?this.score:r.points;
  wood(c,37,3,246,176);panel(c,42,24,236,150,'#fff4dc',{flat:1});text(c,r.text||'Good try!',160,14.5,16,'#ffe08a','center','J');
  /* the highest tower of the show */
  c.save();c.beginPath();c.rect(57,30,78,108);c.clip();const im=pic(SC),sk=pic(A+'sky.png');if(sk)c.drawImage(sk,250,120,156,80,57,30,78,40);if(im)c.drawImage(im,250,0,156,136,57,70,78,68);c.save();c.translate(96,133);c.scale(0.4,0.4);const n=Math.max(1,this.most),s0={ph:this.ph,n:this.n,th:this.th,lag:this.lag,fly:this.fly,cheer:this.cheer};Object.assign(this,{ph:'bow',n,th:0,lag:[],fly:null,cheer:1});let y=2;const o=[];for(let i=0;i<n;i++){o.push({k:UP[i],x:0,y,r:Math.sin(t*2+i)*0.02,i});y-=i===0?69:i===1?-5:i===2?14:i===3?55:6;}o.filter(q=>q.k==='chair').concat(o.filter(q=>q.k!=='chair')).forEach(q=>this.thing(c,q,t));Object.assign(this,s0);c.restore();c.restore();c.strokeStyle='#7a4a2a';c.lineWidth=1.5;c.strokeRect(57,30,78,108);c.lineWidth=1;
  text(c,String(pts),204,56,34,INK,'center','J');text(c,pts===1?'point':'points',204,77,12,'#6b5a45','center');if(r.best!=null&&r.best>0)text(c,r.newBest&&r.won?'Your best so far!':'Best: '+r.best+' points',204,97,11,r.newBest&&r.won?'#2f8f73':'#6b5a45','center');
  if(r.coins){P.coin(c,186,114);text(c,'+'+r.coins,201,120,16,'#8a5a32','left','J');}
  const btn=(q,s,main,sel)=>{panel(c,q.x,q.y,q.w,q.h,main?(on?'#3aa587':P.TEAL):P.CREAM,main?{lip:'#8fdcc0',foot:'#1c5c49'}:{});text(c,s,q.x+q.w/2-(main&&k?8:0),q.y+q.h/2-0.8,main?14:11,main?'#fff':INK,'center',main?'J':0);if(main&&k){step(c,q.x+q.w-20,q.y+4,12,q.h-9,INK);step(c,q.x+q.w-19,q.y+5,10,q.h-11,P.CREAM);text(c,'E',q.x+q.w-14,q.y+q.h/2-0.8,11,INK,'center','J');}if(sel){c.strokeStyle=GOLD;c.lineWidth=2;c.strokeRect(q.x-2,q.y-2,q.w+4,q.h+4);c.lineWidth=1;}};
  btn(b.again,'Again',false,k&&rt.resultSel===0);btn(b.go,'Go on',true,k&&rt.resultSel===1);};
 /* everything they can say, for the recordings */
 g.allLines=function(){return Object.keys(SAY).map(k=>[MAN,SAY[k]]).concat(DOWN.map(s=>[MAN,s]),Object.keys(SISTER).map(k=>[SIS,SISTER[k]]));};
 return g;
});
MiniGames.titles&&(MiniGames.titles.polebalance='Pole Balance');
})();
