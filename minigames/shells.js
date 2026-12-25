/* EnglishTown mini-game: Those Ones, Please (July, Auntie Conch's shell stall on Sunny Island). A near row of baskets under her hand,
   a far row at the back: these are here, those are there. Mimi has a list and a small purse.
     1. She hears or reads what Mimi wants ("Mimi wants three big white shells.") and points at the right basket. The same kind of
        thing is in both rows, so only the colour and the size tell.
     2. Her turn: the thing is near or far, one or many. A thought shows what she wants to say, and three cards lie face down until she
        has said it (microphone) or taps "I said it". What the phone hears is never graded. These for those, and Auntie Conch holds up
        the wrong thing from the wrong row; the other wrong card is a real slip.
     3. Auntie Conch never starts with a fair price. Over the money in the purse: too expensive! Inside it: a deal. Asking once more when
        the price is good may save a coin or two, or only make her laugh.
   A far thing comes down with a hook on a pole. The cat sleeps on the money box and opens its eyes for coins; the wind chime rings when
   a deal is good. The clock everybody sees is the shopper who waits beside the stall.
   Levels: 1 written; 2 written in the first half, more haggling; 3 by ear (the rain got the list), and she tidies the stall: the near row
   goes to the back and the far row comes to the front.
   Pictures: tools/draft/july/shells.py, july-shell-stall.png. Needs minigames.js, parts.js and stage.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,INK,GOLD,RED}=P;
const A='assets/world/',C='assets/characters/',BG=A+'july-shell-stall.png',BITS=A+'july-shells-bits.png',HER='nar',V='conch',GREEN='#2f9e68',SEA='#2b8f94',WHO='si-conch';
/* the pictures on the sheet: x, y, width, height (printed by shells.py) */
const B={"bigpink-n":[0,0,126,93],"bigwhite-n":[127,0,126,93],"bluechime-n":[254,0,126,93],"bluehat-n":[381,0,126,93],"bluestar-n":[508,0,126,93],"greenhat-n":[635,0,126,93],"long-n":[762,0,126,93],"longchime-n":[0,94,126,93],"pinkchime-n":[127,94,126,93],"redstar-n":[254,94,126,93],"smallpink-n":[381,94,126,93],"smallwhite-n":[508,94,126,93],"whitechime-n":[635,94,126,93],"whitehat-n":[762,94,126,93],"yellowhat-n":[0,188,126,93],"yellowstar-n":[127,188,126,93],"bigpink-f":[254,188,76,52],"bigwhite-f":[331,188,76,52],"bluechime-f":[408,188,76,52],"bluehat-f":[485,188,76,52],"bluestar-f":[562,188,76,52],"greenhat-f":[639,188,76,52],"long-f":[716,188,76,52],"longchime-f":[793,188,76,52],"pinkchime-f":[870,188,76,52],"redstar-f":[0,282,76,52],"smallpink-f":[77,282,76,52],"smallwhite-f":[154,282,76,52],"whitechime-f":[231,282,76,52],"whitehat-f":[308,282,76,52],"yellowhat-f":[385,282,76,52],"yellowstar-f":[462,282,76,52],"longchime":[539,282,26,47],"bigpink":[566,282,57,45],"bigwhite":[624,282,57,45],"purse":[682,282,50,45],"long":[733,282,23,44],"ring":[757,282,45,44],"bluestar":[803,282,42,41],"redstar":[846,282,42,41],"yellowstar":[889,282,42,41],"bluechime":[932,282,36,37],"pinkchime":[0,335,36,37],"whitechime":[37,335,36,37],"cat-1":[74,335,58,36],"cat-2":[133,335,58,36],"cat-0":[192,335,58,33],"bluehat":[251,335,54,29],"greenhat":[306,335,54,29],"whitehat":[361,335,54,29],"yellowhat":[416,335,54,29],"box":[471,335,64,26],"smallpink":[536,335,25,20],"smallwhite":[562,335,25,20]};
/* the baskets on the painting: the middle of each opening (tools/draft/july/spots.json) */
const NEAR=[[104,262],[248,262],[392,262],[536,262]],FAR=[[128,124],[224,124],[320,124],[416,124],[512,124]];
/* ---------------- what she sells: how many Mimi wants (1: this or that) and the name ---------------- */
const GOODS={bigwhite:['shell',3,'three big white shells'],smallwhite:['shell',5,'five small white shells'],bigpink:['shell',2,'two big pink shells'],smallpink:['shell',4,'four small pink shells'],long:['shell',3,'three long brown shells'],
 redstar:['star',2,'two red starfish'],bluestar:['star',3,'three blue starfish'],yellowstar:['star',4,'four yellow starfish'],
 yellowhat:['hat',1,'a yellow hat'],whitehat:['hat',1,'a white hat'],bluehat:['hat',1,'a blue hat'],greenhat:['hat',1,'a green hat'],
 whitechime:['chime',1,'a white wind chime'],pinkchime:['chime',1,'a pink wind chime'],bluechime:['chime',1,'a blue wind chime'],longchime:['chime',1,'a yellow wind chime']};
