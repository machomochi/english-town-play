/* EnglishTown mini-game: Then and Now (September, Kite Hill, 2003). Granny Tao has a box of old photographs. She puts one beside today's view of
   the same place, and Chloe finds what is different and says it: "There was a road here. Now there is a train."
   How it plays: two pictures in the album, the old brown one on the left, today on the right. She taps something that is different, in either of
   them. A red pencil goes round it on both, and she makes the sentence: was or were, is or are. When it is right, the old thing shows for a moment
   in today's picture and goes, and Granny Tao remembers something about it. Six differences, then one last word from Granny Tao.
     - The clock is the shadow of a cloud: it moves over both pictures. Too late in the search: Granny Tao points at one herself, and that costs
       nothing. Too late in the sentence: a heart, and the sentence is shown.
     - A tap on a wrong place costs nothing. A wrong word costs a heart and shows the pair (is, was), never the sentence.
     - On Kite Hill the old pine and the flat stone are the same in both pictures.
   Levels: 1 was or were, one of three; 2 both words, from four; 3 the old sentence word by word, with two words too many.
   Six places, one after the other: a new one each time she plays (the hill comes fifth, her dad's house last).
   Pictures: the old ones are kh-then-<place>.png (tools/draft/september/thennow_art.py); today is bg-kh-<place>.png with people and things put on
   it here. Needs minigames.js, parts.js and stage.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,INK,GOLD}=P;
const W='assets/world/',H='assets/characters/',TAO='khtao',NAME={khtao:'Granny Tao',her:'Chloe'};
const clamp=(k,a,b)=>Math.max(a,Math.min(b,k)),ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k);},mix=(a,b,k)=>a+(b-a)*k;
const PW=300,PH=169,K=PW/640;

/* ================= the six places =================
   o: before the search, z: the last words. d: the differences: a, the old sentence (| between its parts, the second part is the word asked for;
   ~ holds words together); b, today's sentence; m, what Granny Tao remembers; t and n, where it is in the old picture and in today's (640 x 360).
   same: what did not change. */
