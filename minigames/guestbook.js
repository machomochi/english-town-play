/* EnglishTown mini-game: Guest Book (March, the Grand Hotel's front desk, with Mr Hugo). Built 22 December 2026: she writes by hand.
   A guest comes to the desk: "Hello! My name is Anna." and spells it: "A", "N", "N", "A". She writes each letter she hears in the
   big open guest book with her finger; the ink settles into a neat letter on the guest's line. Then "Room fourteen, please.": she
   takes that key off the key board and drags it to the guest, who thanks her and goes up. The next one steps to the desk.
     - Two things are tested: the letters by ear (marked as "spell") and the room number (thirteen or thirty). The keys on the board
       come in pairs that sound alike. Only the thing she got wrong is marked.
     - Her handwriting is never punished. The reader below asks "can this be the letter he said?", and that letter wins every doubt.
       Not readable: "Hmm, I can't read that.", the page is wiped and she writes again. Only clearly another letter is a mistake: a
       heart, once a guest, and then the right one is on the page to trace.
     - A letter ends by itself a moment after her finger lifts, or with the tick.
     - The guest says the letter or the room again when she waits; the ear and a tap on the guest do it too.
     - With keys: the arrows bring up a few letters to choose from (targets), then the keys on the board.
   In March the film crew checks in (FILM): Mr Fang is in the book already (room 12), Kit, Mrs Poon, Leo and Vivian Lin in their
   sunglasses, soldiers in their helmets; flowers for Vivian on the desk and film cases by the door. In other months: the old guests.
   Day 30, or ctx.out: the crew checks out and it runs backwards. A guest puts a key on the desk: "Here is my key. Room fourteen." She
   hangs it on that hook, asks for the name, hears it spelled, and ticks it in the book (a list of names, no rooms).
   Levels: 1 part of the name is in the book already and she writes two letters, the room is written; 2 whole names of 3 or 4 letters,
   the room written in the first half; 3 names of 5 or 6, two letters at a time, the room only heard. What to write is written nowhere.
   Parts of this file: names and lines, reading her handwriting, the desk, a guest's turn, her hand, drawing.
   Needs minigames.js, parts.js and stage.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,wood,plate,INK,GOLD}=P;
const A='assets/world/',C='assets/characters/';

/* ================= names and lines ================= */
/* rooms that sound alike: [word, number on the key] */
const PAIRS=[['thirteen','thirty'],['fourteen','forty'],['fifteen','fifty'],['sixteen','sixty'],['seventeen','seventy'],['eighteen','eighty'],['nineteen','ninety']];
const NUM={};PAIRS.forEach((p,i)=>{NUM[p[0]]=13+i;NUM[p[1]]=30+i*10;});
const mate=id=>{const p=PAIRS.find(q=>q.indexOf(id)>=0);return p[0]===id?p[1]:p[0];};
/* who comes: the rooms each voice asks for (which pairs), and their names with what they look like. Few letters, so few recordings;
   the letters that sound alike (B P D T E G V, M N, A I E, J G) come up on purpose */
const VOICES={
 anna:{rooms:[0,1,2],names:[['Anna','passer-lily'],['Emma','look-1'],['Megan','look-7'],['Gemma','look-1']]},
 coco:{rooms:[0,2,4],names:[['Eva','look-8'],['Vera','look-2'],['Bella','look-2'],['Elena','look-8']]},
 chen:{rooms:[0,4,6],names:[['Jane','look-7'],['Lucy','student'],['Susan','passer-lily'],['Janet','student']]},
 tom:{rooms:[0,1,3],names:[['Toby','look-9'],['Bob','look-10'],['Peter','look-9'],['Robert','look-10']]},
 ben:{rooms:[1,3,5],names:[['Adam','look-11'],['Ian','look-9'],['David','look-10'],['Harry','look-11']]},
 jo:{rooms:[1,5,6],names:[['Fred','look-12'],['Jack','look-11'],['Jacob','look-9'],['George','passer-lee']]}};
/* the film crew; the others are the old voices with the names they have recorded, some of them in a soldier's helmet */
const LEO='film-leo',FILM={kit:{rooms:[0,3,5],names:[['Kit','kit']]},poon:{rooms:[1,2,4],names:[['Poon','poon']]},leolin:{rooms:[0,2,6],names:[['Leo',LEO]]},vivian:{rooms:[1,3,4,5,6],names:[['Lin','vivian'],['Vivian','vivian']]},
 anna:VOICES.anna,coco:VOICES.coco,chen:VOICES.chen,jo:VOICES.jo,
 tom:{rooms:[0,1,3],names:[['Toby','soldier'],['Bob','look-11'],['Peter','soldier-2'],['Robert','soldier']]},ben:{rooms:[1,3,5],names:[['Adam','soldier-3'],['Ian','look-9'],['David','soldier-3'],['Harry','look-11']]}};
/* who hands a key in on the last day */
const OUT=['kit','poon','leolin','vivian','tom','anna','ben'],STAR={kit:'Thank you! I must run!',poon:'Thank you, my dear.',leolin:'Thank you. What a nice book!',vivian:'Oh, flowers! For me?'};
const KEYIN='Here is my key.',ROOMO=t=>'Room '+t+'.',NAME='Your name, please?',NOT_ME="No, that's not my name.",OUTBYE='Goodbye! See you at the film!',OUTINTRO='They are all leaving today, miss. Hang up the keys, please.',OUTEND='All the keys are home. Thank you, miss.';
/* the film is in town in March, and on the practice page; ctx.film says it outright */
const filming=ctx=>{if(ctx&&ctx.film!=null)return !!ctx.film;try{return !!window.PRACTICE||!!window.Levels&&Levels.live()===3;}catch(e){return false;}};
const sheetOf=w=>w===LEO?A+LEO+'.png':C+'char-'+w+'-walk.png';
/* the same face in other clothes: never two of them in a row */
const FACE={'look-1':1,'look-2':1,student:1,'look-7':2,'look-8':2,'passer-lily':2,'look-10':3,'look-11':3},alike=(a,b)=>a===b||!!FACE[a]&&FACE[a]===FACE[b];
const HI=n=>'Hello! My name is '+n+'.',ROOM=t=>'Room '+t+', please.',THANKS='Thank you! See you later.',NOT_MINE="Sorry, that's not my room.";
const INTRO='Listen, and write their names in the book.',CANT="Hmm, I can't read that. Try again.",LATE='Let me help you, miss.',BYE='Beautiful handwriting, miss. Thank you.';
/* letters that sound alike to her, for the keyboard's choices */
const ALIKE={A:'EIH',B:'PDV',C:'TES',D:'TBE',E:'IAB',F:'SXH',G:'JDE',H:'AFX',I:'AEY',J:'GKA',K:'JAQ',L:'NAO',M:'NLA',N:'MLA',O:'ULA',P:'BTD',Q:'KUO',R:'LAI',S:'FXC',T:'DPE',U:'OQW',V:'BWP',W:'VMU',X:'SFE',Y:'IWE',Z:'CSG'};

/* ================= reading her handwriting ================= */
/* every capital letter as pen strokes in a box about 100 high: the first shape is the neat one, which settles in the book, is traced
   as a help and is what the finger writes in the example; the others are ways people really write it */
const arc=(x,y,rx,ry,a,b)=>{const o=[],n=Math.max(2,Math.ceil(Math.abs(b-a)/15));for(let i=0;i<=n;i++){const t=(a+(b-a)*i/n)*Math.PI/180;o.push([x+rx*Math.cos(t),y+ry*Math.sin(t)]);}return o;};
const ln=(...a)=>{const o=[];for(let i=0;i<a.length;i+=2)o.push([a[i],a[i+1]]);return o;},V1=x=>ln(x,0,x,100);
const PB=[...ln(18,0,52,0),...arc(52,27,28,27,-90,90),[18,54]];
const GL={
 A:[[ln(50,0,12,100),ln(50,0,88,100),ln(26,64,74,64)],[ln(14,100,14,50),arc(50,50,36,50,180,360),ln(86,50,86,100),ln(14,60,86,60)]],
 B:[[V1(18),[...ln(18,0,48,0),...arc(48,25,24,25,-90,90),...ln(18,50,52,50),...arc(52,75,28,25,-90,90),[18,100]]]],
 C:[[arc(54,50,44,50,-46,-314)],[arc(60,50,50,50,-75,-285)]],
 D:[[V1(18),[...ln(18,0,40,0),...arc(40,50,46,50,-90,90),[18,100]]]],
 E:[[V1(18),ln(18,0,78,0),ln(18,50,70,50),ln(18,100,80,100)],[[...arc(56,26,36,26,-40,-255),...arc(56,75,40,25,-105,-320)]]],
 F:[[V1(18),ln(18,0,78,0),ln(18,48,70,48)]],
 G:[[[...arc(52,50,44,50,-46,-325),...ln(88,56,58,56)]],[[...arc(52,50,44,50,-46,-318)],ln(56,58,88,58,88,100)],[[...arc(54,50,42,50,-60,-335),...ln(94,54,62,54,62,66)]]],
 H:[[V1(16),V1(84),ln(16,50,84,50)]],
 I:[[V1(50),ln(26,0,74,0),ln(26,100,74,100)],[V1(50)]],
 J:[[[...ln(68,0,68,70),...arc(42,72,26,28,0,165)]],[[...ln(60,0,60,72),...arc(36,74,24,26,0,165)],ln(28,0,92,0)],[[...ln(56,0,56,86),...arc(44,86,12,14,0,150)]],[[...ln(56,0,56,84),...arc(42,84,14,16,0,160)],ln(26,0,84,0)]],
 K:[[V1(18),ln(78,0,18,56),ln(36,42,82,100)]],
 L:[[ln(20,0,20,100,78,100)]],
 M:[[V1(12),ln(12,0,50,68,88,0,88,100)],[ln(4,100,20,0,50,90,80,0,96,100)],[V1(12),ln(12,0,50,100,88,0,88,100)]],
 N:[[V1(16),ln(16,0,84,100,84,0)]],
 O:[[arc(50,50,44,50,-90,-450)]],
 P:[[V1(18),PB],[V1(18),[...ln(18,0,48,0),...arc(48,22,28,22,-90,90),[18,44]]]],
 Q:[[arc(50,48,44,48,-90,-450),ln(58,70,94,104)]],
 R:[[V1(18),[...PB,...ln(46,54,84,100)]],[V1(18),[...ln(18,0,48,0),...arc(48,22,28,22,-90,90),...ln(18,44,80,100)]]],
 S:[[[...arc(50,26,32,26,-25,-270),...arc(50,75,34,25,-90,155)]]],
 T:[[ln(12,0,88,0),V1(50)]],
 U:[[[...ln(16,0,16,62),...arc(50,64,34,36,180,0),[84,0]]],[[...ln(16,0,16,62),...arc(50,64,34,36,180,0),[84,0]],V1(84)]],
 V:[[ln(12,0,50,100,88,0)]],
 W:[[ln(4,0,27,100,50,28,73,100,96,0)],[[...ln(6,0,6,70),...arc(28,72,22,28,180,0),[50,20],...arc(72,72,22,28,180,0),[94,0]]]],
 X:[[ln(14,0,86,100),ln(86,0,14,100)]],
 Y:[[ln(14,0,50,52),ln(86,0,50,52,50,100)],[ln(14,0,50,52),ln(86,0,28,100)],[[...ln(16,0,16,30),...arc(50,30,34,26,180,0),[84,0]],ln(84,0,84,100)]],
 Z:[[ln(14,0,84,0,14,100,86,100)],[ln(14,0,84,0,14,100,86,100),ln(30,50,70,50)],[ln(16,8,58,0,48,100,88,94)]]};
