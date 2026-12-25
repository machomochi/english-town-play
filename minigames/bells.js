/* EnglishTown mini-game: The Three Bells (September, Kite Hill, 2003). Teacher Chen's reading game in the school yard: three bells hang on a
   bamboo pole tied to the bell tree, one for each sound of the ending -ed.
   How it plays: a child runs to the front and says what they did ("I dropped my lunch. The dog was happy."). She listens to the end of
   the verb and rings the bell with the same sound, and the whole class answers the bell:
     small bell   walked, a "t"            one short ting    everybody runs
     middle bell  played, a "d"            one long hum      everybody lines up
     big bell     wanted, one beat more    two beats         everybody sits down
   More and more children come out of the door as she gets them right.
     - The ending of a verb follows from the sound before it, so nearly every bell looks possible: that is the game. CLASS below is the list,
       and tools like node can print it (window.MiniGames.bells.table()).
     - The wrong bell: half the class does the wrong thing, a heart is gone, the ending lights up, Teacher Chen says the verb with the
       example that sounds the same ("Dropped. Like walked."), and she rings the right one.
     - The child at the front gets impatient (the face in the bubble and the strip on the sentence): that is the clock.
     - By ear only, never by her own voice: the listening can't judge this sound fairly. While a line has no recording yet, its words are
       always on the screen; with recordings the verb is hidden from level 2 on until she has rung.
   Levels: 1 verbs that end as they look; 2 also closed, danced, loved, and the last ones with two verbs in one sentence (two bells, in order);
   3 half of them with two verbs, and less time.
   Pictures: bg-kh-school, the town's children, kh-bells-kit (tools/draft/september/bells_kit.py). Needs minigames.js, parts.js and stage.js
   first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,INK,GOLD}=P;
const W='assets/world/',H='assets/characters/',BG=W+'bg-kh-school.png',KIT=W+'kh-bells-kit.png';
const CHEN='khchen',LC='khgirl';
const clamp=(k,a,b)=>Math.max(a,Math.min(b,k)),ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k);},mix=(a,b,k)=>a+(b-a)*k,rnd=(a,b)=>a+Math.random()*(b-a);

/* ================= the verbs and their sound =================
   t after p, k, f, s, sh, ch, x · d after every other consonant and after vowels · id after t and d.
   word id: [the past form, level from which it is asked] */
const CLASS={
 t:{walk:['walked',1],look:['looked',1],cook:['cooked',1],ask:['asked',1],help:['helped',1],stop:['stopped',1],drop:['dropped',1],wash:['washed',1],watch:['watched',1],finish:['finished',1],miss:['missed',1],pack:['packed',1],
    work:['worked',1],fix:['fixed',1],brush:['brushed',1],like:['liked',2],dance:['danced',2],hope:['hoped',2]},
 d:{play:['played',1],open:['opened',1],call:['called',1],clean:['cleaned',1],carry:['carried',1],listen:['listened',1],learn:['learned',1],enjoy:['enjoyed',1],stay:['stayed',1],turn:['turned',1],answer:['answered',1],
    remember:['remembered',1],rain:['rained',1],happen:['happened',1],try:['tried',1],show:['showed',1],order:['ordered',1],travel:['travelled',1],study:['studied',1],
    close:['closed',2],love:['loved',2],smile:['smiled',2],live:['lived',2],use:['used',2],change:['changed',2],save:['saved',2],share:['shared',2],arrive:['arrived',2]},
 id:{want:['wanted',1],visit:['visited',1],start:['started',1],wait:['waited',1],need:['needed',1],paint:['painted',1],end:['ended',1],rest:['rested',1],lift:['lifted',1],taste:['tasted',2],hate:['hated',2]}};
const KEYS=['t','d','id'],EX={t:'walked',d:'played',id:'wanted'},V={};
for(const k of KEYS)for(const id in CLASS[k])V[id]={id,k,past:CLASS[k][id][0],lv:CLASS[k][id][1]};
const BYPAST={};for(const id in V)BYPAST[V[id].past]=V[id];

/* ================= what the children say =================
   the verb in [ ]; a * in front: only Little Chloe says it (her family) */
