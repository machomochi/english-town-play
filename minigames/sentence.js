/* EnglishTown mini-game: Fix the Board (March, English Corner at the library, with Miss Bell). Built 22 December 2026 as a
   blackboard she corrects by hand.
   A classmate writes a sentence on the blackboard with one slip in it: "I from Egypt." Miss Bell says it properly. She takes the
   duster and rubs the wrong word until it is gone (rubbing back and forth, the chalk comes off where she rubs), and she drags a
   chalk word from the tray to the place where it belongs: the words slide apart, and it is written there letter by letter. When the
   sentence is right the class claps and the classmate reads it out. Her own sentence comes last.
     - What the English decides: which word is wrong or missing, which chalk word belongs, and where it goes.
     - Four kinds of slip: a word is missing [+in], a wrong word [say>speak], a word too many [-am], and (level 3) a word in the
       wrong place {is@3}. All of them are slips a Mandarin speaker makes (plans/03-march/march-plan.md, section 5).
     - A good word rubbed out, a wrong chalk word or a wrong place: a heart, once a question. The board shows it, Miss Bell says why
       and says the right sentence again. Rubbing a little, or letting go beside the board, costs nothing of that.
   Levels: 1 the place is circled, Miss Bell says the sentence and it shows with a gap, 3 chalk words; 2 nothing is circled, written
   in the first half; 3 she only asks the question ("Where do you live?"), 4 chalk words, and words in the wrong order: a finger on a
   word picks it up. The hint circles the place and lights the chalk word.
   In March, from day 16 on, the board has Chloe's own ten lines from the film (SCRIPT, plans/03-march/story.md section 5): the class
   copies them with a slip, at level 3 Miss Bell reads the part before the line ("Is it late?"), and when a line is right she makes
   the whole class sing it, as the story says (day 16). Before that day, and in every other month, the sentences are the class's own.
   The sentences are lines; the words they test come from the curriculum by id. Needs minigames.js, parts.js and stage.js first.
   Parts of this file: the sentences, the board, a question, her hand, self-play, drawing. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic,rnd}=L,{R,step,text,textW,panel,plate,INK,GOLD}=P;
const A='assets/world/bg-classroom.png',C='assets/characters/',BELL='bell',HER='her';

/* ---------------- the sentences ---------------- */
const WHO={omar:{t:'Omar',look:'look-11',v:'ben'},lucia:{t:'Lucia',look:'look-6',v:'amy'},yuki:{t:'Yuki',look:'look-2',v:'anna'},pierre:{t:'Pierre',look:'look-4',v:'tom'},
 pablo:{t:'Pablo',look:'look-12',v:'victor'},her:{t:'',look:'her',v:'nar'}};
/* what Miss Bell asks at level 3 */
const Q={from:'Where are you from?',live:'Where do you live?',who:'Who do you live with?',speak:'What languages do you speak?',when:'When do you speak English?',name:"What's your name?",
 she:'Who is she?',whose:'Whose book is that?',meet:'You meet a new student. What do you ask?',say:'You meet a new student. What do you say?',find:'You find a book. What do you ask?',go:'Where do you want to go?',
 tfrom:'Where is your teacher from?',food:'What food do you like?',what:"What's this?",bell:"What's your teacher like?",city:"What's the city like?",does:'What do you do?',mother:'What does your mother do?',
 work:'Where do you work?',day:'What day do you work?',lost:"You're lost. What do you ask?",shoes:"You can't find your shoes. What do you ask?",bye:'Class is over. What do you say?',
 know:'Do you understand?',dry:"You're thirsty. What do you ask?"};
/* [the words it tests, who, the sentence with its slip, the chalk words (the right one first), the question]. No other chalk word may make a
   good sentence too: at level 3 only the question is heard (QA 22 Dec: "I can speak Chinese." cost a heart) */
const BANK=[
 ['from','omar',"I [+'m] from Egypt.","'m is are be",'from'],
 ['from','yuki',"I'm from [Japanese>Japan].",'Japan English Chinese French','from'],
 ['from','lucia',"I'm [-come] from Brazil.",'is to in are','from'],
 ['from where','pierre','Where {are@2} you from?','is do am be','meet'],
 ['live city','pablo','I live [+in] the city.','in on to is','live'],
 ['live town','omar','I [leave>live] in this town.','live life love like','live'],
 ['live','yuki','I [-am] live near the library.','is in to are','live'],
 ['live','lucia','I live [and>with] my family.','with to in on','who'],
 ['live town','pierre','I live [+in] a small town.','in on to is','live'],
 ['live town','omar','I {live@5} in a small town.','am is to on','live'],
 ['speak','pierre','I [say>speak] French and English.','speak tell ask talk','speak'],
 ['speak english','yuki','Do you [say>speak] English?','speak tell ask are','meet'],
 ['speak english','lucia','I [-am] speak English at work.','is in to do','when'],
 ['live','lucia','I {live@4} with my family.','am is to in','who'],
 ['english','pablo','I can speak [England>English].','English Egypt Japan Brazil','speak'],
 ['english teacher','omar','My [England>English] teacher is nice.','English Egypt Japan Brazil','bell'],
 ['my name','pablo','[I>My] name is Pablo.','My Me He You','name'],
 ['my name','pierre','[Me>My] name is Pierre.','My I She You','name'],
 ['my teacher','lucia','This is [me>my] teacher.','my I she you','she'],
 ['my','omar',"That's [I>my] book.",'my me he you','whose'],
 ['your name','yuki',"What's [you>your] name?",'your me she he','meet'],
 ['your','omar','Is this [you>your] book?','your me she he','find'],
 ['your name','pierre','What {is@3} your name?','are do am be','meet'],
 ['china','omar','I want to go [+to] China.','to in at on','go'],
 ['china teacher','lucia','My teacher is from [Chinese>China].','China English French Japanese','tfrom'],
 ['chinese','pierre','I like [China>Chinese] food.','Chinese Egypt Japan Brazil','food'],
 ['chinese','yuki','This is my [China>Chinese] book.','Chinese Egypt Japan Brazil','what'],
 ['city','yuki','The city [+is] very big.','is am are be','city'],
 ['student','omar',"I'm [+a] student.",'a an is am','does'],
 ['student','pablo',"I [+'m] a student.","'m is are be",'does'],
 ['teacher','pierre','My mother is [+a] teacher.','a an is am','mother'],
 ['work monday','omar','I work [in>on] Monday.','on at to is','day'],
 ['work','pablo','I work [+in] a hotel.','in on to is','work'],
 ['work','pablo','I {work@4} in a hotel.','am is to on','work'],
 ['work monday','lucia','I {work@3} on Monday.','am is to in','day'],
 ['where','pierre','Where [+is] the station?','is am are do','lost'],
 ['where','lucia','Where [is>are] my shoes?','are am be do','shoes'],
 ['where','yuki','Where {is@3} the station?','are do am be','lost'],
 ['tomorrow','yuki','See you [-on] tomorrow!','at in to is','bye'],
 ['meet','lucia','Nice [+to] meet you!','to for and at','say'],
 ['understand','pablo',"Sorry, I [no>don't] understand.","don't not isn't am",'know'],
 ['have','pierre','Can [+I] have water, please?','I my me am','dry'],
 /* her own, always the last one */
 ['from china','her',"I [+'m] from China.","'m is are be",'from'],
 ['china','her',"I'm from [Chinese>China].",'China English French Japanese','from'],
 ['speak chinese english','her','I speak [China>Chinese] and English.','Chinese Egypt Japan Brazil','speak'],
 ['live city','her','I live [+in] the city.','in on to is','live'],
 ['work','her','I work [+in] a café.','in on to is','work']];
/* the film: her ten lines, the slips a Mandarin speaker makes in them, and what she hears just before each one. A comma that stands
   behind a slip is its own word, so the chalk word goes in without it. The last number: the scene in the script */
const CUE={wake:'The lady wakes up. What do you say?',late:'Is it late?',tea:'I am not hungry.',come:'The General comes in. What do you say?',take:'Take me to your lady.',fast:'He talks very fast. What do you say?',
 where:'Where is the General?',way:'How do I get to the gate?',from:'Where are you from, A-Luo?',bed:'Go to bed, A-Luo. Tomorrow is a long day.'};
