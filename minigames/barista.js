/* EnglishTown mini-game: Barista Rush (Ben's café). She runs a busy café shift.
   Someone waiting inside the door says which table they want ("Table two, please."): she walks them there.
   At the table they order a drink ("A milk tea, please."): she makes it from the things on the counter (cup, coffee, milk,
   water, tea, ice, sugar, chocolate), serves it, then brings the bill from the till, and takes the used cup to the sink.
   The look is Daniel's layout A, "counter at the back" (22 Dec 2026: he saw layout B, the counter in front, built, and asked
   for "the counter in the back"). The crowd is his too ("lets do it, one by one": "there needs to be multiple people there
   sometimes waiting ... sometimes there are multiple people lining up outside waiting, sometimes the tables are already full").
   Rules: plans/mini-games/minigame-rulebook.md (Barista Rush). In short:
     - The picture fills the whole screen (view, see fitView in minigames.js): 640 art pixels wide, as high as the screen's
       shape asks; extra height goes to the floor. Shared parts (cards, bubbles, faces, top bar, result card): parts.js.
     - People come by the clock, never "one leaves, one enters": two quiet ones, four building up, a rush that starts with three
       together, then two to calm down. Every table, one waiting inside and three in line outside at most. All are customers.
     - From menu level 2 some come as two friends: one table, one order after the other, one bill.
     - A face shows how patient they are. Outside it falls at a quarter of the speed and stops at yellow: nobody leaves the line.
   The rulebook's one written exception (plans/mini-games/minigame-rulebook.md). The menu grows with her menu level: 3 drinks at level 1,
   10 at level 4; it lives in the main save, S.games.barista.menu; a 3-star round moves her up. The shift level the runner gives
   (1 to 3) makes customers less patient. Drinks are made of curriculum words only.
   The things for the drink she is making light up while the order's words show (early in the round), after a hint or a mistake,
   and when she struggles; in the rush she listens and remembers.
   Hearts go for English mistakes only: the wrong drink served, or a customer whose patience runs out. A cup spoiled with an
   ingredient nobody ordered is a slip (time, not a heart). Table numbers and ingredients are recorded (rt.test).
   Needs minigames.js and parts.js first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register||!MiniGames.parts)return;
const L=MiniGames.lib,P=MiniGames.parts;
const {rnd,pick,shuffle,hopY,Sound,PAL,moveToward,pic}=L;
const {R,step,panel,text,textW,INK}=P;

/* ---------------- the menu ---------------- */
/* recipes: order does not matter, but every drink starts with a cup */
const DRINKS=[
 {id:'coffee',t:'coffee',lvl:1,rec:['cup','coffee'],liq:'#4a2612',steam:true},
 {id:'tea',t:'tea',lvl:1,rec:['cup','water','tea'],liq:'#b5562e',steam:true},
 {id:'milk',t:'milk',lvl:1,rec:['cup','milk'],liq:'#ffffff'},
 {id:'iced coffee',t:'iced coffee',lvl:2,rec:['cup','coffee','ice'],liq:'#5a3018',glass:true},
 {id:'hot chocolate',t:'hot chocolate',lvl:2,rec:['cup','milk','chocolate'],liq:'#5d3019',top:'cream',steam:true},
 {id:'milk tea',t:'milk tea',lvl:3,rec:['cup','tea','milk','sugar'],liq:'#cf9c6c',steam:true},
 {id:'sweet tea',t:'sweet tea',lvl:3,rec:['cup','water','tea','sugar'],liq:'#d98a3a',steam:true},
 {id:'iced tea',t:'iced tea',lvl:4,rec:['cup','water','tea','ice'],liq:'#c4622f',glass:true},
 {id:'iced milk tea',t:'iced milk tea',lvl:4,rec:['cup','tea','milk','sugar','ice'],liq:'#cf9c6c',glass:true},
 {id:'iced chocolate',t:'iced chocolate',lvl:4,rec:['cup','milk','chocolate','ice'],liq:'#5d3019',top:'cream',glass:true}
];
const DRINK={};
const drinkAt=(c,d,x,y)=>(d.glass?P.glass:P.mug)(c,x,y,d.liq,d.top,d.steam); /* 18 x 21 art pixels */
DRINKS.forEach(d=>{DRINK[d.id]=d;d.draw=(c,x,y,s)=>{c.save();c.translate(x,y);c.scale(s*0.5,s*0.5);drinkAt(c,d,3,3);c.restore();};}); /* on the runner's 12-unit word picture */
const ING_ORDER=['cup','coffee','milk','water','tea','ice','sugar','chocolate'];
/* the word she sees under a thing, when it isn't the thing's own name (Daniel, 22 Dec: the till says "counter") */
const LABEL={till:'counter'},label=k=>LABEL[k]||k;
const TABLES_AT=[3,4,4,4],MAXLVL=4,LVKEY='et.barista.level',GUESTS=14;
/* the café gets better as she levels up: faster shoes (level 2), a tray for two used cups (level 3), music that keeps
   customers patient longer (level 4). Used cups stay on tables from level 2: a table is cleared before the next one sits. */
const UPS=[{id:'shoes',lvl:2},{id:'tray',lvl:3},{id:'music',lvl:4}];
const NUM=['zero','one','two','three','four'];
const sameSet=(a,b)=>a.length===b.length&&a.every(x=>b.indexOf(x)>=0);
const fits=(cup,rec)=>cup.every(x=>rec.indexOf(x)>=0);
const say1=d=>(d.id==='milk'?'Milk':(/^i/.test(d.t)?'An ':'A ')+d.t)+', please.';
/* who comes in: the town's own walking people (Ben works here, Daniel comes last), and how patient they are */
/* one row per person; the extra looks in a row are the same person in other clothes, so only one of a row is in the picture at a time */
const PEOPLE=[['student','look-1','look-2'],['office-man','look-4'],['grandma','look-5'],['passer-lee'],['passer-lily','may','look-7','look-8'],['passer-bo'],['jo'],['wu'],['nurse'],['clerk'],['driver','look-10','look-11'],['boutique-owner'],['waiter','look-12']];
const GUEST=[].concat(...PEOPLE),ROW={};PEOPLE.forEach((p,i)=>p.forEach(w=>{ROW[w]=i;}));
const HURRY=new Set([1,8]),CALM=new Set([2,3,6,7]); /* the office and hospital people are in a hurry; the old people have time */
/* the menu level, in the main save: S.games.barista.menu (the runner makes S.games.barista before makeWords runs).
   The old device key et.barista.level is read once, moved into the save and dropped. Without a save (a test page) it is 1. */
