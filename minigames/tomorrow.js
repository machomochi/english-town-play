/* EnglishTown mini-game: Pictures of Tomorrow (October, the Great Hall of Ying, with King Zhuang and his court). Her phone goes from hand
   to hand: a court lady holds up one of her photos, a car, and beside it stands the nearest thing Ying has, a chariot. This is the talking
   game of the month: the king asks, and she answers in two whole sentences.
     - say     she says it aloud first. With a microphone a right answer is taken at once, a wrong one costs nothing: the words come out.
     - build   after a try, or a few seconds, bamboo slips with the words: she puts them in order on her line. The nearest wrong form is always
               among them ("more fast", "comfortabler"), and the two things can go in the wrong way round.
     - and     the king asks one more thing: "What is it made of?" "It's made of metal and glass."
   A right answer: the court gasps behind its sleeves. A wrong one: they laugh, and the king says "She is teasing us!" (a heart, once a picture).
   At the end he turns it round: "And what is better here?" She touches one thing in the hall and says it; anything in the hall is right.
   At least one picture in five is "as ... as". Every fact is true. Levels: 1 written, the words come soon; 2 written in the first half, a
   wrong form more; 3 only heard, "than" and "then". Speech is never marked wrong.
   Needs minigames.js, parts.js, stage.js. Pictures: the shared ones of October. Offline.
   Parts of this file: the photos and their sentences, a round, a picture, her voice, the words, the clockwork, drawing. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic,rnd}=L,{R,step,text,textW,panel,INK,GOLD,TEAL,RED}=P;
const A='assets/october/',C='assets/characters/',I=n=>A+'item-'+n+'.png',HALL=A+'scene-hall.png',STAND=I('kingasks-stand'),BELLS=A+'prop-bellframe.png',HER='nar',KING='zhuang';

/* ---------------- the photos ----------------
   a sentence: w the word it is about, q the king's question, a the answer in pieces, x the wrong pieces, the nearest one first.
   er: which is ...er / more ...; not: not as ... as; same: as ... as; two: the second true thing */
const s=(w,q,a,...x)=>({w,q,a:a.split('|'),x});
const FAST='Which one is faster?',MODERN='Which one is more modern?',COMFY='Which one is more comfortable?',MADE='What is it made of?',GLASS=["It's|made of|metal and glass",'make of','It'];
const PHOTO={
 car:{th:'chariot',er:[s('fast',FAST,'a car|is|faster|than|a chariot','more fast','more faster'),s('modern',MODERN,'a car|is|more modern|than|a chariot','moderner','modern')],
  not:s('as','Is my chariot as fast as that?','your chariot|is not|as fast|as|a car','as faster','than'),
  two:[s('glass',MADE,...GLASS),s('beautiful','And what about my chariot?','your chariot|is|more beautiful','beautifuler','beautiful more')]},
 tower:{th:'wall',er:[s('tall','Which one is taller?','the tower|is|taller|than|the wall','more tall','more taller'),s('modern',MODERN,'the tower|is|more modern|than|the wall','moderner','modern')],
  not:s('as','Is my wall as tall as that?','your wall|is not|as tall|as|the tower','as taller','than'),same:s('important','Is it as important as my wall?','the tower|is|as important|as|the wall','same important','than'),
  two:[s('famous','Does everybody know it?','yes, it|is|very famous','are','famous very'),s('glass',MADE,...GLASS)]},
 bridge:{th:'rope-bridge',er:[s('strong','Which one is stronger?','the red bridge|is|stronger|than|the rope bridge','more strong','more stronger'),s('dangerous','Which one is more dangerous?','the rope bridge|is|more dangerous|than|the red bridge','dangerouser','dangerous')],
  not:s('as','Is my bridge as long as that?','your bridge|is not|as long|as|the red bridge','as longer','than'),
  two:[s('car','Who goes over it?','a lot of cars|go|over it','goes','car'),s('famous','Does everybody know it?','yes, it|is|very famous','are','famous very')]},
 plane:{th:'hawk',er:[s('fast',FAST,'a plane|is|faster|than|a hawk','more fast','more faster'),s('heavy','Which one is heavier?','a plane|is|heavier|than|a hawk','more heavy','more heavier')],
  not:s('as','Is my bird as fast as that?','your bird|is not|as fast|as|a plane','as faster','than'),same:s('beautiful','Is it as beautiful as my bird?','a plane|is|as beautiful|as|your bird','same beautiful','than'),
  two:[s('loud','Is it quiet?',"no, it's|louder|than|your bells",'more loud','then'),s('enough','Can I sit in it?',"yes, it's|big enough|for the whole court",'enough big','too big')]},
 noodles:{th:'cauldron-small',er:[s('heavy','Which one is heavier?','the pot|is|heavier|than|the bowl','more heavy','more heavier'),s('expensive','Which one is more expensive?','the pot|is|more expensive|than|the bowl','expensiver','expensive')],
  same:s('round','Is the bowl as round as the pot?','the bowl|is|as round|as|the pot','as rounder','than'),
  two:[s('popular','Do people like it?','noodles|are|very popular','is','popular very'),s('hot','Can I eat it now?',"no, it's|too|hot",'too much','enough')]},
 tshirt:{th:'tunic',er:[s('comfortable',COMFY,'a T-shirt|is|more comfortable|than|a tunic','comfortabler','comfortable'),s('soft','Which one is softer?','a T-shirt|is|softer|than|a tunic','more soft','more softer')],
  same:s('simple','Is it as simple as my shirt?','a T-shirt|is|as simple|as|a tunic','as simpler','than'),
  two:[s('cotton',MADE,"it's|made of|cotton",'make of','It'),s('popular','Do people like it?','T-shirts|are|very popular','is','popular very')]},
 train:{th:'horse-brown',er:[s('comfortable',COMFY,'a train|is|more comfortable|than|a horse','comfortabler','comfortable'),s('long','Which one is longer?','a train|is|longer|than|a horse','more long','more longer')],
  not:s('as','Is my horse as fast as that?','your horse|is not|as fast|as|a train','as faster','than'),
  two:[s('enough','Can we all sit in it?',"yes, it's|big enough|for the whole court",'enough big','too big'),s('friendly','And what about my horse?','your horse|is|friendlier','are','friendly more')]},
 phoneshop:{th:'silk-yellow',er:[s('modern',MODERN,'a phone|is|more modern|than|silk','moderner','modern'),s('hard','Which one is harder?','a phone|is|harder|than|silk','more hard','more harder')],
  not:s('soft','Is it as soft as my silk?','a phone|is not|as soft|as|silk','as softer','than'),
  two:[s('plastic',MADE,"it's|made of|glass and plastic",'make of','It'),s('popular','Do people like it?','phones|are|very popular','is','popular very')]}};
