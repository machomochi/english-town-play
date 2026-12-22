/* EnglishTown mini-game: Bakery Box (the bakery, with Mrs Lee). Rebuilt 22 December 2026 as a packing puzzle.
   A customer at the end of the counter orders: "Two cakes, please. And three cookies." She takes the right things, the right number
   of each, from the rack and fits them all into one box. Every thing has its own shape on the box's squares (a cookie one, a loaf two
   side by side, a chocolate bar two up and down, a slice of cake four), it snaps into place, and it can be picked up and moved again.
   The order always fits, exactly or with one or two squares over: the game packs it itself first (pack) before anyone says it.
   "Close the box": the lid shuts, the ribbon goes round, and the customer looks inside. Right: thank you. A wrong thing or a wrong
   number is the English mistake (a heart, once per order): the customer says what is wrong ("That's too many. Two cakes, please."),
   the box comes back and she puts it right. Something that doesn't fit is never a mistake; it only goes back.
   Levels: 1 two kinds, one or two of each, written; 2 three kinds, up to three, written in the first half; 3 three kinds, up to five,
   voice only, and a tighter box. The hint writes the order and shows a way to pack it.
   Words: bakery food and numbers from the curriculum (takes), never typed here. Needs minigames.js, parts.js and stage.js first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic,plural}=L,{R,step,text,textW,panel,wood,plate,INK,GOLD,TEAL}=P;
/* each thing: its shape on the grid, how many of it one order may ask for, how many stand behind it on the rack, and which part of its 48x48 card is the picture */
const KIND={cake:{w:2,h:2,max:2,pile:0,bb:[4,1,39,46]},bread:{w:2,h:1,max:2,pile:1,bb:[1,3,46,41]},sandwich:{w:2,h:1,max:3,pile:2,bb:[1,4,46,39]},
 chocolate:{w:1,h:2,max:3,pile:0,bb:[8,1,32,46]},cookie:{w:1,h:1,max:5,pile:3,bb:[1,1,46,46]},toast:{w:1,h:1,max:4,pile:2,bb:[1,1,46,46]}};
const NUM=['','one','two','three','four','five'];
/* the boxes in the shop, columns and rows, small to big */
const BOXES=[[3,2],[4,2],[3,3],[5,2],[4,3],[5,3],[6,3]];
/* "a cake", "two cakes", "a loaf of bread", "three chocolate bars" */
const PART={bread:['a loaf of bread',' loaves of bread'],toast:['a slice of toast',' slices of toast'],chocolate:['a chocolate bar',' chocolate bars']};
const many=(w,n)=>PART[w.id]?(n===1?PART[w.id][0]:NUM[n]+PART[w.id][1]):n===1?'a '+w.t:NUM[n]+' '+plural(w,n);
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const first=(w,n)=>cap(many(w,n))+', please.',then=(w,n)=>'And '+many(w,n)+'.';
const notThat=w=>"I didn't ask for "+(w.id==='cookie'||w.id==='sandwich'?plural(w,2):w.t)+'.';
const SAY={many:"That's too many.",few:"That's not enough.",none:'Wait, something is missing.'},THANKS=['It looks so good! Thank you!','Perfect! Thank you!'];
/* the customers: people from the town, each in their own voice */
const WHO=[{fig:'fong',v:'fong'},{fig:'tam',v:'tam'},{fig:'chen',v:'chen'},{fig:'lau',v:'lau'}];
const A='assets/world/',FIG=q=>'assets/characters/figure-'+q.fig+'.png';
const CW=42,CH=40;

/* fits pieces [{id, w, h}] into a cols x rows box, round what is already in it (put: [{w, h, c, r}]); returns their places or null */
function pack(pieces,cols,rows,put){const g=new Uint8Array(cols*rows),at=new Array(pieces.length).fill(null);let left=0;
 const lay=(q,c,r,v)=>{for(let j=0;j<q.h;j++)for(let i=0;i<q.w;i++)g[(r+j)*cols+c+i]=v;},free=(q,c,r)=>{if(c+q.w>cols||r+q.h>rows)return false;for(let j=0;j<q.h;j++)for(let i=0;i<q.w;i++)if(g[(r+j)*cols+c+i])return false;return true;};
 (put||[]).forEach(q=>lay(q,q.c,q.r,1));for(const v of g)if(!v)left++;let over=left-pieces.reduce((a,q)=>a+q.w*q.h,0);if(over<0)return null;
 const go=n=>{if(n===pieces.length)return true;let k=0;while(k<g.length&&g[k])k++;if(k===g.length)return false;const c=k%cols,r=(k-c)/cols,seen={};
  for(let i=0;i<pieces.length;i++){const q=pieces[i],s=q.w+'x'+q.h;if(at[i]||seen[s])continue;seen[s]=1;if(!free(q,c,r))continue;lay(q,c,r,1);at[i]={c,r};if(go(n+1))return true;lay(q,c,r,0);at[i]=null;}
  if(over>0){over--;g[k]=1;if(go(n))return true;g[k]=0;over++;}return false;};
 return go(0)?pieces.map((q,i)=>({id:q.id,w:q.w,h:q.h,c:at[i].c,r:at[i].r})):null;}
const piece=id=>({id,w:KIND[id].w,h:KIND[id].h});

