/* EnglishTown mini-game: Roster Board (March, the Grand Hotel's staff room, with Nora). Built 22 December 2026 as pulling tape.
   Ms Grace wants the roster in five minutes. Nora reads it out: "Jack can work from Tuesday to Friday." She puts her finger on
   Jack's line at Tuesday and pulls a strip of his tape along to Friday; the tape snaps to the days and tears off when she lets go.
     - Tested: which days. The board only has short names (Tue, Thu), so the sentence must be read or heard; Tuesday against Thursday,
       Saturday against Sunday, "all week" against "all weekend", early (the sun's half of a line) against late (the moon's half).
     - "..., but not on Thursday.": she peels that day off the tape. "Emma can't work on Saturday. Jack can.": she peels it off
       Emma's line and gives it to Jack.
     - A wrong strip peels itself off and Nora says what it was ("That's Thursday."); a heart, once a question; then the sentence is
       written. The wrong person's line, one day when it should be more, or letting go off the board cost no heart.
     - Time up: the right tape rolls out by itself.
     - A round is two sheets, this week and next week. When the last line is in, Ms Grace walks in and reads the board.
   Levels: 1 four people, written: one day, two days, from ... to ...; 2 three people with an early and a late half, the weekend and
   the whole week, written in the first half; 3 only heard: "but not on", today and tomorrow (the sheet marks today), and swaps.
   In March the film is in town (`film` below; other months keep the plain roster): the bottom line of the sheet is the film's, "The film
   is here on Thursday. No terrace that morning.", taped with a strip of film, and nobody gets an early shift on a morning like that.
   A poster and the call sheet hang beside the board; the call sheet fills with the film's days as she tapes them. In the two weeks
   before her scenes (day 14 to 28) Chloe has a line of her own, and the last question of that week keeps her Sunday free: "You can work
   from Tuesday to Saturday.", or on level 3 "You can't work on Sunday. Jack can.".
   Every sentence is two or three short recordings said in a row. Pictures: the tailor's painted room, the town's own people.
   Parts of this file: words and lines, the board, the questions, her finger, a turn, the end, drawing.
   Needs minigames.js, parts.js and stage.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,wood,plate,INK,GOLD}=P;

/* ---------------- words and lines ---------------- */
const DAY=['monday','tuesday','wednesday','thursday','friday','saturday','sunday'],AB=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],T=d=>{const w=S.word&&S.word(DAY[d]);return w?w.t:DAY[d][0].toUpperCase()+DAY[d].slice(1);};
const TAKES=[null,{},{weekend:1,week:1,early:1,late:1},{weekend:1,week:1,early:1,late:1,today:1,tomorrow:1}],SHIFT=['early','late'];
const V='nora',BOSS='grace';
/* the people on the board: the town's own passers-by, each with their own tape */
const STAFF=[{n:'Jack',who:'look-10',c:'#4f8fe0',d:'#2f62ad',l:'#a9cdfa',p:'stripe'},{n:'Emma',who:'look-7',c:'#ee7fa6',d:'#b94a74',l:'#ffd0e0',p:'dot'},{n:'Peter',who:'look-9',c:'#46b07f',d:'#277a53',l:'#b0ebcd',p:'check'},{n:'Helen',who:'look-5',c:'#f0a23c',d:'#b36d14',l:'#ffdc9f',p:'line',top:5}];
/* the film's own line on the sheet, and Chloe's (Nora is talking to her: "You can work ...") */
const FILM={n:'The film',film:1,c:'#4a4358',d:'#211c2e',l:'#ffd9c4',p:'film'},ME={n:'You',me:1,who:'her',tag:'Chloe',c:'#8d6bd8',d:'#5b3fa0',l:'#ddcffb',p:'stripe',top:4};
const can=n=>n==='The film'?n+' is here':n+' can work',has=(n,l)=>n==='The film'?can(n):n+(n==='You'?' have the ':' has the ')+SHIFT[l]+' shift',cant=n=>n+" can't work",he=n=>n+' can.';
/* no terrace: that morning (one day), in the morning (more than one) */
const SHUT=[['No terrace that morning.','No terrace that evening.'],['No terrace in the morning.','No terrace in the evening.']];
const on=d=>'on '+T(d)+'.',both=(a,b)=>'on '+T(a)+' and '+T(b)+'.',from=(a,b)=>'from '+T(a)+' to '+T(b)+'.',but=d=>'but not on '+T(d)+'.';
const WEEKEND='all weekend.',WEEK='all week.',NOW=['today.','tomorrow.'];
/* two days that are not neighbours: these pairs only, so each is one recording */
const PAIRS=[[0,3],[1,3],[1,4],[3,5],[0,2],[2,4],[1,5],[3,6]];
const that=d=>"That's "+T(d)+'.',shiftIs=l=>"That's the "+SHIFT[l]+' shift.',lineOf=n=>n==='You'?"That's your line.":"That's "+(n==='The film'?'the film':n)+"'s line.";
const SAY={one:"That's just one day.",two:'Just two days.',weekend:"That's the weekend.",week:"That's all week.",late:'Look, like this.',page:"This week is done! Now, next week.",thanks:'Phew! Thank you so much!'};
const GOOD=['Perfect!','Great, thanks!','Got it!',"That's right!"],SEE='Let me see the board.',FINE='Everyone has their days. Well done, both of you!',BR=24;
const FFINE='The terrace and the film, all in one week. Well done!',MINE='And Sunday is your film day!',CLAP='assets/world/film-roster-clap.png',POSTER='assets/world/film-roster-poster.png',CALL='assets/world/film-roster-call.png';
/* the film is in town in March, and on the practice page; ctx.film says it outright */
const filming=ctx=>{if(ctx&&ctx.film!=null)return !!ctx.film;try{return !!window.PRACTICE||!!window.Levels&&Levels.live()===3;}catch(e){return false;}};
const LOOKALIKE=[6,3,4,1,2,6,5]; /* the day she could mix each one up with */
const ROOM='assets/world/bg-tailor.png',NORA='assets/characters/portrait-student.png',GRACE='assets/characters/portrait-boutique-owner.png';
const sheet=k=>k.film?CLAP:'assets/characters/char-'+k.who+'-talk.png';