function menuSave(){try{const E=window.ET,S=E&&E.S&&E.S(),g=S&&S.games&&S.games.barista;return g&&typeof g==='object'?g:null;}catch(e){return null;}}
function readLevel(){const g=menuSave();if(!g)return 1;
 if(!(g.menu>=1)){let old=0;try{old=parseInt(window.localStorage.getItem(LVKEY),10)||0;window.localStorage.removeItem(LVKEY);}catch(e){}g.menu=old>=1&&old<=MAXLVL?old:1;}
 return Math.max(1,Math.min(MAXLVL,g.menu|0));}
function saveLevel(v){const g=menuSave();if(!g)return;g.menu=v;try{const E=window.ET;if(E&&E.save)E.save();}catch(e){}}

/* ---------------- pictures ---------------- */
const A='assets/world/',ART={room:A+'barista-cafe.png',pave:A+'tex-pavement.png',table:A+'cafe-table.png',stool:A+'cafe-stool.png',counter:A+'cafe-counter.png'};
const card=id=>'assets/cards/card-'+id+'.png';
const G=(c,x,y,gx,gy,w,h,f)=>R(c,x+gx,y+gy,w,h,f);
const UPPIC={ /* 12 x 12 */
 shoes:(c,x,y)=>{G(c,x,y,1,4,7,6,INK);G(c,x,y,1,7,11,4,INK);G(c,x,y,2,5,5,4,'#d2483c');G(c,x,y,2,8,9,1,'#d2483c');G(c,x,y,1,10,11,1,'#ffffff');G(c,x,y,3,6,3,1,'#ffffff');G(c,x,y,8,8,2,1,'#ffffff');},
 tray:(c,x,y)=>{G(c,x,y,0,8,12,3,INK);G(c,x,y,1,9,10,1,'#c9ced6');for(const a of[1,7]){G(c,x,y,a,3,4,5,INK);G(c,x,y,a+1,4,2,3,'#f7f7f5');}},
 music:(c,x,y)=>{G(c,x,y,4,1,7,2,INK);G(c,x,y,4,1,1,8,INK);G(c,x,y,10,1,1,7,INK);G(c,x,y,1,8,4,3,INK);G(c,x,y,7,7,4,3,INK);G(c,x,y,2,9,2,1,'#d2483c');G(c,x,y,8,8,2,1,'#d2483c');}
};
function dirty(c,x,y){R(c,x,y,11,10,INK);R(c,x+1,y+1,9,8,'#f3ebdc');R(c,x+1,y+1,9,3,'#8a5a32');R(c,x+11,y+3,3,4,INK);R(c,x+4,y+4,1,4,'#8a5a32');}
function sink(c,x,y,n){step(c,x,y+11,26,14,INK);step(c,x+1,y+12,24,12,'#c4d0d8');R(c,x+3,y+13,20,5,'#7fb6c9');R(c,x+12,y,3,13,INK);R(c,x+12,y,9,3,INK);R(c,x+18,y+2,3,5,INK);R(c,x+13,y+1,1,11,'#e8eef2');R(c,x+19,y+8,1,3,'#5fb4d8');
 for(let i=0;i<n;i++)dirty(c,x-3+i*9,y+5+(i%2)*2);}
function till(c,x,y){G(c,x,y,4,0,18,9,INK);G(c,x,y,5,1,16,7,'#c98f3a');G(c,x,y,5,1,16,1,'#f3cf7a');G(c,x,y,7,3,12,4,'#24382c');G(c,x,y,9,4,3,2,'#8ff0b4');G(c,x,y,13,4,4,2,'#8ff0b4');
 G(c,x,y,1,9,28,13,INK);G(c,x,y,2,10,26,11,'#a8652c');G(c,x,y,2,10,26,1,'#e0a558');for(let j=0;j<2;j++)for(let i=0;i<5;i++)G(c,x,y,4+i*5,12+j*4,3,3,i===4?'#cf4436':'#fff4dc');G(c,x,y,0,21,30,8,INK);G(c,x,y,1,22,28,6,'#7a4424');G(c,x,y,1,22,28,1,'#b9763f');G(c,x,y,12,24,6,2,'#f2bd4b');}
/* the open menu they read just after sitting down */
function menuCard(c,x,y){step(c,x-10,y,20,15,INK);R(c,x-9,y+1,18,13,'#fffdf5');R(c,x,y+1,1,13,'#c9a56a');for(const a of[-7,2])for(let i=0;i<3;i++)R(c,x+a,y+3+i*3,5,1,i?'#8f8375':'#cf4436');}

