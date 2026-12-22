/* EnglishTown mini-game: Kiki's Nails (Market Lane, the nail artist job). Rebuilt 22 December 2026: watch the fingers, remember,
   and paint with a brush.
   A customer lays her hand on the towel. She says "This one pink, please." and wiggles that finger, "And this one gold, please." and
   wiggles another. Then the hand lies still. She dips the brush in a bottle (a tap, or she starts the drag there) and strokes the nail:
   the polish fills in under the brush, and a nail that is nearly covered finishes itself with a shine. Another colour is a new dip.
   Which finger gets which colour is hers to remember; the ear says it all again, with the wiggles.
   The wrong colour on a finger, or a finger nobody asked for, is the English mistake (a heart, once per customer): the customer
   says what she wants ("Oh, this one is gold, please.") while that finger wiggles, and the nail is wiped clean. It only counts when more
   than half the nail is covered: a dab in passing dries off and costs nothing.
   Levels: 1 two nails, the words stay written; 2 three nails, written in the first half; 3 four or five nails, voice only, and
   sometimes she changes her mind ("No, sorry! Gold, please."). From level 2 some want one colour on all five nails.
   Keys: the arrows go to a bottle or a nail; E dips, then E a few times paints.
   Words: the colour words (takes: colour), never typed here. The rack keeps its places all round, like Kiki's own.
   Pictures: the hand and the polish bottle are card-nail.png pixel for pixel (HAND, BOTTLE: a picture opened by double click can't be
   read by a script, so its pixels stand here as letters), enlarged with crisp round edges and coloured here; the room, Kiki and the
   customers in the mirror are the game's own paintings. Needs minigames.js, parts.js and stage.js first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,panel,wood,plate,INK,GOLD}=P;
const A='assets/characters/',ROOM='assets/world/room-lumi.png',SHIFT=140;
/* the polish for each colour word: light, a little light, itself, dark */
const PAINT={red:'#ff9c94 #e8483e #d02a24 #8c1420',blue:'#a9cdff #4f8ae6 #2c62c8 #173a86',green:'#a8ecc0 #45b874 #259153 #125a34',yellow:'#fffbd2 #ffec70 #ffdc2e #d9a40c',
 black:'#9a9eb2 #44454f #26262d #101014',white:'#ffffff #ffffff #f4f3f1 #c9c7d2',pink:'#ffdbe8 #ff9fc4 #f277a8 #bf4a7c',purple:'#dcb9f7 #a06ccc #7d45ad #4f2478',
 brown:'#d8a273 #9c6638 #7a4823 #4a2810',grey:'#c6c6ca #9d9da2 #828288 #5b5b61',orange:'#ffd9a4 #ffa445 #f5841c #b4540c',gold:'#fff8c8 #f0c94e #cf9a22 #8a5c0c',silver:'#ffffff #dfe5ed #adb6c3 #6f7a88'};
const METAL={gold:1,silver:1},RAMP={};
const ramp=w=>{const id=w.id||w;return RAMP[id]||(RAMP[id]=(PAINT[id]||PAINT.pink).split(' '));};
const BARE=[['#fff1ea','#fbdcd0','#f6c9bc','#d99b8a'],['#ffe9de','#f3cbbb','#eab5a4','#c07f6d']];
const SKIN=[{m:'#f7cd9d',q:'#ecb688',p:'#dca079',n:'#a5755a'},{m:'#ecb688',q:'#e0a47c',p:'#cd8b68',n:'#8a5c48'}];
const HAND='|...............####|..............#2112#|..............#2122#|........###...#2123#....###|.......#212#..#2223#...#212#|.......#2122#.#3223#..#2122#|.......#2123#.#qmmn#..#2123#|.......#2223#.#mmmn#..#2223#|.###...#3223#.#mmmn#..#3223#|#212#..#pmmn#.#mmmn#.#pmmqn#|#2122#.#pmmn#.#mmmn#.#pmmqn#|#2123#.#pmmn#.#mmmn#.#pmmn#|#2223#.#pmmq#.#mmmn#.#pmmn#|#3223#..#pmmn##mmmn##pmmqn#|.#pmqn#.#pmmn##mmmn##pmmn#|.#pmmn#.#pmmn##mmmn##pmmn#|..#pmmn##pmmn##mmmn#pmmmn#|..#pmmqnnqmmpnnmmmnppmmq#....###|...#pmmqppmmqppmmmqqqmmq#...#212##|...#pmmmqqmmmqqmmmmmmmmp#..#21223#|...#pmmmmmmmmmmmmmmmmmmp#..#21223#|...#pqmmmmmmmmmmmmmmmmmn#.#m2223#|....#pmmmmmmmmmmmmmmmmmn##pmm233#|....#pmmmmmmmmmmmmmmmmmnnpmmmqn#|....#pmmmmmmmmmmmmmmmmmqpqmmqn#|....#pmmmmmmmmmmmmmmmmqpqqqqqn#|....#pmmmmmmmmmmmmmmmmmmmmmqpn#|....#pmmmmmmmmmmmmmmmmmmmmqq##|....#pmmmmmmmmmmmmmmmmmmmmqp#|....#nqmmmmmmmmmmmmmmmmmmqpn#|....#nqmmmmmmmmmmmmmmmmmmqn#|.....#nmmmmmmmmmmmmmmmmqqn#|.....#nmmmmmmmmmmmmmmmmqn#|.....#nmmmmmmmmmmmmmmmqq#|.....#nqmmmmmmmmmmmmmmqn#|.....#npqmmmmmmmmmmmmqn#|......##qmmmmmmmmmmmqnn#|.......#qmmmmmmmmmmmqn#|.......#qmmmmmmmmmmmpn#|.......#qmmmmmmmmmmm##|.......#qmmmmmmmmmmm#|.......#qmmmmmmmmmmm#|.......#qmmmmmmmmmmm#|.......#qmmmmmmmmmmq#'.split('|');
const BOTTLE='....#####|...#svss##|...#wvss##|...#svsss#|...#svsss#|...#svsss#|...#svsss#|...#svsss#|...#svss##|...#wvss##|..s#######|...ws###sw|.#yzA223Byws|#yzB55255BBC#|#z31155555AC#|#z511222223A#|#z311222223A#|#z351222223A#|#z351222223A#|#z351222223A#|#z351222223A#|#z322222223A#|#zB322223BBA#|#ABA33333ByC#|##CyyCCCyyw#|.##########'.split('|');
const GLASS={s:'#2f4a78',v:'#8f9bb0',w:'#3d5f8c',y:'#9cc0de',z:'#e6ebf0',A:'#a3a8b0',B:'#c6c8d0',C:'#7098c0'};
/* who comes in: how she looks in the mirror, her voice, her skin */
const LADY=[['look-1','girl',0],['look-5','mrslee',1],['student','girl',0],['look-6','mrslee',1],['look-2','girl',0]];
const SAY={one:'This one,',also:'And this one,',all:'All five,',no:'No, sorry!',is:'Oh, this one is',not:'Oh, not this one, please.',love:'I love them!'},LATE="Never mind, I'll finish them.";
const please=w=>(w.t||w.id)+', please.',cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const NAIL=[[0,9,5,15],[7,4,12,10],[14,1,19,7],[22,4,27,10],[26,18,33,24]]; /* the little finger to the thumb: x, y, x, y on the card */

