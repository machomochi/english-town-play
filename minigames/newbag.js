/* EnglishTown mini-game: Fill the New Bag (June, the soap counter of the Sun, Shanghai 1937). Everything she owned was in the bag that
   is gone. Her own silver dollars and one lovely new bag are on the counter: she buys it all again, thing by thing.
     1. A slip of paper says what is the matter, in her own words: "I need some soap." "This one is broken." "I need two."
     2. She turns that into a question on three word wheels in a walnut box (a swipe or a tap rolls a wheel) and hits the counter bell:
        Do you have | any | soap?   Can I have | a different | one?   How much | does it | cost?
     3. The shop girl brings what she really asked for. She says the price, and she counts silver dollars onto the tray.
        The money shoots up the brass pipe and the till rings.
     4. She packs it. The bag is 8 squares by 5, a tap turns a thing on its side, and it all has to fit. At the end she shuts the clasp.
   The English mistakes (a heart, once a question): a sentence for a question ("You have any soap?"), "a soap", the wrong thing, and
   another / a different / the same mixed up. The wheels that were right turn green and stay. What she asked for really comes, so she sees what
   she said. "Do you have a paper?" is good English for a newspaper: she gets one, and only the coin is gone.
   Counting money and packing never cost a heart, and have no clock; if she does nothing, the girl helps.
   Levels: 1 two or three words to a wheel, all written, a picture on the slip, the price on a tag; 2 three words, written in the first half;
   3 only her own voice and the girl's, no picture, no number. A charger is asked for once in a while: nobody in 1937 knows what that is.
   Pictures: tools/draft/june/newbag.py. Needs minigames.js, parts.js and stage.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,INK,GOLD,TEAL,RED}=P;
const A='assets/world/',N=A+'june-newbag-',HER='nar',GIRL='shclerk',Z=24,CW=8,CH=5; /* a square of the bag; how many */

/* ---------------- the goods ----------------
   w, h in squares; i its pictures on the goods sheet (6 across, 72x48 each); need what the slip says; a the right small word; n the word on the wheel;
   x what else is on that wheel, the most alike first; bad the picture of a broken one, or one that is too small */
const G={soap:{w:2,h:1,i:[0,1],a:'any',n:'soap',x:['soup','shampoo','towel']},towel:{w:3,h:2,i:[2,3,4],a:'a',n:'towel',x:['toothbrush','pen','soap'],bad:19,why:'small'},
 toothbrush:{w:3,h:1,i:[5,6,7],a:'a',n:'toothbrush',x:['toothpaste','towel','pen'],bad:16},toothpaste:{w:3,h:1,i:[8],a:'any',n:'toothpaste',x:['toothbrush','soap','shampoo']},
 shampoo:{w:1,h:2,i:[9],a:'any',n:'shampoo',x:['soap','toothpaste','paper'],bad:18},tissue:{w:2,h:2,i:[10],a:'any',n:'tissues',x:['paper','towel','snacks']},
 pen:{w:2,h:1,i:[11,12,13],a:'a',n:'pen',x:['paper','toothbrush','towel'],bad:17},paper:{w:2,h:2,i:[14],a:'any',n:'paper',x:['pen','tissues','soap']},
 snack:{w:2,h:2,i:[15],a:'any',n:'snacks',x:['soap','tissues','soup']},charger:{a:'a',n:'charger',x:['pen','toothbrush','towel']}};
const GOODS=Object.keys(G),ASKS=['different','another','same','cost'],idOf={};GOODS.forEach(k=>idOf[G[k].n]=k);
const need=k=>k==='charger'?'My phone is dead. I need a charger.':'I need '+(G[k].a==='a'?'a ':'some ')+G[k].n+'.',askFor=k=>'Do you have '+G[k].a+' '+G[k].n+'?';
const WHY={broken:'Oh no! This one is broken.',small:'This one is too small.',another:'I need two. One is for Daniel.',same:"This one is Daniel's. I love it!",cost:"I can't see the price."},FOR='Now, something for Daniel.';
const Q={different:['Can I have','a different','one?'],another:['Can I have','another','one?'],same:['Can I have','the same','one?'],cost:['How much','does it','cost?']};
const SAY={hi:'Good afternoon, miss! What do you need?',yes:'Yes, we do. Here you are!',another:'Of course. Here is another one!',different:'Of course. Here is a different one!',same:'The same one? Of course!',sorry:'Sorry, miss?',
 me:"Me? No, miss. It's for you!",news:"A paper? Here is today's newspaper!",soup:"Soup? That's on the fifth floor, miss!",charger:'A charger? What is a charger?',free:"Sorry, miss. Here, have some snacks. They're free!",
 many:"That's too much, miss!",thanks:'Thank you, miss!',pack:'Now put it in your bag.',help:'Let me help you, miss.',late:'Sorry, miss. We close soon!',full:"That's everything, miss! Close your bag.",end:'What a beautiful bag! See you soon, miss.'};
const NUM=['','One dollar','Two dollars','Three dollars','Four dollars','Five dollars'],price=n=>NUM[n]+', please.';
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1),mod=(a,n)=>((a%n)+n)%n;
const VOICED={'What does it cost?':1,'Do you have a paper?':1,'Do you have any soup?':1};GOODS.forEach(k=>VOICED[askFor(k)]=1);ASKS.forEach(k=>VOICED[Q[k].join(' ')]=1);
/* a line in one or two rows that fit beside her head */
const rows=(c,s,w)=>{if(textW(c,s,14)<=w)return [{s}];const a=s.split(' ');let best=null;for(let i=1;i<a.length;i++){const p=a.slice(0,i).join(' '),q=a.slice(i).join(' '),m=Math.max(textW(c,p,14),textW(c,q,14));if(!best||m<best.m)best={m,l:[{s:p},{s:q}]};}return best.l;};
/* the bits sheet: tools/draft/june/newbag.py, BITS */
const B={machine:[0,0,392,116],purse:[0,120,176,100],tray:[180,120,160,76],till:[400,0,70,72],coin:[400,80,30,30],capsule:[440,80,16,32],tag:[460,80,34,22]};
const WIN=[438,26],WH=[[10,116],[132,98],[236,102]],ROW=32; /* the window in the wall; the three wheels: x and width in the box */

