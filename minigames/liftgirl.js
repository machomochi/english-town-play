/* EnglishTown mini-game: Lift Girl (June, the lift of the Sun on Nanjing Road, 1937). Pearl has her soup on the fifth floor, so she
   drives the lift. We stand inside it: walnut and brass, the folding gate, the floors sliding by outside, the needle over the doors.
     - A shopper steps in and says what they want: "Do you have any soap?" She looks at the list of floors, pushes the brass handle
       up or down, lets go in time (the lift is heavy: it runs on a little), and presses Open when it stands level.
     - The wrong floor is the English mistake (a heart, once a question). Stopping between two floors only costs time.
     - Then she calls the floor: two gaps on the brass plate, "Yes, [we do]. [First] floor!". The wrong plates are real slips
       ("Yes, we have", "One floor", "in this floor"): a heart too, the same one, once a question.
   The same picture, soap and soup, first and third, fourth and fifth: what sounds alike is on different floors.
   Levels: 1 one shopper, written, the list has pictures; 2 two at once, written in the first half, the list has words; 3 up to three
   at once, voice only, and no list: she has to know the store. She may take them in any order.
   At the end a small boy behind a very big bunch of flowers rides up, and Pearl says which floor is his.
   The floors: 5 ice rink and soup, 4 toys, 3 silk (dresses, hats), 2 shoes and the toilet, 1 soap (everything for washing), G the way
   out: the same as the wall list in the sunlift room (june-room-sunlift.png) and Pearl's and Mr Ma's lines.
   Pictures: tools/draft/june/liftgirl.py. Needs minigames.js, parts.js and stage.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,INK,GOLD,TEAL,RED}=P;
const W='assets/world/june-liftgirl-',C='assets/characters/',HER='nar',PEARL='shpearl';
const OX=168,OW=304,FH=232,SLAB=40; /* the opening, one painted floor, the wall between two floors */

/* ---------------- the store ---------------- */
const FLOORS=[{n:'G',w:'The way out',p:['sun']},{n:'1',w:'Soap, towels',p:['soap','shampoo','toothpaste','toothbrush','towel']},{n:'2',w:'Shoes, toilet',p:['shoes','toilet']},
 {n:'3',w:'Silk, hats',p:['dress','hat']},{n:'4',w:'Toys',p:['ball']},{n:'5',w:'Ice rink, soup',p:['skate','soup']}];
const ORD=['Ground','First','Second','Third','Fourth','Fifth'],NUM=['Zero','One','Two','Three','Four','Five'],NEAR=[1,3,3,1,5,4];
/* what shoppers ask: the words it is about, the floor, the shape of her answer, the line, and who may say it */
const ASK=[
 ['soap any',1,'any','Do you have any soap?','shlady1 shman2'],['shampoo some',1,'want','I need some shampoo.','shlady2 shman1'],['toothpaste any',1,'any','Do you have any toothpaste?','shman1 shlady3'],
 ['toothbrush',1,'want','I need a new toothbrush.','shboy1 shman3'],['towel',1,'want',"I'm looking for a towel.",'shman3 shlady1'],
 ['toilet',2,'place','Excuse me, where is the toilet?','shlady3 shboy1'],['shoes any',2,'any','Do you have any shoes?','shman2 shlady2'],
 ['hat',3,'want','I want a different hat.','shman1 shlady1'],['dress',3,'want',"I'm looking for a dress.",'shlady2 shlady3'],['any',3,'any','Do you have any hats?','shman2 shlady3'],['some',3,'want','I need some silk.','shlady1 shman3'],
 ['ball',4,'want','I want a ball for my son.','shman3 shlady3'],['any',4,'any','Do you have any toys?','shboy1 shlady2'],
 ['soup any',5,'any','Do you have any soup?','shman1 shlady1'],['some soup',5,'want','I want some hot soup.','shman2 shboy1'],
 ['floor',0,'want','The ground floor, please.','shman1 shlady2'],['floor',1,'want','The first floor, please.','shman2 shlady3'],['floor',3,'want','The third floor, please.','shman3 shlady1'],
 ['floor',4,'want','The fourth floor, please.','shboy1 shman1'],['floor',5,'want','The fifth floor, please.','shlady2 shman3'],
 ['lift',3,'lift','Does this lift go to the third floor?','shlady3 shman2'],['lift',4,'lift','Does this lift go to the fourth floor?','shlady1 shboy1'],['lift',5,'lift','Does this lift go to the fifth floor?','shman3 shlady2']
].map(a=>({w:a[0].split(' '),f:a[1],k:a[2],s:a[3],by:a[4].split(' ')}));
const WHO=['shlady1','shlady2','shlady3','shman1','shman2','shman3','shboy1'];
const SAY={bye:'Thank you!',wrong:'Oh, this is the wrong floor.',late:"Quick, please! I'm late!"};
/* what she calls when the gate opens: the words round the gaps, the right plate and the slips, and how it is said (two short clips) */
const CALL={any:{t:['Yes, ',0,'. ',1,' floor!'],g:['we do','we have','we are'],say:'Yes, we do.'},want:{t:['Here ',0,'! ',1,' floor!'],g:['we are','are we','we do'],say:'Here we are!'},
 lift:{t:['Yes, ',0,'. ',1,' floor!'],g:['it does','it is','it do'],say:'Yes, it does.'},place:{t:["It's ",0,' this floor, ',1,' the stairs.'],g:['on','in','at'],h:['next to','next','under'],say:"It's on this floor, next to the stairs."}};
const UP='Going up!',DOWN='Going down!',BOY=["That's my flower boy.","The fifth floor, every day. He never pays!"],END="Thank you! You're a real lift girl!";
const WASH=/^(soap|shampoo|toothpaste|toothbrush|towel)$/,FLEX=/^(floor|lift|some|any)$/,SPREAD=/^(toilet|shoes|hat|dress|ball|soup)$/;
const rows=(c,s,w)=>{if(textW(c,s,14)<=w)return [s];const a=s.split(' ');let b=null;for(let i=1;i<a.length;i++){const p=a.slice(0,i).join(' '),q=a.slice(i).join(' '),m=Math.max(textW(c,p,14),textW(c,q,14));if(!b||m<b.m)b={m,l:[p,q]};}return b.l;};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

