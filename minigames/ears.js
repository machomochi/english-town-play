/* EnglishTown mini-game: Hearing Check (the clinic, with Nurse Amy). Rebuilt 22 December 2026: a real hearing test.
   Amy gives her one word to listen for ("sheep"). She presses Start when she is ready, and people from town say a line of words
   that sound nearly the same, one after another: ship, sheep, sheep, seat. She presses the big button only when she hears HER
   word, and does nothing for the others. One line of words is one question.
   Letting her word go by, or pressing on another one, is the English mistake (a heart, once per line). Then the line stops and she
   hears the two words one after the other, in the same voice, with both cards; then the line goes on, with her word in it again.
   A second mistake ends the line, and the word comes back later. Doing nothing loses; so does pressing every time.
   So it doesn't get monotone: a slow start, then a line with a double (sheep, sheep), one where a different person says each word,
   one where her word changes halfway ("Now a new word."), and a noisy waiting room at the end. The gaps get shorter as it goes on,
   but there is always more than a second to press after a word has been said, and she may press while it is still being said.
   Levels: 1 her word is written on the card, with its picture; 2 the picture, written in the first half, a longer line; 3 she only
   hears her word at the start (the card shows an ear), and the voice changes with every word.
   The pairs and their order live in curriculum/pairs.csv (game/levels/pairs.js, window.EAR_PAIRS), never here: n and l (night,
   light), l and r, i and ee (ship, sheep), th, v and w, the end sound, a and u. The first rounds have the first three sounds; one
   more joins every two rounds played (S.games.ears, kept by the runner). Hearing a pair from many voices is what trains the ear.
   The clock: clock:[0,l1,l2,l3] is how long she has after each word. The game counts it itself, because for most words the right
   answer is to let the time run out, which the runner's own clock would call a mistake. It waits for the recording to end.
   Many pair words are not curriculum words (sheep, lap): the runner keeps only the ones that are for her word memory.
   Needs minigames.js, parts.js and stage.js first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,rnd,Sound,pic}=L,{R,step,text,textW,panel,wood,INK,GOLD,TEAL,RED}=P;
const A='assets/characters/',ROOM='assets/world/room-clinic.png',AMY=A+'soft-nurse.png';
/* who says the words: people she knows, each with their own talking portrait (6 frames: still, blink, talk, wide, happy, worried) */
const WHO=[{v:'ben',art:'barista'},{v:'may',art:'may'},{v:'bf',art:'him'},{v:'coco',art:'boutique-owner'}];
const SAY={word:'Listen for this word.',how:'Press when you hear it.',swap:'Now a new word.',noise:"It's noisy today. Listen carefully!",
 miss:'That was your word.',other:'That one was different.',good:['Very good!','Well done!','Good!'],again:"Let's try again!"};
const LO=1.2; /* she always has at least this long after a word */
const pairs=()=>Array.isArray(window.EAR_PAIRS)?window.EAR_PAIRS.filter(p=>p&&p.a&&p.b&&p.c):[];
/* a picture only when the word has a card (a curriculum word marked pic) */
const hasPic=t=>{const D=(window.DATA&&DATA.WORDS)||{},d=D[t];return !!(d&&!d.col&&d.pic===true);};
/* a round thing in pixel steps */
function disc(c,x,y,r,col){c.fillStyle=col;x=Math.round(x);y=Math.round(y);for(let j=-r;j<r;j+=2){const w=Math.round(Math.sqrt(Math.max(0,r*r-(j+1)*(j+1)))/2)*2;if(w)c.fillRect(x-w,y+j,w*2,2);}}

