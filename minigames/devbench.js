/* EnglishTown mini-game: Dev's Bench (July, Sunny Island: the workbench at the back of Dev's phone shop, seen from above).
   A customer's phone slides onto the green mat. Dev says one step at a time and she does it with her finger: take a screw out and
   put the screw in the small dish, take the back off, take the battery out, put it on the cloth. Everything really comes apart: the
   screw turns, the back clicks off, the cracked glass lifts out, the sand is brushed away, and at the end the light comes on.
   The listening: which part, which place, and above all "a" or "the". "Put a battery in the phone" is any new one from the tray;
   "Put the battery in the phone" is the one she has just taken out. A wrong part or a wrong place is the English mistake (a heart,
   once a phone); Dev says what she took ("That's a new battery."), it goes back, and he says the step again. Letting go over
   nothing costs nothing: the part goes home.
   Each customer's phone is different: cracked, full of sand, an old one with buttons, one that only plays one song. From day 22 on
   (and on the practice page) the last phone is her own, and it lights up with Lao Wu's fourteen messages.
   Levels: 1 written, short repairs, names on the dishes; 2 written in the first half, longer, "a" against "the"; 3 voice only, and
   on two of the phones she writes down the wifi password he says aloud.
   She drags a part, or taps it and then taps the place (the arrows and E do the same).
   Pictures: tools/draft/july/devbench.py. Needs minigames.js, parts.js and stage.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic,rnd}=L,{R,step,text,textW,panel,plate,INK,GOLD,RED}=P;
const A='assets/world/',C='assets/characters/face-',BG=A+'july-devbench.png',BITS=A+'july-devbench-bits.png',V='dev',HER='nar';
/* the pictures on the sheet: x, y, width, height (printed by devbench.py) */
const B={"back_black":[0,0,96,172],"back_blue":[97,0,96,172],"back_plum":[194,0,96,172],"back_white":[291,0,96,172],"back_yellow":[388,0,96,172],"body_black":[485,0,96,172],"body_blue":[582,0,96,172],"body_plum":[679,0,96,172],"body_white":[776,0,96,172],"body_yellow":[873,0,96,172],"oldback":[0,173,96,172],"oldbody":[97,173,96,172],"oldfront":[194,173,96,172],"grit":[291,173,82,146],"screen_cracked":[374,173,82,146],"screen_new":[457,173,82,146],"screen_ok":[540,173,82,146],"screen_wet":[623,173,82,146],"driver":[706,173,16,92],"big":[723,173,34,86],"box":[758,173,86,82],"cloth":[845,173,88,82],"small":[934,173,14,74],"battery_new":[949,173,48,70],"battery_ok":[0,346,48,70],"battery_old":[49,346,48,70],"sim_new1":[98,346,26,30],"sim_new2":[125,346,26,30],"sim_new3":[152,346,26,30],"sim_ok":[179,346,26,30],"sim_old":[206,346,26,30],"screw":[233,346,15,15],"hole":[249,346,11,11]};
/* the places on the bench, in the painting's own pixels (640 x 360) */
const PX=279,PY=92,PLACE={phone:[PX,PY,96,172],box:[380,190,86,82],cloth:[188,188,88,82],sdish:[27,118,44,44],bdish:[88,98,70,70]},
 SPOT={box:[423,232],cloth:[232,229],sdish:[49,140],bdish:[123,133],battery:[PX+48,PY+92],sim:[PX+69,PY+33],screen:[PX+48,PY+84],back:[PX+48,PY+86]},BACK=[417,134],CALLED={box:'the box',cloth:'the cloth',sdish:'the small dish',bdish:'the big dish'};
const HOLES=[[PX+14,PY+158],[PX+82,PY+158]],TOOLS={small:[111,216],big:[155,216]},DRIVER=[206,136];
const NEW={screen:[[535,164],[557,164],[579,164]],battery:[[516,254],[545,254]],sim:[[592,234],[616,240],[602,264]]};
const NOUN={battery:'battery',screen:'screen',sim:'SIM card',screw:'screw',back:'back'};
/* ---------- what Dev says ---------- */
const SAY={hi:"Sit down. I say it, you fix it.",on:'Now turn it on.',backOff:'Take the back off.',backOn:'Put the back on.',clean:'Clean the phone.',wifi:'Now the wifi. Write down the password.',late:"No problem. I'll do it.",end:'Everything works, and nothing is on fire. Good job!',mine:'The last one is yours.',wall:"I'm looking at the wall. Take your time."},
 GOODS=['Good.','Nice hands.','Good. The phone is still alive.'],
 OUT={battery:'Take the battery out.',sim:'Take the SIM card out.',screen:'Take the screen off.'},IT={box:'Put it in the box.',cloth:'Put it on the cloth.'},
 SCREW=['Take a screw out.','Take the other screw out.'],DISH=d=>'Put the screw in '+CALLED[d]+'.',TAKE=k=>'Take a new '+NOUN[k]+'.',PUT=(k,a)=>'Put '+a+' '+NOUN[k]+' in the phone.',BRUSH=b=>'Take the '+b+' brush.';
const LET='ABDEGJKMNPTV'.split(''),NUM=['one','two','three','four','five','six','seven','eight','nine'],LIKE={B:'PDV',P:'BTD',D:'BTE',T:'DPE',E:'AGT',G:'JET',J:'GKA',A:'EKJ',K:'JAT',V:'BEP',M:'NAE',N:'MAE'};
const sayCh=k=>/\d/.test(k)?NUM[k-1].charAt(0).toUpperCase()+NUM[k-1].slice(1)+'.':k+'.';
/* ---------- who comes, with which phone. k: what is wrong with it; on: what its screen shows when it works ---------- */
const WHO=[
 {id:'guest6',col:'black',k:'screen',say:'My screen is broken. Can you fix it?',thx:'It works! Oh no. Eleven calls from my boss.',on:['11 calls','from: Boss']},
 {id:'joe',col:'old',k:'battery',say:"It's a good phone. It's only a little old.",thx:'Good morning, old friend!',on:['HELLO']},
 {id:'mimi',col:'plum',k:'sand',say:'There is sand in my phone. There is sand everywhere!',thx:"It's clean! Free tea for you!",on:['Cafe','open!']},
 {id:'bao',col:'white',k:'sim',song:1,say:'My phone only plays one song. All day!',thx:'Two songs! Now it\'s a concert!',on:['Song 2','playing']},
 {id:'ken',col:'yellow',k:'screen',say:'My screen is broken, and my photos are in there!',thx:'My photos! Thank you!',on:['24','photos']},
 {id:'guest4',col:'old',k:'battery',say:"I'm a fisherman. The battery is wet again.",thx:'Now the fish can call me!',on:['1 FISH']},
 {id:'guest5',col:'black',k:'sim',say:"I can't call my mum. Is it the SIM card?",thx:'Hello? Mum? It works!',on:['Calling','Mum']}];
const MINE={id:'her',col:'blue',k:'mine',say:'This one is my phone.',thx:'',on:['14','messages']};
/* Lao Wu's voice messages, the same fourteen as in levels/07-july.js (his voice key is laowu) */
const WU=["Sister, it's me. Where is the ferry?",'Sister, Lao San ate my dumplings. Tell her.','She says they were her dumplings. They had my NAME on them!','Is Daniel there? Tell him I can do ten kick-ups now.','Okay, nine. But the wind was very strong.',"Are you swimming? Is that it? You're swimming, and I have homework.","Mum is worried. I'm still not worried. I'm just asking.","You said soon. It's not soon.","I looked for your island on the map. It isn't there.","I'm not talking to you today. Bye.",'That was a joke. You can still call.','Lao Si asks where you are every night. I tell her, soon.',"I'm not angry now. Are you okay?","Good night, sister. I said it yesterday too. You didn't hear."];
const FIT={screen:['screen'],broken:['screen'],battery:['battery'],simcard:['sim'],fix:['sand','sim']},TAKES=['screen','battery','simcard','broken','fix','a','the','wifi','password'];
const SONG=[392,440,494,587,494,440,392,330],SONG2=[523,659,784,659,698,587,523,392];