MiniGames.titles.bakerybox='Bakery Box';
MiniGames.register('bakerybox',function(){
 const g={view:{minH:288},voice:'mrslee',rulebook:true,controls:'tap',clock:[0,24,23,22],cfg:{warm:2,rush:4},minWords:4,maxWords:10,title:'BAKERY BOX',capX:400,
  card:{host:'Mrs Lee',goal:'Fill the box with what they order.'},pack,BOXES};
 g.makeWords=function(list,ctx,opts){const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.cfg={warm:2,rush:[0,4,5,5][lv]};
  this.foods=L.takeWords(list,ctx,{takes:['food'],n:[0,4,6,6][lv],only:w=>!!KIND[w.id]});
  this.nums=lv>1?L.takeWords(list,ctx,{takes:['number'],n:lv>2?3:2,only:w=>{const i=NUM.indexOf(w.id);return i>=lv&&i<=[0,2,3,5][lv];}}):[];
  return this.foods.concat(this.nums);};
 g.init=function(rt){this.rt=rt;S.preload([A+'bg-bakery.png'].concat(WHO.map(FIG),this.foods.map(w=>S.card(w.id))));this.who=shuffle(WHO);this.queue=[];this.join=0;this.o=null;this.box=[];this.fly=[];this.held=null;
  this.ph='gap';this.w=0.3;this.act=0;this.hop=0;this.fin=new S.Finger(this);this.last='';this.cols=4;this.rows=3;this.k=0;this.onView(rt.vw);for(let i=0;i<3;i++)this.arrive(true);};
 /* the rack on the left, the box in the middle of the counter, the customers at its right end */
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),ex=Math.max(0,fl-288),n=Math.ceil(this.foods.length/2);
  this.base=fl-15-Math.round(Math.min(26,ex*0.16));this.top=this.base-3*CH-26; /* the counter's far edge */
  const rh=Math.min(98,Math.floor((fl-14-46)/n));this.rack={x:6,w:174,h:rh*n+8,rh};this.rack.y=fl-6-this.rack.h;
  this.fh=Math.round(Math.min(330,222+ex*0.4));this.feet=fl-10-Math.round(Math.min(20,ex*0.12));this.put(true);};
 g.slot=function(i){const k=this.rack;return {x:k.x+4+(i%2)*83,y:k.y+4+Math.floor(i/2)*k.rh,w:83,h:k.rh};};
 g.grid=function(){const w=this.cols*CW,h=this.rows*CH,x=Math.round(322-w/2);return {x,y:this.base-h,w,h};};
 g.lid=function(){const q=this.grid(),h=Math.min(48,Math.max(40,Math.round(q.y-this.top+14)));return {x:q.x-8,y:q.y-10-h,w:q.w+16,h};};
 g.cell=function(q){const b=this.grid();return [b.x+q.c*CW,b.y+q.r*CH];};
 g.put=function(now){this.box.forEach(q=>{const a=this.cell(q);q.tx=a[0];q.ty=a[1];if(now){q.x=q.tx;q.y=q.ty;}});};
 g.word=function(id){return this.foods.find(w=>w.id===id);};

 /* ---------- people ---------- */
 g.spotX=function(i){return i>2?780:534+Math.round(this.fh*[0,0.3,0.72][i]);};
 g.arrive=function(now){const w=this.who[this.join++%this.who.length];this.queue.push({w,x:now?this.spotX(this.queue.length):760,s:Math.random()*6});};
 /* how many more will come */
 g.more=function(){const d=this.rt.dir;return d.q.length+(d.finale?0:1);};

 /* ---------- the order ---------- */
 g.make=function(t){const lv=this.level,w=t.word,ni=NUM.indexOf(w.id),easy=t.demo||t.phase==='warm',k=lv<2||easy?2:3,top=easy?2:[0,2,3,5][lv],least=easy?4:[0,5,9,13][lv],slack=lv>2&&!easy?1:2,big=lv<2||easy?12:18;
  for(let go=0;go<900;go++){let a=ni>0?pick(this.foods.filter(f=>KIND[f.id].max>=ni)):this.word(w.id);if(!a)a=pick(this.foods);
   const kinds=shuffle([a].concat(shuffle(this.foods.filter(f=>f.id!==a.id)).slice(0,k-1)));
   const need=kinds.map(f=>({w:f,n:f===a&&ni>0?ni:1+Math.floor(Math.random()*Math.min(KIND[f.id].max,top))}));
   const list=[];need.forEach(q=>{for(let i=0;i<q.n;i++)list.push(piece(q.w.id));});const area=list.reduce((s,q)=>s+q.w*q.h,0);if(area<least-(go>500?3:0)||area>big||need.every(q=>q.n===1)&&!easy)continue;
   list.sort((x,y)=>y.w*y.h-x.w*x.h||y.h-x.h);const key=need.map(q=>q.w.id+q.n).sort().join();if(key===this.last&&go<400)continue;
   for(const b of BOXES){const over=b[0]*b[1]-area;if(over<0||over>slack+(go>700?2:0))continue;const plan=pack(list,b[0],b[1]);if(plan){this.last=key;return {need,plan,cols:b[0],rows:b[1],n:list.length};}}}
  const f=this.foods[0],q=piece(f.id),b=BOXES.find(z=>pack([q],z[0],z[1]));return {need:[{w:f,n:1}],plan:pack([q],b[0],b[1]),cols:b[0],rows:b[1],n:1};};
 g.newOrder=function(t){const rt=this.rt,o=this.make(t),q=this.queue[0];o.v=q.w.v;o.said=o.need.map((d,i)=>[o.v,i?then(d.w,d.n):first(d.w,d.n)]);o.tries=0;o.show=0;o.bad=null;this.o=o;this.cols=o.cols;this.rows=o.rows;this.box=[];this.fly=[];this.shut=0;this.k=0;this.talk=null;this.ph='pack';this.act=0;this.plan=null;
  S.moreTime(t,0.65+0.23*o.n);S.speak(rt,o.said,t.slow||rt.dir.slow);Sound.place();};
 g.live=function(){const t=this.rt.turn;return this.ph==='pack'&&!!t&&!t.done&&!!this.o;};
 g.onHear=function(){if(this.o&&this.ph==='pack')S.speak(this.rt,this.o.said,this.rt.dir.slow);};
 /* the hint: the order in writing, what is still needed lit up on the rack, a place for each in the box. What nobody
    asked for goes back to the rack; if the way she has packed the rest can't work, it moves to where it fits */
 g.onHint=function(){if(!this.live())return;this.rt.hint();this.help();S.speak(this.rt,this.o.said,true);};
 g.help=function(){const o=this.o,keep=[],rest=o.plan.slice(),extra=[];o.show=6;for(const q of this.box){const i=rest.findIndex(p=>p.id===q.id);if(i<0)extra.push(q);else{rest.splice(i,1);keep.push(q);}}
  extra.forEach(q=>this.back(q,q.x,q.y));const at=pack(rest.map(q=>piece(q.id)),this.cols,this.rows,keep);if(at){o.way=at;return;}
  const left=o.plan.slice();keep.forEach(q=>{const i=left.findIndex(p=>p.id===q.id),p=left.splice(i,1)[0];q.c=p.c;q.r=p.r;});this.put();o.way=left;};
 g.has=function(id){return this.box.filter(q=>q.id===id).length;};
 g.asked=function(id){const d=this.o.need.find(q=>q.w.id===id);return d?d.n:0;};

 /* ---------- into the box ---------- */
 g.room=function(q,c,r,me){return c>=0&&r>=0&&c+q.w<=this.cols&&r+q.h<=this.rows&&!this.box.some(b=>b!==me&&c<b.c+b.w&&c+q.w>b.c&&r<b.r+b.h&&r+q.h>b.r);};
 g.firstFree=function(q){for(let r=0;r<this.rows;r++)for(let c=0;c<this.cols;c++)if(this.room(q,c,r))return {c,r};return null;};
 g.drop=function(id,c,r,x,y,me){const q=me||Object.assign(piece(id),{x,y});q.c=c;q.r=r;q.x=x;q.y=y;q.bad=0;if(!me)this.box.push(q);this.put();q.sq=0.22;Sound.place();};
 g.back=function(q,x,y){this.box=this.box.filter(b=>b!==q);const i=this.foods.findIndex(w=>w.id===q.id),s=this.slot(i);this.fly.push({id:q.id,x,y,tx:s.x+s.w/2-q.w*CW/2,ty:s.y+s.h/2-q.h*CH/2,t:0});Sound.pop();};
 g.noRoom=function(){Sound.boing();S.toast(this,this.firstFree(this.tight)?'Not there. Try another place!':'No room! Move things around.',1.7);};
 /* the held thing: its corner, and the free place nearest to it */
 g.move=function(x,y){const h=this.held,q=h.q,up=this.rt.isAuto()?0:S.holdY();h.cx=x;h.cy=y-(up?up+(q.h-1)*12:0);const b=this.grid();h.x=h.cx-q.w*CW/2;h.y=h.cy-q.h*CH/2;
  const gc=(h.x-b.x)/CW,gr=(h.y-b.y)/CH;h.in=h.cx>b.x-14&&h.cx<b.x+b.w+14&&h.cy>b.y-16&&h.cy<b.y+b.h+18;h.at=null;if(!h.in)return;let best=1.05;
  for(let r=0;r<this.rows;r++)for(let c=0;c<this.cols;c++){const d=Math.hypot(c-gc,r-gr);if(d<best&&this.room(q,c,r,h.me)){best=d;h.at={c,r};}}};
 g.boxAt=function(x,y){const b=this.grid();if(!P.inBox(b,x,y))return null;const c=Math.floor((x-b.x)/CW),r=Math.floor((y-b.y)/CH);return this.box.find(q=>c>=q.c&&c<q.c+q.w&&r>=q.r&&r<q.r+q.h)||null;};
 g.onDown=function(x,y){if(!this.live())return false;if(P.inBox(this.lid(),x,y,4)){this.close();return true;}
  const me=this.boxAt(x,y);let q=me;if(!me){const i=this.foods.findIndex((w,i)=>P.inBox(this.slot(i),x,y));if(i<0)return false;q=piece(this.foods[i].id);}
  this.held={q,me,sx:x,sy:y,ox:me?me.x:0,oy:me?me.y:0,far:0};this.move(x,y);Sound.pick();return true;};
 g.onMove=function(x,y){const h=this.held;if(!h)return;h.far=Math.max(h.far,Math.hypot(x-h.sx,y-h.sy));this.move(x,y);};
 g.onUp=function(x,y,cancel){const h=this.held;this.held=null;if(!h)return;if(cancel||!this.live()){if(h.me){h.me.x=h.me.tx;h.me.y=h.me.ty;}return;}
  if(h.far<9){this.tapped(h.q.id,h.me);return;}
  if(h.at){this.drop(h.q.id,h.at.c,h.at.r,h.x,h.y,h.me);return;}
  if(h.in){this.tight=h.q;this.noRoom();if(h.me){h.me.x=h.x;h.me.y=h.y;}else this.back(h.q,h.x,h.y);return;}
  this.back(h.q,h.x,h.y);};
 /* a tap (or E): from the rack into the first free place; from the box back to the rack */
 g.tapped=function(id,me){if(me){this.back(me,me.tx,me.ty);return;}const q=piece(id),at=this.firstFree(q),s=this.slot(this.foods.findIndex(w=>w.id===id));if(!at){this.tight=q;this.noRoom();return;}this.drop(id,at.c,at.r,s.x+s.w/2-q.w*CW/2,s.y+s.h/2-q.h*CH/2);};
 g.targets=function(){if(!this.live())return [];const o=this.foods.map((w,i)=>{const s=this.slot(i);return {id:'s-'+w.id,x:s.x+3,y:s.y+3,w:s.w-6,h:s.h-6};});this.box.forEach((q,i)=>o.push({id:'b-'+i,x:q.tx+1,y:q.ty+1,w:q.w*CW-2,h:q.h*CH-2}));const l=this.lid();o.push({id:'lid',x:l.x,y:l.y,w:l.w,h:l.h});return o;};
 g.pick=function(id){if(!this.live())return;if(id==='lid'){this.close();return;}if(id[0]==='s')this.tapped(id.slice(2));else{const q=this.box[+id.slice(2)];if(q)this.tapped(q.id,q);}};

 /* ---------- the ribbon, and the customer looks inside ---------- */
 g.close=function(){if(!this.box.length){Sound.boing();S.toast(this,'The box is empty.',1.4);return;}this.ph='tie';this.k=0;this.o.show=0;this._tt=0;Sound.place();};
 g.look=function(){const rt=this.rt,o=this.o,t=rt.turn,x=this.queue[0].x,y=this.feet-this.fh*0.13;let bad=null;
  for(const f of this.foods)if(this.has(f.id)&&!this.asked(f.id)){bad={w:f,extra:true};break;}
  const gap=o.need.find(d=>this.has(d.w.id)!==d.n);
  if(!bad&&!gap){o.need.forEach(d=>{if(!t.missed||!o.wrong||!o.wrong[d.w.id])rt.test(d.w.id,true);if(d.n>1&&window.DATA&&DATA.WORDS[NUM[d.n]]&&!(o.wrong&&o.wrong[NUM[d.n]]))rt.test(NUM[d.n],true);});
   rt.fxRight(x,y);if(t.special)rt.fxHearts(x,y-60);rt.endTurn();this.hop=0.3;this.ph='happy';this.k=0;const s=pick(THANKS);this.talk={lines:[s]};S.speak(rt,[[o.v,s]]);return;}
  /* what is wrong, in the customer's words, and the word that gets the miss */
  const n=gap?this.has(gap.w.id):0,ls=[];let miss;o.wrong=o.wrong||{};
  if(bad){ls.push(notThat(bad.w));miss=gap?gap.w:bad.w;}
  else{ls.push(n>gap.n?SAY.many:n?SAY.few:SAY.none);miss=n&&window.DATA&&DATA.WORDS[NUM[gap.n]]&&gap.n>1?Object.assign({},DATA.WORDS[NUM[gap.n]]):gap.w;}
  if(gap)ls.push(first(gap.w,gap.n));o.wrong[miss.id]=1;rt.test(miss.id,false);rt.fxWrong(x,y);
  if(!t.missed){if(rt.words.some(w=>w.id===miss.id))t.word=rt.words.find(w=>w.id===miss.id);rt.markMiss();}
  o.tries++;o.bad=bad?bad.w.id:n>gap.n?gap.w.id:null;this.talk={lines:ls,t:2.6};S.speak(rt,ls.map(s=>[o.v,s]));this.ph='return';this.k=0;};
 /* time up: the right things are in the box, and the customer takes them */
 g.onTimeUp=function(turn){const o=this.o;this.held=null;if(o){this.box=o.plan.map((q,i)=>{const s=this.slot(this.foods.findIndex(w=>w.id===q.id));return Object.assign({},q,{x:s.x+20,y:s.y+10,late:i*0.07});});this.put();o.late=true;this.ph='late';this.k=0;this.talk=null;S.speak(this.rt,o.said);}this.rt.endTurn(turn);};

 g.update=function(dt){const rt=this.rt,o=this.o,sp=Math.max(0.85,rt.speed());S.toastStep(this,dt);if(this.hop>0)this.hop-=dt;if(o&&o.show>0)o.show-=dt;if(this.talk&&this.talk.t&&!(rt.talkT>0)){this.talk.t-=dt;if(this.talk.t<=0){this.talk=null;if(o)o.bad=null;}}
  for(const q of this.box){if(q.sq>0)q.sq-=dt;if(q.late>0){q.late-=dt;continue;}if(this.held&&this.held.me===q)continue;const e=1-Math.pow(0.00005,dt);q.x+=(q.tx-q.x)*e;q.y+=(q.ty-q.y)*e;}
  for(const f of this.fly)f.t+=dt/0.28;this.fly=this.fly.filter(f=>f.t<1);
  this.queue.forEach((q,i)=>{const d=this.spotX(i)-q.x;q.go=Math.abs(d)>3;q.x+=Math.sign(d)*Math.min(Math.abs(d),dt*230*sp);});
  const c=rt.turn&&!rt.turn.done&&rt.turn.clock;if(c&&(this.ph==='tie'||this.ph==='return'))c.t=Math.min(c.max,c.t+dt); /* the clock waits while the customer looks */
  this.k+=dt*sp;
  if(this.ph==='gap'){this.w-=dt;if(this.w<=0&&!rt.noMore&&!(this.queue[0]&&this.queue[0].go)){const t=rt.nextTurn();if(t)this.newOrder(t);}}
  else if(this.ph==='tie'){if(this.k>1.35)this.look();}
  else if(this.ph==='return'){if(this.k>0.75){this.ph='pack';this.act=0;this.k=0;if(o.tries>1)this.help();}}
  else if(this.ph==='late'){if(this.k>1.5&&!(rt.talkT>0)){this.ph='tie2';this.k=0;}}
  else if(this.ph==='tie2'){if(this.k>1.2){this.ph='happy';this.k=0;}}
  else if(this.ph==='happy'){if(this.k>0.9&&!(rt.talkT>0)){this.ph='gap';this.w=0.15;this.talk=null;this.o=null;const q=this.queue.shift();this.leave={w:q.w,x:q.x,y:0,box:this.shape()};this.box=[];if(this.more()>this.queue.length)this.arrive();}}
  if(this.leave){this.leave.x+=dt*330*sp;if(this.leave.x>780)this.leave=null;}
  this.auto(dt);this.fin.step(dt);};

 /* the example and the checks: the same finger moves she makes. A sloppy one takes a wrong thing, or leaves one out */
 g.auto=function(dt){const rt=this.rt,f=this.fin,o=this.o;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.talkT>0||rt.lockT>0)return;
  this.act+=dt;if(this.act<(rt.turn.demo?0.35:0.18))return;this.act=0;
  if(!this.plan){this.plan=o.plan.map(q=>Object.assign({},q));
   if(rt.auto&&rt.err&&!rt.turn.demo&&!o.tries&&Math.random()<rt.err){const i=Math.floor(Math.random()*this.plan.length),q=this.plan[i],sw=this.foods.filter(w=>w.id!==q.id&&KIND[w.id].w===q.w&&KIND[w.id].h===q.h);if(sw.length&&Math.random()<0.6)q.id=pick(sw).id;else if(this.plan.length>1)this.plan.splice(i,1);}}
  const v=rt.turn.demo?430:640,mid=q=>{const a=this.cell(q);return [a[0]+q.w*CW/2,a[1]+q.h*CH/2];},same=(a,b)=>a.id===b.id&&a.c===b.c&&a.r===b.r,wrong=this.box.find(q=>!this.plan.some(p=>same(p,q)));
  if(wrong){const m=mid(wrong);f.go([[m[0],m[1],0.05],[208,this.top-10,0.05]],null,v);return;}
  const todo=this.plan.find(p=>!this.box.some(q=>same(p,q)));
  if(todo){const s=this.slot(this.foods.findIndex(w=>w.id===todo.id)),m=mid(todo);f.go([[s.x+s.w/2,s.y+s.h/2,0.08],[m[0],m[1],rt.turn.demo?0.18:0.05]],null,v);return;}
  this.plan=null;const l=this.lid();f.go([[l.x+l.w/2,l.y+l.h/2,0.12]],null,v);};

 /* ---------- the picture ---------- */
 /* one thing in its paper case, with its corner at x, y; z: how big */
 g.thing=function(c,id,x,y,z,o){o=o||{};const k=KIND[id],w=k.w*CW*z,h=k.h*CH*z,im=pic(S.card(id)),b=k.bb;
  if(o.shade){c.globalAlpha=0.25;step(c,x+5,y+9,w-4,h-4,'#1a0c05');c.globalAlpha=1;}
  step(c,x+1.5,y+1.5,w-3,h-3,o.line||'#cfa877');step(c,x+2.5,y+2.5,w-5,h-5,'#fffaf0');c.fillStyle='#ecdcc0';for(let i=x+6;i<x+w-6;i+=5){c.fillRect(i,y+3,1.5,3);c.fillRect(i,y+h-6,1.5,3);}for(let i=y+7;i<y+h-7;i+=5){c.fillRect(x+3,i,3,1.5);c.fillRect(x+w-6,i,3,1.5);}
  if(!im)return;const f=Math.min((w-6*z)/b[2],(h+(k.w>k.h?3:-5)*z)/b[3])*(o.pop||1),pw=b[2]*f,ph=b[3]*f;c.globalAlpha=(o.a||1)*0.22;c.fillStyle='#5a3416';c.beginPath();c.ellipse(x+w/2,y+h-7*z,pw*0.46,4.5*z,0,0,7);c.fill();c.globalAlpha=1;
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,b[0],b[1],b[2],b[3],x+w/2-pw/2,y+h/2-ph/2-(k.w>k.h?2*z:0),pw,ph);c.imageSmoothingEnabled=false;};
 const PINK='#f2a7b8',DEEP='#d9788f',CARD='#fff3ee',EDGE='#8c4a55';
 const BOW=['.###.....###.','#####...#####','##.###.###.##','##..#####..##','#####ooo#####','.###ooooo###.','...#######...','..###...###..','.###.....###.','###.......###'];
 function bow(c,x,y,z,col){x=Math.round(x-6.5*z);y=Math.round(y-5*z);const put=(dx,dy,f)=>{c.fillStyle=f;BOW.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]!=='.')c.fillRect(x+i*z+dx,y+j*z+dy,z,z);});};const e=Math.max(1,z*0.6);put(-e,0,EDGE);put(e,0,EDGE);put(0,-e,EDGE);put(0,e,EDGE);
  BOW.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]!=='.'){c.fillStyle=r[i]==='o'?DEEP:col||'#e8607e';c.fillRect(x+i*z,y+j*z,z,z);}});}
 /* the shut box from above, w x h: stripes, the lid's edge, the ribbon (k 0 to 1: how far it is tied) */
 function shutBox(c,x,y,w,h,k,o){o=o||{};if(!o.flat){c.globalAlpha=0.28;step(c,x+3,y+8,w,h,'#1a0c05');c.globalAlpha=1;}step(c,x,y,w,h+7,EDGE);step(c,x+1.5,y+h-6,w-3,11.5,'#e7c3bd');step(c,x+1.5,y+1.5,w-3,h-3,CARD);
  c.save();c.beginPath();c.rect(x+4,y+4,w-8,h-9);c.clip();for(let i=x+4;i<x+w;i+=14)R(c,i,y+3,6,h,'#fbdce0');c.restore();R(c,x+3,y+h-4,w-6,1.5,'#d9a9a6');
  if(k>0){const a=Math.min(1,k*2),b=Math.max(0,Math.min(1,k*2-1)),mx=x+w/2,my=y+h/2,s=Math.max(5,Math.min(9,h*0.1));R(c,mx-s/2-1,y,s+2,(h+7)*a,EDGE);R(c,mx-s/2,y,s,(h+6)*a,'#e8607e');R(c,mx-s/2,y,1.5,(h+6)*a,'#ffb0c0');R(c,x,my-s/2-1,w*a,s+2,EDGE);R(c,x,my-s/2,w*a,s,'#e8607e');R(c,x,my-s/2,w*a,1.5,'#ffb0c0');if(b>0)bow(c,mx,my,Math.max(1,(h>70?3:2)*b));}}
 g.shape=function(){const q=this.grid();return {w:q.w+16,h:q.h+16};};
 /* the box in the customer's hands; open: how far the lid is up */
 g.inHands=function(c,x,s,open){const z=Math.min(0.5,92/s.w),w=s.w*z,h=Math.min(s.h*z,46),y=Math.round(this.feet-this.fh*0.36-h/2);x=Math.round(x-w/2);
  if(open>0){const lh=26*open;step(c,x+2,y-lh,w-4,lh+6,EDGE);step(c,x+3.5,y-lh+1.5,w-7,lh+3,'#fbdce0');step(c,x,y,w,h+5,EDGE);step(c,x+1.5,y+1.5,w-3,h+2,'#fffaf0');R(c,x+3,y+h-9,w-6,12,'#f6cdd2');const seen=this.box.slice(0,4),n=seen.length,b=Math.min(26,(w-8)/n);seen.forEach((q,i)=>S.cover(c,S.card(q.id),x+w/2-n*b/2+i*b,y+h/2-b/2-3,b,b));}
  else shutBox(c,x,y,w,h,1,{flat:1});};
 g.person=function(c,q,i,hop){const im=pic(FIG(q.w));if(!im)return;const z=[1,0.92,0.86][i]||0.86,h=this.fh*z,w=h*im.naturalWidth/im.naturalHeight,y=this.feet-i*9,bob=q.go?Math.abs(Math.sin(q.x*0.12))*4:0;S.blob(c,q.x,y-2,w*0.36);S.cover(c,im,Math.round(q.x-w/2),Math.round(y-h-bob-(hop||0)),w,h);return w;};
 g.draw=function(c,t){const rt=this.rt,o=this.o,fl=this.fl,turn=rt.turn,l=-rt.vw.l,b=this.grid(),ph=this.ph;S.back(this,c,A+'bg-bakery.png',{y:64,low:14});
  /* the counter: a wooden top and its front */
  const cr=466,cy=this.top;c.globalAlpha=0.3;R(c,l,cy+4,cr-l+8,fl+30,'#1a0c05');c.globalAlpha=1;R(c,l,cy-2,cr-l,fl-cy+30,INK);R(c,l,cy,cr-l-2,fl-cy+30,'#c98d56');R(c,l,cy,cr-l-2,3,'#eabb84');for(let y=cy+22;y<fl;y+=26){R(c,l,y,cr-l-2,1.5,'#b67a45');R(c,l,y+1.5,cr-l-2,1,'#d79d67');}R(c,cr-10,cy+3,8,fl-cy+30,'#b0733f');R(c,cr-10,cy+3,1.5,fl-cy+30,'#9a6233');
  /* the queue, from the back; then the one who is ordering */
  if(this.leave){this.person(c,{w:this.leave.w,x:this.leave.x,go:true},0);this.inHands(c,this.leave.x,this.leave.box,0);}
  for(let i=this.queue.length-1;i>=0;i--)this.person(c,this.queue[i],i,i?0:L.hopY(this.hop));
  /* the rack */
  const k=this.rack;wood(c,k.x,k.y,k.w,k.h);for(let i=0;i<Math.ceil(this.foods.length/2);i++){const y=k.y+4+i*k.rh;R(c,k.x+5,y+1,k.w-10,k.rh-8,'#f3dfbb');R(c,k.x+5,y+1,k.w-10,4,'#d5b98a');R(c,k.x+5,y+k.rh-20,k.w-10,13,'#e6c998');R(c,k.x+3,y+k.rh-7,k.w-6,6,'#b9763f');R(c,k.x+3,y+k.rh-7,k.w-6,1.5,'#dca468');}
  this.foods.forEach((w,i)=>{const s=this.slot(i),q=KIND[w.id],z=Math.min(0.95,(k.rh-14)/(q.h*CH)),x=s.x+s.w/2-q.w*CW*z/2,y=s.y+k.rh-9-q.h*CH*z,lit=o&&o.show>0&&this.has(w.id)<this.asked(w.id);
   if(lit){c.globalAlpha=0.55+0.4*Math.sin(t*7);step(c,x-4,y-4,q.w*CW*z+8,q.h*CH*z+8,GOLD);c.globalAlpha=1;}for(let j=Math.min(q.pile,Math.floor((y-s.y-7)/12));j>0;j--)this.thing(c,w.id,x+(j%2?2:-1),y-j*12,z);this.thing(c,w.id,x,y,z);});
  /* the box */
  const tie=ph==='tie'||ph==='tie2',ret=ph==='return',go=tie?Math.max(0,Math.min(1,(this.k-0.75)/0.35)):ret?1-Math.min(1,Math.max(0,this.k-0.3)/0.3):0,open=ph==='pack'||ph==='late',qx=this.queue[0]?this.queue[0].x:534;
  if(open)this.openBox(c,b,t);
  else if(tie||ret){if(go<=0){if(tie&&this.k<0.22){this.openBox(c,b,t,1-this.k/0.22);}else shutBox(c,b.x-8,b.y-8,b.w+16,b.h+16,tie?(this.k-0.22)/0.45:0);}
   else if(go<1){const s=this.shape(),z=Math.min(0.5,92/s.w),zz=1+(z-1)*go,w=s.w*zz,h=s.h*zz,x0=b.x+b.w/2,y0=b.y+b.h/2,x=x0+(qx-x0)*go,y=y0+(this.feet-this.fh*0.36-y0)*go-Math.sin(go*3.14)*24;shutBox(c,x-w/2,y-h/2,w,h,ret?0:1);}
   else this.inHands(c,qx,this.shape(),tie&&this.k>1.12?Math.min(1,(this.k-1.12)*6):ret?1:0);}
  else if(ph==='happy')this.inHands(c,qx,this.shape(),Math.max(0,1-Math.max(0,this.k-0.6)*4));
  for(const f of this.fly){const e=f.t*(2-f.t);this.thing(c,f.id,f.x+(f.tx-f.x)*e,f.y+(f.ty-f.y)*e-Math.sin(e*3.14)*20,1-e*0.12,{shade:1});}
  /* what the customer says */
  const q0=this.queue[0];if(q0&&o&&ph!=='gap'){const im=pic(FIG(q0.w)),fw=im?this.fh*im.naturalWidth/im.naturalHeight:100,x=Math.round(q0.x-fw*0.5-6),y0=Math.max(42,this.feet-this.fh+4),n=this.talk?this.talk.lines.length:rt.written(turn)||o.show>0||ph==='late'?o.said.length:1,y=Math.max(40,Math.min(y0,this.lid().y-14-n*17)),ty=n>1?y0+24-y:13;
   if(this.talk)S.beside(c,rt,{x,y,side:'right',lines:this.talk.lines.map(s=>({s})),shown:true,ty});
   else if(ph==='pack'||ph==='late')S.beside(c,rt,{x,y,side:'right',lines:o.said.map(s=>({s:s[1]})),shown:rt.written(turn)||o.show>0||ph==='late',p:S.left(rt),ty});}
  /* the thing in her hand, and where it will land */
  const h=this.held;if(h){this.thing(c,h.q.id,h.x,h.y-3,1,{shade:1,line:'#9a6a35',pop:1.04});}
  S.toastDraw(c,this,322,this.lid().y+Math.round(this.lid().h/2)-14);this.fin.draw(c);};
 /* the open box: the lid standing up behind it is the button; up 1 to 0 while it comes down */
 g.openBox=function(c,b,t,up){const o=this.o,li=this.lid(),h=this.held,x=b.x-8,y=b.y-8,w=b.w+16,hh=b.h+16,ok=this.box.length>0,u=up==null?1:up;
  c.globalAlpha=0.28;step(c,x+3,y+8,w,hh+4,'#1a0c05');c.globalAlpha=1;
  /* the lid */
  const lh=(li.h+4)*u,ly=y-lh+3;step(c,li.x+3,ly,li.w-6,lh+4,EDGE);step(c,li.x+4.5,ly+1.5,li.w-9,lh+2,CARD);c.save();c.beginPath();c.rect(li.x+6,ly+3,li.w-12,Math.max(0,lh-1));c.clip();for(let i=li.x+6;i<li.x+li.w;i+=14)R(c,i,ly,6,lh+4,'#fbdce0');c.restore();
  if(u===1){const bw=Math.min(li.w-12,142),bx=Math.round(li.x+li.w/2-bw/2),bh=Math.min(34,li.h-7),by=Math.round(ly+(li.h-bh)/2),on=ok&&this.ph==='pack';panel(c,bx,by,bw,bh,on?'#e8607e':'#d8c3bd',{lip:on?'#ffb9c8':'#efe2de',foot:on?'#b23a58':'#b9a29b',flat:1});bow(c,bx+20,by+bh/2-1,bw<130?1.5:2,'#fff0f3');text(c,'Close the box',bx+36+(bw-42)/2,by+bh/2-1,bw<130?14:16,on?'#fff':'#6f5a54','center',bw<130?0:'J');}
  /* sides, paper and squares */
  step(c,x,y,w,hh+6,EDGE);step(c,x+1.5,y+1.5,w-3,hh+3,PINK);step(c,x+1.5,y+1.5,w-3,3,'#ffd3dc');R(c,x+3,y+hh-6,w-6,10,'#eb94a8');R(c,x+3,y+hh-6,w-6,1.5,'#ffd3dc');R(c,b.x-3,b.y-3,b.w+6,b.h+6,DEEP);R(c,b.x-1,b.y-1,b.w+2,b.h+2,'#fbeedd');
  for(let r=0;r<this.rows;r++)for(let i=0;i<this.cols;i++){step(c,b.x+i*CW+2,b.y+r*CH+2,CW-4,CH-4,'#f1dcc0');step(c,b.x+i*CW+3,b.y+r*CH+3.5,CW-6,CH-6.5,'#fff6e6');}
  if(!o)return;
  if(o.show>0&&this.ph==='pack'){c.globalAlpha=0.42+0.12*Math.sin(t*5);for(const q of o.way||o.plan)if(!this.box.some(z=>q.c<z.c+z.w&&q.c+q.w>z.c&&q.r<z.r+z.h&&q.r+q.h>z.r)){const a=this.cell(q),im=pic(S.card(q.id)),z=Math.min(q.w*CW,q.h*CH);step(c,a[0]+3,a[1]+3,q.w*CW-6,q.h*CH-6,GOLD);if(im)S.cover(c,im,a[0]+q.w*CW/2-z/2+3,a[1]+q.h*CH/2-z/2+3,z-6,z-6);}c.globalAlpha=1;}
  if(h&&h.in){const q=h.q;if(h.at){const a=this.cell(h.at);c.globalAlpha=0.9;step(c,a[0]+1,a[1]+1,q.w*CW-2,q.h*CH-2,'#2f9e68');step(c,a[0]+4,a[1]+4,q.w*CW-8,q.h*CH-8,'#bfe8cf');c.globalAlpha=1;}
   else{const a=[Math.max(0,Math.min(this.cols-q.w,Math.round((h.x-b.x)/CW))),Math.max(0,Math.min(this.rows-q.h,Math.round((h.y-b.y)/CH)))];c.globalAlpha=0.45;h.no=a;c.globalAlpha=1;}}
  for(const q of this.box.slice().sort((a,z)=>a.r-z.r)){if(h&&h.me===q||q.late>0)continue;const s=q.sq>0?1+0.1*Math.sin(q.sq/0.22*3.14):1,out=o.bad===q.id&&this.talk;this.thing(c,q.id,q.x,q.y,1,{pop:s,line:out?P.RED:0});if(out){c.globalAlpha=0.5+0.4*Math.sin(t*9);c.strokeStyle=P.RED;c.lineWidth=3;c.strokeRect(q.x+2.5,q.y+2.5,q.w*CW-5,q.h*CH-5);c.lineWidth=1;c.globalAlpha=1;}}
  if(h&&h.in&&!h.at&&h.no){c.globalAlpha=0.4;step(c,b.x+h.no[0]*CW+1,b.y+h.no[1]*CH+1,h.q.w*CW-2,h.q.h*CH-2,P.RED);c.globalAlpha=1;}};
 /* what the count in the top bar counts: boxes */
 g.countPic=(c,x,y)=>{step(c,x,y+4,19,17,INK);step(c,x+1,y+5,17,15,'#fff3ee');R(c,x+1,y+16,17,4,'#f2a7b8');R(c,x+8,y+5,3,15,'#e8607e');R(c,x+1,y+10,17,3,'#e8607e');step(c,x+4,y+1,5,5,'#e8607e');step(c,x+10,y+1,5,5,'#e8607e');};
 /* every line this game can say, for the voice builder (tools/minigame-lines.js) */
 g.allLines=function(D){const out=[],F=Object.keys(KIND).filter(id=>D&&D[id]).map(id=>D[id]);WHO.forEach(q=>{const add=s=>out.push([q.v,s]);F.forEach(w=>{for(let n=1;n<=KIND[w.id].max;n++){add(first(w,n));add(then(w,n));}add(notThat(w));});for(const k in SAY)add(SAY[k]);THANKS.forEach(add);});return out;};
 return g;
});
})();
