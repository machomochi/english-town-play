/* EnglishTown mini-game: The Weather Board (July, the ferry pier, with Captain Joe). He has written "Soon" on his board for a hundred
   years; she writes something true. She looks up and reads the day: the flag pulls or hangs, waves, wet planks, the thermometer, the
   umbrellas and fans of the people who wait. Then she chalks two facts in one sentence ("It's warm, but there is a lot of wind.").
     - Everybody on the pier believes the board. If it says rain and it isn't, they stand in the sun under umbrellas.
     - While the chalk is still fresh the sky changes, and half of the board is a lie: she wipes that half and writes it new.
     - Then a passenger with a reason asks ("These are new shoes. Is the pier wet?"). She tries to say the answer first (a picture shows
       what), and only then the three slates turn over. Speech is never graded.
   The clock is a chalk cloud that slides to a chalk sun along the top of the board: the rain that always comes at three.
   Levels: 1 written; 2 the question is only a voice in the second half; 3 only a voice, and the weather word is spelled in chalk letters.
   A heart goes once a question, for what is not true or not English. A true board every time is why the rainbow comes at the end.
   Pictures: july-weatherboard-*.png (tools/draft/july/weatherboard.py) on july-pier.png and its four skies.
   Needs minigames.js, parts.js and stage.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,INK,GOLD,TEAL}=P;
const A='assets/world/',J=A+'july-',C='assets/characters/',BITS=J+'weatherboard-bits.png',HER='nar',JOE='joe';

/* ---------------- the weather ----------------
   st: sky, wind 0 to 2, warm 0 or 1, wet 0 or 1. A fact says if it is true: true, false, or null when a person could argue */
const ST={sunwind:{sky:'sun',wind:2,warm:1,wet:0},sun:{sky:'sun',wind:0,warm:1,wet:0},rain:{sky:'rain',wind:0,warm:0,wet:1},storm:{sky:'rain',wind:2,warm:0,wet:1},
 cloud:{sky:'cloud',wind:0,warm:0,wet:0},cloudwarm:{sky:'cloud',wind:0,warm:1,wet:0},after:{sky:'sun',wind:0,warm:1,wet:1},wind:{sky:'wind',wind:2,warm:0,wet:0},afterwind:{sky:'sun',wind:2,warm:1,wet:1}};
const FA={
 raining:{s:"It's raining,",w:'raining',no:["It raining,","It's rain,"],joe:"It isn't raining, miss. Look up!",t:s=>s.sky==='rain'},
 sunny:{s:"It's sunny,",w:'sunny',no:["It sunny,","It's sun,"],joe:"It isn't sunny, miss. Look up!",t:s=>s.sky==='sun'?true:s.sky==='wind'?null:false},
 warm:{s:"It's warm,",w:'warm',no:["It warm,","It has warm,"],joe:"It isn't warm, miss. Look at the red line!",t:s=>!!s.warm},
 cool:{s:"It's cool,",w:'cool',no:["It cool,","It has cool,"],joe:"It isn't cool, miss. Look at the red line!",t:s=>!s.warm},
 dry:{s:"It's dry,",w:'dry',no:["It dry,","It's a dry,"],joe:"It isn't dry, miss. Look at the pier!",t:s=>!s.wet}};
const FB={
 lotwind:{s:'there is a lot of wind.',no:['have a lot of wind.','there are a lot of wind.'],joe:"There isn't a lot of wind, miss. Look at the flag!",t:s=>s.wind===2},
 nowind:{s:'there is no wind.',no:['no have wind.','there are no wind.'],joe:'There is a lot of wind, miss. Look at the flag!',t:s=>s.wind===0},
 waves:{s:'there are big waves.',no:['there is big waves.','have big waves.'],joe:"There aren't any big waves, miss. Look at the sea!",t:s=>s.wind===2},
 clouds:{s:'there are many clouds.',no:['there is many clouds.','have many clouds.'],joe:"There aren't many clouds, miss. Look up!",t:s=>s.sky==='cloud'?true:s.sky==='sun'?false:null},
 wet:{s:'the pier is wet.',no:['the pier wet.','pier is wet.'],joe:"The pier isn't wet, miss. Look down!",t:s=>!!s.wet},
 dry:{s:'the pier is dry.',no:['the pier dry.','pier is dry.'],joe:"The pier isn't dry, miss. Look down!",t:s=>!s.wet}};
/* the days: from one sky [state, first fact, and/but, second fact] to the next one, where exactly one half is no longer true.
   w: the word it is for; q: what a passenger asks under the last sky */
const DAY=[
 {w:'windy',from:['sunwind','warm','but','lotwind'],to:['sun','warm','and','nowind'],q:'hat'},
 {w:'dry',from:['sun','sunny','and','nowind'],to:['rain','raining','but','nowind'],q:'again'},
 {w:'wet',from:['rain','raining','and','wet'],to:['after','sunny','but','wet'],q:'still'},
 {w:'storm',from:['storm','raining','and','waves'],to:['afterwind','sunny','but','waves'],q:'boat'},
 {w:'warm',from:['cloud','cool','and','clouds'],to:['cloudwarm','warm','but','clouds'],q:'photo'},
 {w:'now',from:['after','warm','but','wet'],to:['sun','warm','and','dry'],q:'shoes'},
 {w:'soon',from:['wind','dry','but','lotwind'],to:['storm','raining','and','lotwind'],q:'ferry'},
 {w:'cool',from:['cloudwarm','warm','but','clouds'],to:['cloud','cool','and','clouds'],q:'warm'},
 {w:'sunny',from:['sunwind','sunny','but','waves'],to:['storm','raining','and','waves'],q:'boat'},
 {w:'later',from:['cloud','dry','but','clouds'],to:['rain','raining','and','clouds'],q:'again',skip:1}].filter(d=>!d.skip);
/* what they ask: who, the line, and by the sky [right answer, a slip, one that is not true]; g: the picture of the answer */
const Q={
 hat:{who:'conch',s:'I have a big hat. Is there a lot of wind?',g:s=>['flag',s.wind===2],a:s=>s.wind===2?["Yes, there is. Hold your hat!","Yes, it has. Hold your hat!","No, there isn't. Your hat is okay."]:["No, there isn't. Your hat is okay.","No, there not. Your hat is okay.","Yes, there is. Hold your hat!"]},
 again:{who:'guest2',s:'Oh no. Is it raining again?',g:()=>['rain',true],a:()=>["Yes, it's raining again.","Yes, it raining again.","No, it's dry now."]},
 still:{who:'guest6',up:1,s:"I can't see the sky. Is it still raining?",g:()=>['rain',false],a:()=>["No, it isn't. It's sunny now.","No, it not. It sunny now.","Yes, it's raining again."]},
 boat:{who:'guest4',s:'I have a small boat. Are there big waves?',g:s=>['wave',s.wind===2],a:s=>s.wind===2?['Yes, there are. Go later.','Yes, there is. Go later.',"No, there aren't. You can go."]:["No, there aren't. You can go.","No, there isn't. You can go.",'Yes, there are. Go later.']},
 photo:{who:'guest5',s:'I want a photo of the sky. Are there many clouds?',g:s=>['cloud',s.sky==='cloud'],a:()=>['Yes, there are. Try later.','Yes, they have. Try later.',"No, there aren't. It's sunny!"]},
 shoes:{who:'guest3',s:'These are new shoes. Is the pier wet?',g:s=>['drop',!!s.wet],a:s=>s.wet?['Yes, it is. Walk slowly.','Yes, it wet. Walk slowly.',"No, it isn't. It's dry now."]:["No, it isn't. It's dry now.","No, it not. It dry now.",'Yes, it is. Walk slowly.']},
 ferry:{who:'guest1',s:'Is the ferry coming today?',g:()=>['ship','?'],a:()=>['Maybe. The board says soon.','Maybe. The board say soon.','Yes. The ferry is here!']},
 warm:{who:'pearl',s:"I'm always cold, dear. Is it warm today?",g:s=>['sun',!!s.warm],a:s=>s.warm?["Yes, it is. It's very warm.","Yes, it warm very much.","No, it isn't. It's cool."]:["No, it isn't. It's cool.","No, it not warm. It cool.","Yes, it is. It's very warm."]}};
const THANKS={conch:'Thank you, dear!',guest2:'Thank you, miss.',guest6:'Oh! Thank you.',guest4:'Good. Thank you!',guest5:'Cool. Thanks!',guest3:'Thank you, darling.',guest1:'Many thanks, miss.',pearl:'Thank you, dear.'};
const SAY={hi:'Look up, miss. What do you see?',next:'A new sky! Look around.',two:'Good. And what is also true?',change:"Look! It's changing!",wipe:'One half is wrong now. Wipe it!',fix:'Now write the new half.',still:'No, miss. That is still true.',
 slip:'Hmm. That sounds wrong to me.',good:['Now that is a true board.','Yes! That is the sky.','Good. They can read that.'],sorry:'Sorry? Say it again.',not:'Look again, miss. Is that true?',late:'Too slow, miss. The sky was faster!',end:'A true board! The first in a hundred years.'};
