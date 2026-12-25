/* EnglishTown mini-game: Mei's First Day (December, from the English school). In January somebody taught Chloe her first word;
   now she is the teacher. The two of them walk down snowy Old Street together, from the bakery to the cafe.
   At each stop something catches Mei's eye, or a neighbour says hello. The picture comes close to the two of them and Chloe teaches
   her what to say: out loud (the mic, window.Hear), written (freetalk.js), or from her notebook (three ways to say it, two of them
   wrong). Then Mei says it back. Her words come out as breath in the cold air, one puff a word; about one copy in three has one
   real slip in it ("Can I have some bed, please?"). Chloe touches the word that came out wrong and gives her the right one, or says
   "That's right!". Then Mei turns round and uses it at once with the neighbour, and it works, or it goes sweetly wrong.
   On the way: snow slides off an awning over Mei (touch her), Mei walks off to the wrong shop (touch her), the bus is about to leave
   (less time). Shop signs are a blur, as they are for Mei, until she knows them. She gets braver at every stop: first she walks
   behind, then beside, then in front; her face comes up, her letters grow, she makes her own first joke, and she is the one who
   shouts "Look out!". The last sign is the cafe, and she reads it alone. Nobody helps, and that is the ending.
   A heart is lost only when Chloe teaches a wrong thing or lets a wrong copy pass, once a stop, never at the first stop. What the mic
   thinks it heard never costs one. If she does nothing, Mei tries by herself, gets it wrong, and the street helps her.
   Levels: 1 five stops, big slips, the notebook open; 2 six stops, longer, the words freeze over in the second half, slips of
   grammar too; 3 seven stops, small slips, and the words freeze over as soon as she has said them (Hear brings them back).
   The words tested are curriculum words; the sentences, slips and answers are written here (STOPS). Plain script, offline.
   Needs minigames.js, parts.js and stage.js; uses freetalk.js for writing when it is there. */
