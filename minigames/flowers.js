/* EnglishTown mini-game: Flower Stall (Lily's flower stall on Old Street, the flower seller job). Rebuilt 22 December 2026:
   a big tray of roses in many colours, and she draws the bunch with her finger.
   A customer says "Three red roses, please." She puts her finger on a red rose and draws a ribbon from rose to rose of the same
   colour (up, down, sideways or diagonal). A number climbs on each rose; sliding back takes the last one off. When she lifts her
   finger the bunch is tied and handed over, the roses above fall down and new ones come in from the top.
   She has to stop in time: the tray always holds the bunch that was asked for, a longer run of the same colour, and a run of
   another colour that is long enough too (keep(), with needs()).
   Too few, too many or another colour is the English mistake (a heart, once per customer): the customer says what they really
   got ("Hmm, that's four roses."), and she tries again. One single rose is only a slip of the finger: nothing happens.
   Levels: 1 numbers 2 to 4, four colours, written; 2 numbers 2 to 6, five colours, written in the first half; 3 voice only, six
   colours, and every customer wants two bunches ("Two pink roses, please. Oh, and four white roses, please.").
   Keys: the arrows go from rose to rose, E takes a rose, E again on the last one ties the bunch; E on an earlier one goes back to it.
   Words: the colour words that roses come in (takes: colour), never typed here; the numbers are the ones she counts to.
   Pictures: the painted roses, stall, basket and townspeople that were already in the game. One rose is cut out of the painted
   bunch of three (rose-<colour>.png), so a rose on the tray is one rose and a bunch shows as many as she tied.
   Needs minigames.js, parts.js and stage.js first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,rnd,Sound,pic}=L,{R,step,text,textW,panel,plate,INK,GOLD}=P;
const A='assets/world/',F='assets/characters/',HER='nar';
/* the colours roses are painted in (assets/world/rose-<id>.png) */
const ROSES={red:1,yellow:1,pink:1,white:1,purple:1,blue:1};
const NUM=['no','one','two','three','four','five','six','seven','eight','nine'];
/* the people who buy flowers today: their painted figure and their own voice */
const PEOPLE=[{fig:'chen',voice:'chen'},{fig:'lau',voice:'lau'},{fig:'fong',voice:'fong'},{fig:'yip',voice:'yip'}];
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const bunch=(n,t)=>NUM[n]+' '+t+' roses',order=(n,t)=>cap(bunch(n,t))+', please.',ALSO='Oh, and...';
const SAY={many:"Hmm, that's too many roses.",thanks:'Thank you so much!',late:"Sorry, I have to go!"},LILY='Thank you so much!';
const count=n=>n>6?SAY.many:"Hmm, that's "+NUM[n]+' roses.',colour=t=>'Oh, those are '+t+' roses.';
const COLS=7,RIBBON='#fff4dc';

/* ---------- one rose, cut out of the painted bunch: where its top flower begins and ends on each row of the picture ---------- */
const BL=[70,70,66,66,62,62,60,60,58,57,56,56,56,56,56,56,58,56,56,54,54,52,52,50,50,50,50,50,52,52,54,54,57,58,59,60,61,62,63,64,64,65,65,65,65,65,65,66,69,72],
 BR=[79,79,83,83,87,87,97,97,99,100,101,102,103,103,103,104,105,105,105,105,105,105,105,104,103,103,101,101,101,101,101,101,101,101,101,101,101,100,99,97,97,96,96,95,95,95,93,92,89,86];
