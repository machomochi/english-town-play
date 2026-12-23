/* EnglishTown mini-game: Picnic Basket (April, the lawn by Qujiang Pool on the festival day, with Auntie Yu, the kite woman). Moved to
   Chang'an on 23 December 2026 (pictures: tools/april_people.py, april_rooms.py, april_things.py).
   A long low table on the grass. The household and its guests sit on the far side; the maid stands on the near side with the open basket,
   and only things to eat and drink in front of her. Someone says how somebody feels: "She is cold." She puts a finger on something that
   helps (hot tea) and flicks it up the table: it slides over the wood, stops, and the one it stops in front of eats or drinks it.
   Lady Wei is one of the guests. She never says that she is hungry or cold: the others say it, and she says "I'm fine, really."
   Only food and drinks, on purpose (Daniel, 22 December: "logically it doesn't make sense. am i giving hat to eat? scarf to eat?").
   The English says WHO and WHAT:
     - who: "I'm" is the one who speaks. "He is", "She is" is the only other man or woman at the table (forms() below makes sure there
       is just one). "My wife is", "My husband is": the one on the same cloth. A silk cloth is one group: "We are" is everybody on
       the cloth of the speaker, "They are" is everybody on the other cloth, and each of them gets one.
     - what: hungry = something to eat, thirsty = a drink, cold = something hot (tea, soup, noodles), too hot = ice with plums or a
       cold drink, "something warm to drink", "something cool to drink". Every right thing on the table is accepted (FITS); things
       people could argue about are never on the table (GREY).
     - it can be seen too, while she learns it: a small thought over the head (eat, drink, cold, hot), and they shiver or sweat. In the
       example, the first half of level 1 and the start of level 2; after that only after a mistake or as the hint (feels() below).
   The flick: the thing lands along the line of her finger, further when she pushes further; a dotted line and a ring show where, and
   the cloth in front of a person catches it. Too short or over the edge is a slip of the hand (time and the coin, never a heart).
   The wrong thing or the wrong person is the English mistake, and it slides back to her: "Thanks, but I'm thirsty.", "Brr! That's too
   cold for me!", or from the wrong person "No, thanks. I'm not hungry."
   Levels: 1 written, three people, I, he, she; 2 written in the first half, four people on two cloths, we, they, wife, husband;
   3 by ear, two needs in one go ("He is hungry. And she is thirsty."), and more people sit down: three, then four, then five.
   Keys: the arrows choose a thing, E picks it, the arrows choose a person, E slides it there.
   Words: by id through S.take; the foods and drinks are word cards she knows and are only things to send.
   Pictures: Qujiang Pool, the floorboards of bg-bakery as the table top, people in Tang dress, the basket.
   Needs minigames.js, parts.js and stage.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic,rnd}=L,{R,step,text,plate,INK,GOLD}=P;

/* ---------------- who, what, and what they say ---------------- */
const C='assets/april/',A='assets/world/',LAWN=C+'bg-qujiang.png',BOARDS=A+'bg-bakery.png',BASKET=A+'basket.png';
/* says: the kinds of sentence this person can say (and has a voice for); and: what they can add after a first sentence */
const MAN=['i','he','she','warm','cool'];
const WHO={
 kiteyu:{fig:'fig-kiteyu',g:'w',says:['i','he','she','we','they','warm','cool'],and:['he','she']},
 generalli:{fig:'fig-generalli',g:'m',says:MAN,and:[]},
 liu:{fig:'fig-liu',g:'m',says:MAN,and:[]},
 guo:{fig:'fig-guo',g:'m',says:MAN,and:[]},
 ladywei:{fig:'fig-ladywei',g:'w',says:[],and:[]},
 gatelau:{fig:'fig-dad',g:'m',mate:'sis1',says:['i','he','we','they','wife','warm','cool'],and:['i']},
 sis1:{fig:'fig-mom',g:'w',mate:'gatelau',says:['i','she','we','they','husband','warm','cool'],and:[]}};
const FINE="I'm fine, really.";
const FEEL=['hungry','thirsty','cold','hot'],PRE={i:"I'm",he:'He is',she:'She is',we:'We are',they:'They are',wife:'My wife is',husband:'My husband is'};
/* people are too hot, not hot */
const SAY=n=>n==='hot'?'too hot':n;
const line=(f,n)=>f==='warm'||f==='cool'?'I want something '+f+' to drink.':PRE[f]+' '+SAY(n)+'.',and=(f,n)=>'And '+(f==='i'?"I'm":PRE[f].toLowerCase())+' '+SAY(n)+'.';
const BUT=n=>"Thanks, but I'm "+SAY(n)+'.',BRR="Brr! That's too cold for me!",OUCH="Oh! That's too hot for me!",NOT=n=>"No, thanks. I'm not "+n+'.',THANKS='Thank you!',NEVER="Never mind, dear. Let me help.",END="Look at that. Everybody's happy!";
/* the things in the basket, all to eat or drink: what each one is mostly for */
const FOR={};const put=(n,s)=>s.split(' ').forEach(k=>{FOR[k]=n;});
put('hungry','bread dumpling bun pear peach apple cake chicken');put('thirsty','water juice');put('cold','tea soup noodles');put('hot','ice');
const is=(s)=>{const o={};s.split(' ').forEach(k=>{o[k]=1;});return o;},of=n=>Object.keys(FOR).filter(k=>FOR[k]===n).join(' ');
const FITS={hungry:is(of('hungry')+' soup noodles'),thirsty:is('water juice tea'),cold:is(of('cold')),hot:is('ice water juice'),warm:is('tea'),cool:is('water juice')};
const GREY={hungry:is('ice'),thirsty:is('soup noodles ice pear peach'),cold:is('bun chicken dumpling'),hot:is('apple pear peach'),warm:is('soup noodles'),cool:is('ice')};
/* the pictures: what Chang'an ate, drawn for April; the rest are the word cards */
const OWN={bread:1,juice:1,water:1,ice:1,cake:1,rice:0,thirsty:1,cold:1,sun:1},PIC=k=>OWN[k]?C+'thing-'+k+'.png':S.card(k);
const DRINK=k=>!!FITS.thirsty[k],FOOD=k=>!DRINK(k),COLD=FITS.hot,HOT=FITS.cold;
/* the small thought over a head, and the steam that the pictures of tea and noodles don't have */
const MIND={hungry:'rice',thirsty:'thirsty',cold:'cold',hot:'sun',warm:'thirsty',cool:'thirsty'},AIR={cold:['#a9d3f3','#86b9e2'],hot:['#ffe6b5','#f7cf8c']},STEAM={tea:[8,-14],noodles:[-6,-16]};
/* who sits down, level by level: [the cloths, from the left], and when the next lot comes */
const men=()=>pick(['generalli','liu','guo']);
const PARTY={
 1:[()=>[shuffle(['kiteyu','ladywei',men()])],()=>[shuffle(['kiteyu','generalli',pick(['liu','guo'])])]],
 2:[()=>shuffle([shuffle(['gatelau','sis1']),shuffle(['kiteyu',men()])]),()=>shuffle([shuffle(['gatelau','sis1']),shuffle(['kiteyu',pick(['ladywei','generalli'])])])],
 3:[()=>[shuffle(['kiteyu','ladywei',men()])],()=>shuffle([shuffle(['gatelau','sis1']),shuffle(['kiteyu',men()])]),
   ()=>shuffle([shuffle(['gatelau','sis1']),shuffle(Math.random()<0.5?['kiteyu','ladywei',men()]:['kiteyu','generalli',pick(['liu','guo'])])])]};
