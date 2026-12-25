/* EnglishTown mini-game: The Appointment Book (November, the secretary's desk in the Offices of The Crossing; a paid job).
   Plan: plans/11-november/mini-games.md, 3. The secretary has a day off (he stands there all the same), so the Manager's big book
   and the telephone are hers. The page is one week, morning and afternoon. Some squares have a name, some are not available.
     - The telephone rings, she picks it up, and the caller's picture opens beside the book. She takes that picture and puts it in
       the right square. "Let me confirm that. Thursday afternoon?" The caller says yes, or no.
     - Nobody just says the answer. "I'm afraid I can't come before lunch, but I might be free on Thursday." "I'm only here until
       Wednesday, and I never get up before lunch.": what they say AND what is still empty on her page give one square.
     - Cancel: two of the squares are theirs; which one goes? She takes it off the page. Move: from one square to another. Change
       places: two names. First choice, second choice: "If it isn't available, ..."
     - The square is taken: she offers any empty one, and picks the sentence that says what she really did. (Only callers who gave no
       other reason end up here, so that any empty square is right.)
     - The page stays the same all round: a cancelled square is free for the next caller. A full week: the page turns.
     - At the end the Manager reads it. The last caller is the luggage.
   August's Hold the Line sends calls to places by cord; here every call ends on one page that fills up, and the page decides.
   Levels: 1 a day and a half day, written; 2 before, after, if, instead, not until, written in the first half; 3 three facts at once,
   only heard, and one caller changes his mind when she has written it down.
   Hearts: a wrong square, the wrong name out, the wrong sentence. A square that is taken only sends the card back (the coin).
   Pictures: nov-apptbook-kit.png (tools/draft/november/apptbook.py); the room, the desk and the people are the hotel's own.
   Parts of this file: who calls and what they say, words, the page, choosing a call, layout, talking, her hands, right and wrong,
   every moment, the end, drawing, all lines.
   Needs minigames.js, parts.js, stage.js and guestform.js (MiniGames.hotel) first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage||!MiniGames.hotel)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,H=MiniGames.hotel,PAL=H.PAL,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,INK,GOLD}=P;
const KITP='assets/world/nov-apptbook-kit.png',KIT={tel:[0,0,44,30],hand:[0,32,44,12],stick:[48,0,20,36],lines:[72,0,38,18],on:[112,0,10,8],am:[72,22,26,16],pm:[72,40,26,16],corner:[102,22,9,9]};
const kit=(c,n,x,y,k)=>{const im=pic(KITP),q=KIT[n];if(!im)return;k=k||2;c.imageSmoothingEnabled=false;c.drawImage(im,q[0],q[1],q[2],q[3],Math.round(x),Math.round(y),q[2]*k,q[3]*k);};

/* ============================================ who calls and what they say ============================================ */
/* a square: the day M T W H F A U (H Thursday, A Saturday, U Sunday), 0 the morning, 1 the afternoon. sq('H1 F1') -> [7, 9]
   b: [how hard 1 to 3, the squares that are right, the line]. p: [first choice, second choice, line]. m: [from, to, line].
   c: [the square to keep, the square to cancel, line]. x: [mine, the other one's id, theirs, line].
   tw: what they think of when it is written down: '+1' the day after, '-1' the day before, 'am', 'pm' the other half of that day */
const sq=s=>s.split(' ').map(a=>'MTWHFAU'.indexOf(a[0])*2+ +a[1]);
const DAY=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],PART=['morning','afternoon'],slotName=s=>DAY[s>>1]+' '+PART[s&1];
const WHO=[
 {id:'hugh',who:'cxhugh',v:'cxhugh',n:'Sir Hugh',col:'#f0c9a8',at:['green','cx-painting',-6,{v:0}],hi:'Good morning! This is Sir Hugh.',no:'No, good lady. Please listen again.',
  ok:["Thank you, good lady! I'll polish my helmet.",'Wonderful. My horse says thank you, too.'],
  tw:{'+1':'Oh, hold on! I have a fight that day. Is the day after possible, at the same time?',pm:'Wait! My armour takes all morning. Could I come that afternoon instead?'},
  b:[[1,'H0',"I'd like to make an appointment for Thursday morning, please."],[1,'M1','Could I see the Manager on Monday afternoon? My horse has a question.'],[2,'H1',"I'm afraid I can't come before lunch, but I might be free on Thursday."],[3,'M1 T1 W1',"I'm only here until Wednesday, and I never get up before lunch."]],
  p:[['F0','A0',"Is Friday morning available? If it isn't, could I have Saturday morning instead?"]],
  m:[['T0','H0',"My horse is sick, so I can't come on Tuesday. Is Thursday possible, at the same time?"]],
  c:[['M0','F1',"I'd like to cancel one appointment, please. I can come on Monday, but not on Friday."]],
  x:[['M1','rose','F0',"Rose can't come on Friday, and I can't come on Monday. Could we change places, please?"]]},
 {id:'vega',who:'cxvega',v:'cxvega',n:'Vega',col:'#bcd2e8',at:['green','cx-cwindow',-6],hi:'Hello, this is Captain Vega.',no:"No, that isn't it. I'll say it again.",
  ok:["Perfect. That's only a hundred years from now.",'Great. See you then, or before then.'],
  tw:{'-1':'Oh, wait. My ship leaves that day. Is the day before possible, at the same time?',am:'Sorry, I sleep in the afternoon. Could I come that morning instead?'},
  b:[[1,'W0',"Is Wednesday morning available? It won't take long."],[1,'A1',"I'd like an appointment for Saturday afternoon, please."],[2,'F1','I land on Friday morning. Could I see her after lunch that day?'],[3,'F0 A0 U0',"I'm away from Monday to Thursday. After that, any morning is possible."]],
  p:[['T1','W1',"I'd like Tuesday afternoon, please. If that's not possible, Wednesday afternoon is fine."]],
  m:[['A1','F1',"I'm afraid I'll be on the moon on Saturday. Is the day before possible, at the same time?"]],
  c:[['U0','W1',"I'd like to keep my appointment on Sunday, but please cancel the other one."]]},
 {id:'jack',who:'cxpirate',v:'cxpirate',n:'Jack',col:'#d9b48c',at:['brick','cx-chest',-4],hi:"It's Jack. No other name, please.",no:'No, no! Once more, and write it down.',
  ok:["Good. I'll bring my parrot. He does the talking.",'Good! And tell nobody that I called.'],
  tw:{'+1':'Hold on! The sea is too good that day. Is the day after possible, at the same time?',pm:"Hold on. I don't get up in the morning. Could you make it that afternoon?"},
  b:[[1,'T0',"I'd like to talk about my chest. Is Tuesday morning available?"],[1,'F1',"Could I have an appointment on Friday afternoon? It's about gold."],[2,'H0','My ship leaves on Thursday afternoon. I need to see her before that, on the same day.'],[3,'H1 F1','Not before Thursday, please, and not at the weekend. And never before lunch!']],
  p:[['U0','M1',"Could I come on Sunday morning? If she's not available, Monday afternoon is possible, too."]],
  m:[['F0','U1',"I can't come on Friday morning. Could you move me to Sunday afternoon, please?"]],
  c:[['H0','T1',"Cancel Tuesday, please, but don't touch Thursday. Thursday is important."]]},
 {id:'shen',who:'song-m1',v:'bjm1',n:'Shen',col:'#e6cf9a',at:['cream','cx-sconce',4],hi:'Good morning. Shen here, the tea man.',no:'Not quite. Let me say it again.',
  ok:["Very good. I'll bring her some tea.",'Thank you. The tea is on me.'],
  tw:{'+1':"Oh, sorry. That's market day. Could I come one day later, at the same time?",am:'Ah, wait. My tea arrives that afternoon. Is the morning possible instead?'},
  b:[[1,'M0',"I'd like to see the Manager on Monday morning, please."],[1,'H1','Is Thursday afternoon available? I have a new price for her tea.'],[2,'W1','I sell tea every morning, but on Wednesday I might be free after lunch.'],[3,'W0 H0',"I arrive on Tuesday night, and I leave on Thursday night. I'm free in the mornings."]],
  p:[['A0','F1',"Could I have Saturday morning? If not, I'd like Friday afternoon instead."]],
  m:[['W0','U0','Could I change Wednesday to Sunday, please? The morning is still perfect.']],
  c:[['M1','A0','I made two appointments by mistake. I only need the one on Monday.']]},
 {id:'rose',who:'si-band3',v:'band3',n:'Rose',col:'#e8b9c4',at:['rose','cx-sconce',4],hi:"Hello, darling. It's Rose.",no:'No, darling. Listen once more.',
  ok:["You're wonderful, darling. Thank you!","Lovely. I'll wear something red."],
  tw:{'-1':'Oh, darling, I have a show that day. Is the day before possible, at the same time?',pm:'The morning? What was I thinking! Could I come that afternoon instead?'},
  b:[[1,'F0','Could I have an appointment for Friday morning, please?'],[1,'U1','Is Sunday afternoon available? My piano is too cold.'],[2,'T1',"I sing until midnight, so mornings aren't possible. Is Tuesday all right?"],[3,'A1 U1',"I'm only free at the weekend, and only after lunch. Singers sleep late."]],
  p:[['H1','F1',"I'd like Thursday afternoon. If she's busy, I might come on Friday afternoon."]],
  m:[['H1','T1','I have a show on Thursday. Could I come two days before that, at the same time?']],
  c:[['F1','W0',"I can't come on Wednesday, so I need to cancel. Friday is still fine."]]},
 {id:'lan',who:'chu-courta',v:'bjw1',n:'Lan',col:'#e9a99b',at:['cream','cx-cwindow',-6],hi:'Good morning. This is Lan, from Ying.',no:"No, I'm afraid that isn't right. Once more.",
  ok:['Thank you. My hair and I will be there.',"That's very kind. I'll wear the tall shoes."],
  tw:{'+1':"Oh, I'm sorry. I wash my hair that day. Is the day after possible, at the same time?",am:'Wait, please. I drink tea with a king that afternoon. Is the morning possible?'},
  b:[[1,'W1',"I'd like to make an appointment for Wednesday afternoon, please."],[1,'A0','Is Saturday morning available? My bed is too soft.'],[2,'M1',"My hair takes all morning, so I can't come before lunch. Is Monday possible?"],[3,'H0 F0',"I'm not free until Thursday, and never at the weekend. Is there a morning for me?"]],
  p:[['T0','H0',"Is Tuesday morning possible? If it isn't, I'd like to come on Thursday morning."]],
  m:[['M0','T0','Could I come on Tuesday, not on Monday? The same time is fine.']],
  c:[['H1','U1',"I'd like to cancel Sunday, please. I still need the one on Thursday."]],
  x:[['A0','meng','H1',"Could Meng and I change places, please? My hair won't be ready on Saturday."]]},
 {id:'ted',who:'shman2',v:'shman2',n:'Ted',col:'#d8c79c',at:['wood','cx-bottles',-60],hi:'Good morning, miss. Ted speaking.',no:"Not that one, miss. I'll say it slowly.",
  ok:['Excellent! My wife will be so surprised.',"Thank you, miss. I've written it on my hand."],
  tw:{'-1':"Oh dear, that's my wife's birthday. Is the day before possible, at the same time?",pm:'Oh no, I read my paper in the morning. Could I come that afternoon?'},
  b:[[1,'U0','Could I see the Manager on Sunday morning, please?'],[1,'T1',"I'd like an appointment for Tuesday afternoon. It's about the soup."],[2,'A0',"I'm busy all day on Friday, but the next morning I might be free."],[3,'M0 T0 W0','My wife arrives on Thursday. I must come before that, in the morning.']],
  p:[['M0','W0','Is Monday morning available? If not, Wednesday morning would be lovely.']],
  m:[['U0','A1','My train is early on Sunday. Could I come on Saturday afternoon instead?']],
  c:[['T0','A1','My wife made an appointment, and I made one, too. Please cancel the later one.']]},
 {id:'kai',who:'si-surfer',v:'surfer',n:'Kai',col:'#b9dcb4',at:['green','cx-cwindow',-6],hi:"Hi! It's Kai. My fingers are frozen.",no:"No, sorry! I'll say it again.",
  ok:['Cool! Too cool, but thanks.',"Thanks! You're the best."],
  tw:{'+1':'Oh, wait! I have a ski lesson that day. Is the next day possible, at the same time?',am:"Hold on, it's dark in the afternoon. Could I come that morning instead?"},
  b:[[1,'A1',"Could I come on Saturday afternoon, please? It's about my window."],[1,'F0',"Is Friday morning available? I can't turn off the snow."],[2,'H0',"I ski every afternoon, but I'm free before that. Is Thursday OK?"],[3,'M1 T1','I ski in the mornings, and I fly home on Wednesday. Could I come before that?']],
  p:[['W1','U1',"Could I come on Wednesday afternoon? If she can't, Sunday afternoon is good, too."]],
  m:[['H0','F0',"I'd like to change Thursday to the day after. Same time, please!"]],
  c:[['W1','M0',"I feel better, so I don't need the first appointment. I still need the second."]],
  x:[['T0','ted','W1',"Ted and I would like to change places. He gets up early, and I don't."]]},
 {id:'meng',who:'song-m4',v:'bjm3',n:'Meng',col:'#b5d3b9',at:['marble','cx-files',-6],hi:'Good morning. This is Meng. My hat says hello, too.',no:"That isn't correct. I'll repeat it.",
  ok:["Very good. I'll write that down twice.",'Thank you. I love a tidy book.'],
  tw:{'-1':'One moment. I stand in a queue that day. Is the day before possible, at the same time?',pm:'One moment. I count my pens in the morning. Could I come that afternoon?'},
  b:[[1,'T0',"I'd like to make an appointment for Tuesday morning, please."],[1,'U1',"I'd like to check your forms on Sunday afternoon. Is that possible?"],[2,'M1',"I can't come on Monday morning, because I clean my hat. After lunch is fine."],[3,'T1 W1','I can come any afternoon before Thursday, but not on Monday. Mondays are for queues.']],
  p:[['H0','M0',"Is Thursday morning available? If it isn't, I'd like Monday morning instead."]],
  m:[['F1','A1',"Friday isn't possible any more. Could I come one day later, at the same time?"]],
  c:[['T1','F0','I have two appointments, and one is in the morning. Please cancel that one.']]},
 {id:'li',who:'cxli',v:'cxli',n:'Old Li',col:'#cfd2d6',at:['cream','cx-bottles',-20],hi:"Hello, child. It's Old Li.",no:'No, child. Listen again, like the moon.',
  ok:["Thank you. I'll be late, but I'll be there.","Good. I'll write her a poem."],
  tw:{'+1':'Ah, no. I miss my train that day. Is the day after possible, at the same time?',pm:'Wait, I look for my shoes in the morning. Could I come that afternoon?'},
  b:[[1,'M1',"I'd like to see the Manager on Monday afternoon, please."],[1,'W0','Is Wednesday morning possible? I need to talk about the moon.'],[2,'A1',"My train leaves on Saturday morning. I'll miss it, so I could come that afternoon."],[3,'F1 A1 U1',"I sleep until lunch, and I'm busy from Monday to Thursday. When could I come?"]],
  p:[['F1','T1',"Could I come on Friday afternoon? If that's not possible, Tuesday afternoon is fine."]],
  m:[['W1','H0','I lost my calendar. Could you move me from Wednesday to Thursday morning, please?']],
  c:[['H0','A0','Please cancel my appointment on Saturday. On Thursday I might even be on time.']]}];
