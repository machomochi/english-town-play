/* EnglishTown mini-game: The Town Calendar (August, the school on Clock Square, with Miss Ho; for the pleasure of it).
   Plan: plans/08-august/mini-games.md, 3. Nobody in Stillwater has had a birthday for forty years. The children put their hands up
   and call out their days; she turns the pages of the big paper calendar and pins each child's own face on the right square.
     - The arrows turn a page (hold one and the pages riffle). A finger on a square lifts the child's flag over it with the date,
       so she sees where it will land; lift the finger and it drops.
     - From level 2 a child who has a flag also has a party: "My party is two days after my birthday!" She finds that face first.
     - From level 3 Miss Ho has dates by their day: "The school trip is on the first Monday in October."
     - The children who wait lose patience: the little faces on the desk turn from green to red, and the hand goes down.
     - Wrong: a heart, once a question; the flag jumps back and the child says that part again.
   The end: the pages riffle through the whole year she filled, stop at the last month, every flag flutters, a line of the same faces
   drops across the room and the class cheers "Happy birthday!" for the first time in forty years.
   Levels: 1 the month and the date, written; 2 parties and "the last day", written in the first half; 3 only heard, "the third of May"
   in one breath, thirteen beside thirty, and the first Monday.
   The year is 2025, the story's (30 August is a Saturday). The squares say 4th, 5th, 13th, 30th, so she sees the ending she hears.
   Pictures: sw-towncal-back, -pages and -kit (tools/draft/stillwater/towncal.py). Miss Ho is the town's own person.
   Parts of this file: lines, layout, the year, questions, pages, her finger, a turn, the end, drawing.
   Needs minigames.js, parts.js, stage.js and timekit.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage||!MiniGames.time)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,TM=MiniGames.time,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,INK}=P;

/* ---------------- what they say ---------------- */
const HO='missho',KV=['kidboy','kidgirl'],LAST='last';
const inMonth=m=>'My birthday is in '+TM.MONTH[m]+'!',onDay=d=>d===LAST?"It's on the last day!":"It's on the "+TM.ord(d)+'!';
const DATES=[1,2,3,5,12,13,14,20,21,30,31];
/* level 3, in one breath: day, month, whose voice (0 boy, 1 girl) */
const FULL=[[13,4,0],[30,2,1],[3,6,0],[14,5,1],[5,10,0],[20,1,1],[12,3,0],[31,9,1],[21,11,0],[2,8,1]];
const full=(d,m)=>'My birthday is on '+TM.date(d,m)+'!';
/* a party, counted from the birthday: days, words, the word it tests */
const PARTY=[[1,'the day after','after'],[2,'two days after','after'],[-1,'the day before','before'],[-2,'two days before','before'],[7,'a week after','after']].map(p=>({n:p[0],w:p[2],s:'My party is '+p[1]+' my birthday!'}));
/* Miss Ho's own dates: which (0 first ... -1 last), which day of the week, the month, its picture */
const NTH=['first','second','third'],EVENT=[['The school trip',0,0,9,0],['Sports day',-1,4,4,1],['The boat race',1,5,5,2],['The school play',2,3,11,3],['The music show',0,6,2,4],['The lamp party',-1,5,8,5],['The class photo',1,1,3,6],["The teachers' tea",-1,2,10,7]]
 .map(e=>({n:e[1],day:e[2],m:e[3],i:e[4],w:e[1]<0?'last':NTH[e[1]],s:e[0]+' is on the '+(e[1]<0?'last':NTH[e[1]])+' '+TM.DAY[e[2]]+' in '+TM.MONTH[e[3]]+'.'}));
const SAY={intro:'My class wants birthdays! Can you put them on our calendar?',month:'Right day, wrong month. Listen again.',day:'Right month, wrong day. Listen again.',both:'Not that day. Listen again.',teen:'Is it thirteen or thirty? Listen again.',rel:'Before or after? Listen again.',find:'First, find the birthday. Then count.',wday:'Look at the days at the top.',late:'Look, it goes here.',good:'Very good!',next:"Lovely! Who's next?",it:"That's right!",end:'The first birthdays in forty years!'};
const KID={thanks:'Thank you!',mine:"That's my day!",cheer:'Happy birthday!'};
const A='assets/world/sw-towncal-',BACK=A+'back.png',PAGES=A+'pages.png',KIT=A+'kit.png',PW=330,PH=116;

/* ---------------- the year ---------------- */
const YEAR=2025,first=m=>(new Date(Date.UTC(YEAR,m,1)).getUTCDay()+6)%7,days=m=>new Date(Date.UTC(YEAR,m+1,0)).getUTCDate(),weeks=m=>Math.ceil((first(m)+days(m))/7);
const nthDay=e=>{let d=1+(e.day-first(e.m)+7)%7;if(e.n>=0)return d+7*e.n;while(d+7<=days(e.m))d+=7;return d;};
/* each child's own colour: light, cloth, shade */
const CLOTH=[['#8db9e8','#4480c4','#2a5388'],['#f09a86','#d5493c','#8e2a24'],['#97cf90','#4f9a55','#2f6238'],['#ffe48a','#e8b431','#a87516'],['#ffc48a','#ee8538','#a9521c'],['#9be0e4','#3fa9b8','#246a78'],['#c4a6e2','#8a5fb4','#573878'],['#ffc0d2','#e6789e','#a14068'],['#ffffff','#f7e9ce','#cdb48c']];
const ease=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k);},rustle=(v,d)=>{d=d||0;for(let i=0;i<4;i++)Sound.tone(1500+Math.random()*1900,0.045,'sawtooth',0.007*(v||1),700+Math.random()*500,d+i*0.022);};
const ding=(f,d,v)=>{Sound.tone(f,0.7,'sine',v||0.05,f*0.995,d||0);Sound.tone(f*2.76,0.25,'sine',(v||0.05)*0.4,f*2.7,d||0);};

