/* EnglishTown mini-game: Bargain Street. Rebuilt 22 December 2026 as real bargaining, a tug-of-war over a price.
   February's story: Tony teaches her never to pay the first price. Now he is the seller across the table.
   He holds something up and calls a price ("Nice boots! Forty yuan!"). Her purse shows what she has (¥14), and a tape comes out of
   the purse along the rail of numbers exactly that far. The only thing to work out: is his price more than her money?
     more    she drags her price tag along the tape and lets go: "Fourteen yuan?" Tony sighs, laughs or acts hurt, comes down, and
             the thing slides a bit across the cloth to her side
     enough  she pulls the thing over the cloth into her basket: "Okay! Deal!"
   He often answers with the partner of a number: "Forty yuan!" or "Fourteen yuan!" is the question every time.
   The English mistakes (a heart, once a deal): pulling while his price is more than she has ("Forty yuan! You only have fourteen!"),
   and offering as much as his price or more ("Ha! I said fourteen! Not forty!"). Then she tries again, with his face on the rail.
   A silly low offer is a slip (time and the coin): "No, no, no!" She can see it coming: Tony's face watches her tag while she drags,
   green, then yellow, then red. A price she could already pay can still be pushed down while he is not red (a little gamble): she
   pays less and keeps the rest, or hears "No, no, no!".
   She can never offer more than she has: the tape ends there. The last deal is the best thing he has, on a gold cloth, and a belt for free.
   Levels: 1 written, one or two offers; 2 written in the first half, one to three; 3 voice only, up to three, and less patience.
   From level 2 the first price is now and then already fine, so she has to listen from the start.
   Keys: the arrows go over the numbers and the thing, E offers that number or pulls the thing over.
   Words: numbers and clothes from the curriculum by kind (takes). Rail: PAIRS of teen and ty first, then a few low numbers.
   Pictures: Tony as he looks in town, his portrait on the rail, the word cards, the empty stall, the clothes rack, the hangers and the basket already in the game. The
   purse, the tape, the tag and the cloth are the toy and are drawn here. Needs minigames.js, parts.js and stage.js first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,plate,INK,GOLD}=P;
const VAL={five:5,eight:8,ten:10,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,
 twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90},NAME={};Object.keys(VAL).forEach(k=>{NAME[VAL[k]]=k;});
const val=w=>VAL[String(w&&(w.id||w)).toLowerCase()]|0,partner=v=>v>=13&&v<=19?(v-10)*10:v>=30&&v<=90&&v%10===0?v/10+10:0,cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const A='assets/characters/',B='assets/world/',TONY='tony',HER='nar',FACE=A+'portrait-office-man.png',BG=B+'bg-flowers.png';
/* what they say */
const nice=w=>'Nice '+(w.t||w.id)+'!',price=n=>cap(NAME[n])+' yuan!',offer=n=>cap(NAME[n])+' yuan?',said=n=>'Ha! I said '+NAME[n]+'!',not=n=>'Not '+NAME[n]+'!',only=n=>'You only have '+NAME[n]+'!';
const DOWN=[['Hmm.','sigh'],['Okay, okay.','sigh'],['Oh! My heart!','hurt'],["Ha! You're good!",'laugh']],NO='No, no, no!',YES='Okay! Deal!',DEAL='Deal!',TOUGH="You're a tough one!",GIFT='And this belt? Free! For you!',LATE='Next time!',BEST='This is my best one!';

/* ---------- the toy: purse, tape, tag, cloth ---------- */
/* rows of a rounded shape, in steps of 2: f(k) is how far each side is pulled in */
function rows(c,x,y,w,h,f,col){c.fillStyle=col;for(let j=0;j<h;j+=2){const q=Math.round(f(j/h)/2)*2;c.fillRect(x+q,y+j,w-q*2,Math.min(2.3,h-j));}}
const bag=k=>k<0.3?9-k*30:k>0.8?(k-0.8)*(k-0.8)*330:0;
function purse(c,x,y,w,h,s,z){const b=y+12,bh=h-12;c.globalAlpha=0.32;rows(c,x+1,b+5,w,bh,bag,'#1a0c05');c.globalAlpha=1;
 rows(c,x,b,w,bh,bag,INK);rows(c,x+2,b+2,w-4,bh-4,bag,'#7d1f33');rows(c,x+2,b+2,w-4,bh-8,bag,'#c13a4d');rows(c,x+4,b+2,w-10,bh-12,bag,'#d64f60');
 R(c,x+8,b+16,2,bh*0.34,'#f08d95');R(c,x+10,b+13,4,2,'#f08d95');for(let i=0;i<7;i++)R(c,x+16+i*(w-34)/6.6,b+bh-9,5,1.6,'#f3b3b0');
 /* the gold clasp */
 step(c,x+6,y+9,w-12,10,INK);step(c,x+8,y+11,w-16,6,'#c98a12');R(c,x+9,y+11,w-18,3,GOLD);R(c,x+12,y+11,w-40,1.4,'#fff0b8');
 for(const d of[-7,5]){const q=x+w/2+d;step(c,q-5,y,12,13,INK);step(c,q-3,y+2,8,9,'#c98a12');step(c,q-3,y+2,7,7,GOLD);R(c,q-2,y+3,2,2,'#fff6c8');}
 const f=Math.round(34*z);text(c,s,x+w/2+1,b+bh/2+6,f,'#5e1424','center','J');text(c,s,x+w/2,b+bh/2+4,f,'#fff4dc','center','J');}
