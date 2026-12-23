/* EnglishTown mini-game: "Pearl, sit!" (Lady Wei's garden, by the carp pond; the Pearl walker job). April. Built 22 December 2026 as
   "Max, sit!"; moved to Chang'an 23 December. The first game played with her voice. Lady Wei says what is going on ("She's too far away
   from us!"), and she tells Pearl, the small white lapdog, what to do, out loud: she holds (or taps) the big button and says "Pearl,
   come!". Pearl does what the phone heard.
   When the microphone can't work (nothing to hear with, refused, a page opened from a file, a check, or two tries in a row that
   were not understood) the words by the button become big plates and she taps one: the same game, the same rules. After two
   unclear tries a small microphone stays beside the plates, so she can go back to talking when she likes.
   Hearing goes through window.Hear only (ui/parts/hear.js), and only ever starts from her press. The clock waits while it listens
   and thinks, the game's own voice is quiet, and a pause, the end of the round or leaving the page lets the microphone go.
   What the phone could not make out is never a mistake. A command that was clearly heard and doesn't fit is the English mistake (a
   heart, once per question): Pearl really does it, Lady Wei says what she is doing, and she tries again. More than one command can fit
   (hot tea is coming: stop, wait and sit are all good).
   Levels: 1 she also says the command ("Tell her to sit."), always written; 2 only what is going on, written in the first half; 3 three
   dogs with names, voice only: Pearl and the General's two hunting dogs, Tiger and Cloud. The right name and the right command.
   Keys: E or Space on the button starts and stops listening; with plates the arrows choose and E says it.
   Words: the six commands the recognizer keeps apart (Hear.sim) and that a dog can do, taken by id from the curriculum (S.take).
   ("Give" is a June word, so Pearl gives the General's glove back with "come", "stop" or "sit".)
   Pictures: assets/april (tools/april_rooms.py, april_things.py, april_people.py). Every dog is one 48 x 48 picture moved in pieces
   (head, ears, paws, tail). Needs minigames.js, parts.js and stage.js first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic,rnd}=L,{R,step,text,textW,panel,plate,INK,GOLD,RED}=P;
const A='assets/april/',T=n=>A+'thing-'+n+'.png',TOWN=n=>'assets/characters/char-tang-'+n+'-walk.png',BG=A+'bg-pond.png',LADY=A+'fig-ladywei.png',HER='nar',V='ladywei';
/* what a dog can do, and what the phone may write down when she says it (only ever to help the right answer) */
const CMD={sit:'set seat sits said sat',stop:'stopped stops shop stock',come:'comes calm comb coming kam',go:'goes gold goal going',wait:'weight waits white weigh wade',run:'ran runs running rum'};
const SAME={weight:'wait',sits:'sit',stops:'stop',comes:'come',goes:'go',waits:'wait',runs:'run'};
const DOGS=[{n:'Pearl',he:0,col:'#d8343a',coat:'pearl',like:'purl pearls perl paul pal pail pole girl bell pull per peru'},{n:'Tiger',he:1,col:'#f2a230',coat:'tiger',like:'tigers taiga tie tyler type tigger'},{n:'Cloud',he:1,col:'#2c62c8',coat:'cloud',like:'clouds clout loud clown crowd claude clod'}];
/* what is going on: the commands that fit it. h: what Lady Wei says about a he, s: about a she */
const SIT={
 tired:{ok:['sit','stop'],h:"He's very tired. He needs to rest.",s:"She's very tired. She needs to rest."},
 paint:{ok:['sit','stop','wait'],h:"Master Liu is painting him. He can't move!",s:"Master Liu is painting her. She can't move!"},
 tea:{ok:['stop','wait','sit'],h:'Look out! Hot tea is coming!',s:'Look out! Hot tea is coming!'},
 cat:{ok:['stop','wait','sit','come'],h:'Oh no, a cat! He wants to run after it.',s:'Oh no, a cat! She wants to run after it.'},
 hot:{ok:['wait','stop','sit'],h:"That's his food. It's still very hot!",s:"That's her food. It's still very hot!"},
 far:{ok:['come'],h:"He's too far away from us!",s:"She's too far away from us!"},
 pond:{ok:['come','stop','sit','wait'],h:"He's next to the water! It's very cold!",s:"She's next to the water! She can't swim!"},
 glove:{ok:['come','stop','sit','wait'],h:"Oh no! He has the General's glove!",s:"Oh no! She has the General's glove!"},
 food:{ok:['come'],h:'I have his food here with me.',s:'I have her food here with me.'},
 over:{ok:['go','run'],h:'Auntie Feng is over there with his food.',s:'Auntie Feng is over there with her food.'},
 ball:{ok:['run','go'],h:'He wants to play. Look, a ball!',s:'She wants to play. Look, a ball!'},
 bird:{ok:['run','go'],h:'He wants to play with that bird!',s:'She wants to play with that bird!'}};
const FOR={sit:['tired','paint'],stop:['tea','cat','glove'],wait:['hot','tea'],come:['far','pond','glove','food'],go:['over','ball'],run:['ball','bird']};
const NOW={sit:'sitting down',stop:'stopping',come:'coming here',go:'going away',wait:'just waiting',run:'running'};
const LATE="That's okay! Say it like this.",tell=(d,c)=>'Tell '+(d.he?'him':'her')+' to '+c+'.',look=d=>'Look at '+d.n+'!',thats=d=>"No, that's "+d.n+'!',good=d=>'Good '+(d.he?'boy':'girl')+', '+d.n+'!',oh=(d,c)=>'Oh! Now '+(d.he?"he's ":"she's ")+NOW[c]+'.',call=(d,c)=>d.n+', '+c+'!';
const HARD={'not-allowed':1,'service-not-allowed':1,network:1,'audio-capture':1,unsupported:1,broken:1,'language-not-supported':1};
let micOff=''; /* the microphone was refused or is broken: plates until the page is opened again */
const two=s=>{const m=/^(.+?[.!]) (.+)$/.exec(s);return m?[m[1],m[2]]:[s];};

/* ---------- the dog: one picture in pieces, one piece moving a little against the next ---------- */
const COAT={};
function coat(k,dark){const im=pic(T('dog-'+k));if(!dark||!im)return im;if(COAT[k])return COAT[k];const cv=document.createElement('canvas');cv.width=cv.height=48;const x=cv.getContext('2d');x.drawImage(im,0,0);
 x.globalCompositeOperation='multiply';x.fillStyle='#a89aa4';x.fillRect(0,0,48,48);x.globalCompositeOperation='destination-in';x.drawImage(im,0,0);x.globalCompositeOperation='source-over';return COAT[k]=cv;}
