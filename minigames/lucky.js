/* EnglishTown mini-game: Lucky Draw (Mr Luk's lucky draw stand in Market Lane). Rebuilt 22 December 2026: a big prize wheel that she
   turns with her finger.
   Mr Luk calls a number ("The lucky number is seventy!"). She puts a finger on the wheel and turns it: it follows her finger
   exactly, ticks over the brass pegs, runs on when she flicks it and stops when she holds it. When the wheel comes to rest, the
   sign by the golden pointer shows the number large and slowly fills with gold; when it is full the number counts. Until then she
   can still turn on, so there is no timing in it: slow and careful always works. The right number: a bell, all the bulbs, and
   somebody in the crowd wins a prize off the shelf. A wrong number is the English mistake (a heart, once per call), and
   Mr Luk reads out what the pointer is on ("That's seventeen. Seventy, please!").
   The wheel always holds the teen or ty partner of what is called (seventeen and seventy), its neighbours and other numbers she
   learns this month; it has 8 fields, then 10, then 12. Only digits on the wheel, only words in the call.
   Levels: 1 one number, written; 2 written in the first half, some calls with two numbers to turn to in order, like a safe;
   3 voice only, two or three numbers, and sometimes Mr Luk corrects himself ("Oh, sorry! Sixteen, please!"). The bulbs in the
   middle of the wheel show how many numbers there are and how many are done, never which.
   The last call is for the golden prize. Keys: left and right turn one field, E takes the number at once.
   Words: numbers from eleven up, from the curriculum by kind (takes). The wheel is drawn by code because it is the toy: every pixel
   of it is worked out for the angle it stands at (paint), so its edges stay stepped and crisp while it turns.
   Pictures: the painted stall, prizes and townspeople that were already in the game. Needs minigames.js, parts.js and stage.js. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,rnd,Sound,pic}=L,{R,step,text,textW,panel,wood,INK,GOLD}=P;
const A='assets/characters/',B='assets/world/',LUK='luk',TAU=Math.PI*2;
/* a number word's value, from the word itself */
const VAL={eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,
 thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90,hundred:100};
const val=w=>VAL[String(w&&(w.id||w)).toLowerCase()]|0,NAME={},ID={};Object.keys(VAL).forEach(k=>{ID[VAL[k]]=k;NAME[VAL[k]]=k==='hundred'?'one hundred':k;});
const ALL=Object.keys(NAME).map(Number);
const partner=v=>v>=13&&v<=19?(v-10)*10:v>=30&&v<=90?v/10+10:0;   /* fourteen and forty */
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1),mod=(a,n)=>((a%n)+n)%n;
const call=n=>'The lucky number is '+NAME[n]+'!',please=n=>cap(NAME[n])+', please!',thats=n=>"That's "+NAME[n]+'.',wins=n=>cap(NAME[n])+'! '+cap(NAME[n])+' wins!';
const THEN='And then...',OOPS='Oh, sorry!',GOLDEN='This one is for the golden prize!',WINNER='We have a winner!',LUCKY='Yes! You are lucky today!';
/* the crowd, grouped so that two people in the same clothes never stand together */
const FOLK=[['look-1','look-2','student'],['look-3','look-4'],['look-5','look-6'],['look-7','look-8'],['look-9'],['look-12']];
const PRIZES=['lantern','umbrella','ball','hat','scarf','flower','bike','tv','phone','teddy'];
const COLS={4:['#c9473a','#f2bc45','#2f8c80','#f3dfb4'],5:['#c9473a','#f3dfb4','#2f8c80','#f2bc45','#df7a3c']};

