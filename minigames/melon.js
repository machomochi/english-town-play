/* EnglishTown mini-game: Pick the Best One (April, Old Zhou's fruit stall in Chang'an's West Market). Rebuilt 22 December 2026: she
   feels the fruit with her own hand. Moved to Chang'an on 23 December (pictures: tools/april_people.py, april_rooms.py, april_things.py).
   A fussy customer asks for one piece of fruit: "Can I have a peach, please? A big one, please. And not too heavy." In the crate
   lie several peaches that look alike, and some other fruit. She takes one out and it comes up close in her palm. There she finds
   out what it is like, with the same moves as at a real stall:
     squeeze   press and hold: a ripe one gives under the finger and wobbles back; one that is not ripe stays hard and knocks
     turn      swipe sideways: it rolls round, and brown spots are mostly on the back
     lift      pull it up and let go: a heavy one lags behind the finger and pushes the hand down, a light one floats and hops
   Small pictures beside the hand show the three moves, and then what she felt (no words). Then she drags it into the customer's basket,
   or puts it back in the crate. Big and small are seen at once.
     - The wrong one jumps out of the basket again and the customer says what is wrong with it ("Hmm, this one is hard. I want a ripe
       one."): a heart, once per customer; the word she missed is the word that is marked. Dropping a fruit costs nothing.
     - Old Zhou says what she feels ("It's soft. It's ripe!") the first time she feels it in the easy part of a round.
     - Never two right ones: every other fruit of that kind is wrong in at least one thing that was asked for (make()).
   Levels: 1 one thing to listen for, 4 fruits, written; 2 two things, 6 fruits, written in the first half; 3 voice only, two or
   three things, with "not" and "very", and customers who change their mind ("Sorry, a small one, please."). The queue is the clock.
   Keys: the arrows go to a fruit, a move or the basket; E does it.
   Words: the fruit the West Market sold (peach, pear, apple, orange; pomegranates too, their name is only heard) and big, small, fresh, old, ripe, heavy, by id from the curriculum (S.take). Pictures: the word cards of the
   fruit, the hand and the basket, the market street, people in Tang dress. A card can't be read by a
   script when the page is opened by double click, so the outline of each fruit stands here as letters (EDGE: left and right end of
   each of the 48 rows); with it the picture rolls round row by row, and spots roll with it.
   Needs minigames.js, parts.js and stage.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,panel,plate,INK,GOLD}=P;
const A='assets/world/',BASKET=A+'basket.png',AP='assets/april/',STREET=AP+'bg-market.png',WOOD=A+'kitchen-room.png',BOARD=A+'shelf-shop.png',ZHOU=AP+'fig-zhou.png',SCALE=AP+'thing-steelyard.png',GRAPE='assets/cards/card-grape.png';
/* the fruit a stall lets you feel, and which of them get soft when they are ripe */
const EDGE={apple:'--UcUcScScQcQcOcOcOaOaOYCZBa9c9c7e7e5g5g5g5g3i3i3i3i3i3i3i3i3i3i3i3i5g5g5g6f7e7e7e9c9cBaBaEXEW--',
 pomegranate:'OOGWGWHVHVHVHVIUIUIUIUHVFXDZCaBbAc9d8e7f6g6g5h5h5h4i4i4i4i4i4i4i5h5h5h6g6g7f8e9dAcBbCaEYGWKSLRLR',
 orange:'--BHBHBIBKBKBMBMDNDSESDWCW9Z9a7b6c6d6d6d6e4g4g4g4g4g4g4g4g4g4g4g4g4f4e6d6d6d7b7b9Z9ZBYBXCWGTGS--',
 peach:'--4V4V4V4V4V4V6S6S7X9Y9b7d6e6e5f5f5f5f4g2i2i2i2i2i2i2i2i2i3i5f5f5f5f5f6e6e6e9b9b9bCYCYCYHSISIS--',
 pear:'--IMININIPIPKPLPLPISISISFVFVFVFVFVDXDXDXDXDXDXDXDXAaAaAa7d7d7d7d7d7d7d7d7d7d7dAaAaAaCXDXFVFVFV--'};
const FRUIT=Object.keys(EDGE),SOFT={peach:1,pear:1},NEAR={apple:['pear','pomegranate','orange'],orange:['apple','peach','pear'],peach:['orange','apple','pomegranate'],pear:['apple','peach','pomegranate'],pomegranate:['apple','orange','peach']};
/* a pomegranate has no word card: she only hears its name, and it is never tested */
const FP=id=>id==='pomegranate'?AP+'thing-pomegranate.png':S.card(id),FW=id=>S.word(id)||{id,t:id};
const D64='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijkl',ROWS={};
const rows=id=>ROWS[id]||(ROWS[id]=[...Array(48).keys()].map(y=>{const a=D64.indexOf(EDGE[id][y*2]),b=D64.indexOf(EDGE[id][y*2+1]);return a<0?null:[a,b];}));
/* the describing words she is tested on, and the thing each one is about */
const ABOUT={big:'size',small:'size',ripe:'ripe',fresh:'old',old:'old',heavy:'heavy'};

/* ---------- what is said ---------- */
/* the customers: their picture, their voice, and how they say thank you. Auntie Feng buys for the Lady; the camel driver is in a hurry */
const WHO=[{fig:'feng',v:'feng',ty:'Perfect for my lady. Thank you!'},{fig:'camel',v:'qiao',ty:"That's the one. Thanks!"},{fig:'singer',v:'sis2',ty:'Lovely! Thank you.'},{fig:'merchant',v:'gatelau',ty:'Good one. Thank you.'},{fig:'kiteyu',v:'kiteyu',ty:'Oh, perfect. Thank you, dear!'}];
const an=t=>(/^[aeiou]/.test(t)?'an ':'a ')+t,ASK=t=>'Can I have '+an(t)+', please?';
const FIRST={big:'A big one, please.',small:'A small one, please.',ripe:'A ripe one, please.',fresh:'A fresh one, please.',heavy:'A nice heavy one, please.',light:'Not a heavy one, please.'};
const TAIL={ripe:'And very ripe, please.',hard:"But not ripe yet. It's for tomorrow.",fresh:'And not old, please.',heavy:'And heavy, please.',light:'And not too heavy.'};
const SORRY={big:'Sorry, a big one, please.',small:'Sorry, a small one, please.'};
const WRONG={fruit:"Oh, that's the wrong fruit.",big:'Hmm, this one is too small.',small:'Hmm, this one is too big.',ripe:'Hmm, this one is hard. I want a ripe one.',hard:'Oh, this one is ripe already.',fresh:"Oh no, it has brown spots. It's old.",heavy:"Hmm, this one isn't heavy.",light:"Oh, it's too heavy for me."};
const BYE='Sorry, I have to go.';
const FEEL={soft:["It's soft.","It's ripe!"],hard:["It's hard.","It isn't ripe."],clean:['No spots.',"It's fresh!"],spots:['Brown spots.',"It's old."],heavy:["Oh! It's heavy."],light:["It isn't heavy."]};

/* her open palm: card-hand.png dot for dot (a picture opened by double click can't be read back), made bigger with round corners and
   one even dark line, like the hand in Kiki's Nails: as a plain enlargement its fingers had ragged black edges (look check, 22 Dec) */
