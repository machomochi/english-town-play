/* EnglishTown mini-game: Table Service (March, the Terrace Café outside the Grand Hotel, with Ms Grace). She is a waitress on trial,
   at dinner time, and she carries a round tray.
   A guest orders in a whole sentence: "I'd like a large coffee, and a cake, please." She drags the right dishes from the kitchen
   pass onto her tray (they stand where she puts them), then drags herself and the tray to that table and lets go. The dishes are loose:
   when she starts, stops or turns too fast they slide, wobble against the rim, and one can fall. That is a slip (time and the coin,
   never a heart): the kitchen makes another one. From level 2 a little boy runs between the tables; a bump shakes the tray.
     - Tested: the food, large or medium (the same picture in two sizes), "with milk" or "with lemon", the table's number ("Take this
       to table three, please." with a tray Ms Grace has filled), the bill, the menu, card or cash.
     - The guest looks at the tray. Something nobody asked for, or the wrong table, is the English mistake: a heart, once a question.
       She says what she really brought ("This is a medium coffee."), the words show, and she tries again. A dish that is still
       missing is no mistake: she may walk twice.
     - Whose order it was is hers to remember: from level 2 the guest's bubble closes. The ear says it all again.
     - Life goes on: whoever has eaten asks for the bill later, pays and goes home, and someone new sits down.
   In March the film's people eat here (CREW, `film` below): soldiers in their helmets, Kit who is always late, Mr Fang who changes his
   mind once in every order ("A large coffee. No, medium."), Leo in gold armour, and Vivian Lin, who only drinks tea ("Tea, please. No
   milk, no sugar."). The square with the Tang gate and the set lamps is behind the rail. In every other month the old guests, their
   lines and the courtyard are back, exactly as they were.
   Levels: 1 the order stays written, one table at a time; 2 written in the first half, then by ear, and "with"; 3 by ear, and two
   tables order one after the other.
   Keys: the arrows go to a dish or a table; E puts it on the tray, or carries the tray there.
   Words: by id through S.take (DRINK, FOOD, SIZE... say only how each is said); the foods have a word card, the others are only said.
   Pictures: the courtyard of bg-pairs with more paving, the green shop front and awning of bg-flowers as the kitchen pass, in evening
   light; the word cards; the town's walking people. The card machine is the phone card with keys and a bank card on it.
   Parts of this file: words and lines, the place, a question, the pass and the tray, carrying, a table, drawing.
   Needs minigames.js, parts.js and stage.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic,rnd}=L,{R,step,text,textW,panel,plate,INK,GOLD}=P;

/* ---------------- words and lines ---------------- */
const DRINK={coffee:1,tea:1,juice:1,water:1},FOOD={cake:'a cake',sandwich:'a sandwich',cookie:'a cookie',icecream:'an ice cream',noodles:'some noodles',soup:'some soup',rice:'some rice'};
const SIZE={large:1,medium:1},THING={card:'the card machine',cash:'the cash tray',menu:'the menu'},NUM=['one','two','three','four'];
/* a drink with something in it; the plain one stands next to it */
const WITH=[['tea','milk'],['tea','lemon'],['coffee','milk']];
const key=q=>q.k+'|'+(q.sz||'')+'|'+(q.ex||''),same=(a,b)=>key(a)===key(b);
const np=q=>q.no?'tea, no milk':THING[q.k]||FOOD[q.k]||(q.ex?'a '+q.k+' with '+q.ex:'a '+(q.sz?q.sz+' ':'')+q.k);
const like=q=>"I'd like "+np(q)+',',also=q=>'and '+np(q)+', please.',is=q=>q.no?'This is tea. No milk, no sugar.':q.k==='noodles'?'These are noodles.':'This is '+np(q).replace('some ','')+'.';
const BILL='Can I have the bill, please?',MENU='Can I have the menu, please?',CC='Card or cash?',PAY={card:'Card, please.',cash:'Cash, please.'};
const NOT="This isn't mine.",THANKS=['Thank you!','Wonderful, thank you!'],REST='Thank you! And the rest, please.',BYE='Thank you! Good night!';
/* the film's own way of ordering: two things in seven words, one thing with "I'd like" */
const PLAIN={k:'tea',no:1},cap=s=>s[0].toUpperCase()+s.slice(1),two=q=>cap(np(q)),one=q=>"I'd like "+np(q)+', please.',TEA=['Tea, please.','No milk, no sugar.'],LATE="Quick! I'm late.",other=z=>z==='large'?'medium':'large',NOPE=s=>'No, '+s+'.';
const TAKE=n=>'Take this to table '+n+', please.',SLOW="Careful! Walk, don't run.",NEVER="Never mind. I'll take it.",END='A good evening. Not bad at all.';

/* ---------------- pictures ---------------- */
const A='assets/world/',C='assets/characters/',YARD=A+'bg-pairs.png',FRONT=A+'bg-flowers.png',TABLE=A+'cafe-table.png',FAR=A+'film-terrace.png',CASES=A+'film-cases.png',SPOT=A+'film-clap-lamp.png',LAMP=A+'prop-street-lamp.png',BOX=A+'prop-planter.png',BULB=A+'prop-lamp.png';
/* the guests: how they look and their voice; never two in the same clothes */
const LOOKS=[['look-4','tom'],['look-7','anna'],['look-10','tom'],['look-5','rose'],['look-1','anna'],['look-9','tom'],['look-8','anna'],['look-6','rose'],['look-11','tom'],['look-2','anna']];
/* the film's people: how they look, their voice, who they are; what each says when everything is right. Vivian and Leo come on day 8 */
const CREW=[['soldier','tom','soldier'],['fang','fang','fang'],['kit','kit','kit'],['vivian','vivian','vivian'],['general','leolin','leo'],['soldier-2','tom','soldier'],['soldier-3','tom','soldier']];
const NICE={soldier:'Thanks! The helmet stays on.',fang:'Good. No, very good!',kit:"Thanks! You're fast!",vivian:'Perfect. Thank you.',leo:"Thank you. You're the real star."};
/* the film is in town in March, and on the practice page; ctx.film says it outright */
const filming=ctx=>{if(ctx&&ctx.film!=null)return !!ctx.film;try{return !!window.PRACTICE||!!window.Levels&&Levels.live()===3;}catch(e){return false;}};
const PX={large:48,medium:32,food:38,thing:42,with:38};
const pxOf=q=>THING[q.k]?PX.thing:FOOD[q.k]?PX.food:q.ex?PX.with:PX[q.sz]||PX.medium;
const canvas=(w,h)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;return cv;};
/* the card machine and the cash tray, 48 x 48 like the word cards */
const MADE={};
function made(k){if(MADE[k])return MADE[k];const need=k==='card'?['phone']:['plate','money'],im=need.map(n=>pic(S.card(n)));if(im.some(i=>!i))return null;const cv=canvas(48,48),c=cv.getContext('2d');c.imageSmoothingEnabled=false;
 if(k==='card'){ /* a bank card standing in the top of the machine */
  step(c,10,0,28,18,INK);step(c,11,1,26,16,'#3f7fd6');R(c,11,5,26,4,'#1d3f7c');R(c,13,2,8,1,'#9cc4f5');R(c,29,11,6,4,GOLD);
  c.drawImage(im[0],0,0,48,48,2,7,44,41);
  R(c,14,26,20,16,'#24324e');for(let j=0;j<3;j++)for(let i=0;i<3;i++)R(c,16+i*6,28+j*4,4,3,'#dfe7f0');R(c,16,40,4,2,'#e8564a');R(c,28,40,4,2,'#3fb873');R(c,17,15,14,1,'#e8f6ff');R(c,17,18,9,1,'#e8f6ff');}
 else{c.drawImage(im[0],0,0,48,48,0,16,48,31);c.drawImage(im[1],0,0,48,48,12,3,34,34);R(c,5,8,15,22,INK);R(c,6,9,13,20,'#ffffff');for(let i=0;i<4;i++)R(c,8,12+i*4,i===3?5:9,1,'#8f8375');}
 return MADE[k]=cv;}
/* something to eat, drink or pay with, standing at (x, y) */
function item(c,q,x,y,z){const s=pxOf(q)*(z||1),im=THING[q.k]&&q.k!=='menu'?made(q.k):pic(S.card(q.k));if(!im)return;x-=s/2;y-=s*0.94;
 if(q.ex){const e=pic(S.card(q.ex)),a=s*0.92;S.cover(c,im,x-s*0.1,y+s-a,a,a);if(e){const b=s*0.6;S.cover(c,e,x+s*0.58,y+s-b*0.98,b,b);}}else S.cover(c,im,x,y,s,s);}
/* a round thing seen from the side, in whole pixels */
function disc(c,x,y,rx,ry,f){c.fillStyle=f;for(let j=-ry;j<ry;j++){const w=Math.round(rx*Math.sqrt(1-Math.pow((j+0.5)/ry,2)));if(w>0)c.fillRect(x-w,y+j,w*2,1);}}
const RX=52,RY=19,FLAT=0.36;
let TRAY=null;
function tray(){if(TRAY)return TRAY;const cv=canvas(124,60),c=cv.getContext('2d'),x=62,y=27;disc(c,x,y+5,RX+4,RY+3,INK);disc(c,x,y+4,RX+3,RY+2,'#7d8898');disc(c,x,y,RX+4,RY+3,INK);disc(c,x,y,RX+3,RY+2,'#f4f8fb');disc(c,x,y+1,RX+2,RY+1,'#a9b5c4');disc(c,x,y+1,RX-1,RY-1,'#8b97a8');disc(c,x,y+2,RX-1,RY-2,'#c3ced9');disc(c,x,y+3,RX-8,RY-5,'#d3dce5');
 c.globalAlpha=0.55;for(let i=0;i<3;i++){c.save();c.beginPath();c.ellipse(x,y+2,RX-4,RY-4,0,0,7);c.clip();c.fillStyle='#f3f8fc';c.beginPath();const a=x-34+i*13;c.moveTo(a,y+RY);c.lineTo(a+5,y+RY);c.lineTo(a+25,y-RY);c.lineTo(a+20,y-RY);c.closePath();c.fill();c.restore();}c.globalAlpha=1;return TRAY=cv;}

