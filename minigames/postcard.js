/* EnglishTown mini-game: Postcard Counter (March, the post office, with Rose). Rebuilt 22 December 2026 as reading real little cards.
   The rain washed the names off the postcards, so only what they say can tell whose they are. A customer comes to the counter:
   "It's a postcard from my sister. She lives in the city. She drinks tea every morning." She has a small pile of postcards in her
   hands. She reads the top one, slides it under the pile with her thumb (left or right), taps it to see the picture on the other
   side, and when she has found the right one she slides it up over the counter. Rose's postmark comes down on it with a thump.
     - Only the words decide. Every wrong card is wrong in one thing the customer said (tea for coffee, town for city, Tuesday for
       Thursday), and says it in other words than the customer does, so she has to read, not match shapes. The picture on the other
       side never says more than the writing: a card from the sea has the sea on it.
     - A wrong card: the customer reads the wrong line aloud ("I drink too much coffee! No, that's not mine."), says again what is
       true, and gives it back with that line marked. A heart, once per customer; then she looks on until she finds it.
     - A card let go halfway slides back into her hands and costs nothing.
     - Time up: Rose finds the card. Hint: two cards stay, and what the customer said is written down.
   Levels: 1 three cards, what the customer says is written; 2 four cards, written in the first half; 3 five cards, longer to read,
   with one more thing to check and a line that mentions the wrong word too ("I miss our small town."), only heard.
   In March the counter is full of fan mail for the film (the "film" lines below): Kit and Tam from the crew come for the stars' cards
   ("It's for Miss Lin. It's from a girl in a small town. She is a student."). The card says "Dear Miss Lin," and the rest in the
   fan's own words. Once a round Mrs Poon comes for Soldier Number Three: a card from his mother. In other months: the old customers.
   What speeds up: the clock, how fast people step up, and the queue behind them, which gets longer.
   Words: the facts below say which curriculum word each one tests; the words of a round come through S.take, never typed as a list.
   Pictures: the town's own painted people, rooms and views, and the word cards as stamps; nothing new was painted.
   Parts: what the cards say, the people, a round, her hands, the post office, a postcard, drawing.
   Needs minigames.js, parts.js and stage.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,wood,INK,GOLD,RED}=P;
const A='assets/world/',C='assets/characters/';

/* ---------------- what the cards say ---------------- */
/* one fact a line: w the curriculum words it tests, c what the customer says (% is He or She), k the same thing in the writer's own
   words on the card, t the extra line on a level 3 card, which mentions the other word and changes nothing */
const day=(d,o)=>({w:[d.toLowerCase()],c:'% is coming home on '+d+'.',k:'See you on '+d+'!',t:"I can't come on "+o+'.'});
const FACT={
 live:{city:{w:['city','live'],c:'% lives in the city.',k:'The city is big and busy.',t:'I miss our small town.'},
  town:{w:['town','live'],c:'% lives in a small town.',k:'My town is small and quiet.',t:"I don't miss the big city."},
  sea:{w:['sea','live'],c:'% lives near the sea.',k:'I see the sea every day!',t:'The city is far from here.'}},
 drink:{tea:{w:['tea'],c:'% drinks tea every morning.',k:'I start every day with tea.',t:'Coffee is too strong!'},
  coffee:{w:['coffee'],c:'% loves coffee.',k:'I drink too much coffee!',t:'The tea is not so good.'},
  milk:{w:['milk'],c:'% drinks milk every night.',k:'I drink milk before bed.',t:"I can't sleep after coffee."},
  juice:{w:['juice'],c:'% has juice for breakfast.',k:'The orange juice is great!',t:'I never drink tea.'}},
 day:{monday:day('Monday','Sunday'),tuesday:day('Tuesday','Thursday'),wednesday:day('Wednesday','Monday'),thursday:day('Thursday','Tuesday'),
  friday:day('Friday','Sunday'),saturday:day('Saturday','Sunday'),sunday:day('Sunday','Saturday')},
 pet:{two:{w:['two','cat'],c:'% has two cats.',k:'My two cats say hello!',t:'I want three cats!'},
  three:{w:['three','cat'],c:'% has three cats.',k:'My three cats say hello!',t:'Two of them are black.'},
  dog:{w:['dog'],c:'% has a dog.',k:'My dog says hello!',t:'He plays with two cats.'}},
 ride:{bus:{w:['bus'],c:'% goes to work by bus.',k:'I take the bus to work.',t:'The ferry is too slow.'},
  ferry:{w:['ferry'],c:'% goes to work by ferry.',k:'I take the ferry to work.',t:"I don't like the bus."},
  bike:{w:['bike'],c:'% goes to work by bike.',k:'I ride my bike to work.',t:'The bus is always late.'}},
 food:{noodles:{w:['noodles'],c:'% eats noodles every day.',k:'The noodles here are great!',t:'The rice is not so good.'},
  rice:{w:['rice'],c:'% eats rice every day.',k:'The rice here is great!',t:"I don't like the fish."},
  fish:{w:['fish'],c:'% eats fish every day.',k:'The fish here is great!',t:'The noodles are too hot.'}},
 job:{hotel:{w:['hotel','work','job'],c:'% works at a hotel.',k:'My new job is in a hotel.',t:'The bank is next door.'},
  bank:{w:['bank','work','job'],c:'% works at a bank.',k:'My new job is in a bank.',t:"It's near a big hotel."},
  clinic:{w:['clinic','work','job'],c:'% works at a clinic.',k:'My new job is in a clinic.',t:"It's behind the bank."}},
 sky:{hot:{w:['hot'],c:"It's very hot there.",k:'I need ice cream every day!',t:"It's never cold here."},
  cold:{w:['cold'],c:"It's very cold there.",k:'I wear two coats every day!',t:"It's never hot here."},
  rain:{w:['rain'],c:'It rains a lot there.',k:'I never see the sun here!',t:"It's not cold, just wet."}},
 room:{thirteen:{w:['thirteen'],c:'% is in room thirteen.',k:'My room is number 13.',t:'Not 30, like last time!'},
  thirty:{w:['thirty'],c:'% is in room thirty.',k:'My room is number 30.',t:'Not 13, like last time!'},
  fourteen:{w:['fourteen'],c:'% is in room fourteen.',k:'My room is number 14.',t:'Not 40, like last time!'},
  forty:{w:['forty'],c:'% is in room forty.',k:'My room is number 40.',t:'Not 14, like last time!'}},
 time:{early:{w:['early'],c:'% gets up early.',k:'I get up at five every day!',t:'My friends all get up late.'},
  late:{w:['late'],c:'% gets up late.',k:'I sleep until eleven!',t:'My friends all get up early.'}}};
/* the wrong word she would really mix it up with comes first */
const NEAR={tuesday:'thursday',thursday:'tuesday',thirteen:'thirty',thirty:'thirteen',fourteen:'forty',forty:'fourteen',city:'town',town:'city',two:'three',three:'two',saturday:'sunday',sunday:'saturday'};
const KIN=['mother','father','sister','brother','friend'];
const who=id=>"It's a postcard from my "+id+'.',sign=id=>'Love, your '+id;
const NO="No, that's not mine.",YES=['Yes! That one is mine. Thank you!',"Oh, that's it! Thank you so much."];
const ROSE={start:'Oh dear, the rain washed the names off! We have to read them.',late:'This one, love!',end:'All done! Everyone got the right card.'};

/* ---------------- the people ---------------- */
/* who can come to the counter: the painted figure, the voice, He or She (whoever wrote to them), who that can be, and what they know.
   Two people know each kind of thing where they can, so nobody comes twice in a row. The sender never has a name. */