/* ---------- pixels ---------- */
/* twice as big with crisp round corners: every new dot takes one of the old colours (no blur) */
function twice(g){const h=g.length,w=Math.max(...g.map(r=>r.length)),G=(y,x)=>y>=h?G(h-1,x):y<0?'.':(g[y][x]||'.'),o=[];
 for(let y=0;y<h;y++){let a='',b='';for(let x=0;x<w;x++){const p=G(y,x),u=G(y-1,x),r=G(y,x+1),l=x?G(y,x-1):'.',d=G(y+1,x);
   a+=(l===u&&l!==d&&u!==r?u:p)+(u===r&&u!==l&&r!==d?r:p);b+=(d===l&&d!==r&&l!==u?l:p)+(r===d&&r!==u&&d!==l?r:p);}o.push(a,b);}return o;}
/* a finer dark line */
function thin(g,n){for(let k=0;k<n;k++){const o=g;g=o.map((r,y)=>r.split('').map((p,x)=>p!=='#'?p:(o[y][x-1]||'.')==='.'||(o[y][x+1]||'.')==='.'||(y&&o[y-1][x]==='.')||(o[y+1]&&o[y+1][x]==='.')?'.':p).join(''));}return g;}
const canvas=(w,h)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;return cv;};
let HF=null,BF=null;
const F=4,HW=35*F,HH=45*F,PAD=10;
const hand4=()=>HF||(HF=thin(twice(twice(HAND)),2)),bottle2=()=>BF||(BF=twice(BOTTLE));
const fingerOf=(fx,fy)=>{const x=fx/F|0,y=fy/F|0;if(y<18)return x<=(y<14?6:7)&&y>7?0:x<=13?1:x<=19?2:x<=28?3:4;return y<26&&x>=25?4:-1;};
/* the dots of each nail: [x, y, shade 0 to 3] */
let NF=null;
function nails(){if(NF)return NF;const g=hand4();return NF=NAIL.map((b,f)=>{const c=[];let sx=0,sy=0;for(let y=b[1]*F;y<b[3]*F;y++)for(let x=b[0]*F;x<b[2]*F+F;x++){const q='1.23'.indexOf((g[y]||'')[x]||'-');if(q>=0&&g[y][x]!=='.'&&fingerOf(x,y)===f){c.push([x,y,q]);sx+=x;sy+=y;}}return {cells:c,x:sx/c.length+0.5,y:sy/c.length+0.5};});}
const glitter=(x,y)=>(x*7+y*13+(x*y)%5)%11===0;
const shadeOf=(w,q,x,y)=>{const r=ramp(w);if(METAL[w.id])return glitter(x,y)?r[0]:((x+y*2)%5===0&&q===2?r[1]:r[q]);return r[q];};
/* a bottle of this colour, 26 x 52 dots; cap: only the cap with the brush, body: without it */
const BOT={};
function bottle(w){if(BOT[w.id])return BOT[w.id];const g=bottle2(),cv=canvas(26,52),c=cv.getContext('2d');g.forEach((r,y)=>{for(let x=0;x<r.length;x++){const p=r[x];if(p==='.')continue;const q='1523'.indexOf(p);c.fillStyle=p==='#'?INK:q>=0?shadeOf(w,q,x,y):GLASS[p]||INK;c.fillRect(x,y,1,1);}});return BOT[w.id]=cv;}
const CAPH=22;
function drawBottle(c,w,x,y,k,open){const im=bottle(w);c.imageSmoothingEnabled=false;x=Math.round(x-13*k);y=Math.round(y-52*k);if(open){c.drawImage(im,0,CAPH,26,52-CAPH,x,y+CAPH*k,26*k,(52-CAPH)*k);R(c,x+7*k,y+(CAPH-1)*k,12*k,2*k,INK);R(c,x+9*k,y+(CAPH+1)*k,8*k,2*k,ramp(w)[3]);}else c.drawImage(im,x,y,26*k,52*k);}
/* the brush in the bottle's own cap; its tip is at (x, y) */
function brush(c,w,x,y,k,t,wet){const r=ramp(w),q=(a,b,ww,h,f)=>R(c,x+a*k,y+b*k,ww*k,h*k,f);
 q(-3,-29,6,13,INK);q(-1.5,-29,3,13,'#c9d2de');q(-1.5,-29,1,13,'#ffffff');
 q(-6,-17,12,11,INK);q(-5,-7,10,4,INK);q(-4,-4,8,4,INK);q(-2.5,-1,5,2.5,INK);q(-4.5,-15.5,9,9,r[2]);q(-3.5,-7,7,4,r[2]);q(-2.5,-4,5,3.5,r[2]);q(-4.5,-15.5,3,8,r[1]);q(-3.5,-14.5,1.5,5,r[0]);q(2.5,-15,2,8,r[3]);
 if(METAL[w.id])for(let i=0;i<4;i++)if(Math.floor(t*4+i)%3)q([-1,2,0,1][i],[-14,-11,-8,-4][i],1.2,1.2,r[0]);
 if(wet>0){const d=Math.min(1,wet)*4;q(-2,-1,4,2+d,INK);q(-1,-1,2,1+d,r[1]);}
 c.imageSmoothingEnabled=false;c.drawImage(bottle(w),0,0,26,CAPH,Math.round(x-13*k),Math.round(y-(28+CAPH)*k),26*k,CAPH*k);}