const KINDS=['shell','star','hat','chime'],WANT=k=>'Mimi wants '+GOODS[k][2]+'.',FORHIM='And a yellow hat for Daniel!';
/* which word: near or far, one or many */
const DEI=(near,many)=>many?(near?'these':'those'):(near?'this':'that'),ASK=(near,many)=>'How much '+(many?'are ':'is ')+DEI(near,many)+'?',TAKE=(near,many)=>"I'd like "+DEI(near,many)+' '+(many?'ones':'one')+', please.';
const SLIP=(near,many)=>{const d=DEI(near,many),D=d.charAt(0).toUpperCase()+d.slice(1);return pick(many?['How much [is] '+d+'?','['+D+' how much?]','How much '+d+' [are]?']:['How much [are] '+d+'?','['+D+' how much?]','How much '+d+' [is]?']);};
const HELD=(near,many)=>many?(near?'These ones here?':'Those ones at the back?'):(near?'This one here?':'That one at the back?');
const CNUM={8:'Eight',9:'Nine',10:'Ten',12:'Twelve',13:'Thirteen',14:'Fourteen',15:'Fifteen',16:'Sixteen',18:'Eighteen',19:'Nineteen',20:'Twenty',25:'Twenty-five',28:'Twenty-eight',30:'Thirty',35:'Thirty-five',40:'Forty',50:'Fifty',60:'Sixty'};
/* the money in the purse, and how her prices come down; LESS: one more discount */
const PRICES={10:[[18,12,9],[16,13,8]],15:[[25,18,14],[50,20,15],[30,16,13]],20:[[30,25,18],[60,30,16],[40,25,19]],30:[[50,40,25],[60,35,28],[40,35,30]]},LESS={9:8,14:13,15:14,13:12,18:16,16:15,19:18,25:20,30:28,28:25};
/* too expensive: what she says, and the slip */
const NO=[()=>["That's too expensive. Is there a discount?","That's too expensive. [Have] a discount?"],n=>["That's too much. I only have "+CNUM[n].toLowerCase()+'.',"That's [very too] much. I only have "+CNUM[n].toLowerCase()+'.'],()=>["It's a little expensive. Is there a discount?","[It a little] expensive. Is there a discount?"]];
const SAY={hi:"Looking is free, dear!",sorry:'Sorry, dear?',less:['Hmm. Okay, okay.','For you, dear.','My poor cat! All right.'],start:['Oh, very pretty!','Good eyes, dear.'],poor:"Your purse is too small for that, dear!",last:"No, no, dear. That's my last price.",yes:['Good choice, dear.','You are good at this!','Deal! My cat is crying.'],tidy:'One moment. Let me tidy a little.',late:'Too slow, dear! Here, look.',end:"I'm closing at three. Tell Mimi hello!",not:["That's not it, dear.","Those aren't it, dear."]};
const WORDS=['these','those','this','that','shell','total','discount','only','all','many','much','alittle'];
const plain=s=>s.replace(/[\[\]]/g,'');
/* a line on two or three rows, a new sentence on a new row (join: only where it has to be) */
const rowsOf=(c,s,z,mw,join)=>{if(textW(c,s,z)<=mw)return [s];const o=[];(join?s:s.replace(/([.!?]) /g,'$1|')).split('|').forEach(q=>{let a='';for(const w of q.split(' ')){const b=a?a+' '+w:w;if(a&&textW(c,b,z)>mw){o.push(a);a=w;}else a=b;}o.push(a);});return o;};