/* the last call, from the telephone in the luggage room */
const HIM={id:'daniel',who:'cx-him',v:'bf',n:'Daniel',col:'#a9c0dc',at:['brick','cx-cases',-4],hi:'Hello, miss. This is your luggage speaking.',no:'No, Chloe. Listen again. I have all day.',ok:["It's a date! I'll wear my best label.","Wonderful! I'll be the one on the sea chest."],tw:{},
 b:[[1,'U1',"I'd like to have tea with you on Sunday afternoon. Is that possible?"],[1,'M0',"I'd like an appointment with you on Monday morning, please. I'll bring noodles."],[1,'W0','Are you available on Wednesday morning? Hal gave me an hour.'],[1,'F1','Could I take you to tea on Friday afternoon, please?'],[1,'T1','Could we have tea on Tuesday afternoon? The harp would like to come, too.'],[1,'H1',"I'd like to see you on Thursday afternoon, please. It's important. It's cake."],[1,'A0',"Is Saturday morning available? I'd like to show you my corner."],
  [2,'A1',"I'm never busy, but Hal needs me in the mornings. Is Saturday possible?"],[2,'F0','I have a dance lesson on Friday afternoon. Could I see you before that, on the same day?'],[2,'T1','The pirate visits me every Tuesday morning. Could you come after that, on the same day?'],[2,'H1',"I polish lamps until lunch. After that I'm free, if Thursday is possible for you."],
  [3,'A1 U1','Could we have tea this weekend? Not in the morning, please. The harp is asleep.'],[3,'H1 F1',"I'm not free until Thursday. And Hal needs me in the mornings and at the weekend."],[3,'M0 T0 W0','I have dance lessons every afternoon. Could I see you one morning, before Thursday?']],
 p:[['W1','H1',"I'd like Wednesday afternoon with you. If you're busy, could we have Thursday afternoon instead?"],['A0','U0',"Is Saturday morning available? If it isn't, I'd like Sunday morning instead."]]};
/* people of the hotel who only stand in the book */
const STAFF=[['cxhal','Hal','#c3cbb0'],['cxpat','Pat','#d9c3a6'],['cxpenny','Penny','#c8d8c0'],['cxfong','Fong','#d5d0dc'],['cxcook','Cook','#cfe0ea'],['cxhale','Dr Hale','#dfe8ea']].map(a=>({id:a[0],who:a[0],n:a[1],col:a[2],staff:1}));
const SEC='cxsec',MAN='cxmanager',HER='nar';
const SAY={hello:"It's my day off, so I'm not here. The book is yours, miss.",how:'Listen, and put the name in the right square.',ring:"The telephone, miss! I can't touch it. It's my day off.",
 day:"I'm not here, but that's the wrong day, miss.",part:'The right day, miss, but the wrong half of it.',first:'The first one they asked for is free, miss.',keep:"No, no! They'd like to keep that one.",move:'They only want another day, miss. Keep the name on the page.',out:'They want to cancel, miss. Take the name off the page.',
 taken:'That square is taken, miss.',shut:"She isn't available then, miss.",takenO:'That square is taken, miss. Offer another one.',shutO:"She isn't available then, miss. Offer another one.",note:'Look at the square you picked, miss.',swap:'Two people, miss. Put one name on the other.',other:"That's somebody else's name, miss.",
 late:"They're still waiting, miss. Let me help.",full:'That week is full. Turn the page, miss!',good1:"Very good, miss. I didn't see anything.",good2:"I couldn't do it better, and I'm not even here.",end:'What a lovely day off.'};
const MGR={best:'Every name is in the right place. Who did this?',fine:"What a tidy page. I'm almost surprised.",poor:'Nobody is angry. Well, almost nobody.',luggage:'And why is there luggage in my book?'};
const MINE={hello:"Good morning, the Manager's office.",cancel:"I've cancelled it for you.",swap:'You can change places. No problem.',again:'Could you repeat that, please?',mine:'That one is mine.'};
const confirm=s=>'Let me confirm that. '+slotName(s)+'?',sorry=s=>'Sorry, '+slotName(s)+" isn't available.",offer=s=>'Is '+slotName(s)+' possible?';

/* ====================================================== the words ====================================================== */
const D3=DAY.map(d=>d.toLowerCase()),KEY={morning:/\bmornings?\b/i,afternoon:/\bafternoons?\b/i,before:/\bbefore\b/i,after:/\bafter\b/i,until:/\buntil\b/i,might:/\bmight\b/i,if:/\bif\b/i,instead:/\binstead\b/i,change:/\bchange\b/i,cancel:/\bcancel\b/i,keep:/\bkeep\b/i,possible:/\bpossible\b/i,available:/\bavailable\b/i,appointment:/\bappointments?\b/i,free:/\bfree\b/i,busy:/\bbusy\b/i,weekend:/\bweekend\b/i};
D3.forEach((d,i)=>{KEY[d]=new RegExp('\\b'+DAY[i]+'s?\\b');});
const wordsIn=s=>Object.keys(KEY).filter(k=>KEY[k].test(s));
const IDS=[null,D3.concat(['morning','afternoon','appointment','available','cancel','keep','change','possible'])];IDS[2]=IDS[1].concat(['before','after','if','instead','might','free','busy','until']);IDS[3]=IDS[2].concat(['weekend']);

