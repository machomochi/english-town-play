/* EnglishTown mini-game: Run Lines (March, the fountain steps at dusk). Built 23 December 2026.
   Chloe has ten real lines in the film. Daniel reads the cue with a broom for a sword; she answers with her whole line.
     - Three strips of the script, each one a WHOLE line; the wrong ones are real slips (the time of day, a missing "am" or "is",
       the word order). A line is never cut into words.
     - Right: Chloe says it, she throws a coin into the fountain, and that line's coin fills at the top. Ten coins: the whole script.
     - Wrong: one heart a question, the pigeons fly up, and Daniel says what was wrong with it. Three wrong lines: "Again tomorrow."
     - No clock. After five quiet seconds Daniel only says the cue again; after four times he shows her the line and waits,
       and no heart is lost (calm: true, like Stock the Shelf; asked for in plans/03-march/mini-games.md, section 7).
     - With the microphone she also says the line (window.Hear). Not heard twice, or no microphone: tapping counts. Never a heart for a sound.
   Levels: 1 whole lines, then she says it after hearing it; 2 half the words are dots; 3 a blank page first, then only first letters,
   and the cues in a new order. With the microphone, levels 2 and 3 ask her to say it first.
   A round: three or four of the day's lines, then one earlier line last. Winning: Daniel bows with the broom.
   ctx: partner 'bf' (Daniel, the default), 'leolin' (Leo in armour, at the gate), 'bell' (Miss Bell, in class); lines: the line numbers
   allowed today (default from ctx.day: 1-3 until day 14, 1-7 until day 20, then all ten); got: lines already on her coins.
   Words: one curriculum word stands for each line (LINES.w), looked up with S.word.
   Pictures: film-steps, film-gate (the square in the evening), film-him, film-her (cut from the game's own drawings of them).
   Needs minigames.js, parts.js and stage.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic,inBox}=L,{R,step,text,textW,panel,plate,INK,GOLD}=P;

/* ---------------- the script: plans/03-march/story.md section 5, word for word ----------------
   n, scene, when, cue (dir: a stage direction, not spoken by a character; fast: what the General rattles off), line, w: its word,
   no: [a wrong whole line, what Daniel says about it] */
const LINES=[
 {n:1,scene:3,when:'morning',dir:1,cue:'Lady Wei opens her eyes.',line:'Good morning, my lady.',w:'goodmorning',
  no:[['Good evening, my lady.','Evening? She just woke up!'],['Good night, my lady.','Good night? But she just woke up!'],['Good morning, sir.','Sir? She is a lady!']]},
 {n:2,scene:3,when:'morning',cue:'Is it late?',line:"No, my lady. It's early. Breakfast is ready.",w:'breakfast',
  no:[["No, my lady. It's late. Breakfast is ready.","No, it's late? That is two answers."],["Yes, my lady. It's early. Breakfast is ready.","Yes, it's late? But it's early!"],["No, my lady. It's early. Breakfast ready.",'So close. Breakfast is ready.']]},
 {n:3,scene:3,when:'morning',cue:'I am not hungry.',line:'Here is your tea. Enjoy.',w:'enjoy',
  no:[['Here your tea. Enjoy.','So close. Here is your tea.'],['Here is my tea. Enjoy.',"Your tea? No, it's her tea!"],['Here is your tea. Sorry.',"Sorry? Is the tea that bad?"]]},
 {n:4,scene:19,when:'evening',dir:1,cue:'General Li gets down from his horse.',line:'Good evening, sir. My name is A-Luo.',w:'goodevening',
  no:[['Good morning, sir. My name is A-Luo.','Morning? Look at the sky!'],['Good evening, sir. My name A-Luo.','So close. My name is A-Luo.'],['Good evening, my lady. My name is A-Luo.','My lady? I am a general!']]},
 {n:5,scene:19,when:'evening',cue:'Take me to your lady.',line:'This way, please.',w:'way',
  no:[['Way this, please.','So close. This way.'],['This way, sorry.','Sorry? What did you do?'],['See you tomorrow, sir.','Tomorrow? My horse is tired!']]},
 {n:6,scene:19,when:'evening',dir:1,cue:'The General says something long and fast about the court.',fast:'The court has heard, and the court has spoken, and by the seal of the court nobody leaves this court before the court says so!',
  line:"Sorry, I don't understand.",w:'understand',no:[['Sorry, I not understand.',"So close. I don't understand."],['Yes, I understand.',"Really? I don't, and I said it!"],["Sorry, I'm don't understand.","So close. I don't understand."]]},
 {n:7,scene:19,when:'evening',dir:1,cue:'He says it again, just as fast.',fast:'The court has heard, and the court has spoken, and by the seal of the court nobody leaves this court before the court says so!',
  line:'Again, please. Slowly, please.',w:'again',no:[['Slowly, again, please.','So close. Again, please. Then slowly.'],['Again, please. Fast, please.','Faster? I have no air left!'],['Good evening, sir. Goodbye.',"You can't walk away from a general!"]]},
 {n:8,scene:31,when:'night',cue:'Where is the General?',line:'He is near the east gate. Go straight, and turn left.',w:'near',
  no:[['He near the east gate. Go straight, and turn left.','So close. He is near the gate.'],['She is near the east gate. Go straight, and turn left.','She? The General is a man. A big one!'],['He is near the east gate. Straight go, and left turn.','So close. Go straight. Turn left.']]},
 {n:9,scene:31,when:'night',cue:'You are not from the city, A-Luo. Where are you from?',line:'I am from a small town, far from here.',w:'from',
  no:[['I from a small town, far from here.','So close. I am from a small town.'],['I am a small town, far from here.','You are a town? You are from a town!'],['He is from a small town, far from here.','He? She is asking about you.']]},
 {n:10,scene:31,when:'night',cue:'Go to bed, A-Luo. Tomorrow is a long day.',line:'Thank you, my lady. See you tomorrow.',w:'tomorrow',
  no:[['Thank you, my lady. See tomorrow.','So close. See you tomorrow.'],['Thank you, my lady. Good morning.','Good morning? She said go to bed!'],['Thank you, sir. See you tomorrow.','Sir? You are talking to the lady.']]}];