const FOLK={chen:{who:['sister','mother','friend'],she:1,f:{live:['city','town','sea'],drink:['tea','coffee','milk'],day:['tuesday','thursday','saturday']}},
 tam:{who:['brother','father','friend'],f:{ride:['bus','ferry','bike'],food:['noodles','rice','fish'],day:['monday','wednesday','friday']}},
 jo:{who:['sister','friend'],she:1,f:{sky:['hot','cold','rain'],room:['thirteen','thirty','fourteen','forty'],time:['early','late']}},
 chan:{who:['brother','friend'],f:{live:['city','town','sea'],pet:['two','three','dog'],day:['tuesday','thursday','sunday']}},
 lily:{who:['mother','sister','friend'],she:1,f:{job:['hotel','bank','clinic'],drink:['tea','coffee','juice'],time:['early','late']}}};
/* ---------------- the film's mail ---------------- */
/* who a card is for: what it says at the top, what the runner says */
const TO={lin:['Dear Miss Lin,',"It's for Miss Lin."],leo:['Dear Leo,',"It's for Leo."],fang:['Dear Mr Fang,',"It's for Mr Fang."],n3:['Dear Soldier Number 3,',"It's for Soldier Number Three."],n13:['Dear Soldier Number 13,',''],n30:['Dear Soldier Number 30,','']};
/* a fan: where (at), what they do (n who they are); a mother's card: who wrote it (sg how it ends) and when she comes */
const FAN_=(v,at)=>Object.assign({at},FACT.live[v],{w:FACT.live[v].w.concat('from')});
const FILMF={live:{city:FAN_('city','in the city'),town:FAN_('town','in a small town'),sea:FAN_('sea','near the sea')},pet:FACT.pet,
 job:{student:{w:['student'],n:'a girl',she:1,c:'She is a student.',k:'I go to class every day.',t:'My teacher loves you, too!'},teacher:{w:['teacher'],n:'a woman',she:1,c:'She is a teacher.',k:'I teach thirty children.',t:'My students love you, too!'},
  doctor:{w:['doctor'],n:'a man',c:'He is a doctor.',k:'I work in a clinic.',t:'The nurses love you, too!'},waiter:{w:['waiter'],n:'a man',c:'He is a waiter.',k:'I work in a restaurant.',t:'The cook loves you, too!'}},
 kin:{mother:{w:['mother','from'],c:"It's from his mother.",sg:'Love, Mum'},sister:{w:['sister'],c:'',sg:'Love, your sister'}},
 day:{sunday:{w:['sunday'],c:'She is coming on Sunday.',k:'See you on Sunday!',t:"I can't come on Saturday."},saturday:{w:['saturday'],c:'',k:'See you on Saturday!',t:"I can't come on Sunday."}}};
const MUM=['Eat your vegetables!','Is your helmet warm?','Drink some hot tea!','Wear two coats!','Stand up straight!'],FANS='Your biggest fan';
const CREW={kit:{who:['lin','leo','fang'],face:1,f:{live:['city','town','sea'],job:['student','teacher','doctor','waiter'],pet:['two','three','dog']}},tam:{who:['leo','lin','fang'],f:{live:['city','town','sea'],job:['student','teacher','doctor','waiter'],pet:['two','three','dog']}},
 poon:{who:['n3','n13','n30'],mum:1,face:1,f:{kin:['mother','sister'],day:['sunday','saturday']}}};
const ORDER=['who','kin','live','job','day','pet'];
const filmAbout=(p,id)=>{const o=[],q=CREW[p];if(q.mum)return id==='soldier'?[['who','n3']]:[];for(const f in q.f)q.f[f].forEach(v=>{if(FILMF[f][v].w.indexOf(id)>=0)o.push([f,v]);});return o;};
const FILMW=(()=>{const s={};for(const f of['live','job','pet'])for(const v in FILMF[f])FILMF[f][v].w.forEach(w=>s[w]=1);return s;})();
const FNO='No, not this one.',FYES=["Yes! That's the one. Thank you!",'Perfect. Thank you, Rose!'],MYES='Yes! He will be so happy.';
const FROSE={start:'So much fan mail, love! Can you find the right cards?',late:'This one, love!',end:'All done! The stars will be so happy.'};
const FSTAMPS=[['gate','#bfd7ee'],['helmet','#f6d9a0'],['camera','#d9cdea'],['ring','#b2342f']].map(q=>[A+'film-stamp-'+q[0]+'.png',q[1]]).concat([['star','#c9cdea'],['film','#dfe6c8']]);
const stampOf=k=>k.stamp[0].indexOf('/')>0?k.stamp[0]:S.card(k.stamp[0]);
/* the film is in town in March, and on the practice page; ctx.film says it outright */
const filming=ctx=>{if(ctx&&ctx.film!=null)return !!ctx.film;try{return !!window.PRACTICE||!!window.Levels&&Levels.live()===3;}catch(e){return false;}};
const FIG=id=>CREW[id]&&CREW[id].face?C+'face-'+id+'.png':C+'figure-'+id+'.png',ROSEPIC=C+'figure-mrslee.png';
const says=(p,s)=>s.replace('%',FOLK[p].she?'She':'He');
/* what a word can be about, for one person: [kind, value] */
function about(p,id){const o=[],q=FOLK[p];if(q.who.indexOf(id)>=0)o.push(['who',id]);if(id==='from')o.push(['who',pick(q.who)]);for(const f in q.f)q.f[f].forEach(v=>{if(FACT[f][v].w.indexOf(id)>=0)o.push([f,v]);});return o;}
const WORDS=(()=>{const s={from:1};for(const p in FOLK){FOLK[p].who.forEach(w=>s[w]=1);for(const f in FOLK[p].f)FOLK[p].f[f].forEach(v=>FACT[f][v].w.forEach(w=>s[w]=1));}return s;})();
/* the painted views on the other side: what part of which painting (x, y, width; the height follows the card) */
const VIEW={city:[[A+'bg-crossing.png',0,0,420],[A+'bg-crossing.png',220,0,420]],town:[['assets/map/old-town-day.jpg',0,60,820],['assets/map/old-town-day.jpg',1000,60,820],['assets/map/old-town-day.jpg',560,500,820]],
 sea:[[A+'bg-fishing.png',60,0,580],[A+'bg-stones.png',60,20,520]],any:[[A+'bg-eggs.png',0,40,500],[A+'bg-hopscotch.png',20,0,480],[A+'bg-stones.png',60,20,520],[A+'bg-fishing.png',60,0,580],[A+'bg-crossing.png',0,0,420],['assets/map/old-town-day.jpg',0,60,820],['assets/map/old-town-night.jpg',1000,60,820]]};
const STAMPS=[['bird','#bfe0ee'],['flower','#f6d5dc'],['star','#c9cdea'],['moon','#cfd3ee'],['tree','#d7e8c4'],['lantern','#f8dfb0'],['umbrella','#cfe6e2'],['bridge','#dfe6c8']];
/* the soft slide of paper on paper */
function paper(v,d){const a=Sound.ctx;if(!a||(window.Snd&&window.Snd.muted))return;try{const n=Math.floor(a.sampleRate*(d||0.13)),b=a.createBuffer(1,n,a.sampleRate),q=b.getChannelData(0);for(let i=0;i<n;i++)q[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/n);
 const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=3200;f.Q.value=0.6;g.gain.value=v||0.09;s.connect(f);f.connect(g);g.connect(a.destination);s.start();}catch(e){}}
const ease=k=>1-Math.pow(1-Math.max(0,Math.min(1,k)),3);