/* her price tag: a card on a string, its point on the rail */
function tag(c,x,y,s,z,hot){const f=Math.round(25*z),w=Math.round(Math.max(50*z,textW(c,s,f,'J')+22)),h=Math.round(29*z),x0=Math.round(x-w/2),y0=Math.round(y-h-8);
 c.globalAlpha=0.3;step(c,x0+1,y0+4,w,h,'#1a0c05');c.globalAlpha=1;
 for(let i=0;i<9;i+=1.5)R(c,x-9+i,y-8.5+i,18-2*i,1.8,INK);step(c,x0,y0,w,h,INK);step(c,x0+2,y0+2,w-4,h-4,hot?'#d98a10':'#c9562c');step(c,x0+2,y0+2,w-4,h-7,hot?GOLD:'#ff8d4e');R(c,x0+5,y0+3,w-10,1.6,hot?'#fff6c8':'#ffd0a8');
 for(let i=0;i<6;i+=1.5)R(c,x-6+i,y-10+i,12-2*i,1.8,hot?'#d98a10':'#c9562c');
 step(c,x0+5,y0+h/2-4,7,7,INK);step(c,x0+6.5,y0+h/2-2.5,4,4,'#fff4dc');text(c,s,x+4,y0+h/2,f,hot?INK:'#fff','center','J');return h;}
/* a number word's own picture on the result card: the digits on a price tag */
function ticket(c,x,y,s,v){const w=12*s,u=s/2;step(c,x,y+2*s,w,8*s,INK);step(c,x+u,y+2*s+u,w-s,7*s,'#c9562c');step(c,x+u,y+2*s+u,w-s,6.4*s,'#ff8d4e');text(c,String(v),x+w/2,y+6*s,7*s,'#fff','center','J');}

