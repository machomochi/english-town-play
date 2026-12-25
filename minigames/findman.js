/* EnglishTown mini-game: Find That Man (October, the east gate of Ying, with Captain Wu). There are no photos in 599 BC, so a guard
   needs words.
     find      the captain repeats what he was told: "He's shorter than me, with curly hair. He looks friendly." The market walks past
               under the gate, both ways, with near-twins who differ in one thing. She taps the right person before they are gone.
               A wrong one stops and says what is wrong with it: "Me? I'm too tall!"
     describe  one person stands in the light for a few seconds, a cart of hay goes past, and they are gone. She builds the description
               from memory: "She is taller than you, with curly hair, and she looks shy." The captain walks into the crowd and comes back
               with whoever fits her words. If that is the wrong one, they are cross about it, and she says it again.
   The heights are always beside the captain's own ("than me"), and "as tall as me" is a real answer. The last one to find is the bell
   maker's boy with the king's new mallet (day 9).
   Levels: 1 two things to listen for, written; 2 three things, written in the first half, she says it first and then the cards come;
   3 three things, voice only, faster, and riddles ("something round").
   Pictures: item-findman-* (tools/draft/ying/findman.py): heads, bodies and things, put together here.
   Needs minigames.js, parts.js, stage.js first. Offline. Parts of this file: words, people, a round, finding, describing, time, drawing. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic,rnd}=L,{R,step,text,textW,panel,INK,GOLD,TEAL}=P;
const A='assets/october/',C='assets/characters/',I=n=>A+'item-findman-'+n+'.png',BG=A+'scene-gate.png',WU='wucap',HER='nar';

/* ================= words =================
   a person: g m or w, h short/same/tall (beside the captain), b thin/strong (men), c curly 1 or 0, l the look, i what they carry */
const HS=['short','same','tall'],LK=['friendly','shy','rude','polite'],IT=['melon','hen','silk','basket','mallet','pole'];
const he=g=>g==='w'?'she':'he',He=g=>g==='w'?'She':'He';
const THING={melon:'a melon',hen:'a hen',silk:'a roll of silk',basket:'an empty basket',mallet:'a mallet',pole:'a long pole'};
const RIDDLE={melon:'something round',hen:'something noisy',silk:'something soft',pole:'something long'};
const CAP={h:(g,h,c)=>He(g)+"'s "+({short:'shorter than me',same:'as tall as me',tall:'taller than me'})[h]+(c==null?'.':c?', with curly hair.':', with straight hair.'),
 l:(g,l)=>He(g)+' looks '+l+'.',b:(g,b)=>He(g)+"'s "+(b==='thin'?'thinner':'stronger')+' than me.',i:(g,i,r)=>He(g)+"'s carrying "+(r&&RIDDLE[i]||THING[i])+'.',c:(g,c)=>He(g)+' has '+(c?'curly':'straight')+' hair.'};
const SAY={hi:'Good morning! So many people today. Help me look.',boy:"The bell maker's boy is lost, with the king's new mallet!",gone:"Oh no, we're too late!",found:{m:"That's him! Thank you.",w:"That's her! Thank you."},
 look:{m:'Look at that man. I forget faces.',w:'Look at that woman. I forget faces.'},who:'So, who am I looking for? And how tall?',c:{m:'And his hair?',w:'And her hair?'},l:{m:'How does he look?',w:'How does she look?'},i:{m:'What is he carrying?',w:'What is she carrying?'},b:'Is he a big man?',
 again:'Sorry? Say it again.',go:'Good. Wait here!',here:{m:'Here he is!',w:'Here she is!'},no:'Oh. Tell me again, please.',boyok:"There you are! The king is waiting for that mallet.",end:'Nobody is lost now. You have better eyes than me!'};
/* a wrong person answers with something true, about the first thing that doesn't fit */
const NO={g:{m:"Me? I'm a man!",w:"Me? I'm a woman!"},tall:"Me? I'm too tall!",short:"Me? I'm too short!",c:c=>c?'Me? My hair is curly!':"Me? My hair isn't curly!",
 thin:"Me? I'm thinner than him!",strong:"Me? I'm stronger than him!",l:l=>"Me? I'm not "+l+'!',i:'Me? Look at my hands!'};
const YES={friendly:'Me? Hello! How are you?',shy:'Oh! Me? Sorry...',rude:"What? I'm busy!",polite:'Yes, Captain. How can I help?'};
const noLine=(p,w,D)=>{if(p.g!==w.g)return NO.g[p.g];for(const k of D)if(p[k]!==w[k]){if(k==='h')return HS.indexOf(p.h)>HS.indexOf(w.h)?NO.tall:NO.short;if(k==='c')return NO.c(p.c);if(k==='b')return NO[p.b]||NO.i;if(k==='l')return NO.l(w.l);return NO.i;}return NO.i;};
/* what she says: the clip, and how a slip or another fact looks on a card */
const HERS={h:(g,h)=>He(g)+' is '+({short:'shorter than you',same:'as tall as you',tall:'taller than you'})[h]+',',c:(g,c)=>'with '+(c?'curly':'straight')+' hair,',l:(g,l)=>'and '+he(g)+' looks '+l+'.',i:(g,i)=>He(g)+' is carrying '+THING[i]+'.',b:(g,b)=>He(g)+' is '+(b==='thin'?'thinner':'stronger')+' than you.'};
const SLIP={h:(g,h)=>{const w=h==='short'?['short','shorter']:['tall','taller'];return h==='same'?[He(g)+' is as taller as you,',He(g)+' is same tall as you,']:[He(g)+' is more '+w[1]+' than you,',He(g)+' is '+w[0]+' than you,',He(g)+' than you '+w[1]+','];},
 c:(g,c)=>['with hair '+(c?'curly':'straight')+',','with '+(c?'curly':'straight')+' hairs,'],l:(g,l)=>['and '+he(g)+' look '+l+'.','and '+he(g)+' looks '+(l==='friendly'?'like friendly':'like '+l)+'.'],
 i:(g,i)=>[He(g)+' carrying '+THING[i]+'.',He(g)+' is carry '+THING[i]+'.'],b:(g,b)=>[He(g)+' is more '+(b==='thin'?'thinner':'stronger')+' than you.',He(g)+' is '+b+' than you.']};
const WORDS=['friendly','rude','shy','strong','than','curly','as'];