const T={
 halt:{o:[[TAO,'This is my old photo of the station. I was ten.'],['her','Where is the station?'],[TAO,'There was no station! Look at both pictures.']],
  d:[{a:'There|was|a road|here',b:'Now there|is|a train',m:'The old cart was slow. But the cow was never late.',t:[218,222,380,132],n:[40,300,520,56]},
   {a:'There|were|two baskets|here',b:'Now there|is|a bench',m:"I sat on my mother's eggs. Only one time.",t:[284,156,130,84],n:[298,162,108,78]},
   {a:'There|were|two big trees|here',b:'Now there|is|a signal',m:'Those trees never told a train to stop.',t:[476,0,164,214],n:[552,22,80,246]},
   {a:'There|were|chickens|here',b:'Now there|are|oranges',m:'They heard the first train. We found them on the hill.',t:[420,164,62,60],n:[418,190,68,52]},
   {a:'There|was|a farmer\'s~house|here',b:'Now there|is|a station',m:'He wanted a quiet house. Then the train came.',t:[12,12,256,232],n:[14,34,254,198]},
   {a:'There|were|bags of~rice|here',b:'Now there|is|only straw',m:'The mice ate the rice. They left us the bags.',t:[480,160,70,52],n:[476,138,64,70]}],
  z:[['her','Where did the first train go?'],[TAO,'To the city. We all said goodbye. It came back at six.']]},
 street:{o:[[TAO,'This is Market Street. There was no market then.'],['her','What did you buy?'],[TAO,'Nothing. We had ducks.']],
  d:[{a:'There|was|one small house|here',b:'Now there|is|a noodle shop',m:'A woman made noodles there every night. Nobody slept.',t:[326,96,130,120],n:[300,66,150,148]},
   {a:'There|were|six ducks|here',b:'Now there|is|a bicycle',m:'The ducks were slow, too. But they had no bell.',t:[18,254,212,96],n:[18,250,130,90]},
   {a:'There|was|a big tree|here',b:'Now there|are|oranges and kites',m:'I fell out of that tree twice. It was a good tree.',t:[424,110,192,232],n:[402,132,238,210]},
   {a:'There|was|one lantern|here',b:'Now there|are|lights in every house',m:'The wind loved that lantern. We walked into a lot of walls.',t:[116,60,54,182],n:[102,62,42,176]},
   {a:'There|was|a well|here',b:'Now there|is|a tofu shop',m:'My shoe fell into that well. I never eat the tofu.',t:[0,106,118,128],n:[0,72,116,140]},
   {a:'There|were|three orange~trees|here',b:'Now there|is|a house',m:'We ate the oranges. Then we ate the green ones, too.',t:[130,106,178,106],n:[132,80,152,132]}],
  same:[[246,0,130,92],[486,70,154,60]],z:[['her','Did you like the street then?'],[TAO,'I like it now. The noodles are very good.']]},
 school:{o:[[TAO,'This is my school. I am the girl in the photo.'],['her','Who was the boy?'],[TAO,'My brother. He always came late.']],
  d:[{a:'The school|was|very small',b:'Now it|is|big',m:'One room, one teacher, one book. We all read the same page.',t:[304,96,160,134],n:[228,16,314,214]},
   {a:'This tree|was|small',b:'Now it|is|very big',m:'I gave it water every day. It never said thank you.',t:[38,194,100,120],n:[0,78,180,236]},
   {a:'There|were|only~two children',b:'Now there|are|a lot of children',m:'The teacher always knew who did it.',t:[294,232,120,108],n:[252,228,218,118]},
   {a:'There|was|a buffalo|here',b:'Now there|is|a bicycle',m:'The teacher came to school on it. It ate my homework.',t:[536,180,98,62],n:[556,194,74,46]},
   {a:'The teacher|was|an old man',b:'Now she|is|a young woman',m:'He slept in every class. We were very quiet.',t:[204,214,62,120],n:[204,214,58,120]},
   {a:'There|were|cabbages|here',b:'Now there|are|flowers',m:'We took one home every Friday. My mother loved school.',t:[472,264,130,68],n:[466,242,142,94]}],
  same:[[168,200,56,42]],z:[['her','Were you a good student?'],[TAO,'I was number one! There were only two of us.']]},
 square:{o:[[TAO,'This is the square. That big tree was old then, too.'],['her','And the stone table?'],[TAO,'It was there. We did our homework on it.']],
  d:[{a:'There|were|a lot~of trees|here',b:'Now there|is|a tall house',m:'The birds were angry for a year.',t:[96,56,220,142],n:[158,12,150,180]},
   {a:'They|were|two little boys',b:'Now they|are|two old men',m:"It's the same game. They never finished it.",t:[208,178,182,86],n:[204,150,186,114]},
   {a:'There|was|a well|here',b:'Now there|is|a film every week',m:'Before the films, we sat here and looked at the well.',t:[28,214,130,128],n:[10,204,176,134]},
   {a:'There|was|one lantern|here',b:'Now there|are|seven lanterns',m:'One year the wind took it. We ate our mooncakes in the dark.',t:[70,34,46,48],n:[0,8,182,52]},
   {a:'There|were|ducks|here',b:'Now there|is|a television',m:'The ducks were on every evening, too.',t:[334,272,142,80],n:[362,240,78,112]},
   {a:'There|was|a lot~of hay|here',b:'Now there|is|a house',m:'My brother jumped into it from the tree. We looked for him all day.',t:[0,98,132,104],n:[0,60,132,130]}],
  same:[[366,0,274,326]],z:[['her','Who wins the game?'],[TAO,'Nobody. They both fall asleep.']]},
 hill:{o:[[TAO,'This is Kite Hill. The tree was there, and the stone was there.'],['her','They look the same.'],[TAO,'They are. Look at the other things.']],
  d:[{a:'There|was|only~one house',b:'Now there|are|two houses',m:'My uncle saw the second one. "Look," he said, "a city!"',t:[0,238,80,76],n:[0,232,178,80]},
   {a:'There|was|one kite|in~the sky',b:'Now there|are|five kites',m:'That one was mine. Ask the kite man about the others.',t:[170,60,52,80],n:[24,14,362,136]},
   {a:'You|were|six',b:'Now you|are|sixty-six',m:'My hair was black. My mouth was the same.',t:[312,248,60,104],n:[312,236,64,116]},
   {a:'There|were|no steps|here',b:'Now there|are|steps',m:'Up was easy. We came down on our trousers.',t:[402,284,72,70],n:[402,284,72,70]},
   {a:'There|were|two buffaloes|here',b:'Now there|is|a fence',m:"They ate my father's hat. Then he made the fence.",t:[94,230,198,84],n:[98,260,196,54]},
   {a:'There|was|only~grass|here',b:'Now there|are|orange trees',m:'A bird dropped one orange there. Nobody said thank you.',t:[500,214,140,88],n:[500,184,140,120]}],
  same:[[396,14,172,194],[322,196,112,34]],z:[['her','Who took the photo?'],[TAO,'My father. He said "Don\'t move!" to the buffaloes.']]},
 step:{o:[[TAO,"This is the kite man's house, a long time ago."],['her','Is he in the photo?'],[TAO,'Yes, he is. He was very small.']],
  d:[{a:'There|was|one room|here',b:'Now there|are|three rooms',m:'Seven people slept in it. Eight, with the pig.',t:[6,64,256,176],n:[0,22,282,200]},
   {a:'There|was|bamboo|here',b:'Now there|is|a wall',m:'That boy cut it all for his kites.',t:[270,34,370,146],n:[286,34,354,108]},
   {a:'He|was|a little boy',b:'Now he|is|a dad',m:'His kite broke my window. He still says sorry.',t:[224,236,54,102],n:[218,220,64,118]},
   {a:'There|were|shirts|here',b:'Now there|are|kites',m:'His mother looked for those shirts. They were in the sky.',t:[300,182,244,102],n:[300,176,244,116]},
   {a:'There|were|big jars|here',b:'Now there|is|a chair',m:'There was old cabbage in the jars. The whole lane knew.',t:[500,230,140,94],n:[570,238,58,84]},
   {a:'There|was|an old~cart|here',b:'Now there|is|a bicycle',m:'His father took him to school in it. He waved like a king.',t:[12,240,198,116],n:[46,268,128,86]}],
  z:[['her','Was he a good boy?'],[TAO,'No. He was a happy boy.']]}};
const ORDER=['halt','street','school','square','hill','step'];
const SAY={find:['What is different? Tap it.','And what else is different?','Look again. What is different?','Good. What else?','There is one more.'],ask:['What was here then?','And here?','What about this one?','Look at the old photo.'],
 no:['Hmm, no. Look at both pictures.','No, not that one.','Look again, slowly.'],same:'That was always there.',help:'Look here.'};
const PAIR={was:'is',were:'are',is:'was',are:'were'},NEAR={was:['were','is'],were:['was','are']};
const plain=s=>s.replace(/[|~]/g,' ')+'.',verb=s=>s.split('|')[1];

let nth=-1;/* the practice page: one place after the other */
function next(){/* on from the number of times she has played it */if(nth<0){try{const q=ET.S().games.thennow;nth=(q&&q.n|0)%ORDER.length;}catch(e){nth=0;}}const id=ORDER[nth];nth=(nth+1)%ORDER.length;return id;}
function place(ctx,o){if(o&&T[o.spot])return o.spot;if(ctx&&T[ctx.spot])return ctx.spot;if(window.PRACTICE)return next();
 try{const s=window.ET&&ET.S&&ET.S(),q=s&&s.games&&s.games.thennow;return ORDER[(q&&q.n|0)%ORDER.length];}catch(e){return ORDER[0];}}
const entry=id=>{const w=S.word(id),e=Object.assign({},w||{id,t:id});if(e.pic!==true)e.draw=S.hearIcon;return e;};
const canvas=(w,h)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;return cv;};

