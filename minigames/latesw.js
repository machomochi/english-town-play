/* EnglishTown mini-game: Late for Work, August (Stillwater: Chloe's room over the tea house, with Master Lin). Plan:
   plans/08-august/mini-games.md, "Reused: Late for Work". January's game (late.js) is about finding his things; this one is her own
   morning, in a town where it is always seven in the evening and the school bell is the only alarm.
     - DONG! The bell rings. She tells herself what she does: "First I take a shower, and then I brush my teeth." The line is
       her own usual day, with always, usually, sometimes and never, so the order is in the words ("I never brush my teeth before
       my shower").
     - She taps the things in the room in that order; Chloe runs there and does it (shower, washstand, hair brush, window, bed,
       tea, apron, shoes). Two or three taps ahead are fine: small flags show 1, 2, 3.
     - Meanwhile Master Lin puts tray after tray at the top of the stairs. The tower of trays is the clock: it grows, it sways,
       the bell rings faster, and when the time is up it all comes down.
     - The wrong thing first: something silly happens (the apron over her head, foam everywhere, asleep again), and he calls up
       the stairs what comes first. Then she tries again.
     - The last one is about going to bed, and the bell rings again at once. She carries the whole tower down.
   Levels: 1 two things, written; 2 the order is turned round (before, after, never), written in the first half; 3 voice only,
   three things, or something she usually does but not today.
   Pictures: sw-latesw-room, -kit and -her (tools/draft/stillwater/latesw.py). Parts of this file: lines, layout, questions, what
   she does, a turn, the end, drawing. Needs minigames.js, parts.js, stage.js, timekit.js. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage||!MiniGames.time)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,TM=MiniGames.time,{pick,shuffle,Sound,pic,rnd}=L,{R,step,text,textW,panel,wood,INK,GOLD,CREAM}=P;
const A='assets/world/sw-latesw-',ROOM=A+'room.png',KITP=A+'kit.png',HER=A+'her.png',LIN=TM.who.lin,ME=TM.who.her,HOST='lin',V='nar',CUT=26,SH=34,ROOF=60;/* the picture has 60 rows of roof over the wall, for tall screens */
const clamp=(v,a,b)=>v<a?a:v>b?b:v,ease=k=>k<0?0:k>1?1:k*k*(3-2*k);
/* ---------------- the lines of her usual day. d: what she does, in order; w: the words tested (the first is the main one);
   n: 1 easy, 2 the order is turned round, 3 three things or a change; no: what she must not do, and what he says then ---------------- */
const DAY=[
 {n:1,s:'First I get up, and then I open the window.',d:['up','window'],w:['getup','first']},
 {n:1,s:'First I take a shower, and then I brush my teeth.',d:['shower','teeth'],w:['shower','brush','first']},
 {n:1,s:'I always brush my hair after my shower.',d:['shower','hair'],w:['always','after','brush']},
 {n:1,s:'I usually drink my tea first. Then I put on my apron.',d:['tea','apron'],w:['usually','first']},
 {n:1,s:'I always make my bed first. Then I take a shower.',d:['make','shower'],w:['always','shower']},
 {n:1,s:'I brush my teeth, and then I brush my hair.',d:['teeth','hair'],w:['brush']},
 {n:1,s:'First I put on my apron. My shoes are always last.',d:['apron','shoes'],w:['last','always']},
 {n:1,s:'I usually open the window before my tea.',d:['window','tea'],w:['usually','before']},
 {n:1,s:'I get up, and I always make my bed.',d:['up','make'],w:['getup','always']},
 {n:2,s:'I never brush my teeth before my shower.',d:['shower','teeth'],w:['never','before','brush']},
 {n:2,s:'I never drink my tea before I brush my hair.',d:['hair','tea'],w:['never','before']},
 {n:2,s:'Before I drink my tea, I always open the window.',d:['window','tea'],w:['before','always']},
 {n:2,s:'I put on my shoes after I put on my apron.',d:['apron','shoes'],w:['after']},
 {n:2,s:'I never put on my apron before my shower.',d:['shower','apron'],w:['never','shower']},
 {n:2,s:'After I make my bed, I usually brush my hair.',d:['make','hair'],w:['after','usually']},
 {n:2,s:'Before I put on my shoes, I always brush my teeth.',d:['teeth','shoes'],w:['before','always','brush']},
 {n:2,s:'I get up, I open the window, and then I drink my tea.',d:['up','window','tea'],w:['getup']},
 {n:2,s:'First a shower, then my hair, and last my apron.',d:['shower','hair','apron'],w:['first','last','shower']},
 {n:2,s:'After my tea, I usually take a shower.',d:['tea','shower'],w:['after','usually','shower']},
 {n:3,s:'I usually drink my tea first. Not today! First a shower, and then my shoes.',d:['shower','shoes'],w:['usually','first','shower'],no:'tea',nay:'No tea today, Chloe!'},
 {n:3,s:'I brush my teeth after my tea, but before my shower.',d:['tea','teeth','shower'],w:['after','before','brush']},
 {n:3,s:'I never open the window before my shower, and my tea is always last.',d:['shower','window','tea'],w:['never','always','last']},
 {n:3,s:"I always make my bed. But I'm so late today! Just my apron, and then my shoes.",d:['apron','shoes'],w:['always'],no:'make',nay:"The bed can wait, Chloe!"},
 {n:3,s:'I brush my hair before I put on my apron, and I always put on my shoes last.',d:['hair','apron','shoes'],w:['before','last','always']},
 {n:3,s:'Sometimes I brush my hair first. But today, my teeth first, and then my hair.',d:['teeth','hair'],w:['sometimes','first','brush']},
 {n:3,s:'After I get up, I make my bed. I never drink my tea before that.',d:['up','make','tea'],w:['getup','after','never']},
 {n:3,s:'I sometimes open the window, but not today. First my shower, and then my hair.',d:['shower','hair'],w:['sometimes','shower'],no:'window',nay:'Not the window today, Chloe!'}];