/* small letters are fine too, but only for the letter that was said: a small "l" must never count as an "I" */
const SMALL={A:[[arc(46,66,34,34,-30,-390),ln(80,30,80,100)]],B:[[V1(18),arc(46,70,30,30,-180,180)]],D:[[arc(44,70,30,30,0,-360),V1(76)]],E:[[[...ln(16,66,84,66),...arc(50,66,34,34,0,-310)]]],
 F:[[[...arc(62,20,20,20,-20,-180),...ln(42,20,42,100)],ln(20,42,66,42)]],G:[[arc(46,30,30,30,0,-360),[...ln(76,0,76,76),...arc(48,76,28,24,0,160)]],[arc(54,50,42,50,-46,-300)]],H:[[V1(18),[[18,60],...arc(48,64,30,24,-180,0),[78,100]]]],
 I:[[ln(50,34,50,100),ln(49,0,51,3)]],J:[[[...ln(60,30,60,76),...arc(36,76,24,24,0,160)],ln(59,0,61,3)]],K:[[V1(20),ln(70,40,20,72),ln(36,62,76,100)]],L:[[V1(50)]],
 M:[[ln(8,0,8,100),[[8,36],...arc(29,34,21,30,-180,0),[50,100]],[[50,36],...arc(71,34,21,30,-180,0),[92,100]]]],N:[[ln(16,0,16,100),[[16,36],...arc(50,36,34,34,-180,0),[84,100]]]],
 Q:[[arc(46,30,30,30,0,-360),ln(76,0,76,100)]],R:[[ln(30,0,30,100),[[30,40],...arc(56,38,26,34,-180,-40)]]],T:[[ln(50,0,50,100),ln(22,32,78,32)]],Y:[[ln(16,0,50,56),ln(84,0,26,100)]]};
/* a letter as a cloud of 32 points, each with the direction of the line there (a stroke's order and way round don't matter), after
   the $P recogniser. The box may be stretched a little to fit, and the paper may be a little turned */
const NP=32,len=p=>{let d=0;for(let i=1;i<p.length;i++)d+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return d;};
function cloud(ss){const L=ss.map(len),all=L.reduce((a,b)=>a+b,0)||1,out=[],st=all/NP;let need=st/2;
 ss.forEach(p=>{for(let i=1;i<p.length;i++){let [x,y]=p[i-1];const [X,Y]=p[i],d=Math.hypot(X-x,Y-y);if(!d)continue;const a=Math.atan2(Y-y,X-x);let at=need;while(at<=d&&out.length<NP){out.push([x+(X-x)*at/d,y+(Y-y)*at/d,a]);at+=st;}need=at-d;}});
 while(out.length&&out.length<NP)out.push(out[out.length-1].slice());return out;}
const box=p=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const q of p){if(q[0]<a)a=q[0];if(q[0]>c)c=q[0];if(q[1]<b)b=q[1];if(q[1]>d)d=q[1];}return {x:a,y:b,w:c-a,h:d-b};};
/* centred, the longer side 1; k: how much wider, r: turned */
function fitCloud(p,k,r){const s=Math.sin(r||0),c=Math.cos(r||0),q=p.map(([x,y,a])=>{const X=(x*c-y*s)*k,Y=x*s+y*c,dx=Math.cos(a+(r||0))*k,dy=Math.sin(a+(r||0));return [X,Y,Math.atan2(dy,dx)];}),b=box(q),m=Math.max(b.w,b.h)||1;
 let mx=0,my=0;for(const e of q){mx+=e[0];my+=e[1];}mx/=q.length;my/=q.length;return q.map(e=>[(e[0]-mx)/m,(e[1]-my)/m,e[2]]);}
function pass(a,b,from,cap){const n=a.length,free=[];for(let i=0;i<n;i++)free.push(i);let sum=0,wt=0;
 for(let k=0;k<n;k++){const p=a[(from+k)%n];let bd=1e9,bj=0;for(let j=0;j<free.length;j++){const q=b[free[j]],dx=p[0]-q[0],dy=p[1]-q[1];let t=Math.abs(p[2]-q[2])%Math.PI;if(t>1.5708)t=Math.PI-t;const d=dx*dx+dy*dy+0.012*t*t;if(d<bd){bd=d;bj=j;}}
  free.splice(bj,1);const w=1-k/n;sum+=w*Math.sqrt(bd);wt+=w;if(sum/(n*0.52)>cap)return 9;}return sum/wt;}
function apart(a,b,cap){let m=cap;for(let i=0;i<NP;i+=5)m=Math.min(m,pass(a,b,i,m),pass(b,a,i,m));return m;}
const shape=ss=>{const p=cloud(ss),b=box(p);return {p:fitCloud(p,1,0),r:b.w/(b.h||1),ink:ss.reduce((a,q)=>a+len(q),0)/Math.max(b.w,b.h,1)};};
let BANK=null;
function bank(){if(!BANK){BANK=[];for(const k in GL)GL[k].forEach(s=>BANK.push(Object.assign({k},shape(s))));for(const k in SMALL)SMALL[k].forEach(s=>BANK.push(Object.assign({k,small:1},shape(s))));}return BANK;}
/* what she wrote (ss: strokes of [x, y]), when `want` was said. ok: it may be that letter; sure: it is clearly another one, `k` */
function read(ss,want){
 const big=ss.map(len),all=Math.max(...big);ss=ss.filter((s,i)=>big[i]>all*0.09||want==='I'||want==='J');if(!ss.length||all<12)return {ok:false,k:null,d:9,dt:9,sure:false};
 const p=cloud(ss),b=box(p),r0=b.w/(b.h||1),best={};
 for(const T of bank()){if(T.small&&T.k!==want)continue;const q=Math.max(0.15,T.r)/Math.max(0.15,r0),k=Math.max(0.68,Math.min(1.47,q)),far=0.025*Math.abs(Math.log(q));let m=best[T.k]==null?9:best[T.k];
  for(const a of[0,-0.16,0.16])m=Math.min(m,apart(fitCloud(p,k,a),T.p,m)+far);best[T.k]=m;}
 let k=null,d=9;for(const q in best)if(q!==want&&best[q]<d){d=best[q];k=q;}const dt=best[want],o=judge(want,k,d,dt);
 if(o.sure){/* a scribble has far more line in it than the letter it happens to look like */const T=bank().find(q=>q.k===k),i=ss.reduce((a,q)=>a+len(q),0)/Math.max(b.w,b.h,1)/T.ink;if(i<0.6||i>1.45||(d>0.1&&!ALIKE[want].includes(k)))o.sure=false;}
 return o;}
/* right, or near enough: the letter that was said wins every doubt. Clearly another letter: only when that one fits well and hers doesn't;
   two letters that look alike in a quick hand need more */
const TWINS=/IJ|JI|UV|VU|CG|GC|DO|OD|PR|RP|MN|NM|VY|YV|OQ|QO|EF|FE/;
function judge(want,k,d,dt){const ok=dt<0.18&&dt<d*1.2+0.008,tw=TWINS.test(want+k);return {ok,k,d,dt,sure:!ok&&d<(tw?0.115:0.13)&&dt>d*(tw?1.5:1.35)+0.01};}
/* ================= end of reading ================= */

