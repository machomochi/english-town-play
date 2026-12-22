/* EnglishTown mini-game: Market Counter. Rebuilt 22 December 2026 as a money game: she takes the money at a shop counter.
   A customer puts something down, the keeper says the price ("Seven yuan, please."), and the customer lays money on the counter.
   She drags (or taps) coins and notes onto the money tray until it is exactly the price she heard, then rings "Done!".
   What is asked is always shown as a row of pictures on the counter, never explained:
     pay      [thing] = [tray]              from the customer's own money; there is always more than the price
     change   [note] - [thing] = [tray]     "Here's ten yuan.": the drawer opens and she gives the rest back
     two      [thing] + [thing] = [tray]    "That's four yuan. And this one is three yuan."
   A wrong total is the English mistake (a heart, once per customer): the money is counted out loud, coin by coin, and the keeper
   says what it is and what he wants ("That's eight yuan. Seven yuan, please."). Then she puts it right.
   Levels: 1 written, and a plate on the tray adds up for her; 2 written in the first half, no plate, some change; 3 voice only,
   change and two things. The line grows and the customers walk faster as the round speeds up.
   One game, seven counters, picked by the place that starts it (ctx.place, or the keeper's voice in a job): Old Town's noodle shop,
   fruit stand and fish stall (prices 3 to 10) and Market Lane's vegetables, fish, rice and tea restaurant (from 11: thirteen
   against thirty is the point there, so the money on the counter can always make both).
   Words: the numbers come from the curriculum by kind (takes), and so do the things each counter sells; SHOP only says which.
   Needs minigames.js, parts.js and stage.js first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,wood,plate,INK,GOLD,TEAL}=P;
/* a number word's value, from the word itself (one to a hundred) */
const VAL={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,
 sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90,hundred:100};
const val=w=>VAL[String(w&&(w.id||w)).toLowerCase()]|0,NAME={};Object.keys(VAL).forEach(k=>{NAME[VAL[k]]=k==='hundred'?'a hundred':k;});
const partner=v=>v>=13&&v<=19?(v-10)*10:v>=30&&v<=90&&v%10===0?v/10+10:0;   /* fourteen <-> forty */
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1),HER='nar';
/* the keepers: the same picture as in town. fig: a painted person; bust: Market Lane's keepers, who only have a portrait so far */
const A='assets/characters/',B='assets/world/';
const SHOP={
 noodles:{host:'Uncle Bo',voice:'unclebo',title:'NOODLE SHOP',fig:'figure-bo',bg:'kitchen-room',max:10,sells:'noodles rice soup chicken fish egg'},
 farmhouse:{host:'Farmer Jo',voice:'jo',title:'FRUIT STAND',fig:'figure-jo',bg:'bg-eggs',max:10,takes:['fruit'],must:'egg',sells:'egg apple banana orange grape pear peach lemon mango strawberry'},
 fish:{host:'Uncle Chan',voice:'chan',title:'FISH STALL',fig:'figure-chan',bg:'bg-fishing',sea:1,max:10,takes:['colour'],fish:1,sells:'red blue green yellow pink purple black white grey brown'},
 veg:{host:'Auntie Ping',voice:'ping',bust:'portrait-grandma',bg:'room-mart',max:20,sells:'cabbage mushroom cucumber garlic tofu tomato potato onion carrot corn'},
 fishmarket:{host:'Auntie Kam',voice:'kam',bust:'portrait-nurse',bg:'bg-fishing',sea:1,max:100,sells:'pork duck shrimp crab fish chicken'},
 rice:{host:'Mrs Choi',voice:'choi',bust:'portrait-grandma',bg:'room-mart',max:50,sells:'rice sugar salt noodles egg'},
 chaa:{host:'Fai',voice:'fai',bust:'portrait-waiter',bg:'kitchen-room',max:40,sells:'dumpling bun beef soup noodles rice'}};
const BYVOICE={};Object.keys(SHOP).forEach(k=>{BYVOICE[SHOP[k].voice]=k;});
const shopOf=ctx=>{ctx=ctx||{};const p=ctx.place||ctx.shop;return SHOP[p]?p:BYVOICE[ctx.voice]||'veg';};
/* the customers: the town's painted people, each with their own voice */
const FOLK=[['figure-lily','lily'],['figure-lau','lau'],['figure-mrslee','mrslee'],['figure-kwok','kwok'],['figure-chen','chen'],['figure-wu','wu'],['figure-fong','fong'],['figure-yip','yip']];
const thanks=v=>v==='wu'?'Thank you!':'Thank you so much!';
/* what is said about money; n is a value with a name */
const PRICE=[(n,v)=>"That's "+NAME[n]+(v==='fai'?' yuan, please.':' yuan.'),n=>cap(NAME[n])+' yuan, please.'];
const more=n=>'And this one is '+NAME[n]+' yuan.',here=n=>"Here's "+NAME[n]+' yuan.',MUCH="That's too much!",LESS="That's not enough!";
/* a colour at Uncle Chan's stall shows as the painted fish of that colour */
const asFish=w=>Object.assign(w,{draw:(c,x,y,s)=>{const im=pic(B+'fish-'+w.id+'.png');if(!im)return;const wd=12*s,h=wd*im.naturalHeight/im.naturalWidth;S.cover(c,im,x,Math.round(y+(12*s-h)/2),wd,h);}});