const SCRIPT=[
 ['goodmorning lady','lucia','Good [evening>morning] , my lady.','morning tomorrow early late','wake',3],
 ['lady my','pablo','Good morning, [me>my] lady.','my I she you','wake',3],
 ['breakfast ready early','omar',"It's early. Breakfast [+is] ready.",'is am are be','late',3],
 ['early lady','yuki',"No, my lady. [+It's] early.","It's Is He I",'late',3],
 ['tea enjoy','pierre','Here [+is] your tea. Enjoy.','is am are be','tea',3],
 ['tea your enjoy','lucia','Here is [you>your] tea. Enjoy.','your she he I','tea',3],
 ['goodevening sir','pablo','Good [night>evening] , sir. My name is A-Luo.','evening late tomorrow today','come',19],
 ['name my sir','omar','Good evening, sir. [I>My] name is A-Luo.','My Me You He','come',19],
 ['way','yuki','This [road>way] , please.','way go far late','take',19],
 ['way','pierre','[Here>This] way, please.','This You He Is','take',19],
 ['way','lucia','This [-is] way, please.','are am in to','take',19],
 ['understand','omar',"Sorry, I [not>don't] understand.","don't no isn't am",'fast',19],
 ['understand','yuki',"Sorry, I [-am] don't understand.",'is are to in','fast',19],
 ['again slowly','pablo','Again, please. [Slow>Slowly] , please.','Slowly Late Far Near','fast',19],
 ['near gate','lucia','He [+is] near the east gate.','is am are be','where',31],
 ['near gate','pierre','He is {near@5} the east gate.','am are do to','where',31],
 ['straight turn left','omar','Go [front>straight] , and turn left.','straight far near early','way',31],
 ['straight turn left','yuki','Go straight, and turn {left@3}.','is am in to','way',31],
 ['from town far','pierre','I am from a small town, far [to>from] here.','from in at on','from',31],
 ['from town far','pablo','I am from a small town, {far@8} from here.','is are to at','from',31],
 ['tomorrow lady','omar','Thank you, my lady. See you [-on] tomorrow.','at in to is','bed',31],
 /* her own, always the last one */
 ['from town far','her','I [+am] from a small town, far from here.','am is are be','from',31],
 ['tomorrow lady','her','Thank you, my lady. See [+you] tomorrow.','you your he my','bed',31],
 ['name my sir goodevening','her','Good evening, sir. My name [+is] A-Luo.','is am are be','come',19]];
const FSAY={sing:'Now sing it, everyone!',you:'Now you, Chloe! Your line, please.',end:'Great work, everyone! Chloe is ready!'};
/* the film is in town in March, and on the practice page (ctx.film says it outright); she has her lines in class from day 16 on */
const filming=ctx=>{ctx=ctx||{};let on=ctx.film,day=+ctx.day||0;try{const E=window.ET,s=E&&E.S&&E.S();if(on==null)on=!!window.PRACTICE||!!window.Levels&&Levels.live()===3;if(!day&&!window.PRACTICE&&s)day=s.day|0;}catch(e){}return !!on&&(!day||day>=16);};
const SAY={no:'Hmm, not that word.',need:'Oh, we need that word!',place:'Right word, wrong place!',there:'Hmm, not there.',first:'Rub out the wrong word first.',late:"Never mind. Let's look.",you:'Now you! Tell us about you.',end:'Great work, everyone! See you next time!'};

/* "I live [+in] the city." -> the words on the board, the right words, the slip (kind, where, the word) */
const glue=w=>w[0]==="'"||w===',',join=(ws,tail)=>ws.reduce((s,w,i)=>s+(i&&!glue(w)?' ':'')+w,'')+(tail||'');
function read(row,k){const film=row[5];
 const s=row[2],tail=s.slice(-1),it={k,ids:row[0].split(' '),who:row[1],ch:row[3].split(' '),q:(film?CUE:Q)[row[4]],scene:film,tail,board:[],right:[],word:''};let far=null;
 s.slice(0,-1).split(' ').forEach(w=>{let m;const i=it.right.length;
  if((m=/^\[\+(.+)\]$/.exec(w))){it.kind='miss';it.i=i;it.word=m[1];it.right.push(m[1]);}
  else if((m=/^\[-(.+)\]$/.exec(w))){it.kind='extra';it.i=it.board.length;it.word=m[1];it.board.push(m[1]);}
  else if((m=/^\[(.+)>(.+)\]$/.exec(w))){it.kind='swap';it.i=i;it.word=m[2];it.board.push(m[1]);it.right.push(m[2]);}
  else if((m=/^\{(.+)@(\d)\}$/.exec(w))){it.kind='order';it.i=i;it.word=m[1];it.right.push(it.word);far=+m[2];}
  else{it.board.push(w);it.right.push(w);}});
 if(far!=null){/* {is@3}: it stands at place 3 on the board */it.at=far;it.board.splice(far,0,it.word);}
 it.say=join(it.right,tail);it.gap=it.kind==='extra'?it.say:join(it.right.map((w,j)=>j===it.i?(glue(w)?"'__":'____'):w),tail);return it;}
const ITEMS=BANK.map(read),LINES=SCRIPT.map((row,i)=>read(row,100+i)),has=(l,id)=>l.some(it=>it.ids.indexOf(id)>=0);

/* ---------------- sizes ---------------- */
const BX=122,BW=418,BY=42,IN=14,SH=44,DW=58,DH=32,CHALK='#f3f6ec',SUN='#ffe08a',GREEN='#2c5648';

