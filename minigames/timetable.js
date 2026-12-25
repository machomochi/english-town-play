/* EnglishTown mini-game: The Timetable (August, Stillwater Station, with Mr Tan; a paid job).
   Plan: plans/08-august/mini-games.md, 2. His board has been empty for forty years. He calls a train, she writes it: three slates
   from the luggage cart (the town, the time, the platform) go up on the board.
     - The board is a day from top to bottom, so WHERE a train goes is part of the question: "The first train goes to the Tea Hills."
       is the top line, "The last train" the bottom one, "The train after that" the line under the one whose lamp is lit.
     - From level 2 some times depend on her own board: "It leaves two hours after the first train."
     - The ladder rolls along its rail with the slate she holds. A finished line clatters over, the signal drops, he blows his whistle.
     - Wrong: a heart, once a train; the slate falls back and he says that one fact again.
   The end: all six lines clatter over, Chloe rides the ladder along the board, and far away in the mist a train whistle answers.
   Nobody can see a train. From day 29 there is one.
   Levels: 1 one fact at a time, written, the lines numbered; 2 all three facts at once, written in the first half; 3 only heard, the
   facts in any order, towns that sound alike, and "No, wait!".
   Pictures: sw-timetable-back, -cart and -kit (tools/draft/stillwater/timetable.py). Mr Tan and Chloe are the town's own people.
   Parts of this file: trains and lines, layout, questions, her finger, a turn, the end, drawing.
   Needs minigames.js, parts.js, stage.js and timekit.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage||!MiniGames.time)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,TM=MiniGames.time,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,INK}=P;

/* ---------------- the towns: two and two sound alike. the: said with "the". f: which lines he says it in ---------------- */
const V='tan',PLACES=[['Tea Hills',1],['Three Hills',1],['Old Bridge',1],['Gold Bridge',1],['Mist Point'],['Fish Point'],['Long Lake'],['North Lake'],['Green Farm'],['Queen Farm'],['Ship Town'],['Sheep Town']]
 .map((p,i)=>({t:p[0],the:p[1]?'the ':'',i,f:(i%2?['second','third']:['first','last']).concat((i>>1)%2?'before':'after')}));
const FORM={first:'The first train goes to ',second:'The second train goes to ',third:'The third train goes to ',last:'The last train goes to ',after:'The train after that goes to ',before:'The train before that goes to '};
const goes=(f,p)=>FORM[f]+p.the+p.t+'.';
/* the lines in the order he calls them: which line, and how he says it. The first is the example */
const SCRIPTS=[[[0,'first'],[1,'after'],[5,'last'],[4,'before'],[2,'third'],[3,'after']],[[0,'first'],[5,'last'],[4,'before'],[1,'second'],[2,'after'],[3,'after']],[[0,'first'],[2,'third'],[1,'before'],[5,'last'],[4,'before'],[3,'before']],[[0,'first'],[5,'last'],[4,'before'],[3,'before'],[1,'second'],[2,'after']],[[0,'first'],[1,'second'],[2,'after'],[5,'last'],[4,'before'],[3,'before']]];
/* when each line can leave: half past, o'clock, quarter past, quarter to */
const TIMES=[[[6,30],[6,0],[6,15],[6,45]],[[8,30],[8,0],[8,15],[8,45]],[[10,30],[11,0],[10,15],[10,45]],[[13,30],[14,0],[14,15],[14,45]],[[16,30],[16,0],[16,15],[16,45]],[[19,30],[20,0],[20,15],[19,45]]];
const leaves=(h,m)=>'It leaves at '+TM.say(h,m)+' in the '+TM.part(h)+'.';
const REL=[['after',60,'an hour'],['after',120,'two hours'],['after',30,'half an hour'],['before',60,'an hour'],['before',120,'two hours'],['before',30,'half an hour']].map(r=>({w:r[0],d:r[1],s:'It leaves '+r[2]+' '+r[0]+(r[0]==='after'?' the first train.':' the last train.')}));
const plat=n=>'Platform '+TM.num(n)+'.',WAIT='No, wait!';
const SAY={intro:"My board is empty. Let's write some trains!",name:'Not that town. Listen to the name.',row:'Right town, wrong line. Listen again.',time:'Not that time. Listen again.',part:'Morning or evening? Listen again.',plat:'Not that platform. Listen again.',full:'That line has a train. Find an empty one.',late:'Look, it goes like this.',end:'Listen! Did you hear that?',gone:"I can hear a train, but I can't see it.",come:'There it is! Our first train!'};
const GOOD=['Very good!',"That's the one.",'Lovely. Next train!','Look at my board!'];
const NTH=['1st','2nd','3rd','4th','5th','last'],ORDER=['name','time','plat'];
const A='assets/world/sw-timetable-',BACK=A+'back.png',CART=A+'cart.png',KIT=A+'kit.png';
const ease=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k);},clack=(d,v)=>{Sound.tone(620+Math.random()*180,0.035,'square',(v||1)*0.045,190,d||0);Sound.tone(2100,0.018,'square',(v||1)*0.02,900,d||0);};
const VPX=566,VPY=172; /* where all the lines of the painting run to */

