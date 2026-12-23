/* EnglishTown mini-game: Can You? (May, Bianjing 1102: a day of jobs on Old Qiao's boat). Plan: plans/05-may/mini-games.md, 7.
   Every job starts with a question: "My arms are tired. Can you row?" She answers with a tile, and "Yes, I can." and "No, I can't."
   are both good English. If she says yes, she has to do it, with her own hands, and each job is a different movement:
     row    slide the oar to the light, left and right, in time        make   hold the ewer over the bowls while the boat rocks
     cook   lift the lid when the rice boils up, then let it down      do     take the rope round the two posts, along the dots
     help   pull the sail up hand over hand and stop at the red mark   can    (always last) bring the mast down before the bridge
   Three things she can't do in the story: swim, drive the ox, read his old letter. A yes there ends in a splash, and the coin is gone.
   A no to a job she can do is good English too, but then Old Qiao does it and keeps the coin.
   Only a wrong sentence costs a heart ("Yes, I can to row."): the wrong bit is crossed out and he asks again. A slip of the hand
   costs the coin. The Rainbow Bridge comes nearer with every job, so she sees how much of the day is left.
   Levels: 1 his words are written, three tiles, and the "I can't" board shows the three things; 2 the words stop halfway, four
   tiles, the board fills in when she finds out; 3 voice only, and her answer names the job, so she must have heard it.
   Keys: arrows (and E) do every job too.
   Pictures: scene-boat (scene_boat.py), item-canyou-* (item_canyou.py). Needs minigames.js, parts.js and stage.js first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,wood,INK,GOLD}=P;
const A='assets/may/',IT=n=>A+'item-canyou-'+n+'.png',ROOM=A+'scene-boat.png',QIAO='assets/characters/figure-bj-qiao.png',HER='assets/characters/figure-bj-her.png';
const clamp=(v,a,b)=>v<a?a:v>b?b:v,ICONS=['row','cook','swim','drive','read','make','help','do','can'];
/* each job, by the word it tests: what he says first, what he asks, the verb in her long answer, can she really do it, what to do */
const JOBS={
 row:{set:'My arms are tired.',q:'Can you row?',v:'row',yes:1,how:'Left, right! Take the oar to the light.',good:'Look at you! You can row!',slip:'Left, right! Not round and round!'},
 cook:{set:"I'm so hungry!",q:'Can you cook rice?',v:'cook rice',yes:1,how:'It boils? Hold the lid up. Then let go.',good:'Mmm! You can cook rice!',slip:'Oh no! The ducks like rice, too.'},
 make:{set:"It's a cold morning.",q:'Can you make tea?',v:'make tea',yes:1,how:'Hold the pot over each bowl.',good:'Good hot tea! Thank you.',slip:'Look! My table likes tea, too.'},
 do:{set:'Look at my hands.',q:'Can you do this?',v:'do it',yes:1,how:'Take the rope round, along the dots.',good:"Good. My boat can't run away now.",slip:"It's okay. I can do it."},
 help:{set:'We have a good wind today.',q:'Can you help me?',v:'help you',yes:1,how:'Pull down, again and again. Stop at the red mark!',good:'Look at it! Now we go fast!',slip:'Too slow! Now the wind is gone.'},
 swim:{set:'Look! Ducks can swim.',q:'Can you swim?',v:'swim',yes:0,good:"No? I can't swim! And it's my river.",slip:"You can't swim! Here, take my hand!"},
 drive:{set:'This ox likes my boat.',q:'Can you drive an ox?',v:'drive an ox',yes:0,good:'No? Nobody can. Look at him!',slip:"You can't drive him. He drives you!"},
 read:{set:'This is my old letter.',q:'Can you read it?',v:'read it',yes:0,good:"No? I can't read it. My cat can!",slip:"No, no! That's my cat's foot!"},
 can:{set:'Look, look! The bridge!',q:'Can you see it?',v:'see it',yes:1,how:'Bring the mast down. Slowly!',good:"My mast is fine! You're good at this!",slip:'My mast! My poor old mast!'}};
const SAY={go:'Good morning! We have a lot of jobs.',what:'Hmm? Say it again.',time:'Hello? Can you hear me?',sit:'No? Then sit down. I can do it.',more:'One more time.',end:"We're in the city! Here are your coins.",fish:"It's a fish!",slow:'Slowly! Slowly!'};
const CROWD=[['bjm1','The mast! The mast!'],['bjw1','Old Qiao! Look up!'],['bjkid','Down! Down!']];
const YES='Yes, I can.',NO="No, I can't.";
/* the slips Mandarin speakers make; the part between the stars is what is wrong */
const BADY=['Yes, I *do*.','Yes, I *am*.','Yes, I *{v} can*.','Yes, I can *to* {v}.',"Yes, *I'm* can."],BADN=["No, I *don't*.",'No, I *not can*.',"No, *I'm not*.","No, I can't *to* {v}.","No, I *don't can*."];
const KS=[6,5,4,3,2,1],BR={6:[0,46,122],5:[48,56,124],4:[106,70,127],3:[178,93,132],2:[273,140,143],1:[0,280,196]};/* the bridge in its sizes: top and height in the sheet, and where its foot stands */
const MX=490,MY=204,TIP=[[8,36],[6,43],[4,52],[5,64],[8,75]];
/* the smooth way round the two posts */
const WAY=[[196,226],[262,198],[320,165],[388,118],[438,165],[388,212],[320,165],[252,118],[202,165],[252,212],[320,165],[372,204],[446,228]];
const spline=(p,n)=>{const o=[],at=i=>p[clamp(i,0,p.length-1)];for(let i=0;i<p.length-1;i++){const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2);for(let k=0;k<n;k++){const t=k/n,u=t*t,w=u*t;o.push([0,1].map(j=>0.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*u+(3*b[j]-a[j]-3*c[j]+d[j])*w)));}}if(p.length)o.push(p[p.length-1].slice());return o;};

/* ---------- long things at any angle, in whole pixels ---------- */
function rod(c,pts,w,cols,mark){const o=[];let left=0;for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],d=Math.hypot(b[0]-a[0],b[1]-a[1])||0.01;let s=left;while(s<=d){o.push([a[0]+(b[0]-a[0])*s/d,a[1]+(b[1]-a[1])*s/d]);s+=1.6;}left=s-d;}
 const W=i=>typeof w==='number'?w:w[0]+(w[1]-w[0])*i/o.length,sq=(p,z,f,dx,dy)=>R(c,Math.round(p[0]-z/2+(dx||0)),Math.round(p[1]-z/2+(dy||0)),Math.round(z),Math.round(z),f);
 o.forEach((p,i)=>sq(p,W(i)+2,INK));o.forEach((p,i)=>sq(p,W(i),cols[1]));o.forEach((p,i)=>{const z=W(i);sq(p,Math.max(1,z*0.36),cols[0],-z*0.26,-z*0.26);if(z>5)sq(p,Math.max(1,z*0.3),cols[2],z*0.34,z*0.34);});
 if(mark)o.forEach((p,i)=>{if(i%4===0)sq(p,Math.max(1,W(i)*0.4),cols[2],1,0);});return o;}
const WOOD3=['#d6a062','#a8713e','#6e4526'],ROPE=['#f2dc95','#d6b868','#8f6f38'],TAUT=['#ffb08a','#e0604a','#962720'];

