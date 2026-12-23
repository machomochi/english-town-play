/* EnglishTown mini-game: The Interpreter (April, the Medicine Hall in Chang'an's West Market, with Doctor An). A word machine, built
   22 December 2026 in a modern clinic, moved to Chang'an on 23 December (pictures: tools/april_people.py, tools/april_rooms.py).
   Half the West Market comes from far away and speaks no English. A patient shows what is wrong in pictures; Doctor An asks Chloe: "What's wrong
   with him?" She spins big word wheels up and down until they make the sentence, then pulls the lever, and Chloe says it for him:
   "His knee hurts." the doctor acts on exactly what was said.
     - Right: the doctor brings the right thing, and the patient knows two words of English: "Thank you!"
     - A real sentence that is not true: the doctor kindly does the wrong thing (soup for someone who is thirsty), or looks at the wrong
       person ("Oh, not her. Him!").
     - True, but not what the doctor asked (level 3): "Thank you, but..." and she asks again.
     - Not a sentence ("He are tired."): Chloe never says it aloud; the doctor says "Sorry?" and the wheel that is wrong shakes.
     Each costs one heart a question at most; then the doctor's question is written, and after two misses the right word lights up.
   The faces above the pictures show who it is about. The wheels hold the slips of plans/04-april/april-plan.md section 5 and start on wrong
   words. judge() reads any sentence the wheels can make; deal() only keeps a question where exactly one of them is right.
   The clock is the window: people come and wait outside until it is full. Then Chloe says it herself, one heart gone.
   Levels: 1 the question is written, one patient, two wheels move; 2 three wheels, "they", "their", and a friend beside the patient;
   3 the question is only heard, and the pictures show two things: only one is the answer.
   Keys: the arrows go to the top or bottom of a wheel or the lever, E turns it or pulls.
   Words: by id through S.take (ONLY says which of April's words the game can ask). Pictures: the Medicine Hall, the market lane, people in Tang dress, cards.
   Parts of this file: words and lines, questions, the machine, a turn, her hand, drawing.
   Needs minigames.js, parts.js and stage.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,wood,plate,INK,GOLD}=P;

/* ---------------- words and lines ---------------- */
const STATE=['tired','hungry','thirsty','cold'],PART=['head','back','knee','foot','hand','arm','tooth','stomach'],MANY={foot:'feet',knee:'knees',hand:'hands',eye:'eyes'},ILL=['fever','headache','cough'];
/* the ages, each with the number that sounds almost the same */
const AGE={eighteen:'eighty',eighty:'eighteen',thirty:'thirteen',thirteen:'thirty',forty:'fourteen',fourteen:'forty'};
const SUBJ={he:'He',she:'She',they:'They'},POSS={he:'His',she:'Her',they:'Their'},OBJ={he:'him',she:'her',they:'them'},BE=w=>w==='they'?'are':'is';
/* which of April's words a question can be about; 1: from level 1 */
const ONLY={he:1,she:1,his:1,her:1,tired:1,hungry:1,thirsty:1,stomach:1,hurt:1,fever:1,headache:1,years:1,they:2,their:2,is:2,are:2};
/* the word in the word list that a word on a wheel stands for */
const idOf=w=>({hurts:'hurt',pain:'hurt',feet:'foot',knees:'knee',hands:'hand',eyes:'eye','a fever':'fever','a headache':'headache','a cough':'cough','years old':'years'})[w]||w.toLowerCase();
const ASK=q=>q.what==='age'?'How old is '+q.who+'?':"What's wrong with "+OBJ[q.who]+'?';
/* what the doctor brings for it, and says */
const GIVE={/* pictures: april_things.py */tired:['tea','Sit down. Have some hot tea.'],hungry:['soup','Here, have some soup.'],thirsty:['water','Here, have some water.'],cold:['robe','Here, put this robe on.'],pain:['herbs','These herbs are good for that.'],
 stomach:['tea','This tea is good for your stomach.'],fever:['bowl','Drink this, and rest.'],headache:['cloth','Put this cool cloth on your head.'],cough:['herbs','These herbs are good for a cough.'],age:[null,'Thank you. I am writing that down.']};
const WRONG="Oh, that's not it? Sorry!",AGE_NO="Really? That can't be right.",WHO='Sorry, who?',AGAIN='Sorry? Can you say that again?',NOW='Sorry? It hurts now, right?',BUT='Thank you, but...';
const NOBODY={he:'He? Who is he?',she:'She? Who is she?',they:'They? There is only one person here.'},NOT={he:'Oh, not her. Him!',she:'Oh, not him. Her!',they:'Oh, both of them!',one:'Oh, just one of them!'};
const THANKS='Thank you!';

/* ---------------- people and pictures ---------------- */
const A='assets/april/',ROOM=A+'bg-medicine.png',LANE=A+'bg-market.png',DOC=A+'soft-dran.png',HER=A+'soft-aluo.png',IT=k=>A+'thing-'+k+'.png';
/* the patients, all from the market: he or she, how old, whose voice says "Thank you!" (every painted person is 260 x 430, the middle at 130) */
const CAST=[{id:'grandpa',g:'he',age:'eighty',v:'liu'},{id:'camel',g:'he',age:'forty',v:'qiao'},{id:'wine',g:'he',age:'thirty',v:'gatelau'},{id:'soldier2',g:'he',age:'eighteen',v:'guard'},
 {id:'dancer',g:'she',age:'eighteen',v:'sis3'},{id:'singer',g:'she',age:'thirty',v:'sis2'},{id:'weaver',g:'she',age:'forty',v:'sis1'}];
const fig=p=>A+'fig-'+p.id+'.png';
/* the ones who wait in the lane outside: small copies of painted people, so nobody there wears modern clothes */
const WAIT=['merchant','maid2','soldier','kiteyu','uncle','singer','husband','gongsun'];