MiniGames.titles.roster='Roster Board';
MiniGames.register('roster',function(){
 const g={rulebook:true,controls:'tap',outro:true,view:{minH:288},voice:V,capX:380,clock:[0,24,24,25],cfg:{warm:2,rush:6},minWords:7,maxWords:13,title:'ROSTER BOARD',
  card:{face:NORA,host:'Nora',goal:'Listen, then tape the right days.'}};
 g.makeWords=function(list,ctx,opts){
  const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1)),day=+(ctx||{}).day||0;this.film=filming(ctx);
  /* the page with Chloe's own line on it: next week, or this week once her Sunday is this one */
  this.mine=!this.film||day&&(day<14||day>28)?0:day>21?1:2;const ok=TAKES[lv],ws=S.take(list,ctx,{takes:['day','time'],n:7+Object.keys(ok).length,month:3,only:w=>DAY.indexOf(w.id)>=0||!!ok[w.id]});
  this.turnsN=[0,10,11,12][lv];this.cfg={warm:2,rush:this.turnsN-3-Math.min(2,ws.filter(w=>w.isNew).length)};return ws;};
 g.init=function(rt){
  const lv=this.level;this.rt=rt;this.fin=new S.Finger(this);S.preload([ROOM,NORA,GRACE,S.card('sun'),S.card('moon'),S.card('clock'),S.card('coffee')].concat(STAFF.map(sheet),this.film?[POSTER,CALL,CLAP,sheet(ME)]:[]));
  /* levels 2 and 3 have something new (early and late; peeling a day off): their first round shows it once */
  const gs=rt.gsave;if(lv>1&&gs&&!gs['l'+lv]&&rt.round===1&&rt.opts.watch!==false){gs['l'+lv]=1;if(!rt.dir.q[0].demo)rt.dir.q.unshift({word:rt.words[0],phase:'show',pic:true,text:true,demo:true});}
  this.lanes=lv>1?2:1;this.page=0;this.turns=0;this.onPage=0;this.used={};this.kinds={};this.last=-1;this.q=null;this.loose=[];this.hold=null;this.reply=null;this.mark=null;this.nod=0;this.near=0;this.act=0;this.anchor=null;this.old=null;this.grace=this.sweep=this.shine=null;this.hopT=[0,0,0,0];this.shake=null;
  this.today=lv===3?1+Math.floor(Math.random()*4):-1;this.newSheet();this.st='in';this.stT=0.9;};
 g.newSheet=function(){
  this.page++;this.onPage=0;this.tapes=[];this.lineN={};this.called=[];this.star=null;this.moved={};if(this.page>1)this.today=-1;
  const all=[0,1,2,3];if(this.lanes===1)this.staff=all.map(i=>STAFF[i]);else{const out=this.page===1?(this.out=Math.floor(Math.random()*4)):(this.out+1+Math.floor(Math.random()*3))%4;this.staff=all.filter(i=>i!==out).map(i=>STAFF[i]);}
  /* the film: its line at the bottom, Chloe's above it; on the small sheets of levels 2 and 3 only one of the two */
  const me=this.film&&this.page===this.mine;this.meAt=this.filmAt=this.sub=-1;this.asked=!me;
  if(this.film){const n=this.staff.length;if(this.lanes===1){this.staff=shuffle(this.staff).slice(0,me?2:3).concat(me?[ME]:[],[FILM]);if(me)this.meAt=2;this.filmAt=3;}else{this.staff[n-1]=me?ME:FILM;if(me){this.meAt=n-1;this.sub=Math.floor(Math.random()*2);}else this.filmAt=n-1;}}
  this.onView(this.rt.vw);};

 /* ================= the board ================= */
 const NW=90,CW=55,F=8;
 g.onView=function(v){
  const fl=this.fl=Math.round(v.H-v.bot),ty=this.ty=fl-13,top=this.top=42+Math.round(v.top),n=this.staff.length,hd=this.hd=this.today>=0?44:27,room=ty-3-top,rh=this.rh=Math.floor(Math.min(this.lanes===1?66:94,(room-F*2-hd)/n)/2)*2;
  const bw=this.bw=F*2+NW+CW*7,bh=this.bh=F*2+hd+rh*n;this.bx=634-bw;this.by=Math.round(top+(room-bh)*0.4);this.gx=this.bx+F+NW;this.gy=this.by+F+hd;
  this.cut=S.shift(this.rt,52);this.paper=null;if(this.fin)this.fin.stop();this.hold=null;};
 g.lh=function(){return this.rh/this.lanes;};
 g.laneY=function(r,l){return this.gy+r*this.rh+l*this.lh();};
 g.cellX=function(d){return this.gx+d*CW;};
 g.midY=function(r,l){return this.laneY(r,l)+this.lh()/2;};
 g.at=function(x,y){const m=9,n=this.staff.length;if(x<this.gx-4||x>this.gx+CW*7+m||y<this.gy-m||y>this.gy+this.rh*n+m)return null;
  const q=Math.max(0,Math.min(n*this.lanes-1,Math.floor((y-this.gy)/this.lh())));return {r:Math.floor(q/this.lanes),l:q%this.lanes,d:this.dayAt(x)};};
 g.dayAt=function(x){return Math.max(0,Math.min(6,Math.floor((x-this.gx)/CW)));};
 g.tapeAt=function(r,l,d){return this.tapes.find(t=>t.r===r&&t.l===l&&d>=t.a&&d<=t.b&&!t.off);};
 g.free=function(r,l,a,b){for(let d=a;d<=b;d++)if(this.tapeAt(r,l,d))return false;return true;};
 /* no terrace that morning: nobody has the early shift then, and the film does not come when somebody has one */
 g.open=function(r,l,a,b){const f=this.filmAt;if(f<0||this.lanes===1)return true;for(let x=0;x<this.staff.length;x++)if(x!==r&&(r===f||x===f)&&!this.free(x,l,a,b))return false;return true;};
 g.freeAll=function(r,a,b){for(let l=0;l<this.lanes;l++)if(!this.free(r,l,a,b))return false;return true;}; /* nobody works early and late on one day */

 /* ================= the questions ================= */
 /* q: r, l (the person's line, and its half), days (what must be taped in the end), runs (the strips that are right), not (a day
    to peel), words (tested), parts (the recordings, in one or two sentences: segs) */
 g.make=function(kind,r,l,a,b,x){
  const n=this.staff[r].n,two=this.lanes===2,h=two?has(n,l):can(n),q={kind,r,l,a,b,not:-1,words:two?[SHIFT[l]]:[]},span=(s,e)=>{const o=[];for(let d=s;d<=e;d++)o.push(d);return o;};
  if(kind==='one'){q.runs=[[a,a]];q.segs=[[h,on(a)]];q.words.unshift(DAY[a]);}
  else if(kind==='pair'){q.runs=[[a,a],[b,b]];q.segs=[[h,both(a,b)]];q.words.unshift(DAY[a],DAY[b]);}
  else if(kind==='range'){q.runs=[[a,b]];q.segs=[[h,from(a,b)]];q.words.unshift(DAY[a],DAY[b]);}
  else if(kind==='weekend'){q.runs=[[5,6]];q.segs=[[h,WEEKEND]];q.words.unshift('weekend');}
  else if(kind==='week'){q.runs=[[0,6]];q.segs=[[h,WEEK]];q.words.unshift('week');}
  else if(kind==='now'){q.runs=[[a,a]];q.segs=[[h,NOW[a-this.today]]];q.words.unshift(a===this.today?'today':'tomorrow');}
  else if(kind==='but'){q.not=x;q.runs=[[a,x-1],[x+1,b]];q.segs=[[h,from(a,b)],[but(x)]];q.words.unshift(DAY[x],DAY[a],DAY[b]);}
  else if(kind==='swap'){q.from=r;q.r=x;q.l=-1;q.runs=[[a,a]];q.segs=[[cant(n),on(a)],[he(this.staff[x].n)]];q.words=[DAY[a]];}
  if(r===this.filmAt){q.words=q.words.filter(w=>SHIFT.indexOf(w)<0);const one=kind==='one'||kind==='now';if(two||one)q.segs.push([SHUT[one?0:1][l]]);}
  q.days=q.runs.reduce((o,k)=>o.concat(span(k[0],k[1])),[]);return q;};
 g.canAsk=function(demo){
  const lv=this.level,out=[],n=this.staff.length;
  for(let r=0;r<n;r++){
   const me=r===this.meAt,fl=r===this.filmAt,sub=r===this.sub&&lv===3;if(me&&(lv===3||this.lineN[r])||fl&&this.lineN[r]>1)continue;
   for(let l=0;l<this.lanes;l++){const add=(k,a,b,x)=>{if(this.freeAll(r,a,b)&&this.open(r,l,a,b)&&!(sub&&b===6)&&!(me&&b>2)&&!(fl&&(k==='but'||k==='week'||b-a>3||k==='now'&&a===this.today)))out.push(this.make(k,r,l,a,b,x));};
    for(let a=0;a<7;a++){add('one',a,a);for(let b=a+2;b<7;b++)if(b-a<6){add('range',a,b);if(lv===3)for(let x=a+1;x<b;x++)add('but',a,b,x);}}
    PAIRS.forEach(([a,b])=>{if(this.freeAll(r,a,a)&&this.freeAll(r,b,b)&&this.open(r,l,a,a)&&this.open(r,l,b,b)&&!(sub&&b===6)&&!(me&&b>2))out.push(this.make('pair',r,l,a,b));});
    if(lv>1){add('weekend',5,6);add('week',0,6);}if(this.today>=0){add('now',this.today,this.today);add('now',this.today+1,this.today+1);}}
   if(lv===3&&!demo&&!fl)for(let d=0;d<7;d++)if(!this.moved[d]&&!this.freeAll(r,d,d))for(let x=0;x<n;x++)if(x!==r&&x!==this.filmAt&&x!==this.meAt&&!(x===this.sub&&d===6)&&this.freeAll(x,d,d)&&this.lane(x,d)>=0)out.push(this.make('swap',r,-1,d,d,x));}
  return out;};
 /* the half of a day she could work (the terrace is open), or -1 */
 g.lane=function(r,d){for(let l=0;l<this.lanes;l++)if(this.open(r,l,d,d))return l;return -1;};
 /* Chloe's own line. Her Sunday must stay free: on level 3 she gets a shift on it first (`first`), and somebody else takes it over */
 g.mineQ=function(first){
  const r=this.meAt,o=[],l=Math.floor(Math.random()*this.lanes);if(first){o.push(this.make('range',r,l,4,6),this.make('range',r,l,3,6),this.make('weekend',r,l,5,6));return pick(o);}
  if(this.level===3){if(!this.freeAll(r,6,6)&&this.freeAll(this.sub,6,6))return Object.assign(this.make('swap',r,-1,6,6,this.sub),{mine:1});}
  else for(let a=0;a<4;a++)if(this.freeAll(r,a,5))return Object.assign(this.make('range',r,l,a,5),{mine:1});return null;};
 /* how often each kind comes, by level */
 const WEIGHT={one:[0,0.6,0.2,-0.6],pair:[0,0.8,0,-0.4],range:[0,1.2,1,0.2],weekend:[0,0,1.2,0.6],week:[0,0,0.8,0.2],now:[0,0,0,2.6],but:[0,0,0,2],swap:[0,0,0,1.4]};
 g.nextQ=function(phase,word){
  const lv=this.level,all=this.canAsk(phase==='show'),us=this.used;if(!all.length)return null;const luck={};for(const k in WEIGHT)luck[k]=Math.random()*1.4;
  const score=q=>{let v=Math.random()*0.7+luck[q.kind]+WEIGHT[q.kind][lv]-(this.kinds[q.kind]||0)*1.1-(this.lineN[q.r]||0)*0.9;
   if(word&&q.words.indexOf(word)>=0)v+=phase==='again'?40:3;if(q.r===this.last)v-=5;
   if(q.words.indexOf('tuesday')>=0||q.words.indexOf('thursday')>=0)v+=1.1;for(const w of q.words)v-=(us[w]||0)*0.35;
   /* the day she could mix it up with is still free on that line: a real choice */
   if(q.kind!=='swap'&&(q.kind==='one'||q.kind==='now')&&!this.freeAll(q.r,LOOKALIKE[q.a],LOOKALIKE[q.a]))v-=2;
   if(q.kind==='range'&&q.b-q.a>3||q.kind==='but'&&q.b-q.a>4)v-=1;if(q.kind==='week'&&(this.kinds.week||this.onPage>2))v-=3;
   /* the film's line comes early on a sheet, and one more time at most */
   if(q.r===this.filmAt)v+=this.lineN[q.r]?-1:this.onPage>0?3.5:-1;else if(this.filmAt>=0&&this.lanes===1)for(const d of q.days)if(this.tapeAt(this.filmAt,0,d))v-=0.5;
   if(phase==='show')v+=q.kind===(lv===3?'but':'range')&&q.r===0&&q.b-q.a===3?20:0;else if(phase==='warm')v+=q.kind==='one'||q.kind==='range'?4:0;return v;};
  return all.map(q=>[score(q),q]).sort((a,b)=>b[0]-a[0])[0][1];};
 g.ask=function(){
  const rt=this.rt,d=rt.dir;if(!d.q.length&&d.finale){rt.nextTurn();this.finish();return;}
  const top=d.q[0],phase=top?top.phase:'finale';let q=null;
  const over=this.page<2&&this.onPage>=Math.ceil(this.turnsN/2)&&phase!=='again';
  if(!this.asked&&(over||!top)){this.asked=true;q=this.mineQ();}else if(!this.asked&&this.level===3&&!this.lineN[this.meAt]&&phase!=='show')q=this.mineQ(true);
  if(over&&!q){this.flip();return;}
  let want=top?top.word.id:null;if(!top){let n=0;for(const id in d.miss)if(d.miss[id]>n){n=d.miss[id];want=id;}}
  if(!q)q=this.nextQ(phase,want);if(!q&&!this.asked){this.asked=true;q=this.mineQ();}if(!q){this.flip();return;}
  const main=want&&q.words.indexOf(want)>=0?want:q.words[0];
  if(top)top.word=this.wordOf(main);else{d.finale=true;d.q.push({word:this.wordOf(main),phase:'finale',pic:false,text:false,special:true});}
  const t=rt.nextTurn();if(!t)return;this.q=q;q.name=this.staff[q.r].n;q.done=[false,false];
  if(!t.demo){this.turns++;this.onPage++;}this.last=q.r;if(q.kind==='swap')this.moved[q.a]=1; /* a day changes hands once, never back again */this.lineN[q.r]=(this.lineN[q.r]||0)+1;this.kinds[q.kind]=(this.kinds[q.kind]||0)+1;q.words.forEach(w=>this.used[w]=(this.used[w]||0)+1);
  if(q.segs.length>1)S.moreTime(t,1.35);this.help=false;this.glow=false;this.wrongs=0;this.ones=0;this.idle=0;this.act=0;this.reply=null;this.anchor=null;this.st='ask';this.tell();};
 g.wordOf=function(id){return this.rt.words.find(w=>w.id===id)||Object.assign({},S.word(id)||{id,t:id},{draw:S.hearIcon});};
 g.tell=function(first,slow,only){const q=this.q,rt=this.rt,ps=[].concat(...(only!=null?[q.segs[only]]:q.segs)).map(s=>[V,s]);S.speak(rt,(first?[[V,first]]:[]).concat(ps),slow||rt.turn&&rt.turn.slow||rt.dir.slow);};
 g.answer=function(s,t){this.reply={s,t:t||1.7};this.nod=0.3;};

 /* what a strip on this line means: ok, slip (no heart) or bad (the word she got wrong, and what Nora says) */
 g.judge=function(r,l,a,b){
  const q=this.q,k=q.kind,R0=k==='but'?[q.a,q.b]:q.runs[0],id=k==='weekend'||k==='week'?k:k==='now'?q.words[0]:null,fits=q.runs.concat(k==='but'?[R0]:[]).some(x=>x[0]===a&&x[1]===b);
  if(r!==q.r)return {k:'slip',say:lineOf(this.staff[r].n),r};
  if(fits)return q.l<0||l===q.l?{k:'ok'}:{k:'bad',word:SHIFT[q.l],say:shiftIs(l)};
  if(a===b&&q.days.indexOf(a)>=0&&this.ones<1)return {k:'slip',one:1,say:SAY.one};
  if(k==='pair'&&a<=q.b&&b>=q.a&&b>a)return {k:'bad',word:DAY[a!==q.a?q.a:q.b],say:a===q.a&&b===q.b?SAY.two:that(a!==q.a?a:b),d:a!==q.a?a:b};
  if(a===5&&b===6)return {k:'bad',word:id||DAY[q.a],say:SAY.weekend,d:5};if(a===0&&b===6)return {k:'bad',word:id||DAY[q.a],say:SAY.week,d:0};
  if(k==='pair'){const w=q.runs.find(x=>this.free(q.r,q.l,x[0],x[0]))||q.runs[0];return {k:'bad',word:DAY[w[0]],say:that(a),d:a};}
  const s=a!==R0[0],d=s?a:b;return {k:'bad',word:id||DAY[s?R0[0]:R0[1]],say:that(d),d};};

 /* ================= her finger ================= */
 g.live=function(){const t=this.rt.turn;return this.st==='ask'&&!!t&&!t.done&&!this.rt.ending;};
 g.peels=function(){return !!this.q&&(this.q.kind==='but'||this.q.kind==='swap');};
 g.onDown=function(x,y){
  if(!this.live())return false;const p=this.at(x,y);if(!p)return false;this.anchor=null;const tp=this.tapeAt(p.r,p.l,p.d);
  if(tp){if(this.peels()){this.hold={m:'peel',tp,r:p.r,l:p.l,d:p.d,x0:x,y0:y,x,y};Sound.tone(420,0.05,'triangle',0.05,560);}else{this.hold={m:'no'};this.shake={tp,t:0.3};Sound.boing();}return true;}
  this.hold={m:'tape',r:p.r,l:p.l,a:p.d,b:p.d,x,y,e:x,far:false};Sound.tone(300,0.05,'triangle',0.06,420);return true;};
 g.onMove=function(x,y){
  const h=this.hold;if(!h||!this.live())return;h.x=x;h.y=y;
  if(h.m==='peel'){if(Math.hypot(x-h.x0,y-h.y0)>30){this.hold={m:'no'};this.peel(h);}return;}
  if(h.m!=='tape')return;h.off=Math.abs(y-this.midY(h.r,h.l))>Math.max(46,this.lh()*1.4);
  const d=this.dayAt(x),s=d<h.a?-1:1;let b=h.a;while(b!==d&&!this.tapeAt(h.r,h.l,b+s))b+=s; /* the tape stops at tape that is there */
  if(b!==h.b){const n=Math.abs(b-h.a);Sound.tone(260+n*60,0.045,'sawtooth',0.025,200+n*60);Sound.tone(520+n*90,0.05,'triangle',0.05);h.b=b;}};
 g.onUp=function(x,y,cancel){
  const h=this.hold;this.hold=null;if(!h||cancel||!this.live())return;if(h.m==='peel'){this.peel(h);return;}if(h.m!=='tape')return;
  if(h.off){Sound.tone(500,0.18,'triangle',0.05,180);this.rt.slip();return;} /* off the board: the tape rolls back */
  this.lay(h.r,h.l,Math.min(h.a,h.b),Math.max(h.a,h.b));};
 const rip=()=>{Sound.tone(1500,0.09,'sawtooth',0.035,320);Sound.tone(900,0.06,'square',0.025,2100,0.02);Sound.tone(210,0.07,'triangle',0.1,130,0.07);};
 g.lay=function(r,l,a,b){
  const rt=this.rt,q=this.q,t=rt.turn,j=this.judge(r,l,a,b),tp={r,l,a,b,t:0,q},x=(this.cellX(a)+this.cellX(b)+CW)/2,y=this.midY(r,l);rip();this.tapes.push(tp);this.idle=0;
  if(j.k==='ok'){tp.ok=1;this.check(x,y);return;}
  tp.off=0.55; /* it hangs there for a moment, then peels itself off */
  if(j.k==='slip'){if(j.one)this.ones++;rt.slip();rt.lockT=0.5;Sound.boing();this.mark={r:j.r!=null?r:null,t:1.6};this.answer(j.say);this.tell(j.say);return;}
  this.wrong(j,x,y);};
 g.wrong=function(j,x,y){
  const rt=this.rt,t=rt.turn;this.wrongs++;rt.fxWrong(x,y+38);
  /* the word that is marked is the one she got wrong */
  if(!t.missed&&!t.demo){if(j.word&&j.word!==t.word.id){if(this.q.words.indexOf(t.word.id)>=0&&!(this.q.kind==='but'))rt.test(t.word.id,true);t.word=this.wordOf(j.word);if(!rt.dir.met.some(m=>m.id===j.word))rt.dir.met.push(t.word);}rt.markMiss(t);}
  this.help=true;if(this.wrongs>1)this.glow=true;this.mark={d:j.d!=null?j.d:-1,t:2.2};this.answer(j.say,2);if(!rt.failed)this.tell(j.say);};
 /* one day comes off the tape */
 g.peel=function(h){
  const rt=this.rt,q=this.q,ok=h.d===(q.kind==='but'?q.not:q.a)&&h.r===(q.kind==='but'?q.r:q.from),mine=q.kind==='but'?h.tp.q===q:true,x=this.cellX(h.d)+CW/2,y=this.midY(h.r,h.l);
  Sound.tone(300,0.16,'sawtooth',0.03,1300);Sound.tone(700,0.1,'triangle',0.06,1500,0.05);this.idle=0;
  if(ok){this.cutOut(h.tp,h.d);this.drop(h.r,x,y,CW-6,-1);this.check(x,y);return;}
  h.tp.t=0;
  if(!mine||h.r!==(q.kind==='but'?q.r:q.from)){this.shake={tp:h.tp,t:0.3};rt.slip();Sound.boing();const s=lineOf(this.staff[h.r].n);if(h.r!==q.r||q.kind==='swap'){this.answer(s);this.tell(s);}return;}
  this.wrong({word:DAY[q.kind==='but'?q.not:q.a],say:that(h.d),d:h.d},x,y);};
 g.cutOut=function(tp,d){this.tapes=this.tapes.filter(t=>t!==tp);if(d>tp.a)this.tapes.push(Object.assign({},tp,{b:d-1}));if(d<tp.b)this.tapes.push(Object.assign({},tp,{a:d+1}));};
 g.drop=function(r,x,y,w,up){this.loose.push({k:this.staff[r],x,y,w,h:Math.min(38,this.lh()-(this.lanes===2?7:16)),vx:(Math.random()-0.5)*50+(up?40:0),vy:up?-150:-40,an:0,va:up?3:(Math.random()<0.5?-1:1)*1.2,t:0});};
 /* keys: arrows go from day to day; E starts the tape, E again on the last day tears it off. E on tape peels that day */
 g.targets=function(){if(!this.live()||this.hold)return [];const o=[];for(let r=0;r<this.staff.length;r++)for(let l=0;l<this.lanes;l++)for(let d=0;d<7;d++)o.push({id:r+'-'+l+'-'+d,x:this.cellX(d)+1,y:this.laneY(r,l)+1,w:CW-2,h:this.lh()-2});return o;};
 g.pick=function(id){
  if(!this.live()||this.rt.selId==null)return;const [r,l,d]=id.split('-').map(Number),n=this.anchor,tp=this.tapeAt(r,l,d);
  if(tp){this.anchor=null;if(this.peels())this.peel({tp,r,l,d});else{this.shake={tp,t:0.3};Sound.boing();}return;}
  if(!n||n.r!==r||n.l!==l||!this.free(r,l,Math.min(n.d,d),Math.max(n.d,d))){this.anchor={r,l,d};Sound.tone(300,0.05,'triangle',0.06,420);return;}
  this.anchor=null;this.lay(r,l,Math.min(n.d,d),Math.max(n.d,d));};
 g.onTap=function(x,y){if(x<this.bx-4&&y>40)this.onHear();return true;};
 g.onHear=function(){if(this.live()){this.tell();this.nod=0.3;}};
 g.onHint=function(){const t=this.rt.turn;if(!this.live()||t.hint)return;this.rt.hint(t);this.help=true;this.glow=true;this.tell(null,true);};

 /* ================= a turn ================= */
 g.todo=function(){ /* what is still to do: strips to lay, a day to peel */
  const q=this.q,has1=d=>q.l<0?!this.freeAll(q.r,d,d):!!this.tapeAt(q.r,q.l,d),lay=q.runs.filter(k=>{for(let d=k[0];d<=k[1];d++)if(!has1(d))return true;return false;});
  let pe=null;if(q.kind==='but'){const tp=this.tapeAt(q.r,q.l,q.not);if(tp)pe={tp,r:q.r,l:q.l,d:q.not};}
  if(q.kind==='swap')for(let l=0;l<this.lanes;l++){const tp=this.tapeAt(q.from,l,q.a);if(tp)pe={tp,r:q.from,l,d:q.a};}
  return {lay,peel:pe};};
 g.check=function(x,y){
  const q=this.q,rt=this.rt,t=rt.turn,d=this.todo();
  if(q.segs.length>1)q.done=q.kind==='swap'?[!d.peel,!d.lay.length]:[!d.lay.length,!d.lay.length&&!d.peel];
  if(d.lay.length||d.peel){Sound.right(1);rt.parts.push(new P.FX.Px(x,y,0,-60,0.3,GOLD));return;}
  const clear=!t.missed&&!t.hint;if(clear&&!t.demo){q.words.forEach(w=>rt.test(w,true));if(this.lanes===2&&q.kind!=='swap'&&q.r!==this.filmAt)rt.test('shift',true);}
  rt.fxRight(x,y+38);if(t.special)rt.fxHearts(x,y);rt.endTurn(t);this.hopT[q.r]=0.45;this.shine={q,t:0.7};this.anchor=null;
  const s=q.mine?MINE:pick(GOOD);this.answer(s,q.mine?2.6:1.3);S.speak(rt,[[V,s]]);this.st='ok';this.stT=(q.mine?1.9:1.05)/Math.max(0.8,rt.speed());this.note(q);if(q.mine)rt.fxHearts(this.cellX(6)+CW/2,this.midY(this.meAt,0));};
 /* the film's days go on the call sheet; Chloe's free Sunday gets its star */
 g.note=function(q){if(q.r===this.filmAt)this.called=this.called.concat(q.days).sort();if(q.mine){this.star={t:0};this.called=this.called.filter(d=>d!==6).concat(6);}};
 g.onTimeUp=function(turn){
  this.hold=null;this.anchor=null;if(this.fin.busy())this.fin.p=null;this.fin.down=false;const q=this.q,d=this.todo();
  if(d.peel){this.cutOut(d.peel.tp,d.peel.d);this.drop(d.peel.r,this.cellX(d.peel.d)+CW/2,this.midY(d.peel.r,d.peel.l),CW-6,-1);}
  const l=q.l<0?0:q.l;this.tapes.forEach(t=>{if(t.r===q.r&&t.off==null&&t.q===q&&!t.ok)t.off=0;});
  this.todo().lay.forEach(k=>{for(let a=k[0];a<=k[1];a++)if(!this.tapeAt(q.r,l,a)){let b=a;while(b<k[1]&&!this.tapeAt(q.r,l,b+1))b++;this.tapes.push({r:q.r,l,a,b,t:0,q,roll:1,ok:1});a=b;}});
  this.note(q);q.done=[true,true];this.help=true;this.shine={q,t:2.2,gold:1};this.answer(SAY.late,1.6);S.speak(this.rt,[[V,SAY.late]].concat([].concat(...q.segs).map(s=>[V,s])));this.rt.endTurn(turn);this.st='ok';this.stT=2.6;};
 g.flip=function(){this.old=this.shot();this.st='flip';this.stT=1.9;this.q=null;Sound.tone(700,0.2,'triangle',0.05,300);this.newSheet();this.answer(SAY.page,2.4);S.speak(this.rt,[[V,SAY.page]]);};

 g.update=function(dt){
  const rt=this.rt,sp=Math.max(0.85,rt.speed());
  if(this.nod>0)this.nod-=dt;if(this.stT>0)this.stT-=dt;for(let i=0;i<4;i++)if(this.hopT[i]>0)this.hopT[i]-=dt;
  for(const k of['mark','shine','shake','reply']){const o=this[k];if(o){o.t-=dt;if(o.t<=0)this[k]=null;}}
  if(this.star)this.star.t+=dt;for(const t of this.tapes){t.t+=dt;if(t.off!=null&&t.off>0){t.off-=dt;if(t.off<=0)t.off=0;}}
  const gone=this.tapes.filter(t=>t.off===0);if(gone.length){this.tapes=this.tapes.filter(t=>t.off!==0);gone.forEach(t=>{this.drop(t.r,(this.cellX(t.a)+this.cellX(t.b)+CW)/2,this.midY(t.r,t.l),(t.b-t.a+1)*CW-6);Sound.tone(900,0.14,'sawtooth',0.02,300);});}
  for(const o of this.loose){o.t+=dt;o.vy+=560*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.an+=o.va*dt;}this.loose=this.loose.filter(o=>o.t<1.3);
  const h=this.hold;if(h&&h.m==='tape'){const q=h.b>=h.a,edge=q?this.cellX(h.b)+CW-3:this.cellX(h.b)+3,to=edge*0.55+Math.max(this.gx+4,Math.min(this.gx+CW*7-4,h.x))*0.45;h.e+=(to-h.e)*(1-Math.pow(0.00001,dt));}
  const nr=this.st==='over'?0:1;this.near+=Math.sign(nr-this.near)*Math.min(Math.abs(nr-this.near),dt*1.5);
  if(this.st==='over'){this.end(dt);return;}if(rt.ending)return;
  if(this.st==='in'){if(this.stT<=0){this.st='gap';this.stT=0;}}
  else if(this.st==='gap'){if(this.stT<=0)this.ask();}
  else if(this.st==='ok'){if(this.stT<=0&&!(rt.talkT>0)){this.st='gap';this.stT=0.3/sp;}}
  else if(this.st==='flip'){if(this.stT<0.9)this.old=null;if(this.stT<=0&&!(rt.talkT>0)){this.st='gap';this.stT=0.1;}}
  else if(this.live()){ /* half done and nothing happens: Nora says the rest again */
   if(this.q.segs.length>1&&(this.q.done[0]||this.q.done[1])&&!this.hold&&!(rt.talkT>0)&&!rt.isAuto()){this.idle+=dt;if(this.idle>3.4){this.idle=-5;this.nod=0.3;this.tell(null,false,this.q.done[0]?1:0);}}}
  this.auto(dt);this.fin.step(dt);};
 /* the example and the checks: the same pulls she makes */
 g.auto=function(dt){
  const rt=this.rt,f=this.fin,t=rt.turn;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.talkT>0||rt.lockT>0)return;
  const show=t.demo&&!rt.auto;this.act+=dt;if(this.act<(t.demo?0.6:0.35))return;this.act=0;let s=null;const d=this.todo(),q=this.q;
  if(rt.auto&&rt.err&&!t.demo&&!t.bot){t.bot=1;if(Math.random()<rt.err)s=this.slipOf();}
  const v=t.demo?210:430;if(!s&&d.peel&&(q.kind==='swap'||!d.lay.length)){const x=this.cellX(d.peel.d)+CW/2,y=this.midY(d.peel.r,d.peel.l);f.x=x;f.y=y+30;f.go([[x,y,0.3],[x+16,y-20,0.12],[x+34,y-40,0]],null,v);return;}
  if(!s){const k=d.lay[0];if(!k)return;const all=q.kind==='but'&&d.lay.length===2&&this.free(q.r,q.l,q.a,q.b);s=all?[q.r,q.l,q.a,q.b]:[q.r,q.l<0?0:q.l,k[0],k[1]];}
  const y=this.midY(s[0],s[1])+4,x0=this.cellX(s[2])+(s[2]===s[3]?16:CW*0.45),x1=this.cellX(s[3])+(s[2]===s[3]?CW-14:CW*0.6);f.x=x0-(show?40:10);f.y=y+20;f.go([[x0,y,0.2],[x1,y,0.25]],null,v);};
 /* a mistake she could make: the look-alike day first */
 g.slipOf=function(){const q=this.q,o=[];for(let l=0;l<this.lanes;l++)for(let a=0;a<7;a++)for(let b=a;b<7;b++)if(this.free(q.r,l,a,b)){const j=this.judge(q.r,l,a,b);if(j.k!=='bad'||j.d<0)continue;
   let w=Math.random();if(j.d!=null&&!(q.l>=0&&l!==q.l)){const i=DAY.indexOf(j.word);if(i>=0&&LOOKALIKE[i]===j.d)w+=2;w-=Math.abs(b-a-(q.b-q.a))*0.5;}else if(j.d!=null)w-=3;else w+=1;o.push([w,[q.r,l,a,b]]);}
  return o.length?o.sort((x,y)=>y[0]-x[0])[0][1]:null;};

 /* ================= the end: Ms Grace walks in ================= */
 g.finish=function(){this.st='over';this.q=null;this.hold=null;this.reply=null;this.ot=0;this.ob=0;this.grace={x:690,to:508};P.bell();};
 g.end=function(dt){
  const rt=this.rt,G=this.grace;this.ot+=dt;const d=G.to-G.x,go=Math.min(Math.abs(d),150*dt);G.x+=Math.sign(d)*go;G.walk=Math.abs(d)>1;const quiet=!(rt.talkT>0);
  if(this.ob===0&&!G.walk){this.ob=1;G.say=SEE;S.speak(rt,[[BOSS,SEE]]);this.ow=1.1;}
  else if(this.ob===1&&quiet&&(this.ow-=dt)<=0){this.ob=2;G.say=null;this.sweep=0;this.ow=0;}
  else if(this.ob===2){const n=this.staff.length,o=Math.floor(this.sweep*n);this.sweep+=dt/1.5;const k=Math.floor(this.sweep*n);if(k!==o&&o<n){this.hopT[o]=0.5;Sound.right(o*2);}
   if(this.sweep>=1.1){this.ob=3;G.say=this.film?FFINE:FINE;G.hop=0.4;S.speak(rt,[[BOSS,G.say]]);this.ow=1.5;Sound.star(2);this.party();rt.fxHearts(G.x+48,this.ty-110);}}
  else if(this.ob===3&&quiet&&(this.ow-=dt)<=0){this.ob=4;G.say=null;this.answer(SAY.thanks,4);S.speak(rt,[[V,SAY.thanks]]);this.ow=1.5;}
  else if(this.ob===4&&quiet&&(this.ow-=dt)<=0){this.ob=5;rt.endRound();}
  if(G.hop>0)G.hop-=dt;};
 g.party=function(){for(let i=0;i<34;i++){const k=this.film?this.staff[i%this.staff.length]:STAFF[i%4];this.loose.push({k,x:150+Math.random()*340,y:this.top+10+Math.random()*30,w:14+Math.random()*16,h:9,vx:(Math.random()-0.5)*160,vy:-120-Math.random()*150,an:Math.random()*6,va:(Math.random()-0.5)*9,t:-0.4-Math.random()*0.5});}};

 /* ================= drawing ================= */
 /* a strip of someone's tape, its two ends torn */
 function tape(c,k,x,y,w,h,o){o=o||{};if(w<6)return;const n=Math.max(2,Math.round(h/5)),q=h/n;
  const path=(dx,dy)=>{c.beginPath();c.moveTo(x+dx,y+dy);c.lineTo(x+w+dx,y+dy);for(let i=0;i<n;i++){c.lineTo(x+w-3+dx,y+(i+0.5)*q+dy);c.lineTo(x+w+dx,y+(i+1)*q+dy);}c.lineTo(x+dx,y+h+dy);for(let i=n-1;i>=0;i--){c.lineTo(x+3+dx,y+(i+0.5)*q+dy);c.lineTo(x+dx,y+i*q+dy);}c.closePath();};
  if(!o.flat){c.globalAlpha=0.25;path(1.5,2.5);c.fillStyle='#3a2412';c.fill();c.globalAlpha=1;}
  c.save();path(0,0);c.fillStyle=k.c;c.fill();c.clip();c.fillStyle=k.l;c.strokeStyle=k.l;const x0=Math.round(x);
  if(k.p==='stripe'){c.lineWidth=4;c.globalAlpha=0.75;for(let i=x0-h;i<x+w+h;i+=13){c.beginPath();c.moveTo(i,y+h);c.lineTo(i+h,y);c.stroke();}}
  else if(k.p==='dot'){c.globalAlpha=0.95;for(let i=0;i*9<w+9;i++)for(let j=0;j*9<h+4;j++){c.beginPath();c.arc(x0+5+i*9+(j%2?4.5:0),y+5+j*8,2,0,7);c.fill();}}
  else if(k.p==='check'){c.globalAlpha=0.6;for(let i=x0+3;i<x+w;i+=12)c.fillRect(i,y,5,h);for(let j=y+4;j<y+h;j+=11)c.fillRect(x,j,w,4);}
  else if(k.p==='film'){/* a strip of film: holes along both edges, a picture in every frame */const m=h<26?3:4;c.fillStyle='#fff4e4';for(let i=x0+5;i<x+w-3;i+=8){c.fillRect(i,y+3,4,m);c.fillRect(i,y+h-3-m,4,m);}for(let i=x0+4;i<x+w-6;i+=20){c.fillStyle='#e58a52';c.fillRect(i,y+m+5,17,h-m*2-10);c.fillStyle='#ffcf7a';c.fillRect(i,y+m+5,17,2);c.fillStyle='#8e3546';c.fillRect(i+3,y+h-m-9,11,4);}}
  else{c.globalAlpha=0.8;c.fillRect(x,y+h*0.24,w,3);c.fillRect(x,y+h*0.62,w,3);}
  c.globalAlpha=0.55;c.fillStyle='#ffffff';c.fillRect(x,y,w,1.6);c.globalAlpha=0.5;c.fillStyle=k.d;c.fillRect(x,y+h-1.8,w,1.8);c.restore();c.globalAlpha=1;
  c.strokeStyle=k.d;c.lineWidth=1;path(0,0);c.stroke();if(o.gold){c.strokeStyle=GOLD;c.lineWidth=3;c.globalAlpha=o.gold;path(0,0);c.stroke();c.globalAlpha=1;c.lineWidth=1;}}
 /* the roll she pulls from */
 function roll(c,k,x,y,a){const o=(r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,7);c.fill();};c.globalAlpha=0.28;c.fillStyle='#1a0c05';c.beginPath();c.arc(x+2,y+4,16,0,7);c.fill();c.globalAlpha=1;
  o(16.5,INK);o(15,k.c);o(12.5,k.d);o(11.5,k.c);o(8.5,INK);o(7.2,'#f2dfb8');o(4.4,'#8a5a32');c.strokeStyle=k.l;c.lineWidth=2;for(let i=0;i<3;i++){c.beginPath();c.arc(x,y,13.4,a+i*2.1,a+i*2.1+0.7);c.stroke();}c.lineWidth=1;}
 const photo=function(c,k,x,y,t,up){const im=pic(sheet(k)),f=k.film?0:up>0?2:(t+k.n.length*0.9)%4.1>3.95?1:0,dy=up>0?-Math.round(Math.sin(Math.min(1,up/0.45)*Math.PI)*6):0;
  step(c,x-1,y+2+dy,40,39,'rgba(58,36,18,0.25)');step(c,x-2,y-2+dy,40,40,INK);step(c,x-1,y-1+dy,38,38,'#ffffff');R(c,x+1,y+1+dy,34,33,k.l);
  if(im){c.save();c.beginPath();c.rect(x+1,y+1+dy,34,33);c.clip();c.imageSmoothingEnabled=false;if(k.film)c.drawImage(im,x+1,y+1+dy);else c.drawImage(im,f*48+7,k.top||2,34,33,x+1,y+1+dy,34,33);c.restore();}};

 /* the board without the tape: a wooden frame, cork, and the sheet with its lines, painted once for each screen and sheet */
 g.sheet0=function(){
  const S0=this.rt.vw.S,cv=document.createElement('canvas'),M=6;cv.width=Math.ceil((this.bw+M*2)*S0);cv.height=Math.ceil((this.bh+M*2)*S0);const c=cv.getContext('2d');c.setTransform(S0,0,0,S0,(M-this.bx)*S0,(M-this.by)*S0);
  const {bx,by,bw,bh,gx,gy,rh,hd}=this,n=this.staff.length,lh=this.lh(),px=bx+F,py=by+F,pw=NW+CW*7;
  c.globalAlpha=0.35;step(c,bx+2,by+5,bw,bh,'#1a0c05');c.globalAlpha=1;step(c,bx,by,bw,bh,INK);step(c,bx+1.5,by+1.5,bw-3,bh-3,'#c98a4d');step(c,bx+1.5,by+3,bw-3,bh-4.5,'#8a5128');R(c,bx+5,by+5,bw-10,bh-10,INK);R(c,bx+6,by+6,bw-12,bh-12,'#cfa066');
  /* the sheet */
  R(c,px,py,pw,bh-F*2,'#fffaf0');
  for(let r=0;r<n;r++){const y=gy+r*rh;if(this.lanes===2){R(c,gx,y,CW*7,lh,'#fff4cc');R(c,gx,y+lh,CW*7,lh,'#dfe1f4');}else R(c,gx,y,CW*7,rh,r%2?'#fbf1dc':'#fffaf0');R(c,px,y,NW,rh,r%2?'#f3e4c6':'#f8ecd4');}
  R(c,gx+CW*5,gy,CW*2,rh*n,'rgba(226,110,90,0.10)');if(this.today>=0)R(c,gx+CW*this.today,gy,CW,rh*n,'rgba(255,201,60,0.30)');
  for(let d=0;d<=7;d++)R(c,gx+d*CW-0.5,gy,1,rh*n,'#d8c49a');for(let r=0;r<=n;r++)R(c,px,gy+r*rh-(r?1:0),pw,r&&r<n?2:1,'#b99a68');if(this.lanes===2)for(let r=0;r<n;r++)for(let x=gx;x<gx+CW*7-2;x+=8)R(c,x,gy+r*rh+lh-0.5,4,1,'#b9ab8f');
  R(c,gx-1,py,2,bh-F*2,'#b99a68');
  /* the head of the sheet */
  R(c,px,py,pw,hd,'#2f6f73');R(c,px,py+hd-2,pw,2,'#1d4a4d');for(let d=0;d<7;d++){const we=d>4;if(we){R(c,gx+d*CW,py,CW,hd,'#c25a48');R(c,gx+d*CW,py+hd-2,CW,2,'#87392c');}if(d)R(c,gx+d*CW-0.5,py+4,1,hd-9,'rgba(255,255,255,0.35)');text(c,AB[d],gx+d*CW+CW/2,py+13,17,'#fff','center');}
  text(c,this.page>1?'Next week':'This week',px+NW/2,py+hd/2-0.5,15,'#ffe9a8','center');
  if(this.today>=0){const x=gx+this.today*CW+CW/2;R(c,gx+this.today*CW,py,CW,hd,GOLD);R(c,gx+this.today*CW,py+hd-2,CW,2,'#c98a14');text(c,AB[this.today],x,py+13,17,INK,'center');step(c,x-24,py+23,48,18,INK);step(c,x-23,py+24,46,16,'#cf4436');text(c,'today',x,py+31.5,14,'#fff','center');}
  /* names, and the halves of the day */
  for(let r=0;r<n;r++){const k=this.staff[r],y=gy+r*rh;const nm=k.film?'Film':k.tag||k.n;if(this.lanes===1)text(c,nm,px+44,y+rh/2,14,INK);else{text(c,nm,px+23,y+Math.min(rh-9,rh/2+27),14,INK,'center');}}
  /* the sheet hangs on two pins */
  for(const [x,y] of [[px+4,py+4],[px+pw-4,py+4]]){c.fillStyle=INK;c.beginPath();c.arc(x,y,4.5,0,7);c.fill();c.fillStyle='#e4574a';c.beginPath();c.arc(x,y,3.3,0,7);c.fill();R(c,x-1.8,y-2,1.8,1.8,'#ffc9c0');}
  return {cv,M};};
 g.photoAt=function(r){return [this.bx+F+4,Math.round(this.lanes===1?this.gy+r*this.rh+this.rh/2-18:this.gy+r*this.rh+this.rh/2-28)];};
 g.board=function(c,t,still){
  const rt=this.rt,q=this.q,lh=this.lh(),th=Math.min(38,lh-(this.lanes===2?7:16)),n=this.staff.length;if(!this.paper)this.paper=this.sheet0();const p=this.paper;c.drawImage(p.cv,this.bx-p.M,this.by-p.M,this.bw+p.M*2,this.bh+p.M*2);
  const live=this.live()&&!still,h=still?null:this.hold,gl=!!(live&&this.glow)&&0.5+0.5*Math.sin(t*7),lit=[];
  if(h&&h.m==='tape'&&!h.off)for(let d=Math.min(h.a,h.b);d<=Math.max(h.a,h.b);d++)lit[d]=1;if(this.anchor)lit[this.anchor.d]=1;
  /* the days under her tape light up in the head of the sheet */
  const hh=this.hd>30?22:this.hd,head=(d,f)=>{const x=this.cellX(d),y=this.by+F;R(c,x,y,CW,hh,'#c9740c');R(c,x+1.5,y+1.5,CW-3,hh-3,f);text(c,AB[d],x+CW/2,y+13,18,INK,'center');};
  for(let d=0;d<7;d++)if(lit[d])head(d,'#ffe07a');
  if(gl!==false&&!lit.length&&q){const ds=q.kind==='but'?[q.a,q.b,q.not]:q.kind==='swap'?[q.a]:q.runs.length>1?[q.a,q.b]:[q.runs[0][0],q.runs[0][1]];ds.forEach(d=>head(d,d===q.not?(gl>0.5?'#ff9d8c':'#ffd6cd'):gl>0.5?'#ffd23f':'#fff0b0'));}
  if(this.mark&&this.mark.d>=0){const x=this.cellX(this.mark.d);head(this.mark.d,'#ffb3a6');R(c,x+1,this.gy,CW-2,this.rh*n,'rgba(207,68,54,0.14)');}
  for(let r=0;r<n;r++){const k=this.staff[r],[x,y]=this.photoAt(r);if(gl!==false&&q&&(r===q.r||r===q.from)||this.mark&&this.mark.r===r){c.globalAlpha=this.mark&&this.mark.r===r?0.8:0.4+0.6*gl;step(c,x-6,y-6,48,48,GOLD);c.globalAlpha=1;}photo(c,k,x,y,t,this.hopT[r]);
   if(this.lanes===2)['sun','moon'].forEach((s,l)=>{const z=gl!==false&&q&&r===q.r&&l===q.l?28+gl*3:24;S.cover(c,S.card(s),this.gx-15-z/2,this.midY(r,l)-z/2,z,z);});}
  /* where it will land */
  const box=(r,l,a,b)=>{const x=this.cellX(a)+1.5,y=this.laneY(r,l)+2,w=(b-a+1)*CW-3,hh=lh-4;c.fillStyle='rgba(255,224,122,0.55)';c.fillRect(x,y,w,hh);c.strokeStyle='#c9740c';c.lineWidth=2;c.setLineDash([5,3]);c.strokeRect(x,y,w,hh);c.setLineDash([]);c.lineWidth=1;};
  if(h&&h.m==='tape'&&!h.off)box(h.r,h.l,Math.min(h.a,h.b),Math.max(h.a,h.b));
  if(this.anchor){const o=this.anchor;box(o.r,o.l,o.d,o.d);roll(c,this.staff[o.r],this.cellX(o.d)+CW/2,this.midY(o.r,o.l),t*2);}
  /* the tape */
  const peel=live&&this.peels();
  for(const s of this.tapes){const k=this.staff[s.r],y=this.midY(s.r,s.l)-th/2,x=this.cellX(s.a)+3,W=(s.b-s.a+1)*CW-6,e=s.roll?Math.min(1,s.t/0.7):1,sq=s.t<0.14&&!s.roll?1+0.14*(1-s.t/0.14):1,sh=this.shake&&this.shake.tp===s?Math.sin(this.shake.t*60)*2:0,g1=this.shine&&this.shine.q===s.q?Math.min(1,this.shine.t*2):0;
   const part=(a,b)=>{const x=this.cellX(a)+3,W=(b-a+1)*CW-6;tape(c,k,x+sh,y-(sq-1)*th/2,W*e,th*sq,{gold:g1});};
   if(s.off!=null){c.save();const z=1-s.off/0.55;c.translate(x+W,y);c.rotate(-0.12*z*Math.min(1,120/W));tape(c,k,-W,0,W,th);c.restore();continue;}
   if(h&&h.m==='peel'&&h.tp===s){if(h.d>s.a)part(s.a,h.d-1);if(h.d<s.b)part(h.d+1,s.b);continue;}
   part(s.a,s.b);if(e<1)roll(c,k,x+W*e,y+th/2,s.t*14);
   /* tape that can come off, a day at a time: folds between the days, a corner up on each */
   if(peel&&(q.kind==='swap'||s.q===q))for(let d=s.a;d<=s.b;d++){const X=this.cellX(d)+CW;if(d<s.b)for(let i=0;i<th;i+=5)R(c,X-0.7,y+i,1.4,3,'rgba(255,255,255,0.9)');const u=Math.sin(t*4+d)*0.8+7,X1=d<s.b?X-1:X-4;c.fillStyle='#fffaf0';c.beginPath();c.moveTo(X1,y);c.lineTo(X1-u,y);c.lineTo(X1,y+u);c.fill();c.fillStyle=k.l;c.strokeStyle=k.d;c.beginPath();c.moveTo(X1-u,y);c.lineTo(X1-u,y+u);c.lineTo(X1,y+u);c.closePath();c.fill();c.stroke();}}
  if(this.star){const e=Math.min(1,this.star.t/0.25),z=1+(1-e)*0.9,x=this.cellX(6)+CW/2,y=this.gy+this.meAt*this.rh+this.rh/2;c.save();c.globalAlpha=e;c.translate(x,y);c.rotate(-0.1);c.scale(z,z);step(c,-22,-17,44,34,'#a5281f');step(c,-20,-15,40,30,'#fff6e8');c.fillStyle='#d2483c';c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i%2?3.4:8;c.lineTo(Math.cos(a)*q,-5+Math.sin(a)*q);}c.fill();text(c,'Film!',0,8.5,12,'#a5281f','center');c.restore();}
  if(h&&h.m==='tape'){const k=this.staff[h.r],y=this.midY(h.r,h.l)-th/2,x0=h.b>=h.a?this.cellX(h.a)+3:this.cellX(h.a)+CW-3,e=h.e,d=h.off?0.4:1;c.globalAlpha=d;if(Math.abs(e-x0)>6)tape(c,k,Math.min(x0,e),y-1,Math.abs(e-x0),th);roll(c,k,e,y+th/2-2,(e-x0)*0.06);c.globalAlpha=1;}
  if(h&&h.m==='peel'){const k=this.staff[h.r],X=this.cellX(h.d)+3,y=this.midY(h.r,h.l)-th/2,m=Math.min(1,Math.hypot(h.x-h.x0,h.y-h.y0)/30);c.save();c.translate(X,y+th);c.rotate(-0.12-m*0.55);tape(c,k,0,-th-3-m*4,CW-6,th);c.restore();}
  };
 /* the whole board as a picture, for turning the page */
 g.shot=function(){const v=this.rt.vw,cv=document.createElement('canvas');cv.width=Math.ceil(v.W*v.S);cv.height=Math.ceil(v.H*v.S);const c=cv.getContext('2d');c.setTransform(v.S,0,0,v.S,v.l*v.S,0);c.imageSmoothingEnabled=false;c.beginPath();c.rect(this.bx+F,this.by+F,this.bw-F*2,this.bh-F*2);c.clip();this.board(c,0,true);return {cv,x:-v.l,w:v.W,h:v.H};};

 /* a hotel office has no sewing machine: the plain wall beside the tailor's shelf goes over it, also on the mirrored left edge of wide phones */
 const noMachine=(q,y,l)=>{const im=pic(ROOM);if(!im)return;const put=()=>{for(const [sx,w,x,y0,h]of[[385,61,41,200,110],[385,30,102,200,110],[432,14,27,225,82]])q.drawImage(im,sx,y0,w,h,x,y+y0,w,h);};put();if(l<0){q.save();q.scale(-1,1);put();q.restore();}};
 g.draw=function(c,t){
  const rt=this.rt,v=rt.vw,l=-v.l,W=Math.ceil(v.W)+1,ty=this.ty;S.back(this,c,ROOM,{y:52,low:44,over:q=>noMachine(q,-S.shift(rt,52),l)});
  /* the board: near while she works; on the wall when she starts and when Ms Grace comes */
  const k=this.near*this.near*(3-2*this.near),z=0.6+0.4*k,fx=128*(1-k)+this.bx*k,wall=Math.max(this.top+(this.st==='over'?2:6),78-this.cut),fy=wall*(1-k)+this.by*k;c.save();c.translate(fx,fy);c.scale(z,z);c.translate(-this.bx,-this.by);if(k<1){c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';}
  this.board(c,t);
  if(this.old){const o=this.old,m=Math.max(0,1.9-this.stT),e=m*m;c.save();c.beginPath();c.rect(this.bx-40,-20,this.bw+80,900);c.clip();c.translate(this.bx,this.by);c.rotate(-0.12*e);c.translate(-this.bx-e*30,-this.by+e*430);c.imageSmoothingEnabled=true;c.drawImage(o.cv,o.x,0,Math.ceil(o.w*v.S)/v.S,Math.ceil(o.h*v.S)/v.S);c.restore();}
  if(this.sweep!=null&&this.sweep<1&&this.st==='over'){const y=this.gy+this.sweep*this.rh*this.staff.length;c.globalAlpha=0.35;R(c,this.bx+F,y-14,this.bw-F*2,28,'#fff6b8');c.globalAlpha=1;}
  c.restore();c.imageSmoothingEnabled=false;
  for(const o of this.loose){if(o.t<-0.4)continue;c.save();c.globalAlpha=Math.min(1,(1.3-o.t)*2.5);c.translate(o.x,o.y);c.rotate(o.an);tape(c,o.k,-o.w/2,-o.h/2,o.w,o.h,{flat:1});c.restore();}c.globalAlpha=1;
  /* a taller screen shows more wall over Nora: a clock hangs there */
  const talk=rt.speaking>0||rt.talkT>0.1,im=pic(NORA),nx=20,ny=ty-94;const high=ny-this.top;if(high>(this.film?300:210)){const q=pic(S.card('clock'));if(q)c.drawImage(q,46,this.top+4);}
  if(this.film)this.pinned(c,this.top+(high>300?62:high>200?10:4));
  const G=this.grace,said=G&&G.say;
  if(im)c.drawImage(im,nx,Math.round(ny-L.hopY(this.nod>0?this.nod:0)+(talk&&!said?Math.sin(t*11)*0.9:0)));
  if(G){const gi=pic(GRACE),b=G.walk?-Math.abs(Math.sin(this.ot*8))*4:G.hop>0?-Math.sin(G.hop/0.4*3.14)*6:said?Math.sin(t*11)*0.9:0;if(gi){c.save();c.translate(Math.round(G.x)+96,Math.round(ty-94+b));c.scale(-1,1);c.drawImage(gi,0,0);c.restore();}}
  /* the table in front of them */
  c.globalAlpha=0.25;R(c,l,ty-3,W,3,'#1a0c05');c.globalAlpha=1;R(c,l,ty,W,Math.ceil(v.H)-ty+1,INK);R(c,l,ty+1.5,W,2.5,'#c98a4d');R(c,l,ty+4,W,Math.ceil(v.H)-ty,'#8a5128');for(let x=l+20;x<W;x+=96)R(c,x,ty+7,52,1,'#74411f');
  S.cover(c,S.card('coffee'),108,ty-27,32,32);
  if(said)S.beside(c,rt,{x:G.x-6,y:ty-86,side:'right',lines:(said.length>BR+4?(m=>[said.slice(0,m),said.slice(m+1)])(said.lastIndexOf(' ',BR+2)):[said]).map(s=>({s})),shown:true});
  this.speech(c,t);this.fin.draw(c);};
 /* the film's poster and its call sheet, pinned up beside the board */
 g.pinned=function(c,y){
  const pin=(x,y)=>{c.fillStyle=INK;c.beginPath();c.arc(x,y,3.6,0,7);c.fill();c.fillStyle='#4f8fe0';c.beginPath();c.arc(x,y,2.5,0,7);c.fill();R(c,x-1.4,y-1.6,1.4,1.4,'#d9eaff');},po=pic(POSTER),ca=pic(CALL);
  if(po){c.globalAlpha=0.25;R(c,10,y+3,66,88,'#3a2412');c.globalAlpha=1;c.drawImage(po,8,y);pin(41,y+1);}
  if(ca){c.save();c.translate(78,y+5);c.rotate(0.035);c.globalAlpha=0.22;R(c,2,7,50,58,'#3a2412');c.globalAlpha=1;c.drawImage(ca,0,0);const d=(this.called||[]).slice(0,6);d.forEach((k,i)=>{const X=d.length>1?13+(i%2)*24:25,Y=d.length>2?(d.length>4?25:27)+Math.floor(i/2)*(d.length>4?10:11):31;text(c,AB[k],X,Y,d.length>1?10:16,'#c3352b','center');});c.restore();}};
 /* what Nora says, over her head */
 g.speech=function(c,t){
  const rt=this.rt,tu=rt.turn,q=this.q,rp=this.reply;this.bub=null;if(rt.state!=='play'||!rp&&!(q&&tu&&(this.st==='ask'||this.st==='ok')))return;
  const show=!!rp||this.help||rt.written(tu),Z=15,max=116,sp=textW(c,' ',Z),ls=[];
  if(show){let l=null;(rp?[[rp.s]]:q.segs).forEach((sg,i)=>sg.join(' ').replace(!rp&&i===0&&q.kind==='but'?/\.$/:/\r/,',').split(' ').forEach(s=>{const w=textW(c,s,Z);if(!l||l.w+sp+w>max){l={a:[],w:-sp};ls.push(l);}l.a.push({s,w,f:!rp&&q.done[i]&&q.segs.length>1?'#2f8f5f':INK});l.w+=sp+w;}));}
  const p=!rp&&this.st==='ask'?S.left(rt):null,w=show?Math.max(64,...ls.map(l=>l.w+20)):70,h=(show?ls.length*18+11:38)+(p!=null?8:0),x=Math.round(Math.max(6,Math.min(140-w,66-w/2))),y=Math.round(this.ty-94-8-h),tx=66;
  panel(c,x,y,w,h,'#ffffff');for(let i=0;i<6;i++){R(c,tx-6+i,y+h-1.5+i,12-2*i,1.2,INK);if(i<5)R(c,tx-4.6+i,y+h-2+i,9.2-2*i,1.2,'#fff');}
  if(show)ls.forEach((l,j)=>{let a=x+10;for(const o of l.a){text(c,o.s,a,y+14+j*18,Z,o.f);a+=o.w+sp;}});else{c.save();c.translate(x+w/2-11,y+8);c.scale(2,2);P.speaker(c,0,0,rt.speaking>0,t);c.restore();}
  if(p!=null){const X=x+8,Y=y+h-14,ww=w-16;step(c,X,Y,ww,7,INK);R(c,X+1.5,Y+1.5,ww-3,4,'#eadfc8');R(c,X+1.5,Y+1.5,(ww-3)*p,4,p>0.5?'#46b07f':p>0.25?'#f2b632':'#d2483c');}
  this.bub={x,y,w,h};rt.bubbles[show?'text':'listen']=(rt.bubbles[show?'text':'listen']|0)+1;};
 /* what the count in the top bar counts: lines on the sheet */
 g.countPic=(c,x,y)=>{step(c,x,y+3,19,17,INK);R(c,x+1.5,y+4.5,16,14,'#fffaf0');R(c,x+1.5,y+4.5,16,3.5,'#cf4436');R(c,x+3.5,y+10,9,2.5,'#4f8fe0');R(c,x+7,y+14,9,2.5,'#ee7fa6');};

 /* every line they can say, for the voice builder (tools/minigame-lines.js) */
 g.allLines=function(){
  const o=[],n=s=>o.push([V,s]);STAFF.forEach(k=>{n(can(k.n));n(has(k.n,0));n(has(k.n,1));n(cant(k.n));n(he(k.n));n(lineOf(k.n));});
  for(let a=0;a<7;a++){n(on(a));n(that(a));if(a>0&&a<6)n(but(a));for(let b=a+2;b<7;b++)if(b-a<6)n(from(a,b));}PAIRS.forEach(p=>n(both(p[0],p[1])));
  [WEEKEND,WEEK].concat(NOW,[shiftIs(0),shiftIs(1)],Object.values(SAY),GOOD).forEach(n);o.push([BOSS,SEE],[BOSS,FINE]);
  /* the film: its line, Chloe's line, her Sunday */
  [can(FILM.n),lineOf(FILM.n),can('You'),has('You',0),has('You',1),cant('You'),lineOf('You'),MINE].concat(SHUT[0],SHUT[1]).forEach(n);o.push([BOSS,FFINE]);return o;};
 return g;
});
})();
