/* EnglishTown mini-game: Which Way? (March, the Minibus Terminus, with Mr Shum). Rebuilt 22 December 2026 as drawing on a map.
   A tourist gets off the minibus and asks for a place that is not on the map yet: "Excuse me! Where is the clinic?" Mr Shum says
   the way: "Go straight, then turn left at the coffee shop." She draws it with her finger, from the minibus stop, and the line
   keeps to the streets. When she lifts at a door the tourist walks her line. The right door: the faded house turns into the clinic,
   and the town fills with colour. Later someone asks for a place she has found: Mr Shum is on the phone, so she finds it herself,
   and her own character says the way aloud while the tourist walks.
     - Tested: the place at the corner, and left or right. The faded houses never have a name, so only the words lead there: one
       faded house fits, and others stand on the corner's other side and on the same side of another corner.
     - A wrong door: the tourist looks, says "Hmm, this isn't it." and comes back; a heart, once a question. Then the words show,
       the right corner glows and she draws again. Lifting between two doors costs nothing: the line waits. Sliding back rubs it out.
     - Time up: the right way draws itself in gold and the tourist asks someone else.
     - A round is two pages of map. When a page is done the minibus honks and the page turns, so no map is ever the same.
   Levels: 1 "Go straight, then turn left at the bank.", written; 2 also past one corner and "It's near the park.", written in the
   first half; 3 also two turns, only heard. In levels 1 and 2 she only turns while walking up the page, so left is the left of
   the screen; the second turn in level 3 is the tourist's own left or right (the first round there shows it once).
   In March the film is in town (FILM, `film` below): the walkers are Kit's soldiers. She calls on Mr Shum's radio: "Soldiers to the
   costume tent, please!", the column follows the line in step, the oldest one always looks away and has to run after it, and Kit
   is at the right tent to count them in. The corner words are the same, and the fountain is one of them (line 8 of the script: "Go
   straight, and turn left at the fountain."). Tom and Anna are lost once. In every other month the tourists, as before.
   The way of playing is modelled on drawing a route on a minimal city map that grows; pictures, people, words and sounds are our own.
   Parts of this file: words and lines, the pages and questions, the streets and her line, a turn, drawing.
   Needs minigames.js, parts.js and stage.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,plate,INK,GOLD}=P;

/* ---------------- words and lines ---------------- */
const A='assets/world/',C='assets/characters/';
/* the places on the map: the curriculum word, what people call the place (t), and the town's own building (b); the others are their word card */
const PLACE={bank:{},hotel:{},park:{},station:{},clinic:{},market:{},flower:{t:'flower shop',b:'flowers'},book:{t:'bookshop',b:'bookshop'},
 shoes:{t:'shoe shop',b:'shoes'},fish:{t:'fish shop',b:'fish'},tea:{t:'tea shop',b:'tea'},coffee:{t:'coffee shop',b:'cafe'},noodles:{t:'noodle shop',b:'noodles'}};
/* recorded already, on the map when their pictures are painted */
const LATER=['post office','fountain'];
const HOMES=['kwan','lau','fong','ho','farmhouse','home'].map(n=>A+'building-'+n+'.png');
const ASK=[p=>'Excuse me! Where is the '+p+'?',p=>'Hi! How do I get to the '+p+'?'];
/* the way, in one or two recordings said one after the other */
const GO='Go straight,',past=p=>'Go straight past the '+p+',',then=(s,p)=>'then turn '+s+' at the '+p+'.',first=(s,p)=>'Turn '+s+' at the '+p+',',only=(s,p)=>'Turn '+s+' at the '+p+'.',near=p=>"It's near the "+p+'.';
const HERE='Here it is! Thank you!',NOT_IT="Hmm, this isn't it.",NEVER="Never mind, I'll ask someone else.",BYE='Thanks for your help! Nobody is lost today.';
/* the film: where the soldiers have to be (never tested), the shut tents and trucks nobody can tell apart, what Kit says */
const WAY=A+'film-way-',SET=[['gate','gate'],['tent','costume tent'],['lunch','catering table'],['trailer','make-up trailer'],['truck','camera truck']].map(q=>({id:'film-'+q[0],t:q[1],src:WAY+q[0]+'.png',film:true})),SHUT=[1,2,3].map(n=>WAY+'plain-'+n+'.png'),FOUNTAIN='fountain',RADIO=WAY+'radio.png';
const CALL=[p=>'Soldiers to the '+p+', please!',p=>'I need my soldiers at the '+p+', please!'],IN=['Here they are! Thank you!','Everyone is here! Thank you!'],BYE_FILM='Forty soldiers, and nobody is lost!',line8=(s,p)=>'and turn '+s+' at the '+p+'.';
/* the film is in town in March, and on the practice page; ctx.film says it outright */
const filming=ctx=>{if(ctx&&ctx.film!=null)return !!ctx.film;try{return !!window.PRACTICE||!!window.Levels&&Levels.live()===3;}catch(e){return false;}};
const HOT={side:'#b5382c',place:'#1f7a5a'};
const other=s=>s==='left'?'right':'left';

/* ---------------- people ---------------- */
/* the tourists: the town's own passers-by, a man's or a woman's voice; Tom and Anna are always the last two */
const LOOKS=[['look-9','tom'],['look-1','anna'],['look-12','tom'],['look-5','anna'],['look-10','tom'],['look-2','anna'],['look-6','anna'],['look-11','tom']],TOM=['look-3','tom'],ANNA=['passer-lily','anna'];
/* the column: the leader, the ones behind him in step, and the oldest, always last; GAP: from one to the next */
const RANK=['soldier-3','soldier','soldier-3','soldier'],OLD='soldier-2',GAP=15;
const chase=(m,x,y,v)=>{const dx=x-m.x,dy=y-m.y,d=Math.hypot(dx,dy);if(d<=v){m.x=x;m.y=y;}else{m.x+=dx/d*v;m.y+=dy/d*v;}};
const SHUM='driver',HER='her',BUS=A+'prop-bus.png',TREE=A+'prop-tree.png',BUSH=A+'prop-bush.png';

/* ---------------- the map ---------------- */
/* three streets go up the page (the middle one from the minibus stop) and three go across. Six plots stand above each street
   across, their doors at these places; two between every two streets */
const VX=[274,420,566],DOOR=[233,317,379,461,523,607],X0=204,HALF=12,TOP=42,STRIP=44;
/* the plots of one side of a corner, in the order she walks past them */
const SIDE={left:[2,1,0],right:[3,4,5]},FAR={left:0,right:5},OUTER={left:1,right:4};
const COLOURED=[0,4,5,6],FADED=[0,5,6,9],TURNS=[0,10,11,12];