/* ---------------- questions ---------------- */
/* a question: {k, who, what:'wrong'|'age', people:[{p, facts}], wheels:[{words, right, set}], tail, answer}. facts: {wrong:[kind, value], age} */
/* what a sentence on the wheels means, in this scene: {ok} or {why, w: the wheel to look at, who, kind, value} */
function judge(ws,q){
 const [a,b,c0,d]=ws,sub=Object.keys(SUBJ).find(k=>SUBJ[k]===a),pos=Object.keys(POSS).find(k=>POSS[k]===a),verb={is:1,are:1,has:1,have:1}[b];let who,kind,val,wi;
 if(verb){
  if(!sub)return {why:'who',w:0};who=sub;
  if(/^a /.test(c0)){if(b!==(who==='they'?'have':'has'))return {why:'again',w:1};kind='ill';val=c0.slice(2);}
  else{if(b!==BE(who))return {why:'again',w:1};if(d&&d!=='years old')return {why:'again',w:3};kind=AGE[c0]?'age':'state';val=c0;}wi=2;}
 else{
  if(!pos)return {why:'who',w:0};who=pos;const one=Object.keys(MANY).find(k=>MANY[k]===b),part=one||b;
  if(c0!==(one?'hurt':'hurts'))return {why:c0==='hurt'?'now':'again',w:2};kind='pain';val=part;wi=1;}
 const has=x=>kind==='age'?x.p.age===val&&x.showAge:!!x.wrong&&x.wrong[0]===kind&&x.wrong[1]===val,of=w=>w==='they'?(q.people.length>1?q.people:[]):q.people.filter(x=>x.p.g===w),out={who,kind,val};
 const t=of(who),yes=t.length&&t.every(has),what=kind==='age'?'age':'wrong';
 if(yes&&who===q.who&&what===q.what)return Object.assign(out,{ok:true});
 /* both of them are tired, and she only said it about him: that is not a wrong sentence, but not the whole answer */
 if(yes&&(what!==q.what||q.who!=='they'))return Object.assign(out,{why:'but',w:what!==q.what?wi:0});
 const right=of(q.who).every(has);
 if(who!==q.who&&(right||!t.length))return Object.assign(out,{why:'person',w:0});
 return Object.assign(out,{why:'value',w:wi});}
const every=q=>q.wheels.reduce((o,w)=>{const n=[];o.forEach(a=>w.words.forEach(s=>n.push(a.concat(s))));return n;},[[]]);
const sayOf=(ws,q)=>ws.join(' ')+(q.tail?' '+q.tail:'')+'.';
const some=(list,no,n)=>shuffle(list.filter(x=>no.indexOf(x)<0)).slice(0,n);
/* the wheels of each kind of sentence; set: the wheel that stands still at level 1 */
function wheels(k,who,val,lv,also){const w=(words,right,set)=>({words:shuffle([...new Set(words)]),right,set:!!set&&lv===1});
 const o=who==='he'?'she':'he',first=who==='they'?['They','Their','He','She']:lv===1||k!=='state'?['He','She','His','Her']:[SUBJ[who],SUBJ[o],'They',POSS[who]];
 if(k==='pain'){const pl=who==='they',v=pl?MANY[val]:val,rest=pl?Object.keys(MANY).map(x=>MANY[x]):PART;return [w(pl?['Their','They','His','Her']:['His','Her','He','She'],POSS[who]),w([v].concat(also||[],some(rest,[v].concat(also||[]),3-(also?1:0))).slice(0,4),v),w(['hurts','hurt','pain'],pl?'hurt':'hurts',1)];}
 if(k==='ill')return [w(['He','She','His','Her'],SUBJ[who]),w(['has','have','is'],'has',1),w(ILL.map(x=>'a '+x),'a '+val)];
 if(k==='age'){const three=[val,AGE[val]].concat(also&&also!==AGE[val]?[also]:some(Object.keys(AGE),[val,AGE[val]],1));return [w(['He','She','His','Her'],SUBJ[who]),w(['is','has','are'],'is',1),w(three,val)];}
 /* one person, two facts: an age and a feeling on the same wheel */
 if(k==='mix')return [w(['He','She','His','Her'],SUBJ[who]),w(['is','has','are'],'is'),w([val,also[0]].concat(AGE[val]?[AGE[val]]:[],AGE[also[0]]?[AGE[also[0]]]:[],some(STATE,[val,also[0]],1)),val)];
 return [w(first,SUBJ[who]),w(['is','are','has'],BE(who),1),w([val].concat(also||[],some(STATE,[val].concat(also||[]),3-(also?1:0))).slice(0,4),val)];}
const KIND=[0,['state','state','pain','pain','ill','age'],['state','both','pain','feet','ill','age','both','feet'],['mix','mix','two','two','twopain','ages','twoill','both','feet']];
function deal1(lv,avoid){
 const k=pick(KIND[lv]),pool=CAST.filter(p=>avoid.indexOf(p.id)<0),a=pick(pool),pairOf=p=>pick(CAST.filter(x=>x.g!==p.g&&(avoid.indexOf(x.id)<0||pool.length<3))),me=(p,wrong,age)=>({p,wrong:wrong||null,showAge:!!age});
 let q;const base=(k2,who,what,people,wh,tail)=>({k:k2,who,what,people,wheels:wh,tail:tail||''});
 if(k==='both'||k==='feet'){const b=pairOf(a),v=k==='both'?pick(STATE):pick(Object.keys(MANY)),kd=k==='both'?'state':'pain';q=base(k,'they','wrong',[me(a,[kd,v]),me(b,[kd,v])],wheels(kd,'they',v,lv));}
 else if(k==='mix'){const s=pick(STATE),age=Math.random()<0.5;q=base(k,a.g,age?'age':'wrong',[me(a,['state',s],1)],wheels('mix',a.g,age?a.age:s,lv,[age?s:a.age]));}
 else if(k==='two'||k==='twopain'||k==='twoill'){const b=pairOf(a),kd=k==='two'?'state':k==='twopain'?'pain':'ill',[v,u]=shuffle(kd==='state'?STATE:kd==='pain'?PART:['fever','headache']);q=base(k,a.g,'wrong',[me(a,[kd,v]),me(b,[kd,u])],wheels(kd,a.g,v,lv,kd==='ill'?null:[u]));}
 else if(k==='ages'){const b=pairOf(a);if(a.age===b.age)return null;q=base(k,a.g,'age',[me(a,null,1),me(b,null,1)],wheels('age',a.g,a.age,lv,b.age));q.wheels.push({words:shuffle(['years old','year old','years']),right:'years old',set:false});}
 else{const v=k==='state'?pick(STATE):k==='pain'?pick(PART):k==='ill'?pick(['fever','headache']):a.age,people=[me(a,k==='age'?null:[k,v],k==='age')];if(lv===2&&Math.random()<0.6)people.push(me(pairOf(a)));q=base(k,a.g,k==='age'?'age':'wrong',people,wheels(k,a.g,v,lv),k==='age'?'years old':'');}
 if(q.people.some(x=>!x.p))return null;
 q.main=q.people[0];q.answer=q.wheels.map(w=>w.right);if(q.people.length>1&&Math.random()<0.5)q.people.reverse();
 if(every(q).filter(ws=>judge(ws,q).ok).length!==1||!judge(q.answer,q).ok)return null;
 q.ids=[...new Set(q.wheels.map(w=>idOf(w.right)))].concat(q.tail?['years']:[]);return q;}
