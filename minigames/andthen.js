/* EnglishTown mini-game: And Then? (May, Bianjing 1102: Grandpa Liu's story shed in Sang's Yard).
   He tells a story about a fisherman, his wife, a cat and a rich man, one part at a time, and a painted scroll shows it. At the
   best moment he stops, holds out his bowl and asks the crowd: "Does the cat like fish?" "Can his wife swim?" She sits in the
   crowd and answers with a tile ("No, it doesn't."). Right: her coin drops in the bowl, the crowd says "And then?" and the story
   goes on. Wrong: the crowd says "Oh no!" and he tells that part again, faster (a heart, once a question). A tile with the right
   idea in the wrong words ("No, it isn't.") is wrong too: he only asks again.
   The last question is "And then?" with three endings. The rich man needs somebody who can swim (or cook, sing, dance, row, or
   who likes flowers), and only one of the three can, so whoever listened knows how it ends.
   Six stories, and who likes, can or can't do what is drawn again every time, so no round is the same.
   Levels: 1 his words are written and the scroll stays open; 2 the words stop halfway through, a cloth covers the scroll when he
   asks, and the later parts say one thing more; 3 voice only behind the cloth, which lifts when she is right.
   Pictures: scene-shed, item-andthen-* (tools/draft/bianjing/scene_shed.py, item_andthen.py), May's people.
   Needs minigames.js, parts.js and stage.js first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,text,textW,panel,INK}=P;
const A='assets/may/',IT=n=>A+'item-andthen-'+n+'.png',ROOM=A+'scene-shed.png',LIU='assets/characters/figure-bj-liu.png';
/* the scroll on the wall, and the sheets its people and things are cut from (item_andthen.py, COLS and THINGS) */
const B={x:262,y:50,w:360,h:135},COLS=['like','no','swim','swim-no','cook','cook-no','row','row-no','sing','sing-no','dance','dance-no','stand','sad'],ROWS=['f','w','c','r','b'],ICONS=['music','money','fish','flower','plum','noodles','bird','heart','cross','tick'];
/* what is said: things to like, things to do, and the four people */
const THING={fish:'fish',music:'music',money:'money',flower:'flowers',plum:'plums'},DO={swim:'swim',sing:'sing',dance:'dance',cook:'cook',row:'row a boat'};
const PRO={f:'He',w:'She',c:'It',r:'He',b:'It'},ASKS={f:'the fisherman',w:'his wife',c:'the cat',r:'the rich man',b:'the bird'},NAME={f:'The fisherman',w:"The fisherman's wife",c:'The cat'};
const fact=(who,k,w)=>PRO[who]+' '+(k==='like'?'likes '+THING[w]:k==='no'?"doesn't like "+THING[w]:(k==='can'?'can ':"can't ")+DO[w])+'.';
const ask=(who,k,w)=>(k==='like'||k==='no'?'Does '+ASKS[who]+' like '+THING[w]:'Can '+ASKS[who]+' '+DO[w])+'?',askWhat=who=>'What does '+ASKS[who]+' like?';
const SAY={go:'Listen, everyone!',bird:'Look at the bird. It can sing.',birdQ:'Can the bird sing?',again:'Listen again.',more:'One more question!',then:'And then?',end:'Everyone is happy. The end!',thanks:'Thank you!',oh:'Oh no!'};
const START={f:['A fisherman lives by the river.','A fisherman has a small boat.'],w:['His wife is at home.','This is his wife.'],c:['A cat comes to the house.','They have a cat.']};
/* the six stories: what the rich man needs (key), how he comes in, what happens, and how it ends for each helper */
const TALES=[
 {id:'river',title:'The River',key:'swim',own:'cant',back:0,come:'A rich man comes to the river.',s:'Oh no! He is in the river!',pose:'swim-no',end:n=>n+' swims to him.'},
 {id:'noodles',title:'Hot Noodles',key:'cook',own:'cant',back:1,come:'A rich man comes to the house.',s:'He is hungry. He wants noodles.',pose:'sad',icon:'noodles',end:n=>n+' cooks noodles.'},
 {id:'song',title:'A Sad Man',key:'sing',own:'cant',back:0,come:'A rich man comes to the river.',s:'He is sad. He wants a song.',pose:'sad',icon:'music',end:n=>n+' sings a song.'},
 {id:'party',title:'The Party',key:'dance',own:'can',back:3,come:'A rich man has a party.',s:'He wants to dance with someone.',pose:'dance',end:n=>n+' dances with him.'},
 {id:'boat',title:'The Boat',key:'row',own:'cant',back:0,come:'A rich man comes to the river.',s:'He is in the boat. He wants to go home!',pose:'row-no',end:n=>n+' rows the boat.'},
 {id:'flower',title:'One Flower',key:'flower',own:'no',back:3,come:'A rich man has one flower.',s:'He wants to give it to someone.',pose:'like',icon:'flower',end:(n,q)=>'He gives it to '+(q==='w'?"the fisherman's wife":ASKS[q])+'.'}];