/* ================= drawing a letter ================= */
const PEN='#27407c';
const path=(c,s)=>{c.beginPath();c.moveTo(s[0][0],s[0][1]);if(s.length<3){for(const q of s)c.lineTo(q[0],q[1]);}else{for(let i=1;i<s.length-1;i++)c.quadraticCurveTo(s[i][0],s[i][1],(s[i][0]+s[i+1][0])/2,(s[i][1]+s[i+1][1])/2);const e=s[s.length-1];c.lineTo(e[0],e[1]);}c.stroke();};
/* where a neat letter's strokes go: in the middle of x, from y down, h high */
const place=(k,x,y,h)=>{const g=GL[k][0],b=box([].concat(...g)),s=h/100;return g.map(q=>q.map(p=>[x+(p[0]-b.x-b.w/2)*s,y+p[1]*s]));};
function letter(c,k,x,y,h,col,w){c.save();c.lineCap=c.lineJoin='round';c.strokeStyle=col;c.lineWidth=w;for(const s of place(k,x,y,h)){c.beginPath();s.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke();}c.restore();}
/* the key card, turned so that it hangs from its ring: (x, y) is the top of the ring */
function key(c,x,y,z,turn){const im=pic(S.card('key'));if(!im)return;c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.translate(x,y);c.rotate(turn||0);c.translate(0,9*z);c.rotate(-0.785);c.scale(z,z);c.drawImage(im,-35,-12);c.restore();c.imageSmoothingEnabled=false;}
/* a number on the card at the end of the round: the tag of its key */
const tag=n=>(c,x,y,s)=>{step(c,x+0.5*s,y+2*s,11*s,8*s,INK);step(c,x+0.5*s+1,y+2*s+1,11*s-2,8*s-2,GOLD);text(c,String(n),x+6*s,y+6.2*s,6.4*s,INK,'center','J');};