const SAY={
 walk:['I [walked] to school with my dad.','We [walked] home in the rain.'],
 look:['I [looked] under my bed. No shoe!','We all [looked] up. It was only a bird.'],
 cook:['I [cooked] an egg. It was black.','My dad [cooked] dinner, so we went to Grandma\'s.'],
 ask:['I [asked] for a sweet. I got a carrot.','My sister [asked] me ten questions at breakfast.'],
 help:['I [helped] Grandpa find his glasses. They were on his head.','*I [helped] my mum at the stall. I ate two oranges.'],
 stop:['The rain [stopped], and we ran out.','The bus [stopped] for a chicken.'],
 drop:['I [dropped] my lunch. The dog was happy.','My brother [dropped] an egg on his foot.'],
 wash:['I [washed] my hands. Look! Both of them.','My mum [washed] my hat. Now it\'s very small.'],
 watch:['We [watched] a film in the square.','I [watched] a snail for an hour. It was a long walk.'],
 finish:['I [finished] my soup first!','I [finished] my homework on the bus.'],
 miss:['I [missed] the bus, so I ran.','I [missed] breakfast, and I\'m hungry now.'],
 pack:['I [packed] my bag and forgot my book.','We [packed] six boxes of eggs.'],
 work:['My plan [worked]! No bath last night!','My mum [worked] late last night.'],
 fix:['*My dad [fixed] my kite with rice.','Grandpa [fixed] my chair. Now it has five legs.'],
 brush:['I [brushed] the dog. Then he ran away.','I [brushed] my teeth for one minute. It was very long.'],
 like:['I [liked] the noodles. I had three bowls.','The cat [liked] my fish, too. All of it.'],
 dance:['My grandpa [danced] with a chair.','I [danced] in the rain in my new shoes.'],
 hope:['I [hoped] for a dog. I got socks.','We [hoped] for sun, and there it was!'],
 play:['We [played] on the hill all day.','I [played] with my brother. He was the horse.'],
 open:['I [opened] the box, and a frog came out.','We [opened] all the windows. It was so hot!'],
 call:['My mum [called] me five times.','We [called] our new cat Noodle.'],
 clean:['I [cleaned] my room. It took all day.','I [cleaned] the table with my hat.'],
 carry:['I [carried] the water all by myself.','My brother [carried] me home on his back.'],
 listen:['We [listened] to the rain on the roof.','*I [listened] to Dad\'s story twice.'],
 learn:['I [learned] a new song on Sunday.','I [learned] to swim, but only on my back.'],
 enjoy:['I [enjoyed] the party. There were two cakes.','Nobody [enjoyed] my song. Only the dog.'],
 stay:['I [stayed] up late last night. Don\'t tell my mum.','My cousin [stayed] with us for a week.'],
 turn:['I [turned] left, and I got lost.','My soup [turned] green, so I gave it to my brother.'],
 answer:['I [answered] the phone. It was for the cat.','The teacher said my name, and my friend [answered]!'],
 remember:['I [remembered] my hat today!','My mum [remembered] everything I broke.'],
 rain:['It [rained] all day on Sunday.','It [rained] on my homework. Really!'],
 happen:['It [happened] so fast! The plate just fell.','I don\'t know what [happened] to the cake.'],
 try:['I [tried] my dad\'s tea. Yuck!','We [tried] to catch a duck.'],
 show:['I [showed] my mum my test. Then I ran.','She [showed] me her new tooth.'],
 order:['*My mum and dad [ordered] one bowl and two spoons.','I [ordered] fish, but I got tofu.'],
 travel:['My uncle [travelled] here by train.','My letter [travelled] for two weeks.'],
 study:['We [studied] the moon last night.','I [studied] all evening, and then I forgot it all.'],
 close:['I [closed] my eyes, but I didn\'t sleep.','The shop [closed] early. No sweets today!'],
 love:['*I [loved] the story with the red kite.','The baby [loved] my hat. She ate it.'],
 smile:['I [smiled] for the photo. My tooth was gone!','The teacher [smiled] at me!'],
 live:['A mouse [lived] in my shoe.','We [lived] by the sea when I was three.'],
 use:['I [used] all the red paint on one horse.','We [used] Grandma\'s bed as a boat.'],
 change:['I [changed] my socks. It was time.','We [changed] places, and nobody saw.'],
 save:['I [saved] some cake for you. Then I ate it.','I [saved] three coins for a kite.'],
 share:['We [shared] one umbrella and five sweets.','I [shared] my lunch with a goat.'],
 arrive:['Grandma [arrived] with ten eggs and a duck.','We [arrived] late. The film was over.'],
 want:['I [wanted] a dog. I got a sister.','We [wanted] a photo, but the baby ran away.','I [wanted] to be a bird today.'],
 visit:['We [visited] my grandma on Saturday.','A goat [visited] our kitchen.','My aunt [visited] us with all her children.'],
 start:['The film [started] at seven.','My brother [started] it! Not me!','I [started] to sing, and the baby woke up.'],
 wait:['I [waited] for my turn, and the cake was gone.','The dog [waited] for me all day.','*We [waited] at the gate for Dad.'],
 need:['I [needed] both hands for my dumpling.','*My kite [needed] a longer tail.','We [needed] one more player, so we got Grandma.'],
 paint:['I [painted] a fish, but it looks like a shoe.','We [painted] the door blue.','*I [painted] my dad. He has three arms.'],
 end:['The game [ended] in the river.','The film [ended], and I was asleep.','The story [ended] too soon!'],
 rest:['The cat [rested] on my homework.','We [rested] under the big tree.'],
 lift:['I [lifted] the dog. He was heavier than me.','My dad [lifted] me up, and I saw everything.'],
 taste:['The soup [tasted] like soap.','I [tasted] the medicine. Never again!','*My mum\'s cake [tasted] of oranges.'],
 hate:['The cat [hated] her bath.','I [hated] onions, and now I love them.','I [hated] my new haircut for a week.']};
/* two verbs, two bells, in order */
const TWO=['I [opened] the door and [waited].','I [washed] my face and [cleaned] my shoes.','We [cooked] rice and [tasted] it.','I [painted] a cat and [showed] everybody.','She [asked] for cake, and I [shared] mine.',
 'I [walked] home and [played] with my dog.','It [rained], and we [danced].','I [missed] the bus and [waited] for an hour.','We [visited] Grandma and [helped] her cook.','I [started] a book and [finished] it!',
 'I [called] him, and he [looked] up.','The bus [stopped], and everybody [smiled].','I [needed] help, so I [asked] my sister.','He [closed] the door and [started] to sing.','We [watched] the snow and [wanted] more.',
 'I [used] the last egg and [hoped] for the best.','We [shared] a pear and [wanted] another one.','I [tasted] the soup and [turned] red.','I [lifted] the lid and [closed] it again.','He [dropped] the ball and [turned] around.'];
const T={start:'Three bells, three sounds. Listen to the end of the word.',t:'Run!',d:'Line up!',id:'Sit down!',mess:[['khkid2','Run? Sit? Which one?'],['khkid1','Sorry! Was that my foot?'],['khkid3','I did all three!']],
 like:(p,k)=>p[0].toUpperCase()+p.slice(1)+'. Like '+EX[k]+'.',
 home:"That's the end of the lesson. See you tomorrow!",sit:"I'm still sitting. Can I go?",up:'Yes. Run!',proud:'I told you! Big Sister knows all the words.'};
