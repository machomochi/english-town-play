/* EnglishTown mini-game: Bad Line (August, telephone booth two in Stillwater, a call with Daniel far away at sea; no pay).
   Plan: plans/08-august/mini-games.md, 5. Only his voice, never his picture, and the line is bad.
     - She keeps the line clear with her hand: a light wanders in the glass of the line box, and she slides the brass ring over it.
       Off the light it hisses and his words are lost in it; she can ask "Sorry, can you say that again?" twice for free.
     - One word is lost whatever she does, always one the rest of the call decides. She drags the right word up into the hole.
     - Then Daniel asks about something he said ("When am I going to arrive?"): she marks it in her notebook, a day or a clock.
     - From level 2 she answers him with a whole sentence: out loud with the microphone (ui/parts/hear.js, only from her tap),
       or by picking her line from three. Never a heart for how it sounds.
     - Coins in the glass tube are the time. Three spare ones lie in the dish: a tap or a drag puts one in the telephone.
   Levels: 1 two lines, written, no answer to say; 2 with the answer, written in the first half; 3 only heard, three lines, and the
   question is about the first of them.
   At the end the line clears: for one breath the glass shows the sea where he is, and he laughs.
   Pictures: sw-call-booth, -lake, -her (tools/draft/stillwater/call.py), sw-badline-kit, -sea (badline.py), june-story-ship.
   Parts of this file: the calls, layout, a question, talking, her finger, the microphone, right and wrong, time, the end, drawing.
   Needs minigames.js, parts.js, stage.js and timekit.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage||!MiniGames.time)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,TM=MiniGames.time,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,INK,GOLD}=P;
const HIM='bf',HER='nar',DOT=TM.who.dot;

/* ---------------- the calls. n: how hard. a, w, b: the line with the lost word; o: the wrong words; k: what decides it.
   f: the line with the fact; fk: the fact in it; q: what he asks; d or t: the answer and three near ones, days (Monday 0) or times.
   ff: the fact comes first at levels 1 and 2 (at level 3 it always does). mid: his own middle line at level 3.
   p: what she wants to tell him; r: her sentence; no: [a wrong one, the wrong part]. id: its words in the word list ---------------- */
const CALLS=[
 {n:1,a:"I'm going to leave on",w:'Tuesday',b:'morning, the day after Monday.',o:['Thursday','Sunday','Saturday'],k:'the day after Monday',f:"I'm going to arrive on Friday.",fk:'Friday',q:'When am I going to arrive?',d:[4,1,3,5],
  p:'Tell him you are going to wait at the station.',r:"I'm going to wait at the station.",no:[['I going to wait at the station.','I going'],["I'm go to wait at the station.",'go to']],id:['tuesday','arrive','goingto']},
 {n:1,a:'The boat leaves',w:'at',b:'six in the morning.',o:['on','in','to'],k:'six',f:'The boat arrives at four in the afternoon.',fk:'four',q:'What time does the boat arrive?',t:[[4,0],[6,0],[5,0],[3,0]],
  p:'Ask him to call you from the boat.',r:'Can you call me from the boat?',no:[['Can you call to me from the boat?','call to me'],['Can you calling me from the boat?','calling']],id:['at','arrive','leave']},
 {n:1,a:"I'm free",w:'on',b:'Saturday.',o:['at','in','to'],k:'Saturday',f:"Let's have dinner on the phone at half past seven.",fk:'half past seven',q:'What time is our dinner?',t:[[7,30],[7,0],[8,30],[6,30]],
  p:'Say yes. You want noodles.',r:"Yes! Let's have noodles.",no:[["Yes! Let's to have noodles.",'to have'],["Yes! Let's having noodles.",'having']],id:['on','half','lets']},
 {n:1,a:"It's cold here",w:'in',b:'the evening.',o:['on','at','to'],k:'the evening',f:'My work finishes on Thursday.',fk:'Thursday',q:'When does my work finish?',d:[3,1,5,2],
  p:'Tell him to wear his warm coat.',r:'Wear your warm coat, please.',no:[['Wear you warm coat, please.','you'],['Please to wear your warm coat.','to wear']],id:['in','thursday','finish']},
 {n:1,a:'The train is going to',w:'leave',b:'from here at nine.',o:['arrive','finish','meet'],k:'from here',f:"I'm going to see you on Sunday.",fk:'Sunday',q:'When am I going to see you?',d:[6,4,5,0],
  p:"Tell him you'll be at the station on Sunday.",r:"I'll be at the station on Sunday.",no:[["I'll be at the station in Sunday.",'in Sunday'],["I'll at the station on Sunday.","I'll at"]],id:['leave','sunday','goingto']},
 {n:2,a:'The ship leaves on Monday and',w:'arrives',b:'on Wednesday.',o:['leaves','starts','opens'],k:'leaves on Monday',f:"I'm going to call you at quarter past eight.",fk:'quarter past eight',q:'What time am I going to call you?',t:[[8,15],[7,45],[8,45],[8,30]],
  p:'Ask him what he can see.',r:'What can you see from the ship?',no:[['What you can see from the ship?','you can'],['What can you seeing from the ship?','seeing']],id:['arrive','quarter','goingto']},
 {n:1,a:'My work starts at eight and',w:'finishes',b:'at five.',o:['starts','leaves','arrives'],k:'starts at eight',f:"I'm free all day on Saturday.",fk:'Saturday',q:'When am I free?',d:[5,6,3,4],
  p:'Ask him to call you after five.',r:'Can you call me after five?',no:[['Can you call me five after?','five after'],['Can you call after me five?','after me']],id:['finish','saturday','start']},
 {n:2,ff:1,a:'The film',w:'starts',b:'at seven, and it finishes at nine.',o:['finishes','leaves','arrives'],k:'it finishes at nine',f:"There's a film on the ship on Friday.",fk:'Friday',q:'When is the film?',d:[4,3,6,1],
  p:'Ask him to take some photos.',r:'Can you take some photos for me?',no:[['Can you take some photo for me?','photo'],['Can you to take some photos for me?','to take']],id:['start','friday','finish']},
 {n:1,a:'Today is Thursday, so',w:'tomorrow',b:'is Friday.',o:['yesterday','tonight','today'],k:'Today is Thursday',f:"Let's talk again at half past six.",fk:'half past six',q:'What time are we going to talk again?',t:[[6,30],[6,0],[5,30],[7,30]],
  p:"Say yes. You'll be by the phone.",r:"OK! I'll be by the phone.",no:[["OK! I'll by the phone.","I'll by"],["OK! I'll to be by the phone.",'to be']],id:['tomorrow','half','lets']},
 {n:1,a:"I can't sleep",w:'at',b:'night. The ship is so loud!',o:['in','on','to'],k:'night',f:'We arrive on Tuesday.',fk:'Tuesday',q:'When do we arrive?',d:[1,3,0,2],
  p:'Tell him you miss him.',r:'I miss you. Come home soon!',no:[['I miss to you. Come home soon!','to you'],['I miss you. Come to home soon!','to home']],id:['at','tuesday','arrive']},
 {n:3,mid:'There are two boats, and the first one is full.',mk:'two boats',a:'So I need a ticket for the',w:'second',b:'boat.',o:['first','third','fifth'],k:'two boats',f:"I'm going to leave at quarter past ten.",fk:'quarter past ten',q:'What time am I going to leave?',t:[[10,15],[10,45],[10,30],[9,45]],
  p:'Tell him to eat breakfast first.',r:'Eat breakfast before you leave.',no:[['Eat breakfast before you leaving.','leaving'],['Eat breakfast before leave you.','leave you']],id:['second','quarter','leave']},
 {n:3,a:'I eat at eight, one hour',w:'before',b:'work.',o:['after','at','on'],k:'at eight',f:'My work starts at nine.',fk:'nine',q:'What time does my work start?',t:[[9,0],[8,0],[10,0],[8,30]],
  p:'Ask him what he is going to eat.',r:'What are you going to eat?',no:[['What you are going to eat?','you are'],['What are you go to eat?','go to']],id:['before','start','goingto']},
 {n:3,mid:"When do I arrive? I don't know yet.",a:'',w:'Maybe',b:'Friday, maybe Saturday.',o:['Always','Never','Twice'],k:'maybe Saturday',f:"I'm going to call you on Thursday.",fk:'Thursday',q:'When am I going to call you?',d:[3,4,5,1],
  p:"Tell him it's OK. You can wait.",r:"That's OK. I can wait.",no:[["That's OK. I can to wait.",'to wait'],["That's OK. I can waiting.",'waiting']],id:['maybe','thursday','goingto']},
 {n:2,a:"It's",w:'never',b:'cold here. I wear a T-shirt every day.',o:['always','usually','often'],k:'T-shirt every day',f:"I'm going to swim on Sunday.",fk:'Sunday',q:'When am I going to swim?',d:[6,5,0,4],
  p:'Tell him to be careful.',r:'Be careful in the water!',no:[['Be carefully in the water!','carefully'],['You careful in the water!','You careful']],id:['never','sunday','goingto']}];