const CLOTH=[['#f6e7c4','#efdbb0','#b8362c','#e2b04a'],['#dcebe0','#cbdfd4','#2f6f6a','#e2b04a']]; /* silk: the cloth, its weave, the border, the gold line */

MiniGames.titles.picnic='Picnic Basket';
MiniGames.register('picnic',function(){
 const g={rulebook:true,controls:'tap',outro:true,view:{minH:288},voice:'kiteyu',capX:376,clock:[0,22,23,23],cfg:{warm:2,rush:8},minWords:6,maxWords:12,title:'PICNIC BASKET',
  card:{face:C+'face-kiteyu.png',host:'Auntie Yu',goal:'Who is hungry? Who is cold? Slide them something to eat or drink.'}};
 g.makeWords=function(list,ctx,opts){
  const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1)),want=FEEL.concat(['he','she'],lv>1?['we','they','wife','husband','warm','cool']:[]);
  this.cfg={warm:2,rush:[0,8,8,8][lv]};const T=is(want.join(' '));return S.take(list,ctx,{only:w=>!!T[w.id],n:want.length,month:4});};
 g.init=function(rt){
  this.rt=rt;this.fin=new S.Finger(this);S.preload([LAWN,BOARDS,BASKET].concat(Object.keys(WHO).map(k=>C+WHO[k].fig+'.png'),Object.keys(FOR).concat('rice','thirsty','cold','sun').map(PIC)));
  /* level 2 has something new to see (the two cloths): its first round shows the example again */
  const gs=rt.gsave;if(this.level>1&&gs&&!gs['l'+this.level]&&rt.round===1&&rt.opts.watch!==false){gs['l'+this.level]=1;if(!rt.dir.q[0].demo)rt.dir.q.unshift({word:rt.words[0],phase:'show',pic:true,text:true,demo:true});}
  this.cast=[];this.gone=[];this.things=[];this.fall=[];this.usedF={};this.usedN={};this.usedW={};this.stage=-1;this.q=null;this.ph='gap';this.w=0.3;this.held=null;this.slide=null;this.sel=null;this.say=null;this.help=0;this.act=0;this.last=null;this.bk=0;
  this.onView(rt.vw);this.party(0,true);this.fill([],true);};

 /* ================= the place ================= */
 /* a screen 290 high: people to 161, the table under them; a tablet is 480 high and has more of both */
 g.onView=function(v){
  const fl=this.fl=Math.round(v.H-v.bot),x=Math.max(0,fl-290);this.top=Math.round(161+x*0.5);this.head=Math.round(69+x*0.1);this.row=this.top+Math.round(23+x*0.07);this.clothH=Math.round((this.row-this.top)*1.75);
  this.z=Math.min(1.35,1+x/540);this.near=Math.round(fl-35*this.z);this.key='';if(this.fin)this.fin.stop();this.held=null;this.place(true);this.spots();};
 /* the table gets narrower towards the far side */
 g.sc=function(y){return 0.74+0.26*(y-this.top)/(this.fl-this.top);};
 g.wx=function(X,y){return 320+X*this.sc(y);};
 g.place=function(now){
  const n=this.cast.length,G=this.groups||[];if(!n)return;const gap=G.length>1?40:0,s=[0,0,220,172,132,106][n],w=(n-1)*s+gap*(G.length-1);let x=320-w/2,i=0;this.pitch=s;
  this.k=Math.min((this.top-this.head)/258,[0,0,1,0.72,0.62,0.52][n]);
  G.forEach((ids,gi)=>{ids.forEach(()=>{const p=this.cast[i++];p.tx=x;p.grp=gi;if(now)p.x=x;x+=s;});x+=gap;});};
 g.party=function(k,now){
  this.stage=k;const ids=PARTY[this.level][k]();this.groups=ids;const flat=[].concat(...ids),old=this.cast;
  old.forEach(p=>{if(flat.indexOf(p.id)<0){p.tx=p.x<320?-90-this.rt.vw.l:730+this.rt.vw.r;p.got=null;this.gone.push(p);}});
  this.cast=flat.map((id,i)=>old.find(p=>p.id===id)||{id,w:WHO[id],x:now?320:i<flat.length/2?-90-this.rt.vw.l:730+this.rt.vw.r,hop:0,got:null});this.place(now);this.key='';};
 g.spots=function(){const n=this.things.length||5,x0=150,x1=602,s=Math.min(98,(x1-x0)/Math.max(1,n-1)),m=(x0+x1)/2;this.things.forEach((t,i)=>{t.hx=m+(i-(n-1)/2)*s;t.hy=this.near;if(!t.fly){t.x=t.hx;t.y=t.hy;}});};
 g.hand=function(p){return {x:this.wx((p.tx-320)/this.sc(this.top),this.row),y:this.row};};

 /* ================= a question ================= */
 /* every sentence that means exactly one set of people at this table: [{s: who speaks, f: which kind, to: [who gets one]}] */
 g.forms=function(groups){
  const all=[].concat(...groups),out=[];for(const s of all){const w=WHO[s],mine=groups.find(q=>q.indexOf(s)>=0),rest=all.filter(p=>p!==s),one=x=>{const r=rest.filter(p=>WHO[p].g===x);return r.length===1?r:null;};
   for(const f of new Set(w.says.concat(w.and.map(a=>'+'+a)))){const b=f.replace('+',''),to=b==='i'||b==='warm'||b==='cool'?[s]:b==='he'?one('m'):b==='she'?one('w'):b==='wife'||b==='husband'?(mine.indexOf(w.mate)>=0?[w.mate]:null)
     :groups.length<2?null:b==='we'?mine.slice():[].concat(...groups.filter(q=>q!==mine));
    if(to)out.push({s,f:b,to,and:f[0]==='+'});}}
  return out;};
 g.fits=(need,k)=>!!FITS[need][k];
 g.word=function(id){return this.rt.words.find(w=>w.id===id)||null;};
 g.ask=function(){
  const rt=this.rt,d=rt.dir,lv=this.level;if(!d.q.length&&d.finale){rt.nextTurn();this.finish();return;}
  const top=d.q[0],demo=!!(top&&top.demo),n=PARTY[lv].length,st=demo?this.stage:Math.min(n-1,Math.floor(rt.progress()*n*1.05));
  if(st!==this.stage){this.party(st);this.ph='move';this.w=0.35;return;}
  if(demo&&lv===2&&this.groups.length<2){this.party(0);}
  const want=top?top.word.id:Object.keys(d.miss)[0]||pick(rt.words).id,F=this.forms(this.groups),rank=o=>(this.usedF[o.f]||0)+(this.last&&this.last===o.s?0.7:0)+(o.f==='i'?0.9:0)+(o.f==='warm'||o.f==='cool'?0.8:0)+Math.random()*0.8;
  const best=l=>l.map(o=>[rank(o),o]).sort((a,b)=>a[0]-b[0]).map(q=>q[1])[0],need=no=>FEEL.filter(f=>f!==no).map(f=>[(this.usedN[f]||0)+Math.random()*0.9,f]).sort((a,b)=>a[0]-b[0])[0][1];
  let ps=[],base=F.filter(o=>!o.and);
  /* two needs in one go (level 3) */
  const two=[];if(lv===3)for(const a of base)for(const b of F)if(b.and&&b.s===a.s&&'warmcoolwethey'.indexOf(a.f)<0&&a.to[0]!==b.to[0])two.push([a,b]);
  const wantF=FEEL.indexOf(want)<0?want:null,hit=wantF?base.filter(o=>o.f===wantF):[];
  const useTwo=two.length&&(demo||!hit.length&&(top&&top.phase!=='warm')&&Math.random()<(this.stage===0?0.85:0.4)||hit.length&&two.some(t=>t[0].f===wantF||t[1].f===wantF)&&Math.random()<0.7);
  if(useTwo){const ok=wantF?two.filter(t=>t[0].f===wantF||t[1].f===wantF):two,t=pick(ok.length?ok:two);ps=t;}
  else{const o=demo?best(base.filter(q=>q.f===(lv===1?'she':'we')))||best(base):hit.length?best(hit):best(base.filter(q=>!(FEEL.indexOf(want)>=0&&(q.f==='warm'||q.f==='cool'))));ps=[o];}
  let first=FEEL.indexOf(want)>=0?want:null;const needs=[];
  ps.forEach((o,i)=>{const k=o.f==='warm'||o.f==='cool'?o.f:first&&i===0?first:need(needs[0]);needs.push(k);this.usedN[k]=(this.usedN[k]||0)+1;this.usedF[o.f]=(this.usedF[o.f]||0)+1;});
  const w=this.word(want)&&(needs.indexOf(want)>=0||ps.some(o=>o.f===want))?this.word(want):this.word(needs[0])||this.word(ps[0].f)||rt.words[0];
  if(top)top.word=w;else{d.finale=true;d.q.push({word:w,phase:'finale',pic:false,text:false,special:true});}
  const t=rt.nextTurn();if(!t)return;
  while(d.met.length>10){const i=d.met.findIndex(m=>!d.miss[m.id]&&m!==t.word);if(i<0)break;d.met.splice(i,1);}
  this.cast.forEach(p=>{p.got=null;});this.last=ps[0].s;const who=id=>this.cast.find(p=>p.id===id),todo=[];ps.forEach((o,i)=>o.to.forEach(id=>todo.push({p:who(id),need:needs[i],f:o.f,done:false})));
  this.q={by:who(ps[0].s),todo,lines:ps.map((o,i)=>i?and(o.f,needs[i]):line(o.f,needs[i])),parts:ps.map(o=>o.to.length)};this.say=null;this.help=0;this.tries=0;this.act=0;this.sel=null;this.ph='live';S.moreTime(t,1+0.35*(todo.length-1));
  this.fill(todo.map(e=>e.need));this.speak(true);};
 g.speak=function(first){const q=this.q,t=this.rt.turn;if(!q)return;q.by.hop=0.3;const slow=t&&t.slow||this.rt.dir.slow,
   /* the first time, from level 2 on: Lady Wei says that she is fine, and everybody knows better */
   fine=first&&this.level>1&&!t.demo&&q.todo.length===1&&q.todo[0].p.id==='ladywei'&&(this.fineN=(this.fineN||0)+1)<4;
  this.fine=fine?0.9+q.lines.join(' ').length*0.075:0;S.speak(this.rt,q.lines.map(s=>[q.by.id,s]).concat(fine?[['ladywei',FINE]]:[]),slow);};
 g.live=function(){const t=this.rt.turn;return this.ph==='live'&&!!t&&!t.done&&!this.rt.ending;};
 g.open=function(){return this.q?this.q.todo.filter(e=>!e.done):[];};
 g.onHear=function(){if(this.live())this.speak();};
 g.onHint=function(){if(!this.live()||this.rt.turn.hint)return;this.rt.hint();this.help=4;this.speak();};

 /* what lies in front of her: enough right things, and others that could be meant; what is still good stays where it is */
 g.fill=function(needs,now){
  const n=[0,5,6,7][this.level],list=[],uniq=[...new Set(needs)],bad=k=>uniq.some(u=>FITS[u][k]||GREY[u][k]),add=k=>{if(k&&list.length<n&&list.indexOf(k)<0)list.push(k);},here=this.things.map(t=>t.k);
  const some=(l,m)=>shuffle(l).map(k=>[(here.indexOf(k)>=0?0:0.5)+Math.random()*0.8+(this.usedW[k]||0)*0.12,k]).sort((a,b)=>a[0]-b[0]).slice(0,m).map(q=>q[1]);
  uniq.forEach(u=>{const l=Object.keys(FITS[u]).filter(k=>!uniq.some(o=>GREY[o][k])),m=needs.filter(x=>x===u).length;some(l,Math.min(l.length,m+(uniq.length>1&&m<2?(this.level>2?1:0):1))).forEach(add);});
  /* one of each other kind first, then more */
  const kinds=shuffle(FEEL),rest=kinds.map(f=>some(Object.keys(FOR).filter(k=>FOR[k]===f&&!bad(k)),4));for(let i=0;i<4;i++)rest.forEach(r=>add(r[i]));
  /* not enough others: more right ones */
  uniq.forEach(u=>some(Object.keys(FITS[u]).filter(k=>!uniq.some(o=>GREY[o][k])),9).forEach(add));
  const keep=this.things.filter(t=>!t.away&&list.indexOf(t.k)>=0),/* one she gave away comes out of the basket again */fresh=shuffle(list.filter(k=>!keep.some(t=>t.k===k)));let late=0;
  if(now||this.things.length!==n){this.things=shuffle(list).map(k=>({k,x:0,y:0,fly:null}));this.spots();return;}
  this.things.forEach(t=>{if(keep.indexOf(t)>=0)return;const k=fresh.pop();if(!k)return;/* back into the basket, another one comes out */if(!t.away){this.fall.push({k:t.k,x:t.x,y:t.y,tx:58,ty:this.fl-this.bh()+14,t:0,d:0.32,home:1});}t.k=k;t.away=false;t.x=58;t.y=this.fl-this.bh()+14;t.fly={x:t.x,y:t.y,t:-0.22-late*0.09,d:0.36,up:46};late++;});
  this.spots();};
 g.bh=function(){return Math.round(74*this.z);};

 /* ================= the flick ================= */
 /* where a push of (dx, dy) sends this thing: {kind: 'hit' | 'short' | 'over', x, y, p} */
 g.aim=function(t,dx,dy){
  const len=Math.hypot(dx,dy);if(len<9||dy>-4)return null;const y0=t.hy,D=y0-this.row,G=D/Math.max(42,Math.min(74,D*0.44)),x=t.hx+dx*G,y=y0+dy*G,l=6-this.rt.vw.l,r=634+this.rt.vw.r;
  if(y>this.row+D*0.2){const yy=Math.max(y,this.row);return {kind:'short',x:Math.max(l,Math.min(r,x)),y:yy};}
  const k=D/(y0-y),xc=t.hx+(x-t.hx)*Math.min(1,k),over=1/k;let p=null,bd=1e9;for(const q of this.cast){const h=this.hand(q),d=Math.abs(h.x-xc);if(d<bd){bd=d;p=q;}}
  if(p&&over<3.3&&bd<Math.min(78,this.pitch*0.52)){const h=this.hand(p);return {kind:'hit',p,x:h.x,y:h.y};}
  const e=(y0-this.top+6)/(y0-y);return {kind:'over',x:t.hx+(x-t.hx)*Math.min(1.1,e),y:this.top-6};};
 /* the push that sends it to this person (keys, self-play) */
 g.push=function(t,p){const h=this.hand(p),D=t.hy-this.row,G=D/Math.max(42,Math.min(74,D*0.44));return [(h.x-t.hx)/G*1.12,(h.y-t.hy)/G*1.12];};
 g.at=function(x,y){let b=null,bd=1e9;for(const t of this.things){if(t.fly||t.away)continue;const d=Math.abs(t.hx-x)+Math.abs(t.hy-y)*0.6;if(Math.abs(t.hx-x)<38&&y>t.hy-36&&d<bd){bd=d;b=t;}}return b;};
 g.onDown=function(x,y){if(!this.live()||this.slide)return false;const t=this.at(x,y);if(!t)return false;this.sel=null;this.held={t,sx:x,sy:y,x,y,a:null};Sound.pop();return true;};
 g.onMove=function(x,y){const h=this.held;if(!h)return;h.x=x;h.y=y;const a=this.aim(h.t,x-h.sx,y-h.sy);if(a&&a.p&&(!h.a||h.a.p!==a.p))Sound.tone(520,0.04,'triangle',0.03);h.a=a;};
 g.onUp=function(x,y,cancel){const h=this.held;this.held=null;if(!h||cancel||!this.live())return;const a=this.aim(h.t,x-h.sx,y-h.sy);if(a)this.go(h.t,a);else{h.t.nudge=0.5;S.toast(this,'Push it up the table.',1.6);}};
 g.go=function(t,a){const d=Math.hypot(a.x-t.hx,a.y-t.hy);this.sel=null;this.slide={t,a,x0:t.hx,y0:t.hy,s:0,d:(0.3+d/560)/Math.min(1.3,Math.max(0.9,this.rt.speed())),st:'go'};this.usedW[t.k]=(this.usedW[t.k]||0)+1;Sound.tone(150,0.3+d/700,'triangle',0.06,90);};
 g.stop=function(){
  const s=this.slide,t=s.t,a=s.a,rt=this.rt;s.s=0;
  if(a.kind==='short'){s.st='wait';s.d=0.45;rt.slip();Sound.place();S.toast(this,'Too soft! A bit more.',1.5);return;}
  if(a.kind==='over'){this.slide=null;rt.slip();Sound.boing();S.toast(this,'Oops! Over the edge.',1.5);this.fall.push({k:t.k,x:a.x,y:a.y-6,vx:rnd(-20,20),vy:-120,a:0,t:0,d:0.9,drop:1});this.again(t,0.6);return;}
  this.give(t,a.p);};
 /* another one of the same comes out of the basket */
 g.again=function(t,late){t.x=58;t.y=this.fl-this.bh()+14;t.fly={x:t.x,y:t.y,t:-(late||0),d:0.4,up:50};};
 g.give=function(t,p){
  const rt=this.rt,turn=rt.turn,open=this.open(),h=this.hand(p);if(!this.live()){this.slide=null;this.again(t);return;}
  const e=open.find(o=>o.p===p);
  if(e&&FITS[e.need][t.k]){e.done=true;this.slide=null;t.away=true;this.enjoy(p,t.k,h);t.x=t.hx;
   if(!turn.missed){rt.test(e.need,true);if(this.word(e.f))rt.test(e.f,true);}
   if(this.open().length){Sound.right(2);S.speak(rt,[[p.id,THANKS]]);this.say={p,s:THANKS,t:1.1};this.act=0;return;}
   rt.fxRight(p.x+this.k*96,this.top-6);if(turn.special)rt.fxHearts(p.x,this.head+20);rt.endTurn();this.say={p,s:THANKS,t:1.6};S.speak(rt,[[p.id,THANKS]]);this.ph='done';this.w=1.05/Math.max(0.8,rt.speed());return;}
  if(!e&&this.q.todo.some(o=>o.p===p&&o.done)){this.slide.st='wait';this.slide.d=0.3;rt.slip();Sound.boing();S.toast(this,'One each!',1.4);return;}
  /* the English mistake: the wrong thing, or the right thing for the wrong person */
  const who=!e&&open.some(o=>FITS[o.need][t.k]),o=e||open.find(q=>FITS[q.need][t.k])||open[0],id=who&&this.word(o.f)?o.f:o.need,w=this.word(id);rt.fxWrong(h.x,h.y-8);
  if(!turn.demo)rt.test(id,false);if(!turn.missed&&!turn.demo&&w){turn.word=w;if(!rt.dir.met.some(m=>m.id===id))rt.dir.met.push(w);}if(!turn.missed)rt.markMiss();
  this.tries++;if(this.tries>1)this.help=3;p.no=0.5;this.slide.st='wait';this.slide.d=1.15;this.slide.name=1;
  /* the right person says what is wrong with it: too cold, too hot, or not what they need; the wrong person needs nothing */
  const n=e&&e.need,s=!e?NOT(DRINK(t.k)?'thirsty':'hungry'):(n==='cold'||n==='warm')&&COLD[t.k]?BRR:(n==='hot'||n==='cool')&&HOT[t.k]?OUCH:BUT(n==='warm'||n==='cool'?'thirsty':n);this.say={p,s,t:2.1};S.speak(rt,[[p.id,s]]);};
 g.enjoy=function(p,k,h){p.got={k,x:h.x,y:h.y,t:0,bite:0};p.hop=0.35;Sound.pick();};
 g.onTimeUp=function(turn){
  const open=this.open();this.held=null;this.fin.stop();if(this.slide){this.slide.t.x=this.slide.t.hx;this.slide=null;}
  open.forEach((e,i)=>{e.done=true;const t=this.things.find(q=>!q.away&&!q.fly&&FITS[e.need][q.k]);if(t){t.away=true;this.fall.push({k:t.k,x:t.hx,y:t.hy,tx:this.hand(e.p).x,ty:this.row,t:-0.2-i*0.3,d:0.5,to:e.p});}});
  this.help=2;this.rt.endTurn(turn);this.say={p:this.cast.find(p=>p.id==='kiteyu'),s:NEVER,t:2.2};S.speak(this.rt,[['kiteyu',NEVER]]);this.ph='done';this.w=1.3;};
 g.finish=function(){if(this.ph==='over')return;this.ph='over';this.w=1.4;const f=this.cast.find(p=>p.id==='kiteyu');this.cast.forEach((p,i)=>{p.hop=0.3+i*0.05;});this.rt.fxHearts(320,this.head+40);this.say={p:f,s:END,t:5};S.speak(this.rt,[['kiteyu',END]]);P.bell();};

 /* keys: a thing first, then a person */
 g.targets=function(){if(!this.live()||this.slide)return [];const s=46;
  if(this.sel)return this.cast.map(p=>({id:'p-'+p.id,x:p.tx-this.pitch*0.4,y:this.head+10,w:this.pitch*0.8,h:this.row-this.head+8})).concat([{id:'back',x:this.sel.hx-s/2,y:this.sel.hy-s/2,w:s,h:s}]);
  return this.things.filter(t=>!t.fly&&!t.away).map(t=>({id:'t-'+t.k,x:t.hx-s/2,y:t.hy-s/2-2,w:s,h:s}));};
 g.pick=function(id){if(!this.live()||this.slide)return;if(id==='back'){this.sel=null;return;}
  if(id[0]==='t'){this.sel=this.things.find(t=>'t-'+t.k===id&&!t.fly&&!t.away)||null;const o=this.cast[0];this.rt.selId=o?'p-'+o.id:null;Sound.pop();return;}
  const p=this.cast.find(q=>'p-'+q.id===id),t=this.sel;if(p&&t){const v=this.push(t,p),a=this.aim(t,v[0],v[1])||{};this.go(t,a.p===p?a:{kind:'hit',p,x:this.hand(p).x,y:this.row});}};

 g.update=function(dt){
  const rt=this.rt;S.toastStep(this,dt);if(this.fine>0&&this.live()&&(this.fine-=dt)<=0&&!this.say){const p=this.cast.find(q=>q.id==='ladywei');if(p){p.hop=0.25;this.say={p,s:FINE,t:1.5};}}if(this.say){this.say.t-=dt;if(this.say.t<=0)this.say=null;}if(this.help>0&&!(this.live()&&this.tries>1))this.help-=dt;
  const walk=(p,sp)=>{const d=p.tx-p.x,m=Math.min(Math.abs(d),sp*dt);p.x+=Math.sign(d)*m;p.step=m>0.01?(p.step||0)+dt*9:0;};
  this.cast.forEach(p=>{walk(p,430);if(p.hop>0)p.hop-=dt;if(p.no>0)p.no-=dt;const q=p.got;if(q){q.t+=dt;const b=q.t>1.5?3:q.t>1.05?2:q.t>0.6?1:0;if(b>q.bite&&FOOD(q.k)){q.bite=b;Sound.tone(420-b*50,0.05,'square',0.02);for(let i=0;i<5;i++)rt.parts.push(new P.FX.Px(p.x+rnd(-6,6),this.top-20,rnd(-24,24),rnd(-26,0),0.25,pick(['#f0d9a8','#d9a860','#fff4dc'])));}}});
  this.gone.forEach(p=>walk(p,520));this.gone=this.gone.filter(p=>Math.abs(p.x-p.tx)>1);
  this.things.forEach(t=>{if(t.nudge>0)t.nudge-=dt;const f=t.fly;if(!f)return;f.t+=dt;const e=Math.max(0,Math.min(1,f.t/f.d));t.x=f.x+(t.hx-f.x)*e;t.y=f.y+(t.hy-f.y)*e-Math.sin(e*3.14)*f.up;if(e>=1){t.fly=null;t.x=t.hx;t.y=t.hy;Sound.place();}});
  this.fall.forEach(f=>{f.t+=dt;if(f.drop){f.vy+=520*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.a+=dt*4;}if(f.t>=f.d){f.gone=true;if(f.to)this.enjoy(f.to,f.k,{x:f.tx,y:f.ty});if(f.home)this.bk=0.15;}});this.fall=this.fall.filter(f=>!f.gone);if(this.bk>0)this.bk-=dt;
  const s=this.slide;if(s){s.s+=dt;const e=Math.min(1,s.s/s.d),t=s.t;
   if(s.st==='go'){const q=1-Math.pow(1-e,2.1);t.x=s.x0+(s.a.x-s.x0)*q;t.y=s.y0+(s.a.y-s.y0)*q;if(e>=1)this.stop();}
   else if(s.st==='wait'){if(e>=1){s.st='back';s.s=0;s.d=0.42;s.name=0;s.x1=t.x;s.y1=t.y;Sound.tone(110,0.35,'triangle',0.05,150);}}
   else{const q=1-Math.pow(1-e,2);t.x=s.x1+(t.hx-s.x1)*q;t.y=s.y1+(t.hy-s.y1)*q;if(e>=1){t.x=t.hx;t.y=t.hy;this.slide=null;this.act=0;}}}
  if(this.ph==='gap'||this.ph==='move'){this.w-=dt;if(this.w<=0&&!this.cast.some(p=>Math.abs(p.x-p.tx)>1)&&!(rt.talkT>0))this.ask();}
  else if(this.ph==='done'){if(!(rt.talkT>0)&&!this.fall.some(f=>f.to)){this.w-=dt;if(this.w<=0){this.ph='gap';this.w=0.3/Math.max(0.8,rt.speed());}}}
  else if(this.ph==='over'){if(!(rt.talkT>0)){this.w-=dt;if(this.w<=0)rt.endRound();}}
  this.auto(dt);this.fin.step(dt);};

 /* the example and the checks: the same flick she makes */
 g.auto=function(dt){
  const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||this.slide||rt.talkT>0||rt.lockT>0||this.things.some(t=>t.fly))return;
  const demo=!!rt.turn.demo;this.act+=dt;if(this.act<(demo?0.9:0.4))return;this.act=0;const e=this.open()[0];if(!e)return;
  let p=e.p,t=pick(this.things.filter(q=>!q.away&&FITS[e.need][q.k]));
  if(rt.auto&&rt.err&&!demo&&Math.random()<rt.err){const op=this.open(),no=this.cast.filter(q=>!this.q.todo.some(o=>o.p===q)),foil=this.things.filter(q=>!q.away&&!op.some(o=>FITS[o.need][q.k]));if(no.length&&(Math.random()<0.5||!foil.length))p=pick(no);else if(foil.length)t=pick(foil);}
  if(!t)return;const v=this.push(t,p);f.x=t.hx+20;f.y=t.hy+14;f.go([[t.hx,t.hy,demo?0.5:0.12],[t.hx+v[0],t.hy+v[1],demo?0.6:0.1]],null,demo?70:420);};

 /* ================= the picture ================= */
 /* the lawn and the pool: the painting moved up so that the water is behind their heads; wider screens see it mirrored */
 g.lawn=function(q){
  const im=pic(LAWN),v=this.rt.vw;if(!im)return;const dy=Math.max(0,Math.min(110,226-this.top)),l=-Math.ceil(v.l)-1,r=l+Math.ceil(v.W)+3;
  for(let i=-1;i*640<r;i++){const fx=((i%2)+2)%2===1;q.save();q.translate(i*640+(fx?640:0),-dy);q.scale(fx?-1:1,1);q.drawImage(im,0,0);q.restore();}};
 /* the table: painted boards, narrower at the far side, with a silk cloth for each group */
 g.table=function(){
  const v=this.rt.vw,im=pic(BOARDS),key=[v.W,v.H,v.l,im?1:0,this.stage,this.top,this.groups.map(q=>q.join()).join('/')].join('|');if(this._tk===key)return this._tc;this._tk=key;
  const cv=document.createElement('canvas'),W=Math.ceil(v.W)+2,H=Math.ceil(v.H)+2,c=cv.getContext('2d'),T=this.top,ox=Math.ceil(v.l);cv.width=W;cv.height=H;c.imageSmoothingEnabled=false;c.translate(ox,0);
  const edge=y=>Math.round(Math.max(304,Math.min(312,300+this.rt.vw.l))/0.74*this.sc(y));
  if(im){for(let y=T,k=0;y<H;k++){const sy=k?300:277,sh=360-sy;for(let i=-3;i<3;i++){const X=320+i*400,fx=((i%2)+2)%2===1;c.save();c.translate(X+(fx?400:0),y);c.scale(fx?-1:1,1);c.drawImage(im,10,sy,400,sh,0,0,400,sh);c.restore();}y+=sh;}}else R(c,-ox,T,W,H,'#b9763f');
  /* sun on the wood */
  c.globalCompositeOperation='screen';R(c,-ox,T,W,H,'#4a2c0c');c.globalCompositeOperation='source-over';
  /* the cloths */
  let i=0;this.groups.forEach((ids,gi)=>{const a=this.cast[i],b=this.cast[i+ids.length-1];i+=ids.length;const s0=this.sc(T),m=Math.min(62,this.pitch*0.48),xa=(a.tx-m-320)/s0,xb=(b.tx+m-320)/s0,col=CLOTH[gi===0?0:1],y0=T+3,y1=T+this.clothH,cell=(xb-xa)/Math.round((xb-xa)/13);
   c.globalAlpha=0.3;for(let y=y1;y<y1+4;y++)R(c,Math.round(this.wx(xa,y))+2,y,Math.round((xb-xa)*this.sc(y)),1,'#2a1206');c.globalAlpha=1;
   let band=0,left=0;for(let y=y0;y<y1;y++){if(left<=0){band++;left=Math.round(5+3.5*(y-y0)/(y1-y0));}left--;const n=Math.round((xb-xa)/cell),odd=band%2===0;
    for(let j=0;j<n;j++){const p=Math.round(this.wx(xa+j*cell,y)),q=Math.round(this.wx(xa+(j+1)*cell,y)),edge=j===0||j===n-1||y<y0+4||y>=y1-7,gold=j===1||j===n-2||y===y0+5||y===y1-9;R(c,p,y,q-p,1,edge?col[2]:gold&&!(j===1||j===n-2)?col[3]:col[(j+band)%2]);if(!edge&&j===1)R(c,p,y,1,1,col[3]);if(!edge&&j===n-2)R(c,q-1,y,1,1,col[3]);
     /* small flowers in the weave */if(!edge&&j%3===2&&band%3===2&&left>1&&left<5)R(c,p+Math.round((q-p)*0.35),y,Math.max(2,Math.round((q-p)*0.3)),1,left===3?col[3]:col[2]);}
    const p=Math.round(this.wx(xa,y)),q=Math.round(this.wx(xb,y));R(c,p-1,y,1,1,INK);R(c,q,y,1,1,INK);if(y===y1-1||y===y0)R(c,p-1,y,q-p+2,1,y===y0?col[2]:INK);else if(y===y1-2)R(c,p,y,q-p,1,'#ffffff');}});
  /* cut the two sides, and draw the edges */
  c.globalCompositeOperation='destination-out';for(let y=T;y<H;y++){const e=edge(y);R(c,-ox-2,y,Math.max(0,320-e+ox+2),1,'#000');R(c,320+e,y,W,1,'#000');}c.globalCompositeOperation='source-over';
  for(let y=T;y<H;y++){const e=edge(y);for(const s of [-1,1]){const x=320+s*e;R(c,s<0?x:x-1,y,1,1,INK);R(c,s<0?x+1:x-4,y,3,1,'#7a3f1f');R(c,s<0?x+4:x-5,y,1,1,'#f0b070');}}
  const e=edge(T);R(c,320-e,T,e*2,1,INK);R(c,320-e+1,T+1,e*2-2,1,'#f6c184');R(c,320-e+1,T+2,e*2-2,1,'#d98c4c');
  this._tc=cv;return cv;};
 g.thing=function(c,k,x,y,z,a,al){const im=pic(PIC(k)),s=48*z;if(!im)return;if(al!=null)c.globalAlpha=al;if(a){c.save();c.translate(x,y);c.rotate(a);S.cover(c,im,-s/2,-s/2,s,s);c.restore();}else if(z===1)c.drawImage(im,Math.round(x-24),Math.round(y-24));else S.cover(c,im,x-s/2,y-s/2,s,s);if(al!=null)c.globalAlpha=1;};
 /* does she see how they feel? while it is new, after a mistake, and as the hint */
 g.feels=function(){const t=this.rt.turn;if(!t||!this.live())return false;return !!t.demo||this.tries>0||this.help>0||this.rt.progress()<[0,0.5,0.2,0][this.level];};
 g.steam=function(c,x,y,z,t){for(let i=0;i<2;i++)for(let j=0;j<5;j++){const e=(t*0.7+i*0.45+j*0.1)%1;c.globalAlpha=0.75*(1-e);R(c,Math.round(x+(i*7-3+Math.sin(e*7+i)*1.6)*z),Math.round(y-e*12*z),2,2,'#ffffff');}c.globalAlpha=1;};
 /* a thought: a small cloud beside the head, with two dots down to it */
 g.cloud=function(need){const m=this._cl=this._cl||{},[hi,lo]=AIR[need]||['#ffffff','#dfe6ee'];if(m[hi])return m[hi];const w=50,h=42,cv=document.createElement('canvas'),c=cv.getContext('2d'),B=[[14,15,11],[27,12,11],[37,18,10],[34,27,10],[21,29,11],[12,24,9]];cv.width=w;cv.height=h;
  const inn=(x,y,m)=>B.some(b=>(x-b[0])*(x-b[0])+(y-b[1])*(y-b[1])<=(b[2]+m)*(b[2]+m));for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(inn(x,y,0))R(c,x,y,1,1,y>31?lo:hi);else if(inn(x,y,1.3))R(c,x,y,1,1,INK);}
  m[hi]=cv;return cv;};
 g.mind=function(c,p,need,t){
  const k=this.k,z=this.pitch>140?1.25:this.z>1.05?0.95:1.1,w=50*z,off=Math.max(80*k,Math.min(this.pitch/2-w/2,95*k)),side=p.x+off+w>636+this.rt.vw.r?-1:1,x=side>0?p.x+off:p.x-off-w,y=Math.round(p.y+(this.z>1.05?1:4)+Math.sin(t*2.4)*1.5),im=pic(PIC(MIND[need]));
  for(const [dx,dy,s] of [[2,40,5],[-5,47,3]]){const X=Math.round(side>0?x+dx*z+6:x+w-dx*z-6-s),Y=Math.round(y+dy*z-3);R(c,X-1,Y,s+2,s,INK);R(c,X,Y-1,s,s+2,INK);R(c,X,Y,s,s,(AIR[need]||['#ffffff'])[0]);}
  c.save();c.imageSmoothingEnabled=false;c.drawImage(this.cloud(need),Math.round(x),y,Math.round(w),Math.round(42*z));c.restore();if(im)S.cover(c,im,x+w/2-15*z,y+5*z,30*z,30*z);
  /* sweat runs down, breath freezes */
  if(need==='hot')for(let i=0;i<3;i++){const e=(t*0.8+i*0.37)%1,X=Math.round(p.x+[-52,50,-40][i]*k),Y=Math.round(p.y+(80+e*70)*k);c.globalAlpha=1-e*0.6;R(c,X-1,Y,4,4,'#2f6fa8');R(c,X,Y-1,2,5,'#2f6fa8');R(c,X,Y,2,3,'#a9e2ff');}
  if(need==='cold')for(let i=0;i<4;i++){const e=(t*0.55+i*0.25)%1,X=Math.round(p.x+(18+e*46)*k),Y=Math.round(p.y+(150-e*26+i*3)*k),s=2+Math.round(e*3);c.globalAlpha=0.85*(1-e);R(c,X,Y,s+1,s,'#eaf7ff');}
  c.globalAlpha=1;};
 g.ring=function(c,x,y,rx,col,t){const k=0.5+0.5*Math.sin(t*7);for(const [w,f] of [[6,INK],[3.5,col]]){c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.ellipse(x,y,rx+k*2,(rx+k*2)*0.4,0,0,7);c.stroke();}c.lineWidth=1;};
 g.person=function(c,p){
  const im=pic(C+p.w.fig+'.png');if(!im)return;const k=this.k,w=im.naturalWidth*k,h=im.naturalHeight*k,no=p.no>0?Math.sin(p.no*38)*2.5:p.brr?(Math.floor(performance.now()/55)%2?1:-1):0,y=this.top-Math.min(this.top-this.head+12*k,286*k)-L.hopY(p.hop)-(p.step?Math.abs(Math.sin(p.step))*4:0);p.y=y;
  S.cover(c,im,p.x-w/2+no,y,w,h);};
 /* what they were given: held in front of them, eaten bite by bite */
 g.gift=function(c,p,t){const q=p.got;if(!q)return;const e=Math.min(1,q.t/0.28),k=this.k,z=this.z;
  const s=z*0.8,x=q.x+(p.x-q.x)*e,y=q.y+(this.top-11*z-q.y)*e+(e>=1?Math.sin(t*5)*1.5:0),im=pic(PIC(q.k));if(!im)return;const d=48*s;
  if(FOOD(q.k)&&q.bite){if(q.bite>=3)return;c.save();c.beginPath();const cut=q.bite*0.3;c.rect(x-d/2,y-d/2+d*cut,d,d);c.rect(x-d/2,y-d/2,d*(0.62-cut*0.6),d);c.clip();S.cover(c,im,x-d/2,y-d/2,d,d);c.restore();return;}
  this.thing(c,q.k,x,y,s,DRINK(q.k)&&q.t>0.6&&q.t<1.6?-0.32:0);};
 g.countPic=(c,x,y)=>{const im=pic(BASKET);if(im)S.cover(c,im,x-1,y+1,22,22);};
 g.draw=function(c,t){
  const rt=this.rt,turn=rt.turn,v=rt.vw,T=this.top,live=this.live(),h=this.held,s=this.slide;
  S.back(this,c,LAWN,{key:T,over:q=>this.lawn(q)});const feel=this.feels()?this.open():[];this.cast.forEach(p=>{p.brr=feel.some(e=>e.p===p&&e.need==='cold');});
  this.gone.forEach(p=>this.person(c,p));this.cast.slice().sort((a,b)=>(a.hop>0?1:0)-(b.hop>0?1:0)).forEach(p=>this.person(c,p));
  c.save();c.imageSmoothingEnabled=false;c.drawImage(this.table(),-Math.ceil(v.l),0);c.restore();
  /* people lean over the table: a soft shade at its far edge */
  this.cast.forEach(p=>{c.globalAlpha=0.22;R(c,Math.round(p.x-70*this.k),T+1,Math.round(140*this.k),3,'#2a1206');c.globalAlpha=1;});
  /* help: who, and which things */
  const todo=this.open(),lit=this.help>0&&(live||this.ph==='done')?live?todo:this.q.todo:[];lit.forEach(e=>{const q=this.hand(e.p);this.ring(c,q.x,q.y+2,26,GOLD,t);});
  /* where it will land */
  const a=h&&h.a||this.sel&&rt.selId&&rt.selId[0]==='p'&&(p=>p&&{kind:'hit',p,x:this.hand(p).x,y:this.row})(this.cast.find(p=>'p-'+p.id===rt.selId)),from=h?h.t:this.sel;
  if(a&&from){const good=a.kind==='hit',n=Math.max(5,Math.round(Math.hypot(a.x-from.hx,a.y-from.hy)/13));for(let i=2;i<n;i++){const e=i/n+((t*1.6)%1)/n;if(e>0.94)continue;const x=from.hx+(a.x-from.hx)*e,y=from.hy+(a.y-from.hy)*e,r=e<0.5?2.5:2;c.globalAlpha=0.5;R(c,x-r-1,y-r,r*2+2,r*2+1,INK);c.globalAlpha=0.95;R(c,x-r,y-r+0.5,r*2,r*2-0.5,good?'#fff4dc':'#ffb3a3');}c.globalAlpha=1;
   if(a.kind==='over')this.ring(c,a.x,T+6,18,P.RED,t);else this.ring(c,a.x,a.y+3,good?27:20,good?GOLD:'#ffe1d6',t);}
  /* the basket, and the things from it */
  const bh=this.bh(),bw=Math.round(bh*236/240),bi=pic(BASKET),by=this.fl-bh-5+(this.bk>0?2:0);S.blob(c,58,this.fl-9,bw*0.56,0.3);if(bi)S.cover(c,bi,Math.round(58-bw/2),by,bw,bh);
  const z=y=>this.z*(0.8+0.2*(y-this.row)/(this.near-this.row));
  this.things.forEach(q=>{if(q.away||q.fly&&q.fly.t<0||s&&s.t===q)return;const mine=h&&h.t===q||this.sel===q,wig=q.nudge>0?Math.sin(q.nudge*26)*3:0,help=lit.length&&live&&lit.some(e=>FITS[e.need][q.k]);
   if(help&&!q.fly)this.ring(c,q.x,q.y+17*this.z,24*this.z,GOLD,t);S.blob(c,q.hx,q.hy+20*this.z,19*this.z,q.fly?0.12:0.3);this.thing(c,q.k,q.x,q.y+wig-(mine?4:0),this.z*(mine?1.08:1));if(STEAM[q.k]&&!q.fly)this.steam(c,q.x+STEAM[q.k][0]*this.z,q.y+STEAM[q.k][1]*this.z,this.z,t);});
  /* the things people have */
  this.cast.forEach(p=>this.gift(c,p,t));
  if(s){const q=s.t,zz=z(q.y),sp=s.st==='go'?1-s.s/s.d:0;if(sp>0.25){const dx=q.x-s.x0,dy=q.y-s.y0,d=Math.hypot(dx,dy)||1;for(let i=1;i<5;i++){const m=10+i*7;if(m>d)break;c.globalAlpha=sp*0.5*(1-i/6);R(c,q.x-dx/d*m-9+i,q.y-dy/d*m+18*zz,18-i*2,2,'#fff4dc');}c.globalAlpha=1;}
   S.blob(c,q.x,q.y+20*zz,19*zz,0.3);this.thing(c,q.k,q.x,q.y,zz);if(s.name){const w=S.word(q.k);plate(c,w?w.t:q.k,q.x,q.y+22*zz,{fill:'#ffe3da',foot:'#e2a08f'});}}
  this.fall.forEach(f=>{if(f.t<0){this.thing(c,f.k,f.x,f.y,this.z);return;}if(f.drop){c.save();c.beginPath();c.rect(-v.l,0,v.W,T);c.clip();this.thing(c,f.k,f.x,f.y,this.z*0.75,f.a);c.restore();return;}const e=Math.min(1,f.t/f.d);this.thing(c,f.k,f.x+(f.tx-f.x)*e,f.y+(f.ty-f.y)*e-(f.home?Math.sin(e*3.14)*40:0),f.home?this.z*(1-e*0.45):z(f.y+(f.ty-f.y)*e));});
  if(this.fall.some(f=>f.home)&&bi){/* it goes in behind the front of the basket */c.save();c.beginPath();c.rect(58-bw/2,by+bh*0.3,bw,bh);c.clip();S.cover(c,bi,Math.round(58-bw/2),by,bw,bh);c.restore();}
  feel.forEach(e=>this.mind(c,e.p,e.need,t));
  /* talking */
  const tip=p=>Math.max(68,Math.round(p.y)-1),o=p=>({x:Math.round(p.x),y:tip(p),min:6,max:634});
  if(this.say)S.bubble(c,rt,Object.assign(o(this.say.p),{text:this.say.s,shown:true}));
  if(live&&this.q&&!(this.say&&(this.say.p===this.q.by||true)))S.bubble(c,rt,Object.assign(o(this.q.by),{text:this.q.lines.join(' '),shown:rt.written(turn),p:S.left(rt)}));
  S.toastDraw(c,this,340,Math.round((T+this.clothH+this.near-24*this.z)/2)-13);this.fin.draw(c);};

 /* every line this game can say, for the voice builder (game/tools/minigame-lines.js) */
 g.allLines=function(){const out=[];for(const id in WHO){const w=WHO[id];w.says.forEach(f=>f==='warm'||f==='cool'?out.push([id,line(f)]):FEEL.forEach(n=>out.push([id,line(f,n)])));w.and.forEach(f=>FEEL.forEach(n=>out.push([id,and(f,n)])));FEEL.forEach(n=>out.push([id,BUT(n)]));out.push([id,NOT('hungry')],[id,NOT('thirsty')],[id,BRR],[id,OUCH],[id,THANKS]);}out.push(['kiteyu',NEVER],['kiteyu',END],['ladywei',FINE]);return out;};
 return g;
});
})();