const PALM='........................####|.......................#lllp#|.......................#hhlp#|...............###.....#mmlp#....####|..............#nnnn....#mmhp#....nnnn|..............#llln#...#mmmp#...#qmll#|..............#hhln#...#qqqn#...#qmll#|..............#mhln#...#pppn#...#qmll#|..............#mmmn#...#mmmn#...#qmmq#|..............#mmmn#...#mmmp#...#qmmq#|..............#qqqn#...#mmmp#...#qmmq#|..............#qqqn#...#mmmp#..##qmmq#....##|..............#pqmqp#..#mmmp#.#npmmmq#...#pl#|..............#pqmqq#..#mmmp#.#npmmqq#...#pl#|..............#pqmmm#..#mmlp#.#npmmpp#...#pl#|..............##nmmh#..#mmlp#.#nqmm###..nnqh#|...............##mhl####mmlp#.#pmmm##..#nlhm#|................#mhhpn##mmlp#.#pmmm#...#nhmq#|................#mhhqp##mmlp###pmmm#...#nmqp#|................#mmmmqnnmmmqnnnqmmm#..#pqmn#|................#mmmmmppmmmqpppqmmm####mmm##|................#pmlllmmlllhmmmmmpp##ppmqp#|....#####.......#pmlllmmlllhmmmmmpp##ppmqp#|...#mhlll##.....#pqmhlhhmmlhmhlllmmppmmmn#|...#qmhhln#.....#pqqmhhhmmhhmhhhhmmqqmmqn#|...#pqmhlhh#....#pppppmmmmmmmmmmmmmllmqp##|...#nnqmhhm##...#qqqqqqqqqqqqqqmmmmlhmqn##|....##pqmmmpp#.##mmmmmpppppppppqmmmlhmp#|.....##nqmmqq###nmmmmmqqqqqqqqqqqqqhhmp#|......##pqmmmpppqmmmmmmmmmmmmmmqpppmmmp#|.......##pmmmqqqmhhhmmqpmmmmmmmmqqqmmpn#|........#pmmmmmmhlllhmppmmmmmmmmmmmmmpn#|........#npmmmmhlllllhmmpqmmmmmmmmmmmpn#|........#npmmmmlllllllmmppmmmmmmmmmmmpn#|.........##npmmlllllllllhmpqmmmhlllmmpn#|..........#nnmmhhhllllllhmpqmmmhlllmmpn#|...........##ppmmmhlllllhmpqmhlllllmmpn#|............#nnqmmhhhlllmmqqmhlllhhqqnn#|.............##ppmmmhlllmmmmmhlllmmpp##|..............##nqmmhhhhmmmmmmhhhqqpn#|...............##pqmmmmmmmmmmmmmmpppp#|................##nqqqqqqqqqqqqqqpp##|.................#npppppppppppppppp#|..................#################||'.split('|');
const SKIN={m:'#ecb688',h:'#f7cd9d',l:'#f0cdaa',q:'#dca079',p:'#c68366',n:'#92624e'},PALMS={};
function twice(g){const h=g.length,w=Math.max(...g.map(r=>r.length)),G=(y,x)=>y<0||x<0?'.':((g[Math.min(y,h-1)]||'')[x]||'.'),o=[];
 for(let y=0;y<h;y++){let a='',b='';for(let x=0;x<w;x++){const p=G(y,x),u=G(y-1,x),r=G(y,x+1),l=G(y,x-1),d=G(y+1,x);
   a+=(l===u&&l!==d&&u!==r?u:p)+(u===r&&u!==l&&r!==d?r:p);b+=(d===l&&d!==r&&l!==u?l:p)+(r===d&&r!==u&&d!==l?r:p);}o.push(a,b);}return o;}
/* f times the card's size (4 or 8), o dots of dark line */
function palm(f,o){if(PALMS[f])return PALMS[f];let g=PALM;for(let k=1;k<f;k*=2)g=twice(g);const cv=canvas(48*f,48*f),c=cv.getContext('2d'),up=f;
 for(const line of [true,false])g.forEach((r,y)=>{for(let x=0;x<r.length;x++){const s=SKIN[r[x]];if(!s)continue;c.fillStyle=line?INK:s;if(line){c.fillRect(x-o,y+up-o+1,o*2+1,o*2-1);c.fillRect(x-o+1,y+up-o,o*2-1,o*2+1);}else c.fillRect(x,y+up,1,1);}});
 return PALMS[f]=cv;}

const canvas=(w,h)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;return cv;},lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ---------- a fruit, rolled round by the angle a (0 the front, PI the back), 48 x 48 ---------- */
function paintFruit(cv,id,a,spots){
 const im=pic(FP(id));if(!im)return false;const c=cv.getContext('2d'),rs=rows(id),co=Math.cos(a),t=(1-co)/2,back=co<0;c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.clearRect(0,0,48,48);c.imageSmoothingEnabled=false;
 if(back){c.translate(48,0);c.scale(-1,1);}
 const at=[];rs.forEach((r,y)=>{if(!r)return;const l=Math.round(lerp(r[0],47-r[1],t)),w=Math.round(lerp(r[1],47-r[0],t))-l+1;at[y]=[l,w];c.drawImage(im,r[0],y,r[1]-r[0]+1,1,back?48-l-w:l,y,w,1);});
 c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-atop';
 /* something on the skin: where it is now */
 const put=(ang,v,f)=>{const y=Math.round(v),r=at[y];if(!r)return;const k=Math.cos(ang-a);if(k<0.12)return;f(r[0]+r[1]/2+Math.sin(ang-a)*r[1]*0.44,y,k);};
 const dot=(x,y,r,k,col)=>{c.fillStyle=col;for(let j=-Math.floor(r);j<=r;j++){const w=Math.max(1,Math.round(Math.sqrt(r*r-j*j)*2*k));c.fillRect(Math.round(x-w/2),y+j,w,1);}};
 spots.forEach(s=>put(s[0],s[1],(x,y,k)=>{dot(x,y,s[2]+1.6,k,'rgba(120,66,24,.42)');dot(x,y,s[2],k,'#6f421c');dot(x+k*0.6,y+1,s[2]-1.4,k,'#4a2811');if(s[2]>3){c.fillStyle='#8f5c2c';c.fillRect(Math.round(x-s[2]*0.45*k),y-2,Math.max(1,Math.round(2*k)),1);}}));
 /* Old Zhou's little red stamp: it shows that the fruit rolls */
 put(0.62,27,(x,y,k)=>{const b=(r,col)=>{c.fillStyle=col;c.fillRect(Math.round(x-r*k),y-r,Math.max(1,Math.round(2*r*k)),2*r);};b(4,'#fdf0d2');b(3,'#a5281f');b(1,'#fdf0d2');});
 c.globalCompositeOperation='source-over';return true;}
/* draws it: x the middle, y the lowest edge, z times its size; q how far the finger is pushed in (at fx, 0 to 48), st stretched */
function putFruit(c,cv,x,y,z,q,fx,st){const w=48*z,h=48*z*(1+(st||0));c.imageSmoothingEnabled=z<1.5&&Math.abs(z*2-Math.round(z*2))>0.01;c.imageSmoothingQuality='high';/* a big fruit stays crisp while it moves and grows */
 if(Math.abs(q||0)<0.012){c.drawImage(cv,Math.round(x-w/2),Math.round(y-h),w,h);c.imageSmoothingEnabled=false;return;}
 const sx=z*(1+0.1*q);c.imageSmoothingEnabled=false;for(let i=0;i<48;i++){const e=Math.exp(-Math.pow((i+0.5-fx)/8,2)),hh=h*(1-q*(0.07+0.24*e)),x0=Math.round(x+(i-24)*sx),x1=Math.round(x+(i-23)*sx);c.drawImage(cv,i,0,1,48,x0,y-hh,x1-x0,hh);}}