/* what is better here: anything she touches */
const HERE={bells:s('beautiful','','your bells|are|more beautiful|than|ours','beautifuler','is'),silk:s('soft','','your silk|is|softer|than|ours','more soft','are'),
 cup:s('special','','your cups|are|more special|than|ours','specialer','is'),lamp:s('warm','','your lamps|are|warmer|than|ours','more warm','is'),orange:s('better','','your oranges|are|better|than|ours','more better','is')};
const SAY={hi:'Show me tomorrow. Everybody, come and look!',tease:'She is teasing us!',slip:'Sorry? Say it again.',wow:['I want one.','No! Is that true?','Incredible.','My father never saw this.'],late:'No answer? Then show me the next one.',
 here:'And what is better here?',knew:'Ha! I knew it.',end:'Tomorrow can wait. Sit down and eat with us!'};
const full=a=>{const t=a.join(' ');return t[0].toUpperCase()+t.slice(1)+'.';},cap=t=>t[0].toUpperCase()+t.slice(1);
const LADY=['courta','courtb','courtc','courtd'];
let micOff='';

const shade=(c,x,y,w,a)=>{c.globalAlpha=a||0.3;c.fillStyle='#1a0805';for(let j=-3;j<3;j++){const k=Math.round(w*Math.sqrt(1-(j+0.5)*(j+0.5)/9));c.fillRect(Math.round(x)-k,Math.round(y)+j,k*2,1);}c.globalAlpha=1;};
const slip=(c,b,o)=>{panel(c,b.x,b.y,b.w,b.h,o.off?'#cdbb9e':o.lit?'#fff0a0':o.ok?'#c9f2d2':'#f6e3b4',{line:o.lit?'#c9740c':o.ok?'#2f9e68':INK,foot:'#cfa765',lip:'#fff3d2'});for(const y of[b.y+4,b.y+b.h-8])R(c,b.x+2,y,b.w-4,2,o.off?'#a08a70':'#b2403a');};

