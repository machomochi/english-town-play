/* EnglishTown mini-game: Ask the Witness (June, the porters' corner of the North Station, 1937). Her detective work: nobody tells
   her anything unless she asks. Old Mr Gu leans out of the lost property hatch and says what he needs ("Find out when he comes.").
   She lays luggage tags on the long suitcase, in the order of a real question ("When does he come?"), and presses Ask.
     - The right question: the clue card turns over and flies to the cork board, and a red string joins it to the last one.
     - A good question about something else gets a true answer that doesn't help ("He's a station boy, miss."): time and the coin, no heart.
     - Wrong word order gets "Sorry?" and the tags shake: that is the English mistake (a heart, once a question). The tags that were
       right from the front stay on the case, the others drop back. After a second one the next right tag glows.
   Four witnesses take turns, two clues each: Tony the porter, Mr Ding of the newsstand, Pearl from the lift, Mrs Yu with her flowers.
   A train stands at the platform while she thinks. Its steam comes faster as the time runs out; then it leaves, and so does the witness.
   Levels: 1 written, two or three tags too many; 2 written in the first half, three too many; 3 no picture on the card and no
   writing, only Mr Gu's voice, and four tags too many. His words are in the order of a statement: turning them round is the game.
   Every question she could build is judged by grammar (judge()), so a real question never costs a heart.
   Needs minigames.js, parts.js and stage.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,INK,GOLD,TEAL,RED}=P;
const A='assets/world/',C='assets/characters/',JW=A+'june-witness-',HER='nar',GU='shgu';

/* ---------------- the witnesses ---------------- */
const WIT={
 tony:{v:'shtony',hi:'Good morning, miss! Ask me.',sorry:'Sorry, miss?',idk:"I don't know that, miss.",yes:'Of course, miss!',bye:"That's my train! Sorry, miss!",prop:'june-prop-trolley'},
 ding:{v:'shding',hi:'I see everything. Ask me!',sorry:'Sorry? Say that again.',idk:"Ha! I can't tell you that.",yes:'Of course!',bye:'I have to sell my papers!',prop:'june-prop-headline'},
 pearl:{v:'shpearl',hi:'Hello! What do you want to know?',sorry:'Sorry?',idk:"Hmm, I don't know.",yes:'Yes, of course!',bye:'My lift is waiting. Bye!',prop:'june-prop-crates'},
 yu:{v:'shflower',hi:'Hello, dear. You look worried.',sorry:'Sorry, dear?',idk:"I don't know that, dear.",yes:'Yes, dear. Of course.',bye:'I have to go, dear. My flowers!',prop:'june-prop-barrow'}};
const ORDER=['tony','ding','pearl','yu'];
/* ---------------- the clues ----------------
   w who knows it; q the question word (its id); t the tags in order; x tags too many, the most useful first; a the answer;
   r what Mr Gu says, in two halves; s who or what it is about, k what is missing (the pictures on the card); p, l the picture and word on its back */
const F=[
 {w:'tony',q:'when',t:['when','does','he','come'],x:['who','is','do','comes'],a:'Every day at twelve.',r:['Find out when','he comes.'],s:'boy',k:'when',p:'c12',l:'twelve'},
 {w:'tony',q:'who',t:['who','is','he'],x:['where','does','sit','do'],a:"He's a station boy, miss.",r:['Find out who','he is.'],s:'boy',k:'who',p:'boy',l:'a boy'},
 {w:'tony',q:'where',t:['where','does','he','sit'],x:['who','is','do','sits'],a:'On the bench, by the clock.',r:['Find out where','he sits.'],s:'boy',k:'where',p:'bench',l:'the bench'},
 {w:'tony',q:'how',t:['how old','is','he'],x:['where','does','sit','do'],a:"Ten, I think. He's small.",r:['Find out how old','he is.'],s:'boy',k:'old',p:'n10',l:'ten'},
 {w:'tony',q:'what',t:['what','does','he','have'],x:['who','is','do','has'],a:'A grey cap and a small box.',r:['Find out what','he has.'],s:'boy',k:'what',p:'cap',l:'grey cap'},
 {w:'tony',q:'when',t:['when','does','the train','leave'],x:['where','is','do','leaves'],a:"Ten past twelve. Don't be late!",r:['Find out when','the train leaves.'],s:'train',k:'when',p:'c1210',l:'12:10'},
 {w:'ding',q:'which',t:['which boy','is','it'],x:['who','does','he','are'],a:'The small one with the grey cap.',r:['Find out which boy','it is.'],s:'boys',k:'which',p:'boy',l:'the small one',ok:['which boy is he']},
 {w:'ding',q:'what',t:['what','do','the boys','sell'],x:['does','where','are','sells'],a:'Newspapers. My newspapers!',r:['Find out what','the boys sell.'],s:'boys',k:'what',p:'news',l:'papers'},
 {w:'ding',q:'where',t:['where','does','he','go'],x:['when','do','is','goes'],a:'To the Sun, every evening.',r:['Find out where','he goes.'],s:'boy',k:'where',p:'sun',l:'the Sun'},
 {w:'ding',q:'when',t:['when','does','he','go'],x:['where','do','is','goes'],a:'After my last newspaper.',r:['Find out when','he goes.'],s:'boy',k:'when',p:'moon',l:'late'},
 {w:'ding',q:'how',t:['how','does','he','get home'],x:['when','is','do','gets home'],a:'On the tram. He never pays!',r:['Find out how','he gets home.'],s:'boy',k:'how',p:'tram',l:'by tram'},
 {w:'pearl',q:'where',t:['where','is','the ice rink'],x:['when','does','open','are'],a:'On the fifth floor. Going up!',r:['Find out where','the ice rink is.'],s:'rink',k:'where',p:'n5',l:'floor 5'},
 {w:'pearl',q:'what',t:['what','does','he','like'],x:['who','is','do','likes'],a:'Ice skating! He watches all day.',r:['Find out what','he likes.'],s:'boy',k:'what',p:'skate',l:'skating'},
 {w:'pearl',q:'why',t:['why','does','he','come'],x:['when','is','do','comes'],a:'Because he loves the music.',r:['Find out why','he comes.'],s:'boy',k:'why',p:'music',l:'music'},
 {w:'pearl',q:'when',t:['when','does','he','come'],x:['why','do','is','comes'],a:'At six. The band plays then.',r:['Find out when','he comes.'],s:'boy',k:'when',p:'c6',l:'at six'},
 {w:'pearl',q:'which',t:['which floor','does','he','like'],x:['what','do','is','likes'],a:'The fifth. The ice rink is there.',r:['Find out which floor','he likes.'],s:'boy',k:'which',p:'n5',l:'floor 5'},
 {w:'yu',q:'who',t:['who','does','he','help'],x:['why','is','do','helps'],a:'Miss Bai. He carries her flowers.',r:['Find out who','he helps.'],s:'boy',k:'who',p:'bai',l:'Miss Bai'},
 {w:'yu',q:'what',t:['what','does','he','buy'],x:['who','is','do','buys'],a:'One white flower. Only one, dear.',r:['Find out what','he buys.'],s:'boy',k:'what',p:'rose',l:'a flower'},
 {w:'yu',q:'why',t:['why','does','he','run'],x:['where','is','do','runs'],a:"Because he's always late, dear.",r:['Find out why','he runs.'],s:'boy',k:'why',p:'run',l:'late'},
 {w:'yu',q:'where',t:['where','does','he','stand'],x:['who','is','do','stands'],a:'By the door. He likes the band.',r:['Find out where','he stands.'],s:'boy',k:'where',p:'door',l:'the door'},
 {w:'yu',q:'who',t:['who','is','he','with'],x:['where','does','do','are'],a:"Nobody, dear. He's always alone.",r:['Find out who','he is with.'],s:'boy',k:'who',p:'alone',l:'alone'}];
