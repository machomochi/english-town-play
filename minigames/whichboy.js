/* EnglishTown mini-game: Which Boy? (June, the steps of the North Station, seen from Mr Ding's newsstand, 1937). Mr Ding has one
   child in mind. Every question costs a newspaper, so she has to pick the ones that send the most children away.
     - She builds a question on his counter: Is, Does or Do, then (level 3) he or she, then the rest ("Does he" + "have a bag?").
       A question that is not English gets "Sorry?" and the wrong piece shakes: that is the English mistake (a heart, once a question).
     - He answers "No, he doesn't." and then she rules out: a tap on one child who can go, and all like him wave and sit down.
       A tap on a child who has to stay shows why ("He has a cap. He stays!"): the other English mistake.
     - One child left (or no newspapers left): she taps him. A wrong guess among the last ones costs the coin, never a heart.
   Between two children the tram goes by and a new crowd stands there. The last one is always the small boy with the grey cap and the
   missing button, and he jumps on the back step of that tram.
   Levels: 1 written, six boys, five newspapers; 2 eight boys, four newspapers, more to ask; 3 only his voice, twelve children, he or
   she, three newspapers. The crowd is dealt so that good questions always find the child (deal()).
   Needs minigames.js, parts.js and stage.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,INK,GOLD,TEAL,RED}=P;
const A='assets/world/',C='assets/characters/',JW=A+'june-whichboy-',HER='nar',DING='shding';

/* ---------------- the children: the rows of june-whichboy-kids.png (tools/draft/june/whichboy.py), and what is true of each ---------------- */
const KIDS=['six b s c','b1 b s c','b2 b s b','b3 b s p','b4 b s cb','b5 b s cp','b6 b s','b7 b t c','b8 b t b','b9 b t p','b10 b t cbp','b11 b t','b12 b t cp','b13 b t bp',
 'g1 g s l','g2 g s b','g3 g s p','g4 g s lb','g5 g t lb','g6 g t','g7 g t lp','g8 g t bp'].map((q,row)=>{const [id,x,z,t]=q.split(' '),h=c=>(t||'').indexOf(c)>=0;return {id,row,sex:x==='b'?'he':'she',small:z==='s',cap:h('c'),bag:h('b'),paper:h('p'),hair:h('l')};});
/* what she can ask: the verb it needs, the words, whether it is true of a child, and how to say so */
const ASK={small:{v:'Is',s:'small',f:k=>k.small},tall:{v:'Is',s:'tall',f:k=>!k.small},steps:{v:'Is',s:'on the steps',f:k=>k.steps},lamp:{v:'Is',s:'next to the lamp',f:k=>k.lamp},
 cap:{v:'Does',s:'have a cap',f:k=>k.cap},bag:{v:'Does',s:'have a bag',f:k=>k.bag},paper:{v:'Does',s:'have a newspaper',f:k=>k.paper},hair:{v:'Does',s:'have long hair',f:k=>k.hair}};
const ENDS={1:['small','tall','cap','bag','steps'],2:['small','tall','cap','bag','paper','steps','lamp'],she:['small','tall','hair','bag','paper','steps','lamp']};
const Q=(v,p,e)=>v+' '+p+' '+ASK[e].s+'?',cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const answer=(e,p,yes)=>(yes?'Yes, ':'No, ')+p+(ASK[e].v==='Is'?(yes?' is.':" isn't."):(yes?' does.':" doesn't."));
const fact=(e,p,yes)=>{const s=ASK[e].s,w=cap(p);return ASK[e].v==='Is'?w+(yes?' is ':" isn't ")+s+'.':yes?w+' has '+s.slice(5)+'.':w+" doesn't "+s+'.';};
const SAY={rule:'One newspaper, one question!',ask:['I know which boy. Ask me!',"I'm thinking of a boy. Which one?"],he:"This time it's a boy.",she:"This time it's a girl.",six:'Now find your boy. Ask me!',sorry:'Sorry? Say that again.',none:'Ha! Nobody can go.',
 last:{he:'No more papers! Which boy is it?',she:'No more papers! Which girl is it?'},yes:{he:"Yes! That's him!",she:"Yes! That's her!"},no:{he:'No, not him.',she:'No, not her.'},show:{he:'It was this boy. Look!',she:'It was this girl. Look!'},gone:'There he goes! He never pays!',end:'You have good eyes, miss!'};
/* the best a good player can do: the question that cuts the group nearest to half, until one is left */
const split=(ks,es)=>{let b=null;for(const e of es){const y=ks.filter(ASK[e].f).length,m=Math.min(y,ks.length-y);if(m>0&&(!b||m>b.m))b={e,m};}return b;};
const needs=(ks,t,es)=>{let n=0;while(ks.length>1){const b=split(ks,es);if(!b)return 99;const y=ASK[b.e].f(t);ks=ks.filter(k=>ASK[b.e].f(k)===y);n++;}return n;};
const wrap=(c,s,w)=>{if(textW(c,s,14)<=w)return [s];const a=s.split(' ');let best=null;for(let i=1;i<a.length;i++){const p=a.slice(0,i).join(' '),q=a.slice(i).join(' '),m=Math.max(textW(c,p,14),textW(c,q,14));if(!best||m<best.m)best={m,l:[p,q]};}return best.l;};

