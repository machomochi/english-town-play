/* EnglishTown fun break: New Year Fireworks (December, the pier; the job "dec-fireworks" with Uncle Wong, from day 29). It is the rehearsal on the
   evening before, and the whole street comes to look. The fireworks of the last story screen (ui/parts/story-december.js) are not hers; these are.
   She draws in the night sky with a finger, like with a sparkler. When the finger lifts, a rocket leaves the barge, and what she drew opens over the
   harbour as a firework, mirrored in the water. A tap is a round one. Every rocket opens on the drum, so it always sounds like music; a finger
   that lifts on the beat makes it twice as big and gold, and that is the skill.
   The neighbours turn round and ask for things: a cat, a fish, the moon. Level 1 shows it as a few faint stars to follow, level 2 only at first, level 3 only small in the bubble.
   Any drawing is right enough: the nearest one counts (match), and a different one gets a kind word.
   The drum gets faster. Then everybody counts down, and at zero ALL her own drawings come back at once and fill the sky.
   Nobody asks for a ring or a heart (builders-briefs.md, 23). Score: cheers (1 a firework, 1 more on the beat, 3 for a wish). No English test.
   Pictures: dec-fire-back/front.png (tools/draft/dec/fire_layers.py: bg-dec-harbour.png with more sky, and the same cut out for what stands in front).
   Units: the view's; the picture's rows are 640 x 480, this.o of them are above the screen. Needs minigames.js, parts.js, stage.js, fun.js. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage||!MiniGames.fun)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,Sound,pic,shuffle}=L,{R,step,text,textW,panel,wood,INK,GOLD}=P;
const W='assets/world/',H='assets/characters/',BACK=W+'dec-fire-back.png',FRONT=W+'dec-fire-front.png';
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k);},out=k=>1-Math.pow(1-clamp(k,0,1),3),rnd=(a,b)=>a+Math.random()*(b-a),px=Math.round;
/* a level: beats a minute at the start and at the end, how near the beat counts (seconds), how many wishes at once wait how long */
const LV=[null,{bpm:[76,104],on:0.17,wait:17,need:18},{bpm:[84,120],on:0.14,wait:14,need:26},{bpm:[92,138],on:0.115,wait:12,need:32}],SHOW=62;

/* ================= the shapes: one line each, in a box from -1 to 1; closed ones end where they start ================= */
const arc=(x,y,r,a,b,n,k)=>{const o=[];for(let i=0;i<=n;i++){const t=(a+(b-a)*i/n)*Math.PI/180;o.push([x+Math.cos(t)*r,y+Math.sin(t)*r*(k||1)]);}return o;};
const starPts=(()=>{const o=[];for(let i=0;i<=10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?0.42:1;o.push([Math.cos(a)*r,Math.sin(a)*r]);}return o;})();
const SH={star:starPts,
 fish:[[1,-0.42],[0.72,0]].concat([[1,0.42]],arc(-0.12,0,0.84,28,332,18,0.62)),
 moon:arc(0,0,0.95,-62,-298,16).concat(arc(0.52,0,0.88,-252,-108,10)),
 house:[[-0.75,0.85],[-0.75,-0.1],[-1,-0.1],[0,-0.95],[1,-0.1],[0.75,-0.1],[0.75,0.85],[-0.75,0.85]],
 kite:[[0,-1],[0.62,-0.3],[0,0.45],[-0.62,-0.3],[0,-1],[0,0.45],[0.22,0.6],[-0.12,0.76],[0.16,0.95]],
 cat:[[-0.85,-0.95],[-0.38,-0.5],[0.38,-0.5],[0.85,-0.95],[0.92,0.05]].concat(arc(0,0.08,0.92,0,180,10,0.85),[[-0.85,-0.95]]),
 mountain:[[-1,0.62],[-0.38,-0.5],[-0.08,0.06],[0.3,-0.75],[1,0.62]],
 roll:(()=>{const o=[];for(let i=0;i<=44;i++){const a=i/44*Math.PI*5.2,r=0.08+i/44*0.9;o.push([Math.cos(a)*r,Math.sin(a)*r]);}return o;})(),
 snowman:arc(0,-0.52,0.4,90,-270,12).concat(arc(0,0.38,0.58,-90,270,14)),
 waves:(()=>{const o=[];for(let i=0;i<=30;i++)o.push([-1+i/15,Math.sin(i/30*Math.PI*6-Math.PI/2)*0.34]);return o;})(),
 tree:[[0,-1],[0.45,-0.35],[0.22,-0.35],[0.7,0.25],[0.36,0.25],[0.92,0.8],[-0.92,0.8],[-0.36,0.25],[-0.7,0.25],[-0.22,-0.35],[-0.45,-0.35],[0,-1]]};
const CLOSED={star:1,moon:1,house:1,cat:1,tree:1};
/* n points, the same distance apart */
function even(p,n){let t=0;const d=[0];for(let i=1;i<p.length;i++)d.push(t+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const o=[];let j=1;for(let i=0;i<n;i++){const w=t*i/(n-1);while(j<p.length-1&&d[j]<w)j++;const s=d[j]-d[j-1]||1,k=clamp((w-d[j-1])/s,0,1);o.push([mix(p[j-1][0],p[j][0],k),mix(p[j-1][1],p[j][1],k)]);}return o;}
function box(p){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const q of p){a=Math.min(a,q[0]);b=Math.min(b,q[1]);c=Math.max(c,q[0]);d=Math.max(d,q[1]);}return {x:(a+c)/2,y:(b+d)/2,w:c-a,h:d-b,r:Math.max(c-a,d-b)/2};}
const norm=(p,n)=>{const q=even(p,n),b=box(q),r=b.r||1;return q.map(z=>[(z[0]-b.x)/r,(z[1]-b.y)/r]);};
/* how far a drawing is from a shape, 0 the same: both ways round, closed ones from any start, and both as a cloud of points (order doesn't matter) */
function match(p,id){const n=44,a=norm(p,n),b=norm(SH[id],n);let s=0;for(const [q,w] of [[a,b],[b,a]])for(const z of q){let m=9;for(const y of w)m=Math.min(m,Math.hypot(z[0]-y[0],z[1]-y[1]));s+=m;}const cloud=s/n/2;let best=9;const cl=CLOSED[id];for(const d of [1,-1])for(let o=0;o<(cl?n:1);o+=2){let t=0;for(let i=0;i<n;i++){const j=cl?(o+d*i+n*2)%n:d>0?i:n-1-i;t+=Math.hypot(a[i][0]-b[j][0],a[i][1]-b[j][1]);}best=Math.min(best,t/n);}return cloud*0.75+Math.min(best,0.8)*0.25;}
/* the countdown, in light */
const NUM={5:[[0.55,-1],[-0.5,-1],[-0.55,-0.1],[0.1,-0.22],[0.6,0.15],[0.55,0.7],[0,1],[-0.6,0.75]],4:[[0.3,1],[0.3,-1],[-0.65,0.4],[0.65,0.4]],3:[[-0.55,-0.75],[0,-1],[0.55,-0.7],[0.45,-0.2],[0,0],[0.55,0.25],[0.6,0.7],[0,1],[-0.6,0.75]],2:[[-0.55,-0.6],[-0.2,-1],[0.35,-0.95],[0.55,-0.5],[0.2,0.1],[-0.6,1],[0.65,1]],1:[[-0.35,-0.6],[0.1,-1],[0.1,1],[-0.35,1],[0.5,1]]};
const COL={gold:['#fff6cc','#ffd45a','#e88a2a','#7a3418'],red:['#ffe6d8','#ff6a55','#d2303a','#5e1428'],blue:['#f0fbff','#7cc8ff','#3f78e0','#1c2f78'],green:['#f4ffe0','#9ff08a','#36b06a','#154a3c'],pink:['#fff0f8','#ff9ad0','#d84aa0','#5a1a58'],white:['#ffffff','#e6f0ff','#9ab4e0','#3a4a80'],orange:['#fff2d8','#ffb04a','#f0702a','#6a2418']},HUES=Object.keys(COL);

