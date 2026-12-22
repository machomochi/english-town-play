/* EnglishTown mini-game: Card Table (Banyan Square, cards with Mr Wu), and Auntie Fong's family cards on her doorstep.
   Rebuilt 22 December 2026 as a real card game for two, played in turns, like Go Fish.
   His turn: he asks for a card out loud: "Do you have a cat?" If she has it she gives it to him (drag it over, or tap it); if she
   doesn't, she says "No, sorry!". Her turn: she asks him for any card she is holding. If he has the same one she gets it, and two
   the same are a pair on her pile; if not, she takes a card. What he asked for and didn't get, he is still holding: ask him for it
   later and it is hers. Most pairs at the end wins, for fun only.
   Giving the wrong card, or "No, sorry!" with the card in her hand, is the English mistake (a heart, once per question).
   There is always a "no" she could say, so every question has more choices than the cards she holds.
   Levels: 1 five cards, his question is written; 2 six cards, written in the first half; 3 seven cards, voice only, and the cards
   show words. Never like with like.
   Words come from the curriculum by kind (takes), never typed here. Needs minigames.js, parts.js and stage.js first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,wood,plate,INK,GOLD,TEAL}=P;
const FAMILY=/^(mother|father|sister|brother|baby|boy|girl|man|woman|family|friend)$/;
const SKIN={square:{title:'CARD TABLE',voice:'wu',fig:'figure-wu',bg:'bg-pairs',takes:['outdoors','transport','fruit','food','clothes','home'],host:'Mr Wu'},
 fong:{title:'FAMILY CARDS',voice:'fong',fig:'figure-fong',bg:'bg-cats',takes:['people'],host:'Auntie Fong',only:w=>FAMILY.test(w.id)}};
const A='assets/world/',HER='nar';
/* how a card is asked for: "a cat", "an egg", "any bread", "the moon" */
const ONE=/^(sun|moon|sky|sea|wind|rain|grass|kitchen|bathroom|tv)$/,SOME=/^(bread|rice|noodles|sugar|ice|chocolate|soup|butter|cheese|toast|chicken|fish|salt|meat|shoes|socks|pants|glasses|milk|water|tea|coffee|juice)$/;
const ask=w=>'Do you have '+(FAMILY.test(w.id)||ONE.test(w.id)?'the ':SOME.test(w.id)?'any ':/^[aeio]|^umb/.test(w.t)?'an ':'a ')+w.t+'?';
const SAY={yes:'Yes, I do! Here you are.',no:'No, sorry! Take a card.',thanks:'Thank you!',okay:'Oh, okay. Never mind.',look:'Are you sure? Look again.',wrong:'Hmm, not that one.',turn:'Now you ask me!',
 win:'You win! Good game!',lose:'I win! Want to play again?',same:"It's a draw! Good game!",late:"Never mind. It's this one!",lateNo:"Never mind. You don't have it!"};
const CW=62,CH=88;

