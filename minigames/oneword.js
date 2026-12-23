/* EnglishTown mini-game: Beautiful or Ugly (May, Bianjing 1102; Mr Guo's stall on the Rainbow Bridge). Plan:
   plans/05-may/mini-games.md, game 8. The short, easy game of the month: six pieces, about a minute.
   Somebody stops at the stall and Mr Guo says what they want: "She wants a necklace. She likes fish. But not gold." Chloe taps
   the right piece on the red cloth. Then he asks: "And you? Do you like it?" and she says what she really thinks: "I like it.
   It's beautiful." "I like it. It's cute." "I don't like it. It's ugly." No opinion is ever wrong, only a broken sentence is
   ("I very like it.", "I not like it."). Some pieces are ugly on purpose. At the end Qingzhao looks at the two rows Chloe made
   with her own answers: "You see? You know what you like."
   Mistakes that cost a heart (once a customer): the wrong piece, a broken sentence.
   Levels: 1 three pieces, two sentences, three good answers and one broken; 2 three sentences, two good and two broken; 3 four
   pieces, voice only.
   The small jade ring in the corner at the right is not one of the pieces and is not for sale; a tap on it gets one line.
   Pictures: scene-jeweller and item-jewel-* (tools/draft/bianjing/scene_jeweller.py, item_oneword.py); the customers are the
   heads, bodies and robes of The Mirror (item-mirror-*). Needs minigames.js, parts.js and stage.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,text,textW,panel,plate,INK,GOLD,RED}=P;
const A='assets/may/item-jewel-',ROOM='assets/may/scene-jeweller.png',THINGS=A+'pieces.png',PAD=A+'pad.png',CORNER=A+'corner.png',M='assets/may/item-mirror-',HEADS=M+'heads.png',BODY=M+'body.png',ROBE={w:M+'w.png',m:M+'m.png'},GUO='assets/characters/figure-bj-guo.png',QING='assets/characters/figure-bj-qing.png';
const GV='kwok',ME='nar',QV='coco',MOOD={calm:0,happy:1,sad:3,oh:4},TOP=190;
/* the pieces, in the order of item-jewel-pieces.png: what it is, what is on it, its colour, how Mr Guo's friends find it (b beautiful,
   c cute, u ugly), and other colours that show on it (then nobody talks about that colour) */
const LIST=('neck fish green b|neck fish gold u red|neck flower red b green|neck flower blue b|neck cat white c|neck bird blue c white|hair flower red b gold green|hair flower white b gold red|hair bird blue b gold|hair bird gold u red|hair fish red c gold|'+
 'fan flower blue b white|fan bird white b blue|fan cat green c white|fan fish gold u green|paint flower red b green|paint cat gold u green|paint bird blue b green|paint fish green c red|paint cat blue c|wrist flower red b|wrist fish green b|wrist cat gold u green|wrist bird blue c white')
 .split('|').map((s,i)=>{const q=s.split(' ');return {i,k:q[0],m:q[1],c:q[2],o:q[3],x:q.slice(4)};});
