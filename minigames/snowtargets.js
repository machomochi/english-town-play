/* EnglishTown fun break: Snowball Targets (November, Station Square in front of The Crossing, always open). Plan: plans/11-november/mini-games.md.
   Every evening the snow covers the lamps of the square, and nobody can find the chestnut cart in the dark. So: snowballs.
     - She puts a finger down anywhere, pulls back and lets go. Small dots show the way of the ball; it needs half a second to get there,
       and the lamps swing in the wind, so she throws where the lamp will be.
     - Light comes through the snow of one lamp: that is the next one. A good hit, the snow bursts, the lamp is lit and plays its note,
       and one more guest finds the cart. After a while the light goes to another lamp, sooner and sooner.
     - All six: the square is bright. Then the wind comes, covers them again and swings them wider. 45 seconds; the clock waits for the wind.
     - A miss is worth a look too: the big clock goes BONG, the sign NO SNOWBALLS turns round, the Manager comes out of the door, Sir Hugh's
       shield sends the ball straight back at us, Hal loses his boxes. Who got snow is on the last card: five to find.
   Three lamps in a row without a miss count double. Levels: 1 the dots go all the way, with the wind in them, and the ring turns gold on a
   hit; 2 without the wind; 3 only the first half, and more wind.
   No English test and no hearts (the fun frame, fun.js). Doing nothing ends the round too. Not October's bow (one slow arrow at a time) and
   not December's snowball fight (hide and throw at people): here it is a tune to hit, fast.
   Pictures: nov-snowtargets.png (tools/draft/november/snowtargets.py), the rest is the map's own (places/the-crossing-props-a.js).
   Parts of this file: numbers, a round, her finger, the ball, lamps and wind, people, time, self-play, drawing, top bar and card.
   Needs minigames.js, parts.js, stage.js and fun.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage||!MiniGames.fun)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,wood,INK,GOLD}=P;
const KIT='assets/world/nov-snowtargets.png',CH='assets/characters/char-',FACE='assets/characters/face-',SELL='cxlee',HER='cx-her';
const ART={snowed:[98,0,40,58],glim:[140,0,40,58],lit:[182,0,40,58],sign:[0,98,116,46],back:[118,98,116,46],win0:[224,0,36,52],win1:[262,0,36,52],roof:[236,98,64,46],chimney:[0,146,30,44],cone:[32,146,24,32],shield:[160,146,40,18],b0:[114,146,23,23],b1:[139,146,19,19],b2:[202,146,15,15],b3:[219,146,11,11],mark:[58,146,28,28],mark2:[88,146,24,24],glass:[0,0,96,96]};
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k);},rnd=(a,b)=>a+Math.random()*(b-a),px=Math.round,TAU=Math.PI*2;

/* ---------- numbers ---------- */
const TIME=45,FLY=0.5,GAIN=2.3,W_=3.2;
/* a level: how far the wind carries a ball, how much of the way she sees, seconds the light stays in one lamp (by round), a good score */
const LV=[null,{wind:20,dots:1,stay:[9,7.5,6,5],need:12,swing:0.85},{wind:34,dots:1,stay:[8,6.5,5,4.2],need:20,swing:1},{wind:50,dots:0.5,stay:[7,5.5,4.4,3.6],need:28,swing:1.2}];
const SWING=[0.15,0.27,0.38,0.48];
/* the lamps: the middle of the rope each hangs from (x on the picture, y from the wall's foot), how long its string is; the notes go up from left to right */
const LAMPS=[[176,-90,8],[236,-84,26],[296,-88,4],[402,-88,24],[560,-86,14],[612,-92,30]],NOTE=[392,494,587,740,880,988];
const SIGN=[482,-85],POLES=[140,350,634],BOSSX=314;
const GUESTS=['shman2','si-band3','song-m1','chu-courta','si-surfer','cxli'];
/* who walks by. h: how tall for a snowball; each has one line */
const WHO={hugh:{sheet:'cxhugh',v:'cxhugh',face:'cxhugh',say:'Ha! I know that dragon. It throws snow too!'},hal:{sheet:'cxhal',v:'cxhal',face:'cxhal',say:'Oh no! Those were not my hats!'},
 vega:{sheet:'cxvega',v:'cxvega',face:'cxvega',say:'Hey! Who turned off the light?'},pirate:{sheet:'cxpirate',v:'cxpirate',face:'cxpirate',say:"Good throw! Do you need a job on a ship?"},
 boss:{v:'cxmanager',face:'cxmanager',say:'Could you play a little more quietly, please?'}},ORDER=['hugh','hal','vega','pirate','boss'];
const SAY={start:'My lamps are full of snow. Could you help me?',how:'Pull back, and let go!',one:'There! Now people can see my chestnuts.',all:'Look at that! Every lamp is on!',wind:'Oh dear, here comes the wind again!',cart:'Not in my chestnuts, please!',good:'The hottest ones are for you, dear.',ok:"It's still a little dark. One more try?"};