MiniGames.titles.apptbook='The Appointment Book';
MiniGames.register('apptbook',function(){
 const g={rulebook:true,controls:'tap',outro:true,view:{minH:288},voice:SEC,capX:284,clock:[0,34,34,34],cfg:{warm:2,rush:2},minWords:4,maxWords:9,title:'THE APPOINTMENT BOOK',
  card:{face:'assets/characters/face-cxsec.png',host:'The secretary',goal:"Answer the phone and fill in the Manager's book."}};
 g.wordBy=id=>Object.assign({id,t:id},S.word(id)||{},{draw:S.hearIcon});
 g.wordOf=function(id){return this.rt.words.find(w=>w.id===id)||this.wordBy(id);};
 g.makeWords=function(list,ctx,opts){
  const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1)),ok=IDS[lv],ws=S.take(list,ctx,{n:8,month:11,only:w=>ok.indexOf(w.id)>=0}),ids=shuffle(ok);
  while(ws.length<4&&ids.length){const id=ids.shift();if(!ws.some(w=>w.id===id))ws.push(this.wordBy(id));}
  /* two calls to warm up, then the rest: six calls at level 1, seven at 2 and 3 (the last one with them) */
  const fresh=ws.some(w=>w.isNew!==undefined)?ws.filter(w=>w.isNew).length:2;this.cfg={warm:2,rush:Math.max(0,(lv<2?3:4)-Math.min(2,fresh))};return ws;};
 g.init=function(rt){
  this.rt=rt;this.fin=new S.Finger(this);this.plan=null;this.keep={};this.turned=0;this.shown=0;S.preload([KITP].concat([].concat.apply([],WHO.concat(HIM).map(q=>S.hostPics(q.who))),S.hostPics(SEC),S.hostPics(MAN),STAFF.map(q=>S.hostPics(q.who)[1])));
  this.q=[];this.cur=null;this.last=null;this.call=null;this.slip=null;this.held=null;this.sel=null;this.pend=null;this.back=null;this.notes=null;this.done={};this.lately=[];this.n=0;this.minds=0;this.goodN=0;this.missN=0;this.bot=0;this.open=0;this.ringT=0;this.freed=-1;this.turnT=0;this.stamps=[];this.mgr=null;this.secX=574;this.hop=0;this.shut0=0;this.flash=[];this.glow=null;this.sq=null;
  this.onView(rt.vw);this.newPage();
  this.st='in';this.stT=rt.round===1?0.5:0.3;if(rt.round===1&&!rt.auto){this.say(SEC,SAY.hello,'sec');if(rt.watch)this.say(SEC,SAY.how,'sec');}};
 /* checks/practice-pics.js waits for this: somebody on the telephone */
 Object.defineProperty(g,'word',{get(){return this.st==='call'&&this.open>0.95&&this.cur?this.cur.s:null;}});

 /* ================= the page ================= */
 g.at=function(s){return this.shut[s]?'x':this.cards.find(k=>k.s===s)||null;};
 g.free=function(s,but){const a=this.at(s);return !a||a===but;};
 g.frees=function(){let o=[];for(let s=0;s<14;s++)if(!this.at(s))o.push(s);return o;};
 const TYPES=[null,['b1','c','b1','o','m'],['b2','c','o','p','b2','m'],['b3','c','p','x','b3','o']];
 /* a week that gives the calls to come something to think about: the best of some tries */
 g.newPage=function(){
  const lv=this.level,left=this.plan&&this.plan.length?this.plan:TYPES[lv].slice();if(!this.plan)this.plan=left.map(t=>t==='x'&&Math.random()<0.4?'m':t);let best=null,bs=-1e9;
  for(let i=0;i<46;i++){const p=this.tryPage(lv,left);if(p&&p.score>bs){bs=p.score;best=p;}}
  this.shut=best.shut;this.cards=best.cards;this.keep=best.keep;this.cards.forEach(k=>{const r=this.slotR(k.s);k.x=r.x+r.w/2;k.y=r.y+r.h/2;});};
 g.tryPage=function(lv,left){
  const shut={},cards=[],keep={},used=[],put=(w,s)=>{const k={w,s,x:0,y:0,old:1};cards.push(k);return k;},demo=this.rt.watch&&!this.n&&this.rt.round===1,isFree=s=>!shut[s]&&!cards.some(k=>k.s===s)&&!(demo&&s===1),folk=shuffle(WHO.filter(w=>!this.done[w.id]&&!(demo&&w.id==='li')));
  const own=(t)=>{for(const w of folk){if(used.indexOf(w.id)>=0||!w[t])continue;const c=pick(w[t]);if(t==='x'){const o=WHO.find(z=>z.id===c[1]),a=sq(c[0])[0],b=sq(c[2])[0];if(used.indexOf(o.id)>=0||this.done[o.id]||!isFree(a)||!isFree(b))continue;put(w,a);put(o,b);used.push(w.id,o.id);keep.x={w,c};return;}
    const a=sq(c[0])[0],b=sq(c[1])[0];if(!isFree(a)||!isFree(b))continue;put(w,a);if(t==='c')put(w,b);else keep.need=b;used.push(w.id);keep[t]={w,c};return;}};
  ['c','m','x'].forEach(t=>{if(left.indexOf(t)>=0)own(t);});
  const spare=()=>shuffle([0,1,2,3,4,5,6,7,8,9,10,11,12,13].filter(s=>isFree(s)&&s!==keep.need)),nShut=lv<3?2:3,total=[0,7,8,8][lv];
  spare().slice(0,nShut).forEach(s=>{shut[s]=1;});const staff=shuffle(STAFF);spare().slice(0,Math.max(0,total-nShut-cards.length)).forEach(s=>put(staff.pop(),s));
  /* play it once, all right, and see what the callers would find */
  const me=Object.create(this);me.shut=shut;me.cards=cards.map(k=>Object.assign({},k));me.keep=keep;me.done=Object.assign({},this.done);me.freed=-1;me.n=0;me.minds=0;let score=0;if(demo){me.cards.push({w:WHO.find(q=>q.id==='li'),s:1});me.done.li=1;}
  for(const t of left.concat(['d'])){const c=me.choose(t,null);if(!c){score-=9;continue;}score+=c.type===t[0]?3+Math.min(3,c.score*0.5):-4;me.done[c.w.id]=1;me.freed=-1;const k=c.card&&me.cards.find(z=>z.s===c.card.s);
   if(c.type==='c'){me.cards=me.cards.filter(z=>z!==k);me.freed=c.out;}else if(c.type==='m')k.s=c.ok[0];else if(c.type!=='x'){let s=c.ok[0]!=null?c.ok[0]:pick(me.frees());if(s==null)score-=9;
    else{const w=lv>2&&t!=='d'&&me.n>0&&me.minds<1&&(c.type==='b'||c.type==='p')&&me.twist(c,s);if(w){s=w.to;me.minds=1;score+=5;}me.cards.push({w:c.w,s});}}
   me.n++;}
  return {shut,cards,keep,score};};

 /* ================= choosing a call: only what this page can answer ================= */
 g.choose=function(t,want){
  const lv=this.level,k=t[0],tier=+t[1]||0,out=[],add=(w,type,line,o)=>{const ws=wordsIn(line);out.push(Object.assign({w,type,line,words:ws,score:Math.random()*1.5+(want&&ws.indexOf(want)>=0?3:0)+(o.ok&&o.ok.indexOf(this.freed)>=0?2.5:0)+(o.plus||0)},o));};
  const on=w=>this.cards.some(c=>c.w===w),can=w=>!on(w)&&!this.done[w.id];
  if(k==='c'&&this.keep.c){const {w,c}=this.keep.c,a=sq(c[0])[0],b=sq(c[1])[0],A=this.at(a),B=this.at(b);if(A&&A.w===w&&B&&B.w===w)add(w,'c',c[2],{ok:[],out:b,card:B});}
  if(k==='m'&&this.keep.m){const {w,c}=this.keep.m,a=sq(c[0])[0],b=sq(c[1])[0],A=this.at(a);if(A&&A.w===w&&!this.at(b))add(w,'m',c[2],{ok:[b],card:A});}
  if(k==='x'&&this.keep.x){const {w,c}=this.keep.x,a=sq(c[0])[0],b=sq(c[2])[0],A=this.at(a),B=this.at(b);if(A&&A.w===w&&B&&B.w&&B.w.id===c[1])add(w,'x',c[3],{ok:[b],card:A,two:B});}
  const list=k==='d'?[HIM]:WHO;
  /* a square that a later call still needs (the move, or the last call) is not the best one to take now */
  const last=s=>k!=='d'&&((s===this.keep.need&&k!=='m'?-3:0)+(HIM.b.some(b=>b[0]<=lv&&sq(b[1]).some(q=>q!==s&&!this.at(q)))?0:-5));
  /* level 3: one caller has to be able to think again, wherever she puts him */
  const mind=(c,ok)=>lv>2&&k!=='d'&&this.n>0&&this.minds<1&&ok.every(s=>this.twist(c,s,true))?3.5:0;
  const books=(w,lo,hi,no)=>w.b.forEach(b=>{if(b[0]<lo||b[0]>hi)return;const all=sq(b[1]),ok=all.filter(s=>!this.at(s));if(no){/* she may offer any empty square, so nobody who has just said when he can't come */if(b[0]<2&&!ok.length)add(w,'o',b[2],{ok:[],asked:all[0]});return;}
   if(!ok.length||ok.length>(lv>2?1:2)&&all.length>1&&k!=='d')return;add(w,'b',b[2],{ok,all,tier:b[0],plus:(ok.length<all.length?1.5:0)-(ok.length>1?1:0)+(b[0]===(k==='d'?lv:tier)?1:0)+(last(ok[0])||0)+mind({w,type:'b',tier:b[0],all},ok)});});
  const wishes=w=>(w.p||[]).forEach(p=>{const a=sq(p[0])[0],b=sq(p[1])[0],A=!this.at(a),B=!this.at(b);if(A||B)add(w,'p',p[2],{ok:[A?a:b],pair:[a,b],plus:(A?-0.5:1.5)+(last(A?a:b)||0)+mind({w,type:'p'},[A?a:b])});});
  if(k==='d'){if(!on(HIM)){books(HIM,1,Math.max(1,lv));if(lv>1)wishes(HIM);}}
  else{const who=list.filter(can);
   if(k==='o')who.forEach(w=>books(w,1,1,true));if(k==='p')who.forEach(wishes);if(k==='b')who.forEach(w=>books(w,tier,tier));
   if(!out.length){who.forEach(w=>{books(w,Math.max(1,lv-1),lv);if(lv>1)wishes(w);});}
   if(!out.length)who.forEach(w=>{books(w,1,2);books(w,1,1,true);});}
  if(k==='d'&&!out.length)return null;
  out.sort((a,b)=>b.score-a.score);const c=out[0]||null;if(c&&c.type==='o'&&!this.frees().length)return null;return c;};
 /* after it is written down: does this one change his mind? Never against what he has just said */
 g.twist=function(c,s,dry){const w=c.w,o=[],free=q=>!this.at(q)&&(!dry||q!==s);for(const k in w.tw){const to=k==='+1'?s+2:k==='-1'?s-2:k==='am'?(s&1?s-1:-1):(s&1?-1:s+1);if(to>=0&&to<14&&free(to)&&(c.type==='p'||c.tier<2||c.all.indexOf(to)>=0))o.push({s:w.tw[k],to});}return o.length?pick(o):null;};

 /* ================= layout: the names of the halves, a day, the size of the days' names ================= */
 const LW=80,DW=75,GONE=2.3;
 g.onView=function(v){
  const fl=this.fl=Math.round(v.H-v.bot),top=this.top=Math.round(41+v.top),av=fl-top,hd=this.hd=22,rh=this.rh=Math.max(54,Math.min(92,Math.round((av*0.615-hd-12)/2))),bh=hd+12+rh*2;
  this.bk={x:5,y:fl-bh-2,w:630,h:bh};const by=this.bk.y,sp=by-3-top;this.ty=by-Math.round(34+Math.max(0,sp-94)*0.12);
  const ph=Math.min(148,sp);this.pn={x:5,y:by-3-ph,w:112,h:ph};this.tel={x:14,y:by-8-60};
  this.foot=Math.min(this.ty+24,top+107);this.feet=this.ty+122-Math.min(104,this.ty-top-3);this.by0=top+3+Math.round(Math.max(0,sp-94)*0.35);
  if(this.cards)this.cards.concat(this.slip||[]).forEach(k=>{const q=this.homeOf(k);k.x=q.x;k.y=q.y;});if(this.fin)this.fin.stop();this.held=null;this._pg=null;if(this.notes)this.layNotes();};
 g.slotR=function(s){const d=s>>1;return {x:this.bk.x+7+LW+d*DW+(d>2?10:0),y:this.bk.y+6+this.hd+(s&1)*this.rh,w:DW,h:this.rh};};
 g.homeOf=function(k){if(k.out)return {x:474,y:this.bk.y-9-(this.rh-6)/2};if(k.s>=0){const r=this.slotR(k.s);return {x:r.x+r.w/2,y:r.y+r.h/2};}return {x:this.pn.x+this.pn.w/2,y:this.pn.y+this.pn.h/2};};
 g.slotAt=function(x,y){for(let s=0;s<14;s++){const r=this.slotR(s);if(x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h)return s;}return -1;};
 g.layNotes=function(){const h=Math.min(94,this.bk.y-3-this.top),w=168,y=this.bk.y-3-h;this.notes.forEach((n,i)=>Object.assign(n,{x:122+i*(w+5),y,w,h}));};

 /* ================= a new call ================= */
 g.ask=function(){
  const rt=this.rt,d=rt.dir;if(!d.q.length&&d.finale){rt.nextTurn();this.finish();return;}
  const top=d.q[0],phase=top?top.phase:'finale',lv=this.level,ok=IDS[lv];let want=top?top.word.id:null;if(!top){let n=0;for(const id in d.miss)if(d.miss[id]>n){n=d.miss[id];want=id;}}
  const t0=phase==='show'?'s':phase==='finale'?'d':phase==='again'?'b'+lv:this.plan[0]||'b'+lv;let c=null;
  if(t0==='s'){const w=WHO.find(q=>q.id==='li'),b=w.b[0];const s=sq(b[1])[0];if(this.at(s)){this.shut[s]=0;this.cards=this.cards.filter(k=>k.s!==s);}c={w,type:'b',line:b[2],words:wordsIn(b[2]),ok:[s],all:[s]};}
  else{c=this.choose(t0,want);if((!c||this.frees().length<2)&&!this.turned){/* the week is full: a new page */this.turned=1;this.done={};if(this.plan.length<2)this.plan=TYPES[lv].slice(0,3);this.newPage();this.turnT=0.7;Sound.tone(900,0.25,'sawtooth',0.03,300);this.say(SEC,SAY.full,'sec');this.st='in';this.stT=0.9;return;}
   if(!c)c=this.choose('b'+lv,want);if(!c){this.done={};c=this.choose('b1',want)||this.choose('o',want);}if(!c){this.finish();return;}}
  this.turned=0;if(phase!=='show'&&phase!=='finale'&&phase!=='again')this.plan.shift();
  const ids=c.words.filter(w=>ok.indexOf(w)>=0),main=want&&ids.indexOf(want)>=0?want:shuffle(ids)[0]||'appointment';
  if(top)top.word=this.wordOf(main);else{d.finale=true;d.q.push({word:this.wordOf(main),phase:'finale',pic:false,text:false,special:true});}
  const t=rt.nextTurn();if(!t)return;this.call=c;this.lately.push(c.w.id);this.done[c.w.id]=1;t.said=c.line;this.freed=-1;c.changes=lv>2&&!t.demo&&(c.type==='b'||c.type==='p')&&c.w!==HIM&&this.n>0&&(this.minds<1||this.minds<2&&Math.random()<0.35);
  if(c.type==='b'||c.type==='p'||c.type==='o'){const q=this.homeOf({s:-1});this.slip={w:c.w,s:-1,x:q.x,y:q.y};}else this.slip=c.card;
  this.tries=0;this.last=null;this.q=[];this.stage=0;this.notes=null;this.sel=null;this.pend=null;this.back=null;this.bot=0;this.botBad=null;this.glow=null;this.sq=null;this.st='ring';this.ringT=0;this.ringN=0;this.told=0;};
 g.pickUp=function(){
  if(this.st!=='ring')return;const c=this.call,w=c.w;this.st='call';this.bot=0;Sound.tone(300,0.05,'square',0.06,160);Sound.tone(1200,0.03,'square',0.03,600,0.05);this.q=[];this.cur=null;
  if(!this.n&&!this.rt.turn.demo)this.say(HER,MINE.hello,'me');if(!this.rt.turn.demo)this.n++;this.say(w.v,w.hi,'hi');this.say(w.v,c.line,'ask');};

 /* ================= talking: one line after the other ================= */
 const caller=l=>!!l&&(l.k==='hi'||l.k==='ask'||l.k==='ok'||l.k==='no');
 g.say=function(v,s,k,o){this.q.push(Object.assign({v,s,k},o||{}));};
 g.talking=function(){return !!this.cur||this.q.length>0;};
 /* the caller has not finished telling her what it is */
 g.busy=function(){const n=l=>l&&(l.k==='hi'||l.k==='ask')&&!l.rep;return this.q.some(n)||!!this.cur&&n(this.cur)&&!this.cur.over;};
 g.talkStep=function(dt){
  const l=this.cur;if(l){l.t+=dt;if(l.cut){l.cut=false;this.start(l);return;}if(!(l.t>=l.min&&l.done||l.t>l.max))return;if(!l.over){l.over=true;l.w=0;}l.w+=dt;if(l.w<(l.k==='ok'||l.k==='sec'||l.k==='man'?0.4:0.15))return;if(l.k==='ask')this.last=l;this.cur=null;return;}
  if(this.q.length)this.start(this.q.shift());};
 g.start=function(l){
  const rt=this.rt,slow=!!(l.slow||(l.k==='ask')&&(rt.dir.slow||rt.turn&&rt.turn.slow&&this.level<3));this.cur=l;l.t=0;l.over=false;l.done=false;const n=l.s.length;l.min=0.45+n*0.042;l.max=2.5+n*0.16;
  S.speak(rt,l.parts||[[l.v,l.s]],slow).then(()=>{if(rt.paused)l.cut=true;else l.done=true;});};
 g.askLine=function(){const c=this.call;return this.stage?c.tw.s:c.line;};
 g.again=function(slow){if(!this.call||this.st!=='call'&&this.st!=='note')return;const had=this.busy()&&this.cur&&this.cur.k!=='ask';if(had)return;this.q=this.q.filter(l=>l.k==='ask'&&!l.rep&&l.s!==this.askLine());this.cur=null;this.say(HER,MINE.again,'me');this.say(this.call.w.v,this.askLine(),'ask',{rep:true,slow});};

 /* ================= her hands ================= */
 g.live=function(){const t=this.rt.turn;return !!t&&!t.done&&!this.rt.ending&&(this.st==='ring'||this.st==='call'||this.st==='note');};
 g.mine=function(k){const c=this.call;return !!k&&!!k.w&&(k===this.slip||c&&(k.w===c.w||k===c.two));};
 g.fresh=function(){return !!this.slip&&this.slip.s<0&&!!this.call&&this.call.type!=='c';};
 const inn=(q,x,y,m)=>x>=q.x-m&&x<=q.x+q.w+m&&y>=q.y-m&&y<=q.y+q.h+m;
 g.telBox=function(){return {x:this.tel.x-8,y:this.tel.y-26,w:104,h:92};};
 g.targets=function(){
  if(!this.live())return [];if(this.st==='ring')return [Object.assign({id:'tel'},this.telBox())];if(this.st==='note')return this.notes.filter(n=>!n.bad).map(n=>({id:'n'+n.i,x:n.x,y:n.y,w:n.w,h:n.h}));
  const o=[Object.assign({id:'me'},this.pn)];for(let s=0;s<14;s++)o.push(Object.assign({id:'s'+s},this.slotR(s)));return o;};
 g.pick=function(id){if(!this.live())return;if(id==='tel'){this.pickUp();return;}if(id[0]==='n'){this.pickNote(+id.slice(1));return;}if(id==='me'){this.tapMe();return;}if(id[0]==='s')this.tapSquare(+id.slice(1));};
 g.tapMe=function(){if(this.pend||this.back)return;if(this.sel&&this.sel.s>=0){this.takeOut(this.sel);return;}if(this.fresh()){this.sel=this.sel?null:this.slip;Sound.pick();}else this.again(true);};
 g.tapSquare=function(s){
  if(this.pend||this.back)return;const a=this.at(s);if(this.sel){const k=this.sel;if(a===k){this.sel=null;return;}this.sel=null;this.drop(k,s);return;}
  if(a&&a!=='x'&&this.mine(a)&&!this.fresh()){this.sel=a;Sound.pick();return;}if(this.fresh()){this.drop(this.slip,s);return;}if(a&&a!=='x')this.notHis(a);};
 g.notHis=function(k){k.sh=0.4;Sound.wrong();this.tell(SAY.other);};
 /* the secretary says one short thing, now, and only one at a time */
 g.tell=function(s){if(this.q.some(l=>l.k==='sec')||this.cur&&this.cur.k==='sec')return;if(this.busy()){return;}this.q.unshift({v:SEC,s,k:'sec'});this.cur=null;this.hop=0.3;};
 g.onDown=function(x,y){
  if(!this.live())return false;if(this.st==='ring'){this.pickUp();return true;}if(this.st==='note'){const n=this.notes.find(q=>!q.bad&&inn(q,x,y,3));if(n)this.pickNote(n.i);return !!n;}
  if(this.back||!this.call)return false;let k=null;if(inn(this.pn,x,y,0)){if(this.fresh())k=this.slip;else{this.tapMe();return true;}}
  else{const s=this.slotAt(x,y);if(s<0){return false;}const a=this.at(s);if(this.sel&&a!==this.sel||this.fresh()){this.tapSquare(s);return true;}if(!a||a==='x')return true;if(!this.mine(a)){this.notHis(a);return true;}k=a;}
  if(this.pend)this.pend=null;this.held={k,x0:x,y0:y,x,y,go:false,from:k.s};return true;};
 g.onMove=function(x,y){const h=this.held;if(!h)return;h.x=x;h.y=y;if(!h.go&&Math.hypot(x-h.x0,y-h.y0)>7){h.go=true;this.sel=null;Sound.pick();}if(h.go){h.k.x=x;h.k.y=y-S.holdY();}};
 g.onUp=function(x,y,cancelled){
  const h=this.held;this.held=null;if(!h||cancelled||!this.live()||this.st!=='call')return;if(!h.go){this.sel=this.sel===h.k?null:h.k;if(this.sel)Sound.pick();return;}
  const k=h.k,s=this.slotAt(k.x,k.y);if(s>=0){if(s===k.s)return;this.drop(k,s);return;}if(k.s>=0&&k.y<this.bk.y+this.hd*0.6)this.takeOut(k);};
 g.onHear=function(){if(this.live()&&this.st!=='ring')this.again(false);};
 g.onHint=function(){const t=this.rt.turn;if(!this.live()||this.st==='ring'){if(this.st==='ring')this.pickUp();return;}if(!t.hint){t.hint=true;this.rt.ctx.hints=(this.rt.ctx.hints|0)+1;}Sound.pop();const c=this.call;this.glow=(c.type==='c'?[c.out]:c.type==='o'?[c.asked]:this.rights()).map(s=>s>>1);this.again(true);};

 /* a name goes into a square */
 g.drop=function(k,s){
  const c=this.call,a=this.at(s),t=this.rt.turn;
  if(c.type==='x'&&!this.stage){if(a&&a!=='x'&&a!==k&&this.mine(a)&&this.mine(k)){const f=k.s;k.s=s;a.s=f;Sound.place();this.pend={k,s,from:f,t:0.35,swap:a};return;}this.rt.slip(t);if(a)k.sh=0.4;Sound.wrong();this.tell(SAY.swap);return;}
  if(a&&a!==k){/* somebody is there already */this.rt.slip(t);if(a!=='x')a.sh=0.4;else this.shake={s,t:0.4};Sound.wrong();/* only when that really is the square they asked for may she offer another */const no=c.type==='o'&&s===c.asked;this.tell(a==='x'?(no?SAY.shutO:SAY.shut):no?SAY.takenO:SAY.taken);return;}
  if(c.type==='c'){this.rt.slip(t);Sound.wrong();this.tell(SAY.out);return;}
  const from=k.s;k.s=s;Sound.place();for(let i=0;i<4;i++)Sound.tone(1700+i*140,0.03,'sawtooth',0.008,900,0.05+i*0.05);this.pend={k,s,from,t:0.22};};
 g.takeOut=function(k){
  const c=this.call;this.sel=null;if(c.type!=='c'){this.rt.slip();Sound.wrong();this.tell(SAY.move);return;}
  const from=k.s;k.s=-1;Sound.tone(700,0.12,'sawtooth',0.03,1500);this.pend={k,s:-1,from,t:0.3};};

 /* ================= right and wrong ================= */
 /* the squares that are right now (o: any free one) */
 g.rights=function(but){const c=this.call,f=s=>this.free(s,but);if(this.stage)return [c.tw.to];switch(c.type){case 'b':return c.all.filter(f);case 'p':return [f(c.pair[0])?c.pair[0]:c.pair[1]];case 'm':case 'x':return c.ok;case 'c':return [];}return [0,1,2,3,4,5,6,7,8,9,10,11,12,13].filter(f);};
 g.judge=function(p){
  const c=this.call;if(c.type==='x'&&!this.stage){this.good(p);return;}if(c.type==='c'){if(p.from===c.out)this.good(p);else this.wrong(p,'keep');return;}
  if(c.type==='o'&&!this.stage){this.offer(p);return;}const ok=this.rights(p.k);if(ok.indexOf(p.s)>=0){this.good(p);return;}
  this.wrong(p,c.type==='p'&&!this.stage&&p.s===c.pair[1]?'first':ok.some(s=>s>>1===p.s>>1)?'part':'day');};
 /* the square they asked for is taken: which sentence tells them what she did? */
 g.offer=function(p){
  const a=this.call.asked,b=p.s,near=[b^1].concat([b+4,b-4,b+2,b-2].filter(s=>s>=0&&s<14&&s!==a)),z=near.find(s=>s!==a)||b^1;
  this.notes=shuffle([{a,b,ok:1},{a:b,b:a},this.level>2&&Math.random()<0.5?{a:a^1,b}:{a,b:z}]).map((n,i)=>Object.assign(n,{i,s:sorry(n.a)+' '+offer(n.b)}));this.sq=b;this.layNotes();this.st='note';this.bot=0;Sound.tone(520,0.05,'triangle',0.06,700);if(this.rt.turn.clock)S.moreTime(this.rt.turn,1.15);};
 g.pickNote=function(i){
  const n=this.notes[i],rt=this.rt;if(!n||n.bad)return;this.q=[];this.cur=null;if(n.ok){this.said=n;this.st='said';this.stT=0.3;this.say(HER,n.s,'note',{parts:[[HER,sorry(n.a)],[HER,offer(n.b)]]});Sound.tone(660,0.06,'triangle',0.06,880);const t=rt.turn;if(t.clock)t.clock.t=Math.max(t.clock.t,3);this.win(n.x+n.w-9,n.y+27);return;}
  n.bad=1;this.tries++;rt.fxWrong(n.x+n.w-22,n.y+44);const mine=this.at(this.sq);if(mine&&mine!=='x')mine.sh=0.4;this.miss(['possible','available']);if(rt.failed)return;this.say(SEC,SAY.note,'sec');};
 /* one heart a call, and the word that was the trouble comes back */
 g.miss=function(ids){
  const rt=this.rt,t=rt.turn;this.missN++;if(t.missed||t.demo)return;const w=this.call.words,ok=IDS[this.level],id=ids.concat(w).find(x=>ok.indexOf(x)>=0&&(w.indexOf(x)>=0||ids.indexOf(x)>=0))||t.word.id;
  if(id!==t.word.id){t.word=this.wordOf(id);if(!rt.dir.met.some(m=>m.id===id))rt.dir.met.push(t.word);}rt.markMiss(t);};
 g.wrong=function(p,why){
  const rt=this.rt,c=this.call,q=this.homeOf(p.s>=0?p.k:{s:p.from}),r=this.rights(p.k),w=wordsIn(this.askLine()),d=r.length?D3[r[0]>>1]:null;this.tries++;
  rt.fxWrong(q.x+20,q.y+22);this.ringAt={s:p.s>=0?p.s:p.from,k:0};this.back={k:p.k,s:p.from,t:0.85};
  this.miss(why==='keep'?['keep','cancel']:why==='first'?['if','available']:why==='part'?['before','after',r[0]&1?'afternoon':'morning'].filter(x=>w.indexOf(x)>=0):[d].filter(x=>w.indexOf(x)>=0));
  if(rt.failed){this.q=[];return;}this.q=[];this.cur=null;this.hop=0.3;if(this.tries>1||this.stage)this.say(SEC,SAY[why],'sec');else this.say(c.w.v,c.w.no,'no');this.say(c.w.v,this.askLine(),'ask',{rep:true,slow:true});
  if(this.tries>1)this.glow=(c.type==='c'?[c.out]:r).map(s=>s>>1);const t=rt.turn;if(t.clock)t.clock.t=Math.max(t.clock.t,t.clock.max*0.55);};
 g.win=function(x,y){const rt=this.rt,t=rt.turn;if(!t.missed&&!t.hint&&!t.demo)this.call.words.filter(w=>IDS[this.level].indexOf(w)>=0).forEach(w=>rt.test(w,true));rt.fxRight(x,y);if(t.special)rt.fxHearts(x,y-10);rt.endTurn(t);};
 g.good=function(p){
  const rt=this.rt,c=this.call,w=c.w,q=p.s>=0?this.homeOf(p.k):{x:this.pn.x+60,y:this.pn.y+40};this.glow=null;this.q=[];this.cur=null;this.flash.push({s:p.s>=0?p.s:p.from,t:0.6});
  /* written down, and now he thinks of something */if(c.changes&&!this.stage){const tw=this.twist(c,p.s);if(tw){this.minds++;c.tw=tw;c.words=c.words.concat(wordsIn(tw.s));this.stage=1;Sound.right(0);this.last=null;this.say(HER,confirm(p.s),'me');this.say(w.v,tw.s,'ask');if(rt.turn.clock){const cl=rt.turn.clock;cl.t=Math.max(cl.t,cl.max*0.8);}return;}}
  this.win(p.s>=0?q.x+DW/2-12:q.x+30,p.s>=0?q.y-this.rh/2+38:q.y+6);this.st='bye';this.last=null;
  if(c.type==='c'){p.k.out=0.01;this.freed=p.from;this.say(HER,MINE.cancel,'me');}else this.say(HER,c.type==='x'?MINE.swap:confirm(p.s),'me');this.thanks();};
 g.thanks=function(){const w=this.call.w;this.goodN++;this.say(w.v,w.ok[this.goodN%2],'ok');if(!this.rt.turn.demo&&(this.goodN===2||this.goodN===5))this.say(SEC,this.goodN===2?SAY.good1:SAY.good2,'sec');};
 g.onTimeUp=function(turn){
  const c=this.call,k=this.slip;if(this.fin.busy())this.fin.p=null;this.fin.down=false;this.held=null;this.sel=null;this.pend=null;this.back=null;this.q=[];this.cur=null;this.last=null;
  if(c.type==='c'){const b=c.card;b.s=-1;b.out=0.01;this.freed=c.out;}else if(c.type==='x'&&!this.stage){const a=k.s;k.s=c.two.s;c.two.s=a;}else if(!(c.type==='o'&&!this.stage&&k.s>=0)){const r=this.rights(k);if(r.length)k.s=c.type==='o'&&!this.stage?pick(r):r[0];}
  if(k.s>=0)this.flash.push({s:k.s,t:1.6});this.notes=null;this.missN++;this.rt.endTurn(turn);this.say(SEC,SAY.late,'sec');this.st='bye';};

 /* ================= every moment ================= */
 const RINGS=()=>{for(let i=0;i<6;i++)Sound.tone(i%2?1320:1050,0.055,'square',0.022,null,i*0.06);};
 g.update=function(dt){
  const rt=this.rt,t=rt.turn,sp=Math.max(0.85,rt.speed());if(this.stT>0)this.stT-=dt;if(this.hop>0)this.hop-=dt;if(this.turnT>0)this.turnT-=dt;if(this.shake&&(this.shake.t-=dt)<=0)this.shake=null;
  this.flash.forEach(f=>{f.t-=dt;});this.flash=this.flash.filter(f=>f.t>0);if(this.ringAt){this.ringAt.k+=dt*3.4;if(this.ringAt.k>5)this.ringAt=null;}
  const all=this.slip&&this.cards.indexOf(this.slip)<0?this.cards.concat(this.slip):this.cards;
  all.forEach(k=>{if(k.sh>0)k.sh-=dt;if(this.held&&this.held.k===k&&this.held.go)return;const h=this.homeOf(k),e=1-Math.exp(-15*dt);k.x+=(h.x-k.x)*e;k.y+=(h.y-k.y)*e;if(k.out){const w=k.out;k.out+=dt;if(w<0.5&&k.out>=0.5){Sound.tone(150,0.09,'square',0.09,70);Sound.tone(420,0.04,'sawtooth',0.03,120);}}});
  if(this.slip&&this.slip.s>=0&&this.cards.indexOf(this.slip)<0)this.cards.push(this.slip);this.cards=this.cards.filter(k=>k.s>=0||k===this.slip||k.out&&k.out<GONE);if(this.st!=='call'&&this.st!=='ring')this.cards=this.cards.filter(k=>k.s>=0||k.out&&k.out<GONE);
  const op=this.st==='call'||this.st==='note'||this.st==='said'||this.st==='bye'?1:0,ov=dt/0.22;this.open=op?Math.min(1,this.open+ov):Math.max(0,this.open-ov);
  const sx=this.st==='note'||this.st==='said'?720:this.st==='over'?this.secTo||574:574;this.secMv=Math.abs(sx-this.secX)>1?(sx>this.secX?2:1):0;if(this.secMv){const m=Math.min(Math.abs(sx-this.secX),330*dt);this.secX+=sx>this.secX?m:-m;this.secD=(this.secD||0)+m;}
  this.talkStep(dt);if(t&&!t.done&&(this.st!=='call'&&this.st!=='note'||this.busy()||this.talking()||this.back))rt.talkT=Math.max(rt.talkT,0.11);
  if(this.st==='over'){this.end(dt);return;}if(rt.ending)return;
  if(this.st==='in'){if(rt.auto){this.q=[];this.cur=null;}if(this.stT<=0&&!this.talking())this.ask();}
  else if(this.st==='ring'){this.ringN-=dt;this.ringT+=dt;if(this.ringN<=0){this.ringN=Math.max(0.75,1.5/sp);RINGS();this.shakeT=0.42;}if(this.ringT>4&&!this.told){this.told=1;this.say(SEC,SAY.ring,'sec');this.hop=0.3;}if(this.ringT>8.5)this.pickUp();}
  else if(this.st==='call'){
   if(this.back){this.back.t-=dt;if(this.back.t<=0){this.back.k.s=this.back.s;this.back=null;}}
   if(this.pend){this.pend.t-=dt;if(this.pend.t<=0&&!this.busy()){const p=this.pend;this.pend=null;this.judge(p);}}}
  else if(this.st==='said'){if(!this.talking()){this.notes=null;this.st='bye';this.thanks();}}
  else if(this.st==='bye'){if(!this.talking()){this.st='away';this.stT=0.55/sp;this.call=null;this.slip=null;this.sq=null;Sound.tone(420,0.05,'square',0.05,200);}}
  else if(this.st==='away'){if(this.stT<=0)this.ask();}
  if(this.shakeT>0)this.shakeT-=dt;this.auto(dt);this.fin.step(dt);};

 /* the example and the checks: the same finger she uses */
 g.auto=function(dt){
  const rt=this.rt,f=this.fin,t=rt.turn;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.lockT>0)return;this.bot+=dt;if(this.bot<(t.demo?0.4:0.1))return;
  const v=t.demo?430:1200,w=t.demo?0.2:0.05,mid=q=>[q.x+q.w/2,q.y+q.h/2],tap=q=>{this.bot=0;f.go([mid(q).concat(w)],null,v);},drag=(a,b)=>{this.bot=0;const hy=S.holdY();f.go([[a[0],a[1],w],[b[0],b[1]+hy,w]],null,v);};
  if(this.botBad===null)this.botBad=!!(rt.auto&&rt.err&&!t.demo&&Math.random()<rt.err);const bad=this.botBad&&this.tries===0;
  if(this.st==='ring'){if(this.ringT>(t.demo?1.1:0.25))tap(this.telBox());return;}
  if(this.st==='note'){tap(this.notes.find(n=>!n.bad&&(bad?!n.ok:n.ok)));return;}
  if(this.busy()||this.pend||this.back||this.q.length||(t.demo||rt.timeScale<3)&&this.cur)return;const c=this.call,k=this.slip,sr=s=>mid(this.slotR(s)),fr=k.s<0?mid(this.pn):sr(k.s);
  if(c.type==='c'){drag(sr(bad?sq(this.keep.c.c[0])[0]:c.out),mid(this.pn));return;}if(c.type==='x'&&!this.stage){drag(fr,sr(c.two.s));return;}
  const ok=this.rights(k);let to=c.type==='o'&&!this.stage?pick(ok.filter(s=>s!==k.s)):ok[0];if(bad&&c.type!=='o'){const o=this.frees().filter(s=>ok.indexOf(s)<0);if(o.length)to=pick(o);}if(to==null)to=this.frees()[0];if(to!=null)drag(fr,sr(to));};

 /* ================= the end: the Manager comes out and reads the page ================= */
 g.finish=function(){this.st='over';this.ot=0;this.oi=0;this.rt.cap=null;this.call=null;this.slip=null;this.q=[];this.cur=null;this.last=null;this.notes=null;this.sq=null;this.mgr={x:730,to:500,d:0,mv:1};this.secTo=600;};
 g.end=function(dt){
  const rt=this.rt,m=this.mgr;this.ot+=dt;const d=m.to-m.x;if(Math.abs(d)>1){const s=Math.min(Math.abs(d),150*dt);m.x+=d>0?s:-s;m.d+=s;m.mv=d>0?2:1;}else m.mv=0;
  if(this.oi===0&&!m.mv){this.oi=1;this.say(MAN,this.missN===0?MGR.best:this.missN<4?MGR.fine:MGR.poor,'man');if(this.cards.some(k=>k.w===HIM)){this.say(MAN,MGR.luggage,'man',{him:1});this.say(HER,MINE.mine,'me',{him:1});}this.say(SEC,SAY.end,'sec');Sound.star(1);}
  if(this.cur&&this.cur.him&&!this.shown){this.shown=1;const k=this.cards.find(q=>q.w===HIM);if(k)rt.fxHearts(k.x,k.y-6);}
  if(this.oi===1&&!this.talking()){this.oi=2;Sound.star(2);rt.endRound();}};

 /* ================= drawing ================= */
 const THINGS=[{p:'cx-clocks',x:46,y:0},{p:'cx-frost',x:177},{p:'cx-cwindow',x:256},{p:'cx-painting',x:-10,v:1}];
 g.draw=function(c,t){
  const rt=this.rt,v=rt.vw,ty=this.ty,cur=this.cur,on=cur&&!cur.over;H.lobby(this,c,{foot:this.foot,things:THINGS,dark:0.22});
  H.lampLight(c,418,this.foot-66,64,t);H.lampLight(c,576,this.foot-70,70,t+1);
  /* the secretary, who isn't here, and the Manager */
  H.person(c,SEC,this.secX,this.feet,{t,talk:on&&cur.k==='sec',row:this.secMv||0,fr:this.secMv?Math.floor((this.secD||0)/18)%4:0,hop:this.hop>0?Math.sin(this.hop/0.3*3.14)*6:0});
  if(this.mgr)H.person(c,MAN,this.mgr.x,this.feet,{t,talk:on&&cur.k==='man',row:this.mgr.mv||0,fr:this.mgr.mv?Math.floor(this.mgr.d/18)%4:0});
  H.table(c,v,ty,this.fl-ty+Math.ceil(v.bot)+4);H.lampLight(c,470,ty+26,120,t+2,0.34);
  this.drawDesk(c,t);this.drawBook(c,t);this.drawCaller(c,t);if(rt.state==='play')this.drawTalk(c,t);
  /* what flies, and what she holds, over everything */
  const h=this.held;for(const k of this.cards.concat(this.slip&&this.cards.indexOf(this.slip)<0?[this.slip]:[])){const fly=h&&h.k===k&&h.go,q=this.homeOf(k),far=Math.hypot(k.x-q.x,k.y-q.y)>5;if(fly||far||k.out)this.drawCard(c,k,t,{up:fly||far&&!k.out,out:k.out});}
  this.fin.draw(c);};
 /* the desk: the telephone at rest or ringing, the lamps of the calls that wait, a cup */
 g.drawDesk=function(c,t){
  const rt=this.rt,q=this.tel,ring=this.st==='ring',sh=ring&&this.shakeT>0?Math.round(Math.sin(t*70))*2:0,off=this.open>0.02,bot=this.bk.y-6;
  if(ring){const a=0.5+0.5*Math.sin(t*8);c.fillStyle='#ffe07a';for(let i=3;i>0;i--){c.globalAlpha=(0.1+0.1*a)*(4-i)/2;c.beginPath();c.ellipse(q.x+44,q.y+32,50+i*6,38+i*5,0,0,7);c.fill();}c.globalAlpha=1;}
  c.globalAlpha=0.34;step(c,q.x+4,q.y+54,88,10,'#0c1c16');c.globalAlpha=1;kit(c,'tel',q.x,q.y);if(!off)kit(c,'hand',q.x+sh,q.y-12-Math.abs(sh));
  if(ring&&this.shakeT>0){c.strokeStyle='#fff0b4';c.lineWidth=2.5;for(let i=0;i<2;i++){c.beginPath();c.arc(q.x+8,q.y-4,10+i*8,3.5,4.6);c.stroke();c.beginPath();c.arc(q.x+80,q.y-4,10+i*8,-1.46,-0.36);c.stroke();}c.lineWidth=1;}
  const x=128,y=bot-36,pl=rt.plan(),left=Math.min(3,Math.max(0,pl.n-pl.done-(ring?0:1)));c.globalAlpha=0.3;step(c,x+4,y+28,76,10,'#0c1c16');c.globalAlpha=1;kit(c,'lines',x,y);for(let i=0;i<3;i++)if(i<left&&this.st!=='over'&&Math.sin(t*(4+rt.progress()*7)+i*1.9)>-0.45)kit(c,'on',x+6+i*22,y);
  H.kit(c,'cup',484,bot-28,2);H.kit(c,'sheet',222,bot-26,2);};
 /* the big book: leather, two pages, seven days, two halves of a day */
 g.pagePic=function(v){
  const b=this.bk,key=[v.S,b.y,b.h,pic(KITP)?1:0,document.fonts&&document.fonts.check&&document.fonts.check('20px "Jersey 15"')?1:0].join();if(this._pg&&this._pg.key===key)return this._pg;const cv=document.createElement('canvas');cv.width=Math.ceil((b.w+10)*v.S);cv.height=Math.ceil((b.h+10)*v.S);const c=cv.getContext('2d');c.setTransform(v.S,0,0,v.S,5*v.S,5*v.S);c.imageSmoothingEnabled=false;
  const w=b.w,h=b.h,hd=this.hd,rh=this.rh,x1=7+LW+DW*3,x2=x1+10;
  c.globalAlpha=0.35;R(c,3,4,w,h,'#0a1712');c.globalAlpha=1;R(c,-1.5,-1.5,w+3,h+3,INK);R(c,0,0,w,h,PAL.red);R(c,0,0,w,1.5,PAL.redL);R(c,0,h-3,w,3,PAL.redD);
  /* the edges of many pages, then the two on top */
  for(let i=0;i<3;i++){R(c,3+i,4,2,h-7+i,i%2?'#d9cba6':'#b9a77e');R(c,w-5-i,4,2,h-7+i,i%2?'#d9cba6':'#b9a77e');}
  R(c,6,4,w-12,h-8,'#a99c7c');R(c,6,3,w-12,h-9,PAL.paper);R(c,6,3,w-12,1.5,'#ffffff');
  /* the weekend is a little pinker */const X=d=>7+LW+d*DW+(d>2?10:0);R(c,X(5),5,DW*2,h-12,'#fbe9dc');let dz=20;while(dz>15&&DAY.some(q=>textW(c,q,dz,'J')>DW-8))dz--;this.dz=dz;
  /* the valley between the pages */[['#efe3c4',16],['#dfcfa8',10],['#c6b38a',5],['#9c8a66',1.5]].forEach(q=>R(c,(x1+x2)/2-q[1]/2,3,q[1],h-9,q[0]));
  /* lines */const Y=6+hd;for(let d=0;d<7;d++){const x=X(d);if(d!==3)R(c,x-0.6,8,1.2,h-17,d===0?PAL.brass:PAL.line);text(c,DAY[d],x+DW/2,6+hd/2-0.5,dz,PAL.red,'center','J');}
  [[8,x1-3],[x2+3,w-8]].forEach(q=>{R(c,q[0],Y-1.6,q[1]-q[0],1.2,PAL.brass);R(c,q[0],Y+0.4,q[1]-q[0],0.8,PAL.brass);R(c,q[0],Y+rh-0.6,q[1]-q[0],1.2,PAL.line);});
  for(let s=0;s<14;s++){const x=X(s>>1),y=Y+(s&1)*rh;for(let i=1;i<4;i++)R(c,x+8,Math.round(y+rh*i/4)+2,DW-16,0.8,'#e6d8b2');}
  /* the two halves of the day */['am','pm'].forEach((k,i)=>{const y=Y+i*rh,g0=Math.round((rh-32-18)/2);kit(c,k,21,y+g0);text(c,i?'Afternoon':'Morning',47,y+g0+42,14,PAL.print,'center');});
  kit(c,'corner',-1,-1);[[w+1,-1,-1,1],[-1,h+1,1,-1],[w+1,h+1,-1,-1]].forEach(q=>{c.save();c.translate(q[0],q[1]);c.scale(q[2],q[3]);kit(c,'corner',0,0);c.restore();});
  this._pg={cv,key};return this._pg;};
 g.drawBook=function(c,t){
  const v=this.rt.vw,b=this.bk,p=this.pagePic(v);c.imageSmoothingEnabled=false;c.drawImage(p.cv,b.x-5,b.y-5,p.cv.width/v.S,p.cv.height/v.S);
  const h=this.held,over=h&&h.go?this.slotAt(h.k.x,h.k.y):-1,rt=this.rt;
  if(this.glow)this.glow.forEach(d=>{const r=this.slotR(d*2);c.globalAlpha=0.55+0.35*Math.sin(t*6);R(c,r.x+3,b.y+6,r.w-6,this.hd-4,'#ffd75e');c.globalAlpha=1;text(c,DAY[d],r.x+DW/2,b.y+6+this.hd/2-0.5,this.dz||17,PAL.redD,'center','J');});
  for(let s=0;s<14;s++){const r=this.slotR(s),a=this.at(s),f=this.flash.find(q=>q.s===s);
   if(a==='x'){const m=this.shake&&this.shake.s===s?Math.round(Math.sin(t*60)*2):0;c.save();c.beginPath();c.rect(r.x+2,r.y+2,r.w-4,r.h-4);c.clip();R(c,r.x+2,r.y+2,r.w-4,r.h-4,'#e9dcba');c.fillStyle='#cbb88c';for(let i=-r.h;i<r.w;i+=9)for(let j=0;j<r.h;j+=2)c.fillRect(Math.round(r.x+i+j),r.y+r.h-j,2,2);c.restore();
    const z=14,y=r.y+r.h/2;['Not','available'].forEach((w,i)=>{const tw=textW(c,w,z);R(c,r.x+r.w/2-tw/2-2+m,y-15+i*15,tw+4,15,'#e9dcba');text(c,w,r.x+r.w/2+m,y-7.5+i*15,z,'#8a6d45','center');});continue;}
   if(s===over&&!a){R(c,r.x+2,r.y+2,r.w-4,r.h-4,'#fff0b0');c.strokeStyle='#d9921a';c.lineWidth=2;c.strokeRect(r.x+3,r.y+3,r.w-6,r.h-6);c.lineWidth=1;}
   if(f){c.globalAlpha=Math.min(1,f.t*2);R(c,r.x+2,r.y+2,r.w-4,r.h-4,'#c9ecc4');c.globalAlpha=1;}
   if(a&&!(h&&h.go&&h.k===a)){const q=this.homeOf(a);if(Math.hypot(a.x-q.x,a.y-q.y)<=5)this.drawCard(c,a,t,{});}}
  if(this.ringAt){const r=this.slotR(this.ringAt.s);if(this.ringAt.k<3.2)H.ring(c,r.x+3,r.y+4,r.w-6,r.h-8,Math.min(1,this.ringAt.k));}
  /* the page turns */if(this.turnT>0){const k=1-this.turnT/0.7,x0=b.x+b.w-8-(b.w-16)*k,w=Math.max(6,70*Math.sin(k*3.14)+20);c.save();c.beginPath();c.rect(b.x+6,b.y+3,b.w-12,b.h-9);c.clip();R(c,b.x+6,b.y+3,x0-b.x-6,b.h-9,PAL.paper);R(c,x0-w,b.y+3,w,b.h-9,'#efe3c4');R(c,x0-3,b.y+3,3,b.h-9,'#a99c7c');c.globalAlpha=0.25;R(c,x0,b.y+3,14,b.h-9,'#2a1a12');c.globalAlpha=1;c.restore();}};
 /* a name for a square: the person's picture, and the name on a white strip. The middle is k.x, k.y */
 g.drawCard=function(c,k,t,o){
  const w=DW-6,h=this.rh-6,m=k.sh>0?Math.round(Math.sin(t*60)*2):0,x=Math.round(k.x-w/2)+m,y=Math.round(k.y-h/2)-(o.up?3:0),sel=this.sel===k,own=this.mine(k)&&this.st==='call'&&!this.fresh()&&!this.busy()||this.st==='note'&&k===this.slip;
  if(o.out){const a=Math.max(0,Math.min(1,(GONE-o.out)*3));if(a<=0)return;c.globalAlpha=a;}
  if(o.up){c.globalAlpha=0.3;step(c,x+4,y+7,w,h,'#120803');c.globalAlpha=1;}
  if(sel){c.globalAlpha=0.6+0.4*Math.sin(t*7);step(c,x-4,y-4,w+8,h+8,GOLD);c.globalAlpha=1;}
  R(c,x-1.5,y-1.5,w+3,h+3,INK);R(c,x,y,w,h,'#ffffff');R(c,x+1.5,y+1.5,w-3,h-19,k.w.col);R(c,x+1.5,y+h-24,w-3,6,'rgba(40,20,10,.12)');
  c.save();c.beginPath();c.rect(x+1.5,y+1.5,w-3,h-19);c.clip();const im=pic('assets/characters/char-'+k.w.who+'-talk.png')||pic('assets/characters/char-'+k.w.who+'-walk.png');if(im){c.imageSmoothingEnabled=false;c.drawImage(im,0,0,48,64,Math.round(x+w/2)-48,y+2-2*Math.max(0,25-Math.floor((h-19)/2)),96,128);}c.restore();
  R(c,x+1.5,y+h-17.5,w-3,1.2,INK);let z=15;while(z>13&&textW(c,k.w.n,z)>w-6)z--;text(c,k.w.n,x+w/2,y+h-8,z,PAL.typed,'center');
  if(own&&!sel){c.globalAlpha=0.35+0.35*Math.sin(t*5);c.strokeStyle=GOLD;c.lineWidth=2.5;c.strokeRect(x-1,y-1,w+2,h+2);c.lineWidth=1;c.globalAlpha=1;}
  if(o.out){if(o.out>0.35)H.stampMark(c,x+w/2,y+h/2-6,'CANCELLED',Math.min(1,(o.out-0.35)*6),17);c.globalAlpha=1;}};
 /* the caller, wherever that is, beside a telephone. The whole picture can be taken and put in the book */
 g.drawCaller=function(c,t){
  const call=this.call;if(this.open<=0.02)return;const w0=call?call.w:this.lastW;if(!w0)return;this.lastW=w0;const v=this.rt.vw,q=this.pn,k=1-Math.pow(1-this.open,2),x=Math.round(q.x-(1-k)*(q.w+20+v.l)),y=q.y,w=q.w,h=q.h,py=y+h-21,cur=this.cur,talk=cur&&!cur.over&&caller(cur),mv=this.fresh()&&this.st==='call'&&!this.busy()&&!this.pend&&!this.back;
  c.globalAlpha=0.35;R(c,x+3,y+4,w+3,h+1,'#120803');c.globalAlpha=1;if(mv||this.sel&&this.sel===this.slip&&this.fresh()){c.globalAlpha=0.55+0.4*Math.sin(t*6);step(c,x-5,y-5,w+10,h+10,GOLD);c.globalAlpha=1;}
  R(c,x-2,y-2,w+4,h+4,INK);R(c,x-0.5,y-0.5,w+1,h+1,PAL.brassL);R(c,x+1,y+1,w-1,h-1,PAL.brassD);R(c,x+2,y+2,w-4,h-4,INK);
  c.save();c.beginPath();c.rect(x+3,y+3,w-6,py-y-3);c.clip();this.backdrop(c,w0,x+3,y+3,w-6,py-y-3);
  {H.person(c,w0.who,x+42,y+2+126,{t,talk});const sy=Math.min(py-4,y+104);R(c,x+3,sy-6,w-6,py-sy+8,INK);R(c,x+3,sy-4,w-6,py-sy+6,PAL.wood);R(c,x+3,sy-4,w-6,2,'#c07a4c');kit(c,'stick',x+70,Math.max(y+34,sy-70));
   if(talk){c.strokeStyle='#fff6d8';c.lineWidth=2;for(let i=0;i<2;i++){c.globalAlpha=0.5+0.5*Math.sin(t*12-i*1.6);c.beginPath();c.arc(x+60,y+42,4+i*5,-0.7,0.7);c.stroke();}c.globalAlpha=1;c.lineWidth=1;}}
  c.restore();R(c,x+3,py,w-6,18,PAL.paper);R(c,x+3,py,w-6,1.5,PAL.brass);text(c,w0.n,x+w/2,py+9.5,16,PAL.typed,'center');
  /* how long he waits, while the sentences lie over his words */if(this.st==='note'){const p=S.left(this.rt);if(p!=null){R(c,x+3,py-1,w-6,4,'#eadfc8');R(c,x+3,py-1,(w-6)*p,4,p>0.5?'#46b07f':p>0.25?'#f2b632':'#d2483c');}}};
 g.backdrop=function(c,w0,x,y,w,h){
  const v=this.rt.vw,key=w0.id+'|'+v.S+'|'+Math.round(h);if(!this._bd)this._bd={};let q=this._bd[key];
  if(!q){q=document.createElement('canvas');q.width=Math.ceil(w*v.S);q.height=Math.ceil(h*v.S);const d=q.getContext('2d');d.imageSmoothingEnabled=false;d.setTransform(v.S*2,0,0,v.S*2,0,0);const CX=window.CX,a=w0.at,wh=62;
   if(CX&&CX.room)CX.room(d,{W:w/2+2,H:h/2+34,wall:a[0],wallH:wh,floor:'wood',x0:0,t:0,things:[Object.assign({p:a[1],x:a[2],y:a[1]==='cx-chest'||a[1]==='cx-cases'?wh-6:wh},a[3]||{})]});else R(d,0,0,w,h,PAL.green);
   d.globalAlpha=0.12;R(d,0,0,w,h,'#1c0f22');this._bd[key]=q;}
  c.drawImage(q,x,y,w,h);};
 /* who says what: the caller's words beside the picture, the secretary's beside him, her own on blue */
 function box(c,rt,o){
  const z=14,ph=o.p!=null?7:0,fill=o.fill||'#ffffff',sp=o.me?0:20,max=o.max-18-sp;rt.bubbles[o.hide?'listen':'text']=(rt.bubbles[o.hide?'listen':'text']|0)+1;let q=null,w=118,h=28+ph;if(!o.hide){q=H.wrap(c,o.text,z,max);w=Math.max(ph?90:44,q.w+18+sp);h=q.h+11+ph;}
  const x=Math.round(o.right?o.x-w:o.x),y=Math.round(o.y),ty=y+Math.min(h-13,o.ty||17);panel(c,x,y,w,h,fill,{foot:o.foot||'#d9c7a4'});
  if(o.me){for(let i=0;i<6;i++){R(c,x+20+i,y+h-1.5+i,12-2*i,1.2,INK);if(i<5)R(c,x+21.4+i,y+h-2+i,9.2-2*i,1.2,o.foot);}}
  else{const d=o.right?1:-1,ex=o.right?x+w:x;for(let i=0;i<6;i++){R(c,ex+d*(i-0.5)-(d<0?1.2:0),ty-7+i,1.2,14-2*i,INK);if(i<5)R(c,ex+d*(i-1)-(d<0?1.2:0),ty-5.4+i,1.2,10.8-2*i,fill);}P.speaker(c,x+9,y+(h-ph)/2-6,rt.speaking>0&&o.on,rt.t);}
  if(q)H.words(c,q,x+(o.me?9:26),y+5,z);else for(let i=0;i<16;i++){const a=rt.speaking>0&&o.on?3+Math.abs(Math.sin(rt.t*9+i*1.3)*Math.cos(rt.t*5+i*0.7))*13:2;R(c,x+28+i*5,Math.round(y+13-a/2),3,Math.round(a),i%2?'#2f8f73':'#46b07f');}
  if(ph){const X=x+8,Y=y+h-9.5,ww=w-16;R(c,X,Y,ww,4,'#eadfc8');R(c,X,Y,ww*o.p,4,o.p>0.5?'#46b07f':o.p>0.25?'#f2b632':'#d2483c');}return {x,y,w,h};}
 g.drawTalk=function(c,t){
  const rt=this.rt,cur=this.cur,tu=rt.turn,on=!!cur&&!cur.over,yb=this.by0;
  if(this.notes)this.notes.forEach(n=>{const said=this.said===n;if(this.st==='said'&&!said)return;const dy=said?-3:0,A=H.wrap(c,sorry(n.a),14,n.w-14),B=H.wrap(c,offer(n.b),14,n.w-14),y0=n.y+dy+Math.round((n.h-A.h-B.h-4)/2),ink=n.bad?'#a8977c':INK;
   panel(c,n.x,n.y+dy,n.w,n.h,n.bad?'#e6d9c4':said?'#d9f0d2':'#fffaf0',{foot:said?'#9fcf97':'#e2c48f'});H.words(c,A,n.x+9,y0,14,ink);R(c,n.x+9,y0+A.h+1,n.w-18,1,said?'#9fcf97':PAL.line);H.words(c,B,n.x+9,y0+A.h+5,14,ink);
   if(n.bad){c.strokeStyle='#d2363a';c.lineWidth=2.5;c.beginPath();c.moveTo(n.x+10,n.y+n.h/2+14);c.lineTo(n.x+n.w-10,n.y+n.h/2-14);c.stroke();c.lineWidth=1;}});
  if(cur&&cur.k==='sec'){box(c,rt,{text:cur.s,x:this.notes?489:this.secX-46,right:true,y:this.notes?this.top-34:yb+4,max:this.st==='call'||this.notes?395:330,fill:'#fff8d6',on});return;}
  if(cur&&cur.k==='man'){box(c,rt,{text:cur.s,x:this.mgr.x-46,right:true,y:yb+4,max:330,fill:'#f3e3e6',foot:'#cfa9b0',on});return;}
  const l=cur&&caller(cur)?cur:this.last&&(this.st==='call'||this.st==='note')?this.last:null;
  if(l&&this.call&&!this.notes){const show=l.k!=='ask'||rt.written(tu)||this.tries>0,p=(this.st==='call'||this.st==='note')&&tu&&!tu.done&&l.k==='ask'?S.left(rt):null;box(c,rt,{text:l.s,hide:!show,x:this.pn.x+this.pn.w+12,y:yb,ty:18,max:this.st==='note'?500:390,p,on:l===cur&&on});}
  if(cur&&cur.k==='me'){const q=H.wrap(c,cur.s,14,300);box(c,rt,{text:cur.s,me:1,x:Math.round((cur.s===MINE.cancel?300:330)-(q.w+18)/2),y:this.bk.y-q.h-11-9,max:330,fill:'#dcecf8',foot:'#a9c9d9',on});}};
 /* what the bar counts: calls */
 g.countPic=(c,x,y)=>{R(c,x+1,y+3,17,6,INK);R(c,x+2,y+4,15,3,'#4a4048');R(c,x,y+5,6,6,INK);R(c,x+13,y+5,6,6,INK);R(c,x+1,y+8,4,1.5,PAL.brassL);R(c,x+14,y+8,4,1.5,PAL.brassL);R(c,x+4,y+10,11,9,INK);R(c,x+5,y+11,9,7,'#332a30');R(c,x+7,y+12,5,5,PAL.brassL);R(c,x+8.5,y+13.5,2,2,PAL.red);R(c,x+2,y+18,15,2.5,INK);};

 /* every line they can say, for the voice builder (tools/minigame-lines.js) */
 g.allLines=function(){
  const o=[],n=(v,s)=>o.push([v,s]);WHO.concat(HIM).forEach(w=>{n(w.v,w.hi);n(w.v,w.no);w.ok.forEach(s=>n(w.v,s));for(const k in w.tw)n(w.v,w.tw[k]);w.b.forEach(a=>n(w.v,a[2]));['p','m','c'].forEach(k=>(w[k]||[]).forEach(a=>n(w.v,a[2])));(w.x||[]).forEach(a=>n(w.v,a[3]));});
  Object.values(SAY).forEach(s=>n(SEC,s));Object.values(MGR).forEach(s=>n(MAN,s));Object.values(MINE).forEach(s=>n(HER,s));for(let s=0;s<14;s++){n(HER,confirm(s));n(HER,sorry(s));n(HER,offer(s));}return o;};
 return g;
});
})();
