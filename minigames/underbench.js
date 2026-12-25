/* EnglishTown mini-game: Under the Bench (June, the waiting hall of the North Station, 1937). WHERE: people drop things in this
   hall every day, and Mr Gu has a list. The hall fills the screen and nearly everything in it can be moved.
   Half the finds are by ear: he says a place in two parts ("It's under the bench, next to the exit.") and she taps the exact spot.
   There are two benches, two bins, two boxes and two pillars, so one part is never enough. The thing she taps moves (a lid lifts,
   a hat hops, a pigeon flies up from behind the pillar, a cat runs out from under the bench); in the wrong place there is nothing,
   and he tells her which place that was ("That's on the bench.").
   The other half she tells: she can see something, Daniel can't, and asks "Where is it?" She builds the answer on the station's
   flap board: "It's" + "under" + "the bench". He goes exactly where she says. When there are two of them he asks "Which bench?".
   A wrong place or "It under the bench" is the English mistake (a heart, once a question). Any true answer counts.
   Before day 19 Mr Gu looks for the things with her himself; from then on Daniel does and Mr Gu sits in his window.
   Levels: 1 written; 2 written in the first half, more flaps; 3 voice only, at night: a torch lights one round of the hall (drag it).
   Pictures: tools/draft/june/underbench.py. Needs minigames.js, parts.js and stage.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,wood,plate,INK,GOLD,TEAL,RED}=P;
const A='assets/world/',C='assets/characters/',HALL=A+'june-underbench.png',BITS=A+'june-underbench-bits.png',HER='nar',GU='shgu',DAN='bf';
/* the movable things on the sheet: x, y, width, height (printed by underbench.py) */
const B={trolley:[0,0,136,93],case1:[137,0,48,48],case2:[186,0,48,48],box:[0,94,38,34],openA:[39,94,74,32],openB:[114,94,74,32],watch:[189,94,24,30],strawhat:[214,94,41,27],felthat:[0,129,41,27],bag:[42,129,31,26],glove:[74,129,23,25],book:[98,129,22,25],purse:[121,129,28,25],floornews:[150,129,55,23],button:[206,129,23,23],cap:[0,157,33,21],scarf:[34,157,27,21],lidA:[62,157,75,20],lidB:[138,157,75,20],ticket:[214,157,28,20],letter:[0,179,29,20],bird1:[30,179,26,20],bird2:[57,179,26,20],binlid:[84,179,34,19],seatnews:[119,179,46,18],key:[166,179,29,16]};
const LOST=['button','key','glove','ticket','watch','letter','purse','book','scarf','cap'];

/* ---------------- the places ----------------
   Everything is in the picture's own pixels (640 x 480). p1 how it is said; p2 which one (the first is said when it is shown);
   ok other true things to say about it; z where a tap counts; at the middle of the foot of a thing lying there; clip what hides part
   of it; go where someone stands to reach it */
const PT={in:'in',on:'on',under:'under',behind:'behind',nextto:'next to',infrontof:'in front of',between:'between',opposite:'opposite'},
 NT={bench:'the bench',clock:'the clock',entrance:'the entrance',exit:'the exit',bin:'the bin',bins:'the bins',trolley:'the trolley',box:'the box',cases:'the suitcases',pillar:'the pillar',window:'the window'};
const HS={
 aOn:{p1:'on bench',p2:['nextto entrance','nextto clock'],z:[110,186,210,238],at:[160,229],go:[196,300]},
 aUnder:{p1:'under bench',p2:['nextto entrance','nextto clock'],z:[106,238,212,269],at:[160,264],clip:[100,239,120,40],go:[196,304]},
 aFront:{p1:'infrontof bench',p2:['nextto entrance'],ok:['nextto clock'],z:[120,269,203,302],at:[162,292],go:[196,316]},
 bOn:{p1:'on bench',p2:['nextto exit'],ok:['nextto bin'],z:[430,186,530,238],at:[480,229],go:[444,300]},
 bUnder:{p1:'under bench',p2:['nextto exit'],ok:['nextto bin'],z:[426,238,532,269],at:[480,264],clip:[420,239,120,40],go:[444,304]},
 bFront:{p1:'infrontof bench',p2:['nextto exit'],ok:['nextto bin'],z:[485,262,540,295],at:[513,290],go:[466,300]},
 clockF:{p1:'infrontof clock',p2:[],ok:['nextto bin','nextto bench'],z:[204,262,248,298],at:[227,289],go:[262,312]},
 winF:{p1:'infrontof window',p2:['between bins'],z:[279,246,363,302],at:[321,284],go:[352,306]},
 binA:{p1:'in bin',p2:['nextto clock'],ok:['nextto window'],z:[245,212,279,264],at:[260,239],clip:[230,190,60,41],go:[290,296]},
 binB:{p1:'in bin',p2:['opposite clock'],ok:['nextto window','nextto bench'],z:[397,212,431,264],at:[414,239],clip:[380,190,60,41],go:[384,296]},
 pilA:{p1:'behind pillar',p2:['nextto entrance'],z:[0,160,48,276],at:[37,262],clip:[30,200,60,80],go:[70,306]},
 pilB:{p1:'behind pillar',p2:['nextto exit'],z:[594,160,640,276],at:[603,262],clip:[550,200,61,80],go:[570,306]},
 boxA:{p1:'in box',p2:['nextto cases'],front:1,z:[14,298,98,378],at:[56,350],clip:[0,280,120,59],go:[92,386]},
 boxB:{p1:'in box',p2:['nextto trolley'],front:1,z:[542,298,628,378],at:[584,350],clip:[530,280,110,59],go:[544,386]},
 cases:{p1:'between cases',p2:['opposite trolley','nextto box'],ok:['nextto cases'],front:1,z:[99,318,242,378],at:[170,372],go:[222,390]},
 tOn:{p1:'on trolley',p2:['opposite cases','nextto box'],front:1,z:[484,295,532,323],at:[504,330],go:[526,388]},
 tUnder:{p1:'under trolley',p2:['nextto box','opposite cases'],front:1,z:[394,323,536,378],at:[464,373],go:[500,390]},
 tBehind:{p1:'behind trolley',p2:['nextto box','opposite cases'],front:1,z:[450,270,484,323],at:[467,335],go:[432,388]}};
/* on the cases that lie on the trolley: also "on the trolley" */
const MORE=[['tOn',[394,276,450,323]]],ORDER=['boxA','boxB','cases','tOn','tBehind','tUnder','clockF','aFront','bFront','winF','binA','binB','aUnder','bUnder','aOn','bOn','pilA','pilB'];
ORDER.forEach(k=>{const h=HS[k];h.id=k;h.w1=h.p1.split(' ')[0];h.n1=h.p1.split(' ')[1];h.all=[h.p1].concat(h.p2,h.ok||[]);});
const say=f=>{const a=f.split(' ');return PT[a[0]]+' '+NT[a[1]];},cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const P1=[],P2=[];ORDER.forEach(k=>{if(P1.indexOf(HS[k].p1)<0)P1.push(HS[k].p1);HS[k].p2.forEach(p=>{if(P2.indexOf(p)<0)P2.push(p);});});
const TWIN={bench:'Which bench?',bin:'Which bin?',box:'Which box?',pillar:'Which pillar?'};
const SAY={hi:'People drop things here every day. Can you help me look?',night:"It's dark now. Take my torch.",end:'You have good eyes! Thank you!',here:'Look! Here it is!'},
 ASK={where:'Where is it?',none:"It's not here!",cant:"I can't look there!",sorry:'Sorry?',got:'I see it! Thank you!'};
/* words that are easy to mix up with the right one */
const NEAR={in:['on','under','behind'],on:['in','under','infrontof'],under:['in','on','behind'],behind:['infrontof','in','nextto'],infrontof:['behind','nextto','in'],between:['behind','in','opposite'],nextto:['opposite','behind','infrontof'],opposite:['nextto','behind','between']};

