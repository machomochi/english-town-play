/* EnglishTown mini-game: Barista Rush (cafe). She runs a small cafe shift.
   A customer at the door says which table they want ("Table two, please."): she walks them there.
   At the table they order a drink ("A milk tea, please."): she makes it from ingredients at the back counter
   (cup, coffee, milk, water, tea, ice, sugar, chocolate), serves it, then brings the bill from the till.
   The rulebook's one written exception (plans/minigame-rulebook.md, Daniel 16 Dec: "a little bit complicated, like the
   pizza game"): several customers at once, a patience bar each (the runner's clockBar), its own menu levels and tips.
   The menu grows with her menu level: 3 drinks at level 1, 10 at level 4. The menu level lives in the main save,
   S.games.barista.menu (the old et.barista.level key on the device is read once, then dropped); a 3-star round moves
   her up. The shift level the runner gives (1 to 3, from the job or the save) makes customers less patient.
   Drinks are made of curriculum words only (latte, americano and mocha went on 16 Dec).
   On menu levels 1 and 2 the recipe shows at the bottom; from level 3 only as a hint (H) or after a mistake.
   Hearts go for English mistakes only: the wrong drink served, or a customer whose bar runs out. A cup spoiled with
   an ingredient nobody ordered is a slip (time, not a heart). Table numbers and ingredients are recorded (rt.test).
   Plan: Claude Doc "Barista Rush: make the drinks (plan)". Needs minigames.js loaded first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register)return;
const L=MiniGames.lib;
const {W,H,K,R,txt,wtxt,txtW,frame,glow,rnd,pick,shuffle,drawIcon,person,hopY,heart,keycap,Sound,PAL,CUST,bubble,bubbleW,moveToward,Px}=L;

/* ---------------- pictures drawn in code (12 x 12 grid, scale s) ---------------- */
const P=(c,x,y,s,gx,gy,w,h,col)=>R(c,x+gx*s,y+gy*s,w*s,h*s,col);
function mug(c,x,y,s,liq,top,steam){
 if(steam){P(c,x,y,s,4,0,1,2,'#c9ced6');P(c,x,y,s,7,1,1,2,'#c9ced6');}
 P(c,x,y,s,1,3,9,8,K);P(c,x,y,s,2,4,7,6,'#f7f7f5');P(c,x,y,s,10,5,2,1,K);P(c,x,y,s,11,5,1,4,K);P(c,x,y,s,10,8,2,1,K);
 if(liq)P(c,x,y,s,2,4,7,2,liq);
 if(top==='foam'){P(c,x,y,s,3,4,5,1,'#f4ecd8');P(c,x,y,s,5,5,1,1,'#f4ecd8');}
 if(top==='cream'){P(c,x,y,s,2,2,7,2,K);P(c,x,y,s,3,2,5,2,'#fdf8ec');P(c,x,y,s,4,1,3,1,'#fdf8ec');}
 P(c,x,y,s,0,11,12,1,K);
}
function glass(c,x,y,s,liq,top){
 P(c,x,y,s,2,1,8,11,K);P(c,x,y,s,3,2,6,9,'#dff3fb');if(liq)P(c,x,y,s,3,5,6,6,liq);
 if(top==='foam')P(c,x,y,s,3,5,6,1,'#f4ecd8');
 P(c,x,y,s,4,3,2,2,'#ffffff');P(c,x,y,s,6,7,2,2,'#eefaff');P(c,x,y,s,4,8,2,2,'#eefaff');P(c,x,y,s,8,0,1,5,'#d2483c');
}
const PIC={
 cup:(c,x,y,s)=>{mug(c,x,y,s,null,null,false);P(c,x,y,s,2,4,7,1,'#e3e0da');},
 ice:(c,x,y,s)=>{for(const [gx,gy] of [[1,5],[6,4],[3,1]]){P(c,x,y,s,gx,gy,5,5,K);P(c,x,y,s,gx+1,gy+1,3,3,'#bfe3f2');P(c,x,y,s,gx+1,gy+1,1,1,'#ffffff');}},
 sugar:(c,x,y,s)=>{P(c,x,y,s,2,2,8,9,K);P(c,x,y,s,3,3,6,7,'#eef1f4');P(c,x,y,s,2,1,8,2,K);P(c,x,y,s,3,1,6,1,'#9aa3ad');
  for(const [gx,gy] of [[3,6],[6,6],[4,4]]){P(c,x,y,s,gx,gy,3,3,'#ffffff');P(c,x,y,s,gx+2,gy,1,3,'#d9dde2');}},
 chocolate:(c,x,y,s)=>{P(c,x,y,s,1,2,10,9,K);P(c,x,y,s,2,3,8,7,'#6b3f22');for(const gx of [4,7])P(c,x,y,s,gx,3,1,7,'#4a2c18');P(c,x,y,s,2,6,8,1,'#4a2c18');P(c,x,y,s,2,3,2,1,'#8a5a32');},
 bill:(c,x,y,s)=>{P(c,x,y,s,2,0,8,12,K);P(c,x,y,s,3,1,6,10,'#ffffff');for(let i=0;i<4;i++)P(c,x,y,s,4,2+i*2,i===3?2:4,1,'#9aa3ad');P(c,x,y,s,7,8,1,2,'#2f8f73');},
 /* a used cup left on a table: empty, a brown ring inside, a drip down the side */
 dirty:(c,x,y,s)=>{mug(c,x,y,s,null,null,false);P(c,x,y,s,2,4,7,1,'#8a5a32');P(c,x,y,s,3,5,2,1,'#a87a4c');P(c,x,y,s,6,6,1,3,'#8a5a32');},
 sink:(c,x,y,s)=>{P(c,x,y,s,0,5,12,7,K);P(c,x,y,s,1,6,10,5,'#c9ced6');P(c,x,y,s,2,6,8,3,'#8fb8cf');P(c,x,y,s,5,0,2,6,K);P(c,x,y,s,5,0,5,2,K);P(c,x,y,s,9,2,1,2,'#5fa8d3');},
 /* the upgrades */
 shoes:(c,x,y,s)=>{P(c,x,y,s,1,4,7,6,K);P(c,x,y,s,1,7,11,4,K);P(c,x,y,s,2,5,5,4,'#d2483c');P(c,x,y,s,2,8,9,1,'#d2483c');P(c,x,y,s,1,10,11,1,'#ffffff');P(c,x,y,s,3,6,3,1,'#ffffff');P(c,x,y,s,8,8,2,1,'#ffffff');},
 tray:(c,x,y,s)=>{P(c,x,y,s,0,8,12,3,K);P(c,x,y,s,1,9,10,1,'#c9ced6');mug(c,x+1*s,y+2*s,s*0.5,null,null,false);mug(c,x+6*s,y+2*s,s*0.5,null,null,false);},
 music:(c,x,y,s)=>{P(c,x,y,s,4,1,7,2,K);P(c,x,y,s,4,1,1,8,K);P(c,x,y,s,10,1,1,7,K);P(c,x,y,s,1,8,4,3,K);P(c,x,y,s,7,7,4,3,K);P(c,x,y,s,2,9,2,1,'#f2b632');P(c,x,y,s,8,8,2,1,'#f2b632');}
};