MiniGames.titles.whichboy='Which Boy?';
MiniGames.register('whichboy',function(){
 const g={view:{minH:288},cfg:{warm:1,rush:1},rulebook:true,controls:'tap',clock:[0,75,60,50],minWords:4,maxWords:4,title:'WHICH BOY?',capX:352,outro:true,voice:DING,
  card:{host:'Mr Ding',face:'assets/characters/face-shding.png',who:DING,goal:'Ask good questions. Find the right boy!'}};
 g.makeWords=function(list,ctx,opts){this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));const use=['which','person','small','tall'];return S.take(use,ctx,{only:w=>use.indexOf(w.id)>=0,n:4,month:6});};
 g.init=function(rt){this.rt=rt;S.preload([JW+'kids.png',JW+'view.png',JW+'stand.png',A+'june-prop-tram.png'].concat(S.hostPics(DING)));
  this.ph='gap';this.w=0.4;this.kids=[];this.next=null;this.papers=0;this.sel={};this.tiles=[];this.tram=null;this.fly=[];this.talk=null;this.herQ=null;this.asked=null;this.fin=new S.Finger(this);this.act=0;this.turns=0;this.used={};this.nod=0;this.said=false;this.girls=0;this.album=[];
  this.birds=[0,1,2,3].map(i=>({x:210+i*96+L.rnd(-20,20),back:i%2,t:L.rnd(0,3),up:0,d:i%2?1:-1}));this.onView(rt.vw);};
 /* three children a round, whoever is new to her */
 g.begin=function(){const d=this.rt.dir;let n=0;d.q=d.q.filter(t=>t.demo||n++<2);this.ph='gap';this.w=0.3;};

 /* ---------- where things are: the painting hangs from the counter's edge (T) ---------- */
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),big=this.big=fl>430,mid=fl>330;this.T=fl-(big?128:mid?100:88);this.y0=this.T-400;this.fz=big?22:mid?19:17;this.bh=big?50:mid?39:34;this.place();
  for(const k of this.kids.concat(this.next||[]))this.stand(k);};
 g.stand=function(k){k.y=this.y0+(k.steps?336:396);};
 /* the largest letters with which both rows of papers fit */
 g.place=function(){for(let z=this.fz;z>13;z--)if(this.lay(z)||z===14)return;};
 g.lay=function(z){this.tz=z;const c=this.rt.c,h=this.bh,T=this.T,gap=this.big?8:5,y1=T+12+Math.max(0,Math.round((this.fl-T-14-h*2-gap)/2)-1),y2=y1+h+gap,pr=this.pron||'he',lv=this.level,o=[],W=(s,p)=>textW(c,s,z)+(p||22);
  const wd=Math.max(W('Is')+W('Do')+gap,W('Does',30))+(this.big?26:12),x0=10,hw=Math.floor((wd-gap)/2);
  o.push({id:'vIs',k:'v',a:'Is',s:'Is',x:x0,y:y1,w:hw,h},{id:'vDo',k:'v',a:'Do',s:'Do',x:x0+hw+gap,y:y1,w:hw,h},{id:'vDoes',k:'v',a:'Does',s:'Does',x:x0,y:y2,w:wd,h});
  let x=x0+wd+gap+3;this.hx=null;if(this.two){const w=Math.max(W('she'),46);o.push({id:'phe',k:'p',a:'he',s:'he',x,y:y1,w,h},{id:'pshe',k:'p',a:'she',s:'she',x,y:y2,w,h});x+=w+gap+3;}else{const w=textW(c,pr,z+2);this.hx={x:x+w/2+3,y:(y1+y2+h)/2-1,s:pr};x+=w+10;}
  const es=this.ends||ENDS[1],ic=lv<2&&!this.two,ws=es.map(e=>W(ASK[e].s,ic?44:20)),sum=a=>a.reduce((p,q)=>p+q,0)+gap*(a.length-1),av=632-x;let cut=1,bm=1e9;for(let i=1;i<es.length;i++){const m=Math.max(sum(ws.slice(0,i)),sum(ws.slice(i)));if(m<bm){bm=m;cut=i;}}
  if(bm>av)return false;
  [[0,cut,y1],[cut,es.length,y2]].forEach(([a,b,y])=>{const free=Math.max(0,av-sum(ws.slice(a,b))),add=Math.min(ic?46:this.big?30:22,free/(b-a));let q=x;for(let i=a;i<b;i++){const w=Math.floor(ws[i]+add);o.push({id:'e'+es[i],k:'e',a:es[i],s:ASK[es[i]].s,x:q,y,w,h,ic});q+=w+gap;}});
  this.tiles=o;return true;};

 /* ---------- a crowd ---------- */
 g.deal=function(t){const lv=t.demo?1:this.level,last=t.phase==='finale',two=this.two=lv>2,n=t.demo?4:[0,6,8,6][lv];let pr='he';if(two&&!last){pr=this.girls||(this.turns<1&&Math.random()<0.5)?(this.girls>1?'he':'he'):'she';if(pr==='she')this.girls++;}
  this.pron=pr;this.ends=pr==='she'?ENDS.she:ENDS[Math.min(2,lv)];this.papers=this.papers0=t.demo?3:[0,5,4,3][lv];
  const back=two?[196,258,320,382,444,500]:n>6?[206,292,378,464]:[222,330,438],front=two?[227,297,367,437]:n>6?[249,335,421]:[276,384],lamp=[528,604],id=t.word.id;
  let best=null;for(let i=0;i<400;i++){const slots=shuffle(back.map(x=>({x,steps:true,lamp:false})).concat(front.map(x=>({x,steps:false,lamp:false})),lamp.map(x=>({x,steps:false,lamp:true})))),mine=shuffle(KIDS.filter(k=>k.sex===pr&&k.id!=='six'));
   const tg=last?KIDS[0]:mine.find(k=>(id==='small'?k.small:id==='tall'?!k.small:true)&&!this.used[k.id])||mine[0],ks=[tg].concat(mine.filter(k=>k!==tg).slice(0,n-1)).map((k,j)=>Object.assign({},k,slots[j],{in:true}));
   const c=needs(ks,ks[0],this.ends),s1=split(ks,this.ends),ok=c<=this.papers-(lv<2?1:0)&&s1&&s1.m>=Math.floor(n/3)&&ks.filter(k=>k.steps).length<=back.length;const sc=ok?ks.filter(k=>k.small===ks[0].small).length:-c;if(!best||sc>best.sc)best={sc,ks,slots};if(ok&&i>30)break;}
  const ks=best.ks;this.used[ks[0].id]=1;this.tgt=ks[0];
  if(two)shuffle(KIDS.filter(k=>k.sex!==pr&&k.id!=='six')).slice(0,6).forEach((k,j)=>ks.push(Object.assign({},k,best.slots[n+j],{in:true})));
  ks.forEach((k,i)=>{k.t=L.rnd(0,4);k.hop=0;k.pose='in';k.i=i;this.stand(k);});return ks;};
 g.live=function(){const t=this.rt.turn;return !!t&&!t.done&&!t.timeUp&&!(this.rt.lockT>0);};
 g.left=function(){return this.kids.filter(k=>k.in);};
 g.shown=function(){return this.rt.written(this.rt.turn);};

 /* ---------- a round ---------- */
 g.turnOn=function(){const rt=this.rt;/* a missed child comes back once: never more than four in a round */let n=0;rt.dir.q=rt.dir.q.filter(q=>q.demo||n++<3-this.turns);const t=rt.nextTurn();if(!t){this.finish();return;}
  this.next=this.deal(t);if(!t.demo)this.turns++;this.missAny=false;this.tries=0;this.show=0;this.sel={};this.talk=null;this.herQ=null;this.asked=null;this.place();this.goTram(()=>{this.kids=this.next;this.next=null;});
  this.wait('tram',0.05,()=>this.open());};
 g.goTram=function(mid){this.tram={x:690,mid};Sound.tone(1320,0.25,'triangle',0.06);Sound.tone(1320,0.4,'triangle',0.06,null,0.22);};
 g.open=function(){const t=this.rt.turn,p=[];if(!this.said&&!t.demo){this.said=true;}
  if(this.two){this.say(SAY[this.pron]);this.asked={open:true,a:SAY[this.pron]};this.lv=this.left().filter(k=>k.sex!==this.pron);this.then2('go');return;}
  if(t.demo){this.say(SAY.rule);}else this.say(t.phase==='finale'?SAY.six:pick(SAY.ask));this.then2('ask');};
 /* what comes when he has finished talking */
 g.then2=function(ph){this.wait('talk',0.12,()=>{this.ph=ph;this.act=0;if(ph==='ask')this.fresh();});};
 g.fresh=function(){const t=this.rt.turn;this.ph='ask';this.sel={};this.show=0;this.tries=0;this.asked=null;this.want=null;if(t&&t.missed){this.missAny=true;t.missed=false;}this.place();};
 g.say=function(s,v){this.talk={s,v:v||DING,q:/^(Yes|No), /.test(s)};this.nod=0.3;S.speak(this.rt,[[v||DING,s]],this.rt.dir.slow);};
 g.wait=function(ph,w,then){this.ph=ph;this.w=w;this.then=then;};
 g.onHear=function(){if(!this.live()||!this.talk||!/^(ask|go|pick)$/.test(this.ph))return;this.nod=0.3;S.speak(this.rt,[[DING,this.talk.s]],true);};
 g.onHint=function(){if(!this.live()||!/^(ask|go|pick)$/.test(this.ph))return;this.rt.hint();this.show=2;if(this.ph==='ask'){const b=split(this.left(),this.ends);this.best=b&&b.e;}};
 /* the piece the light falls on */
 g.lit=function(o){if(!this.show||this.ph!=='ask')return false;const e=this.sel.e||this.best;if(!e)return false;return o.k==='v'?!this.sel.v&&o.a===ASK[e].v:o.k==='p'?!this.sel.p&&o.a===this.pron:!this.sel.e&&o.a===this.best;};

 /* ---------- asking ---------- */
 g.tapTile=function(o){Sound.pop();this.sel[o.k]=this.sel[o.k]===o.a?null:o.a;o.d=0.12;const q=this.sel;if(q.v&&q.e&&(q.p||!this.two))this.wait('build',0.18,()=>this.ask());};
 g.ask=function(){const rt=this.rt,q=this.sel,p=this.two?q.p:this.pron,bv=q.v!==ASK[q.e].v,bp=p!==this.pron;
  if(bv||bp){if(!rt.turn.missed)rt.markMiss();this.tries++;this.shake={t:0.8,v:bv,p:bp};const o=this.tiles.find(o=>bv?o.k==='v'&&o.a===q.v:o.k==='p'&&o.a===q.p);rt.fxWrong(o.x+o.w/2,o.y+4);this.talk=null;this.say(SAY.sorry);
   S.toast(this,bp?(this.pron==='she'?"It's a girl: she":"It's a boy: he"):ASK[q.e].v==='Is'?'Is '+p+' '+ASK[q.e].s+'?   Is + '+ASK[q.e].s:'Does '+p+' '+ASK[q.e].s+'?   Does + have',2.6);
   this.wait('sorry',0.7,()=>{if(bv)q.v=null;if(bp)q.p=null;this.talk=null;this.shake=null;if(this.tries>1)this.show=1;this.ph='ask';this.act=0;});return;}
  const s=Q(q.v,p,q.e),yes=ASK[q.e].f(this.tgt),a=answer(q.e,p,yes);this.herQ=s;this.talk=null;this.papers--;this.fly.push({t:0});Sound.place();S.speak(rt,[[HER,s]]);
  this.wait('ask1',0.12,()=>{this.herQ=null;this.asked={e:q.e,q:s,a,yes};this.lv=this.left().filter(k=>ASK[q.e].f(k)!==yes);this.say(a);this.show=0;
   this.wait('talk',0.1,()=>{if(this.lv.length){this.ph='go';this.act=0;}else{rt.slip();this.left().forEach((k,i)=>{k.hop=0.3+i*0.05;});this.say(SAY.none);this.wait('talk',0.4,()=>this.after());}});});};
 /* ---------- ruling out: one tap sends away everybody it is true of ---------- */
 g.sendOff=function(k){const rt=this.rt,n=this.left().length,l=this.lv.slice().sort((a,b)=>Math.abs(a.x-k.x)-Math.abs(b.x-k.x)),walk=!!this.asked.open;rt.fxAt={x:k.x,y:k.y-70};
  l.forEach((q,i)=>{q.in=false;q.pose='bye';q.t=-i*0.11;q.note=520+i*70;q.walk=walk;});this.talk=null;this.show=0;const good=!walk&&l.length*2>=n&&n>2;
  this.wait('off',0.75+l.length*0.11,()=>{if(good)S.toast(this,'Good question!',1.3);this.after();});if(rt.turn.missed){this.missAny=true;rt.turn.missed=false;}};
 g.stays=function(k){const rt=this.rt,a=this.asked;if(!rt.turn.missed)rt.markMiss();rt.fxWrong(k.x+(k.x>560?-38:38),k.y-44);k.no=0.7;this.tries++;if(this.tries>1)this.show=1;
  const w=cap(k.sex);S.toast(this,a.open?(k.sex==='she'?"She's a girl. She stays!":"He's a boy. He stays!"):fact(a.e,k.sex,ASK[a.e].f(k))+' '+w+' stays!',2.4);this.nod=0.3;S.speak(rt,[[DING,a.a]]);};
 g.after=function(){const l=this.left(),p=this.pron;this.tries=0;this.show=0;if(l.length<2){this.ph='pick';this.act=0;this.asked=null;this.talk=null;return;}
  if(this.papers<1){this.asked=null;this.say(SAY.last[p]);this.wait('talk',0.05,()=>{this.ph='pick';this.act=0;});return;}this.fresh();};
 g.guess=function(k){const rt=this.rt,p=this.pron;if(k!==this.tgt){rt.slip();k.in=false;k.pose='bye';k.t=0;k.note=330;Sound.wrong();this.say(SAY.no[p]);this.sel={};this.wait('talk',0.3,()=>this.after());return;}
  const t=rt.turn;if(this.missAny)t.missed=true;this.found=k;if(!t.demo)this.album.push({row:k.row,small:k.small,ok:!t.missed,t:0});k.hop=0.5;rt.fxRight(k.x+(k.x>560?-38:38),k.y-44);if(t.special)rt.fxHearts(k.x,k.y-90);rt.endTurn();P.bell();this.sel={};this.asked=null;this.kids.forEach(q=>{if(q!==k&&!q.gone)q.cheer=0.1+Math.random()*0.3;});this.say(SAY.yes[p]);
  if(this.papers>0&&!t.demo)S.toast(this,this.papers+(this.papers>1?' papers left. Clever!':' paper left. Clever!'),1.7);
  if(t.phase==='finale'&&k.id==='six')this.wait('talk',0.3,()=>{this.ride=k;this.goTram(()=>{});this.say(SAY.gone);this.wait('ride',0.4,()=>this.bye());});else this.wait('talk',0.55,()=>this.bye());};
 g.bye=function(){this.found=null;this.wait('gap',0.1,()=>this.turnOn());};
 g.onTimeUp=function(turn){const rt=this.rt,k=this.tgt;this.fin.stop();this.sel={};this.asked=null;this.herQ=null;if(this.missAny)turn.missed=true;rt.endTurn(turn);if(this.next){this.kids=this.next;this.next=null;}k.in=true;this.found=k;k.hop=0.6;this.album.push({row:k.row,small:k.small,ok:false,t:0});
  this.kids.forEach(q=>{if(q!==k&&q.in){q.in=false;q.pose='bye';q.t=-Math.random()*0.4;q.note=0;}});this.say(SAY.show[this.pron]);this.wait('talk',1,()=>this.bye());};
 g.finish=function(){if(this.over)return;this.over=true;this.kids.forEach(k=>{if(!k.gone)k.cheer=Math.random()*0.4;});this.say(SAY.end);this.wait('talk',0.7,()=>this.rt.endRound());};

 /* ---------- her finger ---------- */
 g.kidAt=function(x,y){let b=null,bd=1e9;for(const k of this.left()){const h=k.small?84:108;if(Math.abs(x-k.x)>32||y<k.y-h-6||y>k.y+6)continue;const d=Math.abs(x-k.x)+Math.abs(y-k.y+h/2)*0.35-(k.steps?0:6);if(d<bd){bd=d;b=k;}}return b;};
 g.onDown=function(x,y){if(!this.live())return false;if(this.ph==='ask'){const o=this.tiles.find(o=>P.inBox(o,x,y,2));if(o){this.tapTile(o);return true;}}
  if(!/^(ask|go|pick)$/.test(this.ph))return false;if(x<150&&y<this.T&&this.talk){this.onHear();return true;}const k=this.kidAt(x,y);if(!k)return false;this.tapKid(k);return true;};
 g.onMove=function(){};g.onUp=function(){};
 g.tapKid=function(k){if(this.ph==='go'){if(this.lv.indexOf(k)>=0)this.sendOff(k);else this.stays(k);}
  else if(this.ph==='pick'||this.left().length<4&&this.papers<this.papers0)this.guess(k);else{k.hop=0.35;Sound.pop();S.toast(this,'Ask me first!',1.2);}};
 g.targets=function(){if(!this.live())return [];const o=[],ks=()=>this.left().sort((a,b)=>a.x-b.x).forEach(k=>{const h=k.small?84:108;o.push({id:'k'+k.i,x:k.x-26,y:k.y-h,w:52,h});});if(this.ph==='ask'){this.tiles.forEach(t=>o.push({id:t.id,x:t.x,y:t.y,w:t.w,h:t.h}));if(this.left().length<4)ks();}else if(this.ph==='go'||this.ph==='pick')ks();return o;};
 g.pick=function(id){if(!this.live())return;const t=this.ph==='ask'&&this.tiles.find(o=>o.id===id);if(t){this.tapTile(t);return;}const k=this.left().find(q=>'k'+q.i===id);if(k&&/^(ask|go|pick)$/.test(this.ph))this.tapKid(k);};

 /* ---------- the clockwork ---------- */
 g.update=function(dt){const rt=this.rt,sp=Math.max(0.9,rt.speed());S.toastStep(this,dt);if(this.nod>0)this.nod-=dt;if(this.shake)this.shake.t-=dt;for(const o of this.tiles)if(o.d>0)o.d-=dt;for(const a of this.album)a.t+=dt;
  for(const k of this.kids){k.t+=dt;if(k.hop>0)k.hop-=dt;if(k.no>0)k.no-=dt;if(k.cheer!=null)k.cheer-=dt;
   if(k.pose==='bye'&&k.t>0){if(!k.rang){k.rang=1;if(k.note)Sound.tone(k.note,0.12,'triangle',0.05);}if(k.t>0.55){if(k.walk){k.pose='walk';k.dir=k.x<360?-1:1;}else k.pose='sit';}}
   if(k.pose==='walk'){k.x+=k.dir*dt*190;if(k.x<100||k.x>690+rt.vw.r){k.gone=true;}}}
  this.kids=this.kids.filter(k=>!k.gone);
  const T=this.tram;if(T){T.x-=dt*(T.x>100?760:620);if(T.mid&&T.x<=166){T.mid();T.mid=null;}if(this.ride&&T.x+452<=this.ride.x)this.ride.on=true;if(T.x<-500-rt.vw.l){this.tram=null;if(this.ride){this.kids=this.kids.filter(k=>k!==this.ride);this.ride=null;}}else if(this.ride&&this.ride.on)this.ride.x=T.x+452;}
  for(const b of this.birds){b.t+=dt;if(T&&T.x<b.x+120&&!b.up)b.up=0.01;if(b.up){b.up+=dt;if(b.up>3.2){b.up=0;b.x=L.rnd(190,520);b.back=Math.random()<0.5?1:0;}}else if(b.t>1.6){b.t=0;if(Math.random()<0.5)b.d=-b.d;b.x+=b.d*4;}}
  for(const f of this.fly)f.t+=dt*1.9;this.fly=this.fly.filter(f=>f.t<1);
  /* the clock runs only while it is her move */
  if(!/^(ask|go|pick)$/.test(this.ph)&&rt.turn&&!rt.turn.done&&!(rt.talkT>0.05))rt.talkT=0.05;
  if(!/^(ask|go|pick)$/.test(this.ph)&&!(rt.talkT>0.06)&&!(this.tram&&/^(tram|ride)$/.test(this.ph))){this.w-=dt*sp;if(this.w<=0){const f=this.then;this.then=null;if(f)f();else if(this.ph==='gap'&&!this.over)this.turnOn();}}
  this.auto(dt);this.fin.step(dt);};
 /* self-play with the same taps: the question that cuts the crowd best, then a child who can go */
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(f.busy()||rt.talkT>0||!this.live()||!/^(ask|go|pick)$/.test(this.ph))return;const demo=!!rt.turn.demo;this.act+=dt;if(this.act<(demo?0.4:0.2))return;this.act=0;
  const bad=!!(rt.auto&&rt.err&&!demo&&Math.random()<rt.err),go=(x,y)=>{f.x=f.x||320;f.go([[x,y,0.1]],null,demo?430:700);},kid=k=>go(k.x,k.y-(k.small?46:58)),l=this.left();
  if(this.ph==='pick'){kid(bad?pick(l):this.tgt);return;}
  if(this.ph==='go'){const st=l.filter(k=>this.lv.indexOf(k)<0);kid(bad&&st.length?pick(st):pick(this.lv));return;}
  const b=split(l,this.ends),q=this.sel;if(!b){kid(l.length<4?this.tgt:l[0]);return;}const e=q.e||b.e,v=bad?pick(['Is','Do','Does'].filter(x=>x!==ASK[e].v)):ASK[e].v,t=!q.v?'v'+v:this.two&&!q.p?'p'+(bad?(this.pron==='he'?'she':'he'):this.pron):'e'+e,o=this.tiles.find(o=>o.id===t);go(o.x+o.w/2,o.y+o.h/2);};

 /* ---------- the pictures ---------- */
 const spr=(c,m,x,y,z,pal)=>m.forEach((r,j)=>{for(let i=0;i<r.length;i++){const k=pal[r[i]];if(k)R(c,x+i*z,y+j*z,z,z,k);}});
 /* the children who are out sit in the shade: the same sheet, darker and bluer */
 g.dim=function(im){if(!g._dim){const cv=document.createElement('canvas');cv.width=im.naturalWidth;cv.height=im.naturalHeight;const d=cv.getContext('2d');d.drawImage(im,0,0);d.globalCompositeOperation='source-atop';d.fillStyle='rgba(62,70,98,0.56)';d.fillRect(0,0,cv.width,cv.height);g._dim=cv;}return g._dim;};
 g.kid=function(c,k,t){const im=pic(JW+'kids.png');if(!im)return;let f=0,flip=false,y=k.y,x=k.x,src=im,sh=1;const h=k.hop>0?Math.abs(Math.sin(k.hop*13))*9:0;
  if(k.on){f=8;y=this.T-50;sh=0;}else if(k.pose==='walk'){f=4+Math.floor(k.t*8)%4;flip=k.dir>0;}else if(k.pose==='bye'){if(k.t>0){f=8;y-=Math.max(0,Math.sin(Math.min(1,k.t/0.3)*Math.PI))*10;}}else if(k.pose==='sit'){f=9;src=this.dim(im);if(k.cheer!=null&&k.cheer<0){f=8;src=im;y-=Math.abs(Math.sin(k.t*7))*5;}}
  else if(k===this.found){f=Math.floor(t*4)%2?8:11;y-=Math.abs(Math.sin(t*8))*7;}else{const b=(k.t+k.i*0.7)%3.6;f=b<0.14?10:0;y-=h;if(k.hop>0)f=11;if(k.no>0){x+=Math.sin(k.no*45)*3;f=11;}}
  x=Math.round(x);y=Math.round(y);if(sh)S.blob(c,x,k.y-1,24,0.3);
  if(k.in&&(this.ph==='go'&&this.show&&this.lv.indexOf(k)>=0||this.ph==='pick'&&this.show&&k===this.tgt)){const b=Math.round(Math.sin(t*7)*3),ty=y-(k.small?100:126)+b;c.fillStyle=INK;c.beginPath();c.moveTo(x-11,ty-3);c.lineTo(x+11,ty-3);c.lineTo(x,ty+12);c.fill();c.fillStyle=GOLD;c.beginPath();c.moveTo(x-7,ty-1);c.lineTo(x+7,ty-1);c.lineTo(x,ty+8);c.fill();}
  c.imageSmoothingEnabled=false;if(flip){c.save();c.translate(x,0);c.scale(-1,1);c.drawImage(src,f*48,k.row*64,48,64,-48,y-126,96,128);c.restore();}else c.drawImage(src,f*48,k.row*64,48,64,x-48,y-126,96,128);};
 /* one newspaper, folded, 30 x 24 */
 const NEWS=['#.#.###.#.#.###','###.#...#.#.#..','###.##..#.#.###','###.#...###...#','#.#.###.#.#.###'];
 const paper=(c,x,y,a)=>{c.save();c.translate(Math.round(x),Math.round(y));if(a)c.rotate(a);R(c,-15,-12,30,24,INK);R(c,-14,-11,28,22,'#fdfaf0');R(c,-14,9,28,2,'#cfc6b2');c.fillStyle=INK;NEWS.forEach((r,j)=>{for(let i=0;i<15;i++)if(r[i]==='#')c.fillRect(-11.5+i*1.5,-9+j*1.5,1.5,1.5);});R(c,-11,1,9,7,'#9aa0a4');R(c,-10,3,4,4,'#5f5f66');for(let i=0;i<3;i++)R(c,1,1+i*3,10-i*2,1.4,'#8f8375');c.restore();};
 const ruler=(c,x,y)=>{R(c,x,y-12,2,24,'#a07a44');for(let i=0;i<5;i++)R(c,x+2,y-12+i*6,i%2?2:3,1,'#a07a44');};
 const ICON={small:(c,x,y)=>{ruler(c,x,y);man(c,x+12,y+12,14);},tall:(c,x,y)=>{ruler(c,x,y);man(c,x+12,y+12,24);},
  cap:(c,x,y)=>{R(c,x+1,y-5,15,8,INK);R(c,x+4,y-7,9,3,INK);R(c,x+2,y-4,13,6,'#b0803c');R(c,x+5,y-6,7,3,'#d3a25a');R(c,x,y+3,13,3,INK);R(c,x+1,y+3,11,2,'#8a5a26');},
  bag:(c,x,y)=>{R(c,x+2,y-10,2,9,'#8a5a26');R(c,x+13,y-10,2,9,'#8a5a26');R(c,x+3,y-10,11,2,'#8a5a26');R(c,x,y-4,17,13,INK);R(c,x+1,y-3,15,11,'#c98a4a');R(c,x+1,y-3,15,5,'#dca565');R(c,x+7,y,3,4,GOLD);},
  steps:(c,x,y)=>{for(let i=0;i<3;i++){R(c,x+i*5,y+4-i*6,17-i*5,6,INK);R(c,x+1+i*5,y+5-i*6,15-i*5,4,i%2?'#dcd7cb':'#bcb9b4');R(c,x+1+i*5,y+5-i*6,15-i*5,1,'#fff');}}};
 const man=(c,x,y,h)=>{const l=Math.round(h*0.3),b=h-l-6;R(c,x-3,y-h,7,7,INK);R(c,x-2,y-h+2,5,4,'#ecb688');R(c,x-5,y-h+6,11,b,INK);R(c,x-4,y-h+7,9,b-2,TEAL);R(c,x-4,y-l,4,l,INK);R(c,x+1,y-l,4,l,INK);};
 const PIG=[['..##.....','.#gw#....','.#ggg###.','..#gsssg#','..#ggsg#.','...####..','...r.r...'],['.........','..##.....','.#ggg###.','.#gsssgg#','#ggsssg#.','.w####...','...r.r...'],['.#...#...','.##.##...','..#s#s#..','.#gggggg#','#ww###g#.','.##...#..']],PC={'#':'#2a2b36',g:'#8c98a4',w:'#e8c27a',s:'#c3ccd4',r:'#ce6a4a'};
 g.pigeon=function(c,b){let x=b.x,y=this.y0+(b.back?331:374),f=b.t>0.9&&b.t<1.2?1:0;if(b.up){const u=b.up;if(u>1.4)return;x+=b.d*u*170;y-=u*u*90+u*60;f=Math.floor(u*14)%2?2:0;}c.save();c.translate(Math.round(x),Math.round(y));if(b.d>0)c.scale(-1,1);if(!b.up){c.globalAlpha=0.25;R(c,-8,-1,18,2,'#1a1410');c.globalAlpha=1;}spr(c,PIG[f],-9,-14,2,PC);c.restore();};
 /* a word cut out of a newspaper: a torn lower edge, a printed line on top */
 g.tile=function(c,o,t){const on=this.sel[o.k]===o.a,sh=this.shake,bad=sh&&on&&(o.k==='v'&&sh.v||o.k==='p'&&sh.p),lit=this.lit(o),x=Math.round(o.x+(bad?Math.sin(sh.t*50)*3:0)),y=Math.round(o.y+(o.d>0?2:on?-2:0)),w=o.w,h=o.h;
  if(lit){c.globalAlpha=0.55+0.35*Math.sin(t*7);step(c,x-4,y-4,w+8,h+8,GOLD);c.globalAlpha=1;}
  c.globalAlpha=0.35;R(c,x+2,y+4,w-2,h,'#06120e');c.globalAlpha=1;const e=bad?'#8c1f1a':on?'#7a4a06':INK,f=bad?'#ffd0c4':on?'#ffdf72':'#fbf4e0';
  R(c,x,y,w,h-2,e);for(let i=0;i<w;i+=6)R(c,x+i,y+h-3,Math.min(4,w-i),3,e);R(c,x+1.5,y+1.5,w-3,h-5,f);for(let i=1.5;i<w-5;i+=6)R(c,x+i,y+h-4,3,2,f);R(c,x+5,y+4,w-10,1.2,bad?'#e09a8a':on?'#d99a1c':'#cbbf9f');
  let tx=x+w/2;if(o.ic&&ICON[o.a]){const tw=textW(c,o.s,this.tz);ICON[o.a](c,Math.round(x+(w-tw-24)/2),Math.round(y+h/2));tx=x+(w-tw-24)/2+24+tw/2;}text(c,o.s,tx,y+h/2+1,this.tz,INK,'center');};
 g.bubble=function(c,rt){const k=this.talk;if(!k||this.ph==='tram')return;const show=!k.q&&!this.asked||this.shown()||k.s===SAY.sorry||k.s===SAY.none,ls=show?wrap(c,k.s,136):[],w=Math.max(46,ls.reduce((m,s)=>Math.max(m,textW(c,s,14)),0)+34),h=show?9+ls.length*17:27,x=Math.round(Math.max(5,Math.min(76-w/2,168-w))),b=this.T-116,y=Math.max(39+rt.vw.top,b-h);
  rt.bubbles[show?'text':'listen']=(rt.bubbles[show?'text':'listen']|0)+1;panel(c,x,y,w,h,'#ffffff');for(let i=0;i<6;i++){R(c,70+i,y+h-1.5+i,12-2*i,1.2,INK);if(i<5)R(c,71.4+i,y+h-2+i,9.2-2*i,1.2,'#fff');}ls.forEach((s,i)=>text(c,s,x+10,y+13+i*17,14));P.speaker(c,x+(show?w-20:18),y+8,rt.speaking>0,rt.t);};
 /* between two children: the photos of the ones she has found, pinned on the counter, and an empty place for each one to come */
 g.photos=function(c,t){const rt=this.rt,n=Math.max(this.album.length,rt.plan().n||3),top=this.T+13,h=Math.min(this.big?92:78,this.fl-top-4),z=this.big?3:2,w=Math.round(h*0.94),gap=16,x0=320-(n*w+(n-1)*gap)/2,im=pic(JW+'kids.png'),y=top+Math.round((this.fl-top-4-h)/2);
  for(let i=0;i<n;i++){const a=this.album[i],b=a&&a.t<0.4?Math.sin(a.t/0.4*Math.PI)*6:0,x=Math.round(x0+i*(w+gap)),yy=Math.round(y-b);R(c,x+2,yy+4,w,h,'#0c1f18');R(c,x,yy,w,h,INK);R(c,x+1,yy+1,w-2,h-2,'#fbf4e0');R(c,x+5,yy+5,w-10,h-14,INK);R(c,x+6,yy+6,w-12,h-16,a?'#b9d0da':'#d8c9a4');
   if(a&&im){const sw=Math.floor((w-12)/z),sh=Math.floor((h-16)/z);c.drawImage(a.t<0?im:im,(a.ok?11:0)*48+24-Math.floor(sw/2),a.row*64+(a.small?17:4),sw,sh,x+6+Math.floor((w-12-sw*z)/2),yy+6+(h-16-sh*z),sw*z,sh*z);if(a.ok){step(c,x+w-15,yy-5,18,18,INK);step(c,x+w-14,yy-4,16,16,'#2f9e68');P.tick(c,x+w-11,yy+0.5,1.5);}}
   else text(c,'?',x+w/2,yy+h/2-3,this.big?48:38,i===this.album.length&&Math.sin(t*5)>0?RED:'#a68f5c','center','J');}};
 g.draw=function(c,t){const rt=this.rt,v=rt.vw,T=this.T,y0=this.y0,l=-v.l,W=Math.ceil(v.W)+1,turn=rt.turn,vi=pic(JW+'view.png'),st=pic(JW+'stand.png');c.imageSmoothingEnabled=false;
  R(c,l,0,W,Math.ceil(v.H),'#a9c6d6');if(vi){if(y0>0)c.drawImage(vi,0,0,640,1,l,0,W,y0+1);if(v.l>0){c.save();c.scale(-1,1);c.drawImage(vi,0,y0);c.restore();}if(v.W-v.l>640){c.save();c.translate(1280,0);c.scale(-1,1);c.drawImage(vi,0,y0);c.restore();}c.drawImage(vi,0,y0);}
  /* the station clock: near noon, a little later with every child */
  {const x=395,y=y0+156,m=(48+this.turns*4)*Math.PI/30,h=(11.8+this.turns*0.07)*Math.PI/6;for(let k=0;k<17;k++)R(c,x+Math.sin(m)*k-1,y-Math.cos(m)*k-1,2,2,INK);for(let k=0;k<11;k++)R(c,x+Math.sin(h)*k-1.5,y-Math.cos(h)*k-1.5,3,3,INK);R(c,x-2,y-2,4,4,RED);}
    const ks=this.kids.slice().sort((a,b)=>a.y-b.y||(b.in?0:1)-(a.in?0:1)||a.x-b.x),two=q=>{for(const k of ks)if(!k.on&&!!k.steps===q)this.kid(c,k,t);};
  for(const b of this.birds)if(b.back&&!b.up)this.pigeon(c,b);two(true);for(const b of this.birds)if(!b.back&&!b.up)this.pigeon(c,b);two(false);for(const b of this.birds)if(b.up)this.pigeon(c,b);
  /* the tram */
  const Tr=this.tram,tr=pic(A+'june-prop-tram.png');if(Tr){const x=Math.round(Tr.x),y=T+8-312+Math.round(Math.sin(t*30));if(this.ride&&this.ride.on){R(c,x+440,T-52,38,6,INK);R(c,x+441,T-51,36,3,'#8a5a30');}if(tr){c.globalAlpha=0.3;R(c,x+10,T-6,450,8,'#120c08');c.globalAlpha=1;c.drawImage(tr,x,y,472,312);}if(this.ride&&this.ride.on)this.kid(c,this.ride,t);}
  /* the newsstand: the wall, Mr Ding, the counter with one newspaper for every question */
  if(st){if(v.l>0)c.drawImage(st,0,0,20,404,l,y0,v.l+1,404);c.drawImage(st,0,0,156,404,0,y0,156,404);}
  const talking=this.talk&&rt.talkT>0&&!this.herQ;S.host(c,DING,75,T+72-L.hopY(talking?this.nod:0),3,{talk:talking,t});
  c.globalAlpha=0.35;R(c,l,T-3,W,3,'#0c0a08');c.globalAlpha=1;if(st){for(let x=-640;x<v.W;x+=640)if(x+640>l)c.drawImage(st,0,408,640,150,x,T,640,150);}
  for(let i=0;i<this.papers;i++)paper(c,24+i*(this.papers0>4?25:29),T-9+(i%2),0);
  /* the time that is left: the tram on its way along the edge of the counter */
  if(turn&&turn.clock&&!turn.done){const lf=S.left(rt),x0=170,w=452,x=x0+w*lf;R(c,x0-2,T+3,w+4,6,INK);R(c,x0-1,T+4,w+2,4,'#4a2418');R(c,x0-1,T+4,w*lf,4,lf>0.5?'#67bb92':lf>0.25?GOLD:Math.sin(t*14)>0?'#ff6a55':'#ce2e32');R(c,x-9,T-4,20,13,INK);R(c,x-8,T-3,18,4,'#f3ecd8');R(c,x-8,T+1,18,6,'#2e6b45');for(let i=0;i<3;i++)R(c,x-6+i*6,T-2,3,3,'#48617a');R(c,x-6,T+8,3,2,INK);R(c,x+4,T+8,3,2,INK);}
  /* on the counter: the words, or his answer and what to do now */
  const ph=this.ph,cy=(T+12+this.fl)/2;
  if(/^(ask|build|sorry)$/.test(ph)&&turn){if(this.hx)text(c,this.hx.s,this.hx.x,this.hx.y,this.tz+2,'#fff4dc','center');for(const o of this.tiles)this.tile(c,o,t);}
  else if(/^(go|pick|ask1)$/.test(ph)||this.asked&&!this.asked.open&&/^(talk|off)$/.test(ph)){const a=this.asked,big=this.big?6:0,bright=ph==='go'||ph==='pick';
   if(a&&!a.open&&ph!=='ask1'){const z=this.fz+2,qw=textW(c,a.q,z),sh=this.shown(),aw=sh?textW(c,a.a,z):30,x=320-(qw+aw+44)/2,y=cy-19-big;step(c,x-14,y-16,qw+aw+72,33,INK);step(c,x-13,y-15,qw+aw+70,31,'#fbf4e0');text(c,a.q,x,y+1,z,'#6b5a45');if(sh)text(c,a.a,x+qw+18,y+1,z,/^Yes/.test(a.a)?'#1f6b4c':'#b0282e');P.speaker(c,x+qw+(sh?aw+28:22),y-5,rt.speaking>0,rt.t);}
   if(bright){const s=ph==='go'?(a&&a.open?'Boy or girl? Who can go? Tap one!':'Who can go? Tap one!'):this.pron==='she'?'Which girl is it? Tap her!':'Which boy is it? Tap him!',z=this.fz+1,w=textW(c,s,z)+34,y=a&&!a.open?cy+4+big:cy-17;panel(c,320-w/2,y,w,33,GOLD,{foot:'#d99a1c',lip:'#fff0b8'});text(c,s,320,y+15,z,INK,'center');}}
  else if(turn&&!turn.demo&&!/^(build|sorry)$/.test(ph))this.photos(c,t);
  for(const f of this.fly){const e=f.t,x=24+this.papers*26+(360-24-this.papers*26)*e,y=T-9+(this.fl-T+30)*e-Math.sin(e*3.14)*70;paper(c,x,y,e*6.28);}
  if(this.herQ){rt.bubbles.text=(rt.bubbles.text|0)+1;const z=this.fz+3,w=textW(c,this.herQ,z)+40,x=400-w/2,y=cy-18;panel(c,x,y,w,36,'#fff');text(c,this.herQ,x+12,y+16,z);P.speaker(c,x+w-20,y+12,rt.speaking>0,rt.t);for(let i=0;i<7;i++){R(c,394+i,y+34+i,14-2*i,1.2,INK);if(i<6)R(c,395.4+i,y+33.4+i,11.2-2*i,1.2,'#fff');}}
  this.bubble(c,rt);S.toastDraw(c,this,395,T-19);this.fin.draw(c);};
 /* what the count in the top bar counts: children found */
 g.countPic=(c,x,y)=>{const im=pic(JW+'kids.png');if(im)c.drawImage(im,12,18,24,24,x-3,y-2,24,24);};
 /* every line this game can say, for the voice builder (tools/minigame-lines.js) */
 g.allLines=function(){const out=[],add=(v,s)=>out.push([v,s]);['he','she'].forEach(p=>{(p==='he'?ENDS[2]:ENDS.she).forEach(e=>add(HER,Q(ASK[e].v,p,e)));['small','bag'].forEach(e=>[true,false].forEach(y=>add(DING,answer(e,p,y))));['last','yes','no','show'].forEach(k=>add(DING,SAY[k][p]));add(DING,SAY[p]);});
  SAY.ask.forEach(s=>add(DING,s));['rule','six','sorry','none','gone','end'].forEach(k=>add(DING,SAY[k]));return out;};
 g._test={KIDS,ASK,needs,split};
 return g;
});
})();
