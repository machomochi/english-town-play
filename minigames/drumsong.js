/* EnglishTown fun break: Drum Song (May, Bianjing 1102; Lily's stage in Sang's Yard). Plan: plans/05-may/mini-games.md, "Fun breaks".
   Lily sings behind her flat drum, and Chloe keeps the beat for her: a drum at her left hand, wooden clappers at her right.
   The notes roll in on two silk bands, from both sides to the middle, and she plays each one as it reaches her: a tap, or, where
   a note has a tail, a hold until the tail is gone (a roll on the drum, a rattle of the clappers). Three songs, each faster: the
   slow river song, Lily's drum song, the market song. They are the three songs of Three Songs (MiniGames.yard in threesongs.js),
   and the band leaves the drum and the clappers out: what she hits is the beat she hears, and a missed note is a hole in the song.
   Time comes from the sound clock itself (yard.Band.at), so a note is on the line exactly when its beat is heard.
   Seven in ten (70%) is a good round, like Busker Beat. No English to test; a stray tap counts against her.
   Controls: tap the left or the right half of the picture (two thumbs at once are fine), or the left and right arrows.
   On the fun frame (fun.js): no hearts, a best score, a stamp, at most 2 coins. Pictures: item-drumsong-*
   (tools/draft/bianjing/item_drumsong.py) and Three Songs' own. Needs parts.js, stage.js, fun.js and threesongs.js. Offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage||!MiniGames.fun||!MiniGames.yard)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,Y=MiniGames.yard,{pick,rnd,Sound,pic}=L,{R,step,text,textW,panel,wood,INK,GOLD,TEAL}=P;
const A='assets/may/item-drumsong-',CLAP=A+'clap.png',NOTES=A+'notes.png',LANE=A+'lane.png',STICK=A+'stick.png',I=Y.pics;
const LILY='lily',LEFT=0,RIGHT=1,EDGE=[0,0.17,0.16,0.145],GREAT=0.065,LEAD=[0,2.1,1.8,1.55];
/* what she plays, in beats: d the drum, c the clappers; [beat, length] is a hold. Each level adds notes to the one before */
const SONGS=[
 {id:'river',name:'The slow song',times:1,rate:[0,1.1,1.2,1.32],hello:'First, a slow song.',notes:[{d:[0,2,4,[5,2],8,10,12,[13,2]],c:[3,9,11]},{d:[],c:[1,6,14]},{d:[10.5],c:[1.5,7,9.5,15]}]},
 {id:'drum',name:'The drum song',times:2,rate:[0,0.92,1.04,1.16],hello:'Now my drum song!',notes:[{d:[0,2,4,[6,1.5],8,10,12,[14,1.5]],c:[1,3,5,9,11,13]},{d:[1.5,9.5],c:[3.5,7,11.5,15]},{d:[5.5,12.5],c:[7.5,13.5]}]},
 {id:'market',name:'The fast song',times:2,rate:[0,0.88,1,1.12],hello:'And now, a very fast song!',notes:[{d:[0,3,4,7,8,11,12,[14,1.5]],c:[1,2,5,6,9,10,13]},{d:[1.5,5.5,9.5],c:[]},{d:[],c:[3.5,7.5,11.5,15]}]}];
const SAY={hi:'I sing, and you play!',great:['Wow! You are so good!','Yes! That was my song!'],good:['Good! I like it!','Nice! Thank you, Chloe!'],bad:["That's okay! Listen to my song.","That's okay. The next one is fun!"],win:'Thank you! Play with me tonight!',lose:"Good try! Let's play again!"};
SAY.great[1]='Yes! I really like it!';
const RIGHTS=n=>n>=90?'great':n>=70?'good':'bad',clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

