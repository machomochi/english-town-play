/* EnglishTown mini-game: Check the Tray (July, the pass of Mimi's beach café, from day 8). Cook Su runs every tray down from the village
   and one thing on it is often wrong. She stands behind the pass and is the last pair of eyes before it goes out to the beach.
     1. Look. The order slip hangs from the rail, the tray slides in. She taps the wrong thing on the tray, or "Not here!" when
        something on the slip is missing, or the bell when all is good (about one tray in four is).
     2. Say. She says what is wrong first, out loud (microphone, never graded) or taps "I said it"; then the tiles turn over and she
        builds the report: "There are only two teas." The tiles too many hold the real slips ("Have", "too much", "tea.").
     3. Cook Su puts it right: the wrong soup really goes, the right one lands on the tray, and the tray slides out. The next is faster.
   A wrong tile, or the bell for a bad tray (she says "Nothing is wrong" and it is not true), costs a heart, once a tray. Tapping
   something that is right costs the coin and shows it on the slip. Special moment: a crab from the beach on the tray.
   The clock is the food getting cold: its steam gets thin.
   Levels: 1 written, short slips; 2 the slip is written in the first half, then Mimi reads it out; 3 always read out, long slips.
   Full stops are on the last tiles, so "This is wrong" is never a finished sentence that she is told off for.
   Pictures: tools/draft/july/traycheck.py, july-cafe-pass.png. Needs minigames.js, parts.js and stage.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,INK,GOLD,RED}=P;
const A='assets/world/',BG=A+'july-cafe-pass.png',BITS=A+'july-traycheck-bits.png',GULL=A+'july-anything-bits.png',HER='nar',MIMI='mimi',SU='su',GREEN='#2f9e68',SEA='#2b8f94';
const B={'beefnoodles':[184,89,59,51],'cake':[477,89,39,46],'chips':[200,142,52,33],'choccake':[39,142,39,46],'coldlow':[396,89,33,47],'coldtea':[362,89,33,47],'crab-a':[253,142,18,11],'crab-b':[272,142,17,10],'fish':[126,142,73,38],'glassbad':[124,89,59,52],'icecream':[0,142,38,46],'rice':[244,89,57,51],'ricebig':[405,0,57,77],'shrimpnoodles':[302,89,59,51],'tea':[430,89,46,46],'tealow':[79,142,46,40],'tofusoup':[0,89,61,52],'tomatosoup':[62,89,61,52],'tray':[0,0,404,88]};
/* ---------------- the food ----------------
   n one and many as the slip writes them; q a group: two of one group never share a slip, so "teas" can only mean one thing */
const FOOD={tea:{n:['tea','teas'],g:'tea'},coldtea:{n:['cold tea','cold teas'],g:'tea'},tofusoup:{n:['tofu soup','tofu soups'],g:'soup'},tomatosoup:{n:['tomato soup','tomato soups'],g:'soup'},beefnoodles:{n:['beef noodles','beef noodles'],g:'noodles',some:1},shrimpnoodles:{n:['shrimp noodles','shrimp noodles'],g:'noodles',some:1},
 rice:{n:['rice','rice'],g:'rice',some:1},fish:{n:['fish','fish'],g:'fish'},chips:{n:['chips','chips'],g:'chips',some:1},cake:{n:['cake','cakes'],g:'cake'},choccake:{n:['chocolate cake','chocolate cakes'],g:'cake'},icecream:{n:['ice cream','ice creams'],g:'icecream'}};
const FILL=Object.keys(FOOD),NUM=['','one','two','three'],TWO=['tea','coldtea','icecream'];
const slipName=(f,n)=>FOOD[f].n[n>1?1:0]+' x '+n,cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
/* how Mimi reads one line of the slip out */
const readOut=(f,n)=>cap((FOOD[f].some?'some':NUM[n])+' '+FOOD[f].n[n>1?1:0])+'.';
/* ---------------- what can be wrong ----------------
   k the kind, w the words it is about, f the food, n how many on the slip; s her sentence in tiles (also: another true one), x tiles
   too many, the real slips first; pre a sentence that is already on the paper for her */
const PRE='There is a problem.';
const less=(f,n)=>({k:'less',w:'many problem these',f,n,s:n>2?['There are','only','two',FOOD[f].n[1]+'.']:['There is','only','one',FOOD[f].n[0]+'.'],also:n>2?['There are','two',FOOD[f].n[1]+'.']:['There is','one',FOOD[f].n[0]+'.'],x:n>2?['Have',FOOD[f].n[0]+'.','There is','much']:['Have',FOOD[f].n[1]+'.','There are','many']}),
 more=f=>({k:'more',w:'many',f,n:1,s:['There are','too many',FOOD[f].n[1]+'.'],x:['Have','too much',FOOD[f].n[0]+'.','There is']}),
 miss=f=>({k:'miss',w:'a problem',f,n:1,s:[f==='chips'?'There are':'There is','no',FOOD[f].n[0]+'.'],x:['Have','not',f==='chips'?'There is':'There are','Not have']}),
 swap=(f,b,many)=>({k:'swap',w:many?'wrong the these':'problem wrong the',f,b,n:1,pre:PRE,s:[many?'These are':'This is','the wrong',FOOD[f].g+'.'],x:['wrong',many?'This is':'These are',many?'These':'This','no']}),
 ours=f=>({k:'ours',w:FOOD[f].some?'these':'wrong a',f,n:0,s:[f==='chips'?'These are':'This is','not','our',FOOD[f].n[0]+'.'],x:['no',f==='chips'?'This is':'These are','we','Have']});
const T=[less('tea',3),less('coldtea',3),less('tea',2),less('cake',2),less('icecream',2),more('tea'),more('coldtea'),more('cake'),more('icecream'),
 miss('cake'),miss('fish'),miss('icecream'),miss('rice'),miss('chips'),swap('tomatosoup','tofusoup'),swap('tofusoup','tomatosoup'),swap('beefnoodles','shrimpnoodles',1),swap('shrimpnoodles','beefnoodles',1),swap('cake','choccake'),swap('tea','coldtea'),
 ours('fish'),ours('chips'),ours('chips'),
 {k:'much',w:'much',f:'rice',b:'ricebig',n:1,s:['There is','too much','rice.'],x:['too many','Have','There are','many']},
 {k:'none',w:'nothing',f:'tea',b:'tealow',n:1,s:['There is','nothing','in','this cup.'],x:['Have','not','on','There are']},
 {k:'low',w:'alittle problem',f:'coldtea',b:'coldlow',n:1,s:['There is','only','a little','tea.'],also:['There is','a little','tea.'],x:['Have','many','There are','a few']},
 {k:'glass',w:'problem',f:'coldtea',b:'glassbad',n:1,s:['This glass','is','broken.'],x:['have','are','no','a']},
 {k:'crab',w:'a',f:'crab',n:0,s:['There is','a','crab','on the tray!'],x:['Have','There are','the','in']}];
