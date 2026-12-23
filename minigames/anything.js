/* EnglishTown mini-game: Anything Else? (July, Mimi's beach café on Sunny Island; the café job from day 4). She is the waitress, out on
   the sand with six umbrella tables. Hands go up; she taps a table and walks there, and the picture comes close: every table is a small
   talk of three turns.
     1. The guest opens ("I'd like a tea and some rice, please." or "It's so hot today!" or "Is there a free seat?").
     2. Her turn, the graded one. A thought over her head shows what she wants to say, and the three cards lie face down until she has
        said it (microphone) or taps "I said it". What the phone hears is never graded. The two wrong cards are real slips.
     3. The guest closes ("No, that's all, thanks." or "Yes. A soup too, please."), and she puts the whole order on her tray.
   The clock everybody sees is the three o'clock rain: the cloud comes over the sea as the shift goes on, the light goes grey, and when it
   reaches the sun it rains and everybody runs in. Each question's own time is the face in the guest's bubble; the others who wait have a
   face too, and somebody kept waiting until it is red costs the coin.
   A wrong card, or a thing nobody ordered, costs a heart, once a table. Special moment: a gull takes the student's chips.
   Levels: 1 written, one hand at a time, two later; 2 written in the first half, two hands; 3 by ear, three hands, and people change
   their mind.
   Pictures: tools/draft/july/anything.py, july-beach-cafe.png. Needs minigames.js, parts.js and stage.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,INK,GOLD,RED}=P;
const A='assets/world/',C='assets/characters/',BG=A+'july-beach-cafe.png',FRONT=A+'july-anything-front.png',BITS=A+'july-anything-bits.png',HER='nar',MIMI='mimi',GREEN='#2f9e68',SEA='#2b8f94';
const B={'cloud-0':[318,67,195,58],'cloud-1':[179,134,110,38],'f-cake':[595,67,39,46],'f-chips':[477,134,40,26],'f-coldtea':[514,67,33,47],'f-fish':[420,134,56,30],'f-icecream':[0,134,38,46],'f-noodles':[39,134,46,40],'f-rice':[134,134,44,40],'f-soup':[86,134,47,40],'f-tea':[548,67,46,46],'g1-0':[0,0,52,66],'g1-1':[53,0,52,66],'g1-2':[106,0,52,66],'g2-0':[159,0,52,66],'g2-1':[212,0,52,66],'g2-2':[265,0,52,66],'g3-0':[318,0,52,66],'g3-1':[371,0,52,66],'g3-2':[424,0,52,66],'g4-0':[477,0,52,66],'g4-1':[530,0,52,66],'g4-2':[583,0,52,66],'g5-0':[0,67,52,66],'g5-1':[53,67,52,66],'g5-2':[106,67,52,66],'g6-0':[159,67,52,66],'g6-1':[212,67,52,66],'g6-2':[265,67,52,66],'gull-a':[122,181,36,14],'gull-b':[179,181,36,13],'gull-c':[216,181,15,12],'s-cake':[555,134,18,20],'s-chips':[159,181,19,13],'s-coldtea':[518,134,15,21],'s-fish':[95,181,26,15],'s-icecream':[574,134,17,20],'s-noodles':[592,134,21,19],'s-rice':[0,181,21,19],'s-soup':[614,134,22,19],'s-tea':[534,134,20,20],'white-0':[290,134,129,37],'white-1':[22,181,72,17]};

/* ---------------- what people say ----------------
   g who, k the kind of talk, w the words it is about, o the opening, i what they order in it, q her line, x two wrong ones (the slip in
   brackets), pic her thought, c how it can end: [the line, more to bring]. on: what is on the table before. ch: a change of mind (level 3) */
const ELSE=['Anything else?',['Any else?','What else thing?','Anything other?']],ALL="No, that's all, thanks.";
const T=[
 {g:1,k:'else',w:'anything else',o:"I'd like a tea and some rice, please.",i:['tea','rice'],c:[[ALL],['Yes. A soup too, please.',['soup']]],ch:['Sorry! No rice. Some noodles, please.','rice','noodles']},
 {g:2,k:'else',w:'anything else ofcourse',pre:'Of course. ',o:"I'd like a fish and two teas, please.",i:['fish','tea','tea'],c:[[ALL],['Yes. Some rice too, please.',['rice']]]},
 {g:3,k:'else',w:'anything else sure',pre:'Sure. ',o:"I'd like a cake and a tea, please.",i:['cake','tea'],c:[[ALL],['Yes. An ice cream too, please.',['icecream']]],ch:['Sorry! No cake. An ice cream, please.','cake','icecream']},
 {g:4,k:'else',w:'anything else',o:"I'd like some noodles, please.",i:['noodles'],c:[[ALL],['Yes. A cold tea too, please.',['coldtea']]],ch:['Sorry! No noodles. A fish, please.','noodles','fish']},
 {g:5,k:'else',w:'anything else sure',pre:'Sure. ',o:"I'd like some chips, please.",i:['chips'],c:[['Yes. Two cold teas too, please.',['coldtea','coldtea']],[ALL]]},
 {g:6,k:'else',w:'anything else ofcourse',pre:'Of course. ',o:"I'd like two cold teas, please.",i:['coldtea','coldtea'],c:[[ALL],['Yes. Some chips too, please.',['chips']]]},
 {g:3,k:'also',w:'also else',o:'A cake, please. What else is there?',i:['cake'],pic:'icecream',q:'There is also ice cream.',x:['Also [have] ice cream.','There also [have] ice cream.'],c:[['Lovely! An ice cream too, please.',['icecream']],['No, only the cake, thanks.']]},
 {g:5,k:'also',w:'also else',o:'Some chips, please. What else is there?',i:['chips'],pic:'cake',q:'There is also cake.',x:['Also [have] cake.','There also [have] cake.'],c:[['Ooh! A cake too, please.',['cake']],['Hmm. Only the chips, thanks.']]},
 {g:1,k:'also',w:'also else',o:'A tea, please. What else is there?',i:['tea'],pic:'fish',q:'There is also fish.',x:['Also [have] fish.','There also [have] fish.'],c:[['Good. A fish too, please.',['fish']],['No, only the tea, thanks.']]},
 {g:2,k:'only',w:'only',o:'Can I have three cakes, please?',i:[],pic:'cake',q:'Sorry, there is only one.',x:['Sorry, [only has] one.','Sorry, there only [have] one.'],c:[['Okay. One cake, please.',['cake']],['Okay. Then a soup, please.',['soup']]]},
 {g:4,k:'only',w:'only',o:'Can I have two fish, please?',i:[],pic:'fish',q:'Sorry, there is only one.',x:['Sorry, [only has] one.','Sorry, there only [have] one.'],c:[['Okay. One fish, please.',['fish']],['Then some rice, please.',['rice']]]},
 {g:6,k:'some',w:'something',o:"It's so hot today!",i:[],pic:'coldtea',q:'Would you like something cold?',x:['Would you like [cold something]?','Would you like something [is] cold?'],c:[['Yes! A cold tea, please.',['coldtea']],['Yes! An ice cream, please.',['icecream']]]},
 {g:4,k:'some',w:'something',o:"I'm wet, and I'm cold!",i:[],pic:'soup',q:'Would you like something hot?',x:['Would you like [hot something]?','Would you like something [is] hot?'],c:[['Yes! A soup, please.',['soup']],['Yes, please! A tea!',['tea']]]},
 {g:5,k:'seat',w:'seat sure a',o:'Is there a free seat?',i:[],pic:'chair',q:'Sure! There is a seat here.',x:['Sure! [Here has] a seat.','Sure! There is [the] seat here.'],c:[['Thanks! A cold tea, please.',['coldtea']],['Great! Some noodles, please.',['noodles']]]},
 {g:1,k:'seat',w:'seat sure a',o:'Is there a free seat?',i:[],pic:'chair',q:'Sure! There is a seat here.',x:['Sure! [Here has] a seat.','Sure! There is [the] seat here.'],c:[['Thank you. A tea, please.',['tea']],['Thank you. Some rice, please.',['rice']]]},
 {g:2,k:'new',w:'a',on:['soup'],o:'Excuse me. There is sand in my soup.',i:[],pic:'soup',q:"I'm sorry! Here is a new one.",x:["I'm sorry! Here [have] a new one.","I'm sorry! Here is [new] one."],c:[["Thank you. That's all.",['soup']]]},
 {g:6,k:'new',w:'a',on:['tea'],o:'Excuse me. There is a fly in my tea.',i:[],pic:'tea',q:"I'm sorry! Here is a new one.",x:["I'm sorry! Here [have] a new one.","I'm sorry! Here is [new] one."],c:[["Thank you. That's all.",['tea']]]},
 {g:3,k:'new',w:'nothing a',on:[],o:'Excuse me. There is nothing in my cup.',i:[],pic:'tea',q:"I'm sorry! Here is a new one.",x:["I'm sorry! Here [have] a new one.","I'm sorry! Here is [new] one."],c:[["Thank you. That's all.",['tea']]]},
 {g:5,k:'gull',w:'nothing',on:['chips'],o:'My chips! There is nothing on my plate!',i:[],pic:'chips',q:'Oh no! Here are some more.',x:['Oh no! Here [have] some more.','Oh no! Here [is] some more.'],c:[['Thank you! Bad bird!',['chips']]]},
 {g:6,k:'total',w:'total the',on:['noodles','coldtea'],o:"What's the total, please?",i:[],bill:[['noodles',12],['coldtea',5]],q:'The total is seventeen.',x:['[Total] is seventeen.','The total is [seventy].'],c:[['Here you are. Thanks!']]},
 {g:2,k:'total',w:'total the',on:['fish','tea'],o:'How much is it?',i:[],bill:[['fish',9],['tea',5]],q:'The total is fourteen.',x:['[Total] is fourteen.','The total is [forty].'],c:[['Here you are. Thank you!']]},
 {g:1,k:'total',w:'total the',on:['soup','rice'],o:'How much is it?',i:[],bill:[['soup',20],['rice',10]],q:'The total is thirty.',x:['[Total] is thirty.','The total is [thirteen].'],c:[['Here you are. Thank you!']]}];