MiniGames.titles.guestbook='Guest Book';
MiniGames.register('guestbook',function(){
 const g={view:{minH:288},rulebook:true,controls:'tap',outro:true,voice:'hugo',capX:376,clock:[0,40,40,40],cfg:{warm:1,rush:3},minWords:4,maxWords:8,title:'GUEST BOOK',
  card:{face:C+'portrait-office-man.png',host:'Mr Hugo',goal:'Write the names and give out the keys.'},reader:{read,GL}};
 g.makeWords=function(list,ctx,opts){const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1)),only=w=>!!NUM[w.id];
  this.film=filming(ctx);this.out=!!(ctx&&ctx.out!=null?ctx.out:this.film&&ctx&&+ctx.day===30);this.folk=this.film?FILM:VOICES;if(this.out)this.card=Object.assign({},this.card,{goal:'Hang up the keys and tick the names.'});
  const got=S.take(list,ctx,{only,n:14,month:2}),pairs=[];for(const w of got){const p=PAIRS.findIndex(q=>q.indexOf(w.id)>=0);if(pairs.indexOf(p)<0&&pairs.length<(lv===1?3:4))pairs.push(p);}
  this.pairs=pairs;const ws=got.filter(w=>pairs.some(p=>PAIRS[p].indexOf(w.id)>=0));ws.forEach(w=>{w.draw=tag(NUM[w.id]);});
  this.cfg={warm:lv===1?2:1,rush:[0,7,6,5][lv]-(lv===1?2:1)-1-(((ctx||{}).known||[]).length?Math.min(2,ws.filter(w=>w.isNew).length):2)};return ws;};
 g.init=function(rt){this.rt=rt;this.fin=new S.Finger(this);bank();S.preload([A+'bg-tailor.png',A+'shelf-shop.png',A+'bg-classroom.png',S.card('key'),C+'char-office-man-walk.png'].concat(...Object.values(this.folk).map(v=>v.names.map(n=>sheetOf(n[1]))),this.film?[A+'film-bouquet.png',A+'film-cases.png']:[]));
  const ids=shuffle([].concat(...this.pairs.map(p=>PAIRS[p])));this.keys=ids.map(id=>({id,n:NUM[id],out:this.out,back:0,sw:0,glow:0}));
  this.used={};this.rows=[this.film?{name:'FANG',room:12,t:1}:{name:'MARY',room:21,t:1}];this.list=null;this.scroll=0;this.cur=this.next=null;this.gone=[];this.ink=[];this.old=null;this.fly=[];this.hold=null;this.trace=false;this.st='gap';this.w=0.3;this.host=null;this.act=0;this.notes=0;this.layers={};this.onView(rt.vw);};
 g.begin=function(){this.next=this.guest(this.room(this.rt.dir.q[0]));};

 /* ================= the desk ================= */
 /* the lobby at the top, with the door guests come through on the left; the desk; the open book; the key board on the right */
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),ex=Math.max(0,fl-288);this.T=Math.round(118+ex*0.36);this.head=Math.max(46,Math.round(this.T-74-ex*0.08));this.GX=192;this.HX=118;
  const h=Math.min(252,fl-6-(this.T+15));this.bk={x:8,y:fl-6-h,w:452,h};const pw=(452-16)/2,py=this.bk.y+6,ph=h-15;this.pl={x:16,y:py,w:pw,h:ph};this.pr={x:16+pw,y:py,w:pw,h:ph};
  this.big={x:this.pr.x+pw/2,y:Math.round(py+ph*0.15),h:Math.round(ph*0.68)};this.tick={x:this.pr.x+pw-50,y:py+ph-42,w:42,h:34};
  this.rowH=Math.max(27,Math.min(34,Math.floor((ph-26)/Math.max(3,Math.floor((ph-26)/30)))));this.nRows=Math.floor((ph-24)/this.rowH);
  const rh=Math.min(330,fl-6-46);this.rk={x:470,y:fl-6-rh,w:164,h:rh};this.layers={};if(this.hold)this.hold=null;if(this.ink&&this.ink.length&&!this.old)this.ink=[];if(this.fin)this.fin.stop();};
 g.slot=function(i){const k=this.rk,n=Math.ceil(this.keys.length/2),w=(k.w-14)/2,h=(k.h-14)/n;return {x:k.x+7+(i%2)*w,y:k.y+7+Math.floor(i/2)*h,w,h};};
 g.keyAt=function(x,y){for(let i=0;i<this.keys.length;i++)if(!this.keys[i].out&&P.inBox(this.slot(i),x,y))return this.keys[i];return null;};
 /* the middle of letter i on the line of the guest who is at the desk */
 g.cell=function(i,row){const r=row==null?this.rows.length-1:row;return {x:this.pl.x+20+i*23,y:this.pl.y+27+(r-this.scroll)*this.rowH,h:this.rowH-9};};

 /* ================= a guest's turn ================= */
 /* which room comes next: the runner's word when its key is on the board, else one that was asked for least */
 g.room=function(top){const id=top&&NUM[top.word.id]?top.word.id:null,now=this.cur&&this.cur.num,k=id&&this.keys.find(q=>q.id===id);
  if(k&&id!==now&&(!k.out===!this.out||top.phase==='again'))return id;const o=this.out?-1:1,u=q=>(this.used['#'+q.id]||0)+(q.out?0.5*o:0)+(this.keys.find(m=>m.id===mate(q.id)).out?0.3*o:0)+Math.random()*0.2;
  return this.keys.filter(q=>q.id!==now).sort((a,b)=>u(a)-u(b))[0].id;};
 /* the last day: a page of names; a guest is one of those who are still here */
 g.newPage=function(){const long=this.level===3,U=this.used,size=this.level===1?4:this.nRows>3&&long?8:6,all=[],now=this.cur&&this.cur.e&&!this.cur.e.tick?[this.cur.e]:[],
   keep=now.concat((this.list||[]).filter(e=>!e.tick&&now.indexOf(e)<0)).slice(0,size-1),has=n=>keep.some(e=>e.n[0]===n[0]||e.n[0]!==n[0]&&STAR[e.v]&&e.n[1]===n[1]);
  for(const v of OUT)FILM[v].names.forEach(n=>{if((long?n[0].length>4||STAR[v]&&n[0]!=='Lin':n[0].length<=4)&&!has(n))all.push({v,n,u:U[n[0]]||0});});
  all.forEach(e=>{e.k=e.u*4+(STAR[e.v]?0:0.5)+Math.random();});all.sort((a,b)=>a.k-b.k);/* who has left stays away, unless the page would be too empty */const fresh=all.filter((e,i)=>!e.u||keep.length+i<4);
  this.list=shuffle(keep.concat(fresh.slice(0,size-keep.length).map(e=>({v:e.v,n:e.n,up:e.n[0].toUpperCase(),tick:0,room:null}))));};
 g.leaver=function(num){if(!this.list||this.list.filter(e=>!e.tick&&!e.taken).length<(this.level===1?1:2))this.newPage();
  const p=PAIRS.findIndex(q=>q.indexOf(num)>=0),free=this.list.filter(e=>!e.tick&&!e.taken),fit=free.filter(e=>FILM[e.v].rooms.indexOf(p)>=0),e=pick(fit.length?fit:free),U=this.used;
  if(!fit.length){const own=FILM[e.v].rooms.filter(i=>this.pairs.indexOf(i)>=0),ids=[].concat(...(own.length?own:FILM[e.v].rooms.slice(0,1)).map(i=>PAIRS[i])).filter(id=>this.keys.some(k=>k.id===id));const u=id=>(U['#'+id]||0)*2+(this.cur&&this.cur.num===id?3:0)+Math.random()*0.5;if(ids.length)num=ids.sort((a,b)=>u(a)-u(b))[0];}
  e.taken=1;U[e.n[0]]=(U[e.n[0]]||0)+1;U['#'+num]=(U['#'+num]||0)+1;return {voice:e.v,name:e.n[0],up:e.up,who:e.n[1],num,e,x:50,y:0,al:0};};
 g.guest=function(num){if(this.out)return this.leaver(num);const p=PAIRS.findIndex(q=>q.indexOf(num)>=0),long=this.level===3,U=this.used,all=[],last=this.cur&&this.cur.who;
  const F=this.folk;for(const v in F)if(F[v].rooms.indexOf(p)>=0)F[v].names.forEach(n=>{if(n[0].length>4===long)all.push([(U[n[0]]||0)*3-(this.film&&STAR[v]?1.4:0)+(U[v]||0)+(last&&alike(last,n[1])?5:0)+Math.random()*0.6,v,n]);});
  const [,v,n]=all.sort((a,b)=>a[0]-b[0])[0];U[v]=(U[v]||0)+1;U[n[0]]=(U[n[0]]||0)+1;U['#'+num]=(U['#'+num]||0)+1;
  return {voice:v,name:n[0],up:n[0].toUpperCase(),who:n[1],num,x:50,y:0,al:0};};
 g.newGuest=function(){const rt=this.rt,d=rt.dir;let top=d.q[0];if(!top&&d.finale){rt.nextTurn();this.finish();return;}
  if(!top){let id=null,m=0;for(const k in d.miss)if(NUM[k]&&d.miss[k]>m){m=d.miss[k];id=k;}d.finale=true;top={word:rt.words.find(w=>w.id===id)||pick(rt.words),phase:'finale',pic:false,text:false,special:true};d.q.push(top);}
  const u=this.cur=this.next||this.guest(this.room(top));this.next=null;const w=rt.words.find(q=>q.id===u.num)||this.word(u.num);if(NUM[top.word.id])top.word=w;this.num=w;
  const t=rt.nextTurn();if(!t){this.cur=null;return;}
  /* the two keys that sound alike are both on the board */
  for(const id of[u.num,mate(u.num)]){const k=this.keys.find(q=>q.id===id);if(this.out){if(id===u.num)k.out=true;/* its hook is free */}else if(k.out){k.out=false;k.back=0.4;}}
  /* what she writes: two of the letters at level 1 and in the example, all of them later */
  const some=this.level===1||t.demo?shuffle(u.up.split('').map((_,i)=>i)).slice(0,2):null;this.own=u.up.split('').map((_,i)=>!some||some.indexOf(i)>=0);if(u.up==='POON')this.own[3]=false;/* the last letter is there already: three letters of this name make another word */this.done=u.up.split('').map(()=>0);
  if(!this.out)this.rows.push({name:u.up,room:null,t:0,cur:true});this.i=-1;this.said=0;this.tell=false;this.tries=0;this.bad=!t.demo&&rt.auto&&Math.random()<rt.err?pick(['letter','key']):null;
  S.moreTime(t,this.out?0.75:(15+10*this.own.filter(Boolean).length)/40);this.st='walk';this.w=0;if(t.demo){this.host=this.out?OUTINTRO:INTRO;S.speak(rt,[['hugo',this.host]]);}
  const left=d.q.length+(d.finale?0:1);this.next=left?this.guest(this.room(d.q[0])):null;};
 g.word=function(id){const w=Object.assign({},S.word(id));w.draw=tag(NUM[id]);return w;};
 g.live=function(){const t=this.rt.turn;return !!(this.cur&&t&&!t.done&&!t.timeUp&&!this.rt.ending);};
 /* the guest says it: the letters from here on (two at a time at level 3), or the room */
 g.spell=function(again){const rt=this.rt,u=this.cur;if(!again)this.said=Math.min(u.up.length,this.i+(this.level===3&&!rt.turn.demo&&!rt.dir.slow?2:1));this.quiet=0;S.speak(rt,u.up.slice(this.i,this.said).split('').map(k=>[u.voice,k]),rt.dir.slow);};
 g.ask=function(){this.quiet=0;S.speak(this.rt,[[this.cur.voice,ROOM(this.num.t)]],this.rt.turn.slow||this.rt.dir.slow);};
 g.onHear=function(){if(!this.live())return;if(this.st==='hang'||this.st==='tick'){this.sayOut();return;}if(this.st==='write')this.spell(true);else if(this.st==='room')this.ask();else if(this.st==='hello')S.speak(this.rt,[[this.cur.voice,HI(this.cur.name)]]);};
 g.goOn=function(){const u=this.cur;this.i++;this.ink=[];this.trace=!!this.rt.turn.demo;this.fails=0;this.lift=0;this.act=0;this.again=0;
  if(this.i>=u.up.length){this.st='room';this.w=0;this.again=0;this.ask();return;}
  this.st='write';this.w=0.35;if(this.i>=this.said)this.spell();};
 /* spelling went wrong (or needed help): "spell" is marked, not the room number */
 g.markSpell=function(){const rt=this.rt,t=rt.turn;if(t.demo||t.missed||t.hint||t.word.id==='spell')return;const w=S.word('spell');if(!w)return;t.word=Object.assign({},w,{draw:S.hearIcon});if(!rt.dir.met.some(m=>m.id==='spell'))rt.dir.met.push(t.word);};
 g.onHint=function(){const rt=this.rt,t=rt.turn;if(!this.live()||['write','room','hang','tick'].indexOf(this.st)<0||t.demo)return;
  if(this.st==='hang'||this.st==='tick'){this.tell=true;if(this.st==='hang')this.keys.find(k=>k.id===this.num.id).glow=9;else{this.markSpell();this.cur.e.glow=9;}this.sayOut();}else
  if(this.st==='write'){this.markSpell();this.trace=true;this.ink=[];this.spell(true);}else{this.tell=true;this.keys.find(k=>k.id===this.num.id).glow=9;this.ask();}
  if(!t.hint){t.hint=true;rt.ctx.hints=(rt.ctx.hints|0)+1;}Sound.pop();};

 /* ---------- the last day: hang up the key, tick the name ---------- */
 g.sayOut=function(ask){const rt=this.rt,u=this.cur,slow=rt.turn.slow||rt.dir.slow;this.quiet=0;if(this.st==='hang')S.speak(rt,(ask?[[u.voice,KEYIN]]:[]).concat([[u.voice,ROOMO(this.num.t)]]),slow);else S.speak(rt,(ask?[['nar',NAME]]:[]).concat(u.up.split('').map(k=>[u.voice,k])),slow);};
 g.hang=function(k,x,y){const rt=this.rt,t=rt.turn,s=this.slot(this.keys.indexOf(k)),X=s.x+s.w/2,Y=s.y+s.h*0.6;if(!this.live()||this.st!=='hang')return;this.quiet=0;this.act=0;
  if(k.id===this.num.id){k.out=false;k.sw=0.6;k.glow=0;this.desk1=false;if(!t.missed&&!t.hint)rt.test(k.id,true);rt.parts.push(new P.FX.Mark(X+26,Y-6,true));Sound.right(1);this.st='tick';this.tell=false;this.w=0.4;this.sayOut(true);return;}
  k.sw=0.6;rt.fxWrong(X,Y);if(!t.missed){if(!NUM[t.word.id])t.word=this.num;rt.markMiss();}rt.test(this.num.id,false);if(this.tell)this.keys.find(q=>q.id===this.num.id).glow=9;this.tell=true;if(!rt.ending)S.speak(rt,[['nar',S.word(k.id).t],[this.cur.voice,ROOMO(this.num.t)]],true);};
 g.tickName=function(e){const rt=this.rt,t=rt.turn,b=this.nameBox(this.list.indexOf(e));if(!this.live()||this.st!=='tick'||e.tick)return;this.act=0;this.quiet=0;
  if(e===this.cur.e){e.tick=1;e.room=NUM[this.num.id];e.t=0;if(!t.missed&&!t.hint&&!t.demo)rt.test('spell',true);rt.fxRight(b.x+b.w-60,b.y+b.h/2);if(t.special)rt.fxHearts(this.GX,this.head+6);rt.endTurn();this.bye(OUTBYE);return;}
  e.bad=0.9;this.markSpell();rt.fxWrong(b.x+b.w-60,b.y+b.h/2);if(!t.missed)rt.markMiss();if(this.tell)this.cur.e.glow=9;this.tell=true;this.no=1.5;if(!rt.ending)S.speak(rt,[[this.cur.voice,NOT_ME]].concat(this.cur.up.split('').map(k=>[this.cur.voice,k])),true);};
 /* one name in the book: two pages, the same number of lines on both */
 g.nameBox=function(i){const n=Math.ceil(this.list.length/2),p=i<n?this.pl:this.pr,h=Math.min(38,Math.floor((p.h-26)/Math.max(3,n)));return {x:p.x+5,y:p.y+24+(i%n)*h,w:p.w-14,h};};
 g.nameAt=function(x,y){return this.list?this.list.find((e,i)=>!e.tick&&P.inBox(this.nameBox(i),x,y)):null;};
 g.hookAt=function(x,y){return this.keys.find((k,i)=>P.inBox(this.slot(i),x,y))||null;};
 g.names=function(c,t,live){const tk=live&&this.st==='tick';if(!this.list)return;this.list.forEach((e,i)=>{const b=this.nameBox(i),m=b.y+b.h/2,h=Math.min(22,b.h-9);
   if(e.glow>0||e.bad>0){c.globalAlpha=e.bad>0?0.35:0.5+0.35*Math.sin(t*8);R(c,b.x,b.y+1,b.w,b.h-2,e.bad>0?'#e8705a':'#ffd76a');c.globalAlpha=1;}else if(tk&&!e.tick){c.globalAlpha=0.35+0.15*Math.sin(t*4);R(c,b.x,b.y+2,b.w,b.h-4,'#ffeeb0');c.globalAlpha=1;}
   const z=18,bx=b.x+5,by=Math.round(m-z/2);step(c,bx,by,z,z,'#8a6a4a');step(c,bx+1.5,by+1.5,z-3,z-3,'#fffdf4');if(e.tick)P.tick(c,bx+3,by+2,2.1,'#2f9e68');
   c.globalAlpha=e.tick?0.55:1;for(let j=0;j<e.up.length;j++)letter(c,e.up[j],b.x+40+j*21,m-h/2,h,PEN,2.4);if(e.room){c.globalAlpha=Math.min(1,e.t==null?1:e.t)*0.8;text(c,String(e.room),b.x+b.w-20,m+0.5,20,PEN,'center','J');}c.globalAlpha=1;});};

 /* ---------- a letter is finished ---------- */
 g.judge=function(){if(!this.ink.length||!this.live()||this.st!=='write')return;const k=this.cur.up[this.i],r=this.last||read(this.ink,k);this.last=null;this.hold=null;
  if(r.ok||this.trace&&(r.dt<0.24||this.fails>2)){this.settle(k,this.ink);return;}
  if(r.sure)this.wrong(r.k);else this.unread();};
 g.settle=function(k,ink){const rt=this.rt,b=ink&&ink.length?box([].concat(...ink)):null;this.fly.push({k,i:this.i,row:this.rows.length-1,ink:b?ink:null,b:b||{x:this.big.x-30,y:this.big.y,w:60,h:this.big.h},t:0,d:b?0.38/Math.max(0.8,rt.speed()):0.3});
  const f=[523,587,659,784,880,1047][Math.min(5,this.notes++)];Sound.tone(f,0.1,'triangle',0.07);Sound.tone(f*2,0.08,'sine',0.03,null,0.04);if(this.rt.lockT>0)this.rt.lockT=0;this.goOn();};
 g.wipe=function(col){this.old={ink:this.ink,t:0.6,col};this.ink=[];};
 g.unread=function(){const rt=this.rt;this.fails++;this.wipe('#9a8a74');Sound.boing();S.toast(this,"Hmm, I can't read that.",2);if(this.fails===1)S.speak(rt,[['hugo',CANT]]);else{rt.slip();this.trace=true;this.spell(true);}this.quiet=0;this.act=0;};
 g.wrong=function(k){const rt=this.rt,u=this.cur;this.wipe('#cf4436');this.markSpell();rt.fxWrong(this.pr.x+this.pr.w-26,this.big.y+58);if(!rt.turn.missed)rt.markMiss();this.fails=0;this.trace=true;this.act=0;S.toast(this,'You wrote '+k+'. Listen again!',2.2);if(!rt.ending)S.speak(rt,[[u.voice,u.up[this.i]]],true);this.quiet=0;};

 /* ---------- a key ---------- */
 g.give=function(k,x,y){const rt=this.rt,t=rt.turn,u=this.cur;if(!this.live()||this.st!=='room')return;
  if(k.id===this.num.id){k.out=true;k.glow=0;this.fly.push({key:k,x,y,tx:this.GX+12,ty:this.T-26,t:0,d:0.28});rt.test(k.id,this.tell?rt.tested&&rt.tested[k.id]!==false&&!t.hint:true);
   if(!t.missed&&!t.hint&&!t.demo)rt.test('spell',true);rt.fxRight(this.GX+30,this.head+34);if(t.special)rt.fxHearts(this.GX,this.head+6);rt.endTurn();this.bye(THANKS);return;}
  k.sw=0.8;rt.fxWrong(x,y);if(!t.missed){if(!NUM[t.word.id])t.word=this.num;rt.markMiss();}rt.test(this.num.id,false);if(this.tell)this.keys.find(q=>q.id===this.num.id).glow=9;this.tell=true;this.no=2.4;this.act=0;this.quiet=0;
  if(!rt.ending)S.speak(rt,[['nar',S.word(k.id).t],[u.voice,NOT_MINE],[u.voice,ROOM(this.num.t)]]);};
 g.bye=function(line,by){if(!this.out){const row=this.rows[this.rows.length-1];row.room=this.num&&NUM[this.num.id];row.t=0;if(!by&&this.film&&STAR[this.cur.voice])line=STAR[this.cur.voice];}this.st='bye';this.w=0.5;this.line=by?null:line;if(by)S.toast(this,line,2.4);S.speak(this.rt,[[by||this.cur.voice,line]]);};
 /* time up: Mr Hugo finishes the line, and the right key goes to the guest */
 g.onTimeUp=function(turn){this.hold=null;this.fin.stop();
  if(this.out){const e=this.cur&&this.cur.e;if(this.cur){this.rt.test(this.num.id,this.st==='tick');if(this.st==='tick'){const w=S.word('spell');if(w){turn.word=Object.assign({},w,{draw:S.hearIcon});if(!this.rt.dir.met.some(m=>m.id==='spell'))this.rt.dir.met.push(turn.word);}}
    const k=this.keys.find(q=>q.id===this.num.id);k.out=false;k.sw=0.6;k.glow=1.4;this.desk1=false;e.tick=1;e.room=NUM[this.num.id];e.t=0;}this.rt.endTurn(turn);this.bye(LATE,'hugo');this.w=1.6;return;}if(this.st!=='room'){this.st='write';if(!NUM[turn.word.id]||turn.missed){const w=S.word('spell');if(w&&!turn.hint&&this.rt.dir.met){turn.word=Object.assign({},w,{draw:S.hearIcon});if(!this.rt.dir.met.some(m=>m.id==='spell'))this.rt.dir.met.push(turn.word);}}}
  else this.rt.test(this.num.id,false);
  this.ink=[];this.trace=false;const u=this.cur;if(u){for(let j=Math.max(0,this.i),n=0;j<u.up.length;j++)if(this.own[j]&&!this.done[j]&&!this.fly.some(f=>f.i===j&&f.row===this.rows.length-1))this.fly.push({k:u.up[j],i:j,row:this.rows.length-1,b:{x:this.big.x-30,y:this.big.y,w:60,h:this.big.h},t:-0.25*n++,d:0.4});
   const k=this.keys.find(q=>q.id===this.num.id),s=this.slot(this.keys.indexOf(k));k.glow=1.6;this.late={k,x:s.x+s.w/2,y:s.y+30,t:1.1};}
  this.rt.endTurn(turn);this.bye(LATE,'hugo');this.w=1.6;};
 g.finish=function(){this.st='over';this.cur=null;this.host=this.out?OUTEND:BYE;this.w=1.2;P.bell();S.speak(this.rt,[['hugo',this.host]]);};

 /* ================= her hand ================= */
 g.onDown=function(x,y){if(!this.live())return false;const p=this.pr;
  if(this.st==='write'&&this.own[this.i]){if(this.tiles()&&!this.rt.isAuto()){const b=this.choices().find(q=>P.inBox(q,x,y));if(b){this.pick(b.id);return true;}}
   if(this.ink.length&&P.inBox(this.tick,x,y)&&!this.rt.isAuto()){this.judge();return true;}
   if(x<p.x-6||x>p.x+p.w+6||y<p.y-6||y>p.y+p.h+8)return false;this.hold={pen:true,x,y};this.ink.push([[x,y]]);this.lift=0;this.last=null;this.quiet=0;Sound.tone(1500,0.02,'triangle',0.02);return true;}
  if(this.st==='hang'){const o=this.keySpot();if(Math.abs(x-o.x)>46||Math.abs(y-o.y)>40)return false;this.hold={hang:true,x,y,sx:x,sy:y,dx:o.x-x};this.quiet=0;Sound.pick();return true;}
  if(this.st==='tick'){const e=this.nameAt(x,y);if(!e)return false;this.tickName(e);return true;}
  if(this.st==='room'){const k=this.keyAt(x,y);if(!k)return false;const s=this.slot(this.keys.indexOf(k));this.hold={k,x,y,sx:x,sy:y,dx:s.x+s.w/2-x,t:0};Sound.pick();return true;}
  return false;};
 /* the key a guest has put on the desk */
 g.keySpot=function(){return {x:this.GX+66,y:this.T-2};};
 const inPage=(p,x,y)=>[Math.max(p.x+3,Math.min(p.x+p.w-4,x)),Math.max(p.y+3,Math.min(p.y+p.h-3,y))];
 g.onMove=function(x,y){const h=this.hold;if(!h)return;h.x=x;h.y=y;if(h.pen){const s=this.ink[this.ink.length-1];if(!s)return;const q=inPage(this.pr,x,y),e=s[s.length-1];if(Math.hypot(q[0]-e[0],q[1]-e[1])>1.6){s.push(q);h.run=(h.run||0)+1;if(h.run%9===0)Sound.tone(2300+Math.random()*300,0.015,'triangle',0.006);}}};
 g.overGuest=function(h){return h.y-S.holdY()<this.T+22&&h.x<this.rk.x-30;};
 g.onUp=function(x,y,cancel){const h=this.hold;this.hold=null;if(!h)return;h.x=x;h.y=y;if(h.pen){/* a tap is not a letter */if(this.ink.length===1&&len(this.ink[0])<8){this.ink=[];this.nudge=0.8;return;}this.lift=0.001;return;}
  if(cancel||!this.live())return;if(h.hang){const k=this.hookAt(x,y-S.holdY()*(this.rt.isAuto()?0:1))||this.hookAt(x,y);if(k)this.hang(k);else Sound.place();return;}if(this.overGuest(h)||Math.hypot(x-h.sx,y-h.sy)<9)this.give(h.k,x+h.dx,y-S.holdY());else{h.k.sw=0.5;Sound.place();}};
 g.onTap=function(x,y){if(!this.live())return true;if(x<this.rk.x&&y<this.bk.y+4)this.onHear();else if(this.st==='write'&&x<this.pr.x)this.nudge=0.8;return true;};
 /* with keys: a few letters to choose from, under the writing; they show once she uses an arrow */
 g.tiles=function(){return this.st==='write'&&this.rt.selId!=null&&L.keysHints()&&this.live();};
 g.choices=function(){const k=this.cur&&this.cur.up[this.i];if(!k)return [];const ls=(k+ALIKE[k]).split('').sort(),p=this.pr;return ls.map((q,i)=>({id:'L'+q,k:q,x:p.x+10+i*38,y:p.y+p.h-36,w:34,h:30}));};
 g.targets=function(){if(!this.live())return [];if(this.st==='hang')return this.keys.map((k,i)=>Object.assign({id:k.id},this.slot(i)));if(this.st==='tick')return this.list.map((e,i)=>Object.assign({id:'n'+i},this.nameBox(i))).filter((b,i)=>!this.list[i].tick);if(this.st==='write'&&this.own[this.i])return L.keysHints()?this.choices():[this.ink.length?Object.assign({id:'tick'},this.tick):Object.assign({id:'page'},this.pr)];
  return this.st==='room'?this.keys.map((k,i)=>Object.assign({id:k.id},this.slot(i))).filter(b=>!this.keys.find(k=>k.id===b.id).out):[];};
 g.pick=function(id){if(!this.live())return;if(this.st==='hang'){const k=this.keys.find(q=>q.id===id);if(k)this.hang(k);return;}if(this.st==='tick'){const e=this.list[+String(id).slice(1)];if(id[0]==='n'&&e)this.tickName(e);return;}if(id==='tick'){this.judge();return;}
  if(this.st==='write'&&id[0]==='L'&&this.own[this.i]&&id.length===2){this.rt.selId=null;if(id[1]===this.cur.up[this.i])this.settle(id[1],null);else{this.ink=[];this.wrong(id[1]);}if(this.st==='write'&&L.keysHints())this.rt.selId=this.choices()[0]&&this.choices()[0].id;return;}
  const i=this.keys.findIndex(k=>k.id===id);if(i>=0&&this.st==='room'){const s=this.slot(i);this.give(this.keys[i],s.x+s.w/2,s.y+20);}};
 g.onAct=function(){const t=this.targets()[0];if(t&&this.rt.selId==null)this.rt.selId=t.id;};

 g.update=function(dt){const rt=this.rt,sp=Math.max(0.85,rt.speed()),u=this.cur;S.toastStep(this,dt);if(this.w>0)this.w-=dt;if(this.no>0)this.no-=dt;if(this.nudge>0)this.nudge-=dt;
  for(const k of this.keys){if(k.back>0)k.back-=dt;if(k.sw>0)k.sw-=dt;if(k.glow>0)k.glow-=dt;}if(this.old&&(this.old.t-=dt)<=0)this.old=null;
  for(const r of this.rows)if(r.t<1&&(r.room||!r.cur))r.t=Math.min(1,r.t+dt*3);
  const want=Math.max(0,this.rows.length-this.nRows);this.scroll+=(want-this.scroll)*(1-Math.pow(0.001,dt));if(Math.abs(want-this.scroll)<0.01)this.scroll=want;
  for(const f of this.fly){f.t+=dt;if(f.t>=f.d&&!f.gone){f.gone=true;if(f.k&&f.row===this.rows.length-1)this.done[f.i]=1;if(f.key){const e=this.gone[this.gone.length-1];if(this.cur)this.cur.key=1;else if(e)e.key=1;}}}this.fly=this.fly.filter(f=>!f.gone);
  if(this.late&&(this.late.t-=dt)<=0){const l=this.late;this.late=null;l.k.out=true;this.fly.push({key:l.k,x:l.x,y:l.y,tx:this.GX+12,ty:this.T-26,t:0,d:0.45});}
  /* people */
  const go=(o,to,v)=>{o.al=Math.min(1,o.al+dt*3);const d=to-o.x,m=v*sp*dt;if(Math.abs(d)<=m){o.x=to;return true;}o.x+=Math.sign(d)*m;return false;};
  for(const e of this.gone)go(e,560,170);this.gone=this.gone.filter(e=>e.x<555);if(this.next)this.next.al=Math.min(1,this.next.al+dt*2);
  if(this.list)for(const e of this.list){if(e.bad>0)e.bad-=dt;if(e.glow>0)e.glow-=dt;if(e.t!=null&&e.t<1)e.t+=dt*3;}
  if(u){const at=this.st==='walk'&&this.host?(rt.talkT>0?go(u,u.x,1)&&false:(this.host=null)):go(u,this.GX,150),talk=rt.talkT>0;
   if(this.st==='walk'){if(at&&!talk){this.host=null;this.w=0.5;P.bell();if(this.out){this.st='hang';this.desk1=true;this.again=0;this.act=0;this.sayOut(true);}else{this.st='hello';S.speak(rt,[[u.voice,HI(u.name)]]);}}}
   else if(this.st==='hello'){if(!talk&&this.w<=0)this.goOn();}
   else if(this.st==='write'&&this.live()){
    if(!this.own[this.i]){if(!talk&&this.w<=0){this.done[this.i]=1;Sound.tone(660,0.05,'triangle',0.04);this.goOn();}}
    else{ /* her finger is up: a good letter is taken soon, one that isn't there yet gets more time */
     if(this.lift>0&&!(this.hold&&this.hold.pen)){this.lift+=dt;if(this.lift>0.42&&!this.last)this.last=read(this.ink,u.up[this.i]);if(this.lift>(this.last&&this.last.ok?0.5:1.35))this.judge();}
     if(!this.ink.length&&!talk&&!rt.isAuto()){this.quiet+=dt;if(this.quiet>5&&this.again<3){this.again++;this.spell(true);}}}}
   else if(this.st==='room'&&this.live()&&!talk&&!this.hold&&!rt.isAuto()){this.quiet+=dt;if(this.quiet>6&&this.again<2){this.again++;this.ask();}}
   else if((this.st==='hang'||this.st==='tick')&&this.live()&&!talk&&!this.hold&&!rt.isAuto()){this.quiet+=dt;if(this.quiet>6&&this.again<4){this.again++;this.sayOut();}}
   else if(this.st==='bye'&&!talk&&this.w<=0&&!this.late&&!this.fly.length){this.gone.push(u);this.cur=null;this.host=null;this.line=null;this.notes=0;this.st='gap';this.w=0.45/sp;}}
  else if(this.st==='gap'){if(this.w<=0&&!rt.ending&&(rt.dir.q.length||!rt.dir.finale||!this.gone.length))this.newGuest();}
  else if(this.st==='over'){if(this.w<=0&&!(rt.talkT>0)){this.w=99;rt.endRound();}}
  this.auto(dt);this.fin.step(dt);};
 /* the finger of the example and the checks: it really writes, and drags the key */
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.talkT>0||rt.lockT>0||this.old||this.w>0)return;const slow=rt.turn.demo;
  if(this.st==='write'&&this.own[this.i]&&!this.ink.length){this.act+=dt;if(this.act<(slow?0.5:0.25))return;let k=this.cur.up[this.i];if(this.bad==='letter'){this.bad=null;k=ALIKE[k].split('').find(q=>!TWINS.test(q+k))||k;}
   const ss=place(k,this.big.x,this.big.y,this.big.h),run=i=>{if(!ss[i]||!this.live())return;f.go(ss[i].map(p=>[p[0],p[1],0]),()=>run(i+1),slow?430:900);};run(0);}
  else if(this.st==='hang'){this.act+=dt;if(this.act<(slow?0.6:0.4))return;this.act=0;let k=this.keys.find(q=>q.id===this.num.id);if(this.bad==='key'){this.bad=null;k=this.keys.find(q=>q.id===mate(k.id));}const s=this.slot(this.keys.indexOf(k)),o=this.keySpot();f.go([[o.x,o.y,0.15],[o.x+90,o.y+20,0],[s.x+s.w/2,s.y+s.h*0.55,0.2]],null,slow?420:760);}
  else if(this.st==='tick'){this.act+=dt;if(this.act<(slow?0.6:0.4))return;this.act=0;let e=this.cur.e;if(this.bad){this.bad=null;e=this.list.find(q=>q!==e&&!q.tick)||e;}const b=this.nameBox(this.list.indexOf(e));f.go([[b.x+b.w*0.5,b.y+b.h*0.6,0.2]],null,slow?420:760);}
  else if(this.st==='room'){this.act+=dt;if(this.act<(slow?0.6:0.4))return;this.act=0;let k=this.keys.find(q=>q.id===this.num.id);if(this.bad){this.bad=null;k=this.keys.find(q=>q.id===mate(k.id));}
   const s=this.slot(this.keys.indexOf(k)),y=S.holdY();f.go([[s.x+s.w/2,s.y+s.h*0.6,0.15],[s.x-60,this.T+60,0],[this.GX+20,this.T+y-14,0.2]],null,slow?420:760);}};

 /* ================= drawing ================= */
 g.layer=function(c,name,pics,fn){const v=this.rt.vw,k=name+v.W+'|'+v.H+'|'+v.S+pics.map(p=>pic(p)?1:0).join('');let q=this.layers[name];
  if(!q||q.k!==k){const cv=document.createElement('canvas');cv.width=Math.ceil(v.W*v.S);cv.height=Math.ceil(v.H*v.S);const o=cv.getContext('2d');o.imageSmoothingEnabled=false;o.setTransform(v.S,0,0,v.S,v.l*v.S,0);fn(o,v,...pics.map(pic));q=this.layers[name]={k,cv};}
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(q.cv,0,0);c.restore();};
 const flip=(c,im,sx,sy,sw,sh,x,y,fx,fy)=>{c.save();c.translate(x+(fx?sw:0),y+(fy?sh:0));c.scale(fx?-1:1,fy?-1:1);c.drawImage(im,sx,sy,sw,sh,0,0,sw,sh);c.restore();};
 g.lobby=function(c){this.layer(c,'lobby',[A+'bg-tailor.png'],(o,v,im)=>{R(o,-v.l-1,0,v.W+2,this.T+4,'#efdcb8');if(!im)return;
  /* the wall and the door, turned round so the door is on the left; the tailor's things stay below the desk */
  const off=Math.round(Math.min(103-(this.head-12),205-this.T)),put=(x,fx)=>{flip(o,im,0,0,640,360,x,-off,fx);if(off<0)flip(o,im,0,0,640,-off,x,0,fx,true);};put(0,true);if(v.l>0)put(-640,false);if(v.W-v.l>640)put(640,false);
  const y=Math.max(this.T-30,162-off+5);const sx=this.film?-6:0;wood(o,298+sx,y,118,22,{flat:1});text(o,'GRAND HOTEL',357+sx,y+10,18,'#ffd976','center','J');});};
 g.desk=function(c){this.layer(c,'desk',[A+'shelf-shop.png',A+'bg-classroom.png',A+'cafe-counter.png'],(o,v,im,wd,cc)=>{const x0=-Math.ceil(v.l)-1,x1=x0+Math.ceil(v.W)+3,T=this.T;
  R(o,x0,T,x1-x0,v.H-T,'#9a5f3a');if(wd){for(let y=T+40,k=0;y<v.H;y+=64,k++)for(let x=-640;x<1300;x+=640)flip(o,wd,0,288,640,64,x,y,false,k%2===1);}
  o.globalAlpha=0.22;R(o,x0,T+40,x1-x0,v.H-T,'#3a1a08');o.globalAlpha=0.3;R(o,x0,T+42,x1-x0,5,'#1a0c05');o.globalAlpha=1;
  /* the shop's own painted counter: its top and its panels */
  if(im)for(let x=-371,k=1;x<1100;x+=371,k++)flip(o,im,122,217,371,45,x,T,k%2===0);o.globalAlpha=0.28;R(o,x0,T-3,x1-x0,3,'#1a0c05');o.globalAlpha=1;
  this.book(o);this.board(o,cc);});};
 g.book=function(o){const b=this.bk;o.globalAlpha=0.35;step(o,b.x+2,b.y+5,b.w,b.h+1,'#1a0c05');o.globalAlpha=1;
  /* the cover, the edges of the pages under it, then two pages that bend into the middle */
  step(o,b.x,b.y,b.w,b.h,INK);step(o,b.x+1.5,b.y+1.5,b.w-3,b.h-3,'#8f2f2a');step(o,b.x+1.5,b.y+1.5,b.w-3,2,'#c25a48');for(const x of[b.x+1.5,b.x+b.w-17.5])for(const y of[b.y+1.5,b.y+b.h-17.5]){step(o,x,y,16,16,'#a8701c');step(o,x+1,y+1,14,14,'#e8b84e');}
  const l=this.pl,r=this.pr;for(let i=0;i<4;i++){const w=l.w*2+2-i;step(o,l.x-1+i*0.5,l.y+l.h+4-i*1.3,w,2,i%2?'#d9c39a':'#f4e6c6');}
  for(const p of[l,r]){R(o,p.x,p.y,p.w,p.h+2,'#fdf5e0');const inn=p===l?p.x+p.w:p.x,d=p===l?-1:1,gr=o.createLinearGradient(inn,0,inn+d*46,0);gr.addColorStop(0,'rgba(120,80,40,0.42)');gr.addColorStop(0.12,'rgba(140,95,50,0.2)');gr.addColorStop(0.5,'rgba(160,115,70,0.07)');gr.addColorStop(1,'rgba(160,115,70,0)');o.fillStyle=gr;o.fillRect(p.x,p.y,p.w,p.h+2);
   const g2=o.createLinearGradient(0,p.y+p.h-26,0,p.y+p.h+2);g2.addColorStop(0,'rgba(190,150,90,0)');g2.addColorStop(1,'rgba(190,150,90,0.22)');o.fillStyle=g2;o.fillRect(p.x,p.y,p.w,p.h+2);R(o,p.x,p.y,p.w,1,'#fffdf4');}
  R(o,l.x+l.w-0.5,l.y,1,l.h+2,'rgba(90,55,25,0.55)');
  /* left: the list, with a red line before the rooms; right: a line to write on */
  if(this.out){for(const p of[l,r]){const e=p===r?6:0;text(o,'Name',p.x+44+e,p.y+12,14,'#a8895c');text(o,'Room',p.x+p.w-48,p.y+12,14,'#a8895c');R(o,p.x+6+e,p.y+22,p.w-18,1.5,'#c9a56a');}return;}
  text(o,'Name',l.x+12,l.y+12,14,'#a8895c');text(o,'Room',l.x+l.w-46,l.y+12,14,'#a8895c');R(o,l.x+6,l.y+22,l.w-18,1.5,'#c9a56a');R(o,l.x+l.w-54,l.y+5,1,l.h-8,'#e0a08c');
  for(let i=1;i<=this.nRows;i++)R(o,l.x+6,l.y+22+i*this.rowH,l.w-18,1,'#dccaa4');
  const q=this.big;for(const [y,dash] of[[q.y,1],[q.y+q.h/2,1],[q.y+q.h,0]]){if(!dash)R(o,r.x+14,y,r.w-26,1.5,'#d49a86');else for(let x=r.x+14;x<r.x+r.w-14;x+=9)R(o,x,y,5,1,'#e2d2ae');}};
 g.board=function(o,cc){const k=this.rk;o.globalAlpha=0.4;step(o,k.x-2,k.y+4,k.w+5,k.h+3,'#1a0c05');o.globalAlpha=1;wood(o,k.x,k.y,k.w,k.h,{flat:1});
  o.save();o.beginPath();o.rect(k.x+6,k.y+7,k.w-12,k.h-15);o.clip();R(o,k.x,k.y,k.w,k.h,'#5a2a22');if(cc)for(let y=k.y+7,j=0;y<k.y+k.h;y+=25,j++)for(let x=k.x+6,i=0;x<k.x+k.w;x+=44,i++)flip(o,cc,14,32,44,25,x,y,i%2===1,j%2===1);
  R(o,k.x+6,k.y+7,k.w-12,4,'rgba(20,8,4,0.4)');R(o,k.x+6,k.y+7,3,k.h,'rgba(20,8,4,0.3)');o.restore();};
 g.person=function(c,o,row){c.save();c.globalAlpha=Math.max(0,Math.min(1,o.al==null?1:o.al));const im=pic(sheetOf(o.who)),f=P.walkFrame(o,row||0);
  if(im){c.imageSmoothingEnabled=false;c.drawImage(im,f.fr*48,f.row*64,48,64,Math.round(o.x)-48,this.head-6-(o.hop||0),96,128);}c.restore();};
 g.draw=function(c,t){const rt=this.rt,turn=rt.turn,u=this.cur,T=this.T,live=this.live();this.lobby(c);
  c.save();c.beginPath();c.rect(-rt.vw.l,0,rt.vw.W,T+2);c.clip();if(this.next)this.person(c,this.next,2);if(!this.hs)this.hs={who:'office-man',y:0};this.hs.x=this.HX;this.person(c,this.hs,0);for(const e of this.gone)this.person(c,e,2);if(u)this.person(c,u,0);c.restore();
  if(this.film){const im=pic(A+'film-cases.png');c.save();c.beginPath();c.rect(-rt.vw.l,0,rt.vw.W,T+2);c.clip();if(im)c.drawImage(im,240,T-46);c.restore();}
  this.desk(c);if(this.film&&!this.out){const im=pic(A+'film-bouquet.png');if(im){c.globalAlpha=0.3;R(c,418,T+6,40,4,'#1a0c05');c.globalAlpha=1;c.drawImage(im,398,T-88);}}
  if(this.desk1&&u&&!(this.hold&&this.hold.hang)){const o=this.keySpot();if(live&&this.st==='hang')S.ring(c,o.x,o.y+4,18,t);key(c,o.x-14,o.y,0.8,-1.3);}
  if(u&&u.key)key(c,this.GX+30,T-6,0.62,1.3);
  if(this.out)this.names(c,t,live);
  /* the list: earlier guests, then the line she is filling in */
  const l=this.pl;c.save();c.beginPath();c.rect(l.x,l.y+23,l.w,l.h-22);c.clip();
  if(!this.out)this.rows.forEach((r,j)=>{const q0=this.cell(0,j);if(q0.y<l.y-20||q0.y>l.y+l.h+20)return;const now=j===this.rows.length-1&&r.cur&&u&&!(this.st==='gap');
   if(now){c.globalAlpha=0.5;R(c,l.x+4,q0.y-3,l.w-16,this.rowH-3,'#ffeeb0');c.globalAlpha=1;}
   for(let i=0;i<r.name.length;i++){const q=this.cell(i,j);if(!now||this.done[i])letter(c,r.name[i],q.x,q.y,q.h,PEN,2.6);
    else if(!this.own[i])letter(c,r.name[i],q.x,q.y,q.h,'#b9a37c',2.4);
    else{const on=this.st==='write'&&i>=this.i&&i<this.said;R(c,q.x-9,q.y+q.h+1,18,on?3:1.5,on?(i===this.i&&Math.sin(t*7)<-0.2?'#ffdf7a':'#e39a1c'):'#c2aa7c');}}
   if(r.room){c.globalAlpha=r.t;text(c,String(r.room),l.x+l.w-29,q0.y+q0.h/2+0.5,24,PEN,'center','J');c.globalAlpha=1;}});c.restore();
  if(!this.out)this.page(c,t,live);this.hooks(c,t,live);
  /* letters on their way to the line, a key on its way to the guest */
  for(const f of this.fly){if(f.t<0)continue;const e=Math.min(1,f.t/f.d),s=e*e*(3-2*e);if(f.key){key(c,f.x+(f.tx-f.x)*s,f.y+(f.ty-f.y)*s-Math.sin(e*3.14)*18,1-0.35*s,s*0.8);continue;}
   const q=this.cell(f.i,f.row),h=f.b.h+(q.h-f.b.h)*s,x=f.b.x+f.b.w/2+(q.x-f.b.x-f.b.w/2)*s,y=f.b.y+(q.y-f.b.y)*s-Math.sin(e*3.14)*14;
   if(f.ink){c.save();c.globalAlpha=Math.max(0,1-e*1.5);c.translate(x,y);c.scale(h/Math.max(20,f.b.h),h/Math.max(20,f.b.h));c.translate(-f.b.x-f.b.w/2,-f.b.y);this.strokes(c,f.ink,PEN);c.restore();}
   c.globalAlpha=f.ink?Math.min(1,e*1.6):Math.min(1,f.t*5);letter(c,f.k,x,y,h,PEN,2.6+(1-s)*4.4);c.globalAlpha=1;}
  /* what people say */
  const bx=this.GX+36,by=this.head+2;if(u&&this.st!=='walk'&&this.st!=='gap'&&!this.host){let s=null,show=true,p=this.st==='bye'?null:S.left(rt);
   if(this.st==='hello')s='Hello! My name is\u2026';else if(this.st==='write'){s=u.up.slice(this.i,this.said).split('').join(', ');show=!!turn.demo;}else if(this.st==='room'){if(this.no>0&&rt.talkT>1){s=NOT_MINE;p=null;}else{s=ROOM(this.num.t);show=rt.written(turn)||this.tell;}}else if(this.st==='bye')s=this.line;
   if(this.st==='hang'){s=ROOMO(this.num.t);show=rt.written(turn)||this.tell;}else if(this.st==='tick'){if(this.no>0&&rt.talkT>1.2){s=NOT_ME;p=null;}else{s=u.up.split('').join(', ');show=!!turn.demo||this.tell;}}
   if(s)S.beside(c,rt,{x:bx,y:by,lines:this.st==='hang'&&show?[{s:KEYIN},{s}]:[{s}],shown:show,p});}
  if(this.host)S.beside(c,rt,{x:this.HX+30,y:by,lines:[{s:this.host}],shown:true});
  /* the key in her hand, and where it goes */
  const h=this.hold;if(h&&h.hang){const y=h.y-S.holdY()*(rt.isAuto()?0:1),k=this.hookAt(h.x,y);if(k){const b=this.slot(this.keys.indexOf(k));S.ring(c,b.x+b.w/2,b.y+b.h*0.55,22,t,'#7fe0b0');}key(c,h.x+h.dx*0.3,y-14,1,Math.sin(t*9)*0.06);}
  if(h&&h.k){const over=this.overGuest(h),y=h.y-S.holdY()*(rt.isAuto()?0:1);if(u)S.ring(c,this.GX+30,T-2,16+(over?5:0),t,over?'#7fe0b0':GOLD);key(c,h.x+h.dx*0.3,y-14,1,Math.sin(t*9)*0.06);plate(c,String(h.k.n),h.x+h.dx*0.3+30,y-18,{z:20,h:22,flat:1,fill:GOLD,foot:'#d99a1c'});}
  S.toastDraw(c,this,this.big.x,T-11);this.fin.draw(c);};
 g.strokes=function(c,ink,col){c.save();c.lineCap=c.lineJoin='round';c.strokeStyle=col;c.lineWidth=7;for(const s of ink)if(s.length)path(c,s.length<2?[s[0],[s[0][0]+0.1,s[0][1]]]:s);c.restore();};
 /* the right page: a letter to trace, her ink, the tick */
 g.page=function(c,t,live){const q=this.big,p=this.pr,rt=this.rt,on=live&&this.st==='write'&&this.own[this.i],r=rt.isAuto();if(!live||this.st!=='write'){if(this.old)this.fade(c);if(live&&this.st==='room'&&!r){c.globalAlpha=0.75+0.25*Math.sin(t*3);text(c,'Now give the guest',q.x,q.y+q.h*0.5+13,15,'#b08a52','center');text(c,'the right key.',q.x,q.y+q.h*0.5+31,15,'#b08a52','center');c.globalAlpha=1;}return;}
  if(on&&this.trace){letter(c,this.cur.up[this.i],q.x,q.y,q.h,'#f1dba6',13);letter(c,this.cur.up[this.i],q.x,q.y,q.h,'#d9b566',1.5);}
  if(this.old)this.fade(c);if(!on)return;
  if(!this.ink.length&&!this.trace&&!this.old&&!r){const k=this.nudge>0?1:0.75+0.25*Math.sin(t*3);c.globalAlpha=k;const two=this.said-this.i>1;text(c,two?'Write the two letters,':'Write the letter',q.x,q.y+q.h*0.5+13,15,'#b08a52','center');text(c,two?'one by one.':'you hear.',q.x,q.y+q.h*0.5+31,15,'#b08a52','center');c.globalAlpha=1;}
  this.strokes(c,this.ink,PEN);
  if(this.tiles())for(const b of this.choices()){panel(c,b.x,b.y,b.w,b.h,'#fff4dc',{flat:1});text(c,b.k,b.x+b.w/2,b.y+b.h/2-1,18,INK,'center');}
  else if(this.ink.length&&!r){const b=this.tick;panel(c,b.x,b.y,b.w,b.h,P.TEAL,{lip:'#8fdcc0',foot:'#1c5c49'});P.tick(c,b.x+b.w/2-8,b.y+b.h/2-8,2.4);}};
 g.fade=function(c){const o=this.old;c.save();c.globalAlpha=Math.min(1,o.t*2.2);c.translate(o.col==='#cf4436'?Math.sin(o.t*50)*3*o.t:0,0);this.strokes(c,o.ink,o.col);c.restore();};
 /* the key board: a number, a hook, a key */
 g.hooks=function(c,t,live){const room=live&&(this.st==='room'||this.st==='hang'),k=this.rk;if(room){c.globalAlpha=0.55+0.35*Math.sin(t*5);c.strokeStyle=GOLD;c.lineWidth=3;c.strokeRect(k.x+1.5,k.y+1.5,k.w-3,k.h-4);c.lineWidth=1;c.globalAlpha=1;}
  this.keys.forEach((q,i)=>{const s=this.slot(i),x=Math.round(s.x+s.w/2),z=Math.min(1,(s.h-27)/46),y=s.y+Math.max(3,(s.h-26-50*z)*0.5),held=this.hold&&this.hold.k===q;
   if(q.glow>0){c.globalAlpha=0.55+0.4*Math.sin(t*8);step(c,s.x+3,s.y+2,s.w-6,s.h-4,'#ffd76a');c.globalAlpha=1;}
   R(c,x-3,y+20,6,5,INK);R(c,x-2,y+20,4,4,'#ffe08a');
   if(!q.out&&!held)key(c,x,y+20+(q.back>0?-q.back*20:0),z*0.92,(q.sw>0?Math.sin(q.sw*22)*q.sw*0.6:0));
   panel(c,x-21,y,42,21,q.out&&!this.out?'#c9a56a':GOLD,{foot:q.out&&!this.out?'#a17f48':'#d99a1c',lip:'#fff0b8',flat:1});text(c,String(q.n),x,y+9.5,22,INK,'center','J');});
  if(live&&!room&&this.st!=='bye'&&!this.out){c.globalAlpha=0.14;step(c,k.x,k.y,k.w,k.h,'#1a0c05');c.globalAlpha=1;}};
 /* what the top bar counts: guests, by their suitcase tag */
 g.countPic=(c,x,y)=>{key(c,x+9,y,0.44,0);};
 /* every line this game can say, for the voice builder (tools/minigame-lines.js) */
 g.allLines=function(){const out=[];for(const v in VOICES){const V=VOICES[v],ks={};V.names.forEach(n=>{out.push([v,HI(n[0])]);n[0].toUpperCase().split('').forEach(k=>{ks[k]=1;});});Object.keys(ks).sort().forEach(k=>out.push([v,k]));
   V.rooms.forEach(p=>PAIRS[p].forEach(id=>{const w=S.word(id);if(w)out.push([v,ROOM(w.t)]);}));out.push([v,THANKS],[v,NOT_MINE]);}
  /* the film crew, in and out */
  const spell=n=>n.toUpperCase().split('');for(const v in STAR){const V=FILM[v],ks={};V.names.forEach(n=>{out.push([v,HI(n[0])]);spell(n[0]).forEach(k=>{ks[k]=1;});});Object.keys(ks).sort().forEach(k=>out.push([v,k]));V.rooms.forEach(p=>PAIRS[p].forEach(id=>{const w=S.word(id);if(w)out.push([v,ROOM(w.t)]);}));out.push([v,STAR[v]],[v,NOT_MINE]);}
  for(const v of OUT){FILM[v].rooms.forEach(p=>PAIRS[p].forEach(id=>{const w=S.word(id);if(w)out.push([v,ROOMO(w.t)]);}));[KEYIN,NOT_ME,OUTBYE].forEach(s=>out.push([v,s]));}
  out.push(['nar',NAME]);[OUTINTRO,OUTEND].forEach(s=>out.push(['hugo',s]));
  Object.keys(NUM).forEach(id=>{const w=S.word(id);if(w)out.push(['nar',w.t]);});[INTRO,CANT,LATE,BYE].forEach(s=>out.push(['hugo',s]));return out;};
 return g;
});
})();