/* ---------------- the place ---------------- */
const PASS=176,HOLD=87; /* how wide the pass is; how high she carries the tray */

MiniGames.titles.tables='Table Service';
MiniGames.register('tables',function(){
 const g={rulebook:true,controls:'tap',outro:true,view:{minH:288},voice:'grace',capX:374,clock:[0,42,36,34],cfg:{warm:2,rush:7},minWords:8,maxWords:16,title:'TABLE SERVICE',
  card:{face:C+'portrait-boutique-owner.png',host:'Ms Grace',goal:'Listen, fill the tray, and carry it to the right table.'}};
 g.makeWords=function(list,ctx,opts){
  const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1)),film=this.film=filming(ctx),take=(of,n)=>S.take(list,ctx,{only:w=>!!of[w.id],n,month:3}),nums={};NUM.forEach(n=>{nums[n]=1;});
  this.day=+(ctx||{}).day||0;this.dr=take(DRINK,film?4:[0,2,3,3][lv]);/* Vivian needs her tea */if(film)this.dr=this.dr.filter(w=>w.id==='tea').concat(this.dr.filter(w=>w.id!=='tea')).slice(0,[0,2,3,3][lv]);this.fd=take(FOOD,[0,3,3,4][lv]);this.sz=take(SIZE,2);this.pay=take({card:1,cash:1},2);this.nm=take(nums,4);this.bl=take({bill:1},1);
  this.wi=lv>1&&WITH.some(q=>this.dr.some(d=>d.id===q[0]))?take({with:1},1):[];this.mn=lv>1?take({menu:1},1):[];
  this.cfg={warm:2,rush:[0,5,5,4][lv]};
  return [].concat(this.sz,this.dr,this.fd,this.wi,this.pay,this.bl,this.mn,this.nm);};
 g.init=function(rt){
  this.rt=rt;this.fin=new S.Finger(this);S.preload([YARD,FRONT,TABLE,LAMP,BOX,BULB].concat(this.film?[FAR,CASES,SPOT,S.card('sugar')]:[]).concat(['her','boutique-owner','passer-bo'].concat((this.film?CREW:LOOKS).map(l=>l[0])).map(w=>C+'char-'+w+'-walk.png'),['phone','plate','money','menu','milk','lemon'].concat(this.dr.map(w=>w.id),this.fd.map(w=>w.id)).map(S.card)));
  const early=shuffle([0,1,2,3]).slice(0,2);/* two tables have their food already */
  this.bag=this.film?this.crew(early):shuffle(LOOKS);this.had={};this.tables=[0,1,2,3].map(i=>({i,who:this.bag.shift(),st:'menu',food:[],hop:0,t:i,walk:null,menu:true}));
  this.slots=[];for(let i=0;i<12;i++)this.slots.push({i,it:null,pop:0});['card','cash','menu'].forEach((k,i)=>{this.slots[9+i].it={k};});
  this.p={x:236,y:280,vx:0,vy:0,ax:0,ay:0,tilt:0,dt:0,dip:0,dd:0};this.on=[];this.air=[];this.fall=[];this.orders=[];this.sq=[];this.cur=null;this.talk=null;this.ph='gap';this.w=0.4;this.held=null;this.grab=null;this.go=null;this.no=0;this.used={};this.act=0;this.boy=null;this.lab=null;this.near=null;this.gface=0;this.gh=0;
  this.onView(rt.vw);this.p.x=this.home.x;this.p.y=this.home.y;
  early.forEach((i,n)=>{const t=this.tables[i];t.st='ate';t.t=n-5;t.menu=false;t.food=[{k:this.dr[n%this.dr.length].id,sz:pick(['large','medium'])},{k:this.fd[n%this.fd.length].id}];});
  this.fillPass(shuffle(this.dr.slice(0,2).reduce((a,d)=>a.concat([{k:d.id,sz:'large'},{k:d.id,sz:'medium'}]),[]).concat(this.fd.slice(0,3).map(f=>({k:f.id})))),true);};
 /* who sits where when she starts: a soldier can order at once (from level 2 Mr Fang too); Vivian is the first new guest */
 g.crew=function(early){const all=CREW.filter(q=>!this.day||this.day>7||q[2]!=='vivian'&&q[2]!=='leo'),take=id=>{const i=all.findIndex(q=>q[2]===id);return i<0?all.shift():all.splice(i,1)[0];},a=take('soldier'),b=take(this.level>1?'fang':'kit'),c=take(pick(['leo','soldier'])),d=take('soldier'),now=shuffle([a,b]),ate=shuffle([c,d]),out=[0,1,2,3].map(i=>early.indexOf(i)>=0?ate.pop():now.pop()),v=all.findIndex(q=>q[2]==='vivian');
  return out.concat(v>=0?all.splice(v,1):[],shuffle(all));};
 /* can this guest say that word? Vivian only ever has tea; Kit and Mr Fang take a size, nothing in it */
 const can=(tb,id)=>{const p=tb.who[2];return !p||p==='soldier'||p==='leo'||(p==='vivian'?id==='tea'||id==='with':id!=='with');};
 /* the pass on the left, four shelves; the tables in a zigzag; the lane she walks in between them */
 g.onView=function(v){
  const fl=this.fl=Math.round(v.H-v.bot),x=fl-290;this.ub=Math.round(164+x*0.37);this.lb=Math.round(fl-9-Math.min(26,x*0.16));
  [[284,this.ub],[387,this.lb],[498,this.ub],[590,this.lb]].forEach((q,i)=>{if(this.tables)Object.assign(this.tables[i],{x:q[0],b:q[1]});});
  const bot=fl-17,pitch=Math.min(108,Math.floor((bot-90)/3));this.pitch=pitch;this.rows=[3,2,1,0].map(k=>bot-pitch*k);if(this.slots)this.slots.forEach(s=>{s.x=30+(s.i%3)*54;s.y=this.rows[Math.floor(s.i/3)];});
  this.home={x:238,y:fl-10};this.gr={x:204,y:Math.round(152+x*0.5)};this.lane=[Math.max(170,this.ub-6),fl-3];this.mid=Math.round((this.ub+this.lb)/2)+4;
  if(this.p){this.p.y=Math.max(this.lane[0],Math.min(this.lane[1],this.p.y));this.go=null;if(this.fin)this.fin.stop();if(this.p.x<this.home.x+20)Object.assign(this.p,this.home);}};
 g.seat=t=>({x:t.x,y:t.b-38});

 /* ================= a question ================= */
 g.live=function(){const t=this.rt.turn;return this.ph==='live'&&!!t&&!t.done&&!this.rt.ending;};
 g.open=function(){return this.orders.filter(o=>!o.done);};
 g.left=o=>o.need.filter(n=>!n.ok);
 /* what kind of question comes next: the sentences first, a full tray or a bill in between */
 const SEQ={1:['order','order','order','bill','take','order','order','bill','take','order','order'],2:['order','order','order','take','bill','order','order','bill','take','order','order'],3:['order','order','double','bill','double','take','double','bill','double','take','double']};
 g.word=function(id){const w=this.rt.words.find(w=>w.id===id)||S.word(id);return w&&w.pic!==true&&!w.draw?Object.assign({},w,{draw:S.hearIcon}):w;};
 g.ask=function(){
  const rt=this.rt,d=rt.dir;if(!d.q.length&&d.finale){rt.nextTurn();this.finish();return;}
  const top=d.q[0],phase=top?top.phase:'finale',again=phase==='again'?top.word.id:null,lv=this.level;
  let kind=top?phase==='show'?'order':again?(THING[again]||again==='bill'?'bill':NUM.indexOf(again)>=0?'take':'order'):SEQ[lv][this.no%SEQ[lv].length]:lv===3?'double':'order';
  const ate=this.tables.filter(t=>t.st==='ate').sort((a,b)=>a.t-b.t),free=shuffle(this.tables.filter(t=>t.st==='menu'&&t!==this.last)).concat(this.tables.filter(t=>t.st==='menu'&&t===this.last));
  if(kind==='bill'&&!ate.length)kind='order';if(kind==='double'&&free.length<2)kind='order';if(!free.length&&kind!=='bill'){this.w=0.3;return;}
  /* the word this question is about: a word to say again, else one that had the fewest turns */
  const few=ws=>ws.map(w=>[(this.used[w.id]||0)+(w.isNew?-0.5:0)+Math.random()*0.6,w]).sort((a,b)=>a[0]-b[0])[0][1];
  let w=again&&(kind!=='order'||!THING[again]&&again!=='bill'&&NUM.indexOf(again)<0)?this.word(again):null,os=[];
  if(kind==='bill'){const tb=ate[0];let k=w&&THING[w.id]?w.id:few(this.pay.concat(this.used.menu||phase==='warm'||w?[]:this.mn)).id;
   /* the menu: someone who has just sat down */
   if(k==='menu'&&free.length){os=[{tb:free[0],need:[{k}],kind:'menu'}];free[0].menu=false;}else{if(k==='menu')k='card';os=[{tb,need:[{k}],kind:'bill',was:lv>1&&tb.who[2]==='fang'&&PAY[k]?k==='card'?'cash':'card':null}];}w=this.word(k);}
  else if(kind==='take'){const all=shuffle(this.tables.filter(t=>t.st==='menu'||t.st==='ate')).filter(t=>t!==this.last),n=w&&NUM.indexOf(w.id)>=0?w.id:few(this.nm.filter(m=>all.some(t=>NUM[t.i]===m.id))).id,tb=this.tables[NUM.indexOf(n)];w=this.word(n);
   const [dr,fd]=this.order(this.sz[0],null).need;os=[{tb,kind:'take',need:[{k:dr.k,sz:'large'},fd].concat(lv===1?[]:[{k:pick(this.fd.filter(x=>x.id!==fd.k)).id}])}];}
  else{const ws=[].concat(this.sz,this.dr,this.fd,this.wi,this.wi);if(!w||!ws.some(q=>q.id===w.id))w=phase==='show'?this.sz[0]:few(ws);
   let tb=free[0],tb2=free[1];
   if(this.film){ /* Vivian and Mr Fang each get their turn; else someone who can say this word */
    const star=!again&&phase!=='show'&&free.find(t=>!this.had[t.who[2]]&&(t.who[2]==='vivian'||t.who[2]==='fang'&&lv>1)),ok=free.filter(t=>can(t,w.id)&&!(phase==='show'&&t.who[2]!=='soldier'));
    tb=star||ok.find(t=>t.who[2]!=='vivian')||ok[0]||free[0];if(star||!can(tb,w.id))w=tb.who[2]==='vivian'?this.dr[0]:few(star?this.sz:ws.filter(q=>can(tb,q.id)));
    tb2=free.find(t=>t!==tb&&!(t.who[2]==='vivian'&&w.id==='tea'));if(!tb2)kind=kind==='double'?'order':kind;}
   os=[this.order(w,tb)];if(kind==='double'){const w2=few(ws.filter(q=>q!==w&&can(tb2,q.id)));os.push(this.order(tb2.who[2]==='vivian'?this.dr[0]:w2,tb2,os[0]));}os.forEach(o=>{if(o.tb.who[2])this.had[o.tb.who[2]]=1;});}
  this.used[w.id]=(this.used[w.id]||0)+1;
  if(top)top.word=w;else{d.finale=true;d.q.push({word:w,phase:'finale',pic:false,text:false,special:true});}
  const t=rt.nextTurn();if(!t)return;if(!t.demo)this.no++;
  /* ten words fit on the result card: a missed one always stays */
  while(d.met.length>10){const i=d.met.findIndex(m=>!d.miss[m.id]&&m!==t.word);if(i<0)break;d.met.splice(i,1);}
  this.orders=os;this.kind=kind;this.last=os[0].tb;this.tries=0;this.act=0;this.boyed=false;this.bad=null;this.ph='live';S.moreTime(t,kind==='double'?1.55:kind==='order'?1:0.75);
  this.fillPass(this.menuFor(kind==='bill'?[this.order(this.sz[0],null)]:os),kind==='take');
  if(kind==='take')os[0].need.forEach((n,i)=>{const s=this.slots.find(q=>q.it&&same(q.it,n));this.put(s,[[-26,-6],[24,-14],[2,22]][i],i*0.18);});
  this.sayAll();};
 g.order=function(w,tb,not){
  const p=tb&&tb.who[2];if(p==='vivian')return {tb,kind:'order',need:[Object.assign({},PLAIN)]};
  const id=w.id,no=not&&not.need[0].no,drinks=this.dr.map(d=>d.id).filter(d=>!no||d!=='tea'),wi=WITH.filter(q=>drinks.indexOf(q[0])>=0);let q;
  if(this.wi.length&&wi.length&&(!tb||can(tb,'with'))&&(id==='with'||!SIZE[id]&&this.level>1&&Math.random()<0.25)){const c=pick(wi.filter(x=>!DRINK[id]||x[0]===id).concat(id==='with'?[]:[]).length?wi.filter(x=>!DRINK[id]||x[0]===id):wi);q={k:c[0],ex:c[1]};}
  else q={k:DRINK[id]&&drinks.indexOf(id)>=0?id:pick(drinks),sz:SIZE[id]?id:pick(this.sz).id};
  /* the second table wants another food, and never the very same drink */
  if(not&&same(q,not.need[0]))q=q.ex?{k:q.k,sz:'large'}:{k:q.k,sz:q.sz==='large'?'medium':'large'};
  /* a soldier's first orders are one thing: "I'd like a large coffee, please." */
  if(p==='soldier'&&this.level===1&&!FOOD[id])return {tb,kind:'order',need:[q]};
  const taken=not&&not.need[1]&&not.need[1].k,f=FOOD[id]&&taken!==id?id:pick(this.fd.filter(x=>taken!==x.id)).id;
  return {tb,kind:'order',need:[q,{k:f}],was:p==='fang'&&this.level>1&&q.sz?other(q.sz):null};};
 /* what stands on the pass: what they want, and what could be mixed up with it */
 g.menuFor=function(os){
  const out=[],plain=os.some(o=>o.need[0].no),add=q=>{/* only one plain tea on the pass when Vivian wants hers */if(plain&&q.k==='tea'&&q.sz)return;if(out.length<9&&!out.some(o=>same(o,q)))out.push(q);};os.forEach(o=>o.need.forEach(add));
  os.forEach(o=>{const q=o.need[0];if(FOOD[q.k])return;if(q.no){add({k:'tea',ex:'milk'});add({k:'tea',ex:'sugar'});add({k:'tea',ex:'lemon'});}else if(q.ex){const e=WITH.find(x=>x[0]===q.k&&x[1]!==q.ex);if(e)add({k:q.k,ex:e[1]});add({k:q.k,sz:'medium'});}else add({k:q.k,sz:q.sz==='large'?'medium':'large'});});
  const f=shuffle(this.fd.map(x=>({k:x.id})));add(f[0]);add(f[1]);const d=pick(this.dr.filter(x=>!os.some(o=>o.need[0].k===x.id)).concat(os.length>1?this.dr:[]))||this.dr[0];add({k:d.id,sz:'large'});add({k:d.id,sz:'medium'});add(f[2]);return shuffle(out);};
 g.fillPass=function(list,now){
  const s9=this.slots.slice(0,9);s9.forEach(s=>{if(s.it&&!list.some(q=>same(q,s.it)))s.it=null;});const miss=list.filter(q=>!s9.some(s=>s.it&&same(s.it,q))),free=shuffle(s9.filter(s=>!s.it));
  miss.forEach((q,i)=>{const s=free[i];if(s){s.it=q;s.pop=now?0:0.3+i*0.06;}});};
 /* the lines of a bubble: [words, which thing of the order it is] */
 g.lines=function(o){const a=o.need[0],b=o.need[1],p=o.tb.who[2],l=(...x)=>x.map(q=>Array.isArray(q)?q:[q]);
  if(o.kind==='bill')return l('Can I have','the bill, please?').concat(o.was?l(PAY[o.was],NOPE(a.k)):l(PAY[a.k]));if(o.kind==='menu')return l('Can I have','the menu, please?');if(o.kind==='take')return l('Take this to','table '+NUM[o.tb.i]+', please.');
  if(!this.film)return l("I'd like",[np(a),0],['and '+np(b)+',',1],'please.');if(a.no)return l([TEA[0],0],TEA[1]);if(!b)return l("I'd like",[np(a)+',',0],'please.');
  if(p==='fang')return l([two({k:a.k,sz:o.was||a.sz})+'.',o.was?null:0]).concat(o.was?l([NOPE(a.sz),0]):[],l([cap(also(b)),1]));return l([two(a),0],[also(b),1]).concat(p==='kit'?l(LATE):[]);};
 /* the same as clips, for the voice */
 g.clips=function(o){const a=o.need[0],b=o.need[1],p=o.tb.who[2],v=o.tb.who[1];return (!this.film?[like(a),also(b)]:a.no?[TEA.join(' ')]:!b?[one(a)]:p==='fang'?[two({k:a.k,sz:o.was||a.sz})+'.'].concat(o.was?NOPE(a.sz):[],cap(also(b))):[two(a),also(b)].concat(p==='kit'?[LATE]:[])).map(x=>[v,x]);};
 /* talking, one person after the other: {o (whose bubble), s: [[voice, line], ...], me} */
 g.say=function(list){this.sq=list.slice();this.cur=null;this.talk=null;this.nextSay();};
 g.nextSay=function(){const q=this.cur=this.sq.shift()||null;if(!q)return;const t=this.rt.turn;this.curT=0.5+q.s.reduce((a,x)=>a+x[1].length,0)*0.032; /* long enough to read, also when a voice is missing */S.speak(this.rt,q.s,t&&t.slow||this.rt.dir.slow);if(q.t)this.talk={by:q.by,s:q.t,t:q.hold||1.8};if(q.by&&q.by.st)q.by.hop=0.3;if(q.by==='grace')this.gh=0.3;};
 g.sayAll=function(){const out=[];this.open().forEach(o=>{const v=o.tb.who[1];
   if(o.kind==='take')out.push({o,by:'grace',s:[['grace',TAKE(NUM[o.tb.i])]]});
   else if(o.kind==='bill')out.push({o,by:o.tb,s:[[v,BILL]],n:2},{me:CC,s:[['nar',CC]]},{o,by:o.tb,s:o.was?[[v,PAY[o.was]],[v,NOPE(o.need[0].k)]]:[[v,PAY[o.need[0].k]]]});
   else if(o.kind==='menu')out.push({o,by:o.tb,s:[[v,MENU]]});
   else out.push({o,by:o.tb,s:this.clips(o)});});this.say(out);};
 g.onHear=function(){if(this.live())this.sayAll();};
 g.onHint=function(){if(!this.live()||this.rt.turn.hint)return;this.rt.hint();this.sayAll();};
 g.next=function(){
  /* whoever ate first goes home, so there is always someone to ask and someone to pay */
  const ate=this.tables.filter(t=>t.st==='ate').sort((a,b)=>a.t-b.t);while(ate.length>2)this.leave(ate.shift());
  this.orders=[];this.ph='gap';this.w=0.55/Math.max(0.8,this.rt.speed());};
 g.finish=function(){if(this.ph==='over')return;this.ph='over';this.w=1.2;this.say([{by:'grace',t:END,hold:4,s:[['grace',END]]}]);P.bell();};
 g.onTimeUp=function(turn){this.held=null;this.grab=null;this.fin.stop();this.go=null;const os=this.open();this.ph='late';this.w=1.6;this.back();this.boy=null;
  os.forEach(o=>{if(o.kind!=='take')this.left(o).forEach((n,i)=>{n.ok=true;const s=this.slots.find(q=>q.it&&same(q.it,n)),a=s||this.home;this.fly(n,a.x,a.y,o.tb,o.need.indexOf(n),0.3+i*0.25);});else o.need.forEach((n,i)=>{n.ok=true;this.fly(n,this.p.x,this.p.y-HOLD,o.tb,i,0.3+i*0.2);});o.done=true;o.late=true;});
  this.rt.endTurn(turn);this.say([{by:'grace',t:NEVER,s:[['grace',NEVER]]}]);};

 /* ================= the pass and the tray ================= */
 g.trayAt=function(){return {x:this.p.x,y:this.p.y-HOLD+this.p.dip};};
 /* a dish from the pass: it flies onto the tray; at: where on the tray [u, v] */
 g.put=function(s,at,late){if(!s||!s.it)return false;if(this.on.length+this.air.filter(a=>a.tray).length>=4){Sound.boing();S.toast(this,'The tray is full.',1.4);return false;}
  const q={it:s.it,s,u:at[0],v:at[1],du:0,dv:0,a:0,da:0,r:pxOf(s.it)*0.36};s.it=null;this.air.push({q,it:q.it,tray:true,x:s.x,y:s.y,t:-(late||0),d:0.32,z:1});return true;};
 g.spot=function(q){const r=pxOf(q)*0.36;let best=[0,0],bd=-1;for(let i=0;i<24;i++){const a=i*2.4,k=i<8?0.15:i<16?0.5:0.62,u=Math.cos(a)*RX*k,v=Math.sin(a)*RX*k;let d=60;for(const o of this.on.concat(this.air.filter(a=>a.tray).map(a=>a.q)))d=Math.min(d,Math.hypot(o.u-u,o.v-v)-o.r-r);d-=k*8;if(d>bd||i===0){bd=d;best=[u,v];}}return best;};
 /* off the tray, back to its place on the pass */
 g.off=function(q,late){this.on=this.on.filter(o=>o!==q);const a=this.trayAt();this.air.push({it:q.it,home:q.s,x:a.x+q.u,y:a.y+q.v*FLAT,t:-(late||0),d:0.5,z:1});};
 g.back=function(){this.on.slice().forEach((q,i)=>this.off(q,i*0.08));};
 g.fly=function(it,x,y,tb,i,late){this.air.push({it,tb,i,x,y,t:-(late||0),d:0.42,z:1});};
 g.slotAt=function(x,y){return this.slots.find(s=>s.it&&x>=s.x-27&&x<s.x+27&&y>=s.y-48&&y<=s.y+10)||null;};
 g.home1=function(){return Math.abs(this.p.x-this.home.x)<14&&Math.abs(this.p.y-this.home.y)<14;};
 g.walkTo=function(x,y,sp,then){y=Math.max(this.lane[0],Math.min(this.lane[1],y));this.go={x,y,sp,then,px:this.p.x,py:this.p.y};};
 g.dishAt=function(x,y){const a=this.trayAt();return this.on.slice().sort((p,q)=>q.v-p.v).find(q=>{const s=pxOf(q.it);return Math.abs(x-a.x-q.u)<s*0.5&&y>a.y+q.v*FLAT-s&&y<a.y+q.v*FLAT+5;});};

 g.onDown=function(x,y){
  if(!this.live()||y<38)return false;const p=this.p,s=this.slotAt(x,y);this.act=0;
  if(s){this.held={s,x,y,sx:x,sy:y};if(!this.home1())this.walkTo(this.home.x,this.home.y,this.on.length?230:430);Sound.pop();return true;}
  if(this.go&&this.go.then)return true; /* she is just putting it on a table */
  if(Math.abs(x-p.x)<66&&y>p.y-HOLD-44&&y<p.y+12){this.go=null;this.grab={x,y,sx:x,sy:y,ox:p.x-x,oy:p.y-y,far:0};Sound.pop();return true;}
  /* a tap on the guest who is waiting says the order again */
  const o=this.open().find(o=>o.kind==='take'?Math.abs(x-this.gr.x)<30&&Math.abs(y-this.gr.y+34)<40:Math.abs(x-o.tb.x)<40&&y<o.tb.b&&y>o.tb.b-106);if(o){this.sayAll();return true;}return x<PASS;};
 g.onMove=function(x,y){const h=this.held,q=this.grab;if(h){h.x=x;h.y=y;}if(q){q.far+=Math.hypot(x-q.x,y-q.y);q.x=x;q.y=y;}};
 const up=rt=>rt.isAuto()?0:S.holdY();
 g.overTray=function(h){const a=this.trayAt(),y=h.y+8-up(this.rt);return h.x>PASS-6&&Math.abs(h.x-a.x)<RX+22&&Math.abs(y-a.y)<46?[h.x-a.x,(y-a.y)/FLAT]:null;};
 const inside=(at,r)=>{const m=RX-r-3,d=Math.hypot(at[0],at[1]);return d>m?[at[0]*m/d,at[1]*m/d]:at;};
 g.onUp=function(x,y,cancel){
  const h=this.held,q=this.grab;this.held=null;this.grab=null;if(cancel||!this.live())return;
  if(h){if(!h.s.it)return;/* a second finger or a key took it already */if(Math.hypot(x-h.sx,y-h.sy)<10){this.put(h.s,this.spot(h.s.it));return;}
   const at=this.overTray(h);if(!at){Sound.place();return;}if(this.on.length>=4){Sound.boing();S.toast(this,'The tray is full.',1.4);return;}
   const it=h.s.it,a=inside(at,pxOf(it)*0.36);h.s.it=null;this.on.push({it,s:h.s,u:a[0],v:a[1],du:0,dv:0,a:0,da:0,r:pxOf(it)*0.36});this.land();return;}
  if(q){if(q.far<9){const d=this.dishAt(x,y);if(d&&this.kind!=='take')this.off(d);else if(this.nearTable()&&this.on.length)this.serve(this.nearTable());return;}
   const tb=this.nearTable();if(tb&&this.on.length)this.serve(tb);}};
 g.land=function(){this.p.dd+=46;Sound.place();};
 /* keys: arrows go to the dishes and the tables, E takes the dish, or carries the tray there */
 g.targets=function(){if(!this.live()||this.go&&this.go.then)return [];const o=this.slots.filter(s=>s.it).map(s=>({id:'s'+s.i,x:s.x-25,y:s.y-47,w:50,h:54}));if(this.on.length)this.tables.forEach(t=>{if(t.st==='menu'||t.st==='ate')o.push({id:'t'+t.i,x:t.x-40,y:t.b-104,w:80,h:104});});return o;};
 g.pick=function(id){if(!this.live())return;const n=+id.slice(1);if(id[0]==='s'){const s=this.slots[n];if(s.it&&this.put(s,this.spot(s.it))&&!this.home1())this.walkTo(this.home.x,this.home.y,230);}else if(this.on.length)this.serve(this.tables[n]);};

 /* ================= carrying ================= */
 /* the table she would serve if she let go here */
 g.nearTable=function(){const p=this.p;let b=null,bd=1e9;if(p.x<this.home.x+4&&Math.abs(p.y-this.home.y)<12)return null;for(const t of this.tables){const dx=Math.abs(p.x-t.x),dy=Math.abs(p.y-t.b);if(dx>92||dy>54||t.st==='gone')continue;const d=dx+dy*1.4;if(d<bd){bd=d;b=t;}}return b;};
 /* the tray goes where her hand goes, with the weight of a person walking; what stands on it is only held by friction */
 g.carry=function(dt){
  const rt=this.rt,p=this.p,q=this.grab;let tx=p.x,ty=p.y;
  if(q){if(!rt.isAuto()&&S.holdY()){const want=HOLD-44;if(q.oy<want)q.oy=Math.min(want,q.oy+dt*160);}tx=q.x+q.ox;ty=q.y+q.oy;}
  else if(this.go){const o=this.go,dx=o.x-o.px,dy=o.y-o.py,d=Math.hypot(dx,dy),m=Math.min(d,o.sp*dt);if(d>0.01){o.px+=dx/d*m;o.py+=dy/d*m;}tx=o.px;ty=o.py;}
  tx=Math.max(this.home.x-14,Math.min(622,tx));ty=Math.max(this.lane[0],Math.min(this.lane[1],ty));
  let wx=(tx-p.x)/0.11,wy=(ty-p.y)/0.11;const w=Math.hypot(wx,wy);if(w>640){wx*=640/w;wy*=640/w;}
  const e=1-Math.exp(-dt/0.065),ox=p.vx,oy=p.vy;p.vx+=(wx-p.vx)*e;p.vy+=(wy-p.vy)*e;p.x+=p.vx*dt;p.y+=p.vy*dt;
  const ax=(p.vx-ox)/dt,ay=(p.vy-oy)/dt*1.35;p.ax+=(ax-p.ax)*Math.min(1,dt/0.03);p.ay+=(ay-p.ay)*Math.min(1,dt/0.03);
  /* the tray leans into it and swings back */
  p.dt+=(-p.tilt*190-p.dt*15+p.ax*0.0042)*dt;p.tilt=Math.max(-0.2,Math.min(0.2,p.tilt+p.dt*dt));p.dd+=(-p.dip*260-p.dd*14)*dt;p.dip=Math.max(-6,Math.min(8,p.dip+p.dd*dt));
  this.slide(dt);
  if(this.go&&!q&&Math.hypot(this.go.x-p.x,this.go.y-p.y)<3&&Math.hypot(p.vx,p.vy)<24){const f=this.go.then;this.go=null;f&&f();}};
 g.slide=function(dt){
  const p=this.p,hold=[0,2600,2150,1850][this.level],mu=1400,an=Math.hypot(p.ax,p.ay);let loose=false;
  for(const q of this.on){
   const sp=Math.hypot(q.du,q.dv);if(sp<3&&an<hold){q.du=q.dv=0;}else{q.du-=p.ax*dt;q.dv-=p.ay*dt;const s2=Math.hypot(q.du,q.dv),f=Math.min(s2,mu*dt);if(s2>0){q.du-=q.du/s2*f;q.dv-=q.dv/s2*f;}}
   q.u+=q.du*dt;q.v+=q.dv*dt;q.da+=(-q.a*150-q.da*9-(p.ax+(sp>3?-q.du*6:0))*0.010)*dt;q.a=Math.max(-0.42,Math.min(0.42,q.a+q.da*dt));
   /* the rim holds a slow one; a fast one goes over */
   const d=Math.hypot(q.u,q.v),m=RX-q.r*0.55;if(d>m){const nx=q.u/d,ny=q.v/d,out=q.du*nx+q.dv*ny;if(out<190){q.u=nx*m;q.v=ny*m;if(out>0){q.du-=nx*out*1.35;q.dv-=ny*out*1.35;if(out>45){Sound.tone(1500+Math.random()*300,0.05,'triangle',0.04);q.da+=nx*2.4;}}}else if(d>RX+3)q.gone=true;loose=loose||d>m-3;}}
  for(let i=0;i<this.on.length;i++)for(let j=i+1;j<this.on.length;j++){const a=this.on[i],b=this.on[j],dx=b.u-a.u,dy=b.v-a.v,d=Math.hypot(dx,dy)||0.1,m=(a.r+b.r)*0.92;if(d<m){const k=(m-d)/2/d;a.u-=dx*k;a.v-=dy*k;b.u+=dx*k;b.v+=dy*k;const r=((b.du-a.du)*dx+(b.dv-a.dv)*dy)/d;if(r<0){const n=r*0.5/d;a.du+=dx*n;a.dv+=dy*n;b.du-=dx*n;b.dv-=dy*n;if(r<-60)Sound.tone(1900,0.04,'triangle',0.03);}}}
  const a=this.trayAt();for(const q of this.on)if(q.gone){this.on=this.on.filter(o=>o!==q);const n=Math.hypot(q.du,q.dv)||1;this.fall.push({it:q.it,s:q.s,x:a.x+q.u,y:a.y+q.v*FLAT,vx:q.du/n*70+p.vx*0.35,vy:-60,a:q.a,va:q.du>0?5:-5,fl:Math.min(this.fl-14,p.y+q.v*0.3+4),t:0});this.drop1();}};
 g.drop1=function(){const rt=this.rt;rt.slip();this.hadSlip=true;S.toast(this,'Oops! Get another one.',1.8);if(!this.warned&&!(rt.talkT>0)){this.warned=true;this.say([{by:'grace',t:SLOW,s:[['grace',SLOW]]}]);}};
 /* the boy who runs between the tables */
 g.runBoy=function(dt){
  const b=this.boy,rt=this.rt,p=this.p;
  if(!b){if(this.level>1&&this.live()&&!this.boyed&&this.on.length&&p.x>this.home.x+34&&!rt.turn.demo&&rt.turn.phase!=='warm'){this.boyed=true;if(this.no%2===0||this.level===3)this.boy={x:668,y:this.mid,i:0,path:[[344,this.mid],[330,this.mid+13],[690,this.mid+13]],hit:0,_row:1};}return;}
  const q=b.path[b.i];if(!q){this.boy=null;return;}if(b.hit>0)b.hit-=dt;const sp=(b.hit>0.7?0:118)*Math.max(0.9,rt.speed()),dx=q[0]-b.x,dy=q[1]-b.y,d=Math.hypot(dx,dy),m=Math.min(d,sp*dt);if(d<2)b.i++;else{b.x+=dx/d*m;b.y+=dy/d*m;}
  if(!(b.hit>0)&&Math.abs(b.x-p.x)<24&&Math.abs(b.y-p.y)<15){b.hit=1.1;const s=p.x>b.x?1:-1;this.on.forEach(o=>{o.du+=s*rnd(150,235);o.dv+=rnd(-70,70);o.da+=s*3;});p.dd+=90;Sound.boing();rt.shake&&rt.shake(0.15);}};

 /* ================= a table ================= */
 g.serve=function(tb){
  if(tb.st!=='menu'&&tb.st!=='ate')return;const lx=tb.x-70,rx=tb.x+70,x=rx<=622&&!(tb.i===2)&&Math.abs(this.p.x-rx)<Math.abs(this.p.x-lx)||lx<this.home.x-16?rx:lx,d=Math.hypot(x-this.p.x,tb.b+2-this.p.y);
  this.walkTo(x,Math.min(this.lane[1],tb.b+2),d>150?250:190,()=>this.judge(tb));};
 g.judge=function(tb){
  const rt=this.rt,t=rt.turn;if(!this.live())return;const all=this.open(),o=all.find(q=>q.tb===tb),want=all.reduce((a,q)=>a.concat(this.left(q)),[]),a=this.trayAt();
  const mine=[],bad=[];this.on.forEach(q=>{const n=o&&this.left(o).find(m=>same(m,q.it)&&!mine.some(x=>x.n===m));if(n)mine.push({q,n});else if(!want.some(m=>same(m,q.it)))bad.push(q);});
  if(!o||!mine.length&&!bad.length){ /* the wrong table */
   this.miss(this.kind==='take'?NUM[all[0].tb.i]:'table',tb,[{by:tb,t:NOT,s:[[tb.who[1],NOT]]}]);tb.shake=0.5;return;}
  mine.forEach((m,i)=>{m.n.ok=true;this.on=this.on.filter(q=>q!==m.q);this.fly(m.n,a.x+m.q.u,a.y+m.q.v*FLAT,tb,o.need.indexOf(m.n),i*0.14);});
  if(bad.length){const q=bad[0].it,w=this.left(o)[0]||q;bad.forEach((b,i)=>this.off(b,0.9+i*0.1));this.lab={it:q,tb,t:2.6};
   /* the word she mixed up: the size, "with", or the thing itself */
   const wrong=w.k===q.k?(w.ex||q.ex?'with':w.sz||q.sz):w.k;this.miss(wrong,tb,[{by:tb,t:NOT,s:[[tb.who[1],NOT]]},{me:is(q),s:[['nar',is(q)]]}]);tb.shake=0.5;if(o&&!this.left(o).length)this.served(o,true);return;}
  tb.hop=0.3;
  if(this.left(o).length){Sound.right(1);this.say([{by:tb,t:REST,s:[[tb.who[1],REST]]}]);this.homeward();return;}
  this.served(o);};
 /* everything is there; extra: with something nobody asked for */
 g.served=function(o,extra){
  const rt=this.rt,t=rt.turn,tb=o.tb;o.done=true;const y=tb.b-66,mx=this.side(tb),more=this.open().length;if(!t.missed)this.good(o);
  if(extra){if(!more)rt.endTurn();}else if(more){rt.parts.push(new P.FX.Mark(mx,y,true));Sound.right(2);}else{rt.fxRight(mx,y);if(t.special)rt.fxHearts(tb.x,y-26);rt.endTurn();}
  const bye=o.kind==='bill'?BYE:NICE[tb.who[2]]&&o.kind==='order'?NICE[tb.who[2]]:pick(THANKS.slice(tb.who[2]?1:0));if(!extra)this.say([{by:tb,t:bye,s:[[tb.who[1],bye]]}]);
  tb.paid=o.kind==='bill';if(o.kind==='menu')tb.menu=true;else if(!tb.paid){tb.st='ate';tb.t=rt.t;tb.menu=false;}
  if(!more){this.ph='done';this.w=0.7/Math.max(0.8,rt.speed());}this.homeward();};
 /* a tick or a cross goes beside the guest, on the side without a bubble */
 g.side=tb=>tb.i<2?tb.x-36:Math.min(616,tb.x+36);
 g.homeward=function(){if(!this.on.length)this.walkTo(this.home.x,this.home.y,400);};
 g.good=function(o){const rt=this.rt,ok=id=>{if(this.word(id))rt.test(id,true);};o.need.forEach(n=>{if(o.kind==='take')return;ok(n.k);if(n.sz&&o.kind==='order')ok(n.sz);if(n.ex){ok('with');}});if(o.kind==='take')ok(NUM[o.tb.i]);if(o.kind==='bill')ok('bill');};
 /* an English mistake: only the word she really mixed up is marked, the words show, and she tries again */
 g.miss=function(id,tb,talk){
  const rt=this.rt,t=rt.turn;rt.fxWrong(this.side(tb),tb.b-66);this.tries++;if(!t.missed&&!t.demo){const w=this.word(id);if(w&&w.id!==t.word.id){rt.test(t.word.id,true);t.word=w;if(!rt.dir.met.some(m=>m.id===w.id))rt.dir.met.push(w);}rt.markMiss(t);}
  this.open().forEach(o=>{o.show=true;});this.say(talk);this.homeward();};
 /* round the table and along the lane in the middle, never through the trolley */
 g.aisle=tb=>tb.i===3?tb.x-48:tb.x+(tb.i===2?-48:48);
 g.leave=function(tb){tb.st='gone';tb.paid=false;tb.clear=0.25;const s=this.seat(tb),r=690+this.rt.vw.r;const e=this.aisle(tb);tb.walk={x:s.x,y:s.y,path:[[e,s.y],[e,this.mid],[r,this.mid]],out:true};};
 g.arrive=function(tb){const l=this.bag.shift();this.bag.push(tb.who);tb.who=l;const s=this.seat(tb),r=684+this.rt.vw.r,y=this.mid,e=this.aisle(tb);tb.walk={x:r,y,path:[[e,y],[e,s.y],[s.x,s.y]],out:false};};
 g.guests=function(dt){for(const tb of this.tables){if(tb.hop>0)tb.hop-=dt;if(tb.shake>0)tb.shake-=dt;if(tb.clear>0){tb.clear-=dt;if(tb.clear<=0){tb.food=[];tb.menu=false;}}const w=tb.walk;if(!w)continue;const q=w.path[0],sp=105*Math.max(0.9,this.rt.speed()),dx=q[0]-w.x,dy=q[1]-w.y,d=Math.hypot(dx,dy),m=Math.min(d,sp*dt);if(d>0){w.x+=dx/d*m;w.y+=dy/d*m;}
   if(d-m<0.5){w.path.shift();if(!w.path.length){tb.walk=null;if(w.out)this.arrive(tb);else{tb.st='menu';tb.menu=true;tb.hop=0.3;Sound.place();}}}}};

 g.update=function(dt){if(this.held&&!this.held.s.it)this.held=null;/* a key or a second finger took that dish already */
  const rt=this.rt;S.toastStep(this,dt);if(this.talk){this.talk.t-=dt;if(this.talk.t<=0)this.talk=null;}if(this.lab){this.lab.t-=dt;if(this.lab.t<=0)this.lab=null;}if(this.gh>0)this.gh-=dt;for(const s of this.slots)if(s.pop>0)s.pop-=dt;
  if(this.curT>0)this.curT-=dt;if(this.cur&&!(rt.talkT>0)&&!(this.curT>0))this.nextSay();
  for(let k=dt;k>0;k-=1/60)this.carry(Math.min(k,1/60));
  this.runBoy(dt);this.guests(dt);
  for(const a of this.air){a.t+=dt;if(a.t<a.d)continue;a.gone=true;if(a.tray){if(this.live()||this.ph==='gap'){this.on.push(a.q);this.land();}else a.q.s.it=a.it;}else if(a.home){a.home.it=a.it;a.home.pop=0.2;Sound.place();}else if(a.tb){Sound.place();if(!THING[a.it.k]){if(a.tb.fresh!==this.orders){a.tb.food=[];a.tb.fresh=this.orders;}a.tb.food[a.i]=a.it;a.tb.menu=false;}else a.tb.thing={it:a.it,t:1.3};}}
  this.air=this.air.filter(a=>!a.gone);for(const tb of this.tables)if(tb.thing){tb.thing.t-=dt;if(tb.thing.t<=0){const s=this.slots.find(s=>s.i>8&&!s.it);if(s&&!this.slots.some(q=>q.it&&same(q.it,tb.thing.it))){this.slots[9+['card','cash','menu'].indexOf(tb.thing.it.k)].it=tb.thing.it;}tb.thing=null;}}
  for(const f of this.fall){f.t+=dt;if(f.y<f.fl||f.vy<0){f.vy+=620*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.a+=f.va*dt;if(f.y>=f.fl){f.y=f.fl;f.hit=f.t;Sound.bang();for(let i=0;i<9;i++)rt.parts.push(new P.FX.Px(f.x+rnd(-8,8),f.y-4,rnd(-45,45),rnd(-70,-20),0.4,pick(['#ffffff','#e6ecf2','#c9b190'])));}}else if(f.t-f.hit>0.9){f.gone=true;if(f.s&&!f.s.it){f.s.it=f.it;f.s.pop=0.35;Sound.pick();}rt.poof(f.x,f.y-8);}}this.fall=this.fall.filter(f=>!f.gone);
  this.near=this.live()&&this.on.length&&(this.grab||this.go&&this.go.then)?this.nearTable():null;
  if(this.ph==='gap'){this.w-=dt;if(this.w<=0&&!this.air.length&&!this.fall.length&&!(rt.talkT>0)){if(this.on.length)this.back();else if(!this.tables.some(t=>t.walk&&t.walk.out)||this.tables.filter(t=>t.st==='menu').length>1)this.ask();}}
  else if(this.ph==='done'||this.ph==='late'){if(!(rt.talkT>0)&&!this.cur&&!this.air.length){this.w-=dt;if(this.w<=0){this.tables.forEach(t=>{if(t.paid)this.leave(t);});this.orders.forEach(o=>{if(!o.late)return;if(o.kind==='bill')this.leave(o.tb);else if(o.kind==='menu')o.tb.menu=true;else{o.tb.st='ate';o.tb.t=rt.t;o.tb.menu=false;}});if(!this.home1())this.homeward();this.next();}}}
  else if(this.ph==='over'){if(!(rt.talkT>0)){this.w-=dt;if(this.w<=0)rt.endRound();}}
  this.auto(dt);this.fin.step(dt);};

 /* the example and the checks: the same finger moves she makes */
 g.auto=function(dt){
  const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.talkT>0||rt.lockT>0||this.go||this.air.length||this.fall.length||this.cur)return;
  const demo=!!rt.turn.demo;this.act+=dt;if(this.act<(demo?0.6:0.35))return;this.act=0;const os=this.open(),a=this.trayAt();
  if(this.bad==null)this.bad=rt.auto&&rt.err&&!demo&&Math.random()<rt.err&&!this.tries?(this.kind==='take'||Math.random()<0.4?'table':'dish'):'';
  const want=os.reduce((q,o)=>q.concat(this.left(o)),[]).filter(n=>!this.on.some(q=>same(q.it,n)));
  if(want.length&&this.kind!=='take'&&!(this.bad==='dish'&&this.on.length>=want.length+0&&this.on.some(q=>q.foil))){
   let n=want[0],s=this.slots.find(q=>q.it&&same(q.it,n));
   if(this.bad==='dish'){const foil=pick(this.slots.filter(q=>q.it&&!THING[q.it.k]===!THING[n.k]&&!want.some(m=>same(m,q.it))));this.bad='';if(foil)s=foil;}
   if(!s)return;const at=this.spot(s.it),x=a.x+at[0],y=a.y+at[1]*FLAT;f.x=s.x+16;f.y=s.y;f.go([[s.x,s.y-20,0.12],[x,y-8,0.14]],null,demo?300:520);return;}
  if(!this.on.length)return;
  const left=os.find(o=>o.kind==='take'||this.left(o).some(n=>this.on.some(q=>same(q.it,n))))||os[0];let tb=left.tb;if(this.bad==='table'){tb=pick(this.tables.filter(t=>t!==tb&&!os.some(o=>o.tb===t)&&(t.st==='menu'||t.st==='ate')))||tb;this.bad='';}
  const p=this.p,lx=tb.x-68,y=Math.min(this.lane[1],tb.b),gx=p.x+14,gy=p.y-22,dx=lx-p.x,dy=y-p.y;f.x=gx;f.y=gy+8;f.go([[gx,gy,0.2],[gx+dx*0.5,gy+dy*0.35,0],[gx+dx,gy+dy,0.45]],null,demo?190:240);};

 /* ================= the picture ================= */
 /* the terrace, drawn once for each screen: the courtyard with more paving, evening light, the awning over the whole width, and the
    kitchen pass on the left out of the green shop front */
 g.over=function(q){
  const v=this.rt.vw,yard=pic(YARD),fr=pic(FRONT),H=Math.ceil(v.H),l=-Math.ceil(v.l)-1,W=Math.ceil(v.W)+3,dy=S.shift(this.rt,40);
  if(yard){const y0=110-dy,strips=[[322,38],[84,26]];let y=y0,k=0;q.save();q.beginPath();q.rect(138,y0,364,322-110);q.clip();while(y<322-dy){const s=strips[k%2],fx=k%4>1;q.save();if(fx){q.translate(640,0);q.scale(-1,1);}q.drawImage(yard,138,s[0],364,s[1],138,y,364,s[1]);q.restore();y+=s[1];k++;}q.restore();
   /* a tall screen: more rows of paving under the painting */
   y=360-dy;while(y<H){const s=strips[k%2];for(let x=l-((l%364)+364)%364-364;x<l+W;x+=364)q.drawImage(yard,138,s[0],364,s[1],x,y,364,s[1]);y+=s[1];k++;}}
  /* March: paving right across, and the square with the film's gate behind the rail */
  if(this.film&&yard){for(let y=30-dy%1,k=0;y<H;k++){const s=[[322,38],[84,26]][k%2];for(let x=138-364*3,n=0;x<l+W;x+=364,n++){if(x+364<l)continue;q.save();if((n+(k%4>1?1:0))%2){q.translate(x*2+364,0);q.scale(-1,1);}q.drawImage(yard,138,s[0],364,s[1],x,y,364,s[1]);q.restore();}y+=s[1];}
   const far=pic(FAR),y1=this.ub-42;if(far){R(q,l,30,W,y1-150-30,'#b9a3cf');q.drawImage(far,0,y1-150);if(l+W>640){q.save();q.translate(1280,0);q.scale(-1,1);q.drawImage(far,0,y1-150);q.restore();}q.globalAlpha=0.3;R(q,PASS,y1,l+W-PASS,5,'#1a0c14');q.globalAlpha=1;}}
  /* evening */
  q.globalCompositeOperation='multiply';q.fillStyle='#c2a8cf';q.fillRect(l,0,W,H);q.globalCompositeOperation='lighter';
  for(const [x,y,r,a] of [[438,this.ub-52,190,0.34],[214,60,150,0.22],[640,this.lb-40,150,0.16]]){const e=q.createRadialGradient(x,y,4,x,y,r);e.addColorStop(0,'rgba(255,176,84,'+a+')');e.addColorStop(1,'rgba(255,150,60,0)');q.fillStyle=e;q.fillRect(l,0,W,H);}
  if(this.film)for(const [x,y,r,a] of [[312,this.ub-94,46,0.6],[466,this.ub-94,46,0.6],[389,this.ub-84,80,0.3],[592,this.ub-72,100,0.42]]){const e=q.createRadialGradient(x,y,2,x,y,r);e.addColorStop(0,'rgba(255,226,140,'+a+')');e.addColorStop(1,'rgba(255,170,80,0)');q.fillStyle=e;q.fillRect(l,0,W,H);}
  q.globalCompositeOperation='source-over';
  if(!fr)return;
  /* the pass: planks, a post, four shelves */
  const w=PASS-l-18,put=(sx,sy,sw,sh,x,y,fy)=>{q.save();if(fy){q.translate(0,y*2+sh);q.scale(1,-1);}q.drawImage(fr,sx,sy,sw,sh,x,y,sw,sh);q.restore();};
  q.globalAlpha=0.3;R(q,PASS,30,8,H,'#1a0c14');q.globalAlpha=1;
  for(let x=PASS-18-346;x>l-346;x-=346)for(let y=100,k=0;y<H;y+=84,k++)put(80,96,346,84,x,y,k%2===1);for(let x=PASS-18-346;x>l-346;x-=346)put(80,36,346,64,x,36);R(q,l,30,w,8,'#24403c');
  for(let y=36,k=0;y<H;y+=90,k++)put(566,58,20,90,PASS-20,y,k%2===1);R(q,PASS-1,36,1,H,INK);R(q,PASS-21,36,1,H,'#1c332d');
  this.rows.forEach((y,i)=>{const h=i===3?27:14;q.globalAlpha=0.35;R(q,l,y+h-2,w+2,7,'#0d1a16');q.globalAlpha=1;for(let x=PASS-20-320;x>l-320;x-=320)q.drawImage(fr,80,234,320,h-3,x,y-2,320,h-3);R(q,l,y-3,w+2,1,'#4a2410');for(let x=PASS-20-320;x>l-320;x-=320)q.drawImage(fr,80,259,320,3,x,y+h-5,320,3);});
  /* the awning, in the café's green */
  const aw=canvas(640,40),c=aw.getContext('2d');c.drawImage(fr,0,0,640,40,0,0,640,40);c.globalCompositeOperation='hue';c.fillStyle='#2f8f6c';c.fillRect(0,0,640,40);c.globalCompositeOperation='multiply';c.fillStyle='#eadfe0';c.fillRect(0,0,640,40);
  q.globalAlpha=0.28;R(q,l,38,W,7,'#1a0c14');q.globalAlpha=1;q.drawImage(aw,0,0);if(l<0){q.save();q.scale(-1,1);q.drawImage(aw,0,0);q.restore();}if(l+W>640){q.save();q.translate(1280,0);q.scale(-1,1);q.drawImage(aw,0,0);q.restore();}};
 g.back0=function(c){S.back(this,c,YARD,{y:40,low:30,key:[FRONT].concat(this.film?[FAR]:[]).map(s=>pic(s)?1:0).join('')+this.fl,over:q=>this.over(q)});};
 g.stand=function(c,src,x,y){const im=pic(src);if(im)c.drawImage(im,Math.round(x-im.naturalWidth/2),Math.round(y-im.naturalHeight));};
 g.drawTable=function(c,tb,t){
  const x=Math.round(tb.x),b=Math.round(tb.b),lit=this.near===tb;S.blob(c,x,b-3,34,0.3);if(lit){c.globalAlpha=0.55+0.25*Math.sin(t*8);disc(c,x,b-3,38,9,GOLD);c.globalAlpha=1;}
  this.stand(c,TABLE,x,b);
  /* its number */
  const n=String(tb.i+1);panel(c,x-10,b-36,20,20,lit?'#ffe066':'#fff8e6',{flat:1});text(c,n,x+0.5,b-26.5,20,INK,'center','J');
  if(tb.menu&&tb.st!=='gone')S.cover(c,S.card('menu'),x-12,b-64,24,22);
  tb.food.forEach((q,i)=>{if(q&&!THING[q.k])item(c,q,x+(tb.food.length>2?[-23,0,22][i]:[-17,16][i]),b-46+(i===1&&tb.food.length>2?4:0),0.72);});if(tb.thing)item(c,tb.thing.it,x,b-44,0.85);};
 g.drawGuest=function(c,tb){if(tb.walk){const f=P.walkFrame(tb.walk,0);P.sprite(c,tb.who[0],tb.walk.x,tb.walk.y,f.row,f.fr);return;}if(tb.st==='gone')return;const s=this.seat(tb),k=tb.shake>0?(Math.floor(tb.shake*30)%2?1.5:-1.5):0;P.sprite(c,tb.who[0],s.x+k,s.y-L.hopY(tb.hop),0,0,true);};
 /* she holds the tray over her head with both hands. Her walking picture has the arms hanging down, so they are taken off a copy of it
    (rows 32 to 46, outside her shirt) and raised arms in her own colours are drawn under the tray; sideways the far arm is behind her */
 const NOARM=[[0,0,20],[0,33,48],[3,0,16],[3,32,48]];
 g.herSheet=function(im){if(this._her)return this._her;const cv=canvas(192,256),q=cv.getContext('2d');q.drawImage(im,0,0);
  for(let f=0;f<4;f++){NOARM.forEach(a=>q.clearRect(f*48+a[1],a[0]*64+32,a[2]-a[1],15));q.clearRect(f*48+32,35,16,6);q.clearRect(f*48+31,3*64+37,17,10);
   const X=f*48,Y=128,st=f%2===0,l=st?25:f===1?24:23;q.clearRect(X,Y+31,l,14);if(st){R(q,X+l-1,Y+31,1,14,'#302321');R(q,X+25,Y+38,1,7,'#181e2e');}else q.clearRect(X+32,Y+36,16,7);}
  return this._her=cv;};
 /* one raised arm from the shoulder (x0, y0) up to the palm under the tray (x1, y1); far: the one behind her */
 function arm(c,x0,y0,x1,y1,far){const k=far?['#61372c','#c68366','#a86a50','#926e5b']:['#805f45','#ecb688','#dca079','#61372c'],n=y0-y1,at=y=>Math.round(x0+(x1-x0)*Math.min(1,(y0-y)/(n*0.8)));
  for(let y=y0;y>y1+3;y--){const x=at(y),sl=y>y0-5;if(sl){R(c,x-3,y,1,1,'#302321');R(c,x-2,y,3,1,far?'#a9b0ba':'#f3f5f6');R(c,x+1,y,1,1,far?'#8c8f92':'#ccd1d7');R(c,x+2,y,1,1,'#302321');}
   else{R(c,x-2,y,1,1,k[0]);R(c,x-1,y,2,1,k[1]);R(c,x+1,y,1,1,k[2]);R(c,x+2,y,1,1,k[3]);}}
  const x=at(y1);R(c,x-3,y1,7,4,k[3]);R(c,x-2,y1,5,3,k[1]);R(c,x-2,y1+2,5,1,k[2]);}
 g.drawHer=function(c){const p=this.p,sp=Math.hypot(p.vx,p.vy),f=P.walkFrame(p,0),x=Math.round(p.x),y=Math.round(p.y),im=pic(C+'char-her-walk.png');P.shadow(c,x,y-2,11);if(!im)return;
  const row=sp<12?0:f.row,fr=sp<12?0:f.fr,X=x-24,Y=y-64,her=this.herSheet(im),side=row===1||row===2,top=dx=>Math.round(this.trayAt().y+5+(RY+3)*Math.sqrt(1-dx*dx/((RX+4)*(RX+4)))+Math.sin(p.tilt)*dx)-1;
  if(!side){const b=row===3;if(b){arm(c,x-7,Y+33,x-13,top(-13));arm(c,x+7,Y+33,x+13,top(13));}c.drawImage(her,fr*48,row*64,48,64,X,Y,48,64);if(!b){arm(c,x-4,Y+34,x-13,top(-13));arm(c,x+8,Y+34,x+14,top(14));}return;}
  c.save();if(row===1){c.translate(x*2,0);c.scale(-1,1);}arm(c,x+6,Y+33,x+14,top(row===1?-14:14),true);c.drawImage(her,fr*48,128,48,64,X,Y,48,64);arm(c,x,Y+34,x-3,top(3));c.restore();};
 g.drawTray=function(c,t){
  const a=this.trayAt(),h=this.held,at=h&&this.overTray(h),im=tray();c.save();c.translate(a.x,a.y);c.rotate(this.p.tilt);
  if(at&&this.on.length<4){c.globalAlpha=0.5+0.3*Math.sin(t*9);disc(c,0,1,RX+7,RY+5,GOLD);c.globalAlpha=1;}
  c.imageSmoothingEnabled=true;c.drawImage(im,-62,-27);c.imageSmoothingEnabled=false;
  if(at&&this.on.length<4){const q=inside(at,pxOf(h.s.it)*0.36);c.globalAlpha=0.35;disc(c,Math.round(q[0]),Math.round(q[1]*FLAT),Math.round(pxOf(h.s.it)*0.36),5,'#2a3442');c.globalAlpha=1;}
  this.on.slice().sort((p,q)=>p.v-q.v).forEach(q=>{const y=q.v*FLAT;c.globalAlpha=0.3;disc(c,Math.round(q.u),Math.round(y+1),Math.round(q.r),4,'#2a3442');c.globalAlpha=1;c.save();c.translate(q.u,y+3);c.rotate(q.a);item(c,q.it,0,0);c.restore();});c.restore();};
 /* what someone says, beside their head */
 g.bubble=function(c,o,lines,shown){
  const rt=this.rt;if(o==='grace'){S.beside(c,rt,{x:PASS+4,side:'right',y:Math.max(42,this.gr.y-74),lines,shown,ty:16});return;}
  const right=o.i===0||o.i===1,y=Math.max(42,Math.round(o.b-38-64-(lines.length>1?8:-4)));S.beside(c,rt,{x:right?o.x+25:o.x-25,side:right?'left':'right',y,lines,shown,ty:Math.min(shown?10+lines.length*17-12:16,Math.max(14,o.b-84-y))});};
 g.countPic=(c,x,y)=>{S.cover(c,S.card('table'),x-2,y,22,22);};
 g.draw=function(c,t){
  const rt=this.rt,turn=rt.turn,v=rt.vw,fl=this.fl,hint=!!(turn&&turn.hint)||this.tries>1,help=this.live()&&hint;this.back0(c);
  /* the pass */
  const want=help?this.open().reduce((a,o)=>o.kind==='take'?a:a.concat(this.left(o)),[]):[];
  for(const s of this.slots){if(!s.it||this.held&&this.held.s===s)continue;const lit=want.some(n=>same(n,s.it))&&!this.on.some(q=>same(q.it,s.it));if(s.pop>0.3)continue;const k=s.pop>0?1-s.pop/0.3:1;
   if(lit)S.ring(c,s.x,s.y-20,24,t);c.globalAlpha=0.35;disc(c,s.x,s.y,Math.round(pxOf(s.it)*0.4),3,'#1a0c05');c.globalAlpha=1;item(c,s.it,s.x,s.y+1-(k<1?(1-k)*14:0),0.6+0.4*k);}
  /* lamps on the awning */
  for(let i=0;i<9;i++){const x=214+i*52;if(x<634)R(c,x,38,1,5,INK),this.stand(c,BULB,x+1,54);}
  /* everyone and everything on the terrace, from the back to the front */
  const E=[];const add=(y,f)=>E.push([y,f]);
  if(this.film){add(this.ub-4,()=>{S.blob(c,612,this.ub-6,18,0.3);const im=pic(SPOT);if(im){c.save();c.translate(1224,0);c.scale(-1,1);this.stand(c,SPOT,612,this.ub-4);c.restore();}});add(this.ub+22,()=>{S.blob(c,586,this.ub+18,36,0.35);this.stand(c,CASES,586,this.ub+22);});}
  else add(this.ub-30,()=>this.stand(c,LAMP,438,this.ub-30));add(this.gr.y,()=>P.sprite(c,'boutique-owner',this.gr.x,this.gr.y-L.hopY(this.gh),0,0));
  if(fl>330){add(this.mid-6,()=>{this.stand(c,BOX,612,this.mid-6);});add(this.mid-7,()=>{this.stand(c,BOX,204,Math.min(fl-120,this.mid+4));});}
  this.tables.forEach(tb=>{add(tb.b,()=>this.drawTable(c,tb,t));add(tb.walk?tb.walk.y:tb.b-38,()=>this.drawGuest(c,tb));});
  add(this.p.y,()=>this.drawHer(c));if(this.boy)add(this.boy.y,()=>{const f=P.walkFrame(this.boy,1);P.sprite(c,'passer-bo',this.boy.x,this.boy.y,f.row,f.fr);});
  this.fall.forEach(f=>add(f.fl,()=>{c.save();c.translate(f.x,f.y-(f.hit?5:0));c.rotate(f.hit?(f.va>0?1.35:-1.35):f.a);item(c,f.it,0,f.hit?10:6,f.hit?0.9:1);c.restore();}));
  E.sort((a,b)=>a[0]-b[0]).forEach(e=>e[1]());
  /* how long they will wait: Ms Grace's face */
  const p=S.left(rt);if(p!=null&&this.live())P.face(c,this.gr.x-8+P.faceX(p,t),this.gr.y-84,p,16/13);
  /* the orders */
  if(this.live()&&!this.talk)for(const o of this.open()){const mineNow=this.cur&&this.cur.o===o,w=rt.written(turn)||o.show;if(!w&&!mineNow||this.near===o.tb&&!mineNow)continue;
   if(this.kind==='double'&&!mineNow&&this.cur)continue;let ls=this.lines(o);if(o.kind==='bill'&&this.cur&&(this.cur.n||this.cur.me))ls=ls.slice(0,2);else if(o.was&&o.kind==='bill')ls=ls.slice(2);
   this.bubble(c,o.kind==='take'?'grace':o.tb,ls.map(q=>({s:q[0],done:q[1]!=null&&o.need[q[1]].ok||null})),w);}
  this.drawTray(c,t);
  if(this.cur&&this.cur.me)P.say(c,this.cur.me,this.p.x+30,this.p.y-HOLD-46,{on:rt.speaking>0,t,min:PASS+4,max:634});
  for(const a of this.air){if(a.t<0){if(a.tb||a.home)item(c,a.it,a.x,a.y);continue;}const e=Math.min(1,a.t/a.d),tr=this.trayAt(),tx=a.tray?tr.x+a.q.u:a.home?a.home.x:a.tb.x+(a.i?16:-17),ty=a.tray?tr.y+a.q.v*FLAT+3:a.home?a.home.y:a.tb.b-46;item(c,a.it,a.x+(tx-a.x)*e,a.y+(ty-a.y)*e-Math.sin(e*3.14)*26,a.tb?1-0.28*e:1);}
  if(this.lab)plate(c,np(this.lab.it),Math.max(PASS+60,Math.min(560,this.lab.tb.x)),this.lab.tb.b-15,{fill:'#ffe3da',foot:'#e2a08f'});
  if(this.talk){this.bubble(c,this.talk.by,(this.talk.s.length>18&&/[.!] /.test(this.talk.s)?this.talk.s.replace(/([.!]) /g,'$1\n').split('\n'):[this.talk.s]).map(s=>({s})),true);}
  if(help&&this.on.length&&!want.some(n=>!this.on.some(q=>same(q.it,n)))){const o=this.open()[0];if(o&&!this.near){const y=o.tb.b-112+Math.round(Math.sin(t*6)*3);for(const [e,f] of [[2,INK],[0,GOLD]]){c.fillStyle=f;c.beginPath();c.moveTo(o.tb.x-10-e*1.4,y-e);c.lineTo(o.tb.x+10+e*1.4,y-e);c.lineTo(o.tb.x,y+12+e*1.4);c.closePath();c.fill();}}}
  if(this.held){const h=this.held,y=h.y+8-up(rt);item(c,h.s.it,h.x,y,1.06);}
  S.toastDraw(c,this,Math.max(PASS+90,this.p.x),Math.max(62,Math.round(this.p.y-HOLD-68)));this.fin.draw(c);};

 /* every line this game can say, for the voice builder (game/tools/minigame-lines.js) */
 g.allLines=function(){
  const out=[],w=o=>Object.keys(o).filter(id=>S.word(id)),dr=[].concat(...w(DRINK).map(k=>w(SIZE).map(sz=>({k,sz}))),WITH.map(q=>({k:q[0],ex:q[1]}))),fd=w(FOOD).map(k=>({k}));
  const base=dr.filter(q=>q.sz),say=[BILL,MENU,PAY.card,PAY.cash,NOT,BYE,THANKS[1]];
  /* the film's people */
  dr.forEach(q=>out.push(['tom',one(q)]));for(const [v,ds] of [['tom',dr],['leolin',dr],['kit',base]]){ds.forEach(q=>out.push([v,two(q)]));if(v!=='tom')fd.forEach(q=>out.push([v,also(q)]));}
  base.forEach(q=>out.push(['fang',two(q)+'.']));fd.forEach(q=>out.push(['fang',cap(also(q))]));['large','medium','card','cash'].forEach(s=>out.push(['fang',NOPE(s)]));
  out.push(['kit',LATE],['vivian',TEA.join(' ')],['nar',is(PLAIN)],['nar',is({k:'tea',ex:'sugar'})]);for(const v of ['kit','fang','leolin','vivian'])say.concat(v==='vivian'?[]:REST).forEach(s=>out.push([v,s]));CREW.slice(0,5).forEach(q=>out.push([q[1],NICE[q[2]]]));
  for(const v of ['tom','anna','rose']){dr.forEach(q=>out.push([v,like(q)]));fd.forEach(q=>out.push([v,also(q)]));[BILL,MENU,PAY.card,PAY.cash,NOT,REST,BYE].concat(THANKS).forEach(s=>out.push([v,s]));}
  dr.concat(fd,['card','cash','menu'].map(k=>({k}))).forEach(q=>out.push(['nar',is(q)]));out.push(['nar',CC]);NUM.forEach(n=>out.push(['grace',TAKE(n)]));[SLOW,NEVER,END].forEach(s=>out.push(['grace',s]));return out;};
 return g;
});
})();
