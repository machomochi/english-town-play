/* EnglishTown mini-game: The Stable Round (October, the king's stables in Ying, with Daniel and Old Shen).
   Five chariots leave this morning. Old Shen calls what each one needs: "This is the heaviest chariot today. The strongest horse,
   please." "The white one is too noisy for Lady Fan. I need a quieter one." "The fastest horse. But not the grey one! He's too smart.
   He opens gates." Nobody can see who is the strongest, but Daniel brushes them every day: she taps him, he goes to a horse and
   compares it with another ("This one isn't as strong as the black one."), and she works out the order. Then she leads a horse by
   its rope to the chariot. The right horse goes out through the gate; the wrong one stops there, somebody says what is wrong with
   him, and he walks back (a heart, once per chariot). What Daniel said stays as a knot on a rope above that horse, to hear again.
   The last chariot is the king's own, with two horses, one as strong as the other.
   The horse that worked last sleeps in the straw, so nobody has to think about him. Once a round the grey horse opens his own gate
   and goes for a walk; she leads him back (no penalty).
   Every order can be worked out from what Daniel says, with one right answer only: solve() tries every possible order of the horses
   that fits the hints, and make() doesn't ask a question that solve() can't answer. (Test: MiniGames.stableroundTest(1000).)
   Levels: 1 three horses awake, written; 2 four, written in the first half; 3 four, voice only, and he says it the hard way round.
   Pictures: item-stableround-* (tools/draft/ying/stableround.py). Needs minigames.js, parts.js, stage.js first. Offline.
   Parts of this file: words, the puzzle, a round, Daniel, leading a horse, the chariot, time, drawing. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic,rnd}=L,{R,text,textW,panel,INK,GOLD}=P;
const A='assets/october/',C='assets/characters/',I=n=>A+'item-stableround-'+n+'.png',BG=A+'scene-stables.png',F=n=>C+'figure-ying-'+n+'.png',SHEN='shen',HIM='bf';

/* ================= words ================= */
const HN=['brown','white','grey','black','gold'],GREY=2;
const ER={strong:'stronger',fast:'faster',quiet:'quieter'};
const HINT={gt:(a,x)=>'This one is '+ER[a]+' than the '+HN[x]+' one.',nas:(a,x)=>"This one isn't as "+a+' as the '+HN[x]+' one.',eq:(a,x)=>'This one is as '+a+' as the '+HN[x]+' one.'};
/* the five orders. a: what counts; who stands in the chariot and what they say to a wrong horse and to the right one */
const NOISY=x=>['The '+HN[x]+' one is too noisy for Lady Fan.','I need a quieter one.'];
const ORDER={
 heavy:{a:'strong',w:'strong',say:['This is the heaviest chariot today.','The strongest horse, please.'],car:'chariot-heavy',who:'servant',v:'yingman',bad:"He isn't strong enough!",ok:"He's so strong! Thank you."},
 letter:{a:'fast',w:'than',say:["The king's letter can't wait.",'The fastest horse, please.'],car:'chariot',who:'guard',v:'yingman',bad:"He's too slow!",ok:"He's fast! Thank you."},
 slow:{a:'fast',w:'lazy',say:['Old Bian is scared of fast horses.','The slowest one, please.'],car:'chariot',who:'bian',v:'bian',bad:"Oh no! He's too fast for me!",ok:'Nice and slow. I like him.'},
 fan:{a:'quiet',w:'enough',car:'chariot',who:'fan',v:'ladyfan',bad:"He isn't quiet enough. My ears!",ok:'So quiet! Good boy.'},
 smart:{a:'fast',w:'smart',say:['The fastest horse, please.',"But not the grey one! He's too smart. He opens gates."],car:'chariot',who:'guard',v:'yingman',bad:"He's too slow!",ok:"He's fast! Thank you."},
 pair:{a:'strong',w:'as',say:['Two horses for the king!','They have to be the same, one as strong as the other.'],car:'chariot',who:'king',v:'zhuang',bad:'Hmm. One is stronger than the other!',ok:'One is as strong as the other. Perfect!'}};
const SAY={grey:'Not the grey one! He opens gates!',out:'Not again! He opened his gate!',late:"Too late! I'll do it.",next:'Good. Next one!',end:'Every chariot is out. Good work, you two!'};
const HIS={hi:'Ask me. I brush them every day!',all:"That's all I know. You choose!",again:'Listen again.',one:'Good. Now the other one.',come:'Bring him back, please!',back:'Ha! Thank you.',end:'We did it! We make a good team.'};

/* ================= the puzzle ================= */
/* value: how strong (fast, quiet) each horse is. hints: {k, h (this one), x}. q {type, up (awake), ref} */
const holds=(c,v)=>c.k==='gt'?v[c.h]>v[c.x]:c.k==='nas'?v[c.h]<v[c.x]:v[c.h]===v[c.x];
/* who is right when the horses are like this: a list (two for the pair) */
function answer(q,v){const up=q.up.filter(h=>!(q.type==='smart'&&h===GREY));
 if(q.type==='pair'){const out=[];for(let i=0;i<up.length;i++)for(let j=i+1;j<up.length;j++)if(v[up[i]]===v[up[j]])out.push(up[i]+'+'+up[j]);return out;}
 if(q.type==='fan')return up.filter(h=>v[h]>v[q.ref]);
 const b=(q.type==='slow'?Math.min:Math.max)(...up.map(h=>v[h]));return up.filter(h=>v[h]===b);}
/* the one answer in every order of the horses that fits the hints, or null */
function solve(q,hints){const n=q.up.length,v=[];let left=null;for(let k=0;k<Math.pow(n,n);k++){let z=k;for(const h of q.up){v[h]=z%n;z=Math.floor(z/n);}if(!hints.every(c=>holds(c,v)))continue;const a=answer(q,v);if(q.type==='fan'&&!a.length)continue;
  if(!left)left=a;else if(q.type==='pair')left=left.filter(x=>a.indexOf(x)>=0);else if(left.join()!==a.join())return null;if(q.type==='pair'&&!left.length)return null;}
 return left&&left.length===1?left[0]:null;}