MiniGames.titles.tomorrow='Pictures of Tomorrow';
MiniGames.register('tomorrow',function(){
 const g={view:{minH:288},cfg:{warm:0,rush:7},rulebook:true,controls:'tap',clock:[0,62,54,48],minWords:3,maxWords:10,title:'PICTURES OF TOMORROW',capX:350,outro:true,voice:KING,
  card:{host:'King Zhuang',face:C+'face-ying-king.png',goal:'Tell the king about tomorrow. Say it in two sentences.'}};

 /* ================= a round: seven photos and one thing in the hall ================= */
 g.makeWords=function(list,ctx,opts){const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1)),want=new Set((list||[]).map(x=>String(x&&x.id||x)));
  const forms=['er','er','same','er',lv>1?'not':'er','same','er'],first=pick(['car','plane','tower']),ids=[first].concat(shuffle(Object.keys(PHOTO).filter(k=>k!==first))),used={},seen={};
  this.list=forms.map((f,i)=>{let k=i===0?first:ids.find(z=>!used[z]&&(f==='er'?!PHOTO[z].same||i>4||ids.filter(y=>!used[y]&&PHOTO[y].same).length>2:PHOTO[z][f]))||ids.find(z=>!used[z]);used[k]=1;const p=PHOTO[k],one=f!=='er'&&p[f]||shuffle(p.er).sort((a,b)=>(seen[a.w]?1:0)-(seen[b.w]?1:0)+(want.has(b.w)?0.5:0)-(want.has(a.w)?0.5:0))[0],two=shuffle(p.two).sort((a,b)=>(seen[a.q]?1:0)-(seen[b.q]?1:0))[0];
   seen[one.w]=seen[two.q]=1;return {k,one,two,w:one.w};});
  const got={};this.list.forEach(d=>{const l=[d.one.w,d.two.w,'than','modern','same','as'];d.w=l.find(x=>!got[x])||l[0];got[d.w]=1;});this.list.push({here:1,w:got.better?'best':'better'});
  return this.list.map(d=>{const w=Object.assign({},S.word(d.w)||{id:d.w,t:d.w});w.isNew=true;if(w.pic!==true)w.draw=S.hearIcon;return w;});};
 g.init=function(rt){this.rt=rt;this.fin=new S.Finger(this);const d=rt.dir,demo=d.q.some(x=>x.demo),n=rt.words.length;
  d.q=(demo?[{word:rt.words[0],phase:'show',text:true,demo:true}]:[]).concat(rt.words.map((w,i)=>({word:w,phase:i===n-1?'finale':'rush',special:i===n-1})));d.finale=true;this.left=this.list.slice();
  S.preload([HALL,STAND,BELLS,I('phone'),I('orange'),I('cup'),I('lampstand'),I('silk-red'),C+'soft-ying-her.png'].concat(LADY.concat('king','fan','meng','servant').map(i=>C+'figure-ying-'+i+'.png'),['red','dark','cream','gold'].map(k=>I('tomorrow-sleeve-'+k)),Object.keys(PHOTO).reduce((o,k)=>o.concat(I('photo-'+k),I(PHOTO[k].th)),[])));
  this.ph='gap';this.w=0.3;this.then=null;this.q=null;this.tiles=null;this.line=[];this.talk=null;this.act=0;this.mood=0;this.moodT=0;this.laugh=0;this.gasp=0;this.ah=0;this.nod=0;this.inT=0;this.lady=0;this.mic=null;this.done1='';this.good=0;this.shake=0;this.hint=0;this.glow=0;this.onView(rt.vw);};
 g.begin=function(){this.kSay(SAY.hi);this.wait('talk',0.1,()=>this.turnOn());};
 /* the phone on the left, the thing on the right, the king between them; her line and the words along the bottom */
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),big=this.big=fl>400,mid=this.mid=fl>330;this.th=big?60:mid?50:44;this.ty=fl-this.th-(big?16:6);this.sh=big?54:mid?44:37;this.sy=this.ty-this.sh-(big?12:mid?9:6);this.base=this.sy-2;
  this.pk=big?1.6:mid?1.25:1;this.px=big?70:mid?86:94;this.py=this.base-150*this.pk;this.fs=big?18:16;this.lx=big?46:mid?52:58;this.lh=big?330:mid?250:205;this.hx=580;this.sw=500;this.oy=v.top;if(this.fin)this.fin.stop();if(this.tiles)this.lay(true);};

 /* ================= a picture ================= */
 g.wait=function(ph,w,then){this.ph=ph;this.w=w;this.then=then;};
 g.kSay=function(t,o){this.talk=Object.assign({s:t},o||{});this.nod=0.3;S.speak(this.rt,[[KING,t]],this.rt.dir.slow);};
 g.live=function(){const rt=this.rt,t=rt.turn;return /^(say|build|touch)$/.test(this.ph)&&!!t&&!t.done&&!(rt.lockT>0)&&!rt.ending;};
 g.turnOn=function(){const rt=this.rt,dq=rt.dir.q;if(dq.length>1&&dq[0].phase==='finale')dq.push(dq.shift());const t=rt.nextTurn();if(!t){this.finish();return;}let d;
  if(t.demo)d=this.list[0];else if(t.phase==='again'){/* missed: the same photo comes round once more, with its other question */const o=(this.asked||[]).find(z=>z.w===t.word.id);d=o&&!o.here?Object.assign({},o,{two:PHOTO[o.k].two.find(z=>z!==o.two)||o.two}):this.list[0];}
  else if(t.phase==='finale')d=this.list[this.list.length-1];else d=this.left.shift()||this.list[0];
  (this.asked=this.asked||[]).push(d);const was=this.q;this.q={d,k:d.k,here:d.here,part:1,miss:0,help:0,s:d.one};this.tiles=null;this.line=[];this.done1='';this.talk=null;this.good=0;this.gasp=Math.min(this.gasp,0.12);
  if(d.here){this.inT=1;this.kSay(SAY.here,{ask:1});this.wait('talk',0.1,()=>{this.ph='touch';this.act=0;});return;}
  if(was)this.lady=(this.lady+1)%4;this.inT=0;this.ph='in';this.hops=0;};
 g.ask=function(){const q=this.q;this.gasp=Math.min(this.gasp,0.12);this.tiles=null;this.line=[];this.good=0;this.kSay(q.s.q,{ask:1});this.wait('talk',0.05,()=>this.toSay());};
 g.toSay=function(){this.ph='say';this.sayT=0;this.act=0;this.useMic=this.canHear();};
 g.touch=function(id){if(this.ph!=='touch')return;const q=this.q;q.got=id;q.s=HERE[id];this.glow=1;Sound.right(1);this.setMood(4,0.8);this.toSay();};
 g.right=function(){const rt=this.rt,q=this.q,t=rt.turn,line=full(q.s.a);this.good=1;if(q.here)this.cheer=1;else if(/^(as|is not)$/.test(q.s.a[3]||'')&&!/not/.test(q.s.a[1])||/popular|famous|friendl|beautiful$/.test(line.slice(0,-1)))this.ah=1.4;else this.gasp=1.5;this.laugh=0;this.setMood(4,1.6);this.hush();Sound.right(q.part+1);Sound.tone(330,0.6,'sine',0.03,494);this.fullS=line;
  if(!q.miss&&!t.hint)rt.test(q.s.w,true);S.speak(rt,[[HER,line]]);this.ph='talk';
  if(q.here){rt.fxRight(250,this.sy-6);rt.fxHearts(this.hx-20,this.sy-90);this.wait('talk',0.5,()=>{rt.endTurn(t);this.kSay(SAY.knew);this.wait('talk',0.8,()=>this.turnOn());});return;}
  if(q.part===1){this.wait('talk',0.8,()=>{q.part=2;q.s=q.d.two;q.help=0;this.done1=line;this.ask();});return;}
  rt.fxRight(250,this.sy-6);this.wait('talk',0.8,()=>{rt.endTurn(t);if(t.demo||Math.random()<0.5){this.turnOn();return;}this.good=0;this.fullS='';this.tiles=null;this.line=[];this.gasp=Math.min(this.gasp,0.12);this.kSay(pick(SAY.wow));this.wait('talk',0.2,()=>this.turnOn());});};
 g.onTimeUp=function(turn){const rt=this.rt,q=this.q;this.hush();if(this.fin.busy())this.fin.stop();if(this.ph==='touch'||!q.s){q.got='bells';q.s=HERE.bells;}this.tiles=null;this.line=[];this.good=2;this.fullS=full(q.s.a);rt.test(q.s.w,false);S.speak(rt,[[HER,this.fullS]],true);rt.endTurn(turn);
  this.wait('talk',0.9,()=>{this.good=0;this.fullS='';this.kSay(SAY.late);this.wait('talk',0.2,()=>this.turnOn());});};
 g.finish=function(){if(this.over)return;this.over=1;this.tiles=null;this.line=[];this.good=0;this.fullS='';this.kSay(SAY.end);this.gasp=0;this.cheer=1;this.setMood(4,9);[392,494,587,784].forEach((f,i)=>Sound.tone(f,0.6,'sine',0.04,null,i*0.14));this.wait('talk',1.1,()=>this.rt.endRound());};
 g.setMood=function(m,t){this.mood=m;this.moodT=t;};

 /* ================= her voice ================= */
 g.canHear=function(){const H=window.Hear;if(window.TEST||this.rt.auto||micOff||!H||!H.listen)return false;try{const own=!!(H.builtIn&&H.builtIn()),down=window.Formats&&Formats.mic&&Formats.mic.down?Formats.mic.down():'';return !!(H.can?H.can():H.ok)&&!down&&(own||String(location.protocol)!=='file:');}catch(e){return false;}};
 g.hush=function(){const m=this.mic;this.mic=null;if(m&&m.api&&m.api.stop)try{m.api.stop();}catch(e){}};
 /* the right sentence, and the same sentence with each wrong word in it, so "more fast" is not taken for "faster" */
 g.says0=function(){const q=this.q.s,ok=full(q.a),out=[ok];q.x.forEach(x=>{const i=this.near(q.a,x),a=q.a.slice();a[i]=x;out.push(full(a));});return out;};
 g.near=function(a,x){const h=window.Hear;let b=0,bd=-1;a.forEach((w,i)=>{let v=0;for(const z of w.toLowerCase().split(' '))for(const y of x.toLowerCase().split(' '))if(z.slice(0,3)===y.slice(0,3))v+=Math.min(z.length,y.length);if(v>bd){bd=v;b=i;}});return b;};
 g.fitsOk=function(gs){const H=window.Hear,l=this.says0();return gs.some(t=>{const v=l.map(z=>H.sim(t,z,true));return v[0]>=0.8&&v.slice(1).every(y=>y<v[0]);});};
 g.listen=function(){if(this.mic||this.ph!=='say')return;const m=this.mic={hot:0,heard:''},mine=()=>this.mic===m&&!this.rt.dead;this.rt.talkT=0;
  try{m.api=window.Hear.listen({choices:this.says0(),listening:()=>{if(mine())m.hot=1;},heard:t=>{if(mine())m.heard=t;},fits:gs=>mine()&&this.fitsOk(gs),
   done:r=>{if(!mine())return;this.mic=null;if(r&&r.error&&/not-allowed|service|audio-capture/.test(r.error)){micOff=r.error;this.useMic=false;}
    if(r&&(r.choice===0||r.choice==null&&r.ok||r.choice===-1&&r.ok)&&!r.error){this.right();return;}this.showTiles();}});}catch(e){micOff='broken';this.mic=null;this.useMic=false;}};

 /* ================= the words ================= */
 g.showTiles=function(){if(this.ph!=='say')return;this.hush();const q=this.q.s,x=q.x.slice(0,this.level>1?2:1);if(this.level>2&&q.a.indexOf('than')>=0&&x.indexOf('then')<0)x.push('then');
  let l=shuffle(q.a.map((t,i)=>({t,i})).concat(x.map(t=>({t,bad:1}))));if(l.filter(o=>!o.bad).every((o,i)=>o.i===i))l=l.reverse();this.tiles=l;this.line=[];l.forEach(o=>{o.pop=rnd(0,0.25);});this.lay(true);this.ph='build';this.act=0;this.plan=null;Sound.place();};
 g.word=function(o,i){return i===0||/^(It|T-)/.test(o.t)?cap(o.t):o.t;};
 /* where every word is: on her line, or waiting below */
 g.lay=function(now){const c=this.rt.c,ls=this.tiles;let n=ls.length,z=this.fs,pad=20,gap=7;const W=k=>Math.max(38,textW(c,cap(k.t),z)+pad),sum=()=>ls.reduce((a,k)=>a+W(k),0)+gap*(n-1);while(sum()>626&&(z>14||pad>10)){if(z>14)z--;else pad-=2;}
  /* a very long sentence: closer together, then one wrong word less, and only then smaller letters */while(sum()>626&&(gap>4||z>11)){if(gap>4){gap--;continue;}const i=ls.filter(k=>k.bad).length>1?ls.findIndex(k=>k.bad&&this.line.indexOf(k)<0):-1;if(i>=0){ls.splice(i,1);n--;}else z--;}this.tz=z;let x=320-sum()/2;
  ls.forEach(k=>{k.w=W(k);k.h=this.th;k.hx=x;x+=k.w+gap;});const m=this.line.reduce((a,k)=>a+k.w-6,0)+3*(this.line.length-1);let u=16;
  /* a long line is packed closer, so that it stays inside her bubble */const sq=Math.min(1,(this.sw-26)/Math.max(1,m));
  this.line.forEach(k=>{k.tx=u;k.ty=this.sy+4;k.tw=(k.w-6)*sq;k.thh=this.sh-9;u+=k.tw+3*sq;});ls.forEach(k=>{if(this.line.indexOf(k)<0){k.tx=k.hx;k.ty=this.ty;k.tw=k.w;k.thh=this.th;}if(now){k.x=k.tx;k.y=k.ty;}});};
 g.tap=function(k){if(this.ph!=='build'||k.off)return;const i=this.line.indexOf(k),need=this.q.s.a.length;if(i>=0){if(i<(this.fixed|0))return;this.line.splice(i,1);Sound.pop();this.lay();return;}if(this.line.length>=need)return;this.line.push(k);Sound.tone(420+this.line.length*70,0.07,'triangle',0.07);this.lay();
  if(this.line.length===need){this.wait('talk',0.22,()=>this.judge());this.rt.talkT=0;}};
 g.judge=function(){const rt=this.rt,q=this.q,a=q.s.a,said=this.line.map(k=>k.t);if(said.every((t,i)=>t===a[i])){this.right();return;}
  /* the right words, the wrong way round: that is not true (but "as ... as" is true both ways); everything else is a slip */
  const swap=!this.line.some(k=>k.bad)&&said[0]===a[a.length-1]&&said[a.length-1]===a[0]&&said.slice(1,-1).every((t,i)=>t===a[i+1]);
  if(swap&&a[1]==='is'&&/^as /.test(a[2])){this.right();return;}
  rt.markMiss();rt.test(q.s.w,false);q.miss++;rt.fxWrong(250,this.sy-4);this.laugh=1.6;this.gasp=0;this.shake=0.4;this.setMood(5,1.6);[0,1,2,3].forEach(i=>Sound.tone(520-i*40,0.09,'triangle',0.05,420,0.2+i*0.13));if(q.miss>1)q.help=1;if(rt.failed){this.over=1;return;}
  this.kSay(swap||q.miss===1?SAY.tease:SAY.slip);this.wait('talk',0.25,()=>{let i=0;while(i<a.length&&this.line[i]&&this.line[i].t===a[i]&&!this.line[i].bad)i++;this.line.slice(i).forEach(k=>{if(k.bad)k.off=1;});this.line=this.line.slice(0,i);this.lay();this.talk=q.here?{s:SAY.here,ask:1}:{s:q.s.q,ask:1};this.ph='build';this.act=0;this.plan=null;});};
 g.onHear=function(){if(!this.live())return;const q=this.q;this.kSay(q.here?SAY.here:q.s.q,{ask:1});};
 g.onHint=function(){const t=this.rt.turn;if(!this.live()||!t||t.hint)return;this.rt.hint();this.q.help=1;if(this.ph==='touch'){return;}if(this.ph==='say')this.showTiles();if(this.tiles)this.tiles.forEach(k=>{if(k.bad){k.off=1;const i=this.line.indexOf(k);if(i>=0)this.line=this.line.slice(0,i);}});this.lay();};
 /* the word that comes next */
 g.next=function(){const i=this.line.length,a=this.q.s.a;return this.tiles&&this.tiles.find(k=>k.t===a[i]&&!k.bad&&this.line.indexOf(k)<0);};

 /* ================= her hand ================= */
 g.spots=function(){const b=this.base,k=this.big?1.1:1;return {bells:{x:14,y:b-86*k,w:190*k,h:84*k},lamp:{x:222,y:b-108*k,w:44*k,h:106*k},orange:{x:300,y:b-62,w:44,h:44},silk:{x:372,y:b-92,w:74,h:58},cup:{x:450,y:b-84,w:62,h:50}};};
 g.sayB=function(){return {x:434,y:this.ty,w:200,h:this.th};};
 g.onDown=function(x,y){if(!this.live())return false;
  if(this.ph==='touch'){const s0=this.spots();let b=null,bd=1e9;for(const id in s0){const q=s0[id];if(P.inBox(q,x,y,10)){const d=Math.hypot(x-q.x-q.w/2,y-q.y-q.h/2);if(d<bd){bd=d;b=id;}}}if(b){this.touch(b);return true;}return false;}
  if(this.ph==='say'){if(y>this.ty-6){if(x>428&&this.useMic&&!this.mic)this.listen();else this.showTiles();return true;}return false;}
  const k=this.tiles.find(o=>P.inBox({x:o.tx,y:o.ty,w:o.tw,h:o.thh},x,y,3));if(k){this.tap(k);return true;}return false;};
 g.onMove=function(){};g.onUp=function(){};
 g.targets=function(){if(!this.live())return [];if(this.ph==='touch'){const s0=this.spots();return Object.keys(s0).map(id=>Object.assign({id:'h-'+id},s0[id]));}if(this.ph==='say')return [Object.assign({id:'say'},this.sayB())];
  return this.tiles.map((k,i)=>({id:'w'+i,x:k.tx,y:k.ty,w:k.tw,h:k.thh,off:k.off})).filter(k=>!k.off);};
 g.pick=function(id){if(!this.live())return;if(id==='say'){if(this.useMic&&!this.mic)this.listen();else this.showTiles();return;}if(id[1]==='-'){this.touch(id.slice(2));return;}const k=this.tiles[+id.slice(1)];if(k)this.tap(k);};

 /* ================= time ================= */
 g.update=function(dt){const rt=this.rt,sp=Math.max(0.9,rt.speed());for(const k of['ah','laugh','gasp','nod','moodT','shake'])if(this[k]>0)this[k]=Math.max(0,this[k]-dt);if(!(this.moodT>0))this.mood=0;if(this.good===1&&rt.talkT>0.06&&this.gasp>0)this.gasp=Math.max(this.gasp,0.4);
  if(this.tiles)for(const k of this.tiles){const e=1-Math.pow(0.000002,dt);k.x+=(k.tx-k.x)*e;k.y+=(k.ty-k.y)*e;if(k.pop>0)k.pop-=dt;}
  if(this.ph==='in'){const was=Math.floor(this.inT*4);this.inT=Math.min(1,this.inT+dt*0.75*sp);if(Math.floor(this.inT*4)!==was)Sound.pop();if(this.inT>=1){Sound.place();this.ask();}}
  if(rt.turn&&!rt.turn.done&&!(rt.talkT>0.05)&&(!/^(say|build|touch)$/.test(this.ph)||this.mic))rt.talkT=0.05;
  if(this.ph==='talk'&&!(rt.talkT>0.06)){this.w-=dt*sp;if(this.w<=0&&this.then){const f=this.then;this.then=null;f();}}
  else if(this.ph==='say'&&!(rt.talkT>0)){this.sayT+=dt;if(this.sayT>[0,4,7,9][this.level]&&!this.mic&&!rt.isAuto())this.showTiles();}
  this.auto(dt);this.fin.step(dt);};
 /* self-play: the same taps she makes */
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(f.busy()||rt.talkT>0.06||!this.live())return;const demo=!!rt.turn.demo;this.act+=dt;if(this.act<(demo?0.4:0.16))return;this.act=0;const press=b=>f.go([[b.x+b.w/2,b.y+b.h/2,0.06]],null,demo?520:900);
  if(this.ph==='touch'){press(this.spots()[pick(['bells','silk','cup','lamp','orange'])]);return;}if(this.ph==='say'){if(this.sayT>(demo?1.1:0.7))press(this.sayB());return;}
  if(!this.plan){const a=this.q.s.a;let i0=0;while(i0<this.line.length&&this.line[i0].t===a[i0])i0++;
   /* she touched the screen in the show and a word stands in the wrong place: take it off first */
   if(i0<this.line.length){const k=this.line[this.line.length-1];press({x:k.tx,y:k.ty,w:k.tw,h:k.thh});return;}
   this.plan=a.slice(i0).map(t=>this.tiles.find(k=>k.t===t&&!k.bad));if(rt.auto&&rt.err&&!demo&&Math.random()<rt.err){const bad=this.tiles.find(k=>k.bad&&!k.off);if(bad)this.plan[Math.max(0,Math.min(this.plan.length-1,this.near(a,bad.t)-i0))]=bad;else if(this.plan.length>1)this.plan.reverse();}}
  const k=this.plan.shift();if(!k){/* a press got lost (she touched the screen in the show): look again at what is missing */this.plan=null;return;}press({x:k.tx,y:k.ty,w:k.tw,h:k.thh});};

 /* ================= drawing ================= */
 g.countPic=(c,x,y)=>{step(c,x+2,y,14,21,INK);R(c,x+4,y+3,10,14,'#7ab6e0');R(c,x+4,y+11,10,6,'#6a7a86');R(c,x+5,y+9,8,4,'#d0312a');R(c,x+7,y+7,4,3,'#d0312a');R(c,x+6,y+13,2,2,INK);R(c,x+10,y+13,2,2,INK);R(c,x+7,y+18,4,1,'#8f8375');};
 const person=(c,id,x,foot,h,dx)=>{const im=pic(C+'figure-ying-'+id+'.png');if(!im)return 0;const w=h*im.naturalWidth/im.naturalHeight;S.cover(c,im,x-w/2+(dx||0),foot-h,w,h);return w;};
 const SLEEVE={king:'red',fan:'dark',courta:'red',courtb:'dark',courtc:'cream',courtd:'gold',meng:'cream'};
 /* a wide sleeve held up in front of the mouth */
 g.sleeve=function(c,id,x,y,z,up){const im=up>0&&pic(I('tomorrow-sleeve-'+SLEEVE[id]));if(im)S.cover(c,im,x-13*z,y-8*z+(1-up)*24*z,36*z,34.6*z);};
 g.court=function(c,t){const who=['fan'].concat(LADY.filter((l,i)=>i!==this.lady),'meng'),b=this.base,h=this.big?150:this.mid?128:104,foot=this.big?this.base-40:Math.min(b+16,232+(this.mid?10:0));const wide=this.q&&this.q.k&&/chariot|rope|wall/.test(PHOTO[this.q.k].th);this.crowd=[[214,who[0]],[258,who[1]],[wide?350:366,who[2]],[498,who[3]],[532,who[4]]];this.crowdTop=foot-h;const g1=this.gasp>0?Math.min(1,Math.min(1.5-this.gasp,this.gasp)*6):0;
  this.crowd.forEach(([x,id],i)=>{if(this.q&&this.q.here&&i<2)return;const la=this.laugh>0,y=foot-(i===0||i===4?0:5)-(la?Math.abs(Math.sin(t*13+i))*4:this.cheer||this.ah>0?Math.abs(Math.sin(t*8+i))*5:g1?2:0);shade(c,x,foot-(i===0||i===4?0:5),h*0.17);person(c,id,x,y,h,0);if(la&&i%2)this.sleeve(c,id,x,y-h*0.66,h/105,1);this.sleeve(c,id,x,y-h*0.66,h/105,g1);if(la&&i===0)P.plate(c,'Ha ha!',x,y-h-19-Math.abs(Math.sin(t*9))*3,{fill:'#ffe9a8'});});};
 /* what the whole court says, over the heads on the right */
 g.crowdSays=function(c){const w=this.gasp>0.1?'Ooooh!':this.ah>0?'Ahh!':'';if(w)P.plate(c,w,546,this.crowdTop-15,{fill:w==='Ahh!'?'#fff0c8':'#dff5e4'});};
 g.king=function(c,t){const b=this.base,h=this.big?214:this.mid?178:148,x=302,cut=b-24,im=pic(C+'figure-ying-king.png'),nod=this.nod>0?Math.sin(this.nod/0.3*Math.PI)*3:0,la=this.laugh>0?Math.abs(Math.sin(t*12))*3:0;if(im){const w=h*im.naturalWidth/400,y=cut-h*0.64+nod-la+Math.sin(t*1.7)*0.5;c.save();c.beginPath();c.rect(x-w,y-10,w*2,cut-y+14);c.clip();S.cover(c,im,x-w/2,y,w,h);c.restore();if(this.gasp>0)this.sleeve(c,'king',x,y+h*0.345,h/105,Math.min(1,Math.min(1.5-this.gasp,this.gasp)*6));}
  shade(c,x,b+12,60);const st=pic(STAND);if(st)c.drawImage(st,x-61,b-36);if(!(this.q&&this.q.here&&this.q.got==='orange'&&this.glow)){const o=pic(I('orange'));if(o)c.drawImage(o,x+16,b-49);}};
 /* the phone, held up by a court lady; on its way here it goes from hand to hand */
 g.phone=function(c,t){const q=this.q,k=this.pk;if(!q||q.here)return;const u=this.ph==='in'?this.inT:1,id=LADY[this.lady],im=pic(I('phone')),ph=pic(I('photo-'+q.k)),foot=this.base+(this.big?70:42),come=Math.min(1,u*2),lx=this.lx-(1-come)*150;shade(c,lx,foot,30);const g1=this.gasp>0,w=person(c,id,lx,foot-(this.laugh>0?Math.abs(Math.sin(t*13))*4:0),this.lh);
  let x=this.px,y=this.py+Math.sin(t*1.6)*0.8,z=k;if(u<1){const l=[[498,1],[366,1],[258,1],[212,1]],f=u*4,i=Math.min(3,Math.floor(f)),e=f-i,h=this.crowd?this.base-60:140,a=[l[i][0]-14,h],b=i<3?[l[i+1][0]-14,h]:[this.px,this.py];z=i<3?0.32:0.32+(k-0.32)*e;x=a[0]+(b[0]-a[0])*e;y=a[1]+(b[1]-a[1])*e-Math.sin(e*Math.PI)*26;}
  if(!im||!ph)return;const W=90*z,H=150*z;if(u>=1){c.globalAlpha=0.22;c.fillStyle='#dff1ff';for(const r of[5,3])step(c,x-r+2,y-r+2,W+r*2-4,H+r*2-4,'#dff1ff');c.globalAlpha=1;}if(z===1){x=Math.round(x);y=Math.round(y);R(c,x+7,y+14,76,122,'#101018');c.drawImage(ph,x+8,y+15);c.drawImage(im,x,y);}else{R(c,x+7*z,y+14*z,76*z,122*z,'#101018');S.cover(c,ph,x+8*z,y+15*z,74*z,120*z);S.cover(c,im,x,y,W,H);}
  if(u>=1){/* a slow shine over the glass */const s0=(t*0.22)%1.6;if(s0<1){c.save();c.beginPath();c.rect(x+8*z,y+15*z,74*z,120*z);c.clip();c.globalAlpha=0.13;c.fillStyle='#fff';c.beginPath();const sx=x-60+s0*230*z;c.moveTo(sx,y+15*z);c.lineTo(sx+18,y+15*z);c.lineTo(sx-22,y+135*z);c.lineTo(sx-40,y+135*z);c.fill();c.restore();}
   /* her hand round its edge */const fi=pic(C+'figure-ying-'+id+'.png');if(fi){const hh=this.lh/400,iw=fi.naturalWidth;const sx=iw-34,sy0=286,sw=34,shh=46;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(fi,sx,sy0,sw,shh,x-12*z,y+H*0.72,sw*hh*1.25,shh*hh*1.25);c.imageSmoothingEnabled=false;}}};
 g.thing=function(c,t){const q=this.q;if(!q||q.here)return;const u=this.ph==='in'?Math.max(0,this.inT*2-1):1,off=(1-u)*(1-u)*330,b=this.base,x=432+off,n=PHOTO[q.k].th,im=pic(I(n)),st=pic(STAND),horse=/horse/.test(n),foot=b+(this.big?30:14);if(!im)return;
  const h=this.big?232:this.mid?186:150;shade(c,x,foot,60);const who=()=>person(c,'servant',x+(horse?44:/chariot|wall/.test(n)?60:/rope/.test(n)?-6:/hawk/.test(n)?-24:0),foot-(u<1?Math.abs(Math.sin(t*12))*3:0),h+(/chariot/.test(n)?14:0));if(!/chariot/.test(n))who();const kk=this.big?1.25:1,w=im.naturalWidth*kk,hh=im.naturalHeight*kk,y=horse?foot-2:b-26+(/rope/.test(n)?4:0);if(!horse&&st)c.drawImage(st,Math.round(x-61),b-36);
  if(kk===1)c.drawImage(im,Math.round(x-w/2),Math.round(y-hh));else S.cover(c,im,x-w/2,y-hh,w,hh);/* he stands before the pole of the chariot, not behind it */if(/chariot/.test(n))who();};
 /* the things she can touch in the hall */
 g.hall=function(c,t){const q=this.q;if(!q||!q.here)return;const s0=this.spots(),b=this.base,k=this.big?1.1:1,on=this.ph==='touch',im=pic(BELLS),st=pic(STAND);const p=id=>{const z=s0[id];return z;};
  let z=p('bells');shade(c,z.x+z.w/2,b,z.w*0.5);const ring=q.got==='bells'?Math.sin(t*20)*1.2:0;if(im)S.cover(c,im,z.x+ring,z.y,z.w,z.h);z=p('lamp');const la=pic(I('lampstand'));if(la)S.cover(c,la,z.x+z.w/2-18*k,b-120*k,37*k,123*k);
  shade(c,442,b+12,70);if(st)c.drawImage(st,382,b-36);z=p('silk');const si=pic(I('silk-red'));if(si)c.drawImage(si,z.x-2,b-78);z=p('cup');const cu=pic(I('cup'));if(cu)c.drawImage(cu,z.x+1,b-52);p('orange');const o=pic(I('orange'));if(o)c.drawImage(o,318,b-49);
  if(on)Object.keys(s0).forEach((id,i)=>{const z=s0[id];for(let n=0;n<3;n++){const e=(t*0.9+n*0.37+i*0.21)%1,a=Math.round(5*Math.sin(e*Math.PI)),px=Math.round(z.x+z.w*(0.15+0.35*((n*2+Math.floor(t*0.9+n*0.37+i*0.21)*1.3)%2.1))),py=Math.round(z.y+z.h*(0.1+0.4*n)-4);if(a>0){R(c,px-a,py,a*2+1,1,'#ffe08a');R(c,px,py-a,1,a*2+1,'#ffe08a');R(c,px-1,py-1,3,3,'#fff7d8');}}});
  if(q.got&&s0[q.got])S.ring(c,s0[q.got].x+s0[q.got].w/2,s0[q.got].y+s0[q.got].h/2,Math.min(34,s0[q.got].h*0.6),t);};
 g.her=function(c){const im=pic(C+'soft-ying-her.png'),t=this.rt.t;if(!im)return;const talk=this.good===1&&this.rt.talkT>0.06||this.mic&&this.mic.hot,m=talk?(Math.floor(t*7)%2?2:0):this.mood||((t%3.6)>3.45?1:0),z=this.big?190:this.mid?158:134,cut=this.ty-3;c.save();c.beginPath();c.rect(this.hx-z,0,z*2,cut);c.clip();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,m*256,0,256,256,Math.round(this.hx-z/2),Math.round(cut-z+3+Math.sin(t*2)*0.6),z,z);c.imageSmoothingEnabled=false;c.restore();};
 g.draw=function(c,t){const rt=this.rt,q=this.q;S.back(this,c,HALL,{y:0,low:40});this.court(c,t);if(q&&q.here)this.hall(c,t);this.thing(c,t);this.king(c,t);this.phone(c,t);this.crowdSays(c);this.her(c);this.lower(c,t);
  const tk=this.talk;if(tk&&this.ph!=='in'){const shown=!tk.ask||rt.written()||q&&(q.miss>0||q.help),big=this.big?214:this.mid?178:148;S.bubble(c,rt,{x:302,y:Math.max(76+rt.vw.top,this.base-24-big*0.64-6),text:tk.s,shown,p:null,min:this.px+92*this.pk,max:560});}
  this.fin.draw(c);};
 g.lower=function(c,t){const rt=this.rt,q=this.q,y=this.sy,h=this.sh,fs=this.fs;if(!q||this.ph==='in'||this.over)return;
  if(this.ph==='touch'){P.plate(c,'Touch the thing you like best.',320,this.ty+(this.th-28)/2,{h:28,z:16,fill:'#fff0a0'});return;}
  if(!/^(say|build|talk)$/.test(this.ph))return;const open=this.tiles||this.ph==='say'||this.good;if(!open)return;
  /* her line: a speech bubble with a place for every word */
  const sx=this.shake>0?Math.sin(this.shake*60)*4:0,X=8+sx,W=this.sw;panel(c,X,y,W,h,this.good===1?'#dff5e4':this.good===2?'#fff0c8':'#ffffff');for(let i=0;i<5;i++){R(c,X+W+(i-0.5),y+12+i,1.2,12-2*i,INK);if(i<4)R(c,X+W+i-1.2,y+13.5+i,1.4,9-2*i,this.good===1?'#dff5e4':this.good===2?'#fff0c8':'#fff');}
  if(this.good){let z=fs+1;while(textW(c,this.fullS,z)>W-24)z--;text(c,this.fullS,X+W/2,y+h/2-2,z,INK,'center');}
  else if(this.ph==='say'||!this.tiles){const n=q.s.a.length,w=(W-20)/n;for(let i=0;i<n;i++)R(c,X+12+i*w,y+h-13,w-10,2,'#b8a88c');}
  else{let u=16;const n=q.s.a.length,m=this.line.length;if(m)u=this.line[m-1].tx+this.line[m-1].tw+8;const w=Math.max(18,(X+W-12-u)/Math.max(1,n-m));for(let i=m;i<n;i++)R(c,u+(i-m)*w,y+h-13,Math.max(10,w-9),2,i===m?'#c9740c':'#b8a88c');}
  if(this.good)return;const b=this.sayB();
  if(this.ph==='say'){for(let i=0;i<4;i++){const q2={x:8+i*106,y:this.ty,w:98,h:this.th};slip(c,q2,{});text(c,'?',q2.x+49,q2.y+q2.h/2-1,26,'#a0763c','center','J');}const m=this.mic,s0=m?(m.hot?(m.heard?m.heard.slice(-20):'Listening...'):'Wait...'):this.useMic?'Say it':'I said it';c.globalAlpha=0.35+0.3*Math.sin(t*6);step(c,b.x-3,b.y-3,b.w+6,b.h+6,GOLD);c.globalAlpha=1;panel(c,b.x,b.y,b.w,b.h,m?RED:TEAL,{lip:m?'#ff9a86':'#8fdcc0',foot:m?'#8c1f1a':'#1c5c49'});const mx=b.x+26,my=b.y+b.h/2-3;text(c,s0,b.x+b.w/2+12,b.y+b.h/2-2,m&&m.heard?14:18,'#fff','center');R(c,mx-4,my-11,8,14,'#fff');R(c,mx-7,my-3,2,7,'#fff');R(c,mx+5,my-3,2,7,'#fff');R(c,mx-6,my+4,12,2,'#fff');R(c,mx-1,my+6,2,5,'#fff');R(c,mx-5,my+10,10,2,'#fff');return;}
  if(this.tiles){const nx=q.help?this.next():null;for(const k of this.tiles){const i=this.line.indexOf(k),bx={x:k.x,y:k.y+(k.pop>0?k.pop*40:0),w:k.tw,h:k.thh};if(i<0)step(c,k.hx+2,this.ty+3,k.w-4,this.th-6,'rgba(20,6,4,0.35)');slip(c,bx,{off:k.off,lit:k===nx&&Math.sin(t*8)>-0.3});text(c,this.word(k,i),bx.x+bx.w/2,bx.y+bx.h/2-1,this.tz,k.off?'#8f7a5c':INK,'center');if(k.off)R(c,bx.x+8,bx.y+bx.h/2-1,bx.w-16,2,RED);}}};

 /* every line this game can say (tools/minigame-lines.js) */
 g.allLines=function(){const out=[],seen={},add=(v,l)=>{if(l&&!seen[v+l]){seen[v+l]=1;out.push([v,l]);}},one=q=>{if(q){add(KING,q.q);add(HER,full(q.a));}};
  Object.keys(PHOTO).forEach(k=>{const p=PHOTO[k];p.er.forEach(one);one(p.not);one(p.same);p.two.forEach(one);});Object.keys(HERE).forEach(k=>one(HERE[k]));Object.keys(SAY).forEach(k=>[].concat(SAY[k]).forEach(l=>add(KING,l)));return out;};
 return g;
});
})();