const GOOD={k:'good',w:'nothing wrong',s:['Nothing','is','wrong.'],x:['have','are','Not','no']};
const OKQ='Is everything okay?',WHATQ="What's wrong?",LOOK='Wait! Look again.',HERE="No, that's here.",SORRY='Sorry?',GO='Good! Out it goes!',COLD="Quick! It's getting cold!",END='No more trays. Good work!';
const SUS=['Oh no! Sorry! Here you are.','My mistake! One moment.','Sorry, sorry! Is it okay now?'],SUCRAB='Hey! Come back, little crab!',SUHI='Hot food! Can you check it?';
const WORDS=['problem','wrong','nothing','many','much','alittle','these','a','the'];
/* a line on two rows when it is too long for one */
const rowsOf=(c,s,z,mw)=>{if(textW(c,s,z)<=mw)return [s];const a=s.split(' ');let b=null;for(let i=1;i<a.length;i++){const p=a.slice(0,i).join(' '),q=a.slice(i).join(' '),m=Math.max(textW(c,p,z),textW(c,q,z))-(/[.!?]$/.test(p)?18:0);if(!b||m<b.m)b={m,l:[p,q]};}return b?b.l:[s];};

MiniGames.titles.traycheck='Check the Tray';
MiniGames.register('traycheck',function(){
 const g={view:{minH:288},cfg:{warm:2,rush:2},rulebook:true,controls:'tap',clock:[0,44,38,34],minWords:5,maxWords:7,title:'CHECK THE TRAY',capX:374,outro:true,voice:MIMI,
  card:{host:'Mimi',who:'si-mimi',face:'assets/characters/face-si-mimi.png',goal:'Look at the order. What is wrong on the tray?'}};
 g.makeWords=function(list,ctx,opts){const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.cfg={warm:2,rush:[0,2,2,3][lv]};const l=S.take(list,ctx,{only:w=>WORDS.indexOf(w.id)>=0,n:7,month:7}),k=shuffle(WORDS);
  while(l.length<6&&k.length){const id=k.pop();if(!l.some(w=>w.id===id))l.push(Object.assign({id,t:id==='alittle'?'a little':id,draw:S.hearIcon},S.word(id)||{}));}return l;};
 g.init=function(rt){this.rt=rt;S.preload([BG,BITS,GULL].concat(...['si-su','si-mimi'].map(S.hostPics)));
  this.ph='gap';this.w=0.4;this.items=[];this.outs=[];this.tiles=[];this.strip=[];this.slip=null;this.tx=-520;this.used={};this.n=0;this.goodAt=[1+(Math.random()*2|0),4+(Math.random()*2|0),7+(Math.random()*2|0)];
  this.fin=new S.Finger(this);this.act=0;this.plan=null;this.mic=null;this.tok=0;this.over=0;this.steam=[];this.sway=0;this.gl={x:-80,t:0,y:70};this.suT=null;this.mimT=null;this.suHop=0;this.mimHop=0;this.sent=0;this.onView(rt.vw);};
 g.begin=function(){const use={},W=this.rt.words;for(const it of this.rt.dir.q){if(!it.demo&&use[it.word.id]){const o=W.find(w=>!use[w.id]);if(o)it.word=o;}use[it.word.id]=1;}this.ph='gap';this.w=0.4;};

 /* ---------- the places on the screen ---------- */
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),big=fl>=420;this.rh=big?66:fl<340?48:54;this.ry=fl-this.rh-5;this.sy=this.ry-34;this.by=Math.min(60,this.sy-276);this.ty=this.by+(this.by>=60?204:fl<340?193:188);
  const top=42+v.top,edge=this.edge=this.by+178,room=edge-top;this.k=room>105?3:2;const k=this.k;this.hy=Math.max(top+(k>2?4:0),edge-62*k+14*k-8);this.sux=k>2?122:112;this.mix=k>2?562:566;this.slx=this.sux+13*k+12;this.sly=Math.max(top,this.by+74);
  this.nb={x:252,y:this.ry,w:168,h:this.rh};this.gb={x:460,y:this.ry,w:168,h:this.rh};this.sb={x:480,y:this.ry,w:148,h:this.rh};this.place(true);};
 /* the food on the mat: one row, or two when there is a lot; shuffled, so the same things don't stand together */
 g.seat=function(now){const l=this.items.filter(i=>!i.out),n=l.length,m=Math.ceil(n/2),two=n>3,big=l.findIndex(i=>i.f==='ricebig');if(big>=0)l.splice(two?m-1:n-1,0,l.splice(big,1)[0]); /* the big heap stands clear of the slip */
  const cell=two?Math.min(104,330/(m+0.5)):n<3?122:104;l.forEach((i,q)=>{const j=two&&q>=m?1:0,p=j?q-m:q;i.hx=202-(two?(m-0.5)*cell/2:(n-1)*cell/2)+p*cell+(j?cell/2:0);i.hy=two?j?72:37:58;if(now||i.x==null){i.x=i.hx;i.y=i.hy;}});};
 g.tileW=function(s){return Math.max(44,textW(this.rt.c,s,this.tz||18)+22);};
 g.place=function(now){const l=this.tiles;if(!l.length)return;if(this.ph==='try'){const w=Math.min(74,(456-6*(l.length-1))/l.length);l.forEach((q,i)=>{q.hx=12+i*(w+6);q.hy=this.ry;q.w=w;});}
  else{let gap=8;for(const z of [20,19,18,17,16,15,14]){this.tz=z;const w=l.reduce((a,q)=>a+this.tileW(q.s),0);gap=Math.min(14,(614-w)/Math.max(1,l.length-1));if(gap>=7)break;}let x=320-(l.reduce((a,q)=>a+this.tileW(q.s),0)+gap*(l.length-1))/2;l.forEach(q=>{q.w=this.tileW(q.s);q.hx=Math.round(x);q.hy=this.ry;x+=q.w+gap;});}
  if(now)l.forEach(q=>{q.x=q.hx;q.y=q.hy;});};

 /* ---------- a tray ---------- */
 g.choose=function(id,special){let b=null,bs=1e9;if(special&&!this.used.crab)return T.find(q=>q.k==='crab');for(const q of shuffle(T)){const s=(q.w.split(' ').indexOf(id)>=0?0:6)+(this.used[T.indexOf(q)]||0)*9+(this.used[q.k]||0)*2.5+(q.k==='crab'?5:0)+(this.n<2&&/ours|crab|swap/.test(q.k)?4:0);if(s<bs){bs=s;b=q;}}return b;};
 g.turnOn=function(){const rt=this.rt,t=rt.nextTurn();if(!t){this.finish();return;}const lv=t.demo?1:this.level,good=!t.demo&&!t.special&&this.goodAt.indexOf(this.n)>=0,q=this.q=t.demo?T[0]:good?GOOD:this.choose(t.word.id,t.special);
  this.used[T.indexOf(q)]=(this.used[T.indexOf(q)]||0)+1;this.used[q.k]=(this.used[q.k]||0)+1;if(!t.demo)this.n++;const ws=q.w.split(' ');if(!t.demo&&ws.indexOf(t.word.id)<0){const o=rt.words.filter(w=>ws.indexOf(w.id)>=0)[0];if(o)t.word=o;}
  /* the slip: the thing it is about, then others that can't be mixed up with it */
  const lines=[],gs={},add=(f,n)=>{lines.push([f,n]);gs[FOOD[f].g]=1;};if(q.n)add(q.f,q.n);else if(FOOD[q.f])gs[FOOD[q.f].g]=1;const nl=Math.min(4,[0,2,3,3][lv]+(!t.demo&&(lv<2?this.n>2:rt.progress()>0.45)?1:0));
  for(const f of shuffle(FILL)){if(lines.length>=nl)break;if(gs[FOOD[f].g])continue;add(f,TWO.indexOf(f)>=0&&lv>1&&Math.random()<0.5?2:1);}
  this.order=shuffle(lines);const tray=[];lines.forEach(([f,n])=>{let m=n;if(f===q.f&&q.n){if(q.k==='less')m=n-1;if(q.k==='more')m=lv>1&&Math.random()<0.5?3:2;if(q.k==='miss')m=0;if(q.b){m=n-1;tray.push({f:q.b,bad:1});}}for(let i=0;i<m;i++)tray.push({f,bad:f===q.f&&/less|more/.test(q.k)?1:0});});if(!q.n&&q.f)tray.push({f:q.f==='crab'?'crab-a':q.f,bad:1});
  this.items=shuffle(tray).map((i,j)=>Object.assign(i,{id:j,hop:0}));if(q.k==='crab'){const c=this.items.findIndex(i=>i.bad);this.items.push(this.items.splice(c,1)[0]);}this.seat(true);
  this.slip={t:0,out:0};this.found=0;this.tries=0;this.bells=0;this.tiles=[];this.strip=[];this.heard='';this.tx=-480;this.vx=0;this.ph='in';this.suHop=0.4;this.act=0;this.suT=null;this.mimT=null;this.lit='';this.oops=0;
  const show=rt.written(t),slow=t.slow||rt.dir.slow;if(!show)S.speak(rt,this.order.map(o=>[MIMI,readOut(o[0],o[1])]),slow);else if(t.demo)S.speak(rt,[[SU,SUHI]]);else if(this.n<3)S.speak(rt,[[MIMI,OKQ]]);if(t.demo)this.suT=SUHI;};
 g.bad=function(){return this.q&&this.q.k!=='good';};
 g.live=function(){const rt=this.rt,t=rt.turn;return !!t&&!t.done&&!t.timeUp&&!(rt.lockT>0)&&/^(look|try|build)$/.test(this.ph);};
 g.repeat=function(){const rt=this.rt;if(!this.order)return;this.readI=0;S.speak(rt,this.order.map(o=>[MIMI,readOut(o[0],o[1])]),rt.dir.slow);};
 g.onHear=function(){if(/^(look|try|build)$/.test(this.ph)&&!this.mic)this.repeat();};
 g.onHint=function(){if(!this.live()||this.mic)return;this.rt.hint();if(this.ph==='look')this.point();else if(this.ph==='try')this.flip();else this.litNext();};
 g.point=function(){const k=this.q.k;this.lit=k==='good'?'good':k==='miss'?'not':'item';};

 /* ---------- she looks ---------- */
 g.look=function(w,it){const rt=this.rt,q=this.q,b=w==='good'?this.gb:this.nb,x=it?this.tx+it.x:b.x+b.w/2,y=it?this.ty+it.y-30:b.y+6;
  if(w==='good'){if(!this.bad()){this.ding();this.find();return;}if(!rt.turn.missed)rt.markMiss();this.bells++;rt.fxWrong(x,y);this.oops=1.6;this.mimT=LOOK;S.speak(rt,[[MIMI,LOOK]]);if(this.bells>1)this.point();return;}
  if(w==='not'){if(q.k==='miss'||q.k==='less'){Sound.pick();this.find();return;}rt.slip();this.oops=1.6;this.mimT="It's all here. Look again.";this.nbad=0.5;Sound.wrong();if(++this.tries>1)this.point();return;}
  if(it.bad){Sound.pick();this.find(it);return;}
  /* it is right: the slip shows it */
  rt.slip();it.hop=0.35;it.ok=1.5;this.lineOk=it.f;this.lineT=1.5;this.oops=1.5;this.mimT=HERE.replace('here','right');Sound.tone(330,0.14,'triangle',0.06);if(++this.tries>2)this.point();};
 g.ding=function(){Sound.tone(1568,0.35,'sine',0.06);Sound.tone(2093,0.5,'sine',0.045,null,0.12);this.bellT=0.6;};
 g.find=function(it){const rt=this.rt,q=this.q,lv=rt.turn.demo?1:this.level;this.found=1;this.lit='';this.mimT=null;this.oops=0;this.tries=0;const n=[0,2,3,4][lv];this.tiles=shuffle(q.s.concat(q.x.slice(0,n))).map((s,i)=>({s,i,x:12+i*70,y:this.fl+20+i*8,up:0}));this.ph='try';this.place();this.act=-0.1;};

 /* ---------- she says it first ---------- */
 g.canMic=function(){const H=window.Hear;if(window.TEST||this.rt.auto||this.micOff||this.rt.opts.silent||!H||!H.listen)return false;try{const own=!!(H.builtIn&&H.builtIn()),down=window.Formats&&Formats.mic&&Formats.mic.down?Formats.mic.down():'';return !!(H.can?H.can():H.ok)&&!down&&(own||String(location.protocol)!=='file:');}catch(e){return false;}};
 g.hush=function(){const m=this.mic;this.mic=null;this.tok++;if(m){clearInterval(m.iv);if(m.api)try{m.api.stop(true);}catch(e){}}};
 g.sayIt=function(){const rt=this.rt;if(this.ph!=='try')return;if(this.mic){if(this.mic.on&&this.mic.api)try{this.mic.api.stop();}catch(e){}return;}if(!this.canMic()){this.flip();return;}
  rt.sayId=(rt.sayId|0)+1;rt.speaking=0;rt.talkT=0.06;try{window.Snd&&Snd.stop&&Snd.stop();}catch(e){}const id=++this.tok,m=this.mic={on:0,api:null},mine=()=>this.tok===id&&this.mic===m&&!rt.dead,want=this.q.s.join(' ');
  m.iv=setInterval(()=>{if(!mine()){clearInterval(m.iv);return;}if(rt.paused||rt.state!=='play'||document.hidden)this.hush();},120);
  const api=Hear.listen({choices:[want],listening:()=>{if(mine())m.on=1;},heard:s=>{if(mine())this.heard=String(s||'');},fits:gs=>mine()&&gs.some(s=>Hear.sim(s,want)>=0.6),
   done:r=>{if(!mine())return;this.hush();r=r||{};if(r.error&&!/none|no-speech|aborted/.test(r.error))this.micOff=1;if(r.text)this.heard=r.text;if(this.ph==='try'&&(r.ok||r.text||this.micOff||this.tried)){if(r.ok)S.toast(this,'Nice!',1.4);this.flip();}else{this.tried=1;S.toast(this,"I didn't hear you. Again!",2);}}});
  if(mine())m.api=api;else if(api)try{api.stop(true);}catch(e){}};
 g.flip=function(){this.hush();if(this.ph!=='try')return;this.ph='build';this.tried=0;this.place();this.tiles.forEach((q,i)=>{q.late=0.04+i*0.05;q.turn=1;});this.act=-0.35;[0,0.07,0.14].forEach((d,i)=>Sound.tone(420+i*90,0.07,'triangle',0.05,null,d));};

 /* ---------- she builds the report ---------- */
 g.next=function(){const n=this.strip.length,fits=l=>l&&this.strip.every((s,i)=>l[i]===s);return [this.q.s,this.q.also].filter(fits).map(l=>l[n]).filter(Boolean);};
 g.litNext=function(){const s=this.next()[0];this.tiles.forEach(q=>{q.lit=!q.on&&q.s===s?1:0;});};
 g.tap=function(q){const rt=this.rt;if(q.on)return;const x=q.hx+q.w/2;if(this.next().indexOf(q.s)<0){q.shake=0.6;q.red=1.1;this.tries++;if(!rt.turn.missed)rt.markMiss();rt.fxWrong(x,q.hy+4);this.badWord=q.s;this.badT=1.2;this.mimT=SORRY;this.oops=1.2;S.speak(rt,[[MIMI,SORRY]]);if(this.tries>1)this.litNext();return;}
  q.on=1;q.lit=0;this.badT=0;this.strip.push(q.s);this.tiles.forEach(o=>{o.lit=0;});Sound.place();Sound.tone(480+this.strip.length*70,0.08,'triangle',0.05);
  if(/[.!]$/.test(q.s)){Sound.right(1);rt.fxRight(320,this.sy);if(rt.turn.special)rt.fxHearts(this.mix-20,this.edge-30);this.report();}};
 g.wait=function(ph,w,then){this.ph=ph;this.w=w;this.then=then;};
 g.report=function(late){const rt=this.rt,q=this.q;if(!late)rt.endTurn();this.suT=this.mimT=null;S.speak(rt,(q.pre?[[HER,q.pre]]:[]).concat([[HER,this.strip.join(' ')]]),late);
  this.wait('hers',0.1,()=>{if(q.k==='good'){this.mimT=GO;this.mimHop=0.4;S.speak(rt,[[MIMI,GO]]);this.wait('fix',0.05,()=>this.away());return;}
   const s=q.k==='crab'?SUCRAB:SUS[this.n%3];this.suT=s;this.suHop=0.5;this.slip.out=0.01;S.speak(rt,[[SU,s]]);this.fix();this.wait('fix',0.35,()=>this.away());});};
 /* what was wrong goes, what was missing comes */
 g.fix=function(){const q=this.q,go=i=>{i.out=1;this.outs.push({f:i.f,x:this.tx+i.x,y:this.ty+i.y,t:q.k==='crab'?0:0,crab:q.k==='crab'});},come=f=>{this.items.push({f,id:99,hop:0,x:null,fly:0});};let l=this.items.filter(i=>i.bad);
  if(q.k==='less'||q.k==='miss')come(q.f);else if(q.k==='more')l.slice(1).forEach(go);else{l.forEach(go);if(q.b)come(q.f);}this.items=this.items.filter(i=>!i.out);this.seat(false);this.items.forEach(i=>{i.bad=0;});Sound.pop();if(q.k==='crab')[0,0.1,0.2,0.3].forEach(d=>Sound.tone(900+Math.random()*300,0.05,'square',0.03,null,d));else Sound.tone(520,0.12,'triangle',0.06,760,0.35);};
 g.away=function(){this.slip.out=this.slip.out||0.01;this.ph='out';this.vx=120;this.mimHop=0.3;this.ding();this.strip=[];this.tiles=[];this.sent++;};
 g.onTimeUp=function(turn){const rt=this.rt;this.hush();rt.endTurn(turn);this.oops=0;this.lit='';if(this.ph==='in'){this.tx=118;}if(!this.found)this.find();this.found=1;this.strip=this.q.s.slice();this.tiles=[];this.mimT=COLD;S.speak(rt,[[MIMI,COLD]]);this.wait('cold',0.1,()=>this.report(true));};
 g.finish=function(){if(this.over)return;this.over=1;this.q=null;this.items=[];this.tx=-520;this.mimT=END;this.mimHop=0.5;S.speak(this.rt,[[MIMI,END]]);this.ding();this.wait('bye',1,()=>{this.ph='end';this.rt.endRound();});};

 /* ---------- her fingers ---------- */
 g.inB=(b,x,y,m)=>x>=b.x-m&&x<=b.x+b.w+m&&y>=b.y-m&&y<=b.y+b.h+m;
 g.box=function(i){const b=B[i.f],w=Math.max(44,b[2]),h=Math.max(40,b[3]);return {x:this.tx+i.x-w/2,y:this.ty+i.y-h+(b[3]<20?12:0),w,h};};
 g.itemAt=function(x,y){let b=null,d=1e9;for(const i of this.items){if(!this.inB(this.box(i),x,y,i.f==='crab-a'?6:3))continue;const q=B[i.f],e=Math.abs(x-this.tx-i.x)+Math.abs(y-(this.ty+i.y-q[3]/2))*0.8-(i.f==='crab-a'?14:0);if(e<d){d=e;b=i;}}return b;};
 g.onDown=function(x,y){if(!this.live())return false;if(this.ph==='look'){if(this.inB(this.gb,x,y,5)){this.dn='good';this.dt=0.15;this.look('good');return true;}if(this.inB(this.nb,x,y,5)){this.dn='not';this.dt=0.15;this.look('not');return true;}const i=this.itemAt(x,y);if(i){this.look('item',i);return true;}if(this.slipB&&this.inB(this.slipB,x,y,4)){this.repeat();return true;}return false;}
  if(this.ph==='try'){if(this.inB(this.sb,x,y,5)){this.dn='say';this.dt=0.15;this.sayIt();return true;}if(y>this.ry-4){this.jog=0.5;Sound.pop();return true;}return false;}
  const q=this.tiles.find(z=>!z.on&&!(z.late>0)&&this.inB({x:z.hx,y:z.hy,w:z.w,h:this.rh},x,y,3));if(q){this.tap(q);return true;}return false;};
 g.onMove=function(){};g.onUp=function(){};
 g.targets=function(){if(!this.live())return [];if(this.ph==='look')return this.items.map(i=>Object.assign({id:'i'+i.id},this.box(i))).concat([Object.assign({id:'not'},this.nb),Object.assign({id:'good'},this.gb)]);if(this.ph==='try')return [Object.assign({id:'say'},this.sb)];return this.tiles.filter(q=>!q.on).map(q=>({id:'t'+q.i,x:q.hx,y:q.hy,w:q.w,h:this.rh}));};
 g.pick=function(id){if(!this.live())return;if(this.ph==='try'){if(id==='say')this.sayIt();}else if(this.ph==='look'){if(id==='not'||id==='good')this.look(id);else{const i=this.items.find(z=>'i'+z.id===id);if(i)this.look('item',i);}}else{const q=this.tiles.find(z=>'t'+z.i===id);if(q)this.tap(q);}};

 /* ---------- the clockwork ---------- */
 g.left=function(){const l=S.left(this.rt);return l==null?1:l;};
 g.update=function(dt){const rt=this.rt,sp=Math.max(0.9,rt.speed());S.toastStep(this,dt);for(const k of['oops','jog','dt','bellT','lineT','badT','nbad','suHop','mimHop'])if(this[k]>0)this[k]-=dt;if(!(this.oops>0)&&/^(look|try|build)$/.test(this.ph))this.mimT=null;if(this.suT===SUHI&&this.ph==='look'&&!(rt.talkT>0.06))this.suT=null;
  if(this.mic&&rt.turn)rt.talkT=Math.max(rt.talkT||0,0.06);if(/^(in|hers|fix|cold|out|gap|bye)$/.test(this.ph)&&rt.turn&&!rt.turn.done&&!(rt.talkT>0.05))rt.talkT=0.05;
  const e=1-Math.pow(0.0004,dt);for(const q of this.tiles){if(q.shake>0)q.shake-=dt;if(q.red>0)q.red-=dt;q.x+=(q.hx-q.x)*e;q.y+=(q.hy-q.y)*e;if(q.turn){if(q.late>0)q.late-=dt;else q.up=Math.min(1,q.up+dt*5);}}
  for(const i of this.items){if(i.hop>0)i.hop-=dt;if(i.ok>0)i.ok-=dt;if(i.fly!=null&&i.fly<1)i.fly=Math.min(1,i.fly+dt*2.6);i.x+=(i.hx-i.x)*e;i.y+=(i.hy-i.y)*e;}for(const o of this.outs)o.t+=dt*(o.crab?0.55:2);this.outs=this.outs.filter(o=>o.t<1);
  if(this.slip){if(!this.suT)this.slip.t=Math.min(1,this.slip.t+dt*3);if(this.slip.out)this.slip.out=Math.min(1,this.slip.out+dt*3);}
  /* the tray: pushed in by Cook Su, out by Mimi, with a little more speed every time */
  const X=118;if(this.ph==='in'){const d=X-this.tx;this.tx+=Math.max(26,d*3.6)*dt*Math.min(1.7,sp);this.tilt=Math.min(1,d/200);if(this.tx>=X-0.5){this.tx=X;this.tilt=0;Sound.tone(150,0.08,'triangle',0.08);this.items.forEach((i,j)=>{i.hop=0.12+j*0.03;});this.ph='look';this.act=0;}}
  else if(this.ph==='out'){this.vx+=dt*1100*Math.min(1.8,sp);this.tx+=this.vx*dt;this.tilt=0.4;if(this.tx>700){this.tx=-520;this.items=[];this.slip=null;this.suT=this.mimT=null;this.wait('gap',0.15,()=>this.turnOn());}}
  this.sway+=dt*(1+(this.ph==='in'||this.ph==='out'?1.4:0));const G=this.gl;G.t+=dt;if(G.t>5){G.x+=dt*46;if(G.x>740){G.x=-80;G.t=0;G.y=58+Math.random()*26;}}
  this.stT=(this.stT||0)-dt;if(this.stT<=0&&this.tx>-400){const lf=this.left();this.stT=0.12+0.5*(1-lf);for(const i of this.items)if(/tea$|soup|noodles/.test(i.f)&&i.f!=='coldtea'&&Math.random()<0.25+lf*0.5)this.steam.push({x:this.tx+i.x+(Math.random()*18-9),y:this.ty+i.y-B[i.f][3]+4,t:0,s:Math.random()*6,a:0.25+0.5*lf});}
  for(const p of this.steam){p.t+=dt*1.1;p.y-=dt*17;p.x+=Math.sin(p.t*5+p.s)*dt*8+(this.ph==='out'?this.vx*dt*0.6:0);}this.steam=this.steam.filter(p=>p.t<1);
  if(this.ph==='gap'){this.w-=dt*sp;if(this.w<=0){const f=this.then;this.then=null;if(f)f();else this.turnOn();}}
  else if(/^(hers|fix|cold|bye)$/.test(this.ph)){if(!(rt.talkT>0.06)&&!this.outs.length){this.w-=dt*sp;if(this.w<=0){const f=this.then;this.then=null;f&&f();}}}
  this.auto(dt);this.fin.step(dt);};
 /* self-play: the same finger */
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(f.busy()||rt.talkT>0||!this.live())return;const demo=!!rt.turn.demo;this.act+=dt;if(this.act<(demo?0.9:this.ph==='look'?0.7:0.12))return;this.act=0;const v=demo?380:760,on=b=>[[b.x+b.w/2,b.y+b.h/2,demo?0.25:0.06]];
  if(this.ph==='look'){this.plan={bad:!!(rt.auto&&rt.err&&!demo&&Math.random()<rt.err)};const k=this.q.k,i=this.items.find(z=>z.bad);f.go(on(k==='good'?this.gb:k==='miss'||!i?this.nb:this.box(i)),null,v);return;}
  const p=this.plan||(this.plan={});if(this.ph==='try'){f.go(on(this.sb),null,v);return;}
  if(this.tiles.some(q=>q.up<1))return;const nx=this.next(),l=this.tiles.filter(q=>!q.on),q=p.bad&&l.find(z=>nx.indexOf(z.s)<0)||l.find(z=>nx.indexOf(z.s)>=0);p.bad=false;if(q)f.go(on({x:q.hx,y:q.hy,w:q.w,h:this.rh}),null,v);};

 /* ---------- the picture ---------- */
 const bit=(c,n,x,y)=>{const b=B[n],im=pic(BITS);if(b&&im)c.drawImage(im,b[0],b[1],b[2],b[3],Math.round(x),Math.round(y),b[2],b[3]);};
 const put=(c,n,x,y)=>bit(c,n,x-B[n][2]/2,y-B[n][3]);
 const words=s=>s;
 /* a piece of the pass, with both edges mirrored for wide screens */
 g.strip3=function(c,sy,h,dy,dh){const im=pic(BG),v=this.rt.vw;if(!im)return;dh=dh||h;c.drawImage(im,0,sy,640,h,0,dy,640,dh);const s=Math.ceil(Math.max(v.l,v.r));if(s>0){c.save();c.scale(-1,1);c.drawImage(im,0,sy,s,h,0,dy,s,dh);c.drawImage(im,640-s,sy,s,h,-640-s,dy,s,dh);c.restore();}};
 g.world=function(c,t){const v=this.rt.vw,by=this.by,l=-v.l,W=v.W;R(c,l,0,W,v.H,'#6a4a30');for(let y=by-24;y>-24;y-=24)this.strip3(c,2,24,y);const pl=pic(BG);if(pl)for(let y=by+360;y<v.H;y+=30)for(let x=l;x<l+W;x+=260)c.drawImage(pl,148,330,260,30,Math.round(x),y,260,30);this.strip3(c,0,360,by);
  for(let i=0;i<14;i++){const a=(t*0.32+i*0.37)%1;if(a<0.5){c.globalAlpha=0.8*Math.sin(a*6.28);const x=l+20+(i*97)%(W-40),y=by+98+(i*29)%42;R(c,x,y,6,1,'#fff');R(c,x+1,y+1,3,1,'#dff7f4');}}c.globalAlpha=1;
  const G=this.gl,im=pic(GULL);if(im&&G.t>5){const f=Math.floor(t*6)%2;c.drawImage(im,f?122:179,181,36,f?14:13,Math.round(G.x),Math.round(by+G.y+Math.sin(t*2)*4),36,f?14:13);}
  /* the two of them behind the pass; the pass itself goes over them */
  const k=this.k,sp=this.rt.talkT>0.06,hop=h=>h>0?Math.round(Math.abs(Math.sin(h*9))*5):0,fy=this.hy+62*k,push=this.ph==='in',pull=this.ph==='out';
  S.host(c,'si-su',this.sux+(push?Math.min(12,(this.tx+480)/40):0),fy-hop(this.suHop),k,{talk:sp&&!!this.suT&&/^(fix|in|look)$/.test(this.ph),t,row:0,fr:push?Math.floor(t*8)%4:0});
  S.host(c,'si-mimi',this.mix+(pull?6:0),fy-hop(this.mimHop),k,{talk:sp&&!this.suT&&this.ph!=='hers'&&this.ph!=='in',t,row:0});
  this.strip3(c,178,182,by+178);{const bg=pic(BG);if(bg){c.drawImage(bg,36,150,65,28,36,by+150,65,28);for(const [x,y,w]of[[556,178,1],[587,166,22]])if(w>1)c.drawImage(bg,x,y,w,12,x,by+y,w,12);}}
  c.globalAlpha=0.16;R(c,l,by+190,W,5,'#2a1206');c.globalAlpha=1;};
 g.trayDraw=function(c,t){const x=Math.round(this.tx),y=this.ty,turn=this.rt.turn;if(x<-460)return;c.globalAlpha=0.28;step(c,x+4,y+16,404,78,'#2a1206');c.globalAlpha=1;bit(c,'tray',x,y);
  const l=this.items.slice().sort((a,b)=>a.y-b.y),lean=Math.round((this.tilt||0)*(this.ph==='in'?-3:3));for(const i of l){const crab=i.f==='crab-a',b=B[i.f];let X=x+i.x+lean,Y=y+i.y-(i.hop>0?Math.round(Math.abs(Math.sin(i.hop*14))*4):0),k=0;if(i.fly!=null&&i.fly<1){k=i.fly;const e=k*(2-k);X=this.sux+(X-this.sux)*e;Y=this.edge-6+(Y-this.edge+6)*e-Math.sin(e*3.14)*46;}
   if(crab){X+=Math.round(Math.sin(t*1.7)*26);c.save();c.translate(Math.round(X),Math.round(Y));S.blob(c,0,-1,16,0.25);c.scale(2,2);put(c,Math.floor(t*6)%2?'crab-a':'crab-b',0,0);c.restore();}
   else{if(!(k>0&&k<1))S.blob(c,X,Y-2,b[2]*0.42,0.2);put(c,i.f,X,Y);}
   if(i.ok>0)P.tick(c,X+b[2]/2-12,Y-b[3]+2,1.7,GREEN);
   if((this.found&&i.bad&&this.ph!=='fix')||this.lit==='item'&&i.bad&&this.ph==='look'){const p=0.6+0.4*Math.sin(t*6),w=(crab?46:b[2])/2+6,h=(crab?34:b[3])/2+5;c.globalAlpha=p;c.lineWidth=2.6;c.strokeStyle=this.found?'#e03a2e':GOLD;c.beginPath();c.ellipse(X,Y-(crab?10:b[3]/2),w,h,-0.08,0,7);c.stroke();c.lineWidth=1;c.globalAlpha=1;}}
  c.fillStyle='#fff';for(const p of this.steam){c.globalAlpha=p.a*Math.sin(Math.min(1,p.t)*3.14);const r=p.t<0.5?2:3;R(c,Math.round(p.x),Math.round(p.y),r,r+1,'#fffdf4');}c.globalAlpha=1;
  for(const o of this.outs){if(o.crab){const X=o.x+o.t*620,Y=Math.min(this.by+300,o.y+Math.min(1,o.t*5)*26)-Math.abs(Math.sin(o.t*40))*3;c.save();c.translate(Math.round(X),Math.round(Y));c.scale(2,2);put(c,Math.floor(o.t*40)%2?'crab-a':'crab-b',0,0);c.restore();}
   else{const e=o.t,X=o.x+(this.sux-o.x)*e,Y=o.y+(this.edge-o.y)*e-Math.sin(e*3.14)*40;c.globalAlpha=1-Math.max(0,e-0.75)*4;put(c,o.f,X,Y);c.globalAlpha=1;}}};
 g.slipDraw=function(c,t){const s=this.slip,q=this.q;this.slipB=null;if(!s||!this.order||!q)return;const rt=this.rt,show=rt.written(rt.turn)||rt.turn&&rt.turn.timeUp,open=show||/^(hers|fix|cold)$/.test(this.ph),ls=this.order,z=14,lh=this.k>2?19:ls.length>3?16:17,w=Math.max(...ls.map(o=>textW(c,slipName(o[0],o[1]),z)))+26,h=ls.length*lh+(this.k>2?15:12),up=(1-s.t)*-90+(s.out?-s.out*s.out*170:0),x=Math.round(this.slx+Math.sin(this.sway*1.3)*1.2),y=Math.round(this.sly+up);this.slipB={x,y,w,h};
  c.save();c.beginPath();c.rect(-200,38+rt.vw.top,1100,600);c.clip();c.globalAlpha=0.25;R(c,x+3,y+4,w,h,'#2a1206');c.globalAlpha=1;R(c,x-1,y-1,w+2,h+2,'#a8741c');R(c,x,y,w,h,'#ffe9a3');R(c,x,y,w,8,'#f5d276');R(c,x+w-3,y+8,3,h-8,'#f0d489');for(let i=0;i<w;i+=6)R(c,x+i,y+h-1,3,2,'#a8741c');step(c,x+w/2-11,y-4,22,10,'#4a3a30');R(c,x+w/2-9,y-3,18,3,'#8a7a6c');
  const tot=rt.talkT||0,say=!show&&tot>0.1&&!this.suT&&/^(in|look|try|build)$/.test(this.ph);ls.forEach((o,i)=>{const yy=y+(this.k>2?11:9)+lh*i+lh/2,me=q.f===o[0],on=open||this.found&&me,ok=this.lineT>0&&this.lineOk===o[0];if(ok)R(c,x+4,yy-lh/2+1,w-8,lh-2,'#c9f0d2');else if(this.found&&me&&q.n)R(c,x+4,yy-lh/2+1,w-8,lh-2,'#ffc9b4');
   if(on||ok)text(c,slipName(o[0],o[1]),x+9,yy,z,INK);else{const ph=say?t*7:0;for(let j=0;j<(w-40)/6;j++){const a=3+((j*5+i*3)%4)+(say?Math.sin(ph+j+i*2)*2:0);R(c,x+26+j*6,yy-a/2,3,a,'#b08a4a');}P.speaker(c,x+9,yy-6,say,t);}
   R(c,x+6,yy+lh/2-1,w-12,1,'#e3c06a');});c.restore();};
 g.button=function(c,b,id,s,col,t,icon){const d=this.dn===id&&this.dt>0?2:0,lit=this.lit===id,sx=id==='not'&&this.nbad>0?Math.sin(this.nbad*46)*4:0;if(lit){c.globalAlpha=0.5+0.4*Math.sin(t*7);step(c,b.x-4,b.y-4,b.w+8,b.h+8,GOLD);c.globalAlpha=1;}panel(c,b.x+sx,b.y+d,b.w,b.h,col[0],{lip:col[1],foot:col[2]});const w=textW(c,s,22,'J')+34,x=b.x+sx+(b.w-w)/2;icon(x+12,b.y+d+b.h/2-2);text(c,s,x+32,b.y+d+b.h/2-2,22,'#fff','left','J');};
 g.lookRow=function(c,t){const m=this.ry+this.rh/2;panel(c,12,this.ry,214,this.rh,'#fff8d6');const s=this.n<4||this.rt.turn&&this.rt.turn.demo?'Tap the wrong thing!':"What's wrong?";text(c,s,119,m-2,18,INK,'center');const a=Math.round(Math.sin(t*5)*2);for(let i=0;i<7;i++)R(c,109+i+0.5,this.ry-5+a-i,20-i*2-1,1.3,INK);
  this.button(c,this.nb,'not','Not here!',['#e8743a','#ffc08a','#a8451c'],t,(x,y)=>{c.strokeStyle='#fff';c.setLineDash([3,3]);c.lineWidth=2;c.strokeRect(x-10,y-10,20,20);c.setLineDash([]);c.lineWidth=1;text(c,'?',x,y,18,'#fff','center','J');});
  this.button(c,this.gb,'good','All good!',['#2f9e68','#a6ecc0','#1c5c49'],t,(x,y)=>{const im=pic(BG),j=this.bellT>0?Math.sin(this.bellT*50)*2:0;step(c,x-11+j,y-3,22,12,'#4a2c1c');step(c,x-9+j,y-8,18,14,'#4a2c1c');step(c,x-8+j,y-7,16,13,'#f0b73a');R(c,x-5+j,y-5,3,6,'#fff0b8');R(c,x-10+j,y+5,20,3,'#b9763f');R(c,x-2+j,y-11,4,4,'#4a2c1c');});};
 g.tile=function(c,q,t){if(q.y>this.fl+4)return;const h=this.rh,k=q.up<1?Math.abs(Math.cos(q.up*3.1416)):1,face=q.up>0.5,w=Math.max(6,q.w*k),x=q.x+(q.w-w)/2+(q.shake>0?Math.sin(q.shake*46)*4:0),y=q.y-(q.lit?Math.abs(Math.sin(t*5))*3:0);
  if(q.on){c.globalAlpha=0.22;step(c,q.x+2,q.y+2,q.w-4,h-4,'#3a2416');c.globalAlpha=1;return;}
  if(!face){panel(c,x,y,w,h,SEA,{lip:'#8fdcd2',foot:'#1d6166'});if(k<0.9)return;for(let j=0;j<3;j++)for(let i=0;i<(w-20)/16;i++){R(c,x+9+i*16+(j%2)*5,y+10+j*11,6,2,'#57b9b5');R(c,x+15+i*16+(j%2)*5,y+12+j*11,4,2,'#57b9b5');}return;}
  panel(c,x,y,w,h,q.red>0?'#f3d9cd':q.lit?'#fff0a0':'#fff8e6',q.red>0?{line:'#a8473c',foot:'#d9a596'}:q.lit?{line:'#c9740c',foot:'#e5b43a'}:{});if(k<0.9)return;text(c,q.s,x+w/2,y+h/2-2,this.tz||18,q.red>0?'#c2261c':INK,'center');};
 /* the paper she writes the report on */
 g.paper=function(c,t){const pre=this.q.pre?this.q.pre+' ':'',s=pre+this.strip.join(' '),done=/[.!]$/.test(this.strip[this.strip.length-1]||''),bad=this.badT>0?this.badWord:'',z=19,w0=textW(c,s,z),wb=bad?textW(c,' '+bad,z):0,w=Math.max(230,w0+wb+(done?52:78)),x=Math.round(320-w/2),y=this.sy;c.globalAlpha=0.3;R(c,x+3,y+4,w,30,'#1a0c05');c.globalAlpha=1;R(c,x-1,y-1,w+2,32,INK);R(c,x,y,w,30,done?'#e3f8e2':'#fffdf4');R(c,x+18,y+25,w-36,1.4,'#c9d6e2');
  P.speaker(c,x+7,y+9,this.ph==='hers'&&this.rt.talkT>0.06,t);let X=x+26;if(pre){text(c,pre.trim(),X,y+14,z,'#7a6a5a');X+=textW(c,pre,z);}const m=this.strip.join(' ');if(m){text(c,m,X,y+14,z,INK);X+=textW(c,m+' ',z);}if(bad){text(c,bad,X,y+14,z,'#c2261c');R(c,X,y+15,textW(c,bad,z),2,'#c2261c');X+=textW(c,bad+' ',z);}
  if(!done){if(Math.sin(t*6)>-0.3)R(c,X,y+5,2,18,RED);c.globalAlpha=0.5;for(let i=0;i<3;i++)R(c,X+8+i*8,y+20,4,2,INK);c.globalAlpha=1;}else P.tick(c,x+w-20,y+8,1.6,GREEN);};
 g.micIcon=function(c,x,y,f){step(c,x-5,y-12,10,16,f);R(c,x-8,y-2,2,5,f);R(c,x+6,y-2,2,5,f);R(c,x-6,y+3,2,3,f);R(c,x+4,y+3,2,3,f);R(c,x-4,y+6,8,2,f);R(c,x-1,y+8,2,4,f);};
 g.sayButton=function(c,t){const b=this.sb,m=this.mic,mic=m||this.canMic(),d=this.dn==='say'&&this.dt>0?2:0,s=m?(m.on?'Listening...':'...'):mic?'Say it!':'I said it',pu=!m?0.5+0.5*Math.sin(t*5):0;if(pu){c.globalAlpha=0.35+0.4*pu;step(c,b.x-4,b.y-4,b.w+8,b.h+8,GOLD);c.globalAlpha=1;}panel(c,b.x,b.y+d,b.w,b.h,m&&m.on?'#d8483c':'#e8743a',{lip:'#ffc08a',foot:'#a8451c'});const w=textW(c,s,24,'J'),x=b.x+b.w/2-w/2;if(mic){this.micIcon(c,x-4,b.y+b.h/2-2+d,'#fff');text(c,s,x+12,b.y+b.h/2-2+d,24,'#fff','left','J');}else text(c,s,b.x+b.w/2,b.y+b.h/2-2+d,26,'#fff','center','J');};
 g.draw=function(c,t){const rt=this.rt,v=rt.vw,turn=rt.turn,k=this.k;this.world(c,t);this.trayDraw(c,t);this.slipDraw(c,t);
  const by=Math.max(44+v.top,this.hy+(k>2?20:2));
  if(this.q&&/^(look|try|build)$/.test(this.ph)){const s=this.mimT||(this.ph==='look'?OKQ:this.bad()?WHATQ:OKQ),mw=this.mix-13*k-14-(this.slipB?this.slipB.x+this.slipB.w+4:300)-60;S.beside(c,rt,{side:'right',x:this.mix-13*k-6,y:by,lines:rowsOf(c,s,14,Math.max(84,mw)).map(z=>({s:z})),shown:true,p:turn&&turn.clock&&!turn.done?this.left():null});}
  else if(this.mimT&&this.ph!=='hers'){const w=170;S.beside(c,rt,{side:'right',x:this.mix-13*k-6,y:by,lines:rowsOf(c,this.mimT,14,w).map(z=>({s:z})),shown:true});}
  if(this.suT&&/^(in|look|fix)$/.test(this.ph))S.beside(c,rt,{x:this.sux+13*k+6,y:by+(this.ph==='fix'?0:0),lines:rowsOf(c,this.suT,14,this.ph==='fix'?170:120).map(z=>({s:z})),shown:true});
  if(this.ph==='look'||this.ph==='in')this.lookRow(c,t);
  if(this.q&&/^(try|build|hers|cold)$/.test(this.ph)&&(this.strip.length||this.ph!=='cold'))this.ph==='try'?0:this.paper(c,t);
  if(/^(try|build)$/.test(this.ph))this.tiles.forEach(q=>this.tile(c,q,t));
  if(this.ph==='try'){const s=this.mic?(this.heard||'Listening...'):'Say it out loud first!',w=textW(c,s,17)+28,x=240,y=this.ry+this.rh/2-15-(this.jog>0?Math.abs(Math.sin(this.jog*14))*5:0);panel(c,x-w/2,y,w,29,GOLD,{foot:'#d99a1c',lip:'#fff0b8'});text(c,s,x,y+13,17,INK,'center');this.sayButton(c,t);}
  S.toastDraw(c,this,239,this.ry-32);this.fin.draw(c);};
 /* what the count in the top bar counts: a tray */
 g.countPic=(c,x,y)=>{step(c,x,y+9,20,11,INK);step(c,x+1,y+10,18,9,'#b9763f');R(c,x+4,y+12,12,4,'#fff4dc');step(c,x+5,y+3,9,10,INK);step(c,x+6,y+4,7,8,'#7d9cc6');R(c,x+7,y+4,5,2,'#f0b73a');};
 /* every line this game can say, for the voice builder (tools/minigame-lines.js) */
 g.allLines=function(){const o=[],seen={},add=(v,s)=>{if(!seen[v+s]){seen[v+s]=1;o.push([v,s]);}};T.concat([GOOD]).forEach(q=>{if(q.pre)add(HER,q.pre);add(HER,q.s.join(' '));});FILL.forEach(f=>{add(MIMI,readOut(f,1));if(TWO.indexOf(f)>=0||f==='cake')add(MIMI,readOut(f,2));});['tea','coldtea'].forEach(f=>add(MIMI,readOut(f,3)));
  [OKQ,LOOK,SORRY,GO,COLD,END].forEach(s=>add(MIMI,s));SUS.concat([SUCRAB,SUHI]).forEach(s=>add(SU,s));return o;};
 g._T=T;
 return g;
});
})();