MiniGames.titles.underbench='Under the Bench';
MiniGames.register('underbench',function(){
 const g={view:{minH:288},cfg:{warm:2,rush:2},rulebook:true,controls:'tap',clock:[0,24,21,22],minWords:4,maxWords:8,title:'UNDER THE BENCH',capX:374,outro:true,voice:GU,
  card:{host:'Mr Gu',face:'assets/characters/face-shgu.png',who:GU,goal:'Listen for the place and tap it. Then tell Daniel where to look.'}};
 g.makeWords=function(list,ctx,opts){const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;const d=ctx&&+ctx.day||0;this.withGu=d>0&&d<19;
  this.card={host:'Mr Gu',face:C+'face-shgu.png',who:GU,goal:this.withGu?'Listen for the place and tap it. Then tell Mr Gu where to look.':'Listen for the place and tap it. Then tell Daniel where to look.'};
  const use=lv<2?['in','on','under','behind','nextto','infrontof']:Object.keys(PT);const ws=S.take(list,ctx,{only:w=>use.indexOf(w.id)>=0,n:use.length,month:6});use.forEach(id=>{if(ws.length<use.length&&!ws.some(w=>w.id===id)&&!S.word(id))ws.push({id,t:PT[id],isNew:false,draw:S.hearIcon});});/* June's words not loaded (a check of the game alone) */
  const nw=Math.min(2,ws.filter(w=>w.isNew!==false).length);this.cfg={warm:2-nw,rush:[0,2,3,4][lv]};return ws;};
 g.init=function(rt){this.rt=rt;const SH=window.SH||{},her=(SH.costume&&SH.costume.her)||'shher';this.her=/^sh/.test(her)?her:'shher';this.man=this.withGu?'shgu':(SH.costume&&SH.costume.him)||'shhim';this.av=this.withGu?GU:DAN;
  S.preload([HALL,BITS,C+'char-shsix-walk.png',C+'char-shman1-walk.png',C+'char-shlady1-walk.png',C+'face-shgu.png'].concat(...[this.her,this.man,'shgu'].map(S.hostPics)));
  this.op={};this.got=[];this.used={};this.usedN=0;this.lost=shuffle(LOST.slice());this.ph='gap';this.w=0.4;this.h=null;this.mode='';this.talk=null;this.cam=0;this.camW=0;this.act=0;this.turns=0;this.fly=null;this.fin=new S.Finger(this);
  this.pp={her:{x:286,y:392,hx:286,hy:392},man:{x:356,y:392,hx:356,hy:392}};this.birds=[];this.cat=null;this.six=null;this.dust=[];this.tiles=[];this.slots=[];this.panelK=0;this.tor={x:320,y:300,tx:320,ty:300};this.dark=this.level>2?0.84:0;this.pen=0;this.passT=2;this.pass=null;this.near=null;this.tag=null;this.nod=0;this.shake=0;this.tellN=0;this.onView(rt.vw);};
 g.begin=function(){this.talk={by:'gu',s:this.level>2?SAY.night:SAY.hi,all:1};S.speak(this.rt,[[GU,this.talk.s]]);this.ph='talk';this.w=0.2;this.then=()=>{this.talk=null;this.turnOn();};};
 /* the picture is 480 high: a phone sees the part between the signs over the doors and the front of the hall */
 g.onView=function(v){const H=v.H,big=this.big=H>420;this.fl=Math.round(H-v.bot);this.dy=Math.round(H<360?420-H:Math.max(0,(480-H)/2));this.sh=big?64:46;this.th=big?124:90;this.sy=this.fl-this.sh;this.fz=big?20:17;this.tileH=big?46:38;this.place(true);};
 g.oy=function(){return this.dy+Math.round(this.cam);};
 g.where=function(){return this.withGu?this.pp.man:{x:320,y:262};};

 /* ---------- a question: every other one she tells ---------- */
 g.choose=function(id,tell){const c=ORDER.map(k=>HS[k]).filter(h=>{const p2=h.p2.map(p=>p.split(' ')[0]);return tell?h.w1===id||(TWIN[h.n1]&&p2.indexOf(id)>=0):h.w1===id||p2.indexOf(id)>=0;});
  const l=c.length?c:ORDER.map(k=>HS[k]);let best=null,bs=99;for(const h of shuffle(l.slice())){const s=(this.used[h.id]||0)*4+(this.lastN===h.n1?2:0)+(h===this.h?9:0);if(s<bs){bs=s;best=h;}}return best;};
 g.turnOn=function(){const rt=this.rt,t=rt.nextTurn();if(!t){this.finish();return;}
  this.closeAll();if(!t.demo)this.turns++;const tell=!t.demo&&this.turns%2===0;this.demo=!!t.demo;this.nth=(this.nth||0)+1;
  const id=t.word.id,h=this.h=this.choose(id,tell);this.used[h.id]=(this.used[h.id]||0)+1;this.lastN=h.n1;this.item=this.lost[this.nth%this.lost.length];this.tries=0;this.show=0;this.act=0;this.talk=null;this.near=null;this.mode=tell?'tell':'look';this.herSay=this.half=null;
  /* the second half of the place: the word she is asked about when it is there */
  this.p2=h.p2.find(p=>p.split(' ')[0]===id)||h.p2[0]||null;
  if(this.turns===3)this.six={x:690,t:0};
  if(tell)this.askWhere(id);else{this.ph='look';this.camW=0;this.panelW=0;this.tag={t:0};this.sayPlace(t.slow||rt.dir.slow);if(this.dark&&!t.demo&&!this.told){this.told=1;S.toast(this,'Move the light, then tap.',2.6);}}};
 g.lines=function(){const o=["It's "+say(this.h.p1)+(this.p2?',':'.')];if(this.p2)o.push(say(this.p2)+'.');return o;};
 g.sayPlace=function(slow){const l=[[GU,"It's "+say(this.h.p1)+'.']];if(this.p2)l.push([GU,cap(say(this.p2))+'.']);this.nod=0.3;S.speak(this.rt,l,slow);};
 g.live=function(){const rt=this.rt,t=rt.turn;return (this.ph==='look'||this.ph==='build')&&!!t&&!t.done&&!(rt.lockT>0);};
 g.wait=function(ph,w,then){this.ph=ph;this.w=w;this.then=then;};
 g.onHear=function(){if(this.ph==='look'){this.talk=null;this.sayPlace(this.rt.dir.slow);}else if(this.ph==='build'){const s=this.askS;this.askSay(s);}};
 g.onHint=function(){if(!this.live())return;this.rt.hint();this.show=3;if(this.ph==='build'){const i=this.slots.findIndex((s,j)=>!s||s.s!==this.want[j]);if(i>=0){this.slots.forEach((s,j)=>{if(s&&j>=i&&!s.fix)this.slots[j]=null;});const t=this.tiles.find(q=>q.s===this.want[i]&&this.slots.indexOf(q)<0);if(t){this.slots[i]=t;Sound.place();this.place();this.full();}}}};

 /* ---------- by ear: she taps the place ---------- */
 g.spotAt=function(x,y){const py=y+this.oy(),inn=(z,m)=>x>=z[0]-m&&x<=z[2]+m&&py>=z[1]-m&&py<=z[3]+m;if(y>=this.sy)return null;for(const m of[0,5]){for(const k of ORDER)if(inn(HS[k].z,m))return HS[k];for(const q of MORE)if(inn(q[1],m))return HS[q[0]];}return null;};
 g.fits=function(h){return h.p1===this.h.p1&&(!this.p2||h.all.indexOf(this.p2)>=0);};
 g.look=function(h){const rt=this.rt,t=rt.turn;if(this.ph!=='look'||!this.live())return;const oy=this.oy(),x=(h.z[0]+h.z[2])/2,y=h.at[1]-oy+14;this.plate=null;this._tt=0;this.run('her',h);this.open(h);
  if(this.fits(h)){this.h=h;this.near=h;rt.fxRight(x,y);if(t.special)rt.fxHearts(x,y-8);rt.endTurn();this.talk={by:'gu',l:this.lines(),all:1,ok:1};this.wait('grab',0.5,()=>this.collect());return;}
  rt.fxWrong(x,y);if(!t.missed)rt.markMiss();this.tries++;if(this.tries>1)this.show=3;this.puff(h.at[0],h.at[1]);
  /* he says which place that was: the half that is wrong */
  const f=h.p1!==this.h.p1?h.p1:(h.p2[0]||h.p1);this.plate={h,s:say(h.p1)+(h.p1===this.h.p1&&h.p2[0]?', '+say(h.p2[0]):''),t:2.6};this.talk={by:'gu',s:"That's "+say(f)+'.',all:1};this.nod=0.3;S.speak(rt,[[GU,"That's "+say(f)+'.']]);
  this.wait('oops',0.5,()=>{this.close(h);this.talk=null;this.ph='look';this.act=0;this.sayPlace(true);});};
 /* what she found flies to the row at the bottom */
 g.collect=function(){const h=this.h,q=this.slotAt(this.got.length);this.fly={n:this.item,x:h.at[0],y:h.at[1]-14-this.oy(),tx:q.x,ty:q.y,t:0};this.near=null;Sound.pick();this.panelW=0;this.wait('fly',0.35,()=>{this.after();});};
 g.after=function(){this.tag=null;this.talk=null;this.wait('gap',0.25,()=>this.turnOn());};
 g.slotAt=function(i){const n=this.nSlots(),w=Math.min(37,196/n);return {x:634-w*n+w*(i+0.5),y:this.sy+this.sh/2+1,w};};
 g.nSlots=function(){const p=this.rt.plan();return Math.max(5,Math.min(10,Math.max(p.n||5,this.got.length)));};

 /* ---------- telling: Daniel asks, she builds the answer ---------- */
 g.askWhere=function(id){const h=this.h,rt=this.rt,two=TWIN[h.n1]&&h.p2.length;this.tellN++;this.open(h);this.near=h;this.panelW=1;this.tag=null;this.camW=this.wantCam();this.tor.tx=h.at[0];this.tor.ty=h.at[1]-10;
  /* "next to" and "opposite" only tell two of the same apart, so she says the first half and he asks which one */
  this.part=1;this.second=!!two&&(this.level>1||h.w1!==id);this.p2=h.p2.find(p=>p.split(' ')[0]===id)||h.p2[0]||null;
  if(this.level<2&&h.w1!==id&&two){this.part=2;this.askS=ASK.where;this.askSay(ASK.where,[[HER,"It's "+say(h.p1)+'.'],[this.av,TWIN[h.n1]]]);this.askS=TWIN[h.n1];this.half=this.herSay="It's "+say(h.p1)+'.';this.deal();}
  else{this.askS=ASK.where;this.askSay(ASK.where);this.deal();}
  S.moreTime(rt.turn,1.35);this.ph='build';if(this.tellN===1)S.toast(this,'Tell '+(this.withGu?'him':'Daniel')+' where it is!',2.4);};
 g.askSay=function(s,more){this.talk={by:'man',s:more?more[more.length-1][1]:s};this.nodM=0.3;S.speak(this.rt,[[this.av,s]].concat(more||[]),this.rt.dir.slow);};
 g.wantCam=function(){const h=this.h,top=this.fl-this.th;return Math.max(0,h.at[1]+(h.front?8:14)-this.dy-top);};
 g.deal=function(){const h=this.h,lv=this.level,p=(this.part===1?h.p1:this.p2).split(' '),right=[PT[p[0]],NT[p[1]]],its=this.part===1;this.want=its?["It's"].concat(right):right;
  const okP=q=>h.all.some(f=>f.split(' ')[0]===q),nTile=its?[0,1,2,2][lv]:[0,2,2,2][lv];
  let pr=NEAR[p[0]].filter(q=>!(q==='nextto'&&okP(q))).slice(0,nTile);if(its&&p[0]!=='in'&&pr.indexOf('in')<0)pr[pr.length-1]='in';
  const nn=shuffle((its?['bench','bin','box','clock','trolley','window','pillar']:['clock','entrance','exit','window','trolley']).filter(n=>n!==p[1]&&!(h.n1===n)&&!(p[0]==='between'))).slice(0,lv>2&&its?2:lv>2||!its?2:1);
  const w=right.concat(pr.map(q=>PT[q]),nn.map(n=>NT[n]));if(its&&lv>1)w.push("It's",'It');else if(its)w.push("It's",'It');
  this.tiles=shuffle(w).map((s,i)=>({s,i,x:320,y:this.fl+20,late:0.1+i*0.06}));this.slots=this.want.map(()=>null);this.place(true);this.tiles.forEach(t=>{t.y=this.fl+30;});
  if(its&&lv<2&&this.tellN===1){const t=this.tiles.find(q=>q.s==="It's");t.fix=1;t.late=0;this.slots[0]=t;this.tiles=this.tiles.filter(q=>q.s!=='It');this.place();}};
 g.tw=function(s,z,pd){return Math.max(44,textW(this.rt.c,s,z)+pd);};
 g.place=function(now){if(!this.tiles||!this.rt)return;const top=this.fl-this.th,row=this.tiles.filter(t=>!t.fix),n=row.length;if(!n)return;let gap=8,z=this.fz,pd=24,tot=0;for(const q of[[this.fz,24],[16,22],[16,18],[15,16],[14,14]]){z=q[0];pd=q[1];tot=row.reduce((a,t)=>a+this.tw(t.s,z,pd),0);gap=Math.min(14,(622-tot)/Math.max(1,n-1));if(gap>=7)break;}this.tz=z;
  let x=320-(tot+gap*(n-1))/2;const by=Math.round(top+this.th-this.tileH-7);for(const t of this.tiles)t.w=this.tw(t.s,z,pd);for(const t of row){t.hx=Math.round(x);t.hy=by;x+=t.w+gap;}
  /* the board above them: one window for each word of the answer */
  const ws=this.slots.map((s,i)=>s?s.w:this.want&&this.want[i]==="It's"?this.tw("It's",z,pd):this.want&&/^the /.test(this.want[i])?this.tw('the suitcases',z,pd-8):this.tw('in front of',z,pd-8)),sum=ws.reduce((a,b)=>a+b+6,-6);let sx=Math.round(320-sum/2);this.sb=ws.map(w=>{const b={x:sx,y:top+6,w,h:this.tileH-3};sx+=w+6;return b;});
  for(const t of this.tiles){const i=this.slots.indexOf(t);if(i>=0){t.tx=this.sb[i].x;t.ty=this.sb[i].y;}else{t.tx=t.hx;t.ty=t.hy;}if(now){t.x=t.tx;t.y=t.ty;}}};
 g.tap=function(t){if(!this.live()||this.ph!=='build'||t.fix)return;const i=this.slots.indexOf(t);if(i>=0){this.slots[i]=null;Sound.pop();this.place();return;}const k=this.slots.indexOf(null);if(k<0)return;this.slots[k]=t;this.show=0;Sound.place();Sound.tone(300+k*60,0.05,'square',0.02);this.place();this.full();};
 g.full=function(){if(this.slots.indexOf(null)>=0)return;this.wait('ready',0.28,()=>this.answer());};
 g.unfull=function(){this.slots.forEach((s,j)=>{if(s&&!s.fix&&s.s!==this.want[j])this.slots[j]=null;});let gap=false;this.slots.forEach((s,j)=>{if(!s)gap=true;else if(gap&&!s.fix)this.slots[j]=null;});this.place();};
 /* what her words mean: a true place, another place in the hall, no place at all, or no sentence */
 g.judge=function(){const w=this.slots.map(s=>s.s),pid=Object.keys(PT),nid=Object.keys(NT);let q=w;if(this.part===1){if(w[0]!=="It's")return {r:'bad'};q=w.slice(1);}
  const p=pid.find(k=>PT[k]===q[0]),n=nid.find(k=>NT[k]===q[1]);if(!p||!n)return {r:'bad'};const f=p+' '+n;if(this.h.all.indexOf(f)>=0&&!(this.part===2&&f===this.h.p1))return {r:'right',f};
  let o=null;if(this.part===1){const l=ORDER.map(k=>HS[k]).filter(h=>h.p1===f);o=l.find(h=>h.id[0]===this.h.id[0])||l[0];}else o=ORDER.map(k=>HS[k]).find(h=>h.p1===this.h.p1&&h.all.indexOf(f)>=0&&h!==this.h);return {r:o?'other':'none',f,h:o};};
 g.answer=function(){const rt=this.rt,t=rt.turn,v=this.judge(),sb=this.sb[1]||this.sb[0],cx=sb.x+sb.w/2,cy=sb.y+10;if(t.done)return;
  if(v.r==='bad'){this.miss(cx,cy,ASK.sorry);return;}
  const line=this.part===1?"It's "+say(v.f)+'.':cap(say(v.f))+'.',known=(this.part===1?P1:P2).indexOf(v.f)>=0;this.herSay=line;this.talk=null;if(known)S.speak(rt,[[HER,line]]);else{Sound.pick();rt.talkT=0.5;}
  this.wait('ask',0.05,()=>{this.herSay=null;
   if(v.r==='right'){if(this.part===1&&this.second){Sound.right?Sound.right():Sound.place();this.part=2;this.askS=TWIN[this.h.n1];this.askSay(this.askS);this.half=this.herSay=line;this.deal();this.ph='build';this.act=0;return;}
    rt.fxRight(this.h.at[0],this.h.at[1]-this.oy()-14);if(t.special)rt.fxHearts(this.h.at[0],this.h.at[1]-this.oy()-16);rt.endTurn();this.herSay=line;this._tt=0;this.run('man',this.h);this.talk={by:'man',s:ASK.got,all:1};S.speak(rt,[[this.av,ASK.got]]);this.wait('grab',0.25,()=>this.collect());return;}
   if(v.r==='none'){this.miss(cx,cy,ASK.cant);return;}
   /* he goes exactly where she said, and there is nothing there */
   this.run('man',v.h);this.wait('there',0.45,()=>{this.open(v.h);this.puff(v.h.at[0],v.h.at[1]);this.plate={h:v.h,s:say(v.f),t:2.2};this.miss(v.h.at[0],v.h.at[1]-this.oy()+14,ASK.none,v.h);});});};
 g.miss=function(x,y,s,h){const rt=this.rt;rt.fxWrong(x,y);if(!rt.turn.missed)rt.markMiss();this.tries++;if(this.tries>1)this.show=3;this.shake=0.6;this.bad=1;this.talk={by:'man',s,all:1};this.nodM=0.3;S.speak(rt,[[this.av,s]]);
  this.wait('oops',0.55,()=>{if(h)this.close(h);this.bad=0;this.unfull();this.herSay=this.part===2?this.half:null;this.talk={by:'man',s:this.askS};this.ph='build';this.act=0;});};
 g.onTimeUp=function(turn){const rt=this.rt,h=this.h;this.show=0;this.near=h;this.open(h);this.bad=0;rt.endTurn(turn);
  if(this.mode==='look'){this.talk={by:'gu',l:this.lines(),all:1};S.speak(rt,[[GU,SAY.here],[GU,"It's "+say(h.p1)+'.']].concat(this.p2?[[GU,cap(say(this.p2))+'.']]:[]));this.tor.tx=h.at[0];this.tor.ty=h.at[1]-10;}
  else{this.slots=this.want.map(s=>this.tiles.find(t=>t.s===s));this.place();S.speak(rt,[[HER,this.part===1?"It's "+say(h.p1)+'.':cap(say(this.p2))+'.']],true);}
  this.wait('talk',1,()=>{this.near=null;this.panelW=0;this.camW=0;this.tag=null;this.talk=null;this.wait('gap',0.3,()=>this.turnOn());});};
 g.finish=function(){if(this.over)return;this.over=true;this.closeAll();this.panelW=0;this.camW=0;this.h=null;this.mode='';this.tag=null;this.dark=this.dark?0.35:0;this.got.forEach((n,i)=>{const q=this.slotAt(i);this.rt.fxHearts(q.x,q.y-8);});this.talk={by:'gu',s:SAY.end,all:1};this.nod=0.3;S.speak(this.rt,[[GU,SAY.end]]);Sound.tone(740,0.7,'sine',0.05);Sound.tone(988,0.9,'sine',0.045,null,0.15);this.wait('talk',0.8,()=>this.rt.endRound());};

 /* ---------- things that move ---------- */
 g.open=function(h){const o=this.op[h.id]=this.op[h.id]||{k:0};if(o.on)return;o.on=true;
  if(/^pil|tBehind/.test(h.id)){this.birds.push({x:h.at[0],y:h.at[1]-26,vx:(h.at[0]<320?1:-1)*(60+Math.random()*50),t:0,id:h.id});for(let i=0;i<5;i++)Sound.tone(260+i*14,0.04,'triangle',0.05,null,i*0.07);}
  else if(/Under/.test(h.id)&&h.id!=='tUnder'&&!this.cat&&this.catAt===h.id){this.cat={x:h.at[0],y:h.at[1]+4,d:h.at[0]<320?-1:1,t:0};this.catAt=null;Sound.tone(620,0.12,'sine',0.05);Sound.tone(480,0.2,'sine',0.05,null,0.1);}
  else if(/^b(in|ox)/.test(h.id)){Sound.tone(180,0.1,'square',0.03);Sound.tone(240,0.12,'square',0.025,null,0.08);}else Sound.tone(420,0.08,'triangle',0.05);};
 g.close=function(h){const o=this.op[h.id];if(o)o.on=false;};
 g.closeAll=function(){for(const k in this.op)this.op[k].on=false;if(!this.cat&&!this.catAt)this.catAt=pick(['aUnder','bUnder']);};
 g.puff=function(x,y){for(let i=0;i<7;i++)this.dust.push({x:x+L.rnd(-12,12),y:y-L.rnd(0,8),vx:L.rnd(-26,26),r:2+Math.random()*3,t:0});};
 g.run=function(k,h){const p=this.pp[k];p.gx=h.go[0];p.gy=Math.max(h.go[1],330)+ (h.front?0:-18);p.back=1.1;};

 /* ---------- her fingers ---------- */
 g.tileAt=function(x,y){for(const t of this.tiles)if(!(t.late>0)&&x>=t.x-4&&x<=t.x+t.w+4&&y>=t.y-4&&y<=t.y+this.tileH+7)return t;return null;};
 g.onDown=function(x,y){if(!this.live())return false;if(this.ph==='build'){const t=this.tileAt(x,y);if(!t)return false;this.tap(t);return true;}
  if(this.dark){if(y>=this.sy)return false;const T=this.tor,py=y+this.oy();this.held={sx:x,sy:y,near:Math.hypot(T.x-x,T.y-py)<58};T.tx=x;T.ty=py;return true;}
  const h=this.spotAt(x,y);if(!h)return false;this.look(h);return true;};
 g.onMove=function(x,y){const h=this.held;if(!h)return;if(Math.hypot(x-h.sx,y-h.sy)>9)h.far=true;this.tor.tx=x;this.tor.ty=Math.min(y,this.sy-6)+this.oy();};
 g.onUp=function(x,y,cancel){const h=this.held;this.held=null;if(!h||cancel||h.far||!h.near||this.ph!=='look')return;const s=this.spotAt(x,y);if(s)this.look(s);};
 g.targets=function(){if(!this.live())return [];if(this.ph==='build')return this.tiles.filter(t=>!t.fix).map(t=>({id:'t'+t.i,x:t.tx,y:t.ty,w:t.w,h:this.tileH}));const oy=this.oy();return ORDER.map(k=>{const z=HS[k].z;return {id:k,x:z[0],y:Math.max(40,z[1]-oy),w:z[2]-z[0],h:z[3]-Math.max(z[1],40+oy)};});};
 g.pick=function(id){if(!this.live())return;if(this.ph==='build'){const t=this.tiles.find(o=>'t'+o.i===id);if(t)this.tap(t);}else if(HS[id]){this.tor.tx=HS[id].at[0];this.tor.ty=HS[id].at[1]-8;this.look(HS[id]);}};

 /* ---------- the clockwork ---------- */
 g.left=function(){const l=S.left(this.rt);return l==null?1:l;};
 g.update=function(dt){const rt=this.rt,sp=Math.max(0.9,rt.speed()),ez=k=>1-Math.pow(k,dt);S.toastStep(this,dt);for(const k of['nod','nodM','shake'])if(this[k]>0)this[k]-=dt;if(this.show>0)this.show-=dt*0.5;if(this.plate){this.plate.t-=dt;if(this.plate.t<=0)this.plate=null;}
  this.cam+=((this.camW||0)-this.cam)*ez(0.002);this.panelK+=((this.panelW||0)-this.panelK)*ez(0.0006);
  const lf=/look|build/.test(this.ph)?this.left():1;this.pen+=dt*(lf<0.25?11:lf<0.5?7:4);if(lf<0.25&&(this.tk=(this.tk||0)-dt)<=0){this.tk=0.4;Sound.tone(900,0.03,'square',0.02);}
  for(const k in this.op){const o=this.op[k];o.k=Math.max(0,Math.min(1,o.k+(o.on?dt*6:-dt*4)));}
  if(this.tag)this.tag.t=Math.min(1,this.tag.t+dt*4);
  for(const t of this.tiles){if(t.late>0){t.late-=dt;continue;}t.x+=(t.tx-t.x)*ez(0.00005);t.y+=(t.ty-t.y)*ez(0.00005);}
  for(const k in this.pp){const p=this.pp[k],tx=p.gx==null?p.hx:p.gx,ty=p.gx==null?p.hy:p.gy,d=Math.hypot(tx-p.x,ty-p.y),v=dt*(p.gx==null?300:520);p.mv=d>2;if(d>v){p.dx=(tx-p.x)/d;p.x+=p.dx*v;p.y+=(ty-p.y)/d*v;p.st=(p.st||0)+v;}else{p.x=tx;p.y=ty;if(p.gx!=null){p.back-=dt;if(p.back<=0)p.gx=null;}}}
  for(const b of this.birds){b.t+=dt;b.x+=b.vx*dt;b.y-=(70+b.t*150)*dt;}this.birds=this.birds.filter(b=>b.t<2.4);
  if(this.cat){const q=this.cat;q.t+=dt;q.x+=q.d*dt*230;q.y+=dt*10;if(q.x<-50||q.x>690)this.cat=null;}
  if(this.six){const q=this.six;q.t+=dt;q.x-=dt*330;if(Math.floor(q.t*7)!==q.s){q.s=Math.floor(q.t*7);Sound.tone(190,0.03,'triangle',0.03);}if(q.x<-60)this.six=null;}
  this.passT-=dt;if(this.passT<=0&&!this.pass){this.pass={d:Math.random()<0.5?0:1,x:0,w:pick(['shman1','shlady1'])};}if(this.pass){this.pass.x+=dt*22;if(this.pass.x>80){this.pass=null;this.passT=1+Math.random()*2.5;}}
  for(const p of this.dust){p.t+=dt;p.x+=p.vx*dt;p.y-=14*dt;p.r+=5*dt;}this.dust=this.dust.filter(p=>p.t<0.7);
  if(this.fly){const f=this.fly;f.t+=dt;if(f.t>=0.6){if(!this.demo)this.got.push(f.n);this.fly=null;this.bump=0.4;Sound.place();}}if(this.bump>0)this.bump-=dt;
  const T=this.tor;if(rt.selId&&HS[rt.selId]&&this.ph==='look'&&L.keysHints()&&!this.held){T.tx=HS[rt.selId].at[0];T.ty=HS[rt.selId].at[1]-10;}T.x+=(T.tx-T.x)*ez(0.0001);T.y+=(T.ty-T.y)*ez(0.0001);
  /* while people talk and walk, the clock of the question stands still */
  if(/^(talk|ask|oops|there|ready|grab|fly)$/.test(this.ph)&&rt.turn&&!rt.turn.done&&!(rt.talkT>0.05))rt.talkT=0.05;
  if(/^(gap|talk|ask|oops|there|ready|grab|fly)$/.test(this.ph)&&!(rt.talkT>0.06&&this.ph!=='gap')&&!this.fly){if(this.ph!=='there'||!this.pp.man.mv){this.w-=dt*sp;if(this.w<=0){const f=this.then;this.then=null;if(f)f();else if(this.ph==='gap')this.turnOn();}}}
  this.auto(dt);this.fin.step(dt);};
 /* self-play: the same taps she would use */
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(f.busy()||rt.talkT>0||!this.live())return;const demo=!!rt.turn.demo;this.act+=dt;if(this.act<(demo?0.5:0.25))return;
  const bad=()=>!!(rt.auto&&rt.err&&!demo&&Math.random()<rt.err);
  if(Math.abs(this.cam-(this.camW||0))>1)return;
  if(this.ph==='look'){this.act=0;let h=this.h;if(this.aim===undefined||this.aimT!==rt.turn||this.aimN!==this.tries){this.aimT=rt.turn;this.aimN=this.tries;this.aim=bad()?pick(ORDER.map(k=>HS[k]).filter(o=>!this.fits(o)&&(o.n1===h.n1||Math.random()<0.3))):h;}h=this.aim||h;
   const x=/^t/.test(h.id)||/^b(in|ox)/.test(h.id)?(h.z[0]+h.z[2])/2:h.at[0],y=(h.z[1]+h.z[3])/2-this.oy();
   if(this.dark&&Math.hypot(this.tor.x-x,this.tor.y-(y+this.oy()))>40){f.x=this.tor.x;f.y=this.tor.y-this.oy();f.go([[f.x,f.y,0.05],[x,y,0.15]],null,demo?340:560);return;}
   f.go([[x,y,demo?0.25:0.1]],null,demo?340:620);return;}
  if(this.tiles.some(t=>t.late>0))return;this.act=0;const i=this.slots.indexOf(null);if(i<0)return;
  let t=null;if(i===(this.part===1?1:0)&&bad())t=pick(this.tiles.filter(q=>this.slots.indexOf(q)<0&&q.s!==this.want[i]&&!/^(the|It)/.test(q.s)));if(!t)t=this.tiles.find(q=>q.s===this.want[i]&&this.slots.indexOf(q)<0);if(t)f.go([[t.tx+t.w/2,t.ty+this.tileH/2,0.06]],null,760);};

 /* ---------- the picture ---------- */
 const bit=(c,n,x,y,o)=>{const b=B[n],im=pic(BITS);if(!im)return;c.imageSmoothingEnabled=false;if(o){const z=o.z||1;c.save();c.translate(Math.round(x+b[2]/2),Math.round(y+b[3]/2));if(o.r)c.rotate(o.r);c.scale(o.flip?-z:z,z);c.drawImage(im,b[0],b[1],b[2],b[3],-b[2]/2,-b[3]/2,b[2],b[3]);c.restore();}else c.drawImage(im,b[0],b[1],b[2],b[3],Math.round(x),Math.round(y),b[2],b[3]);};
 const disc=(c,x,y,r,f)=>{c.fillStyle=f;for(let j=-r;j<r;j++){const w=Math.round(Math.sqrt(r*r-(j+0.5)*(j+0.5)));c.fillRect(x-w,y+j,w*2,1);}};
 /* a thing that hops up out of the way when she touches it, and sways there */
 g.hop=function(c,n,x,y,id,dx,dy,rot,flip){const k=(this.op[id]||{k:0}).k,e=k*k*(3-2*k),b=B[n];if(k<0.98||dy>-40){c.globalAlpha=0.25*(1-e*0.5);R(c,x+3,y+b[3]-3,b[2]-4,4,'#2a1206');c.globalAlpha=1;}
  if(!e){bit(c,n,x,y);return;}bit(c,n,x+dx*e,y+dy*e+Math.sin(this.rt.t*3+x)*1.5*e,{r:rot*e+Math.sin(this.rt.t*4+x)*0.05*e,flip});};
 /* the thing lying in its place, half hidden by what it is in or behind */
 g.thing=function(c,id){const h=this.near;if(!h||h.id!==id||this.fly&&this.fly.t>=0)return;const b=B[this.item],k=(this.op[id]||{k:0}).k;if(k<0.25)return;const up=Math.min(1,(k-0.25)/0.6),y=h.at[1]-b[3]*(0.4+0.6*up)-Math.abs(Math.sin(this.rt.t*4))*3*(this.mode==='tell'?1:0.5);
  c.save();if(h.clip){c.beginPath();c.rect(h.clip[0],h.clip[1],h.clip[2],h.clip[3]);c.clip();}bit(c,this.item,h.at[0]-b[2]/2,y);c.restore();};
 g.person=function(c,who,p,talk,t){const k=2,mv=p.mv,row=mv?(Math.abs(p.dx)>0.35?(p.dx<0?1:2):(p.gx==null?0:3)):0,fr=mv?Math.floor((p.st||0)/20)%4:0;S.blob(c,p.x,p.y-3,20,0.3);S.host(c,who,p.x,p.y,k,{talk:talk&&!mv,t,row:p.gx!=null&&!mv?3:row,fr});};
 g.draw=function(c,t){const rt=this.rt,v=rt.vw,oy=this.oy(),l=-v.l,W=Math.ceil(v.W)+1,fl=this.fl,turn=rt.turn,im=pic(HALL),k=id=>(this.op[id]||{k:0}).k,sp=rt.talkT>0;
  R(c,l,-2,W,v.H+4,'#c9b08c');c.save();c.translate(0,-oy);
  if(im){c.drawImage(im,0,0);if(v.l>0||W>640+v.l){c.save();c.scale(-1,1);c.drawImage(im,0,0);c.drawImage(im,-1280,0);c.restore();}if(oy+v.H>480){c.save();c.scale(1,-1);c.drawImage(im,0,-960);c.restore();}}
  /* people going by behind the glass of the doors */
  if(this.pass){const q=this.pass,x0=q.d?546:54;c.save();c.beginPath();c.rect(x0,204,18,28);c.rect(x0+22,204,18,28);c.clip();c.globalAlpha=0.55;c.drawImage(pic(C+'char-'+q.w+'-walk.png')||im,Math.floor(q.x/6)%4*48,128,48,64,Math.round(x0-24+q.x-14),184,48,64);c.restore();c.globalAlpha=1;}
  /* Mr Gu in his window, or out here with her */
  if(!this.withGu){c.save();c.beginPath();c.rect(280,176,80,57);c.clip();S.host(c,'shgu',320,301-Math.round(L.hopY(this.nod>0?this.nod:0)),2,{talk:sp&&this.talk&&this.talk.by==='gu'||sp&&this.ph==='look',t});c.restore();}
  /* the tall clock: its pendulum swings faster as the time runs out */
  {const a=Math.sin(this.pen)*0.42,x=227,y=212;c.strokeStyle='#c0861a';c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.sin(a)*19,y+Math.cos(a)*19);c.stroke();disc(c,Math.round(x+Math.sin(a)*20),Math.round(y+Math.cos(a)*20),4,INK);disc(c,Math.round(x+Math.sin(a)*20),Math.round(y+Math.cos(a)*20),3,GOLD);
   const lf=/look|build/.test(this.ph)?this.left():1,hd=(an,n,w,f)=>{for(let i=0;i<n;i++)R(c,Math.round(226.5+Math.sin(an)*i-w/2),Math.round(186.5-Math.cos(an)*i-w/2),w,w,f);};hd((this.dark?10:4)*0.5236+rt.progress()*0.9,6,2,INK);hd((1-lf)*6.283,9,1.4,'#b2191b');c.lineWidth=1;}
  /* on, under and in front of the benches */
  for(const s of['a','b']){const x=s==='a'?0:320,u=s+'Under';this.thing(c,u);if(this.catAt===u&&!this.near){const bl=Math.sin(t*1.3)>-0.92;if(bl)for(const d of[0,10]){R(c,152+x+d,249,6,6,'#0e1213');R(c,153+x+d,250,4,4,'#d8ec6a');R(c,154+x+d+(Math.sin(t*0.7)>0?1:0),250,1,4,'#0e1213');}}
   this.thing(c,s+'On');}
  this.hop(c,'bag',134,204,'aOn',-14,-24,-0.5);this.hop(c,'seatnews',458,210,'bOn',32,-32,-0.4);
  /* the pigeons behind the pillars: only a tail is showing */
  for(const s of['A','B']){const id='pil'+s,x=s==='A'?18:594;if(k(id)<0.05&&!this.birds.some(b=>b.id===id)){c.save();c.beginPath();c.rect(s==='A'?30:580,200,s==='A'?40:31,70);c.clip();const b=Math.sin(t*2.2+x)>0.7?1:0;bit(c,'bird1',s==='A'?x+1:x+1,242+b,{flip:s==='B'});c.restore();}this.thing(c,id);}
  /* the bins */
  for(const s of['A','B']){const id='bin'+s,x=s==='A'?243:397,e=k(id);this.thing(c,id);bit(c,'binlid',x+e*(s==='A'?-12:12),215-e*20,{r:(s==='A'?-0.7:0.7)*e});}
  this.thing(c,'clockF');this.hop(c,'felthat',207,264,'clockF',18,-30,0.4);this.thing(c,'winF');this.hop(c,'floornews',293,263,'winF',30,-32,0.3);
  this.thing(c,'aFront');this.hop(c,'floornews',134,272,'aFront',-28,-30,-0.35);this.thing(c,'bFront');this.hop(c,'strawhat',492,264,'bFront',26,-26,0.45);
  if(this.cat)this.drawCat(c,this.cat,t);
  if(this.six){const q=this.six;S.blob(c,q.x,318,18,0.3);S.host(c,'shsix',q.x,320,2,{row:1,fr:Math.floor(q.t*9)%4,t});}
  /* whoever is at the back of the hall stands behind the boxes and the trolley */
  const gt=this.withGu&&sp&&(this.ph==='look'||this.talk&&this.talk.by==='gu'),folk=[[this.pp.her,this.her,sp&&!!this.herSay],[this.pp.man,this.man,gt||sp&&!this.herSay&&this.talk&&this.talk.by==='man']].sort((a,b)=>a[0].y-b[0].y),walk=far=>{for(const q of folk)if((q[0].y<=316)===far)this.person(c,q[1],q[0],q[2],t);};walk(true);
  /* the front of the hall */
  for(const s of['A','B']){const id='box'+s,x=s==='A'?22:550,e=k(id);if(e>0.4)bit(c,'open'+s,x-3,325-32*Math.min(1,e*1.2));this.thing(c,id);if(e<=0.4)bit(c,'lid'+s,x-4,321-e*22);}
  {const e=k('cases');this.thing(c,'cases');this.hop(c,'bag',155,345,'cases',0,-44,0.25);bit(c,'case1',103-e*9,325,e?{r:-0.05*e}:null);bit(c,'case2',189+e*9,325,e?{r:0.05*e}:null);}
  {const e=k('tBehind'),jx=e>0&&e<1?Math.sin(e*18)*2:0,x=396+jx;if(e<0.05&&!this.birds.some(b=>b.id==='tBehind'))bit(c,'bird1',454,303+(Math.sin(t*2.7)>0.8?1:0));this.thing(c,'tBehind');bit(c,'trolley',x,281);
   this.thing(c,'tUnder');this.hop(c,'seatnews',442,356,'tUnder',4,14,0.12);this.thing(c,'tOn');this.hop(c,'box',485,297,'tOn',6,-34,0.3);}
  for(const p of this.dust){c.globalAlpha=0.6*(1-p.t/0.7);disc(c,Math.round(p.x),Math.round(p.y),Math.round(p.r),'#efe5cf');}c.globalAlpha=1;
  for(const b of this.birds)bit(c,Math.floor(b.t*11)%2?'bird1':'bird2',b.x-13,b.y,{flip:b.vx>0,z:b.t>0.7?2:1});
  /* evening comes through the doors while they look; at level 3 it is night */
  if(!this.dark){const p=rt.progress();if(p>0.05){c.save();c.globalCompositeOperation='multiply';c.globalAlpha=p*0.34;R(c,l,oy-2,W,v.H+4,'#f0a05a');c.restore();}}else this.night(c,l,W,oy,v.H,t);
  /* the two of them, at the front */
  walk(false);
  /* what she can see and he can't; the help */
  const h=this.h;if(this.near&&(this.mode==='tell'||turn&&turn.timeUp)&&!this.fly){const n=this.near;S.ring(c,n.at[0],n.at[1]-11,21,t);}
  if(this.show>0&&h&&this.ph==='look'){const z=h.z;const y0=Math.max(oy+44,z[1]+2);c.globalAlpha=0.75+0.25*Math.sin(t*8);for(const q of[[6,INK],[3,GOLD]]){c.strokeStyle=q[1];c.lineWidth=q[0];c.strokeRect(z[0]+3,y0,z[2]-z[0]-6,z[3]-y0-3);}c.lineWidth=1;c.globalAlpha=1;}
  if(this.plate){const q=this.plate,z=q.h.z,w=textW(c,q.s,15)/2+12;plate(c,q.s,Math.max(w+4,Math.min(636-w,(z[0]+z[2])/2)),Math.max(oy+46,q.h.at[1]-(q.h.front?72:62)),{z:15,h:23,fill:'#ffe3da',foot:'#e2a08f'});}
  c.restore();
  this.bar(c,t,l,W);if(this.panelK>0.01)this.board(c,t,l,W);
  if(this.fly){const f=this.fly,e=Math.min(1,f.t/0.6),x=f.x+(f.tx-f.x)*e,y=f.y+(f.ty-f.y)*e-Math.sin(e*3.14)*60;bit(c,f.n,x-B[f.n][2]/2,y-B[f.n][3]/2,{z:1+Math.sin(Math.min(1,e*1.3)*3.14)*1});}
  this.speech(c,t);S.toastDraw(c,this,320,46+rt.vw.top);this.fin.draw(c);};
 /* night: everything dark blue but her torch, and the lamp in Mr Gu's window */
 g.night=function(c,l,W,oy,H,t){const cv=this.nc=this.nc||document.createElement('canvas'),w=Math.ceil(W/2)+2,h=Math.ceil(H/2)+2;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}const d=cv.getContext('2d'),tell=this.mode==='tell',a=tell?0.5:this.dark;this.dk=this.dk==null?a:this.dk+(a-this.dk)*0.08;
  d.globalCompositeOperation='source-over';d.clearRect(0,0,w,h);d.fillStyle='#0a0f26';d.globalAlpha=1;d.fillRect(0,0,w,h);d.globalCompositeOperation='destination-out';
  const hole=(x,y,r,k)=>{for(const [m,q] of[[1.18,0.35],[1.08,0.45],[1,k]]){d.globalAlpha=q;d.beginPath();const R0=r*m/2,X=Math.round((x-l)/2),Y=Math.round((y-oy)/2);for(let j=-Math.round(R0);j<R0;j++){const e=Math.round(Math.sqrt(Math.max(0,R0*R0-(j+0.5)*(j+0.5))));d.rect(X-e,Y+j,e*2,1);}d.fill();}};
  const T=this.tor,fk=Math.sin(t*9)*0.6;hole(T.x,T.y,(tell?84:66)+fk,1);hole(320,204,46,0.45);d.globalAlpha=1;
  c.save();c.globalAlpha=this.dk;c.imageSmoothingEnabled=false;c.drawImage(cv,0,0,w,h,l,oy,w*2,h*2);c.restore();c.save();c.globalCompositeOperation='soft-light';c.globalAlpha=0.5;disc(c,Math.round(T.x),Math.round(T.y),tell?84:66,'#ffe9a0');c.restore();};
 g.drawCat=function(c,q,t){const f=Math.floor(q.t*12)%2,x=Math.round(q.x),y=Math.round(q.y),d=q.d,r=(a,b,w,h,k)=>R(c,d>0?x+a:x-a-w,y+b,w,h,k);S.blob(c,x,y+1,16,0.3);
  const K1='#0e1213',K2='#302f36',K3='#5f5f66';r(-15,-16,26,10,K1);r(-14,-15,24,8,K2);r(-13,-15,22,2,K3);r(7,-22,13,12,K1);r(8,-21,11,10,K2);r(8,-25,4,5,K1);r(15,-25,4,5,K1);r(9,-23,2,3,'#c98a8a');r(16,-23,2,3,'#c98a8a');r(14,-18,3,3,'#cfe36a');r(18,-15,2,2,'#eaa8a8');r(-23,-24,3,12,K1);r(-21,-15,8,3,K1);r(-22,-26,3,4,K1);
  if(f){r(-15,-7,4,7,K1);r(-6,-7,4,5,K1);r(3,-7,4,5,K1);r(11,-7,4,7,K1);}else{r(-19,-6,5,5,K1);r(-10,-7,4,7,K1);r(5,-7,4,7,K1);r(13,-7,6,4,K1);}};
 /* the row at the bottom: what is lost, what Mr Gu says, and what she has found */
 g.bar=function(c,t,l,W){const rt=this.rt,y=this.sy,h=this.sh,turn=rt.turn,big=this.big;R(c,l,y-3,W,h+rt.vw.bot+6,INK);R(c,l,y-1,W,3,'#d08a4c');R(c,l,y+2,W,h+rt.vw.bot,'#7a4424');R(c,l,y+2,W,2,'#94552e');for(let i=0;i<4;i++)R(c,l,y+10+i*(h/4),W,1,'#6b3a1e');
  const n=this.nSlots();for(let i=0;i<n;i++){const q=this.slotAt(i),w=Math.floor(q.w)-3,x=Math.round(q.x-w/2),yy=Math.round(q.y-17),b=i===this.got.length-1&&this.bump>0?-6*Math.sin(this.bump/0.4*3.14):0;step(c,x,yy,w,34,INK);step(c,x+1,yy+1,w-2,32,this.got[i]?'#f6e3b8':'#4a2616');if(!this.got[i]){R(c,x+2,yy+2,w-4,3,'#35190e');text(c,'?',q.x,q.y,20,'#8a5a35','center','J');}
   else{const o=B[this.got[i]],z=Math.min(1,(w-4)/o[2]);bit(c,this.got[i],q.x-o[2]/2,q.y-o[3]/2+b,z<1?{z}:null);}}
  if(this.panelK>0.6||!(this.ph==='look'||this.talk&&this.talk.by==='gu'))return;
  /* the tag with the picture of the lost thing */
  let x=8;const cy=y+h/2+1;if(this.tag&&this.h){const e=this.tag.t,b=B[this.item],ty=Math.round(cy-19+(1-e)*40);step(c,x,ty,42,38,INK);step(c,x+1.5,ty+1.5,39,35,'#fdf3d6');R(c,x+3,ty+33,36,2,'#d8bd84');disc(c,x+6,ty+6,2,RED);bit(c,this.item,x+22-b[2]/2,ty+18-b[3]/2);x+=50;}
  const ls=this.talk?[this.talk.s||this.talk.l.join(' ')]:[this.lines().join(' ')],shown=!!(this.talk&&this.talk.all)||rt.written(turn),fs=big?18:16,face=pic(C+'face-shgu.png'),room=this.slotAt(0).x-this.slotAt(0).w/2-x-8;let tw=shown?textW(c,ls[0],fs):0,rows=ls,z=fs;const fw=room-62;
  if(tw>fw){const a=ls[0],m=a.indexOf(', ')>0?a.indexOf(', ')+1:a.lastIndexOf(' ',Math.ceil(a.length*0.55));rows=[a.slice(0,m),a.slice(m+1)];z=big?17:14;tw=Math.max(...rows.map(s=>textW(c,s,z)));}
  const w=Math.min(room,shown?tw+64:78),ph=big?48:38,py=Math.round(cy-ph/2);rt.bubbles[shown?'text':'listen']=(rt.bubbles[shown?'text':'listen']|0)+1;{const ok=this.talk&&this.talk.ok;panel(c,x,py,w,ph,ok?'#e6f7dd':'#ffffff',{foot:ok?'#a9cfa0':'#d8cdb6'});}
  if(face){c.save();c.beginPath();c.rect(x+4,py+3,32,ph-7);c.clip();R(c,x+4,py+3,32,ph-7,'#cfe1d6');const fz=36;S.cover(c,face,x+2,py+ph-4-fz,fz,fz);c.restore();R(c,x+36,py+3,1,ph-7,'#c9b08c');}
  if(shown)rows.forEach((s,i)=>text(c,s,x+42,py+ph/2-1+(i-(rows.length-1)/2)*(z+2),z,INK));P.speaker(c,x+w-17,py+ph/2-6,rt.speaking>0,t);
  if(turn&&turn.clock&&this.ph==='look'&&!turn.demo){const lf=this.left();R(c,x+4,py+ph-5,w-8,3,'#d8cdb6');R(c,x+4,py+ph-5,Math.round((w-8)*lf),3,lf>0.5?'#2f9e68':lf>0.25?'#e0a01e':RED);}};
 /* the station's flap board, where she builds her answer */
 g.flap=function(c,x,y,w,h,s,o){o=o||{};x=Math.round(x);y=Math.round(y);if(!o.flat){c.globalAlpha=0.4;step(c,x+1,y+3,w,h,'#120a06');c.globalAlpha=1;}step(c,x,y,w,h,o.line||'#0e1213');step(c,x+1.5,y+1.5,w-3,h-3,o.bad?'#a02c2a':o.ok?'#2b6b4c':'#3d3c44');step(c,x+1.5,y+3,w-3,h-4.5,o.bad?'#7c2523':o.ok?'#1f523a':'#26262d');R(c,x+2,y+3,w-4,Math.floor(h/2)-3,o.bad?'#8c2a28':o.ok?'#256046':'#2f2f37');R(c,x+1,y+Math.floor(h/2),w-2,1,'#0a0a0d');R(c,x,y+Math.floor(h/2)-2,2,5,GOLD);R(c,x+w-2,y+Math.floor(h/2)-2,2,5,GOLD);
  if(s)text(c,s,x+w/2,y+h/2-0.5,o.z||this.tz,o.col||'#ffe9a8','center');};
 g.board=function(c,t,l,W){const rt=this.rt,th=this.th,y=Math.round(this.fl-th*this.panelK),off=y-(this.fl-th),turn=rt.turn;c.save();R(c,l,y-3,W,th+rt.vw.bot+8,INK);R(c,l,y-1,W,2,'#d08a4c');R(c,l,y+1,W,th+rt.vw.bot,'#61371c');R(c,l,y+1,W,1,'#8a5230');
  if(turn&&turn.clock){const lf=this.left();R(c,l+4,y+2,W-8,3,'#35190e');R(c,l+4,y+2,Math.round((W-8)*lf),3,lf>0.5?'#67bb92':lf>0.25?GOLD:RED);}
  if(this.sb&&this.tiles.length){c.translate(0,off);const a=this.sb[0],b=this.sb[this.sb.length-1],sh=this.shake>0?Math.round(Math.sin(this.shake*50)*4):0;step(c,a.x-9+sh,a.y-1,b.x+b.w-a.x+18,a.h+4,'#35190e');step(c,a.x-7+sh,a.y,b.x+b.w-a.x+14,a.h+2,'#b9853a');step(c,a.x-6+sh,a.y+1,b.x+b.w-a.x+12,a.h,'#1a1a20');
   this.sb.forEach((q,i)=>{const nx=this.ph==='build'&&this.slots.indexOf(null)===i;R(c,q.x+1+sh,q.y+3,q.w-2,q.h-4,nx&&Math.sin(t*6)>0?'#3d3c44':'#24242b');R(c,q.x+1+sh,q.y+1+Math.floor(q.h/2),q.w-2,1,'#0a0a0d');});
   const done=turn&&turn.done;for(const q of this.tiles){if(q.late>0)continue;const i=this.slots.indexOf(q),lit=this.show>0&&this.ph==='build'&&i<0&&q.s===this.want[this.slots.indexOf(null)];if(lit&&Math.sin(t*8)>-0.3){c.globalAlpha=0.6;step(c,q.x-4,q.y-4,q.w+8,this.tileH+8,GOLD);c.globalAlpha=1;}
    this.flap(c,q.x+(i>=0?sh:0),q.y+(i>=0?1:0),q.w,i>=0?this.tileH-3:this.tileH,i===0?cap(q.s):q.s,{flat:i>=0,ok:i>=0&&done,bad:i>=0&&this.bad&&q.s!==this.want[i]});}}
  c.restore();};
 /* who says what in the hall */
 g.speech=function(c,t){const rt=this.rt,k=this.talk,oy=this.oy(),top=44+rt.vw.top;if(k&&k.by==='man'){const p=this.pp.man,y=Math.max(top,p.y-oy-104);S.beside(c,rt,{x:Math.min(p.x+24,p.x>430?p.x-24:p.x+24),side:p.x>430?'right':undefined,y,lines:[{s:k.s}],shown:!!k.all||rt.written(rt.turn),p:this.ph==='build'?S.left(rt):null});}
  if(this.herSay&&this.mode==='tell'){const p=this.pp.her,y=Math.max(top,p.y-oy-104);S.beside(c,rt,{x:p.x-22,side:'right',y,lines:[{s:this.herSay}],shown:true});}};
 /* what the count in the top bar counts: a looking glass */
 g.countPic=(c,x,y)=>{c.save();c.translate(x+8,y+8);c.lineWidth=5;c.strokeStyle=INK;c.beginPath();c.arc(0,0,6,0,7);c.moveTo(5,5);c.lineTo(11,12);c.stroke();c.fillStyle='#d9f0f4';c.beginPath();c.arc(0,0,5.5,0,7);c.fill();c.lineWidth=2.4;c.strokeStyle=GOLD;c.beginPath();c.arc(0,0,6,0,7);c.stroke();c.strokeStyle='#b9763f';c.lineWidth=3;c.beginPath();c.moveTo(6,6);c.lineTo(10,11);c.stroke();c.restore();R(c,x+5,y+4,3,2,'#fff');};
 /* every line this game can say, for the voice builder (tools/minigame-lines.js) */
 g.allLines=function(){const out=[];P1.forEach(p=>{out.push([GU,"It's "+say(p)+'.'],[GU,"That's "+say(p)+'.'],[HER,"It's "+say(p)+'.']);});P2.forEach(p=>{out.push([GU,cap(say(p))+'.'],[GU,"That's "+say(p)+'.'],[HER,cap(say(p))+'.']);});
  Object.keys(SAY).forEach(k=>out.push([GU,SAY[k]]));for(const v of[DAN,GU]){Object.keys(ASK).forEach(k=>out.push([v,ASK[k]]));Object.keys(TWIN).forEach(k=>out.push([v,TWIN[k]]));}return out;};
 g._places=HS;
 return g;
});
})();