MiniGames.titles.haggle='Bargain Street';
MiniGames.register('haggle',function(){
 const g={view:{minH:288},voice:TONY,rulebook:true,controls:'tap',clock:[0,30,28,21],cfg:{warm:2,rush:5},minWords:4,maxWords:8,title:'BARGAIN STREET',capX:76,capY:44,
  card:{host:'Tony',face:FACE,goal:"Make Tony's price lower until you can pay it!"}};
 g.makeWords=function(list,ctx,opts){const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.cfg={warm:2,rush:[0,4,5,6][lv]};const T=L.takeWords;
  this.items=T(list,ctx,{takes:['clothes'],n:14});if(!this.items.length)this.items=[{id:'boots',t:'boots'}];
  /* the rail: teen and ty pairs first (the day's own numbers before others), then numbers she has known for long */
  let all=T(list,ctx,{takes:['number'],n:60,only:w=>val(w)>0});
  /* played early for practice, before February's words are in the town's list: the numbers come straight from February's own list */
  if(!all.some(w=>partner(val(w)))){const MW=((window.DATA&&DATA.MONTH_WORDS||{})[2]||{}).words||{};all=all.concat(shuffle(Object.keys(MW)).map(k=>MW[k]).filter(w=>w.group==='number'&&val(w)&&val(w)<=50));}
  const by={};all.forEach(w=>{by[val(w)]=w;});const got=[],add=v=>{if(by[v]&&got.indexOf(v)<0)got.push(v);};
  const max=lv===3?4:3;let n=0;all.forEach(w=>{const v=val(w),q=partner(v);if(q&&by[q]&&got.indexOf(v)<0&&n<max){add(v);add(q);n++;}});
  [20,8,12,10,5].forEach(v=>{if(got.length<n*2+4)add(v);});all.forEach(w=>{if(got.length<7)add(val(w));});
  got.sort((a,b)=>a-b);got.forEach(v=>{by[v]=Object.assign({},by[v],{draw:(c,x,y,s)=>ticket(c,x,y,s,v)});});this.nums=got;this.by=by;
  /* what she may have in her purse: never the two lowest (there must be a silly offer) nor the highest (he must be able to ask more) */
  const ok=got.filter((v,i)=>i>1&&i<got.length-1);const mine=new Set((list||[]).map(x=>String(x&&x.id||x))),worth=v=>(mine.has(by[v].id)?2:0)+(partner(v)?1:0);return shuffle(ok).sort((a,b)=>worth(b)-worth(a)).slice(0,8).map(v=>by[v]);};
 g.init=function(rt){this.rt=rt;S.preload([BG,FACE,B+'prop-rack.png',B+'prop-rail.png',B+'basket.png',S.card('belt')].concat(this.items.map(w=>S.card(w.id))));
  this.d=null;this.wait=0.35;this.held=null;this.fin=new S.Finger(this);this.act=0;this.mood={k:'',t:0};this.bagN=[];this.tape=1;this.tagI=1;this.tagX=0;this.lift=0;this.pay=null;this.pShake=0;this.lean=0;this.gift=null;this.flag=null;
  this.stock=shuffle(this.items);this.row=[];while(this.row.length<4)this.row.push(this.fresh());this.rowT=0;this.onView(rt.vw);this.tagX=this.nx(1);};
 g.fresh=function(){if(!this.stock.length)this.stock=shuffle(this.items);return this.stock.shift();};
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),ex=Math.max(0,fl-288),z=this.z=1+Math.min(0.32,ex/420);this.T=Math.round(188+ex*0.5);
  this.rh=Math.round(38*z);this.ry=fl-this.rh-5;this.pw=Math.round(106*Math.min(1.12,z));this.ph=Math.round(61*Math.min(1.25,z));this.px=5;this.py=fl-this.ph-3;
  this.rx=this.px+this.pw-4;const n=this.nums.length;this.sw=(634-this.rx-10)/n;
  const deep=this.ry-this.T-60;this.by0=Math.round(this.T+30+Math.max(0,deep)*0.5);this.bx=66;if(this.d)this.tagX=this.nx(this.tagI);};
 g.nx=function(i){return this.rx+10+this.sw*(i+0.5);};
 /* where the thing lies: from Tony (0) to her side (1) */
 g.ix=function(k){return 314-156*Math.max(0,Math.min(1,k));};

 /* ---------- one deal ---------- */
 g.next=function(t){const V=this.nums,lv=this.level,wi=Math.max(1,V.indexOf(val(t.word))),easy=t.demo||t.phase==='warm'||t.phase==='show',q=V.indexOf(partner(V[wi]));
  const d=this.d={t,m:wi,ps:[],i:0,k:0,item:this.row.shift(),st:'in',c:0,low:-1,x:640,up:0,sold:0,shown:false,back:0,best:!!t.special};this.row.push(this.fresh());this.rowT=0.4;
  if(d.best)this.stock=this.stock.filter(w=>w.id!=='belt');
  if(!easy&&!d.best&&lv>1&&Math.random()<0.24&&wi+1<V.length-1){/* the first price is fine already: she has more than that, but less than the number it sounds like */
   const hi=q>wi?q-1:Math.min(V.length-2,wi+2);d.m=Math.min(hi,wi+1+Math.floor(Math.random()*2));if(d.m<=wi)d.m=wi+1;d.ps=[wi];d.fl=Math.max(1,wi-1);}
  else{const above=[];for(let i=wi+1;i<V.length;i++)above.push(i);let n=t.demo?1:easy?1+(Math.random()<0.4?1:0):lv===1?pick([1,2,2]):lv===2?pick([1,2,2,3]):pick([1,2,3,3]);if(d.best)n=lv===1?2:3;
   if(q>wi&&(t.demo||Math.random()<0.8))d.ps.push(q);shuffle(above).forEach(i=>{if(d.ps.length<n&&d.ps.indexOf(i)<0)d.ps.push(i);});d.ps.sort((a,b)=>b-a);d.fl=Math.max(1,wi-(lv===1?2:pick([1,2])));}
  if(d.ps.length>2)S.moreTime(t,1.2);this.flag=null;this.pay=null;this.left=null;this.tagI=d.m;Sound.pop();};
 g.P=function(){const d=this.d;return d?d.ps[d.i]:0;};
 g.word=function(i){return this.by[this.nums[i]]||{id:NAME[this.nums[i]]};};
 g.live=function(){const d=this.d,t=this.rt.turn;return !!(d&&d.st==='you'&&t&&!t.done&&!(this.rt.lockT>0)&&!this.rt.noMore&&!this.rt.ending);};
 g.feel=function(k,t){this.mood={k,t:t||0.8,m:t||0.8};};
 g.call=function(first){const d=this.d,rt=this.rt,n=this.nums[this.P()],r=first?null:d.r=pick(DOWN.filter(q=>q!==d.r));
  d.lines=[[TONY,first?(d.best?BEST:nice(d.item)):r[0]],[TONY,price(n)]];d.shown=false;d.st='you';d.c=0;if(first)this.feel('hop',0.35);else this.feel(r[1],r[1]==='sigh'?1:0.8);if(rt.turn.demo)this.flag={i:this.P(),t:0};
  S.speak(rt,d.lines,d.t.slow||rt.dir.slow);};
 g.onHear=function(){const d=this.d;if(d&&d.lines&&d.st==='you')S.speak(this.rt,d.lines,this.rt.dir.slow);};
 /* the hint: his price on the rail, beside her money */
 g.onHint=function(){if(!this.live())return;const d=this.d,rt=this.rt,t=rt.turn;if(!t.hint){t.hint=true;if(!t.demo)rt.ctx.hints=(rt.ctx.hints|0)+1;}Sound.pop();d.help=true;this.flag={i:this.P(),t:0};S.speak(rt,[[TONY,price(this.nums[this.P()])]],true);};

 /* she names a price */
 g.offer=function(i){const d=this.d,rt=this.rt;if(!this.live())return;i=Math.max(0,Math.min(d.m,i));this.tagI=i;d.x0=i;d.st='her';d.c=0;d.lines=null;Sound.place();S.speak(rt,[[HER,offer(this.nums[i])]]);};
 g.answer=function(){const d=this.d,rt=this.rt,V=this.nums,i=d.x0,p=this.P(),tx=this.nx(i),ty=this.ry-34;d.c=0;
  if(i>=p){/* she didn't catch his number: he already said that much or less */
   rt.fxWrong(tx,ty);rt.test(this.word(p).id,false);this.feel('laugh',1);this.flag={i:p,t:0};d.back=0.5;d.k=Math.max(0,d.k-0.12);const q=partner(V[p]);
   this.fix([[TONY,said(V[p])]].concat(q>V[p]?[[TONY,not(q)]]:[]));return;}
  if(i<d.fl){/* too low: he is not moving */
   rt.slip();d.low=Math.max(d.low,i);this.feel('no',0.9);Sound.boing();const cl=rt.turn.clock;if(cl)cl.t=Math.max(2,cl.t-cl.max*0.14);d.st='you';this.tagI=Math.min(d.m,d.fl+(d.fl<d.m?1:0));
   d.lines=[[TONY,NO],[TONY,price(V[p])]];d.shown=false;S.speak(rt,d.lines);return;}
  rt.test(this.word(p).id,true);const cl=rt.turn.clock;if(cl)cl.t=Math.min(cl.max,cl.t+cl.max*0.25);Sound.right(Math.min(4,d.i+1));this.flag={i:p,t:0,old:true};d.k=Math.min(1,d.k+0.3);
  if(p<=d.m){const n=Math.floor((i+p)/2);d.ps.push(n);d.fl=n;d.low=Math.max(d.low,n-1);d.i=d.ps.length-1;this.setWord(n);}
  else if(d.i+1<d.ps.length&&d.ps[d.i+1]>d.m)d.i++;
  else{const n=Math.ceil((i+d.m)/2);d.ps=d.ps.slice(0,d.i+1).concat(n);d.i++;this.setWord(n);}
  this.call(false);};
 /* the number this deal really turns on goes to the round's word list */
 g.setWord=function(i){const t=this.rt.turn,w=this.word(i),met=this.rt.dir.met;if(!t||t.demo||!w.t||t.missed)return;t.word=w;if(!met.some(x=>x.id===w.id))met.push(w);};
 g.fix=function(lines){const d=this.d,rt=this.rt;d.lines=lines;d.shown=true;d.st='you';d.help=true;if(!d.t.missed)rt.markMiss();if(!rt.ending)S.speak(rt,lines);};
 /* she pulls it over */
 g.pull=function(){const d=this.d,rt=this.rt,V=this.nums,p=this.P();if(!this.live())return;
  if(p>d.m){rt.fxWrong(this.ix(d.k)-30,this.by0-60);rt.test(this.word(p).id,false);d.back=0.6;d.k=Math.max(0,d.k-0.15);this.feel('no',0.8);this.pShake=0.6;this.flag={i:p,t:0};this.fix([[TONY,price(V[p])],[TONY,only(V[d.m])]]);return;}
  rt.test(this.word(p).id,true);d.st='sold';d.sold=0.001;d.c=0;this.flag={i:p,t:0};this.pay={a:V[d.m],b:V[d.m]-V[p],t:0};this.feel('laugh',0.9);
  const less=p<d.m,end=d.best?GIFT:less?TOUGH:DEAL;d.end=end;d.out=d.best?2.6:1.5/Math.max(0.85,rt.speed());rt.fxRight(this.bx+70,this.by0-58);if(less||d.best)rt.fxHearts(this.bx+60,this.by0-90);rt.endTurn();
  S.speak(rt,[[HER,YES],[TONY,end]]);};
 g.onTimeUp=function(turn){const d=this.d,rt=this.rt;if(this.held)this.drop();if(d){const p=this.P();this.flag={i:p,t:0};d.st='late';d.c=0;d.out=2.4;d.lines=[[TONY,price(this.nums[p])],[TONY,LATE]];d.shown=true;this.feel('sigh',1);rt.endTurn(turn);S.speak(rt,d.lines);}else rt.endTurn(turn);};

 /* ---------- her hand ---------- */
 g.near=function(x){const d=this.d;return Math.max(0,Math.min(d.m,Math.round((x-this.rx-10)/this.sw-0.5)));};
 g.drop=function(){this.held=null;};
 g.onDown=function(x,y){if(!this.live())return false;const d=this.d;
  if(y>=this.ry-38*this.z&&x>this.rx-4){this.held={k:'tag',x,y};this.tagI=-1;this.onMove(x,y);return true;}
  const ix=this.ix(d.k);if(Math.abs(x-ix)<52&&y>this.by0-104&&y<this.by0+10){this.held={k:'thing',x,y,dx:ix-x,dy:this.by0-y,sx:x};Sound.pop();return true;}return false;};
 g.onMove=function(x,y){const h=this.held,d=this.d;if(!h||!d)return;h.x=x;h.y=y;
  if(h.k==='tag'){const i=this.near(x);if(i!==this.tagI){this.tagI=i;Sound.tone(420+i*46,0.045,'triangle',0.05);}h.far=x>this.nx(d.m)+this.sw*0.8;if(h.far&&!h.was)this.pShake=0.35;h.was=h.far;}
  else h.over=x+h.dx<168;};
 g.onUp=function(x,y,cancel){const h=this.held;this.held=null;if(!h||cancel)return;if(h.k==='tag'){if(y<this.ry-90){return;}this.offer(this.tagI);}else if(h.over)this.pull();else if(h.sx-x>14||Math.abs(x-h.sx)<8){this.d.back=0.35;}};
 g.targets=function(){if(!this.live())return [];const d=this.d,o=[],ix=this.ix(d.k);for(let i=0;i<=d.m;i++)o.push({id:'n'+i,x:this.nx(i)-this.sw/2+1,y:this.ry-6,w:this.sw-2,h:this.rh+8});o.push({id:'thing',x:ix-48,y:this.by0-96,w:96,h:96});return o;};
 g.pick=function(id){if(!this.live())return;if(id==='thing')this.pull();else this.offer(+id.slice(1));};

 g.update=function(dt){const rt=this.rt,d=this.d,sp=Math.max(0.85,rt.speed()),e=k=>1-Math.pow(k,dt);if(this.mood.t>0)this.mood.t-=dt;if(this.pShake>0)this.pShake-=dt;if(this.rowT>0)this.rowT-=dt*sp;if(this.flag)this.flag.t+=dt;S.toastStep(this,dt);
  if(this.pay){const q=this.pay;q.t+=dt;}
  if(d){d.c+=dt;if(d.back>0)d.back-=dt;
   if(d.st==='in'){d.up=Math.min(1,d.up+dt*4*sp);if(d.c>0.55/sp)this.call(true);}
   else if(d.st==='her'){if(d.c>0.75&&(rt.talkT<=0||d.c>3))this.answer();}
   else if(d.st==='sold'){if(d.sold<1){d.sold=Math.min(1,d.sold+dt*3);if(d.sold>=1){this.bagN.push(d.item);Sound.place();Sound.coin();}}
    if(d.best&&!this.gift&&d.c>1)this.gift={t:0};if(this.gift&&this.gift.t<1){this.gift.t=Math.min(1,this.gift.t+dt*1.4);if(this.gift.t>=1){this.bagN.push({id:'belt',t:'belt'});Sound.star(2);rt.fxHearts(this.bx+60,this.by0-90);}}}
   if((d.st==='sold'||d.st==='late')&&d.c>d.out&&(rt.talkT<=0||d.c>6)){this.d=null;this.wait=0.15/sp;}
   if(d.st==='you'&&d.up>0&&d.c>0.9)d.up=Math.max(0,d.up-dt*3);
   d.kx=(d.kx==null?d.k:d.kx)+(d.k-(d.kx==null?d.k:d.kx))*e(0.002);}
  else if(!rt.noMore&&!rt.ending){this.wait-=dt;if(this.wait<=0){const t=rt.nextTurn();if(t)this.next(t);}}
  if(d){this.tape+=(d.m-this.tape)*e(0.0008);if(this.tagI<0)this.tagI=0;}this.tagX+=(this.nx(Math.max(0,this.tagI))-this.tagX)*e(0.000001);
  this.lift+=((this.held&&this.held.k==='tag'?1:0)-this.lift)*e(0.00002);
  this.lean+=((this.watch()<0.3?1:0)-this.lean)*e(0.0005);
  this.auto(dt);this.fin.step(dt);};
 /* what Tony thinks: his patience, or the tag she is moving */
 g.watch=function(){const d=this.d;if(d&&this.held&&this.held.k==='tag')return this.tagI<d.fl?0.1:this.tagI===d.fl&&d.fl<d.m?0.4:1;if(d&&d.st==='sold')return 1;if(this.mood.k==='no'&&this.mood.t>0)return 0.1;const p=S.left(this.rt);return p==null?1:p;};
 g.auto=function(dt){const rt=this.rt,f=this.fin,d=this.d;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.talkT>0)return;const demo=!!rt.turn.demo;this.act+=dt;if(this.act<(demo?0.9:0.55))return;this.act=0;
  const p=this.P(),bad=!demo&&rt.err&&!d.bad&&Math.random()<rt.err,v=demo?300:460;let pull=p<=d.m,i=d.m;if(!pull&&!demo&&d.fl<d.m&&Math.random()<0.35)i=d.m-1;if(bad){d.bad=true;pull=!pull;i=d.m;}
  if(pull){const x=this.ix(d.k),y=this.by0-44;f.go([[x,y,0.25],[this.bx+20,y-22,0.15]],null,v);}
  else{const y=this.ry+8,x=this.tagX,far=Math.max(0,i-3);f.go(demo?[[x,y,0.3],[this.nx(far),y,0.25],[this.nx(i),y,0.45]]:[[x,y,0.1],[this.nx(Math.max(0,i-1)),y,0.05],[this.nx(i),y,0.12]],null,v);}};

 /* ---------- the picture ---------- */
 g.countPic=(c,x,y)=>S.cover(c,S.card('bag'),x-1,y+1,20,20);
 /* the empty stall, without its wrapping table: the planks go on there */
 g.wall=q=>{const im=pic(BG);if(!im)return;for(let j=0;j<122;j++){q.globalAlpha=Math.min(1,j/24);q.drawImage(im,122,113+j,158,1,432,113+j,158,1);}q.globalAlpha=1;};
 g.rail=function(c){const im=pic(B+'prop-rail.png'),y=48,two=this.T-102<116;if(!im)return;c.imageSmoothingEnabled=false;for(let x=70;x<570;x+=38)c.drawImage(im,x,y);
  const n=this.items.length;[88,140,192,244,296,470,522].forEach((x,i)=>{if(two&&x>440)return;const k=pic(S.card(this.items[(i*3+1)%n].id));if(k)c.drawImage(k,x-24,y+7);});};
 g.table=function(c){const l=-this.rt.vw.l-2,W=Math.ceil(this.rt.vw.W)+4,T=this.T,b=this.fl+this.rt.vw.bot+2;c.globalAlpha=0.32;R(c,l,T-4,W,5,'#1a0c05');c.globalAlpha=1;
  R(c,l,T,W,b-T,INK);R(c,l,T+2,W,3,'#c9854a');R(c,l,T+5,W,b-T,'#8f5530');for(let y=T+5,i=0;y<b;y+=26,i++){R(c,l,y,W,1.6,'#a7683c');R(c,l,y+24,W,2,'#6b3b1f');for(let k=0;k<8;k++)R(c,l+((k*181+i*97)%W),y+7+((k*13+i*5)%13),24+((k*31+i*17)%50),1.4,k%2?'#7d4726':'#9c6137');}
  /* the cloth between them */
  const gold=this.d?this.d.best:this.rt.noMore&&this.bagN.length,x=128,w=342,y=T+4,h=this.ry-9-y,a=gold?'#d99a24':'#2c6f78',a2=gold?'#eab944':'#3a858c',ln=gold?'#fff0b8':'#f3dfb0';c.globalAlpha=0.3;R(c,x+2,y+4,w,h+3,'#1a0c05');c.globalAlpha=1;
  for(let q=y+2;q<y+h-2;q+=4){R(c,x-6,q,6,2,ln);R(c,x+w,q,6,2,ln);}R(c,x,y,w,h,INK);R(c,x+2,y+1,w-4,h-3,a);R(c,x+2,y+1,w-4,2,a2);R(c,x+7,y+6,w-14,1.6,ln);R(c,x+7,y+h-9,w-14,1.6,ln);R(c,x+7,y+6,1.6,h-14,ln);R(c,x+w-9,y+6,1.6,h-14,ln);
  for(let q=x+18;q<x+w-14;q+=22)for(const yy of[y+7.6,y+h-15]){R(c,q+2,yy+1,2,4.5,a2);R(c,q,yy+2.5,6,1.6,a2);}
  /* stitched arrows to her side */
  const my=Math.round(y+h/2-1),t=this.rt.t;for(let i=0;i<4;i++){c.globalAlpha=0.35+0.4*Math.max(0,Math.sin(t*3+i*0.9));for(let j=-4;j<=4;j++)R(c,x+24+i*24+Math.abs(j)*2,my+j*2,4,2,ln);}c.globalAlpha=1;};
 g.basket=function(c){const im=pic(B+'basket.png'),w=118,h=120,x=Math.round(this.bx-w/2),y=this.by0+6-h;S.blob(c,this.bx,this.by0+4,58,0.35);if(!im)return;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,x,y,w,h);
  const n=this.bagN.length;c.save();c.beginPath();c.rect(x-20,y-80,w+40,117);c.clip();c.imageSmoothingEnabled=false;/* the newest seven stick out of it, the rest are under them */
  const at=[[-22,2],[20,0],[-2,-6],[-30,-22],[28,-24],[2,-28],[-14,-44]],has=at.map((q,j)=>j<n?this.bagN[j+7*Math.floor((n-1-j)/7)]:null);for(let j=6;j>=0;j--){const q=has[j];if(!q)continue;const k=pic(S.card(q.id));if(k)c.drawImage(k,Math.round(this.bx-24+at[j][0]),y-14+at[j][1]);}c.restore();
  if(n){c.imageSmoothingEnabled=true;c.drawImage(im,0,70,im.naturalWidth,im.naturalHeight-70,x,y+35,w,h-35);c.imageSmoothingEnabled=false;}
  const take=this.live()&&!(this.held&&this.held.k==='thing'),d=this.d;if(take)plate(c,'Buy it',this.bx,y+66,{h:23,pad:18,flat:1,fill:d.help&&this.P()<=d.m?GOLD:null});if(take&&d.help&&this.P()<=d.m)S.ring(c,this.bx,y+76,38,this.rt.t);
  if(this.held&&this.held.k==='thing'){c.strokeStyle=this.held.over?GOLD:'#fff4dc';c.globalAlpha=this.held.over?1:0.5+0.4*Math.sin(this.rt.t*7);c.lineWidth=3;c.beginPath();c.ellipse(this.bx,y+20,50,17,0,0,7);c.stroke();c.globalAlpha=1;c.lineWidth=1;}};
 g.tony=function(c,t){const m=this.mood,on=m.t>0,q=on?1-m.t/m.m:0;let x=380,y=this.T+55,sp=this.rt.speed();
  if(on&&m.k==='hop')y-=Math.round(Math.sin(q*3.14)*9);else if(on&&m.k==='laugh')y-=Math.round(Math.abs(Math.sin(q*9.42))*7);else if(on&&m.k==='no')x+=Math.round(Math.sin(q*22)*7*(1-q));else if(on&&m.k==='hurt'){y+=Math.round(Math.sin(q*3.14)*16);x+=Math.round(Math.sin(q*30)*2);}else if(on)y+=Math.round(Math.sin(q*3.14)*9);else y+=Math.round(1+Math.sin(t*2.2*sp));
  x+=Math.round(this.lean*8);c.save();c.beginPath();c.rect(200,0,300,this.T+2);c.clip();S.host(c,'office-man',x,y,3,{talk:this.rt.speaking>0,t});c.restore();};
 g.thing=function(c,w,x,y,z,sh){const im=pic(S.card(w.id)),s=48*z;if(sh!==0)S.blob(c,x,sh||y-1,34*z/2,0.3);if(im){c.imageSmoothingEnabled=z!==1&&z!==2;c.imageSmoothingQuality='high';c.drawImage(im,Math.round(x-s/2),Math.round(y-s+3*z),s,s);c.imageSmoothingEnabled=false;}};
 g.tapeDraw=function(c,t){const z=this.z,y=this.ry,h=this.rh,x0=this.rx,V=this.nums,d=this.d,m=d?d.m:-1,end=x0+10+this.sw*(this.tape+1),f=Math.round(23*z);
  /* the wooden rail with every number, then her tape over it, as far as her money goes */
  panel(c,x0-6,y,640-x0+2,h,'#6b3d22',{lip:'#a8693d',foot:'#4b2814'});R(c,x0,y+7*z,634-x0-4,h-16*z,'#58301a');
  V.forEach((v,i)=>{const x=this.nx(i);R(c,x-1,y+7*z,2,6*z,'#a8794f');text(c,String(v),x,y+h*0.6,f,'#c99a6a','center','J');});
  const w=end-x0;c.save();c.beginPath();c.rect(x0-4,y-2,w+3,h+4);c.clip();R(c,x0-4,y+2,w+4,h-6,INK);R(c,x0-4,y+4,w+4,h-10,'#e0a92c');R(c,x0-4,y+4,w+4,h-13,'#ffd768');R(c,x0-4,y+4,w+4,2,'#fff2b8');
  V.forEach((v,i)=>{const x=this.nx(i),on=i===this.tagI&&d&&(d.st==='you'||d.st==='her');if(d&&i<=d.low){R(c,x-this.sw/2,y+4,this.sw,h-10,'#e9927c');for(let q=-this.sw/2;q<this.sw/2-4;q+=9)R(c,x+q,y+4,4,h-10,'#e07e68');}
   if(on)R(c,x-this.sw/2+2,y+6,this.sw-4,h-13,'#fff6d8');R(c,x-1,y+4,2,8*z,INK);for(let q=1;q<4;q++)R(c,x-this.sw/2+q*this.sw/4*1-0.5+(q>=2?this.sw/4-this.sw/4:0),y+4,1,4*z,'#8a5f12');text(c,String(v),x,y+h*0.6,f,d&&i<=d.low?'#8f3a2a':INK,'center','J');});c.restore();
  /* the metal end of the tape */
  {const q=this.pShake>0?Math.round(Math.sin(t*50)*2):0;step(c,end-3+q,y-1,9,h+1,INK);step(c,end-1+q,y+1,5,h-3,'#aeb9bf');R(c,end-1+q,y+2,2,h-6,'#eef3f5');}};
 g.flagDraw=function(c,up){const q=this.flag;if(!q)return;const k=Math.min(1,q.t/0.22),x=this.nx(q.i),s=30,y=this.ry-s-6-(up||0)-(1-k)*(1-k)*40;c.globalAlpha=q.old&&this.d&&this.d.st==='you'?0.92:1;for(let i=0;i<7;i+=1.5)R(c,x-7+i,y+s-1+i,14-2*i,1.8,INK);panel(c,x-s/2,y,s,s,q.old?'#d9cdb8':'#ffd9cf',{flat:1,foot:q.old?'#b7a88e':'#e2917f'});const im=pic(FACE);
  if(im){c.save();c.beginPath();c.rect(x-s/2+3,y+3,s-6,s-7);c.clip();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,14,0,74,74,x-s/2+3,y+3,s-6,s-6);c.restore();c.imageSmoothingEnabled=false;}c.globalAlpha=1;};
 g.draw=function(c,t){const rt=this.rt,d=this.d,T=this.T,z=this.z;S.back(this,c,BG,{y:0,over:q=>this.wall(q)});this.rail(c);
  const rk=pic(B+'prop-rack.png');if(rk){c.imageSmoothingEnabled=false;c.drawImage(rk,486,T-97,124,102);}
  this.tony(c,t);this.table(c);
  /* what he will bring out next */
  for(let i=3;i>=0;i--){const x=508+i*52+(this.rowT>0?this.rowT/0.4*52:0);if(this.row[i]&&x<660+rt.vw.r)this.thing(c,this.row[i],x,this.by0-2,1);}
  this.basket(c);
  const held=this.held&&this.held.k==='thing'?this.held:null;
  if(d&&d.sold<1){const kx=d.kx==null?d.k:d.kx;let x=this.ix(kx),y=this.by0,zz=2,sh=y-1;
   if(d.st==='in'){const q=Math.min(1,d.c*sp0(rt)/0.45);x=508+(x-508)*q;zz=1+q;y-=Math.sin(q*3.14)*20;}
   y-=Math.round(Math.sin(Math.min(1,d.up)*1.57)*(d.st==='you'||d.st==='in'?16:0));if(d.back>0)x+=Math.round(Math.sin(t*44)*4*Math.min(1,d.back*2));
   if(held){x=held.x+held.dx;y=Math.min(this.by0,held.y+held.dy)-8;}
   if(d.st==='sold'){const q=d.sold,x1=d.px==null?(d.px=this.lastX||x):d.px;x=x1+(this.bx-x1)*q;y=this.by0-20-Math.sin(q*3.14)*46-q*50;zz=2-q;sh=0;}
   if(d.st==='late'){const q=Math.min(1,Math.max(0,d.c-0.8)*2);x+=(330-x)*q;}
   this.lastX=x;if(d.best&&d.sold<=0)this.shine(c,x,y-46,t);this.thing(c,d.item,x,y,zz,sh);}
  if(this.gift&&this.gift.t<1){const q=this.gift.t;this.thing(c,{id:'belt'},330+(this.bx-330)*q,this.by0-20-Math.sin(q*3.14)*80-q*40,2-q,0);}
  /* the purse, the tape, his price and hers */
  this.tapeDraw(c,t);const sh=this.pShake>0?Math.round(Math.sin(t*46)*3):0;let have=d?this.nums[d.m]:null;if(this.pay){const q=this.pay;have=Math.round(q.a+(q.b-q.a)*Math.min(1,Math.max(0,q.t-0.3)/0.6));}else if(!d&&this.left!=null)have=this.left;if(this.pay)this.left=this.pay.b;
  purse(c,this.px+sh,this.py,this.pw,this.ph,have==null?'\u00a5':'\u00a5'+have,Math.min(1.2,z));
  const showTag=d&&(d.st==='you'||d.st==='her'),fl=this.flag,same=fl&&showTag&&Math.abs(this.nx(fl.i)-this.tagX)<44;
  if(fl&&d&&!same)this.flagDraw(c);
  if(showTag){const drag=this.held&&this.held.k==='tag',up=this.lift*(rt.isAuto()?10:S.holdY()?24:8);tag(c,this.tagX,this.ry+7*z-up,'\u00a5'+this.nums[Math.max(0,this.tagI)],z*(1+this.lift*0.18),drag);
   if(d.st==='you'&&!drag&&this.live()&&rt.talkT<=0&&this.tagI>0){const q=Math.round(Math.sin(t*5)*2),y=this.ry-15*z;for(let j=-3;j<=3;j++)R(c,this.tagX-38*z-q+Math.abs(j)*2,y+j*2,4,2,'#fff4dc');}}
  if(fl&&d&&same)this.flagDraw(c,29*z);
  /* the talk */
  if(d){const y=Math.max(44,T-116);if(d.lines&&(d.st==='you'||d.st==='late')){const w=d.shown||rt.written(d.t);S.beside(c,rt,{x:332,y,side:'right',lines:d.lines.map(q=>({s:q[1]})),shown:w,ty:14});}
   if(d.st==='sold'&&d.c>0.7)S.beside(c,rt,{x:332,y,side:'right',lines:[{s:d.end}],shown:true});
   if(d.st==='sold'&&d.c<1.4)P.say(c,YES,this.px+70,this.py-2,{quiet:1,min:4,max:636});
   if(d.st==='her')P.say(c,offer(this.nums[d.x0]),this.tagX,this.ry-30*z,{quiet:1,min:6,max:632});}
  /* how he feels: patience, or her tag */
  const p=this.watch(),fx=428,fy=Math.max(48,T-112);if(d&&d.st!=='in'){panel(c,fx,fy,32,33,'#ffffff');P.face(c,fx+6+P.faceX(p,t),fy+5.5,p,20/13);}
  this.fin.draw(c);};
 const sp0=rt=>Math.max(0.85,rt.speed());
 g.shine=function(c,x,y,t){for(let i=0;i<8;i++){const a=i*0.785+t*0.5,r=56+Math.sin(t*3+i)*5,q=x+Math.cos(a)*r,w=y+Math.sin(a)*r*0.86;R(c,q-1,w-4,2,8,'#fff6c8');R(c,q-4,w-1,8,2,'#fff6c8');R(c,q-1.5,w-1.5,3,3,GOLD);}};
 /* every line this game can say, for the voice list (game/tools/minigame-lines.js) */
 g.allLines=function(WORDS){const out=[],seen={},add=(v,s)=>{if(!seen[v+'|'+s]){seen[v+'|'+s]=1;out.push([v,s]);}};
  const M2=((window.DATA&&DATA.MONTH_WORDS||{})[2]||{}).words||{},ALL=Object.assign({},WORDS,M2);/* February's clothes too: the voice list hands over January's words only */
  for(const id in ALL){const w=ALL[id];if(w&&w.group==='clothes'&&w.pic!==false&&!((w.month|0)>2))add(TONY,nice(w));}
  Object.keys(NAME).map(Number).forEach(n=>{add(TONY,price(n));add(HER,offer(n));if(n>5){add(TONY,said(n));add(TONY,only(n));}if(partner(n)&&n>=30)add(TONY,not(n));});
  DOWN.forEach(q=>add(TONY,q[0]));[NO,DEAL,TOUGH,GIFT,LATE,BEST].forEach(s=>add(TONY,s));add(HER,YES);return out;};
 return g;
});
})();
