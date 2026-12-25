/* EnglishTown mini-game: Remember With Me (July, the step of the One Night Inn, in the evening; from day 19). Daniel is forgetting home.
   Auntie Pearl brings out her sea chest of things people left ("Somebody always forgets."), and the two of them go through it by the light of
   an oil lamp. Every thing is a small talk of three turns:
     1. He holds it up: "An old stool! Whose is this?" She tells him. The three cards lie face down until she has said it (microphone) or
        taps "I said it"; what the phone hears is never graded. One card is the wrong person, one a real slip ("They're Uncle Bo.").
     2. He asks one thing more: "Is she nice?" Her answer has a gap: "Yes, but she t... a lot." At level 1 she picks the word; at levels
        2 and 3 the gap shows its first letter and she writes the word on the letters below. Any other word that makes good sense is
        right too, with that letter or another one.
     3. Something comes back to him, and the person stands in the doorway for a moment, made of lamplight.
   Until day 22 the rain takes it away again, so his last words are "Tell me again tomorrow?"; from day 22 he remembers.
   Each thing lights one window in the dark houses. The lamp is the clock: its flame grows small. The last thing is the photo of her dad.
   Some things belong to people of the island (Ken's camera, Auntie Pearl's own keys), some are home (Auntie Fong's stool, two bowls).
   Levels: 1 written; 2 written in the first half; 3 his questions by ear only.
   Pictures: tools/draft/july/remember.py, july-inn-step.png. Needs minigames.js, parts.js and stage.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,INK,GOLD,RED}=P;
const A='assets/world/',C='assets/characters/',BG=A+'july-inn-step.png',BITS=A+'july-remember-bits.png',HER='nar',HIM='bf',PEARL='pearl',GREEN='#2f9e68',SEA='#4a4f8c';
/* the pictures on the sheet: x, y, width, height (printed by remember.py) */
const B={"stool":[0,0,74,78],"note":[75,0,68,72],"orders":[144,0,72,72],"triangle":[217,0,80,68],"keys":[298,0,80,66],"photo":[379,0,80,65],"lamp":[460,0,38,64],"camera":[499,0,78,62],"ball":[578,0,60,60],"bowls":[0,79,96,58],"box":[97,79,252,58],"cap":[350,79,82,54],"glasses":[433,79,86,44],"her-0":[520,79,48,44],"her-1":[569,79,48,44],"her-2":[0,138,48,44],"him-0":[49,138,48,44],"him-1":[98,138,48,44],"him-2":[147,138,48,44],"moth-0":[196,138,13,9],"moth-1":[210,138,13,9]};
/* the painting: the windows of the houses (tools/draft/july/spots.json), where they sit, the far edge of the chest, the chest, where a thing stands on it, the lamp */
const WIN=[[114,187],[528,187],[40,181],[602,175],[70,181],[528,159],[102,159],[576,175],[126,159]],HIMX=226,HERX=414,BACK=240,BOX=[194,236],TOP=248,LAMP=[366,186];
/* ---------------- the things. b the picture, w the words it is about, o what he says, a her answer, x the wrong person, s the slip, q his
   second question, g her line with the gap, r the word, ok other words that make good sense, no two wrong ones for level 1, e what comes back
   to him, who: whose picture stands in the doorway ---------------- */
const T=[
 {b:'stool',home:1,w:'remember still',o:'An old stool! Whose is this?',a:"It's Auntie Fong's.",x:"It's Captain Joe's.",s:"It's [Auntie Fong].",q:'Is she nice?',g:'Yes, but she _ a lot.',r:'talks',ok:'talks eats works shouts sings sleeps laughs walks reads cooks drinks asks forgets jokes smiles plays knows worries',no:['talk','talking'],e:'The lady next door! She always says hello!',who:'grandma'},
 {b:'bowls',home:1,w:'remember everything',o:'Two bowls! Whose are these?',a:"They're Uncle Bo's.",x:"They're Auntie Conch's.",s:"[It's] Uncle Bo's.",q:'Is his food good?',g:'Yes! We always order _ bowls.',r:'two',ok:'two three four five big hot small the these those his more many',no:['second','too'],e:'Two bowls. One for you, one for me.',who:'waiter'},
 {b:'note',home:1,w:'forget remember',o:'"Three hundred." Whose is this?',a:"It's Mr Lau's.",x:"It's Mr Bao's.",s:"It's [Mr Lau].",q:'What does he want?',g:'He wants the _.',r:'rent',ok:'rent money cash',no:['rest','red'],e:"The rent! Every ten days! Oh no.",who:'clerk'},
 {b:'ball',home:1,w:'remember still',o:'A football! Whose is this?',a:"It's my brother's.",x:"It's Captain Joe's.",s:"It's [my brother].",q:'How old is he?',g:'Lao Wu is _.',r:'ten',ok:'ten small young little',no:['tens','then'],e:'Ten! And he plays better than me.'},
 {b:'glasses',home:1,w:'remember',o:'Pretty glasses! Whose are these?',a:"They're mine!",x:"They're Mimi's.",s:"They're [my]!",q:'Really? Who are they from?',g:"They're from _, Daniel.",r:'you',ok:'you',no:['your','yours'],e:'From me? I like them!',hearts:1},
 {b:'camera',w:'still forget',o:'A camera! Whose is this?',a:"It's Ken's.",x:"It's Dev's.",s:"It's [Ken].",q:'Is he still here?',g:'Yes. He is going home on _.',r:'Monday',ok:'monday sunday tuesday wednesday thursday friday saturday',no:['morning','month'],e:'Monday? He always says Monday.',who:'si-ken'},
 {b:'cap',w:'forget everything',o:'A white hat! Whose is this?',a:"It's Captain Joe's.",x:"It's Cook Su's.",s:"[This] Captain Joe's.",q:'Where is he now?',g:"He's at the _.",r:'pier',ok:'pier port beach boat sea ferry cafe harbour lighthouse shop park island',no:['pear','pay'],e:'He is waiting for the ferry. Like us.',who:'si-joe'},
 {b:'orders',w:'still forget',o:"There are six teas on this! Whose is it?",a:"It's Mimi's.",x:"It's Auntie Fong's.",s:"It's [Mimi].",q:"What's she doing now?",g:"She's still _.",r:'working',ok:'working walking running cooking singing sleeping talking eating reading writing playing laughing cleaning dancing waiting resting sitting shopping drinking',no:['work','works'],e:"Still? It's dark! She needs a holiday.",who:'si-mimi'},
 {b:'keys',w:'forget remember',o:'Keys! Whose are these?',a:"They're Auntie Pearl's.",x:"They're Captain Joe's.",s:"[It's] Auntie Pearl's.",q:'Does she know?',g:'No. She always _ them.',r:'forgets',ok:'forgets loses drops leaves needs',no:['forget','forgetting'],pearl:1,e:'Auntie Pearl! Your keys are here!',who:'si-pearl'},
 {b:'triangle',w:'remember still',o:'My triangle! No, wait. Whose is it?',a:"It's yours, Daniel.",x:"It's mine, Daniel.",s:"It's [your], Daniel.",q:'Am I good?',g:'Yes. But I _ you.',r:'miss',ok:'miss need love want like hear remember know see',no:['mess','missing'],e:"I'm sorry. I'm here now.",hearts:1}];