// the script in her bag, and the page she keeps from it, open these lines (life/bag.js)
if(window.Bag)['script','page'].forEach(id=>Bag.reads(id,()=>LINES.map(l=>l.line)));
const BY=n=>LINES[n-1],OF=id=>LINES.find(l=>l.w===id);

/* ---------------- the people who read with her ---------------- */
const A='assets/characters/',W='assets/world/';
const HOSTS={
 bf:{name:'Daniel',back:W+'film-steps.png',lamps:[[515,50,66],[125,50,66],[307,143,26]],water:[412,146],
  start:['I am very handsome and very tall. Go.','This is not a broom. This is my sword. Go.','I am General Li. Please be scared. Go.'],
  good:['Wow. I forgot my own line.','That was better than mine.','Even the pigeons are listening.','The General says: very good.','I am only a soldier, but wow.','One more like that and I cry.','Perfect. I dropped my sword.','My horse says very good, too.','You said it like a film star.'],
  ten:'Ten lines! That is the whole script!',end:'I bow to the best maid in the film.',sorry:"I'll help. It goes like this."},
 leolin:{name:'Leo',sheet:'general',old:'barista',back:W+'film-gate.png',lamps:[[216,124,50],[424,124,50]],water:null,
  start:['Do I look like a general? Go.'],good:['Nice! I felt that in my armour.','Good. I nearly forgot to be angry.','You make it look easy.','That was a real maid. I mean it.'],
  ten:'All ten! You know it better than me.',end:'See you on the set, A-Luo.',no:'Hmm, not that one. Try again.',sorry:"I'll help. It goes like this."},
 bell:{name:'Miss Bell',sheet:'may',mates:['look-1','look-9','look-10','look-4'],back:W+'bg-classroom.png',lamps:[],water:null,
  start:['The whole class is listening. Go.'],good:['Lovely. I heard every word.','Very good, Chloe.','That sounded like a real film.','Good. The back row heard you, too.'],
  ten:'All ten lines. I am so proud.',end:'Well done, Chloe. Well done, class.',no:'Not quite. Have another look.',sorry:"I'll help. It goes like this."}};
const FAIL='Again tomorrow.',MORE='Once more? The pigeons were loud.',FINE='Good. I heard you.';
const HIM=A+'film-him.png',HER=A+'film-her.png',CW=96,CH=112;
let coins={}; /* the lines on her coins, kept while the game is open */

