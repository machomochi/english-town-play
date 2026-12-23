/* EnglishTown mini-game: The Honest Tongue (May, Bianjing 1102; Old Bo's kitchen). Plan: plans/05-may/mini-games.md, game 1.
   Old Bo puts a bowl in front of her. She takes the spoon to her mouth (drag it, or just tap the bowl) and her face shows the
   taste. Then he asks, and she builds what she says from word tiles, into her own speech bubble:
     A  "How does it taste?"            It's too salty.
     B  "Do you like it?"               Yes, I do. / No, I don't.
     C  "And this one? Tell me!"        I like it. / I don't like it.
     D  "Do you like the plum sauce?"   about an earlier bowl: it has to be what she said before
     T  "How does the plum sauce taste?"  an earlier bowl, level 3 only
   There is no wrong opinion, only a wrong sentence. He chalks up what she likes on his slate and holds her to it.
   A broken sentence or the wrong taste costs a heart (once a question), and the right one is shown and said. Changing her mind
   costs only that bowl's coin: "No, no! You like it. It's on my slate!" The last bowl is the water he washes the bowls in.
   Levels: 1 five or six tiles, his question is written, her face stays, the slate hangs open, the taste is named for the first
   bowls; 2 up to eight tiles, a short face, a cloth hangs over the slate from the middle on; 3 nine tiles, voice only, a very
   short face, the cloth always, bowls from three back. The taste, "like" and "do" are the words that are tested.
   Pictures: item-tongue-her, -spoon, -bowls, -cloth (tools/draft/bianjing/item_tongue.py), scene-kitchen.
   Needs minigames.js, parts.js and stage.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,rnd,Sound,pic}=L,{R,step,text,textW,panel,wood,plate,INK,GOLD,TEAL,RED}=P;
const M='assets/may/',BG=M+'scene-kitchen.png',HERS=M+'item-tongue-her.png',SPOON=M+'item-tongue-spoon.png',BOWLS=M+'item-tongue-bowls.png',CLOTH=M+'item-tongue-cloth.png',BO='assets/characters/figure-bj-oldbo.png';
const BOV='unclebo',HER='nar';
/* the bowls, in the order of the picture: what he calls it, how it tastes */
const DISH=[['the pepper sauce','spicy'],['the ginger soup','spicy'],['the plum sauce','sour'],['the cabbage','sour'],['the pear soup','sweet'],['the rice cake','sweet'],['the fish soup','salty'],['the duck egg','salty'],["Dr Hu's medicine",'bitter'],['the leaf soup','bitter'],['the lamb soup','salty'],['the dirty water','bitter']].map((d,i)=>({i,n:d[0],k:d[1]}));
const DIRTY=11,TASTES=['salty','spicy','sour','sweet','bitter'],FACE={calm:0,shut:1,talk:2,eat:3,sweet:4,sour:5,salty:6,spicy:7,bitter:8,happy:9,no:10,oh:11};
const GLOW={salty:'#bfe0f0',spicy:'#ff8a5a',sour:'#e6e26a',sweet:'#ffb3c4',bitter:'#b9cf7c'};
const cap=s=>s[0].toUpperCase()+s.slice(1);
const NEW=[d=>'This is '+d.n+'. Try it!',d=>'Now try '+d.n+'.'];
const ASK={A:'How does it taste?',B:'Do you like it?',C:'And this one? Tell me!',D:d=>'Do you like '+d.n+'?',T:d=>'How does '+d.n+' taste?'};
const ON={salty:'Too salty? Okay, more water!',spicy:'Ha! Here, drink some water.',sour:'Ha, ha! Your face is so funny!',sweet:'Good! My mother likes it very sweet.',bitter:"Yes, but it's good for you!"};
const YES=['You like it? Good! I like it, too.','Good! I can make it again.'],NO=["No? Okay. Thank you. That's honest!","You don't like it? Good, now I know."],KNOW=['Yes! You said so. Good.','Right! That is on my slate.'];
const LINE={last:'And this one. Try it!',dirtyYes:"You like it? It's my dirty water!",dirtyNo:"Good! It's my dirty water. Ha, ha!",slateYes:"No, no! You like it. It's on my slate!",slateNo:"No, no! You don't like it. It's on my slate!",
 again:'Hmm, no. Try it again!',come:"Come on, try it! It's good.",end:'Good work! You have an honest tongue.'};
