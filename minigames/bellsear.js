/* EnglishTown mini-game: Bells by Ear (October, the bell court of the palace, with Master Tong; her paid job from day 16).
   A red and black frame full of bronze bells, the biggest on the left. Master Tong calls the next bell, never by number: "The
   biggest one." "Now a smaller one." "Lower than that, but not the lowest." "The same one, but louder: hit it harder!" Every call
   is about the last bell that rang, so she has to remember it. She swings the mallet by touching a bell: a tap is quiet, a hold
   (or a quick swipe) swings it wider and is loud. A right bell rings and swings, a wrong one clanks and he says what she hit.
   The right calls make a tune: twelve bronze marks on the beam. It plays back at the end; from level 2 she plays all of it again
   from memory, one half at a time.
   Levels: 1 five bells, written; 2 seven bells, written in the first half, and the tune again; 3 eight bells, only heard, and two
   pairs that look the same: ring both, then "Which one is higher?" (or "They are the same.").
   It works without sound: a ringing bell has a gold note under its mouth, and a low bell's note hangs lower than a high one's; a loud
   bell sends its rings further; a clank is short red sparks.
   Pictures: item-bellsear-* (tools/draft/ying/bellsear.py). Needs minigames.js, parts.js, stage.js. Offline.
   Parts of this file: words, the calls, a round, a question, her mallet, the tune, the clockwork, drawing. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,INK,GOLD,TEAL,RED}=P;
const A='assets/october/',C='assets/characters/',I=n=>A+'item-bellsear-'+n+'.png',BG=A+'scene-bells.png',TONG='tong',HER='nar';

/* ---------- the bells: [x, width, height] in the sheet, the ringing ones ROW lower; notes of a five-note scale, low to high ---------- */
const CUT=[[0,86,126],[88,77,112],[167,68,100],[237,62,89],[301,54,79],[357,48,71],[407,44,63],[453,39,56],[494,34,50]],ROW=127;
const NOTE=[196,220,262,294,330,392,440,524,588];
const SET=[null,[0,2,4,6,8],[0,1,2,3,4,6,8],[1,3,3,4,6,6,7,8]];
/* where the marks are on the beam, and how the tune goes (beats) */
const MARK=i=>266+(i-5.5)*38,BEAT=[1,0.5,0.5,1,1,1.6,1,0.5,0.5,1,1,2];

/* ---------- what he says. a call: w the word it tests, s the ways to say it ---------- */
const CALL={
 big:{w:'big',s:['The biggest one, please.','Now the biggest one.']},small:{w:'small',s:['The smallest one, please.','Now the smallest one.']},
 lowest:{w:'low',s:['The lowest one of all.']},highest:{w:'high',s:['The highest one of all.']},
 bigger:{w:'big',s:['Now a bigger one.']},smaller:{w:'small',s:['Now a smaller one.']},
 higher:{w:'high',s:['Now a higher one.','Higher than that, please.']},lower:{w:'low',s:['Now a lower one.','Lower than that, please.']},
 bitHigher:{w:'high',s:['Just a little higher.']},bitLower:{w:'low',s:['Just a little lower.']},
 muchHigher:{w:'high',s:['Much higher than that!']},muchLower:{w:'low',s:['Much lower than that!']},
 highNot:{w:'high',s:['Higher than that, but not the highest.']},lowNot:{w:'low',s:['Lower than that, but not the lowest.']},
 nextBig:{w:'next',s:['The one next to the biggest.']},nextSmall:{w:'next',s:['The one next to the smallest.']},
 same:{w:'same',s:['The same one again.','I like that one. The same again.']},
 loud:{w:'loud',s:['The same one, but louder. Hit it harder!']},quiet:{w:'quiet',s:['The same one, but very quietly. The king is asleep.']},notAs:{w:'as',s:['The same one again, but not as loud.']},
 twins:{w:'same',s:['These two look the same. Ring them both.']}};
const FLIP={big:'small',small:'big',bigger:'smaller',smaller:'bigger',higher:'lower',lower:'higher',bitHigher:'bitLower',bitLower:'bitHigher',muchHigher:'muchLower',muchLower:'muchHigher',highNot:'lowNot',lowNot:'highNot',nextBig:'nextSmall',nextSmall:'nextBig',highest:'lowest',lowest:'highest'};
const ASK={hi:'Which one is higher?',lo:'Which one is lower?'},SAME='They are the same.';
const SAY={bigger:'No. That one is bigger.',smaller:'No. That one is smaller.',higher:'No. That one is too high.',lower:'No. That one is too low.',same:"That's the same one again.",highest:"That's the highest one.",lowest:"That's the lowest one.",
 soft:'Not loud enough. Hit it harder!',hard:'Too loud! Hit it gently.',twHi:'No. This one is higher.',twLo:'No. This one is lower.',twSame:'Listen again. They are the same.',twDiff:'The same? Listen again.',late:'Too slow! It was this one.',
 good:['Good.','Yes!','Ha, good ears.'],tune:"That's a tune! Listen.",you:'Now you play it.',more:'Good. Now the second half.',no:'No, not that one.',never:'Never mind. Listen again.',
 why:'You see? The bigger bell is lower.',end:'Good ears! The king will be happy.'};
const PLAN=[null,['big','smaller','same','small','bigger','nextBig','loud','higher','lower','quiet','nextSmall','same'],
 ['small','lower','same','lowNot','loud','notAs','nextBig','muchHigher','same','bitLower','higher','quiet'],
 ['lowest','bitHigher','same','twins','lowNot','loud','notAs','muchHigher','twins','highNot','quiet','nextBig']];