/* ---------------- the menu ---------------- */
/* recipes: order does not matter, but every drink starts with a cup */
const DRINKS=[
 {id:'coffee',t:'coffee',lvl:1,rec:['cup','coffee'],liq:'#4a2c18',steam:true},
 {id:'tea',t:'tea',lvl:1,rec:['cup','water','tea'],liq:'#b5562e',steam:true},
 {id:'milk',t:'milk',lvl:1,rec:['cup','milk'],liq:'#fbfaf6',steam:false},
 {id:'iced coffee',t:'iced coffee',lvl:2,rec:['cup','coffee','ice'],liq:'#4a2c18',glass:true},
 {id:'hot chocolate',t:'hot chocolate',lvl:2,rec:['cup','milk','chocolate'],liq:'#6b3f22',top:'cream',steam:true},
 {id:'milk tea',t:'milk tea',lvl:3,rec:['cup','tea','milk','sugar'],liq:'#d2a679',steam:true},
 {id:'sweet tea',t:'sweet tea',lvl:3,rec:['cup','water','tea','sugar'],liq:'#c06a3a',steam:true},
 {id:'iced tea',t:'iced tea',lvl:4,rec:['cup','water','tea','ice'],liq:'#b5562e',glass:true},
 {id:'iced milk tea',t:'iced milk tea',lvl:4,rec:['cup','tea','milk','sugar','ice'],liq:'#d2a679',glass:true},
 {id:'iced chocolate',t:'iced chocolate',lvl:4,rec:['cup','milk','chocolate','ice'],liq:'#6b3f22',top:'cream',glass:true}
];
const DRINK={};DRINKS.forEach(d=>{DRINK[d.id]=d;d.draw=(c,x,y,s)=>(d.glass?glass:mug)(c,x,y,s,d.liq,d.top,d.steam);});
const ING_ORDER=['cup','coffee','milk','water','tea','ice','sugar','chocolate'];
const TABLES_AT=[2,3,4,4],MAXLVL=4,LVKEY='et.barista.level';
/* the cafe gets better as she levels up: faster shoes (level 2), a tray for two used cups (level 3), music that keeps
   customers patient longer (level 4). Used cups left on tables start at level 2: a table must be cleared before the next customer sits. */
const UPS=[{id:'shoes',lvl:2},{id:'tray',lvl:3},{id:'music',lvl:4}];
const NUM=['zero','one','two','three','four'];
const sameSet=(a,b)=>a.length===b.length&&a.every(x=>b.indexOf(x)>=0);
const fits=(cup,rec)=>cup.every(x=>rec.indexOf(x)>=0);
const say1=d=>(d.id==='milk'||d.id==='water'?'':'A ')+(d.id==='milk'||d.id==='water'?d.t.charAt(0).toUpperCase()+d.t.slice(1):d.t)+', please.';
function ingWord(id){const D=window.DATA&&window.DATA.WORDS;if(PIC[id])return {id:'ing-'+id,t:id,draw:PIC[id]};return Object.assign({},D&&D[id]?D[id]:{id,t:id});}
/* the menu level, in the main save: S.games.barista.menu (the runner makes S.games.barista before makeWords runs).
   The old device key et.barista.level is read once, moved into the save and dropped. Without a save (a test page) it is 1. */
function menuSave(){try{const E=window.ET,S=E&&E.S&&E.S(),g=S&&S.games&&S.games.barista;return g&&typeof g==='object'?g:null;}catch(e){return null;}}
function readLevel(){const g=menuSave();if(!g)return 1;
 if(!(g.menu>=1)){let old=0;try{old=parseInt(window.localStorage.getItem(LVKEY),10)||0;window.localStorage.removeItem(LVKEY);}catch(e){}g.menu=old>=1&&old<=MAXLVL?old:1;}
 return Math.max(1,Math.min(MAXLVL,g.menu|0));}
function saveLevel(v){const g=menuSave();if(!g)return;g.menu=v;try{const E=window.ET;if(E&&E.save)E.save();}catch(e){}}

/* layout (logical 320 x 180) */
let roomPic=null;
function room(){if(!roomPic){roomPic=new Image();roomPic.onerror=()=>{roomPic.bad=1;};roomPic.src='assets/world/barista-cafe.png';}return roomPic.complete&&roomPic.naturalWidth&&!roomPic.bad?roomPic:null;}
const COUNTER_Y=56,TOP_Y=64,BOT_Y=174,TILL={x:292,y:118},BIN={x:300,y:76},DOOR_Y=86; // BIN is the sink: used cups and spoiled drinks go there
const TABLE_POS=[{x:118,y:104},{x:206,y:104},{x:118,y:150},{x:206,y:150}];
const QUEUE=[{x:30,y:92},{x:30,y:118},{x:30,y:144}];