/* a sparkle of four rays, in steps */
function star(c,x,y,r,col){if(r<2)return;const u=2,n=Math.round(r/u);x=Math.round(x);y=Math.round(y);for(const [e,f] of[[1.5,'#a8641c'],[0,col]]){c.fillStyle=f;for(let i=-n;i<=n;i++){const w=Math.max(u,Math.round((n-Math.abs(i))*0.5)*u)+e*2;c.fillRect(x-w/2,y+i*u-u/2-e,w,u+e*2);c.fillRect(x+i*u-u/2-e,y-w/2,u+e*2,w);}}}

MiniGames.titles.nails="Kiki's Nails";
MiniGames.register('nails',function(){
 const g={view:{minH:288},voice:'kiki',rulebook:true,controls:'tap',clock:[0,26,38,50],cfg:{warm:1,rush:6},minWords:4,maxWords:8,title:"KIKI'S NAILS",capX:376,
  card:{host:'Kiki',goal:'Watch the fingers. Then paint each nail the right colour.'}};
 g.makeWords=function(list,ctx,opts){const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.cfg={warm:1,rush:[0,7,6,5][lv]};
  const ws=L.takeWords(list,ctx,{takes:['colour'],n:[0,4,6,8][lv],only:w=>!!PAINT[w.id]});
  ws.forEach(w=>{w.draw=(c,x,y,s)=>{c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(bottle(w),x+3*s,y,6*s,12*s);c.imageSmoothingEnabled=false;};});return ws;};
 g.init=function(rt){this.rt=rt;S.preload([ROOM,...S.hostPics('passer-lily')].concat(...LADY.map(l=>[A+'char-'+l[0]+'-walk.png',A+'char-'+l[0]+'-talk.png'])));
  this.rack=shuffle(rt.words);this.cu=null;this.ph='';this.wait=0.3;this.br=null;this.hold=null;this.fin=new S.Finger(this);this.act=0;this.sid=0;this.talking=false;this.tell=null;this.wig=null;this.tag=null;this.fx=[];this.nod=0;this.glow=0;this.bag=LADY.slice(Math.floor(Math.random()*5)).concat(LADY).slice(0,5);this.kiki='';
  this.fc=[0,1,2,3,4].map(()=>canvas(HW+PAD*2,HH));this.pc=canvas(HW+PAD*2,HH);this.hc=canvas(HW+PAD*2,HH);this.sc=canvas(HW+PAD*2,HH);this.nl=[];this.onView(rt.vw);};
 /* Kiki on the left, the hand on its towel in the middle, the mirror and the rack of bottles on the right */
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),big=fl>=420,z=this.z=fl>=420?9:fl>=330?8:7,hx=[178,170,168][z-7],hy=big?104:fl>=330?84:80;this.hx=hx;this.hy=hy;this.H=v.H;
  const x0=Math.round(hx+33*z+(big?12:10)),x1=634,n=this.rack?this.rack.length:6,cols=big?Math.min(3,Math.ceil(n/(n>4?3:2))):n<=4?n:Math.ceil(n/2),rows=Math.ceil(n/cols),w=x1-x0,cw=w/cols;
  let k=1.5;if(39>cw-8||(rows*86+18)>fl*0.58)k=1;const rh=Math.round(52*k+(big?20:10)),h=rows*rh+14;this.k=k;this.box={x:x0,y:fl-6-h,w,h};
  this.bots=[];for(let i=0;i<n;i++){const r=Math.floor(i/cols),inRow=Math.min(cols,n-r*cols);this.bots.push({x:Math.round(x0+w/2+(i%cols-(inRow-1)/2)*(w-8)/cols),y:Math.round(this.box.y+7+(r+1)*rh-6),w:Math.min(cw,62)-3,h:rh-2,dip:0});}
  const mh=this.box.y-12-44,mw=Math.min(mh,big?150:120,w-8);this.mir={x:634-mw,y:44,w:mw,h:Math.min(mh,mw+10)};this.top=big?88:68;};

 /* ---------- a customer ---------- */
 g.next=function(t){const rt=this.rt,lv=this.level,easy=t.demo||t.phase==='warm',c=this.cu={l:this.bag[0],in:0,out:-1,hop:0,need:[],all:false};this.bag.push(this.bag.shift());c.v=c.l[1];
  let n=lv===1||easy?2:lv===2?3:rt.progress()>0.55?5:4;if(lv===3&&t.phase==='warm')n=3;const others=rt.choices(t.word,4).concat(shuffle(rt.words)).filter((w,i,a)=>w.id!==t.word.id&&a.indexOf(w)===i);
  if(lv>1&&!easy&&!t.special&&!this.wasAll&&Math.random()<0.24){c.all=this.wasAll=true;for(let f=0;f<5;f++)c.need.push({f,w:t.word,done:false});}
  else{this.wasAll=false;const cs=[t.word];while(cs.length<n)cs.push(cs.length<4&&others.length?others.shift():pick(cs));let fs=shuffle([0,1,2,3,4]).slice(0,n);if(n<5&&n>2)fs.sort((a,b)=>a-b);shuffle(cs).forEach((w,i)=>c.need.push({f:fs[i],w,done:false}));}
  /* she changes her mind about the last one */
  if(lv===3&&!easy&&!c.all&&Math.random()<0.4){const q=c.need[c.need.length-1],was=rt.choices(q.w,3).find(w=>!c.need.some(o=>o.w.id===w.id));if(was)c.was=was;}
  S.moreTime(t,c.need.length/[2,2,3,4][lv]);this.nl=[0,1,2,3,4].map(()=>({w:null,at:null,cov:0,done:false,t:0,leave:0,wipe:0,shine:0}));this.tone=c.l[2];for(let f=0;f<5;f++)this.clean(f);this.palm();
  this.br=null;this.hold=null;this.ph='in';this.tries=0;this.act=0;this.tag=null;};
 g.todo=function(){return this.cu?this.cu.need.filter(q=>!q.done):[];};
 g.live=function(){const t=this.rt.turn;return this.ph==='paint'&&!!t&&!t.done&&!this.rt.noMore;};
 /* what she says, one finger after the other */
 g.order=function(first){const c=this.cu,todo=this.todo();if(c.all)return [{fs:todo.map(q=>q.f),say:first||todo.length>4?[SAY.all,please(c.need[0].w)]:[SAY.one,please(c.need[0].w)],text:(first||todo.length>4?'All five ':'This one ')+please(c.need[0].w)}];
  const o=[];todo.forEach((q,i)=>{const w=first&&c.was&&q===c.need[c.need.length-1]?c.was:q.w;o.push({fs:[q.f],say:[i?SAY.also:SAY.one,please(w)],text:(i?'And this one ':'This one ')+please(w)});
   if(w!==q.w)o.push({fs:[q.f],say:[SAY.no,please(q.w)],text:SAY.no+' '+cap(please(q.w))});});return o;};
 g.speak=function(parts,slow){const id=++this.sid;this.talking=true;S.speak(this.rt,parts,slow).then(()=>{if(id===this.sid)this.talking=false;});};
 g.start=function(segs,slow){this.hold=null;this.tell={segs,i:-1,t:0,slow};this.ph='tell';this.step1();};
 g.step1=function(){const T=this.tell;T.i++;T.t=0;const s=T.segs[T.i];if(!s){this.tell=null;this.wig=null;this.ph='paint';this.act=0;return;}this.wig={fs:s.fs,t:0};this.speak(s.say.map(x=>[this.cu.v,x]),T.slow);};
 g.onHear=function(){if(this.live())this.start(this.order(),this.rt.dir.slow);};
 g.onHint=function(){if(!this.live())return;this.rt.hint();this.glow=6;this.start(this.order(),true);};

 /* ---------- the hand ---------- */
 const put=(c,x,y,p,tone)=>{c.fillStyle=p==='#'?INK:SKIN[tone][p]||BARE[tone]['1.23'.indexOf(p)]||INK;c.fillRect(x+PAD,y,1,1);};
 g.palm=function(){const c=this.pc.getContext('2d');c.clearRect(0,0,HW+PAD*2,HH);hand4().forEach((r,y)=>{for(let x=0;x<r.length;x++)if(r[x]!=='.'&&(fingerOf(x,y)<0||(y>=23*F&&x>=25*F)))put(c,x,y,r[x],this.tone);});};
 g.clean=function(f){const c=this.fc[f].getContext('2d'),n=this.nl[f];c.clearRect(0,0,HW+PAD*2,HH);hand4().forEach((r,y)=>{for(let x=0;x<r.length;x++)if(r[x]!=='.'&&fingerOf(x,y)===f)put(c,x,y,r[x],this.tone);});n.w=null;n.cov=0;n.at=new Float32Array(nails()[f].cells.length);n.done=false;n.leave=0;};
 g.dot=function(f,i,light){const n=this.nl[f],q=nails()[f].cells[i],c=this.fc[f].getContext('2d');c.fillStyle=shadeOf(n.w,light?Math.max(0,q[2]-1):q[2],q[0],q[1]);c.fillRect(q[0]+PAD,q[1],1,1);};
 /* where a nail is on the screen */
 g.nailAt=function(f){const q=nails()[f],u=this.z/F;return {x:this.hx+q.x*u,y:this.hy+q.y*u};};
 g.nearNail=function(x,y,d){let b=-1,bd=d;for(let f=0;f<5;f++){const q=this.nailAt(f),e=Math.hypot(q.x-x,q.y-y);if(e<bd){bd=e;b=f;}}return b;};
 /* the brush goes from a to b: the polish stays where it was */
 g.stroke=function(x0,y0,x1,y1){const rt=this.rt,w=this.br.w,u=this.z/F,ax=(x0-this.hx)/u,ay=(y0-this.hy)/u,bx=(x1-this.hx)/u,by=(y1-this.hy)/u,dx=bx-ax,dy=by-ay,L2=dx*dx+dy*dy||1e-6,rr=5.6;
  for(let f=0;f<5;f++){const N=nails()[f],n=this.nl[f],near=Math.hypot(N.x-bx,N.y-by)<17;if(!near){n.t=0;n.len=0;continue;}if(!n.t){n.t=rt.t||0.001;n.len=0;}n.leave=0;n.len+=Math.sqrt(L2);
   /* on the way to another nail: a nail that is only passed stays clean */if(n.done||(this.hold&&this.hold.f!==f&&rt.t-n.t<0.28&&n.len<32))continue;
   if(n.w&&n.w.id!==w.id)this.clean(f);n.w=w;let c=0;N.cells.forEach((q,i)=>{if(n.at[i])return;const k=Math.max(0,Math.min(1,((q[0]+0.5-ax)*dx+(q[1]+0.5-ay)*dy)/L2)),ex=ax+dx*k-q[0]-0.5,ey=ay+dy*k-q[1]-0.5;if(ex*ex+ey*ey<rr*rr){n.at[i]=rt.t;this.dot(f,i,true);c++;}});
   if(c){n.cov+=c/N.cells.length;this.wet=(this.wet||0)+c;if(this.wet>26){this.wet=0;Sound.tone(420+n.cov*300,0.06,'sine',0.045,520+n.cov*300);}this.judge(f);}}};
 g.judge=function(f){const n=this.nl[f],q=this.cu.need.find(o=>o.f===f&&!o.done),ok=q&&q.w.id===n.w.id;if(ok){if(n.cov>=0.76)this.finish(f,q);}else if(n.cov>=0.52)this.oops(f,q);};
 g.fill=function(f,w){const n=this.nl[f];n.w=w;n.done=true;n.shine=0.7;n.t0=this.rt.t;nails()[f].cells.forEach((q,i)=>{n.at[i]=n.at[i]||this.rt.t;this.dot(f,i);});};
 /* the tick or the cross: above the nail, or under its word when what is said is just above */
 g.markY=function(p){return p.y-54<76?p.y+42+54*this.z/7:p.y-4;};
 g.finish=function(f,q){const rt=this.rt,t=rt.turn,p=this.nailAt(f);this.fill(f,q.w);q.done=true;this.glow=0;if(!t.missed)rt.test(q.w.id,true);this.tag={s:q.w.t||q.w.id,f,t:1};
  if(this.todo().length){Sound.right(2);rt.parts.push(new P.FX.Mark(p.x,this.markY(p),true));if(this.hold)this.hold.f=-1;return;}
  this.hold=null;this.ph='shine';this.T=0;this.sp=0;rt.endTurn();};
 g.oops=function(f,q){const rt=this.rt,c=this.cu,got=this.nl[f].w,p=this.nailAt(f),other=this.todo().find(o=>o.w.id===got.id),need=q||other;this.hold=null;this.tries++;rt.fxWrong(p.x,this.markY(p));rt.test((q||other||this.todo()[0]).w.id,false);
  this.tag={s:got.t||got.id,f,t:1.5,bad:true};this.ph='oops';this.T=0;this.bad=f;this.wig={fs:[need?need.f:f],t:0};
  this.talk=need?'Oh, this one is '+please(need.w):SAY.not;this.speak((need?[SAY.is,please(need.w)]:[SAY.not]).map(s=>[c.v,s]));if(!rt.turn.missed)rt.markMiss();if(this.tries>1)this.glow=5;};
 g.onTimeUp=function(turn){this.hold=null;this.br=null;this.tell=null;this.wig=null;this.tag=null;this.todo().forEach(q=>{if(this.nl[q.f].w&&this.nl[q.f].w.id!==q.w.id)this.clean(q.f);});this.ph='late';this.T=0;this.rt.endTurn(turn);this.kiki=LATE;this.nod=0.3;this.speak([['kiki',LATE]]);};

 /* ---------- her finger ---------- */
 g.up=function(){return this.rt.isAuto()?26:S.holdY();};
 g.dip=function(i){const w=this.rack[i],b=this.bots[i];if(!this.br||this.br.w!==w){this.br={w,i,x:b.x,y:b.y-17*this.k};Sound.pop();}else Sound.tone(300,0.06,'sine',0.05,220);b.dip=0.45;this.br.wet=1;};
 g.onDown=function(x,y){if(!this.live())return false;const i=this.bots.findIndex(b=>Math.abs(x-b.x)<=b.w/2+2&&y<=b.y+6&&y>b.y-b.h-2);
  if(i>=0){this.dip(i);this.hold={x,y,sx:x,sy:y,ox:0,oy:-this.up(),far:0,f:-1,from:i};return true;}
  if(!this.br||y<this.top)return false;
  /* a finger on a nail, or just under it, puts the brush on that nail; from there the brush goes where the finger goes */
  const f=this.nearNail(x,y,34),h=this.up(),k=f<0?this.nearNail(x,y-h,22):f;let ox=0,oy=-h;if(k>=0){const p=this.nailAt(k);if(h){ox=p.x-x;oy=p.y-y;const d=Math.hypot(ox,oy);if(d<9){ox=0;oy=0;}}}
  if(k<0&&(x>this.box.x||x<150))return false;this.hold={x,y,sx:x,sy:y,ox,oy,far:9,f:k,tap:k,n0:k>=0?this.nl[k].cov:0,mv:0};this.br.x=x+ox;this.br.y=y+oy;this.stroke(this.br.x,this.br.y,this.br.x,this.br.y);return true;};
 g.onMove=function(x,y){const h=this.hold;if(!h||!this.br||!this.live())return;const X=h.x+h.ox,Y=h.y+h.oy;h.far=Math.max(h.far,Math.hypot(x-h.sx,y-h.sy));h.mv=Math.max(h.mv||0,Math.hypot(x-h.sx,y-h.sy));h.x=x;h.y=y;if(h.far<8)return;const nx=x+h.ox,ny=y+h.oy;this.br.x=nx;this.br.y=ny;this.stroke(X,Y,nx,ny);};
 g.onUp=function(x,y,cancel){const h=this.hold;this.hold=null;if(!h||cancel||!this.live())return;if(h.tap>=0&&h.mv<7&&!this.nl[h.tap].done)this.dab(h.tap);};
 /* a tap or a key press: one stroke down the nail */
 g.dab=function(f){if(!this.br)return;const p=this.nailAt(f),n=this.nl[f],u=this.z/F,k=n.w&&n.w.id===this.br.w.id&&n.cov>0.05?(n.cov>0.45?6:-6):0;n.t=0.001;this.br.x=p.x+k*u;this.br.y=p.y+8*u;this.stroke(p.x+k*u,p.y-9*u,p.x+k*u,p.y+9*u);};
 g.targets=function(){if(!this.live())return [];const o=this.bots.map((b,i)=>({id:'b'+i,x:b.x-b.w/2,y:b.y-b.h+2,w:b.w,h:b.h}));if(this.br||!L.keysHints())for(let f=0;f<5;f++){const p=this.nailAt(f);o.push({id:'n'+f,x:p.x-21,y:p.y-22,w:42,h:44});}return o;};
 g.pick=function(id){if(!this.live())return;const i=+id.slice(1);if(id[0]==='b'){this.dip(i);return;}if(!this.br){S.toast(this,'Dip the brush in a bottle first.',1.8);Sound.boing();return;}if(!this.nl[i].done)this.dab(i);};

 /* ---------- time ---------- */
 g.update=function(dt){const rt=this.rt,c=this.cu,sp=Math.max(0.85,rt.speed()),hold=()=>{if(!(rt.talkT>0.06))rt.talkT=0.06;};S.toastStep(this,dt);if(this.nod>0)this.nod-=dt;if(this.glow>0&&this.ph==='paint')this.glow-=dt;if(this.wig)this.wig.t+=dt;if(this.tag&&(this.tag.t-=dt)<=0)this.tag=null;
  this.fx.forEach(s=>{s.t+=dt;});this.fx=this.fx.filter(s=>s.t<s.d);this.bots.forEach(b=>{if(b.dip>0)b.dip-=dt;});if(this.br){if(this.br.wet>0)this.br.wet-=dt*0.35;}
  this.nl.forEach((n,f)=>{if(n.shine>0)n.shine-=dt;if(n.w)for(let i=0;i<n.at.length;i++)if(n.at[i]>0&&rt.t-n.at[i]>0.22){n.at[i]=-1;this.dot(f,i);}
   /* a dab that isn't wanted here dries off */
   if(this.ph==='paint'&&n.w&&!n.done){const near=this.hold&&this.br&&this.nearNail(this.br.x,this.br.y,34)===f,q=c.need.find(o=>o.f===f&&!o.done);if(near)n.leave=0;else if(!q||q.w.id!==n.w.id){n.leave+=dt;if(n.leave>0.7){this.puff(f);this.clean(f);}}}});
  if(c){if(c.hop>0)c.hop-=dt;
   if(this.ph==='in'){hold();c.in=Math.min(1,c.in+dt*2.1*sp);if(c.in>=1)this.start(this.order(true),rt.turn.slow||rt.dir.slow);}
   else if(this.ph==='tell'){hold();const T=this.tell;T.t+=dt;if(T.t>(T.segs[T.i].fs.length>1?1.3:1.05)/Math.min(1.3,sp)&&(!this.talking||T.t>7))this.step1();}
   else if(this.ph==='oops'){hold();this.T+=dt;if(this.T>1.3&&this.bad>=0){this.puff(this.bad);this.clean(this.bad);Sound.tone(700,0.12,'sine',0.05,420);this.bad=-1;}if(this.T>1.7&&(!this.talking||this.T>7)){this.ph='paint';this.talk=null;this.wig=null;this.act=0;}}
   else if(this.ph==='shine'){hold();this.T+=dt;const done=c.need.map(q=>q.f).sort((a,b)=>a-b),k=Math.floor((this.T-0.25)/0.17);while(this.sp<=k&&this.sp<done.length){const f=done[this.sp];this.glint(f);Sound.tone([784,880,988,1175,1319][this.sp],0.22,'triangle',0.09);this.sp++;}
    if(this.T>0.4+0.17*done.length){const p=this.palmAt();rt.fxRight(p.x,p.y);if(rt.turn.special)rt.fxHearts(p.x,p.y-20);c.hop=0.3;this.nod=0.3;this.wig={fs:[0,1,2,3,4],t:0,wave:true};this.talk=SAY.love;this.speak([[c.v,SAY.love]]);this.ph='bye';this.T=0;}}
   else if(this.ph==='bye'||this.ph==='late'){hold();this.T+=dt;if(this.ph==='late'){const q=this.todo()[0];if(q&&this.T>0.35){this.T=0.1;this.fill(q.f,q.w);q.done=true;this.glint(q.f);Sound.pick();}}else if(this.T<1.1&&Math.random()<dt*7){const q=pick(c.need);this.glint(q.f,true);}
    if(!this.todo().length&&this.T>1.25/Math.min(1.3,sp)&&(!this.talking||this.T>6)){this.ph='go';this.br=null;this.talk=null;this.kiki='';this.wig=null;}}
   else if(this.ph==='go'){hold();c.in-=dt*2.6*sp;if(c.in<=0){this.cu=null;this.wait=0.1;}}}
  if(!this.cu&&!rt.noMore){this.wait-=dt;if(this.wait<=0){const t=rt.nextTurn();if(t)this.next(t);}}
  /* the brush waits above its bottle */
  const b=this.br;if(b&&!this.hold){const q=this.bots[b.i],e=1-Math.pow(0.0004,dt),ty=q.y-17*this.k;if(!(q.dip>0)){b.x+=(q.x-b.x)*e;b.y+=(ty-b.y)*e;}}
  this.auto(dt);this.fin.step(dt);};
 g.palmAt=function(){return {x:this.hx+13.5*this.z,y:Math.min(this.fl-20,this.hy+25*this.z)};};
 g.glint=function(f,small){const p=this.nailAt(f),u=this.z/7;this.nl[f].shine=0.7;for(let i=0;i<(small?1:5);i++)this.fx.push({x:p.x+(small?Math.random()*34-17:[0,-17,17,-11,13][i])*u,y:p.y+(small?Math.random()*36-20:[-4,-14,-10,13,10][i])*u,r:(small?8:[15,8,9,6,7][i])*u,t:-i*0.05,d:0.6,c:i%2?GOLD:'#ffffff'});};
 g.puff=function(f){const p=this.nailAt(f);for(let i=0;i<6;i++)this.fx.push({x:p.x+Math.cos(i*1.05)*15,y:p.y+Math.sin(i*1.05)*16,r:6,t:0,d:0.35,c:'#ffffff'});};
 /* the example and the checks: from the bottle to the nail, then up and down */
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.talkT>0||rt.lockT>0)return;this.act+=dt;if(this.act<(rt.turn.demo?0.5:0.3))return;this.act=0;
  const demo=rt.turn.demo,q=this.todo()[0];if(!q)return;let w=q.w;if(rt.auto&&rt.err&&!demo&&Math.random()<rt.err)w=pick(this.rack.filter(o=>o.id!==q.w.id))||w;
  const b=this.bots[this.rack.findIndex(o=>o.id===w.id)],p=this.nailAt(q.f),u=this.z/F,h=26,pts=[[b.x,b.y-14,demo?0.35:0.12],[p.x-6*u,p.y-6*u+h,0.12]];
  if(!b)return;[-6,-1,4,7].forEach((d,i)=>{pts.push([p.x+d*u,p.y+(i%2?9:-9)*u+h],[p.x+d*u,p.y+(i%2?-9:9)*u+h]);});f.x=b.x+14;f.y=b.y+18;f.go(pts,null,demo?210:300);};

 /* ---------- the picture ---------- */
 /* the count: customers with their nails done */
 g.countPic=(c,x,y)=>{c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(bottle({id:'pink'}),x+3,y-1,12,24);c.imageSmoothingEnabled=false;};
 /* the salon: the painting further along (no dresses in a nail salon), the table with its towel, the mirror and the rack */
 g.salon=function(q){const v=this.rt.vw,im=pic(ROOM),T=this.top,l=150,r=Math.ceil(v.W-v.l)+4,b=Math.ceil(v.H)+2;if(im){q.drawImage(im,-SHIFT,0);if(v.H>360){q.save();q.translate(0,720);q.scale(1,-1);q.drawImage(im,-SHIFT,0);q.restore();}}
  q.globalAlpha=0.3;step(q,l-6,T+8,r,b,'#3a1626');q.globalAlpha=1;
  const u=(x,y,w,h,c)=>R(q,x,y,w,h,c);u(l+6,T,r,b,INK);u(l+3,T+2,r,b,INK);u(l,T+6,r,b,INK);u(l+7,T+2,r,b,'#fff6e6');u(l+4,T+4,r,b,'#fff6e6');u(l+2,T+7,r,b,'#fff6e6');u(l+5,T+7,r,b,'#fbdcc4');u(l+9,T+10,r,b,'#d9983e');u(l+9,T+10,r,1,'#ffe08a');u(l+12,T+12,r,b,'#fdeadb');
  for(let i=0;i<90;i++){const x=l+16+(i*197)%(r-l),y=T+16+(i*89+((i*i)%13)*7)%Math.max(1,b-T);u(x,y,10+(i*7)%22,1.5,i%3?'#f9dfcd':'#fff8f0');}
  /* the towel */
  const z=this.z,x=this.hx-14,y=T+16,w=Math.round(33*z+20),h=b;q.globalAlpha=0.22;step(q,x-3,y+4,w+8,h,'#5a2438');q.globalAlpha=1;u(x,y+2,w,h,'#51617f');u(x+2,y,w-4,h,'#51617f');u(x+2,y+2,w-4,h,'#f3f7ff');u(x+2,y+2,3,h,'#ffffff');u(x+w-8,y+2,6,h,'#d5dff3');
  for(let i=0;i<w-6;i+=4)u(x+3+i,y+2,2,4,'#dbe4f5');for(const a of[10,17]){u(x+2,y+a,w-4,4,'#f2a9c4');u(x+2,y+a+3,w-4,1,'#d983a5');}
  for(let i=0;i<150;i++)u(x+8+(i*71+(i%7)*13)%(w-18),y+27+(i*37+(i%5)*9)%Math.max(1,b-y-30),i%4?3:5,1.5,i%3?'#e3eaf8':'#ffffff');
  /* the rack */
  const k=this.box;wood(q,k.x,k.y,k.w,k.h);step(q,k.x+5,k.y+5,k.w-10,k.h-13,'#8a5a34');step(q,k.x+6,k.y+8,k.w-12,k.h-17,'#d9b184');
  for(const o of this.bots){q.globalAlpha=0.5;q.fillStyle='#2a1208';q.beginPath();q.ellipse(o.x,o.y-1,17*this.k,5*this.k,0,0,7);q.fill();q.globalAlpha=1;}
  const rows=[...new Set(this.bots.map(o=>o.y))];rows.forEach(o=>{u(k.x+6,o+2,k.w-12,2,'#efd0a6');u(k.x+6,o+4,k.w-12,2,'#a8754a');});
  /* the mirror stands on the table */
  const m=this.mir,fy=m.y+m.h;q.globalAlpha=0.25;step(q,m.x+m.w/2-24,fy+3,48,8,'#3a1626');q.globalAlpha=1;wood(q,m.x+m.w/2-22,fy-4,44,11);wood(q,m.x,m.y,m.w,m.h);};
 g.lady=function(c,x,y,k){const cu=this.cu,on=this.rt.speaking>0&&(this.ph==='tell'||this.ph==='oops'||this.ph==='bye'),im=on&&pic(A+'char-'+cu.l[0]+'-talk.png')||pic(A+'char-'+cu.l[0]+'-walk.png');if(!im)return;c.imageSmoothingEnabled=false;c.drawImage(im,on?48*(2+Math.floor(this.rt.t*7)%2):0,0,48,64,Math.round(x-24*k),Math.round(y),48*k,64*k);};
 g.reflect=function(c,t){const m=this.mir,x=m.x+6,y=m.y+6,w=m.w-12,h=m.h-15,cu=this.cu,im=pic(ROOM),k=m.w>=112?3:2;R(c,x-1,y-1,w+2,h+2,INK);c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
  if(im){c.save();c.translate(x+w,y);c.scale(-1,1);c.drawImage(im,392,24,w,h,0,0,w,h);c.restore();}c.globalAlpha=0.35;R(c,x,y,w,h,'#dff0f6');c.globalAlpha=1;
  /* who is waiting behind her */
  const n=Math.min(2,Math.floor(this.rt.progress()*3.2));for(let i=0;i<n;i++){const s=pic(A+'char-'+this.bag[i+(cu?0:1)][0]+'-walk.png');if(s)c.drawImage(s,0,0,48,64,Math.round(x+(i?w-15:15)-24),Math.round(y+h-46-L.hopY(Math.max(0,Math.sin(t*1.3+i*2)-0.93)*4)),48,64);}
  if(cu)this.lady(c,x+w/2+(1-Math.max(0,cu.in))*w,y+h-(k===3?34:37)*k-L.hopY(cu.hop)+(k===3?-4:0),k);
  c.globalAlpha=0.28;c.fillStyle='#ffffff';for(const [a,b] of[[-0.22,0.12],[-0.06,0.05]]){for(let i=0;i<h;i+=2)c.fillRect(x+w*a+(h-i)*0.4,y+i,w*b,2);}c.globalAlpha=1;c.restore();};
 g.drawHand=function(c,t){const cu=this.cu,q=this.hc.getContext('2d'),W=HW+PAD*2,wg=this.wig;q.clearRect(0,0,W,HH);q.drawImage(this.pc,0,0);
  for(let f=0;f<5;f++){const i=wg?wg.fs.indexOf(f):-1,im=this.fc[f];if(i<0){q.drawImage(im,0,0);continue;}
   const a=wg.wave?Math.sin(wg.t*13-f*0.9)*2.6*Math.max(0,1-wg.t/1.4):Math.sin(wg.t*15-(wg.fs.length>1?f*0.9:0))*(f===4?4:5.4)*Math.min(1,wg.t*6),y0=(f===4?26:18)*F,ln=(f===4?8:[9,14,17,14][f])*F,top=NAIL[f][1]*F-2;
   for(let y=top;y<y0;y+=2){const d=Math.round(a*Math.pow(Math.min(1,(y0-y)/ln),1.3));q.drawImage(im,0,y,W,2,d,y,W,2);}}
  /* shine: a light band runs over a nail that is done */
  this.nl.forEach((n,f)=>{if(n.shine>0){const b=NAIL[f],k=1-n.shine/0.7,x=(b[0]-1+k*9)*F;q.save();q.beginPath();nails()[f].cells.forEach(p=>q.rect(p[0]+PAD,p[1],1,1));q.clip();q.globalAlpha=0.75;q.fillStyle='#ffffff';for(let y=b[1]*F;y<b[3]*F;y++)q.fillRect(x+PAD-(y-b[1]*F)*0.35,y,5,1);q.restore();}});
  const z=this.z/F,e=1-Math.pow(1-Math.max(0,cu.in),2),y=Math.round(this.hy+(1-e)*(this.H-this.hy+10)),x=this.hx-PAD*z,s=this.sc.getContext('2d');s.globalCompositeOperation='source-over';s.clearRect(0,0,W,HH);s.drawImage(this.hc,0,0);s.globalCompositeOperation='source-in';s.fillStyle='#46324e';s.fillRect(0,0,W,HH);
  c.imageSmoothingEnabled=false;c.globalAlpha=0.26;c.drawImage(this.sc,x+5,y+6,W*z,HH*z);c.globalAlpha=1;c.drawImage(this.hc,x,y,W*z,HH*z);};
 /* little lines beside a finger that moves */
 g.moves=function(c,f,t){const p=this.nailAt(f),u=this.z/7,k=Math.sin(t*15)>0?0:2;for(const s of[-1,1])for(const [a,b,h] of[[25,-12,12],[31,-16,18]]){const x=p.x+s*(a+k)*u;R(c,x-1.5,p.y+(b-1.5)*u,4,(h+3)*u,INK);R(c,x-0.5,p.y+b*u,2,h*u,GOLD);}};
 /* the written words: two nails keep their lines, more than two are said in two lines, and what is done drops out */
 g.list=function(){const all=this.cu.need,q=all.length>2?this.todo():all,n=q.length;if(n<3)return q.map((o,i)=>({s:(i?'And this one ':'This one ')+please(o.w),done:o.done}));
  const k=Math.ceil(n/2),one=o=>'this one '+(o.w.t||o.w.id);return [{s:cap(q.slice(0,k).map(one).join(', '))+','},{s:(n-k>1?q.slice(k,-1).map(one).join(', ')+', ':'')+'and '+one(q[n-1])+', please.'}];};
 g.draw=function(c,t){const rt=this.rt,cu=this.cu,z=this.z;S.back(this,c,ROOM,{y:0,over:q=>this.salon(q),key:this.rack.length});
  this.reflect(c,t);if(cu)this.drawHand(c,t);
  /* Kiki beside the table */
  S.blob(c,74,this.fl-5,40,0.3);S.host(c,'passer-lily',74,this.fl-6-L.hopY(this.nod),3,{talk:!!this.kiki&&rt.speaking>0,t});
  /* the bottles */
  const need=this.todo()[0],lit=this.glow>0&&need&&this.ph==='paint',b=this.br,rest=b&&(!this.hold||this.hold.far<8)&&Math.abs(b.x-this.bots[b.i].x)<4&&Math.abs(b.y-this.bots[b.i].y+17*this.k)<14;this.bots.forEach((q,i)=>{const w=this.rack[i],mine=b&&b.i===i;if(lit&&need.w.id===w.id&&!(mine&&this.hold)){const a=2+Math.sin(t*7)*1.5;c.globalAlpha=0.9;step(c,q.x-15*this.k-a,q.y-52*this.k-a,30*this.k+a*2,54*this.k+a*2,GOLD);c.globalAlpha=1;}
   /* the bottle she has open, its brush up and down in it */
   if(mine){c.globalAlpha=0.55;step(c,q.x-17*this.k,q.y-36*this.k,34*this.k,38*this.k,'#fff6c8');c.globalAlpha=1;if(rest)brush(c,w,Math.round(q.x),Math.round(q.y-17*this.k+(q.dip>0?Math.sin(q.dip/0.45*6.28)*7:Math.sin(t*3)*1.5)),this.k,t,0);}
   drawBottle(c,w,q.x,q.y,this.k,mine);if(METAL[w.id]&&Math.sin(t*2.2+i)>0.86)star(c,q.x-3*this.k,q.y-17*this.k,6,'#ffffff');});
  if(cu){if(this.wig&&(this.ph==='tell'||this.ph==='oops'))this.wig.fs.forEach(f=>this.moves(c,f,this.wig.t));if(lit){const p=this.nailAt(need.f);S.ring(c,p.x,p.y,21*z/7,t);}}
  for(const s of this.fx)if(s.t>0)star(c,s.x,s.y,s.r*Math.sin(s.t/s.d*3.14),s.c);
  if(this.tag){const p=this.nailAt(this.tag.f);plate(c,this.tag.s,p.x,p.y+22*z/7,this.tag.bad?{fill:'#ffd9cf',foot:'#e2917f'}:{fill:'#d6f5df',foot:'#8fd0a4'});}
  /* the brush in her hand */
  if(b&&!rest){if(this.hold){c.globalAlpha=0.2;R(c,b.x+3,b.y+4,8,3,'#1a0c05');c.globalAlpha=1;}brush(c,b.w,Math.round(b.x),Math.round(b.y),this.k,t,b.wet);}
  /* what is said */
  const m=this.mir;if(cu&&(this.ph==='tell'||this.ph==='paint'||this.ph==='oops'||this.ph==='bye')){const w=rt.written(),T=this.tell,said=this.ph==='oops'||this.ph==='bye'?this.talk:null;let ls=said?[{s:said}]:T?[{s:T.segs[T.i].text}]:cu.all?[{s:'All five '+please(cu.need[0].w)}]:this.list();
   S.beside(c,rt,{x:m.x-9,y:43,side:'right',lines:ls,shown:!!said||w,p:this.ph==='bye'?1:said?null:S.left(rt),ty:14});}
  if(this.kiki)S.bubble(c,rt,{x:90,y:Math.max(76,this.fl-196),text:this.kiki,shown:true,max:330,min:6});
  S.toastDraw(c,this,this.hx+14*z,this.fl-36);this.fin.draw(c);};
 /* every line this game can say, for the voice list (game/tools/minigame-lines.js) */
 g.allLines=function(D){const out=[['kiki',LATE]],ws=Object.keys(PAINT).filter(k=>!(D||{})[k]||D[k].group==='colour');/* the list is made before February's own words are loaded */for(const v of['girl','mrslee']){for(const k in SAY)out.push([v,SAY[k]]);ws.forEach(k=>out.push([v,please({id:k})]));}return out;};
 return g;
});
})();