MiniGames.titles.sentence='Fix the Board';
MiniGames.register('sentence',function(){
 const g={items:ITEMS,say:SAY,view:{minH:288},voice:BELL,rulebook:true,controls:'tap',outro:true,clock:[0,26,24,28],cfg:{warm:2,rush:5},minWords:5,maxWords:8,title:'FIX THE BOARD',capX:382,
  card:{face:C+'portrait-may.png',host:'Miss Bell',goal:'Listen, then fix the sentence on the board.'}};
 g.makeWords=function(list,ctx,opts){const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.cfg={warm:2,rush:[0,5,6,7][lv]};
  const film=this.film=filming(ctx);this.items=film?LINES:ITEMS;this.say=film?Object.assign({},SAY,FSAY):SAY;if(film)this.card=Object.assign({},this.card,{goal:'Listen, then fix your lines on the board.'});
  return S.take(list,ctx,{only:w=>has(this.items,w.id),n:[0,6,7,8][lv],month:3});};
 g.init=function(rt){this.rt=rt;this.fin=new S.Finger(this);S.preload([A,C+'soft-may.png'].concat(Object.values(WHO).map(w=>C+'char-'+w.look+'-walk.png')));
  this.toks=[];this.tray=[];this.it=null;this.gap=-1;this.ph='gap';this.w=0.3;this.used={};this.held=null;this.sel=null;this.act=0;this.talk=null;this.smear=[];this.man=null;this.clap=0;this.glow=0;this.lastWho='';this.mood=0;this.dx=0;this.fs=36;this.wipe=0;this.sung=0;this.notes=[];
  this.onView(rt.vw);};
 g.onView=function(v){const H=v.H-v.bot,ex=Math.max(0,H-290);this.fl=Math.round(H);this.oy=Math.round(ex*0.42);
  this.led=Math.round(192+this.oy);this.bh=this.led+12-BY;/* the ledge she sees things stand on, and the board's outer height */
  this.ly=Math.round(BY+58+ex*0.2);this.desk=171+this.oy;this.feet=Math.round(253+this.oy+ex*0.12);this.classY=Math.round(H-60-ex*0.3);
  this.home={x:BX+BW-46,y:this.led-DH/2+3};this.toks.forEach(k=>{k.cv=null;});this.setTray();this.lay(true);};

 /* ================= the board ================= */
 g.tok=function(t,o){return Object.assign({t,x:0,tx:0,w:0,ink:null,cv:null,wr:1,bad:false},o||{});};
 /* the biggest chalk letters that fit, with room for one more word */
 g.fit=function(c){const it=this.it;if(!it)return;let z=38;const big=Math.max(...it.ch.map(w=>textW(c,w,38,'J')),0)/38;
  while(z>(this.film?19:24)){const w=Math.max(textW(c,join(it.board,it.tail),z,'J')+(it.kind==='miss'?big*z+z*0.3:0),textW(c,it.say,z,'J'));if(w<=BW-46)break;z--;}
  this.fs=z;this.sp=Math.round(z*0.27);this.toks.forEach(k=>{k.w=textW(c,k.t,z,'J');k.cv=null;});this.tailW=textW(c,it.tail,z,'J');this.sized=true;this.lay(true);};
 /* a wrong word makes the sentence longer than it ever should be: smaller chalk while it stands there, the old size after it */
 g.tight=function(){const c=this.rt.c,was=this.fs;this.fit(c);const len=z=>textW(c,this.toks.map(k=>k.t).join(' ')+this.it.tail,z,'J');let z=this.fs;while(z>16&&len(z)>BW-46)z--;
  if(z!==this.fs){this.fs=z;this.sp=Math.round(z*0.27);this.toks.forEach(k=>{k.w=textW(c,k.t,z,'J');k.cv=null;});this.tailW=textW(c,this.it.tail,z,'J');}if(z!==was)this.lay(true);};
 /* where every word stands; open {i, w}: the words slide apart there */
 g.spots=function(open){const hold=this.held&&this.held.k==='word'?this.held.tok:null,ts=this.toks.filter(k=>k!==hold),out=[];let x=0;const op=i=>{if(open&&open.i===i){const gl=open.glue?this.sp*0.7:x?this.sp:0;out.gx=x+gl;x+=gl+open.w;}};
  ts.forEach((k,i)=>{op(i);const gl=glue(k.t)||!x?0:this.sp;x+=gl;out.push({k,x});x+=k.w;});op(ts.length);out.w=x+(this.tailW||0);out.x0=Math.round(BX+BW/2-out.w/2);out.tail=out.x0+x;if(out.gx!=null)out.gx+=out.x0;out.forEach(o=>{o.x+=out.x0;});return out;};
 g.open0=function(){const it=this.it;if(this.gap>=0)return {i:this.gap,w:Math.round(this.fs*1.7),glue:glue(it.word)};
  if(it&&it.kind==='miss'&&this.show()&&this.live())return {i:it.i,w:Math.round(this.fs*1.7),glue:glue(it.word)};return null;};
 g.lay=function(now){if(!this.it||!this.sized)return;const h=this.held,open=h&&h.idx>=0?{i:h.idx,w:h.ww,glue:h.k==='slate'&&glue(this.tray[h.i].t)}:this.open0(),sp=this.spots(open);
  sp.forEach(o=>{o.k.tx=o.x;if(now)o.k.x=o.x;});this.tailTx=sp.tail;if(now||this.tailX==null)this.tailX=sp.tail;this.gx=sp.gx;this.openW=open?open.w:0;};
 /* which place between the words a held word is over: the gap she made pulls a little */
 g.index=function(x){const open=this.gap>=0||this.show()?this.open0():null,sp=this.spots(open);if(open&&Math.abs(x-sp.gx-open.w/2)<open.w/2+26)return open.i;let i=0;for(const o of sp)if(x>o.x+o.k.w/2)i++;return i;};
 g.overBoard=function(x,y){return x>BX&&x<BX+BW&&Math.abs(y-this.ly)<46;};
 g.tokAt=function(x,y,m){if(Math.abs(y-this.ly)>(m||44))return null;let b=null,bd=1e9;for(const k of this.toks){if(k.t===',')continue;const d=Math.max(0,Math.abs(x-k.x-k.w/2)-k.w/2);if(d<bd){bd=d;b=k;}}return bd<12?b:null;};
 /* one word in chalk, on its own small canvas, so the duster can take it off in streaks */
 g.paint=function(k){const s=this.rt.vw.S,cv=document.createElement('canvas'),w=Math.ceil(k.w)+8,h=Math.ceil(this.fs*1.25);cv.width=w*s;cv.height=h*s;const q=cv.getContext('2d');q.setTransform(s,0,0,s,0,0);
  text(q,k.t,4,h/2,this.fs,CHALK,'left','J');q.globalCompositeOperation='destination-out';
  for(let i=0;i<w*h/9;i++){q.globalAlpha=rnd(0.15,0.5);q.fillRect(rnd(0,w),rnd(0,h),rnd(0.6,2),0.8);}q.globalAlpha=1;k.cv=cv;k.q=q;k.h=h;k.cw=w;k.ink=null;};
 g.rubAt=function(k,x,d){if(!k.cv)this.paint(k);const n=Math.max(2,Math.ceil(k.w/9));if(!k.ink)k.ink=new Array(n).fill(1);const half=DW/2+4;/* right under the duster fast, the rest of the word a little too */
  for(let i=0;i<n;i++){const cx=k.x+(i+0.5)*k.w/n;k.ink[i]=Math.max(0,k.ink[i]-d/(Math.abs(cx-x)<half?220:640));}
  const q=k.q;for(let i=0;i<d*0.55;i++){q.globalAlpha=rnd(0.35,0.95);const sw=rnd(8,22),sx=Math.random()<0.25?rnd(0,k.cw):x-k.x+4+rnd(-half,half);q.fillRect(sx-sw/2,rnd(0,k.h),sw,rnd(1.4,3));}q.globalAlpha=1;
  k.left=0;let av=0,mx=0;for(const v of k.ink){av+=v/n;mx=Math.max(mx,v);}k.left=av;return av<0.22&&mx<0.6;};
 g.dust=function(x,n){for(let i=0;i<n;i++)this.rt.parts.push(new P.FX.Px(x+rnd(-26,26),this.ly+rnd(4,20),rnd(-14,14),rnd(-6,16),rnd(0.25,0.55),pick(['#ffffff','#dfe8dc','#b9ccc0'])));};
 g.cloud=function(x,w){this.smear.push({x,w,t:0,r:[...Array(9)].map(()=>[rnd(-w/2,w/2),rnd(-16,16),rnd(14,34),rnd(2,4)])});if(this.smear.length>8)this.smear.shift();};
 g.setTray=function(){const n=this.tray.length;if(!n)return;const room=this.home.x-DW/2-BX-IN-12;let z=27;const tw=(q,s)=>textW(this.rt.c,s,q,'J'),pad=q=>q>24?26:18;while(z>20&&this.tray.reduce((a,s)=>a+Math.max(46,tw(z,s.t)+pad(z)),0)+(n-1)*9>room)z--;this.tz=z;
  const ws=this.tray.map(s=>Math.max(46,tw(z,s.t)+pad(z))),all=ws.reduce((a,b)=>a+b,0),gp=Math.min(20,(room-all)/Math.max(1,n));let x=BX+IN+4+(room-all-gp*(n-1))/2;
  this.tray.forEach((s,i)=>{s.w=Math.round(ws[i]);s.x=Math.round(x);s.y=this.led-SH+3;x+=ws[i]+gp;});};

 /* ================= a question ================= */
 g.choose=function(t){const lv=this.level,last=t.phase==='finale',id=t.word.id;
  let pool=this.items.filter(it=>(it.who===HER)===last&&(it.kind!=='order'||lv===3)&&!(it.kind==='extra'&&lv===1));
  let mine=pool.filter(it=>it.ids.indexOf(id)>=0);if(!mine.length){const ids=this.rt.words.map(w=>w.id);mine=pool.filter(it=>it.ids.some(q=>ids.indexOf(q)>=0));if(!mine.length)mine=pool;
   /* her own sentence is about one of her words: that word is the one this question marks */
   const it=pick(mine),w=this.rt.words.find(w=>it.ids.indexOf(w.id)>=0);if(w){t.word=w;if(this.rt.dir.met.indexOf(w)<0)this.rt.dir.met.push(w);}return it;}
  if(t.demo){const d=mine.filter(it=>it.kind==='swap');if(d.length)mine=d;}
  const rank=it=>(this.used[it.k]||0)*10+(it.who===this.lastWho?3:0)+(it.kind===this.lastKind?2:0)+(lv===3&&it.kind==='order'?-1.5:0)+Math.random()*2;
  return mine.map(it=>[rank(it),it]).sort((a,b)=>a[0]-b[0])[0][1];};
 g.start=function(){const rt=this.rt,t=rt.nextTurn();if(!t){this.finish();return;}
  const it=this.it=this.choose(t);this.used[it.k]=(this.used[it.k]||0)+1;this.lastWho=it.who;this.lastKind=it.kind;this.gap=-1;this.tries=0;this.sel=null;this.held=null;this.glow=0;this.talk=null;this.act=0;this.sized=false;this.lit=-1;
  this.toks=it.board.map(w=>this.tok(w,{wr:0}));if(it.kind==='swap'||it.kind==='extra')this.toks[it.i].wrong=true;if(it.kind==='order')this.toks[it.at].far=true;
  this.tray=[];this.man={who:it.who,x:690,y:this.feet};this.wrote=0;this.ph='walk';this.mood=0;if(window.UI)try{UI.answer=t.word.id;}catch(e){}
  if(it.who===HER)S.speak(rt,[[BELL,this.say.you]]);};
 g.ask=function(){const rt=this.rt,it=this.it,t=rt.turn;this.ph='play';this.tray=shuffle(it.ch.slice(0,this.level===3?4:3)).map(w=>({t:w,out:false,pop:0.25}));this.setTray();this.talk=null;this.lay();S.speak(rt,this.lines(),t.slow||rt.dir.slow);};
 /* level 3: only the question, until she needs help */
 g.asks=function(){const t=this.rt.turn;return this.level===3&&!!t&&!t.missed&&!t.hint&&!t.demo;};
 g.lines=function(){return [[BELL,this.asks()?this.it.q:this.it.say]];};
 g.onHear=function(){if(this.it&&this.ph==='play')S.speak(this.rt,this.lines(),this.rt.dir.slow);};
 g.onHint=function(){if(!this.live())return;const rt=this.rt;rt.hint();this.glow=1;this.lay();S.speak(rt,this.lines());};
 g.live=function(){const rt=this.rt,t=rt.turn;return this.ph==='play'&&!!t&&!t.done&&!rt.noMore&&!rt.ending;};
 /* is the place circled? */
 g.show=function(){const t=this.rt.turn;return !!t&&(this.level===1||t.demo||t.hint||t.missed);};

 g.win=function(x){const rt=this.rt,t=rt.turn,it=this.it,w=WHO[it.who];this.held=null;this.sel=null;this.gap=-1;this.ph='read';this.w=0.5/Math.max(0.8,rt.speed());this.clap=1.5;this.mood=2;this.rdT=0;this.tray.forEach(s=>{s.gone=true;});this.lay();
  rt.fxRight(x,this.ly+76);/* the tick goes under the word, never over what she says */if(t.special)rt.fxHearts(x,this.ly-20);rt.endTurn();S.speak(rt,[[w.v,it.say]]);};
 /* an English mistake: the board shows it, Miss Bell says why, then the right sentence */
 g.oops=function(s,x,back){const rt=this.rt;rt.fxWrong(x,this.ly+(this.toks.some(k=>k.bad)?84:76));if(!rt.turn.missed)rt.markMiss();this.tries++;if(this.tries>1)this.glow=1;this.held=null;this.sel=null;this.mood=-2;this.ph='oops';this.w=0.5;this.back=back;this.talk={s:SAY[s]};
  S.speak(rt,[[BELL,SAY[s]],[BELL,this.it.say]]);this.lay();};
 g.rubbed=function(k){const it=this.it,i=this.toks.indexOf(k),x=k.x+k.w/2;this.cloud(x,k.w+20);this.dust(x,14);
  if(k.wrong&&this.ph==='play'){if(this.fin.p)this.fin.p.length=this.fin.i+1;/* self-play stops rubbing too */this.toks.splice(i,1);if(it.kind==='extra'){this.win(x);return;}this.gap=i;Sound.right(1);this.lay();return;}
  k.gone=true;this.oops('need',x,()=>{k.gone=false;k.cv=null;k.wr=0;});};
 /* a chalk word on the board, at place i */
 g.put=function(n,i){const it=this.it,s=this.tray[n];if(!s||s.out)return;const ok=s.t===it.word,h=this.held;this.held=null;this.sel=null;
  if(it.kind==='swap'&&this.gap<0&&ok&&(i===it.i||i===it.i+1)){this.talk={s:SAY.first,t:2.4};S.speak(this.rt,[[BELL,SAY.first]]);Sound.boing();this.lay();return;}
  const k=this.tok(s.t,{wr:0});k.w=textW(this.rt.c,k.t,this.fs,'J');s.out=true;const good=ok&&i===it.i&&(it.kind==='miss'||it.kind==='swap'&&this.gap===i),gap=this.gap;this.gap=-1;this.toks.splice(i,0,k);this.tight();const sp=this.spots(null);k.x=k.tx=sp.find(o=>o.k===k).x;
  if(good){k.fresh=true;this.lay();Sound.pick();this.ph='chalk';this.w=0.1;this.then=()=>this.win(k.x+k.w/2);return;}
  k.bad=true;this.gap=-1;this.lay();this.ph='chalk';this.w=0.1;this.then=()=>this.oops(ok&&(it.kind==='miss'||it.kind==='swap')?'place':'no',k.x+k.w/2,()=>{this.toks=this.toks.filter(o=>o!==k);this.gap=gap;this.tight();s.out=false;s.pop=0.25;this.cloud(k.x+k.w/2,k.w+10);});};
 /* level 3: a word of the board, put down at place i of the others */
 g.move=function(k,i){const it=this.it,from=this.toks.indexOf(k);this.held=null;this.sel=null;if(from<0)return;if(i===from){this.lay();return;}this.toks.splice(from,1);this.toks.splice(i,0,k);this.lay();
  const right=it.kind==='order'&&this.toks.every((o,j)=>o.t===it.right[j]);Sound.place();
  if(right){k.fresh=true;this.ph='chalk';this.w=0.25;this.then=()=>this.win(k.tx+k.w/2);return;}
  k.bad=true;this.ph='chalk';this.w=0.3;this.then=()=>this.oops('there',k.tx+k.w/2,()=>{k.bad=false;this.toks.splice(this.toks.indexOf(k),1);this.toks.splice(from,0,k);});};
 g.onTimeUp=function(turn){const it=this.it,rt=this.rt;this.held=null;this.sel=null;this.gap=-1;const was=this.toks.slice();
  this.toks=it.right.map((w,i)=>{const j=was.findIndex(k=>k.t===w&&!k.gone&&!k.wrong);if(j>=0){const k=was.splice(j,1)[0];k.bad=false;k.cv=null;if(k.far)k.fresh=true;return k;}const k=this.tok(w,{wr:0,fresh:true});k.w=textW(rt.c,w,this.fs,'J');k.x=BX+BW/2;return k;});
  if(it.kind!=='order')this.toks.forEach((k,i)=>{if(k.fresh)k.x=this.spots(null)[i].x;});this.lay();this.tray.forEach(s=>{s.gone=true;});
  rt.endTurn(turn);this.ph='late';this.w=0.7;this.mood=-1;this.talk={s:SAY.late};S.speak(rt,[[BELL,SAY.late],[BELL,it.say]]);};
 g.finish=function(){if(this.over)return;this.over=true;this.ph='end';this.w=0.8;this.clap=2.2;this.mood=2;this.talk={s:this.say.end};this.it=null;this.toks=[];this.tray=[];S.speak(this.rt,[[BELL,this.say.end]]);};

 /* ================= her hand ================= */
 g.onDown=function(x,y){if(!this.live())return false;const o={x,y,sx:x,sy:y,lx:x,ly:y,idx:-1};
  for(let i=0;i<this.tray.length;i++){const s=this.tray[i];if(!s.out&&P.inBox({x:s.x,y:s.y,w:s.w,h:SH},x,y,5)){this.held=Object.assign(o,{k:'slate',i,ww:Math.max(s.w+4,textW(this.rt.c,s.t,this.fs,'J'))});this.sel=null;this.moveTo(x,y);Sound.pick();return true;}}
  if(P.inBox({x:this.home.x-DW/2,y:this.home.y-DH/2,w:DW,h:DH},x,y,9)){this.held=Object.assign(o,{k:'duster'});this.sel=null;this.moveTo(x,y);Sound.pop();return true;}
  if(!this.overBoard(x,y))return false;const sel=this.sel;
  if(sel&&sel.k==='slate'){this.put(sel.i,this.index(x));return true;}if(sel&&sel.k==='word'){const k=sel.tok;this.held={k:'word',tok:k,idx:-1};const i=this.index(x);this.move(k,i);return true;}
  const k=this.tokAt(x,y);if(this.level===3&&!(sel&&sel.k==='duster')){if(!k)return false;this.held=Object.assign(o,{k:'word',tok:k,ww:k.w,from:this.toks.indexOf(k)});this.moveTo(x,y);Sound.pick();return true;}
  this.held=Object.assign(o,{k:'duster',near:true});this.moveTo(x,y);return true;};
 g.moveTo=function(x,y){const h=this.held,up=this.rt.isAuto()||h.near?0:S.holdY();h.x=x;h.y=y;h.hx=x;h.hy=y-up;
  if(h.k==='duster'){/* near the line of words it lies flat on them */const d=h.hy-this.ly;h.on=Math.abs(d)<48&&x>BX&&x<BX+BW;if(h.on)h.hy=this.ly+d*0.3;}
  else{const was=h.idx,far=Math.hypot(x-h.sx,y-h.sy)>9;h.idx=far&&this.overBoard(h.hx,h.hy)?this.index(h.hx):h.k==='word'&&!far?h.from:-1;if(was!==h.idx){this.lay();if(h.idx>=0&&was>=0)Sound.tone(520,0.03,'triangle',0.03);}}};
 g.onMove=function(x,y){const h=this.held;if(!h||!this.live())return;const d=Math.min(60,Math.hypot(x-h.lx,y-h.ly));this.dx=x-h.lx;h.lx=x;h.ly=y;this.moveTo(x,y);
  if(h.k==='duster'&&h.on&&!h.done&&d>0){/* the word she rubs is the one under the middle of her strokes, so a tiny word ("I") between two long ones works too */
   h.mx=h.mx==null?x:h.mx+(x-h.mx)*(1-Math.exp(-d/45));const near=(o,m)=>!!o&&Math.abs(h.mx-o.x-o.w/2)<Math.max(o.w/2+7,m),bad=this.toks.find(o=>o.wrong),k=near(bad,16)?bad:h.tok&&this.toks.indexOf(h.tok)>=0&&near(h.tok,0)?h.tok:this.tokAt(h.mx,this.ly);if(!k||k.wr<1)return;if(h.tok&&h.tok!==k)this.chalkBack(h.tok);h.tok=k;
   h.rub=(h.rub||0)+d;if(h.rub>26){h.rub=0;this.dust(x,3);Sound.tone(210+Math.random()*90,0.06,'triangle',0.05,150);}
   if(this.rubAt(k,x,d)){h.done=true;h.tok=null;this.rubbed(k);}}};
 /* rubbed only a little: the word is chalked over again */
 g.chalkBack=function(k){if(k&&k.ink&&!k.gone&&this.toks.indexOf(k)>=0){k.cv=null;k.ink=null;}};
 g.onUp=function(x,y,cancel){const h=this.held;if(!h)return;if(h.k==='duster'){this.chalkBack(h.tok);this.held=null;if(!cancel&&!h.near&&Math.hypot(x-h.sx,y-h.sy)<10)this.sel={k:'duster'};else if(!h.near)this.sel=null;return;}
  if(cancel||!this.live()){this.held=null;this.lay();return;}const far=Math.hypot(x-h.sx,y-h.sy)>9;
  if(!far){this.held=null;this.sel=h.k==='slate'?{k:'slate',i:h.i}:{k:'word',tok:h.tok};this.lay();return;} /* a tap picks it up: the next tap says where */
  if(h.idx>=0){if(h.k==='slate')this.put(h.i,h.idx);else this.move(h.tok,h.idx);return;}
  this.held=null;this.rt.slip();if(h.k==='slate')this.tray[h.i].pop=0.2;Sound.place();this.lay();};
 /* keys: a chalk word, then its place; a word of the board alone is rubbed out (level 3: the duster first, or its new place) */
 g.targets=function(){if(!this.live())return [];const ly=this.ly,words=this.toks.map((k,i)=>({id:'w'+i,x:k.tx+k.w/2-Math.max(28,k.w+4)/2,y:ly-24,w:Math.max(28,k.w+4),h:48})).filter((o,i)=>this.toks[i].t!==','),sl=[];this.tray.forEach((s,i)=>{if(!s.out)sl.push({id:'s'+i,x:s.x,y:s.y,w:s.w,h:SH});});
  const s=this.sel;if(s&&s.k!=='duster'){const hold=this.held;if(s.k==='word')this.held={k:'word',tok:s.tok,idx:-1};const open=this.open0(),sp=this.spots(open),out=[];this.held=hold;const at=(i,x)=>out.push({id:'g'+i,x:x-14,y:ly-26,w:28,h:52});
   for(let i=0;i<=sp.length;i++)at(i,open&&open.i===i?sp.gx+open.w/2:i<sp.length?sp[i].x-this.sp/2:sp.tail+4);return out;}
  if(s)return words;const o=sl.concat(words);o.push({id:'d',x:this.home.x-DW/2,y:this.home.y-DH/2-4,w:DW,h:DH+8});return o;};
 g.pick=function(id){if(!this.live())return;const n=+id.slice(1),s=this.sel;Sound.pop();
  if(id==='d'){this.sel={k:'duster'};return;}if(id[0]==='s'){this.sel={k:'slate',i:n};return;}
  if(id[0]==='g'&&s){if(s.k==='slate')this.put(s.i,n);else this.move(s.tok,n);return;}
  if(id[0]==='w'){const k=this.toks[n];if(!k)return;if(this.level===3&&!(s&&s.k==='duster')){this.sel={k:'word',tok:k};return;}this.sel=null;this.rubbed(k);}};

 /* ================= time ================= */
 g.update=function(dt){const rt=this.rt,sp=Math.max(0.8,rt.speed());if(this.ph!==this.was){this.was=this.ph;this.phT=0;}this.phT+=dt;/* long enough to read, with the sound off too */const over=min=>!(rt.talkT>0)&&this.phT>=min&&(this.w-=dt)<=0;if(!this.sized&&this.it)this.fit(rt.c);
  if(this.clap>0){const a=Math.floor(this.clap*9);this.clap-=dt;if(Math.floor(this.clap*9)!==a)Sound.tone(rnd(900,1500),0.03,'square',0.018,rnd(300,500));}
  if(this.talk&&this.talk.t){this.talk.t-=dt;if(this.talk.t<=0)this.talk=null;}this.smear.forEach(s=>{s.t+=dt;});this.smear=this.smear.filter(s=>s.t<4);this.dx*=Math.pow(0.001,dt);for(const q of this.notes)q.t+=dt;
  const e=1-Math.pow(0.00002,dt);for(const k of this.toks){k.x+=(k.tx-k.x)*e;if(k.wr<1&&this.ph!=='walk'&&this.ph!=='write'){k.wr=Math.min(1,k.wr+dt*7/Math.max(2,k.t.length)*1.6);if(Math.random()<dt*16)Sound.tone(rnd(1500,2100),0.02,'triangle',0.02);}}if(this.tailTx!=null)this.tailX+=(this.tailTx-this.tailX)*e;
  for(const s of this.tray)if(s.pop>0)s.pop-=dt;const m=this.man,cl=rt.turn&&rt.turn.clock;
  if(rt.ending&&!this.over&&(this.ph==='gap'||this.ph==='off')){this.toks=[];this.it=null;}/* out of hearts: the card is coming */
  else if(this.ph==='gap'){this.w-=dt;if(this.w<=0)this.start();}
  else if(this.ph==='walk'){if(cl)cl.t=cl.max;m.x=Math.max(586,m.x-190*sp*dt);if(m.x<=586&&!(rt.talkT>0)){this.ph='write';}}
  else if(this.ph==='write'){if(cl)cl.t=cl.max;const all=this.toks.reduce((a,k)=>a+k.t.length,0);this.wrote+=dt*(rt.turn&&rt.turn.demo?20:24)*sp;let n=this.wrote;for(const k of this.toks){k.wr=Math.max(0,Math.min(1,n/k.t.length));n-=k.t.length;}
   if(Math.random()<dt*22)Sound.tone(rnd(1500,2100),0.02,'triangle',0.02);if(this.wrote>=all+2)this.ask();}
  else if(this.ph==='chalk'){if(this.toks.every(k=>k.wr>=1)){this.w-=dt;if(this.w<=0){const f=this.then;this.then=null;f&&f();}}}
  else if(this.ph==='oops'){if(over(1.5)){const f=this.back;this.back=null;f&&f();this.talk=null;this.mood=0;this.ph='play';this.lay();}}
  else if(this.ph==='read'||this.ph==='late'){if(this.ph==='read')this.rdT+=dt;if(over(this.ph==='late'?2.4:0.5+this.it.say.length*0.05)){if(this.film&&this.ph==='read'){this.sing();return;}this.toks.forEach(k=>this.cloud(k.x+k.w/2,k.w));this.ph='off';this.w=0.4/sp;this.talk=null;this.tray=[];}}
  else if(this.ph==='sing'){this.tune(dt);if(this.sgT>this.sgN*this.beat+0.55&&!(rt.talkT>0)){this.toks.forEach(k=>this.cloud(k.x+k.w/2,k.w));this.ph='off';this.w=0.4/sp;this.talk=null;this.tray=[];}}
  else if(this.ph==='off'){this.w-=dt;if(this.toks.length){this.toks=[];this.it=null;}m.x+=240*sp*dt;if(this.w<=0&&m.x>690){this.start();}}
  else if(this.ph==='end'){if(over(2)&&!this.ended){this.ended=true;rt.endRound();}}
  this.auto(dt);this.fin.step(dt);};
 /* the film: Miss Bell says the line, and the whole class sings it: a note for every word, the word lights up with it */
 g.sing=function(){this.ph='sing';this.sgT=this.sung?-0.1:-0.9;this.sgN=this.toks.filter(k=>k.t!==',').length;this.beat=0.3/Math.max(0.9,this.rt.speed());this.at=-1;this.mood=2;this.clap=0;if(!this.sung)this.talk={s:FSAY.sing};S.speak(this.rt,(this.sung?[]:[[BELL,FSAY.sing]]).concat([[BELL,this.it.say]]));this.sung++;};
 g.tune=function(dt){this.sgT+=dt;const n=this.sgN,i=Math.floor(this.sgT/this.beat);
  if(i!==this.at&&i>=0&&i<n){this.at=i;const T=[523,587,659,784,880,784,659,587],f=i===n-1?1047:T[i%8],d=i===n-1?0.4:0.2;Sound.tone(f,d,'triangle',0.07);Sound.tone(f/2,d,'sine',0.05);Sound.tone(f*1.26,d,'triangle',0.025);
   const x0=[172,252,332,412,492];for(const x of [x0[(i*2)%5],x0[(i*2+3)%5]])this.notes.push({x:x+rnd(-14,14),y:this.classY-2,t:0,k:i%2,c:pick([SUN,'#ffffff','#a8e0c0'])});if(i%2===0)this.notes.push({x:this.man.x+(i%4?14:-14),y:this.feet-122,t:0,k:1,c:SUN});}};
 g.note=function(c,q){const a=Math.min(1,q.t*8)*Math.max(0,1-Math.max(0,q.t-0.7)/0.5),x=Math.round(q.x+Math.sin(q.t*5)*5),y=Math.round(q.y-q.t*34);if(a<=0)return;c.globalAlpha=a;for(const [d,f] of [[1.5,INK],[0,q.c]]){step(c,x-5-d,y-4-d,9+d*2,7+d*2,f);R(c,x+1.5-d,y-20-d,2.5+d*2,18+d*2,f);if(q.k){step(c,x+9-d,y-6-d,9+d*2,7+d*2,f);R(c,x+15.5-d,y-22-d,2.5+d*2,18+d*2,f);R(c,x+1.5-d,y-22-d,16.5+d*2,4+d*2,f);}else{R(c,x+4-d,y-20-d,3+d*2,4+d*2,f);R(c,x+6-d,y-17-d,3+d*2,5+d*2,f);}}c.globalAlpha=1;};
 /* the example and the checks: the same finger moves she makes */
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.talkT>0||rt.lockT>0||this.toks.some(k=>k.wr<1))return;
  this.act+=dt;const demo=rt.turn.demo;if(this.act<(demo?0.6:0.4))return;this.act=0;const it=this.it,bad=!!(rt.auto&&rt.err&&!demo&&Math.random()<rt.err),v=demo?380:560,ly=this.ly;
  const rub=k=>{const x=k.x+k.w/2,r=Math.max(16,k.w/2-6),h=this.home,q=[[h.x,h.y,0.1],[x,ly,0.05]];for(let i=0;i<16;i++)q.push([x+(i%2?r:-r),ly+(i%3-1)*7]);f.x=h.x;f.y=h.y+30;f.go(q,null,v);};
  const drag=(x,y,i)=>{const sp=this.spots(this.open0()),o=this.open0(),tx=o&&o.i===i?sp.gx+o.w/2:i<sp.length?sp[i].x-2:sp.tail+8;f.x=x;f.y=y+34;f.go([[x,y,0.12],[tx,ly+6,0.3]],null,v);};
  if(bad&&this.gap<0&&Math.random()<0.4){const o=this.toks.filter(k=>!k.wrong&&k.t!==',');rub(pick(o));return;}
  if((it.kind==='swap'&&this.gap<0||it.kind==='extra')&&!bad){rub(this.toks.find(k=>k.wrong));return;}
  if(it.kind==='order'&&!bad){const k=this.toks.find(o=>o.far),i=it.i;this.held={k:'word',tok:k,idx:-1};const sp=this.spots(null);this.held=null;f.x=k.x+k.w/2;f.y=ly+34;f.go([[f.x,ly,0.12],[f.x,ly+22],[i<sp.length?sp[i].x+2:sp.tail+8,ly+20,0.3]],null,v);return;}
  const n=this.tray.findIndex(s=>bad?s.t!==it.word:s.t===it.word),s=this.tray[n];if(!s)return;drag(s.x+s.w/2,s.y+SH/2,it.kind==='miss'?it.i:this.gap>=0?this.gap:1);};

 /* ================= the picture ================= */
 /* the painted classroom: her desk stands nearer the left edge, the board is made bigger from its own painted frame, and the
    wall and the floor go on to fill any screen */
 g.room=function(c){const v=this.rt.vw,im=pic(A),key=(im?1:0)+'|'+v.W+'|'+v.H+'|'+v.S;
  if(!this._bg||this._bg.key!==key){const cv=document.createElement('canvas');cv.width=Math.ceil(v.W*v.S);cv.height=Math.ceil(v.H*v.S);const q=cv.getContext('2d');q.setTransform(v.S,0,0,v.S,v.l*v.S,0);q.imageSmoothingEnabled=false;R(q,-v.l-1,0,Math.ceil(v.W)+2,Math.ceil(v.H),'#b5714a');
   if(im){const oy=this.oy,H=Math.ceil(v.H),col=(sx,sw,dx,fx)=>{q.save();if(fx){q.translate(dx+sw,0);q.scale(-1,1);}else q.translate(dx,0);q.drawImage(im,sx,0,sw,360,0,oy,sw,360);
     if(oy>0){q.save();q.scale(1,-1);q.drawImage(im,sx,0,sw,oy,0,-oy,sw,oy);q.restore();}for(let y=oy+360,k=0;y<H;y+=70,k++){q.save();if(k%2===0){q.translate(0,y+70);q.scale(1,-1);q.drawImage(im,sx,290,sw,70,0,0,sw,70);}else q.drawImage(im,sx,290,sw,70,0,y,sw,70);q.restore();}q.restore();};
    if(v.l>SHIFT)col(0,640,-SHIFT-640,true);col(0,406,-SHIFT);if(v.W-v.l>640)col(0,640,640,true);col(406-SHIFT,640-406+SHIFT,406-SHIFT);
    /* plain bricks where the painting's own smaller board showed above the big one */
    q.save();q.beginPath();q.rect(BX+4,0,BW-8,BY+8);q.clip();for(let x=BX+4;x<BX+BW;x+=172)col(466,172,x);q.restore();
    this.board(q,im);}
   this._bg={cv,key};}
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(this._bg.cv,0,0);c.restore();};
 const SHIFT=54;
 /* the painting's own blackboard (frame 201-463 x 21-161), its corners kept, its sides made longer */
 g.board=function(q,im){const X=BX,Y=BY,W=BW,H=this.bh,l=14,t=12,b=16,sx=201,sy=21,sw=262,sh=140,p=(a,b0,w,h,x,y,W2,H2)=>q.drawImage(im,a,b0,w,h,x,y,W2,H2);
  q.globalAlpha=0.3;step(q,X+3,Y+6,W,H-4,'#1a0c05');q.globalAlpha=1;q.imageSmoothingEnabled=true;q.imageSmoothingQuality='high';
  p(sx+l,sy+t,sw-2*l,sh-t-b,X+l,Y+t,W-2*l,H-t-b);q.imageSmoothingEnabled=false;
  p(sx+l,sy,sw-2*l,t,X+l,Y,W-2*l,t);p(sx+l,sy+sh-b,sw-2*l,b,X+l,Y+H-b,W-2*l,b);p(sx,sy+t,l,sh-t-b,X,Y+t,l,H-t-b);p(sx+sw-l,sy+t,l,sh-t-b,X+W-l,Y+t,l,H-t-b);
  p(sx,sy,l,t,X,Y,l,t);p(sx+sw-l,sy,l,t,X+W-l,Y,l,t);p(sx-4,sy+sh-b,l+4,b,X-4,Y+H-b,l+4,b);p(sx+sw-l,sy+sh-b,l,b,X+W-l,Y+H-b,l,b);};
 g.person=function(c,look,x,y,row,fr){const im=pic(C+'char-'+look+'-walk.png');S.blob(c,x,y-4,24,0.3);if(im){c.imageSmoothingEnabled=false;c.drawImage(im,(fr||0)*48,(row||0)*64,48,64,Math.round(x)-48,Math.round(y)-124,96,128);}};
 /* a wobbly chalk ring round the place */
 g.ring=function(c,x,y,rx,ry,t){c.strokeStyle=SUN;c.lineCap='round';for(let n=0;n<2;n++){c.globalAlpha=(n?0.55:0.95);c.lineWidth=n?1.6:2.6;c.beginPath();for(let a=-0.3;a<6.35;a+=0.25){const r=1+0.035*Math.sin(a*3+n*2)+n*0.05-0.012*a,p=[x+Math.cos(a-1.9)*rx*r,y+Math.sin(a-1.9)*ry*r];a<=-0.3?c.moveTo(p[0],p[1]):c.lineTo(p[0],p[1]);}c.stroke();}c.globalAlpha=1;c.lineWidth=1;c.lineCap='butt';};
 g.word=function(c,k,x,y,o){if(k.gone||!(k.wr>0))return;if(!k.cv)this.paint(k);const w=k.cw,h=k.h,s=this.rt.vw.S,rv=k.wr<1?Math.max(1,(k.w+4)*k.wr):w;c.imageSmoothingEnabled=false;
  c.drawImage(k.cv,0,0,rv*s,h*s,x-4,Math.round(y-h/2),rv,h);
  if(o&&o.col){/* the same chalk, in another colour */const q=this._tint||(this._tint=document.createElement('canvas'));q.width=k.cv.width;q.height=k.cv.height;const z=q.getContext('2d');z.drawImage(k.cv,0,0);z.globalCompositeOperation='source-in';z.fillStyle=o.col;z.fillRect(0,0,q.width,q.height);c.drawImage(q,0,0,rv*s,h*s,x-4,Math.round(y-h/2),rv,h);}
  if(k.wr<1)this.chalk(c,x+rv-3,y+2);};
 g.chalk=(c,x,y)=>{c.save();c.translate(x,y);c.rotate(0.6);R(c,-2.5,-15,6,16,INK);R(c,-1.5,-14,4,14,'#ffffff');R(c,1,-14,1.5,14,'#cfd8d2');c.restore();};
 /* the duster: a block of the board's own painted wood on a thick felt */
 g.duster=function(c,x,y,a,held){const im=pic(A);x=Math.round(x);y=Math.round(y);c.save();c.translate(x,y);if(a)c.rotate(a);if(held){c.globalAlpha=0.3;step(c,-DW/2+3,-DH/2+7,DW,DH,'#0c1c14');c.globalAlpha=1;}
  step(c,-DW/2,-DH/2,DW,DH,INK);R(c,-DW/2+2,2,DW-4,DH/2-4,'#d9d2c0');for(let i=0;i<13;i++)R(c,-DW/2+4+i*4,3,1.5,DH/2-6,'#b7ad97');R(c,-DW/2+2,DH/2-5,DW-4,3,'#f7f8f2');
  if(im){c.imageSmoothingEnabled=false;c.drawImage(im,230,150,DW-4,9,-DW/2+2,-DH/2+2,DW-4,15);}else R(c,-DW/2+2,-DH/2+2,DW-4,15,'#a5652f');R(c,-DW/2+3,-DH/2+2,DW-6,1.5,'#dc9a5a');R(c,-DW/2+2,1,DW-4,1.5,INK);c.restore();};
 g.slate=function(c,s,x,y,o){o=o||{};const w=s.w;panel(c,x,y,w,SH,GREEN,{line:o.lit?GOLD:INK,lip:o.lit?GOLD:'#c98647',foot:'#8a4f28'});c.strokeStyle='#a9683a';c.lineWidth=3;c.strokeRect(x+4,y+4.5,w-8,SH-10);c.lineWidth=1;R(c,x+6,y+6.5,w-12,1.5,'#1f4035');
  if(!s.out||o.word)text(c,s.t,x+w/2,y+SH/2-0.5,this.tz||27,o.lit?SUN:CHALK,'center','J');};
 /* the class sits with its back to us, and claps */
 g.klass=function(c,t){const who=['omar','lucia','yuki','pierre','pablo'],x0=172,gp=80,y=this.classY;who.forEach((k,i)=>{if(this.man&&this.man.who===k&&this.ph!=='gap'&&this.ph!=='end')return;const x=x0+i*gp,hop=this.clap>0?Math.abs(Math.sin(t*9+i*1.3))*5:0,sway=this.ph==='sing'?Math.round(Math.sin(this.sgT/this.beat*Math.PI/2)*5):0,im=pic(C+'char-'+WHO[k].look+'-walk.png');
   if(im){c.imageSmoothingEnabled=false;c.drawImage(im,0,192,48,64,x-48+sway,Math.round(y-hop)-6,96,128);}
   if(this.clap>0&&Math.sin(t*18+i*2)>0){c.strokeStyle=SUN;c.lineWidth=2.5;for(const a of[-0.9,-0.45,0,0.45,0.9]){const px=x+Math.sin(a)*34,py=y-hop+14-Math.cos(a)*22;c.beginPath();c.moveTo(px,py);c.lineTo(px+Math.sin(a)*7,py-Math.cos(a)*7);c.stroke();}c.lineWidth=1;}});};
 /* on the count of sentences: a little blackboard */
 g.countPic=(c,x,y)=>{step(c,x,y+3,19,16,INK);step(c,x+1,y+4,17,14,'#c98647');R(c,x+3,y+6,13,10,GREEN);R(c,x+5,y+9,6,1.5,CHALK);R(c,x+5,y+12,9,1.5,CHALK);};

 g.draw=function(c,t){const rt=this.rt,it=this.it,ly=this.ly,h=this.held,turn=rt.turn,live=this.live();this.room(c);
  /* Miss Bell at her desk: she sits behind it */
  const im=pic(C+'soft-may.png'),talking=rt.speaking>0&&this.ph!=='read'&&rt.talkT>0&&!(this.ph==='sing'&&this.mood>1&&Math.floor(t*4)%2),f=talking?[2,0,3,0][Math.floor(t*8)%4]:this.mood>1?4:this.mood<-1?5:(t%3.7)>3.55?1:0,bz=112;
  if(im){c.save();c.beginPath();c.rect(-40,0,200,this.desk+1);c.clip();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,f*256,0,256,256,26,this.desk+2-bz-(this.mood>1?Math.round(Math.abs(Math.sin(t*6))*2):0),bz,bz);c.imageSmoothingEnabled=false;c.restore();}
  const bg=pic(A);if(bg)c.drawImage(bg,157,163,18,20,157-SHIFT,163+this.oy,18,20);
  /* chalk dust left on the board */
  for(const s of this.smear){c.globalAlpha=0.09*(1-s.t/4);for(const r of s.r)R(c,s.x+r[0]-r[2]/2,ly+r[1],r[2],r[3],'#ffffff');}c.globalAlpha=1;
  if(it&&this.sized&&this.ph!=='off'){
   /* where the words have slid apart */
   const op=h&&h.idx>=0?h:null,gx=this.gx,gw=this.openW;
   if(gx!=null&&gw&&(op||this.gap>=0||live)){c.globalAlpha=op?1:0.75;for(let x=0;x<gw-2;x+=9)R(c,gx+x,ly+this.fs*0.42,6,2.4,op?SUN:CHALK);c.globalAlpha=1;}
   if(op){c.globalAlpha=0.35;text(c,h.k==='slate'?this.tray[h.i].t:h.tok.t,gx,ly,this.fs,SUN,'left','J');c.globalAlpha=1;}
   /* which scene of the script this line is from */
   if(it.scene&&this.level<3||it.scene&&turn&&turn.done){c.globalAlpha=0.75;text(c,'Scene '+it.scene,BX+BW-24,BY+25,15,CHALK,'right');c.globalAlpha=1;}
   const n=this.toks.length,at=this.ph==='read'?this.rdT/(0.35+it.say.length*0.05)*n:this.ph==='sing'&&this.sgT>0?(()=>{const b=this.sgT/this.beat;let j=-1;for(let i=0;i<n;i++){if(this.toks[i].t!==',')j++;if(j>=b)return i;if(j+1>b)return i+(b-j)*0.98;}return n;})():-1;
   this.toks.forEach((k,i)=>{if(h&&h.tok===k&&h.k==='word')return;const lift=this.sel&&this.sel.tok===k?-5:0,hop=at>i&&at<i+1?-3:0;this.word(c,k,k.x,ly+lift+hop,{col:k.bad?'#ff9c8e':at>i||lift||k.fresh&&(this.ph==='late'||this.ph==='chalk')?SUN:null});
    if(k.bad&&k.wr>=1){c.strokeStyle='#ff9c8e';c.lineWidth=2.5;c.beginPath();for(let x=0;x<=k.w;x+=4)x?c.lineTo(k.x+x,ly+this.fs*0.48+(x/4%2?2:-2)):c.moveTo(k.x,ly+this.fs*0.48-2);c.stroke();c.lineWidth=1;}});
   if(this.toks.every(k=>k.wr>0.5)&&!(h&&h.k==='x'))text(c,it.tail,this.tailX,ly,this.fs,at>=n?SUN:CHALK,'left','J');
   /* the ring round the place, and for a word in the wrong place the spot it goes to */
   if(live&&this.show()&&!op){const k=this.toks.find(o=>o.wrong||o.far);if(k&&!(h&&h.tok===k&&h.k==='word'))this.ring(c,k.x+k.w/2,ly,k.w/2+8,this.fs*0.62,t);else if(gx!=null&&!k)this.ring(c,gx+gw/2,ly,gw/2+(glue(it.word)?-5:3),this.fs*0.62,t);
    if(it.kind==='order'&&k&&(this.glow||this.tries)){const o=this.toks.filter(q=>q!==k)[it.i],x=(o?o.x:this.tailX)-this.sp/2,b=Math.round(Math.sin(t*6)*2);c.strokeStyle=SUN;c.lineWidth=3;c.beginPath();c.moveTo(x-7,ly+this.fs*0.6+10+b);c.lineTo(x,ly+this.fs*0.6+2+b);c.lineTo(x+7,ly+this.fs*0.6+10+b);c.stroke();c.lineWidth=1;}}
  }
  /* the tray: chalk words on little slates, and the duster */
  this.tray.forEach((s,i)=>{if(s.gone&&this.ph==='off')return;if(h&&h.k==='slate'&&h.i===i)return;const on=this.sel&&this.sel.k==='slate'&&this.sel.i===i,lit=on||live&&this.glow&&s.t===it.word&&it.kind!=='extra'&&(it.kind!=='swap'||this.gap>=0)&&Math.sin(t*7)>-0.4;c.globalAlpha=s.gone||s.out?0.45:1;this.slate(c,s,s.x,s.y-(on?6:0)+Math.round(Math.max(0,s.pop)*30),{lit});c.globalAlpha=1;});
  if(!(h&&h.k==='duster')){const need=live&&this.gap<0&&this.show()&&(it.kind==='swap'||it.kind==='extra')&&!h,b=need||this.sel&&this.sel.k==='duster'?Math.round(Math.abs(Math.sin(t*4))*4):0;this.duster(c,this.home.x,this.home.y-b,0,false);}
  /* the classmate who wrote it */
  const m=this.man;if(m&&m.x<680){const go=this.ph==='walk'&&m.x>587||this.ph==='off',fr=go?Math.floor(t*9)%4:0,read=this.ph==='read'||this.ph==='sing';this.person(c,WHO[m.who].look,m.x,this.feet-(read?Math.round(Math.abs(Math.sin(t*7))*3):0),go?(this.ph==='off'?2:1):this.ph==='write'?1:0,fr);
   if(!go){if(WHO[m.who].t)plate(c,WHO[m.who].t,m.x,this.feet-1);if(this.ph==='read')P.say(c,'',m.x,this.feet-118,{t,on:true,max:634});}}
  this.klass(c,t);if(this.notes.length){this.notes=this.notes.filter(q=>q.t<1.3);this.notes.forEach(q=>this.note(c,q));}
  /* what Miss Bell says, beside her head */
  if(this.talk)this.says(c,this.talk.s,true,null);else if(it&&(this.ph==='play'||this.ph==='chalk'&&!turn.done))this.says(c,this.asks()?it.q:turn.missed&&(it.kind==='extra'||it.kind==='order')?it.say:it.gap,rt.written(turn)&&!(it.kind==='extra'&&!turn.hint&&!turn.missed)||turn.missed,S.left(rt));
  /* what she holds */
  if(h){if(h.k==='slate')this.slate(c,this.tray[h.i],Math.round(h.hx-this.tray[h.i].w/2),Math.round(h.hy-SH/2),{word:true});else if(h.k==='duster')this.duster(c,h.hx,h.hy,Math.max(-0.16,Math.min(0.16,this.dx*0.02)),true);
   else{c.save();c.translate(0,-3);this.word(c,h.tok,Math.round(h.hx-h.tok.w/2),h.hy,{col:SUN});c.restore();}}
  this.fin.draw(c);};
 g.says=function(c,s,shown,p){S.beside(c,this.rt,{x:118,y:BY+2+Math.round((this.desk-171)*0.3),lines:[{s}],shown,p,ty:16});};
 /* every line this game can say, for the voice list (game/tools/minigame-lines.js) */
 g.allLines=function(){const out=[],seen={},add=(v,s)=>{if(!seen[v+s]){seen[v+s]=1;out.push([v,s]);}};Object.values(SAY).forEach(s=>add(BELL,s));Object.values(Q).forEach(s=>add(BELL,s));ITEMS.forEach(it=>{add(BELL,it.say);add(WHO[it.who].v,it.say);});
  /* the film: her ten lines */Object.values(FSAY).concat(Object.values(CUE)).forEach(s=>add(BELL,s));LINES.forEach(it=>{add(BELL,it.say);add(WHO[it.who].v,it.say);});return out;};
 return g;
});
})();
