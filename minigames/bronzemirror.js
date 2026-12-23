/* EnglishTown mini-game: The Mirror (May, Bianjing 1102; Mistress Ye's tailor shop). Plan: plans/05-may/mini-games.md, game 5.
   Someone comes in and says what they like: "I like blue, but I don't like this blue. It's too dark." She takes the right robe
   off the rail and gives it to them (drag it over, or tap it). They look into the bronze mirror, and everybody is polite:
   "It's nice. I like it." But the mirror shows the face. Mistress Ye asks "Does she like it?", and she says what she sees:
   "She likes it." or "She doesn't like it." Then: "You don't like it. I can see it." "You're right! It's too long." and she
   finds the robe they really like. The words never tell, only the face does.
   Mistakes that cost a heart (once a question): a robe with something they don't like, the wrong face, a broken sentence
   ("She like it.", "She don't like it.", "He" for a woman).
   Levels: 1 three robes, two sentences, the face stays unhappy; 2 four robes, "but", the face shows for a moment and then
   smiles; 3 five robes, voice only, two things they don't like first, only a flash of the true face.
   Robes are drawn from four things (colour, light or dark, long or short, flowers), so every customer is new.
   Pictures: scene-tailor, item-mirror-* (tools/draft/bianjing/item_bronzemirror.py, which says what is in each cell).
   Needs minigames.js, parts.js and stage.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,plate,INK,GOLD,RED}=P;
const A='assets/may/item-mirror-',ROOM='assets/may/scene-tailor.png',HEADS=A+'heads.png',BODY=A+'body.png',ROBE={w:A+'w.png',m:A+'m.png'},BACK=A+'back.png',FRAME=A+'frame.png',GLASS=A+'glass.png',RACK=A+'rack.png',YE='assets/characters/figure-bj-ye.png',HER='assets/characters/face-bj-her.png';
const YEV='yip',ME='nar',MOOD={calm:0,happy:1,polite:2,sad:3,oh:4,back:5};
/* who comes: the row in the heads picture, robes for a woman or a man, how big, their voice */
const WHO=[{r:0,g:'m',v:'bjm1'},{r:1,g:'w',v:'bjw1'},{r:2,g:'w',v:'bjw2'},{r:3,g:'m',v:'bjm3'},{r:4,g:'w',v:'bjkid',z:0.86},{r:5,g:'m',v:'bjm1'}];
const COL=['red','blue','green','yellow','purple'],DARK={red:5,blue:6,green:7};
/* ---------- what people say ---------- */
const like=c=>'I like '+c+'.',hate=c=>"I don't like "+c+'.',but=c=>'I like '+c+", but I don't like this "+c+'.';
const LEN={long:'I want to try a long one.',short:'I want to try a short one.'},FLY='I like flowers.',FLN="I don't like flowers.",BFL="But I don't like flowers.",TOO={dark:"It's too dark.",long:"It's too long.",short:"It's too short."};
const NICE=["It's nice. I like it.","It's fine, really.","It's beautiful. Thank you."],SHY="Oh! It's too beautiful for me!",YES='I really like it! Thank you!',TRUE="You're right! I don't like it.";
const HI=['Hello! What do you want to try?','Hello! What do you like?'],THIS='Do you want to try this one?',SEE={no:"You don't like it. I can see it.",yes:'You like it. I can see it!'};
const DOES=p=>'Does '+p.toLowerCase()+' like it?',LOOK='Look at the face in the mirror!',MORE='I have forty more!',END='Good work! You have good eyes.';
const right=(p,y)=>p+(y?' likes it.':" doesn't like it.");
/* what is said about a robe, and which robes fit it */
const RULE={
 like:c=>({w:c,say:[like(c)],why:like(c),ok:r=>r.c===c}),
 hate:c=>({w:c,no:1,say:[hate(c)],why:hate(c),ok:r=>r.c!==c}),
 len:l=>({w:l,say:[LEN[l]],why:LEN[l],ok:r=>r.l===l}),
 fl:y=>({w:'flower',no:!y,say:[y?FLY:FLN],why:y?FLY:FLN,ok:r=>r.f===y}),
 but:()=>({w:'flower',no:1,say:[BFL],why:FLN,ok:r=>!r.f}),
 dark:c=>({w:c,no:1,say:[but(c),TOO.dark],why:but(c),ok:r=>r.c===c&&!r.d,this:c})};
const ALL=[];COL.forEach(c=>[0,1].forEach(d=>{if(!d||DARK[c])['long','short'].forEach(l=>[false,true].forEach(f=>ALL.push({c,d:!!d,l,f})));}));
const same=(a,b)=>a.c===b.c&&a.d===b.d&&a.l===b.l&&a.f===b.f,cell=r=>r.d?DARK[r.c]:COL.indexOf(r.c),nameOf=r=>'a '+r.l+' '+r.c+' robe'+(r.f?' with flowers':'');