/* a morning's horses: the grey one is the fastest, two are equally strong and not the strongest */
function world(n){const ids=[GREY].concat(shuffle([0,1,3,4]).slice(0,n-1)),v={strong:[],fast:[],quiet:[]},s=n<5?pick([[3,2,2,1],[3,1,1,2]]):pick([[4,3,3,1,2],[4,2,2,3,1],[4,1,1,3,2]]);
 shuffle(ids.slice()).forEach((h,i)=>v.strong[h]=s[i]);shuffle(ids.slice(1)).forEach((h,i)=>v.fast[h]=i+1);v.fast[GREY]=n;shuffle(ids.slice()).forEach((h,i)=>v.quiet[h]=i+1);return {ids:shuffle(ids),v};}
/* the hints for a question: every horse that isn't the answer loses to somebody once */
function make(W,type,sleep,lv){const a=ORDER[type].a,v=W.v[a],hard=lv>1;
 for(let k=0;k<60;k++){const up=W.ids.filter(h=>h!==sleep),q={type,a,up,ref:null,hints:[]},n=up.slice().sort((x,y)=>v[y]-v[x]);if(type==='slow')n.reverse();
  if(type==='smart'&&up.indexOf(GREY)<0)return null;const run=type==='smart'?n.filter(h=>h!==GREY):n;
  const cmp=(x,y)=>{/* two horses, said one way or the other */if(v[x]===v[y])return {k:'eq',h:x,x:y};if(v[x]<v[y])[x,y]=[y,x];return Math.random()<(lv===1?0.3:0.5)?{k:'nas',h:y,x}:{k:'gt',h:x,x:y};};
  if(type==='pair'){const p=[];for(let i=0;i<up.length;i++)for(let j=i+1;j<up.length;j++)if(v[up[i]]===v[up[j]])p.push([up[i],up[j]]);if(p.length!==1)return null;const [x,y]=shuffle(p[0]);for(const h of shuffle(up.filter(h=>h!==x&&h!==y)))q.hints.push(cmp(h,pick([x,y])));q.hints.splice(hard?q.hints.length:Math.min(1,q.hints.length),0,cmp(x,y));}
  else if(type==='fan'){q.ref=n[1];if(v[n[0]]===v[n[1]])return null;for(let i=2;i<n.length;i++)q.hints.push(cmp(n[i],n[hard&&i>2&&Math.random()<0.6?2:1]));q.hints.push(cmp(n[0],n[1]));shuffle(q.hints);}
  else{for(let i=1;i<run.length;i++)q.hints.push(cmp(run[i],run[lv===1?i-1:Math.floor(Math.random()*i)]));if(type==='smart'&&hard)q.hints.push(cmp(GREY,run[0]));if(hard)shuffle(q.hints);}
  const r=solve(q,q.hints);if(r!=null&&r===answer(q,v)[0]){q.ok=type==='pair'?String(r).split('+').map(Number):[r];return q;}}
 return null;}
MiniGames.stableroundTest=n=>{const out={asked:0,none:0,wrong:0,hints:{}};for(let i=0;i<n;i++)for(const lv of[1,2,3]){const W=world(lv===1?4:5);let sl=pick(W.ids);for(const t in ORDER){let q=null;for(const s of[sl].concat(shuffle(W.ids.slice())))if((q=make(W,t,s,lv)))break;if(!q){out.none++;continue;}out.asked++;const a=answer(q,W.v[q.a]);if(a.length!==1||solve(q,q.hints)!==a[0])out.wrong++;const k=lv+':'+q.hints.length;out.hints[k]=(out.hints[k]||0)+1;sl=q.ok[0];}}return out;};

/* ================= pictures ================= */
/* one horse: h which coat, fr 0 standing, 1 to 6 walking, 7 asleep, 8 head down; x the middle, y the hooves */
const FW=140,FH=112;
function horse(c,h,fr,x,y,k,flip,o){o=o||{};S.blob(c,x+(fr===7?4:0),y-1,54*k,0.3);const im=pic(I('horses'));if(!im)return;c.save();c.translate(x,y);if(o.lean)c.rotate(o.lean);c.scale(flip?-k:k,k*(o.breath||1));c.imageSmoothingEnabled=k%1!==0;c.imageSmoothingQuality='high';c.drawImage(im,fr*FW,h*FH,FW,FH,-66,-107,FW,FH);c.imageSmoothingEnabled=false;c.restore();}
/* the chariot: its picture, with the spokes turning */
const CAR={'chariot':{w:135,h:82,cx:32,cy:56,rump:84,seat:43},'chariot-heavy':{w:156,h:83,cx:45,cy:55,rump:109,seat:52}};
function chariot(c,n,x,y,k,turn,over){const im=pic(A+'item-'+n+'.png'),m=CAR[n];if(!im)return;c.save();c.translate(x,y-m.h*k);c.scale(k,k);c.imageSmoothingEnabled=k!==1;c.imageSmoothingQuality='high';
 if(over){/* only the pole, in front of the horse */c.beginPath();c.rect(m.rump-6,0,m.w,m.h);c.clip();}c.drawImage(im,0,0);
 if(!over){c.beginPath();c.arc(m.cx+0.5,m.cy+0.5,18.5,0,7);c.clip();c.translate(m.cx+0.5,m.cy+0.5);c.rotate(turn%(Math.PI*2));c.drawImage(im,m.cx-20,m.cy-20,41,41,-20.5,-20.5,41,41);}c.imageSmoothingEnabled=false;c.restore();}
const wrap=(c,s,w)=>{const out=[];let l='';for(const x of s.split(' ')){const n=l?l+' '+x:x;if(l&&textW(c,n,14)>w){out.push(l);l=x;}else l=n;}out.push(l);return out;};
const even=(c,s,w)=>{let a=wrap(c,s,w);for(let k=w-16;k>60;k-=16){const b=wrap(c,s,k);if(b.length>a.length||b.some(l=>textW(c,l,14)>k))break;a=b;}return a;};