const COL=['red','blue','green','gold','white'],WANT={neck:'a necklace',hair:'something for her hair',fan:'a fan',paint:'a painting',wrist:'a bracelet'},NAME={neck:'necklace',hair:'hairpin',fan:'fan',wrist:'bracelet'},MANY={fish:'fish',flower:'flowers',cat:'cats',bird:'birds'},WORD={neck:'necklace',paint:'painting',wrist:'bracelet'};
const HIS=['fan','paint'],WHO=[{r:0,g:'m'},{r:1,g:'w'},{r:2,g:'w'},{r:3,g:'m'},{r:4,g:'w',z:0.86},{r:5,g:'m'}];
/* ---------- what people say ---------- */
const want=(p,k)=>p+' wants '+WANT[k]+'.',likes=(p,x)=>p+' likes '+x+'.',hates=(p,x)=>p+" doesn't like "+x+'.',not=x=>'But not '+x+'!';
const ASK='And you? Do you like it?',YOU='And you?',SAY={b:"I like it. It's beautiful.",c:"I like it. It's cute.",u:"I don't like it. It's ugly."};
const SLIP={y:[["I very like it. It's beautiful.",'b'],["I'm like it. It's cute.",'c'],["I very like it. It's cute.",'c'],["I'm like it. It's beautiful.",'b']],n:[["I not like it. It's ugly.",'u'],["I don't like. It's ugly.",'u'],["I'm not like it. It's ugly.",'u']]};
const GOOD='You have good eyes.',BAD={He:"Ha! Don't tell him!",She:"Ha! Don't tell her!"},BAD2="Ha! Yes. It's very ugly.",RING="That one? It's very old. It can wait.",END='You see? You know what you like.';
const nameOf=q=>{const m=q.m==='flower'?'flowers':'a '+q.m;return q.k==='paint'?'a painting with '+m:'a '+q.c+' '+NAME[q.k]+' with '+(q.k==='fan'||q.m!=='flower'?m:'a flower');};
const RULE={k:(p,k)=>({w:WORD[k]||'like',s:want(p,k),ok:q=>q.k===k}),m:(p,m)=>({w:m,s:likes(p,MANY[m]),ok:q=>q.m===m}),nm:(p,m)=>({w:m,no:1,s:hates(p,MANY[m]),ok:q=>q.m!==m}),
 c:(p,c)=>({w:c,s:likes(p,c),ok:q=>q.c===c,clear:q=>q.x.indexOf(c)<0}),nc:(p,c,but)=>({w:c,no:1,s:but?not(c):hates(p,c),ok:q=>q.c!==c,clear:q=>q.x.indexOf(c)<0})};

