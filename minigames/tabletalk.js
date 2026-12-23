/* EnglishTown mini-game: Table Talk (May, Bianjing 1102: the dining room of Sun's restaurant, with Madam Sun watching).
   A party sits down and one of them talks for the whole table: "My brother? He likes lamb. My wife? She doesn't like fish. Our
   friend? He eats anything!" The dishes come on her big tray, and she puts the right plate in front of the right person (drag it,
   or tap the dish and then the person). She may start as soon as someone has been talked about.
   Someone who "likes" a thing gets that; someone who "doesn't like" a thing gets anything else that nobody asked for; the friend
   eats whatever is left. From the second table on someone may call her back: "It's too salty! Can I have some water?"
   A wrong plate comes back and the speaker says the sentence again (a heart, once a table). A plate that is fine for this person
   but leaves the last one with nothing to eat is only a slip: Madam Sun says "Wait!".
   Levels: 1 two or three people, one thing each, and what was said stays on a slip in front of them; 2 up to four people, two
   things each, one plate too many, the slips go after three seconds and stop halfway through; 3 up to four people in any order,
   two plates too many, voice only. The later the table, the more people, and everything moves faster (rt.speed()).
   Every sentence is said by one of two voices (a man, bjm1, or a woman, bjw1), so few recordings make very many tables.
   Pictures: scene-dining, item-dish-*, item-tabletalk-* (tools/draft/bianjing/), May's people (figure-bj-*).
   Needs minigames.js, parts.js and stage.js first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,INK,GOLD}=P;
const A='assets/may/',DISH=id=>A+'item-dish-'+id+'.png',FIG=id=>'assets/characters/figure-bj-'+id+'.png',ROOM=A+'scene-dining.png',TABLE=A+'item-tabletalk-table.png',TRAY=A+'item-tabletalk-tray.png';
/* what the kitchen makes: the word's id, and how it is said */
const FOOD={lamb:'lamb',fish:'fish',noodles:'noodles',soup:'soup',rice:'rice',dumpling:'dumplings',bread:'bread',tea:'tea',wine:'wine',beer:'beer',plum:'plums',ginger:'ginger'};
const GROWN=/^(wine|beer)$/,HERS=id=>!GROWN.test(id),MINE=id=>!/^(soup|bread)$/.test(id);
const like=(who,id,yes)=>who+' '+(who==='I'?(yes?'like':"don't like"):yes?'likes':"doesn't like")+' '+FOOD[id]+'.';
const ANY='Our friend? He eats anything!',ME='And me?',ASK='Hello! What does everyone like?',THANKS='Thank you!',SUN={good:'Good! Next table!',bad:'That comes out of your pay!',wait:'Wait! Look at the other guests.'};
/* the call back after the first bite: what is wrong with it, and what helps */
const CALL={salty:["It's too salty! Can I have some water?",'water'],spicy:["It's too spicy! Can I have some rice?",'rice'],bitter:["It's too bitter! Can I have some sugar?",'sugar'],sour:["It's too sour! Can I have some sugar?",'sugar']};
const BITE={noodles:'salty',soup:'salty',fish:'salty',dumpling:'salty',lamb:'spicy',ginger:'spicy',tea:'bitter',plum:'sour'},FIX={water:'water',rice:'rice',sugar:'sugar'};
/* who sits where: [figure, the question that names them, he or she]. The first one talks for the table */
const VOICE={g1:'bjm1',g2:'bjw1',g4:'bjm3',g5:'bjm2'};
const PARTY=[
 {v:'bjm1',me:'g1',with:[['g2','My wife?','She'],['g3','My mother?','She'],['g6','My daughter?','She'],['g4','My brother?','He']]},
 {v:'bjw1',me:'g2',with:[['g4','My husband?','He'],['g3','My mother?','She'],['g6','My daughter?','She'],['g5','My brother?','He']]},
 {v:'bjm1',me:'g5',with:[['g1','My brother?','He'],['g3','My mother?','She'],['g2','My wife?','She'],['g6','My daughter?','She']]},
 {v:'bjw1',me:'g2',with:[['g1','My husband?','He'],['g6','My daughter?','She'],['g4','My brother?','He'],['g3','My mother?','She']]}];