MiniGames.titles.shells='Those Ones, Please';
MiniGames.register('shells',function(){
 const g={view:{minH:288},voice:V,cfg:{warm:1,rush:2},rulebook:true,controls:'tap',outro:true,clock:[0,50,45,40],minWords:4,maxWords:6,title:'THOSE ONES, PLEASE',capX:374,
  card:{host:'Auntie Conch',who:WHO,face:C+'face-si-conch.png',goal:'Buy the things on Mimi\'s list. Don\'t pay too much!'}};
 g.makeWords=function(list,ctx,opts){const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.cfg={warm:1,rush:[0,1,2,2][lv]};const l=S.take(list,ctx,{only:w=>WORDS.indexOf(w.id)>=0,n:6,month:7});
  ['these','those','this','that','discount','only'].forEach(id=>{if(l.length<5&&!l.some(w=>w.id===id))l.push(Object.assign({id,t:id,draw:S.hearIcon,isNew:false},S.word(id)||{}));});return l;};
 g.init=function(rt){this.rt=rt;S.preload([BG,BITS,C+'face-si-conch.png'].concat(S.hostPics(WHO),...[1,2,3,5].map(i=>S.hostPics('si-guest'+i))));
  this.fin=new S.Finger(this);this.ph='gap';this.w=0.4;this.then=null;this.her={x:320,tx:320,d:0};this.cards=[];this.want=null;this.hold=null;this.talk=null;this.used={};this.done=0;this.fly=[];this.ring=0;this.wake=0;this.act=0;this.show=0;this.nod=0;this.bought=[];this.mic=null;this.tok=0;this.over=0;this.tidy=0;this.saved=0;this.guest=pick([1,2,3,5]);this.gx=1;this.purse=0;this.mood=0;this.plan=null;this.note=0;
  /* one of each kind in both rows, never the same thing twice, and one more at the back */
  const by=KINDS.map(k=>shuffle(Object.keys(GOODS).filter(q=>GOODS[q][0]===k))),a=shuffle([0,1,2,3]),b=shuffle([0,1,2,3]),y=by[2].indexOf('yellowhat');if(y>1){by[2].splice(y,1);by[2].unshift('yellowhat');}this.st=[];a.forEach((k,i)=>this.st.push({k:by[k][0],near:true,i}));const far=[0,1,3,4];b.forEach((k,i)=>this.st.push({k:by[k][1],near:false,i:far[i]}));this.st.push({k:by[0][2],near:false,i:2});this.onView(rt.vw);};
 g.begin=function(){this.say([[V,SAY.hi]],()=>this.turnOn());};
 g.wait=function(ph,w,then){this.ph=ph;this.w=w;this.then=then;};
 /* Auntie Conch talks; then the game goes on */
 g.say=function(l,then,keep){this.talk={l:l.filter(p=>p[0]===V).map(p=>p[1]),t:0};if(!this.talk.l.length)this.talk=null;this.nod=0.3;S.speak(this.rt,l,this.rt.dir&&this.rt.dir.slow);this.wait('talk',0.12,()=>{if(!keep)this.talk=null;then();});};

 /* ---------- the places on the screen ---------- */
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),big=fl>=420,small=fl<330;this.dy=S.shift(this.rt,50);this.rh=big?72:small?52:56;this.ry=fl-this.rh-5;this.lay(true);};
 g.at=function(s){const p=(s.near?NEAR:FAR)[s.i];return [p[0],p[1]-this.dy];};
 g.lay=function(now){const y=this.ry,h=this.rh,w=this.ph==='try'?148:180;this.cards.forEach((q,i)=>{q.hx=8+i*(w+5);q.hy=y;q.w=w;q.h=h;});if(now)this.cards.forEach(q=>{q.x=q.hx;q.y=q.hy;});this.sayB={x:478,y,w:154,h};};
 g.boxOf=function(s){const p=this.at(s);return s.near?{x:p[0]-66,y:p[1]-48,w:132,h:Math.min(92,this.ry-p[1]+44)}:{x:p[0]-44,y:p[1]-34,w:88,h:64};};

 /* ---------- a thing on the list ---------- */
 g.choose=function(id,t){if(t.special||t.phase==='finale'){const h=this.st.find(s=>s.k==='yellowhat');if(h&&!this.used.yellowhat)return h;}
  let b=null,bs=1e9;for(const s of shuffle(this.st)){const many=GOODS[s.k][1]>1,d=DEI(s.near,many),v=(id===d?0:id==='shell'&&GOODS[s.k][0]==='shell'?0:/^(these|those|this|that|shell)$/.test(id)?4:1)+(this.used[s.k]||0)*5+(this.used[d]||0)*1.5+(this.last===GOODS[s.k][0]?1.5:0)+(s.k==='yellowhat'?2:0);if(v<bs){bs=v;b=s;}}return b;};
 g.turnOn=function(){const rt=this.rt,t=rt.nextTurn();if(!t){this.finish();return;}const lv=this.level;
  if(!t.demo&&this.done>0&&(lv===3?this.done%2===0:lv===2&&this.done===3)&&this.tidied!==this.done){this.tidied=this.done;this.t0=t;this.say([[V,SAY.tidy]],()=>{this.tidy=0.001;Sound.pick();this.st.forEach(s=>{if(!s.near&&s.i===2)return;s.from=this.at(s);s.was=s.near;s.near=!s.near;s.i=s.near?(s.i>2?s.i-1:s.i):(s.i>1?s.i+1:s.i);});this.wait('tidy',1.2,()=>{this.tidy=0;this.st.forEach(s=>{s.from=null;});this.start(t);});});return;}
  this.start(t);};
 g.start=function(t){const rt=this.rt,s=t.demo?this.st.find(q=>!q.near&&GOODS[q.k][1]>1&&q.i!==2)||this.st.find(q=>!q.near):this.choose(t.word.id,t),G=GOODS[s.k];this.want=s;this.many=G[1]>1;this.last=G[0];const d=DEI(s.near,this.many);if(!t.demo){this.used[s.k]=(this.used[s.k]||0)+1;this.used[d]=(this.used[d]||0)+1;}
  const o=!t.demo&&t.word.id!==d&&rt.words.find(w=>w.id===d);if(o&&/^(these|those|this|that)$/.test(t.word.id))t.word=o;
  const lim=pick(this.many?[15,20,30]:[10,15,20]);this.lim=t.demo?20:lim;let l=t.demo?[30,18]:pick(PRICES[this.lim]).slice();if(!t.demo&&this.level<3)l=[l[0],l[2]];if(this.level>1&&!t.demo&&this.done%3===1)l=[l[l.length-1]];this.offers=l;this.oi=-1;this.extra=0;
  this.forHim=!t.demo&&s.k==='yellowhat'&&(t.special||t.phase==='finale');this.line=this.forHim?FORHIM:WANT(s.k);this.bad=0;this.wrongs=0;this.purse=this.lim;this.note=0;this.cards=[];this.ph='find';this.show=0;this.act=-0.2;this.mood=0;S.speak(rt,[[HER,this.line]],t.slow||rt.dir.slow);};
 g.live=function(){const rt=this.rt,t=rt.turn;return !!t&&!t.done&&!t.timeUp&&!(rt.lockT>0)&&/^(find|try|pick)$/.test(this.ph)&&!(this.hold&&this.hold.back!=null);};
 g.onHear=function(){if(!this.live()||this.mic)return;if(this.ph==='pick'&&this.oi>=0){this.nod=0.3;S.speak(this.rt,[[V,CNUM[this.price]+'.']],this.rt.dir.slow);}else S.speak(this.rt,[[HER,this.line]],this.rt.dir.slow);};
 g.onHint=function(){if(!this.live()||this.mic)return;this.rt.hint();if(this.ph==='find')this.show=5;else if(this.ph==='try')this.flip();else this.cards.forEach(q=>{if(q.ok)q.lit=1;});};
 /* a heart, once a question */
 g.miss=function(x,y){const rt=this.rt;rt.fxWrong(x,y);if(!rt.turn.missed)rt.markMiss();};

 /* 1. she points */
 g.point=function(s){const p=this.at(s);if(s!==this.want){this.miss(p[0],p[1]);this.wrongs++;const G=GOODS[s.k];this.lift(s,false);this.say([[V,SAY.not[G[1]>1?1:0]]],()=>{this.drop();this.wait('oops',0.35,()=>{this.ph='find';this.act=-0.2;if(this.wrongs>1)this.show=6;S.speak(this.rt,[[HER,this.line]],true);});});return;}
  Sound.right(0);for(let i=0;i<6;i++)this.rt.parts.push(new this.rt.FX.Px(p[0],p[1]-8,(Math.random()-0.5)*110,-60*Math.random(),0.4,GOLD));this.show=0;this.pt=0;
  const n=s.near,m=this.many,w=[ASK(n,m),ASK(!n,m),SLIP(n,m)];this.deal(w);this.ph='try';this.lay();this.act=-0.2;this.heard='';};
 g.deal=function(w,open){this.cards=shuffle(w.map((s,i)=>({s,ok:i===0,j:i}))).map((q,i)=>Object.assign(q,{i,up:open?0.51:0,x:8+i*185,y:this.fl+16+i*9}));if(open)this.cards.forEach(q=>{q.turn=1;});};
 /* she holds something up: from its own basket, far things with the hook */
 g.lift=function(s,ok){const p=this.at(s);this.her.tx=Math.max(238,Math.min(326,p[0]-46));this.hold={s,k:s.k,t:0,back:null,ok};Sound.pick();if(!s.near)Sound.tone(300,0.1,'triangle',0.05,520,0.3);};
 g.drop=function(){if(this.hold){this.hold.back=0;}};

 /* 2. she says it first */
 g.canMic=function(){const H=window.Hear;if(window.TEST||this.rt.auto||this.micOff||this.rt.opts.silent||!H||!H.listen)return false;try{const own=!!(H.builtIn&&H.builtIn()),down=window.Formats&&Formats.mic&&Formats.mic.down?Formats.mic.down():'';return !!(H.can?H.can():H.ok)&&!down&&(own||String(location.protocol)!=='file:');}catch(e){return false;}};
 g.hush=function(){const m=this.mic;this.mic=null;this.tok++;if(m){clearInterval(m.iv);if(m.api)try{m.api.stop(true);}catch(e){}}};
 g.sayIt=function(){const rt=this.rt;if(this.ph!=='try')return;if(this.mic){if(this.mic.on&&this.mic.api)try{this.mic.api.stop();}catch(e){}return;}if(!this.canMic()){this.flip();return;}
  rt.sayId=(rt.sayId|0)+1;rt.speaking=0;rt.talkT=0.06;try{window.Snd&&Snd.stop&&Snd.stop();}catch(e){}const id=++this.tok,m=this.mic={on:0,api:null},mine=()=>this.tok===id&&this.mic===m&&!rt.dead,want=this.cards.find(q=>q.ok).s;
  m.iv=setInterval(()=>{if(!mine()){clearInterval(m.iv);return;}if(rt.paused||rt.state!=='play'||document.hidden)this.hush();},120);
  const api=Hear.listen({choices:[want],listening:()=>{if(mine())m.on=1;},heard:s=>{if(mine())this.heard=String(s||'');},fits:gs=>mine()&&gs.some(s=>Hear.sim(s,want)>=0.6),
   done:r=>{if(!mine())return;this.hush();r=r||{};if(r.error&&!/none|no-speech|aborted/.test(r.error))this.micOff=1;if(r.text)this.heard=r.text;if(this.ph==='try'&&(r.ok||r.text||this.micOff||this.tried)){if(r.ok)S.toast(this,'Nice!',1.4);this.flip();}else{this.tried=1;S.toast(this,"I didn't hear you. Again!",2);}}});
  if(mine())m.api=api;else if(api)try{api.stop(true);}catch(e){}};
 g.flip=function(){this.hush();if(this.ph!=='try')return;this.ph='pick';this.tried=0;this.lay();this.cards.forEach((q,i)=>{q.late=0.06+i*0.09;q.turn=1;});this.act=-0.35;[0,0.09,0.18].forEach((d,i)=>Sound.tone(420+i*90,0.07,'triangle',0.05,null,d));};
 g.choosing=function(q){const rt=this.rt,s=this.want,over=this.price>this.lim;if(q.gone)return;
  if(q.free){/* the price is good already: once more is allowed, and sometimes it even works */q.gone=1;const less=!this.extra&&Math.random()<0.55&&LESS[this.price];this.extra=1;S.speak(rt,[[HER,plain(q.s)]]);this.wait('talk',0.05,()=>{if(less){this.price=less;this.say([[V,pick(SAY.less)],[V,CNUM[less]+'.']],()=>{this.ph='pick';this.act=-0.2;},true);this.talk.n=less;S.toast(this,'Even better!',1.4);}else{this.mood=1.2;this.say([[V,SAY.last]],()=>{this.ph='pick';this.act=-0.2;});}});return;}
  if(!q.ok){q.gone=1;q.shake=0.6;this.bad++;this.miss(q.hx+q.w/2,q.hy+4);if(this.bad>1)this.cards.forEach(z=>{if(z.ok)z.lit=1;});const back=()=>{this.ph='pick';this.act=-0.2;};
   if(q.poor){this.shakeP=0.6;this.say([[V,SAY.poor]],back);return;}
   if(q.far){const o=this.st.find(z=>z.near!==s.near&&GOODS[z.k][0]===GOODS[s.k][0]&&!(z.i===2&&!z.near))||this.st.find(z=>z.near!==s.near),old=this.hold;this.lift(o,false);this.say([[V,HELD(!s.near,this.many)]],()=>{this.drop();this.wait('oops',0.4,()=>{if(old&&old.ok){this.lift(s,true);this.hold.t=1;}back();});});return;}
   this.say([[V,SAY.sorry]],back);return;}
  q.won=1;Sound.right(1+Math.max(0,this.oi));for(let i=0;i<6;i++)rt.parts.push(new rt.FX.Px(q.hx+q.w/2,q.hy+6,(Math.random()-0.5)*110,-60*Math.random(),0.4,GOLD));
  S.speak(rt,[[HER,q.s]]);if(this.oi<0){this.wait('hers',0.1,()=>{this.clear();this.lift(s,true);this.offer(SAY.start);});return;}
  this.wait('hers',0.1,()=>{this.clear();if(over)this.offer(SAY.less);else this.sold();});};
 g.clear=function(){this.cards.forEach(q=>{q.away=1;});};

 /* 3. the price */
 g.offer=function(first){this.oi++;this.price=this.offers[this.oi];this.bad=0;const n=this.price,s=this.want,m=this.many;this.say([[V,pick(first)],[V,CNUM[n]+'.']],()=>{if(this.rt.turn.done||this.rt.turn.timeUp)return;const no=pick(NO)(this.lim),yes=TAKE(s.near,m),over=n>this.lim;this.deal(over?[no[0],no[1],yes]:[yes,TAKE(!s.near,m),no[0]],true);this.cards.forEach(q=>{if(over&&q.j===2)q.poor=1;if(!over&&q.j===1)q.far=1;if(!over&&q.j===2)q.free=1;});this.ph='pick';this.lay();this.act=-0.3;},true);this.talk.n=n;};
 g.sold=function(late){const rt=this.rt,s=this.want,p=this.at(s),n=GOODS[s.k][1],h=this.hold;for(let i=0;i<4;i++)this.fly.push({coin:1,x:600,y:this.ry+20,X:176,Y:204-this.dy,t:-i*0.09,d:0.55});for(let i=0;i<Math.min(5,n);i++)this.fly.push({k:s.k,x:h?this.handX():p[0],y:h?this.handY():p[1],X:560,Y:this.fl+40,t:-0.2-i*0.1,d:0.7});this.hold=null;
  this.wake=1.6;this.ring=2.2;[1319,1760,2093,1568,2349].forEach((f,i)=>Sound.tone(f,0.5,'sine',0.035,null,0.25+i*0.09));Sound.coin();this.bought.push(s.k);const left=this.lim-this.price;this.saved+=left;this.purse=left;if(left>0)S.toast(this,left+(left>1?' coins':' coin')+' saved!',1.7);
  if(!late){rt.fxRight(this.her.x,176-this.dy);if(this.forHim||rt.turn.special)rt.fxHearts(this.her.x,166-this.dy);rt.endTurn();}this.done++;this.say([[V,pick(SAY.yes)]],()=>{this.want=null;this.wait('gap',0.35,()=>this.turnOn());});};
 g.onTimeUp=function(turn){const rt=this.rt,s=this.want;this.hush();rt.endTurn(turn);this.fin.stop();if(!s){this.wait('gap',0.3,()=>this.turnOn());return;}const ph=this.ph;this.talk=null;
  this.say([[V,SAY.late]],()=>{this.show=3;if(!this.cards.length||this.cards[0].away){this.deal([ASK(s.near,this.many)]);this.cards[0].i=1;}this.ph='pick';this.lay();this.cards.forEach(q=>{q.turn=1;q.late=0;q.up=Math.max(q.up,0.5);if(q.ok)q.won=1;else q.gone=1;});if(this.cards.length===1)this.cards[0].hx=193;S.speak(rt,[[HER,plain(this.cards.find(q=>q.ok).s)]],true);this.wait('late',1,()=>{this.show=0;this.clear();if(this.hold)this.drop();this.want=null;this.done++;this.wait('gap',0.5,()=>this.turnOn());});});};
 g.finish=function(){if(this.over)return;this.over=1;this.want=null;this.wait('gap',0.3,()=>{this.ring=3;this.say([[V,SAY.end]],()=>{this.ph='end';this.rt.endRound();},true);});};

 /* ---------- her finger ---------- */
 g.inB=(b,x,y,m)=>x>=b.x-m&&x<=b.x+b.w+m&&y>=b.y-m&&y<=b.y+b.h+m;
 g.stAt=function(x,y){let b=null,d=1e9;for(const s of this.st){const q=this.boxOf(s);if(!this.inB(q,x,y,5))continue;const v=Math.hypot(x-q.x-q.w/2,(y-q.y-q.h/2)*1.3);if(v<d){d=v;b=s;}}return b;};
 g.onDown=function(x,y){if(!this.live())return false;if(this.ph==='find'){const s=this.stAt(x,y);if(!s)return false;this.point(s);return true;}
  if(this.ph==='try'){if(this.inB(this.sayB,x,y,5)){this.press=0.15;this.sayIt();return true;}if(this.cards.some(q=>this.inB({x:q.x,y:q.y,w:q.w,h:q.h},x,y,2))){this.jog=0.5;Sound.pop();return true;}return false;}
  const q=this.cards.find(z=>!z.gone&&!(z.late>0)&&this.inB({x:z.hx,y:z.hy,w:z.w,h:z.h},x,y,2));if(q){this.choosing(q);return true;}return false;};
 g.onMove=function(){};g.onUp=function(){};
 g.targets=function(){if(!this.live())return [];if(this.ph==='find')return this.st.map((s,i)=>Object.assign({id:'s'+i},this.boxOf(s)));if(this.ph==='try')return [Object.assign({id:'say'},this.sayB)];return this.cards.filter(q=>!q.gone).map(q=>({id:'c'+q.i,x:q.hx,y:q.hy,w:q.w,h:q.h}));};
 g.pick=function(id){if(!this.live())return;if(id==='say')this.sayIt();else if(id[0]==='s'){if(this.ph==='find')this.point(this.st[+id.slice(1)]);}else if(this.ph==='pick'){const q=this.cards.find(z=>z.i===+id.slice(1));if(q)this.choosing(q);}};

 /* ---------- the clockwork ---------- */
 g.left=function(){const l=S.left(this.rt);return l==null?1:l;};
 g.handX=function(){return this.her.x+(this.her.x<330?46:-46);};g.handY=function(){return 184-this.dy;};
 g.update=function(dt){const rt=this.rt,sp=Math.max(0.9,rt.speed()),h=this.her;S.toastStep(this,dt);for(const k of['nod','press','jog','ring','wake','show','mood','shakeP'])if(this[k]>0)this[k]-=dt;this.note=Math.min(1,this.note+dt*4);if(this.pt!=null)this.pt+=dt;
  if(this.mic&&rt.turn)rt.talkT=Math.max(rt.talkT||0,0.06);
  if(/^(talk|hers|oops|tidy|late)$/.test(this.ph)&&rt.turn&&!rt.turn.done&&!(rt.talkT>0.05))rt.talkT=0.05;
  const dx=h.tx-h.x,m=Math.min(Math.abs(dx),dt*170*sp);if(m>0.2){h.x+=Math.sign(dx)*m;h.d+=m;h.row=dx<0?1:2;}else{h.x=h.tx;h.row=0;}
  this.gx=Math.max(0,this.gx-dt*0.8);if(this.tidy>0)this.tidy=Math.min(1,this.tidy+dt*0.95);
  const o=this.hold;if(o){if(o.back!=null){o.back+=dt*3.2;if(o.back>=1)this.hold=null;}else if(m<=0.2||o.t>0)o.t=Math.min(1,o.t+dt*(o.s.near?2.8:1.15)*sp);}
  const e=1-Math.pow(0.0004,dt);for(const q of this.cards){if(q.shake>0)q.shake-=dt;if(q.away){q.y+=dt*340;continue;}q.x+=(q.hx-q.x)*e;q.y+=(q.hy-q.y)*e;if(q.turn){if(q.late>0)q.late-=dt;else q.up=Math.min(1,q.up+dt*4.5);}}
  for(const f of this.fly)f.t+=dt/f.d;this.fly=this.fly.filter(f=>f.t<1);
  if(/^(gap|talk|hers|oops|tidy|late)$/.test(this.ph)&&(!(rt.talkT>0.06)||this.ph==='gap')){this.w-=dt*sp;if(this.w<=0){const f=this.then;this.then=null;if(f)f();else if(this.ph==='gap')this.turnOn();}}
  this.auto(dt);this.fin.step(dt);};
 /* self-play: the same finger */
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(f.busy()||rt.talkT>0||!this.live())return;const demo=!!rt.turn.demo;this.act+=dt;if(this.act<(demo?0.55:0.25))return;this.act=0;const v=demo?420:760,bad=!!(rt.auto&&rt.err&&!demo&&Math.random()<rt.err);
  if(this.ph==='find'){const s=bad&&this.wrongs<2?pick(this.st.filter(z=>z!==this.want)):this.want,p=this.at(s);f.go([[p[0],p[1]-6,demo?0.35:0.1]],null,v);return;}
  if(this.ph==='try'){const b=this.sayB;f.go([[b.x+b.w/2,b.y+b.h/2,demo?0.4:0.1]],null,v);return;}
  if(this.cards.some(q=>q.up<1&&!q.away))return;const l=this.cards.filter(q=>!q.gone),q=bad&&l.find(z=>!z.ok)||l.find(z=>z.ok);if(q)f.go([[q.hx+q.w/2,q.hy+q.h/2,0.1]],null,v);};

 /* ---------- the picture ---------- */
 const bit=(c,n,x,y)=>{const b=B[n],im=pic(BITS);if(b&&im)c.drawImage(im,b[0],b[1],b[2],b[3],Math.round(x),Math.round(y),b[2],b[3]);return b;};
 const mid=(c,n,x,y)=>{const b=B[n];if(b)bit(c,n,x-b[2]/2,y-b[3]/2);};
 /* a pile: its foot is the middle of the basket's opening (66 rows down near, 40 far: shells.py) */
 const pileAt=(c,k,near,x,y)=>{const n=k+(near?'-n':'-f'),b=B[n];if(b)bit(c,n,x-b[2]/2,y-(near?66:40));};
 const words=s=>{let bad=false;return s.split(' ').map(w=>{const o={};if(w.indexOf('[')>=0)bad=true;o.bad=bad;if(w.indexOf(']')>=0)bad=false;o.w=plain(w);return o;});};
 const oval=(c,x,y,rx,ry,t)=>{const k=Math.sin(t*7)*1.5;for(const [w,f]of[[6,INK],[3.5,GOLD]]){c.lineWidth=w;c.strokeStyle=f;c.beginPath();c.ellipse(x,y,rx+k,ry+k,0,0,7);c.stroke();}c.lineWidth=1;};
 /* a pixel line, for the pole */
 const stick=(c,x0,y0,x1,y1,w,f)=>{const n=Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0)));for(let i=0;i<=n;i++)R(c,Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),w,w,f);};
 g.draw=function(c,t){const rt=this.rt,v=rt.vw,dy=this.dy,tu=rt.turn;S.back(this,c,BG,{y:50,low:14});c.imageSmoothingEnabled=false;
  /* the sea on both sides */
  for(let i=0;i<14;i++){const a=(t*0.4+i*0.31)%1;if(a<0.5){const l=i%2,x=(l?590:4)+(i*23)%44,y=94-dy+(i*29)%66;c.globalAlpha=0.8*Math.sin(a*6.28);R(c,x,y,6,1,'#fff');R(c,x+1,y+1,4,1,'#dff7f4');c.globalAlpha=1;}}
  for(const s of this.st)if(!s.near&&!s.from){const p=this.at(s);pileAt(c,s.k,false,p[0],p[1]);}
  /* everyone behind the counter; a far thing on the hook comes down behind her */
  c.save();c.beginPath();c.rect(-v.l,0,v.W,212-dy);c.clip();const h=this.her,sp=rt.talkT>0.06,conch=this.talk&&sp,hop=(conch?Math.round(L.hopY(this.nod)):0)+(this.mood>0?Math.round(Math.abs(Math.sin(this.mood*12))*3):0);const hd=this.hold,back=hd&&!hd.s.near&&(hd.back!=null||hd.t<1);if(back)this.held(c,t);S.host(c,WHO,h.x,258-dy-hop,2,{talk:conch,t,row:h.row||0,fr:h.row?Math.floor(h.d/14)%4:0});
  const left=this.left(),tap=left<0.3&&tu&&!tu.done?Math.round(Math.abs(Math.sin(t*6))*2):0;S.host(c,'si-guest'+this.guest,612+this.gx*70,262-dy-tap,2,{row:this.over?2:1,fr:this.gx>0?Math.floor(t*7)%4:0});c.restore();
  this.chime(c,t,94,156-dy);
  if(!back)this.held(c,t);
  bit(c,'box',144,207-dy);R(c,146,233-dy,64,2,'rgba(40,18,10,0.35)');bit(c,this.wake>0?'cat-2':Math.sin(t*0.9)>0.3?'cat-1':'cat-0',146,171-dy+(this.wake>1.3?-2:0));if(!(this.wake>0)&&Math.sin(t*1.1)>0){const a=(t*0.5)%1;c.globalAlpha=1-a;text(c,'z',146-a*8,172-dy-a*14,14,'#fff4dc','center','J');c.globalAlpha=1;}
  for(const s of this.st)if(s.near&&!s.from){const p=this.at(s);pileAt(c,s.k,true,p[0],p[1]);}
  if(this.tidy>0)for(const s of this.st)if(s.from){const p=this.at(s),a=Math.max(0,Math.min(1,this.tidy*1.25-s.i*0.05)),e=a*a*(3-2*a),x=s.from[0]+(p[0]-s.from[0])*e,y=s.from[1]+(p[1]-s.from[1])*e-Math.sin(a*3.14)*16;pileAt(c,s.k,a<0.5?s.was:s.near,x,y);}
  const w=this.want;if(w&&(this.show>0&&this.ph==='find'||this.ph==='late'||this.ph==='try'||this.ph==='pick'&&this.oi<0)){const p=this.at(w);if(w.near)oval(c,p[0],p[1],64,29,t);else oval(c,p[0],p[1]+2,42,17,t);if(this.ph!=='find'){const y=p[1]-(w.near?56:42)+Math.round(Math.sin(t*6)*3);if(y>40){for(let i=0;i<9;i++)R(c,p[0]-9+i,y+i,19-2*i,1.2,INK);for(let i=0;i<7;i++)R(c,p[0]-6+i,y+1+i,13-2*i,1.2,GOLD);}}}
  /* how long the shopper will wait */
  if(tu&&!tu.done&&tu.clock&&!this.gx){const x=578,y=Math.max(44+v.top,128-dy);panel(c,x,y,56,24,'#fff4dc',{flat:1});P.face(c,x+4+P.faceX(left,t),y+4,left,1);R(c,x+22,y+7,29,8,INK);R(c,x+23,y+8,27,6,'#d8cdb6');R(c,x+23,y+8,Math.round(27*left),6,left>0.5?GREEN:left>0.25?'#e0a01e':RED);}
  /* a tall screen sees the front of the counter: what she has bought hangs there on a line */
  if(this.ry>395){const y=364;for(let x=20;x<620;x+=4)R(c,x,y+Math.round(Math.sin((x-20)/600*3.14)*9),4,2,'#f7e9ce');for(const x of[20,618]){step(c,x-3,y-3,7,7,INK);R(c,x-2,y-2,5,5,GOLD);}this.bought.slice(-7).forEach((k,i)=>{const x=62+i*82,yy=y+Math.round(Math.sin((x-20)/600*3.14)*9),b=B[k],s=Math.min(1,34/b[3],50/b[2]),im=pic(BITS);R(c,x-1,yy,2,6,'#f7e9ce');if(im)c.drawImage(im,b[0],b[1],b[2],b[3],Math.round(x-b[2]*s/2+Math.sin(t*1.5+i)*1.2),yy+4,Math.round(b[2]*s),Math.round(b[3]*s));});}
  this.bubble(c,t);this.strip(c,t);
  for(const f of this.fly)if(f.t>0){const e=f.t*f.t*(3-2*f.t),x=f.x+(f.X-f.x)*e,y=f.y+(f.Y-f.y)*e-Math.sin(f.t*3.14)*50;if(f.coin)P.coin(c,Math.round(x-6),Math.round(y-6));else mid(c,f.k,x,y);}
  S.toastDraw(c,this,320,Math.max(44+v.top,96-dy));this.fin.draw(c);};
 /* the wind chime moves in the sea air, and rings when a deal is good */
 g.chime=function(c,t,x,y){const b=B.ring,im=pic(BITS);if(!im)return;const k=this.ring>0?5*Math.min(1,this.ring):1.2;for(let j=0;j<b[3];j+=2){const d=Math.round(Math.sin(t*(this.ring>0?11:1.7)-j*0.06)*k*j/b[3]);c.drawImage(im,b[0],b[1]+j,b[2],2,Math.round(x-b[2]/2)+d,y+j,b[2],2);}
  if(this.ring>0)for(let i=0;i<4;i++){const a=(this.ring*1.3+i*0.25)%1;c.globalAlpha=a;const X=Math.round(x-26+i*17),Y=Math.round(y+40-(1-a)*30);R(c,X,Y,2,8,INK);R(c,X-3,Y+6,5,3,INK);R(c,X+2,Y,3,2,INK);c.globalAlpha=1;}};
 /* what Auntie Conch holds up; a far thing hangs on the hook first */
 g.held=function(c,t){const o=this.hold;if(!o||!o.t&&o.back==null)return;const p=this.at(o.s),far=!o.s.near,hx=this.handX(),hy=this.handY(),k=o.back!=null?(1-o.back)*o.t:o.t,sx=p[0],sy=p[1]-8;let x,y;
  if(far){const a=Math.min(1,k/0.35),b=Math.max(0,(k-0.35)/0.65),e=b*b*(3-2*b);x=sx+(hx-sx)*e;y=sy+(hy-sy)*e+Math.sin(b*3.14)*4;const tx=hx+(sx-hx)*(b>0?1-e:a),ty=hy+(sy-hy)*(b>0?1-e:a),bx=this.her.x+(hx<this.her.x?-14:14),by=206-this.dy;
   if(k<0.98){stick(c,bx-1,by,tx-1,ty-8,5,'#5c2617');stick(c,bx,by,tx,ty-8,3,'#cd8c55');stick(c,bx,by,tx,ty-8,1,'#f0c68f');R(c,tx-1,ty-16,3,9,'#455a7c');R(c,tx+2,ty-17,5,3,'#455a7c');R(c,tx+5,ty-15,3,6,'#455a7c');R(c,tx,ty-15,1,7,'#e7edf2');}if(k<0.35)return;}
  else{const e=k*(2-k);x=sx+(hx-sx)*e;y=sy+(hy-sy)*e-Math.sin(k*3.14)*22;}
  const n=Math.min(3,GOODS[o.k][1]),b=B[o.k],d=Math.min(14,b[2]*0.35),bob=k>=1?Math.round(Math.sin(t*3)*1.2):0;for(let i=0;i<n;i++)mid(c,o.k,x+(i-(n-1)/2)*d,y+bob+(i%2?-3:0));};
 g.bubble=function(c,t){const rt=this.rt,k=this.talk,x=this.her.x,r=x<330,X=r?x+(this.hold?80:30):x-(this.hold?80:30),y=Math.max(42+rt.vw.top,150-this.dy);
  if(k){const all=k.l.filter(s=>k.n==null||!Object.keys(CNUM).some(q=>CNUM[q]+'.'===s)),ls=[];all.forEach(s=>rowsOf(c,s,14,130,true).forEach(q=>ls.push({s:q})));const show=rt.written()||!rt.turn||rt.turn.done||rt.turn.timeUp;if(k.n!=null)ls.push({s:CNUM[k.n]+'.'});
   S.beside(c,rt,{x:X,side:r?'left':'right',y:y-(ls.length>3?14:0),lines:ls,shown:show,ty:20});}
  if((this.ph==='try'||this.ph==='pick'&&this.oi<0)&&this.want&&!k){const w=138,h=56,xx=r?x+44:x-44-w,yy=150-this.dy,G=GOODS[this.want.k];for(const [a,b,z]of[[w-26,h+7,4],[w-18,h+17,3],[w-13,h+25,2]]){step(c,xx+a-z,yy+b-z,z*2,z*2,INK);step(c,xx+a-z+1.5,yy+b-z+1.5,z*2-3,z*2-3,'#fff');}panel(c,xx,yy,w,h,'#ffffff');
   const n=Math.min(3,G[1]),b=B[this.want.k],s=Math.min(1,42/b[3],40/b[2]),im=pic(BITS);if(im)for(let i=0;i<n;i++)c.drawImage(im,b[0],b[1],b[2],b[3],Math.round(xx+38-b[2]*s/2+(i-(n-1)/2)*11),Math.round(yy+h/2-b[3]*s/2-1),Math.round(b[2]*s),Math.round(b[3]*s));
   const q=Math.round(Math.sin(t*4)*1.5);P.coin(c,xx+74,yy+24);P.coin(c,xx+80,yy+18);step(c,xx+100,yy+11+q,26,32,GOLD);text(c,'?',xx+113,yy+28+q,30,RED,'center','J');}};
 /* the strip along the bottom: Mimi's list, then the cards; the purse on the right */
 g.strip=function(c,t){const rt=this.rt,y=this.ry,h=this.rh,ph=this.ph,find=ph==='find'||ph==='oops'&&!this.cards.length||ph==='talk'&&!this.cards.length&&this.want&&this.oi<0;
  if(find&&this.want){const show=rt.written()||this.show>0||rt.turn&&rt.turn.timeUp,w=Math.max(330,show?textW(c,this.line,20)+66:0),x=Math.round(286-w/2),yy=Math.round(y+(1-this.note)*60);rt.bubbles[show?'text':'listen']=(rt.bubbles[show?'text':'listen']|0)+1;
   panel(c,x,yy,w,h,'#fffdf4',{foot:'#d8cdb6'});for(let j=12;j<h-6;j+=13)R(c,x+6,yy+j+2,w-12,1,'#cfe0ea');R(c,x+26,yy+3,1,h-8,'#e89a88');text(c,"Mimi's list",x+w-8,yy+h-12,14,'#a07556','right','J');P.speaker(c,x+9,yy+h/2-7,rt.speaking>0,t);
   if(show)text(c,this.line,x+36,yy+h/2-3,20,INK);else{/* the rain got the list */c.save();for(let i=0;i<7;i++){const X=x+58+i*33,Y=yy+h/2-3+(i*5)%4,q=11+(i*7)%6;for(const [r,a,f]of[[q+5,0.35,'#a9c4de'],[q,0.55,'#7c9cc0'],[q*0.55,0.5,'#4b6a95']]){c.globalAlpha=a;c.fillStyle=f;c.beginPath();c.ellipse(X,Y,r,r*0.48,0,0,7);c.fill();}c.globalAlpha=0.5;R(c,X-4+(i%3)*4,Y+3,2,8+(i%2)*4,'#7c9cc0');}c.restore();}}
  if(this.cards.length&&/^(try|pick|hers|talk|oops|late)$/.test(ph))this.cards.forEach(z=>this.paper(c,z,t));
  if(ph==='try'){const s=this.mic?(this.heard||'Listening...'):'Say it out loud first!',w=textW(c,s,17)+28,x=236,yy=y+h/2-15-(this.jog>0?Math.abs(Math.sin(this.jog*14))*5:0);panel(c,x-w/2,yy,w,29,GOLD,{foot:'#d99a1c',lip:'#fff0b8'});text(c,s,x,yy+13,17,INK,'center');this.sayButton(c,t);}
  else if(!this.over){const X=602+(this.shakeP>0?Math.sin(this.shakeP*46)*4:0),Y=y+h/2-1;panel(c,X-32,y,65,h,'#ffe9b8',{foot:'#d9b06a'});S.blob(c,X,Y+21,20,0.25);mid(c,'purse',X,Y+1);const s=String(this.purse),w=textW(c,s,26,'J');for(const [a,b]of[[-1,0],[1,0],[0,-1],[0,1],[1,2]])text(c,s,X+a*1.5,Y+7+b*1.5,26,INK,'center','J');text(c,s,X,Y+7,26,'#fff','center','J');}
  if(ph==='find'&&this.done<1){const s='Point at the right basket!',w=textW(c,s,16)+26,X=320,Y=Math.round((212+0)-this.dy-12);panel(c,X-w/2,this.ry-31,w,27,'#fff8d6');text(c,s,X,this.ry-19,16,INK,'center');}};
 g.paper=function(c,q,t){if(q.y>this.fl+4)return;const k=q.up<1?Math.abs(Math.cos(q.up*3.1416)):1,face=q.up>0.5,w=Math.max(6,q.w*k),x=q.x+(q.w-w)/2+(q.shake>0?Math.sin(q.shake*46)*4:0),y=q.y-(q.lit&&!q.won?Math.abs(Math.sin(t*5))*3:0),h=q.h;
  if(!face){panel(c,x,y,w,h,SEA,{lip:'#8fdcd2',foot:'#1d6166'});if(k<0.9)return;c.save();c.beginPath();c.rect(x+5,y+5,w-10,h-12);c.clip();for(let j=0;j<5;j++)for(let i=-1;i<w/18+1;i++){const X=x+i*18+(j%2)*9+4,Y=y+9+j*13;R(c,X,Y,8,2,'#57b9b5');R(c,X+8,Y+2,5,2,'#57b9b5');R(c,X-4,Y+2,4,2,'#57b9b5');}c.restore();return;}
  const no=q.gone&&!q.free;panel(c,x,y,w,h,q.won?'#c9f0d2':no?'#f3d9cd':q.gone?'#e4dccb':q.lit?'#fff0a0':'#fff8e6',q.won?{line:GREEN,foot:'#7cc79a'}:no?{line:'#a8473c',foot:'#d9a596'}:q.lit?{line:'#c9740c',foot:'#e5b43a'}:{});if(k<0.9)return;
  let z=20,ws=words(q.s),rs;for(;z>14;z--){rs=rowsOf(c,plain(q.s),z,w-14);if(rs.length*(z+1)<=h-9&&Math.max(...rs.map(r=>textW(c,r,z)))<=w-12)break;}if(z===14)rs=rowsOf(c,plain(q.s),14,w-12);let i=0;const lh=rs.length>2?Math.min(z+2,(h-7)/rs.length):z+2,y0=y+h/2-1.5-(rs.length-1)*lh/2;rs.forEach((r,j)=>{let X=x+w/2-textW(c,r,z)/2;r.split(' ').forEach(s=>{const o=ws[i++],W=textW(c,s,z),bad=no&&o&&o.bad;text(c,s,X,y0+j*lh,z,bad?'#c2261c':q.gone?'#8f7a68':INK);if(bad)R(c,X,y0+j*lh+z*0.5,W,2,'#c2261c');X+=W+textW(c,' ',z);});});
  if(q.won)P.tick(c,x+w-20,y+6,1.6,GREEN);};
 g.micIcon=function(c,x,y,f){step(c,x-5,y-12,10,16,f);R(c,x-8,y-2,2,5,f);R(c,x+6,y-2,2,5,f);R(c,x-6,y+3,2,3,f);R(c,x+4,y+3,2,3,f);R(c,x-4,y+6,8,2,f);R(c,x-1,y+8,2,4,f);R(c,x-5,y+12,10,2,f);};
 g.sayButton=function(c,t){const b=this.sayB,m=this.mic,mic=m||this.canMic(),d=this.press>0?2:0,s=m?(m.on?'Listening...':'...'):mic?'Say it!':'I said it',pu=!m&&this.rt.turn&&!(this.rt.talkT>0)?0.5+0.5*Math.sin(t*5):0;if(pu){c.globalAlpha=0.35+0.4*pu;step(c,b.x-4,b.y-4,b.w+8,b.h+8,GOLD);c.globalAlpha=1;}panel(c,b.x,b.y+d,b.w,b.h,m&&m.on?'#d8483c':'#e8743a',{lip:'#ffc08a',foot:'#a8451c'});const w=textW(c,s,24,'J'),x=b.x+b.w/2-w/2;if(mic){this.micIcon(c,x-4,b.y+b.h/2-2+d,'#fff');text(c,s,x+12,b.y+b.h/2-2+d,24,'#fff','left','J');}else text(c,s,b.x+b.w/2,b.y+b.h/2-2+d,26,'#fff','center','J');};
 /* what the count in the top bar counts: things on the list */
 g.countPic=(c,x,y)=>{step(c,x+2,y+1,14,20,INK);step(c,x+3,y+2,12,18,'#fffdf4');for(let i=0;i<3;i++){R(c,x+8,y+5+i*5,5,1.5,'#8f8375');R(c,x+5,y+5+i*5,2,2,GREEN);}};
 /* every line this game can say, for the voice list */
 g.allLines=function(){const o=[],seen={},add=(v,s)=>{if(!seen[v+s]){seen[v+s]=1;o.push([v,s]);}};Object.keys(GOODS).forEach(k=>add(HER,WANT(k)));add(HER,FORHIM);for(const n of[true,false])for(const m of[true,false]){add(HER,ASK(n,m));add(HER,TAKE(n,m));add(V,HELD(n,m));}
  Object.keys(PRICES).forEach(n=>NO.forEach(f=>add(HER,f(n)[0])));Object.keys(SAY).forEach(k=>[].concat(SAY[k]).forEach(s=>add(V,s)));const ns={};Object.keys(PRICES).forEach(k=>PRICES[k].forEach(l=>l.forEach(n=>{ns[n]=1;if(LESS[n])ns[LESS[n]]=1;})));Object.keys(ns).forEach(n=>add(V,CNUM[n]+'.'));return o;};
 return g;
});
})();