MiniGames.titles.oneword='Beautiful or Ugly';
MiniGames.register('oneword',function(){
 const g={view:{minH:288},voice:GV,rulebook:true,controls:'tap',outro:true,capX:360,clock:[0,15,14,13],cfg:{warm:2,rush:4},minWords:8,maxWords:17,title:'BEAUTIFUL OR UGLY',
  card:{host:'Mr Guo',face:'assets/characters/face-bj-guo.png',goal:'Find the right piece. Then say what you like!'}};
 g.makeWords=function(list,ctx,opts){this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));const known=(ctx&&ctx.known||[]).map(String);
  return ['beautiful','ugly','cute','necklace','painting','bracelet','like','do','fish','flower','cat','bird'].concat(COL).map(id=>{const w=Object.assign({},S.word(id)||{id,t:id});w.isNew=known.length?known.indexOf(id)<0:/^(beautiful|ugly|cute|necklace|painting)$/.test(id);if(w.pic!==true)w.draw=S.hearIcon;return w;});};
 g.init=function(rt){this.rt=rt;S.preload([ROOM,THINGS,PAD,CORNER,HEADS,BODY,ROBE.w,ROBE.m,GUO,QING]);this.fin=new S.Finger(this);this.ph='gap';this.w=0.2;this.cu=null;this.set=[];this.tiles=[];this.mine=[];this.up=null;this.used=[];this.last=null;this.bag=[];this.n=0;this.act=0;this.glow=0;this.note=null;this.lines=null;this.over=false;
  const demo=!!(rt.dir.q[0]&&rt.dir.q[0].demo),W=rt.words[0],q=[];if(demo)q.push({word:W,demo:true,phase:'show',pic:true,text:true});for(let i=0;i<5;i++)q.push({word:W,phase:i<2?'warm':'rush',pic:false,text:i<2});rt.dir.q=q;this.onView(rt.vw);};
 g.onView=function(v){this.top=v.top||0;this.k=0.56;this.feet=296+(this.top>8?6:0);this.gx=70;this.px=440;this.lay();};
 g.say=function(parts){S.speak(this.rt,parts,this.rt.turn&&this.rt.turn.slow||this.rt.dir.slow);};
 g.wd=function(id){return this.rt.words.find(w=>w.id===id)||this.rt.words[0];};
 g.he=function(){return this.cu.g==='m'?'He':'She';};

 /* ---------- who comes, what they want, which pieces lie there ---------- */
 g.left=function(){const d=this.rt.dir;return d.q.filter(x=>!x.demo).length+(d.finale?0:1);};
 g.order=function(T,p){const lv=this.level,c=pick(COL.filter(x=>x!==T.c&&T.x.indexOf(x)<0)),m=pick(Object.keys(MANY).filter(x=>x!==T.m)),k=RULE.k(p,T.k),K=RULE;
  if(lv===1)return pick([[k,K.m(p,T.m)],[k,K.nc(p,c)],T.x.indexOf(T.c)<0?[k,K.c(p,T.c)]:[k,K.m(p,T.m)]]);
  return pick([[k,K.m(p,T.m),K.nc(p,c,true)],[k,K.nm(p,m),K.nc(p,c)],[k,K.c(p,T.c),K.nm(p,m)],[k,K.m(p,T.m),K.nc(p,c,true)]]);};
 /* n pieces, only one fits everything he says; the others break one thing each if they can */
 g.rack=function(T,rules,n){const clear=q=>rules.every(r=>!r.clear||r.clear(q)),pool=LIST.filter(q=>q!==T&&clear(q)&&rules.some(r=>!r.ok(q))),out=[T],add=q=>{if(q&&out.length<n&&out.indexOf(q)<0)out.push(q);};if(!clear(T))return null;
  const near=r=>shuffle(pool.filter(q=>!r.ok(q)&&rules.every(o=>o===r||o.ok(q))));rules.slice().reverse().forEach(r=>add(near(r)[0]));if(out.length<Math.min(n,3)&&this.level>1)return null;shuffle(pool).forEach(add);return out.length===n&&rules.every(r=>!r.no||out.some(q=>!r.ok(q)))?shuffle(out):null;};
 g.newCustomer=function(demo){if(!this.bag.length)this.bag=shuffle(WHO.slice()).filter(w=>w!==this.last);const w=this.last=demo?WHO[1]:this.bag.pop(),p=w.g==='m'?'He':'She',n=this.level===3?4:3;let T,rules,out=null;
  /* every other piece is an ugly or a funny one, so she has something to say */
  const mood=demo?'b':this.n%2?pick(['u','u','c']):pick(['b','b','c']);
  for(let i=0;i<400&&!out;i++){T=demo?LIST[0]:pick(LIST.filter(q=>(i>200||q.o===mood&&this.used.indexOf(q.i)<0)&&(w.g!=='m'||HIS.indexOf(q.k)>=0)));if(!T)continue;rules=demo?[RULE.k(p,'neck'),RULE.m(p,'fish')]:this.order(T,p);out=this.rack(T,rules,n);}
  this.used.push(T.i);this.n++;this.cu=Object.assign({},w,{robe:Math.floor(Math.random()*8),fl:Math.random()<0.5,x:730,mood:'calm',hop:0});this.T=T;this.rules=rules;this.lines=null;
  this.set=out.map((q,i)=>({q,i,y:-0.5-i*0.35,shake:0,name:0}));this.ns=n;};
 g.at=function(i){return this.ns===4?{x:138+i*114,k:0.86}:{x:166+i*138,k:1};};

 /* ---------- one customer after the other ---------- */
 g.token=function(id){const d=this.rt.dir;if(d.q.length)d.q[0].word=this.wd(id);const t=this.rt.nextTurn();if(t&&t.phase==='finale'&&!t.kept){d.met=d.met.filter(w=>w!==t.word||d.miss[w.id]);t.word=this.wd(id);if(d.met.indexOf(t.word)<0)d.met.push(t.word);}return t;};
 g.next=function(){const rt=this.rt,d=rt.dir,demo=!!(d.q[0]&&d.q[0].demo);if(rt.ending)return;if(!this.left()&&!demo){this.finish();return;}this.newCustomer(demo);this.ph='in';Sound.pop();};
 g.live=function(){const t=this.rt.turn;return (this.ph==='pick'||this.ph==='say')&&!!t&&!t.done&&!(this.rt.lockT>0)&&!this.rt.ending;};
 g.order1=function(){const rt=this.rt;if(!this.token(WORD[this.T.k]||this.T.m)){this.finish();return;}this.ph='pick';this.act=0;this.lines=this.rules.map(r=>r.s);rt.turn.said=this.lines.join(' ');this.say(this.lines.map(s=>[GV,s]));};
 g.fits=function(q){return this.rules.every(r=>r.ok(q));};
 g.take=function(o){const rt=this.rt,t=rt.turn,p=this.at(o.i),y=236;if(this.ph!=='pick'||!this.live())return;
  if(!this.fits(o.q)){const r=this.rules.find(k=>!k.ok(o.q));rt.fxWrong(p.x,y);if(!t.missed)rt.markMiss();rt.test(r.w,false);if(r.no)rt.test('do',false);o.shake=0.6;o.name=2.4;this.cu.mood='sad';this.moodT=1.6;this.note={s:r.s,t:2.4};this.say([[GV,r.s]]);return;}
  if(!t.missed&&!t.demo)this.rules.forEach(r=>rt.test(r.w,true));rt.fxRight(this.px+46,92);this.rise(o);};
 /* the right piece comes up between them, the customer is happy, and now it is Chloe's turn */
 g.rise=function(o){const p=this.at(o.i);this.set=this.set.filter(k=>k!==o);this.set.forEach(k=>{k.gone=1;});this.up={q:o.q,x0:p.x,y0:234,k0:p.k,t:0};this.ph='rise';this.lines=null;this.note=null;this.cu.mood='happy';this.cu.hop=0.3;this.moodT=0;Sound.whoosh&&Sound.whoosh();};
 g.ask=function(){const rt=this.rt,lv=this.level,T=this.T,first=!this.asked||rt.turn.demo;if(!rt.turn.demo)this.asked=1;const y=T.o==='u'?pick(['b','c']):T.o,a=lv===1?['b','c','u']:[y,'u'],bad=lv===1?[pick(Math.random()<0.6?SLIP.y:SLIP.n)]:[pick(SLIP.y.filter(s=>lv<3||s[1]===y)),pick(SLIP.n)];
  this.tiles=shuffle(a.map(k=>({s:SAY[k],ok:k})).concat(bad.map(s=>({s:s[0],fix:s[1]}))));this.lay();this.ph='say';this.act=0;const c=rt.turn.clock;if(c&&!rt.turn.demo)c.t=c.max;this.q=first?ASK:YOU;this.say([[GV,this.q]]);};
 g.lay=function(){const c=this.rt&&this.rt.c;if(!c||!this.tiles||!this.tiles.length)return;const z=this.fz=16,w=Math.min(236,Math.max(...this.tiles.map(q=>textW(c,q.s,z)))+22);this.tiles.forEach((q,i)=>{q.w=w;q.h=42;q.x=Math.round(318-w-5+(i%2)*(w+10));q.y=196+(i>>1)*47;});};
 g.answer=function(q){const rt=this.rt,t=rt.turn,x=q.x+q.w/2,y=q.y;if(this.ph!=='say'||!this.live()||q.off)return;
  if(!q.ok){rt.fxWrong(x,y);if(!t.missed)rt.markMiss();rt.test('like',false);q.off=1;const s=SAY[q.fix];this.fix={q:this.tiles.find(k=>k.s===s),s,t:0.5};this.say([[ME,s]]);return;}
  rt.fxRight(x,y);if(!t.demo){rt.test({b:'beautiful',c:'cute',u:'ugly'}[q.ok],true);if(!t.missed)rt.test(q.ok==='u'?'do':'like',true);this.mine.push({q:this.T,like:q.ok!=='u'});if(t.special)rt.fxHearts(this.px,90);}rt.endTurn();
  this.tiles.forEach(k=>{k.dim=k!==q;});this.ph='said';this.like=q.ok!=='u';/* he has something to say about the first one she likes, and about every ugly one; else the next customer is on the way */this.quick=this.like&&!!this.praised&&!t.demo;this.w=this.quick?0.7:0.15;this.say([[ME,q.s]]);};
 g.reply=function(){this.tiles=[];const s=this.like?GOOD:(this.ugly=(this.ugly|0)+1)%2?BAD[this.he()]:BAD2;if(this.like)this.praised=1;this.ph='reply';this.w=0.15;this.note={s,t:9};if(!this.like)this.cu.mood='oh';this.say([[GV,s]]);};
 g.sold=function(){this.note=null;this.tiles=[];this.ph='out';this.cu.mood='happy';this.set.forEach(k=>{k.gone=1;});if(this.up){this.up.x0=this.big().x;this.up.y0=this.big().y;this.up.k0=1.12;this.up.t=0;this.up.sold=1;}Sound.coin&&Sound.coin();};
 g.big=function(){return {x:258,y:136+this.top*0.5};};
 g.onHear=function(){if(this.ph==='pick')this.say(this.rules.map(r=>[GV,r.s]));else if(this.ph==='say')this.say([[GV,this.q]]);};
 g.onHint=function(){const rt=this.rt;if(!this.live())return;if(!rt.turn.hint){rt.turn.hint=true;Sound.pop();if(!rt.turn.demo)rt.ctx.hints=(rt.ctx.hints|0)+1;}if(this.ph==='pick'){this.glow=4;this.onHear();}else{this.tiles.forEach(q=>{if(!q.ok)q.off=1;});this.onHear();}};
 g.onTimeUp=function(turn){const rt=this.rt;this.fin.stop();rt.endTurn(turn);if(this.ph==='pick'){const o=this.set.find(k=>this.fits(k.q));if(o)this.rise(o);this.ph='late';this.w=1;}else if(this.ph==='say'){this.tiles.forEach(q=>{q.off=!q.ok;});this.ph='late';this.w=1.1;}};
 g.finish=function(){if(this.over)return;this.over=true;this.ph='end';this.w=0.9;this.up=null;this.set=[];this.lines=null;this.mine.sort((a,b)=>(b.like?1:0)-(a.like?1:0));this.mine.forEach((m,i)=>{m.y=-0.4-i*0.25;});this.cu={qing:1,x:700,hop:0,mood:'calm'};};

 /* ---------- her hand ---------- */
 g.onDown=function(x,y){if(x>560&&x<636&&y>164&&y<224&&(this.ph==='pick'||this.ph==='say')&&!(this.ringT>0)){/* the ring */this.ringT=4;this.note={s:RING,t:3.2};Sound.pop();this.say([[GV,RING]]);return true;}
  if(!this.live())return false;if(this.ph==='say'){const q=this.tiles.find(b=>P.inBox(b,x,y,3));if(q){this.answer(q);return true;}return false;}
  if(y<180||y>292)return false;let b=null,bd=this.ns===4?58:70;this.set.forEach(o=>{const d=Math.abs(x-this.at(o.i).x);if(d<bd){bd=d;b=o;}});if(!b)return false;this.take(b);return true;};
 g.targets=function(){if(!this.live())return [];if(this.ph==='say')return this.tiles.map((q,i)=>({id:'t'+i,x:q.x,y:q.y,w:q.w,h:q.h})).filter((q,i)=>!this.tiles[i].off);return this.set.map((o,i)=>{const p=this.at(o.i);return {id:'p'+i,x:p.x-62*p.k,y:194,w:124*p.k,h:90};});};
 g.pick=function(id){const i=+id.slice(1);if(id[0]==='t')this.answer(this.tiles[i]);else if(this.set[i])this.take(this.set[i]);};

 g.update=function(dt){const rt=this.rt,sp=Math.max(0.85,rt.speed()),talk=rt.talkT>0,cu=this.cu,go=dt*560*sp;for(const k of ['glow','ringT'])if(this[k]>0)this[k]-=dt;
  if(this.note&&(this.note.t-=dt)<=0)this.note=null;if(this.moodT>0&&(this.moodT-=dt)<=0&&cu)cu.mood='calm';if(cu&&cu.hop>0)cu.hop-=dt;if(this.fix&&!talk&&(this.fix.t-=dt)<=0)this.fix=null;
  for(const o of this.set.concat(this.over?this.mine:[])){if(o.gone)o.y=Math.max(-1,o.y-dt*4);else if(o.y<0)o.y=Math.min(0,o.y+dt*3.2*sp);if(o.shake>0)o.shake-=dt;if(o.name>0)o.name-=dt;}
  if(this.up&&this.up.t<1)this.up.t=Math.min(1,this.up.t+dt*2.8*sp);
  if(this.ph==='gap'){this.w-=dt;if(this.w<=0)this.next();}
  else if(this.ph==='in'){cu.x=Math.max(this.px,cu.x-go);if(cu.x<=this.px&&!talk)this.order1();}
  else if(this.ph==='rise'){if(this.up.t>=1)this.ask();}
  else if(this.ph==='said'){if(!talk||this.quick){this.w-=dt;if(this.w<=0){if(this.quick)this.sold();else this.reply();}}}
  else if(this.ph==='reply'){if(!talk){this.w-=dt;if(this.w<=0)this.sold();}}
  else if(this.ph==='late'){if(!talk){this.w-=dt;if(this.w<=0)this.sold();}}
  else if(this.ph==='out'){if(this.up.t>=0.99)cu.x+=go;if(cu.x>720){this.cu=null;this.up=null;this.set=[];this.ph='gap';this.w=0.05;}}
  else if(this.ph==='end'){if(cu.x>this.px){cu.x=Math.max(this.px,cu.x-go);if(cu.x<=this.px){this.lines=[END];this.say([[QV,END]]);}}else if(!talk){this.w-=dt;if(this.w<=0){this.ph='done';rt.endRound();}}}
  this.auto(dt);this.fin.step(dt);};
 /* the example and the checks: the same finger moves she makes */
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.talkT>0||this.fix||this.moodT>0||this.set.some(o=>!o.gone&&o.y<0))return;const demo=rt.turn.demo;this.act+=dt;if(this.act<(demo?0.7:0.45))return;this.act=0;
  const bad=!!(rt.auto&&rt.err&&!demo&&!rt.turn.missed&&Math.random()<rt.err);
  if(this.ph==='say'){const good=this.tiles.filter(q=>q.ok),q=bad?pick(this.tiles.filter(b=>!b.ok&&!b.off)):good.find(b=>b.ok===this.T.o)||good[0];f.go([[q.x+q.w/2,q.y+q.h/2+4,0.12]],null,demo?420:680);return;}
  const o=bad?pick(this.set.filter(k=>!this.fits(k.q))):this.set.find(k=>this.fits(k.q));if(o)f.go([[this.at(o.i).x+6,246,0.12]],null,demo?420:680);};

 /* ---------- the picture ---------- */
 const smooth=(c,on)=>{c.imageSmoothingEnabled=on;if(on)c.imageSmoothingQuality='high';},put=(c,im,sx,sy,w,h,x,y,k)=>{if(im)c.drawImage(im,sx,sy,w,h,x,y,w*k,h*k);};
 g.thing=function(c,i,x,y,k){const im=pic(THINGS);if(!im)return;if(k===1){x=Math.round(x);y=Math.round(y);}smooth(c,k!==1);put(c,im,i%6*96,(i/6|0)*96,96,96,x-48*k,y-48*k,k);smooth(c,false);};
 g.person=function(c,u,x,y,k){k*=u.z||1;smooth(c,true);const X=q=>x+(q-150)*k,Y=q=>y+(q-469)*k,m=u.g==='m'?1:0,rb=pic(ROBE[u.g]);put(c,pic(BODY),m*200,0,200,272,X(50),Y(198),k);put(c,rb,u.robe*188,0,188,232,X(56),Y(210),k);if(u.fl)put(c,rb,376,464,188,232,X(56),Y(210),k);put(c,pic(HEADS),MOOD[u.mood]*180,u.r*212,180,212,X(60),Y(26),k);smooth(c,false);};
 g.figure=function(c,src,x,k,up){const im=pic(src);if(!im)return;const h=432*k;smooth(c,true);c.drawImage(im,x-im.naturalWidth*h/800,this.feet-h-up,im.naturalWidth*h/400,h);smooth(c,false);};
 g.countPic=(c,x,y)=>{const im=pic(THINGS);if(im){smooth(c,true);c.drawImage(im,310,46,52,52,x-1,y+1,20,20);smooth(c,false);}};
 g.star=function(c,x,y,r){c.fillStyle='#fafdde';c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4-Math.PI/2,q=i%2?r*0.28:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}c.fill();};
 g.draw=function(c,t){const rt=this.rt,k=this.k,cu=this.cu,talk=rt.speaking>0,guo=talk&&!(cu&&cu.qing);S.back(this,c,ROOM,{y:0,low:36});
  /* the people stand behind the table */
  c.save();c.beginPath();c.rect(-(rt.vw.l||0)-2,0,rt.vw.W+4,TOP);c.clip();this.figure(c,GUO,this.gx,k,guo?Math.abs(Math.sin(t*9))*2:Math.sin(t*1.6)*0.6);
  if(cu){const mv=this.ph==='in'||this.ph==='out'&&cu.x>this.px||this.ph==='end'&&cu.x>this.px,st=mv?Math.abs(Math.sin(cu.x/16))*4:Math.sin(t*2)*0.6;if(cu.qing)this.figure(c,QING,cu.x,k,st+(talk?Math.abs(Math.sin(t*9))*1.5:0));else this.person(c,cu,cu.x,this.feet-st-L.hopY(cu.hop),k);}
  c.restore();const cr=pic(CORNER);if(cr){c.imageSmoothingEnabled=false;c.drawImage(cr,496,0);}
  const tw=t%4.6;if(tw<0.5||this.ringT>2.6)this.star(c,592,180,2+5*Math.sin(Math.min(1,(this.ringT>2.6?t*2%1:tw/0.5))*Math.PI));
  /* the pieces on their silk */
  const pd=pic(PAD),lit=this.glow>0&&this.ph==='pick';this.set.forEach(o=>{const p=this.at(o.i),a=Math.max(0,1+o.y),dy=o.gone?0:-14*(1-a),sx=o.shake>0?Math.sin(o.shake*36)*5:0;if(a<=0)return;c.save();c.globalAlpha=a;const x=p.x+sx,y=234+dy;
   c.globalAlpha=a*0.3;c.fillStyle='#1c0508';c.beginPath();c.ellipse(p.x+3,280,64*p.k,8,0,0,7);c.fill();c.globalAlpha=a;if(pd){smooth(c,p.k!==1);put(c,pd,0,0,128,76,Math.round(x-64*p.k),Math.round(250+dy-38*p.k),p.k);}
   if(lit&&this.fits(o.q)){c.globalAlpha=0.5+0.3*Math.sin(t*8);c.fillStyle='#ffe98a';c.beginPath();c.ellipse(x,y+4,56*p.k,50*p.k,0,0,7);c.fill();c.globalAlpha=a;}this.thing(c,o.q.i,x,y,p.k);c.restore();});
  this.set.forEach(o=>{if(o.name>0)plate(c,nameOf(o.q),Math.max(130,Math.min(500,this.at(o.i).x)),276);});
  /* the chosen one, held up in the light between them; at the end it goes with the customer */
  const u=this.up;if(u){const b=this.big(),q=u.t*u.t*(3-2*u.t);if(u.sold){const x1=cu?cu.x-4:this.px,x=u.x0+(x1-u.x0)*q,y=u.y0+(158-u.y0)*q-Math.sin(q*3.14)*14;c.save();if(q>0.98){c.beginPath();c.rect(-20,0,700,TOP);c.clip();}this.thing(c,u.q.i,x,y,u.k0+(0.5-u.k0)*q);c.restore();if(cr&&x>490){c.imageSmoothingEnabled=false;c.drawImage(cr,496,0);}}
   else{const x=u.x0+(b.x-u.x0)*q,y=u.y0+(b.y-u.y0)*q+Math.sin(t*2.4)*1.5*q;c.globalAlpha=0.55*q;c.fillStyle='#fff3cf';c.beginPath();c.ellipse(x,y,66,56,0,0,7);c.fill();c.globalAlpha=0.5*q;c.beginPath();c.ellipse(x,y,54,46,0,0,7);c.fill();c.globalAlpha=1;this.thing(c,u.q.i,x,y,u.k0+(1.12-u.k0)*q);}}
  if(this.over)this.rows(c,t);this.talk(c,t);this.fin.draw(c);};
 /* what she likes and what she doesn't, by her own answers */
 g.rows=function(c,t){const a=this.mine,yes=a.filter(m=>m.like).length,n=a.length,gap=Math.min(74,440/Math.max(1,n)),both=yes&&yes<n?26:0,w=n*gap+both,x0=318-w/2+gap/2;a.forEach((m,i)=>{const o=Math.max(0,1+m.y);if(o<=0)return;c.globalAlpha=o;this.thing(c,m.q.i,x0+i*gap+(m.like?0:both),226-12*(1-o)+(m.like?Math.sin(t*3+i)*1.5:0),0.76);c.globalAlpha=1;});
  if(yes)plate(c,'I like it.',x0+(yes-1)*gap/2,270);if(yes<n)plate(c,"I don't like it.",x0+both+(yes+n-1)*gap/2,270);};
 g.talk=function(c,t){const rt=this.rt,turn=rt.turn,y=44+this.top,x=122,cu=this.cu;
  if(this.note)S.beside(c,rt,{x,side:'left',y,lines:[{s:this.note.s}],shown:true,ty:16,p:this.live()&&!turn.demo?S.left(rt):null});
  else if(this.ph==='pick'&&this.lines){const show=rt.written(turn)||!!turn.hint;S.beside(c,rt,{x,side:'left',y,lines:this.lines.map(s=>({s})),shown:show,p:turn.demo?null:S.left(rt),ty:show?26:16});}
  else if(this.ph==='say')S.beside(c,rt,{x,side:'left',y,lines:[{s:this.q}],shown:this.level===1||rt.written(turn)||!!turn.hint,p:turn.demo?null:S.left(rt),ty:16});
  else if(this.ph==='end'&&this.lines)S.beside(c,rt,{x:cu.x-48,side:'right',y:y+8,lines:[{s:END}],shown:true,ty:20});
  this.tiles.forEach(q=>{const on=this.ph==='said'&&!q.dim||this.fix&&this.fix.q===q,off=q.off||q.dim,dn=this.fin.down&&P.inBox(q,this.fin.x,this.fin.y)?2:0;panel(c,q.x,q.y+dn,q.w,q.h,on?'#fff0a0':off?'#d9c7b4':'#fff4dc',{line:on?'#c9740c':INK,foot:on?'#e5b43a':'#e2c48f',flat:!!off});text(c,q.s,q.x+q.w/2,q.y+dn+q.h/2-1,this.fz,off?'#94826e':INK,'center');if(q.off&&!q.ok)R(c,q.x+12,q.y+q.h/2-2,q.w-24,2,'#b0282e');});
  if(this.fix&&!this.fix.q)plate(c,this.fix.s,318,190);};
 /* every line this game can say, for the voice list (game/tools/minigame-lines.js) */
 g.allLines=function(){const out=[],G=s=>out.push([GV,s]);['She','He'].forEach(p=>{Object.keys(WANT).forEach(k=>{if(p==='She'||HIS.indexOf(k)>=0)G(want(p,k));});Object.keys(MANY).forEach(m=>{G(likes(p,MANY[m]));G(hates(p,MANY[m]));});COL.forEach(x=>{G(likes(p,x));G(hates(p,x));});G(BAD[p]);});COL.forEach(x=>G(not(x)));[GOOD,BAD2,ASK,YOU,RING].forEach(G);Object.keys(SAY).forEach(k=>out.push([ME,SAY[k]]));out.push([QV,END]);return out;};
 return g;
});
})();