/* ---------- money: the pieces she plays with. A coin is a stepped pixel disc, a note a small printed sheet ---------- */
const COIN={1:{d:40,a:'#dfe6ea',b:'#b4c0c8',e:'#7d8b95',l:'#ffffff',t:'#33424c'},2:{d:43,a:'#f0b483',b:'#d08a52',e:'#94552a',l:'#ffe0c2',t:'#5a2c10'},5:{d:47,a:'#ffd95e',b:'#eeb02c',e:'#a86d10',l:'#fff6c4',t:'#6b4204'}};
const NOTE={10:{a:'#cfe4f2',b:'#8db8d8',t:'#22527a'},20:{a:'#f3dfc4',b:'#d3a472',t:'#7a4416'},50:{a:'#d4ecd2',b:'#87c08c',t:'#1f6638'},100:{a:'#f8d3cf',b:'#e09088',t:'#962a24'}};
const NW=78,NH=45,wide=v=>COIN[v]?COIN[v].d:NW,high=v=>COIN[v]?COIN[v].d:NH;
/* a disc made of 2-unit steps */
function disc(c,x,y,d,f){c.fillStyle=f;const r=d/2;for(let q=-r;q<r;q+=2){const m=q+1,w=Math.round(Math.sqrt(Math.max(0,r*r-m*m))/2)*2;c.fillRect(x-w,y+q,w*2,2.3);}}
function money(c,v,x,y,z,o){o=o||{};z=z||1;c.save();c.translate(x,y);c.scale(z,z);const k=COIN[v];
 if(k){const d=k.d;if(!o.flat){c.globalAlpha=0.3;disc(c,1,o.lift?10:4,d,'#1a0c05');c.globalAlpha=1;}
  disc(c,0,2,d,INK);disc(c,0,0,d,INK);disc(c,0,1,d-4,k.e);disc(c,0,-0.5,d-5,k.l);disc(c,0.6,0.6,d-6,k.b);disc(c,0,0,d-13,k.e);disc(c,0.6,0.8,d-15,k.a);
  R(c,-d*0.31,-d*0.27,4,2,k.l);R(c,-d*0.35,-d*0.2,2,5,k.l);text(c,String(v),0.5,1.5,28,k.t,'center','J');}
 else{const n=NOTE[v],w=NW,h=NH;if(!o.flat){c.globalAlpha=0.3;step(c,-w/2+1,-h/2+(o.lift?10:4),w,h,'#1a0c05');c.globalAlpha=1;}
  step(c,-w/2,-h/2,w,h,INK);R(c,-w/2+2,-h/2+2,w-4,h-4,'#fbfaf2');R(c,-w/2+4,-h/2+4,w-8,h-8,n.b);R(c,-w/2+6,-h/2+6,w-12,h-12,n.a);
  for(let i=0;i<5;i++){R(c,-w/2+8,-h/2+10+i*6,10,1.6,n.b);R(c,w/2-18,-h/2+10+i*6,10,1.6,n.b);}
  disc(c,0,0,33,n.b);disc(c,0,0,29,'#fbfaf2');text(c,String(v),0.5,1.5,v>99?22:28,n.t,'center','J');
  for(const a of[-1,1])for(const b of[-1,1])R(c,a*(w/2-9)-1.5,b*(h/2-9)-1.5,3,3,n.t);}
 c.restore();}
const clink=v=>{if(COIN[v]){const f=v===1?2350:v===2?2050:1720;Sound.tone(f,0.09,'triangle',0.06);Sound.tone(f*1.5,0.14,'sine',0.035,null,0.03);}else Sound.tone(240,0.09,'triangle',0.08,170);};
/* which of these values make n: the places in the list, or null (few pieces, so it can try them all) */
function subset(vs,n,from){from=from||0;if(n===0)return [];for(let i=from;i<vs.length;i++)if(vs[i]<=n){const r=subset(vs,n-vs[i],i+1);if(r)return [i].concat(r);}return null;}

