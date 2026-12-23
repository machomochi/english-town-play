/* EnglishTown mini-game: Set the Clock (August, Mr Song's clock shop on Clock Square). Built 22 December 2026 as turning the hands.
   Every place in town has its own clock on Mr Song's wall, and they have all wandered off. One lights up, comes down to the bench
   big, and he says: "The school clock, please. Half past two." She drags the long hand, then the short hand, and presses the brass
   button.
     - Tested: the time. half, quarter, past, to, o'clock, the hours, and from level 3 five, ten and twenty. Wrong: he reads out what
       she set ("That says half past six."), a heart, once a question; then the time is written on the tag under the clock.
     - The short hand has to stand between the numbers when it should: flat on the two for half past two is a nudge, never a heart
       ("Move the short hand on a little."); the two hands mixed up is a slip too.
     - From level 2 the later clocks run while she works: a red hand goes round and the minute creeps on, so a slow answer has to be
       put right again.
     - Time up: the hands swing home by themselves.
     - The cuckoo comes out in the middle of it. At the end every clock on the wall swings to seven, Stillwater's hour, and they strike together.
   Levels: 1 o'clock and half past, the time written under the clock; 2 quarter past and quarter to, written in the first half;
   3 any five minutes, only heard, sometimes the other way round ("eight forty"). Near times come one after the other: ten past four,
   then ten to four.
   A line is two short recordings in a row: whose clock, and the time. Pictures: tools/draft/stillwater/setclock.py.
   Parts of this file: words and lines, the round, the questions, her finger, a turn, the end, the hands, drawing.
   Needs minigames.js, parts.js, stage.js and timekit.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage||!MiniGames.time)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,TM=MiniGames.time,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,INK,GOLD}=P;

/* ---------------- words and lines ---------------- */
const V='song',HRS=['one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'];
/* the six clocks. x, y: the middle of the dial on the painting (640x360); r its dial; hands: which pair of hands; pend: a pendulum under it */
const CL=[
 {id:'school',of:'school',x:178,y:146,hands:'blue'},{id:'station',of:'station',x:246,y:140,hands:'black'},{id:'tea',of:'tea house',x:212,y:216,hands:'blue'},
 {id:'boat',of:'boat',x:541,y:142,hands:'cream'},{id:'post',of:'post office',x:604,y:166,hands:'bone'},{id:'dress',of:'dress shop',x:546,y:216,hands:'gold'}];
const LEAD=CL.map(k=>'The '+k.of+' clock, please.'),up1=s=>s[0].toUpperCase()+s.slice(1);
const THAT='That says',SAY={intro:'Every place in this town has a clock here, and they are all wrong.',more:'Almost. Move the short hand on a little.',back:'Almost. Move the short hand back a little.',
 swap:'The long hand is for the minutes, my dear.',run:'It ran on a little. Move the long hand back.',no:'Not quite. Listen once more.',late:'Look, like this.',again:'Oh dear, this one is wrong again.',bird:'Not now, little bird!',
 fin:'Listen to that, my dear! Every clock is right again.'};
const GOOD=['Perfect!',"That's right.",'Very good.','Lovely work.'];
/* the times he can ask for: each one recording. h is the hour the clock is in: twenty to nine is 8:40 */
/* not every hour has every minute, to keep the recordings few: the hour he says is one of these, for past and for to alike */
const QHRS=[1,2,3,4,6,7,9,10],THRS=[3,4,6,8,9],FIVES={5:[2,5,9],25:[3,6],35:[5,8],55:[2,6,8]},DIG=[[8,40],[4,10],[3,50],[7,20],[6,5],[9,25],[2,45],[10,15],[5,30],[4,45]];
const TIMES=[];for(let h=1;h<=12;h++)for(const m of[0,30,15,45,10,20,40,50,5,25,35,55]){const w=m>30?h%12+1:h;if(m%30===0||(m%15===0?QHRS.indexOf(w)>=0:m%10===0?THRS.indexOf(w)>=0:FIVES[m].indexOf(h)>=0))TIMES.push({h,m});}DIG.forEach(d=>TIMES.push({h:d[0],m:d[1],dig:true}));
const say=q=>TM.say(q.h,q.m,q.dig?{way:'digits'}:null)+'.',known=(h,m)=>TIMES.some(t=>!t.dig&&t.h===h&&t.m===m);
const kindOf=q=>q.dig?'dig':q.m===0?'oclock':q.m===30?'half':q.m===15?'qpast':q.m===45?'qto':q.m<30?'past':'to';
const hourWord=q=>HRS[(!q.dig&&q.m>30?q.h:q.h-1)%12];
const MIN={5:'five',10:'ten',20:'twenty',25:'twenty',35:'twenty',40:'twenty',50:'ten',55:'five'};
/* the words of a time, the most telling one first */
const wordsOf=q=>{const k=kindOf(q),h=hourWord(q);return k==='oclock'?['oclock',h]:k==='half'?['half',h]:k==='qpast'?['quarter','past',h]:k==='qto'?['quarter',h]:k==='past'?['past',MIN[q.m],h]:k==='to'?[MIN[q.m],h]:[h,'minute'];};
const CORE=[null,['oclock','half'],['quarter','past','half'],['past','quarter','twenty','ten','five','half']],MIX=[null,{oclock:0,half:0.5},{qpast:1,qto:1.1,half:0.2,oclock:-1.4},{past:1,to:1.4,dig:1,qpast:-0.2,qto:0.1,half:-0.6}];
const wrap=(a,n)=>{a=((a%n)+n)%n;return a>n/2?a-n:a;},ease=k=>k*k*(3-2*k);
const A='assets/world/sw-setclock-',BACK=A+'back.png',BENCH=A+'bench.png',WALL=A+'wall.png',bigPic=(i,z)=>A+'big-'+CL[i].id+'-'+z+'.png';
/* the big clock in two sizes: ro the whole round, rd the enamel, c the middle of its picture, foot what stands under the round */
const SZ={a:{ro:106,rd:84,w:236,h:228,cx:118,cy:110},b:{ro:124,rd:99,w:272,h:264,cx:136,cy:128}};
const CELL={w:72,h:112,cx:36,cy:44,r:16}; /* a clock on the wall: one cell of the sheet */