const plain=s=>s.replace(/[\[\]*]/g,'');
/* [{w, v}], v: a verb she has to ring */
const cut=s=>s.replace('*','').split(/(\[[a-z]+\])/).filter(Boolean).map(w=>w[0]==='['?{w:w.slice(1,-1),v:BYPAST[w.slice(1,-1)]}:{w});

/* ---------- the class ---------- */
const KID=[{id:'kh-girl',v:LC,n:'Little Chloe'},{id:'kh-kid1',v:'khkid1',n:'Ming'},{id:'kh-kid3',v:'khkid3',n:'Lan'},{id:'kh-kid2',v:'khkid2',n:'Bao'},{id:'kh-kid4',v:'khkid1',n:'Hao'},{id:'kh-kid6',v:'khkid3',n:'Mei'},{id:'kh-kid5',v:'khkid2',n:'Jun'}];
const SITCOL={'kh-girl':0,'kh-kid1':1,'kh-kid2':2,'kh-kid3':3,'kh-kid4':4,'kh-kid5':5,'kh-kid6':6};
const TAB={khgirl:'#c8323a',khchen:'#33507e',khkid1:'#4a6f92',khkid2:'#a8781a',khkid3:'#2f7a68'};
/* one voice for every line, always the same one, so it is recorded once: Little Chloe's own, the others in turn */
const VOICE={};{const vs=['khkid1','khkid3','khkid2',LC];let i=0;for(const id in SAY)SAY[id].forEach(s=>{VOICE[s]=s[0]==='*'?LC:vs[i++%4];});TWO.forEach((s,j)=>{VOICE[s]=vs[j%4];});}
/* the bells: kit x, y, w, h of the picture; where they hang; the length of the rope */
const BELL={t:{sx:0,w:38,h:40,x:270,r:25,cl:[180,4]},d:{sx:42,w:50,h:50,x:392,r:16,cl:[198,5]},id:{sx:96,w:64,h:62,x:520,r:7,cl:[216,6]}};
const entry=id=>{const w=S.word(id),e=Object.assign({},w||{id,t:id});if(e.pic!==true)e.draw=S.hearIcon;return e;};
const recorded=(v,s)=>{const M=window.VOICE_MANIFEST||{};return !!(M[v+'|'+s]||M['nar|'+s]);};
const canvas=(w,h)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;return cv;};
let LAST=[];