/* white specks left between the stems in the painting: x, y, w, h */
const SPECKS=[94,52,1,1,82,55,4,4,72,57,2,10,86,57,2,2,70,59,2,4,74,59,2,8,82,59,2,2,71,64,1,3,70,65,1,2,68,66,1,3,69,66,1,1,66,68,1,6,67,68,1,1,90,70,5,1,86,72,4,1,64,76,1,2,93,76,1,4,53,78,1,1,56,78,2,1,66,78,1,4,106,78,1,1,42,79,1,1,91,80,1,4,68,81,1,1,49,82,2,1,109,82,2,1,40,83,1,1,90,83,1,1,89,84,1,4,88,87,1,1,87,88,1,6,74,90,1,1,95,90,1,1,96,91,1,1,72,92,1,2,86,93,1,1,85,94,1,3,84,97,1,1,83,98,1,2,111,100,1,2,74,101,1,1,82,101,1,1,66,124,2,1,67,136,1,1,74,141,1,2,72,145,1,1,73,151,1,6,80,158,2,1];
const made={};
/* a picture made once from the painting, twice its size so it stays sharp when it is drawn smooth */
function make(key,src,w,h,f){if(made[key])return made[key];const im=pic(A+src+'.png');if(!im)return null;const cv=document.createElement('canvas');cv.width=w*2;cv.height=h*2;const c=cv.getContext('2d');c.imageSmoothingEnabled=false;c.scale(2,2);f(c,im);return made[key]=cv;}
/* one flower, 60 x 54, its middle at (30, 26) */
const flower=id=>make('f-'+id,'rose-'+id,60,54,(c,im)=>{for(let y=0;y<BL.length;y++){const a=BL[y],w=BR[y]-a+1;c.drawImage(im,a,y,w,1,a-48,y+1,w,1);if(y>30||!y){c.fillStyle='#2a1420';if(y===BL.length-1||!y)c.fillRect(a-48,y+1,w,1);else{c.fillRect(a-49,y+1,1.5,1);c.fillRect(a-48+w-0.5,y+1,1.5,1);}}}});
/* the two leaves of the painted bunch, to sit under a rose on the tray */
const leaves=()=>make('leaves','rose-red',90,30,(c,im)=>{c.drawImage(im,38,86,28,18,4,6,28,18);c.drawImage(im,93,86,28,18,58,6,28,18);});
/* a bunch of exactly n roses on the painted stems, 160 x 160 */
const FAN={1:[[80,36]],2:[[55,48],[105,48]],3:[[45,56],[115,56],[80,28]],4:[[44,60],[116,60],[60,28],[102,28]],5:[[40,60],[120,60],[54,28],[106,28],[80,58]],6:[[38,62],[122,62],[46,30],[114,30],[80,20],[80,60]]};
const tied=(id,n)=>make('b-'+id+n,'rose-'+id,160,160,(c,im)=>{c.save();c.beginPath();c.rect(0,76,160,84);c.rect(66,58,29,20);c.clip();c.drawImage(im,0,0);for(let i=0;i<SPECKS.length;i+=4)c.clearRect(SPECKS[i],SPECKS[i+1],SPECKS[i+2],SPECKS[i+3]);c.restore();
 const f=flower(id),z=0.92;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';if(f)FAN[Math.min(6,n)].forEach(q=>c.drawImage(f,q[0]-30*z,q[1]-26*z,60*z,54*z));bow(c,80,119,1);});
/* the ribbon she drew, tied in a bow */
function bow(c,x,y,z){c.save();c.translate(x,y);c.scale(z,z);c.lineJoin=c.lineCap='round';const loop=s=>{c.beginPath();c.moveTo(0,0);c.bezierCurveTo(s*9,-15,s*27,-14,s*25,-1);c.bezierCurveTo(s*24,9,s*9,8,0,0);},tail=s=>{c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(s*6,12,s*15,25);c.lineTo(s*8,23);c.lineTo(s*5,28);c.quadraticCurveTo(s*1,13,0,0);};
 for(const f of[tail,loop])for(const s of[-1,1]){f(s);c.lineWidth=4;c.strokeStyle=INK;c.stroke();f(s);c.fillStyle=f===tail?'#ecd9b4':RIBBON;c.fill();if(f===loop){c.beginPath();c.moveTo(s*4,-1);c.quadraticCurveTo(s*13,-6,s*19,-2);c.lineWidth=2;c.strokeStyle='#dcbf8c';c.stroke();}}
 c.fillStyle=INK;c.beginPath();c.ellipse(0,0,7,6.5,0,0,7);c.fill();c.fillStyle=RIBBON;c.beginPath();c.ellipse(0,0,5,4.5,0,0,7);c.fill();c.restore();}
function put(c,im,x,y,w,h){if(!im)return;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,x-w/2,y-h/2,w,h);c.imageSmoothingEnabled=false;}
/* a flower as wide as w, its middle at (x, y) */
const rose=(c,id,x,y,w)=>put(c,flower(id),x,y+w*0.016,w*60/56,w*54/56);
/* four-pointed sparks */
function spark(c,x,y,r,col){if(r<=0.5)return;c.fillStyle=col||'#fff6c8';c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,q=i%2?r*0.28:r;c[i?'lineTo':'moveTo'](x+Math.sin(a)*q,y-Math.cos(a)*q);}c.closePath();c.fill();}