MiniGames.titles.snowtargets='Snowball Targets';
MiniGames.register('snowtargets',function(){
 const g={view:{minH:288},voice:SELL,controls:'tap',cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:'SNOWBALL TARGETS',card:{host:'Chestnut seller',face:FACE+'cxlee.png',goal:'Knock the snow off the lamps!'}};
 g.makeWords=function(list,ctx,opts){this.level=clamp((opts&&opts.level)|0||1,1,3);return [];};

 /* ---------- a round ---------- */
 g.init=function(rt){this.rt=rt;MiniGames.fun(rt,this,{better:'more',unit:n=>n+(n===1?' point':' points')});this.frame(rt);
  S.preload([KIT].concat(ORDER.map(k=>FACE+WHO[k].face+'.png'),[FACE+'cxlee.png'],['cxhugh','cxhal','cxvega','cxpirate','cxmanager','cxlee',HER].concat(GUESTS).map(n=>CH+n+'-walk.png')));
  this.lv=LV[this.level];this.time=TIME;this.score=0;this.n=0;this.run=0;this.round=0;this.lit=0;this.live=false;this.over=false;this.found={};this.told={};this.talk=null;
  this.lamps=LAMPS.map((q,i)=>({i,x:q[0],y0:q[1],len:q[2],s:0,ph:i*1.7,ea:0,ev:0,pop:0,drop:0}));this.sign={spin:0,sv:0,ea:0,ev:0};this.cur=null;this.stayT=0;
  this.balls=[];this.fx=[];this.marks=[];this.glass=[];this.pops=[];this.boxes=[];this.walk=null;this.queue=[];this.boss=0;this.bossD=0;this.bossHit=0;this.bong=0;this.shy=0;this.throwT=0;this.cool=0;this.hold=null;this.idle=0;this.key=null;this.amp=SWING[0];this.storm=0;this.cone=null;this.cheer=0;this.dark=0.4;
  this.line=shuffle(['hal','vega','pirate']);this.line.splice(Math.random()<0.5?0:1,0,'hugh');this.nextWalk=6.5;
  this.wind=0;this.windTo=(Math.random()<0.5?-1:1)*0.45;this.gt=Math.random()*9;this.flakes=[];for(let i=0;i<110;i++)this.flakes.push({x:rnd(-60,700),y:rnd(-10,480),z:Math.pow(Math.random(),1.6)*1.5+0.5,s:Math.random()*9});
  this.onView(rt.vw);this.to('play');this.next(true);};
 g.begin=function(){this.say(SELL,'cxlee',SAY.start,3.6);};
 g.onView=function(v){const H=v.H;this.H=H;this.foot=px(150+Math.max(0,H-296)*0.52);this.hand={x:342,y:px(H-64)};this._bg=null;};
 g.frame=function(rt){const pr=Object.getPrototypeOf(rt),me=this;rt.drawView=function(){const o=P.hud;P.hud=(c,r)=>me.hud(c,r,o);try{pr.drawView.call(this);}finally{P.hud=o;}};rt.drawResult=c=>me.result(c);rt.plan=()=>({n:6,done:Math.min(6,me.lit),open:0});};
 g.say=function(v,face,s,t){this.talk={s,face,t:t||3};S.speak(this.rt,[[v,s]]);};
 g.onHear=function(){this.say(SELL,'cxlee',this.n?SAY.how:SAY.start,3);};
 g.onHint=function(){this.tip=7;this.say(SELL,'cxlee',SAY.how,2.6);};
 g.to=function(ph){this.ph=ph;this.t0=0;};

 /* ---------- lamps and wind ---------- */
 /* the rope between two poles hangs through a little; it jumps when something on it is hit */
 g.rope=function(x){let a=POLES[0],b=POLES[1];if(x>b){a=b;b=POLES[2];}const k=clamp((x-a)/(b-a),0,1);return this.foot-100+Math.sin(k*Math.PI)*13;};
 const omega=l=>W_/Math.sqrt((l.len+30)/50);
 g.angle=function(l,dt){return this.amp*this.lv.swing*Math.sin((this.gt+(dt||0))*omega(l)+l.ph)+this.wind*0.12+l.ea;};
 g.at=function(l,dt){const a=this.angle(l,dt),r=l.len+31;return {x:l.x+Math.sin(a)*r,y:this.rope(l.x)+Math.cos(a)*r,a};};
 g.next=function(first){const left=this.lamps.filter(l=>!l.s&&l!==this.cur);if(!left.length){if(this.cur&&!this.cur.s)this.stayT=this.lv.stay[Math.min(3,this.round)];else this.cur=null;return;}
  /* the first ones are easy to reach */
  const l=first?this.lamps[2]:pick(left);this.cur=l;this.stayT=this.lv.stay[Math.min(3,this.round)];l.pop=0.3;if(!first)Sound.tone(NOTE[l.i]*2,0.25,'sine',0.025);};
 g.light=function(l,x,y){const two=this.run>=2,p=two?2:1;l.s=1;l.pop=0.45;this.lit++;this.run++;this.score+=p;this.burst(x,y,24,1);this.chime(NOTE[l.i],0.09);if(two)this.chime(NOTE[l.i]*1.5,0.04,0.06);
  this.pops.push({x,y:y-34,s:'+'+p,t:0,big:two});if(this.queue.length<GUESTS.length)this.queue.push({who:GUESTS[this.queue.length],x:rnd(0,1)<0.5?-50:690,to:134+this.queue.length*25,d:0});
  if(!this.told.one){this.told.one=1;this.say(SELL,'cxlee',SAY.one,2.6);}
  if(this.lamps.every(q=>q.s)){this.score+=3;this.cur=null;this.cheer=2.4;this.to('full');this.lamps.forEach((q,i)=>{q.ev+=rnd(-1.6,1.6);this.chime(NOTE[i],0.07,0.25+i*0.09);});this.chime(1175,0.07,0.85);this.pops.push({x:320,y:this.foot-26,s:'All lit! +3',t:-0.35,big:true});if(this.round===0||Math.random()<0.4)this.say(SELL,'cxlee',SAY.all,2.4);}
  else this.next();};
 g.chime=function(f,v,d){Sound.tone(f,0.9,'sine',v,null,d||0);Sound.tone(f*2,0.5,'sine',v*0.4,null,d||0);Sound.tone(f*3.01,0.22,'triangle',v*0.25,null,d||0);};

 /* ---------- her finger: anywhere, back, let go ---------- */
 g.can=function(){return !this.over&&this.ph!=='end'&&this.rt.state==='play';};
 g.onDown=function(x,y){this.idle=0;if(!this.can())return false;this.key=null;this.hold={x0:x,y0:y,x,y,t:0};this.crunch(0.05);return true;};
 g.onMove=function(x,y){const h=this.hold;if(!h)return;h.x=x;h.y=y;this.idle=0;};
 g.onUp=function(x,y,cancel){const h=this.hold;if(!h)return;h.x=x;h.y=y;const q=this.aimed(h);this.hold=null;if(cancel||!q){this.idle=this.n?5.4:0.5;return;}this.toss(q.x,q.y);};
 /* where this pull sends the ball. Near the edge of the screen a shorter pull goes as far, so every lamp can be reached from anywhere */
 g.aimed=function(h){const dx=h.x0-h.x,dy=h.y-h.y0,V=this.rt.vw;if(Math.hypot(dx,dy)<13)return null;const gy=clamp((this.hand.y-this.foot+122)/Math.max(30,this.H-8-h.y0),GAIN,5),gx=clamp(310/Math.max(50,dx>0?h.x0+V.l-6:640+V.r-6-h.x0),GAIN,5);
  return {x:this.hand.x+dx*gx,y:clamp(this.hand.y-dy*gy,8,this.H-74)};};
 g.targets=function(){return this.can()?[{id:'ball',x:this.hand.x-30,y:this.hand.y-30,w:60,h:60}]:[];};
 /* keys: the arrows move the ring, E throws */
 g.pick=function(){this.idle=0;if(!this.can())return;if(!this.key){const q=this.cur?this.at(this.cur):{x:320,y:this.foot-50};this.key={x:q.x,y:q.y+20};return;}this.toss(this.key.x,this.key.y);};
 g.drift=function(){return this.wind*this.lv.wind;};
 g.toss=function(x,y){if(this.cool>0||!this.can())return;this.cool=0.28;this.throwT=0.32;this.idle=0;this.n++;this.live=true;const h=this.hand;this.lean=clamp((x-h.x)/300,-1,1);
  this.balls.push({x0:h.x,y0:h.y-6,x1:x,y1:y,w:this.drift(),k:0,arc:22+Math.max(0,h.y-y)*0.16,r:Math.random()*4,tail:[]});this.hiss(0.22,0.07,900,2600);Sound.tone(260,0.16,'sine',0.05,620);};
 /* the way of a ball: a flat bow, and the wind pushes more and more */
 const way=(b,k)=>({x:mix(b.x0,b.x1,k)+b.w*k*k,y:mix(b.y0,b.y1,k)-Math.sin(k*Math.PI)*b.arc});

 /* ---------- where it lands ---------- */
 g.land=function(b){const x=b.x1+b.w,y=b.y1,f=this.foot,V=this.rt.vw,hit=()=>{this.burst(x,y,14);this.thud();};
  let best=null,bd=1e9;for(const l of this.lamps){const q=this.at(l),dx=Math.abs(x-q.x),dy=Math.abs(y-q.y);if(dx<27&&dy<36&&dx+dy*0.7<bd){bd=dx+dy*0.7;best=l;}}
  if(best&&this.cur&&best!==this.cur){const q=this.at(this.cur);if(Math.abs(x-q.x)<25&&Math.abs(y-q.y)<33)best=this.cur;}
  if(best){const l=best;l.ev+=(b.x1>b.x0?1:-1)*rnd(1.4,2.2);l.pop=0.3;this.ropeT=0.4;
   if(l===this.cur&&this.ph==='play'){this.light(l,x,y);return;}
   hit();if(l.s){this.chime(NOTE[l.i],0.05);}else{this.run=0;Sound.tone(210,0.14,'triangle',0.07,170);}return;}
  {const s=this.sign,q=this.signAt();if(Math.abs(x-q.x)<60&&Math.abs(y-q.y)<25){hit();s.sv=9.4+Math.random()*3;s.ev+=(b.x1>b.x0?1:-1)*0.9;this.run=0;[0,0.12,0.24,0.38].forEach((d,i)=>Sound.tone(900-i*90,0.09,'triangle',0.05,1250-i*110,d));return;}}
  const w=this.walk;if(w&&!w.hit&&Math.abs(x-w.x)<(w.k==='hal'?26:18)&&y<w.y-w.up+4&&y>w.y-w.up-(w.k==='hugh'?86:w.k==='hal'?84:66)){this.hitWalker(w,x,y);return;}
  this.run=0;
  if(this.boss>0.4&&!(this.bossD>0)&&Math.abs(x-BOSSX)<17&&y>f-48&&y<f+20){hit();this.bossHit=2;this.boss=Math.min(this.boss,0.9);return;}
  const dial=[534,f+26-111];if(Math.hypot(x-dial[0],y-dial[1])<30){hit();this.mark(x,y,'mark2');this.bong=1.6;[[98,2.4,0.12],[196,2,0.08],[294,1.4,0.045],[415,0.9,0.03]].forEach(q=>Sound.tone(q[0],q[1],'sine',q[2]));this.rt.shake&&this.rt.shake(0.18);if(!this.boss)this.wake(0.7);return;}
  for(const q of this.queue)if(!q.go&&Math.abs(x-q.x)<13&&y<f+62&&y>f+2){hit();q.hop=0.5;q.snow=2.5;Sound.boing();return;}
  if(x>-4&&x<124&&y>f-72&&y<f+56){hit();this.shy=0.6;if(!this.told.cart){this.told.cart=1;this.say(SELL,'cxlee',SAY.cart,2.4);}return;}
  if(y<f-92&&!(x>470&&x<598)){/* over the roof: a small crash far away */Sound.tone(700,0.35,'sine',0.03,240);this.far=0.75;return;}
  if(y<f+2){hit();this.mark(x,y,pick(['mark','mark2']));const win=[[137,180],[189,232],[415,451]].find(q=>x>q[0]&&x<q[1]&&y>f-78&&y<f-20);if(win){Sound.tone(1320,0.08,'triangle',0.05);if(!this.boss&&!this.told.boss)this.wake(0.4);}return;}
  /* on the snow: it only makes a small hole */
  this.burst(x,y,8);Sound.tone(150,0.1,'sine',0.08,80);this.mark(x,y,'hole');};
 g.hitWalker=function(w,x,y){w.hit=0.01;const first=!this.found[w.k];this.found[w.k]=true;this.burst(x,y,20);if(first){this.score+=2;this.pops.push({x,y:w.y-w.up-84,s:'+2',t:0,big:true});}
  if(w.k==='hugh'){/* the shield is in the way, and the ball comes straight back */[[1245,0.5,0.06],[1870,0.4,0.04],[2790,0.3,0.025],[620,0.6,0.05]].forEach(q=>Sound.tone(q[0],q[1],'triangle',q[2]));this.balls.push({back:true,x0:x,y0:y,x1:rnd(250,430),y1:this.H*0.46,w:0,k:0,arc:30,r:0,tail:[]});}
  else this.thud();
  if(w.k==='hal'){[0,1,2].forEach(i=>this.boxes.push({id:['cx-hatbox','cx-case','cx-case'][i],v:[0,5,1][i],x:w.x+w.dir*12-16,y:w.y-8-i*24,vx:w.dir*rnd(10,60)+rnd(-50,50),vy:rnd(-190,-110),a:0,va:rnd(-5,5),t:0}));[0.1,0.35,0.6].forEach(d=>Sound.tone(130+d*60,0.12,'triangle',0.08,80,d));}
  if(w.k==='vega')w.dir=-w.dir;
  if(first)this.say(WHO[w.k].v,WHO[w.k].face,WHO[w.k].say,2.8);};
 g.wake=function(d){this.told.boss=1;this.boss=4.2;this.bossD=d;if(!this.found.boss){this.found.boss=true;this.score+=2;this.bossSay=d+0.15;}};
 g.mark=function(x,y,k){this.marks.push({x,y,k,t:0});if(this.marks.length>16)this.marks.shift();};
 g.burst=function(x,y,n,gold){for(let i=0;i<n&&this.fx.length<150;i++){const a=rnd(0,TAU),v=rnd(20,150);this.fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,l:rnd(0.25,0.7),z:i%3?2:3,c:gold&&i%3===0?'#fae488':i%2?'#ffffff':'#cfe0ea'});}};
 g.thud=function(){Sound.tone(180,0.09,'sine',0.13,70);this.hiss(0.1,0.12,1500,500);};
 g.crunch=function(v){this.hiss(0.07,v,1900,1200);this.hiss(0.05,v*0.7,2400,1500);};
 g.hiss=function(d,v,f,f2){const a=Sound.ctx;if(!a||(window.Snd&&Snd.muted)||this.rt.opts.silent)return;try{if(!g.nb||g.nb.sampleRate!==a.sampleRate){const n=a.sampleRate|0;g.nb=a.createBuffer(1,n,a.sampleRate);const q=g.nb.getChannelData(0);for(let i=0;i<n;i++)q[i]=Math.random()*2-1;}
  const o=a.createBufferSource(),b=a.createBiquadFilter(),k=a.createGain(),t=a.currentTime;o.buffer=g.nb;b.type='bandpass';b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(f2||f,t+d);b.Q.value=0.8;k.gain.setValueAtTime(v,t);k.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(b);b.connect(k);k.connect(a.destination);o.start(t,Math.random()*0.4,d+0.02);}catch(e){}};

 /* ---------- time ---------- */
 g.update=function(dt){const rt=this.rt;this.t0+=dt;this.idle+=dt;this.gt+=dt;const V=rt.vw;
  if(this.talk){this.talk.t-=dt*(rt.talkT>0?0.35:1);if(this.talk.t<=0)this.talk=null;}
  for(const k of ['cool','throwT','tip','ropeT','bong','shy','cheer','bossHit'])if(this[k]>0)this[k]-=dt;
  if(this.far>0){this.far-=dt;if(this.far<=0){[2200,2900,1700,3300].forEach((f,i)=>Sound.tone(f,0.12,'triangle',0.02,f*0.8,i*0.07));}}
  this.windTo+=0;this.wind+=(this.windTo*(0.85+0.15*Math.sin(this.gt*0.9))-this.wind)*Math.min(1,dt*1.6);
  const amp=SWING[Math.min(3,this.round)];this.amp+=(amp-this.amp)*Math.min(1,dt*0.9);this.dark+=((0.4-this.lamps.filter(l=>l.s).length*0.06)-this.dark)*Math.min(1,dt*4);
  for(const l of this.lamps){l.ev+=(-l.ea*26-l.ev*1.7)*dt;l.ea+=l.ev*dt;if(l.pop>0)l.pop-=dt;}
  {const s=this.sign;s.ev+=(-s.ea*22-s.ev*1.5)*dt;s.ea+=s.ev*dt;if(s.sv){s.spin+=s.sv*dt;s.sv*=1-dt*1.5;const near=px(s.spin/Math.PI)*Math.PI;if(Math.abs(s.sv)<2.4){s.sv=0;s.rest=near;}}else if(s.rest!=null)s.spin+=(s.rest-s.spin)*Math.min(1,dt*7);}
  for(const f of this.fx){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=300*dt;f.l-=dt;}this.fx=this.fx.filter(f=>f.l>0);for(const m of this.marks)m.t+=dt;this.marks=this.marks.filter(m=>m.t<9);for(const p of this.pops)p.t+=dt;this.pops=this.pops.filter(p=>p.t<1.3);
  for(const q of this.glass)q.t+=dt;this.glass=this.glass.filter(q=>q.t<2.4);
  for(const b of this.boxes){b.t+=dt;if(!b.down){b.vy+=420*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.va*dt;if(b.y>this.foot+74+b.v*2){b.y=this.foot+74+b.v*2;if(Math.abs(b.vy)>90){b.vy*=-0.35;b.vx*=0.5;b.va*=0.4;}else{b.down=true;b.a=0;}}}}this.boxes=this.boxes.filter(b=>b.t<5);
  for(const f of this.flakes){f.x+=(this.wind*70+this.storm*this.windTo*620+Math.sin(this.gt*1.2+f.s)*7)*f.z*dt;f.y+=(24+this.storm*60)*f.z*dt;if(f.x>646+V.r)f.x=-V.l-6;if(f.x<-V.l-6)f.x=646+V.r;if(f.y>V.H+4)f.y=-4;}
  /* balls in the air */
  for(const b of this.balls){b.k+=dt/(b.back?0.42:FLY);b.r+=dt*9;const q=way(b,Math.min(1,b.k));b.tail.push(q);if(b.tail.length>6)b.tail.shift();if(b.k>=1){b.gone=true;if(b.back){this.glass.push({x:b.x1,y:b.y1,t:0});this.thud();Sound.tone(90,0.2,'sine',0.12,50);rt.shake&&rt.shake(0.25);}else this.land(b);}}this.balls=this.balls.filter(b=>!b.gone);
  this.people(dt);
  if(this.key){const v=210*dt;this.key.x=clamp(this.key.x+((rt.held('right')?1:0)-(rt.held('left')?1:0))*v,6,634);this.key.y=clamp(this.key.y+((rt.held('down')?1:0)-(rt.held('up')?1:0))*v,20,this.H-80);}
  if(this.hold){this.hold.t+=dt;const q=this.aimed(this.hold),d=q?Math.floor(Math.hypot(this.hold.x-this.hold.x0,this.hold.y-this.hold.y0)/16):0;if(d>(this.hold.d||0))this.crunch(0.045);this.hold.d=d;}
  if(this.ph==='play'){if(!this.live&&this.t0>7)this.live=true;if(this.live&&!this.rt.isAuto()||this.rt.isAuto()){const was=this.time;this.time-=dt;if(this.time<5&&Math.ceil(was)!==Math.ceil(this.time)&&this.time>0)Sound.tone(1100,0.05,'square',0.022);}
   if(this.cur){this.stayT-=dt;if(this.stayT<=0){this.run=0;this.next();}}
   if(this.time<=0&&!this.balls.length){this.time=0;this.finishUp();}}
  else if(this.ph==='full'){if(this.t0>(this.round?1.5:2.3)){this.round++;this.to('storm');this.windTo=-Math.sign(this.windTo||1)*clamp(0.5+this.round*0.2+rnd(0,0.15),0,1);this.hiss(1.5,0.11,300,1500);Sound.tone(200,1.4,'sine',0.03,420);if(this.round<3)this.say(SELL,'cxlee',SAY.wind,2.2);}}
  else if(this.ph==='storm'){this.storm=Math.sin(clamp(this.t0/1.7,0,1)*Math.PI);const f=this.t0/1.3,x=this.windTo>0?mix(-60,700,f):mix(700,-60,f);for(const l of this.lamps)if(l.s&&(this.windTo>0?l.x<x:l.x>x)){l.s=0;l.pop=0.3;l.ev+=this.windTo*2.4;this.burst(l.x,this.rope(l.x)+30,8);Sound.tone(300,0.12,'sine',0.03,180);}
   if(this.t0>1.75){this.storm=0;this.lamps.forEach(l=>{l.s=0;});this.to('play');this.next();}}
  else if(this.ph==='end'){if(this.t0>1.0&&!this.cone&&this.won)this.cone={t:0};if(this.cone)this.cone.t+=dt;if(this.t0>3.1&&!this.over){this.over=true;const s=this.score;rt.funEnd({won:this.won,score:s,text:s>=this.lv.need*2?'What an arm!':this.won?'The square is bright!':'A little too dark!'});}}
  this.auto(dt);};
 g.finishUp=function(){this.won=this.score>=this.lv.need;this.cur=null;this.hold=null;this.to('end');if(this.won){this.cheer=3;this.lamps.forEach((l,i)=>{if(!l.s){l.s=1;l.pop=0.4;}this.chime(NOTE[i],0.06,i*0.08);});}else Sound.tone(330,0.4,'triangle',0.05,220);this.say(SELL,'cxlee',this.won?SAY.good:SAY.ok,3.4);};

 /* ---------- people: the queue at the cart, and whoever walks across ---------- */
 g.people=function(dt){const V=this.rt.vw,f=this.foot;
  for(const q of this.queue){const d=q.to-q.x,m=Math.min(Math.abs(d),95*dt);if(Math.abs(d)>0.5){q.x+=Math.sign(d)*m;q.d+=m;q.dir=Math.sign(d);}else q.dir=0;if(q.hop>0)q.hop-=dt;if(q.snow>0)q.snow-=dt;}
  let w=this.walk;if(!w&&this.ph==='play'&&this.line.length&&TIME-this.time>this.nextWalk){const k=this.line.shift(),dir=Math.random()<0.5?1:-1;this.walk=w={k,dir,x:dir>0?-V.l-40:680+V.r,y:f+72,up:0,d:0,hit:0,t:0};}
  if(w){w.t+=dt;const stop=w.hit&&w.hit<(w.k==='hal'?2.6:w.k==='hugh'?0.9:1.4);if(w.hit)w.hit+=dt;const v=(w.k==='vega'?62:w.k==='hal'?50:56)*(stop?0:1)*(w.k==='vega'&&w.hit?1.3:1);w.x+=w.dir*v*dt;w.d+=v*dt;w.up=w.k==='vega'?Math.abs(Math.sin(w.t*1.9))*34:0;
   if(w.k==='hal'&&!w.hit&&Math.random()<dt*0.7)Sound.tone(420,0.05,'triangle',0.02,360);if(w.dir>0?w.x>690+V.r:w.x<-V.l-50){this.walk=null;this.nextWalk=TIME-this.time+rnd(2,3.5);}}
  if(this.boss>0){if(this.bossD>0)this.bossD-=dt;else this.boss-=dt;if(this.bossSay>0){this.bossSay-=dt;if(this.bossSay<=0)this.say(WHO.boss.v,WHO.boss.face,WHO.boss.say,3);}}};

 /* ---------- it plays itself, with the same finger ---------- */
 g.auto=function(dt){const rt=this.rt;if(!rt.isAuto()){if(this.ghost){this.ghost=null;this.hold=null;}return;}
  const G=this.ghost||(this.ghost={x:470,y:this.H-92,down:false,w:0.5});G.w-=dt;if(!this.can()||!this.cur||this.ph!=='play'){if(G.down){G.down=false;this.hold=null;}G.w=0.3;return;}
  if(!G.down){const bx=470,by=this.H-92,d=Math.hypot(bx-G.x,by-G.y),m=Math.min(d,700*dt);if(d>1){G.x+=(bx-G.x)/d*m;G.y+=(by-G.y)/d*m;return;}if(G.w>0)return;G.down=true;G.t=0;G.off=Math.random()<(rt.err||0)?[rnd(40,130)*(Math.random()<0.5?-1:1),rnd(-40,90)]:[rnd(-7,7),rnd(-8,8)];this.onDown(G.x,G.y);return;}
  G.t+=dt;const h=this.hold;if(!h){G.down=false;return;}const V=rt.vw,q=this.at(this.cur,FLY),tx=q.x-this.drift()+G.off[0],ty=q.y+G.off[1],DX=tx-this.hand.x,DY=this.hand.y-ty,gx=clamp(310/Math.max(50,DX>0?h.x0+V.l-6:640+V.r-6-h.x0),GAIN,5),gy=clamp((this.hand.y-this.foot+122)/Math.max(30,this.H-8-h.y0),GAIN,5),wx=h.x0-DX/gx,wy=h.y0+DY/gy,d=Math.hypot(wx-G.x,wy-G.y),m=Math.min(d,330*dt);
  if(d>0.1){G.x+=(wx-G.x)/d*m;G.y+=(wy-G.y)/d*m;}this.onMove(G.x,G.y);if(G.t>0.45&&d<2){this.onUp(G.x,G.y,false);G.down=false;G.w=rnd(0.25,0.5);}};

 /* ============================================ the picture ============================================ */
 const kit=(c,n,x,y,k,flip)=>{const im=pic(KIT),q=ART[n];if(!im||!q)return;k=k||1;c.imageSmoothingEnabled=false;if(flip){c.save();c.translate(px(x)+q[2]*k,px(y));c.scale(-1,1);c.drawImage(im,q[0],q[1],q[2],q[3],0,0,q[2]*k,q[3]*k);c.restore();}else c.drawImage(im,q[0],q[1],q[2],q[3],px(x),px(y),q[2]*k,q[3]*k);};
 const man=(c,who,x,y,row,fr,k,up)=>{const im=pic(CH+who+'-walk.png');k=k||1;if(!im)return;c.imageSmoothingEnabled=false;c.drawImage(im,fr*48,row*64,48,64,px(x-24*k),px(y-63*k-(up||0)),48*k,64*k);};
 const shade=(c,x,y,w,a)=>{c.globalAlpha=a||0.22;c.fillStyle='#1c2a4a';c.beginPath();c.ellipse(px(x),px(y),w,w*0.24,0,0,7);c.fill();c.globalAlpha=1;};
 const glow=(c,x,y,r,a,col)=>{c.fillStyle=col||'#fae488';for(let i=0;i<4;i++){c.globalAlpha=a*(0.55+i*0.3);c.beginPath();c.arc(px(x),px(y),r*(1-i*0.22),0,7);c.fill();}c.globalAlpha=1;};
 /* the square, painted once for each screen: the sky, the hotel, its clock, the snow */
 g.back=function(c){const v=this.rt.vw,CX=window.CX,im=pic(KIT),key=[v.W,v.H,v.S,v.l,CX&&CX.draw?1:0,im?1:0].join('|');let b=this._bg;
  if(!b||b.key!==key){const cv=document.createElement('canvas');cv.width=Math.ceil(v.W*v.S);cv.height=Math.ceil(v.H*v.S);const q=cv.getContext('2d'),f=this.foot,l=-Math.ceil(v.l)-2,r=642+Math.ceil(v.r),H=Math.ceil(v.H)+2,w=r-l;q.imageSmoothingEnabled=false;q.setTransform(v.S,0,0,v.S,v.l*v.S,0);
   /* evening: flat bands of blue, stars, far white hills */
   const SKY=['#2b3a63','#34466f','#3f547f','#4f678f','#657e9f','#8296ae'];for(let i=0;i<6;i++){const y=px(i/6*(f-40)),y2=px((i+1)/6*(f-40));R(q,l,y,w,y2-y+1,SKY[i]);if(i)for(let x=l;x<r;x+=4)R(q,x+(i%2)*2,y-1,2,1,SKY[i]);}
   for(let i=0;i<46;i++){const x=l+(i*97.3%w),y=(i*53.7)%(f-70);R(q,px(x),px(y),i%5?1:2,i%5?1:2,i%3?'#aebfd8':'#f4f9fd');}
   const top=f-104;
   /* two chimneys, the roof, the wall with its windows */
   kit(q,'chimney',206,top-34);kit(q,'chimney',392,top-30);kit(q,'chimney',36,top-32);for(let x=l-((l%64)+64)%64;x<r;x+=64)kit(q,'roof',x,top);
   if(CX&&CX.wall)CX.wall(q,'stone',l,top+42,w,62,0);else R(q,l,top+42,w,62,'#a8a49e');
   for(let x=140;x>l-60;x-=52)if(x>120||x<4)kit(q,'win1',x,f-74);[192,415].forEach((x,i)=>kit(q,'win'+(i?0:1),x,f-74));for(let x=604;x<r;x+=52)kit(q,'win1',x,f-74);
   /* the snow of the square, trodden where people walk */
   for(let y=0;f+y*32<H;y++)for(let x=-Math.ceil((-l)/32);x*32<r;x++){const path=y===1||y===0&&x>7&&x<12;if(CX&&CX.floor)CX.floor(q,path?'path':'snow',x*32,f+y*32,x,y,(a,b)=>b===1||b===0&&a>7&&a<12?'cx-path':'cx-snow');else R(q,x*32,f+y*32,32,32,path?'#d3dfe9':'#eef3f7');}
   R(q,l,f,w,4,'rgba(28,42,74,.30)');R(q,l,f+4,w,4,'rgba(28,42,74,.14)');
   if(CX&&CX.draw){CX.draw(q,'cx-frontdoor',256,f+2);[[l+6,f+8],[636,f+16]].forEach(p=>CX.draw(q,'cx-fir',p[0],p[1],{v:0}));CX.draw(q,'cx-clock',470,f+26);CX.draw(q,'cx-snowpile',404,f+20);
    if(H-f>205){/* a tablet shows more of the square */CX.draw(q,'cx-snowman',500,f+134,{stage:5});CX.draw(q,'cx-bench',96,f+128);[[180,118],[205,112],[232,120],[258,113],[430,104],[452,112]].forEach(p=>{R(q,p[0],f+p[1],3,5,'#b4c6d6');R(q,p[0]+7,f+p[1]+5,3,5,'#b4c6d6');});}}
   this._bg=b={cv,key};}
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(b.cv,0,0);c.restore();};
 g.poles=function(c){const f=this.foot;for(const x of POLES){shade(c,x+5,f+46,15,0.25);R(c,x-3,f-104,7,150,INK);R(c,x-2,f-103,5,148,'#2a3346');R(c,x-2,f-103,2,148,'#5d6c88');for(const y of [f-60,f+10]){R(c,x-4,y,9,5,INK);R(c,x-3,y+1,7,3,'#c99130');R(c,x-3,y+1,7,1,'#f6cf4e');}step(c,x-6,f+36,13,11,INK);step(c,x-5,f+37,11,9,'#2a3346');R(c,x-4,f+37,3,8,'#5d6c88');step(c,x-6,f-112,13,11,INK);step(c,x-5,f-111,11,9,'#e6b43c');R(c,x-3,f-110,3,3,'#fff0b4');R(c,x-5,f-114,11,4,'#f4f9fd');R(c,x-4,f-115,8,2,'#ffffff');R(c,x-9,f+45,20,3,'#f4f9fd');}};
 g.ropes=function(c){const j=this.ropeT>0?Math.sin(this.ropeT*42)*3*this.ropeT:0;for(let x=POLES[0];x<=POLES[2];x+=2){const y=this.rope(x)+j*Math.sin((x-POLES[0])/70);R(c,x,px(y)-1,2,4,INK);R(c,x,px(y),2,2,'#4a3a3a');if((x>>1)%9<6)R(c,x,px(y)-2,2,2,'#e4eef5');}};
 g.drawLamp=function(c,l,t){const q=this.at(l),py=this.rope(l.x),on=l.s===1,cur=l===this.cur,pop=l.pop>0?1+Math.sin(l.pop*24)*0.10*(l.pop/0.4):1;
  if(on){glow(c,q.x,q.y+3,54+Math.sin(t*3+l.i)*2,0.10,'#ffd98a');glow(c,q.x,q.y+3,30,0.13);}
  else if(cur){const k=0.5+0.5*Math.sin(t*7);glow(c,q.x,q.y+3,34+k*8,0.10+0.06*k,'#fae488');}
  c.save();c.translate(l.x,py);c.rotate(-q.a);R(c,-1.5,0,3,l.len+3,INK);R(c,-0.5,0,1,l.len+2,'#8d7a5a');c.translate(0,l.len+31);c.scale(pop,pop);kit(c,on?'lit':cur&&Math.sin(t*7)>-0.75?'glim':'snowed',-20,-31);c.restore();
  if(cur&&(this.n<4||this.tip>0||this.stayT<1.6&&Math.sin(t*18)>0||this.level===1&&this.stayT>0)){const b=px(Math.abs(Math.sin(t*5))*5),x=px(q.x),y=px(q.y+38+b);for(let i=0;i<9;i++){R(c,x-i-2,y+i-1,i*2+4,1,INK);}R(c,x-5,y+7,10,8,INK);for(let i=0;i<8;i++)R(c,x-i-0.5,y+i,i*2+1,1,GOLD);R(c,x-3.5,y+7,7,7,GOLD);}};
 g.signAt=function(){const s=this.sign,a=0.55*this.amp*Math.sin(this.gt*2.3)+s.ea+this.wind*0.07,y=this.rope(SIGN[0]);return {x:SIGN[0]+Math.sin(a)*42,y:y+42,a,py:y};};
 g.drawSign=function(c){const q=this.signAt(),k=Math.cos(this.sign.spin),n=k>=0?'sign':'back',w=Math.max(0.05,Math.abs(k));c.save();c.translate(SIGN[0],q.py);c.rotate(-q.a);for(const x of [-44,44]){for(let y=0;y<20;y+=4){R(c,x*w-1.5,y,3,4,INK);R(c,x*w-0.5,y+1,1,2,'#8d99a8');}}c.scale(w,1);kit(c,n,-58,18);if(w<0.7){c.globalAlpha=0.35*(1-w);R(c,-56,20,112,40,'#1c2a4a');c.globalAlpha=1;}c.restore();};
 g.drawWalker=function(c,t){const w=this.walk;if(!w)return;const o=WHO[w.k],stop=w.hit&&w.hit<(w.k==='hal'?2.6:w.k==='hugh'?0.9:1.4),row=stop?0:w.dir>0?2:1,fr=stop?0:Math.floor(w.d/9)%4,sh=stop&&w.k!=='hal'?px(Math.sin(w.hit*40)*Math.max(0,1.5-w.hit*2)):0,bob=fr%2;shade(c,w.x+3,w.y-1,17-w.up*0.15);man(c,o.sheet,w.x+sh,w.y,row,fr,1,w.up);
  if(w.k==='hugh')kit(c,'shield',w.x-20+(w.hit&&w.hit<0.4?px(rnd(-2,2)):0),w.y-79+bob);
  if(w.k==='hal'&&!w.hit&&window.CX&&CX.draw){const lean=Math.sin(w.t*5)*1.5,x=w.x+w.dir*13-16;CX.draw(c,'cx-case',x,w.y-20+bob,{v:1});CX.draw(c,'cx-case',x+px(lean),w.y-43+bob,{v:5});CX.draw(c,'cx-hatbox',x+px(lean*2.4),w.y-67+bob,{});}
  if(w.hit&&w.k!=='hugh'&&w.k!=='hal'){const k=w.k==='vega'?0:6;kit(c,w.k==='vega'?'mark':'mark2',w.x-(w.k==='vega'?14:12)+sh,w.y-w.up-62+k+Math.min(8,w.hit*3));if(w.k==='pirate')R(c,px(w.x)-10+sh,px(w.y)-66,20,3,'#f4f9fd');}
  if(w.hit&&w.k==='hal'&&w.hit<2.4){text(c,'!',w.x,w.y-76,20,'#fff6d8','center','J');}};
 g.drawQueue=function(c,t){const f=this.foot;for(const q of this.queue.slice().sort((a,b)=>a.x-b.x)){const y=f+58,go=q.dir,hop=q.hop>0?Math.sin(q.hop/0.5*Math.PI)*9:this.cheer>0&&!go?Math.abs(Math.sin(t*8+q.to))*7:0;shade(c,q.x+3,y-1,14);man(c,q.who,q.x,y,go>0?2:go<0?1:1,go?Math.floor(q.d/9)%4:0,1,hop);if(q.snow>0){R(c,px(q.x)-7,px(y-60-hop),14,3,'#f4f9fd');R(c,px(q.x)-5,px(y-62-hop),10,2,'#ffffff');}}};
 g.drawFront=function(c,t){const v=this.rt.vw,l=-Math.ceil(v.l)-2,r=642+Math.ceil(v.r),H=this.H,top=x=>px(H-22-7*Math.sin(x*0.013+1)-4*Math.sin(x*0.041));
  /* Chloe from behind, twice as big: she stands beside us */
  const q=this.hold&&this.aimed(this.hold),p=q?clamp((q.x-this.hand.x)/300,-1,1):0,th=this.throwT>0?this.throwT/0.32:0,ln=th?this.lean*9*Math.sin(th*Math.PI):-p*7,dn=q?5:0,up=th?Math.sin(th*Math.PI)*7:this.cheer>0?Math.abs(Math.sin(t*8))*8:0;
  const im=pic(CH+HER+'-walk.png'),fy=H+22+dn-up,fr=q?1:th?3:0;if(im){c.imageSmoothingEnabled=false;for(let i=0;i<64;i+=2)c.drawImage(im,fr*48,192+i,48,2,px(320-48+ln*Math.pow((64-i)/64,1.2)),px(fy-126+i*2),96,4);}
  /* the bank of snow in front, and the balls she has made */
  for(let x=l;x<r;x+=2){const y=top(x);R(c,x,y-1,2,1,'#8fb0c6');R(c,x,y,2,3,'#ffffff');R(c,x,y+3,2,7,'#eef4f9');R(c,x,y+10,2,H-y,'#d3e2ee');}
  for(let i=0;i<26;i++){const x=l+(i*83%(r-l)),y=top(x)+8+(i*7%9);R(c,x,y,6+i%5,1,i%2?'#b9cede':'#ffffff');}
  [[238,8],[256,10],[274,8],[247,-3],[265,-3],[256,-14]].forEach(([x,y])=>kit(c,'b1',x-9,top(256)-10+y));
  /* the ball in her hand: it comes to us while she pulls, and she packs it a little bigger */
  if(!(this.cool>0.05)&&this.can()){const h=this.hand,k=q?1:0,bx=h.x+(q?-(q.x-h.x)*0.10:0)+ln*0.3,by=h.y+(q?Math.min(20,(h.y-q.y)*0.10):Math.sin(t*2.4)*1.5);this.bp={x:bx,y:by};kit(c,k?'b0':'b1',bx-(k?11:9),by-(k?11:9));}};
 g.aimLine=function(c,t){const q=this.hold?this.aimed(this.hold):this.key;if(!q||!this.can())return;const h=this.hand,b={x0:h.x,y0:h.y-6,x1:q.x,y1:q.y,w:this.level===1||this.tip>0?this.drift():0,arc:22+Math.max(0,h.y-q.y)*0.16},full=this.lv.dots===1||this.tip>0,n=15,end=full?1:this.lv.dots,on=this.cur&&this.level===1&&(()=>{const a=this.at(this.cur,FLY),e=way(b,1);return Math.abs(e.x-a.x)<23&&Math.abs(e.y-a.y)<31;})(),col=on?GOLD:'#ffffff';
  for(let i=1;i<n;i++){const k=(i+(t*3%1))/n;if(k>end)break;const p=way(b,k),z=k<0.4?5:k<0.75?4:3;R(c,px(p.x-z/2)-1,px(p.y-z/2)-1,z+2,z+2,'rgba(28,34,60,.75)');R(c,px(p.x-z/2),px(p.y-z/2),z,z,col);}
  if(full){const p=way(b,1),r=on?15:12;for(const [w,cc] of [[5,'rgba(28,34,60,.8)'],[2.5,col]]){c.strokeStyle=cc;c.lineWidth=w;c.beginPath();c.arc(p.x,p.y,r,0,7);c.stroke();}c.lineWidth=1;R(c,px(p.x)-1,px(p.y)-1,3,3,col);}};
 g.draw=function(c,t){const v=this.rt.vw,f=this.foot,l=-Math.ceil(v.l)-2,w=Math.ceil(v.W)+4,CX=window.CX;this.back(c);
  for(const m of this.marks){const s=Math.min(6,m.t*1.2);c.globalAlpha=clamp((9-m.t)*0.8,0,1);if(m.k==='hole'){c.fillStyle='#a9c0d4';c.beginPath();c.ellipse(px(m.x),px(m.y),8,3,0,0,7);c.fill();R(c,px(m.x)-6,px(m.y)+2,12,1,'#ffffff');}else kit(c,m.k,m.x-13,m.y-13+s);c.globalAlpha=1;}
  /* the cart and its keeper, the queue, whoever walks by */
  if(CX&&CX.draw)CX.draw(c,'cx-chestnut',25,f+52,{},t);if(this.shy>0)for(let i=0;i<5;i++)R(c,35+i*18,f-60+px((0.6-this.shy)*60)+i%2*4,5,4,'#ffffff');
  shade(c,17,f+61,14);man(c,SELL,14,f+62,0,0,1,this.cheer>0?Math.abs(Math.sin(t*7))*5:0);this.poles(c);this.drawQueue(c,t);this.drawWalker(c,t);
  for(const b of this.boxes){if(!CX||!CX.draw)break;c.globalAlpha=clamp((5-b.t)*2,0,1);c.save();c.translate(px(b.x+16),px(b.y-12));c.rotate(b.a);CX.draw(c,b.id,-16,12,{v:b.v},t);c.restore();c.globalAlpha=1;}
  /* the Manager comes out of the door, says it nicely, and goes in again */
  if(this.boss>0&&!(this.bossD>0)){const u=4.2-this.boss,k=ease(Math.min(u,this.boss)*1.9),y=f+3+k*17,go=u<0.55||this.boss<0.55;c.globalAlpha=clamp(Math.min(u,this.boss)*7,0,1);shade(c,BOSSX+3,y-1,13);c.globalAlpha=clamp(Math.min(u,this.boss)*7,0,1);man(c,'cxmanager',BOSSX,y,this.boss<0.55?3:0,go?Math.floor(t*7)%4:0,1);if(this.bossHit>0){R(c,BOSSX-9,px(y)-66,18,4,'#f4f9fd');R(c,BOSSX-6,px(y)-68,12,2,'#ffffff');}c.globalAlpha=1;}
  if(this.bong>0){const q=1.6-this.bong;c.strokeStyle='#fff0b8';c.lineWidth=2;for(let i=0;i<3;i++){const r=30+((q*50+i*22)%66);c.globalAlpha=clamp(this.bong,0,1)*0.8*(1-(r-30)/66);c.beginPath();c.arc(534,f-85,r,0,7);c.stroke();}c.lineWidth=1;c.globalAlpha=1;}
  /* the evening gets brighter with every lamp */
  if(this.dark>0.01){c.globalAlpha=this.dark;R(c,l,-4,w,this.H+8,'#16204a');c.globalAlpha=1;}
  for(const q of this.lamps)if(q.s){c.fillStyle='#ffe2a0';for(let i=0;i<3;i++){c.globalAlpha=0.07;c.beginPath();c.ellipse(q.x,f+56,64-i*17,17-i*4.5,0,0,7);c.fill();}c.globalAlpha=1;}
  for(const s of this.flakes)if(s.z<=1.1)R(c,px(s.x),px(s.y),s.z<0.8?1:2,s.z<0.8?1:2,s.z<0.8?'#b9cbe0':'#e4eef5');
  this.ropes(c);this.drawSign(c);for(const q of this.lamps)this.drawLamp(c,q,t);
  for(const q of this.fx){c.globalAlpha=Math.min(1,q.l*4);R(c,px(q.x),px(q.y),q.z,q.z,q.c);}c.globalAlpha=1;
  this.drawFront(c,t);this.aimLine(c,t);
  for(const b of this.balls){const k=Math.min(1,b.k),n=b.tail.length;for(let i=1;i<n;i++){c.globalAlpha=0.10+0.32*i/n;const z=2+i*0.7;R(c,px(b.tail[i-1].x-z/2),px(b.tail[i-1].y-z/2),z,z,'#ffffff');}c.globalAlpha=1;const p=b.tail[n-1]||way(b,k),s=b.back?k*2.6+0.6:0;if(b.back)kit(c,'b1',p.x-9.5*s,p.y-9.5*s,s);else{const id=k<0.2?0:k<0.45?1:k<0.75?2:3,r=[11,9,7,5][id];kit(c,'b'+id,p.x-r,p.y-r);}}
  for(const s of this.flakes)if(s.z>1.1){const z=s.z>1.7?4:3;R(c,px(s.x),px(s.y),z,z,'#f4f9fd');if(this.storm>0.2){c.globalAlpha=0.6;R(c,px(s.x)-(this.windTo>0?14:0),px(s.y)+1,14,1,'#ffffff');c.globalAlpha=1;}}
  if(this.storm>0){c.globalAlpha=0.42*this.storm;R(c,l,-4,w,this.H+8,'#eef4f9');c.globalAlpha=1;}
  /* snow on the glass: it slides down and is gone */
  for(const q of this.glass){const k=ease((q.t-0.7)/1.7);c.globalAlpha=clamp((2.4-q.t)*2,0,1);const z=q.t<0.09?1.5:2;kit(c,'glass',q.x-48*z,q.y-48*z+k*this.H*0.5,z);c.globalAlpha=1;}
  for(const p of this.pops){if(p.t<0)continue;const y=px(Math.max(60+v.top,p.y)-Math.min(1,p.t*5)*10),z=p.big?26:22,ww=textW(c,p.s,z,'J')+18;c.globalAlpha=clamp((1.3-p.t)*5,0,1);panel(c,clamp(px(p.x-ww/2),4,636-ww),y-14,ww,29,p.big?GOLD:'#fff4dc',p.big?{foot:'#d99a1c',lip:'#fff0b8'}:{});text(c,p.s,clamp(px(p.x),4+ww/2,636-ww/2),y-1,z,INK,'center','J');c.globalAlpha=1;}
  if(this.cone){const k=ease(this.cone.t/0.9),x=mix(60,this.hand.x+4,k),y=mix(f+10,this.hand.y-40,k)-Math.sin(k*Math.PI)*60;glow(c,x,y,34*k,0.12);kit(c,'cone',x-24,y-32,2);}
  /* a hand shows it, until her first throw */
  if(!this.hold&&!this.key&&!this.rt.isAuto()&&this.can()&&(this.n===0?this.idle>0.9:this.idle>6)){const k=(this.idle*0.62)%1,m=ease((k-0.12)/0.5),x=this.hand.x+4,y=this.hand.y;c.globalAlpha=k<0.08?k*12:k>0.84?Math.max(0,(1-k)*6):1;if(k<0.74)for(let i=1;i<6;i++)R(c,px(x+m*26*(i/6))-1,px(y+m*46*(i/6))-1,3,3,'#ffffff');S.hand(c,x+m*26,y+m*46,k>0.1&&k<0.74);c.globalAlpha=1;}
  if(this.ghost&&this.rt.isAuto())S.hand(c,this.ghost.x,this.ghost.y,this.ghost.down);
  this.words(c);};
 /* who is talking: a face and the line, at the bottom left, under nothing she has to hit */
 g.words=function(c){if(!this.talk)return;const s=this.talk.s,im=pic(FACE+this.talk.face+'.png'),max=172;let ls=[s];if(textW(c,s,14)>max){ls=[''];for(const w of s.split(' ')){const q=ls[ls.length-1],a=q?q+' '+w:w;if(textW(c,a,14)>max&&q)ls.push(w);else ls[ls.length-1]=a;}}
  const w=Math.max.apply(null,ls.map(q=>textW(c,q,14)))+64,h=Math.max(44,14+ls.length*17),x=8,y=this.H-h-9-(this.rt.vw.bot||0);panel(c,x,y,w,h,'#fffdf4');if(im){c.save();c.beginPath();c.rect(x+4,y-6,44,h+2);c.clip();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,x+4,y+h-48,44,44);c.restore();c.imageSmoothingEnabled=false;}
  ls.forEach((q,i)=>text(c,q,x+54,y+(h-3)/2+(i-(ls.length-1)/2)*17,14,INK));};

 /* ---------- the top bar and the card at the end ---------- */
 g.hud=function(c,rt,runner){const y=5+rt.vw.top,v=rt.vw;c.save();c.beginPath();c.rect(492,0,200+v.r,60+v.top);c.clip();runner(c,rt);c.restore();
  wood(c,6,y,66,28);const im=pic(KIT),q=ART.lit;if(im){c.imageSmoothingEnabled=true;c.drawImage(im,q[0],q[1],q[2],q[3],11,y+2,16.5,24);c.imageSmoothingEnabled=false;}text(c,String(this.score),50,y+13.5,20,'#ffe08a','center','J');
  const k=clamp(this.time/TIME,0,1),low=this.time<10;wood(c,76,y,112,28);R(c,84,y+9,72,9,INK);R(c,85,y+10,70,7,'#542c16');R(c,85,y+10,px(70*k),7,low?'#e2664a':k<0.5?'#f2b632':'#7ed6a5');R(c,85,y+10,px(70*k),2,'rgba(255,255,255,.4)');text(c,String(Math.ceil(this.time)),172,y+13.5,20,low&&Math.sin(rt.t*9)>0?'#ff9a80':'#fff','center','J');
  /* the wind: which way, and one to three arrows */
  wood(c,192,y,54,28);const d=this.wind>=0?1:-1,n=Math.abs(this.wind)<0.12?0:Math.abs(this.wind)<0.5?1:Math.abs(this.wind)<0.78?2:3,m=px((rt.t*14)%5)*d;if(!n)R(c,212,y+13,14,2,'#fff4dc');for(let i=0;i<n;i++){const cx=219+(i-(n-1)/2)*12*d+m*0.5;for(let j=0;j<6;j++){R(c,px(cx+(j-3)*d),y+13-6+j,3,1,'#fff4dc');R(c,px(cx+(j-3)*d),y+13+6-j,3,1,'#fff4dc');}R(c,px(cx+3*d),y+13,3,1,'#fff4dc');}
  if(this.run>=2&&this.ph==='play'){const b=px(Math.abs(Math.sin(rt.t*6))*2);panel(c,250,y-b,34,27,GOLD,{foot:'#d99a1c',lip:'#fff0b8'});text(c,'x2',267,y+12-b,20,INK,'center','J');}};
 g.result=function(c){const rt=this.rt,r=rt.res||rt.makeResult(false),b=rt.resultButtons(),k=L.keysHints(),t=rt.t,on=Math.sin(t*4)>0.6&&rt.stateT>=0.8;
  wood(c,37,3,246,176);panel(c,42,24,236,150,'#fff4dc',{flat:1});text(c,r.text||'Good try!',160,14.5,16,'#ffe08a','center','J');
  const sc=r.points==null?this.score:r.points,im=pic(KIT),q=ART[r.won?'lit':'snowed'];if(im){c.imageSmoothingEnabled=false;for(const [x,a] of [[66,0.10],[254,-0.10]]){c.save();c.translate(x,28);c.rotate(a*Math.sin(t*2.2+x));if(r.won){c.globalAlpha=0.25;c.fillStyle='#fae488';c.beginPath();c.arc(0,26,24,0,7);c.fill();c.globalAlpha=1;}c.drawImage(im,q[0],q[1],q[2],q[3],-17,0,34,49);c.restore();}}
  text(c,String(sc),160,44,36,INK,'center','J');text(c,sc===1?'point':'points',160,62,12,'#6b5a45','center');if(r.best!=null&&r.best>0)text(c,r.newBest&&r.won?'Your best so far!':'Best: '+r.best,160,76,10.5,r.newBest&&r.won?'#2f8f73':'#6b5a45','center');
  /* who got snow today */
  text(c,'Who got snow?',160,91,10.5,INK,'center');const nf=ORDER.filter(w=>this.found[w]).length;ORDER.forEach((w,i)=>{const x=74+i*36,y=98,f=this.found[w],s=pic(FACE+WHO[w].face+'.png');step(c,x-1,y-1,30,30,f?'#c9740c':'#b39a6c');step(c,x,y,28,28,f?'#cfe0ea':'#e6d3ab');if(f&&s){c.save();c.beginPath();c.rect(x,y,28,28);c.clip();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(s,x,y,28,28);c.restore();c.imageSmoothingEnabled=false;R(c,x+5,y,18,3,'#ffffff');R(c,x+8,y+3,10,2,'#e4eef5');}else text(c,'?',x+14,y+14,18,'#a08c6c','center','J');});
  if(nf===5&&rt.stateT>0.6)text(c,'Everybody!',160,135,11,'#2f8f73','center');if(r.coins){P.coin(c,140,146);text(c,'+'+r.coins,156,152,16,'#8a5a32','left','J');}
  const btn=(q,s,main,sel)=>{panel(c,q.x,q.y,q.w,q.h,main?(on?'#3aa587':P.TEAL):P.CREAM,main?{lip:'#8fdcc0',foot:'#1c5c49'}:{});text(c,s,q.x+q.w/2-(main&&k?8:0),q.y+q.h/2-0.8,main?14:11,main?'#fff':INK,'center',main?'J':0);if(main&&k){step(c,q.x+q.w-20,q.y+4,12,q.h-9,INK);step(c,q.x+q.w-19,q.y+5,10,q.h-11,P.CREAM);text(c,'E',q.x+q.w-14,q.y+q.h/2-0.8,11,INK,'center','J');}if(sel){c.strokeStyle=GOLD;c.lineWidth=2;c.strokeRect(q.x-2,q.y-2,q.w+4,q.h+4);c.lineWidth=1;}};
  btn(b.again,'Again',false,k&&rt.resultSel===0);btn(b.go,'Go on',true,k&&rt.resultSel===1);};
 g.allLines=function(){return Object.keys(SAY).map(k=>[SELL,SAY[k]]).concat(ORDER.map(k=>[WHO[k].v,WHO[k].say]));};
 return g;
});
})();