MiniGames.titles.stableround='The Stable Round';
MiniGames.register('stableround',function(){
 const g={view:{minH:288},cfg:{warm:0,rush:5},rulebook:true,controls:'tap',clock:[0,44,44,40],minWords:3,maxWords:8,title:'THE STABLE ROUND',capX:375,outro:true,voice:SHEN,
  card:{host:'Old Shen',face:C+'face-ying-shen.png',goal:'Ask Daniel. Lead the right horse to the chariot.'}};

 /* ================= a round: five chariots ================= */
 g.makeWords=function(list,ctx,opts){this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.plan=['heavy',this.level===1?'letter':pick(['letter','slow']),'fan','smart','pair'];
  return this.plan.map(t=>{const id=ORDER[t].w,w=Object.assign({},S.word(id)||{id,t:id});w.isNew=true;w.type=t;if(w.pic!==true)w.draw=S.hearIcon;return w;});};
 g.init=function(rt){this.rt=rt;this.fin=new S.Finger(this);const d=rt.dir,demo=d.q.some(x=>x.demo),n=rt.words.length;
  d.q=(demo?[{word:rt.words[0],phase:'show',text:true,demo:true}]:[]).concat(rt.words.map((w,i)=>({word:w,phase:i===n-1?'finale':'rush',special:i===n-1})));d.finale=true;
  S.preload([BG,I('horses'),I('post'),I('bar'),I('stick'),A+'item-chariot.png',A+'item-chariot-heavy.png'].concat(['shen','him','servant','guard','bian','fan','king'].map(F)));
  this.W=world(this.level===1?4:5);this.sleep=pick(this.W.ids.filter(h=>h!==GREY));this.hs=this.W.ids.map((h,i)=>({h,i,x:0,y:0,w:rnd(0,6),st:'home',face:1,shy:0,nod:0}));this.shy=pick(this.W.ids.filter(h=>h!==GREY&&h!==this.sleep));
  this.q=null;this.car=null;this.heard=[];this.talk=null;this.ph='gap';this.w=0;this.then=null;this.gate=0;this.dust=[];this.act=0;this.hold=null;this.him={i:1,x:0,go:0};this.told=0;this.escaped=0;this.nodT=0;this.show=0;this.over=0;this.onView(rt.vw);for(const o of this.hs){o.x=this.home(o);o.y=this.y0;}this.him.x=this.hisX(1);};
 g.begin=function(){this.wait('talk',0.1,()=>this.turnOn());};
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot);this.big=fl>400;this.y0=222;this.y1=this.big?396:fl>330?fl-28:fl-11;this.k0=0.9;this.k1=this.big?1.42:fl>330?1.2:1;this.hS=166*(this.big?1.4:fl>330?1.18:1);this.cx0=Math.round(this.hS*0.55-4);this.gx=this.big?520:548;this.x9=640+v.r;
  if(this.hs)for(const o of this.hs)if(o.st==='home'){o.x=this.home(o);o.y=this.y0;}if(this.fin)this.fin.stop();this.hold=null;};
 g.bay=i=>[170,275,381,487,590][i];g.home=function(o){return this.bay(o.i);};g.hisX=function(i){return this.bay(i)-14;};
 g.kAt=function(y){return this.k0+(this.k1-this.k0)*Math.max(0,Math.min(1.1,(y-this.y0)/(this.y1-this.y0)));};
 g.H=function(h){return this.hs.find(o=>o.h===h);};

 g.wait=function(ph,w,then){this.ph=ph;this.w=w;this.then=then;};
 /* who: s Old Shen, h Daniel, p the one in the chariot */
 g.says=function(who,l,o){l=[].concat(l);this.talk=Object.assign({who,l},o);if(who==='s')this.nodT=0.3;const v=who==='s'?SHEN:who==='h'?HIM:ORDER[this.q.type].v;S.speak(this.rt,l.map(x=>[v,x]),this.rt.dir.slow);};
 g.live=function(){const rt=this.rt,t=rt.turn;return this.ph==='go'&&!!t&&!t.done&&!(rt.lockT>0)&&!rt.ending;};
 g.turnOn=function(){const rt=this.rt,dq=rt.dir.q;if(dq.length>1&&dq[0].phase==='finale')dq.push(dq.shift());const t=rt.nextTurn();if(!t){this.finish();return;}
  const type=t.word.type||'heavy',lv=t.demo?1:this.level;let q=null,sl=this.last!=null?this.last:this.sleep;for(const s of[sl].concat(shuffle(this.W.ids.slice())))if((q=make(this.W,type,s,lv))){sl=s;break;}
  for(let i=0;!q&&i<40;i++){this.W=Object.assign(world(this.W.ids.length),{ids:this.W.ids});q=make(this.W,type,sl,lv);}
  if(!q){rt.endTurn(t);this.turnOn();return;}
  this.sleep=sl;this.q=q;q.miss=0;q.n=0;q.left=q.ok.slice();q.live=0;q.off=[];this.heard=[];this.car={n:ORDER[type].car,who:ORDER[type].who,x:-250*this.k1,v:0,r:0,slot:[]};this.talk=null;this.ph='in';Sound.tone(90,0.6,'sawtooth',0.015,70);
  for(const o of this.hs)if(o.st==='out'){o.st='back';o.x=this.x9+60;o.y=this.y0+10;}};
 g.lines=function(){const q=this.q;return q.type==='fan'?NOISY(q.ref):ORDER[q.type].say;};
 g.order=function(){const rt=this.rt;this.ph='go';this.act=0;this.him.i=2;this.him.on=null;this.says('s',this.lines(),{ask:1});if(!this.told&&!rt.turn.demo){this.told=1;S.speak(rt,this.lines().map(x=>[SHEN,x]).concat([[HIM,HIS.hi]]));}};

 /* ================= Daniel: one tap, one comparison ================= */
 g.ask=function(){const q=this.q;this.act=0;if(q.n>=q.hints.length){this.says('h',HIS.all);Sound.pop();return;}const c=q.hints[q.n++];this.heard.push(c);Sound.place();this.point(c);};
 g.point=function(c){const o=this.H(c.h);this.him.i=o.i;this.him.on=c.h;o.nod=1;c.hot=1.2;this.says('h',HINT[c.k](this.q.a,c.x),{hint:c});};
 g.knots=function(){const seen={};return this.heard.map(c=>{const o=this.H(c.h),n=seen[c.h]=(seen[c.h]|0)+1;/* the last bay has less room: its third knot must stay on the screen */const e=o.i>3;return {c,x:this.bay(o.i)+(e?-10:18)+n%3*(e?24:28),y:118};});};

 /* ================= leading a horse ================= */
 g.can=function(o){return o&&(o.st==='home'||o.st==='back'||o.st==='esc')&&o.h!==this.sleep&&(!this.car||this.car.slot.indexOf(o)<0);};
 g.at=function(x,y){let b=null,bd=1e9;for(const o of this.hs){if(!this.can(o))continue;const k=this.kAt(o.y);if(Math.abs(x-o.x)<54*k&&y<o.y+8&&y>o.y-102*k){const d=Math.abs(x-o.x)-(o.st==='esc'?60:0);if(d<bd){bd=d;b=o;}}}return b;};
 g.slotX=function(j){const m=CAR[this.car.n];return this.car.x+(m.rump+56+(j?20:0))*this.k1;};g.slotY=function(j){return this.y1-1-(j?9*this.k1:0);};
 g.inZone=function(x,y){return x<this.cx0+300*this.k1&&y>this.y0-26+(this.big?30:12);};
 g.take=function(o,x,y){o.st='held';o.shy=0;this.hold={o,x,y,x0:x,y0:y};Sound.pop();};
 g.drop=function(cancel){const d=this.hold;this.hold=null;if(!d)return;const o=d.o;if(!cancel&&this.live()&&this.inZone(d.x,d.y)&&Math.hypot(d.x-d.x0,d.y-d.y0)>18){this.give(o);return;}this.sendHome(o);if(this.esc===o)this.led();};
 g.sendHome=function(o){o.st='back';};
 g.led=function(){this.esc=null;this.says('h',HIS.back);};
 /* he walks between the poles; then everybody sees whether he is the right one */
 g.give=function(o){if(this.esc===o)this.esc=null;const s=this.car.slot;s.push(o);o.st='slot';this.wait('join',9,null);};
 g.joined=function(){this.him.i=2;this.him.on=null;const rt=this.rt,q=this.q,t=rt.turn,o=this.car.slot[this.car.slot.length-1],i=q.left.indexOf(o.h);Sound.tone(300,0.06,'square',0.03,220);
  if(i>=0){q.left.splice(i,1);if(q.left.length){rt.parts.push(new P.FX.Mark(o.x,o.y-20,true));Sound.right(1);this.says('h',HIS.one);this.ph='go';this.act=0;return;}
   this.says('p',ORDER[q.type].ok);if(!t.missed&&!t.hint){rt.test(t.word.id,true);if(q.hints.some(c=>c.k==='gt'))rt.test('than',true);if(q.hints.some(c=>c.k!=='gt'))rt.test('as',true);}rt.fxRight(o.x,o.y-14);if(t.special)rt.fxHearts(this.car.x+84*this.k1,this.y1-86*this.k1);this.wait('leave',0.5,null);return;}
  this.ph='try';this.car.v=0;};
 g.stopped=function(){const rt=this.rt,q=this.q,t=rt.turn,o=this.car.slot[this.car.slot.length-1];q.miss++;rt.fxWrong(o.x,o.y-10);rt.test(t.word.id,false);if(!t.missed)rt.markMiss();
  if(q.type==='smart'&&o.h===GREY)this.says('s',SAY.grey);else this.says('p',ORDER[q.type].bad);o.nod=1;if(rt.failed){this.over=1;this.ph='end';return;}
  this.wait('talk',0.7,()=>{this.car.slot.pop();this.sendHome(o);q.off.push(o.h);this.ph='roll';/* Daniel says what she could have known */const c=q.hints.find(c=>c.k!=='eq'&&(c.k==='gt'?(q.type==='slow'?c.h:c.x):(q.type==='slow'?c.x:c.h))===o.h);if(c){if(this.heard.indexOf(c)<0){/* it is the next one he tells */q.hints.splice(q.hints.indexOf(c),1);q.hints.splice(q.n++,0,c);this.heard.push(c);}this.again=c;}});};
 g.onTimeUp=function(turn){const rt=this.rt,q=this.q;if(this.fin.busy())this.fin.stop();if(this.hold)this.drop(true);this.esc=null;rt.test(turn.word.id,false);if(rt.failed)this.over=1;this.says('s',SAY.late);q.late=1;for(const h of q.left.slice()){const o=this.H(h);o.st='slot';this.car.slot.push(o);}q.left=[];
  this.wait('join',9,null);};
 g.finish=function(){if(this.over)return;this.over=1;this.car=null;this.talk={who:'s',l:[SAY.end]};S.speak(this.rt,[[SHEN,SAY.end],[HIM,HIS.end]]);[392,494,587,784].forEach((f,i)=>Sound.tone(f,0.5,'sine',0.04,null,i*0.13));this.wait('talk',1.2,()=>this.rt.endRound());};
 g.onHear=function(){if(!this.live())return;this.him.i=2;this.him.on=null;this.says('s',this.lines(),{ask:1});};
 g.onHint=function(){const t=this.rt.turn,q=this.q;if(!this.live()||!t||t.hint)return;this.rt.hint();this.show=6;q.help=1;/* a wrong horse less, and what Daniel says about him */
  while(q.n<q.hints.length)this.heard.push(q.hints[q.n++]);for(const h of shuffle(q.up.filter(h=>q.ok.indexOf(h)<0&&q.off.indexOf(h)<0)).slice(0,q.up.length>3?2:1))q.off.push(h);const c=q.hints.find(c=>q.ok.indexOf(c.h)>=0||q.ok.indexOf(c.x)>=0);if(c)this.point(c);};
 /* the grey one opens his own gate, once */
 g.escape=function(){const o=this.H(GREY);this.escaped=1;this.esc=o;o.st='esc';o.sx=this.gx-64;o.sy=this.y0+(this.y1-this.y0)*0.72;o.et=11;this.him.on=null;Sound.tone(210,0.3,'sawtooth',0.02,120);this.talk={who:'s',l:[SAY.out]};S.speak(this.rt,[[SHEN,SAY.out],[HIM,HIS.come]]);};

 /* ================= her finger ================= */
 g.onDown=function(x,y){if(!this.live())return false;for(const k of this.knots())if(Math.abs(x-k.x)<14&&Math.abs(y-k.y)<24){Sound.pop();this.act=0;this.point(k.c);return true;}
  const hx=this.him.x,o=this.at(x,y);if(Math.abs(x-hx)<30&&y>64&&y<(o?150:this.y0)){this.ask();return true;}
  if(o){this.take(o,x,y);return true;}if(Math.abs(x-hx)<30&&y>64&&y<this.y0){this.ask();return true;}return false;};
 g.onMove=function(x,y){if(this.hold){this.hold.x=x;this.hold.y=y;return true;}return false;};
 g.onUp=function(x,y,cancel){if(!this.hold)return;if(x!=null){this.hold.x=x;this.hold.y=y;}this.drop(cancel);};
 g.targets=function(){if(!this.live())return [];const k=this.k0,out=[{id:'him',x:this.him.x-26,y:88,w:52,h:44}];for(const o of this.hs)if(this.can(o))out.push({id:'h'+o.h,x:o.x-50*this.kAt(o.y),y:o.y-66*this.kAt(o.y),w:100*this.kAt(o.y),h:66*this.kAt(o.y)});this.knots().forEach((n,i)=>out.push({id:'k'+i,x:n.x-14,y:n.y-20,w:28,h:42}));return out;};
 g.pick=function(id){if(!this.live())return;if(id==='him')this.ask();else if(id[0]==='k'){const n=this.knots()[+id.slice(1)];if(n)this.point(n.c);}else{const o=this.H(+id.slice(1));if(!this.can(o))return;if(this.esc===o&&this.q.ok.indexOf(GREY)<0){this.sendHome(o);this.led();}else this.give(o);}};

 /* ================= time ================= */
 g.walk=function(o,x,y,v,dt){const dx=x-o.x,dy=y-o.y,d=Math.hypot(dx,dy),m=v*dt;if(d<=Math.max(m,0.5)){o.x=x;o.y=y;o.mv=0;o.face=1;return true;}o.x+=dx/d*m;o.y+=dy/d*m;o.w+=Math.min(m,6)/7.5;o.mv=1;if(Math.abs(dx)>4)o.face=dx>0?1:-1;if((o.du=(o.du||0)+m)>26){o.du=0;this.puff(o.x-o.face*34*this.kAt(o.y),o.y);}return false;};
 g.puff=function(x,y){if(this.dust.length<40)this.dust.push({x,y,t:0,r:rnd(3,6),v:rnd(-8,8)});};
 g.update=function(dt){const rt=this.rt,q=this.q,t=rt.turn,sp=Math.max(0.9,Math.sqrt(rt.speed())),quiet=!(rt.talkT>0.06);
  if(this.nodT>0)this.nodT-=dt;if(this.show>0)this.show-=dt;for(const c of this.heard)if(c.hot>0)c.hot-=dt;for(const d of this.dust){d.t+=dt;d.x+=d.v*dt;d.y-=9*dt;}this.dust=this.dust.filter(d=>d.t<0.6);
  const hx=this.hisX(this.him.i),hd=hx-this.him.x,hm=260*dt;this.him.mv=Math.abs(hd)>1;this.him.x=Math.abs(hd)<=hm?hx:this.him.x+Math.sign(hd)*hm;
  /* the horses */
  for(const o of this.hs){if(o.nod>0)o.nod-=dt*1.4;o.mv=0;if(o.st==='back'){if(this.walk(o,this.home(o),this.y0,190*sp,dt))o.st='home';}
   else if(o.st==='held'){const d=this.hold;if(!d){o.st='back';continue;}const k=this.kAt(o.y),s=d.x<o.x-8?-1:d.x>o.x+8?1:o.face,ty=Math.max(this.y0,Math.min(this.y1,d.y+48*k));this.walk(o,Math.max(40,Math.min(600,d.x-s*56*k)),ty,430,dt);}
   else if(o.st==='esc'){if(this.walk(o,o.sx,o.sy,120,dt)&&(o.et-=dt)<=0){this.esc=null;o.st='back';}}}
  const car=this.car;
  if(this.ph==='in'){const d=this.cx0-car.x,m=Math.min(d,Math.max(40,Math.min(330,d*3.2))*sp*dt);car.x+=m;car.r+=m/(26*this.k1);if(d<1){car.x=this.cx0;this.order();}}
  else if(this.ph==='join'){let all=true;car.slot.forEach((o,j)=>{if(!this.walk(o,this.slotX(j),this.slotY(j),300*sp,dt))all=false;});if(all){if(q.late){this.wait('leave',0.6,null);}else this.joined();}}
  else if(this.ph==='try'){/* as far as the gate, and no further */const lim=this.gx-70*this.k1-this.slotX(0);car.v=Math.min(150,car.v+240*dt);const m=Math.min(car.v*dt,Math.max(0,lim));this.roll(m);if(lim-m<1||this.slotX(0)>this.gx-75*this.k1)this.stopped();}
  else if(this.ph==='roll'){const m=Math.min(car.x-this.cx0,170*sp*dt);this.roll(-m);if(car.x-this.cx0<0.5&&quiet){car.x=this.cx0;this.ph='go';this.act=0;if(this.again){this.point(this.again);this.again=null;}}}
  else if(this.ph==='leave'){this.gate=Math.min(1,this.gate+dt*2.6);if(this.gate>=1){car.v=Math.min(270,car.v+210*sp*dt);this.roll(car.v*dt);}
   if(car.x>this.x9+10&&quiet){for(const o of car.slot){o.st='out';}this.last=q.ok[0];this.car=null;rt.endTurn(t);this.turnOn();}}
  if(this.ph!=='leave'&&this.gate>0)this.gate=Math.max(0,this.gate-dt*2);
  if(this.live()&&q){q.live+=dt;if(!this.escaped&&!t.demo&&q.type!=='pair'&&rt.dir.total>1&&(q.type==='fan'||q.type==='slow'||q.type==='letter')&&q.live>4.5&&quiet&&!this.hold&&this.H(GREY).st==='home'&&this.sleep!==GREY&&!this.fin.busy())this.escape();}
  /* the order comes back when Daniel has finished */
  if(this.live()&&this.talk&&!this.talk.ask&&quiet&&!this.esc){this.idle=(this.idle||0)+dt;if(this.idle>(this.talk.hint&&(rt.written()||q.help)?3.2:1.4)){this.talk={who:'s',l:this.lines(),ask:1};this.him.i=2;this.him.on=null;}}else this.idle=0;
  if(t&&!t.done&&this.ph!=='go'&&!(rt.talkT>0.05))rt.talkT=0.05;
  if(this.ph==='talk'&&quiet){this.w-=dt*sp;if(this.w<=0&&this.then){const f=this.then;this.then=null;f();}}
  this.auto(dt);this.fin.step(dt);};
 g.roll=function(m){const car=this.car;car.x+=m;car.r+=m/(26*this.k1);car.slot.forEach((o,j)=>{o.x=this.slotX(j);o.y=this.slotY(j);o.w+=Math.abs(m)/9;o.mv=Math.abs(m)>0.2?1:0;o.face=1;});if((car.du=(car.du||0)+Math.abs(m))>16){car.du=0;this.puff(car.x+rnd(10,50),this.y1);}};
 g.auto=function(dt){const rt=this.rt,f=this.fin,q=this.q;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(f.busy()||rt.talkT>0.06||!this.live())return;const demo=!!rt.turn.demo;this.act+=dt;if(this.act<(demo?0.5:0.3))return;this.act=0;const v=demo?420:760;
  const lead=(o,x,y)=>{const k=this.kAt(o.y);let gx=o.x+20*k;if(Math.abs(gx-this.him.x)<32&&o.y-34*k<150)gx=o.x-30*k;f.go([[gx,o.y-34*k,0.12],[x,y,0.25]],null,v);};
  if(this.esc){lead(this.esc,this.home(this.esc),this.y0-40);return;}
  if(q.n<q.hints.length){f.go([[this.him.x,108,0.08]],null,v);return;}
  let h=q.left[0];if(rt.auto&&rt.err&&!demo&&Math.random()<rt.err){const w=q.up.filter(z=>q.ok.indexOf(z)<0&&q.off.indexOf(z)<0);if(w.length)h=pick(w);}const o=this.H(h);if(!this.can(o)||o.st==='back')return;
  lead(o,this.cx0+190*this.k1,this.y1-46*this.k1);};

 /* ================= drawing ================= */
 g.countPic=(c,x,y)=>{/* a wheel */c.lineWidth=5;c.strokeStyle=INK;c.beginPath();c.arc(x+9,y+11,7.2,0,7);c.stroke();c.lineWidth=2.4;c.strokeStyle='#d8483f';c.beginPath();c.arc(x+9,y+11,7.2,0,7);c.stroke();for(let i=0;i<4;i++){const a=i*Math.PI/4;c.lineWidth=1.4;c.strokeStyle='#f0a070';c.beginPath();c.moveTo(x+9-Math.cos(a)*6,y+11-Math.sin(a)*6);c.lineTo(x+9+Math.cos(a)*6,y+11+Math.sin(a)*6);c.stroke();}c.fillStyle=GOLD;c.beginPath();c.arc(x+9,y+11,2.2,0,7);c.fill();c.lineWidth=1;};
 g.fig=function(c,n,x,y,h,o){const im=pic(F(n));if(!im)return;o=o||{};const w=h*im.naturalWidth/im.naturalHeight;if(o.cut){c.save();c.beginPath();c.rect(x-w,y-h-9,w*2,h+9-o.cut);c.clip();}S.cover(c,im,x-w*(o.m||0.5),y-h,w,h,o.flip);if(o.cut)c.restore();};
 const rope=(c,x0,y0,x1,y1,sag)=>{const mx=(x0+x1)/2,my=Math.max(y0,y1)*0.5+(y0+y1)/4+sag;for(const [w,s] of[[4.4,'#3a2413'],[2.4,'#c9a25c']]){c.lineWidth=w;c.strokeStyle=s;c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(mx,my,x1,y1);c.stroke();}c.lineWidth=1;};
 g.one=function(c,o,t){const k=this.kAt(o.y),q=this.q;if(o.h===this.sleep&&o.st==='home'){horse(c,o.h,7,o.x-4,o.y+1,k,false,{breath:1+0.012*Math.sin(t*1.8)});for(let i=0;i<2;i++){const z=(t*0.5+i*0.5)%1;c.globalAlpha=Math.min(1,(1-z)*1.6);text(c,'z',o.x+34+z*10+i*3,o.y-62*k-z*20,14+i*3,'#fff6dc','center');c.globalAlpha=1;}return;}
  let fr=o.mv?1+Math.floor(o.w)%6:0;const calm=o.st==='home'||o.st==='esc';if(!o.mv&&calm&&(o.st==='esc'||o.h===this.shy&&!(o.nod>0)&&Math.sin(t*0.5+o.h)>-0.5))fr=8;const nod=o.nod>0?Math.sin(o.nod*9)*0.035:0;
  horse(c,o.h,fr,o.x,o.y,k,o.face<0,{lean:nod,breath:o.mv?1:1+0.008*Math.sin(t*2.2+o.h*1.7)});
  if(q&&q.off.indexOf(o.h)>=0&&(o.st==='home')&&this.live()){const x=o.x-4,y=o.y-50*k;for(const [w,s] of[[8,INK],[4.5,'#cf4436']]){c.lineWidth=w;c.lineCap='round';c.strokeStyle=s;c.beginPath();c.moveTo(x-11,y-11);c.lineTo(x+11,y+11);c.moveTo(x+11,y-11);c.lineTo(x-11,y+11);c.stroke();}c.lineCap='butt';c.lineWidth=1;}};
 g.draw=function(c,t){const rt=this.rt,q=this.q,v=rt.vw,car=this.car,y1=this.y1,k1=this.k1,go=this.live();S.back(this,c,BG,{y:0,low:80});
  /* Daniel stands behind the horses, with a hand on the one he talks about */
  const hh=136,him=this.him,by=him.mv?Math.abs(Math.sin(t*11))*3:0,left=q&&q.n<q.hints.length&&go;
  for(const n of this.knots()){const hot=n.c.hot>0,sw=Math.sin(t*1.7+n.x)*1.2+(hot?Math.sin(t*16)*2:0);rope(c,n.x,97,n.x+sw,n.y+6,0);c.fillStyle='#3a2413';c.beginPath();c.arc(n.x+sw,n.y+9,8,0,7);c.fill();c.fillStyle=hot?'#ffe08a':'#d9b26a';c.beginPath();c.arc(n.x+sw,n.y+9,6.2,0,7);c.fill();c.fillStyle=hot?'#fff6cf':'#f0d49a';c.beginPath();c.arc(n.x+sw-2,n.y+7,2.4,0,7);c.fill();R(c,n.x+sw-5,n.y+9,10,1.4,'#8a6430');for(const d of[-3,0,3])R(c,n.x+sw+d-0.7,n.y+16,1.4,6,'#a87c3e');}
  S.blob(c,him.x,this.y0-7,24,0.25);this.fig(c,'him',him.x,this.y0-6-by-(this.talk&&this.talk.who==='h'&&rt.talkT>0.06?Math.abs(Math.sin(t*6)):0),hh);
  const row=this.hs.filter(o=>o.st!=='out'&&(!car||car.slot.indexOf(o)<0)).sort((a,b)=>a.y-b.y||a.x-b.x),front=row.filter(o=>o.y>y1-30*k1),back=row.filter(o=>o.y<=y1-30*k1);
  for(const o of back)this.one(c,o,t);
  /* what Daniel means by "this one" */
  if(this.talk&&this.talk.who==='h'&&this.talk.hint&&him.on!=null&&!him.mv){const o=this.H(him.on);if(o.st==='home'){const x=o.x+47,y=o.y-90+Math.abs(Math.sin(t*5))*-4;c.fillStyle=INK;c.beginPath();c.moveTo(x-9,y-13);c.lineTo(x+9,y-13);c.lineTo(x,y+1);c.fill();c.fillStyle=GOLD;c.beginPath();c.moveTo(x-5.6,y-11);c.lineTo(x+5.6,y-11);c.lineTo(x,y-2.4);c.fill();}}
  this.sun(c,t);
  if(car){const m=CAR[car.n],ph=128*k1,px=car.x+m.seat*k1,b=(this.ph==='leave'||this.ph==='try'||this.ph==='in'||this.ph==='roll')?Math.abs(Math.sin(car.r*3))*1.4:0;S.blob(c,car.x+m.w*0.36*k1,y1,52*k1,0.32);
   if(go&&car.slot.length<q.ok.length){/* the place between the poles */const x=this.slotX(car.slot.length),y=this.slotY(car.slot.length),on=this.hold&&this.inZone(this.hold.x,this.hold.y);c.globalAlpha=on?0.75:0.35+0.15*Math.sin(t*4);c.lineWidth=3;c.strokeStyle=on?'#fff6c0':GOLD;c.setLineDash([9,6]);c.lineDashOffset=-t*14;c.beginPath();c.ellipse(x,y-2,52*k1,9*k1,0,0,7);c.stroke();c.setLineDash([]);if(on){c.fillStyle='#ffe08a';c.globalAlpha=0.3;c.fill();}c.globalAlpha=1;c.lineWidth=1;}
   if(car.slot[1])horse(c,car.slot[1].h,car.slot[1].mv?1+Math.floor(car.slot[1].w)%6:0,car.slot[1].x,car.slot[1].y,k1,car.slot[1].face<0);
   this.fig(c,car.who,px,y1-(car.n==='chariot'?16:27)*k1-b,ph,{cut:(car.n==='chariot'?24:22)*k1});chariot(c,car.n,car.x,y1-b,k1,car.r);
   if(car.slot[0]){const o=car.slot[0];horse(c,o.h,o.mv?1+Math.floor(o.w+1)%6:0,o.x,o.y,this.kAt(o.y),o.face<0,{lean:o.nod>0?Math.sin(o.nod*9)*0.04:0});if(Math.abs(o.x-this.slotX(0))<2){chariot(c,car.n,car.x,y1-b,k1,car.r,true);/* the red band round his neck */c.lineWidth=5*k1;c.strokeStyle=INK;const nx=o.x+24*k1,ny=o.y-74*k1;c.beginPath();c.moveTo(nx-7*k1,ny);c.quadraticCurveTo(nx+7*k1,ny+18*k1,nx-3*k1,ny+34*k1);c.stroke();c.lineWidth=2.6*k1;c.strokeStyle='#c8352c';c.stroke();c.lineWidth=1;}}}
  for(const o of front)this.one(c,o,t);
  for(const d of this.dust){const z=d.t/0.6;c.globalAlpha=0.55*(1-z);c.fillStyle='#ecd2a0';c.beginPath();c.arc(d.x,d.y-2,d.r*(0.7+z)*1.1,0,7);c.fill();}c.globalAlpha=1;
  this.yard(c);
  /* Old Shen */
  const sw=this.hS*0.5525,sx=Math.round(sw/2+1);S.blob(c,sx,y1+3,sw*0.36,0.3);this.fig(c,'shen',sx,y1+4-(this.nodT>0?Math.sin(this.nodT/0.3*Math.PI)*3:0),this.hS);
  /* the rope from the horse she leads to her finger */
  if(this.hold){const o=this.hold.o,k=this.kAt(o.y),fx=this.hold.x,fy=this.hold.y-S.holdY()*0.6;rope(c,o.x+o.face*42*k,o.y-72*k,fx,fy,14);c.fillStyle='#3a2413';c.beginPath();c.arc(fx,fy,6.5,0,7);c.fill();c.fillStyle='#e6c27a';c.beginPath();c.arc(fx,fy,4.6,0,7);c.fill();}
  this.bubbles(c,t);
  if(left&&!(this.hold)&&(!this.talk||this.talk.who!=='h'||rt.talkT<=0.06)&&!(this.talk&&this.talk.who==='h'&&this.talk.hint&&this.act<1.6))P.mark(c,'?',him.x,this.y0-hh-8,null,t);
  this.fin.draw(c);};
 /* the stick in the yard: when its shadow reaches the red stone, the chariot has to go */
 g.sun=function(c,t){const k=S.left(this.rt),p=k==null||!this.car?0:1-k,x=this.gx-(this.big?104:138),y=this.y1-(this.big?40:12),s=this.big?1.3:1,a=Math.PI*(0.97-0.94*p),im=pic(I('stick'));
  for(let i=0;i<=8;i++){const b=Math.PI*(0.97-0.94*i/8),px=x+Math.cos(b)*34*s,py=y+Math.sin(b)*11*s;c.fillStyle=INK;c.beginPath();c.ellipse(px,py,i===8?5*s:3.4*s,i===8?3.8*s:2.6*s,0,0,7);c.fill();c.fillStyle=i===8?'#cf3a30':'#b9b2a2';c.beginPath();c.ellipse(px,py-0.6,i===8?3.6*s:2.2*s,i===8?2.6*s:1.6*s,0,0,7);c.fill();}
  c.globalAlpha=0.55;c.strokeStyle='#4a2c16';c.lineWidth=4*s;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*30*s,y+Math.sin(a)*9.6*s);c.stroke();c.globalAlpha=1;c.lineCap='butt';c.lineWidth=1;if(im)S.cover(c,im,x-11*s,y-45*s,22*s,48*s);};
 g.yard=function(c){const k=this.k1,p=pic(I('post')),b=pic(I('bar')),x=this.gx,y=this.y1+4,e=this.gate*this.gate*(3-2*this.gate);if(!p||!b)return;S.blob(c,x,y-1,20*k,0.3);c.save();c.translate(x,y-62*k);c.rotate(-1.22*e);c.scale(k,k);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(b,-26,-14);c.restore();S.cover(c,p,x-18*k,y-89*k,36*k,91*k);};
 g.bubbles=function(c,t){const rt=this.rt,tk=this.talk,q=this.q;if(!tk||/^(in)$/.test(this.ph))return;const wr=!tk.ask&&!tk.hint||rt.written()||q&&q.help,say=rt.speaking>0;
  if(tk.who==='h'){P.say(c,wr?tk.l[0]:'',this.him.x,this.y0-140,{on:say,t:rt.t,min:4,max:636});rt.bubbles[wr?'text':'listen']=(rt.bubbles[wr?'text':'listen']|0)+1;return;}
  if(tk.who==='p'&&this.car){const x=this.car.x+CAR[this.car.n].seat*this.k1,y=this.y1-150*this.k1;if(x<636)P.say(c,tk.l[0],x,y,{on:say,t:rt.t,min:4,max:636});return;}
  if(tk.who!=='s')return;
  /* Old Shen: over his hat, the tail on it */
  const p=tk.ask&&this.live()?S.left(rt):null,ls=wr?[].concat(...tk.l.map(s=>even(c,s,this.big?300:290))):[],w=wr?Math.max(...ls.map(l=>textW(c,l,14)))+34+(p!=null?20:0):p!=null?52:30,h=wr?10+ls.length*17:27,tip=this.y1+4-this.hS-1,y=Math.max(42+rt.vw.top,tip-h-6),tx=Math.round(this.hS*0.28),x=wr?6:Math.max(6,tx-26);rt.bubbles[wr?'text':'listen']=(rt.bubbles[wr?'text':'listen']|0)+1;
  panel(c,x,y,w,h,'#ffffff');for(let i=0;i<6;i++){R(c,tx-6+i,y+h-1.5+i,12-2*i,1.2,INK);if(i<5)R(c,tx-4.6+i,y+h-2+i,9.2-2*i,1.2,'#fff');}
  if(p!=null)P.face(c,x+8+P.faceX(p,rt.t),y+6,p,15/13);P.speaker(c,x+w-17,y+8,say,rt.t);ls.forEach((l,i)=>text(c,l,x+8+(p!=null?20:0),y+13+i*17,14,INK));};

 /* every line this game can say (tools/minigame-lines.js) */
 g.allLines=function(){const out=[],seen={},add=(v,s)=>{if(!seen[v+s]){seen[v+s]=1;out.push([v,s]);}};
  Object.values(SAY).forEach(s=>add(SHEN,s));Object.values(HIS).forEach(s=>add(HIM,s));Object.values(ORDER).forEach(o=>{(o.say||[]).forEach(s=>add(SHEN,s));add(o.v,o.bad);add(o.v,o.ok);});
  HN.forEach((n,x)=>{NOISY(x).forEach(s=>add(SHEN,s));for(const a in ER)for(const k in HINT)if(k!=='eq'||a==='strong')add(HIM,HINT[k](a,x));});return out;};
 return g;
});
})();