const SORRY='Sorry?',END=['Here is the rain! Everybody in!','Good work today!'];
const WORDS=['something','anything','nothing','else','also','only','sure','ofcourse','total','seat','a','the'];
const MENU=['tea','coldtea','soup','noodles','rice','fish','chips','cake','icecream'],NAME={tea:'tea',coldtea:'cold tea',soup:'soup',noodles:'noodles',rice:'rice',fish:'fish',chips:'chips',cake:'cake',icecream:'ice cream'};
const plain=s=>s.replace(/[\[\]]/g,'');
/* the tables on the sand (their foot), whose they are and which umbrella: tools/draft/july/spots.json, a little further apart, so she can stand between them */
const TB=[[320,250,3,'red'],[440,241,1,'yellow'],[560,250,6,'blue'],[254,328,4,'yellow'],[376,320,5,'blue'],[498,325,2,'red']];
/* a line on two or three rows, never one word alone when it can be helped */
const rowsOf=(c,s,z,mw)=>{if(textW(c,s,z)>mw&&/[.!?] /.test(s)){const o=[];s.replace(/([.!?]) /g,'$1|').split('|').forEach(q=>{const j=o.length?o[o.length-1]+' '+q:'';if(j&&textW(c,j,z)<=mw)o[o.length-1]=j;else o.push(q);});return [].concat(...o.map(q=>textW(c,q,z)>mw?rowsOf(c,q.replace(/([.!?]) /g,'$1\u00a0'),z,mw):[q])).map(q=>q.replace(/\u00a0/g,' '));}const a=s.split(' ');let out=[s];for(let n=2;n<5&&Math.max(...out.map(r=>textW(c,r,z)))>mw;n++){const goal=textW(c,s,z)/n;out=[];let r='';a.forEach((w,i)=>{const q=r?r+' '+w:w;if(r&&out.length<n-1&&(textW(c,q,z)>mw||textW(c,q,z)>goal*1.12)){out.push(r);r=w;}else r=q;});out.push(r);}return out;};