MiniGames.titles.flowers='Flower Stall';
MiniGames.register('flowers',function(){
 const g={view:{minH:288},rulebook:true,controls:'tap',outro:true,clock:[0,20,20,30],cfg:{warm:2,rush:7},minWords:4,maxWords:6,title:'FLOWER STALL',capX:400,
  card:{host:'Lily',goal:'Draw a line to make each bunch of roses.'}};
 g.makeWords=function(list,ctx,opts){const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.cfg={warm:2,rush:[0,8,8,6][lv]};
  const ws=L.takeWords(list,ctx,{takes:['colour'],n:[0,4,5,6][lv],only:w=>!!ROSES[w.id]});
  ws.forEach(w=>{w.draw=(c,x,y,s)=>rose(c,w.id,x+6*s,y+6*s,11.4*s);});return ws;};
 g.init=function(rt){this.rt=rt;S.preload(rt.words.map(w=>A+'rose-'+w.id+'.png').concat([A+'rose-red.png',A+'bg-flowers.png',A+'basket.png',F+'figure-lily.png'],PEOPLE.map(p=>F+'figure-'+p.fig+'.png')));
  this.cells=[];this.path=[];this.need=[];this.ph='start';this.w=0.2;this.fin=new S.Finger(this);this.finger=null;this.keyed=false;this.talk=null;this.act=0;this.show=0;this.tie=null;this.bye=[];this.sparks=[];this.joy=0;
  this.bag=[];this.line=[];for(let i=0;i<3;i++)this.line.push({p:this.who(),k:i+1.3,nod:0});this.onView(rt.vw);this.fill();this.cells.forEach(k=>{k.dy=0;});};
 g.who=function(){if(!this.bag.length){const last=this.line.map(q=>q.p);this.bag=shuffle(PEOPLE).sort((a,b)=>last.indexOf(a)-last.indexOf(b));}return this.bag.shift();};
 /* the customers on the left, the tray in the middle, Lily and her basket on the right, all on the street in front of the stall */
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),ex=Math.max(0,fl-288),rows=fl>=440?6:fl>=344?5:4,cell=Math.min(50,Math.floor((fl-8-84-16)/rows)),old=this.rows;
  this.rows=rows;this.cell=cell;const w=COLS*cell+20,h=rows*cell+16,y=Math.round(84+Math.max(0,fl-92-h)*0.62);this.tray={x:Math.round(346-w/2),y,w,h};this.gx=this.tray.x+10;this.gy=y+8;
  this.feet=Math.min(fl-6,y+h+Math.max(0,Math.min(30,ex*0.2)));this.ph1=Math.round(Math.min(268,226+ex*0.3));
  if(old&&old!==rows){this.cells=this.cells.filter(k=>k.r<rows);this.path=[];this.fill();this.keep();}};
 g.xy=function(k){return [this.gx+(k.c+0.5)*this.cell,this.gy+(k.r+0.5)*this.cell];};
 g.at=function(c,r){return this.cells.find(k=>k.c===c&&k.r===r);};

 /* ---------- the tray ---------- */
 /* the roses fall into the empty places and new ones come in from the top */
 g.fill=function(){for(let c=0;c<COLS;c++){const col=this.cells.filter(k=>k.c===c).sort((a,b)=>b.r-a.r);let r=this.rows-1;for(const k of col){if(k.r!==r){k.dy-=(r-k.r)*this.cell;k.r=r;}r--;}
   for(let i=1;r>=0;r--,i++)this.cells.push({w:pick(this.rt.words),c,r,dy:-(r+1.2+i*0.5+c*0.12)*this.cell-rnd(0,8),v:0,fresh:true});}};
 const near=(a,b)=>a!==b&&Math.abs(a.c-b.c)<=1&&Math.abs(a.r-b.r)<=1;
 /* a run of exactly n roses of one colour, or null; the smoothest of a few */
 g.run=function(id,n){const all=this.cells.filter(k=>k.w.id===id);let out=null,steps=0;const go=p=>{if(p.length===n){out=p.slice();return true;}if(++steps>4000)return false;for(const k of shuffle(all))if(p.indexOf(k)<0&&near(p[p.length-1],k)){p.push(k);if(go(p))return true;p.pop();}return false;};
  for(const k of shuffle(all))if(go([k]))break;return out;};
 /* makes sure the tray holds a run of n of this colour, changing as few roses that already lie there as it can */
 g.plant=function(w,n,not){if(this.run(w.id,n))return true;let best=null,cost=1e9;for(let t=0;t<160;t++){const free=this.cells.filter(k=>not.indexOf(k)<0),p=[pick(free)];while(p.length<n){const o=free.filter(k=>p.indexOf(k)<0&&near(p[p.length-1],k));if(!o.length)break;p.push(pick(o));}
   if(p.length<n)continue;const q=p.reduce((a,k)=>a+(k.w.id===w.id?0:k.fresh?0.2:1),0);if(q<cost){cost=q;best=p;}}
  if(!best)return false;best.forEach(k=>{if(k.w.id!==w.id){k.w=w;if(!k.fresh){k.dy=-(k.r+1.5)*this.cell;k.v=0;}}});return true;};
 /* every bunch still wanted is on the tray, with more of the same colour next to it, and another colour could give that number too */
 g.keep=function(){const rt=this.rt,todo=this.need.filter(q=>!q.done);const ok=()=>todo.every(q=>this.run(q.w.id,q.n+1)&&this.lure(q));
  for(let t=0;t<30&&!ok();t++){const not=[];todo.forEach(q=>{this.plant(q.w,q.n+1+(t<10&&Math.random()<0.5?1:0),not);const p=this.run(q.w.id,q.n+1);if(p)not.push(...p);});
   todo.forEach(q=>{if(!this.lure(q)){const o=rt.choices(q.w,2).filter(w=>!todo.some(z=>z.w.id===w.id));this.plant(o[0]||pick(rt.words),q.n,not);}});}
  this.cells.forEach(k=>{k.fresh=false;});return ok();};
 g.lure=function(q){return this.rt.words.some(w=>w.id!==q.w.id&&this.run(w.id,q.n));};

 /* ---------- a customer ---------- */
 g.begin=function(){this.cells=[];this.fill();this.keep();this.next();};
 g.next=function(){const rt=this.rt,t=rt.nextTurn();if(!t){this.finish();return;}const lv=this.level,used=[];
  const n=()=>{const all=(lv===1?[2,3,4]:lv===2?[2,3,4,5,6]:[2,3,4,5]).filter(x=>used.indexOf(x)<0&&x!==this.lastN);const x=t.demo?3:pick(all);used.push(x);return x;};
  this.need=[{w:t.word,n:n(),done:false}];if(lv===3&&!t.demo&&t.phase!=='warm'){this.need.push({w:pick(rt.words.filter(w=>w.id!==t.word.id)),n:n(),done:false});}else S.moreTime(t,lv===3?0.7:1);this.lastN=used[0];
  this.fill();this.keep();this.tries=0;this.show=0;this.path=[];this.keyed=false;this.talk=null;this.cu=this.line[0];this.cu.got=null;this.ph='walk';this.act=0;this.answer=null;};
 g.said=function(){const v=this.cu.p.voice,o=[];this.need.filter(q=>!q.done).forEach((q,i)=>{if(i)o.push([v,ALSO]);o.push([v,order(q.n,q.w.t)]);});return o;};
 g.lines=function(){return this.need.filter(q=>!q.done).map((q,i)=>({s:i?'Oh, and '+bunch(q.n,q.w.t)+', please.':order(q.n,q.w.t)}));};
 g.live=function(){const t=this.rt.turn;return this.ph==='ask'&&!!t&&!t.done&&!this.rt.noMore;};
 g.onHear=function(){if(this.ph==='ask')S.speak(this.rt,this.said(),this.rt.dir.slow);};
 g.onHint=function(){if(!this.live())return;this.rt.hint();S.speak(this.rt,this.said(),true);this.show=2;this.path=[];this.help();};
 /* the roses to take, lit up one after the other */
 g.help=function(){const q=this.need.find(o=>!o.done);this.answer=q?this.run(q.w.id,q.n):null;};
 g.tell=function(s,t){this.talk={s,t:t||0};this.cu.nod=0.3;S.speak(this.rt,[[this.cu.p.voice,s]]);};

 /* ---------- her finger ---------- */
 g.cellAt=function(x,y,k){const c=Math.floor((x-this.gx)/this.cell),r=Math.floor((y-this.gy)/this.cell),o=c>=0&&r>=0&&c<COLS&&r<this.rows?this.at(c,r):null;if(!o)return null;const p=this.xy(o);return Math.hypot(p[0]-x,p[1]-y)<=this.cell*(k||0.44)?o:null;};
 g.onDown=function(x,y){if(!this.live()||this.cells.some(k=>k.dy<-4))return false;const k=this.cellAt(x,y,0.75);if(!k)return false;this.keyed=false;this._tt=0;this.path=[];this.finger={x,y,rest:0,said:0};this.add(k);return true;};
 g.onMove=function(x,y){const f=this.finger;if(!f||!this.path.length)return;const d=Math.hypot(x-f.x,y-f.y),n=Math.max(1,Math.ceil(d/7)),x0=f.x,y0=f.y;for(let i=1;i<=n;i++){const k=this.cellAt(x0+(x-x0)*i/n,y0+(y-y0)*i/n);if(k)this.touch(k);}f.x=x;f.y=y;};
 g.onUp=function(x,y,cancel){const f=this.finger;this.finger=null;if(!f)return;if(cancel||!this.live()){this.path=[];return;}
  if(this.path.length<2){this.path=[];S.toast(this,'Draw a line from rose to rose.',1.8);return;}this.give();};
 g.add=function(k){this.path.push(k);k.pop=0.2;const n=this.path.length;Sound.tone([0,392,440,494,523,587,659,698,784,880][Math.min(9,n)],0.09,'triangle',0.08);if(this.finger)this.finger.rest=0;};
 g.touch=function(k){const p=this.path,last=p[p.length-1];if(k===last)return;if(k===p[p.length-2]){p.pop();this.finger&&(this.finger.rest=0);Sound.tone(330,0.07,'triangle',0.06);return;}
  if(p.indexOf(k)>=0||!near(last,k))return;if(k.w.id!==last.w.id){if(!(k.no>0)){k.no=0.25;Sound.tone(180,0.06,'triangle',0.05);}return;}if(p.length<9)this.add(k);};
 /* keys: every rose is a place to go to; E takes it, or ties the bunch on the last one */
 g.targets=function(){if(!this.live())return [];const s=this.cell;return this.cells.slice().sort((a,b)=>a.r-b.r||a.c-b.c).map(k=>({id:k.c+'-'+k.r,x:this.gx+k.c*s+1,y:this.gy+k.r*s+1,w:s-2,h:s-2}));};
 g.pick=function(id){if(!this.live())return;const a=id.split('-'),k=this.at(+a[0],+a[1]),p=this.path;if(!k)return;this.finger=null;this.keyed=true;const i=p.indexOf(k),last=p[p.length-1];
  if(!p.length){this.add(k);return;}if(k===last){if(p.length>1)this.give();else this.path=[];return;}if(i>=0){this.path=p.slice(0,i+1);Sound.tone(330,0.07,'triangle',0.06);return;}
  if(near(last,k)&&k.w.id===last.w.id)this.touch(k);else if(near(last,k))this.touch(k);else{this.path=[];this.add(k);}};

 /* she lifts her finger: this is the bunch */
 g.give=function(){const rt=this.rt,t=rt.turn,p=this.path,w=p[0].w,n=p.length,q=this.need.find(o=>!o.done&&o.w.id===w.id),same=this.need.some(o=>o.w.id===w.id);this.keyed=false;this.answer=null;
  if(q&&q.n===n){q.done=true;if(!t.demo&&!t.missed){rt.test(NUM[n],true);rt.test(w.id,true);}this.ph='tie';this.tie={w,n,t:0,from:p.map(k=>this.xy(k)),last:!this.need.some(o=>!o.done)};
   this.cells=this.cells.filter(k=>p.indexOf(k)<0);this.path=[];this.talk=null;Sound.pick();return;}
  /* what they really got */
  if(!t.demo){if(q)rt.test(NUM[q.n],false);else if(!same)rt.test(this.need.find(o=>!o.done).w.id,false);}
  const c=this.spot(0);rt.fxWrong(c.x+34,c.y+c.h*0.66);this.tries++;if(!t.missed)rt.markMiss();this.tell(q?count(n):colour(w.t));this.ph='back';this.w=1.1;this.show=Math.max(this.show,this.tries>1?2:1);};
 g.onTimeUp=function(turn){this.finger=null;this.path=[];this.help();this.ph='late';this.w=2.4;this.rt.endTurn(turn);this.tell(SAY.late);};
 g.done=function(){const rt=this.rt,t=rt.turn,c=this.spot(0);rt.fxRight(c.x+34,c.y+c.h*0.66);if(t.special)rt.fxHearts(c.x,c.y+c.h*0.5);rt.endTurn();this.joy=0.3;this.tell(SAY.thanks);this.ph='bye';this.w=0.5;};
 /* the customer goes, and the next one steps up */
 g.leave=function(){const q=this.line.shift();q.out=0;this.bye.push(q);this.line.push({p:this.who(),k:3,nod:0});this.answer=null;this.talk=null;this.next();};
 g.finish=function(){if(this.over)return;this.over=true;this.need=[];this.fill();this.keep();this.ph='end';this.w=1.4;this.joy=0.3;this.cu=null;this.owner=true;S.speak(this.rt,[['lily',LILY]]);};

 g.update=function(dt){const rt=this.rt,sp=Math.max(0.7,rt.speed()),hold=s=>{if(!(rt.talkT>s))rt.talkT=s;};S.toastStep(this,dt);if(this.joy>0)this.joy-=dt;
  for(const k of this.cells){if(k.pop>0)k.pop-=dt;if(k.no>0)k.no-=dt;if(k.dy<0){k.v+=1500*sp*dt;k.dy+=k.v*dt;if(k.dy>=0){k.dy=0;if(k.v>130&&!this.tick){this.tick=0.06;Sound.tone(rnd(200,260),0.04,'triangle',0.03);}k.v=0;k.land=0.12;}}if(k.land>0)k.land-=dt;}if(this.tick>0){this.tick-=dt;if(this.tick<=0)this.tick=0;}
  this.line.forEach((q,i)=>{if(q.nod>0)q.nod-=dt;q.mv=q.k>i;if(q.k>i)q.k=Math.max(i,q.k-dt*1.5*sp);});for(const q of this.bye)q.out+=dt*sp;this.bye=this.bye.filter(q=>q.out<1.5);
  for(const s of this.sparks)s.t+=dt;this.sparks=this.sparks.filter(s=>s.t<s.d);
  if(this.talk&&this.talk.t){this.talk.t-=dt;if(this.talk.t<=0)this.talk=null;}
  if(this.ph==='walk'){if(this.line[0].k<=0&&this.cells.every(k=>k.dy>-2)){this.ph='ask';this.cu.nod=0.3;S.speak(rt,this.said(),rt.turn.slow||rt.dir.slow);}else hold(0.06);}
  else if(this.ph==='tie'){hold(0.06);const T=this.tie,was=T.t;T.t+=dt*Math.min(1.7,sp);if(was<0.42&&T.t>=0.42){P.bell();const m=this.mid();for(let i=0;i<10;i++)this.sparks.push({x:m[0]+rnd(-74,74),y:m[1]+rnd(-62,50),r:rnd(5,11),t:-i*0.05,d:0.55,col:pick(['#fff6c8',GOLD,'#ffffff'])});}
   if(T.t>=1.55){this.cu.got=(this.cu.got||[]).concat([{w:T.w,n:T.n}]);this.tie=null;Sound.place();if(T.last)this.done();else{this.cu.nod=0.3;this.fill();this.keep();this.ph='ask';this.show=Math.min(this.show,1);S.toast(this,'One more bunch!',1.6);}}}
  else if(this.ph==='back'){/* hold() keeps up to 0.03 here, so that much is quiet too */if(!(rt.talkT>0.031))this.w-=dt;if(this.w<=0){this.path=[];this.talk=null;this.ph='ask';this.act=0;if(this.show>1)this.help();}else hold(0.03);}
  else if(this.ph==='bye'||this.ph==='late'){if(!(rt.talkT>0)||this.ph==='late')this.w-=dt*sp;if(this.w<=0&&!(rt.talkT>0))this.leave();}
  else if(this.ph==='end'){if(!(rt.talkT>0))this.w-=dt;if(this.w<=0&&!this.ended){this.ended=true;rt.endRound();}}
  /* she stops on a rose: the number is said softly */
  const f=this.finger;if(f&&this.path.length){f.rest+=dt;if(f.rest>0.2&&f.said!==this.path.length&&!(rt.talkT>0)&&(this.level<3||rt.turn.demo)){f.said=this.path.length;S.speak(rt,[[HER,NUM[f.said]]]);}}
  this.auto(dt);this.fin.step(dt);};
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(f.busy()||rt.talkT>0||rt.lockT>0||!this.live())return;
  this.act+=dt;if(this.act<(rt.turn.demo?0.5:0.45))return;this.act=0;const q=this.need.find(o=>!o.done),demo=rt.turn.demo;let p=null;
  if(rt.auto&&rt.err&&!demo&&Math.random()<rt.err)p=Math.random()<0.5?this.run(q.w.id,q.n+1):this.run((pick(rt.words.filter(w=>w.id!==q.w.id&&this.run(w.id,q.n)))||q.w).id,q.n);
  p=p||this.run(q.w.id,q.n);if(!p)return;const a=this.xy(p[0]);f.x=a[0]+30;f.y=a[1]+40;f.go(p.map((k,i)=>this.xy(k).concat(demo?(i===p.length-1?0.7:0.4):i===p.length-1?0.25:0)),null,demo?170:300);};

 /* ---------- the picture ---------- */
 /* where someone in the line stands: 0 is being served, 1 and 2 are waiting behind */
 g.spot=function(k){const h=this.ph1*(1-Math.min(2,k)*0.11),x=k<=1?120-71*k:49-110*(k-1);return {x,h,y:this.feet-Math.min(2,k)*9-h};};
 g.person=function(c,q,s,bob){const im=pic(F+'figure-'+q.p.fig+'.png');if(!im)return;const w=s.h*im.naturalWidth/im.naturalHeight;S.blob(c,s.x,s.y+s.h-2,w*0.42,0.3);S.cover(c,im,s.x-w/2,s.y-bob-L.hopY(q.nod),w,s.h);
  if(q.got)q.got.forEach((b,i)=>put(c,tied(b.w.id,b.n),s.x+(q.got.length>1?(i?22:-22):2),s.y+s.h*0.68-bob-L.hopY(q.nod),70,70));};
 g.mid=function(){return [this.tray.x+this.tray.w/2,this.tray.y+this.tray.h/2-6];};
 g.draw=function(c,t){const rt=this.rt,T=this.tray,s=this.cell;S.back(this,c,A+'bg-flowers.png',{y:30,low:60});
  /* the line of customers; who has been served walks off */
  const bob=q=>q.mv?Math.abs(Math.sin(q.k*9))*4:0;for(const q of this.bye){const a=this.spot(0);a.x-=q.out*190;this.person(c,q,a,Math.abs(Math.sin(q.out*9))*4);}
  for(let i=this.line.length-1;i>=0;i--)this.person(c,this.line[i],this.spot(this.line[i].k),bob(this.line[i]));
  /* Lily, and her basket of ready bunches */
  const li=pic(F+'figure-lily.png'),lh=this.ph1*0.97,lw=li?lh*li.naturalWidth/li.naturalHeight:0,lx=580,ly=this.feet-6-lh;this.lily={x:lx-lw/2,y:ly};if(li){S.blob(c,lx,this.feet-8,lw*0.4,0.3);S.cover(c,li,lx-lw/2,ly-L.hopY(this.joy),lw,lh);}
  this.basket(c,this.tray.x+T.w+32,this.feet+2);
  this.box(c);
  /* the roses */
  c.save();c.beginPath();c.rect(T.x+8,T.y+6,T.w-16,T.h-12);c.clip();const p=this.path,ans=this.answer,on=p.length?p[0].w.id:null;
  for(const k of this.cells){const q=this.xy(k),i=p.indexOf(k),x=q[0]+(k.no>0?Math.sin(k.no*50)*2:0),y=q[1]+k.dy;if(y<T.y-s)continue;let z=s-7;if(i>=0)z+=3;if(k.pop>0)z+=Math.sin(k.pop/0.2*3.14)*5;
   if(i>=0||(ans&&!p.length&&ans.indexOf(k)>=0)){c.fillStyle='rgba(255,226,120,'+(i>=0?0.5:0.55+0.25*Math.sin(t*6))+')';c.beginPath();c.arc(x,y,s/2-0.5,0,7);c.fill();}
   c.globalAlpha=on&&k.w.id!==on?0.5:ans&&!p.length&&ans.indexOf(k)<0?0.62:1;put(c,leaves(),x,y+s*0.3,s*0.98,s*0.33);rose(c,k.w.id,x,y-1-(k.land>0?Math.sin(k.land/0.12*3.14)*-1.5:0),z);c.globalAlpha=1;}
  c.restore();
  if(ans&&!p.length)this.lead(c,ans,t);
  if(p.length)this.ribbon(c,p,this.finger,t);
  if(this.tie)this.tying(c,this.tie,t);
  for(const q of this.sparks)if(q.t>0)spark(c,q.x,q.y,q.r*Math.sin(q.t/q.d*3.14),q.col);
  /* what the customer says */
  const cu=this.cu,sp=this.spot(0),bx=Math.round(Math.max(T.x+6,sp.x+58)),two=!this.talk&&this.need.filter(q=>!q.done).length>1,shown=rt.turn&&(rt.written(rt.turn)||this.show>0),by=T.y-(two&&shown?47:31);
  if(cu){if(this.talk)S.beside(c,rt,{x:bx,y:by,lines:[{s:this.talk.s}],shown:true});else if(this.ph==='ask')S.beside(c,rt,{x:bx,y:by,ty:16,lines:this.lines(),shown,p:S.left(rt)});}
  else if(this.owner&&this.lily)S.beside(c,rt,{x:Math.round(this.lily.x-2),y:by,side:'right',lines:[{s:LILY}],shown:true});
  if(this.keyed&&p.length>1&&L.keysHints())plate(c,'Press E again to tie it.',T.x+T.w/2,Math.min(this.fl-23,T.y+T.h-12));
  if(this.need.some(q=>q.done))S.toastDraw(c,this,T.x+T.w-55,T.y-31);else S.toastDraw(c,this,T.x+T.w/2,Math.min(this.fl-28,T.y+T.h-14));this.fin.draw(c);};
 /* the wooden tray on its two legs, lined with dark green cloth */
 g.box=function(c){const T=this.tray,s=this.cell,low=Math.max(0,this.feet-T.y-T.h);c.globalAlpha=0.3;step(c,T.x+4,T.y+T.h+low-4,T.w-8,9,'#1a0c05');c.globalAlpha=1;
  if(low>6)for(const x of[T.x+18,T.x+T.w-32]){R(c,x,T.y+T.h-2,14,low+2,INK);R(c,x+2,T.y+T.h-2,10,low,'#7a4424');R(c,x+2,T.y+T.h-2,3,low,'#9a5c30');}
  step(c,T.x,T.y,T.w,T.h,INK);step(c,T.x+2,T.y+2,T.w-4,T.h-4,'#7a4424');R(c,T.x+4,T.y+2,T.w-8,2,'#c98a4c');R(c,T.x+2,T.y+4,2,T.h-8,'#9a5c30');R(c,T.x+4,T.y+T.h-5,T.w-8,3,'#542c16');
  R(c,T.x+7,T.y+6,T.w-14,T.h-12,INK);R(c,T.x+8,T.y+7,T.w-16,T.h-14,'#24402f');R(c,T.x+8,T.y+7,T.w-16,3,'#182c20');
  for(let r=0;r<this.rows;r++)for(let k=0;k<COLS;k++){c.fillStyle='#1c3426';c.beginPath();c.arc(this.gx+(k+0.5)*s,this.gy+(r+0.5)*s+1,s/2-2,0,7);c.fill();}};
 g.basket=function(c,x,y){const im=pic(A+'basket.png');if(!im)return;const w=60,h=61,q=this.rt.words;S.blob(c,x,y-2,32,0.3);S.cover(c,im,x-w/2,y-h,w,h);c.save();c.beginPath();c.rect(x-60,y-h-60,120,72);c.ellipse(x,y-h+12,20,8,0,0,3.15);c.clip();
  [[-13,0,3],[14,1,4],[0,2,3]].forEach(b=>{const wd=q[b[1]%q.length];put(c,tied(wd.id,b[2]),x+b[0],y-h-2+(b[0]?0:4),52,52);});c.restore();};
 function line(c,pts,w,col){c.strokeStyle=col;c.lineWidth=w;c.beginPath();pts.forEach((q,i)=>c[i?'lineTo':'moveTo'](q[0],q[1]));c.stroke();}
 g.badge=function(c,x,y,n,big){const r=big?12:9;c.fillStyle=INK;c.beginPath();c.arc(x,y,r+2,0,7);c.fill();c.fillStyle=big?GOLD:RIBBON;c.beginPath();c.arc(x,y,r,0,7);c.fill();text(c,String(n),x+0.5,y+0.5,big?22:18,INK,'center','J');};
 /* the ribbon from rose to rose, with the count on each; its loose end follows her finger */
 g.ribbon=function(c,p,f,t){const pts=p.map(k=>this.xy(k)),n=p.length;c.save();c.lineJoin=c.lineCap='round';let all=pts;if(f){const e=pts[n-1],d=Math.hypot(f.x-e[0],f.y-e[1]);if(d>8){const m=Math.min(1,this.cell*0.9/d);all=pts.concat([[e[0]+(f.x-e[0])*m,e[1]+(f.y-e[1])*m]]);}}
  line(c,all,10,INK);line(c,all,6.5,RIBBON);line(c,all,1.5,'#e2b45a');c.restore();pts.forEach((q,i)=>this.badge(c,q[0],q[1],i+1,i===n-1));
  /* the big number floats above the rose under her finger, or beside it when another rose of the bunch or the speech bubble is there */
  if(f){const T=this.tray,e=pts[n-1],z=this.cell,ok=q=>q[0]>T.x+16&&q[0]<T.x+T.w-16&&q[1]>T.y+18&&!pts.some(o=>Math.hypot(o[0]-q[0],o[1]-q[1])<30),q=[[0,-1.25],[1.15,-0.5],[-1.15,-0.5],[1.15,0],[-1.15,0],[0,-2]].map(d=>[e[0]+d[0]*z,e[1]+d[1]*z]).find(ok)||[e[0],Math.max(T.y+25,e[1]-z*1.25)],x=q[0],y=q[1]-17;panel(c,x-17,y,34,34,'#fff8d6',{foot:'#e2c48f'});text(c,String(n),x+0.5,y+16,30,INK,'center','J');}};
 /* a hint, or time up: which roses it was */
 g.lead=function(c,p,t){const q=p.map(k=>this.xy(k));c.save();c.lineJoin=c.lineCap='round';line(c,q,10,INK);line(c,q,6.5,GOLD);line(c,q,2,'#fff3b0');c.restore();q.forEach((a,i)=>this.badge(c,a[0],a[1],i+1));};
 /* the special moment: the roses come together, the ribbon ties itself, and the bunch goes to the customer */
 g.tying=function(c,T,t){const m=this.mid(),B=150,e=x=>1-Math.pow(1-Math.max(0,Math.min(1,x)),3),a=e(T.t/0.4),b=Math.max(0,Math.min(1,(T.t-1.15)/0.4));const tr=this.tray;
  c.globalAlpha=0.62*Math.min(1,T.t*5)*(1-b);R(c,tr.x+8,tr.y+7,tr.w-16,tr.h-14,'#12241a');c.globalAlpha=1;
  if(T.t<0.42){T.from.forEach((q,i)=>{const f=FAN[Math.min(6,T.n)][i%6];if(!f)return;const x=m[0]+(f[0]-80)*B/160,y=m[1]+(f[1]-80)*B/160;rose(c,T.w.id,q[0]+(x-q[0])*a,q[1]+(y-q[1])*a-Math.sin(a*3.14)*16,this.cell-4+a*(50*B/160*1.1-this.cell+4));});return;}
  const k=Math.min(1,(T.t-0.42)/0.18),z=B*(1+Math.sin(k*3.14)*0.12)*(1-b*0.53),s=this.spot(0),x=m[0]+(s.x+2-m[0])*b,y=m[1]+(s.y+s.h*0.68-m[1])*b-Math.sin(b*3.14)*34;
  if(!b){c.save();c.beginPath();c.rect(tr.x+8,tr.y+7,tr.w-16,tr.h-14);c.clip();c.translate(m[0],m[1]-10);c.rotate(t*0.35);c.fillStyle='rgba(255,236,160,0.16)';for(let i=0;i<10;i++){c.rotate(0.6283);c.beginPath();c.moveTo(0,0);c.lineTo(-13,-tr.h*0.48);c.lineTo(13,-tr.h*0.48);c.closePath();c.fill();}c.restore();}
  put(c,tied(T.w.id,T.n),x,y,z,z);if(!b)plate(c,cap(bunch(T.n,T.w.t))+'!',m[0],tr.y+tr.h-32,{z:16,h:24,pad:22,fill:'#fff8d6'});};
 /* what the count in the top bar counts: bunches */
 g.countPic=(c,x,y)=>put(c,tied('red',3),x+9,y+11,21,21);
 /* every line this game can say, for the voice builder (tools/minigame-lines.js) */
 g.allLines=function(D){const ws=Object.values(D||{}).filter(w=>(w.month||1)===1&&w.group==='colour'&&ROSES[w.id]),out=[['lily',LILY]];
  PEOPLE.forEach(p=>{const add=s=>out.push([p.voice,s]);ws.forEach(w=>{for(let n=2;n<=6;n++)add(order(n,w.t));add(colour(w.t));});add(ALSO);for(let n=2;n<=7;n++)add(count(n));add(SAY.thanks);add(SAY.late);});
  for(let n=1;n<=9;n++)out.push([HER,NUM[n]]);return out;};
 return g;
});
})();