KNOW[0]='Yes! I remember that, too.';
const lookAt=k=>cap(k)+'? Look at your face!';
/* what she can say. Everything else is a broken sentence */
const LIKE={"Yes, I do":1,"No, I don't":0,'Yes, I like it':1,"No, I don't like it":0,'Yes, I do like it':1,'I like it':1,"I don't like it":0,'I really like it':1,"I really don't like it":0,"I don't really like it":0,'Yes, I really do':1,"No, I really don't":0,"I do like it":1};
const tasteOf=s=>{const m=/^It's (too |very )?(\w+)$/.exec(s);return m&&TASTES.indexOf(m[2])>=0?m[2]:null;};
/* the round: * a new bowl; B and C ask about the bowl in front of her. The last one (the dirty water) is the runner's own last question */
const SEQ=[null,['A*','B','A*','C','D','C*','A*','B','D'],['A*','C','B*','D','A*','B','D','C*','A*','D'],['B*','C*','A*','B','D','T','C*','D','A*','D']];
const EYE={hold:[0,99,2.4,1.5]};/* how long her face shows the taste */

MiniGames.titles.tongue='The Honest Tongue';
MiniGames.register('tongue',function(){
 const g={rulebook:true,controls:'tap',outro:true,view:{minH:288},voice:BOV,capX:360,clock:[0,24,21,19],cfg:{warm:2,rush:8},minWords:5,maxWords:12,title:'THE HONEST TONGUE',
  card:{host:'Old Bo',face:'assets/characters/face-bj-oldbo.png',goal:'Taste it. Then say what you think!'}};
 g.card.goal='Taste everything. Say what you like!';
 g.entry=function(id){const o=Object.assign({},S.word(id)||{id,t:id});o.isNew=this.known.length?this.known.indexOf(id)<0:/^(salty|spicy|like|do)$/.test(id);if(o.pic!==true)o.draw=(c,x,y,s)=>this.icon(c,id,x,y,s);return o;};
 g.makeWords=function(list,ctx,opts){this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.known=(ctx&&ctx.known||[]).map(String);return TASTES.concat(['like','do']).map(id=>this.entry(id));};
 /* on the result card a taste is her own face */
 g.icon=function(c,id,x,y,s){const k=FACE[id==='like'?'happy':id],im=pic(HERS);if(k==null||!im){S.hearIcon(c,x,y,s);return;}c.save();c.beginPath();c.rect(x,y,12*s,12*s);c.clip();c.imageSmoothingEnabled=true;c.drawImage(im,(k%4)*256+76,(k>>2)*256+56,146,146,x,y,12*s,12*s);c.imageSmoothingEnabled=false;c.restore();};
 g.init=function(rt){this.rt=rt;S.preload([BG,HERS,SPOON,BOWLS,CLOTH,BO]);this.fin=new S.Finger(this);
  this.slate=[];this.seq=[];this.tray=[];this.bowl=null;this.cur=null;this.ph='gap';this.w=0.3;this.talk=null;this.face='calm';this.faceT=0;this.fx=[];this.cov=this.level===3?1:0;this.peek=0;this.nod=0;this.shake=0;this.held=null;this.fly=null;this.over=false;this.said=null;this.fix=null;this.show=0;this.nA=0;this.act=0;this.bag=[];this.last=null;this.kk=0;
  const demo=!!(rt.dir.q[0]&&rt.dir.q[0].demo),q=[],W=id=>rt.words.find(w=>w.id===id);let bowls=this.deal(6);if(demo)q.push({demo:true,phase:'show',pic:true,text:true,kind:'A*',dish:bowls.pop()});
  SEQ[this.level].forEach((k,i)=>{const o={kind:k,phase:i<2?'warm':'rush',pic:false,text:i<2};if(k[1]==='*')o.dish=bowls.length?bowls.pop():this.deal(1)[0];q.push(o);});
  let d=null;q.forEach(o=>{if(o.dish)d=o.dish;o.word=W(o.kind[0]==='A'?d.k:o.kind[0]==='C'?'like':'do');});rt.dir.q=q;this.onView(rt.vw);};
 /* dishes nobody has tasted yet, never the same taste twice in a row */
 g.deal=function(n,taste){const out=[];for(let i=0;i<n;i++){if(!this.bag.length)this.bag=shuffle(DISH.filter(d=>d.i!==DIRTY));let j=this.bag.findIndex(d=>taste?d.k===taste&&(!this.cur||d!==this.cur):!this.last||d.k!==this.last);if(j<0&&taste){const all=DISH.filter(d=>d.k===taste&&d.i!==DIRTY);out.push(all.find(d=>!this.slate.some(s=>s.d===d))||pick(all));continue;}const d=this.bag.splice(Math.max(0,j),1)[0];this.last=d.k;out.push(d);}return out;};
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),big=fl>420,mid=fl>330;this.th=big?60:mid?48:44;this.ty=fl-this.th-(big?16:7);this.tt=this.ty-(big?12:8);
  const bs=this.bs=big?1:Math.min(mid?0.88:1,(this.tt-42)/256);this.bx=Math.round((big?14:4)-44*bs);this.by=Math.round(this.tt-256*bs);this.mx=this.bx+168*bs;this.my=this.by+170*bs;this.hr=this.bx+216*bs;/* her right edge */
  this.k=big?1.5:mid?1.25:1;this.wy=Math.min(this.tt-3,big?268:262);this.wx=Math.round((this.hr+356)/2)-2;this.boY=46;this.boH=236;this.boX=404;this.lay();};
 g.lay=function(){const c=this.rt&&this.rt.c;if(!c)return;const z=this.fz=this.th>50?20:17,gap=6,say=this.th>50?112:96;let w=this.tray.map(o=>Math.max(44,textW(c,o.s,z)+22));const all=w.reduce((a,b)=>a+b+gap,0)+say+4,k=Math.min(1,(620-gap*w.length-say)/Math.max(1,w.reduce((a,b)=>a+b,0)));w=w.map(x=>Math.floor(x*k));
  let x=Math.round(320-Math.min(620,all)/2);this.tray.forEach((o,i)=>{o.x=x;o.y=this.ty;o.w=w[i];o.h=this.th;x+=w[i]+gap;});this.sayB={id:'say',x:x+4,y:this.ty,w:say,h:this.th};};

 /* ---------- the round ---------- */
 g.speak=function(s,v,slow){this.talk={s,v:v||BOV};this.nod=0.3;S.speak(this.rt,[[v||BOV,s]],slow);};
 g.go=function(ph,w){this.ph=ph;this.w=w||0;};
 g.next=function(){const rt=this.rt;if(rt.ending)return;const t=rt.nextTurn();if(!t){this.finish();return;}
  this.clk=t.clock;t.clock=null;this.seq=[];this.tray=[];this.fix=null;this.show=0;this.said=null;this.tries=0;this.act=0;this.idle=0;this.face='calm';this.lit=null;
  let k=t.kind,dish=t.dish;const id=t.word.id,judged=this.slate.filter(s=>s.like!=null);
  if(t.phase==='finale'){k='B*';dish=DISH[DIRTY];}
  else if(!k){if(TASTES.indexOf(id)>=0){k='A*';dish=this.deal(1,id)[0];}else if(id==='do'&&judged.length>1)k='D';else{k=id==='like'?'C*':'B*';dish=this.deal(1)[0];}}
  /* B and C ask about a bowl she has not said anything about; if there is none, there is a new one */
  if((k==='B'||k==='C')&&(!this.cur||this.cur.like!=null)){const free=this.slate.slice().reverse().find(s=>s.like==null);if(free)this.cur=free;else{k+='*';dish=this.deal(1)[0];}}
  if(k==='D'||k==='T'){const far=[0,1,2,3][this.level],pool=k==='T'?this.slate.filter(s=>s!==this.cur):judged;if(!pool.length){k='B*';dish=this.deal(1)[0];}else{const old=pool.filter(s=>s!==this.askd),q=old.length?old:pool,i=Math.max(0,q.length-far-(Math.random()<0.4?1:0));this.askd=q[i];}}
  this.kind=k[0];t.special=t.phase==='finale';if(t.phase==='finale'||!t.kind)t.word=t.phase==='finale'?rt.words.find(w=>w.id==='do'):t.word;
  if(k[1]==='*'){this.cur={d:dish,like:null,off:1};this.slate.push(this.cur);this.bring(this.cur,true);this.speak(dish.i===DIRTY?LINE.last:NEW[this.nA++?1:0](dish),BOV,t.slow||rt.dir.slow);this.go('come',0.5/rt.speed());}
  else{const b=this.kind==='D'||this.kind==='T'?this.askd:this.cur;if(!this.bowl||this.bowl.e!==b||this.level===3&&b===this.askd)this.bring(b,false);this.go('gap2',0.25);}};
 /* a bowl slides in from his side; an old one comes back without the spoon (not at level 3: there she has only the name) */
 g.bring=function(e,fresh){if(this.bowl)this.gone={e:this.bowl.e,x:0};this.bowl=fresh||this.level<3?{e,x:1,spoon:fresh,back:!fresh&&e===this.askd}:null;Sound.place();};
 g.q=function(){const k=this.kind,a=ASK[k];return typeof a==='function'?a(this.askd.d):a;};
 g.about=function(){return this.kind==='D'||this.kind==='T'?this.askd:this.cur;};
 g.tiles=function(){const k=this.kind,lv=this.level,T=this.about().d.k,x=shuffle(TASTES.filter(s=>s!==T));if(k==='A'||k==='T')return ["It's",'It','too',T,x[0]].concat(lv>1?[x[1],'taste']:[],lv>2?["I'm",'very']:[]);
  if(k==='C')return ['I','like',"don't",'it','no'].concat(lv>1?['not','very']:[],lv>2?['am','really']:[]);return ['Yes,','No,','I','do',"don't",'like'].concat(lv>1?['am','not']:[],lv>2?['it']:[]);};
 g.ask=function(){const rt=this.rt,t=rt.turn;this.line=this.q();this.tray=shuffle(this.tiles()).map(s=>({s,on:0}));this.lay();this.seq=[];this.ph='ask';this.act=0;t.clock=this.clk;t.said=this.line;this.speak(this.line,BOV,t.slow||rt.dir.slow);this.popT=0.3;};
 g.live=function(){const t=this.rt.turn;return this.ph==='ask'&&!!t&&!t.done&&!this.fix&&!(this.rt.lockT>0)&&!this.rt.ending;};
 g.canEat=function(){return !!(this.bowl&&this.bowl.spoon&&this.bowl.x<0.05&&!this.fly&&this.eating==null&&!this.rt.ending&&(this.ph==='taste'||this.live()));};
 g.onHear=function(){const rt=this.rt;if(this.ph==='ask')this.speak(this.line,BOV,true);else if(this.talk)S.speak(rt,[[this.talk.v,this.talk.s]],true);};
 g.onHint=function(){if(!this.live())return;this.rt.hint();this.show=1;if(this.kind==='D')this.peek=3;if(!this.nextTile())this.clear();};

 /* ---------- tasting ---------- */
 g.eat=function(){this.fly=null;this.held=null;this.face='eat';this.faceT=0;this.ph0=this.ph;this.eating=0.55;Sound.tone(300,0.06,'sine',0.08,520);Sound.tone(240,0.08,'sine',0.06,420,0.12);};
 g.taste=function(){const k=this.bowl.e.d.i===DIRTY?'oh':this.bowl.e.d.k;this.face=k;this.faceT=EYE.hold[this.level]+(this.rt.turn.demo?9:0);this.burst(k);if(this.level===1&&(this.kk<2||this.rt.turn.demo)&&this.kind==='A'){this.lit=k;this.kk++;}else this.lit=null;
  const T=Sound;if(k==='spicy'){T.tone(200,0.4,'sawtooth',0.05,900);T.tone(1200,0.3,'square',0.02,500,0.2);}else if(k==='sour'){T.tone(900,0.25,'triangle',0.08,1500);}else if(k==='sweet'){T.tone(784,0.12,'triangle',0.08);T.tone(1047,0.2,'triangle',0.08,null,0.1);}else if(k==='salty'){T.tone(500,0.2,'triangle',0.08,300);T.tone(420,0.2,'triangle',0.07,250,0.15);}else T.tone(260,0.5,'triangle',0.1,120);
  this.shake=k==='sweet'?0:0.45;};
 g.burst=function(k){const n=k==='sweet'?7:12;for(let i=0;i<n;i++)this.fx.push({k,x:this.bx+(k==='spicy'?(i%2?84:206):rnd(70,212))*this.bs,y:this.by+(k==='spicy'?146:rnd(20,120))*this.bs,vx:k==='spicy'?(i%2?-1:1)*rnd(16,46):rnd(-26,26),vy:k==='spicy'?rnd(-26,-6):rnd(-34,-8),t:-i*(k==='spicy'?0.07:0.04),l:rnd(0.7,1.2),r:rnd(0,6)});};

 /* ---------- building the sentence ---------- */
 g.put=function(o){if(o.on)return;if(this.seq.length>=6)return;o.on=1;this.seq.push(o);this.popT=0.15;Sound.pick();if(this.face!=='calm'&&this.level>1){}};
 g.drop=function(i){const o=this.seq[i];if(!o)return;o.on=0;this.seq.splice(i,1);Sound.pop();};
 g.clear=function(){this.seq.forEach(o=>o.on=0);this.seq=[];};
 g.words=function(){return this.seq.map(o=>o.s).join(' ');};
 g.valid=function(){const k=this.kind,T=this.about().d.k,h=this.tray.map(o=>o.s),fits=s=>s.split(' ').every(w=>h.indexOf(w)>=0),s=this.about().like;if(k==='A'||k==='T')return ["It's too "+T,"It's "+T,"It's very "+T].filter(fits);
  const l=Object.keys(LIKE).filter(fits).filter(x=>k==='C'?/^I/.test(x):true);return k==='D'?l.filter(x=>LIKE[x]===(s?1:0)):l;};
 /* the next right tile after what she has so far */
 g.nextTile=function(){const w=this.words(),v=this.valid(),n=this.seq.length;if(v.indexOf(w)>=0)return ['say'];return v.filter(s=>!n||s.indexOf(w+' ')===0).map(s=>s.split(' ')[n]).filter((s,i,a)=>a.indexOf(s)===i);};
 g.model=function(){const k=this.kind,T=this.about().d.k,s=this.words();if(k==='A'||k==='T')return "It's too "+T;const no=/No,|don't|not|\bno\b/.test(s);return k==='C'?(no?"I don't like it":'I like it'):(no&&!/^Yes/.test(s)?"No, I don't":'Yes, I do');};
 g.say=function(){const rt=this.rt,t=rt.turn;if(!this.live()||this.seq.length<2)return;const s=this.words(),k=this.kind,e=this.about(),x=this.hr+80,y=this.sy+16;this.said=s+'.';this.face='talk';this.faceT=1.2;this.lit=null;
  if(k==='A'||k==='T'){const T=tasteOf(s);if(T===e.d.k){this.right(k==='T'?this.know():ON[T],x,y);return;}this.wrong(x,y,T?{b:T,l:k==='A'?lookAt(T):LINE.again}:null);return;}
  const like=LIKE[s];if(like==null||(k==='C'&&!/^I/.test(s))){this.wrong(x,y,null);return;}
  if(k==='D'&&like!==(e.like?1:0)){/* she changed her mind: only the coin */rt.slip();this.tries++;Sound.tone(300,0.14,'triangle',0.08,200);this.ph='protest';this.w=1.5;this.peek=4;this.ring=e;this.shake2=0.4;S.speak(rt,[[HER,this.said],[BOV,e.like?LINE.slateYes:LINE.slateNo]]);this.talk={s:e.like?LINE.slateYes:LINE.slateNo,v:BOV};return;}
  if(k!=='D'){e.like=!!like;this.chalk=e;e.t=0;this.peek=Math.max(this.peek,this.level===3?1.3:2.2);}
  const f=e.d.i===DIRTY?(like?LINE.dirtyYes:LINE.dirtyNo):k==='D'?this.know():pick(like?YES:NO);this.right(f,x,y,like?'happy':'no');};
 g.know=function(){return KNOW[this.nK=(this.nK|0)+1&1];};
 g.right=function(line,x,y,face){const rt=this.rt,t=rt.turn;rt.fxRight(x,y);if(t.special)rt.fxHearts(320,120);if(!t.missed&&!t.demo&&!t.hint){const s=this.words();[['like',/like/],['do',/do/],['too',/too/]].forEach(([id,r])=>{if(id!==t.word.id&&r.test(s)&&S.word(id))rt.test(id,true);});}rt.endTurn();
  this.face=face||'talk';this.faceT=9;S.speak(rt,[[HER,this.said],[BOV,line]]);this.talk={s:line,v:BOV};this.react=face;this.go('react',0.75);};
 /* a broken sentence, or the wrong taste: what it should be stands under what she said */
 g.wrong=function(x,y,w){const rt=this.rt,t=rt.turn;rt.fxWrong(x,y);if(!t.missed)rt.markMiss();this.tries++;const m=this.model();if(rt.failed||rt.ending)return;
  if(w){this.fix={s:null};S.speak(rt,[[HER,this.said],[BOV,w.l]]);this.talk={s:w.l,v:BOV};this.w=1;}else{this.fix={s:m+'.'};S.speak(rt,[[HER,m+'.']]);this.w=1.4;}this.ph='fix';this.replay=!!w;if(this.tries>1)this.show=1;};
 g.onTimeUp=function(turn){const k=this.kind,e=this.about();this.fin.stop();this.held=null;let m;if(k==='D')m=e.like?'Yes, I do':"No, I don't";else if(k==='B'||k==='C'){const y=e.d.k==='sweet';e.like=y;e.t=0;this.chalk=e;m=k==='C'?(y?'I like it':"I don't like it"):(y?'Yes, I do':"No, I don't");}else m="It's too "+e.d.k;
  this.clear();this.fix={s:m+'.',late:1};this.peek=2;S.speak(this.rt,[[HER,m+'.']]);this.rt.endTurn(turn);this.go('react',1.7);};
 g.finish=function(){if(this.over)return;this.over=true;this.fix=null;this.tray=[];this.bowl=null;this.speak(LINE.end);this.face='happy';this.faceT=99;this.peek=9;this.go('end',1.2);};

 /* ---------- her hand ---------- */
 g.spoonAt=function(){const k=this.k;return {x:this.wx+18*k,y:this.wy-49*k};};
 g.onDown=function(x,y){const rt=this.rt;if(rt.ending)return false;
  if(this.live()){for(const o of this.tray)if(P.inBox(o,x,y,3)){if(o.on)this.drop(this.seq.indexOf(o));else this.put(o);return true;}if(P.inBox(this.sayB,x,y,3)){this.say();return true;}const c=this.chips||[];for(let i=0;i<c.length;i++)if(P.inBox(c[i],x,y,4)){this.drop(i);return true;}}
  if(this.canEat()&&Math.abs(x-this.wx)<62*this.k&&y>this.wy-84*this.k&&y<this.wy+10){this.held={x,y,sx:x,sy:y};Sound.pop();return true;}return false;};
 g.onMove=function(x,y){const h=this.held;if(!h)return;h.x=x;h.y=y;if(Math.hypot(x-this.mx,y-S.holdY()-this.my)<30*Math.max(0.8,this.bs)){this.held=null;this.eat();}};
 g.onUp=function(x,y,cancel){const h=this.held;this.held=null;if(!h)return;if(cancel)return;const far=Math.hypot(x-h.sx,y-h.sy);if(far<12)this.fly={x:this.spoonAt().x,y:this.spoonAt().y,t:0};else if(x<this.hr+16)this.fly={x,y:y-S.holdY(),t:0};};
 g.targets=function(){const o=[];if(this.canEat()&&this.ph==='taste')o.push({id:'eat',x:this.wx-46*this.k,y:this.wy-58*this.k,w:92*this.k,h:60*this.k});if(this.live()){this.tray.forEach((t,i)=>o.push({id:'t'+i,x:t.x,y:t.y,w:t.w,h:t.h}));if(this.seq.length>1)o.push(this.sayB);}return o;};
 g.pick=function(id){if(id==='eat'){const p=this.spoonAt();this.fly={x:p.x,y:p.y,t:0};return;}if(id==='say'){this.say();return;}const o=this.tray[+id.slice(1)];if(!o)return;if(o.on)this.drop(this.seq.indexOf(o));else this.put(o);};
 g.onAct=function(){if(this.ph==='taste')this.pick('eat');else if(this.live())this.say();};

 g.update=function(dt){const rt=this.rt,talk=rt.talkT>0;for(const k of['nod','shake','shake2','popT','peek','sayT'])if(this[k]>0)this[k]-=dt;
  this.fx.forEach(f=>{f.t+=dt;if(f.t>0){f.x+=f.vx*dt;f.y+=f.vy*dt;}});this.fx=this.fx.filter(f=>f.t<f.l);
  if(this.faceT>0&&this.eating==null&&(this.faceT-=dt)<=0){this.face='calm';this.lit=null;}if(this.face==='spicy'&&this.faceT>0&&Math.random()<dt*5)this.burst1('spicy');
  for(const s of this.slate)if(s.t!=null&&s.t<1)s.t+=dt*2;
  const want=this.peek>0||this.over?0:this.level===3||(this.level===2&&rt.progress()>=0.45)?1:0;this.cov+=(want-this.cov)*Math.min(1,dt*(want?4:9));
  if(this.bowl&&this.bowl.x>0)this.bowl.x=Math.max(0,this.bowl.x-dt*2.6*Math.max(0.8,rt.speed()));if(this.gone&&(this.gone.x+=dt*3.4)>1)this.gone=null;
  if(this.fly){const f=this.fly;f.t+=dt*2.6;if(f.t>=1)this.eat();}
  if(this.eating!=null){this.eating-=dt;if(this.eating<=0){this.eating=null;this.taste();if(this.ph==='taste')this.go('mm',this.level===1?1:0.75);}}
  if(this.ph==='gap'){this.w-=dt;if(this.w<=0)this.next();}
  else if(this.ph==='come'){this.w-=dt;if(this.w<=0&&!talk){this.ph='taste';this.idle=0;}}
  else if(this.ph==='taste'){this.idle+=dt;if(this.idle>7&&!this.fly&&this.eating==null&&!this.held){this.idle=-9;this.speak(LINE.come);this.pick('eat');}}
  else if(this.ph==='mm'){this.w-=dt;if(this.w<=0&&this.eating==null)this.ask();}
  else if(this.ph==='gap2'){this.w-=dt;if(this.w<=0)this.ask();}
  else if(this.ph==='fix'||this.ph==='protest'){if(!talk&&!rt.ending){this.w-=dt;if(this.w<=0){this.fix=null;this.ring=null;this.said=null;this.clear();this.ph='ask';this.talk={s:this.line,v:BOV};if(this.replay){this.replay=false;if(this.kind==='A')this.taste();else{this.face=this.about().d.k;this.faceT=1.6;this.burst(this.face);}}else if(this.level===1&&this.kind==='A'){this.face=this.about().d.k;this.faceT=99;}else this.face='calm';}}}
  else if(this.ph==='react'){if(!talk){this.w-=dt;if(this.w<=0){this.fix=null;this.said=null;this.tray=[];this.seq=[];this.talk=null;this.face='calm';this.go('gap',0.35/Math.max(0.8,rt.speed()));}}}
  else if(this.ph==='end'){if(!talk){this.w-=dt;if(this.w<=0){this.ph='done';rt.endRound();}}}
  this.auto(dt);this.fin.step(dt);};
 g.burst1=function(k){this.fx.push({k,x:this.bx+(Math.random()<0.5?84:206)*this.bs,y:this.by+146*this.bs,vx:rnd(-30,30),vy:rnd(-30,-10),t:0,l:0.8,r:0});};
 /* the example and the checks: the same finger, the same spoon, the same tiles */
 g.auto=function(dt){const rt=this.rt,f=this.fin,t=rt.turn;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(f.busy()||rt.talkT>0||rt.lockT>0||this.fly||this.eating!=null)return;const demo=t&&t.demo;
  if(this.ph==='taste'){this.act+=dt;if(this.act<(demo?0.7:0.45))return;this.act=0;const p=this.spoonAt(),h=S.holdY();f.x=p.x+40;f.y=p.y+60;f.go([[p.x,p.y+14,0.15],[(p.x+this.mx)/2,this.my+h-14,0],[this.mx,this.my+h,0.1]],null,demo?300:460);return;}
  if(!this.live())return;this.act+=dt;if(this.act<(demo?0.55:this.seq.length?0.24:0.6))return;this.act=0;
  if(this.planT!==t){this.planT=t;this.bad=!!(rt.auto&&rt.err&&!demo&&!t.missed&&Math.random()<rt.err);this.turnCoat=this.bad&&this.kind==='D'&&Math.random()<0.5;}if(t.missed||t.slip)this.bad=false;
  let n;if(this.bad){const k=this.kind,T=this.about().d.k,w=(k==='A'||k==='T'?'It too '+T:k==='C'?'I no like it':this.turnCoat?(this.about().like?"No, I don't":'Yes, I do'):'Yes, I like').split(' ');n=this.seq.length<w.length?w[this.seq.length]:'say';}
  else{const v=this.nextTile();if(!v.length){this.clear();return;}n=this.kind==='A'||this.kind==='T'?(v.indexOf('too')>=0?'too':v[0]):this.kind==='D'?v[0]:pick(v);if(v[0]==='say'||v.indexOf('do')>=0&&n==='like')n=v[0];}
  const b=n==='say'?this.sayB:this.tray.find(o=>o.s===n&&!o.on);if(!b){this.bad=false;return;}f.go([[b.x+b.w/2,b.y+b.h/2+4,0.08]],null,demo?340:760);};

 /* ---------- the picture ---------- */
 g.cell=function(c,im,i,cols,w,h,x,y,k){c.imageSmoothingEnabled=k%1!==0;c.imageSmoothingQuality='high';c.drawImage(im,(i%cols)*w,Math.floor(i/cols)*h,w,h,x,y,w*k,h*k);c.imageSmoothingEnabled=false;};
 g.dish=function(c,i,x,y,k){const im=pic(BOWLS);if(im)this.cell(c,im,i,6,96,72,x-48*k,y-60*k,k);};
 g.spoon=function(c,x,y,a,k){const im=pic(SPOON);if(!im)return;c.save();c.translate(x,y);c.rotate(a);c.imageSmoothingEnabled=true;c.drawImage(im,-8*k,-13*k,64*k,26*k);c.imageSmoothingEnabled=false;c.restore();};
 g.old=function(c,t){const im=pic(BO);if(!im)return;const h=this.boH,w=h*im.naturalWidth/im.naturalHeight,s=h/400,talk=this.talk&&this.talk.v===BOV&&(this.rt.speaking>0||this.rt.talkT>0||this.nod>0),dx=this.shake2>0?Math.round(Math.sin(t*40)*2):0,x=Math.round(this.boX-w/2)+dx,y=Math.round(this.boY-L.hopY(this.nod)+(talk?Math.sin(t*9)*0.8:Math.sin(t*1.7)*0.8));
  c.save();c.beginPath();c.rect(0,0,640,216);c.clip();c.globalAlpha=0.22;c.fillStyle='#1a0c05';c.beginPath();c.ellipse(x+w/2+8,y+h*0.5,w*0.42,h*0.42,0,0,7);c.fill();c.globalAlpha=1;S.cover(c,im,x,y,w,h);
  const q=(a,b,ww,hh,f)=>R(c,x+a*s,y+b*s,ww*s,hh*s,f);if(talk&&Math.floor(t*8)%2){step(c,x+82*s,y+128*s,27*s,12*s,'#4a1a18');q(88,135,15,4,'#d86a62');}
  if((t%3.7)>3.55){for(const a of[47,109]){step(c,x+a*s,y+85*s,37*s,28*s,'#eeb084');q(a+4,103,28,3,'#4a2c24');q(a+2,100,4,3,'#4a2c24');q(a+30,100,4,3,'#4a2c24');}}c.restore();};
 g.chalkMark=function(c,x,y,like,t){const n=Math.min(1,t);c.save();c.lineWidth=2.4;c.lineCap='round';if(like){const z=1.9,q=['.##.##.','#######','#######','.#####.','..###..','...#...'],m=Math.ceil(7*n);c.globalAlpha=0.95;P.map(c,q.map(r=>r.slice(0,m)),x-3.5*z,y-3*z,z,'#ff9db0');if(n>=1)P.map(c,['','.#','.#'],x-3.5*z,y-3*z,z,'#ffd9e0');}
  else{c.strokeStyle='#f2efe2';c.beginPath();c.moveTo(x-5,y-5);c.lineTo(x-5+10*Math.min(1,n*2),y-5+10*Math.min(1,n*2));if(n>0.5){c.moveTo(x+5,y-5);c.lineTo(x+5-10*(n*2-1),y-5+10*(n*2-1));}c.stroke();}c.restore();c.lineWidth=1;};
 g.board=function(c,t){const l=this.slate.filter(s=>s.like!=null).slice(-8);
  if(l.length){l.forEach((s,i)=>{const x=488+(i%4)*35,y=86+Math.floor(i/4)*43;this.dish(c,s.d.i,x,y,0.36);if(s.t!=null)this.chalkMark(c,x,y+9,s.like,s.t);if(this.ring===s){const k=0.5+0.5*Math.sin(t*9);c.strokeStyle='#ffd43b';c.lineWidth=2+k;c.strokeRect(x-17,y-24,34,42);c.lineWidth=1;}});}
  else{c.globalAlpha=0.75;text(c,"What does",540,92,14,'#e9e5d6','center');text(c,'Chloe like?',540,110,14,'#e9e5d6','center');c.globalAlpha=1;}
  const v=this.cov;if(v>0.02){const im=pic(CLOTH);if(im){const h=Math.max(14,108*v);c.globalAlpha=0.3;R(c,466,56,150,h,'#1a0c05');c.globalAlpha=1;c.drawImage(im,0,0,156,8,462,48,156,8);c.drawImage(im,0,8,156,100,462,56,156,h-8);}}};
 g.fxDraw=function(c){for(const f of this.fx){if(f.t<0)continue;const a=1-f.t/f.l,x=Math.round(f.x),y=Math.round(f.y);c.globalAlpha=Math.min(1,a*1.8);
   if(f.k==='spicy'){const z=2+Math.round((1-a)*5);step(c,x-z,y-z,z*2+2,z*2+2,a>0.55?'#ffb04a':'#e8553a');step(c,x-z+2,y-z+2,z,z,a>0.55?'#fff0a8':'#ff9a5a');}
   else if(f.k==='sweet'){P.heart(c,x,y,true,1.4);}
   else if(f.k==='salty'){R(c,x,y,4,4,'#ffffff');R(c,x+4,y+1,1,4,'#9fc4d8');R(c,x+1,y+4,4,1,'#9fc4d8');}
   else if(f.k==='sour'){R(c,x-5,y,11,2,'#fff27a');R(c,x,y-5,2,11,'#fff27a');R(c,x-1,y-1,4,4,'#ffffff');}
   else{c.strokeStyle=f.k==='oh'?'#a9b6c0':'#7d9a48';c.lineWidth=3;c.beginPath();for(let i=0;i<5;i++)c[i?'lineTo':'moveTo'](x+Math.sin(i*1.6+f.r)*4,y-i*4);c.stroke();c.lineWidth=1;}}c.globalAlpha=1;};
 g.lines=function(c,s,max){const out=[];let l='';s.split(' ').forEach(w=>{const n=l?l+' '+w:w;if(l&&textW(c,n,14)>max){out.push(l);l=w;}else l=n;});out.push(l);return out;};
 /* her bubble: the words she has so far, then a place for the next one */
 g.mine=function(c,t){const z=17,ask=this.ph==='ask',ws=this.fix&&this.fix.late?[]:this.seq.map(o=>o.s),X=Math.round(this.hr+13),y=this.sy;this.chips=[];const show=ask||ws.length||this.fix;if(!show)return;
  const w0=ws.map(s=>textW(c,s,z)),sum=w0.reduce((a,b)=>a+b+7,0),m=this.fix&&this.fix.s,mw=m?textW(c,m,z)+22:0,cur=ask&&!this.fix,w=Math.max(68,sum+18+(cur?30:0),mw+(ws.length?22:10)),h=(ws.length||!m?33:0)+(m?26:0)+(ws.length&&m?0:0);
  const jx=this.fix&&!this.fix.late&&this.rt.lockT>0?Math.round(Math.sin(t*50)*2):0,x=X+jx;panel(c,x,y,w,h,'#ffffff',{foot:'#d9cdb8'});for(let i=0;i<5;i++){R(c,x-i+0.5-1.2,y+12+i,1.4,12-2*i,INK);if(i<4)R(c,x-i+1.6-1.2,y+13.5+i,1.4,9-2*i,'#fff');}
  let q=x+10;ws.forEach((s,i)=>{const pop=i===ws.length-1&&this.popT>0?-2:0;text(c,s,q,y+16+pop,z,this.fix&&!this.fix.late?'#b0282e':INK);if(cur){R(c,q,y+26,w0[i],2,'#d9c49a');this.chips.push({x:q-3,y:y+2,w:w0[i]+6,h:28});}q+=w0[i]+7;});if(this.said&&!this.fix&&ws.length)text(c,'.',q-6,y+16,z,INK);
  if(this.fix&&ws.length&&m)R(c,x+9,y+16,sum-4,2,'#b0282e');if(cur){const on=Math.floor(t*2.4)%2;R(c,q,y+26,22,2,on?TEAL:'#d9c49a');}
  if(m){const yy=y+(ws.length?42:15);P.tick(c,x+10,yy-6,1.6,'#2f9e68');text(c,m,x+26,yy,z,'#1d6a45');}};
 g.draw=function(c,t){const rt=this.rt,v=rt.vw,turn=rt.turn,big=this.fl>420;S.back(this,c,BG,{y:0,low:40});
  this.board(c,t);this.old(c,t);
  /* the bowls on the worktop */
  const B=this.bowl,k=this.k;if(this.gone&&(!B||this.gone.e!==B.e)){const e=this.gone;c.globalAlpha=1-e.x;this.dish(c,e.e.d.i,this.wx+e.x*150,this.wy,k);c.globalAlpha=1;}
  if(B){const e=B.x*B.x,x=this.wx+e*170,y=this.wy;c.globalAlpha=1-e*0.6;S.blob(c,x+4,y-3,34*k,0.35);if(this.ph==='taste'&&!this.held&&!this.fly&&this.eating==null)S.ring(c,x,y-29*k,45*k,t);this.dish(c,B.e.d.i,x,y,k);
   const low=/rice|egg/.test(B.e.d.n)?18*k:0;if(B.spoon&&!this.held&&!this.fly&&this.eating==null){const b=this.ph==='taste'?Math.sin(t*5)*2:0;this.spoon(c,x+6*k,y-(39*k-low)+b,-0.75,0.9*k);}
   if(B.e.d.i!==DIRTY&&!low&&B.e.d.i!==4){c.globalAlpha=0.5*(1-e);for(let i=0;i<3;i++){const u=(t*0.5+i/3)%1;c.globalAlpha=(1-u)*0.45*(1-e);step(c,Math.round(x-14+i*13+Math.sin(t*2+i*2)*3),Math.round(y-(57+u*20)*k),5,7,'#fff8ea');}}c.globalAlpha=1;}
  /* Chloe */
  const im=pic(HERS),fi=this.eating!=null?FACE.eat:this.face==='talk'?(rt.speaking>0&&Math.floor(t*8)%2?FACE.talk:FACE.calm):FACE[this.face]!=null?FACE[this.face]:0,blink=fi===0&&(t%3.1)>2.98,sh=this.shake>0?Math.round(Math.sin(t*46)*3):0,up=this.held&&this.held.x<this.hr+40?-1:0;
  const bob=Math.round(Math.sin(t*1.9)*0.8);if(im){c.save();c.beginPath();c.rect(-v.l,0,Math.ceil(v.W),this.tt+4);c.clip();c.globalAlpha=0.25;c.fillStyle='#1a0c05';c.beginPath();c.ellipse(this.bx+146*this.bs,this.by+214*this.bs,82*this.bs,60*this.bs,0,0,7);c.fill();c.globalAlpha=1;this.cell(c,im,blink?1:fi,4,256,256,this.bx+sh,this.by+1+bob+up,this.bs);c.restore();}
  this.fxDraw(c);if(this.lit){const s=this.lit;plate(c,s,this.bx+148*this.bs,this.by+206*this.bs,{z:18,h:26,pad:22,fill:GLOW[s]||GOLD,foot:'#b98a4a'});}
  /* the word tiles, on a board */
  const l=-v.l,W=Math.ceil(v.W);c.globalAlpha=0.35;R(c,l,this.tt-3,W,4,'#1a0c05');c.globalAlpha=1;const bh=big?this.th+24:Math.ceil(v.H)-this.tt+4;R(c,l,this.tt,W,bh,INK);R(c,l,this.tt+1.5,W,3,'#d99a58');R(c,l,this.tt+4.5,W,bh-(big?9:0),'#7a4a2a');for(let i=0;i<4;i++)R(c,l,this.tt+14+i*14,W,1,'#693d21');if(big)R(c,l,this.tt+bh-4,W,3,'#4e2c18');
  const live=this.ph==='ask',glow=this.show>0||turn&&turn.demo?this.nextTile():[];
  if(this.ph==='ask'||this.ph==='fix'||this.ph==='protest'||(this.ph==='react'&&this.seq.length)){for(const o of this.tray){const hot=live&&!o.on&&glow.indexOf(o.s)>=0&&!(turn&&turn.demo);if(o.on){c.globalAlpha=0.45;step(c,o.x,o.y+2,o.w,o.h-2,'#4e2c18');c.globalAlpha=1;continue;}
     if(hot){c.globalAlpha=0.6+0.4*Math.sin(t*8);step(c,o.x-3,o.y-3,o.w+6,o.h+6,GOLD);c.globalAlpha=1;}panel(c,o.x,o.y,o.w,o.h,hot?'#fff0a0':'#fff4dc',{foot:'#d9b27a',flat:1});text(c,o.s,o.x+o.w/2,o.y+o.h/2-2,this.fz,INK,'center');}
   const b=this.sayB,on=live&&this.seq.length>1,hot=on&&glow[0]==='say';if(hot){c.globalAlpha=0.6+0.4*Math.sin(t*8);step(c,b.x-3,b.y-3,b.w+6,b.h+6,GOLD);c.globalAlpha=1;}panel(c,b.x,b.y,b.w,b.h,on?TEAL:'#8a6a4a',{lip:on?'#8fdcc0':'#a98a68',foot:on?'#1c5c49':'#5c4028',flat:1});text(c,'Say it!',b.x+b.w/2,b.y+b.h/2-2,this.fz+1,on?'#fff':'#cdb596','center');}
  else if(this.ph==='taste'&&!(turn&&turn.demo)){text(c,this.held?'Take it to her mouth.':'Taste it.',320,this.ty+this.th/2-1,17,'#ffe9c0','center');}
  /* what they say */
  const h0=big?52:46;this.sy=Math.min(this.wy-(this.bowl?64*k:40)-44,big?150:122);if(this.sy<108)this.sy=108;
  if(this.talk&&this.ph!=='gap'){const q=this.ph==='ask'||this.ph==='fix'&&!this.replay,ln=this.lines(c,this.talk.s,150);S.beside(c,rt,{x:this.boX-62,side:'right',y:h0,lines:ln.map(s=>({s})),shown:q?rt.written(turn):true,p:q?S.left(rt):null,ty:24});}
  this.mine(c,t);
  /* the spoon on its way */
  if(this.held)this.spoon(c,this.held.x+4,this.held.y-S.holdY(),-0.35,this.k);
  if(this.fly){const f=this.fly,e=Math.min(1,f.t),q=e*e*(3-2*e);this.spoon(c,f.x+(this.mx-f.x)*q,f.y+(this.my-f.y)*q-Math.sin(q*3.14)*16,-0.75+q*0.95,this.k);}
  this.fin.draw(c);};
 /* what the top bar counts: bowls */
 g.countPic=(c,x,y)=>{R(c,x+1,y+6,17,2,INK);step(c,x+2,y+7,15,8,INK);step(c,x+3,y+7,13,7,'#b05a3f');R(c,x+3,y+7,13,2,'#f1c848');R(c,x+6,y+15,7,3,INK);R(c,x+7,y+14,5,3,'#8a4230');R(c,x+13,y+1,2,7,'#d6a062');};
 /* every line this game can say, for the voice builder */
 g.allLines=function(){const out=[],bo=s=>out.push([BOV,s]),me=s=>out.push([HER,s+'.']);DISH.filter(d=>d.i!==DIRTY).forEach(d=>{NEW.forEach(f=>bo(f(d)));bo(ASK.D(d));bo(ASK.T(d));});['A','B','C'].forEach(k=>bo(ASK[k]));Object.values(ON).concat(YES,NO,KNOW,Object.values(LINE),TASTES.map(lookAt)).forEach(bo);
  TASTES.forEach(k=>["It's too ","It's very ","It's "].forEach(s=>me(s+k)));Object.keys(LIKE).forEach(me);return out;};
 return g;
});
})();