MiniGames.bells={CLASS,V,SAY,TWO,VOICE,KID,T,cut,plain,table(){return KEYS.map(k=>'/'+k+'/: '+Object.keys(CLASS[k]).map(id=>CLASS[k][id][0]).join(', ')).join('\n');}};
MiniGames.titles.bells='The Three Bells';
MiniGames.register('bells',function(){
 const g={rulebook:true,controls:'tap',outro:true,view:{minH:288},voice:CHEN,capX:392,clock:[0,10,8.5,7.5],cfg:{warm:2,rush:7},minWords:1,maxWords:20,title:'THE THREE BELLS',
  card:{face:H+'face-chen.png',host:'Teacher Chen',goal:'Listen to the end of the word. Ring the bell with the same sound.'}};
 /* a round's verbs: some of each sound, the ones from the list first, not the ones of the round before */
 g.makeWords=function(list,ctx,opts){const lv=this.level=clamp((opts&&opts.level)|0||1,1,3);this.cfg={warm:2,rush:[0,7,8,9][lv]};
  const want=(list||[]).concat((ctx&&ctx.shopWords)||[]).map(x=>String(x&&typeof x==='object'?x.id:x)),o=[];
  const miss=id=>{try{const m=window.ET&&ET.S&&ET.S().miss;return m&&m[id]?1:0;}catch(e){return 0;}};
  for(const k of KEYS){const all=Object.keys(CLASS[k]).filter(id=>V[id].lv<=lv&&S.word(id)&&id!=='walk'&&id!=='play'&&id!=='want');
   o.push(shuffle(all).map(id=>[(want.indexOf(id)>=0?-1:0)-miss(id)*2+(LAST.indexOf(id)>=0?3:0)+(lv>1&&V[id].lv===lv?-0.5:0)+Math.random(),id]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]).slice(0,k==='d'?4:3));}
  const ids=[].concat(...o);LAST=ids.slice();return shuffle(ids).map(entry);};
 g.init=function(rt){
  this.rt=rt;this.fin=new S.Finger(this);S.preload([BG,KIT].concat(KID.map(k=>H+'char-'+k.id+'-walk.png'),KID.map(k=>H+'char-'+k.id+'-talk.png'),S.hostPics('kh-chen'),[H+'char-kh-her-walk.png']));
  this.rung={t:0,d:0,id:0};this.waves=[];this.dust=[];this.kids=[];this.used=[];this.usedTwo=[];this.good=0;this.nth=0;this.ph='wait';this.w=0.4;this.talk=null;this.script=null;this.q=null;this.act=0;this.over=false;this.lit=0;this.tag=null;this.shout=null;this.pull=0;this.lost=[];this.lostT=0;this.messed=false;this.twoSaid=false;this.saidB={};this.hop=0;
  if(rt.vw)this.onView(rt.vw);for(let i=0;i<4;i++)this.join(true);};
 g.begin=function(){if(!this.told){this.told=true;this.ph='talk';this.lines([[CHEN,T.start]],()=>{this.ph='wait';this.w=0.1;});}};
 g.onView=function(v){
  const h=Math.round(v.H-(v.bot||0));this.rb={x:6,y:h-45,w:628,h:40};this.B=this.rb.y;this.dy=S.shift(this.rt,65);
  const tall=Math.max(0,h-360);this.G=this.B-4-Math.round(tall*0.1);this.py=118-this.dy+Math.round(tall*0.1);this.gate=Math.round(262-this.dy);
  this.kids.forEach((k,i)=>{const p=this.home(i);if(k!==this.sp){k.x=k.tx=p.x;k.y=k.ty=p.y;}});};
 /* where somebody stands when nothing happens: two loose rows */
 g.home=function(i){const n=[[330,-28],[436,-6],[388,-30],[492,-8],[546,-31],[586,-5],[462,-33]][i%7];return {x:n[0]+((i*37)%9)-4,y:this.G+n[1]};};
 g.join=function(now){const i=this.kids.length;if(i>=KID.length)return;const p=this.home(i),k=Object.assign({i,sit:0,hop:0,row:0,d:0,wait:0,path:[]},KID[i]);if(now){k.x=p.x;k.y=p.y;}else{k.x=384;k.y=this.gate-34;}k.tx=p.x;k.ty=p.y;this.kids.push(k);if(!now)k.path=[[384,this.gate-8],[p.x,p.y]];};

 /* ---------- somebody talks: [voice, line], one after the other ---------- */
 g.lines=function(ls,then){this.script={ls:ls.slice(),then};this.line();};
 g.line=function(){const s=this.script;if(!s)return;const l=s.ls.shift();if(!l){this.script=null;this.talk=null;if(s.then)s.then();return;}
  this.talk={who:l[0],s:l[1],n:l[2],t:0,len:(1.1+l[1].length*0.045)/clamp(this.rt.speed(),0.8,1.5)};S.speak(this.rt,[l]);};

 /* ---------- a turn ---------- */
 g.next=function(){
  const rt=this.rt,t=rt.nextTurn();if(!t){this.finish();return;}
  const d=rt.dir,lv=this.level,left=d.q.length,two=!t.demo&&t.phase!=='warm'&&(lv===2?left<2&&t.phase!=='again':lv===3?left%2===0||t.phase==='finale':false);let s=null;
  const id=t.demo?'walk':V[t.word.id]?t.word.id:'walk';
  if(two){const all=TWO.filter(x=>this.usedTwo.indexOf(x)<0),mine=all.filter(x=>cut(x).some(q=>q.v&&q.v.id===id));s=pick(mine.length?mine:all.length?all:TWO);this.usedTwo.push(s);}
  else{const all=SAY[id].filter(x=>this.used.indexOf(x)<0);s=pick(all.length?all:SAY[id]);if(t.demo)s=SAY.walk[0];this.used.push(s);}
  /* who says it: a child with this line's voice */
  const can=this.kids.filter(k=>k.v===VOICE[s]),k=pick(can.length>1?can.filter(q=>q!==this.was):can);this.was=k;
  const bits=cut(s),vs=bits.filter(b=>b.v).map(b=>b.v);this.q={s:plain(s),bits,vs,n:0,k,two:vs.length>1,got:[]};
  if(vs.length>1){S.moreTime(t,1.6);if(!this.twoSaid){this.twoSaid=true;rt.caption('Two bells!',1.6);}}
  this.sp=k;k.sit=0;k.path=[];k.tx=230;k.ty=this.G-1;k.fast=1;this.lit=0;this.tag=null;this.dim=null;this.right=null;this.act=0;this.ph='come';this.w=1.2;this.talk=null;};
 g.ask=function(){this.ph='ask';const q=this.q;q.t=0;q.hide=this.level>1&&!this.rt.turn.text&&recorded(q.k.v,q.s);S.speak(this.rt,[[q.k.v,q.s]],this.rt.dir.slow);};
 g.live=function(){const t=this.rt.turn;return this.ph==='ask'&&!!t&&!t.done&&!this.rt.ending;};

 /* ---------- the bells ---------- */
 g.sound=function(k){const S1=Sound;if(k==='t'){S1.tone(1568,0.13,'triangle',0.12);S1.tone(3136,0.07,'sine',0.05);S1.tone(2349,0.05,'square',0.02);}
  else if(k==='d'){S1.tone(698,1.05,'sine',0.13);S1.tone(1397,0.7,'triangle',0.05);S1.tone(1759,0.35,'sine',0.03);}
  else [0,0.27].forEach(d=>{S1.tone(311,0.5,'sine',0.16,null,d);S1.tone(622,0.32,'triangle',0.07,null,d);S1.tone(933,0.14,'sine',0.03,null,d);});};
 g.ring=function(k){const b=this.pos(k);this.sound(k);this.rung[k]=1;this.pull=0.4;this.pk=k;(k==='id'?[0,0.27]:[0]).forEach(d=>this.waves.push({x:b.x,y:b.y+b.h*0.55,t:-d,k,r:b.w*0.5}));};
 g.pos=function(k){const b=BELL[k],y=this.py+6+b.r;return {x:b.x,y,w:b.w,h:b.h,top:this.py};};
 g.box=function(k){const b=this.pos(k),w=k==='id'?108:104;return {id:k,x:b.x-w/2,y:this.py-4,w,h:Math.max(b.y+b.h,this.py+90)-this.py+4};};

 /* ---------- what the class does ---------- */
 g.answer=function(k,half,skip){
  const ks=this.kids.filter(o=>o!==skip),sp=clamp(this.rt.speed(),0.9,1.6);let j=0;
  ks.forEach((o,i)=>{if(half&&i%2)return;const wait=i*0.05/sp;o.wait=wait;o.fast=1;
   if(k==='t'){o.sit=0;o.next=0;const x0=rnd(290,340),x1=rnd(540,612+Math.min(20,this.rt.vw?this.rt.vw.r:0)),y=()=>this.G-rnd(2,38),p=this.home(o.i);o.path=i%2?[[x0,y()],[x1,y()],[p.x,p.y]]:[[x1,y()],[x0,y()],[p.x,p.y]];}
   else if(k==='d'){o.sit=0;o.next=0;const n=ks.length;o.path=[[mix(306,582,n>1?j/(n-1):0.5),this.G-16]];o.line=1;}
   else{o.path=[];o.tx=o.x;o.ty=o.y;o.next=1;o.hop=0.24;}
   j++;});
  if(!half){this.shout={s:T[k],t:1.25};}};
 g.mess=function(k){this.answer(k,true,this.sp);this.lost=this.kids.filter(o=>o!==this.sp).filter((o,i)=>i%2);this.lostT=1.5;};

 g.pick=function(k){
  if(!this.live()||!BELL[k])return;const rt=this.rt,t=rt.turn,q=this.q,v=q.vs[q.n],b=this.pos(k);this.ring(k);
  if(v.k!==k){rt.fxWrong(b.x,b.y+b.h/2);rt.test(v.id,false);rt.markMiss(t);t.clock=null;this.lit=9;q.hide=false;this.right=v.k;this.mess(k);if(rt.failed){this.ph='end';return;}
   /* the first time, one of them says what they all think */
   const ls=[[CHEN,T.like(v.past,v.k)]];if(!this.messed){this.messed=true;const m=pick(T.mess.filter(m=>m[0]!==this.sp.v)),o=this.kids.find(k=>k.v===m[0]);ls.unshift([m[0],m[1],o.n]);}this.ph='tell';this.lines(ls,()=>{this.ph='ask';this.act=-0.2;});return;}
  this.good0=b;q.got[q.n]=k;q.n++;rt.test(v.id,!t.missed&&!t.hint);this.right=null;this.dim=null;this.tag={k,t:0,i:q.n-1};this.lit=t.missed?0:this.lit;
  if(q.n<q.vs.length){Sound.right(rt.combo);this.answer(k,false,this.sp);this.lit=0;return;}
  rt.fxRight(b.x,b.y+b.h/2);if(t.demo)rt.combo=0;rt.endTurn(t);q.hide=false;q.done=1;this.after(k,!t.missed&&!t.demo);};
 g.after=function(k,good){const s=this.sp;s.hop=0.3;this.ph='show';this.w=(k==='t'?1.5:1.25)/clamp(this.rt.speed(),0.85,1.6);this.hop=0.3;this.answer(k,false,null);if(good&&++this.good%2===0)this.join();
  /* the teacher calls it out loud in the first turns; later the bell is enough */
  if((this.saidB[k]|0)<1){this.saidB[k]=1;S.speak(this.rt,[[CHEN,T[k]]]);}};
 g.onTimeUp=function(t){const rt=this.rt,q=this.q,v=q.vs[q.n];rt.test(v.id,false);q.hide=false;this.lit=9;for(let i=q.n;i<q.vs.length;i++)q.got[i]=q.vs[i].k;q.n=q.vs.length;q.done=1;rt.endTurn(t);if(rt.failed){this.ph='end';return;}
  const k=v.k;this.ring(k);this.tag={k,t:0,i:q.vs.indexOf(v)};this.right=k;this.ph='tell';this.lines([[CHEN,T.like(v.past,k)]],()=>{this.right=null;this.after(k,false);});};
 g.onHint=function(){if(!this.live())return;const rt=this.rt,v=this.q.vs[this.q.n];rt.hint();this.lit=9;this.q.hide=false;this.dim=this.dim||pick(KEYS.filter(k=>k!==v.k));S.speak(rt,[[CHEN,v.past]],true);};
 g.onHear=function(){const q=this.q;if(this.talk)S.speak(this.rt,[[this.talk.who,this.talk.s]],true);else if(q&&(this.ph==='ask'||this.ph==='show'))S.speak(this.rt,[[q.k.v,q.s]],true);};

 /* ---------- the end: home time ---------- */
 g.finish=function(){if(this.over)return;this.over=true;this.q=null;this.sp=null;this.ph='out';const last=this.kids.find(k=>k.id==='kh-kid2')||this.kids[1],lc=this.kids[0];this.answer('id',false,null);
  this.shout=null;this.lines([[CHEN,T.home]],()=>{this.sound('t');this.rung.t=1;const out=640+(this.rt.vw?this.rt.vw.r:0)+60;this.kids.forEach((k,i)=>{if(k===last||k===lc)return;k.sit=0;k.next=0;k.fast=1.35;k.wait=i*0.07;k.path=[[out,this.G-10-(i%3)*10]];});lc.sit=0;lc.next=0;lc.path=[[222,this.G-1]];
   this.lines([[last.v,T.sit],[CHEN,T.up]],()=>{last.sit=0;last.next=0;last.fast=1.6;last.path=[[out,this.G-6]];lc.hop=0.3;this.hop=0.3;this.lines([[LC,T.proud]],()=>{this.ph='end';this.talk={who:LC,s:T.proud,t:9,len:99};this.rt.endRound();});});});};

 /* ---------- her finger ---------- */
 g.targets=function(){return this.live()?KEYS.map(k=>this.box(k)):[];};
 g.onDown=function(x,y){if(this.live()){const t=this.rt.targetAt?this.rt.targetAt(x,y):null;let k=t&&t.id;if(!k){const b=KEYS.map(q=>this.box(q)).find(q=>x>=q.x-6&&x<=q.x+q.w+6&&y>=q.y-8&&y<=q.y+q.h+8);k=b&&b.id;}if(k){this.pick(k);return true;}return false;}
  if(this.script&&this.talk&&this.talk.t>0.35){this.talk.t=99;this.rt.talkT=0;return true;}if(this.ph==='show'&&this.w>0.25){this.w=0.25;return true;}return false;};
 g.onUp=function(){};g.onAct=function(){this.onDown(-99,-99);};

 /* ================= time ================= */
 g.update=function(dt){
  const rt=this.rt,sp=clamp(rt.speed(),0.85,1.7);for(const k of KEYS)if(this.rung[k]>0)this.rung[k]=Math.max(0,this.rung[k]-dt*(k==='t'?1.1:k==='d'?0.75:0.6));if(this.pull>0)this.pull-=dt;if(this.hop>0)this.hop-=dt;if(this.tag)this.tag.t+=dt;if(this.shout&&(this.shout.t-=dt)<=0)this.shout=null;if(this.lostT>0)this.lostT-=dt;
  this.waves.forEach(w=>{w.t+=dt;});this.waves=this.waves.filter(w=>w.t<(w.k==='d'?1.1:0.55));this.dust.forEach(d=>{d.t+=dt;});this.dust=this.dust.filter(d=>d.t<0.45);
  this.kids.forEach(k=>this.walk(k,dt,sp));
  if(this.talk){this.talk.t+=dt;if(this.script&&this.talk.t>=this.talk.len&&!(rt.talkT>0)&&!rt.ending)this.line();}
  if(this.q&&this.q.t!=null)this.q.t+=dt;
  if(this.ph==='wait'){this.w-=dt;if(this.w<=0&&!rt.ending)this.next();}
  else if(this.ph==='come'){this.w-=dt;const k=this.sp;if((Math.abs(k.x-k.tx)<3&&!k.path.length)||this.w<=0){k.x=k.tx;k.y=k.ty;k.row=0;this.ask();}}
  else if(this.ph==='show'){this.w-=dt;if(this.w<=0&&!(rt.talkT>0&&this.w>-1.5)&&!rt.ending)this.next();}
  this.auto(dt);this.fin.step(dt);};
 g.walk=function(k,dt,sp){if(k.hop>0)k.hop-=dt;if(k.wait>0){k.wait-=dt;return;}if(k.next&&!k.sit){k.sit=1;k.row=0;this.dust.push({x:k.x,y:k.y,t:0});return;}
  const to=k.path[0]||[k.tx,k.ty],dx=to[0]-k.x,dy=to[1]-k.y,d=Math.hypot(dx,dy);if(d<1.2){k.x=to[0];k.y=to[1];if(k.path.length){k.path.shift();if(!k.path.length){k.tx=k.x;k.ty=k.y;}}else{k.moving=0;k.row=0;}return;}
  const v=(k===this.sp?250:225)*(k.fast||1)*sp,m=Math.min(d,v*dt);k.x+=dx/d*m;k.y+=dy/d*m;k.d+=m;k.moving=1;k.sit=0;k.row=Math.abs(dx)>=Math.abs(dy)*0.8?(dx<0?1:2):(dy<0?3:0);if(Math.random()<dt*7)this.dust.push({x:k.x-Math.sign(dx)*6,y:k.y,t:0.1});};
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.lockT>0||rt.talkT>0)return;this.act+=dt;if(this.act<(rt.turn.demo?1.2:0.35))return;this.act=0;
  const v=this.q.vs[this.q.n],slip=rt.auto&&rt.err&&!rt.turn.demo&&!this.right&&Math.random()<rt.err,k=slip?pick(KEYS.filter(q=>q!==v.k)):v.k,b=this.pos(k);f.go([[b.x,b.y+b.h*0.6,0.1]],null,rt.turn.demo?280:700);};

 /* ================= the picture ================= */
 g.countPic=(c,x,y)=>{const im=pic(KIT);if(im)c.drawImage(im,0,66,38,40,x,y+1,19,20);};
 g.person=function(c,id,x,y,o){o=o||{};const talk=o.talk!=null&&!o.row&&pic(H+'char-'+id+'-talk.png'),im=talk||pic(H+'char-'+id+'-walk.png');if(!im)return;const h=o.hop>0?Math.sin(clamp(o.hop/0.3,0,1)*Math.PI)*7:0;S.blob(c,x,y-1,o.w||13,0.3);c.drawImage(im,talk?48*o.talk:48*(o.fr||0),talk?0:64*(o.row||0),48,64,Math.round(x)-24,Math.round(y-63-h),48,64);};
 g.drawKid=function(c,k,t){const im=pic(KIT),me=k===this.sp;
  if(k.sit&&im){const u=k.hop>0?Math.sin(clamp(k.hop/0.24,0,1)*Math.PI)*5:0;S.blob(c,k.x,k.y-1,14,0.32);c.drawImage(im,SITCOL[k.id]*48,0,48,64,Math.round(k.x)-24,Math.round(k.y-63-u+Math.round(Math.sin(t*2+k.i)*0.4)),48,64);return;}
  const talk=me&&this.ph==='ask'&&this.q&&this.q.t<1.8||this.talk&&this.talk.who===k.v&&(this.over?k.sit||k.v===LC:me);this.person(c,k.id,k.x,k.y,{row:k.row,fr:k.moving?Math.floor(k.d/9)%4:0,hop:k.hop,talk:talk&&!k.moving?2+Math.floor(t*7)%2:null});};
 g.bell=function(c,k,t){const im=pic(KIT),b=BELL[k],p=this.pos(k),a=this.rung[k],sw=Math.sin(t*(k==='t'?19:k==='d'?13:10))*a*(k==='id'?0.3:0.34),idle=Math.sin(t*1.3+p.x)*0.012,dim=this.dim===k,glow=this.right===k;
  if(glow){const r=c.createRadialGradient(p.x,p.y+p.h/2,4,p.x,p.y+p.h/2,p.w);r.addColorStop(0,'rgba(255,240,140,'+(0.75+0.25*Math.sin(t*8))+')');r.addColorStop(1,'rgba(255,240,140,0)');c.fillStyle=r;c.fillRect(p.x-p.w,p.y+p.h/2-p.w,p.w*2,p.w*2);}
  c.save();c.translate(p.x,p.top+5);c.rotate(sw+idle);if(dim)c.globalAlpha=0.38;
  /* the rope over the pole */
  R(c,-2,-8,4,b.r+12,INK);R(c,-1,-8,2,b.r+12,'#d9b678');for(let y=-6;y<b.r+2;y+=4)R(c,-1,y,2,1,'#a67c3e');
    if(im){const s=sw*1.5;c.save();c.translate(0,b.r+b.h-9);c.rotate(-s);R(c,-1,-6,2,14,INK);
   /* a strip of paper hangs from the clapper, as on a wind bell: the example */
   const s2=EX[k],z=14,tw=Math.max(52,textW(c,s2,z)+12);R(c,-0.5,12,1,6,INK);{step(c,-tw/2,16,tw,20,INK);step(c,-tw/2+1.5,17.5,tw-3,17,glow?'#ffe27a':'#fff6dc');text(c,s2.slice(0,-2),-textW(c,s2,z)/2,26,z,INK);text(c,'ed',-textW(c,s2,z)/2+textW(c,s2.slice(0,-2),z),26,z,'#c0392b');}
   c.drawImage(im,b.cl[0],66,16,18,-8,3,16,18);c.restore();c.drawImage(im,b.sx,66,b.w,b.h,-b.w/2,b.r-2,b.w,b.h);}
  /* the sound, cut into the bronze */
  {const z=k==='t'?20:k==='d'?24:28,y=b.r+b.h*0.5+(k==='t'?0:-1);for(const [i,j] of [[-1,0],[1,0],[0,-1],[0,1.5]])text(c,k,i,y+j,z,'#5a3410','center');text(c,k,0,y,z,'#fff6d2','center');}
  c.restore();c.globalAlpha=1;};
 g.wave=function(c,w){if(w.t<0)return;const n=w.k==='d'?3:1;for(let i=0;i<n;i++){const u=w.t/(w.k==='d'?1.1:0.55)-i*0.16;if(u<=0||u>1)continue;const r=w.r+9+u*(w.k==='t'?16:30);c.globalAlpha=Math.min(1,(1-u)*1.6);for(const [z,f] of [[5,'#7a4a12'],[2.4,'#ffe27a']]){c.strokeStyle=f;c.lineWidth=z;for(const a of [0,Math.PI]){c.beginPath();c.arc(w.x,w.y,r,a-0.5,a+0.5);c.stroke();}}}c.globalAlpha=1;c.lineWidth=1;};
 /* the pole, tied to the tree at one end, on a post at the other; her three strings run along it */
 g.rack=function(c,t){const im=pic(KIT),y=this.py,x0=158,x1=608,foot=this.gate-6;if(!im)return;
  S.blob(c,x1-2,foot-1,12,0.3);for(let q=y-4;q<foot;q+=24)c.drawImage(im,480,136,10,Math.min(24,foot-q),x1-7,q,10,Math.min(24,foot-q));R(c,x1-10,y-9,4,12,INK);R(c,x1-9,y-9,2,11,'#8c5a31');R(c,x1+2,y-9,4,12,INK);R(c,x1+3,y-9,2,11,'#8c5a31');
  c.drawImage(im,0,136,462,9,x0,y-4,462,9);for(let i=0;i<4;i++){R(c,x0+14+i*4,y-6,3,13,INK);R(c,x0+14.5+i*4,y-5,2,11,i%2?'#e6c88a':'#cda765');}for(let i=0;i<3;i++){R(c,x1-7+i*4,y-6,3,13,INK);R(c,x1-6.5+i*4,y-5,2,11,i%2?'#e6c88a':'#cda765');}};
 g.strings=function(c,t){const hx=186,hy=this.G-30,y=this.py;c.lineWidth=1.2;KEYS.forEach((k,i)=>{const b=BELL[k],pl=this.pull>0&&this.pk===k?Math.sin(this.pull*8)*5:0;c.strokeStyle='#7a4d22';c.beginPath();c.moveTo(b.x-4,y+8);c.lineTo(178-i*4,y+6+i*2);c.quadraticCurveTo(176-i*4+pl,(y+hy)/2,hx-2+i*2,hy+pl);c.stroke();});c.lineWidth=1;step(c,hx-4,hy-2,8,7,INK);step(c,hx-3,hy-1,6,5,'#cf4436');};
 g.draw=function(c,t){
  const v=this.rt.vw,q=this.q;S.back(this,c,BG,{y:65,low:30});
  this.rack(c,t);for(const k of KEYS)this.bell(c,k,t);this.waves.forEach(w=>this.wave(c,w));
  for(const d of this.dust){c.globalAlpha=0.5*(1-d.t/0.45);for(let i=0;i<3;i++)R(c,d.x-7+i*6,d.y-2-d.t*12*(i%2?1.4:1),4,3,'#e9d3a6');}c.globalAlpha=1;
  /* everybody, the ones further back first */
  const L1=this.kids.map(k=>[k.y,()=>this.drawKid(c,k,t)]);const chenTalks=this.talk&&this.talk.who===CHEN||this.shout&&this.shout.t>0.5;
  L1.push([this.G-4,()=>this.person(c,'kh-chen',118,this.G-4,{talk:chenTalks?2+Math.floor(t*7)%2:(t%3.6>3.45?1:0),w:15})]);
  L1.push([this.G-2,()=>{const up=this.live()||this.pull>0;this.person(c,'kh-her',178,this.G-2,{row:up?2:0,hop:this.hop,w:14});}]);
  L1.sort((a,b)=>a[0]-b[0]).forEach(a=>a[1]());this.strings(c,t);
  if(this.lostT>0)this.lost.forEach((k,i)=>{const y=k.y-56+Math.sin(t*6+i)*1.5;for(const [a,b] of [[-1.5,0],[1.5,0],[0,-1.5],[0,1.5]])text(c,'?',k.x+a,y+b,24,INK,'center','J');text(c,'?',k.x,y,24,GOLD,'center','J');});
  if(this.shout){const s=this.shout;P.say(c,s.s,118,this.G-66,{t,quiet:true,min:4,max:300,fill:'#fff8d6'});}
  if(this.ph==='ask'&&q&&!this.shout)S.bubble(c,this.rt,{x:q.k.x,y:this.G-50,text:'',shown:false,p:S.left(this.rt)});
  this.ribbon(c,t);S.toastDraw(c,this,392,this.B-34);this.fin.draw(c);};
 g.tab=function(c,who,name,y,h){const z=name.length>10?13:name.length>8?14:16;step(c,this.rb.x+4,y,92,h,INK);step(c,this.rb.x+5,y+1,90,h-2,TAB[who]||'#7a4424');text(c,name,this.rb.x+50,y+h/2,z,'#fff','center');};
 g.ribbon=function(c,t){
  const r=this.rb,q=this.q,tk=this.talk;let who=null,name='',line=null;if(tk){who=tk.who;name=tk.n||(who===CHEN?'Teacher Chen':who===LC?'Little Chloe':(KID.find(k=>k.v===who)||{}).n||'');line=tk.s;}else if(q&&/come|ask|show|tell/.test(this.ph)){who=q.k.v;name=q.k.n;}
  if(!who)return;panel(c,r.x,r.y,r.w,r.h,'#fff7e2');this.tab(c,who,name,r.y+4,r.h-10);const x0=r.x+106,ww=r.w-120,my=r.y+r.h/2-2;
  if(line!=null){let z=17;while(z>14&&textW(c,line,z)>ww)z--;text(c,line,x0,my,z,INK);return;}
  if(this.ph==='come'){for(let i=0;i<3;i++)R(c,x0+i*9,my,4,4,Math.floor(t*6)%3===i?'#c9740c':'#d9c39a');return;}
  /* the sentence, the verb on a plate */
  let z=18;const wide=z=>q.bits.reduce((a,b)=>a+(b.v?textW(c,b.w,z)+15:textW(c,b.w,z)),0);while(z>14&&wide(z)>ww)z--;let x=x0,i=0;
  for(const b of q.bits){if(!b.v){text(c,b.w,x,my,z,INK);x+=textW(c,b.w,z);continue;}
   const w=textW(c,b.w,z)+11,on=i===q.n&&!q.done,done=i<q.n,lit=(on&&this.lit>0)||(done&&this.tag&&this.tag.i===i),stem=b.w.slice(0,-2),X=x+2;
   step(c,X,my-12,w,24,on?'#c9740c':INK);step(c,X+1.5,my-10.5,w-3,21,done?'#cdeccb':on?'#ffe08a':'#efe2c4');if(on){c.globalAlpha=0.3+0.3*Math.sin(t*6);step(c,X+1.5,my-10.5,w-3,21,'#fff8d0');c.globalAlpha=1;}
   if(q.hide){for(let d=0;d<3;d++)R(c,X+w/2-10+d*8,my,4,4,'#7a4a1c');}
   else{text(c,stem,X+5.5,my,z,INK);const sx=X+5.5+textW(c,stem,z);text(c,'ed',sx,my,z,lit?'#c0392b':INK);if(lit){const ew=textW(c,'ed',z);R(c,sx,my+9,ew,2,'#c0392b');}}
   if(done){const k=q.got[i],pw=textW(c,k,16)+12,u=this.tag&&this.tag.i===i?ease(this.tag.t*5):1,py=r.y-13-u*3;panel(c,X+w/2-pw/2,py,pw,20,GOLD,{foot:'#d99a1c',lip:'#fff0b8'});text(c,k,X+w/2,py+9,16,'#6b2a10','center');}
   const nx=q.bits[q.bits.indexOf(b)+1];x+=w+(nx&&/^[.,!]/.test(nx.w)?3:4);i++;}
  /* her time: a strip that burns down along the top of the sentence */
  const lf=this.ph==='ask'?S.left(this.rt):null;if(lf!=null){R(c,r.x+106,r.y+r.h-9,(r.w-120)*lf,3,lf>0.5?'#2f8f73':lf>0.25?'#e0a020':'#d2483c');}};

 g.allLines=function(){const o=[],add=(v,s)=>o.push([v,s]);add(CHEN,T.start);KEYS.forEach(k=>add(CHEN,T[k]));for(const id in V){add(CHEN,V[id].past);add(CHEN,T.like(V[id].past,V[id].k));}add(CHEN,T.home);add(CHEN,T.up);
  T.mess.forEach(m=>add(m[0],m[1]));add('khkid2',T.sit);add(LC,T.proud);for(const s in VOICE)add(VOICE[s],plain(s));return o;};
 return g;});
})();