MiniGames.titles.ears='Hearing Check';
MiniGames.register('ears',function(){
 const g={view:{minH:288},voice:'amy',rulebook:true,controls:'tap',clock:[0,1.7,1.7,1.6],cfg:{warm:1,rush:3},minWords:6,maxWords:8,title:'HEARING CHECK',capX:402,
  card:{art:'nurse',face:A+'spring-nurse.png',host:'Nurse Amy',goal:'Press only when you hear your word.'}};
 g.makeWords=function(list,ctx,opts){const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.cfg={warm:1,rush:[0,3,4,4][lv]};
  const s=window.ET&&ET.S&&ET.S(),gs=s&&s.games&&s.games.ears,played=gs?(gs.n|0):0,C=[];pairs().forEach(p=>{if(C.indexOf(p.c)<0)C.push(p.c);});
  const open=Math.max(1,Math.min(C.length,3+Math.floor(played/2))),newest=C[open-1],used={},out=[];
  /* two pairs of the newest sound (the very first round starts with ship and sheep), then older sounds; a pair with a picture sooner */
  const of=c=>{const q=pairs().filter(p=>p.c===c);return played?shuffle(q).sort((a,b)=>hasPic(b.a)+hasPic(b.b)-hasPic(a.a)-hasPic(a.b)+rnd(-1.4,1.4)):q;};
  const add=(p,isNew)=>{if(!p||used[p.a]||used[p.b])return false;used[p.a]=used[p.b]=1;[[p.a,p.b],[p.b,p.a]].forEach(([t,o])=>{const w={id:t,t,c:p.c,other:o,isNew};if(!hasPic(t))w.draw=(c,x,y,z)=>{c.save();c.translate(x,y);c.scale(z,z);P.speaker(c,1,1,true,0.4);c.restore();};out.push(w);});return true;};
  let n=0;for(const p of of(newest))if(n<2&&add(p,true))n++;
  const old=shuffle(C.slice(0,open-1));for(let k=0;out.length<(lv===1?6:8)&&k<12;k++)add(pick(of(old[k%old.length]||newest)),false);
  return out;};
 g.init=function(rt){this.rt=rt;this.ph='gap';this.w=0.4;this.nth=0;this.nr=0;this.q=null;this.i=0;this.lastV=null;this.wv=[];this.wt=0;this.vo=0;this.voD=1;this.vs=1;this.talking=false;this.tid=0;this.down=0;this.mood='';this.moodT=0;this.act=0;this.flip=1;this.shine=0;this.bub=null;this.hum=0;this.beat=0;this.fin=new S.Finger(this);
  S.preload([ROOM,AMY,S.card('ear')].concat(WHO.map(q=>A+'soft-'+q.art+'.png'),rt.words.filter(w=>hasPic(w.t)).map(w=>S.card(w.t))));this.onView(rt.vw);};
 /* the shape of the round: the runner's phases stay, this only says which word belongs to which line, so every pair is heard from
    both sides (ship among sheep, then sheep among ship) */
 g.begin=function(){const rt=this.rt,W=rt.words,P2=[];for(let i=0;i+1<W.length;i+=2)P2.push(Math.random()<0.5?[W[i],W[i+1]]:[W[i+1],W[i]]);
  const a=P2.slice(2).concat(P2.slice(0,2)); /* warm up on an older sound */
  const seq=[a[0][0],P2[0][0],P2[1][0],P2[0][1],a[0][1],P2[1][1],(a[1]||a[0])[0]];let k=0;
  rt.dir.q.forEach(t=>{if(t.demo)t.word=P2[0][1];else t.word=seq[k++%seq.length];});};
 /* Amy at her desk on the left, the machine on the right, her word on a card between them */
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),ex=Math.max(0,fl-288);const dk=Math.round(60+ex*0.12);this.desk=fl-dk;
  const mh=Math.round(Math.min(252,fl-14-91)),my=Math.round(fl-14-mh);this.m={x:212,y:my,w:420,h:mh};
  const r=2*Math.round(Math.min(72,(mh-54)/2)/2);this.b={x:this.m.x+this.m.w-20-r,y:my+Math.round((mh+12)/2),r};
  const sx=this.m.x+14,sw=this.b.x-r-16-sx;this.scr={x:sx,y:my+28,w:sw,h:mh-28-46};
  this.am=Math.round(Math.min(256,182+ex*0.5));this.ax=Math.round(100-this.am/2);this.ay=this.desk+6-this.am;
  /* the card stands in front of her, under her chin */const chin=this.ay+this.am*0.79,ch=Math.round(Math.min(128,fl-9-chin)),cw=ch<112?142:112;this.cd={x:Math.round(100-cw/2),y:fl-9-ch,w:cw,h:ch};};

 /* ---------- talking: the word's end is what starts her time ---------- */
 g.tell=function(parts,slow){const rt=this.rt,id=++this.tid;this.parts=parts;this.slow=slow;const n=parts.reduce((a,p)=>a+p[1].length,0);this.voD=this.vo=Math.min(4,0.55+0.05*n);this.vs=rnd(1,90);
  const p=S.speak(rt,parts,slow);this.talking=!rt.opts.silent;this.cap=9;this.sid=rt.sayId;p.then(()=>{if(this.tid===id)this.talking=false;});};
 g.amy=function(parts,s){this.who=null;this.bub=s;this.tell(parts.map(q=>['amy',q]));};
 g.say=function(k,slow){this.who=k.who;this.tell([[k.who.v,k.w]],slow);};

 /* ---------- one line of words ---------- */
 g.newLine=function(t){const lv=this.level,W=this.rt.words,ph=t.phase;let kind='',n=5;
  if(t.demo){kind='demo';n=3;}else if(ph==='warm')n=4;else if(ph==='finale')kind='noise';
  else if(ph==='rush'){const r=this.nr=(this.nr|0)+1;kind=['double','voices','swap','noise'][(r-1)%4];}
  if(kind&&kind!=='demo')n=lv===1?6:7;
  this.kind=kind;this.word=t.word;this.bad=0;this.i=-1;const chance=[0,0.8,0.65,0.55][lv];
  const near=shuffle(W.concat(pairs().filter(p=>p.c===t.word.c).flatMap(p=>[{t:p.a,c:p.c},{t:p.b,c:p.c}]))).filter(o=>o.c===t.word.c&&o.t!==t.word.t&&o.t!==t.word.other);
  const seg=(w,n,hits,dbl)=>{const o=[];for(let i=0;i<hits;i++)o.push(1);while(o.length<n)o.push(0);let s=o;
    for(let k=0;k<40;k++){s=shuffle(o);const j=s.join('');if(!/0000|111/.test(j)&&!!/11/.test(j)===!!dbl&&(n<4||j[0]==='0'||Math.random()<0.5))break;}
    let k=0,first=true;return s.map(h=>{if(h)return {w:w.t,hit:true};const p=first||Math.random()<chance||!near.length;first=false;return {w:p?w.other:near[k++%near.length].t,hit:false};});};
  let q;if(kind==='demo')q=[{w:t.word.other,hit:false},{w:t.word.t,hit:true},{w:t.word.other,hit:false}];
  else if(kind==='swap'){const h=Math.ceil(n/2),o=W.find(x=>x.t===t.word.other);q=seg(t.word,h,pick([1,2]),false);const b=seg(o,n-h,pick([1,1,2]),false);b[0].swap=o;q=q.concat(b);}
  else q=seg(t.word,n,n>5?pick([2,3]):2,kind==='double'||kind==='noise'&&Math.random()<0.5);
  const each=kind==='voices'||kind==='noise'&&lv>1||lv===3&&ph!=='warm'&&!t.demo;let v=null;
  q.forEach((k,i)=>{if(!v||each&&!(k.hit&&q[i-1].hit&&kind==='double'))v=pick(WHO.filter(x=>x!==(v||this.lastV)));k.who=v;k.st='';});this.lastV=v;
  this.q=q;this.trap=!t.demo&&this.rt.auto&&this.rt.err&&Math.random()<this.rt.err?Math.floor(Math.random()*3):-1;
  this.who=null;this.mark=null;this.flip=0;this.teach=null;this.act=0;this.ph='intro';this.nth+=t.demo?0:1;
  const first=!t.demo&&this.nth===1;this.first=first;
  this.amy((kind==='noise'?[SAY.noise]:[]).concat([SAY.word,this.word.t],first||t.demo?[SAY.how]:[]),'word');};
 g.win=function(){return Math.max(LO,this.clock[this.level]/Math.max(0.6,this.rt.speed())*(this.rt.dir.slow?1.5:1));};
 g.live=function(){const t=this.rt.turn;return !!t&&!t.done&&!this.rt.noMore&&!this.rt.ending;};
 g.start=function(){this.ph='play';this.down=0.16;this.bub=null;Sound.place();this.go(0,0.55);};
 /* word i comes after w seconds */
 g.go=function(i,w){this.i=i;this.pre=w;this.el=0;const k=this.q[i];if(k&&k.swap){this.ph='swap';this.word=k.swap;this.flip=0;this.w=0.5;P.bell();this.amy([SAY.swap,this.word.t],'swap');}};
 g.next=function(){this.i+1<this.q.length?this.go(this.i+1,0.35/Math.max(0.8,this.rt.speed())):this.endLine();};
 g.press=function(){const rt=this.rt;if(!this.live())return false;if(this.ph==='ready'){this.start();return true;}if(this.ph!=='play')return false;
  this.down=0.16;const k=this.q[this.i];if(!k||this.pre>0||this.el<0.2||k.st){Sound.pop();return true;}
  if(k.hit){k.st='ok';this.wt=Math.min(this.wt,0.5);rt.test(k.w,true);rt.fxRight(this.b.x,this.b.y-this.b.r+20);this.moodT=0.9;this.mood='happy';this.shine=0.5;return true;}
  k.st='bad';this.wrong(k,false);return true;};
 /* the mistake: both words, one after the other, in the voice that said it */
 g.wrong=function(k,missed){const rt=this.rt,t=rt.turn;this.bad++;rt.test(this.word.id,false);if(!missed)rt.test(k.w,false);rt.fxWrong(this.b.x,this.b.y-this.b.r+20);if(!t.missed)rt.markMiss();
  if(rt.ending)rt.ending=5.5; /* out of hearts: she still hears the difference first */
  const mine={w:this.word.t,mine:true,who:k.who},not={w:missed?this.word.other:k.w,who:k.who};this.teach={a:missed?mine:not,b:missed?not:mine,n:-1,late:missed};this.mood='worried';this.moodT=1.4;this.ph='teach';this.w=0.4;
  this.amy([missed?SAY.miss:SAY.other],missed?'miss':'other');};
 g.teachStep=function(){const h=this.teach;h.n++;if(h.n<2){const k=h.n?h.b:h.a;this.say(k);this.w=0.55;return;}
  this.teach=null;this.who=null;this.bub=null;if(!this.live()){this.ph='over';return;}
  /* her word comes again in what is left of the line; after a second mistake the line is over */
  if(this.bad>1){this.endLine();return;}
  if(!this.q.slice(this.i+1).some(k=>k.hit)&&this.i+1>=this.q.length){const who=this.q[this.i].who;[0,1].forEach(j=>this.q.push({w:j?this.word.t:this.word.other,hit:!!j,who,st:''}));}
  else if(!this.q.slice(this.i+1).some(k=>k.hit)){const k=this.q[this.q.length-1];k.w=this.word.t;k.hit=true;}
  this.ph='play';this.go(this.i+1,0.7);};
 g.endLine=function(){const rt=this.rt,t=rt.turn,miss=t.missed;this.ph='end';this.who=null;this.hum=0;
  if(!miss){this.shine=1.2;this.mood='happy';this.moodT=1.6;rt.fxAt={x:this.b.x,y:this.b.y-this.b.r};if(!t.demo)P.bell();if(t.special)rt.fxHearts(this.b.x,this.b.y-this.b.r);}
  rt.endTurn();const s=t.demo?'':!miss?pick(SAY.good):t.phase==='finale'?'':SAY.again;this.w=(t.demo?0.7:1)/Math.max(0.8,rt.speed());if(s)this.amy([s],s);};

 /* hear: her word again before the line starts; in the line, the last word again (once). Hint: her word, shown and said slowly */
 g.onHear=function(){if(!this.live())return;const k=this.q&&this.q[this.i];if(this.ph==='intro'||this.ph==='ready'){this.ph='intro';this.amy([this.word.t],'word');}
  else if(this.ph==='swap')this.amy([this.word.t],'swap');else if(this.ph==='play'&&k&&!k.st&&!(this.pre>0)&&!k.re){k.re=1;this.say(k);this.wt=this.win();}};
 g.onHint=function(){const rt=this.rt,k=this.q&&this.q[this.i];if(!this.live()||rt.turn.hint)return;rt.hint();this.flip=0;this.shine=0.6;
  if(this.ph==='intro'||this.ph==='ready'){this.ph='intro';this.amy([this.word.t],'word');}
  else if(this.ph==='play'){this.ph='hint';this.w=0.4;this.amy([this.word.t],'word');}};

 /* ---------- her finger, or a key ---------- */
 g.onDown=function(x,y){const b=this.b;if(Math.hypot(x-b.x,y-b.y)>b.r+12)return false;return this.press();};
 g.onMove=function(){};g.onUp=function(){};
 g.onAct=function(){this.press();};
 g.targets=function(){const b=this.b;return this.live()&&(this.ph==='ready'||this.ph==='play')?[{id:'button',x:b.x-b.r-4,y:b.y-b.r-4,w:b.r*2+8,h:b.r*2+8}]:[];};
 g.pick=function(){this.press();};

 g.update=function(dt){const rt=this.rt,b=this.b;
  if(this.talking){this.cap-=dt;if(this.cap<=0)this.talking=false;else if(rt.sayId!==this.sid)this.tell(this.parts,this.slow);} /* she paused in the middle of a word: it is said again */
  if(this.vo>0)this.vo-=dt;if(this.down>0)this.down-=dt;if(this.moodT>0&&(this.moodT-=dt)<=0)this.mood='';if(this.flip<1)this.flip=Math.min(1,this.flip+dt*3.5);if(this.shine>0)this.shine-=dt;
  this.wave(dt);
  if(this.kind==='noise'&&this.q&&this.ph==='play'){this.hum-=dt;if(this.hum<=0){this.hum=rnd(0.18,0.34);Sound.tone(rnd(120,260),rnd(0.2,0.34),'sine',0.014,rnd(120,240));if(Math.random()<0.1)Sound.tone(rnd(1500,1900),0.08,'sine',0.008);}}
  const busy=this.talking||rt.talkT>0;
  switch(this.ph){
   case 'gap':if(rt.noMore||rt.ending)break;this.w-=dt;if(this.w<=0){const t=rt.nextTurn();if(t){t.clock=null;this.newLine(t);}else{this.ph='over';this.q=null;}}break;
   case 'intro':if(!busy){this.ph='ready';this.w=9;this.act=0;}break;
   case 'ready':this.w-=dt;if(this.w<=0)this.start();break; /* she didn't press Start: it starts by itself */
   case 'swap':if(!busy){this.w-=dt;if(this.w<=0){this.bub=null;this.ph='play';this.pre=0.4;}}break;
   case 'hint':if(!busy){this.w-=dt;if(this.w<=0){this.bub=null;this.ph='play';const k=this.q[this.i];if(k&&!k.st&&!(this.pre>0)){this.say(k,true);this.el=0;this.wt=this.win()*1.3;}}}break;
   case 'teach':if(!busy){this.w-=dt;if(this.w<=0)this.teachStep();}break;
   case 'end':if(!busy){this.w-=dt;if(this.w<=0){this.bub=null;this.ph='gap';this.w=0.3;}}break;
   case 'play':{const k=this.q[this.i];if(!k)break;if(this.pre>0){this.pre-=dt;if(this.pre<=0){this.say(k,rt.turn.phase==='warm'&&!rt.turn.demo&&this.level<2&&rt.dir.slow);this.el=0;this.wt=this.win();this.act=0;}break;}
    this.el+=dt;if(busy)break;this.wt-=dt;if(this.wt<=0){if(k.st)this.next();else if(k.hit){k.st='late';this.wrong(k,true);}else{k.st='pass';Sound.tone(420,0.05,'triangle',0.03);this.next();}}}
  }
  this.auto(dt);this.fin.step(dt);};
 /* the example and the checks press the same button with the same finger */
 g.auto=function(dt){const rt=this.rt,f=this.fin,b=this.b;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!f.busy()){f.x=b.x+b.r*0.55;f.y=b.y+b.r*0.7;}
  if(f.busy()||!this.live()||this.talking||rt.talkT>0)return;const press=()=>f.go([[b.x+8,b.y+14,0.12]],null,420);
  if(this.ph==='ready'){this.act+=dt;if(this.act>(rt.turn.demo?0.7:0.5)){this.act=0;press();}return;}
  const k=this.ph==='play'&&!(this.pre>0)&&this.q[this.i];if(!k||k.st||k.seen)return;this.act+=dt;if(this.act<0.3)return;k.seen=1;this.act=0;if(k.hit!==(this.i===this.trap))press();};

 /* ---------- the picture ---------- */
 /* the line on the machine's screen: a small beat like a heart's, and a wave for every word. Its shape is by chance, never the word's */
 g.wave=function(dt){this.wt2=(this.wt2||0)+dt*46*Math.max(0.8,Math.min(1.8,this.rt.speed()));while(this.wt2>=1){this.wt2--;this.beat=(this.beat+1)%44;const n=this.wn=(this.wn|0)+1;let a=0;
   if(this.vo>0&&this.who){const e=Math.sin(Math.PI*Math.min(1,Math.max(0,1-this.vo/this.voD)));a=e*(0.35+0.65*Math.abs(Math.sin(n*0.55+this.vs)*Math.cos(n*0.23+this.vs*2)));}
   else{const q=this.beat;a=q===0?0.16:q===1?0.42:q===2?0.3:q===3?0.1:0.03;}
   if(this.kind==='noise'&&this.ph==='play')a=Math.max(a,0.08+0.12*Math.random());
   this.wv.push([a,!!(this.vo>0&&this.who)]);if(this.wv.length>130)this.wv.shift();}};
 g.soft=function(c,src,f,x,y,z){const im=pic(src);if(!im)return;c.imageSmoothingEnabled=z!==256;c.imageSmoothingQuality='high';c.drawImage(im,f*256,0,256,256,x,y,z,z);c.imageSmoothingEnabled=false;};
 g.frame=function(t,talk,mood){return mood==='happy'?4:mood==='worried'?5:talk?[2,3,2,0][Math.floor(t*9)%4]:(t%3.6)>3.45?1:0;};
 /* a word's card: the picture and the word, or only one of them */
 g.wordCard=function(c,k,w,showPic,showText){const p=showPic&&pic(S.card(w)),h=k.h-k.top-6,cx=k.x+k.w/2;
  if(p&&showText&&k.w>125&&k.h<112){let fs=20;while(fs>14&&textW(c,w,fs)>k.w-68)fs--;const tw=textW(c,w,fs),x0=Math.round(cx-(48+6+tw)/2);c.drawImage(p,x0,Math.round(k.y+k.top+(h-48)/2),48,48);text(c,w,x0+54,k.y+k.top+h/2,fs,INK);}
  else if(p&&showText){const z=Math.min(96,h-24)>=96?96:h-24<48?h-24:Math.min(h-24,k.w-16);S.cover(c,p,Math.round(cx-z/2),k.y+k.top,z,z);let fs=18;while(fs>14&&textW(c,w,fs)>k.w-10)fs--;text(c,w,cx,k.y+k.top+z+11,fs,INK,'center');}
  else if(p){const z=Math.min(96,h-2,k.w-12);S.cover(c,p,Math.round(cx-z/2),Math.round(k.y+k.top+(h-z)/2),z,z);}
  else{let fs=30;while(fs>14&&textW(c,w,fs)>k.w-14)fs--;text(c,w,cx,k.y+k.top+h/2,fs,INK,'center');}};
 g.countPic=(c,x,y)=>{S.cover(c,S.card('ear'),x-2,y+1,22,22);};
 g.draw=function(c,t){const rt=this.rt,turn=rt.turn,fl=this.fl,m=this.m,s=this.scr,b=this.b;S.back(this,c,ROOM,{y:14,low:12});
  /* Amy behind her desk */
  const amyTalks=this.vo>0&&!this.who&&this.bub;this.soft(c,AMY,this.frame(t,amyTalks,this.mood),this.ax,this.ay,this.am);
  const l=-rt.vw.l,W=Math.ceil(rt.vw.W),T=this.desk;c.globalAlpha=0.25;R(c,l,T-3,W,5,'#1a0c05');c.globalAlpha=1;R(c,l,T,W,fl-T+rt.vw.bot+2,INK);R(c,l,T+2,W,fl-T,'#f1dcb8');R(c,l,T+2,W,2,'#fff6e2');
  for(let i=0;i<4;i++)R(c,l,T+10+i*7,W,1,'#e3c99c');
  this.drawCard(c,t);this.machine(c,t,m,s,b);
  /* what Amy says */
  if(this.bub&&this.ph!=='over'){const w=this.word,show=rt.written(turn);const line=this.bub==='word'?SAY.word.slice(0,-1)+': '+w.t:this.bub==='swap'?SAY.swap.slice(0,-1)+': '+w.t:this.bub==='miss'?SAY.miss:this.bub==='other'?SAY.other:this.bub;
   const it=this.bub==='word'||this.bub==='swap';const ls=[{s:it&&!show?SAY[this.bub]:line}];if(this.bub==='word'&&this.kind==='noise')ls.unshift({s:SAY.noise});else if(this.bub==='word'&&(this.first||turn&&turn.demo))ls.push({s:SAY.how});
   S.beside(c,rt,{x:this.ax+this.am*0.89+8,y:Math.max(43,m.y-14-ls.length*17),ty:14,lines:ls,shown:true});}
  if(this.ph==='ready'&&!rt.isAuto()&&this.nth<3)S.hand(c,b.x+b.r*0.45,b.y+b.r*0.45+Math.abs(Math.sin(t*4))*5,Math.sin(t*4)<0.3);
  this.fin.draw(c);};
 /* her word, on a card on the desk */
 g.drawCard=function(c,t){const rt=this.rt,q=this.cd,sq=Math.max(0.05,Math.abs(1-2*Math.min(1,this.flip))),w=Math.round(q.w*(this.flip<1?sq:1)),x=Math.round(q.x+(q.w-w)/2),lit=this.shine>0&&Math.sin(t*16)>0;
  c.globalAlpha=0.3;step(c,x+4,q.y+q.h-4,w,8,'#1a0c05');c.globalAlpha=1;
  panel(c,x,q.y,w,q.h,lit?'#fff0a0':'#fffaf0',{foot:'#8fc4b4',flat:1});if(this.flip<1&&sq<0.7)return;
  step(c,x+3,q.y+4,w-6,17,TEAL);text(c,'Your word',x+w/2,q.y+12,14,'#fff','center');
  if(!this.word||this.ph==='over'||!this.q)return;const k={x,y:q.y,w,h:q.h,top:23},show=rt.written(),p=hasPic(this.word.t);
  if(show||this.level<3&&p)this.wordCard(c,k,this.word.t,p,show);
  else{const z=Math.min(48,q.h-34);S.cover(c,S.card('ear'),x+w/2-z/2,q.y+24+(q.h-32-z)/2,z,z);}};
 g.machine=function(c,t,m,s,b){const rt=this.rt;
  /* the box: feet, body, its name */
  for(const x of[m.x+22,m.x+m.w-52])step(c,x,m.y+m.h-3,30,9,INK);
  panel(c,m.x,m.y,m.w,m.h,'#dcebe5',{foot:'#93b8ab',lip:'#ffffff'});step(c,m.x+7,m.y+8,s.w+15,m.h-20,'#c5dcd3');
  text(c,'HEARING CHECK',s.x+2,m.y+18.5,16,'#3f7467','left','J');for(let i=0;i<3;i++)for(let j=0;j<8;j++)R(c,s.x+s.w-42+j*5,m.y+14+i*4,2,2,'#7fa89b');
  /* the screen: who is talking, and the wave */
  step(c,s.x-2,s.y-2,s.w+4,s.h+4,INK);step(c,s.x,s.y,s.w,s.h,'#123a38');
  if(this.teach&&this.teach.n>=0||this.teach&&this.w<0.4)this.teachCards(c,t,s);else{
   const z=Math.min(116,s.h-12),zh=s.h-12,px=s.x+6,py=s.y+6,f=Math.min(zh,150)+6;R(c,px,py,z,zh,this.who?'#bfe3da':'#1c4c49');
   if(this.who){c.save();c.beginPath();c.rect(px,py,z,zh);c.clip();this.soft(c,A+'soft-'+this.who.art+'.png',this.frame(t,this.vo>0,''),Math.round(px+z/2-f/2),py+zh-f+2,f);c.restore();}
   else for(let i=0;i<4;i++){const h=[10,22,30,16][i]*(0.7+0.3*Math.sin(t*3+i));R(c,px+z/2-15+i*8,py+zh/2-h/2,4,h,'#2f6f69');}
   const wx=px+z+8,ww=s.x+s.w-6-wx,my=s.y+s.h/2,n=Math.floor(ww/3),wv=this.wv.slice(-n);
   for(let y=s.y+8;y<s.y+s.h-4;y+=14)R(c,wx,y,ww,1,'#1c4c49');
   wv.forEach((q,i)=>{const h=Math.max(1,q[0]*(s.h-22)/2);R(c,wx+(n-wv.length+i)*3,my-h,2,h*2,q[1]?'#8ff0d0':'#3f9c8d');});}
  /* a lamp for every word of the line */
  const q=this.q||[],N=Math.max(1,q.length),gap=Math.min(30,(s.w-20)/N),ly=m.y+m.h-28,x0=s.x+s.w/2-gap*(N-1)/2;
  step(c,s.x-2,ly-13,s.w+4,27,'#a9c9be');
  q.forEach((k,i)=>{const x=Math.round(x0+i*gap),now=i===this.i&&!(this.pre>0)&&(this.ph==='play'||this.ph==='teach'),st=k.st,flash=this.shine>0&&st==='ok'&&Math.sin(t*18+i)>0;disc(c,x,ly,10,INK);
   disc(c,x,ly,8,st==='ok'?flash?'#b8ffd6':'#35c178':st==='bad'||st==='late'?RED:st==='pass'?'#6f9489':now?GOLD:'#e9f3ef');
   if(st==='ok')P.tick(c,x-5,ly-4,1.5);else if(st==='bad'||st==='late'){for(let j=0;j<4;j++){R(c,x-4+j*2,ly-4+j*2,2,2,'#fff');R(c,x+2-j*2,ly-4+j*2,2,2,'#fff');}}else if(st==='pass')R(c,x-3,ly-1,6,2,'#cfe2da');else if(!now)R(c,x-4,ly-5,3,2,'#ffffff');});
  /* the big button */
  const on=this.live()&&(this.ph==='ready'||this.ph==='play'),go=this.ph==='ready',d=this.down>0?5:0,pulse=go&&Math.sin(t*5)>0?2:0,r=b.r;
  disc(c,b.x,b.y+4,r+6,'#a3c2b7');disc(c,b.x,b.y,r+6,INK);disc(c,b.x,b.y,r+4,'#f7fbf9');disc(c,b.x,b.y,r,'#93b8ab');
  /* the time she has for this word goes round the edge, the same for every word */
  const k=this.q&&this.q[this.i];if(this.ph==='play'&&k&&!(this.pre>0)&&!k.st){const f=Math.max(0,Math.min(1,this.wt/this.win()));c.strokeStyle=GOLD;c.lineWidth=5;c.beginPath();c.arc(b.x,b.y,r-1,-1.5708,-1.5708+6.2832*f);c.stroke();c.lineWidth=1;}
  const cr=r-8+pulse,col=!on?['#8b7f7a','#b6aaa3','#cfc5be']:go?['#1c6b46','#35a86c','#7fdca8']:['#8e2a20','#e0523f','#ff9c87'];
  disc(c,b.x,b.y+5,cr,INK);disc(c,b.x,b.y+3,cr-2,col[0]);disc(c,b.x,b.y-3+d,cr-2,col[2]);disc(c,b.x,b.y-1+d,cr-4,col[1]);
  c.globalAlpha=0.35;step(c,b.x-cr*0.45,b.y-cr*0.74+d,cr*0.9,6,'#fff');c.globalAlpha=1;
  const lab=go?['Start']:this.ph==='play'||this.ph==='hint'||this.ph==='teach'?['I hear','my word!']:['Listen'];lab.forEach((q,i)=>{const y=b.y-1+d+(i-(lab.length-1)/2)*21,fs=go?26:r<66?18:20;text(c,q,b.x+1,y+1.5,fs,col[0],'center');text(c,q,b.x,y,fs,on?'#fff':'#f6f1ec','center');});};
 /* the two words side by side; the one being said is lit */
 g.teachCards=function(c,t,s){const h=this.teach,w=Math.floor((s.w-22)/2);[h.a,h.b].forEach((k,i)=>{const on=h.n===i,x=s.x+7+i*(w+8),y=s.y+6-(on?2:0),hh=s.h-13;
   panel(c,x,y,w,hh,on?'#fff3b8':'#fffaf0',{flat:1,line:on?'#c9740c':INK,foot:k.mine?'#7fd0a4':'#e5a79c'});if(h.n<i&&!(i===0)){text(c,'?',x+w/2,y+hh/2,30,'#c9b79a','center');return;}
   const ch=Math.min(hh,132);this.wordCard(c,{x,y:y+Math.round((hh-ch)/2),w,h:ch,top:15},k.w,hasPic(k.w),true);
   const mx=x+w-13,my=y+12;disc(c,mx,my,9,INK);disc(c,mx,my,7,k.mine?'#2f9e68':RED);if(k.mine)P.tick(c,mx-4,my-3.5,1.2);else for(let j=0;j<4;j++){R(c,mx-3+j*1.7,my-3+j*1.7,2,2,'#fff');R(c,mx+2-j*1.7,my-3+j*1.7,2,2,'#fff');}});};
 /* every line this game can say, for the voice list (game/tools/minigame-lines.js): Amy's, and each word in every voice */
 g.allLines=function(){const out=[],seen={},add=(v,s)=>{const k=v+'|'+s;if(!seen[k]){seen[k]=1;out.push([v,s]);}};
  Object.keys(SAY).forEach(k=>[].concat(SAY[k]).forEach(s=>add('amy',s)));pairs().forEach(p=>[p.a,p.b].forEach(w=>['amy','nar'].concat(WHO.map(q=>q.v)).forEach(v=>add(v,w))));return out;};
 return g;
});
})();