/* ================= today: people and things on the painted place, in its own 640 x 360 ================= */
const TINT={};
function tinted(src,col){const im=pic(src);if(!im||!col)return im;const k=src+col;if(TINT[k])return TINT[k];const cv=canvas(im.width,im.height),c=cv.getContext('2d');c.drawImage(im,0,0);c.globalCompositeOperation='source-atop';c.fillStyle=col;c.fillRect(0,0,cv.width,cv.height);return TINT[k]=cv;}
/* a thing: x its middle, y the line it stands on, k its size, a = [sx,sy,sw,sh] a part of it */
function thing(c,src,x,y,k,o){o=o||{};const im=tinted(src,o.tint);if(!im)return;const a=o.a||[0,0,im.width,im.height],w=a[2]*k,h=a[3]*k;if(o.sh)S.blob(c,x,y-2,w*0.42,0.26);c.imageSmoothingEnabled=false;c.save();c.translate(x,y);if(o.flip)c.scale(-1,1);if(o.r)c.rotate(o.r);c.drawImage(im,a[0],a[1],a[2],a[3],-w/2,-h,w,h);c.restore();}
/* a person, twice as large; sit: on a stool, the length of the legs left out */
function man(c,id,x,y,o){o=o||{};const im=tinted(H+'char-'+id+'-walk.png',o.tint);if(!im)return;const k=o.k||2,sy=(o.row||0)*64,fx=(o.fr||0)*48;S.blob(c,x,y-2,17*k/1.4,0.26);c.imageSmoothingEnabled=false;y-=o.hop||0;
 if(o.sit){c.drawImage(im,fx,sy+56,48,7,x-24*k,y-7*k,48*k,7*k);c.drawImage(im,fx,sy,48,47,x-24*k,y-(47+5)*k,48*k,47*k);}else c.drawImage(im,fx,sy,48,64,x-24*k,y-63*k,48*k,64*k);}
const KITES=[[20,21,27,52],[50,21,27,52],[80,21,27,52],[107,21,27,52]],DUSKY='rgba(46,22,60,0.38)';
const NOW={
 halt(c,t,g){if(g.train!=null){const x=mix(1240,-1240,g.train);thing(c,W+'kh-prop-train.png',x,346,1.55,{a:[0,0,757,110]});}},
 street(){},
 school(c,t){thing(c,W+'june-prop-planter.png',536,334,2,{sh:1});man(c,'kh-chen',232,332,{fr:0});
  ['kh-kid1','kh-girl','kh-kid3','kh-yi','kh-kid2'].forEach((id,i)=>{const h=Math.max(0,Math.sin(t*3.1+i*1.9));man(c,id,280+i*41,334+(i%2)*9,{hop:h>0.72?(h-0.72)*46:0,row:(Math.floor(t*0.5+i*0.7)%4===0)?1+i%2:0});});},
 square(c,t){const L0=W+'kh-prop-lantern-line.png';thing(c,L0,82,56,1,{});thing(c,W+'kh-prop-film-sheet.png',98,338,1,{sh:1});
  man(c,'kh-chess',224,264,{row:2,sit:1});man(c,'kh-tea',368,266,{row:1,sit:1});thing(c,W+'kh-prop-stool.png',402,350,2,{sh:1});thing(c,W+'prop-kh-tubetv.png',402,322,2);
  c.fillStyle='rgba(210,240,255,'+(0.18+0.14*Math.sin(t*17)*Math.sin(t*5))+')';c.fillRect(380,282,28,22);},
 hill(c,t){for(let i=0;i<6;i++)thing(c,W+'kh-prop-fence.png',114+i*32,312-i*4,1,{});thing(c,W+'kh-prop-orange-tree.png',546,284,1,{sh:1});thing(c,W+'kh-prop-orange-tree.png',604,302,1,{sh:1});man(c,'kh-tao',344,350);
  [[62,96],[130,142],[206,84],[288,136],[352,82]].forEach(([x,y],i)=>{const X=x+Math.sin(t*0.9+i*2)*7,Y=y+Math.cos(t*1.2+i*1.7)*5,r=Math.sin(t*1.1+i)*0.14;if(i<4)thing(c,W+'kh-prop-kite-line.png',X,Y,1.5,{a:KITES[i],r});else thing(c,W+'prop-kh-kite.png',X,Y,1.7,{r});});},
 step(c,t){thing(c,W+'kh-prop-kite-line.png',424,330,2,{tint:DUSKY});thing(c,W+'prop-kh-bicycle.png',110,352,2,{tint:DUSKY,sh:1});man(c,'kh-dad',250,338,{tint:'rgba(70,24,40,0.2)'});}};
/* what today's extra pictures need */
const NEED={halt:['kh-prop-train'],street:[],school:['june-prop-planter'],square:['kh-prop-lantern-line','kh-prop-film-sheet','kh-prop-stool','prop-kh-tubetv'],hill:['kh-prop-fence','kh-prop-orange-tree','kh-prop-kite-line','prop-kh-kite'],step:['kh-prop-kite-line','prop-kh-bicycle']};
const WHO={school:['kh-chen','kh-kid1','kh-girl','kh-kid3','kh-yi','kh-kid2'],square:['kh-chess','kh-tea'],hill:['kh-tao'],step:['kh-dad']};