MiniGames.titles.devbench="Dev's Bench";
MiniGames.register('devbench',function(){
 const g={view:{minH:288},voice:V,rulebook:true,controls:'tap',outro:true,clock:[0,62,60,58],cfg:{warm:1,rush:3},minWords:4,maxWords:6,title:"DEV'S BENCH",capX:376,
  card:{host:'Dev',who:'si-dev',face:C+'si-dev.png',goal:'Listen to Dev and fix each phone, step by step.'}};
 g.makeWords=function(list,ctx,opts){const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1)),d=ctx&&+ctx.day||0;this.level=lv;this.mine=!!window.PRACTICE||d>=22;
  const use=lv>2?TAKES:TAKES.slice(0,7),ws=S.take(list,ctx,{only:w=>use.indexOf(w.id)>=0,n:6,month:7});['screen','battery','simcard','a','the'].forEach(id=>{if(ws.length<5&&!ws.some(w=>w.id===id))ws.push({id,t:id==='simcard'?'SIM card':id,isNew:false,draw:S.hearIcon});});
  const nw=Math.min(2,ws.filter(w=>w.isNew!==false).length);this.cfg={warm:1,rush:[0,2,3,3][lv]-(nw>1?1:0)};return ws;};
 g.init=function(rt){this.rt=rt;S.preload([BG,BITS,C+'si-dev.png'].concat(WHO.map(w=>C+'si-'+w.id+'.png'),[C+'si-her.png']));
  this.fin=new S.Finger(this);this.ph='gap';this.w=0.4;this.then=null;this.who=null;this.th=[];this.h=null;this.talk=null;this.nod=0;this.used={};this.order=shuffle(WHO);this.n=0;this.act=0;this.show=0;this.fx=[];this.lit=0;this.flip=0;this.face='back';this.slide=1;this.big=0;this.key=null;this.msg=null;this.sand=null;this.shake=0;this.steps=[];this.si=0;this.songT=0;this.songI=0;this.over=false;this.plan2=null;this.un=null;this.stock();this.onView(rt.vw);};
 /* a new tray for each phone, so there is always more than one of everything: any of them is "a battery" */
 g.stock=function(){this.th=[];for(const k in NEW)NEW[k].forEach((p,i)=>this.th.push({k,age:'new',at:'tray',art:k==='sim'?'sim_new'+(i+1):k+'_new',x:p[0],y:p[1],hx:p[0],hy:p[1]}));for(const k in TOOLS)this.th.push({k:'brush',b:k,at:'tool',art:k,x:TOOLS[k][0],y:TOOLS[k][1],hx:TOOLS[k][0],hy:TOOLS[k][1]});};
 g.onView=function(v){const H=v.H;this.fl=Math.round(H-v.bot);this.dy=H<360?Math.round((360-H)*0.63):-Math.round((H-360)*0.5);this.fz=H>420?20:17;};
 g.begin=function(){this.tell([[V,SAY.hi]],()=>this.turnOn());};
 g.tell=function(l,then,slow){this.talk={l:l.filter(p=>p[0]===V).map(p=>p[1]),all:1};this.nod=0.3;S.speak(this.rt,l,slow);this.wait('talk',0.15,()=>{this.talk=null;then();});};
 g.wait=function(ph,w,then){this.ph=ph;this.w=w;this.then=then;};

 /* ---------- a phone ---------- */
 g.turnOn=function(){const rt=this.rt,t=rt.nextTurn();if(!t){this.finish();return;}
  const lv=this.level,last=t.phase==='finale';let w;if(last&&this.mine)w=MINE;else{const fit=FIT[t.word.id],fresh=this.order.filter(q=>!this.used[q.id]),l=fresh.length?fresh:this.order;w=l.find(q=>fit&&fit.indexOf(q.k)>=0)||l[0];if(t.demo)w=WHO[0];this.used[w.id]=1;if(this.order.every(q=>this.used[q.id]))this.used={};this.used[w.id]=1;}
  if(!t.demo)this.n++;this.who=w;this.stock();this.old=w.col==='old';this.face=w.k==='screen'?'front':'back';this.lit=0;this.flip=0;this.slide=1;this.sand=w.k==='sand'?this.grit():null;this.song=!!w.song;this.tries=0;this.show=0;this.key=null;this.h=null;
  const add=(k,art,x,y,o)=>{const q=Object.assign({k,age:'old',at:'phone',art,x,y,hx:x,hy:y},o||{});this.th.push(q);return q;},bad=w.k==='battery'||w.k==='mine';
  this.steps=this.plan(w.k,lv,t.demo);const nS=this.steps.filter(s=>s.k==='screw').length;
  add('sim',w.k==='sim'?'sim_old':'sim_ok',SPOT.sim[0]+(this.old?4:0),SPOT.sim[1]+(this.old?5:0));add('battery',bad?'battery_old':'battery_ok',SPOT.battery[0]+(this.old?4:0),SPOT.battery[1]+(this.old?5:0));
  add('screen',this.old?'oldfront':w.k==='screen'?'screen_cracked':w.k==='mine'?'screen_wet':'screen_ok',SPOT.screen[0],SPOT.screen[1]+(this.old?2:0));if(this.face==='back'){add('back',this.old?'oldback':'back_'+w.col,SPOT.back[0],SPOT.back[1]);for(let i=0;i<nS;i++)add('screw','screw',HOLES[i][0]+(i?-3:3),HOLES[i][1]);}
  this.big=1;this.si=0;const s=w===MINE?[[V,SAY.mine],[HER,w.say]]:[[w.id,w.say]];this.cust=w.say;S.speak(rt,s);Sound.place();P.bell();this.wait('meet',t.demo?0.5:0.7,()=>{this.cust=null;this.big=0;this.ask(true);});};
 /* the steps of a repair: {k, src(thing) fits, dst, say:[lines]} */
 g.plan=function(k,lv,demo){const o=[],any=()=>pick(['sdish','bdish']),out=(q,d)=>o.push({k:'out',q,dst:d,say:[OUT[q],IT[d]]}),neu=q=>o.push({k:'in',q,age:'new',dst:'phone',say:lv<2||demo?[TAKE(q),PUT(q,'the')]:[PUT(q,'a')]}),the=q=>o.push({k:'in',q,age:'old',dst:'phone',say:[PUT(q,'the')]}),off=()=>o.push({k:'off',say:[SAY.backOff]}),on=()=>o.push({k:'cover',dst:'phone',say:[SAY.backOn]}),
  /* out onto the cloth, then either the same one goes back or a new one goes in: only "a" or "the" tells which */
  swap=q=>{out(q,'cloth');if(Math.random()<0.5)the(q);else neu(q);};
  if(demo){out('screen','box');neu('screen');}
  else if(k==='screen'){out('screen','box');if(lv>1)swap('battery');neu('screen');}
  else if(k==='battery'){const a=any();o.push({k:'screw',i:0,dst:a,say:[SCREW[0],DISH(a)]});if(lv>2){const b=any();o.push({k:'screw',i:1,dst:b,say:[SCREW[1],DISH(b)]});}off();if(lv>1&&Math.random()<0.6)swap('sim');out('battery','box');neu('battery');on();}
  else if(k==='sand'){const b=pick(['small','big']);off();o.push({k:'brush',b,say:[BRUSH(b),SAY.clean]});if(lv>1)swap('sim');on();}
  else if(k==='sim'){off();if(lv>1)out('battery','cloth');out('sim','box');neu('sim');if(lv>1){if(Math.random()<0.6)the('battery');else neu('battery');}on();}
  else{off();out('battery','box');neu('battery');on();out('screen','box');neu('screen');}
  o.push({k:'on',say:[SAY.on]});if(lv>2&&!demo&&(this.n===2||this.n===4)&&k!=='mine')o.push({k:'wifi',say:[SAY.wifi]});return o;};
 g.st=function(){return this.steps[this.si];};
 g.ask=function(first){const s=this.st();if(!s){this.done();return;}this.ph='ask';this.act=0;this.plan2=null;this.wrong=0;this.talk={l:s.say};this.nod=0.3;const l=s.say.map(q=>[V,q]);if(!first&&!this.rt.turn.demo&&s.k!=='on'&&Math.random()<0.3)l.unshift([V,pick(GOODS)]);
  if(s.k==='wifi'){this.keys();s.code.forEach(c=>l.push([V,sayCh(c)]));}S.speak(this.rt,l,this.rt.turn.slow&&this.level<2||this.rt.dir.slow);};
 g.again=function(slow){const s=this.st();if(!s)return;const l=s.k==='wifi'?s.code.slice(this.key.got.length).map(c=>[V,sayCh(c)]):s.say.map(q=>[V,q]);this.talk={l:s.say};this.nod=0.3;S.speak(this.rt,l,slow);};
 g.live=function(){const t=this.rt.turn;return this.ph==='ask'&&!!t&&!t.done&&!t.timeUp&&!(this.rt.lockT>0);};
 g.onHear=function(){if(this.live())this.again(this.rt.dir.slow);};
 g.onHint=function(){if(!this.live())return;this.rt.hint();this.show=6;this.again(true);};

 /* ---------- right or wrong ---------- */
 g.fits=function(q){const s=this.st();if(!s||!q)return false;if(s.k==='screw')return q.k==='screw'&&q.at==='phone';if(s.k==='out')return q.k===s.q&&q.at==='phone';if(s.k==='in')return q.k===s.q&&(s.age==='new'?q.at==='tray':q.at==='cloth');if(s.k==='off')return q.k==='back'&&q.at==='phone';if(s.k==='cover')return q.k==='back';if(s.k==='brush')return q.k==='brush'&&q.b===s.b;return false;};
 g.nameOf=function(q){return q.k==='brush'?'the '+q.b+' brush':q.k==='screw'?'a screw':q.k==='back'?'the back':q.age==='new'?'a new '+NOUN[q.k]:q.at==='phone'?'the '+NOUN[q.k]:'the old '+NOUN[q.k];};
 g.right=function(x,y,hold){const rt=this.rt;for(let i=0;i<6;i++)this.fx.push({k:'spark',x,y,vx:rnd(-60,60),vy:rnd(-80,-20),t:0,l:0.45});Sound.right(Math.min(8,this.si));this.show=0;this.si++;this.wait('beat',hold||0.32,()=>this.ask());};
 g.miss=function(line,x,y){const rt=this.rt,t=rt.turn;rt.fxWrong(x,y-this.dy);if(!t.missed)rt.markMiss();this.wrong++;if(this.wrong>1)this.show=6;this.talk={l:[line],all:1,bad:1};this.nod=0.3;this.shake=0.4;S.speak(rt,[[V,line]]);this.wait('oops',0.7,()=>{if(this.wrong>2){this.byDev();return;}this.ph='ask';this.act=0;this.plan2=null;this.again(true);});};
 /* three tries at one step: Dev does it for her while she watches, and they go on */
 g.byDev=function(){const s=this.st();if(s.k==='wifi'){this.key.got.push(s.code[this.key.got.length]);if(this.key.got.length<4){this.wrong=0;this.ph='ask';this.act=0;this.again(true);return;}this.si++;this.wait('beat',0.6,()=>this.ask());return;}
  this.tell([[V,SAY.late]],()=>{this.talk={l:s.say,all:1};this.doStep(s);this.si++;this.wait('help',s.k==='cover'?1.3:0.8,()=>this.ask(true));});};
 /* she lets go of a part over a place (null: over nothing) */
 g.drop=function(q,d){const s=this.st();this.h=null;
  if(q.k==='back'&&q.at==='phone'){if(d==='phone'){this.home(q);return;}if(s.k!=='off'){this.home(q);this.miss("That's the back.",q.x,q.y);return;}q.at='mat';q.hx=BACK[0];q.hy=BACK[1];this.home(q);this.right(PX+48,PY+60);return;}
  if(!d||q.k!=='brush'&&d===q.at){this.home(q);return;}
  const p=PLACE[d],mx=p[0]+p[2]/2,my=p[1]+p[3]/2;
  if(!this.fits(q)){this.home(q);this.miss("That's "+this.nameOf(q)+'.',mx,my);return;}
  if(s.k==='brush'){if(d==='phone')return;this.home(q);return;}
  if(s.k==='cover'){if(d!=='phone'){this.home(q);return;}this.cover(q);return;}
  if(d!==s.dst){this.home(q);this.miss("That's "+(CALLED[d]||'the phone')+'.',mx,my);return;}
  this.land(q,d);this.right(mx,Math.max(my-20,60));};
 g.home=function(q){q.mv={x:q.x,y:q.y,t:0,d:0.22};};
 g.land=function(q,d){const s=this.st();if(d==='phone'){q.at='phone';q.now=1;const p=SPOT[q.k];q.hx=p[0]+(this.old&&q.k!=='screen'?4:0);q.hy=p[1]+(this.old&&q.k!=='screen'?5:0);Sound.tone(700,0.04,'square',0.04);Sound.tone(1100,0.05,'square',0.04,null,0.07);this.click={x:q.hx,y:q.hy,t:0};}
  else{q.at=d;const p=SPOT[d],n=this.th.filter(o=>o!==q&&o.at===d).length;q.hx=p[0]+(d==='bdish'||d==='sdish'?(n%2?6:-4):n*7);q.hy=p[1]+(n%2?5:0);Sound.place();if(q.k==='screw'){Sound.tone(1900,0.05,'triangle',0.05);Sound.tone(2300,0.08,'triangle',0.04,null,0.08);}if(q.k==='sim'&&this.song)this.song=false;if(q.k==='battery')this.song=false;}
  this.home(q);};
 g.cover=function(q,dev){q.at='phone';q.hx=SPOT.back[0];q.hy=SPOT.back[1];this.home(q);Sound.tone(300,0.05,'square',0.05);Sound.tone(520,0.06,'square',0.04,null,0.08);
  this.th.forEach(o=>{if(o.k==='screw'){const i=this.th.filter(z=>z.k==='screw').indexOf(o);o.at='phone';o.hx=HOLES[i][0]+(i?-3:3);o.hy=HOLES[i][1];o.mv={x:o.x,y:o.y,t:-0.15-i*0.1,d:0.35};}});
  this.fx.push({k:'none',x:0,y:0,t:0,l:0.1});this.flipT=0.5;if(!dev)this.right(PX+48,PY+60,1.05);};
 g.power=function(){const w=this.who;if(this.st().k!=='on')return;this.lit=0.01;Sound.tone(523,0.12,'sine',0.07);Sound.tone(784,0.14,'sine',0.07,null,0.12);Sound.tone(1047,0.3,'sine',0.07,null,0.25);this.right(PX+48,PY+70,0.7);};
 /* the light is on: the customer is happy, the phone goes back */
 g.done=function(){const rt=this.rt,t=rt.turn,w=this.who;rt.fxRight(PX+48,PY+120-this.dy);if(t.special)rt.fxHearts(PX+48,PY+44-this.dy);rt.endTurn();this.talk=null;
  if(w===MINE){this.tell([[V,SAY.wall]],()=>{this.msg={i:0,n:0,t:0,said:-1,k:0};this.ph='msg';});return;}
  if(this.song===false&&w.song)this.tune=SONG2;this.cust=w.thx;this.big=1;S.speak(rt,[[w.id,w.thx]]);this.wait('thx',0.5,()=>this.leave());};
 g.leave=function(){this.cust=null;this.big=0;this.talk=null;this.tune=null;this.out=true;Sound.pick();this.wait('gap',0.45,()=>{this.out=false;this.who=null;this.turnOn();});};
 g.finish=function(){if(this.over)return;this.over=true;this.who=null;this.th=this.th.filter(q=>q.at==='tray'||q.at==='tool');this.tell([[V,SAY.end]],()=>this.rt.endRound());};
 /* time is up: Dev finishes the phone himself, and she sees every step that was left */
 g.onTimeUp=function(turn){const rt=this.rt;this.fin.stop();if(this.h){const q=this.h.q;this.h=null;this.home(q);}this.key=null;rt.endTurn(turn);this.tell([[V,SAY.late]],()=>this.help());};
 g.help=function(){const s=this.st();if(!s){this.talk=null;this.leave();return;}this.talk={l:s.say,all:1};this.doStep(s);this.si++;this.wait('help',s.k==='cover'?1.2:0.75,()=>this.help());};
 g.doStep=function(s){const q=this.th.find(o=>this.fits(o));if(s.k==='off'&&q){q.at='mat';q.hx=BACK[0];q.hy=BACK[1];this.home(q);}else if(s.k==='brush'){this.sand=null;Sound.pop();}else if(s.k==='on')this.lit=0.01;else if(s.k==='cover'&&q)this.cover(q,true);else if(q)this.land(q,s.dst);};

 /* ---------- the wifi password, by ear ---------- */
 g.keys=function(){const s=this.st();if(!s.code){const a=pick(LET),b=pick(LET.filter(l=>l!==a)),n=shuffle([1,2,3,4,5,6,7,8,9]);s.code=[a,String(n[0]),b,String(n[1])];const ls=[a,b];(LIKE[a]+LIKE[b]).split('').concat(shuffle(LET)).forEach(l=>{if(ls.length<6&&ls.indexOf(l)<0)ls.push(l);});s.keys=ls.sort().concat(n.slice(0,6).sort().map(String));}
  this.key={got:[],t:0};};
 g.keyBox=function(i){const y0=Math.round(this.keyY()+58);return {x:169+(i%6)*51,y:y0+Math.floor(i/6)*48,w:46,h:43};};
 g.keyY=function(){return Math.max(44+this.rt.vw.top,Math.round((this.fl-52-162)/2)+12);};
 g.type=function(i){const s=this.st(),k=s.keys[i],c=s.code[this.key.got.length],b=this.keyBox(i);this.key.down=i;this.key.dt=0.15;if(k===c){this.key.got.push(k);Sound.tone(500+this.key.got.length*90,0.06,'square',0.04);this.show=0;if(this.key.got.length===4){this.rt.test('password',true);this.right(PX+48,PY+60,0.6);}}else this.miss(sayCh(c),b.x+23,b.y+20+this.dy);};

 /* ---------- her finger ---------- */
 g.sizeOf=function(q){const b=B[q.art];return [b[2],b[3]];};
 g.canTake=function(q){if(q.at==='tray'||q.at==='tool'||q.at==='cloth'||q.at==='box'||q.at==='mat')return q.k!=='screw';if(q.at!=='phone')return false;const on=k=>this.th.some(o=>o.k===k&&o.at==='phone');
  if(this.face==='back'){if(q.k==='screw')return true;if(q.k==='back')return !on('screw')||true;return q.k!=='screen'&&!on('back');}return q.k==='screen'||q.k!=='back'&&q.k!=='screw'&&!on('screen');};
 g.boxOf=function(q){const s=this.sizeOf(q);let w=s[0],h=s[1],x=q.x-w/2,y=q.y-h/2;if(q.at==='tray'){const lim=q.k==='screen'?207:q.k==='battery'?279:279;h=Math.min(h,lim-y);}if(q.at==='box'&&q.k==='screen'){x=393;y=203;w=60;h=55;}if(q.at==='mat')h=58+40;if(q.k==='brush'){const m=q.b==='small'?12:2;x-=m;w+=m*2;}const m=Math.max(0,(31-w)/2);return {x:x-m,y:y-Math.max(0,(31-h)/2),w:Math.max(31,w),h:Math.max(31,h)};};
 g.thingAt=function(x,y){let best=null,bs=1e9;for(const m of[1,7]){this.th.forEach((q,i)=>{if(!this.canTake(q)||q.mv&&q.mv.t<0.05)return;const b=this.boxOf(q);if(x<b.x-m||x>b.x+b.w+m||y<b.y-m||y>b.y+b.h+m)return;const v=q.at==='tray'?Math.hypot(x-b.x-b.w/2,y-b.y-b.h/2)*20-i:b.w*b.h;if(v<bs){bs=v;best=q;}});if(best)return best;}return null;};
 g.placeAt=function(x,y,m){for(const k of['sdish','bdish','box','cloth','phone']){const p=PLACE[k];if(x>=p[0]-m&&x<=p[0]+p[2]+m&&y>=p[1]-m&&y<=p[1]+p[3]+m)return k;}return null;};
 g.take=function(q,x,y,stick){this.h={q,x,y,sx:x,sy:y,t:0,un:q.k==='screw'&&q.at==='phone'?0.001:0,stick:!!stick};q.mv=null;Sound.pick();};
 g.onDown=function(x,y){if(this.ph==='msg'){this.msgNext();return true;}if(!this.live())return false;const s=this.st(),Y=y+this.dy;
  if(s.k==='wifi'){const i=s.keys.findIndex((k,j)=>P.inBox(this.keyBox(j),x,y,2));if(i<0)return false;this.type(i);return true;}
  if(s.k==='on'){if(Math.abs(x-PX-48)<56&&Y>PY+70&&Y<PY+200){this.power();return true;}return false;}
  if(this.h&&this.h.stick){const h=this.h,d=this.placeAt(x,Y,6);if(h.un)return true;if(d&&!(h.q.k==='brush'&&d!=='phone')){this.put(d);return true;}const o=this.thingAt(x,Y);this.h=null;this.home(h.q);if(!o||o===h.q)return true;this.take(o,x,Y);return true;}
  const q=this.thingAt(x,Y);if(!q)return false;this.take(q,x,Y);return true;};
 /* the tapped way: the part flies over by itself */
 g.put=function(d){const h=this.h,q=h.q;if(q.k==='brush'&&d==='phone'&&this.fits(q)){h.self=0.001;return;}if(q.k==='back'&&q.at==='phone'&&d!=='phone'){this.drop(q,d);return;}this.drop(q,d);};
 g.onMove=function(x,y){const h=this.h;if(!h||h.stick)return;h.x=x;h.y=y+this.dy;if(h.un&&Math.hypot(h.x-h.sx,h.y-h.sy)>26){const q=h.q;this.h=null;this.home(q);S.toast(this,'Hold the screw a moment.',1.8);}};
 g.onUp=function(x,y,cancel){const h=this.h;if(!h||h.stick)return;if(cancel){this.h=null;this.home(h.q);return;}
  if(Math.hypot(h.x-h.sx,h.y-h.sy)<10&&h.t<0.45||h.un){h.stick=true;if(h.q.k==='back'&&h.q.at==='phone'&&this.st().k==='off'){this.drop(h.q,null);}return;}
  const q=h.q,far=Math.hypot(q.x-q.hx,q.y-q.hy);let d=this.placeAt(q.x,q.y,2)||this.placeAt(h.x,h.y,0);if(q.k==='back'&&q.at==='phone')d=far>34?null:'phone';this.drop(q,d);};
 g.targets=function(){if(!this.live())return [];const s=this.st(),o=-this.dy;if(s.k==='wifi')return s.keys.map((k,i)=>Object.assign({id:'k'+i},this.keyBox(i)));if(s.k==='on')return [{id:'on',x:PX+26,y:PY+140+o,w:44,h:36}];
  if(this.h){if(this.h.un||this.h.self)return [];return (this.h.q.k==='brush'?['phone']:['sdish','bdish','cloth','box','phone']).map(k=>({id:'d'+k,x:PLACE[k][0],y:PLACE[k][1]+o,w:PLACE[k][2],h:PLACE[k][3]}));}
  return this.th.map((q,i)=>{const b=this.boxOf(q);return {id:'t'+i,x:b.x,y:b.y+o,w:b.w,h:b.h,q};}).filter(b=>this.canTake(b.q));};
 g.pick=function(id){if(!this.live())return;const s=this.st();if(id==='on'){this.power();return;}if(id[0]==='k'){this.type(+id.slice(1));return;}if(id[0]==='d'){if(this.h&&!this.h.un)this.put(id.slice(1));return;}
  const q=this.th[+id.slice(1)];if(!q)return;if(q.k==='back'&&q.at==='phone'){this.drop(q,null);return;}this.take(q,q.x,q.y,true);};

 /* ---------- the sand ---------- */
 g.grit=function(){const c=[];for(let j=0;j<12;j++)for(let i=0;i<7;i++)c.push([6+i*11.7,6+j*12]);return {cv:null,c,n:c.length};};
 g.rub=function(x,y,r){const s=this.sand;if(!s)return;const X=x-PX-7,Y=y-PY-11,n=s.c.length;s.c=s.c.filter(q=>Math.hypot(q[0]-X,q[1]-Y)>r+3);if(s.cv){const d=s.cv.getContext('2d');d.globalCompositeOperation='destination-out';d.fillStyle='#000';for(let j=-r;j<r;j+=2){const w=Math.round(Math.sqrt(r*r-j*j)+rnd(-2,2));d.fillRect(Math.round(X-w),Math.round(Y+j),w*2,2);}d.globalCompositeOperation='source-over';}
  if(s.c.length<n){for(let i=0;i<5;i++)this.fx.push({k:'sand',x:x+rnd(-r,r),y:y+rnd(-8,8),vx:rnd(-90,90),vy:rnd(-70,20),t:0,l:rnd(0.3,0.7)});Sound.tone(rnd(1800,2600),0.05,'triangle',0.018);}
  if(s.c.length<=9){this.sand=null;const q=this.h&&this.h.q;this.h=null;if(q)this.home(q);this.right(PX+48,PY+60);}};

 /* ---------- her brother's messages ---------- */
 g.msgNext=function(){const m=this.msg;if(!m||m.t<0.25||m.n<WU.length)return;if(m.i<WU.length-1){m.i++;m.t=0;}else if(!m.end){m.end=1;this.rt._talk=(this.rt._talk|0)+1;this.rt.talkT=0;this.rt.fxHearts(320,120);this.msg=null;this.big=0;this.wait('gap',0.6,()=>{this.out=true;this.wait('gap',0.45,()=>{this.out=false;this.who=null;this.turnOn();});});}};
 g.stepMsg=function(dt){const m=this.msg,rt=this.rt;if(!m)return;m.t+=dt;m.k=Math.min(1,m.k+dt*2.5);
  if(m.n<WU.length){m.c=(m.c||0)-dt;if(m.k>=1&&m.c<=0){m.n++;m.c=0.13;Sound.tone(880+m.n*30,0.07,'sine',0.06);if(m.n===WU.length)m.t=0;}return;}
  if(m.said!==m.i){m.said=m.i;S.speak(rt,[['laowu',WU[m.i]]]);}
  if(rt.auto?m.t>0.45:m.t>1.6&&!(rt.talkT>0)||m.t>9)this.msgNext();};

 /* ---------- the clockwork ---------- */
 g.update=function(dt){const rt=this.rt,sp=Math.max(0.9,rt.speed()),ez=k=>1-Math.pow(k,dt);S.toastStep(this,dt);for(const k of['nod','shake'])if(this[k]>0)this[k]-=dt;if(this.show>0)this.show-=dt;
  this.slide=Math.max(0,Math.min(1,this.slide+(this.out?dt*3:-dt*2.6*sp)));this.bigK=(this.bigK||0)+((this.big?1:0)-(this.bigK||0))*ez(0.002);
  if(this.lit>0)this.lit=Math.min(1,this.lit+dt*2.5);if(this.key&&this.key.dt>0)this.key.dt-=dt;if(this.click&&(this.click.t+=dt)>0.4)this.click=null;
  if(this.flipT!=null){const a=this.flipT;this.flipT-=dt*1.25;if(a>0&&this.flipT<=0)Sound.tone(260,0.09,'triangle',0.06,420);if(a>-0.25&&this.flipT<=-0.25){this.face='front';}if(this.flipT<-0.5)this.flipT=null;}
  this.fx.forEach(f=>{f.t+=dt;f.x+=(f.vx||0)*dt;f.y+=(f.vy||0)*dt;if(f.k==='sand'||f.k==='spark')f.vy+=260*dt;});this.fx=this.fx.filter(f=>f.t<f.l);
  for(const q of this.th)if(q.mv){const m=q.mv;m.t+=dt;const k=Math.max(0,Math.min(1,m.t/m.d)),e=k*k*(3-2*k);q.x=m.x+(q.hx-m.x)*e;q.y=m.y+(q.hy-m.y)*e;q.up=Math.sin(k*Math.PI)*10;if(k>=1){q.mv=null;q.up=0;q.x=q.hx;q.y=q.hy;}}
  /* what she holds hangs a little behind her finger */
  const h=this.h;if(h){h.t+=dt;const q=h.q;if(h.un){h.un+=dt*2.1*(h.stick?1.3:1);h.tk=(h.tk||0)-dt;if(h.tk<=0){h.tk=0.09;Sound.tone(420+h.un*260,0.03,'square',0.02);}if(h.un>=1){h.un=0;Sound.tone(1500,0.06,'triangle',0.06);if(!h.stick){h.sx=h.x-99;}}}
   else{let tx=h.x,ty=h.y-S.holdY();if(h.stick){tx=q.hx;ty=q.hy-12;}if(h.self){h.self+=dt*1.5;const a=h.self;tx=PX+48+Math.sin(a*9)*34;ty=PY+Math.min(150,a*70)-10;if(a>2.4)h.self=0.001;}
    if(q.k==='brush'&&!h.stick)ty-=q.b==='big'?30:27;const far=q.k==='back'&&q.at==='phone'&&Math.hypot(tx-q.hx,ty-q.hy)<30,k=far?0.22:1,g0=q.k==='battery'?0.0009:q.k==='screen'||q.k==='back'?0.0016:0.00002;q.x+=(q.hx+(tx-q.hx)*k-q.x)*ez(g0);q.y+=(q.hy+(ty-q.hy)*k-q.y)*ez(g0);q.up=10;
    if(q.k==='back'&&q.at==='phone'&&!far&&!h.pop){h.pop=1;Sound.tone(240,0.06,'square',0.06);Sound.tone(420,0.05,'square',0.04,null,0.05);}
    if(q.k==='brush'){const ty2=q.y+(q.b==='big'?32:28),on=this.placeAt(q.x,ty2,4)==='phone';if(on&&this.live()){if(!this.fits(q))this.drop(q,'phone');else this.rub(q.x,ty2,q.b==='big'?23:17);}}}}
  /* the phone that only plays one song */
  if((this.song||this.tune)&&!(rt.talkT>0)&&this.slide<0.3){this.songT-=dt;if(this.songT<=0){const m=this.tune||SONG;this.songT=0.27;Sound.tone(m[this.songI++%m.length],0.16,'triangle',0.028);if(this.songI%2)this.fx.push({k:'note',x:PX+48+rnd(-20,20),y:PY+30,vx:rnd(-18,18),vy:-34,t:0,l:1.3});}}
  this.stepMsg(dt);
  if(/^(talk|meet|beat|oops|thx|help)$/.test(this.ph)&&rt.turn&&!rt.turn.done&&!(rt.talkT>0.05))rt.talkT=0.05;
  if(/^(gap|talk|meet|beat|oops|thx|help)$/.test(this.ph)&&(!(rt.talkT>0.06)||this.ph==='gap'||this.ph==='beat')){this.w-=dt*sp;if(this.w<=0){const f=this.then;this.then=null;if(f)f();else if(this.ph==='gap')this.turnOn();}}
  this.auto(dt);this.fin.step(dt);};
 /* self-play: the same finger, the same parts */
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(f.busy()||rt.talkT>0||!this.live()||this.slide>0||this.h||this.flipT!=null)return;const demo=!!rt.turn.demo;this.act+=dt;if(this.act<(demo?0.4:0.2))return;this.act=0;
  const s=this.st(),o=-this.dy,hold=S.holdY(),v=demo?330:560,bad=!!(rt.auto&&rt.err&&!demo&&Math.random()<rt.err);if(!f.moved){f.x=330;f.y=200;f.moved=1;}
  if(s.k==='on'){f.go([[PX+48,PY+163+o,0.2]],null,v);return;}
  if(s.k==='wifi'){const c=s.code[this.key.got.length];let i=s.keys.indexOf(c);if(bad)i=(i+1)%12;const b=this.keyBox(i);f.go([[b.x+23,b.y+22,0.08]],null,v);return;}
  let q=this.th.find(z=>this.fits(z)&&(z.at!=='tray'||Math.random()<0.5))||this.th.find(z=>this.fits(z)),d=s.dst;if(!q)return;
  if(bad){if(d&&d!=='phone')d=pick(['box','cloth','sdish','bdish'].filter(z=>z!==d));else{q=this.th.find(z=>z.k==='brush'&&!(s.k==='brush'&&z.b===s.b));d='phone';}}
  const b=this.boxOf(q),x=b.x+b.w/2,y=Math.min(b.y+b.h/2,b.y+40),go=(X,Y)=>[X,Y+o+hold,0];
  if(q.k==='brush'){const pts=[[x,y+o,0.1]];for(let i=0;i<7;i++){const Y=PY+20+i*24;pts.push(go(PX+8,Y).slice(0,2).concat(0.05),go(PX+90,Y).slice(0,2).concat(0.05));}f.go(pts,null,v+120);return;}
  if(s.k==='off'&&!bad){f.go([[x,y+o+30,0.1],go(BACK[0],BACK[1])],null,v*0.8);return;}
  const e=d==='phone'?SPOT[q.k]||SPOT.back:SPOT[d];f.go([[x,y+o,q.k==='screw'?0.7:0.12],go(e[0],e[1]).slice(0,2).concat(0.22)],null,v);};
 /* ---------- the picture ---------- */
 const bit=(c,n,x,y)=>{const b=B[n],im=pic(BITS);if(im)c.drawImage(im,b[0],b[1],b[2],b[3],Math.round(x),Math.round(y),b[2],b[3]);};
 const frameBox=(c,b,t,col)=>{const k=2+Math.sin(t*7)*1.5;c.lineWidth=5;c.strokeStyle=INK;c.strokeRect(b[0]-k,b[1]-k,b[2]+k*2,b[3]+k*2);c.lineWidth=3;c.strokeStyle=col||GOLD;c.strokeRect(b[0]-k,b[1]-k,b[2]+k*2,b[3]+k*2);c.lineWidth=1;};
 g.bench=function(c){const v=this.rt.vw,im=pic(BG),dy=this.dy;c.imageSmoothingEnabled=false;R(c,-v.l,0,v.W,v.H,'#a07048');if(!im)return;const put=(fx,fy,x,y)=>{c.save();c.translate(x+(fx?640:0),y+(fy?360:0));c.scale(fx?-1:1,fy?-1:1);c.drawImage(im,0,0);c.restore();};
  const xs=[[0,0]];if(v.l>0)xs.push([1,-640]);if(v.r>0||v.W-v.l>640)xs.push([1,640]);for(const [f,x] of xs)put(f,0,x,-dy);
  /* a taller screen sees more bench: its plain back edge and front edge once more */
  if(dy<0||v.H>360-dy)for(let i=0;i*36<v.H;i++){if(-dy-36*(i+1)>-36)for(const [f,x] of xs){c.save();c.beginPath();c.rect(x,-dy-36*(i+1),640,36);c.clip();c.translate(x+(f?640:0),-dy-36*i);c.scale(f?-1:1,-1);c.drawImage(im,0,342,640,18,0,0,640,36);c.restore();}
   const y=360-dy+i*18;if(y<v.H)for(const [f,x] of xs){c.save();c.translate(x+(f?640:0),y+(i%2?0:18));c.scale(f?-1:1,i%2?1:-1);c.drawImage(im,0,342,640,18,0,0,640,18);c.restore();}}};
 g.draw=function(c,t){const rt=this.rt,v=rt.vw,h=this.h,s=this.live()&&this.st(),hint=this.show>0&&s;this.bench(c);c.save();c.translate(0,-this.dy);c.imageSmoothingEnabled=false;
  bit(c,'driver',DRIVER[0]-8,DRIVER[1]-46);const at=a=>this.th.filter(q=>q.at===a&&!(h&&h.q===q&&!h.un)&&!q.mv);
  /* the tray: everything stands behind the front edge of its place */
  for(const [k,x,y,w,b] of[['screen',491,91,138,208],['battery',491,215,78,280],['sim',575,215,54,280]]){c.save();c.beginPath();c.rect(x,y,w,b-y);c.clip();at('tray').filter(q=>q.k===k).forEach(q=>{this.shadow(c,q,2);this.part(c,q);});c.restore();R(c,x+2,b-1,w-4,1.5,'#23584b');}
  if(rt.written(rt.turn)&&this.who){plate(c,'new screens',560,188,{h:18,pad:12,flat:1});}
  at('tool').forEach(q=>{this.shadow(c,q,3);this.part(c,q);});['sdish','bdish','cloth'].forEach(k=>at(k).forEach(q=>{this.shadow(c,q,2);this.part(c,q);}));
  const bk=at('mat');if(bk.length){bk.forEach(q=>{this.shadow(c,q,3);this.part(c,q);});bit(c,'box',380,190);}
  c.save();c.beginPath();c.rect(393,203,60,55);c.clip();at('box').forEach(q=>{this.part(c,q);if(q.k==='screen'){c.globalAlpha=0.35;R(c,393,203,60,8,'#0f0623');R(c,393,203,5,55,'#0f0623');c.globalAlpha=1;}});c.restore();
  if(this.who&&rt.written(rt.turn)&&!this.key){plate(c,'small dish',46,163,{h:18,pad:10,flat:1});plate(c,'big dish',130,169,{h:18,pad:10,flat:1});plate(c,'cloth',232,171,{h:18,pad:12,flat:1});plate(c,'box',423,271,{h:18,pad:12,flat:1});}
  if(this.who)this.phone(c,t);
  /* where a held part would go */
  if(h&&!h.un&&!h.stick&&this.live()){const q=h.q,d=this.placeAt(q.x,q.y,2)||this.placeAt(h.x,h.y,0);if(d&&d!==q.at&&q.k!=='brush'){c.globalAlpha=0.8;frameBox(c,PLACE[d],0,'#fff4dc');c.globalAlpha=1;}}
  if(h&&h.stick&&!h.un&&!h.self){(h.q.k==='brush'?['phone']:['sdish','bdish','cloth','box','phone']).forEach(k=>{c.globalAlpha=0.55+0.3*Math.sin(t*6);c.strokeStyle='#fff4dc';c.lineWidth=2;const p=PLACE[k];c.strokeRect(p[0]-2,p[1]-2,p[2]+4,p[3]+4);c.globalAlpha=1;c.lineWidth=1;});}
  if(hint&&s.k!=='wifi'){const q=h?h.q:this.th.find(z=>this.fits(z)&&this.canTake(z));if(s.k==='on')frameBox(c,[PX+30,PY+148,36,24],t);else{if(q&&!h){const b=this.boxOf(q);frameBox(c,[b.x,b.y,b.w,b.h],t);}if(s.dst||s.k==='brush')frameBox(c,PLACE[s.dst||'phone'],t+0.5,'#7ff0b8');}}
  this.th.forEach(q=>{if(q.mv||h&&h.q===q&&!h.un){this.shadow(c,q,3+(q.up||0));c.save();c.translate(0,-(q.up||0)*0.6);this.part(c,q);c.restore();}});
  for(const f of this.fx){const k=f.t/f.l;if(f.k==='spark')R(c,Math.round(f.x),Math.round(f.y),2,2,k<0.5?'#fff6c8':GOLD);else if(f.k==='sand')R(c,Math.round(f.x),Math.round(f.y),2,2,k<0.5?'#f7e9ce':'#dda76e');else if(f.k==='note'){c.globalAlpha=1-k;const x=Math.round(f.x+Math.sin(f.t*6)*4),y=Math.round(f.y);R(c,x,y,2,11,INK);R(c,x+2,y,5,2,INK);R(c,x-4,y+9,6,4,INK);c.globalAlpha=1;}}
  /* the ceiling fan turns: its long shadow goes over the bench */
  c.fillStyle='rgba(20,12,30,0.04)';for(let i=0;i<4;i++){const a=t*0.55+i*1.5708;c.beginPath();c.moveTo(320,190);c.lineTo(320+Math.cos(a)*460,190+Math.sin(a)*460);c.lineTo(320+Math.cos(a+0.24)*460,190+Math.sin(a+0.24)*460);c.fill();}
  c.restore();if(this.key&&this.st()&&this.st().k==='wifi')this.pad(c,t,hint);this.people(c,t);if(this.msg)this.wu(c,t);S.toastDraw(c,this,330,this.fl-84);this.fin.draw(c);};
 const DARK={};/* the dark shape of a part, for its shadow */
 g.shadow=function(c,q,d){const s=this.sizeOf(q),im=pic(BITS);if(!im)return;let k=DARK[q.art];if(!k){const b=B[q.art];k=DARK[q.art]=document.createElement('canvas');k.width=b[2];k.height=b[3];const x=k.getContext('2d');x.drawImage(im,b[0],b[1],b[2],b[3],0,0,b[2],b[3]);x.globalCompositeOperation='source-in';x.fillStyle='#120a14';x.fillRect(0,0,b[2],b[3]);}
  c.globalAlpha=0.32;c.drawImage(k,Math.round(q.x-s[0]/2+d*0.7),Math.round(q.y-s[1]/2+d));c.globalAlpha=1;};
 g.part=function(c,q){const s=this.sizeOf(q);bit(c,q.art,q.x-s[0]/2,q.y-s[1]/2);};
 g.phone=function(c,t){const w=this.who,e=this.slide*this.slide,ox=Math.round(e*250),oy=Math.round(e*190),h=this.h,here=k=>this.th.find(q=>q.k===k&&q.at==='phone'&&!q.mv&&!(h&&h.q===q&&!h.un)),fl=this.flipT!=null&&this.flipT<0?Math.max(0.06,Math.abs(Math.cos(-this.flipT*2*Math.PI))):1;
  c.save();c.translate(ox,oy);c.globalAlpha=0.36;step(c,PX+4+48*(1-fl),PY+6,96*fl,172,'#0a0f14');c.globalAlpha=1;if(this.lit>0){c.save();c.globalCompositeOperation='lighter';for(const [r,a] of[[1.75,0.04],[1.58,0.04],[1.42,0.045],[1.27,0.05],[1.13,0.06]]){c.globalAlpha=a*this.lit;step(c,PX+48-48*r-8,PY+86-86*r+10,96*r+16,172*r-20,'#8fd0ff');}c.restore();}
  if(fl<1){c.translate(PX+48,0);c.scale(fl,1);c.translate(-PX-48,0);}
  bit(c,this.old?'oldbody':'body_'+w.col,PX,PY);const draw=k=>{const q=here(k);if(q)this.part(c,q);return q;};draw('sim');draw('battery');
  if(this.sand){const s=this.sand;if(!s.cv&&pic(BITS)){s.cv=document.createElement('canvas');s.cv.width=82;s.cv.height=146;const b=B.grit;s.cv.getContext('2d').drawImage(pic(BITS),b[0],b[1],82,146,0,0,82,146);}if(s.cv)c.drawImage(s.cv,PX+7,PY+11);}
  if(this.click){const k=this.click.t/0.4;c.globalAlpha=1-k;c.strokeStyle='#fff6c8';c.lineWidth=2;const r=20+k*26;c.strokeRect(this.click.x-r,this.click.y-r,r*2,r*2);c.globalAlpha=1;c.lineWidth=1;}
  if(this.face==='back'){draw('back');this.th.forEach((q,i)=>{if(q.k!=='screw')return;const n=this.th.filter(z=>z.k==='screw').indexOf(q);if(here('back')&&q.at!=='phone')bit(c,'hole',HOLES[n][0]+(n?-3:3)-5,HOLES[n][1]-5);if(q.at==='phone'&&!q.mv){if(h&&h.q===q&&h.un){c.save();c.translate(q.x,q.y-h.un*4);c.rotate(-h.un*7);bit(c,'screw',-7.5,-7.5);c.restore();c.save();c.translate(q.x+3,q.y-2);c.rotate(2.6);bit(c,'driver',-8,-91);c.restore();S.dial(c,q.x,q.y,18,h.un);}else this.part(c,q);}});}
  else{draw('screen');if(this.lit>0&&here('screen'))this.glowing(c,t);}
  c.restore();};
 /* a phone that works: its picture and a word or two from its owner */
 g.glowing=function(c,t){const w=this.who,k=this.lit;c.save();c.globalAlpha=k;if(this.old){const x=PX+19,y=PY+27;R(c,x,y,58,45,'#bfe08a');R(c,x,y,58,3,'#a8cc74');for(let i=0;i<4;i++)R(c,x+3+i*4,y+10-i*2,2,2+i*2,'#2f4a2a');R(c,x+44,y+5,10,5,'#2f4a2a');text(c,w.on[0],x+29,y+27,16,'#2f4a2a','center','J');if(Math.sin(t*5)>0)R(c,x+48,y+36,5,2,'#2f4a2a');c.restore();return;}
  const x=PX+10,y=PY+14,W=76,H=140;c.beginPath();c.rect(x,y,W,H);c.clip();const sky=w.id==='bao'?['#3c1b38','#8d5261','#e89a88']:w.id==='her'?['#4b8ad1','#7cbfe7','#cefbfb']:['#60a3d7','#a2ddf1','#f7e9ce'];R(c,x,y,W,H,sky[0]);R(c,x,y+34,W,H,sky[1]);R(c,x,y+62,W,H,sky[2]);R(c,x+50,y+42,14,14,'#fff6c8');R(c,x+52,y+40,10,18,'#fff6c8');
  R(c,x,y+84,W,30,'#3565a4');for(let i=0;i<5;i++)R(c,x+((i*23+t*6)%90)-10,y+88+i*5,14,1.5,'#cefbfb');R(c,x,y+110,W,34,'#e4c09c');R(c,x,y+110,W,2,'#fbf9eb');R(c,x+14,y+64,3,50,'#5c413f');for(const [a,b,d] of[[-10,60,14],[2,56,16],[14,60,12]])R(c,x+10+a*0.7,y+b,d,3,'#327d48');
  panel(c,x+4,y+8,W-8,w.on.length>1?38:22,'#ffffff',{flat:1});w.on.forEach((s,i)=>text(c,s,x+W/2,y+18+i*15,14,INK,'center'));for(let i=0;i<4;i++)step(c,x+5+i*17.5,y+122,14,13,['#d04f49','#c99130','#3a729f','#589d86'][i]);
  c.restore();};
 /* the note with the password, and the keys under it */
 g.pad=function(c,t,hint){const s=this.st(),k=this.key,y=this.keyY();panel(c,157,y-6,326,164,'#cfe1d6',{foot:'#8eb3ac',lip:'#f3fbf6'});text(c,'WIFI',176,y+23,20,'#23584b','left','J');for(let i=0;i<3;i++){c.strokeStyle='#23584b';c.lineWidth=2.5;c.beginPath();c.arc(226,y+31,5+i*5,-2.3,-0.84);c.stroke();}R(c,224.5,y+29,3,3,'#23584b');c.lineWidth=1;
  for(let i=0;i<4;i++){const x=254+i*52,on=k.got.length===i;panel(c,x,y+4,44,42,on&&Math.sin(t*6)>0?'#fff3a0':'#fffdf4',{flat:1});if(k.got[i])text(c,k.got[i],x+22,y+25,30,INK,'center','J');else R(c,x+12,y+36,20,2,'#b9a98a');}
  s.keys.forEach((q,i)=>{const b=this.keyBox(i),dn=k.down===i&&k.dt>0,lit=hint&&q===s.code[k.got.length];if(lit)step(c,b.x-4,b.y-4,b.w+8,b.h+8,GOLD);panel(c,b.x,b.y+(dn?2:0),b.w,b.h-(dn?2:0),i>5?'#fff4dc':'#ffffff',{flat:dn});text(c,q,b.x+b.w/2,b.y+b.h/2+(dn?1:-1),28,INK,'center','J');});};
 /* Dev in the corner, and the customer: big when they talk, a small card with their patience while she works */
 g.people=function(c,t){const rt=this.rt,fl=this.fl,big=fl>420,z=big?128:96,l=rt.vw.l,tu=rt.turn;c.save();c.imageSmoothingEnabled=true;S.cover(c,C+'si-dev.png',2-Math.min(8,l),fl-z+rt.vw.bot-L.hopY(this.nod),z,z);c.restore();
  const k=this.talk;if(k&&this.ph!=='meet'){const shown=!!k.all||rt.written(tu)||this.show>0,ls=k.l,fs=this.fz,x=z+6-Math.min(8,l),sh=this.shake>0?Math.round(Math.sin(this.shake*50)*3):0;rt.bubbles[shown?'text':'listen']=(rt.bubbles[shown?'text':'listen']|0)+1;
   const lh=fs+4,w=shown?Math.max(...ls.map(s=>textW(c,s,fs)))+48:46,h=shown?ls.length*lh+13:32,y=Math.round(fl-(big?74:26)-h/2-(ls.length>1&&!big?2:0)),yy=Math.min(y,fl-h-3);panel(c,x+sh,yy,w,h,k.bad?'#ffe3da':'#ffffff',{foot:k.bad?'#e0a090':'#d8cdb6'});for(let i=0;i<5;i++){R(c,x+sh-i-0.5,yy+h/2-6+i,1.4,12-2*i,INK);if(i<4)R(c,x+sh+1-i,yy+h/2-4.5+i,1.4,9-2*i,'#fff');}
   if(shown)ls.forEach((s,i)=>text(c,s,x+sh+12,yy+6+lh*(i+0.5)-0.5,fs,INK));P.speaker(c,x+sh+w-(shown?22:28),yy+h/2-6,rt.speaking>0,t);}
  const w=this.who;if(!w)return;const src=C+'si-'+w.id+'.png',e=this.bigK||0,cz=Math.round(38+e*(big?112:84)),cx=Math.round(596-e*58-(1-e)*2),lf=S.left(rt);
  if(e<0.5){const y=fl-45;panel(c,520,y,116,42,'#fff4dc');c.save();c.beginPath();c.rect(523,y+3,40,34);c.clip();R(c,523,y+3,40,34,'#bcd9cf');S.cover(c,src,523,y+38-40,40,40);c.restore();if(lf!=null&&tu&&!tu.done){P.face(c,568+P.faceX(lf,t),y+5,lf,16/13);R(c,590,y+9,40,8,INK);R(c,591,y+10,38,6,'#d8cdb6');R(c,591,y+10,Math.round(38*lf),6,lf>0.5?'#2f9e68':lf>0.25?'#e0a01e':RED);}
   else P.face(c,590,y+8,1,18/13);const n=this.steps.length;for(let i=0;i<n;i++){const X=568+i*Math.min(8,62/n);R(c,X,y+28,5,5,INK);R(c,X+1,y+29,3,3,i<this.si?'#2f9e68':'#efe0c0');}}
  else{S.cover(c,src,cx-cz/2,fl-cz+rt.vw.bot,cz,cz);if(this.cust)S.beside(c,rt,{x:cx-cz/2+8,side:'right',y:Math.max(46,fl-cz-2),lines:this.wrap(c,this.cust,250).map(s=>({s})),shown:true,ty:22});}};
 g.wrap=function(c,s,w){const o=[];let a='';for(const q of s.split(' ')){const b=a?a+' '+q:q;if(textW(c,b,14)>w&&a){o.push(a);a=q;}else a=b;}o.push(a);return o;};
 /* her phone, held in her hand: his fourteen messages, one after the other */
 g.wu=function(c,t){const m=this.msg,rt=this.rt,v=rt.vw,fl=this.fl,k=m.k*m.k*(3-2*m.k);c.globalAlpha=0.62*k;R(c,-v.l,0,v.W,v.H,'#0b1030');c.globalAlpha=1;const H=Math.min(330,fl-52),W=226,x=207,y=Math.round(44+v.top+(1-k)*(fl));
  c.save();c.globalCompositeOperation='lighter';for(const [r,a] of[[34,0.05],[20,0.07],[9,0.1]]){c.globalAlpha=a*k;step(c,x-r,y-r,W+r*2,H+r*2,'#8fd0ff');}c.restore();
  step(c,x-9,y-7,W+18,H+16,'#1f2755');step(c,x-7,y-6,W+14,H+13,'#4b8ad1');step(c,x-7,y-6,W+14,3,'#7cbfe7');step(c,x-1,y-1,W+2,H+2,'#1f2755');R(c,x,y,W,H,'#dff0ec');
  R(c,x,y,W,28,'#2f8f73');text(c,'Lao Wu',x+12,y+14,18,'#fff');const s=(m.n<WU.length?m.n:WU.length)+' messages';text(c,s,x+W-10,y+14,14,'#d8ffe9','right');
  c.save();c.beginPath();c.rect(x,y+28,W,H-28);c.clip();if(m.n>=WU.length){let by=y+H-10;m.sl=(m.sl==null||m.t<0.02)?0:m.sl;const e=Math.min(1,m.t*5);for(let i=m.i;i>=0&&by>y;i--){const ls=this.wrap(c,WU[i],W-50),h=ls.length*17+11,now=i===m.i;if(now)by+=(1-e)*(h+8);by-=h;const w=Math.max(...ls.map(q=>textW(c,q,14)))+20;c.globalAlpha=now?1:0.55;panel(c,x+10,by,w,h,'#ffffff',{flat:1,foot:'#c9ddd6'});ls.forEach((q,j)=>text(c,q,x+20,by+14+j*17,14,INK));if(now)P.speaker(c,x+16+w,by+h/2-6,rt.speaking>0,t);c.globalAlpha=1;by-=8;}}
  else{const b=Math.sin(t*18)*2;step(c,x+W/2-34+b,y+H/2-22,68,50,INK);step(c,x+W/2-32+b,y+H/2-20,64,46,'#d04f49');text(c,String(m.n),x+W/2+b,y+H/2+4,38,'#fff','center','J');}c.restore();
  const z=fl>420?150:116;S.cover(c,C+'si-her.png',470,fl-z+v.bot,z,z);if(m.i===WU.length-1&&m.t>0.5)P.heart(c,470+z/2-7,fl-z-14+Math.sin(t*4)*3,true,2);if(m.n>=WU.length&&!rt.isAuto()&&m.t>1)plate(c,m.i<WU.length-1?'Tap for the next one':'Tap to close',104,y+20,{fill:'#fff8d6',h:22});};
 /* what the top bar counts: phones */
 g.countPic=(c,x,y)=>{step(c,x+3,y+1,12,20,INK);step(c,x+4,y+2,10,18,'#4b8ad1');R(c,x+5,y+4,8,12,'#cefbfb');R(c,x+7,y+17,4,1.5,'#fff');};
 /* every line this game can say, for the voice list */
 g.allLines=function(){const o=[],add=s=>o.push([V,s]);Object.keys(SAY).forEach(k=>add(SAY[k]));GOODS.forEach(add);['battery','sim','screen'].forEach(k=>{add(OUT[k]);add(TAKE(k));add(PUT(k,'a'));add(PUT(k,'the'));add("That's the old "+NOUN[k]+'.');add("That's a new "+NOUN[k]+'.');});add(IT.box);add(IT.cloth);SCREW.forEach(add);
  Object.keys(CALLED).forEach(k=>add("That's "+CALLED[k]+'.'));['sdish','bdish'].forEach(k=>add(DISH(k)));['small','big'].forEach(k=>{add(BRUSH(k));add("That's the "+k+' brush.');});["That's a screw.","That's the back.","That's the battery.","That's the SIM card.","That's the screen."].forEach(add);
  WHO.forEach(w=>o.push([w.id,w.say],[w.id,w.thx]));o.push([HER,MINE.say]);WU.forEach(s=>o.push(['laowu',s]));LET.concat('123456789'.split('')).forEach(k=>add(sayCh(k)));return o;};
 return g;
});
})();