MiniGames.titles.scale='Market Counter';
MiniGames.register('scale',function(){
 const g={view:{minH:288},voice:'ping',rulebook:true,controls:'tap',clock:[0,26,24,22],cfg:{warm:2,rush:7},minWords:4,maxWords:10,title:'MARKET COUNTER',capX:376,
  card:{host:'Auntie Ping',goal:'Listen to the price and count out the money.'}};
 g.makeWords=function(list,ctx,opts){const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.st=shopOf(ctx);const s=this.sp=SHOP[this.st],sells=s.sells.split(' ');
  this.voice=s.voice;this.title=s.title||'MARKET COUNTER';this.card={host:s.host,goal:g.card.goal};this.cfg={warm:2,rush:[0,7,8,8][lv]};
  const T=L.takeWords,low=s.max<=10?3:11;
  this.items=T(list,ctx,{takes:s.takes||['vegetable','food'],n:6,only:w=>sells.indexOf(w.id)>=0});
  /* must: always on the counter, whatever words the place teaches (the farm's eggs) */
  if(s.must&&this.items.length)this.items=T([s.must],{},{takes:['food'],n:1,only:w=>w.id===s.must}).concat(this.items.slice(0,5));if(s.fish)this.items.forEach(asFish);
  /* prices that make sense for the shop (an onion is never ninety yuan); a month without the big numbers yet uses the ones it has */
  let nums=T(list,ctx,{takes:['number'],n:8,only:w=>val(w)>=low&&val(w)<=s.max});
  if(nums.length<4)nums=T(list,ctx,{takes:['number'],n:8,only:w=>val(w)>=11});
  if(nums.length<4)nums=T(list,ctx,{takes:['number'],n:8,only:w=>val(w)>=3});
  return nums;};
 g.init=function(rt){this.rt=rt;const s=this.sp;S.preload([B+s.bg+'.png',A+(s.fig||s.bust)+'.png'].concat(FOLK.map(f=>A+f[0]+'.png')));
  this.o=null;this.wait=0.3;this.held=null;this.press=null;this.fin=new S.Finger(this);this.ps=[];this.open=0;this.nod=0;this.act=0;this.talk=null;this.cnt=null;this.bag=[];this.last='';this.tx=0;this.shake=0;
  this.queue=[];this.onView(rt.vw);for(let i=0;i<2;i++)this.join(this.qx(i));};
 /* the people at the back, the counter in front: a row that says what to do, and the money under it */
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),ex=Math.max(0,fl-288);this.T=Math.round(144+ex*0.52);this.fh=Math.min(340,Math.round((this.T-39)/0.61));
  const free=fl-this.T-16,z=this.z=Math.min(1.16,free/128),gap=Math.max(0,free-122*z)/3;
  this.ay=Math.round(this.T+16+gap+28*z);this.by=Math.round(fl-gap*0.8-33*z);
  const dw=Math.round(118*z);this.done={x:632-dw,y:Math.round(this.ay-23*z),w:dw,h:Math.round(47*z)};
  const x=Math.round(14+176*z);this.tray={x,y:Math.round(this.ay-28*z),w:this.done.x-12-x,h:Math.round(57*z)};
  this.cx=Math.round(404+(this.fh-172)*0.17);this.lay(true);};
 g.qx=function(i){const k=this.fh/172;return this.cx+18+62*k+i*62*Math.pow(k,0.6);};
 g.join=function(x){const free=f=>!this.queue.some(q=>q.f===f)&&this.now!==f;if(!this.bag.some(free))this.bag=this.bag.concat(shuffle(FOLK.filter(f=>!(this.sp.bust==='portrait-grandma'&&f[1]==='mrslee')))); /* never twins in the line, nor beside the keeper */const i=Math.max(0,this.bag.findIndex(free));this.queue.push({f:this.bag.splice(i,1)[0],x,hop:0});};

 /* ---------- a customer ---------- */
 g.notes=function(){return this.sp.max>10||this.rt.words.some(w=>val(w)>10)?[1,2,5,10,20,50]:[1,2,5,10];};
 g.next=function(t){const rt=this.rt,lv=this.level,p=val(t.word),easy=t.demo||t.phase==='warm'||t.phase==='new'||lv===1;let kind='pay',goal=p,a=0;
  if(!easy){const r=Math.random(),note=p<10?10:p<20?20:p<50&&p%10===0?50:0,adds=shuffle([2,3,4,5].filter(n=>NAME[p+n]&&(p>10||p+n<=10)));
   if(note&&r<(lv===3?0.4:0.45)&&this.last!=='change'){kind='change';goal=note-p;a=note;}else if(lv===3&&adds.length&&r<0.85&&this.last!=='two'){kind='two';a=adds[0];goal=p+a;}}
  this.last=kind;if(!this.queue.length)this.join(640+rt.vw.r+70);const who=this.queue.shift();this.now=who.f;if(!this.queue.length)this.join(640+rt.vw.r+70);
  const its=shuffle(this.items),i0=its[0];
  const o=this.o={t,kind,p,goal,a,who,voice:who.f[1],items:kind==='two'?[i0,its[1]||i0]:[i0],in:0,out:-1,tags:0,tries:0,bye:false,ready:false,aim:null};
  const k=(this.n=(this.n|0)+1);o.host=[PRICE[kind==='two'?0:k%2](p,this.voice)];if(kind==='two')o.host.push(more(a));if(kind==='change')o.cust=here(a);
  o.said=o.host.map(s=>[this.voice,s]).concat(o.cust?[[o.voice,o.cust]]:[]);if(kind!=='pay')S.moreTime(t,1.3);
  this.ps=[];this.talk=null;this.cnt=null;this.act=0;this.tx=0;};
 /* the customer's money: a way to pay exactly, and enough beside it to go wrong with */
 g.pile=function(p){const all=this.notes().slice().reverse(),lv=this.level,out=[];let n=p;for(const v of all)while(n>=v){out.push(v);n-=v;}
  /* the harder levels don't always have the easy coin: a five may be two, two and one */
  if(lv>1&&Math.random()<0.55){const i=out.indexOf(5);if(i>=0)out.splice(i,1,2,2,1);else{const j=out.indexOf(10);if(j>=0&&out.length<4)out.splice(j,1,5,5);}}
  const q=partner(p),want=Math.min(9,Math.max(out.length+2,[0,6,7,8][lv]));if(q&&!subset(out,q)){let r=q;const have=out.slice();for(const v of all)while(r>=v){r-=v;const h=have.indexOf(v);if(h>=0)have.splice(h,1);else if(out.length<9)out.push(v);}}
  const extra=shuffle(p>10?[1,2,5,10,20,2,1]:[1,2,5,2,1,10,5]);while(out.length<want){const v=extra.pop();if(!v)break;if(NOTE[v]&&out.filter(x=>NOTE[x]).length>=4)continue;out.push(v);}
  return out.sort((x,y)=>y-x);};
 g.start=function(){const o=this.o,rt=this.rt;o.ready=true;this.nod=0.3;if(o.kind!=='change'){this.ps=this.pile(o.goal).map((v,i)=>({v,on:'pile',x:this.cx+(i-4)*14,y:this.T-8,j:(i*7%5)-2,late:i*0.05}));}
  this.lay();Sound.place();S.speak(rt,o.said,o.t.slow||rt.dir.slow);};
 /* where every piece belongs: the row of money, the drawer's boxes, the tray */
 g.slots=function(){const d=this.notes(),n=d.length,x=14,w=612/n;return d.map((v,i)=>({v,x:x+w*(i+0.5),y:this.by,w:w-8}));};
 g.lay=function(now){const z=this.z,pile=(this.ps||[]).filter(m=>m.on==='pile'),tr=(this.ps||[]).filter(m=>m.on==='tray').sort((a,b)=>a.k-b.k),sum=a=>a.reduce((s,m)=>s+wide(m.v)*z,0);
  if(pile.length){const w=sum(pile),gap=Math.min(16,(616-w)/Math.max(1,pile.length));let x=320-(w+gap*(pile.length-1))/2;for(const m of pile){const q=wide(m.v)*z;m.tx=x+q/2;m.ty=this.by+m.j;x+=q+gap;}}
  if(tr.length){const q=this.tray,room=q.w-16,w=sum(tr),sq=Math.min(1,tr.length>1?(room-wide(tr[tr.length-1].v)*z)/(w-wide(tr[tr.length-1].v)*z+4*(tr.length-1)):1);let x=q.x+8+Math.max(0,(room-w-4*(tr.length-1))/2);
   for(const m of tr){m.tx=x+wide(m.v)*z/2;m.ty=q.y+q.h/2-1;x+=(wide(m.v)*z+4)*sq;}}
  if(now)(this.ps||[]).forEach(m=>{if(m.on!=='held'){m.x=m.tx;m.y=m.ty;}});};
 g.onTray=function(){return this.ps.filter(m=>m.on==='tray').sort((a,b)=>a.k-b.k);};
 g.sum=function(){return this.onTray().reduce((s,m)=>s+m.v,0);};
 g.live=function(){const o=this.o,t=this.rt.turn;return !!(o&&o.ready&&o.out<0&&!this.cnt&&t&&!t.done&&!(this.rt.lockT>0)&&!this.rt.noMore);};
 g.onHear=function(){const o=this.o;if(o&&o.ready&&!this.cnt){this.talk=null;S.speak(this.rt,o.said,this.rt.dir.slow);}};
 g.onHint=function(){if(!this.live())return;this.rt.hint();this.o.tags=1;};

 /* ---------- her hand ---------- */
 const near=(m,x,y,z)=>Math.abs(x-m.x)<=Math.max(23,wide(m.v)*z/2+2)&&Math.abs(y-m.y)<=Math.max(23,high(m.v)*z/2+3);
 g.pieceAt=function(x,y){let b=null,bd=1e9;for(const m of this.ps){if(m.on==='gone'||!near(m,x,y,this.z))continue;const d=Math.hypot(m.x-x,m.y-y);if(d<bd||(m.on==='tray'&&d<bd+6)){bd=d;b=m;}}return b;};
 g.onDown=function(x,y){if(!this.live())return false;if(P.inBox(this.done,x,y,5)){this.press='done';return true;}
  let m=this.pieceAt(x,y);if(!m&&this.o.kind==='change'){const s=this.slots().find(q=>Math.abs(x-q.x)<=q.w/2&&Math.abs(y-q.y)<34*this.z);if(s){m={v:s.v,on:'box',x:s.x,y:s.y,j:0,box:true};this.ps.push(m);}}
  if(!m)return false;this.held={m,x,y,sx:x,sy:y,from:m.on,far:0};m.on='held';this.lay();Sound.pop();this.onMove(x,y);return true;};
 g.onMove=function(x,y){const h=this.held;if(!h)return;h.x=x;h.y=y;h.far=Math.max(h.far,Math.hypot(x-h.sx,y-h.sy));const up=this.rt.isAuto()||h.far<8?0:S.holdY();h.m.x=x;h.m.y=y-up;const t=this.tray;h.over=y<t.y+t.h+10&&y>t.y-20&&x>t.x-14&&x<t.x+t.w+14;};
 g.onUp=function(x,y,cancel){if(this.press){this.press=null;if(!cancel&&P.inBox(this.done,x,y,10))this.ring();return;}const h=this.held;this.held=null;if(!h)return;const tap=h.far<10,to=cancel?h.from==='tray':tap?h.from!=='tray':h.over;this.put(h.m,to);};
 g.put=function(m,tray){if(tray){m.on='tray';m.k=this.kk=(this.kk|0)+1;}else if(m.box)m.on='back';else m.on='pile';
  if(m.on==='back'){const s=this.slots().find(q=>q.v===m.v);m.tx=s.x;m.ty=s.y;}m.land=true;if(this.talk&&this.talk.fix)this.talk=null;this.lay();};
 g.targets=function(){if(!this.live())return [];const o=[],z=this.z;this.ps.forEach((m,i)=>{if(m.on==='pile'||m.on==='tray'){const w=Math.max(44,wide(m.v)*z),h=Math.max(44,high(m.v)*z);o.push({id:'m'+i,x:m.tx-w/2,y:m.ty-h/2,w,h});}});
  if(this.o.kind==='change')this.slots().forEach(s=>o.push({id:'b'+s.v,x:s.x-s.w/2,y:s.y-30*z,w:s.w,h:58*z}));o.push(Object.assign({id:'done'},this.done));return o;};
 g.pick=function(id){if(!this.live())return;if(id==='done'){this.ring();return;}if(id[0]==='b'){const s=this.slots().find(q=>q.v===+id.slice(1));if(s){const m={v:s.v,x:s.x,y:s.y,j:0,box:true};this.ps.push(m);this.put(m,true);}return;}
  const m=this.ps[+id.slice(1)];if(m)this.put(m,m.on!=='tray');};

 /* ---------- "Done!" ---------- */
 g.ring=function(){const rt=this.rt,o=this.o,n=this.sum(),b=this.tray;if(!this.live())return;if(!n){this.shake=0.35;Sound.boing();return;}
  if(n===o.goal){rt.test(o.t.word.id,true);P.bell();rt.fxRight(b.x+b.w/2,b.y+4);if(rt.turn.special)rt.fxHearts(o.who.x,this.T-60);rt.endTurn();o.bye=true;o.who.hop=0.3;o.out=1.5/Math.max(0.85,rt.speed());this.talk={who:'cust',lines:[thanks(o.voice)]};S.speak(rt,[[o.voice,thanks(o.voice)]]);return;}
  rt.fxWrong(b.x+b.w/2,b.y+4);rt.test(o.t.word.id,false);this.cnt={i:-1,w:0.35,sum:0,ms:this.onTray()};this.held=null;this.talk=null;o.tries++;rt.talkT=Math.max(rt.talkT,0.5);};
 /* the wrong money, counted coin by coin */
 g.count=function(dt){const q=this.cnt,rt=this.rt,o=this.o;q.w-=dt;rt.talkT=Math.max(rt.talkT,0.1);if(q.w>0)return;q.i++;
  if(q.i<q.ms.length){const m=q.ms[q.i];q.sum+=m.v;m.hop=0.3;q.w=0.55;const w=NAME[q.sum];if(w)S.speak(rt,[[HER,w.replace('a hundred','hundred')]]);clink(m.v);return;}
  this.cnt=null;const n=q.sum,first=NAME[n]?PRICE[0](n,this.voice):n>o.goal?MUCH:LESS,ls=[first,PRICE[1](o.goal)];this.nod=0.3;this.talk={who:'host',lines:ls,fix:n};if(!o.t.missed)rt.markMiss();if(o.tries>1||o.kind!=='pay')o.tags=1;
  if(!rt.ending)S.speak(rt,ls.map(s=>[this.voice,s]));};
 g.onTimeUp=function(turn){const o=this.o;if(this.held){this.put(this.held.m,false);this.held=null;}this.press=null;this.cnt=null;if(o){/* the right money goes on the tray by itself */
   this.ps.forEach(m=>{if(m.on==='tray')this.put(m,false);});const pool=this.ps.filter(m=>m.on==='pile');
   if(o.kind==='change')this.make(o.goal).forEach(v=>{const s=this.slots().find(q=>q.v===v),m={v,x:s.x,y:s.y,j:0,box:true};this.ps.push(m);this.put(m,true);});else(subset(pool.map(m=>m.v),o.goal)||[]).map(i=>pool[i]).forEach(m=>this.put(m,true));
   o.tags=1;o.out=2.3;o.late=true;this.talk={who:'host',lines:[PRICE[1](o.goal)]};this.rt.endTurn(turn);S.speak(this.rt,[[this.voice,PRICE[1](o.goal)]]);}};
 g.make=function(n){const out=[];for(const v of this.notes().slice().reverse())while(n>=v){out.push(v);n-=v;}return out;};

 g.update=function(dt){const rt=this.rt,o=this.o,sp=Math.max(0.85,rt.speed());if(this.nod>0)this.nod-=dt;if(this.shake>0)this.shake-=dt;
  /* the line: it grows from one to three as the round goes on, and moves up */
  const len=1+Math.min(2,Math.floor(rt.progress()*3.4));if(this.queue.length<len&&!rt.noMore)this.join(640+rt.vw.r+60);
  this.queue.forEach((q,i)=>{const d=this.qx(i)-q.x,m=Math.min(Math.abs(d),dt*260*sp);q.x+=Math.sign(d)*m;if(q.hop>0)q.hop-=dt;else if(m<0.1&&Math.random()<dt*0.12*sp)q.hop=0.3;});
  if(o){const w=o.who;if(w.hop>0)w.hop-=dt;
   if(o.in<1){const d=this.cx-w.x,m=Math.min(Math.abs(d),dt*330*sp);w.x+=Math.sign(d)*m;if(Math.abs(d)<2){o.in=Math.min(1,o.in+dt*5*sp);if(o.in>=1)this.start();}}
   if(this.cnt)this.count(dt);
   if(o.out>=0){o.out-=dt;const go=0.55;if(o.out<go){this.talk=null;w.x-=dt*760;this.tx=Math.min(1,this.tx+dt/go*1.3);}if(o.out<0){this.o=null;this.ps=[];this.wait=0.12/sp;}}}
  this.open+=((o&&o.kind==='change'&&o.ready&&this.tx<=0?1:0)-this.open)*(1-Math.pow(0.0006,dt));
  for(const m of this.ps){if(m.hop>0)m.hop-=dt;if(m.on==='held')continue;if(m.late>0){m.late-=dt;continue;}const e=1-Math.pow(0.00004,dt);m.x+=(m.tx-m.x)*e;m.y+=(m.ty-m.y)*e;
   if(m.land&&Math.hypot(m.tx-m.x,m.ty-m.y)<5){m.land=false;clink(m.v);if(m.on==='back')m.on='gone';}}
  this.ps=this.ps.some(m=>m.on==='gone')&&!this.held?this.ps.filter(m=>m.on!=='gone'):this.ps;
  if(!this.o&&!rt.noMore){this.wait-=dt;if(this.wait<=0){const t=rt.nextTurn();if(t)this.next(t);}}
  this.auto(dt);this.fin.step(dt);};
 /* the example and the checks: one piece at a time, the way she does it */
 g.auto=function(dt){const rt=this.rt,f=this.fin,o=this.o;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.talkT>0)return;
  this.act+=dt;if(this.act<(rt.turn.demo?0.45:0.3))return;this.act=0;const b=this.done,t=this.tray,v=rt.turn.demo?400:640,tr=this.onTray(),pool=this.ps.filter(m=>m.on==='pile'),can=n=>n===0||(n>0&&(o.kind==='change'||!!subset(pool.map(m=>m.v),n)));
  if(o.aim==null)o.aim=rt.auto&&rt.err&&!rt.turn.demo&&Math.random()<rt.err?pick([1,-1,2].map(d=>o.goal+d).filter(n=>n>0&&can(n)).concat(o.goal+0)):o.goal;else if(o.tries)o.aim=o.goal;
  const need=o.aim-this.sum();if(need===0){f.go([[b.x+b.w/2,b.y+b.h/2,0.15]],null,v);return;}
  if(!can(need)){const m=tr[tr.length-1];if(m)f.go([[m.x,m.y,0.12]],null,v);return;}
  let x,y;if(o.kind==='change'){const s=this.slots().find(q=>q.v===this.make(need)[0]);x=s.x;y=s.y;}else{const m=pool[subset(pool.map(m=>m.v),need)[0]];x=m.x;y=m.y;}
  f.go([[x,y,0.1],[t.x+t.w*0.55,t.y+t.h/2,0.08]],null,v);};

 /* ---------- the picture ---------- */
 /* the count in the top bar: customers served, a happy face (a coin there would look like the coins she earned) */
 g.countPic=(c,x,y)=>P.face(c,x,y+2,1,18/13);
 g.sea=function(q){/* the fish stalls look out over the harbour: the painting's own strip of water goes on where it would dive under the sea */
  const im=pic(B+this.sp.bg+'.png');if(!im)return;const top=84,h=34;for(let k=0;k<12;k++){for(const col of[-1,0,1]){q.save();q.translate(col===0?0:col<0?0:1280,top+h*(k+1)+(k%2?0:h));q.scale(col===0?1:-1,k%2?1:-1);q.drawImage(im,0,top,640,h,0,0,640,h);q.restore();}}};
 g.body=function(c,src,x,h,hop,dim){const im=pic(A+src+'.png');if(!im)return 0;const w=h*im.naturalWidth/im.naturalHeight,y=this.T-h*0.61-L.hopY(hop);if(x+w<-this.rt.vw.l-20)return w;S.cover(c,im,Math.round(x-w/2),Math.round(y),w,h);return w;};
 g.top=function(c){const l=-this.rt.vw.l-2,W=Math.ceil(this.rt.vw.W)+4,T=this.T,b=this.fl+this.rt.vw.bot;c.globalAlpha=0.32;R(c,l,T-4,W,6,'#1a0c05');c.globalAlpha=1;
  R(c,l,T,W,b-T,INK);R(c,l,T+2,W,4,'#e2a765');R(c,l,T+6,W,6,'#c08246');R(c,l,T+12,W,2,'#6b3b1c');R(c,l,T+14,W,b-T,'#b87d45');
  for(let y=T+14,i=0;y<b;y+=31,i++){R(c,l,y,W,2,'#d39a5c');R(c,l,y+29,W,2,'#8a5529');for(let k=0;k<9;k++){const x=l+((k*173+i*97)%W),w=26+((k*31+i*17)%58);R(c,x,y+7+((k*13+i*5)%18),w,1.5,k%2?'#a86d38':'#c78d52');}const j=l+((i*233+140)%W);R(c,j,y+2,2,27,'#8a5529');}};
 g.sign=function(c,s,x,y){const z=Math.round(30*this.z);text(c,s,x,y+2,z,'#5a3015','center');text(c,s,x,y,z,'#fff4dc','center');};
 g.draw=function(c,t){const rt=this.rt,o=this.o,z=this.z,T=this.T,s=this.sp;S.back(this,c,B+s.bg+'.png',{y:0,low:20,over:s.sea?q=>this.sea(q):null});
  /* the line, the customer, the keeper */
  for(let i=this.queue.length-1;i>=0;i--){const q=this.queue[i];this.body(c,q.f[0],q.x,this.fh*0.86,q.hop);}
  let cw=0;if(o)cw=this.body(c,o.who.f[0],o.who.x,this.fh,o.who.hop);
  const hx=64;let hw;if(s.fig)hw=this.body(c,s.fig,hx,this.fh,this.nod);else{const k=Math.min(1.7,this.fh/172);hw=96*k;S.cover(c,A+s.bust+'.png',Math.round(hx-hw/2),Math.round(T-hw+1-L.hopY(this.nod)),hw,hw);}
  this.top(c);
  const b=this.tray,ay=this.ay,go=this.tx,gone=o&&o.bye?go:0;
  /* the drawer, pulled out for change */
  const dy=Math.round((1-this.open)*(74*z+30)),bx=this.slots();
  if(this.open>0.02){const y=this.by-32*z+dy;wood(c,8,y-5,624,80*z+20);for(const q of bx){step(c,q.x-q.w/2,y+2,q.w,60*z,'#3a1d0d');step(c,q.x-q.w/2,y+5,q.w,57*z,'#54301a');const n=COIN[q.v]?3:2;for(let i=n;i>=0;i--)money(c,q.v,q.x+(i-n/2)*(COIN[q.v]?7:4)*(q.w>120?1.6:1),q.y+dy-i*2+3,z,{flat:i<n});}}
  /* the money tray, with what goes on it */
  const sh=this.shake>0?Math.round(Math.sin(t*50)*3):0,ty=b.y-(gone?go*go*260:0),bxx=b.x+sh+(gone?(o.kind==='change'?go*70:-go*190):0),hot=this.held&&this.held.over;
  if(!(gone>=1)){c.globalAlpha=1-Math.max(0,gone-0.6)*2.5;wood(c,bxx,ty,b.w,b.h);step(c,bxx+5,ty+5,b.w-10,b.h-13,hot?'#3f8a6a':'#22513f');step(c,bxx+5,ty+8,b.w-10,b.h-16,hot?'#4c9d7a':'#2f6b52');if(hot){c.strokeStyle=GOLD;c.lineWidth=3;c.strokeRect(bxx+2,ty+2,b.w-4,b.h-6);c.lineWidth=1;}
   this.onTray().forEach((m,i)=>money(c,m.v,m.x+bxx-b.x,m.y+ty-b.y-L.hopY(m.hop||0)*2,z));c.globalAlpha=1;}
  /* the row: what is being paid for */
  if(o&&o.in>0){const k=o.in,off=(1-k)*-26,cellW=54*z,by=ay-27*z+off;c.globalAlpha=o.bye?Math.max(0,1-go*2):k;let x=b.x-12*z;this.sign(c,'=',x,ay-2);x-=12*z+cellW;const at=[];
   const cell=(it,n)=>{panel(c,x,by,cellW,cellW,'#fff8ea');L.drawIcon(c,it,Math.round(x+cellW/2-24),Math.round(by+cellW/2-26),4);at.push([x+cellW/2,n]);};
   if(o.kind==='two'){cell(o.items[1],o.a);x-=10*z;this.sign(c,'+',x,ay-2);x-=10*z+cellW;cell(o.items[0],o.p);}
   else{cell(o.items[0],o.p);if(o.kind==='change'){x-=13*z;this.sign(c,'\u2212',x,ay-2);x-=13*z+NW*z*0.86/2;if(o.ready)money(c,o.a,x,ay-1,z*0.86);}}
   if(o.tags)for(const [ax,n] of at)plate(c,String(n),ax,by+cellW-13,{z:17,h:23,pad:14,fill:GOLD,foot:'#d99a1c'});c.globalAlpha=1;}
  /* level 1 adds it up for her; everyone sees the total when it is counted or shown */
  const tot=this.sum(),run=this.cnt?this.cnt.sum:this.talk&&this.talk.fix?tot:(this.level===1||(o&&o.t.hint)||(o&&(o.late||o.bye)))?tot:0;
  if(o&&run&&!gone)plate(c,String(run),b.x+b.w-13,b.y-15,{z:20,h:27,pad:16,fill:this.cnt||(this.talk&&this.talk.fix)?'#ffd9cf':o.bye?'#d6f5df':GOLD,foot:this.cnt||(this.talk&&this.talk.fix)?'#e2917f':o.bye?'#8fd0a4':'#d99a1c'});
  /* her money */
  for(const m of this.ps)if(m.on==='pile'&&!(m.late>0))money(c,m.v,m.x+(o&&o.out>=0?(this.cx-m.x)*go:0),m.y-(o&&o.out>=0?go*(m.y-T+10):0),z*(1-go*0.5));
  for(const m of this.ps)if(m.on==='back')money(c,m.v,m.x,m.y,z);
  /* Done! */
  const d=this.done,can=this.live()&&tot>0,dn=this.press==='done'||(this.fin.down&&P.inBox(d,this.fin.x,this.fin.y));panel(c,d.x,d.y+(dn?2:0),d.w,d.h,can?TEAL:'#a79a86',{lip:can?'#8fdcc0':'#cfc4b2',foot:can?'#1c5c49':'#7d7263',flat:dn});
  P.tick(c,d.x+14*z,d.y+d.h/2-9+(dn?2:0),2.4*z,'#fff');text(c,'Done!',d.x+38*z,d.y+d.h/2-0.5+(dn?2:0),Math.round(21*z),'#fff');
  /* what they say: the keeper beside his head, the customer beside theirs; the face is how long the customer will wait */
  if(o&&o.ready){const x=Math.round(hx+hw/2+9),y1=46,k=this.talk,w=rt.written(o.t);
   if(k&&k.who==='host')S.beside(c,rt,{x,y:y1,lines:k.lines.map(q=>({s:q})),shown:true});
   else if(k&&k.who==='cust')S.beside(c,rt,{x:o.who.x-cw/2-9,y:Math.round(T-this.fh*0.36),side:'right',lines:k.lines.map(q=>({s:q})),shown:true});
   else if(!this.cnt&&o.out<0){const q=S.beside(c,rt,{x,y:y1,lines:o.host.map(h=>({s:h})),shown:w});if(o.cust)S.beside(c,rt,{x:o.who.x-cw/2-9,y:Math.max(q.y+q.h+10,Math.round(T-this.fh*0.36)),side:'right',lines:[{s:o.cust}],shown:w});}
   const p=o.bye?1:S.left(rt);if(p!=null&&o.out!==0&&go<=0){const fx=o.who.x+this.fh*0.17,fy=S.under(rt,fx,23,T-this.fh*0.61+2);panel(c,fx,fy,23,24,'#ffffff');P.face(c,fx+5+P.faceX(p,t),fy+4.5,p,1);}}
  if(this.held){const h=this.held;money(c,h.m.v,h.m.x,h.m.y-3,z*1.08,{lift:1});}
  this.fin.draw(c);};
 /* every line this game can say, for the voice list (game/tools/minigame-lines.js) */
 g.allLines=function(){const out=[],seen={},add=(v,s)=>{if(!seen[v+'|'+s]){seen[v+'|'+s]=1;out.push([v,s]);}},ns=Object.keys(NAME).map(Number);
  for(const k in SHOP){const s=SHOP[k],v=s.voice;ns.forEach(n=>{if(s.max>10||n<=10){add(v,PRICE[0](n,v));add(v,PRICE[1](n));}});[2,3,4,5].forEach(n=>add(v,more(n)));add(v,MUCH);if(s.max>10)add(v,LESS);}
  FOLK.forEach(f=>{add(f[1],thanks(f[1]));[10,20,50].forEach(n=>add(f[1],here(n)));});ns.forEach(n=>add(HER,NAME[n].replace('a ','')));return out;};
 return g;
});
})();