/* ================= the game ================= */
MiniGames.titles.thennow='Then and Now';
MiniGames.register('thennow',function(){
 const g={rulebook:true,controls:'tap',outro:true,view:{minH:288},voice:TAO,capX:320,clock:[0,24,20,17],cfg:{warm:1,rush:5},minWords:1,maxWords:4,title:'THEN AND NOW',
  card:{face:H+'face-kh-tao.png',host:'Granny Tao',goal:'I have old photos of this town. What was here then? Find it and say it.'}};
 g.makeWords=function(list,ctx,opts){this.level=clamp((opts&&opts.level)|0||1,1,3);this.id=place(ctx,opts);this.fresh=true;return ['was','were'].map(entry);};
 g.init=function(rt){
  this.rt=rt;this.fin=new S.Finger(this);if(!this.fresh)this.id=window.PRACTICE?next():ORDER[(ORDER.indexOf(this.id)+1)%ORDER.length];this.fresh=false;this.st=T[this.id];this.old=W+'kh-then-'+this.id+'.png';this.new=W+'bg-kh-'+this.id+'.png';
  rt.dir.q=this.st.d.map((d,i)=>{const demo=!i&&rt.watch&&rt.round===1;return {word:entry('was'),phase:demo?'show':i<2?'warm':'rush',demo,i};});rt.dir.finale=true;
  this.ph='open';this.script=null;this.talk=null;this.found=[];this.cur=null;this.tiles=[];this.put=[];this.pair=null;this.sun=1;this.w=0;this.act=0;this.bad=0;this.hop={};this.train=null;this.turnNo=0;this.glow=null;this.fade=0;this.ink=0;
  S.preload([this.old,this.new,W+'bg-kh-room.png'].concat((NEED[this.id]||[]).map(n=>W+n+'.png'),(WHO[this.id]||[]).map(n=>H+'char-'+n+'-walk.png'),S.hostPics('kh-tao'),S.hostPics('kh-her')));
  this.onView(rt.vw);if(rt.state==='play')this.start();};
 g.begin=function(){if(!this.script&&this.ph==='open')this.start();};
 g.start=function(){this.lines(this.st.o,()=>this.look());};
 g.onView=function(v){const fl=Math.round(v.H-v.bot),top=v.top||0;this.fl=fl;this.rb={x:8,y:fl-45,w:624,h:41};const spare=Math.max(0,this.rb.y-35-(45+top+PH));this.py=Math.round(45+top+spare*0.42);this.X=[14,326];if(this.tiles.length)this.lay();};

 /* ---------- lines, one after the other; a tap goes on ---------- */
 g.lines=function(list,done){this.script={list:list.slice(),done};this.line();};
 g.line=function(){const q=this.script;if(!q)return;const l=q.list.shift();if(!l){this.script=null;this.talk=null;q.done();return;}
  this.talk={who:l[0],s:l[1],t:0,len:(1.05+l[1].length*0.05)/Math.max(0.8,Math.min(1.3,this.rt.speed()))};this.hop[l[0]]=0.35;S.speak(this.rt,[[l[0]==='her'?'nar':l[0],l[1]]]);};

 /* ---------- what is different? ---------- */
 g.left=function(){return this.st.d.filter(d=>this.found.indexOf(d)<0);};
 g.look=function(){const rt=this.rt,d=rt.dir;if(rt.ending)return;d.q=d.q.filter(t=>t.phase!=='again');if(!this.left().length||!d.q.length){this.close();return;}
  const t=rt.nextTurn();if(!t)return;this.ph='look';this.cur=null;this.act=0;this.bad=0;this.pair=null;this.tiles=[];this.put=[];this.glow=null;const n=this.found.length;this.prompt={who:TAO,s:n===5?SAY.find[4]:n===0?SAY.find[0]:SAY.find[1+(n%3)]};S.speak(rt,[[TAO,this.prompt.s]]);};
 g.find=function(d,late){const rt=this.rt,t=rt.turn;if(!t)return;this.cur=d;this.ink=0;this.glow=null;this.late=late;const v=verb(d.a);t.word=entry(v);if(!late){rt.fxRight(this.X[0]+(d.t[0]+d.t[2]/2)*K,this.py+(d.t[1]+d.t[3]/2)*K);rt.combo=Math.max(0,rt.combo-1);}
  const cl=t.clock;if(cl){const base=[0,13,17,28][this.level]/Math.max(0.6,rt.speed());cl.t=cl.max=base;}
  this.ph='say';this.act=0;this.bad=0;this.need=[v,verb(d.b)];this.got=[];const ask=late?SAY.help:SAY.ask[this.turnNo++%SAY.ask.length];this.prompt={who:TAO,s:ask};S.speak(rt,[[TAO,ask]]);
  if(this.level===3){this.need=d.a.replace(/\|/g,' ').split(' ').map(s=>s.replace(/~/g,' '));const odd=NEAR[v].slice(0,2);this.put=[];this.tiles=shuffle(this.need.map(s=>({s,ok:1})).concat(odd.map(s=>({s,odd:1})))).map((o,i)=>Object.assign(o,{id:'c'+i}));}
  else if(this.level===2)this.tiles=shuffle(['was','were','is','are']).map((s,i)=>({id:'w'+i,s}));else this.tiles=shuffle([v].concat(NEAR[v])).map((s,i)=>({id:'w'+i,s}));
  this.lay();};
 g.lay=function(){const c=this.rt.c,z=this.level===3?15:17,n=this.tiles.length;c.save();let sum=-6;for(const t of this.tiles){t.z=z;t.w=Math.max(this.level===3?34:58,textW(c,t.s,z)+(this.level===3?16:24));t.h=30;sum+=t.w+6;}c.restore();const k=Math.min(1,472/sum);let x=320-Math.min(472,sum)/2;for(const t of this.tiles){t.w*=k;t.x=x;t.y=this.rb.y-34;x+=t.w+6*k;if(t.a==null)t.a=0;}};
 g.wrong=function(x,y,v){const rt=this.rt;this.bad++;rt.fxWrong(x,y);rt.markMiss();this.showPair(v);};
 g.showPair=function(v){this.pair={a:PAIR[v],b:v,t:3};};
 g.right=function(){/* the whole of it: she says both sentences, and the old thing comes and goes in today's picture */
  const rt=this.rt,d=this.cur,t=rt.turn;rt.fxRight(320,this.rb.y+8);if(t&&t.demo)rt.combo=0;rt.endTurn(t);this.pay();};
 g.pay=function(){const d=this.cur;this.tiles=this.tiles.filter(q=>q.fly);this.pair=null;this.found.push(d);this.ph='pay';this.fade=2.2;if(this.id==='halt'&&d===this.st.d[0])this.train=0;
  this.lines([['her',plain(d.a)+' '+plain(d.b)],[TAO,d.m]],()=>{this.cur=null;this.look();});};
 g.close=function(){this.ph='close';this.cur=null;this.tiles=[];this.lines(this.st.z,()=>{this.ph='end';this.rt.endRound();});};

 g.onHint=function(){const rt=this.rt,t=rt.turn;if(!t||t.done)return;if(this.ph==='look'){rt.hint();this.glow={d:pick(this.left()),t:2.6};}else if(this.ph==='say'){rt.hint();this.showPair(this.level===2?this.need[this.got.length]:verb(this.cur.a));}};
 g.onHear=function(){const rt=this.rt;if((this.ph==='look'||this.ph==='say')&&this.prompt)S.speak(rt,[[TAO,this.prompt.s]],true);else if(this.talk)S.speak(rt,[[this.talk.who==='her'?'nar':this.talk.who,this.talk.s]],true);};
 g.onTimeUp=function(t){const rt=this.rt;if(this.fin.busy())this.fin.stop();rt.endTurn(t);if(rt.failed)return;if(!this.cur){this.cur=this.left()[0];}this.tiles=[];this.pay();};

 /* ---------- her finger ---------- */
 g.live=function(){const t=this.rt.turn;return (this.ph==='look'||this.ph==='say')&&!!t&&!t.done&&!this.rt.ending;};
 g.box=function(r,s,id){const w=Math.max(28,r[2]*K),h=Math.max(28,r[3]*K);return {id,x:this.X[s]+(r[0]+r[2]/2)*K-w/2,y:this.py+(r[1]+r[3]/2)*K-h/2,w,h};};
 g.targets=function(){if(!this.live())return [];
  if(this.ph==='look'){const o=[];this.st.d.forEach((d,i)=>{if(this.found.indexOf(d)>=0)return;o.push(this.box(d.t,0,'t'+i),this.box(d.n,1,'n'+i));});(this.st.same||[]).forEach((r,i)=>{o.push(this.box(r,0,'s'+i),this.box(r,1,'S'+i));});return o;}
  const o=this.tiles.filter(t=>!t.used&&!t.gone&&!t.fly).map(t=>({id:t.id,x:t.x,y:t.y,w:t.w,h:t.h}));if(this.level===3)this.put.forEach(p=>{if(p.bx)o.push({id:p.id,x:p.bx.x,y:p.bx.y,w:p.bx.w,h:p.bx.h});});return o;};
 g.slip=function(x,y,s){const rt=this.rt;if(rt.lockT>0)return;rt.slip&&rt.slip();Sound.pop();this.puff={x,y,t:0.5};this.prompt={who:TAO,s};S.speak(rt,[[TAO,s]]);};
 g.pick=function(id){
  if(!this.live())return;const rt=this.rt,k=id[0],n=+id.slice(1);
  if(this.ph==='look'){if(k==='t'||k==='n'){const d=this.st.d[n];if(d&&this.found.indexOf(d)<0)this.find(d);}else if(this.st.same&&this.st.same[n]){const b=this.box(this.st.same[n],k==='s'?0:1);this.slip(b.x+b.w/2,b.y+b.h/2,SAY.same);}return;}
  const p=this.tiles.find(q=>q.id===id);if(!p||p.gone||p.fly)return;
  if(this.level===3){Sound.pick();if(p.used){p.used=false;this.put=this.put.filter(q=>q!==p);return;}p.used=true;p.bx=null;this.put.push(p);if(this.put.length>=this.need.length)this.check();return;}
  const want=this.need[this.got.length];if(p.s!==want){p.gone=0.5;this.wrong(p.x+p.w/2,p.y+32,want);if(this.level===2){/* it may be the word for the other half: it comes back */const s=p.s;if(this.need.indexOf(s)>=0)this.tiles.push({id:'r'+Math.floor(Math.random()*1e6),s,back:1});this.lay();}return;}
  p.fly=0.01;p.fx=p.x;p.fy=p.y;this.got.push(p.s);if(this.got.length<(this.level===2?2:1)){Sound.tone(523,0.12,'triangle',0.07);return;}this.right();};
 g.check=function(){
  const got=this.put.map(p=>p.s);if(got.every((s,i)=>s===this.need[i])){this.right();return;}
  const rt=this.rt,odd=this.put.find(p=>p.odd),i=this.put.findIndex((p,k)=>p.s!==this.need[k]);this.bad++;rt.fxWrong(320,this.rb.y+8);rt.markMiss();if(rt.failed)return;if(odd){this.showPair(verb(this.cur.a));odd.gone=0.01;}
  this.put.slice(i).forEach(p=>{p.used=false;});this.put=this.put.slice(0,i);this.lay();};
 g.onDown=function(x,y){
  if(this.live()){
   if(this.ph==='say'){const t=this.rt.targetAt(x,y);if(t){this.pick(t.id);return true;}return false;}
   for(let s=0;s<2;s++){const u=(x-this.X[s])/K,v=(y-this.py)/K;if(u<-8||v<-8||u>648||v>368)continue;
    /* the smallest thing under the finger; a finger is wide, so a little beside it counts */
    let best=null;const see=(r,id)=>{const m=r[2]*r[3]<9000?16:6;if(u>=r[0]-m&&u<=r[0]+r[2]+m&&v>=r[1]-m&&v<=r[1]+r[3]+m&&(!best||r[2]*r[3]<best.a))best={id,a:r[2]*r[3]};};
    this.st.d.forEach((d,i)=>see(s?d.n:d.t,(s?'n':'t')+i));(this.st.same||[]).forEach((r,i)=>see(r,(s?'S':'s')+i));
    if(best&&(best.id[0]==='t'||best.id[0]==='n')&&this.found.indexOf(this.st.d[+best.id.slice(1)])>=0){Sound.pop();return true;}
    if(best)this.pick(best.id);else this.slip(x,y,pick(SAY.no));return true;}
   return false;}
  if(this.script&&this.talk&&this.talk.t>0.4){this.talk.t=99;this.rt.talkT=0;this.fade=0;return true;}return false;};
 g.onUp=function(){};g.onAct=function(){this.onDown(-99,-99);};

 /* ================= time ================= */
 g.update=function(dt){
  const rt=this.rt,D=rt.dir;/* a missed word has its next question already: was and were come back all the time */if(D.q.some(t=>t.phase==='again'))D.q=D.q.filter(t=>t.phase!=='again');this.w+=dt;for(const k in this.hop)if(this.hop[k]>0)this.hop[k]-=dt;if(this.pair&&(this.pair.t-=dt)<=0)this.pair=null;if(this.glow&&(this.glow.t-=dt)<=0)this.glow=null;if(this.puff&&(this.puff.t-=dt)<=0)this.puff=null;if(this.fade>0)this.fade-=dt;this.ink=Math.min(1,this.ink+dt*2.4);
  if(this.train!=null&&(this.train+=dt*0.34)>1)this.train=null;
  const lf=this.live()?S.left(rt):null;this.sun+=((lf==null?1:lf)-this.sun)*Math.min(1,dt*(lf==null?2.5:8));
  for(const t of this.tiles){t.a=Math.min(1,(t.a||0)+dt*4);if(t.fly)t.fly+=dt*3.4;if(t.gone>0)t.gone-=dt;}this.tiles=this.tiles.filter(t=>!(t.fly>1)&&!(t.gone<=0));
  /* nothing found, and the shadow is over it all: Granny Tao points at one */
  if(this.ph==='look'&&this.live()&&!rt.turn.demo){const cl=rt.turn.clock;if(cl&&cl.t<0.3)this.find(pick(this.left()),true);}
  if(this.talk){this.talk.t+=dt;if(this.script&&this.talk.t>=this.talk.len&&!(rt.talkT>0)&&!rt.ending)this.line();}
  this.auto(dt);this.fin.step(dt);};
 g.auto=function(dt){
  const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.lockT>0||rt.talkT>0)return;this.act+=dt;if(this.act<(rt.turn.demo?1.2:0.5))return;this.act=0;const slip=rt.auto&&rt.err&&!rt.turn.demo&&Math.random()<rt.err;let x,y;
  if(this.ph==='look'){const d=this.left()[0],s=rt.turn.demo?0:Math.random()<0.5?0:1,b=this.box(s?d.n:d.t,s);x=b.x+b.w/2;y=b.y+b.h/2;if(slip){x=this.X[s]+PW/2;y=this.py+10;}
   else{/* a point of it that nothing smaller covers */const all=this.st.d.map(q=>s?q.n:q.t).concat(this.st.same||[]),me=s?d.n:d.t;for(let i=0;i<40;i++){const u=me[0]+me[2]*(i?Math.random():0.5),v=me[1]+me[3]*(i?Math.random():0.5);if(!all.some(r=>r!==me&&r[2]*r[3]<me[2]*me[3]&&u>r[0]-17&&u<r[0]+r[2]+17&&v>r[1]-17&&v<r[1]+r[3]+17)){x=this.X[s]+u*K;y=this.py+v*K;break;}}}}
  else{const free=this.tiles.filter(p=>!p.used&&!p.gone&&!p.fly);let t=null;if(free.length)t=slip?pick(free):this.level===3?free.find(p=>p.s===this.need[this.put.length]):free.find(p=>p.s===this.need[this.got.length]);if(!t)return;x=t.x+t.w/2;y=t.y+t.h/2;}
  f.go([[x,y+2,0.1]],null,rt.turn.demo?240:700);};

 /* ================= the picture ================= */
 g.countPic=(c,x,y)=>{R(c,x+2,y+3,17,16,INK);R(c,x+3,y+4,15,14,'#fdf6e3');R(c,x+5,y+6,11,8,'#a9784a');R(c,x+5,y+11,11,3,'#6e4726');R(c,x+7,y+8,4,4,'#f0d9ac');};
 /* one photograph in its white border, with paper corners */
 g.photo=function(c,s,t){
  const x=this.X[s],y=this.py,im=pic(s?this.new:this.old);R(c,x-5,y-5,PW+10,PH+11,'rgba(60,34,18,0.28)');R(c,x-4,y-4,PW+8,PH+8,s?'#ffffff':'#f6e6c4');
  c.save();c.beginPath();c.rect(x,y,PW,PH);c.clip();if(im){c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,x,y,PW,PW*im.height/im.width);}else R(c,x,y,PW,PH,s?'#bcd3c0':'#c79c68');
  c.translate(x,y);c.scale(K,K);if(s)NOW[this.id](c,t,this);
  /* the old thing comes back into today's picture, and goes */
  if(s&&this.fade>0&&this.cur&&this.ph==='pay'){const o=pic(this.old),d=this.cur,r=d.t,n=d.n,a=clamp((this.fade-0.35)/0.9,0,1);if(o&&a>0){const cv=this.ghost(o,r);c.globalAlpha=a;c.imageSmoothingEnabled=true;c.drawImage(cv,r[0]-24,r[1]-24);c.globalAlpha=1;}}
  c.restore();};
 g.ghost=function(im,r){const k=this.id+r.join();if(this._gh&&this._gh.k===k)return this._gh.cv;const w=r[2]+48,h=r[3]+48,cv=canvas(w,h),c=cv.getContext('2d');c.drawImage(im,r[0]-24,r[1]-24,w,h,0,0,w,h);c.globalCompositeOperation='destination-in';for(const [x0,y0,x1,y1] of [[0,0,w,0],[0,0,0,h]]){const q=c.createLinearGradient(x0,y0,x1,y1),e=Math.min(0.45,26/(x1||y1));q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(e,'#000');q.addColorStop(1-e,'#000');q.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=q;c.fillRect(0,0,w,h);}this._gh={k,cv};return cv;};
 /* the shadow of a cloud over both pictures: it comes in from the right while she looks */
 g.cloud=function(c,t){if(this.sun>0.985)return;const k=1-this.sun,say=this.ph==='say';for(let s=0;s<2;s++){const x=this.X[s],y=this.py;c.save();c.beginPath();c.rect(x,y,PW,PH);c.clip();const front=x+PW-k*(PW+60)+Math.sin(t*0.8)*3;c.fillStyle='rgba(24,26,58,'+(say?0.36:0.6)+')';c.beginPath();c.moveTo(x+PW+80,y-20);c.lineTo(front+30,y-20);for(let i=0;i<5;i++){const cy=y+10+i*38;c.arc(front+34+(i%2)*10,cy,27+(i%3)*4,-Math.PI/2,Math.PI/2,true);}c.lineTo(x+PW+80,y+PH+30);c.closePath();c.fill();c.restore();}};
 /* a red pencil round it, drawn by hand */
 g.ring=function(c,r,s,k,o){const b=this.box(r,s),x=clamp(b.x+b.w/2,this.X[s],this.X[s]+PW),y=b.y+b.h/2,a=Math.min(b.w/2+7,PW/2),e=Math.min(b.h/2+6,PH/2);c.save();c.globalAlpha=o.a;c.strokeStyle=o.col;c.lineWidth=o.w;c.lineCap='round';c.beginPath();const n=40,m=Math.round(n*1.08*k);for(let i=0;i<=m;i++){const q=-2.2+i/n*Math.PI*2,w=1+Math.sin(q*3+x)*0.018+i/n*0.03,X=clamp(x+Math.cos(q)*a*w,this.X[s]-3,this.X[s]+PW+3),Y=clamp(y+Math.sin(q)*e*w,this.py-3,this.py+PH+3);if(i)c.lineTo(X,Y);else c.moveTo(X,Y);}c.stroke();c.restore();};
 g.tick=function(c,r,s){const b=this.box(r,s),x=clamp(b.x+b.w/2,this.X[s]+9,this.X[s]+PW-9),y=clamp(b.y+b.h/2,this.py+9,this.py+PH-9);step(c,x-8,y-8,16,16,INK);step(c,x-7,y-7,14,14,'#2f9e68');c.strokeStyle='#fff';c.lineWidth=2.4;c.lineCap='round';c.beginPath();c.moveTo(x-3.5,y+0.5);c.lineTo(x-1,y+3);c.lineTo(x+4,y-3);c.stroke();};
 g.tape=function(c,s,str,col){const x=this.X[s]+PW/2,y=this.py-1;c.save();c.translate(x,y);c.rotate(s?0.02:-0.025);R(c,-31,-9,62,18,'rgba(60,34,18,0.25)');R(c,-32,-10,62,18,col);text(c,str,-1,-0.5,15,s?'#fff':'#4a2c16','center','J');c.restore();};
 g.album=function(c){const y=this.py-13,h=PH+27;step(c,1,y-3,638,h+7,INK);step(c,2,y-2,636,h+5,'#6b2f2a');step(c,5,y,630,h,'#f3e2c0');R(c,318,y,4,h,'#d8bd90');R(c,314,y,4,h,'#e8d3aa');R(c,322,y,4,h,'#e8d3aa');};
 g.tile=function(c,p,t){if(p.used||p.a<=0)return;let x=p.x,y=p.y+(1-ease(p.a))*14,a=p.a;if(p.fly){const k=ease(p.fly),q=(this.gaps&&this.gaps[p.s===this.need[0]?0:1])||{x:320,y:this.rb.y};x=mix(p.fx,q.x,k);y=mix(p.fy,q.y-3,k)-Math.sin(k*3.14)*16;}if(p.gone){a*=p.gone*2;y+=(0.5-p.gone)*22;}
  c.globalAlpha=clamp(a,0,1);const good=this.bad>1&&(this.level===3?p.s===this.need[this.put.length]&&!p.odd:p.s===this.need[this.got.length]);panel(c,x,y,p.w,p.h-2,good?'#fff0a0':'#fffbe8',{line:good?'#c9740c':INK});text(c,p.s,x+p.w/2,y+p.h/2-2,p.z,INK,'center');c.globalAlpha=1;};
 g.tab=function(c,who,y,h){const s=NAME[who],z=s.length>8?14:16,w=88;step(c,this.rb.x+4,y,w,h,INK);step(c,this.rb.x+5,y+1,w-2,h-2,who===TAO?'#4c5a86':'#8a5a86');text(c,s,this.rb.x+4+w/2,y+h/2,z,'#fff','center');};
 g.wrap=function(c,s,w){for(const z of [17,16,15,14]){const ls=[''];for(const q of s.split(' ')){const u=ls[ls.length-1],n=u?u+' '+q:q;if(textW(c,n,z)>w&&u)ls.push(q);else ls[ls.length-1]=n;}if(ls.length===1||z<=15&&ls.length===2||z===14)return {z,ls};}};
 g.ribbon=function(c,t){
  const r=this.rb,x=r.x+100,w=r.w-112;let who=null,s='';if(this.ph==='end')return;if(this.talk&&this.script){who=this.talk.who;s=this.talk.s;}else if(this.ph==='look'&&this.prompt){who=this.prompt.who;s=this.prompt.s;}
  if(this.ph==='say'){this.gaps=[];const d=this.cur;
   if(this.level===3){panel(c,r.x,r.y-2,r.w,r.h+4,'#fff7e2');this.tab(c,TAO,r.y+1,17);text(c,this.prompt.s,x,r.y+9,14,'#5a5a72');this.tab(c,'her',r.y+20,19);let X=x;this.put.forEach(p=>{const z=15,W1=textW(c,p.s,z)+12;step(c,X,r.y+19,W1,20,INK);step(c,X+1,r.y+20,W1-2,18,'#ffe9a8');text(c,p.s,X+W1/2,r.y+29,z,INK,'center');p.bx={x:X,y:r.y+16,w:Math.max(26,W1),h:27};X+=W1+3;});for(let i=this.put.length;i<this.need.length;i++){R(c,X+2,r.y+37,26,2,'#a08a6c');X+=32;}return;}
   panel(c,r.x,r.y,r.w,r.h,'#fff7e2');this.tab(c,'her',r.y+4,r.h-10);const pa=d.a.split('|').map(q=>q.replace(/~/g,' ')),pb=d.b.split('|'),parts=[[pa[0]+' ',INK],0,[' '+pa.slice(2).join(' ')+'. ',INK],[pb[0]+' ',this.level===2?INK:'#9c8a70'],this.level===2?1:[pb[1],'#9c8a70'],[' '+pb[2]+'.',this.level===2?INK:'#9c8a70']];
   let z=17;const gw=i=>Math.max(50,textW(c,this.need[i],z)+14),len=()=>parts.reduce((a,p)=>a+(typeof p==='number'?gw(p):textW(c,p[0],z)),0);while(z>14&&len()>w)z--;let X=x;const Y=r.y+r.h/2-1;
   for(const p of parts){if(typeof p==='number'){const W1=gw(p),v=this.tiles.some(q=>q.fly&&q.s===this.got[p])?null:this.got[p],now=p===this.got.length;this.gaps[p]={x:X,y:Y-11};step(c,X,Y-11,W1,21,now?INK:v?'#d9a83a':'#b7a585');step(c,X+1.5,Y-9.5,W1-3,18,v?'#ffe08a':'#fff');if(v)text(c,v,X+W1/2,Y,z,'#7a2f12','center');else for(let i=0;i<3;i++)R(c,X+W1/2-9+i*8,Y,3,3,now&&Math.floor(t*3)%3===i?'#c9740c':'#cbb894');X+=W1;}else{text(c,p[0],X,Y,z,p[1]);X+=textW(c,p[0],z);}}return;}
  if(!who)return;panel(c,r.x,r.y,r.w,r.h,'#fff7e2');this.tab(c,who,r.y+4,r.h-10);const q=this.wrap(c,s,w-14);q.ls.forEach((l,i)=>text(c,l,x,r.y+r.h/2-1+(i-(q.ls.length-1)/2)*18,q.z,INK));if(this.rt.speaking>0)P.speaker(c,r.x+r.w-18,r.y+6,true,t);};
 g.pairDraw=function(c){const p=this.pair;if(!p)return;const z=18,a=textW(c,p.a,z),b=textW(c,p.b,z),w=a+b+64,x=Math.round(320-w/2),y=this.rb.y-(this.rb.y-this.py-PH>70?84:80);c.globalAlpha=Math.min(1,p.t*3);panel(c,x,y,w,32,GOLD,{foot:'#d99a1c',lip:'#fff0b8'});text(c,p.a,x+14,y+14.5,z,'#7a5a1c');const X=x+14+a+9;R(c,X,y+13,14,3,INK);R(c,X+10,y+10,3,9,INK);R(c,X+13,y+12,3,5,INK);text(c,p.b,X+26,y+14.5,z,'#8a1f22');c.globalAlpha=1;};
 /* the two of them over the album, one at each end */
 g.people=function(c,t){const say=this.talk&&this.script?this.talk.who:null,room=this.rb.y-this.py-PH,k=room>70?2:1.4,y=this.rb.y+(room>150?18:room>70?46:46);for(const [id,who,x] of [['kh-tao',TAO,36],['kh-her','her',604]]){const h=this.hop[who]>0?Math.sin(this.hop[who]*9)*3:0,o={t};if(say===who)o.talk=1;else o.row=who===TAO?2:1;S.host(c,id,x,y-Math.max(0,h)+Math.sin(t*1.8+x)*0.6,k,o);}};
 g.draw=function(c,t){
  S.back(this,c,W+'bg-kh-room.png');this.album(c);this.photo(c,0,t);this.photo(c,1,t);this.cloud(c,t);this.tape(c,0,'THEN','#e6c98e');this.tape(c,1,'NOW','#3f8f73');
  for(const d of this.found)if(d!==this.cur){this.tick(c,d.t,0);this.tick(c,d.n,1);}
  if(this.glow){const a=0.55+0.45*Math.sin(t*9);this.ring(c,this.glow.d.t,0,1,{a,col:'#ffd23f',w:4});this.ring(c,this.glow.d.n,1,1,{a,col:'#ffd23f',w:4});}
  if(this.cur){const k=this.ink;for(let s=0;s<2;s++){this.ring(c,s?this.cur.n:this.cur.t,s,k,{a:0.9,col:'#fff4dc',w:5.5});this.ring(c,s?this.cur.n:this.cur.t,s,k,{a:1,col:'#d8352f',w:3});}}
  if(this.puff){c.globalAlpha=this.puff.t*1.6;c.strokeStyle='#fff';c.lineWidth=2.5;c.beginPath();c.arc(this.puff.x,this.puff.y,8+(0.5-this.puff.t)*26,0,7);c.stroke();c.globalAlpha=1;}
  this.people(c,t);this.ribbon(c,t);for(const p of this.tiles)this.tile(c,p,t);this.pairDraw(c);this.fin.draw(c);};

 /* every line anybody can say here, with its voice, for the recordings and for reading */
 g.allLines=function(){const o=[],seen={},add=(v,s)=>{const k=v+'|'+s;if(!seen[k]){seen[k]=1;o.push([v,s]);}};for(const id of ORDER){const q=T[id];q.o.forEach(l=>add(l[0]==='her'?'nar':l[0],l[1]));q.d.forEach(d=>{add('nar',plain(d.a)+' '+plain(d.b));add(TAO,d.m);});q.z.forEach(l=>add(l[0]==='her'?'nar':l[0],l[1]));}
  SAY.find.concat(SAY.ask,SAY.no,[SAY.same,SAY.help]).forEach(s=>add(TAO,s));return o;};
 g.spots=T;
 return g;});
})();