const LOUD=0.62,SOFT=0.4;

MiniGames.titles.bellsear='Bells by Ear';
MiniGames.register('bellsear',function(){
 const g={view:{minH:288},cfg:{warm:0,rush:12},rulebook:true,controls:'tap',clock:[0,14,12,11],minWords:3,maxWords:9,title:'BELLS BY EAR',capX:375,outro:true,voice:TONG,
  card:{host:'Master Tong',face:C+'face-ying-tong.png',goal:'Listen to Master Tong. Ring the right bell.'}};

 /* ================= a round: twelve calls, then the tune again ================= */
 g.makeWords=function(list,ctx,opts){const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.plan=PLAN[lv].slice();if(lv>1&&Math.random()<0.5)this.plan=this.plan.map(k=>FLIP[k]||k);
  const ids=[];this.plan.forEach(k=>{if(ids.indexOf(CALL[k].w)<0)ids.push(CALL[k].w);});
  return ids.map(id=>{const w=Object.assign({},S.word(id)||{id,t:id});w.isNew=/^(loud|high|low|as)$/.test(id);if(w.pic!==true)w.draw=S.hearIcon;return w;});};
 g.init=function(rt){this.rt=rt;this.fin=new S.Finger(this);const d=rt.dir,demo=d.q.some(x=>x.demo),W=id=>rt.words.find(w=>w.id===id)||rt.words[0],k0=this.plan[0];
  d.q=(demo?[{word:W(CALL[k0].w),phase:'show',text:true,demo:true}]:[]).concat(this.plan.map((k,i)=>({word:W(CALL[k].w),phase:this.level===1&&i===11?'finale':'rush',special:this.level===1&&i===11})));
  if(this.level>1)d.q.push({word:W('same'),phase:'finale',special:true,tune:true});d.finale=true;this.left=this.plan.slice();
  S.preload([BG,I('bells'),I('beam'),I('post'),I('foot'),I('hook'),I('arm-1'),I('arm-2'),I('arm-3'),A+'item-cord.png',C+'figure-ying-tong.png']);
  const set=SET[this.level],twist=Math.random()<0.5;let same=0;
  this.bells=set.map((s,i)=>({i,s,p:i,a:0,v:0,lit:0,ring:0,pow:0,clank:0,wave:0}));
  /* the pairs: the same size; one pair rings the same note, in the other one is higher, and it is not always the one on the right */
  this.pairs=[];set.forEach((s,i)=>{if(set[i+1]===s)this.pairs.push([i,i+1]);});this.pairs=shuffle(this.pairs);this.pairs.forEach((q,n)=>{const [a,b]=q;if((n===0)===twist){this.bells[b].p=a;same++;}else if(Math.random()<0.5){this.bells[a].p=b;this.bells[b].p=a;}});
  this.ph='gap';this.w=0.2;this.then=null;this.last=null;this.lastPow=0;this.tune=[];this.q=null;this.talk=null;this.hit=null;this.held=null;this.arm={x:300,y:400,k:0,m:1};this.act=0;this.nod=0;this.flies=[];this.play=null;this.re=null;this.over=0;this.beat=0;this.tip=0;this.onView(rt.vw);};
 g.begin=function(){this.wait(0.2,()=>this.turnOn());};
 g.onView=function(v){const H=Math.round(v.H-v.bot),x=H-290;this.fl=H;this.by=Math.round(75+v.top+Math.max(0,x)*0.42);this.foot=Math.round(this.by+186+Math.max(0,x)*0.16);this.bx=4;this.ty=this.foot+Math.min(20,Math.round(12+x*0.06));this.th=Math.min(H>400?250:222,this.ty-73-v.top);
  const n=this.bells;if(!n)return;const W=n.map(b=>CUT[b.s][1]),sum=W.reduce((a,b)=>a+b,0),gap=(474-sum)/(n.length+1);let q=33+gap;n.forEach((b,i)=>{b.w=W[i];b.h=CUT[b.s][2];b.x=Math.round(q+b.w/2);b.y=this.by+38;q+=b.w+gap;});
  this.same={x:216,y:H-50-(H>400?30:0),w:200,h:44};if(this.fin)this.fin.stop();this.held=null;};
 g.home=function(){return {x:this.q&&this.q.tw&&this.ph==='ask'?120:290,y:this.fl-(this.fl>400?120:34)};};

 /* ================= a question ================= */
 g.wait=function(w,then){this.ph='wait';this.w=w;this.then=then;};
 g.say=function(s,o){this.talk=Object.assign({s},o||{});this.nod=0.3;S.speak(this.rt,(o&&o.first?[[TONG,o.first]]:[]).concat([[TONG,s]]),this.rt.dir.slow);};
 g.live=function(){const rt=this.rt,t=rt.turn;return /^(ask|pair|again)$/.test(this.ph)&&!!t&&!t.done&&!(rt.lockT>0)&&!rt.ending&&!this.hit;};
 g.turnOn=function(){const rt=this.rt,dq=rt.dir.q;if(dq.length>1&&dq[0].phase==='finale')dq.push(dq.shift());const t=rt.nextTurn();if(!t){this.listen();return;}
  if(t.tune){S.moreTime(t,3.6);this.again();return;}
  let k;if(t.demo)k=this.left[0];else if(t.phase==='again'){/* a call she missed comes back, in the place of a later one */k=(this.missed||[]).pop()||'higher';const j=dq.findIndex(x=>x.phase==='rush'||(x.phase==='finale'&&!x.tune));if(j>=0&&dq[j].phase==='rush'){dq.splice(j,1);this.left.shift();}}else k=this.left.shift()||'higher';
  this.start(k,t);};
 /* the bells a call means. Rank 0 is the biggest and the lowest */
 g.fits=function(k){const B=this.bells,n=B.length,l=this.last,at=f=>B.filter(f).map(b=>b.i),lo=Math.min(...B.map(b=>b.p)),hi=Math.max(...B.map(b=>b.p));
  if(k==='big'||k==='lowest')return [0];if(k==='small'||k==='highest')return [n-1];if(k==='nextBig')return [1];if(k==='nextSmall')return [n-2];if(!l)return [];
  if(/^(same|loud|quiet|notAs)$/.test(k))return at(b=>b===l||(b.p===l.p&&b.s===l.s));
  const d=b=>b.p-l.p;return at(b=>k==='bigger'?b.s<l.s:k==='smaller'?b.s>l.s:k==='higher'?d(b)>0:k==='lower'?d(b)<0:k==='bitHigher'?d(b)>0&&d(b)<=2:k==='bitLower'?d(b)<0&&d(b)>=-2:k==='muchHigher'?d(b)>=3:k==='muchLower'?d(b)<=-3:k==='highNot'?d(b)>0&&b.p<hi:k==='lowNot'?d(b)<0&&b.p>lo:false);};
 g.start=function(k,t){let ok=[];
  if(k==='twins'){const pr=this.pairs.shift();if(pr){this.pairs.push(pr);const [a,b]=pr.map(i=>this.bells[i]),up=Math.random()<0.5,eq=a.p===b.p;S.moreTime(t,1.5);this.q={k,tw:pr,eq,up,rung:{},miss:0,s:CALL.twins.s[0],ok:eq?[]:[(a.p>b.p)===up?a.i:b.i]};this.bells.forEach(z=>{z.wave=0;});this.ph='pair';this.act=0;this.say(this.q.s,{ask:1});return;}k='higher';}
  if(k==='notAs'&&!(this.lastPow>=LOUD))k='loud';
  for(const z of[k,FLIP[k],'higher','lower','small','big']){if(!z)continue;ok=this.fits(z);if(ok.length&&!(this.last&&/^(big|small|lowest|highest|next)/.test(z)&&ok[0]===this.last.i)&&(ok.length<this.bells.length-1||/^(big|small)ger$|er$/.test(z))){k=z;break;}}
  this.q={k,ok,miss:0,s:pick(CALL[k].s),pow:k==='loud'?1:k==='quiet'||k==='notAs'?-1:0};this.ph='ask';this.act=0;if(this.q.pow&&this.level<3)this.tip=9;
  this.say(this.q.s,{ask:1,first:this.praise&&this.level<3?pick(SAY.good):null});this.praise=false;};
 /* a bell was hit */
 g.struck=function(i,pow){const rt=this.rt,b=this.bells[i],q=this.q,t=rt.turn;
  if(this.ph==='again'){this.step(i);return;}
  if(!t||t.done||!q)return;const hx=b.x,hy=b.y+b.h*0.7;
  if(this.ph==='pair'){if(q.tw.indexOf(i)<0){this.clank(b);this.say(q.s,{ask:1});return;}this.ring(b,Math.max(0.5,pow));q.rung[i]=1;if(q.tw.every(j=>q.rung[j]))this.wait(0.7,()=>this.askPair());return;}
  if(q.ok.indexOf(i)<0){this.wrong(b,this.what(b));return;}
  if(q.pow>0&&pow<LOUD||q.pow<0&&pow>SOFT){this.ring(b,pow);rt.slip();this.tip=9;const w=q.w=q.pow>0?'loud':'quiet';rt.test(w,false);this.wait(0.35,()=>{this.say(q.pow>0?SAY.soft:SAY.hard,{x:1});this.wait(0.1,()=>{this.ph='ask';this.act=0;});});return;}
  this.ring(b,q.pow>0?1:Math.max(0.35,pow));b.lit=1;this.done(b,pow,hx,hy);};
 g.done=function(b,pow,x,y){const rt=this.rt,q=this.q,t=rt.turn,sp=Math.max(0.85,rt.speed());this.tip=0;this.last=b;this.lastPow=pow;if(!t.demo){this.note(b,pow);if(!t.missed&&!q.w)rt.test(CALL[q.k].w,true);}
  rt.fxRight(x,y);if(t.special)rt.fxHearts(x,y-30);rt.endTurn(t);this.praise=!t.demo&&this.tune.length%4===3;this.talk=null;this.wait(0.75/sp,()=>{if(t.demo)this.last=null;this.turnOn();});};
 /* what she hit, next to what he asked for */
 g.what=function(b){const q=this.q,l=this.last,g0=this.bells[q.ok[0]],hi=Math.max(...this.bells.map(z=>z.p)),lo=Math.min(...this.bells.map(z=>z.p));if(l&&b===l&&!/^(same|loud|quiet|notAs)$/.test(q.k))return SAY.same;
  if(q.k==='highNot'&&b.p===hi)return SAY.highest;if(q.k==='lowNot'&&b.p===lo)return SAY.lowest;
  if(/^(big|small|next)/.test(q.k))return b.s<g0.s?SAY.bigger:b.s>g0.s?SAY.smaller:SAY.no;return b.p>g0.p?SAY.higher:b.p<g0.p?SAY.lower:SAY.no;};
 g.wrong=function(b,line){const rt=this.rt,q=this.q,t=rt.turn;this.clank(b);rt.markMiss();rt.test(CALL[q.k].w,false);if(!q.miss)(this.missed=this.missed||[]).push(q.k);q.miss++;rt.fxWrong(b.x,b.y+b.h*0.6);if(rt.failed){this.over=1;return;}
  this.say(line,{x:1});const back=this.ph;this.wait(0.15,()=>{this.ph=back;this.act=0;this.talk={s:q.said||q.s,ask:1};});};
 /* two that look the same */
 g.askPair=function(){const q=this.q;q.said=q.up?ASK.hi:ASK.lo;this.ph='ask';this.act=0;this.say(q.said,{ask:1});};
 g.saySame=function(){const q=this.q,rt=this.rt,b=this.bells[q.tw[1]];if(!this.live()||!q.tw||this.ph!=='ask')return;if(q.eq){S.speak(rt,[[HER,SAME]]);q.good=1;this.bells[q.tw[0]].lit=1;b.lit=1;this.done(b,0.5,320,this.same.y);}else{const z=this.bells[q.tw[0]];this.wrong(b.p>z.p?b:z,SAY.twDiff);}};
 g.choosePair=function(i){const q=this.q,b=this.bells[i];if(q.ok.indexOf(i)>=0){this.ring(b,0.8);b.lit=1;this.done(b,0.5,b.x,b.y+b.h*0.7);return;}this.wrong(b,q.eq?SAY.twSame:q.up?SAY.twLo:SAY.twHi);};
 g.onTimeUp=function(turn){const rt=this.rt,q=this.q;if(this.fin.busy())this.fin.stop();this.held=null;this.hit=null;this.tip=0;if(rt.failed)this.over=1;
  if(turn.tune){this.re=null;rt.endTurn(turn);if(rt.failed)return;this.say(SAY.never,{x:1});this.wait(0.2,()=>this.playAll(()=>this.finish()));return;}
  if(rt.failed)return;rt.test(CALL[q.k].w,false);const b=this.bells[q.ok.length?pick(q.ok):q.tw[0]];this.say(q.tw&&q.eq?SAME:SAY.late,{x:1});this.wait(0.05,()=>{this.ring(b,0.7);b.lit=1;this.last=b;this.lastPow=0.5;this.note(b,0.5);rt.endTurn(turn);this.wait(0.8,()=>this.turnOn());});};
 g.onHear=function(){if(!this.live())return;const q=this.q;if(this.ph==='again'){this.replayHalf();return;}if(q.tw&&this.ph==='ask'){const [a,b]=q.tw.map(i=>this.bells[i]);this.ring(a,0.6);this.wait(0.9,()=>{this.ring(b,0.6);this.wait(0.8,()=>this.askPair());});return;}this.say(q.said||q.s,{ask:1});};
 g.onHint=function(){const t=this.rt.turn;if(!this.live()||!t||t.hint)return;this.rt.hint();if(this.ph==='again')this.re.help=1;else{this.q.help=1;S.speak(this.rt,[[TONG,this.q.said||this.q.s]],true);}};

 /* ================= the sound of a bell, and what it looks like ================= */
 g.ring=function(b,pow){const f=NOTE[Math.min(8,this.level===3?[0,1,2,3,4,5,6,7][b.p]:SET[this.level][b.p])],v=0.05+0.12*pow,d=2.6-b.p*0.12;Sound.tone(f,d,'sine',v,f*0.998);Sound.tone(f*2.4,d*0.45,'sine',v*0.34,f*2.39);Sound.tone(f*5.1,0.09,'triangle',v*0.22);
  b.ring=1;b.pow=pow;b.wave=1.7;b.clank=0;b.amp=(1.5+pow*6)*(0.7+b.h/250);b.t0=0;for(const z of this.bells)if(z!==b)z.lit=Math.min(z.lit,0.5);};
 g.clank=function(b){Sound.tone(185+b.p*14,0.09,'square',0.05,120);Sound.tone(930,0.04,'sawtooth',0.03,500);Sound.tone(90,0.12,'triangle',0.12,60);b.clank=0.8;b.ring=0;b.wave=0;b.amp=2;b.t0=0;};
 g.note=function(b,pow){if(this.tune.length>=12)return;const i=this.tune.length;this.tune.push({b:b.i,pow:Math.max(0.35,Math.min(0.9,pow))});this.flies.push({i,b,t:0});};

 /* ================= the tune ================= */
 /* the notes from a to b, one after the other */
 g.playFrom=function(a,b,then){this.ph='play';this.play={i:a,to:b,w:0.35,then,at:-1};this.talk=null;};
 g.playAll=function(then){this.playFrom(0,this.tune.length,then);};
 g.listen=function(){if(this.over||this.heard)return;if(this.level>1&&this.rt.dir.total&&this.re){this.finish();return;}this.heard=1;this.say(SAY.tune,{x:1});this.wait(0.15,()=>this.playAll(()=>this.finish()));};
 /* from memory: he plays a half, she plays it again */
 g.again=function(){this.half=0;this.re={i:0,miss:0};this.say(SAY.tune,{x:1});this.wait(0.15,()=>this.replayHalf());};
 g.span=function(){return this.half?[6,this.tune.length]:[0,Math.min(6,this.tune.length)];};
 g.replayHalf=function(){const [a,b]=this.span();this.playFrom(a,b,()=>{this.re={i:a,miss:0};this.say(SAY.you,{x:1});this.wait(0,()=>{this.ph='again';this.act=0;});});};
 g.step=function(i){const re=this.re,rt=this.rt,b=this.bells[i],n=this.tune[re.i],w=this.bells[n.b];
  if(b!==w&&!(b.p===w.p&&b.s===w.s)){this.clank(b);re.miss++;re.shake=0.4;rt.slip();rt.fxWrong(b.x,b.y+b.h*0.6);rt.lockT=0.35;if(re.miss===1)this.say(SAY.no,{x:1});return;}
  this.ring(b,n.pow);b.lit=1;re.i++;re.miss=0;re.help=0;const e=this.span()[1];if(re.i<e)return;
  if(!this.half&&this.tune.length>6){this.half=1;Sound.right(3);this.say(SAY.more,{x:1});this.wait(0.3,()=>this.replayHalf());return;}
  const t=rt.turn;if(!t.missed)rt.test('same',true);rt.fxRight(b.x,b.y);rt.fxHearts(320,this.by+60);rt.endTurn(t);this.wait(0.8,()=>this.finish());};
 g.finish=function(){if(this.over)return;this.over=1;this.say(SAY.why,{x:1});this.wait(0.3,()=>{this.say(SAY.end,{x:1});this.bells.forEach((b,i)=>{b.lit=1;});this.wait(0.9,()=>this.rt.endRound());});};

 /* ================= her mallet ================= */
 g.bellAt=function(x,y){if(y<this.by+24||y>this.foot+6)return null;let r=null,bd=1e9;for(const b of this.bells){const d=Math.abs(b.x-x)-b.w/2;if(d<bd){bd=d;r=b;}}return bd<14?r:null;};
 g.onDown=function(x,y){if(!this.live())return false;if(this.q&&this.q.tw&&this.ph==='ask'&&P.inBox(this.same,x,y,5)){this.saySame();return true;}const b=this.bellAt(x,y);if(!b)return false;this.held={b,t:0,x,y,far:0};Sound.tone(240,0.05,'triangle',0.03);return true;};
 g.onMove=function(x,y){const h=this.held;if(!h)return;h.far=Math.max(h.far,Math.hypot(x-h.x,y-h.y));if(h.far>46&&h.t<0.35)h.swipe=1;if(!h.swipe){const b=this.bellAt(x,y);if(b&&b!==h.b&&h.far>20){h.b=b;h.x=x;h.y=y;h.far=0;h.t=Math.min(h.t,0.1);}}};
 g.power=function(h){return h.swipe?0.95:Math.min(1,0.12+h.t/0.62);};
 g.onUp=function(x,y,cancel){const h=this.held;this.held=null;if(!h||cancel||!this.live())return;this.swing(h.b.i,this.power(h));};
 g.swing=function(i,pow){this.hit={i,pow,t:0};};
 g.targets=function(){if(!this.live())return [];const o=this.bells.filter(b=>!(this.q&&this.q.tw&&this.ph!=='again')||this.q.tw.indexOf(b.i)>=0).map(b=>{const w=Math.max(38,b.w);return {id:'b'+b.i,x:b.x-w/2,y:b.y-4,w,h:b.h+8};});if(this.ph==='ask'&&this.q.tw)o.push(Object.assign({id:'same'},this.same));return o;};
 g.pick=function(id){if(!this.live())return;if(id==='same'){this.saySame();return;}const i=+id.slice(1),q=this.q;this.swing(i,this.ph==='ask'&&q.pow&&q.ok.indexOf(i)>=0?(q.pow>0?0.9:0.2):0.5);};

 /* ================= time ================= */
 g.update=function(dt){const rt=this.rt,sp=Math.max(0.85,rt.speed()),h=this.held;this.beat+=dt*sp*1.5;if(this.nod>0)this.nod-=dt;if(this.tip>0)this.tip-=dt;if(h)h.t+=dt;if(this.re&&this.re.shake>0)this.re.shake-=dt;
  for(const b of this.bells){if(b.t0!=null)b.t0+=dt;if(b.amp>0)b.amp*=Math.pow(0.42,dt);if(b.ring>0)b.ring=Math.max(0,b.ring-dt*0.75);if(b.clank>0)b.clank-=dt;if(b.wave>0&&!(this.q&&this.q.tw&&this.q.tw.indexOf(b.i)>=0&&/pair|ask|wait/.test(this.ph)))b.wave-=dt;if(b.lit>0)b.lit=Math.max(0,b.lit-dt*0.9);}
  for(const f of this.flies)f.t+=dt*2.6;this.flies=this.flies.filter(f=>f.t<1);
  const s=this.hit;if(s){const was=s.t;s.t+=dt;if(was<0.1&&s.t>=0.1&&!s.done){s.done=1;this.hit=null;this.after={i:s.i,t:0.16};if(this.ph==='ask'&&this.q.tw)this.choosePair(s.i);else this.struck(s.i,s.pow);}}
  if(this.after&&(this.after.t-=dt)<=0)this.after=null;
  /* where her arm is */
  const a=this.arm,on=this.held?this.held.b:this.hit?this.bells[this.hit.i]:this.after?this.bells[this.after.i]:null;let to=this.home(),v=0.0009,k=0;
  if(on){const m=on.x<300?1:-1,pw=this.held?this.power(this.held):0,hx=on.x+m*4,hy=on.y+on.h*0.8;if(this.held){to={x:hx+m*(14+pw*20),y:hy+18+pw*22};k=1-pw;v=0.00002;}else{to={x:hx,y:hy};k=2;v=1e-14;}a.m=m;}
  const e=1-Math.pow(v,dt);a.x+=(to.x-a.x)*e;a.y+=(to.y-a.y)*e;a.k=on&&!this.held?2:this.held?(k>0.5?1:0):1;
  if(this.ph==='gap'){this.w-=dt;}
  else if(this.ph==='wait'){if(!(rt.talkT>0.02)){this.w-=dt;if(this.w<=0&&!this.over||this.w<=0&&this.over&&!rt.failed){const f=this.then;this.then=null;this.ph='idle';if(f)f();}}}
  else if(this.ph==='play'){const p=this.play;if(rt.turn&&!rt.turn.done&&!(rt.talkT>0.1))rt.talkT=0.1;p.w-=dt;if(p.w<=0){if(p.i>=p.to){const f=p.then;this.play=null;this.ph='idle';rt.talkT=0;f();}else{const n=this.tune[p.i],b=this.bells[n.b];p.at=p.i;this.ring(b,n.pow);b.lit=1;p.w=BEAT[p.i%12]*0.42/Math.min(1.35,sp);p.i++;if(p.i>=p.to)p.w=0.9;}}}
  this.auto(dt);this.fin.step(dt);};
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.talkT>0||this.held)return;this.act+=dt;const demo=rt.turn.demo,fast=this.ph==='again';if(this.act<(demo?0.5:fast?0.12:0.3))return;this.act=0;
  const bad=!!(rt.auto&&rt.err&&!demo&&Math.random()<rt.err),q=this.q;let i,hold=0.16;
  if(fast){i=this.tune[this.re.i].b;if(bad)i=(i+1)%this.bells.length;hold=0.05;}
  else if(this.ph==='pair')i=q.tw.find(j=>!q.rung[j]);
  else if(q.tw&&(q.eq!==bad)){const b=this.same;f.x=b.x+b.w/2+30;f.y=b.y+60;f.go([[b.x+b.w/2,b.y+b.h/2,0.08]],null,520);return;}
  else{i=q.ok.length?pick(q.ok):q.tw[0];if(q.pow)hold=q.pow>0?0.6:0.04;if(bad){const w=this.bells.filter(b=>q.ok.indexOf(b.i)<0&&(!q.tw||q.tw.indexOf(b.i)>=0));if(w.length)i=pick(w).i;}}
  const b=this.bells[i];f.x=this.arm.x;f.y=Math.min(this.arm.y,this.fl-20);f.go([[b.x+2,b.y+b.h*0.66,hold+0.02]],null,demo?420:900);};

 /* ================= drawing ================= */
 const img=(c,n,x,y)=>{const im=pic(n);if(im)c.drawImage(im,Math.round(x),Math.round(y));};
 g.countPic=(c,x,y)=>{const im=pic(I('bells'));if(!im)return;const q=CUT[8];c.imageSmoothingEnabled=true;c.drawImage(im,q[0],ROW,q[1],q[2],x+2,y-1,15,22);c.imageSmoothingEnabled=false;};
 /* hanging things swing in steps of whole pixels, row by row, so they stay crisp */
 const sway=(c,im,sx,sy,w,h,x,y,a)=>{x=Math.round(x);y=Math.round(y);let r0=0,o0=0;for(let r=0;r<h+2;r+=2){const o=Math.round(a*r/h);if(o!==o0||r>=h){const e=Math.min(h,r);if(e>r0)c.drawImage(im,sx,sy+r0,w,e-r0,x+o0,y+r0,w,e-r0);r0=e;o0=o;}}};
 g.angle=b=>b.amp>0.4&&b.t0!=null?b.amp*Math.sin(b.t0*(5+b.p*0.5)):0;
 g.frame=function(c,t){const x=this.bx,y=this.by,f=this.foot,po=pic(I('post'));
  for(const px of[x+7,x+507]){c.globalAlpha=0.3;c.fillStyle='#1a0c05';c.beginPath();c.ellipse(px+14,f+3,44,8,0,0,7);c.fill();c.globalAlpha=1;if(po){const y0=y+26,h=f-20-y0;c.drawImage(po,0,0,18,60,px,y0,18,60);for(let z=60;z<h-34;z+=80){const n=Math.min(80,h-34-z);c.drawImage(po,0,64,18,n,px,y0+z,18,n);}c.drawImage(po,0,158,18,34,px,y0+h-34,18,34);}img(c,I('foot'),px-25,f-26);}
  img(c,I('beam'),x,y);};
 g.marks=function(c,t){const n=this.tune.length,x=this.bx,y=this.by+15.5,re=this.ph==='again'||(this.re&&this.half!=null&&!this.over)?this.re:null,blind=this.level===3&&!!re;
  for(let i=0;i<n;i++){if(this.flies.some(f=>f.i===i))continue;const z=this.bells[this.tune[i].b],on=this.play&&this.play.at===i||re&&this.ph==='again'&&i<re.i&&i>=this.span()[0],now=re&&this.ph==='again'&&i===re.i,sh=now&&re.shake>0?Math.sin(re.shake*50)*2:0;
   this.disc(c,x+MARK(i)+sh,y,blind?4.5:this.size(z),on?2:re&&!on?0:1);if(now){c.strokeStyle='#fff6c8';c.lineWidth=1.5;c.globalAlpha=0.6+0.4*Math.sin(t*7);c.beginPath();c.ellipse(x+MARK(i),y,11,8.6,0,0,7);c.stroke();c.globalAlpha=1;c.lineWidth=1;}}
  for(const f of this.flies){const k=f.t,b=f.b,tx=x+MARK(f.i);this.disc(c,b.x+(tx-b.x)*k,b.y+b.h*0.6+(y-b.y-b.h*0.6)*k-Math.sin(k*3.14)*18,this.size(b),2);}};
 g.size=function(b){return 7.2-4*b.s/8;};
 g.disc=function(c,x,y,r,on){const a=(q,col,dx)=>{c.fillStyle=col;c.beginPath();c.arc(x+(dx||0),y+(dx||0),q,0,7);c.fill();};a(r+1.2,'#120806');a(r,on===0?'#7a4a12':on===2?'#ffe9a0':'#c0861a');a(r*0.68,on===0?'#a86a1a':on===2?'#ffffff':'#f3d673',-r*0.18);};
 /* the rings of sound: far for loud, near for quiet; the wave under it: long for low, short for high */
 g.sound=function(c,b,t){if(b.ring>0){const u=1-b.ring,n=b.pow>LOUD?3:b.pow>SOFT?2:1,cy=b.y+b.h*0.62;for(let i=0;i<n;i++){const r=b.w*0.5+5+i*9+u*(12+b.pow*46);for(const [w,col,a] of[[4.5,INK,0.35],[2.2,'#fff0a8',1]]){c.globalAlpha=Math.max(0,b.ring-i*0.14)*a;c.strokeStyle=col;c.lineWidth=w;for(const m of[0,Math.PI]){c.beginPath();c.arc(b.x,cy,r,m-0.62,m+0.62);c.stroke();}}}c.globalAlpha=1;c.lineWidth=1;}
  if(b.wave>0)this.noteOf(c,b,t);
  if(b.clank>0){const k=1-b.clank/0.8,cy=b.y+b.h*0.62;c.globalAlpha=Math.min(1,b.clank*3);for(const [w,col] of[[5,INK],[2.4,'#ff7a5c']]){c.strokeStyle=col;c.lineWidth=w;for(const m of[-1,1])for(const u of[-14,0,14]){const x=b.x+m*(b.w*0.5+4+k*6),y=cy+u,e=u*0.35;c.beginPath();c.moveTo(x,y);c.lineTo(x+m*5,y+e-3);c.lineTo(x+m*8,y+e+3);c.lineTo(x+m*14,y+e*2);c.stroke();}}c.globalAlpha=1;c.lineWidth=1;}};
 /* what a bell sounds like, without sound: a note under its mouth. The big bells hang low and so do their notes. Of two that look the
    same the lower one's note hangs lower than its neighbour's */
 g.pairOf=function(b){const q=this.q;return q&&q.tw&&q.tw.indexOf(b.i)>=0&&/pair|ask|wait/.test(this.ph)?this.bells[q.tw[q.tw[0]===b.i?1:0]]:null;};
 g.noteOf=function(c,b,t){const o=this.pairOf(b),d=o?Math.sign(o.p-b.p):0,al=Math.min(1,b.wave*3),up=o?0:Math.min(1,(1.7-b.wave)*4),x=Math.round(b.x+(o?0:Math.sin((1.7-b.wave)*4)*2)),y=Math.round(b.y+b.h+15+(o?14+d*11:-8+up*8));c.globalAlpha=al;
  const k=b.pow>LOUD?1.25:1;for(const [e,col] of[[1.6,INK],[0,'#ffd866']]){c.fillStyle=col;c.beginPath();c.ellipse(x-2,y+3,(5+e)*k,(3.8+e)*k,-0.35,0,7);c.fill();R(c,x+2-e*0.6,y-12-e,2+e*1.4,15+e,col);c.beginPath();c.moveTo(x+3-e*0.6,y-12-e);c.lineTo(x+10+e,y-6);c.lineTo(x+9+e,y+e);c.lineTo(x+6,y-4+e);c.lineTo(x+3,y-6+e);c.closePath();c.fill();}c.globalAlpha=1;};
 g.bell=function(c,b,t){const im=pic(I('bells')),q=CUT[b.s],a=this.angle(b),lit=b.lit>0.12||this.held&&this.held.b===b,tw=this.q&&this.q.tw&&/pair|ask|wait/.test(this.ph)&&this.q.tw.indexOf(b.i)>=0&&!(this.rt.turn&&this.rt.turn.done),help=this.wants(b);
  img(c,I('hook'),b.x-7,this.by+27);if(!im)return;const sh=b.clank>0?Math.sin(b.clank*60)*2*b.clank:0;
  if(lit||help){c.globalAlpha=help?0.35+0.25*Math.sin(t*7):b.lit*0.45;c.fillStyle='#ffe9a0';for(const k of[1.12,0.9]){c.beginPath();c.ellipse(b.x+a*0.6,b.y+b.h*0.62,b.w*0.62*k,b.h*0.52*k,0,0,7);c.fill();}c.globalAlpha=1;}
  sway(c,im,q[0],lit?ROW:0,q[1],q[2],b.x-q[1]/2+sh,b.y,a);
  if(tw&&!(this.ph==='ask'&&!this.live()&&this.hit)){const on=this.q.rung[b.i]&&this.ph==='pair',y=b.y+b.h+8+Math.sin(t*6+b.i)*2;if(this.ph==='pair'&&!on){for(let i=0;i<9;i++)R(c,b.x-9+i,y+8-i,18-2*i,1,INK);for(let i=0;i<7;i++)R(c,b.x-7+i,y+7-i,14-2*i,1,GOLD);}}};
 /* which bells glow for help */
 g.wants=function(b){const q=this.q,re=this.re;if(this.ph==='again')return (re.miss>1||re.help)&&this.tune[re.i].b===b.i;if(!q||this.ph!=='ask'&&this.ph!=='wait'||this.rt.turn&&this.rt.turn.done)return false;return (q.help||q.miss>1)&&(q.ok.indexOf(b.i)>=0||q.tw&&q.eq&&q.tw.indexOf(b.i)>=0);};
 g.tong=function(c,t){const im=pic(C+'figure-ying-tong.png'),h=this.th,w=h*185/400,x=589,y=this.ty,b=Math.round(Math.max(0,Math.sin(this.beat*Math.PI))*2),n=this.nod>0?Math.round(Math.sin(this.nod/0.3*Math.PI)*3):0;S.blob(c,x,y-2,w*0.46,0.32);if(im)S.cover(c,im,Math.round(x-w/2),y-h-b+n,w,h);};
 g.armNow=function(c){const a=this.arm,im=pic(I('arm-'+(a.k+1)));if(!im)return;c.save();c.translate(Math.round(a.x),Math.round(a.y));if(a.m<0)c.scale(-1,1);c.drawImage(im,-10,-10);const h=im.naturalHeight,low=this.fl+20-(a.y+h-10);if(low>0)c.drawImage(im,0,h-2,im.naturalWidth,2,-10,h-10,im.naturalWidth,low);c.restore();};
 g.draw=function(c,t){const rt=this.rt,q=this.q,v=rt.vw;S.back(this,c,BG,{y:0,low:40,key:'d',over:z=>{z.globalAlpha=0.2;R(z,-200,0,1200,206,'#2a1a30');z.globalAlpha=1;}});c.imageSmoothingEnabled=false;
  this.frame(c,t);const co=pic(A+'item-cord.png');if(co)for(const [x,s] of[[this.bx+16,1],[this.bx+516,-1]])sway(c,co,0,0,38,67,x-19,this.by+29,Math.sin(this.beat*Math.PI*0.5)*5*s);
  for(const b of this.bells)this.bell(c,b,t);this.marks(c,t);this.tong(c,t);for(const b of this.bells)this.sound(c,b,t);
  this.armNow(c);
  if(this.held){/* how hard: five bronze bars that light up one after the other */const p=this.power(this.held),b=this.held.b,x=Math.max(8,Math.min(486,b.x+(b.x<300?-1:1)*30-18)),y=b.y+b.h+36;panel(c,x-5,y-28,48,36,'#3a2018',{line:INK,lip:'#7a4a2c',foot:'#24130d'});for(let i=0;i<5;i++){const hh=6+i*4,on=p>=i*0.2;R(c,x+i*8,y+2-hh,6,hh,on?(i>2?'#ff8a4a':'#ffd866'):'#5a3a2a');}}
  if(this.tip>0&&/ask|wait/.test(this.ph)&&q&&!q.tw){P.plate(c,'Tap: quiet.  Hold: loud.',q.pow&&this.fl<330?150:270,this.fl-34,{h:27,fill:'#fff4dc'});}
  if(this.ph==='ask'&&q.tw){const b=this.same;c.globalAlpha=0.35+0.3*Math.sin(t*6);step(c,b.x-3,b.y-3,b.w+6,b.h+6,GOLD);c.globalAlpha=1;panel(c,b.x,b.y,b.w,b.h,q.help&&q.eq?'#c9740c':TEAL,{lip:'#8fdcc0',foot:'#1c5c49'});text(c,SAME,b.x+b.w/2,b.y+b.h/2-2,16,'#fff','center');}
  if(this.ph==='again'&&this.re.i===this.span()[0])P.plate(c,'Play the tune!',150,this.fl-34,{h:27,fill:'#fff0a0'});
  const tk=this.talk;if(tk){const shown=tk.x||rt.written()||q&&(q.miss>0||q.help)&&!this.re;S.bubble(c,rt,{x:589,y:this.ty-this.th-2,text:tk.s,shown,p:tk.ask&&(rt.turn&&!rt.turn.done)?S.left(rt):null,max:636});}
  this.fin.draw(c);};

 /* every line this game can say (tools/minigame-lines.js) */
 g.allLines=function(){const out=[],seen={},add=(v,s)=>{if(!seen[v+s]){seen[v+s]=1;out.push([v,s]);}};Object.keys(CALL).forEach(k=>CALL[k].s.forEach(s=>add(TONG,s)));add(TONG,ASK.hi);add(TONG,ASK.lo);Object.keys(SAY).forEach(k=>[].concat(SAY[k]).forEach(s=>add(TONG,s)));add(TONG,SAME);add(HER,SAME);return out;};
 return g;
});
})();