MiniGames.titles.pairs='Card Table';
MiniGames.register('pairs',function(){
 const g={view:{minH:288},cfg:{warm:2,rush:7},rulebook:true,controls:'tap',clock:[0,20,18,17],minWords:7,maxWords:12,title:'CARD TABLE',capX:428,outro:true};
 g.makeWords=function(list,ctx,opts){const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.cfg={warm:2,rush:[0,7,8,8][lv]};this.size=[0,5,6,7][lv];
  const sk=SKIN[this.skin=ctx&&SKIN[ctx.place]?ctx.place:'square'];this.title=sk.title;this.voice=sk.voice;
  this.card={host:sk.host,goal:'Listen, then give the right card.'};
  /* level 3 cards show the word, so it has to fit on a card */
  return L.takeWords(list,ctx,{takes:sk.takes,n:this.size+4,only:w=>(!sk.only||sk.only(w))&&(lv<3||String(w.t).length<=6)});};
 g.init=function(rt){this.rt=rt;this.sk=SKIN[this.skin];S.preload([A+'card-back.png',A+'card-front.png',A+this.sk.bg+'.png','assets/characters/'+this.sk.fig+'.png'].concat(rt.words.map(w=>S.card(w.id))));
  this.hand=[];this.his=new Set();this.mine=0;this.yours=0;this.noRow=0;this.ph='start';this.w=0.2;this.fly=[];this.fin=new S.Finger(this);this.held=null;this.talk=null;this.act=0;this.nod=0;this.backs=5;this.onView(rt.vw);};
 /* the friend at the top, the table under him, her cards at the bottom */
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),ex=Math.max(0,fl-288);this.top=Math.round(148+ex*0.42);this.hy=Math.round(fl-CH-8-Math.min(30,ex*0.2));
  this.fh=Math.min(340,186+ex*0.75);this.deck={x:16,y:Math.round((this.top+fl)/2-44)};this.pile={x:572,y:this.hy+22};this.hisPile={x:222,y:this.top+1};
  this.noB={x:478,y:this.top+7,w:146,h:40};this.place(true);};
 g.slot=function(i){const n=Math.max(1,this.hand.length),gap=Math.min(CW+8,478/n);return [Math.round(322-gap*(n-1)/2-CW/2+i*gap),this.hy];};
 g.place=function(now){(this.hand||[]).forEach((k,i)=>{const q=this.slot(i);k.tx=q[0];k.ty=q[1];if(now){k.x=q[0];k.y=q[1];}});};
 g.begin=function(){const rt=this.rt,q=rt.dir.q.map(x=>x.word),out=[];const add=w=>{if(w&&out.length<this.size&&!out.some(o=>o.id===w.id))out.push(w);};
  add(q[0]);add(q[1]);add(q[3]);add(q[4]);shuffle(rt.words).forEach(add);shuffle(out).forEach((w,i)=>this.deal(w,i*0.12));this.ph='gap';this.w=0.9;};
 g.has=function(id){return this.hand.find(k=>k.w.id===id);};
 g.deal=function(w,late){if(!w)return;this.hand.push({w,x:this.deck.x,y:this.deck.y,up:0,late:late||0});this.place();Sound.place();};
 /* the card she takes: most of the time one he will ask for in the next few turns, never one she already holds */
 g.draw1=function(){const rt=this.rt,free=rt.words.filter(w=>!this.has(w.id)),q=rt.dir.q.map(x=>x.word),want=[q[1],q[2],q[0]].filter(w=>w&&free.some(f=>f.id===w.id));
  let w=this.noRow>0&&q[0]&&free.some(f=>f.id===q[0].id)?q[0]:want.length&&Math.random()<0.7?want[0]:pick(free);if(w){w=free.find(f=>f.id===w.id);this.deal(w);}};

 /* ---------- his turn ---------- */
 g.hisTurn=function(){const rt=this.rt,t=rt.nextTurn();if(!t){this.finish();return;}
  if(t.demo&&!this.has(t.word.id)){this.hand[0].w=t.word;}
  this.q=t.word;this.noCase=!this.has(t.word.id);this.noRow=this.noCase?this.noRow+1:0;this.line=ask(t.word);this.tries=0;this.show=0;this.ph='his';this.act=0;this.nod=0.3;this.talk=null;
  S.speak(rt,[[this.voice,this.line]],t.slow||rt.dir.slow);};
 g.live=function(){const t=this.rt.turn;return this.ph==='his'&&!!t&&!t.done&&!(this.rt.lockT>0);};
 g.onHear=function(){const rt=this.rt;if(this.ph==='his')S.speak(rt,[[this.voice,this.line]],rt.dir.slow);else if(this.talk)S.speak(rt,[[this.talk.v||this.voice,this.talk.s]]);};
 g.onHint=function(){if(this.ph!=='his')return;this.rt.hint();this.show=2;};
 g.tell=function(k,then,w){const s=SAY[k]||k;this.talk={s};this.nod=0.3;S.speak(this.rt,[[this.voice,s]]);this.ph='wait';this.w=(w||0.9)/Math.max(0.8,this.rt.speed());this.then=then;};
 g.give=function(k){const rt=this.rt,t=rt.turn;if(!this.live())return;
  if(!this.noCase&&k.w.id===this.q.id){this.hand=this.hand.filter(o=>o!==k);this.place();this.fly.push({w:k.w,x:k.x,y:k.y,tx:320-CW/2,ty:this.top-40,t:0,d:0.45,done:()=>{this.yours++;Sound.pop();}});
   rt.fxRight(k.x+CW/2,k.y);if(t.special)rt.fxHearts(k.x+CW/2,k.y-8);rt.endTurn();this.tell('thanks',()=>this.herTurn());return;}
  this.miss(k.x+CW/2,k.y,'wrong',k);};
 g.sayNo=function(){const rt=this.rt,t=rt.turn;if(!this.live())return;const b=this.noB;
  if(this.noCase){this.his.add(this.q.id);rt.fxRight(b.x+b.w/2,b.y);if(t.special)rt.fxHearts(b.x+b.w/2,b.y-8);rt.endTurn();this.tell('okay',()=>this.herTurn());return;}
  this.miss(b.x+b.w/2,b.y,'look');};
 g.miss=function(x,y,s,k){const rt=this.rt;rt.fxWrong(x,y);if(!rt.turn.missed)rt.markMiss();this.tries++;if(this.tries>1)this.show=2;if(k)k.name=1.8;this.talk={s:SAY[s],t:1.6};S.speak(rt,k?[[this.voice,SAY[s]],[HER,k.w.t]]:[[this.voice,SAY[s]]]);};
 g.onTimeUp=function(turn){this.held=null;this.show=this.noCase?0:1.6;if(this.noCase)this.his.add(this.q.id);this.rt.endTurn(turn);this.tell(this.noCase?'lateNo':'late',()=>this.herTurn(),1.7);};

 /* ---------- her turn: no question to get wrong, only which card to ask for ---------- */
 g.herTurn=function(){if(this.rt.noMore){this.finish();return;}this.ph='ask';this.w=12;this.act=0;this.talk={s:SAY.turn,t:3};S.speak(this.rt,[[this.voice,SAY.turn]]);};
 g.askFor=function(k){if(this.ph!=='ask')return;const rt=this.rt,knew=this.his.has(k.w.id),yes=knew||Math.random()<0.6;k.lift=1;this.asked=k;this.talk=null;this.ph='asking';S.speak(rt,[[HER,ask(k.w)]]);Sound.pick();
  this.w=1.1;this.then=()=>{this.tell(yes?'yes':'no',()=>{k.lift=0;this.asked=null;
    if(yes){this.his.delete(k.w.id);this.hand=this.hand.filter(o=>o!==k);this.place();const go=(x,y,late,last)=>this.fly.push({w:k.w,x,y,tx:this.pile.x,ty:this.pile.y,t:-late,d:0.5,done:()=>{if(last){this.mine++;P.bell();rt.fxHearts(this.pile.x+26,this.pile.y-6);}}});
     go(320-CW/2,this.top-20,0,false);go(k.x,k.y,0.15,true);}
    this.next();},knew?1.4:1.1);if(knew)S.toast(this,'Good memory!',1.6);};};
 g.next=function(){while(this.hand.length<this.size)this.draw1();if(this.hand.length===this.size&&!this.fly.length&&this.rt.words.length>this.size+1&&Math.random()<0.99){/* "take a card": the one she holds longest goes under the deck, so the hand keeps changing */
    const old=this.hand.find(k=>k.w.id!==(this.rt.dir.q[0]||{word:{}}).word.id&&!this.his.has(k.w.id));if(old){this.hand=this.hand.filter(o=>o!==old);this.fly.push({w:old.w,x:old.x,y:old.y,tx:this.deck.x,ty:this.deck.y,t:0,d:0.35,back:1});this.draw1();}}
  this.ph='gap';this.w=0.8/Math.max(0.8,this.rt.speed());};
 g.finish=function(){if(this.over)return;this.over=true;const s=this.mine>this.yours?'win':this.mine<this.yours?'lose':'same';this.tell(s,()=>this.rt.endRound(),1.8);};

 /* ---------- her hand ---------- */
 g.cardAt=function(x,y){for(let i=this.hand.length-1;i>=0;i--){const k=this.hand[i];if(x>=k.x-2&&x<=k.x+CW+2&&y>=k.y-12&&y<=k.y+CH+6)return k;}return null;};
 g.onDown=function(x,y){if(!this.live()&&this.ph!=='ask')return false;const b=this.noB;if(this.ph==='his'&&P.inBox(b,x,y,6)){this.sayNo();return true;}
  const k=this.cardAt(x,y);if(!k)return false;this.held={k,x,y,sx:x,sy:y,dx:k.x-x,dy:k.y-y};Sound.pop();return true;};
 g.onMove=function(x,y){const h=this.held;if(h){h.x=x;h.y=y;}};
 g.onUp=function(x,y,cancel){const h=this.held;this.held=null;if(!h)return;h.k.x=x+h.dx;h.k.y=y+h.dy;if(cancel)return;const far=Math.hypot(x-h.sx,y-h.sy);
  if(far<10||y+h.dy<this.hy-26){if(this.ph==='ask')this.askFor(h.k);else this.give(h.k);}};
 g.targets=function(){if(!this.live()&&this.ph!=='ask')return [];const o=this.hand.map((k,i)=>({id:'c'+i,x:k.tx,y:k.ty,w:CW,h:CH}));if(this.ph==='his')o.push(Object.assign({id:'no'},this.noB));return o;};
 g.pick=function(id){if(id==='no'){this.sayNo();return;}const k=this.hand[+id.slice(1)];if(!k)return;if(this.ph==='ask')this.askFor(k);else this.give(k);};

 g.update=function(dt){const rt=this.rt;S.toastStep(this,dt);if(this.nod>0)this.nod-=dt;if(this.show>0&&this.ph!=='his')this.show-=dt;
  if(this.talk&&this.talk.t){this.talk.t-=dt;if(this.talk.t<=0)this.talk=null;}
  for(const k of this.hand){if(k.name>0)k.name-=dt;if(k.late>0){k.late-=dt;continue;}if(this.held&&this.held.k===k)continue;const e=1-Math.pow(0.0004,dt);k.x+=(k.tx-k.x)*e;k.y+=(k.ty-(k.lift?26:0)-k.y)*e;if(Math.abs(k.tx-k.x)<40)k.up=Math.min(1,k.up+dt*6);}
  for(const f of this.fly){f.t+=dt;if(f.t>=f.d){f.gone=true;if(f.done)f.done();}}this.fly=this.fly.filter(f=>!f.gone);
  if(this.ph==='gap'){this.w-=dt;if(this.w<=0&&!this.fly.length)this.hisTurn();}
  else if(this.ph==='wait'||this.ph==='asking'){if(!(rt.talkT>0)){this.w-=dt;if(this.w<=0){const f=this.then;this.then=null;this.talk=null;f&&f();}}}
  else if(this.ph==='ask'){this.w-=dt;if(this.w<=0)this.next();} /* she didn't ask: his turn again */
  this.auto(dt);this.fin.step(dt);};
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(f.busy()||rt.talkT>0||rt.lockT>0||!(this.live()||this.ph==='ask'))return;
  this.act+=dt;if(this.act<(rt.turn.demo?0.7:0.5))return;this.act=0;const card=k=>{const x=k.tx+CW/2,y=k.ty+CH/2;f.x=320;f.y=y+10;f.go([[x,y,0.12],[x+(320-x)*0.4,this.top+14,0.2]],null,rt.turn.demo?380:560);};
  if(this.ph==='ask'){card(this.hand.find(k=>this.his.has(k.w.id))||pick(this.hand));return;}
  const bad=!!(rt.auto&&rt.err&&!rt.turn.demo&&Math.random()<rt.err),k=this.has(this.q.id),b=this.noB;
  if(!!k!==bad){card(bad?pick(this.hand):k);}else if(bad&&k&&Math.random()<0.6)card(pick(this.hand.filter(o=>o!==k)));else f.go([[b.x+b.w/2,b.y+b.h/2,0.15]]);};

 /* ---------- the picture ---------- */
 g.face=function(c,k,x,y,z,up){const w=CW*z,h=CH*z,back=!(up>0.5),sq=Math.max(0.06,Math.abs(1-2*(up==null?1:up)));c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  const im=pic(A+(back?'card-back.png':'card-front.png')),cx=x+w/2;if(im)c.drawImage(im,cx-w*sq/2,y,w*sq,h);else panel(c,cx-w*sq/2,y,w*sq,h,back?'#3d6895':'#fdf8ec',{flat:1});c.imageSmoothingEnabled=false;
  if(back||sq<0.6)return;if(this.level<3){const ci=pic(S.card(k.w.id));if(ci){if(z<1){S.cover(c,ci,cx-24*z,y+h/2-24*z,48*z,48*z);}else c.drawImage(ci,Math.round(cx-24),Math.round(y+h/2-24));}}else text(c,k.w.t,cx,y+h/2,textW(c,k.w.t,16)>CW-16?14:16,INK,'center');};
 g.back=function(c,x,y,z){const im=pic(A+'card-back.png');if(!im)return;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,x,y,CW*z,CH*z);c.imageSmoothingEnabled=false;};
 g.draw=function(c,t){const rt=this.rt,fl=this.fl,T=this.top,turn=rt.turn;S.back(this,c,A+this.sk.bg+'.png',{y:0,low:24});
  /* the friend, sitting behind the table */
  const im=pic('assets/characters/'+this.sk.fig+'.png'),fw=im?this.fh*im.naturalWidth/im.naturalHeight:0;if(im)S.cover(c,im,Math.round(320-fw/2),Math.round(T-this.fh*0.62-L.hopY(this.nod)),fw,this.fh);
  /* the table: a wooden edge and a green cloth */
  const l=-rt.vw.l,W=Math.ceil(rt.vw.W);c.globalAlpha=0.3;R(c,l,T-2,W,8,'#1a0c05');c.globalAlpha=1;R(c,l,T,W,fl-T+rt.vw.bot,INK);R(c,l,T+2,W,3,'#b9763f');R(c,l,T+5,W,9,'#7a4424');R(c,l,T+14,W,2,'#542c16');R(c,l,T+16,W,fl-T,'#2f6b4f');R(c,l,T+16,W,3,'#24543d');
  c.globalAlpha=0.05;for(let y=T+24;y<fl;y+=8)R(c,l,y,W,2,'#ffffff');c.globalAlpha=1;
  /* his cards, held up over the edge of the table */
  for(let i=0;i<this.backs;i++){const a=(i-(this.backs-1)/2);c.save();c.translate(320+a*17,T+30);c.rotate(a*0.13);this.back(c,-19,-54,0.6);c.restore();}
  for(const h of[-52,52]){step(c,320+h-9,T-6,18,14,'#6b3b22');step(c,320+h-7,T-4,14,10,'#eebd98');}
  /* the deck, and the pairs each of them has */
  for(let i=3;i>=0;i--)this.back(c,this.deck.x-i*1.5,this.deck.y-i*1.5,0.86);
  this.count(c,this.hisPile.x,this.hisPile.y,this.yours);this.count(c,this.pile.x,this.pile.y,this.mine);
  /* "No, sorry!" */
  if(this.ph==='his'){const b=this.noB,on=this.fin.down&&P.inBox(b,this.fin.x,this.fin.y);panel(c,b.x,b.y+(on?2:0),b.w,b.h,'#fff4dc',{foot:'#e2a08f'});R(c,b.x+14,b.y+13,14,3,P.RED);c.save();c.translate(b.x+22,b.y+19);c.lineWidth=4;c.strokeStyle=P.RED;c.beginPath();c.moveTo(-6,-6);c.lineTo(6,6);c.moveTo(6,-6);c.lineTo(-6,6);c.stroke();c.restore();R(c,b.x+14,b.y+13,14,3,'#fff4dc');c.strokeStyle=P.RED;c.lineWidth=4;c.beginPath();c.moveTo(b.x+16,b.y+13);c.lineTo(b.x+28,b.y+25);c.moveTo(b.x+28,b.y+13);c.lineTo(b.x+16,b.y+25);c.stroke();c.lineWidth=1;text(c,'No, sorry!',b.x+38,b.y+18.5,17,INK);}
  /* her cards */
  const held=this.held&&this.held.k,can=(this.ph==='his'&&rt.talkT<=0)||this.ph==='ask';
  this.hand.forEach((k,i)=>{if(k===held||k.late>0)return;const bob=this.ph==='ask'&&!rt.isAuto()?Math.round(Math.sin(t*4+i*0.8)*2):0;if(this.show>0&&!this.noCase&&this.q&&k.w.id===this.q.id){c.globalAlpha=0.6+0.4*Math.sin(t*8);step(c,k.x-5,k.y-5,CW+10,CH+10,GOLD);c.globalAlpha=1;}
   this.face(c,k,Math.round(k.x),Math.round(k.y)+bob,1,k.up);if(k.name>0)plate(c,k.w.t,k.x+CW/2,k.y-14);});
  if(held){const h=this.held;c.globalAlpha=0.25;step(c,h.x+h.dx+6,h.y+h.dy+10,CW,CH,'#0a1c12');c.globalAlpha=1;this.face(c,held,h.x+h.dx,h.y+h.dy-6,1,1);}
  for(const f of this.fly){if(f.t<0)continue;const e=Math.min(1,f.t/f.d),x=f.x+(f.tx-f.x)*e,y=f.y+(f.ty-f.y)*e-Math.sin(e*3.14)*18;this.face(c,f,x,y,1-e*0.25,f.back?1-e:1);}
  /* what he says, beside his head; what she says, over the card she asks for */
  const bx=Math.round(320+fw/2+10),by=Math.max(44,T-this.fh*0.62+22);
  if(this.ph==='his'&&!this.talk){S.beside(c,rt,{x:bx,y:by,lines:[{s:this.line}],shown:rt.written(turn),p:S.left(rt)});}
  else if(this.talk)S.beside(c,rt,{x:bx,y:by,lines:[{s:this.talk.s}],shown:true});
  if(this.asked&&this.ph==='asking')P.say(c,ask(this.asked.w),this.asked.x+CW/2,this.asked.y-2,{on:rt.speaking>0,t:rt.t});
  if(this.ph==='his'&&turn&&turn.hint&&this.noCase)S.toastDraw(c,{_tt:1,_ts:"You don't have it."},320,this.hy-30);
  S.toastDraw(c,this,320,this.hy-30);this.fin.draw(c);};
 /* a pile of won pairs with how many */
 g.count=function(c,x,y,n){const z=0.6;if(n){this.back(c,x+4,y+4,z);this.back(c,x,y,z);}else{c.globalAlpha=0.35;c.strokeStyle='#dff0e4';c.setLineDash([4,3]);c.lineWidth=2;c.strokeRect(x+1,y+1,CW*z,CH*z);c.setLineDash([]);c.lineWidth=1;c.globalAlpha=1;}
  panel(c,x+6,y+15,26,24,'#fff4dc');text(c,String(n),x+19,y+26,20,INK,'center','J');};
 /* what the count in the top bar counts: cards */
 g.countPic=(c,x,y)=>{step(c,x+2,y+2,13,18,INK);step(c,x+3,y+3,11,16,'#3d6895');step(c,x+6,y+5,13,18,INK);step(c,x+7,y+6,11,16,'#fdf8ec');R(c,x+11,y+12,4,4,P.RED);};
 /* every line this game can say, for the voice builder (tools/minigame-lines.js) */
 g.allLines=function(D){const out=[];for(const id in SKIN){const k=SKIN[id];Object.keys(SAY).forEach(s=>out.push([k.voice,SAY[s]]));
   Object.values(D||{}).forEach(w=>{if((w.month||1)===1&&k.takes.includes(w.group)&&w.pic!==false&&(!k.only||k.only(w))){out.push([k.voice,ask(w)]);out.push([HER,ask(w)]);}});}return out;};
 return g;
});
})();