MiniGames.register('barista',function(){
 const g={cfg:{warm:2,rush:5},minWords:3,maxWords:10,title:'BARISTA RUSH',card:{art:'barista',face:'assets/characters/spring-barista.png',host:'Ben',goal:'Pick a drink. Serve the customers.'},accepts:w=>!!DRINK[w.id],concurrent:true};
 /* the drinks on her menu become the round's words; the newest level's drinks count as new */
 g.makeWords=function(list,ctx,opts){
  const lv=Math.max(1,Math.min(MAXLVL,(ctx&&ctx.baristaLevel)|0||readLevel()));g.level=lv;
  return DRINKS.filter(d=>d.lvl<=lv).map(d=>({id:d.id,t:d.t,draw:d.draw,isNew:d.lvl===lv&&lv>1||lv===1&&d.id==='coffee',drink:d}));
 };
 g.init=function(rt){
  this.rt=rt;this.level=g.level||1;
  const need=new Set(['cup']);rt.words.forEach(w=>w.drink.rec.forEach(i=>need.add(i)));
  const ids=ING_ORDER.filter(i=>need.has(i)),n=ids.length,x0=66,x1=268,sw=(x1-x0)/n; /* from x 66: clear of the R and H keys (rulebook frame), to 268: clear of the counter */
  this.st=ids.map((id,i)=>({id,w:ingWord(id),x:Math.round(x0+sw*(i+0.5)),hop:0}));this.sw=sw;
  this.tables=TABLE_POS.slice(0,TABLES_AT[this.level-1]).map((p,i)=>({n:i+1,x:p.x,y:p.y,cu:null}));
  this.tables.forEach(tb=>{tb.dirty=false;});
  this.ups=UPS.filter(u=>u.lvl<=this.level).map(u=>u.id);const has=id=>this.ups.indexOf(id)>=0;
  this.walk=has('shoes')?118:95;this.trayN=has('tray')?2:1;this.patMul=has('music')?1.2:1;this.dirtyOn=this.level>=2;
  this.p={x:160,y:76,face:1,step:0,hop:0,hold:null,lead:null};
  this.cs=[];this.spawnT=0.4;this.autoT=0;this.chain={kind:'',n:0};this.flash=null;this.goals=[];this.sinkN=0;
 };
 g.begin=function(){this.spawnT=0.3;};
 g.drawHelp=function(c,t){
  /* customer -> table -> cup + coffee -> serve, then the menu of this level */
  person(c,86,92,CUST[0],0,true);txt(c,'→',98,84,K,13.5);
  R(c,106,82,20,8,K);R(c,107,83,18,6,'#a8743f');frame(c,110,73,12,11,'#fff');txt(c,'2',116,78.5,K,9);
  txt(c,'→',134,84,K,13.5);drawIcon(c,{draw:PIC.cup},142,77,1);txt(c,'+',158,83,K,9);drawIcon(c,{id:'coffee',t:'coffee'},162,77,1);txt(c,'→',184,84,K,13.5);DRINK.coffee.draw(c,192,77,1);
  txt(c,'→',212,84,K,13.5);drawIcon(c,{draw:PIC.bill},220,77,1);
  const ws=this.rt.words;wtxt(c,'Level '+this.level,160,100,'#8a5a32',9);
  ws.forEach((w,i)=>w.draw(c,160-ws.length*7+i*14,104,1));
  ['W','A','S','D'].forEach((k,i)=>keycap(c,88+i*16,118,k,false,false,t));
  /* from level 2: used cups go to the sink; the newest upgrade */
  if(this.dirtyOn){PIC.dirty(c,176,113,1);txt(c,'→',194,119,K,13.5);PIC.sink(c,202,113,1);}
  const up=UPS.find(u=>u.lvl===this.level);if(up){PIC[up.id](c,230,111,1.25);wtxt(c,up.id,238,131,'#8a5a32',9);}
 };

 /* ---------------- helpers ---------------- */
 g.stationNear=function(){const p=this.p;if(Math.abs(BIN.x-p.x)<14&&Math.abs(BIN.y-p.y)<16)return {id:'bin',x:BIN.x};
  if(p.y>TOP_Y+8)return null;let best=null,bd=this.sw/2+2;for(const s of this.st){const d=Math.abs(s.x-p.x);if(d<bd){bd=d;best=s;}}return best;};
 g.near=function(x,y,r){const p=this.p;return Math.hypot(p.x-x,p.y-y)<(r||24);};
 g.tableNear=function(){let best=null,bd=30;for(const tb of this.tables){const d=Math.hypot(this.p.x-tb.x,this.p.y-tb.y);if(d<bd){bd=d;best=tb;}}return best;};
 g.queue=function(){return this.cs.filter(cu=>cu.state==='queue'||cu.state==='walkin').sort((a,b)=>a.qi-b.qi);};
 g.orders=function(){return this.cs.filter(cu=>cu.state==='wait').sort((a,b)=>a.since-b.since);};
 g.freeTables=function(){return this.tables.filter(tb=>!tb.cu&&!tb.dirty);};
 /* the order she is making: the oldest waiting order her cup still fits */
 g.focus=function(){const os=this.orders(),cup=this.p.hold&&this.p.hold.cup;if(cup){const f=os.find(o=>fits(cup,o.turn.word.drink.rec));if(f)return f;}return os[0]||null;};
 g.cupDrink=function(cup){return DRINKS.find(d=>sameSet(d.rec,cup))||null;};
 g.showRecipe=function(o){if(!o)return false;const t=o.turn;return this.level<=2||t.hint||t.demo||this.rt.dir.slow||t.special&&this.level<=3;};
 g.chainStep=function(kind,x,y){const ch=this.chain;if(ch.kind===kind)ch.n++;else{ch.kind=kind;ch.n=1;}
  if(ch.n===3){ch.n=0;this.rt.addCoins(x,y,1);this.rt.caption('Chain! +1',1.2);}};
 /* patience: the shift level (the runner's 1 to 3: a busier shift from the job, or her saved level) makes customers less patient */
 g.patBase=function(t){return t.demo?999:({warm:42,new:34,again:34,rush:26,finale:30}[t.phase]||32)*(this.level>=3?1.1:1)*[1,1,0.9,0.8][this.rt.level|0||1];};
 g.spawn=function(){
  const rt=this.rt,t=rt.nextTurn();if(!t)return;
  const kind=t.special?'bf':pick(['student','office','grandma']);
  let pal=t.special?PAL.bf:Object.assign({},pick(CUST));if(kind==='grandma')pal.h='#d9d9d9';if(kind==='office'){pal.p='#3a3f4a';pal.b='#2b2b2b';}
  const mult=(kind==='office'?0.75:kind==='grandma'?1.4:1)*this.patMul;
  const qi=(this.qn=(this.qn|0)+1);
  this.cs.push({turn:t,kind,pal,x:-12,y:DOOR_Y,state:'walkin',qi,pat:1,patMax:this.patBase(t)*mult/rt.speed()*(rt.dir.slow?1.5:1),mult,
   hop:0,shake:0,t:0,step:0,req:0,reqHint:false,table:null,face:1,since:0});
 };
 g.leave=function(cu,angry){
  const rt=this.rt;if(cu.table){if(this.dirtyOn&&cu.served)cu.table.dirty=true;cu.table.cu=null;cu.table=null;}if(this.p.lead===cu)this.p.lead=null;
  if(angry){rt.markMiss(cu.turn);cu.turn.hint=true;Sound.wrong();rt.parts.push(new Px(cu.x,cu.y-16,0,-20,0.5,'#9aa3ad'));}
  if(!cu.turn.done)rt.endTurn(cu.turn);
  cu.state=angry?'angry':'leave';cu.t=0;
 };
 g.refill=function(cu,v){cu.pat=Math.min(1,cu.pat+(v||0.35));};

 /* ---------------- actions ---------------- */
 g.onHear=function(){
  const p=this.p,rt=this.rt;
  if(p.lead){rt.say('Table '+NUM[p.lead.req]+', please.',rt.dir.slow);p.lead.hop=0.3;return;}
  let best=null,bd=1e9;for(const cu of this.cs){if(cu.state!=='wait'&&cu.state!=='queue')continue;const d=Math.hypot(cu.x-p.x,cu.y-p.y);if(d<bd){bd=d;best=cu;}}
  if(best){best.hop=0.3;if(best.state==='wait')rt.say(say1(best.turn.word.drink),rt.dir.slow);}
 };
 g.onHint=function(){
  const p=this.p,rt=this.rt;
  if(p.lead){if(!p.lead.reqHint){p.lead.reqHint=true;Sound.pop();}return;}
  const f=this.focus();if(f){rt.hint(f.turn);}
 };
 g.onAct=function(){
  const rt=this.rt,p=this.p;
  const s=this.stationNear();
  if(s){
   if(s.id==='bin'){if(!p.hold)return;
    if(p.hold.dirty){this.sinkN=Math.min(3,this.sinkN+p.hold.dirty);p.hold=null;p.hop=0.3;Sound.place();for(let i=0;i<6;i++)rt.parts.push(new Px(BIN.x,BIN.y-10,rnd(-25,25),rnd(-45,-15),0.35,'#8fd3f0'));}
    else{p.hold=null;rt.poof(BIN.x,BIN.y-8);}
    return;}
   if(p.lead){Sound.boing&&Sound.boing();return;}
   if(s.id==='cup'){if(!p.hold){p.hold={cup:['cup']};p.hop=0.3;s.hop=0.3;Sound.pick();this.chainStep('make',s.x,40);}else Sound.boing();return;}
   if(!p.hold||!p.hold.cup){Sound.boing();this.flash={id:'cup',t:0.8};return;}
   const cup=p.hold.cup;if(cup.indexOf(s.id)>=0){Sound.boing();return;}
   const os=this.orders();if(!os.length){Sound.boing();return;}
   const next=cup.concat([s.id]);
   if(os.some(o=>fits(next,o.turn.word.drink.rec))){p.hold.cup=next;p.hop=0.3;s.hop=0.3;Sound.place();
    for(let i=0;i<5;i++)rt.parts.push(new Px(s.x,44,rnd(-20,20),rnd(-40,-10),0.3,'#fdf8ec'));return;}
   /* an ingredient no waiting order has: the cup is spoiled */
   const f=this.focus();rt.fxWrong(p.x,p.y-22);p.hold=null;rt.poof(p.x,p.y-24);
   for(let i=0;i<8;i++)rt.parts.push(new Px(p.x,p.y-20,rnd(-50,50),rnd(-60,0),0.4,'#8a5a32'));
   if(f){rt.slip(f.turn);f.turn.hint=true;} /* a slip of the hand: time, not a heart (the recipe shows again) */
   return;}
  /* the till: take a bill when someone asks for it */
  if(this.near(TILL.x,TILL.y,22)){if(!p.hold&&!p.lead&&this.cs.some(cu=>cu.state==='bill')){p.hold={bill:true};p.hop=0.3;Sound.pick();}else Sound.boing();return;}
  /* the door: walk the first customer in line to a table */
  const q=this.queue()[0];
  if(q&&q.state==='queue'&&this.near(q.x,q.y-6,22)){
   if(p.lead||p.hold){Sound.boing();return;}
   const free=this.freeTables();if(!free.length){Sound.boing();return;}
   q.req=pick(free).n;q.state='follow';q.hop=0.3;p.lead=q;this.refill(q,0.2);
   rt.say('Table '+NUM[q.req]+', please.',q.turn.slow||rt.dir.slow);if(q.turn.demo||rt.dir.slow)q.reqHint=true;
   this.chainStep('seat',q.x,q.y-20);return;}
  const tb=this.tableNear();if(!tb)return;
  if(p.lead){const cu=p.lead;
   if(!cu.tested){cu.tested=true;rt.test(NUM[cu.req],tb.n===cu.req);}
   if(tb.n===cu.req&&!tb.cu){tb.cu=cu;cu.table=tb;cu.state='sit';cu.t=0;p.lead=null;cu.x=tb.x+18;cu.y=tb.y+6;cu.face=-1;Sound.place();this.refill(cu,0.3);this.chainStep('seat',tb.x,tb.y-14);}
   else{cu.shake=0.3;cu.reqHint=true;Sound.wrong();rt.lockT=0.5;cu.pat=Math.max(0.05,cu.pat-0.15);}
   return;}
  if(tb.dirty&&!tb.cu){
   const n=p.hold&&p.hold.dirty||0;
   if((p.hold&&!n)||n>=this.trayN){Sound.boing();this.flash={id:'bin',t:0.8};return;}
   p.hold={dirty:n+1};tb.dirty=false;p.hop=0.3;Sound.pick();this.chainStep('clear',tb.x,tb.y-14);return;}
  const cu=tb.cu;if(!cu)return;
  if(cu.state==='ready'){cu.state='wait';cu.since=rt.t;cu.hop=0.3;this.refill(cu);rt.say(say1(cu.turn.word.drink),cu.turn.slow||rt.dir.slow);this.chainStep('order',tb.x,tb.y-14);return;}
  if(cu.state==='wait'&&p.hold&&p.hold.cup){
   const t=cu.turn,want=t.word.drink.rec;
   want.forEach(i=>{if(i!=='cup')rt.test(i,p.hold.cup.indexOf(i)>=0);});
   if(sameSet(p.hold.cup,want)){p.hold=null;rt.fxRight(cu.x,cu.y-20,0);if(t.special)rt.fxHearts(cu.x,cu.y-24);rt.endTurn(t);cu.served=true;cu.state='drink';cu.t=0;cu.hop=0.3;this.refill(cu,0.5);this.chainStep('serve',cu.x,cu.y-20);}
   else{rt.fxWrong(cu.x,cu.y-20);rt.markMiss(t);t.hint=true;p.hold=null;rt.poof(p.x,p.y-24);cu.shake=0.3;}
   return;}
  if(cu.state==='bill'&&p.hold&&p.hold.bill){p.hold=null;const t=cu.turn,tip=t.missed?1:(cu.pat>0.5?2:1)+(cu.kind==='office'?1:0)+(t.special?1:0);
   rt.addCoins(cu.x,cu.y-20,tip);Sound.coin();cu.thanks=1.2;this.leave(cu,false);this.chainStep('bill',cu.x,cu.y-20);return;}
 };

 /* ---------------- tap or click to go (like a restaurant rush game): tap a station, the sink, the till, a table or the
    customer at the door; she walks there and does it. Up to three taps wait in line, each marked with its number. ---------------- */
 g.tapPos=function(k){
  const at=tb=>({x:tb.x-16,y:tb.y+4});
  if(k.slice(0,3)==='st:'){const s=this.st.find(x=>x.id===k.slice(3));return s?{x:s.x,y:TOP_Y,mx:s.x,my:16}:null;}
  if(k==='sink')return {x:BIN.x,y:BIN.y,mx:BIN.x,my:BIN.y-24};
  if(k==='till')return {x:TILL.x-14,y:TILL.y,mx:TILL.x,my:TILL.y-24};
  if(k==='door'){const q=this.queue()[0];return q&&q.state==='queue'?{x:q.x+16,y:q.y,mx:q.x,my:q.y-30}:null;}
  if(k[0]==='t'){const tb=this.tables[+k.slice(1)-1];return tb?Object.assign(at(tb),{mx:tb.x,my:tb.y-26}):null;}
  return null;
 };
 g.tapKey=function(x,y){
  if(y<COUNTER_Y+2&&y>18){let best=null,bd=this.sw/2;for(const s of this.st){const d=Math.abs(s.x-x);if(d<bd){bd=d;best=s;}}if(best)return 'st:'+best.id;}
  if(Math.abs(x-BIN.x)<14&&y>BIN.y-22&&y<BIN.y+10)return 'sink';
  if(Math.abs(x-TILL.x)<17&&y>TILL.y-20&&y<TILL.y+14)return 'till';
  for(const tb of this.tables)if(x>tb.x-22&&x<tb.x+26&&y>tb.y-30&&y<tb.y+12)return 't'+tb.n;
  const q=this.queue()[0];if(q&&q.state==='queue'&&Math.abs(x-q.x)<13&&y>q.y-26&&y<q.y+6)return 'door';
  return null;
 };
 g.onTap=function(x,y){
  const k=this.tapKey(x,y);if(!k||!this.tapPos(k))return false;
  const last=this.goals[this.goals.length-1];if(last===k)return true;
  if(this.goals.length>=3){Sound.boing();return true;}
  this.goals.push(k);Sound.pop&&Sound.pop();return true;
 };
 g.walkGoals=function(dt){
  while(this.goals.length&&!this.tapPos(this.goals[0]))this.goals.shift();
  if(!this.goals.length||this.rt.lockT>0)return;
  const pos=this.tapPos(this.goals[0]);
  if(moveToward(this.p,pos.x,pos.y,this.walk,dt)){this.goals.shift();this.onAct();}
 };

 /* ---------------- update ---------------- */
 g.update=function(dt){
  const rt=this.rt,p=this.p,sp=rt.speed();
  if(p.hop>0)p.hop-=dt;for(const s of this.st)if(s.hop>0)s.hop-=dt;if(this.flash&&(this.flash.t-=dt)<=0)this.flash=null;
  /* new customers: one at a time while she learns (and only one while the demo runs), up to the number of tables */
  const active=this.cs.filter(cu=>cu.state!=='leave'&&cu.state!=='angry');
  const demoOn=active.some(cu=>cu.turn.demo);
  const cap=demoOn?1:rt.dir.slow?1:Math.min(this.tables.length,(()=>{const nx=rt.dir.q[0],ph=nx?nx.phase:'finale';return ph==='warm'?1:ph==='new'||ph==='again'?2:this.tables.length;})());
  if(!rt.noMore){
   if(!active.length)this.spawnT=Math.min(this.spawnT,0.5);
   this.spawnT-=dt*sp;
   if(this.spawnT<=0&&active.length<cap&&this.queue().length<QUEUE.length){this.spawn();const ph=rt.turn&&rt.turn.phase;this.spawnT=(ph==='rush'||ph==='finale')?7:11;}
  }else if(!active.length)rt.endRound();
  /* customers */
  const q=this.queue();
  for(const cu of this.cs){cu.t+=dt;if(cu.hop>0)cu.hop-=dt;if(cu.shake>0)cu.shake-=dt;if(cu.thanks>0)cu.thanks-=dt;
   const drains=cu.state==='queue'||cu.state==='ready'||cu.state==='wait'||cu.state==='bill';
   if(drains&&!cu.turn.demo){cu.pat-=dt/cu.patMax;if(cu.pat<=0){cu.pat=0;this.leave(cu,true);continue;}}
   if(cu.state==='walkin'||cu.state==='queue'){const i=q.indexOf(cu),spot=QUEUE[Math.max(0,i)];
    if(moveToward(cu,spot.x,spot.y,50,dt)){if(cu.state==='walkin'){cu.state='queue';cu.hop=0.3;}}}
   else if(cu.state==='follow'){const tx=p.x-10*(p.face||1),ty=p.y+2;if(Math.hypot(tx-cu.x,ty-cu.y)>4)moveToward(cu,tx,ty,95,dt);}
   else if(cu.state==='sit'){if(cu.t>1.4){cu.state='ready';cu.t=0;cu.hop=0.3;Sound.pop();}}
   else if(cu.state==='drink'){if(cu.t>2.6){cu.state='bill';cu.t=0;cu.hop=0.3;rt.say('The bill, please.');}}
   else if(cu.state==='leave'||cu.state==='angry'){moveToward(cu,-16,DOOR_Y,cu.state==='angry'?110:70,dt);}
  }
  this.cs=this.cs.filter(cu=>!((cu.state==='leave'||cu.state==='angry')&&cu.x<-12&&!(cu.thanks>0)));
  /* her */
  if(rt.isAuto()){this.goals=[];this.autopilot(dt);}
  else{let dx=(rt.held('right')?1:0)-(rt.held('left')?1:0),dy=(rt.held('down')?1:0)-(rt.held('up')?1:0);
   if(dx||dy){this.goals=[];if(dx&&dy){dx*=0.707;dy*=0.707;}const v=this.walk*dt;p.x+=dx*v;p.y+=dy*v;if(dx)p.face=dx<0?-1:1;p.step+=dt*8;}
   else this.walkGoals(dt);}
  p.x=Math.max(14,Math.min(312,p.x));p.y=Math.max(TOP_Y,Math.min(BOT_Y,p.y));
 };

 /* ---------------- autopilot (the demo and the checks) ---------------- */
 g.botGoal=function(){
  const p=this.p,rt=this.rt;
  const at=tb=>({x:tb.x-16,y:tb.y+4});
  if(p.hold&&p.hold.dirty){if(p.hold.dirty<this.trayN){const d=this.tables.find(tb=>tb.dirty&&!tb.cu);if(d)return at(d);}return {x:BIN.x,y:BIN.y};}
  const dirty=this.tables.find(tb=>tb.dirty&&!tb.cu);
  if(p.hold&&p.hold.bill){const cu=this.cs.find(c=>c.state==='bill');return cu?at(cu.table):{x:BIN.x,y:BIN.y};}
  if(p.lead){const cu=p.lead;let tb=this.tables[cu.req-1];
   if(rt.auto&&rt.err&&!cu.botErr&&!cu.turn.missed){cu.botErr=true;if(Math.random()<rt.err){const o=this.tables.filter(x=>x!==tb);if(o.length)tb=pick(o);}}
   return at(tb);}
  if(p.hold&&p.hold.cup){const cup=p.hold.cup,os=this.orders();
   const done=os.find(o=>sameSet(cup,o.turn.word.drink.rec));if(done)return at(done.table);
   const f=os.find(o=>fits(cup,o.turn.word.drink.rec));if(!f)return {x:BIN.x,y:BIN.y};
   let nextId=f.turn.word.drink.rec.find(i=>cup.indexOf(i)<0);
   if(rt.auto&&rt.err&&!f.botErr&&!f.turn.missed){f.botErr=true;if(Math.random()<rt.err){const o=this.st.filter(s=>s.id!=='cup'&&f.turn.word.drink.rec.indexOf(s.id)<0);if(o.length)nextId=pick(o).id;}}
   const s=this.st.find(x=>x.id===nextId);return {x:s.x,y:TOP_Y};}
  const bill=this.cs.find(c=>c.state==='bill');if(bill)return {x:TILL.x-14,y:TILL.y};
  const ready=this.cs.filter(c=>c.state==='ready').sort((a,b)=>a.pat-b.pat)[0];if(ready)return at(ready.table);
  if(dirty&&!p.hold&&this.queue().length&&!this.freeTables().length)return at(dirty);
  if(this.orders().length){const s=this.st.find(x=>x.id==='cup');return {x:s.x,y:TOP_Y};}
  const q=this.queue()[0];if(q&&q.state==='queue'&&this.freeTables().length)return {x:q.x+16,y:q.y};
  if(dirty&&!p.hold)return at(dirty);
  return null;
 };
 g.autopilot=function(dt){
  const p=this.p,rt=this.rt;this.autoT-=dt;if(this.autoT>0)return;
  const goal=this.botGoal();if(!goal)return;
  const demo=rt.turn&&rt.turn.demo;
  if(moveToward(p,goal.x,goal.y,(demo?70:this.walk*1.05)*(rt.auto?1.15:1),dt)){this.autoT=demo?0.5:0.15;
   this.onAct();}
 };

 /* ---------------- drawing ---------------- */
 g.draw=function(c,t){
  const rt=this.rt,p=this.p;
  this.drawRoom(c,t);
  /* stations: each ingredient in a tile with its written name */
  const f=this.focus(),showRec=this.showRecipe(f),cup=p.hold&&p.hold.cup;
  /* on level 1, in the demo, when she struggles or asked for a hint: the next station glows */
  const guide=f&&showRec&&(this.level===1||f.turn.demo||rt.dir.slow||f.turn.hint),nextId=!guide?null:!cup?(p.hold?null:'cup'):f.turn.word.drink.rec.find(i=>cup.indexOf(i)<0);
  const tw=Math.min(26,Math.floor(this.sw)-1),isc=(tw-2)/12; /* eight stations: tiles of 24 */
  for(const s of this.st){const hy=hopY(s.hop),x=Math.round(s.x-tw/2);
   frame(c,x,48-tw-hy,tw,tw,'#f4ecd8');drawIcon(c,s.w,x+1,49-tw-hy,isc);
   /* the names at 9 px (rulebook: nothing under 9); every other one sits a row lower so long words don't touch */
   const si=this.st.indexOf(s),ly=COUNTER_Y-10+(si%2?10:0),lw=Math.max(24,Math.ceil(txtW(c,s.id,9,true))+6);frame(c,s.x-lw/2,ly,lw,11,'#fdf8ec');wtxt(c,s.id,s.x,ly+5.5,K,9);
   const lit=(this.flash&&this.flash.id===s.id)||nextId===s.id;
   if(lit)glow(c,x-1,47-tw-hy,tw+2,tw+12,t);}
  /* bin and till */
  /* the sink: a cabinet with a steel basin and a tap; used cups pile up in it */
  {const x=BIN.x,y=BIN.y;R(c,x-12,y-14,24,18,K);R(c,x-11,y-13,22,16,'#8a5a32');R(c,x-11,y-13,22,4,'#c9ced6');R(c,x-9,y-12,18,2,'#8fb8cf');R(c,x-1,y-6,2,6,'#6b3f22');
   R(c,x-2,y-22,3,9,K);R(c,x-2,y-22,9,3,K);R(c,x+5,y-20,2,3,K);R(c,x-1,y-21,1,7,'#c9ced6');
   for(let i=0;i<this.sinkN;i++)PIC.dirty(c,x-10+i*6,y-20+(i%2),0.5);
   const lw=26;frame(c,x-lw/2,y+5,lw,11,'#fdf8ec');wtxt(c,'sink',x,y+10.5,K,9);
   const hd=p.hold&&p.hold.dirty,fl=this.flash&&this.flash.id==='bin';if(hd||fl)glow(c,x-14,y-24,28,40,t);}
  R(c,TILL.x-14,TILL.y-6,28,18,K);R(c,TILL.x-13,TILL.y-5,26,16,'#6b3a1e');R(c,TILL.x-13,TILL.y-5,26,2,'#b0783f');for(let i=0;i<3;i++)R(c,TILL.x-11+i*9,TILL.y-1,7,10,'#5a301a');
  R(c,TILL.x-10,TILL.y-16,20,11,K);R(c,TILL.x-9,TILL.y-15,18,9,'#c8963e');R(c,TILL.x-9,TILL.y-15,18,1,'#f0c870');R(c,TILL.x-7,TILL.y-14,10,4,'#2f3a2c');R(c,TILL.x-6,TILL.y-13,6,2,'#9fe0b8');R(c,TILL.x+5,TILL.y-13,3,2,'#fff2c5');
  if(this.cs.some(cu=>cu.state==='bill')&&!(p.hold&&p.hold.bill))glow(c,TILL.x-15,TILL.y-17,30,30,t);
  /* tables (drawn with the people, back to front) */
  const items=[];
  for(const tb of this.tables)items.push({y:tb.y,draw:()=>this.drawTable(c,tb,t)});
  for(const cu of this.cs)items.push({y:cu.y,draw:()=>{const sx=cu.x+(cu.shake>0?(Math.floor(cu.shake*40)%2?1:-1):0);
   person(c,sx,cu.y,cu.pal,hopY(cu.hop)+((cu.state==='walkin'||cu.state==='follow'||cu.state==='leave'||cu.state==='angry')?Math.floor(cu.t*8)%2:0),cu.face<0||cu.state==='leave'||cu.state==='angry',false);
   if(cu.state==='angry'){R(c,sx-6,cu.y-22,12,4,'#5a606c');R(c,sx-4,cu.y-24,8,3,'#5a606c');}}});
  items.push({y:p.y,draw:()=>{person(c,p.x,p.y,PAL.me,hopY(p.hop)+(Math.floor(p.step)%2),p.face<0,false);this.drawHeld(c,t);}});
  items.sort((a,b)=>a.y-b.y).forEach(it=>it.draw());
  /* bubbles and bars on top */
  for(const cu of this.cs)this.drawCustUI(c,cu,t);
  /* the recipe for the order she is making */
  if(f&&showRec)this.drawRecipe(c,f,t);
  /* where her taps will take her, numbered in order */
  this.goals.forEach((k,i)=>{const pos=this.tapPos(k);if(!pos)return;const y=pos.my-Math.round(Math.sin(t*6+i)*1);
   R(c,pos.mx-5,y-5,10,10,K);R(c,pos.mx-4,y-4,8,8,'#ffd43b');txt(c,String(i+1),pos.mx,y,K,9);});
  /* the upgrades she has */
  this.ups.forEach((id,i)=>{frame(c,252+i*16,163,15,15,'#fdf8ec');PIC[id](c,253.5+i*16,164.5,1);});
 };
 g.drawHeld=function(c,t){const p=this.p,h=p.hold;if(!h)return;const y=p.y-30-hopY(p.hop);
  if(h.bill){frame(c,p.x-8,y,16,16,'#fff');PIC.bill(c,p.x-6,y+2,1);return;}
  if(h.dirty){const w=h.dirty*13+3;frame(c,p.x-w/2,y,w,16,'#fff');for(let i=0;i<h.dirty;i++)PIC.dirty(c,p.x-w/2+2+i*13,y+2,1);return;}
  const d=this.cupDrink(h.cup);
  frame(c,p.x-8,y,16,16,'#fff');(d?d.draw:PIC.cup)(c,p.x-6,y+2,1);
  /* what is in the cup so far */
  const ins=h.cup.filter(i=>i!=='cup');if(ins.length&&!d){const w=ins.length*9+2;frame(c,p.x-w/2,y-10,w,10,'#fdf8ec');ins.forEach((id,i)=>{const s=this.st.find(x=>x.id===id);c.save();c.translate(p.x-w/2+1+i*9,y-9);c.scale(0.667,0.667);drawIcon(c,s.w,0,0,1);c.restore();});}
 };
 g.drawTable=function(c,tb,t){const x=tb.x,y=tb.y;
  if(room()){/* a round walnut café table with a lace mat and two red stools, to sit on the painted floor */
   c.globalAlpha=0.22;c.fillStyle='#4a2410';c.beginPath();c.ellipse(x,y+10,21,4,0,0,7);c.fill();c.globalAlpha=1;
   for(const sx of[x-18,x+18]){R(c,sx-1,y+4,1,6,'#4a2c18');R(c,sx+1,y+4,1,6,'#4a2c18');R(c,sx-4,y+1,9,4,K);R(c,sx-3,y+1,7,3,'#b8423a');R(c,sx-3,y+1,7,1,'#e07060');}
   R(c,x-1,y+3,3,7,'#3b2212');R(c,x-5,y+9,11,2,'#3b2212');
   R(c,x-11,y-7,22,1,K);R(c,x-13,y-6,26,8,K);R(c,x-11,y+2,22,1,K);
   R(c,x-12,y-6,24,7,'#7a4626');R(c,x-11,y-7+1,22,1,'#b0783f');R(c,x-12,y,24,1,'#5a301a');
   R(c,x-5,y-5,10,4,'#f3e4c4');R(c,x-4,y-5,8,1,'#fff6dc');}
  else{R(c,x-17,y+2,6,8,K);R(c,x-16,y+3,4,6,'#c08a4e');R(c,x+13,y+2,6,8,K);R(c,x+14,y+3,4,6,'#c08a4e');
  R(c,x-13,y-6,26,10,K);R(c,x-12,y-5,24,8,'#a8743f');R(c,x-12,y-5,24,2,'#c08a4e');R(c,x-2,y+4,4,6,K);}
  frame(c,x-6,y-16,12,11,'#fff');txt(c,String(tb.n),x,y-10.5,K,13.5);
  const lead=this.p.lead;if(lead&&(lead.reqHint)&&lead.req===tb.n)glow(c,x-14,y-17,28,28,t);
  if(tb.cu&&tb.cu.state==='drink'){const d=tb.cu.turn.word.drink;d.draw(c,x+2,y-8,0.75);}
  if(tb.dirty){PIC.dirty(c,x-2,y-9,0.75);
   /* someone is waiting at the door and no table is free: the used cups glow */
   if(!this.p.hold&&this.queue().some(q=>q.state==='queue')&&!this.freeTables().length)glow(c,x-14,y-17,28,28,t);}
 };
 g.drawCustUI=function(c,cu,t){
  const rt=this.rt,tt=cu.turn,top=cu.y-16;
  const bar=(bx,by,bw)=>{if(tt.demo)return;L.clockBar(c,bx,by-2,bw,Math.max(0,cu.pat));}; /* the runner's clock bar: same colours, same sums */
  if(cu.state==='queue'){bar(cu.x-9,top-6,18);}
  if(cu.state==='follow'){/* the table they asked for: written number early on, the digit as a hint, the speaker in the rush */
   const lis=!cu.reqHint&&!tt.text,bw=cu.reqHint?18:tt.text?Math.ceil(txtW(c,'table '+NUM[cu.req],9,true))+10:40,bh=lis?26:18,bx=Math.max(2,cu.x-bw/2),by=top-bh-6;
   frame(c,bx,by,bw,bh,'#fff');
   if(cu.reqHint)txt(c,String(cu.req),bx+bw/2,by+9,K,13.5);else if(tt.text)wtxt(c,'table '+NUM[cu.req],bx+bw/2,by+9,K,9);else L.listenIcon(c,bx+5,by+4,rt.speaking>0,rt.t);}
  if(cu.state==='ready'){frame(c,cu.x-5,top-16,10,13,'#fff');txt(c,'!',cu.x,top-9.5,'#d2483c',13.5);bar(cu.x-9,top-1,18);}
  if(cu.state==='wait'){const bw=bubbleW(c,tt),left=cu.x+8+bw>W-4,bx=left?cu.x-8-bw:cu.x+8,by=top-26;bubble(c,rt,bx,by,tt,!left);bar(bx,by-6,bw);}
  if(cu.state==='bill'){frame(c,cu.x+6,top-20,16,16,'#fff');PIC.bill(c,cu.x+8,top-18,1);bar(cu.x+6,top-26,16);}
  if(cu.thanks>0){const w=56,bx=Math.max(2,Math.min(W-w-2,cu.x-w/2));frame(c,bx,top-22,w,12,'#fdf8ec');wtxt(c,'Thank you!',bx+w/2,top-16,K,9);}
 };
 g.drawRecipe=function(c,f,t){
  const d=f.turn.word.drink,rec=d.rec,cup=this.p.hold&&this.p.hold.cup||[],n=rec.length,w=26+n*16+(n-1)*6,x=Math.round(160-w/2+20),y=161;
  frame(c,x,y,w,18,'#fdf8ec');d.draw(c,x+3,y+3,1);txt(c,'=',x+19,y+9,K,9);
  rec.forEach((id,i)=>{const s=this.st.find(q=>q.id===id),ix=x+24+i*22;if(i)txt(c,'+',ix-4,y+9,K,9);drawIcon(c,s.w,ix,y+3,1);
   if(cup.indexOf(id)>=0){R(c,ix+7,y+9,7,6,K);R(c,ix+8,y+10,5,4,'#2e9b57');}});
 };
 g.drawRoom=function(c,t){
  /* Francis's painted café (Daniel 16 Dec), baked to the game's size: assets/world/barista-cafe.png */
  const bg=room();if(bg){c.imageSmoothingEnabled=false;c.drawImage(bg,0,0,W,H);
   R(c,0,DOOR_Y-28,8,34,K);R(c,1,DOOR_Y-27,6,32,'#5a3a22');R(c,4,DOOR_Y-12,2,2,'#ffd43b');R(c,8,DOOR_Y+2,14,5,'#2f8f73');
   frame(c,9,DOOR_Y-31,30,11,'#fdf8ec');wtxt(c,'OPEN',24,DOOR_Y-25.5,'#2f8f73',9);return;}
  /* warm brick wall, lamps, a window with the street, the back counter */
  R(c,0,0,W,COUNTER_Y,'#8a5432');for(let y=4;y<COUNTER_Y-14;y+=6){R(c,0,y,W,1,'#7a4a2a');for(let x=((y/6)%2)*6;x<W;x+=12)R(c,x,y+1,1,5,'#7a4a2a');}
  R(c,0,0,W,3,'#4a2c18');
  R(c,0,COUNTER_Y-14,W,14,'#6b3f22');R(c,0,COUNTER_Y-14,W,2,'#c08a4e');R(c,0,COUNTER_Y,W,2,K);
  for(const lx of [60,160,260]){R(c,lx,0,1,5,K);R(c,lx-4,5,9,3,K);R(c,lx-3,6,7,1,'#f2b632');}
  R(c,3,4,46,11,K);R(c,4,5,44,9,'#1e1e1e');txt(c,'CAFE',26,10,'#ffd43b',9);
  /* floor: warm boards; the door on the left with a mat */
  for(let y=COUNTER_Y+2;y<H;y+=6){R(c,0,y,W,6,(y/6|0)%2?'#c79a68':'#bd905e');R(c,0,y+5,W,1,'#a87a4c');for(let x=((y*7)%40);x<W;x+=40)R(c,x,y,1,5,'#a87a4c');}
  R(c,0,DOOR_Y-28,8,34,K);R(c,1,DOOR_Y-27,6,32,'#5a3a22');R(c,4,DOOR_Y-12,2,2,'#ffd43b');R(c,8,DOOR_Y+2,14,5,'#2f8f73');
  frame(c,9,DOOR_Y-31,30,11,'#fdf8ec');wtxt(c,'OPEN',24,DOOR_Y-25.5,'#2f8f73',9);
  /* light from the lamps */
  for(const lx of [60,160,260]){c.globalAlpha=0.07;c.fillStyle='#ffd98a';c.beginPath();c.moveTo(lx-3,8);c.lineTo(lx+4,8);c.lineTo(lx+40,H);c.lineTo(lx-39,H);c.closePath();c.fill();c.globalAlpha=1;}
  /* a plant by the till */
  R(c,306,166,10,9,K);R(c,307,167,8,7,'#b5562e');R(c,304,154,14,13,'#1f5a22');R(c,306,152,10,10,'#2f7d32');
 };
 /* a 3-star round moves her up a level: more drinks next time */
 g.onResult=function(res){if(this.rt.auto)return;if(res.stars>=3&&!res.failed&&this.level<MAXLVL){saveLevel(this.level+1);this.rt.caption('Level '+(this.level+1)+': new drinks!',5);}};
 /* every line the customers say, for the voice builder (tools/minigame-lines.js) */
 g.allLines=function(){const out=DRINKS.map(d=>['nar',say1(d)]);[1,2,3,4].forEach(n=>out.push(['nar','Table '+NUM[n]+', please.']));out.push(['nar','The bill, please.']);return out;};
 return g;
});
})();