MiniGames.titles.canyou='Can You?';
MiniGames.register('canyou',function(){
 const g={view:{minH:288},voice:'chan',rulebook:true,clock:[0,16,13,11],cfg:{warm:1,rush:6},minWords:4,maxWords:9,title:'CAN YOU?',capX:380,outro:true,
  card:{host:'Old Qiao',face:'assets/characters/face-bj-qiao.png',goal:'Tell him what you can do. Then do it!'}};
 /* tiles are picked, jobs are done with the arrows held */
 Object.defineProperty(g,'controls',{get:()=>g.ph==='do'?'four':'tap'});
 g.JOBS=JOBS;
 g.makeWords=function(list,ctx,opts){this.level=clamp((opts&&opts.level)|0||1,1,3);const ws=S.take(list,ctx,{n:9,month:5,only:w=>!!JOBS[w.id]});Object.keys(JOBS).forEach(id=>{if(!ws.some(w=>w.id===id))ws.push(Object.assign({isNew:false},S.word(id)||{id,t:id}));});
  /* can, can't, do and help keep their own word card; the jobs show the thing she did */
  ws.forEach(w=>{w.isNew=!!w.isNew;if(w.pic===true&&/^(can|cant|do|help)$/.test(w.id)){delete w.draw;return;}w.draw=(c,x,y,s)=>this.icon(c,w.id,x,y,12*s);});return ws;};
 g.init=function(rt){this.rt=rt;this.fin=new S.Finger(this);this.ph='gap';this.w=0.4;this.j=null;this.tk=null;this.tiles=[];this.line=null;this.her=null;this.cry=[];this.t=0;this.act=0;this.glow=0;this.near=6;this.sail=0;this.sailTo=0;this.mast=0;this.herAt={x:560,y:0,wet:0};this.fx=[];this.drift=0;this.v=1;this.dark=0;this.seen={};this.gone=0;this.nod=0;this.out=0;this.hi=0;
  this.rip=[];for(let i=0;i<30;i++)this.rip.push({u:Math.random()*2-1,p:Math.random(),l:Math.random()});
  if(this.level===1)['swim','drive','read'].forEach(k=>{this.seen[k]=1;});
  S.preload([ROOM,QIAO,HER,A+'prop-bj-ox.png',A+'prop-bj-ducks.png',A+'prop-bj-cat-sack.png'].concat(['bridge','bridges','pot','tea','tray','bitt','sail','letter','icons'].map(IT)));
  /* the day: five jobs and two of the three she can't do, never one after the other, and the bridge at the end */
  const by=id=>rt.words.find(w=>w.id===id),yes=shuffle(['row','cook','make','do','help']),no=shuffle(['swim','drive','read']).slice(0,2),i=1+Math.floor(Math.random()*2),order=yes.slice();order.splice(i,0,no[0]);order.splice(i+2+Math.floor(Math.random()*2),0,no[1]);
  const demo=rt.dir.q.filter(x=>x.demo).map(x=>Object.assign(x,{word:by('row')}));if(demo.length&&order[0]==='row'){order[0]=order[order.length-1];order[order.length-1]='row';}
  rt.dir.q=demo.concat(order.map((id,k)=>({word:by(id),phase:k?'rush':'warm',pic:false,text:true})).filter(t=>t.word));this.onView(rt.vw);};
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),ex=this.ex=Math.max(0,fl-288);this.top=v.top||0;this.tH=ex>120?54:46;this.tY=Math.round(fl-this.tH-6-Math.min(18,ex*0.12));this.sY=Math.round(Math.min(fl-32,288+ex*0.35));};
 g.cols=function(){const n=this.tiles.length||3,w=n>3?148:196,gap=n>3?9:12,x0=Math.round(320-(n*w+(n-1)*gap)/2);return {w,x:i=>x0+i*(w+gap)};};
 g.live=function(){const t=this.rt.turn;return !!t&&!t.done&&this.ph==='ask';};
 g.written=function(){const rt=this.rt;return !rt.turn||rt.written(rt.turn);};

 /* ---------- a job: he asks ---------- */
 g.next=function(){const rt=this.rt,n0=rt.dir.met.length,t=rt.nextTurn();if(!t){this.finish();return;}
  if(t.special){const w=rt.words.find(x=>x.id==='can');rt.dir.met.length=n0;if(rt.dir.met.indexOf(w)<0)rt.dir.met.push(w);t.word=w;if(window.UI)try{UI.answer='can';}catch(e){}this.near=2;this.sailTo=0;}
  else{const pl=rt.plan();this.near=KS[Math.min(3,Math.floor(pl.done*4/Math.max(1,pl.n-1)))];}
  this.id=t.word.id;const J=this.j=JOBS[this.id];this.tk=null;this.setup();this.makeTiles();this.ph='ask';this.act=0;this.her=null;this.sorry=0;this.herAt.x=560;
  const set=t.phase==='again'?SAY.more:J.set;this.line={s:set+' '+J.q,hide:!this.written()};S.speak(rt,[['chan',set],['chan',J.q]],rt.dir.slow);Sound.place();};
 g.makeTiles=function(){const J=this.j,lv=this.level,t=this.rt.turn,v=J.v,o=[],bad=s=>{const m=s.replace('{v}',v).split('*');return {s:m.join(''),a:m[0],b:m[1]};},long=lv===3&&!t.demo;
  const Y=long?'Yes, I can '+v+'.':YES,N=long?"No, I can't "+v+'.':NO;o.push({s:Y,ok:1},{s:N,ok:-1});const by=shuffle(BADY.filter(s=>!(long&&s.indexOf('{v}')<0))),bn=shuffle(BADN.filter(s=>!(long&&s.indexOf('{v}')<0)));
  if(lv===1||t.demo)o.push(bad(pick([by[0],bn[0]])));else if(lv===2)o.push(bad(by[0]),bad(bn[0]));
  else{const u=pick(Object.keys(JOBS).filter(k=>k!==this.id&&JOBS[k].v!==v&&k!=='can'));o.push({s:(Math.random()<0.5?'Yes, I can ':"No, I can't ")+JOBS[u].v+'.',b:JOBS[u].v},bad(pick([by[0],bn[0]])));o[2].a=o[2].s.slice(0,o[2].s.length-o[2].b.length-1);}
  this.tiles=shuffle(o).map(x=>Object.assign(x,{y:1}));};
 g.onHear=function(){const rt=this.rt;if(this.live()){S.speak(rt,[['chan',this.j.q]],rt.dir.slow);}else if(this.j)S.speak(rt,[['chan',this.j.q]]);};
 g.onHint=function(){const rt=this.rt,t=rt.turn;if(this.ph==='do'){this.hi=3;return;}if(!this.live())return;if(!t.hint){t.hint=true;if(!t.demo)rt.ctx.hints=(rt.ctx.hints|0)+1;}Sound.pop();this.line.hide=false;this.glow=6;S.speak(rt,[['chan',this.j.q]],true);};
 g.want=function(){return this.j.yes?1:-1;};
 g.answer=function(i){const rt=this.rt,t=rt.turn,o=this.tiles[i];if(!this.live()||rt.lockT>0||!o||o.gone)return;const q=this.cols(),x=q.x(i)+q.w/2,J=this.j;
  if(!o.ok){rt.fxWrong(x,this.tY);if(!t.missed)rt.markMiss();o.gone=1;rt.test(o.s[0]==='Y'?'can':'cant',false);if(rt.failed)return;this.sorry=1;this.nod=0.7;this.line={s:SAY.what+' '+J.q,hide:!this.written()};S.speak(rt,[['chan',SAY.what],['chan',J.q]]);if(t.clock)t.clock.t=Math.max(t.clock.t,t.clock.max*0.7);return;}
  if(!t.missed)rt.test(o.ok>0?'can':'cant',true);o.win=1;t.clock=null;rt.fxRight(x,this.tY);this.glow=0;this.her={s:o.s,t:1.3};this.line=null;S.speak(rt,[['nar',o.s]]);this.said=o.ok;this.ph='said';this.w=rt.auto&&!t.demo?0.45:0.95;};
 g.onTimeUp=function(t){const rt=this.rt,w=this.want();this.tiles.forEach(o=>{if(o.ok===w)o.win=1;});this.line={s:SAY.time};this.nod=0.7;S.speak(rt,[['chan',SAY.time]]);rt.endTurn(t);this.ph='after';this.w=2;};
 g.go=function(){const rt=this.rt,t=rt.turn,J=this.j;if(this.said>0&&J.yes){this.ph='do';this.tk.T=0;this.hi=2.6;this.say2=0;if(this.id==='can')this.shout=0;return;}
  if(this.said<0&&!J.yes){this.seen[this.id]=1;this.ok(J.good,1);return;}
  rt.slip();if(this.said<0){this.ok(SAY.sit,0);this.he=1.6;return;}
  /* she said yes, and she can't */
  this.seen[this.id]=1;this.ph='oops';this.T=0;this.o1=0;};
 g.ok=function(s,good){const rt=this.rt;rt.fxAt={x:320,y:200};rt.endTurn();this.line={s};this.nod=0.7;S.speak(rt,[['chan',s]]);this.ph='after';this.w=rt.auto?1:1.7;if(good&&rt.combo>2)Sound.star(1);};
 /* a hand task is over */
 g.done=function(ok){if(this.ph!=='do')return;const rt=this.rt,J=this.j;this.fin.stop();this.hold=false;if(ok){Sound.right(6);rt.fxHearts(320,150);}else{rt.slip();Sound.boing();}this.tk.end=1;this.tk.ok=ok;if(this.id==='can'){this.ph='pass';this.T=0;this.passOk=ok;return;}if(this.id==='row'&&ok)this.v=4;this.ok(ok?J.good:J.slip,ok);};
 g.finish=function(){if(this.gone)return;this.gone=1;this.ph='over';this.rt.endRound();};

 /* ---------- the hand tasks ---------- */
 const TK=g.TK={
  row:{init:k=>{k.x=320;k.tx=320;k.side=-1;k.p=0;k.n=0;k.need=8;k.miss=0;k.on=0;k.sp=0;},
   step(k,dt,sp){if(g.rt.held('left')){k.tx=212;k.on=1;}if(g.rt.held('right')){k.tx=428;k.on=1;}k.x+=(k.tx-k.x)*Math.min(1,dt*13);if(!k.on&&k.T<3.5)return;const per=1.12/Math.pow(sp,0.7);k.p+=dt/per;if(k.p>=1){k.p-=1;const X=k.side<0?212:428,hit=Math.abs(k.x-X)<46;if(hit){k.n++;g.v=Math.min(4.2,g.v+1.2);Sound.tone(k.side<0?262:330,0.1,'triangle',0.09,k.side<0?220:280);g.drops(320-(k.x-320)*0.5,158,9);}else{k.miss++;Sound.tone(180,0.14,'triangle',0.07,120);k.bad=0.4;}k.side*=-1;if(k.n>=k.need)g.done(true);else if(k.miss>=5)g.done(false);}if(k.bad>0)k.bad-=dt;},
   pt:(k,x)=>{k.on=1;k.tx=clamp(x,205,435);},k:k=>k.n/k.need,T:17,
   draw(c,k,t){for(const s of [-1,1]){const X=s<0?212:428,on=k.side===s&&g.ph==='do';c.globalAlpha=on?1:0.4;S.blob(c,X,240,25,0.35);const r=on?20+Math.round((1-k.p)*16):19;c.strokeStyle=INK;c.lineWidth=6;c.beginPath();c.ellipse(X,238,r,r*0.5,0,0,7);c.stroke();c.strokeStyle=on?(k.bad>0?'#e0604a':GOLD):'#fff4dc';c.lineWidth=3;c.beginPath();c.ellipse(X,238,r,r*0.5,0,0,7);c.stroke();if(on){c.globalAlpha=0.35+0.2*Math.sin(t*9);c.fillStyle='#ffe79a';c.beginPath();c.ellipse(X,238,19,9.5,0,0,7);c.fill();}c.globalAlpha=1;c.lineWidth=1;}
    const hx=k.x,bx=320-(hx-320)*0.62,px=320,py=177;rod(c,[[bx,148],[px,py],[hx,236]],[6,9],WOOD3);const dx=bx-px,dy=148-py,d=Math.hypot(dx,dy),ux=dx/d,uy=dy/d;rod(c,[[bx-ux*4,148-uy*4],[bx+ux*18,148+uy*18]],13,WOOD3);R(c,px-7,py-5,14,4,INK);R(c,px-6,py-4,12,2,'#d6b868');rod(c,[[hx-9,238],[hx+9,234]],8,['#f2dc95','#c9a866','#8f6f38']);}},
  cook:{init:k=>{k.f=0;k.c=0;k.up=0;k.spill=0;k.lid=0;k.bad=0;},T:19,k:k=>k.c,
   step(k,dt,sp){const open=g.hold||g.rt.held('up');k.up=open?1:0;k.lid+=((open?1:0)-k.lid)*Math.min(1,dt*13);if(open)k.f=Math.max(0,k.f-dt*1.5);else{k.f+=dt*0.36*Math.pow(sp,0.8)*(0.8+0.4*Math.sin(k.T*2.1));k.c+=dt*0.135*Math.pow(sp,0.3);}if(k.bad>0)k.bad-=dt;
    if(k.f>0.62&&!open){k.tick=(k.tick||0)-dt;if(k.tick<=0){k.tick=0.16;Sound.tone(520+Math.random()*80,0.03,'square',0.03);}}if(k.f>=1){k.f=0.5;k.spill++;k.bad=0.7;g.rt.shake(0.2);Sound.tone(900,0.4,'sawtooth',0.03,300);for(let i=0;i<14;i++)g.fx.push({x:290+Math.random()*60,y:190+Math.random()*30,vx:(Math.random()-0.5)*50,vy:-60-Math.random()*50,l:0.7,c:'#f6f0de',r:3});if(k.spill>=3){g.done(false);return;}}
    if(open&&Math.random()<dt*20||Math.random()<dt*4)g.fx.push({x:285+Math.random()*70,y:178,vx:(Math.random()-0.5)*14,vy:-30-Math.random()*20,l:1,c:'#fffaf0',r:3+Math.random()*3,up:1});if(k.c>=1)g.done(true);},
   draw(c,k,t){const im=pic(IT('pot')),x=256,y=132;S.blob(c,320,262,72,0.4);if(im){const f=k.bad>0?4:Math.min(3,Math.floor(k.f*4+0.2));c.drawImage(im,(g.ph==='do'||k.end?f:0)*128,0,128,128,x,y,128,128);const lift=Math.round(k.lid*46),rat=!k.up&&k.f>0.55&&g.ph==='do'?Math.round(Math.sin(t*50)*1.5+(k.f-0.55)*8):0;c.drawImage(im,640,0,128,128,x+Math.round(k.lid*10),y-66-lift-rat,128,128);}
    if(g.ph==='do'){const hot=k.f>0.6&&!k.up;if(hot||g.hi>0&&!k.up&&k.f>0.35){const q=Math.round(Math.sin(t*8)*3);for(let i=0;i<9;i++)R(c,320-9+i,84+q+Math.abs(i-0)*0-0+(8-i>i?8-i:i)-4,2,0,GOLD);g.arrow(c,320,98+q,-1);}}}},
  make:{init:k=>{k.n=g.level===1?2:3;k.x=g.level===1?410:440;k.tx=k.x;k.f=Array(k.n).fill(0);k.tilt=0;k.spill=0;k.on=false;k.b=0;},T:19,k:k=>k.f.reduce((a,b)=>a+b,0)/k.n,
   cup:(k,i)=>(k.n===2?[236,372]:[200,300,400])[i]+Math.sin(k.b+i*0.5)*(20+g.level*4),
   step(k,dt,sp){const rt=g.rt,I=TK.make;k.b+=dt*1.25*Math.pow(sp,0.7);const kd=(rt.held('right')?1:0)-(rt.held('left')?1:0);if(kd)k.tx=clamp(k.tx+kd*dt*230,150,500);k.x+=(k.tx-k.x)*Math.min(1,dt*16);const pour=g.hold||k.key;k.tilt+=((pour?1:0)-k.tilt)*Math.min(1,dt*(pour?7:12));k.pour=k.tilt>0.72;k.hit=-1;if(k.pour){for(let i=0;i<k.n;i++)if(Math.abs(I.cup(k,i)-k.x)<25)k.hit=i;const h=k.hit;if(h>=0&&k.f[h]<1){k.f[h]=Math.min(1,k.f[h]+dt*0.62);k.tick=(k.tick||0)-dt;if(k.tick<=0){k.tick=0.11;Sound.tone(300+k.f[h]*420,0.06,'sine',0.045);}if(k.f[h]>=1){Sound.right(2+h);g.drops(I.cup(k,h),214,4,'#d9d08a');}}
      else{k.spill+=dt;if(Math.random()<dt*24)g.fx.push({x:k.x,y:h>=0?222:234,vx:(Math.random()-0.5)*90,vy:-40-Math.random()*40,l:0.4,c:'#b7a95a',r:2});}}if(k.f.every(f=>f>=1))g.done(true);else if(k.spill>2)g.done(false);},
   draw(c,k,t){const tr=pic(IT('tray')),im=pic(IT('tea')),I=TK.make;S.blob(c,320,276,160,0.35);if(tr)c.drawImage(tr,155,216);if(k.spill>0.05){c.globalAlpha=0.6;c.fillStyle='#8e8140';c.beginPath();c.ellipse(320,232,18+Math.min(1,k.spill/2)*110,5,0,0,7);c.fill();c.globalAlpha=1;}
    if(im)for(let i=0;i<k.n;i++){const x=Math.round(I.cup(k,i)),fr=k.f[i]>=1?5:k.f[i]<=0?0:1+Math.min(3,Math.floor(k.f[i]*4));c.globalAlpha=0.3;c.fillStyle='#2a1206';c.beginPath();c.ellipse(x,233,24,5,0,0,7);c.fill();c.globalAlpha=1;c.drawImage(im,fr*64,104,64,44,x-32,192,64,44);if(k.f[i]>=1){step(c,x-8,226,16,14,INK);step(c,x-7,227,14,12,'#2f9e68');P.tick(c,x-5,230,1.4);}}
    const fr=clamp(Math.round(k.tilt*4),0,4),T=TIP[fr],px=Math.round(k.x-T[0]),py=72+Math.round((1-k.tilt)*3);if(k.pour){const y1=k.hit>=0?202:232,y0=py+T[1];R(c,k.x-3,y0,6,y1-y0,INK);R(c,k.x-2,y0,4,y1-y0,'#b7a95a');R(c,k.x-2,y0,1,y1-y0,'#ece6a8');}else if(g.ph==='do')for(let y=py+T[1]+8;y<196;y+=9)R(c,k.x-1,y,2,4,'#fff4dc');
    if(im)c.drawImage(im,fr*120,0,120,104,px,py,120,104);}},
  do:{init:k=>{k.i=0;k.e=WAY[0].slice();k.on=false;k.far=0;k.tight=0;},T:17,k:k=>k.i/(WAY.length-1),
   step(k,dt){const rt=g.rt,dx=(rt.held('right')?1:0)-(rt.held('left')?1:0),dy=(rt.held('down')?1:0)-(rt.held('up')?1:0);if(dx||dy){k.on=true;TK.do.pt(k,clamp(k.e[0]+dx*dt*210,176,464),clamp(k.e[1]+dy*dt*210,96,240));}},
   pt(k,x,y){if(!k.on)return;const n=WAY[k.i+1];if(!n)return;k.e=[clamp(x,168,472),clamp(y,88,246)];const a=WAY[k.i],d=Math.hypot(n[0]-x,n[1]-y);if(d<24){k.i++;Sound.tone(400+k.i*45,0.06,'triangle',0.06);if(k.i>=WAY.length-1){k.e=WAY[k.i].slice();g.done(true);}return;}
    /* too far from the way round: the rope falls off one place */
    const vx=n[0]-a[0],vy=n[1]-a[1],q=clamp(((x-a[0])*vx+(y-a[1])*vy)/(vx*vx+vy*vy),0,1),off=Math.hypot(a[0]+vx*q-x,a[1]+vy*q-y);if(off>52){k.on=false;k.i=Math.max(0,k.i-1);k.e=WAY[k.i].slice();k.bad=0.5;Sound.boing();}},
   down(k,x,y){k.on=Math.hypot(k.e[0]-x,k.e[1]-y)<70||g.level===1;if(k.on)TK.do.pt(k,k.e[0],k.e[1]);return true;},up(k){k.on=false;if(!k.end)k.e=WAY[k.i].slice();},
   draw(c,k,t){const im=pic(IT('bitt'));P.shade?0:0;c.globalAlpha=0.35;step(c,174,96,300,150,'#1a0c05');c.globalAlpha=1;if(im)c.drawImage(im,170,90);if(k.end&&k.ok)k.tight=Math.min(1,k.tight+0.06);
    const live=g.ph==='do',all=k.all||(k.all=spline(WAY,8));if(live)for(let i=k.i*8;i<all.length;i+=3){const near=i<k.i*8+24;if(g.level===3&&!near&&g.hi<=0)break;c.globalAlpha=near?1:0.55;R(c,all[i][0]-2.5,all[i][1]-2.5,5,5,INK);R(c,all[i][0]-1.5,all[i][1]-1.5,3,3,near?GOLD:'#fff4dc');}c.globalAlpha=1;
    const q=k.tight,pull=p=>{const s=p[0]<320?252:388,d=Math.hypot(p[0]-s,p[1]-165);if(Math.abs(p[0]-320)<30||d>66)return p;const r=d+(36-d)*q;return [s+(p[0]-s)*r/d,165+(p[1]-165)*r/d];};
    const pts=[[150,262],[176,240]].concat(WAY.slice(0,k.i+1).map(pull));if(live)pts.push(k.e);rod(c,spline(pts,8),7,ROPE,true);if(live){const n=WAY[k.i+1];if(n)S.ring(c,n[0],n[1],13,t,GOLD);R(c,k.e[0]-5,k.e[1]-5,10,10,INK);R(c,k.e[0]-4,k.e[1]-4,8,8,'#e0604a');R(c,k.e[0]-3,k.e[1]-3,3,3,'#ffb08a');}}},
  help:{init:k=>{k.h=0.04;k.y=null;k.off=0;k.bad=0;},T:18,k:k=>Math.min(1,k.h/0.93),
   step(k,dt,sp){if(k.key>0){const d=Math.min(k.key,dt*0.9);k.key-=d;k.h+=d;}if(!(g.hold&&k.mv>0)&&k.h<0.92)k.h=Math.max(0.03,k.h-dt*0.085*sp);if(k.mv>0)k.mv-=dt;if(k.bad>0)k.bad-=dt;if(k.h>=0.92&&!k.end){k.still=(k.still||0)+dt;if(k.still>0.35&&!(k.mv>0)||k.still>1.1)g.done(true);}else k.still=0;if(k.h>1.09){k.h=0.7;k.bad=0.8;k.over=(k.over|0)+1;Sound.boing();if(k.over>1)g.done(false);}g.sail=k.h;},
   down(k,x,y){k.y=y;return true;},pt(k,x,y){const d=y-k.y;k.y=y;if(d>0&&!k.end){k.h+=d/620;k.off+=d;k.mv=0.12;k.tick=(k.tick||0)+d;if(k.tick>36){k.tick=0;Sound.tone(150+k.h*120,0.07,'sawtooth',0.03,120);}}},up(k){k.y=null;},
   draw(c,k,t){const live=g.ph==='do',X=330;rod(c,[[X,-6],[X,226]],6,ROPE);const o=((k.off%24)+24)%24;for(let y=o-24;y<224;y+=12){R(c,X-3,y,3,2,ROPE[2]);R(c,X,y+2,3,2,ROPE[2]);}[[0,0],[5,5],[-4,9]].forEach(([a,b])=>{c.strokeStyle=INK;c.lineWidth=7;c.beginPath();c.ellipse(X+a,234+b,25,8,0,0,7);c.stroke();c.strokeStyle=ROPE[1];c.lineWidth=4;c.beginPath();c.ellipse(X+a,234+b,25,8,0,0,7);c.stroke();});c.lineWidth=1;
    if(live){const y=k.y!=null?clamp(k.y-g.lift,56,214):null;if(y!=null){for(const d of [-1,1]){step(c,X-11,y-8+d*7,22,13,INK);step(c,X-10,y-7+d*7,20,11,'#f2c096');R(c,X-8,y-6+d*7,16,2,'#ffdcbc');}}else{const q=(t*1.1)%1;g.arrow(c,X+30,90+q*70,1);g.arrow(c,X+30,66+q*70,1);}}}},
  can:{init:k=>{k.a=0;k.to=0;k.st=0;k.y=null;k.p=0;k.bad=0;},T:99,k:k=>k.a/90,
   step(k,dt,sp){const lim=11.5/Math.pow(sp,0.75);if(g.rt.held('down'))k.to=Math.min(90,Math.max(k.to,k.a)+dt*40);k.p+=dt/lim;const V=32;k.to=Math.min(k.to,k.a+44);const gap=k.to-k.a,m=Math.min(Math.max(0,gap),V*dt);k.a=Math.min(90,k.a+m);/* pulled faster than the rope can run: it creaks, turns red, and after a second it goes */k.st=clamp(k.st+dt*(gap>13?0.85:-1.4),0,1);if(gap>13){k.tick=(k.tick||0)-dt;if(k.tick<=0){k.tick=0.14;Sound.tone(140+k.st*90,0.09,'sawtooth',0.035,110);}}g.mast=k.a;g.near=k.p<0.55?2:1;
    if(k.st>0.35&&!(k.told>0)){k.told=3;S.speak(g.rt,[['chan',SAY.slow]]);g.line={s:SAY.slow};}if(k.told>0){k.told-=dt;if(k.told<1.4)g.line=null;}
    if(k.st>=1){g.crash();g.done(false);return;}const sh=k.p>0.12?1:0;if(sh&&g.shout<3&&k.p>0.12+g.shout*0.22){const q=CROWD[g.shout];g.cry.push({s:q[1],i:g.shout,t:1.8});if(!(k.told>0))S.speak(g.rt,[q]);g.shout++;}
    if(k.a>=88)g.done(true);else if(k.p>=1){g.crash();g.done(false);}},
   down(k,x,y){k.y=y;k.x=x;return true;},pt(k,x,y){const d=Math.max(0,y-k.y)+Math.max(0,(k.x-x)*0.5);k.y=y;k.x=x;k.to=clamp(Math.max(k.to,k.a)+d*0.62,0,92);},up(k){k.to=k.a;k.y=null;},
   draw(c,k,t){if(g.ph==='do'&&k.y==null&&k.a<80){const a=(-90-k.a-14-((t*0.8)%1)*20)*Math.PI/180,r=118;g.arrow(c,MX+Math.cos(a)*r-22,MY+Math.sin(a)*r+16,1);}}}};
 g.lift=0;
 g.crash=function(){this.mast=90;this.rt.shake(0.5);Sound.bang();for(let i=0;i<16;i++)this.fx.push({x:220+Math.random()*250,y:180,vx:(Math.random()-0.5)*160,vy:-90-Math.random()*90,l:0.7,c:pick(['#d6a062','#8f5c32','#f2dc95']),r:3});};
 g.arrow=function(c,x,y,d){x=Math.round(x);y=Math.round(y);const f=[[-3,-9,7,9],[-9,0,19,3],[-6,3,13,3],[-3,6,7,3]];for(const [e,col] of [[1.5,INK],[0,GOLD]])f.forEach(q=>{const yy=d>0?q[1]:-q[1]-q[3];R(c,x+q[0]-e,y+yy-e,q[2]+e*2,q[3]+e*2,col);});};
 g.drops=function(x,y,n,col){for(let i=0;i<n;i++)this.fx.push({x:x+(Math.random()-0.5)*16,y,vx:(Math.random()-0.5)*90,vy:-50-Math.random()*80,l:0.5+Math.random()*0.3,c:col||pick(['#e8f2ea','#a9bfa6','#cfe0d8']),r:2+Math.random()*2});};
 g.setup=function(){const T=TK[this.id];if(!T)return;this.tk={T:0};T.init(this.tk);};
 g.onDown=function(x,y){if(this.live()){const q=this.cols();for(let i=0;i<this.tiles.length;i++){const X=q.x(i);if(x>=X-4&&x<=X+q.w+4&&y>=this.tY-6){Sound.pop();this.answer(i);return true;}}return false;}
  if(this.ph!=='do')return false;const k=this.tk,T=TK[this.id];this.hold=true;this.lift=S.holdY();
  if(this.id==='make'){k.grab=y<196&&Math.abs(x-(k.x+50))<74?k.x-x:0;k.tx=clamp(x+k.grab,150,500);return true;}if(T.down)return T.down(k,x,y);if(T.pt)T.pt(k,x,y);return true;};
 g.onMove=function(x,y){if(this.ph!=='do'||!this.hold)return;const k=this.tk,T=TK[this.id];if(this.id==='make')k.tx=clamp(x+k.grab,150,500);else if(T.pt)T.pt(k,x,y);};
 g.onUp=function(){this.hold=false;const T=this.tk&&TK[this.id];if(T&&T.up&&this.ph==='do')T.up(this.tk);};
 g.onDir=function(a){if(this.ph!=='do')return;const k=this.tk;if(this.id==='help'&&a==='down'){k.key=0.13;k.mv=0.2;k.off+=60;Sound.tone(170,0.07,'sawtooth',0.03,120);}};
 g.onAct=function(){if(this.ph==='do'&&this.id==='make')this.tk.key=!this.tk.key;};
 g.targets=function(){if(!this.live())return [];const q=this.cols();return this.tiles.map((o,i)=>({id:'t'+i,x:q.x(i),y:this.tY,w:q.w,h:this.tH,g:o.gone})).filter(o=>!o.g).map(o=>({id:o.id,x:o.x,y:o.y,w:o.w,h:o.h}));};
 g.pick=function(id){this.answer(+id.slice(1));};

 g.update=function(dt){const rt=this.rt,talk=rt.talkT>0,t=rt.turn;this.t+=dt;if(this.glow>0)this.glow-=dt;if(this.hi>0)this.hi-=dt;if(this.nod>0)this.nod-=dt;if(this.her&&(this.her.t-=dt)<=0)this.her=null;if(this.he>0)this.he-=dt;
  this.v+=(1-this.v)*Math.min(1,dt*0.7);for(const r of this.rip){r.p+=dt*0.10*this.v*(0.5+r.p);if(r.p>1){r.p=0;r.u=Math.random()*2-1;}}this.drift+=dt;
  for(const f of this.fx){f.x+=f.vx*dt;f.y+=f.vy*dt;if(!f.up)f.vy+=300*dt;f.l-=dt;}this.fx=this.fx.filter(f=>f.l>0);this.cry.forEach(q=>{q.t-=dt;});this.cry=this.cry.filter(q=>q.t>0);
  this.tiles.forEach(o=>{const a=this.ph==='ask'||o.win&&(this.ph==='said'||this.ph==='after'&&!this.said)?0:1;o.y+=(a-o.y)*Math.min(1,dt*12);});
  if(this.ph!=='do'||this.id!=='help'){if(this.tk&&this.id==='help'&&this.tk.end){this.sailTo=this.tk.ok?0.96:0;}this.sail+=(this.sailTo-this.sail)*Math.min(1,dt*3);}
  if(this.herAt.wet>0)this.herAt.wet-=dt;
  if(this.ph==='gap'){this.w-=dt;if(this.w<=0){if(!this.hello){this.hello=1;this.line={s:SAY.go};S.speak(rt,[['chan',SAY.go]]);this.w=rt.auto?0.6:1.4;this.ph='hello';}else this.next();}}
  else if(this.ph==='hello'){this.w-=dt;if(this.w<=0&&!talk)this.next();}
  else if(this.ph==='said'){this.w-=dt;if(this.w<=0&&!talk)this.go();}
  else if(this.ph==='do'){const k=this.tk,T=TK[this.id],sp=clamp(rt.speed(),0.75,1.9);k.T+=dt;T.step(k,dt,sp);if(this.ph==='do'&&k.T>T.T*(t.demo?1.5:1))this.done(this.id==='help'&&k.h>0.88);}
  else if(this.ph==='oops')this.oops(dt);
  else if(this.ph==='pass')this.pass(dt);
  else if(this.ph==='after'){this.w-=dt;if(this.w<=0&&!talk){this.line=null;this.tk=null;this.said=0;this.tiles=[];if(t&&t.special||rt.noMore){rt.nextTurn();this.finish();}else{this.ph='gap';this.w=0.15;}}}
  this.auto(dt);this.fin.step(dt);};
 /* yes to a thing she can't do */
 g.oops=function(dt){const J=this.j,h=this.herAt,rt=this.rt,T=this.T+=dt,say=s=>{this.o1++;this.line={s};S.speak(rt,[['chan',s]]);};
  if(this.id==='swim'){if(T<0.5)h.x=560-T*340;else if(T<1.15){const q=(T-0.5)/0.65;h.x=390;h.y=-Math.sin(q*2.4)*70+q*60;h.over=q>0.5;}else{h.over=true;h.y=96+Math.sin(T*7)*5;if(!this.o1){this.o1=1;Sound.tone(300,0.5,'sawtooth',0.05,80);rt.shake(0.2);this.drops(390,172,40);this.drops(390,172,20);}if(Math.random()<dt*14)this.drops(390+(Math.random()-0.5)*40,172,3);if(T>1.9&&this.o1===1){say(J.slip);}if(T>3.3){h.over=false;h.y=0;h.x=560;h.wet=3;this.end2();}}}
  else if(this.id==='drive'){if(T<0.7)h.x=560-T*200;else if(T<1.7){if(!this.o1){this.o1=1;this.moo=1.6;Sound.tone(120,0.7,'sawtooth',0.07,90);}}else if(T<3.6){if(this.o1===1)say(J.slip);const q=(T-1.7);this.ox=q*q*150;h.x=420+this.ox;h.y=-Math.abs(Math.sin(T*16))*6;}else{h.x+=(560-h.x)*Math.min(1,dt*6);h.y=0;if(T>4.4)this.end2();}}
  else{if(T>0.2&&!this.o1){this.o1=1;this.her={s:SAY.fish,t:1.6};S.speak(rt,[['nar',SAY.fish]]);}if(T>1.6&&this.o1===1)say(J.slip);if(T>3.2)this.end2();}};
 g.end2=function(){const rt=this.rt;if(rt.talkT>0)return;this.ox=this.id==='drive'?999:0;rt.endTurn();this.ph='after';this.w=0.4;};
 /* under the bridge */
 g.pass=function(dt){const rt=this.rt,J=this.j,T=this.T+=dt;this.v=4;if(T<0.25)return;if(T<1.5){this.near=T<0.6?1:T<1?0.5:0;this.dark=clamp((T-0.35)*2,0,0.72);}else{this.near=-1;this.dark=Math.max(0,this.dark-dt*1.6);if(!this.o3){this.o3=1;Sound.star(0);setTimeout(()=>Sound.star(1),160);}}
  if(T>2.1&&!this.o4){this.o4=1;const s=this.passOk?J.good:J.slip;rt.fxAt={x:320,y:180};rt.endTurn();this.line={s};this.nod=0.8;S.speak(rt,[['chan',s]]);}if(T>3.8&&this.o4===1&&!(rt.talkT>0)){this.o4=2;this.line={s:SAY.end};S.speak(rt,[['chan',SAY.end]]);this.nod=0.8;}if(T>(rt.auto?4.6:5.6)&&this.o4===2&&!(rt.talkT>0)&&!this.gone){rt.nextTurn();this.finish();}};

 /* ---------- it plays itself, with the same finger ---------- */
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}const t=rt.turn;
  if(this.live()){if(f.busy()||rt.talkT>0||rt.lockT>0)return;this.act+=dt;if(this.act<(t.demo?0.9:0.4))return;this.act=0;let i=this.tiles.findIndex(o=>o.ok===this.want());if(rt.auto&&rt.err&&!t.demo&&Math.random()<rt.err){const b=this.tiles.map((o,j)=>j).filter(j=>!this.tiles[j].gone&&j!==i);i=pick(b);}
   const q=this.cols(),x=q.x(i)+q.w/2,y=this.tY+this.tH*0.6;f.x=x+50;f.y=y-30;f.go([[x,y,0.12]],null,t.demo?170:420);return;}
  if(this.ph!=='do')return;const k=this.tk,id=this.id,sloppy=rt.auto&&!t.demo&&k.T<0.1&&Math.random()<rt.err;if(sloppy)k.lazy=1;if(k.lazy)return;
  if(id==='row'){if(!f.busy()||k.last!==k.side){k.last=k.side;const X=k.side<0?212:428;if(!f.busy())f.go([[320,250],[X,250,9]],null,560);else f.p=[[X,250,9]],f.i=0,f.w=0;}}
  else if(id==='cook'){if(!f.busy()&&k.f>0.68)f.go([[330,170,0.42]],null,900);}
  else if(id==='make'){const i=k.f.findIndex(q=>q<1);if(i<0)return;const X=TK.make.cup(k,i);if(f.busy()&&k.ai!==i){f.stop();}else if(!f.busy()){k.ai=i;k.grab=0;f.x=X+30;f.y=150;f.go([[X,205],[X,205,9]],null,500);}else if(f.down){f.x=X;f.y=205;this.onMove(X,205);}}
  else if(id==='do'){if(!f.busy()){const all=spline(WAY.slice(k.i),6);f.go(all.concat([[446,228,0.1]]),null,t.demo?190:300);}}
  else if(id==='help'){if(!f.busy()&&k.h<0.92){const d=Math.min(135,(0.96-k.h)*620+4);f.go([[332,70],[332,70+d]],null,480);}}
  else if(id==='can'){if(!f.busy())f.go([[450,60],[430,250]],null,50);}};

 /* ---------- the picture ---------- */
 g.icon=(c,id,x,y,s)=>{const im=pic(IT('icons')),i=ICONS.indexOf(id);if(!im||i<0)return;c.imageSmoothingEnabled=s!==48;c.imageSmoothingQuality='high';c.drawImage(im,i*48,0,48,48,x,y,s,s);c.imageSmoothingEnabled=false;};
 g.countPic=(c,x,y)=>g.icon(c,'row',x-3,y-1,24);
 g.river=function(c,t){for(const r of this.rip){const q=Math.pow(r.p,2.1),y=119+q*82,w=24+q*300,x=320+r.u*w*0.96,ax=Math.abs(x-320);if(ax<140&&y>171||ax>=140&&y>168+(ax-144)*0.182)continue;const l=2+q*(12+r.l*16);R(c,Math.round(x-l/2),Math.round(y),Math.round(l),q>0.4?2:1,r.l>0.5?'#dbe6d2':'#5c7a70');}
  const k=this.near;if(k>=1){const im=pic(k===1?IT('bridge'):IT('bridges')),B=BR[k];if(im){const w=k===1?632:320,x=320-w/2;c.save();c.beginPath();c.rect(-200,-60,1100,k===1?236:236);c.clip();if(k>1){/* its colour on the water */const hw=632/k*0.47;for(let i=0;i<7;i++){const yy=B[2]+1+i*Math.max(1,9/k)*0.8,s=Math.sin(t*2+i*1.7);for(const d of [-1,1]){R(c,320+d*hw*0.82-hw*0.16+s*2,yy,hw*0.32,1,i%2?'#a8584a':'#8a7f72');}if(i>1)R(c,320-hw*0.4+s*3,yy,hw*0.8,1,i%2?'#a35a4c':'#7f8a7c');}}c.drawImage(im,0,B[0],w,B[1],x,B[2]-B[1],w,B[1]);c.restore();}}
  else if(k>=0){const im=pic(IT('bridge')),z=k===0.5?2:3;if(im){c.save();c.beginPath();c.rect(-200,-60,1100,k?234:234);c.clip();c.drawImage(im,320-316*z,(k?280:420)-280*z,632*z,280*z);c.restore();}}};
 g.mastDraw=function(c,t){const a=(-90-this.mast)*Math.PI/180,len=276,ux=Math.cos(a),uy=Math.sin(a),h=this.sail,im=pic(IT('sail'));
  if(h>0.02&&this.mast<2){const H=Math.max(9,Math.round(h*156)),y=200-H,sw=Math.round(Math.sin(t*1.7)*1.5);rod(c,[[MX,MY+22],[MX,y-90]],[13,10],WOOD3);if(im)c.drawImage(im,0,0,168,Math.min(170,H),MX-84+sw,y,168,Math.min(170,H));R(c,MX-86,197,172,6,INK);R(c,MX-85,198,170,4,'#cdb066');R(c,MX-85,198,170,1,'#f2dc95');}
  else{const bx=MX-ux*24,by=MY-uy*24;rod(c,[[bx,by],[MX+ux*len,MY+uy*len]],[13,9],WOOD3);for(const q of [70,140,205])rod(c,[[MX+ux*q,MY+uy*q],[MX+ux*(q+6),MY+uy*(q+6)]],14,ROPE);if(this.mast>0){const e=[MX+ux*(len-6),MY+uy*(len-6)];}}
  if(this.id==='help'&&(this.ph==='do'||this.ph==='ask'||this.ph==='said')){const y=200-0.98*156;for(let i=0;i<2;i++){R(c,MX-94,y-4,20,8,INK);}step(c,MX-9,y-5,18,10,INK);step(c,MX-8,y-4,16,8,'#e0403a');R(c,MX-94,y-3,188,1.5,'#e0403a');R(c,MX-93,y-3,18,6,'#e0403a');R(c,MX+74,y-4,20,8,INK);R(c,MX+75,y-3,18,6,'#e0403a');}
  /* the pin it turns on, and the rope Old Qiao holds */
  R(c,MX-20,MY-3,40,7,INK);R(c,MX-19,MY-2,38,4,'#a5a097');R(c,MX-19,MY-2,38,1,'#e0dcd2');
  if(this.id==='can'&&this.ph!=='ask'&&this.ph!=='pass'&&this.ph!=='after'){const st=this.tk?this.tk.st:0,ex=MX+ux*190,ey=MY+uy*190,sag=(1-st)*16;rod(c,spline([[112,218],[(112+ex)/2,(218+ey)/2+sag],[ex,ey]],10),4,st>0.3?TAUT:ROPE,true);}};
 g.person=function(c,src,x,y,k,cut){const im=pic(src);if(!im)return;const w=im.naturalWidth;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';if(cut!=null){c.save();c.beginPath();c.rect(-300,-100,1300,cut+100);c.clip();}c.drawImage(im,Math.round(x),Math.round(y),w*k,400*k);if(cut!=null)c.restore();c.imageSmoothingEnabled=false;};
 g.boardDraw=function(c){const x=548,y=46+this.top;panel(c,x,y,86,48,'#f3dfb0',{foot:'#c49a5a'});text(c,"I can't:",x+43,y+10,14,INK,'center');['swim','drive','read'].forEach((id,i)=>{const X=x+4+i*27;if(this.seen[id]||this.rt.turn&&this.rt.turn.hint&&this.id===id){this.icon(c,id,X,y+18,25);c.strokeStyle=INK;c.lineWidth=4;c.beginPath();c.moveTo(X+13,y+31);c.lineTo(X+24,y+42);c.moveTo(X+24,y+31);c.lineTo(X+13,y+42);c.stroke();c.strokeStyle='#e0403a';c.lineWidth=2.4;c.stroke();c.lineWidth=1;}else text(c,'?',X+12,y+30,18,'#b08a52','center','J');});};
 g.wrap=function(c,s,w,z){if(textW(c,s,z)<=w)return [s];const a=s.split(' ');let b=null,bd=1e9;for(let i=1;i<a.length;i++){const p=a.slice(0,i).join(' '),q=a.slice(i).join(' '),d=Math.max(textW(c,p,z),textW(c,q,z));if(d<bd){bd=d;b=[p,q];}}return b;};
 g.tilesDraw=function(c,t){const q=this.cols(),z=this.tH>50?16:15;this.tiles.forEach((o,i)=>{if(o.y>0.97)return;const x=q.x(i),y=Math.round(this.tY+o.y*90),hot=o.win||this.glow>0&&o.ok===this.want();
   panel(c,x,y,q.w,this.tH,o.win?'#d6f2c4':hot?(Math.sin(t*8)>0?'#ffe79a':'#ffd45a'):o.gone?'#e6d2b4':'#fff8e6',{foot:o.win?'#8cc474':hot?'#d99a1c':o.gone?'#c0a47c':'#e3cfa6'});const ls=this.wrap(c,o.s,q.w-14,z);
   ls.forEach((s,j)=>{const yy=y+this.tH/2-1+(j-(ls.length-1)/2)*(z+2.5),w=textW(c,s,z);text(c,s,x+q.w/2,yy,z,o.gone?'#8f7752':INK,'center');
    /* the wrong bit, crossed out */
    if(o.gone&&o.b){const at=s.indexOf(o.b);if(at>=0){const a=textW(c,s.slice(0,at),z),bw=textW(c,o.b,z);text(c,o.b,x+q.w/2-w/2+a,yy,z,'#c23a2e');R(c,x+q.w/2-w/2+a-1,yy,bw+2,2,'#c23a2e');}else if(ls.length>1&&o.b.split(' ').some(p=>s.split(' ').indexOf(p)>=0)){o.b.split(' ').forEach(p=>{const k=s.split(' ').indexOf(p);if(k<0)return;const a=textW(c,s.split(' ').slice(0,k).join(' ')+(k?' ':''),z),bw=textW(c,p,z);text(c,p,x+q.w/2-w/2+a,yy,z,'#c23a2e');R(c,x+q.w/2-w/2+a-1,yy,bw+2,2,'#c23a2e');});}}});});};
 g.strip=function(c){const k=this.tk,T=TK[this.id],s=this.j.how,w=textW(c,s,15)+34,y=this.sY,x=Math.round(320-w/2);panel(c,x,y,w,27,'#fff4dc',{foot:'#e2c48f'});text(c,s,320,y+10.5,15,INK,'center');const f=clamp(T.k(k),0,1),bw=w-16;R(c,x+8,y+20,bw,4,'#cdb183');R(c,x+8,y+20,Math.round(bw*f),4,'#2f9e68');};
 g.draw=function(c,t){const rt=this.rt,v=rt.vw,turn=rt.turn,ph=this.ph,id=this.id,T=TK[id];S.back(this,c,ROOM,{y:0,low:48});this.river(c,t);
  /* the ducks: always about, and nearer when he talks about them */
  const du=pic(A+'prop-bj-ducks.png');if(du){const near=id==='swim'&&(ph==='ask'||ph==='said'||ph==='oops');this.dk=(this.dk==null?0:this.dk)+((near?1:0)-(this.dk||0))*0.04;const x=250+Math.sin(this.drift*0.13)*34+this.dk*40,y=148+this.dk*20+Math.sin(t*2)*1.2;if(this.near>2||near)c.drawImage(du,Math.round(x),Math.round(y-21));}
  if(this.herAt.over)this.person(c,HER,this.herAt.x-34,176-168+this.herAt.y+(this.herAt.y>90?0:-8),0.42,174);
  if(!this.herAt.over||ph!=='oops'||true)this.mastDraw(c,t);
  const cs=pic(A+'prop-bj-cat-sack.png');if(cs)c.drawImage(cs,604,238-cs.naturalHeight+Math.round(Math.sin(t*1.6)>0.4?0:0));
  if(this.dark>0){c.globalAlpha=this.dark;R(c,-v.l,0,v.W+2,176,'#1a0f1c');c.globalAlpha=this.dark*0.7;R(c,-v.l,176,v.W+2,v.H,'#1a0f1c');c.globalAlpha=1;}
  /* Old Qiao */
  const on=rt.speaking>0&&this.line,bob=on?Math.round(Math.abs(Math.sin(t*8))*2):0,nod=this.nod>0?Math.round(Math.abs(Math.sin(this.nod*13))*5):0,qx=82;S.blob(c,qx,270,38,0.35);this.person(c,QIAO,qx-49,102-bob-nod,0.42);
  /* the job's own things */
  if(id==='drive'&&(ph==='ask'||ph==='said'||ph==='oops'||ph==='after')){const ox=pic(A+'prop-bj-ox.png'),off=(this.ox===999?(this.oxo=(this.oxo||0)+9):this.ox||0)+(ph==='after'&&this.ox!==999?(this.oxo=(this.oxo||0)+3):0);if(ph==='ask'){this.oxo=0;if(this.ox)this.ox=0;}const go=off>0,x=230+off,y=136-(go?Math.abs(Math.round(Math.sin(t*14)*3)):0);if(ox&&x<900){S.blob(c,x+94,262,84,0.35);c.save();if(go){c.translate(x+186,y);c.scale(-1,1);c.drawImage(ox,0,0,93,65,0,0,186,130);}else c.drawImage(ox,0,0,93,65,x,y,186,130);c.restore();if(this.moo>0){this.moo-=1/60;S.bubble(c,rt,{x:x+34,y:y+6,text:'Moo!',shown:true});}}}
  if(id==='read'&&(ph==='ask'||ph==='said'||ph==='oops'||ph==='after')){const im=pic(IT('letter')),y=78+Math.round(Math.sin(t*1.5)*2);c.globalAlpha=0.35;step(c,208,y+8,236,150,'#1a0c05');c.globalAlpha=1;if(im)c.drawImage(im,202,y);}
  if(!this.herAt.over){const h=this.herAt;S.blob(c,h.x+1,272,28,0.35);this.person(c,HER,h.x-34,106+h.y-(this.her?Math.round(Math.abs(Math.sin(t*9))*2):0),0.42);if(h.wet>0){c.globalAlpha=Math.min(1,h.wet)*0.7;c.fillStyle='#7fa3a8';c.beginPath();c.ellipse(h.x,274,34,6,0,0,7);c.fill();c.globalAlpha=1;if(Math.random()<0.3)this.fx.push({x:h.x-20+Math.random()*42,y:170+Math.random()*80,vx:0,vy:20,l:0.4,c:'#a9d0d8',r:2});}}
  if(this.tk&&T&&(ph!=='pass'&&!(ph==='after'&&id==='can')))T.draw(c,this.tk,t);
  for(const f of this.fx){const r=Math.max(1,Math.round(f.r));c.globalAlpha=Math.min(1,f.l*3)*(f.up?0.6:1);step(c,Math.round(f.x)-r,Math.round(f.y)-r,r*2,r*2,f.c);c.globalAlpha=1;}
  if(ph!=='pass')this.boardDraw(c);
  if(ph==='do'&&this.tiles.every(o=>o.y>0.6))this.strip(c);this.tilesDraw(c,t);
  const ln=this.line;if(ln)S.bubble(c,rt,{x:qx+(ln.s.length>40?20:0),y:98-bob+0,text:ln.s,shown:!ln.hide||!!(turn&&turn.hint),p:ph==='ask'&&turn&&!turn.demo?S.left(rt):null,min:6,max:540});
  if(this.her)S.bubble(c,rt,{x:clamp(this.herAt.x,60,600),y:104+this.herAt.y,text:this.her.s,shown:true,min:6,max:542});
  this.cry.forEach(q=>{const w=[[150,96],[486,92],[330,72]][q.i];S.bubble(c,rt,{x:w[0],y:w[1],text:q.s,shown:true,min:6,max:634});});
  this.fin.draw(c);};
 /* every line this game can say, for the voice list (game/tools/minigame-lines.js) */
 g.allLines=function(){const o=new Set(),n=new Set([YES,NO,SAY.fish]);for(const k in JOBS){const J=JOBS[k];[J.set,J.q,J.good,J.slip].forEach(s=>o.add(s));n.add('Yes, I can '+J.v+'.').add("No, I can't "+J.v+'.');}for(const k in SAY)if(k!=='fish')o.add(SAY[k]);return [...o].map(s=>['chan',s]).concat([...n].map(s=>['nar',s]),CROWD);};
 return g;
});
})();