(function(global){
'use strict';
if(!global.MiniGames||!MiniGames.stage)return;
const MG=MiniGames,L=MG.lib,P=MG.parts,S=MG.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,wood,INK,GOLD,TEAL,CREAM}=P;
const W='assets/world/',C='assets/characters/',BG=W+'bg-dec-street.png',BUS=W+'prop-bus.png',BUSSNOW=W+'prop-bus-snow.png',CAT=W+'july-popup-cat.png',HERBUST=C+'soft-cx-her.png',MEIBUST=C+'face-mei.png',MEITHIN=C+'face-mei-thin.png'/* her spring jacket, until Coco finds her the green coat */;
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=k=>k*k*(3-2*k),mix=(a,b,k)=>a+(b-a)*k,sim=(a,b)=>global.Hear&&Hear.sim?Hear.sim(a,b,true):String(a).toLowerCase().replace(/[^a-z ]/g,'').trim()===String(b).toLowerCase().replace(/[^a-z ]/g,'').trim()?1:0;

/* ---------- the street: art pixels of bg-dec-street (1600 x 360), from tools/draft/dec/README.md ----------
   b: the board (x, width), t: the word on it; n: where the neighbour stands, m: Mei beside them; look: what the close picture is centred on */
const PLACE={bakery:{b:[17,180],t:'BAKERY',who:'mrslee-winter',v:'mrslee',n:174,m:112,look:[76,192]},
 flowers:{b:[231,166],t:'FLOWERS',who:'lily-winter',v:'lily',n:374,m:312,look:[346,192]},
 mart:{b:[451,172],t:'SHOP',who:'may-winter',v:'may',n:602,m:540,look:[504,192]},
 bookshop:{b:[657,162],t:'BOOKS',who:'lau-winter',v:'lau',n:792,m:730,look:[770,192]},
 fong:{who:'fong-winter',v:'fong',n:912,m:850,look:[950,196]},
 bus:{who:'wong-winter',v:'wong',n:1040,m:978,look:[1082,204]},
 lumi:{b:[1081,154],t:'LUMI',who:'coco-winter',v:'coco',n:1212,m:1150,look:[1126,192]},
 barber:{b:[1269,134],t:'BARBER',who:'kwok-winter',v:'kwok',n:1388,m:1326,look:[1366,192]},
 cafe:{b:[1437,146],t:'CAFE',who:'ben-winter',v:'ben',n:1558,m:1494,look:[1478,192]}};
const ORDER=['bakery','flowers','mart','bookshop','fong','bus','lumi','barber'];
const DOORS={flowers:258,mart:596,bookshop:684,lumi:1208,barber:1296},AWN=[[346,'flowers'],[504,'mart']],AWNY=138;

/* ---------- what Mei learns ----------
   w: the curriculum word; pic: its card; want: why she needs it; pre: the neighbour speaks first; line: one puff for each piece between |
   bad: wrong things to teach, [easy pair, small pair]; slips: [level, which puff, what comes out, [right, two others], what the neighbour says to it]
   ok: the neighbour's answer when she says it right; item: what she carries away */
const STOPS=[
 {id:'bread',at:'bakery',w:'bread',pic:'bread',want:'Mei wants some bread.',line:'Can I|have|some|bread,|please?',bad:[['Can I am some bread, please?','I am bread, please.'],['Can I have some breads, please?','Can I has some bread, please?']],
  slips:[[1,3,'bed,',['bread','bed','bird'],'A bed? This is a bakery, dear. Are you tired?'],[2,3,'breads,',['bread','breads','bready'],"Breads? One or ten, dear, it's all bread."],[3,1,'has',['have','has','having'],"You have, dear, not has. And now you have bread!"]],ok:"Of course, dear. It's still warm!",item:'bread'},
 {id:'three',at:'bakery',w:'three',pic:'three',want:'Mei is looking at the price of the bread.',line:"It's|three|dollars.",bad:[["It's three o'clock.","It's three years old."],["It's three dollar.",'It three dollars.']],
  slips:[[1,1,'tree',['three','tree','free'],'A tree? No trees here, dear. Three! One, two, three.'],[2,2,'dollar.',['dollars','dollar','doll'],'Three dollars, dear. More than one, so dollars!'],[3,0,'Is',["It's",'Is','He'],"Is it? Are you asking me? It's three, dear."]],ok:"That's right, dear! Did you read that by yourself?"},
 {id:'morning',at:'flowers',w:'morning',pic:'sun',want:'Lily is saying hello to Mei.',pre:'Good morning, you two!',line:'Good|morning!|How|are|you?',bad:[['Good night! Who are you?','Good morning! Where are you?'],['Good morning! How is you?','Good morning! How you are?']],
  slips:[[1,2,'How old',['How','How old','Who'],"How old am I? Ha! That's my secret!"],[2,1,'evening!',['morning','evening','night'],"Evening? I've only just had breakfast!"],[3,4,'your?',['you','your','yours'],"How are my what? My flowers? They're cold!"]],ok:"I'm great, thanks. Welcome to Old Street!"},
 {id:'flowers',at:'flowers',w:'flower',pic:'flower',want:'Mei loves the flowers. She wants to tell Lily.',line:'These|flowers|are|beautiful!',bad:[['These flowers are delicious!','These flowers are angry!'],['This flowers are beautiful!','These flowers is beautiful!']],
  slips:[[1,1,'floors',['flowers','floors','flour'],'My floors? Thank you! I washed them this morning.'],[2,0,'This',['These','This','That'],'This one? Or all of them?'],[3,1,'flower',['flowers','flower','flour'],"Only one? But look, I've got hundreds!"]],ok:'Oh, thank you! Here, this one is for you.',item:'flower'},
 {id:'eggs',at:'mart',w:'egg',pic:'egg',want:'Mei wants to know the price of the eggs.',line:'How|much|are|the|eggs?',bad:[['How old are the eggs?','Who are the eggs?'],['How many are the eggs?','How much is the eggs?']],
  slips:[[1,4,'legs?',['eggs','legs','bags'],"My legs? They're not for sale! I need them."],[2,2,'is',['are','is','am'],"One egg? I can't sell you one egg. A box, maybe?"],[3,1,'many',['much','many','more'],'How many? Twelve in a box. How much? Two dollars!']],ok:"Two dollars a box. Don't drop them on the ice!",item:'egg'},
 {id:'milk',at:'mart',w:'milk',pic:'milk',want:"Mei can't find the milk.",line:'Where|is|the|milk,|please?',bad:[['Who is the milk, please?','When is the milk, please?'],['Where the milk is, please?','Where are the milk, please?']],
  slips:[[1,3,'monk,',['milk','monk','mouse'],"A monk? I've never had a monk in my shop!"],[2,1,'are',['is','are','am'],"There's only one kind of milk today, sorry."],[3,2,'a',['the','a','an'],"Any milk? Or the milk by the door? It's the same milk!"]],ok:"It's right behind you! Everyone walks past it.",item:'milk'},
 {id:'book',at:'bookshop',w:'book',pic:'book',want:'Mei wants to read in English at home.',line:"I'm|looking|for|an English|book.",bad:[["I'm cooking an English book.",'I am an English book.'],["I'm look for an English book.","I'm looking an English book."]],
  slips:[[1,1,'cooking',['looking','cooking','locking'],"You're cooking for a book? What does it like to eat?"],[2,1,'look',['looking','look','looks'],"Look? I'm looking too. I lose my glasses every day."],[3,2,'at',['for','at','to'],'At it? At which one? Ah, you want to find one!']],ok:"Take this one. It's very old, like me.",item:'book'},
 {id:'name',at:'bookshop',w:'name',pic:'name',want:"Grandpa Lau has never met Mei.",pre:"Hello! I don't know your face.",line:"My|name|is Mei.|What's|yours?",bad:[["Your name is Mei. What's mine?",'My name is fine, thank you.'],["My name Mei. What's yours?","I name is Mei. What's yours?"]],
  slips:[[1,1,'game',['name','game','lamb'],'A game? I love games! Do you play chess?'],[2,2,'are Mei.',['is Mei','are Mei','am Mei'],'Who are Mei? Oh! Your name is Mei.'],[3,4,'you?',['yours','you','your'],"What am I? I'm an old man with a stick!"]],ok:'Everyone calls me Grandpa Lau. Welcome, Mei!'},
 {id:'help',at:'fong',w:'help',pic:'help',want:'Mei is lost. She wants to ask someone.',line:'Excuse me,|can you|help|me?',bad:[['Excuse me, can I help me?','Go away, can you help me?'],['Excuse me, can you helping me?','Excuse me, do you can help me?']],
  slips:[[1,2,'hold',['help','hold','hello'],'Hold you? Oh, child. All right, come here.'],[2,1,'do you',['can you','do you','are you'],'Do I? Every day, for sixty years!'],[3,3,'my?',['me','my','mine'],'Help your what? Your hat? Your shoes?']],ok:'Of course I can. You remind me of someone, last January.'},
 {id:'bus',at:'bus',w:'bus',pic:'bus',quick:1,want:'Quick! Does this bus go to the harbour?',line:'Does|this|bus|go|to the|harbour?',bad:[['Do you go the bus harbour?','Is this bus a harbour?'],['Do this bus go to the harbour?','Does this bus goes to the harbour?']],
  slips:[[1,2,'boss',['bus','boss','box'],"The boss? That's me! I'm the boss of this bus."],[2,3,'goes',['go','goes','going'],'It goes, yes! Does it go? It does!'],[3,0,'Is',['Does','Is','Do'],"Is it what? It's a bus, miss! And yes, it goes there."]],ok:'It does! Ten minutes, and you can smell the sea.'},
 {id:'leave',at:'bus',w:'leave',pic:'clock',quick:1,want:'Quick! When is the bus leaving?',line:'What|time|does|the bus|leave?',bad:[['What colour does the bus leave?','Who time does the bus leave?'],['What time the bus leaves?','What time is the bus leave?']],
  slips:[[1,4,'live?',['leave','live','love'],'Live? It lives at the station, miss. Next to me!'],[2,2,'is',['does','is','do'],"It's time to go, that's what time it is!"],[3,4,'leaves?',['leave','leaves','leaving'],"It leaves now! But I'll wait one minute for you."]],ok:'In one minute! So, no more questions.'},
 {id:'coat',at:'lumi',w:'coat',pic:'coat',want:'Mei is cold. What does she need?',line:'I|need|a|warm|coat.',bad:[['I need a cold coat.','I am a warm coat.'],['I needs a warm coat.','I need warm coat.']],
  slips:[[1,4,'goat.',['coat','goat','boat'],'A goat? Oh, honey. I only sell clothes!'],[2,3,'worm',['warm','worm','worn'],'A worm coat? Ew! Who makes those?'],[3,1,'needs',['need','needs','needing'],"You need one, yes! Look at you, you're blue."]],ok:"You poor thing, you're freezing! Try this one.",item:'coat'},
 {id:'friend',at:'lumi',w:'friend',pic:'friend',want:'Coco is asking about you.',pre:"Hi, Mei! And who's this with you?",line:"This is|Chloe.|She's|my|friend.",bad:[["This is Chloe. She's my coat.","This is Chloe. She's a bus."],["This is Chloe. He's my friend.",'This is Chloe. She my friend.']],
  slips:[[1,2,"He's",["She's","He's","It's"],'He? Where? I can only see Chloe!'],[2,4,'friends.',['friend','friends','fried'],'Friends? How many Chloes are there? One is enough!'],[3,3,'me',['my','me','mine'],"She's you? No, no. She's yours!"]],ok:"I know! She was new here too. Now we're all friends.",love:1},
 {id:'little',at:'barber',w:'hair',pic:'hair',want:'Only a small haircut, not a big one!',pre:'A haircut? How much do we cut?',line:'Just|a|little,|please.',bad:[['Just a ladder, please.','Just a lion, please.'],['Just a few, please.','Just little, please.']],
  slips:[[1,2,'letter,',['little','letter','ladder'],"A letter? The post office is closed, I'm afraid."],[2,2,'lot,',['little','lot','long'],"A lot? Are you sure? It's very cold out here!"],[3,1,'the',['a','the','an'],'The little what? Oh, just a little. Phew!']],ok:'Just a little. Good! Long hair is warm in winter.'},
 {id:'sorry',at:'barber',w:'sorry',pic:'sorry',stray:1,want:'Oops! Mei walked into the wrong shop.',pre:'Hello! Do you want a haircut?',line:'Sorry!|Wrong|door.',bad:[['Sorry! Wrong dog.','Sorry! Hungry door.'],["Sorry! It's wrong door.",'Sorry! Door is wrong.']],
  slips:[[1,2,'dog.',['door','dog','duck'],"Wrong dog? I don't even have a dog!"],[2,1,'Long',['Wrong','Long','Song'],'A long door? I think it looks normal.'],[3,1,'Strong',['Wrong','Strong','Song'],'A strong door? Yes, it is. Very old wood.']],ok:'Ha! No problem. Everyone does that once.'}];
const say={hi:"Ready, Mei? Let's walk down the street together.",hum:'Hmm ...',oops:"No, wait. That's not how we say it.",now:'Now you, Mei!',puz:['Hm? This word?','This one? Really?'],fine:"That word was right. It's another one.",allgood:'No, it was all right, Mei. I heard it wrong!',
 good:['Perfect!',"That's it!",'Yes! Just like that.','Very good, Mei!'],near:['Almost!','So close!','Nearly!'],look:'Look out!',thanks:'Thank you, Chloe!',shop:["Mei! Not that one. Come with me.","Mei! This way."],back:'Oh! This way.',lostshop:'Wrong shop!',
 cat:['Good morning, cat! How are you?',"He's fine, thank you."],laugh:'Mei made a joke. In English!',lost:'Chloe?',brr:'Brr! Cold!',look2:"Look out, Chloe!",
 wait:"I know that look. I'll wait.",cafe1:'Cafe.',cafe2:'Cafe! It says cafe!',ben:'Good morning! What can I get you?',two:'Two coffees, please. One for me, one for my teacher.',end:"In January I couldn't read it either.",none:"Hm? Let's try that again.",over:"We're cold. Let's go in and try again later."};
/* her first joke is about her own slip of today, when there was one worth it */
const JOKE={bed:"I'm tired, Chloe. Can I have some bed, please?",tree:'Look, Chloe! Three trees!',goat:"I'm not cold now. My goat is very warm.",boss:"Come on, Chloe! Today I'm the boss.",'How old':'Good morning, cat! How old are you?',legs:'I walk and walk. How much are new legs?',monk:'I have milk. But where is the monk?',hold:"I'm cold, Chloe. Can you hold me?"};
const full=s=>s.replace(/\|/g,' '),bare=s=>s.replace(/[.,!?]+$/,''),stops3=s=>(/[.,!?]+$/.exec(s)||[''])[0];
/* the line with one puff changed */
const withPuff=(line,i,w)=>line.split('|').map((x,k)=>k===i?w:x).join(' ');
let lastIds=[],micOff='';

MG.titles.meiday="Mei's First Day";
MG.register('meiday',function(){
 const g={view:{minH:288},rulebook:true,controls:'tap',calm:true,outro:true,cfg:{warm:1,rush:3},minWords:3,maxWords:9,title:"MEI'S FIRST DAY",capX:374,
  card:{host:'Mei',face:MEITHIN,goal:"Teach Mei the words for our street."}};
 g.countPic=(c,x,y)=>{step(c,x,y+3,18,12,INK);step(c,x+1,y+4,16,10,CREAM);R(c,x+4,y+7,10,1.5,'#8f6a45');R(c,x+4,y+10,7,1.5,'#8f6a45');R(c,x+4,y,1.5,3,INK);R(c,x+12.5,y,1.5,3,INK);};
 /* ---------- which stops, which slips ---------- */
 g.plan=function(lv,extra){const n=[0,5,6,7][lv]+(extra?1:0),by=shuffle(ORDER.filter(p=>p!=='bakery'&&p!=='bus'&&p!=='lumi'&&p!=='barber')),end=shuffle(['lumi','barber']);let at=['bakery','bus',end[0]].concat(by.slice(0,n-3));if(at.length<n)at.push(end[1]);
  at=ORDER.filter(p=>at.indexOf(p)>=0);const out=at.map(p=>{const l=STOPS.filter(s=>s.at===p),f=l.filter(s=>lastIds.indexOf(s.id)<0);return pick(f.length?f:l);});lastIds=out.map(s=>s.id);
  if(extra)out[0]=STOPS[0];/* the example is always bread and bed */
  /* about one copy in three goes wrong; never her first one, but always the one in the example */
  const from=extra?2:1,bad=shuffle(out.map((s,i)=>i).filter(i=>i>=from)).slice(0,Math.max(2,Math.round((n-(extra?1:0))/3)+(lv===3?1:0)));
  return out.map((s,i)=>({s,wrong:bad.indexOf(i)>=0||!!extra&&i===0}));};
 g.makeWords=function(list,ctx,opts){const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.cfg={warm:1,rush:[0,3,4,5][lv]};this.todo=this.plan(lv);
  const seen={},ws=this.todo.map(q=>this.word(q.s)).filter(w=>w&&!seen[w.id]&&(seen[w.id]=1));return ws;};
 g.word=function(s){const w=S.word(s.w);return Object.assign({},w||{id:s.w,t:s.w},{isNew:false},w&&w.pic===true?{}:{draw:S.hearIcon});};
 g.slipOf=function(s){const lv=this.level,l=s.slips.filter(q=>q[0]===(lv>1&&Math.random()<0.3?lv-1:lv));return l.length?pick(l):s.slips[0];};
 g.init=function(rt){this.rt=rt;const demo=!!(rt.dir.q[0]&&rt.dir.q[0].demo);if(demo||rt.round>1)this.todo=this.plan(this.level,demo);this.nAll=this.todo.length;this.si=0;this.k=0;this.known={};this.sq=null;this.line=null;this.ph='seq';this.cur=null;this.close=0;this.closeTo=0;this.pan=0;this.panTo=0;
  this.mei={x:106,y:334,row:3,a:1};this.her={x:-40,y:341,row:2,a:1};this.brave=0;this.item=null;this.fly=null;this.ev=null;this.lump=null;this.puffs=null;this.note='';this.mic=null;this.typing=false;this.fing=null;this.jokes=[];this.saved=false;this.bars=0;this.barsTo=0;this.read=0;this.glow=0;this.camUp=0;this.zoomEnd=0;this.busX=0;this.busGo=0;this.hush=false;this.cards=null;this.white=0;this.hop={};this.happy=0;this.sad=0;this.wait0=0;this.sub=null;
  this.cam=0;this.segs=this.events();
  S.preload([BG,BUS,BUSSNOW,CAT,HERBUST,MEIBUST,MEITHIN].concat(S.hostPics('mei'),S.hostPics('mei-thin'),S.hostPics('cx-her'),...this.todo.map(q=>S.hostPics(PLACE[q.s.at].who)),S.hostPics('ben-winter'),this.todo.map(q=>S.card(q.s.pic))));this.onView(rt.vw);};
 /* what happens between two stops: snow off the first awning they pass, and one wrong shop (two at level 3) */
 g.events=function(){const at=this.todo.map(q=>PLACE[q.s.at].m),ev=at.map(()=>null);let from=at[0],snow=false;for(let i=1;i<at.length;i++){const a=AWN.find(w=>w[0]>from+30&&w[0]<at[i]-70);if(a&&!snow){ev[i]={k:'snow',x:a[0]};snow=true;}from=at[i];}
  const free=[];for(let i=1;i<at.length;i++){if(ev[i])continue;const d=Object.keys(DOORS).find(k=>!((k==='mart'||k==='lumi')&&this.todo.some(q=>q.s.at===k))&&DOORS[k]>at[i-1]+66&&DOORS[k]<at[i]-120);if(d&&!this.todo[i].s.stray)free.push([i,d]);}shuffle(free).slice(0,this.level===3?2:1).forEach(([i,d])=>{ev[i]={k:'stray',x:DOORS[d],d};});
  if(!snow&&at.length)ev[1]=ev[1]||{k:'snow',x:from>346?346:0};return ev;};
 g.onView=function(v){this.fl=Math.round(v.H-v.bot);this.H=v.H;this.z0=Math.max(1,v.H/360);this.cut=Math.max(0,360-v.H/this.z0);this.ph0=v.H>400?100:88;this.py=this.fl-this.ph0;this.b=Math.round(cl(this.py-46,120,220));this.x0=Math.round(this.b*0.9+10);this.x1=640-this.x0;this.fs=v.H>400?17:16;
  const y=this.py+22,h=this.ph0-30,m=this.hasMic(),l=m?92:14,r=640-14-(global.FreeTalk&&this.ph!=='fix'?58:0),w=(r-l-16)/3;this.bMic={x:14,y,w:70,h};this.bKey={x:640-14-50,y,w:50,h};this.bPl=[0,1,2].map(i=>({x:l+i*(w+8),y,w,h}));this.bGood={x:205,y:this.fl-56-(v.H>400?8:0),w:230,h:48};};
 g.begin=function(){const G=this;this.her.to=44;this.play([{w:0.25,go:1},{f(){G.mei.row=1;}},{who:'her',s:say.hi},{f(){G.hop.mei=0.01;}},{w:0.4}],()=>this.nextStop());};

 /* ---------- a small script: lines, waits and little things to do, one after the other ---------- */
 g.play=function(list,then){this.ph='seq';this.sq=list.slice();this.sqThen=then;this.cs=null;this.nextStep();};
 g.nextStep=function(){const rt=this.rt;if(rt.dead||rt.state!=='play')return;const s=this.sq&&this.sq.shift();if(!s){const f=this.sqThen;this.cs=null;this.sq=null;this.sqThen=null;if(f&&!this.over0)f();return;}
  if(s.f){s.f();if(this.sq)this.nextStep();return;}this.cs=s;s.left=s.w||0;if(s.s){this.speak(s.who,s.s,s.slow,s);s.left=Math.max(s.left,(0.75+s.s.length*0.052)/cl(rt.speed(),0.85,1.35));}};
 g.speak=function(who,s,slow,o){const v=who==='her'||who==='nar'?'nar':who;this.line={who,s,t:0,o:o||{}};if(o&&o.quiet){this.rt.talkT=0;return;}S.speak(this.rt,o&&o.parts?o.parts:[[v,s]],slow);};
 g.stepSeq=function(dt){const s=this.cs;if(!s)return;s.left-=dt;if(s.left>0||s.s&&this.rt.talkT>0||s.go&&!this.there())return;if(s.s&&!s.keep)this.line=null;this.nextStep();};
 g.there=function(){return [this.mei,this.her].every(a=>a.to==null||Math.abs(a.to-a.x)<2);};

 /* ---------- walking on ---------- */
 g.nextStop=function(){const rt=this.rt;if(rt.ending||rt.failed||rt.dead)return;const t=rt.nextTurn(),q=this.todo[this.si];if(!t||!q){this.finale();return;}
  t.word=this.word(q.s);rt.dir.met.pop();if(!t.demo&&!rt.dir.met.some(w=>w.id===t.word.id))rt.dir.met.push(t.word);
  const s=q.s,place=PLACE[s.at];this.cur={s,place,t,wrong:q.wrong,parts:s.line.split('|'),text:full(s.line),i:this.si};this.ev=this.segs[this.si]?Object.assign({t:0,on:0},this.segs[this.si]):null;this.si++;this.line=null;this.note='';this.puffs=null;this.cards=null;this.ph='walk';if(s.at==='bus'){this.busX=0;this.busGo=0;}};
 g.goal=function(){return this.cur?this.cur.place:PLACE.cafe;};
 g.pace=function(){return 104*cl(this.rt.speed(),0.85,1.6);};
 g.stepWalk=function(dt){const m=this.mei,h=this.her,pl=this.goal(),v=this.pace(),hx=pl.m-60,b=this.brave,gap=b<0.3?-50:b<0.62?30:58,ey=b<0.3?334:b<0.62?326:334;
  if(this.ev&&!this.ev.on&&m.x>=this.ev.x-(this.ev.k==='stray'?34:10)){this.startEvent();return;}
  if(h.x<hx)h.x=Math.min(hx,h.x+v*dt);const near=h.x>=hx-6,want=near?pl.m:h.x+gap;if(m.x<want-1)m.x=Math.min(want,m.x+v*(near||want-m.x>30?1.3:1.0)*dt);m.y+=cl(ey-m.y,-40*dt,40*dt);h.row=m.row=2;h.to=m.to=null;
  if(near&&m.x>=pl.m-1&&h.x>=hx-1)this.arrive();};
 g.arrive=function(){const G=this,q=this.cur;if(!q){this.atCafe();return;}const s=q.s;this.mei.row=s.pre?2:3;this.her.row=2;const l=[];
  if(s.stray)l.push({f(){G.mei.row=3;}},{w:0.3});if(s.pre)l.push({who:q.place.v,s:s.pre});else l.push({who:'mei',s:'...',w:0.7,quiet:1});l.push({f(){G.mei.row=1;G.closeTo=1;G.camUp=0;}},{w:0.6});
  this.play(l,()=>this.teach());};

 /* ---------- on the way ---------- */
 g.startEvent=function(){const e=this.ev,sp=cl(this.rt.speed(),0.85,1.5);e.on=1;e.t=0;e.T=(e.k==='snow'?3.6:3.4)/sp;this.ph='event';this.line=null;this.act=0;if(e.k==='snow'){e.lx=this.mei.x+2;this.mei.row=3;Sound.tone(180,0.25,'triangle',0.05,120);this.line={who:'mei',s:say.hum,t:0,o:{}};}else{this.mei.row=3;this.line={who:'mei',s:'?',t:0,o:{}};}};
 g.stepEvent=function(dt){const e=this.ev,m=this.mei,h=this.her;e.t+=dt;
  if(e.done){e.d+=dt;return;}
  if(e.k==='stray'){const k=Math.min(1,e.t/e.T);m.x+=cl(e.x-m.x,-70*dt,70*dt);m.y=mix(m.y,306,Math.min(1,dt*2.2));const to=Math.min(e.x+96,this.goal().m-60);if(h.x<to){h.x+=this.pace()*0.8*dt;h.row=2;}if(k>=1)this.lostIn();}
  else{if(h.x<e.lx+66){h.x+=this.pace()*0.8*dt;h.row=2;}else h.row=1;if(Math.floor(e.t*5)!==Math.floor((e.t-dt)*5))Sound.tone(140+Math.random()*60,0.05,'triangle',0.03);if(e.t>=e.T)this.snowFalls(false);}};
 g.love=function(a){this.rt.fxHearts(this.sx(a.x),this.sy(a.y-46));};
 /* she touched Mei in time */
 g.save=function(){const G=this,e=this.ev,rt=this.rt;if(!e||e.done)return;e.done=1;e.d=0;if(e.k==='snow'){this.snowFalls(true);return;}
  Sound.pop();this.her.row=1;this.love(this.mei);this.play([{who:'her',s:pick(say.shop)},{f(){G.mei.row=2;}},{who:'mei',s:say.back}],()=>{G.ev=null;G.ph='walk';});};
 g.snowFalls=function(ok){const G=this,e=this.ev,m=this.mei,h=this.her,rt=this.rt;e.done=1;e.d=0;if(ok){this.line={who:'her',s:say.look,t:0,o:{}};S.speak(rt,[['nar',say.look]]);m.to=m.x-62;m.fast=1;}else this.line=null;this.lump={x:e.lx,y:AWNY,v:20,wait:ok?0.28:0,done:0};
  this.play(ok?[{w:1.15,go:1},{f(){m.row=2;m.fast=0;G.line=null;}},{who:'mei',s:say.thanks},{f(){m.to=null;}}]:[{w:0.75},{f(){G.white=1;m.row=0;G.happy=1.2;}},{who:'mei',s:say.brr},{f(){G.hop.mei=0.01;G.hop.her=0.01;}},{w:0.6}],()=>{G.ev=null;G.lump=null;G.white=0;G.ph='walk';});if(!ok)this.white=0;h.row=1;};
 g.lostIn=function(){const G=this,e=this.ev,m=this.mei;e.done=1;e.d=0;P.bell();const l=this.play([{f(){m.out=1;G.line=null;}},{w:1.1},{f(){P.bell();m.out=0;m.row=0;}},{f(){G.her.row=1;}},{who:'mei',s:say.lostshop},{who:'her',s:say.shop[1]}],()=>{G.ev=null;G.ph='walk';});return l;};

 /* ---------- 1. Chloe teaches ---------- */
 g.hasMic=function(){const H=global.Hear;if(global.TEST||!this.rt||this.rt.auto||micOff||!H||!H.listen)return false;try{const own=!!(H.builtIn&&H.builtIn()),down=global.Formats&&Formats.mic&&Formats.mic.down?Formats.mic.down():'';return !!H.can()&&!down&&(own||String(location.protocol)!=='file:');}catch(e){return false;}};
 g.teach=function(){const rt=this.rt,q=this.cur,s=q.s,lv=this.level,bad=lv===1?s.bad[0]:lv===3?s.bad[1]:[pick(s.bad[0]),pick(s.bad[1])];this.ph='teach';this.act=0;this.note='';this.line=null;this.panTo=1;this.mei.row=1;
  this.cards=shuffle([{s:q.text,ok:true}].concat(bad.map(x=>({s:x}))));this.mic1=this.hasMic();this.open=lv===1||!this.mic1||!!q.t.demo;this.onView(rt.vw);
  this.left=this.max=[0,30,27,24][lv]*(s.quick?0.72:1)/cl(rt.speed(),0.85,1.4);S.speak(rt,[['nar',s.want]]);if(s.quick)Sound.honk();};
 g.live=function(){const rt=this.rt;return rt.state==='play'&&!rt.failed&&!rt.ending&&!rt.paused;};
 g.answer=function(i,how){const c=this.cards&&this.cards[i],rt=this.rt,t=this.cur.t;if(!c||c.off||this.ph!=='teach')return;const b=this.bPl[i];
  if(c.ok){this.taught(c.s,b);return;}c.off=1;this.act=0;this.hushMic();rt.markMiss(t);if(!t.demo)rt.test(t.word.id,false);rt.fxWrong(b.x+b.w/2,b.y+b.h/2+38);this.sad=1.6;if(rt.failed){this.lose();return;}this.note=say.oops;S.speak(rt,[['nar',say.oops]]);this.left=Math.max(this.left,this.max*0.5);};
 g.taught=function(s){const G=this,rt=this.rt,q=this.cur;this.hushMic();this.typing=false;this.cards.forEach(c=>{if(!c.ok)c.off=1;});Sound.right(1);this.note='';this.happy=1;
  this.play([{who:'her',s:q.text,slow:this.level===1||rt.dir.slow},{w:0.15}],()=>this.copy(q.wrong));};
 /* ---------- 2. Mei says it back ---------- */
 g.copy=function(wrong){const G=this,rt=this.rt,q=this.cur;q.slip=wrong?this.slipOf(q.s):null;if(q.slip&&!q.t.demo)this.jokes.push(bare(q.slip[2]));const said=q.slip?withPuff(q.s.line,q.slip[1],q.slip[2]):q.text;q.said=said;
  const parts=q.s.line.split('|').map((x,i)=>q.slip&&q.slip[1]===i?q.slip[2]:x);this.puffs=parts.map((s,i)=>({s,i,t:-0.12-i*0.3/cl(rt.speed(),0.85,1.3),bad:!!q.slip&&q.slip[1]===i}));this.layPuffs();this.panTo=0.001;this.cards=null;this.ph='copy';this.line=null;this.freeze=0;this.tries=0;this.shiver=false;S.speak(rt,[['mei',said]]);};
 g.layPuffs=function(){const c=this.rt.c,z=this.H>400?21:18,ps=this.puffs,gap=7,wMax=this.x1-this.x0+(this.H>400?10:0),rows=[[]];let x=0;for(const p of ps){p.z=z;p.w=Math.max(48,textW(c,p.s,z)+24);p.h=this.H>400?48:42;if(x&&x+p.w>wMax){rows.push([]);x=0;}rows[rows.length-1].push(p);x+=p.w+gap;}
  const lh=(this.H>400?48:42)+8,top=Math.max(46,46+((this.bGood.y-24)-46-rows.length*lh)/2);rows.forEach((r,j)=>{const w=r.reduce((a,p)=>a+p.w+gap,-gap);let q=320-w/2;for(const p of r){p.x=q;p.y=top+j*lh;q+=p.w+gap;}});};
 g.judge=function(){const lv=this.level,rt=this.rt;this.ph='judge';this.act=0;this.left=this.max=[0,14,12,10][lv]/cl(rt.speed(),0.85,1.4);};
 g.good=function(slow){const q=this.cur,rt=this.rt;if(this.ph!=='judge')return;if(q.slip){this.letPass();return;}
  if(slow){rt.slip();this.wide(q.text);return;}this.praise();};
 g.praise=function(){const G=this,rt=this.rt,q=this.cur,t=q.t;q.done=1;this.happy=1.6;rt.fxRight(320,this.bGood.y-6);if(t.special||q.s.love)rt.fxHearts(320,this.bGood.y-40);if(!t.demo&&!t.missed)rt.test(t.word.id,!t.hint);
  this.puffs.forEach(p=>{p.gold=1;p.ice=0;});this.play([{who:'her',s:pick(say.good),at:'low'},{w:0.1}],()=>this.wide(q.text));};
 /* she touched one word */
 g.touch=function(i){const p=this.puffs&&this.puffs[i],G=this,rt=this.rt,q=this.cur;if(!p||this.ph!=='judge')return;if(p.bad){Sound.pop();rt.poof(p.x+p.w/2,p.y+p.h/2);p.gone=1;this.fix();return;}
  rt.slip();this.tries++;p.shake=0.5;Sound.tone(300,0.12,'triangle',0.06,220);
  if(!q.slip){this.play([{who:'mei',s:pick(say.puz)},{who:'her',s:say.allgood}],()=>this.wide(q.text));return;}
  this.play([{who:'mei',s:pick(say.puz)}].concat(this.tries>1?[{f(){G.shiver=true;}}]:[]),()=>{this.note=say.fine;this.ph='judge';this.act=0;this.left=Math.max(this.left,this.max*0.6);});};
 /* ---------- 3. a kind word ---------- */
 const SMALL=/^(a|an|the|is|are|is mei|how|much|have|does|do|go|for|need|my|me|you|yours|it's|she's|these|can you|friend|flowers|dollars)$/i;
 g.phrase=function(q){const i=q.slip[1],w=q.slip[3][0];if(!SMALL.test(w))return w.charAt(0).toUpperCase()+w.slice(1)+'.';let a=i,b=i;while(a>0&&!/[.!?]$/.test(q.parts[a-1]))a--;while(b<q.parts.length-1&&!/[.!?]$/.test(q.parts[b]))b++;return q.parts.slice(a,b+1).join(' ');};
 g.fix=function(){const q=this.cur,rt=this.rt;this.ph='fix';this.act=0;this.note='';this.panTo=1;this.mic1=this.hasMic();this.onView(rt.vw);this.cards=shuffle(q.slip[3].map((s,i)=>({s,ok:i===0})));this.open=true;this.left=this.max=[0,14,12,10][this.level]/cl(rt.speed(),0.85,1.4);};
 g.fixed=function(i,free){const c=this.cards&&this.cards[i],rt=this.rt,q=this.cur,t=q.t,G=this;if(!c||c.off||this.ph!=='fix')return;const b=this.bPl[i];
  if(!c.ok){c.off=1;this.act=0;rt.markMiss(t);if(!t.demo)rt.test(t.word.id,false);rt.fxWrong(b.x+b.w/2,b.y+b.h/2+38);this.sad=1.4;if(rt.failed){this.lose();return;}this.note=say.none;return;}
  this.hushMic();const near=pick(say.near),ph=this.phrase(q);this.cards.forEach(x=>{if(!x.ok)x.off=1;});this.note='';this.happy=1;if(free)rt.slip();else Sound.right(2);
  this.play([{who:'her',s:near+' '+ph,parts:[['nar',near],['nar',ph]],at:'low'},{f(){const p=G.puffs[q.slip[1]];p.s=q.parts[q.slip[1]];p.gone=0;p.t=0;p.bad=false;G.puffs.forEach(z=>{z.ice=0;z.age=0;});G.layPuffs();G.panTo=0.001;G.cards=null;}},{who:'mei',s:q.text,puff:1}],()=>{q.slipWas=q.slip;q.slip=null;G.praise();});};
 /* a wrong copy she let go: the street hears it */
 g.letPass=function(){this.cur.pass=1;this.wide(this.cur.said);};
 /* ---------- 4. Mei uses it at once ---------- */
 g.wide=function(line){const G=this,rt=this.rt,q=this.cur,s=q.s,t=q.t,v=q.place.v,bad=!!q.pass;this.hushMic();this.panTo=0;this.closeTo=0;this.puffs=null;this.cards=null;this.note='';this.mei.row=2;this.her.row=2;this.camUp=0;
  const l=[{w:0.5},{who:'mei',s:line}];
  if(bad)l.push({who:v,s:q.slip[4]},{f(){rt.markMiss(t);if(!t.demo)rt.test(t.word.id,false);rt.fxWrong(G.sx(G.mei.x),G.sy(G.mei.y-118));G.blush=2.2;G.happy=0;rt.endTurn(t);G.trim();}},{w:0.5},{f(){if(rt.failed)G.lose();}},{who:'mei',s:q.text});
  else l.push({f(){rt.fxAt={x:G.sx(G.mei.x),y:G.sy(G.mei.y-110)};rt.endTurn(t);G.trim();}},{who:v,s:s.ok});
  l.push({f(){G.known[s.at]=1;G.k++;if(s.id==='coat')G.mei.coat=1;G.braver(!bad);if(s.item)G.fly={id:s.item,t:0,x:q.place.n,y:q.place.n};G.hop.mei=0.01;if(s.id==='help'&&bad&&q.slip[2]==='hold')G.love(G.mei);if(!bad)Sound.tone(880,0.12,'sine',0.05,1320);}},{w:0.55});
  if(s.at==='bus')l.push({f(){G.busGo=0.01;Sound.honk();}},{w:0.7});
  if(s.id==='morning'&&!bad)l.push({f(){G.catAt=G.mei.x+64;G.mei.row=2;}},{who:'mei',s:say.cat[0]},{f(){rt.fxHearts(G.sx(G.catAt),G.sy(300));Sound.tone(700,0.18,'sine',0.06,980);}},{who:'mei',s:say.cat[1]});
  this.play(l,()=>{if(!rt.failed)this.nextStop();});};
 /* a missed word comes back in her days, not twice on one street */
 g.trim=function(){const d=this.rt.dir;d.q=d.q.filter(x=>x.phase!=='again');};
 g.braver=function(ok){this.braveTo=Math.min(1,this.k/Math.max(1,this.nAll-(ok?1:0)));};
 g.lose=function(){const G=this;if(this.over0)return;this.hushMic();this.closeTo=0;this.panTo=0;this.puffs=null;this.cards=null;this.sq=null;this.cs=null;this.line=null;this.ph='end';this.over0=1;this.speak('her',say.over,false,{});};

 /* ---------- the last sign ---------- */
 g.finale=function(){this.cur=null;this.ev=null;this.ph='walk';this.brave=Math.max(this.brave,0.75);this.fin0=1;this.joke=null;};
 g.stepFin=function(){/* half way to the cafe: her first joke */if(this.fin0===1&&this.mei.x>Math.min(1380,PLACE.cafe.m-90)){this.fin0=2;const G=this,rt=this.rt,k=this.jokes.find(x=>JOKE[x]),l=[];this.mei.row=1;this.her.row=2;
   if(k)l.push({who:'mei',s:JOKE[k]});else{this.catAt=this.mei.x+56;l.push({f(){G.mei.row=2;}},{who:'mei',s:say.cat[0]},{f(){Sound.tone(700,0.18,'sine',0.06,980);G.mei.row=1;}},{who:'mei',s:say.cat[1]});}
   l.push({f(){G.hop.her=0.01;G.hop.mei=0.01;G.happy=1.5;G.love(G.her);Sound.right(4);}},{who:'nar',s:say.laugh,sub:1});this.play(l,()=>{G.ph='walk';});}};
 g.atCafe=function(){const G=this,rt=this.rt,m=this.mei,h=this.her;this.fin0=3;this.brave=1;const lx=h.x;
  this.play([{f(){m.row=2;h.row=2;G.warn=lx;Sound.tone(180,0.25,'triangle',0.05,120);}},{w:0.55},{f(){m.row=1;}},{who:'mei',s:say.look2,keep:1},{f(){h.to=h.x-56;h.fast=1;G.lump={x:lx,y:AWNY,v:20,wait:0.1,done:0};}},{w:1,go:1},{f(){G.line=null;h.fast=0;h.row=2;G.warn=0;G.hop.her=0.01;G.love(m);}},{w:0.7},
   {f(){G.item=null;h.to=PLACE.cafe.m-74;m.to=PLACE.cafe.m;m.y=327;h.y=331;G.hush=true;G.barsTo=1;}},{w:0.4,go:1},{f(){m.row=3;h.row=2;G.lump=null;}},{w:0.9},{who:'nar',s:say.wait,sub:1},{f(){G.reading=0.01;}},{w:3.4},{who:'mei',s:say.cafe1,small:1},{w:0.7},{f(){G.known.cafe=1;G.glowTo=1;m.row=1;G.hop.mei=0.01;[523,659,784,1047].forEach((f,i)=>Sound.tone(f,0.5,'sine',0.05,null,i*0.12));G.love(m);}},{who:'mei',s:say.cafe2,big:1},
   {f(){m.row=2;P.bell();G.ben=1;}},{who:'ben',s:say.ben},{who:'mei',s:say.two,big:1},{f(){h.row=2;G.love(h);h.to=m.x-40;}},{w:0.5,go:1},{f(){m.row=3;h.row=3;G.endShot=1;}},{who:'nar',s:say.end,sub:1},{w:0.8}],()=>{this.ph='end';rt.endRound();});};

 /* ---------- hands, voice, keys ---------- */
 g.targets=function(){if(!this.live()||this.typing)return [];const o=[];
  if(this.ph==='event'&&this.ev&&!this.ev.done){const a=this.mei;o.push({id:'mei',x:this.sx(a.x)-34*this.z0,y:this.sy(a.y-128),w:68*this.z0,h:126*this.z0});}
  else if((this.ph==='teach'||this.ph==='fix')&&this.pan>0.7){if(this.open)this.bPl.forEach((b,i)=>{if(this.cards[i]&&!this.cards[i].off)o.push(Object.assign({id:'p'+i},b));});else o.push({id:'book',x:this.bPl[0].x,y:this.bPl[0].y,w:this.bPl[2].x+this.bPl[2].w-this.bPl[0].x,h:this.bPl[0].h});if(this.mic1)o.push(Object.assign({id:'mic'},this.bMic));if(global.FreeTalk&&this.ph==='teach'&&!this.rt.auto)o.push(Object.assign({id:'key'},this.bKey));}
  else if(this.ph==='judge'){this.puffs.forEach(p=>o.push({id:'w'+p.i,x:p.x,y:p.y,w:p.w,h:p.h}));o.push(Object.assign({id:'good'},this.bGood));}
  return o;};
 g.pick=function(id){if(!this.live())return;const n=+id.slice(1);if(id==='mei')this.save();else if(id==='good'){this.good();}else if(id==='mic')this.listen();else if(id==='key')this.write();else if(id==='book'){this.open=true;Sound.place();this.rt.slip();}else if(id[0]==='w')this.touch(n);else if(id[0]==='p'){if(this.ph==='fix')this.fixed(n);else this.answer(n);}};
 g.onTap=function(){if(this.typing){FreeTalk.close();return true;}return false;};
 g.onAct=function(){if(this.ph==='event')this.save();else if(this.ph==='judge')this.good();};
 g.hushMic=function(){const m=this.mic;this.mic=null;if(m&&m.api&&m.api.stop)try{m.api.stop(true);}catch(e){}};
 /* the mic gets the lines on the screen to choose from; a line it heard wrong never costs a heart */
 g.listen=function(){if(this.mic){const m=this.mic;try{m.api.stop();}catch(e){}return;}const cs=this.cards.filter(c=>!c.off),ok=cs.findIndex(c=>c.ok),fix=this.ph==='fix',ph=this.ph,m=this.mic={hot:0,heard:''},mine=()=>this.mic===m&&!this.rt.dead,say1=cs.map(c=>bare(c.s));this.rt.talkT=0;this.note='';
  const close=s=>Hear.sim(s,cs[ok].s)>=(fix?0.8:0.75);
  try{m.api=Hear.listen({choices:cs.map((c,i)=>fix?say1[i]:c.s),listening:()=>{if(mine())m.hot=1;},heard:s=>{if(mine())m.heard=s;},thinking:()=>{if(mine())m.hot=2;},fits:(gs,end)=>mine()&&gs.some(close)||!!end&&false,
   done:r=>{if(!mine()||this.ph!==ph)return;this.mic=null;if(r&&/not-allowed|service|audio-capture|unsupported|broken/.test(r.error||'')){micOff=r.error;this.mic1=false;this.open=true;this.onView(this.rt.vw);this.note=Hear.why(r.error);return;}
    const i=this.cards.findIndex(c=>c.ok);if(r&&(r.choice===ok||r.ok||(r.guesses||[]).some(close))){if(fix)this.fixed(i);else this.taught();return;}
    this.open=true;this.act=0;this.note=r&&r.text?'I heard: "'+r.text.slice(0,34)+'". Say it once more.':Hear.why(r&&r.error);}});}catch(e){micOff='broken';this.mic=null;this.mic1=false;this.open=true;this.onView(this.rt.vw);}};
 g.write=function(){if(!global.FreeTalk||this.typing)return;const q=this.cur,rt=this.rt;this.hushMic();this.typing=true;FreeTalk.ask({parent:rt.cv.parentNode||document.body,question:q.s.want,samples:[q.text],placeholder:'Write it for Mei',keep:false,onHint:()=>this.hinted(),onHear:()=>S.speak(rt,[['nar',q.s.want]])}).then(r=>{this.typing=false;if(rt.dead||this.cur!==q||this.ph!=='teach'||r.how==='closed'||!r.text)return;this.wrote(r.text);});};
 /* her own words are fine when they hold the word and make a sentence; Mei then learns the short way to say it */
 g.wrote=function(s){const q=this.cur,ok=sim(s,q.text),w=this.cards.map(c=>c.ok?0:sim(s,c.s)),k=w.indexOf(Math.max(...w)),j=FreeTalk.judge(s,{verb:'any',words:[q.s.w].concat(q.parts.map(p=>bare(p).toLowerCase()).filter(p=>p.length>3)),min:q.parts.length<4?2:3});
  if(ok>=0.97||ok>=w[k]&&ok>=0.72){this.taught();return;}if(w[k]>=0.92){this.open=true;this.answer(k);return;}if(j.ok&&!j.slip){this.taught();return;}this.open=true;this.act=0;this.note=say.none;};
 g.hinted=function(){const t=this.rt.turn;if(t&&!t.hint&&!t.done){t.hint=true;if(!t.demo)this.rt.ctx.hints=(this.rt.ctx.hints|0)+1;Sound.pop();}};
 g.onHint=function(){if(this.ph==='teach'||this.ph==='fix'){this.hinted();this.open=true;const w=this.cards.filter(c=>!c.ok&&!c.off);if(w.length)w[0].off=1;}else if(this.ph==='judge'){this.hinted();this.shiver=true;this.puffs.forEach(p=>{p.ice=0;p.age=0;});}else if(this.ph==='event')this.ev.lit=1;};
 g.onHear=function(){const rt=this.rt,q=this.cur;if(!q)return;if(this.ph==='teach')S.speak(rt,[['nar',q.s.want]]);else if(this.ph==='judge'||this.ph==='fix'){S.speak(rt,[['mei',q.said]],true);this.puffs.forEach(p=>{p.ice=0;p.age=-1.2;});}};
 /* self-play goes through the same doors as her finger */
 g.auto=function(dt){const rt=this.rt;if(rt.talkT>0&&this.ph!=='event'){return;}this.act+=dt;const err=!rt.turn||rt.turn.demo?0:rt.err,ts=this.targets();if(!ts.length)return;const w=this.ph==='event'?1.1:this.ph==='judge'?1.5:this.ph==='fix'?0.9:1.4;
  if(!this.fing||this.fing.ph!==this.ph){let id;const bad=Math.random()<err;if(this.ph==='event')id=bad?null:'mei';else if(this.ph==='judge'){const i=this.puffs.findIndex(p=>p.bad);id=this.cur.slip?(bad?'good':'w'+i):bad?'w0':'good';}else{if(!this.open)id='book';else{const l=this.cards.map((c,i)=>({c,i})).filter(o=>!o.c.off&&(bad?!o.c.ok:o.c.ok));id=l.length?'p'+pick(l).i:'p'+this.cards.findIndex(c=>c.ok);}}this.fing={ph:this.ph,id,x:320,y:this.fl-10,t:0};}
  const f=this.fing,b=ts.find(q=>q.id===f.id);if(!b){if(this.ph!=='event')this.fing=null;return;}const tx=b.x+b.w/2,ty=b.y+b.h*0.62,k=Math.min(1,dt*6);if(this.act>w-0.7){f.x+=(tx-f.x)*k;f.y+=(ty-f.y)*k;}if(this.act>=w){this.fing=null;this.act=0;this.pick(b.id);}};

 /* ---------- time ---------- */
 g.update=function(dt){const rt=this.rt,m=this.mei,h=this.her;if(this.line)this.line.t+=dt;for(const k in this.hop)if(this.hop[k]>0){this.hop[k]+=dt;if(this.hop[k]>0.5)this.hop[k]=0;}
  const go=(a,b,v)=>a+cl(b-a,-v*dt,v*dt);this.close=go(this.close,this.closeTo,2.1);this.pan=go(this.pan,this.panTo,4);this.bars=go(this.bars,this.barsTo,1.6);this.brave=go(this.brave,this.braveTo||0,0.5);this.glow=go(this.glow,this.glowTo||0,0.7);this.zoomEnd=go(this.zoomEnd,this.endShot?1:this.reading>0?0.62:0,this.reading>0&&!this.endShot?0.17:0.3);
  this.happy=Math.max(0,this.happy-dt);this.sad=Math.max(0,this.sad-dt);this.blush=Math.max(0,(this.blush||0)-dt);if(this.reading>0)this.reading+=dt;if(this.busGo>0){this.busGo+=dt;this.busX+=this.busGo*240*dt;}if(this.fly){this.fly.t+=dt*1.6;if(this.fly.t>=1){this.item=this.fly.id;this.fly=null;}}
  const l=this.lump;if(l&&!l.done){if(l.wait>0)l.wait-=dt;else{l.v+=900*dt;l.y+=l.v*dt;if(l.y>=(this.ev&&!m.to&&!h.fast?m.y-118:334)){l.done=1;Sound.tone(90,0.25,'sine',0.16,50);rt.shake(0.15);}}}
  if(this.puffs)this.puffs.forEach(p=>{const was=p.t;p.t+=dt;if(was<0&&p.t>=0)Sound.tone(1200,0.04,'sine',0.012,700);if(p.shake>0)p.shake-=dt;});
  if(rt.failed&&this.ph!=='end'){this.lose();return;}
  for(const a of [m,h])if(a.to!=null&&this.ph==='seq'){const d=a.to-a.x;if(Math.abs(d)>1){a.x+=cl(d,-1,1)*Math.min(Math.abs(d),(a.fast?230:90)*dt);if(!a.fast)a.row=d<0?1:2;}}
  if(this.ph==='seq')this.stepSeq(dt);else if(this.ph==='walk'){if(this.fin0===1)this.stepFin();if(this.ph==='walk')this.stepWalk(dt);}else if(this.ph==='event')this.stepEvent(dt);
  else if(this.ph==='copy'){const p=this.puffs[this.puffs.length-1];if(p.t>0.45&&!(rt.talkT>0))this.judge();}
  if(this.ph==='end'&&this.over0&&this.line&&this.line.t>2.6)this.line=null;
  if(this.ph==='judge'){const lv=this.level,froz=lv===3||lv===2&&rt.progress()>=0.45;if(froz&&!rt.isAuto()|0)this.puffs.forEach(p=>{p.age=(p.age||0)+dt;p.ice=cl((p.age-(lv===3?0.7:1.6))*1.6,0,1);});}
  /* the time she has: it waits while someone speaks, while she speaks and while she writes */
  if((this.ph==='teach'||this.ph==='judge'||this.ph==='fix')&&!rt.isAuto()&&!this.typing&&!this.mic&&!(rt.talkT>0)&&this.pan>=0){const was=this.left;this.left-=dt;if(this.cur.s.quick&&this.ph==='teach'&&Math.floor(was/4)!==Math.floor(this.left/4))Sound.honk();
   if(this.left<=0){if(this.ph==='teach')this.alone();else if(this.ph==='judge')this.good(true);else this.fixed(this.cards.findIndex(c=>c.ok),true);}}
  if(rt.isAuto()&&!rt.ending)this.auto(dt);
  /* the camera keeps both of them in the picture and looks a little ahead */
  const want=(m.x+h.x)/2+(this.ph==='walk'||this.ph==='event'?46:28);this.cam+=(want-this.cam)*Math.min(1,dt*3.2);if(Math.abs(want-this.cam)>420)this.cam=want;};
 /* no teacher: Mei tries by herself, and gets it wrong */
 g.alone=function(){const rt=this.rt;rt.slip();this.hushMic();this.play([{who:'mei',s:say.lost},{w:0.2}],()=>this.copy(true));};

 /* ---------- the picture ---------- */
 g.view0=function(){const v=this.rt.vw,k=ease(this.close),ze=1+0.22*ease(this.zoomEnd),z=this.z0*(1+k)*ze,lk=this.cur?this.cur.place.look:[this.cam,190],cx=mix(mix(this.cam,1478,ease(this.zoomEnd)),lk[0],k),vis=v.H/z;let left=cx-320/z;const lo=v.l/z,hi=1600-(640+v.r)/z;left=mix(cl(left,lo,hi),Math.min(left,hi),k);
  const top=mix(mix(this.cut,cl(102,0,360-vis),ease(this.zoomEnd)),Math.max(0,lk[1]-((40+this.py)/2)/z),k);const s=v.S;this.vz=z;this.vx=Math.round(left*z*s)/s/z;this.vy=Math.round(top*z*s)/s/z;};
 g.sx=function(x){return (x-(this.vx||0))*(this.vz||1);};g.sy=function(y){return (y-(this.vy||0))*(this.vz||1);};
 const lines=(c,s,w,fs)=>{const o=[];let l='';for(const x of String(s).split(' ')){const t=l?l+' '+x:x;if(l&&textW(c,t,fs)>w){o.push(l);l=x;}else l=t;}if(l)o.push(l);if(o.length>1&&!lines.busy){lines.busy=1;let q=w,best=o;while(q>60){q-=8;const n=lines(c,s,q,fs);if(n.length>o.length||n.some(a=>textW(c,a,fs)>q))break;best=n;}lines.busy=0;return best;}return o;};
 /* a speech bubble: box round the lines; tail 'down' at tx, or on the left or right edge */
 function bubble(c,ls,o){const fs=o.fs,lh=fs+4,w=Math.max(34,...ls.map(l=>textW(c,l,fs)))+22,h=ls.length*lh+12,x=Math.round(o.right!=null?o.right-w:cl(o.x-(o.tail==='down'?w/2:0),o.min,o.max-w)),y=Math.round(o.tail==='down'?Math.max(o.top||0,o.y-h):o.y);
  panel(c,x,y,w,h,o.fill||'#ffffff',{foot:o.foot});if(o.tail==='down'){const tx=cl(o.tx,x+12,x+w-12);for(let i=0;i<8;i++){R(c,tx-8+i,y+h-2+i,16-2*i,1.3,INK);if(i<7)R(c,tx-6.4+i,y+h-3+i,12.8-2*i,1.4,o.fill||'#ffffff');}}
  else{const d=o.right!=null?1:-1,ex=d>0?x+w:x,ty=y+Math.min(h-13,18);for(let i=0;i<7;i++){R(c,ex+d*(i-0.5)-(d<0?1:0),ty-6+i,1.4,13-i*1.8,INK);if(i<6)R(c,ex+d*(i-1.6)-(d<0?1:0),ty-4.5+i,1.4,Math.max(1,9.5-i*1.8),o.fill||'#ffffff');}}
  ls.forEach((l,i)=>text(c,l,x+w/2,y+6+lh/2+i*lh,fs,o.ink||INK,'center'));return {x,y,w,h};}
 const man=(c,sheet,x,y,row,fr,talk,t)=>{const im=talk&&pic(C+'char-'+sheet+'-talk.png')||pic(C+'char-'+sheet+'-walk.png');if(!im)return;c.imageSmoothingEnabled=false;const tk=talk&&im.naturalHeight===64;c.drawImage(im,tk?48*(2+Math.floor(t*7)%2):fr*48,tk?0:row*64,48,64,Math.round(x-48),Math.round(y-126),96,128);};
 g.draw=function(c,t){const rt=this.rt,v=rt.vw;if(rt.paused&&this.mic)this.hushMic();this.view0();const z=this.vz,k=ease(this.close),im=pic(BG),xl=-Math.ceil(v.l)-1,xw=Math.ceil(v.W)+3;
  R(c,xl,0,xw,Math.ceil(v.H)+1,'#dfe9f5');c.save();c.translate(-this.vx*z,-this.vy*z);c.scale(z,z);c.imageSmoothingEnabled=false;
  if(im){c.drawImage(im,0,0);if(this.vx<v.l/z){c.save();c.scale(-1,1);c.drawImage(im,0,0,240,360,0,0,240,360);c.restore();}}
  this.boards(c,t);if(this.glow>0)this.warm(c,t);this.people(c,t);c.restore();
  this.flakes(c,t,xl,xw);if(this.glow>0)this.light(c,t);
  if(k>0.01){const gy=this.H*0.46,gx=c.createRadialGradient(320,gy,40,320,gy,370);gx.addColorStop(0,'rgba(24,26,58,0)');gx.addColorStop(0.45,'rgba(24,26,58,'+0.22*k+')');gx.addColorStop(1,'rgba(18,20,50,'+0.74*k+')');c.fillStyle=gx;c.fillRect(xl,0,xw,v.H+1);c.save();c.globalCompositeOperation='lighter';const gw=c.createRadialGradient(320,gy,10,320,gy,260);gw.addColorStop(0,'rgba(255,150,50,'+(0.26+0.02*Math.sin(t*1.7))*k+')');gw.addColorStop(1,'rgba(255,120,30,0)');c.fillStyle=gw;c.fillRect(xl,0,xw,v.H+1);c.restore();this.busts(c,t,k);}
  const ln=this.line;if(ln){if(ln.o.sub)this.sub1(c,ln);else if(k>0.6)this.closeLine(c,ln);else if(k<0.4)this.wideLine(c,ln);}
  if(k>0.6){if(this.puffs)this.drawPuffs(c,t);if(this.ph==='teach'&&this.pan>0.4||this.ph==='seq'&&this.cards&&!this.puffs)this.thing(c,t);if(this.ph==='judge')this.goodButton(c,t);}
  if(this.pan>0.01)this.book(c,t);if(this.bars>0){const h=Math.round(14*ease(this.bars));R(c,xl,0,xw,h,'#120b08');R(c,xl,v.H-h,xw,h+1,'#120b08');if(ln&&ln.o.sub)this.sub1(c,ln);}
  if(this.ph==='event'&&this.ev&&!this.ev.done)this.warnMei(c,t);
  if(rt.isAuto()&&this.fing&&this.fing.id&&this.act>0.2)S.hand(c,this.fing.x,this.fing.y,false);};

 /* the shop signs: a blur until Mei knows the word */
 g.boards=function(c,t){for(const id in PLACE){const p=PLACE[id];if(!p.b)continue;const [x,w]=p.b,cx=x+w/2,n=p.t.length,known=this.known[id],lw=13,x0=cx-n*lw/2,read=id==='cafe'&&this.reading>0?Math.floor(this.reading/0.8):0;
  if(id==='cafe'&&this.glow>0){c.globalAlpha=0.75*this.glow;R(c,x+1,118,w-2,15,'#ffe39a');c.globalAlpha=1;}
  for(let i=0;i<n;i++){const lx=x0+i*lw;if(known||i<read){text(c,p.t[i],lx+lw/2,125.5,16,id==='cafe'&&this.glow>0.3?'#8a2f12':'#4a2a18','center','J');continue;}
   const wob=id==='cafe'&&this.reading>0&&i===read?Math.sin(t*20)*0.8:0;for(let a=0;a<4;a++)for(let b=0;b<4;b++){const q=(i*31+a*17+b*7+n*13+a*b*5)%11;if(q<3)continue;c.globalAlpha=0.16+q*0.045;R(c,lx+1+a*2.9+wob,119.5+b*3,2.9,3,'#5a3a28');}c.globalAlpha=1;}}};
 g.people=function(c,t){const k=ease(this.close),ln=this.line,wide=k<0.4,al=1-cl(k*2.4,0,1),L0=[];const hop=n=>this.hop[n]>0?Math.abs(Math.sin(this.hop[n]*Math.PI*2))*9:0;
  this.todo.forEach((q,i)=>{const p=PLACE[q.s.at],me=this.cur&&this.cur.i===i;let x=p.n,row=0;if(q.s.at==='bus'&&this.busGo>0&&!me)return;if(me&&(this.ph!=='walk'||this.mei.x>p.m-90))row=1;const tk=me&&ln&&ln.who===p.v&&wide;const an=al*(1-this.bars);if(an<=0)return;L0.push({y:319,f:()=>{c.globalAlpha=an;S.blob(c,x,318,24,0.25*an);c.globalAlpha=an;man(c,p.who,x,320+(tk?0:Math.sin(t*1.6+i*2)>0.92?1:0),tk?0:row,0,tk,t);c.globalAlpha=1;}});});
  if(this.ben)L0.push({y:318,f:()=>{const tk=ln&&ln.who==='ben';S.blob(c,PLACE.cafe.n,318,24,0.25);man(c,'ben-winter',PLACE.cafe.n,320,tk?0:1,0,tk,t);}});
  if(this.catAt)L0.push({y:331,f:()=>{const ci=pic(CAT);if(ci){S.blob(c,this.catAt,330,14,0.25);c.save();c.translate(this.catAt+19,303);c.scale(-1,1);c.drawImage(ci,(Math.floor(t*0.7)%4===3?4:3)*38,0,38,28,0,0,38,28);c.restore();}}});
  const pr=(a,sheet,n)=>{if(a.out||al<=0)return;L0.push({y:a.y,f:()=>{c.globalAlpha=al;const w=P.walkFrame(a,a.row),still=this.ph!=='walk'&&this.ph!=='event'&&!(a.to!=null&&Math.abs(a.to-a.x)>2),row=still?a.row:w.row,tk=ln&&ln.who===n&&wide&&row===0,h=hop(n);S.blob(c,a.x,a.y-1,25-h*0.6,0.3*al);const shy=n==='mei'&&this.brave<0.3?2:0;man(c,sheet,a.x,a.y-h+shy+(ln&&ln.who===n&&wide&&row!==0?Math.floor(t*6)%2:0),row,still?0:w.fr,tk,t);
    if(n==='mei'){if(this.item&&!a.out&&row!==3){const im=pic(S.card(this.item)),sx=row===1?-19:19;if(im)c.drawImage(im,a.x+sx-12,a.y-h-58,24,24);}if(this.white>0&&this.line&&this.line.s===say.brr||this.white>0&&this.happy>0)this.snowOn(c,a.x,a.y-h);}c.globalAlpha=1;}});};
  pr(this.mei,this.mei.coat?'mei':'mei-thin','mei');pr(this.her,'cx-her','her');L0.sort((a,b)=>a.y-b.y).forEach(o=>o.f());
  if(this.fly){const f=this.fly,u=f.t,im=pic(S.card(f.id)),x=mix(f.x,this.mei.x+16,u),y=230-Math.sin(u*Math.PI)*46+u*30;if(im)c.drawImage(im,x-18,y-18,36,36);}
  if(this.todo.some(q=>q.s.at==='bus')&&this.busX<760)this.bus(c,t);this.lumps(c,t);};
 g.bus=function(c,t){const im=pic(BUS),sn=pic(BUSSNOW);if(!im)return;const x=1072+this.busX,sh=Math.sin(t*22)>0?1:0,y=92-sh;c.globalAlpha=0.3;c.fillStyle='#22304c';c.beginPath();c.ellipse(x+255,354,250,8,0,0,7);c.fill();c.globalAlpha=1;c.save();c.translate(x+510,y);c.scale(-2,2);c.drawImage(im,0,0);if(sn)c.drawImage(sn,0,0);c.restore();
  for(let i=0;i<4;i++){const u=(t*0.8+i/4)%1;c.globalAlpha=0.5*(1-u);step(c,x-8-u*46,330-u*26-u*8,12+u*16,10+u*12,'#ffffff');}c.globalAlpha=1;};
 /* the snow on an awning: it shakes and drops crumbs, slides, and lies on the ground */
 const heap=(c,x,y,w,h)=>{step(c,x-w/2-4,y-h*0.55,w+8,h*0.55+1,'#9db6d3');step(c,x-w/2-3,y-h*0.55+1,w+6,h*0.55-1,'#ffffff');step(c,x-w/2-1,y-h-1,w+2,h+2,'#9db6d3');step(c,x-w/2,y-h,w,h,'#ffffff');step(c,x-w/2+4,y-h-4,w-12,6,'#ffffff');R(c,x-w/2+3,y-3,w-6,2,'#d5e2f0');};
 g.lumps=function(c,t){const e=this.ev,l=this.lump,wx=this.warn||(e&&e.k==='snow'&&this.ph==='event'&&!e.done?e.lx:0);if(wx){const k=e&&e.T?e.t/e.T:0.6,s=Math.round(Math.sin(t*34)*(1+k*1.5));heap(c,wx+s,AWNY+6+k*9,64,12+k*7);for(let i=0;i<7;i++){const u=(t*1.5+i/7)%1;R(c,wx-26+((i*23)%52)+s,AWNY+12+u*150,2.5,2.5,'#ffffff');}}
  if(l){if(l.wait>0)heap(c,l.x+Math.round(Math.sin(t*40)*2),AWNY+14,64,18);else if(!l.done)heap(c,l.x,l.y,58,26);else{const hit=this.white>0;heap(c,l.x,hit?346:344,hit?88:74,hit?10:15);}}};
 g.snowOn=function(c,x,y){step(c,x-19,y-129,38,11,'#9db6d3');step(c,x-18,y-129,36,9,'#ffffff');step(c,x-12,y-134,24,8,'#ffffff');step(c,x-23,y-81,15,7,'#ffffff');step(c,x+8,y-81,15,7,'#ffffff');R(c,x-4,y-101,4,3,'#ffffff');};
 g.flakes=function(c,t,xl,xw){const H=this.H;for(let i=0;i<54;i++){const z=i%3,sp=[16,26,40][z],x=((i*97.3+Math.sin(t*0.6+i)*9-this.vx*[0.2,0.35,0.6][z]-t*6)%xw+xw)%xw+xl,y=(i*53.7+t*sp)%(H+8)-4;c.globalAlpha=[0.65,0.85,0.95][z];R(c,x,y,[1.5,2,3][z],[1.5,2,3][z],'#ffffff');}c.globalAlpha=1;};
 /* the lights of the cafe when she has read it */
 g.warm=function(c,t){const a=this.glow,q=c.createRadialGradient(1500,205,8,1500,205,250);q.addColorStop(0,'rgba(255,150,50,'+(0.4+0.03*Math.sin(t*2))*a+')');q.addColorStop(1,'rgba(255,120,30,0)');c.save();c.globalCompositeOperation='lighter';c.fillStyle=q;c.fillRect(1240,0,360,360);c.restore();};
 g.light=function(c,t){const v=this.rt.vw,x=this.sx(1500),y=this.sy(215),k=this.vz/this.z0,q=c.createRadialGradient(x,y,110*k,x,y,440*k);q.addColorStop(0,'rgba(20,20,60,0)');q.addColorStop(1,'rgba(16,18,54,'+0.66*this.glow+')');c.fillStyle=q;c.fillRect(-v.l-1,0,v.W+2,this.H+1);};

 /* the two faces, close up. Mei's comes up a little at every stop */
 g.busts=function(c,t,k){const b=this.b,by=Math.round(mix(this.fl+2,this.py+5,ease(this.pan))),off=(1-k)*b*1.25,ln=this.line,talk=n=>ln&&ln.who===n&&(this.rt.speaking>0||ln.t<0.4+ln.s.length*0.055),br=s=>Math.sin(t*1.7+s)*1.2;
  c.save();c.beginPath();c.rect(-this.rt.vw.l-1,0,this.rt.vw.W+2,by);c.clip();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  const me=pic(this.mei.coat?MEIBUST:MEITHIN),shy=(1-this.brave)*b*0.17,mt=talk('mei')||this.ph==='copy',bob=mt?Math.abs(Math.sin(t*9))*2.6:0;if(me){const x=b*0.5+4-off-shy*0.35,y=by-b*0.97+shy+br(0.4)-bob+(this.happy>0?-Math.abs(Math.sin(t*8))*4:0);c.save();c.translate(x,y+b);c.rotate(-0.055*(1-this.brave)+(this.sad>0?Math.sin(t*3)*0.02:0));c.drawImage(me,-b*0.46,-b*0.92,b*0.92,b*0.92);if(this.blush>0||this.sad>0||this.ph==='judge'&&this.brave<0.4){c.globalAlpha=0.34;c.fillStyle='#e8483c';for(const [q,w] of [[-0.205,0.055],[0.235,0.034]]){c.beginPath();c.ellipse(q*b,-0.385*b,w*b,b*0.03,0,0,7);c.fill();}c.globalAlpha=1;}c.restore();
  }
  const he=pic(HERBUST);if(he){const f=this.sad>0?5:this.happy>0?4:talk('her')?[2,3,2,0][Math.floor(t*8)%4]:(t+2)%3.7>3.55?1:0;c.save();c.translate(640-b*0.5-4+off,0);c.scale(-1,1);c.drawImage(he,f*256,0,256,256,-b/2,by-b+br(2.1),b,b);c.restore();}
  c.restore();c.imageSmoothingEnabled=false;};
 g.meiFs=function(){return Math.round(mix(15,19,this.brave));};
 g.closeLine=function(c,ln){const lo=!!this.puffs||ln.o.at==='low',y0=lo?this.fl-(this.pan>0.5?this.ph0+52:112):48,w=this.x1-this.x0-36;if(ln.o.puff)return;if(ln.who==='mei'){const fs=this.meiFs();bubble(c,lines(c,ln.s,w,fs),{fs,x:this.x0+4,y:lo?y0-6:y0+26,min:0,max:640,tail:'left',fill:'#eefaf0',foot:'#a9cdb4'});}else bubble(c,lines(c,ln.s,w,17),{fs:17,right:this.x1-4,y:lo?y0+(this.puffs&&this.pan<0.5?18:0):y0,tail:'right',fill:'#e4f0fb',foot:'#a9c6dc'});};
 g.wideLine=function(c,ln){const v=this.rt.vw,big=ln.o.big,mei=ln.who==='mei',a=mei?this.mei:ln.who==='her'?this.her:{x:ln.who==='ben'?PLACE.cafe.n:this.goal().n,y:320};if(a.out)return;const fs=mei?(big?21:ln.o.small?15:this.meiFs()):16,x=this.sx(a.x),y=this.sy(a.y-133),ls=lines(c,ln.s,big?300:250,fs);
  bubble(c,ls,{fs,x,y,tx:x,tail:'down',min:6-v.l*0.5,max:634+v.r*0.5,top:this.hush?24:(x<230||x>470)?40+v.top:40+v.top,fill:mei?'#eefaf0':ln.who==='her'?'#e4f0fb':'#ffffff',foot:mei?'#a9cdb4':ln.who==='her'?'#a9c6dc':undefined});};
 /* what Chloe thinks, like the last line of a film */
 g.sub1=function(c,ln){const fs=17,ls=lines(c,ln.s,470,fs),w=Math.max(...ls.map(l=>textW(c,l,fs)))+36,h=ls.length*22+12,y=this.fl-h-(this.bars>0?22:10),cx=this.bars>0?w/2+16:320;c.globalAlpha=0.82*Math.min(1,ln.t*4);step(c,cx-w/2,y,w,h,'#17203a');c.globalAlpha=1;ls.forEach((l,i)=>text(c,l,cx,y+17+i*22,fs,'#fff4dc','center'));};
 /* what she is looking at, big, between them */
 g.thing=function(c,t){const q=this.cur;if(!q)return;const s=this.H>400?104:this.line?70:80,cx=320,cy=Math.round((this.line?this.py*0.66:this.py*0.56)),im=pic(S.card(q.s.pic)),b=Math.sin(t*2)*2;c.globalAlpha=0.94;for(const [a,d,r] of [[-0.44,0.1,0.4],[0.44,0.12,0.4],[0,-0.28,0.5],[-0.26,0.3,0.4],[0.28,0.3,0.4],[0,0.1,0.62]]){c.fillStyle='#f7fbff';c.beginPath();c.arc(cx+a*s,cy+d*s*0.7+b,r*s,0,7);c.fill();}c.globalAlpha=1;
  for(const [a,d,r] of [[-0.98,0.42,7],[-1.2,0.66,4.5]]){c.fillStyle='#f7fbff';c.beginPath();c.arc(cx+a*s,cy+d*s+b,r,0,7);c.fill();}
  if(q.s.id==='three'){text(c,'$3',cx,cy+b+2,s*0.86,'#b0341f','center','J');}else if(q.s.id==='friend'){const he=pic(HERBUST);if(he){c.imageSmoothingEnabled=true;c.drawImage(he,0,0,256,256,cx-s*0.5,cy-s*0.5+b,s,s);c.imageSmoothingEnabled=false;}}else if(im){c.imageSmoothingEnabled=false;const eg=q.s.id==='eggs',d=s*(eg?0.64:0.8);c.drawImage(im,cx-d/2,cy-d/2+b+(eg?s*0.14:0),d,d);if(eg)text(c,'$ ?',cx,cy-s*0.3+b,s*0.36,'#b0341f','center','J');}};

 /* Mei's words, as breath in the cold air */
 g.drawPuffs=function(c,t){const G=this,q=this.cur,mx=this.b*0.62,my=(this.pan>0.5?this.py:this.fl)-this.b*0.27,narrow=this.pan>0.5,used=this.ph==='judge'&&this.max?1-cl(this.left/this.max,0,1):0;if(this.narrow!==narrow){this.narrow=narrow;this.layFit(narrow);}
  this.puffs.forEach(p=>{if(p.t<0)return;const u=ease(cl(p.t/0.45,0,1)),tx=p.x+p.w/2,ty=p.y+p.h/2+Math.sin(t*1.5+p.i*1.3)*2-(used*6);p.dx=p.dx==null?tx:p.dx+(tx-p.dx)*0.18;p.dy=p.dy==null?ty:p.dy+(ty-p.dy)*0.3;const x=mix(mx,p.dx,u)+(p.shake>0?Math.sin(t*40)*3:0)+(this.shiver&&p.bad&&!p.gone?Math.sin(t*30)*2.4:0),y=mix(my,p.dy,u),w=p.w*mix(0.3,1,u),h=p.h*mix(0.3,1,u);
   if(p.gone){c.globalAlpha=0.72;step(c,x-w/2,y-h/2+3,w,h-6,'#1c2448');c.globalAlpha=1;c.setLineDash([5,4]);c.strokeStyle=GOLD;c.lineWidth=2;c.strokeRect(x-w/2+3,y-h/2+6,w-6,h-12);c.setLineDash([]);c.lineWidth=1;text(c,'?',x,y+1,Math.min(28,h-4),GOLD,'center','J');return;}
   const bad2=this.shiver&&p.bad,fa=1-used*0.35,base=p.gold?'#ffe08a':bad2?'#ffd9cf':'#f3f9ff',sh=p.gold?'#d99a1c':bad2?'#dd8f7e':'#93b2d4';c.globalAlpha=0.3*fa;step(c,x-w/2+1,y-h/2+5,w,h,'#0c1430');c.globalAlpha=fa;
   const blob=(f,d)=>{step(c,x-w/2+d,y-h/2+6+d*0.5,w-2*d,h-10-d,f);step(c,x-w/2+8+d,y-h/2+d,w*0.42-d,h-4-d,f);step(c,x+w*0.02+d,y-h/2+2+d,w*0.38-2*d,h-4-2*d,f);};blob(sh,0);blob(base,1.8);c.globalAlpha=1;
   if(p.ice>0&&!p.gold&&!p.bad2){c.globalAlpha=p.ice;blob('#dbe9f8',1.8);for(let i=0;i<9;i++)R(c,x-w/2+8+((i*29)%(w-16)),y-h/2+8+((i*13)%(h-18)),3,3,i%2?'#ffffff':'#b8cfe8');c.globalAlpha=1;P.speaker(c,x-5,y-5,this.rt.speaking>0,t,'#5f7fa8');}
   if(!(p.ice>0.6)||p.gold){c.globalAlpha=1-(p.gold?0:(p.ice||0));text(c,p.s,x,y+1,Math.round(p.fz*mix(0.4,1,u)),INK,'center');c.globalAlpha=1;}});};
 /* narrow: between the two faces while the notebook is open; wide: over their heads */
 g.layFit=function(narrow){const c=this.rt.c,tab=this.H>400;let z=tab?22:20,rows;const gap=6,max=narrow?this.x1-this.x0+8:606,top=44+this.rt.vw.top,bot=narrow?this.py-22:this.fl-this.b*0.93;
  for(;z>13;z--){rows=[[]];let x=0;for(const p of this.puffs){p.fz=z;p.w=Math.max(narrow?40:50,textW(c,p.s,z)+(narrow?18:26));p.h=narrow?Math.max(30,z+16):tab?52:44;if(x&&x+p.w>max){rows.push([]);x=0;}rows[rows.length-1].push(p);x+=p.w+gap;}if(rows.length*(this.puffs[0].h+5)<=Math.max(46,bot-top))break;}
  const lh=this.puffs[0].h+5,y0=top+Math.max(0,(bot-top-rows.length*lh)/2);rows.forEach((r,j)=>{const w=r.reduce((a,p)=>a+p.w+gap,-gap);let q=320-w/2;for(const p of r){p.x=q;p.y=y0+j*lh;q+=p.w+gap;}});};
 g.layPuffs=function(){this.narrow=this.pan>0.5&&this.ph==='fix';this.layFit(this.narrow);};
 const strip=(c,s,y,o)=>{o=o||{};let fs=o.fs||16;while(fs>13&&textW(c,s,fs)>560)fs-=0.5;const w=textW(c,s,fs)+30;panel(c,320-w/2,y,w,26,o.fill||GOLD,{foot:o.foot||'#d99a1c',lip:'#fff0b8'});text(c,s,320,y+12.5,fs,o.ink||INK,'center');return w;};
 g.timeBar=function(c,x,y,w){if(this.rt.isAuto()||!(this.max>0))return;const k=cl(this.left/this.max,0,1),col=k>0.5?'#2f8f73':k>0.25?'#f2b632':'#d2483c';step(c,x-1,y-1,w+2,8,INK);R(c,x,y,w,6,'#fff4dc');R(c,x,y,Math.round(w*k),6,col);};
 g.goodButton=function(c,t){const b=this.bGood,on=this.rt.isAuto()&&this.fing&&this.fing.id==='good'&&this.act>1.1,ice=this.puffs[0].ice>0.5,tip=this.k<2||this.note;if(tip)strip(c,this.note||(ice?'Frozen! The ear button brings it back.':'Touch a word that is wrong, or say:'),b.y-32,{fs:15,fill:'#fff4dc',foot:'#e2c48f'});
  panel(c,b.x,b.y,b.w,b.h,on||this.shiver&&!this.cur.slip&&Math.sin(t*8)>0?'#46b58f':TEAL,{lip:'#8fdcc0',foot:'#1c5c49'});step(c,b.x+14,b.y+b.h/2-14,26,25,'#ffffff');P.tick(c,b.x+18.5,b.y+b.h/2-8,2.4,'#2f9e68');text(c,"That's right!",b.x+b.w/2+16,b.y+b.h/2-1.5,21,'#ffffff','center');this.timeBar(c,b.x+b.w/2-60,b.y-(tip?42:12),120);};
 const micIcon=(c,x,y,z,f)=>{const r=(a,b,w,h)=>R(c,x+a*z,y+b*z,w*z,h*z,f);r(-3,-10,6,12);r(-2,-11,4,14);r(-6,-3,2,5);r(4,-3,2,5);r(-5,2,2,2);r(3,2,2,2);r(-3,4,6,2);r(-1,6,2,4);r(-4,9,8,2);};
 /* Chloe's notebook */
 g.book=function(c,t){const v=this.rt.vw,q=this.cur,y=Math.round(mix(this.H+34,this.py,ease(this.pan))),dy=y-this.py,xl=-Math.ceil(v.l)-4;if(!q)return;c.save();c.translate(0,dy);
  panel(c,xl,this.py,Math.ceil(v.W)+8,this.ph0+30+v.bot,'#6e3d20',{lip:'#b9763f',foot:'#54301c'});for(let x=xl+10;x<v.W;x+=37)R(c,x,this.py+7,20,1,'#7f4a28');if(!this.cards||this.typing&&!this.rt.paused){if(this.typing)strip(c,q.s.want,this.py-14);c.restore();return;}
  const fix=this.ph==='fix'||!!this.puffs,s=this.note||(fix?'Help her. Which word is right?':q.s.want),bad=!!this.note,w=strip(c,s,this.py-14,bad?{fill:'#ffd9cf',foot:'#dd8f7e'}:{});if(this.ph!=='seq')this.timeBar(c,320-w/2+8,this.py+13,w-16);
  if(this.mic1){const b=this.bMic,on=!!this.mic,hot=on&&this.mic.hot===1,p=on?0:0.5+0.5*Math.sin(t*4);if(!on){c.globalAlpha=0.25+0.3*p;step(c,b.x-3,b.y-3,b.w+6,b.h+6,GOLD);c.globalAlpha=1;}panel(c,b.x,b.y,b.w,b.h,on?'#cf4436':TEAL,{lip:on?'#ff9c8a':'#8fdcc0',foot:on?'#8a2a20':'#1c5c49'});micIcon(c,b.x+b.w/2,b.y+b.h/2-(this.H>400?8:6),1.5+(hot?0.18*Math.sin(t*10):0),'#ffffff');text(c,on?(this.mic.hot===2?'...':hot?'Listening':'Wait ...'):'Say it',b.x+b.w/2,b.y+b.h-11,14,'#ffffff','center');}
  if(global.FreeTalk&&this.ph!=='fix'&&!this.puffs){const b=this.bKey;panel(c,b.x,b.y,b.w,b.h,CREAM);for(let j=0;j<3;j++)for(let i=0;i<4;i++)step(c,b.x+8+i*9,b.y+10+j*9,7,7,j===2&&(i===1||i===2)?'#8f6a45':'#b98a5a');text(c,'Write',b.x+b.w/2,b.y+b.h-11,14,INK,'center');}
  if(this.open)this.cards.forEach((o,i)=>this.plate(c,o,this.bPl[i],i,fix));
  else{const a=this.bPl[0],b=this.bPl[2],w2=b.x+b.w-a.x;panel(c,a.x,a.y,w2,a.h,'#fff9ea');for(let i=1;i<4;i++)R(c,a.x+10,a.y+i*a.h/4,w2-20,1,'#d9e2ee');text(c,'What do we say?',a.x+w2/2,a.y+a.h/2-10,18,INK,'center');text(c,'Touch here to look in your notebook.',a.x+w2/2,a.y+a.h/2+11,14,'#7b6248','center');}
  c.restore();};
 g.plate=function(c,o,b,i,fix){const on=this.rt.isAuto()&&this.fing&&this.fing.id==='p'+i&&this.act>1,done=o.ok&&this.ph==='seq',s=fix?bare(o.s):o.s;let fs=fix?21:this.H>400?18:17,ls;for(;fs>13;fs-=0.5){ls=lines(c,s,b.w-16,fs);if(ls.length*(fs+3)<=b.h-8&&ls.every(l=>textW(c,l,fs)<=b.w-12))break;}
  c.globalAlpha=o.off?0.42:1;panel(c,b.x,b.y+(on?2:0),b.w,b.h,done?'#ffe08a':'#fff9ea',{foot:done?'#d99a1c':undefined,flat:!!o.off});c.globalAlpha=o.off?0.5:1;const lh=fs+3;ls.forEach((l,k)=>text(c,l,b.x+b.w/2,b.y+b.h/2-1+(k-(ls.length-1)/2)*lh+(on?2:0),fs,INK,'center'));c.globalAlpha=1;if(o.off&&!o.ok&&this.ph!=='seq'){c.strokeStyle='#cf4436';c.lineWidth=2.5;c.beginPath();c.moveTo(b.x+12,b.y+b.h/2);c.lineTo(b.x+b.w-12,b.y+b.h/2-2);c.stroke();c.lineWidth=1;}};
 /* touch Mei: a ring round her when time is short */
 g.warnMei=function(c,t){const e=this.ev,k=e.t/e.T;if(k<(this.level===1||e.lit?0.12:0.45))return;const x=this.sx(this.mei.x),y=this.sy(this.mei.y-62);S.ring(c,x,y,44*this.z0,t);if(this.level===1||e.lit)strip(c,e.k==='snow'?'The snow! Touch Mei!':'Not that shop! Touch Mei!',this.fl-34);};
 /* every line it can speak: [voice, line] */
 g.allLines=function(){const o=[],a=(v,s)=>o.push([v,s]);for(const s of STOPS){const v=PLACE[s.at].v,f=full(s.line);a('nar',s.want);a('nar',f);a('mei',f);a(v,s.ok);if(s.pre)a(v,s.pre);s.slips.forEach(q=>{a('mei',withPuff(s.line,q[1],q[2]));a(v,q[4]);a('nar',this.phrase({slip:q,parts:s.line.split('|')}));});}
  ['hi','oops','allgood','look','wait','end','over','laugh','none'].forEach(k=>a('nar',say[k]));say.good.concat(say.near,say.shop).forEach(s=>a('nar',s));say.puz.concat(say.cat,Object.keys(JOKE).map(k=>JOKE[k]),[say.thanks,say.back,say.lostshop,say.brr,say.lost,say.look2,say.cafe1,say.cafe2,say.two,say.hum]).forEach(s=>a('mei',s));a('ben',say.ben);return o;};
 return g;});
/* the last minute is only the two of them and a sign: no hearts and no coins in the way, just the pause button */
const hud0=P.hud;P.hud=function(c,rt){if(!(rt.name==='meiday'&&rt.game&&rt.game.hush)){hud0(c,rt);return;}c.save();c.beginPath();c.rect(592,0,400,60);c.clip();hud0(c,rt);c.restore();};
})(window);