const FRIEND=['qiao','wang','zhang','guo','clerk','jay'],TOP={g6:64};

MiniGames.titles.tabletalk='Table Talk';
MiniGames.register('tabletalk',function(){
 const g={view:{minH:288},voice:'fong',rulebook:true,controls:'tap',clock:[0,20,19,18],cfg:{warm:1,rush:2},minWords:7,maxWords:11,title:'TABLE TALK',capX:400,outro:true,
  card:{host:'Madam Sun',face:'assets/characters/face-bj-sun.png',goal:'Listen, then give everyone food they like.'}};
 g.makeWords=function(list,ctx,opts){const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.cfg={warm:1,rush:[0,2,1,1][lv]};
  const ws=S.take(list,ctx,{n:11,month:5,only:w=>!!FOOD[w.id]});
  ws.forEach(w=>{if(w.pic!==true)w.draw=(c,x,y,s)=>S.cover(c,DISH(w.id),x-s,y+s*0.5,14*s,11*s);});return ws;};
 g.init=function(rt){this.rt=rt;this.fin=new S.Finger(this);this.guests=[];this.dishes=[];this.segs=[];this.ph='gap';this.w=0.5;this.held=null;this.sel=null;this.act=0;this.n=0;this.last=-1;this.line=null;this.sun=null;this.leave=null;
  S.preload([ROOM,TABLE,TRAY,FIG('sun'),DISH('water'),DISH('rice'),DISH('sugar')].concat(rt.words.map(w=>DISH(w.id)),['g1','g2','g3','g4','g5','g6'].concat(FRIEND).map(FIG)));this.onView(rt.vw);};
 /* guests behind the long table, her tray in front of it */
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),ex=Math.max(0,Math.min(200,fl-288));this.k=Math.min(0.66,0.45+ex*0.0015);this.T=Math.round(169+ex*0.58);this.z=fl>=430?1.5:1;this.trayH=Math.round(64*this.z);this.trayY=Math.round(fl-this.trayH-3-Math.min(14,ex*0.1));this.top=v.top||0;};
 g.seatX=function(i){const n=Math.max(1,this.guests.length),gap=Math.min(150,(n>3?404:420)/Math.max(1,n-1));return Math.round(284-gap*(n-1)/2+i*gap);};
 g.slotX=function(i){const n=Math.max(1,this.dishes.length),gap=Math.min(118*(this.z>1?1:1),(560-60*(this.z-1))/n);return Math.round(320-gap*(n-1)/2+i*gap);};
 g.live=function(){const t=this.rt.turn;return !!t&&!t.done&&!this.rt.noMore&&(this.ph==='talk'||this.ph==='call');};

 /* ---------- one table: who comes, what each one likes, what is on the tray ---------- */
 g.wants=function(id,not){return this.guests.find(q=>q!==not&&!q.got&&q.like===id);};
 /* can everyone in this list still get a plate? */
 g.fits=function(q,id){return q.no!==id&&(!q.like||q.like===id);};
 g.solve=function(gs,ds){if(!gs.length)return [];const s=gs.slice().sort((a,b)=>(b.like?2:b.no?1:0)-(a.like?2:a.no?1:0)),q=s[0];
  for(const d of ds)if(this.fits(q,d.id)){const r=this.solve(gs.filter(x=>x!==q),ds.filter(x=>x!==d));if(r)return [[q,d]].concat(r);}return null;};
 g.build=function(t,k,strict){const rt=this.rt,lv=this.level,i=Math.floor(Math.random()*PARTY.length);if(i===this.last&&strict)return null;
  const n=t.demo?2:Math.min([0,3,4,4][lv],[0,2,2,3][lv]+Math.ceil(k*0.75)),pa=PARTY[i],friend=n>2&&(lv===1?k%2===1:Math.random()<0.7),extra=t.demo||lv===1?0:lv===2?1:2,W=t.word.id;
  const who=shuffle(pa.with.slice()).slice(0,n-1-(friend?1:0)).map(q=>({f:q[0],q:q[1],p:q[2]})),kid=who.some(q=>q.f==='g6');if(kid&&GROWN.test(W))return null;
  if(friend)who.push({f:pick(FRIEND),any:1,p:'He'});const me={f:pa.me,q:ME,p:'I',me:1},all=who.concat(me);
  const ok=(q,id)=>q.any||(q.p==='She'?HERS(id):q.p==='I'?MINE(id):true),ids=[W].concat(shuffle(rt.words.map(w=>w.id).filter(id=>id!==W&&!(kid&&GROWN.test(id))))).slice(0,n+extra); /* no wine on the tray while a child is there */
  /* everyone's own plate, then what is said about them: "likes" that plate, or "doesn't like" someone else's */
  const plates=shuffle(ids.slice()),real=shuffle(all.filter(q=>!q.any)),noN=t.demo||lv===1?1:2;all.forEach((q,j)=>{q.plate=plates[j];});if(all.some(q=>!ok(q,q.plate)))return null;
  real.forEach((q,j)=>{const o=ids.filter(id=>id!==q.plate&&ok(q,id)),no=o.length?pick(o):null;if(j<noN&&no){q.no=no;if(lv>1&&j===1&&Math.random()<0.75)q.like=q.plate;}else{q.like=q.plate;if(lv>1&&no&&Math.random()<(lv===3?0.7:0.4))q.no=no;}});
  if(!real.some(q=>q.no)||strict&&!real.some(q=>q.like===W||q.no===W))return null;return {i,n,pa,who,me,all,ids};};
 g.newTable=function(t){const rt=this.rt,lv=this.level,k=t.demo?-1:this.n++;let b=null;for(let j=0;j<400&&!b;j++)b=this.build(t,k,j<300);if(!b){rt.endTurn();this.ph='gap';this.w=0.1;return;}
  const {n,pa,who,me,all,ids}=b;this.last=b.i;this.v=pa.v;this.guests=shuffle(all).map(q=>Object.assign(q,{got:null,said:0,hop:0,shake:0,show:0,mood:null}));this.dishes=shuffle(ids).map((id,j)=>({id,dx:-760-j*46,dy:0}));
  const order=lv===3&&!t.demo?shuffle(this.guests.slice()):shuffle(who.filter(q=>!q.any)).concat(who.filter(q=>q.any),me);
  this.segs=order.map(q=>this.seg(q));this.si=0;this.ph='in';this.walk=1;this.sel=null;this.held=null;this.call=null;this.line=null;this.act=0;this.leave=null;
  S.moreTime(t,1+0.3*(n-2));S.speak(rt,[['nar',ASK]]);};
 g.seg=function(q){const f=[];if(q.any)return {q,parts:[[this.v,ANY]],s:ANY};if(q.no)f.push(like(q.p,q.no,false));if(q.like)f.push(like(q.p,q.like,true));if(f.length>1&&q.me)f.sort(()=>Math.random()-0.5);
  return {q,parts:[[this.v,q.q]].concat(f.map(s=>[this.v,s])),s:q.q+' '+f.join(' ')};};
 g.next=function(){const rt=this.rt,s=this.segs[this.si];if(!s)return;this.sun=null;this.cur=s;this.line={s:s.s,who:this.me(),hide:!rt.written()};s.q.said=1;s.q.hop=0.3;s.q.lit=this.level<3||rt.turn.demo?1:0;s.q.show=3.4;this.si++;S.speak(rt,s.parts,rt.turn.slow||rt.dir.slow);};
 g.me=function(){return this.guests.find(q=>q.me);};
 g.talked=function(){return this.ph==='call'||(this.si>=this.segs.length&&!(this.rt.talkT>0));};
 g.onHear=function(){const rt=this.rt;if(this.ph==='call'){this.askFix();return;}if(this.ph!=='talk'||this.si<this.segs.length)return;this.segs=this.segs.filter(s=>!s.q.got);this.si=0;this.pause=0;rt.talkT=0;};
 g.onHint=function(){const rt=this.rt;if(!this.live())return;const had=rt.turn.hint;rt.turn.hint=true;if(!had){Sound.pop();if(!rt.turn.demo)rt.ctx.hints=(rt.ctx.hints|0)+1;}this.guests.forEach(q=>{if(q.said)q.show=9;});this.glow=2.6;};

 /* ---------- giving a plate ---------- */
 g.answer=function(){if(this.ph==='call'){const d=this.dishes.find(d=>d.id===this.call.fix);return d?[this.call.q,d]:null;}const r=this.solve(this.guests.filter(q=>!q.got),this.dishes);if(!r)return null;return r.find(p=>p[0].said)||null;};
 g.give=function(d,q){const rt=this.rt;if(!this.live()||rt.lockT>0)return;this.sel=null;const i=this.guests.indexOf(q),x=this.seatX(i),y=this.T+34;
  if(this.ph==='call'){if(q!==this.call.q){Sound.boing();return;}
   if(d.id===this.call.fix){this.dishes=this.dishes.filter(o=>o!==d);q.fix=d;d.at=q;q.mood=1;q.hop=0.3;this.served(x,y);return;}
   this.miss(d,q,x,y,[[VOICE[q.f]||this.v,CALL[this.call.k][0]]],CALL[this.call.k][0],q);if(!rt.turn.saidFix){rt.test(this.call.fix,false);rt.test(this.call.k,false);}return;}
  if(q.got||!q.said){Sound.boing();return;}
  if(!this.fits(q,d.id)){const no=q.no===d.id,s=like(q.p,no?q.no:q.like,!no);rt.test(no?q.no:q.like,false);if(no)rt.test('not',false);this.miss(d,q,x,y,[[this.v,s]],s);return;}
  const o=this.wants(d.id,q);if(o){const s=like(o.p,o.like,true);rt.test(o.like,false);if(o.said)o.lit=1.4;this.miss(d,q,x,y,o.me?[[this.v,ME],[this.v,s]]:[[this.v,o.q],[this.v,s]],o.q+' '+s);return;}
  if(!this.solve(this.guests.filter(p=>p!==q&&!p.got),this.dishes.filter(p=>p!==d))){Sound.boing();rt.slip();this.sunSay('wait');return;}
  this.dishes=this.dishes.filter(p=>p!==d);q.got=d;d.at=q;d.dx=d.dy=0;q.mood=1;q.hop=0.3;q.show=0;Sound.place();if(!rt.turn.missed)rt.test(d.id,true);
  if(this.guests.some(p=>!p.got)){rt.parts.push(new P.FX.Mark(x,y-4,true));Sound.right(this.guests.filter(p=>p.got).length);return;}
  /* everyone has a plate: sometimes one of them calls her back */
  const c=!rt.turn.demo&&this.n>1&&(this.n%2===0||Math.random()<0.4)?shuffle(this.guests.filter(p=>VOICE[p.f]&&BITE[p.got.id])):[];
  if(c.length){rt.parts.push(new P.FX.Mark(x,y-4,true));Sound.right(3);const q2=c[0],kk=BITE[q2.got.id];this.call={q:q2,k:kk,fix:CALL[kk][1]};this.ph='bite';this.w=0.9;this.line=null;return;}
  this.served(x,y);};
 g.miss=function(d,q,x,y,parts,s,who){const rt=this.rt;rt.fxWrong(x,y);if(!rt.turn.missed)rt.markMiss();q.shake=0.6;q.mood=0;this.name={s:FOOD[d.id]||FIX[d.id],x,t:1.5};d.on=q;d.hold=1.1;this.line={s,who:who||this.me(),t:2.6};S.speak(rt,parts);
  if(this.si<this.segs.length&&this.cur&&!this.cur.q.got&&rt.talkT>0&&this.cur.cut)this.si--;if(rt.failed||rt.lives<2&&!rt.turn.demo)this.sunSay('bad',1);};
 g.served=function(x,y){const rt=this.rt,t=rt.turn;if(!t.missed){rt.test('like',true);rt.test('not',true);if(this.call)rt.test(this.call.fix,true);}rt.fxRight(x,y-6);if(t.special)rt.fxHearts(x,y-14);rt.endTurn();this.thank();};
 g.thank=function(){const rt=this.rt;this.ph='eat';this.w=0.5/Math.max(0.8,rt.speed());this.line={s:THANKS,who:this.me()};this.guests.forEach(q=>{q.mood=1;q.hop=0.3;});S.speak(rt,rt.noMore||!rt.dir.q.length?[[this.v,THANKS]]:[[this.v,THANKS],['fong',SUN.good]]);if(rt.dir.q.length)this.sun={s:SUN.good,late:0.9,t:1.5};};
 g.sunSay=function(k,quiet){this.sun={s:SUN[k],t:quiet?1.6:2.4,late:quiet?1.4:0};if(!quiet)S.speak(this.rt,[['fong',SUN[k]]]);};
 g.askFix=function(){const c=this.call;this.line={s:CALL[c.k][0],who:c.q};c.q.hop=0.3;c.q.mood=0.4;S.speak(this.rt,[[VOICE[c.q.f],CALL[c.k][0]]]);};
 g.bitten=function(){const lv=this.level,c=this.call,ids=['water','rice','sugar'];if(lv>1)ids.push(pick(['tea','bread']));if(lv>2)ids.push(pick(['soup','plum']));this.dishes=shuffle(ids).map((id,j)=>({id,dx:-760-j*46,dy:0}));this.ph='call';this.act=0;if(this.rt.turn&&this.rt.turn.clock)this.rt.turn.clock.t=Math.max(this.rt.turn.clock.t,this.rt.turn.clock.max*0.5);this.askFix();};
 g.onTimeUp=function(turn){const rt=this.rt;this.held=null;this.sel=null;
  if(this.ph==='call'){const d=this.dishes.find(d=>d.id===this.call.fix);if(d){this.dishes=this.dishes.filter(o=>o!==d);this.call.q.fix=d;d.at=this.call.q;}}
  else{(this.solve(this.guests.filter(q=>!q.got),this.dishes)||[]).forEach(([q,d])=>{q.got=d;d.at=q;q.show=9;});this.dishes=this.dishes.filter(d=>!d.at);}
  this.guests.forEach(q=>{q.show=9;q.mood=0.4;});this.line=null;rt.endTurn(turn);this.sunSay('bad');this.ph='eat';this.w=2;};

 /* ---------- her hand: drag a plate, or tap it and then the person ---------- */
 g.dishAt=function(x,y){if(y<this.trayY-8)return null;let b=null,bd=48;this.dishes.forEach((d,i)=>{const q=Math.abs(x-this.slotX(i));if(q<bd){bd=q;b=d;}});return b;};
 g.guestAt=function(x,y){if(y>this.trayY-2)return null;let b=null,bd=76;this.guests.forEach((q,i)=>{const d=Math.abs(x-this.seatX(i));if(d<bd){bd=d;b=q;}});return b;};
 g.onDown=function(x,y){if(!this.live())return false;const d=this.dishAt(x,y);if(d&&!(d.hold>0)){this.held={d,x,y,sx:x,sy:y,far:0};Sound.pop();return true;}
  if(this.sel){const q=this.guestAt(x,y);if(q){this.give(this.sel,q);return true;}}return false;};
 g.onMove=function(x,y){const h=this.held;if(!h)return;h.x=x;h.y=y;h.far=Math.max(h.far,Math.hypot(x-h.sx,y-h.sy));};
 g.onUp=function(x,y,cancel){const h=this.held;this.held=null;if(!h||cancel)return;if(h.far<10){this.sel=this.sel===h.d?null:h.d;return;}
  const q=this.guestAt(x,y-(this.rt.isAuto()?0:S.holdY()));const i=this.dishes.indexOf(h.d);h.d.dx=x-this.slotX(i);h.d.dy=y-(this.trayY+34);if(q)this.give(h.d,q);};
 g.targets=function(){if(!this.live())return [];const o=this.dishes.map((d,i)=>({id:'d'+i,x:this.slotX(i)-34,y:this.trayY+4,w:68,h:this.trayH-8}));if(this.sel)this.guests.forEach((q,i)=>{if(!q.got||this.ph==='call')o.push({id:'g'+i,x:this.seatX(i)-44,y:this.T-60,w:88,h:96});});return o;};
 g.pick=function(id){const i=+id.slice(1);if(id[0]==='d'){const d=this.dishes[i];this.sel=this.sel===d?null:d;Sound.pop();}else if(this.sel)this.give(this.sel,this.guests[i]);};

 g.update=function(dt){const rt=this.rt,sp=Math.max(0.8,rt.speed()),e=1-Math.pow(0.002,dt*sp);if(this.glow>0)this.glow-=dt;if(this.name&&(this.name.t-=dt)<=0)this.name=null;
  for(const q of this.guests){if(q.hop>0)q.hop-=dt;if(q.shake>0)q.shake-=dt;if(q.show>0&&!(this.cur&&this.cur.q===q&&rt.talkT>0))q.show-=dt;if(q.lit>0&&!(this.cur&&this.cur.q===q&&rt.talkT>0))q.lit-=dt*3;}
  this.dishes.forEach((d,i)=>{if(!(d.hold>0))return;d.hold-=dt;d.dx=this.seatX(this.guests.indexOf(d.on))-this.slotX(i);d.dy=this.T+36-this.trayY-60*this.z;});
  for(const d of this.dishes)if(!(this.held&&this.held.d===d)&&!(d.hold>0)){d.dx-=d.dx*e;d.dy-=d.dy*e;}
  if(this.sun){if(this.sun.late>0)this.sun.late-=dt;else if((this.sun.t-=dt)<=0)this.sun=null;}
  if(this.line&&this.line.t){this.line.t-=dt;if(this.line.t<=0&&!(rt.talkT>0)){this.line=null;if(this.ph==='call')this.line={s:CALL[this.call.k][0],who:this.call.q};}}
  if(this.ph==='gap'){this.w-=dt;if(this.w<=0){const t=rt.nextTurn();if(t)this.newTable(t);else{this.ph='end';rt.endRound();}}}
  else if(this.ph==='in'){this.walk=Math.max(0,this.walk-dt*1.15*sp);if(this.walk<=0&&!(rt.talkT>0)){this.ph='talk';this.pause=0.1;}}
  else if(this.ph==='talk'){if(!(rt.talkT>0)&&!(this.line&&this.line.t)){this.pause-=dt;if(this.pause<=0&&this.si<this.segs.length){this.pause=0.22/sp;this.next();}}}
  else if(this.ph==='bite'){this.dishes.forEach(d=>{d.dy+=dt*340;});this.w-=dt;if(this.w<=0)this.bitten();}
  else if(this.ph==='eat'){if(!(rt.talkT>0)){this.w-=dt;if(this.w<=0){this.ph='out';this.walk=0;this.line=null;}}}
  else if(this.ph==='out'){this.walk+=dt*1.5*sp;this.dishes.forEach(d=>{d.dy+=dt*340;});if(this.walk>=1){this.guests=[];this.dishes=[];this.ph='gap';this.w=0.1;}}
  this.auto(dt);this.fin.step(dt);};
 /* the example and the checks: the same finger moves she makes */
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.talkT>0||rt.lockT>0||!this.talked()||this.dishes.some(d=>Math.abs(d.dx)>4||d.hold>0))return;
  this.act+=dt;if(this.act<(rt.turn.demo?0.5:0.4))return;this.act=0;const a=this.answer();if(!a)return;let [q,d]=a;
  if(rt.auto&&rt.err&&!rt.turn.demo&&Math.random()<rt.err){const bad=this.ph==='call'?this.dishes.filter(o=>o.id!==this.call.fix):this.dishes.filter(o=>!this.fits(q,o.id));if(bad.length)d=pick(bad);}
  const x=this.slotX(this.dishes.indexOf(d)),y=this.trayY+32,gx=this.seatX(this.guests.indexOf(q));f.x=x;f.y=y+8;f.go([[x,y,0.12],[gx,this.T+16,0.22]],null,rt.turn.demo?380:540);};

 /* ---------- the picture ---------- */
 g.countPic=(c,x,y)=>{S.cover(c,DISH('noodles'),x-3,y,24,19);};
 g.dish=function(c,d,x,y,z,a){const im=pic(DISH(d.id));if(!im)return;z=z||this.z;c.imageSmoothingEnabled=false;if(a!=null)c.globalAlpha=a;c.drawImage(im,Math.round(x-38*z),Math.round(y-60*z),76*z,60*z);c.globalAlpha=1;};
 g.fig=function(c,f,x,y,k,cut){const im=pic(FIG(f));if(!im)return;const w=im.naturalWidth*k,h=(cut||260);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,0,0,im.naturalWidth,h,Math.round(x-w/2),Math.round(y),w,h*k);c.imageSmoothingEnabled=false;};
 g.slip=function(c,q,x){const ls=[];if(q.any)ls.push('eats anything');if(q.no&&!(q.got&&q.like))ls.push(q.me?"don't like":"doesn't like",FOOD[q.no]);if(q.like)ls.push((q.me?'like ':'likes ')+FOOD[q.like]);if(q.me)ls[0]='I '+ls[0];if(q.me&&ls.length>2)ls[2]='I '+ls[2];
  const w=Math.max(...ls.map(s=>textW(c,s,14)))+14,h=7+ls.length*14.5,y=q.got?this.T+40:this.T+36-h,on=this.glow>0&&this.ansQ===q;panel(c,Math.round(x-w/2),Math.round(y),w,h,on?'#ffe08a':'#fff8e6',{foot:on?'#d99a1c':'#e3cfa6'});ls.forEach((s,i)=>text(c,s,x,y+9+i*14.5,14,INK,'center'));};
 g.draw=function(c,t){const rt=this.rt,T=this.T,k=this.k,turn=rt.turn,v=rt.vw,W=640+v.l+v.r;S.back(this,c,ROOM,{y:0,low:40});const ans=this.glow>0&&this.live()?this.answer():null;this.ansQ=ans&&ans[0];
  /* Madam Sun, by the stairs */
  const sk=k*0.84,sy=T-(this.T>200?250:225)*sk,sunOn=this.sun&&!(this.sun.late>0);this.fig(c,'sun',588,sy-(sunOn?Math.round(Math.abs(Math.sin(t*9))*2):0),sk,270);
  /* the guests, walking in from the left and out to the right */
  const off=this.ph==='in'?-this.walk*this.walk*700:this.ph==='out'?this.walk*this.walk*700:0,g_=this.guests;
  g_.forEach((q,i)=>{const x=this.seatX(i)+off,step_=off?Math.abs(Math.sin((x)/16))*5:0,sh=q.shake>0?Math.sin(q.shake*40)*4:0;q.x=x;q.y=T-232*k+(TOP[q.f]?-10*k:0);this.fig(c,q.f,x+sh,q.y-L.hopY(q.hop)-step_,k);});
  /* the table */
  const tb=pic(TABLE);if(tb)c.drawImage(tb,-130,T);if(v.l>120&&tb)c.drawImage(tb,-130-900,T);
  g_.forEach((q,i)=>{const x=this.seatX(i)+off;if(Math.abs(off)>300)return;const hot=(this.held&&this.held.far>10&&this.guestAt(this.held.x,this.held.y-(rt.isAuto()?0:S.holdY()))===q&&(!q.got||this.ph==='call'))||this.sel&&!q.got,lit=q.lit>0&&!q.got||this.ansQ===q||this.ph==='call'&&this.call.q===q;
   if(!q.got||this.ph==='call'&&this.call.q===q&&!q.fix){const mw=40*(this.z>1?1.25:1);c.fillStyle='#5a3218';c.beginPath();c.ellipse(x,T+25,mw,11,0,0,7);c.fill();c.fillStyle=hot?'#ffe08a':lit?(Math.sin(t*8)>0?'#ffd45a':'#f0b63c'):'#a9713e';c.beginPath();c.ellipse(x,T+24.5,mw-2,9.5,0,0,7);c.fill();}
   if(q.got)this.dish(c,q.got,q.fix?x-22:x,T+36+(this.z>1?6:0),this.z>1?1.25:1);if(q.fix)this.dish(c,q.fix,x+26,T+40+(this.z>1?6:0),this.z>1?1.25:1);
   /* how patient: the face by their shoulder */
   if(turn&&!turn.demo&&this.ph!=='in'&&q.said){const p=q.mood!=null&&(q.got||q.shake>0)?q.mood:S.left(rt);if(p!=null)P.face(c,Math.round(x+k*74),Math.round(T-20),p,1.15);}
   /* a wrong plate in front of them stands where the note is: the note comes back when the plate goes */const over=this.name&&this.dishes.some((d,j)=>d.dy<-30&&Math.abs(this.slotX(j)+d.dx-x)<60);const keep=!over&&rt.written(turn)&&(this.level===1||turn&&(turn.demo||turn.hint)||rt.dir.slow);if(!q.got&&q.said&&this.ph!=='call'&&(keep||!over&&q.show>0&&(rt.written(turn)||q.show>4))||(this.ph==='eat'&&q.show>4))this.slip(c,q,x);});
  /* her tray */
  const tr=pic(TRAY),z=this.z,ty=this.trayY;if(tr){const cap=30,w=Math.min(612,612);if(z===1)c.drawImage(tr,14,ty);else{const mid=612-2*cap*z;c.drawImage(tr,0,0,cap,70,14,ty,cap*z,70*z);c.drawImage(tr,cap,0,mid/z,70,14+cap*z,ty,mid,70*z);c.drawImage(tr,612-cap,0,cap,70,14+w-cap*z,ty,cap*z,70*z);}}
  const h=this.held;
  c.save();c.beginPath();c.rect(-v.l,0,W,v.H);c.clip();
  this.dishes.forEach((d,i)=>{if(h&&h.d===d&&h.far>4)return;const x=this.slotX(i)+d.dx,y=ty+60*z+d.dy-(this.sel===d?6:0);if(ans&&ans[1]===d||this.sel===d){c.globalAlpha=0.5+0.3*Math.sin(t*8);c.fillStyle='#fff3a0';c.beginPath();c.ellipse(x,ty+36*z,44*z,24*z,0,0,7);c.fill();c.globalAlpha=1;}
   c.globalAlpha=0.3;c.fillStyle='#3a1a08';c.beginPath();c.ellipse(x+2,ty+56*z,28*z,5*z,0,0,7);if(d.dy>-20)c.fill();c.globalAlpha=1;this.dish(c,d,x,y);});c.restore();
  if(this.name)P.plate(c,this.name.s,this.name.x,T+37,{fill:'#ffe1da',foot:'#e2a08f'});
  /* what they say: over the head of who says it */
  const ln=this.line;if(this.ph==='in')P.say(c,ASK,320,ty+4,{on:rt.speaking>0,t:rt.t});
  else if(ln&&ln.who&&!(this.ph==='talk'&&!ln.t&&this.talked()&&!rt.written(turn)&&false)){const i=g_.indexOf(ln.who);if(i>=0&&this.ph!=='out')S.bubble(c,rt,{x:this.seatX(i),y:Math.max(71+this.top,ln.who.y+3),text:ln.s,shown:!ln.hide||this.ph==='eat'||!!(turn&&turn.hint),p:this.ph==='eat'||turn&&turn.demo?null:S.left(rt),min:6,max:634});}
  if(sunOn)S.bubble(c,rt,{x:588,y:Math.max(71+this.top,sy+2)+(ln&&this.ph!=='out'&&ln.who&&this.seatX(g_.indexOf(ln.who))>330?0:0),text:this.sun.s,shown:true,min:300,max:636});
  if(h&&h.far>4){const up=rt.isAuto()?0:S.holdY();c.globalAlpha=0.25;c.fillStyle='#1a0c05';c.beginPath();c.ellipse(h.x+4,h.y-up+34*z,28*z,6*z,0,0,7);c.fill();c.globalAlpha=1;this.dish(c,h.d,h.x,h.y-up+26*z);}
  this.fin.draw(c);};
 /* every line this game can say, for the voice list (game/tools/minigame-lines.js) */
 g.allLines=function(){const out=[],ids=Object.keys(FOOD);for(const v of ['bjm1','bjw1']){for(const id of ids)for(const y of [true,false]){if(MINE(id))out.push([v,like('I',id,y)]);out.push([v,like('He',id,y)]);if(HERS(id))out.push([v,like('She',id,y)]);}
   const w=new Set([ANY,ME,THANKS]);PARTY.forEach(p=>{if(p.v===v)p.with.forEach(q=>w.add(q[1]));});w.forEach(s=>out.push([v,s]));}
  for(const f in VOICE)for(const k in CALL)out.push([VOICE[f],CALL[k][0]]);out.push(['nar',ASK]);for(const k in SUN)out.push(['fong',SUN[k]]);return out;};
 return g;
});
})();