const full=q=>(q.a?q.a+' ':'')+q.w+(q.b?' '+q.b:'');
const MIDS=["Hold on. It's so windy here!","Sorry! That's the ship's bell.","Go away, bird! That's my sandwich!"];
const SAY={dot:"I've got him for you, love!",coin:'Another coin, love! Quick!',gone:"Oh no! The line's gone, love.",hi:'Hi, Chloe! Can you hear me?',again:'Sorry, can you say that again?',no:'No, not that one. Listen.',what:'Sorry, what?',ok:['OK! No problem.',"Ha! You're the best."],
 end:['Wait. The line is so clear!',"That's the sea. Can you hear it?",'Ha ha! Now my shoes are full of water!']};
const W='assets/world/',BOOTH=W+'sw-call-booth.png',LAKE=W+'sw-call-lake.png',HERP=W+'sw-call-her.png',KITP=W+'sw-badline-kit.png',SEA=W+'sw-badline-sea.png',SHIP=W+'june-story-ship.png',DESK=W+'sw-holdline-wood.png';
const KIT={box:[0,0,372,60],ring:[380,0,44,48],tube:[430,0,28,136],coin:[464,0,16,7],face:[464,12,24,24],dish:[500,6,62,22],gull0:[569,0,30,18],gull1:[599,0,30,18],mic:[500,34,20,29],pencil:[410,150,70,7]};
const spr=(c,k,x,y,z)=>{const im=pic(KITP),q=KIT[k];z=z||1;if(im)c.drawImage(im,q[0],q[1],q[2],q[3],Math.round(x),Math.round(y),q[2]*z,q[3]*z);};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),GX=26,GW=320; /* the glass in the box */