MiniGames.titles.whichway='Which Way?';
MiniGames.register('whichway',function(){
 const g={rulebook:true,controls:'tap',outro:true,view:{minH:288},voice:'shum',capX:350,clock:[0,28,26,26],cfg:{warm:2,rush:7},minWords:9,maxWords:13,title:'WHICH WAY?',
  card:{face:C+'spring-driver.png',host:'Mr Shum',goal:'Listen, then draw the way.'}};
 g.makeWords=function(list,ctx,opts){
  const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1)),D=(window.DATA&&DATA.WORDS)||{},film=this.film=filming(ctx);if(film)this.card=Object.assign({},this.card,{goal:'Listen, then draw the way for the soldiers.'});
  const ws=L.takeWords(list,ctx,{takes:[...new Set(Object.keys(PLACE).map(id=>(D[id]||{}).group))],n:film?12:13,only:w=>!!PLACE[w.id]});
  const fo=film&&S.word(FOUNTAIN);if(fo&&!ws.some(w=>w.id===FOUNTAIN)){const w=Object.assign({},fo),kn=((ctx||{}).known||[]).map(String);if(kn.length)w.isNew=kn.indexOf(FOUNTAIN)<0;ws.push(w);}
  ws.forEach(w=>{const p=PLACE[w.id]||{b:1};if(p.t)w.t=p.t;if(p.b){w.src=p.b===1?WAY+'fountain.png':A+'building-'+p.b+'.png';w.draw=(c,x,y,s)=>{const q=fit(w.src,12*s,12*s);if(q)put(c,q,x+(12*s-q.w)/2,y+(12*s-q.h)/2,q.w,q.h);};}else w.src=S.card(w.id);});
  this.cfg={warm:2,rush:TURNS[lv]-3-Math.min(2,ws.filter(w=>w.isNew).length)};return ws;};
 g.init=function(rt){
  const lv=this.level;this.rt=rt;this.fin=new S.Finger(this);S.preload([...S.hostPics(SHUM),...S.hostPics(HER),BUS,TREE,BUSH,S.card('phone')].concat(this.film?SHUT.concat(RADIO,SET.map(p=>p.src),['soldier','soldier-2','soldier-3','him-soldier','kit'].map(n=>C+'char-'+n+'-walk.png'),C+'char-soldier-talk.png',C+'face-kit.png'):HOMES,rt.words.map(w=>w.src)));
  /* level 3 has something new, the second turn: its first round shows the example again */
  const gs=rt.gsave;if(lv===3&&gs&&!gs.l3&&rt.round===1&&rt.opts.watch!==false){gs.l3=1;if(!rt.dir.q[0].demo)rt.dir.q.unshift({word:rt.words[0],phase:'show',pic:true,text:true,demo:true});}
  this.st='wait';this.stT=0.5;this.pages=0;this.asked=0;this.usedMark={};this.usedAsk={};this.lastQ=null;this.q=null;this.said=null;this.talking=null;this.hold=null;this.ping=0;this.gold=0;this.big=null;this.small=this.gone=null;this.bub=null;this.oops=0;this.kit=null;this.puffs=[];this.colD=0;this.eight=0;this.old=null;this.phoneT=0;this.swap=0;
  this.queue=[];this.bus=null;this.look=0;this.left=rt.plan().n+(rt.dir.q[0]&&rt.dir.q[0].demo?1:0);this.half=Math.ceil(TURNS[lv]/2);
  this.onView(rt.vw);this.newPage();this.bring(1,true);
 };

 /* ================= the pages and the questions ================= */
 /* a plot: {r, c, house, faded, side (its door is on the outer street), word, src, pop} or a tree or a bush */
 g.plot=function(r,c){return this.plots[r*6+c];};
 g.half2=function(r,s){return SIDE[s].map(c=>this.plot(r,c)).filter(p=>!p.side);};
 g.faded=function(r,s){return this.half2(r,s).filter(p=>p.house&&p.faded);};
 g.empty=function(r,s){return this.half2(r,s).filter(p=>!p.house);};
 g.sideHouse=function(r,s){const p=r>=1&&r<=2?this.plot(r,FAR[s]):null;return p&&p.side?p:null;};
 g.build=function(p,o){p.house=true;p.faded=!!o.faded;p.word=o.word||null;p.src=o.word?o.word.src:o.src;p.pop=o.pop||0;return p;};
 g.homeSrc=function(){if(!this.homes||!this.homes.length)this.homes=shuffle(this.film?SHUT:HOMES);return this.homes.pop();};
 /* the words that mark the corners: a word to say again first, then her new words, then those that had the fewest turns */
 g.markers=function(){
  const rt=this.rt,back=rt.dir.q.filter(t=>t.phase==='again').map(t=>t.word.id),fresh=(rt.dir.fresh||[]).slice(0,2).map(w=>w.id);
  const rank=w=>(this.film&&!this.pages&&w.id===FOUNTAIN?-15:0)+(back.indexOf(w.id)>=0?-20:0)+(!this.pages&&fresh.indexOf(w.id)>=0?-10:0)+(this.usedMark[w.id]||0)*2+(this.usedAsk[w.id]||0)*0.5+Math.random()*0.9;
  return rt.words.map(w=>[rank(w),w]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);};
 g.newPage=function(){
  const lv=this.level,ws=this.markers(),put=(r,c)=>{const w=ws.shift();this.usedMark[w.id]=(this.usedMark[w.id]||0)+1;return this.build(this.plot(r,c),{word:w});};
  this.plots=[];for(let r=0;r<3;r++)for(let c=0;c<6;c++)this.plots.push({r,c,house:false,tree:Math.random()<0.55,side:lv===3&&r>0&&(c===0||c===5),pop:0});
  this.pages++;this.turns=0;this.kinds={};
  /* a coloured place at every corner of the main street, not all on one side */
  let at=[0,1,2].map(()=>pick(['left','right']));if(at[0]===at[1]&&at[1]===at[2])at[Math.floor(Math.random()*3)]=other(at[0]);
  this.mark=at.map((s,r)=>put(r,s==='left'?2:3));
  this.outer={};this.end={};const key=(r,s)=>r+s;
  if(lv===3){ /* one more on an outer corner on each side, across from the corner's own place; at least one has a house above and below it */
   const rs=shuffle([0,1,2]),a=Math.random()<0.5?'left':'right',r1=1,r2=pick([0,2]);let ok=false;
   for(const [x,y] of shuffle([[r1,r2],[r2,r1]]))if(!ok&&at[x]!==a&&at[y]!==other(a)){ok=true;this.outer[key(x,a)]=put(x,OUTER[a]);this.outer[key(y,other(a))]=put(y,OUTER[other(a)]);}
   if(!ok){const r=rs.find(q=>q===1)||1;this.outer[key(r,'left')]=put(r,OUTER.left);this.outer[key(r2,'right')]=put(r2,OUTER.right);}
   const s=other(at[0]),t=this.outer[key(0,s)]?at[0]:s;if(!this.outer[key(0,t)])this.end[key(0,t)]=put(0,FAR[t]);}
  if(lv===2){const rs=shuffle([0,1,2]).slice(0,2);rs.forEach((r,i)=>{const s=i?at[r]:other(at[r]);this.end[key(r,s)]=put(r,FAR[s]);});}
  while(this.plots.filter(p=>p.house).length<COLOURED[lv]){const p=pick(this.plots.filter(q=>!q.house&&!q.side&&q.c!==2&&q.c!==3));put(p.r,p.c);}
  /* the faded houses: first the ones on the outer streets, then one on every side of a corner, then a second one where only "near" tells them apart */
  let n=FADED[lv];const fade=p=>{this.build(p,{faded:true,src:this.homeSrc()});n--;};this.plots.filter(p=>p.side).forEach(fade);
  const sides=shuffle([0,1,2].reduce((o,r)=>o.concat([[r,'left'],[r,'right']]),[]));
  for(const k in this.end){const r=+k[0],s=k.slice(1),e=this.empty(r,s);if(e.length>1&&n>1)e.forEach(fade);}
  for(const [r,s] of sides){const e=this.empty(r,s);if(n>0&&e.length&&!this.faded(r,s).length)fade(this.likely(e));}
 };
 /* a middle plot more often than one by the corner or at the end of the street */
 g.likely=function(e){const w=p=>p.c===1||p.c===4?5:p.c===2||p.c===3?2:1.4;let k=Math.random()*e.reduce((a,p)=>a+w(p),0);for(const p of e)if((k-=w(p))<=0)return p;return e[0];};
 /* the city grows: a new faded house where a tree stood */
 g.grow=function(r,s){if(this.faded(r,s).length)return null;const e=this.empty(r,s);if(!e.length)return null;const p=this.build(this.likely(e),{faded:true,src:this.homeSrc(),pop:0.5});return p;};

 /* every question this page can ask now: exactly one faded house fits its words */
 g.fits=function(q){ /* the houses the words lead to; the checks count them too */
  if(q.kind==='two'){const h=this.sideHouse((q.s2==='right')===(q.s==='left')?q.r:q.r+1,q.s);return h&&h.faded?[h]:[];}
  const f=this.faded(q.r,q.s);return q.kind==='near'?f.filter(p=>Math.abs(p.c-q.by.c)===1):f;};
 g.canAsk=function(){
  const lv=this.level,out=[],add=q=>{const f=this.fits(q);if(f.length!==1)return;q.plot=f[0];q.word=this.mark[q.r].word;out.push(q);};
  for(let r=0;r<3;r++)for(const s of['left','right']){add({kind:'go',r,s});if(lv>1&&r<2)add({kind:'past',r,s});
   if(this.end[r+s])add({kind:'near',r,s,by:this.end[r+s]});if(this.outer[r+s])for(const s2 of['left','right'])add({kind:'two',r,s,s2,by:this.outer[r+s]});}
  return out;};
 g.lines=function(q){const m=this.mark[q.r].word.t;
  return q.kind==='go'?[GO,this.film&&this.mark[q.r].word.id===FOUNTAIN?line8(q.s,m):then(q.s,m)]:q.kind==='past'?[past(this.mark[q.r+1].word.t),then(q.s,m)]:q.kind==='near'?[only(q.s,m),near(q.by.word.t)]:[first(q.s,m),then(q.s2,q.by.word.t)];};
 /* wrong houses that look right: across the corner, and on the same side of another corner */
 g.traps=function(q){const across=this.faded(q.r,other(q.s)),also=[0,1,2].filter(r=>r!==q.r&&this.faded(r,q.s).length);return {across:across.length,also:also.length};};
 g.setTraps=function(q){const t=this.traps(q);if(!t.across)this.grow(q.r,other(q.s));if(!t.also)for(const r of shuffle([0,1,2]))if(r!==q.r&&this.grow(r,q.s))break;return this.traps(q);};
 /* the next question. want: the id of a word that has to come back (a place, left or right) */
 g.nextQ=function(phase,want){
  const lv=this.level,no=this.turns,last=this.lastQ||{},film=this.film,lost=film&&this.queue[0]&&!this.queue[0].late,tested=p=>film?p.q.word:p.word;
  /* a place she has found: two new ones, then a known one, and so on; at least two turns after it was found */
  const known=this.plots.filter(p=>p.q&&no+1-p.found>=2&&(!film||p.word.film&&!lost)),k0=want&&known.find(p=>tested(p).id===want);
  const none=film&&!lost&&known.length&&!SET.some(w=>!this.plots.some(p=>p.word===w));   /* the soldiers have been everywhere on this page */
  if(k0||none||!want&&known.length&&no>1&&no%2===0&&phase!=='show'&&phase!=='warm'&&phase!=='new'){const fresh=known.filter(p=>!p.again),p=k0||pick(fresh.length?fresh:known);p.again=1;return {kind:'known',plot:p,word:tested(p),r:p.r,way:p.q};}
  /* a new one. No good one left: a house grows somewhere and we look again */
  let all=this.canAsk();for(let i=0;i<6&&all.length<3;i++){const r=Math.floor(Math.random()*3),s=pick(['left','right']);if(this.grow(r,s))all=this.canAsk();}
  if(!all.length)return null;
  const score=q=>{const t=this.traps(q);let v=Math.random()*1.5+(t.across?1:this.empty(q.r,other(q.s)).length?0.3:-3)+(t.also?1:0)-(this.kinds[q.kind]||0)*1.6-(this.usedAsk['@'+q.word.id]||0)*0.8+(film&&!this.eight&&q.kind==='go'&&q.word.id===FOUNTAIN?q.s==='left'?7:5:0);
   if(want)v+=q.word.id===want||q.s===want?30:q.s2===want?25:0;
   if(last.r===q.r)v-=2.5;if(last.s===q.s&&last.s0===q.s)v-=3;
   if(phase==='show')v+=q.kind===(lv===3?'two':'go')?20:0;else if(phase==='warm')v+=q.kind==='go'?6:0;else if(lv===3&&q.kind==='two')v+=3;else if(lv===2&&q.kind!=='go')v+=1;
   if(q.kind==='go'&&q.r===2&&lv>1)v-=0.6;return v;};
  const q=all.map(x=>[score(x),x]).sort((a,b)=>b[0]-a[0])[0][1];
  /* what the tourist asks for: a place that is not on this page */
  const here={};this.plots.forEach(p=>{if(p.word)here[p.word.id]=1;});const free=(film&&!lost?SET:this.rt.words).filter(w=>!here[w.id]);if(!free.length)return null;
  const use=w=>(this.usedAsk[w.id]||0)*3+(this.usedMark[w.id]||0)+Math.random();q.place=free.map(w=>[use(w),w]).sort((a,b)=>a[0]-b[0])[0][1];
  q.traps=this.setTraps(q);if(this.fits(q).length!==1)return null;
  this.usedAsk[q.place.id]=(this.usedAsk[q.place.id]||0)+1;this.usedAsk['@'+q.word.id]=(this.usedAsk['@'+q.word.id]||0)+1;this.kinds[q.kind]=(this.kinds[q.kind]||0)+1;return q;};
 /* the runner deals a word and a phase; the map decides which question fits it, so the turn gets the question's word */
 g.ask=function(){
  const rt=this.rt,d=rt.dir;if(!d.q.length&&d.finale){if(!this.talking){rt.nextTurn();this.finish();}return;}
  if(this.film&&!this.queue.length)this.queue.push(this.guest());
  const top=d.q[0],phase=top?top.phase:'finale';let want=phase==='again'?top.word.id:null;
  if(!top){let n=0;for(const id in d.miss)if(d.miss[id]>n&&this.plots.some(p=>p.word&&p.word.id===id)){n=d.miss[id];want=id;}}
  if(this.pages<2&&this.turns>=this.half&&phase!=='again'){if(!this.talking)this.turnPage();return;}
  const q=this.nextQ(phase,want)||(this.turnPage(),null);if(!q)return;
  if(top)top.word=q.word;else{d.finale=true;d.q.push({word:q.word,phase:'finale',pic:false,text:false,special:true});}
  const t=rt.nextTurn();if(!t)return;
  this.q=q;this.asked++;this.lastQ={r:q.r,s:q.s,s0:(this.lastQ||{}).s};if(!t.demo)this.turns++;
  const who=this.queue.shift()||this.guest(),pl=q.kind==='known'?q.plot.word:q.place;q.ask=pick(who.late?CALL:ASK)(pl.t);if(q.kind==='go'&&q.word.id===FOUNTAIN)this.eight=1;q.say=q.kind==='known'?null:this.lines(q);q.names=[pl.t].concat(q.kind==='known'?[this.mark[q.way.r].word.t].concat(q.way.by?q.way.by.word.t:[],q.way.kind==='past'?this.mark[q.way.r+1].word.t:[]):[q.word.t],q.by?[q.by.word.t]:[],q.kind==='past'?[this.mark[q.r+1].word.t]:[]);
  /* the next person walks from the queue to the stop, and stands at the counter in the booth */
  this.small={who:who.who,voice:who.voice,x:who.x,y:who.y,go:[[VX[1],this.stopY]],al:1,men:who.men,late:who.late};this.kit=null;this.big={who:who.who,x:236,to:170};
  this.line=[0];this.tip=this.at0();this.st='come';this.stT=0.4;this.help=false;this.gold=0;this.wrongs=0;this.err=null;this.act=0;
  if(q.kind==='known'){this.phoneT=2.4;Sound.tone(1100,0.12,'square',0.03);Sound.tone(1100,0.12,'square',0.03,null,0.2);rt.caption('Mr Shum is on the phone.',2.2);}
 };
 g.turnPage=function(){const v=this.rt.vw,cv=document.createElement('canvas');cv.width=Math.ceil(v.W*v.S);cv.height=Math.ceil(v.H*v.S);const c=cv.getContext('2d');c.setTransform(v.S,0,0,v.S,v.l*v.S,0);c.imageSmoothingEnabled=false;
  this.q=null;this.small=this.gone=null;this.back(c);this.houses(c);this.old=cv;this.st='page';this.stT=1.5;this.said=null;Sound.honk();this.newPage();};
 g.finish=function(){this.st='over';this.stT=0;this.q=null;this.small=null;this.speak([{who:'host',s:[['shum',this.film?BYE_FILM:BYE]]}]);P.bell();};

 /* ================= the streets and her line ================= */
 g.onView=function(v){
  const o=this.Y&&{Y:this.Y,stopY:this.stopY,p:this.pitch},fl=this.fl=Math.round(v.H-v.bot),top=TOP+Math.round(v.top),p=this.pitch=Math.floor(Math.min(120,(fl-STRIP-top)/3)),up=Math.round((fl-STRIP-top-p*3)*0.55);
  this.top=top;this.Y=[0,1,2].map(k=>top+up+p*(k+1)-HALF);this.stopY=fl-21;this.high=p-HALF*2;                 /* high: the green between two streets */
  this.bg=null;this.street();
  /* the screen turned or changed shape: her line and everyone on the map go along with their streets */
  if(o&&this.tip){const my=y=>y>o.Y[2]?this.Y[2]+(y-o.Y[2])*(this.stopY-this.Y[2])/(o.stopY-o.Y[2]):this.Y[2]-(o.Y[2]-y)*p/o.p;this.tip.y=my(this.tip.y);if(this.small){const s=this.small;s.y=my(s.y);if(s.go)s.go.forEach(q=>q[1]=my(q[1]));}if(this.walk)this.walk=this.path(this.walk.d/this.walk.len,this.walk.back);}
  this.queue&&this.queue.forEach(q=>q.y=this.fl-6);if(this.fin)this.fin.stop();this.hold=null;
 };
 /* the network: corners N, the ends of the streets, the short paths to the doors on the outer streets; E: its pieces between two neighbours */
 g.street=function(){
  const p=this.pitch,N=[{x:VX[1],y:this.stopY}],E=[],add=(x,y,o)=>N.push(Object.assign({x,y},o))-1,join=(a,b,o)=>E.push(Object.assign({a,b},o)),id=[];
  for(let k=0;k<3;k++){const y=this.Y[k],r=[add(DOOR[0],y)].concat(VX.map((x,i)=>add(x,y,{k,i})),add(DOOR[5],y));id.push(r);for(let i=0;i<4;i++)join(r[i],r[i+1],{k});}
  join(0,id[2][2]);for(let i=0;i<3;i++)for(let k=1;k<3;k++){if(this.level===3&&i!==1){const y=Math.round(this.Y[k]-Math.min(p/2,40)),m=add(VX[i],y),s=i?'right':'left',e=add(VX[i]+(i?24:-24),y,{door:[k,FAR[s]]});join(id[k][i+1],m);join(m,id[k-1][i+1]);join(m,e,{spur:1});}else join(id[k][i+1],id[k-1][i+1]);}
  /* shortest ways between all corners: how far, and the first step */
  const n=N.length,D=[],F=[];for(let a=0;a<n;a++){D.push(new Array(n).fill(1e9));F.push(new Array(n).fill(-1));D[a][a]=0;F[a][a]=a;}
  for(const e of E){const d=Math.abs(N[e.a].x-N[e.b].x)+Math.abs(N[e.a].y-N[e.b].y);e.d=d;D[e.a][e.b]=D[e.b][e.a]=d;F[e.a][e.b]=e.b;F[e.b][e.a]=e.a;}
  for(let m=0;m<n;m++)for(let a=0;a<n;a++)for(let b=0;b<n;b++)if(D[a][m]+D[m][b]<D[a][b]-1e-6){D[a][b]=D[a][m]+D[m][b];F[a][b]=F[a][m];}
  this.N=N;this.E=E;this.D=D;this.F=F;this.corner=id;};
 const far=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
 g.at0=function(){return {x:this.N[0].x,y:this.N[0].y,e:this.E.findIndex(e=>e.a===0||e.b===0)};};
 g.atNode=function(n){return {x:this.N[n].x,y:this.N[n].y,e:this.E.findIndex(e=>e.a===n||e.b===n)};};
 /* where a door is on its street: {x, y, e} */
 g.doorAt=function(r,c){const p=this.plot(r,c);if(p.side){const n=this.N.findIndex(q=>q.door&&q.door[0]===r&&q.door[1]===c);return this.atNode(n);}
  const x=DOOR[c],y=this.Y[r];return {x,y,e:this.E.findIndex(e=>e.k===r&&this.N[e.a].x<=x&&this.N[e.b].x>=x)};};
 g.fromNode=function(n,t){const e=this.E[t.e],N=this.N,a=this.D[n][e.a]+far(N[e.a],t),b=this.D[n][e.b]+far(N[e.b],t);return a<=b?{d:a,via:e.a}:{d:b,via:e.b};};
 g.way=function(u,t){if(u.e===t.e)return {d:far(u,t),via:-1};const e=this.E[u.e],a=this.fromNode(e.a,t),b=this.fromNode(e.b,t),da=a.d+far(this.N[e.a],u),db=b.d+far(this.N[e.b],u);return da<=db?{d:da,out:e.a,via:a.via}:{d:db,out:e.b,via:b.via};};
 /* the line: the corners it passes (this.line, from the stop on) and where it ends now (this.tip). lead(t) takes it to t: back along
    itself if t is on it, else from the nearest place on it by the shortest way, so it never crosses itself or leaves a gap */
 g.lead=function(t){
  const ln=this.line,E=this.E,before=this.turnsOf();
  /* t is a corner on the line, or between two of them, or on the piece the line ends on */
  const at=ln.findIndex(n=>far(this.N[n],t)<0.6),mid=ln.findIndex((n,i)=>i<ln.length-1&&(E[t.e].a===n&&E[t.e].b===ln[i+1]||E[t.e].b===n&&E[t.e].a===ln[i+1])),j=at>=0?at:mid>=0?mid:t.e===this.tip.e?ln.length-1:-1;
  if(j>=0)ln.length=j+1;
  else{let best=this.way(this.tip,t),from=-1;best={d:best.d-0.01,out:best.out,via:best.via};for(let i=ln.length-1;i>=0;i--){const w=this.fromNode(ln[i],t);if(w.d<best.d){best={d:w.d,out:ln[i],via:w.via};from=i;}}
   if(from>=0)ln.length=from;for(let n=best.out;;n=this.F[n][best.via]){if(ln[ln.length-1]!==n)ln.push(n);if(n===best.via)break;}}
  this.tip={x:t.x,y:t.y,e:t.e};
  const last=ln[ln.length-1],e=E[t.e];if(e.a!==last&&e.b!==last)this.tip.e=E.findIndex(q=>(q.a===last||q.b===last)&&on(this.N,q,t));
  /* each corner the line passes plays the next note up */
  const now=this.turnsOf();if(now!==before&&this.rt.state==='play'){if(now>before){const f=[523,587,659,784,880,1047,1175][Math.min(6,now-1)];Sound.tone(f,0.09,'triangle',0.07);Sound.tone(f*2,0.07,'sine',0.03,null,0.03);}else Sound.tone(330,0.05,'triangle',0.04);}};
 const on=(N,e,t)=>{const a=N[e.a],b=N[e.b];return t.x>=Math.min(a.x,b.x)-0.5&&t.x<=Math.max(a.x,b.x)+0.5&&t.y>=Math.min(a.y,b.y)-0.5&&t.y<=Math.max(a.y,b.y)+0.5;};
 g.turnsOf=function(){return this.line.filter(n=>this.N[n].k!=null).length;};
 g.pts=function(){return this.line.map(n=>[this.N[n].x,this.N[n].y]).concat([[this.tip.x,this.tip.y]]);};
 /* the street under a finger: the nearest one within 30, and the one she is on wins at a corner. A finger on a house means its door */
 g.under=function(x,y){
  const N=this.N;let best=null,bs=1e9;
  this.E.forEach((e,i)=>{const a=N[e.a],b=N[e.b],q={x:Math.max(Math.min(a.x,b.x),Math.min(Math.max(a.x,b.x),x)),y:Math.max(Math.min(a.y,b.y),Math.min(Math.max(a.y,b.y),y)),e:i},d=Math.hypot(q.x-x,q.y-y);
   if(d>30||e.spur&&Math.abs(x-(N[e.a].x))<=HALF)return;const s=d+(i===this.tip.e?0:8)+0.1*Math.min(200,this.way(this.tip,q).d);if(s<bs){bs=s;best=q;}});
  for(const p of this.plots){if(!p.house)continue;const b=this.box(p);if(x<b.x||x>b.x+b.w||y<b.y+b.h*0.2||y>b.y+b.h-(p.side?0:12))continue;const t=this.doorAt(p.r,p.c);if(this.way(this.tip,t).d<=80)return t;}
  return best;};
 /* the door the line ends at, or null */
 g.reached=function(){const t=this.tip,N=this.N;for(const p of this.plots){if(!p.house)continue;const d=this.doorAt(p.r,p.c);if(p.side?Math.abs(t.y-d.y)<=16&&Math.abs(t.x-d.x)<=26:Math.abs(t.y-d.y)<1&&Math.abs(t.x-d.x)<=25)return p;}return null;};
 /* the way the words mean, as corners to lead through; and any door by the shortest way */
 g.wayTo=function(p,q){const pts=[],n=[];if(q&&q.kind!=='known'){n.push(this.corner[q.r][2]);if(q.kind==='two')n.push(this.corner[q.r][q.s==='left'?1:3]);}
  const keep=[this.line,this.tip];this.line=[0];this.tip=this.at0();const st=this.rt.state;this.rt.state='';for(const k of n)this.lead(this.atNode(k));this.lead(this.doorAt(p.r,p.c));this.rt.state=st;const out=this.pts();[this.line,this.tip]=keep;return pts.concat(out);};
 g.goodWay=function(){const q=this.q;return this.wayTo(q.plot,q.kind==='known'?q.way:q);};

 /* ================= her finger ================= */
 g.live=function(){const t=this.rt.turn;return this.st==='draw'&&!!t&&!t.done&&!this.rt.ending;};
 g.onDown=function(x,y){
  if(!this.live()||x<X0)return false;let cut=null;
  if(Math.hypot(x-this.tip.x,y-this.tip.y)>40){const ps=this.pts();let bd=22;for(let i=1;i<ps.length;i++){const [ax,ay]=ps[i-1],[bx,by]=ps[i],qx=Math.max(Math.min(ax,bx),Math.min(Math.max(ax,bx),x)),qy=Math.max(Math.min(ay,by),Math.min(Math.max(ay,by),y)),d=Math.hypot(qx-x,qy-y);if(d<bd){bd=d;cut={x:qx,y:qy};}}if(!cut)return false;}
  this.hold={x,y,x0:x,y0:y,far:false,cut};return true;};
 g.onMove=function(x,y){const h=this.hold;if(!h||!this.live())return;if(!h.far){if(Math.hypot(x-h.x0,y-h.y0)<6)return;h.far=true;if(h.cut)this.trim(h.cut);}
  const d=Math.hypot(x-h.x,y-h.y),n=Math.max(1,Math.ceil(d/6)),x0=h.x,y0=h.y;for(let i=1;i<=n;i++){const t=this.under(x0+(x-x0)*i/n,y0+(y-y0)*i/n);if(t&&(t.x!==this.tip.x||t.y!==this.tip.y))this.lead(t);}h.x=x;h.y=y;};
 /* back to a place on the line */
 g.trim=function(q){const N=this.N,e=this.E.findIndex((e,i)=>on(N,e,q)&&(i===this.tip.e||this.line.some((n,k)=>k<this.line.length-1&&(e.a===n&&e.b===this.line[k+1]||e.b===n&&e.a===this.line[k+1]))));if(e>=0)this.lead({x:q.x,y:q.y,e});};
 g.onUp=function(x,y,cancelled){const h=this.hold;this.hold=null;if(!h||cancelled||!this.live())return;
  if(!h.far){const t=this.rt.isAuto()?null:this.rt.targetAt(x,y);if(t)this.pick(t.id);else if(h.cut)this.trim(h.cut);return;}
  if(this.reached())this.send();}; /* between two doors: the line waits */
 g.onTap=function(x,y){if(x<X0){this.onHear();return true;}if(this.live())this.ping=0.8;return true;};
 /* taps and keys: every corner and every door in a straight line from where the line ends */
 g.targets=function(){
  if(!this.live()||this.hold)return [];const t=this.tip,out=[],e=this.E[t.e],Y=this.Y,row=Y.findIndex(y=>Math.abs(y-t.y)<1),col=VX.findIndex(x=>Math.abs(x-t.x)<1);
  if(col>=0)for(let k=2;k>=0;k--)if(Math.abs(Y[k]-t.y)>2&&(t.y<=Y[2]+1||col===1))out.push({id:'c'+k+col,x:VX[col]-25,y:Y[k]-25,w:50,h:50});
  if(row>=0)VX.forEach((x,i)=>{if(Math.abs(x-t.x)>2)out.push({id:'c'+row+i,x:x-25,y:Y[row]-25,w:50,h:50});});
  for(const p of this.plots){if(!p.house)continue;if(p.side?(col===(p.c?2:0)||e.spur)&&t.y<=Y[2]+1:row===p.r){const b=this.box(p);out.push(p.side?{id:'d'+p.r+p.c,x:p.c?586:X0,y:b.y-6,w:50,h:Math.max(50,b.h+6)}:{id:'d'+p.r+p.c,x:DOOR[p.c]-26,y:Y[p.r]-this.pitch+HALF*2,w:52,h:this.pitch-HALF});}}
  return out;};
 g.pick=function(id){if(!this.live())return;const a=+id[1],b=+id[2],key=this.rt.selId!=null;
  if(id[0]==='c'){this.lead(this.atNode(this.corner[a][b+1]));if(key){const ts=this.targets();this.rt.selId=ts.length?ts[0].id:null;}}
  else{this.lead(this.doorAt(a,b));this.rt.selId=null;this.send();}};

 /* ================= a turn ================= */
 /* talking: groups of recordings, each with the person who says them; a pause in the middle says the group again */
 g.speak=function(groups){const k=this.talking={groups,i:-1,t:0,end:true};this.said=null;this.nextGroup(k);};
 g.nextGroup=function(k){k.i++;const q=k.groups[k.i];if(!q){this.talking=null;return;}this.sayGroup(k);};
 g.sayGroup=function(k){const rt=this.rt,q=k.groups[k.i];k.t=0;k.end=false;k.redo=false;this.said=q;S.speak(rt,q.s,rt.turn&&rt.turn.slow||rt.dir.slow).then(()=>{if(this.talking!==k)return;if(rt.paused)k.redo=true;else k.end=true;});};
 g.talk=function(){const q=this.q;if(!q)return;const gs=[this.small.late?{who:'radio',s:[['kit',q.ask]]}:{who:'guest',s:[[this.small.voice,q.ask]]}];if(q.say)gs.push({who:'host',s:q.say.map(s=>['shum',s])});this.speak(gs);};
 g.onHear=function(){if(this.live())this.talk();};
 g.onHint=function(){const t=this.rt.turn;if(this.live()&&!t.hint){this.help=true;this.rt.hint(t);}};
 /* she lifted at a door: the tourist sets off */
 g.send=function(){const p=this.reached();if(!p||!this.live())return;this.lead(this.doorAt(p.r,p.c));this.door=p;this.st='walk';this.walk=this.path(0,false);this.big&&(this.big.to=236);Sound.place();
  const q=this.q;this.talking=null;this.said=null;
  if(q.kind==='known'&&p===q.plot&&this.same(this.goodWay()))this.speak([{who:'me',s:this.lines(q.way).map(s=>['nar',s])}]);else this.speak([]);};
 g.same=function(w){const a=clean(this.pts()),b=clean(w);return a.length===b.length&&a.every((p,i)=>Math.hypot(p[0]-b[i][0],p[1]-b[i][1])<3);};
 const clean=ps=>{const o=[];for(const p of ps){if(o.length&&Math.hypot(p[0]-o[o.length-1][0],p[1]-o[o.length-1][1])<1)continue;if(o.length>1){const a=o[o.length-2],b=o[o.length-1];if(Math.abs((b[0]-a[0])*(p[1]-b[1])-(b[1]-a[1])*(p[0]-b[0]))<0.5&&((b[0]-a[0])*(p[0]-b[0])+(b[1]-a[1])*(p[1]-b[1]))>0)o.pop();}o.push(p);}return o;};
 g.path=function(k,back){const ps=clean(this.pts());if(!this.door||!this.door.side)ps.push([this.tip.x,this.tip.y-9]);let len=0;for(let i=1;i<ps.length;i++)len+=Math.hypot(ps[i][0]-ps[i-1][0],ps[i][1]-ps[i-1][1]);return {ps,len,d:k*len,back};};
 g.along=function(w){let d=Math.max(0,Math.min(w.len,w.d));for(let i=1;i<w.ps.length;i++){const [ax,ay]=w.ps[i-1],[bx,by]=w.ps[i],l=Math.hypot(bx-ax,by-ay);if(d<=l||i===w.ps.length-1){const k=l?Math.min(1,d/l):0;return [ax+(bx-ax)*k,ay+(by-ay)*k];}d-=l;}return w.ps[0];};
 g.pace=function(){return (215+(this.pitch-69)*1.9)*Math.max(0.85,this.rt.speed())*(this.small&&this.small.late?0.86:1);};
 /* the tourist is at the door */
 g.arrive=function(){
  const rt=this.rt,t=rt.turn,q=this.q,p=this.door,s=this.small,ok=p===q.plot;
  if(ok){const b=this.box(p),clear=!t.missed&&!t.hint;
   if(q.kind!=='known'){p.faded=false;p.word=q.place;p.src=q.place.src;p.found=this.turns;p.q=q;if(clear&&!t.demo){rt.test(q.word.id,true);rt.test(q.s,true);rt.test('turn',true);if(q.s2)rt.test(q.s2,true);if(q.by)rt.test(q.by.word.id,true);if(q.kind==='near')rt.test('near',true);if(q.kind==='go'||q.kind==='past')rt.test('straight',true);if(q.kind==='past')rt.test(this.mark[q.r+1].word.id,true);}}
   p.pop=0.6;p.name=2.4;s.hop=0.3;rt.fxRight(b.x+b.w/2,Math.max(this.top+40,b.y+10));if(t.special)rt.fxHearts(b.x+b.w/2,b.y+8);rt.endTurn(t);
   this.st='found';this.stT=1.3;this.talking=null;if(s.late){p.name=0;this.kitAt();this.speak([{who:'small',by:this.kit,s:[['kit',pick(IN)]]}]);}else this.speak([{who:'small',s:[[s.voice,HERE]]}]);return;}
  /* the wrong door. The word that is marked is the one she got wrong: the corner's place, or the side */
  this.wrongs++;rt.fxWrong(s.x,Math.max(this.top+40,s.y-14));this.oops=1.6;
  if(!t.missed&&!t.demo){const w=this.slipOf(q);if(w.id!==t.word.id){rt.test(t.word.id,true);t.word=w;if(!rt.dir.met.some(m=>m.id===w.id))rt.dir.met.push(w);}rt.markMiss(t);}
  this.help=true;this.st='lost';this.stT=1.1;this.speak([{who:'small',s:[[s.voice,NOT_IT]]}]);};
 /* which word went wrong, from the way she drew */
 g.slipOf=function(q){
  if(q.kind==='known')return q.word;const D=(window.DATA&&DATA.WORDS)||{},side=s=>D[s]||{id:s,t:s},ps=clean(this.pts()),i=ps.findIndex(p=>Math.abs(p[0]-VX[1])>2);if(i<0)return q.word;
  const y=ps[i-1][1],s=ps[i][0]<VX[1]?'left':'right';if(Math.abs(y-this.Y[q.r])>2)return q.word;if(s!==q.s)return side(q.s);
  if(q.kind==='near')return q.by.word;if(q.kind==='two'){const o=this.door;return o.side?side(q.s2):q.by.word;}return q.word;};
 g.onTimeUp=function(turn){this.hold=null;this.fin.stop();this.st='late';this.stT=2.6;this.gold=0.001;this.line=[0];this.tip=this.at0();this.help=true;this.speak([{who:'small',s:[[this.small.voice,NEVER]]}]);this.rt.endTurn(turn);};

 /* ---------------- the minibus and the queue ---------------- */
 g.guest=function(){this.left--;if(this.film)return this.squad();const w=this.left===1?TOM:this.left<=0?ANNA:LOOKS[this.look++%LOOKS.length];return {who:w[0],voice:w[1],x:330,y:this.fl-6};};
 /* the film: a column gets off the minibus, the front one last, so they stand in order; Daniel is third in the last one. Tom and Anna once */
 g.squad=function(){const y=this.fl-6,at=k=>(this.asked||this.queue.length?330:415)-k*GAP,two=this.left===Math.min(4,Math.ceil(this.rt.plan().n/2)),o=two?{who:TOM[0],voice:TOM[1],men:[{who:ANNA[0]}]}:{who:'soldier',voice:'tom',men:RANK.slice(0,this.look++<2?3:4).map((w,i)=>({who:this.left<=0&&i===1?'him-soldier':w})),late:{who:OLD}},n=o.men.length;
  o.x=at(n);o.y=y;o.men.forEach((m,i)=>{m.x=at(n-1-i);m.y=y;m.al=1;});if(o.late)Object.assign(o.late,{x:at(n+3),y,al:1,d:0});return o;};
 g.want=function(){if(this.film)return this.rt.progress()<0.5?1:2;return Math.min(5,1+Math.round(this.rt.progress()*4.4));};
 g.bring=function(n,now){this.bus={x:now?300:X0-90,n:Math.max(1,n),st:now?'stop':'in',t:now?0.9:0};};
 g.busStep=function(dt){
  const b=this.bus,sp=Math.max(1,this.rt.speed());
  if(b){if(b.st==='in'){b.x+=Math.max(30,(304-b.x)*3.4)*dt*sp;if(b.x>=300){b.x=300;b.st='stop';b.t=0.9;Sound.brake();}}
   else if(b.st==='stop'){/* the last soldier is still running for his column: the door stays shut, so he has the road for himself */const o=this.film&&this.st==='walk'&&this.small&&this.small.late;if(!o||o.d>30)b.t-=dt*sp;if(b.t<0.5&&b.n>0){b.n--;b.t=0.8;if(this.left>0){const q=this.guest();if(!q.men)q.x=b.x+34;this.queue.push(q);}}if(b.t<=0)b.st='out';}
   else{b.v=Math.min(230,(b.v||20)+260*dt);b.x-=b.v*dt*sp;if(b.x<X0-90)this.bus=null;}}
  else if(this.left>0&&this.queue.length<this.want()&&this.st!=='page'&&!this.rt.ending)this.bring(Math.min(2,this.want()-this.queue.length));
  if(this.film){this.queue.forEach((q,i)=>{const x=546,y=this.fl-6-i*15,v=165*dt*sp,n=q.men.length;[q].concat(q.men).forEach((m,k)=>chase(m,x+k*GAP,m.x<x-40?this.fl-6:y,v));if(q.late)chase(q.late,x+n*GAP+22,q.late.x<x-40?this.fl-6:y,v);});return;}
  this.queue.forEach((q,i)=>{const to=450+i*23,d=to-q.x;q.x+=Math.sign(d)*Math.min(Math.abs(d),95*dt*sp);});};

 /* the column on the map. Everyone is somewhere on her line: the leader at colD, the others GAP behind each other; before the stop the
    line goes on to the right, where they wait in a row. The oldest one stands apart and looks round; when they are gone he runs */
 g.march=function(dt){
  const s=this.small,w=this.walk,st=this.st;for(const q of this.puffs)q.t-=dt;this.puffs=this.puffs.filter(q=>q.t>0);
  const k=this.kit;if(k){k.al=st==='found'||this.gone?Math.min(1,k.al+dt*6):k.al-dt*4;if(k.al<=0)this.kit=null;}
  if(!s||!s.men)return;const sp=Math.max(0.85,this.rt.speed()),n=s.men.length,on=!!w&&(st==='walk'||st==='back'||st==='found'||st==='lost'),b0=Math.floor(this.colD/12);
  this.colD=!on?0:st==='walk'||st==='back'?w.d:this.colD+this.pace()*dt;if(st==='walk'&&s.late){const b=Math.floor(this.colD/12);if(b!==b0&&b%2===0)Sound.tone(b%4?92:104,0.035,'square',0.022);}
  const at=d=>d>0&&on?this.along({ps:w.ps,len:w.len,d}):[VX[1]-d,this.stopY],v=(on?this.pace()*2.6:190*sp)*dt,end=(m,d)=>{if(st==='found'&&d>=w.len)m.al=Math.max(0,m.al-dt*8);else if(st==='late')m.al=Math.min(m.al,s.al);};
  s.men.forEach((m,i)=>{const d=st==='lost'?Math.min(this.colD-(i+1)*GAP,w.len-(i+1)*10):this.colD-(i+1)*GAP,q=at(d);if(m.hop>0)m.hop-=dt;/* two files up a street, so every helmet shows */const up=d>4&&on&&Math.abs(at(d-3)[0]-q[0])<0.5;chase(m,q[0]+(up?i%2?5:-5:0),q[1],v);end(m,d);});
  const o=s.late;if(!o)return;const rest=-(n*GAP+38);if(o.hop>0)o.hop-=dt;if(o.mark>0)o.mark-=dt;
  if(!on){o.d=rest;o.run=0;}else if(st==='back')o.d=Math.max(rest,Math.min(o.d,w.d-(n+1)*GAP));
  else if(!o.run){if(this.colD>52){o.run=1;o.hop=0.3;o.mark=0.75;Sound.tone(880,0.07,'square',0.03);}}
  else if(o.mark<0.5){const to=(st==='lost'?Math.min(this.colD,w.len):this.colD)-(n+1)*(st==='lost'?11:GAP),d0=o.d;o.d=Math.max(o.d,Math.min(to,o.d+this.pace()*1.7*dt));o.fast=o.d-d0>this.pace()*1.2*dt;
   if(o.fast&&Math.floor(o.d/22)!==Math.floor(d0/22))this.puffs.push({x:o.x,y:o.y,t:0.45});}
  const q=at(o.d);chase(o,q[0],q[1],st==='come'?v:v*1.2);end(o,o.d);};
 g.kitAt=function(){const p=this.door;if(p.side){this.kit={x:VX[p.c?2:0]+(p.c?-25:25),y:this.tip.y+12,al:0};return;}const ps=this.walk.ps,a=ps[ps.length-3]||ps[0],x=this.tip.x;let d=x>=a[0]?1:-1;if(x+d*24<X0+14||x+d*24>628)d=-d;this.kit={x:x+d*23,y:this.tip.y+3,al:0};};
 g.allIn=function(){const s=this.small;return !s||!s.late||s.late.al<=0||this.stT<-2;};
 /* everyone on the map, those further back first */
 g.column=function(c,t){
  const s=this.small,k=this.kit,out=[],st=this.st,go=this.walk&&(st==='walk'||st==='back'||st==='found'&&s&&s.al>0),fr=Math.floor(this.colD/12)%4,add=(m,who,face,beat,hop)=>{if(m.al>0)out.push({m,who,face,beat,hop:hop||0});};
  if(s&&s.men){const row=st==='draw'||st==='come'?'left':st==='late'?'down':undefined;add(s,s.who,st==='draw'&&!s.go?'up':st==='lost'||st==='late'?'down':undefined,go?fr:-1,L.hopY(s.hop||0));
   s.men.forEach(m=>add(m,m.who,m.x===m._wx&&m.y===m._wy?row:undefined,this.walk?fr:-1,L.hopY(m.hop||0)));
   const o=s.late;if(o)add(o,o.who,!this.walk&&o.x===o._wx?['down','right','down','left'][Math.floor(t/0.9)%4]:o.run&&o.mark>0.5?'left':undefined,this.walk?Math.floor(o.d/(o.fast?7:12))&3:-1,L.hopY(o.hop||0));}
  if(k)add(k,'kit','down',-1,this.talking?Math.abs(Math.sin(t*9))*2:0);
  for(const q of this.puffs){const e=1-q.t/0.45;c.globalAlpha=0.75*(1-e);c.fillStyle='#fffaf0';for(const [dx,dy,r0] of [[0,0,3],[4,-1,2.2],[-4,0,2]]){c.beginPath();c.arc(q.x+dx*(1+e),q.y+dy-e*5,r0*(1+e*0.8),0,7);c.fill();}c.globalAlpha=1;}
  out.sort((a,b)=>a.m.y-b.m.y);
  for(const {m,who,face,beat,hop} of out){const f=L.walkOf(m,face),mv=f.i%4||m._mv>0;m._mv=f.i%4?4:(m._mv||0)-1;if(beat>=0&&mv)f.i=(f.i>>2)*4+beat;c.globalAlpha=Math.min(1,m.al);const shake=st==='lost'&&m===s?Math.round(Math.sin(t*16)*1.5):0;L.person(c,m.x+shake,m.y+4,{sheet:who},hop+(beat>=0&&mv&&beat%2?1:0),false,true,f);c.globalAlpha=1;
   if(who==='him-soldier'&&!this.walk)L.heart(c,m.x-3.5,m.y-36-Math.abs(Math.sin(t*3))*3);
   if(m.mark>0){text(c,'!',m.x,m.y-37,20,'#fff6df','center');text(c,'!',m.x,m.y-37,17,'#d03038','center');}}};

 g.update=function(dt){
  const rt=this.rt,t=rt.turn,s=this.small,sp=Math.max(0.85,rt.speed());
  for(const p of this.plots){if(p.pop>0)p.pop-=dt;if(p.name>0)p.name-=dt;}if(this.ping>0)this.ping-=dt;if(this.oops>0)this.oops-=dt;if(this.phoneT>0)this.phoneT-=dt;
  const known=this.q&&this.q.kind==='known'&&this.st!=='over';this.swap=Math.max(0,Math.min(1,this.swap+(known?5:-5)*dt));
  const k=this.talking;if(k){k.t+=dt;if(k.redo&&!rt.paused)this.sayGroup(k);else if(k.end&&k.t>=(rt.opts.silent?0.35:0.1))this.nextGroup(k);}
  const b=this.big;if(b)b.x+=Math.sign(b.to-b.x)*Math.min(Math.abs(b.to-b.x),200*dt);
  if(s&&s.hop>0)s.hop-=dt;if(s&&s.go){const [x,y]=s.go[0],dx=x-s.x,dy=y-s.y,d=Math.hypot(dx,dy),m=Math.min(d,(s.late?190:110)*sp*dt);if(d<0.5){s.x=x;s.y=y;s.go.shift();if(!s.go.length)s.go=null;}else{s.x+=dx/d*m;s.y+=dy/d*m;}}
  this.busStep(dt);if(this.stT>0||this.film&&this.st==='found')this.stT-=dt;if(this.film)this.march(dt);
  if(this.st==='over'){if(this.stT<=0&&!this.talking){this.stT=99;rt.endRound();}return;}
  if(rt.ending)return;
  if(this.st==='page'){if(this.stT<=0.4&&this.old)this.old=null;if(this.stT<=0){this.st='wait';this.stT=0;}}
  else if(this.st==='wait'){if(this.stT<=0)this.ask();}
  else if(this.st==='come'){if(this.stT<=0&&!this.talking){this.gone=null;this.st='draw';this.talk();}}
  else if(this.st==='walk'){rt.talkT=Math.max(rt.talkT,0.06);const w=this.walk;w.d=Math.min(w.len,w.d+this.pace()*dt);[s.x,s.y]=this.along(w);if(w.d>=w.len&&!this.talking)this.arrive();}
  else if(this.st==='lost'){rt.talkT=Math.max(rt.talkT,0.06);if(this.stT<=0&&!this.talking){this.st='back';this.walk=this.path(1,true);}}
  else if(this.st==='back'){rt.talkT=Math.max(rt.talkT,0.06);const w=this.walk;w.d-=this.pace()*2.4*dt;[s.x,s.y]=this.along(w);if(w.d<=0){this.walk=null;this.line=[0];this.tip=this.at0();s.y=this.stopY;s._still=9;this.st='draw';this.big.to=170;this.act=0;this.said=this.q.say?{who:'host',s:this.q.say.map(x=>['shum',x])}:{who:s.late?'radio':'guest',s:[['',this.q.ask]]};}}
  else if(this.st==='found'){if(this.stT<0.8||s.late)s.al=Math.max(0,s.al-dt*(s.late?8:3));if(this.stT<=0&&this.allIn())this.done();}
  else if(this.st==='late'){this.gold=Math.min(1,this.gold+dt/1.1);if(this.stT<0.9&&s&&!s.go&&s.al>0){s.al=Math.max(0,s.al-dt*2);}if(this.stT<=0&&!this.talking)this.done();}
  this.auto(dt);this.fin.step(dt);
 };
 /* the next one steps up while this one is still saying thank you */
 g.done=function(){if(this.kit&&this.door)this.door.name=2.4;this.gone=this.talking&&(this.said&&this.said.by||this.small);this.small=null;this.big=null;this.q=null;this.walk=null;if(!this.gone)this.said=null;this.gold=0;this.line=[0];this.tip=this.at0();this.st='wait';this.stT=0.15;};
 /* the example and the checks: the same finger drawing the way */
 g.auto=function(dt){const rt=this.rt,f=this.fin,t=rt.turn;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.lockT>0||this.talking)return;
  const show=t.demo&&!rt.auto;this.act+=dt;if(this.act<(show?0.6:0.25))return;this.act=0;let to=null;
  if(rt.auto&&rt.err&&!t.demo&&!t.bot){t.bot=1;if(Math.random()<rt.err)to=pick(this.plots.filter(p=>p.house&&p!==this.q.plot));}
  const w=to?this.wayTo(to):this.goodWay(),ps=clean(w).map(p=>p.slice());ps[ps.length-1][2]=show?0.5:0.05;f.x=ps[0][0]+(show?60:0);f.y=ps[0][1]-(show?30:0);f.go(ps,null,show?210:620);};

 /* ================= drawing ================= */
 /* a picture made smaller, once: its pixels are first doubled (or more) without smoothing, so they stay square and clear */
 const cache={};
 function fit(src,w,h){const im=pic(src);if(!im)return null;const iw=im.naturalWidth,ih=im.naturalHeight,k=iw===48&&ih===48?1:Math.min(w/iw,h/ih),key=src+'|'+Math.round(iw*k*2);let q=cache[key];
  if(!q){const W=Math.round(iw*k),H=Math.round(ih*k),n=Math.max(1,Math.ceil(4*k)),a=document.createElement('canvas');a.width=iw*n;a.height=ih*n;const x=a.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(im,0,0,a.width,a.height);
   let cv=a;if(k!==1){cv=document.createElement('canvas');cv.width=W*4;cv.height=H*4;const y=cv.getContext('2d');y.imageSmoothingEnabled=true;y.imageSmoothingQuality='high';y.drawImage(a,0,0,cv.width,cv.height);}q=cache[key]={cv,w:W,h:H};}
  return q;}
 const put=(c,q,x,y,w,h)=>{c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(q.cv,x,y,w,h);c.imageSmoothingEnabled=false;};
 /* where a house stands: its middle over its door, its foot on the street */
 g.art=function(p){return p.src&&fit(p.src,p.side?40:58,Math.max(44,Math.min(this.high-1,74)));};
 g.box=function(p){const q=this.art(p)||{w:50,h:40},x=p.side?p.c?DOOR[5]+5:DOOR[0]-5:DOOR[p.c]+(p.c===2?-2:p.c===3?2:0);return {x:Math.round(x-q.w/2),y:this.Y[p.r]-HALF-q.h,w:q.w,h:q.h};};
 g.draw=function(c,t){
  const v=this.rt.vw;this.back(c);
  c.save();c.beginPath();c.rect(X0,this.top,640-X0+v.r+2,v.H);c.clip();this.houses(c);
  if(this.old&&this.st==='page'){/* the page turns: the old map folds away to the left */
   const k=Math.max(0,Math.min(1,(this.stT-0.4)/0.8)),e=k*k*(3-2*k),x=(X0+v.l)*v.S,w=this.old.width-x,W=(640-X0+v.r)*e;if(W>1){c.drawImage(this.old,x,0,w,this.old.height,X0,0,W,v.H);c.globalAlpha=0.22;R(c,X0+W-Math.min(W,14),0,Math.min(W,14),v.H,'#4a2a12');c.globalAlpha=1;R(c,X0+W,0,3,v.H,'#fff6df');R(c,X0+W+3,0,1.5,v.H,INK);c.globalAlpha=0.18;R(c,X0+W+4,0,12,v.H,'#1a0c05');c.globalAlpha=1;}}
  this.map0(c,t);c.restore();this.booth(c,t);this.fin.draw(c);
 };
 /* the booth's planks and the empty map: drawn once for this screen size */
 g.back=function(c){
  const v=this.rt.vw;if(!this.bg){const cv=this.bg=document.createElement('canvas');cv.width=Math.ceil(v.W*v.S);cv.height=Math.ceil(v.H*v.S);const b=cv.getContext('2d');b.setTransform(v.S,0,0,v.S,v.l*v.S,0);this.paint(b,v);}
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(this.bg,0,0);c.restore();};
 const GRASS='#cbdc9f',TUFT='#b9cd8a',ROAD='#fff4df',KERB='#c9a56a',DASH='#e8d5ad';
 g.paint=function(c,v){
  const l=Math.ceil(v.l)+1,r=Math.ceil(v.r)+2,H=Math.ceil(v.H)+1,fl=this.fl,top=this.top,X1=640+r;
  R(c,-l,0,640+l+r,H,'#6b3a1f');for(let x=-l-(l%40?40-l%40:0);x<X1;x+=40){R(c,x,0,1.5,H,'#52290f');R(c,x+1.5,0,1,H,'#7d4727');}
  R(c,-l,fl-27,X0+l,H,'#7f4a28');R(c,-l,fl-27,X0+l,1.5,'#b9763f');R(c,-l,fl-10,X0+l,1.5,'#b9763f');R(c,-l,fl-8.5,X0+l,H,'#5c3018');
  /* the map on the wall */
  c.globalAlpha=0.35;R(c,X0-6,top,6,H,'#1a0c05');c.globalAlpha=1;R(c,X0-2.5,top-3,X1,H,INK);R(c,X0-1,top-1.5,X1,H,'#fffaf0');R(c,X0,top,X1,H,GRASS);
  for(let y=top+9,j=0;y<H;y+=17,j++)for(let x=X0+8+(j%2)*22;x<X1;x+=44)R(c,x+((j*7+x)%5),y,5,1.5,TUFT);
  c.save();c.beginPath();c.rect(X0,top,X1,H);c.clip();
  const Y=this.Y,road=(x,y,w,h)=>R(c,x,y,w,h,ROAD),kerb=(x,y,w,h)=>R(c,x-1.5,y-1.5,w+3,h+3,KERB);
  const bars=[];Y.forEach(y=>bars.push([X0-3,y-HALF,X1-X0+3,HALF*2]));[0,2].forEach(i=>bars.push([VX[i]-HALF,Y[0]-HALF,HALF*2,Y[2]-Y[0]+HALF*2]));bars.push([VX[1]-HALF,Y[0]-HALF,HALF*2,H]);
  if(this.level===3)this.N.forEach(n=>{if(n.door){const s=n.door[1]?1:-1;bars.push([s>0?n.x-HALF:n.x-1,n.y-6.5,HALF+1,13]);}});
  bars.forEach(b=>kerb(...b));bars.forEach(b=>road(...b));
  const near=(x,y)=>Y.some(k=>Math.abs(y-k)<HALF+4)&&VX.some(k=>Math.abs(x-k)<HALF+4);
  Y.forEach(y=>{for(let x=X0+6;x<X1;x+=15)if(!near(x+4,y))R(c,x,y-0.7,8,1.4,DASH);});VX.forEach((x,i)=>{for(let y=Y[0]+20;y<(i===1?H:Y[2]);y+=15)if(!Y.some(k=>Math.abs(y+4-k)<HALF+5))R(c,x-0.7,y,1.4,8,DASH);});c.restore();
 };
 g.houses=function(c){const Y=this.Y;
  for(const p of this.plots){
   if(!p.house){const im=fit(p.tree?TREE:BUSH,p.tree?Math.min(46,this.high*0.86):28,p.tree?Math.min(56,this.high-2):24);if(im)put(c,im,DOOR[p.c]-im.w/2+(p.c===0?2:p.c===5?-2:0),Y[p.r]-HALF-im.h-1,im.w,im.h);continue;}
   const b=this.box(p),im=this.art(p);
   /* the mat in front of the door */
   if(p.side){const n=this.doorAt(p.r,p.c);R(c,n.x+(p.c?-3:-1),n.y-5,4,10,p.faded?'#dcc79b':'#d9973a');}else R(c,DOOR[p.c]-4,Y[p.r]-HALF+0.5,8,4,p.faded?'#e6d3a8':'#d9973a');
   if(!im)continue;const k=p.pop>0?1+Math.sin(Math.min(1,p.pop/0.6)*Math.PI*2.5)*0.16*(p.pop/0.6):1,w=b.w*(2-k),h=b.h*k;
   c.globalAlpha=p.faded?p.pop>0?0.42*(1-p.pop/0.5):0.42:1;if(!p.faded){c.globalAlpha=0.16;R(c,b.x+2,b.y+b.h-1.5,b.w-2,3,'#3a2a08');c.globalAlpha=1;}put(c,im,b.x+(b.w-w)/2,b.y+b.h-h,w,h);c.globalAlpha=1;}};
 g.map0=function(c,t){
  const rt=this.rt,q=this.q,tu=rt.turn;
  /* the bus and the people waiting stand under her line */
  this.stop0(c,t);
  if(q&&this.tip){
   const shown=this.st!=='come'&&this.st!=='late';
   if(this.gold>0)this.stroke(c,this.part(clean(this.goodWay()),this.gold),'#ffc93c');
   const help=this.help&&tu&&!tu.done&&this.st==='draw';if(help)this.glow(c,t,q);
   if(shown){const ps=this.st==='back'?this.part(this.walk.ps,this.walk.d/this.walk.len):clean(this.pts());if(ps.length>1&&this.st!=='found'||this.st==='found'&&this.stT>0.9)this.stroke(c,ps,'#e0443a',this.st==='draw');}
   if(help)this.namesOf(c,q);
   if(this.st==='draw'&&!this.gold){const at=this.reached(),x=this.tip.x,y=this.tip.y,r=20+(this.ping>0?Math.sin(this.ping*20)*4:this.hold?0:Math.sin(t*5)*1.6);
    c.strokeStyle=INK;c.lineWidth=5;c.beginPath();c.arc(x,y,r,0,7);c.stroke();c.strokeStyle=at?'#39c07a':GOLD;c.lineWidth=2.8;c.beginPath();c.arc(x,y,r,0,7);c.stroke();c.lineWidth=1;}}
  const s=this.small;if(this.film)this.column(c,t);else if(s&&s.al>0){c.globalAlpha=s.al;if(!s.go&&s._still==null)s._still=0;const shake=this.st==='lost'?Math.round(Math.sin(t*16)*1.5):0;L.person(c,s.x+shake,s.y+4,{sheet:s.who},L.hopY(s.hop||0),false,true,L.walkOf(s,this.st==='draw'&&!s.go?'up':this.st==='lost'||this.st==='found'?'down':undefined));c.globalAlpha=1;}
  for(const p of this.plots)if(p.name>0&&p.word)this.name(c,p,p.name<0.3?p.name/0.3:1);
  const sp=this.said&&this.said.by||this.gone||s;if(sp&&sp===this.kit&&this.said&&rt.state==='play'){ /* Kit talks from under the street, so the ones who are still coming stay in sight */
   const say=this.said.s[0][1],w=textW(c,say,14)+22,x=Math.max(X0+4,Math.min(636-w,sp.x-w/2)),y=Math.min(this.fl-26,sp.y+15);panel(c,x,y,w,23,'#ffffff');for(let i=0;i<6;i++){R(c,sp.x-6+i,y+0.5-i*1.2,12-2*i,1.4,INK);if(i<5)R(c,sp.x-4.6+i,y+1.6-i*1.2,9.2-2*i,1.4,'#fff');}text(c,say,x+11,y+11.5,14,INK);}
  else if(sp&&this.said&&this.said.who==='small'&&rt.state==='play'){const say=this.said.s[0][1],ls=say===NEVER?[say.slice(0,11),say.slice(12)]:[say],left=sp.x+14+Math.max(...ls.map(l=>textW(c,l,14)))+36>638;
   S.beside(c,rt,{x:sp.x+(left?-14:14),y:Math.max(this.top+4,Math.min(this.fl-17-ls.length*17,sp.y-36)),side:left?'right':undefined,lines:ls.map(l=>({s:l})),shown:true});}
 };
 g.nameAt=function(c,p){const b=this.box(p),w=textW(c,p.word.t,14)+14;return{p,w,x:Math.max(X0+w/2+3,Math.min(636-w/2,b.x+b.w/2))};};
 g.name=function(c,p,al,x){c.globalAlpha=al;plate(c,p.word.t,x||this.nameAt(c,p).x,this.Y[p.r]-7);c.globalAlpha=1;};
 /* after a mistake or a hint: the corner glows (under her line) and the places Mr Shum named show their names (over it) */
 g.glow=function(c,t,q){if(q.kind==='known'){const d=this.doorAt(q.plot.r,q.plot.c);S.ring(c,d.x,d.y,13,t);return;}
  S.ring(c,VX[1],this.Y[q.r],14,t);if(q.kind==='two')S.ring(c,VX[q.s==='left'?0:2],this.Y[q.r],14,t+0.4);
  if(this.wrongs>1){const b=this.box(q.plot),k=0.5+0.5*Math.sin(t*7);c.strokeStyle=GOLD;c.globalAlpha=0.5+0.5*k;c.lineWidth=3;c.strokeRect(b.x-3,b.y-1,b.w+6,b.h+3);c.lineWidth=1;c.globalAlpha=1;}};
 g.namesOf=function(c,q){const l=(q.kind==='known'?[q.plot]:[this.mark[q.r],q.by,q.kind==='past'?this.mark[q.r+1]:null]).filter(Boolean).map(p=>this.nameAt(c,p));
  if(l[1]&&l[0].p.r===l[1].p.r){const[m,n]=l[0].x<l[1].x?l:[l[1],l[0]],o=(m.w+n.w)/2+4-(n.x-m.x);if(o>0){m.x-=o/2;n.x+=o/2;}}/* two names side by side never touch */
  l.forEach(o=>this.name(c,o.p,1,o.x));};
 g.part=function(ps,k){let len=0;for(let i=1;i<ps.length;i++)len+=Math.hypot(ps[i][0]-ps[i-1][0],ps[i][1]-ps[i-1][1]);let d=len*k;const o=[ps[0]];for(let i=1;i<ps.length;i++){const l=Math.hypot(ps[i][0]-ps[i-1][0],ps[i][1]-ps[i-1][1]);if(d>=l){o.push(ps[i]);d-=l;}else{const q=l?d/l:0;o.push([ps[i-1][0]+(ps[i][0]-ps[i-1][0])*q,ps[i-1][1]+(ps[i][1]-ps[i-1][1])*q]);break;}}return o;};
 g.stroke=function(c,ps,col,arrow){if(ps.length<2)return;const go=()=>{c.beginPath();ps.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke();};c.lineJoin=c.lineCap='round';
  c.strokeStyle=INK;c.lineWidth=13;go();c.strokeStyle=col;c.lineWidth=9;go();c.strokeStyle='rgba(255,255,255,0.35)';c.lineWidth=2;c.save();c.translate(-1.5,-1.5);go();c.restore();
  if(arrow){const a=ps[ps.length-2],b=ps[ps.length-1],d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d>3){const an=Math.atan2(b[1]-a[1],b[0]-a[0]);c.save();c.translate(b[0],b[1]);c.rotate(an);const tri=(k,f)=>{c.fillStyle=f;c.beginPath();c.moveTo(9+k,0);c.lineTo(-5-k*0.6,-10-k);c.lineTo(-5-k*0.6,10+k);c.closePath();c.fill();};tri(3,INK);tri(0,col);c.restore();}}
  c.lineJoin=c.lineCap='butt';c.lineJoin='miter';c.lineWidth=1;};
 g.stop0=function(c,t){
  const b=this.bus,fl=this.fl;if(b){const im=fit(BUS,78,40);if(im){const y=fl-5-im.h+(b.st==='stop'?0:Math.round(Math.sin(t*22)*0.6)),x=b.x-im.w/2+40;S.blob(c,x+im.w/2,fl-5,im.w/2,0.25);if(b.st!=='out'){c.save();c.translate(x+im.w,y);c.scale(-1,1);put(c,im,0,0,im.w,im.h);c.restore();}else put(c,im,x,y,im.w,im.h);}}
  if(this.film){const X=b?b.x+30:X0,out=[];this.queue.forEach(q=>[q].concat(q.men,q.late||[]).forEach(m=>{const f=L.walkOf(m,m.x===m._wx?m===q.late&&Math.floor(t/1.3)%3===1?'right':'down':undefined);if(m.x>=X)out.push([m,f]);}));out.sort((a,b)=>a[0].y-b[0].y).forEach(([m,f])=>L.person(c,m.x,m.y+2,{sheet:m.who},0,false,true,f));return;}
  this.queue.forEach(q=>{L.person(c,q.x,q.y+2,{sheet:q.who},0,false,true,L.walkOf(q,Math.abs(450+this.queue.indexOf(q)*23-q.x)<1?'down':undefined));});};

 /* ---------------- the booth: who is talking, and what they said ---------------- */
 g.booth=function(c,t){
  const rt=this.rt,q=this.q,tu=rt.turn,fl=this.fl,z=128,said=this.said,on=rt.speaking>0||rt.talkT>0.1,k=this.swap,foot=fl-10,x0=12,y0=foot-z;
  /* a taller screen shows more wall: a clock hangs there */
  if(y0-this.top>210){const im=fit(S.card('clock'),48,48);if(im){c.globalAlpha=0.3;c.fillStyle='#1a0c05';c.beginPath();c.arc(104,this.top+41,23,0,7);c.fill();c.globalAlpha=1;put(c,im,78,this.top+14,im.w,im.h);}}
  const v=rt.vw;c.save();c.beginPath();c.rect(-v.l,0,X0-3+v.l,foot);c.clip();
  const one=(who,x,talk,mood)=>S.host(c,who,x+z/2-14,foot+2-(mood==='happy'?Math.round(Math.abs(Math.sin(t*6))*4):0),2,{talk,t});
  const mood=this.oops>0?'oops':this.st==='found'||this.st==='over'?'happy':'';
  if(k<1)one(SHUM,x0-k*150,on&&said&&said.who==='host',mood);if(k>0)one(HER,x0-(1-k)*150,on&&said&&said.who==='me',mood);
  const b=this.big;if(b&&b.x<232){const f=P.walkFrame(b,1);S.host(c,b.who,b.x,foot+2,2,{row:f.row,fr:f.fr});}
  c.restore();
  /* the crew's radio, in the hand of whoever is there; up at the ear while Kit talks */
  if(this.film&&(k<=0||k>=1)){const im=pic(RADIO),up=said&&said.who==='radio'&&this.talking;if(im){const x=up?78:76,y=foot-(up?94:62);c.drawImage(im,x,y,18,40);if(on&&up){c.strokeStyle='#ffd976';c.lineWidth=2;for(let i=0;i<2;i++){c.globalAlpha=0.4+0.6*Math.abs(Math.sin(t*8+i));c.beginPath();c.arc(x+10,y+12,13+i*6,-0.75,0.55);c.stroke();}c.globalAlpha=1;c.lineWidth=1;}}}
  if(this.phoneT>0){const im=fit(S.card('phone'),48,48),w=Math.sin(t*40)*(this.phoneT%0.8>0.35?2:0);if(im)put(c,im,86+w,foot-112,im.w,im.h);}
  /* how patient the tourist is: the face over their head */
  const p=S.left(rt);if(b&&b.x<174&&p!=null&&tu&&!tu.done&&!(this.phoneT>0))P.face(c,101+P.faceX(p,t),foot-112,p,20/13);
  /* the bubble */
  this.bub=null;if(rt.state!=='play'||!said||said.who==='small'||this.st==='late')return;
  const guest=said.who==='guest',radio=said.who==='radio',show=this.st==='over'||rt.written(tu)||this.help,words=said.s.map(x=>x[1]).join(' '),tail=guest?166:radio?90:62;
  /* Kit is on the radio: her face is in the bubble */
  const fc=radio?28:0,Z=15,ls=show?this.wrap(c,words,Z,170-fc):[],w=fc+(show?Math.ceil(Math.max(...ls.map(l=>l.w)))+22:58),h=show?ls.length*18+13:36,tip=y0-(radio?-14:1),bx=Math.round(Math.max(5,Math.min(X0-7-w,tail-w/2))),by=Math.max(this.top-2,tip-h-7);
  panel(c,bx,by,w,h,'#ffffff');const ty=by+h+7;for(let i=0;i<6;i++){R(c,tail-6+i,ty-8.5+i,12-2*i,1.2,INK);if(i<5)R(c,tail-4.6+i,ty-9+i,9.2-2*i,1.2,'#fff');}
  if(fc){const im=pic(C+'face-kit.png');if(im){const k=26/Math.max(im.naturalWidth,im.naturalHeight);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,bx+7,by+h/2-13,im.naturalWidth*k,im.naturalHeight*k);c.imageSmoothingEnabled=false;}}
  if(show){ls.forEach((l,j)=>{let x=bx+11+fc;for(const a of l.a){text(c,a.s,x,by+15+j*18,Z,a.f||INK);x+=a.w+l.sp;}});const ex=bx+w-24,ey=by-12;step(c,ex-1,ey-1,26,19,INK);step(c,ex,ey,24,17,'#e6f4ea');P.speaker(c,ex+6,ey+3,on,t);}
  else{c.save();c.translate(bx+(w+fc)/2-11,by+h/2-11);c.scale(2,2);P.speaker(c,0,0,on,t);c.restore();}
  rt.bubbles[show?'text':'listen']=(rt.bubbles[show?'text':'listen']|0)+1;
 };
 /* the words in lines, left and right in red, the places in green */
 g.wrap=function(c,s,Z,max){
  const names=(this.q&&this.q.names||[]).slice().sort((a,b)=>b.length-a.length),re=new RegExp('\\b(left|right'+names.map(n=>'|'+n).join('')+')\\b','g'),ws=[];let i=0,m;const add=(x,f)=>x.split(' ').forEach(w=>w&&ws.push({s:w,f}));
  /* a full stop or a comma stays with its word */
  while((m=re.exec(s))){add(s.slice(i,m.index));let e=m.index+m[0].length;while(/[.,?!]/.test(s[e]||''))e++;add(s.slice(m.index,e),/^(left|right)/.test(m[0])?HOT.side:HOT.place);i=e;}add(s.slice(i));
  const sp=textW(c,' ',Z),out=[];let l=null;for(const w of ws){w.w=textW(c,w.s,Z);if(!l||l.w+sp+w.w>max){l={a:[],w:-sp,sp};out.push(l);}l.a.push(w);l.w+=sp+w.w;}return out;};
 g.countPic=(c,x,y)=>P.tick(c,x+1,y+5,2.2,GOLD);

 /* every line they can say, for the voice builder (tools/minigame-lines.js): Mr Shum and her the same ones; the tourists ask */
 g.allLines=function(){
  const names=Object.keys(PLACE).map(id=>PLACE[id].t||id).concat(LATER),out=[],way=[GO];
  names.forEach(n=>{way.push(past(n),near(n));for(const s of['left','right'])way.push(then(s,n),first(s,n),only(s,n));ASK.forEach(a=>out.push(['tom',a(n)],['anna',a(n)]));out.push(['shum',n]);});
  way.forEach(s=>out.push(['shum',s],['nar',s]));['left','right'].forEach(s=>out.push(['shum',s]));[HERE,NOT_IT,NEVER].forEach(s=>out.push(['tom',s],['anna',s]));out.push(['shum',BYE]);
  /* the film: Kit on the radio, line 8, and the last word */
  SET.forEach(p=>CALL.forEach(a=>out.push(['kit',a(p.t)])));IN.forEach(s=>out.push(['kit',s]));for(const s of['left','right'])['shum','nar'].forEach(v=>out.push([v,line8(s,FOUNTAIN)]));out.push(['shum',BYE_FILM]);return out;};
 return g;
});
})();