const CROWD=['m3','w2','oldbo','kid','w1','her','m1','w3','kid2','m2','guo'];

MiniGames.titles.andthen='And Then?';
MiniGames.register('andthen',function(){
 const g={view:{minH:288},voice:'lau',rulebook:true,controls:'tap',clock:[0,17,14,12],cfg:{warm:1,rush:3},minWords:7,maxWords:10,title:'AND THEN?',capX:400,outro:true,
  card:{host:'Grandpa Liu',face:'assets/characters/face-bj-liu.png',goal:'Listen to the story, then answer him.'}};
 g.makeWords=function(list,ctx,opts){this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));
  const ws=S.take(list,ctx,{n:10,month:5,only:w=>!!(THING[w.id]||DO[w.id])});
  ws.forEach(w=>{const i=ICONS.indexOf(w.id);w.isNew=!!w.isNew;if(w.pic!==true)w.draw=(c,x,y,s)=>i>=0?this.icon(c,w.id,x,y,12*s):this.cell(c,'c',w.id,x,y,12*s);});
  /* one story is four parts and its ending, however many of the words are new */
  this.cfg={warm:1,rush:3-Math.min(2,ws.filter(w=>w.isNew).length)};return ws;};
 g.init=function(rt){this.rt=rt;this.fin=new S.Finger(this);this.ph='gap';this.w=0.5;this.part=null;this.old=null;this.roll=0;this.tiles=[];this.told=[];this.pi=-1;this.tale=null;this.line=null;this.cv=0;this.out=0;this.paid=0;this.up=0;this.coins=[];this.crowd={hop:0,shake:0};this.act=0;this.t=0;this.gone=0;this.again=null;this.fast=0;this.lit=null;this.her=null;this.say2=null;this.glow=0;
  S.preload([ROOM,LIU].concat(['people','things','back','cover','bowl','arm','table','bench'].map(IT),CROWD.map(k=>'assets/characters/char-song-'+k+'-walk.png'),'assets/characters/char-song-fai-walk.png'));this.onView(rt.vw);};
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),ex=this.ex=Math.max(0,Math.min(192,fl-288));this.z=fl>=430?1.25:1;this.tH=Math.round(46*this.z);this.tY=Math.round(fl-this.tH-5-ex*0.05);this.ck=1.36+ex*0.0042;this.cb=Math.round(this.tY+16-Math.min(46,ex*0.42));this.top=v.top||0;};
 g.tileX=i=>14+i*208;
 g.live=function(){const t=this.rt.turn;return !!t&&!t.done&&!this.rt.noMore&&this.ph==='ask';};

 /* ---------- the story: who likes, can and can't do what ---------- */
 const isDo=w=>!!DO[w];
 g.newTale=function(){let last=-1;try{last=MiniGames._lastTale;}catch(e){}let i=Math.floor(Math.random()*TALES.length);if(i===last)i=(i+1)%TALES.length;MiniGames._lastTale=i;
  this.tale=TALES[i];this.order=['f'].concat(shuffle(['w','c']),'r');this.owner=pick(['f','w','c']);this.told=[];this.pi=-1;this.asked={};};
 /* true or false for this person and this word: the story's own thing is fixed (and mostly no), the rest is by chance and more often yes */
 g.kind=function(who,w){const T=this.tale,yes=w===T.key?(who==='r'?T.own==='can':who===this.owner):Math.random()<0.66;return isDo(w)?(yes?'can':'cant'):yes?'like':'no';};
 g.newPart=function(t){const T=this.tale,lv=this.level,i=++this.pi,who=this.order[Math.min(3,i)],W=t.word.id,fs=[],put=w=>{if(!fs.some(f=>f.w===w))fs.push({who,k:this.kind(who,w),w});};
  put(W);put(T.key);if(fs.length<2){const q=shuffle(Object.keys(isDo(W)?THING:DO).filter(w=>w!==T.key));put(q[0]);}
  if(lv===3&&i>0||lv===2&&i>1){const main=fs[0],q=shuffle(Object.keys(THING).filter(w=>!fs.some(f=>f.w===w)));if(q[0]){fs.push({who,k:main.k==='like'?'no':'like',w:q[0]});}}
  const main=fs[0],say=shuffle(fs.slice());if(say[say.length-1]===main&&Math.random()<0.6){say.pop();say.unshift(main);}
  fs.forEach(f=>this.told.push(f));this.main=main;this.show({back:who==='f'?0:who==='r'?T.back:1,mid:who,facts:say});
  const st=who==='r'?T.come:who==='c'&&i===1?START.c[0]:who==='f'&&T.key==='row'?START.f[0]:pick(START[who]);
  this.segs=[{s:st}].concat(say.map(f=>({s:fact(f.who,f.k,f.w),f})));this.question(main);this.go();};
 /* a word she missed comes back: a question about something he has told already */
 g.memory=function(t){const W=t.word.id,had=this.told.filter(f=>f.w===W),q=had.filter(f=>f!==this.main&&!this.asked[f.who+f.w]);const f=q.length?pick(q):had.length?pick(had):pick(this.told);
  this.main=f;const all=this.told.filter(o=>o.who===f.who);this.show({back:f.who==='f'?0:f.who==='r'?this.tale.back:1,mid:f.who,facts:all,hide:true});this.again=all;this.segs=[{s:SAY.more}];this.question(f);this.go();};
 g.question=function(f){const p=PRO[f.who].toLowerCase(),yes=f.k==='like'||f.k==='can',can=isDo(f.w),lv=this.level;this.asked[f.who+f.w]=1;let o;
  this.what=f.k==='like'&&Math.random()<(lv===1?0.3:0.4);
  if(this.what){this.q=askWhat(f.who);const no=this.told.filter(x=>x.who===f.who&&x.k==='no'),oth=this.told.filter(x=>x.who!==f.who&&x.k==='like'&&x.w!==f.w&&!this.told.some(y=>y.who===f.who&&y.w===x.w&&y.k==='like'));
   const bad=no.length?no[0].w:oth.length?pick(oth).w:pick(Object.keys(THING).filter(w=>w!==f.w));
   o=[{s:fact(f.who,'like',f.w),ok:1},{s:fact(f.who,'like',bad),bad:bad},{s:PRO[f.who]+' like '+THING[f.w]+'.',slip:1}];}
  else{this.q=ask(f.who,f.k,f.w);const Y='Yes, '+p+' ',N='No, '+p+' ';
   o=can?[{s:yes?Y+'can.':N+"can't.",ok:1},{s:yes?N+"can't.":Y+'can.',bad:f.w},{s:yes?pick([Y+'does.',Y+'is.']):pick([N+"doesn't.",N+"isn't."]),slip:1}]
        :[{s:yes?Y+'does.':N+"doesn't.",ok:1},{s:yes?N+"doesn't.":Y+'does.',bad:f.w},{s:yes?pick([Y+'likes.',Y+'can.',Y+'is.']):pick([N+"can't.",N+"isn't.",N+"don't."]),slip:1}];}
  this.tiles=shuffle(o).map(x=>Object.assign(x,{y:1}));};
 g.prologue=function(){this.main=null;this.show({back:1,mid:'b',facts:[]});this.segs=[{s:SAY.bird}];this.q=SAY.birdQ;this.what=false;this.tiles=[{s:'Yes, it can.',ok:1,y:1},{s:"No, it can't.",y:1},{s:'Yes, it is.',slip:1,y:1}];this.go();};
 g.ending=function(){const T=this.tale;this.main=null;this.q=SAY.then;this.what=false;this.show({back:T.back,mid:'r',pose:T.pose,icon:T.icon,facts:[]});this.segs=[{s:T.s}];
  this.tiles=shuffle(['f','w','c']).map(q=>({s:T.end(NAME[q],q),ok:q===this.owner?1:0,who:q,y:1}));this.go();};
 g.keys=function(){return ['f','w','c'].map(q=>this.told.find(f=>f.who===q&&f.w===this.tale.key)).filter(Boolean);};
 g.show=function(p){this.old=this.part;this.part=p;this.roll=this.old?1:0;(p.facts||[]).forEach(f=>{f.on=0;});p.a=0;};
 g.go=function(){this.si=0;this.ph='tell';this.pause=this.roll?0.45:0.15;this.fast=0;this.line=null;this.lit=null;this.out=0;Sound.tone(1150,0.03,'square',0.05);Sound.tone(900,0.05,'square',0.05,null,0.13);};

 /* ---------- telling, asking, answering ---------- */
 g.tell=function(s){const rt=this.rt;if(s.f){s.f.on=0.01;this.lit=s.f;}this.line={s:s.s,hide:!this.written()};this.min=rt.auto&&!rt.turn.demo?0.05:0.35+s.s.length*(this.fast?0.03:0.045);S.speak(rt,[['lau',s.s]],rt.turn&&(rt.turn.slow&&rt.dir.slow));};
 g.written=function(){const rt=this.rt;return !rt.turn||rt.written(rt.turn);};
 g.askNow=function(){const rt=this.rt,t=rt.turn;this.ph='ask';this.lit=null;this.act=0;this.line={s:this.q,hide:!this.written()};this.heard=0;if(t.clock&&!t.set){t.set=1;if(t.special)S.moreTime(t,1.4);}S.speak(rt,[['lau',this.q]],rt.dir.slow);Sound.place();};
 g.retell=function(){const fs=this.rt.turn.special?this.keys():this.again||this.part.facts;if(this.rt.turn.demo){this.segs=[{s:SAY.bird}];}else{if(this.rt.turn.special)this.show({back:this.tale.back,cast:1,facts:fs});else{this.part.hide=false;fs.forEach(f=>{f.on=0;});}this.segs=[{s:SAY.again}].concat(fs.map(f=>({s:fact(f.who,f.k,f.w),f})));}
  this.si=0;this.ph='tell';this.pause=0;this.fast=1;this.line=null;};
 g.onHear=function(){const rt=this.rt;if(!this.live())return;if(this.heard++%2===0){this.line={s:this.q,hide:!this.written()};S.speak(rt,[['lau',this.q]],rt.dir.slow);}else{this.retell();this.fast=0;}};
 g.onHint=function(){const rt=this.rt,t=rt.turn;if(!this.live())return;if(!t.hint){t.hint=true;if(!t.demo)rt.ctx.hints=(rt.ctx.hints|0)+1;}Sound.pop();this.up=5;
  if(t.special){this.show({back:this.tale.back,cast:1,facts:this.keys()});this.part.facts.forEach(f=>{f.on=1;});this.roll=0;this.glow=t.h2?3:0;t.h2=1;S.speak(rt,[['lau',this.q]]);return;}
  if(this.main){this.part.hide=false;this.part.facts.forEach(f=>{f.on=1;});this.lit=this.main;const s=fact(this.main.who,this.main.k,this.main.w);this.line={s,t:3};S.speak(rt,[['lau',s]]);}this.glow=t.h2?3:0;t.h2=1;};
 g.answer=function(i){const rt=this.rt,t=rt.turn,o=this.tiles[i];if(!this.live()||rt.lockT>0||!o||o.gone)return;const x=this.tileX(i)+98,y=this.tY,m=this.main,test=(ok,o2)=>{if(!m)return;rt.test(m.w,ok);rt.test(isDo(m.w)?(m.k==='can'?'can':'cant'):this.what?'like':'does',ok);if(m.k==='no')rt.test('not',ok);};
  if(!o.ok){rt.fxWrong(x,y);if(!t.missed)rt.markMiss();o.gone=1;test(false);if(rt.failed)return;this.crowd.shake=0.9;this.her=null;
   if(o.slip){this.line={s:this.q,hide:!this.written()};o.slipT=1.2;S.speak(rt,[['lau',this.q]]);}
   else{this.ph='groan';this.w=0.9;this.line=null;this.say(SAY.oh,1.1,-1);S.speak(rt,[['nar',SAY.oh]]);if(t.clock)t.clock.t=Math.max(t.clock.t,t.clock.max*0.7);}return;}
  if(!t.missed)test(true);o.win=1;rt.fxRight(x,y);if(t.special)rt.fxHearts(320,this.cb-60);rt.endTurn();this.coin();this.up=9;this.glow=0;this.reveal();this.line=null;this.crowd.hop=0.5;const sp=t.special,p=[];
  if(t.demo||m&&!this.what)p.push(['nar',o.s]);else if(!sp)p.push(['lau',o.s]);if(!sp&&!t.demo)p.push(['nar',SAY.then]);this.say(o.s,1.1,0);if(!sp&&!t.demo)this.say2={s:SAY.then,late:1.15,t:1.1};
  if(p.length)S.speak(rt,p);this.ph=sp?'last':'good';this.w=sp?0.7:t.demo?1.3:rt.auto?0.5:2.1/Math.max(0.9,rt.speed());};
 g.reveal=function(){const p=this.part;if(!p)return;p.hide=false;p.facts.forEach(f=>{f.on=Math.max(f.on||0,0.01);});};
 g.say=function(s,t,who){this.her={s,t,who:who||0};};
 g.coin=function(n){for(let i=0;i<(n||1);i++)this.coins.push({t:-i*0.13,x:n?40+Math.random()*560:320,y:this.cb-34,k:Math.random()});};
 g.onTimeUp=function(turn){const rt=this.rt,m=this.main;this.tiles.forEach(o=>{if(o.ok)o.win=1;});this.up=9;this.reveal();rt.endTurn(turn);this.crowd.shake=0.8;if(rt.failed)return;
  if(turn.special){this.ph='last';this.w=1.2;return;}const s=m?fact(m.who,m.k,m.w):this.q;this.lit=m;this.line={s};S.speak(rt,[['nar',SAY.oh],['lau',s]]);this.say(SAY.oh,1.1,-1);this.ph='good';this.w=2.6;};
 /* the ending he was waiting for: the scroll shows it, and everyone pays */
 g.finish=function(){const T=this.tale,q=this.owner,s=T.end(NAME[q],q);this.show({back:T.back,end:q,facts:[]});this.tiles=[];this.ph='end';this.es=[s,SAY.end];this.ei=0;this.line=null;this.pause=0.5;};

 g.onDown=function(x,y){if(!this.live())return false;for(let i=0;i<this.tiles.length;i++){const tx=this.tileX(i);if(x>=tx-6&&x<=tx+202&&y>=this.tY-6){Sound.pop();this.answer(i);return true;}}return false;};
 g.targets=function(){if(!this.live())return [];return this.tiles.map((o,i)=>({id:'t'+i,x:this.tileX(i),y:this.tY,w:196,h:this.tH,o})).filter(q=>!q.o.gone).map(q=>({id:q.id,x:q.x,y:q.y,w:q.w,h:q.h}));};
 g.pick=function(id){this.answer(+id.slice(1));};

 g.update=function(dt){const rt=this.rt,sp=Math.max(0.8,rt.speed()),talk=rt.talkT>0,t=rt.turn;this.t+=dt;if(this.roll>0)this.roll=Math.max(0,this.roll-dt*2.6);if(this.up>0)this.up-=dt;if(this.glow>0)this.glow-=dt;
  if(this.crowd.hop>0)this.crowd.hop-=dt;if(this.crowd.shake>0)this.crowd.shake-=dt;if(this.her&&(this.her.t-=dt)<=0)this.her=null;if(this.say2){if(this.say2.late>0)this.say2.late-=dt;else if((this.say2.t-=dt)<=0)this.say2=null;}
  if(this.part){this.part.a=Math.min(1,(this.part.a||0)+dt*3);this.part.facts.forEach(f=>{if(f.on>0)f.on=Math.min(1,f.on+dt*2.8);});}
  for(const k of this.coins){k.t+=dt*1.7;if(k.t>=1&&!k.done){k.done=1;this.paid++;Sound.coin();}}this.coins=this.coins.filter(k=>k.t<1.05);
  this.tiles.forEach(o=>{if(o.slipT>0)o.slipT-=dt;const a=this.ph==='ask'||o.win?0:1;o.y+=(a-o.y)*Math.min(1,dt*12);});
  /* the cloth over the scroll, and his arm with the bowl */
  const lv=this.level,easy=!t||t.demo||rt.dir.slow||this.up>0||this.ph==='end'||this.ph==='title'||t.special&&this.fast,cover=easy||lv===1?0:lv===2?(this.ph==='ask'||this.ph==='groan'?1:0):1;this.cv+=(cover-this.cv)*Math.min(1,dt*7);const arm=this.ph==='ask'||this.ph==='good'||this.ph==='last'?1:0;this.out+=(arm-this.out)*Math.min(1,dt*9);
  if(t&&t.clock&&this.ph!=='ask'&&!t.done)t.clock.t=Math.max(t.clock.t,t.clock.max*(this.fast?0.7:1));
  if(this.line&&this.line.t&&(this.line.t-=dt)<=0&&!talk)this.line=this.ph==='ask'?{s:this.q,hide:!this.written()}:null;
  if(this.ph==='gap'){this.w-=dt;if(this.w<=0)this.next();}
  else if(this.ph==='title'){this.w-=dt;if(this.w<=0&&!talk){this.start(rt.turn);}}
  else if(this.ph==='tell'){this.min=(this.min||0)-dt;if(!talk&&this.min<=0){this.pause-=dt*(this.fast?2:1);if(this.pause<=0){this.pause=rt.auto&&!t.demo?0.03:0.22/sp;if(this.si<this.segs.length)this.tell(this.segs[this.si++]);else this.askNow();}}}
  else if(this.ph==='groan'){this.w-=dt;if(this.w<=0&&!talk)this.retell();}
  else if(this.ph==='good'){this.w-=dt;if(this.w<=0&&!talk){this.ph='gap';this.w=0.05;this.tiles=[];this.line=null;this.again=null;this.up=0;}}
  else if(this.ph==='last'){this.w-=dt;if(this.w<=0&&!talk)this.finish();}
  else if(this.ph==='end'){this.min=(this.min||0)-dt;if(!talk&&this.min<=0){this.pause-=dt;if(this.pause<=0){if(this.ei<2){const s=this.es[this.ei++];this.line={s};this.min=rt.auto?0.4:0.6+s.length*0.05;this.pause=0.35;S.speak(rt,[['lau',s]]);this.crowd.hop=0.6;if(this.ei===2){this.coin(9);Sound.right(6);}}else if(!this.gone){this.gone=1;rt.nextTurn();rt.endRound();}}}}
  this.auto(dt);this.fin.step(dt);};
 g.next=function(){const rt=this.rt,t=rt.nextTurn();if(!t){this.ph='over';rt.endRound();return;}if(t.demo){this.prologue();return;}
  if(!this.tale){this.newTale();this.show({back:this.tale.back,cast:2,facts:[]});this.ph='title';this.w=rt.auto?0.4:1.9;this.line={s:SAY.go};S.speak(rt,[['lau',SAY.go]]);return;}this.start(t);};
 g.start=function(t){this.again=null;if(t.special){while(this.pi<3){const w=pick(Object.keys(DO).filter(q=>q!==this.tale.key));this.newPart({word:{id:w}});}this.ending();}else if(this.pi>=3||t.phase==='again'&&this.pi>=0)this.memory(t);else this.newPart(t);};
 /* the example and the checks tap the tiles as she does */
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.talkT>0||rt.lockT>0)return;this.act+=dt;if(this.act<(rt.turn.demo?0.9:0.35))return;this.act=0;
  let i=this.tiles.findIndex(o=>o.ok);if(rt.auto&&rt.err&&!rt.turn.demo&&Math.random()<rt.err){const bad=this.tiles.map((o,j)=>j).filter(j=>!this.tiles[j].ok&&!this.tiles[j].gone);if(bad.length)i=pick(bad);}
  const x=this.tileX(i)+98,y=this.tY+this.tH*0.6;f.x=x+60;f.y=y-30;f.go([[x,y,0.14]],null,rt.turn.demo?170:460);};

 /* ---------- the picture ---------- */
 g.countPic=(c,x,y)=>{const im=pic(IT('bowl'));if(im)c.drawImage(im,52,0,52,40,Math.round(x-1),Math.round(y),23,18);};
 g.icon=(c,id,x,y,s,a)=>{const im=pic(IT('things'));if(!im)return;if(a!=null)c.globalAlpha=a;c.imageSmoothingEnabled=s!==48;c.drawImage(im,ICONS.indexOf(id)*48,0,48,48,x,y,s,s);c.globalAlpha=1;c.imageSmoothingEnabled=false;};
 g.cell=(c,who,col,x,y,s)=>{const im=pic(IT('people'));if(!im)return;s=s||112;c.imageSmoothingEnabled=s!==112;c.drawImage(im,Math.max(0,COLS.indexOf(col))*112,ROWS.indexOf(who)*112,112,112,x,y,s,s);c.imageSmoothingEnabled=false;};
 /* one thing told about one person, painted at x */
 g.paint=function(c,f,x,a,lit){c.save();c.globalAlpha=1;const w=Math.round(124*a);c.beginPath();c.rect(x-66,0,w+4,B.h);c.clip();const G=19;
  if(f.k==='can'||f.k==='cant')this.cell(c,f.who,f.w+(f.k==='cant'?'-no':''),x-56,G);else{this.cell(c,f.who,f.k==='like'?'like':'no',x-34,G);this.icon(c,f.w,x-62,66,48);if(f.k==='like')this.icon(c,'heart',x-50,38+(lit?Math.round(Math.sin(this.t*7)*2):0),26);else this.icon(c,'cross',x-59,69,42);}
  if(f.k==='cant')this.icon(c,'cross',x+24,8,30);c.restore();};
 g.scroll=function(c,p,dx){c.save();c.translate(B.x+dx,B.y);const bk=pic(IT('back')),T=this.tale;c.imageSmoothingEnabled=false;if(bk)c.drawImage(bk,0,p.back*135,360,135,0,0,360,135);const G=19;
  if(p.cast===2){['f','w','c','r'].forEach((q,i)=>this.cell(c,q,'stand',14+i*74,G+3));const s=T.title,w=textW(c,s,26,'J')+30;c.globalAlpha=0.9;R(c,180-w/2,3,w,28,'#f7ecd0');c.globalAlpha=1;R(c,180-w/2,3,w,1,'#a8402e');R(c,180-w/2,30,w,1,'#a8402e');text(c,s,180,18,26,'#6a2a20','center','J');}
  else if(p.end){const q=p.end,k=T.key;
   if(k==='flower'){this.cell(c,'r','stand',62,G);this.cell(c,q,'like',178,G);this.icon(c,'flower',160,56,48);}
   else if(k==='swim'){this.cell(c,q,'swim',74,G);this.cell(c,'r','swim',186,G);}
   else if(k==='row'){this.cell(c,'r','stand',150,G-19);this.cell(c,q,'row',118,G);}
   else{this.cell(c,q,k,70,G);this.cell(c,'r',k==='dance'?'dance':'stand',190,G);if(k==='cook')this.icon(c,'noodles',176,52,40);}
   const y=8+Math.round(Math.sin(this.t*5)*2);this.icon(c,'heart',k==='row'?96:166,y,30);}
  else if(p.mid==='b')this.cell(c,'b','like',124,G+1);
  else{const n=p.facts.length,xs=n>2?[64,180,298]:n===2?[72,288]:[180];
   if(p.cast)xs.splice(0,3,64,180,298);else if(p.pose){const a=p.icon?20:0;this.cell(c,'r',p.pose,124+a,G);if(p.icon==='flower')this.icon(c,'flower',116,58,48);else if(p.icon){c.fillStyle='#fffaf0';c.strokeStyle=INK;c.lineWidth=1.2;c.beginPath();c.ellipse(116,42,34,29,0,0,7);c.fill();c.stroke();[[146,64,5],[157,72,3]].forEach(q=>{c.beginPath();c.ellipse(q[0],q[1],q[2],q[2]*0.85,0,0,7);c.fill();c.stroke();});this.icon(c,p.icon,93,18,46);}}
   else if(!(n>2&&!p.hide&&p.facts[1].on>0))this.cell(c,p.mid,'stand',124,G);
   if(!p.hide)p.facts.forEach((f,i)=>{if(f.on>0)this.paint(c,f,xs[i],f.on,this.lit===f);});}
  c.restore();};
 g.crowdDraw=function(c,t){const v=this.rt.vw,k=this.ck,gap=84,cb=this.cb,hop=this.crowd.hop>0?Math.abs(Math.sin(this.crowd.hop*13)):0,sh=this.crowd.shake>0?Math.sin(this.crowd.shake*26)*3:0,rows=this.ex>110?[[cb-66,k*0.92,42],[cb,k,0]]:[[cb,k,0]];
  rows.forEach(([y,kk,dx],r)=>{for(let i=-7;i<=7;i++){const x=320+i*gap+dx;if(x<-v.l-40||x>640+v.r+40)continue;const j=((i+5+(rows.length-1-r)*4)%CROWD.length+CROWD.length)%CROWD.length,who=r===0&&rows.length>1&&CROWD[j]==='her'?'ming':CROWD[j],im=pic('assets/characters/char-song-'+who+'-walk.png');if(!im)continue;const ph=(i*7+r*3)%5;c.drawImage(im,0,192,48,64,Math.round(x-24*kk+sh*(i%2?1:-1)),Math.round(y-47*kk-hop*(4+ph)+Math.sin(t*1.6+ph)*0.8),48*kk,64*kk);}
   const b=pic(IT('bench'));if(b)c.drawImage(b,-130,y+2);if(b&&v.l>120){c.drawImage(b,-1030,y+2);}});};
 g.wrap=function(c,s,w,z){if(textW(c,s,z)<=w)return [s];const a=s.split(' ');let b=null,bd=1e9;for(let i=1;i<a.length;i++){const p=a.slice(0,i).join(' '),q=a.slice(i).join(' '),d=Math.max(textW(c,p,z),textW(c,q,z));if(d<bd){bd=d;b=[p,q];}}return b;};
 g.tilesDraw=function(c,t){const z=this.z>1?16:14.5;this.tiles.forEach((o,i)=>{const x=this.tileX(i),y=Math.round(this.tY+o.y*90+(o.slipT>0?Math.sin(o.slipT*30)*2:0));if(o.y>0.97)return;const hot=o.ok&&(this.glow>0||o.win),dim=o.gone&&!(o.slipT>0);
   panel(c,x,y,196,this.tH,o.win?'#d6f2c4':hot?(Math.sin(t*8)>0?'#ffe79a':'#ffd45a'):o.slipT>0?'#ffd9cf':dim?'#d8c8a8':'#fff8e6',{foot:o.win?'#8cc474':hot?'#d99a1c':o.gone?'#b8a47e':'#e3cfa6'});const ls=this.wrap(c,o.s,180,z);ls.forEach((s,j)=>text(c,s,x+98,y+this.tH/2-1+(j-(ls.length-1)/2)*(z+2.5),z,dim?'#9a8560':INK,'center'));
   if(o.gone){const w=Math.max(...ls.map(s=>textW(c,s,z)));ls.forEach((s,j)=>R(c,x+98-w/2,y+this.tH/2-1+(j-(ls.length-1)/2)*(z+2.5),w,1.6,'#b0402e'));}});};
 g.draw=function(c,t){const rt=this.rt,v=rt.vw,turn=rt.turn;S.back(this,c,ROOM,{y:0,low:36});
  /* the scroll: the next part rolls in from the right */
  c.save();c.beginPath();c.rect(B.x,B.y,B.w,B.h);c.clip();const e=this.roll*this.roll*(3-2*this.roll);if(this.old&&this.roll>0)this.scroll(c,this.old,-B.w*(1-e));if(this.part)this.scroll(c,this.part,this.old&&this.roll>0?B.w*e:0);c.restore();
  if(this.cv>0.02){const im=pic(IT('cover')),h=Math.round(143*this.cv);if(im)c.drawImage(im,0,150-h,372,h,B.x-6,B.y-5,372,h);R(c,B.x-6,B.y-6,372,2,INK);
   /* the story's name on the cloth, and which part this is */
   if(this.tale&&this.level>1){const s=this.tale.title,w=Math.max(96,textW(c,s,24,'J')+34),y=B.y-143*(1-this.cv)+44;c.save();c.beginPath();c.rect(B.x-6,B.y-4,372,143);c.clip();for(const d of [-1,1])R(c,442+d*(w/2-14),y-60,1.4,62,'#e8cf8a');P.wood(c,442-w/2,y,w,46);text(c,s,442,y+15,24,'#ffe9b0','center','J');for(let i=0;i<5;i++){const n=turn&&turn.special||this.ph==='end'?4:this.pi;R(c,442-34+i*15,y+32,8,5,INK);R(c,442-33+i*15,y+33,6,3,i<=n?'#ffc93c':'#54301a');}c.restore();}}
  /* Grandpa Liu behind his table */
  const k=0.42,im=pic(LIU),on=rt.speaking>0&&this.line,bob=on?Math.round(Math.abs(Math.sin(t*8))*2):0,happy=this.ph==='good'||this.ph==='end'?Math.round(Math.abs(Math.sin(t*6))*3):0,ly=72+Math.min(8,this.top);if(im){c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,140-112*k,ly-bob-happy,204*k,400*k);c.imageSmoothingEnabled=false;}
  const tb=pic(IT('table'));if(tb)c.drawImage(tb,46,150);
  const o=this.out,bo=pic(IT('bowl')),ar=pic(IT('arm')),bx=200+14*o,by=140+8*o-(o>0.9&&this.ph==='ask'?Math.round(Math.abs(Math.sin(t*3))*2):0),full=this.paid>=4?2:this.paid>0?1:0;if(ar&&o>0.05){c.globalAlpha=Math.min(1,o*2);c.drawImage(ar,130+38*o,by-1);c.globalAlpha=1;}if(bo)c.drawImage(bo,full*52,0,52,40,Math.round(bx),Math.round(by),52,40);
  /* the tea boy passes when there is room behind the benches */
  if(this.ex>60){const T0=(t%19)/19,x=-v.l-40+(v.W+80)*T0*1.6,fb=pic('assets/characters/char-song-fai-walk.png');if(fb&&x<640+v.r+40){const kk=1.3,yy=this.ex>110?272:258;c.drawImage(fb,(1+Math.floor(t*6)%3)*48,128,48,64,Math.round(x),yy-62*kk+20,48*kk,64*kk);}}
  this.crowdDraw(c,t);
  for(const q of this.coins){if(q.t<0)continue;const p=Math.min(1,q.t),x=q.x+(bx+26-q.x)*p,y=q.y+(by+12-q.y)*p-Math.sin(p*Math.PI)*70;c.fillStyle=INK;c.beginPath();c.ellipse(x,y,8,8*Math.abs(Math.cos(q.t*14+q.k*6))+1.5,0,0,7);c.fill();c.fillStyle='#f0b63c';c.beginPath();c.ellipse(x,y,6.6,6.6*Math.abs(Math.cos(q.t*14+q.k*6))+0.6,0,0,7);c.fill();R(c,x-1.6,y-1.6,3.2,3.2,'#7a4a18');}
  this.tilesDraw(c,t);
  /* who says what */
  const ln=this.line;if(ln)S.bubble(c,rt,{x:140,y:Math.max(71+this.top,ly-bob),text:ln.s,shown:!ln.hide||!!(turn&&turn.hint&&this.ph==='ask'),p:this.ph==='ask'&&turn&&!turn.demo?S.left(rt):null,min:6,max:634});
  const hx=who=>320+who*84,cy=this.cb-47*this.ck;if(this.her)S.bubble(c,rt,{x:hx(this.her.who)+(this.her.who?-0:0),y:cy+2,text:this.her.s,shown:true,min:6,max:634});if(this.say2&&!(this.say2.late>0)&&!this.her)[[-2,0],[1,1],[3,2]].forEach(([i,j])=>{if(this.say2.t<1.1-j*0.12)S.bubble(c,rt,{x:hx(i),y:cy+2+(j%2)*5,text:this.say2.s,shown:true,min:6,max:634});});
  this.fin.draw(c);};
 /* every line this game can say, for the voice list (game/tools/minigame-lines.js) */
 g.allLines=function(){const o=new Set(),n=new Set([SAY.then,SAY.oh]);for(const w of ['f','w','c']){for(const k in THING)o.add(fact(w,'like',k)).add(fact(w,'no',k));for(const k in DO)o.add(fact(w,'can',k)).add(fact(w,'cant',k));}
  for(const w of ['f','w','c','r']){for(const k in THING)o.add(ask(w,'like',k));for(const k in DO)o.add(ask(w,'can',k));o.add(askWhat(w));}
  for(const k in START)START[k].forEach(s=>o.add(s));TALES.forEach(T=>{o.add(T.come).add(T.s);for(const q in NAME)o.add(T.end(NAME[q],q));});for(const k in SAY)if(k!=='thanks')o.add(SAY[k]);
  for(const p of ['he','she','it'])for(const [y,x] of [['does',"doesn't"],['can',"can't"]])n.add('Yes, '+p+' '+y+'.').add('No, '+p+' '+x+'.');
  return [...o].map(s=>['lau',s]).concat([...n].map(s=>['nar',s]));};
 return g;
});
})();