/* o {sit, back, head (up), ear (up), wag (-1 to 1), l, r (paws up), shut, tongue, col}: drawn with its feet at 0, 0, one dot = 1 */
function puppet(c,d,o){const im=coat(d.coat),dk=coat(d.coat,true);if(!im)return;const s=(x,y,w,h,dx,dy,i)=>c.drawImage(i||im,x,y,w,h,x-21+(dx||0),y-46+(dy||0),w,h);
 const up=o.sit?0:4,hd=-(o.head||0)-up,tail=(dx,dy)=>{for(let y=25;y<38;y++)s(35,y,7,1,dx+Math.round((o.wag||0)*Math.max(0,34-y)*0.4),dy);};
 if(o.sit){tail(0,0);s(5,21,30,26);s(35,38,3,9);if(o.l)s(13,37,7,8,0,-o.l);}
 else{if(!o.back)tail(-4,-10);s(12,34,9,13,-4,-3-(o.r||0),dk);s(21,34,10,13,4,-3-(o.l||0),dk);
  for(const [x,w,u] of[[12,9,o.l||0],[21,10,o.r||0]]){s(x,33,w,9,0,-up-u);s(x,36,w,11,0,-u);}s(12,21,19,14,0,-up);}
 /* the collar, in the dog's own colour */
 c.fillStyle=d.col;c.fillRect(-5,-23-up,11,2);if(!o.back){c.fillStyle='#ffe08a';c.fillRect(-1,-21-up,2,2);}
 if(o.back)tail(-17,-7);
 if(o.head>0)c.drawImage(im,14,21,17,1,-7,-25-up-o.head,17,o.head+1);
 const e=o.ear||0;if(e>1){s(10,10,3,9,0,hd);s(29,10,3,9,0,hd);}s(13,10,16,11,0,hd);s(7,1,29,9,0,hd);s(5,10,8,11,e>1?-1:0,hd-e);s(29,10,9,11,e>1?1:0,hd-e);
 if(o.back){for(let i=0;i<3;i++)c.drawImage(im,14,5,14,4,-7,-36+i*4+hd,14,4);return;}
 for(const x of[16,25]){if(o.shut){c.drawImage(im,18,10,2,4,x-21,-36+hd,2,4);c.fillStyle='#2a1a16';c.fillRect(x-21,-34+hd,2,1);}else{c.fillStyle='#ffffff';c.fillRect(x-21+(x>20?0:1),-36+hd,1,1);}}
 if(o.tongue){c.fillStyle='#3a1418';c.fillRect(-2,-29+hd,5,4);c.fillStyle='#f28a98';c.fillRect(-1,-29+hd,3,3);}}