/* ---------- pictures made of 2-unit pixels ---------- */
const hex=(h,k)=>{let r=parseInt(h.slice(1,3),16),g=parseInt(h.slice(3,5),16),b=parseInt(h.slice(5,7),16);k=k||0;const q=k<0?0:255,m=Math.abs(k);r+=(q-r)*m;g+=(q-g)*m;b+=(q-b)*m;return 'rgb('+(r|0)+','+(g|0)+','+(b|0)+')';};
const u32=(h,k)=>{const m=hex(h,k).match(/\d+/g).map(Number);return (255<<24|m[2]<<16|m[1]<<8|m[0])>>>0;};
/* w x h pixels, each coloured by f(x, y) (null: see through) */
function raster(w,h,f){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d');for(let y=0;y<h;y++)for(let x=0;x<w;){const q=f(x,y);let n=1;while(x+n<w&&f(x+n,y)===q)n++;if(q){c.fillStyle=q;c.fillRect(x,y,n,1);}x+=n;}return cv;}
const shine=(c,cv,x,y,z,a)=>{c.globalCompositeOperation='lighter';c.globalAlpha=a==null?1:a;put(c,cv,x,y,z);c.globalAlpha=1;c.globalCompositeOperation='source-over';};
const put=(c,cv,x,y,z)=>{if(!cv)return;z=z||2;c.imageSmoothingEnabled=false;c.drawImage(cv,Math.round(x-cv.width*z/2),Math.round(y-cv.height*z/2),cv.width*z,cv.height*z);};
/* a round thing d pixels wide: dark line, then the rings [from the edge inwards, colour], light from the top left */
function round(d,rings,o){o=o||{};const m=(d-1)/2;return raster(d,d,(x,y)=>{const a=x-m,b=y-m,r=Math.hypot(a,b),e=d/2-r;if(e<0)return null;if(e<1)return INK;let col=null;for(const q of rings)if(e>=q[0])col=q;const s=(-a-b)/(r+0.01)/1.42;
 let k=col[2]?0:e<col[0]+1.1?s*0.45:0;if(o.shine&&Math.hypot(a+m*0.38,b+m*0.4)<m*0.2)return '#ffffff';if(o.dome)k+=(-a-b)/m*0.13;return hex(col[1],Math.max(-0.45,Math.min(0.6,k)));});}

MiniGames.titles.lucky='Lucky Draw';
MiniGames.register('lucky',function(){
 const g={view:{minH:288},voice:LUK,rulebook:true,controls:'tap',clock:[0,22,20,20],cfg:{warm:2,rush:8},minWords:4,maxWords:10,title:'LUCKY DRAW',capX:336,
  card:{host:'Mr Luk',goal:'Listen to Mr Luk and turn the wheel to the lucky number.'}};
 g.makeWords=function(list,ctx,opts){const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.cfg={warm:2,rush:8};
  const ws=L.takeWords(list,ctx,{takes:['number'],n:10,only:w=>val(w)>0});return ws.length>1?ws:ALL.slice(-6).map(v=>({id:ID[v],t:ID[v]}));};
 g.init=function(rt){this.rt=rt;S.preload([B+'bg-flowers.png',B+'prop-counter.png',B+'prop-decor-teddy.png',...S.hostPics('driver'),S.card('prize')].concat(PRIZES.filter(k=>k!=='teddy').map(S.card),[].concat(...FOLK).map(k=>A+'char-'+k+'-walk.png')));
  this.n=8;this.a=0;this.v=0;this.to=null;this.whirl=null;this.grab=null;this.fill=0;this.base=0;this.keyed=false;this.tk=9;this.td=1;this.lastTick=0;this.dir=1;
  this.nums=shuffle(ALL).slice(0,8);this.plates=this.nums.map(v=>({v,old:v,f:0}));this.o=null;this.wait=0.35;this.nod=0;this.talk=null;this.act=0;this.idle=0;this.bad=0;this.good=0;this.party=0;this.paper=[];this.fly=null;this.fin=new S.Finger(this);
  this.stock=shuffle(PRIZES);this.shelf=[];this.crowd=[];for(let i=0;i<3;i++)this.join(this.spot(i));this.pics={};this.onView(rt.vw);
  rt.moveSel=d=>this.onDir(d); /* with keys the wheel itself turns: nothing to jump between */};
 /* Mr Luk behind his counter on the left, the wheel in the middle, the prizes and the crowd on the right */
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),ex=Math.max(0,fl-288),q2=x=>Math.round(x/2)*2;
  this.cx=336;this.r=q2(Math.min(138,112+ex*0.37));this.cy=q2(59+this.r+Math.max(0,fl-8-59-2*this.r)*0.5);this.floor=q2(Math.min(fl-3,this.cy+this.r+4+ex*0.34));
  this.top=this.cy-this.r;this.ch=78;
  this.rows=fl>=430?3:2;this.box={x:474,y:Math.round(45+Math.min(16,ex*0.1)),w:160,h:12+this.rows*52};this.feet=Math.round(fl-3-Math.min(20,ex*0.12));this.ct=q2(this.feet-this.ch-2);this.lukY=this.ct-76;
  const old=this.shelf,n=this.rows*3;this.shelf=[];for(let i=0;i<n;i++)this.shelf.push(old[i]||{k:i===1?'gold':this.nextPrize(old),in:1});
  this.build();};
 g.nextPrize=function(also){const on=this.shelf.concat(also||[]).map(q=>q&&q.k);if(!this.stock.length)this.stock=shuffle(PRIZES);let i=this.stock.findIndex(k=>on.indexOf(k)<0);if(i<0)i=0;return this.stock.splice(i,1)[0];};

 /* ---------- the wheel: what never changes is worked out once, the rest for each angle ---------- */
 g.build=function(){const r=this.r/2,d=r*2,N=d*d,an=new Float32Array(N),ra=new Float32Array(N),li=new Float32Array(N);
  for(let y=0,i=0;y<d;y++)for(let x=0;x<d;x++,i++){const a=x-r+0.5,b=y-r+0.5,m=Math.hypot(a,b);an[i]=mod(Math.atan2(a,-b)/TAU,1);ra[i]=m;li[i]=(-a-b)/(m+0.01)/1.42;}
  const cv=document.createElement('canvas');cv.width=cv.height=d;const x=cv.getContext('2d'),im=x.createImageData(d,d);
  /* the grain of the rim: long streaks that go round with it */
  const gr=new Int8Array(400*10);for(let k=0;k<10;k++){let s=0,left=0;for(let i=0;i<400;i++){if(left--<=0){s=Math.random()<0.4?1:Math.random()<0.4?2:0;left=6+Math.random()*26;}gr[k*400+i]=s;}}
  this.w={r,d,an,ra,li,cv,x,im,px:new Uint32Array(im.data.buffer),gr,key:''};
  const k=this.r/112,big=q=>Math.round(q*k/2)*2;this.hub=Math.round(27*k/2)*2;
  this.pics={bulb:round(6,[[1,'#ffe07a']],{dome:1,shine:1}),dim:round(6,[[1,'#c08a4a']],{dome:1}),peg:round(5,[[1,'#fff0b8']],{dome:1}),glow:raster(14,14,(x,y)=>{const q=Math.hypot(x-6.5,y-6.5);return q<4?'#a8701c':q<5.4?'#6b430e':q<7?'#33200a':null;}),
   hub:round(this.hub,[[1,'#e0ab45'],[3,INK,1],[4,'#7a4424'],[5,'#5c2f17',1]],{}),
   on:[round(12,[[1,'#ffd34d']],{dome:1,shine:1}),round(8,[[1,'#ffe05e']],{dome:1,shine:1})],off:[round(12,[[1,'#5b3a28']],{dome:1}),round(8,[[1,'#3d2114']],{dome:1})]};
  for(const n of[8,10,12]){const pd=big({8:46,10:40,12:35}[n])/2;this.pics['p'+n]=round(pd,[[1,'#d99a34'],[2.6,'#fff6de',1]]);this.pics['g'+n]=round(pd,[[1,'#ff9d1c'],[2.6,'#ffe05a',1]]);}
  /* the golden pointer, leaning a little either way, and the stand */
  this.point=[];for(let i=-4;i<=4;i++){const t=i*0.12,s=Math.sin(t),q=Math.cos(t);this.point.push(raster(27,23,(px,py)=>{const x=px-13,y=py-4,X=x*q+y*s,Y=-x*s+y*q,hw=Y<-3||Y>17?0:Y<1?5.6:Y<8?5.6-(Y-1)*0.12:4.8*(17.5-Y)/9.5;if(hw<=0||Math.abs(X)>hw)return null;if(Math.abs(X)>hw-1.1||Y>15.6||Y<-2)return INK;return X<-hw*0.3?'#fff1a8':X<hw*0.35?'#ffce45':'#d9921f';}));}
  const top=this.top-22,H=Math.ceil((this.floor-top)/2),W=128,cy=(this.cy-top)/2,fy=H-3,sx=Math.min(54,(fy-cy)*0.74);
  this.stand={cv:raster(W,H,(x,y)=>{const X=x-W/2+0.5;let best=null;const seg=(x0,y0,x1,y1,hw)=>{const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy),t=((X-x0)*dx+(y-y0)*dy)/l,s=((X-x0)*dy-(y-y0)*dx)/l;if(t<0||t>l||Math.abs(s)>hw)return;const e=hw-Math.abs(s);best=e<1||t<1||t>l-1?INK:s>0&&e<2?'#5a2f18':s<0&&e<2?'#c98a4c':(Math.round(t*0.35+s*1.7)%7===0)?'#7d4522':'#9a5a2e';};
    seg(0,cy,-sx,fy,5);seg(0,cy,sx,fy,5);seg(-sx-9,fy,sx+9,fy,3);seg(0,cy,0,3,5);return best;}),y:top,sx:sx*2};};
 g.paint=function(){const w=this.w,n=this.n,st=TAU/n,turn=Math.round(mod(this.a/TAU,1)*w.r*6)/(w.r*6),lit=this.good>0?this.at():-1,key=turn+'|'+n+'|'+lit+'|'+(this.bad>0);this.rot=turn*TAU;if(w.key===key)return;w.key=key;
  const cs=COLS[n%4?5:4],m=cs.length,T=cs.map(c=>[u32(c),u32(c,0.32),u32(c,-0.24),u32(c,-0.12)]),W=['#9a5a2e','#a9652f','#834923'].map(c=>[u32(c,-0.28),u32(c),u32(c,0.1)]),ink=u32(INK),g1=u32('#ffe08a'),g2=u32('#e0a63c'),g3=u32('#a86d22'),lip=u32('#e0a266'),dk=u32('#4a2411'),hot=u32('#fff0a0'),seam=u32('#6b3218');
  const {r,an,ra,li,px,gr}=w,k=r/56,rim=r-9.5*k,ring=rim-2.4,hub=this.hub/2+3;
  for(let i=0;i<px.length;i++){const q=ra[i];if(q>r){px[i]=0;continue;}if(q>r-1.1){px[i]=ink;continue;}const s=li[i];let c;
   if(q>rim){const b=q-rim;if(q>r-2.2)c=s>0.15?lip:dk;else if(b<1.1)c=ink;else{const z=gr[(Math.min(9,b|0))*400+((an[i]-turn+1)*400%400|0)];c=W[z][s>0.45?2:s<-0.45?0:1];}}
   else if(q>ring)c=q>ring+1.2?(s>0?g1:g2):(s>0?g2:g3);
   else{const f=(an[i]-turn+1)*n+0.5,j=f|0,e=f-j,t=T[(j%n)%m],near=Math.min(e,1-e)*st*q;if(q>ring-1.1)c=t[2];else if(near<0.75)c=seam;else if(j%n===lit)c=near<2.2?g2:hot;else c=e*st*q<2?t[1]:(1-e)*st*q<2?t[2]:q<hub?t[2]:q<hub+2?t[3]:t[0];}
   px[i]=c;}
  w.x.putImageData(w.im,0,0);};
 g.at=function(){return mod(Math.round(-this.a/(TAU/this.n)),this.n);};
 g.now=function(){return this.nums[this.at()];};
 /* where field i is: its angle, and the middle of its number plate */
 g.plate=function(i){const t=this.rot+i*TAU/this.n,r=this.r*({8:0.61,10:0.625,12:0.645}[this.n]);return {x:this.cx+Math.round(Math.sin(t)*r/2)*2,y:this.cy-Math.round(Math.cos(t)*r/2)*2};};

 /* ---------- a call ---------- */
 g.newCall=function(t){const rt=this.rt,lv=this.level,v=val(t.word),pr=rt.progress(),easy=t.demo||t.phase==='warm'||t.phase==='new'||lv===1;let kind=1;
  if(!easy){const q=Math.random();if(lv===2)kind=q<0.5&&this.last!==2?2:1;else kind=q<0.34&&this.last!=='fix'?'fix':q<0.6&&pr>0.35&&this.last!==3?3:2;}this.last=kind;
  const near=x=>[partner(x),x>19?x+10:x+1,x>20?x-10:x-1].filter(y=>NAME[y]),known=rt.words.map(val),others=shuffle(known.filter(x=>x!==v)),want=[v];
  /* two numbers in order are often the ones that sound alike */
  if(kind===2||kind===3){const p=partner(v);if(p&&Math.random()<0.55)want.push(p);for(const x of others)if(want.length<kind&&want.indexOf(x)<0)want.push(x);}
  const o=this.o={t,kind,want,i:0,out:-1,late:false,pre:t.special?2.3:0,wrong:null};
  if(kind==='fix'){o.want=[v];o.first=partner(v)||near(v)[0]||others[0];o.said=[[LUK,call(o.first)],[LUK,OOPS],[LUK,please(v)]];}
  else{o.want=want;o.said=[[LUK,call(v)]];want.slice(1).forEach(x=>o.said.push([LUK,THEN],[LUK,please(x)]));}
  /* the wheel: what was called, what sounds or looks like it, and as many of the old numbers as still fit */
  const n=t.demo||pr<0.28?8:pr<0.62?10:12,set=[],add=x=>{if(x&&NAME[x]&&set.length<n&&set.indexOf(x)<0)set.push(x);};
  o.want.forEach(add);add(o.first);o.want.forEach(x=>near(x).forEach(add));shuffle(this.nums).slice(0,n-3).forEach(add);rt.choices(t.word,n).forEach(w=>add(val(w)));shuffle(ALL).forEach(add);
  const old=n===this.n?this.nums:[],nums=new Array(n).fill(0),rest=set.filter(x=>{const i=old.indexOf(x);if(i<0)return true;nums[i]=x;return false;}),free=shuffle([...nums.keys()].filter(i=>!nums[i]));rest.forEach((x,i)=>{nums[free[i]]=x;});
  this.plates=nums.map((x,i)=>({v:x,old:this.nums[i]||x,f:n!==this.n||x!==this.nums[i]?1:0}));const more=n!==this.n;this.n=n;this.nums=nums;
  /* Mr Luk gives it a whirl, and it stops well away from the number */
  const st=TAU/n,goal=nums.indexOf(v),far=shuffle([...nums.keys()].filter(i=>{const d=Math.min(mod(i-goal,n),mod(goal-i,n));return d>=2&&(!o.first||nums[i]!==o.first);}))[0]||mod(goal+2,n),a0=more?Math.round(this.a/st)*st:this.a,turns=Math.floor(a0/TAU)+(t.special?3:2);
  this.a=a0;this.v=0;this.to=null;this.grab=null;this.fill=0;this.base=far;this.keyed=false;this.whirl={a0,a1:turns*TAU-far*st,t:0,d:(t.special?1.7:0.95)/Math.max(0.85,Math.min(1.5,rt.speed()))};this.dir=1;
  this.talk=null;this.act=0;this.idle=0;this.good=0;this.bad=0;this.nod=0.3;S.moreTime(t,1+0.55*(o.want.length-1)+(kind==='fix'?0.2:0));
  S.speak(rt,(t.special?[[LUK,GOLDEN]]:[]).concat(o.said),t.slow||rt.dir.slow);};
 g.live=function(){const o=this.o,t=this.rt.turn;return !!(o&&o.out<0&&!this.whirl&&t&&!t.done&&!(this.rt.lockT>0)&&!this.rt.noMore);};
 g.onHear=function(){const o=this.o;if(!o||o.out>=0)return;this.talk=null;S.speak(this.rt,o.said,this.rt.dir.slow);};
 g.onHint=function(){if(!this.live())return;const o=this.o;this.rt.hint();o.glow=99;S.speak(this.rt,[[LUK,please(o.want[o.i])]],true);};

 /* ---------- her finger on the wheel ---------- */
 const ang=(x,y)=>Math.atan2(x,-y),diff=(a,b)=>mod(a-b+Math.PI,TAU)-Math.PI;
 g.onDown=function(x,y){if(!this.live())return false;const a=x-this.cx,b=y-this.cy,d=Math.hypot(a,b);if(d>this.r+12)return false;
  this.grab={p:ang(a,b),x,y,far:0,acc:0,t:0,ran:Math.abs(this.v)>1.4};if(this.grab.ran)Sound.brake();this.v=0;this.to=null;this.fill=0;this.keyed=false;this.idle=-3;return true;};
 g.onMove=function(x,y){const h=this.grab;if(!h)return;const a=x-this.cx,b=y-this.cy,p=ang(a,b);h.far=Math.max(h.far,Math.hypot(x-h.x,y-h.y));if(Math.hypot(a,b)<16){h.p=p;return;}const d=diff(p,h.p);h.p=p;h.x2=x;h.y2=y;h.acc+=d;this.turn(d);};
 g.onUp=function(x,y,cancel){const h=this.grab;this.grab=null;if(!h)return;if(cancel||!this.live()){this.v=0;return;}
  if(h.far<9&&h.t<0.4){this.v=0;if(h.ran)return;const a=x-this.cx,b=y-this.cy;if(Math.hypot(a,b)>this.hub)this.bring(mod(Math.round((ang(a,b)-this.a)/(TAU/this.n)),this.n));return;}
  this.v=Math.max(-13,Math.min(13,this.v));};
 /* the wheel goes round by d; every peg that passes the pointer ticks */
 g.turn=function(d){const st=TAU/this.n,k=Math.floor(this.a/st+0.5);this.a+=d;if(d)this.dir=d>0?1:-1;const q=Math.floor(this.a/st+0.5);if(q!==k){this.tk=0;this.td=this.dir;if(Math.abs(this.rt.t-this.lastTick)>0.032){this.lastTick=this.rt.t;Sound.tone(1650,0.022,'square',0.028);Sound.tone(410,0.035,'triangle',0.07,260);}}};
 g.bring=function(i,slow){const st=TAU/this.n;this.to=this.a+diff(-i*st,this.a);this.v=0;this.fill=0;this.idle=-3;};
 g.onDir=function(d){if(!this.live()||(d!=='left'&&d!=='right'))return;const st=TAU/this.n;this.to=(this.to==null?Math.round(this.a/st)*st:this.to)+(d==='right'?st:-st);this.v=0;this.fill=0;this.keyed=true;this.idle=-3;};
 g.onAct=function(){if(!this.live())return;if(this.to!=null){this.turn(this.to-this.a);this.to=null;}if(this.at()===this.base){Sound.boing();return;}this.count();};
 g.targets=function(){if(!this.live()||this.grab)return [];const w=Math.max(34,this.r*0.32);this.paint();const l=this.nums.map((v,i)=>{const p=this.plate(i);return {id:'n'+v,x:p.x-w/2,y:p.y-w/2,w,h:w};});return l.slice(1).concat(l[0]);};
 g.pick=function(id){if(this.live())this.bring(this.nums.indexOf(+id.slice(1)));};

 /* ---------- the number counts ---------- */
 g.count=function(){const rt=this.rt,o=this.o,n=this.now(),w=o.want[o.i];this.fill=0;this.base=this.at();this.v=0;this.act=0;
  if(n!==w){this.bad=1.1;rt.fxWrong(this.sign().x,this.sign().y+94);rt.test(ID[w],false);o.wrong=n;this.talk={t:3,lines:[[[thats(n)]],[[please(w)]]]};if(!rt.turn.missed)rt.markMiss();if(!rt.ending)S.speak(rt,[[LUK,thats(n)],[LUK,please(w)]]);return;}
  rt.test(ID[w],true);o.i++;o.glow=0;this.good=o.i<o.want.length?0.7:9;this.talk=null;this.crowd.forEach((q,i)=>{q.hop=-i*0.08;});
  if(o.i<o.want.length){Sound.right(2);rt.parts.push(new P.FX.Mark(this.sign().x,this.sign().y+94,true));return;}
  this.win();};
 g.win=function(){const rt=this.rt,o=this.o,sp=Math.max(0.85,rt.speed()),gold=!!rt.turn.special;P.bell();rt.fxRight(this.sign().x,this.sign().y+94);rt.endTurn();this.party=gold?3.4:1.5;this.nod=0.3;
  const last=o.want[o.want.length-1],line=gold?LUCKY:o.want.length>1?WINNER:wins(last);this.talk={t:9,lines:[[[line]]],happy:true};S.speak(rt,[[LUK,line]]);o.out=gold?3.5:1.9/sp;
  const at=gold?1:pick(this.shelf.map((q,i)=>i).filter(i=>i!==1&&this.shelf[i].k&&this.shelf[i].in>=1)),s=this.shelf[at]||this.shelf[0],p=this.slot(at),who=this.crowd[0];
  this.fly={k:s.k,x0:p.x,y0:p.y,t:0,d:gold?0.7:0.5,gold,who};s.k=null;s.in=0;s.back=gold?99:2.4;
  if(gold){[0,1,2].forEach(i=>Sound.star(i));this.crowd.forEach(q=>{q.joy=3.2;});const calm=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;for(let i=0;i<(calm?16:110);i++)this.paper.push({x:rnd(10,630),y:rnd(-150,-6),v:rnd(105,175),s:rnd(0,6),c:pick(['#ffce45','#e8503f','#3fb39d','#fff3d0','#f08fb0']),w:pick([6,6,8])});}};
 g.onTimeUp=function(turn){const o=this.o;this.grab=null;this.fill=0;if(!o)return;const w=o.want[Math.min(o.i,o.want.length-1)];this.whirl=null;this.bring(this.nums.indexOf(w));o.late=true;o.out=2.6;o.glow=99;this.talk={t:9,lines:[[[please(w)]]]};this.rt.endTurn(turn);S.speak(this.rt,[[LUK,please(w)]]);};

 g.update=function(dt){const rt=this.rt,o=this.o,st=TAU/this.n,sp=Math.max(0.85,rt.speed());for(const k of['nod','bad','party'])if(this[k]>0)this[k]-=dt;if(this.good>0&&this.good<5)this.good-=dt;this.tk+=dt;
  if(this.talk&&(this.talk.t-=dt)<=0)this.talk=null;if(o&&o.pre>0)o.pre-=dt;for(const p of this.plates)if(p.f>0)p.f=Math.max(0,p.f-dt*2.6);
  /* the wheel */
  if(this.whirl){const w=this.whirl;w.t=Math.min(1,w.t+dt/w.d);const k=1-Math.pow(1-w.t,2.6);this.turn(w.a0+(w.a1-w.a0)*k-this.a);if(w.t>=1){this.a=w.a1;this.whirl=null;}}
  else if(this.grab){const h=this.grab;h.t+=dt;const q=h.acc/dt;h.acc=0;this.v+=(q-this.v)*(1-Math.pow(0.000002,dt));}
  else if(this.to!=null){const d=this.to-this.a,m=Math.sign(d)*Math.min(Math.abs(d),dt*Math.min(6.5,0.5+Math.abs(d)*7));this.turn(m);if(Math.abs(this.to-this.a)<0.002){this.a=this.to;this.to=null;}}
  else{let v=this.v;if(Math.abs(v)>1.3){v-=Math.sign(v)*Math.min(Math.abs(v),(0.7+0.5*Math.abs(v))*dt);this.v=v;this.turn(v*dt);}
   else{/* slow: the pegs hold it in the middle of a field */let left=dt;while(left>0){const q=Math.min(0.01,left);left-=q;const d=this.a-Math.round(this.a/st)*st;this.v+=(-90*d-13*this.v)*q;this.turn(this.v*q);}const d=this.a-Math.round(this.a/st)*st;if(Math.abs(d)<0.006&&Math.abs(this.v)<0.05){this.turn(-d);this.v=0;}}}
  /* at rest on another field: the sign fills, and then the number counts */
  const still=!this.whirl&&!this.grab&&this.to==null&&this.v===0;
  if(this.live()&&still&&this.at()!==this.base){if(!(rt.talkT>0)){const f0=this.fill;this.fill+=dt/(this.keyed?1.5:1.05);if(Math.floor(this.fill*4)>Math.floor(f0*4)&&this.fill<1)Sound.tone(520+this.fill*420,0.05,'triangle',0.035);if(this.fill>=1)this.count();}}else this.fill=0;
  if(this.live()&&!rt.isAuto()&&!(rt.talkT>0)&&still&&!this.fill)this.idle+=dt;
  /* the prizes and the people */
  for(const s of this.shelf){if(!s.k&&s.back>0&&(s.back-=dt*sp)<=0)s.k=this.nextPrize();if(s.k&&s.in<1)s.in=Math.min(1,s.in+dt*3);}
  const f=this.fly;if(f){f.t+=dt/f.d;if(f.t>=1&&!f.gold){f.who.prize=f.k;f.who.joy=1.05/sp;this.fly=null;Sound.pop();}}
  this.crowd.forEach((q,i)=>{if(q.hop<0)q.hop=Math.min(0.001,q.hop+dt);if(q.hop>=0&&q.hop<1){q.hop+=dt/0.34;if(q.hop>=1)q.hop=q.joy>0?0.001:1;}if(q.joy>0){q.joy-=dt;if(q.hop>=1||q.hop==null)q.hop=0.001;if(q.joy<=0&&q.prize){q.away=true;}}
   const to=q.away?720+rt.vw.r:this.spot(this.crowd.filter((z,j)=>j<i&&!z.away).length),d=to-q.x;q.x+=Math.sign(d)*Math.min(Math.abs(d),dt*(q.away?250:170)*sp);});
  if(this.crowd.some(q=>q.away&&q.x>690+rt.vw.r))this.crowd=this.crowd.filter(q=>!(q.away&&q.x>690+rt.vw.r));if(this.crowd.filter(q=>!q.away).length<3)this.join(690+rt.vw.r);
  for(const p of this.paper){p.y+=p.v*dt;p.s+=dt*7;p.x+=Math.sin(p.s)*22*dt;}if(this.paper.length&&!this.paper.some(p=>p.y<rt.vw.H))this.paper=[];
  if(o&&o.out>=0){o.out-=dt;if(o.out<0){this.o=null;this.wait=0.1;}}
  if(!this.o&&!rt.noMore){this.wait-=dt;if(this.wait<=0){const t=rt.nextTurn();if(t)this.newCall(t);}}
  this.auto(dt);this.fin.step(dt);};
 /* the example and the checks: a finger that turns the wheel, the way she does it */
 g.auto=function(dt){const rt=this.rt,f=this.fin,o=this.o;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||this.grab||rt.talkT>0||this.fill>0||this.v||this.to!=null)return;
  this.act+=dt;if(this.act<(rt.turn.demo?0.5:0.4))return;this.act=0;let i=this.nums.indexOf(o.want[o.i]);if(rt.auto&&rt.err&&!rt.turn.demo&&Math.random()<rt.err)i=pick(this.nums.map((v,j)=>j).filter(j=>j!==i&&j!==this.at()));
  const d=diff(-i*TAU/this.n,this.a),r=this.r*0.74,s=Math.PI*0.62-d/2,m=Math.max(3,Math.ceil(Math.abs(d)/0.16)),q=[];for(let k=0;k<=m;k++){const t=s+d*k/m;q.push([this.cx+Math.sin(t)*r,this.cy-Math.cos(t)*r,k===0?0.12:k===m?0.22:0]);}
  f.go(q,null,rt.turn.demo?230:360*Math.min(1.5,Math.max(1,rt.speed())));};

 /* ---------- the crowd ---------- */
 g.spot=i=>500+i*53;
 g.join=function(x){const on=this.crowd.map(q=>q.g),gs=FOLK.map((q,i)=>i).filter(i=>on.indexOf(i)<0&&i!==this.lastG),k=pick(gs.length?gs:[0]);this.lastG=k;this.crowd.push({g:k,who:pick(FOLK[k]),x,y:0,hop:1,joy:0});};
 g.person=function(c,q){const im=pic(A+'char-'+q.who+'-walk.png'),f=P.walkFrame(q,q.joy>0?0:1),y=this.feet+(q.away||q.prize?2:0),h=q.hop>0&&q.hop<1?Math.round(Math.sin(Math.PI*q.hop)*(q.joy>0?11:5)):0,x=Math.round(q.x);S.blob(c,x,y-3,24,0.3);if(!im)return;c.imageSmoothingEnabled=false;c.drawImage(im,f.fr*48,f.row*64,48,64,x-48,y-128-h,96,128);
  /* she holds it in her arms */if(q.prize)this.prize(c,q.prize,x+(f.row===2?14:0),y-46-h);};
 g.prize=function(c,k,x,y,z){z=z||1;if(k==='teddy'){const im=pic(B+'prop-decor-teddy.png');if(im){const q=3*z;c.imageSmoothingEnabled=false;c.drawImage(im,Math.round(x-im.naturalWidth*q/2),Math.round(y+22*z-im.naturalHeight*q),im.naturalWidth*q,im.naturalHeight*q);}return;}
  const im=pic(S.card(k==='gold'?'prize':k));if(im){c.imageSmoothingEnabled=z!==Math.round(z);c.drawImage(im,Math.round(x-24*z),Math.round(y-24*z),48*z,48*z);c.imageSmoothingEnabled=false;}};
 g.slot=function(i){const b=this.box;return {x:b.x+29+(i%3)*51,y:b.y+30+Math.floor(i/3)*52};};
 /* ---------- the picture ---------- */
 g.countPic=(c,x,y)=>{const p=g.pics.mini=g.pics.mini||raster(9,9,(a,b)=>{const X=a-4,Y=b-4,r=Math.hypot(X,Y);return r>4.6?null:r>3.6?INK:r<1?'#fff6de':(X*Y>0)===(Math.abs(X)>Math.abs(Y))?'#ffce45':'#e8503f';});put(c,p,x+9,y+12);};
 g.sign=function(){return {x:this.cx+103,y:this.top-17,w:58,h:40};};
 /* what Mr Luk says, over his head: one or two lines; a number that is done turns grey */
 g.bubble=function(c,lines,p){const rt=this.rt,fs=14,ls=lines||[],ws=ls.map(l=>l.map(q=>textW(c,q[0],fs))),tw=ls.length?Math.max(...ws.map(w=>w.reduce((a,b)=>a+b,0))):0,face=p!=null,w=(face?28:8)+tw+(tw?25:19),h=ls.length>1?45:27,y=Math.max(41,this.lukY-h-6),x=Math.round(Math.max(6-rt.vw.l,Math.min(100-w/2,300-w)));
  rt.bubbles[tw?'text':'listen']=(rt.bubbles[tw?'text':'listen']|0)+1;panel(c,x,y,w,h,'#ffffff');for(let i=0;i<5;i++){R(c,94+i,y+h-1.5+i,12-2*i,1.2,INK);if(i<4)R(c,95.4+i,y+h-2+i,9.2-2*i,1.2,'#fff');}
  if(face)P.face(c,x+8+P.faceX(p,rt.t),y+6,p,15/13);P.speaker(c,x+w-18,y+8,rt.speaking>0,rt.t);
  ls.forEach((l,i)=>{let q=x+(face?28:8);l.forEach((s,j)=>{text(c,s[0],q,y+13+i*18,fs,s[1]?'#a3988a':INK);q+=ws[i][j];});});};
 g.lines=function(){const o=this.o,w=o.want,d=k=>o.i>k;if(o.kind==='fix')return [[[call(o.first),1]],[[OOPS+' '+please(w[0])]]];const l=[[[call(w[0]),d(0)]]];if(w.length===2)l.push([['And then '+NAME[w[1]]+', please!',d(1)]]);if(w.length===3)l.push([['And then '+NAME[w[1]]+',',d(1)],[' and then '+NAME[w[2]]+'!',d(2)]]);return l;};
 g.rays=function(c,x,y,r,t,a){c.globalAlpha=a;c.fillStyle='#ffe27a';for(let i=0;i<10;i++){const q=i*TAU/10+t*0.5;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.sin(q)*r,y-Math.cos(q)*r);c.lineTo(x+Math.sin(q+0.3)*r,y-Math.cos(q+0.3)*r);c.closePath();c.fill();}c.globalAlpha=1;};
 g.wheel=function(c,t){const rt=this.rt,{cx,cy,r,n,o}=this,G=this.pics,win=this.party>0,gold=o&&o.t.special;this.paint();
  /* the shadow on the wall, the stand, the wheel */
  c.globalAlpha=0.26;c.fillStyle='#120a05';c.beginPath();c.arc(cx+5,cy+7,r,0,7);c.fill();c.globalAlpha=1;S.blob(c,cx,this.floor-3,this.stand.sx+34,0.34);
  c.imageSmoothingEnabled=false;c.drawImage(this.stand.cv,cx-this.stand.cv.width,this.stand.y,this.stand.cv.width*2,this.stand.cv.height*2);c.drawImage(this.w.cv,cx-r,cy-r,r*2,r*2);
  /* pegs, and the bulbs round the rim */
  const rr=r-10*(r/112),rg=r-21*(r/112),per=n===8?3:2,all=n*per,sp=win?16:this.whirl?12:1.6+rt.progress()*3,ph=Math.floor(t*sp),q2=v=>Math.round(v/2)*2;
  for(let i=0;i<all;i++){const a=this.rot+(i+0.5)*TAU/all+TAU/n/2,x=cx+q2(Math.sin(a)*rr),y=cy-q2(Math.cos(a)*rr),on=this.bad>0?false:win&&gold?ph%4!==3:win?(i+ph)%3!==0:gold?(i+ph)%3!==0:(i+ph)%3===0;if(on)shine(c,G.glow,x,y);put(c,on?G.bulb:G.dim,x,y);}
  for(let i=0;i<n;i++){const a=this.rot+(i+0.5)*TAU/n;put(c,G.peg,cx+q2(Math.sin(a)*rg),cy-q2(Math.cos(a)*rg));}
  /* the number plates: they hang straight, so sixteen never reads as ninety-one */
  const k=r/112,at=this.at(),fs=Math.round({8:33,10:29,12:26}[n]*k),glow=o&&o.glow>0&&this.good<=0?this.nums.indexOf(o.want[Math.min(o.i,o.want.length-1)]):-1;
  for(let i=0;i<n;i++){const p=this.plate(i),q=this.plates[i],f=q.f>0?Math.abs(1-2*q.f):1,v=q.f>0.5?q.old:q.v,im=this.good>0&&i===at?G['g'+n]:G['p'+n],w=Math.max(2,Math.round(im.width*f)*2),h=im.height*2;c.globalAlpha=0.3;c.fillStyle='#1a0c05';c.beginPath();c.ellipse(p.x+1,p.y+4,w/2,h/2,0,0,7);c.fill();c.globalAlpha=1;c.imageSmoothingEnabled=false;c.drawImage(im,p.x-w/2,p.y-h/2,w,h);
   if(f>0.3){c.save();c.translate(p.x+0.5,p.y+1);c.scale(f,1);text(c,String(v),0,0,v>99?Math.round(fs*0.8):fs,INK,'center','J');c.restore();}if(i===glow)S.ring(c,p.x,p.y,h/2+3,t);}
  /* the hub: one bulb for each number to turn to */
  put(c,G.hub,cx,cy);const m=o?o.want.length:1,z=m===1?0:1;for(let i=0;i<m;i++){const x=cx+(i-(m-1)/2)*(z?16:0),done=o&&o.i>i;if(done)shine(c,G.glow,x,cy,z?1.6:3,z?0.8:1);put(c,done?G.on[z]:G.off[z],x,cy);if(o&&!done&&o.i===i&&o.out<0&&!this.whirl&&m>1)shine(c,G.glow,x,cy,1.5,0.35+0.35*Math.sin(t*5));}
  /* the sign on its brass arm, and the pointer */
  const s=this.sign(),sh=this.bad>0.6?Math.round(Math.sin(t*52)*3):0,sx=s.x-s.w/2+sh,sy=s.y,ok=this.good>0||(o&&o.late&&this.to==null),no=this.bad>0;
  R(c,cx+6,sy+9,sx-cx-4,6,INK);R(c,cx+6,sy+10.5,sx-cx-4,3,'#e0ab45');R(c,cx+6,sy+10.5,sx-cx-4,1,'#ffe9a8');
  panel(c,sx,sy,s.w,s.h,no?'#ffc6ba':ok?'#c9f2d5':'#fffaf0',{line:INK,lip:'#ffe9a8',foot:'#c98a2c'});if(this.fill>0){const h=Math.round((s.h-10)*Math.min(1,this.fill)/2)*2;R(c,sx+3,sy+s.h-6-h,s.w-6,h,GOLD);R(c,sx+3,sy+s.h-6-h,s.w-6,1.5,'#fff3b0');}
  const num=this.plates[at]&&this.whirl?this.nums[at]:this.now();text(c,String(num),sx+s.w/2+0.5,sy+s.h/2,34,no?'#a3281b':ok?'#1c6b42':INK,'center','J');
  const st=TAU/n,off=(this.a-Math.round(this.a/st)*st)/st*this.dir,push=off>0.34?(off-0.34)/0.16*0.26:0,sw=this.dir*push+(this.tk<0.4?this.td*0.42*Math.exp(-13*this.tk)*Math.cos(26*this.tk):0),pi=Math.max(-4,Math.min(4,Math.round(-sw/0.12)));
  c.drawImage(this.point[pi+4],cx-27,this.top-17,54,46);put(c,G.peg,cx,this.top-9);};
 g.draw=function(c,t){const rt=this.rt,o=this.o,fl=this.fl,win=this.party>0,gold=!!(o&&o.t.special);
  /* the stall; its left half is mirrored to the right, so no work table stands behind the prizes */
  S.back(this,c,B+'bg-flowers.png',{y:22,low:70,key:'m',over:q=>{const im=pic(B+'bg-flowers.png');if(!im)return;q.save();q.translate(640,-S.shift(rt,22));q.scale(-1,1);q.drawImage(im,0,0,320,250,0,0,320,250);q.restore();}});
  if(gold&&o.pre<=0||gold&&win)this.rays(c,this.cx,this.cy,420,t,win?0.26:0.1);
  /* a tall screen has room for paper lanterns under the awning */
  if(this.lukY>190){const im=pic(S.card('lantern'));if(im)[[54,66],[148,92],[242,70]].forEach((q,i)=>{const x=q[0]+Math.round(Math.sin(t*0.9+i*2)*1.5);R(c,q[0]-1,30,2,q[1]-28,INK);c.imageSmoothingEnabled=false;c.drawImage(im,x-24,q[1],48,48);});}
  /* the prizes */
  const b=this.box;wood(c,b.x,b.y,b.w,b.h);step(c,b.x+5,b.y+5,b.w-10,b.h-13,'#4a1a1c');step(c,b.x+5,b.y+8,b.w-10,b.h-16,'#6d2426');for(let i=0;i<this.rows;i++){const y=b.y+54+i*52;R(c,b.x+4,y-1,b.w-8,6,INK);R(c,b.x+4,y,b.w-8,2,'#d99c5b');R(c,b.x+4,y+2,b.w-8,2,'#9a5a2e');}
  this.shelf.forEach((s,i)=>{const p=this.slot(i);if(i===1&&s.k){step(c,p.x-24,p.y-24,48,48,'#ffe08a');c.globalAlpha=0.5+0.4*Math.sin(t*(gold?8:3));step(c,p.x-22,p.y-22,44,44,'#fff3c4');c.globalAlpha=1;}if(s.k){c.globalAlpha=Math.min(1,s.in);this.prize(c,s.k,p.x,p.y-Math.round((1-s.in)*14));c.globalAlpha=1;}});
  this.wheel(c,t);
  /* the crowd: the winner in front */
  for(const q of this.crowd)if(!q.away&&!q.prize)this.person(c,q);for(const q of this.crowd)if(q.away||q.prize)this.person(c,q);
  /* Mr Luk behind his counter */
  S.host(c,'driver',100,this.lukY+120-L.hopY(this.nod),2,{talk:rt.speaking>0,t});c.imageSmoothingEnabled=false;const ct=pic(B+'prop-counter.png');if(ct){const w=ct.naturalWidth*2,h=ct.naturalHeight*2;S.blob(c,102,this.ct+h-3,72,0.34);c.drawImage(ct,Math.round(101-w/2),this.ct,w,h);}
  const by=this.ct+26,bw=124;step(c,100-bw/2,by,bw,28,INK);step(c,100-bw/2+2,by+2,bw-4,24,'#8e2622');step(c,100-bw/2+2,by+2,bw-4,21,'#b8352f');for(const a of[0,1])R(c,100-bw/2+5,by+4+a*16,bw-10,2,'#f2bc45');text(c,'LUCKY DRAW',100,by+13.5,17,'#ffe49a','center','J');
  /* the prize on its way */
  const f=this.fly;if(f){const k=Math.min(1,f.t),e=1-(1-k)*(1-k),x1=f.gold?this.cx:f.who.x,y1=f.gold?this.cy:this.feet-46,x=f.x0+(x1-f.x0)*e,y=f.y0+(y1-f.y0)*e-Math.sin(Math.PI*k)*(f.gold?30:24);if(f.gold&&k>=1){this.rays(c,x,y,60,-t*1.4,0.85);}this.prize(c,f.k,x,y+(f.gold&&k>=1?Math.round(Math.sin(t*5)*2):0),f.gold?(k<0.5?1:2):1);}
  for(const p of this.paper){const s=Math.abs(Math.sin(p.s))>0.45;R(c,Math.round(p.x/2)*2,Math.round(p.y/2)*2,s?p.w:4,s?4:6,p.c);}
  /* what he says */
  if(o){const k=this.talk,p=o.out>=0?(o.late?0.1:1):S.left(rt);if(k)this.bubble(c,k.lines,p);else if(o.pre>0)this.bubble(c,[[[GOLDEN]]],null);else if(o.out<0)this.bubble(c,rt.written(o.t)?this.lines():null,p);}
  /* she has not touched it yet: a hand shows how */
  if(this.idle>4&&this.live()){const a=2.1-Math.sin(Math.min(1,(t*0.6)%1.5)*Math.PI/2)*0.9,r=this.r*0.74;S.hand(c,this.cx+Math.sin(a)*r,this.cy-Math.cos(a)*r,true);}
  this.fin.draw(c);};
 /* every line this game can say, for the voice list (game/tools/minigame-lines.js) */
 g.allLines=function(){const out=[THEN,OOPS,GOLDEN,WINNER,LUCKY].map(s=>[LUK,s]);ALL.forEach(n=>[call,please,thats,wins].forEach(f=>out.push([LUK,f(n)])));return out;};
 return g;
});
})();