const CREW=['guest1','guest2','guest3','guest4','guest5','guest6','pearl','conch','tang','lane','mod','song'];
const UMB={conch:3,guest2:2,guest6:1,guest4:3,guest5:1,guest3:0,guest1:0,pearl:1,tang:3,lane:2,mod:0,song:1},BAG={guest1:1,guest2:0,guest3:0,guest6:0,pearl:1,conch:1,tang:1,song:1,lane:0};
let micOff='';

/* ---------------- chalk ---------------- */
const dust=(()=>{let k=1;return ()=>{k=(k*16807)%2147483647;return k/2147483647;};})();
const chalks={};let chalkN=0;
/* letters like real chalk: dry strokes with the board showing through, a little thicker where the hand presses */
function chalk(c,s,x,y,z,col,part,S0){const k=s+'|'+z+'|'+col+'|'+S0;let v=chalks[k];
 if(!v){if(chalkN>140){for(const q in chalks)delete chalks[q];chalkN=0;}const w=textW(c,s,z)+8,h=Math.ceil(z*1.6),cv=document.createElement('canvas');cv.width=Math.ceil(w*S0);cv.height=Math.ceil(h*S0);const q=cv.getContext('2d');q.setTransform(S0,0,0,S0,0,0);
  let px=3;q.font='700 '+z+'px "Andika","Segoe UI",system-ui,sans-serif';q.textBaseline='middle';q.fillStyle=col;for(let i=0;i<s.length;i++){const adv=q.measureText(s.slice(0,i+1)).width,dy=((i*7+s.length*3)%5-2)*0.28;q.globalAlpha=0.94;q.fillText(s[i],px,h/2+dy);px=3+adv;}
  q.globalAlpha=1;q.globalCompositeOperation='destination-out';const n=Math.round(w*h*0.2);for(let i=0;i<n;i++){const a=dust()*w,b=dust()*h,m=0.5+dust()*0.7;q.globalAlpha=0.35+dust()*0.6;q.fillRect(a,b,m*1.7,m*0.8);}
  q.globalAlpha=0.5;for(let i=0;i<w*0.5;i++){const a=dust()*w,b=dust()*h;for(let j=0;j<5;j++)q.fillRect(a+j*0.9,b-j*0.9,0.7,0.7);}v=chalks[k]={cv,w,h};chalkN++;}
 const p=part==null?1:Math.max(0,Math.min(1,part));if(p<=0)return v.w;const sw=Math.max(1,Math.floor(v.cv.width*p));c.drawImage(v.cv,0,0,sw,v.cv.height,x-3,y-v.h/2,sw/S0,v.h);return v.w;}
const wrap=(c,s,z,w)=>{const o=[];let l='';for(const p of s.split(' ')){const n=l?l+' '+p:p;if(textW(c,n,z)>w&&l){o.push(l);l=p;}else l=n;}if(l)o.push(l);return o;};
/* what a passenger says, in one or two rows */
const rows=(c,s,w)=>{if(textW(c,s,14)<=w)return [{s}];const i=s.indexOf('. ');if(i>0&&i<s.length-2)return [{s:s.slice(0,i+1)},{s:s.slice(i+2)}];return wrap(c,s,14,w).map(q=>({s:q}));};