MiniGames.titles.newbag='Fill the New Bag';
MiniGames.register('newbag',function(){
 const g={view:{minH:288},cfg:{warm:2,rush:3},rulebook:true,controls:'tap',clock:[0,32,28,26],minWords:4,maxWords:8,title:'FILL THE NEW BAG',capX:374,outro:true,voice:GIRL,
  card:{host:'The shop girl',face:'assets/characters/face-shclerk.png',who:GIRL,goal:'Ask, pay, and pack your new bag!'}};
 g.makeWords=function(list,ctx,opts){const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.cfg={warm:2,rush:[0,3,3,4][lv]};
  const a=S.take(list,ctx,{only:w=>GOODS.indexOf(w.id)>=0&&(w.id!=='charger'||lv>1),n:lv>2?5:4,month:6}),b=S.take(list,ctx,{only:w=>ASKS.indexOf(w.id)>=0,n:3,month:6}),o=[];
  while(a.length||b.length){if(a.length)o.push(a.shift());if(a.length&&o.length<3)o.push(a.shift());if(b.length)o.push(b.shift());}
  if(o.length<4)['soap','another','towel','different','cost'].forEach(id=>{if(!o.some(w=>w.id===id))o.push({id,t:id,p:'',pic:false,draw:S.hearIcon});});return o;};
 g.init=function(rt){this.rt=rt;S.preload(['wall','eve','counter','bag','closed','goods','bits'].map(n=>N+n+'.png').concat(['assets/characters/figure-shclerk.png',A+'june-prop-news.png',S.card('soup'),S.card('charger')]));
  this.ph='gap';this.w=0.4;this.then=null;this.wheels=[];this.show=[];this.bag=[];this.loose=[];this.coins=[];this.held=null;this.talk=null;this.slip=null;this.had={};this.k=null;this.boxY=130;this.boxTo=130;this.purY=130;this.purTo=130;
  this.duck=0;this.nod=0;this.bell=0;this.ring=0;this.tillN=null;this.cps=null;this.dust=[];this.bump=0;this.act=0;this.want=null;this.fin=new S.Finger(this);this.t0=0;this.lastP=0;this.onView(rt.vw);};
 g.begin=function(){this.ph='gap';this.w=0.4;this.then=()=>{this.say(SAY.hi);this.wait('talk',0.1,()=>this.turnOn());};};

 /* ---------- where things are ---------- */
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),tall=fl>430;this.T=fl-(tall?196:155);this.sy=S.shift(this.rt,70);this.fk=Math.min(0.74,(this.T-41-v.top)/188);this.gx=82;this.gy=this.T-Math.round(188*this.fk);
  this.mx=8;this.my=fl-117-(tall?12:0);this.foot=this.T+(tall?16:9);this.bx=410;this.by=fl-(tall?210:192);this.ix=this.bx+16;this.iy=this.by+28;this.pur={x:10,y:fl-104-(tall?14:0)};this.tr={x:212,y:fl-92-(tall?18:0)};this.mat={x:200,y:fl-74-(tall?20:0)};
  for(const o of this.bag){const q=this.at(o);o.x=q.x;o.y=q.y;}};
 g.at=function(o){return {x:this.ix+o.cx*Z,y:this.iy+o.cy*Z};};
 g.bellB=function(){return {x:this.mx+340,y:this.my+6+this.boxY,w:52,h:104};};

 /* where the i-th of n things stands on the counter (its top left corner) */
 g.spot=function(i,n,o){const cx=232+(i-(n-1)/2)*86,k=o.h===1&&(n<2||o.w<3)?1.5:1;return {x:Math.round(cx-(o.w||2)*Z/2),y:Math.round(this.foot-(o.h||2)*Z*(1+k)/2),k};};

 /* ---------- a question ---------- */
 g.item=function(k,i){const q=G[k];return {k,i:i==null?pick(q.i):i,w:q.w,h:q.h,rot:0,x:0,y:0,pop:0};};
 g.wait=function(ph,w,then){this.ph=ph;this.w=w;this.then=then;};
 g.say=function(s,more){this.talk={s};this.nod=0.3;this.readT=0.5+s.length*0.045;S.speak(this.rt,[[GIRL,s]].concat(more||[]));};
 g.fresh=function(ok){const l=GOODS.filter(k=>k!=='charger'&&ok(G[k])),n=l.filter(k=>!this.had[k]&&!(this.rt.dir.q||[]).some(q=>q.word&&q.word.id===k)),m=n.length?n:l.filter(k=>!this.had[k]);return pick(m.length?m:l);};
 g.turnOn=function(){const rt=this.rt,t=rt.nextTurn();if(!t){this.finish();return;}
  const id=t.word.id,d=this.d={id,type:G[id]?'need':ASKS.indexOf(id)>=0?id:'need'};this.show=[];this.loose=[];this.tries=0;this.talk=null;this.want=null;this.act=0;this.tillN=null;this.k=null;this.useless=false;
  if(d.type==='need'){d.k=G[id]?id:this.fresh(q=>q.a==='any');d.line=need(d.k);d.t=['Do you have',G[d.k].a,G[d.k].n+'?'];d.two=!!this.had[d.k]&&d.k!=='charger';}
  else{d.t=Q[id];const f=id==='different'?q=>q.bad!=null:id==='same'?q=>q.i.length>2:id==='another'?q=>q.w*q.h<4:()=>true;d.k=this.fresh(f);const q=G[d.k];d.line=id==='different'?WHY[q.why||'broken']:WHY[id];
   d.i=pick(q.i);d.j=pick(q.i.filter(i=>i!==d.i))||d.i;}
  do{d.n=1+Math.floor(Math.random()*(this.level<2?3:5));}while(d.n===this.lastP);this.lastP=d.n;
  this.dress();this.spin();this.boxTo=0;this.purTo=130;this.slip={s:d.line,at:0};this.say1();this.ph='ask';};
 /* what lies on the counter while she thinks */
 g.dress=function(){const d=this.d,put=(i,o)=>Object.assign(this.item(d.k,i),{pop:0.01},o);this.show=d.type==='different'?[put(G[d.k].bad,{bad:1})]:d.type==='another'?[put(d.i)]:d.type==='same'?[put(d.i,{his:1}),put(d.j)]:d.type==='cost'?[put(d.i,{tag:'?'})]:[];if(this.show.length)Sound.place();};
 g.say1=function(){const d=this.d,rt=this.rt;this.readT=0;S.speak(rt,(d.two?[[HER,FOR]]:[]).concat([[HER,d.line]]),rt.turn&&(rt.turn.slow||rt.dir.slow));};
 /* the words on the three wheels: the right one first, then the slips of the tongue */
 g.spin=function(){const d=this.d,lv=this.rt.turn.demo?1:this.level;let o;
  if(d.type==='need'){const q=G[d.k];o=[['Do you have','You have','Are you have'],q.a==='a'?['a','any','an']:['any','a',q.n.slice(-1)==='s'?'an':'many'],[q.n+'?'].concat(q.x.map(n=>n+'?'))];}
  else if(d.type==='cost')o=[['How much','How many','What'],['does it','is it','it'],['cost?','costs?']];
  else o=[['Can I have','I can have','Can you have'],[d.t[1]].concat(['another','a different','the same'].filter(s=>s!==d.t[1])),['one?']];
  const n=lv<2?[2,d.type==='need'||d.type==='cost'?2:3,2]:lv<3?[3,3,3]:[3,3,4];
  this.wheels=o.map((l,i)=>{const r=l[0],w=shuffle(l.slice(0,n[i]));return {o:w,r:w.indexOf(r),n:w.length,ok:w.length<2,bad:0,to:0,pos:0,tick:0};});
  for(const w of this.wheels)if(w.n>1){w.to=(w.r+1+Math.floor(Math.random()*(w.n-1)))%w.n;if(w===this.wheels[0]&&lv<3&&Math.random()<0.4)w.to=w.r;w.pos=w.to-(w.n>2?3:0.6);}};
 g.val=function(w){return w.o[mod(Math.round(w.to),w.n)];};
 g.live=function(){const rt=this.rt,t=rt.turn;return this.ph==='ask'&&!!t&&!t.done&&!(rt.lockT>0);};
 g.onHear=function(){if(this.ph==='ask')this.say1();else if(this.ph==='pay')this.askPay();};
 /* the hint sets the first wheel that is wrong */
 g.onHint=function(){if(!this.live())return;this.rt.hint();const w=this.wheels.find(q=>!q.ok&&mod(q.to,q.n)!==q.r)||this.wheels.find(q=>!q.ok);if(w){w.to=this.near(w);w.ok=true;Sound.place();}};
 g.near=function(w){if(w.n<3)return w.r;const a=Math.round(w.to);for(let k=0;k<w.n;k++){if(mod(a+k,w.n)===w.r)return a+k;if(mod(a-k,w.n)===w.r)return a-k;}return a;};
 g.roll=function(w,d){if(w.ok||w.n<2){Sound.pop();return;}w.to=w.n<3?Math.max(0,Math.min(1,w.to+d)):w.to+d;Sound.tone(300,0.03,'square',0.03);};

 /* ---------- the bell ---------- */
 g.ask=function(){const rt=this.rt;if(!this.live())return;const d=this.d,v=this.wheels.map(w=>this.val(w)),s=v.join(' ');this.want=null;this.bell=0.5;Sound.tone(1568,0.5,'sine',0.07);Sound.tone(2349,0.7,'sine',0.035,null,0.02);
  const right=this.wheels.every((w,i)=>v[i]===w.o[w.r])||s==='What does it cost?';this.asking=1;if(VOICED[s])S.speak(rt,[[HER,s]]);else rt.talkT=0.6;
  this.wait('asking',0.1,()=>{this.asking=0;if(right)this.gotIt();else this.notIt(v,s);});};
 g.notIt=function(v,s){const rt=this.rt,d=this.d,b=this.bellB();this.tries++;
  if(s==='Do you have a paper?'&&d.k==='paper'){rt.slip();this.useless=true;Sound.boing();this.duck=0.6;this.show=[{news:1,pop:0.01,w:2,h:2}];this.say(SAY.news);this.wait('talk',0.5,()=>this.again());return;}
  if(!rt.turn.missed)rt.markMiss();rt.fxWrong(b.x+20,b.y);this.wheels.forEach((w,i)=>{if(v[i]===w.o[w.r])w.ok=true;else w.bad=0.8;});if(rt.failed)return;
  const own=d.type==='need',k=own?idOf[v[2].slice(0,-1)]:null,ask=v[0]==='Can I have'&&{another:'another','a different':'different','the same':'same'}[v[1]];let l=SAY.sorry;
  if(own&&s==='Do you have any soup?'){l=SAY.soup;this.duck=0.6;this.show=[{soup:1,pop:0.01,w:2,h:2}];}
  else if(own&&k&&k!=='charger'&&k!==d.k&&v[0]==='Do you have'&&v[1]===G[k].a){l=SAY.yes;this.duck=0.6;this.show=[Object.assign(this.item(k),{pop:0.01,not:1})];}
  else if(!own&&d.type!=='cost'&&ask){l=SAY[ask];this.duck=0.6;const o=this.show[this.show.length-1],c=G[d.k].i,q=Object.assign(this.item(d.k,ask==='another'||(ask==='same'&&d.type!=='same')?o.i:pick(c.filter(i=>i!==o.i&&i!==d.i))||c[0]),{pop:0.01,bad:o.bad&&ask!=='different',not:1});if(ask==='another')this.show.push(q);else this.show[this.show.length-1]=q;}
  else if(v[0]==='Can you have')l=SAY.me;
  this.say(l);this.wait('talk',0.55,()=>this.again());};
 g.again=function(){const rt=this.rt;if(rt.failed||rt.ending)return;this.talk=null;this.show.length&&Sound.pop();this.dress();for(const o of this.show)o.pop=1;this.say1();this.ph='ask';this.act=0;};
 g.gotIt=function(){const rt=this.rt,d=this.d,b=this.bellB();rt.fxRight(b.x+26,b.y+20);if(rt.turn.special)rt.fxHearts(b.x+26,b.y);this.wheels.forEach(w=>{w.ok=true;});if(d.type==='need'&&G[d.k].a==='any'&&!rt.turn.demo)rt.test('any',!rt.turn.missed&&!rt.turn.hint);rt.endTurn();this.slip=null;const fetch=f=>{this.duck=0.6;f();};
  const pay=()=>{this.boxTo=130;this.askPay();this.purTo=0;this.ph='pay';this.coins=[];for(let i=0;i<6;i++)this.coins.push({i,on:-1,x:this.pur.x+31+(i%3)*42,y:this.pur.y+130+(i<3?14:46)});this.payT=0;this.paid=0;this.readP=0;};
  if(d.k==='charger'){this.say(SAY.charger);this.wait('talk',0.3,()=>{this.say(SAY.free);fetch(()=>{this.show=[Object.assign(this.item('snack'),{pop:0.01,tag:'FREE'})];});this.boxTo=130;this.wait('talk',0.1,()=>this.pack());});return;}
  if(d.type==='cost'){pay();return;}
  this.say(SAY[d.type==='need'?'yes':d.type]);fetch(()=>{const n=(i,o)=>Object.assign(this.item(d.k,i),{pop:0.01},o);
   if(d.type==='need')this.show=[n()];else if(d.type==='another')this.show.push(n(d.i));else if(d.type==='different')this.show=[n(d.i)];else this.show=[Object.assign(this.show[0],{his:1}),n(d.i)];});
  this.wait('talk',0.15,()=>{if(d.type==='same')this.show.shift();pay();});};

 /* ---------- her silver dollars ---------- */
 g.askPay=function(){const d=this.d,o=this.show[this.show.length-1];if(o&&(this.rt.written(this.rt.turn)||this.readP))o.tag='$'+d.n;this.say(price(d.n));};
 g.onTray=function(){return this.coins.filter(q=>q.on>=0).length;};
 g.coin=function(q){if(!q)return;if(q.on>=0){q.on=-1;Sound.pop();}else{q.on=this.onTray();Sound.tone(1900+q.on*130,0.09,'triangle',0.06);Sound.tone(2700,0.06,'sine',0.03,null,0.03);}let n=0;for(const c of this.coins.filter(c=>c.on>=0).sort((a,b)=>a.on-b.on))c.on=n++;this.payT=0;this.paid=0;};
 g.coinAt=function(q){return q.on>=0?{x:this.tr.x+13+q.on*(this.onTray()>5?21:26),y:this.tr.y+22}:{x:this.pur.x+31+(q.i%3)*42,y:this.pur.y+(q.i<3?14:46)+this.purY};};
 g.till=function(){this.tillN=this.d.n;this.ring=0.8;Sound.tone(1319,0.12,'square',0.04);Sound.tone(1760,0.35,'triangle',0.07,null,0.09);Sound.tone(180,0.1,'triangle',0.08,120,0.02);this.cps={t:0,n:this.d.n};this.say(SAY.thanks);this.coins=this.coins.filter(q=>q.on<0);for(let i=0;i<8;i++)this.spark(this.tr.x+20+i*16,this.tr.y+36,'#dfe2e6');this.purTo=130;this.wait('talk',0.05,()=>this.pack());};
 g.spark=function(x,y,f){this.dust.push({x,y,vx:L.rnd(-30,30),vy:L.rnd(-55,-15),t:0,f});};

 /* ---------- packing ---------- */
 g.pack=function(){const rt=this.rt;this.boxTo=130;const all=this.show;this.loose=all.filter(o=>o.k&&!o.his);this.show=[];this.talk=null;let x=this.mat.x-(this.loose.length-1)*44;for(const o of this.loose){const p=this.spot(all.indexOf(o),all.length,o);o.x=p.x;o.y=p.y;o.hx=x-o.w*Z/2;o.hy=this.mat.y-o.h*Z/2;o.tag=null;x+=88;}
  this.had[this.loose[0]&&this.loose[0].k]=1;this.packT=0;this.ph='pack';if(!this.told){this.told=1;this.say(SAY.pack);}
  for(const o of this.loose)if(!this.room(o)){this.tidy();break;}};
 g.wh=o=>o.rot?[o.h,o.w]:[o.w,o.h];
 g.free=function(o,cx,cy,rot,list){const w=rot?o.h:o.w,h=rot?o.w:o.h;if(cx<0||cy<0||cx+w>CW||cy+h>CH)return false;for(const b of list||this.bag){if(b===o)continue;const [bw,bh]=this.wh(b);if(cx<b.cx+bw&&b.cx<cx+w&&cy<b.cy+bh&&b.cy<cy+h)return false;}return true;};
 /* how many of its edges touch the side of the bag or another thing, 0 to 1 */
 g.snug=function(o,cx,cy,rot){const w=rot?o.h:o.w,h=rot?o.w:o.h,full=(x,y)=>x<0||y<0||x>=CW||y>=CH||this.bag.some(b=>{if(b===o)return false;const [bw,bh]=this.wh(b);return x>=b.cx&&x<b.cx+bw&&y>=b.cy&&y<b.cy+bh;});let n=0;for(let i=0;i<w;i++)n+=(full(cx+i,cy-1)?1:0)+(full(cx+i,cy+h)?1:0);for(let j=0;j<h;j++)n+=(full(cx-1,cy+j)?1:0)+(full(cx+w,cy+j)?1:0);return n/(2*(w+h));};
 g.room=function(o){let best=null;for(const rot of o.w===o.h?[0]:[0,1])for(let y=0;y<CH;y++)for(let x=0;x<CW;x++)if(this.free(o,x,y,rot)){const s=this.snug(o,x,y,rot)-rot*0.05-(x+y)*0.004;if(!best||s>best.s)best={x,y,rot,s};}return best;};
 /* the bag is full of holes: the girl packs it again so that the new things fit */
 g.tidy=function(){const all=this.bag.concat(this.loose).sort((a,b)=>b.w*b.h-a.w*a.h),done=[];let n=0;const go=i=>{if(i>=all.length)return true;if(++n>6000)return false;const o=all[i];for(const rot of o.w===o.h?[0]:[0,1])for(let y=0;y<CH;y++)for(let x=0;x<CW;x++)if(this.free(o,x,y,rot,done)){const p=Object.assign({},o,{cx:x,cy:y,rot});done.push(p);if(go(i+1))return true;done.pop();}return false;};
  if(go(0)){for(const o of this.bag){const p=done[all.indexOf(o)];o.cx=p.cx;o.cy=p.cy;o.rot=p.rot;}this.say(SAY.help);Sound.pick();}else{this.say(SAY.help);for(const o of this.loose){for(let i=0;i<5;i++)this.spark(o.x+20,o.y+10,'#ffe08a');}this.loose=[];}};
 /* the square under a held thing: exactly there, or the nearest free one close by */
 g.drop=function(o,x,y){const [w,h]=this.wh(o),fx=(x-this.ix)/Z,fy=(y-this.iy)/Z;if(fx<-1.4||fy<-1.6||fx+w>CW+1.6||fy+h>CH+1.6)return null;let best=null;for(let cy=0;cy<=CH-h;cy++)for(let cx=0;cx<=CW-w;cx++){const d=Math.hypot(cx-fx,cy-fy);if(d<1.7&&(!best||d<best.d)&&this.free(o,cx,cy,o.rot))best={cx,cy,d};}return best||{no:1,cx:Math.max(0,Math.min(CW-w,Math.round(fx))),cy:Math.max(0,Math.min(CH-h,Math.round(fy)))};};
 g.into=function(o,cx,cy){const i=this.loose.indexOf(o);if(i>=0){this.loose.splice(i,1);this.bag.push(o);}o.cx=cx;o.cy=cy;o.pop=0.55;this.bump=0.3;const s=this.snug(o,cx,cy,o.rot),[w,h]=this.wh(o),q=this.at(o);Sound.tone(150,0.12,'triangle',0.12,90);Sound.place();
  if(i>=0){for(let k=0;k<5;k++)this.spark(q.x+w*12,q.y+h*20,'#fff6d8');if(s>=0.6){Sound.tone(880+s*300,0.1,'triangle',0.06,null,0.08);if(s>=0.75)S.toast(this,'A perfect fit!',1.2);for(let k=0;k<8;k++)this.spark(q.x+Math.random()*w*Z,q.y+Math.random()*h*Z,'#ffd43b');}}
  this.packT=0;if(!this.loose.length&&this.ph==='pack')this.wait('gap',0.45,()=>this.turnOn());};
 g.turnIt=function(o){if(o.w===o.h){o.pop=0.6;Sound.pop();return;}const inBag=this.loose.indexOf(o)<0;o.rot=o.rot?0:1;if(inBag){const q=this.drop(o,this.ix+o.cx*Z,this.iy+o.cy*Z);if(!q||q.no){o.rot=o.rot?0:1;o.no=0.4;Sound.wrong();return;}o.cx=q.cx;o.cy=q.cy;}else{const [w,h]=this.wh(o),cx=o.hx+(o.rot?o.w:o.h)*Z/2,cy=o.hy+(o.rot?o.h:o.w)*Z/2;o.hx=cx-w*Z/2;o.hy=cy-h*Z/2;}o.pop=0.7;Sound.pick();};

 /* ---------- time up, and the end ---------- */
 g.onTimeUp=function(turn){const rt=this.rt;for(const w of this.wheels){w.to=this.near(w);w.ok=true;}this.held=null;this.want=null;rt.endTurn(turn);if(rt.failed)return;this.say(SAY.late);
  this.wait('talk',0.1,()=>{this.talk=null;this.asking=1;S.speak(rt,[[HER,this.wheels.map(w=>w.o[w.r]).join(' ')]],true);this.wait('talk',0.9,()=>{this.asking=0;this.slip=null;this.show=[];this.boxTo=130;this.wait('gap',0.3,()=>this.turnOn());});});};
 g.finish=function(){if(this.over)return;this.over=true;this.d=null;this.show=[];this.slip=null;this.boxTo=130;this.purTo=130;this.say(SAY.full);this.ph='full';this.fullT=0;};
 g.shut=function(){if(this.ph!=='full')return;this.ph='shut';this.shutT=0;Sound.tone(240,0.25,'triangle',0.08,120);};
 g.shutDone=function(){this.isShut=1;this.pop2=0.5;P.bell();Sound.tone(1200,0.05,'square',0.06);Sound.tone(700,0.08,'square',0.05,null,0.05);for(let i=0;i<26;i++)this.spark(this.bx+112+L.rnd(-90,90),this.by+80+L.rnd(-20,60),pick(['#ffd43b','#fff6d8','#faeb66']));this.rt.fxHearts(this.bx+112,this.by+60);this.say(SAY.end);this.wait('talk',1.1,()=>this.rt.endRound());};

 /* ---------- her fingers ---------- */
 g.thing=function(x,y){const hit=(o,q)=>{const [w,h]=this.wh(o),p=o.k&&this.loose.indexOf(o)>=0?8:0;return x>=q.x-p&&x<=q.x+w*Z+p&&y>=q.y-p&&y<=q.y+h*Z+p;};for(const o of this.loose)if(hit(o,o))return o;if(this.ph==='pack'||this.ph==='ask')for(const o of this.bag)if(hit(o,this.at(o)))return o;return null;};
 g.onDown=function(x,y){const rt=this.rt;if(this.ph==='full'){if(x>this.bx-10&&y>this.by-10){this.shut();return true;}return false;}
  if(this.live()){if(P.inBox(this.bellB(),x,y,3)){this.ask();return true;}
   for(let i=0;i<3;i++){const [wx,ww]=WH[i],w=this.wheels[i];if(x>=this.mx+wx-3&&x<=this.mx+wx+ww+3&&y>=this.my-2&&y<=this.my+116){this.held={wheel:w,y0:y,p0:w.to,y,at:w.to};return true;}}}
  if(this.ph==='pay'){let best=null;for(const q of this.coins){const p=this.coinAt(q),d=Math.hypot(x-p.x-15,y-p.y-15);if(d<25&&(!best||d<best.d))best={q,d};}if(best){this.coin(best.q);return true;}return false;}
  if(this.ph==='ask'&&x<400&&y>this.my-28&&y<this.my-2){this.onHear();return true;}
  const o=this.ph==='pack'||this.ph==='ask'?this.thing(x,y):null;if(o){const p=this.loose.indexOf(o)>=0?o:this.at(o);this.held={o,x,y,sx:x,sy:y,dx:p.x-x,dy:p.y-y};Sound.pop();return true;}return false;};
 g.onMove=function(x,y){const h=this.held;if(!h)return;h.x=x;h.y=y;
  if(h.wheel){const w=h.wheel;if(w.ok||w.n<2){return;}if(Math.abs(y-h.y0)>5)h.far=true;if(h.far){let p=h.p0-(y-h.y0)/ROW;if(w.n<3)p=Math.max(-0.25,Math.min(1.25,p));if(Math.round(p)!==Math.round(h.at))Sound.tone(300,0.03,'square',0.03);h.at=p;w.to=p;w.pos=p;}return;}
  if(!h.far&&Math.hypot(x-h.sx,y-h.sy)>8)h.far=true;if(h.far)h.g=this.drop(h.o,x+h.dx,y+h.dy-S.holdY());};
 g.onUp=function(x,y,cancel){const h=this.held;this.held=null;if(!h)return;if(h.wheel){const w=h.wheel;if(h.far){w.to=Math.round(w.to);if(w.n<3)w.to=Math.max(0,Math.min(1,w.to));}else if(!cancel){const r=Math.floor((y-this.my-8)/ROW)-1;this.roll(w,r<0?-1:r>0?1:w.n<3?(w.to?-1:1):1);}return;}
  const o=h.o;if(!h.far){if(!cancel)this.turnIt(o);return;}const px=x+h.dx,py=y+h.dy-S.holdY(),q=cancel?null:this.drop(o,px,py);o.x=px;o.y=py;this.packT=0;if(q&&!q.no)this.into(o,q.cx,q.cy);else{o.no=0.3;Sound.pop();}};
 g.targets=function(){const o=[];if(this.live()){this.wheels.forEach((w,i)=>{if(w.n>1&&!w.ok)o.push({id:'w'+i,x:this.mx+WH[i][0],y:this.my+8,w:WH[i][1],h:96});});o.push(Object.assign({id:'ask'},this.bellB()));}
  else if(this.ph==='pay')this.coins.forEach(q=>{const p=this.coinAt(q);o.push({id:'c'+q.i,x:p.x,y:p.y,w:30,h:30});});else if(this.ph==='pack'&&this.loose[0]){const p=this.loose[0],[w,h]=this.wh(p);o.push({id:'put',x:p.x,y:p.y,w:w*Z,h:h*Z});}else if(this.ph==='full')o.push({id:'shut',x:this.bx+90,y:this.by+142,w:44,h:34});return o;};
 g.pick=function(id){if(id==='ask')this.ask();else if(id==='shut')this.shut();else if(id==='put')this.helpPut();else if(id[0]==='w')this.roll(this.wheels[+id[1]],this.wheels[+id[1]].n<3&&this.wheels[+id[1]].to?-1:1);else if(id[0]==='c')this.coin(this.coins.find(q=>'c'+q.i===id));};
 g.helpPut=function(){const o=this.loose[0];if(!o)return;const r=this.room(o);if(r){o.rot=r.rot;this.into(o,r.x,r.y);}else this.tidy();};

 /* ---------- the clockwork ---------- */
 g.left=function(){const l=S.left(this.rt);return l==null?1:l;};
 g.update=function(dt){const rt=this.rt,sp=Math.max(0.9,rt.speed());this.t0+=dt;S.toastStep(this,dt);for(const k of['nod','bell','ring','bump','duck','pop2','readT'])if(this[k]>0)this[k]=Math.max(0,this[k]-dt);
  const ez=1-Math.pow(0.0004,dt);this.boxY+=(this.boxTo-this.boxY)*ez;this.purY+=(this.purTo-this.purY)*ez;
  for(const w of this.wheels){if(w.bad>0)w.bad-=dt;if(!(this.held&&this.held.wheel===w)){const a=Math.round(w.pos);w.pos+=(w.to-w.pos)*(1-Math.pow(0.0006,dt));if(Math.abs(w.to-w.pos)<0.01)w.pos=w.to;if(Math.round(w.pos)!==a&&Math.abs(w.to-w.pos)>0.6)Sound.tone(260,0.02,'square',0.015);}}
  for(const o of this.show)if(o.pop>0&&o.pop<1&&!(this.duck>0.3))o.pop=Math.min(1,o.pop+dt*4);for(const o of this.bag.concat(this.loose)){if(o.pop>0)o.pop=Math.min(1,o.pop+dt*4);if(o.no>0)o.no-=dt;if(this.held&&this.held.o===o&&this.held.far)continue;const q=this.loose.indexOf(o)>=0?{x:o.hx,y:o.hy}:this.at(o);o.x+=(q.x-o.x)*ez;o.y+=(q.y-o.y)*ez;}
  for(const q of this.coins){const p=this.coinAt(q);q.x+=(p.x-q.x)*ez;q.y+=(p.y-q.y)*ez;}
  for(const p of this.dust){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=140*dt;}this.dust=this.dust.filter(p=>p.t<0.6);
  if(this.cps){const q=this.cps;if(q.t<0.25&&q.t+dt>=0.25)Sound.tone(220,0.5,'sawtooth',0.03,1400);q.t+=dt;if(q.t>1.1)this.cps=null;}
  /* while people talk, the clock of the question stands still */
  if(/^(talk|asking|gap)$/.test(this.ph)&&rt.turn&&!rt.turn.done&&!(rt.talkT>0.05))rt.talkT=0.05;
  const lf=this.left();if(this.ph==='ask'&&lf<0.3){const n=Math.ceil(lf*20);if(n!==this.beep){this.beep=n;Sound.tone(980,0.05,'sine',0.04);}}
  if(this.ph==='gap'){this.w-=dt*sp;if(this.w<=0){const f=this.then;this.then=null;if(f)f();else this.turnOn();}}
  else if(this.ph==='talk'||this.ph==='asking'){if(!(rt.talkT>0.06)&&!(this.readT>0)){this.w-=dt*sp;if(this.w<=0){const f=this.then;this.then=null;f&&f();}}}
  else if(this.ph==='pay'){if(!(rt.talkT>0)){this.payT+=dt;const n=this.onTray();if(n===this.d.n){if(this.payT>0.7)this.till();}else if(n>this.d.n){if(this.payT>0.35){this.say(SAY.many,[[GIRL,price(this.d.n)]]);for(const q of this.coins)q.on=-1;this.payT=0;this.readP=1;}}else if(this.payT>(rt.isAuto()?99:6)){this.payT=0;if(++this.paid>1){const q=this.coins.find(c=>c.on<0);const k=this.paid;this.coin(q);this.paid=k;this.payT=5.4;}else{this.readP=1;this.askPay();}}}}
  else if(this.ph==='pack'){if(!this.loose.length)this.wait('gap',0.3,()=>this.turnOn());else if(!this.held&&!(rt.talkT>0)&&!rt.isAuto()){this.packT+=dt;if(this.packT>11){this.say(SAY.help);this.helpPut();}}}
  else if(this.ph==='full'){this.fullT+=dt;if(this.fullT>7)this.shut();}
  else if(this.ph==='shut'){this.shutT+=dt*1.9;if(this.shutT>=1)this.shutDone();}
  this.auto(dt);this.fin.step(dt);};
 /* self-play: the same taps and drags she would use */
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(f.busy()||rt.talkT>0)return;const demo=!!(rt.turn&&rt.turn.demo),v=demo?430:760;this.act+=dt;if(this.act<(demo?0.3:0.14))return;
  const go=(x,y,s)=>{this.act=0;f.go([[x,y,s||0.07]],null,v);};
  if(this.live()){if(this.boxY>3)return;if(!this.want){const bad=!!(rt.auto&&rt.err&&!demo&&Math.random()<rt.err),l=this.wheels.map(w=>w.r);if(bad){const c=this.wheels.map((w,i)=>i).filter(i=>this.wheels[i].n>1&&!this.wheels[i].ok);if(c.length){const i=pick(c);l[i]=(l[i]+1)%this.wheels[i].n;}}this.want=l;}
   for(let i=0;i<3;i++){const w=this.wheels[i],a=Math.round(w.to);if(w.ok||w.n<2||mod(a,w.n)===this.want[i])continue;const up=mod(a-1,w.n)===this.want[i]&&(w.n>2||a===1),x=this.mx+WH[i][0]+WH[i][1]/2;
     if(demo){const y=this.my+56;this.act=0;f.x=x;f.y=y+20;f.go([[x,y,0.15],[x,y+(up?ROW:-ROW),0.1]],null,120);}else go(x,this.my+8+(up?16:80));return;}
   const b=this.bellB();go(b.x+26,b.y+46,0.12);return;}
  if(this.ph==='pay'&&this.purY<4){if(this.onTray()<this.d.n){const q=this.coins.find(c=>c.on<0);if(q){const p=this.coinAt(q);go(p.x+15,p.y+15);}}return;}
  if(this.ph==='pack'&&this.loose.length){const o=this.loose[0];if(Math.abs(o.x-o.hx)>2||Math.abs(o.y-o.hy)>2)return;const r=this.room(o);if(!r){this.helpPut();return;}const [w,h]=this.wh(o),x=o.x+w*Z/2,y=o.y+h*Z/2;if(!!r.rot!==!!o.rot){go(x,y);return;}this.act=0;f.go([[x,y,0.08],[this.ix+r.x*Z+w*Z/2,this.iy+r.y*Z+h*Z/2+S.holdY(),0.12]],null,demo?330:520);return;}
  if(this.ph==='full')go(this.bx+112,this.by+158,0.2);};

 /* ---------- drawing ---------- */
 const bit=(c,n,x,y)=>{const im=pic(N+'bits.png'),b=B[n];if(im)c.drawImage(im,b[0],b[1],b[2],b[3],Math.round(x),Math.round(y),b[2],b[3]);};
 const news=(c,x,y)=>{const im=pic(A+'june-prop-news.png');if(im)c.drawImage(im,x-6,y,58,48);};
 /* a thing of the goods sheet, standing or on its side; k how big */
 g.good=function(c,o,x,y,k){const im=pic(N+'goods.png');if(o.news){news(c,x,y);return;}if(o.soup){S.cover(c,S.card('soup'),x,y,48,48);return;}if(!im)return;const [w,h]=this.wh(o),W=w*Z,H=h*Z,p=o.pop>0&&o.pop<1?1+Math.sin(o.pop*Math.PI)*0.16:1,s=(k||1)*p,sm=o.i===19;
  c.save();c.translate(x+W/2,y+H/2);c.scale(s,s);if(o.rot)c.rotate(Math.PI/2);c.imageSmoothingEnabled=(k||1)<1;const ww=sm?32:o.w*Z,hh=sm?22:o.h*Z;c.drawImage(im,o.i%6*72,Math.floor(o.i/6)*48,ww,hh,-ww/2,sm?2:-hh/2,ww,hh);c.restore();c.imageSmoothingEnabled=false;};
 let cyl=null;
 const drum=()=>{if(cyl)return cyl;cyl=document.createElement('canvas');cyl.width=1;cyl.height=96;const q=cyl.getContext('2d');for(let y=0;y<96;y++){const a=(y-46)/48*1.32,l=Math.round(Math.pow(Math.max(0,Math.cos(a)),0.62)*14)/14;q.fillStyle='rgb('+[255,248,226].map((v,i)=>Math.round(v*(0.36+0.64*l)-(1-l)*[0,14,26][i])).join(',')+')';q.fillRect(0,y,1,1);}return cyl;};
 g.wheel=function(c,w,x,y,W){const rt=this.rt;c.save();c.beginPath();c.rect(x,y,W,96);c.clip();c.drawImage(drum(),0,0,1,96,x,y,W,96);
  if(w.ok){c.globalAlpha=0.5;R(c,x,y+32,W,32,'#9fe0b4');c.globalAlpha=1;}else if(w.bad>0){c.globalAlpha=0.5;R(c,x,y+32,W,32,'#ff9a88');c.globalAlpha=1;}else{c.globalAlpha=0.55;R(c,x,y+32,W,32,'#fffdf4');c.globalAlpha=1;}
  const c0=Math.round(w.pos),sk=w.bad>0?Math.round(Math.sin(w.bad*50)*3):0;let z=17;for(const s of w.o)while(z>14&&textW(c,s,z)>W-10)z--;
  for(let j=c0-2;j<=c0+2;j++){const a=(j-w.pos)*0.77,ca=Math.cos(a);if(Math.abs(a)>1.5)continue;const i=mod(j,w.n);if(w.n<3&&(j<0||j>1)||w.n<2&&j!==0)continue;const cy=y+48+Math.sin(a)*46;
   const e=y+48+Math.sin((j+0.5-w.pos)*0.77)*46;if(w.n>1)R(c,x,Math.round(e),W,1,'rgba(90,60,30,0.28)');if(this.tries>1&&i===w.r&&!w.ok&&Math.sin(this.t0*7)>-0.3){c.globalAlpha=0.6;R(c,x+2,cy-15*ca,W-4,30*ca,GOLD);c.globalAlpha=1;}
   c.save();c.translate(x+W/2+sk*(Math.abs(a)<0.4?1:0),cy);c.scale(1,Math.max(0.2,ca));c.globalAlpha=Math.abs(a)<0.4?1:0.62*ca+0.1;text(c,w.o[i],0,0,z,w.ok&&Math.abs(a)<0.4?'#1f5c3a':w.bad>0&&Math.abs(a)<0.4?'#8e1c22':INK,'center');c.restore();}
  c.restore();R(c,x,y+31,W,1.5,w.ok?'#2f9e68':'#b8401f');R(c,x,y+63.5,W,1.5,w.ok?'#2f9e68':'#b8401f');
  if(w.n>1&&!w.ok&&this.ph==='ask'){const k=0.45+0.3*Math.sin(this.t0*4);c.globalAlpha=k;for(let i=0;i<4;i++){R(c,x+W-14+i,y+7-i+3,8-2*i,1,'#5a2c12');R(c,x+W-14+i,y+86+i,8-2*i,1,'#5a2c12');}c.globalAlpha=1;}};
 g.slipDraw=function(c,x,y){const rt=this.rt,d=this.d,s=this.slip;if(!s||!d)return;const W=384,shown=rt.written(rt.turn);P.panel(c,x,y,W,27,'#fffbe9',{foot:'#e6dcc0',lip:'#ffffff'});R(c,x+4,y+20,W-8,1,'#bfd6e4');
  let q=x+10;const lv=rt.turn.demo?1:this.level;if(d.type==='need'&&(lv<3||rt.turn.hint)){if(d.k==='charger'){S.cover(c,S.card('charger'),q,y+1,24,24);q+=30;}else{const o={k:d.k,i:G[d.k].i[0],w:G[d.k].w,h:G[d.k].h,rot:0},k=o.h>1?0.5:1;this.good(c,o,q-o.w*Z*(1-k)/2,y+1-o.h*Z*(1-k)/2+(o.h>1?0:-1),k);q+=o.w*Z*k+8;}}
  if(shown){const l=(d.two?'For Daniel: ':'')+s.s;let z=17;while(z>14&&textW(c,l,z)>W-(q-x)-30)z--;text(c,l,q,y+12.5,z,INK);}else{const m=x+W/2;for(let i=-3;i<=3;i++){if(!i)continue;const h=rt.speaking>0?4+Math.abs(Math.sin(rt.t*9+i))*12:3;R(c,m+i*9+(i>0?8:-8)-1.5,y+12-h/2,3,h,TEAL);}P.speaker(c,m-5,y+7,rt.speaking>0,rt.t);}
  if(shown)P.speaker(c,x+W-20,y+7,rt.speaking>0,rt.t);
  if(this.ph==='ask'&&rt.turn.clock){const lf=this.left();R(c,x+6,y+23,W-12,3,'#c9b98f');R(c,x+6,y+23,Math.round((W-12)*lf),3,lf>0.5?'#2f9e68':lf>0.25?'#e39a1b':Math.sin(rt.t*14)>0?'#ff6a55':'#ce2e32');}};
 g.box=function(c){if(this.boxY>126)return;const x=this.mx,y=Math.round(this.my+this.boxY),rt=this.rt,on=this.live(),im=pic(N+'bits.png');if(this.slip)this.slipDraw(c,x+4,y-26);c.globalAlpha=0.3;R(c,x+4,y+112,386,6,'#1a0c05');c.globalAlpha=1;bit(c,'machine',x,y);
  this.wheels.forEach((w,i)=>this.wheel(c,w,x+WH[i][0],y+8,WH[i][1]));
  /* the bell: it glows when she can ring it, jumps and sings when she does */
  if(on){c.globalAlpha=0.28+0.22*Math.sin(rt.t*5);step(c,x+343,y+11,44,92,GOLD);c.globalAlpha=1;}const j=this.bell>0?Math.round(Math.sin(this.bell*60)*2):0;if(im&&(j||on))c.drawImage(im,346,20,38,50,x+346+j,y+20,38,50);
  if(this.bell>0)for(const s of[-1,1]){c.strokeStyle='#fff6c8';c.lineWidth=2;for(let k=0;k<2;k++){c.globalAlpha=this.bell*1.6*(1-k*0.4);c.beginPath();c.arc(x+365,y+46,24+k*7+(0.5-this.bell)*14,s>0?-0.7:2.44,s>0?0.2:3.84);c.stroke();}c.globalAlpha=1;c.lineWidth=1;}
  text(c,'Ask',x+365,y+84,18,'#fff','center');};
 g.pay1=function(c){if(this.purY>126)return;const rt=this.rt,p=this.pur,y=Math.round(p.y+this.purY),ty=Math.round(this.tr.y+this.purY);S.blob(c,p.x+88,y+96,92,0.25);bit(c,'purse',p.x,y);S.blob(c,this.tr.x+80,ty+72,84,0.25);bit(c,'tray',this.tr.x,ty);
  const n=this.d&&this.ph==='pay'?this.d.n:0;if(n&&rt.written(rt.turn))for(let i=0;i<n;i++){c.globalAlpha=0.35;c.strokeStyle='#9fd6b4';c.setLineDash([3,3]);c.lineWidth=2;c.beginPath();c.arc(this.tr.x+28+i*26,ty+37,12,0,7);c.stroke();c.setLineDash([]);c.lineWidth=1;c.globalAlpha=1;}
  for(const q of this.coins.slice().sort((a,b)=>a.on-b.on)){c.globalAlpha=0.35;step(c,Math.round(q.x)+2,Math.round(q.y)+3,28,28,'#1a0c05');c.globalAlpha=1;bit(c,'coin',q.x,q.y);}};
 g.sack=function(c){const im=pic(N+'bag.png'),cl=pic(N+'closed.png'),x=this.bx,y=this.by+(this.bump>0?Math.round(Math.sin(this.bump*21)*2):0),t=this.rt.t;S.blob(c,x+112,this.by+194,122,0.34);
  if(this.isShut){if(cl){const k=this.pop2>0?1+Math.sin(this.pop2*12)*0.05:1,up=this.pop2>0?0:Math.min(16,(this.liftT=(this.liftT||0)+1/60)*40);c.save();c.translate(x+112,this.by+196-up);c.rotate(this.pop2>0?0:Math.sin(t*2.6)*0.012);c.scale(1/k,k);c.drawImage(cl,-112,-156);c.restore();if(Math.sin(t*3)>0.2){const a=Math.sin(t*3);R(c,x+124,this.by+72-up-a*4,2,8*a+2,'#fff');R(c,x+121-a*2,this.by+75-up,8+a*4,2,'#fff');}}return;}
  if(!im)return;const e=this.ph==='shut'?Math.min(1,this.shutT):0,s=1-0.86*e*e,base=y+164;c.save();c.translate(0,base);c.scale(1,s);c.translate(0,-base);c.drawImage(im,0,0,224,164,x,y,224,164);
  const h=this.held&&this.held.far&&this.held.o?this.held:null;
  if(h&&h.g){const [w,hh]=this.wh(h.o),q={x:this.ix+h.g.cx*Z,y:this.iy+h.g.cy*Z+y-this.by};c.globalAlpha=0.5;R(c,q.x+1,q.y+1,w*Z-2,hh*Z-2,h.g.no?'#ff7a66':'#7ed6a5');c.globalAlpha=1;c.strokeStyle=h.g.no?'#b8301f':'#1f7a4a';c.lineWidth=2;c.strokeRect(q.x+1.5,q.y+1.5,w*Z-3,hh*Z-3);c.lineWidth=1;}
  for(const o of this.bag){if(h&&h.o===o)continue;const sh=o.no>0?Math.round(Math.sin(o.no*50)*2):0,[w,hh]=this.wh(o);c.globalAlpha=0.26;step(c,o.x+3,o.y+4,w*Z-3,hh*Z-4,'#3a1a08');c.globalAlpha=1;this.good(c,o,Math.round(o.x)+sh,Math.round(o.y)+y-this.by);}
  c.restore();c.drawImage(im,0,146,224,50,x,y+146,224,50);
  if(this.ph==='full'){S.ring(c,x+112,y+158,20,t,GOLD);}};
 g.till1=function(c){const x=324,y=this.foot-70+(this.ring>0.6?-2:0),n=this.tillN;S.blob(c,x+36,this.foot+1,38,0.3);bit(c,'till',x,y);if(n){text(c,'$'+n,x+35,y+13,18,this.ring>0&&Math.sin(this.ring*30)>0?'#fff6c8':'#ffcf5a','center','J');}else text(c,'0',x+35,y+13,18,'#7f6013','center','J');if(this.ring>0){for(let i=0;i<3;i++){const a=-0.6-i*0.95;R(c,x+35+Math.cos(a)*(30+8*(0.8-this.ring)*3),y+6+Math.sin(a)*(16+(0.8-this.ring)*18),3,3,GOLD);}}};
 g.cards1=function(c){const l=this.show,n=l.length;l.forEach((o,i)=>{if(!(o.pop>0.02))return;const p=this.spot(i,n,o),w0=(o.w||2)*Z,w=w0*(1+p.k)/2;S.blob(c,p.x+w0/2,this.foot-1,w0*p.k*0.52,0.3);this.good(c,o,p.x,p.y,p.k);
   if(o.his)P.plate(c,'Daniel',p.x+w0/2,this.foot-(o.h||2)*Z*p.k-19,{h:18,pad:12,fill:'#dff0fa',foot:'#9fc3d8'});
   if(o.tag){const big=o.tag.length>2,tx=p.x+w-14,ty=this.foot-22;if(big)P.plate(c,o.tag,tx+16,ty+2,{h:20,pad:12,fill:'#ffe9a8',foot:'#d99a1c',ink:'#8e1c22'});else{bit(c,'tag',tx,ty);text(c,o.tag,tx+20,ty+10.5,17,RED,'center','J');}}});};
 g.draw=function(c){const rt=this.rt,v=rt.vw,t=rt.t,T=this.T,l=-v.l,W=v.W;S.back(this,c,N+'wall.png',{y:70,fill:'#3a704f'});c.imageSmoothingEnabled=false;
  const ev=pic(N+'eve.png'),pr=this.over?1:Math.max(0,Math.min(1,(rt.progress()-0.25)*1.4));if(ev&&pr>0){c.globalAlpha=pr;c.drawImage(ev,WIN[0],WIN[1]-this.sy);c.globalAlpha=1;}
  /* the money goes up the pipe; now and then another counter's goes by */
  const tube=y=>{c.save();c.beginPath();c.rect(396,98-this.sy,16,78);c.clip();bit(c,'capsule',396,y);c.restore();};if(this.cps){const q=this.cps;if(q.t>0.25)tube(T-40-(q.t-0.25)*430);}else{const a=(this.t0%11)-9;if(a>0)tube(20-this.sy+a*120);}
  /* the shop girl; she bends down behind the counter to fetch things */
  const k=this.fk,dk=this.duck>0?Math.sin(Math.min(1,this.duck/0.6)*Math.PI)*70:0,bob=rt.speaking>0&&this.talk?Math.abs(Math.sin(t*9))*-1.6:Math.sin(t*1.7)*0.7,lean=this.nod>0?Math.sin(this.nod*10)*1.5:0;c.save();c.beginPath();c.rect(l,0,W,T+1);c.clip();c.globalAlpha=0.22;c.fillStyle='#2a1206';c.beginPath();c.ellipse(this.gx+7,T+4,62*k*1.4,26,0,0,7);c.fill();c.globalAlpha=1;S.cover(c,'assets/characters/figure-shclerk.png',Math.round(this.gx-91*k+lean),this.gy+dk+bob,182*k,400*k);c.restore();
  const co=pic(N+'counter.png');if(co)for(let x=-640;x<W;x+=640)if(x+640>l&&x<W+l)c.drawImage(co,x,T);
  this.till1(c);this.cards1(c);this.sack(c);this.pay1(c);this.box(c);
  if(this.cps&&this.cps.t<0.25){bit(c,'capsule',330+this.cps.t*250,this.foot-60-this.cps.t*90);}
  for(const o of this.loose){if(this.held&&this.held.o===o&&this.held.far)continue;const [w,h]=this.wh(o),hop=Math.abs(Math.sin(t*3))*-3*(this.ph==='pack'&&!rt.talkT?1:0);S.blob(c,o.x+w*Z/2,o.y+h*Z-1,w*Z*0.5,0.28);this.good(c,o,Math.round(o.x),Math.round(o.y+hop));}
  if(this.ph==='pack'&&this.loose.length&&!this.held&&!rt.isAuto()){const o=this.loose[0],[w]=this.wh(o),x=o.x+w*Z+14,y=this.mat.y;for(let i=0;i<4;i++){const a=(t*1.6+i*0.25)%1;c.globalAlpha=Math.sin(a*Math.PI)*0.8;const q=x+a*(400-x);for(let j=0;j<6;j++)R(c,q+j,y-6+j,2,12-2*j,'#b8401f');c.globalAlpha=1;}}
  if(this.held&&this.held.far&&this.held.o){const h=this.held,o=h.o,x=h.x+h.dx,y=h.y+h.dy-S.holdY(),[w,hh]=this.wh(o);c.globalAlpha=0.22;step(c,x+6,y+12,w*Z-4,hh*Z-4,'#1a0c05');c.globalAlpha=1;this.good(c,o,x,y);}
  for(const p of this.dust){c.globalAlpha=1-p.t/0.6;R(c,p.x,p.y,3,3,p.f);c.globalAlpha=1;}
  if(this.talk){const pr1=/please\.$/.test(this.talk.s)&&!!this.d,shown=!pr1||rt.written(rt.turn)||this.readP;S.beside(c,rt,{x:Math.round(this.gx+62*k+12),y:Math.max(42+v.top,Math.min(this.gy+38*k,T-97)),lines:rows(c,this.talk.s,pr1?190:this.T>200?230:176),shown});}
  S.toastDraw(c,this,this.bx+112,this.by-6);this.fin.draw(c);};
 /* what the count in the top bar counts: a small red bag */
 g.countPic=(c,x,y)=>{R(c,x+6,y+2,8,2,INK);R(c,x+5,y+3,2,4,INK);R(c,x+13,y+3,2,4,INK);step(c,x+1,y+6,18,14,INK);step(c,x+2,y+7,16,12,'#ce2e32');R(c,x+2,y+7,16,3,'#e8bc42');R(c,x+8,y+8,4,5,INK);R(c,x+9,y+9,2,3,'#ffe08a');};
 /* every line this game can say, for the voice builder (tools/minigame-lines.js) */
 g.allLines=function(){const out=[];Object.keys(SAY).forEach(k=>out.push([GIRL,SAY[k]]));for(let n=1;n<6;n++)out.push([GIRL,price(n)]);out.push([HER,FOR]);GOODS.forEach(k=>out.push([HER,need(k)],[HER,askFor(k)]));Object.keys(WHY).forEach(k=>out.push([HER,WHY[k]]));ASKS.forEach(k=>out.push([HER,Q[k].join(' ')]));['What does it cost?','Do you have a paper?','Do you have any soup?'].forEach(s=>out.push([HER,s]));return out;};
 return g;
});
})();