MiniGames.titles.towncal='The Town Calendar';
MiniGames.register('towncal',function(){
 const g={rulebook:true,controls:'tap',outro:true,view:{minH:288},voice:HO,capX:375,clock:[0,26,26,26],cfg:{warm:1,rush:4},minWords:5,maxWords:12,title:'THE TOWN CALENDAR',
  card:{face:TM.who.ho.face,host:'Miss Ho',goal:'Listen, then put each birthday on the calendar.'}};
 g.wordOf=function(id){return (this.rt&&this.rt.words.find(w=>w.id===id))||Object.assign({},S.word(id)||{id,t:id},{draw:S.hearIcon});};
 g.makeWords=function(list,ctx,opts){
  const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1)),mon=TM.MONTH.map(s=>s.toLowerCase()),ord=['first','second','third'],extra=lv===1?ord:ord.concat('last','before','after'),ok={};mon.concat(extra).forEach(i=>ok[i]=1);
  const near=shuffle(mon.slice(lv===1?3:0)).slice(0,lv===1?6:5),core=near.concat(extra),ws=S.take(core,ctx,{only:w=>!!ok[w.id],n:lv===1?9:11,month:8});ord.slice(0,2).forEach(id=>{if(!ws.some(w=>w.id===id))ws.push(this.wordOf(id));});
  this.cfg={warm:1,rush:Math.max(3,(lv===1?6:7)-Math.min(2,ws.filter(w=>w.isNew).length))};return ws;};
 g.init=function(rt){
  this.rt=rt;this.fin=new S.Finger(this);S.preload([BACK,PAGES,KIT,TM.who.ho.face].concat(S.hostPics('sw-ho')));
  this.page=7;this.turn=null;this.flags=[];this.pages={};this.fp={};this.kids=shuffle([0,2,4,6]).map((b,i)=>[b,[1,3,5,7][i]]).reduce((a,p)=>a.concat(p),[]);this.nk=0;this.seats=[null,null,null];this.on=-1;this.asked=0;this.evs=shuffle(EVENT);
  this.q=null;this.hold=null;this.next=0;this.fly=null;this.reply=null;this.bits=[];this.act=0;this.beat=0;this.pace=1;this.hop=0;this.rope=null;this.shakeP=0;this.usedM={};this.nm={};this.party={};this.birth={};this.used={};this.bad=null;
  this.st='in';this.stT=0.8;this.introT=0;for(let i=0;i<3;i++){this.fill(i);this.seats[i].pop=-0.35*i;}
  if(rt.round===1&&!(rt.gsave&&rt.gsave.n>5)){this.answer(SAY.intro,5.5);this.introT=0.5;}this.onView(rt.vw);};
 g.onView=function(v){
  const top=Math.round(v.top),H=v.H-v.bot;this.H=H;this.cx=110;this.cw=328;this.y0=43+top;this.py=this.y0+9;const av=this.av=Math.floor(H-8-this.py);
  let r=Math.max(29,Math.min(48,Math.floor((av-56)/6*0.9)));if(av-16-6*r>PH)r=Math.floor((av-16-PH)/6);this.rr=r;this.bh=Math.min(PH,av-17-6*r);this.gy=this.py+av-6*r-1;this.dk=Math.round(H-(H<330?48:56));this.tb=Math.round(H-(H<330?40:50));
  this.pages={};if(this.fin)this.fin.stop();this.hold=null;};
 /* where a date is on its page */
 g.cell=function(m,d){const i=first(m)+d-1,h=Math.floor(this.rr*6/weeks(m));return {x:this.cx+3+(i%7)*46,y:this.gy+Math.floor(i/7)*h,w:46,h};};
 g.arrow=function(d){return {x:d<0?this.cx+4:this.cx+this.cw-42,y:this.py+Math.round(this.bh/2)-17,w:38,h:34};};
 g.seatX=function(i){return 470+i*61;};
 g.flagOn=function(m,d){return this.flags.find(f=>f.m===m&&f.d===d);};

 /* ================= who has a hand up ================= */
 g.fill=function(i){
  const sit=this.seats.map((s,j)=>s&&j!==i?s.k:-1),lv=this.level,n=this.nk++,free=this.kids.filter(k=>!this.birth[k]&&sit.indexOf(k)<0),host=this.kids.filter(k=>this.birth[k]&&!this.party[k]&&sit.indexOf(k)<0);
  let kind='day',k=free[0];if(host.length&&(!free.length||lv>1&&n>4&&n%3===2)){kind='party';k=pick(host);}else if(!free.length){k=pick(this.kids.filter(k=>sit.indexOf(k)<0));kind=this.party[k]?'more':'party';}
  this.seats[i]={k,kind,p:1,pop:0,st:'up',joy:0,wait:0,t:Math.random()*3};};
 /* a free date in this month: one he can say, not beside a flag that is there */
 const slip={13:30,30:13,3:13,12:20,20:12,2:12,21:12,14:4,5:15,1:31,31:30};
 g.askDay=function(phase,want){
  const lv=this.level,s=this.seats[this.on],v=s.k%2,q={kid:s.k,kind:'day',v:KV[v]},w0=TM.MONTH.findIndex(x=>x.toLowerCase()===want),mw=w0>=0&&phase!=='again'&&((this.nm[w0]|0)>1||w0===this.page&&this.asked>1||Math.abs(w0-this.page)>5)?-1:w0,ow=['first','second','third'].indexOf(want),ok=(m,d)=>d>=1&&d<=days(m)&&!this.flagOn(m,d);
  if(phase==='show'){q.m=7;q.d=3;if(this.flagOn(7,3))q.d=5;q.parts=[inMonth(q.m),onDay(q.d)];return this.done(q,['august','third']);}
  if(lv===3&&ow<0&&want!=='last'&&(phase==='finale'||Math.random()<0.6)){const f=shuffle(FULL.filter(f=>f[2]===v&&ok(f[1],f[0])&&(mw<0?f[1]!==this.page:f[1]===mw)&&!this.used[full(f[0],f[1])])).sort((a,b)=>Math.min(5,Math.abs(a[1]-this.page))-Math.min(5,Math.abs(b[1]-this.page)))[0];if(f){q.d=f[0];q.m=f[1];q.one=true;q.parts=[full(q.d,q.m)];this.used[q.parts[0]]=1;return this.done(q);}}
  /* the month: the one she needs, one with flags already (a page fills up), or one a few pages away */
  const have=Object.keys(this.usedM).map(Number),far=lv===1?4:6,near=[...Array(12).keys()].filter(m=>m!==this.page&&Math.abs(m-this.page)<=far&&m!==this.lastM);
  let m=mw>=0?mw:have.length&&(phase==='finale'||Math.random()<0.22)?pick(have):pick(near),ds=DATES.filter(d=>ok(m,d)&&!(m===1&&d>28));if(lv===1)ds=ds.filter(d=>d!==14&&d!==21);
  const fresh=ds.filter(d=>d!==this.lastD);let d=pick(fresh.length?fresh:ds);if(ow>=0&&ok(m,ow+1))d=ow+1;q.m=m;q.d=d;let say=onDay(d);
  if(lv>1&&ok(m,days(m))&&(want==='last'||Math.random()<0.12)){q.d=days(m);q.last=true;say=onDay(LAST);}
  q.parts=[inMonth(m),say];return this.done(q);};
 g.askParty=function(s,want){
  const b=this.birth[s.k],lv=this.level;if(!b)return null;const o=PARTY.filter(p=>(p.n!==7||lv===3)&&b.d+p.n>=1&&b.d+p.n<=days(b.m)&&!this.flagOn(b.m,b.d+p.n)&&p.n!==this.lastP);if(!o.length)return null;
  const w=o.filter(p=>p.w===want),p=pick(w.length?w:o);this.lastP=p.n;return this.done({kid:s.k,kind:'party',v:KV[s.k%2],m:b.m,d:b.d+p.n,b,rel:p,parts:[p.s]});};
 g.askEvent=function(want){const o=this.evs.filter(e=>!this.used[e.s]&&!this.flagOn(e.m,nthDay(e)));if(!o.length)return null;const w=o.filter(e=>e.w===want||TM.monthId(e.m)===want),e=(w.length?w:o)[0];this.used[e.s]=1;return this.done({kid:-1,kind:'event',v:HO,m:e.m,d:nthDay(e),ev:e,parts:[e.s]});};
 g.done=function(q,words){const o=['first','second','third'][q.d-1];q.words=words||[TM.monthId(q.m)].concat(q.kind==='party'?[q.rel.w]:q.kind==='event'?[q.ev.w]:q.last?['last']:o?[o]:[]);if(q.kind==='party')q.words=[q.rel.w];return q;};
 g.flagOf=function(q){return q.kind==='event'?{k:8,i:q.ev.i}:{k:q.kid,i:q.kind==='party'?8:-1};};

 /* ================= a question ================= */
 g.ask=function(){
  const rt=this.rt,d=rt.dir;if(!d.q.length&&d.finale){rt.nextTurn();this.finish();return;}
  const top=d.q[0],phase=top?top.phase:'finale';let want=top?top.word.id:null;if(!top){let n=0;for(const id in d.miss)if(d.miss[id]>n){n=d.miss[id];want=id;}}
  /* the one who has waited longest; a child with a party when the word is "before" or "after" */
  let i=-1,best=-1;this.seats.forEach((s,j)=>{if(s.st!=='up')return;const w=s.wait+((want==='before'||want==='after')&&s.kind==='party'?99:0);if(w>best){best=w;i=j;}});this.on=i;const s=this.seats[i];let q=null;
  if(this.level===3&&phase!=='show'&&phase!=='warm'&&(this.asked%4===3||s.kind==='more'))q=this.askEvent(want);
  if(!q&&s.kind==='party')q=this.askParty(s,want)||this.askEvent(want);
  /* nobody has two birthdays: a child without one sits down instead, or Miss Ho asks */
  if(!q&&this.birth[s.k]){const k=this.kids.find(k=>!this.birth[k]&&!this.seats.some(o=>o.k===k));if(k!=null){s.k=k;s.kind='day';}else q=this.askEvent(want);}
  if(!q)q=this.askDay(phase,want);
  if(q.kid<0)this.on=-1;
  const main=want&&q.words.indexOf(want)>=0?want:q.words[0];if(top)top.word=this.wordOf(main);else{d.finale=true;d.q.push({word:this.wordOf(main),phase:'finale',pic:false,text:false,special:true});}
  const t=rt.nextTurn();if(!t)return;this.asked++;this.q=q;this.lastM=q.m;this.lastD=q.d;this.nm[q.m]=(this.nm[q.m]|0)+1;this.wrongs=0;this.help=false;this.glow=false;this.act=0;this.reply=null;this.bad=null;this.only=null;t.said=q.parts.join(' ');
  S.moreTime(t,1+0.07*Math.abs(q.m-this.page)+(q.kind==='day'?0:0.3));if(t.clock&&this.on>=0)t.clock.t*=0.8+0.2*s.p;
  this.st='ask';if(this.on>=0){s.p=1;s.joy=0.25;}this.tell();};
 g.tell=function(before,slow,only){const q=this.q,rt=this.rt;S.speak(rt,(before?[[HO,before]]:[]).concat((only==null?q.parts:[q.parts[only]]).map(s=>[q.v,s])),slow||rt.turn&&rt.turn.slow||rt.dir.slow);};
 g.answer=function(s,t){this.reply={s,t:t||1.8};};
 g.live=function(){const t=this.rt.turn;return this.st==='ask'&&!!t&&!t.done&&!this.rt.ending;};

 /* ================= the pages ================= */
 g.flip=function(dir,T){
  const to=this.page+dir;if(this.turn){this.next=dir;return;}if(to<0||to>11){this.shakeP=0.25;Sound.tone(200,0.06,'triangle',0.06,150);return;}
  this.turn={from:this.page,to,dir,k:0,T:T||0.24/Math.max(1,this.pace)};this.page=to;rustle(1);};
 g.pagesStep=function(dt){
  const u=this.turn,h=this.hold;if(this.shakeP>0)this.shakeP-=dt;
  if(u){u.k+=dt/u.T;if(u.k>=1){this.turn=null;Sound.tone(300,0.03,'triangle',0.03,200);const n=this.next;this.next=0;if(n&&this.st==='ask')this.flip(n);}}
  if(h&&h.m==='arrow'&&!this.turn&&this.live()){h.t+=dt;if(h.t>0.34){h.n=(h.n||0)+1;this.flip(h.dir,Math.max(0.09,0.2-h.n*0.025));}}
  else if(h&&h.m==='arrow')h.t+=dt;};

 /* ================= her finger ================= */
 g.dayAt=function(x,y){const m=this.page,n=days(m);if(x<this.cx||x>this.cx+this.cw||y<this.gy-2||y>this.py+this.av+6)return 0;const h=Math.floor(this.rr*6/weeks(m)),c=Math.max(0,Math.min(6,Math.floor((x-this.cx-3)/46))),r=Math.max(0,Math.min(weeks(m)-1,Math.floor((y-this.gy)/h))),d=r*7+c-first(m)+1;return d>=1&&d<=n?d:0;};
 g.onDown=function(x,y){
  if(!this.live())return false;
  for(const d of[-1,1]){const a=this.arrow(d);if(x>=a.x-6&&x<=a.x+a.w+6&&y>=a.y-5&&y<=a.y+a.h+5){this.hold={m:'arrow',dir:d,t:0};this.flip(d);return true;}}
  if(this.turn)return false;
  if(y>=this.py&&y<this.gy-16&&x>=this.cx&&x<=this.cx+this.cw){this.hold={m:'swipe',x0:x,y0:y};return true;}
  const d=this.dayAt(x,y);if(!d)return false;this.hold={m:'day',x,y,d,hx:x,hy:y-S.holdY()-10};Sound.tone(700,0.05,'triangle',0.06,900);return true;};
 g.onMove=function(x,y){const h=this.hold;if(!h||!this.live())return;
  if(h.m==='swipe'){const dx=x-h.x0,dy=y-h.y0;if(Math.abs(dx)>26||Math.abs(dy)>20){this.flip(Math.abs(dx)>Math.abs(dy)?(dx<0?1:-1):(dy<0?1:-1));this.hold={m:'no'};}return;}
  if(h.m!=='day')return;h.x=x;h.y=y;const d=this.dayAt(x,y);if(d!==h.d){h.d=d;if(d)Sound.tone(560+d*9,0.025,'triangle',0.04);}};
 g.onUp=function(x,y,cancel){const h=this.hold;this.hold=null;if(!h||h.m!=='day'||cancel||!this.live())return;const d=this.dayAt(x,y);if(d)this.drop(d,h.hx,h.hy);};
 g.drop=function(d,x,y){const c=this.cell(this.page,d);this.fly={f:this.flagOf(this.q),fx:x,fy:y,tx:c.x+31,ty:c.y+c.h-15,t:0,T:0.13,d};this.st='drop';};
 g.from=function(){if(this.on<0)return {x:78,y:this.H-96};const s=this.seats[this.on];return {x:this.seatX(this.on)+24,y:this.dk-86+(s.k%2?-6:0)};};

 /* the flag is on the paper: right, or wrong and why */
 g.land=function(d){
  const rt=this.rt,q=this.q,t=rt.turn,c=this.cell(this.page,d),x=c.x+23,y=c.y+c.h/2;Sound.tone(420,0.06,'triangle',0.1,220);Sound.tone(1900,0.02,'square',0.02,900);
  if(this.late||this.page===q.m&&d===q.d){const f=Object.assign({m:q.m,d:q.d,t:0,w:1.4},this.flagOf(q));this.flags.push(f);this.usedM[q.m]=1;delete this.pages[q.m];if(q.kind==='day')this.birth[q.kid]={m:q.m,d:q.d};else if(q.kind==='party')this.party[q.kid]=1;
   for(let i=0;i<12;i++)this.bit(x+8,y,CLOTH[f.k][i%3]);const s=this.on>=0?this.seats[this.on]:null;
   if(!this.late){if(!t.missed&&!t.hint&&!t.demo)q.words.forEach(w=>{if(S.word(w))rt.test(w,true);});rt.fxRight(x,y);if(t.special)rt.fxHearts(x,y);rt.endTurn(t);
    if(s){s.joy=1;s.st='joy';}this.hop=0.6;const kid=s&&(this.asked%2===0);if(kid){const w=this.asked%4?KID.mine:KID.thanks;this.kidSay={s:w,t:1.3};S.speak(rt,[[q.v,w]]);}else{const w=this.asked%3===0?SAY.next:this.asked%3===1?SAY.good:SAY.it;this.answer(w,1.4);S.speak(rt,[[HO,w]]);}}
   this.late=false;this.st='ok';this.stT=0.95/Math.max(0.8,rt.speed());return;}
  this.wrong(d,x,y);};
 g.wrong=function(d,x,y){
  const rt=this.rt,q=this.q,t=rt.turn,m=this.page,pair=[d,q.d].sort((a,b)=>a-b).join();this.wrongs++;rt.fxWrong(x,y);this.bad={m,d,t:1};if(this.on>=0)this.seats[this.on].sad=1.6;
  let k,id=TM.monthId(q.m),only=null;
  if(q.kind==='party'){k=m===q.m&&d===q.b.d-q.rel.n?'rel':'find';id=q.rel.w;}
  else if(q.kind==='event'){k=m!==q.m?'month':'wday';if(m!==q.m&&d!==q.d)k='both';if(m===q.m)id=q.ev.w;}
  else if(m!==q.m){k=d===q.d?'month':'both';only=d===q.d&&!q.one?0:null;}
  else{k=pair==='13,30'?'teen':'day';only=q.one?null:1;const o=q.last?'last':['first','second','third'][q.d-1];if(o)id=o;}
  if(!t.missed&&!t.demo){if(id!==t.word.id){t.word=this.wordOf(id);if(!rt.dir.met.some(w=>w.id===id))rt.dir.met.push(t.word);}rt.markMiss(t);}
  if(t.clock)t.clock.t=Math.max(t.clock.t,t.clock.max*0.5);this.help=true;if(this.wrongs>1)this.glow=true;this.fly={f:this.flagOf(q),fx:this.cell(m,d).x+31,fy:this.cell(m,d).y+8,tx:this.from().x,ty:this.from().y,t:0,T:0.4,back:true};
  this.st='ask';this.act=0;this.answer(SAY[k],2.6);if(!rt.failed)this.tell(SAY[k],false,only);};
 g.bit=function(x,y,col){this.bits.push({x,y,vx:(Math.random()-0.5)*90,vy:-30-Math.random()*70,t:0.6+Math.random()*0.5,c:col,s:2,g:220});};
 g.onTimeUp=function(turn){
  if(this.fin.busy())this.fin.p=null;this.fin.down=false;this.hold=null;this.next=0;this.fly=null;const q=this.q,rt=this.rt;this.late=true;this.help=true;this.answer(SAY.late,2.2);rt.endTurn(turn);
  S.speak(rt,[[HO,SAY.late]].concat(q.parts.map(s=>[q.v,s])));this.st='late';this.stT=0.7;};
 g.onHear=function(){if(this.live()){this.reply=null;this.tell();}};
 g.onHint=function(){const t=this.rt.turn;if(!this.live()||t.hint)return;this.rt.hint(t);this.help=true;this.glow=true;this.reply=null;this.tell(null,true);};
 g.onTap=function(x,y){if(y<40)return true;if(x>this.cx+this.cw||x<this.cx)this.onHear();return true;};
 g.targets=function(){
  if(!this.live()||this.hold||this.turn)return [];const o=[];[-1,1].forEach(d=>{if(this.page+d>=0&&this.page+d<12)o.push(Object.assign({id:'A'+d},this.arrow(d)));});for(let d=1;d<=days(this.page);d++)o.push(Object.assign({id:'D'+d},this.cell(this.page,d)));return o;};
 g.pick=function(id){if(!this.live()||this.turn)return;const n=+id.slice(1);if(id[0]==='A')this.flip(n);else{const f=this.from();this.drop(n,f.x,f.y);this.fly.T=0.3;}};

 /* ================= a turn ================= */
 g.update=function(dt){
  const rt=this.rt,sp=Math.max(0.85,rt.speed());this.pace+=(sp-this.pace)*Math.min(1,dt*0.8);this.beat+=dt*this.pace;if(this.stT>0)this.stT-=dt;if(this.hop>0)this.hop-=dt;if(this.bad&&(this.bad.t-=dt)<=0)this.bad=null;
  if(this.reply){this.reply.t-=dt;if(this.reply.t<=0&&!(this.st==='in'&&rt.talkT>0))this.reply=null;}if(this.kidSay&&(this.kidSay.t-=dt)<=0)this.kidSay=null;
  this.flags.forEach(f=>{f.t+=dt;if(f.w>0)f.w-=dt;});for(const b of this.bits){b.t-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=b.g*dt;if(b.g<60)b.x+=Math.sin(b.t*5+b.y*0.1)*12*dt;}this.bits=this.bits.filter(b=>b.t>0&&b.y<this.H+10);
  this.seats.forEach((s,i)=>{s.t+=dt*this.pace;if(s.joy>0)s.joy-=dt;if(s.sad>0)s.sad-=dt;
   if(s.st==='up'){s.pop=Math.min(1,s.pop+dt*3.4);if(i!==this.on&&this.st!=='in'&&!(rt.turn&&rt.turn.demo)){s.wait+=dt;s.p=Math.max(0.12,s.p-dt*0.026*this.pace);}}
   else if(s.st==='out'){s.pop-=dt*4;if(s.pop<=-0.15){this.fill(i);Sound.tone(500,0.05,'triangle',0.04,760);}}});
  this.pagesStep(dt);const h=this.hold;if(h&&h.m==='day'){const m=1-Math.pow(0.000001,dt);h.hx+=(h.x-h.hx)*m;h.hy+=(h.y-S.holdY()-10-h.hy)*m;}
  const f=this.fly;if(f){f.t+=dt;if(f.t>=f.T){this.fly=null;if(!f.back)this.land(f.d);}}
  if(this.st==='over'){this.end(dt);return;}if(rt.ending)return;
  if(this.st==='in'){if(this.introT>0&&(this.introT-=dt)<=0)S.speak(rt,[[HO,SAY.intro]]);if(this.stT<=0&&!(this.introT>0)&&!(rt.talkT>0)){this.reply=null;this.st='gap';this.stT=0.1;}}
  else if(this.st==='gap'){if(this.stT<=0)this.ask();}
  else if(this.st==='late'){if(this.stT<=0&&!this.turn&&!this.fly){if(this.page!==this.q.m)this.flip(this.page<this.q.m?1:-1,0.16);else{const a=this.from();this.drop(this.q.d,a.x,a.y);this.fly.T=0.5;this.st='late2';}}}
  else if(this.st==='ok'){if(this.stT<=0&&!(rt.talkT>0)){if(this.on>=0)this.seats[this.on].st='out';this.on=-1;this.q=null;this.st='gap';this.stT=0.25/sp;}}
  this.auto(dt);this.fin.step(dt);};
 /* the example and the checks: the same moves she makes */
 g.auto=function(dt){
  const rt=this.rt,f=this.fin,t=rt.turn;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.talkT>0||rt.lockT>0||this.turn||this.fly)return;
  this.act+=dt;if(this.act<(t.demo?0.35:0.12))return;const q=this.q,v=t.demo?300:620;let d=q.d;
  if(this.page!==q.m){this.act=0;const a=this.arrow(this.page<q.m?1:-1);f.go([[a.x+19,a.y+20,0.09]],null,v);return;}
  if(this.act<0.3)return;this.act=0;if(rt.auto&&rt.err&&!t.demo&&!t.bot){t.bot=1;if(Math.random()<rt.err){const o=[slip[q.d],q.d+1,q.d-1,q.kind==='party'?q.b.d-q.rel.n:0].filter(x=>x>0&&x<=days(q.m)&&x!==q.d);if(o.length)d=o[0];}}
  const c=this.cell(q.m,d);f.go([[c.x+20,c.y+c.h*0.6,t.demo?0.5:0.2]],null,v);};

 /* ================= the end: the year goes by, the flags flutter, the class cheers ================= */
 g.finish=function(){this.st='over';this.q=null;this.hold=null;this.fly=null;this.reply=null;this.on=-1;this.ot=0;this.oi=0;this.os=0;this.last=this.lastM==null?7:this.lastM;this.seats.forEach(s=>{s.st='up';s.p=1;});};
 g.end=function(dt){
  const rt=this.rt;this.ot+=dt;const t=this.ot;
  if(this.oi<12&&t>0.35&&!this.turn){const to=(this.last+1+this.oi)%12;this.turn={from:this.page,to,dir:1,k:0,T:0.12+(this.oi>8?(this.oi-8)*0.035:0)};this.page=to;this.oi++;rustle(1.2);}
  if(this.oi>=12&&!this.turn&&!this.os){this.os=1;this.tt=t;this.rope=0;this.hop=99;[0,0.32,0.64].forEach(d=>{ding(1175,d,0.05);ding(1568,d+0.16,0.035);});this.kidSay={s:KID.cheer,t:3,all:true};S.speak(rt,[[KV[1],KID.cheer],[KV[0],KID.cheer]]);rt.fxHearts(this.cx+this.cw/2,this.gy);}
  if(this.os){this.rope=Math.min(1,this.rope+dt*1.5);if(this.bits.length<90&&t<this.tt+3.6){const c=CLOTH[Math.floor(Math.random()*8)];this.bits.push({x:Math.random()*640,y:36,vx:(Math.random()-0.5)*20,vy:26+Math.random()*30,t:6,c:c[Math.floor(Math.random()*2)],s:Math.random()<0.4?3:2,g:14});}}
  if(this.os===1&&t>this.tt+2.9&&!(rt.talkT>0)){this.os=2;this.answer(SAY.end,9);S.speak(rt,[[HO,SAY.end]]);}
  if(this.os===2&&t>this.tt+5&&!(rt.talkT>0)){this.os=3;rt.endRound();}};

 /* ================= drawing ================= */
 /* one flag as a small picture: the cloth in the child's colour, the child's face on it (or a cake, or what Miss Ho's date is) */
 g.flagPic=function(f){
  const key=f.k+'|'+f.i,kt=pic(KIT);if(this.fp[key])return this.fp[key];const cv=document.createElement('canvas');cv.width=28;cv.height=26;const c=cv.getContext('2d'),[a,b,d]=CLOTH[f.k];c.imageSmoothingEnabled=false;
  R(c,0,4,28,22,INK);R(c,0,5,27,20,b);R(c,0,5,27,2,a);R(c,0,23,27,2,d);R(c,26,5,1,20,d);
  if(kt){if(f.i===8){R(c,2,8,23,14,INK);R(c,3,8,21,13,'#fff4dc');}if(f.i>=0)c.drawImage(kt,128+f.i*20,628,18,16,5,7,18,16);if(f.k<8&&f.i<0){c.save();c.beginPath();c.rect(1,0,25,24);c.clip();c.drawImage(kt,f.k*24,512,24,24,2,1,24,24);c.restore();}this.fp[key]=cv;}return cv;};
 g.flag=function(c,f,x,y,t,amp,o){
  o=o||{};const im=this.flagPic(f);x=Math.round(x);y=Math.round(y);if(!o.cloth&&!o.pin){R(c,x-3,y,4,o.pole||30,INK);R(c,x-2,y+1,2,(o.pole||30)-2,'#b9763f');R(c,x-2,y+1,1,(o.pole||30)-2,'#e6b071');R(c,x-3,y-2,4,4,INK);R(c,x-2,y-1,2,2,'#fbdf80');}
  if(!amp)c.drawImage(im,x,y);else for(let i=0;i<7;i++){const dy=Math.round(Math.sin(t*9-i*0.9+x)*amp*(i+1)/7);c.drawImage(im,i*4,0,4,26,x+i*4,y+dy,4,26);}
  if(o.pin){R(c,x-1,y+2,6,6,INK);R(c,x,y+3,4,4,'#d0962f');R(c,x,y+3,2,2,'#fff7cf');}};
 const flagAt=(cl)=>({x:cl.x+17,y:cl.y+cl.h-26});
 /* a page of the calendar, baked once: its picture, its name, the days, the flags that are on it */
 g.bakePage=function(m){
  const v=this.rt.vw,im=pic(PAGES),fonts=!document.fonts||!document.fonts.check||document.fonts.check('700 14px "Andika"'),key=(im&&pic(KIT)?1:0)+'|'+(fonts?1:0)+'|'+v.S;let b=this.pages[m];if(b&&b.key===key)return b;
  const w=this.cw,h=this.av,cv=document.createElement('canvas');cv.width=Math.ceil(w*v.S);cv.height=Math.ceil(h*v.S);const c=cv.getContext('2d');c.imageSmoothingEnabled=false;c.setTransform(v.S,0,0,v.S,-this.cx*v.S,-this.py*v.S);
  const X=this.cx,Y=this.py,bh=this.bh,gy=this.gy,rows=weeks(m),rh=Math.floor(this.rr*6/rows);R(c,X,Y,w,h,'#fdf6e3');
  if(im){const sy=bh>=PH?0:Math.round(Math.max(0,Math.min(PH-bh,(58-bh/2))));c.drawImage(im,1,m*PH+sy,w,bh,X,Y,w,bh);}else R(c,X,Y,w,bh,'#a9c4c0');
  R(c,X,Y+bh,w,1.2,INK);R(c,X,Y,1.5,h,'#e2cfa8');R(c,X+w-1.5,Y,1.5,h,'#cdb68a');R(c,X,Y+h-1.5,w,1.5,'#cdb68a');
  const nm=TM.MONTH[m],nw=textW(c,nm,21)+26,ny=bh>62?Y+bh-34:Y+Math.round((bh-29)/2);panel(c,X+w/2-nw/2,ny,nw,29,'#fff8e6');text(c,nm,X+w/2,ny+13.5,21,INK,'center');
  /* the names of the days */
  R(c,X+1.5,Y+bh+1.2,w-3,gy-Y-bh-1.2,'#7a3b2e');for(let i=0;i<7;i++)text(c,TM.DAY[i].slice(0,3),X+3+i*46+23,Y+bh+1+(gy-Y-bh)/2,14,i===6?'#ffc3b4':i===5?'#cfe4f6':'#fdf0d4','center');
  for(let r=0;r<rows;r++)for(let i=0;i<7;i++){const d=r*7+i-first(m)+1,x=X+3+i*46,y=gy+r*rh,inn=d>=1&&d<=days(m);
   R(c,x,y,46,rh,inn?(i===6?'#fdeae0':i===5?'#eef3f2':'#fffaf0'):'#efe3c8');R(c,x,y+rh-1,46,1,'#cdb68a');R(c,x+45,y,1,rh,'#dcc8a0');if(!inn)continue;const f=this.flagOn(m,d);
   text(c,TM.nth(d),x+4,y+(rh>=40?11:9.5),rh>=40?16:14,i===6?'#b83a2c':i===5?'#2d689c':INK);if(f){const p=flagAt({x,y,h:rh});this.flag(c,f,p.x,p.y,0,0,{pin:true});}}
  return this.pages[m]={key,cv};};
 g.backdrop=function(c){
  const v=this.rt.vw,im=pic(BACK),key=(im?1:0)+'|'+v.W+'|'+v.H+'|'+v.S;if(!this._b||this._b.key!==key){const cv=document.createElement('canvas');cv.width=Math.ceil(v.W*v.S);cv.height=Math.ceil(v.H*v.S);const q=cv.getContext('2d');q.imageSmoothingEnabled=false;q.setTransform(v.S,0,0,v.S,v.l*v.S,0);R(q,-v.l-1,0,v.W+2,v.H+1,'#e8d7bd');
   if(im){const y=Math.round(v.H-480);q.drawImage(im,0,y);for(const s of[-1,1])if(s<0&&v.l>0||s>0&&v.W-v.l>640){q.save();q.translate(s<0?0:1280,0);q.scale(-1,1);q.drawImage(im,0,y);q.restore();}}TM.gold(q);this._b={key,cv};}
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(this._b.cv,0,0);c.restore();};
 g.calendar=function(c,t){
  const v=this.rt.vw,X=this.cx+(this.shakeP>0?Math.round(Math.sin(this.shakeP*50)*2):0),Y=this.py,w=this.cw,h=this.av,u=this.turn,y0=this.y0;
  c.globalAlpha=0.26;R(c,X+5,y0+6,w+3,h+10,'#2a140c');c.globalAlpha=1;
  /* the pages under it */
  R(c,X-1,Y,w+6,h+5,INK);for(let i=3;i>0;i--){R(c,X,Y,w+i,h+i,i%2?'#d8c396':'#f4e8c8');}R(c,X-1,Y,w+2,h+1,INK);
  const put=m=>c.drawImage(this.bakePage(m).cv,0,0,Math.round(w*v.S),Math.round(h*v.S),X,Y,w,h);
  if(!u)put(this.page);
  else{const fwd=u.dir>0,k=ease(u.k),a=(fwd?k:1-k)*1.5,top=fwd?u.from:u.to,under=fwd?u.to:u.from;put(under);const co=Math.cos(a),si=Math.sin(a);c.globalAlpha=0.3*(1-si*0.6);R(c,X,Y,w,Math.min(h,h*co+16),'#2a140c');c.globalAlpha=1;
   const im=this.bakePage(top).cv,N=26;let py=Y;for(let i=0;i<N;i++){const s0=i/N,curl=1+0.16*si*Math.sin(s0*2.4),dh=h*co/N*curl,ww=w*(1+0.13*si*s0*s0);c.drawImage(im,0,Math.floor(im.height*s0),im.width,Math.ceil(im.height/N),X+(w-ww)/2,py,ww,dh+0.6);c.globalAlpha=Math.min(0.5,si*(0.1+0.4*s0));R(c,X+(w-ww)/2,py,ww,dh+0.4,i>N-4?'#fff8e0':'#5a3a24');c.globalAlpha=1;py+=dh;}
   const ww=w*(1+0.13*si);R(c,X+(w-ww)/2,py,ww,1.6,INK);}
  /* what moves on the page she sees */
  if(!u){const m=this.page,q=this.q,hd=this.hold,live=this.live(),ring=(d,col,al)=>{const z=this.cell(m,d);c.globalAlpha=al;R(c,z.x,z.y,46,z.h-1,col);c.globalAlpha=1;R(c,z.x,z.y,46,2,INK);R(c,z.x,z.y+z.h-3,46,2,INK);R(c,z.x,z.y,2,z.h-1,INK);R(c,z.x+43.5,z.y,2,z.h-1,INK);if(!this.flagOn(m,d))text(c,TM.nth(d),z.x+4,z.y+(z.h>=40?11:9.5),z.h>=40?16:14,INK);};
   if(this.bad&&this.bad.m===m)ring(this.bad.d,'#e8604c',0.35+0.2*Math.sin(t*20));
   if(live&&this.glow&&m===q.m){const pu=0.22+0.18*Math.sin(t*6);[q.d].concat([slip[q.d],q.d+7>days(m)?q.d-7:q.d+7].filter(d=>d&&d<=days(m)&&d!==q.d)).slice(0,this.wrongs>1?1:3).forEach(d=>ring(d,'#ffc93c',pu));}
   if(hd&&hd.m==='day'&&hd.d)ring(hd.d,'#ffd75e',0.5);
   this.flags.forEach(f=>{if(f.m!==m||!(f.w>0||this.os))return;const z=this.cell(m,f.d),p=flagAt(z);const we=z.x-this.cx;R(c,p.x-1,p.y+1,29,z.h>26?24:z.h-2,we>270?'#fdeae0':we>228?'#eef3f2':'#fffaf0');text(c,TM.nth(f.d),z.x+4,z.y+(z.h>=40?11:9.5),z.h>=40?16:14,we>270?'#b83a2c':we>228?'#2d689c':INK);this.flag(c,f,p.x,p.y-(f.w>1.1?Math.round((f.w-1.1)*20):0),t,this.os?3:2.4*Math.min(1,f.w),{pin:true});});}
  /* the bar it hangs from, and its rings */
  R(c,X-5,y0-1,w+10,12,INK);R(c,X-4,y0,w+8,10,'#8a4d22');R(c,X-4,y0,w+8,2,'#dca058');R(c,X-4,y0+8,w+8,2,'#4a2413');for(let i=0;i<9;i++){const x=X+16+i*37;R(c,x-3,y0+3,6,12,INK);R(c,x-2,y0+4,4,10,'#d0962f');R(c,x-2,y0+4,1.5,10,'#fff0b4');}
  /* the arrows: paper tabs on the picture */
  for(const d of[-1,1]){const a=this.arrow(d),on=this.hold&&this.hold.m==='arrow'&&this.hold.dir===d,no=this.page+d<0||this.page+d>11,q=this.q,hot=this.live()&&this.glow&&q.m!==this.page&&(q.m>this.page?1:-1)===d&&Math.sin(t*7)>-0.2;if(no&&!u)continue;
   panel(c,a.x,a.y+(on?2:0),a.w,a.h,hot?'#ffc93c':on?'#ffe7a0':'#fff8e6',{flat:on});for(let i=0;i<9;i++)R(c,a.x+a.w/2+d*(4-i)-(d<0?1:0),a.y+(on?2:0)+15.5-i,1.6,2*i+2,'#8e3b32');}
 };
 g.kid=function(c,s,x,y,o){
  const im=pic(KIT);if(!im)return;const up=o.up,wide=o.wide,cell=up?4+(o.tilt?2:0)+(wide?1:0):wide?3:(s.t%3.6<0.14?1:0);c.drawImage(im,cell*48,s.k*64,48,64,Math.round(x-48),Math.round(y-126),96,128);
  if(up&&o.flag){const gl=s.k%2,hx=x-48+(gl?36.5:35)*2+(o.tilt?3:0),hy=y-126+(gl?15:18)*2,[a,b,d]=CLOTH[s.k];R(c,hx-1,hy-22,3,24,INK);R(c,hx,hy-21,1,22,'#e6b071');const w=Math.round(Math.sin(s.t*8)*1.5);for(let i=0;i<5;i++){const yy=hy-21+Math.round(Math.sin(s.t*8-i)*1.2*(i/4));R(c,hx+2+i*3.4,yy-1,3.6,13,INK);R(c,hx+2+i*3.4,yy,i<4?3.6:2.6,11,b);R(c,hx+2+i*3.4,yy,i<4?3.6:2.6,2,a);R(c,hx+2+i*3.4,yy+9,i<4?3.6:2.6,2,d);}}};
 g.classroom=function(c,t){
  const im=pic(KIT),v=this.rt.vw,over=this.st==='over'&&this.os,q=this.q,talk=this.rt.speaking>0||this.rt.talkT>0.1;
  /* at the end the others stand up behind them */
  if(over){const kk=this.kids.filter(k=>!this.seats.some(s=>s.k===k)).slice(0,2);kk.forEach((k,i)=>{const e=ease((this.ot-this.tt)*2.4);this.kid(c,{k,t:t+i*1.3},498+i*61,this.dk+8+(1-e)*120-Math.abs(Math.sin(t*7+i*2))*7,{up:true,wide:Math.sin(t*9+i)>-0.2,tilt:Math.sin(t*9+i)>0});});}
  this.seats.forEach((s,i)=>{const act=i===this.on&&q,x=this.seatX(i),joy=s.st==='joy'||over,sulk=s.p<0.3&&!act,up=!sulk&&!(s.sad>0)&&(!(this.hold&&act&&this.hold.m==='day'))&&!(act&&(this.st==='drop'||this.st==='late2'||this.fly))||joy;
   const hop=joy?Math.abs(Math.sin((over?t*7+i:s.joy*9)))*9:act&&s.joy>0?Math.sin(s.joy*12)*5:0,pump=up&&!act&&!joy?Math.round(Math.max(0,Math.sin(s.t*(3+4*(1-s.p))))*2):0;
   this.kid(c,s,x,this.dk+34+(1-ease(Math.max(0,s.pop)))*112-hop-pump+(sulk?4:0),{up,wide:joy||act&&talk&&this.rt.speaking>0&&Math.sin(t*16)>0||!act&&up&&s.p<0.6&&Math.sin(s.t*5)>0.4,tilt:Math.sin(s.t*(4+5*(1-s.p)))>0,flag:!joy&&s.kind!=='x'});});
  /* the long desk, and on it how patient each of them is */
  if(im){const y=this.dk,W=v.W-v.l;c.drawImage(im,0,548,268,69,438,y,268,69);if(W>706)for(let x=706;x<W;x+=80)c.drawImage(im,180,548,80,69,x,y,80,69);}
  if(!over)this.seats.forEach((s,i)=>{const a=i===this.on,x=this.seatX(i),p=a&&this.rt.turn?(S.left(this.rt)==null?1:S.left(this.rt)):s.p;if(s.pop<0.6)return;step(c,x-14,this.dk+10,28,28,INK);step(c,x-13,this.dk+11,26,26,a?'#ffd75e':'#f4e8c8');P.face(c,x-10+P.faceX(p,t),this.dk+14,s.sad>0?0.1:p,20/13);});
  /* Miss Ho behind her table */
  S.blob(c,58,this.H-4,24);S.host(c,'sw-ho',58,this.H+4-(over?Math.abs(Math.sin(t*6))*4:0),2,{talk:talk&&(!q||q.v===HO||!!this.reply),t});
  if(im){const y=this.tb,n=Math.max(0,8-this.flags.length);if(v.l>0)for(let x=-80;x>-v.l-80;x-=80)c.drawImage(im,0,628,80,65,x,y,80,65);c.drawImage(im,0,628,124,65,-20,y,124,65);
   for(let i=0;i<n;i++){const z=CLOTH[this.kids[7-i]],x=14+i*2.4,yy=y-27-(i*5)%7;R(c,x,yy,1.5,22,'#7a4424');if(i%2===0){R(c,x+1,yy-1,9,8,INK);R(c,x+1,yy,8,6,z[1]);R(c,x+1,yy,8,1.5,z[0]);}}
   c.drawImage(im,280,560,24,22,11,y-17,24,22);c.drawImage(im,312,548,24,32,76,y-26+(over?Math.round(Math.sin(t*22)*2):0),24,32);}};
 /* the line of flags that drops across the room at the end */
 g.bunting=function(c,t){
  if(this.rope==null)return;const v=this.rt.vw,e=this.rope,b=1-Math.pow(1-e,3)*Math.cos(e*9),fs=this.flags,n=Math.max(1,fs.length),x0=-v.l-4,W=v.W+8,yt=8+v.top,sag=20;const Y=x=>yt-60*(1-b)+Math.sin((x-x0)/W*3.1416)*sag+30;
  for(let x=Math.floor(x0);x<x0+W;x+=2)R(c,x,Math.round(Y(x)),2.4,2,INK);for(let x=Math.floor(x0);x<x0+W;x+=4)R(c,x,Math.round(Y(x)),2,1,'#f6e2ae');
  const nl=Math.ceil(n*0.42),nr=Math.max(1,n-nl);fs.forEach((f,i)=>{const x=i<nl?6+(178/nl)*(i+0.5)-14:366+(268/nr)*(i-nl+0.5)-14;this.flag(c,f,x,Y(x+14)-2,t+i,2.2,{cloth:true});});};
 g.draw=function(c,t){
  const rt=this.rt;this.backdrop(c);this.calendar(c,t);this.classroom(c,t);this.bunting(c,t);for(const b of this.bits)R(c,Math.round(b.x),Math.round(b.y),b.s,b.s,b.c);this.speech(c,t);
  const f=this.fly,h=this.hold;if(f){const k=ease(f.t/f.T),x=f.fx+(f.tx-f.fx)*k,y=f.fy+(f.ty-f.fy)*k-Math.sin(k*3.14)*(f.T>0.2?26:4);this.flag(c,f.f,x-14,y-12,t,2,{pole:26});}
  if(h&&h.m==='day'&&this.q&&h.d){const X=Math.round(h.hx),Y=Math.round(h.hy),s=TM.nth(h.d),z=textW(c,s,18)+34+16;panel(c,X-z/2,Y-32,z,33,'#fff3c4');this.flag(c,this.flagOf(this.q),X-z/2+8,Y-31,t,1.4,{cloth:true});text(c,s,X-z/2+42,Y-17,18,INK);}
  this.fin.draw(c);};
 /* a speech bubble with its tail under it: lines that fit, a time bar while the question runs, a speaker while it is only heard */
 const box=(g,c,s,o)=>{
  const Z=15,sp=textW(c,' ',Z),ls=[];if(s)s.forEach(part=>{let ln=null;part.split(' ').forEach(w=>{const z=textW(c,w,Z);if(!ln||ln.w+sp+z>o.max){ln={a:[],w:-sp};ls.push(ln);}ln.a.push(w);ln.w+=sp+z;});});
  const w=s?Math.max(56,...ls.map(l=>l.w+20)):72,h=(s?ls.length*18+9:36)+(o.p!=null?9:0),x=Math.round(Math.max(o.x0,Math.min(o.x1-w,o.tx-w/2))),y=Math.round(Math.max(43+g.rt.vw.top,o.y-7-h));
  panel(c,x,y,w,h,'#ffffff');for(let i=0;i<6;i++){R(c,o.tx-6+i,y+h-1.5+i,12-2*i,1.2,INK);if(i<5)R(c,o.tx-4.6+i,y+h-2+i,9.2-2*i,1.2,'#fff');}
  if(s)ls.forEach((l,j)=>text(c,l.a.join(' '),x+10,y+13+j*18,Z,o.ink||INK));else{c.save();c.translate(x+w/2-11,y+8);c.scale(2,2);P.speaker(c,0,0,g.rt.speaking>0,o.t);c.restore();}
  if(o.p!=null){const X=x+8,Y=y+h-14.5,W=w-16;step(c,X,Y,W,7,INK);R(c,X+1.5,Y+1.5,W-3,4,'#eadfc8');R(c,X+1.5,Y+1.5,(W-3)*o.p,4,o.p>0.5?'#46b07f':o.p>0.25?'#f2b632':'#d2483c');}
  g.rt.bubbles[s?'text':'listen']=(g.rt.bubbles[s?'text':'listen']|0)+1;};
 g.speech=function(c,t){
  const rt=this.rt,tu=rt.turn,q=this.q;if(rt.state!=='play')return;const hy=this.H-118,right=640+rt.vw.r-6,asking=q&&tu&&(this.st==='ask'||this.st==='drop'||this.st==='late'||this.st==='late2'),show=asking&&(this.help||rt.written(tu)),p=asking?S.left(rt):null;
  if(this.reply&&!(asking&&q.v===HO&&this.st==='late'))box(this,c,[this.reply.s],{x0:4-rt.vw.l,x1:108,max:84,tx:56,y:hy,t});
  else if(asking&&q.v===HO)box(this,c,show?q.parts:null,{x0:4-rt.vw.l,x1:108,max:84,tx:56,y:hy,t,p,ink:'#1f5f4a'});
  if(asking&&this.on>=0){const x=this.seatX(this.on);box(this,c,show?q.parts:null,{x0:442,x1:right,max:172,tx:x,y:this.dk-104-(q.kid%2?6:0),t,p,ink:'#1f5f4a'});}
  else if(this.kidSay){const all=this.kidSay.all,x=this.seatX(all?1:Math.max(0,this.on));box(this,c,[this.kidSay.s],{x0:442,x1:right,max:172,tx:x,y:this.dk-104,t});}};
 /* what the count in the top bar counts: flags */
 g.countPic=(c,x,y)=>{R(c,x+2,y+1,3,18,INK);R(c,x+3,y+2,1,16,'#e6b071');R(c,x+5,y+2,13,11,INK);R(c,x+5,y+3,12,9,'#d5493c');R(c,x+5,y+3,12,2,'#f09a86');R(c,x+5,y+10,12,2,'#8e2a24');};

 /* every line they can say, for the voice builder (tools/minigame-lines.js) */
 g.allLines=function(){const o=Object.values(SAY).map(s=>[HO,s]).concat(EVENT.map(e=>[HO,e.s]));KV.forEach((v,i)=>{TM.MONTH.forEach((n,m)=>o.push([v,inMonth(m)]));DATES.concat(LAST).forEach(d=>o.push([v,onDay(d)]));PARTY.forEach(p=>o.push([v,p.s]));Object.values(KID).forEach(s=>o.push([v,s]));FULL.forEach(f=>{if(f[2]===i)o.push([v,full(f[0],f[1])]);});});return o;};
 return g;
});
})();