const BED=[null,{s:'First I brush my teeth, and then I go to bed.',d:['teeth','bed'],w:['gotobed','brush','first']},{s:'I never go to bed before I brush my teeth.',d:['teeth','bed'],w:['gotobed','never','before']},{s:'I usually drink some tea before I go to bed. Not tonight! Just a shower, and then bed.',d:['shower','bed'],w:['gotobed','usually','before'],no:'tea',nay:'No tea now, Chloe!'}];
const FIRST={up:'Get up first, Chloe!',window:'The window first, Chloe!',shower:'The shower first, Chloe!',teeth:'Your teeth first, Chloe!',hair:'Your hair first, Chloe!',tea:'Your tea first, Chloe!',apron:'Your apron first, Chloe!',shoes:'Your shoes first, Chloe!',make:'Your bed first, Chloe!',bed:'Now go to bed, Chloe!'};
const LINES={hi:'Chloe! The bell is ringing! My trays are waiting!',more:['One more tray, Chloe!','There goes the bell again!','The tea is still hot. It always is.'],ok:['Very good!','Right on time!',"That's it!"],crash:'Oh no! My trays!',again:"The bell again? It's always seven here!",come:"I'm coming, Master Lin!",end:"You're never late, Chloe. Well, almost never!"};
/* ---------------- the room, in the painting's own pixels: what she taps, where she stands, which way she looks ---------------- */
const AT={bed:{b:[18,80,96,178],p:[130,206],r:1},hair:{b:[118,56,64,118],p:[150,190],r:3},window:{b:[222,30,136,76],p:[292,152],r:3},shower:{b:[368,40,110,150],p:[420,198],r:3},teeth:{b:[500,42,82,122],p:[540,178],r:3},apron:{b:[584,80,54,74],p:[606,180],r:3},shoes:{b:[148,226,52,40],p:[176,264],r:0},tea:{b:[418,196,68,58],p:[408,248],r:2}};
const PLACES=Object.keys(AT),OF=d=>d==='up'||d==='make'?'bed':d;
const TAKES={up:0.45,make:0.7,window:0.5,shower:1.25,teeth:0.95,hair:0.85,tea:0.9,apron:0.5,shoes:0.55,bed:1.1};
const K={closed:[0,0,108,136],open:[110,0,108,136],messy:[220,0,107,112],window:[330,0,114,70],apron:[446,0,34,62],shoes:[482,0,36,18],tea:[446,66,44,30],tray:[330,74,56,24],sleep:[392,74,32,30],brush:[392,110,30,14],duck:[130,140,44,20],rail:[0,140,124,92]};
const put=(c,k,x,y)=>{const im=pic(KITP),q=K[k];if(im)c.drawImage(im,q[0],q[1],q[2],q[3],Math.round(x),Math.round(y),q[2],q[3]);};
const dong=v=>{Sound.tone(523,0.9,'sine',0.09*v);Sound.tone(1046,0.6,'sine',0.045*v);Sound.tone(1570,0.35,'sine',0.02*v);};