MiniGames.titles.melon='Pick the Best One';
MiniGames.register('melon',function(){
 const g={view:{minH:288},voice:'zhou',rulebook:true,controls:'tap',clock:[0,34,38,40],cfg:{warm:2,rush:6},minWords:5,maxWords:12,title:'PICK THE BEST ONE',capX:376,
  card:{face:AP+'face-zhou.png',host:'Old Zhou',goal:'Feel the fruit. Find the right one.'}};
 g.makeWords=function(list,ctx,opts){const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.cfg={warm:2,rush:[0,6,5,5][lv]};
  const q=S.take(list,ctx,{only:w=>!!ABOUT[w.id]&&(lv>1||w.id!=='old'),n:6,month:4}),f=S.take(list,ctx,{only:w=>!!EDGE[w.id],n:[0,4,5,6][lv],month:4});
  /* the words she is asked about come out of both lists in turn */
  const o=[];for(let i=0;i<Math.max(q.length,f.length);i++){if(q[i])o.push(q[i]);if(f[i])o.push(f[i]);}
  o.forEach(w=>{if(w.pic===true)w.draw=(c,x,y,s)=>S.cover(c,S.card(w.id),x,y,12*s,12*s);});return o;};
 g.init=function(rt){this.rt=rt;this.fin=new S.Finger(this);S.preload([STREET,WOOD,BOARD,ZHOU,SCALE,GRAPE,BASKET].concat(FRUIT.map(FP),WHO.map(w=>AP+'fig-'+w.fig+'.png')));
  this.items=[];this.cu=null;this.ex=null;this.hold=null;this.line=shuffle(WHO);this.ph='';this.wait=0.2;this.act=0;this.idle=0;this.told={};this.gb=null;this.hy=0;this.hv=0;this.hin=0;this.bagT=0;this.puff=[];this.bagIn=0;this.axes=[];this.onView(rt.vw);};

 /* ---------- the places ---------- */
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),big=fl>=420,mid=fl>=330;this.big=big;this.k=big?4:3;this.ks=big?2.5:2;this.ck=big?1.35:mid?1.15:1;
  this.edge=fl-(big?150:mid?118:98);this.crate={x:8,y:this.edge+4,w:220,h:fl-this.edge-10};this.hx=big?334:332;this.hz=big?5:4;this.handY=fl+8-45*this.hz;this.rest=this.handY+(big?41:40)*this.hz;
  this.bagX=566;this.bagY=fl-8;this.bz=big?2.5:2;this.chipX=big?455:438;const h=big?46:42;this.chipH=h;
  this.chips=[0,1,2].map(i=>({x:this.chipX,y:fl-8-(3-i)*(h+3),w:h,h}));this.figH=Math.min((this.edge-44)/0.6,big?350:290);this.figY=Math.round(this.edge-this.figH*0.6);this.places();};
 g.places=function(){const n=this.items.length,q=this.crate,rh=(q.h-14)/2,gap=(q.w/2-11-24*this.ck)/((n-1)/2);/* in two rows, one beside the other */this.items.forEach((it,i)=>{const r=i%2;it.hx=Math.round(q.x+q.w/2+(i-(n-1)/2)*gap);it.hy=Math.round(q.y+4+(r+1)*rh+(n>4?0:r?-3:5));if(it.st==='crate'){it.x=it.hx;it.y=it.hy;it.z=this.cz(it);}});};
 g.cz=function(it){return this.ck*(it.size==='big'?1:0.64);};
 g.kz=function(it){return it.size==='big'?this.k:this.ks;};

 /* ---------- a customer and the crate ---------- */
 g.live=function(){const t=this.rt.turn;return this.ph==='ask'&&!!t&&!t.done&&!this.rt.noMore&&!this.rt.failed;};
 g.fits=function(it){const w=this.want;return it.id===this.fruit.id&&this.faults(it,w).length===0;};
 /* what is wrong with it: the keys of WRONG */
 g.faults=function(it,w){const o=[];if(w.size&&it.size!==w.size)o.push(w.size);if(w.ripe!=null&&it.ripe!==w.ripe)o.push(w.ripe?'ripe':'hard');if(w.old!=null&&it.old!==w.old)o.push('fresh');if(w.heavy!=null&&it.heavy!==w.heavy)o.push(w.heavy?'heavy':'light');return o;};
 g.next=function(t){const rt=this.rt,lv=this.level,easy=t.phase==='warm',id=t.word.id,ab=ABOUT[id],known=rt.words.filter(w=>EDGE[w.id]);
  /* the fruit: the turn's word, or one that was not asked for just now */
  let fr=EDGE[id]?t.word:null;const say=[];
  let n=t.demo?2:lv===1?1:lv===2?(easy?1:2):easy?2:Math.random()<0.45?3:2;if(id==='old')n=Math.max(2,n);
  let axes=ab?[ab]:[];if(t.demo){axes=['ripe','old'];fr=known.find(w=>SOFT[w.id])||S.word('peach');}
  /* a different thing to look for each time */
  if(!this.axes.length||this.axes.length<3)this.axes=this.axes.concat(shuffle(['ripe','old','heavy','size']));
  for(let i=0;i<this.axes.length&&axes.length<n;i++){const a=this.axes[i];if(axes.indexOf(a)>=0||(a==='ripe'&&fr&&!SOFT[fr.id])||(a==='size'&&id==='fresh'))continue;axes.push(a);this.axes.splice(i--,1);}
  if(!fr){const c=shuffle(known.concat(FRUIT.map(FW).filter(w=>(w.pic||w.id==='pomegranate'&&lv<3)&&!known.some(k=>k.id===w.id)))).filter(w=>(axes.indexOf('ripe')<0||SOFT[w.id])&&w.id!==this.lastF);fr=(lv<3&&!t.demo&&this.pom!==0&&(this.pom=(this.pom==null?2:this.pom)-1)===0&&c.find(w=>w.id==='pomegranate'))||c.find(w=>known.indexOf(w)>=0)||c[0];}
  this.lastF=fr.id;this.fruit=fr;
  /* how it is asked: the size first, or the word of this turn; the rest after it */
  const w=this.want={},soft=lv===3&&!easy;let first=axes.indexOf('size')>=0?'size':id==='old'?axes.find(a=>a!=='old'):ab&&ab!=='size'?ab:axes[0];
  this.keys={};axes.sort((a,b)=>(b===first)-(a===first)).forEach(a=>{let k;if(a==='size'){k=id==='big'||id==='small'?id:pick(['big','small']);w.size=k;}else if(a==='ripe'){k=soft&&a!==first&&Math.random()<0.4?'hard':'ripe';w.ripe=k==='ripe';}else if(a==='old'){k='fresh';w.old=false;}else{k=lv>1&&!easy&&Math.random()<0.5?'light':'heavy';w.heavy=k==='heavy';}
   const isF=a===first;this.keys[k]=k==='fresh'?(isF?'fresh':'old'):k==='light'?'heavy':k==='hard'?'ripe':k;say.push(isF?FIRST[k]:TAIL[k]);});
  this.very=say.indexOf(TAIL.ripe)>=0;
  if(w.size&&soft&&(this.sorry=!this.sorry)){const was=w.size;w.size=was==='big'?'small':'big';delete this.keys[was];this.keys[w.size]=w.size;say.push(SORRY[w.size]);}
  this.need=axes;this.said=[ASK(fr.t)].concat(say);
  this.make(t);S.moreTime(t,0.75+0.25*axes.length);
  const who=this.line[0];this.line=this.line.slice(1).concat(who);this.cu={who,in:0,out:-1,hop:0,shake:0};this.ex=null;this.hold=null;this.reply=null;this.fault=null;this.glow=0;this.tries=0;this.lie=null;this.idle=0;this.ph='in';this.gb=null;this.act=0;};
 g.make=function(t){const lv=this.level,w=this.want,id=this.fruit.id,N=t.demo?4:lv===1?4:6,same=t.demo?2:lv===1?(w.size?2:3):lv===2?4:w.size?5:4,axes=Object.keys(w);
  const one=(kind,o)=>Object.assign({id:kind,size:pick(['big','small']),ripe:true,old:false,heavy:Math.random()<0.5},w,o||{}),other=a=>a==='size'?{size:w.size==='big'?'small':'big'}:{[a]:!w[a]};
  const all=[one(id)];for(let i=0;all.length<same;i++){const a=axes[i%axes.length],o=other(a);if(i>=axes.length&&axes.length>1)Object.assign(o,other(axes[(i+1)%axes.length]));if(t.demo)Object.assign(o,{ripe:false,old:false,size:'big'});all.push(one(id,o));}
  if(t.demo)all[0].size='big';
  /* fruit of another kind that is right in every other way */
  const near=shuffle(NEAR[id]);for(let i=0;all.length<N;i++)all.push(one(near[i%near.length],{}));
  this.items=shuffle(all).map((it,i)=>{it.n=i;it.st='crate';it.a=0;it.av=0;it.at=0;it.q=0;it.qv=0;it.fx=24;it.see={};it.tried=0;it.vx=it.vy=0;it.st2=0;it.shake=0;it.pop=-i*0.07;it.cv=canvas(48,48);it.key='';
   /* where the brown spots are: on the back; now and then one can be seen from the front */
   it.spots=it.old?[[Math.PI+0.25,30+Math.random()*5,4.6],[Math.PI-0.62,22+Math.random()*4,3],[Math.PI+0.85,21,2.4],[Math.PI-0.35,39,2.6]].concat(Math.random()<0.25?[[-0.7,34,2.6]]:[]):[];return it;});this.places();};
 g.entry=function(id){let w=this.rt.words.find(x=>x.id===id);if(!w){w=S.word(id);if(w)w=Object.assign({},w,{draw:w.pic===true?(c,x,y,s)=>S.cover(c,S.card(id),x,y,12*s,12*s):S.hearIcon});}return w;};
 g.speak=function(v,ls){return S.speak(this.rt,ls.map(s=>[v,s]),this.rt.dir.slow);};
 g.onHear=function(){if(this.live())this.speak(this.cu.who.v,this.said);};
 g.onHint=function(){if(!this.live())return;this.rt.hint();this.speak(this.cu.who.v,this.said);this.glow=3;};
 /* Old Zhou says what she feels, the first time, in the easy part */
 g.felt=function(it,what,axis){const first=!it.see[axis];it.see[axis]=what;if(!first)return;it.seeT=0;const rt=this.rt,t=rt.turn,easy=t.demo||t.phase==='warm'||this.level===1;if(!easy||this.need.indexOf(axis)<0||(this.told[what]&&!t.demo))return;this.told[what]=1;this.gb={ls:FEEL[what],t:2.4};if(!(rt.talkT>0))this.speak('zhou',[FEEL[what].join(' ')]);};

 /* ---------- her hand ---------- */
 g.up=function(){return this.rt.isAuto()?0:S.holdY();};
 g.box=function(it){const w=48*it.z;return {x:it.x-w/2,y:it.y-w,w,h:w};};
 g.overBag=function(x,y){return x>this.bagX-62&&y>this.edge-110;};
 g.can=function(axis){return axis!=='ripe'||!!(this.ex&&SOFT[this.ex.id]);};
 g.shown=function(){const t=this.rt.turn;if(!this.ex||!t)return [];const all=['ripe','old','heavy'].filter(a=>this.can(a));return t.demo||t.phase==='warm'?all.filter(a=>this.need.indexOf(a)>=0):all;};
 g.onDown=function(x,y){if(!this.live()||y<40)return false;this.idle=0;const e=this.ex;
  if(e&&(e.st==='ex'||e.st==='to')){const sh=this.shown();for(let i=0;i<sh.length;i++)if(P.inBox(this.chips[3-sh.length+i],x,y,2)){this.move(sh[i]);return false;}
   const b=this.box(e);if(e.st==='ex'&&x>b.x-6&&x<b.x+b.w+6&&y>b.y-6&&y<b.y+b.h+6){this.hold={it:e,m:'',sx:x,sy:y,x,y,px:x,t:0,gx:e.x-x,gy:e.y-24*e.z-y+this.up()};return true;}}
  let hit=null,bd=1e9;this.items.forEach(it=>{if(it.st!=='crate')return;const d=Math.hypot(x-it.x,y-(it.y-24*it.z));if(d<Math.min(40,34*this.ck)&&d<bd){bd=d;hit=it;}});
  if(hit){this.hold={it:hit,m:'take',sx:x,sy:y,x,y,px:x,t:0,gx:0,gy:0,far:0};Sound.pop();return true;}
  if(this.overBag(x,y)&&e&&e.st==='ex'){this.give(e);return false;}return false;};
 g.onMove=function(x,y){const h=this.hold;if(!h)return;const it=h.it,dx=x-h.x;h.x=x;h.y=y;const d=Math.hypot(x-h.sx,y-h.sy);
  if(h.m==='take'){h.far=Math.max(h.far,d);if(h.far>12){h.m='carry';h.gx=h.gy=0;h.take=true;this.leave(it);}return;}
  if(!h.m&&d>9){h.m=Math.abs(x-h.sx)>Math.abs(y-h.sy)*1.1?'turn':'carry';if(h.m==='carry')this.leave(it);h.turn=0;h.a0=it.a;it.goA=null;}
  if(h.m==='squeeze'&&d>30){h.m='carry';this.leave(it);}
  if(h.m==='turn'){const w=48*it.z;it.a-=dx/(w*0.32);it.av=-dx;h.turn+=Math.abs(dx);if(h.turn>16){h.turn=0;Sound.tone(420,0.03,'triangle',0.025);}if(x<it.x-w/2-34||x>it.x+w/2+34||y<it.y-w-40){h.m='carry';this.leave(it);}}};
 /* it goes along with the finger */
 g.leave=function(it){if(this.ex&&this.ex!==it)this.home(this.ex);if(it.st==='crate'||!this.ex){this.ex=it;}it.st='held';it.vx=it.vy=0;it.lift=0;it.far=0;this.hold.y0=it.y;this.hold.weigh=0;if(it.heavy)Sound.tone(150,0.16,'triangle',0.06,110);else Sound.tone(520,0.07,'triangle',0.04,760);};
 g.onUp=function(x,y,cancel){const h=this.hold;this.hold=null;if(!h)return;const it=h.it;
  if(cancel||!this.live()){if(it.st==='held')it.st='fall';return;}
  if(h.m==='take'){this.take(it);return;}
  if(!h.m){this.press(it,0.25,x);return;}
  if(h.m==='turn'){/* a short swipe is enough: it rolls on to the other side */const d=it.a-h.a0,from=Math.round(h.a0/Math.PI);it.goA=(Math.abs(d)>0.45&&Math.abs(d)<Math.PI?from+Math.sign(d):Math.round(it.a/Math.PI))*Math.PI;return;}
  if(h.m!=='carry')return;
  if(this.overBag(it.x,it.y-24*it.z)||this.overBag(x,y-this.up())){this.give(it);return;}
  if(x<this.crate.x+this.crate.w&&y>this.edge-24&&!h.take){this.home(it);Sound.place();return;}
  if(h.take){it.st='to';return;}it.st='fall';};
 /* out of the crate, up into her palm */
 g.take=function(it){if(this.ex&&this.ex!==it)this.home(this.ex);this.ex=it;it.st='to';it.goA=null;Sound.pick();};
 g.home=function(it){it.st='home';it.goA=null;if(this.ex===it)this.ex=null;};
 /* a move from the small pictures or the keys */
 g.move=function(a){const e=this.ex;if(!e||e.st!=='ex')return;if(a==='ripe')this.press(e,0.7);else if(a==='old'){e.goA=(Math.round(e.a/Math.PI)+1)*Math.PI;Sound.tone(420,0.05,'triangle',0.03);}else{e.st='toss';e.tossT=0;if(e.heavy)Sound.tone(150,0.16,'triangle',0.06,110);}};
 g.press=function(it,t,x){it.pressT=t;if(x!=null)it.fx=this.fxOf(it,x);};
 g.fxOf=(it,x)=>clamp(24+(x-it.x)/it.z,12,36);

 g.targets=function(){if(!this.live()||this.rt.isAuto())return [];const o=[],e=this.ex;this.items.forEach(it=>{if(it.st==='crate')o.push({id:'f'+it.n,x:it.hx-23,y:it.hy-44,w:46,h:44});});
  if(e&&e.st==='ex'){const sh=this.shown();sh.forEach((a,i)=>{const b=this.chips[3-sh.length+i];o.push({id:a,x:b.x,y:b.y,w:b.w,h:b.h});});o.push({id:'bag',x:this.bagX-40,y:this.bagY-84,w:80,h:84});}return o;};
 g.pick=function(id){if(!this.live())return;this.idle=0;if(id==='bag'){if(this.ex&&this.ex.st==='ex')this.give(this.ex);return;}if(id[0]==='f'&&/\d/.test(id[1])){const it=this.items[+id.slice(1)];if(it&&it.st==='crate')this.take(it);return;}this.move(id);};

 /* ---------- into the bag ---------- */
 g.give=function(it){const rt=this.rt,t=rt.turn;if(!this.live())return;it.st='bag';it.bt=0;it.goA=null;this.hold=null;if(this.ex===it)this.ex=null;const cu=this.cu,v=cu.who.v,by=this.bagY-60;Sound.place();
  if(this.fits(it)){if(!t.demo&&!t.missed){Object.values(this.keys).concat(this.fruit.id,this.very?['very']:[]).forEach(id=>{if(id!==t.word.id&&S.word(id))rt.test(id,true);});rt.test(t.word.id,true);}
   rt.fxRight(this.bagX,by);if(t.special)rt.fxHearts(this.bagX,by-10);rt.endTurn();this.ph='bye';this.byeT=1.7/Math.max(0.8,rt.speed());cu.hop=0.3;this.bagIn=1;this.reply=[cu.who.ty];this.speak(v,this.reply);return;}
  /* the wrong one: the customer says what is wrong with it, and that is the word that is marked */
  const bad=it.id!==this.fruit.id?'fruit':this.faults(it,this.want)[0],k=bad==='fruit'?this.fruit.id:this.keys[bad]||this.fruit.id,id=S.word(k)?k:t.word.id;rt.fxWrong(this.bagX,by);cu.shake=0.5;this.tries++;it.tried=1;
  if(!t.demo){rt.test(id,false);if(!t.missed){const w=this.entry(id);if(w&&w.id!==t.word.id){t.word=w;if(!rt.dir.met.some(m=>m.id===w.id))rt.dir.met.push(w);}rt.markMiss(t);}}
  it.see.ripe=it.see.ripe||(bad==='ripe'?'hard':bad==='hard'?'soft':null);it.badT=2.6;
  this.fault={it,k:bad,t:3};this.reply=bad==='fruit'?[WRONG.fruit,this.said[0]]:[WRONG[bad]];this.replyT=3;this.speak(v,this.reply);};
 g.onTimeUp=function(turn){const r=this.items.find(it=>this.fits(it));if(this.hold){if(this.hold.it.st==='held')this.hold.it.st='fall';this.hold=null;}this.fin.p=null;this.fin.down=false;
  if(this.ex&&this.ex!==r)this.home(this.ex);if(r&&r.st==='crate')this.take(r);this.glow=3;this.reply=[BYE];if(this.cu)this.speak(this.cu.who.v,this.reply);this.rt.endTurn(turn);this.ph='bye';this.byeT=2.4;this.bagIn=0;};

 /* ---------- time ---------- */
 g.update=function(dt){const rt=this.rt,cu=this.cu,sp=Math.max(0.8,rt.speed());if(this.glow>0)this.glow-=dt;if(this.gb){this.gb.t-=dt;if(this.gb.t<=0)this.gb=null;}if(this.fault){this.fault.t-=dt;if(this.fault.t<=0)this.fault=null;}if(this.replyT>0&&(this.replyT-=dt)<=0&&this.ph==='ask')this.reply=null;
  this.puff.forEach(p=>p.t+=dt);this.puff=this.puff.filter(p=>p.t<0.45);
  if(cu){if(cu.hop>0)cu.hop-=dt;if(cu.shake>0)cu.shake-=dt;if(cu.in<1){cu.in=Math.min(1,cu.in+dt*2*sp);if(cu.in>=1&&this.ph==='in'){this.ph='ask';this.speak(cu.who.v,this.said);}}
   if(this.ph==='bye'){this.byeT-=dt;if(this.byeT<=0){this.ph='go';cu.out=0;this.items.forEach(it=>{if(it.st!=='crate'&&it.st!=='bag')this.home(it);});}}
   if(this.ph==='go'){cu.out+=dt*2.2*sp;if(cu.out>=1){this.cu=null;this.bagIn=0;this.items=[];this.wait=0.05;}}}
  if(!this.cu&&!rt.noMore&&!rt.failed){this.wait-=dt;if(this.wait<=0){const t=rt.nextTurn();if(t)this.next(t);}}
  /* the palm: a spring that a heavy fruit pushes down */
  const e=this.ex,load=e&&(e.st==='ex'||e.st==='toss')&&e.see.heavy==='heavy'?9:0;for(let k=dt;k>0;k-=0.016){const d=Math.min(k,0.016);this.hv+=(-(this.hy-load)*170-this.hv*10)*d;this.hy+=this.hv*d;}if(this.hy<-5){this.hy=-5;this.hv=0;}
  this.hin+=((e?1:0)-this.hin)*Math.min(1,dt*(e?11:7));
  for(const it of this.items)this.step(it,dt,sp);
  this.auto(dt);this.fin.step(dt);
  if(this.live()&&!rt.isAuto()&&!this.hold)this.idle+=dt;};
 g.landed=function(it){it.st='ex';it.x=this.hx;if(it.heavy){this.hv+=560;Sound.tone(95,0.28,'sine',0.24,48);Sound.tone(60,0.2,'triangle',0.12,40,0.02);for(let i=0;i<4;i++)this.puff.push({x:this.hx+(i-1.5)*34,y:this.rest+4,d:i<2?-1:1,t:0});}else{this.hv+=70;Sound.tone(700,0.05,'triangle',0.05,520);}
  if(it.lift>20)this.felt(it,it.heavy?'heavy':'light','heavy');it.lift=0;};
 g.step=function(it,dt,sp){const h=this.hold&&this.hold.it===it?this.hold:null,k=this.kz(it);if(it.pop<1)it.pop=Math.min(1,it.pop+dt*4*sp);if(it.badT>0)it.badT-=dt;it.seeT=(it.seeT||0)+dt;
  const go=(x,y,z,v)=>{const f=1-Math.exp(-dt*v);it.x+=(x-it.x)*f;it.y+=(y-it.y)*f;it.z+=(z-it.z)*f;return Math.hypot(x-it.x,y-it.y)<2&&Math.abs(z-it.z)<0.06;};
  /* rolling on to the nearest side */
  if(it.goA!=null&&!(h&&h.m==='turn')){const d=it.goA-it.a;it.a+=d*(1-Math.exp(-dt*7));if(Math.abs(d)<0.03){it.a=it.goA;it.goA=null;}}
  if((it.st==='ex'||it.st==='held')&&Math.cos(it.a)<-0.75)this.felt(it,it.old?'spots':'clean','old');
  if(it.st==='to'){it.vx=it.vy=0;if(go(this.hx,this.rest,k,13)){it.st='ex';it.x=this.hx;it.y=this.rest;it.z=k;it.lift=0;}}
  else if(it.st==='home'){if(go(it.hx,it.hy,this.cz(it),12)){it.st='crate';it.x=it.hx;it.y=it.hy;it.z=this.cz(it);}}
  else if(it.st==='ex'){it.x=this.hx;it.y=this.rest+this.hy;it.z=k;}
  else if(it.st==='held'&&h){ /* a heavy one comes slowly and hangs low, a light one floats over the finger */
   h.t+=dt;h.gx*=Math.exp(-dt*3);h.gy*=Math.exp(-dt*(it.heavy?1.5:5));const dB=Math.hypot(h.x-this.bagX,(h.y-this.up()-(this.bagY-60))*0.7),nearBag=clamp((170-dB)/110,0,1),inC=h.take&&h.x<this.crate.x+this.crate.w-10&&h.y>this.edge;
   const z=inC?this.cz(it)*1.25:lerp(k,k*0.46,nearBag);it.z+=(z-it.z)*(1-Math.exp(-dt*9));const half=24*it.z;
   /* over the bag it is drawn to the bag's mouth, so she sees where it goes */const m=nearBag*nearBag*(3-2*nearBag),tx=lerp(h.x+h.gx,this.bagX,m*0.8),ty=Math.min(this.fl-8,lerp(h.y+half-this.up()+h.gy+(it.heavy?26:-20+Math.sin(this.rt.t*5)*4),this.bagY-22*this.bz+(it.heavy?8:-4),m)),K=it.heavy?34:260,C=it.heavy?7.5:20;
   for(let q=dt;q>0;q-=0.012){const d=Math.min(q,0.012);it.vx+=((tx-it.x)*K-it.vx*C)*d;it.vy+=((ty-it.y)*K-it.vy*C)*d;it.x+=it.vx*d;it.y+=it.vy*d;}
   it.st2=it.heavy?clamp((it.y-ty)/500+0.05,0,0.14):0;it.far=(it.far||0)+dt;it.lift=Math.max(it.lift||0,this.rest-it.y,it.far>0.5?21:0);if(it.far>0.45&&it.lift>20&&!it.see.heavy)this.felt(it,it.heavy?'heavy':'light','heavy');}
  else if(it.st==='held')it.st='fall';
  else if(it.st==='fall'||it.st==='toss'){it.x+=(this.hx-it.x)*(1-Math.exp(-dt*14));it.z+=(k-it.z)*(1-Math.exp(-dt*12));it.st2=0;
   if(it.st==='toss'&&it.tossT<0.42){it.tossT+=dt;const u=it.heavy?20:64;it.y=this.rest-u*Math.sin(Math.min(1,it.tossT/0.42)*1.57);it.lift=30;it.vy=0;if(it.heavy)it.x=this.hx+Math.sin(it.tossT*70)*1.6;}
   else{it.vy+=(it.heavy?2600:620)*dt;it.y+=it.vy*dt;if(it.y>=this.rest+this.hy){it.y=this.rest+this.hy;if(!it.heavy&&it.vy>130){it.vy*=-0.45;if(it.lift>20)this.felt(it,'light','heavy');Sound.tone(760,0.04,'triangle',0.04,560);}else this.landed(it);}}}
  else if(it.st==='bag'){it.bt+=dt;const T=0.3;if(it.bt<T){go(this.bagX,this.bagY-34,this.kz(it)*0.44,16);}else{it.y+=260*dt;if(this.ph==='ask'&&it.bt>0.75){it.st='home';it.y=this.bagY-70;Sound.boing();}}}
  /* pressing: a ripe one gives, a hard one knocks */
  let on=false;if(it.pressT>0){it.pressT-=dt;on=true;}if(h&&(h.m===''||h.m==='squeeze')&&it.st==='ex'){h.t+=dt;if(!h.m&&h.t>0.16)h.m='squeeze';if(h.m==='squeeze'){on=true;it.fx=this.fxOf(it,h.x);}}
  if(on&&!it.on){it.knock=0;}it.on=on;
  if(on){it.onT=(it.onT||0)+dt;if(!SOFT[it.id]){it.qv=0;it.q+=(0.12-it.q)*Math.min(1,dt*10);}
   else if(it.ripe){if(it.q<0.1&&!it.sq){it.sq=1;Sound.tone(300,0.22,'sine',0.13,120);Sound.tone(190,0.26,'triangle',0.05,90,0.05);}it.q+=(1-it.q)*Math.min(1,dt*9);it.qv=0;if(it.onT>0.18)this.felt(it,'soft','ripe');}
   else{it.knock-=dt;if(it.knock<=0){it.knock=0.34;it.hit=0.3;this.hv+=110;Sound.tone(1150,0.035,'square',0.07,700);Sound.tone(330,0.07,'triangle',0.12,210);}if(it.onT>0.14)this.felt(it,'hard','ripe');}}
  else{it.onT=0;it.sq=0;for(let q=dt;q>0;q-=0.012){const d=Math.min(q,0.012);it.qv+=(-it.q*420-it.qv*9)*d;it.q+=it.qv*d;}if(Math.abs(it.q)<0.01&&Math.abs(it.qv)<0.2)it.q=it.qv=0;}
  if(it.hit>0)it.hit-=dt;};

 /* the example and the checks: the same finger moves she makes */
 g.auto=function(dt){const rt=this.rt,f=this.fin,t=rt.turn;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.talkT>0||rt.lockT>0||this.hold)return;
  const e=this.ex;if(this.items.some(it=>it.st!=='crate'&&it.st!=='ex')||(e&&(e.goA!=null||e.pressT>0)))return;this.act+=dt;if(this.act<(t.demo?0.35:0.22))return;this.act=0;
  const mid=it=>{const r=rows(it.id)[26];return [it.x+(it.a>1.5?-1:1)*((r[0]+r[1])/2-24)*it.z,it.y-22*it.z];},bag=[this.bagX,this.bagY-40],tap=it=>{const p=mid(it);f.go([[p[0],p[1],0.08]],null,620);};
  if(!t.demo&&rt.auto&&this.lie==null)this.lie=Math.random()<(rt.err||0);
  if(this.lie){const bad=pick(this.items.filter(it=>it.st==='crate'&&!this.fits(it)&&(it.id===this.fruit.id||Math.random()<0.3)));if(!bad)return;const p=mid(bad);f.go([[p[0],p[1],0.05],[p[0]+30,p[1]-40,0],[bag[0],bag[1],0.35]],()=>{this.lie=null;});return;}
  if(e){const p=mid(e),todo=this.need.filter(a=>a!=='size'&&!e.see[a])[0],known=this.need.some(a=>a==='ripe'&&e.see.ripe&&(e.see.ripe==='soft')!==this.want.ripe||a==='old'&&e.see.old==='spots'||a==='heavy'&&e.see.heavy&&(e.see.heavy==='heavy')!==this.want.heavy);
   if(todo&&!known){if(todo==='ripe')f.go([[p[0],p[1]-3*e.z,t.demo?1:0.6]]);else if(todo==='old')f.go([[p[0]-34,p[1]+6,0.05],[p[0]+46,p[1]+6,0.2]],null,260);else f.go([[p[0],p[1],0.05],[p[0],p[1]-60,0.55]],null,300);return;}
   if(this.fits(e)){f.go([[p[0],p[1],0.05],[p[0]+14,p[1]-46,0.1],[bag[0],bag[1],e.heavy?0.75:0.35]],null,t.demo?330:480);return;}e.tried=1;}
  const c=this.items.filter(it=>it.st==='crate'&&!it.tried&&it.id===this.fruit.id&&(!this.want.size||it.size===this.want.size)).sort((a,b)=>t.demo?this.fits(a)-this.fits(b):0);const n=c[0]||this.items.find(it=>this.fits(it)&&it.st==='crate');if(n)tap(n);};

 /* ---------- the picture ---------- */
 g.countPic=(c,x,y)=>S.cover(c,FP('pomegranate'),x+1,y+2,18,18);
 g.back=function(){return (c)=>{const v=this.rt.vw,x0=-Math.ceil(v.l)-1,x1=640+Math.ceil(v.r)+1,ed=this.edge,kr=pic(WOOD),sh=pic(BOARD),fl=Math.ceil(v.H);c.imageSmoothingEnabled=false;
   /* the stall's own cloth roof over the top, grapes and a hand scale hanging from its pole, and the wooden counter in front of her */
   for(let x=Math.floor(x0/28)*28,i=0;x<x1;x+=28,i++){const red=(Math.round(x/28)%2+2)%2,a=red?'#b8362c':'#f3e3c2',d=red?'#8c2420':'#d8c094';R(c,x,0,28,30,a);R(c,x,0,3,30,red?'#cf5a48':'#fff6de');R(c,x+24,0,4,30,d);step(c,x,28,28,11,INK);step(c,x+1,24,26,13,a);R(c,x+3,33,22,3,d);}
   R(c,x0,40,x1-x0,0.01,INK);const hang=(im,x,y,z)=>{if(!im)return;R(c,x-0.5,34,1.5,y-32,'#5a3a20');S.cover(c,im,x-z/2,y,z,z);};hang(pic(GRAPE),206,46,34);hang(pic(GRAPE),236,40,30);hang(pic(SCALE),300,38,44);
   if(kr){for(let y=ed,j=0;y<fl;y+=23,j++)for(let x=x0-(j%3)*90,i=j;x<x1;x+=300,i++){c.save();if(i%2){c.translate(x+300,y);c.scale(-1,1);}else c.translate(x,y);c.drawImage(kr,150,321,300,23,0,0,300,23);c.restore();}
    for(let y=ed+23;y<fl;y+=23)R(c,x0,y-1,x1-x0,1,'#5a2a12');c.globalAlpha=0.16;R(c,x0,ed,x1-x0,fl-ed,'#2a0f04');c.globalAlpha=1;}
   else R(c,x0,ed,x1-x0,fl-ed,'#9a5a2c');
   R(c,x0,ed-3,x1-x0,3,INK);R(c,x0,ed-1,x1-x0,2,'#e8a860');
   /* the crate: the painted boards, straw inside */
   const q=this.crate;c.globalAlpha=0.35;R(c,q.x+4,q.y+6,q.w,q.h,'#1a0c05');c.globalAlpha=1;R(c,q.x-1,q.y-1,q.w+2,q.h+2,INK);R(c,q.x+1,q.y+1,q.w-2,q.h-2,'#8a5a2c');
   let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;c.lineWidth=2;for(let i=0;i<430;i++){const x=q.x+7+r()*(q.w-14),y=q.y+6+r()*(q.h-14),a=r()*3.1,l=5+r()*7;c.strokeStyle=['#ecca7c','#d8ae58','#bb8a3e','#e0ba66','#a87a34'][Math.floor(r()*5)];c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+Math.cos(a)*l*0.6+2,y+Math.sin(a)*l*0.3-2,x+Math.cos(a)*l,y+Math.sin(a)*l*0.5);c.stroke();}
   c.globalAlpha=0.35;R(c,q.x+1,q.y+1,q.w-2,10,'#3a1a08');c.globalAlpha=1;
   const plank=(x,y,w,h)=>{R(c,x-1,y-1,w+2,h+2,INK);if(sh)c.drawImage(sh,140,219,Math.min(300,w),15,x,y,w,h);else R(c,x,y,w,h,'#c07a3c');};
   c.save();for(const x of[q.x,q.x+q.w-7]){c.save();c.translate(x+7,q.y);c.rotate(Math.PI/2);plank(0,0,q.h,7);c.restore();}c.restore();
   plank(q.x-3,q.y-4,q.w+6,8);plank(q.x-3,q.y+q.h-9,q.w+6,12);for(const x of[q.x+2,q.x+q.w-5])for(const y of[q.y-1,q.y+q.h-4]){R(c,x,y,3,3,'#3a1a08');R(c,x,y,1,1,'#f0c890');}
  };};
 g.figure=function(c,who,x,o){o=o||{};const im=pic(AP+'fig-'+who+'.png');if(!im)return;const h=this.figH*(o.k||1),w=h*im.naturalWidth/im.naturalHeight,y=this.figY+(o.y||0);
  /* only what stands above the counter */
  c.save();c.beginPath();c.rect(-this.rt.vw.l-2,0,this.rt.vw.W+4,this.edge-3);c.clip();S.cover(c,im,Math.round(x-w/2),y,w,h);c.restore();};
 g.fresh=function(it){const key=(pic(FP(it.id))?1:0)+'|'+Math.round(it.a*24);if(it.key===key)return true;if(paintFruit(it.cv,it.id,it.a,it.spots))it.key=key;return key[0]==='1';};
 g.fruitAt=function(c,it,t){if(!this.fresh(it))return;const sh=it.shake>0?Math.sin(it.shake*50)*3:0;
  if(it.st==='crate'){const p=clamp(it.pop,0,1),z=it.z;if(p<=0)return;S.blob(c,it.x,it.y-1,20*z,0.34);const wob=this.idle>5&&!this.ex?Math.max(0,Math.sin(t*3-it.n))*3:0;putFruit(c,it.cv,it.x+sh,it.y-(1-p)*30-wob,z,0,24);return;}
  putFruit(c,it.cv,it.x+sh,it.y,it.z,it.q,it.fx,it.st==='held'?it.st2:0);};
 /* the small pictures beside the hand: the move, then what she felt */
 const arrow=(c,x,y,d,n,col)=>{/* d 0 up, 1 right, 2 down, 3 left */for(const [e,f] of[[1.5,INK],[0,col]])for(let i=0;i<n;i++){const w=2+i*2;c.fillStyle=f;if(d===0)c.fillRect(x-w/2-e,y+i-e,w+2*e,1+2*e);if(d===2)c.fillRect(x-w/2-e,y-i-e,w+2*e,1+2*e);if(d===1)c.fillRect(x-i-e,y-w/2-e,1+2*e,w+2*e);if(d===3)c.fillRect(x+i-e,y-w/2-e,1+2*e,w+2*e);}};
 g.icon=function(c,a,it,x,y,z,t,done){const f=done?it.see[a]:null,put=(w,h,dx,dy,cv)=>{c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(cv||it.cv,x-w*z/2+(dx||0)*z,y-h*z/2+(dy||0)*z,w*z,h*z);c.imageSmoothingEnabled=false;},b=done?a==='heavy'?Math.sin(t*4)*1.2:0:Math.sin(t*5)*1.5;
  if(a==='ripe'){if(f==='soft'){put(28,15,0,7);arrow(c,x,y+1*z,2,5*z,'#7ed6a5');R(c,x-2*z,y-13*z,4*z,9*z,INK);R(c,x-1*z,y-13*z,2*z,9*z,'#7ed6a5');}
   else if(f==='hard'){put(20,20,0,5);for(const d of[-1,0,1]){const ax=x+d*9*z,ay=y-(d?9:12)*z;for(let i=0;i<4;i++)R(c,ax+d*i*1.3*z-2.2*z,ay-i*1.3*z-1.6*z,4.4*z,3.4*z,INK);for(let i=0;i<4;i++)R(c,ax+d*i*1.3*z-1.1*z,ay-i*1.3*z-0.6*z,2.2*z,1.8*z,'#ff8a75');}}
   else{put(17,17);arrow(c,x-(11-b)*z,y,1,5*z,GOLD);arrow(c,x+(11-b)*z,y,3,5*z,GOLD);}}
  else if(a==='old'){if(f){const cv=this.backOf(it);put(24,24,0,2,cv);if(f==='clean'){const s=(sx,sy,r)=>{R(c,sx-r*z,sy-0.8*z,2*r*z,1.6*z,'#fff');R(c,sx-0.8*z,sy-r*z,1.6*z,2*r*z,'#fff');R(c,sx-1.2*z,sy-1.2*z,2.4*z,2.4*z,'#bfefff');};c.save();s(x+11*z,y-10*z,4);s(x-12*z,y-7*z,3);c.restore();}}
   else{put(17,17,0,-4);c.lineCap='butt';for(const [w,col] of[[5.5,INK],[2.6,GOLD]]){c.strokeStyle=col;c.lineWidth=w*z;c.beginPath();c.ellipse(x,y+5*z,12*z,5*z,0,-0.1,Math.PI+0.25);c.stroke();}c.lineWidth=1;arrow(c,x+(13+b*0.4)*z,y+0.5*z,0,5*z,GOLD);}}
  else{if(f==='heavy'){put(22,22,0,-2);for(const [w,col] of[[5,INK],[2.2,'#ff8a75']]){c.strokeStyle=col;c.lineWidth=w*z;c.beginPath();c.moveTo(x-15*z,y-2*z);c.quadraticCurveTo(x,y+22*z,x+15*z,y-2*z);c.stroke();}c.lineWidth=1;}
   else if(f==='light'){put(15,15,0,-3+b);for(const [w,col] of[[5,INK],[2.2,'#7ed6a5']]){c.strokeStyle=col;c.lineWidth=w*z;c.beginPath();c.moveTo(x-15*z,y+12*z);c.lineTo(x+15*z,y+12*z);c.stroke();}c.lineWidth=1;arrow(c,x-13.5*z,y-10*z,0,4*z,'#7ed6a5');arrow(c,x+13.5*z,y-10*z,0,4*z,'#7ed6a5');}
   else{put(17,17,0,6);arrow(c,x,y-(13+b)*z,0,6*z,GOLD);}}};
 g.backOf=function(it){if(!it.bcv){it.bcv=canvas(48,48);it.bok=false;}if(!it.bok)it.bok=paintFruit(it.bcv,it.id,Math.PI,it.spots);return it.bcv;};
 g.draw=function(c,t){const rt=this.rt,cu=this.cu,ed=this.edge,e=this.ex,ok=[WOOD,BOARD,SCALE,GRAPE].map(s=>pic(s)?1:0).join('');
  S.back(this,c,STREET,{y:0,key:ok+ed,over:this.back()});
  /* the queue, Old Zhou, the customer */
  const qx=[612,672];[1,0].forEach(i=>{const w=this.line[i];if(w&&!(rt.dir.finale&&i>=0&&rt.plan().n-rt.plan().done<=1))this.figure(c,w.fig,qx[i]+(cu&&cu.in<1?(1-cu.in)*50:0),{k:0.72-i*0.06,y:(ed-this.figY)*0.2});});
  const gx=this.zhouX=Math.max(80,Math.round(this.figH*0.303));this.figure(c,'zhou',gx,{k:1.04,y:4});
  if(cu){const u=cu.in*(2-cu.in),x=lerp(612,522,u)+(cu.out>0?cu.out*230:0)+(cu.shake>0?Math.sin(cu.shake*40)*3:0);this.figure(c,cu.who.fig,x,{k:lerp(0.72,1,u),y:lerp((ed-this.figY)*0.2,0,u)-L.hopY(cu.hop)});}
  /* the crate */
  for(const it of this.items)if(it.st==='crate'){if(this.glow>0&&this.cu&&this.fits(it))S.ring(c,it.x,it.y-24*it.z,Math.max(19,24*it.z),t);this.fruitAt(c,it,t);}
  /* the customer's basket on the counter */
  const bw=48*this.bz,out=cu?cu.out>0?cu.out*230:(1-cu.in)*150:0,bagHere=cu&&(cu.in>0.4),h=this.hold,drag=h&&h.it.st==='held',over=drag&&(this.overBag(h.it.x,h.it.y-24*h.it.z)||this.overBag(h.x,h.y-this.up())),bx=this.bagX+out,byy=this.bagY-(over?4+Math.round(Math.sin(t*9)*2):0);
  const inBag=this.items.filter(it=>it.st==='bag');
  if(bagHere){if(over)for(const [q,a] of[[0.78,0.3],[0.62,0.45]]){c.globalAlpha=a;c.fillStyle='#fff3a0';c.beginPath();c.ellipse(bx,byy-bw/2,bw*q,bw*q*0.95,0,0,7);c.fill();c.globalAlpha=1;}S.blob(c,bx,this.bagY-3,44*this.bz/2,0.4);S.cover(c,BASKET,bx-bw/2,byy-bw+2,bw,bw);/* it drops in behind the front rim */inBag.forEach(it=>{if(it.bt<0.6){c.save();c.beginPath();c.rect(bx-bw*0.4,0,bw*0.8,byy-bw*0.72);c.clip();this.fruitAt(c,it,t);c.restore();}});
   if(this.live()&&!over&&e&&(e.st==='ex'||drag))arrow(c,bx,byy-bw-4+Math.round(Math.sin(t*5)*3),2,11,GOLD);}
  /* the palm and the fruit in it */
  if(this.hin>0.01){const y=this.handY+this.hy+(1-this.hin)*(this.fl-this.handY+20),z=this.hz;const f=z===4?4:8;c.imageSmoothingEnabled=f===8;c.imageSmoothingQuality='high';c.drawImage(palm(f,f/2),Math.round(this.hx-24*z),Math.round(y),48*z,48*z);c.imageSmoothingEnabled=false;}
  for(const it of this.items)if(it.st!=='crate'&&it.st!=='bag'&&it.st!=='held'){if(this.glow>0&&it===e&&this.fits(it)&&it.st==='ex')S.ring(c,it.x,it.y-24*it.z,27*it.z,t);this.fruitAt(c,it,t);
    if(it.hit>0){/* knock, knock */const p=this.box(it),fx=p.x+it.fx*it.z,fy=p.y+20*it.z,o=1-it.hit/0.3;for(let i=0;i<7;i++){const a=-Math.PI+i*Math.PI/6,r0=26+o*14,r1=r0+13;for(const [w,col] of[[7,INK],[4,'#ffffff']]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(fx+Math.cos(a)*r0,fy+Math.sin(a)*r0);c.lineTo(fx+Math.cos(a)*r1,fy+Math.sin(a)*r1);c.stroke();}}c.lineWidth=1;}}
  for(const p of this.puff){const k=p.t/0.45;c.globalAlpha=0.8*(1-k);step(c,p.x+p.d*k*34-6,p.y-10-k*10,12-k*4,9-k*3,'#fff4dc');c.globalAlpha=1;}
  /* the three moves */
  if(e&&(e.st==='ex'||e.st==='toss'||e.st==='fall'||e.st==='held'))this.shown().forEach((a,i,l)=>{const b=this.chips[3-l.length+i],done=!!e.see[a],new1=done&&e.seeT<0.35;panel(c,b.x,b.y,b.w,b.h,done?'#fff4dc':'#6d4a35',done?{}:{lip:'#94694c',foot:'#4a2f20'});this.fresh(e);c.save();this.icon(c,a,e,b.x+b.w/2,b.y+b.h/2-1,(b.w/42)*(new1?1.15:1),t,done);c.restore();});
  /* what they say */
  if(cu&&cu.in>=1&&!(cu.out>0)){const rep=this.reply,show=!!rep||rt.written(),ls=rep?rep.reduce((o,q)=>o.concat(this.ph==='bye'?[q]:q.match(/[^.!?]+[.!?]+/g).map(x=>x.trim())),[]):this.said;S.beside(c,rt,{side:'right',x:Math.round(520-this.figH*0.21),y:Math.max(43,this.figY),ty:18,lines:ls.map(s=>({s})),shown:show,p:rep?(this.ph==='bye'&&this.bagIn?1:0.2):S.left(rt)});}
  if(this.gb&&!(this.glow>0&&!e))S.beside(c,rt,{x:Math.round(this.zhouX+this.figH*0.19),y:Math.max(108,Math.round(ed-this.figH*0.25)),ty:14,lines:this.gb.ls.map(s=>({s})),shown:true});
  /* what the customer found wrong with it */
  const q=this.fault;if(q&&q.k!=='fruit'&&q.k!=='big'&&q.k!=='small'&&this.ph==='ask'){const a=q.k==='fresh'?'old':q.k==='ripe'||q.k==='hard'?'ripe':'heavy',it=q.it,o={id:it.id,cv:it.cv,spots:it.spots,see:{ripe:it.ripe?'soft':'hard',old:it.old?'spots':'clean',heavy:it.heavy?'heavy':'light'}},w=this.chipH+8,x=bx-w/2-bw/2-14;panel(c,x,this.bagY-w-4,w,w,'#ffe3dc',{line:P.RED});this.fresh(it);this.icon(c,a,o,x+w/2,this.bagY-w/2-5,w/42,t,true);}
  if(q&&q.k==='fruit'&&this.ph==='ask'&&q.it.st==='crate'){const it=q.it;S.ring(c,it.x,it.y-24*it.z,24*it.z,0,P.RED);plate(c,FW(it.id).t,it.x,it.y-6);}
  /* what she holds is in front of everything */
  this.items.forEach(it=>{if(it.st==='held')this.fruitAt(c,it,t);});
  /* show the first move with a hand, when she waits */
  const slow=rt.turn&&rt.turn.phase==='warm'?1.6:5;if(this.live()&&!rt.isAuto()&&!this.hold&&e&&e.st==='ex'&&this.idle>slow&&!(rt.talkT>0)){const a=this.shown().filter(k=>this.need.indexOf(k)>=0&&!e.see[k])[0],y=e.y-22*e.z,u=(t%1.6)/1.6;if(a==='ripe')S.hand(c,e.x-6,y,Math.sin(t*4)>-0.3);else if(a==='old')S.hand(c,e.x-44+Math.min(1,u*1.4)*88,y,u<0.75);else if(a==='heavy')S.hand(c,e.x,y-Math.min(1,u*1.4)*60,u<0.75);}
  this.fin.draw(c);};
 /* every line this game can say, for the voice list (game/tools/minigame-lines.js) */
 g.allLines=function(){const o=[],T=FRUIT.map(id=>FW(id).t);WHO.forEach(w=>{T.forEach(t=>o.push([w.v,ASK(t)]));[FIRST,TAIL,SORRY,WRONG].forEach(m=>Object.keys(m).forEach(k=>o.push([w.v,m[k]])));o.push([w.v,w.ty],[w.v,BYE]);});Object.keys(FEEL).forEach(k=>o.push(['zhou',FEEL[k].join(' ')]));return o;};
 return g;
});
})();
