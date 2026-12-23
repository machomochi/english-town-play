/* EnglishTown mini-game: Clapperboard (March, the film set on Central Square, with Kit and Mr Fang).
   Kit calls the shot: "This is scene nineteen, take three." She turns two number wheels on the big clapperboard (drag, flick, or
   the arrows, a click for every number) and lifts the arm: ready. Mr Fang says "Quiet, please.", waits, never the same time twice,
   and calls "Action!": at that word she pulls the arm down. Clap! Then the little scene plays in front of the wooden gate.
   When something goes wrong in it (a pigeon, a helmet, the microphone in the picture) Mr Fang says "Again, please.": the same
   scene, so the take goes up by one, and nobody tells her to change it. When it goes well: "Next scene!"
   A wrong number costs a heart, once per take, and Kit says what she asked for and what the board shows. A clap that comes too
   soon or too late costs time and the coin, never a heart.
   Levels: 1 Kit's words are written, Mr Fang says only what he must; 2 written in the first half, and other words come before
   "Action!"; 3 by ear only, a short wait to clap in, and the crew hammers while Kit talks.
   Words: the numbers (takes: number) that have a twin she can mix up, and "again". A round is six takes.
   Pictures: film-clap-*.png (made by code from the town's own pieces); the film's people if they are there, else townspeople.
   Needs minigames.js, parts.js and stage.js first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,rnd,Sound,pic}=L,{R,step,text,textW,panel,wood,plate,INK,GOLD,CREAM}=P;
const N={three:3,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90};
const NAME={1:'one',2:'two',4:'four',5:'five',6:'six',7:'seven',8:'eight',9:'nine'};for(const k in N)NAME[N[k]]=k;
const ALL=Object.values(N).sort((a,b)=>a-b),TWIN={3:[13,30],11:[12,17],12:[20,11],13:[30,3],14:[40,15],15:[50,14],16:[60,15],17:[70,11],18:[80,17],19:[90,18],20:[12,30],30:[13,20],40:[14,50],50:[15,40],60:[16,70],70:[17,60],80:[18,90],90:[19,80]};
const TAKES=[1,2,3,4,5,6,7,8,9];
/* what they say, in whole clips that follow each other */
const call=n=>'This is scene '+NAME[n]+',',take=n=>'take '+NAME[n]+'.',said=n=>'I said '+NAME[n]+'.',thats=n=>"That's "+NAME[n]+'!',its=n=>"It's take "+NAME[n]+'.',saidT=n=>'I said take '+NAME[n]+'.',thatT=n=>"That's take "+NAME[n]+'!';
const SAME="It's the same scene again.",QUIET='Quiet, please.',ACTION='Action!',DECOY=['Ready...','Not yet...','And...','Wait for it...'],SLY='Actors, please!';
const EARLY=["Not yet! I didn't say it.","Too soon! We aren't ready."],LATE=['Hello? Where was the clap?','Too late! Were you asleep?'],GO='Never mind. Action!';
const GOOD=['Cut! Very good. Next scene!','Cut! I love it. Next scene!'],WRAP='Cut! Perfect. Thank you, everybody!';
const GAG={pigeon:'Cut! No birds, please. Again!',boom:'Cut! I can see the microphone. Again, please.',helmet:'Cut! His hat fell off. Again, please.',dark:"Cut! It's too dark. Again, please."};
const BASE=['pigeon','boom','helmet','dark']; /* which thing goes wrong in which of the four little scenes */
/* the film's people, and who stands in for them while their pictures are missing */
const SUB={kit:'passer-lily',fang:'office-man',poon:'grandma',lady:'passer-lily',general:'barista',soldier:'waiter','soldier-2':'student','soldier-3':'waiter',maid:'may'};
const who=id=>{const W=window.Actors&&Actors.WHO;return W&&W[id]?id:SUB[id]||id;};
const A='assets/world/film-clap-',T='assets/characters/';
/* the board, in its own units */
/* level 3: Mr Fang's waiting words are only heard, unless the sound is off or this line has no recording yet */
const heard=s=>!(window.Snd&&Snd.muted)&&!!(window.VOICE_MANIFEST||{})['fang|'+s];
const BW=344,BH=132,DR={s:{x:26,w:104},t:{x:200,w:74}},DY=26,DH=76,PITCH=42,OPEN=0.2;