/* ================= who stands on the pier, and what they would like to see ================= */
const ASK={laowu:['lao-wu-winter','kite','red',"Do our kite! It's red, and it never falls!","It's the kite! It's OUR kite!"],lau:['lau-winter','mountain','blue','A mountain, please. I climbed one when I was young.',"That's the one! My knees remember it."],mrslee:['mrslee-winter','house','orange','Can you do a little house? With somebody at home?','And I can almost smell the dinner!'],laosi:['lao-si-winter','fish','blue',"A fish! A big one! I'm only a little hungry.",'Look at it! It could feed all of us!'],ben:['ben-winter','roll','orange',"A cinnamon roll! You just go round and round.","That's better than mine. Don't tell anyone."],coco:['coco-winter','cat','pink','A cat! A cat! With two big ears!',"Oh, it's perfect! It's better than a real one! Sorry, cats."],fong:['fong-winter','moon','gold',"The moon is behind a cloud tonight. Can you bring it out, dear?",'There it is. Good evening, moon.'],amy:['amy-winter','star','gold','One star. A very, very big one!',"I worked all night, and I got a star!"],jo:['jo-winter','waves','green','I live on a hill. Show me the sea!',"The sea! And my boots are still dry!"],mei:['mei','tree','green','A Christmas tree! Or is it too late for that?',"It's not too late! It's never too late!"],kid1:['lao-wu-friend','snowman','white',"My snowman! A small ball on a big ball!","That's him! He's in the sky!"]};
const SAY={start:['wong','This is only the rehearsal, so make all your mistakes tonight! Draw something!'],how:['wong','Draw it in the sky with a finger. Let go when the drum goes BOOM!'],beat:['wong','On the drum! Did you hear that? BOOM!'],other:[['wong',"I don't know what that was, but do it again!"],['wong','That one has no name. I like it.'],['bf','What was that one? A potato? I love it.']],faster:['wong','Faster now! The drum is getting excited!'],count:['wong','All together now! Five!'],zero:['wong','And now... EVERYTHING!'],end:[['lau','And that was only the rehearsal.'],['wong','Tomorrow we do it all again. Bring more hats.']]};
/* where they stand: x, row of the picture, and who always stands there */
const SEATS=[[150,452],[206,460],[366,458],[416,452],[524,458],[616,454]],HER=[262,464],HIM=[314,466],WONG=[572,466];