/* ================= people: one picture from parts, in the figures' own units (the middle 0, the chin 163, the floor 400) ================= */
const Z=0.75,HC=[150,171],BC=[171,190],TC=[105,351],TOPY=-66,PW=180,PH=351,HAND={thin:-61,strong:-90,woman:-63},made={};
const kind=p=>p.g==='w'?'woman':p.b||'thin',arms=p=>p.l==='polite'?'greet':p.i&&p.i!=='mallet'&&p.i!=='pole'?'hug':'side';
function build(p,look){const key=[p.g,p.b,p.c,look,p.i,p.f,p.k].join();if(made[key])return made[key];const hs=pic(I('heads')),bs=pic(I('bodies')),ts=pic(I('things'));if(!hs||!bs||!ts)return null;
 const cv=document.createElement('canvas');cv.width=PW;cv.height=PH;const c=cv.getContext('2d'),kd=kind(p),ar=arms(p),mid=PW/2;c.imageSmoothingEnabled=false;
 const bi=['thin','strong','woman'].indexOf(kd)*9+p.k*3+['side','hug','greet'].indexOf(ar),y=v=>Math.round((v-TOPY)*Z),thing=(n,x)=>c.drawImage(ts,n*TC[0],0,TC[0],TC[1],Math.round(mid+x*Z-TC[0]/2),0,TC[0],TC[1]);
 c.drawImage(bs,bi%9*BC[0],Math.floor(bi/9)*BC[1],BC[0],BC[1],Math.round(mid-BC[0]/2),y(148),BC[0],BC[1]);
 const n=IT.indexOf(p.i);if(ar==='hug'){thing(n,0);thing(6,0);}else if(ar==='side'&&n>=4){thing(n,HAND[kd]);thing(7,HAND[kd]);}
 const hi=((p.g==='w'?2:0)+p.f)*10+(p.c?5:0)+look;c.drawImage(hs,hi%10*HC[0],Math.floor(hi/10)*HC[1],HC[0],HC[1],Math.round(mid-HC[0]/2),y(-50),HC[0],HC[1]);return made[key]=cv;}
const LOOK={polite:0,friendly:1,shy:2,rude:3,cross:4};
/* o {walk (steps so far), lean, hop, cross, bow} */
function person(c,p,x,y,h,o){o=o||{};const cv=build(p,o.cross?4:LOOK[p.l]);S.blob(c,x,y-1,h*(p.b==='strong'?0.24:0.19),0.3);if(!cv)return;const k=h/400/Z,W=PW*k,cut=Math.round(((p.g==='w'?386:300)-TOPY)*Z),bot=PH-cut,yy=y-(400-TOPY)*Z*k,w=o.walk,moving=w!=null,up=moving?Math.abs(Math.sin(w))*h*0.02:0;
 c.save();c.translate(Math.round(x),y);if(o.lean)c.rotate(o.lean);c.translate(0,-y);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 /* the feet go up one after the other behind the hem; the rest of the body swings a little above them */
 for(const s of[0,1]){const l=moving?Math.max(0,Math.sin(w+s*Math.PI))*h*0.05:0;c.drawImage(cv,s*PW/2,cut-6,PW/2,bot+6,-W/2+s*W/2,yy+(cut-6)*k-l,W/2,(bot+6)*k);}
 c.translate(0,yy+cut*k-up-(o.hop||0));if(moving)c.rotate(Math.sin(w)*0.025);if(o.bow){/* the head and the shoulders come down */c.transform(1,0,o.bow*0.25,1-o.bow*0.1,0,0);}
 c.drawImage(cv,0,0,PW,cut+1,-W/2,-cut*k,W,(cut+1)*k);c.imageSmoothingEnabled=false;c.restore();}