MiniGames.titles.latesw='Late for Work';
MiniGames.register('latesw',function(){
 const g={rulebook:true,controls:'tap',outro:true,view:{minH:288},voice:V,capX:376,clock:[0,20,19,21],cfg:{warm:2,rush:5},minWords:5,maxWords:12,title:'LATE FOR WORK',
  card:{face:LIN.face,host:'Master Lin',goal:'Listen, then get ready in the right order!'}};
 g.idsFor=function(lv){const o={gotobed:1};DAY.forEach(q=>{if(q.n<=lv)q.w.forEach(w=>o[w]=1);});return o;};
 g.makeWords=function(list,ctx,opts){const lv=this.level=clamp((opts&&opts.level)|0||1,1,3),ok=this.idsFor(lv),ws=S.take(list,ctx,{n:8,month:8,only:w=>!!ok[w.id]&&w.id!=='gotobed'}),ids=Object.keys(ok);
  while(ws.length<6&&ids.length){const id=ids.shift();if(id!=='gotobed'&&!ws.some(w=>w.id===id))ws.push(this.wordBy(id));}
  this.cfg={warm:2,rush:[0,8,8,8][lv]-3-Math.min(2,ws.filter(w=>w.isNew).length)};return ws;};
 g.wordBy=id=>Object.assign({id,t:id},S.word(id)||{},{draw:S.hearIcon});
 g.wordOf=function(id){return this.rt.words.find(w=>w.id===id)||this.wordBy(id);};
 g.init=function(rt){this.rt=rt;this.fin=new S.Finger(this);S.preload([ROOM,KITP,HER].concat(S.hostPics(LIN.sprite)));this.her={x:130,y:206,r:1,k:0,in:'bed'};this.queue=[];this.done=0;this.job=null;this.gag=null;this.st='in';this.w=0.5;this.on={};this.pile=1;this.want=1;this.lin=0;this.linT=0;this.say=null;this.dg=0;this.dt=0;this.bits=[];this.used={};this.n=0;this.act=0;this.wink=2;this.q=null;this.fall=null;this.onView(rt.vw);};
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot);this.sh=fl>420?50:this.level>2?42:SH;/* three things can take two lines */this.sy=fl-this.sh;this.cut=this.sy>336?-Math.min(ROOF-4,Math.round((this.sy-318)*0.5)):S.shift(this.rt,CUT);};

 /* ================= the questions ================= */
 g.nextQ=function(phase,word){const lv=this.level,score=q=>{let v=Math.random()*1.3-(this.used[q.s]||0)*9;if(word&&q.w.indexOf(word)>=0)v+=phase==='again'?3:2;if(phase==='show')return v+(q===DAY[0]?20:0);if(phase==='warm')v-=q.n*1.1;else v-=Math.abs(q.n-lv)*1.2;q.d.forEach(d=>v-=(this.used['d'+d]||0)*0.35);if(this.last&&q.d[0]===this.last.d[0])v-=1;return v;};
  return DAY.filter(q=>q.n<=lv).map(q=>[score(q),q]).sort((a,b)=>b[0]-a[0])[0][1];};
 g.ask=function(){const rt=this.rt,d=rt.dir;if(!d.q.length&&d.finale){rt.nextTurn();this.finish();return;}
  const top=d.q[0],phase=top?top.phase:'finale',want=top?top.word.id:null,q=top?this.nextQ(phase,want):BED[this.level],main=want&&q.w.indexOf(want)>=0?want:q.w[0];
  if(top)top.word=this.wordOf(main);else{d.finale=true;d.q.push({word:this.wordOf(main),phase:'finale',pic:false,text:false,special:true});}
  const t=rt.nextTurn();if(!t)return;this.q=this.last=q;t.said=q.s;this.used[q.s]=(this.used[q.s]||0)+1;q.d.forEach(x=>this.used['d'+x]=(this.used['d'+x]||0)+1);if(!t.demo)this.n++;
  if(q.d.length>2)S.moreTime(t,1.3);
  /* a new morning: everything is back in its place */
  this.queue=[];this.done=0;this.job=null;this.gag=null;this.help=false;this.glow=false;this.wrongs=0;this.act=0;const inBed=q.d[0]==='up';if(this.on.apron||this.on.shoes)rt.poof&&rt.poof(this.her.x,this.sYo(this.her.y)-30);this.on={made:q.d.indexOf('bed')>=0};if(inBed)this.her={x:130,y:206,r:1,k:0,in:'bed'};else if(this.her.in){this.her.in=null;this.her.x=130;this.her.y=206;}
  this.want=1;this.ring(1);this.st='bell';this.w=0.55;
  if(!t.demo&&this.n>1&&this.n%2===0&&t.phase!=='finale'){const s=LINES.more[(this.n/2-1)%3];this.lines(s);this.tell(false,[HOST,s]);}else this.tell();};
 g.tell=function(slow,first){const rt=this.rt;S.speak(rt,(first?[first]:[]).concat([[V,this.q.s]]),slow||rt.turn&&rt.turn.slow||rt.dir.slow);};
 g.lines=function(s,t){this.say={s,t:t||1.6+s.length*0.05};this.linT=this.say.t+0.3;};
 g.ring=function(v){this.dg=0.7;this.dongs=(this.dongs|0)+1;dong(v);};
 g.sYo=function(y){return y-this.cut;};

 /* ================= her finger ================= */
 g.live=function(){const t=this.rt.turn;return this.st==='ask'&&!!t&&!t.done&&!this.rt.ending;};
 g.boxOf=function(id){const b=AT[id].b;return {id,x:b[0],y:Math.max(id==='window'?44:4,b[1]-this.cut),w:b[2],h:id==='window'?b[3]-Math.max(0,44-b[1]+this.cut):b[3]};};
 g.targets=function(){return this.live()?PLACES.map(id=>this.boxOf(id)):[];};
 g.pick=function(id){if(!this.live()||!AT[id])return;if(this.queue[this.queue.length-1]===id||this.queue.length>2)return;this.queue.push(id);Sound.pop();};
 g.onDown=function(x,y){if(!this.live())return false;if(y>this.sy){this.onHear();return true;}let b=null,bd=1e9;for(const id of PLACES){const q=this.boxOf(id),d=Math.hypot(q.x+q.w/2-x,(q.y+q.h/2-y)*0.7);if(P.inBox(q,x,y,4)&&d<bd){bd=d;b=id;}}if(b)this.pick(b);return true;};
 g.onMove=g.onUp=function(){};
 g.onHear=function(){if(this.live())this.tell();};
 g.onHint=function(){const t=this.rt.turn;if(!this.live()||t.hint)return;this.rt.hint(t);this.help=this.glow=true;this.tell(true);};

 /* ================= what she does ================= */
 /* what a tap on this place means now: the bed is to get up from, to make, or to go to */
 g.means=function(id){if(id!=='bed')return id;const w=this.q.d[this.done];if(w==='bed'||w==='make'||w==='up')return w;if(this.her.in==='bed')return 'up';return this.q.d.indexOf('bed')>=0?'bed':'make';};
 g.go=function(id,force){const a=AT[id];this.job={id,d:this.means(id),st:'walk',force,t:0,x:a.p[0],y:a.p[1]};};
 g.arrive=function(){const j=this.job,rt=this.rt,q=this.q;this.her.r=AT[j.id].r;if(!j.force&&this.st==='ask'&&j.d!==q.d[this.done]){this.wrong(j);return;}j.st='do';j.t=0;j.len=TAKES[j.d]/clamp(rt.speed(),0.9,1.7);this.noise(j.d);if(j.d==='shower')this.her.in='shower';if(j.d==='up'||j.d==='bed')this.her.in=j.d==='bed'?'bed':this.her.in;};
 g.noise=function(d){if(d==='shower')for(let i=0;i<9;i++)Sound.tone(1500+Math.random()*1800,0.12,'triangle',0.018,900,i*0.11);else if(d==='teeth'||d==='hair')for(let i=0;i<5;i++)Sound.tone(d==='teeth'?1900:900,0.06,'sawtooth',0.016,d==='teeth'?1500:600,i*0.15);else if(d==='tea'){Sound.tone(500,0.3,'sine',0.05,760);Sound.tone(1200,0.08,'triangle',0.04,null,0.45);}else if(d==='window')Sound.tone(200,0.25,'triangle',0.08,420);else if(d==='shoes'){Sound.tone(180,0.06,'square',0.05,90);Sound.tone(180,0.06,'square',0.05,90,0.2);}else Sound.tone(300,0.16,'triangle',0.06,460);};
 /* it is done: the room and she herself change */
 g.did=function(){const j=this.job,o=this.on,rt=this.rt,a=AT[j.id],h=this.her;this.job=null;if(j.d==='shower'){h.in=null;h.x=a.p[0];h.y=a.p[1];h.r=0;o.wet=2.2;}else if(j.d==='up'){h.in=null;h.x=130;h.y=206;h.r=0;}else if(j.d==='make')o.made=true;else if(j.d==='window')o.window=true;else if(j.d==='tea')o.tea=true;else if(j.d==='hair')o.shine=1.6;else if(j.d==='apron')o.apron=true;else if(j.d==='shoes')o.shoes=true;
  if(j.force)return;this.done++;const q=this.boxOf(j.id),x=clamp(q.x+q.w/2,40,600),y=clamp(q.y+q.h/2,70,this.sy-20);
  if(this.done<this.q.d.length){Sound.tone(660+this.done*110,0.09,'triangle',0.06);Sound.tone(990+this.done*110,0.1,'triangle',0.05,null,0.06);for(let i=0;i<6;i++)rt.parts.push(new rt.FX.Px(x,y-10,rnd(-50,50),rnd(-70,-20),0.35,pick(['#ffd43b','#fff','#ffe9a0'])));this.act=0;return;}
  const t=rt.turn;if(!t.missed&&!t.hint&&!t.demo)this.q.w.forEach(w=>rt.test(w,true));this.queue=[];rt.fxRight(x,y);if(t.special)rt.fxHearts(x,y-20);rt.endTurn(t);this.want=1;this.st='ok';this.w=0.75;
  if(!t.demo&&!t.special&&this.n%2===1){const s=LINES.ok[(this.n>>1)%3];this.lines(s,1.3);S.speak(rt,[[HOST,s]]);}};
 /* too early, or not today: she does it all the same, and it goes wrong */
 g.wrong=function(j){const rt=this.rt,q=this.q,t=rt.turn,need=q.d[this.done],no=q.no&&OF(q.no)===j.id;this.queue=[];this.job=null;this.wrongs++;this.gag={d:j.d,id:j.id,t:0,len:2};if(j.d==='make'||j.d==='bed')this.her.in='bed';if(j.d==='shower')this.her.in='shower';
  rt.fxWrong(AT[j.id].p[0]-36,clamp(AT[j.id].p[1]-this.cut-28,60,this.sy-20));/* beside her, so the joke and his words stay in sight */const s=no?q.nay:FIRST[need];this.st='gag';this.w=2;
  if(!t.missed&&!t.demo)rt.markMiss(t);if(t.clock)t.clock.t=Math.max(t.clock.t,t.clock.max*0.5);this.help=true;if(this.wrongs>1)this.glow=true;this.lines(s,2.6);if(!rt.failed)S.speak(rt,[[HOST,s]]);
  const n={shower:[900,300],teeth:[700,1400],hair:[300,900],tea:[400,1700],apron:[260,180],shoes:[500,120],window:[620,380],make:[400,180],bed:[400,180],up:[400,180]}[j.d];Sound.tone(n[0],0.35,'triangle',0.08,n[1],0.15);if(j.d==='window'){Sound.tone(520,0.09,'square',0.05,380,0.4);Sound.tone(520,0.12,'square',0.05,340,0.55);}if(j.d==='shoes')Sound.tone(110,0.2,'sine',0.16,50,0.75);};
 g.ungag=function(){const h=this.her,a=this.gag;this.gag=null;if(h.in&&a.d!=='up'){h.in=null;const p=AT[a.id].p;h.x=p[0];h.y=p[1];h.r=0;}if(a.d==='shower')this.on.wet=2;if(this.q.d[this.done]==='up'){h.in='bed';h.x=130;h.y=206;}};
 g.onTimeUp=function(turn){const rt=this.rt;rt.endTurn(turn);this.queue=[];if(this.gag)this.ungag();if(this.job&&this.job.st==='walk')this.job=null;this.help=this.glow=true;this.st='late';this.w=1.5;
  /* the tower comes down, and then she does what was left, in the right order */
  this.fall={t:0,n:Math.max(4,Math.round(this.pile)),v:[]};for(let i=0;i<this.fall.n;i++)this.fall.v.push([rnd(-150,-20)-i*8,rnd(-90,10),rnd(-4,4)]);for(let i=0;i<7;i++)Sound.tone(rnd(700,1900),0.12,'triangle',0.06,rnd(200,500),0.15+i*0.07);Sound.tone(120,0.3,'sine',0.14,50,0.3);rt.shake&&rt.shake(0.35);this.pile=0;this.want=0;this.lines(LINES.crash);S.speak(rt,[[HOST,LINES.crash],[V,this.q.s]]);};

 g.update=function(dt){const rt=this.rt,h=this.her,o=this.on,sp=clamp(rt.speed(),0.9,1.8),lf=S.left(rt);
  if(this.dg>0)this.dg-=dt;if(this.say&&(this.say.t-=dt)<=0)this.say=null;if(this.linT>0)this.linT-=dt;const up=this.linT>0||this.want>this.pile+0.05;this.lin=clamp(this.lin+(up?dt*5:-dt*3.5),0,1);
  for(const k of['wet','shine'])if(o[k]>0)o[k]-=dt;if(this.fall&&(this.fall.t+=dt)>1.6)this.fall=null;
  this.bits.forEach(b=>{b.t+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=(b.g||0)*dt;});this.bits=this.bits.filter(b=>b.t<b.l);
  /* the trays: one more, and one more */
  if(this.st==='ask'&&lf!=null)this.want=1+Math.round((1-lf)*8);if(this.pile<this.want)this.pile=Math.min(this.want,this.pile+dt*2.2);else if(this.pile>this.want){const a=Math.ceil(this.pile);this.pile=Math.max(this.want,this.pile-dt*14);if(Math.ceil(this.pile)<a)Sound.tone(900+a*40,0.03,'triangle',0.03);}
  /* the bell: faster when the time is nearly up */
  if(this.st==='ask'&&!(rt.talkT>0)){this.dt+=dt;if(this.dt>(lf==null?6:lf<0.3?1:lf<0.55?2.2:4.2)){this.dt=0;this.ring(lf!=null&&lf<0.3?0.7:0.4);}}
  if((this.wink-=dt)<=0){this.wink=1.4;this.spark={id:pick(PLACES),t:0.6};}if(this.spark&&(this.spark.t-=dt)<=0)this.spark=null;
  if(this.st==='over'){this.end(dt);this.fin.step(dt);return;}if(rt.ending||rt.failed){this.fin.step(dt);return;}
  /* she runs, and does it */
  const j=this.job;if(j){j.t+=dt;if(j.st==='walk'){if(h.in==='bed'){if(j.id==='bed')this.arrive();else if(j.t>0.25){h.in=null;h.x=130;h.y=206;}}else this.walk(dt,j.x,j.y,285*sp)&&this.arrive();}else if(j.t>=j.len)this.did();}
  if(this.gag){this.gag.t+=dt;this.fizz(dt);}else if(this.job&&this.job.st==='do')this.fizz(dt);
  if(this.st==='in'){this.w-=dt;if(this.w<=0){this.ring(1);this.lines(LINES.hi);S.speak(rt,[[HOST,LINES.hi]]);this.st='gap';this.w=0.4;}}
  else if(this.st==='gap'){if(!(rt.talkT>0)){this.w-=dt;if(this.w<=0)this.ask();}}
  else if(this.st==='bell'){this.w-=dt;if(this.w<=0){this.st='ask';this.dt=0;}}
  else if(this.st==='ask'){if(!this.job&&this.queue.length)this.go(this.queue.shift());}
  else if(this.st==='gag'){this.w-=dt;if(this.w<=0&&!(rt.talkT>0)){this.ungag();this.st='ask';this.act=0;this.tell();}}
  else if(this.st==='late'){this.w-=dt;if(this.w<=0&&!this.job){if(this.done<this.q.d.length){this.go(OF(this.q.d[this.done]),true);this.done++;}else if(!(rt.talkT>0)){this.pile=0;this.st='gap';this.w=0.3;}}}
  else if(this.st==='ok'){if(!(rt.talkT>0)&&(this.w-=dt)<=0){this.st='gap';this.w=0.15;}}
  this.auto(dt);this.fin.step(dt);};
 g.walk=function(dt,x,y,v){const h=this.her,dx=x-h.x,dy=y-h.y,d=Math.hypot(dx,dy),m=v*dt;if(d<=m){h.x=x;h.y=y;h.k=0;return true;}h.x+=dx/d*m;h.y+=dy/d*m;h.k+=dt*11;h.r=Math.abs(dx)>Math.abs(dy)*0.8?(dx<0?1:2):dy<0?3:0;return false;};
 /* steam, drops, foam, sleep: small things that rise and fall */
 g.fizz=function(dt){this.fz=(this.fz||0)-dt;if(this.fz>0)return;this.fz=0.07;const a=this.gag,d=a?a.d:this.job.d,h=this.her,b=this.bits,x=h.x,y=h.y;
  if(d==='shower')b.push({k:'steam',x:420+rnd(-46,46),y:52+rnd(-6,10),vx:rnd(-8,8),vy:-26,t:0,l:0.9,r:rnd(4,9)});
  else if(d==='teeth')b.push({k:'foam',x:x+rnd(-10,10)*(a?1.6:0.6),y:y-38,vx:rnd(-20,20),vy:rnd(-46,-14),t:0,l:a?1.3:0.6,r:a?rnd(2,6):rnd(1,3)});
  else if(d==='tea')b.push({k:'steam',x:a?x+(b.length%2?16:-16):452,y:a?y-46:206,vx:a?(b.length%2?40:-40):rnd(-4,4),vy:a?-10:-18,t:0,l:0.6,r:a?rnd(3,6):3});
  else if((d==='make'||d==='bed')&&a){if((this.zz=(this.zz||0)+1)%5===0)b.push({k:'z',x:84,y:98,vx:12,vy:-22,t:0,l:1.3,r:14+(this.zz%3)*4});}
  else if(d==='hair'&&!a)b.push({k:'star',x:x+rnd(-14,14),y:y-46+rnd(-10,14),vx:0,vy:-8,t:0,l:0.4,r:3});};

 /* the example and the checks: a finger on the same things */
 g.auto=function(dt){const rt=this.rt,f=this.fin,t=rt.turn;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.talkT>0||rt.lockT>0||this.job||this.queue.length)return;this.act+=dt;if(this.act<(t.demo?0.5:0.3))return;this.act=0;
  let id=OF(this.q.d[this.done]);if(rt.auto&&rt.err&&!t.demo&&!t.bot){t.bot=1;if(Math.random()<rt.err)id=pick(PLACES.filter(p=>p!==id&&!(this.her.in==='bed'&&p==='bed')));}
  const b=this.boxOf(id);f.go([[b.x+b.w/2,b.y+b.h*0.6,0.1]],null,t.demo?380:620);};

 /* ================= the end: the bell again, and the whole tower goes down the stairs ================= */
 g.finish=function(){this.st='over';this.op=0;this.w=0.7;this.want=1;};
 g.end=function(dt){const rt=this.rt,h=this.her;this.w-=dt;if(this.w>0||rt.ending)return;
  if(this.op===0){this.ring(1);this.op=1;this.w=0.6;S.speak(rt,[[V,LINES.again]]);this.think=LINES.again;this.want=7;}
  else if(this.op===1){if(rt.talkT>0)return;if(h.in){h.in=null;h.x=130;h.y=206;h.r=2;}this.on={made:false,apron:true,shoes:true};rt.poof(130,this.sYo(170));this.think=LINES.come;S.speak(rt,[[V,LINES.come]]);this.op=2;this.w=0.3;}
  else if(this.op===2){if(this.walk(dt,474,274,200)){this.op=3;this.w=0.35;h.r=2;this.carry=Math.min(6,Math.round(this.pile));this.pile=this.want=0;Sound.tone(300,0.2,'triangle',0.08,520);this.lines(LINES.end,3);S.speak(rt,[[HOST,LINES.end]]);}}
  else if(this.op===3){if(this.walk(dt,512,290,46)){this.op=4;this.w=0.2;}}
  else if(!(rt.talkT>0)){this.op=5;this.w=9;rt.endRound();}};

 /* ================= the picture ================= */
 g.pileAt=function(c,x,y,n,t,amp){const top=Math.ceil(n);for(let i=0;i<top;i++){const part=i===top-1&&n%1?1-n%1:0,sway=Math.sin(t*2.3+i*0.28)*i*amp;put(c,'tray',x-28+sway,y-20-i*11+ease(part)*40);}};
 g.mine=function(c,t){const h=this.her,o=this.on,im=pic(HER),cut=this.cut,a=this.gag,j=this.job;if(!im)return;
  if(h.in==='shower')return;
  if(h.in==='bed'){put(c,'sleep',50,92-cut);const r=pic(ROOM);if(r)c.drawImage(r,22,122+ROOF,88,18,22,122-cut,88,18);return;}
  let x=Math.round(h.x),y=Math.round(h.y)-cut,row=h.r,fr=j&&j.st==='walk'||this.st==='over'&&(this.op===2||this.op===3)?Math.floor(h.k)&3:0,tilt=0;const v=(o.apron?2:0)+(o.shoes?1:0),doing=j&&j.st==='do'?j:null;
  if(doing&&(doing.d==='teeth'||doing.d==='hair'))x+=Math.round(Math.sin(t*26));if(doing&&(doing.d==='window'||doing.d==='apron'))y-=Math.round(Math.abs(Math.sin(doing.t*9))*3);
  if(a){row=0;if(a.d==='apron')x+=Math.round(Math.sin(a.t*9)*9);if(a.d==='tea'||a.d==='window')y-=Math.round(Math.abs(Math.sin(Math.min(a.t,0.7)*9))*12);if(a.d==='shoes'){if(a.t<0.75)y-=Math.round(Math.abs(Math.sin(a.t*12))*10);else tilt=Math.min(1,(a.t-0.75)*7)*1.4;}}
  S.blob(c,x,y,15,0.3);c.save();c.translate(x,y);if(tilt)c.rotate(tilt);
  if(a&&a.d==='hair'){/* the brush is stuck and her hair stands out on all sides */for(let i=0;i<15;i++){const an=-0.35-i*0.175,q=17+(i%2)*6+Math.sin(t*20+i)*1;for(let s=6;s<q;s+=2)R(c,Math.round(Math.cos(an)*s)-2,-44+Math.round(Math.sin(an)*s)-2,4,4,s>q-3?'#2a2630':'#15131c');}}
  c.drawImage(im,fr*48,v*256+row*64,48,64,-24,-62,48,64);
  if(a&&a.d==='apron')put(c,'apron',-17,-66);if(a&&a.d==='hair')put(c,'brush',4,-60);
  if(a&&a.d==='teeth'){for(const [fx,fy,w] of [[-7,-41,14],[-9,-38,18],[-6,-35,13],[-3,-32,7]])R(c,fx,fy,w,4,'#ffffff');R(c,-7,-36,4,2,'#cfe6f2');R(c,2,-39,4,2,'#cfe6f2');}
  if(a&&a.d==='tea'){c.globalAlpha=0.45;R(c,-7,-46,14,12,'#e0402c');c.globalAlpha=1;}
  c.restore();
  if(doing&&doing.d==='hair')put(c,'brush',x-2,y-58+Math.sin(t*26)*3);
  if(o.wet>0){for(let i=0;i<4;i++){const u=(t*1.7+i*0.27)%1;R(c,x-13+i*8,y-50+u*46,2,3,'#7cc4ec');}c.globalAlpha=0.4;c.fillStyle='#7cc4ec';c.beginPath();c.ellipse(x,y+1,17,4,0,0,7);c.fill();c.globalAlpha=1;}
  if(o.shine>0)for(let i=0;i<3;i++){const u=(t*1.4+i*0.33)%1;if(u<0.6){const q=Math.round(Math.sin(u/0.6*3.14)*3);R(c,x-14+i*13-q,y-58+i%2*9,q*2+1,1,'#fff6c0');R(c,x-14+i*13,y-58+i%2*9-q,1,q*2+1,'#fff6c0');}}
  if(this.op===3||this.op===4)this.pileAt(c,x+18,y-22,this.carry,t,1.1);};
 g.room=function(c,t){const o=this.on,cut=this.cut,a=this.gag,h=this.her;
  if(o.window||a&&a.d==='window'){put(c,'window',234,20-cut);if(a&&a.d==='window')put(c,'duck',268+Math.sin(a.t*8)*4,68-cut-Math.round(Math.abs(Math.sin(a.t*7))*5));}
  if(!o.made)put(c,'messy',22,138-cut);if(!o.apron&&!(a&&a.d==='apron')&&!(this.job&&this.job.d==='apron'&&this.job.st==='do'))put(c,'apron',584,86-cut);
  if(!(this.job&&this.job.d==='hair'&&this.job.st==='do')&&!(a&&a.d==='hair'))put(c,'brush',134,127-cut);
  for(const x of [370,474]){R(c,x,9-cut,1,40,INK);R(c,x+1,9-cut,1,40,'#c99130');}put(c,h.in==='shower'?'closed':'open',368,46-cut);
  if(!o.shoes&&!(a&&a.d==='shoes'))put(c,'shoes',158,238-cut);else if(a&&a.d==='shoes'){put(c,'shoes',158+a.t*50,238-cut-Math.abs(Math.sin(a.t*5))*26);}
  if(this.spark&&this.live()&&!this.job&&!this.queue.length){const b=this.boxOf(this.spark.id),q=Math.round(Math.sin(this.spark.t/0.6*3.14)*5),x=Math.round(b.x+b.w*0.7),y=Math.round(b.y+b.h*0.3);R(c,x-q,y,q*2+1,1,'#fffbe6');R(c,x,y-q,1,q*2+1,'#fffbe6');}
  if(this.glow&&this.live()){const b=this.boxOf(OF(this.q.d[this.done]));S.ring(c,b.x+b.w/2,b.y+b.h/2,Math.min(44,Math.min(b.w,b.h)*0.5+6),t);}};
 g.flags=function(c,t){const l=(this.job&&this.job.st==='walk'&&!this.job.force?[this.job.id]:[]).concat(this.queue);l.forEach((id,i)=>{const b=this.boxOf(id),x=Math.round(b.x+b.w/2)-9,y=Math.round(Math.max(b.y+4,44))+(l.indexOf(id)<i?22:0);panel(c,x,y,19,20,GOLD,{foot:'#d99a1c',lip:'#fff0b8',flat:1});text(c,String(this.done+1+i),x+9.5,y+9,14,INK,'center');});};
 /* the strip at the bottom: her own head, what she says to herself, and how many things there are */
 g.strip=function(c,t){const rt=this.rt,v=rt.vw,y=this.sy,h=this.sh,q=this.q,L0=-Math.ceil(v.l),W=Math.ceil(v.W)+2;R(c,L0,y,W,h+40,INK);R(c,L0,y+1,W,h+40,'#7a4424');R(c,L0,y+1,W,1,'#b9763f');
  const im=pic(HER);step(c,8,y+4,28,h-8,INK);step(c,9,y+5,26,h-10,'#f2cc88');if(im){c.save();c.beginPath();c.rect(9,y+5,26,h-10);c.clip();c.drawImage(im,10,h<40?6:2,28,Math.min(30,h-10),8,y+5,28,Math.min(30,h-10));c.restore();}
  const n=q&&this.st!=='over'?q.d.length:0,rw=n*25,x0=42,w=640-x0-8-(n?rw+4:0),think=this.st==='over'?this.think:null,shown=q&&(rt.written()||this.help||/^(late|ok|gap|over)$/.test(this.st)/* after it, she sees what she heard */),s=think||(shown?q.s:q?'':'Zzz...');
  panel(c,x0,y+4,w,h-9,'#fff',{flat:1});const talk=rt.speaking>0;if(q)P.speaker(c,x0+7,y+h/2-6,talk&&!this.say,t);
  if(s){const z=textW(c,s,16)<w-34?16:14,ls=textW(c,s,z)<w-34?[s]:this.even(c,s,w-34,z);ls.forEach((l,i)=>text(c,l,x0+26,y+h/2-0.5+(i-(ls.length-1)/2)*(h>45?17:15),ls.length>1?14:z,INK));}
  else if(q&&this.st!=='gap'&&this.st!=='in'&&this.st!=='over')for(let i=0;i<22;i++){const a=talk&&!this.say?Math.abs(Math.sin(t*9+i*0.9))*(h*0.2)+2:2;R(c,x0+30+i*9,y+h/2-a,4,a*2,'#c9a56a');}
  for(let i=0;i<n;i++){const x=640-8-rw+i*25,ok=i<this.done,now=i===this.done&&this.live();step(c,x,y+h/2-11,22,22,INK);step(c,x+1.5,y+h/2-9.5,19,19,ok?'#2f9e68':now?GOLD:CREAM);if(ok)P.tick(c,x+5,y+h/2-4,1.6);else text(c,String(i+1),x+11,y+h/2+0.5,14,INK,'center');}};
 /* what he calls up the stairs: over his head, so the tea and the tub stay in sight */
 g.call=function(c,t){const rt=this.rt,ls=this.wrap(c,this.say.s,180,14),ws=ls.map(s=>textW(c,s,14)),w=Math.ceil(Math.max(...ws))+36,h=10+ls.length*17,x=Math.round(Math.min(634+rt.vw.r-w,606-w/2)),y=(this.st==='over'?176:206)-this.cut-h,tx=594;
  panel(c,x,y,w,h,'#fff');for(let i=0;i<5;i++){R(c,tx-6+i,y+h-1.5+i,12-2*i,1.2,INK);if(i<4)R(c,tx-4.6+i,y+h-2+i,9.2-2*i,1.2,'#fff');}
  P.speaker(c,x+w-17,y+8,rt.speaking>0,t);ls.forEach((s,i)=>text(c,s,x+9,y+13+i*17,14,INK));rt.bubbles.text=(rt.bubbles.text|0)+1;};
 /* two lines of about the same length */
 g.even=function(c,s,max,z){let l=this.wrap(c,s,max,z);for(let m=max-20;m>120;m-=20){const k=this.wrap(c,s,m,z);if(k.length>l.length)break;l=k;}return l;};
 g.wrap=function(c,s,max,z){const o=[];let l='';s.split(' ').forEach(w=>{const n=l?l+' '+w:w;if(l&&textW(c,n,z)>max){o.push(l);l=w;}else l=n;});o.push(l);return o;};
 g.draw=function(c,t){const rt=this.rt,cut=this.cut,h=this.her;
  const v=rt.vw,bg=pic(ROOM);R(c,-Math.ceil(v.l),0,Math.ceil(v.W)+2,this.fl,'#97694f');if(bg){const y=-cut-ROOF;c.drawImage(bg,0,y);if(v.l>0){c.save();c.scale(-1,1);c.drawImage(bg,0,y);c.restore();}if(v.r>0){c.save();c.translate(1280,0);c.scale(-1,1);c.drawImage(bg,0,y);c.restore();}}
  this.room(c,t);
  const items=[[h.in==='bed'?1:h.y,()=>this.mine(c,t)],[250,()=>{if(!(this.job&&this.job.d==='tea'&&this.job.st==='do'))put(c,'tea',430,200-cut);else put(c,'tea',430,196-cut);if(!this.gag&&Math.floor(t*2)%2)R(c,466,206-cut-Math.floor(t*6)%6,1,4,'#fff6e0');}]];
  /* Master Lin comes up the stairs with one more tray; the rail stands in front of him */
  items.push([252,()=>{if(this.lin>0){c.save();c.beginPath();c.rect(530,120-cut,110+rt.vw.r,182);c.clip();S.host(c,LIN.sprite,590,Math.round(372-ease(this.lin)*96)-cut,1,{talk:this.say&&rt.speaking>0,t});c.restore();}put(c,'rail',516,218-cut);if(rt.vw.r>0){const im=pic(KITP);if(im)c.drawImage(im,60,140,64,92,640,218-cut,64,92);}}]);
  items.push([276,()=>{if(this.pile>0)this.pileAt(c,504,276-cut,this.pile,t,this.pile>5?0.5:0.22);if(this.fall){const f=this.fall;f.v.forEach((v,i)=>{const u=f.t,x=504+v[0]*u*(1.4-u*0.3),y=Math.min(270+((i*7)%14),256-i*11+v[1]*u+420*u*u);c.save();c.translate(x,y-cut);c.rotate(y>=268?0:v[2]*u*2);c.globalAlpha=u>1.2?Math.max(0,(1.6-u)/0.4):1;put(c,'tray',-28,-12);c.restore();});c.globalAlpha=1;}}]);
  items.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]());
  for(const b of this.bits){const k=b.t/b.l,x=Math.round(b.x),y=Math.round(b.y)-cut;if(b.k==='z'){c.globalAlpha=1-k;text(c,'z',x+1,y+1,b.r,INK,'center','J');text(c,'z',x,y,b.r,'#fff','center','J');}else if(b.k==='star'){R(c,x-1,y,3,1,'#fff6c0');R(c,x,y-1,1,3,'#fff6c0');}else{c.globalAlpha=(1-k)*(b.k==='foam'?1:0.75);TM.disc(c,x,y,b.r+k*3,b.k==='foam'?'#ffffff':'#f4f1e6');if(b.k==='foam'&&b.r>3)R(c,x-b.r*0.4,y-b.r*0.4,2,2,'#bfe0f2');}c.globalAlpha=1;}
  this.dusk(c);this.flags(c,t);
  if(this.dg>0){const k=this.dg/0.7,z=26,x=[206,372][this.dongs%2],y=84+Math.sin(this.dg*30)*2-(1-k)*10;c.save();c.translate(x,y);c.rotate((this.dongs%2?1:-1)*0.12);c.globalAlpha=Math.min(1,k*3);for(const [i,j] of [[-2,0],[2,0],[0,-2],[0,2],[2,2]])text(c,'DONG!',i,j,z,INK,'center','J');text(c,'DONG!',0,0,z,GOLD,'center','J');c.restore();c.globalAlpha=1;}
  if(this.say)this.call(c,t);
  this.strip(c,t);this.fin.draw(c);};
 /* the one golden light of Stillwater, over everything in the room */
 g.dusk=function(c){const v=this.rt.vw,x=-Math.ceil(v.l)-1,w=Math.ceil(v.W)+3;c.globalCompositeOperation='multiply';R(c,x,0,w,this.sy,this.on.window?'#ffe2b4':'#ffd6a0');c.globalCompositeOperation='source-over';};
 g.allLines=function(){const o=DAY.concat(BED.slice(1)),l=o.map(q=>[V,q.s]);o.forEach(q=>{if(q.nay)l.push([HOST,q.nay]);});Object.values(FIRST).forEach(s=>l.push([HOST,s]));[LINES.hi,LINES.crash,LINES.end].concat(LINES.more,LINES.ok).forEach(s=>l.push([HOST,s]));[LINES.again,LINES.come].forEach(s=>l.push([V,s]));return l;};
 return g;
});
})();