MiniGames.titles.maxsit='Pearl, sit!';
MiniGames.register('maxsit',function(){
 const g={view:{minH:288},voice:V,rulebook:true,controls:'tap',clock:[0,22,19,18],cfg:{warm:1,rush:6},minWords:4,maxWords:6,title:'PEARL, SIT!',capX:376,
  card:{host:'Lady Wei',face:A+'face-ladywei.png',goal:'Listen to Lady Wei. Then tell Pearl what to do.'}};
 g.makeWords=function(list,ctx,opts){const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.cfg={warm:1,rush:[0,6,7,8][lv]};
  const ws=S.take(Object.keys(CMD),ctx,{only:w=>!!CMD[w.id],n:lv===1?4:6,month:4});return ws;};
 g.init=function(rt){this.rt=rt;S.preload([BG,LADY,TOWN('sis1'),TOWN('feng'),TOWN('liu')].concat(['dog-pearl','dog-tiger','dog-cloud','ball','glove','bowl','tea'].map(T),['bird','cat','chicken'].map(S.card)));
  this.dogs=(this.level===3?DOGS:DOGS.slice(0,1)).map(d=>Object.assign({},d,{x:440,z:2,q:[],ph:rnd(0,6),pose:'stand',face:-1,sq:0,hop:0,wag:1}));
  this.slots=[0,1,2];this.fin=new S.Finger(this);this.ph='gap';this.w=0.5;this.q=null;this.sc=null;this.mic=null;this.tok=0;this.fails=0;this.name=null;this.note=null;this.said=null;this.talk=null;this.nod=0;this.act=0;this.fx=[];this.glow=0;this.last='';this.press=null;
  this.mode=this.canHear()?'voice':'plates';this.small=false;this.list=Object.keys(CMD).filter(k=>rt.words.some(w=>w.id===k));this.onView(rt.vw);
  this.home(true);if(rt.offs)rt.offs.push(()=>this.hush());};

 /* ---------- can she talk here ---------- */
 g.hearing=function(){const H=window.Hear;if(window.TEST||this.rt.auto||micOff||!H||!H.listen)return false;try{return !!(H.can?H.can():H.ok);}catch(e){return false;}};
 g.canHear=function(){let own=false,down='';try{own=!!(window.Hear&&Hear.builtIn&&Hear.builtIn());down=window.Formats&&Formats.mic&&Formats.mic.down?Formats.mic.down():'';}catch(e){}return this.hearing()&&!down&&(own||String(location.protocol)!=='file:');};

 /* ---------- the places on the screen ---------- */
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),big=fl>=420;this.sh=big?104:80;const top=this.st=fl-6-this.sh;this.dy=S.shift(this.rt,70);
  this.yF=Math.max(247-this.dy,top-Math.round((top-(247-this.dy))*0.98));this.yN=top-6;this.zN=big?3:2;
  this.hb=this.zN>=4?3:2;this.fh=Math.round(Math.min(300,fl*0.7));this.fy=fl-5-this.fh;if(this.slots)this.dogs.forEach(d=>{if(!d.q.length)d.z=Math.min(d.z,this.zN);});this.lay();};
 g.lay=function(){const top=this.st,H=this.sh,voice=this.mode==='voice',x0=172,mini=!voice&&this.soft&&!micOff,tw=voice?136:mini?56:0,x1=634-(tw?tw+8:0),w=x1-x0,gap=6,rh=(H-gap)/2,o=[];
  this.tb=tw?{x:634-tw,y:top,w:tw,h:H}:null;
  if(this.level===3){const n=this.dogs.length,nw=(w-gap*(n-1))/n;this.dogs.forEach((d,i)=>o.push({n:i,s:d.n+',',x:x0+i*(nw+gap),y:top,w:nw,h:rh}));const k=this.list.length,cw=(w-gap*(k-1))/k;this.list.forEach((c,i)=>o.push({c,s:c+'!',x:x0+i*(cw+gap),y:top+rh+gap,w:cw,h:rh}));}
  else{const k=this.list.length,cols=Math.ceil(k/2),cw=(w-gap*(cols-1))/cols;this.list.forEach((c,i)=>o.push({c,s:call(this.dogs[0],c),x:x0+(i%cols)*(cw+gap),y:top+Math.floor(i/cols)*(rh+gap),w:cw,h:rh}));}
  this.pl=o;};
 g.setMode=function(m,soft){this.mode=m;if(soft)this.soft=true;this.press=null;this.lay();};
 g.yOf=function(z){return this.yF+(this.yN-this.yF)*Math.max(0,Math.min(1.1,(z-1)/(this.zN-1)));};

 /* ---------- a question ---------- */
 g.home=function(now){const n=this.dogs.length;this.dogs.forEach((d,j)=>{const i=this.slots[j];d.hx=n>1?[272,402,532][i]:440;d.hz=n>1?[this.hb*0.75,this.hb,this.hb*0.75][i]:this.hb;if(now){d.x=d.hx;d.z=d.hz;}else this.go(d,[[d.hx,d.hz,300]],()=>{d.pose='stand';});});};
 g.next=function(){const rt=this.rt,t=rt.nextTurn();if(!t){this.ph='over';return;}const lv=this.level;let ks=FOR[t.word.id].filter(k=>k!==this.last);if(!ks.length)ks=FOR[t.word.id];
  const k=t.demo?FOR[t.word.id][0]:pick(ks),sit=SIT[k];this.last=k;const ok=lv===1?[t.word.id]:sit.ok.filter(c=>this.list.includes(c)),d=lv===3&&!t.demo?pick(this.dogs.filter(o=>o!==this.dog||Math.random()<0.4)):this.dogs[0];this.dog=d;
  this.q={k,ok,best:t.word.id,d,line:d.he?sit.h:sit.s,tries:0};this.name=lv===3?null:d;this.glow=0;this.fails=Math.min(this.fails,1);this.said=null;
  if(lv===3)this.slots=shuffle(this.slots);this.home();this.scene(k,d);this.ph='set';this.w=0.75;};
 g.parts=function(){const q=this.q,o=[];if(this.level===3)o.push([V,look(q.d)]);o.push([V,q.line]);if(this.level===1)o.push([V,tell(q.d,q.best)]);return o;};
 g.lines=function(){const q=this.q,o=[];if(this.level===3)o.push(look(q.d));two(q.line).forEach(s=>o.push(s));if(this.level===1)o.push(tell(q.d,q.best));return o;};
 g.ask=function(){const rt=this.rt;this.ph='ask';this.act=0;this.talk=null;this.nod=0.3;S.speak(rt,this.parts(),rt.turn&&(rt.turn.slow||rt.dir.slow));};
 g.live=function(){const t=this.rt.turn;return this.ph==='ask'&&!!t&&!t.done&&!this.rt.noMore&&!(this.rt.lockT>0);};
 g.onHear=function(){if(this.live()&&!this.mic)S.speak(this.rt,this.parts(),this.rt.dir.slow);};
 g.onHint=function(){if(!this.live()||this.mic)return;this.rt.hint();this.glow=9;S.speak(this.rt,this.parts(),true);};

 /* ---------- her voice ---------- */
 g.hush=function(){const m=this.mic;this.mic=null;this.tok++;if(m){clearInterval(m.iv);if(m.api)try{m.api.stop(true);}catch(e){}}};
 g.listen=function(){const rt=this.rt;if(!this.live())return;if(this.mic){if(this.mic.st==='on'&&this.mic.api)try{this.mic.api.stop();}catch(e){}return;}
  if(!this.hearing()){this.toPlates('unsupported');return;}
  /* his voice stops: the microphone must not hear it */
  rt.sayId=(rt.sayId|0)+1;rt.speaking=0;rt.talkT=0.06;try{window.Snd&&Snd.stop&&Snd.stop();}catch(e){}
  const id=++this.tok,m=this.mic={st:'open',t:0,api:null,heard:''},mine=()=>this.tok===id&&this.mic===m&&!rt.dead;this.note=null;
  /* she paused, closed the game or put the phone away: the drawing stops then, so a slow timer looks */
  m.iv=setInterval(()=>{if(!mine()){clearInterval(m.iv);return;}if(rt.dead||rt.paused||rt.state!=='play'||document.hidden)this.hush();},120);
  const all=[];this.dogs.forEach(d=>this.list.forEach(c=>all.push(call(d,c))));
  const api=Hear.listen({choices:all,
   listening:()=>{if(mine()){m.st='on';Sound.pop();}},thinking:()=>{if(mine())m.st='think';},
   heard:s=>{if(mine())m.heard=String(s||'');},
   fits:(gs,final)=>{if(!mine())return false;const r=this.judge(gs,final);return !!r&&(final||r.fine);},
   done:r=>{if(!mine())return;const hold=this.hand;this.hush();this.heardIt(r||{},hold);}});
  if(mine())m.api=api;else if(api)try{api.stop(true);}catch(e){}};
 /* what she said, out of every guess. {c, d, fine}: a command and a dog; {who: 1}: a command, but no name; null: not clear.
    Any guess with a fitting command helps her; a wrong one has to stand in the best guess, as a whole word, alone */
 g.judge=function(gs,final){const q=this.q,sets=gs.map(s=>Hear.norm(s).split(' ').map(w=>SAME[w]||w)),cmds=ws=>ws.filter(w=>this.list.includes(w)),like=(ws,s)=>ws.some(w=>s.split(' ').includes(w));let c=null;if(!sets.length)return null;
  for(const ws of sets){const k=cmds(ws).find(w=>q.ok.includes(w));if(k){c=k;break;}}
  if(!c&&final){const top=cmds(sets[0]).filter((w,i,a)=>a.indexOf(w)===i);if(top.length===1)c=top[0];else if(!top.length&&!sets.some(ws=>cmds(ws).length))c=q.ok.find(k=>sets.some(ws=>ws.length<4&&like(ws,CMD[k])))||null;}
  if(!c)return null;if(this.dogs.length<2)return {c,d:q.d,fine:q.ok.includes(c)};
  const has=(d,ws)=>ws.includes(d.n.toLowerCase())||like(ws,d.like);let d=sets.some(ws=>has(q.d,ws))?q.d:null;if(!d&&final){const o=this.dogs.filter(x=>has(x,sets[0]));if(o.length===1)d=o[0];}
  if(!d)return final?{who:1}:null;return {c,d,fine:d===q.d&&q.ok.includes(c)};};
 g.heardIt=function(r,hold){const rt=this.rt,gs=(r.guesses&&r.guesses.length?r.guesses:r.text?[r.text]:[]).slice(),err=r.error;
  /* some phones only open the microphone when the finger lifts: try once more then, before believing "not allowed" */
  if(HARD[err]&&hold&&!this.again&&rt.hand){this.again=1;return;}
  if(HARD[err]){this.toPlates(err);return;}
  let k=gs.length?this.judge(gs,true):null;if(!k&&r.choice>=0){const n=this.list.length;k={d:this.dogs[Math.floor(r.choice/n)],c:this.list[r.choice%n]};}
  if(k&&k.c){this.fails=0;this.said={s:'"'+(gs[0]||call(k.d,k.c))+'"',t:2.4};if(this.mode==='plates'){this.soft=false;this.setMode('voice');}this.obey(k.d,k.c);return;}
  this.fails++;Sound.boing();this.q.d.tilt=0.9;
  if(this.fails>=2&&this.mode==='voice'){this.setMode('plates',true);this.tell('Never mind. Pick the words this time!',3);return;}
  this.tell(k&&k.who?'Who? Say the name, too!':gs[0]?'I heard "'+String(gs[0]).slice(0,22)+'". Again!':"I didn't hear you. Again!",3);};
 g.toPlates=function(err){micOff=err||'broken';this.hush();this.soft=false;this.setMode('plates');this.tell(window.Hear&&Hear.why?Hear.why(micOff,'Pick the words.'):'Pick the words.',3.6);};
 g.tell=function(s,t){this.note={s,t:t||2.4};};

 /* ---------- Pearl does it ---------- */
 g.obey=function(d,c){const rt=this.rt,q=this.q,t=rt.turn;if(!t||t.done)return;const y=()=>Math.max(96,this.yOf(d.z)-46*d.z);this.note=null;this.did=c;this.actor=d;this.name=this.level===3?null:this.dogs[0];
  if(d===q.d&&q.ok.includes(c)){rt.fxRight(d.x,y());if(t.special)rt.fxHearts(d.x,y()-8);rt.test(c,true);rt.endTurn();this.glow=0;this.ph='good';this.w=2.5;this.perform(d,c,true);this.then=()=>{this.talk=null;this.ph='gap';this.w=0.1;};this.praise=0.7;return;}
  rt.fxWrong(d.x,y());q.tries++;const who=d!==q.d;this.perform(d,c,false);this.ph='bad';this.w=1.7;this.talk=who?thats(d):oh(d,c);this.nod=0.3;S.speak(rt,[[V,this.talk]]);if(!t.missed)rt.markMiss();if(q.tries>1)this.glow=9;
  this.then=()=>{this.talk=null;this.home();this.scene(q.k,q.d,true);this.ph='set';this.w=0.7;};};
 g.onTimeUp=function(turn){const q=this.q;this.hush();this.press=null;this.fin.stop();this.rt.endTurn(turn);this.talk=LATE;this.nod=0.3;this.ph='late';this.w=2.6;this.did=q.best;this.actor=q.d;this.show=call(q.d,q.best);this.wait=0;S.speak(this.rt,[[V,LATE],[HER,this.show]]);this.then=()=>{this.show=null;this.talk=null;this.ph='good';this.w=2;this.perform(q.d,q.best,true);this.then=()=>{this.ph='gap';this.w=0.1;};};};

 /* ---------- the dogs move ---------- */
 g.go=function(d,path,then,run){d.q=path.map(p=>p.slice());d.then=then||null;d.run=!!run;d.pose='move';d.back=false;d.shut=false;d.wet=0;};
 g.woof=function(d,s){this.fx=this.fx.filter(f=>f.d!==d);this.fx.push({k:'woof',d,s:s||'Woof!',t:0,l:0.9});Sound.tone(330,0.09,'sawtooth',0.06,170);Sound.tone(300,0.1,'sawtooth',0.05,150,0.14);d.sq=0.2;};
 g.dust=function(x,y,n,z){for(let i=0;i<n;i++)this.fx.push({k:'dust',x:x+rnd(-14,14)*z/2,y:y-rnd(0,5),vx:rnd(-34,34),r:rnd(3,6)*z/2,t:0,l:rnd(0.35,0.6)});};
 g.perform=function(d,c,ok){const sc=this.sc,sp=1,y=this.yOf(d.z);d.did=c;d.dt=0;d.tilt=0;d.shut=false;const near=[this.level===3?Math.max(400,Math.min(500,d.hx)):Math.max(400,Math.min(470,d.x)),this.zN,300];
  if(sc){sc.res=ok?'good':'bad';sc.rt=0;sc.c=c;sc.mine=d===this.q.d;}
  /* into the pond she goes */
  if(sc&&sc.k==='pond'&&sc.mine&&!ok){this.go(d,[[sc.px,1,c==='run'?330:170]],()=>{d.wet=1;d.pose='stand';this.woof(d,'Splash!');Sound.boing();for(let i=0;i<16;i++)this.fx.push({k:'drop',x:d.x+rnd(-20,20),y:this.yF-26,vx:rnd(-60,60),vy:rnd(-130,-60),t:0,l:rnd(0.5,0.9)});},c==='run');return;}
  if(c==='sit'){d.q=[];d.pose='sit';d.sq=0.3;this.dust(d.x,y,3,d.z);Sound.place();}
  else if(c==='stop'){d.q=[];d.pose='stop';d.sq=-0.12;d.skid=0.5;this.dust(d.x,y,12,d.z);Sound.brake();}
  else if(c==='wait'){d.q=[];d.pose='wait';d.sq=0.1;Sound.place();}
  else if(c==='come'){this.go(d,sc&&sc.k==='hot'&&!ok&&sc.mine?[[sc.bx+40+this.zN*4,this.zN-0.2,300]]:[near],()=>{d.pose='sit';d.sq=0.3;d.lick=1.4;if(ok)this.rt.fxHearts(d.x,this.yOf(d.z)-46*d.z+8);this.woof(d);},true);}
  else if(c==='go'){const to=sc&&sc.go&&ok?sc.go:[d.x<430?600:300,1];this.go(d,[[to[0],to[1],150]],()=>{d.pose='stand';d.back=!ok;if(ok){d.lick=1;this.woof(d);}});d.back=true;}
  else{const to=sc&&sc.go&&ok?sc.go:null,a=d.x>430?-1:1,cat=sc&&sc.k==='cat'&&sc.mine;this.go(d,cat?[[sc.x,1.9,360],[sc.x>430?606:256,1.7,360]]:to?[[to[0],to[1],330]]:[[430+a*150,1.6,380],[430-a*140,2.1,400],[430+a*120,1.5,400]],()=>{d.pose='stand';d.lick=1;this.woof(d);},true);}};

 /* ---------- what is going on ---------- */
 g.scene=function(k,d,again){const sc=this.sc={k,d,t:0,p:0,res:null,rt:0},all=this.level===3,left=all?Math.random()<0.5:d.hx>430;sc.hx=all?430:d.hx;sc.bx=all?338:d.hx-38-17*this.hb;const twin=this.dogs.find(o=>o!==d);
  if(k==='far'){for(const o of twin?[d,twin]:[d])this.go(o,[[o===d?(this.level===3?d.hx:560):o.hx,1,260]],()=>{o.pose='stand';});}
  if(k==='food'&&this.level<3)this.go(d,[[520,this.hb*0.75,230]],()=>{d.pose='stand';});
  if(k==='ball'){sc.x=left?320:590;sc.go=[sc.x,1.3];}
  if(k==='bird'){sc.x=left?330:575;sc.go=[sc.x,1.4];}
  if(k==='over'){sc.go=[576,1.15];}
  if(k==='pond'){sc.px=Math.max(350,Math.min(560,d.hx));this.go(d,[[sc.px,1,260]],()=>{d.pose='stand';d.back=true;});}
  if(k==='tea')sc.x=720;if(k==='cat')sc.x=all?(left?337:467):left?330:580;if(!again&&(k==='bird'||k==='ball'))Sound.pop();};
 /* before she has said anything: how each dog behaves, so that something is always about to happen */
 g.mood=function(d,dt){const sc=this.sc,t=this.rt.t;if(d.q.length||!sc||sc.res||this.ph==='gap')return;const me=d===sc.d||(this.level===3&&d===this.dogs[(this.dogs.indexOf(sc.d)+1)%3]);d.mood='';if(!me)return;
  if(sc.k==='tired'){d.mood='tired';d.pose='stand';}
  else if(sc.k==='paint'||sc.k==='glove'||sc.k==='ball'||sc.k==='bird'){d.mood='wild';if(!(d.jt>0)){d.jt=rnd(0.5,0.9);const big=sc.k==='paint'||sc.k==='glove',w=big?46:16;this.go(d,[[Math.max(260,Math.min(600,d.hx+(d.x>d.hx?-1:1)*rnd(w*0.6,w))),d.hz,big?190:90]],()=>{d.pose='stand';});}}
  else if(sc.k==='far'){if(!(d.jt>0)){d.jt=rnd(1.4,2.4);this.go(d,[[Math.max(260,Math.min(610,d.x+rnd(-60,60))),1,60]],()=>{d.pose='stand';d.back=Math.random()<0.5;});}}
  else if(sc.k==='tea'||sc.k==='cat'||sc.k==='hot'){d.mood='keen';}
  else if(sc.k==='pond'){d.mood='keen';d.back=(t%3.4)<2.3;}
  if(d.jt>0)d.jt-=dt;};
 g.stepScene=function(dt){const sc=this.sc,rt=this.rt;if(!sc)return;sc.t+=dt;const lf=S.left(rt);if(lf!=null&&!sc.res)sc.p=1-lf;else if(rt.turn&&rt.turn.demo&&!sc.res)sc.p=Math.min(0.6,sc.p+dt*0.12);if(sc.res)sc.rt+=dt;const d=sc.d,act=this.actor||d;
  if(sc.k==='tea'){const wantX=sc.res==='good'?-120:sc.res==='bad'?(sc.mine?Math.min(600,d.hx+58+30*this.hb):640):680-Math.min(1,sc.p*1.05)*(680-sc.hx-60-30*this.hb);const v=sc.res==='good'?230:sc.res?300:150;sc.vx=0;if(Math.abs(wantX-sc.x)>1){const m=Math.max(-v*dt,Math.min(v*dt,wantX-sc.x));sc.x+=m;sc.vx=m/dt;}
   if(sc.res==='bad'&&!sc.bell){sc.bell=1;Sound.brake();}
   if(sc.res==='bad'&&!sc.dust&&sc.x<d.hx+140||!sc.mine&&sc.rt>0.2){sc.dust=1;this.dust(sc.x-30,this.yN,10,2);}}
  if(sc.k==='cat'&&sc.res&&sc.rt>0.25){sc.x+=dt*(sc.x>430?1:-1)*(sc.res==='bad'?300:90);}
  if(sc.k==='ball'){if(!sc.res)sc.roll=sc.x+Math.sin(sc.t*1.6)*22;else if(act.did==='run'||act.did==='go'){if(sc.res==='good'&&!d.q.length&&sc.rt>0.4&&!sc.got){sc.got=1;this.go(d,[[430,this.zN-0.5,330]],()=>{d.pose='sit';d.sq=0.2;},true);}}}
  if(sc.k==='bird'&&sc.res==='good'&&sc.rt>0.5)sc.fly=(sc.fly||0)+dt;
  if(sc.k==='hot'){if(sc.res==='good'&&sc.rt>1.05&&!sc.eat){sc.eat=1;this.go(d,[[sc.bx+38+this.zN*4,this.zN-0.2,190]],()=>{d.pose='eat';});}
   if(sc.res==='bad'&&sc.mine&&!sc.ow&&sc.rt>0.7){sc.ow=1;if(sc.c==='come'){this.woof(d,'Ow!');this.go(d,[[sc.bx+120,1.6,300]],()=>{d.pose='stand';},true);}}}
  if(sc.k==='paint'&&sc.res&&sc.rt>0.55&&!sc.snap&&sc.mine){sc.snap=1;Sound.place();sc.shot={ok:sc.res==='good',pose:act.did,d:act};}
  if(sc.k==='glove'&&sc.res==='good'&&!sc.drop&&!d.q.length&&sc.rt>0.8){sc.drop=1;Sound.place();}};
 g.stepDog=function(d,dt){const sp=Math.max(0.9,this.rt.speed());d.t=(d.t||0)+dt;d.dt=(d.dt||0)+dt;d.sq*=Math.pow(0.002,dt);if(d.tilt>0)d.tilt-=dt;if(d.skid>0)d.skid-=dt;if(d.lick>0)d.lick-=dt;
  if(d.q.length){const p=d.q[0],k=Math.max(0.55,d.z/2),dx=p[0]-d.x,dy=(p[1]-d.z)*90,ds=Math.hypot(dx,dy),m=p[2]*k*sp*dt;d.ph+=dt*(d.run?15:11);if(Math.abs(dx)>4)d.lean=dx>0?1:-1;else d.lean=0;
   if(d.run&&Math.random()<dt*16)this.dust(d.x-(d.lean||0)*10,this.yOf(d.z),1,d.z);
   if(ds<=m){d.x=p[0];d.z=p[1];d.q.shift();if(!d.q.length){d.lean=0;d.run=false;d.back=false;d.pose='stand';d.sq=0.18;const f=d.then;d.then=null;if(f)f();}}else{d.x+=dx/ds*m;d.z+=dy/ds*m/90;}}
  else this.mood(d,dt);};

 /* ---------- her finger ---------- */
 g.at=function(x,y){return this.pl.find(b=>P.inBox(b,x,y,3));};
 g.onDown=function(x,y){if(!this.live())return false;const b=this.tb;
  if(b&&P.inBox(b,x,y,4)){this.press='talk';this.held=0;this.again=0;if(this.rt.isAuto())this.pretend();else this.listen();this.hand=true;return true;}
  const k=this.at(x,y);if(!k||this.mic)return false;this.press=k;if(this.mode==='voice'&&!this.rt.isAuto()){this.again=0;this.listen();this.hand=true;}else Sound.pick();return true;};
 g.onMove=function(x,y){const k=this.press;if(k&&k!=='talk'&&this.mode!=='voice'&&!P.inBox(k,x,y,12))this.press=null;};
 g.onUp=function(x,y,cancel){const k=this.press;this.press=null;this.hand=false;if(cancel||!k)return;
  if(this.again===1&&!this.mic&&this.live()){this.again=2;this.listen();return;}
  if(k==='talk'||this.mode==='voice'){if(this.mic&&this.held>0.5)this.mic.let=0;return;}
  this.choose(k);};
 g.choose=function(k){if(!this.live()||this.mic)return;if(k.n!=null){this.name=this.dogs[k.n];Sound.place();S.speak(this.rt,[[HER,this.name.n]]);return;}
  if(!this.name){this.tell('Who? Pick a name first.',2);Sound.boing();return;}
  const d=this.name,s=call(d,k.c);this.said={s,t:2};const id=(this.obeyId=(this.obeyId|0)+1);S.speak(this.rt,[[HER,s]]);this.ph='say';this.w=0.35;this.then=()=>{if(id===this.obeyId){this.ph='ask';this.obey(d,k.c);}};};
 /* the example: a finger holds the button, and we hear how it is said */
 g.pretend=function(){const q=this.q,s=call(q.d,q.best);this.said={s,t:2.4};S.speak(this.rt,[[HER,s]]);this.ph='say';this.w=0.4;this.then=()=>{this.ph='ask';this.obey(q.d,q.best);};};
 g.targets=function(){if(!this.live())return [];const o=[];if(this.tb)o.push(Object.assign({id:'talk'},this.tb));if(this.mode==='plates'&&!this.mic)this.pl.forEach((b,i)=>o.push({id:'p'+i,x:b.x,y:b.y,w:b.w,h:b.h}));return o;};
 g.pick=function(id){if(id==='talk'){this.again=0;this.listen();}else{const k=this.pl[+id.slice(1)];if(k)this.choose(k);}};
 g.onAct=function(){if(this.live()&&this.mode==='voice')this.listen();};

 /* ---------- time ---------- */
 g.update=function(dt){const rt=this.rt,m=this.mic;S.toastStep(this,dt);if(this.nod>0)this.nod-=dt;if(this.note&&(this.note.t-=dt)<=0)this.note=null;if(this.said&&(this.said.t-=dt)<=0)this.said=null;if(this.press)this.held=(this.held||0)+dt;if(this.glow>0&&this.ph==='ask')this.glow-=dt;
  this.fx.forEach(f=>{f.t+=dt;if(f.vx)f.x+=f.vx*dt;if(f.vy){f.y+=f.vy*dt;f.vy+=320*dt;}});this.fx=this.fx.filter(f=>f.t<f.l);
  /* the clock waits while the phone listens and thinks */
  if(m){rt.talkT=Math.max(rt.talkT,0.06);m.t+=dt;if(m.let!=null&&m.st==='on'&&(m.let+=dt)>2.5&&m.api){m.let=null;try{m.api.stop();}catch(e){}}
   if(this.mic===m&&m.t>14){this.hush();this.heardIt({});}}
  if(rt.isAuto()&&m)this.hush();if(rt.auto&&this.mode==='voice')this.setMode('plates');
  this.dogs.forEach(d=>this.stepDog(d,dt));if(!m)this.stepScene(dt);
  if(this.praise>0&&(this.praise-=dt)<=0){this.talk=good(this.actor);this.nod=0.3;S.speak(rt,[[V,this.talk]]);}
  if(this.ph==='gap'){this.w-=dt;if(this.w<=0)this.next();}
  else if(this.ph==='set'){this.w-=dt*Math.max(1,rt.speed());if(this.w<=0&&(this.w<-1.2||this.level<3||!this.dogs.some(d=>d.q.length&&Math.abs(d.q[0][0]-d.x)>40)))this.ask();}
  else if(this.ph==='say'){rt.talkT=Math.max(rt.talkT,0.06);if((this.w-=dt)<=0&&!(rt.talkT>0.07)){const f=this.then;this.then=null;f&&f();}}
  else if(this.ph==='good'||this.ph==='bad'||this.ph==='late'){this.w-=dt*(this.ph==='good'?Math.max(1,rt.speed()):1);if(this.w<=0&&!(rt.talkT>0)&&!(this.praise>0)){const f=this.then;this.then=null;f&&f();}}
  this.auto(dt);this.fin.step(dt);};
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(f.busy()||rt.talkT>0||!this.live())return;this.act+=dt;if(this.act<(rt.turn.demo?0.8:0.6))return;this.act=0;const q=this.q,mid=b=>[b.x+b.w/2,b.y+b.h/2];
  const tap=(b,w)=>{if(!f.x||f.y<this.st-60){f.x=400;f.y=this.st-20;}f.go([mid(b).concat(w||0.14)],null,rt.turn.demo?420:620);};
  if(this.mode==='voice'){tap(this.tb,0.9);return;}
  if(!this.plan2||this.plan2.q!==q){const bad=!!(rt.auto&&rt.err&&!rt.turn.demo&&Math.random()<rt.err),no=this.list.filter(c=>!q.ok.includes(c));this.plan2={q,c:bad?pick(no):q.best,d:q.d};}
  const p=this.plan2;if(this.level===3&&this.name!==p.d){tap(this.pl.find(b=>b.n===this.dogs.indexOf(p.d)));return;}tap(this.pl.find(b=>b.c===p.c));this.plan2=null;};

 /* ---------- the picture ---------- */
 g.drawDog=function(c,d,t){const sc=this.sc,z=d.z*(this.level===3?d.n==='Pearl'?0.82:1.06:1),y=this.yOf(d.z)-(d.wet?22:0),mv=d.pose==='move',o={},m=d.mood,q=d.ph;let hop=0,rot=0,sq=d.sq,dx=0;
  if(mv){hop=Math.abs(Math.sin(q))*(d.run?7:3.5);o.l=Math.max(0,Math.round(Math.sin(q)*(d.run?5:3)));o.r=Math.max(0,Math.round(-Math.sin(q)*(d.run?5:3)));o.ear=d.run?1+Math.round(Math.abs(Math.sin(q))*3):Math.round(Math.abs(Math.sin(q)));o.wag=Math.sin(t*12);o.back=d.back;rot=(d.lean||0)*(d.run?0.13:0.05);if(m==='tired'){o.shut=1;}o.tongue=d.run&&!d.back;}
  else if(d.pose==='sit'){o.sit=1;o.wag=Math.sin(t*14);o.head=Math.sin(t*3)>0.4?1:0;o.ear=d.dt<0.3?2:0;o.tongue=1;}
  else if(d.pose==='stop'){o.ear=2;o.wag=0;rot=d.skid>0?-0.12*(d.lean||1):0;dx=d.skid>0?Math.sin(t*70)*1.5:0;}
  else if(d.pose==='wait'){o.l=5+(Math.sin(t*5)>0?1:0);o.ear=1;o.wag=0;o.head=1;}
  else if(d.pose==='eat'){o.head=Math.sin(t*16)>0?-3:-1;o.wag=Math.sin(t*16);o.shut=1;}
  else{const fast=m==='wild'||m==='keen';o.back=d.back;o.wag=Math.sin(t*(fast?15:m==='tired'?2:7)+q);o.head=m==='tired'?-2+Math.round(Math.sin(t*2)*0.6):Math.sin(t*(fast?9:3)+q)>0.3?1:0;o.ear=m==='keen'?2+(Math.sin(t*18)>0?1:0):0;
   if(m==='tired'){o.shut=Math.sin(t*1.7)>-0.7;o.tongue=1;sq+=Math.sin(t*4)*0.03;}if(m==='wild')hop=Math.max(0,Math.sin(t*9+q))*4;if(m==='keen'){dx=Math.sin(t*34)*0.8;if(sc&&!sc.res){rot=sc.k==='cat'?(sc.x>d.x?0.06:-0.06):0;}}}
  if(!o.shut&&(t*0.7+q)%3<0.09)o.shut=1;if(d.lick>0)o.tongue=1;if(d.tilt>0)rot=0.2*Math.sin(Math.min(1,d.tilt*2.4)*1.57);
  if(d.wet){sq=0;hop=Math.sin(t*5)*1.5;o.back=false;o.tongue=0;o.ear=2;}
  const far=z<1.2?0.85:1;if(!d.wet)S.blob(c,d.x,y-1,(o.sit?18:13)*z*(1-hop*0.03),0.3*far);
  c.save();c.imageSmoothingEnabled=false;if(d.wet){c.beginPath();c.rect(d.x-60,0,120,y-15*z);c.clip();}c.translate(Math.round((d.x+dx*z/2)*2)/2,Math.round((y-hop*z*0.6)*2)/2);if(rot)c.rotate(rot);c.scale(z*(1+sq*0.7),z*(1-sq));puppet(c,d,o);c.restore();
  if(d.wet){c.lineWidth=2;c.strokeStyle='#e4f6f6';for(let i=0;i<2;i++){const k=((t*0.8)+i/2)%1;c.globalAlpha=(1-k)*0.9;c.beginPath();c.ellipse(d.x,y-15*z,(14+k*16)*z,(3+k*4)*z,0,0,7);c.stroke();}c.globalAlpha=1;c.lineWidth=1;return;}
  /* what shows from far away what he is doing */
  if(d.pose==='move'&&d.run&&d.lean){for(let i=0;i<4;i++){const l=(12+((i*37+Math.floor(t*14)*13)%16))*z/2;c.globalAlpha=0.85;R(c,d.x-d.lean*(24*z+6)-(d.lean>0?l:0),y-(12+i*9)*z+3,l,2,'#ffffff');c.globalAlpha=1;}}
  if(d.pose==='wait'&&d.dt>0.15){const n=1+Math.floor(d.dt*3)%3,x=d.x+20*z,yy=y-46*z;panel(c,x,yy,38,20,'#ffffff');for(let i=0;i<n;i++)R(c,x+7+i*10,yy+7,5,5,INK);}
  if(d.pose==='stop'&&d.dt<1.4){const x=d.x+19*z,yy=y-48*z-Math.max(0,0.2-d.dt)*30;for(const [a,b] of[[0,7],[8,0],[15,8]]){R(c,x+a-1,yy+b-1,5,11,INK);R(c,x+a,yy+b,3,9,GOLD);}}
  if(m==='tired'&&!this.sc.res&&!mv){const k=(t*0.8)%1;c.globalAlpha=1-k;step(c,d.x+(14+k*12)*z,y-(25+k*6)*z,5+k*7,4+k*5,'#ffffff');c.globalAlpha=1;}};
 g.drawScene=function(c,t,front){const sc=this.sc;if(!sc)return;const d=sc.d,hb=this.hb,u=hb/2,all=this.level===3,yM=this.yOf(hb),card=(id,x,y,z,flip,rot)=>{const im=pic(S.card(id));if(!im)return;c.save();c.imageSmoothingEnabled=false;c.translate(Math.round(x),Math.round(y));if(rot)c.rotate(rot);c.scale(flip?-z:z,z);c.drawImage(im,-24,-48);c.restore();},thing=(id,x,y,z,rot)=>{const im=pic(T(id));if(!im)return;c.save();c.imageSmoothingEnabled=false;c.translate(Math.round(x),Math.round(y));if(rot)c.rotate(rot);c.scale(z,z);c.drawImage(im,-24,-46);c.restore();},man=(id,row,x,y,z,go,dy)=>{const im=pic(TOWN(id));if(im){c.imageSmoothingEnabled=false;c.drawImage(im,(go?Math.floor(t*7)%4:0)*48,row*64,48,64,Math.round(x-24*z),Math.round(y-64*z-(dy||0)),48*z,64*z);}};
  const k=sc.k;
  /* a maid with the hot tea: she sees only her tray */
  if(k==='tea'&&front){const y=this.yN+1,mv=Math.abs(sc.vx||0)>4,b=mv?Math.round(Math.sin(t*14)):0,hit=sc.res==='bad'&&sc.dust&&sc.mine,q=Math.min(1,Math.max(0,sc.rt-0.35)*3);S.blob(c,sc.x,y-3,30*u,0.3);man('sis1',1,sc.x,y,2*u,mv,0);
   const x=sc.x-26*u,h=y-50*u+b;if(!hit){R(c,x-22*u,h,44*u,4*u,INK);R(c,x-21*u,h+u,42*u,2*u,'#a8482f');thing('tea',x,h+1,0.72*u);}else{thing('tea',x-14*u-q*20,h+(y-h)*q,0.72*u,-1.5*q);if(q===1){c.fillStyle='#b9803c';c.beginPath();c.ellipse(x-34*u-q*20,y+1,20*u,4*u,0,0,7);c.fill();}}}
  if(k==='cat'&&front===all){const run=sc.res&&sc.rt>0.25,h=run?Math.abs(Math.sin(sc.t*12))*12:0,y=all?this.yN-2:yM-4;if(sc.x>180&&sc.x<740){S.blob(c,sc.x,y-2,26*u,0.3);card('cat',sc.x,y-h+2,1.5*u,sc.x>d.x,run?(sc.x>430?0.1:-0.1):0);}}
  if(k==='hot'&&front){const x=sc.bx,y=this.yN+4;S.blob(c,x,y-4,30,0.3);thing('bowl',x,y,1.5);}
  if(k==='food'&&front){const x=250,y=this.yN+4;S.blob(c,x,y-3,34,0.3);for(const [f,a,b,o] of[[INK,34,12,0],['#8f2f28',32,10,0],['#b8483a',25,7,-1]]){c.fillStyle=f;c.beginPath();c.ellipse(x,y-10+o,a,b,0,0,7);c.fill();}card('chicken',x,y-6,1);}
  if(k==='over'&&!front){const x=612,y=this.yF+3;P.shadow(c,x,y-2,11);man('feng',0,x,y,1,false,L.hopY(Math.max(0,Math.sin(t*2.4)-0.8)*1.5));card('chicken',x-20,y-10,0.5);}
  /* Master Liu and his silk frame, seen from behind */
  if(k==='paint'&&front===!all){const z=all?1:2*u,x=all?606:592+(u>1?-10:0),y=all?this.yF+3:yM-3,ex=x-27*z,busy=!sc.res;P.shadow(c,x,y-2,11*z);man('liu',1,x,y,z,false,busy&&Math.sin(t*9)>0.3?z:0);
   for(const a of[-9,8])R(c,ex+a*z,y-12*z,2.5*z,12*z,'#6b4028');R(c,ex-13*z,y-42*z,27*z,33*z,INK);R(c,ex-12*z,y-41*z,25*z,31*z,'#9a5f38');R(c,ex-9*z,y-38*z,19*z,25*z,'#efe0bc');R(c,ex-13*z,y-27*z,27*z,2.5*z,'#7c4a2c');}
  if(k==='glove'&&front){const im=pic(T('glove')),z=d.z;if(im){c.save();c.imageSmoothingEnabled=false;if(sc.drop)c.translate(d.x-34*z*0.9,this.yOf(z)-9*z);else c.translate(d.x,this.yOf(z)-(d.pose==='move'?Math.abs(Math.sin(d.ph))*4*z:0)-(d.pose==='sit'?20:24)*z);c.rotate(sc.drop?1.3:1.5+Math.sin(t*9)*0.08);c.scale(z*0.5,z*0.5);c.drawImage(im,-24,-26);c.restore();}}
  if(k==='ball'&&!front&&!sc.got){const x=sc.res?sc.x:sc.roll||sc.x,y=this.yOf(1.3);S.blob(c,x,y-1,16,0.3);const im=pic(T('ball'));if(im){c.save();c.translate(x,y-17*u);c.rotate(x/17/u);c.imageSmoothingEnabled=false;c.drawImage(im,-18*u,-18*u,36*u,36*u);c.restore();}}
  if(k==='ball'&&front&&sc.got){const z=d.z,y=this.yOf(z)-(d.pose==='move'?Math.abs(Math.sin(d.ph))*7*z*0.6:0),im=pic(T('ball'));if(im){c.imageSmoothingEnabled=false;const w=24*z*0.75;c.drawImage(im,Math.round(d.x-w/2),Math.round(y-(d.pose==='sit'?27:31)*z),w,w);}}
  if(k==='bird'&&!front){const f=sc.fly||0,h=f?f*150:Math.max(0,Math.sin(t*5))*9,x=sc.x+(f?f*170:Math.sin(t*0.9)*14),y=this.yOf(1.4);if(!f)S.blob(c,x,y-1,14,0.28);if(y-h>-60)card('bird',x,y-h,u,Math.sin(t*0.9)<0&&!f,f?Math.sin(t*30)*0.12:0);}};
 /* what Master Liu painted on his silk: Pearl sitting nicely, or a mess */
 g.drawShot=function(c){const sc=this.sc;if(!sc||!sc.shot)return;const k=Math.min(1,(sc.rt-0.6)*4);if(k<=0)return;const s=sc.shot,w=104,h=112,x=s.d.x<370?540:270,y=Math.round(this.yN-h+(1-k)*60);c.globalAlpha=k;c.save();c.translate(x,y+h/2);c.rotate(-0.05);R(c,-w/2,-h/2,w,h,INK);R(c,-w/2+1.5,-h/2,w-3,h,'#7d9a86');R(c,-w/2+7,-h/2+12,w-14,h-26,'#f4e8c8');
  for(const v of[-h/2-5,h/2-4]){R(c,-w/2-6,v,w+12,9,INK);R(c,-w/2-5,v+1,w+10,7,'#a8623a');R(c,-w/2-5,v+1,w+10,2,'#cf8a58');}
  /* a little bamboo, his red stamp, and the dog */
  c.strokeStyle='#8fa07a';c.lineWidth=2;c.beginPath();c.moveTo(-34,h/2-16);c.lineTo(-30,-h/2+20);c.stroke();c.fillStyle='#8fa07a';for(let i=0;i<5;i++){c.beginPath();c.ellipse(-25+(i%2)*-12,-h/2+24+i*9,7,2,i%2?0.5:-0.5,0,7);c.fill();}c.lineWidth=1;R(c,30,-h/2+17,9,9,'#c93a32');R(c,32,-h/2+19,2,5,'#f4e8c8');R(c,35,-h/2+19,2,5,'#f4e8c8');
  c.beginPath();c.rect(-w/2+7,-h/2+12,w-14,h-26);c.clip();
  for(let i=0;i<(s.ok?1:4);i++){c.save();c.globalAlpha=k*(s.ok?1:0.4);c.translate(s.ok?4:-22+i*15,h/2-17);c.scale(1.5,1.5);c.imageSmoothingEnabled=false;puppet(c,s.d,s.ok?{sit:s.pose==='sit',ear:s.pose==='stop'?2:0,l:s.pose==='wait'?5:0,tongue:1}:{ear:3,l:4});c.restore();}c.restore();c.globalAlpha=1;};
 g.mike=function(c,x,y,z,f){const r=(a,b,w,h,q)=>R(c,x+a*z,y+b*z,w*z,h*z,q||f);r(-3,-10,6,1);r(-4,-9,8,9);r(-3,0,6,1);r(-7,-4,1.5,5);r(5.5,-4,1.5,5);r(-6,1,2,2);r(4,1,2,2);r(-4,3,8,1.5);r(-1,4,2,3);r(-4,7,8,1.5);r(-2,-8,1.5,5,'rgba(255,255,255,0.6)');};
 g.button=function(c,t){const b=this.tb;if(!b)return;const m=this.mic,on=m&&m.st==='on',live=this.live(),dn=this.press==='talk'||m,y=b.y+(dn?3:0),cx=b.x+b.w/2,mini=b.w<80,z=mini?1.7:2.2,pulse=live&&!m&&!mini?0.5+0.5*Math.sin(t*5):0;
  if(pulse>0&&!(this.rt.talkT>0)){c.globalAlpha=0.35+0.4*pulse;step(c,b.x-3-pulse*2,b.y-3-pulse*2,b.w+6+pulse*4,b.h+6+pulse*4,GOLD);c.globalAlpha=1;}
  if(on){const k=(t*1.6)%1;c.globalAlpha=1-k;c.lineWidth=3;c.strokeStyle='#7ff0b8';c.strokeRect(b.x-k*7,b.y-k*7,b.w+k*14,b.h+k*14);c.lineWidth=1;c.globalAlpha=1;}
  panel(c,b.x,y,b.w,b.h-(dn?3:0),on?'#2f9e68':m?'#8a6a58':live||this.ph==='say'?RED:'#a8685c',{lip:on?'#a6f0c8':'#ff9c8c',foot:on?'#1c6a44':'#7c1f18',flat:!!dn});
  const my=y+(mini?b.h/2:b.h/2-8);if(m&&m.st==='think'){for(let i=0;i<3;i++)step(c,cx-22+i*17,my-4-Math.max(0,Math.sin(t*7-i*0.9))*6,10,10,'#fff4dc');}else this.mike(c,cx,my,z,'#fff4dc');
  if(on&&!mini)for(let i=0;i<4;i++){const h=8+Math.abs(Math.sin(t*(9+i*2.3)+i*1.7))*20;R(c,cx-30-i*8,my-h/2-3,4,h,'#d8ffe9');R(c,cx+26+i*8,my-h/2-3,4,h,'#d8ffe9');}
  if(!mini)text(c,!m?'Hold and say it!':m.st==='on'?'Listening...':m.st==='think'?'Hmm...':'...',cx,y+b.h-15,14,'#ffffff','center');};
 g.plates=function(c,t){const q=this.q,voice=this.mode==='voice',live=this.live(),hint=this.glow>0&&q&&this.ph==='ask',go=live&&!this.mic;/* one size of letters in a row */const fit=l=>{let z=voice?16:18;while(z>14&&l.some(b=>textW(c,b.s,z)>b.w-(b.n!=null?28:8)))z--;return z;},big=fit(this.pl.filter(b=>this.level<3||b.n!=null)),small=this.level===3?fit(this.pl.filter(b=>b.n==null)):0;
  for(const b of this.pl){const nm=b.n!=null,sel=nm&&this.name===this.dogs[b.n],lit=hint&&(nm?this.dogs[b.n]===q.d&&!sel:q.ok[0]===b.c||q.best===b.c),dn=this.press===b&&!voice,bad=!nm&&this.ph==='bad'&&this.did===b.c;
   if(lit){const a=2+Math.sin(t*7)*1.5;step(c,b.x-a-1,b.y-a-1,b.w+a*2+2,b.h+a*2+2,GOLD);}
   const fill=bad?'#ffd0c4':sel?'#ffe08a':lit?'#fff0a0':voice?'#f3ead2':'#fff4dc';
   if(voice&&!lit&&!bad){c.globalAlpha=0.94;step(c,b.x,b.y,b.w,b.h,INK);step(c,b.x+1.5,b.y+1.5,b.w-3,b.h-3,fill);c.globalAlpha=1;}else panel(c,b.x,b.y+(dn?2:0),b.w,b.h-(dn?2:0),fill,{flat:dn,foot:sel?'#d99a1c':P.FOOT});
   if(nm){step(c,b.x+9,b.y+b.h/2-7,10,10,INK);step(c,b.x+10,b.y+b.h/2-6,8,8,this.dogs[b.n].col);}
   const fs=nm||!small?big:small;c.globalAlpha=go||this.ph!=='ask'?1:0.6;text(c,b.s,b.x+b.w/2+(nm?7:0),b.y+b.h/2-1+(dn?2:0),fs,INK,'center');c.globalAlpha=1;}};
 g.draw=function(c,t){const rt=this.rt,fl=this.fl;if(rt.paused&&this.mic)this.hush();S.back(this,c,BG,{y:70,low:56});
  this.drawScene(c,t,false);this.dogs.slice().sort((a,b)=>a.z-b.z).forEach(d=>{this.drawDog(c,d,t);});
  this.fx.forEach(f=>{const k=f.t/f.l;if(f.k==='dust'){c.globalAlpha=0.75*(1-k);const r=f.r*(1+k);step(c,f.x-r,f.y-r-k*6,r*2,r*1.7,'#efe3b8');c.globalAlpha=1;}else if(f.k==='drop'){R(c,f.x-1,f.y-2,3,4,'#e4f6f6');R(c,f.x,f.y-1,1.5,2.5,'#7fc0d8');}});
  this.drawScene(c,t,true);
  if(this.dogs.length>1)this.dogs.forEach(d=>{if(!d.run&&!this.dogs.some(o=>o.z>d.z+0.4&&Math.abs(o.x-d.x)<34*o.z))plate(c,d.n,Math.round(d.x),Math.round(Math.min(this.st-21,this.yOf(d.z)+1)),{h:18,pad:12,flat:1,fill:'#fff4dc'});});
  this.fx.forEach(f=>{if(f.k==='woof'){const d=f.d,z=d.z,x=d.x-(d.x>500?1:-1)*(20*z+22),y=this.yOf(z)-42*z-f.t*8;plate(c,f.s,Math.max(200,Math.min(596,x)),Math.max(48,y),{fill:'#ffffff',h:21,z:15});}});
  this.drawShot(c);
  /* Lady Wei, close to us */
  const im=pic(LADY);if(im){const h=this.fh,w=h*im.naturalWidth/im.naturalHeight,x=Math.round(78-w/2-(w>170?6:0));if(this.fy+h<fl+4)S.blob(c,x+w/2,this.fy+h-6,w*0.36,0.32);if(h===400){c.imageSmoothingEnabled=false;c.drawImage(im,x,Math.round(this.fy-L.hopY(this.nod)));}else S.cover(c,im,x,this.fy-L.hopY(this.nod),w,h);this.dx=x+w*0.86;}
  this.plates(c,t);this.button(c,t);
  /* what he says */
  const by=Math.max(44,this.fy+(fl>440?10:0)),bx=Math.max(158,this.dx||158);
  if(this.talk)S.beside(c,rt,{x:bx,y:by,lines:two(this.talk).map(s=>({s})),shown:true,ty:15});
  else if(this.q&&(this.ph==='ask'||this.ph==='say'))S.beside(c,rt,{x:bx,y:by,lines:this.lines().map(s=>({s})),shown:rt.written(),p:S.left(rt),ty:15});
  /* what she says, over the button (or over the plates) */
  const tb=this.tb&&this.tb.w>80?this.tb:{x:226,w:0,y:this.st},tx=tb.x+tb.w/2,m=this.mic;
  if(m&&m.heard)P.say(c,'"'+m.heard.slice(0,26)+'"',tx,this.st-3,{t,quiet:1});else if(this.show)P.say(c,this.show,tx,this.st-3,{on:rt.speaking>0,t});else if(this.said)P.say(c,this.said.s,tx,this.st-3,{t,quiet:1,fill:'#fff8d6'});
  else if(this.note){const w=textW(c,this.note.s,14)+22,x=Math.max(176,Math.min(634-w,tx-w/2));panel(c,x,this.st-32,w,25,'#fff8d6');text(c,this.note.s,x+w/2,this.st-21,14,INK,'center');}
  this.fin.draw(c);};
 /* what the top bar counts: commands */
 g.countPic=(c,x,y)=>{S.cover(c,T('dog-pearl'),x-2,y,22,22);};
 /* every line this game can say, for the voice list (game/tools/minigame-lines.js) */
 g.allLines=function(){const o=[[V,LATE]],cs=Object.keys(CMD);for(const k in SIT){o.push([V,SIT[k].h]);if(SIT[k].s!==SIT[k].h)o.push([V,SIT[k].s]);}cs.forEach(c=>{o.push([V,tell(DOGS[0],c)]);o.push([V,oh(DOGS[0],c)]);o.push([V,oh(DOGS[1],c)]);});
  DOGS.forEach(d=>{o.push([V,look(d)],[V,thats(d)],[V,good(d)],[HER,d.n]);cs.forEach(c=>o.push([HER,call(d,c)]));});return o;};
 return g;
});
})();