MiniGames.titles.postcard='Postcard Counter';
MiniGames.register('postcard',function(){
 const g={rulebook:true,controls:'tap',outro:true,view:{minH:288},voice:'rose',capX:438,clock:[0,40,44,62],cfg:{warm:1,rush:5},minWords:5,maxWords:9,title:'POSTCARD COUNTER',
  card:{face:C+'face-mrslee.png',host:'Rose',goal:'Read the cards and find the right one.'}};
 g.makeWords=function(list,ctx,opts){const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.cfg={warm:[0,2,1,1][lv],rush:[0,4,5,5][lv]};
  this.film=filming(ctx);if(this.film)return S.take(['soldier'],ctx,{only:w=>w.id==='soldier',n:1,month:3}).concat(S.take(list,ctx,{only:w=>!!FILMW[w.id],n:[0,6,7,8][lv],month:3}));
  return S.take(list,ctx,{only:w=>!!WORDS[w.id],n:[0,7,8,9][lv],month:3});};
 g.folk=function(){return this.film?CREW:FOLK;};g.facts=function(){return this.film?FILMF:FACT;};g.about=function(p,id){return this.film?filmAbout(p,id):about(p,id);};g.rl=function(){return this.film?FROSE:ROSE;};
 g.init=function(rt){this.rt=rt;this.fin=new S.Finger(this);this.pile=[];this.gone=[];this.cu=null;this.off=null;this.ph='start';this.w=0.2;this.hold=null;this.q=null;this.talk=null;this.roseT=0;this.roseS='';this.swiped=0;this.idle=0;this.last=[];this.mum=false;this.asked=0;this.nudge=0;this.act=0;this.ready=0;
  S.preload([A+'bg-tailor.png',A+'bg-barber.png',A+'barista-cafe.png',ROSEPIC].concat(Object.keys(this.folk()).map(FIG),this.film?[A+'film-sack.png']:[],(this.film?FSTAMPS:STAMPS).map(s=>stampOf({stamp:s})),...Object.keys(VIEW).map(k=>VIEW[k].map(v=>v[0]))));this.onView(rt.vw);};
 /* the people behind the counter, the pile of cards in her hands in front of it; the cards are as big as the screen allows */
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),ex=Math.max(0,fl-288);this.T=Math.round(107+v.top+ex*0.42);this.fh=Math.round(218+ex*0.72);
  const h=Math.min(300,fl-this.T-9),w=Math.round(Math.min(466,384+ex*0.5));this.cw=w;this.ch=h;this.cx=332;this.cy=Math.round(this.T+(fl-this.T)/2+1);this.px=300;
  this.next={x:Math.round(this.cx+w/2+(634-this.cx-w/2)/2-24),y:Math.round(this.cy-(this.film&&fl<330?40:8)),w:48,h:58};if(this.fin)this.fin.stop();this.hold=null;this.font=0;this.pile.concat(this.gone).forEach(k=>{k.cv={};});};
 g.begin=function(){this.rose(this.rl().start,4.2);this.ph='start';this.w=0.3;this.ready=0;};
 g.rose=function(s,t){this.roseS=s;this.roseT=t||2.4;S.speak(this.rt,[['rose',s]]);};

 /* ---------------- a round ---------------- */
 /* who comes for a word: someone who can ask about it, not one of the last people if there is a choice */
 g.person=function(id,not){const all=Object.keys(this.folk()).filter(p=>this.about(p,id).length),a=all.filter(p=>not.indexOf(p)<0);return pick(a.length?a:all);};
 /* the film: one card a round is for Soldier Number Three, never the first one and never two (unless she missed it) */
 g.oneSoldier=function(q){const ws=this.rt.words.filter(w=>w.id!=='soldier'),so=this.rt.words.find(w=>w.id==='soldier');if(!so||!ws.length)return;let n=this.mum?1:0;const real=t=>t.phase!=='show'&&t.phase!=='again';
  q.forEach((t,i)=>{if(t.word.id!=='soldier'||t.phase==='again')return;if(n||!real(t)||!this.asked){t.word=ws[(i+(this.asked|0))%ws.length];t.per=null;}else n++;});
  if(!n&&this.asked>1){const t=q.slice(1,3).find(real)||q[0];if(t&&real(t)){t.word=so;t.per=null;}}};
 g.plan=function(){const q=this.rt.dir.q,no=this.last.slice(-1);if(this.film)this.oneSoldier(q);
  if(q.length>1&&q[0].phase==='rush'&&!q[0].per&&this.person(q[0].word.id,no)===no[0]){const j=q.findIndex(t=>t.phase==='rush'&&this.person(t.word.id,no)!==no[0]);if(j>0)[q[0],q[j]]=[q[j],q[0]];}
  let b=no;q.slice(0,4).forEach(t=>{if(!t.per||t.per===b[b.length-1])t.per=this.person(t.word.id,b.slice(-2));b=b.concat(t.per);});};
 /* the people waiting: longer as the round goes on, and nobody twice */
 g.queue=function(){const seen=[this.cu,this.off].filter(Boolean).map(b=>b.p),o=[],n=Math.min(this.T<128?1:3,1+Math.floor(this.rt.progress()*2.4))/* a low screen keeps the sign free */;for(const t of this.rt.dir.q){if(o.length>=n||!t.per||seen.indexOf(t.per)>=0)break;seen.push(t.per);o.push(t);}return o;};
 g.ask=function(){const rt=this.rt;this.plan();const t=rt.nextTurn();if(!t){this.finish();return;}const lv=this.level;
  const p=t.per||this.person(t.word.id,this.last.slice(-1)),fk=this.folk()[p],FA=this.facts(),film=this.film,ab=pick(this.about(p,t.word.id)),v={who:ab[0]==='who'?ab[1]:pick(fk.who)};this.last.push(p);
  for(const f in fk.f)v[f]=f===ab[0]?ab[1]:f==='kin'?'mother':pick(fk.f[f]);if(film&&fk.mum){v.who='n3';v.day='sunday';this.mum=true;}this.asked=(this.asked|0)+1;
  /* what the customer tells: who wrote it, the word of this turn, and more as she gets better */
  const easy=t.demo||t.phase==='warm',n=easy?2:lv<3?3:4,rest=shuffle(Object.keys(fk.f).filter(f=>f!==ab[0]&&f!=='kin'&&!(film&&f==='live'))),tell=['who'];if(film)tell.push(fk.mum?'kin':'live');if(ab[0]!=='who'&&tell.indexOf(ab[0])<0)tell.push(ab[0]);while(tell.length<n&&rest.length)tell.push(rest.shift());
  const said=tell.slice(1).sort((a,b)=>film?ORDER.indexOf(a)-ORDER.indexOf(b):a<b?-1:1),q=this.q={p,v,f:ab[0],tell:['who'].concat(said),hint:false,wrong:null,tries:0};
  q.lines=q.tell.map(f=>this.clue(q,f));
  /* the wrong cards: each is wrong in one thing the customer said, the word of this turn first */
  const size=[0,3,4,5][lv],cards=[v],key=c=>['who'].concat(Object.keys(fk.f)).map(f=>c[f]).join(),seen={[key(v)]:1},turnF=[ab[0]].concat(shuffle(tell.filter(f=>f!==ab[0])));
  for(let i=0,guard=0;cards.length<size&&guard<60;guard++){const f=turnF[i%turnF.length],c=Object.assign({},v),pool=(f==='who'?film?fk.who:KIN:fk.f[f]).filter(x=>x!==v[f]);
   for(const o in fk.f)if(tell.indexOf(o)<0)c[o]=pick(fk.f[o]);c[f]=pool.indexOf(NEAR[v[f]])>=0&&i<turnF.length?NEAR[v[f]]:pick(pool);const k=key(c);if(seen[k]&&guard<40)continue;seen[k]=1;cards.push(c);i++;}
  const base=Object.keys(fk.f),used={},st=shuffle(film?FSTAMPS:STAMPS);
  this.pile=shuffle(cards.map((c,i)=>this.make(p,c,lv>1?shuffle(base):base,c===v,used,st[i],ab[0])));if(this.pile[0].ok&&Math.random()<0.7)this.pile.push(this.pile.shift());
  this.pile.forEach((k,i)=>{k.x=this.cx+(i%2?90:-60);k.y=this.fl+this.ch;k.late=0.12*(this.pile.length-i);});
  this.cu={p,x:this.px-150,go:0,hop:0,no:0};this.ph='come';this.w=0.55/Math.max(0.8,rt.speed());this.talk=null;this.act=0;this.idle=0;this.reads=0;
  this.say(t);};
 g.clue=function(q,f){if(this.film){const j=FILMF.job[q.v.job];return f==='who'?TO[q.v.who][1]:f==='live'?"It's from "+j.n+' '+FILMF.live[q.v.live].at+'.':FILMF[f][q.v[f]].c.replace('%',j&&j.she?'She':'He');}return f==='who'?who(q.v.who):says(q.p,FACT[f][q.v[f]].c);};
 g.say=function(t){const q=this.q;S.speak(this.rt,q.lines.map(s=>[q.p,s]),(t||this.rt.turn).slow&&this.level<3||this.rt.dir.slow);};
 g.make=function(p,v,order,ok,used,stamp,f0){const FA=this.facts(),mum=this.film&&v.kin,rows=order.filter(f=>f!=='kin').map(f=>({f,s:FA[f][v[f]].k}));if(mum){const q=shuffle(MUM);rows.unshift({f:'',s:q[0]});rows.push({f:'',s:q[1]});}
  if(this.level===3){const f=mum?'day':f0==='who'?order[0]:f0,i=rows.findIndex(r=>r.f===f);rows.splice(i+(Math.random()<0.5?0:1),mum?1:0,{f:'',s:FA[f][v[f]].t});}
  const vs=VIEW[v.live]||VIEW.any,free=vs.filter(x=>!used[x.join()]),view=pick(free.length?free:vs);used[view.join()]=1;
  return {v,ok,rows,hi:this.film?{s:TO[v.who][0],f:'who'}:{s:'Hi!'},end:this.film?mum?{s:FILMF.kin[v.kin].sg,f:'kin',sign:1}:{s:FANS,sign:1}:{s:sign(v.who),f:'who',sign:1},view,stamp,seed:Math.floor(Math.random()*1e6),x:this.cx,y:this.cy,r:0,z:1,side:0,turnTo:0,mark:null,ink:0,cv:{}};};
 g.live=function(){const t=this.rt.turn;return this.ph==='play'&&!!t&&!t.done&&!this.rt.noMore&&this.pile.length>0;};
 g.onHear=function(){if(this.q&&(this.ph==='play'||this.ph==='come'))this.say();};
 g.onHint=function(){if(!this.live()||this.q.hint)return;this.rt.hint();this.q.hint=true;const top=this.pile[0],stay=this.pile.find(k=>!k.ok&&k===top)||this.pile.find(k=>!k.ok);
  this.pile.filter(k=>!k.ok&&k!==stay).forEach(k=>this.drop(k));this.say();};
 g.drop=function(k){this.pile=this.pile.filter(o=>o!==k);k.out=1;this.gone.push(k);};
 /* the thing on this card that is not what the customer said */
 g.wrongOf=function(k){const q=this.q,bad=q.tell.filter(f=>k.v[f]!==q.v[f]);return bad.indexOf(q.f)>=0?q.f:bad[0];};

 /* she gives the top card to the customer */
 g.give=function(){if(!this.live()||this.rt.lockT>0)return;const rt=this.rt,q=this.q,k=this.pile[0],t=rt.turn;this.hold=null;k.side=k.turnTo=0;
  if(k.ok){if(!t.missed)q.tell.forEach(f=>this.wordOf(f).forEach(id=>{if(id!==t.word.id&&S.word(id))rt.test(id,true);}));this.won(k);rt.fxRight(this.px-64,this.T+12);if(t.special)rt.fxHearts(this.px,this.T-50);rt.endTurn();return;}
  const f=this.wrongOf(k),row=k.rows.find(r=>r.f===f);k.mark=f;k.cv={};q.wrong=f;q.tries++;this.cu.no=0.7;k.back=0.55;rt.fxWrong(this.px-64,this.T+12);
  if(!t.missed&&!t.demo){const w=f===q.f?t.word:this.entry(this.wordOf(f)[0]);if(w&&w.id!==t.word.id){rt.test(t.word.id,true);t.word=w;if(!rt.dir.met.some(m=>m.id===w.id))rt.dir.met.push(w);}rt.markMiss(t);}
  const cl=this.clue(q,f),no=this.film?FNO:NO,ls=(row?[row.s]:[]).concat(no,cl);this.talk={lines:row?['“'+row.s+'”',no]:[no,cl],t:1.6};S.speak(rt,ls.map(s=>[q.p,s]));this.act=-0.6;};
 g.wordOf=function(f){if(this.film&&f==='who')return this.q.v.who==='n3'?['soldier']:['from'];return f==='who'?[this.q.v.who,'from']:this.facts()[f][this.q.v[f]].w;};
 g.entry=function(id){const w=S.word(id);if(!w)return null;const o=Object.assign({},w);if(o.pic!==true)o.draw=S.hearIcon;return o;};
 /* the right card lies on the counter in front of the customer; then the postmark */
 g.won=function(k){this.pile=this.pile.filter(o=>o!==k);this.pile.slice().forEach(o=>this.drop(o));this.win=k;k.t=0;this.ph='mark';this.talk=null;this.thumped=false;this.yes='';paper(0.12,0.2);};
 g.onTimeUp=function(turn){const k=this.pile.find(o=>o.ok);this.hold=null;this.fin.stop();this.rt.endTurn(turn);if(!k){this.ph='gap';this.w=0.3;return;}this.pile=[k].concat(this.pile.filter(o=>o!==k));k.glow=1;k.side=k.turnTo=0;this.ph='show';this.w=1.6;this.rose(this.rl().late,2.6);};
 g.finish=function(){if(this.ph==='over')return;this.ph='over';this.w=0.7;this.q=null;P.bell();this.rose(this.rl().end,9);};

 /* ---------------- her hands ---------------- */
 const FAN=[[0,0,0],[7,-3,0.035],[-8,-2,-0.04],[9,1,0.06],[-10,2,-0.065]];
 g.spot=function(i){const f=FAN[Math.min(i,4)];return [this.cx+f[0],this.cy+f[1],f[2]];};
 /* the top card goes under the pile, out on the side she pushed it to */
 g.flick=function(dir){if(this.pile.length<2)return;const k=this.pile.shift();k.fly={t:0,dir,x:k.x-this.cx,y:k.y-this.cy,r:k.r};k.turnTo=0;this.pile.push(k);this.swiped++;this.idle=0;paper();};
 g.flip=function(){const k=this.pile[0];if(!k)return;k.turnTo=k.turnTo?0:1;this.idle=0;paper(0.06,0.09);};
 g.inCard=function(x,y,m){return Math.abs(x-this.cx)<=this.cw/2+(m||0)&&Math.abs(y-this.cy)<=this.ch/2+(m||0);};
 g.onDown=function(x,y){if(!this.live())return false;if(P.inBox(this.next,x,y,5)){this.flick(1);return true;}
  if(this.inCard(x,y,4)){this.hold={sx:x,sy:y,x,y,t0:this.rt.t};this.idle=0;return true;}
  if(y<this.T&&Math.abs(x-this.px)<60){this.onHear();return true;}return false;};
 g.onMove=function(x,y){const h=this.hold;if(h){h.x=x;h.y=y;h.far=Math.max(h.far||0,Math.hypot(x-h.sx,y-h.sy));}};
 /* high enough: the customer can take it */
 g.reach=function(h){const dx=h.x-h.sx,dy=h.y-h.sy;return dy<-Math.min(76,this.ch*0.36)&&-dy>Math.abs(dx)*0.7;};
 g.onUp=function(x,y,cancel){const h=this.hold;this.hold=null;if(!h||cancel||!this.live())return;h.x=x;h.y=y;const dx=x-h.sx,dy=y-h.sy,quick=Math.abs(dx)/Math.max(0.03,this.rt.t-h.t0)>260;
  if(this.reach(h)){this.give();return;}if(Math.abs(dx)>Math.abs(dy)&&(Math.abs(dx)>64||quick&&Math.abs(dx)>20)){this.flick(dx<0?-1:1);return;}if((h.far||0)<9)this.flip();};
 /* keys: the arrow button, the card itself (turn it over) and the customer (give it) */
 g.targets=function(){if(!this.live())return [];return [Object.assign({id:'next'},this.next),{id:'card',x:this.cx-this.cw/2,y:this.cy-this.ch/2,w:this.cw,h:this.ch},{id:'give',x:this.px-46,y:44,w:92,h:this.T-50}];};
 g.pick=function(id){if(!this.live())return;if(id==='next')this.flick(1);else if(id==='card')this.flip();else this.give();};

 g.update=function(dt){const rt=this.rt,sp=Math.max(0.8,rt.speed()),cu=this.cu;if(this.roseT>0)this.roseT-=dt;this.ready+=dt;
  if(this.talk&&!(rt.talkT>0)){this.talk.t-=dt;if(this.talk.t<=0)this.talk=null;}
  if(cu){if(cu.hop>0)cu.hop-=dt;if(cu.no>0)cu.no-=dt;if(!cu.go){cu.x+=(this.px-cu.x)*(1-Math.pow(0.002,dt*sp));if(Math.abs(cu.x-this.px)<0.6)cu.x=this.px;}}
  if(this.off){this.off.x+=dt*330*sp;if(this.off.x>760)this.off=null;}
  const all=this.pile;all.forEach((k,i)=>{if(k.late>0){k.late-=dt;return;}
   const d=k.turnTo-k.side;if(d)k.side+=Math.sign(d)*Math.min(Math.abs(d),dt*6);
   if(k.fly){const f=k.fly;f.t+=dt/(0.34/Math.min(1.5,sp));if(f.t>=1)k.fly=null;}
   if(k.back>0)k.back-=dt;const h=!i&&this.hold,q=this.spot(i);let tx=q[0],ty=q[1],tr=q[2],tz=1;
   if(h){const dx=h.x-h.sx,dy=h.y-h.sy;tx=this.cx+dx;ty=this.cy+dy;tr=dx*0.0011*(h.sy>this.cy?-1:1)*(1+Math.abs(dx)/500);tz=dy<0?1+Math.max(-0.35,dy/420):1;}
   else if(k.back>0){tx=this.px+22;ty=this.T-4;tz=0.5;tr=-0.05;}
   const e=1-Math.pow(h?1e-9:0.00004,dt);k.x+=(tx-k.x)*e;k.y+=(ty-k.y)*e;k.r+=(tr-k.r)*e;k.z+=(tz-k.z)*e;if(!h&&Math.abs(k.x-tx)+Math.abs(k.y-ty)<0.4){k.x=tx;k.y=ty;k.r=tr;k.z=tz;}});
  this.gone.forEach(k=>{k.y+=dt*620;k.r+=dt*0.3;});this.gone=this.gone.filter(k=>k.y<this.fl+this.ch);
  if(this.ph==='start'){if(!(rt.talkT>0)&&(this.ready>2.6||rt.opts.silent)){this.w-=dt;if(this.w<=0){this.roseT=0;this.ask();}}}
  else if(this.ph==='gap'){this.w-=dt;if(this.w<=0&&!rt.noMore&&!this.gone.length)this.ask();else if(rt.noMore)this.finish();}
  else if(this.ph==='come'){this.w-=dt;if(this.w<=0&&!this.pile.some(k=>k.late>0))this.ph='play';}
  else if(this.ph==='show'){if(!(rt.talkT>0)){this.w-=dt;if(this.w<=0)this.won(this.pile[0]);}}
  else if(this.ph==='mark'){const k=this.win;k.t+=dt*Math.min(1.5,sp);const e=1-Math.pow(0.0001,dt);k.x+=(this.px+20-k.x)*e;k.y+=(this.markY()-k.y)*e;k.r+=(-0.03-k.r)*e;k.z+=(0.62-k.z)*e;k.glow=0;
   if(!this.thumped&&k.t>0.62){this.thumped=true;k.ink=1;Sound.tone(95,0.16,'sine',0.22,48);Sound.tone(210,0.05,'square',0.04,90);rt.shake(0.12);const q=this.stampAt(k);for(let i=0;i<8;i++)rt.parts.push(new P.FX.Px(q[0]+(i-4)*5,q[1]+8,(i-3.5)*16,-26,0.28,'#e8d8b8'));}
   if(this.thumped&&!this.yes&&k.t>1.12){const s=this.yes=this.film?cu.p==='poon'?MYES:pick(FYES):pick(YES);this.talk={lines:[s],t:3};cu.hop=0.3;S.speak(rt,[[cu.p,s]]);}
   if(k.t>2.1&&this.yes&&!(rt.talkT>0)){this.off=cu;this.off.card=k;cu.go=1;this.cu=null;this.win=null;this.talk=null;this.ph='gap';this.w=0.25/sp;}}
  else if(this.ph==='over'){if(!(rt.talkT>0)){this.w-=dt;if(this.w<=0)rt.endRound();}}
  if(this.live()&&!this.hold)this.idle+=dt;
  this.queue().forEach((t,i)=>{const x=this.px-98*this.fh/218-i*58;if(t.qx==null)t.qx=x-90;t.qx+=(x-t.qx)*(1-Math.pow(0.02,dt*sp));});
  this.auto(dt);this.fin.step(dt);};
 g.markY=function(){return this.T+Math.round(this.ch*0.31)-16;};
 /* the example and the checks play with the same finger: read the top card, slide it away, read on, then slide the right one up */
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.talkT>0||rt.lockT>0||this.pile[0].fly||this.pile[0].back>0)return;
  this.act+=dt;const demo=rt.turn.demo;if(this.act<(demo?1.5:1.1))return;this.act=0;const k=this.pile[0],bad=!!(rt.auto&&rt.err&&!demo&&!rt.turn.missed&&(this.bad=this.bad==null?Math.random()<rt.err:this.bad)),x=this.cx+40,y=this.cy+this.ch*0.22;
  if(bad!==k.ok){this.bad=null;f.x=x;f.y=y+16;f.go([[x,y,0.15],[this.px+20,y-Math.min(110,this.ch*0.5),0.25]],null,demo?230:360);}
  else{f.x=x+50;f.y=y;f.go([[x+50,y,0.08],[x-110,y-10,0.02]],null,demo?420:620);}};

 /* ---------------- the post office ---------------- */
 /* the striped wall and the door are the painting of the tailor's room (its mirror and hats stay out of the picture), the clock hangs in
    the barber's; the counter is the painted wooden floor of the café. All at their own size */
 g.wall=function(q){const v=this.rt.vw,T=this.T,im=pic(A+'bg-tailor.png'),ck=pic(A+'bg-barber.png'),wd=pic(A+'barista-cafe.png'),dy=208-T,l=-Math.ceil(v.l)-1,W=Math.ceil(v.W)+3;
  const each=f=>{f();for(const s of[-1,1])if(s<0?v.l>0:v.W-v.l>640){q.save();q.translate(s<0?0:1280,0);q.scale(-1,1);f();q.restore();}};
  if(im)each(()=>{q.drawImage(im,0,dy,640,T,0,0,640,T);q.drawImage(im,337,dy,96,T,450,0,96,T);});
  if(ck&&T>128+v.top){q.save();q.translate(0,v.top);q.beginPath();q.arc(83,96,20.5,0,7);q.clip();q.drawImage(ck,-337,56);q.restore();}
  /* some of the postcards that came in, on a board */
  const bx=402,by=Math.max(40,Math.round(T*0.36)),bw=128,bh=Math.min(70,T-by-4);wood(q,bx,by,bw,bh);step(q,bx+5,by+5,bw-10,bh-12,'#c79a62');
  [[VIEW.sea[0],10,8,-0.05],[VIEW.town[0],48,11,0.04],[VIEW.any[0],84,7,-0.03],[VIEW.city[0],30,34,0.05],[VIEW.any[1],68,36,-0.06]].forEach(m=>{const pm=pic(m[0][0]),w=36,h=24;q.save();q.translate(bx+m[1]+w/2,by+m[2]+h/2);q.rotate(m[3]);R(q,-w/2+1,-h/2+2,w,h,'rgba(60,30,10,0.35)');R(q,-w/2,-h/2,w,h,'#fffaf0');if(pm){q.imageSmoothingEnabled=true;q.imageSmoothingQuality='high';q.drawImage(pm,m[0][1],m[0][2],m[0][3],m[0][3]*20/32,-w/2+2,-h/2+2,w-4,h-4);q.imageSmoothingEnabled=false;}R(q,-1,-h/2-1,3,3,RED);q.restore();});
  /* the counter */
  R(q,l,T,W,Math.ceil(v.H)-T,'#c98a45');if(wd)each(()=>{for(let y=T+7,k=0;y<v.H;y+=160,k++){q.save();if(k%2){q.translate(0,y+160);q.scale(1,-1);q.drawImage(wd,0,196,640,160,0,0,640,160);}else q.drawImage(wd,0,196,640,160,0,y,640,160);q.restore();}});
  q.globalAlpha=0.5;R(q,l,T,W,Math.ceil(v.H)-T,'#8a4c22');q.globalAlpha=1;
  R(q,l,T-1,W,2,INK);R(q,l,T+1,W,3,'#e6ab62');R(q,l,T+4,W,4,'#9c5c2a');R(q,l,T+8,W,1,'#5f3214');q.globalAlpha=0.16;R(q,l,T+9,W,7,'#2a1206');q.globalAlpha=1;
  /* the sign over the queue */
  const sy=v.top;if(T<128+sy){wood(q,8,42+sy,82,44);text(q,'POST',49,54.5+sy,20,'#ffe08a','center','J');text(q,'OFFICE',49,72.5+sy,20,'#ffe08a','center','J');}else{wood(q,8,42+sy,150,26);text(q,'POST OFFICE',83,54.5+sy,20,'#ffe08a','center','J');}};
 g.countPic=(c,x,y)=>{c.save();c.translate(x+9,y+11);c.rotate(-0.1);step(c,-10,-7,20,14,INK);step(c,-9,-6,18,12,'#fdf6e3');R(c,4,-4,3,4,RED);R(c,-6,-3,7,1.5,'#8a6a4a');R(c,-6,0,7,1.5,'#8a6a4a');c.restore();};

 /* ---------------- a postcard ---------------- */
 /* the size of the writing: as big as the longest line and the number of lines allow, the same on every card */
 g.size=function(c){const w=this.cw*0.69-24,rows=this.level===3?6:5,lh=(this.ch-20)/rows;let long=0;const m=s=>{long=Math.max(long,textW(c,s,20));};const FA=this.facts();for(const f in FA)for(const v in FA[f]){if(FA[f][v].k)m(FA[f][v].k);if(this.level===3&&FA[f][v].t)m(FA[f][v].t);}if(this.film)m(TO.n30[0]);
  return Math.max(15,Math.min(24,Math.floor(Math.min(20*w/long,lh*0.72)*2)/2));};
 g.face=function(k,back){const v=this.rt.vw,id=back?'b':'a',hl=this.q&&this.q.hint&&k!==this.win&&!k.ink,fonts=!document.fonts||!document.fonts.check||document.fonts.check('700 14px "Andika"'),im=back?pic(k.view[0]):pic(stampOf(k)),key=v.S+'|'+(im?1:0)+'|'+(fonts?1:0)+'|'+k.mark+'|'+k.ink+'|'+(hl?1:0);
  const o=k.cv[id];if(o&&o.key===key)return o.cv;const cv=document.createElement('canvas'),w=this.cw,h=this.ch;cv.width=Math.ceil(w*v.S);cv.height=Math.ceil(h*v.S);const c=cv.getContext('2d');c.setTransform(v.S,0,0,v.S,0,0);c.imageSmoothingEnabled=false;
  let s=k.seed;const rnd=()=>{s=(s*16807+11)%2147483647;return (s&65535)/65536;};
  step(c,0,0,w,h,'#8a6844');step(c,1,1,w-2,h-2,back?'#fffdf6':'#fff9ea');step(c,1,3,w-2,h-4,back?'#f3ead6':'#ecdcbb');step(c,1,2,w-2,h-5,back?'#fdf8ec':'#fbf2dc');
  if(back){const b=11;if(im){const iw=k.view[3],ih=iw*(h-b*2-2)/(w-b*2),sy=Math.max(0,Math.min(k.view[2],im.naturalHeight-ih));c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,k.view[1],sy,iw,ih,b,b,w-b*2,h-b*2-2);c.imageSmoothingEnabled=false;}c.strokeStyle='rgba(90,55,25,0.45)';c.lineWidth=1;c.strokeRect(b-0.5,b-0.5,w-b*2+1,h-b*2-1);}
  else{for(let i=0;i<150;i++){c.globalAlpha=0.05+rnd()*0.06;R(c,2+rnd()*(w-6),3+rnd()*(h-9),1+rnd()*3,1,rnd()<0.5?'#8a5a2a':'#ffffff');}c.globalAlpha=1;
   const mx=Math.round(w*0.69),fs=this.font||(fonts?this.font=this.size(c):15),rows=[k.hi].concat(k.rows,k.end),lh=Math.min(46,(h-18)/rows.length),y0=9+(h-18-lh*rows.length)/2;
   rows.forEach((r,i)=>{const y=y0+lh*(i+0.5),x=r.sign?mx-14-textW(c,r.s,fs):14,tw=textW(c,r.s,fs);
    if(r.f&&k.mark===r.f){c.globalAlpha=0.2;step(c,x-4,y-lh*0.42,tw+8,lh*0.84,RED);c.globalAlpha=1;}else if(r.f&&hl&&r.f===this.q.f){c.globalAlpha=0.6;step(c,x-4,y-lh*0.42,tw+8,lh*0.84,'#ffe27a');c.globalAlpha=1;}
    text(c,r.s,x,y,fs,'#43230f');if(r.f&&k.mark===r.f)R(c,x,y+fs*0.56,tw,2,RED);});
   /* the address side: a line down the middle, the stamp, and a name and a street the rain has washed away */
   R(c,mx,14,1.5,h-30,'#cdb78e');const rx=mx+12,rw=w-mx-24,sw=Math.min(58,rw*0.52,h*0.25),sh=Math.round(sw*1.18),sx=w-12-sw,sy=12;this.stampBox={x:sx+sw/2-w/2,y:sy+sh/2-h/2};
   const paperC='#fbf2dc';R(c,sx+1,sy+2,sw,sh,'rgba(80,45,15,0.3)');R(c,sx,sy,sw,sh,'#fffef8');c.fillStyle=paperC;const bite=(x,y)=>{c.beginPath();c.arc(x,y,1.7,0,7);c.fill();};for(let x=sx+3;x<sx+sw;x+=5.2){bite(x,sy);bite(x,sy+sh);}for(let y=sy+3;y<sy+sh;y+=5.2){bite(sx,y);bite(sx+sw,y);}
   R(c,sx+4,sy+4,sw-8,sh-8,k.stamp[1]);if(im){const z=Math.min(sw-9,sh-9);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,sx+sw/2-z/2,sy+sh/2-z/2,z,z);c.imageSmoothingEnabled=false;}
   const n=3,ay=sy+sh+18,ag=Math.min(34,(h-ay-14)/(n-1));for(let i=0;i<n;i++){const y=ay+i*ag;R(c,rx,y,rw,1,'#c9b389');let x=rx+3+rnd()*4;const end=rx+rw*(i===2?0.5:0.72+rnd()*0.2);
    c.strokeStyle='#4d6a8f';c.lineWidth=1.6;c.globalAlpha=0.32;c.beginPath();c.moveTo(x,y-5);while(x<end){const a=2+rnd()*3;c.quadraticCurveTo(x+a*0.5,y-11+rnd()*5,x+a,y-3-rnd()*3);x+=a;}c.stroke();
    for(let j=0;j<3;j++){c.globalAlpha=0.08+rnd()*0.08;c.fillStyle='#5b7ea8';c.beginPath();c.ellipse(rx+rnd()*rw*0.8+6,y-4+rnd()*6,8+rnd()*10,4+rnd()*4,0,0,7);c.fill();}c.globalAlpha=1;}
   if(k.ink){const px=sx+3,py=sy+sh*0.66,r=17;c.save();c.translate(px,py);c.rotate(-0.16);c.globalAlpha=0.8;c.strokeStyle='#3b2a4d';c.lineWidth=2;c.beginPath();c.arc(0,0,r,0,7);c.stroke();c.lineWidth=1.2;c.beginPath();c.arc(0,0,r-4,0,7);c.stroke();P.map(c,['.##.##.','#######','#######','.#####.','..###..','...#...'],-7,-5.5,2,'#3b2a4d');
    c.lineWidth=2;for(let i=0;i<4;i++){c.beginPath();c.moveTo(r+3,-9+i*6);for(let j=0;j<5;j++)c.quadraticCurveTo(r+3+j*9+4.5,-9+i*6+(j%2?4:-4),r+3+(j+1)*9,-9+i*6);c.stroke();}c.restore();}}
  k.cv[id]={cv,key};return cv;};
 /* one card: its shadow, the paper's edge, the side that shows; it squashes as it turns over */
 g.put=function(c,k,x,y,r,z,lift){const w=this.cw,h=this.ch,sq=Math.max(0.03,Math.abs(1-2*k.side)),im=this.face(k,k.side>0.5);c.save();c.translate(x,y);c.rotate(r);c.scale(z*sq,z);
  c.globalAlpha=0.26;step(c,-w/2+2+lift*0.4,-h/2+3+lift,w,h,'#2a1206');c.globalAlpha=1;step(c,-w/2,-h/2+2,w,h,'#c2a878');if(k.glow){c.globalAlpha=0.6+0.35*Math.sin(this.rt.t*8);step(c,-w/2-5,-h/2-5,w+10,h+10,GOLD);c.globalAlpha=1;}
  c.imageSmoothingEnabled=!!(r||z!==1||sq!==1||x%1||y%1);c.imageSmoothingQuality='high';c.drawImage(im,-w/2,-h/2,w,h);c.imageSmoothingEnabled=false;c.restore();};
 g.stampAt=function(k){const b=this.stampBox||{x:140,y:-50};return [k.x+(b.x-14)*k.z,k.y+(b.y+6)*k.z];};
 /* Rose's postmark: a turned wooden handle on a brass foot */
 function marker(c,x,y){const r=(a,b,w,h,f)=>step(c,x+a,y+b,w,h,f);r(-9,-62,18,18,INK);r(-7,-60,14,14,'#a8622c');r(-6,-59,5,8,'#d9945a');r(-5,-46,10,26,INK);r(-3,-46,6,26,'#8a4a20');r(-3,-46,2,26,'#c07a40');r(-10,-22,20,9,INK);r(-8,-20,16,5,'#a8622c');r(-8,-20,16,2,'#d9945a');r(-17,-15,34,16,INK);r(-15,-13,30,9,'#d9a53a');r(-15,-13,30,3,'#ffe08a');r(-15,-4,30,4,'#4a3560');}

 /* ---------------- drawing ---------------- */
 g.body=function(c,p,x,fh,top,o){const im=pic(FIG(p));if(!im)return;if(this.film&&CREW[p].face){/* the painted face with its shoulders, as big as the others' */const z=Math.round(fh*0.56);S.cover(c,im,Math.round(x-z/2),Math.round(top+(o||0)),z,z);return;}const w=fh*im.naturalWidth/im.naturalHeight;S.cover(c,im,Math.round(x-w/2),Math.round(top+(o||0)),w,fh);};
 g.draw=function(c,t){const rt=this.rt,T=this.T,fl=this.fl,v=rt.vw,cu=this.cu,q=this.q,turn=rt.turn,l=-v.l,seen=[A+'bg-tailor.png',A+'bg-barber.png',A+'barista-cafe.png'].concat([VIEW.sea[0],VIEW.town[0],VIEW.any[0],VIEW.any[1],VIEW.city[0]].map(m=>m[0])).filter(s=>pic(s)).length;
  S.back(this,c,A+'bg-tailor.png',{key:T+'|'+seen+(document.fonts&&document.fonts.check&&document.fonts.check('20px "Jersey 15"')?'f':''),over:s=>this.wall(s)});
  /* the people: they stand behind the counter, so it hides the rest of them */
  const ft=T-this.fh*0.45;c.save();c.beginPath();c.rect(l,0,Math.ceil(v.W),T-1);c.clip();
  const bob=x=>Math.round(Math.abs(Math.sin(x/11))*-3);
  this.queue().slice().reverse().forEach(e=>{const x=e.qx,mv=Math.abs(x-Math.round(x/1))>0.02;this.body(c,e.per,x,this.fh*0.74,T-this.fh*0.35,mv?bob(x):0);});
  if(this.off)this.body(c,this.off.p,this.off.x,this.fh,ft,bob(this.off.x));
  if(cu)this.body(c,cu.p,cu.x+(cu.no>0?Math.sin(cu.no*26)*3:0),this.fh,ft,(cu.x<this.px-1?bob(cu.x):0)-L.hopY(cu.hop));c.restore();
  if(this.off&&this.off.card){const k=this.off.card;this.put(c,k,this.off.x+30,T-9,-0.08,0.2,2);}
  /* where the card goes when she lets go up there */
  const h=this.hold;if(h&&h.y-h.sy<-16){const on=this.reach(h),w=this.cw*0.5,hh=this.ch*0.5,x=this.px+22-w/2,y=T-4-hh/2;c.globalAlpha=on?0.55:0.25;step(c,x-3,y-3,w+6,hh+6,GOLD);c.globalAlpha=1;c.strokeStyle=on?'#fff6c8':'#ffe9a8';c.lineWidth=2;c.setLineDash([7,5]);c.strokeRect(x,y,w,hh);c.setLineDash([]);c.lineWidth=1;}
  if(this.film){const im=pic(A+'film-sack.png');if(im){const y=fl<330?fl-60:fl-92;c.save();c.beginPath();c.rect(l,0,Math.ceil(v.W),fl+v.bot);c.clip();c.globalAlpha=0.25;step(c,560,y+76,80,12,'#1a0c05');c.globalAlpha=1;c.drawImage(im,560,y);c.restore();}}
  /* Rose at the end of the counter */
  const rh=188,rw=rh*0.465,ry=Math.round(fl-rh*0.56),rx=Math.max(4,48-rw/2),ri=pic(ROSEPIC),talking=this.roseT>0&&rt.speaking>0;if(ri){c.save();c.beginPath();c.rect(l,ry-8,200,fl-ry+8+v.bot);c.clip();S.cover(c,ri,Math.round(rx),ry-(talking?Math.round(Math.abs(Math.sin(t*9))*2):this.ph==='mark'&&this.win.ink?L.hopY(Math.max(0,0.92-this.win.t)):0),rw,rh);c.restore();}
  /* what the customer says */
  const bx=this.px+58,by=43+v.top;
  const speech=()=>{if(cu&&this.talk)S.beside(c,rt,{x:bx,y:by,lines:this.talk.lines.map(s=>({s})),shown:true});
  else if(q&&cu&&(this.ph==='play'||this.ph==='come'&&cu.x>this.px-30||this.ph==='show')){const all=rt.written(turn)||q.hint,ls=all?q.lines:q.wrong?[this.clue(q,q.wrong)]:[];S.beside(c,rt,{x:bx,y:by,lines:ls.length?ls.map(s=>({s})):[],shown:!!ls.length,p:this.ph==='play'?S.left(rt):null});}};
  const tall=!!q&&q.lines.length>3&&!h&&(rt.written(turn)||q.hint);if(!tall)speech(); /* four lines reach over the top edge of the cards */
  /* the pile, from the bottom up; a card on its way under the pile is on top for the first half */
  this.gone.forEach(k=>this.put(c,k,k.x,k.y,k.r,1,3));
  const list=this.pile.map((k,i)=>[k,i]).reverse(),fly=list.filter(e=>e[0].fly&&e[0].fly.t<0.5),pose=(k,i)=>{if(k.fly){const f=k.fly,u=f.t,D=this.cw*0.56,s=this.spot(i),a=u<0.5?ease(u*2):1,b=u<0.5?0:ease(u*2-1),x=f.x+(f.dir*D-f.x)*a,y=f.y+(-6-f.y)*a,r=f.r+(f.dir*0.13-f.r)*a;return [this.cx+x+(s[0]-this.cx-x)*b,this.cy+y+(s[1]-this.cy-y)*b,r+(s[2]-r)*b,1,u<0.5?8:3];}return [k.x,k.y,k.r,k.z,!i&&this.hold?11:3];};
  list.forEach(e=>{if(fly.indexOf(e)<0&&!(e[0].late>0)){const s=pose(e[0],e[1]);this.put(c,e[0],s[0],s[1],s[2],s[3],s[4]);}});fly.forEach(e=>{const s=pose(e[0],e[1]);this.put(c,e[0],s[0],s[1],s[2],s[3],s[4]);});
  if(tall)speech();
  /* the one in front of the customer, and the postmark coming down on it */
  if(this.win){const k=this.win;this.put(c,k,k.x,k.y,k.r,k.z,3);const s=this.stampAt(k),u=k.t;if(u>0.2&&u<1.2){const up=u<0.62?Math.pow(1-(u-0.2)/0.42,2)*130:Math.max(0,(u-0.8)/0.4)*30,al=u<0.95?1:Math.max(0,(1.2-u)/0.25);c.globalAlpha=0.25*al;c.fillStyle='#2a1206';c.beginPath();c.ellipse(s[0]+up*0.1,s[1]+3,16-Math.min(8,up*0.06),5,0,0,7);c.fill();c.globalAlpha=al;marker(c,Math.round(s[0]+up*0.12),Math.round(s[1]-up));c.globalAlpha=1;}}
  /* the next card, for a tap; and how many there are */
  if(this.live()||this.ph==='come'){const b=this.next,n=this.pile.length,top=b.y-14;if(!this.order||this.order.q!==q)this.order={q,ks:this.pile.slice().sort((a,b)=>a.seed-b.seed)};const ks=this.order.ks.filter(k=>this.pile.indexOf(k)>=0);
   ks.forEach((k,i)=>{const x=b.x+b.w/2-(n-1)*5+i*10-4,on=k===this.pile[0];step(c,x,top-(on?2:0),8,on?10:7,INK);step(c,x+1,top+1-(on?2:0),6,on?8:5,k.mark?RED:on?GOLD:'#fbf2dc');});
   wood(c,b.x,b.y,b.w,b.h);c.save();c.translate(b.x+b.w/2,b.y+b.h/2-2);c.strokeStyle='#fff4dc';c.lineWidth=5;c.lineJoin='round';c.beginPath();c.moveTo(-6,-11);c.lineTo(7,0);c.lineTo(-6,11);c.stroke();c.restore();}
  if(this.roseT>0&&this.roseS){if(this.ph==='show')P.say(c,this.roseS,48,ry-2,{on:rt.speaking>0,t:rt.t,min:4});else S.beside(c,rt,{x:Math.round(rx+rw+8),y:ry+6,lines:[{s:this.roseS}],shown:true,ty:15});}
  /* the first time, a hand shows that the cards slide */
  if(this.live()&&!rt.isAuto()&&!this.swiped&&this.idle>4&&!(rt.talkT>0)){const u=(this.idle%2.4)/2.4;if(u<0.6)S.hand(c,this.cx+70-ease(u/0.6)*140,this.cy+this.ch*0.24,true);}
  this.fin.draw(c);};
 /* every line this game can say, for the voice list (game/tools/minigame-lines.js) */
 g.allLines=function(){const o=Object.keys(ROSE).map(k=>['rose',ROSE[k]]);for(const p in FOLK){const q=FOLK[p];q.who.forEach(w=>o.push([p,who(w)]));for(const f in q.f)q.f[f].forEach(v=>{o.push([p,says(p,FACT[f][v].c)]);o.push([p,FACT[f][v].k]);});[NO].concat(YES).forEach(s=>o.push([p,s]));}
  /* the film's mail */
  Object.keys(FROSE).forEach(k=>o.push(['rose',FROSE[k]]));const F=FILMF,J=F.job;for(const p of['kit','tam']){CREW[p].who.forEach(w=>o.push([p,TO[w][1]]));for(const n of['a girl','a woman','a man'])for(const v in F.live)o.push([p,"It's from "+n+' '+F.live[v].at+'.']);for(const v in J)o.push([p,J[v].c]);
   for(const v in F.pet)['She','He'].forEach(h=>o.push([p,F.pet[v].c.replace('%',h)]));for(const f of['live','job','pet'])for(const v in F[f])o.push([p,F[f][v].k]);[FNO].concat(FYES).forEach(s=>o.push([p,s]));}
  o.push(['poon',TO.n3[1]],['poon',F.kin.mother.c]);o.push(['poon',F.day.sunday.c],['poon',F.day.saturday.k]);[FNO,MYES].forEach(s=>o.push(['poon',s]));return o;};
 return g;
});
})();