/* true answers to other questions she can build from the tags */
const ALSO={tony:{'what is he':"He's a station boy, miss.",'what does he do':"He's a station boy, miss.",'where does the train leave':'Right here, miss. Look!','where is the train':'Right here, miss. Look!'},
 ding:{'who is he':"He's one of my boys.",'what is he':"He's one of my boys.",'who is it':'A boy! But which one?','what is it':'A boy! But which one?','where are the boys':'Everywhere! Look around.','when does he get home':'After my last newspaper.'},
 pearl:{'who is he':'Just a boy. He is very sweet.','what is he':'Just a boy. He is very sweet.','when does the ice rink open':'At ten, every morning.'},
 yu:{'who is he':'A good boy, dear.','what is he':'A good boy, dear.'}};
const qOf=f=>f.t.join(' '),WH=['when','who','where','how','what','which','why'];
ORDER.forEach(w=>{const T=WIT[w].T={};Object.keys(ALSO[w]).forEach(k=>T[k]=ALSO[w][k]);F.forEach(f=>{if(f.w===w)T[qOf(f)]=f.a;});});
/* the grammar of a question: which verbs take which question words, who takes "does" and who takes "do" */
const ADJ={come:'when why how',sit:'where when why',go:'where when why how','get home':'how when why',leave:'when why',help:'why when',buy:'when why',run:'where when why',stand:'where when why',like:'why',sell:'where when why',have:'',open:'when why'},
 OBJ={have:'what',like:'what who',help:'who',buy:'what',sell:'what',do:'what'},ALONE=/^(come|sit|go|get home|leave|help|run|stand|open)$/,
 ONE=/^(he|it|the train|the ice rink)$/,MANY=/^(the boys)$/;
function judge(ws,f){const s=ws.join(' ');if(s===qOf(f)||(f.ok||[]).indexOf(s)>=0)return {r:'right',a:f.a};
 const W=WIT[f.w];if(W.T[s])return {r:'other',a:W.T[s]};
 const agree=(x,y)=>x==='does'||x==='is'?ONE.test(y):(x==='do'||x==='are')&&MANY.test(y),has=(o,v,w)=>(' '+(o[v]||'')+' ').indexOf(' '+w+' ')>=0;
 if(ws.length===4&&/^do/.test(ws[1])&&agree(ws[1],ws[2])&&(has(ADJ,ws[3],ws[0])||has(OBJ,ws[3],ws[0])))return {r:'other',a:W.idk};
 if(ws.length===3&&/^do/.test(ws[0])&&agree(ws[0],ws[1])&&ALONE.test(ws[2]))return {r:'other',a:W.yes};
 if(ws.length===3&&/^(where|how|who|what|how old)$/.test(ws[0])&&/^(is|are)$/.test(ws[1])&&agree(ws[1],ws[2]))return {r:'other',a:W.idk};
 return {r:'wrong'};}
const VOICED={};F.forEach(f=>VOICED[qOf(f)]=1);['where is the train','where are the boys','when does the ice rink open'].forEach(k=>VOICED[k]=1); /* the other odd ones are only written */
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1),END='Well done! What a detective!';
/* a line in one or two rows that fit beside a head */
const rows=(c,s,w)=>{if(textW(c,s,14)<=w)return [{s}];const a=s.split(' ');let best=null;for(let i=1;i<a.length;i++){const p=a.slice(0,i).join(' '),q=a.slice(i).join(' '),m=Math.max(textW(c,p,14),textW(c,q,14));if(!best||m<best.m)best={m,l:[{s:p},{s:q}]};}return best.l;};