MiniGames.titles.bronzemirror='The Mirror';
MiniGames.register('bronzemirror',function(){
 const g={view:{minH:288},voice:YEV,rulebook:true,controls:'tap',outro:true,capX:360,clock:[0,16,15,14],cfg:{warm:2,rush:8},minWords:7,maxWords:12,title:'THE MIRROR',
  card:{host:'Mistress Ye',face:'assets/characters/face-bj-ye.png',goal:'Find a robe they like. Then look at the face!'}};
 g.makeWords=function(list,ctx,opts){this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));const known=(ctx&&ctx.known||[]).map(String);
  return ['like','do','try','long','short','flower'].concat(COL).map(id=>{const w=Object.assign({},S.word(id)||{id,t:id});w.isNew=known.length?known.indexOf(id)<0:/^(like|do|try)$/.test(id);if(w.pic!==true)w.draw=S.hearIcon;return w;});};
 g.init=function(rt){this.rt=rt;S.preload([ROOM,HEADS,BODY,ROBE.w,ROBE.m,BACK,FRAME,GLASS,RACK,YE,HER]);this.fin=new S.Finger(this);this.rail=[];this.cu=null;this.ph='gap';this.w=0.3;this.zoom=0;this.held=null;this.fly=null;this.line=null;this.tiles=[];this.me=null;this.ye=null;this.act=0;this.n=0;this.bag=[];this.last=null;this.glint=0;this.over=false;
  /* one question is one token: which one it is (a robe, a face, a second robe) the customer decides */
  const demo=!!(rt.dir.q[0]&&rt.dir.q[0].demo),n=[0,10,11,12][this.level],W=rt.words[0],q=[];if(demo)q.push({word:W,demo:true,phase:'show',pic:true,text:true});for(let i=0;i<n;i++)q.push({word:W,phase:i<2?'warm':'rush',pic:false,text:i<2});rt.dir.q=q;this.onView(rt.vw);};
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),ex=Math.max(0,Math.min(200,fl-288));this.top=v.top||0;this.k=0.5+ex*0.0012;this.feet=Math.round(fl-5-ex*0.3);this.px=446-Math.round(ex*0.04);
  this.pole=Math.round(107+this.top+ex*0.24);this.rx=97;this.rw=292-Math.round(ex*0.05);
  /* the close look */
  this.z=1+ex*0.0019;this.mx=432;this.my=Math.round(-4+this.top+ex*0.12);this.bh=fl>400?56:46;this.by=fl-this.bh-(fl>400?16:6);this.lay();};
 g.say=function(parts){S.speak(this.rt,parts,this.rt.turn&&this.rt.turn.slow||this.rt.dir.slow);};
 g.wd=function(id){return this.rt.words.find(w=>w.id===id)||this.rt.words[0];};
 g.he=function(){return this.cu.g==='m'?'He':'She';};

 /* ---------- who comes, and which robes hang there ---------- */
 g.left=function(){const d=this.rt.dir;return d.q.filter(x=>!x.demo).length+(d.finale?0:1);};
 g.rules=function(){const lv=this.level,c=shuffle(COL.slice()),l=pick(['long','short']),dk=pick(Object.keys(DARK)),fl=Math.random()<0.5,K=RULE;
  if(lv===1)return pick([()=>[K.like(c[0]),K.len(l)],()=>[K.hate(c[0]),K.len(l)],()=>[K.hate(c[0]),K.hate(c[1])],()=>[K.like(c[0]),K.fl(fl)],()=>[K.hate(c[0]),K.fl(true)]])();
  if(lv===2)return pick([()=>[K.like(c[0]),K.but(),K.len(l)],()=>[K.dark(dk),K.len(l)],()=>[K.dark(dk),K.fl(fl)],()=>[K.hate(c[0]),K.fl(true),K.len(l)]])();
  return pick([()=>[K.hate(c[0]),K.hate(c[1]),K.fl(true)],()=>[K.hate(c[0]),K.fl(false),K.len(l)],()=>[K.dark(dk),K.fl(false),K.len(l)],()=>[K.hate(c[0]),K.hate(c[1]),K.len(l)]])();};
 /* n robes, only one of them fits every rule; each of the others breaks one rule if it can */
 g.racks=function(rules,n,must){const fit=ALL.filter(r=>rules.every(q=>q.ok(r))),easy=this.level===1&&Math.random()<0.75?fit.filter(r=>!r.d):fit,T=must||pick(easy.length?easy:fit);if(!T)return null;const out=[T],add=r=>{if(r&&out.length<n&&!out.some(o=>same(o,r)))out.push(r);};
  shuffle(rules.slice()).forEach(q=>{const near=ALL.filter(r=>!q.ok(r)&&rules.every(p=>p===q||p.ok(r)));if(q.this)add(near.find(r=>r.d&&r.l===T.l&&r.f===T.f)||near.find(r=>r.d));add(pick(near));});
  shuffle(ALL.filter(r=>!rules.every(q=>q.ok(r))&&(this.level>1||!r.d))).forEach(add);return {T,out};};
 /* what they don't say at first: the first robe is nice, but ... */
 g.secret=function(rules,T){const has=k=>rules.some(q=>k.indexOf(q.w)>=0),o=[];if(!has(['long','short']))o.push({w:T.l,no:1,say:[TOO[T.l]],why:TOO[T.l],ok:r=>r.l!==T.l});if(!has(['flower'])&&T.f)o.push({w:'flower',no:1,say:[FLN],why:FLN,ok:r=>!r.f});if(T.d&&!rules.some(q=>q.this))o.push({w:T.c,no:1,say:[TOO.dark],why:TOO.dark,ok:r=>!r.d});return pick(o);};
 g.newCustomer=function(demo){const lv=this.level,n=this.left();let i;if(!this.bag.length)this.bag=shuffle(WHO.slice()).filter(w=>w!==this.last);const w=this.last=this.bag.pop();
  /* U: it is not right, a second robe follows (3 questions); H: they love it (2); D: only a robe (1) */
  let type=demo?'U':n<=1?'D':n===2?'H':n===3?'U':n===4?'H':Math.random()<(this.lastU?0.45:0.75)?'U':'H';this.lastU=type==='U';
  const cnt=[0,3,4,5][lv];let b=null,rules,x;for(i=0;i<300&&!b;i++){rules=demo?[RULE.like('blue'),RULE.len('long')]:this.rules();const q=this.racks(rules,cnt,demo?{c:'blue',d:false,l:'long',f:true}:null);if(!q||q.out.length<cnt)continue;x=null;if(type==='U'){x=this.secret(rules,q.T);if(!x)continue;if(!ALL.some(r=>rules.concat(x).every(p=>p.ok(r))))continue;}b=q;}
  this.cu=Object.assign({},w,{type,rules,secret:x,T:b.T,on:null,mood:'calm',x:-70,step:'dress',shake:0,hop:0,polite:null});this.railG=w.g;this.hang(b.out);this.lines=rules.reduce((a,q)=>a.concat(q.say),[]);};
 g.hang=function(list){const n=this.nr=list.length;this.rail=shuffle(list).map((r,i)=>({r,i,x:0,y:-1.2-i*0.18,shake:0,name:0}));this.kr=[0,0,0.62,0.62,0.55,0.5][n]*(1+(this.k-0.5)*1.6);};
 g.slot=function(i){const n=Math.max(1,this.nr|0),gap=this.rw/n;return this.rx+gap*(i+0.5);};

 /* ---------- one question after the other ---------- */
 g.token=function(id){const d=this.rt.dir;if(d.q.length)d.q[0].word=this.wd(id);const t=this.rt.nextTurn();if(t&&t.phase==='finale'&&!t.kept){d.met=d.met.filter(w=>w!==t.word||d.miss[w.id]);t.word=this.wd(id);if(d.met.indexOf(t.word)<0)d.met.push(t.word);}return t;};
 g.next=function(){const rt=this.rt;if(rt.ending)return;const d=rt.dir;
  if(!this.cu){if(!this.left()&&!(d.q[0]&&d.q[0].demo)){this.finish();return;}const demo=!!(d.q[0]&&d.q[0].demo);this.newCustomer(demo);this.ph='in';this.n++;this.line=null;this.me={s:HI[this.n%2]};this.say([[ME,this.me.s]]);if(demo)this.token(this.cu.rules[0].w);return;}};
 g.live=function(){const t=this.rt.turn;return (this.ph==='dress'||this.ph==='judge')&&!!t&&!t.done&&!(this.rt.lockT>0)&&!this.rt.ending;};
 g.startDress=function(){const rt=this.rt,cu=this.cu;if(!(rt.turn&&rt.turn.demo&&!rt.turn.done)){const q=pick(cu.rules.filter(r=>COL.indexOf(r.w)>=0))||cu.rules[0];if(!this.token(cu.step==='again'?cu.secret.w:q.w)){this.finish();return;}}
  this.me=null;this.ph='dress';this.act=0;const t=rt.turn;this.line={s:this.lines};if(this.lines.length>2)S.moreTime(t,1.2);t.said=this.lines.join(' ');this.say(this.lines.map(s=>[cu.v,s]));this.point();};
 /* "this blue": the robe they mean moves */
 g.point=function(){const q=this.cu.rules.find(r=>r.this);if(q&&this.cu.step!=='again'){const k=this.rail.find(o=>o.r.d&&o.r.c===q.this);if(k)k.shake=1.6;}};
 g.fits=function(r){const cu=this.cu;return cu.rules.every(q=>q.ok(r))&&(cu.step!=='again'||cu.secret.ok(r));};
 g.give=function(o){const rt=this.rt,t=rt.turn,cu=this.cu;if(this.ph!=='dress'||!this.live())return;this.held=null;const x=this.px,y=this.feet-250*this.k;
  if(!this.fits(o.r)){const q=cu.rules.concat(cu.step==='again'?cu.secret:[]).find(p=>!p.ok(o.r));rt.fxWrong(x,y);if(!t.missed)rt.markMiss();rt.test(q.w,false);if(q.no)rt.test('do',false);cu.shake=0.7;cu.mood='sad';this.moodT=1.5;o.shake=0.6;o.name=2;o.back=0.9;this.warn={s:q.why,t:2.2};this.say([[cu.v,q.why]]);return;}
  if(!t.missed&&!t.demo){rt.test('like',true);rt.test('try',true);}
  Sound.place();this.rail=this.rail.filter(k=>k!==o);const p={x:o.dx!=null?o.dx:this.slot(o.i),y:o.dy!=null?o.dy:this.pole};this.fly={r:o.r,x:p.x,y:p.y,t:0};this.ph='on';this.line=null;this.me={s:THIS};this.say([[ME,THIS]]);cu.mood='calm';
  if(!t.demo){rt.fxRight(x,y);if(t.special&&(cu.type==='D'||cu.step==='again'))rt.fxHearts(x,y-20);rt.endTurn();}else{Sound.right(0);rt.parts.push(new P.FX.Mark(x,y,true));}};
 /* in front of the mirror: the true face, the polite words, the question */
 g.look=function(){const rt=this.rt,cu=this.cu,lv=this.level;this.me=null;const glad=cu.step==='again'||cu.type!=='U';cu.glad=glad;cu.mood=glad?'happy':'sad';this.pop=0.25;this.glint=0.9;this.sting(glad);
  if(cu.step==='again'||cu.type==='D'){this.ph='love';this.w=0.9;this.words={s:YES};this.say([[cu.v,YES]]);rt.fxHearts(this.mx,this.my+100*this.z);return;}
  this.ph='face';this.w=[0,1.1,1.1,0.75][lv]/(rt.turn&&rt.turn.demo?0.7:1);this.words=null;this.q=null;};
 g.sting=function(ok){const T=Sound;if(ok){T.tone(784,0.12,'triangle',0.08);T.tone(1047,0.14,'triangle',0.08,null,0.09);T.tone(1319,0.2,'triangle',0.07,null,0.18);}else{T.tone(392,0.22,'triangle',0.09,350);T.tone(330,0.4,'triangle',0.09,250,0.2);}};
 g.after=function(){const cu=this.cu,lv=this.level;return cu.glad?(lv===3?'calm':'happy'):lv===1?'sad':'polite';};
 g.speakUp=function(){const cu=this.cu;cu.mood=this.after();this.words={s:cu.glad&&this.level>1&&Math.random()<0.35?SHY:pick(NICE)};this.ph='words';this.w=0.25;this.say([[cu.v,this.words.s]]);};
 g.startJudge=function(){const rt=this.rt,cu=this.cu,p=this.he(),o=p==='He'?'She':'He',y=cu.glad,lv=this.level;if(!(rt.turn.demo&&!rt.turn.done)){if(!this.token(y?'like':'do')){this.finish();return;}S.moreTime(rt.turn,0.8);}
  const slip=y?[p+' like it.',p+' is like it.']:[p+" don't like it.",p+' not like it.',p+" doesn't likes it."],R1=right(p,y),t=[{s:R1,ok:1},{s:right(p,!y),face:1}].concat({s:pick(slip)},lv>1?{s:right(o,y)}:[]);
  this.R=R1;this.tiles=shuffle(t).map(q=>Object.assign(q,{off:0}));this.lay();this.q={s:DOES(p)};this.ph='judge';this.act=0;this.glow=0;rt.turn.said=this.q.s;this.say([[YEV,this.q.s]]);};
 g.lay=function(){const c=this.rt&&this.rt.c;if(!c||!this.tiles||!this.tiles.length)return;const z=this.fz=this.bh>50?18:16,ws=this.tiles.map(q=>textW(c,q.s,z)+26),gap=8,sum=ws.reduce((a,b)=>a+b+gap,-gap),k=Math.min(1,624/sum);let x=320-sum*k/2;this.tiles.forEach((q,i)=>{q.x=Math.round(x);q.w=Math.floor(ws[i]*k);q.y=this.by;q.h=this.bh;x+=(ws[i]+gap)*k;});};
 g.answer=function(q){const rt=this.rt,t=rt.turn,cu=this.cu,x=q.x+q.w/2,y=q.y;if(this.ph!=='judge'||!this.live()||q.off)return;
  if(!q.ok){rt.fxWrong(x,y);if(!t.missed)rt.markMiss();q.off=1;rt.test('like',false);if(q.face){/* she read the words, not the face */cu.mood=cu.glad?'happy':'sad';this.pop=0.25;this.glint=0.9;this.moodT=1.8;this.q={s:LOOK};this.say([[YEV,LOOK]]);}
   else{rt.test('do',false);this.fix={s:this.R,q};this.q={s:this.R};this.say([[YEV,this.R]]);}return;}
  this.solved(x,y);};
 g.solved=function(x,y){const rt=this.rt,t=rt.turn,cu=this.cu;rt.fxRight(x,y);if(!t.missed&&!t.demo){rt.test('like',true);if(!cu.glad)rt.test('do',true);}rt.endTurn();this.tell();};
 g.tell=function(){const cu=this.cu,s=cu.glad?SEE.yes:SEE.no;this.fix=null;this.tiles=[];this.words=null;this.q=null;this.me={s};this.ph='told';this.w=0.35;cu.mood=cu.glad?'happy':'oh';this.pop=0.25;this.say([[ME,s]]);};
 g.reply=function(){const cu=this.cu,rt=this.rt;this.me=null;this.ph='true';this.w=0.4;if(cu.glad){cu.mood='happy';this.words={s:YES};this.say([[cu.v,YES]]);rt.fxHearts(this.mx,this.my+100*this.z);}else{cu.mood='polite';this.pop=0.25;const s=cu.secret.say[0];this.words={s:TRUE,s2:s};this.say([[cu.v,TRUE],[cu.v,s]]);}};
 g.onHear=function(){const cu=this.cu;if(!cu)return;if(this.ph==='dress'){this.say(this.lines.map(s=>[cu.v,s]));this.point();}else if(this.ph==='judge')this.say([[cu.v,(this.words||{s:NICE[0]}).s],[YEV,DOES(this.he())]]);};
 g.onHint=function(){const rt=this.rt;if(!this.live())return;if(!rt.turn.hint){rt.turn.hint=true;Sound.pop();if(!rt.turn.demo)rt.ctx.hints=(rt.ctx.hints|0)+1;}this.glow=4;if(this.ph==='judge'){this.cu.mood=this.cu.glad?'happy':'sad';this.moodT=3;this.glint=0.9;}else this.onHear();};
 g.onTimeUp=function(turn){const rt=this.rt,cu=this.cu;this.fin.stop();this.held=null;
  if(this.ph==='dress'){const o=this.rail.find(k=>this.fits(k.r));rt.endTurn(turn);if(!o)return;this.rail=this.rail.filter(k=>k!==o);this.fly={r:o.r,x:this.slot(o.i),y:this.pole,t:0};this.ph='on';this.line=null;this.me={s:THIS};this.say([[ME,THIS]]);}
  else if(this.ph==='judge'){rt.endTurn(turn);cu.mood=cu.glad?'happy':'sad';this.q={s:this.R};this.tiles.forEach(q=>{q.off=!q.ok;});this.ph='late';this.w=1.1;this.say([[YEV,this.R]]);}};
 g.finish=function(){if(this.over)return;this.over=true;this.ph='end';this.w=0.6;this.ye={s:END};this.line=this.me=this.words=null;this.say([[YEV,END]]);};
 g.newRail=function(){const cu=this.cu,q=this.racks(cu.rules.concat(cu.secret),[0,3,4,5][this.level]);cu.step='again';if(q){let o=q.out;if(!o.some(r=>same(r,cu.T))){const j=o.findIndex(r=>r!==q.T);o[j]=cu.T;}this.hang(o);}this.lines=cu.rules.map(r=>r.this?r.why:r.say[0]).concat(cu.secret.say);cu.on=null;};

 /* ---------- her hand ---------- */
 g.robeAt=function(x,y){let b=null,bd=this.rw/this.nr/2+6;if(y<this.pole-8||y>this.pole+215*this.kr)return null;this.rail.forEach(o=>{const d=Math.abs(x-this.slot(o.i));if(d<bd){bd=d;b=o;}});return b;};
 g.onDown=function(x,y){if(!this.live())return false;if(this.ph==='judge'){const q=this.tiles.find(b=>P.inBox(b,x,y,4));if(q){this.answer(q);return true;}return false;}
  const o=this.robeAt(x,y);if(!o||o.back>0)return false;this.held={o,x,y,sx:x,sy:y,far:0};Sound.pop();return true;};
 g.onMove=function(x,y){const h=this.held;if(!h)return;h.x=x;h.y=y;h.far=Math.max(h.far,Math.hypot(x-h.sx,y-h.sy));};
 g.onUp=function(x,y,cancel){const h=this.held;this.held=null;if(!h||cancel)return;const o=h.o,up=this.rt.isAuto()?0:S.holdY();o.dx=x;o.dy=y-up-70*this.kr;if(h.far<10){o.dx=o.dy=null;this.give(o);}else if(x>this.px-72)this.give(o);};
 g.targets=function(){if(!this.live())return [];if(this.ph==='judge')return this.tiles.map((q,i)=>({id:'t'+i,x:q.x,y:q.y,w:q.w,h:q.h})).filter((q,i)=>!this.tiles[i].off);const w=Math.min(84,this.rw/this.nr-4);return this.rail.map((o,i)=>({id:'r'+i,x:this.slot(o.i)-w/2,y:this.pole-4,w,h:160*this.kr}));};
 g.pick=function(id){const i=+id.slice(1);if(id[0]==='t')this.answer(this.tiles[i]);else if(this.rail[i])this.give(this.rail[i]);};

 g.update=function(dt){const rt=this.rt,sp=Math.max(0.8,rt.speed()),talk=rt.talkT>0,cu=this.cu;for(const k of ['glow','glint','pop'])if(this[k]>0)this[k]-=dt;
  if(this.moodT>0&&(this.moodT-=dt)<=0&&cu)cu.mood=this.ph==='judge'?this.after():'calm';if(this.warn&&(this.warn.t-=dt)<=0)this.warn=null;if(cu){if(cu.shake>0)cu.shake-=dt;if(cu.hop>0)cu.hop-=dt;}
  if(this.fix&&!talk&&!(rt.lockT>0)){this.fix.w=(this.fix.w||0)+dt;if(this.fix.w>0.6){this.fix=null;this.q={s:DOES(this.he())};}}else if(this.ph==='judge'&&this.q&&this.q.s===LOOK&&!talk&&!(this.moodT>0))this.q={s:DOES(this.he())};
  const e=1-Math.pow(0.003,dt*sp);for(const o of this.rail){if(o.gone){o.y=Math.max(-1,o.y-dt*2.2);continue;}if(o.y<0)o.y=Math.min(0,o.y+dt*3.4*sp);if(o.shake>0)o.shake-=dt;if(o.name>0)o.name-=dt;if(o.back>0){o.back-=dt;continue;}if(o.dx!=null&&!(this.held&&this.held.o===o)){const sx=this.slot(o.i);o.dx+=(sx-o.dx)*e;o.dy+=(this.pole-o.dy)*e;if(Math.hypot(o.dx-sx,o.dy-this.pole)<2)o.dx=o.dy=null;}}
  const close=this.ph==='zoom'||this.ph==='face'||this.ph==='words'||this.ph==='judge'||this.ph==='told'||this.ph==='true'||this.ph==='love'||this.ph==='late';this.zoom+=(close?1:-1)*dt*2.3*sp;this.zoom=Math.max(0,Math.min(1,this.zoom));
  if(this.ph==='gap'){this.w-=dt;if(this.w<=0&&this.zoom<=0)this.next();}
  else if(this.ph==='in'){cu.x+=(dt*430*sp);if(cu.x>=this.px){cu.x=this.px;if(!talk)this.startDress();}}
  else if(this.ph==='on'){const f=this.fly;if(f){f.t+=dt*3.2*sp;if(f.t>=1){this.fly=null;cu.on=f.r;cu.hop=0.3;rt.poof(this.px,this.feet-130*this.k);this.w=0.35;}}else{this.w-=dt;if(this.w<=0&&!talk){this.ph='zoom';this.me=null;cu.mood='calm';}}}
  else if(this.ph==='zoom'){if(this.zoom>=1)this.look();}
  else if(this.ph==='face'){this.w-=dt;if(this.w<=0)this.speakUp();}
  else if(this.ph==='words'){if(!talk){this.w-=dt;if(this.w<=0)this.startJudge();}}
  else if(this.ph==='late'){if(!talk){this.w-=dt;if(this.w<=0)this.tell();}}
  else if(this.ph==='told'){if(!talk){this.w-=dt;if(this.w<=0)this.reply();}}
  else if(this.ph==='true'){if(!talk){this.w-=dt;if(this.w<=0){this.words=null;if(cu.type==='U'&&!(this.wasDemo())){this.newRail();this.ph='back';if(!this.forty&&this.level>0){this.forty=1;this.ye={s:MORE,t:1.8};this.say([[YEV,MORE]]);}cu.mood='calm';}else this.leave();}}}
  else if(this.ph==='back'){if(this.zoom<=0&&!talk&&this.rail.every(o=>o.y>=0))this.startDress();}
  else if(this.ph==='love'){if(!talk){this.w-=dt;if(this.w<=0){this.words=null;this.leave();}}}
  else if(this.ph==='out'){if(this.zoom<=0.3)cu.x+=dt*430*sp;if(cu.x>720){this.cu=null;this.ph='gap';this.w=0.1;}}
  else if(this.ph==='end'){if(!talk&&this.zoom<=0){this.w-=dt;if(this.w<=0){this.ph='done';rt.endRound();}}}
  if(this.ye&&this.ye.t&&(this.ye.t-=dt)<=0)this.ye=null;
  this.auto(dt);this.fin.step(dt);};
 g.wasDemo=function(){return !!(this.rt.turn&&this.rt.turn.demo);};
 g.leave=function(){this.ph='out';this.rail.forEach(o=>{o.gone=1;});this.cu.mood='happy';};
 /* the example and the checks: the same finger moves she makes */
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.talkT>0||this.fix||this.moodT>0||this.rail.some(o=>o.y<0||o.dx!=null))return;const demo=rt.turn.demo;this.act+=dt;if(this.act<(demo?0.7:0.45))return;this.act=0;
  const bad=!!(rt.auto&&rt.err&&!demo&&!rt.turn.missed&&Math.random()<rt.err);
  if(this.ph==='judge'){const q=bad?pick(this.tiles.filter(b=>!b.ok&&!b.off)):this.tiles.find(b=>b.ok);f.go([[q.x+q.w/2,q.y+q.h/2+4,0.12]],null,demo?380:640);return;}
  const o=bad?pick(this.rail.filter(k=>!this.fits(k.r))):this.rail.find(k=>this.fits(k.r));if(!o)return;const x=this.slot(o.i),y=this.pole+76*this.kr;f.x=x-30;f.y=y+40;f.go([[x,y,0.15],[this.px-20,this.feet-150*this.k,0.18]],null,demo?360:560);};

 /* ---------- the picture ---------- */
 const put=(c,im,sx,sy,w,h,x,y,k)=>{if(im)c.drawImage(im,sx,sy,w,h,x,y,w*k,h*k);};
 const smooth=(c,on)=>{c.imageSmoothingEnabled=on;if(on)c.imageSmoothingQuality='high';};
 g.robe=function(c,q,r,x,y,k){const im=pic(ROBE[q]),s=r.l==='short'?1:0;put(c,im,cell(r)*188,s*232,188,232,x-94*k,y,k);if(r.f)put(c,im,(2+s)*188,464,188,232,x-94*k,y,k);};
 g.hung=function(c,q,r,x,y,k,a){smooth(c,true);const t=y-14*k;c.save();if(a){c.translate(x,y);c.rotate(a);c.translate(-x,-y);}put(c,pic(ROBE[q]),(r.l==='short'?1:0)*188,464,188,232,x-94*k,t,k);this.robe(c,q,r,x,t,k);c.restore();smooth(c,false);};
 /* a whole person on the board of item_bronzemirror.py: feet at y */
 g.person=function(c,u,x,y,k,mood,back){k*=u.z||1;smooth(c,true);const X=q=>x+(q-150)*k,Y=q=>y+(q-469)*k,m=u.g==='m'?1:0;
  if(back){if(u.on){put(c,pic(BACK),cell(u.on)*188,m*180,188,180,X(56),Y(210),k);if(u.on.f)put(c,pic(BACK),8*188,m*180,188,180,X(56),Y(210),k);}put(c,pic(HEADS),900,u.r*212,180,212,X(60),Y(26),k);}
  else{put(c,pic(BODY),m*200,0,200,272,X(50),Y(198),k);if(u.on)this.robe(c,u.g,u.on,x,Y(210),k);put(c,pic(HEADS),MOOD[mood]*180,u.r*212,180,212,X(60),Y(26),k);}smooth(c,false);};
 g.countPic=(c,x,y)=>{const im=pic(ROBE.w);if(im){smooth(c,true);c.drawImage(im,188,0,188,232,x-1,y+1,18,22);smooth(c,false);}};
 g.draw=function(c,t){const rt=this.rt,z=this.zoom,v=rt.vw;const e=z*z*(3-2*z);
  if(e<1){c.save();S.back(this,c,ROOM,{y:0,low:40});if(e>0){const s=1+e*1.4,ox=552,oy=150;c.translate(ox-(ox-this.mx)*e,oy);c.scale(s,s);c.translate(-ox,-oy);c.drawImage(this._back.cv,-v.l,0,v.W,v.H);}this.shop(c,t);c.restore();}
  if(e>0.45){c.save();c.globalAlpha=Math.min(1,(e-0.45)/0.4);if(c.globalAlpha<1){const cv=this._mix||(this._mix=document.createElement('canvas')),W=c.canvas.width,H=c.canvas.height;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;}const q=cv.getContext('2d');q.setTransform(c.getTransform());this.close(q,t);c.setTransform(1,0,0,1,0,0);c.drawImage(cv,0,0);}else this.close(c,t);c.restore();}
  if(z<=0)this.talkShop(c,t);else if(z>=1)this.talkClose(c,t);this.fin.draw(c);};
 /* the shop: Mistress Ye, the rail, the customer */
 g.shop=function(c,t){const rt=this.rt,k=this.k,cu=this.cu,im=pic(YE),up=this.ye&&rt.speaking>0?Math.abs(Math.sin(t*9))*2:Math.sin(t*1.6)*0.6;
  c.save();S.blob(c,47,this.feet-14,40*k*1.6,0.3);if(im){const h=432*k;smooth(c,true);c.drawImage(im,47-im.naturalWidth*h/800,this.feet-16-h-up,im.naturalWidth*h/400,h);smooth(c,false);}
  /* the rail */
  const rk=pic(RACK),K=(this.rw+18)/360;if(rk){const y=this.pole-16*K,h=Math.min(this.feet-6-y,230*this.k*2-20);S.blob(c,this.rx+16,y+h-4,24,0.25);S.blob(c,this.rx+this.rw-14,y+h-4,24,0.25);c.imageSmoothingEnabled=false;c.drawImage(rk,this.rx-9,y,this.rw+18,h);}
  const ans=this.glow>0&&this.ph==='dress',h=this.held;
  this.rail.forEach(o=>{if(h&&h.o===o&&h.far>4)return;const sw=o.shake>0?Math.sin(o.shake*22)*0.09:Math.sin(t*1.3+o.i*1.7)*0.012,x=o.dx!=null?o.dx:this.slot(o.i),y=o.dx!=null?o.dy:this.pole+Math.round(o.y*(o.gone?60:170));if(this.cu==null)return;
   if(ans&&this.fits(o.r)){c.globalAlpha=0.45+0.3*Math.sin(t*8);c.fillStyle='#fff3a0';c.beginPath();c.ellipse(x,y+92*this.kr,70*this.kr,112*this.kr,0,0,7);c.fill();c.globalAlpha=1;}
   c.save();if(o.y<0){c.beginPath();c.rect(this.rx-20,this.pole-6,this.rw+40,400);c.clip();c.globalAlpha=Math.max(0,1+o.y);}this.hung(c,this.railG||'w',o.r,x,y,this.kr,o.dx!=null?0:sw);c.restore();});
  if(cu){const mv=this.ph==='in'&&cu.x<this.px||this.ph==='out',st=mv?Math.abs(Math.sin(cu.x/15))*5*k*2:0,sh=cu.shake>0?Math.sin(cu.shake*34)*4:0;S.blob(c,cu.x,this.feet-2,64*k*1.3,0.32);
   const hot=h&&h.far>10&&h.x>this.px-72;if(hot){c.globalAlpha=0.4;c.fillStyle='#fff3a0';c.beginPath();c.ellipse(cu.x,this.feet-120*k,110*k,200*k,0,0,7);c.fill();c.globalAlpha=1;}
   this.person(c,cu,cu.x+sh,this.feet-st-L.hopY(cu.hop)-(mv?0:Math.sin(t*2)*0.6),k,cu.mood);}
  if(this.fly){const f=this.fly,q=Math.min(1,f.t),a=q*q*(3-2*q),y1=this.feet+(224-469)*k*(cu.z||1);this.hung(c,cu.g,f.r,f.x+(this.px-f.x)*a,f.y+(y1-f.y)*a-Math.sin(q*3.14)*16,this.kr+(k*(cu.z||1)-this.kr)*a,Math.sin(q*3.14)*0.16);}
  this.rail.forEach(o=>{if(o.name>0)plate(c,nameOf(o.r),Math.max(130,Math.min(this.px-60,o.dx!=null?o.dx:this.slot(o.i))),this.pole+(o.r.l==='short'?96:150)*this.kr+(o.dx!=null?14:0));});
  if(h&&h.far>4){const a=rt.isAuto()?0:S.holdY();this.hung(c,cu.g,h.o.r,h.x,h.y-a-70*this.kr,this.kr*1.04,Math.sin(t*5)*0.03);}
  c.restore();};
 g.talkShop=function(c,t){const rt=this.rt,k=this.k,cu=this.cu,turn=rt.turn;
  if(cu&&this.ph==='dress'){const show=rt.written(turn)||!!turn.hint,hd=this.px-46*k*2*(cu.g==='m'?0.98:0.94);let ls=this.lines;if(this.warn){S.beside(c,rt,{x:hd,side:'right',y:44+this.top,lines:[{s:this.warn.s}],shown:true,p:S.left(rt),ty:20});}
   else S.beside(c,rt,{x:hd,side:'right',y:(show&&ls.length>2?41:44)+this.top,lines:ls.map(s=>({s})),shown:show,p:turn.demo?null:S.left(rt),ty:show?Math.min(24+ls.length*8,48):16});}
  if(this.ye)S.bubble(c,rt,{x:47,y:Math.max(76+this.top,this.feet-16-440*k),text:this.ye.s,shown:true,min:6,max:634});
  if(this.me)this.chloe(c,this.me.s,258,43+this.top);};
 /* what she says herself, with her face, at the bottom */
 g.chloe=function(c,s,X,Y){const im=pic(HER),z=17,w=textW(c,s,z)+66,x=Math.round((X||320)-w/2),h=40,y=Y||this.fl-h-8;panel(c,x,y,w,h,'#fff8e6');c.save();c.beginPath();c.rect(x+6,y+4,38,h-9);c.clip();c.fillStyle='#e8c98e';c.fillRect(x+6,y+4,38,h-9);if(im){smooth(c,true);c.drawImage(im,44,52,168,148,x+5,y+3,40,35);smooth(c,false);}c.restore();text(c,s,x+54,y+h/2-1,z,INK);};
 /* the close look: over their shoulder into the bronze mirror */
 g.close=function(c,t){const rt=this.rt,v=rt.vw,z=this.z,cu=this.cu,fl=this.fl,im=this._back&&this._back.cv,mx=this.mx,my=this.my,f=0.92*z;
  c.imageSmoothingEnabled=false;if(im){const s=2.4;c.save();c.translate(mx,150);c.scale(s,s);c.translate(-552,-150);c.drawImage(im,-v.l,0,v.W,v.H);c.restore();}R(c,-v.l,0,Math.ceil(v.W)+2,v.H,'rgba(38,16,8,0.5)');
  /* the bronze, warm and a little soft */
  const gx=mx-90*f,gy=my+52*f,gw=180*f,gh=332*f,q=80*f;c.save();c.beginPath();c.moveTo(gx+q,gy);c.arcTo(gx+gw,gy,gx+gw,gy+gh,q);c.arcTo(gx+gw,gy+gh,gx,gy+gh,q);c.arcTo(gx,gy+gh,gx,gy,q);c.arcTo(gx,gy,gx+gw,gy,q);c.closePath();c.clip();const gl=pic(GLASS);smooth(c,true);if(gl)c.drawImage(gl,gx,gy,gw,gh);
  if(cu){const pop=this.pop>0?1+Math.sin(this.pop/0.25*3.14)*0.05:1,k=0.69*z*pop/(cu.z?0.93:1)*1,top=gy+(cu.r===1||cu.r===2?8:4)*z;c.save();c.translate(mx+Math.sin(t*1.4)*0.8,0);c.scale(-1,1);this.person(c,cu,0,top+(469-34)*k*(cu.z||1),k,cu.mood);c.restore();}
  c.globalCompositeOperation='multiply';R(c,gx,gy,gw,gh,'#f7dcae');c.globalCompositeOperation='source-over';
  c.fillStyle='#fff6d8';const bar=(a,w,o)=>{c.globalAlpha=o;c.beginPath();c.moveTo(gx+a,gy);c.lineTo(gx+a+w,gy);c.lineTo(gx+a+w-gh*0.55,gy+gh);c.lineTo(gx+a-gh*0.55,gy+gh);c.closePath();c.fill();};bar(gw*0.62,16*z,0.16);bar(gw*0.78,6*z,0.14);if(this.glint>0)bar(gw*(2.2-this.glint*2.4),30*z,0.5);c.globalAlpha=1;c.restore();
  const fr=pic(FRAME);smooth(c,true);if(fr)c.drawImage(fr,mx-150*f,my-4*f,300*f,420*f);smooth(c,false);
  /* Mistress Ye beside them, and the customer from behind */
  const ye=pic(YE),up=this.q&&rt.speaking>0?Math.abs(Math.sin(t*9))*2:0;if(ye){const h=330*z;smooth(c,true);c.drawImage(ye,60-ye.naturalWidth*h/800,Math.round(fl-h*0.56-up),ye.naturalWidth*h/400,h);smooth(c,false);}
  if(cu){const k=0.78*z*(cu.z?0.97:1),hy=fl-(fl>400?300*z*0.72:204);c.save();this.person(c,cu,206,hy+(469-34)*k*(cu.z||1)+Math.sin(t*1.7)*0.8+(cu.z?16:0),k,'back',true);c.restore();}};
 g.talkClose=function(c,t){const rt=this.rt,turn=rt.turn,cu=this.cu,z=this.z,fl=this.fl;if(!cu)return;const hy=fl-(fl>400?300*z*0.72:204)+(cu.z?16:0),show=this.level===1||turn&&(turn.hint||turn.demo)||this.ph!=='judge'&&this.ph!=='words'||rt.written(turn);
  if(this.words&&!(this.q&&(this.q.s===LOOK||this.fix||this.ph==='late'))){const w=this.words;if(w.s2){S.beside(c,rt,{x:278,side:'right',y:Math.max(44+this.top,hy-36),lines:[{s:w.s},{s:w.s2}],shown:true,ty:24});}else S.bubble(c,rt,{x:216,y:Math.max(73+this.top,hy+2),text:w.s,shown:show,min:this.q?161:8,max:350});}
  if(this.q&&(this.ph==='judge'||this.ph==='late')){const bad=this.q.s===LOOK||this.fix;S.bubble(c,rt,{x:58,y:Math.max(bad?104:73,bad?fl-330*z*0.56-2:0)+this.top+(fl>400&&!bad?fl-330*z*0.56-76:0),text:this.q.s,shown:show||bad,min:6,max:bad?330:144,p:turn&&turn.demo||this.ph==='late'?null:S.left(rt)});}
  if(this.ph==='judge'||this.ph==='late')this.tiles.forEach(q=>{const lit=q.ok&&(this.glow>0||this.ph==='late'),dn=this.fin.down&&P.inBox(q,this.fin.x,this.fin.y)?2:0;panel(c,q.x,q.y+dn,q.w,q.h,q.off?'#e6dccb':lit?'#fff0a0':'#fff4dc',{line:lit?'#c9740c':INK,foot:lit?'#e5b43a':'#e2c48f',flat:!!q.off});text(c,q.s,q.x+q.w/2,q.y+dn+q.h/2-1,this.fz,q.off?'#a3947f':INK,'center');if(q.off&&!q.ok)R(c,q.x+12,q.y+q.h/2-2,q.w-24,2,q.face?'#b9a78c':'#b0282e');});
  if(this.me)this.chloe(c,this.me.s);};
 /* every line this game can say, for the voice list (game/tools/minigame-lines.js) */
 g.allLines=function(){const out=[];new Set(WHO.map(w=>w.v)).forEach(v=>{const a=[FLY,FLN,BFL,LEN.long,LEN.short,TOO.dark,TOO.long,TOO.short,SHY,YES,TRUE].concat(NICE,COL.map(like),COL.map(hate),Object.keys(DARK).map(but));a.forEach(s=>out.push([v,s]));});
  HI.concat(THIS,SEE.no,SEE.yes).forEach(s=>out.push([ME,s]));['He','She'].forEach(p=>{[0,1].forEach(y=>out.push([YEV,right(p,y)]));out.push([YEV,DOES(p)]);});[LOOK,MORE,END].forEach(s=>out.push([YEV,s]));return out;};
 return g;
});
})();