MiniGames.titles.drumsong='Drum Song';
MiniGames.register('drumsong',function(){
 const g={voice:LILY,controls:'tap',outro:true,view:{minH:288},cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:'DRUM SONG',hearHint:false,hintKey:false,
  /* the shared title card puts January's Lily on every card with her name; in 1102 she keeps her own face */
  card:{host:'Lily',get face(){return 'assets/characters/face-bj-lily.png';},set face(v){},goal:'Play each note when it comes to you!'}};
 g.makeWords=function(list,ctx,opts){this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));return [];};
 g.init=function(rt){this.rt=rt;MiniGames.fun(rt,this,{better:'more',unit:n=>n+'%'});this.frame(rt);S.preload([I.BG,I.PLAYERS,I.CROWD,I.DRUM,I.HERS,CLAP,NOTES,LANE,STICK]);this.band=new Y.Band(rt);
  this.n=0;this.done=[];this.notes=[];this.down=[null,null];this.kick=[0,0];this.pop=[null,null];this.fx=[];this.floor=[];this.combo=0;this.all={hit:0,of:0,stray:0};this.arm=0;this.bt=-1;this.talk=null;this.ph='hello';this.w=0.4;this.said=0;this.mood=0;this.nod=0;this.seen={hold:0,tap:[0,0]};this.fingers={};
  this.listen(rt);this.onView(rt.vw);};
 g.begin=function(){};g.drawHelp=function(){};
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),big=this.big=fl>420,mid=fl>330;this.k=big?1.4:mid?1.15:1;this.ly=Math.round(fl-(big?74:mid?56:42));this.lh=Math.round(58*(big?1.35:mid?1.15:1));this.tx=[320-Math.round(84*this.k),320+Math.round(84*this.k)];this.bs=(big?0.72:mid?0.55:0.44);};
 /* two thumbs: the runner passes on one finger at a time, so the game listens to the picture itself while a song is on */
 g.listen=function(rt){const cv=rt.cv;if(!cv||!cv.addEventListener)return;const down=e=>{if(rt.dead||rt.paused||rt.state!=='play'||rt.auto||this.ph!=='play')return;const p=rt.toGame(e.clientX,e.clientY);if(!p||P.hudHit(rt,p.x,p.y))return;e.preventDefault();e.stopImmediatePropagation();Sound.init();const l=p.x<320?LEFT:RIGHT;this.fingers[e.pointerId]=l;this.press(l,'p'+e.pointerId);},
  up=e=>{const l=this.fingers[e.pointerId];if(l==null)return;delete this.fingers[e.pointerId];this.lift(l,'p'+e.pointerId);};
  cv.addEventListener('pointerdown',down,true);window.addEventListener('pointerup',up,true);window.addEventListener('pointercancel',up,true);
  if(rt.offs)rt.offs.push(()=>{cv.removeEventListener('pointerdown',down,true);window.removeEventListener('pointerup',up,true);window.removeEventListener('pointercancel',up,true);});};
 g.onDown=function(x){if(this.ph!=='play')return false;this.hl=x<320?LEFT:RIGHT;this.press(this.hl,'h');return true;};g.onMove=function(){};
 g.onUp=function(){if(this.hl!=null)this.lift(this.hl,'h');this.hl=null;};
 g.onDir=function(a){if(a==='left'||a==='right'){const l=a==='left'?LEFT:RIGHT;this.press(l,'k');this.keyed=this.keyed||{};this.keyed[a]=l;}};
 g.onAct=function(){this.press(LEFT,'e');this.lift(LEFT,'e');};

 /* ---------- a song ---------- */
 g.speak=function(s){this.talk=s;this.nod=0.3;S.speak(this.rt,[[LILY,s]]);};
 g.start=function(){const s=this.song=SONGS[this.n],b=this.band,out=[];b.play(s.id,{times:s.times,rate:s.rate[this.level],skip:'big tap',count:4});const len=b.len,n=Y.SONG[s.id].n;
  for(let r=0;r<s.times;r++)for(let v=0;v<this.level;v++)['d','c'].forEach((k,l)=>s.notes[v][k].forEach(q=>{const a=Array.isArray(q),bt=(a?q[0]:q)+r*n;out.push({l,t:bt*len,len:a?q[1]*len:0,hit:0,miss:0,held:0});}));
  this.notes=out.sort((x,y)=>x.t-y.t);this.hits=0;this.of=0;this.stray=0;this.combo=0;this.endT=s.times*n*len;this.ph='play';this.talk=null;this.bt=-9;};
 g.acc=function(){const n=this.of+this.stray;return n?Math.round(this.hits/n*100):100;};
 g.press=function(l,by){const rt=this.rt;if(this.ph!=='play'||rt.state!=='play'||rt.paused)return;const at=this.band.at,W=EDGE[this.level];this.kick[l]=0.16;this.down[l]={by,note:null,roll:0};Y.now(l?'tap':'big',null,l?1.5:1);
  let best=null,bd=9;for(const n of this.notes){if(n.l!==l||n.hit||n.miss)continue;const d=Math.abs(n.t-at);if(d<bd){bd=d;best=n;}}
  if(best&&bd<=W){best.hit=1;best.off=best.t-at;this.hits++;this.of++;this.combo++;this.mood=Math.min(1,this.mood+0.12);this.good(l,bd<=GREAT);if(best.len)this.down[l].note=best;else{best.gone=1;this.fx.push({hop:l,t:0,l:0.16,x:0,y:0,vx:0,vy:0});}}
  else if(at>-1){this.stray++;this.combo=0;this.mood=Math.max(-1,this.mood-0.2);this.pop[l]={s:best&&bd<0.4?(best.t>at?'Too early!':'Too late!'):'',t:0.5,bad:1};}};
 g.good=function(l,great){const x=this.tx[l],y=this.ly;this.pop[l]={s:great?'Great!':'Good!',t:0.5};for(let i=0;i<(great?8:4);i++){const a=rnd(0,6.28),v=rnd(40,110);this.fx.push({x,y:y-8,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,t:0,l:rnd(0.3,0.55),col:pick(great?['#fff3b0','#ffd43b','#ffffff']:['#ffd98a','#f6b6ae'])});}
  if(this.combo&&this.combo%10===0){this.rt.fxRight(320,this.ly-70);for(let i=0;i<3;i++)this.flower();}};
 g.flower=function(){this.floor.push({x:rnd(166,474),y:rnd(174,184),i:(Math.random()*3)|0,z:-rnd(60,130)});if(this.floor.length>30)this.floor.shift();};
 g.lift=function(l,by){const d=this.down[l];if(!d||d.by!==by)return;this.down[l]=null;if(d.note)this.tail(d.note,l,this.band.at);};
 /* the end of a hold: up to a quarter of a second early is fine */
 g.tail=function(n,l,at){if(n.gone)return;n.gone=1;this.of++;if(at>=n.t+n.len-0.25){this.hits++;this.good(l,true);}else{n.cut=1;this.combo=0;this.pop[l]={s:'Hold it!',t:0.6,bad:1};}};
 g.closeSong=function(){const a=this.acc();this.done.push({n:this.n,a});this.all.hit+=this.hits;this.all.of+=this.of+this.stray;this.down=[null,null];const k=RIGHTS(a);if(k!=='bad')for(let i=0;i<(k==='great'?12:6);i++)this.flower();const last=this.n===SONGS.length-1;this.ph='after';this.w=0.9;this.speak(k==='bad'&&last?SAY.good[0]:pick(SAY[k]));if(k==='bad'&&last)this.speak(SAY.lose);};
 g.total=function(){return this.all.of?Math.round(this.all.hit/this.all.of*100):0;};

 g.update=function(dt){const rt=this.rt,b=this.band,talk=rt.talkT>0;
  /* after a pause the song goes back two beats, so she can find it again */
  if(this.rest){this.rest=0;if(this.ph==='play'&&b.on)b.at=Math.max(-b.len*2,b.at-b.len*2);}
 for(let l=0;l<2;l++){if(this.kick[l]>0)this.kick[l]-=dt;const p=this.pop[l];if(p&&(p.t-=dt)<=0)this.pop[l]=null;}if(this.nod>0)this.nod-=dt;
  if(this.keyed)for(const a in this.keyed)if(!rt.keys[a]){this.lift(this.keyed[a],'k');delete this.keyed[a];}
  this.fx.forEach(f=>{f.t+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=260*dt;});this.fx=this.fx.filter(f=>f.t<f.l);this.floor.forEach(f=>{if(f.z<0)f.z=Math.min(0,f.z+dt*120);});
  b.want=talk&&this.ph!=='play'?0.2:1;b.step(dt);const h=Math.floor(b.beat*2);if(b.on&&h!==this.bt){this.bt=h;if(h%2===0)this.arm^=1;}
  if(this.ph==='hello'){this.w-=dt;if(this.w<=0&&!talk){if(this.said===0){this.said=1;this.speak(SAY.hi);this.w=0.2;}else if(this.said===1){this.said=2;this.speak(SONGS[this.n].hello);this.w=0.2;}else this.start();}}
  else if(this.ph==='play'){const at=b.on?b.at:this.endT+9;this.auto(at);
   for(const n of this.notes){if(!n.hit&&!n.miss&&at>n.t+EDGE[this.level]){n.miss=1;this.of+=n.len?2:1;this.combo=0;this.mood=Math.max(-1,this.mood-0.15);}
    if(n.hit&&n.len&&!n.gone){const d=this.down[n.l];if(at>=n.t+n.len)this.tail(n,n.l,at);else if(d&&d.note===n&&(d.roll+=dt)>0.105){d.roll=0;this.kick[n.l]=0.08;Y.now(n.l?'tap':'big',null,n.l?0.8:0.34);}}}
   if(at>=this.endT-0.05)this.closeSong();}
  else if(this.ph==='after'){if(!talk){this.w-=dt;if(this.w<=0){this.n++;if(this.n<SONGS.length){this.ph='hello';this.said=1;this.w=0.1;this.mood*=0.5;}else{const a=this.total();if(a>=70){this.ph='bow';this.w=0.7;this.speak(SAY.win);}else{this.ph='bow';this.w=0.4;}}}}}
  else if(this.ph==='bow'){if(!talk){this.w-=dt;if(this.w<=0){this.ph='over';const a=this.total();rt.funEnd({won:a>=70,score:a,text:a>=90?'What a drummer!':a>=70?'Good playing!':'Nearly! Try again!'});}}}};
 /* the checks play it too: both thumbs, on the beat (or a sloppy round) */
 g.auto=function(at){const rt=this.rt;if(!rt.isAuto())return;for(const n of this.notes){if(!n.tried&&!n.miss&&at>=n.t-0.015){n.tried=1;if(rt.err&&Math.random()<rt.err){if(Math.random()<0.4){this.press(1-n.l,'a');this.lift(1-n.l,'a');}}else{this.press(n.l,'a');if(!n.len)this.lift(n.l,'a');}}}};

 /* ---------- the picture ---------- */
 g.crowd=function(c,t){const on=this.band.on&&this.ph==='play',b=on?this.band.beat:t*1.1,m=this.mood;[[0,36,0.6,196],[1,103,0.6,196],[2,537,0.54,192],[3,603,0.6,196]].forEach(([row,x,k,y],i)=>{let col=0,dy=0,a=Math.sin(b*Math.PI*0.5+i)*0.025;const party=(this.ph==='after'||this.ph==='bow')&&this.done.length&&this.done[this.done.length-1].a>=70;
   if(party||on&&m>0.1&&b>0){col=Math.floor(b)%2?1:2;if((party||m>0.7)&&Math.floor(b/4+i*0.5)%2)col=5;dy=-Math.abs(Math.sin(b*Math.PI))*2.6;}else if(on&&m<-0.55)col=i%2?3:4;Y.person(c,I.CROWD,row,col,x,y+dy,k,a,150);});};
 g.stage=function(c,t){const on=this.band.on&&this.ph==='play',b=on?this.band.beat:t*1.1,id=this.song&&this.song.id,k=0.585,sway=Math.sin(b*Math.PI*0.5)*0.03,sh=(x,y)=>{c.globalAlpha=0.3;c.fillStyle='#2a0f0a';c.beginPath();c.ellipse(x,y,30,5,0,0,7);c.fill();c.globalAlpha=1;};
  sh(198,178);sh(442,178);sh(320,180);const p=on&&b>=0;Y.person(c,I.PLAYERS,1,p&&id==='river'?1+(Math.floor(b*0.66)%2):0,198,177,k,sway);Y.person(c,I.PLAYERS,2,p&&id!=='river'?1+(Math.floor(b*2)%2):0,442,177,k,-sway);
  const talk=this.talk&&(this.rt.speaking>0||this.nod>0);let col=0,lean=0;if(p){col=4+this.arm;lean=Math.sin(b*Math.PI)*0.02;}else if(on)col=2+this.arm;else if(this.ph==='bow'){col=7;lean=0.05;}else if(this.ph==='after')col=talk?(Math.floor(t*8)%2?1:6):6;else if(talk)col=Math.floor(t*8)%2;
  Y.person(c,I.PLAYERS,0,col,320,178-L.hopY(this.nod),k+0.02,lean);Y.drum(c,321,184,0.48,p?clamp(1-(b%1)*3,0,1)*0.8:0);
  for(const f of this.floor)Y.flower(c,Math.round(f.x),Math.round(f.y+f.z),f.i);
  if(p){const q=b%2;for(let i=0;i<2;i++){const u=(b/2+i/2)%1;c.globalAlpha=Math.min(1,(1-u)*2);Y.note(c,Math.round(320+(i?1:-1)*(46+u*34)),Math.round(104-u*40),i+(Math.floor(b/2)%2),['#a9c8e2','#ffd98a','#f2a08c'][(i+Math.floor(b/2))%3],1.8);}c.globalAlpha=1;if(q<0)return;}};
 /* the two silk bands and what rolls on them */
 g.lanes=function(c,t){const v=this.rt.vw,y=this.ly-this.lh/2,h=this.lh,im=pic(LANE),L0=-Math.ceil(v.l)-2,R0=640+Math.ceil(v.r)+2,b=this.band,at=this.ph==='play'?b.at:-9;c.globalAlpha=0.4;R(c,L0,y+4,R0-L0,h+4,'#1a0c08');c.globalAlpha=1;
  if(im){c.drawImage(im,0,0,340,58,320-340*h/58*1.02,y,340*h/58*1.02,h);c.drawImage(im,0,58,340,58,320,y,340*h/58*1.02,h);if(v.l>0||h>58||340*h/58<322){c.save();c.beginPath();c.rect(L0,y,R0-L0,h);c.clip();for(let x=320-340*h/58*1.02;x>L0;){x-=340*h/58;c.drawImage(im,0,0,340,58,x,y,340*h/58+1,h);}for(let x=320+340*h/58*1.02;x<R0;x+=340*h/58)c.drawImage(im,0,58,340,58,x-1,y,340*h/58+1,h);c.restore();}}
  /* a light that grows under her thumb */
  for(let l=0;l<2;l++)if(this.down[l]||this.kick[l]>0){c.globalAlpha=0.16;R(c,l?320:L0,y,l?R0-320:320-L0,h,'#fff3b0');c.globalAlpha=1;}
  if(this.ph!=='play')return;const nt=pic(NOTES),sp=(this.tx[0]+10)/LEAD[this.level],z=Math.round(40*(h/58)*0.98);
  /* the beats, as fine lines, so she sees the time go by */
  const bl=b.len;for(let i=Math.ceil(at/bl);i*bl<at+LEAD[this.level]+1.5;i++){if(i<0||i*bl>this.endT)continue;const d=(i*bl-at)*sp;for(let l=0;l<2;l++){const x=l?this.tx[1]+d:this.tx[0]-d;if(x>L0&&x<R0){c.globalAlpha=i%4?0.16:0.34;R(c,Math.round(x)-0.5,y+7,1.5,h-14,'#ffe9c0');}}}c.globalAlpha=1;
  for(let i=this.notes.length-1;i>=0;i--){const n=this.notes[i];if(n.gone&&!n.cut)continue;const s=n.l?1:-1,x0=this.tx[n.l],d=(n.t-at)*sp,e=(n.t+n.len-at)*sp;if(d>340||(n.len?e:d)<(n.miss||n.cut?-60:-8))continue;const bad=n.miss||n.cut,x=n.hit&&!n.cut?x0:x0+s*d,a=(n.miss||n.cut)?clamp(1+(n.len?e:d)/60,0,0.7):1;c.globalAlpha=a;
   if(n.len){const x1=x0+s*e,p=Math.min(x,x1),w=Math.abs(x1-x),hh=h*0.36,live=n.hit&&!n.cut;step(c,p,this.ly-hh/2-2,w,hh+4,INK);step(c,p,this.ly-hh/2,w,hh,bad?'#6a6068':live?'#fff0a0':n.l?'#8fb8e8':'#f08a70');c.globalAlpha=a*0.55;R(c,p+2,this.ly-hh/2+2,Math.max(0,w-4),2.4,'#ffffff');c.globalAlpha=a;
    const xe=x1-s*3;step(c,xe-4,this.ly-hh/2-4,8,hh+8,INK);step(c,xe-2.4,this.ly-hh/2-2.4,4.8,hh+4.8,bad?'#8a8088':GOLD);if(!n.hit&&!bad&&w>62){text(c,'Hold',x+s*(z/2+(w-z/2)/2),this.ly+1,15,INK,'center');}}
   if(nt&&!(n.hit&&!n.cut))c.drawImage(nt,(n.l+(bad?2:0))*40,0,40,40,Math.round(x-z/2),Math.round(this.ly-z/2),z,z);c.globalAlpha=1;}};
 /* her drum, her clappers, and Chloe between them */
 g.mine=function(c,t){const k=this.k,y=this.ly,at=this.ph==='play'?this.band.at:0,im=pic(I.HERS),pulse=this.ph==='play'?clamp(1-(this.band.beat%1)*2.2,0,1):0,bs=this.bs;
  /* where a note has to be */
  for(let l=0;l<2;l++){const x=this.tx[l],r=(23+pulse*2.4)*k;c.lineWidth=6*k;c.strokeStyle=INK;c.beginPath();c.arc(x,y,r,0,7);c.stroke();c.lineWidth=3.4*k;c.strokeStyle=this.down[l]?'#ffffff':pulse>0.5?'#fff0a0':GOLD;c.beginPath();c.arc(x,y,r,0,7);c.stroke();c.lineWidth=1;}
  /* the two instruments stand over the inner ends of the bands */
  const D=pic(I.DRUM),q=this.kick[0]>0?this.kick[0]/0.16:0,dx=this.tx[0]+44*k,dw=84*k;c.imageSmoothingEnabled=true;
  if(im){c.save();c.globalAlpha=0.3;c.fillStyle='#1a0c05';c.beginPath();c.ellipse(320+8*bs,this.fl-40*bs,86*bs,70*bs,0,0,7);c.fill();c.globalAlpha=1;const p0=this.pop[0],p1=this.pop[1],bad=p0&&p0.bad&&p0.s||p1&&p1.bad&&p1.s,joy=this.ph==='after'||this.ph==='bow'?this.done.length&&this.done[this.done.length-1].a>=70:this.combo>=8,fi=bad?11:joy?9:this.combo>=3?4:0,sway=this.ph==='play'?Math.sin(this.band.beat*Math.PI)*0.03:0;c.translate(320,this.fl+2);c.rotate(sway);c.imageSmoothingQuality='high';c.drawImage(im,(fi%4)*256,(fi>>2)*256,256,256,-140*bs,-256*bs-(joy?Math.abs(Math.sin(t*6))*3:0),256*bs,256*bs);c.restore();}
  const base=this.fl+(this.big?10:20)*k;if(D&&dx){const w=84*k*0.72,hh=87*k*0.72,x=320-46*k-w/2;c.drawImage(D,x-q*1.5,base-hh+q*2,w+q*3,hh-q*2);}
  const cl=pic(CLAP);if(cl){const w=108*k*0.5,x=320+46*k-w/2,sh=this.kick[1]>0?1:0;c.drawImage(cl,sh*108,0,108,112,x,base-20*k-w*1.04+(sh?2:0),w,w*1.04);}
  const st=pic(STICK);if(st){const dwn=this.kick[0]>0;c.save();c.translate(320-58*k,base-(dwn?66:78)*k);c.rotate(dwn?-0.35:-0.95);c.drawImage(st,-9*k,-6*k,18*k,48*k);c.restore();}c.imageSmoothingEnabled=false;
  const nt=pic(NOTES);for(const f of this.fx)if(f.hop!=null&&nt){const u=f.t/f.l,s=1-u*0.45,z=38*k*s,x=this.tx[f.hop]+(320+(f.hop?46:-46)*k-this.tx[f.hop])*u;c.globalAlpha=1-u*u;c.drawImage(nt,f.hop*40,0,40,40,x-z/2,y-Math.sin(u*Math.PI)*22-z/2+u*6,z,z);c.globalAlpha=1;}
  for(const f of this.fx){if(f.hop!=null)continue;c.globalAlpha=1-f.t/f.l;step(c,Math.round(f.x)-2,Math.round(f.y)-2,5,5,f.col);c.globalAlpha=1;}
  for(let l=0;l<2;l++){const p=this.pop[l];if(!p||!p.s)continue;const u=Math.min(1,(0.5-Math.min(0.5,p.t))*8),z=p.bad?15:18,w=textW(c,p.s,z)+18,x=this.tx[l]+(l?14:-14)*k,yy=y-this.lh/2-28-u*6;c.globalAlpha=Math.min(1,p.t*6);panel(c,x-w/2,yy,w,25,p.bad?'#fff4dc':p.s==='Great!'?GOLD:'#dff3e6',{flat:1});text(c,p.s,x,yy+11.5,z,p.bad?'#8a3a2e':INK,'center');c.globalAlpha=1;}
  if(this.combo>=5&&this.ph==='play'){const s=this.combo+' in a row!';const w=textW(c,s,14)+18;panel(c,320-w/2,this.fl-256*bs-(this.big?36:22),w,21,'#fff8d6',{flat:1});text(c,s,320,this.fl-256*bs-(this.big?36:22)+9.5,14,'#8a4a12','center');}
  /* the first notes: a thumb shows where, until she has done it */
  if(this.ph==='play'&&this.n===0&&!this.rt.isAuto()){const n=this.notes.find(o=>!o.hit&&!o.miss);if(n&&n.t-at<1.6&&this.hits<4){S.hand(c,this.tx[n.l]+(n.l?70:-70)*k,y+8,Math.abs(n.t-at)<0.18);}}};
 g.draw=function(c,t){const rt=this.rt;if(rt.paused||document.hidden){this.band.hold();this.fingers={};this.down=[null,null];this.rest=1;}S.back(this,c,I.BG,{y:0,low:30});const glow=this.band.on&&this.ph==='play'?clamp(1-(this.band.beat%1)*1.7,0,1):0;for(const [x,y] of [[38,60],[172,56],[464,58],[606,62],[250,48],[398,48]])Y.glow(c,x,y,40,0.12+0.34*glow);
  this.crowd(c,t);this.stage(c,t);if(this.big)Y.backs(c,this.band.on?this.band.beat:t*0.6,this.ly-this.lh/2);this.lanes(c,t);this.mine(c,t);
  /* she counts the song in, on the beat */
  if(this.ph==='play'&&this.band.on&&this.band.at<0){const n=Math.min(4,5-Math.ceil(-this.band.at/this.band.len));if(n>0)S.beside(c,rt,{x:366,y:58,lines:[{s:['One','Two','Three','Four!'][n-1]}],shown:true,ty:22});}
  if(this.talk&&this.ph!=='play'&&this.ph!=='over')S.beside(c,rt,{x:366,y:52,lines:this.wrap(c,this.talk,128).map(s=>({s})),shown:true,ty:26});};
 g.wrap=function(c,s,max){const out=[];let l='';s.split(' ').forEach(w=>{const n=l?l+' '+w:w;if(l&&textW(c,n,14)>max){out.push(l);l=w;}else l=n;});out.push(l);return out;};

 /* ---------- the top bar and the card at the end ---------- */
 g.frame=function(rt){const pr=Object.getPrototypeOf(rt),me=this;rt.drawView=function(){const o=P.hud;P.hud=(c,r)=>me.hud(c,r,o);try{pr.drawView.call(this);}finally{P.hud=o;}};rt.drawResult=c=>me.result(c);rt.plan=()=>({n:3,done:Math.min(3,me.done.length),open:0});};
 g.hud=function(c,rt,runner){const y=5+rt.vw.top,v=rt.vw;c.save();c.beginPath();c.rect(492,0,200+v.r,60+v.top);c.clip();runner(c,rt);c.restore();
  wood(c,6,y,72,28);Y.note(c,14,y+6,1,'#ffd43b',2.3);text(c,Math.min(3,this.n+1)+' / 3',72,y+13.5,20,'#fff','right','J');const a=this.ph==='play'||this.ph==='after'?this.acc():this.done.length?this.total():100;wood(c,82,y,58,28);text(c,a+'%',111,y+13.5,20,a>=70?'#ffe08a':'#ff9a85','center','J');
  /* how far the song is */
  const p=this.ph==='play'?clamp(this.band.at/this.endT,0,1):0;if(this.ph==='play'){wood(c,144,y,92,28);step(c,150,y+9,80,9,INK);R(c,151,y+10,78*p,7,GOLD);R(c,151,y+10,78*p,2,'#fff0b8');}};
 g.result=function(c){const rt=this.rt,r=rt.res||rt.makeResult(false),b=rt.resultButtons(),k=L.keysHints(),t=rt.t,on=Math.sin(t*4)>0.6&&rt.stateT>=0.8;
  wood(c,37,3,246,176);panel(c,42,24,236,150,'#fff4dc',{flat:1});text(c,r.text||'Good try!',160,14.5,16,'#ffe08a','center','J');
  SONGS.forEach((s,i)=>{const d=this.done[i],y=35+i*17;Y.note(c,54,y-5,i,['#a9c8e2','#f2a08c','#ffd98a'][i],1.3);text(c,s.name,70,y,12,INK);step(c,168,y-5,64,10,INK);if(d){R(c,169,y-4,62*d.a/100,8,d.a>=70?'#2f8f73':'#c98a24');R(c,169,y-4,62*d.a/100,2,'rgba(255,255,255,0.4)');}text(c,d?d.a+'%':'...',268,y,12,INK,'right');});
  text(c,(r.points==null?this.total():r.points)+'%',160,99,26,INK,'center','J');if(r.best!=null&&r.best>0)text(c,r.newBest&&r.won?'Your best so far!':'Best: '+r.best+'%',160,117,11,r.newBest&&r.won?'#2f8f73':'#6b5a45','center');
  if(r.coins){P.coin(c,143,126);text(c,'+'+r.coins,158,132,16,'#8a5a32','left','J');}
  const btn=(q,s,main,sel)=>{panel(c,q.x,q.y,q.w,q.h,main?(on?'#3aa587':TEAL):P.CREAM,main?{lip:'#8fdcc0',foot:'#1c5c49'}:{});text(c,s,q.x+q.w/2-(main&&k?8:0),q.y+q.h/2-0.8,main?14:11,main?'#fff':INK,'center',main?'J':0);if(main&&k){step(c,q.x+q.w-20,q.y+4,12,q.h-9,INK);step(c,q.x+q.w-19,q.y+5,10,q.h-11,P.CREAM);text(c,'E',q.x+q.w-14,q.y+q.h/2-0.8,11,INK,'center','J');}if(sel){c.strokeStyle=GOLD;c.lineWidth=2;c.strokeRect(q.x-2,q.y-2,q.w+4,q.h+4);c.lineWidth=1;}};
  btn(b.again,'Again',false,k&&rt.resultSel===0);btn(b.go,'Go on',true,k&&rt.resultSel===1);};
 /* everything Lily can say, for the recordings */
 g.allLines=function(){return [SAY.hi,SAY.win,SAY.lose].concat(SAY.great,SAY.good,SAY.bad,SONGS.map(s=>s.hello)).map(s=>[LILY,s]);};
 return g;
});
})();