MiniGames.titles.timetable='The Timetable';
MiniGames.register('timetable',function(){
 const g={rulebook:true,controls:'tap',outro:true,view:{minH:288},voice:V,capX:375,clock:[0,44,44,42],cfg:{warm:1,rush:3},minWords:5,maxWords:12,title:'THE TIMETABLE',
  card:{face:TM.who.tan.face,host:'Mr Tan',goal:'Listen, then write each train on the board.'}};
 g.wordOf=function(id){return (this.rt&&this.rt.words.find(w=>w.id===id))||Object.assign({},S.word(id)||{id,t:id==='oclock'?"o'clock":id},{draw:S.hearIcon});};
 g.makeWords=function(list,ctx,opts){
  const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1)),core=[null,['first','last','after','morning','evening','half'],['first','last','before','after','second','half','quarter','afternoon'],['first','second','third','last','before','after','quarter','half','morning']][lv],ok={};core.concat(['afternoon','evening','before','second','third']).forEach(i=>ok[i]=1);
  const ws=S.take(core,ctx,{only:w=>!!ok[w.id],n:core.length,month:8});core.forEach(id=>{if(!ws.some(w=>w.id===id))ws.push(this.wordOf(id));});
  this.cfg={warm:1,rush:Math.max(1,3-Math.min(2,ws.filter(w=>w.isNew).length))};return ws;};
 g.init=function(rt){
  this.rt=rt;this.fin=new S.Finger(this);S.preload([BACK,CART,KIT,TM.who.tan.face].concat(S.hostPics('sw-tan'),S.hostPics('sw-her')));
  this.rows=[0,1,2,3,4,5].map(()=>({v:{},done:false,flip:1,n:0}));this.used={};this.pool=shuffle(PLACES.slice(1)).sort((a,b)=>0);this.script=pick(rt.round===1&&this.level===1?SCRIPTS.slice(0,2):SCRIPTS).slice();
  this.tiles=[];this.q=null;this.lit=-1;this.hold=null;this.arm=null;this.reply=null;this.dust=[];this.lx=null;this.lv=0;this.beat=0;this.pace=1;this.blow=0;this.arm2=0;this.sig=0;this.act=0;this.rels=0;this.baked=null;this.glim=0;this.train=null;this.ride=null;this.shakeR=0;this.cart=0;
  const E=window.ET,s=E&&E.S&&E.S();this.day=rt.opts&&rt.opts.day||rt.ctx&&+rt.ctx.day||s&&(s.month>8?31:s.month===8&&s.day)||1;
  this.st='in';this.stT=0.7;this.introT=0;if(rt.round===1&&!(rt.gsave&&rt.gsave.n>5)){this.answer(SAY.intro,4.5);this.introT=0.5;}this.onView(rt.vw);};
 g.onView=function(v){
  const H=v.H-v.bot;this.H=H;this.cut=S.shift(this.rt,64);this.th=H<330?28:H<420?36:44;this.bl=Math.round(H-(this.th*2+17));
  const small=H<330;this.by=42+Math.round(v.top);this.hd=small?24:32;this.rh=Math.min(42,Math.floor((this.bl-7-this.by-this.hd)/6));this.y0=this.by+this.hd;this.bb=this.y0+this.rh*6+7;
  this.bx=132;this.bw=356;this.sx=58;const x=this.bx+8+36;this.cx={name:x,time:x+116,plat:x+254};this.cw={name:112,time:134,plat:46};
  if(this.fin)this.fin.stop();this.hold=null;this.arm=null;this.baked=null;if(this.lx==null)this.lx=this.park();
  this.tiles.forEach(o=>{const h=this.home(o);Object.assign(o,h);});};
 g.park=function(){return this.bx+this.bw-3;};
 g.slot=function(r,k){return {x:this.cx[k],y:this.y0+r*this.rh+1,w:this.cw[k],h:this.rh-2};};
 const GX={name:14,time:252,plat:536},GW={name:228,time:272,plat:96};
 g.home=function(o){const w=this.cw[o.k],one=o.n<3,c=one?0:o.i%2,r=one?o.i:o.i>>1;return {x:GX[o.k]+(one?(GW[o.k]-w)/2:c*(w+4)),y:this.bl+9+r*(this.th+4),w,h:this.th};};

 /* ================= the trains ================= */
 const label=(k,v)=>k==='name'?v.t:k==='time'?TM.short(v[0],v[1])+' '+(v[2]||TM.part(v[0])):String(v),same=(k,a,b)=>k==='name'?a.i===b.i:k==='time'?label(k,a)===label(k,b):a===b;
 g.left=function(){return this.rows.filter(r=>!r.done).length;};
 g.nextQ=function(phase,want){
  const lv=this.level,s=this.script.shift(),r=s[0],f=s[1],q={r,f,rel:null};
  /* the town: one he says in this line, not on the board yet */
  const free=PLACES.filter(p=>!this.used[p.i]&&p.f.indexOf(f)>=0),score=p=>Math.random()+(lv===3&&this.used[p.i^1]?-0.6:0);
  q.place=phase==='show'?PLACES[0]:(free.length?free:PLACES.filter(p=>p.f.indexOf(f)>=0)).map(p=>[score(p),p]).sort((a,b)=>b[0]-a[0])[0][1];
  /* the time: by itself, or counted from the first or the last train on her board */
  const base=r===1&&this.rows[0].done?this.rows[0].v.time:r===4&&this.rows[5].done?this.rows[5].v.time:null;
  if(lv>1&&base&&phase!=='show'&&phase!=='warm'&&(lv===3||!this.rels||Math.random()<0.5)){const o=REL.filter(x=>x.w===(r===1?'after':'before')&&x.d!==this.lastRel);q.rel=pick(o);this.lastRel=q.rel.d;this.rels++;const m=base[0]*60+base[1]+(r===1?1:-1)*q.rel.d;q.base=base;q.time=[Math.floor(m/60),m%60];}
  else{const T=TIMES[r],o=lv===1?[0,1]:lv===2?[0,1,2,3]:[0,2,2,3,3];q.time=phase==='show'?T[0]:want==='half'?T[0]:want==='quarter'&&lv>1?T[pick([2,3])]:T[pick(o)];}
  q.plat=1+Math.floor(Math.random()*(lv===1?2:4));if(phase==='show')q.plat=2;
  const part=TM.part(q.time[0]),m=q.time[1];q.words=[f];if(q.rel){q.words.push(q.rel.w);if(q.rel.d===30)q.words.push('half');}else{q.words.push(part);q.words.push(m===30?'half':m?'quarter':'oclock');}
  /* what he says, one part for each slate */
  const ps={name:[goes(f,q.place)],time:[q.rel?q.rel.s:leaves(q.time[0],m)],plat:[plat(q.plat)]};
  if(lv===3&&phase!=='show'&&phase!=='warm'&&Math.random()<0.42){let w;do w=1+Math.floor(Math.random()*4);while(w===q.plat);q.first=w;ps.plat=[plat(w),WAIT,plat(q.plat)];}
  const o=Math.random();q.order=lv===3&&phase!=='show'?(o<0.4?['plat','name','time']:o<0.6?['name','plat','time']:ORDER):ORDER;q.ps=ps;return q;};
 /* the slates on the cart: the right one and three near misses of each kind */
 g.deal=function(){
  const q=this.q,lv=this.level,mk=(k,right,near,n)=>{const o=[right];for(const x of near){if(o.length>=n)break;if(!o.some(y=>same(k,x,y)))o.push(x);}return shuffle(o).map((v,i,a)=>({k,v,i,n:a.length,ok:same(k,v,right)}));};
  const names=[PLACES[q.place.i^1]].concat(shuffle(PLACES.filter(p=>!this.used[p.i])));if(lv===1)names.splice(0,1);
  const h=q.time[0],m=q.time[1],at=(H,M,p)=>{const x=((H*60+M)%1440+1440)%1440;return [Math.floor(x/60),x%60].concat(p||TM.part(h));},other=TM.part(h)==='morning'?'evening':'morning',near=[at(h,m,other)];
  if(q.rel){const s=q.rel.w==='after'?1:-1,b=q.base;[60,120,30].filter(d=>d!==q.rel.d).forEach(d=>near.push(at(b[0],b[1]+s*d)));near.push(at(b[0],b[1]-s*q.rel.d));}
  else if(m===30)near.push(at(h+1,30),at(h-1,30),at(h,0));else if(m===15)near.push(at(h-1,45),at(h,45),at(h+1,15));else if(m===45)near.push(at(h+1,15),at(h,15),at(h+1,45));else near.push(at(h,30),at(h+1,0),at(h-1,0));
  this.tiles=mk('name',q.place,names,4).concat(mk('time',q.time,near,4),mk('plat',q.plat,(q.first?[q.first]:[]).concat(shuffle([1,2,3,4].slice(0,lv===1?2:4))),4));
  this.tiles.forEach((o,j)=>{Object.assign(o,this.home(o),{st:'tray',id:j,ax:0,ay:46+o.i*6,t:-j*0.03,bad:0,alt:0});});[0,0.07,0.14].forEach(d=>Sound.tone(300,0.05,'triangle',0.06,200,d));};
 g.ask=function(){
  const rt=this.rt,d=rt.dir;if(!d.q.length&&d.finale||!this.left()){if(d.q.length)d.q.length=0;d.finale=true;rt.nextTurn();this.finish();return;}
  /* a missed word comes back, but the board has only six lines */
  for(let i=d.q.length-1;i>=0&&d.q.length+(d.finale?0:1)>this.left();i--)if(d.q[i].phase!=='again')d.q.splice(i,1);if(d.q.length>this.left())d.q.length=this.left();
  const top=d.q[0],phase=top?top.phase:'finale';let want=top?top.word.id:null;if(!top){let n=0;for(const id in d.miss)if(d.miss[id]>n){n=d.miss[id];want=id;}}
  const q=this.nextQ(phase,want),main=want&&q.words.indexOf(want)>=0?want:q.words[0];
  if(top)top.word=this.wordOf(main);else{d.finale=true;d.q.push({word:this.wordOf(main),phase:'finale',pic:false,text:false,special:true});}
  const t=rt.nextTurn();if(!t)return;this.q=q;this.used[q.place.i]=1;this.put={};this.open=-1;this.wrongs=0;this.help=false;this.glow=false;this.showT=null;this.act=0;this.reply=null;this.arm=null;t.said=q.order.map(k=>q.ps[k].join(' ')).join(' ');
  if(q.rel)S.moreTime(t,1.2);this.deal();this.st='ask';this.tell();};
 g.wantK=function(){const q=this.q;return q?q.order.find(k=>!this.put[k]):null;};
 /* level 1: one fact, then the next; later all three at once */
 g.tell=function(first,slow,only){const q=this.q,rt=this.rt,k=only||(this.level===1?this.wantK():null),ps=k?q.ps[k]:[].concat(...q.order.map(k=>q.ps[k]));S.speak(rt,(first?[[V,first]]:[]).concat(ps.map(s=>[V,s])),slow||rt.turn&&rt.turn.slow&&this.level>1||rt.dir.slow);};
 g.answer=function(s,t){this.reply={s,t:t||1.8};};

 /* ================= her finger ================= */
 g.live=function(){const t=this.rt.turn;return this.st==='ask'&&!!t&&!t.done&&!this.rt.ending;};
 const lift=()=>S.holdY()+4;
 g.tileAt=function(x,y){let b=null,bd=1e9;for(const o of this.tiles)if(o.st==='tray'&&x>=o.x-3&&x<=o.x+o.w+3&&y>=o.y-4&&y<=o.y+o.h+6){const d=Math.abs(y-o.y-o.h/2);if(d<bd){bd=d;b=o;}}return b;};
 /* the line under the slate: once a train has a line, its other slates go there by themselves */
 g.rowAt=function(x,y){if(x<this.bx-34||x>this.bx+this.bw+44||y<this.y0-16||y>this.bl+2)return -1;if(this.open>=0)return this.open;return Math.max(0,Math.min(5,Math.floor((y-this.y0)/this.rh)));};
 g.onDown=function(x,y){
  if(!this.live())return false;const o=this.tileAt(x,y);
  if(this.arm&&!o){const r=this.rowAt(x,y);if(r>=0){const a=this.arm;this.arm=null;this.drop(a,r);this.hold={m:'no'};return true;}}
  if(!o)return false;this.arm=null;this.hold={m:'tile',o,x,y,x0:x,y0:y,go:0,r:-1};o.st='held';o.hx=o.x+o.w/2;o.hy=o.y+o.h/2;Sound.tone(700,0.05,'triangle',0.06,900);Sound.tone(2500,0.03,'sawtooth',0.01,1900);return true;};
 g.onMove=function(x,y){const h=this.hold;if(!h||h.m!=='tile'||!this.live())return;h.go+=Math.hypot(x-h.x,y-h.y);h.x=x;h.y=y;const r=y<this.bl+4?this.rowAt(x,y-lift()):-1;if(r!==h.r){h.r=r;if(r>=0)Sound.tone(520+(5-r)*46,0.035,'triangle',0.045);}};
 g.onUp=function(x,y,cancel){
  const h=this.hold;this.hold=null;if(!h||h.m!=='tile')return;const o=h.o;
  if(cancel||!this.live()){this.back(o);return;}
  if(h.go<14&&Math.hypot(x-h.x0,y-h.y0)<9){if(this.open>=0){this.drop(o,this.open);return;}o.st='tray';this.arm=o;return;} /* a tap: straight up, or it waits for a tap on a line */
  const r=y<this.bl+4?this.rowAt(x,y-lift()):-1;if(r<0){this.back(o);Sound.tone(420,0.08,'triangle',0.04,260);return;}this.drop(o,r);};
 g.back=function(o){o.ax=(o.hx||o.x+o.w/2)-(o.x+o.w/2);o.ay=(o.hy||o.y+o.h/2)-(o.y+o.h/2);o.st='tray';};
 g.drop=function(o,r){if(o.st!=='held'){o.hx=o.x+o.w/2;o.hy=o.y+o.h/2;}o.st='fly';o.t=0;o.r=r;o.fx=o.hx;o.fy=o.hy;this.act=0;};
 g.puff=function(x,y,n,w){for(let i=0;i<n;i++)this.dust.push({x:x+(Math.random()-0.5)*(w||60),y:y+(Math.random()-0.5)*8,vx:(Math.random()-0.5)*16,vy:-8+Math.random()*16,t:0.5+Math.random()*0.7,s:Math.random()<0.3?2:1});};

 /* a slate arrives at a line: right, or wrong and why */
 g.land=function(o){
  const rt=this.rt,q=this.q,t=rt.turn,s=this.slot(o.r,o.k),x=s.x+s.w/2,y=s.y+s.h/2;clack();
  if(!o.show){
   if(this.rows[o.r].done){this.fall(o);Sound.boing();rt.slip();this.answer(SAY.full,2.2);S.speak(rt,[[V,SAY.full]]);return;}
   const kind=!o.ok?(o.k==='time'&&o.v[0]%12===q.time[0]%12&&o.v[1]===q.time[1]?'part':o.k):o.r!==q.r?'row':null;
   if(kind){this.miss(o,kind,x,y);return;}}
  o.st='set';this.put[o.k]=o;this.open=o.r;this.puff(x,y+4,9,s.w*0.8);Sound.tone(2700,0.05,'sawtooth',0.014,1800);Sound.tone(2400,0.05,'sawtooth',0.012,1700,0.07);this.tiles.forEach(a=>{if(a.k===o.k&&a.st==='tray')a.st='rest';});
  if(ORDER.every(k=>this.put[k]))this.written();else if(!o.show&&!t.demo&&this.level===1||this.level===1&&t.demo)this.tell();};
 g.fall=function(o){o.st='tray';o.ax=o.fx-(o.x+o.w/2);o.ay=o.fy-(o.y+o.h/2);const s=this.slot(o.r,o.k);o.ax=s.x-o.x;o.ay=s.y-o.y;o.bad=1.2;};
 g.miss=function(o,kind,x,y){
  const rt=this.rt,q=this.q,t=rt.turn;this.wrongs++;rt.fxWrong(x,y);this.fall(o);this.shakeR=0.3;
  let id=kind==='row'?q.f:kind==='name'?'timetable':kind==='plat'?TM.num(q.plat):kind==='part'?TM.part(q.time[0]):q.rel?q.rel.w:q.time[1]===30?'half':q.time[1]?'quarter':'oclock';
  if(!t.missed&&!t.demo){if(id!==t.word.id){t.word=this.wordOf(id);if(!rt.dir.met.some(m=>m.id===id))rt.dir.met.push(t.word);}rt.markMiss(t);}
  if(t.clock)t.clock.t=Math.max(t.clock.t,t.clock.max*0.5);this.help=true;this.showT=kind==='row'||kind==='name'?'name':kind==='plat'?'plat':'time';if(this.wrongs>1)this.glow=true;
  this.answer(SAY[kind],2.3);if(!rt.failed)this.tell(SAY[kind],false,this.showT);};
 /* the whole line is there: it clatters over, the signal drops, the whistle blows */
 g.written=function(){
  const rt=this.rt,q=this.q,t=rt.turn,row=this.rows[q.r];row.v={name:q.place,time:q.time.slice(0,2),plat:q.plat};row.done=true;row.flip=0;row.n++;this.lit=q.r;this.tiles.forEach(o=>{if(o.st==='tray'||o.st==='rest'){o.st='off';o.t=-o.i*0.04;}});
  const y=this.y0+(q.r+0.5)*this.rh;for(let i=0;i<7;i++)clack(0.03+i*0.055,0.8);this.puff(this.bx+this.bw/2,y+6,20,290);
  if(!this.late){if(!t.missed&&!t.hint&&!t.demo)q.words.forEach(w=>{if(S.word(w))rt.test(w,true);});rt.fxRight(this.bx+this.bw/2,y);if(t.special)rt.fxHearts(this.bx+this.bw/2,y);rt.endTurn(t);const s=pick(GOOD.filter(x=>x!==this.lastG&&(x!==GOOD[2]||this.left()>0)));this.lastG=s;this.answer(s,1.5);S.speak(rt,[[V,s]]);}
  this.blow=0.7;[0,0.12].forEach(d=>{Sound.tone(2350,0.1,'square',0.022,null,0.5+d);Sound.tone(2480,0.1,'square',0.018,null,0.5+d);});this.sigTo=1;this.sigT=1.4;
  this.late=false;this.st='ok';this.stT=1.05/Math.max(0.8,rt.speed());};
 g.onTimeUp=function(turn){
  if(this.fin.busy())this.fin.p=null;this.fin.down=false;const h=this.hold;this.hold=null;this.arm=null;if(h&&h.m==='tile')this.back(h.o);const q=this.q,rt=this.rt;this.late=true;this.help=true;this.answer(SAY.late,1.8);rt.endTurn(turn);
  S.speak(rt,[[V,SAY.late]].concat(...q.order.filter(k=>!this.put[k]).map(k=>q.ps[k].map(s=>[V,s]))));this.st='late';this.todo=q.order.filter(k=>!this.put[k]);this.stT=1.1;};
 g.onHear=function(){if(this.live()){this.reply=null;this.tell();}};
 g.onHint=function(){const t=this.rt.turn;if(!this.live()||t.hint)return;this.rt.hint(t);this.help=true;this.glow=true;this.reply=null;
  /* two wrong slates of each kind go away */
  for(const k of ORDER){const w=this.tiles.filter(o=>o.k===k&&!o.ok&&o.st==='tray');w.slice(0,w.length-1).forEach(o=>{o.st='out';});}this.tell(null,true);};
 g.onTap=function(x,y){if(y<40)return true;if(x<this.bx-2&&y<this.bl)this.onHear();return true;};
 /* keys: arrows between the slates, E takes one; the first one asks for a line */
 g.targets=function(){
  if(!this.live()||this.hold)return [];if(this.arm)return this.rows.map((r,i)=>({r,i})).filter(o=>!o.r.done).map(o=>({id:'R'+o.i,x:this.bx+6,y:this.y0+o.i*this.rh-1,w:this.bw-12,h:Math.max(26,this.rh)}));
  return this.tiles.filter(o=>o.st==='tray').map(o=>({id:'T'+o.id,x:o.x,y:o.y,w:o.w,h:o.h}));};
 g.pick=function(id){if(!this.live())return;const n=+id.slice(1);if(id[0]==='R'){const a=this.arm;this.arm=null;if(a)this.drop(a,n);return;}const o=this.tiles[n];if(!o||o.st!=='tray')return;if(this.open>=0)this.drop(o,this.open);else{this.arm=o;this.rt.selId=null;Sound.tone(700,0.05,'triangle',0.06,900);}};

 /* ================= a turn ================= */
 g.update=function(dt){
  const rt=this.rt,sp=Math.max(0.85,rt.speed());this.pace+=(sp-this.pace)*Math.min(1,dt*0.8);this.beat+=dt*this.pace;
  if(this.stT>0)this.stT-=dt;if(this.blow>0)this.blow-=dt;if(this.shakeR>0)this.shakeR-=dt;if(this.reply){this.reply.t-=dt;if(this.reply.t<=0&&!(this.st==='in'&&rt.talkT>0))this.reply=null;}
  if(this.sigT>0&&(this.sigT-=dt)<=0)this.sigTo=0;this.sig+=((this.sigTo||0)-this.sig)*Math.min(1,dt*9);
  for(const p of this.dust){p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=46*dt;p.vx*=1-dt*2;}this.dust=this.dust.filter(p=>p.t>0);
  this.rows.forEach(r=>{if(r.flip<1)r.flip=Math.min(1,r.flip+dt/0.5);});
  /* the telegraph in the office ticks, quicker as the round goes on */
  const tk=Math.floor(this.beat*3);if(tk!==this.tk){this.tk=tk;if(!rt.ending&&!(rt.talkT>0)&&(this.st==='ask')&&[1,0,1,1,0,0,1,0][tk%8])Sound.tone(1750,0.02,'square',0.008);}
  /* the ladder rolls to the right of the column her slate belongs in, never over it, and is back at the edge before she reads */
  const h=this.hold,out=h&&h.m==='tile'&&h.y<this.bl+10,goal=this.ride?this.ride.x:out?Math.min(this.park(),this.cx[h.o.k]+this.cw[h.o.k]-3):this.park(),d=goal-this.lx,vmax=(this.ride?1e4:out?330:680)*this.pace;
  const mv=Math.max(-vmax*dt,Math.min(vmax*dt,d*Math.min(1,dt*(this.ride?30:out?6:10))));this.lx+=mv;this.roll=(this.roll||0)+Math.abs(mv);if(this.roll>13){this.roll=0;Sound.tone(150+Math.random()*30,0.03,'triangle',0.05,100);}
  for(const o of this.tiles){o.t+=dt;if(o.bad>0)o.bad-=dt;
   if(o.st==='tray'&&o.t>0){const m=Math.pow(0.0006,dt);o.ax*=m;o.ay*=m;}
   if(o.st==='held'&&h&&h.o===o){const m=1-Math.pow(0.000001,dt);let tx=h.x,ty=h.y-lift();if(h.r>=0){const s=this.slot(h.r,o.k);tx+=(s.x+s.w/2-tx)*0.35;ty+=(s.y+s.h/2-ty)*0.35;}o.hx+=(tx-o.hx)*m;o.hy+=(ty-o.hy)*m;}
   if(o.st==='fly'){const s=this.slot(o.r,o.k),q=Math.min(1,o.t/(o.show?0.45:0.16));o.hx=o.fx+(s.x+s.w/2-o.fx)*ease(q);o.hy=o.fy+(s.y+s.h/2-o.fy)*ease(q)-(o.show?Math.sin(q*3.14)*20:0);if(q>=1)this.land(o);}}
  if(this.st==='over'){this.end(dt);return;}if(rt.ending)return;
  if(this.st==='in'){if(this.introT>0&&(this.introT-=dt)<=0)S.speak(rt,[[V,SAY.intro]]);if(this.stT<=0&&!(this.introT>0)&&!(rt.talkT>0)){this.reply=null;this.st='gap';this.stT=0.1;}}
  else if(this.st==='gap'){if(this.stT<=0)this.ask();}
  else if(this.st==='late'){if(this.stT<=0&&this.todo.length&&!this.tiles.some(o=>o.st==='fly')){const k=this.todo.shift(),o=this.tiles.find(o=>o.k===k&&o.ok);if(o){o.st='tray';o.show=true;this.drop(o,this.q.r);this.stT=0.5;}}}
  else if(this.st==='ok'){if(this.stT<=0&&!(rt.talkT>0)){this.tiles=[];this.q=null;this.st='gap';this.stT=0.2/sp;}}
  this.auto(dt);this.fin.step(dt);};
 /* the example and the checks: the same moves she makes */
 g.auto=function(dt){
  const rt=this.rt,f=this.fin,t=rt.turn;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.talkT>0||rt.lockT>0||this.tiles.some(o=>o.st==='fly'))return;
  this.act+=dt;if(this.act<(t.demo?0.5:0.35))return;this.act=0;const q=this.q,k=this.wantK(),v=t.demo?260:520;if(!k)return;let o=this.tiles.find(o=>o.k===k&&o.ok&&o.st==='tray'),r=q.r;if(!o)return;
  if(rt.auto&&rt.err&&!t.demo&&!t.bot){t.bot=1;if(Math.random()<rt.err){const e=this.rows.map((x,i)=>i).filter(i=>!this.rows[i].done&&i!==q.r);if(this.open<0&&e.length&&Math.random()<0.4)r=pick(e);else o=pick(this.tiles.filter(a=>a.k===k&&!a.ok&&a.st==='tray'))||o;}}
  const s=this.slot(r,o.k),x=o.x+o.w/2,y=o.y+o.h*0.6,ty=Math.min(this.bl,s.y+s.h/2+lift()),tx=s.x+s.w/2;f.go([[x,y,0.16],[(x+tx)/2,(y+ty)/2-14,0],[tx,ty,t.demo?0.35:0.16]],null,v);};

 /* ================= the end: the board clatters over, and far away something answers ================= */
 g.finish=function(){this.st='over';this.q=null;this.tiles=[];this.hold=null;this.reply=null;this.ot=0;this.oi=0;this.on=0;this.lit=-1;this.ride={x:this.park(),look:false};};
 const far=(d,v)=>{[[392,0],[466,0],[587,0]].forEach(f=>{Sound.tone(f[0],0.32,'triangle',v,f[0]*1.02,d);Sound.tone(f[0]*1.02,1.15,'triangle',v,f[0]*0.985,d+0.42);});};
 g.end=function(dt){
  const rt=this.rt;this.ot+=dt;const t=this.ot,train=this.day>=29;
  while(this.oi<6&&t>0.25+this.oi*0.24){const r=this.rows[this.oi],y=this.y0+(this.oi+0.5)*this.rh;r.flip=0;r.n++;for(let i=0;i<8;i++)clack(i*0.05,0.8);this.puff(this.bx+this.bw/2,y,14,300);this.oi++;}
  const k=t<1.15?ease((t-0.1)/1.05):1-ease((t-1.15)/1.05);this.ride.x=this.park()+(this.bx-8-this.park())*k;this.ride.look=t>2.3;this.cart=ease((t-0.1)/1.5)*700;
  if(t>2.9&&this.on===0){this.on=1;far(0,0.022);far(2.1,0.009);this.sigTo=1;this.sigT=99;}
  if(t>3.3)this.glim=Math.min(1,this.glim+dt*0.8);
  if(t>4.3&&this.on===1){this.on=2;this.answer(SAY.end,2.4);S.speak(rt,[[V,SAY.end],[V,train?SAY.come:SAY.gone]]);}
  if(this.on===2&&!this.reply){this.on=3;this.answer(train?SAY.come:SAY.gone,9);if(train){far(0,0.045);rt.fxHearts(this.bx+this.bw/2,this.by+60);}}
  if(train&&t>4.4)this.train=Math.min(1,(this.train||0)+dt/3.4);
  if(this.on===3&&!(rt.talkT>0)&&t>7.4){this.on=4;rt.endRound();}};

 /* ================= drawing ================= */
 const CH={name:'#fffaf0',time:'#ffe9a8',plat:'#c9ecf6'};
 /* a slate in a wooden frame, with chalk on it; sy: how far it has turned over */
 g.slate=function(c,k,v,x,y,w,h,o){
  o=o||{};const sy=o.sy==null?1:Math.max(0.08,Math.abs(o.sy));c.save();c.translate(x+w/2,y+h/2);c.scale(o.k||1,sy*(o.k||1));const X=-w/2,Y=-h/2;
  if(o.up){c.globalAlpha=0.32;step(c,X+3,Y+o.up,w,h,'#1a0c05');c.globalAlpha=1;}else if(!o.flat){c.globalAlpha=0.3;step(c,X+1,Y+2.5,w,h,'#1a0c05');c.globalAlpha=1;}
  step(c,X,Y,w,h,o.hot?'#c9740c':INK);step(c,X+1,Y+1,w-2,h-2,o.bad?'#a8402e':o.hot?'#ffc93c':'#9a6236');R(c,X+2,Y+1,w-4,1,o.bad?'#e88a70':o.hot?'#fff0a0':'#e0a96c');R(c,X+2,Y+h-2.5,w-4,1.5,o.bad?'#6e2318':'#6b3f20');
  R(c,X+3,Y+3,w-6,h-6,o.bad?'#5a332e':'#2f3d3a');R(c,X+3,Y+3,w-6,1.5,'#1d2826');R(c,X+4,Y+h-5,w-8,1,'#43544f');
  const big=h>=36,f=CH[k];if(k==='time'){const s=label(k,v),i=s.indexOf(' '),a=s.slice(0,i),b=s.slice(i+1),za=big?18:16.5,wa=textW(c,a,za),wb=textW(c,b,14),x0=-(wa+5+wb)/2;text(c,a,x0,0.5,za,f);text(c,b,x0+wa+5,0.8,14,'#e8dcc0');}
  else text(c,label(k,v),0,0.5,k==='plat'?(big?20:18):(big?17:16),f,'center');
  c.restore();};
 g.bake=function(){
  const v=this.rt.vw,kt=pic(KIT),fonts=!document.fonts||!document.fonts.check||document.fonts.check('700 14px "Andika"'),key=(kt?1:0)+'|'+(fonts?1:0)+'|'+v.S;if(this.baked&&this.baked.key===key)return this.baked;
  const {bx,by,bw,y0,rh,bb,hd}=this,M=10,cv=document.createElement('canvas'),w=bw+M*2+60,h=this.bl+30-by+M*2;cv.width=Math.ceil(w*v.S);cv.height=Math.ceil(h*v.S);const c=cv.getContext('2d');c.imageSmoothingEnabled=false;c.setTransform(v.S,0,0,v.S,(M-bx)*v.S,(M-by)*v.S);
  const wood=(x,y,w,h)=>{R(c,x-1,y-1,w+2,h+2,INK);if(!kt){R(c,x,y,w,h,'#703f26');return;}if(w>=h)c.drawImage(kt,20,276,w,14,x,y,w,h);else{c.save();c.translate(x+w,y);c.rotate(Math.PI/2);c.drawImage(kt,10,276,h,14,0,0,h,w);c.restore();R(c,x,y,1,h,'#c98a55');R(c,x+w-1,y,1,h,'#351910');}};
  /* its legs, then the shadow it throws */
  for(const x of[bx+26,bx+bw-38])wood(x,bb-4,12,this.bl+34-bb);
  c.globalAlpha=0.28;R(c,bx+5,by+12,bw,bb-by-8,'#1a0c05');c.globalAlpha=1;
  const ix=bx+7,iw=bw-14;wood(bx,by+8,7,bb-by-8);wood(bx+bw-7,by+8,7,bb-by-8);
  R(c,ix,y0-14,iw,bb-y0+8,'#283b36');if(kt){const sh=bb-7-(y0-14);c.drawImage(kt,6,0,iw,Math.min(270,sh),ix,y0-14,iw,sh);}
  R(c,ix,y0-14,iw,2,'#16211e');R(c,ix,y0-14,1.5,bb-y0+6,'#16211e');wood(bx,bb-7,bw,7);
  /* the roof and the brass rail the ladder hangs from */
  const rf=hd>28?13:8,ry=by+rf-1;R(c,bx-3,ry,bw+66,4,INK);R(c,bx-3,ry+0.8,bw+65,2.4,'#d0962f');R(c,bx-3,ry+0.8,bw+65,0.9,'#fbdf80');R(c,bx+bw+61,ry-2,4,8,INK);R(c,bx+bw+62,ry-1,2,6,'#fbdf80');this.ry=ry;
  if(kt)c.drawImage(kt,0,294,bw+14,rf,bx-7,by-2,bw+14,rf);R(c,bx-8,by-3,bw+16,1.2,INK);R(c,bx-8,by-2+rf-1,bw+16,1.2,INK);R(c,bx-8,by-3,1.2,rf+1,INK);R(c,bx+bw+7,by-3,1.2,rf+1,INK);
  R(c,bx-3,ry+0.8,bw+6,2.4,'#d0962f');R(c,bx-3,ry+0.8,bw+6,0.9,'#fbdf80');R(c,bx-3,ry+3.2,bw+6,1,INK);
  /* the names of the columns, painted on the slate */
  const hy=y0-6.5;for(const[k,s]of[['name','To'],['time','Time'],['plat','Platform']]){const X=this.cx[k]+this.cw[k]/2-(k==='plat'?4:0);text(c,s,X,hy,14,'#f6e2ae','center');}
  /* six lines, each with three places for a slate */
  for(let r=0;r<6;r++){const y=y0+r*rh;R(c,ix+4,y+rh-0.8,iw-8,0.8,'rgba(230,240,232,.28)');
   for(const k of ORDER){const s=this.slot(r,k);R(c,s.x+1,s.y+1.5,s.w-2,s.h-3,'rgba(8,16,14,.42)');R(c,s.x+1,s.y+1.5,s.w-2,1.2,'rgba(0,0,0,.45)');c.fillStyle='rgba(236,244,238,.42)';for(let x=s.x+4;x<s.x+s.w-6;x+=8){c.fillRect(x,s.y+3.5,4,0.9);c.fillRect(x,s.y+s.h-4.5,4,0.9);}for(let yy=s.y+5;yy<s.y+s.h-7;yy+=7){c.fillRect(s.x+3.4,yy,0.9,4);c.fillRect(s.x+s.w-4.4,yy,0.9,4);}}}
  return this.baked={key,cv,M,w,h};};
 /* the number of a line, or its lamp: it burns on the train she wrote last ("the train after that") */
 g.lamp=function(c,r,t){
  const x=this.bx+9,y=this.y0+r*this.rh+this.rh/2,on=this.lit===r,num=this.level===1||this.help&&this.glow,hot=this.glow&&this.q&&this.q.r===r&&this.st==='ask';
  if(on||hot){c.globalAlpha=0.25+0.12*Math.sin(t*5);TM.disc(c,x+15,y,17,'#ffe07a');c.globalAlpha=1;}
  if(num){const w=32,h=Math.min(20,this.rh-4);step(c,x-1,y-h/2,w,h,INK);step(c,x,y-h/2+1,w-2,h-2,on||hot?'#ffd75e':'#c99130');R(c,x+2,y-h/2+1,w-6,1,'#fff0b4');text(c,NTH[r],x+w/2-1,y+0.5,14,INK,'center');}
  else{TM.disc(c,x+15,y,8,INK);TM.disc(c,x+15,y,7,'#a8691d');TM.disc(c,x+15,y,5,on?'#fff3b0':'#3a4a44');if(on)TM.disc(c,x+14,y-1,2.4,'#ffffff');else R(c,x+12,y-3,2,2,'#6d817a');}};
 g.row=function(c,r,t){
  const w=this.rows[r];if(!w.done)return;const f=w.flip;ORDER.forEach((k,j)=>{const s=this.slot(r,k);let v=w.v[k],sy=1;if(f<1){const q=Math.max(0,Math.min(1,f*1.35-j*0.12)),n=5,p=q*n;if(q<1){sy=Math.cos(p*3.1416);const i=Math.floor(p+0.5);if(i<n&&i>0)v=k==='name'?PLACES[(r*5+i*3+w.n)%12]:k==='time'?TIMES[(r+i)%6][(i+w.n)%4]:1+(i+r)%4;}}this.slate(c,k,v,s.x,s.y,s.w,s.h,{sy,flat:true});});};
 g.ladder=function(c){
  const im=pic(KIT),x=Math.round(this.lx),y=Math.round(this.ry-6),e=this.bl+33;if(!im)return;c.globalAlpha=0.2;c.fillStyle='#1a0c05';c.fillRect(x+11,y+20,8,e-y-20);c.fillRect(x+50,y+20,8,e-y-20);c.globalAlpha=1;
  let h=Math.min(250,e-y);c.drawImage(im,380,0,60,h,x,y,60,h);for(let yy=y+h;yy<e;yy+=28)c.drawImage(im,380,220,60,Math.min(28,e-yy),x,yy,60,Math.min(28,e-yy));
  for(const X of[x+11,x+50]){TM.disc(c,X,this.ry+1.5,5,INK);TM.disc(c,X,this.ry+1.5,4,'#d0962f');const a=this.lx/5;R(c,X+Math.cos(a)*2.4-0.7,this.ry+1.5+Math.sin(a)*2.4-0.7,1.4,1.4,'#fff7cf');R(c,X-Math.cos(a)*2.4-0.7,this.ry+1.5-Math.sin(a)*2.4-0.7,1.4,1.4,'#7c4714');}};
 /* the whistle on its string: it swings with the round, and goes to his mouth */
 g.whistle=function(c){
  const x=this.sx,y=this.bl+44-126,b=this.blow>0?ease(Math.min(1,(0.7-this.blow)/0.15,this.blow/0.15)):0,sw=Math.sin(this.beat*3.4)*7,nx=x+2,ny=y+48,wx=nx+sw*(1-b)-b*2,wy=ny+26*(1-b)-b*7;
  for(const s of[-7,7])for(let i=0;i<=16;i++){const q=i/16;R(c,Math.round(nx+s*(1-q)+(wx-nx)*q),Math.round(ny-4+(wy-ny+4)*q+Math.sin(q*3.14)*2),1,1,'#f6e2ae');}
  const X=Math.round(wx),Y=Math.round(wy);step(c,X-5,Y-1,12,8,INK);R(c,X-4,Y,10,2,'#f4f0ea');R(c,X-3,Y+2,6,4,'#b9b4bb');R(c,X-3,Y+2,2,2,'#ffffff');R(c,X+3,Y+2,3,1,'#6d6468');
  if(b>0.6)for(let i=0;i<3;i++)R(c,X+10+i*5,Y-3-i*3+Math.round(Math.sin(this.beat*20+i)*1),3,1.5,'#fffaf0');};
 g.signal=function(c){
  const x=623,y=122-this.cut,a=this.sig*0.75;c.save();c.translate(x,y);c.rotate(-a);R(c,-31,-4,33,9,INK);R(c,-30,-3,31,7,'#f2c14a');R(c,-30,-3,31,2,'#fae488');R(c,-25,-3,4,7,'#3a3231');c.restore();TM.disc(c,x,y,4,INK);TM.disc(c,x,y,3,this.sig>0.5?'#8fe0a8':'#f8d678');};
 /* the train, from day 29: a light in the mist, then the engine */
 g.engine=function(c,t){
  const y=VPY-this.cut,x=VPX+3,G=this.glim;if(!G)return;const k=this.train;
  /* before day 29: only its steam, going up behind the mist */
  if(!k){for(let j=0;j<7;j++){const q=(t*0.22+j/7)%1;c.globalAlpha=G*Math.min(1,q*5)*(1-q)*0.8;TM.disc(c,x+2+Math.sin(j*2.4)*3+q*5,y-8-q*38,3+q*8,'#fffaf0');}c.globalAlpha=1;return;}
  const im=pic(KIT),e=1-(1-k)*(1-k),z=46*Math.pow(6.3/46,e),cx=VPX+0.62*300/z,yy=y+2.45*300/z,i=z>21?0:z>11.5?1:2,b=[[440,376,15,18],[460,376,30,36],[440,300,60,72]][i],n=k<1?Math.floor(t*8)%2:0;if(!im)return;
  for(let j=0;j<6;j++){const q=(t*0.6+j/6)%1;c.globalAlpha=(1-q)*0.5;TM.disc(c,cx+(j%2?3:-3)*q,yy-b[3]-q*42,3+q*b[2]*0.22,'#fffaf0');}c.globalAlpha=1;
  c.globalAlpha=0.3;TM.disc(c,cx,yy-b[3]*0.55,b[2]*0.7,'#fff0b0');c.globalAlpha=Math.min(1,k*5);c.drawImage(im,b[0],b[1],b[2],b[3],Math.round(cx-b[2]/2),Math.round(yy-b[3])+(i?n:0),b[2],b[3]);c.globalAlpha=1;};
 g.tray=function(c){
  const im=pic(CART),v=this.rt.vw,l=-v.l,W=Math.ceil(v.W)+1,y=this.bl;if(this.cart>690+v.r+v.l)return;c.save();c.translate(Math.round(this.cart*(1+(v.l+v.r)/640)),0);if(im)for(const[x,f]of[[0,0],[-640,1],[640,1]]){if(x<0&&l>=0||x>0&&W+l<=640)continue;c.save();c.translate(x+(f?640:0),y);if(f)c.scale(-1,1);c.drawImage(im,0,0);c.restore();}else{R(c,l,y,W,200,'#8a5128');R(c,l,y,W,2,INK);}
  c.globalAlpha=0.22;R(c,this.bx-4,y+3,this.bw+30,3,'#1a0c05');c.globalAlpha=1;
  for(const k of ORDER){const x=GX[k]-5,w=GW[k]+8,h=this.th*2+13;R(c,x,y+5,w,h,INK);R(c,x+1,y+6,w-2,h-2,'#6a4026');for(let i=0;i<3;i++){const yy=y+6+Math.round((h-2)*(i+1)/4);R(c,x+1,yy,w-2,1,'#4c2c19');R(c,x+1,yy+1,w-2,1,'#7d4e30');}R(c,x+1,y+6,w-2,4,'#3d2215');R(c,x+1,y+6,3,h-2,'#4c2c19');R(c,x,y+5+h,w,1,'#e0a96c');R(c,x+w,y+5,1,h+1,'#c08757');}
  if(this.cart){R(c,l,y,3,200,INK);R(c,l+3,y+1,3,200,'#d6a36f');}c.restore();};
 /* the light over the painting, and the mist lying on the rails: pale, still, with stepped edges */
 const FOG=[[-15,16,34,0.35],[-12,8,60,0.5],[-9,-6,96,0.6],[-6,-18,150,0.72],[-3,-22,170,0.8],[0,-24,180,0.8],[3,-20,150,0.72],[6,-8,96,0.55],[9,4,60,0.4],[12,14,30,0.25]];
 const light=cut=>c=>{TM.gold(c);const y=VPY-cut;for(const[d,a,w,al]of FOG){c.globalAlpha=al;c.fillStyle='#fff3d8';const x=VPX-22+(a+24)*0.5;c.fillRect(Math.max(VPX-20,x),y+d,w*0.5+(d%2?6:0),3);}
  c.globalAlpha=0.3;c.fillRect(VPX+30,y-20,34,3);c.fillRect(VPX+22,y-17,40,2);c.globalAlpha=1;R(c,621,y-26,5,46,'#f0cf98');R(c,620,y-26,1,46,INK);R(c,626,y-26,1,46,INK);};
 g.draw=function(c,t){
  const rt=this.rt;S.back(this,c,BACK,{y:64,fill:'#d9c4a4',over:light(this.cut),key:this.cut});this.engine(c,t);this.signal(c);
  const b=this.bake(),sh=this.shakeR>0?Math.round(Math.sin(this.shakeR*60)*2):0,h=this.hold,q=this.q;c.save();c.translate(sh,0);c.drawImage(b.cv,this.bx-b.M,this.by-b.M,b.w,b.h);
  for(let r=0;r<6;r++)this.lamp(c,r,t);
  /* where the slate will go */
  const mark=(r,k,a)=>{const s=this.slot(r,k);c.globalAlpha=a;R(c,s.x,s.y,s.w,s.h,'#ffe07a');c.globalAlpha=1;R(c,s.x,s.y,s.w,1.5,'#fff3b8');R(c,s.x,s.y+s.h-1.5,s.w,1.5,'#fff3b8');R(c,s.x,s.y,1.5,s.h,'#fff3b8');R(c,s.x+s.w-1.5,s.y,1.5,s.h,'#fff3b8');};
  if(this.live()){const pu=0.16+0.1*Math.sin(t*6);if(this.glow)ORDER.forEach(k=>{if(!this.put[k])mark(q.r,k,pu);});else if(this.open>=0)ORDER.forEach(k=>{if(!this.put[k]&&!(h&&h.o))mark(this.open,k,pu*0.6);});
   if(h&&h.m==='tile'){if(h.r>=0&&!this.rows[h.r].done)mark(h.r,h.o.k,0.42);}else if(this.arm)this.rows.forEach((r,i)=>{if(!r.done)mark(i,this.arm.k,pu);});}
  for(let r=0;r<6;r++)this.row(c,r,t);
  for(const o of this.tiles)if(o.st==='set'&&!(this.rows[o.r].done)){const s=this.slot(o.r,o.k);this.slate(c,o.k,o.v,s.x,s.y,s.w,s.h,{flat:true});}
  c.restore();this.ladder(c);
  if(this.ride)S.host(c,'sw-her',this.lx+31,this.bl+3,2,{row:this.ride.look?2:3});
  for(const p of this.dust){c.globalAlpha=Math.min(1,p.t*1.6)*0.85;R(c,Math.round(p.x),Math.round(p.y),p.s,p.s,'#fffaf0');}c.globalAlpha=1;
  S.blob(c,this.sx,this.bl+43,26);S.host(c,'sw-tan',this.sx,this.bl+44,2,{talk:rt.speaking>0||rt.talkT>0.1,t});this.whistle(c);this.tray(c);
  const sel=this.arm;for(const o of this.tiles)if(o.st==='rest'||o.st==='off'){const q=o.st==='off'?Math.max(0,o.t)/0.3:0;if(q<1){c.globalAlpha=0.5;this.slate(c,o.k,o.v,o.x,o.y+q*q*90,o.w,o.h,{flat:true});c.globalAlpha=1;}}
  for(const o of this.tiles)if(o.st==='tray'&&o.t>0){const hint=this.glow&&o.ok&&this.st==='ask';this.slate(c,o.k,o.v,o.x+o.ax,o.y+o.ay-(sel===o?4:0),o.w,o.h,{bad:o.bad>0,hot:sel===o||hint&&Math.sin(t*6)>0,up:sel===o?7:0});}
  for(const o of this.tiles)if(o.st==='held'||o.st==='fly')this.slate(c,o.k,o.v,o.hx-o.w/2,o.hy-o.h/2,o.w,o.h,{up:o.st==='held'?9:5,hot:o.st==='held'});
  this.speech(c,t);this.fin.draw(c);};
 /* what Mr Tan says, over his head: a reaction, or the fact she needs next */
 g.speech=function(c,t){
  const rt=this.rt,tu=rt.turn,q=this.q,rp=this.reply;if(rt.state!=='play'||!rp&&!(q&&tu&&this.st==='ask'))return;
  const k=!rp&&(this.showT&&!this.put[this.showT]?this.showT:this.wantK());if(!rp&&!k)return;const show=!!rp||this.help||rt.written(tu),Z=15,max=106,sp=textW(c,' ',Z),ls=[];
  if(show){let ln=null;(rp?rp.s:q.ps[k].join(' ')).split(' ').forEach(s=>{const w=textW(c,s,Z);if(!ln||ln.w+sp+w>max){ln={a:[],w:-sp};ls.push(ln);}ln.a.push(s);ln.w+=sp+w;});}
  const p=!rp?S.left(rt):null,w=show?Math.max(60,...ls.map(l=>l.w+20)):70,h=(show?ls.length*17+10:36)+(p!=null?8:0),x=Math.round(Math.max(5,Math.min(129-w,this.sx-w/2))),y=Math.round(Math.max(41+rt.vw.top,this.bl-84-7-h)),tx=this.sx+2;
  panel(c,x,y,w,h,'#ffffff');for(let i=0;i<6;i++){R(c,tx-6+i,y+h-1.5+i,12-2*i,1.2,INK);if(i<5)R(c,tx-4.6+i,y+h-2+i,9.2-2*i,1.2,'#fff');}
  if(show)ls.forEach((l,j)=>text(c,l.a.join(' '),x+10,y+13+j*17,Z,rp?INK:'#1f5f4a'));else{c.save();c.translate(x+w/2-11,y+8);c.scale(2,2);P.speaker(c,0,0,rt.speaking>0,t);c.restore();}
  if(p!=null){const X=x+8,Y=y+h-14,ww=w-16;step(c,X,Y,ww,7,INK);R(c,X+1.5,Y+1.5,ww-3,4,'#eadfc8');R(c,X+1.5,Y+1.5,(ww-3)*p,4,p>0.5?'#46b07f':p>0.25?'#f2b632':'#d2483c');}
  rt.bubbles[show?'text':'listen']=(rt.bubbles[show?'text':'listen']|0)+1;};
 /* what the count in the top bar counts: trains */
 g.countPic=(c,x,y)=>{step(c,x,y+2,18,15,INK);step(c,x+1,y+3,16,11,'#2c6a50');R(c,x+2,y+3,14,1.5,'#8cbd95');R(c,x+4,y+6,4,4,'#fff3c4');R(c,x+10,y+6,4,4,'#fff3c4');TM.disc(c,x+5,y+17,2.5,INK);TM.disc(c,x+13,y+17,2.5,INK);};

 /* every line he can say, for the voice builder (tools/minigame-lines.js) */
 g.allLines=function(){const o=Object.values(SAY).concat(GOOD,WAIT,REL.map(r=>r.s),[1,2,3,4].map(plat));PLACES.forEach(p=>p.f.forEach(f=>o.push(goes(f,p))));TIMES.forEach(r=>r.forEach(x=>o.push(leaves(x[0],x[1]))));return o.filter((s,i,a)=>a.indexOf(s)===i).map(s=>[V,s]);};
 return g;
});
})();
