/* EnglishTown mini-game: The King Asks (October, the Great Hall of Ying, with King Zhuang). It is her place at court: every morning the
   king has things carried in and asks which one is better.
     - test    "Which sword is heavier?" She finds out with her own hand: hold a thing and lift it (a heavy one sinks), pull silk off its
               roll, knock on a bell, touch a pot, put the servant next to a horse, drive the little chariot along a road on the silk map.
               Testing takes time: the flame on the bronze stand burns down.
     - point   "I know!", then she points at one. Or: "They are the same."
     - say     first she says it aloud, then the three endings turn over: "is heavier than the other one."
     - why     the king wants it at once, or asks about the other one, and she gives the catch: "But it's too heavy."
   The court hums when she is right and coughs when she is wrong; three coughs (hearts) end the round. What a test shows is always what the
   right answer says. At least one question in five has two things that are the same.
   Levels: 1 two things, written, the endings show at once; 2 also three things ("the heaviest"), written in the first half, the endings hide
   until she has tried; 3 the same, only heard.
   ctx.special 'tworings' (story day 22): Old Bian's lane, two jade rings, three tests, and the only answer: "They are the same. I can't choose."
   Speech is never graded. Pictures: item-kingasks-* (tools/draft/ying/kingasks.py). Needs minigames.js, parts.js, stage.js. Offline.
   Parts of this file: words, the things, a round, a question, her hand, the clockwork, drawing. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic,rnd}=L,{R,step,text,textW,panel,INK,GOLD,TEAL,RED}=P;
const A='assets/october/',C='assets/characters/',I=n=>A+'item-'+n+'.png',K=n=>I('kingasks-'+n),HALL=A+'scene-hall.png',LANE=A+'scene-lane.png',HER='nar',KING='zhuang',BIAN='bian';

/* ---------------- words ----------------
   an adjective: which value it is about (ax), the high or the low end, its forms. "more" only for the long one */
const ADJ={long:{ax:'len',hi:1,er:'longer',est:'longest',op:'short'},short:{ax:'len',hi:0,er:'shorter',est:'shortest',op:'long'},heavy:{ax:'wt',hi:1,er:'heavier',est:'heaviest',op:'light'},
 light:{ax:'wt',hi:0,er:'lighter',est:'lightest',op:'heavy',id:'heavy'},loud:{ax:'snd',hi:1,er:'louder',est:'loudest',op:'quiet'},quiet:{ax:'snd',hi:0,er:'quieter',est:'quietest',op:'loud'},
 hot:{ax:'hot',hi:1,er:'hotter',est:'hottest',op:'cold'},cold:{ax:'hot',hi:0,er:'colder',est:'coldest',op:'hot'},tall:{ax:'hgt',hi:1,er:'taller',est:'tallest',op:'short'},
 dangerous:{ax:'dng',hi:1,er:'more dangerous',est:'most dangerous',op:'safe',long:1},safe:{ax:'dng',hi:0,er:'safer',est:'safest',op:'dangerous'}};
const isEr=a=>'is '+ADJ[a].er+' than the other one.',isEst=a=>'is the '+ADJ[a].est+'.',erOnly=a=>'is '+ADJ[a].er+'.',asAs=a=>'is as '+a+' as that one.';
/* the slips a Mandarin speaker really makes; never a form that is also right */
const slipEr=a=>[ADJ[a].long?'is '+a+' than the other one.':'is more '+a+' than the other one.',ADJ[a].long?'is dangerouser than the other one.':'is more '+ADJ[a].er+' than the other one.','is '+a+' than the other one.','than the other one '+ADJ[a].er+'.'];
const slipEst=a=>ADJ[a].long?['is the dangerousest.','is the more '+a+' of all.']:['is the most '+a+'.','is the most '+ADJ[a].est+'.'];
const slipAs=a=>['is as '+a+' than that one.','is as '+ADJ[a].er+' as that one.','is same '+a+' as that one.'];
const SAMELINE='They are the same.',SAMESLIP=['They are same.','They are as same.','They same.'];
/* a kind of thing. ax: what can be tested and asked; q: how the king asks about it; it: it or he; catch: what is wrong with the winner,
   [axis, high or low, what the king wants to do with it, the adjective] */
const KIND={
 sword:{n:'sword',ask:['long','short','heavy','light'],it:'it',th:[['black','The black sword'],['red','The red sword'],['gold','The gold sword']],
  want:[['wt',1,"Good! I'll carry it all day.",'heavy'],['len',0,"Good! I'll fight with it.",'long']],help:'Hold one and lift it.'},
 silk:{n:'silk',ask:['long','heavy'],it:'it',th:[['red','The red silk'],['blue','The blue silk'],['green','The green silk'],['yellow','The yellow silk']],
  want:[['wt',1,"Good! I'll wear it all summer.",'heavy'],['len',0,'Good! Make me a big robe.','long']],help:'Pull it down, or lift it.'},
 bell:{n:'bell',ask:['loud','heavy'],it:'it',th:[['l','The bell on the left'],['r','The bell on the right'],['m','The bell in the middle']],
  want:[['snd',1,'Good! Put it next to my bed.','loud'],['wt',1,"Good! I'll take it on my walk.",'heavy']],help:'Tap to knock. Hold to lift.'},
 pot:{n:'pot',ask:['hot','heavy'],it:'it',th:[['round','The round pot'],['square','The square pot'],['small','The small pot']],
  want:[['hot',1,"Good! I'll eat from it now.",'hot'],['wt',1,'Good! My little sister can carry it.','heavy']],help:'Tap to touch. Hold to lift.'},
 horse:{n:'horse',ask:['tall','loud'],it:'he',th:[['black','The black horse'],['white','The white horse'],['brown','The brown horse'],['grey','The grey horse']],
  want:[['snd',1,'Good! He can sleep in my room.','loud'],['hgt',1,'Good! He can live in my hall.','tall']],help:'Move the servant next to a horse. Tap a horse to hear him.'},
 road:{n:'road',ask:['long','dangerous'],it:'it',th:[['hill','The mountain road'],['river','The river road'],['wood','The forest road']],
  want:[['dng',1,"Good! I'll go tonight, alone.",'dangerous'],['len',1,'Good! I have to be there today.','long']],help:'Drive the chariot along each road.'}};
const which=(k,a,est)=>'Which '+KIND[k].n+' is '+(est?'the '+ADJ[a].est:ADJ[a].er)+'?',isAs=(k,a)=>'Is this '+KIND[k].n+' as '+a+' as that one?';
const SAY={hi:'Come, sit down. I have questions.',look:'Really? Look again.',slip:'Sorry? Say it again.',lie:'Is that true? Try again.',sure:'The same? Are you sure?',other:'And the other one? Tell me.',late:"The flame is out! I'm bored.",
 nice:['Good. She has good eyes.','Ha! She is right.','I like that answer.','Bring me the next ones!'],end:'Good answers! Here, have an orange. Come back tomorrow.'};
const RING={hi:'Two rings. Take your time.',q:'Which one is better?',yes:"They are the same. I can't choose.",no:['This one is better.','This one is more better.'],hm:'Hm. Look again.',week:'I made one in a week.',years:'The other one took forty years.',end:"Good eyes. You don't compare people."};
const OOF='Oof!',cap=s=>s[0].toUpperCase()+s.slice(1),too=(k,a)=>'But '+(KIND[k].it==='he'?"he's":"it's")+' too '+a+'.',notEn=(k,a)=>'But '+(KIND[k].it==='he'?"he's":"it's")+' not '+a+' enough.';
let micOff='';

/* ---------------- small drawing ---------------- */
const img=(c,n,x,y,w,h)=>{const im=pic(n);if(!im)return;if(w){S.cover(c,im,x,y,w,h);}else{c.imageSmoothingEnabled=false;c.drawImage(im,Math.round(x),Math.round(y));}};
/* a sword of any length: the handle and the point stay, the blade between them is as long as it needs */
const blade=(c,n,x,y,len)=>{const im=pic(n);if(!im)return;const h=im.naturalHeight,w=im.naturalWidth,tip=36,left=len-tip;x=Math.round(x);y=Math.round(y);c.drawImage(im,0,0,left,h,x,y,left,h);c.drawImage(im,w-tip,0,tip,h,x+left,y-3,tip,h+6);/* the blade is a little wider there than at its point */};
const shade=(c,x,y,w,a)=>{c.globalAlpha=a||0.3;c.fillStyle='#1a0805';for(let j=-3;j<3;j++){const k=Math.round(w*Math.sqrt(1-(j+0.5)*(j+0.5)/9));c.fillRect(Math.round(x)-k,Math.round(y)+j,k*2,1);}c.globalAlpha=1;};
const SW={black:I('sword-black'),red:K('sword-red'),gold:I('sword-long')},POT={round:I('cauldron-big'),square:I('cauldron-square'),small:I('cauldron-small')},SWL=[0,76,100,124],SUNS=[0,2,4,6],BEASTS=[0,0,1,3];
/* where on a road the tigers wait: never one under another */
const beast=(o,i)=>(i+0.7)/(BEASTS[o.dng]+0.4)+{hill:-0.07,wood:0.07,river:0}[o.id];
const COURT=[['fan',148,0],['courta',203,1],['courtb',437,2],['meng',491,3]];