MiniGames.titles.badline='Bad Line';
MiniGames.register('badline',function(){
 const g={rulebook:true,controls:'tap',outro:true,view:{minH:288},voice:HIM,capX:376,clock:[0,24,24,24],cfg:{warm:2,rush:2},minWords:5,maxWords:12,title:'BAD LINE',
  card:{face:DOT.face,host:'Dot',goal:"Daniel's far away. Find the word you can't hear."}};
 g.idsFor=function(lv){const o={};CALLS.forEach(q=>{if(q.n<=lv)q.id.forEach(w=>o[w]=1);});return o;};
 g.makeWords=function(list,ctx,opts){
  const lv=this.level=clamp((opts&&opts.level)|0||1,1,3),ok=this.idsFor(lv),ws=S.take(list,ctx,{n:8,month:8,only:w=>!!ok[w.id]}),ids=Object.keys(ok);
  while(ws.length<5&&ids.length){const id=ids.shift();if(!ws.some(w=>w.id===id))ws.push(this.wordBy(id));}
  /* five calls: two easy ones, up to two with new words, the last one (the runner takes the last two words as new when it is not told) */
  const fresh=ws.some(w=>w.isNew!==undefined)?ws.filter(w=>w.isNew).length:2;this.cfg={warm:2,rush:Math.max(0,2-fresh)};return ws;};
 g.wordBy=id=>Object.assign({id,t:id},S.word(id)||{},{draw:S.hearIcon});
 g.wordOf=function(id){return this.rt.words.find(w=>w.id===id)||this.wordBy(id);};
 g.init=function(rt){
  this.rt=rt;this.fin=new S.Finger(this);S.preload([BOOTH,LAKE,HERP,KITP,SEA,SHIP,DESK].concat(S.hostPics(DOT.sprite)));
  this.q=null;this.used={};this.spare=3;this.again=2;this.n=0;this.kx=0.5;this.kt=0.5;this.gx=0.5;this.ph=Math.random()*9;this.mis=0;this.hold=null;this.act=0;this.sp=null;this.tl=null;this.seaK=0;this.ot=0;this.dotK=0;this.mood=0;this.moodT=0;this.coinFly=null;this.gulls=[];this.warned=false;this.hs=0;this.okN=0;this.li=-1;
  this.st='in';this.stT=0.6;this.onView(rt.vw);};
 g.go=function(s,t){this.st=s;this.stT=t||0;this.act=0;};

 /* ================= layout ================= */
 g.onView=function(v){
  const fl=this.fl=Math.round(v.H-v.bot),oy=v.H>366?Math.round((v.H-360)*0.45):0;this.off=oy-S.shift(this.rt,40);
  const dh=this.dh=Math.round(clamp(fl-(this.off+272),78,150)),yD=this.yD=fl-dh;this.top=40+Math.round(v.top);
  this.box={x:104,y:yD+Math.round((dh-60)/2)+2,w:372,h:60};this.th=Math.min(52,dh-20);
  this.tiles=[0,1,2,3].map(i=>({x:12+i*142,y:yD+Math.round((dh-this.th)/2)+2,w:134,h:this.th}));
  this.dish={x:584,y:yD+Math.round(dh/2)-24,w:52,h:52};
  const nh=Math.min(dh+6,112);this.nb={x:176,y:dh<100?fl-nh-2:yD+Math.round((dh-nh)/2)+2,w:400,h:nh};
  this.cells=[0,1,2,3].map(i=>({x:this.nb.x+36+i*89,y:this.nb.y+8,w:84,h:nh-20}));
  const rh=this.rh=dh<100?36:42,ph=rh*3+40;this.pg={x:176,y:fl-ph-(dh<100?2:16),w:400,h:ph};
  this.rows=[0,1,2].map(i=>({x:this.pg.x+22,y:this.pg.y+31+i*rh,w:368,h:rh-3}));
  this.herY=Math.max(this.top-8,yD-250);this.bubY=this.top+8;this.hold=null;if(this.fin)this.fin.stop();};
 g.mouth=function(){return {x:520,y:118+this.off};}; /* where the coins go in */
 g.gap=function(){const b=this.gb;return b?{x:b.x+b.w/2,y:b.y+b.h/2}:{x:330,y:this.bubY+30};};

 /* ================= a question ================= */
 g.nextQ=function(phase,word){
  const lv=this.level,ok=CALLS.filter(q=>q.n<=lv&&(phase!=='show'||q===CALLS[0]));
  const score=q=>{let v=Math.random()*1.4;if(word&&q.id.indexOf(word)>=0)v+=phase==='again'?3:2;v-=(this.used[q.f]||0)*9;if(q.d&&this.lastD)v-=0.7;if(this.lastW===q.w)v-=2;if(phase==='warm')v-=q.n;else if(lv===3)v+=q.n*0.7;return v;};
  return ok.map(q=>[score(q),q]).sort((a,b)=>b[0]-a[0])[0][1];};
 g.ask=function(){
  const rt=this.rt,d=rt.dir;if(!d.q.length&&d.finale){rt.nextTurn();this.finish();return;}
  const top=d.q[0],phase=top?top.phase:'finale';let want=top?top.word.id:null;if(!top){let n=0;for(const id in d.miss)if(d.miss[id]>n){n=d.miss[id];want=id;}}
  const q=this.nextQ(phase,want),main=want&&q.id.indexOf(want)>=0?want:q.id[0];
  if(top)top.word=this.wordOf(main);else{d.finale=true;d.q.push({word:this.wordOf(main),phase:'finale',pic:false,text:false,special:true});}
  const t=rt.nextTurn();if(!t)return;this.q=q;t.said=full(q);this.used[q.f]=(this.used[q.f]||0)+1;this.lastD=!!q.d;this.lastW=q.w;if(!t.demo)this.n++;
  this.help=false;this.fact=false;this.warned=false;this.put=null;this.sp=null;this.lit=0;
  const mid=q.mid||(this.level===3?MIDS[(this.n+this.used[q.f])%3]:null),fact={k:'f',s:q.f},gp={k:'g',s:full(q)};
  this.lines=this.level===3?[fact,{k:'m',s:mid},gp]:q.ff?[fact,gp]:[gp,fact];
  this.lines.forEach(l=>{l.tok=[];if(l.k==='g'){(q.a?q.a.split(' '):[]).forEach(w=>l.tok.push({w,c:0}));l.tok.push({w:q.w,c:0,gap:1});q.b.split(' ').forEach(w=>l.tok.push({w,c:0}));}else l.s.split(' ').forEach(w=>l.tok.push({w,c:0}));});
  this.opts=shuffle([{w:q.w,ok:1}].concat(q.o.map(w=>({w}))));this.opts.forEach((o,i)=>{o.i=i;o.t=-0.09*i;});
  const D=q.d||q.t;this.ans=D.map((a,i)=>({a,ok:i===0}));this.ans.sort((x,y)=>q.d?x.a-y.a:(x.a[0]*60+x.a[1])-(y.a[0]*60+y.a[1]));
  this.reps=this.level>1?shuffle([{s:q.r,ok:1}].concat(q.no.map(n=>({s:n[0],bad:n[1]})))):null;
  this.li=-1;this.dropCoin();this.go('ring',t.demo?0.7:0.9);this.ringing=1;const bell=k=>{[0,1,2,3,4,5].forEach(i=>Sound.tone(i%2?1180:1480,0.05,'sine',0.045,null,k+i*0.055));};bell(0);if(!this.greeted)bell(0.5);};
 g.dropCoin=function(){this.coinFly={t:0,x0:this.dish.x+26,y0:this.yD+6,free:true};};

 /* ================= talking: his lines one after the other, with the crackle between ================= */
 /* p {v, s, l (which line of the call), from, to (its words), x (seconds of crackle), show (written in the bubble as it is)} */
 g.run=function(parts,done,slow){this.rt._talk=(this.rt._talk|0)+1;this.tl={p:parts,i:-1,done,slow:!!slow};this.part();};
 g.hush=function(){this.tl=null;this.rt._talk=(this.rt._talk|0)+1;this.rt.talkT=0;};
 g.part=function(){
  const tl=this.tl,rt=this.rt,p=tl.p[++tl.i];if(!p){this.tl=null;rt.talkT=0;rt.speaking=0;if(tl.done)tl.done();return;}
  tl.t=0;tl.over=false;tl.sid=rt.sayId|0;const silent=!!rt.opts.silent;tl.dur=p.x||(0.42+p.s.length*0.062)*(tl.slow?1.4:1);if(silent)tl.dur*=0.6;
  if(p.l!=null)this.li=p.l;if(p.show)this.sp={s:p.s,v:p.v};else if(p.l!=null)this.sp=null;
  if(p.x){this.burst(p.x);return;}if(silent)return;const i=tl.i,end=()=>{if(this.tl===tl&&tl.i===i)tl.over=true;};
  if(window.Snd&&Snd.say){let r=null;try{r=Snd.say(p.s,p.v,tl.slow);}catch(e){}Promise.resolve(r).then(end,end);}else tl.guess=true;};
 g.talkStep=function(dt){
  const tl=this.tl,rt=this.rt;if(!tl)return;if((rt.sayId|0)!==tl.sid){tl.i--;this.part();return;} /* a pause cut it off: that line again */
  const p=tl.p[tl.i];tl.t+=dt;rt.talkT=Math.max(rt.talkT,0.13);if(!p.x)rt.speaking=Math.max(rt.speaking,0.12);
  const quiet=!!rt.opts.silent||tl.guess||p.x,over=quiet?tl.t>=tl.dur:tl.over&&tl.t>=tl.dur*0.55||tl.t>tl.dur*2+3,k=over?1:Math.min(1,tl.t/tl.dur);if(p.l!=null&&!p.show){const L1=this.lines[p.l],a=p.from||0,b=p.to==null?L1.tok.length:p.to,n=b-a;
   for(let i=a;i<b;i++){const o=L1.tok[i];if(!o.gap&&k>=(i-a+0.6)/n&&o.done!==tl){o.done=tl;o.heard=1;o.c=Math.max(o.c,this.mis<0.55?1:0);}}if(p.x)L1.tok.forEach(o=>{if(o.gap)o.heard=1;});}
  if(over)this.part();};
 /* the whole call, or one line of it */
 g.lineParts=function(i){const l=this.lines[i],q=this.q;if(l.k!=='g'||this.help&&this.put&&this.put.done)return [{v:HIM,s:l.s,l:i}];
  const o=[],n=q.a?q.a.split(' ').length:0;if(q.a)o.push({v:HIM,s:q.a,l:i,from:0,to:n});o.push({x:this.level===3?0.9:0.7,l:i,from:n,to:n});if(q.b)o.push({v:HIM,s:q.b,l:i,from:n+1});return o;};
 g.tell=function(slow,first){let o=(first||[]).slice();this.lines.forEach((l,i)=>{o=o.concat(this.lineParts(i));});this.go('listen');this.idle=0;this.run(o,()=>{this.li=this.lines.findIndex(l=>l.k==='g');this.go('pick');this.deal();},slow);};
 g.deal=function(){if(this.dealt===this.rt.turn)return;this.dealt=this.rt.turn;this.opts.forEach((o,i)=>{o.t=-0.09*i;Sound.tone(620+i*70,0.05,'triangle',0.04,420,i*0.09);});};

 /* the line's own sounds: short breaths of noise, so they stop when the game does */
 g.hiss=function(v,d,f,type,q,at){const a=Sound.ctx;if(!a||window.Snd&&Snd.muted||this.rt.opts.silent)return;try{if(!g.nz||g.nz.sampleRate!==a.sampleRate){const n=a.sampleRate|0;g.nz=a.createBuffer(1,n,a.sampleRate);const x=g.nz.getChannelData(0);for(let i=0;i<n;i++)x[i]=Math.random()*2-1;}
  const s=a.createBufferSource(),b=a.createBiquadFilter(),k=a.createGain(),t=a.currentTime+(at||0);s.buffer=g.nz;s.loop=true;b.type=type||'bandpass';b.frequency.value=f;b.Q.value=q||0.8;k.gain.setValueAtTime(0.0001,t);k.gain.linearRampToValueAtTime(v,t+Math.min(0.03,d*0.3));k.gain.linearRampToValueAtTime(0.0001,t+d);s.connect(b);b.connect(k);k.connect(a.destination);s.start(t,Math.random()*0.7);s.stop(t+d+0.02);}catch(e){}};
 g.burst=function(d){for(let i=0;i<d*16;i++)this.hiss(0.1+Math.random()*0.08,0.04+Math.random()*0.05,900+Math.random()*2600,'bandpass',1.5,i/16);this.zap=d;};
 g.wave=function(v){this.hiss(v,2.6,430,'lowpass',0.5);this.hiss(v*0.35,1.5,1500,'bandpass',0.4,0.9);};

 /* ================= her finger ================= */
 g.live=function(){const t=this.rt.turn;return !!t&&!t.done&&!this.rt.ending&&(this.st==='listen'||this.st==='pick'||this.st==='strip'||this.st==='reply'||this.st==='say');};
 const IN=(b,x,y,m)=>!!b&&x>=b.x-m&&x<=b.x+b.w+m&&y>=b.y-m&&y<=b.y+b.h+m;
 g.againBox=function(){return this.st==='pick'&&this.bb?{x:this.bb.x+20,y:this.bb.y+this.bb.h+7,w:this.bb.w-40,h:30}:null;};
 g.onDown=function(x,y){
  if(!this.live())return false;
  if(this.st!=='listen'&&this.spare>0&&IN(this.dish,x,y,4)){this.hold={m:'coin',x,y,x0:x,y0:y};Sound.tone(1500,0.04,'triangle',0.05,1900);return true;}
  if(this.st==='listen'){if(y<this.yD-70&&!IN(this.box,x,y,30))return false;this.hold={m:'ring',x,y};this.kt=clamp((x-this.box.x-GX)/GW,0,1);this.touched=true;Sound.tone(300,0.03,'triangle',0.04,360);return true;}
  if(this.st==='pick'){const o=this.opts.find((o,i)=>!o.off&&IN(this.tiles[i],x,y,4));if(o){this.hold={m:'tile',o,x,y,x0:x,y0:y,go:0};o.hx=this.tiles[o.i].x+67;o.hy=this.tiles[o.i].y+this.th/2;Sound.tone(700,0.05,'triangle',0.05,900);return true;}
   if(IN(this.againBox(),x,y,3)||IN(this.bb,x,y,2)){this.askAgain();return true;}}
  if(this.st==='strip'){const i=this.cells.findIndex((b,i)=>!this.ans[i].off&&IN(b,x,y,2));if(i>=0){this.mark(i);return true;}if(IN(this.bb,x,y,2)){this.onHear();return true;}}
  if(this.st==='reply'){const i=this.rows.findIndex((b,i)=>!this.reps[i].off&&IN(b,x,y,1));if(i>=0){this.answer(i);return true;}}
  if(this.st==='say'){const b=this.sayBox();if(IN(b.mic,x,y,3)){this.api?this.hushMic():this.listen();return true;}if(IN(b.pick,x,y,3)){this.toPick();return true;}}
  return false;};
 g.onMove=function(x,y){const h=this.hold;if(!h)return;h.go=(h.go||0)+Math.hypot(x-h.x,y-h.y);h.x=x;h.y=y;if(h.m==='ring'){this.kt=clamp((x-this.box.x-GX)/GW,0,1);this.touched=true;}};
 g.onUp=function(x,y,cancel){
  const h=this.hold;this.hold=null;if(!h||h.m==='ring')return;const tap=(h.go||0)<12;
  if(h.m==='coin'){if(!cancel&&this.live()&&(tap||y<this.yD-20))this.addCoin(x,y-(tap?0:S.holdY()));return;}
  if(cancel||!this.live()||this.st!=='pick'){h.o.ax=h.o.hx-(this.tiles[h.o.i].x+67);h.o.ay=h.o.hy-(this.tiles[h.o.i].y+this.th/2);return;}
  if(tap||y-S.holdY()<this.yD-6)this.place(h.o);else{h.o.ax=h.o.hx-(this.tiles[h.o.i].x+67);h.o.ay=h.o.hy-(this.tiles[h.o.i].y+this.th/2);Sound.tone(500,0.08,'triangle',0.04,300);}};
 /* one more coin: more time */
 g.addCoin=function(x,y){if(!(this.spare>0))return;this.spare--;this.coinFly={t:0,x0:x,y0:y};const c=this.rt.turn.clock;if(c)c.t=Math.min(c.max,c.t+c.max*0.6);this.warned=false;};
 g.place=function(o){const t=this.tiles[o.i];if(o.hx==null){o.hx=t.x+67;o.hy=t.y+this.th/2;}this.put={o,t:0,x0:o.hx,y0:o.hy};this.go('fill');};
 /* "Sorry, can you say that again?" Twice for free; after that it costs the coin */
 g.askAgain=function(){const t=this.rt.turn;if(!t.demo){if(this.again>0)this.again--;else if(!t.hint&&!t.slip){this.rt.slip(t);}}this.mood=2;this.moodT=1.4;this.tell(false,[{v:HER,s:SAY.again,show:1}]);};
 g.onHear=function(){if(!this.live()||this.st==='listen'||this.api)return;
  if(this.st==='pick')this.askAgain();else if(this.st==='strip')this.askQ();else{const i=this.li;this.run([{v:HIM,s:this.q.f,l:this.lines.findIndex(l=>l.k==='f')}],()=>{this.li=i;});}};
 g.onHint=function(){const t=this.rt.turn;if(!this.live()||t.hint||this.api)return;this.rt.hint(t);this.help=true;this.lines.forEach(l=>l.tok.forEach(o=>{if(!o.gap)o.c=1;}));
  if(this.st==='listen'||this.st==='pick'){const w=this.opts.filter(o=>!o.ok&&!o.off);if(w.length>1)w[0].off=true;this.tell(true);}
  else if(this.st==='strip'){this.dropOne(this.ans);this.hearFact();}else if(this.st==='say'){this.toPick();}else this.dropOne(this.reps);};
 g.dropOne=function(list){const w=list.filter(o=>!o.ok&&!o.off);if(w.length>1)w[0].off=true;};
 g.onTap=function(){if(this.st==='over'&&this.ot>2.5)this.quick=true;return true;};
 g.targets=function(){
  if(!this.live()||this.hold||this.st==='listen')return [];const o=[];
  if(this.st==='pick'){this.opts.forEach((q,i)=>{if(!q.off)o.push(Object.assign({id:'t'+i},this.tiles[i]));});const a=this.againBox();if(a)o.push(Object.assign({id:'again'},a));}
  else if(this.st==='strip')this.ans.forEach((q,i)=>{if(!q.off)o.push(Object.assign({id:'c'+i},this.cells[i]));});
  else if(this.st==='reply')this.reps.forEach((q,i)=>{if(!q.off)o.push(Object.assign({id:'r'+i},this.rows[i]));});
  else{const b=this.sayBox();o.push(Object.assign({id:'mic'},b.mic),Object.assign({id:'pick'},b.pick));}
  if(this.spare>0)o.push(Object.assign({id:'coin'},this.dish));return o;};
 g.pick=function(id){if(!this.live())return;const n=+id.slice(1);if(id==='again')this.askAgain();else if(id==='coin')this.addCoin(this.dish.x+26,this.yD+10);else if(id==='mic')this.api?this.hushMic():this.listen();else if(id==='pick')this.toPick();else if(id[0]==='t')this.place(this.opts[n]);else if(id[0]==='c')this.mark(n);else if(id[0]==='r')this.answer(n);};

 /* ================= the microphone: ui/parts/hear.js, and only from her tap ================= */
 let micOff='';
 g.canHear=function(){const H=window.Hear;if(window.TEST||this.rt.auto||micOff||!H||!H.listen)return false;try{const own=!!(H.builtIn&&H.builtIn()),down=window.Formats&&Formats.mic&&Formats.mic.down?Formats.mic.down():'';return !!(H.can?H.can():H.ok)&&!down&&(own||String(location.protocol)!=='file:');}catch(e){return false;}};
 g.sayBox=function(){const p=this.pg;return {mic:{x:p.x+56,y:p.y+42,w:308,h:46},pick:{x:p.x+116,y:p.y+p.h-46,w:188,h:34}};};
 g.listen=function(){if(this.api)return;this.hush();const id=this.micId=(this.micId|0)+1,mine=()=>this.micId===id&&!this.rt.dead;this.heard='';this.hot=false;const want=this.q.r;
  try{this.api=window.Hear.listen({choices:[want],listening:()=>{if(mine())this.hot=true;},heard:s=>{if(mine())this.heard=s;},fits:gs=>mine()&&gs.some(s=>window.Hear.sim(s,want)>=0.6),
   done:r=>{if(!mine())return;this.api=null;this.hot=false;r=r||{};if(r.ok||r.choice===0){this.said(true);return;}if(/not-allowed|service|broken|unsupported|audio-capture|network/.test(r.error||''))micOff=r.error;this.fails=(this.fails|0)+1;
    if(micOff||this.fails>1)this.toPick();else this.run([{v:HIM,s:SAY.what,show:1}]);}});}catch(e){this.api=null;micOff='broken';this.toPick();}};
 g.hushMic=function(){const a=this.api;this.micId=(this.micId|0)+1;this.api=null;this.hot=false;if(a&&a.stop)try{a.stop();}catch(e){}};
 g.toPick=function(){this.hushMic();this.sp=null;this.go('reply');};

 /* ================= right and wrong ================= */
 g.miss=function(id){const rt=this.rt,t=rt.turn;if(t.demo||t.missed)return;if(id&&id!==t.word.id){t.word=this.wordOf(id);if(!rt.dir.met.some(m=>m.id===id))rt.dir.met.push(t.word);}rt.test(t.word.id,false);rt.markMiss(t);};
 g.more=function(k){const c=this.rt.turn&&this.rt.turn.clock;if(c)c.t=Math.max(c.t,c.max*(k||0.8));this.warned=false;};
 /* the word is in the hole */
 g.judge=function(){
  const o=this.put.o,rt=this.rt,q=this.q,t=rt.turn,p=this.gap();this.li=this.lines.findIndex(l=>l.k==='g');
  if(o.ok){this.put.done=true;this.mood=4;this.moodT=1.6;{const b=this.bb;rt.fxRight(b?b.x+b.w-14:p.x,b?b.y+b.h+30:p.y+30);}if(!t.missed&&!t.hint&&!t.demo)rt.test(q.id[0],true);this.lines[this.li].tok.forEach(k=>{k.c=1;k.heard=1;});this.help=true;this.go('full');
   this.run([{v:HIM,s:full(q),l:this.li}],()=>{this.help=!!t.hint;this.more();this.go('strip');this.askQ();});return;}
  o.off=true;this.put.bad=true;this.burst(0.35);{const b=this.bb;rt.fxWrong(b?b.x+b.w-14:p.x,b?b.y+b.h+30:p.y+34);}this.mood=5;this.moodT=1.8;this.miss(q.id[0]);if(rt.failed)return;this.help=true;this.lit=9;this.lines.forEach(l=>l.tok.forEach(k=>{if(!k.gap){k.c=1;k.heard=1;}}));
  const mi=q.mk?this.lines.findIndex(l=>l.k==='m'&&l.s.indexOf(q.mk)>=0):-1;this.go('bad');this.run([{x:0.45}].concat(mi>=0?[{v:HIM,s:this.lines[mi].s,l:mi}]:[],q.b?this.lineParts(this.li):[{v:HIM,s:q.a,l:this.li}]),()=>{this.put=null;this.more(0.55);this.go('pick');});};
 g.askQ=function(){this.run([{v:HIM,s:this.q.q,show:this.rt.written()||this.help,l:null}],()=>{});if(!(this.rt.written()||this.help))this.sp={s:'',v:HIM};};
 g.hearFact=function(){this.fact=true;this.run([{v:HIM,s:this.q.f,l:this.lines.findIndex(l=>l.k==='f')}],()=>{this.go('strip');},true);};
 g.mark=function(i){
  const o=this.ans[i],b=this.cells[i],rt=this.rt,t=rt.turn,x=b.x+b.w/2,y=b.y+b.h/2+20;
  if(o.ok){o.on=1;this.mood=4;this.moodT=1.2;if(!t.missed&&!t.hint&&!t.demo)rt.test(this.q.id[1],true);this.hush();
   if(this.reps){rt.fxRight(x,y);this.more();this.go('turnpage',0.7);}else{rt.fxRight(x,y);this.win();}return;}
  o.off=true;o.bad=1.2;rt.fxWrong(x,y);this.mood=5;this.moodT=1.4;this.miss(this.q.id[1]);if(rt.failed)return;this.go('bad');this.fact=true;this.lines.forEach(l=>l.tok.forEach(k=>{k.c=1;k.heard=1;}));this.help=true;
  this.run([{v:HIM,s:SAY.no,show:1},{v:HIM,s:this.q.f,l:this.lines.findIndex(l=>l.k==='f')}],()=>{this.more(0.55);this.go('strip');});};
 g.openPage=function(){this.fails=0;this.sp=null;Sound.tone(900,0.07,'sawtooth',0.02,500);if(!this.rt.turn.demo&&this.canHear())this.go('say');else this.go('reply');};
 g.answer=function(i){
  const o=this.reps[i],b=this.rows[i],rt=this.rt;if(o.ok){o.on=1;this.said(false);return;}
  o.off=true;o.why=true;rt.fxWrong(b.x+b.w-24,b.y+b.h/2+26);this.mood=5;this.moodT=1.4;this.miss(this.q.id[2]);if(rt.failed)return;this.go('bad');this.run([{v:HIM,s:SAY.what,show:1}],()=>{this.sp=null;this.more(0.55);this.go('reply');});};
 /* she has said her sentence, out loud or by picking it */
 g.said=function(loud){this.reps.forEach(o=>{if(o.ok)o.on=1;else o.off=true;});const b=this.rows[this.reps.findIndex(o=>o.ok)];this.rt.fxRight(b.x+b.w-40,b.y+b.h/2+20);if(!this.rt.turn.missed&&!this.rt.turn.demo&&!this.rt.turn.hint)this.rt.test(this.q.id[2],true);
  if(loud)this.win();else{this.go('mine');this.run([{v:HER,s:this.q.r}],()=>this.win());}};
 g.win=function(){const rt=this.rt,t=rt.turn;if(t.special)rt.fxHearts(120,this.herY+60);rt.endTurn(t);this.mood=4;this.moodT=2;this.go('ok',0.7);if(this.reps){this.go('nice');this.run([{v:HIM,s:SAY.ok[this.okN++%2],show:1}],()=>this.go('ok',0.3));}};
 g.onTimeUp=function(t){
  this.letGoNow();this.hushMic();const q=this.q,rt=this.rt,gi=this.lines.findIndex(l=>l.k==='g');this.help=true;this.lines.forEach(l=>l.tok.forEach(o=>{o.c=1;o.heard=1;}));this.mood=5;this.moodT=3;Sound.tone(220,0.8,'sine',0.05);const was=this.st;rt.endTurn(t);
  const back=[{v:DOT.voice,s:SAY.gone,show:1}];this.warned=true;
  if(was==='strip'){this.fact=true;this.ans.forEach(o=>{if(o.ok)o.on=1;});back.push({v:HIM,s:q.f,l:this.lines.findIndex(l=>l.k==='f')});}
  else if(was==='reply'||was==='say'){this.reps.forEach(o=>{if(o.ok)o.on=1;});back.push({v:HER,s:q.r});}
  else{this.put={o:this.opts.find(o=>o.ok),t:9,done:true,late:true};back.push({v:HIM,s:full(q),l:gi});}
  this.keep=was;this.go('late');this.dotK=0.01;this.run(back,()=>this.go('ok',0.9));};
 g.letGoNow=function(){if(this.fin.busy())this.fin.p=null;this.fin.down=false;this.hold=null;};

 /* ================= time ================= */
 g.update=function(dt){
  const rt=this.rt,st=this.st;if(this.stT>0)this.stT-=dt;if(this.moodT>0&&(this.moodT-=dt)<=0)this.mood=0;if(this.zap>0)this.zap-=dt;if(this.ringing>0)this.ringing-=dt;
  this.talkStep(dt);if(this.coinFly&&(this.coinFly.t+=dt*(this.coinFly.free?2:1.7))>=1){this.coinFly=null;Sound.tone(2300,0.05,'triangle',0.05);Sound.tone(3100,0.12,'triangle',0.045,null,0.05);Sound.tone(900,0.07,'triangle',0.03,null,0.28);}
  if(this.opts)this.opts.forEach(o=>{o.t+=dt;if(o.ax){const m=Math.pow(0.0004,dt);o.ax*=m;o.ay*=m;}});if(this.ans)this.ans.forEach(o=>{if(o.bad>0)o.bad-=dt;});
  const h=this.hold;if(h&&h.m==='tile'){const m=1-Math.pow(0.000001,dt);h.o.hx+=(h.x-h.o.hx)*m;h.o.hy+=(h.y-S.holdY()-4-h.o.hy)*m;}
  const pop=this.st==='dot'||this.tl&&this.tl.p[this.tl.i]&&this.tl.p[this.tl.i].v===DOT.voice;this.dotK=clamp((this.dotK||0)+(pop?dt*3.4:-dt*3),0,1);
  /* the light in the glass wanders, faster and faster; the ring follows her finger */
  const sp=rt.speed?rt.speed():1;this.ph+=dt*(0.26+0.17*this.level)*sp;{const g0=this.gx;this.gx=0.5+0.3*Math.sin(this.ph)+0.16*Math.sin(this.ph*2.3+1);this.gv=dt?(this.gx-g0)/dt:0;}
  if(rt.held('left'))this.kt-=dt*0.75;if(rt.held('right'))this.kt+=dt*0.75;if(rt.held('left')||rt.held('right'))this.touched=true;this.kt=clamp(this.kt,0,1);this.kx+=(this.kt-this.kx)*(1-Math.pow(0.00001,dt));
  const wide=[0,0.13,0.11,0.09][this.level],d=Math.abs(this.kx-this.gx);this.mis+=((st==='listen'?clamp((d-wide*0.6)/wide,0,1):0)-this.mis)*(1-Math.pow(0.002,dt));
  if(st==='listen'){this.hs-=dt;if(this.hs<=0){this.hs=0.09;this.hiss(0.006+0.075*this.mis*this.mis,0.16,1800+Math.random()*900,'bandpass',0.6);if(Math.random()<this.mis*0.8)this.hiss(0.09,0.03,2600,'bandpass',2);}}
  if(st==='over'){this.end(dt);return;}if(rt.ending)return;
  const left=S.left(rt);if(left!=null&&left<0.3&&!this.warned&&this.spare>0&&!rt.turn.done&&!this.tl&&!this.api&&(st==='pick'||st==='strip'||st==='reply')&&!rt.isAuto()){this.warned=true;const s=this.sp;this.run([{v:DOT.voice,s:SAY.coin,show:1}],()=>{this.sp=s;});}
  if(left!=null&&!(rt.talkT>0)){const n=Math.ceil(left*12);if(this.cn!=null&&n<this.cn)Sound.tone(left<0.3?1900:1250,0.03,'triangle',left<0.3?0.05:0.022,900);this.cn=n;}
  if(st==='in'){if(this.stT<=0)this.go('gap');}
  else if(st==='gap'){if(this.stT<=0)this.ask();}
  else if(st==='ring'){if(this.stT<=0&&!this.tl){const first=this.greeted?[]:[{v:DOT.voice,s:SAY.dot,show:1},{v:HIM,s:SAY.hi,show:1}];this.greeted=true;this.touched=false;if(first.length){this.go('dot');this.run(first,()=>this.tell());}else this.tell();}}
  else if(st==='fill'){this.put.t+=dt/0.2;if(this.put.t>=1){Sound.tone(520,0.05,'square',0.05,260);this.judge();}}
  else if(st==='turnpage'){if(this.stT<=0)this.openPage();}
  else if(st==='say'){if(this.api||this.tl)this.idle=0;else{rt.talkT=Math.max(rt.talkT,0.13);this.idle=(this.idle||0)+dt;if(this.idle>14){this.idle=0;this.toPick();}}if(this.api)rt.talkT=Math.max(rt.talkT,0.13);}
  else if(st==='ok'){if(this.stT<=0&&!this.tl){this.q=null;this.lines=null;this.sp=null;this.put=null;this.keep=null;this.go('gap',0.2);}}
  if(st==='listen')this.idle=(this.idle||0)+dt;
  this.auto(dt);this.fin.step(dt);};
 /* the example and the checks: the same moves she makes */
 g.auto=function(dt){
  const rt=this.rt,f=this.fin,t=rt.turn;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.lockT>0)return;
  if(this.st==='listen'){const at=k=>this.box.x+GX+k*GW,y=this.box.y+44,go=clamp(this.gx+(this.gv||0)*0.13,0,1);if(Math.abs(f.x-at(this.kx))>60||Math.abs(f.y-y)>30){f.x=at(this.kx);f.y=y;}f.go([[at(this.kx),y,0],[at(go),y+2,0.04]],null,520);return;}
  if(rt.talkT>0||this.tl)return;this.act+=dt;if(this.act<(t.demo?0.6:0.4))return;this.act=0;const v=t.demo?300:560;let bad=false;
  if(rt.auto&&rt.err&&!t.demo&&t.bot!==this.st&&!t.missed){t.bot=this.st;bad=Math.random()<rt.err;}
  if(this.st==='pick'){if(this.opts.some(o=>o.t<0.35&&!o.off))return;const o=bad?pick(this.opts.filter(o=>!o.ok&&!o.off)):this.opts.find(o=>o.ok),b=this.tiles[o.i],p=this.gap();f.go([[b.x+70,b.y+b.h/2,0.16],[p.x,p.y+S.holdY()+6,0.2]],null,v);}
  else if(this.st==='strip'){const i=bad?this.ans.findIndex(o=>!o.ok&&!o.off):this.ans.findIndex(o=>o.ok),b=this.cells[i];f.go([[b.x+b.w/2,b.y+b.h/2+8,0.1]],null,v);}
  else if(this.st==='reply'){const i=bad?this.reps.findIndex(o=>!o.ok&&!o.off):this.reps.findIndex(o=>o.ok),b=this.rows[i];f.go([[b.x+b.w-70,b.y+b.h/2+6,0.1]],null,v);}};

 /* ================= the end: the line clears, and she hears the sea ================= */
 g.finish=function(){this.q=null;this.lines=null;this.sp=null;this.st='over';this.ot=0;this.es=0;this.rt.cap=null;this.mood=0;this.wv=0;for(let i=0;i<4;i++)this.gulls.push({x:470+i*46,y:104+(i*37)%44,v:-26-i*5,p:i*1.7});};
 g.end=function(dt){
  const rt=this.rt;this.ot+=dt;this.seaK=clamp(this.seaK+dt/1.6,0,1);this.gulls.forEach(b=>{b.x+=b.v*dt;b.y+=Math.sin(this.ot*1.3+b.p)*dt*7;});
  if(this.wv<=0){this.wv=2.1;this.wave(0.12);}this.wv-=dt;
  const say=(i,m)=>{this.es++;this.mood=m;this.moodT=9;this.run([{v:HIM,s:SAY.end[i],show:1}],()=>{this.ew=i===0?1.2:0.35;});};this.ew=(this.ew||0)-dt;
  if(this.es===0&&this.ot>1)say(0,2);else if(this.es===1&&!this.tl&&this.ew<=0){this.sp=null;say(1,0);Sound.tone(1500,0.16,'sine',0.02,1050,0.3);Sound.tone(1450,0.2,'sine',0.02,980,0.6);}
  else if(this.es===2&&!this.tl&&this.ew<=0){say(2,4);rt.fxHearts(120,this.herY+60);Sound.star(1);}else if(this.es===3&&!this.tl&&this.ew<=-0.6||this.quick&&this.es<4){this.es=4;rt.endRound();}};

 /* ================= drawing ================= */
 /* a picture at its own size with its sides mirrored (the strips beside a phone's notch), moved by off; f draws it */
 g.wide=function(c,src,f){const im=pic(src),v=this.rt.vw;if(!im)return;const put=f||(()=>c.drawImage(im,0,0));for(let k=-1;k<2;k++){if(k<0&&!(v.l>0)||k>0&&!(v.W-v.l>640))continue;c.save();if(k){c.translate(k<0?0:1280,0);c.scale(-1,1);}c.translate(0,this.off);put(im);c.restore();}};
 g.view0=function(c,t){
  const v=this.rt.vw,l=-Math.ceil(v.l)-1,w=Math.ceil(v.W)+3;R(c,l,0,w,Math.ceil(v.H)+1,'#7c5442');
  if(this.seaK<1){this.wide(c,LAKE);/* the lake is still: only a few lights on it */for(let i=0;i<9;i++){const a=(t*0.25+i*0.37)%1,x=(i*97+Math.floor(t*0.25+i*0.37)*53)%600,y=176+(i*31)%84+this.off;c.globalAlpha=Math.sin(a*3.14)*0.8;R(c,x,y,8+i%4*4,1,'#fffbe6');}c.globalAlpha=1;}
  if(this.seaK>0){c.globalAlpha=this.seaK;this.wide(c,SEA,im=>{c.drawImage(im,0,0,640,168,0,0,640,168);const sh=pic(SHIP);if(sh){c.drawImage(sh,Math.round(330-this.ot*5),120+Math.round(Math.sin(t*0.9)));}
    for(let y=168;y<300;y+=6){const k=(y-168)/130,dx=Math.round(Math.sin(t*1.5+y*0.13)*(1+k*7)),dy=Math.round(Math.sin(t*1.1+y*0.05)*k*3);c.drawImage(im,0,y,640,8,dx,y+dy,640,8);if(dx>0)c.drawImage(im,0,y,8,8,0,y+dy,8,8);}});
   for(const b of this.gulls){spr(c,Math.sin(t*7+b.p)>0?'gull0':'gull1',b.x,b.y+this.off);}c.globalAlpha=1;}
  /* Dot, on the other side of the glass */
  if(this.dotK>0){const e=1-(1-this.dotK)*(1-this.dotK),on=!!this.tl&&this.tl.p[this.tl.i]&&this.tl.p[this.tl.i].v===DOT.voice;S.host(c,DOT.sprite,268,Math.min(this.yD+22,272+this.off)+18+(1-e)*150,2,{talk:on,t});}
  this.wide(c,BOOTH);if(this.off>0){const im=pic(BOOTH);if(im)for(let y=this.off,k=1;y>0;y-=26,k++){c.save();c.beginPath();c.rect(l,y-26,w,26);c.clip();c.translate(0,k%2?y:y-26);c.scale(1,k%2?-1:1);c.drawImage(im,0,0,640,26,0,0,640,26);if(v.l>0)c.drawImage(im,0,0,640,26,-640,0,640,26);if(v.W-v.l>640)c.drawImage(im,0,0,640,26,640,0,640,26);c.restore();}}
  /* the bells ring */
  if(this.ringing>0){c.strokeStyle='#fff3c4';c.lineWidth=2;for(const s of [-1,1])for(let i=0;i<3;i++){const x=525+s*(44+i*8),y=88+this.off,a=0.4+0.4*Math.sin(t*40+i);c.globalAlpha=a;c.beginPath();c.moveTo(x,y-6-i*3);c.lineTo(x+s*4,y);c.lineTo(x,y+6+i*3);c.stroke();}c.globalAlpha=1;c.lineWidth=1;}};
 g.her=function(c,t){
  const im=pic(HERP);if(!im)return;let f=this.mood;const p=this.tl&&this.tl.p[this.tl.i],talk=p&&p.v===HER;if(talk)f=Math.floor(t*8)%2?3:2;else if(!f&&t%4.1>3.95)f=1;const y=this.herY+Math.round(Math.sin(t*1.5)*0.6),h=Math.min(264,this.yD-y+4);
  /* the cord, from her hand to the telephone */
  const A=[118,y+168],B=[474,212+this.off],sag=Math.min(this.yD-6,Math.max(A[1],B[1])+40);
  for(const [w,col] of [[5,INK],[3,'#7a4a2a'],[1,'#c98a52']]){c.fillStyle=col;let k=0;for(let i=0;i<=130;i++){const q=i/130,x=(1-q)*(1-q)*A[0]+2*q*(1-q)*260+q*q*B[0],yy=(1-q)*(1-q)*A[1]+2*q*(1-q)*(sag+34)+q*q*B[1];if(w>1||(k++%3))c.fillRect(Math.round(x-w/2),Math.round(yy-w/2+(i%2?1:-1)),w+1,w);}}
  c.drawImage(im,f*240,0,240,h,-24,y,240,h);
  /* what comes out of the receiver */
  if(p&&p.v===HIM){c.fillStyle='#fffbe6';for(let i=0;i<3;i++){const a=(t*1.6+i/3)%1;c.globalAlpha=(1-a)*0.9;const x=62-a*26,s=6+a*12;for(let k=-3;k<4;k++)c.fillRect(Math.round(x+Math.abs(k)*0.8),Math.round(y+114+k*s/3),2,2);}c.globalAlpha=1;}};
 g.desk=function(c){const v=this.rt.vw,wd=pic(DESK),ty=this.yD,l=-v.l,w=Math.ceil(v.W)+2;R(c,l,ty,w,Math.ceil(v.H)-ty+4,'#8a4d22');if(wd){const H=Math.min(130,Math.ceil(v.H-ty)+1),X=[0];if(v.l>0)X.push(-640);if(v.W-v.l>640)X.push(640);X.forEach(x=>{c.drawImage(wd,0,389,640,H,x,ty,640,H);if(v.H-ty>H)c.drawImage(wd,0,389,640,Math.ceil(v.H-ty-H)+1,x,ty+H,640,Math.ceil(v.H-ty-H)+1);});}
  c.fillStyle='rgba(26,12,5,.35)';c.fillRect(l,ty-3,w,3);R(c,l,ty-1,w,1.5,INK);R(c,l,ty+0.5,w,2,'#f8cf8a');};
 const fuzz=(c,x,y,w,h,t,a)=>{/* the crackle, as a patch of jumping pixels */let s=Math.floor(t*14)*7919+Math.round(x)*31+Math.round(y);const cols=a?['#b8a789','#d9c7a4','#8f8375','#f4ecd8','#cbb894','#a8977a']:['#2e1a10','#6b5a45','#b8a789','#f4ecd8','#2e1a10','#8f8375'];x=Math.round(x);y=Math.round(y);R(c,x,y,w,h,a?'#e8dcc4':'#4a3a30');for(let j=0;j<h;j+=3)for(let i=0;i<w;i+=3){s=(s*1103515245+12345)&0x7fffffff;if((s>>8)%100<(a||78))R(c,x+i,y+j,Math.min(3,w-i),Math.min(3,h-j),cols[(s>>16)%6]);}};
 g.bubble=function(c,t){
  this.bb=null;this.gb=null;const rt=this.rt,V=rt.vw;if(rt.state!=='play')return;const x=196,W0=256,z=16,lh=21;let y=this.bubY;
  const st=this.st,keep=st==='reply'||st==='say'||st==='mine'||st==='turnpage'||(this.keep==='reply'||this.keep==='say');
  /* his words come out of the telephone, with a jagged tail; hers point at her */
  const box=(h,her,fill)=>{panel(c,x,y,W0,h,fill||'#ffffff');if(her)for(let i=0;i<7;i++){R(c,x-i-0.5,y+13+i,1.5,14-2*i,INK);if(i<6)R(c,x-i+1,y+14.5+i,1.5,11-2*i,fill||'#fff');}
   else{const X=x+W0,Y=y+16;for(const [a,b,w,k] of [[0,0,9,13],[8,3,7,7],[13,6,6,10],[18,11,6,5]])R(c,X-2+a,Y+b-1.5,w+1.5,k+3,INK);for(const [a,b,w,k] of [[0,0,8,13],[7,4,7,5],[13,7,5,8],[18,12,4,3]])R(c,X-3+a,Y+b,w+1,k,fill||'#fff');}};
  if(this.sp){/* a short line, just as it is */const o=this.sp,dot=o.v===DOT.voice,her=o.v===HER;rt.bubbles[o.s?'text':'listen']=(rt.bubbles[o.s?'text':'listen']|0)+1;
   const ls=[];let l='';o.s.split(' ').forEach(w=>{const n=l?l+' '+w:w;if(textW(c,n,z)>W0-46&&l){ls.push(l);l=w;}else l=n;});if(l)ls.push(l);const h=Math.max(38,ls.length*lh+16);if(dot){const w=Math.max(...ls.map(s=>textW(c,s,z)))+24,X=322;y=Math.max(y,this.yD-150);panel(c,X,y,w,h,'#fff8d6');for(let i=0;i<7;i++){R(c,X-i-0.5,y+16+i,1.5,14-2*i,INK);if(i<6)R(c,X-i+1,y+17.5+i,1.5,11-2*i,'#fff8d6');}ls.forEach((s,i)=>text(c,s,X+12,y+h/2-1+(i-(ls.length-1)/2)*lh,z,INK));return;}
   box(h,her,her?'#e4f0ff':'#fff');this.bb={x,y,w:W0,h};P.speaker(c,x+12,y+h/2-6,rt.speaking>0,t,her?'#3a6cb4':null);if(!o.s)for(let i=0;i<22;i++){const a=rt.speaking>0?3+Math.abs(Math.sin(t*9+i*1.3)*Math.cos(t*5+i*0.7))*15:3;R(c,x+34+i*9,Math.round(y+h/2-1-a/2),5,Math.round(a),i%2?'#2f8f73':'#46b07f');}
   ls.forEach((s,i)=>text(c,s,x+32,y+h/2-1+(i-(ls.length-1)/2)*lh,z,INK));return;}
  if(!this.lines||this.li<0||keep)return;
  const L0=this.lines[this.li],q=this.q,wr=this.help||rt.written(),lit=this.help&&(L0.k==='g'?(this.lit||rt.turn.hint)&&q.k:L0.k==='m'?q.mk:this.fact&&q.fk);rt.bubbles[wr?'text':'listen']=(rt.bubbles[wr?'text':'listen']|0)+1;
  const done=this.put&&this.put.done,bad=this.put&&this.put.bad,sp=textW(c,' ',z)+1,rows=[];let row=null,at=0;const li=lit?L0.s.indexOf(lit):-1;
  L0.tok.forEach(o=>{let w=o.gap&&!done?(bad?textW(c,this.put.o.w,z)+6:58):textW(c,o.w,z);if(!wr&&!o.gap)w=Math.max(12,Math.round(w*0.8));if(!row||row.w+sp+w>W0-44){row={a:[],w:-sp};rows.push(row);}row.a.push({o,w,hit:li>=0&&at<li+lit.length&&at+o.w.length>li});row.w+=sp+w;at+=o.w.length+1;});
  const h=rows.length*lh+18;box(h,false);this.bb={x,y,w:W0,h};P.speaker(c,x+12,y+13,rt.speaking>0,t);
  rows.forEach((r,j)=>{let X=x+32;const Y=y+8+lh*(j+0.5);r.a.forEach((k,i)=>{const o=k.o;if(k.hit&&wr)R(c,X-2,Y-9.5,k.w+4+(r.a[i+1]&&r.a[i+1].hit?sp:0),19,'#ffe07a');
    if(o.gap&&!done){this.gb={x:X,y:Y-10,w:k.w,h:20};if(bad){R(c,X-1,Y-10,k.w+2,20,'#ffd0c4');text(c,this.put.o.w,X+3,Y,z,'#b0282e');R(c,X,Y,k.w,2,'#b0282e');}else if(o.heard||st!=='listen'){R(c,X-2,Y-11,k.w+4,22,INK);fuzz(c,X,Y-9,k.w,18,t);if(this.st==='pick'){c.globalAlpha=0.5+0.5*Math.sin(t*6);c.strokeStyle=GOLD;c.lineWidth=2;c.strokeRect(X-3,Y-12,k.w+6,24);c.lineWidth=1;c.globalAlpha=1;}}}
    else if(!o.heard&&st==='listen'){R(c,X,Y+5,k.w,2,'#e2d6c0');}
    else if(!wr&&!(o.gap&&done)){if(o.c)R(c,X,Y-3,k.w,6,'#7cc4a6');else fuzz(c,X,Y-5,k.w,10,t,60);}
    else if(!o.c)fuzz(c,X,Y-8,k.w,16,t,70);
    else{if(o.gap)R(c,X-2,Y-9.5,k.w+4,19,'#c9f0d8');text(c,o.w,X,Y,z,o.gap?'#1c6b4c':INK);}
    X+=k.w+sp;});});
  /* ask him again: two for free */
  const a=this.againBox();if(a&&!this.hold){const free=this.again>0;panel(c,a.x,a.y,a.w,a.h,free?'#fff4dc':'#e6dcc8');text(c,'Say that again?',a.x+a.w/2-16,a.y+a.h/2-1,15,free?INK:'#8f8375','center');for(let i=0;i<2;i++){const X=a.x+a.w-40+i*15,Y=a.y+a.h/2-1;TM.disc(c,X,Y,6,INK);TM.disc(c,X,Y,4.5,i<this.again?'#46b07f':'#cbb894');}}};
 /* the line box: the light, the ring over it */
 g.tuner=function(c,t){
  const b=this.box;c.globalAlpha=0.3;step(c,b.x+3,b.y+6,b.w,b.h,'#1a0c05');c.globalAlpha=1;spr(c,'box',b.x,b.y);const x0=b.x+GX,y0=b.y+22,h=16,wide=[0,0.13,0.11,0.09][this.level]*GW,gx=x0+clamp(this.gx,0.02,0.98)*GW;
  c.save();c.beginPath();c.rect(x0,y0-1,GW,h+1);c.clip();for(const [k,col,a] of [[1.35,'#1f6a4c',0.7],[1,'#2f9e68',0.8],[0.62,'#7fe0b0',0.9],[0.25,'#f0fff4',1]]){c.globalAlpha=a;R(c,Math.round(gx-wide*k),y0-1,Math.round(wide*2*k),h+1,col);}c.globalAlpha=1;
  for(let i=0;i<26;i++){const x=x0+((i*61+Math.floor(t*17)*37)%GW);if(Math.abs(x-gx)>wide)R(c,x,y0+(i*7+Math.floor(t*17)*3)%h,2,1+(i%2),'#5d7a76');}c.restore();
  const kx=x0+this.kx*GW,on=this.mis<0.45;if(on){c.globalAlpha=0.16+0.08*Math.sin(t*8);step(c,kx-27,b.y+7,54,56,'#c9ffe0');c.globalAlpha=1;}c.globalAlpha=0.4;R(c,kx+22,b.y+17,4,44,'#1a0c05');R(c,kx-19,b.y+60,41,4,'#1a0c05');c.globalAlpha=1;spr(c,'ring',kx-22,b.y+12);
  if(!this.touched||this.mis>0.6&&!this.hold){const s=Math.round(Math.sin(t*7)*2),d=this.gx>this.kx?1:-1;for(let i=0;i<7;i++)R(c,kx+d*(29+s+i*1.5)-(d<0?2:0),b.y+36-7+i,2,14-2*i,'#fff3a0');}};
 g.coins=function(c,t){
  /* the tube beside the telephone: the time that is left */
  const y=96+this.off,left=S.left(this.rt),n=left==null?12:Math.ceil(left*12),low=left!=null&&left<0.3;c.fillStyle='rgba(20,32,31,.55)';c.fillRect(585,y+14,22,106);for(let i=0;i<n;i++)spr(c,'coin',588,y+111-i*8.6);c.fillStyle='rgba(255,255,255,.35)';c.fillRect(587,y+16,2,102);spr(c,'tube',582,y);
  if(low&&t%0.5<0.25){c.strokeStyle='#ff6a50';c.lineWidth=2;c.strokeRect(580,y-2,32,140);c.lineWidth=1;}
  /* the dish with the spare ones */
  const d=this.dish,w=low&&this.spare>0?Math.round(Math.abs(Math.sin(t*7))*-5):0;c.globalAlpha=0.25;step(c,d.x-2,d.y+30,62,16,'#1a0c05');c.globalAlpha=1;spr(c,'dish',d.x-5,d.y+22);const held=this.hold&&this.hold.m==='coin'?1:0;for(let i=0;i<this.spare-held;i++)spr(c,'face',d.x+[14,2,26][i],d.y+[4,9,10][i]+w);
  if(held)spr(c,'face',this.hold.x-12,this.hold.y-S.holdY()-12);
  const f=this.coinFly;if(f){const m=this.mouth(),k=clamp(f.t,0,1);if(f.t>0)spr(c,'face',f.x0+(m.x-f.x0)*k-12,f.y0+(m.y-f.y0)*k-Math.sin(k*3.14)*46-12);}};
 g.book=function(c,b){const im=pic(KITP);if(!im)return;c.globalAlpha=0.3;step(c,b.x+4,b.y+6,b.w,b.h,'#1a0c05');c.globalAlpha=1;c.drawImage(im,0,70,400,b.h-14,b.x,b.y,400,b.h-14);c.drawImage(im,0,256,400,14,b.x,b.y+b.h-14,400,14);};
 g.slip=function(c,o,x,y,k,t){/* a word on a slip of paper */const w=134*k,h=this.th*k,X=x-w/2,Y=y-h/2;panel(c,X,Y,w,h,'#fffaf0',{foot:'#d9c7a4'});R(c,X+w/2-13,Y-3,26,8,'rgba(240,200,110,.85)');text(c,o.w,x,y+1,Math.round(20*k),INK,'center');};
 g.draw=function(c,t){
  const rt=this.rt,st=this.st;this.view0(c,t);this.her(c,t);this.bubble(c,t);this.desk(c);
  const k0=this.keep||st;
  this.coins(c,t);
  const phase=this.phase(k0);
  if(phase==='tune')this.tuner(c,t);
  if(phase==='tiles'&&this.opts)this.opts.forEach((o,i)=>{const b=this.tiles[i],held=this.hold&&this.hold.o===o,e=clamp(o.t/0.26,0,1);if(held||this.put&&this.put.o===o)return;if(o.off){return;}this.slip(c,o,b.x+67+(o.ax||0),b.y+this.th/2+(1-e)*(1-e)*90+(o.ay||0),1,t);});
  if(phase==='strip'&&this.ans){this.book(c,this.nb);this.ans.forEach((o,i)=>{const b=this.cells[i],dx=o.bad>0.7?Math.sin(t*50)*3:0;if(o.off&&!(o.bad>0)){c.globalAlpha=0.28;}
    const on=o.on,x=b.x+dx;panel(c,x,b.y,b.w,b.h,o.bad>0?'#ffd9cf':on?'#c9f0d8':'#ffffff',{foot:'#dccfae',line:on?'#1c6b4c':INK});
    if(this.q.d){R(c,x+1.5,b.y+2,b.w-3,15,'#cf4436');R(c,x+1.5,b.y+2,b.w-3,2,'#f08a70');for(const k of [20,b.w-24]){R(c,x+k,b.y-3,4,9,INK);R(c,x+k+1,b.y-2,2,7,'#e8eef4');}const s=TM.DAY[o.a];let z=18;while(z>14&&textW(c,s,z)>b.w-8)z--;text(c,s,x+b.w/2,b.y+15+(b.h-17)/2,z,'#1f3656','center');}
    else{const r=Math.min(26,(b.h-27)/2);TM.face(c,x+b.w/2,b.y+r+4,r,o.a[0],o.a[1],{nums:false});text(c,TM.short(o.a[0],o.a[1]),x+b.w/2,b.y+b.h-13,17,'#1f3656','center');}c.globalAlpha=1;});}
  if(phase==='page'&&this.reps){const p=this.pg;this.book(c,p);let z=16;while(z>14&&textW(c,this.q.p,z)>348)z--;text(c,this.q.p,p.x+36,p.y+18,z,'#7a2f3a');
   if(st==='say'){const b=this.sayBox(),hot=this.hot;panel(c,b.mic.x,b.mic.y,b.mic.w,b.mic.h,hot?'#ffd9cf':'#2f8f73',{foot:hot?'#d98a76':'#1c5c49',lip:'#8fdcc0'});spr(c,'mic',b.mic.x+16,b.mic.y+7);const s=this.api?(this.heard?'"'+this.heard.slice(0,26)+'"':hot?'Listening...':'One moment...'):'Say it to him';text(c,s,b.mic.x+b.mic.w/2+14,b.mic.y+b.mic.h/2-1,18,hot?INK:'#fff','center');panel(c,b.pick.x,b.pick.y,b.pick.w,b.pick.h,'#fff4dc');text(c,'Pick a line',b.pick.x+b.pick.w/2,b.pick.y+b.pick.h/2-1,16,INK,'center');}
   else this.reps.forEach((o,i)=>{const b=this.rows[i];if(o.off&&!o.why)c.globalAlpha=0.3;panel(c,b.x,b.y,b.w,b.h,o.on?'#c9f0d8':o.why?'#ffe4dc':'#ffffff',{foot:o.on?'#8fcdaa':'#dccfae',line:o.on?'#1c6b4c':INK});const X=b.x+14,Y=b.y+b.h/2-1;if(o.why){const k=o.s.indexOf(o.bad),a=textW(c,o.s.slice(0,k),16);R(c,X+a-2,Y-10,textW(c,o.bad,16)+4,20,'#ffb3a2');}text(c,o.s,X,Y,16,o.why?'#8f3a30':INK);if(o.on)P.tick(c,b.x+b.w-26,Y-6,2,'#2f9e68');c.globalAlpha=1;});}
  /* the word on its way to the hole */
  const h=this.hold;if(h&&h.m==='tile'){const p=this.gap();c.globalAlpha=0.6;c.strokeStyle='#fff3a0';c.lineWidth=2;c.setLineDash([4,5]);c.beginPath();c.moveTo(h.o.hx,h.o.hy-this.th/2);c.lineTo(p.x,p.y+12);c.stroke();c.setLineDash([]);c.lineWidth=1;c.globalAlpha=1;this.slip(c,h.o,h.o.hx,h.o.hy,1,t);}
  if(st==='fill'){const p=this.put,k=clamp(p.t,0,1),q=this.gap();this.slip(c,p.o,p.x0+(q.x-p.x0)*k,p.y0+(q.y-p.y0)*k,1-0.45*k,t);}
  this.fin.draw(c);};
 /* what lies on the desk now */
 g.phase=function(s){const st=this.st;if(st==='over'||!this.q)return this.st==='over'?'':'tune';if(st==='ring'||st==='dot'||s==='listen')return 'tune';if(s==='pick'||s==='fill'||s==='full')return this.last='tiles';if(s==='strip')return this.last='strip';if(s==='turnpage')return 'strip';if(s==='reply'||s==='say'||s==='mine')return this.last='page';return this.last||'';};
 g.countPic=(c,x,y)=>{R(c,x,y+4,19,7,INK);R(c,x,y+8,6,6,INK);R(c,x+13,y+8,6,6,INK);R(c,x+1,y+5,17,4,'#dba23a');R(c,x+1,y+5,17,1,'#fff0b4');R(c,x+1,y+9,4,4,'#a86c24');R(c,x+14,y+9,4,4,'#a86c24');R(c,x+5,y+13,9,7,INK);R(c,x+6,y+13,7,6,'#c99130');R(c,x+8,y+15,3,2,INK);};

 /* every line they can say, for the voice builder */
 g.allLines=function(){const o=[],n=(v,s)=>{if(s)o.push([v,s]);};CALLS.forEach(q=>{n(HIM,q.f);n(HIM,q.a);n(HIM,q.b);n(HIM,full(q));n(HIM,q.mid);n(HIM,q.q);n(HER,q.r);});MIDS.concat(SAY.ok,SAY.end,[SAY.hi,SAY.no,SAY.what]).forEach(s=>n(HIM,s));n(HER,SAY.again);[SAY.dot,SAY.coin,SAY.gone].forEach(s=>n(DOT.voice,s));
  const seen={};return o.filter(x=>{const k=x.join('|');return seen[k]?false:(seen[k]=true);});};
 return g;
});
})();