MiniGames.titles.setclock='Set the Clock';
MiniGames.register('setclock',function(){
 const g={rulebook:true,controls:'tap',outro:true,view:{minH:288},voice:V,capX:380,clock:[0,30,29,28],cfg:{warm:2,rush:3},minWords:5,maxWords:12,title:'SET THE CLOCK',
  card:{face:TM.who.song.face,host:'Mr Song',goal:'Listen, then turn the hands to the right time.'}};
 g.wordOf=function(id){return (this.rt&&this.rt.words.find(w=>w.id===id))||Object.assign({},S.word(id)||{id,t:id==='oclock'?"o'clock":id},{draw:S.hearIcon});};
 g.makeWords=function(list,ctx,opts){
  const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1)),core=CORE[lv],ok={};core.concat(HRS).forEach(i=>ok[i]=1);if(lv===2)ok.oclock=1;
  const ws=S.take(core.concat(shuffle(HRS.slice()).slice(0,4)),ctx,{only:w=>!!ok[w.id],n:core.length+4,month:8});
  core.forEach(id=>{if(!ws.some(w=>w.id===id))ws.push(this.wordOf(id));});
  this.turnsN=[0,8,8,9][lv];this.cfg={warm:2,rush:this.turnsN-3-Math.min(2,ws.filter(w=>w.isNew).length)};return ws;};
 g.init=function(rt){
  this.rt=rt;this.fin=new S.Finger(this);S.preload([BACK,BENCH,WALL,TM.who.song.face].concat(S.hostPics('sw-song')));CL.forEach((k,i)=>['a','b'].forEach(z=>pic(bigPic(i,z))));
  /* every clock tells its own wrong time */
  const hs=shuffle([1,2,4,5,8,10]);this.cl=CL.map((k,i)=>({i,h:hs[i],m:(7+i*11+Math.floor(Math.random()*3)*20)%60,uses:0,ph:Math.random()*6,ring:0,wob:0}));this.cl.forEach(k=>{k.h=k.h%12+k.m/60;});
  this.big=null;this.q=null;this.prev=null;this.asked={};this.turns=0;this.last=-1;this.hold=null;this.reply=null;this.nod=0;this.press=0;this.beat=0;this.pace=1;this.bird=null;this.birds=0;this.birdSaid=false;this.freeNudge=true;this.act=0;this.kinds={};this.arrow=null;this.wide=null;this.keyH=null;this.motes=[];this.light=0;
  for(let i=0;i<16;i++)this.motes.push({x:Math.random()*330,y:60+Math.random()*200,v:2+Math.random()*4,p:Math.random()*6});
  const first=rt.round===1&&!(rt.gsave&&rt.gsave.n>5);this.st='in';this.stT=0.8;if(first){this.answer(SAY.intro,4.5);this.introT=0.5;}this.onView(rt.vw);};
 g.onView=function(v){
  const H=v.H-v.bot;this.cut=S.shift(this.rt,70);this.bl=Math.round(H-(H<330?30:H<420?36:52));const room=this.bl-39-v.top;this.z=room>=SZ.b.ro*2+4?'b':'a';const z=SZ[this.z];
  this.cx=397;this.cy=this.bl-z.ro+(this.z==='a'&&room<z.ro*2+2?2:-3);this.ok={x:548,y:this.bl-62,w:72,h:62};this.sx=62;
  if(this.fin)this.fin.stop();this.hold=null;this.hc=null;};

 /* ================= the questions ================= */
 g.list=function(){const mix=MIX[this.level];return TIMES.filter(q=>mix[kindOf(q)]!=null);};
 /* two times that are easy to mix up: the same number said, past against to; or half past against o'clock and the next hour */
 const near=(a,b)=>{const ka=kindOf(a),kb=kindOf(b),same=hourWord(a)===hourWord(b);if(ka===kb)return ka==='half'&&Math.abs(wrap(a.h-b.h,12))===1;
  return same&&(ka==='oclock'&&kb==='half'||ka==='half'&&kb==='oclock'||ka==='qpast'&&kb==='qto'||ka==='qto'&&kb==='qpast'||(ka==='past'&&kb==='to'||ka==='to'&&kb==='past')&&MIN[a.m]===MIN[b.m]);};
 g.nextQ=function(phase,word){
  const mix=MIX[this.level],lv=this.level,pv=this.prev,wantNear=pv&&this.turns%2===1&&phase!=='show';
  const score=q=>{const k=kindOf(q),ws=wordsOf(q);let v=Math.random()*1.1+mix[k]-(this.kinds[k]||0)*0.45-(this.asked[say(q)]?6:0);
   if(word&&ws.indexOf(word)>=0)v+=phase==='again'?20:1.6;if(wantNear&&near(pv,q))v+=4;if(pv&&pv.h===q.h&&pv.m===q.m)v-=30;
   if(phase==='show')v+=(lv===1&&k==='half'&&q.h===2||lv===2&&k==='qto'&&q.h===3||lv===3&&k==='to'&&q.m===40&&q.h===8)?40:0;if(phase==='warm'&&(k==='dig'||q.m===25||q.m===35))v-=2;return v;};
  return Object.assign({},this.list().map(q=>[score(q),q]).sort((a,b)=>b[0]-a[0])[0][1]);};
 /* which clock comes down: the one that has waited longest, the easy faces first */
 g.nextClock=function(){const o=this.cl.filter(k=>k.i!==this.last),mn=Math.min(...o.map(k=>k.uses)),c=o.filter(k=>k.uses===mn);if(this.level===1){const e=c.filter(k=>k.i!==3&&k.i!==4);if(e.length)return pick(e);}return pick(c);};
 const far=(k,q)=>Math.abs(wrap(k.m-q.m,60))>=9&&Math.abs(wrap(k.h-(q.h+q.m/60),12))>=1.2;
 g.ask=function(){
  const rt=this.rt,d=rt.dir;if(!d.q.length&&d.finale){rt.nextTurn();this.finish();return;}
  const top=d.q[0],phase=top?top.phase:'finale';let want=top?top.word.id:null;if(!top){let n=0;for(const id in d.miss)if(d.miss[id]>n){n=d.miss[id];want=id;}}
  const q=this.nextQ(phase,want);q.words=wordsOf(q);q.kind=kindOf(q);const main=want&&q.words.indexOf(want)>=0?want:q.words[0];
  if(top)top.word=this.wordOf(main);else{d.finale=true;d.q.push({word:this.wordOf(main),phase:'finale',pic:false,text:false,special:true});}
  const t=rt.nextTurn();if(!t)return;this.q=q;const k=this.nextClock();q.i=k.i;this.last=k.i;
  this.prev=q;this.asked[say(q)]=1;this.kinds[q.kind]=(this.kinds[q.kind]||0)+1;if(!t.demo)this.turns++;
  let first=null;if(k.uses>0||!far(k,q)){let m,h,n=0;do{m=Math.floor(Math.random()*60);h=Math.random()*12;h=Math.floor(h)+m/60;}while(!far({h,m},q)&&++n<60);k.wh={h0:k.h,m0:k.m,h1:h,m1:m,t:0};if(k.uses>0&&!this.saidAgain&&!t.demo){this.saidAgain=true;first=SAY.again;}k.right=false;}
  k.uses++;q.run=!t.demo&&this.level>1&&rt.progress()>=(this.level===2?0.45:0.2);
  this.help=false;this.glow=false;this.wrongs=0;this.reply=null;this.act=0;this.keyH=null;this.arrow=null;this.birdAt=!t.demo&&(this.turns===3||this.turns===7)?0.9:null;
  this.st='lit';this.stT=k.wh?0.95:0.6;k.wob=0.5;Sound.tone(1320,0.3,'sine',0.05);Sound.tone(1760,0.4,'sine',0.04,null,0.1);this.tell(first);};
 g.tell=function(first,slow){const q=this.q,rt=this.rt,ps=[[V,LEAD[q.i]],[V,say(q)]];S.speak(rt,(first?[].concat(first).map(s=>[V,s]):[]).concat(ps),slow||rt.turn&&rt.turn.slow||rt.dir.slow);};
 g.answer=function(s,t){this.reply={s,t:t||1.8};this.nod=0.3;};

 /* what she set: ok, slip (time and the coin) or bad (a heart, and what the clock says now) */
 g.judge=function(){
  const q=this.q,b=this.big,f=q.m/60,H=q.h%12,dm=wrap(b.m-q.m,60),dh=wrap(b.h-(H+f),12),okM=Math.abs(dm)<=1.6;
  if(okM&&Math.abs(dh)<=(b.key?0.3:0.22))return {k:'ok'};
  if(okM&&Math.abs(dh)<=0.55)return {k:'slip',nudge:dh<0?1:-1,say:dh<0?SAY.more:SAY.back};
  if(b.ran>=2&&dm>0&&dm<=b.ran+1.6&&Math.abs(dh)<=0.55)return {k:'slip',say:SAY.run,mback:1};
  if(Math.abs(wrap(b.h*5-q.m,60))<=3.5&&Math.abs(wrap(b.m/5-(H+f),12))<=0.7)return {k:'slip',say:SAY.swap};
  const m=Math.round(b.m/5)*5%60,h=((Math.round(b.h-m/60)%12)+12)%12||12;return {k:'bad',word:okM?hourWord(q):q.words[0],h,m,text:TM.say(h,m)+'.'};};

 /* ================= her finger ================= */
 g.live=function(){const t=this.rt.turn;return this.st==='ask'&&!!t&&!t.done&&!this.rt.ending;};
 const snapM=v=>{const n=Math.round(v/5)*5;return (Math.abs(v-n)<=1.7?n:Math.round(v))%60;},snapH=v=>Math.round(v*4)/4%12;
 g.onOk=function(x,y){const b=this.ok;return x>=b.x-8&&x<=b.x+b.w+12&&y>=b.y-8&&y<=b.y+b.h+30;};
 g.onDown=function(x,y){
  if(!this.live())return false;if(this.onOk(x,y)){this.hold={m:'ok',x,y};this.press=1;Sound.tone(210,0.05,'square',0.05,150);return true;}
  const z=SZ[this.z],d=Math.hypot(x-this.cx,y-this.cy),b=this.big;if(d>z.ro+12)return false;if(d<9)return true;
  const k=TM.turns(x,y,this.cx,this.cy),am=Math.abs(wrap(k-b.m/60,1)),ah=Math.abs(wrap(k-b.h/12,1)),hl=z.rd*0.54;
  /* outside the short hand's reach it is the long one; inside, the nearer of the two */
  let w=d>hl+12?'m':ah<=am+0.015||am>0.14?'h':'m';if(w==='m'&&d<hl+24&&ah<0.045&&am>0.1)w='h';
  this.hold={m:'drag',w,k,x,y,c:null};this.keyH=null;this.arrow=null;b.key=false;Sound.tone(420,0.05,'triangle',0.06,560);this.turnTo(k);return true;};
 g.turnTo=function(k){const h=this.hold;h.k=k;const v=h.w==='m'?snapM(k*60):snapH(k*12);if(h.c!==v){if(h.c!=null){const five=h.w==='h'?v%1===0:v%5===0;Sound.tone(five?940:620,0.025,'square',five?0.03:0.016);}h.c=v;}};
 g.onMove=function(x,y){const h=this.hold;if(!h||!this.live())return;h.x=x;h.y=y;if(h.m==='ok'){this.press=this.onOk(x,y)?1:0;return;}if(Math.hypot(x-this.cx,y-this.cy)>9)this.turnTo(TM.turns(x,y,this.cx,this.cy));};
 g.onUp=function(x,y,cancel){
  const h=this.hold,b=this.big;this.hold=null;if(!h){return;}if(h.m==='ok'){if(!cancel&&this.live()&&this.press)this.lock();return;}
  if(!b)return;this.put(h.w,h.c);if(!cancel)Sound.tone(300,0.06,'triangle',0.09,190);};
 g.put=function(w,v){const b=this.big;if(w==='m'){b.m=v;b.tm=true;b.ran=0;}else{b.h=v;b.th=true;}};
 /* the brass button */
 g.lock=function(){
  const rt=this.rt,q=this.q,b=this.big,t=rt.turn;this.keyH=null;Sound.tone(130,0.09,'square',0.07,90);Sound.tone(1900,0.05,'triangle',0.05,1200,0.03);
  if(!b.tm&&!b.th){Sound.boing();b.shake=0.35;return;} /* nothing moved yet */
  const j=this.judge(),x=this.cx,y=this.cy;
  if(j.k==='ok'){this.right();return;}
  b.shake=0.4;
  if(j.k==='slip'){if(this.freeNudge&&j.nudge)this.freeNudge=false;else rt.slip();rt.lockT=0.35;Sound.boing();this.arrow=j.nudge?{w:'h',d:j.nudge,t:3}:j.mback?{w:'m',d:-1,t:3}:{w:'m',d:0,t:2.4};this.answer(j.say,2.6);S.speak(rt,[[V,j.say]]);return;}
  this.wrongs++;rt.fxWrong(x,y+30);
  /* the word that is marked is the one she got wrong */
  if(!t.missed&&!t.demo){if(j.word!==t.word.id){if(q.words.indexOf(t.word.id)>=0)rt.test(t.word.id,true);t.word=this.wordOf(j.word);if(!rt.dir.met.some(m=>m.id===j.word))rt.dir.met.push(t.word);}rt.markMiss(t);}
  this.help=true;if(this.wrongs>1)this.glow=true;this.answer(THAT+' '+j.text,2.4);b.tm=b.th=true;
  if(!rt.failed){if(known(j.h,j.m))S.speak(rt,[[V,THAT],[V,j.text],[V,LEAD[q.i]],[V,say(q)]]);else this.tell(SAY.no);}};
 g.right=function(){
  const rt=this.rt,q=this.q,b=this.big,t=rt.turn,k=this.cl[q.i];b.h=q.h%12+q.m/60;b.m=q.m;b.gleam=0.9;k.right=true;
  if(!t.missed&&!t.hint&&!t.demo)q.words.forEach(w=>{if(S.word(w))rt.test(w,true);});
  rt.fxRight(this.cx,this.cy+30);rt.endTurn(t);[0,0.16].forEach((d,i)=>{Sound.tone(i?784:1046,0.9,'sine',0.07,null,d);Sound.tone(i?1568:2093,0.5,'sine',0.025,null,d);});
  for(let i=0;i<10;i++){const p=TM.tip(this.cx,this.cy,SZ[this.z].ro-6,i/10);rt.parts.push(new P.FX.Px(p[0],p[1],(p[0]-this.cx)*0.5,(p[1]-this.cy)*0.5-20,0.35,i%2?'#ffe08a':'#fff6d8'));}
  const s=pick(GOOD);this.answer(s,1.3);S.speak(rt,[[V,s]]);this.st='ok';this.stT=1.15/Math.max(0.8,rt.speed());};
 g.onTimeUp=function(turn){
  this.hold=null;this.keyH=null;this.arrow=null;if(this.fin.busy())this.fin.p=null;this.fin.down=false;const q=this.q,b=this.big||(this.big={i:q.i,k:1,h:this.cl[q.i].h,m:this.cl[q.i].m,ran:0});
  b.swing={h0:b.h,m0:b.m,h1:q.h%12+q.m/60,m1:q.m,t:0};this.help=true;this.cl[q.i].right=true;this.answer(SAY.late,1.6);S.speak(this.rt,[[V,SAY.late],[V,LEAD[q.i]],[V,say(q)]]);this.rt.endTurn(turn);this.st='ok';this.stT=2.8;};
 g.onHear=function(){if(this.live()||this.st==='fly'||this.st==='lit'){this.reply=null;this.tell();this.nod=0.3;}};
 g.onHint=function(){const t=this.rt.turn;if(!this.live()||t.hint)return;this.rt.hint(t);this.help=true;this.glow=true;this.reply=null;this.tell(null,true);};
 g.onTap=function(x,y){
  if(y<40)return true;if(x<150&&y>this.bl-160||y>this.bl&&Math.abs(x-this.cx)<140){this.onHear();return true;}
  const k=this.cl.find(k=>Math.hypot(x-CL[k.i].x,y-CL[k.i].y+this.cut)<30&&!(this.big&&this.big.i===k.i));if(k){k.wob=0.5;Sound.tone(900+k.i*90,0.3,'sine',0.04);}return true;};
 /* keys: arrows choose a hand or the button, E takes it; then arrows go round the dial and E lets go */
 g.targets=function(){
  if(!this.live()||this.hold)return [];const z=SZ[this.z],b=this.big,box=(id,p,s)=>({id,x:p[0]-s/2,y:p[1]-s/2,w:s,h:s}),T=(r,k)=>TM.tip(this.cx,this.cy,r,k);
  if(this.keyH==='m'){const o=[];for(let i=0;i<12;i++)o.push(box('p:'+i*5,T(z.rd*0.78,i/12),28));return o;}
  if(this.keyH==='h'){const o=[];for(let i=0;i<24;i++)o.push(box('p:'+i/2,T(z.rd*0.78,i/24),26));return o;}
  return [box('m',T(z.rd*0.74,b.m/60),32),box('h',T(z.rd*0.4,b.h/12),30),{id:'ok',x:this.ok.x,y:this.ok.y,w:this.ok.w,h:this.ok.h}];};
 g.pick=function(id){
  if(!this.live())return;const b=this.big;if(id==='ok'){this.press=1;this.pressT=0.12;this.lock();return;}
  if(id==='m'||id==='h'){this.keyH=id;this.rt.selId='p:'+(id==='m'?Math.round(b.m/5)*5%60:Math.round(b.h*2)/2%12);Sound.tone(420,0.05,'triangle',0.06,560);return;}
  if(this.keyH&&id.slice(0,2)==='p:'){const w=this.keyH;this.put(w,+id.slice(2));b.key=true;this.keyH=null;this.arrow=null;this.rt.selId=w==='m'&&!b.th?'h':'ok';Sound.tone(300,0.06,'triangle',0.09,190);}};

 /* ================= a turn ================= */
 g.update=function(dt){
  const rt=this.rt,sp=Math.max(0.85,rt.speed()),b=this.big;this.pace+=(sp-this.pace)*Math.min(1,dt*0.8);this.beat+=dt*this.pace;
  if(this.nod>0)this.nod-=dt;if(this.stT>0)this.stT-=dt;if(this.reply){this.reply.t-=dt;if(this.reply.t<=0&&!(this.st==='in'&&rt.talkT>0))this.reply=null;}if(this.arrow&&(this.arrow.t-=dt)<=0)this.arrow=null;
  if(this.pressT>0)this.pressT-=dt;else if(!this.hold)this.press=0;
  for(const k of this.cl){if(k.wob>0)k.wob-=dt;if(k.ring>0)k.ring-=dt;const w=k.wh;if(w){w.t+=dt/0.85;const e=ease(Math.min(1,w.t));k.m=((w.m0+(wrap(w.m1-w.m0,60)+180)*e)%60+60)%60;k.h=((w.h0+(wrap(w.h1-w.h0,12)+12)*e)%12+12)%12;if(w.t>=1){k.m=w.m1;k.h=w.h1;k.wh=null;}}}
  for(const m of this.motes){m.p+=dt;m.y+=m.v*dt*0.6;m.x+=Math.sin(m.p)*dt*5;if(m.y>270){m.y=50;m.x=Math.random()*330;}}
  /* the tick of the shop: quicker as the round goes on */
  const tk=Math.floor(this.beat*1.6);if(tk!==this.tk){this.tk=tk;if(!rt.ending&&!(rt.talkT>0)&&this.st!=='in')Sound.tone(tk%2?1500:1180,0.02,'square',0.012);}
  if(b){if(b.shake>0)b.shake-=dt;if(b.gleam>0)b.gleam-=dt;
   const s=b.swing;if(s){s.t+=dt/1.1;const e=ease(Math.min(1,s.t));b.m=((s.m0+wrap(s.m1-s.m0,60)*e)%60+60)%60;b.h=((s.h0+wrap(s.h1-s.h0,12)*e)%12+12)%12;if(s.t>=1){b.m=s.m1;b.h=s.h1;b.swing=null;b.gleam=0.9;}}}
  const o=this.bird;if(o){o.t+=dt;if(!o.a&&o.t>0.25||o.a===1&&o.t>1.05){o.a=(o.a||0)+1;Sound.tone(o.a?880:880,0.16,'sine',0.09);Sound.tone(698,0.3,'sine',0.09,null,0.2);}if(o.t>2.1)this.bird=null;}
  if(this.st==='over'){this.end(dt);return;}if(rt.ending)return;
  if(this.st==='in'){if(this.introT>0&&(this.introT-=dt)<=0)S.speak(rt,[[V,SAY.intro]]);if(this.stT<=0&&!(this.introT>0)&&!(rt.talkT>0)){this.reply=null;this.st='gap';this.stT=0.2;}}
  else if(this.st==='gap'){if(this.stT<=0)this.ask();}
  else if(this.st==='lit'){if(this.stT<=0){const k=this.cl[this.q.i];this.big={i:k.i,k:0,h:k.h,m:k.m,ran:0,run:0};this.st='fly';Sound.tone(260,0.3,'triangle',0.06,620);}}
  else if(this.st==='fly'){b.k=Math.min(1,b.k+dt/0.45);if(b.k>=1){this.st='ask';Sound.tone(150,0.12,'triangle',0.12,90);}}
  else if(this.st==='ok'){if(this.stT<=0&&!(rt.talkT>0)&&!b.swing){const k=this.cl[b.i];k.h=b.h;k.m=b.m;this.st='home';Sound.tone(620,0.25,'triangle',0.05,260);}}
  else if(this.st==='home'){b.k-=dt/0.4;if(b.k<=0){const k=this.cl[b.i];k.wob=0.5;this.big=null;this.q=null;this.help=this.glow=false;this.st='gap';this.stT=0.22/sp;Sound.tone(190,0.08,'triangle',0.1,120);}}
  if(this.live()){
   /* a clock that runs: the red hand goes round, and then the minute moves on */
   if(this.q.run&&!(rt.talkT>0)&&!b.swing){b.run+=dt*sp/(this.level===3?6.4:8.5);if(b.run>=1){b.run-=1;if(!(this.hold&&this.hold.w==='m')){b.m=(b.m+1)%60;b.h=(b.h+1/60)%12;b.ran++;Sound.tone(880,0.04,'square',0.04);}}}
   if(this.birdAt!=null&&!(rt.talkT>0)&&!this.hold&&(this.birdAt-=dt)<=0){this.birdAt=null;if(b.i!==4){this.bird={t:0};if(!this.birdSaid){this.birdSaid=true;this.answer(SAY.bird,1.8);S.speak(rt,[[V,SAY.bird]]);}}}}
  this.auto(dt);this.fin.step(dt);};
 /* the example and the checks: the same turns she makes */
 g.auto=function(dt){
  const rt=this.rt,f=this.fin,t=rt.turn;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.talkT>0||rt.lockT>0)return;
  this.act+=dt;if(this.act<(t.demo?0.6:0.3))return;this.act=0;const q=this.q,b=this.big,z=SZ[this.z];let to=q;
  if(rt.auto&&rt.err&&!t.demo){if(!t.bot)t.bot=Math.random()<rt.err?this.slipOf():1;if(t.bot!==1){if(t.missed)t.bot=1;else to=t.bot;}}
  const v=t.demo?190:380,go=(w,a,c)=>{const n=w==='m'?60:12,r=w==='m'?z.rd*0.72:z.rd*0.44,d=wrap(c-a,n)/n,st=Math.max(2,Math.ceil(Math.abs(d)*20)),ps=[];for(let i=0;i<=st;i++){const p=TM.tip(this.cx,this.cy,r,a/n+d*i/st);ps.push([p[0],p[1],i===0?0.15:i===st?(t.demo?0.35:0.14):0]);}f.x=ps[0][0]-18;f.y=ps[0][1]+24;f.go(ps,null,v);};
  const hh=to.h%12+to.m/60;if(Math.abs(wrap(b.m-to.m,60))>1.2){go('m',b.m,to.m);return;}if(Math.abs(wrap(b.h-hh,12))>0.2){go('h',b.h,Math.round(hh*4)/4);return;}
  const o=this.ok;f.x=o.x+o.w/2-20;f.y=o.y+44;f.go([[o.x+o.w/2,o.y+18,0.2]],null,v);};
 /* a mistake she could make */
 g.slipOf=function(){const q=this.q,o=this.list().filter(x=>near(q,x)&&!x.dig);return o.length?pick(o):{h:q.h%12+1,m:q.m};};

 /* ================= the end: they all strike together ================= */
 g.finish=function(){this.st='over';this.q=null;this.big=null;this.hold=null;this.reply=null;this.ot=0;this.oi=0;this.od=false;this.birdAt=null;};
 g.end=function(dt){
  const rt=this.rt;this.ot+=dt;this.light=Math.min(1,this.light+dt*0.8);
  while(this.oi<6&&this.ot>0.35+this.oi*0.24){const k=this.cl[this.oi],p=CL[this.oi];k.wob=0.6;k.ring=1.6;k.wh={h0:k.h,m0:k.m,h1:7,m1:0,t:0};const f=[523,587,659,784,880,1046][this.oi];Sound.tone(f,1.1,'sine',0.07);Sound.tone(f*2,0.6,'sine',0.025);for(let i=0;i<6;i++)rt.parts.push(new P.FX.Px(p.x,p.y-this.cut,(Math.random()-0.5)*80,-30-Math.random()*50,0.4,i%2?'#ffe08a':'#fff'));this.oi++;}
  if(this.ot>1.9&&!this.od){this.od=true;this.bird={t:0};this.answer(SAY.fin,6);S.speak(rt,[[V,SAY.fin]]);}
  if(this.ot>3.6&&this.od&&!(rt.talkT>0)&&!this.oe){this.oe=true;rt.endRound();}};

 /* ================= the hands ================= */
 /* a hand is a list of [how far out (0 to 1 of the dial), half its width] and a ring to look through; three metals */
 const LONG=[[-0.2,2.6],[-0.13,3.4],[-0.06,1.6],[0,2.6],[0.5,2.1],[0.6,1.7],[0.63,3.2],[0.69,4.6],[0.75,3.4],[0.8,1.7],[0.86,0.8]],SHORT=[[-0.14,2.8],[-0.05,1.8],[0,3],[0.27,2.4],[0.3,3.6],[0.36,6.4],[0.42,7],[0.47,5],[0.51,2.4],[0.56,0.9]];
 const METAL={blue:['#16203f','#2b4486','#5f8fd8','#b9dcff'],black:['#160f10','#2f2629','#5a4c4c','#a59387'],cream:['#3a2712','#c9a264','#f6e2ae','#fffbe6'],bone:['#1f100a','#d3b582','#f3dfb4','#fffbe8'],gold:['#4a240c','#b5721f','#eebc4a','#fff0a8']};
 const wAt=(a,u)=>{if(u<a[0][0]||u>a[a.length-1][0])return -1;for(let i=1;i<a.length;i++)if(u<=a[i][0]){const p=a[i-1],q=a[i];return p[1]+(q[1]-p[1])*(u-p[0])/(q[0]-p[0]||1);}return -1;};
 /* whole art pixels at any angle, lit from the upper left, with its shadow on the enamel; kept until the hand moves */
 function rasterHand(o,shape,hole,k,rd,met,held){
  const n=o.cv?o.cv.width:0,N=rd*2+13,mid=rd+6,key=Math.round(k*1440)+'|'+rd+'|'+met+'|'+held;if(o.key===key)return;if(!o.cv||n!==N){o.cv=document.createElement('canvas');o.cv.width=o.cv.height=N;}o.key=key;
  const c=o.cv.getContext('2d'),im=c.createImageData(N,N),D=im.data,a=k*6.283185,sx=Math.sin(a),sy=-Math.cos(a),ax=Math.cos(a),ay=Math.sin(a),len=shape[shape.length-1][0]*rd,back=-shape[0][0]*rd,rgb=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),M=METAL[met].map(rgb),glow=[255,214,74];
  const x0=Math.floor(Math.min(-sx*back,sx*len))-10,x1=Math.ceil(Math.max(-sx*back,sx*len))+10,y0=Math.floor(Math.min(-sy*back,sy*len))-10,y1=Math.ceil(Math.max(-sy*back,sy*len))+10,put=(x,y,p,al)=>{x+=mid;y+=mid;if(x<0||y<0||x>=N||y>=N)return;const i=(y*N+x)*4;D[i]=p[0];D[i+1]=p[1];D[i+2]=p[2];D[i+3]=al;};
  const at=(x,y)=>{const u=(x*sx+y*sy)/rd,w=wAt(shape,u);if(w<0)return -1;const s=x*ax+y*ay,q=w-Math.abs(s);if(q<0)return -1;if(hole){const h=hole[1]-Math.hypot(s,(u-hole[0])*rd);if(h>0)return -1;}return q;};
  const lit=-(ax+ay);/* the light on the right-hand facet */
  for(let pass=0;pass<3;pass++)for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
   if(pass===0){if(at(x-2,y-3)>=0)put(x,y,[44,22,8],74);continue;}
   if(pass===1){if(held&&at(x,y)<0){let nr=false;for(let j=-2;j<=2&&!nr;j++)for(let i=-2;i<=2;i++)if(i*i+j*j<6&&at(x+i,y+j)>=0){nr=true;break;}if(nr)put(x,y,glow,255);}continue;}
   if(at(x,y)<0)continue;const edge=at(x-1,y)<0||at(x+1,y)<0||at(x,y-1)<0||at(x,y+1)<0;if(edge){put(x,y,M[0],255);continue;}
   const s=x*ax+y*ay,f=(s>=0?1:-1)*lit;put(x,y,Math.abs(s)<0.55?M[3]:f>0.25?M[2]:f>-0.25?M[2]:M[1],255);}
  c.putImageData(im,0,0);}
 g.hands=function(c,x,y,rd,h,m,met,sec,held){
  const o=this.hc||(this.hc={h:{},m:{}});rasterHand(o.h,SHORT,[0.4,2.6],h/12,rd,met,held==='h');rasterHand(o.m,LONG,[0.69,1.7],m/60,rd,met,held==='m');
  const M=rd+6,M4=METAL[met];c.drawImage(o.h.cv,x-M,y-M);c.drawImage(o.m.cv,x-M,y-M);
  if(sec!=null){const p=TM.tip(0,0,1,sec);for(let i=-16;i<rd*0.88;i+=0.5)R(c,x+Math.round(p[0]*i),y+Math.round(p[1]*i),1,1,i<-9?'#8e2419':'#d8402f');}
  TM.disc(c,x,y,5,M4[0]);TM.disc(c,x,y,4,'#c98a2e');TM.disc(c,x-1,y-1,2.4,'#ffe08a');R(c,x-2,y-2,1,1,'#fffbe0');};
 /* a small clock's hands */
 const line=(c,x,y,k,r,w,f)=>{const p=TM.tip(0,0,1,k);c.fillStyle=f;for(let i=0;i<=r;i+=0.5)c.fillRect(Math.round(x+p[0]*i-w/2),Math.round(y+p[1]*i-w/2),w,w);};
 const small=(c,x,y,r,h,m,f)=>{line(c,x,y,h/12,r*0.5,2,f);line(c,x,y,m/60,r*0.82,r>13?2:1,f);R(c,x-1,y-1,2,2,'#e8b64a');};

 /* ================= drawing ================= */
 const BGC=[],PEND=[];
 g.wallClock=function(c,k,t){
  const p=CL[k.i],x=p.x,y=p.y-this.cut,im=pic(WALL),lit=this.st==='lit'&&this.q&&this.q.i===k.i,out=this.big&&this.big.i===k.i;
  if(out){R(c,x-1,y-24,2,5,INK);R(c,x-2,y-20,5,2,'#d99a3c');return;}
  if(lit||k.ring>0){const a=lit?0.5+0.3*Math.sin(t*9):Math.min(1,k.ring)*0.6;c.globalAlpha=a*0.55;TM.disc(c,x,y,37,'#ffe28a');c.globalAlpha=a;TM.disc(c,x,y,31,'#ffefb0');c.globalAlpha=1;}
  c.save();if(k.wob>0){c.translate(x,y-24);c.rotate(Math.sin(k.wob*30)*0.07*Math.min(1,k.wob*3));c.translate(-x,-y+24);}
  if(im){const sw=Math.sin(this.beat*2.2+(this.st==='over'?0:k.ph));c.drawImage(im,k.i*CELL.w,0,CELL.w,CELL.h,x-CELL.cx,y-CELL.cy,CELL.w,CELL.h);
   if(k.i===0||k.i===2||k.i===4){const yy=y+(k.i===4?25:20),n=k.i===4?24:k.i===2?26:13,q=Math.round(sw*(k.i===0?3:6));for(let i=0;i<n;i++)R(c,Math.round(x+q*i/n),yy+i,1,1,'#7d4d18');TM.disc(c,x+q,yy+n+2,k.i===0?4:5,'#4a240c');TM.disc(c,x+q,yy+n+2,k.i===0?3:4,'#d99a3c');R(c,x+q-2,yy+n,2,2,'#ffe9a0');}
   small(c,x,y,CELL.r,k.h,k.m,k.i===3||k.i===4?'#f8e6bd':k.i===5?'#7a3a14':'#231a2e');}
  else TM.face(c,x,y,24,Math.floor(k.h),k.m,{nums:false});
  c.restore();};
 /* the cuckoo in its little door */
 const BIRD=['...kkk....','..kbbbk...','.kbwkbbk..','oobbbbbkkk','.kbbbbbbbk','..kbyybbk.','...kkkkk..'],BC={k:'#23100a',b:'#3f86b8',w:'#fff',o:'#f0a030',y:'#f7dc9a'};
 g.cuckoo=function(c){const o=this.bird;if(!o||this.big&&this.big.i===4)return;const p=CL[4],y=p.y-this.cut-32,e=Math.min(1,o.t/0.2,(2.1-o.t)/0.2),q=Math.round(e*11),hop=(o.t>0.25&&o.t<0.6||o.t>1.05&&o.t<1.4)?-2:0;
  R(c,p.x-6,y-5,12,12,'#1a0c05');R(c,p.x-8-Math.round(e*4),y-5,Math.max(2,Math.round(e*5)),12,'#8a4a22');for(let i=0;i<q;i++)R(c,p.x+4-i,y+3,1,2,'#8f6a3a');BIRD.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]!=='.')R(c,p.x-2-q+i*1.5,y-6+j*1.5+hop,1.5,1.5,BC[r[i]]);});};
 g.bigClock=function(c,t){
  const b=this.big;if(!b)return;const z=SZ[this.z],p=CL[b.i],im=pic(bigPic(b.i,this.z)),met=p.hands,h=this.hold;
  if(b.k<1){const e=ease(Math.max(0,b.k)),s=CELL.r/z.rd*(1-e)+e,x=p.x+(this.cx-p.x)*e,y=p.y-this.cut+(this.cy-p.y+this.cut)*e-Math.sin(e*3.14)*18;c.save();c.translate(x,y);c.scale(s,s);c.translate(-this.cx,-this.cy);this.dial(c,b,im,z,met,null);c.restore();return;}
  const sh=b.shake>0?Math.round(Math.sin(b.shake*55)*3*Math.min(1,b.shake*4)):0;c.save();c.translate(sh,0);this.dial(c,b,im,z,met,h&&h.m==='drag'?h:null,t);c.restore();
  if(h&&h.m==='drag'&&S.holdY()>0)this.lens(c,b,im,z,met,h);};
 /* the clock itself; q: the hand she holds */
 g.dial=function(c,b,im,z,met,q,t){
  const x=this.cx,y=this.cy;if(im)c.drawImage(im,x-z.cx,y-z.cy);else TM.disc(c,x,y,z.ro,'#b9763f'),TM.disc(c,x,y,z.rd,'#fff6e0');
  let h=b.h,m=b.m;if(q){if(q.w==='m'){const v=q.k*60,n=Math.round(v/5)*5;m=Math.abs(v-n)<=1.7?n+(v-n)*0.35:v;}else{const v=q.k*12,n=Math.round(v*4)/4;h=n+(v-n)*0.4;}}
  if(this.glow&&this.q&&t!=null&&!b.swing){const Q=this.q,a=0.35+0.3*Math.sin(t*6),gh=(k,r,w)=>{c.globalAlpha=a;line(c,x,y,k,r,w,'#f0a010');c.globalAlpha=1;};gh((Q.h%12+Q.m/60)/12,z.rd*0.56,13);gh(Q.m/60,z.rd*0.88,9);}
  this.hands(c,x,y,z.rd,h,m,met,this.q&&this.q.run&&this.st==='ask'?b.run:null,q?q.w:this.keyH);
  const A=this.arrow;if(A&&A.d&&t!=null){const k0=A.w==='h'?b.h/12:b.m/60,r=A.w==='h'?z.rd*0.62:z.rd*0.94,e=(t*1.4)%1;for(let i=0;i<7;i++){const p=TM.tip(x,y,r,k0+A.d*(0.012+i*0.011*(0.6+0.4*e)));TM.disc(c,p[0],p[1],3,INK);}for(let i=0;i<7;i++){const p=TM.tip(x,y,r,k0+A.d*(0.012+i*0.011*(0.6+0.4*e)));TM.disc(c,p[0],p[1],2,'#ff7a3c');}}
  if(b.gleam>0){const e=1-b.gleam/0.9;c.save();c.beginPath();c.arc(x,y,z.rd,0,7);c.clip();c.globalAlpha=0.5*Math.sin(e*3.14);c.fillStyle='#fffbe0';const g0=x-z.rd*1.6+e*z.rd*3.2;c.beginPath();c.moveTo(g0,y-z.rd);c.lineTo(g0+34,y-z.rd);c.lineTo(g0-20,y+z.rd);c.lineTo(g0-54,y+z.rd);c.fill();c.restore();}};
 /* his magnifying glass floats over her finger and shows where the hand points */
 g.lens=function(c,b,im,z,met,h){
  const r=30,k=h.w==='m'?h.k:h.k,f=TM.tip(this.cx,this.cy,z.rd*(h.w==='m'?0.8:0.66),k),top=40+this.rt.vw.top;let x=h.x,y=h.y-62;if(y<top+r+4){y=Math.max(top+r+4,h.y-8);x=h.x+(h.x<this.cx?-1:1)*66;}x=Math.round(x);y=Math.round(y);
  c.globalAlpha=0.3;TM.disc(c,x+2,y+5,r+4,'#1a0c05');c.globalAlpha=1;TM.disc(c,x,y,r+4,INK);TM.disc(c,x,y,r+3,'#a8651f');TM.disc(c,x-1,y-1,r+2,'#f0c060');TM.disc(c,x,y,r+0.5,INK);
  c.save();c.beginPath();c.arc(x,y,r-0.5,0,7);c.clip();c.translate(x,y);c.scale(2,2);c.translate(-Math.round(f[0]),-Math.round(f[1]));this.dial(c,b,im,z,met,h);c.restore();
  c.globalAlpha=0.35;for(let i=0;i<9;i++)R(c,x-19+i,y-12-i,3,2,'#fff');c.globalAlpha=1;};
 /* the brass button on its block of wood */
 g.button=function(c,t){
  const o=this.ok,x=o.x,y=this.bl-22,b=this.big,dn=this.press?5:0,go=this.live()&&b.tm&&b.th&&!this.hold,cx=x+o.w/2,a=go?0.5+0.5*Math.sin(t*6):0;
  c.globalAlpha=0.3;step(c,x+3,y+4,o.w,24,'#1a0c05');c.globalAlpha=1;
  if(go){c.globalAlpha=0.35+0.35*a;TM.disc(c,cx,y-12,27+a*3,'#ffe27a');c.globalAlpha=1;}
  /* the dome */
  const dy=y-1+dn;c.save();c.beginPath();c.rect(x-10,y-60,o.w+20,59);c.clip();TM.disc(c,cx,dy,23,INK);TM.disc(c,cx,dy,21.5,'#8a4d14');TM.disc(c,cx-1,dy-1,20,'#c98528');TM.disc(c,cx-3,dy-3,16.5,'#e8b144');TM.disc(c,cx-6,dy-7,10,'#f8d678');TM.disc(c,cx-8,dy-10,5,'#fff3b8');R(c,cx-11,dy-14,5,2,'#ffffff');c.restore();
  R(c,x+8,y-6,o.w-16,6,INK);R(c,x+9,y-5,o.w-18,4,'#d99a3c');R(c,x+9,y-5,o.w-18,1,'#ffe08a');
  step(c,x,y-1,o.w,25,INK);step(c,x+1.5,y+0.5,o.w-3,22,'#8a4f28');R(c,x+3,y+1,o.w-6,1.5,'#c98a4d');R(c,x+3,y+19,o.w-6,2,'#5a2f16');
  step(c,x+9,y+3,o.w-18,16,'#4a2a10');step(c,x+10,y+4,o.w-20,14,go&&a>0.5?'#ffe9a0':'#efc566');text(c,'Done',cx,y+11.5,14,INK,'center');};
 g.draw=function(c,t){
  const rt=this.rt,v=rt.vw,l=-v.l,W=Math.ceil(v.W)+1;S.back(this,c,BACK,{y:70,low:30,fill:'#5b301d',over:TM.gold});
  for(const o of BGC)small(c,o[0],o[1]-this.cut,o[2],o[3],(o[4]+this.beat*0.05)%60,o[5]);
  for(const m of this.motes){c.globalAlpha=0.35+0.3*Math.sin(m.p*2);R(c,Math.round(m.x),Math.round(m.y),1,1,'#fff0b8');}c.globalAlpha=1;
  if(this.st==='lit'&&this.stT<0.4||this.st==='fly'||this.st==='ask'||this.st==='ok'){}
  this.cl.forEach(k=>this.wallClock(c,k,t));this.cuckoo(c);
  const talk=rt.speaking>0||rt.talkT>0.1;S.host(c,'sw-song',this.sx,this.bl+44-L.hopY(this.nod>0?this.nod:0),2,{talk,t});
  /* the bench in front of him */
  const im=pic(BENCH);if(im){const y=this.bl-40;for(const[x,f]of[[0,0],[-640,1],[640,1]]){if(x<0&&l>=0||x>0&&W+l<=640)continue;c.save();c.translate(x+(f?640:0),y);if(f)c.scale(-1,1);if(f)c.drawImage(im,0,40,640,60,0,40,640,60);else c.drawImage(im,0,0,640,100,0,0,640,100);c.restore();}
   /* the little movement on its stand runs, a tooth at a tick */
   const e=this.beat*1.6,q=Math.floor((Math.floor(e)+Math.min(1,(e%1)*5))*4),f=q%12,sh=(x,y,s,X,Y)=>c.drawImage(im,x,y,s,s,X,y0+Y,s,s),y0=y;sh(f*32,100,32,216,8);sh(384+(q*2)%12*16,100,16,239,7);sh(384+(q*2)%12*16,116,16,239,23);}
  else{R(c,l,this.bl,W,200,'#8a5128');R(c,l,this.bl,W,2,INK);}
  this.bigClock(c,t);this.button(c,t);this.tag(c);
  if(this.hold&&this.hold.m==='drag'&&S.holdY()>0&&this.big&&this.big.k>=1){const z=SZ[this.z];this.lens(c,this.big,pic(bigPic(this.big.i,this.z)),z,CL[this.big.i].hands,this.hold);}
  this.speech(c,t);this.fin.draw(c);};
 /* the paper tag under the clock: the time, when it is written */
 g.tag=function(c){
  const q=this.q,rt=this.rt,tu=rt.turn;if(!q||!tu||this.st!=='ask'&&this.st!=='ok'&&this.st!=='fly')return;if(!(this.help||rt.written(tu)))return;
  const s=say(q).slice(0,-1),w=textW(c,s,18)+40,h=25,x=Math.round(this.cx-w/2),y=this.bl+3;c.globalAlpha=0.3;step(c,x+1,y+3,w,h,'#1a0c05');c.globalAlpha=1;step(c,x,y,w,h,INK);step(c,x+1.5,y+1.5,w-3,h-3,'#fff4d2');R(c,x+3,y+h-4.5,w-6,2,'#e2c48f');
  TM.disc(c,x+11,y+12,4,INK);TM.disc(c,x+11,y+12,2.5,'#c4452f');text(c,s,x+w/2+6,y+12.5,18,this.st==='ok'?'#1f7a4c':INK,'center');};
 /* what Mr Song says, over his head */
 g.speech=function(c,t){
  const rt=this.rt,tu=rt.turn,q=this.q,rp=this.reply;if(rt.state!=='play'||!rp&&!(q&&tu&&(this.st==='lit'||this.st==='fly'||this.st==='ask')))return;
  const show=!!rp||this.help||rt.written(tu),Z=15,max=118,sp=textW(c,' ',Z),ls=[];
  if(show){let ln=null;const add=(s,f)=>s.split(' ').forEach(s=>{const w=textW(c,s,Z);if(!ln||ln.w+sp+w>max){ln={a:[],w:-sp};ls.push(ln);}ln.a.push({s,w,f});ln.w+=sp+w;});if(rp)add(rp.s,INK);else{add(LEAD[q.i],INK);add(up1(say(q)),'#1f7a5a');}}
  const p=!rp&&this.st==='ask'?S.left(rt):null,w=show?Math.max(64,...ls.map(l=>l.w+20)):70,h=(show?ls.length*18+11:38)+(p!=null?8:0),x=Math.round(Math.max(6,Math.min(148-w,this.sx-w/2))),y=Math.round(Math.max(40+rt.vw.top,this.bl-88-8-h)),tx=this.sx+4;
  panel(c,x,y,w,h,'#ffffff');for(let i=0;i<6;i++){R(c,tx-6+i,y+h-1.5+i,12-2*i,1.2,INK);if(i<5)R(c,tx-4.6+i,y+h-2+i,9.2-2*i,1.2,'#fff');}
  if(show)ls.forEach((l,j)=>{let a=x+10;for(const o of l.a){text(c,o.s,a,y+14+j*18,Z,o.f);a+=o.w+sp;}});else{c.save();c.translate(x+w/2-11,y+8);c.scale(2,2);P.speaker(c,0,0,rt.speaking>0,t);c.restore();}
  if(p!=null){const X=x+8,Y=y+h-14,ww=w-16;step(c,X,Y,ww,7,INK);R(c,X+1.5,Y+1.5,ww-3,4,'#eadfc8');R(c,X+1.5,Y+1.5,(ww-3)*p,4,p>0.5?'#46b07f':p>0.25?'#f2b632':'#d2483c');}
  rt.bubbles[show?'text':'listen']=(rt.bubbles[show?'text':'listen']|0)+1;};
 /* what the count in the top bar counts */
 g.countPic=(c,x,y)=>{TM.disc(c,x+9,y+12,9,INK);TM.disc(c,x+9,y+12,8,'#d99a3c');TM.disc(c,x+9,y+12,6,'#fff6e0');R(c,x+8,y+7,2,6,INK);R(c,x+9,y+11,4,2,INK);R(c,x+6,y,6,3,INK);R(c,x+7,y+1,4,1,'#ffe08a');};

 /* every line he can say, for the voice builder (tools/minigame-lines.js) */
 g.allLines=function(){return LEAD.concat(THAT,Object.values(SAY),GOOD,TIMES.map(say)).filter((s,i,a)=>a.indexOf(s)===i).map(s=>[V,s]);};
 return g;
});
})();