/* ---------------- faded lines ---------------- */
const bare=w=>w.replace(/[^A-Za-z'-]/g,''),same=w=>bare(w).toLowerCase();
/* which words of each strip are hidden: level 2 hides up to half, level 3 keeps only first letters (where two strips would look
   the same, the words that differ stay) */
function fade(list,lv,ok){const ws=list.map(s=>s.split(' ')),hid=ws.map(w=>w.map(()=>lv===3));if(lv<2)return hid;
 const look=i=>ws[i].map((w,k)=>hid[i][k]?(lv===3?w[0]:'')+'.'.repeat(bare(w).length):w).join(' '),clash=()=>{for(let i=0;i<ws.length;i++)for(let j=0;j<i;j++)if(look(i)===look(j))return [i,j];return null;};
 if(lv===3){for(let g=0;g<6;g++){const c=clash();if(!c)break;const [i,j]=c;ws[i].forEach((w,k)=>{if(w!==ws[j][k])hid[i][k]=hid[j][k]=false;});}return hid;}
 /* level 2: the same shared words go in all three, never one next to a slip, so the slip can always be seen */
 const A=ws[ok||0],key=w=>same(w),near={};ws.forEach((w,i)=>{if(w===A)return;let s=0,e=0;while(s<A.length&&s<w.length&&A[s]===w[s])s++;while(e<A.length-s&&e<w.length-s&&A[A.length-1-e]===w[w.length-1-e])e++;for(const q of[A,w])for(let k=Math.max(0,s-1);k<=Math.min(q.length-1,q.length-e);k++)near[key(q[k])]=1;});
 const shared=A.map(key).filter((w,k,a)=>a.indexOf(w)===k&&ws.every(o=>o.some(x=>key(x)===w))),free=shared.filter(w=>!near[w]),max=Math.floor(A.length/2);
 const want=free.length?free.filter(w=>w.length>3).concat(free.filter(w=>w.length<=3)).slice(0,max):shared.slice(-1);
 ws.forEach((w,i)=>w.forEach((x,k)=>{hid[i][k]=want.indexOf(key(x))>=0;}));
 return hid;}

/* ---------------- a round ---------------- */
function allowed(ctx){if(ctx.lines&&ctx.lines.length)return ctx.lines.map(Number).filter(n=>n>=1&&n<=10);const d=+ctx.day||0,top=!d?10:d<15?3:d<21?7:10;return LINES.slice(0,top).map(l=>l.n);}
/* three or four of the day's newest lines, then an earlier one; with only three lines, one of them comes back */
function plan(ctx,lv){const all=allowed(ctx).sort((a,b)=>a-b),big=all.length>4?4:3,day=+ctx.day||0;let main;
 if(day||ctx.lines)main=all.slice(-big);else{const from=pick([0,3,6]);main=all.slice(from,from+(from===6?4:3));}
 const old=all.filter(n=>main.indexOf(n)<0&&(n<main[0]||!day&&!ctx.lines)),last=pick(old.length?old:main.slice(0,-1).concat(main.length<2?main:[]));
 return {main:lv===3?shuffle(main.slice()):main,last};}

MiniGames.titles.runlines='Run Lines';
MiniGames.register('runlines',function(){
 const g={rulebook:true,calm:true,controls:'tap',view:{minH:288},voice:'bf',outro:true,capX:566,capY:42,cfg:{warm:0,rush:4},minWords:1,maxWords:10,title:'RUN LINES',
  card:{face:A+'spring-him.png',host:'Daniel',goal:'He reads the cue. You say your line.'},_fade:fade,_lines:LINES,_plan:plan};
 g.makeWords=function(list,ctx,opts){this.ctx=ctx=ctx||{};const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1)),p=this.plan0=plan(ctx,lv);
  this.host=HOSTS[ctx.partner]?ctx.partner:'bf';this.H=HOSTS[this.host];this.voice=this.host;if(this.host!=='bf')this.card=Object.assign({},this.card,{host:this.H.name,face:this.host==='leolin'?A+'spring-barista.png':A+'portrait-may.png',goal:this.host==='bell'?'Miss Bell reads the cue. You say your line.':'He reads the cue. You say your line.'});
  return p.main.concat(p.main.indexOf(p.last)<0?[p.last]:[]).map(n=>{const l=BY(n),w=Object.assign({},S.word(l.w)||{id:l.w,t:l.w});w.isNew=true;if(w.pic!==true)w.draw=S.hearIcon;return w;});};
 g.init=function(rt){this.rt=rt;this.fin=new S.Finger(this);const p=this.plan0,wd=n=>rt.words.find(w=>w.id===BY(n).w),d=rt.dir,demo=d.q.some(x=>x.demo);
  /* the round's own order: one example, the day's lines, the earlier one last */
  d.q=(demo?[{word:wd(p.main[0]),phase:'show',text:true,demo:true}]:[]).concat(p.main.map(n=>({word:wd(n),phase:'rush'})),[{word:wd(p.last),phase:'finale',special:true}]);d.finale=true;
  this.total=p.main.length+1;this.done=0;(this.ctx.got||[]).forEach(n=>{coins[n]=1;});
  this.st='wait';this.stT=0;this.t0=0;this.cur=null;this.talk=null;this.press=null;this.coin=null;this.drops=[];this.himF=0;this.goods=shuffle(this.H.good.slice());this.begun=false;this.lampK=this.H.lamps.map(()=>0);this.fails=0;this.act=0;
  S.preload([this.H.back,W+'film-steps.png',HIM,HER].concat(this.H.sheet?S.hostPics(this.H.sheet).concat(S.hostPics(this.H.old||this.H.sheet)):[]));this.onView(rt.vw);
  this.birds=[];for(let i=0;i<7;i++)this.birds.push({i,x:0,y:0,out:0,t:Math.random()*9,flip:i%2===0});this.seat(true);};

 /* ================= where everything is ================= */
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),big=fl>=430;this.z=big?3:2;this.feet=fl-8;this.head=this.feet-(this.host==='bf'?86*this.z:(this.host==='leolin'?64:60)*(this.z+1));
  this.cut=S.shift(this.rt,8);this.hx=big?74:50;this.cx=big?566:586;
  const x0=big?150:122,x1=big?492:530,h=big?58:fl>330?42:38,gap=big?10:fl>330?8:5,y=this.feet+2-3*h-2*gap;this.box=[0,1,2].map(i=>({x:x0,y:y+i*(h+gap),w:x1-x0,h}));this.gapY=gap;this.press=null;if(this.fin)this.fin.stop();if(this.birds)this.seat(true);};
 /* the pigeons' places: the bowl, the rim, the ground by the people's feet */
 g.seat=function(now){const c=this.cut,w=this.H.water,sp=w?[[378,93],[448,93],[412,58],[334,142],[498,144],[this.cx-46,this.feet+1],[this.hx+66,this.feet+2]]:[[this.cx-46,this.feet+1],[this.hx+66,this.feet+2]];
  if(this.H.mates)sp.length=0;this.birds=this.birds.slice(0,sp.length);this.birds.forEach((b,i)=>{b.sx=sp[i][0];b.sy=sp[i][1]-(i<5&&w?c:0);if(now&&!b.fly){b.x=b.sx;b.y=b.sy;}});};
 g.scare=function(){this.birds.forEach((b,i)=>{if(b.fly)return;b.fly=1;b.back=0;b.w=i*0.05;b.vx=(b.sx<320?-1:1)*(90+Math.random()*90);b.vy=-120-Math.random()*70;b.flip=b.vx<0;});[0,1,2,3,4].forEach(i=>Sound.tone(260+i*30,0.05,'triangle',0.05,160,i*0.07));};

 /* ================= a turn ================= */
 g.go=function(st){this.st=st;this.stT=0;this.act=0;};
 g.speak=function(list,show,o){o=o||{};this.talk=show?{s:show,dir:o.dir,who:o.who||'host'}:null;this.said=(list||[]).reduce((a,p)=>a+p[1].length,0);S.speak(this.rt,list,this.rt.dir.slow);};
 /* said, and long enough to be read with the sound off */
 g.quiet=function(k){return !(this.rt.talkT>0)&&this.stT>(k||0.7)+Math.min(2.6,(this.talk?this.talk.s.length:0)*0.03);};
 g.newTurn=function(t){const l=this.cur=OF(t.word.id),lv=t.demo?1:this.level,no=shuffle(l.no.slice()).slice(0,2),opts=shuffle([{s:l.line,ok:true}].concat(no.map(x=>({s:x[0],why:x[1]}))));
  const hid=fade(opts.map(o=>o.s),lv,opts.findIndex(o=>o.ok));opts.forEach((o,i)=>{o.words=o.s.split(' ');o.hid=hid[i];o.shake=0;});this.opts=opts;this.lv=lv;this.waits=0;this.fails=0;this.heard='';this.show=this.lit=false;this.chosen=null;this.wrongN=0;
  this.mic=!t.demo&&this.canHear();
  if(!t.demo&&!this.begun){this.begun=true;const s=pick(this.H.start);this.himF=5;this.speak([[this.host,s]],s);this.go('start');}else this.cue();};
 g.cue=function(){const l=this.cur;this.himF=0;this.speak([[this.host,l.fast||l.cue]],l.cue,{dir:l.dir});this.go('cue');};
 g.live=function(){const t=this.rt.turn;return (this.st==='pick'||this.st==='say'||this.st==='echo')&&!!t&&!t.done&&!this.rt.ending;};
 g.choose=function(i){const o=this.opts[i],t=this.rt.turn,rt=this.rt,b=this.box[i];if(this.st!=='pick'||!o||o.off)return;this.chosen=i;
  if(o.ok){this.show=true;Sound.pop();if(!t.demo&&!t.missed&&!t.hint)rt.test(this.cur.w,true);this.mine();return;}
  o.off=true;o.shake=0.5;this.wrongN++;rt.fxWrong(b.x+b.w-26,b.y+b.h/2+26);rt.markMiss(t);if(!t.demo)rt.test(this.cur.w,false);this.scare();
  if(rt.failed){rt.ending=3;rt.cap=null;this.speak([[this.host,FAIL]],FAIL);this.go('lost');return;}
  this.show=true;const s=this.host==='bf'?o.why:this.H.no;this.speak([[this.host,s]],s);this.go('wrong');};
 /* she says her line */
 g.mine=function(){this.talk=null;this.speak([['nar',this.cur.line]],null);this.said=this.cur.line.length;this.go('read');};
 g.throwCoin=function(){const w=this.H.water;this.coin={t:0,x0:this.cx-24*(this.z/2),y0:this.feet-52*this.z,x1:w?w[0]+(Math.random()*50-25):this.slot(this.cur.n).x,y1:w?w[1]-this.cut+4:this.slot(this.cur.n).y};Sound.tone(1300,0.05,'triangle',0.05,1900);this.go('coin');};
 g.win=function(){const t=this.rt.turn,rt=this.rt;if(t.demo){rt.endTurn(t);this.go('next');return;}const s=this.slot(this.cur.n);coins[this.cur.n]=1;this.fill={n:this.cur.n,t:0};this.done++;rt.fxRight(this.cx,this.head+30);if(t.special)rt.fxHearts(this.cx,this.head+10);rt.endTurn(t);
  const all=LINES.every(l=>coins[l.n])&&!this.ten;let r;if(all){this.ten=true;r=this.H.ten;}else{if(!this.goods.length)this.goods=shuffle(this.H.good.slice());r=this.goods.pop();}
  this.himF=all?5:0;this.happy=true;this.speak([[this.host,r]],r);this.go('nice');};
 g.onHear=function(){if(!this.live()||this.api)return;const l=this.cur;this.speak([[this.host,l.fast||l.cue]],l.cue,{dir:l.dir});this.stT=0;};
 g.onHint=function(){const t=this.rt.turn;if(!this.live()||!t||t.hint)return;this.hush();this.rt.hint(t);this.show=true;const w=this.opts.filter(o=>!o.ok&&!o.off);if(w.length>1)w[0].off=true;this.talk={s:this.cur.cue,dir:this.cur.dir,who:'host'};this.go('pick');};
 g.onTap=function(){if(this.live())this.onHear();return true;};

 /* ================= the microphone: ui/parts/hear.js only, and only from her tap ================= */
 let micOff='';
 g.canHear=function(){const H=window.Hear;if(window.TEST||this.rt.auto||micOff||!H||!H.listen)return false;try{const own=!!(H.builtIn&&H.builtIn()),down=window.Formats&&Formats.mic&&Formats.mic.down?Formats.mic.down():'';return !!(H.can?H.can():H.ok)&&!down&&(own||String(location.protocol)!=='file:');}catch(e){return false;}};
 const plain=s=>s.replace(/\bA-?\s?Luo\b/ig,'').replace(/-/g,' ');
 g.fits=function(gs){const H=window.Hear;return gs.some(s=>H.sim(plain(s),plain(this.cur.line))>=0.6);};
 g.listen=function(){if(this.api||!(this.st==='say'||this.st==='echo'))return;S.speak(this.rt,[]);const id=this.micId=(this.micId|0)+1,mine=()=>this.micId===id&&!this.rt.dead;this.heard='';this.hot=false;
  try{this.api=window.Hear.listen({choices:[this.cur.line].concat(this.opts.filter(o=>!o.ok).map(o=>o.s)),listening:()=>{if(mine())this.hot=true;},heard:s=>{if(mine())this.heard=s;},fits:gs=>mine()&&this.fits(gs),
   done:r=>{if(!mine())return;this.api=null;this.hot=false;r=r||{};if(r.text)this.heard=r.text;if(r.ok||(r.choice===0))this.heardOk();else this.heardNot(r.error);}});}catch(e){this.api=null;this.heardNot('broken');}};
 g.hush=function(){const a=this.api;this.micId=(this.micId|0)+1;this.api=null;this.hot=false;if(a&&a.stop)try{a.stop();}catch(e){}};
 g.heardOk=function(){const t=this.rt.turn;this.show=true;if(this.st==='say'&&!t.missed&&!t.hint)this.rt.test(this.cur.w,true);this.throwCoin();};
 g.heardNot=function(err){if(err==='not-allowed'||err==='service-not-allowed'||err==='broken'||err==='unsupported'||err==='audio-capture'||err==='network')micOff=err;this.fails++;
  if(this.st==='echo'){if(micOff||this.fails>1){this.speak([[this.host,FINE]],FINE);this.throwCoin();}else{this.speak([[this.host,MORE]],MORE);this.stT=0;}return;}
  if(micOff||this.fails>1)this.toPick();else{this.speak([[this.host,MORE]],MORE);this.stT=0;}};
 g.toPick=function(){this.hush();this.talk={s:this.cur.cue,dir:this.cur.dir,who:'host'};this.go('pick');};

 /* ================= time ================= */
 g.update=function(dt){const rt=this.rt,t=rt.turn;this.stT+=dt;this.t0+=dt;const st=this.st;
  if(this.opts)this.opts.forEach(o=>{if(o.shake>0)o.shake-=dt;});if(this.fill&&(this.fill.t+=dt)>1.2)this.fill=null;
  this.H.lamps.forEach((l,i)=>{const want=this.done>i||this.done>=this.total?1:0;if(want>this.lampK[i]){if(!this.lampK[i])Sound.tone(520,0.06,'sine',0.03,700);this.lampK[i]=Math.min(1,this.lampK[i]+dt*1.6);}});
  this.fly(dt);this.drops=this.drops.filter(d=>{d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=300*dt;return (d.l-=dt)>0;});
  if(st==='wait'){if(this.stT>0.2&&!rt.ending){/* a line that comes back never goes behind "Last one!" */const q=rt.dir.q,f=q.findIndex(x=>x.phase==='finale');if(f>=0&&f<q.length-1)q.push(q.splice(f,1)[0]);const n=rt.nextTurn();if(n)this.newTurn(n);else if(!rt.ending)this.bow();}}
  else if(st==='start'){if(this.quiet(0.6))this.cue();}
  else if(st==='cue'){if(!(rt.talkT>0)&&this.stT>(rt.turn.demo?0.9:0.6)){if(this.mic&&this.lv>1)this.go('say');else this.go(this.lv===3&&!this.show&&!this.waits?'blank':'pick');}}
  else if(st==='blank'){if(this.stT>1.9)this.go('pick');}
  else if(st==='pick'||st==='say'||st==='echo'){if(this.api)this.stT=0;
   /* five quiet seconds: the cue again; after four times he helps. Time, never a heart */
   else if(!rt.isAuto()&&!(rt.talkT>0)&&this.stT>5&&st!=='echo'&&!this.lit){this.waits++;if(this.waits>4){t.hint=true;this.show=this.lit=true;this.speak([[this.host,this.H.sorry]],this.H.sorry);this.go('help');}else this.onHear();}
   else if(st==='echo'&&this.stT>14)this.throwCoin();}
  else if(st==='help'){if(this.quiet(0.8)){this.toPick();S.speak(rt,[['nar',this.cur.line]]);}}
  else if(st==='wrong'){if(this.quiet(0.9)){this.talk={s:this.cur.cue,dir:this.cur.dir,who:'host'};this.go('pick');}}
  else if(st==='read'){if(!(rt.talkT>0)&&this.stT>0.5+this.cur.line.length*0.028){if(this.mic&&this.lv===1&&!t.hint){this.fails=0;this.go('echo');}else this.throwCoin();}}
  else if(st==='coin'){const c=this.coin;c.t+=dt*1.5;if(c.t>=1){this.coin=null;if(this.H.water){Sound.tone(900,0.08,'sine',0.06,320);for(let i=0;i<9;i++)this.drops.push({x:c.x1,y:c.y1,vx:Math.random()*90-45,vy:-60-Math.random()*70,l:0.5});}this.win();}}
  else if(st==='nice'){if(this.quiet(0.8)){this.happy=false;this.himF=0;this.go('next');}}
  else if(st==='next'){if(this.stT>0.15){this.talk=null;this.opts=null;this.go('wait');}}
  else if(st==='bow'){this.himF=this.stT<0.35?6:this.stT<2.5?7:this.stT<2.8?6:0;if(this.stT>3.1&&!(rt.talkT>0)){this.go('over');rt.endRound();}}
  this.auto(dt);this.fin.step(dt);};
 g.bow=function(){this.opts=null;this.cur=null;this.happy=true;this.speak([[this.host,this.H.end]],this.H.end);this.go('bow');if(this.H.water)this.scare();};
 g.fly=function(dt){for(const b of this.birds){b.t+=dt;if(!b.fly)continue;if(b.w>0){b.w-=dt;continue;}
  if(b.fly===1){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=20*dt;b.back+=dt;if(b.back>2.4+b.i*0.25){b.fly=2;b.x=b.sx+(b.sx<320?-1:1)*150;b.y=b.sy-150;b.flip=b.sx>b.x?false:true;}}
  else{const dx=b.sx-b.x,dy=b.sy-b.y,d=Math.hypot(dx,dy),v=150*dt;if(d<v){b.x=b.sx;b.y=b.sy;b.fly=0;}else{b.x+=dx/d*v;b.y+=dy/d*v;}}}};

 /* ================= her hand ================= */
 g.btns=function(){const b=this.box;return this.st==='say'?{mic:{x:b[1].x+b[1].w/2-84,y:b[1].y+2,w:168,h:b[1].h},pick:{x:b[2].x+b[2].w/2-84,y:b[2].y+4,w:168,h:b[2].h-4}}:{mic:{x:b[1].x+b[1].w/2-84,y:b[1].y+2,w:168,h:b[1].h},skip:{x:b[2].x+b[2].w/2-84,y:b[2].y+4,w:168,h:b[2].h-4}};};
 g.targets=function(){if(!this.live()||!this.opts)return [];if(this.st==='pick')return this.opts.map((o,i)=>Object.assign({id:'s'+i,off:o.off},this.box[i])).filter(o=>!o.off);const b=this.btns();return Object.keys(b).map(k=>Object.assign({id:k},b[k]));};
 g.pick=function(id){if(!this.live())return;if(id[0]==='s'&&id!=='skip')this.choose(+id[1]);else if(id==='mic')this.api?this.hush():this.listen();else if(id==='pick')this.toPick();else if(id==='skip'){this.hush();this.throwCoin();}};
 g.onDown=function(x,y){if(!this.live())return false;const t=this.targets().find(b=>inBox(b,x,y,2));if(!t)return false;this.press=t.id;return true;};
 g.onMove=function(x,y){if(this.press){const t=this.targets().find(b=>b.id===this.press);if(!t||!inBox(t,x,y,10))this.press=null;}};
 g.onUp=function(x,y,cancel){const id=this.press;this.press=null;if(id&&!cancel)this.pick(id);};
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(this.st!=='pick'||!this.live()||f.busy()||rt.lockT>0||rt.talkT>0)return;this.act+=dt;if(this.act<(rt.turn.demo?1:0.8))return;this.act=0;
  const ok=this.opts.findIndex(o=>o.ok),bad=this.opts.map((o,i)=>i).filter(i=>!this.opts[i].ok&&!this.opts[i].off),i=!rt.turn.demo&&bad.length&&!this.wrongN&&Math.random()<(rt.err||0)?pick(bad):ok,b=this.box[i],x=b.x+b.w*0.62,y=b.y+b.h/2+2;f.go([[x,y,0.2],[x,y,0]],null,520);};

 /* ================= drawing ================= */
 g.slot=function(n){return {x:242+(n-1)*25,y:20+(this.rt.vw?this.rt.vw.top:0)};};
 g.countPic=(c,x,y)=>{step(c,x+2,y+3,15,18,INK);step(c,x+3,y+4,13,16,'#fff4dc');for(let i=0;i<4;i++)R(c,x+5,y+7+i*3,i===3?5:9,1,'#8a5a32');};
 const bigCoin=(c,x,y,r,flat)=>{const w=Math.max(1.5,r*(flat==null?1:Math.abs(flat)));c.fillStyle=INK;c.beginPath();c.ellipse(x,y,w+1.5,r+1.5,0,0,7);c.fill();c.fillStyle='#d9921a';c.beginPath();c.ellipse(x,y,w,r,0,0,7);c.fill();c.fillStyle=GOLD;c.beginPath();c.ellipse(x-0.6,y-0.6,Math.max(0.8,w-1.4),r-1.4,0,0,7);c.fill();if(w>r*0.6){R(c,x-1.5,y-r*0.5,3,r,'#fff0b8');}};
 /* ten coins, one for each line */
 g.row=function(c){const a=this.slot(1);P.wood(c,a.x-16,a.y-15,257,28);for(const l of LINES){const s=this.slot(l.n),f=this.fill&&this.fill.n===l.n?this.fill.t:9,now=this.cur&&this.cur.n===l.n&&!this.rt.turn.demo;
   c.fillStyle='#3a1a0c';c.beginPath();c.arc(s.x,s.y-1,10,0,7);c.fill();if(now){c.strokeStyle='#ffe08a';c.lineWidth=1.5;c.stroke();c.lineWidth=1;}
   if(coins[l.n])bigCoin(c,s.x,s.y-1-Math.max(0,Math.sin(Math.min(1,f*2.4)*Math.PI))*5,8.5,f<0.5?Math.cos(f*12):1);else text(c,String(l.n),s.x,s.y,16,now?'#ffe08a':'#a8714a','center','J');}};
 const wrap=(c,s,z,max)=>{const out=[];let l='';for(const w of s.split(' ')){const n=l?l+' '+w:w;if(l&&textW(c,n,z)>max){out.push(l);l=w;}else l=n;}out.push(l);
  if(out.length===2){/* two even lines */const ws=s.split(' ');let b=out,m=1e9;for(let i=1;i<ws.length;i++){const p=ws.slice(0,i).join(' '),q=ws.slice(i).join(' '),k=Math.max(textW(c,p,z),textW(c,q,z));if(k<m){m=k;b=[p,q];}}return b;}return out;};
 /* what he says, over his head; a stage direction is a page of the script, not a voice */
 g.bubble=function(c){const k=this.talk;if(!k)return;const rt=this.rt,z=this.z>2?17:15,lh=z+4,ls=wrap(c,k.s,z,this.z>2?290:240),w=Math.max(...ls.map(s=>textW(c,s,z)))+40,h=ls.length*lh+13,top=41+rt.vw.top,cue=this.cur&&k.s===this.cur.cue,y=Math.max(top+(cue?17:0),this.head-h-(cue?6:9)),x=10;rt.bubbles.text=(rt.bubbles.text|0)+1;
  panel(c,x,y,w,h,k.dir?'#e8e0f2':'#ffffff',k.dir?{foot:'#b9a9d0'}:{});
  if(!k.dir){const tx=this.hx+6;for(let i=0;i<7;i++){R(c,tx-7+i,y+h-1.5+i,14-2*i,1.2,INK);if(i<5)R(c,tx-5.6+i,y+h-3+i,11.2-2*i,1.2,'#fff');}}
  ls.forEach((s,i)=>text(c,s,x+10,y+6+lh*(i+0.5),z,k.dir?'#4a3568':INK));P.speaker(c,x+w-19,y+h/2-6,rt.speaking>0,rt.t);
  if(cue){const l=this.cur,s='Scene '+l.scene+', '+l.when,pw=textW(c,s,14)+34;P.wood(c,x,y-19,pw,21,{flat:1});text(c,s,x+26,y-9,14,'#ffe9b8');sky(c,x+14,y-9.5,l.when);}};
 /* the sun, the low sun, the moon */
 const sky=(c,x,y,w)=>{if(w==='night'){c.fillStyle='#fff0c0';c.beginPath();c.arc(x,y,6,0,7);c.fill();c.fillStyle=P.WOOD;c.beginPath();c.arc(x+3,y-2,5,0,7);c.fill();return;}const f=w==='morning'?'#ffd84a':'#ff9248';c.fillStyle=f;c.beginPath();c.arc(x,y,w==='morning'?4:5,w==='morning'?0:Math.PI,w==='morning'?7:Math.PI*2);c.fill();if(w==='morning'){for(let i=0;i<8;i++){const a=i*Math.PI/4;R(c,x+Math.cos(a)*6.4-0.8,y+Math.sin(a)*6.4-0.8,1.6,1.6,f);}}else R(c,x-7,y+1,14,1.5,f);};
 /* one strip of the script */
 g.strip=function(c,o,b,k){k=k||{};const sh=o.shake>0?Math.sin(o.shake*50)*4:0,x=b.x+sh,y=b.y+(k.down?2:0),full=this.show||k.full;
  panel(c,x,y,b.w,b.h,o.off?'#cdbfae':k.ok?'#dff5d6':'#fff8e6',{foot:o.off?'#a99a88':k.ok?'#7fc08a':P.FOOT,line:k.ok?'#1f6e46':INK});
  R(c,x+15,y+4,1.2,b.h-9,o.off?'#b08a80':'#e59a8c');for(const q of[0.3,0.7]){c.fillStyle=o.off?'#94826e':'#7a4424';c.beginPath();c.arc(x+8.5,y+b.h*q-0.5,2,0,7);c.fill();}
  let z=this.z>2?19:17;const max=b.w-(k.ok?56:32),W1=z=>o.words.reduce((a,w,i)=>a+textW(c,w,z)+(i?z*0.3:0),0);while(z>14&&W1(z)>max)z-=0.5;
  let rows=[o.words.map((w,i)=>i)];if(W1(z)>max){const n=o.words.length;let best=1e9,at=1;for(let i=1;i<n;i++){const f=o.words.slice(0,i).join(' ').length,m=Math.max(f,o.s.length-f);if(m<best){best=m;at=i;}}rows=[rows[0].slice(0,at),rows[0].slice(at)];z=b.h>50?18:14.5;}
  rows.forEach((r,j)=>{let tx=x+24;const ty=y+b.h/2-1.5+(j-(rows.length-1)/2)*(z+1);for(const i of r){const w=o.words[i],ww=textW(c,w,z);if(!full&&o.hid[i])this.dots(c,w,tx,ty,z);else text(c,w,tx,ty,z,o.off?'#7d6d5c':INK);tx+=ww+z*0.3;}});
  if(o.off){R(c,x+22,y+b.h/2-1.5,b.w-34,1.6,'#b0453a');}if(k.ok){step(c,x+b.w-24,y+b.h/2-10,18,18,'#1f6e46');step(c,x+b.w-23,y+b.h/2-9,16,16,'#2f9e68');P.tick(c,x+b.w-21.5,y+b.h/2-5,1.9);}};
 /* a hidden word: a dot for every letter (level 3 keeps its first letter), and its comma or full stop */
 g.dots=function(c,w,x,y,z){const ww=textW(c,w,z),b=bare(w),end=w.slice(b.length),lead=this.lv===3?b[0]:'',lw=lead?textW(c,lead,z)+1:0,ew=end?textW(c,end,z):0,n=b.length-lead.length,room=ww-lw-ew;if(lead)text(c,lead,x,y,z,INK);for(let i=0;i<n;i++){R(c,x+lw+(i+0.5)*room/n-1.7,y+1,3.4,3.4,'#96683e');}if(end)text(c,end,x+ww-ew,y,z,INK);};
 g.button=function(c,b,s,o){o=o||{};panel(c,b.x,b.y+(o.down?2:0),b.w,b.h,o.fill||P.CREAM,{foot:o.foot||P.FOOT,lip:o.lip||'#fff'});text(c,s,b.x+b.w/2+(o.mic?11:0),b.y+b.h/2-1+(o.down?2:0),o.z||15,o.ink||INK,'center');if(o.mic){const x=b.x+22,y=b.y+b.h/2-2;step(c,x-4,y-10,8,14,'#fff');R(c,x-7,y-2,1.6,6,'#fff');R(c,x+5.4,y-2,1.6,6,'#fff');R(c,x-6,y+4,12,1.6,'#fff');R(c,x-0.8,y+5,1.6,4,'#fff');R(c,x-4,y+9,8,1.6,'#fff');}};
 g.pigeon=function(c,b){const f=b.fly,x=Math.round(b.x),y=Math.round(b.y),k=f?(Math.floor(this.t0*14+b.i)%2):0,peck=!f&&(b.t%4.2)>3.5?1:0;c.save();c.translate(x,y);if(b.flip)c.scale(-1,1);const r=(a,d,w,h,q)=>R(c,a*2,d*2,w*2,h*2,q);
  /* 2 units a pixel, like the people; it looks right */
  const D='#2c2f42',G='#8d95ab',G2='#6c748c',N='#4f7f78',H='#5c6480';
  if(f){r(-4,-6,8,4,D);r(-3,-5,6,2,G);r(4,-7,3,3,D);r(4,-6,2,1,H);r(7,-6,1,1,'#e0a050');r(-6,-5,2,2,D);if(k){r(-3,-11,5,5,D);r(-2,-10,3,5,'#b7bdcc');}else{r(-3,-3,5,4,D);r(-2,-4,3,4,G2);}}
  else{r(-4,-6,8,5,D);r(-3,-5,6,3,G);r(-6,-4,3,2,D);r(-3,-4,4,2,G2);r(-2,-3,3,1,D);const hy=peck?4:0;r(2,-10+hy,4,5,D);r(3,-9+hy,2,2,H);r(3,-7+hy,2,2,N);r(4,-9+hy,1,1,'#f3a13a');r(6,-8+hy,1,1,'#e0a050');r(-1,-1,1,1,'#c9604e');r(1,-1,1,1,'#c9604e');}
  c.restore();};
 g.people=function(c,t){const rt=this.rt,z=this.z,st=this.st,on=rt.speaking>0,hostTalk=on&&st!=='read'&&st!=='say'&&st!=='echo',herTalk=(st==='read'&&this.stT<0.4+this.cur.line.length*0.03)||!!this.hot;c.imageSmoothingEnabled=false;
  S.blob(c,this.hx,this.feet,22*z,0.34);S.blob(c,this.cx,this.feet,20*z,0.34);
  if(this.host==='bf'){let f=this.himF;if(f<5)f=hostTalk?[2,3,4,3][Math.floor(t*8)%4]:this.happy?4:(t%3.6)>3.45||(this.cur&&this.cur.n===1&&st==='cue'&&this.stT<0.8)?1:0;const im=pic(HIM),hop=st==='nice'&&this.stT<0.35?Math.round(Math.sin(this.stT/0.35*Math.PI)*4)*z/2:0;if(im)c.drawImage(im,f*CW,0,CW,CH,Math.round(this.hx-CW*z/2),Math.round(this.feet-(CH-1)*z-hop),CW*z,CH*z);}
  else{const q=z+1,who=pic(A+'char-'+this.H.sheet+'-walk.png')?this.H.sheet:this.H.old||this.H.sheet;S.host(c,who,this.hx,this.feet,q,{talk:hostTalk,t});}
  const hf=herTalk?[2,3][Math.floor(t*7)%2]:this.happy?3:st==='lost'?1:0,im=pic(HER);if(im){const hop=this.happy&&this.stT<0.4?Math.round(Math.sin(this.stT/0.4*Math.PI)*5)*z/2:0;c.save();c.translate(Math.round(this.cx),0);c.scale(-1,1);c.drawImage(im,hf*CW,0,CW,CH,-CW*z/2,Math.round(this.feet-(CH-1)*z-hop),CW*z,CH*z);c.restore();}};
 g.lamps=function(c){this.H.lamps.forEach((l,i)=>{const k=this.lampK[i],y=l[1]-this.cut;c.save();if(k<1){c.globalCompositeOperation='multiply';const q=c.createRadialGradient(l[0],y,1,l[0],y,l[2]),m=v=>Math.round(255-(255-v)*(1-k));q.addColorStop(0,'rgb('+m(74)+','+m(80)+','+m(122)+')');q.addColorStop(0.45,'rgb('+m(120)+','+m(124)+','+m(160)+')');q.addColorStop(1,'#ffffff');c.fillStyle=q;c.fillRect(l[0]-l[2],y-l[2],l[2]*3.4,l[2]*3.4);}
   else{c.globalCompositeOperation='lighter';const q=c.createRadialGradient(l[0],y,1,l[0],y,l[2]);q.addColorStop(0,'rgba(255,190,90,'+(0.2+0.03*Math.sin(this.t0*3+i))+')');q.addColorStop(1,'rgba(255,170,70,0)');c.fillStyle=q;c.fillRect(l[0]-l[2],y-l[2],l[2]*2,l[2]*2);}c.restore();});};
 g.water=function(c,t){const w=this.H.water;if(!w)return;const cy=this.cut;for(let s=-1;s<=1;s+=2)for(let i=0;i<9;i++){const k=(t*0.9+i/9)%1,x=w[0]+s*(38+k*13),y=98-cy+k*k*48;R(c,Math.round(x/2)*2,Math.round(y/2)*2,2,4,k<0.5?'#cfe8f4':'#8fc4e2');}
  for(let i=0;i<3;i++){const k=(t*0.5+i/3)%1;c.globalAlpha=0.6*(1-k);R(c,w[0]-62+i*50-k*8,w[1]-cy+4+i*3,12+k*16,2,'#cfe8f4');}c.globalAlpha=1;};
 g.draw=function(c){const rt=this.rt,t=rt.t,st=this.st;S.back(this,c,pic(this.H.back)||this.H.back!==W+'film-gate.png'?this.H.back:W+'film-steps.png',{y:8,low:40,fill:'#3a3350'});this.lamps(c);this.water(c,t);
  const dusk=Math.min(0.2,0.05*this.done);R(c,-(rt.vw.l||0)-2,0,rt.vw.W+4,rt.vw.H,'rgba(24,20,62,'+(this.H.lamps.length?dusk:0)+')');
  if(this.H.mates)this.H.mates.forEach((m,i)=>{const x=(this.box[0].x+this.box[0].w/2)+(i-0.9)*76;S.blob(c,x,238-this.cut,20,0.25);S.host(c,m,x,238-this.cut,2);});
  this.birds.forEach((b,i)=>{if(!b.fly)this.pigeon(c,b);});this.people(c,t);this.birds.forEach(b=>{if(b.fly)this.pigeon(c,b);});
  for(const d of this.drops)R(c,Math.round(d.x),Math.round(d.y),2,3,'#d8f0fb');
  this.bubble(c);
  if(this.opts){const o=this.opts,b=this.box,ok=o.findIndex(x=>x.ok);
   if(st==='pick'||st==='wrong'||st==='lost')o.forEach((x,i)=>{this.strip(c,x,b[i],{down:this.press==='s'+i});if(this.lit&&x.ok){c.strokeStyle=GOLD;c.lineWidth=3;c.globalAlpha=0.7+0.3*Math.sin(t*5);c.strokeRect(b[i].x-1,b[i].y-1,b[i].w+2,b[i].h+1);c.globalAlpha=1;c.lineWidth=1;}});
   else if(st==='cue'&&this.lv===1||st==='cue'&&this.show)o.forEach((x,i)=>{c.globalAlpha=0.94;this.strip(c,x,b[i]);c.globalAlpha=1;});
   else if(st==='blank'||st==='cue'&&this.lv===3){panel(c,b[1].x,b[1].y,b[1].w,b[1].h,'#fff8e6');R(c,b[1].x+15,b[1].y+4,1.2,b[1].h-9,'#e59a8c');text(c,st==='blank'?'Say your line first.':'',b[1].x+b[1].w/2+6,b[1].y+b[1].h/2-1,17,'#a07c58','center');}
   else if(st==='read'||st==='coin'||st==='help')this.strip(c,o[ok],b[2],{ok:st!=='help',full:true});
   else if(st==='say'||st==='echo'){const q=this.btns();this.strip(c,o[ok],b[0],{full:st==='echo'});this.button(c,q.mic,this.api?(this.hot?(this.heard?'"'+this.heard.slice(0,16)+'"':'Listening...'):'One moment...'):'Say your line',{mic:1,fill:this.hot?'#cf4436':P.TEAL,foot:this.hot?'#8e2a20':'#1c5c49',lip:'#8fdcc0',ink:'#fff',down:this.press==='mic'});if(!this.api)this.button(c,st==='say'?q.pick:q.skip,st==='say'?'Show me three lines':'Go on',{down:this.press==='pick'||this.press==='skip'});}}
  this.row(c);
  if(this.coin){const k=this.coin,p=Math.min(1,k.t),x=k.x0+(k.x1-k.x0)*p,y=k.y0+(k.y1-k.y0)*p-Math.sin(Math.PI*p)*62;for(let i=1;i<4;i++){const q=Math.max(0,p-i*0.05);c.globalAlpha=0.3-i*0.07;R(c,k.x0+(k.x1-k.x0)*q-2,k.y0+(k.y1-k.y0)*q-Math.sin(Math.PI*q)*62-2,4,4,'#ffe9a0');}c.globalAlpha=1;bigCoin(c,x,y,7,Math.cos(k.t*18));}
  this.fin.draw(c);};
 Object.defineProperty(g,'news',{get(){return this.rt&&this.rt.failed?FAIL:null;}});
 g.allLines=function(){const out=[],add=(v,s)=>{if(!out.some(x=>x[0]===v&&x[1]===s))out.push([v,s]);};
  for(const h in HOSTS){const H=HOSTS[h];LINES.forEach(l=>add(h,l.fast||l.cue));H.start.concat(H.good,[H.ten,H.end,H.sorry,FAIL,MORE,FINE],H.no?[H.no]:[]).forEach(s=>add(h,s));}
  LINES.forEach(l=>{add('nar',l.line);l.no.forEach(x=>add('bf',x[1]));});return out;};
 return g;});
})();