/* a question with this word in its answer, not the same people or sentence again */
function deal(lv,id,last){let best=null;for(let i=0;i<220;i++){const q=deal1(lv,i<160&&last?last.ids:[]);if(!q)continue;const s=sayOf(q.answer,q);if(last&&last.said.indexOf(s)>=0&&i<150)continue;best=q;if(q.ids.indexOf(id)>=0&&(i>60||!last||q.k!==last.k))return q;}return best;}

const X0=216,LX=572; /* where the machine and its lever begin */
const mod=(a,n)=>((a%n)+n)%n;

MiniGames.titles.interpreter='The Interpreter';
MiniGames.register('interpreter',function(){
 const g={rulebook:true,controls:'tap',view:{minH:288},voice:'dran',capX:376,clock:[0,30,32,30],cfg:{warm:2,rush:7},minWords:6,maxWords:10,title:'THE INTERPRETER',
  card:{face:A+'face-dran.png',host:'Doctor An',goal:'Spin the words. Speak for the patient.'},_judge:judge,_deal:deal,_every:every,_say:sayOf};
 const entry=id=>{const w=Object.assign({},S.word(id)||{id,t:id});w.draw=w.pic===true?(c,x,y,s)=>S.cover(c,S.card(id),x,y,12*s,12*s):S.hearIcon;return w;};
 g.makeWords=function(list,ctx,opts){const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));
  const all=S.take(list,ctx,{only:w=>ONLY[w.id]&&ONLY[w.id]<=lv,n:16,month:4}),must=lv>1?['they','their','are','is']:['he','she','his','her'],first=all.filter(w=>must.indexOf(w.id)>=0);
  this.cfg={warm:2,rush:[0,6,7,8][lv]};return shuffle(first.concat(all.filter(w=>first.indexOf(w)<0)).slice(0,10));};
 g.init=function(rt){this.rt=rt;this.fin=new S.Finger(this);this.q=null;this.st='wait';this.stT=0.4;this.t0=0;this.pull=0;this.grab=null;this.last=null;this.crowd=[];this.crowdN=0;this.item=null;this.line=null;this.her=0;this.act=0;this.plan=null;this.wheels=[];
  S.preload([ROOM,LANE,DOC,HER].concat(['tea','thirsty','water','robe','herbs','bowl','cloth','cold','fever'].map(IT)).concat(CAST.map(fig),STATE.map(cardOf),PART.filter(p=>p!=='stomach').map(cardOf),CAST.map(p=>S.card(p.age)),[S.card('eye')],WAIT.map(w=>A+'fig-'+w+'.png')));this.onView(rt.vw);};

 /* ================= where everything is ================= */
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),mh=Math.max(134,Math.min(200,Math.round((fl-44)*0.45)));
  this.top=Math.round(v.top)+42;this.mb=fl-5;this.mt=this.mb-mh;this.edge=147-S.shift(this.rt,20);     /* edge: the back of the counter */
  this.dy=this.mt+10;this.dh=mh-22;this.yc=this.dy+this.dh/2;this.row=this.dh/2*1.04*0.66;
  this.figH=Math.round(Math.min(250,fl-this.top-30));
  const low=Math.min(this.mt-4,this.edge+34),wh=Math.min(64,low-this.top-46);this.win={x:440,y:this.top+2,w:190,h:Math.max(46,wh)};this.low=low;
  if(this.q)this.fit();this.grab=null;if(this.fin)this.fin.stop();};
 /* the wheels as wide as their longest word */
 g.fit=function(){const c=this.rt.c,q=this.q,av=LX-10-(X0+12),tail=q.tail;let fs=this.dh>140?26:22,ws,tw;c.save();
  for(;;fs--){tw=tail?textW(c,tail,Math.min(fs,18))+22:0;ws=this.wheels.map(w=>Math.max(62,Math.max(...w.words.map(s=>textW(c,s,fs)))+20));if(fs<=14||ws.reduce((a,b)=>a+b,0)+tw+(ws.length-1)*7<=av)break;}
  c.restore();const sum=ws.reduce((a,b)=>a+b,0)+tw+(ws.length-1)*7,add=Math.min(34,Math.max(0,(av-sum)/ws.length));let x=X0+12+Math.max(0,(av-sum-add*ws.length)/2);this.fs=fs;
  this.wheels.forEach((w,i)=>{w.x=Math.round(x);w.w=Math.round(ws[i]+add);x+=w.w+7;});this.tail=tail?{s:tail,x:Math.round(x),w:Math.round(tw)}:null;};

 /* ================= a turn ================= */
 g.newTurn=function(t){const rt=this.rt,q=this.q=deal(this.level,t.word.id,this.last),said=(this.last?this.last.said:[]).concat(sayOf(q.answer,q)).slice(-6);this.last={ids:q.people.map(x=>x.p.id),said,k:q.k};
  if(q.ids.indexOf(t.word.id)<0){const id=q.ids.find(i=>rt.words.some(w=>w.id===i));if(id)t.word=rt.words.find(w=>w.id===id);}
  /* no wheel that moves starts on its right word */
  this.wheels=q.wheels.map(w=>{const right=w.words.indexOf(w.right),n=w.words.length,at=w.set?right:mod(right+1+Math.floor(Math.random()*(n-1)),n);return {words:w.words,right,set:w.set,p:at,goal:at,v:0,shake:0,lit:0,hold:null,click:at};});
  this.fit();const n=q.people.length;q.people.forEach((x,i)=>{x.x=n>1?(i?153:62):104;x.no=0;x.hop=0;});
  this.in=0;this.out=0;this.tell=false;this.help=false;this.wrongs=0;this.item=null;this.line=null;this.plan=null;this.act=0;this.go('come');this.ask();};
 g.go=function(st){this.st=st;this.stT=0;};
 g.speak=function(parts,show){this.line=show||null;S.speak(this.rt,parts,this.rt.turn&&this.rt.turn.slow||this.rt.dir.slow);};
 g.ask=function(){this.speak([['dran',ASK(this.q)]]);};
 g.onHear=function(){if(this.live())this.ask();};
 g.onHint=function(){const t=this.rt.turn;if(!this.live()||!t||t.hint)return;this.rt.hint(t);this.help=true;this.ask();};
 g.live=function(){const t=this.rt.turn;return this.st==='play'&&!!t&&!t.done&&!this.rt.ending&&!this.rt.noMore;};
 g.words=function(){return this.wheels.map(w=>w.words[mod(Math.round(w.goal),w.words.length)]);};
 g.send=function(){if(!this.live())return;const q=this.q,ws=this.words(),j=this.res=judge(ws,q);this.grab=null;this.wheels.forEach(w=>{w.hold=null;});this.said=sayOf(ws,q);this.pull=1;this.her=1;this.item=null;this.go('say');
  Sound.tone(170,0.12,'square',0.05,90);Sound.tone(720,0.1,'triangle',0.06,null,0.12);
  /* a sentence that is not English is never said aloud: only a mumble */
  if(j.ok||j.kind)this.speak([['nar',this.said]]);else{this.line=null;this.rt.speaking=0;[300,250,280,220].forEach((f,i)=>Sound.tone(f,0.09,'triangle',0.05,null,0.1+i*0.1));}};
 g.react=function(){const rt=this.rt,q=this.q,j=this.res,t=rt.turn,k=j.kind==='pain'?(j.val==='stomach'?'stomach':'pain'):j.kind==='age'?'age':j.val,give=GIVE[k];this.her=0;
  const to=w=>w==='they'?q.people:q.people.filter(x=>x.p.g===w),bring=(ppl)=>{if(give&&give[0]&&ppl.length)this.item={id:give[0],to:ppl,t:0,back:0};};
  if(j.ok){bring(to(q.who));this.speak([['dran',give[1]]],give[1]);this.go('good');const clear=!t.missed&&!t.hint;if(clear&&!t.demo)q.ids.forEach(id=>{if(S.word(id))rt.test(id,true);});this.landed=false;return;}
  /* wrong: what the doctor does with it */
  let say=[],w=j.w;const pair=q.people.length>1;
  if(j.why==='value'){const p=to(j.who);if(j.kind==='age')say=[AGE_NO];else{bring(p);say=[give[1],WRONG];}}
  else if(j.why==='person'){const p=to(j.who);if(!p.length)say=[NOBODY[j.who]];else{if(j.kind!=='age')bring(p);say=[q.who==='they'?NOT.they:j.who==='they'?NOT.one:NOT[q.who]];}}
  else if(j.why==='but')say=q.who==='they'&&j.who!=='they'?[NOT.they]:[BUT,ASK(q)];
  else say=[j.why==='who'?WHO:j.why==='now'?NOW:AGAIN];
  const wh=this.wheels[w],word=idOf(wh.words[wh.right]);wh.shake=0.9;this.bad=w;this.wrongs++;rt.fxWrong(wh.x+wh.w/2,this.yc+8);
  if(!t.missed&&!t.demo){if(S.word(word)){if(word!==t.word.id){const e=entry(word);t.word=e;if(!rt.dir.met.some(m=>m.id===word))rt.dir.met.push(e);}}rt.markMiss(t);}
  if(this.item)this.item.no=1;else to(j.who||q.who).forEach(x=>{if(j.kind)x.no=0.8;});
  this.lines=say;this.speak(say.map(s=>['dran',s]),say[0]);this.sayT=0;this.go('bad');};
 g.onTimeUp=function(){this.grab=null;this.fin.stop();this.her=0;this.item=null;this.wheels.forEach(w=>{w.hold=null;w.goal=w.p+near(w.right-w.p,w.words.length);w.lit=9;});this.go('show');};
 const near=(d,n)=>{d=mod(d,n);return d>n/2?d-n:d;};

 g.update=function(dt){const rt=this.rt,q=this.q,t=rt.turn,pace=Math.max(0.85,rt.speed()),quiet=!(rt.talkT>0);this.stT+=dt;this.t0+=dt;
  if(t&&t.clock&&!t.timeUp&&!t.done&&this.st!=='play'&&quiet)t.clock.t=Math.min(t.clock.max,t.clock.t+dt); /* her time stops while the others talk and act */
  for(const w of this.wheels)this.spin(w,dt);
  if(this.pull>0&&this.st!=='play')this.pull=Math.max(0,this.pull-dt*2.4);
  if(q)q.people.forEach(x=>{if(x.no>0)x.no-=dt;if(x.hop>0)x.hop-=dt;});
  if(this.item){const i=this.item;i.t+=dt*1.9*pace;if(i.t>=1&&!i.hit){i.hit=1;if(i.no){i.to.forEach(x=>{x.no=0.9;});Sound.boing();}else Sound.place();}if(i.no&&i.t>2.6)i.back+=dt*3;}
  if(this.st==='come'){this.in=Math.min(1,this.in+dt*2.4*pace);if(this.in>=1)this.go('play');}
  else if(this.st==='say'){if(quiet&&this.stT>(this.res.kind?1:0.9))this.react();}
  else if(this.st==='good'){
   if(!this.landed&&(!this.item||this.item.t>=1)&&this.stT>0.4){this.landed=true;const m=q.people.filter(x=>q.who==='they'||x.p.g===q.who),x=m[0];m.forEach(y=>{y.hop=0.3;});rt.fxRight(x.x+30,this.fl-this.figH+46);if(t.special)rt.fxHearts(x.x,this.fl-this.figH+30);if(!t.done)rt.endTurn(t);}
   if(this.landed&&quiet&&this.stT>1.3/pace&&!this.thx){this.thx=true;this.stT=0;this.speak([[this.q.main.p.v,THANKS]],this.line);this.line=null;}
   else if(this.thx&&quiet&&this.stT>0.8/pace){this.thx=false;this.item=null;this.go('leave');}}
  else if(this.st==='bad'){this.sayT+=dt;if(this.lines.length>1&&this.line===this.lines[0]&&(rt.opts.silent?this.sayT>1.1:this.sayT>0.8+this.lines[0].length*0.065))this.line=this.lines[1];
   if(quiet&&this.stT>(this.item?2.1:1.6)&&(this.lines.length<2||this.sayT>2)){this.line=null;this.item=null;this.tell=true;if(this.wrongs>1)this.wheels[this.bad].lit=99;this.act=0;this.plan=null;this.go('play');}}
  else if(this.st==='show'){if(this.stT>0.9&&!this.her){this.her=1;this.pull=1;this.said=sayOf(q.answer,q);this.speak([['nar',this.said]]);this.shown=this.stT;}else if(this.her&&quiet&&this.stT>this.shown+1.4){this.her=0;rt.endTurn(t);this.go('leave');}}
  else if(this.st==='leave'){this.out+=dt*2.6*pace;if(this.out>=1){this.q=null;this.item=null;this.wheels.forEach(w=>{w.lit=0;});this.go('wait');}}
  else if(this.st==='wait'&&this.stT>0.15&&!rt.ending){const n=rt.nextTurn();if(n)this.newTurn(n);else this.go('over');}
  this.queue(dt,pace);this.auto(dt);this.fin.step(dt);};
 /* the people waiting outside: one more for every sixth of her time */
 g.queue=function(dt,pace){const left=S.left(this.rt),w=this.win,gap=(w.w-22)/6,on=this.q&&this.st!=='leave'&&this.st!=='wait',want=!on?1:left==null?2:Math.min(6,1+Math.floor((1-left)*5.99));
  const a=this.crowd;let inn=a.filter(p=>!p.off);if(inn.length<want&&!a.some(p=>!p.off&&p.x>w.w-6))a.push({who:WAIT[this.crowdN++%WAIT.length],x:w.w+24});else if(inn.length>want)inn[0].off=1;
  inn=a.filter(p=>!p.off);a.forEach(p=>{const to=p.off?-30:18+gap*inn.indexOf(p),d=to-p.x,v=74*pace*dt;p.moving=Math.abs(d)>1;p.x+=Math.abs(d)<v?d:Math.sign(d)*v;if(p.moving)p.d=(p.d||0)+v;});this.crowd=a.filter(p=>!(p.off&&p.x<=-29));};

 /* ================= the wheels ================= */
 g.spin=function(w,dt){if(w.shake>0)w.shake-=dt;const n=Math.max(1,Math.ceil(dt/0.012)),d=dt/n;
  for(let i=0;i<n;i++){if(w.hold!=null){const o=w.p;w.p+=(w.hold-w.p)*Math.min(1,d*26);w.v=w.v*0.8+(w.p-o)/d*0.2;}else{w.v+=((w.goal-w.p)*190-w.v*19)*d;w.p+=w.v*d;}}
  if(w.hold==null&&Math.abs(w.goal-w.p)<0.004&&Math.abs(w.v)<0.05){w.p=w.goal;w.v=0;}
  const at=Math.round(w.p);if(at!==w.click){w.click=at;Sound.tone(210,0.035,'square',0.05,120);Sound.tone(1500,0.015,'square',0.018);}};
 g.turn=function(i,by){const w=this.wheels[i];if(!w||w.set)return;w.goal=Math.round(w.goal)+by;Sound.pop();};
 g.boxOf=function(w){return {x:w.x-3,y:this.dy,w:w.w+6,h:this.dh};};
 g.lever=function(){return {x:LX,y:this.mt+6,w:60,h:this.mb-this.mt-12};};
 g.wheelAt=function(x,y){return this.wheels.findIndex(w=>{const b=this.boxOf(w);return !w.set&&x>=b.x&&x<=b.x+b.w&&y>=b.y-8&&y<=b.y+b.h+8;});};

 /* ================= her hand ================= */
 g.onDown=function(x,y){if(!this.live())return false;const b=this.lever();
  if(x>=b.x-2&&y>=b.y-8){this.grab={lever:true,y0:y,y};return true;}
  const i=this.wheelAt(x,y);if(i<0)return false;const w=this.wheels[i];this.grab={i,y0:y,y,p0:w.p,far:0};w.hold=w.p;return true;};
 g.onMove=function(x,y){const h=this.grab;if(!h||!this.live())return;h.y=y;if(h.lever){this.pull=Math.max(0,Math.min(1,(y-h.y0)/44));if(this.pull>=1)this.send();return;}
  h.far=Math.max(h.far,Math.abs(y-h.y0));this.wheels[h.i].hold=h.p0-(y-h.y0)/this.row;};
 g.onUp=function(x,y,cancel){const h=this.grab;this.grab=null;if(!h)return;if(h.lever){if(this.st!=='play')return;if(cancel||!this.live()){this.pull=0;return;}if(this.pull>0.45||Math.abs(y-h.y0)<8)this.send();else this.pull=0;return;}
  const w=this.wheels[h.i];if(!w)return;const hold=w.hold;w.hold=null;if(h.far<6&&!cancel){w.goal=Math.round(h.p0)+(y<this.yc-this.row*0.5?-1:1);return;} /* a tap: the word above, or the one below */
  /* let go: it rolls on a little, as heavy as it was fast */
  w.goal=Math.round(hold+Math.max(-2.4,Math.min(2.4,Math.abs(w.v)>2.5?w.v*0.14:0)));};
 g.targets=function(){if(!this.live())return [];const out=[];this.wheels.forEach((w,i)=>{if(w.set)return;const h=Math.floor(this.dh/2)-6;out.push({id:'d'+i,x:w.x,y:this.dy+this.dh-h,w:w.w,h},{id:'u'+i,x:w.x,y:this.dy,w:w.w,h});});const b=this.lever();out.push({id:'say',x:b.x,y:b.y,w:b.w,h:b.h});return out;};
 g.onTap=function(){if(this.live())this.ask();return true;}; /* a tap anywhere else: hear the question again */
 g.pick=function(id){if(!this.live())return;if(id==='say')this.send();else this.turn(+id[1],id[0]==='u'?-1:1);};

 /* the example and the checks: the same drags she makes */
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.talkT>0||rt.lockT>0)return;const demo=rt.turn.demo;
  this.act+=dt;if(this.act<(demo?0.5:0.3))return;this.act=0;
  if(!this.plan){this.plan=this.wheels.map(w=>w.right);if(rt.auto&&rt.err&&!demo&&Math.random()<rt.err){const free=this.wheels.map((w,i)=>i).filter(i=>!this.wheels[i].set),i=pick(free),n=this.wheels[i].words.length;this.plan[i]=mod(this.plan[i]+1+Math.floor(Math.random()*(n-1)),n);}}
  const i=this.wheels.findIndex((w,k)=>!w.set&&mod(Math.round(w.goal),w.words.length)!==this.plan[k]);
  if(i>=0){const w=this.wheels[i],by=near(this.plan[i]-w.goal,w.words.length),x=w.x+w.w/2+4,y0=this.yc+Math.max(-this.dh/2+12,Math.min(this.dh/2-12,by*this.row/2)),s=Math.sign(by);
   if(Math.abs(by)*this.row<this.dh+20)f.go([[x,y0,0.06],[x,y0-by*this.row,0.22]],null,demo?230:330);else f.go([[x,y0,0.05],[x,y0-s*this.row,0.2]],null,330);return;}
  const b=this.lever(),y=this.mt+30;f.go([[b.x+b.w/2,y,0.1],[b.x+b.w/2,y+48,0]],null,demo?240:340);};

 /* ================= drawing ================= */
 function cardOf(v){return v==='thirsty'?IT('thirsty'):v==='cold'||v==='fever'?IT(v):S.card({tired:'sleep',hungry:'rice',headache:'head'}[v]||v);}
 g.countPic=(c,x,y)=>{step(c,x+4,y+2,10,10,INK);step(c,x+5,y+3,8,8,'#f3c39c');R(c,x+5,y+3,8,3,'#3a2a22');step(c,x+1,y+13,16,10,INK);step(c,x+2,y+14,14,9,'#3aa587');};
 /* a red zigzag: this is where it hurts */
 const ouch=(c,x,y,t,z)=>{const k=(z||1)*(1+0.1*Math.sin(t*7));c.save();c.translate(x,y);c.scale(k,k);const star=(r,f)=>{c.fillStyle=f;c.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8-Math.PI/2,q=i%2?r*0.5:r;c.lineTo(Math.cos(a)*q,Math.sin(a)*q);}c.closePath();c.fill();};star(11,INK);star(8.6,'#e23b2e');star(4,'#ffd14a');c.restore();};
 const PAIN={arm:[0.42,0.62],hand:[0.5,0.62],foot:[0.5,0.62],eye:[0.8,0.74],tooth:[0.72,0.3]};
 /* one picture: what is wrong, or how old */
 g.fact=function(c,x,kind,v,cx,y,z,t){if(kind==='age'){S.cover(c,S.card(x.p.age),cx-z*0.46,y+z*0.03,z*0.92,z*0.92);return;}
  if(v==='stomach'){/* no card for it: a whole little figure, and the place */const im=pic(fig(x.p)),h=z*0.98;if(im){const w=h*im.naturalWidth/im.naturalHeight;S.cover(c,im,cx-w/2,y+z*0.01,w,h);}ouch(c,cx,y+h*0.62,t,z/60);return;}
  S.cover(c,cardOf(v),cx-z/2,y,z,z);if(kind==='pain'&&PAIN[v])ouch(c,cx-z/2+PAIN[v][0]*z,y+PAIN[v][1]*z,t,z/66);};
 g.chip=function(c,p,cx,y,z){step(c,cx-z/2-1.5,y-1.5,z+3,z+3,INK);step(c,cx-z/2,y,z,z,p.g==='he'?'#cfe3f2':'#f6d9d3');const im=pic(fig(p));if(!im)return;c.save();c.beginPath();c.rect(cx-z/2+1,y+1,z-2,z-2);c.clip();const k=(z-2)/184;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,cx-130*k,y+1-12*k,im.naturalWidth*k,im.naturalHeight*k);c.imageSmoothingEnabled=false;c.restore();};
 /* the picture bubble: a face, and under it what that person shows */
 g.show=function(c,t){const q=this.q,cells=[];q.people.forEach(x=>{const f=[];if(x.wrong)f.push(['w',x.wrong[0],x.wrong[1]]);if(x.showAge)f.push(['a','age',x.p.age]);if(f.length)cells.push({x,f});});
  const n=cells.reduce((a,b)=>a+b.f.length,0),room=this.low-this.top,z=n>1?48:Math.min(72,room-46),cw=n>1?52:z+8,w=n*cw+8,h=z+44,x0=n>1?204:210,y=Math.round(Math.max(this.top+Math.max(0,(room-h)*0.45),Math.min(this.mt-h-10,this.fl-this.figH-44))); /* by their heads */
  panel(c,x0,y,w,h,'#ffffff');for(let i=0;i<6;i++){R(c,x0-i-0.5,y+34+i,1.2,14-2*i,INK);if(i<5)R(c,x0-i+0.8,y+35.5+i,1.2,11-2*i,'#fff');}
  let x=x0+4;cells.forEach((k,i)=>{const W2=k.f.length*cw,mid=x+W2/2;if(i)R(c,x-0.5,y+8,1.5,h-18,'#d9cdb8');this.chip(c,k.x.p,mid,y+6,28);k.f.forEach((f,j)=>{step(c,x+cw*j+1.5,y+37,cw-3,z+1,'#bcd9e6');this.fact(c,k.x,f[1],f[2],x+cw*(j+0.5),y+38,z-(n>1?2:0),t);});x+=W2;});};
 g.person=function(c,x,off,t){const im=pic(fig(x.p));if(!im)return;const h=this.figH,w=h*im.naturalWidth/im.naturalHeight,no=x.no>0?Math.sin(x.no*26)*3:0,walk=off?Math.abs(Math.sin(this.t0*11))*4:0;S.blob(c,x.x+off,this.fl-7,46);
  S.cover(c,im,Math.round(x.x-w/2+off+no),this.fl-6-h-L.hopY(x.hop)*2-walk,w,h);};
 g.window=function(c,t){const w=this.win,left=S.left(this.rt),late=left!=null&&left<0.25&&this.st==='play';wood(c,w.x-6,w.y-6,w.w+12,w.h+14,late&&Math.sin(t*9)>0?{line:P.RED}:null);
  c.save();c.beginPath();c.rect(w.x,w.y,w.w,w.h);c.clip();const im=pic(LANE);if(im){const sy=172-w.h;c.drawImage(im,140,sy,w.w,w.h,w.x,w.y,w.w,w.h);}
  const y=w.y+w.h+14;this.crowd.forEach(p=>{const f=pic(A+'fig-'+p.who+'.png');if(!f)return;const h=w.h+6,q=h*260/430;S.cover(c,f,Math.round(w.x+p.x-q/2),y-h+(p.moving?-Math.abs(Math.sin((p.d||0)*0.35))*2:0),q,h);});
  R(c,w.x,w.y,w.w,3,'rgba(30,14,6,0.28)');c.restore();R(c,w.x+w.w/2-2,w.y,4,w.h,P.LIP);R(c,w.x+w.w/2-2,w.y,1,w.h,'#dca05c');R(c,w.x-6,w.y+w.h,w.w+12,3,'#dca05c');};
 /* Doctor An behind the counter, and what she says */
 g.doctor=function(c,t){const rt=this.rt,im=pic(DOC),z=Math.min(104,(this.edge-this.top+4)*256/286),st=this.st,talk=rt.speaking>0&&st!=='say'&&st!=='show'&&!this.thx,f=st==='good'?(talk?4:4):st==='bad'&&this.stT<1.6?5:talk?(Math.floor(t*8)%2?3:2):(t%3.7)>3.55?1:0;
  this.rx=374;if(im){c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,f*256,0,256,286,this.rx-z/2,this.edge+1-z*286/256,z,z*286/256);c.imageSmoothingEnabled=false;}};
 const lines2=(c,s,max)=>{if(textW(c,s,14)<=max)return [s];const w=s.split(' ');let b=null,bw=1e9;for(let i=1;i<w.length;i++){const m=Math.max(textW(c,w.slice(0,i).join(' '),14),textW(c,w.slice(i).join(' '),14));if(m<bw){bw=m;b=[w.slice(0,i).join(' '),w.slice(i).join(' ')];}}return b;};
 g.talk=function(c,t){const rt=this.rt,st=this.st,y0=this.win.y+this.win.h+13;if(this.her||st==='leave'||st==='over'||st==='wait')return;
  if(this.thx){const x=this.q.main,yy=this.fl-this.figH-2;S.bubble(c,rt,{x:Math.max(66,x.x),y:Math.max(this.top+32,yy+6),text:THANKS,shown:true,min:4,max:212});return;}
  if(st==='show')return;
  const q=this.q,line=this.line,shown=!!line||rt.written()||this.tell,ls=lines2(c,line||ASK(q),158);S.beside(c,rt,{x:436,y:ls.length>1&&shown?y0-6:y0+2,lines:ls.map(s=>({s})),shown,p:null,tail:'left',ty:11});};
 /* a word that stands still: a plate screwed on */
 g.plateDraw=function(c,x,w,s,fs){const y=this.dy,h=this.dh;R(c,x,y,w,h,'#8a5a34');R(c,x,y,w,h*0.5,'#9a683f');panel(c,x+3,this.yc-20,w-6,40,'#f1e4c6',{flat:1});text(c,s,x+w/2,this.yc-1,fs,INK,'center');for(const a of[[7,8],[w-13,8],[7,h-13],[w-13,h-13]]){step(c,x+a[0],y+a[1],7,7,INK);R(c,x+a[0]+1.5,y+a[1]+1.5,4,4,'#e0b45c');}};
 g.drum=function(c,w,t,i){const live=this.live(),x=w.x+(w.shake>0?Math.round(Math.sin(w.shake*46)*4):0),y=this.dy,h=this.dh,yc=this.yc,RR=h/2*1.04,bad=w.shake>0,n=w.words.length;
  step(c,x-3,y-3,w.w+6,h+6,bad?P.RED:INK);
  if(w.set){this.plateDraw(c,x,w.w,w.words[w.right],this.fs);return;}
  c.save();c.beginPath();c.rect(x,y,w.w,h);c.clip();R(c,x,y,w.w,h,'#fdf1d3');R(c,x,yc-20,w.w,40,bad?'#ffd0c4':live?'#ffe88f':'#fbe6ae');
  const at=Math.round(w.p);for(let k=-3;k<=3;k++){const id=at+k,a=(id-w.p)*0.66,sep=a+0.33;if(Math.abs(sep)<1.5){const sy=yc+RR*Math.sin(sep);R(c,x,Math.round(sy),w.w,1,'#d8bd88');}
   if(Math.abs(a)>1.3)continue;const wi=mod(id,n),sy=yc+RR*Math.sin(a),k2=Math.cos(a),lit=(this.help||w.lit>0)&&wi===w.right;c.save();c.translate(x+w.w/2,sy-1);c.scale(0.45+0.55*k2,k2);if(lit){step(c,-w.w/2+5,-17,w.w-10,33,'#2f9e68');}
   c.globalAlpha=lit?1:Math.max(0.3,1-Math.abs(a)*0.72);text(c,w.words[wi],0,0,this.fs,lit?'#fff':INK,'center');c.restore();}
  /* round like a drum: darker where it turns away */
  for(let j=0;j<8;j++){const b=h*0.042;c.globalAlpha=0.5*Math.pow(1-j/8,1.6);R(c,x,y+j*b,w.w,b+0.6,'#6b3f1a');R(c,x,y+h-(j+1)*b,w.w,b+0.6,'#6b3f1a');}c.globalAlpha=1;
  R(c,x,yc-21,w.w,2,'#c9740c');R(c,x,yc+19,w.w,2,'#c9740c');R(c,x,y,2,h,'rgba(255,255,255,0.35)');c.restore();
  if(live){const b=Math.round(Math.sin(t*4+i)*1),m=x+w.w/2;for(let j=0;j<5;j++){R(c,m-1-j,y+4+j-b,2+j*2,1.2,'#fff4dc');R(c,m-1-j,y+h-5-j+b,2+j*2,1.2,'#fff4dc');}}};
 g.machine=function(c,t){const x=X0,y=this.mt,w=636-X0,h=this.mb-this.mt,yc=this.yc;wood(c,x,y,w,h);step(c,x+5,this.dy-7,LX-x-9,this.dh+14,'#3b2113');
  if(!this.wheels.length)return;
  /* the reading line, through all the wheels */
  step(c,x+3,yc-23,LX-x-5,46,INK);step(c,x+4,yc-22,LX-x-7,44,GOLD);R(c,x+6,yc-20,LX-x-11,2,'#fff0b8');R(c,x+6,yc+18,LX-x-11,2,'#d99a1c');
  this.wheels.forEach((q,i)=>this.drum(c,q,t,i));if(this.tail){step(c,this.tail.x-3,this.dy-3,this.tail.w+6,this.dh+6,INK);this.plateDraw(c,this.tail.x,this.tail.w,this.tail.s,Math.min(this.fs,18));}};
 g.leverDraw=function(c,t){const b=this.lever(),live=this.live(),cx=b.x+b.w/2,y0=b.y+24,y1=b.y+b.h-40,k=Math.max(0,Math.min(1,this.pull)),idle=live&&!this.grab&&this.pull<=0,bob=idle?Math.max(0,Math.sin(t*3.4))*4:0,y=y0+(y1-y0)*k+bob;
  step(c,cx-7,y0-14,14,y1-y0+30,INK);R(c,cx-4,y0-11,8,y1-y0+24,'#26140b');R(c,cx-4,y0-11,2,y1-y0+24,'#4a2a18');
  step(c,cx-12,y-4,24,9,INK);step(c,cx-11,y-3,22,7,'#c9ccd2');R(c,cx-10,y-3,20,2,'#f2f4f7');
  const ball=(r,f,dx,dy)=>{c.fillStyle=f;c.beginPath();c.arc(cx+(dx||0),y+(dy||0),r,0,7);c.fill();};ball(17,INK);ball(15,live?'#c9362b':'#96483c',0,0);ball(13,live?'#e54b3c':'#ab5a4c',0,-1.5);ball(4.5,'#ffb3a4',-5,-6);
  if(idle)for(let j=0;j<6;j++){R(c,cx-6+j,y+22+j+bob,12-2*j,1.4,'#ffe08a');}
  panel(c,b.x+1,b.y+b.h-24,b.w-2,22,live?'#3aa587':'#8b9a90',{lip:live?'#8fdcc0':'#b3beb6',foot:live?'#1c5c49':'#5f6b63',flat:1});text(c,'Say it',cx,b.y+b.h-14,14,'#fff','center');};
 /* Chloe comes up behind the machine to say it */
 g.chloe=function(c,t){if(!this.her)return;const k=Math.min(1,(this.st==='show'?this.stT-this.shown:this.stT)*6),z=Math.min(92,this.mt-this.top-4),im=pic(HER),x=632-z,good=!this.res||this.res.kind||this.st==='show',f=!good?5:this.stT<1.2?(Math.floor(t*8)%2?3:2):0;
  if(im){c.save();c.beginPath();c.rect(x-20,0,z+40,this.mt+3);c.clip();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,f*256,30,256,256,x,this.mt+3-z*k,z,z);c.imageSmoothingEnabled=false;c.restore();}
  const fs=18,w=textW(c,this.said,fs)+26,bx=x-10-w,y=this.mt-41;panel(c,bx,y,w,33,'#ffffff');for(let i=0;i<5;i++){R(c,bx+w+i-0.5,y+10+i,1.2,12-2*i,INK);if(i<4)R(c,bx+w+i-1,y+11.5+i,1.2,9-2*i,'#fff');}text(c,this.said,bx+13,y+15,fs,good?INK:'#a08a78');};
 g.items=function(c){const i=this.item;if(!i)return;const e=x=>x*x*(3-2*x),back=Math.min(1,i.back);if(back>=1)return;const k=e(Math.min(1,i.t))*(1-e(back)),z=58;i.to.forEach(p=>{const x0=this.rx,y0=this.edge-24,x1=Math.min(184,p.x+this.figH*0.2),y1=this.fl-6-this.figH*0.36,x=x0+(x1-x0)*k+(p.no>0?Math.sin(p.no*26)*4:0),y=y0+(y1-y0)*k-Math.sin(Math.PI*k)*34;
   S.cover(c,i.id==='soup'?S.card('soup'):IT(i.id),x-z/2,y-z/2,z,z);});};
 g.draw=function(c,t){const q=this.q;S.back(this,c,ROOM,{y:20,low:34});this.window(c,t);this.doctor(c,t);
  if(q){const off=this.st==='come'?(1-this.in)*-250:this.st==='leave'?this.out*-260:0;q.people.forEach(x=>this.person(c,x,off,t));
   if(this.st!=='come'&&this.st!=='leave'){if(!this.thx)this.show(c,t);
    /* whose turn it is: only when it is not the question itself */
    if(q.people.length>1&&(this.level<3||this.help))q.people.forEach(x=>{if(q.who!=='they'&&x.p.g!==q.who||this.thx||this.st==='good')return;const y=this.fl-this.figH-14+Math.round(Math.sin(t*5)*2);for(let j=0;j<10;j++)R(c,x.x-11+j,y-10+j*1.3,22-2*j,1.6,INK);for(let j=0;j<8;j++)R(c,x.x-8+j,y-8.6+j*1.3,16-2*j,1.6,GOLD);});}}
  this.chloe(c,t);if(q)this.talk(c,t);this.machine(c,t);this.leverDraw(c,t);this.items(c);this.fin.draw(c);};

 /* every line this game can say, for the voice list (game/tools/minigame-lines.js): the wheels can only make these real sentences */
 g.allLines=function(){const out=[],me=s=>out.push(['nar',s]),ru=s=>out.push(['dran',s]);
  ['he','she','they'].forEach(w=>{STATE.forEach(s=>me(SUBJ[w]+' '+BE(w)+' '+s+'.'));Object.keys(MANY).forEach(p=>me(POSS[w]+' '+MANY[p]+' hurt.'));ru(ASK({who:w,what:'wrong'}));ru(NOBODY[w]);if(w==='they')return;
   PART.forEach(p=>me(POSS[w]+' '+p+' hurts.'));ILL.forEach(p=>me(SUBJ[w]+' has a '+p+'.'));Object.keys(AGE).forEach(a=>{me(SUBJ[w]+' is '+a+' years old.');me(SUBJ[w]+' is '+a+'.');});ru(ASK({who:w,what:'age'}));});
  for(const k in GIVE)ru(GIVE[k][1]);for(const k in NOT)ru(NOT[k]);[WRONG,AGE_NO,WHO,AGAIN,NOW,BUT].forEach(ru);[...new Set(CAST.map(p=>p.v))].forEach(v=>out.push([v,THANKS]));return out;};
 return g;
});
})();