MiniGames.titles.clapper='Clapperboard';
MiniGames.register('clapper',function(){
 const g={view:{minH:288},voice:'kit',rulebook:true,controls:'tap',outro:true,clock:[0,26,22,19],cfg:{warm:1,rush:4},minWords:4,maxWords:6,title:'CLAPPERBOARD',capX:400,
  card:{host:'Kit',face:T+(who('kit')==='kit'?'face-kit':'portrait-passer-lily')+'.png',goal:'Set the numbers, then clap on "Action!"'}};
 g.makeWords=function(list,ctx,opts){const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));
  const ws=S.take(list,ctx,{takes:['number'],only:w=>!!N[w.id]&&(lv>1||w.id!=='three'),n:5,month:3}),a=Object.assign({},S.word('again')||{id:'again',t:'again'});a.isNew=false;a.draw=S.hearIcon;a.film=true;
  for(const id of shuffle(Object.keys(N))){if(ws.length>=4)break;if(ws.some(w=>w.id===id)||id==='three')continue;const w=Object.assign({},S.word(id)||{id,t:id});w.draw=S.hearIcon;ws.push(w);}
  return ws.concat(a);};
 g.init=function(rt){this.rt=rt;this.st='in';this.stT=0;this.drop=0;this.zoom=0;this.arm=0;this.armV=0;this.warm=0;this.sp=null;this.seq=null;this.hold=null;this.dust=[];this.fin=new S.Finger(this);this.act=0;this.scene=null;this.base=(Math.random()*4)|0;this.gag=null;this.jolt=0;this.t=0;this.hintT=0;this.walk=0;
  this.w={s:{list:[12,13,14,20,30,40],p:1,v:0,to:null},t:{list:TAKES,p:0,v:0,to:null}};
  S.preload([T+'char-waiter-walk.png'].concat(['square','gate','lamp','camera','chair','helmet','pigeon','hand'].map(k=>A+k+'.png').concat(...Object.keys(SUB).map(k=>S.hostPics(who(k))))));
  /* the round: a number, a number, again, a number, again, a last number; the example first */
  const again=rt.words.find(w=>w.film),nums=rt.words.filter(w=>!w.film),fresh=nums.filter(rt.isNew),old=shuffle(nums.filter(w=>!rt.isNew(w))),line=fresh.concat(old),q=[];let i=0;const next=()=>line[i++%line.length];
  if(rt.watch)q.push({word:line[line.length-1],phase:'show',text:true,demo:true});
  q.push({word:next(),phase:'warm',text:true,slow:true},{word:next(),phase:'new',text:true},{word:again,phase:'rush'},{word:next(),phase:'rush'},{word:again,phase:'rush'});this.lastW=next();rt.dir.q=q;
  this.onView(rt.vw);};
 /* the last take is known one take early, because the little scene before it must go well or badly */
 g.peek=function(){const d=this.rt.dir;if(!d.q.length&&!d.finale){d.finale=true;let w=this.lastW,n=0;for(const id in d.miss)if(d.miss[id]>n&&id!=='again'){n=d.miss[id];w=this.rt.words.find(x=>x.id===id)||w;}d.q.push({word:w,phase:'finale',special:true});}return d.q[0]||null;};
 g.onView=function(v){const H=Math.round(v.H-v.bot);this.H=H;this.big=H>430;this.bs=this.big?1.18:1;this.bx=Math.round(320-BW*this.bs/2);this.by=Math.round(H-5-BH*this.bs);this.hz=Math.min(240,this.by-46);this.ft=H-6;if(this.hold)this.hold=null;};

 /* ---------- talking: one person after another, with the bubble over the one who talks ---------- */
 g.talk=function(id,parts,then){const s=parts.join(' '),e=0.5+s.length*0.052;const o=this.sp={id,s,t:0,min:e,cap:e*2.4+2,done:false,then,over:false};
  Promise.resolve(S.speak(this.rt,parts.map(p=>[id,p]),this.rt.turn&&this.rt.turn.slow&&id==='kit')).then(()=>{o.done=true;});};
 g.talkStep=function(dt){const o=this.sp;if(!o||o.over)return;o.t+=dt;if((o.done&&o.t>=o.min)||o.t>=o.cap){o.over=true;const f=o.then;o.then=null;if(f)f();}};
 g.go=function(st){this.st=st;this.stT=0;this.act=0;};

 /* ---------- a take ---------- */
 g.newTake=function(t){const rt=this.rt,w=this.w,again=t.word.id==='again'&&this.scene;this.again=again;this.fool=!t.demo&&rt.auto&&Math.random()<(rt.err||0);this.tries=0;this.free=false;
  if(again){this.take=Math.min(9,this.take+1);}
  else{let n=N[t.word.id]||pick(ALL);this.scene=n;this.take=1+((Math.random()*5)|0);
   const has=new Set([n].concat(TWIN[n]));for(let d=1;has.size<(rt.level>2?9:8)&&d<6;d++)for(const m of [n,TWIN[n][0]]){const i=ALL.indexOf(m);for(const j of [i-d,i+d])if(has.size<(rt.level>2?9:8)&&ALL[j])has.add(ALL[j]);}
   w.s.list=[...has].sort((a,b)=>a-b);const st=Math.random()<0.6?TWIN[n][0]:pick(w.s.list.filter(x=>x!==n));w.s.p=w.s.list.indexOf(st);w.s.to=null;w.s.v=0;
   let k=this.take;while(k===this.take)k=Math.max(1,Math.min(9,this.take+pick([-2,-1,1,2])));w.t.p=k-1;w.t.to=null;w.t.v=0;}
  this.go('set');this.drop=Math.max(this.drop,0);};
 g.callIt=function(){this.talk('kit',this.again?[SAME]:[call(this.scene),take(this.take)]);};
 g.onHear=function(){if(this.st!=='set'||!this.rt.turn)return;if(this.again)this.talk('fang',[this.lastCut||GAG.boom]);else this.callIt();};
 g.onHint=function(){if(this.st!=='set')return;this.rt.hint();this.hintT=4;};
 g.val=function(k){const w=this.w[k],n=w.list.length;return w.list[((Math.round(w.to==null?w.p:w.to)%n)+n)%n];};
 g.want=function(k){return k==='s'?this.scene:this.take;};
 g.off=function(k){const w=this.w[k],n=w.list.length,a=w.list.indexOf(this.want(k)),b=((Math.round(w.to==null?w.p:w.to)%n)+n)%n;let d=((a-b)%n+n)%n;if(d>n/2)d-=n;return d;};
 /* she lifts the arm: Kit looks at the board */
 g.lift=function(){if(this.st!=='set'||this.rt.lockT>0)return;const rt=this.rt,t=rt.turn,a=this.val('s'),b=this.val('t'),c=this.mid('s'),d=this.mid('t');
  if(a!==this.scene||b!==this.take){const bad=a!==this.scene?'s':'t',m=bad==='s'?c:d;this.arm=0.09;this.armTo=0;
   if(this.again)rt.test('again',false);else rt.test(NAME[bad==='s'?this.scene:this.take],false);rt.fxWrong(m.x,m.y);if(!t.missed)rt.markMiss();this.bad=bad;this.badT=2.6;
   this.talk('kit',bad==='s'?[said(this.scene),thats(a)]:this.again?[SAME,its(this.take)]:[saidT(this.take),thatT(b)]);return;}
  this.armTo=OPEN;Sound.tone(300,0.12,'triangle',0.07,620);if(!t.missed){rt.test(this.again?'again':NAME[this.scene],true);if(!this.again)rt.test(NAME[this.take],true);}
  rt.fxAt={x:320,y:this.by+40};rt.parts.push(new P.FX.Mark(320,this.by+30,true));Sound.right(1);t.clock=null;this.hush();};
 g.hush=function(short){const lv=this.rt.level,demo=this.rt.turn&&this.rt.turn.demo,q=[];if(!short)q.push([0.25,QUIET]);
  if(lv>1&&!demo){const d=shuffle(DECOY).slice(0,lv>2?rnd(0,2.9)|0:1+(rnd(0,1.9)|0));if(lv>2&&Math.random()<0.45)d.splice(rnd(0,d.length+0.9)|0,0,SLY);d.forEach(s=>q.push([rnd(0.25,1.1),s]));}
  q.push([demo?0.9:rnd(0.5,lv>1?2.1:2.5),ACTION]);this.seq=q;this.go('hush');};
 g.clap=function(){if(this.st!=='hush'&&this.st!=='action')return;this.armTo=0;this.arm=0;this.armV=0;this.jolt=0.3;this.rt.shake(0.14);Sound.bang();Sound.tone(1500,0.05,'square',0.09,500);Sound.tone(900,0.07,'triangle',0.12,200);
  const y=this.by;for(let i=0;i<26;i++)this.dust.push({x:this.bx+rnd(20,BW*this.bs-6),y:y-2,vx:rnd(-46,46),vy:rnd(-54,-6),l:rnd(0.35,0.8),z:pick([2,3,4])});
  if(this.st==='hush'){this.miss(pick(EARLY));return;}
  const rt=this.rt,t=rt.turn;if(this.aT<0.75){S.toast(this,'Perfect clap!',1);for(let i=0;i<10;i++)rt.parts.push(new P.FX.Px(320+rnd(-120,120),y,rnd(-60,60),rnd(-90,-20),0.4,pick([GOLD,'#fff','#ffe9a0'])));}
  this.seq=null;this.sp=null;if(t&&!t.done){rt.fxAt={x:320,y:y+10};if(!t.missed)Sound.right(3);rt.endTurn(t);}
  const nx=this.peek();this.gag=nx&&nx.word.id==='again'?(this.lastGag===BASE[this.base]?(BASE[this.base]==='boom'?'dark':'boom'):BASE[this.base]):null;this.lastGag=this.gag;this.go('clap');};
 g.miss=function(s){this.seq=null;this.rt.slip();this.tries++;Sound.boing();this.go('oops');this.talk('fang',[s],()=>{this.armTo=OPEN;this.hush(true);});};
 g.onTimeUp=function(turn){this.hold=null;const w=this.w;for(const k of ['s','t']){const d=this.off(k);w[k].to=Math.round(w[k].to==null?w[k].p:w[k].to)+d;w[k].v=0;}this.rt.endTurn(turn);this.go('late');this.talk('kit',this.again?[SAME,its(this.take)]:[call(this.scene),take(this.take)],()=>{this.armTo=OPEN;this.hush();});};
 g.cut=function(){const rt=this.rt,t=rt.nextTurn(),v=this.gag;this.go('cut');this.zoom=0;/* behind the black picture everyone goes back to their marks, or the next actors come */if(t&&t.word.id!=='again')this.base=(this.base+1)%4;
  if(!t){this.talk('fang',[WRAP],()=>{this.go('end');rt.endRound();});return;}
  if(t.word.id==='again'){this.lastCut=GAG[v||'boom'];this.talk('fang',[this.lastCut],()=>{});this.newTake(t);}
  else{this.next=t;t.hold=t.clock;t.clock=null;this.talk('fang',[pick(GOOD)],()=>{t.clock=t.hold;this.newTake(t);this.callIt();});}};

 /* ---------- where things are ---------- */
 g.pt=function(x,y){return {x:this.bx+x*this.bs,y:this.by+y*this.bs};};
 g.mid=function(k){return this.pt(DR[k].x+DR[k].w/2,DY+DH/2);};
 g.box=function(x,y,w,h){const p=this.pt(x,y);return {x:p.x,y:p.y,w:w*this.bs,h:h*this.bs};};
 g.arrows=function(){const o=[];for(const k of ['s','t']){const x=DR[k].x+DR[k].w+6;o.push({id:k+'u',k,d:1,b:this.box(x,DY,42,36)},{id:k+'d',k,d:-1,b:this.box(x,DY+40,42,36)});}return o;};
 g.armBox=function(){const up=this.arm>0.1;return this.box(4,up?-78:-24,BW-8,up?78:26);};
 g.targets=function(){if(this.st==='set'){const o=this.arrows().map(a=>Object.assign({id:a.id},a.b));const b=this.box(BW-88,-23,78,25);b.id='arm';return o.concat(b);}
  if(this.st==='hush'||this.st==='action'){const b=this.box(BW-90,-80,84,42);b.id='arm';return [b];}return [];};
 g.pick=function(id){if(id==='arm'){if(this.st==='set')this.lift();else this.clap();return;}const a=this.arrows().find(q=>q.id===id);if(a)this.turnBy(a.k,a.d);};
 g.turnBy=function(k,d){if(this.st!=='set')return;const w=this.w[k];w.to=Math.round(w.to==null?w.p:w.to)+d;w.v=0;this.press={id:k+(d>0?'u':'d'),t:0.12};};
 const inn=(b,x,y,p)=>x>=b.x-p&&x<=b.x+b.w+p&&y>=b.y-p&&y<=b.y+b.h+p;
 g.onDown=function(x,y){if(this.st==='hush'||this.st==='action'){if(y<this.by-100||y<42)return false;this.hold={k:'clap',y0:y,done:false};return true;}
  if(this.st!=='set')return false;
  for(const a of this.arrows())if(inn(a.b,x,y,2)){this.turnBy(a.k,a.d);this.hold={k:'none'};return true;}
  for(const k of ['s','t']){const b=this.box(DR[k].x,DY,DR[k].w,DH);if(inn(b,x,y,5)){const w=this.w[k];w.to=null;w.v=0;this.hold={k,y0:y,p0:w.p,ly:y,lt:this.t,v:0};return true;}}
  if(inn(this.armBox(),x,y,12)){this.hold={k:'arm',y0:y,done:false};return true;}return false;};
 g.onMove=function(x,y){const h=this.hold;if(!h)return;
  if(h.k==='clap'){if(!h.done&&y-h.y0>9){h.done=true;this.clap();}return;}
  if(h.k==='arm'){if(!h.done&&h.y0-y>10){h.done=true;this.lift();}else if(!h.done)this.arm=Math.max(0,Math.min(0.06,(h.y0-y)/180));return;}
  if(h.k==='s'||h.k==='t'){if(this.st!=='set'){this.hold=null;return;}const w=this.w[h.k];w.p=h.p0+(y-h.y0)/(PITCH*this.bs);const dt=Math.max(0.008,this.t-h.lt);h.v=h.v*0.5+0.5*(y-h.ly)/(PITCH*this.bs)/dt;h.ly=y;h.lt=this.t;}};
 g.onUp=function(x,y,cancel){const h=this.hold;this.hold=null;if(!h)return;
  if(h.k==='s'||h.k==='t'){const w=this.w[h.k];if(!cancel&&!this.rt.isAuto()&&this.t-h.lt<0.08&&Math.abs(h.v)>4)w.v=Math.max(-16,Math.min(16,h.v));else w.to=Math.round(w.p);return;}
  if(cancel||h.done)return;if(h.k==='arm'){if(Math.abs(y-h.y0)<9)this.lift();}else if(h.k==='clap')this.clap();};

 /* ---------- time ---------- */
 g.update=function(dt){const rt=this.rt;this.t+=dt;this.stT+=dt;this.talkStep(dt);S.toastStep(this,dt);if(this.jolt>0)this.jolt-=dt;if(this.badT>0)this.badT-=dt;if(this.hintT>0)this.hintT-=dt;if(this.press&&(this.press.t-=dt)<=0)this.press=null;
  for(const d of this.dust){d.x+=d.vx*dt;d.y+=d.vy*dt;d.vx*=0.97;d.vy=d.vy*0.95+6*dt;d.l-=dt;}this.dust=this.dust.filter(d=>d.l>0);
  /* the wheels: free after a flick, then onto a whole number; a click for each number that goes by */
  for(const k of ['s','t']){const w=this.w[k],h=this.hold&&this.hold.k===k,o=Math.round(w.p);if(!h){if(w.v){w.p+=w.v*dt;w.v*=Math.exp(-3.2*dt);if(Math.abs(w.v)<2.4){w.to=Math.round(w.p+w.v*0.12);w.v=0;}}else if(w.to!=null){const d=w.to-w.p,s=Math.max(6,Math.abs(d)*14)*dt;w.p=Math.abs(d)<=s?w.to:w.p+Math.sign(d)*s;}}
   if(w.lp!==undefined&&w.lp!==Math.round(w.p)&&this.drop<0.5)Sound.tone(k==='s'?1250:1550,0.025,'square',0.045,700);w.lp=Math.round(w.p);if(!h&&w.to!=null&&w.p===w.to){const n=w.list.length;w.p=((w.p%n)+n)%n;w.to=null;w.lp=Math.round(w.p);}}
  if(!(this.hold&&this.hold.k==='arm')&&this.armTo!=null){const d=this.armTo-this.arm,s=(this.armTo?1.6:2.6)*dt;this.arm=Math.abs(d)<=s?this.armTo:this.arm+Math.sign(d)*s;}
  const roll=this.st==='roll'||(this.st==='clap'&&this.stT>0.42),z=roll?1:0;this.zoom+=(z-this.zoom)*Math.min(1,dt*(z?6:8));if(Math.abs(z-this.zoom)<0.004)this.zoom=z;const dr=roll||this.st==='in'||this.st==='end'?1:0;this.drop+=(dr-this.drop)*Math.min(1,dt*9);
  const lit=this.st==='clap'||this.st==='roll'||(this.st==='action'&&rt.level===1);this.warm+=((lit?1:0)-this.warm)*Math.min(1,dt*(lit?4:2.5));
  /* level 3: the crew is still building while Kit talks */
  if(rt.level>2&&this.st==='set'&&this.sp&&!this.sp.over&&(this.knock=(this.knock||0)-dt)<=0){this.knock=pick([0.22,0.22,0.24,0.6]);Sound.tone(190,0.05,'square',0.05,90);}
  if(this.st==='in'){if(this.stT>0.35&&!rt.noMore){const t=rt.nextTurn();if(t){this.newTake(t);this.callIt();}}}
  else if(this.st==='hush'&&this.seq&&this.seq.length){if(!this.sp||this.sp.over){this.gap=(this.gap||0)+dt;if(this.gap>=this.seq[0][0]){this.gap=0;const s=this.seq.shift()[1];if(s===ACTION){this.go('action');this.aT=0;}this.talk('fang',[s]);}}}
  else if(this.st==='action'){this.aT+=dt;if(this.aT>[0,2.1,1.7,1.35][rt.level]){if(this.tries>=2){this.talk('fang',[GO]);this.aT=1;this.clap();}else{this.arm=OPEN;this.miss(pick(LATE));}}}
  else if(this.st==='clap'){if(this.stT>0.5)this.go('roll');}
  else if(this.st==='roll'){if(this.stT>3.45)this.cut();}
  this.dim=this.st==='roll'?Math.max(0,Math.min(1,(this.stT-3.2)/0.22)):Math.max(0,(this.dim||0)-dt*3.2);
  this.auto(dt);this.fin.step(dt);};
 /* the example and the checks: the same finger moves she makes */
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(f.busy()||rt.lockT>0)return;this.act+=dt;const demo=rt.turn&&rt.turn.demo;
  if(this.st==='set'){if(rt.talkT>0||(this.sp&&!this.sp.over)||this.act<(demo?0.45:0.3))return;this.act=0;const a=this.pt(BW-48,-10);
   for(const k of ['s','t']){const d=this.off(k);if(!d||(this.fool&&k==='s'&&!this.again)||(this.fool&&this.again))continue;const w=this.w[k];if(w.to!=null||w.v)return;const m=this.mid(k),q=Math.max(-2,Math.min(2,d))*PITCH*this.bs;f.x=m.x+8;f.y=m.y-q/2;f.go([[m.x+8,m.y-q/2,0.08],[m.x+8,m.y+q/2,0.12]],null,demo?190:300);return;}
   this.fool=false;f.x=a.x;f.y=a.y;f.go([[a.x,a.y,0.2],[a.x,a.y-34,0.1]],null,240);return;}
  if(this.st==='action'&&this.act>0.32){this.act=-9;const a=this.pt(BW-48,-62);f.x=a.x;f.y=a.y;f.go([[a.x,a.y,0.02],[a.x,a.y+44,0.15]],null,620);}
  else if(this.st==='hush'&&!demo&&rt.err&&!this.tries&&this.act>1.4){this.act=0;if(Math.random()<rt.err*0.4)this.clap();}};

 /* ---------- pictures ---------- */
 const put=(c,k,x,y,flip,o)=>{const im=pic(A+k+'.png');if(!im)return;c.imageSmoothingEnabled=false;const w=o&&o.w||im.naturalWidth,h=im.naturalHeight,sx=o&&o.sx||0;c.save();c.translate(Math.round(x),Math.round(y));if(flip)c.scale(-1,1);c.drawImage(im,sx,0,w,h,-Math.round(w/2),-h,w,h);c.restore();};
 const man=(c,id,x,y,row,fr,o)=>{o=o||{};const im=pic(T+'char-'+who(id)+'-walk.png');if(!im)return;x=Math.round(x)-24;y=Math.round(y)-63;const b=o.bow||0,sx=(fr||0)*48,sy=(row||0)*64;c.imageSmoothingEnabled=false;
  if(o.head!==0)S.blob(c,x+24,y+62,13,0.25);
  if(!b){c.drawImage(im,sx,sy,48,64,x,y,48,64);return;}
  const dir=row===1?-1:row===2?1:0;c.drawImage(im,sx,sy+40,48,24,x,y+40,48,24);for(let i=0;i<4;i++){const k=(4-i)/4*b;c.drawImage(im,sx,sy+i*10,48,11,x+Math.round(dir*k*9),y+i*10+Math.round(k*7),48,11);}};
 const fr=t=>Math.floor(t*7)%4,go=(t,a,b,x0,x1)=>{const k=Math.max(0,Math.min(1,(t-a)/(b-a)));return x0+(x1-x0)*k;},hump=(t,a,b)=>t<=a||t>=b?0:Math.min(1,Math.sin((t-a)/(b-a)*Math.PI)*1.6);
 /* the little scene: t seconds in; before "Action!" the actors wait on their marks */
 g.play=function(c,t,gy){const G=this.gag,X=320,y=gy+20,on=t>0;let hx=0,hy=0;
  if(this.base===0){const lx=go(t,0,1.1,0,18),ly=go(t,0,1.1,-14,0),gx=go(t,0.3,1.6,-104,-26),b=G&&t>1.7?0:hump(t,1.9,2.9);
   man(c,'lady',X+lx,y+ly,on&&t>1.1?1:0,on&&t<1.1?fr(t):0,{bow:b*0.8});man(c,'general',X+gx,y,2,on&&t>0.3&&t<1.6?fr(t):0,{bow:b});hx=X+gx;hy=y-60;}
  else if(this.base===1){const gx=go(t,0.1,1.5,-96,-24),lx=go(t,0.1,1.5,96,24),b=hump(t,1.9,2.9),m=on&&t<1.5?fr(t):0;man(c,'general',X+gx,y,2,m,{bow:b});man(c,'lady',X+lx,y,1,m,{bow:b});hx=X+gx;hy=y-60;}
  else if(this.base===2){for(let i=0;i<3;i++){const fell=G==='helmet'&&t>1.25,x=X-126+i*34+(fell?go(1.25,0,3.3,0,190):go(t,0,3.3,0,190)),id=['soldier','soldier-2','soldier-3'][i];
     if(i===1&&G==='helmet')this.bare(c,x,y,fell?0:2,on&&!fell?fr(t+0.1):0,t);else man(c,id,x,y,fell&&i===2?1:2,on&&!fell?fr(t):0);if(i===1){hx=x;hy=y-52;}}}
  else{const mx=go(t,0,1.2,128,26),b=hump(t,1.5,2.4);man(c,'lady',X-24,y,on&&t>0.9?2:0,0);man(c,'maid',X+mx,y,1,on&&t<1.2?Math.floor(t*11)%4:0,{bow:b});hx=X-24;hy=y-60;}
  if(!on||!G)return;
  if(G==='helmet'&&this.base===2){const a=1.25;if(t>a){const k=t-a,fall=Math.min(1,k/0.38),x=hx+Math.min(46,k*34),yy=hy+8+(fall<1?-22*Math.sin(fall*2.4)+fall*fall*50:44-Math.abs(Math.sin(Math.min(k-0.38,0.7)*4.5))*7);const im=pic(A+'helmet.png');if(im){c.save();c.translate(Math.round(x),Math.round(yy));c.rotate(Math.min(7.85,k*6));c.drawImage(im,-11,-10);c.restore();}}}
  if(G==='pigeon'){const k=Math.min(1,Math.max(0,(t-0.9)/1)),sit=k>=1,x=hx+(1-k)*120,yy=hy+3-(1-k)*54+(sit?0:Math.sin(t*22)*2);put(c,'pigeon',x,yy+14-(sit?6:0),false,{w:26,sx:sit?0:26});}
  if(G==='boom')this.boom(c,X+4,gy-70+go(t,1.1,1.9,-60,24)+Math.sin(t*5)*1.5);};
 /* a soldier who loses his helmet: his own body, a bare head, and the helmet on it until it falls */
 g.bare=function(c,x,y,row,f,t){const b=pic(T+'char-'+who('soldier-2')+'-walk.png'),h=pic(T+'char-waiter-walk.png');x=Math.round(x)-24;y=Math.round(y)-63;S.blob(c,x+24,y+62,13,0.25);if(!b||!h)return;const cut=25;
  c.drawImage(b,f*48,row*64+cut,48,64-cut,x,y+cut,48,64-cut);c.drawImage(h,f*48,row*64,48,cut,x,y,48,cut);if(t<=1.25){const im=pic(A+'helmet.png');if(im)c.drawImage(im,x+13,y-3);}};
 /* the microphone on its long pole, from above */
 g.boom=function(c,x,y){x=Math.round(x);y=Math.round(y);c.lineCap='round';c.strokeStyle=INK;c.lineWidth=4;c.beginPath();c.moveTo(x+8,y-6);c.lineTo(x+190,y-86);c.stroke();c.strokeStyle='#8c8f92';c.lineWidth=2;c.beginPath();c.moveTo(x+8,y-6);c.lineTo(x+190,y-86);c.stroke();c.lineCap='butt';c.lineWidth=1;
  step(c,x-17,y-7,34,15,'#0e1213');step(c,x-15,y-5,30,11,'#4a4f5a');step(c,x-14,y-4,28,4,'#6f7374');for(let i=0;i<9;i++){R(c,x-14+i*3.2,y+5+(i%2),1.5,2,'#302f3a');R(c,x-13+i*3.2,y-1+(i%3),1.5,1.5,'#8c8f92');}};
 g.world=function(c,t){const hz=this.hz,sq=pic(A+'square.png'),v=this.rt.vw;c.imageSmoothingEnabled=false;
  R(c,-v.l-60,-60,v.W+120,hz+40,'#5fa3d6');if(sq){c.drawImage(sq,-90,hz-240);if(hz+260<this.H+4)c.drawImage(sq,0,420,820,80,-90,hz+250,820,Math.ceil(v.H-hz-250)+4);}
  S.blob(c,320,hz+24,140,0.22);put(c,'gate',320,hz+30);
  /* two rails and the camera on them, the crew who wait */
  man(c,'poon',34,hz+34,2,0);man(c,'maid',208-52,hz+22,2,0);man(c,'soldier-3',604,hz+30,1,0);
  put(c,'lamp',128,hz+46);this.beam(c,146,hz-18,1);put(c,'lamp',502,hz+40,true);this.beam(c,484,hz-24,-1);
  const T0=this.st==='roll'?this.stT:0;this.play(c,T0,hz+8);
  if(this.warm>0.02){c.globalAlpha=this.warm*0.09;R(c,-v.l-60,-60,v.W+120,v.H+120,'#ffd98a');c.globalAlpha=1;}
  if(this.gag==='dark'&&this.st==='roll'&&T0>1.5){const k=T0<1.62||(T0>1.75&&T0<1.9)?0.2:0.62;c.globalAlpha=k;R(c,-v.l-60,-60,v.W+120,v.H+120,'#0c1430');c.globalAlpha=1;}
  for(const y of [hz+47,hz+55]){R(c,428,y,212+v.r+60,4,INK);R(c,428,y,212+v.r+60,1.5,'#b3b3ba');}for(let x=436;x<640+v.r;x+=26)R(c,x,hz+45,5,15,'#5f5146');
  put(c,'camera',548,hz+58);const red=this.st==='action'||this.st==='clap'||this.st==='roll';R(c,559,hz+13,6,6,INK);R(c,560,hz+14,4,4,red&&Math.sin(t*9)>-0.4?'#ff4a3c':'#5a1a18');};
 g.beam=function(c,x,y,d){if(this.warm<0.03)return;const k=this.warm,gr=c.createLinearGradient(x,0,x+d*200,0);gr.addColorStop(0,'rgba(255,240,180,'+0.5*k+')');gr.addColorStop(0.5,'rgba(255,240,180,'+0.16*k+')');gr.addColorStop(1,'rgba(255,240,180,0)');c.fillStyle=gr;c.beginPath();c.moveTo(x,y-10);c.lineTo(x+d*200,y-34);c.lineTo(x+d*200,y+86);c.lineTo(x,y+12);c.fill();
  c.globalAlpha=0.9*k;step(c,x-3,y-11,6,23,'#fffbe0');c.globalAlpha=1;};

 /* one number wheel: a paper drum behind a window */
 g.drum=function(c,k){const d=DR[k],w=this.w[k],n=w.list.length,bad=this.badT>0&&this.bad===k;step(c,d.x-4,DY-4,d.w+8,DH+8,'#0b0c10');step(c,d.x-3,DY-3,d.w+6,DH+6,bad&&Math.sin(this.t*16)>0?'#ff6a55':'#8c8f92');R(c,d.x,DY,d.w,DH,'#f6eeda');
  c.save();c.beginPath();c.rect(d.x,DY,d.w,DH);c.clip();const b=Math.round(w.p),cy=DY+DH/2;for(let i=b-2;i<=b+2;i++){const o=(w.p-i),a=o*PITCH/38,yy=cy+Math.sin(Math.max(-1.5,Math.min(1.5,a)))*40;if(Math.abs(a)>1.5)continue;const v=w.list[((i%n)+n)%n],q=Math.cos(a);c.save();c.translate(d.x+d.w/2,yy);c.scale(1,Math.max(0.2,q));text(c,String(v),0,1,56,q>0.9?INK:'#8d8068','center','J');c.restore();}
  for(let i=0;i<7;i++){c.globalAlpha=0.34-i*0.047;R(c,d.x,DY+i*3,d.w,3,'#1a130c');R(c,d.x,DY+DH-3-i*3,d.w,3,'#1a130c');}c.globalAlpha=1;c.restore();
  R(c,d.x-3,cy-24,4,2,GOLD);R(c,d.x-3,cy+22,4,2,GOLD);R(c,d.x+d.w-1,cy-24,4,2,GOLD);R(c,d.x+d.w-1,cy+22,4,2,GOLD);};
 g.stripes=function(c,x,y,w,h,s){step(c,x,y,w,h,'#0b0c10');c.save();c.beginPath();c.rect(x+2,y+2,w-4,h-4);c.clip();R(c,x,y,w,h,'#1d1f27');c.fillStyle='#f6eeda';for(let i=-1;i<w/40+1;i++){const a=x+i*40;c.beginPath();c.moveTo(a+(s>0?0:h),y);c.lineTo(a+20+(s>0?0:h),y);c.lineTo(a+20+(s>0?h:0),y+h);c.lineTo(a+(s>0?h:0),y+h);c.fill();}c.globalAlpha=0.3;R(c,x,y+h-6,w,4,'#0b0c10');c.globalAlpha=0.35;R(c,x,y+2,w,2,'#ffffff');c.globalAlpha=1;c.restore();};
 g.board=function(c,t){const set=this.st==='set',up=this.st==='hush'||this.st==='action'||this.st==='oops',dy=this.drop*(this.H-this.by+110),j=this.jolt>0?Math.round(Math.sin(this.jolt*60)*this.jolt*9):0;c.save();c.translate(this.bx,this.by+dy+j);c.scale(this.bs,this.bs);
  c.globalAlpha=0.3;step(c,5,7,BW,BH+30,'#1a0c05');c.globalAlpha=1;
  step(c,0,0,BW,BH+6,'#0b0c10');step(c,2,2,BW-4,BH+2,'#2b2e39');step(c,4,4,BW-8,BH-2,'#232630');R(c,4,4,BW-8,2,'#474c5c');
  c.globalAlpha=0.07;for(const q of [[30,112,90],[190,16,70],[120,60,40],[240,118,60]]){R(c,q[0],q[1],q[2],3,'#fff');R(c,q[0]+12,q[1]+4,q[2]*0.6,2,'#fff');}c.globalAlpha=1;
  text(c,'SCENE',DR.s.x+DR.s.w/2,14,18,'#fff4dc','center','J');text(c,'TAKE',DR.t.x+DR.t.w/2,14,18,'#fff4dc','center','J');R(c,187,10,1.5,96,'#8d93a3');R(c,10,109,BW-20,1.5,'#8d93a3');
  text(c,'THE JADE RING',26,121,18,'#cfd4de','left','J');text(c,'MR FANG',BW-26,121,18,'#cfd4de','right','J');
  this.drum(c,'s');this.drum(c,'t');
  for(const a of this.arrows()){const x=DR[a.k].x+DR[a.k].w+6,y=a.d>0?DY:DY+40,pr=this.press&&this.press.id===a.id,d=set?this.off(a.k):0,hi=this.hintT>0&&d&&Math.sign(d)===a.d,o=pr?1.5:0;
   step(c,x,y,42,36,'#0b0c10');step(c,x+1.5,y+1.5+o,39,33-o,hi&&Math.sin(t*9)>-0.2?GOLD:set?'#c98a4c':'#6b5648');R(c,x+4,y+2+o,33,2,set?'#e8b47a':'#806a5a');if(!pr)R(c,x+3,y+31,35,3,set?'#8a5529':'#4e3d33');
   for(let i=0;i<8;i++){const yy=a.d>0?y+10+i*2:y+24-i*2;R(c,x+21-(i+1)*1.5,yy+o,(i+1)*3,2,set?'#fff8e4':'#b3a596');}}
  /* the two striped sticks; the upper one turns on its hinge */
  this.stripes(c,0,-9,BW,12,-1);c.save();c.translate(8,-8);c.rotate(-this.arm);this.stripes(c,-8,-15,BW,17,1);
  const s=up?'Clap':'Ready',lit=set&&!this.off('s')&&!this.off('t')&&this.rt.turn&&this.rt.turn.demo,w=70,x=BW-w-16;if(set||up){panel(c,x,-18,w,23,set||this.st==='action'||this.st==='hush'?GOLD:'#cdbb95',{foot:'#d99a1c',lip:'#fff0b8',flat:true});text(c,s,x+w/2-8,-7,15,INK,'center');for(let i=0;i<5;i++){const yy=up?-3-i*2:-12+i*2;R(c,x+w-13-(i+1),yy,(i+1)*2,2,INK);}}
  c.restore();
  step(c,1,-16,15,15,'#0b0c10');step(c,3,-14,11,11,'#8c8f92');R(c,6,-11,5,5,'#dfe3e8');R(c,8,-10,2,4,'#4a4f5a');
  c.restore();
  /* her two hands */
  const hy=this.by+dy+j+BH*this.bs+44,e=this.bx+3;put(c,'hand',e,hy);put(c,'hand',640-e,hy,true);
  c.fillStyle='#f3efe4';for(const d of this.dust){c.globalAlpha=Math.min(0.85,d.l*1.6);c.fillRect(Math.round(d.x),Math.round(d.y+dy),d.z,d.z);}c.globalAlpha=1;};
 g.countPic=(c,x,y)=>{step(c,x+1,y+9,17,12,INK);step(c,x+2,y+10,15,10,'#3a3f4e');R(c,x+4,y+14,11,1.5,'#cfd4de');step(c,x+1,y+4,17,6,INK);for(let i=0;i<3;i++)R(c,x+3+i*5,y+5,3,3,'#fff4dc');};
 g.draw=function(c,t){const v=this.rt.vw,rt=this.rt,H=this.H,z=this.zoom,q=z*z*(3-2*z),k=1+q,fy=this.hz-22,ty=fy+(Math.round(H*0.56)-fy)*q;c.save();c.translate(320,ty);c.scale(k,k);c.translate(-320,-fy);this.world(c,t);c.restore();
  /* through the camera */
  if(q>0.5){const a=(q-0.5)*2,x0=26,x1=614,y0=46,y1=H-14;c.globalAlpha=a;for(const [x,y,dx,dy] of [[x0,y0,1,1],[x1,y0,-1,1],[x0,y1,1,-1],[x1,y1,-1,-1]]){for(const [o,col] of [[1,INK],[0,'#fff']]){R(c,Math.min(x,x+dx*30)+o,y-1+o,30,3,col);R(c,x-1+o,Math.min(y,y+dy*24)+o,3,24,col);}}
   if(Math.sin(t*6)>-0.3)step(c,x0+12,y0+13,10,10,'#e2382e');text(c,'Scene '+this.scene+'  Take '+this.take,x0+29,y0+20,20,INK,'left','J');text(c,'Scene '+this.scene+'  Take '+this.take,x0+28,y0+19,20,'#fff','left','J');c.globalAlpha=1;}
  if(this.dim>0){c.globalAlpha=this.dim;R(c,-v.l-2,0,v.W+4,v.H+2,'#0b0c10');c.globalAlpha=1;}
  /* Kit and Mr Fang step out of the picture while the camera runs */
  const out=q*150,sp=this.sp,F=this.ft,ks=this.big?3:2,talk=id=>!!(sp&&sp.id===id&&!sp.over),hop=this.st==='end'||(this.st==='cut'&&!this.gag)?Math.abs(Math.sin(t*9))*3:0;
  S.blob(c,66-out,F-2,30,0.25);S.host(c,who('kit'),66-out,F-hop,ks,{talk:talk('kit'),t});S.blob(c,574+out,F-2,30,0.25);S.host(c,who('fang'),574+out,F-(this.st==='end'?hop:0),ks,{talk:talk('fang'),t});
  this.board(c,t);S.toastDraw(c,this,320,46+v.top);
  if(sp&&q<0.6){const kit=sp.id==='kit',call=this.st==='set'&&kit,keep=call&&rt.turn&&!rt.turn.done;if(!sp.over||keep||sp.t<sp.min+0.4||this.st==='set'&&this.again){const test=call&&!(this.badT>0),shown=test?rt.written():kit||rt.level<3||(this.st!=='hush'&&this.st!=='action')||rt.isAuto()&&rt.turn&&rt.turn.demo||!heard(sp.s);S.bubble(c,rt,{x:kit?66:574,y:F-64*ks,text:!kit&&sp.over&&this.st==='set'?'Again, please.'/* short, so it never lies on the arm */:sp.s,shown,p:keep&&!(this.badT>0)?S.left(rt):null,min:4,max:636});}}
  this.fin.draw(c);};
 /* every line this game can say, for the voice list (game/tools/minigame-lines.js) */
 g.allLines=function(){const o=[];for(const n of ALL)o.push(['kit',call(n)],['kit',said(n)],['kit',thats(n)]);for(const n of TAKES)o.push(['kit',take(n)],['kit',its(n)],['kit',saidT(n)],['kit',thatT(n)]);
  o.push(['kit',SAME]);[QUIET,ACTION,SLY,GO,WRAP].concat(DECOY,EARLY,LATE,GOOD,Object.values(GAG)).forEach(s=>o.push(['fang',s]));return o;};
 return g;
});
})();