MiniGames.register('barista',function(){
 const g={view:{minH:288},hudX:108,cfg:{warm:2,rush:10},minWords:3,maxWords:10,title:'BARISTA RUSH',card:{art:'barista',face:'assets/characters/spring-barista.png',host:'Ben',goal:'Pick a drink. Serve the customers.'},accepts:w=>!!DRINK[w.id],concurrent:true,capX:400};
 /* the drinks on her menu become the round's words; the newest level's drinks count as new. A round is 14 customers. */
 g.makeWords=function(list,ctx){
  const lv=Math.max(1,Math.min(MAXLVL,(ctx&&ctx.baristaLevel)|0||readLevel()));g.level=lv;
  const ws=DRINKS.filter(d=>d.lvl<=lv).map(d=>({id:d.id,t:d.t,draw:d.draw,isNew:d.lvl===lv&&lv>1||lv===1&&d.id==='coffee',drink:d}));
  g.cfg.rush=GUESTS-g.cfg.warm-1-Math.min(2,ws.filter(w=>w.isNew).length);return ws;
 };
 g.init=function(rt){
  this.rt=rt;this.level=g.level||1;for(const k in ART)pic(ART[k]);
  const need=new Set(['cup']);rt.words.forEach(w=>w.drink.rec.forEach(i=>need.add(i)));
  this.keys=ING_ORDER.filter(i=>need.has(i)).concat(['sink','till']);need.forEach(k=>pic(card(k)));GUEST.concat(['her','him','companion']).forEach(w=>pic('assets/characters/char-'+w+'-walk.png'));
  this.tables=[1,2,3,4].map(n=>({n,open:n<=TABLES_AT[this.level-1],pt:null,dirty:0}));
  this.ups=UPS.filter(u=>u.lvl<=this.level).map(u=>u.id);const has=id=>this.ups.indexOf(id)>=0;
  this.walk=has('shoes')?320:270;this.trayN=has('tray')?2:1;this.patMul=has('music')?1.2:1;this.dirtyOn=this.level>=2;
  this.p={x:330,y:0,step:0,hop:0,hold:null,lead:null};
  this.ps=[];this.came=0;this.arr=0.4;this.group=0;this.rushed=false;this.busy=0;this.deck=[];this.autoT=0;this.flash=null;this.press={};this.goals=[];this.fly=[];this.sinkN=0;this.bubs=[];this.talker=null;this.bg=null;this.news='';
  this.onView(rt.vw);this.p.y=this.sy;
 };
 g.begin=function(){this.arr=0.3;};

 /* ---------------- where everything stands (again whenever the screen changes shape) ---------------- */
 /* table centres, how far down the spare floor each stands on a taller screen, and its top edge on the lowest one */
 const POS=[[178,0.35,194],[300,0.8,218],[422,0.35,194],[544,0.8,218]];
 g.onView=function(v){
  this.H=v.H;const fl=this.fl=Math.round(v.H-v.bot),ex=Math.max(0,fl-288);
  this.tables.forEach((tb,i)=>{const q=POS[i];tb.x=q[0];tb.y=Math.round(q[2]+ex*q[1]);});
  /* the counter along the back wall: its top, its foot, and where her feet are when she works at it */
  this.ct=76+Math.min(14,Math.round(ex/6));this.cb=this.ct+62;this.sy=this.cb+32;
  /* the door, the line outside (first place nearest the door), and the one place inside */
  this.doorY=fl-44;this.line=[{x:68,y:fl-44},{x:38,y:fl-94},{x:66,y:fl-144}];this.inside={x:126,y:fl-42};
  /* what stands on the counter: as wide as the word under it needs, then sharing what is left. The till has its own stand at the end.
     A full level (ten things) stands a little closer together, so the counter stays inside the cafe wall */
  const c=this.rt.c,x0=112,x1=632,n=this.keys.length,full=n>9,gap=full?3:4,till=full?8:12,need=this.keys.map(k=>Math.max(full?38:40,textW(c,label(k),14)+10)),sum=need.reduce((a,b)=>a+b,0),room=x1-x0-gap*(n-1)-till;
  const add=Math.max(0,Math.min(18,(room-sum)/n)),w=need.map(a=>Math.floor(a+add));let x=Math.round(x1-w.reduce((a,b)=>a+b,0)-gap*(n-1)-till);if(n<9)x=Math.round((x+x0)/2)+20;
  this.cards={};this.keys.forEach((id,i)=>{if(id==='till')x+=till;this.cards[id]={id,x,y:this.ct-20,w:w[i],h:57,cx:x+w[i]/2};x+=w[i]+gap;});
  this.bg=null;
 };

 /* ---------------- helpers ---------------- */
 g.waiting=function(){return this.ps.find(p=>p.st==='in')||null;};
 g.lineUp=function(){return this.ps.filter(p=>p.st==='line').sort((a,b)=>a.no-b.no);};
 g.cur=pt=>pt.m[pt.k];
 g.orders=function(){return this.ps.filter(p=>p.st==='wait'&&!(p.gap>0)).sort((a,b)=>a.since-b.since);};
 g.freeTables=function(){return this.tables.filter(tb=>tb.open&&!tb.pt&&!tb.dirty);};
 g.rec=function(pt){return this.cur(pt).turn.word.drink.rec;};
 /* the order she is making: the oldest waiting order her cup still fits */
 g.focus=function(){const os=this.orders(),cup=this.p.hold&&this.p.hold.cup;if(cup){const f=os.find(o=>fits(cup,this.rec(o)));if(f)return f;}return os[0]||null;};
 g.cupDrink=cup=>DRINKS.find(d=>sameSet(d.rec,cup))||null;
 /* the words show (and the cards light up) early in the round, in the example, after a hint or a mistake, and when she struggles */
 g.shows=function(turn){return !!(turn&&(turn.text||turn.demo||turn.hint||this.rt.dir.slow));};
 g.phase=function(){const d=this.rt.dir,left=d.q.length+(d.finale?0:1);return left<=2?'last':this.came<2?'warm':this.came<6?'build':'rush';};
 /* who comes next: nobody who looks like someone already here, as long as there is anyone else */
 g.guest=function(turn){if(turn.special)return 'him';
  const here=new Set(),rows=new Set(),deck=this.deck;this.ps.forEach(p=>p.m.forEach(m=>{here.add(m.who);rows.add(ROW[m.who]);}));
  if(deck.length<GUEST.length)deck.push(...shuffle(GUEST));
  const ok=w=>!here.has(w)&&!(w==='passer-bo'&&/coffee/.test(turn.word.id));
  let i=deck.findIndex(w=>ok(w)&&!rows.has(ROW[w]));if(i<0)i=deck.findIndex(ok);return i<0?pick(GUEST):deck.splice(i,1)[0];};
 g.patBase=function(t){return t.demo?999:({warm:80,new:70,again:60,rush:55,finale:60}[t.phase]||60)*[1,1,0.9,0.8][this.rt.level|0||1];};
 /* one party: one person, or two friends from menu level 2 */
 g.arrive=function(){
  const rt=this.rt,ph=this.phase(),t=rt.nextTurn();if(!t)return false;
  const m=[{turn:t,who:this.guest(t)}];this.ps.push({m,x:-99,y:-99});
  if(this.level>=2&&!t.demo&&!t.special&&(ph==='build'||ph==='rush')&&rt.dir.q.length>1&&Math.random()<0.3){const t2=rt.nextTurn();if(t2)m.push({turn:t2,who:this.guest(t2)});}
  this.ps.pop();const w=m[0].who,mult=(HURRY.has(ROW[w])?0.85:CALM.has(ROW[w])?1.25:1)*(m.length>1?1.25:1)*this.patMul*(this.level===1?1.35:1); /* the first menu is for learning the job */
  this.no=(this.no|0)+1;if(!t.demo)this.came+=m.length;
  const pt={m,k:0,no:this.no,st:'line',x:34,y:-6,path:[],pat:1,patMax:this.patBase(t)*mult/Math.min(1.35,rt.speed())*(rt.dir.slow?1.5:1),t:0,hop:0,shake:0,req:0,reqHint:false,tb:null,since:0,seed:rnd(0,6),thanks:0};
  m.forEach((q,i)=>{q.dx=m.length>1?(i?11:-11):0;q.dy=i?-7:0;q.x=pt.x;q.y=pt.y;});this.ps.push(pt);return true;
 };
 g.go=function(pt,spots){pt.path=spots.slice();};
 /* leaving: out through the door and down the street. Angry: unserved orders count as missed, one heart for the table */
 g.leave=function(pt,angry){
  const rt=this.rt,tb=pt.tb;if(tb){if(this.dirtyOn&&pt.m.some(m=>m.served))tb.dirty=pt.m.filter(m=>m.served).length;tb.pt=null;pt.x=tb.x;pt.y=tb.y+31;pt.tb=null;}
  if(this.p.lead===pt)this.p.lead=null;
  const open=pt.m.filter(m=>!m.turn.done);
  if(angry){if(open.length)rt.markMiss(open[0].turn);Sound.wrong();rt.parts.push(new rt.FX.Mark(pt.x,pt.y-50,false));}
  open.forEach(m=>{m.turn.hint=true;rt.endTurn(m.turn);});
  pt.st='leave';pt.angry=!!angry;pt.t=0;this.go(pt,[{x:118,y:this.doorY},{x:78,y:this.doorY},{x:20,y:this.doorY+8},{x:20,y:this.H+80}]);
 };
 g.refill=function(pt,v){pt.pat=Math.min(1,pt.pat+(v||0.35));};
 g.sayFor=function(pt,line,slow){this.talker=pt;pt.hop=0.3;this.rt.say(line,slow||this.rt.dir.slow);};
 g.ask=function(pt){const m=this.cur(pt);this.sayFor(pt,say1(m.turn.word.drink),m.turn.slow);};

 /* ---------------- actions ---------------- */
 /* the ear button: whoever she is walking says the table again; else the order she is making */
 g.again=function(pt){if(pt.st==='follow')this.sayFor(pt,'Table '+NUM[pt.req]+', please.');else if(pt.st==='wait')this.ask(pt);else if(pt.st==='bill')this.sayFor(pt,'The bill, please.');};
 g.onHear=function(){const f=this.p.lead||this.focus()||this.ps.find(p=>p.st==='bill');if(f)this.again(f);};
 g.onHint=function(){
  const lead=this.p.lead;if(lead){if(!lead.reqHint){lead.reqHint=true;Sound.pop();}return;}
  const f=this.focus();if(f){this.talker=f;this.rt.hint(this.cur(f).turn);}
 };
 /* does the thing at k: something on the counter, 'sink', 'till', 'door' (the one waiting inside) or 't1' to 't4' */
 g.act=function(k){
  const rt=this.rt,p=this.p,no=()=>Sound.boing();
  if(this.cards[k]){this.press[k]=0.14;
   if(k==='sink'){if(!p.hold){no();return;}
    const x=this.cards.sink.cx,y=this.ct-4;if(p.hold.dirty){this.sinkN=Math.min(3,this.sinkN+p.hold.dirty);this.sinkT=4;p.hold=null;p.hop=0.3;Sound.place();for(let i=0;i<8;i++)rt.parts.push(new rt.FX.Px(x,y,rnd(-30,30),rnd(-60,-20),0.35,'#8fd3f0'));}
    else{p.hold=null;rt.poof(x,y);}return;}
   if(k==='till'){if(!p.hold&&!p.lead&&this.ps.some(q=>q.st==='bill')){p.hold={bill:true};p.hop=0.3;Sound.pick();}else no();return;}
   if(p.lead){no();return;}
   const fly=()=>{this.fly.push({k,x:this.cards[k].cx,y:this.ct-4,t:0});p.hop=0.3;};
   if(k==='cup'){if(!p.hold){p.hold={cup:['cup']};fly();Sound.pick();}else no();return;}
   if(!p.hold||!p.hold.cup){no();this.flash={id:p.hold&&p.hold.dirty?'sink':'cup',t:0.9};return;}
   const cup=p.hold.cup,os=this.orders();if(cup.indexOf(k)>=0||!os.length){no();return;}
   const next=cup.concat([k]);
   if(os.some(o=>fits(next,this.rec(o)))){p.hold.cup=next;fly();Sound.place();return;}
   /* an ingredient no waiting order has: the cup is spoiled. A slip of the hand: time, not a heart (the cards light up again) */
   const f=this.focus();rt.fxWrong(p.x,p.y-50);p.hold=null;for(let i=0;i<10;i++)rt.parts.push(new rt.FX.Px(p.x,p.y-50,rnd(-50,50),rnd(-60,0),0.4,'#8a5a32'));
   if(f){const t=this.cur(f).turn;rt.slip(t);t.hint=true;}return;}
  if(k==='door'){const q=this.waiting();if(!q||q.path.length)return;
   if(p.lead||p.hold){no();return;}
   const free=this.freeTables();if(!free.length){no();this.wantClear=1.2;return;}
   q.req=pick(free).n;q.st='follow';q.t=0;p.lead=q;this.refill(q,0.25);if(this.cur(q).turn.demo||rt.dir.slow)q.reqHint=true;
   this.sayFor(q,'Table '+NUM[q.req]+', please.',this.cur(q).turn.slow);return;}
  const tb=this.tables[+k.slice(1)-1];if(!tb||!tb.open){no();return;}
  if(p.lead){const pt=p.lead;if(!pt.tested){pt.tested=true;rt.test(NUM[pt.req],tb.n===pt.req);}
   if(tb.n===pt.req&&!tb.pt&&!tb.dirty){tb.pt=pt;pt.tb=tb;pt.st='sit';pt.t=0;pt.hop=0.3;p.lead=null;Sound.place();this.refill(pt,0.3);}
   else{pt.shake=0.4;pt.reqHint=true;Sound.wrong();rt.lockT=0.5;pt.pat=Math.max(0.1,pt.pat-0.12);}return;}
  if(tb.dirty&&!tb.pt){const n=p.hold&&p.hold.dirty||0;if((p.hold&&!n)||n>=this.trayN&&n>=tb.dirty){no();this.flash={id:p.hold&&p.hold.bill?'till':'sink',t:0.9};return;}
   p.hold={dirty:n+tb.dirty};tb.dirty=0;p.hop=0.3;Sound.pick();return;}
  const pt=tb.pt;if(!pt)return;
  if(pt.st==='ready'){pt.st='wait';pt.since=rt.t;pt.t=0;this.refill(pt);this.ask(pt);return;}
  if(pt.st==='wait'&&!(pt.gap>0)&&p.hold&&p.hold.cup){
   if(!this.cupDrink(p.hold.cup)){no();return;} /* not a drink yet */
   const m=this.cur(pt),t=m.turn,want=t.word.drink.rec;want.forEach(i=>{if(i!=='cup')rt.test(i,p.hold.cup.indexOf(i)>=0);});
   if(sameSet(p.hold.cup,want)){p.hold=null;m.served=true;m.land=0.35;const x=tb.x+m.sx;rt.fxRight(x,tb.y-10,0);if(t.special)rt.fxHearts(x,tb.y-30);rt.endTurn(t);pt.hop=0.3;this.refill(pt,0.5);
    if(pt.k<pt.m.length-1){pt.k++;pt.gap=1.1;pt.since=rt.t;}else{pt.st='drink';pt.t=0;}}
   else{rt.fxWrong(tb.x,tb.y-10);rt.markMiss(t);t.hint=true;p.hold=null;pt.shake=0.4;}
   return;}
  /* the bill: one coin a table, two from Daniel, none if they got a wrong drink */
  if(pt.st==='bill'&&p.hold&&p.hold.bill){p.hold=null;const sp=pt.m[0].turn.special,bad=pt.m.some(m=>m.turn.missed);rt.addCoins(tb.x,tb.y-10,sp?2:bad?0:1);Sound.coin();pt.thanks=1.3;pt.st='thanks';pt.t=0;return;}
  if(pt.st==='bill'&&!p.hold)this.flash={id:'till',t:0.9};no();
 };

 /* ---------------- tap or click to go: a card, a table, or the person inside the door; she walks there and does it.
    Up to five taps wait in line, each marked with its number. A tap on a speech bubble says it again. ---------------- */
 g.spot=function(k){
  if(this.cards[k]){const b=this.cards[k];return {x:b.cx,y:this.sy,face:3,mx:b.cx-16,my:b.y+3};}
  if(k==='door'){const q=this.waiting();return q&&!q.path.length?{x:164,y:this.inside.y+1,face:1,mx:q.x,my:q.y-76}:null;}
  const tb=this.tables[+k.slice(1)-1];if(!tb||!tb.open)return null;
  const right=tb.n===1||tb.n!==4&&this.p.x>=tb.x;return {x:tb.x+(right?61:-61),y:tb.y+60,face:right?1:2,mx:tb.x+(right?28:-28),my:tb.y+8};
 };
 g.keyAt=function(x,y){
  if(y<=this.ct+42){for(const k of this.keys){const b=this.cards[k];if(y>=b.y-6&&x>=b.x-2&&x<b.x+b.w+2)return k;}return null;}
  const q=this.waiting();if(q&&!q.path.length&&Math.abs(x-q.x)<24&&y>q.y-72&&y<q.y+8)return 'door';
  for(const tb of this.tables)if(tb.open&&Math.abs(x-tb.x)<48&&y>tb.y-66&&y<tb.y+68)return 't'+tb.n;
  return null;
 };
 g.onTap=function(x,y){
  const b=this.bubs.find(b=>P.inBox(b,x,y));if(b&&b.pt.st!=='bill'){this.again(b.pt);return true;}
  const k=this.keyAt(x,y);if(!k||!this.spot(k))return false;
  if(this.goals[this.goals.length-1]===k)return true;
  if(this.goals.length>=5){Sound.boing();return true;}
  if(this.cards[k])this.press[k]=0.14;this.goals.push(k);Sound.pop();return true;
 };
 g.walkGoals=function(dt){
  while(this.goals.length&&!this.spot(this.goals[0]))this.goals.shift();
  if(!this.goals.length||this.rt.lockT>0)return;
  const k=this.goals[0],s=this.spot(k);if(moveToward(this.p,s.x,s.y,this.walk,dt)){this.goals.shift();this.p.row=s.face;this.act(k);}
 };
 /* keys: W A S D to walk, E does the nearest thing */
 g.onAct=function(){
  const p=this.p;if(p.y<this.sy+12){let best=null,bd=1e9;for(const k of this.keys){const d=Math.abs(this.cards[k].cx-p.x)-this.cards[k].w/2;if(d<bd){bd=d;best=k;}}if(bd<8){this.act(best);return;}}
  const q=this.waiting();if(q&&!q.path.length&&Math.hypot(q.x-p.x,q.y-p.y)<52){this.act('door');return;}
  let best=null,bd=70;for(const tb of this.tables){const d=Math.hypot(tb.x-p.x,(tb.y+40-p.y)*1.2);if(d<bd){bd=d;best=tb;}}if(best)this.act('t'+best.n);
 };

 /* ---------------- the crowd ---------------- */
 g.crowd=function(dt){
  const rt=this.rt,here=this.ps.filter(p=>p.st!=='leave');
  if(rt.noMore){if(!here.length)rt.endRound();return;}
  const demo=here.some(p=>p.m[0].turn.demo);if(demo)return;
  if(!here.length)this.arr=Math.min(this.arr,0.6);
  if(rt.dir.slow&&here.length>2)return; /* she struggles: nobody new until two are left */
  this.arr-=dt;if(this.arr>0||this.lineUp().length>=this.line.length)return; /* a new one waits for a gap in the line */
  const ph=this.phase();if(ph==='rush'&&!this.rushed){this.rushed=true;this.group=3;P.bell();}
  if(!this.arrive())return;
  if(this.group>0)this.group--;
  this.arr=this.group>0?0.7:{warm:10,build:6,rush:4,last:7}[this.phase()];
 };
 g.stepParty=function(pt,dt){
  const rt=this.rt,ln=this.lineUp(),ins=this.waiting();pt.t+=dt;if(pt.hop>0)pt.hop-=dt;if(pt.shake>0)pt.shake-=dt;for(const m of pt.m)if(m.land>0)m.land-=dt;
  /* patience */
  if(!pt.m[0].turn.demo){
   if(pt.st==='line'){if(pt.pat>0.3)pt.pat=Math.max(0.3,pt.pat-dt/pt.patMax/4);} /* a long line is not her mistake */
   else if((pt.st==='in'||pt.st==='ready'||pt.st==='wait'||pt.st==='bill')){const k=pt.st==='in'&&!this.freeTables().length?0.5:1;pt.pat-=dt*k/pt.patMax;if(pt.pat<=0){pt.pat=0;this.leave(pt,true);return;}}}
  const run=(tx,ty,v)=>moveToward(pt,tx,ty,v,dt);
  if(pt.st==='line'){const i=ln.indexOf(pt),s=this.line[Math.min(i,this.line.length-1)];
   if(i===0&&!ins&&pt.y>this.line[2].y-6){pt.st='in';pt.pat=Math.min(1,pt.pat+0.25);this.go(pt,[{x:82,y:this.doorY},this.inside]);}else pt.there=run(s.x,s.y,95);}
  else if(pt.st==='in'){if(pt.path.length){if(run(pt.path[0].x,pt.path[0].y,95)){pt.path.shift();if(!pt.path.length){pt.hop=0.3;if(!ln.length)P.bell();}}}else run(this.inside.x,this.inside.y,95);}
  else if(pt.st==='follow'){const p=this.p,d=Math.hypot(p.x-pt.x,p.y-pt.y);if(d>36)run(p.x,p.y-1,this.walk*1.05);}
  else if(pt.st==='sit'){if(pt.t>1.4){pt.st='ready';pt.t=0;pt.hop=0.3;Sound.pop();}}
  else if(pt.st==='wait'){if(pt.gap>0){pt.gap-=dt;if(pt.gap<=0){pt.gap=0;this.ask(pt);}}}
  else if(pt.st==='drink'){if(pt.t>2.6){pt.st='bill';pt.t=0;this.sayFor(pt,'The bill, please.');}}
  else if(pt.st==='thanks'){if(pt.t>1.1)this.leave(pt,false);}
  else if(pt.st==='leave'){if(!pt.path.length)pt.gone=true;else if(run(pt.path[0].x,pt.path[0].y,pt.angry?170:120))pt.path.shift();}
 };
 g.update=function(dt){
  const rt=this.rt,p=this.p;
  if(p.hop>0)p.hop-=dt;if(this.flash&&(this.flash.t-=dt)<=0)this.flash=null;if(this.wantClear>0)this.wantClear-=dt;for(const k in this.press)if(this.press[k]>0)this.press[k]-=dt;
  for(const f of this.fly)f.t+=dt/0.28;this.fly=this.fly.filter(f=>f.t<1);
  if(this.sinkN&&(this.sinkT-=dt)<=0){this.sinkN--;this.sinkT=2;}
  this.crowd(dt);for(const pt of this.ps.slice())this.stepParty(pt,dt);this.ps=this.ps.filter(q=>!q.gone);
  /* how long the café was packed: every table in use, one waiting inside, two or more outside (the checks read it) */
  if(this.tables.every(tb=>!tb.open||tb.pt||tb.dirty)&&this.waiting()&&this.lineUp().length>=2)this.busy+=dt;
  if(rt.isAuto()){this.goals=[];this.autopilot(dt);}
  else{let dx=(rt.held('right')?1:0)-(rt.held('left')?1:0),dy=(rt.held('down')?1:0)-(rt.held('up')?1:0);
   if(dx||dy){this.goals=[];p.row=null;if(dx&&dy){dx*=0.707;dy*=0.707;}p.x+=dx*this.walk*dt;p.y+=dy*this.walk*dt;}
   else this.walkGoals(dt);}
  p.x=Math.max(114,Math.min(632,p.x));p.y=Math.max(this.sy-4,Math.min(this.fl-4,p.y));
 };

 /* ---------------- autopilot (the example and the checks): the next thing to do ---------------- */
 g.botKey=function(){
  const p=this.p,rt=this.rt,dirtyTb=this.tables.find(tb=>tb.dirty&&!tb.pt);
  if(p.hold&&p.hold.dirty)return p.hold.dirty<this.trayN&&dirtyTb&&dirtyTb.dirty===1?'t'+dirtyTb.n:'sink';
  if(p.hold&&p.hold.bill){const q=this.ps.find(q=>q.st==='bill');return q?'t'+q.tb.n:'sink';}
  if(p.lead){let n=p.lead.req;if(rt.auto&&rt.err&&!p.lead.botErr){p.lead.botErr=true;if(Math.random()<rt.err)n=pick(this.tables.filter(x=>x.open&&x.n!==n)).n;}return 't'+n;}
  if(p.hold&&p.hold.cup){const cup=p.hold.cup,os=this.orders(),done=os.find(o=>sameSet(cup,this.rec(o)));if(done){if(rt.auto&&rt.err&&!done.botMix){done.botMix=true;const o=os.find(o=>!sameSet(cup,this.rec(o)));if(o&&Math.random()<rt.err)return 't'+o.tb.n;}return 't'+done.tb.n;}
   const f=os.find(o=>fits(cup,this.rec(o)));if(!f){if(this.ps.some(q=>q.gap>0&&fits(cup,this.rec(q))))return null;const o=os[0];return rt.auto&&rt.err&&o&&this.cupDrink(cup)?'t'+o.tb.n:'sink';}
   if(rt.auto&&rt.err&&!f.botErr&&Math.random()<rt.err){f.botErr=true;const w=this.keys.filter(k=>k!=='sink'&&k!=='till'&&k!=='cup'&&this.rec(f).indexOf(k)<0);if(w.length)return pick(w);}
   return this.rec(f).find(i=>cup.indexOf(i)<0);}
  if(this.ps.some(q=>q.st==='bill'))return 'till';
  const r=this.ps.filter(q=>q.st==='ready').sort((a,b)=>a.pat-b.pat)[0];if(r)return 't'+r.tb.n;
  const w=this.waiting(),free=this.freeTables().length;if(dirtyTb&&w&&!free)return 't'+dirtyTb.n;
  const o=this.orders();if(o.length&&!(w&&free&&o[0].pat>0.55))return 'cup';
  if(w&&!w.path.length&&free)return 'door';
  if(o.length)return 'cup';return dirtyTb?'t'+dirtyTb.n:null;
 };
 g.autopilot=function(dt){
  if((this.autoT-=dt)>0||this.rt.lockT>0)return;if(!this.botK||!this.spot(this.botK))this.botK=this.botKey();const k=this.botK,s=k&&this.spot(k);if(!s){this.botK=null;return;}
  const demo=this.rt.turn&&this.rt.turn.demo;if(moveToward(this.p,s.x,s.y,demo&&!this.rt.auto?170:this.walk,dt)){this.autoT=demo&&!this.rt.auto?0.5:0.15;this.p.row=s.face;this.botK=null;this.act(k);}
 };

 /* ---------------- drawing ---------------- */
 g.draw=function(c,t){
  const rt=this.rt,p=this.p;this.back(c);this.drawCounter(c,t);this.bubs=[];
  const items=[{y:this.H-14,draw:()=>P.sprite(c,'companion',74,this.fl-4,0,0)}];
  for(const tb of this.tables)items.push({y:tb.y+62,draw:()=>this.drawTable(c,tb,t)});
  for(const pt of this.ps)if(!pt.tb)for(const m of pt.m){
   const seated=pt.st==='follow'||pt.st==='leave'||pt.path.length||pt.st==='line'&&!pt.there,bob=!seated&&Math.sin(t*2.4+pt.seed+m.dx)>0.4?1:0,sh=pt.shake>0?(Math.floor(pt.shake*40)%2?2:-2):0;
   m.x=pt.x+m.dx;m.y=pt.y+m.dy;const ln=pt.st==='line'?this.lineUp().indexOf(pt):-1,f=P.walkFrame(m,pt.st==='in'||ln===0?2:0);
   items.push({y:m.y,draw:()=>P.sprite(c,m.who,m.x+sh,m.y-hopY(pt.hop)*1.5+bob,f.row,f.fr)});}
  const pf=P.walkFrame(p,p.row==null?0:p.row);items.push({y:p.y,draw:()=>P.sprite(c,'her',p.x,p.y-hopY(p.hop),pf.row,pf.fr)});
  items.sort((a,b)=>a.y-b.y).forEach(it=>it.draw());
  this.awning(c);
  for(const pt of this.ps)this.drawMood(c,pt,t);
  this.drawHeld(c,t);
  for(const f of this.fly){const k=f.t,im=pic(card(f.k));if(!im)continue;const x=f.x+(p.x-f.x)*k,y=f.y+(p.y-42-f.y)*k-Math.sin(k*Math.PI)*14,z=32-12*k;c.imageSmoothingEnabled=true;c.drawImage(im,x-z/2,y-z/2,z,z);c.imageSmoothingEnabled=false;}
  this.goals.forEach((k,i)=>{const s=this.spot(k);if(!s)return;const y=Math.round(s.my-Math.sin(t*6+i));step(c,s.mx-9,y-9,18,18,INK);step(c,s.mx-8,y-8,16,16,P.GOLD);text(c,String(i+1),s.mx,y-0.5,17,INK,'center','J');});
  this.ups.forEach((id,i)=>{const x=108+i*23,y=34+rt.vw.top;P.wood(c,x,y,21,21,{flat:1});step(c,x+3,y+3,15,14,P.CREAM);UPPIC[id](c,x+4,y+4);});
 };
 /* the street, the shop front and the café wall and floor: drawn once for this screen size */
 g.back=function(c){
  const v=this.rt.vw,im={room:pic(ART.room),pave:pic(ART.pave)},key=(im.room?1:0)+(im.pave?2:0);
  if(!this.bg||this.bg.key!==key){const cv=document.createElement('canvas');cv.width=Math.ceil(v.W*v.S);cv.height=Math.ceil(v.H*v.S);const b=cv.getContext('2d');b.imageSmoothingEnabled=false;b.setTransform(v.S,0,0,v.S,v.l*v.S,0);this.paintBack(b,im);this.bg={cv,key};}
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(this.bg.cv,0,0);c.restore();
 };
 g.paintBack=function(c,im){
  const v=this.rt.vw,H=Math.ceil(v.H),x0=-Math.ceil(v.l),x1=640+Math.ceil(v.r),d0=this.fl-116,d1=this.fl-36;
  R(c,x0,0,x1-x0,H,'#c8a878');
  if(im.pave)for(let y=0;y<H;y+=64)for(let x=100;x>x0;x-=64)c.drawImage(im.pave,0,0,128,128,x-64,y,64,64);
  R(c,x0,0,100-x0,H,'rgba(255,179,90,0.13)');R(c,x0,0,10-x0,H,'#565464');for(let y=8;y<H;y+=34)if(x0<-12)R(c,Math.round(x0/2)-2,y,3,16,'#d9cfbf');R(c,10,0,3,H,'#d9cfbf');R(c,13,0,1,H,'#8a7f72');
  /* inside: Ben's painted wall, and its floor again below for tall screens */
  const xo=104,w=x1-xo,cut=Math.max(0,Math.min(60,640-w));if(im.room){const rw=Math.min(w,640-cut);if(H>360){c.save();c.translate(0,720);c.scale(1,-1);c.drawImage(im.room,cut,200,rw,160,xo,200,rw,160);c.restore();}/* the floor again, upside down, so its boards meet */c.drawImage(im.room,cut,0,Math.min(w,640-cut),360,xo,0,Math.min(w,640-cut),360);}
  /* the glass front, seen from inside, and the open door */
  R(c,88,0,16,H,INK);R(c,89,0,14,H,P.WOOD);R(c,89,0,2,H,P.LIP);R(c,101,0,2,H,P.DARK);
  for(let y=6;y<H;y+=46){const h=Math.min(38,H-y);if(y+38>d0-6&&y<d1+6)continue;R(c,92,y,8,h,INK);R(c,93,y+1,6,h-2,'#a9dbe6');R(c,93,y+1,2,h-2,'#e4f7fa');R(c,97,y+12,2,Math.min(14,h-13),'#d2eef4');}
  R(c,88,d0,16,d1-d0,'#c98a4a');for(let y=d0;y<d1;y+=8)R(c,88,y,16,1,'#a86c34');for(const y of[d0-4,d1-1]){R(c,86,y,20,5,INK);R(c,87,y+1,18,3,P.LIP);}
 };
 g.awning=function(c){const x0=-Math.ceil(this.rt.vw.l);for(let x=80;x>x0-10;x-=10){const r=((x/10)%2+2)%2;R(c,x,0,10,24,r?'#fff1d6':'#d9573f');R(c,x,24,10,4,r?'#e3cda6':'#b03e2b');R(c,x+1,28,8,2,r?'#e3cda6':'#b03e2b');}R(c,x0,30,88-x0,1,'rgba(46,26,16,0.33)');};
 g.drawTable=function(c,tb,t){
  const x=tb.x,y=tb.y,pt=tb.pt;P.shadow(c,x+3,y+61,24);
  if(pt)pt.m.forEach((m,i)=>{m.sx=pt.m.length>1?(i?17:-17):0;const bob=Math.sin(t*2.4+pt.seed+i*2)>0.4?1:0,sh=pt.shake>0?(Math.floor(pt.shake*40)%2?2:-2):0,hop=pt.k===i||pt.st!=='wait'?hopY(pt.hop)*1.5:0;P.sprite(c,m.who,x+m.sx+sh,y+31-hop+bob,0,0,true);});
  const im=pic(ART.table),st=pic(ART.stool);c.imageSmoothingEnabled=false;if(im)c.drawImage(im,x-37,y);else{step(c,x-37,y,74,28,INK);step(c,x-36,y+1,72,26,'#a45c30');}
  /* on the cloth */
  if(pt){if(pt.st==='sit')menuCard(c,x,y+4);const one=pt.m.length<2;pt.m.forEach((m,i)=>{if(!m.served)return;const b=m.land>0?Math.round(Math.abs(Math.sin(m.land/0.35*Math.PI*1.5))*5):0;drinkAt(c,m.turn.word.drink,x+(one?-9:i?3:-21),y-b);});}
  for(let i=0;i<tb.dirty;i++)dirty(c,x-20+i*22,y+7);
  if(!tb.open){const w=textW(c,'Reserved',14)+12;panel(c,x-w/2,y-1,w,20,'#fffdf5');text(c,'Reserved',x,y+8.5,14,INK,'center');}
  /* two stools in front */
  if(st){c.drawImage(st,x-46,y+27);c.save();c.translate(x+46,y+27);c.scale(-1,1);c.drawImage(st,0,0);c.restore();}
  /* its brass number; it shines for the table they asked for, or when a used cup keeps someone waiting */
  const lead=this.p.lead,lit=lead&&lead.reqHint&&lead.req===tb.n||tb.dirty&&!pt&&!this.p.hold&&this.waiting()&&!this.freeTables().length;
  if(lit){c.globalAlpha=0.5+0.4*Math.sin(t*6);step(c,x-13,y+20,26,26,'#fff3a0');c.globalAlpha=1;}
  step(c,x-9,y+24,18,18,INK);step(c,x-8,y+25,16,16,tb.open?'#f2bd4b':'#b9a27a');R(c,x-6,y+25,12,1,'#ffe9a8');text(c,String(tb.n),x,y+33,18,INK,'center','J');
 };
 g.drawCounter=function(c,t){
  const ct=this.ct,im=pic(ART.counter),cs=this.cards,h=this.cb-ct;
  const block=(a,b,y,h)=>{c.globalAlpha=0.25;R(c,a+2,y+h,b-a,5,'#3a1a08');c.globalAlpha=1;R(c,a-1,y-1,b-a+2,h+2,INK);if(im)for(let x=a;x<b;x+=65){const w=Math.min(65,b-x);c.drawImage(im,0,0,w,h-6,x,y,w,h-6);c.drawImage(im,0,74,w,6,x,y+h-6,w,6);}else R(c,a,y,b-a,h,P.WOOD);};
  block(Math.round(cs.cup.x-4),Math.round(cs.sink.x+cs.sink.w+3),ct,h);block(Math.round(cs.till.x-1),Math.round(cs.till.x+cs.till.w+1),ct+6,h-2);
  const p=this.p,f=this.focus(),turn=f&&this.cur(f).turn,cup=p.hold&&p.hold.cup||[],rec=f&&!p.lead&&this.shows(turn)&&!(p.hold&&!p.hold.cup)?turn.word.drink.rec:null,next=rec&&rec.find(i=>cup.indexOf(i)<0);
  const bill=!p.hold&&!p.lead&&this.ps.some(q=>q.st==='bill');
  for(const k of this.keys){const b=this.cards[k],done=!!rec&&cup.indexOf(k)>=0,fl=this.flash&&this.flash.id===k,o={word:label(k),img:card(k),t,down:this.press[k]>0,done,lit:!done&&!!rec&&rec.indexOf(k)>=0||fl,pulse:k===next||fl};
   if(k==='sink'){o.fill='#d5edf0';o.draw=(c,cx,cy)=>sink(c,cx-13,cy-13,this.sinkN);if(p.hold&&(p.hold.dirty||p.hold.cup&&f&&!this.orders().some(q=>fits(cup,this.rec(q)))))o.lit=o.pulse=true;}
   if(k==='till'){o.fill='#e8c98a';o.draw=(c,cx,cy)=>till(c,cx-15,cy-15);if(bill)o.lit=o.pulse=true;}
   P.shelfButton(c,b,o);}
 };
 /* the face, the bubble or the gold card over each party */
 g.drawMood=function(c,pt,t){
  const rt=this.rt,demo=pt.m[0].turn.demo,p=demo?1:pt.pat,on=this.talker===pt&&rt.speaking>0;
  const bub=(s,x,y,o)=>{const b=P.say(c,s,x,y,Object.assign({p,t,on,min:106,max:638},o||{}));b.pt=pt;this.bubs.push(b);};
  if(pt.st==='line'){if(pt.there||pt.y>60)P.face(c,Math.round(pt.x)-(pt.m.length>1?34:24)+P.faceX(p,t),Math.round(pt.y)-64,p);return;}
  if(pt.st==='in'){P.face(c,Math.round(pt.x)-8+P.faceX(p,t),Math.round(pt.y)-82+(pt.path.length?0:Math.round(Math.sin(t*4))),p,16/13);return;}
  if(pt.st==='follow'){const s=pt.reqHint?'Table '+NUM[pt.req]+' ('+pt.req+')':this.shows(this.cur(pt).turn)?'Table '+NUM[pt.req]+', please.':'';bub(s,pt.x,pt.y-66);return;}
  if(!pt.tb)return;const x=pt.tb.x,y=pt.tb.y-31;
  if(pt.st==='ready')P.mark(c,'!',x,y,p,t);
  else if(pt.st==='bill')P.mark(c,'bill',x,y,p,t);
  else if(pt.st==='wait'&&!(pt.gap>0)){const m=this.cur(pt),many=this.ps.filter(q=>q.st==='wait'&&this.shows(this.cur(q).turn)).length>1,d=m.turn.word.drink;const s=say1(d),short=many||this.fl<330&&!demo&&this.p.y<this.sy+10|| /* a low screen: the long bubble would cover her at the counter */
   pt.tb.n%2===0&&textW(c,s,14)>124+2*Math.min(0,m.sx); /* a long sentence at a front table would cover the table beside it */
   bub(this.shows(m.turn)?(short?d.t:s):'',x+m.sx,y,{heart:m.turn.special});}
  else if(pt.st==='thanks')P.say(c,'Thank you!',x,y,{quiet:true,min:106});
 };
 /* what she carries, at her side (over her head it would cover the counter) */
 g.drawHeld=function(c,t){const p=this.p,h=p.hold;if(!h)return;const n=h.dirty||1,w=h.dirty?n*17+12:28,hit=(a,b)=>this.bubs.some(q=>q.x<b&&q.x+q.w>a&&q.y<p.y-33&&q.y+q.h>p.y-58),left=p.x>560||p.x>170&&hit(p.x+13,p.x+13+w)&&!hit(p.x-13-w,p.x-13),x=Math.round(p.x+(left?-1:1)*(13+w/2)),y=Math.round(p.y-56-hopY(p.hop)*1.5);
  panel(c,x-w/2,y,w,27,'#ffffff');
  if(h.bill){P.bill(c,x-6,y+4);return;}
  if(h.dirty){for(let i=0;i<n;i++)dirty(c,x-w/2+8+i*17,y+7);return;}
  const d=this.cupDrink(h.cup);if(d){drinkAt(c,d,x-9,y+2);return;}
  /* not a drink yet: the cup with what is in it so far */
  const last=h.cup.length>1?{coffee:'#4a2612',tea:'#b5562e',milk:'#ffffff',water:'#9fd3e8',chocolate:'#5d3019',ice:'#d8f0f7',sugar:'#ffffff'}[h.cup.filter(i=>i!=='ice'&&i!=='sugar').pop()]:null;P.mug(c,x-9,y+2,last||null);
  const ins=h.cup.slice(1);if(ins.length){const iw=ins.length*18+6;const ix=left?x-16-iw:x+16;panel(c,ix,y+2,iw,23,P.CREAM);ins.forEach((id,i)=>{const im=pic(card(id));if(im){c.imageSmoothingEnabled=true;c.drawImage(im,ix+3+i*18,y+4,16,16);c.imageSmoothingEnabled=false;}});}
 };
 /* a 3-star round moves her up a level: more drinks next time */
 g.onResult=function(res){this.news='';if(this.rt.auto)return;if(res.stars>=3&&!res.failed&&this.level<MAXLVL){saveLevel(this.level+1);this.news='Level '+(this.level+1)+': new drinks!';}};
 /* every line the customers say, for the voice builder (tools/minigame-lines.js) */
 g.allLines=function(){const out=DRINKS.map(d=>['nar',say1(d)]);[1,2,3,4].forEach(n=>out.push(['nar','Table '+NUM[n]+', please.']));out.push(['nar','The bill, please.']);return out;};
 return g;
});
})();