MiniGames.titles.findman='Find That Man';
MiniGames.register('findman',function(){
 const g={view:{minH:288},cfg:{warm:0,rush:7},rulebook:true,controls:'tap',clock:[0,24,22,20],minWords:3,maxWords:10,title:'FIND THAT MAN',capX:375,outro:true,voice:WU,
  card:{host:'Captain Wu',face:C+'face-ying-wu.png',goal:'Listen. Find the right person in the crowd.'}};

 /* ================= a round: four to find, three to describe ================= */
 g.makeWords=function(list,ctx,opts){this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));const ids=[pick(['friendly','polite']),'rude','shy',pick(['strong','thin']),'than','curly','as'];
  this.list=ids.map((w,i)=>({w,f:i===2||i===4||i===6?'tell':'find',boy:w==='curly'}));
  return this.list.map(d=>{const w=Object.assign({},S.word(d.w)||{id:d.w,t:d.w});w.isNew=true;if(w.pic!==true)w.draw=S.hearIcon;return w;});};
 g.init=function(rt){this.rt=rt;this.fin=new S.Finger(this);const d=rt.dir,demo=d.q.some(x=>x.demo),n=rt.words.length;
  d.q=(demo?[{word:rt.words[0],phase:'show',text:true,demo:true}]:[]).concat(rt.words.map((w,i)=>({word:w,phase:i===n-1?'finale':'rush',special:i===n-1})));d.finale=true;this.left=this.list.slice();
  S.preload([BG,I('heads'),I('bodies'),I('things'),I('cart'),C+'figure-ying-wu.png',C+'figure-ying-her.png',C+'figure-ying-servant.png']);
  this.crowd=[];this.who=null;this.cards=null;this.talk=null;this.mine=null;this.act=0;this.nod=0;this.q=null;this.cartX=null;this.ph='gap';this.w=0;this.then=null;this.low=0;this.show=0;this.over=0;this.cx=52;this.flip=1;this.onView(rt.vw);};
 g.begin=function(){this.kSay(SAY.hi);this.wait('talk',0.1,()=>this.turnOn());};
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),mid=fl>330;this.big=fl>400;this.k=this.big?1.3:mid?1.14:1;this.hh={short:126*this.k,same:154*this.k,tall:182*this.k};this.ch=this.big?62:mid?54:48;this.cy=fl-this.ch-(this.big?16:6);
  this.f0=fl-(this.big?44:7);this.f1=this.cy-(this.big?18:7);this.rows=[0,1,2].map(i=>this.f0-i*(this.big?26:mid?19:13));this.x0=-v.l-60;this.x1=640+v.r+60;this.box=[0,1,2].map(i=>({x:6+i*212,y:this.cy,w:204,h:this.ch}));if(this.fin)this.fin.stop();};
 g.feet=function(){const e=this.low*this.low*(3-2*this.low);return this.f0+(this.f1-this.f0)*e;};

 g.wait=function(ph,w,then){this.ph=ph;this.w=w;this.then=then;};
 g.kSay=function(s){const l=[].concat(s);this.talk={l};this.nod=0.3;S.speak(this.rt,l.map(x=>[WU,x]),this.rt.dir.slow);};
 g.voiceOf=p=>p.g==='w'?'yingwoman':'yingman';
 g.pSay=function(o,s){for(const z of this.crowd)z.say=null;o.say=s;o.sayT=2.2;S.speak(this.rt,[[this.voiceOf(o.p),s]]);};
 g.live=function(){const rt=this.rt,t=rt.turn;return /^(find|ans|say)$/.test(this.ph)&&!!t&&!t.done&&!(rt.lockT>0)&&!rt.ending;};
 g.turnOn=function(){for(const z of this.crowd)z.say=null;const rt=this.rt,dq=rt.dir.q;if(dq.length>1&&dq[0].phase==='finale')dq.push(dq.shift());const t=rt.nextTurn();if(!t){this.finish();return;}
  let d;if(t.demo)d={w:t.word.id,f:'find'};else if(t.phase==='again'||!this.left.length)d={w:t.word.id,f:'find'};else d=this.left.shift();
  this.make(d,t);};
 /* the person the word is about */
 g.make=function(d,t){const lv=t.demo?1:this.level,w=d.w,q=this.q={f:d.f,boy:d.boy,miss:0,help:0},look=LK.indexOf(w)>=0;let p;
  if(d.boy)p={g:'m',h:'short',b:'thin',c:1,l:'friendly',i:'mallet',f:0,k:0};
  else{p={g:pick(['m','w']),h:w==='as'?'same':w==='than'?pick(['short','tall']):pick(['short','tall','tall','same','short']),b:null,c:Math.random()<0.5?1:0,l:look?w:pick(LK),i:pick(IT),f:Math.floor(Math.random()*2),k:Math.floor(Math.random()*3)};if(w==='strong'||w==='thin'){p.g='m';p.b=w;}if(this.last&&this.last.g===p.g&&!p.b&&w!=='strong'&&Math.random()<0.6)p.g=p.g==='m'?'w':'m';if(p.g==='m'&&!p.b)p.b=pick(['thin','strong']);if(p.g==='w')p.b=null;if(d.f==='tell'&&p.l==='polite'&&p.g==='w')p.l='friendly';}
  this.fix(p);this.last=p;q.p=p;
  /* what is said about them: the height, the word's own thing, and one or two more */
  const own=look?'l':w==='curly'?'c':w==='strong'||w==='thin'?'b':null,D=['h'];if(own)D.push(own);const more=shuffle(['c','l','i'].filter(k=>D.indexOf(k)<0&&!(k==='i'&&!p.i)));
  if(d.f==='tell'){q.D=['h','c','l'].concat(lv>1?(p.i&&(p.g==='w'||Math.random()<0.6)?['i']:p.b?['b']:[]):[]);this.tell(t);return;}
  while(D.length<(lv===1?2:3)&&more.length)D.push(more.shift());if(d.boy&&D.indexOf('i')<0){if(D.length>2)D.pop();D.push('i');}q.D=D;this.find(t);};
 g.fix=p=>{if(p.l==='polite')p.i=null;if(p.g==='w')p.b=null;else if(!p.b)p.b='thin';return p;};
 g.fits=(p,w,D)=>p.g===w.g&&D.every(k=>p[k]===w[k]);

 /* ================= part one: find ================= */
 g.find=function(t){const q=this.q,w=q.p,lv=this.level,list=[],add=o=>{const p=this.fix(Object.assign({},w,o));if(!this.fits(p,w,q.D)&&!list.some(z=>JSON.stringify(z)===JSON.stringify(p)))list.push(p);};
  /* the near-twins: the same person, but for one thing */
  for(const k of q.D){if(k==='h')add({h:pick(HS.filter(x=>x!==w.h))});if(k==='c')add({c:w.c?0:1});if(k==='l')add({l:pick(LK.filter(x=>x!==w.l&&!(x==='polite'&&q.D.indexOf('i')>=0)))});if(k==='b')add({b:w.b==='thin'?'strong':'thin'});if(k==='i')add({i:pick(IT.filter(x=>x!==w.i))});}
  if(q.D.indexOf('b')<0)add({g:w.g==='m'?'w':'m'});
  const n=t.demo?4:lv===1?5:lv===2?6:7;for(let i=0;i<30&&list.length<n;i++)add({g:pick(['m','w']),h:pick(HS),b:pick(['thin','strong']),c:pick([0,1]),l:pick(LK),i:pick(IT),f:pick([0,1]),k:pick([0,1,2])});
  const o=shuffle(list).slice(0,n),at=t.demo?1:1+Math.floor(Math.random()*(o.length-1));o.splice(at,0,w);
  const sp=Math.sqrt(Math.max(0.7,this.rt.speed())),T=(t.demo?10:[0,11.5,10,8.4][lv])/sp;this.v=(this.x1-this.x0)/T;const gap=Math.max(1.05,1.55/sp);q.gap=gap;let side=pick([1,-1]);
  this.crowd=this.crowd.filter(z=>z.x>this.x0&&z.x<this.x1).concat(o.map((p,i)=>{side=Math.random()<0.7?-side:side;return {p,want:p===w,dir:side,row:i%3,e:i*gap,x:side>0?this.x0:this.x1,w:rnd(0,6),v:rnd(0.94,1.06),st:0};}));
  q.want=this.crowd.find(z=>z.want);q.want.v=1;
  if(t.clock){const m=at*gap+T+1.5;t.clock.t=t.clock.max=m;}
  this.who=null;this.cards=null;this.mine=null;this.wt=0;this.tellIt();};
 g.lines=function(){const q=this.q,p=q.p,D=q.D,r=this.level===3,l=[CAP.h(p.g,p.h,D.indexOf('c')>=0?p.c:null)];if(D.indexOf('b')>=0)l.push(CAP.b(p.g,p.b));if(D.indexOf('l')>=0)l.push(CAP.l(p.g,p.l));if(D.indexOf('i')>=0)l.push(q.boy?CAP.i(p.g,'mallet'):CAP.i(p.g,p.i,r));return l;};
 g.tellIt=function(){const q=this.q;q.l=this.lines();this.ph='find';this.act=0;if(q.boy&&!q.told){q.told=1;this.talk={l:q.l,ask:1};this.nod=0.3;S.speak(this.rt,[[WU,SAY.boy]].concat(q.l.map(x=>[WU,x])),this.rt.dir.slow);return;}this.kSay(q.l);this.talk.ask=1;};
 g.at=function(x,y){let b=null,bd=1e9;for(const o of this.crowd){if(o.gone||o.st===2||this.wt<o.e&&o.x!==o.x)continue;const f=this.rows[o.row],h=this.hh[o.p.h],w=h*(o.p.b==='strong'?0.27:0.2)+7;if(Math.abs(x-o.x)<w&&y<f+8&&y>f-h-8){const d=Math.abs(x-o.x)+o.row*6;if(d<bd){bd=d;b=o;}}}return b;};
 g.tap=function(o){const rt=this.rt,t=rt.turn,q=this.q;if(!o||o.st)return;const f=this.rows[o.row],h=this.hh[o.p.h];
  if(o.want){o.st=2;o.hop=0.3;rt.fxRight(o.x,f-h*0.42+38);if(!t.missed&&!t.hint){rt.test(t.word.id,true);if(q.D.indexOf('c')>=0)rt.test('curly',true);}if(t.special||q.boy)rt.fxHearts(o.x,f-h*0.4);
   for(const z of this.crowd)z.say=null;o.say=YES[o.p.l];o.sayT=3;this.talk={l:[q.boy?SAY.boyok:SAY.found[o.p.g]]};this.nod=0.3;S.speak(rt,[[this.voiceOf(o.p),o.say],[WU,this.talk.l[0]]]);this.wait('talk',0.9,()=>{rt.endTurn(t);o.st=0;o.dir=o.x>320?1:-1;this.rush=1;this.turnOn();});return;}
  o.st=1;o.cross=1;o.stT=2.4;rt.fxWrong(o.x,f-h*0.42+38);q.miss++;const s=noLine(o.p,q.p,q.D);rt.test(t.word.id,false);if(!t.missed)rt.markMiss();if(rt.failed){this.over=1;}
  this.pSay(o,s);if(q.miss>1)q.help=1;};
 g.gone=function(){/* the right one has left */const rt=this.rt,t=rt.turn;if(t&&!t.done&&!t.demo&&t.clock){t.clock.t=0.0001;rt.talkT=0;}};

 /* ================= part two: describe ================= */
 g.tell=function(t){const q=this.q;S.moreTime(t,1.9);this.cards=null;this.mine=null;this.rush=1;this.crowd=this.crowd.filter(o=>this.wt>=o.e||o.st);q.step=0;q.claim={};q.said=[];q.fixing=false;this.who={p:q.p,x:this.x1+20,to:345,dir:-1,w:0,hold:1.8};this.ph='come';this.talk=null;};
 g.stand=function(){const q=this.q,rt=this.rt;this.kSay(SAY.look[q.p.g]);q.look=q.look0=[0,5,4.2,3.4][this.level]/Math.sqrt(Math.max(0.8,rt.speed()));this.ph='look';};
 g.cart=function(){this.ph='cart';this.cartX=this.x0-150;Sound.tone(110,0.5,'sawtooth',0.02,90);};
 g.askNext=function(){const q=this.q,k=q.D[q.step],pg=(q.claim.g||q.p.g),s=k==='h'?SAY.who:k==='b'?SAY.b:SAY[k][pg];this.talk={l:[s]};this.nod=0.3;q.asked=s;S.speak(this.rt,[[WU,s]],this.rt.dir.slow);
  this.make3(k,pg);if(this.level>1&&q.step===0&&!q.tried){q.tried=1;this.ph='say';this.sayT=0;this.act=0;this.cards=null;}else this.deal();};
 g.deal=function(){this.cards=this.three;this.flip=0;this.ph='ans';this.act=0;Sound.place();};
 /* three cards: what is true, a slip of the tongue, and something true about somebody else */
 g.make3=function(k,pg){const q=this.q,p=q.p,g0=k==='h'?p.g:pg,v=p[k],r=[{s:HERS[k](g0,v),v,g:g0,ok:1}],sl=shuffle(SLIP[k](g0,v));let o;
  if(k==='h'&&Math.random()<0.4)o={s:HERS.h(g0==='m'?'w':'m',v),v,g:g0==='m'?'w':'m'};else{const z=k==='h'?pick(HS.filter(x=>x!==v)):k==='c'?(v?0:1):k==='l'?pick(LK.filter(x=>x!==v&&!(x==='polite'&&p.i))):k==='i'?pick(IT.filter(x=>x!==v)):v==='thin'?'strong':'thin';o={s:HERS[k](g0,z),v:z,g:g0};}
  r.push(o,{s:sl[0],slip:1});this.three=shuffle(r);};
 g.choose=function(i){const o=this.cards&&this.cards[i],rt=this.rt,t=rt.turn,q=this.q,b=this.box[i];if(!o||o.off||this.ph!=='ans'||!this.live())return;const k=q.D[q.step];
  if(o.slip){o.off=1;q.miss++;rt.fxWrong(b.x+b.w/2,b.y-16);rt.test(k==='h'?(q.p.h==='same'?'as':'than'):t.word.id,false);if(!t.missed)rt.markMiss();if(rt.failed){this.over=1;return;}this.talk={l:[SAY.again]};this.nod=0.3;S.speak(rt,[[WU,SAY.again]]);return;}
  Sound.right(q.step);o.done=1;if(k==='h')q.claim.g=o.g;q.claim[k]=o.v;q.said[q.step]=o.s;this.mine=q.said.slice();S.speak(rt,[[HER,o.s]]);
  this.wait('talk',0.12,()=>{this.cards=null;do q.step++;while(q.fixing&&q.step<q.D.length&&q.claim[q.D[q.step]]===q.p[q.D[q.step]]);if(q.step<q.D.length)this.askNext();else this.fetch();});};
 /* he walks into the crowd and comes back with whoever fits */
 g.fetch=function(){const q=this.q,p=this.fix(Object.assign({},q.p,q.claim));if(q.claim.i)p.i=q.claim.i;q.got=p;q.right=this.fits(p,q.p,q.D);if(q.claim.g!==q.p.g)q.right=false;this.kSay(SAY.go);this.who=null;this.wait('talk',0.1,()=>{this.ph='away';this.talk=null;});};
 g.back=function(){const q=this.q;this.ph='back';this.who={p:q.got,x:this.x1+70,to:270,dir:-1,w:0};};
 g.arrive=function(){const rt=this.rt,t=rt.turn,q=this.q,o=this.who,y=this.feet()-this.hh[o.p.h]*0.42+38;
  if(q.right){this.talk={l:[SAY.here[o.p.g]]};this.nod=0.3;o.say=YES[o.p.l];o.sayT=3;o.hop=0.3;S.speak(rt,[[WU,this.talk.l[0]],[this.voiceOf(o.p),o.say]]);if(!t.missed&&!t.hint){rt.test(t.word.id,true);rt.test(q.p.h==='same'?'as':'than',true);if(q.p.c)rt.test('curly',true);}rt.fxRight(o.x,y);if(t.special)rt.fxHearts(o.x,y);
   this.wait('talk',0.9,()=>{rt.endTurn(t);this.mine=null;o.to=this.x1+80;this.leaving=o;this.who=null;this.turnOn();});return;}
  /* the wrong one: the right one looks round the corner, so that she can see what was different */
  q.miss++;o.cross=1;rt.fxWrong(o.x,y);rt.test(t.word.id,false);if(!t.missed)rt.markMiss();o.say=noLine(o.p,q.p,q.D);o.sayT=9;S.speak(rt,[[this.voiceOf(o.p),o.say]]);if(rt.failed){this.over=1;return;}
  this.peek={p:q.p,x:this.x1+30,to:496,w:0};
  this.wait('talk',0.7,()=>{o.say=null;this.kSay(SAY.no);this.wait('talk',0.2,()=>{this.leaving=o;o.to=this.x0-60;o.say=null;this.who=null;q.fixing=true;const bad=q.D.findIndex(k=>q.claim[k]!==q.p[k]||k==='h'&&q.claim.g!==q.p.g);if(q.claim.g!==q.p.g){/* he or she: the whole sentence again */q.said=[];q.claim={g:q.p.g};q.step=0;q.fixing=false;}else{q.step=Math.max(0,bad);q.said[q.step]='...';}this.mine=q.said.slice();this.askNext();});});};
 g.onTimeUp=function(turn){const rt=this.rt,q=this.q;if(this.fin.busy())this.fin.stop();this.rt.test(turn.word.id,false);if(rt.failed){this.over=1;}
  if(q.f==='find'){const o=q.want;this.kSay(SAY.gone);o.st=2;o.x=Math.max(130,Math.min(560,o.x));o.late=1;this.wait('talk',0.8,()=>{rt.endTurn(turn);o.st=0;this.rush=1;this.turnOn();});return;}
  this.cards=null;this.peek=null;this.cx=52;const l=q.D.map(k=>HERS[k](q.p.g,q.p[k]));this.mine=l;this.who={p:q.p,x:345,to:345,w:0};this.talk={l:[SAY.gone]};S.speak(rt,[[WU,SAY.gone]].concat(l.map(s=>[HER,s])));this.wait('talk',0.8,()=>{rt.endTurn(turn);this.mine=null;const o=this.who;this.who=null;if(o){this.leaving=o;o.to=this.x1+80;}this.turnOn();});};
 g.finish=function(){if(this.over)return;this.over=1;this.rush=1;this.cards=null;this.mine=null;this.q=null;this.kSay(SAY.end);[392,494,587,784].forEach((f,i)=>Sound.tone(f,0.5,'sine',0.04,null,i*0.13));this.wait('talk',1.1,()=>this.rt.endRound());};
 g.onHear=function(){const q=this.q;if(!q||!this.live())return;if(this.ph==='find'){this.kSay(q.l);this.talk.ask=1;}else{this.talk={l:[q.asked]};S.speak(this.rt,[[WU,q.asked]],true);}};
 g.onHint=function(){const t=this.rt.turn,q=this.q;if(!this.live()||!t||t.hint)return;this.rt.hint();this.show=4;if(this.ph==='find'){this.kSay(q.l);this.talk.ask=1;}else{if(this.ph==='say')this.deal();q.help=1;const w=this.cards.filter(o=>!o.ok&&!o.off);if(w.length>1)w[0].off=1;}};

 /* ================= her finger ================= */
 g.onDown=function(x,y){if(!this.live())return false;if(this.ph==='find'){const o=this.at(x,y);if(!o)return false;this.tap(o);return true;}
  if(this.ph==='say'){if(y>this.cy-6){this.deal();return true;}return false;}for(let i=0;i<3;i++)if(P.inBox(this.box[i],x,y,4)){this.choose(i);return true;}return false;};
 g.targets=function(){if(!this.live())return [];if(this.ph==='say')return [Object.assign({id:'say'},this.box[2])];if(this.ph==='ans')return this.cards.map((o,i)=>Object.assign({id:'c'+i,off:o.off},this.box[i])).filter(o=>!o.off);
  return this.crowd.map((o,i)=>{const h=this.hh[o.p.h];return {id:'p'+i,o,x:o.x-32,y:this.rows[o.row]-h,w:64,h};}).filter(z=>!z.o.st&&z.o.x>10&&z.o.x<630);};
 g.pick=function(id){if(!this.live())return;if(id==='say')this.deal();else if(id[0]==='c')this.choose(+id.slice(1));else this.tap(this.crowd[+id.slice(1)]);};

 /* ================= time ================= */
 g.glide=function(o,dt,v){const d=o.to-o.x,m=v*dt;o.w+=dt*9;if(Math.abs(d)<=m){o.x=o.to;return true;}o.x+=Math.sign(d)*m;return false;};
 g.update=function(dt){const rt=this.rt,q=this.q,sp=Math.max(0.85,rt.speed()),v=230*Math.sqrt(sp),t=rt.turn;
  if(this.nod>0)this.nod-=dt;if(this.show>0)this.show-=dt;if(this.cards&&this.flip<1)this.flip=Math.min(1,this.flip+dt*4);
  const lowTo=q&&q.f==='tell'?1:0;this.low+=(lowTo-this.low)*(1-Math.pow(0.02,dt));if(Math.abs(this.low-lowTo)<0.01)this.low=lowTo;
  /* the crowd: slow while the captain talks, off quickly when a question is over */
  const on=this.ph==='find',ff=on?(rt.talkT>0.06?0.4:1):this.ph==='talk'&&q&&q.f==='find'&&!this.rush?0.5:this.ph==='talk'?2.6:4.2;if(on||this.ph==='talk'||this.rush)this.wt=(this.wt||0)+dt*(on?ff:0.5);if(on)this.rush=0;
  for(const o of this.crowd){if(o.hop>0)o.hop-=dt;if(o.sayT>0&&(o.sayT-=dt)<=0)o.say=null;if(o.st===1){o.stT-=dt;if(o.stT<=0&&!(rt.talkT>0.06)){o.st=0;o.cross=0;o.say=null;}}
   if(o.st||(q&&q.f==='find'&&this.wt<o.e&&!this.rush))continue;const ov=o.late?0:0;o.x+=o.dir*this.v*o.v*ff*dt+ov;o.w+=dt*this.v*ff*0.085;if(o.x<this.x0-6||o.x>this.x1+6){o.out=1;if(o.want&&on&&q.want===o){o.out=0;o.st=2;if(rt.turn.demo)o.st=0,o.x=o.dir>0?this.x0:this.x1;else this.gone();}}}
  this.crowd=this.crowd.filter(o=>!o.out);
  for(const k of['who','peek','leaving']){const o=this[k];if(o&&o.hold>0){o.hold-=dt;if(!this.crowd.some(z=>z.x>-20&&z.x<660))o.hold=0;}else if(o){if(o.hop>0)o.hop-=dt;const there=o.x===o.to;if(!there&&this.glide(o,dt,k==='leaving'?v*1.5:v)){if(k==='leaving')this.leaving=null;else if(k==='who'&&this.ph==='come')this.stand();}}}
  if(this.ph==='look'){if(!(rt.talkT>0.06)){q.look-=dt;if(q.look<=0)this.cart();}}
  else if(this.ph==='cart'){this.cartX+=dt*(300+60*sp);if(this.who&&this.cartX>this.who.x-10)this.who=null;if(this.cartX>this.x1+150){this.cartX=null;this.askNext();}}
  else if(this.ph==='away'){this.cx+=dt*v*1.7;if(this.cx>this.x1+20)this.back();}
  else if(this.ph==='back'){this.cx=Math.max(52,this.cx-dt*v*1.7);if(this.cx<=52&&this.who&&this.who.x===this.who.to)this.arrive();}
  if(t&&!t.done&&!(rt.talkT>0.05)&&!/^(find|ans|say)$/.test(this.ph))rt.talkT=0.05;
  if(this.peek&&this.ph==='ans'&&q.step>=q.D.length)this.peek=null;if(q&&!q.miss)this.peek=null;
  if(this.ph==='talk'&&!(rt.talkT>0.06)){this.w-=dt*sp;if(this.w<=0&&this.then){const f=this.then;this.then=null;f();}}
  else if(this.ph==='say'&&!(rt.talkT>0.06)){this.sayT+=dt;if(this.sayT>9&&!rt.isAuto())this.deal();}
  if(q&&q.fixing&&/^(talk|away)$/.test(this.ph)&&this.ph==='away')this.peek=null;
  this.auto(dt);this.fin.step(dt);};
 g.auto=function(dt){const rt=this.rt,f=this.fin,q=this.q;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(f.busy()||rt.talkT>0.06||!this.live())return;const demo=!!rt.turn.demo;this.act+=dt;if(this.act<(demo?0.5:0.35))return;
  const bad=!!(rt.auto&&rt.err&&!demo&&Math.random()<rt.err),press=(x,y)=>{this.act=0;f.go([[x,y,0.08]],null,demo?460:900);};
  if(this.ph==='find'){const o=bad?this.crowd.find(z=>!z.want&&!z.st&&z.x>130&&z.x<560):q.want;if(!o||o.st||o.x<(o.dir>0?130:70)||o.x>(o.dir<0?570:600))return;const y=this.rows[o.row]-this.hh[o.p.h]*0.55,sp0=demo?460:900,T=Math.hypot(o.x-f.x,y-f.y)/sp0,x=o.x+o.dir*this.v*o.v*T;const hit=this.at(x,y);if(hit&&hit!==o&&!bad&&Math.abs(hit.x-o.x)<44&&o.x>120&&o.x<580&&hit.dir!==o.dir)return;press(x,y);return;}
  if(this.ph==='say'){const b=this.box[2];press(b.x+b.w/2,b.y+b.h/2);return;}
  let i=this.cards.findIndex(o=>o.ok);if(bad){const w=[0,1,2].filter(j=>!this.cards[j].ok&&!this.cards[j].off);if(w.length)i=pick(w);}const b=this.box[i];press(b.x+b.w/2,b.y+b.h/2);};

 /* ================= drawing ================= */
 g.countPic=(c,x,y)=>{c.fillStyle=INK;c.beginPath();c.arc(x+9,y+11,8,0,7);c.fill();for(const [a,b] of[[3,6],[8,3],[14,6],[1,10],[17,10]]){c.beginPath();c.arc(x+a,y+b,4,0,7);c.fill();}c.fillStyle='#f3b48a';c.beginPath();c.arc(x+9,y+12,5.6,0,7);c.fill();R(c,x+6,y+11,2,2,INK);R(c,x+11,y+11,2,2,INK);R(c,x+7,y+15,5,1,INK);};
 const wrap=(c,s,z,w)=>{const out=[];let l='';for(const x of s.split(' ')){const n=l?l+' '+x:x;if(l&&textW(c,n,z)>w){out.push(l);l=x;}else l=n;}out.push(l);return out;};
 /* the same, with lines about as long as each other */
 const even=(c,s,z,w)=>{let a=wrap(c,s,z,w);for(let k=w-16;k>60;k-=16){const b=wrap(c,s,z,k);if(b.length>a.length||b.some(l=>textW(c,l,z)>k))break;a=b;}return a;};
 g.captain=function(c,t){const im=pic(C+'figure-ying-wu.png'),h=this.hh.same*1.07,w=h*0.42,f=this.feet(),walk=/^(away|back)$/.test(this.ph)&&this.cx>52,y=f+(walk?-Math.abs(Math.sin(t*10))*4:0)-(this.nod>0?Math.sin(this.nod/0.3*Math.PI)*3:0);S.blob(c,this.cx,f-1,w*0.42,0.32);if(im)S.cover(c,im,Math.round(this.cx-w*0.54),y-h,w,h);};
 g.one=function(c,o,f,t){const h=this.hh[o.p.h],moving=o.to!=null?o.x!==o.to:!o.st,bw=o.p.l==='polite'?Math.max(0,Math.sin(t*2.4+(o.e||0)))*(moving?0.5:1):0;person(c,o.p,o.x,f,h,{walk:moving?o.w:null,hop:o.hop>0?L.hopY(o.hop):0,cross:o.cross,bow:o.cross?0:bw});
  if(o.cross&&o.say){const x=o.x+h*0.2,y=f-h+4+Math.sin(t*9)*1.5;for(const [a,b] of[[-1,-1],[1,-1],[-1,1],[1,1]]){R(c,x+a*3-(a<0?5:0),y+b*3-1,6,2.4,'#c0261c');R(c,x+a*3-1,y+b*3-(b<0?5:0),2.4,6,'#c0261c');}}};
 /* over the head where there is room, else beside it with the tail at the mouth */
 g.pTalk=function(c,o,f){if(!o||!o.say||o.x<8||o.x>632)return;const rt=this.rt,h=this.hh[o.p.h],y=f-h-4,w=textW(c,o.say,14)+36,b=this.capB,bx=Math.max(4,Math.min(636-w,o.x-w/2)),hit=b&&y-33<b.y+b.h&&bx<b.x+b.w+4&&bx+w>b.x-4;if(y>=82+rt.vw.top&&!hit){P.say(c,o.say,o.x,y,{on:rt.speaking>0,t:rt.t,min:4,max:636});return;}
  const l=o.x>380,d=h*(o.p.b==='strong'?0.3:0.24)+8,ls=even(c,o.say,14,this.peek?120:l?240:210);S.beside(c,rt,{side:l?'right':undefined,x:Math.round(o.x+(l?-d:d)),y:Math.max(44+rt.vw.top,f-h*0.86,b&&!l&&b.x+b.w>o.x+d?b.y+b.h+5:0),lines:ls.map(s=>({s})),shown:true,ty:Math.round(h*0.12)+6});};
 /* the painting moves with their feet (one step nearer when she describes), so that nobody floats in front of the carts */
 g.back2=function(c){const v=this.rt.vw,more=Math.ceil(this.f0-this.f1)+2,px=this.pan||(this.pan={rt:{}}),n=()=>{};px.rt.vw=Object.assign({},v,{H:v.H+more});S.back(px,{save:n,restore:n,setTransform:n,drawImage:n},BG,{y:0,low:60});
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(px._back.cv,0,-Math.round((this.f0-this.feet())*v.S));c.restore();};
 g.draw=function(c,t){const rt=this.rt,q=this.q,v=rt.vw,tell=q&&q.f==='tell',f=this.feet();this.back2(c);
  if(this.low>0.02){/* the light through the gate */const a=this.low*(0.85+0.15*Math.sin(t*1.3));c.fillStyle='#fff2b8';for(const [w,k] of[[96,0.1],[74,0.12],[50,0.1]]){c.globalAlpha=k*a;c.beginPath();c.moveTo(345-w*0.45,0);c.lineTo(345+w*0.45,0);c.lineTo(345+w,f-2);c.ellipse(345,f-2,w,12,0,0,Math.PI);c.lineTo(345-w,f-2);c.fill();}c.globalAlpha=1;}
  const cr=this.crowd.slice().sort((a,b)=>(a.st?1:0)-(b.st?1:0)||b.row-a.row||a.x-b.x);for(const o of cr){const y=this.rows[o.row];this.one(c,o,y,t);if(o.want&&!o.st&&this.ph==='find'&&(this.show>0||rt.turn&&rt.turn.demo&&o.x>120&&o.x<560))S.ring(c,o.x,y-this.hh[o.p.h]*0.78,30,t);if(o.want&&o.late&&o.st)S.ring(c,o.x,y-this.hh[o.p.h]*0.78,30,t);}
  if(tell||this.leaving){const im=pic(C+'figure-ying-her.png'),h=this.hh.same*0.98,hx=588,k=this.low;if(im&&k>0.02){const x=hx+(1-k)*120;S.blob(c,x,f-1,h*0.19,0.3);S.cover(c,im,Math.round(x-h*0.22),f-h-(rt.talkT>0.06&&this.ph==='talk'?Math.abs(Math.sin(t*6)):0),h*0.44,h);}
   if(this.leaving)this.one(c,this.leaving,f-6,t);if(this.peek)this.one(c,this.peek,f-3,t);if(this.who)this.one(c,this.who,f-(this.ph==='come'||this.ph==='look'||this.ph==='cart'?2:1),t);}
  if(this.ph==='look'){const o=this.who;S.dial(c,o.x,f+14,9,Math.max(0,q.look/q.look0));}
  if(this.cartX!=null){const im=pic(I('cart')),k=this.k*1.02,x=Math.round(this.cartX),b=Math.abs(Math.sin(t*9))*1.6;S.blob(c,x-10,f+9,105*k,0.3);if(im)S.cover(c,im,x-124*k,f+11-202*k-b,247*k,202*k);const s=pic(C+'figure-ying-servant.png'),h=this.hh.same;S.blob(c,x+148*k,f+9,h*0.2,0.3);if(s){c.save();c.translate(x+148*k,f+10);c.rotate(0.06+Math.sin(t*9)*0.03);S.cover(c,s,-h*0.2375,-h-Math.abs(Math.sin(t*9))*3,h*0.475,h);c.restore();}}
  this.captain(c,t);
  if(this.cards||this.ph==='say')this.lower(c,t);else if(this.mine&&this.mine.length)this.slip(c);
  this.says(c,t);for(const o of cr)this.pTalk(c,o,this.rows[o.row]);this.pTalk(c,this.who,f);this.fin.draw(c);};
 /* her whole sentence, on one long slip where the cards were */
 g.slip=function(c){const b=this.box,q={x:b[0].x,y:b[0].y,w:b[2].x+b[2].w-b[0].x,h:this.ch},s=this.mine.join(' '),z=this.big?18:textW(c,s,16)<q.w-40?16:15,ls=even(c,s,z,q.w-40);card(c,q,{});ls.forEach((l,k)=>text(c,l,q.x+q.w/2,q.y+q.h/2-1+(k-(ls.length-1)/2)*(z+3),z,INK,'center'));};
 const card=(c,b,o)=>{panel(c,b.x,b.y,b.w,b.h,o.off?'#cdbb9e':o.done?'#c9f2d2':o.lit?'#fff0a0':'#f6e3b4',{line:o.done?'#2f9e68':o.lit?'#c9740c':INK,foot:'#cfa765',lip:'#fff3d2'});for(let x=b.x+17;x<b.x+b.w-4;x+=17)R(c,x,b.y+4,1,b.h-10,'rgba(160,112,52,0.22)');for(const y of[b.y+5,b.y+b.h-9])R(c,b.x+2,y,b.w-4,2,o.off?'#a08a70':'#b2403a');};
 g.lower=function(c,t){const b=this.box,q=this.q,h=this.ch;if(this.ph==='say'){for(let i=0;i<2;i++){card(c,b[i],{});text(c,'?',b[i].x+b[i].w/2,b[i].y+h/2-1,28,'#a0763c','center','J');}const z=b[2];c.globalAlpha=0.35+0.3*Math.sin(t*6);step(c,z.x-3,z.y-3,z.w+6,z.h+6,GOLD);c.globalAlpha=1;panel(c,z.x,z.y,z.w,z.h,TEAL,{lip:'#8fdcc0',foot:'#1c5c49'});text(c,'I said it',z.x+z.w/2,z.y+z.h/2-2,17,'#fff','center');return;}
  this.cards.forEach((o,i)=>{const f=this.flip,w=f<1?Math.max(8,b[i].w*Math.abs(1-2*f)):b[i].w,bb={x:b[i].x+(b[i].w-w)/2,y:b[i].y,w,h};if(this.ph==='talk'&&!o.done&&this.cards.some(z=>z.done))c.globalAlpha=0.45;card(c,bb,{off:o.off,done:o.done,lit:(q.help||this.show>0)&&o.ok&&Math.sin(t*8)>-0.2});
   if(f>=1){const z=this.big?17:15,s=o.s.replace(/,$/,''),ls=textW(c,s,z)<=b[i].w-14?[s]:wrap(c,s,z,b[i].w*0.72);ls.forEach((l,k)=>text(c,l,b[i].x+b[i].w/2,b[i].y+h/2-1+(k-(ls.length-1)/2)*(z+2),z,o.off?'#8f7a5c':INK,'center'));if(o.off)R(c,b[i].x+14,b[i].y+h/2-1,b[i].w-28,2,'#cf4436');}c.globalAlpha=1;});};
 /* the captain's words over his cap, the tail on his head; o {lines, shown, p, y: the tip} */
 g.capSays=function(c,o){const rt=this.rt,ls=o.shown?o.lines:[],F=o.p!=null,x=Math.max(6,Math.round(this.cx-46)),w=o.shown?Math.max(...ls.map(l=>textW(c,l,14)))+34+(F?20:0):F?52:30,h=o.shown?10+ls.length*17:27,y=Math.max(42+rt.vw.top,Math.round(o.y)-h-6),k=o.shown?'text':'listen';rt.bubbles[k]=(rt.bubbles[k]|0)+1;
  panel(c,x,y,w,h,'#ffffff');const tx=Math.max(x+14,Math.min(x+w-12,this.cx)),ty=y+h;for(let i=0;i<6;i++){R(c,tx-6+i,ty-1.5+i,12-2*i,1.2,INK);if(i<5)R(c,tx-4.6+i,ty-2+i,9.2-2*i,1.2,'#fff');}
  if(F)P.face(c,x+8+P.faceX(o.p,rt.t),y+6,o.p,15/13);P.speaker(c,x+w-17,y+8,rt.speaking>0,rt.t);ls.forEach((l,i)=>text(c,l,x+8+(F?20:0),y+13+i*17,14,INK));return {x,y,w,h};};
 g.says=function(c,t){const rt=this.rt,q=this.q,tk=this.talk,top=44+rt.vw.top,cap=this.feet()-this.hh.same*1.07;let below=top;this.capB=null;
  if(tk&&!/^(away|back|come|cart)$/.test(this.ph)){const shown=!tk.ask||rt.written()||q&&(q.help||q.boy&&this.show>0)||this.show>0,p=this.ph==='find'?S.left(rt):null;let b;
   if(cap-(shown?tk.l.length*17+10:27)-6>=42+rt.vw.top)b=this.capSays(c,{lines:tk.l,shown,p,y:cap+(this.nod>0?3:0)});
   else{const ls=[].concat(...tk.l.map(s=>even(c,s,14,this.who?150:215))),y=Math.max(top,cap+(ls.length>1?0:12));b=S.beside(c,rt,{x:Math.round(this.cx+this.hh.same*0.25),y,lines:ls.map(s=>({s})),shown,p,ty:Math.min(shown?ls.length*17-2:14,Math.max(13,cap+this.hh.same*0.42-y))});}
   below=b.y+b.h;this.capB=b;}
  if(this.mine&&this.mine.length&&(this.cards||this.ph==='say')){const s=this.mine.join(' ')+(this.ph==='ans'&&q&&q.step<q.D.length&&!q.fixing?' ...':''),ls=even(c,s,14,250);S.beside(c,rt,{side:'right',x:Math.round(588-this.hh.same*0.24),y:Math.max(top,below+5),lines:ls.map(s=>({s})),shown:true,ty:16});}};

 /* every line this game can say (tools/minigame-lines.js) */
 g.allLines=function(){const out=[],seen={},add=(v,s)=>{if(!seen[v+s]){seen[v+s]=1;out.push([v,s]);}},all=o=>typeof o==='string'?[o]:Object.values(o);
  Object.keys(SAY).forEach(k=>all(SAY[k]).forEach(s=>add(WU,s)));
  ['m','w'].forEach(g0=>{const v=g0==='w'?'yingwoman':'yingman';HS.forEach(h=>{[null,0,1].forEach(x=>add(WU,CAP.h(g0,h,x)));add(HER,HERS.h(g0,h));});LK.forEach(l=>{add(WU,CAP.l(g0,l));add(HER,HERS.l(g0,l));add(v,YES[l]);add(v,NO.l(l));});IT.forEach(i=>{add(WU,CAP.i(g0,i));if(RIDDLE[i])add(WU,CAP.i(g0,i,1));add(HER,HERS.i(g0,i));});
   add(v,NO.g[g0]);add(v,NO.i);[0,1].forEach(x=>{add(v,NO.c(x));add(HER,HERS.c(g0,x));});add(v,NO.tall);add(v,NO.short);});
  ['thin','strong'].forEach(b=>{add(WU,CAP.b('m',b));add(HER,HERS.b('m',b));add('yingman',NO[b]);});return out;};
 return g;
});
})();