const DAD={b:'photo',home:1,w:'remember still',o:"This photo is yours. Who's this man?",a:'This is my dad.',x:'This is Dev.',s:'[He my] dad.',q:'Is he a kind man?',g:'Yes. I still _ his face.',r:'remember',ok:'remember know love see miss like need draw',no:['forget','remembers'],e:'He has your smile. I can see it.',hearts:1};
const SAY={box:['Somebody always forgets something.','Look in my box, dears. Do you know them?'],ask:'Can you tell me? I forget everything here.',back:'My turn to ask! I remember it all now.',who:"No, I don't think so.",slip:'Sorry? Say it again?',word:"That's not the word, is it?",late:'Tell me later. Come here.',thanks:'There they are! Thank you, my dear.',again:'The lights are all on. Tell me again tomorrow?',end:['Look. The lights are all on.','Good night, dears. Two on the stairs, not four!']};
const WORDS=['remember','forget','still','everything'];
const plain=s=>s.replace(/[\[\]]/g,''),full=(q,w)=>q.g.replace('_',w||q.r),cap=s=>/^(mon|tues|wednes|thurs|fri|satur|sun)day$/.test(s)?s.charAt(0).toUpperCase()+s.slice(1):s;
/* a line on two or three rows */
const rowsOf=(c,s,z,mw,join)=>{if(textW(c,s,z)<=mw)return [s];const o=[];(join?s:s.replace(/([.!?]) /g,'$1|')).split('|').forEach(q=>{let a='';for(const w of q.split(' ')){const b=a?a+' '+w:w;if(a&&textW(c,b,z)>mw){o.push(a);a=w;}else a=b;}o.push(a);});return o;};