MiniGames.titles.weatherboard='The Weather Board';
MiniGames.register('weatherboard',function(){
 const g={view:{minH:288},cfg:{warm:0,rush:4},rulebook:true,controls:'tap',clock:[0,64,54,52],minWords:3,maxWords:6,title:'THE WEATHER BOARD',capX:372,outro:true,voice:JOE,
  card:{host:'Captain Joe',who:'si-joe',face:C+'face-si-joe.png',goal:'Look at the sky. Write two true things.'}};
 g.makeWords=function(list,ctx,opts){const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1)),want=new Set((list||[]).map(x=>String(x&&x.id||x))),n=lv>2?5:4;
  const easy=DAY.filter(d=>/windy|dry|wet/.test(d.w)),first=pick(easy),rest=shuffle(DAY.filter(d=>d!==first)).sort((a,b)=>(want.has(b.w)?1:0)-(want.has(a.w)?1:0)+(Math.random()-0.5)*1.2),plan=[first],asks=new Set([first.q]);
  for(const d of rest)if(plan.length<n&&!asks.has(d.q)){plan.push(d);asks.add(d.q);}this.plan0=plan;
  return plan.map(d=>{const w=Object.assign({},S.word(d.w)||{id:d.w,t:d.w});w.isNew=true;if(w.pic!==true)w.draw=S.hearIcon;return w;});};
 g.init=function(rt){this.rt=rt;this.fin=new S.Finger(this);const d=rt.dir,wd=i=>rt.words[i%rt.words.length],demo=d.q.some(x=>x.demo),n=rt.words.length;
  d.q=(demo?[{word:wd(0),phase:'show',text:true,demo:true}]:[]).concat(rt.words.map((w,i)=>({word:w,phase:i===n-1?'finale':'rush',special:i===n-1})));d.finale=true;
  S.preload([J+'pier.png',J+'weatherboard-sea.png',J+'weatherboard-wet.png',BITS].concat(['sun','cloud','rain','wind'].map(k=>J+'sky-'+k+'.png'),S.hostPics('si-joe'),S.hostPics('si-her')));
  this.skies={};['sun','cloud','rain','wind'].forEach(k=>{this.skies[k]={rt};});this.pier={rt};
  this.st=this.st0=ST.sun;this.skyT=1;this.wind=0;this.warm=1;this.wet=0;this.rain=0;this.lie=null;this.lieT=0;
  this.ph='gap';this.w=0.5;this.then=()=>this.turnOn();this.slot=null;this.a=this.b=null;this.join='';this.cards=null;this.talk=null;this.typed=null;this.sponge=null;this.bits=[];this.drops=[];this.nod=0;this.act=0;this.boards=0;this.rainbow=0;this.gone=0;
  this.ppl=[];const first=this.plan0[0]&&Q[this.plan0[0].q].who;shuffle(CREW.filter(x=>x!==first)).slice(0,3).forEach((id,i)=>this.ppl.push({id,at:i,x:0,hop:0,sh:Math.random()*9}));this.onView(rt.vw);this.ppl.forEach(p=>{p.x=this.spot(p.at);});};
 g.begin=function(){this.ph='gap';this.w=0.35;this.then=()=>this.turnOn();};

 /* ---------- where things are ---------- */
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),big=this.big=fl>430;this.sy=S.shift(this.rt,40);this.k=big?3:2;this.ch=big?56:46;this.cy=fl-this.ch-(big?14:6);this.feet=this.cy-(big?14:5);
  this.bx=70;this.by=90-this.sy;this.box=[0,1,2].map(i=>({x:6+i*212,y:this.cy,w:204,h:this.ch}));this.z=22;this.joeX=big?348:350;this.press=null;if(this.fin)this.fin.stop();if(this.typed)this.keysAt();};
 g.spot=function(i){return (this.big?[450,528,604]:[452,528,598])[i];};
 g.zone=function(k){const n=k==='a'?1:Math.max(1,this.rowsB().length),y=this.by+18;return k==='a'?{x:this.bx+4,y,w:232,h:30}:{x:this.bx+4,y:y+31,w:232,h:n*26+6};};
 g.rowsB=function(){const c=this.rt.c;return wrap(c,(this.join?this.join+' ':'')+(this.b?this.b.s:'...'),this.z,226);};

 /* ---------- one sky ---------- */
 g.wait=function(ph,w,then){this.ph=ph;this.w=w;this.then=then;};
 g.joe=function(s,parts){this.talk={by:JOE,s};this.nod=0.3;S.speak(this.rt,parts||[[JOE,s]]);};
 g.live=function(){const rt=this.rt,t=rt.turn;return /^(pick|wipe|say|ans)$/.test(this.ph)&&!!t&&!t.done&&!(rt.lockT>0)&&!rt.ending;};
 g.sky=function(n){this.st0=this.st;this.st=ST[n];if(this.st0.sky!==this.st.sky)this.skyT=0;if(this.st.sky==='rain'&&this.st0.sky!=='rain')[0,1,2].forEach(i=>Sound.tone(90-i*14,0.5,'sawtooth',0.035,50,i*0.16));else for(let i=0;i<5;i++)Sound.tone(260+i*50,0.3,'sine',0.012,200,i*0.07);};
 g.turnOn=function(){const rt=this.rt,t=rt.nextTurn();if(!t){this.finish();return;}
  const d=this.d=t.demo?DAY[0]:DAY.find(x=>x.w===t.word.id)||this.plan0[0];this.lv=t.demo?1:this.level;this.a=this.b=null;this.join='';this.cards=null;this.typed=null;this.lie=null;this.wrongN=0;this.help=0;this.half=0;this.now=d.from;this.want=null;this.slot='a';
  this.sky(d.from[0]);this.ask=Q[d.q];this.q=null;this.newcomer(this.ask.who);
  const s=this.boards||this.met?SAY.next:SAY.hi;this.met=1;this.wait('look',t.demo?0.9:1.15,()=>{this.joe(s);this.deal('a');});};
 /* the one who will ask walks in and waits in front; the other two stay or change places */
 g.fill=function(){const here=this.ppl.filter(p=>!p.out),nx=(this.rt.dir.q[0]||{}).word,d=nx&&DAY.find(x=>x.w===nx.id),no=d&&Q[d.q].who;for(let i=here.length;i<2;i++){const id=pick(CREW.filter(x=>x!==no&&!this.ppl.some(p=>p.id===x)));this.ppl.push({id,at:i,x:700+i*50,hop:0,sh:Math.random()*9});}};
 g.newcomer=function(id){const old=this.ppl.find(p=>p.id===id);if(old){this.ppl.forEach(p=>{if(p!==old&&p.at<old.at)p.at++;});old.at=0;return;}
  this.ppl.forEach(p=>{p.at++;if(p.at>2){p.out=1;}});this.ppl.push({id,at:0,x:700,hop:0,sh:Math.random()*9});};
 /* three slates to choose from: one is true and right, one is not true, one is not English */
 g.deal=function(k){const F=k==='a'?FA:FB,n=this.now,id=k==='a'?n[1]:n[3],f=F[id],s=this.st;this.slot=k;this.cur=id;this.miss=0;this.want=null;
  const other=k==='a'?n[3]:n[1],lies=Object.keys(F).filter(q=>q!==id&&F[q].t(s)===false&&!(k==='b'&&other&&q===this.lastLie)),lie=pick(lies.length?lies:Object.keys(F).filter(q=>F[q].t(s)===false));this.lastLie=lie;
  this.ph='pick';this.act=0;this.cardT=0;this.join=k==='b'?n[2]:this.join;
  if(k==='a'&&this.lv>2){this.typed={w:f.w,n:1,bad:0};const need=f.w.slice(1).split(''),ex=shuffle('aeiourntdsl'.split('').filter(q=>f.w.indexOf(q)<0)).slice(0,2);this.keys=shuffle(need.concat(ex)).map((q,i)=>({q,i,used:0}));this.keysAt();this.cards=null;return;}
  this.typed=null;this.cards=shuffle([{s:f.s,id,ok:1},{s:F[lie].s,id:lie,lie:1},{s:pick(f.no),id,slip:1}]);};
 g.keysAt=function(){const n=this.keys.length,w=Math.min(70,(628-(n-1)*8)/n),x0=320-(n*w+(n-1)*8)/2;this.keys.forEach((k,i)=>{k.x=x0+i*(w+8);k.y=this.cy;k.w=w;k.h=this.ch;});};
 g.write=function(o,then){const k=this.slot;this[k]={s:o.s,id:o.id,p:0,bad:!!(o.lie||o.slip)};this.after=then;this.ph='write';this.sq=0;this.talk=null;};
 g.choose=function(i){const o=this.cards&&this.cards[i];if(!o||o.off||!this.live())return;const rt=this.rt,t=rt.turn;this.cardOn=i;Sound.pop();
  if(this.ph==='ans'){this.answer(o,i);return;}
  this.write(o,()=>o.ok?this.okHalf():this.wrong(o));if(!o.ok)o.off=1;else if(!t.demo&&!t.missed&&!t.hint)rt.test(t.word.id,true);};
 g.wrong=function(o){const rt=this.rt,b=this.zone(this.slot);rt.markMiss();rt.test(rt.turn.word.id,false);this.miss++;rt.fxWrong(b.x+b.w-18,b.y+34);if(this.miss>1)this.help=1;if(rt.failed){this.over=1;return;}
  /* everybody believes the board */
  if(o.lie){this.lie=o.id;this.lieT=0;}const s=o.lie?(this.slot==='a'?FA:FB)[o.id].joe:SAY.slip;this.wait('believe',o.lie?0.9:0.35,()=>{this.joe(s);this.wait('talk',0.35,()=>{this.lie=null;this.wipeOff(()=>{this.ph='pick';});});});};
 g.wipeOff=function(then){const k=this.slot,z=this.zone(k);this.sponge={x:z.x,z,t:0,k};this.after=then;this.ph='wiping';Sound.tone(300,0.35,'sawtooth',0.012,180);};
 g.okHalf=function(){const rt=this.rt,z=this.zone(this.slot);this.cards=null;this.typed=null;Sound.right(this.half++);this.puff(z.x+z.w/2,z.y+z.h/2,8);
  if(this.changed){this.changed=0;this.readOut(()=>this.passenger());return;}
  /* she says each half as it stands there; Joe asks for the second one only at the start */
  if(this.slot==='a'){if(this.told>1){this.talk=null;S.speak(rt,[[HER,this.a.s]]);}else{this.told=(this.told|0)+1;this.joe(SAY.two,[[HER,this.a.s],[JOE,SAY.two]]);}this.deal('b');return;}
  this.talk=null;this.shine=1;S.speak(rt,[[HER,this.join+' '+this.b.s]]);this.wait('talk',0.25,()=>{if(rt.turn.demo){this.passenger();return;}this.turnSky();});};
 g.readOut=function(then){const b=(this.join+' '+this.b.s);this.talk=null;this.shine=1;S.speak(this.rt,[[HER,this.a.s],[HER,b]]);this.wait('talk',0.35,then);};
 /* the sky is faster than the chalk: one half is a lie now */
 g.turnSky=function(){const d=this.d;this.now=d.to;this.sky(d.to[0]);this.joe(SAY.change);this.bad=d.from[1]!==d.to[1]?'a':'b';this.wait('look',1.2,()=>{this.joe(SAY.wipe);this.ph='wipe';this.act=0;this.miss=0;this.want=null;});};
 g.rub=function(k){const rt=this.rt;if(this.ph!=='wipe'||!this.live())return;const z=this.zone(k);
  if(k!==this.bad){rt.markMiss();this.miss++;rt.fxWrong(z.x+z.w-18,z.y+34);if(rt.failed)return;this.joe(SAY.still);return;}
  this.slot=k;this.wipeOff(()=>{this.changed=1;this.join=this.now[2];this.joe(SAY.fix);this.deal(k);});};

 /* ---------- somebody asks ---------- */
 g.passenger=function(){const q=this.ask;const a=q.a(this.st);this.q=q;this.man=this.ppl.find(p=>p.id===q.who&&!p.out);this.cards=null;this.miss=0;this.want=null;this.goal=q.g(this.st);this.answers=shuffle([{s:a[0],ok:1},{s:a[1],slip:1},{s:a[2],lie:1}]);this.asks();this.ph='say';this.act=0;this.sayT=0;this.flip=0;this.mic=null;this.useMic=this.canHear();};
 g.asks=function(){this.talk={by:'man',s:this.q.s,ask:1};if(this.man)this.man.hop=0.3;S.speak(this.rt,[[this.q.who,this.q.s]],this.rt.dir.slow);};
 g.canHear=function(){const H=window.Hear;if(window.TEST||this.rt.auto||micOff||!H||!H.listen)return false;try{const own=!!(H.builtIn&&H.builtIn()),down=window.Formats&&Formats.mic&&Formats.mic.down?Formats.mic.down():'';return !!(H.can?H.can():H.ok)&&!down&&(own||String(location.protocol)!=='file:');}catch(e){return false;}};
 g.hush=function(){const m=this.mic;this.mic=null;if(m&&m.api&&m.api.stop)try{m.api.stop();}catch(e){}};
 g.listen=function(){if(this.mic||this.ph!=='say')return;const m=this.mic={hot:0,heard:''},mine=()=>this.mic===m&&!this.rt.dead,ok=this.answers.find(o=>o.ok);this.talk=null;this.rt.talkT=0;
  try{m.api=window.Hear.listen({choices:this.answers.map(o=>o.s),listening:()=>{if(mine())m.hot=1;},heard:s=>{if(mine())m.heard=s;},fits:gs=>mine()&&gs.some(s=>window.Hear.sim(s,ok.s)>=0.75),
   done:r=>{if(!mine())return;this.mic=null;if(r&&r.error&&/not-allowed|service|audio-capture/.test(r.error)){micOff=r.error;this.useMic=false;}this.turnCards();}});}catch(e){micOff='broken';this.mic=null;this.useMic=false;}};
 g.turnCards=function(){if(this.ph!=='say')return;this.hush();this.cards=this.answers;this.flip=0;this.ph='ans';this.act=0;Sound.place();this.talk={by:'man',s:this.q.s,ask:1};};
 g.answer=function(o,i){const rt=this.rt,t=rt.turn,b=this.box[i],m=this.man;
  if(!o.ok){o.off=1;rt.markMiss();this.miss++;rt.fxWrong(b.x+b.w/2,b.y);if(this.miss>1)this.help=1;if(rt.failed)return;this.joe(o.lie?SAY.not:SAY.sorry);this.wait('talk',0.2,()=>{this.talk={by:'man',s:this.q.s,ask:1};this.ph='ans';});return;}
  o.done=1;this.boards++;rt.fxRight(m?m.x:480,this.feet-64*this.k+20);if(t.special)rt.fxHearts(m?m.x:480,this.feet-64*this.k);const th=THANKS[this.q.who];
  this.talk={by:HER,s:o.s};S.speak(rt,[[HER,o.s]]);this.wait('talk',0.15,()=>{rt.endTurn(t);this.cards=null;this.talk={by:'man',s:th};if(m)m.hop=0.3;S.speak(rt,[[this.q.who,th]]);this.wait('talk',0.25,()=>{if(m){m.out=1;this.ppl.forEach(p=>{if(p!==m&&!p.out&&p.at>0)p.at--;});this.fill();}
   if(t.demo||rt.noMore||(!rt.dir.q.length&&rt.dir.finale)||this.boards%2){this.next();return;}this.joe(pick(SAY.good));this.wait('talk',0.1,()=>this.next());});});};
 g.next=function(){this.talk=null;this.q=null;if(this.a||this.b){this.sponge={x:0,z:{x:this.bx+2,y:this.by+16,w:236,h:88},t:0,k:'all'};this.after=()=>{this.wait('gap',0.1,()=>this.turnOn());};if(this.rt.dir.q.length||this.rt.turn.demo){this.ph='wiping';return;}}this.wait('gap',0.1,()=>this.turnOn());};
 g.finish=function(){if(this.over)return;this.over=1;this.cards=null;this.sky('after');this.rainbow=0.001;this.ppl.forEach((p,i)=>{p.hop=0.5+i*0.12;});this.joe(SAY.end);[523,659,784,1047,1319].forEach((f,i)=>Sound.tone(f,0.5,'sine',0.045,null,i*0.13));this.rt.fxHearts(this.joeX,this.feet-64*this.k);this.wait('talk',2.6,()=>this.rt.endRound());};
 /* time is up: the right words are written for her, then the next sky */
 g.onTimeUp=function(turn){const rt=this.rt;this.hush();if(this.fin.busy())this.fin.stop();this.cards=null;this.typed=null;this.lie=null;this.sponge=null;const n=this.now;
  if(/say|ans/.test(this.ph)||this.q){const o=(this.answers||[]).find(q=>q.ok);if(o){this.answers.forEach(q=>{q.off=q.ok?0:1;});o.done=1;this.cards=this.answers;this.flip=1;this.talk={by:HER,s:o.s};S.speak(rt,[[HER,o.s]],true);}}
  else{this.join=n[2];this.a={s:FA[n[1]].s,id:n[1],p:1};this.b={s:FB[n[3]].s,id:n[3],p:1};this.talk=null;S.speak(rt,[[HER,this.a.s],[HER,this.join+' '+this.b.s]],true);}
  rt.endTurn(turn);this.changed=0;this.wait('talk',1.1,()=>{this.cards=null;this.joe(SAY.late);this.wait('talk',0.3,()=>this.next());});};
 g.onHear=function(){if(!this.live())return;const rt=this.rt;if(this.q&&/say|ans/.test(this.ph))this.asks();else if(this.ph==='wipe')this.joe(SAY.wipe);else this.joe(this.slot==='a'?SAY.hi:SAY.two);};
 /* a hint: the clue in the scene gets a ring, and one wrong slate goes away */
 g.onHint=function(){const t=this.rt.turn;if(!this.live()||!t||t.hint)return;this.rt.hint();this.help=1;if(this.cards){const w=this.cards.filter(o=>!o.ok&&!o.off);if(w.length>1)w[0].off=1;}if(this.ph==='say')this.turnCards();};

 /* ---------- spelling, level 3 ---------- */
 g.key=function(k){const T=this.typed,rt=this.rt;if(!T||k.used||!this.live())return;if(k.q===T.w[T.n]){k.used=1;T.n++;Sound.tone(900+T.n*60,0.05,'triangle',0.06);this.puff(this.bx+50+T.n*13,this.by+34,4);
   if(T.n>=T.w.length){const f=FA[this.cur];this.a={s:f.s,id:this.cur,p:1};if(!rt.turn.missed&&!rt.turn.hint)rt.test(rt.turn.word.id,true);this.okHalf();}return;}
  k.bad=0.5;T.bad++;if(T.bad<2){rt.slip();Sound.boing();}else if(!rt.turn.missed){rt.markMiss();rt.fxWrong(k.x+k.w/2,k.y);}else Sound.boing();if(T.bad>1)this.help=1;};

 /* ---------- her fingers ---------- */
 g.micB=function(){const b=this.box[2];return b;};
 g.onDown=function(x,y){if(!this.live())return false;
  if(this.ph==='say'){if(P.inBox(this.box[2],x,y,4)){this.press='go';if(this.useMic){if(this.mic)this.turnCards();else this.listen();}else this.turnCards();return true;}if(P.inBox(this.box[1],x,y,4)){this.turnCards();return true;}return false;}
  if(this.ph==='wipe'){for(const k of['a','b'])if(P.inBox(this.zone(k),x,y,1)){this.rub(k);return true;}return false;}
  if(this.typed){const k=this.keys.find(q=>P.inBox(q,x,y,4));if(k){this.key(k);return true;}return false;}
  if(this.cards)for(let i=0;i<3;i++)if(P.inBox(this.box[i],x,y,4)){this.choose(i);return true;}return false;};
 g.onMove=function(){};g.onUp=function(){this.press=null;};
 g.targets=function(){if(!this.live())return [];if(this.ph==='say')return [Object.assign({id:'c2'},this.box[2]),Object.assign({id:'c1'},this.box[1])];if(this.ph==='wipe')return ['a','b'].map(k=>Object.assign({id:'z'+k},this.zone(k)));
  if(this.typed)return this.keys.filter(k=>!k.used).map(k=>({id:'k'+k.i,x:k.x,y:k.y,w:k.w,h:k.h}));return (this.cards||[]).map((o,i)=>Object.assign({id:'c'+i,off:o.off},this.box[i])).filter(o=>!o.off);};
 g.pick=function(id){const q=this.targets().find(o=>o.id===id);if(q)this.onDown(q.x+q.w/2,q.y+q.h/2);};

 /* ---------- the clockwork ---------- */
 g.left=function(){const l=S.left(this.rt);return l==null?1:l;};
 g.puff=function(x,y,n){for(let i=0;i<n;i++)this.bits.push({x:x+L.rnd(-10,10),y:y+L.rnd(-5,5),vx:L.rnd(-14,14),vy:L.rnd(-16,4),t:0,d:0.5+Math.random()*0.5});};
 g.update=function(dt){const rt=this.rt,sp=Math.max(0.9,rt.speed()),st=this.st,to=(k,v,q)=>{this[k]+=(v-this[k])*(1-Math.pow(q,dt));};S.toastStep(this,dt);
  if(this.skyT<1)this.skyT=Math.min(1,this.skyT+dt*0.75*sp);to('wind',st.wind,0.12);to('warm',st.warm,0.2);to('wet',st.wet,0.25);to('rain',st.sky==='rain'?1:0,0.1);if(this.nod>0)this.nod-=dt;if(this.shine>0)this.shine-=dt*0.6;if(this.lie)this.lieT+=dt;if(this.rainbow>0)this.rainbow=Math.min(1,this.rainbow+dt*0.7);
  for(const p of this.ppl){const tx=p.out?730:this.spot(p.at);const d=tx-p.x;p.mv=Math.abs(d)>2;if(p.mv)p.x+=Math.sign(d)*Math.min(Math.abs(d),dt*(p.out?190:210));if(p.hop>0)p.hop-=dt;}this.ppl=this.ppl.filter(p=>!(p.out&&p.x>715));
  for(const b of this.bits){b.t+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=60*dt;}this.bits=this.bits.filter(b=>b.t<b.d);if(this.typed)for(const k of this.keys)if(k.bad>0)k.bad-=dt;
  if(this.cards&&this.ph==='ans'&&this.flip<1)this.flip=Math.min(1,this.flip+dt*4);if(this.cardT<1)this.cardT=Math.min(1,(this.cardT||0)+dt*4);
  /* while people talk and the sky moves, the clock of the question stands still; a microphone that listens stops it too */
  if(rt.turn&&!rt.turn.done&&!(rt.talkT>0.05)&&(!/^(pick|wipe|say|ans)$/.test(this.ph)||this.mic))rt.talkT=0.05;
  if(this.ph==='write'){const o=this[this.slot];if(o){o.p=Math.min(1,o.p+dt*30*sp/Math.max(8,o.s.length));this.sq-=dt;if(this.sq<=0){this.sq=0.09;Sound.tone(1500+Math.random()*900,0.03,'triangle',0.02,1200);const t=this.tip;if(t)this.puff(t.x,t.y,1);}if(o.p>=1){const f=this.after;this.after=null;f&&f();}}}
  else if(this.ph==='wiping'&&this.sponge){const s=this.sponge;s.t+=dt*1.9*sp;const e=Math.min(1,s.t);s.x=s.z.x+s.z.w*e;if(Math.random()<0.6)this.puff(s.x,s.z.y+s.z.h*(0.3+Math.random()*0.5),1);if(e>=1){if(s.k==='all')this.a=this.b=null,this.join='';else this[s.k]=null;this.sponge=null;const f=this.after;this.after=null;f&&f();}}
  else if(/^(gap|look|talk|believe)$/.test(this.ph)){const quiet=this.ph==='gap'||this.ph==='believe'||!(rt.talkT>0.06);if(quiet){this.w-=dt*sp;if(this.w<=0&&this.then){const f=this.then;this.then=null;f();}}}
  else if(this.ph==='say'){this.sayT+=dt;if(this.sayT>12&&!this.mic&&!rt.isAuto()&&!(rt.talkT>0))this.turnCards();}
  this.auto(dt);this.fin.step(dt);};
 /* self-play: the same taps she makes */
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(f.busy()||rt.talkT>0||!this.live())return;const demo=!!rt.turn.demo;this.act+=dt;if(this.act<(demo?0.7:0.4))return;this.act=0;
  const bad=!!(rt.auto&&rt.err&&!demo&&Math.random()<rt.err),go=b=>{if(b){f.x=f.x||320;f.go([[b.x+b.w/2,b.y+b.h/2,0.08]],null,demo?420:800);}};
  if(this.ph==='say'){go(this.box[2]);return;}
  if(this.ph==='wipe'){go(this.zone(bad?(this.bad==='a'?'b':'a'):this.bad));return;}
  if(this.typed){const T=this.typed,l=this.keys.filter(k=>!k.used),k=(bad&&l.filter(q=>q.q!==T.w[T.n])[0])||l.find(q=>q.q===T.w[T.n]);go(k);return;}
  if(this.cards){let i=this.cards.findIndex(o=>o.ok);if(bad){const w=this.cards.map((o,j)=>j).filter(j=>!this.cards[j].ok&&!this.cards[j].off);if(w.length)i=pick(w);}go(this.box[i]);}};

 /* ---------- the picture ---------- */
 const bit=(c,sx,sy,w,h,x,y,k,flip)=>{const im=pic(BITS);if(!im)return;c.imageSmoothingEnabled=false;x=Math.round(x);y=Math.round(y);if(flip){c.save();c.translate(x+w*k,y);c.scale(-1,1);c.drawImage(im,sx,sy,w,h,0,0,w*k,h*k);c.restore();}else c.drawImage(im,sx,sy,w,h,x,y,w*k,h*k);};
 /* a strip as wide as the pier; on a wider screen its ends are mirrored, like the painting's */
 g.strip=function(c,src,y,a){const im=typeof src==='string'?pic(src):src,v=this.rt.vw;if(!im||a<=0.01)return;const iw=640,ih=im.naturalHeight||im.height;c.globalAlpha=a;c.imageSmoothingEnabled=false;c.drawImage(im,0,y);for(const s of[-1,1])if(s<0?v.l>0:v.W-v.l>iw){c.save();c.translate(s<0?0:iw*2,y);c.scale(-1,1);c.drawImage(im,0,0,iw,ih);c.restore();}c.globalAlpha=1;};
 g.sea=function(c,t){const im=pic(J+'weatherboard-sea.png'),y0=146-this.sy;if(!im)return;this.strip(c,im,y0,this.rain*0.85);const w=this.wind/2;if(w<0.12)return;
  const cv=this.seaC=this.seaC||(()=>{const q=document.createElement('canvas');q.width=640;q.height=90;return q;})(),q=cv.getContext('2d'),dark=this.rain>0.5;q.globalCompositeOperation='source-over';q.clearRect(0,0,640,90);
  for(let j=0;j<8;j++){const y=13+j*11,W=18+j*4,H=(3+j*0.95)*w,gap=W*2.1,off=(t*(16+j*6)+j*37)%gap;for(let x=-gap+off;x<650;x+=gap){const u=Math.sin(t*2+x*0.05+j)*0.25+0.85,h=H*u;for(let i=0;i<W;i++){const k=i/W,e=Math.sin(Math.PI*Math.pow(k,1.5))*h*1.5;if(e<1)continue;const yy=Math.round(y-e),X=Math.round(x+i);R(q,X,yy,1,Math.ceil(e)+1,dark?'#5b7590':'#1f93a8');R(q,X,yy+2,1,1,dark?'#8ea6bb':'#64cfd3');R(q,X,yy,1,k>0.4&&k<0.95?2+(i%3?1:0):1,'#ffffff');}
    R(q,Math.round(x+W*0.1),y+1,Math.round(W*0.8),1,dark?'#3a4d66':'#12708c');}}
  q.globalCompositeOperation='destination-in';q.drawImage(im,0,0);this.strip(c,cv,y0,1);};
 g.flag=function(c,t){const x0=397,y0=57-this.sy,w=this.wind/2,th=1.02*(1-w)+0.03,n=Math.round(38+24*w),H=34;for(let i=0;i<n;i++){const k=i/n,x=x0+i*Math.cos(th)*(0.8+0.2*w),y=y0+i*Math.sin(th)*(0.72+0.23*w)+Math.sin(i*0.23-t*(3+10*w))*(0.6+5.2*w*k),sh=Math.sin(i*0.23-t*(3+10*w)+0.9),X=Math.round(x),Y=Math.round(y),h=Math.round(H*(1-0.1*k)),d=sh<-0.35;
   R(c,X,Y-1,2,h+2,INK);if(i===n-1)continue;R(c,X,Y,2,h,d?'#d99a26':sh>0.5?'#ffdf7c':'#f6c445');R(c,X,Y+h-3,2,3,d?'#b87c1a':'#dfa62e');const q=(i-n*0.42)/6;if(Math.abs(q)<1){const r=Math.round(Math.sqrt(1-q*q)*6);R(c,X,Y+Math.round(h/2)-r,2,r*2,d?'#23365e':'#345089');}}
  R(c,x0-2,y0-1,3,3,'#e8bc42');R(c,x0-2,y0+H-4,3,3,'#e8bc42');};
 g.thermo=function(c){const x=326,y=142-this.sy,im=pic(BITS);if(!im)return;c.globalAlpha=0.3;R(c,x+3,y+4,24,76,'#1a0c05');c.globalAlpha=1;c.drawImage(im,110,44,24,76,x,y,24,76);const h=Math.round(9+30*this.warm),col=this.warm>0.5?'#e0382f':'#3f7fc8',hi=this.warm>0.5?'#ff9a86':'#a9d0f5';
  R(c,x+10,y+56-h,4,h+2,col);R(c,x+10,y+56-h,1,h,hi);for(let j=0;j<8;j++){const w=[4,6,6,6,6,6,5,3][j];R(c,x+12-w,y+56+j,w*2,1,col);}R(c,x+8,y+57,2,3,hi);
  /* a small sun at the warm end, a snow star at the cool end */
  R(c,x+17,y+14,4,4,'#f2b632');R(c,x+18,y+12,2,8,'#f2b632');R(c,x+15,y+15,8,2,'#f2b632');R(c,x+18,y+46,2,8,'#dff1f5');R(c,x+15,y+49,8,2,'#dff1f5');R(c,x+16,y+47,1,1,'#dff1f5');R(c,x+21,y+47,1,1,'#dff1f5');R(c,x+16,y+52,1,1,'#dff1f5');R(c,x+21,y+52,1,1,'#dff1f5');};
 /* what everybody does about the weather, or about what the board says */
 g.mood=function(){const s=this.st,l=this.lie,m={umb:this.rain>0.45,fan:s.warm&&s.wind===0&&s.sky!=='rain',cold:!s.warm&&s.sky!=='rain',lean:this.wind/2};if(l==='raining'){m.umb=true;m.fan=0;m.cold=0;}if(l==='sunny'||l==='dry'&&s.sky==='rain'){m.umb=false;m.fan=l==='sunny';m.wetHead=s.sky==='rain';}if(l==='warm'){m.fan=1;m.cold=0;}if(l==='cool'){m.cold=1;m.fan=0;}if(l==='lotwind'||l==='waves')m.lean=1;if(l==='wet')m.tip=1;return m;};
 g.man1=function(c,p,t,m,i){const k=this.k,out=p.out,mv=p.mv,x=p.x+(m.cold&&!mv?Math.round(Math.sin(t*34+p.sh)*0.6):0),up=L.hopY?L.hopY(p.hop>0?Math.min(0.3,p.hop):0):0,y=this.feet-Math.round(up)-(m.tip?Math.abs(Math.sin(t*9+p.sh))*3:0),talk=this.talk&&this.talk.by==='man'&&p===this.man&&this.rt.talkT>0,
   row=mv?(out||this.spot(p.at)>p.x?2:1):p===this.man&&this.q?0:this.ph==='look'?3:p.at===0?1:0,b='assets/characters/char-si-'+p.id,im=(talk&&row===0&&pic(b+'-talk.png'))||pic(b+'-walk.png');P.shadow(c,p.x,this.feet-1,13*k);
  if(BAG[p.id]!=null&&!mv)bit(c,BAG[p.id]?48:20,44,BAG[p.id]?20:24,18,p.x-26*k/2-14,this.feet-(BAG[p.id]?25:27),k>2?2:2);
  if(!im)return;const sx=talk&&row===0?48*(2+Math.floor(t*7)%2):mv?48*(Math.floor(p.x/14)%4):0,sy=talk&&row===0?0:row*64,ln=mv?0:m.lean*3.2;c.imageSmoothingEnabled=false;
  if(ln>0.4)for(let j=0;j<8;j++){const dx=Math.round((7-j)/7*ln*k*0.6+Math.sin(t*5+p.sh)*(7-j)*0.12);c.drawImage(im,sx,sy+j*8,48,8,Math.round(x-24*k)+dx,Math.round(y-63*k)+j*8*k,48*k,8*k);}else c.drawImage(im,sx,sy,48,64,Math.round(x-24*k),Math.round(y-63*k),48*k,64*k);
  const low=this.q&&this.q.up&&p===this.man&&/say|ans/.test(this.ph);
  if(m.umb||low){const u=UMB[p.id]||0,small=/pearl|conch/.test(p.id)?8:0,top=y-(low?58:76-small)*k,sway=Math.round(Math.sin(t*2+p.sh)*1+m.lean*3),gone=m.lean>0.6&&p.at===1;R(c,x+11*k-1+sway/2,top+36*k,2*k-1,14*k,'#4a2a18');
   if(gone)bit(c,176,0,41,40,x-9*k+sway,top,k);else bit(c,u*44,0,41,39,x-9*k+sway-(low?6*k:0),top,k);}
  else if(m.fan&&!mv&&i%2===0){const f=Math.sin(t*9+p.sh)>0;bit(c,0,44,15,14,x+(f?5:8)*k,y-(f?41:39)*k,k,f);}
  if(m.fan&&!mv&&i%2){const d=(t*0.7+p.sh)%1;R(c,Math.round(x+10*k),Math.round(y-52*k+d*12*k),k,2*k,'#bfe6f5');}
  if(m.wetHead)for(let j=0;j<4;j++){const d=(t*1.6+j*0.27)%1;R(c,Math.round(x+(j*7-10)*k),Math.round(y-(58-d*26)*k),k,2*k,'#cfe6f5');}};
 g.sheet=function(c,b,o){const off=o.off,fill=off?'#6d7a74':o.done||o.lit?'#2f8f73':'#2b4a41';panel(c,b.x,b.y+(o.dy||0),b.w,b.h,'#9a6236',{lip:'#c98f57',foot:'#6e4020',line:INK});R(c,b.x+5,b.y+5+(o.dy||0),b.w-10,b.h-12,INK);R(c,b.x+6,b.y+6+(o.dy||0),b.w-12,b.h-14,fill);R(c,b.x+6,b.y+6+(o.dy||0),b.w-12,1,off?'#828e88':'#47685d');R(c,b.x+12,b.y+b.h-13+(o.dy||0),b.w*0.4,1,off?'#76837d':'#36584e');};
 g.words=function(c,s,b,off){const z0=this.big?17:15.5;let z=z0;const w=b.w-20;let ls=[s];if(textW(c,s,z)>w){const i=s.indexOf('. ');ls=i>0&&i<s.length-2?[s.slice(0,i+1),s.slice(i+2)]:wrap(c,s,z,w);if(ls.length>1)z=this.big?16:14;}while(ls.some(q=>textW(c,q,z)>w)&&z>14)z-=0.5;const h=z+2;ls.forEach((q,i)=>text(c,q,b.x+b.w/2,b.y+b.h/2-1.5+(i-(ls.length-1)/2)*h,z,off?'#aab5af':'#fffdf2','center'));};
 const disc=(c,x,y,r,f)=>{c.fillStyle=f;for(let j=-r;j<r;j++){const w=Math.round(Math.sqrt(r*r-(j+0.5)*(j+0.5)));c.fillRect(Math.round(x)-w,Math.round(y)+j,w*2,1);}};
 const cloud=(c,x,y,f,d)=>{for(const [a,b,r]of[[-9,3,6],[0,-1,8],[9,3,6]])disc(c,x+a,y+b,r+1,INK);R(c,x-13,y+4,26,6,INK);for(const [a,b,r]of[[-9,3,6],[0,-1,8],[9,3,6]])disc(c,x+a,y+b,r,f);R(c,x-12,y+4,24,5,f);R(c,x-11,y+7,22,2,d);};
 /* the picture of the answer: what it is about, and yes, no or nobody knows */
 const PIC={flag:(c,x,y,t)=>{R(c,x-17,y-15,3,32,INK);R(c,x-16,y-14,1,30,'#d8dde0');for(let i=0;i<26;i++){const d=Math.round(Math.sin(i*0.4-t*8)*2);R(c,x-14+i,y-14+d,1,17,INK);R(c,x-14+i,y-13+d,1,15,'#f6c445');const q=(i-12)/4;if(Math.abs(q)<1){const r=Math.round(Math.sqrt(1-q*q)*4);R(c,x-14+i,y-6+d-r,1,r*2,'#345089');}}},
  rain:(c,x,y,t)=>{cloud(c,x,y-7,'#8e9ab0','#6d7a93');for(let i=0;i<5;i++){const d=(t*1.6+i*0.37)%1;R(c,x-11+i*5,y+5+d*8,2,5,'#6fb7ea');}},cloud:(c,x,y,t)=>{const d=Math.sin(t*1.5)*2;cloud(c,x-8+d,y-6,'#dfe5ec','#b3bfcd');cloud(c,x+8-d,y+5,'#c5ced9','#98a5b6');},
  wave:(c,x,y,t)=>{for(let j=0;j<2;j++)for(let i=0;i<34;i++){const e=Math.round(Math.abs(Math.sin((i+t*14+j*6)*0.19))*9);R(c,x-17+i,y-3+j*10-e,1,e+8,INK);R(c,x-17+i,y-2+j*10-e,1,e+6,j?'#1f93a8':'#3cb4c0');R(c,x-17+i,y-2+j*10-e,1,2,'#ffffff');}},
  drop:(c,x,y,t)=>{for(let j=0;j<3;j++){R(c,x-18,y-4+j*8,36,7,INK);R(c,x-17,y-3+j*8,34,5,['#8a6a55','#7a5c4a','#8a6a55'][j]);}c.fillStyle='#8fc4e6';c.beginPath();c.ellipse(x,y+6,12,4,0,0,7);c.fill();const d=(t*1.3)%1;R(c,x-2,y-18+d*18,4,6,INK);R(c,x-1,y-17+d*18,2,4,'#8fc4e6');},
  ship:(c,x,y)=>{R(c,x-16,y+3,32,3,INK);R(c,x-14,y+4,28,8,INK);R(c,x-13,y+4,26,3,'#fff8e6');R(c,x-12,y+7,24,4,'#cf4040');R(c,x-9,y-5,18,9,INK);R(c,x-8,y-4,16,7,'#fff8e6');for(let i=0;i<3;i++)R(c,x-6+i*5,y-2,3,3,'#4f74b5');R(c,x-2,y-14,6,10,INK);R(c,x-1,y-13,4,8,'#e2ab35');R(c,x-18,y+12,36,2,'#3cb4c0');},
  sun:(c,x,y)=>{for(let i=0;i<8;i++){const a=i*Math.PI/4;for(let k=11;k<17;k++)R(c,Math.round(x+Math.cos(a)*k)-1,Math.round(y+Math.sin(a)*k)-1,3,3,'#e28a1f');}disc(c,x,y,11,INK);disc(c,x,y,10,'#f2b632');disc(c,x-2,y-2,7,'#ffe08a');}};
 g.bub=function(c,x,y,s,o){const rt=this.rt,show=o.shown,ls=show?rows(c,s,236):[],w=show?Math.max(...ls.map(l=>textW(c,l.s,14)))+34:34,h=show?10+ls.length*17:27;rt.bubbles[show?'text':'listen']=(rt.bubbles[show?'text':'listen']|0)+1;let bx=Math.round(Math.max(o.min||4,Math.min(632-w,x-w*0.45))),by=Math.round(Math.max(42+rt.vw.top,y-h-7));
  panel(c,bx,by,w,h,'#ffffff');const tx=Math.max(bx+10,Math.min(bx+w-10,x)),ty=by+h;for(let i=0;i<6;i++){R(c,tx-6+i,ty-1.5+i,12-2*i,1.2,INK);if(i<5)R(c,tx-4.6+i,ty-2+i,9.2-2*i,1.2,'#fff');}P.speaker(c,bx+w-17,by+8,rt.speaking>0,rt.t);ls.forEach((l,i)=>text(c,l.s,bx+9,by+13+i*17,14,INK));};
 g.board=function(c,t){const rt=this.rt,S0=rt.vw.S,bx=this.bx,by=this.by,z=this.z,W='#f4f7ee',Y='#ffe9a0',turn=rt.turn;
  /* the clock: a chalk cloud on its way to the chalk sun */
  if(turn&&turn.clock&&!turn.done){const lf=this.left(),x0=bx+16,x1=bx+218,y=by+10,x=x0+(x1-x0-16)*(1-lf),hot=lf<0.25;for(let i=x0;i<x1-12;i+=6)R(c,i,y+((i*7)%3-1)*0.5,3,1.4,i<x?'rgba(244,247,238,0.2)':'rgba(244,247,238,0.75)');
   c.globalAlpha=0.9;for(let i=0;i<8;i++){const a=i*Math.PI/4+t*0.3;R(c,x1+Math.cos(a)*8-0.8,y+Math.sin(a)*8-0.8,1.8,1.8,Y);}disc(c,x1,y,5,Y);const s=hot?Math.sin(t*14)*1:0;for(const [a,b,r]of[[-6,1,4],[0,-2,5],[6,1,4]])disc(c,x+a,y+b+s,r,hot?'#ffb3a0':'#dfe8ee');R(c,x-9,y+2+s,18,3,hot?'#ffb3a0':'#dfe8ee');for(let i=0;i<3;i++)R(c,x-5+i*5,y+6+s+Math.floor(t*6+i)%2,1.4,3,'#9fd0ea');c.globalAlpha=1;}
  else if(!this.over||this.a)chalk(c,'TODAY',bx+92,by+10,14,'#cfe0d4',1,S0);
  /* what he wrote for a hundred years, never quite wiped off */
  c.globalAlpha=0.7;chalk(c,'Next ferry: soon',bx+116,by+121,14,'#b9cdbf',1,S0);c.globalAlpha=1;
  const ya=by+34,yb=by+65,bad=o=>o&&o.bad,col=o=>bad(o)&&this.ph!=='write'?'#ffb3a0':W,tip=(x,y)=>{this.tip={x,y};R(c,x-1,y-3,9,5,INK);R(c,x,y-2,7,3,'#fff');};const waiting=this.ph==='pick'||this.ph==='write'&&0;
  const sp=this.sponge,clipX=k=>sp&&(sp.k==='all'||sp.k===k)?sp.x:null;
  const line=(s,x,y,co,p,k)=>{const cx=clipX(k);if(cx!=null){c.save();c.beginPath();c.rect(cx,y-20,400,40);c.clip();}const w=chalk(c,s,x,y,z,co,p,S0);if(cx!=null)c.restore();return w;};
  if(this.typed){const T=this.typed,pre="It's ";let x=bx+10;line(pre+T.w.slice(0,T.n),x,ya,W,1,'a');x+=textW(c,pre+T.w.slice(0,T.n),z)+3;for(let i=T.n;i<T.w.length;i++){const on=i===T.n;R(c,x+1,ya+10,11,2.4,on&&Math.sin(t*7)>0?Y:'rgba(244,247,238,0.75)');x+=15;}}
  else if(this.a){line(this.a.s,bx+10,ya,col(this.a),this.a.p,'a');if(this.a.p<1&&this.ph==='write')tip(bx+10+textW(c,this.a.s,z)*this.a.p,ya);}
  else if(this.slot==='a'&&this.ph==='pick'){c.globalAlpha=0.6+0.35*Math.sin(t*5);for(let i=0;i<16;i++)R(c,bx+12+i*11,ya+11,7,1.8,Y);c.globalAlpha=1;}
  if(this.join){const o=this.b,full=this.join+' '+(o?o.s:''),ls=o?wrap(c,full,z,226):[this.join];let n=o?o.p*o.s.length+this.join.length+1:99;ls.forEach((l,i)=>{const p=Math.min(1,Math.max(0,n/l.length));if(p>0)line(l,bx+10,yb+i*26,o?col(o):W,p,'b');if(o&&o.p<1&&p>0&&p<1&&this.ph==='write')tip(bx+10+textW(c,l,z)*p,yb+i*26);n-=l.length+1;});
   if(!o&&this.slot==='b'&&this.ph==='pick'){c.globalAlpha=0.6+0.35*Math.sin(t*5);for(let i=0;i<15;i++)R(c,bx+60+i*11,yb+11,7,1.8,Y);for(let i=0;i<10;i++)R(c,bx+12+i*11,yb+37,7,1.8,Y);c.globalAlpha=1;}}
  /* choose the half that is wrong now */
  if(this.ph==='wipe')for(const k of['a','b']){const q=this.zone(k),hot=this.help&&k===this.bad;c.globalAlpha=0.55+0.4*Math.sin(t*6);c.strokeStyle=hot?GOLD:Y;c.setLineDash([5,4]);c.lineWidth=hot?3:2;c.strokeRect(q.x+1,q.y+1,q.w-2,q.h-3);c.setLineDash([]);c.lineWidth=1;c.globalAlpha=1;bit(c,72,44,30,12,q.x+q.w-17,q.y+q.h/2-6+Math.sin(t*5)*1.5,1);}
  if(sp){const y=sp.z.y+sp.z.h/2-14+Math.sin(sp.t*22)*sp.z.h*0.22;c.globalAlpha=0.16;for(let i=0;i<5;i++)R(c,sp.z.x,sp.z.y+4+i*sp.z.h/5.4,Math.max(0,sp.x-sp.z.x),sp.z.h/11,'#dfeee4');c.globalAlpha=1;bit(c,72,44,30,12,sp.x-30,y,2);}
  for(const b of this.bits){c.globalAlpha=1-b.t/b.d;R(c,b.x,b.y,1.6,1.6,'#f4f7ee');}c.globalAlpha=1;};
 g.draw=function(c,t){const rt=this.rt,v=rt.vw,sy=this.sy,k=this.k,l=-v.l,W=Math.ceil(v.W)+1,m=this.mood(),turn=rt.turn;
  const sky=(n,a)=>{c.globalAlpha=a;S.back(this.skies[n],c,J+'sky-'+n+'.png',{y:40,fill:'#8fb7c9'});c.globalAlpha=1;};
  if(this.skyT<1){sky(this.st0.sky,1);const e=this.skyT,w=v.W*1.0;c.save();c.beginPath();for(let j=0;j<12;j++)c.rect(l-10,j*14,(w+80)*e-40+((j*37)%23)*2+10,14);c.clip();sky(this.st.sky,1);c.restore();}else sky(this.st.sky,1);
  if(this.rainbow>0){const cx=500,cy=158-sy,n=this.rainbow;['#e8534a','#f29a3c','#ffd95a','#6cc07a','#4f8fd8','#8a68c0'].forEach((f,i)=>{c.globalAlpha=0.62;c.strokeStyle=f;c.lineWidth=5;c.beginPath();c.arc(cx,cy,132-i*5,Math.PI,Math.PI+Math.PI*n);c.stroke();});c.globalAlpha=1;c.lineWidth=1;}
  S.back(this.pier,c,J+'pier.png',{y:40,fill:'rgba(0,0,0,0)',low:24});
  this.sea(c,t);this.strip(c,J+'weatherboard-wet.png',232-sy,this.wet);if(v.H>360&&this.wet>0.05){c.globalAlpha=0.42*this.wet;R(c,l,360-sy,W,v.H,'#22304a');c.globalAlpha=1;}
  this.flag(c,t);this.thermo(c);
  /* gulls: they sit when it is calm, hang in the wind, and stay away in the rain */
  if(this.rain<0.5){if(this.wind<0.7){bit(c,140,44,16,12,362,224-sy,1);bit(c,140,44,16,12,626,224-sy,1,true);}else for(let i=0;i<3;i++){const x=446+i*62+Math.sin(t*1.1+i*2)*16,y=(74+i*14)-sy+Math.sin(t*1.7+i)*6;bit(c,Math.sin(t*3+i)>0.5?188:160,44,24,9,x,Math.max(44+v.top,y),1);}}
  if(this.wind>1.2)for(let i=0;i<6;i++){const x=((t*260+i*173)%820)-90,y=118-sy+((i*53)%130)+Math.sin(t*4+i)*10;R(c,x,y,5,2,i%2?'#7fae5a':'#c98f57');R(c,x+1,y-1,3,1,i%2?'#a9cf7a':'#e0b079');}
  this.board(c,t);
  /* the people: Chloe at the board, Captain Joe, and everybody who waits */
  const hx=this.big?36:26,busy=this.ph==='write'||this.ph==='wiping',her=this.talk&&this.talk.by===HER||this.shine>0;P.shadow(c,hx,this.feet-1,13*k);S.host(c,'si-her',hx,this.feet,k,{row:busy||this.ph==='pick'||this.ph==='wipe'?2:this.ph==='look'?3:0,talk:her&&rt.talkT>0,t});
  if(m.umb)bit(c,88,0,41,39,hx-(this.big?18:15)*k,this.feet-76*k,k);
  const jt=this.talk&&this.talk.by===JOE&&rt.talkT>0;P.shadow(c,this.joeX+24,this.feet-1,13*k);S.host(c,'si-joe',this.joeX+24,this.feet-Math.round(L.hopY?L.hopY(this.nod>0?this.nod:0):0),k,{row:this.ph==='look'?3:0,talk:jt,t});if(m.umb)bit(c,44,0,41,39,this.joeX+24-9*k,this.feet-76*k,k);
  this.ppl.slice().sort((a,b)=>b.at-a.at).forEach((p,i)=>this.man1(c,p,t,m,p.at));
  /* the rain itself, and its splashes */
  if(this.rain>0.03){c.save();c.beginPath();c.rect(l,0,W,v.H);c.rect(this.bx-16,this.by-14,272,150);c.clip('evenodd');c.globalAlpha=0.16*this.rain;R(c,l,0,W,v.H,'#22304a');c.globalAlpha=0.75*this.rain;const sl=0.12+this.wind*0.28,n=Math.round(90*this.rain);for(let i=0;i<n;i++){const q=(i*97.3)%W,p=((t*(2.1+(i%5)*0.16)+i*0.619)%1),y=p*(v.H+30)-20,x=l+((q+p*sl*v.H)%W);for(let j=0;j<4;j++)R(c,Math.round(x+j*sl*3),Math.round(y+j*3),1,3,i%3?'#cfe0ee':'#ffffff');}
   for(let i=0;i<22;i++){const p=(t*2.4+i*0.37)%1,x=l+((i*131+Math.floor(t*2.4+i*0.37)*67)%W),y=240-sy+((i*47+Math.floor(t*2.4+i*0.37)*29)%Math.max(20,this.fl-240+sy));const r=1+Math.round(p*4);R(c,x-r,y,2,1,'#dcebf5');R(c,x+r-1,y,2,1,'#dcebf5');if(p<0.4)R(c,x,y-2,1,2,'#fff');}c.globalAlpha=1;c.restore();}
  /* a hint shows where to look */
  if(this.help&&turn&&!turn.done&&this.ph==='pick'){const q=this.cur,at=/wind/.test(q)?[426,76]:q==='waves'?[600,205]:/warm|cool/.test(q)?[338,180]:q==='wet'||q==='dry'&&this.slot==='b'?[300,272]:q==='dry'?[300,272]:[480,80];S.ring(c,at[0],Math.max(at[1]-sy,56+v.top),24,t);}
  this.lower(c,t);
  /* who says what */
  const tk=this.talk;if(tk){if(tk.by===JOE&&(rt.talkT>0||/say|believe|talk|look/.test(this.ph)||this.act<0.6&&!rt.isAuto()&&0||this.hold>0)){const ls=rows(c,tk.s,270);S.beside(c,rt,{side:'right',x:this.joeX+24-13*k,y:Math.min(this.cy-14-ls.length*17,Math.max(this.by+107,this.feet-46*k)),lines:ls,shown:true});}
   else if(tk.by===HER){const ls=rows(c,tk.s,250);S.beside(c,rt,{x:hx+13*k,y:Math.min(this.cy-14-ls.length*17,Math.max(this.by+107,this.feet-46*k)),lines:ls,shown:true});}
   else if(tk.by==='man'&&this.man)this.bub(c,this.man.x,this.feet-(m.umb&&!(this.q&&this.q.up)?76:64)*k-2,tk.s,{shown:!tk.ask||rt.written(turn)||this.ph==='ans'&&this.miss>0,min:this.joeX+4});}
  S.toastDraw(c,this,320,this.cy-32);this.fin.draw(c);};
 /* what lies under her thumb: slates, letters, or the three slates face down with the picture of what to say */
 g.lower=function(c,t){const rt=this.rt,cy=this.cy,h=this.ch;
  if(this.ph==='say'){const b=this.box,q=b[0],g0=this.goal||['rain',true];panel(c,q.x,q.y,q.w,q.h,'#fff4dc');text(c,'You say:',q.x+12,q.y+h/2-1,15,'#6b5a45');const x=q.x+118,y=q.y+h/2-1;(PIC[g0[0]]||PIC.rain)(c,x,y,t);const yes=g0[1];const mx=q.x+170;if(yes==='?')text(c,'?',mx,y+1,34,'#c9740c','center','J');else{step(c,mx-13,y-13,26,26,INK);step(c,mx-12,y-12,24,24,yes?'#2f9e68':P.RED);if(yes)P.tick(c,mx-7,y-6,2);else for(let i=0;i<7;i++){R(c,mx-6+i*1.7,y-6+i*1.7,3,3,'#fff');R(c,mx+4-i*1.7,y-6+i*1.7,3,3,'#fff');}}
   const d=b[1];for(let i=0;i<3;i++){const w=60,x=d.x+6+i*66,y=q.y+(i===1?0:3)+Math.sin(t*3+i)*1;this.sheet(c,{x,y,w,h:h-3},{});text(c,'?',x+w/2,y+h/2-2,24,'#cfe0d4','center','J');}
   const e=b[2],on=this.useMic,m=this.mic;c.globalAlpha=0.35+0.3*Math.sin(t*6);step(c,e.x-3,e.y-3,e.w+6,e.h+6,GOLD);c.globalAlpha=1;panel(c,e.x,e.y+(this.press==='go'?2:0),e.w,e.h,m?'#cf4436':TEAL,{lip:m?'#ff9a86':'#8fdcc0',foot:m?'#8c1f1a':'#1c5c49'});const s=m?(m.hot?(m.heard?m.heard.slice(-18):'Listening...'):'Wait...'):on?'Say it':'I said it';text(c,s,e.x+e.w/2+(on||m?12:0),e.y+h/2-2,this.big?20:18,'#fff','center');if(on||m){const mx=e.x+30,my=e.y+h/2-3;R(c,mx-4,my-11,8,14,'#fff');R(c,mx-7,my-3,2,7,'#fff');R(c,mx+5,my-3,2,7,'#fff');R(c,mx-6,my+4,12,2,'#fff');R(c,mx-1,my+6,2,5,'#fff');R(c,mx-5,my+10,10,2,'#fff');}return;}
  if(this.typed&&/pick/.test(this.ph)){for(const k of this.keys){if(k.used)continue;const x=k.x+(k.bad>0?Math.round(Math.sin(k.bad*50)*3):0),lit=this.help&&k.q===this.typed.w[this.typed.n]&&Math.sin(t*8)>-0.2;this.sheet(c,{x,y:k.y,w:k.w,h:k.h},{lit});text(c,k.q,x+k.w/2,k.y+k.h/2-3,26,k.bad>0?'#ffb3a0':'#fffdf2','center');}return;}
  if(this.cards&&/pick|write|believe|talk|wiping|ans/.test(this.ph))this.cards.forEach((o,i)=>{const b=this.box[i],an=this.cards===this.answers,f=an?this.flip:1,lit=this.help&&o.ok&&Math.sin(t*8)>-0.2,rise=an?0:(1-(this.cardT||0))*(1+i*0.4)*30;if(f<1){const w=b.w*Math.abs(1-2*f);this.sheet(c,{x:b.x+(b.w-w)/2,y:b.y,w:Math.max(8,w),h:b.h},{});if(f<0.5)text(c,'?',b.x+b.w/2,b.y+h/2-2,24,'#cfe0d4','center','J');return;}
   this.sheet(c,b,{off:o.off,done:o.done,lit,dy:rise});this.words(c,o.s,{x:b.x,y:b.y+rise,w:b.w,h:b.h},o.off);if(o.off)R(c,b.x+14,b.y+b.h/2-2,b.w-28,2,'#ff9a86');});};
 g.countPic=(c,x,y)=>{R(c,x+1,y+3,17,13,INK);R(c,x+2,y+4,15,11,'#a5713f');R(c,x+3,y+5,13,9,'#28584a');R(c,x+5,y+7,8,1,'#f4f7ee');R(c,x+5,y+10,6,1,'#f4f7ee');R(c,x+3,y+16,2,5,INK);R(c,x+14,y+16,2,5,INK);};
 /* every line this game can say, for the voice builder (tools/minigame-lines.js) */
 g.allLines=function(){const out=[],seen={},add=(v,s)=>{if(!seen[v+s]){seen[v+s]=1;out.push([v,s]);}};
  DAY.forEach(d=>[d.from,d.to].forEach(n=>{add(HER,FA[n[1]].s);add(HER,n[2]+' '+FB[n[3]].s);}));Object.keys(FA).forEach(k=>add(JOE,FA[k].joe));Object.keys(FB).forEach(k=>add(JOE,FB[k].joe));
  DAY.forEach(d=>{const q=Q[d.q];add(q.who,q.s);add(q.who,THANKS[q.who]);add(HER,q.a(ST[d.to[0]])[0]);});['hi','next','two','change','wipe','fix','still','slip','sorry','not','late','end'].forEach(k=>add(JOE,SAY[k]));SAY.good.forEach(s=>add(JOE,s));return out;};
 g._days=DAY;g._facts=[FA,FB,ST];
 return g;
});
})();