MiniGames.titles.liftgirl='Lift Girl';
MiniGames.register('liftgirl',function(){
 const g={view:{minH:288},cfg:{warm:2,rush:2},rulebook:true,controls:'tap',clock:[0,38,34,31],minWords:4,maxWords:9,title:'LIFT GIRL',capX:432,outro:true,voice:PEARL,
  card:{host:'Pearl',face:'assets/characters/face-shpearl.png',who:PEARL,goal:'Listen. Drive the lift to the right floor!'}};
 g.makeWords=function(list,ctx,opts){const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.cfg={warm:2,rush:[0,2,3,4][lv]};
  const t=(re,n)=>S.take(list,ctx,{only:w=>re.test(w.id),n,month:6}),a=t(WASH,[0,2,2,3][lv]),b=t(FLEX,3),d=t(SPREAD,3);
  return [a[0],b[0],d[0],b[1],d[1],a[1],b[2],d[2],a[2]].filter(Boolean);};
 g.init=function(rt){this.rt=rt;S.preload(['floors','cabin','bits'].map(n=>W+n+'.png').concat(['soap','shampoo','toothpaste','toothbrush','towel','shoes','toilet','dress','hat','ball','soup'].map(S.card),['assets/world/rose-white.png'],
   ...WHO.concat(['shpearl','shma','shsix']).map(w=>[C+'char-'+w+'-walk.png',C+'char-'+w+'-talk.png'])));
  this.p=0;this.v=0;this.h=0;this.gate=1;this.gateTo=1;this.men=[];this.out=[];this.ph='gap';this.w=0.4;this.held=null;this.pilot=null;this.call=null;this.used={};this.fin=new S.Finger(this);this.act=0;this.bob=0;this.bobV=0;
  this.shut=0;this.show=0;this.moved=false;this.idle=0;this.noT=0;this.hum=0;this.band=0;this.note=0;this.tries=0;this.goal=null;this.lastF=0;this.talk=null;this.level0=true;this.rides=0;this.onView(rt.vw);};
 /* every word once before any comes twice, and never two things for washing in a row: the lift should travel */
 g.begin=function(){const q=this.rt.dir.q,use={},W0=this.rt.words;for(const it of q){if(!it.demo&&use[it.word.id]){const o=W0.find(w=>!use[w.id]);if(o)it.word=o;}use[it.word.id]=(use[it.word.id]||0)+1;}
  for(let i=1;i<q.length;i++)if(WASH.test(q[i].word.id)&&WASH.test(q[i-1].word.id)){const j=q.findIndex((x,k)=>k>i&&!WASH.test(x.word.id));if(j>0){const w=q[i].word;q[i].word=q[j].word;q[j].word=w;}}
  this.ph='gap';this.w=0.4;};

 /* ---------- where things are ---------- */
 g.onView=function(v){const t=v.top,fl=this.fl=Math.round(v.H-v.bot);this.sh=S.shift(this.rt,72);const dn=this.dn=Math.round(clamp((fl-360)*0.36,0,40)),OB=this.OB=314-this.sh+dn;this.oh=Math.min(FH,OB-74-t-(dn?6:0));this.OT=OB-this.oh;this.PI=this.oh+SLAB;
  this.big=fl>430;this.k=this.big?3:2;this.fy=Math.round(this.big?OB+(fl-OB)*0.72:OB+(fl-OB)*0.62);
  const dy=46+t+dn;this.dir={x:6,y:dy,w:146,h:Math.min(OB-dy-6,238)};this.dir.r=(this.dir.h-8)/6;
  this.cp={x:484,y:Math.max(46+t,OB-200),w:88,h:196};this.cx=this.cp.x+44;this.cy=this.cp.y+99;this.opB={x:578,y:this.cy-30,w:56,h:64};this.plate={y:fl-41};
  this.men.forEach(m=>{if(m.in){m.y=this.fy;}});};
 g.spot=function(i,n){return n<2?232:n<3?[222,414][i]:[212,424,318][i];};
 g.floorNow=function(){return Math.round(this.p);};
 g.isLevel=function(){return Math.abs(this.p-Math.round(this.p))<0.006&&Math.abs(this.v)<0.02;};

 /* ---------- shoppers come in ---------- */
 g.sp=function(){return clamp(this.rt.speed(),0.85,1.7);};
 g.find=function(id,fl){const on=this.men.map(m=>m.q),far=q=>q.f!==fl;let l=ASK.filter(q=>q.w.indexOf(id)>=0);if(!l.length)l=ASK.filter(q=>q.w[0]==='floor');
  for(const f of [q=>far(q)&&!this.used[q.s]&&!on.some(o=>o.f===q.f),q=>far(q)&&!on.some(o=>o.f===q.f),q=>far(q)&&on.indexOf(q)<0]){const m=l.filter(f);if(m.length)return pick(m);}return pick(l);};
 g.board=function(){const rt=this.rt;this.call=null;if(rt.failed)return;
  const t=rt.nextTurn();if(!t){this.finish();return;}
  const lv=this.level,rest=rt.dir.q.filter(x=>!x.demo),n=t.demo||t.special?1:lv<2?1:lv<3?2:this.rides<2?2:3,ids=[{word:t.word,item:null}].concat(rest.slice(0,n-1).map(x=>({word:x.word,item:x})));
  this.men=[];let from=this.floorNow();const first=this.find(t.word.id,from);if(first.f===from)from=pick([0,2,3,4,5].filter(f=>f!==from));
  ids.forEach((o,i)=>{const q=i?this.find(o.word.id,from):this.find(o.word.id,from);this.used[q.s]=1;const free=q.by.filter(w=>!this.men.some(m=>m.who===w)&&w!==this.lastWho),who=pick(free.length?free:q.by.filter(w=>!this.men.some(m=>m.who===w)).concat(q.by).slice(0,1));
   if(i&&q.f===from)return;const side=i%2?1:-1;this.men.push({who,q,word:o.word,item:o.item,x:320+side*(OW/2+40),y:this.OB-8,side,sx:this.spot(i,ids.length),st:'wait',i,age:0});});
  if(!t.demo)this.rides++;this.lastWho=this.men[this.men.length-1].who;this.load=this.men.length;this.on=0;this.tries=0;this.show=0;this.goal=null;this.moved=false;
  if(from!==this.floorNow()){this.close();this.pilot=from;this.ph='fetch';Sound.tone(1318,0.3,'sine',0.05);Sound.tone(1318,0.4,'sine',0.045,null,0.35);}else this.enter();};
 g.enter=function(){this.open();this.ph='board';const m=this.men[this.on];m.st='come';};
 g.said=function(m){this.talk=m;m.talkT=1;S.speak(this.rt,[[m.who,m.q.s]],this.rt.turn&&this.rt.turn.slow||this.rt.dir.slow);};
 g.open=function(){if(this.gateTo!==1){this.gateTo=1;Sound.tone(300,0.12,'triangle',0.05);Sound.tone(420,0.2,'triangle',0.04,null,0.12);}};
 g.close=function(){if(this.gateTo!==0){this.gateTo=0;Sound.tone(420,0.12,'triangle',0.05);Sound.tone(260,0.22,'triangle',0.05,null,0.14);}};
 g.active=function(){return this.men.find(m=>!m.item&&m.st==='in')||this.men.find(m=>m.st==='in');};
 g.live=function(ph){const t=this.rt.turn;return this.ph===(ph||'drive')&&!!t&&!t.done&&!t.timeUp&&!(this.rt.lockT>0)&&this.pilot==null;};
 g.wait=function(w,then){this.ph='talk';this.w=w;this.then=then;};
 g.drive=function(){this.ph='drive';this.talk=null;this.close();this.idle=0;this.act=0;this.goal=null;this.wentOff=false;};
 g.onHear=function(){const m=this.talkTo&&this.men.indexOf(this.talkTo)>=0?this.talkTo:this.active();if(m&&(this.ph==='drive'||this.ph==='call'))this.said(m);};
 /* the hint lights the floor on the list (or the right plate) */
 g.onHint=function(){if(this.live()||this.live('call')){this.rt.hint();this.show=2;}};

 /* ---------- Open ---------- */
 g.press=function(){const rt=this.rt;if(!this.live())return;this.opD=0.15;
  if(!this.isLevel()){this.noT=0.6;Sound.tone(130,0.16,'square',0.05,90);S.toast(this,Math.abs(this.v)>0.1?'Stop first!':'Not level yet.',1.1);return;}
  if(!this.moved&&!this.men.some(m=>m.q.f===this.floorNow())){S.toast(this,'Push the handle up or down.',1.8);return;}
  this.h=0;this.v=0;this.held=null;this.open();const f=this.floorNow(),m=this.men.find(o=>o.st==='in'&&!o.item&&o.q.f===f)||this.men.find(o=>o.st==='in'&&o.q.f===f);this.ph='opening';this.w=0.35;this.then=()=>m?this.callOut(m):this.wrongFloor();};
 g.wrongFloor=function(){const rt=this.rt,m=this.active();if(!rt.turn.missed)rt.markMiss();this.tries++;if(this.tries>1)this.show=2;rt.fxWrong(372,this.OB-52);m.sad=2;this.talk=m;m.odd=SAY.wrong;S.speak(rt,[[m.who,SAY.wrong],[m.who,m.q.s]]);this.goal=null;
  this.wait(0.35,()=>{m.odd=null;this.moved=false;this.drive();});};
 /* one of the shoppers further back gets out first: the question becomes theirs, and the first one's word waits its turn */
 g.serve=function(m){const rt=this.rt,a=this.men.find(o=>!o.item);if(!m.item)return;if(a&&rt.turn&&!rt.turn.done){const it=m.item;rt.turn.word=m.word;it.word=a.word;a.item=it;m.item=null;if(rt.dir.met.indexOf(m.word)<0)rt.dir.met.push(m.word);}};
 g.callOut=function(m,late){const lv=this.rt.turn&&this.rt.turn.demo?1:this.level,K=CALL[m.q.k],f=m.q.f,n=lv<2?2:3;this.serve(m);this.who=m;const second=K.h||[ORD[f],NUM[f],ORD[NEAR[f]]];
  this.call={K,t:K.t,g:[K.g,second],done:[],i:0,bad:{},set:[shuffle(K.g.slice(0,n)),shuffle(second.slice(0,n))],late};this.ph='call';this.act=0;this.want=null;this.show=0;this.miss2=0;P.bell();
  if(late){this.call.done=[K.g[0],second[0]];this.call.i=2;this.speakCall(true);}};
 g.chips=function(){const q=this.call;if(!q||q.i>1)return [];const o=q.set[q.i],h=46,gap=10,n=o.length,y0=this.cy-(n*h+(n-1)*gap)/2;return o.map((s,i)=>({id:'c'+i,s,x:486,y:Math.round(y0+i*(h+gap)),w:148,h}));};
 g.choose=function(i){const rt=this.rt,q=this.call;if(!this.live('call')||q.i>1)return;const b=this.chips()[i];if(!b||q.bad[b.s])return;const right=q.g[q.i][0];this.want=null;
  if(b.s!==right){if(!rt.turn.missed)rt.markMiss();this.miss2++;if(this.miss2>1)this.show=2;rt.fxWrong(b.x+b.w-16,b.y+b.h/2+37);q.bad[b.s]=1;q.shake=0.6;q.try=b.s;return;}
  q.done[q.i]=b.s;q.i++;q.pop=0.25;this.show=0;this.act=0;if(q.i<2){Sound.place();q.bad={};return;}
  rt.fxRight(320,this.plate.y);if(rt.turn.special)rt.fxHearts(320,this.plate.y-10);rt.endTurn();this.speakCall();};
 g.speakCall=function(slow){const q=this.call,m=this.who;q.loud=1;S.speak(this.rt,(q.K.h?[]:[1]).reduce((a)=>a.concat([[HER,ORD[m.q.f]+' floor!']]),[[HER,q.K.say]]),slow);
  this.wait(slow?0.7:0.15,()=>{q.loud=0;m.odd=SAY.bye;this.talk=m;S.speak(this.rt,[[m.who,SAY.bye]]);this.wait(0.05,()=>{m.st='go';m.odd=null;this.talk=null;this.call=null;this.ph='leave';});});};
 g.next=function(){const rt=this.rt;this.men=this.men.filter(m=>m.st!=='gone'&&m.st!=='off');if(rt.failed)return;
  if(this.men.length){/* the next one aboard: their word goes to the front of the queue */const m=this.men[0],q=rt.dir.q,i=q.indexOf(m.item);if(i>0){q.splice(i,1);q.unshift(m.item);}const t=rt.nextTurn();if(t){m.word=t.word;m.item=null;this.tries=0;this.show=0;this.moved=false;
    const here=this.men.find(o=>o.q.f===this.floorNow());if(here){this.callOut(here);return;}this.drive();return;}}
  this.ph='gap';this.w=0.15;};
 g.onTimeUp=function(turn){const rt=this.rt;this.held=null;this.h=0;this.goal=null;if(this.ph==='call'&&this.call){const q=this.call;q.done=[q.g[0][0],q.g[1][0]];q.i=2;rt.endTurn(turn);this.speakCall(true);return;}
  const m=this.active();if(!m){rt.endTurn(turn);return;}if(m.item)this.serve(m);rt.endTurn(turn);m.sad=9;m.odd=SAY.late;this.talk=m;this.show=2;S.speak(rt,[[m.who,SAY.late]]);this.ph='lateRide';this.close();this.lateM=m;this.pilot=m.q.f;};
 /* the last ride: a small boy, a very big bunch of flowers */
 g.finish=function(){if(this.over)return;this.over=true;this.men=[];this.call=null;const b=()=>{this.men=[{who:'shsix',boy:1,x:320-OW/2-40,y:this.OB-8,side:-1,sx:236,st:'come',i:0,q:{f:5,s:''}}];this.open();this.ph='boyIn';};
  if(this.floorNow()===5){this.close();this.pilot=3;this.ph='fetchBoy';this.then=b;}else b();};

 /* ---------- her fingers ---------- */
 g.setH=function(y){this.h=clamp((this.cy-y)/50,-1,1);if(Math.abs(this.h)<0.12)this.h=0;};
 g.onDown=function(x,y){
  if(this.live('call')){const b=this.chips().find(o=>P.inBox(o,x,y,4));if(b){this.choose(+b.id.slice(1));return true;}}
  if(!this.live())return false;const cp=this.cp;
  if(x>cp.x-8&&x<cp.x+cp.w+3&&y>cp.y-4&&y<cp.y+cp.h+6){this.held={};this.idle=0;this.pilot=null;if(!this.wentOff){this.wentOff=true;const up=y<this.cy;Sound.tone(up?90:110,0.35,'triangle',0.06,up?130:80);S.speak(this.rt,[[HER,up?UP:DOWN]]);}this.setH(y);return true;}
  if(P.inBox(this.opB,x,y,4)){this.press();return true;}
  const m=this.manAt(x,y);if(m){this.talkTo=m;this.said(m);return true;}
  if(this.moved&&this.isLevel()&&x>OX&&x<OX+OW&&y>this.OT&&y<this.OB){this.press();return true;}return false;};
 g.onMove=function(x,y){if(this.held&&this.ph==='drive')this.setH(y);};
 g.onUp=function(){if(this.held){this.held=null;Sound.tone(180,0.08,'triangle',0.05,120);}};
 g.manAt=function(x,y){return this.men.find(m=>m.st==='in'&&Math.abs(x-m.x)<20*this.k&&y<m.y&&y>m.y-62*this.k);};
 g.targets=function(){if(this.live('call'))return this.chips();if(!this.live())return [];const c=this.cp;return [{id:'up',x:c.x,y:c.y+10,w:c.w,h:80},{id:'down',x:c.x,y:c.y+108,w:c.w,h:80},Object.assign({id:'open'},this.opB)];};
 /* with keys the lift goes one floor at a time by itself */
 g.pick=function(id){if(id[0]==='c'){this.choose(+id.slice(1));return;}if(!this.live())return;if(id==='open'){this.press();return;}const up=id==='up',n=up?Math.floor(this.p+0.01)+1:Math.ceil(this.p-0.01)-1;if(n>=0&&n<=5){this.keyTo=n;this.moved=true;Sound.pick();}};

 /* ---------- the machine ---------- */
 const VM=[1,1.05,1.25,1.45],TOL=[0.2,0.22,0.19,0.16],ACC=1.5,BRK=2.6;
 g.phys=function(o,h,dt,vm){const want=h*vm,a=Math.abs(want)>Math.abs(o.v)&&want*o.v>=0?ACC:BRK;o.v+=clamp(want-o.v,-a*dt,a*dt);o.p+=o.v*dt;if(o.p<0){o.p=0;o.hit=-o.v;o.v=0;}if(o.p>5){o.p=5;o.hit=o.v;o.v=0;}};
 g.vm=function(){return VM[this.level]*(0.8+0.2*this.sp());};
 g.pilotStep=function(f,dt,vm){const d=f-this.p,s=Math.sign(d),want=s*Math.min(vm,Math.sqrt(2*1.7*Math.abs(d)));this.v+=clamp(want-this.v,-3.4*dt,3.4*dt);const n=this.p+this.v*dt;if((f-n)*s<=0||Math.abs(f-n)<0.004){this.p=f;this.v=0;return true;}this.p=n;return false;};
 g.move=function(dt){const v0=this.v,lv=this.level0;
  if(this.pilot!=null){const f=this.pilot;if(this.gate<0.05){this.h+=(clamp((f-this.p)*2,-1,1)-this.h)*Math.min(1,dt*8);if(this.pilotStep(f,dt,2.1))this.pilot=null;}}
  else if(this.keyTo!=null&&this.ph==='drive'){if(this.gate<0.05){this.h+=(clamp((this.keyTo-this.p)*2,-1,1)-this.h)*Math.min(1,dt*8);if(this.pilotStep(this.keyTo,dt,this.vm()*1.1))this.keyTo=null;}}
  else{if(!this.held)this.h*=Math.pow(0.0001,dt);if(Math.abs(this.h)<0.02)this.h=0;const h=this.ph==='drive'&&this.gate<0.05?this.h:0;this.phys(this,h,dt,this.vm());if(this.hit>0.3){this.bobV+=this.hit*30;Sound.tone(80,0.2,'square',0.06,50);}this.hit=0;
   if(h===0||Math.abs(h)<0.1){const e=Math.round(this.p)-this.p;if(Math.abs(this.v)<0.16&&Math.abs(e)<TOL[this.level]){this.v*=Math.pow(0.001,dt);const s=0.34*dt;this.p=Math.abs(e)<=s?Math.round(this.p):this.p+Math.sign(e)*s;if(Math.abs(e)<=s)this.v=0;}}}
  const now=this.isLevel();if(now&&!lv){Sound.tone(1046,0.3,'sine',0.05);Sound.tone(1568,0.4,'sine',0.035,null,0.1);this.bobV-=8;}if(!now&&this.ph==='drive')this.moved=true;this.level0=now;
  const f=Math.round(this.p);if(f!==this.lastF){this.lastF=f;Sound.tone(1900,0.04,'sine',0.02);}
  if(Math.abs(this.v)>0.05){this.hum-=dt;if(this.hum<=0){this.hum=0.11;Sound.tone(62+Math.abs(this.v)*26,0.13,'triangle',0.022);}}
  if(this.p>4.3){this.band-=dt;if(this.band<=0){this.band=0.3;const T=[523,659,784,659,587,698,880,698];Sound.tone(T[this.note++%8],0.22,'triangle',0.012*(this.p-4.3)/0.7);}}
  /* the cabin gives a little when it starts and stops */
  const acc=(this.v-v0)/Math.max(0.001,dt);this.bobV+=(-this.bob*160-this.bobV*14+acc*46)*dt;this.bob=clamp(this.bob+this.bobV*dt,-4,4);};
 g.walk=function(m,dt){const s=190*this.sp()*dt*(m.boy?0.9:1),to=(x,y)=>{const dx=x-m.x,dy=y-m.y,d=Math.hypot(dx,dy);if(d<=s){m.x=x;m.y=y;return true;}m.x+=dx/d*s;m.y+=dy/d*s;return false;};
  if(m.st==='come'){m.leg=m.leg||0;if(m.leg===0){if(to(320,this.OB-8))m.leg=1;}else if(m.leg===1){if(to(320,this.fy)){m.leg=2;m.in=true;}}else if(to(m.sx,this.fy)){m.st='in';m.leg=0;}}
  else if(m.st==='go'){m.leg=m.leg||0;if(m.leg===0){if(to(320,this.fy))m.leg=1;}else if(m.leg===1){if(to(320,this.OB-8)){m.leg=2;m.in=false;m.side=m.boy?-1:m.q.k==='place'?1:Math.random()<0.5?-1:1;m.st='gone';}}}
  else if(m.st==='gone'){if(to(320+m.side*(OW/2+44),this.OB-8))m.st='off';}};

 g.update=function(dt){const rt=this.rt;S.toastStep(this,dt);for(const k of['opD','noT'])if(this[k]>0)this[k]-=dt;
  if(this.call){for(const k of['shake','pop'])if(this.call[k]>0)this.call[k]-=dt;}this.shut+=((this.ph==='call'&&this.call&&this.call.i<2?1:0)-this.shut)*Math.min(1,dt*11);
  this.gate+=clamp(this.gateTo-this.gate,-dt*2.6,dt*2.6);for(const m of this.men.concat(this.out)){this.walk(m,dt);m.age+=dt;if(m.sad>0)m.sad-=dt;}
  this.men.forEach(m=>{if(m.st==='gone')this.out.push(m);});this.men=this.men.filter(m=>m.st!=='gone');this.out=this.out.filter(m=>m.st!=='off');
  this.move(dt);if(this.ph==='drive')this.idle+=dt;
  if(this.ph!=='drive'&&this.ph!=='call'&&rt.turn&&!rt.turn.done&&!(rt.talkT>0.05))rt.talkT=0.05; /* while people walk and talk, the clock stands still */
  const quiet=!(rt.talkT>0.06);
  if(this.ph==='gap'){this.w-=dt;if(this.w<=0)this.board();}
  else if(this.ph==='fetch'){if(this.pilot==null&&this.isLevel())this.enter();}
  else if(this.ph==='board'){const m=this.men[this.on];if(m.st==='in'&&!m.told){m.told=1;this.said(m);}else if(m.told&&quiet){if(++this.on<this.men.length)this.men[this.on].st='come';else this.drive();}}
  else if(this.ph==='opening'){if(this.gate>0.95){this.w-=dt;if(this.w<=0){const f=this.then;this.then=null;f();}}}
  else if(this.ph==='talk'){if(quiet){this.w-=dt;if(this.w<=0){const f=this.then;this.then=null;f&&f();}}}
  else if(this.ph==='leave'){if(!this.men.some(m=>m.st==='go'))this.next();}
  else if(this.ph==='lateRide'){if(quiet&&this.pilot==null&&this.isLevel()){const m=this.lateM;m.odd=null;this.open();this.ph='opening';this.w=0.2;this.then=()=>this.callOut(m,true);}}
  else if(this.ph==='fetchBoy'){if(this.pilot==null&&this.isLevel()){const f=this.then;this.then=null;f();}}
  else if(this.ph==='boyIn'){if(this.men[0].st==='in'){this.close();this.pilot=5;this.ph='boyUp';S.speak(rt,[[HER,UP]]);}}
  else if(this.ph==='boyUp'){if(this.pilot==null&&this.p>4.99){this.open();if(this.gate>0.95&&quiet){this.men[0].st='go';this.pearlSays=1;S.speak(rt,[[PEARL,BOY[0]],[PEARL,BOY[1]]]);this.wait(0.3,()=>{this.pearlSays=2;S.speak(rt,[[PEARL,END]]);rt.fxHearts(420,this.OB-140);this.wait(0.7,()=>rt.endRound());});}}}
  this.auto(dt);this.fin.step(dt);};
 /* how long to hold the handle at h so the lift comes to rest d floors on */
 g.hold=function(d,h){const vm=this.vm(),run=T=>{const o={p:0,v:0};let t=0,k=0;const D=1/60;while(t<14){k=t<T?h:k*Math.pow(0.0001,D);o.p=Math.max(0,o.p);this.phys(o,k,D,vm);t+=D;if(t>T+0.1&&Math.abs(o.v)<0.01)break;if(o.p>4.99)return 9;}return o.p;};let a=0,b=9;for(let i=0;i<16;i++){const m=(a+b)/2;if(run(m)<d)a=m;else b=m;}return (a+b)/2;};
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!rt.turn||f.busy()||rt.lockT>0||rt.talkT>0)return;const demo=!!rt.turn.demo,bad=()=>!!(rt.auto&&rt.err&&!demo&&Math.random()<rt.err);
  if(this.live('call')){this.act+=dt;if(this.act<(demo?0.9:0.55))return;this.act=0;const cs=this.chips(),q=this.call,r=q.g[q.i][0],w=cs.filter(c=>c.s!==r&&!q.bad[c.s]),c=bad()&&w.length?pick(w):cs.find(o=>o.s===r);f.go([[c.x+c.w/2,c.y+c.h/2,0.15]],null,demo?420:640);return;}
  if(!this.live()||this.gate>0.05)return;this.act+=dt;if(this.act<(demo?0.6:0.3))return;
  if(this.goal==null){const fl=this.men.map(m=>m.q.f);this.goal=bad()?pick([0,1,2,3,4,5].filter(x=>fl.indexOf(x)<0&&x!==this.floorNow())):this.active().q.f;this.at=0;}
  if(Math.abs(this.v)>0.01)return;const d=this.goal-this.p;
  if(this.isLevel()&&Math.abs(d)<0.01){this.act=0;f.go([[this.opB.x+28,this.opB.y+34,0.15]],null,demo?420:640);return;}
  if(!this.isLevel()&&Math.abs(d)<TOL[this.level])return; /* it is settling */
  this.act=0;if(++this.at>5){this.keyTo=this.goal;this.at=0;return;}
  const h=Math.abs(d)<0.6?0.45:1,s=Math.sign(d),T=Math.max(0.02,this.hold(Math.abs(d),h)-0.05),y=this.cy-s*50*h;f.go([[this.cx,this.cy-s*4,0.02],[this.cx,y,T]],null,640);};

 /* ---------- the picture ---------- */
 const bit=(c,x,y,w,h,X,Y,DW,DH)=>{const im=pic(W+'bits.png');if(im)c.drawImage(im,x,y,w,h,Math.round(X),Math.round(Y),DW||w,DH||h);};
 const icon=(c,id,x,y,z)=>{if(id==='skate')bit(c,170,100,30,30,x-z*0.44,y-z*0.44,z*0.88,z*0.88);else if(id==='sun')bit(c,170,140,34,22,x-17,y-11);else{const im=pic(S.card(id));if(im)S.cover(c,im,x-z/2,y-z/2,z,z);}};
 g.person=function(c,m,k){const mv=m._px!=null&&Math.abs(m.x-m._px)+Math.abs(m.y-m._py)>0.05,riding=this.ph==='drive'&&Math.abs(this.v)>0.12&&!m.boy,w=P.walkFrame(m,riding&&!(m.sad>0)?3:0),tk=this.talk===m&&this.rt.speaking>0;const y=m.y+(m.in&&!mv?this.bob:0);
  S.blob(c,m.x,m.y-2,11*k,0.34);S.host(c,m.who,m.x,y,k,{row:tk?0:w.row,fr:tk?0:w.fr,talk:tk,t:this.rt.t});
  if(m.boy){const im=pic('assets/world/rose-white.png'),z=17*k;if(im&&w.row!==3)for(const [a,b] of [[-0.75,0.1],[0.05,0.15],[-0.95,-0.45],[0.25,-0.4],[-0.35,-0.72],[-0.35,-0.2]])S.cover(c,im,Math.round(m.x+a*z),Math.round(y-21*k+b*z),z,z);}};
 /* what moves on a floor while the lift stands there or goes by; yb is where that floor's picture ends */
 g.life=function(c,f,yb,t){const cl=(y0,y1,fn)=>{c.save();c.beginPath();c.rect(OX,y0,OW,y1-y0);c.clip();fn();c.restore();};
  if(f===5){cl(yb-FH,yb-110,()=>{for(const [w,s,o,y] of [['shlady3',52,0,-96],['shman2',38,190,-84],['shboy3',74,90,-102]]){const T=(t*s+o)%(2*(OW+60)),r=T<OW+60,x=OX-30+(r?T:2*(OW+60)-T);S.host(c,w,x,yb+y+Math.sin(t*3+o)*1.5,1,{row:r?2:1,fr:Math.floor(t*2+o)%2?1:3});}});
   cl(yb-FH,yb-71,()=>S.host(c,PEARL,OX+249,yb-20,2,{talk:this.pearlSays&&this.rt.speaking>0,t}));const im=pic(S.card('soup'));if(im)c.drawImage(im,OX+190,yb-104);}
  if(f===0)cl(yb-FH,yb-119,()=>S.host(c,'shma',OX+216,yb-42,2,{t}));
  if(f===1)for(let i=0;i<5;i++){const q=(t*0.35+i*0.21)%1,x=OX+70+i*9+Math.sin(t*2+i)*5,y=yb-92-q*70,r=2+i%3;c.globalAlpha=0.9*(1-q);c.strokeStyle='#ffffff';c.lineWidth=1.5;c.beginPath();c.arc(x,y,r,0,7);c.stroke();c.globalAlpha=1;c.lineWidth=1;}};
 g.outside=function(c,t){const im=pic(W+'floors.png'),{OT,OB,oh,PI}=this;c.save();c.beginPath();c.rect(OX,OT,OW,oh);c.clip();R(c,OX,OT,OW,oh,'#14100f');
  for(let f=5;f>=0;f--){const y=Math.round(OB+(this.p-f)*PI);if(y-oh>OB||y+SLAB<OT)continue;if(im){c.drawImage(im,0,(5-f)*FH+FH-oh,OW,oh,OX,y-oh,OW,oh);c.drawImage(im,0,6*FH,OW,SLAB,OX,y,OW,SLAB);if(f===5)c.drawImage(im,0,6*FH,OW,SLAB,OX,y-oh-SLAB,OW,SLAB);}this.life(c,f,y,t);}
  for(const m of this.out.concat(this.men.filter(o=>!o.in&&o.st!=='wait')))this.person(c,m,this.k);
  c.globalAlpha=0.3;R(c,OX,OT,OW,3,'#140a06');R(c,OX,OT,4,oh,'#140a06');c.globalAlpha=1;c.restore();};
 /* the folding gate: brass bars and crossed laths; open, it is a thick bunch at the right */
 g.drawGate=function(c){const n=7,o=this.gate,e=o*o*(3-2*o),full=OW,small=34,w=full+(small-full)*e,x0=OX+OW-w,gap=w/n,{OT,OB}=this,cell=44;
  c.lineCap='butt';for(const [lw,col,d] of [[2.8,'#3a2418',0],[1.3,'#c0861a',0]]){c.lineWidth=lw;c.strokeStyle=col;c.beginPath();for(let i=0;i<n;i++){const a=x0+i*gap,b=a+gap;for(let y=OT+8;y<OB-14;y+=cell){c.moveTo(a,y);c.lineTo(b,Math.min(OB-6,y+cell));c.moveTo(b,y);c.lineTo(a,Math.min(OB-6,y+cell));}}c.stroke();}c.lineWidth=1;
  for(let i=0;i<=n;i++){const x=Math.round(x0+i*gap)-2;R(c,x,OT,4,OB-OT,INK);R(c,x+0.7,OT,2.6,OB-OT,'#c0861a');R(c,x+1,OT,1,OB-OT,'#faeb66');}
  const x=Math.round(x0)-3,y=Math.round((OT+OB)/2)-14;panel(c,x-3,y,9,28,'#e8bc42',{lip:'#fffbe0',foot:'#835217',flat:1});};
 g.needle=function(c){const cx=320,cy=this.OT-10,a=Math.PI*(1-(this.p+0.5)/6)+Math.sin(this.rt.t*50)*0.004*Math.abs(this.v),q=(r,w,f)=>{c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.moveTo(cx,cy);c.lineTo(cx+Math.cos(a)*r,cy-Math.sin(a)*r);c.stroke();};q(34,5,INK);q(33,2.6,RED);c.lineWidth=1;
  c.fillStyle=INK;c.beginPath();c.arc(cx,cy,7,Math.PI,0);c.fill();c.fillStyle='#e8bc42';c.beginPath();c.arc(cx,cy,5.6,Math.PI,0);c.fill();};
 /* the list of floors, in the enamel and brass of the one in the lift hall */
 g.drawList=function(c,t){const d=this.dir,lv=this.rt.turn&&this.rt.turn.demo?1:this.level,act=this.active(),lit=this.show>0&&act?act.q.f:-1;panel(c,d.x,d.y,d.w,d.h,'#5a191c',{lip:'#faeb66',foot:'#c0861a'});R(c,d.x+3,d.y+4,d.w-6,d.h-10,'#5a191c');
  for(let i=0;i<6;i++){const f=5-i,F=FLOORS[f],y=Math.round(d.y+4+i*d.r),my=y+d.r/2-1;if(i)R(c,d.x+8,y-1,d.w-26,1,'#8a3a35');
   if(f===lit){c.globalAlpha=0.65+0.35*Math.sin(t*7);step(c,d.x+4,y,d.w-20,d.r-2,GOLD);c.globalAlpha=1;}
   c.fillStyle='#2a1214';c.beginPath();c.arc(d.x+17,my,11,0,7);c.fill();c.fillStyle='#e8bc42';c.beginPath();c.arc(d.x+17,my,10,0,7);c.fill();text(c,F.n,d.x+17,my,18,'#45181c','center','J');
   if(lv===1){const z=Math.min(26,d.r-5),n=F.p.length,g0=n>3?17.6:28;F.p.forEach((id,j)=>icon(c,id,d.x+39+(n>3?0:3)+j*g0,my,n>3?20:z));}
   else if(lv===2||f===lit)text(c,F.w,d.x+31,my,14,f===lit?INK:'#fdf3dc');else for(let k=0;k<2;k++)R(c,d.x+34,my-3+k*6,[72,58,80,64,70,76][f]-k*22,2,'#7c2f2f');}
  /* a little lift on a wire shows where she is */
  const x=d.x+d.w-10,y=d.y+4+(5-this.p+0.5)*d.r-1;R(c,x,d.y+8,2,d.h-18,'#c0861a');panel(c,x-5,Math.round(y)-9,12,18,'#e8bc42',{lip:'#fffbe0',foot:'#835217',flat:1});R(c,x-2,Math.round(y)-5,6,10,'#45181c');R(c,x+0.5,Math.round(y)-5,1,10,'#e8bc42');};
 g.drawLever=function(c,t){const q=this.cp,on=this.live(),off=this.shut*230;c.save();c.beginPath();c.rect(480,q.y-6,170,q.h+14);c.clip();c.translate(0,-off);
  c.globalAlpha=0.35;step(c,q.x+3,q.y+5,q.w,q.h,'#120805');c.globalAlpha=1;bit(c,0,100,88,196,q.x,q.y);const ky=this.cy-this.h*50;
  if(on&&!this.moved&&!this.held&&this.idle>1.2&&!this.rt.isAuto())S.ring(c,this.cx,ky,25,t);
  c.globalAlpha=0.35;c.fillStyle='#120805';c.beginPath();c.arc(this.cx+3,ky+5,20,0,7);c.fill();c.globalAlpha=1;bit(c,100,100,60,44,this.cx-30,ky-22);
  /* Open, with its lamp: green when the lift stands level */
  const b=this.opB,lv=this.isLevel()&&on&&this.moved,dn=this.opD>0?2:0,nx=this.noT>0?Math.round(Math.sin(t*50)*2):0,near=Math.abs(this.p-Math.round(this.p))<TOL[this.level];
  c.fillStyle=INK;c.beginPath();c.arc(b.x+28,b.y-16,10,0,7);c.fill();c.fillStyle='#e8bc42';c.beginPath();c.arc(b.x+28,b.y-16,9,0,7);c.fill();c.fillStyle=lv?'#5fe08d':this.noT>0?'#ff6a55':near&&this.ph==='drive'?'#c98a2a':'#5b2a20';c.beginPath();c.arc(b.x+28,b.y-16,6.5,0,7);c.fill();R(c,b.x+24,b.y-20,3,3,'#fff');
  if(lv){c.globalAlpha=0.25+0.2*Math.sin(t*6);step(c,b.x-4,b.y-4,b.w+8,b.h+8,'#a8ffc4');c.globalAlpha=1;}
  panel(c,b.x+nx,b.y+dn,b.w,b.h,lv?TEAL:'#8d7a68',lv?{lip:'#8fdcc0',foot:'#1c5c49'}:{lip:'#b5a08a',foot:'#5f5146'});const mx=b.x+28+nx,my=b.y+dn+20;for(const s of[-1,1]){R(c,mx+s*13-1.5,my-11,3,22,'#fff');R(c,mx+s*7-1,my-11,2,22,'#fff');}for(const s of[-1,1])for(let i=0;i<4;i++)R(c,mx+s*(1+i)-1,my-0.5-(3-i)*1.5,1.5,1+(3-i)*3,s<0?'#fff':'#fff');text(c,'Open',b.x+28+nx,b.y+dn+45,20,'#fff','center','J');
  /* between two floors: which way to nudge it */
  if(this.ph==='drive'&&!this.held&&this.moved&&!this.isLevel()&&Math.abs(this.v)<0.03&&this.keyTo==null){const e=Math.round(this.p)-this.p,u=e>0,y=b.y+b.h+16+Math.sin(t*8)*2;for(let i=0;i<8;i++){R(c,b.x+28-(i+1)*1.5,y+(u?i*1.5:12-i*1.5),(i+1)*3,1.8,GOLD);}}
  c.restore();};
 g.drawChips=function(c,t){if(!this.call||this.shut<0.5)return;const q=this.call,r=q.g[Math.min(1,q.i)][0];for(const b of this.chips()){const bad=q.bad[b.s],sh=q.shake>0&&q.try===b.s?Math.round(Math.sin(t*45)*3):0,lit=this.show>0&&b.s===r,sl=Math.round((1-this.shut)*150);
   if(lit){c.globalAlpha=0.6+0.35*Math.sin(t*7);step(c,b.x-5,b.y-5,b.w+10,b.h+10,GOLD);c.globalAlpha=1;}
   panel(c,b.x+sh+sl,b.y,b.w,b.h,bad?'#c9b8a4':'#fff4dc',bad?{lip:'#d8cab8',foot:'#a3927b'}:{});text(c,b.s,b.x+b.w/2+sh+sl,b.y+b.h/2-1,20,bad?'#8b7a62':INK,'center');if(bad){const w=textW(c,b.s,20);R(c,b.x+b.w/2-w/2-3+sh+sl,b.y+b.h/2-1,w+6,2.5,RED);}}};
 /* the brass plate with what she calls */
 g.drawCall=function(c,t){const q=this.call;if(!q)return;let z=19;const wd=s=>textW(c,s,z),gw=i=>Math.max(...q.g[i].slice(0,this.level<2?2:3).map(wd))+14,all=()=>q.t.reduce((a,p)=>a+(typeof p==='number'?(q.loud&&q.done[p]?wd(q.done[p]):gw(p)):wd(p)),0);while(all()>338&&z>14)z--;
  const w=all()+30,h=36,y=this.plate.y,x=Math.round(320-w/2);panel(c,x,y,w,h,'#fff4dc',{line:INK,lip:'#fffbe0',foot:'#c0861a'});let X=x+15;
  for(const p of q.t){if(typeof p!=='number'){text(c,p,X,y+h/2-1.5,z,INK);X+=wd(p);continue;}const d=q.done[p],W1=q.loud&&d?wd(d):gw(p);if(q.loud&&d)text(c,d,X,y+h/2-1.5,z,'#1f7a5a');else{const on=q.i===p;if(on){c.globalAlpha=0.55+0.45*Math.sin(t*6);step(c,X-1,y+3,W1+2,h-9,GOLD);c.globalAlpha=1;}step(c,X+1,y+5,W1-2,h-13,d?'#d5efdf':on?'#fffdf4':'#e9d6b0');if(d)text(c,d,X+W1/2,y+h/2-1.5,z,'#1f7a5a','center');else if(on)R(c,X+W1/2-7,y+h-14,14,2.5,INK);}X+=W1;}
  if(q.loud)P.speaker(c,x+w-6,y-7,this.rt.speaking>0,t);};
 /* a speech bubble over a shopper: one or two rows, the face says how patient they are */
 g.bubble=function(c,m,n,t){const rt=this.rt,shown=m.odd||rt.written(),s=m.odd||m.q.s,tip=m.y-61*this.k,act=m===this.active(),face=m.sad>0?0.1:act?S.left(rt):Math.max(0.55,1-m.age/90),ls=shown?rows(c,s,n<2?180:122):[],tw=ls.length?Math.max(...ls.map(l=>textW(c,l,14)))+2:0,w=(shown?42:48)+tw,h=shown?10+ls.length*17:27,on=this.talk===m&&rt.speaking>0;
  rt.bubbles[shown?'text':'listen']=(rt.bubbles[shown?'text':'listen']|0)+1;const lo=n<2?212:152,hi=n<2?472:490,x=Math.round(clamp(m.x-w/2,lo,hi-w)),y=Math.max(this.OT+2,Math.round(tip-h-7)),tx=clamp(m.x,x+12,x+w-12);
  panel(c,x,y,w,h,'#ffffff',on?{line:'#c9740c'}:{});for(let i=0;i<6;i++){R(c,tx-6+i,y+h-1+i,12-2*i,1.2,INK);if(i<5)R(c,tx-4.6+i,y+h-2+i,9.2-2*i,1.3,'#fff');}
  P.face(c,x+(shown?6:8)+P.faceX(face==null?1:face,t),y+h/2-8,face==null?1:face,15/13);ls.forEach((l,i)=>text(c,l,x+26,y+13+i*17,14,INK));P.speaker(c,x+w-(shown?14:17),y+h/2-6,on,t);};

 g.draw=function(c,t){const rt=this.rt,{OT,OB}=this,W0=Math.ceil(rt.vw.W),l=-Math.ceil(rt.vw.l);
  S.back(this,c,W+'cabin.png',{y:72,low:40,key:this.dn,over:q=>{const im=pic(W+'cabin.png');if(im&&this.dn)q.drawImage(im,0,this.dn);}});this.outside(c,t);this.drawGate(c);
  /* the brass sill, the posts, the board with the dial */
  for(const x of [154,472])bit(c,334,0,14,Math.min(260,this.oh+4),x,OT-2,14,this.oh+6);R(c,152,OB-1,336,7,INK);R(c,153,OB,334,2,'#faeb66');R(c,153,OB+2,334,3,'#c0861a');bit(c,0,0,332,96,154,OT-96);this.needle(c);
  if(OT>104)R(c,154,OT-97,332,1.5,INK);
  const lamp=0.05+0.03*Math.sin(t*2);c.globalAlpha=lamp;R(c,l,0,W0,rt.vw.H,'#ffe0a0');c.globalAlpha=1;
  this.drawList(c,t);if(this.shut<0.98)this.drawLever(c,t);
  const inn=this.men.filter(m=>m.in).sort((a,b)=>a.y-b.y);for(const m of inn)this.person(c,m,this.k);
  const n=this.men.length;if(this.ph!=='leave')for(const m of inn.filter(o=>o.st==='in'&&!o.boy&&(o.told||o.odd)&&!(this.ph==='call'&&o!==this.who)))this.bubble(c,m,this.load||n,t);
  if(this.pearlSays){const a=this.pearlSays>1?rows(c,END,170):BOY;S.beside(c,rt,{x:OX+216,side:'right',y:OB-136,lines:a.map(s=>({s})),shown:true});}
  this.drawCall(c,t);this.drawChips(c,t);S.toastDraw(c,this,320,this.fl-70);this.fin.draw(c);};
 /* what the count in the top bar counts: shoppers */
 g.countPic=(c,x,y)=>{step(c,x+4,y+2,10,10,INK);step(c,x+5,y+3,8,8,'#f2cda8');R(c,x+5,y+3,8,3,'#4a2c26');step(c,x+1,y+12,16,10,INK);step(c,x+2,y+13,14,8,TEAL);};
 g.allLines=function(){const o=[];ASK.forEach(q=>q.by.forEach(w=>o.push([w,q.s])));WHO.forEach(w=>Object.keys(SAY).forEach(k=>o.push([w,SAY[k]])));Object.keys(CALL).forEach(k=>o.push([HER,CALL[k].say]));ORD.forEach(s=>o.push([HER,s+' floor!']));o.push([HER,UP],[HER,DOWN]);BOY.concat([END]).forEach(s=>o.push([PEARL,s]));return o;};
 return g;
});
})();