MiniGames.titles.kingasks='The King Asks';
MiniGames.register('kingasks',function(){
 const g={view:{minH:288},cfg:{warm:0,rush:7},rulebook:true,controls:'tap',clock:[0,64,58,54],minWords:3,maxWords:10,title:'THE KING ASKS',capX:350,outro:true,voice:KING,
  card:{host:'King Zhuang',face:C+'face-ying-king.png',goal:'Test the things. Then tell the king which one, and why.'}};

 /* ================= a round: eight questions, each with its own word ================= */
 g.makeWords=function(list,ctx,opts){const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.ring=!!ctx&&ctx.special==='tworings';
  if(this.ring){this.title='TWO RINGS';this.voice=BIAN;this.card={host:'Old Bian',face:C+'face-ying-bian.png',goal:'Test the two rings. Which one is better?'};this.clock=null;this.list=[{ring:1,w:'same'}];}
  else{const want=new Set((list||[]).map(x=>String(x&&x.id||x))),kinds=shuffle(['silk','bell','pot','horse','road']),ks=['sword'].concat(kinds,shuffle(['sword','silk','bell','pot']).filter(k=>k!==kinds[4]).slice(0,2));
   const forms=lv===1?['er','er','same','er','er','same','er','er']:['er','est','same','est','er','same','er','est'],used={};
   this.list=ks.map((k,i)=>{const f=forms[i],l=shuffle(KIND[k].ask).filter(a=>f!=='same'||ADJ[a].hi).sort((a,b)=>(used[a]?1:0)-(used[b]?1:0)+((want.has(b)&&!used[b])?0.4:0)-((want.has(a)&&!used[a])?0.4:0)),a=l[0];used[a]=1;return {k,a,f};});
   const seen={};this.list.forEach(d=>{const id=ADJ[d.a].id||d.a,l=d.f==='same'?['same','as',id]:d.f==='est'?['most',id]:[id,'than'];d.w=l.find(x=>!seen[x])||l[0];seen[d.w]=1;});
   if(!seen.than){const d=this.list.find(x=>x.f==='er');d.w='than';}}
  return this.list.map(d=>{const w=Object.assign({},S.word(d.w)||{id:d.w,t:d.w});w.isNew=true;if(w.pic!==true)w.draw=S.hearIcon;return w;});};
 g.init=function(rt){this.rt=rt;this.fin=new S.Finger(this);const d=rt.dir,demo=d.q.some(x=>x.demo)&&!this.ring,n=rt.words.length;
  d.q=(demo?[{word:rt.words[0],phase:'show',text:true,demo:true}]:[]).concat(rt.words.map((w,i)=>({word:w,phase:i===n-1?'finale':'rush',special:i===n-1})));d.finale=true;this.left=this.list.slice();
  S.preload([this.ring?LANE:HALL,K('stand'),I('table'),I('orange'),I('lampstand'),K('map'),K('tiger'),I('chariot'),I('ring-whole'),C+'soft-ying-her.png'].concat(['king','servant','bian'].concat(COURT.map(q=>q[0])).map(i=>C+'figure-ying-'+i+'.png'),Object.values(SW),Object.values(POT),['red','blue','green','yellow'].reduce((o,q)=>o.concat(I('silk-'+q),K('cloth-'+q)),[]),['black','white','brown','grey'].map(q=>I('horse-'+q)),[I('bell-gold')]));
  this.ph='gap';this.w=0.3;this.then=null;this.q=null;this.cards=null;this.talk=null;this.mine=null;this.act=0;this.mood=0;this.moodT=0;this.hum=0;this.cough=0;this.toss=0;this.nod=0;this.held=null;this.puffs=[];this.flip=0;this.mic=null;this.sv={x:320};this.gift=0;this.press=null;this.onView(rt.vw);};
 g.begin=function(){const s=this.ring?RING.hi:SAY.hi;this.kSay(s);this.wait('talk',0.1,()=>this.turnOn());};

 /* the king on the left, she on the right, the things between them; the cards along the bottom */
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),big=this.big=fl>400,mid=fl>330;this.ch=big?64:mid?54:48;this.cy=fl-this.ch-(big?14:6);
  this.foot=this.cy-(big?16:mid?12:5);this.top=this.foot-43;this.kh=big?330:mid?270:228;this.oy=v.top;
  this.box=[0,1,2].map(i=>({x:6+i*212,y:this.cy,w:204,h:this.ch}));this.know={x:506,y:this.cy+2,w:128,h:this.ch-4};this.sameB={x:474,y:this.cy+2,w:160,h:this.ch-4};if(this.fin)this.fin.stop();this.held=null;if(this.q)this.place(true);};
 g.map0=function(){return {x:320-186,y:this.top-(this.big?120:112),w:372,h:142};};
 /* where each thing stands */
 g.place=function(now){const q=this.q,n=q.t.length;q.t.forEach((o,i)=>{o.tx=q.ring?240+i*170:n===2?232+i*182:192+i*130;if(now)o.x=o.tx;});if(q.k==='road'){const m=this.map0();q.t.forEach(o=>{o.path=this.road(o,m);});}this.sv.home=n===2?323:257;this.sv.x=this.sv.home;};
 /* a road on the map: the longer, the more it winds */
 g.road=function(o,m){const y=m.y+{hill:46,wood:73,river:98}[o.id],amp=[0,1.5,6.5,11][o.len],w=[0,1,3,5][o.len],p=[];for(let i=0;i<=60;i++){const k=i/60,e=Math.min(1,Math.min(k,1-k)*7);p.push([m.x+34+k*304,m.y+72+(y-m.y-72)*Math.min(1,Math.sin(Math.min(1,Math.min(k,1-k)*5)*1.5708))+Math.sin(k*Math.PI*2*w)*amp*e]);}return p;};

 /* ================= a question ================= */
 g.wait=function(ph,w,then){this.ph=ph;this.w=w;this.then=then;};
 g.kSay=function(s,o){this.talk=Object.assign({s},o||{});this.nod=0.3;S.speak(this.rt,[[this.voice||KING,s]],this.rt.dir.slow);};
 g.live=function(){const rt=this.rt,t=rt.turn;return /^(test|point|say|ans)$/.test(this.ph)&&!!t&&!t.done&&!(rt.lockT>0)&&!rt.ending;};
 g.turnOn=function(){const rt=this.rt,dq=rt.dir.q;if(dq.length>1&&dq[0].phase==='finale')dq.push(dq.shift());const t=rt.nextTurn();if(!t){this.finish();return;}
  if(this.ring){this.start({ring:1,k:'ring',f:'same'});return;}
  let d;if(t.demo)d={k:'sword',a:'heavy',f:'er',cross:0};else if(t.phase==='again'){/* a question she missed comes back with other things */const o=this.asked.find(x=>x.w===t.word.id)||{f:'er',a:'heavy'},ks=shuffle(Object.keys(KIND).filter(k=>KIND[k].ask.indexOf(o.a)>=0));d={k:ks.find(k=>k!==this.q.k)||ks[0],a:o.a,f:o.f,w:o.w};}else d=this.left.shift()||this.list[0];
  (this.asked=this.asked||[]).push(d);this.start(d);};
 /* the things and their values, 1 to 3. The one that wins is not always the one that wins at the other test, so she has to know the word */
 g.start=function(d){const q=this.q={k:d.k,a:d.a,f:d.f,miss:0,part:1,ring:d.ring,help:0,tried:{}};
  if(q.ring){q.t=[0,1].map(i=>({id:i?'r':'l',name:'',wt:2,snd:2,len:2,i}));q.same=true;}
  else{const Kd=KIND[q.k],n=q.f==='est'?3:2,A0=ADJ[q.a],ids=q.k==='bell'?(n===3?[Kd.th[0],Kd.th[2],Kd.th[1]]:[Kd.th[0],Kd.th[1]]):q.k==='pot'?shuffle(n===3?Kd.th:Kd.th.slice(0,2)):q.k==='road'?(n===3?Kd.th:Kd.th.slice(0,2)):shuffle(Kd.th).slice(0,n);
   q.t=ids.map((x,i)=>({id:x[0],name:x[1],i}));const X=A0.ax,Y=Kd.want.map(w=>w[0]).find(y=>y!==X)||'wt';q.Y=Y;const win=Math.floor(Math.random()*n);
   if(q.f==='same'){const v=pick([1,2,3]);q.same=true;q.t.forEach(o=>{o[X]=v;});const y=shuffle([1,3]);q.t.forEach((o,i)=>{o[Y]=y[i];});}
   else{const lo=shuffle(n===3?[A0.hi?1:3,2]:[A0.hi?1:3]);q.t.forEach((o,i)=>{o[X]=i===win?(A0.hi?3:1):lo.pop();});q.win=q.t[win];
    /* what is wrong with the winner, or what is better about the other one */
    const w=Kd.want.filter(z=>z[0]===Y)[0],cross=d.cross!=null?d.cross:n===2&&Math.random()<0.5;
    if(cross){q.other=1;q.t.forEach((o,i)=>{o[Y]=i===win?1:3;});}
    else{q.want=w;const rest=shuffle(n===3?(w[1]?[1,3]:[2,3]):(w[1]?[1]:[3]));q.t.forEach((o,i)=>{o[Y]=i===win?(w[1]?(n===3?2:3):1):rest.pop();});}}
   ['wt','len','snd','hot','hgt','dng'].forEach(z=>q.t.forEach(o=>{if(o[z]==null)o[z]=2;}));
   q.line=q.f==='est'?which(q.k,q.a,1):q.same&&Math.random()<0.5||!q.same&&A0.hi&&q.f==='er'&&this.level>1&&Math.random()<0.25?isAs(q.k,q.a):which(q.k,q.a);}
  q.t.forEach((o,i)=>{Object.assign(o,{lift:0,vy:0,dx:0,out:0,ring:0,steam:0,go:0,seen:[],hop:0,from:i<q.t.length/2?-1:1});});this.place(true);this.sv.on=null;
  this.cards=null;this.mine=null;this.talk=null;this.held=null;this.inT=0;this.ph='in';Sound.tone(196,0.2,'triangle',0.05);};
 g.ask=function(){const q=this.q;this.ph='test';this.act=0;this.plan=null;q.said=q.ring?RING.q:q.line;this.kSay(q.said,{ask:1});};
 /* her answer in two parts */
 g.choices=function(){const q=this.q;let r,pre='';
  if(q.ring)r=[{s:RING.yes,ok:1},{s:RING.no[0],lie:1},{s:RING.no[1],slip:1}];
  else if(q.part===1){if(q.same)r=[{s:SAMELINE,ok:1}].concat(shuffle(SAMESLIP).slice(0,2).map(s=>({s,slip:1})));
   else{pre=q.win.name;const est=q.f==='est',sl=shuffle(est?slipEst(q.a):slipEr(q.a)).slice(0,2);r=[{s:est?isEst(q.a):isEr(q.a),ok:1}].concat(sl.map(s=>({s,slip:1})));}}
  else if(q.same){pre='This one';r=[{s:asAs(q.a),ok:1}].concat(shuffle(slipAs(q.a)).slice(0,2).map(s=>({s,slip:1})));}
  else if(q.other){const a=KIND[q.k].want.find(z=>z[0]===q.Y)[3];pre='The other one';r=[{s:erOnly(a),ok:1},{s:ADJ[a].long?'is dangerouser.':'is more '+pick([a,ADJ[a].er])+'.',slip:1},{s:erOnly(ADJ[a].op),lie:1}];}
  else{const [,hi,,a]=q.want,he=KIND[q.k].it==='he'?"But he's ":"But it's ";r=hi?[{s:too(q.k,a),ok:1},{s:he+'too '+(ADJ[a].long?'much '+a:pick([ADJ[a].er,'much '+a]))+'.',slip:1},{s:notEn(q.k,a),lie:1}]:[{s:notEn(q.k,a),ok:1},{s:he+'not enough '+a+'.',slip:1},{s:too(q.k,a),lie:1}];}
  this.pre=pre;this.answers=shuffle(r);};
 g.full=function(s){return this.pre?this.pre+' '+s:s;};
 g.parts=function(s){return this.pre?[[HER,this.pre],[HER,s]]:[[HER,s]];};
 g.iKnow=function(){if(this.ph!=='test')return;const q=this.q;this.held=null;q.t.forEach(o=>{o.auto=0;});this.sv.on=null;Sound.pick();this.ph='point';this.act=0;};
 /* she points at one of them, or says they are the same */
 g.pointAt=function(o){if(this.ph!=='point')return;const q=this.q,rt=this.rt;
  if(o==='same'?q.same:o===q.win&&!q.same){if(o!=='same')o.hop=0.3;q.got=o;Sound.right(1);this.toSay();return;}
  const x=o==='same'?this.sameB.x+100:o.x,y=o==='same'?this.sameB.y:this.top-40;this.wrong(x,y,q.ring?RING.hm:SAY.look,()=>{this.ph='test';this.act=0;this.plan=null;this.kSay(q.said,{ask:1});});};
 g.toSay=function(){this.choices();if(this.level===1&&this.q.part===1||this.q.part===2||this.ring){this.showCards();return;}this.ph='say';this.sayT=0;this.act=0;this.useMic=this.canHear();this.mine={s:this.pre?this.pre+' ...':'...'};};
 g.showCards=function(){this.hush();this.cards=this.answers;this.flip=0;this.ph='ans';this.act=0;Sound.place();this.mine={s:this.pre?this.pre+' ...':'...'};};
 g.wrong=function(x,y,line,then){const rt=this.rt,q=this.q,t=rt.turn;if(!this.ring){rt.markMiss();rt.test(t.word.id,false);}else rt.slip();q.miss++;rt.fxWrong(x,y);this.cough=1.1;[0,0.16].forEach(k=>Sound.tone(180,0.09,'sawtooth',0.05,110,0.25+k));this.setMood(5,1.6);if(q.miss>1)q.help=1;if(rt.failed){this.over=1;return;}this.kSay(line);this.wait('talk',0.25,then);};
 g.choose=function(i){const o=this.cards&&this.cards[i];if(!o||o.off||this.ph!=='ans'||!this.live())return;const rt=this.rt,t=rt.turn,q=this.q,b=this.box[i];
  if(!o.ok){o.off=1;this.wrong(b.x+b.w/2,b.y,q.ring?RING.hm:o.lie?SAY.lie:SAY.slip,()=>{this.ph='ans';this.act=0;this.talk=q.part===2?this.asks2:{s:q.said,ask:1};});return;}
  o.done=1;const line=this.full(o.s);this.mine={s:line};this.setMood(4,2.2);this.hum=1.2;Sound.right(q.part+1);[262,330,392].forEach((f,k)=>Sound.tone(f,0.5,'sine',0.03,null,0.05*k));S.speak(rt,this.parts(o.s));
  if(q.ring){rt.test('same',true);rt.test('choose',true);rt.fxRight(this.box[1].x+100,this.cy);this.wait('talk',0.7,()=>{rt.endTurn(t);this.cards=null;this.mine=null;this.kSay(RING.week);this.wait('talk',0.7,()=>{this.kSay(RING.years);this.wait('talk',0.9,()=>this.turnOn());});});return;}
  if(q.part===1){this.wait('talk',0.35,()=>{this.cards=null;this.mine=null;q.part=2;this.asks2={s:q.same?SAY.sure:q.other?SAY.other:q.want[2],ask:1};this.kSay(this.asks2.s,{ask:1});this.wait('talk',0.2,()=>this.toSay());});return;}
  if(!t.missed&&!t.hint){rt.test(t.word.id,true);rt.test(q.same?'as':q.want?(q.want[1]?'too':'enough'):'than',true);}
  rt.fxRight(b.x+b.w/2,b.y);if(t.special)rt.fxHearts(570,this.top-60);this.wait('talk',0.5,()=>{rt.endTurn(t);this.cards=null;this.mine=null;if(t.demo||Math.random()<0.45){this.talk=null;this.away();}else{this.kSay(pick(SAY.nice));this.wait('talk',0.15,()=>this.away());}});};
 g.away=function(){this.ph='out';this.inT=1;this.talk=null;};
 g.onTimeUp=function(turn){const rt=this.rt,q=this.q;this.hush();if(this.fin.busy())this.fin.stop();this.held=null;this.cards=null;this.cough=1.1;this.toss=0;this.kSay(SAY.late);if(!rt.failed)rt.test(turn.word.id,false);
  this.wait('talk',0.3,()=>{q.help=1;q.show=1;if(q.part===1)this.choices();const o=(this.answers||[]).find(z=>z.ok),s=o?o.s:'';this.mine={s:this.full(s)};S.speak(rt,this.parts(s),true);rt.endTurn(turn);this.wait('talk',1,()=>{this.mine=null;this.away();});});};
 g.finish=function(){if(this.over)return;this.over=1;this.cards=null;this.mine=null;if(this.ring){this.kSay(RING.end);this.setMood(1,9);this.wait('talk',1.8,()=>this.rt.endRound());return;}
  this.q=null;this.kSay(SAY.end);this.gift=0.01;this.hum=2;this.setMood(4,9);[392,494,587,784].forEach((f,i)=>Sound.tone(f,0.6,'sine',0.04,null,i*0.14));this.wait('talk',1.2,()=>this.rt.endRound());};
 g.setMood=function(m,t){this.mood=m;this.moodT=t;};

 /* saying it aloud: the microphone when there is one, and always a button */
 g.canHear=function(){const H=window.Hear;if(window.TEST||this.rt.auto||micOff||!H||!H.listen)return false;try{const own=!!(H.builtIn&&H.builtIn()),down=window.Formats&&Formats.mic&&Formats.mic.down?Formats.mic.down():'';return !!(H.can?H.can():H.ok)&&!down&&(own||String(location.protocol)!=='file:');}catch(e){return false;}};
 g.hush=function(){const m=this.mic;this.mic=null;if(m&&m.api&&m.api.stop)try{m.api.stop();}catch(e){}};
 g.listen=function(){if(this.mic||this.ph!=='say')return;const m=this.mic={hot:0,heard:''},mine=()=>this.mic===m&&!this.rt.dead,ok=this.full(this.answers.find(o=>o.ok).s);this.rt.talkT=0;
  try{m.api=window.Hear.listen({choices:this.answers.map(o=>this.full(o.s)),listening:()=>{if(mine())m.hot=1;},heard:s=>{if(mine())m.heard=s;},fits:gs=>mine()&&gs.some(s=>window.Hear.sim(s,ok)>=0.75),
   done:r=>{if(!mine())return;this.mic=null;if(r&&r.error&&/not-allowed|service|audio-capture/.test(r.error)){micOff=r.error;this.useMic=false;}this.showCards();}});}catch(e){micOff='broken';this.mic=null;this.useMic=false;}};
 g.onHear=function(){if(!this.live())return;const q=this.q,s=q.part===2?this.asks2.s:q.said;this.kSay(s,{ask:1});};
 g.onHint=function(){const t=this.rt.turn;if(!this.live()||!t||t.hint)return;this.rt.hint();this.q.help=1;if(this.ph==='say')this.showCards();if(this.cards){const w=this.cards.filter(o=>!o.ok&&!o.off);if(w.length>1)w[0].off=1;}};

 /* ================= her hand ================= */
 g.size=function(o){const k=this.q.k;return k==='sword'?[SWL[o.len],40]:k==='silk'?[84,58]:k==='bell'?[76,104]:k==='pot'?(o.id==='small'?[70,64]:[104,102]):k==='ring'?[84,80]:k==='horse'?[112,[0,74,88,102][o.hgt]]:[100,60];};
 g.at=function(x,y,m){const q=this.q;m=m||0;if(q.k==='road'){let b=null,bd=26+m;for(const o of q.t)for(const p of o.path){const d=Math.hypot(p[0]-x,p[1]-y);if(d<bd){bd=d;b=o;}}return b;}
  const base=q.k==='horse'?this.foot:this.top;return q.t.find(o=>{const [w,h]=this.size(o);return Math.abs(x-o.x)<Math.max(w/2+8,q.k==='horse'?50:58)&&y>base-h-14&&y<base+(q.k==='silk'?this.outLen(o)*o.out+20:44);})||null;};
 g.outLen=function(o){return [0,28,46,64][o.len]*(this.big?1.5:1);};
 g.svFoot=function(){return this.foot+(this.big?10:3);};
 g.onDown=function(x,y){if(!this.live())return false;const q=this.q;
  if(this.ph==='ans'){for(let i=0;i<3;i++)if(P.inBox(this.box[i],x,y,4)){this.choose(i);return true;}return false;}
  if(this.ph==='say'){if(y>this.cy-4){if(x>this.box[2].x-6&&this.useMic&&!this.mic)this.listen();else this.showCards();return true;}return false;}
  if(this.ph==='point'){if(P.inBox(this.sameB,x,y,5)){this.pointAt('same');return true;}const o=this.at(x,y,14);if(o){this.pointAt(o);return true;}return false;}
  if(this.canKnow()&&P.inBox(this.know,x,y,5)){this.iKnow();return true;}
  if(q.k==='horse'&&Math.abs(x-this.sv.x)<24&&y>this.svFoot()-92&&y<this.svFoot()+12){this.held={sv:1,x,y,ox:this.sv.x-x};this.sv.on=null;Sound.pop();return true;}
  const o=this.at(x,y);if(!o)return false;this.held={o,x,y,sx:x,sy:y,t:0,far:0};if(q.k==='road'){o.go=o.go>=1?0:o.go;}return true;};
 g.onMove=function(x,y){const h=this.held;if(!h)return;h.x=x;h.y=y;if(h.sv){this.sv.x=Math.max(130,Math.min(510,x+h.ox));return;}h.far=Math.max(h.far,Math.hypot(x-h.sx,y-h.sy));};
 g.onUp=function(x,y,cancel){const h=this.held;this.held=null;if(!h||cancel||!this.q)return;
  if(h.sv){const o=this.q.t.reduce((a,b)=>Math.abs(b.x-x)<Math.abs(a.x-x)?b:a);this.beside(o);return;}
  if(h.far<10&&h.t<0.28&&this.ph==='test')this.tap(h.o);};
 g.beside=function(o){this.sv.on=o;this.sv.t=0;this.mark(o,'hgt');};
 g.mark=function(o,ax){if(o.seen.indexOf(ax)<0)o.seen.push(ax);};
 /* a knock, a touch, a neigh */
 g.tap=function(o){const k=this.q.k;o.hop=0.2;
  if(/bell|horse|ring/.test(k)){this.mark(o,'snd');o.ring=1;const v=o.snd,vol=[0,0.018,0.05,0.12][v];if(k==='horse'){[0,1,2,3].slice(0,v+1).forEach(i=>Sound.tone(700-i*90,0.12,'sawtooth',vol*0.6,520-i*80,i*0.1));}else{const f=k==='ring'?1180:440;Sound.tone(f,1.2,'sine',vol,f*0.995);Sound.tone(f*2.76,0.7,'sine',vol*0.5);if(v===1&&k==='bell')Sound.tone(150,0.1,'triangle',0.06,90);}if(v===3){this.setMood(1,0.9);this.cover=0.9;}}
  else if(k==='pot'){this.mark(o,'hot');o.steam=1.6;for(let i=0;i<[0,1,5,14][o.hot];i++)this.puffs.push({x:o.x+rnd(-26,26),y:this.top-this.size(o)[1]+8,t:-rnd(0,0.7),d:rnd(-6,6)});if(o.hot===3){this.setMood(5,0.9);Sound.tone(2400,0.5,'sawtooth',0.012,1600);S.toast(this,'Ouch!',0.9);}else Sound.tone(o.hot===2?1200:500,0.12,'triangle',0.03);}
  else if(k==='silk'){o.auto='out';}else if(k==='sword'){o.auto='lift';o.aT=0;}else if(k==='road'){o.auto='go';}};
 /* keys: one thing after the other, every test it has */
 g.canKnow=function(){return this.ph==='test'&&(!this.q.ring||this.ringDone().every(Boolean));};
 g.ringDone=function(){const t=this.q.t,b=a=>t.some(o=>o.seen.indexOf(a)>=0);return [b('wt'),b('snd'),b('len')];};
 g.targets=function(){if(!this.live())return [];const q=this.q;if(this.ph==='ans')return this.cards.map((o,i)=>Object.assign({id:'c'+i,off:o.off},this.box[i])).filter(o=>!o.off);if(this.ph==='say')return [Object.assign({id:'say'},this.box[2])];
  const o=q.t.map((z,i)=>{if(q.k==='road'){const p=z.path[30];return {id:'t'+i,x:p[0]-60,y:p[1]-13,w:120,h:26};}const [w,h]=this.size(z),W=Math.max(56,w),H=Math.max(48,h),base=q.k==='horse'?this.foot:this.top+(q.k==='sword'?12:0);return {id:'t'+i,x:z.x-W/2,y:base-H,w:W,h:H};});
  if(this.ph==='point')o.push(Object.assign({id:'same'},this.sameB));else if(this.canKnow())o.push(Object.assign({id:'know'},this.know));return o;};
 g.pick=function(id){if(!this.live())return;if(id==='know'){this.iKnow();return;}if(id==='same'){this.pointAt('same');return;}if(id==='say'){if(this.useMic&&!this.mic)this.listen();else this.showCards();return;}if(id[0]==='c'){this.choose(+id.slice(1));return;}
  const o=this.q.t[+id.slice(1)],k=this.q.k;if(!o)return;if(this.ph==='point'){this.pointAt(o);return;}o.n=(o.n|0)+1;
  if(k==='horse'){if(o.n%2)this.tap(o);else{this.sv.x=o.x;this.beside(o);}return;}if(k==='sword'||k==='road'){this.tap(o);return;}if(k==='ring'&&o.n%3===0){this.mark(o,'len');o.over=1.4;return;}if(o.n%2)this.tap(o);else{o.auto='lift';o.aT=0;}};

 /* ================= time ================= */
 g.update=function(dt){const rt=this.rt,q=this.q,sp=Math.max(0.9,rt.speed()),h=this.held;S.toastStep(this,dt);
  for(const k of['hum','cough','nod','moodT','cover'])if(this[k]>0)this[k]=Math.max(0,this[k]-dt);if(!(this.moodT>0))this.mood=0;this.toss=(this.toss+dt*(0.5+sp*0.25))%1;if(this.gift>0&&this.gift<1)this.gift=Math.min(1,this.gift+dt*0.9);
  if(this.cards&&this.flip<1)this.flip=Math.min(1,this.flip+dt*4);for(const p of this.puffs)p.t+=dt;this.puffs=this.puffs.filter(p=>p.t<1.2);
  if(q){
   if(this.ph==='in'){this.inT=Math.min(1,this.inT+dt*1.5*sp);if(this.inT>=1){Sound.place();this.ask();}}
   else if(this.ph==='out'){this.inT=Math.max(0,this.inT-dt*2.4*sp);if(this.inT<=0){this.wait('talk',0.05,()=>this.turnOn());}}
   if(h)h.t=(h.t||0)+dt;
   for(const o of q.t){if(o.hop>0)o.hop-=dt;if(o.ring>0)o.ring-=dt*0.9;if(o.steam>0)o.steam-=dt;if(o.over>0)o.over-=dt;if(o.auto==='lift'){o.aT+=dt;if(o.aT>1.3)o.auto=0;}
    /* lifting: a light thing flies up, a heavy one hangs back, sinks, and falls with a thud */
    const mineH=h&&h.o===o&&this.ph==='test',pull=mineH?Math.max(h.t>0.28?26:0,h.sy-h.y):o.auto==='lift'?80:0,down=mineH&&q.k==='silk'?h.y-h.sy:0;
    if(q.k!=='horse'&&q.k!=='road'){const on=pull>4&&!(o.out>0.05&&q.k==='silk'&&down>4);
     if(on){o.up=(o.up||0)+dt;const mx=[0,96,40,17][o.wt],sink=o.wt===1?1:o.wt===2?Math.max(0.45,1.25-o.up*0.5):Math.max(0.2,1.2-o.up*0.9),to=Math.min(pull*(o.wt===1?1.05:0.6),mx*sink);o.lift+=(to-o.lift)*(1-Math.pow([0,0.0001,0.05,0.12][o.wt],dt));if(o.lift>4)this.mark(o,'wt');
      if(mineH)o.dx+=(Math.max(-90,Math.min(90,h.x-h.sx))*(o.wt===1||q.ring?1:o.wt===2?0.35:0.12)-o.dx)*(1-Math.pow(0.002,dt));
      if(o.wt>1&&o.up>0.35&&!o.oof){o.oof=1;S.toast(this,OOF,o.wt===3?1.1:0.6);if(o.wt===3)this.setMood(5,1.2);else this.setMood(1,0.7);Sound.tone(o.wt===3?120:170,0.25,'sawtooth',0.03,o.wt===3?80:130);}}
     else{o.up=0;if(o.lift>0){o.vy+=(o.wt*520+200)*dt;o.lift-=o.vy*dt;if(o.lift<=0){o.lift=0;o.vy=0;o.oof=0;o.thud=0.2;Sound.tone([0,420,190,90][o.wt],[0,0.05,0.14,0.28][o.wt],'triangle',[0,0.03,0.08,0.15][o.wt],[0,360,120,50][o.wt]);if(o.wt===3)rt.shake(0.15);}}o.dx+=(0-o.dx)*(1-Math.pow(0.0005,dt));}}
    if(o.thud>0)o.thud-=dt;
    /* the silk runs off its roll, as far as there is silk */
    if(q.k==='silk'){const len=this.outLen(o);if(mineH&&down>4){const to=Math.min(1,down/len);if(to>o.out){if(Math.floor(to*8)!==Math.floor(o.out*8))Sound.tone(900+Math.random()*200,0.04,'sawtooth',0.008,500);o.out=Math.min(to,o.out+dt*3);}if(o.out>=0.98)this.mark(o,'len');}else if(o.auto==='out'){o.out=Math.min(1,o.out+dt*1.6);if(o.out>=1){o.auto=0;this.mark(o,'len');}}}
    if(q.k==='ring'&&mineH&&Math.abs(o.dx)>70){this.mark(o,'len');o.over=0.5;}
    /* the chariot on the map goes at one speed: a long road takes longer */
    if(q.k==='road'){const drive=mineH?h.x>this.map0().x+34+o.go*304-4||h.t>0.25:o.auto==='go';if(drive&&o.go<1){const was=o.go;o.go=Math.min(1,o.go+dt*[0,1.35,0.72,0.48][o.len]);const n=SUNS[o.len];if(Math.floor(o.go*n)!==Math.floor(was*n))Sound.tone(784,0.08,'sine',0.05,988);
      for(let i=0;i<BEASTS[o.dng];i++){const p=beast(o,i);if(was<p&&o.go>=p){Sound.tone(130,0.3,'sawtooth',0.06,70);this.setMood(3,0.7);}}if(o.go>=1){o.auto=0;this.mark(o,'len');this.mark(o,'dng');}}}}
   const s=this.sv;if(s.on){s.t+=dt;const to=s.on.x+(s.on.x<320||q.t.length===3&&s.on.i<2?1:-1)*[0,40,46,52][s.on.hgt];s.x+=(to-s.x)*(1-Math.pow(0.0005,dt));}}
  /* while people talk and things are carried, the flame waits */
  if(rt.turn&&!rt.turn.done&&!(rt.talkT>0.05)&&(!/^(test|point|say|ans)$/.test(this.ph)||this.mic))rt.talkT=0.05;
  if(this.ph==='talk'&&!(rt.talkT>0.06)){this.w-=dt*sp;if(this.w<=0&&this.then){const f=this.then;this.then=null;f();}}
  else if(this.ph==='say'){this.sayT+=dt;if(this.sayT>12&&!this.mic&&!rt.isAuto()&&!(rt.talkT>0))this.showCards();}
  this.auto(dt);this.fin.step(dt);};
 /* self-play: she tests every thing the way the question needs, then points and answers */
 g.auto=function(dt){const rt=this.rt,f=this.fin,q=this.q;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(f.busy()||rt.talkT>0.06||!this.live())return;const demo=!!rt.turn.demo;this.act+=dt;if(this.act<(demo?0.55:0.3))return;this.act=0;
  const bad=!!(rt.auto&&rt.err&&!demo&&!q.ring&&Math.random()<rt.err),go=(pts,v)=>f.go(pts,null,v||(demo?460:760)),press=b=>go([[b.x+b.w/2,b.y+b.h/2,0.08]]);
  if(this.ph==='test'){if(!this.plan){const X=q.ring?'':ADJ[q.a].ax;this.plan=q.ring?['wt','snd','len']:q.t.map(o=>[o,X]).concat(q.want||q.other?[]:[]);if(q.ring)this.plan=[[q.t[0],'wt'],[q.t[1],'wt'],[q.t[0],'snd'],[q.t[1],'snd'],[q.t[0],'len']];else if(q.miss)this.plan=[];}
   const p=this.plan.shift();if(!p){press(this.know);return;}const [o,ax]=p,m=q.k==='sword'?-6:q.k==='silk'?-26:-34;
   if(ax==='wt')go([[o.x,this.top+m,0.3],[o.x+4,this.top+m-70,0.75]]);else if(ax==='len'&&q.k==='silk')go([[o.x,this.top-20,0.05],[o.x,this.top-14+this.outLen(o),0.3]],demo?200:260);else if(ax==='len'&&q.k==='ring')go([[o.x,this.top-34,0.1],[o.x+110,this.top-60,0.9]]);
   else if(ax==='len'&&q.k==='sword')go([[o.x,this.top+m,0.2],[o.x,this.top+m-60,0.5]]);else if(ax==='hgt')go([[this.sv.x,this.svFoot()-40,0.1],[o.x,this.svFoot()-40,0.1]]);else if(q.k==='road'){const a=o.path;go([[a[1][0],a[1][1],0.1]].concat([10,20,30,40,50,60].map(i=>[a[i][0],a[i][1],i===60?[0,0.1,0.5,1][o.len]:0.03])),[0,340,250,190][o.len]);}
   else go([[o.x,(q.k==='horse'?this.foot:this.top)-36,0.06]]);if(!q.ring&&ax!=='wt'&&ax!=='hgt')this.act=-0.35;return;}
  if(this.ph==='point'){let w=q.same?'same':q.win;if(bad)w=w==='same'?q.t[0]:pick(q.t.filter(o=>o!==w));if(w==='same')press(this.sameB);else if(q.k==='road')go([[w.path[30][0],w.path[30][1],0.1]]);else go([[w.x,(q.k==='horse'?this.foot:this.top)-(q.k==='sword'?0:30),0.1]]);return;}
  if(this.ph==='say'){press(this.box[2]);return;}
  let i=this.cards.findIndex(o=>o.ok);if(bad){const w=this.cards.map((o,j)=>j).filter(j=>!this.cards[j].ok&&!this.cards[j].off);if(w.length)i=pick(w);}press(this.box[i]);};

 /* ================= drawing ================= */
 g.countPic=(c,x,y)=>{R(c,x+1,y+11,16,3,INK);R(c,x+2,y+14,3,5,INK);R(c,x+13,y+14,3,5,INK);R(c,x+2,y+12,14,1,'#b2191b');c.fillStyle=INK;c.beginPath();c.arc(x+9,y+6.5,5.5,0,7);c.fill();c.fillStyle='#f0903a';c.beginPath();c.arc(x+9,y+6.5,4.3,0,7);c.fill();R(c,x+7,y+4,2,2,'#ffd08a');R(c,x+9,y+1,2,2,'#4e7452');};
 /* a person sitting behind a low table: the table hides them from the chest down */
 g.sit=function(c,who,x,h,cut,o){o=o||{};const im=pic(C+'figure-ying-'+who+'.png');if(!im)return;const w=h*im.naturalWidth/im.naturalHeight,y=cut-h*0.62-8+(o.dy||0);c.save();c.beginPath();c.rect(x-w,y-20,w*2,cut-y+20);c.clip();S.cover(c,im,Math.round(x-w/2+(o.dx||0)),Math.round(y),w,h);c.restore();};
 g.herNow=function(c,x,cut){const im=pic(C+'soft-ying-her.png');if(!im)return;const talk=this.rt.talkT>0.06&&this.mine&&!/\.\.\.$/.test(this.mine.s),m=talk?(Math.floor(this.rt.t*7)%2?2:0):this.mood||((this.rt.t%3.6)>3.45?1:0),z=this.kh*0.56;c.save();c.beginPath();c.rect(x-z,cut-z-10,z*2,z+10);c.clip();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,m*256,0,256,250,Math.round(x-z/2),Math.round(cut-z*0.94-12+Math.sin(this.rt.t*2)*0.6),z,z*250/256);c.imageSmoothingEnabled=false;c.restore();};
 /* the clock: a flame on a bronze stand that burns down */
 g.flame=function(c,x,foot,t){const im=pic(I('lampstand')),left=S.left(this.rt),k=left==null?1:left;if(!im)return;shade(c,x,foot-1,18);c.drawImage(im,0,24,37,99,x-18,foot-99,37,99);const y=foot-97,h=Math.round(5+25*k),low=k<0.25,fl=Math.sin(t*11)*1.5+Math.sin(t*17);if(this.ph==='talk'&&this.talk&&this.talk.s===SAY.late){c.globalAlpha=0.5;for(let i=0;i<4;i++){const u=(t*0.6+i/4)%1;R(c,x+Math.sin(u*6+i)*4-1,y-u*30,3,3,'#b8a898');}c.globalAlpha=1;return;}
  c.globalAlpha=0.07+0.015*Math.sin(t*9);c.fillStyle='#ffcf70';for(const k of[1,0.72,0.46]){c.beginPath();c.arc(x,y-h/2,(14+h*0.7)*k,0,7);c.fill();}c.globalAlpha=1;
  const lay=(w,hh,col)=>{for(let j=0;j<hh;j++){const u=j/hh,ww=w*Math.sin(Math.min(1,u*1.5+0.18)*Math.PI*0.5)*(1-u*u)+0.5;R(c,Math.round(x-ww/2+fl*u),y-j,Math.max(1,Math.round(ww)),1,col);}};lay(13,h+2,'#7a2410');lay(11,h,low?'#d2483c':'#f0782a');lay(8,h*0.72,low?'#f0782a':'#ffb63c');lay(4,h*0.42,'#fff3b8');};
 g.court=function(c,t){const f=Math.min(this.foot-8,226+(this.big?26:0)),h=this.big?124:this.fl>330?112:104;COURT.forEach(([id,x,i])=>{const im=pic(C+'figure-ying-'+id+'.png');if(!im)return;const co=this.cough>0&&(i%2===0),hm=this.hum>0,y=f-(hm?Math.round(Math.abs(Math.sin(t*5+i))*3):0),dx=co?Math.round(Math.sin(t*34)*1.5):0,w=h*im.naturalWidth/400;shade(c,x,f,w*0.4);S.cover(c,im,x-w/2+dx,y-h+(co?2:0),w,h);
   if(co&&i===0)P.plate(c,'Ahem!',x+8,y-h-20,{fill:'#ffd9cf'});if(hm&&i===1)P.plate(c,'Mmm!',x,y-h-20-Math.sin(t*4)*2,{fill:'#dff5e4'});});};
 g.thing=function(c,o,x,y,t){const q=this.q,k=q.k,hop=L.hopY(o.hop>0?o.hop:0),dx=o.dx+(o.up&&o.wt===3?Math.sin(t*40)*1.2:0),Y=y-o.lift-hop;
  if(k==='sword'){const im=SW[o.id],len=SWL[o.len];blade(c,im,x-len/2+dx,Y-19,len);}
  else if(k==='silk'){const n=Math.round(this.outLen(o)*o.out),cl=pic(K('cloth-'+o.id)),X=Math.round(x-39+dx);if(n>1&&cl){const y0=Math.round(Y-16);R(c,X+7,y0,52,n+2,'rgba(20,6,4,0.35)');for(let s=0;s<n;s+=104)c.drawImage(cl,0,0,50,Math.min(104,n-s),X+5,y0+s,50,Math.min(104,n-s));R(c,X+4,y0+n-1,52,4,INK);R(c,X+5,y0+n,50,2,GOLD);R(c,X+2,y0+n-2,4,6,INK);R(c,X+54,y0+n-2,4,6,INK);}
   const im=pic(I('silk-'+o.id));if(im)c.drawImage(im,0,0,78,n>1?38:54,X,Math.round(Y-(n>1?48:52)),78,n>1?38:54);}
  else if(k==='bell'){const w=72,h=105,sw=o.ring>0?Math.sin(t*30)*o.ring*[0,0.6,1.6,3][o.snd]:0;img(c,I('bell-gold'),x-w/2+dx+sw,Y-h+3,w,h);}
  else if(k==='pot'){const im=pic(POT[o.id]);if(im)c.drawImage(im,Math.round(x-im.naturalWidth/2+dx),Math.round(Y-im.naturalHeight+4));}
  else if(k==='ring'){img(c,I('ring-whole'),x-37+dx,Y-72);if(o.over>0){c.strokeStyle='#fff6c8';c.lineWidth=2;c.beginPath();c.arc(x+dx,Y-35,39,0,7);c.stroke();c.lineWidth=1;}}
  /* how loud: small rings, or big ones all over the hall */
  if(o.ring>0&&(k==='bell'||k==='ring')){const n=o.snd,u=1-o.ring;c.lineWidth=n===3?3:2;for(let i=0;i<n;i++){const r=(30+i*16+u*[0,14,34,70][n]);c.globalAlpha=Math.max(0,o.ring-i*0.12);c.strokeStyle='#ffe9a0';c.beginPath();c.arc(x,Y-48,r,-0.9,0.9);c.stroke();c.beginPath();c.arc(x,Y-48,r,2.24,4.04);c.stroke();}c.globalAlpha=1;c.lineWidth=1;}};
 g.horse=function(c,o,x,t){const im=pic(I('horse-'+o.id));if(!im)return;const h=[0,74,88,102][o.hgt],w=h*1.19,y=this.foot-(o.ring>0?Math.abs(Math.sin(t*14))*o.snd*1.5:0),fl=x>330;shade(c,x,this.foot,w*0.42);S.cover(c,im,x-w/2,y-h,w,h,fl);
  if(o.ring>0){const mx=x+(fl?-1:1)*w*0.5,my=y-h*0.82,n=o.snd,u=1-o.ring,a0=fl?Math.PI:0;c.lineWidth=n===3?3:2;c.strokeStyle='#ffe9a0';for(let i=0;i<n+1;i++){c.globalAlpha=Math.max(0,o.ring-i*0.1);c.beginPath();c.arc(mx,my,6+i*[0,5,8,12][n]+u*n*8,a0-0.6,a0+0.6);c.stroke();}c.globalAlpha=1;c.lineWidth=1;}};
 g.roads=function(c,t,a){const q=this.q,m=this.map0(),y0=Math.round((1-a)*-200);c.save();c.translate(0,y0);const st=this.foot;for(const x of[m.x+30,m.x+m.w-38]){R(c,x,m.y+m.h-6,8,st-m.y-m.h+6,INK);R(c,x+1,m.y+m.h-6,4,st-m.y-m.h+5,'#5a2016');R(c,x-7,st-4,22,5,INK);R(c,x-6,st-3,20,2,'#7a2a22');}
  R(c,m.x+4,m.y+m.h,m.w-6,4,'rgba(20,6,4,0.3)');img(c,K('map'),m.x,m.y);
  for(const o of q.t){const p=o.path,lit=this.ph==='point'||q.help&&o===q.win,dash=(w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.lineJoin='round';c.beginPath();p.forEach((z,i)=>i?c.lineTo(z[0],z[1]):c.moveTo(z[0],z[1]));c.stroke();};dash(lit?9:7,lit&&(this.ph==='point'?Math.sin(t*6)>-0.3:1)?'#e8a020':'#6a3a1c');dash(4,'#e8c890');c.lineWidth=1;
   const n=SUNS[o.len],i1=Math.floor(o.go*60),at=k=>p[Math.max(0,Math.min(60,Math.round(k*60)))];for(let i=1;i<=n;i++){const z=at(i/n*0.97),on=o.go>=i/n*0.97;step(c,Math.round(z[0])-4,Math.round(z[1])-4,8,8,INK);R(c,Math.round(z[0])-3,Math.round(z[1])-3,6,6,on?'#ffc93c':'#b89a6a');if(on)R(c,Math.round(z[0])-2,Math.round(z[1])-2,2,2,'#fff6c8');}
   for(let i=0;i<BEASTS[o.dng];i++){const k=beast(o,i);if(o.go>=k){const z=at(k),j=o.go<k+0.12&&o.go<1?Math.sin(t*30)*1.5:0,ti=pic(K('tiger'));if(ti)c.drawImage(ti,Math.round(z[0]-15+j),Math.round(z[1]-20),30,30);}}
   if(o.go>0&&o.go<1){const z=p[i1],ch=pic(I('chariot'));if(ch)S.cover(c,ch,Math.round(z[0]-19),Math.round(z[1]-21+Math.sin(t*20)*0.7),38,23);}}
  /* Ying and the town by the sea */
  for(const x of[m.x+34,m.x+338]){const y=m.y+72;step(c,x-13,y-15,26,24,INK);R(c,x-11,y-5,22,12,'#d6b47c');R(c,x-11,y+3,22,1,'#b08a54');R(c,x-3,y-1,7,8,'#5a2c16');R(c,x-13,y-13,26,7,'#6f7078');R(c,x-13,y-13,26,2,'#9a9ca4');}
  c.restore();};
 g.draw=function(c,t){const rt=this.rt,q=this.q,big=this.big,v=rt.vw,cut=this.top+2,ring=this.ring;S.back(this,c,ring?LANE:HALL,{y:0,low:40});
  const kx=62,hx=578,a=this.ph==='in'?this.inT:this.ph==='out'?this.inT:1;
  if(!ring)this.court(c,t);
  if(q&&!ring)this.flame(c,q.k==='road'?524:q.t.length===3?257:323,Math.min(this.foot-14,222+(big?26:0)),t);
  /* the king plays with his orange while she thinks */
  const who=ring?'bian':'king',nod=this.nod>0?Math.sin(this.nod/0.3*Math.PI)*3:0,late=this.talk&&this.talk.s===SAY.late;shade(c,kx,this.foot,64);this.sit(c,who,kx,this.kh,cut,{dy:nod+Math.sin(t*1.7)*0.6});img(c,K('stand'),kx-61,this.foot-56);
  if(!ring){const u=this.toss,gone=this.gift>0,ox=kx+(this.kh>300?50:42),oy=cut-22-Math.sin(u*Math.PI)*(late?0:34);if(!gone)img(c,I('orange'),ox-10,oy-8);else{const k=this.gift,e=k<1;img(c,I('orange'),(ox+(hx-ox)*k)-10,(cut-22)*(1)-Math.sin(k*Math.PI)*110-(e?0:2));}img(c,I('cup'),kx-52,this.foot-68);}
  /* the things come in, each with a servant behind it */
  if(q){const ord=q.k==='road';if(ord)this.roads(c,t,a);
   else for(const o of q.t){const off=(1-a)*(1-a)*o.from*430,x=o.tx+off,ht=q.k==='horse';o.x=o.tx;if(a<1){const im=pic(C+'figure-ying-servant.png'),h=big?190:150,w=h*0.475;if(im)S.cover(c,im,x-w/2+(ht?o.from*46:0),this.foot-h-Math.abs(Math.sin(t*12))*3,w,h);}
    if(ht){this.horse(c,o,x,t);}else{shade(c,x,this.foot,60);const lit=q.help&&(o===q.win)&&this.ph!=='in';img(c,K('stand'),x-61,this.foot-56);
     if(o.lift>1){c.globalAlpha=0.35;c.fillStyle='#0a0404';c.beginPath();c.ellipse(x+o.dx*0.6,this.foot-46,30,4,0,0,7);c.fill();c.globalAlpha=1;}this.thing(c,o,x,this.top+(q.k==='sword'?6:0),t);if(lit)S.ring(c,x,this.top-(q.k==='sword'?2:34),30,t);}}
   if(q.k==='horse'&&a>=1)this.servant(c,t);if(q.k==='horse'&&q.help&&a>=1&&q.win)S.ring(c,q.win.x,this.foot-46,30,t);
   for(const p of this.puffs)if(p.t>0){c.globalAlpha=0.75*(1-p.t/1.2);const r=3+p.t*7;c.fillStyle='#fff6ea';c.beginPath();c.arc(p.x+p.d*p.t,p.y-p.t*44,r,0,7);c.fill();c.globalAlpha=1;}
   if(this.ph==='point'&&!ord)for(const o of q.t){const y=(q.k==='horse'?this.foot-this.size(o)[1]:this.top-(q.k==='sword'?14:this.size(o)[1]))-12+Math.sin(t*6+o.i)*3;const ax=Math.round(o.x),ay=Math.round(y);for(let i=0;i<11;i++)R(c,ax-11+i,ay-11+i,22-2*i,1,INK);for(let i=0;i<8;i++)R(c,ax-8+i,ay-10+i,16-2*i,1,i<2?'#fff0a0':GOLD);}}
  /* her place */
  shade(c,hx,this.foot,64);this.herNow(c,hx,cut);img(c,K('stand'),hx-61,this.foot-56);if(this.gift>=1)img(c,I('orange'),hx-34,this.foot-66);
  this.lower(c,t);this.says(c,t);S.toastDraw(c,this,hx-50,this.top-(big?150:112));this.fin.draw(c);
  if(q&&this.held&&!rt.isAuto()&&this.held.o&&q.k==='road'){/* her finger hides the chariot: it is drawn on the road anyway */}};
 g.servant=function(c,t){const s=this.sv,im=pic(C+'figure-ying-servant.png'),h=88,w=42,y=this.svFoot(),q=this.q;if(!im)return;const idle=!this.held&&!s.on&&this.ph==='test';shade(c,s.x,y,17);S.cover(c,im,Math.round(s.x-w/2),y-h-(this.held&&this.held.sv?4+Math.abs(Math.sin(t*12))*2:0),w,h);
  if(idle){for(const d of[-1,1])for(let i=0;i<6;i++)R(c,Math.round(s.x+d*(28+6-i+Math.sin(t*5)*2)),y-44-i,2,2*i+1,GOLD);}
  if(s.on&&s.t>0.25){const o=s.on,hh=[0,74,88,102][o.hgt],ty=this.foot-hh,tx=y-h;for(let x=Math.min(o.x,s.x)-44;x<Math.max(o.x,s.x)+44;x+=8){R(c,x,ty,5,2,GOLD);R(c,x,tx,5,2,'#ffffff');}const ax=s.x+(s.x>o.x?26:-28);R(c,ax,Math.min(ty,tx),2,Math.abs(ty-tx)+2,RED);}};
 const card=(c,b,o)=>{panel(c,b.x,b.y,b.w,b.h,o.off?'#cdbb9e':o.done?'#c9f2d2':o.lit?'#fff0a0':'#f6e3b4',{line:o.done?'#2f9e68':o.lit?'#c9740c':INK,foot:'#cfa765',lip:'#fff3d2'});/* bamboo slips tied with red cord */for(let x=b.x+17;x<b.x+b.w-4;x+=17)R(c,x,b.y+4,1,b.h-10,'rgba(160,112,52,0.22)');for(const y of[b.y+5,b.y+b.h-9])R(c,b.x+2,y,b.w-4,2,o.off?'#a08a70':'#b2403a');};
 const button=(c,b,s,t,col)=>{c.globalAlpha=0.35+0.3*Math.sin(t*6);step(c,b.x-3,b.y-3,b.w+6,b.h+6,GOLD);c.globalAlpha=1;panel(c,b.x,b.y,b.w,b.h,col||TEAL,{lip:'#8fdcc0',foot:'#1c5c49'});text(c,s,b.x+b.w/2,b.y+b.h/2-2,16,'#fff','center');};
 const wrap=(c,s,z,w)=>{if(textW(c,s,z)<=w)return [s];const ws=s.split(' ');let best=[s,''],bw=1e9;for(let i=1;i<ws.length;i++){const a=ws.slice(0,i).join(' '),b=ws.slice(i).join(' '),m=Math.max(textW(c,a,z),textW(c,b,z));if(m<bw){bw=m;best=[a,b];}}return best;};
 g.lower=function(c,t){const q=this.q,b=this.box,rt=this.rt,h=this.ch;if(!q||!/^(test|point|say|ans|talk)$/.test(this.ph))return;
  if(this.ph==='test'){let s=q.ring?'':KIND[q.k].help;if(q.ring){const d=this.ringDone(),l=['Lift','Knock','Compare'];l.forEach((w,i)=>{const x=136+i*118,y=this.cy+6;panel(c,x,y,110,h-12,d[i]?'#c9f2d2':'#f6e3b4',{foot:'#cfa765'});text(c,w,x+(d[i]?44:55),y+(h-12)/2-1,15,INK,'center');if(d[i])P.tick(c,x+88,y+(h-12)/2-5,2,'#2f9e68');});}
   else{const w=textW(c,s,14),W=Math.min(w,w>350?Math.ceil(w*0.56):w)+22,ls=wrap(c,s,14,w>350?W-16:w),y=this.cy+(ls.length>1?4:9),hh=ls.length>1?40:27;panel(c,Math.max(8,316-W/2-(w>350?0:0)),y,W,hh,'#fff4dc',{foot:'#e2c48f'});ls.forEach((l,i)=>text(c,l,316,y+hh/2-1.5+(i-(ls.length-1)/2)*16,14,INK,'center'));}
   if(this.canKnow())button(c,this.know,'I know!',t);return;}
  if(this.ph==='point'){const y=this.cy+9;P.plate(c,'Point at one, or tap here:',340,y,{h:27,fill:'#fff0a0'});button(c,this.sameB,'The same!',t,q.help&&q.same?'#c9740c':TEAL);return;}
  if(this.ph==='say'){for(let i=0;i<2;i++){card(c,b[i],{});text(c,'?',b[i].x+b[i].w/2,b[i].y+h/2-1,28,'#a0763c','center','J');}const m=this.mic,s=m?(m.hot?(m.heard?m.heard.slice(-18):'Listening...'):'Wait...'):this.useMic?'Say it':'I said it';button(c,b[2],s,t,m?RED:TEAL);return;}
  if(this.cards)this.cards.forEach((o,i)=>{const f=this.flip,w=f<1?Math.max(8,b[i].w*Math.abs(1-2*f)):b[i].w,bb={x:b[i].x+(b[i].w-w)/2,y:b[i].y,w,h};if(this.ph==='talk'&&!o.done&&!o.off&&this.cards.some(z=>z.done))c.globalAlpha=0.45;card(c,bb,{off:o.off,done:o.done,lit:q.help&&o.ok&&Math.sin(t*8)>-0.2});if(f>=1){const z=this.big?17:15,ls=wrap(c,o.s,z,b[i].w-16);ls.forEach((l,k)=>text(c,l,b[i].x+b[i].w/2,b[i].y+h/2-1+(k-(ls.length-1)/2)*(z+2),z,o.off?'#8f7a5c':INK,'center'));if(o.off)R(c,b[i].x+14,b[i].y+h/2-1,b[i].w-28,2,RED);}c.globalAlpha=1;});};
 g.says=function(c,t){const rt=this.rt,q=this.q,tk=this.talk,y=44+rt.vw.top,ex=this.kh*0.5,ky=this.top-this.kh*0.38;let below=y;
  if(tk&&this.ph!=='in'&&this.ph!=='out'){const shown=!tk.ask||rt.written()||q&&(q.miss>0||q.help),b=S.beside(c,rt,{x:Math.round(62+this.kh*0.24),y:this.big?ky-24:y,lines:wrap(c,tk.s,14,330).map(s=>({s})),shown,p:null,ty:this.big?22:28});below=b.y+b.h;}
  if(this.mine)S.beside(c,rt,{side:'right',x:Math.round(578-this.kh*0.27),y:this.big?ky+30:Math.max(below+6,y+34),lines:wrap(c,this.mine.s,14,300).map(s=>({s})),shown:true,ty:16});};

 /* every line this game can say (tools/minigame-lines.js): she says who and what in two clips */
 g.allLines=function(){const out=[],seen={},add=(v,s)=>{if(!seen[v+s]){seen[v+s]=1;out.push([v,s]);}};
  Object.keys(KIND).forEach(k=>{const Q=KIND[k];Q.ask.forEach(a=>{add(KING,which(k,a));add(KING,which(k,a,1));if(ADJ[a].hi)add(KING,isAs(k,a));add(HER,isEr(a));add(HER,isEst(a));if(ADJ[a].hi)add(HER,asAs(a));});Q.th.forEach(x=>add(HER,x[1]));Q.want.forEach(w=>{add(KING,w[2]);add(HER,w[1]?too(k,w[3]):notEn(k,w[3]));add(HER,erOnly(w[3]));});});
  add(HER,'This one');add(HER,'The other one');add(HER,SAMELINE);Object.keys(SAY).forEach(k=>[].concat(SAY[k]).forEach(s=>add(KING,s)));['hi','q','hm','week','years','end'].forEach(k=>add(BIAN,RING[k]));add(HER,RING.yes);return out;};
 return g;
});
})();
