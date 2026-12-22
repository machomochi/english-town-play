/* EnglishTown mini-game: Whose Is It? (April, at home: washing day while Chloe's family is staying). Built 22 December 2026.
   A washing line runs across the room over two pulleys, full of clothes on pegs. Under it stands a row of baskets with the faces
   of the people they belong to. Chloe asks "Whose socks are these?" and someone at home answers: "They're his!" She pulls the
   line along with her finger until that thing hangs over that person's basket (its rim lights up), then pulls it down: it comes
   off its pegs and drops in. The line has weight: it runs on a little, the clothes swing, the pulleys squeak.
     - His, hers, ours: it depends on who is talking, and the face at the bottom left shows who that is. Daniel, Lao Si and Lao Wu
       speak English; Mum and Lao Yi only own things. resolve() finds the baskets a word can mean for one speaker; a question is
       only ever made when that is exactly one.
     - A wrong thing or a wrong basket is the English mistake (a heart, once a question): the owner says "That's not mine!", the
       thing gets its name and jumps back on the line, and the words show from then on.
     - Let go between two baskets: a slip of the hand. It springs back to its pegs and costs the coin only.
     - The breeze from the window moves the line along by itself, a little faster all through the round, and brings petals.
   Levels: 1 four baskets (mine, his, hers, yours), Daniel or Lao Wu answers, written; 2 five baskets with ours and theirs, and
   "The jacket isn't mine. It's his!", written in the first half; 3 six baskets, only heard, two things at once ("The hat is mine,
   but the scarf isn't. It's hers!"), and gusts of wind that send the line running.
   Tapping works too: tap a thing, then a basket. Keys do the same.
   Words: April's owner words by id, and the clothes by kind, for things that really hang on a line.
   Needs minigames.js, parts.js and stage.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,plate,INK,GOLD}=P;
const A='assets/world/',C='assets/characters/',HER='nar';

/* ---------------- the household ---------------- */
const WHO={her:{f:1,v:HER,p:'portrait-her'},bf:{f:0,v:'bf',p:'portrait-him'},wu:{f:0,v:'laowu',p:'portrait-passer-bo'},si:{f:1,v:'laosi',p:'portrait-student'},mum:{f:1,p:'portrait-grandma'},yi:{f:1,p:'portrait-may'}};
const face=k=>C+WHO[k].p+'.png';
/* the baskets of each level ('?': one of the women at home, another one each round), and who answers */
const TEST=[null,['mine','his','hers','yours'],['mine','his','hers','ours','theirs'],['mine','his','hers','ours','theirs','yours']];
const HOME=[null,{b:['bf','wu','?','her'],say:['bf','bf','wu']},{b:['bf','wu','si','bf+her','mum+yi'],say:['bf','bf','wu','si']},{b:['bf','wu','si','her','bf+her','mum+yi'],say:['bf','bf','wu','si']}];
/* the word she hears: the curriculum word it teaches, and which baskets it can mean when `me` says it to Chloe */
const PRON={mine:'mine',his:'his',hers:'her',yours:'your',ours:'our',theirs:'their'},OF={};for(const k in PRON)OF[PRON[k]]=k;
const CAN={mine:(o,me)=>o.length===1&&o[0]===me,his:(o,me)=>o.length===1&&o[0]!==me&&!WHO[o[0]].f,hers:(o,me)=>o.length===1&&o[0]!==me&&o[0]!=='her'&&!!WHO[o[0]].f,
 yours:(o,me)=>o.indexOf('her')>=0&&o.indexOf(me)<0,ours:(o,me)=>o.length>1&&o.indexOf(me)>=0,theirs:(o,me)=>o.length>1&&o.indexOf(me)<0&&o.indexOf('her')<0};
const resolve=(owners,me,p)=>owners.map((o,i)=>CAN[p](o,me)?i:-1).filter(i=>i>=0);

/* ---------------- what they say (each part is its own recording) ---------------- */
const MANY=/^(socks|pants|shorts|gloves)$/,are=w=>MANY.test(w.id);
const whose=w=>'Whose '+w.t+(are(w)?' are these?':' is this?'),also=w=>'And the '+w.t+'?',its=(w,p)=>(are(w)?"They're ":"It's ")+p+'!';
const isnt=w=>'The '+w.t+(are(w)?" aren't mine.":" isn't mine."),mine1=w=>'The '+w.t+(are(w)?' are':' is')+' mine,',but=w=>'but the '+w.t+(are(w)?" aren't.":" isn't.");
const deny=(many,p)=>many?"Those aren't "+p+'!':"That's not "+p+'!',LATE="Never mind, I'll do it.",BYE='All done! Thank you, team.';

/* ---------------- the clothes: only things that hang on a line (jeans stay out: they look like the pants). Where the two pegs go, in the pixels of each card ---------------- */
const PEG={shirt:[17,31,4],tshirt:[15,33,4],pants:[13,35,1],shorts:[9,39,6],socks:[17,38,1],dress:[18,30,1],skirt:[13,35,3],sweater:[17,30,4],coat:[18,30,2],jacket:[18,30,2],scarf:[13,34,1],hat:[17,31,8],cap:[19,31,7],gloves:[11,37,5]};
/* a dress, a skirt or the straw hat with a bow is only ever a woman's */
const HERS=/^(dress|skirt|hat)$/,fits=(w,o)=>!HERS.test(w.id)||o.every(k=>WHO[k].f);
const cardIcon=id=>function(c,x,y,s){const im=pic(S.card(id));if(!im)return;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,x,y,12*s,12*s);c.imageSmoothingEnabled=false;};
/* one thing hanging from x, y: drawn in rows, so the cloth itself swings (th: its lean, lag: its hem comes after) */
function cloth(c,id,x,y,sx,th,lag){const im=pic(S.card(id));if(!im||sx<0.06)return;const z=2,top=PEG[id][2],y0=Math.round(y)-top*z-3,w=96*sx,put=(a,b,up)=>{for(let r=0;r<48;r+=3){const k=Math.max(0,r-top)/47,sh=Math.round((k*th*92+k*k*lag*60)*2)/2;c.drawImage(im,a,r,b-a,3,x-w/2+a*z*sx+sh,y0+r*z-up,(b-a)*z*sx,3*z);}};
 c.imageSmoothingEnabled=false;if(id==='socks'){put(0,25,0);put(25,48,10);}else put(0,48,0);}