MiniGames.titles.witness='Ask the Witness';
MiniGames.register('witness',function(){
 const g={view:{minH:288},cfg:{warm:2,rush:3},rulebook:true,controls:'tap',clock:[0,28,23,20],minWords:4,maxWords:7,title:'ASK THE WITNESS',capX:374,outro:true,voice:'shtony',
  card:{host:'Tony',who:'shtony',goal:'Put the tags in order. Ask a good question!'}};
 g.makeWords=function(list,ctx,opts){const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.cfg={warm:2,rush:[0,3,3,4][lv]};
  const use=lv<2?WH.slice(0,5):WH,ws=S.take(list,ctx,{only:w=>use.indexOf(w.id)>=0,n:7,month:6});ws.sort((a,b)=>WH.indexOf(a.id)-WH.indexOf(b.id));return ws;};
 g.init=function(rt){this.rt=rt;this.far={rt};this.nearB={rt};
  S.preload(['far','near','train','case','bench','board'].map(n=>JW+n+'.png').concat([A+'june-prop-bench.png',A+'june-prop-news.png',A+'rose-white.png',C+'char-shgu-walk.png',C+'char-shgu-talk.png',C+'char-shsix-walk.png',C+'char-shboy1-walk.png',C+'char-shbai-walk.png'],
   ...ORDER.map(w=>[C+'char-'+WIT[w].v+'-walk.png',C+'char-'+WIT[w].v+'-talk.png',A+WIT[w].prop+'.png'])));
  this.ph='gap';this.w=0.6;this.tags=[];this.rail=[];this.held=null;this.f=null;this.wit=null;this.got=0;this.met={};this.seen={};this.used={};this.wx=760;this.wgo=null;this.pins=[];this.fly=null;this.flip=0;
  this.tr={x:760,ph:'off',v:0};this.steam=[];this.puff=0;this.shakeT=0;this.shakeC=0;this.glow=0;this.fin=new S.Finger(this);this.act=0;this.want=null;this.tries=0;this.talk=null;this.rowT=0;this.trains=0;this.nod=0;this.lampT=0;this.onView(rt.vw);};
 g.begin=function(){this.ph='gap';this.w=0.5;};

 /* ---------- where things are ---------- */
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),ex=Math.max(0,fl-288),big=this.big=fl>430,t=v.top;this.sy=S.shift(this.rt,70);this.T=Math.round(172+ex*0.78);this.k=big?4:3;
  this.py=Math.max(46+t,this.T-60*this.k+4);this.px=big?338:345;const T=this.T,cz=this.cz=big?1.35:fl>330?1.15:1;this.cd={x:big?150:176-(cz-1)*70,y:T-4-84*cz};
  this.bz=big?1.3:1;this.bd={x:634-172*this.bz,y:T-2-84*this.bz};this.askB={x:538,y:T+5,w:96,h:50};this.fz=big?20:18;this.place(true);};
 g.tw=function(t,cp){return Math.max(46,textW(this.rt.c,cp?cap(t.s):t.s,this.tz||this.fz)+(this.pad||28));};
 g.TH=40;
 /* the loose tags lie in one row on the bench, in the order they were dealt; the ones on the case close up */
 g.place=function(now){const n=this.tags.length;if(!n)return;const full=616;let gap=9;for(const [z,p] of [[this.fz,28],[17,26],[16,24],[15,22],[14,20]]){this.tz=z;this.pad=p;const w=this.tags.reduce((a,t)=>a+this.tw(t),0);gap=Math.min(16,(full-w)/Math.max(1,n-1));if(gap>=8)break;}
  let w=this.tags.reduce((a,t)=>a+this.tw(t),0)+gap*(n-1),x=320-w/2;const y0=this.T+64,hy=Math.round(y0+Math.max(2,(this.fl-y0-this.TH)/2-1));
  for(const t of this.tags){t.hw=this.tw(t);t.hx=Math.round(x);t.hy=hy+(t.i%2?2:-1);x+=t.hw+gap;}
  x=44;const gp=this.held?this.held.t.hw+5:30;this.rail.forEach((t,i)=>{if(this.gapAt===i)x+=gp;t.w=this.tw(t,i===0);t.tx=Math.round(x);t.ty=this.T+11;x+=t.w+5;});this.railEnd=x;
  for(const t of this.tags)if(this.rail.indexOf(t)<0){t.w=t.hw;t.tx=t.hx;t.ty=t.hy;}
  if(now)for(const t of this.tags){t.x=t.tx;t.y=t.ty;}};

 /* ---------- a question ---------- */
 g.choose=function(q){const rt=this.rt,open=w=>F.filter(f=>f.q===q&&(!w||f.w===w)&&!this.used[qOf(f)+f.w]);if(!open().length)F.forEach(f=>{if(f.q===q)delete this.used[qOf(f)+f.w];});
  if(this.wit&&!this.leave&&this.got<2){const l=open(this.wit);if(l.length)return pick(l);}
  const nx=(rt.dir.q[0]||{}).word,l=open().filter(f=>f.w!==this.wit),c=l.length?l:open();let best=-1,out=null;
  for(const f of shuffle(c.slice())){const s=(this.wit||f.w!=='tony'?0:9)+(nx&&F.some(o=>o.w===f.w&&o.q===nx.id&&o!==f)?2:0)-(this.met[f.w]||0)*3;if(!out||s>best){best=s;out=f;}}return out;};
 g.turnOn=function(){const rt=this.rt,t=rt.nextTurn();if(!t){this.finish();return;}
  const f=this.f=this.choose(t.word.id);this.used[qOf(f)+f.w]=1;this.tries=0;this.talk=null;this.rail=[];this.tags=[];this.show=0;this.want=null;this.act=0;this.flip=0;this.cardOn=0;this.whist=false;this.useless=false;
  if(f.w!==this.wit||this.leave){this.wit=f.w;this.got=0;this.leave=false;this.met[f.w]=(this.met[f.w]||0)+1;this.wx=740;this.wgo='in';this.newTrain();this.ph='enter';}else this.request();};
 g.newTrain=function(){this.tr={x:690,ph:'in',v:0};this.trains++;this.rowT=0.9;Sound.tone(740,0.5,'sine',0.035);Sound.tone(880,0.6,'sine',0.03,null,0.12);};
 g.hello=function(){const W=WIT[this.wit];if(this.seen[this.wit]){this.request();return;}this.seen[this.wit]=1;this.say('w',W.hi);this.then=()=>this.request();this.ph='talk';this.w=0.1;};
 g.request=function(){const rt=this.rt,f=this.f,lv=rt.turn.demo?1:this.level,n=[0,2,3,4][lv]+(f.t.length<4&&lv<3?1:0);this.got++;this.ph='build';this.cardOn=0.01;
  this.tags=shuffle(f.t.concat(f.x.slice(0,n))).map((s,i)=>({s,i,x:320,y:this.fl+30+i*8,late:0.15+i*0.07,ok:0,bad:0}));this.place();this.talk={by:'gu',l:f.r,ask:1};this.nod=0.3;S.speak(rt,[[GU,f.r.join(' ')]],rt.turn.slow||rt.dir.slow);};
 g.say=function(by,s){this.talk={by,s};this.nod=0.3;S.speak(this.rt,[[by==='gu'?GU:WIT[this.wit].v,s]]);};
 g.live=function(){const rt=this.rt,t=rt.turn;return this.ph==='build'&&!!t&&!t.done&&!(rt.lockT>0);};
 g.wait=function(ph,w,then){this.ph=ph;this.w=w;this.then=then;};
 g.onHear=function(){const f=this.f;if(!f||this.ph!=='build')return;this.talk={by:'gu',l:f.r,ask:1};this.nod=0.3;S.speak(this.rt,[[GU,f.r.join(' ')]],this.rt.dir.slow);};
 /* the hint puts the next right tag on the case for her */
 g.onHint=function(){if(!this.live())return;this.rt.hint();const f=this.f;let i=0;while(this.rail[i]&&this.rail[i].s===f.t[i])i++;this.keep(i);const t=this.tags.find(o=>this.rail.indexOf(o)<0&&o.s===f.t[i]);if(t){this.rail.push(t);t.ok=1;Sound.place();}this.show=2;this.place();};
 g.keep=function(n){this.rail.slice(n).forEach(t=>{t.ok=0;});this.rail=this.rail.slice(0,n);this.rail.forEach(t=>{t.ok=1;});this.place();};
 g.right=function(){return this.f.t.every((s,i)=>this.rail[i]&&this.rail[i].s===s)&&this.rail.length===this.f.t.length;};

 /* ---------- Ask ---------- */
 g.ask=function(){const rt=this.rt;if(!this.live())return;if(this.rail.length<3){this.askNo=0.4;Sound.pop();return;}
  const ws=this.rail.map(t=>t.s),v=judge(ws,this.f),s=ws.join(' '),b=this.askB;this.want=null;
  if(v.r==='wrong'){this.wrong();return;}
  this.asking=1;this.talk=null;if(VOICED[s])S.speak(rt,[[HER,cap(s)+'?']]);else{Sound.pick();rt.talkT=0.5;}
  this.wait('ask',0.15,()=>{this.asking=0;if(v.r==='right')this.gotIt(v.a);else this.other(v.a);});};
 g.wrong=function(){const rt=this.rt,f=this.f;if(!rt.turn.missed)rt.markMiss();this.tries++;if(this.tries>1)this.show=2;this.shakeT=0.7;this.rail.forEach((t,i)=>{t.bad=t.s!==f.t[i]?1:0;});const b0=this.rail.find(t=>t.bad);rt.fxWrong(b0?b0.tx+b0.w/2:this.railEnd,this.T+22);
  this.say('w',WIT[this.wit].sorry);this.wait('sorry',0.7,()=>{let i=0;while(this.rail[i]&&this.rail[i].s===f.t[i])i++;this.tags.forEach(t=>{t.bad=0;});this.keep(i);this.talk={by:'gu',l:f.r,ask:1};this.ph='build';this.act=0;});};
 /* a good question about something else: a true answer, and the card still wants to know */
 g.other=function(a){const rt=this.rt;rt.slip();this.useless=true;Sound.tone(420,0.12,'triangle',0.06);Sound.tone(330,0.16,'triangle',0.05,null,0.1);this.say('w',a);
  this.wait('talk',0.8,()=>{this.shakeC=0.8;S.toast(this,"True! But that's not our clue.",2);this.keep(0);this.rail.forEach(t=>t.ok=0);this.tags.forEach(t=>{t.ok=0;});this.talk={by:'gu',l:this.f.r,ask:1};S.speak(rt,[[GU,this.f.r.join(' ')]]);this.ph='build';this.act=0;});};
 g.gotIt=function(a){const rt=this.rt,t=rt.turn,b=this.askB;rt.fxRight(b.x+b.w/2,b.y);if(t.special)rt.fxHearts(b.x+b.w/2,b.y-10);this.rail.forEach(o=>{o.ok=1;});rt.endTurn();this.say('w',a);this.flip=0.01;P.bell();
  this.wait('talk',0.35,()=>{this.fly={f:this.f,t:0};Sound.pick();this.cardOn=0;this.talk=null;this.wait('fly',0.15,()=>this.after());});};
 g.after=function(){const last=this.rt.noMore||(!this.rt.dir.q.length&&this.rt.dir.finale);if(this.got>=2&&!last){this.leave=true;this.wgo='out';this.goTrain();}this.tags=[];this.rail=[];this.wait('gap',0.25,()=>this.turnOn());};
 g.goTrain=function(){if(this.tr.ph==='in'||this.tr.ph==='stay'){this.tr.ph='out';this.tr.v=20;}};
 g.onTimeUp=function(turn){const rt=this.rt,f=this.f;this.held=null;this.gapAt=null;this.want=null;this.rail=[];const free=this.tags.slice();f.t.forEach(s=>{const i=free.findIndex(o=>o.s===s);if(i>=0){const o=free.splice(i,1)[0];o.ok=1;this.rail.push(o);}});this.place();rt.endTurn(turn);
  this.talk={by:'w',s:WIT[this.wit].bye};this.nod=0.3;this.goTrain();this.leave=true;S.speak(rt,[[WIT[this.wit].v,WIT[this.wit].bye]]);this.wait('talk',0.1,()=>{this.wgo='out';this.talk=null;this.asking=1;S.speak(rt,[[HER,cap(qOf(f))+'?']],true);this.wait('talk',1,()=>{this.asking=0;this.cardOn=0;this.tags=[];this.rail=[];this.wait('gap',0.2,()=>this.turnOn());});});};
 g.finish=function(){if(this.over)return;this.over=true;this.f=null;this.cardOn=0;this.glow=1;this.tags=['good','questions'].map((s,i)=>({s,i,x:320,y:this.fl+20,late:0.2+i*0.25,ok:1,bad:0}));this.rail=this.tags.slice();this.place();this.say('gu',END);Sound.tone(740,0.7,'sine',0.05);Sound.tone(988,0.9,'sine',0.045,null,0.15);
  this.pins.forEach((p,i)=>{const q=this.pinAt(i);this.rt.fxHearts(q.x+16,q.y+6);});this.goTrain();this.wait('talk',0.8,()=>this.rt.endRound());};

 /* ---------- her fingers ---------- */
 g.tagAt=function(x,y){for(let i=this.tags.length-1;i>=0;i--){const t=this.tags[i];if(!(t.late>0)&&x>=t.x-4&&x<=t.x+t.w+4&&y>=t.y-6&&y<=t.y+this.TH+7)return t;}return null;};
 g.onCase=function(y){return y>this.T-34&&y<this.T+62;};
 g.idx=function(x){let i=0;const l=this.rail.filter(t=>!this.held||t!==this.held.t);while(i<l.length&&x>l[i].tx+l[i].w/2)i++;return i;};
 g.toggle=function(t){const i=this.rail.indexOf(t);t.ok=0;if(i>=0)this.rail.splice(i,1);else{if(this.rail.length>=6){S.toast(this,'That is too long!',1.2);return;}this.rail.push(t);}this.show=0;Sound.place();this.place();};
 g.onDown=function(x,y){if(!this.live())return false;if(P.inBox(this.askB,x,y,5)){this.askD=0.15;this.ask();return true;}const t=this.tagAt(x,y);if(!t)return false;this.held={t,x,y,sx:x,sy:y,dx:t.x-x,dy:t.y-y,was:this.rail.indexOf(t)};Sound.pop();return true;};
 g.onMove=function(x,y){const h=this.held;if(!h)return;h.x=x;h.y=y;if(!h.far&&Math.hypot(x-h.sx,y-h.sy)>10){h.far=true;if(h.was>=0){this.rail.splice(h.was,1);}}
  if(h.far){const g0=this.gapAt;this.gapAt=this.onCase(y)?this.idx(x):null;if(g0!==this.gapAt)this.place();}};
 g.onUp=function(x,y,cancel){const h=this.held;this.held=null;const at=this.gapAt;this.gapAt=null;if(!h)return;const t=h.t;if(!h.far){if(!cancel)this.toggle(t);return;}
  t.x=x+h.dx;t.y=y+h.dy-S.holdY();t.ok=0;if(!cancel&&at!=null&&this.rail.length<6){this.rail.splice(at,0,t);this.show=0;Sound.place();}else Sound.pop();this.place();};
 g.targets=function(){if(!this.live())return [];const o=this.tags.map(t=>({id:'t'+t.i,x:t.tx,y:t.ty,w:t.w,h:this.TH}));if(this.rail.length>=3)o.push(Object.assign({id:'ask'},this.askB));return o;};
 g.pick=function(id){if(!this.live())return;if(id==='ask'){this.ask();return;}const t=this.tags.find(o=>'t'+o.i===id);if(t)this.toggle(t);};

 /* ---------- the clockwork ---------- */
 g.left=function(){const l=S.left(this.rt);return l==null?1:l;};
 g.update=function(dt){const rt=this.rt,sp=Math.max(0.9,rt.speed());S.toastStep(this,dt);for(const k of['nod','shakeT','shakeC','askD','askNo','rowT'])if(this[k]>0)this[k]-=dt;this.lampT+=dt;
  if(this.cardOn>0&&this.cardOn<1)this.cardOn=Math.min(1,this.cardOn+dt*4);if(this.flip>0&&this.flip<1)this.flip=Math.min(1,this.flip+dt*3.2);
  for(const t of this.tags){if(t.late>0){t.late-=dt;continue;}if(this.held&&this.held.t===t&&this.held.far)continue;const e=1-Math.pow(0.0002,dt);t.x+=(t.tx-t.x)*e;t.y+=(t.ty-t.y)*e;}
  /* the witness walks in and out */
  if(this.wgo==='in'){this.wx=Math.max(this.px,this.wx-dt*430);if(this.wx<=this.px)this.wgo=null;}else if(this.wgo==='out'){this.wx+=dt*330;if(this.wx>780)this.wgo=null;}
  /* the train: rolls in, waits, leaves; its steam says how much time is left */
  const T=this.tr,lf=this.ph==='build'&&rt.turn&&!rt.turn.demo?this.left():1;if(T.ph==='in'){const d=T.x-178;T.x-=Math.max(14,d*2.1)*dt;if(T.x<=178.5){T.x=178;T.ph='stay';}}else if(T.ph==='out'){T.v=Math.min(520,T.v+dt*230);T.x-=T.v*dt;if(T.x<-1100)T.ph='off';}
  this.puff-=dt;if(this.puff<=0&&T.ph!=='off'){this.puff=T.ph==='stay'?(lf<0.25?0.1:lf<0.5?0.22:0.5):0.16;this.steam.push({x:T.x+29,y:104,vx:T.ph==='in'?10:T.ph==='out'?-6:L.rnd(-4,12),r:3+Math.random()*2,t:0,d:1.8+Math.random()*0.8});
   if(T.ph!=='in'&&Math.random()<(lf<0.4?0.8:0.3))this.steam.push({x:T.x+24+Math.random()*30,y:190,vx:L.rnd(-26,20),r:3,t:0,d:1.1,low:1});}
  for(const p of this.steam){p.t+=dt;p.x+=p.vx*dt;p.y-=(p.low?7:26)*dt;p.r+=(p.low?7:6)*dt;}this.steam=this.steam.filter(p=>p.t<p.d);
  if(lf<0.25&&!this.whist&&this.ph==='build'){this.whist=true;Sound.tone(880,0.22,'sine',0.05);Sound.tone(880,0.5,'sine',0.05,null,0.3);}
  if(this.fly){const y=this.fly;y.t+=dt;if(y.t>=0.6){this.pins.push(y.f);this.fly=null;this.pinT=0.5;Sound.place();}}if(this.pinT>0)this.pinT-=dt;
  /* while people walk and talk, the clock of the question stands still */
  if(/^(enter|talk|ask|sorry|fly)$/.test(this.ph)&&rt.turn&&!rt.turn.done&&!(rt.talkT>0.05))rt.talkT=0.05;
  if(this.ph==='enter'){if(this.wx<=this.px+4)this.hello();}
  else if(this.ph==='gap'){this.w-=dt*sp;if(this.w<=0){const f=this.then;this.then=null;if(f)f();else this.turnOn();}}
  else if(this.ph==='talk'||this.ph==='ask'||this.ph==='sorry'||this.ph==='fly'){if(!(rt.talkT>0.06)&&!this.fly){this.w-=dt*sp;if(this.w<=0){const f=this.then;this.then=null;f&&f();}}}
  else if(this.ph==='build'&&this.talk&&this.talk.by==='w'&&!(rt.talkT>0))this.talk={by:'gu',l:this.f.r,ask:1};
  this.auto(dt);this.fin.step(dt);};
 /* self-play: builds a row of tags with the same taps she would use, then presses Ask */
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(f.busy()||rt.talkT>0||!this.live()||this.tags.some(t=>t.late>0))return;
  const demo=!!rt.turn.demo;this.act+=dt;if(this.act<(demo?0.35:0.16))return;this.act=0;
  if(!this.want){const bad=!!(rt.auto&&rt.err&&!demo&&Math.random()<rt.err),t=this.f.t;this.want=!bad?t.slice():t.length>3?[t[0],t[2],t[1],t[3]]:[t[0],t[2],t[1]];}
  const go=(x,y)=>{f.x=f.x||320;f.go([[x,y,0.08]],null,demo?420:760);},w=this.want;let i=0;while(i<w.length&&this.rail[i]&&this.rail[i].s===w[i])i++;
  if(this.rail.length>i){const t=this.rail[this.rail.length-1];go(t.tx+t.w/2,t.ty+20);return;}
  if(i<w.length){const t=this.tags.find(o=>o.s===w[i]&&this.rail.indexOf(o)<0);if(!t){this.want=null;return;}const x=t.tx+t.w/2,y=t.ty+20;if(demo&&i===0){f.x=x;f.y=y+16;f.go([[x,y,0.25],[90,this.T+38,0.2]],null,300);}else go(x,y);return;}
  const b=this.askB;go(b.x+b.w/2,b.y+b.h/2);};

 /* ---------- the small pictures on the cards, about 48 x 40 round (x, y) ---------- */
 const art=(c,m,x,y,z,pal)=>m.forEach((r,j)=>{for(let i=0;i<r.length;i++){const k=pal[r[i]];if(k)R(c,x+i*z,y+j*z,z,z,k);}});
 let fat=0; /* on a card drawn bigger the rows overlap a little, so no seams show */
 const disc=(c,x,y,r,f)=>{c.fillStyle=f;for(let j=-r;j<r;j++){const w=Math.round(Math.sqrt(r*r-(j+0.5)*(j+0.5)));c.fillRect(x-w,y+j,w*2,j<r-1?1+fat:1);}};
 const head=(c,who,x,y,z,dark)=>{const im=pic(C+'char-'+who+'-walk.png');if(!im)return;const young=/six|boy/.test(who),sy=young?13:2;c.imageSmoothingEnabled=false;
  if(dark){const q=g.sil=g.sil||{};let cv=q[who];if(!cv){cv=q[who]=document.createElement('canvas');cv.width=32;cv.height=27;const d=cv.getContext('2d');d.drawImage(im,8,sy,32,27,0,0,32,27);d.globalCompositeOperation='source-in';d.fillStyle='#4a5568';d.fillRect(0,0,32,27);}c.drawImage(cv,0,0,32,27,x-16*z,y-14*z,32*z,27*z);return;}
  c.drawImage(im,8,sy,32,27,Math.round(x-16*z),Math.round(y-14*z),32*z,27*z);};
 const capOn=(c,x,y,z)=>{const r=(a,b,w,h,f)=>R(c,x+a*z,y+b*z,w*z,h*z,f);r(-9,-7,18,8,INK);r(-7,-9,14,3,INK);r(-8,-6,16,6,'#7d8790');r(-6,-8,12,3,'#97a1a9');r(-5,-8,5,1,'#c3cbd1');r(-1,-10,3,2,INK);r(0,-9,1,1,'#97a1a9');r(-11,0,17,3,INK);r(-10,0,15,2,'#59626b');};
 const clock=(c,x,y,r,h,m)=>{disc(c,x,y,r,INK);disc(c,x,y,r-1,'#c0861a');disc(c,x-1,y-1,r-2,'#e8bc42');disc(c,x,y,r-4,INK);disc(c,x,y,r-5,'#fdf8ec');for(let i=0;i<12;i++){const a=i*Math.PI/6,q=r-7;R(c,Math.round(x+Math.sin(a)*q)-1,Math.round(y-Math.cos(a)*q)-1,2,2,i%3?'#b7a98f':INK);}
  if(h!=null){const hand=(a,l,w,f)=>{for(let k=0;k<l;k++)R(c,Math.round(x+Math.sin(a)*k-w/2),Math.round(y-Math.cos(a)*k-w/2),w,w,f);};hand((h%12+m/60)*Math.PI/6,r*0.42,3,INK);hand(m*Math.PI/30,r*0.66,2,RED);R(c,x-1,y-1,3,3,INK);}};
 const num=(c,s,x,y)=>{panel(c,x-19,y-18,38,36,'#fff',{flat:1,foot:'#d8d2c2'});text(c,s,x,y-1,32,RED,'center','J');};
 const SK=['..##......','.#ww#.....','.#ww#.....','.#www##...','.#wwwww##.','.#wwwwwww#','.#########','..#....#..','.########.','##ssssss##'],NOTE=['...######','...#rrrr#','...#rrrr#','...##..##','...#....#','.###..###','#rr#.#rr#','#rr#.#rr#','.##...##.'];
 const PICS={
  c12:(c,x,y)=>clock(c,x,y,20,12,0),c1210:(c,x,y)=>clock(c,x,y,20,12,10),c6:(c,x,y)=>clock(c,x,y,20,6,0),
  boy:(c,x,y)=>{head(c,'shsix',x,y+3,1.5);capOn(c,x+1,y-7,1.5);},
  bench:(c,x,y)=>{const im=pic(A+'june-prop-bench.png');if(im)c.drawImage(im,x-32,y-20);},
  n10:(c,x,y)=>num(c,'10',x,y),n5:(c,x,y)=>num(c,'5',x,y),cap:(c,x,y)=>capOn(c,x+3,y+8,2),
  news:(c,x,y)=>{const im=pic(A+'june-prop-news.png');if(im)c.drawImage(im,x-27,y-22,54,45);},
  sun:(c,x,y)=>{for(let i=0;i<8;i++){const a=i*Math.PI/4;for(let k=13;k<20;k++)R(c,Math.round(x+Math.cos(a)*k)-2,Math.round(y+Math.sin(a)*k)-2,4,4,k>17?INK:'#e0541f');}disc(c,x,y,13,INK);disc(c,x,y,12,'#f2a11f');disc(c,x-2,y-2,9,'#ffd43b');R(c,x-6,y-7,4,3,'#fff6c8');},
  moon:(c,x,y)=>{disc(c,x,y,19,INK);disc(c,x,y,18,'#233452');disc(c,x-1,y,11,'#ffe08a');disc(c,x+4,y-3,10,'#233452');for(const [a,b] of[[9,-9],[12,4],[-11,-9],[3,11]])R(c,x+a,y+b,2,2,'#fff');},
  tram:(c,x,y)=>{const r=(a,b,w,h,f)=>R(c,x+a,y+b,w,h,f);r(-3,-20,2,6,INK);r(-9,-20,14,2,INK);r(-22,-14,44,30,INK);r(-21,-13,42,4,'#8c8f92');r(-21,-9,42,12,'#f3ecd8');for(let i=0;i<4;i++){r(-19+i*10,-7,8,8,INK);r(-18+i*10,-6,6,6,'#85aacc');r(-18+i*10,-6,3,2,'#dcebf5');}r(-21,3,42,10,'#2e6b45');r(-21,3,42,1,'#67bb92');r(-14,6,28,1,'#e8bc42');disc(c,x-12,y+16,5,INK);disc(c,x+12,y+16,5,INK);disc(c,x-12,y+16,3,'#8c8f92');disc(c,x+12,y+16,3,'#8c8f92');},
  skate:(c,x,y)=>art(c,SK,x-20,y-20,4,{'#':INK,w:'#f3f5f6',s:'#8fb7c9'}),music:(c,x,y)=>art(c,NOTE,x-18,y-18,4,{'#':INK,r:'#ce2e32'}),
  bai:(c,x,y)=>head(c,'shbai',x,y+1,1.5),rose:(c,x,y)=>{const im=pic(A+'rose-white.png');if(im)S.cover(c,im,x-24,y-24,48,48);},
  run:(c,x,y)=>{clock(c,x+5,y,16,9,50);for(let i=0;i<3;i++)R(c,x-24+i*3,y-10+i*9,10,3,INK);},
  door:(c,x,y)=>{R(c,x-15,y-21,30,42,INK);R(c,x-14,y-20,28,41,'#61372c');R(c,x-11,y-17,22,38,INK);R(c,x-10,y-16,20,37,'#9e3b34');R(c,x-10,y-16,20,2,'#ea5c5b');R(c,x-7,y-12,14,12,'#ffe08a');R(c,x-1,y-12,2,12,INK);R(c,x-7,y+4,14,12,'#7d2a26');R(c,x+5,y+4,3,3,GOLD);},
  alone:(c,x,y)=>{c.globalAlpha=0.35;head(c,'shboy1',x-15,y+2,1,1);head(c,'shboy1',x+16,y+2,1,1);c.globalAlpha=1;PICS.boy(c,x,y);}};
 const Q=(c,x,y,z)=>{for(const [a,b] of[[-2,0],[2,0],[0,-2],[0,2],[-1,-1],[1,1],[1,-1],[-1,1]])text(c,'?',x+a,y+b,z,INK,'center','J');text(c,'?',x,y,z,GOLD,'center','J');};
 /* what is missing: a clock with no hands, a dark face, a pin on a map */
 const KIND={when:(c,x,y)=>clock(c,x,y,20),who:(c,x,y)=>{disc(c,x,y,20,INK);disc(c,x,y,19,'#cfe1e2');head(c,'shtony',x,y+3,1.25,1);},
  where:(c,x,y)=>{R(c,x-22,y-8,44,26,INK);R(c,x-21,y-7,42,24,'#cfe3b8');R(c,x-21,y+2,42,4,'#f3ecd8');R(c,x-6,y-7,4,24,'#f3ecd8');R(c,x+8,y+8,13,9,'#85c1d6');R(c,x-19,y-5,9,5,'#e2c48f');disc(c,x+2,y-8,11,INK);disc(c,x+2,y-8,10,RED);disc(c,x-1,y-11,4,'#ea8a7f');for(let i=0;i<9;i++)R(c,x-5+i*0.8,y+1+i,14-i*1.6,1.2,RED);},
  what:(c,x,y)=>{R(c,x-20,y-12,40,30,INK);R(c,x-19,y-11,38,28,'#c99663');R(c,x-19,y-11,38,3,'#e3c08e');R(c,x-19,y+12,38,5,'#a8743f');R(c,x-3,y-11,6,28,'#ce2e32');R(c,x-19,y,38,5,'#ce2e32');R(c,x-9,y-18,8,7,INK);R(c,x+1,y-18,8,7,INK);R(c,x-8,y-17,6,5,'#ea5c5b');R(c,x+2,y-17,6,5,'#ea5c5b');},
  which:(c,x,y)=>{for(let i=0;i<3;i++){const a=x-22+i*15,b=y-(i===1?14:9);R(c,a,b,14,24,INK);R(c,a+1,b+1,12,22,i===1?'#ffe9a8':'#fdf8ec');text(c,String(i+1),a+7,b+12,18,i===1?RED:'#8f8375','center','J');}},
  how:(c,x,y)=>{R(c,x-21,y-14,16,28,INK);R(c,x-20,y-13,14,26,'#8a4a2a');R(c,x-20,y-13,14,4,'#c98550');R(c,x-21,y+10,22,8,INK);R(c,x-20,y+11,20,3,'#c98550');R(c,x+3,y-1,16,5,INK);R(c,x+13,y-7,4,17,INK);R(c,x+17,y-3,4,9,INK);R(c,x+4,y,14,3,GOLD);R(c,x+14,y-4,2,11,GOLD);},
  old:(c,x,y)=>{R(c,x-20,y,40,18,INK);R(c,x-19,y+1,38,16,'#ecb688');R(c,x-19,y+1,38,5,'#fff');for(let i=0;i<5;i++)R(c,x-17+i*8,y+5,4,4,'#fff');for(let i=0;i<3;i++){R(c,x-13+i*11,y-11,4,11,INK);R(c,x-12+i*11,y-10,2,10,['#ce2e32','#3d6895','#2f8f73'][i]);R(c,x-13+i*11,y-16,4,4,GOLD);}},
  why:(c,x,y)=>{for(const [a,b,r] of[[-10,-2,11],[2,-7,12],[12,1,10],[0,5,11]])disc(c,x+a,y+b,r+1,INK);for(const [a,b,r] of[[-10,-2,11],[2,-7,12],[12,1,10],[0,5,11]])disc(c,x+a,y+b,r-0,'#fff');disc(c,x-14,y+15,4,INK);disc(c,x-14,y+15,3,'#fff');}};
 const SUBJ={boy:(c,x,y)=>{head(c,'shsix',x,y+2,1);capOn(c,x+1,y-5,1);},boys:(c,x,y)=>{head(c,'shboy1',x-9,y+2,1);head(c,'shboy1',x+10,y+2,1);},
  train:(c,x,y)=>{const r=(a,b,w,h,f)=>R(c,x+a,y+b,w,h,f);r(-15,-6,24,13,INK);r(-14,-5,22,11,'#2e6b45');r(-14,-5,22,2,'#8fc4a4');r(5,-12,11,19,INK);r(6,-11,9,17,'#1f4a33');r(8,-8,5,5,'#85aacc');r(-13,-12,6,7,INK);r(-14,-13,8,2,GOLD);for(const a of[-10,-1,9]){disc(c,x+a,y+8,4,INK);disc(c,x+a,y+8,2,RED);}},
  rink:(c,x,y)=>art(c,SK,x-15,y-14,3,{'#':INK,w:'#f3f5f6',s:'#8fb7c9'})};
 /* one clue card, 80 x 84: flip 0 the question, 1 the answer */
 g.card1=function(c,f,x,y,z,flip,o){o=o||{};const sq=Math.max(0.05,Math.abs(1-2*flip)),back=flip>=0.5;c.save();fat=0.6;c.translate(x+40*z,y);c.scale(z*sq,z);c.translate(-40,0);
  if(!o.mini)P.shadow(c,40,84,36);panel(c,0,0,80,84,back?'#fff8e4':'#f4e6c4',{flat:1,foot:back?'#e2c48f':'#cdb88e'});
  if(!back){if(this.level>2&&!(this.rt.turn&&(this.rt.turn.demo||this.rt.turn.hint))){R(c,5,6,70,70,'#e6d4ab');Q(c,40,40,64);}else{R(c,4,5,72,31,'#b9cfc4');R(c,4,35,72,1,INK);SUBJ[f.s](c,40,20);KIND[f.k](c,40,59);Q(c,66,48,32);}}
  else{R(c,5,6,70,52,'#dcebe0');R(c,5,57,70,1,'#a9b9a8');PICS[f.p](c,40,32);if(!o.mini)text(c,f.l,40,69,textW(c,f.l,15)>72?11.5:15,INK,'center');else R(c,14,66,52,6,'#b7a98f');}
  fat=0;c.restore();};
 g.pinAt=function(i){const b=this.bd,z=this.bz,j=i%8,cl=j>3?7-j:j;return {x:b.x+(11+cl*39)*z,y:b.y+(9+Math.floor(j/4)*35)*z,s:0.4*z};};

 /* ---------- the picture ---------- */
 g.man=function(c,who,x,y,k,row,fr,talk){const v=C+'char-'+who,im=(talk&&!row&&pic(v+'-talk.png'))||pic(v+'-walk.png');if(!im)return;c.imageSmoothingEnabled=false;const t=talk&&!row&&pic(v+'-talk.png');c.drawImage(im,t?48*(2+Math.floor(this.rt.t*7)%2):(fr||0)*48,t?0:(row||0)*64,48,64,Math.round(x-24*k),Math.round(y),48*k,64*k);};
 /* a luggage tag: clipped corners, a hole with a red ring, a loose string */
 g.tag=function(c,t,x,y,first,o){o=o||{};const w=t.w,h=this.TH,s=first?cap(t.s):t.s,sh=t.bad&&this.shakeT>0?Math.round(Math.sin(this.shakeT*55)*3):0;x=Math.round(x+sh);y=Math.round(y);
  const shape=(a,b,ww,hh,k,f)=>{c.fillStyle=f;c.beginPath();c.moveTo(a+k,b);c.lineTo(a+ww-1,b);c.lineTo(a+ww,b+1);c.lineTo(a+ww,b+hh-1);c.lineTo(a+ww-1,b+hh);c.lineTo(a+k,b+hh);c.lineTo(a,b+hh-k);c.lineTo(a,b+k);c.closePath();c.fill();};
  if(!o.flat){c.globalAlpha=0.35;shape(x+1,y+(o.up?9:3),w,h,8,'#1a0c05');c.globalAlpha=1;}
  shape(x,y,w,h,8,o.lit?'#c9740c':t.bad?'#8c1f1a':t.ok?'#1f6b4c':INK);shape(x+1.5,y+1.5,w-3,h-3,7,t.bad?'#f0a898':t.ok?'#a9d8b0':'#d8bd84');shape(x+1.5,y+1.5,w-3,h-6,7,t.bad?'#ffd9cf':t.ok?'#dff5da':o.lit?'#fff3b8':'#fdf3d6');
  const hy=y+h/2-1;disc(c,x+10,hy,4,RED);disc(c,x+10,hy,2,'#3a2018');if(!o.flat){c.strokeStyle='#8a6a42';c.lineWidth=1.5;c.beginPath();c.moveTo(x+10,hy);c.quadraticCurveTo(x+3,hy-14,x+8+(t.i%3)*3,y-5);c.stroke();c.lineWidth=1;}
  const pl=this.pad-9;text(c,s,x+pl+(w-pl-5)/2-1,y+h/2-1,this.tz,INK,'center');};
 g.draw=function(c,t){const rt=this.rt,v=rt.vw,sy=this.sy,T=this.T,fl=this.fl,k=this.k,turn=rt.turn,f=this.f,l=-v.l,W=Math.ceil(v.W)+1;
  S.back(this.far,c,JW+'far.png',{y:70,low:24});
  /* the train and its steam, behind the wall and the columns */
  const tr=pic(JW+'train.png'),T0=this.tr;if(tr&&T0.ph!=='off'){const y=102-sy,x=Math.round(T0.x),fr=((Math.floor(-T0.x/11)%4)+4)%4;c.globalAlpha=0.3;R(c,x+6,204-sy,1000,3,'#1a1410');c.globalAlpha=1;for(let i=0;i<3;i++)c.drawImage(tr,960,0,256,104,x+238+i*256,y,256,104);c.drawImage(tr,fr*240,0,240,104,x,y,240,104);}
  for(const p of this.steam){const a=1-p.t/p.d,x=Math.round(p.x),y=Math.round(p.y-sy),r=Math.round(p.r);c.globalAlpha=Math.min(0.9,a*1.3);disc(c,x,y+1,r,'#c5cfcf');disc(c,x-1,y-1,Math.max(1,r-1),'#eef2ef');disc(c,x-Math.round(r*0.3),y-Math.round(r*0.35),Math.max(1,Math.round(r*0.5)),'#ffffff');}c.globalAlpha=1;
  S.back(this.nearB,c,JW+'near.png',{y:70,fill:'rgba(0,0,0,0)'});
  /* Mr Gu in his hatch */
  const guT=this.talk&&this.talk.by==='gu'&&rt.talkT>0;c.save();c.beginPath();c.rect(16,127-sy,102,70);c.clip();this.man(c,'shgu',67,126-sy-Math.round(L.hopY(guT?this.nod:0)),2,0,0,guT);c.restore();
  /* the departure board: the train at the platform is the one with the lamp */
  const DB=[['PEIPING','4:30','3'],['SUZHOU','2:15','2'],['WUXI','5:05','3'],['JIAXING','6:40','2']],HZ=['12:10','1:20','2:40','3:50'],n1=Math.max(0,this.trains-1);for(let i=0;i<3;i++){const r=i===1?['HANGZHOU',f&&f.s==='train'?'12:10':HZ[n1%4],'1']:DB[(n1+i)%4],y=109-sy+i*16,roll=this.rowT>0.15+i*0.2;
   if(roll){for(let j=0;j<17;j++)R(c,416+j*12,y-5+Math.floor((t*22+j*3)%4)*3,10,2,j%2?'#5f5f66':'#3a4557');}else{text(c,r[0],424,y,14,'#ffe08a','left','J');text(c,r[1],562,y,14,'#f3f5f6','right','J');text(c,'Track '+r[2],616,y,14,'#9cc0ae','right','J');}if(i===1)R(c,416,y-2,4,4,Math.sin(t*6)>0?'#ff7a5a':'#7a2a20');}
  /* a lamp swinging from the girder */
  {const a=Math.sin(this.lampT*1.3)*0.07,x0=248,y0=69-sy;c.save();c.translate(x0,y0);c.rotate(a);R(c,-1,0,2,16,INK);R(c,-8,16,16,4,INK);R(c,-7,17,14,2,'#2e6b45');R(c,-6,20,12,11,INK);R(c,-5,20,10,10,'#ffe08a');R(c,-3,21,3,7,'#fff8d6');R(c,-8,30,16,3,INK);c.globalAlpha=0.13;disc(c,0,26,24,'#ffe9a8');disc(c,0,26,15,'#ffe9a8');c.globalAlpha=1;c.restore();}
  /* the witness, and what belongs to them */
  if(this.wit&&(this.wgo||this.wx<740)){const w=WIT[this.wit],pr=pic(A+w.prop+'.png'),mv=!!this.wgo,talk=this.talk&&this.talk.by==='w'&&rt.talkT>0,lf=this.ph==='build'&&turn&&!turn.demo?this.left():1,busy=!mv&&!talk&&lf<0.35,x=this.wx,row=this.wgo==='in'?1:this.wgo==='out'?2:busy?(Math.floor(t*1.4)%2?1:0):0,fr=mv?Math.floor(Math.abs(x)/16)%4:0;
   S.blob(c,x,this.py+62*k,20*k/2);if(pr){const pw=pr.naturalWidth*2,ph=pr.naturalHeight*2;c.globalAlpha=0.3;R(c,x+34*k/3,Math.max(this.py+60*k,T-4)-4,pw,8,'#1a1410');c.globalAlpha=1;c.drawImage(pr,Math.round(x+32*k/3),Math.round(Math.min(this.py+61*k,T+16)-ph),pw,ph);}
   this.man(c,w.v,x,this.py-Math.round(L.hopY(talk?this.nod:0))+(this.ph==='sorry'?2:0),k,row,fr,talk);}
  /* the cork board on its easel */
  {const b=this.bd,z=this.bz,im=pic(JW+'board.png');for(const s of[0.18,0.82]){const x=Math.round(b.x+172*z*s);R(c,x-4,b.y-8,8,T+44-b.y,INK);R(c,x-3,b.y-7,6,T+42-b.y,'#805f45');R(c,x-3,b.y-7,2,T+42-b.y,'#a98b72');}
   if(this.glow){c.globalAlpha=0.4+0.3*Math.sin(t*6);step(c,b.x-5,b.y-5,172*z+10,84*z+10,GOLD);c.globalAlpha=1;}if(im)c.drawImage(im,b.x,b.y,172*z,84*z);
   for(let i=this.pins.length;i<8;i++){const q=this.pinAt(i);c.globalAlpha=0.4;R(c,q.x,q.y,80*q.s,84*q.s,'#8a5a30');c.globalAlpha=0.55;text(c,'?',q.x+40*q.s,q.y+41*q.s,20*z,'#f3dcb0','center','J');c.globalAlpha=1;}
   const n0=Math.max(0,this.pins.length-8);this.pins.forEach((p,i)=>{if(i<n0-0&&i+8<this.pins.length)return;const q=this.pinAt(i),bump=i===this.pins.length-1&&this.pinT>0?1+this.pinT*0.3:1;this.card1(c,p,q.x,q.y,q.s*bump,1,{mini:1});});
   c.strokeStyle='#c22a2a';c.lineWidth=1.6;c.beginPath();const m=Math.min(8,this.pins.length);for(let i=0;i<m;i++){const q=this.pinAt(i),x=q.x+40*q.s,y=q.y+2;if(i){const o=this.pinAt(i-1),a=o.x+40*o.s;c.quadraticCurveTo((a+x)/2,(o.y+y)/2+7,x,y);}else c.moveTo(x,y);}c.stroke();c.lineWidth=1;for(let i=0;i<m;i++){const q=this.pinAt(i);disc(c,Math.round(q.x+40*q.s),Math.round(q.y+2),3,INK);disc(c,Math.round(q.x+40*q.s),Math.round(q.y+2),2,'#ff5a4a');}}
  /* the porters' bench, and the long case standing on it */
  const be=pic(JW+'bench.png'),by=T+40;c.globalAlpha=0.35;R(c,l,by-3,W,4,'#1a0c05');c.globalAlpha=1;if(be){for(let x=-640;x<v.W;x+=640)if(x+640>l&&x<v.W-v.l)c.drawImage(be,0,0,640,200,x,by,640,200);}
  c.globalAlpha=0.35;R(c,12,T+58,526,6,'#1a0c05');c.globalAlpha=1;const ca=pic(JW+'case.png');if(ca)c.drawImage(ca,8,T);
  /* the time left: a strap along the top of the case */
  if(this.ph==='build'&&turn&&turn.clock){const lf=this.left(),w=468;R(c,34,T+3,w+2,6,INK);R(c,35,T+4,w,4,'#4a2418');R(c,35,T+4,Math.round(w*lf),4,lf>0.5?'#67bb92':lf>0.25?GOLD:Math.sin(t*14)>0?'#ff6a55':'#ce2e32');}
  /* the next free place, and the question mark after the last tag */
  if(f&&this.tags.length){const live=this.ph==='build',n=this.rail.length,ex=Math.min(470,this.railEnd||44);if(live&&n<6&&!(this.held&&this.held.far&&this.gapAt==null&&false)){c.globalAlpha=0.5+0.2*Math.sin(t*4);c.strokeStyle='#8a6a42';c.setLineDash([4,3]);c.lineWidth=2;const gx=this.gapAt!=null&&this.gapAt<n?this.rail[this.gapAt].tx-this.held.t.hw-5:ex,gw=this.gapAt!=null&&this.held?this.held.t.hw-2:n<3?44:26;c.strokeRect(gx+1,T+13,gw,36);c.setLineDash([]);c.lineWidth=1;c.globalAlpha=1;}
   text(c,'?',Math.min(498,ex+(live?this.gapAt===n&&this.held?this.held.t.hw+14:n<3?60:42:14)),T+31,34,n>=3?RED:'#c4ab7c','center','J');}
  if(this.over&&this.tags.length&&this.tags.every(q=>!(q.late>0)))text(c,'!',(this.railEnd||44)+12,T+31,34,RED,'center','J');
  /* Ask */
  if(!this.over){const b=this.askB,on=this.ph==='build'&&this.rail.length>=3&&!(rt.lockT>0),d=this.askD>0||this.asking?2:0,sx=this.askNo>0?Math.round(Math.sin(this.askNo*50)*3):0;if(on){c.globalAlpha=0.35+0.3*Math.sin(t*6);step(c,b.x-4,b.y-4,b.w+8,b.h+8,GOLD);c.globalAlpha=1;}
   panel(c,b.x+sx,b.y+d,b.w,b.h,on||this.asking?TEAL:'#8d8a7c',{lip:on||this.asking?'#8fdcc0':'#bdb9a8',foot:on||this.asking?'#1c5c49':'#66645a'});const bx=b.x+sx+12,yy=b.y+d+12;step(c,bx,yy,26,20,INK);step(c,bx+1,yy+1,24,18,'#fff');R(c,bx+5,yy+19,7,3,INK);R(c,bx+6,yy+18,5,3,'#fff');R(c,bx+5,yy+22,3,2,INK);text(c,'?',bx+13,yy+9.5,20,RED,'center','J');text(c,'Ask',b.x+sx+67,b.y+d+b.h/2-2,21,'#fff','center');}
  /* the tags */
  const need=this.show>0&&f&&this.ph==='build'?f.t[(()=>{let i=0;while(this.rail[i]&&this.rail[i].s===f.t[i])i++;return i;})()]:null;
  for(const q of this.tags){if(q.late>0||(this.held&&this.held.t===q&&this.held.far))continue;const i=this.rail.indexOf(q),lit=need===q.s&&i<0&&Math.sin(t*8)>-0.2;if(lit){c.globalAlpha=0.55;step(c,q.x-4,q.y-4,q.w+8,this.TH+8,GOLD);c.globalAlpha=1;}
   const hop=this.asking&&i>=0?Math.max(0,Math.sin(t*9-i*1.1))*-4:0;this.tag(c,q,q.x,q.y+hop,i===0,{lit,flat:i>=0});}
  /* the clue card, leaning on the case */
  if(f&&this.cardOn>0){const z=this.cz,sh=this.shakeC>0?Math.round(Math.sin(this.shakeC*40)*4):0,up=(1-this.cardOn)*-40;c.save();c.beginPath();c.rect(l,0,W,T+2);c.clip();this.card1(c,f,this.cd.x+sh,this.cd.y+up,z,this.flip);c.restore();}
  if(this.fly){const y=this.fly,e=Math.min(1,y.t/0.6),q=this.pinAt(this.pins.length),s=this.cz+(q.s-this.cz)*e,x=this.cd.x+(q.x-this.cd.x)*e,yy=this.cd.y+(q.y-this.cd.y)*e-Math.sin(e*3.14)*46;this.card1(c,y.f,x,yy,s,1);}
  if(this.held&&this.held.far){const h=this.held;this.tag(c,h.t,h.x+h.dx,h.y+h.dy-S.holdY(),false,{up:1});}
  /* who says what */
  const tk=this.talk;if(tk){if(tk.by==='gu'){const ls=tk.l?tk.l.map(s=>({s})):rows(c,tk.s,150),h=10+ls.length*17,shown=!tk.l||rt.written(turn),y=Math.max(40+v.top,Math.min(130-sy,this.cd.y-(shown?h:27)-(this.big||fl>330?8:2)));S.beside(c,rt,{x:123,y,lines:ls,shown});}
   else if(!this.wgo)S.beside(c,rt,{x:this.px+17*k,y:Math.max(40+v.top,this.py+(k>3?16:-4)),lines:rows(c,tk.s,196),shown:true,p:this.left()<0.5&&this.ph!=='talk'?this.left():null});}
  if(this.ph==='build'&&!this.wgo&&!(tk&&tk.by==='w')&&turn&&turn.clock){const lf=this.left(),x=Math.round(this.px+18*k),y=Math.round(Math.max(42+v.top,this.py+(k>3?22:4)));panel(c,x,y,29,28,'#ffffff');for(let i=0;i<5;i++){R(c,x-i,y+9+i,1.2,12-2*i,INK);if(i<4)R(c,x+1-i,y+10.5+i,1.2,9-2*i,'#fff');}P.face(c,x+6+P.faceX(lf,t),y+4,lf,1.3);}
  S.toastDraw(c,this,270,T+18);this.fin.draw(c);};
 /* what the count in the top bar counts: clue cards with a question mark */
 g.countPic=(c,x,y)=>{step(c,x+1,y+1,17,20,INK);step(c,x+2,y+2,15,18,'#fdf3d6');text(c,'?',x+9.5,y+11,18,RED,'center','J');};
 /* every line this game can say, for the voice builder (tools/minigame-lines.js) */
 g.allLines=function(){const out=[],seen={},add=(v,s)=>{if(!seen[v+s]){seen[v+s]=1;out.push([v,s]);}};F.forEach(f=>{add(GU,f.r.join(' '));add(HER,cap(qOf(f))+'?');add(WIT[f.w].v,f.a);});
  ORDER.forEach(w=>{const W=WIT[w];['hi','sorry','idk','yes','bye'].forEach(k=>add(W.v,W[k]));Object.keys(ALSO[w]).forEach(q=>{if(VOICED[q])add(HER,cap(q)+'?');add(W.v,ALSO[w][q]);});});add(GU,END);return out;};
 g._judge=judge;g._facts=F;
 return g;
});
})();