MiniGames.titles.anything='Anything Else?';
MiniGames.register('anything',function(){
 const g={view:{minH:288},cfg:{warm:2,rush:2},rulebook:true,controls:'tap',clock:[0,48,42,38],minWords:4,maxWords:8,title:'ANYTHING ELSE?',capX:374,outro:true,voice:MIMI,
  card:{host:'Mimi',who:'si-mimi',face:C+'face-si-mimi.png',goal:'Take the orders. Always ask if they want more!'}};
 g.makeWords=function(list,ctx,opts){const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.cfg={warm:2,rush:[0,2,3,4][lv]};const l=S.take(list,ctx,{only:w=>WORDS.indexOf(w.id)>=0,n:8,month:7}),k=shuffle(WORDS);
  /* a word whose month isn't loaded (the check plays this in January): its own name will do */
  while(l.length<6&&k.length){const id=k.pop();if(!l.some(w=>w.id===id))l.push(Object.assign({id,t:id==='ofcourse'?'of course':id,draw:S.hearIcon},S.word(id)||{}));}return l;};
 g.init=function(rt){this.rt=rt;S.preload([BG,FRONT,BITS,A+'july-prop-beach-chair.png',A+'july-prop-beach-chair-1.png'].concat(...['red','blue','yellow'].map(k=>[A+'july-prop-umbrella-'+k+'.png',A+'july-prop-umbrella-'+k+'-shut.png']),...['si-her-work','si-mimi',...[1,2,3,4,5,6].map(i=>'si-guest'+i)].map(S.hostPics)));
  this.tabs=TB.map((q,i)=>({i,x:q[0],y:q[1],g:q[2],col:q[3],food:i%3===1?[pick(MENU)]:[],sc:null,p:1,up:0,seat:true,hop:0}));
  this.ph='gap';this.w=0.4;this.her={x:262,y:283,row:0,d:0,path:[]};this.at=null;this.zoom=0;this.cam={x:320,y:180,z:1};this.cards=[];this.tray=[];this.want=[];this.used={};this.last=-1;this.done=0;this.talk=null;this.said=[];this.lines=[];
  this.dark=0;this.cloud=0;this.fly=[];this.gull={st:'sand',x:586,y:300,t:0};this.wig=0;this.nod=0;this.fin=new S.Finger(this);this.act=0;this.plan=null;this.mic=null;this.tok=0;this.over=0;this.rain=0;this.drops=[];this.onView(rt.vw);};
 g.begin=function(){const use={},W=this.rt.words;for(const it of this.rt.dir.q){if(!it.demo&&use[it.word.id]){const o=W.find(w=>!use[w.id]);if(o)it.word=o;}use[it.word.id]=1;}this.ph='gap';this.w=0.4;};

 /* ---------- the places on the screen ---------- */
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),big=fl>=420,small=fl<340;this.rh=big?76:small?58:66;this.ry=fl-this.rh-5;
  this.dy=v.H>=360?0:Math.min(46,360-v.H);this.oy=v.H>360?v.H-360:0;const band=this.ry-10-(42+v.top);this.fy=Math.round(42+v.top+Math.min(band-4,168+(band-168)*0.62));this.lay(true);};
 /* the world in the picture's own units: z 1 shows the whole beach, z 2 one table */
 g.X=function(x){const q=this.cam;return (x-q.x)*q.z+q.sx;};g.Y=function(y){const q=this.cam;return (y-q.y)*q.z+q.sy;};
 g.camera=function(dt){const v=this.rt.vw,want=this.zoom?1:0,q=this.cam;q.k=q.k==null?0:q.k;q.k+=(want-q.k)*(1-Math.pow(0.0015,dt));if(Math.abs(want-q.k)<0.004)q.k=want;const k=q.k*q.k*(3-2*q.k),t=this.at||this.lastAt||{x:320,y:250};q.z=1+k;
  /* where the table's foot stands on the screen, far and near */
  const fx=t.x,fy=t.y-this.dy+this.oy,nx=356,ny=this.fy;q.x=t.x;q.y=t.y;q.sx=fx+(nx-fx)*k;q.sy=fy+(ny-fy)*k;if(q.k===0||q.k===1){q.sx=Math.round(q.sx);q.sy=Math.round(q.sy);}};
 g.lay=function(now){const y=this.ry,h=this.rh,cs=this.cards||[];if(this.ph==='try'){const w=146;cs.forEach((q,i)=>{q.hx=12+i*(w+8);q.hy=y;q.w=w;q.h=h;});}else{const w=200;cs.forEach((q,i)=>{q.hx=12+i*(w+8);q.hy=y;q.w=w;q.h=h;});}if(now)cs.forEach(q=>{q.x=q.hx;q.y=q.hy;});
  this.sayB={x:480,y,w:150,h};const ws=MENU.map(f=>44+NAME[f].length*5.4),k=(616-4*(ws.length-1))/ws.reduce((a,b)=>a+b,0);let mx=12;this.mb=MENU.map((f,i)=>{const w=Math.round(ws[i]*k),o={f,x:mx,y,w,h};mx+=w+4;return o;});};

 /* ---------- hands up ---------- */
 g.choose=function(id,special){const busy=q=>{const t=this.tabs.find(z=>z.g===q.g);return !t||t.sc||t===this.at||t===this.lastAt&&this.tabs.filter(z=>!z.sc).length>2;};let l=T.filter(q=>!busy(q));if(special){const s=T.find(q=>q.k==='gull');if(!busy(s))return s;}
  let b=null,bs=1e9;for(const q of shuffle(l)){const s=(q.w.split(' ').indexOf(id)>=0?0:6)+(this.used[T.indexOf(q)]||0)*9+(this.used['k'+q.k]||0)*1.6+(q.k==='else'&&this.done<2?-3:0)+(this.used['g'+q.g]||0)*0.8+(q.k==='gull'?3:0);if(s<bs){bs=s;b=q;}}return b;};
 g.raise=function(sc){if(!sc)return;const t=this.tabs.find(z=>z.g===sc.g);this.used[T.indexOf(sc)]=(this.used[T.indexOf(sc)]||0)+1;this.used['k'+sc.k]=(this.used['k'+sc.k]||0)+1;this.used['g'+sc.g]=(this.used['g'+sc.g]||0)+1;
  t.sc=sc;t.p=1;t.up=0;t.wait=0.1+Math.random()*0.5;if(sc.on)t.food=sc.on.slice();else if(sc.k!=='else'||t.food.length>1)t.food=[];if(sc.k==='seat'){t.seat=false;t.food=[];t.come=1;}
  if(sc.k==='gull'){t.wait=2.1;this.gull={st:'swoop',x0:700,y0:t.y-150,tb:t,t:0};}};
 g.turnOn=function(){const rt=this.rt,t=rt.nextTurn();if(!t){this.finish();return;}const lv=this.level,left=1+rt.dir.q.filter(q=>!q.demo).length+(rt.dir.finale?0:1),n=t.demo?1:Math.min(left,lv===1?(rt.progress()>0.45?2:1):lv===2?2:3),up=()=>this.tabs.filter(z=>z.sc).length;
  if(t.demo)this.raise(T[3]);else{const ids=[t.word.id].concat(rt.dir.q.map(q=>q.word.id));if(t.special&&!this.tabs.some(z=>z.sc&&z.sc.k==='gull'))this.raise(this.choose(ids[0],true));let i=0;while(up()<n&&i<8)this.raise(this.choose(ids[i++]||pick(WORDS)));}
  this.ph='floor';this.act=0;this.plan=null;this.fa=0;};
 g.hands=function(){return this.tabs.filter(t=>t.sc&&!(t.wait>0));};

 /* ---------- to a table ---------- */
 g.go=function(t){const h=this.her,x=t.x+39,y=t.y+1;Sound.pop();this.at=t;this.lastAt=t;const rt=this.rt,w=t.sc.w.split(' ');if(!rt.turn.demo&&w.indexOf(rt.turn.word.id)<0){const o=rt.words.filter(q=>w.indexOf(q.id)>=0)[0];if(o)rt.turn.word=o;}
  if(t.p<=0.25)rt.slip();h.path=Math.abs(h.y-y)<14&&Math.abs(h.x-x)<150?[[x,y]]:[[h.x,284],[x,284],[x,y]];this.ph='walk';};
 g.arrive=function(){const t=this.at,sc=t.sc,c=this.rt.turn.demo?sc.c[0]:this.level===1&&this.done<2?sc.c[0]:pick(sc.c);this.her.row=0;this.zoom=1;this.end=c;this.want=sc.i.concat(c[1]||[]);this.tray=[];this.bad=0;this.lines=[sc.o];this.nod=0.3;this.hintI=0;this.herSay='';
  const E=sc.k==='else',pre=sc.pre||'';this.q=E?pre+ELSE[0]:sc.q;const x=(E?shuffle(ELSE[1]).slice(0,2).map(s=>'['+s+']').map(s=>pre+s):sc.x);
  this.cards=shuffle([this.q].concat(x)).map((s,i)=>({s,ok:s===this.q,i,up:0,x:12+i*154,y:this.fl+20+i*10}));this.ph='try';this.lay();this.act=-0.2;this.heard='';
  S.speak(this.rt,[['guest'+sc.g,sc.o]],this.rt.turn.slow||this.rt.dir.slow);};
 g.live=function(){const rt=this.rt,t=rt.turn;return !!t&&!t.done&&!t.timeUp&&!(rt.lockT>0)&&/^(floor|try|pick|items)$/.test(this.ph);};
 g.repeat=function(){const sc=this.at&&this.at.sc;if(!sc)return;const v='guest'+sc.g;S.speak(this.rt,(this.ph==='items'?this.lines.filter(s=>s!==ALL):[sc.o]).map(s=>[v,s]),this.rt.dir.slow);this.nod=0.3;};
 g.onHear=function(){if(/^(try|pick|items)$/.test(this.ph)&&!this.mic)this.repeat();};
 g.onHint=function(){if(!this.live()||this.mic)return;if(this.ph==='floor')return;this.rt.hint();if(this.ph==='try')this.flip();if(this.ph==='pick')this.cards.forEach(q=>{if(q.ok)q.lit=1;});else this.hintI=1;};

 /* ---------- she says it first ---------- */
 g.canMic=function(){const H=window.Hear;if(window.TEST||this.rt.auto||this.micOff||this.rt.opts.silent||!H||!H.listen)return false;try{const own=!!(H.builtIn&&H.builtIn()),down=window.Formats&&Formats.mic&&Formats.mic.down?Formats.mic.down():'';return !!(H.can?H.can():H.ok)&&!down&&(own||String(location.protocol)!=='file:');}catch(e){return false;}};
 g.hush=function(){const m=this.mic;this.mic=null;this.tok++;if(m){clearInterval(m.iv);if(m.api)try{m.api.stop(true);}catch(e){}}};
 g.sayIt=function(){const rt=this.rt;if(this.ph!=='try')return;if(this.mic){if(this.mic.on&&this.mic.api)try{this.mic.api.stop();}catch(e){}return;}if(!this.canMic()){this.flip();return;}
  rt.sayId=(rt.sayId|0)+1;rt.speaking=0;rt.talkT=0.06;try{window.Snd&&Snd.stop&&Snd.stop();}catch(e){}const id=++this.tok,m=this.mic={on:0,api:null},mine=()=>this.tok===id&&this.mic===m&&!rt.dead,want=this.q;
  m.iv=setInterval(()=>{if(!mine()){clearInterval(m.iv);return;}if(rt.paused||rt.state!=='play'||document.hidden)this.hush();},120);
  const api=Hear.listen({choices:[want],listening:()=>{if(mine())m.on=1;},heard:s=>{if(mine())this.heard=String(s||'');},fits:gs=>mine()&&gs.some(s=>Hear.sim(s,want)>=0.6),
   done:r=>{if(!mine())return;this.hush();r=r||{};if(r.error&&!/none|no-speech|aborted/.test(r.error))this.micOff=1;if(r.text)this.heard=r.text;if(this.ph==='try'&&(r.ok||r.text||this.micOff||this.tried)){if(r.ok)S.toast(this,'Nice!',1.4);this.flip();}else{this.tried=1;S.toast(this,"I didn't hear you. Again!",2);}}});
  if(mine())m.api=api;else if(api)try{api.stop(true);}catch(e){}};
 g.flip=function(){this.hush();if(this.ph!=='try')return;this.ph='pick';this.tried=0;this.lay();this.cards.forEach((q,i)=>{q.late=0.06+i*0.09;q.turn=1;});this.act=-0.35;[0,0.09,0.18].forEach((d,i)=>Sound.tone(420+i*90,0.07,'triangle',0.05,null,d));};
 g.wait=function(ph,w,then){this.ph=ph;this.w=w;this.then=then;};
 g.choosing=function(q){const rt=this.rt,sc=this.at.sc,v='guest'+sc.g;if(q.gone)return;if(!q.ok){q.gone=1;q.shake=0.6;this.bad++;if(!rt.turn.missed)rt.markMiss();rt.fxWrong(q.hx+q.w/2,q.hy+4);this.oops=1.3;this.nod=0.3;S.speak(rt,[[v,SORRY]]);if(this.bad>1)this.cards.forEach(z=>{if(z.ok)z.lit=1;});return;}
  q.won=1;Sound.right(1);for(let i=0;i<6;i++)rt.parts.push(new rt.FX.Px(q.hx+q.w/2,q.hy+6,(Math.random()-0.5)*110,-60*Math.random(),0.4,GOLD));this.answer();};
 g.answer=function(late){const rt=this.rt,sc=this.at.sc,v='guest'+sc.g;this.herSay=plain(this.q);S.speak(rt,[[HER,this.herSay]]);
  this.wait('hers',0.15,()=>{this.cards.forEach(q=>{q.away=1;});if(sc.k==='seat')this.at.seat=true;const more=this.end[0],ch=!late&&this.level===3&&sc.ch&&!rt.turn.demo&&Math.random()<0.7?sc.ch:null;this.lines.push(more);this.nod=0.3;const say=[[v,more]];if(ch){this.lines.push(ch[0]);say.push([v,ch[0]]);const i=this.want.indexOf(ch[1]);if(i>=0)this.want[i]=ch[2];}
   if(sc.k==='total'){this.herSay='';S.speak(rt,say);this.wait('close',0.3,()=>this.served(late));Sound.coin();return;}
   if(late){S.speak(rt,say);this.tray=this.want.slice();this.wait('close',0.8,()=>this.served(true));return;}
   S.speak(rt,say,rt.dir.slow);this.ph='items';this.act=-0.5;});};

 /* ---------- the tray ---------- */
 g.need=function(){const l=this.want.slice();this.tray.forEach(f=>{const i=l.indexOf(f);if(i>=0)l.splice(i,1);});return l;};
 g.take=function(b){const rt=this.rt,l=this.need(),x=b.x+b.w/2;if(l.indexOf(b.f)<0){if(!rt.turn.missed)rt.markMiss();b.shake=0.5;rt.fxWrong(x,b.y+6);this.oops=0.01;if(++this.bad>1)this.hintI=1;this.nod=0.3;this.repeat();return;}
  this.tray.push(b.f);this.hintI=0;Sound.pick();this.fly.push({f:b.f,x,y:b.y+20,t:0,n:this.tray.length-1});if(l.length<2)this.wait('close',0.35,()=>this.served());};
 g.served=function(late){const rt=this.rt,t=this.at,sc=t.sc;if(sc.k!=='total'){t.food=(sc.i.length||sc.k!=='new'?this.want:this.want).slice(0,4);t.hop=0.35;Sound.place();this.tray=[];}else t.food=[];
  if(!late){rt.fxRight(this.X(t.x),this.Y(t.y-46));if(sc.k==='gull'||rt.turn.special)rt.fxHearts(this.X(t.x-46),this.Y(t.y-62));rt.endTurn();}this.happy=0.9;t.sc=null;this.done++;this.herSay='';this.wait('bye',0.55,()=>{this.zoom=0;this.at=null;this.lines=[];this.cards=[];this.wait('gap',0.3,()=>this.turnOn());});};
 g.onTimeUp=function(turn){const rt=this.rt;this.hush();rt.endTurn(turn);let t=this.at;if(!t||this.ph==='floor'||this.ph==='walk'){t=t||this.tabs.filter(z=>z.sc)[0];if(!t){this.wait('gap',0.3,()=>this.turnOn());return;}this.at=this.lastAt=t;this.her.x=t.x+39;this.her.y=t.y+1;this.her.path=[];t.wait=0;this.arrive();}
  if(this.ph==='items'){this.hintI=0;this.tray=this.want.slice();this.wait('close',1.1,()=>this.served(true));return;}this.ph='pick';this.lay();this.cards.forEach(q=>{q.turn=1;q.late=0;if(q.ok)q.won=1;else q.gone=1;});this.answer(true);};

 /* ---------- three o'clock ---------- */
 g.finish=function(){if(this.over)return;this.over=1;this.zoom=0;this.at=null;this.tabs.forEach(t=>{t.sc=null;});this.wait('gap',0.7,()=>{this.over=2;this.rain=0.01;this.ph='rain';this.w=4.6;Sound.tone(80,0.9,'sawtooth',0.05,50);this.tabs.forEach((t,i)=>{t.run=0.25+i*0.22;t.food=[];});this.gull.st='off';S.speak(this.rt,END.map(s=>[MIMI,s]));});};

 /* ---------- her fingers ---------- */
 g.inB=(b,x,y,m)=>x>=b.x-m&&x<=b.x+b.w+m&&y>=b.y-m&&y<=b.y+b.h+m;
 g.tabBox=function(t){return {x:this.X(t.x-68),y:this.Y(t.y-88),w:112*this.cam.z,h:98*this.cam.z};};
 g.tabAt=function(x,y){let b=null,d=1e9;for(const t of this.hands()){if(!this.inB(this.tabBox(t),x,y,6))continue;const q=Math.hypot(x-this.X(t.x-14),y-this.Y(t.y-40));if(q<d){d=q;b=t;}}return b;};
 g.onDown=function(x,y){if(!this.live())return false;if(this.ph==='floor'){const t=this.tabAt(x,y);if(!t)return false;this.go(t);return true;}
  if(this.ph==='try'){if(this.inB(this.sayB,x,y,5)){this.press=0.15;this.sayIt();return true;}if(this.cards.some(q=>this.inB({x:q.x,y:q.y,w:q.w,h:q.h},x,y,2))){this.jog=0.5;Sound.pop();return true;}return false;}
  if(this.ph==='pick'){const q=this.cards.find(z=>!z.gone&&!(z.late>0)&&this.inB({x:z.hx,y:z.hy,w:z.w,h:z.h},x,y,3));if(q){this.choosing(q);return true;}return false;}
  const b=this.mb.find(z=>this.inB(z,x,y,2));if(b){this.take(b);return true;}return false;};
 g.onMove=function(){};g.onUp=function(){};
 g.targets=function(){if(!this.live())return [];if(this.ph==='floor')return this.hands().map(t=>Object.assign({id:'t'+t.i},this.tabBox(t)));if(this.ph==='try')return [Object.assign({id:'say'},this.sayB)];if(this.ph==='pick')return this.cards.filter(q=>!q.gone).map(q=>({id:'c'+q.i,x:q.hx,y:q.hy,w:q.w,h:q.h}));return this.mb.map((b,i)=>({id:'m'+i,x:b.x,y:b.y,w:b.w,h:b.h}));};
 g.pick=function(id){if(!this.live())return;const n=+id.slice(1);if(id==='say')this.sayIt();else if(id[0]==='t'){const t=this.tabs[n];if(this.ph==='floor'&&t.sc)this.go(t);}else if(id[0]==='c'){if(this.ph==='pick')this.choosing(this.cards[n]);}else if(this.ph==='items')this.take(this.mb[n]);};

 /* ---------- the clockwork ---------- */
 g.left=function(){const l=S.left(this.rt);return l==null?1:l;};
 g.update=function(dt){const rt=this.rt,sp=Math.max(0.9,rt.speed()),h=this.her;S.toastStep(this,dt);for(const k of['nod','happy','oops','press','jog'])if(this[k]>0)this[k]-=dt;
  if(this.mic&&rt.turn)rt.talkT=Math.max(rt.talkT||0,0.06);
  if(/^(walk|hers|close|bye|gap)$/.test(this.ph)&&rt.turn&&!rt.turn.done&&this.ph!=='walk'&&!(rt.talkT>0.05))rt.talkT=0.05;
  const e=1-Math.pow(0.0004,dt);for(const q of this.cards){if(q.shake>0)q.shake-=dt;if(q.away){q.y+=dt*340;continue;}q.x+=(q.hx-q.x)*e;q.y+=(q.hy-q.y)*e;if(q.turn){if(q.late>0)q.late-=dt;else q.up=Math.min(1,q.up+dt*4.5);}}for(const b of this.mb)if(b.shake>0)b.shake-=dt;
  for(const f of this.fly)f.t+=dt*3.6;this.fly=this.fly.filter(f=>f.t<1);
  for(const t of this.tabs){if(t.hop>0)t.hop-=dt;if(t.sc){if(t.wait>0){t.wait-=dt;if(t.wait<=0){t.hop=0.3;Sound.tone(660,0.1,'triangle',0.05,880);}}else{t.up=Math.min(1,t.up+dt*4);if(t!==this.at&&!(rt.talkT>0)&&!(rt.turn&&rt.turn.demo))t.p=Math.max(0,t.p-dt*sp/[0,60,52,46][this.level]);}}if(t.come>0)t.come=Math.max(0,t.come-dt*1.1);}
  /* she walks */
  if(h.path.length){let left=dt*190*Math.min(1.5,sp);while(left>0&&h.path.length){const q=h.path[0],dx=q[0]-h.x,dy=q[1]-h.y,d=Math.hypot(dx,dy),m=Math.min(d,left);if(d>0.01){h.x+=dx/d*m;h.y+=dy/d*m;h.row=Math.abs(dx)>=Math.abs(dy)?(dx<0?1:2):(dy<0?3:0);}h.d+=m;left-=m;if(d<=m+0.01)h.path.shift();}if(!h.path.length&&this.ph==='walk')this.arrive();}
  /* the cloud, the light, the gull */
  const pl=rt.plan(),used=rt.turn&&!rt.turn.done&&rt.turn.clock?1-this.left():0,goal=this.over?1:pl.n?Math.min(0.94,(pl.done+used*0.7)/pl.n):0;this.cloud+=(Math.max(this.cloud,goal)-this.cloud)*Math.min(1,dt*0.9);this.dark=this.cloud;if(this.rain>0)this.rain=Math.min(1,this.rain+dt*1.2);
  this.gullStep(dt);this.camera(dt);
  if(this.over===2){for(const t of this.tabs){if(t.run>0){t.run-=dt;if(t.run<=0){t.gone={x:t.x-46,y:t.y+3,d:0};t.shut=1;Sound.pop();}}else if(t.gone&&!t.gone.in){const q=t.gone,dx=206-q.x,dy=252-q.y,d=Math.hypot(dx,dy),m=dt*165;if(d<m+2)q.in=1;else{q.x+=dx/d*m;q.y+=dy/d*m;q.d+=m;}}}if(!h.end){h.end=1;h.path=[[h.x,284],[252,284],[252,272]];}else if(!h.path.length)h.row=0;}
  if(this.ph==='gap'||this.ph==='rain'){this.w-=dt*(this.ph==='gap'?sp:1);if(this.ph==='rain'){if(this.w<=0&&!(rt.talkT>0.06)){this.ph='end';rt.endRound();}}else if(this.w<=0){const f=this.then;this.then=null;if(f)f();else this.turnOn();}}
  else if(/^(hers|close|bye)$/.test(this.ph)){if(!(rt.talkT>0.06)){this.w-=dt*sp;if(this.w<=0){const f=this.then;this.then=null;f&&f();}}}
  this.auto(dt);this.fin.step(dt);};
 g.gullStep=function(dt){const q=this.gull;q.t+=dt;if(q.st==='sand'){if(q.t>7+3*Math.sin(q.x)){q.st='up';q.t=0;q.x0=q.x;q.y0=q.y;}}else if(q.st==='up'){const k=q.t/3.2;q.x=q.x0-k*420;q.y=q.y0-240*Math.min(1,k*1.4)+Math.sin(q.t*3)*4;if(k>=1){q.st='off';q.t=0;}}
  else if(q.st==='off'){if(q.t>5&&!this.over&&!this.zoom){q.st='land';q.t=0;}}else if(q.st==='land'){const k=Math.min(1,q.t/2.4);q.x=700-k*114;q.y=90+k*k*210;if(k>=1){q.st='sand';q.t=0;}}
  else if(q.st==='swoop'){const t=q.tb,k=q.t/0.95;if(!q.cry){q.cry=1;[0,0.16,0.32].forEach(d=>Sound.tone(1250,0.13,'sawtooth',0.03,820,d));}if(k<1){q.x=q.x0+(t.x-q.x0)*k;q.y=q.y0+(t.y-30-q.y0)*k*k;}else{if(!q.got){q.got=1;t.food=[];t.hop=0.5;Sound.pop();}const m=k-1;q.x=t.x-m*210;q.y=t.y-30-m*150;if(m>1.6){q.st='off';q.t=0;q.got=q.cry=0;}}}};
 /* self-play: the same finger */
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(f.busy()||rt.talkT>0||!this.live()||this.cam.k>0.02&&this.cam.k<0.98||this.fly.length&&this.ph!=='items')return;const demo=!!rt.turn.demo;this.act+=dt;if(this.act<(demo?0.55:0.2))return;this.act=0;const v=demo?420:800;
  if(this.ph==='floor'){const l=this.hands().sort((a,b)=>a.p-b.p);if(!l.length)return;const t=l[0];this.plan={bad:!!(rt.auto&&rt.err&&!demo&&Math.random()<rt.err)};f.go([[this.X(t.x-24),this.Y(t.y-34),demo?0.3:0.08]],null,v);return;}
  const p=this.plan||(this.plan={});if(this.ph==='try'){f.go([[555,this.ry+this.rh/2,demo?0.4:0.1]],null,v);return;}
  if(this.ph==='pick'){if(this.cards.some(q=>q.up<1))return;const l=this.cards.filter(q=>!q.gone),q=p.bad&&l.find(z=>!z.ok)||l.find(z=>z.ok);p.bad=false;f.go([[q.hx+q.w/2,q.hy+q.h/2,0.1]],null,v);return;}
  const n=this.need(),b=this.mb.find(z=>z.f===n[0]);if(b)f.go([[b.x+b.w/2,b.y+b.h/2,0.08]],null,v);};

 /* ---------- the picture ---------- */
 const bit=(c,n,x,y)=>{const b=B[n],im=pic(BITS);if(b&&im)c.drawImage(im,b[0],b[1],b[2],b[3],Math.round(x),Math.round(y),b[2],b[3]);return b;};
 /* n standing with the middle of its foot at (x, y) */
 const put=(c,n,x,y)=>{const b=B[n];if(b)bit(c,n,x-b[2]/2,y-b[3]);};
 const words=s=>{let bad=false;return s.split(' ').map(w=>{const o={};if(w.indexOf('[')>=0)bad=true;o.bad=bad;if(w.indexOf(']')>=0)bad=false;o.w=plain(w);return o;});};
 /* the beach once, with a little more sky above, sand below and both edges mirrored */
 g.paint=function(){const im=pic(BG),fr=pic(FRONT);if(this.bk&&this.bk.ok)return;const cv=document.createElement('canvas'),fv=document.createElement('canvas');cv.width=fv.width=790;cv.height=530;fv.height=126;const c=cv.getContext('2d'),f=fv.getContext('2d');this.bk={cv,fv,ok:!!im&&!!fr};if(!im)return;
  R(c,0,0,790,130,'#4b93d2');const q=document.createElement('canvas');q.width=1;q.height=1;const z=q.getContext('2d');z.drawImage(im,320,0,1,1,0,0,1,1);try{const d=z.getImageData(0,0,1,1).data;R(c,0,0,790,131,'rgb('+d[0]+','+d[1]+','+d[2]+')');}catch(e){c.imageSmoothingEnabled=false;c.drawImage(im,300,0,1,1,0,0,790,131);}
  const side=(k,m,y)=>{k.drawImage(m,50,y);for(const x of[-590,690]){k.save();k.translate(x+640,y);k.scale(-1,1);k.drawImage(m,0,0);k.restore();}};side(c,im,130);for(let x=-20,k=0;x<790;x+=120,k++){c.save();c.translate(k%2?x+120:x,490);c.scale(k%2?-1:1,1);c.drawImage(im,280,296,120,40,0,0,120,40);c.restore();}if(fr)side(f,fr,0);};
 g.world=function(c,t){const v=this.rt.vw,q=this.cam,dk=this.dark;this.paint();c.save();c.translate(q.sx-q.x*q.z,q.sy-q.y*q.z);c.scale(q.z,q.z);c.imageSmoothingEnabled=false;c.drawImage(this.bk.cv,-50,-130);
  /* the sun, and the cloud on its way to it */
  const sx=462,sy=71;for(let i=0;i<8;i++){const a=i*0.785+t*0.15,r=15+Math.sin(t*2+i)*1.5;c.globalAlpha=0.8;R(c,Math.round(sx+Math.cos(a)*r)-1,Math.round(sy+Math.sin(a)*r)-1,2,2,'#fff2a8');}c.globalAlpha=1;for(const [r,f]of[[10,'#f7c545'],[9,'#ffe07a'],[6,'#fff6c8']]){c.fillStyle=f;for(let y=-r;y<=r;y++){const w=Math.floor(Math.sqrt(r*r-y*y));c.fillRect(sx-w,sy+y,w*2,1);}}
  if(this.oy>30)for(const [a,b,k]of[[60,-96,0],[330,-62,1],[520,-104,1],[250,-118,1]])bit(c,'white-'+k,a+Math.round((t*1.5)%40),b);
  const cx=610-this.cloud*240;c.globalAlpha=0.97;bit(c,'cloud-1',cx+150,58);if(this.cloud>0.4)bit(c,'cloud-1',cx-90*Math.min(1,(this.cloud-0.4)*2)+30,50);bit(c,'cloud-0',cx,36);c.globalAlpha=1;c.drawImage(this.bk.fv,-50,0);
  for(let i=0;i<16;i++){const a=(t*0.35+i*0.37)%1;if(a<0.5){const x=236+(i*83)%330,y=112+(i*37)%52;c.globalAlpha=0.75*Math.sin(a*6.28);R(c,x,y,5,1,'#fff');R(c,x+1,y+1,3,1,'#dff7f4');}}c.globalAlpha=1;
  const rows=[];for(const b of this.tabs)rows.push([b.y-0.5,()=>this.table(c,b,t)],[b.y+3,()=>this.guest(c,b,t)]);const h=this.her,rt=this.rt,sp=rt.talkT>0.06,mine=this.ph==='hers'&&sp;
  rows.push([h.y,()=>{S.blob(c,h.x,h.y-1,12,0.3);const w=h.path.length;S.host(c,'si-her-work',h.x,h.y-(mine?Math.round(L.hopY(0.1)):0),1,{talk:mine,t,row:w?h.row:this.zoom&&!mine&&this.ph!=='bye'?1:h.row===0||mine||this.zoom?0:h.row,fr:w?Math.floor(h.d/9)%4:0});if(this.ph==='walk'||this.ph==='floor')this.hold(c,h);}]);
  rows.push([247,()=>{S.blob(c,205,246,12,0.3);S.host(c,'si-mimi',205,247,1,{talk:this.over===2&&sp,t,row:0});}]);
  const u=this.gull;if(u.st==='sand')rows.push([u.y,()=>{S.blob(c,u.x,u.y,6,0.25);put(c,'gull-c',u.x+Math.round(Math.sin(t*0.9)*1),u.y);}]);
  rows.sort((a,b)=>a[0]-b[0]).forEach(r=>r[1]());
  if(/^(up|land|swoop)$/.test(u.st)){const x=u.x,y=u.y;if(u.st==='swoop'&&u.got)bit(c,'s-chips',x-20,y-1);if(u.st==='land'||u.st==='up'||u.st==='swoop')bit(c,Math.floor(t*7)%2?'gull-a':'gull-b',x-18,y-8);}
  /* the light goes as the cloud comes */
  c.globalAlpha=0.3*Math.pow(dk,1.4)+0.16*this.rain;R(c,-60,-140,760,560,'#1e3560');c.globalAlpha=1;
  if(this.rain>0){c.globalAlpha=0.55*this.rain;for(let i=0;i<230;i++){const s=(i*0.618)%1,y=((t*(1.5+s*0.7)+i*0.137)%1)*500-120,x=((i*61.7+t*60)%720)-40-y*0.12;{R(c,Math.round(x),Math.round(y),1,7,'#dcedf8');R(c,Math.round(x)-1,Math.round(y)+7,1,6,'#dcedf8');};if(i%3===0){const a=(t*3+i*0.21)%1;if(a<0.4)R(c,(i*47)%640,215+(i*29)%140,3,1,'#eef7ff');}}c.globalAlpha=1;}c.restore();};
 /* the round tray under her arm */
 g.hold=function(c,h){const r=h.path.length?h.row:0,x=Math.round(h.x+(r===1?-7:r===2?7:r===3?0:11)),y=Math.round(h.y-25);if(r===3)return;step(c,x-6,y-7,12,14,'#4a2c1c');step(c,x-5,y-6,10,12,'#c98a4e');R(c,x-3,y-4,2,6,'#e9b877');};
 g.table=function(c,b,t){S.blob(c,b.x+3,b.y-2,b.shut?13:38,0.22);const im=pic(A+'july-prop-umbrella-'+b.col+(b.shut?'-shut':'')+'.png');if(im)c.drawImage(im,b.x-40,b.y-82);const P4=[[-13,-19],[13,-19],[1,-16],[-3,-24]];b.food.forEach((f,i)=>{const q=P4[i%4];put(c,'s-'+f,b.x+q[0],b.y+q[1]-(b.hop>0?Math.round(Math.abs(Math.sin(b.hop*12))*3):0));});};
 g.guest=function(c,b,t){const x=b.x-46,y=b.y+3,at=b===this.at,rt=this.rt,talk=at&&rt.talkT>0.06&&/^(try|pick|items|close)$/.test(this.ph)&&!this.mic,n='g'+b.g+'-',ch=pic(A+'july-prop-beach-chair'+(b.g%2?'':'-1')+'.png'),hop=b.hop>0?Math.round(Math.abs(Math.sin(b.hop*10))*3):at&&this.happy>0?Math.round(Math.abs(Math.sin(this.happy*9))*3):0;S.blob(c,x,y-2,19,0.26);
  if(b.shut||!b.seat){if(ch)c.drawImage(ch,x-20,y-46);if(b.gone){const q=b.gone;if(!q.in)S.host(c,'si-guest'+b.g,q.x,q.y,1,{row:1,fr:Math.floor(q.d/9)%4});return;}if(b.shut)return;const k=b.come||0,gx=x-24-k*70;S.blob(c,gx,y+5,11,0.28);S.host(c,'si-guest'+b.g,gx,y+6-hop,1,{talk,t,row:k>0?2:0,fr:k>0?Math.floor(k*16)%4:0});return;}
  if(!B[n+'0'])return;bit(c,n+(talk?1+Math.floor(t*7)%2:0),x-26,y-64-hop);};

 g.puffs=function(c,x,y,d){for(const [a,b,r]of[[0,0,4],[d*8,-8,6]]){step(c,Math.round(x+a-r),Math.round(y+b-r),r*2,r*2,INK);step(c,Math.round(x+a-r+1.5),Math.round(y+b-r+1.5),r*2-3,r*2-3,'#fff');}};
 /* what she wants to say, in pictures */
 g.thought=function(c,t){const sc=this.at.sc,x=472,w=162,y=Math.max(44+this.rt.vw.top,this.fy-160),h=88,m=x+w/2,b=y+h-10;this.puffs(c,x-8,y+h-2,1);panel(c,x,y,w,h,'#ffffff');text(c,'What do you say?',m,y+14,14,'#7a5a3c','center');const by=Math.round(Math.sin(t*4)*1.5),big=(s,X,col,z)=>text(c,s,X,b-18,z||30,col||INK,'center','J');
  if(sc.k==='else'){const l=sc.i,n=l.length,W=n>2?25:48,x0=m-(n*W+46)/2;l.forEach((f,i)=>put(c,(n>2?'s-':'f-')+f,x0+W/2+i*W,n>2?b-9:b));big('+',x0+n*W+9,GREEN);step(c,x0+n*W+20,b-33+by,26,28,GOLD);text(c,'?',x0+n*W+33,b-18+by,28,RED,'center','J');}
  else if(sc.k==='also'){big('+',m-36,GREEN,36);put(c,'f-'+sc.pic,m+10,b+by);}
  else if(sc.k==='only'){put(c,'f-'+sc.pic,m-22,b);big('x 1',m+32,RED,32);}
  else if(sc.k==='some'){const l=sc.pic==='coldtea'?['coldtea','icecream']:['tea','soup'];put(c,'f-'+l[0],m-32,b);put(c,'f-'+l[1],m+22,b);text(c,'?',m+62,b-20+by,28,RED,'center','J');}
  else if(sc.k==='seat'){const ch=pic(A+'july-prop-beach-chair'+(sc.g%2?'':'-1')+'.png');if(ch)c.drawImage(ch,m-20,b-48);const q=b-46+by*2;R(c,m+34,q+4,8,18,GREEN);for(let i=0;i<9;i++)R(c,m+29+i,q+22+i,18-2*i,1.2,GREEN);}
  else if(sc.k==='new'){const nx=m-40;put(c,'f-'+sc.pic,nx,b);for(let i=0;i<9;i++){R(c,nx-14+i*3.2,b-34+i*3.2,5,5,RED);R(c,nx+12-i*3.2,b-34+i*3.2,5,5,RED);}for(let i=0;i<7;i++)R(c,m-4+i,b-27+i,1.2,14-2*i,GREEN);R(c,m-12,b-23,9,6,GREEN);put(c,'f-'+sc.pic,m+38,b+by);}
  else if(sc.k==='gull'){big('+',m-40,GREEN,36);put(c,'f-chips',m+6,b+by);put(c,'f-chips',m+22,b+4+by);}
  else if(sc.k==='total'){const l=sc.bill;let q=x+20;l.forEach((z,i)=>{put(c,'s-'+z[0],q+8,b-22);text(c,String(z[1]),q+8,b-9,20,INK,'center','J');q+=28;if(!i){text(c,'+',q-5,b-9,20,INK,'center','J');q+=6;}});text(c,'=',q+2,b-14,24,INK,'center','J');step(c,q+14,b-35,44,32,GOLD);text(c,this.level>2&&!this.rt.written()?'?':String(l[0][1]+l[1][1]),q+36,b-19,28,RED,'center','J');}};
 g.cardDraw=function(c,q,t){if(q.y>this.fl+4)return;const k=q.up<1?Math.abs(Math.cos(q.up*3.1416)):1,face=q.up>0.5,w=Math.max(6,q.w*k),x=q.x+(q.w-w)/2+(q.shake>0?Math.sin(q.shake*46)*4:0),y=q.y-(q.lit&&!q.won?Math.abs(Math.sin(t*5))*3:0),h=q.h;
  if(!face){panel(c,x,y,w,h,SEA,{lip:'#8fdcd2',foot:'#1d6166'});if(k<0.9)return;c.save();c.beginPath();c.rect(x+5,y+5,w-10,h-12);c.clip();for(let j=0;j<5;j++)for(let i=-1;i<w/18+1;i++){const X=x+i*18+(j%2)*9+4,Y=y+9+j*13;R(c,X,Y,8,2,'#57b9b5');R(c,X+8,Y+2,5,2,'#57b9b5');R(c,X-4,Y+2,4,2,'#57b9b5');}c.restore();return;}
  panel(c,x,y,w,h,q.won?'#c9f0d2':q.gone?'#f3d9cd':q.lit?'#fff0a0':'#fff8e6',q.won?{line:GREEN,foot:'#7cc79a'}:q.gone?{line:'#a8473c',foot:'#d9a596'}:q.lit?{line:'#c9740c',foot:'#e5b43a'}:{});if(k<0.9)return;
  let z=19,ws=words(q.s),rs;for(;z>14;z--){rs=rowsOf(c,plain(q.s),z,w-22);if(rs.length*(z+1)<=h-14&&Math.max(...rs.map(r=>textW(c,r,z)))<=w-18)break;}let i=0;const lh=z+2,y0=y+h/2-1-(rs.length-1)*lh/2;rs.forEach((r,j)=>{let X=x+w/2-textW(c,r,z)/2;r.split(' ').forEach(s=>{const o=ws[i++],W=textW(c,s,z),bad=q.gone&&o&&o.bad;text(c,s,X,y0+j*lh,z,bad?'#c2261c':q.gone?'#8f7a68':INK);if(bad)R(c,X,y0+j*lh+z*0.5,W,2,'#c2261c');X+=W+textW(c,' ',z);});});
  if(q.won)P.tick(c,x+w-20,y+7,1.6,GREEN);};
 g.micIcon=function(c,x,y,f){step(c,x-5,y-12,10,16,f);R(c,x-8,y-2,2,5,f);R(c,x+6,y-2,2,5,f);R(c,x-6,y+3,2,3,f);R(c,x+4,y+3,2,3,f);R(c,x-4,y+6,8,2,f);R(c,x-1,y+8,2,4,f);R(c,x-5,y+12,10,2,f);};
 g.sayButton=function(c,t){const b=this.sayB,m=this.mic,mic=m||this.canMic(),d=this.press>0?2:0,s=m?(m.on?'Listening...':'...'):mic?'Say it!':'I said it',pu=!m&&this.rt.turn&&!(this.rt.talkT>0)?0.5+0.5*Math.sin(t*5):0;if(pu){c.globalAlpha=0.35+0.4*pu;step(c,b.x-4,b.y-4,b.w+8,b.h+8,GOLD);c.globalAlpha=1;}panel(c,b.x,b.y+d,b.w,b.h,m&&m.on?'#d8483c':'#e8743a',{lip:'#ffc08a',foot:'#a8451c'});const w=textW(c,s,24,'J'),x=b.x+b.w/2-w/2;if(mic){this.micIcon(c,x-4,b.y+b.h/2-2+d,'#fff');text(c,s,x+12,b.y+b.h/2-2+d,24,'#fff','left','J');}else text(c,s,b.x+b.w/2,b.y+b.h/2-2+d,26,'#fff','center','J');};
 g.menu=function(c,t){const n=this.need();for(const b of this.mb){const x=b.x+(b.shake>0?Math.sin(b.shake*46)*4:0),lit=this.hintI&&n[0]===b.f,y=b.y;panel(c,x,y,b.w,b.h,lit?'#fff0a0':'#fff8e6',lit?{line:'#c9740c',foot:'#e5b43a'}:{});const s=B['f-'+b.f],k=b.h>62?1:0.72;c.save();c.translate(Math.round(x+b.w/2),y+b.h-23);if(k<1){c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';}c.scale(k,k);put(c,'f-'+b.f,0,0);c.restore();c.imageSmoothingEnabled=false;text(c,NAME[b.f],x+b.w/2,y+b.h-13,14,INK,'center');}
  /* the tray */
  const w=150,x=480,y=this.ry-62,h=46;c.globalAlpha=0.3;step(c,x+2,y+6,w,h,'#1a0c05');c.globalAlpha=1;step(c,x,y,w,h,'#4a2c1c');step(c,x+2,y+2,w-4,h-7,'#b9763f');step(c,x+6,y+6,w-12,h-15,'#d9a066');R(c,x+10,y+12,w-40,1,'#c98a4e');R(c,x+26,y+22,w-52,1,'#c98a4e');this.tray.forEach((f,i)=>{if(this.fly.some(q=>q.n===i))return;put(c,'s-'+f,x+22+i*27,y+33);});
  for(const f of this.fly){const e=f.t*(2-f.t),X=f.x+(x+22+f.n*27-f.x)*e,Y=f.y+(y+30-f.y)*e-Math.sin(e*3.14)*26;put(c,'s-'+f.f,X,Y);}};
 g.draw=function(c,t){const rt=this.rt,v=rt.vw,turn=rt.turn,q=this.cam,far=q.k<0.15,near=q.k>0.8;this.world(c,t);
  if(far&&!this.over)for(const b of this.hands())if(b!==this.at){const y=Math.max(76+v.top,this.Y(b.y-84)+Math.round((1-b.up)*14));P.mark(c,'!',this.X(b.x-20),y,b.p,t);}
  if(this.ph==='floor'&&this.done<2){this.fa=(this.fa||0)+0.016;const s='Tap a table!',w=textW(c,s,18)+26;panel(c,112-w/2,this.fl-36,w,29,'#fff8d6');text(c,s,112,this.fl-23,18,INK,'center');}
  if(near&&this.at&&this.at.sc||near&&this.ph==='bye'){const b=this.at,sc=b&&b.sc,gx=356-136-(sc&&sc.k==='seat'&&!b.seat?46:0);
   if(/^(try|pick|items|close|bye)$/.test(this.ph)){const all=this.ph==='try'||this.ph==='pick'?[this.oops>0&&this.ph==='pick'?SORRY:this.lines[0]]:this.lines.filter((s,i)=>i===this.lines.length-1||s!==ALL),shown=rt.written(turn)||this.ph==='bye'||turn&&turn.timeUp;let ls=[];all.forEach(s=>rowsOf(c,s,14,Math.min(166,gx-66)).forEach(r=>ls.push({s:r})));if(ls.length>7)ls=ls.slice(-7);if(all.length)S.beside(c,rt,{side:'right',x:gx-4,y:Math.max(44+v.top,this.fy-128-Math.max(0,ls.length-3)*12),lines:ls,shown,p:turn&&turn.clock&&!turn.done?this.left():null,ty:26});}
   if(this.ph==='hers'||this.ph==='bye'&&this.herSay)S.beside(c,rt,{x:476,y:Math.max(44+v.top,this.fy-124),lines:rowsOf(c,this.herSay,14,122).map(s=>({s})),shown:true,ty:20});
   else if(sc&&(this.ph==='try'||this.ph==='pick'))this.thought(c,t);}
  if(this.cards.length&&/^(try|pick|hers|close)$/.test(this.ph)&&q.k>0.3){this.cards.forEach(z=>this.cardDraw(c,z,t));if(this.ph==='try'){const s=this.mic?(this.heard||'Listening...'):'Say it out loud first!',w=textW(c,s,17)+28,x=239,y=this.ry+this.rh/2-15-(this.jog>0?Math.abs(Math.sin(this.jog*14))*5:0);panel(c,x-w/2,y,w,29,GOLD,{foot:'#d99a1c',lip:'#fff0b8'});text(c,s,x,y+13,17,INK,'center');this.sayButton(c,t);}}
  if((this.ph==='items'||this.ph==='close'&&this.tray.length)&&near)this.menu(c,t);
  if(this.over===2&&this.ph!=='end'){const s=rt.talkT>1.6?END[0]:END[1],x=this.X(228),y=this.Y(246-58);S.beside(c,rt,{x,y:y-6,lines:rowsOf(c,s,14,200).map(z=>({s:z})),shown:true,ty:16});}
  S.toastDraw(c,this,239,this.ry-32);this.fin.draw(c);};
 /* what the count in the top bar counts: a table with its umbrella */
 g.countPic=(c,x,y)=>{step(c,x,y+2,18,9,INK);step(c,x+1,y+3,16,7,'#ec6a62');R(c,x+5,y+3,3,7,'#fff4dc');R(c,x+11,y+3,3,7,'#fff4dc');R(c,x+8,y+10,2,10,INK);R(c,x+3,y+14,12,3,INK);R(c,x+4,y+14,10,2,'#d9a066');};
 /* every line this game can say, for the voice builder (tools/minigame-lines.js) */
 g.allLines=function(){const o=[],seen={},add=(v,s)=>{if(!seen[v+s]){seen[v+s]=1;o.push([v,s]);}};T.forEach(q=>{const v='guest'+q.g;add(v,q.o);q.c.forEach(e=>add(v,e[0]));if(q.ch)add(v,q.ch[0]);add(HER,q.k==='else'?(q.pre||'')+ELSE[0]:q.q);});[1,2,3,4,5,6].forEach(i=>add('guest'+i,SORRY));END.forEach(s=>add(MIMI,s));return o;};
 return g;
});
})();