function peg(c,x,y){x=Math.round(x);y=Math.round(y);R(c,x-3,y-8,6,18,INK);R(c,x-2,y-7,4,16,'#e2b478');R(c,x-2,y-7,1.5,16,'#f6d6a4');R(c,x-2,y-1,4,2,'#8d97a3');R(c,x-0.5,y+3,1,6,'#8a5a2c');}

const N=8,GAP=92,LOOP=N*GAP,XL=20,XR=624,WR=9,mod=(a,n)=>((a%n)+n)%n;

MiniGames.titles.whose='Whose Is It?';
MiniGames.register('whose',function(){
 const g={view:{minH:288},voice:'bf',rulebook:true,controls:'tap',clock:[0,20,20,18],cfg:{warm:2,rush:8},minWords:4,maxWords:6,title:'WHOSE IS IT?',capX:400,outro:true,
  card:{host:'Daniel',face:C+'spring-him.png',goal:'Put the washing in the right baskets.'}};
 g.makeWords=function(list,ctx,opts){const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.cfg={warm:2,rush:[0,7,8,8][lv]};
  /* what to hang up: clothes she knows, eleven different things */
  this.wear=S.take(list,ctx,{takes:['clothes'],only:w=>!!PEG[w.id],n:11,month:2});this.wear.forEach(w=>{w.draw=cardIcon(w.id);});
  return TEST[lv].map(p=>S.word(PRON[p])).filter(Boolean).map(w=>{w=Object.assign({},w);w.draw=S.hearIcon;const kn=((ctx||{}).known||[]).map(String);if(kn.length)w.isNew=kn.indexOf(w.id)<0;return w;});};
 g.init=function(rt){this.rt=rt;const h=HOME[this.level],q=pick(['mum','yi','si']);
  this.bas=h.b.map(s=>({o:(s==='?'?q:s).split('+'),pile:[],hop:0,no:0,lit:0}));this.owners=this.bas.map(b=>b.o);
  this.say=[];h.say.forEach(me=>{for(const p of TEST[this.level]){const b=resolve(this.owners,me,p);if(b.length===1)this.say.push({me,p,b:b[0]});}});
  this.off=0;this.v=0;this.spin=0;this.slot=shuffle(this.wear).slice(0,N).map(w=>this.hang(w));this.last={};this.used=[];
  this.fly=[];this.petal=[];this.held=null;this.sel=null;this.run=null;this.q=null;this.ph='gap';this.w=0.6;this.act=0;this.glow=0;this.gust=0;this.gustIn=0;this.who='bf';this.whoIn=0;this.no=null;this.sq=0;this.fin=new S.Finger(this);
  S.preload([A+'room-home.png',A+'home-bed-star.png',A+'basket.png'].concat(Object.keys(WHO).map(face),this.wear.map(w=>S.card(w.id))));this.onView(rt.vw);};
 g.hang=w=>({w,th:0,om:0,lag:0,p:0,pop:0,grow:1,away:false});
 /* the line at the top, the baskets on the floor, the person who is talking at the bottom left */
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),ex=Math.max(0,fl-288);this.ly=Math.round(50+ex*0.2);const h=this.bh=Math.round(Math.min(112,84+ex*0.2)),y=fl-h-Math.round(4+ex*0.12);
  const u=524/this.bas.reduce((a,b)=>a+(b.o.length>1?1.25:1),0);let x=108;for(const b of this.bas){const two=b.o.length>1,cell=u*(two?1.25:1);b.w=Math.min(cell-4,h*(two?1.22:1.02));b.h=h;b.x=x+cell/2;b.y=y;b.tol=Math.min(cell/2-5,b.w/2+6);x+=cell;}
  this.pw=Math.round(Math.min(104,96+ex*0.1));this.py=Math.round(v.H-this.pw*95/96);this.sy=y-3;};
 /* where a peg place is now, and the rope there: it sags, and dips where something is pulled */
 g.sx=function(i){return XL-66+mod(i*GAP+this.off+66,LOOP);};
 g.wide=x=>Math.max(0,Math.min(1,(x-XL+4)/32,(XR+4-x)/32));
 g.ropeY=function(x){const k=(x-XL)/(XR-XL);let y=this.ly+WR+Math.max(0,4*k*(1-k))*6;this.slot.forEach((s,i)=>{if(s&&!s.away&&s.p>0.5){const d=Math.abs(x-this.sx(i));if(d<150)y+=Math.pow(1-d/150,2)*s.p*0.5;}});return y;};
 g.under=function(x){for(const b of this.bas)if(Math.abs(b.x-x)<=b.tol)return b;return null;};
 g.find=function(id){return this.slot.findIndex(s=>s&&s.w.id===id&&!s.away);};
 /* what is on the line: an empty place fills again when it is round the pulley; the thing she needs is always there */
 g.fresh=function(){const on=this.slot.filter(Boolean).map(s=>s.w.id),free=this.wear.filter(w=>on.indexOf(w.id)<0),ok=free.filter(w=>this.used.indexOf(w.id)<0);return pick(ok.length?ok:free);};
 g.ensure=function(w,need){if(this.find(w.id)>=0)return;const e=this.slot.findIndex(s=>!s),i=e>=0?e:[...Array(N).keys()].filter(i=>!(need||[]).some(o=>o.w.id===this.slot[i].w.id)).sort((a,b)=>this.wide(this.sx(a))-this.wide(this.sx(b)))[0];this.slot[i]=this.hang(w);this.slot[i].grow=0;};

 /* ---------------- a question ---------------- */
 g.newQ=function(t){const rt=this.rt,want=OF[t.word.id],w0=!want&&this.wear.find(w=>w.id===t.word.id),mix=t.demo||t.phase==='warm'||t.phase==='new';
  const from=(p,no)=>{let a=this.say.filter(s=>(!p||s.p===p)&&!(no&&no(s)));const b=a.filter(s=>s.b!==this.last.b);if(b.length)a=b;const c=a.filter(s=>s.me!==this.last.me);if(c.length&&Math.random()<0.6)a=c;return pick(a);};
  let a=t.demo?this.say.find(s=>s.me==='bf'&&s.p==='mine'):from(want,w0?s=>!fits(w0,this.owners[s.b]):null)||from();const n=[a];let form='ask';
  if(this.level===2&&!mix&&a.p!=='mine'&&a.me!=='si'&&Math.random()<0.55)form='not';
  if(this.level===3&&!mix){const z=Math.random();if(z<0.6){form='and';const me=a.me;let b=from(null,s=>s.me!==me||s.p===a.p);
     if(me==='bf'&&z<0.36){form='but';if(a.p==='mine')n.push(b);else n.unshift(this.say.find(s=>s.me==='bf'&&s.p==='mine'));}else if(b&&b.me===me)n.push(b);else form='ask';}
   else if(z<0.8&&a.p!=='mine'&&a.me!=='si')form='not';}
  /* the things: mostly ones she can see on the line now */
  for(let k=this.slot.filter(s=>!s).length;k>1;k--){const i=this.slot.findIndex(s=>!s),w=this.fresh();if(w){this.slot[i]=this.hang(w);this.slot[i].grow=0;}}
  const seen=this.slot.filter((s,i)=>s&&this.wide(this.sx(i))>0.9&&this.used.indexOf(s.w.id)<0).map(s=>s.w),pool=shuffle(t.demo||Math.random()<0.75?seen:this.wear.filter(w=>this.used.indexOf(w.id)<0)).concat(shuffle(this.wear)),need=[];
  for(const s of n){let w=s===a&&w0||pool.find(w=>fits(w,this.owners[s.b])&&!need.some(o=>o.w.id===w.id)&&!(w0&&w.id===w0.id));need.push({w,b:s.b,p:s.p,done:false});}
  need.forEach(o=>{this.ensure(o.w,need);if(resolve(this.owners,a.me,o.p).length!==1)console.error('whose: not one right basket');});
  const me=WHO[a.me].v,[x,y]=need,said=form==='not'?[[me,isnt(x.w)],[me,its(x.w,x.p)]]:form==='but'?[[me,mine1(x.w)],[me,but(y.w)],[me,its(y.w,y.p)]]:form==='and'?[[HER,whose(x.w)],[me,its(x.w,x.p)],[HER,also(y.w)],[me,its(y.w,y.p)]]:[[HER,whose(x.w)],[me,its(x.w,x.p)]];
  if(this.who!==a.me){this.who=a.me;this.whoIn=0;}this.q={need,me:a.me,said,form,tries:0};this.last={b:need[need.length-1].b,me:a.me};this.ph='q';this.act=0;this.glow=0;this.no=null;this.sel=null;
  if(need.length>1)S.moreTime(t,1.6);this.gustIn=this.level===3&&!mix&&Math.random()<0.45?1.6:0;S.speak(rt,said,t.slow||rt.dir.slow);};
 g.live=function(){const t=this.rt.turn;return this.ph==='q'&&!!t&&!t.done&&!(this.rt.lockT>0)&&!this.rt.ending;};
 g.todo=function(){return this.q?this.q.need.filter(n=>!n.done):[];};
 g.onHear=function(){if(this.q&&this.ph==='q')S.speak(this.rt,this.q.said,this.rt.dir.slow);};
 g.onHint=function(){if(!this.live())return;this.rt.hint();this.glow=4;S.speak(this.rt,this.q.said,true);};

 /* ---------------- her hand on the line ---------------- */
 g.itemAt=function(x,y){if(y<this.ly-16||y>this.ly+130)return -1;let b=-1,bd=48;this.slot.forEach((s,i)=>{if(!s||s.away)return;const d=Math.abs(this.sx(i)-x);if(d<bd&&this.wide(this.sx(i))>0.2){bd=d;b=i;}});return b;};
 g.basAt=function(x,y){return this.bas.find(b=>Math.abs(b.x-x)<=b.w/2+4&&y>=b.y-8&&y<=b.y+b.h+8)||null;};
 g.onDown=function(x,y){if(x<106&&y>this.py-20){this.onHear();return true;}if(!this.live()||this.run||this.fly.some(f=>f.fall))return false;
  const b=this.basAt(x,y);if(b){this.tapB=b;this.goTo(b);return true;}
  if(y<this.ly-16||y>this.sy-20)return false;const i=this.itemAt(x,y);this.held={i,x,y,sx:x,sy:y,o0:this.off,x0:x,p:0,far:0};this.v=0;if(i>=0)Sound.pop();return true;};
 g.onMove=function(x,y){const h=this.held;if(!h)return;const dx=x-h.x,dy=y-h.y;h.x=x;h.y=y;h.far=Math.max(h.far,Math.hypot(x-h.sx,y-h.sy));
  /* mostly down: she is pulling this thing off; mostly sideways: the line runs */
  if(h.i>=0&&(Math.abs(dy)>Math.abs(dx)||h.p>12)){h.p=Math.max(0,h.p+dy);}else h.p=Math.max(0,h.p-Math.abs(dx)*0.5);
  if(h.p>10&&!h.lock){h.lock=true;h.lx=x;}if(h.lock&&(h.p<=4||Math.abs(x-h.lx)>30)){h.lock=false;h.p=0;h.x0=x;h.o0=this.off;}if(!h.lock)h.go=true;
  if(h.lock&&h.p>46)this.pop(h.i);};
 g.onUp=function(x,y,cancel){const h=this.held;this.held=null;if(!h)return;if(cancel)return;if(h.far<8&&h.i>=0&&this.slot[h.i]&&this.live()){this.sel=this.sel===h.i?null:h.i;if(this.sel!=null)Sound.pick();}else if(!h.lock)this.v=Math.max(-520,Math.min(520,this.v));};
 /* tapping: the thing first, then the basket, and the line runs there by itself */
 g.goTo=function(b){if(this.sel==null||!this.slot[this.sel]){b.hop=0.3;Sound.boing();S.toast(this,'Take something from the line first.',1.8);return;}this.run={i:this.sel,b};this.sel=null;Sound.pick();};
 /* off the pegs */
 g.pop=function(i,show){const s=this.slot[i];if(!s||s.away)return;const x=this.sx(i),b=this.under(x);s.away=true;s.pop=0.5;this.held=null;this.run=null;this.sel=null;Sound.tone(900,0.05,'square',0.05,300);Sound.place();
  this.fly.push({i,w:s.w,x,y:this.ropeY(x)+s.p*0.4,vy:90,th:s.th,b,fall:true,show:!!show,turn:this.rt.turn});s.p=0;};
 g.back=function(f){this.fly.push({i:f.i,w:f.w,x:f.x,y:f.y,x0:f.x,y0:f.y,t:0,wait:f.b?0.75:0});};
 g.land=function(f){const rt=this.rt,b=f.b,q=this.q,t=rt.turn,s=this.slot[f.i];b.hop=0.3;Sound.place();const keep=()=>{b.pile.push({w:f.w,r:Math.random()});if(b.pile.length>3)b.pile.shift();this.slot[f.i]=null;this.used.push(f.w.id);if(this.used.length>3)this.used.shift();};
  const bi=this.bas.indexOf(b),n=this.todo().find(o=>o.w.id===f.w.id),ry=b.y+6;
  if(f.show){keep();if(n)n.done=true;rt.parts.push(new P.FX.Mark(b.x,ry+32,true));return;}
  if(this.ph!=='q'||t!==f.turn||t.done){this.back(f);return;}
  if(n&&n.b===bi){keep();n.done=true;if(!n.miss){rt.test(PRON[n.p],true);rt.test(f.w.id,true);}
   if(this.todo().length){rt.parts.push(new P.FX.Mark(b.x,ry+32,true));Sound.right(2);return;}
   rt.fxRight(b.x,ry+32);if(t.special)rt.fxHearts(b.x,ry-8);rt.endTurn();this.ph='done';this.w=0.75/Math.max(0.8,rt.speed());return;}
  /* the wrong thing or the wrong basket: mark the word she really got wrong */
  const todo=this.todo(),m=n||todo.find(o=>o.b===bi)||todo[0],clothes=!n,pron=n?true:m.b!==bi;m.miss=true;if(clothes)rt.test(m.w.id,false);if(pron)rt.test(PRON[m.p],false);
  if(!t.missed&&!t.demo){const id=pron?PRON[m.p]:m.w.id,w=rt.words.find(o=>o.id===id)||this.wear.find(o=>o.id===id);if(w&&w.id!==t.word.id){t.word=w;if(!rt.dir.met.some(o=>o.id===id))rt.dir.met.push(w);}}
  rt.fxWrong(b.x,ry+36);if(!t.missed)rt.markMiss();q.tries++;if(q.tries>1)this.glow=3.5;
  const o=b.o,me=o.find(k=>WHO[k].v&&k!=='her')||(o[0]==='her'?'her':null),p=me?(o.length>1?'ours':'mine'):o.length>1?'theirs':'hers',line=deny(are(f.w),p);
  b.no=0.9;this.no={b,s:line,t:2.4,mine:!!me,name:clothes?f.w.t:'',i:f.i};S.speak(rt,[[me?WHO[me].v:HER,line]].concat(clothes?[[HER,f.w.t]]:[]));f.x=b.x;this.back(f);};
 g.onTimeUp=function(turn){this.held=null;this.run=null;this.sel=null;this.no=null;this.rt.endTurn(turn);this.ph='show';this.w=0.8;this.glow=0;const v=WHO[this.q.me].v;S.speak(this.rt,[[v,LATE]]);};
 /* keys: arrows go over the things on the line and the baskets; E takes a thing, then E on a basket sends it there */
 g.targets=function(){if(!this.live()||this.run||this.fly.some(f=>f.fall))return [];const o=[];this.slot.forEach((s,i)=>{const x=this.sx(i);if(s&&!s.away&&this.wide(x)>0.95)o.push({id:'c'+i,x:x-42,y:this.ropeY(x)-8,w:84,h:96});});
  this.bas.forEach((b,i)=>o.push({id:'b'+i,x:b.x-b.w/2,y:b.y,w:b.w,h:b.h}));return o;};
 g.pick=function(id){if(!this.live())return;const i=+id.slice(1);if(id[0]==='b'){this.goTo(this.bas[i]);this.rt.selId=null;}else if(this.slot[i]){this.sel=this.sel===i?null:i;Sound.pick();if(this.sel!=null){this.rt.selId='b0';}}};

 /* ---------------- time ---------------- */
 g.update=function(dt){const rt=this.rt,sp=rt.speed();S.toastStep(this,dt);if(this.whoIn<1)this.whoIn=Math.min(1,this.whoIn+dt*4);if(this.glow>0)this.glow-=dt;if(this.no){this.no.t-=dt;if(this.no.t<=0)this.no=null;}
  for(const b of this.bas){if(b.hop>0)b.hop-=dt;if(b.no>0)b.no-=dt;b.lit*=Math.pow(0.001,dt);}
  this.stepLine(dt,sp);this.stepFly(dt);this.stepWind(dt,sp);
  if(this.ph==='gap'){this.w-=dt;if(this.w<=0&&!rt.ending){const t=rt.nextTurn();if(t)this.newQ(t);else this.finish();}}
  else if(this.ph==='done'){this.w-=dt;if(this.w<=0){this.ph='gap';this.w=0.15;}}
  else if(this.ph==='show'){/* time is up: someone does it for her */const n=this.todo()[0];if(!this.run&&!this.fly.length){this.w-=dt;if(this.w<=0){if(n){const i=this.find(n.w.id);if(i<0)this.ensure(n.w);else this.run={i,b:this.bas[n.b],show:true};this.w=0.7;}else{this.ph='gap';this.w=0.3;}}}}
  else if(this.ph==='end'&&!(rt.talkT>0)){this.w-=dt;if(this.w<=0){this.ph='over';rt.endRound();}}
  this.auto(dt);this.fin.step(dt);};
 g.finish=function(){if(this.rt.ending||this.rt.failed)return;this.q=null;this.who='bf';this.whoIn=0;this.ph='end';this.w=0.7;this.bas.forEach((b,i)=>{b.hop=0.3+i*0.1;});P.bell();S.speak(this.rt,[['bf',BYE]]);};
 g.stepLine=function(dt,sp){const v0=this.v,o0=this.off,h=this.held,r=this.run,ease=k=>1-Math.exp(-k*dt);
  if(h&&(h.lock||h.i<0||this.slot[h.i])){let to=h.o0+h.x-h.x0;if(h.lock&&h.i>=0){const x=this.sx(h.i),b=this.under(x);to=this.off+(b?b.x-x:0);}const d=(to-this.off)*ease(h.lock?9:20);this.off+=d;this.v=d/dt;}
  else if(r&&this.slot[r.i]){let x=this.sx(r.i),d=r.b.x-x;if(this.wide(x)<0.9)d=mod(d+LOOP/2,LOOP)-LOOP/2;const m=Math.max(-1,Math.min(1,d/60))*420*Math.max(1,sp);this.v+=(m-this.v)*ease(10);const s=this.slot[r.i];if(Math.abs(d)<2.5){this.v=0;s.p+=dt*150;if(s.p>46)this.pop(r.i,r.show);}else this.off+=Math.abs(this.v*dt)>Math.abs(d)?d:this.v*dt;}
  else{let to=-(3+5*sp)*(this.level===3?1.4:1);if(rt_demo(this.rt))to=0;
   if(this.glow>0&&this.todo()[0]){/* a hint brings the thing into sight */const i=this.find(this.todo()[0].w.id);if(i>=0){const x=this.sx(i);if(x<90||x>560)to=(mod(320-x+LOOP/2,LOOP)-LOOP/2)>0?260:-260;}}
   this.v+=(to-this.v)*ease(2.4);this.off+=this.v*dt;}
  const moved=this.off-o0;this.spin+=moved/WR;this.sq+=Math.abs(moved);if(this.sq>54){this.sq=0;if(h||r)Sound.tone(1150+Math.random()*180,0.06,'triangle',0.018,1500);}
  const a=Math.max(-900,Math.min(900,this.v-v0));
  this.slot.forEach((s,i)=>{if(!s){if(this.wide(this.sx(i))<=0.02&&this.ph!=='show'){const w=this.fresh();if(w)this.slot[i]=this.hang(w);}return;}
   if(s.grow<1)s.grow=Math.min(1,s.grow+dt*4);if(s.pop>0)s.pop-=dt;const mine=h&&h.lock&&h.i===i;if(mine)s.p+=(Math.min(46,h.p)-s.p)*ease(26);else if(!(r&&r.i===i))s.p*=Math.pow(0.0002,dt);
   s.om-=a*0.0042;const wind=0.35*Math.sin(this.rt.t*1.7+i*1.3)-0.5;for(let k=0;k<2;k++){s.om+=(-46*s.th-2.4*s.om+wind)*dt/2;s.th+=s.om*dt/2;}s.th=Math.max(-0.5,Math.min(0.5,s.th));s.lag+=(-s.om*0.09-s.lag)*ease(12);s.lag=Math.max(-0.4,Math.min(0.4,s.lag));
   if(s.p>4&&!s.away){const b=this.under(this.sx(i));if(b)b.lit=1;}});
  if(h&&h.i>=0&&this.slot[h.i]&&(h.go||h.lock)){const b=this.under(this.sx(h.i));if(b)b.lit=1;}};
 const rt_demo=rt=>!!(rt.turn&&rt.turn.demo);
 g.stepFly=function(dt){for(const f of this.fly){if(f.fall){f.vy+=1500*dt;f.y+=f.vy*dt;f.th*=Math.pow(0.02,dt);
    if(f.b){f.x+=(f.b.x-f.x)*(1-Math.exp(-12*dt));if(f.y>f.b.y-2){f.gone=true;this.land(f);}}
    else if(f.y>this.ly+92){f.gone=true;Sound.boing();if(this.ph==='q'&&!rt_demo(this.rt)){this.rt.slip();S.toast(this,'Oops! Pull it down over a basket.',1.8);}this.back(f);}}
   else{if(f.wait>0){f.wait-=dt;continue;}f.t+=dt;const k=Math.min(1,f.t/0.45),x=this.sx(f.i),y=this.ropeY(x);f.x=f.x0+(x-f.x0)*k;f.y=f.y0+(y-f.y0)*k-Math.sin(k*3.14)*22;if(k>=1){f.gone=true;const s=this.slot[f.i];if(s){s.away=false;s.om=1.8;s.p=12;}Sound.pop();}}}
  this.fly=this.fly.filter(f=>!f.gone);};
 /* the breeze: petals from the flowers at the window, more and faster as the round goes on; gusts at level 3 */
 g.stepWind=function(dt,sp){if(this.gustIn>0&&this.ph==='q'){if(!(this.rt.talkT>0))this.gustIn-=dt;if(this.gustIn<=0){this.gust=1.5;for(let i=0;i<5;i++)Sound.tone(210+i*50,0.4,'sine',0.05,130,i*0.16);if(!this.blew){this.blew=true;S.toast(this,"Here comes the wind! Hold the line!",2);}}}
  if(this.gust>0){this.gust-=dt;if(!this.held&&!this.run)this.v-=620*dt;for(const s of this.slot)if(s)s.om-=(5+Math.random()*7)*dt;}
  const blow=this.gust>0;if(this.petal.length<46&&Math.random()<dt*(blow?26:0.5+sp*1.1))this.petal.push({x:XR+30+Math.random()*30,y:30+Math.random()*(this.fl-70),v:(blow?430:60+60*sp)*(0.7+Math.random()*0.6),a:Math.random()*6,c:pick(['#f3c6e4','#c9a4ec','#ffffff','#f59ac0'])});
  for(const p of this.petal){p.x-=p.v*dt*(blow?1.6:1);p.a+=dt*3;p.y+=(Math.sin(p.a)*14+9)*dt;}this.petal=this.petal.filter(p=>p.x>-60);};
 /* the example and the checks: the same finger moves she makes */
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(f.busy()||!this.live()||rt.talkT>0||this.fly.length||this.run||this.gust>0||this.gustIn>0&&this.gustIn<0.6||Math.abs(this.v)>90)return;
  this.act+=dt;if(this.act<(rt.turn.demo?0.7:0.4))return;this.act=0;const n=this.todo()[0],demo=rt.turn.demo;if(!n)return;let i=this.find(n.w.id),b=this.bas[n.b];if(i<0){this.ensure(n.w);return;}
  if(rt.auto&&rt.err&&!demo&&Math.random()<rt.err){if(Math.random()<0.6)b=pick(this.bas.filter(o=>o!==b&&!this.todo().some(m=>m.w===n.w&&this.bas[m.b]===o)));else{const k=[...Array(N).keys()].filter(j=>this.slot[j]&&this.wide(this.sx(j))>0.95&&!this.todo().some(m=>m.w.id===this.slot[j].w.id));if(k.length)i=pick(k);}}
  const y=this.ly+58,x=this.sx(i),v=demo?330:540;if(this.wide(x)<0.95){/* round the pulley: bring it into sight first */const e=this.slot.findIndex((s,j)=>j!==i&&this.sx(j)>200&&this.sx(j)<430),d=x>320?-1:1,x0=e>=0?this.sx(e):320;f.x=x0;f.y=y+20;f.go([[x0,y,0.05],[x0+d*150,y,0.1]],null,v);return;}
  f.x=x;f.y=y+16;f.go([[x,y,0.15],[b.x,y,0.4],[b.x,y+64,0.05]],null,v);};

 /* ---------------- the picture ---------------- */
 /* what the count in the top bar counts: things put away */
 g.countPic=(c,x,y)=>{const im=pic(A+'basket.png');if(im)S.cover(c,im,x,y+2,20,20);};
 /* the floor goes on to the bottom: the shoe rack and the flower pots at the front of the room stay out of the way */
 const floor=(q,l,W,H)=>{const im=pic(A+'room-home.png'),star=pic(A+'home-bed-star.png');if(!im)return;q.imageSmoothingEnabled=false;
  /* her star blanket on the bed, also on its mirrored copy beside the painting on very wide phones */
  if(star){q.drawImage(star,14,74);if(l<0){q.save();q.scale(-1,1);q.drawImage(star,14,74);q.restore();}}
  /* there and back, so no seam shows between two pieces of floor */
  for(let y=268,k=0;y<H;y+=78,k++)for(let i=-Math.ceil((372-l)/264),x=372+264*i;x<W;i++,x+=264){q.save();q.translate(i%2?x+264:x,k%2?y+78:y);q.scale(i%2?-1:1,k%2?-1:1);q.drawImage(im,372,190,264,78,0,0,264,78);q.restore();}
  const s=q.createLinearGradient(0,34,0,205);s.addColorStop(0,'rgba(74,30,52,0.42)');s.addColorStop(0.75,'rgba(74,30,40,0.26)');s.addColorStop(1,'rgba(74,30,40,0)');q.fillStyle=s;q.fillRect(l,0,W-l+4,205);};
 g.wheel=function(c,x,y){const W=4,l=x<320;R(c,l?x-14:x+8,y-15,6,30,INK);R(c,l?x-13:x+9,y-14,4,28,'#8d97a3');R(c,l?x-10:x-1,y-2,11,4,INK);c.fillStyle=INK;c.beginPath();c.arc(x,y,WR+2,0,7);c.fill();c.fillStyle='#b9c2cb';c.beginPath();c.arc(x,y,WR,0,7);c.fill();c.fillStyle='#6d7884';c.beginPath();c.arc(x,y,WR-3,0,7);c.fill();
  c.strokeStyle='#dfe5ea';c.lineWidth=2;c.beginPath();for(let i=0;i<W;i++){const a=this.spin+i*Math.PI/2;c.moveTo(x,y);c.lineTo(x+Math.cos(a)*7,y+Math.sin(a)*7);}c.stroke();c.fillStyle=INK;c.beginPath();c.arc(x,y,2.5,0,7);c.fill();c.lineWidth=1;};
 g.rope=function(c){const y0=this.ly-WR,path=()=>{c.beginPath();for(let x=XL;x<=XR;x+=8){const y=this.ropeY(x);x===XL?c.moveTo(x,y):c.lineTo(x,y);}c.lineTo(XR,this.ropeY(XR));};
  R(c,XL,y0-2,XR-XL,4,INK);R(c,XL,y0-1,XR-XL,2,'#cdb88f');c.strokeStyle=INK;c.lineWidth=5;path();c.stroke();c.strokeStyle='#f3e3bd';c.lineWidth=2.6;path();c.stroke();
  c.strokeStyle='#a88a58';c.lineWidth=2.6;c.setLineDash([3,9]);c.lineDashOffset=-this.off;path();c.stroke();c.setLineDash([]);c.lineDashOffset=0;c.lineWidth=1;};
 g.tag=function(c,b,y,t){const two=b.o.length>1,z=Math.min(56,b.h*0.57),w=two?Math.min(b.w-6,z*1.8):z+2,x=b.x-w/2,sh=b.no>0?Math.round(Math.sin(t*34)*3):0;panel(c,x+sh,y,w,z+3,'#fff4dc',{flat:1});
  c.save();c.beginPath();c.rect(x+sh+2.5,y+2.5,w-5,z-3);c.clip();const k=two?z*0.98:z-3;b.o.forEach((o,i)=>{const fx=two?(i?x+w-k-0.5:x+0.5):b.x-k/2;S.cover(c,face(o),fx+sh,y+z-k*0.99,k,k);});c.restore();};
 g.basket=function(c,b,t){const im=pic(A+'basket.png'),hop=Math.round(L.hopY(b.hop)*1.5),x=b.x-b.w/2,y=b.y-hop,cx=b.x,cy=y+b.h*0.185,rx=b.w*0.35,ry=b.h*0.12;S.blob(c,b.x,b.y+b.h-3,b.w*0.5,0.35);if(im)S.cover(c,im,x,y,b.w,b.h);
  /* what is in it, looking out over the rim */
  c.save();c.beginPath();c.rect(x,y-60,b.w,60+cy-y);c.ellipse(cx,cy,rx,ry,0,0,Math.PI);c.clip();b.pile.forEach((q,i)=>{const p=pic(S.card(q.w.id));if(!p)return;c.save();c.translate(Math.round(cx+[-11,12,0][i%3]*b.w/90),Math.round(cy+9-i*2));c.rotate((q.r-0.5)*0.8);c.imageSmoothingEnabled=true;c.drawImage(p,-19,-19,38,38);c.imageSmoothingEnabled=false;c.restore();});c.restore();
  if(b.lit>0.15){c.globalAlpha=Math.min(1,b.lit);c.fillStyle='rgba(20,8,2,0.45)';c.beginPath();c.ellipse(cx,cy,rx,ry,0,0,7);c.fill();c.globalAlpha=1;}
  const gl=this.glow>0&&this.todo().some(n=>this.bas[n.b]===b);if(b.lit>0.15||gl){const k=gl?0.6+0.4*Math.sin(t*8):Math.min(1,b.lit);c.globalAlpha=k;for(const [w,col]of[[7,INK],[4,GOLD],[1.5,'#fff6c8']]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.ellipse(cx,cy+1,b.w*0.4,b.h*0.155,0,0,7);c.stroke();}c.globalAlpha=1;c.lineWidth=1;}
  this.tag(c,b,y+b.h*0.4,t);};
 /* Chloe's own words, with her small face; mid: around x, not from it */
 g.chloe=function(c,s,x,y,mid){const w=textW(c,s,14)+38;if(mid)x=Math.max(4,Math.min(636-w,Math.round(x-w/2)));panel(c,x,y,w,24,'#d8f0e6',{foot:'#a9d3c3'});S.cover(c,face('her'),x+4,y+0.5,21,21);text(c,s,x+27,y+11.5,14,INK);};
 /* who is talking, and what was said */
 g.talk=function(c,t){const rt=this.rt,q=this.q,z=this.pw,k=1-Math.pow(1-this.whoIn,2),bob=rt.speaking>0?Math.round(Math.abs(Math.sin(t*9))*2):0,x=Math.round(3-(1-k)*120);this.bx=106;S.cover(c,face(this.who),x,this.py+2-bob,z,z);
  if(this.ph==='end'||this.ph==='over'){S.beside(c,rt,{x:106,y:this.sy-29,ty:16,lines:[{s:BYE}],shown:true});return;}
  if(!q||this.no||this.ph==='gap'||this.whoIn<1)return;if(this.ph==='show'){S.beside(c,rt,{x:106,y:this.sy-29,ty:16,lines:[{s:q.said.filter(p=>p[0]!==HER).map(p=>p[1]).join(' ')}],shown:true});return;}
  const shown=this.ph==='done'||rt.written()||q.tries>0,me=q.said.filter(p=>p[0]!==HER||q.me==='her').map(p=>p[1]).join(' '),her=q.said.filter(p=>p[0]===HER).map(p=>p[1]).join(' ');
  if(shown&&her)this.chloe(c,her,106,this.sy-55);
  const q1=S.beside(c,rt,{x:106,y:this.sy-29,ty:16,lines:[{s:me}],shown,p:this.ph==='done'?1:S.left(rt)});this.bx=q1.x+q1.w;};
 g.draw=function(c,t){const rt=this.rt,v=rt.vw,im=pic(A+'room-home.png'),star=pic(A+'home-bed-star.png');S.back(this,c,A+'room-home.png',{key:(im?1:0)+(star?2:0),over:q=>floor(q,-Math.ceil(v.l)-1,Math.ceil(v.W-v.l)+2,Math.ceil(v.H))});
  for(const b of this.bas)this.basket(c,b,t);
  this.rope(c);const h=this.held,near=this.todo();
  const one=(s,i)=>{const x=this.sx(i),sx=this.wide(x)*(s.grow<1?0.4+0.6*s.grow:1),[a,b,top]=PEG[s.w.id];if(sx<0.06)return;const act=h&&h.i===i,y=this.ropeY(x);
   if(!s.away){const pull=s.p*0.35;if(this.sel===i||this.glow>0&&near.some(n=>n.w.id===s.w.id)){c.globalAlpha=0.65+0.25*Math.sin(t*7);c.fillStyle='#ffe88a';c.beginPath();c.ellipse(x+s.th*46,y+42,54*sx,54,0,0,7);c.fill();c.globalAlpha=1;}
    cloth(c,s.w.id,x,y+pull+(1-s.grow)*-14,sx,s.th,s.lag);}
   if(!s.away||s.pop>0)for(const k of[a,b]){const px=x+(k-24)*2*sx,up=s.away?Math.sin((0.5-s.pop)*6.28)*10:0;c.globalAlpha=s.away?Math.min(1,s.pop*4):1;peg(c,px,this.ropeY(px)-up+(s.away?0:s.p*0.2));c.globalAlpha=1;}};
  this.slot.forEach((s,i)=>{if(s&&!(h&&h.i===i))one(s,i);});this.wheel(c,XL,this.ly);this.wheel(c,XR,this.ly);
  for(const p of this.petal){const x=Math.round(p.x),y=Math.round(p.y),f=Math.sin(p.a)>0;R(c,x+(f?0:1),y,5,3,p.c);R(c,x+(f?1:3),y-1,3,2,p.c);R(c,x+(f?3:1),y+2,3,1.5,'#b98ad0');}
  this.talk(c,t);if(h&&h.i>=0&&this.slot[h.i])one(this.slot[h.i],h.i);
  /* what is falling goes in behind the front of its basket */
  for(const f of this.fly){c.save();if(f.b&&f.fall){const b=f.b;c.beginPath();c.rect(-60,-60,800,60+b.y+b.h*0.185);c.ellipse(b.x,b.y+b.h*0.185,b.w*0.35,b.h*0.12,0,0,Math.PI);c.clip();}
   if(f.fall||!(f.wait>0))cloth(c,f.w.id,f.x,f.y+4,1,f.th||0,0);c.restore();}
  const n=this.no;if(n){const b=n.b;if(n.mine)P.say(c,n.s,b.x,b.y+1,{t,on:rt.speaking>0,min:4,max:636});else this.chloe(c,n.s,b.x,b.y-27,true);if(n.name){const s=this.slot[n.i];if(s&&!s.away){const x=this.sx(n.i);plate(c,n.name,Math.max(50,Math.min(590,x)),this.ropeY(x)+52,{z:16,h:24,pad:18});}}}
  if(this._tt>0){const w=textW(c,this._ts,14)+22,x=this.bx+10+w/2;if(x+w/2<634)S.toastDraw(c,this,x,this.sy-28);else S.toastDraw(c,this,372,this.sy-(this.bx>108?82:28));}this.fin.draw(c);};
 /* every line this game can say, for the voice builder (tools/minigame-lines.js) */
 g.allLines=function(){const out=[],ws=Object.keys(PEG).map(S.word).filter(Boolean),one={id:'hat'},two={id:'socks'};
  ws.forEach(w=>{out.push([HER,whose(w)],[HER,also(w)],['bf',isnt(w)],['laowu',isnt(w)],['bf',but(w)]);if(!HERS.test(w.id))out.push(['bf',mine1(w)]);});
  const can={};[1,2,3].forEach(lv=>HOME[lv].say.forEach(me=>['mum','si','yi'].forEach(q=>{const o=HOME[lv].b.map(s=>(s==='?'?q:s).split('+'));for(const p of TEST[lv])if(resolve(o,me,p).length===1)can[WHO[me].v+'|'+p]=1;})));
  for(const k in can){const [v,p]=k.split('|');out.push([v,its(one,p)],[v,its(two,p)]);}
  ['bf','laowu','laosi',HER].forEach(v=>[0,1].forEach(m=>out.push([v,deny(m,'mine')])));[0,1].forEach(m=>out.push(['bf',deny(m,'ours')],[HER,deny(m,'hers')],[HER,deny(m,'theirs')]));
  ['bf','laowu','laosi'].forEach(v=>out.push([v,LATE]));out.push(['bf',BYE]);return out;};
 /* for the checks: every speaker and word of a level, and how many baskets each can mean */
 g.proof=()=>{const o=[];[1,2,3].forEach(lv=>['mum','si','yi'].forEach(q=>{const own=HOME[lv].b.map(s=>(s==='?'?q:s).split('+'));[...new Set(HOME[lv].say)].forEach(me=>{for(const p of TEST[lv])o.push({lv,q,me,p,b:resolve(own,me,p).map(i=>own[i].join('+'))});});}));return o;};
 return g;
});
})();