MiniGames.titles.fireworks='New Year Fireworks';
MiniGames.register('fireworks',function(){
 const g={view:{minH:288},voice:'wong',controls:'tap',capX:320,cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:'NEW YEAR FIREWORKS',card:{host:'Uncle Wong',face:H+'face-wong.png',goal:'Draw in the sky, and let go when the drum goes boom!'}};
 g.makeWords=function(list,ctx,opts){this.level=clamp((opts&&opts.level)|0||1,1,3);return [];};
 g.init=function(rt){
  this.rt=rt;MiniGames.fun(rt,this,{better:'more',unit:s=>s+(s===1?' cheer':' cheers')});const pr=Object.getPrototypeOf(rt),me=this;rt.drawView=function(){const o=P.hud;P.hud=(c,r)=>me.hud(c,r,o);try{pr.drawView.call(this);}finally{P.hud=o;}};rt.drawResult=c=>me.result(c);rt.plan=()=>({n:SHOW,done:Math.min(SHOW,Math.floor(me.time||0)),open:0});
  this.lv=LV[this.level];const ids=shuffle(Object.keys(ASK)).slice(0,6);this.crowd=ids.map((id,i)=>({id,x:SEATS[i][0],y:SEATS[i][1],spr:ASK[id][0],hop:0,p:rnd(0,6)}));this.turns=shuffle(this.crowd.slice());
  S.preload([BACK,FRONT].concat(...this.crowd.map(q=>S.hostPics(q.spr)),S.hostPics('cx-her'),S.hostPics('him-winter-buttoned'),S.hostPics('wong-winter')));
  this.ph='show';this.time=0;this.t0=0;this.bt=0;this.bn=0;this.cheer=0;this.n=0;this.on=0;this.sp=[];this.rock=[];this.bits=[];this.glow=[];this.keep=[];this.mine=[];this.hand=null;this.line=null;this.talk=null;this.que=[];this.wish=null;this.wT=3.2;this.made=0;this.tube=0;this.light=0;this.lcol='#ffd45a';this.pops=[];this.beat=0;this.fin=new S.Finger(this);this.fin.x=300;this.fin.y=150;this.cd=6;this.over=false;this.shot=null;this.snap=0;this.jump=0;this.idle=0;this.said={};this.plays=[];this.ghost=0;this.otherT=0;
  if(rt.vw)this.onView(rt.vw);};
 g.begin=function(){this.say([SAY.start]);};
 g.onView=function(v){this.h=v.H-(v.bot||0);this.hz=Math.min(294,px(this.h*0.69));this.o=294-this.hz;this.top=42+(v.top||0);};
 g.Y=function(y){return y-this.o;};
 g.say=function(ls,must){if(must){this.que=[];this.talk=null;}for(const l of ls)this.que.push(l);if(!this.talk)this.next();};
 g.next=function(){const l=this.que.shift();if(!l){this.talk=null;return;}this.talk={who:l[0],s:l[1],t:clamp(1.3+l[1].length*0.045,1.6,3.8)};S.speak(this.rt,[l]);};
 g.onHear=function(){this.say(this.wish?[[this.wish.q.id,ASK[this.wish.q.id][3]]]:[SAY.how],1);};
 g.onHint=function(){this.ghost=8;this.say([SAY.how],1);};
 /* a key: a round one, somewhere */
 g.onAct=function(){if(this.ph==='show')this.launch([[rnd(140,520),rnd(this.top+20,this.hz-70)]]);};

 /* ================= her finger ================= */
 g.onDown=function(x,y){this.idle=0;if(!this.helps&&!this.rt.isAuto()&&this.fin.busy()){this.line=null;this.fin.p=null;this.fin.down=false;}if(y<40+this.rt.vw.top&&x>492)return false;if(this.ph!=='show'||y>this.hz+34)return this.ph==='count'?(this.launch([[clamp(x,40,600),clamp(y,this.top+10,this.hz-40)]]),true):false;this.line={p:[[x,y]],t:0};this.hand={x,y};Sound.tone(1900,0.04,'triangle',0.02,2600);return true;};
 g.onMove=function(x,y){const l=this.line;if(!l)return;this.idle=0;const v=this.rt.vw;x=clamp(x,-v.l+4,636+v.r);y=clamp(y,8+v.top,this.hz+4);this.hand={x,y};const q=l.p[l.p.length-1],d=Math.hypot(x-q[0],y-q[1]);if(d<3)return;l.p.push([x,y]);if(l.p.length>420)l.p.splice(1,1);for(let i=0;i<d/7;i++)this.spark(x,y,rnd(-26,26),rnd(-30,10),rnd(0.3,0.8),0,COL.gold);if(Math.random()<d/40)Sound.tone(rnd(1500,2700),0.025,'triangle',0.012,rnd(1200,2000));};
 g.onUp=function(x,y,cancel){const l=this.line;this.line=null;this.hand=null;if(!l)return;if(cancel&&l.p.length<6)return;this.launch(l.p);};
 g.spark=function(x,y,vx,vy,l,s,col,w){if(this.bits.length>900)return;this.bits.push({x,y,vx,vy,t:0,l,s:s||0,col,w:w||2});};

 /* ================= the drum ================= */
 g.gap=function(){const b=this.lv.bpm,k=clamp(this.time/SHOW,0,1);return 60/mix(b[0],b[1],this.ph==='show'?k:this.ph==='end'?0.6:1);};
 /* seconds from the nearest beat */
 g.off=function(){return Math.min(this.bt,1-this.bt)*this.gap();};
 g.drum=function(n){this.beat=1;const big=n%4===0;if(this.rt.isAuto()&&this.rt.opts&&this.rt.opts.silent)return;Sound.tone(big?120:96,big?0.26:0.18,'sine',big?0.24:0.15,big?42:52);Sound.tone(big?260:210,0.05,'triangle',0.05,120);};
 g.boom=function(big,k){Sound.tone(big?92:120,big?0.7:0.45,'sine',big?0.26:0.16,34);const a=Sound.ctx;if(!a||window.Snd&&Snd.muted)return;try{if(!this.nb||this.nb.sampleRate!==a.sampleRate){const n=a.sampleRate,b=this.nb=a.createBuffer(1,n,n),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);}const s=a.createBufferSource(),f=a.createBiquadFilter(),v=a.createGain();s.buffer=this.nb;s.playbackRate.value=rnd(0.7,1);f.type='lowpass';f.frequency.value=big?1100:800;v.gain.value=(big?0.17:0.1)*(k||1);s.connect(f);f.connect(v);v.connect(a.destination);s.start();if(big){const s2=a.createBufferSource(),f2=a.createBiquadFilter(),v2=a.createGain();s2.buffer=this.nb;f2.type='highpass';f2.frequency.value=4200;v2.gain.setValueAtTime(0,a.currentTime);v2.gain.setValueAtTime(0.035,a.currentTime+0.35);v2.gain.exponentialRampToValueAtTime(0.0008,a.currentTime+1.3);s2.playbackRate.value=0.7;s2.connect(f2);f2.connect(v2);v2.connect(a.destination);s2.start();}}catch(e){}};

 /* ================= a rocket, and what opens ================= */
 g.launch=function(p,o){o=o||{};const b=box(p),free=p.length<5||b.r<15,off=this.off(),good=!o.auto&&off<=this.lv.on,gap=this.gap();
  /* it opens on the drum: the next beat that gives the rocket time to climb */
  let T=(1-this.bt)*gap;while(T<0.62)T+=gap;const w=this.wish;let col=o.col||pick(HUES),hit=null;
  if(!free&&w&&!w.done){const ids=Object.keys(SH).map(id=>[match(p,id),id]).sort((a,z)=>a[0]-z[0]),mineM=match(p,w.sh);if(mineM<0.21||mineM<0.30&&ids.slice(0,2).some(q=>q[1]===w.sh)||this.level===1&&mineM<0.27){hit=w;w.done=1;w.dt=T;col=ASK[w.q.id][2];}}
  const pts=free?null:even(p,Math.round(clamp(b.r*1.35,50,100))).map(q=>[q[0]-b.x,q[1]-b.y]),x=clamp(b.x,10,630),y=clamp(b.y,this.top-20,this.hz-24),tb=44+(this.tube++*37)%130;
  this.rock.push({x0:tb,y0:this.Y(268),x,y,T,t:0,pts,col,big:good,hit,free,sz:o.sz||1,quiet:o.quiet,s:rnd(-14,14),kind:free?this.tube%3:0});
  Sound.tone(320,T,'sine',0.028,rnd(1300,1700));for(let i=0;i<8;i++)this.spark(tb,this.Y(268),rnd(-40,40),rnd(-70,-10),rnd(0.3,0.6),0,COL.gold);
  if(!o.auto){this.n++;let c=1;if(good){c++;this.on++;}if(hit)c+=3;/* the ones that go up by themselves while she only watches bring no cheers */if(!this.helps)this.cheer+=c;if(pts)this.mine.push({pts,col,x,y,r:b.r});else if(this.mine.length<3)this.mine.push({pts:null,col,x,y,r:50});if(this.mine.length>16)this.mine.shift();
   if(good){this.pops=this.pops.filter(q=>q.t>0.7);this.pops.push({s:'On the beat!',x,y:y-6,t:0});if(!this.said.beat&&this.n>1){this.said.beat=1;if(!this.talk)this.say([SAY.beat]);}}
   if(!free&&w&&!hit&&!this.talk&&this.time>this.otherT){this.otherT=this.time+9;this.say([pick(SAY.other)]);}}};
 g.burst=function(r){const C=COL[r.col],big=r.big,n=this.tube;this.light=big?1:0.75;this.lcol=C[1];this.glow.push({x:r.x,y:r.y,t:0,r:big?150:110,c:C[1]});this.boom(big,r.quiet?0.6:1);
  if(!r.quiet){const N=[523,587,659,784,880,1047,1175,1319];Sound.tone(N[(this.bn*2+n)%8],0.5,'triangle',0.035,null,0.03);}
  if(r.pts){for(const [k,cc,w,st] of big?[[1,C,2.8,0],[1.05,COL.gold,2,0.12],[0.52,C,2,0.05]]:[[1,C,2.6,0],[0.55,C,1.6,0.06]])r.pts.forEach((q,i)=>{if(k!==1&&i%2)return;this.sp.push({x:r.x,y:r.y,tx:q[0]*r.sz*k,ty:q[1]*r.sz*k,t:-st-rnd(0,0.03),l:(big?3.5:2.9)+rnd(-0.3,0.4),c:cc,w:w*1.18,p:rnd(0,6),cr:big&&k===1.05});});
   /* a few of its lights stay up there as stars, so the sky fills with her drawings */if(!r.num)for(let i=0;i<r.pts.length;i+=3)this.keep.push([r.x+r.pts[i][0]*r.sz,r.y+r.pts[i][1]*r.sz,C[1],rnd(0,6),this.rt.t+1.6]);if(this.keep.length>420)this.keep.splice(0,this.keep.length-420);}
  else{const m=big?96:64,R0=(big?82:60)*r.sz;for(let i=0;i<m;i++){const a=r.kind===1?Math.floor(i/4)/(m/4)*6.2832:i/m*6.2832*2.4,k=r.kind===1?[1,0.8,0.6,0.4][i%4]:r.kind===2?rnd(0.3,1):Math.sqrt((i+0.5)/m);this.sp.push({x:r.x,y:r.y,tx:Math.cos(a)*R0*k,ty:Math.sin(a)*R0*k,t:-rnd(0,0.03),l:(r.kind===2?3.4:2.6)+rnd(-0.3,0.4),c:i%3?C:COL.white,w:2.6,p:rnd(0,6),fall:r.kind===2?46:0,cr:big&&i%3===0});}}
  if(this.sp.length>3000)this.sp.splice(0,this.sp.length-3000);
  this.jump=Math.max(this.jump,big?1:0.5);for(const q of this.crowd)if(Math.random()<(big?0.9:0.4))q.hop=rnd(0.3,0.7);
  if(r.hit){const w=r.hit;this.made++;w.q.hop=1.6;this.wish=null;this.wT=rnd(2.6,3.6);this.say([[w.q.id,ASK[w.q.id][4]]],1);for(let i=0;i<3;i++)Sound.tone([784,988,1319][i],0.25,'sine',0.05,null,0.1+i*0.09);}};

 /* ================= time ================= */
 g.update=function(dt){
  const rt=this.rt,auto=rt.isAuto(),gap=this.gap();this.t0+=dt;this.idle+=dt;if(this.talk&&(this.talk.t-=dt)<=0)this.next();for(const k of ['light','beat','jump'])this[k]=Math.max(0,this[k]-dt*(k==='beat'?3.4:k==='light'?1.5:1));if(this.ghost>0)this.ghost-=dt;for(const q of this.crowd)if(q.hop>0)q.hop-=dt;
  if(this.ph!=='over'){this.bt+=dt/gap;if(this.bt>=1){this.bt-=1;this.bn++;if(this.ph==='show'||this.ph==='count')this.drum(this.bn);this.onBeat();}}
  if(this.line){this.line.t+=dt;if(this.hand)for(let i=0;i<2;i++)this.spark(this.hand.x,this.hand.y,rnd(-50,50),rnd(-60,30),rnd(0.2,0.5),0,COL.gold);}
  if(this.ph==='show'){this.time+=dt;if(this.time>SHOW*0.55&&!this.said.faster){this.said.faster=1;if(!this.talk)this.say([SAY.faster]);}this.wishStep(dt);
   if(auto||this.idle>13){if(!this.fin.busy()&&!this.line)this.plan(dt);}if(this.fin.busy()){const i=this.idle;this.helps=!auto;this.fin.step(dt);this.helps=false;if(!auto)this.idle=i;}
   if(this.time>=SHOW&&!this.line&&!this.fin.busy()){this.ph='count';this.t0=0;this.wish=null;this.cd=6;this.fin.stop();this.say([SAY.count],1);}}
  else if(this.ph==='end')this.endStep(dt);
  for(const r of this.rock){r.t+=dt;const p=this.rPos(r);if(Math.random()<dt*60)this.spark(p[0],p[1]+3,rnd(-10,10),rnd(20,60),rnd(0.3,0.7),0,COL.gold,1.6);if(r.t>=r.T){r.done=1;this.burst(r);}}this.rock=this.rock.filter(r=>!r.done);
  for(const s of this.sp)s.t+=dt;this.sp=this.sp.filter(s=>s.t<s.l);for(const b of this.bits){b.t+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=90*dt;}this.bits=this.bits.filter(b=>b.t<b.l);for(const q of this.glow)q.t+=dt;this.glow=this.glow.filter(q=>q.t<1.1);for(const q of this.pops)q.t+=dt;this.pops=this.pops.filter(q=>q.t<1.2);};
 g.rPos=function(r){const k=clamp(r.t/r.T,0,1),e=1-Math.pow(1-k,1.7);return [mix(r.x0,r.x,e)+Math.sin(k*Math.PI)*r.s,mix(r.y0,r.y,e)];};
 g.wishStep=function(dt){const w=this.wish;if(w){w.t+=dt;if(!w.done&&w.t>this.lv.wait&&!this.line){this.wish=null;this.wT=2.4;}return;}this.wT-=dt;if(this.wT>0||this.talk||this.time>SHOW-9)return;const q=this.turns.shift();if(!q)return;this.turns.push(q);const id=ASK[q.id][1],b=box(SH[id]),v=this.rt.vw,r=clamp((this.hz-this.top-26)/2*0.74,44,74);let x=pick([150,240,330]);if(this.wx!=null&&Math.abs(x-this.wx)<60)x=x>240?170:330;this.wx=x;const y=(this.top+this.hz-20)/2-4;
  this.wish={q,sh:id,t:0,x,y,r,pts:even(SH[id],30).map(z=>[x+(z[0]-b.x)*r,y+(z[1]-b.y)*r]),ghost:this.level===1||this.level===2&&this.made<3};this.say([[q.id,ASK[q.id][3]]],1);q.hop=0.7;};
 g.onBeat=function(){if(this.ph==='count'){this.cd--;const x=300,y=(this.top+this.hz)/2-6,r=(this.hz-this.top)/2*0.72;if(this.cd>0){const q={x,y,pts:even(NUM[this.cd],56).map(z=>[z[0]*r,z[1]*r]),col:['gold','red','blue','green','pink'][this.cd%5],big:false,sz:1,num:1};for(const s of this.sp)s.l=Math.min(s.l,s.t+0.25);this.burst(q);if(this.cd===1)this.say([SAY.zero],1);}
   else{this.ph='end';this.t0=0;this.build();}}};
 /* everything she drew, all over the sky, one on every half beat */
 g.build=function(){let m=this.mine.filter(q=>q.pts);if(m.length<5)m=m.concat(shuffle(Object.keys(SH)).slice(0,6-m.length).map(id=>({pts:even(SH[id],56).map(z=>[z[0]*56,z[1]*56]),col:pick(HUES),r:56})));m=m.slice(-13);const v=this.rt.vw,x0=30-v.l*0.7,x1=610+v.r*0.7,hh=this.hz-this.top-30,o=[],n=m.length;const slot=shuffle(Array.from({length:n},(_,i)=>i));m.forEach((q,i)=>{const s=slot[i],k=clamp(rnd(40,54)/q.r,0.35,1.1);o.push({t:0.15+i*0.36,q:{x:mix(x0+30,x1-30,(s+0.5)/n)+rnd(-10,10),y:this.top+14+(s%3)*hh*0.33+rnd(0,hh*0.16),pts:q.pts,col:q.col,big:i%3===0,sz:k,s:0}});});
  const T=0.15+n*0.36;for(let i=0;i<7;i++)o.push({t:0.4+i*0.62,q:{x:mix(x0,x1,(i*0.37+0.1)%1),y:this.top+rnd(4,hh*0.7),pts:null,col:pick(HUES),kind:i%3,big:false,sz:rnd(0.7,1)}});
  /* then all of them once more, together, and gold rain */m.slice(-9).forEach((q,i,a)=>o.push({t:T+1.1+(i%3)*0.05,q:{x:mix(x0+26,x1-26,(i+0.5)/a.length),y:this.top+18+((i*2)%3)*hh*0.3,pts:q.pts,col:q.col,big:true,sz:clamp(46/q.r,0.35,1.1),quiet:i>2}}));for(let i=0;i<5;i++)o.push({t:T+2.5+i*0.14,q:{x:mix(x0+20,x1-20,i/4),y:this.top+10+(i%2)*22,pts:null,kind:2,col:'gold',big:true,sz:1.25,quiet:i>1}});this.plays=o.sort((a,z)=>a.t-z.t);this.endT=T+2.5;};
 g.endStep=function(){while(this.plays.length&&this.plays[0].t<=this.t0)this.burst(this.plays.shift().q);if(this.t0<this.endT+1)this.jump=1;if(!this.snap&&this.t0>this.endT-1.4+0.55)this.snap=1;if(this.t0>this.endT+2.2&&!this.said.end){this.said.end=1;this.say(SAY.end,1);}
  if(this.t0>this.endT+6.4&&!this.over&&!this.talk){this.over=true;this.ph='over';const s=this.cheer;this.rt.funEnd({won:s>=8,score:s,text:s>=this.lv.need+14?'What a sky!':s>=this.lv.need?'The street is cheering!':s>=8?'A lovely rehearsal!':'A very quiet rehearsal'});}};
 /* self-play: it draws the wish, or something of its own, and lets go on the drum */
 g.plan=function(){const w=this.wish,f=this.fin,err=this.rt.err||0;let p,wait=w&&!w.done&&!(w.q&&this.talk&&this.talk.who===w.q.id&&w.t<1);if(w&&w.done||this.rock.length>1)return;if(wait)p=w.pts;else{if(this.time<1.5||!this.free||this.time<this.free){this.free=this.free||this.time+rnd(1,2);if(this.time<this.free)return;}this.free=this.time+rnd(1.6,3);const id=pick(Object.keys(SH)),r=rnd(30,46),x=rnd(90,570),y=rnd(this.top+r+4,this.hz-r-16);if(Math.random()<0.35){f.go([[x,y,0.05]],null,900);return;}p=even(SH[id],26).map(z=>[x+z[0]*r,y+z[1]*r]);}
  let len=0;p.forEach((q,i)=>{if(i)len+=Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1]);});const d0=Math.hypot(p[0][0]-f.x,p[0][1]-f.y),v=430,gap=this.gap();let T=(d0+len)/v,end=(1-this.bt)*gap;while(end<T+0.05)end+=gap;const slow=Math.max(0,end-T)+(Math.random()<err?gap*0.45:0);f.go(p.map((q,i)=>[q[0]+rnd(-2,2)*(1+err*8),q[1]+rnd(-2,2)*(1+err*8),i===p.length-1?slow:0]),null,v);};

 /* ================= the picture ================= */
 const rgba=(h,a)=>'rgba('+parseInt(h.slice(1,3),16)+','+parseInt(h.slice(3,5),16)+','+parseInt(h.slice(5,7),16)+','+a+')';
 g.layer=function(c,src,name){const v=this.rt.vw,im=pic(src),key=(im?1:0)+'|'+v.W+'|'+v.H+'|'+v.S;let b=this[name];if(!b||b.key!==key){const cv=document.createElement('canvas');cv.width=Math.ceil(v.W*v.S);cv.height=Math.ceil(v.H*v.S);const q=cv.getContext('2d');q.imageSmoothingEnabled=false;q.setTransform(v.S,0,0,v.S,v.l*v.S,0);if(name==='_b')R(q,-v.l-1,0,v.W+2,v.H,'#142040');if(im)for(const d of [0,-1,1]){if(d<0&&v.l<=0||d>0&&v.r<=0)continue;q.save();if(d){q.translate(d<0?0:1280,0);q.scale(-1,1);}q.drawImage(im,0,-this.o);if(v.H>480-this.o){q.save();q.translate(0,(480-this.o)*2);q.scale(1,-1);q.drawImage(im,0,-this.o);q.restore();}q.restore();}b=this[name]={key,cv};}
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(b.cv,0,0);c.restore();};
 /* where a light of a burst is now, and how bright */
 const at=(s,t)=>{const k=out(t/0.55),age=Math.max(0,t-0.5);return [s.x+s.tx*k*(1+age*0.035),s.y+s.ty*k*(1+age*0.02)+(s.fall||7)*age*age*(s.fall?1:0.9)];};
 g.burstDraw=function(c,t,mirror){for(const s of this.sp){if(s.t<0)continue;const k=s.t/s.l,[x,y]=at(s,s.t),tw=k>0.45?0.5+0.5*Math.sin(t*22+s.p):1;let a=(k<0.55?1:1-(k-0.55)/0.45)*tw;if(a<=0.03)continue;const ci=k<0.12?0:k<0.5?1:k<0.8?2:3,w=s.w*(k>0.7?0.75:1);
   if(mirror){const d=this.hz-y;if(d<4)continue;const my=this.hz+4+d*0.42;c.globalAlpha=a*0.42;R(c,x-w*1.3+Math.sin(my*0.5+t*4)*2.4,my,w*2.6,1.6,s.c[Math.min(2,ci)]);continue;}
   if(s.t<0.62||s.fall){const [x2,y2]=at(s,Math.max(0,s.t-(s.fall?0.22:0.09)));c.globalAlpha=a*0.5;c.strokeStyle=s.c[Math.min(3,ci+1)];c.lineWidth=w*0.7;c.beginPath();c.moveTo(x2,y2);c.lineTo(x,y);c.stroke();}
   c.globalAlpha=a*0.26;R(c,x-w*1.5,y-w*0.8,w*3,w*1.6,s.c[1]);R(c,x-w*0.8,y-w*1.5,w*1.6,w*3,s.c[1]);c.globalAlpha=a;R(c,x-w/2,y-w/2,w,w,s.c[ci]);if(s.cr&&k>0.35&&Math.random()<0.12){c.globalAlpha=0.9;const q=rnd(-6,6),z=rnd(-6,6);R(c,x+q-2,y+z-0.6,4,1.2,'#fff');R(c,x+q-0.6,y+z-2,1.2,4,'#fff');}}c.globalAlpha=1;c.lineWidth=1;};
 g.person=function(c,spr,x,y,o,t){const Y=this.Y(y)-(o.hop||0);if(Y-126>this.h+4)return;S.blob(c,x,this.Y(y)-1,24,0.3);S.host(c,spr,x,Y,2,{t,talk:o.talk,row:o.row});};
 g.draw=function(c,t){const v=this.rt.vw,hz=this.hz,all=x=>R(c,-v.l-1,0,v.W+2,v.H,x);
  this.layer(c,BACK,'_b');
  /* the sky remembers */for(const q of this.keep){if(t<q[4])continue;c.globalAlpha=(0.5+0.32*Math.sin(t*1.7+q[3]))*clamp((t-q[4])*0.8,0,1);R(c,q[0]-1,q[1]-1,2,2,q[2]);}c.globalAlpha=1;
  /* light in the air */c.save();c.globalCompositeOperation='lighter';for(const q of this.glow){const k=1-q.t/1.1,r=q.r*(0.7+q.t*0.5),gr=c.createRadialGradient(q.x,q.y,0,q.x,q.y,r);gr.addColorStop(0,rgba(q.c,0.44*k*k));gr.addColorStop(1,rgba(q.c,0));c.fillStyle=gr;c.fillRect(q.x-r,q.y-r,r*2,Math.min(r*2,hz-q.y+r));/* and on the water */const g2=c.createRadialGradient(q.x,hz+20,0,q.x,hz+20,r*0.9);g2.addColorStop(0,rgba(q.c,0.32*k*k));g2.addColorStop(1,rgba(q.c,0));c.fillStyle=g2;c.fillRect(q.x-r,hz,r*2,v.H-hz);}c.restore();
  this.wishDraw(c,t);this.burstDraw(c,t,true);this.burstDraw(c,t,false);
  for(const r of this.rock){const p=this.rPos(r);c.globalAlpha=0.35;c.fillStyle='#ffd45a';c.beginPath();c.arc(p[0],p[1],6,0,7);c.fill();c.globalAlpha=1;R(c,p[0]-1.6,p[1]-3,3.2,6,'#fff6cc');/* its light on the water */c.globalAlpha=0.35;R(c,p[0]-3,hz+4+(hz-p[1])*0.42,6,1.8,'#ffd45a');c.globalAlpha=1;
   /* what she drew waits for it */if(r.pts){const k=r.t/r.T;c.globalAlpha=0.55-0.3*k;for(let i=0;i<r.pts.length;i+=2)R(c,r.x+r.pts[i][0]-1,r.y+r.pts[i][1]-1,2,2,'#ffe9a8');c.globalAlpha=1;}}
  this.layer(c,FRONT,'_f');
  /* the fuse by the barge's tubes */if(this.ph==='show'&&this.beat>0.3){c.globalAlpha=this.beat;R(c,44+(this.tube*37)%130-2,this.Y(268)-4,5,5,'#fff2b0');c.globalAlpha=1;}
  for(const b of this.bits){const k=b.t/b.l;c.globalAlpha=1-k*0.8;R(c,b.x-b.w/2,b.y-b.w/2,b.w,b.w,b.col[k<0.3?0:k<0.7?1:2]);}c.globalAlpha=1;
  /* her line: white fire */if(this.line){const p=this.line.p;c.lineCap='round';c.lineJoin='round';for(const [w,f] of [[11,'rgba(255,190,70,0.20)'],[5.5,'rgba(255,212,90,0.75)'],[2.2,'#fffbe6']]){c.strokeStyle=f;c.lineWidth=w;c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));if(p.length<2)c.lineTo(p[0][0]+0.1,p[0][1]);c.stroke();}c.lineCap='butt';c.lineJoin='miter';c.lineWidth=1;const q=p[p.length-1];for(let i=0;i<5;i++){const a=rnd(0,6.28),l=rnd(4,13);R(c,q[0]+Math.cos(a)*l-1,q[1]+Math.sin(a)*l-1,2,2,'#fff6cc');}}
  /* the people look up; the ones who talk turn round. The light of the sky falls on them */
  const tk=this.talk&&this.talk.who,hp=this.jump>0?Math.abs(Math.sin(t*9))*7*this.jump:0,list=this.crowd.map(q=>[q.y,q.spr,q.x,q.id,q.hop>0?Math.abs(Math.sin(t*9+q.p))*9:this.jump>0.6?Math.abs(Math.sin(t*8+q.p))*6:0]).concat([[HER[1],'cx-her',HER[0],'nar',hp],[HIM[1],'him-winter-buttoned',HIM[0],'bf',hp*0.5],[WONG[1],'wong-winter',WONG[0],'wong',this.beat*5]]).sort((a,z)=>a[0]-z[0]);
  const Z=v.S,oy=this.Y(320),ph=170;let cv=this.pcv;if(!cv||cv.width!==640*Z){cv=this.pcv=document.createElement('canvas');cv.width=640*Z;cv.height=ph*Z;}const q=cv.getContext('2d');q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,cv.width,cv.height);q.setTransform(Z,0,0,Z,0,-oy*Z);q.imageSmoothingEnabled=false;for(const p of list)this.person(q,p[1],p[2],p[0],{row:tk===p[3]||this.wish&&this.wish.q.id===p[3]&&this.wish.t<4?0:3,talk:tk===p[3],hop:p[4]},t);
  q.globalCompositeOperation='source-atop';q.globalAlpha=0.40;R(q,0,oy,640,ph,'#141c4a');if(this.light>0){q.globalAlpha=0.30*this.light;R(q,0,oy,640,ph,this.lcol);}q.globalAlpha=1;q.globalCompositeOperation='source-over';c.drawImage(cv,0,oy,640,ph);
  if(this.light>0){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=0.07*this.light;all(this.lcol);c.restore();}
  if(this.snap===1){this.snap=2;const w=Math.min(560,v.W),h=Math.min(this.h,w*0.5),n=document.createElement('canvas');n.width=w*v.S;n.height=h*v.S;try{n.getContext('2d').drawImage(c.canvas,(v.l+320-w/2)*v.S,0,w*v.S,h*v.S,0,0,n.width,n.height);}catch(e){}this.shot=n;}
  for(const p of this.pops){const k=p.t/1.2,y=clamp(p.y-ease(k*1.5)*18,this.top+6,999),x=clamp(p.x,60,580);c.globalAlpha=clamp((1-k)*3,0,1);for(const [a,b] of [[-1.6,0],[1.6,0],[0,-1.6],[0,1.6]])text(c,p.s,x+a,y+b,22,INK,'center','J');text(c,p.s,x,y,22,'#ffe08a','center','J');}c.globalAlpha=1;
  this.words(c,t);this.guide(c,t);if(this.fin.busy())S.hand(c,this.fin.x,this.fin.y,this.fin.down);};
 /* a wish as faint stars, joined by nothing: the first one blinks */
 g.wishDraw=function(c,t){const w=this.wish;if(!w||w.done||!(w.ghost||this.ghost>0))return;const a=clamp(w.t*1.4-0.4,0,1)*(this.line?0.75:1),run=(t*0.45)%1;w.pts.forEach((p,i)=>{const k=i/w.pts.length,near=Math.max(0,1-Math.abs(k-run)*9),z=1.6+near*2.2;c.globalAlpha=a*(0.55+0.45*near);R(c,p[0]-z/2-1,p[1]-0.7,z+2,1.4,'#cfe0ff');R(c,p[0]-0.7,p[1]-z/2-1,1.4,z+2,'#cfe0ff');R(c,p[0]-z/2,p[1]-z/2,z,z,'#fff');});const p=w.pts[0],k=0.5+0.5*Math.sin(t*6);if(!this.line){c.globalAlpha=a;c.strokeStyle=GOLD;c.lineWidth=2;c.beginPath();c.arc(p[0],p[1],8+k*4,0,7);c.stroke();c.lineWidth=1;}c.globalAlpha=1;};
 const small=(c,id,x,y,r,col,w)=>{const p=even(SH[id],40);c.strokeStyle=col;c.lineWidth=w;c.lineJoin='round';c.beginPath();p.forEach((q,i)=>i?c.lineTo(x+q[0]*r,y+q[1]*r):c.moveTo(x+q[0]*r,y+q[1]*r));c.stroke();c.lineJoin='miter';c.lineWidth=1;};
 /* lines of about the same length: never one word alone on the last one */const wrap=(c,s,max)=>{const f=w=>{const o=[];let l='';for(const z of s.split(' ')){const q=l?l+' '+z:z;if(l&&textW(c,q,14)>w){o.push(l);l=z;}else l=q;}o.push(l);return o;};let b=f(max);for(let w=max-10;w>70;w-=10){const o=f(w);if(o.length>b.length||o.some(q=>textW(c,q,14)>w))break;b=o;}return b;};
 const spot=function(g,who){const q=g.crowd.find(q=>q.id===who);return q?[q.x,q.y]:who==='bf'?HIM:who==='nar'?HER:WONG;};
 g.words=function(c,t){const w=this.wish&&!this.wish.done?this.wish:null,q=this.talk;/* the wish stays, small, over the one who asked */
  if(w&&!(q&&q.who===w.q.id)){const p=[w.q.x,w.q.y],lo=p[1]-({laowu:104,kid1:96,laosi:112})[w.q.id]||p[1]-122,x=clamp(p[0],26,614),y=Math.min(this.Y(lo),this.h-34)-34,k=clamp(1-w.t/this.lv.wait,0,1);panel(c,x-21,y-8,42,38,k<0.3&&Math.sin(t*9)>0?'#ffd9a8':'#fffdf4');for(let i=0;i<5;i++)R(c,x-5+i,y+28.5+i,10-2*i,1.2,INK);small(c,w.sh,x,y+9.5,11,COL[ASK[w.q.id][2]][2],2.4);}
  if(!q)return;const p=spot(this,q.who),asks=w&&q.who===w.q.id&&q.s===ASK[q.who][3],low={laowu:104,kid1:96,laosi:112,mrslee:112,fong:112}[q.who]||124,ls=wrap(c,q.s,216);const pw=asks?38:0,W0=Math.max(...ls.map(s=>textW(c,s,14)))+18+pw,h=Math.max(asks?38:0,ls.length*17+9),bx=px(clamp(p[0]-W0/2,6,634-W0)),by=px(Math.min(this.Y(p[1]-low),this.h-26)-h-7),tx=clamp(p[0],bx+10,bx+W0-10);
  panel(c,bx,by,W0,h,'#fffdf4');for(let i=0;i<6;i++){R(c,tx-6+i,by+h-1.5+i,12-2*i,1.2,INK);if(i<5)R(c,tx-4.6+i,by+h-2+i,9.2-2*i,1.2,'#fffdf4');}if(asks)small(c,w.sh,bx+22,by+h/2-1.5,12,COL[ASK[q.who][2]][2],2.6);ls.forEach((s,i)=>text(c,s,bx+pw+(W0-pw)/2,by+h/2-1.5+(i-(ls.length-1)/2)*17,14,INK,'center'));};
 /* the first seconds: a hand follows the stars, and opens on the drum */
 g.guide=function(c,t){if(this.rt.isAuto()||this.fin.busy()||this.line||this.ph!=='show')return;const w=this.wish;if(!(this.n<1||this.ghost>0||this.idle>7))return;if(w&&!w.done&&w.t>0.8){const k=(t*0.36)%1,p=w.pts[Math.min(w.pts.length-1,Math.floor(k*1.15*w.pts.length))];S.hand(c,p[0],p[1],k<0.88);}else if(!w&&this.time>1.4){const a=t*2.6,x=300+Math.sin(a)*52,y=(this.top+this.hz)/2+Math.sin(a*2)*24;S.hand(c,x,y,true);}};
 /* the bar: four lamps that go with the drum, and the cheers */
 g.hud=function(c,rt,runner){const v=rt.vw,y=5+v.top;c.save();c.beginPath();c.rect(492,0,200+v.r,60+v.top);c.clip();runner(c,rt);c.restore();if(this.ph==='end'||this.ph==='over')return;
  wood(c,6,y,112,28);const n=(this.bn%4+4)%4;for(let i=0;i<4;i++){const X=21+i*27,on=i===n,k=on?0.35+0.65*Math.max(this.beat,0):0;if(on){c.globalAlpha=0.35*k;c.fillStyle='#ffd45a';c.beginPath();c.arc(X,y+13.5,13,0,7);c.fill();c.globalAlpha=1;}const r=i===0?7.5:6;c.fillStyle=INK;c.beginPath();c.arc(X,y+13.5,r+1.6,0,7);c.fill();c.fillStyle=on?(this.beat>0.45?'#fff2b0':'#ffc93c'):'#8a5a32';c.beginPath();c.arc(X,y+13.5,r,0,7);c.fill();}
  const s=String(this.cheer),w=textW(c,s,20,'J')+36;wood(c,123,y,w,28);for(let i=0;i<8;i++){const a=i*Math.PI/4;c.strokeStyle=i%2?'#ff9a6a':'#ffe08a';c.lineWidth=2;c.beginPath();c.moveTo(138+Math.cos(a)*3,y+13.5+Math.sin(a)*3);c.lineTo(138+Math.cos(a)*8,y+13.5+Math.sin(a)*8);c.stroke();}c.lineWidth=1;text(c,s,123+w-9,y+13.5,20,'#fff','right','J');};
 g.result=function(c){const rt=this.rt,r=rt.res||rt.makeResult(false),b=rt.resultButtons(),k=L.keysHints(),t=rt.t,on=Math.sin(t*4)>0.6&&rt.stateT>=0.8,n=r.points==null?this.cheer:r.points;
  wood(c,37,3,246,176);panel(c,42,24,236,150,'#fff4dc',{flat:1});text(c,r.text||'A lovely rehearsal!',160,14.5,16,'#ffe08a','center','J');step(c,61,29,198,78,INK);if(this.shot){c.imageSmoothingEnabled=true;const h=196*this.shot.height/this.shot.width;c.save();c.beginPath();c.rect(62,30,196,76);c.clip();c.drawImage(this.shot,62,30,196,h);c.restore();c.imageSmoothingEnabled=false;}else R(c,62,30,196,76,'#101a3c');
  text(c,n+(n===1?' cheer':' cheers'),160,116.5,18,INK,'center','J');text(c,r.best!=null&&r.best>0?(r.newBest&&r.won?'Your best so far!':'Best: '+r.best+' cheers'):this.n+' fireworks',160,129,10,r.newBest&&r.won?'#2f8f73':'#6b5a45','center');if(r.coins){P.coin(c,143,136);text(c,'+'+r.coins,158,142,15,'#8a5a32','left','J');}
  const btn=(q,s,main,sel)=>{panel(c,q.x,q.y,q.w,q.h,main?(on?'#3aa587':P.TEAL):P.CREAM,main?{lip:'#8fdcc0',foot:'#1c5c49'}:{});text(c,s,q.x+q.w/2-(main&&k?8:0),q.y+q.h/2-0.8,main?14:11,main?'#fff':INK,'center',main?'J':0);if(main&&k){step(c,q.x+q.w-20,q.y+4,12,q.h-9,INK);step(c,q.x+q.w-19,q.y+5,10,q.h-11,P.CREAM);text(c,'E',q.x+q.w-14,q.y+q.h/2-0.8,11,INK,'center','J');}if(sel){c.strokeStyle=GOLD;c.lineWidth=2;c.strokeRect(q.x-2,q.y-2,q.w+4,q.h+4);c.lineWidth=1;}};
  btn(b.again,'Again',false,k&&rt.resultSel===0);btn(b.go,'Go on',true,k&&rt.resultSel===1);};
 g.match=match;g.SH=SH;
 g.allLines=function(){const o=[];for(const k in ASK)o.push([k,ASK[k][3]],[k,ASK[k][4]]);for(const k in SAY)(Array.isArray(SAY[k][0])?SAY[k]:[SAY[k]]).forEach(l=>o.push([l[0],l[1]]));return o;};
 return g;});
})();