MiniGames.titles.remember='Remember With Me';
MiniGames.register('remember',function(){
 const g={view:{minH:288},voice:HIM,cfg:{warm:1,rush:2},rulebook:true,controls:'tap',outro:true,clock:[0,56,64,60],minWords:3,maxWords:6,title:'REMEMBER WITH ME',capX:374,
  card:{host:'Daniel',who:'si-him',face:C+'face-si-him.png',goal:'Daniel forgets. Tell him whose things these are!'}};
 g.makeWords=function(list,ctx,opts){const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.back=!!ctx&&+ctx.day>=22;this.cfg={warm:1,rush:[0,2,2,3][lv]};const l=S.take(list,ctx,{only:w=>WORDS.indexOf(w.id)>=0,n:4,month:7});
  WORDS.forEach(id=>{if(!l.some(w=>w.id===id))l.push(Object.assign({id,t:id,draw:S.hearIcon,isNew:false},S.word(id)||{}));});return l;};
 g.init=function(rt){this.rt=rt;S.preload([BG,BITS,C+'face-si-him.png'].concat(...['si-pearl','grandma','waiter','clerk','si-ken','si-joe','si-mimi'].map(S.hostPics)));
  this.fin=new S.Finger(this);this.ph='gap';this.w=0.3;this.then=null;this.it=null;this.cards=[];this.keys=[];this.typed='';this.rise=0;this.sink=0;this.ghost=null;this.lit=0;this.wins=WIN.map(()=>0);this.used={};this.done=0;this.act=0;this.show=0;this.nod={him:0,her:0};this.said=null;this.mic=null;this.tok=0;this.over=0;this.flame=1;this.sayer=null;this.glow=0;this.lids=0;
  this.pearl={x:300,to:372,d:0,on:1};this.moth=[0,1,2,3,4].map(i=>({a:i*1.7,r:13+i*3,s:1.3+i*0.27,at:i%3}));this.onView(rt.vw);
  /* a keyboard types the word; the arrows and E pick a letter on the screen (the same as in slipwall.js) */
  const me=this,proto=Object.getPrototypeOf(rt).onKey;this.arrows=false;
  rt.onKey=function(e,down){const k=(e.key||'').toLowerCase();if(/^arrow/.test(k)){me.arrows=true;return proto.call(this,e,down);}
   if(me.ph!=='type'||this.state!=='play'||this.paused||this.isAuto()||!me.live())return proto.call(this,e,down);if((k==='e'||k==='enter')&&me.arrows&&this.selId!=null)return proto.call(this,e,down);
   if(/^[a-z]$/.test(k)||k==='backspace'||k==='enter'){e.preventDefault();e.stopImmediatePropagation();if(down&&(!e.repeat||k==='backspace')){me.arrows=false;me.key(k==='backspace'?26:k==='enter'?27:ABC.indexOf(k));}return;}return proto.call(this,e,down);};};
 g.begin=function(){this.say([[PEARL,SAY.box[0]],[PEARL,SAY.box[1]]],()=>{this.pearl.to=430;this.say([[HIM,this.back?SAY.back:SAY.ask]],()=>this.turnOn());});this.w=0.7;};
 g.wait=function(ph,w,then){this.ph=ph;this.w=w;this.then=then;};
 /* somebody talks (the last speaker's words stay in their bubble), then the game goes on */
 g.say=function(l,then,slow){this.said={v:l[l.length-1][0],l:l.map(p=>p[1])};this.nod[l[0][0]===HER?'her':'him']=0.3;S.speak(this.rt,l,slow||this.rt.dir&&this.rt.dir.slow);this.wait('talk',0.15,then);};

 /* ---------- the places on the screen ---------- */
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),big=fl>=420,small=fl<330;this.dy=S.shift(this.rt,64);this.rh=big?70:small?52:56;this.ry=fl-this.rh-5;this.kh=big?48:small?39:43;this.ky=fl-this.kh*2-6;this.lay(true);};
 g.lay=function(now){const y=this.ry,h=this.rh,w=this.ph==='try'?148:this.ph==='gap3'?150:204,x0=this.ph==='try'?8:320-(w*3+10)/2;this.cards.forEach((q,i)=>{q.hx=x0+i*(w+5);q.hy=y;q.w=w;q.h=h;});if(now)this.cards.forEach(q=>{q.x=q.hx;q.y=q.hy;});this.sayB={x:478,y,w:154,h};};
 const ABC='abcdefghijklmnopqrstuvwxyz'.split('');
 g.keyBox=function(i){/* 0 to 25 the letters, 26 back, 27 done */const r=i<13||i===26?0:1,k=i===26||i===27?13:i%13,w=44.6;return {x:8+k*w,y:this.ky+r*this.kh,w:w-3,h:this.kh-3};};

 /* ---------- a thing out of the box ---------- */
 g.choose=function(id,t){if(t.demo)return T[6];if(t.phase==='finale'&&!this.dad){this.dad=1;return DAD;}let b=null,bs=1e9;const nHome=this.homes|0,want=nHome<=this.done*0.6;for(const q of shuffle(T)){const s=(q.w.split(' ').indexOf(id)>=0?0:2)+(this.used[q.b]||0)*9+(!!q.home===want?0:1.5);if(s<bs){bs=s;b=q;}}return b;};
 g.turnOn=function(){const rt=this.rt,t=rt.nextTurn();if(!t){this.finish();return;}const q=this.it=this.choose(t.word.id,t);if(!t.demo){this.used[q.b]=(this.used[q.b]||0)+1;if(q.home)this.homes=(this.homes|0)+1;if(q.w.split(' ').indexOf(t.word.id)<0){const o=rt.words.find(w=>q.w.split(' ').indexOf(w.id)>=0);if(o)t.word=o;}}
  this.rise=0;this.sink=0;this.lids=1;this.ghost=null;this.typed='';this.cards=[];this.bad=0;this.flame=1;this.show=0;this.pearl.on=0;Sound.tone(300,0.09,'triangle',0.05,420);Sound.tone(520,0.12,'triangle',0.05,700,0.16);
  this.say([[HIM,q.o]],()=>{this.deal([q.a,q.x,q.s]);this.ph='try';this.lay();this.act=-0.2;this.heard='';});};
 g.deal=function(w,open){this.cards=shuffle(w.map((s,i)=>({s,ok:i===0,j:i}))).map((q,i)=>Object.assign(q,{i,up:open?0.51:0,turn:open?1:0,x:12+i*200,y:this.fl+16+i*9}));};
 g.live=function(){const rt=this.rt,t=rt.turn;return !!t&&!t.done&&!t.timeUp&&!(rt.lockT>0)&&/^(try|pick|gap3|type)$/.test(this.ph);};
 g.onHear=function(){if(!this.live()||this.mic)return;const q=this.it;this.nod.him=0.3;S.speak(this.rt,[[HIM,/^(try|pick)$/.test(this.ph)?q.o:q.q]],this.rt.dir.slow);};
 g.onHint=function(){if(!this.live()||this.mic)return;this.rt.hint();if(this.ph==='try')this.flip();else if(this.ph==='type'){this.help(2);}else this.cards.forEach(q=>{if(q.ok)q.lit=1;});};
 g.miss=function(x,y){const rt=this.rt;rt.fxWrong(x,y);if(!rt.turn.missed)rt.markMiss();this.bad++;};

 /* ---------- she says it first ---------- */
 g.canMic=function(){const H=window.Hear;if(window.TEST||this.rt.auto||this.micOff||this.rt.opts.silent||!H||!H.listen)return false;try{const own=!!(H.builtIn&&H.builtIn()),down=window.Formats&&Formats.mic&&Formats.mic.down?Formats.mic.down():'';return !!(H.can?H.can():H.ok)&&!down&&(own||String(location.protocol)!=='file:');}catch(e){return false;}};
 g.hush=function(){const m=this.mic;this.mic=null;this.tok++;if(m){clearInterval(m.iv);if(m.api)try{m.api.stop(true);}catch(e){}}};
 g.sayIt=function(){const rt=this.rt;if(this.ph!=='try')return;if(this.mic){if(this.mic.on&&this.mic.api)try{this.mic.api.stop();}catch(e){}return;}if(!this.canMic()){this.flip();return;}
  rt.sayId=(rt.sayId|0)+1;rt.speaking=0;rt.talkT=0.06;try{window.Snd&&Snd.stop&&Snd.stop();}catch(e){}const id=++this.tok,m=this.mic={on:0,api:null},mine=()=>this.tok===id&&this.mic===m&&!rt.dead,want=this.it.a;
  m.iv=setInterval(()=>{if(!mine()){clearInterval(m.iv);return;}if(rt.paused||rt.state!=='play'||document.hidden)this.hush();},120);
  const api=Hear.listen({choices:[want],listening:()=>{if(mine())m.on=1;},heard:s=>{if(mine())this.heard=String(s||'');},fits:gs=>mine()&&gs.some(s=>Hear.sim(s,want)>=0.6),
   done:r=>{if(!mine())return;this.hush();r=r||{};if(r.error&&!/none|no-speech|aborted/.test(r.error))this.micOff=1;if(r.text)this.heard=r.text;if(this.ph==='try'&&(r.ok||r.text||this.micOff||this.tried)){if(r.ok)S.toast(this,'Nice!',1.4);this.flip();}else{this.tried=1;S.toast(this,"I didn't hear you. Again!",2);}}});
  if(mine())m.api=api;else if(api)try{api.stop(true);}catch(e){}};
 g.flip=function(){this.hush();if(this.ph!=='try')return;this.ph='pick';this.tried=0;this.lay();this.cards.forEach((q,i)=>{q.late=0.06+i*0.09;q.turn=1;});this.act=-0.35;[0,0.09,0.18].forEach((d,i)=>Sound.tone(420+i*90,0.07,'triangle',0.05,null,d));};
 g.choosing=function(q){const rt=this.rt,it=this.it,ph=this.ph;if(q.gone)return;
  if(!q.ok){q.gone=1;q.shake=0.6;this.miss(q.hx+q.w/2,q.hy+4);if(this.bad>1)this.cards.forEach(z=>{if(z.ok)z.lit=1;});this.say([[HIM,ph==='gap3'?SAY.word:q.j===1?SAY.who:SAY.slip]],()=>{this.ph=ph;this.act=-0.2;});return;}
  q.won=1;Sound.right(1);for(let i=0;i<6;i++)rt.parts.push(new rt.FX.Px(q.hx+q.w/2,q.hy+6,(Math.random()-0.5)*110,-60*Math.random(),0.4,GOLD));
  if(ph==='gap3'){this.filled(it.r);return;}
  this.say([[HER,it.a]],()=>{this.cards.forEach(z=>{z.away=1;});this.follow();});};

 /* ---------- the gap ---------- */
 g.follow=function(){const it=this.it,rt=this.rt;this.bad=0;this.typed='';this.say([[HIM,it.q]],()=>{if(this.level<2){this.deal([it.r].concat(it.no),true);this.ph='gap3';this.lay();}else{this.typed=it.r.charAt(0);this.first=1;this.ph='type';}this.act=-0.3;});};
 g.fits=function(w){return w.toLowerCase()===this.it.r.toLowerCase()||(' '+this.it.ok+' ').indexOf(' '+w.toLowerCase()+' ')>=0;};
 /* n more letters of the word */
 g.help=function(n){const r=this.it.r;let k=0;while(k<this.typed.length&&this.typed.charAt(k).toLowerCase()===r.charAt(k).toLowerCase())k++;this.typed=r.slice(0,Math.min(r.length,k+n));this.show=1.2;};
 g.key=function(i){if(this.ph!=='type')return;this.kd={i,t:0.15};if(i===26){this.typed=this.typed.slice(0,-1);Sound.tone(300,0.05,'square',0.03);return;}
  if(i<26){if(this.typed.length>=11)return;this.typed+=ABC[i];Sound.tone(460+this.typed.length*40,0.05,'square',0.03);return;}
  if(!this.typed)return;if(this.fits(this.typed)){Sound.right(2);this.filled(this.typed);return;}
  const b=this.keyBox(27);this.miss(320,this.ky-22);const n=this.bad;this.say([[HIM,SAY.word]],()=>{this.ph='type';this.act=-0.2;this.help(n>2?20:n);});};
 g.filled=function(w){const rt=this.rt,it=this.it,same=w.toLowerCase()===it.r.toLowerCase();this.word=same?it.r:cap(w.toLowerCase());rt.fxRight(320,150-this.dy);if(it.hearts||rt.turn.special)rt.fxHearts(320,120-this.dy);rt.endTurn();
  this.say([[HER,full(it,this.word)]],()=>{this.cards.forEach(z=>{z.away=1;});this.back2();});};
 /* 3. something comes back */
 g.back2=function(){const it=this.it;this.glow=1;if(it.who)this.ghost={who:it.who,t:0};[523,659,784,1047].forEach((f,i)=>Sound.tone(f,0.5,'sine',0.035,null,i*0.11));if(!this.rt.turn||!this.rt.turn.demo){if(this.lit<WIN.length)this.lit++;}
  const l=[[HIM,it.e]];if(it.pearl)l.push([PEARL,SAY.thanks]);this.say(l,()=>{this.done++;this.put();});this.w=1.3;if(it.pearl)this.said={v:HIM,l:[it.e]};};
 g.put=function(){this.said=null;this.sink=0.01;if(this.ghost)this.ghost.off=1;Sound.place();this.wait('gap',0.55,()=>{this.it=null;this.ghost=null;this.turnOn();});};
 g.onTimeUp=function(turn){const rt=this.rt,it=this.it;this.hush();rt.endTurn(turn);this.fin.stop();if(!it){this.wait('gap',0.3,()=>this.turnOn());return;}const gap=/^(gap3|type)$/.test(this.ph)||this.typed;if(this.cards.length&&!this.cards[0].away)this.cards.forEach(q=>{q.turn=1;q.late=0;q.up=Math.max(q.up,0.5);if(q.ok)q.won=1;else q.gone=1;});this.word=it.r;this.typed='';
  this.say([[HER,gap?full(it):it.a]],()=>{this.cards.forEach(z=>{z.away=1;});this.say([[HIM,SAY.late]],()=>{this.done++;this.put();});},true);};
 g.finish=function(){if(this.over)return;this.over=1;this.it=null;this.lit=WIN.length;this.glow=1;this.say([[HIM,this.back?SAY.end[0]:SAY.again]],()=>{this.pearl={x:430,to:360,d:0,on:1};this.rt.fxHearts(320,120-this.dy);this.say([[PEARL,SAY.end[1]]],()=>{this.ph='end';this.rt.endRound();});this.w=1.6;});};

 /* ---------- her finger ---------- */
 g.inB=(b,x,y,m)=>x>=b.x-m&&x<=b.x+b.w+m&&y>=b.y-m&&y<=b.y+b.h+m;
 g.onDown=function(x,y){if(!this.live())return false;
  if(this.ph==='type'){for(let i=0;i<28;i++)if(this.inB(this.keyBox(i),x,y,1.5)){this.arrows=false;this.key(i);return true;}return false;}
  if(this.ph==='try'){if(this.inB(this.sayB,x,y,5)){this.press=0.15;this.sayIt();return true;}if(this.cards.some(q=>this.inB({x:q.x,y:q.y,w:q.w,h:q.h},x,y,2))){this.jog=0.5;Sound.pop();return true;}return false;}
  const q=this.cards.find(z=>!z.gone&&!(z.late>0)&&this.inB({x:z.hx,y:z.hy,w:z.w,h:z.h},x,y,2));if(q){this.choosing(q);return true;}return false;};
 g.onMove=function(){};g.onUp=function(){};
 g.targets=function(){if(!this.live())return [];if(this.ph==='try')return [Object.assign({id:'say'},this.sayB)];if(this.ph==='type')return ABC.concat(['<','ok']).map((k,i)=>Object.assign({id:'k'+i},this.keyBox(i)));return this.cards.filter(q=>!q.gone).map(q=>({id:'c'+q.i,x:q.hx,y:q.hy,w:q.w,h:q.h}));};
 g.pick=function(id){if(!this.live())return;if(id==='say')this.sayIt();else if(id[0]==='k')this.key(+id.slice(1));else if(this.ph==='pick'||this.ph==='gap3'){const q=this.cards.find(z=>z.i===+id.slice(1));if(q)this.choosing(q);}};

 /* ---------- the clockwork ---------- */
 g.left=function(){const l=S.left(this.rt);return l==null?1:l;};
 g.update=function(dt){const rt=this.rt,sp=Math.max(0.9,rt.speed()),ez=k=>1-Math.pow(k,dt);S.toastStep(this,dt);for(const k of['press','jog','show'])if(this[k]>0)this[k]-=dt;for(const k of['him','her'])if(this.nod[k]>0)this.nod[k]-=dt;if(this.kd&&(this.kd.t-=dt)<=0)this.kd=null;
  if(this.mic&&rt.turn)rt.talkT=Math.max(rt.talkT||0,0.06);if(this.ph==='talk'&&rt.turn&&!rt.turn.done&&!(rt.talkT>0.05))rt.talkT=0.05;
  const goal=rt.turn&&!rt.turn.done?this.left():1;this.flame+=(goal-this.flame)*ez(0.15);if(this.glow>0)this.glow=Math.max(0,this.glow-dt*0.3);
  if(this.it&&!this.sink)this.rise=Math.min(1,this.rise+dt*1.7);if(this.sink>0){this.sink=Math.min(1,this.sink+dt*2.4);}if(this.ghost){const q=this.ghost;q.t=Math.max(0,Math.min(1,q.t+(q.off?-dt*2.4:dt*1.5)));}
  this.wins=this.wins.map((k,i)=>k+((i<this.lit?1:0)-k)*ez(0.05));
  const p=this.pearl;if(p.x!==p.to){const m=dt*62,d=p.to-p.x;p.x+=Math.sign(d)*Math.min(m,Math.abs(d));p.d+=m;}
  for(const m of this.moth)m.a+=dt*m.s*(rt.speaking>0?1.1:1);
  const e=ez(0.0004);for(const q of this.cards){if(q.shake>0)q.shake-=dt;if(q.away){q.y+=dt*340;continue;}q.x+=(q.hx-q.x)*e;q.y+=(q.hy-q.y)*e;if(q.turn){if(q.late>0)q.late-=dt;else q.up=Math.min(1,q.up+dt*4.5);}}
  if(/^(gap|talk)$/.test(this.ph)&&(!(rt.talkT>0.06)||this.ph==='gap')){this.w-=dt*sp;if(this.w<=0){const f=this.then;this.then=null;if(f)f();else if(this.ph==='gap')this.turnOn();}}
  this.auto(dt);this.fin.step(dt);};
 /* self-play: the same finger */
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(f.busy()||rt.talkT>0||!this.live())return;const demo=!!rt.turn.demo;this.act+=dt;if(this.act<(this.ph==='type'?0.03:demo?0.55:0.25))return;this.act=0;const v=demo?460:820,bad=!!(rt.auto&&rt.err&&!demo&&Math.random()<rt.err);
  if(this.ph==='try'){const b=this.sayB;f.go([[b.x+b.w/2,b.y+b.h/2,demo?0.4:0.1]],null,v);return;}
  if(this.ph==='type'){const r=this.it.r.toLowerCase(),t=this.typed.toLowerCase();let i=27;if(r.indexOf(t)!==0)i=26;else if(t.length<r.length)i=ABC.indexOf(r.charAt(t.length));if(bad&&i<26&&Math.random()<0.3)i=this.typed.length>1?27:(i+7)%26;const b=this.keyBox(i);f.go([[b.x+b.w/2,b.y+b.h/2,0.05]],null,v);return;}
  if(this.cards.some(q=>q.up<1&&!q.away))return;const l=this.cards.filter(q=>!q.gone),q=bad&&l.find(z=>!z.ok)||l.find(z=>z.ok);if(q)f.go([[q.hx+q.w/2,q.hy+q.h/2,0.1]],null,v);};

 /* ---------- the picture ---------- */
 const bit=(c,n,x,y,z)=>{const b=B[n],im=pic(BITS);z=z||1;if(b&&im)c.drawImage(im,b[0],b[1],b[2],b[3],Math.round(x),Math.round(y),b[2]*z,b[3]*z);return b;};
 const words=s=>{let bad=false;return s.split(' ').map(w=>{const o={};if(w.indexOf('[')>=0)bad=true;o.bad=bad;if(w.indexOf(']')>=0)bad=false;o.w=plain(w);return o;});};
 /* light in flat rings, added to the night */
 const shine=(c,x,y,r,a,f)=>{c.save();c.globalCompositeOperation='lighter';c.fillStyle=f;for(let i=0;i<5;i++){c.globalAlpha=a/5;c.beginPath();c.ellipse(x,y,r*(1-i*0.17),r*(1-i*0.17)*0.8,0,0,7);c.fill();}c.restore();};
 g.draw=function(c,t){const rt=this.rt,v=rt.vw,dy=this.dy,tu=rt.turn,sp=rt.talkT>0.06,said=this.said;S.back(this,c,BG,{y:64,low:15});c.save();c.translate(0,-dy);c.imageSmoothingEnabled=false;
  /* the sky, the sea and the houses, whose windows come on one by one */
  for(let i=0;i<16;i++){const x=(i*97)%640,y=8+(i*41)%74;if(x>150&&x<490)continue;const a=0.35+0.65*Math.max(0,Math.sin(t*1.3+i*2.1));c.globalAlpha=a;R(c,x,y,i%4?1:2,i%4?1:2,'#fff6dc');}c.globalAlpha=1;
  for(let i=0;i<8;i++){const a=(t*0.25+i*0.37)%1;if(a<0.5){const l=i%2,x=l?628+(i*13)%30:-20+(i*17)%38,y=160+(i*13)%48;c.globalAlpha=0.6*Math.sin(a*6.28);R(c,x,y,8,1,'#a2ddf1');c.globalAlpha=1;}}
  WIN.forEach((p,i)=>{const k=this.wins[i],x=p[0]-8,y=p[1]-8;c.globalAlpha=1-k;R(c,x,y,16,16,'#1f2755');R(c,x+1,y+1,6,6,'#2c3a6b');R(c,x+9,y+1,6,6,'#2c3a6b');R(c,x+1,y+9,6,6,'#27305f');R(c,x+9,y+9,6,6,'#27305f');c.globalAlpha=1;if(k>0.05)shine(c,p[0],p[1],15+Math.sin(t*2+i)*1.2,0.5*k,'#e0a045');});
  /* the evening grows darker as they talk */
  const night=0.10+0.20*Math.min(1,this.lit/WIN.length);c.globalAlpha=night;R(c,-v.l,dy-2,v.W,v.H+4,'#0b1145');c.globalAlpha=1;for(const x of[131,508])shine(c,x,98,46+Math.sin(t*1.7+x)*2,0.30,'#c98232');
  /* the doorway: Auntie Pearl, or somebody he remembers, made of lamplight */
  c.save();c.beginPath();c.rect(238,40,166,174);c.clip();const p=this.pearl;if(p.on||p.x<430||this.over)if(!(p.x>=430))S.host(c,'si-pearl',p.x,213-(said&&said.v===PEARL&&sp?0:0),2,{talk:said&&said.v===PEARL&&sp,t,row:p.x<p.to?2:p.x>p.to?1:0,fr:p.x!==p.to?Math.floor(p.d/13)%4:0});
  const q=this.ghost;if(q&&q.t>0){shine(c,366,150,62*q.t,0.55*q.t,'#d9983c');c.globalAlpha=0.92*q.t;S.host(c,q.who,366,213+Math.round((1-q.t)*8),2,{talk:Math.sin(t*2)>0.2,t});c.globalAlpha=0.22*q.t;R(c,238,40,166,174,'#ffcf6a');c.globalAlpha=1;for(let i=0;i<10;i++){const a=(t*0.5+i*0.13)%1;c.globalAlpha=(1-a)*q.t;R(c,330+(i*31)%74,212-a*120,2,2,'#fff0b0');}c.globalAlpha=1;}c.restore();
  /* the light of the lamp on the wall and the steps, then the two of them, behind the chest */
  shine(c,LAMP[0]+19,LAMP[1]+34,(76+80*this.flame)*(1+0.03*Math.sin(t*9)),0.26+0.16*this.flame,'#c9802c');
  for(const [w,x,who]of[['him',HIMX,HIM],['her',HERX,HER]]){const talk=said&&said.v===who&&sp,h=this.nod[w]>0?Math.round(L.hopY(this.nod[w])*0.6):0,br=Math.sin(t*1.6+(w==='her'?1:0))>0.6?1:0;c.globalAlpha=0.3;step(c,x-34,BACK-14,76,12,'#1a0c05');c.globalAlpha=1;bit(c,w+'-'+(talk?1+Math.floor(t*7)%2:0),x-48,BACK-86-h+br,2);}
  /* the chest, and what stands on it */
  c.globalAlpha=0.32;step(c,BOX[0]+4,BOX[1]+50,256,14,'#1a0c05');c.globalAlpha=1;bit(c,'box',BOX[0],BOX[1]);const it=this.it;
  if(it){const b=B[it.b],k=this.sink>0?1-this.sink:this.rise,e=k*(2-k),x=320-b[2]/2,y=TOP-b[3]*e+(k>=1?0:2);if(this.glow>0||k>=1)shine(c,320,TOP-b[3]/2,56,0.10+0.26*this.glow,'#d9983c');c.save();c.beginPath();c.rect(200,0,240,TOP+1);c.clip();bit(c,it.b,x,y);c.restore();c.globalAlpha=0.25*k;step(c,x+8,TOP-1,b[2]-16,3,'#5c2617');c.globalAlpha=1;}
  /* the lamp: its flame is the time */
  const f=this.flame,fl=1+0.08*Math.sin(t*9)+0.05*Math.sin(t*23),lx=LAMP[0]+19,ly=LAMP[1]+40,fh=Math.round((5+17*f)*fl);c.globalAlpha=0.35;step(c,LAMP[0]+1,LAMP[1]+58,42,8,'#1a0c05');c.globalAlpha=1;bit(c,'lamp',LAMP[0],LAMP[1]);for(let j=0;j<fh;j++){const k=j/fh,w=Math.max(1,Math.round((3.5+2*f)*Math.sin(Math.min(1,(1-k)*1.25)*1.57)*(k<0.2?0.6+k*2:1)));R(c,lx-w+Math.round(Math.sin(t*7+j*0.3)*k*1.4),ly-j,w*2,1,k<0.45?'#fff6c8':k<0.75?'#ffd24a':'#f08a2c');}
  shine(c,lx,ly-6,(60+60*f)*fl,0.11,'#c9802c');shine(c,lx,ly-6,20*fl,0.34,'#ffcf6a');
  for(const m of this.moth){const o=m.at===0?[lx,ly-16]:m.at===1?[131,96]:[508,96],x=o[0]+Math.cos(m.a)*m.r*1.5+Math.sin(m.a*2.7)*5,y=o[1]+Math.sin(m.a*1.3)*m.r*0.7;bit(c,Math.floor(t*11+m.r)%2?'moth-0':'moth-1',x-6,y-4);}
  /* Mr Bao's band, far away */
  for(let i=0;i<3;i++){const a=(t*0.13+i*0.34)%1,x=Math.round(-6+a*70+Math.sin(t+i)*4),y=Math.round(206-a*46);c.globalAlpha=0.55*Math.sin(a*3.14);R(c,x,y,2,9,'#ffe9b8');R(c,x-4,y+7,5,4,'#ffe9b8');R(c,x+2,y,4,2,'#ffe9b8');}c.globalAlpha=1;c.restore();
  if(tu&&!tu.done&&tu.clock){const l=this.left(),x=574,y=41+v.top;panel(c,x,y,58,23,'#fff4dc',{flat:1});P.face(c,x+4+P.faceX(l,t),y+4,l,1);R(c,x+22,y+7,31,8,INK);R(c,x+23,y+8,29,6,'#d8cdb6');R(c,x+23,y+8,Math.round(29*l),6,l>0.5?GREEN:l>0.25?'#e0a01e':RED);}
  this.bubbles(c,t);this.strip(c,t);S.toastDraw(c,this,320,this.ry-32);this.fin.draw(c);};
 g.bubbles=function(c,t){const rt=this.rt,s=this.said,dy=this.dy,ph=this.ph,type=ph==='type'||this.typed&&ph==='talk',yb=Math.max(42+rt.vw.top,Math.min(164-dy,type?this.ky-112:999));if(s&&s.v===PEARL){const l=[];s.l.slice(sayN(rt,s)).slice(0,1).forEach(q=>rowsOf(c,q,14,150,true).forEach(r=>l.push({s:r})));S.beside(c,rt,{x:this.pearl.x+30,y:Math.max(42+rt.vw.top,112-dy),lines:l,shown:true,ty:16});return;}
  const it=this.it,q=/^(try|pick)$/.test(ph)?it&&it.o:/^(gap3|type)$/.test(ph)?it&&it.q:s&&s.v===HIM?s.l[0]:'',shown=rt.written()||!rt.turn||rt.turn.done||rt.turn.timeUp||this.over||s&&s.v===HIM&&it&&s.l[0]!==it.o&&s.l[0]!==it.q;
  if(q)S.beside(c,rt,{side:'right',x:HIMX-28,y:yb,lines:rowsOf(c,q,14,134).map(r=>({s:r})),shown,ty:22});
  const her=s&&s.v===HER&&ph==='talk'?s.l[0]:'';if(her)S.beside(c,rt,{x:HERX+32,y:yb,lines:rowsOf(c,her,14,150,true).map(r=>({s:r})),shown:true,ty:22});};
 /* Auntie Pearl says two lines: which one is on now */
 const sayN=(rt,s)=>s.l.length>1&&rt.talkT<s.l[1].length*0.07+0.7?1:0;
 /* the strip along the bottom */
 g.strip=function(c,t){const ph=this.ph,y=this.ry,h=this.rh,rt=this.rt;
  if(this.cards.length)this.cards.forEach(z=>this.paper(c,z,t));
  if(ph==='try'){const s=this.mic?(this.heard||'Listening...'):'Say it out loud first!',w=textW(c,s,17)+28,x=236,yy=y+h/2-15-(this.jog>0?Math.abs(Math.sin(this.jog*14))*5:0);panel(c,x-w/2,yy,w,29,GOLD,{foot:'#d99a1c',lip:'#fff0b8'});text(c,s,x,yy+13,17,INK,'center');this.sayButton(c,t);}
  if(this.it&&(ph==='gap3'||ph==='talk'&&this.cards.some(z=>z.ok&&z.s===this.it.r&&!z.away)))this.line(c,t,y-34,'');
  if(ph==='type'||ph==='talk'&&this.typed&&!(rt.turn&&rt.turn.done)){this.line(c,t,this.ky-36,this.typed);for(let i=0;i<28;i++){const b=this.keyBox(i),dn=this.kd&&this.kd.i===i,go=i===27,on=go&&this.typed.length>1;panel(c,b.x,b.y+(dn?2:0),b.w,b.h-(dn?2:0),go?(on?'#3aa587':'#8fb5a6'):i===26?'#f3d9cd':'#fff8e6',go?{lip:'#8fdcc0',foot:'#1c5c49',flat:dn}:{flat:dn});const m=b.x+b.w/2,n=b.y+b.h/2-2+(dn?2:0);
    if(go)P.tick(c,m-8,n-6,2.2,'#fff');else if(i===26){for(let j=0;j<8;j++)R(c,m-10+j,n-j,1.2,2*j+1,'#a8473c');R(c,m-3,n-3,12,7,'#a8473c');}else text(c,ABC[i],m,n,24,INK,'center','J');}}};
 /* her sentence, with the gap in it */
 g.line=function(c,t,y,w){const it=this.it;if(!it)return;const p=it.g.split('_'),z=19,W0=textW(c,p[0],z),W2=textW(c,p[1],z),gw=Math.max(56,w?textW(c,w,z)+16:0),W=W0+gw+W2+30,x=Math.round(320-W/2);panel(c,x,y,W,31,'#fffdf4',{foot:'#d8cdb6'});text(c,p[0],x+15,y+14,z,INK);const gx=x+15+W0+(p[0]&&p[0].slice(-1)===' '?0:4);step(c,gx,y+3,gw-4,23,this.show>0?'#ffe08a':'#e3eefb');R(c,gx+3,y+23,gw-10,2,'#3565a4');
  if(w)text(c,w,gx+(gw-4)/2,y+14,z,'#1f4f96','center');if(this.ph==='type'&&Math.sin(t*6)>0){const cx=gx+(gw-4)/2+(w?textW(c,w,z)/2+1:0);R(c,cx,y+6,2,16,'#1f4f96');}text(c,p[1],gx+gw-(p[1].charAt(0)===' '?0:3),y+14,z,INK);};
 g.paper=function(c,q,t){if(q.y>this.fl+4)return;const k=q.up<1?Math.abs(Math.cos(q.up*3.1416)):1,face=q.up>0.5,w=Math.max(6,q.w*k),x=q.x+(q.w-w)/2+(q.shake>0?Math.sin(q.shake*46)*4:0),y=q.y-(q.lit&&!q.won?Math.abs(Math.sin(t*5))*3:0),h=q.h;
  if(!face){panel(c,x,y,w,h,SEA,{lip:'#9aa0dc',foot:'#2a2c5c'});if(k<0.9)return;c.save();c.beginPath();c.rect(x+5,y+5,w-10,h-12);c.clip();for(let i=0;i<14;i++){const X=x+8+(i*37)%(w-16),Y=y+8+(i*23)%(h-18);R(c,X,Y,2,2,i%3?'#7f86c8':'#ffe9b8');if(i%5===0){R(c,X-2,Y,6,2,'#ffe9b8');R(c,X,Y-2,2,6,'#ffe9b8');}}c.restore();return;}
  panel(c,x,y,w,h,q.won?'#c9f0d2':q.gone?'#f3d9cd':q.lit?'#fff0a0':'#fff8e6',q.won?{line:GREEN,foot:'#7cc79a'}:q.gone?{line:'#a8473c',foot:'#d9a596'}:q.lit?{line:'#c9740c',foot:'#e5b43a'}:{});if(k<0.9)return;
  let z=22,ws=words(q.s),rs;for(;z>14;z--){rs=rowsOf(c,plain(q.s),z,w-14);if(rs.length*(z+1)<=h-9&&Math.max(...rs.map(r=>textW(c,r,z)))<=w-12)break;}let i=0;const lh=z+2,y0=y+h/2-1.5-(rs.length-1)*lh/2;rs.forEach((r,j)=>{let X=x+w/2-textW(c,r,z)/2;r.split(' ').forEach(s=>{const o=ws[i++],W=textW(c,s,z),bad=q.gone&&o&&o.bad;text(c,s,X,y0+j*lh,z,bad?'#c2261c':q.gone?'#8f7a68':INK);if(bad)R(c,X,y0+j*lh+z*0.5,W,2,'#c2261c');X+=W+textW(c,' ',z);});});
  if(q.won)P.tick(c,x+w-20,y+6,1.6,GREEN);};
 g.micIcon=function(c,x,y,f){step(c,x-5,y-12,10,16,f);R(c,x-8,y-2,2,5,f);R(c,x+6,y-2,2,5,f);R(c,x-6,y+3,2,3,f);R(c,x+4,y+3,2,3,f);R(c,x-4,y+6,8,2,f);R(c,x-1,y+8,2,4,f);R(c,x-5,y+12,10,2,f);};
 g.sayButton=function(c,t){const b=this.sayB,m=this.mic,mic=m||this.canMic(),d=this.press>0?2:0,s=m?(m.on?'Listening...':'...'):mic?'Say it!':'I said it',pu=!m&&this.rt.turn&&!(this.rt.talkT>0)?0.5+0.5*Math.sin(t*5):0;if(pu){c.globalAlpha=0.35+0.4*pu;step(c,b.x-4,b.y-4,b.w+8,b.h+8,GOLD);c.globalAlpha=1;}panel(c,b.x,b.y+d,b.w,b.h,m&&m.on?'#d8483c':'#e8743a',{lip:'#ffc08a',foot:'#a8451c'});const w=textW(c,s,24,'J'),x=b.x+b.w/2-w/2;if(mic){this.micIcon(c,x-4,b.y+b.h/2-2+d,'#fff');text(c,s,x+12,b.y+b.h/2-2+d,24,'#fff','left','J');}else text(c,s,b.x+b.w/2,b.y+b.h/2-2+d,26,'#fff','center','J');};
 /* what the count in the top bar counts: windows with a light on */
 g.countPic=(c,x,y)=>{step(c,x+1,y+2,17,18,INK);step(c,x+2,y+3,15,16,'#ffd86a');R(c,x+9,y+3,1.5,16,INK);R(c,x+2,y+10,15,1.5,INK);R(c,x+3,y+4,4,3,'#fff6c8');};
 /* every line this game can say, for the voice list */
 g.allLines=function(){const o=[],seen={},add=(v,s)=>{if(!seen[v+s]){seen[v+s]=1;o.push([v,s]);}};T.concat([DAD]).forEach(q=>{add(HIM,q.o);add(HER,q.a);add(HIM,q.q);add(HER,full(q));add(HIM,q.e);});SAY.box.forEach(s=>add(PEARL,s));add(PEARL,SAY.thanks);add(PEARL,SAY.end[1]);['ask','back','who','slip','word','late','again'].forEach(k=>add(HIM,SAY[k]));add(HIM,SAY.end[0]);return o;};
 return g;
});
})();
