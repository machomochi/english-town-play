/* EnglishTown mini-game: Kite Workshop (September, Kite Hill, 2003). Early morning in the family's yard. Dad makes a kite and talks about it,
   and Chloe makes the same one after him with her finger.
   How it plays: Dad says what he did ("I didn't glue it yet. I bent the bamboo."). She picks the thing he used from the table, and then she does it:
   she cuts along the line with sparks at the knife, bends the bamboo until it clicks, winds the string round the sticks, dabs on the glue, rubs the
   colour in, and runs her finger down the tail so that the bows pop on. In between somebody has lost his place: "Did you glue it?" "What did we do
   first?" She says what is true of the kite on the table. At the end she lets go, it lifts off over the wall, and it leans after her
   finger in the wind.
     - The wrong thing from the table is an English mistake: a heart, and the pair (tie, tied). A shaky cut costs only time.
     - Six kites: the blue one, Lao Yi's fish, the cabbage bag, the moon, the farmer's bird and the red kite. Every one is cut, made and painted in its
       own order, with its own lines. In town the day says which one (10 blue, 14 the bag, 16 the moon, 19 the bird, 25 the red kite).
   Levels: 1 one step at a time, the names on the things, one of three answers; 2 two steps at a time, not always in the order he did them, and answers in
   pieces; 3 three steps at a time, his words close after she has read them, and answers word by word.
   The name tag, the ribbon and the answer sheet are MiniGames.khAnswer, in stallday.js. Needs minigames.js, parts.js, stage.js and stallday.js first.
   Plain script, offline. Nothing here touches the page while it loads. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage||!MiniGames.khAnswer)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,K=MiniGames.khAnswer,{pick,shuffle,Sound,pic,rnd}=L,{R,step,text,textW,panel,INK}=P;
const W='assets/world/',H='assets/characters/',BG=W+'bg-kh-yard.png';
const DAD='khdad',GIRL='khgirl',YI='khyi',HIM='bf';
const clamp=(k,a,b)=>Math.max(a,Math.min(b,k)),ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k);},mix=(a,b,k)=>a+(b-a)*k,cap=s=>s[0].toUpperCase()+s.slice(1);
Object.assign(K.V,{bent:['bend','bent',['bended','bend','bends'],'then'],tied:['tie','tied',['tie','ties','was tie'],'string'],glued:['glue','glued',['glue','glues','was glue'],'then']});

/* ---------------- the six steps ---------------- */
/* did: the question, no and yes; do: how she says it with words she knows [question word, pieces]; pair: the verb of the hint; word: the word it tests */
const STEP={cut:{did:'cut the paper',past:'cut the paper',say:['do','cut','the paper'],pair:'cut',word:'cut',tool:'knife'},paint:{did:'paint it',past:'painted it {c}',say:['do','painted','it {c}'],pair:'painted',word:'paint',tool:'{c}'},
 bamboo:{did:'bend the bamboo',past:'bent the bamboo',say:['use','used','the bamboo'],pair:'bent',word:'then',tool:'bamboo'},tie:{did:'tie the sticks',past:'tied the sticks',say:['use','used','the string'],pair:'tied',word:'string',tool:'string'},
 glue:{did:'glue it',past:'glued the paper',say:['use','used','the glue'],pair:'glued',word:'then',tool:'glue'},tail:{did:'make the tail',past:'made the tail',say:['do','made','the tail'],pair:'made',word:'made',tool:'tail'}};
const POTS={blue:['#5b80a8','#87a5bd'],orange:['#e8781c','#f49b46'],green:['#4f8a3a','#7fb45a'],yellow:['#eab22c','#ffdc6e'],black:['#2b2733','#4a4456'],red:['#b5242c','#dc3c40'],white:['#d9d0bc','#fffaf0']};
const TOOLNAME={knife:'knife',bamboo:'bamboo',string:'string',glue:'glue',tail:'tail'};

/* ---------------- the kites ----------------
   col the colour · day · poly its shape on a 92 x 76 sheet · spine [top, bottom], bow [left, right, middle height, end height] · order of the steps ·
   o how it opens · say Dad's sentence for each step (level 1) · q the question about the story [who asks, question, answer in pieces, verb, a wrong last piece] · z how it ends */
const ring=(cx,cy,r,f)=>{const o=[];for(let i=0;i<40;i++){const a=-Math.PI/2+i*Math.PI/20,q=r+(f?f(a):0);o.push([cx+Math.cos(a)*q,cy+Math.sin(a)*q]);}return o;};
const KITES={
 plain:{name:'The blue kite',col:'blue',day:10,poly:[[46,2],[84,28],[46,74],[8,28]],spine:[3,72],bow:[11,81,24,29],order:['cut','paint','bamboo','tie','glue','tail'],
  o:[[DAD,'Two more hands! Good morning, Miss.'],[DAD,'Yesterday I sold seven kites. One fell in the soup.']],
  say:{cut:'First I cut the paper. My knife knows the way.',paint:'Then I painted it blue. The sky likes blue.',bamboo:"I didn't glue it yet. I bent the bamboo.",tie:'Then I tied the sticks. One, two, three times.',glue:'Then I glued the paper. I glued my shirt, too.',tail:'Last, I made the tail. No tail, no dance.'},
  q:[GIRL,'Big Sister! What fell in the soup?','A kite|fell|in the soup','fell','in the tea'],z:[[HIM,"It's flying! We made that!"],[DAD,'She made that, Box Man. You held the table.']]},
 fish:{name:"Lao Yi's fish",col:'orange',day:12,poly:[[4,38],[10,25],[22,15],[38,12],[54,18],[66,29],[88,12],[82,38],[88,64],[66,47],[54,58],[38,64],[22,61],[10,51]],spine:[14,62],bow:[8,70,35,39],order:['cut','bamboo','tie','glue','paint','tail'],
  o:[[YI,'Mine!'],[DAD,'Lao Yi wanted a cat. I made her a fish.']],
  say:{cut:'First I cut the paper. A fish has a fat middle.',bamboo:"I didn't paint it yet. I bent the bamboo.",tie:'Then I tied the sticks. The fish held still.',glue:'Then I glued the paper. Lao Yi ate some glue.',paint:'She wanted a green fish. I painted it orange.',tail:"Last, I made the tail. Don't bite it, Lao Yi."},
  q:[HIM,'What did Lao Yi want?','She|wanted|a cat','wanted','a fish'],z:[[YI,'Down, fish!'],[DAD,"It's not a dog, Lao Yi."]]},
 bag:{name:'The cabbage bag',col:'green',day:14,poly:[[24,5],[68,5],[88,38],[68,71],[24,71],[4,38]],spine:[6,70],bow:[7,85,33,38],order:['bamboo','tie','cut','glue','paint','tail'],paper:'bag',
  o:[[DAD,'Forty kites, and no more paper! But I found a bag.'],[HIM,'It says CABBAGE on it.']],
  say:{bamboo:"First I bent the bamboo. It didn't want to.",tie:'Then I tied the sticks. I used my teeth, too.',cut:'Then I cut the paper bag. Goodbye, bag!',glue:"I didn't paint it yet. I glued the paper.",paint:'Then I painted it green. A cabbage is green.',tail:"Last, I made the tail. Now it's a kite."},
  q:[GIRL,'What did Dad find, Big Sister?','He|found|a bag','found','a cabbage'],z:[[HIM,'There is a cabbage in the sky.'],[DAD,"Don't tell my wife. She counts them."]]},
 moon:{name:'The moon',col:'yellow',day:16,poly:ring(46,38,35),spine:[4,72],bow:[13,79,34,39],order:['paint','cut','bamboo','tie','glue','tail'],
  o:[[GIRL,'Dad! The moon is late!'],[DAD,'I saw a small one last night. We can make a big one.']],
  say:{paint:'First I painted it yellow. All of it!',cut:"I didn't glue it yet. I cut the paper, round and round.",bamboo:'Then I bent the bamboo. It sang a little.',tie:'Then I tied the sticks. The moon was very quiet.',glue:'Then I glued the paper. I ate a cake, too.',tail:'Last, I made the tail. The other moon lost its tail.'},
  q:[GIRL,'What did Dad see last night?','He|saw|a small moon','saw','a big moon'],z:[[GIRL,'Now there are two moons!'],[DAD,'This one is ours. The other one is for everybody.']]},
 bird:{name:"The farmer's bird",col:'black',day:19,poly:[[46,8],[55,16],[60,26],[90,10],[84,36],[62,48],[54,60],[58,73],[46,66],[34,73],[38,60],[30,48],[8,36],[2,10],[32,26],[37,16]],spine:[10,66],bow:[8,84,34,27],order:['bamboo','tie','paint','cut','glue','tail'],
  o:[[DAD,'The birds ate fifty oranges yesterday.'],[DAD,'The farmer wants a big bird. With an angry face.']],
  say:{bamboo:'First I bent the bamboo. This bird has long arms.',tie:'Then I tied the sticks. This bird is strong.',paint:"I didn't cut it yet. I painted it black.",cut:'Then I cut the paper. Look at those wings!',glue:'Then I glued the paper. The bird said nothing.',tail:'Last, I made the tail. A chicken helped me.'},
  q:[HIM,'What did the birds eat?','They|ate|fifty oranges','ate','fifty eggs'],z:[[HIM,'All the birds are leaving!'],[DAD,'Look at the farmer. He ran, too.']]},
 red:{name:'The red kite',col:'red',day:25,poly:[[46,2],[84,28],[46,74],[8,28]],spine:[3,72],bow:[11,81,24,29],order:['cut','glue','bamboo','tie','paint','tail'],patch:{hole:[33,44],r:9,at:[80,62]},
  o:[[DAD,'The wind was strong yesterday. My kite met a tree.'],[DAD,'My wife said, "Make a new one." I said no.']],
  say:{cut:'First I cut the paper. Only a small piece.',glue:'Then I glued the paper. Right on the hole.',bamboo:"I didn't paint it yet. I bent some new bamboo.",tie:'Then I tied the sticks. Hello, new friends!',paint:'Then I painted it red. Where is the hole now?',tail:'Last, I made the tail. It was cold without one.'},
  q:[HIM,'What happened to the red kite?','It|met|a tree','met','a bird'],z:[[GIRL,"It's flying! It's flying!"],[DAD,'Of course. It knows the way. ...Thank you, Miss.']]}};
const ORDER=['plain','fish','bag','moon','bird','red'];
/* what Dad says when a step is done, and when the wrong thing comes off the table */
const QUIP={cut:['Slowly... slowly... Good!','Straight like a noodle.'],paint:['Your nose is {c}, too.','More! Kites are hungry.'],bamboo:['Click! That is a good sound.','You see? It listens to you.'],tie:['Good. Now they are married.','Nice and tight, Miss.'],glue:["Don't touch it. ...I touched it.",'Good. It sticks!'],tail:['Look at that tail!','It wants to dance.']};
const NOPE={cut:'I CUT it, Miss. What cuts?',paint:'I painted it {C}, Miss.',bamboo:'I BENT it. What can you bend?',tie:'I TIED them. What do you tie with?',glue:'I GLUED it, Miss.',tail:'I made the TAIL, Miss.'};
const NOTSO=['Hm? Look at the kite.','Really? Look again.'],NOSTORY=['Really? Think again.','Hm? Are you sure?'],FORM=['Hm? Say that again.','Almost, Miss. Listen.'],YES={did:["Oh! Then I'm not lost.",'Good. I was asleep for a minute.','Ah. Thank you.'],what:['Yes! You remembered!','Good. Box Man, did you hear that?'],story:['Yes!','You heard everything!']},LATE=['This one, Miss.','I have it. Look.'];
const GAGS=[[[HIM,'I tied my shoe to the table.'],[DAD,'Good. Now the table can walk.']],[[HIM,'Is this the top?'],[DAD,"That's the bottom, Box Man."]],[[HIM,'There is glue on my nose.'],[DAD,"Then don't smell the kite."]],[[HIM,'My kite is ready!'],[DAD,'That is a hat. Put it on.']],
 [[DAD,'Yesterday I made forty kites.'],[HIM,'Forty?'],[DAD,'Four. They were very good.']],[[DAD,'My wife bought this string. She counted it.'],[HIM,'Can you count string?'],[DAD,'She can.']]];
const HEART=[[DAD,'You cut very well, Miss. Who showed you?'],['her','My dad did.'],[DAD,'He did a good job.']];
const GO=[[DAD,'Hold the string, Miss.'],[DAD,'Here comes the wind. ...Let go!']];

/* ---------------- Dad's words for two or three steps ---------------- */
const past=(s,q)=>(q.patch&&s==='cut'?'cut a small piece':STEP[s].past.replace('{c}',q.col));
const PAIR=[(a,b)=>['I '+a+'.','Then I '+b+'.'],(a,b)=>['I '+b+'.','But before that, I '+a+'.'],(a,b)=>['Before I '+b+', I '+a+'.']];
const TRIO=[(a,b,c)=>['I '+a+', and then I '+b+'.','After that, I '+c+'.'],(a,b,c)=>['I '+b+', and then I '+c+'.','But before that, I '+a+'.'],(a,b,c)=>['Before I '+b+', I '+a+'.','Then I '+c+'.']];
/* the second time it is only "it": I cut the paper. Then I glued it. */
const told=(q,list,form)=>{if(list.length===1)return [q.say[list[0]]];let n=0;return (list.length===2?PAIR:TRIO)[form](...list.map(s=>past(s,q))).map(s=>s.replace(/the paper/g,m=>n++?'it':m));};
const chunk=(a,n)=>{const o=[];for(let i=0;i<a.length;i+=n)o.push(a.slice(i,i+n));return o;};

/* ================= pixels: a kite is drawn on a small sheet and shown two or two and a half times as big ================= */
const SW=92,SH=76,OX=18,OY=6,LW=134,LH=94;
const canvas=(w,h)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;return cv;};
const inside=(poly,x,y)=>{let r=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [a,b]=poly[i],[c,d]=poly[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)r=!r;}return r;};
function raster(f,col,edge){const cv=canvas(SW,SH),c=cv.getContext('2d'),g=[];for(let y=0;y<SH;y++){g.push([]);for(let x=0;x<SW;x++)g[y].push(f(x+0.5,y+0.5));}
 for(let y=0;y<SH;y++)for(let x=0;x<SW;x++)if(g[y][x]){const e=edge&&(!x||!y||x===SW-1||y===SH-1||!g[y][x-1]||!g[y][x+1]||!g[y-1][x]||!g[y+1][x]);c.fillStyle=e?INK:col(x,y);c.fillRect(x,y,1,1);}return cv;}
const L5={C:'011100100100011',A:'111101111101101',B:'110101110101110',G:'011100101101011',E:'111100111100111'};
const word=(x,y)=>{/* CABBAGE, printed two pixels to a dot */const lf=x<46,X=Math.floor((x-(lf?20:49))/2),Y=Math.floor((y-43)/2);if(X<0||Y<0||Y>4)return false;const l=(lf?'CAB':'BAGE')[Math.floor(X/4)];return !!l&&X%4<3&&L5[l][Y*3+X%4]==='1';};
const disc=(x,y,a,b,r)=>(x-a)*(x-a)+(y-b)*(y-b)<=r*r;
/* the painted side of each kite */
const PAINT={
 plain:(x,y)=>y>17&&y<21?'#f4ecd6':x<46?'#87a5bd':'#5b80a0',
 fish:(x,y)=>disc(x,y,21,32,2.2)?'#241a20':disc(x,y,21,32,5.5)?'#fffaf0':x>30&&x<33&&Math.abs(y-38)<16?'#a84a10':x>40&&x<46||x>54&&x<59?'#fff0d0':x>66&&(y-38)%7===0?'#c25c12':y<38?'#f49b46':'#e8781c',
 bag:(x,y)=>word(x,y)?'#2c4f20':disc(x,y,35,28,2.6)||disc(x,y,57,28,2.6)?'#1f3418':y>33&&y<36&&Math.abs(x-46)<7-(y===34?0:2)?'#1f3418':Math.abs((x-46)*(y-70))%97<9&&y<44?'#a5cf7c':x<46?'#7fb45a':'#639a46',
 moon:(x,y)=>(y===34&&(Math.abs(x-33)<5||Math.abs(x-59)<5))||(y===33&&(Math.abs(Math.abs(x-33)-5)<1||Math.abs(Math.abs(x-59)-5)<1))?'#8a5a14':y>45&&y<48&&Math.abs(x-46)<6-(y===47?2:0)?'#8a5a14':disc(x,y,27,45,4)||disc(x,y,65,45,4)?'#f7a65a':disc(x,y,62,18,5)||disc(x,y,30,17,3)||disc(x,y,42,62,4)?'#dca02a':x<46?'#ffdc6e':'#f4c444',
 bird:(x,y)=>disc(x,y,41,20,1.4)||disc(x,y,51,20,1.4)?'#1a141c':disc(x,y,41,20,3.6)||disc(x,y,51,20,3.6)?'#ffd23c':y>23&&y<31&&Math.abs(x-46)<(31-y)/2?'#e8781c':(x<30||x>62)&&(x+y*2)%13===0?'#6a6278':x<46?'#4a4456':'#363142',
 red:(x,y)=>x<46?'#dc3c40':'#b92a32'};
const PLAINCOL=q=>q.paper==='bag'?(x,y)=>word(x,y)?'#6b4420':(x+y)%11===0?'#b98d55':'#c9a06a':(x,y)=>(x*7+y*13)%53===0?'#e6d8b4':x<46?'#f7eed6':'#efe3c4';
const PICS={};
function pics(id){if(PICS[id])return PICS[id];const q=KITES[id],f=(x,y)=>inside(q.poly,x,y),rect=()=>true,pc=PLAINCOL(q),o={};
 if(q.patch){const h=q.patch,hole=(x,y)=>disc(x,y,h.hole[0],h.hole[1],h.r-2+Math.sin(x*1.7+y)*1.4);o.cut=raster((x,y)=>f(x,y)&&!hole(x,y),PAINT[id],true);o.bit=raster((x,y)=>disc(x,y,h.hole[0],h.hole[1],h.r),pc,true);o.bitP=raster((x,y)=>disc(x,y,h.hole[0],h.hole[1],h.r),PAINT[id],false);o.sheet=raster((x,y)=>Math.abs(x-h.at[0])<13&&Math.abs(y-h.at[1])<13&&x<92&&y<76,pc,true);o.cutP=o.bitP;o.all=raster(f,PAINT[id],true);}
 else{o.sheet=raster(rect,pc,true);o.sheetP=raster(rect,(x,y)=>f(x,y)?PAINT[id](x,y):POTS[q.col][x<46?1:0],true);o.cut=raster(f,pc,true);o.cutP=raster(f,PAINT[id],true);o.all=o.cutP;}
 return PICS[id]=o;}
/* points a small step apart along a line */
function along(pts,gap,closed){const o=[],a=closed?pts.concat([pts[0]]):pts;for(let i=0;i<a.length-1;i++){const [x0,y0]=a[i],[x1,y1]=a[i+1],n=Math.max(1,Math.round(Math.hypot(x1-x0,y1-y0)/gap));for(let k=0;k<n;k++)o.push([mix(x0,x1,k/n),mix(y0,y1,k/n)]);}o.push(a[a.length-1].slice());return o;}
const dot=(c,x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(Math.round(x),Math.round(y),w,h);};
function stroke(c,pts,w,f){for(const [x,y] of pts)dot(c,x-w/2,y-w/2,w,w,f);}
const TAILP=q=>{const y=Math.max(...q.poly.map(p=>p[1]));return along([[46,Math.min(y,74)],[54,80],[66,82],[80,78],[91,68],[98,54],[101,40]],2);};
const BOWS=6;

/* ---------------- things on the table, 26 x 26 ---------------- */
function tool(c,k,x,y){const r=(a,b,w,h,f)=>R(c,x+a,y+b,w,h,f);
 if(k==='knife'){const im=pic(S.card('knife'));if(im){c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,x-1,y-1,28,28);c.imageSmoothingEnabled=false;}return;}
 if(k==='bamboo'){for(let i=0;i<3;i++){const X=4+i*7;r(X,1,5,24,INK);r(X+1,2,3,22,'#c79a4c');r(X+1,2,1,22,'#ecca82');for(const b of[8,16])r(X,b+i%2*2,5,1,'#7a5422');}return;}
 if(k==='string'){const im=pic(S.card('string'));if(im){c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,x-1,y-1,28,28);c.imageSmoothingEnabled=false;}return;}
 if(k==='glue'){r(5,9,17,16,INK);r(6,10,15,14,'#b5763c');r(6,10,4,14,'#d49a58');r(6,8,15,4,INK);r(7,8,13,3,'#fffaf0');r(8,11,3,5,'#fffaf0');r(15,0,3,10,INK);r(16,0,1,10,'#c79a4c');return;}
 if(k==='tail'){for(let i=0;i<4;i++){const X=3+i*6,Y=4+i*5;r(X+2,Y+2,6,5,'#8a7350');r(X-1,Y-1,9,7,INK);r(X,Y,3,5,i%2?'#f4ecd6':'#87a5bd');r(X+4,Y,3,5,i%2?'#f4ecd6':'#87a5bd');r(X+3,Y+1,1,3,'#5b4a3a');}return;}
 const q=POTS[k];if(!q)return;r(4,10,18,15,INK);r(5,11,16,13,'#e9e2d2');r(5,11,4,13,'#fffaf0');r(3,8,20,5,INK);r(4,9,18,3,q[0]);r(6,9,6,1,q[1]);r(7,12,3,6,q[0]);r(15,14,4,3,q[0]);r(16,0,3,10,INK);r(17,0,1,7,'#c79a4c');r(16,6,3,3,q[1]);}

/* ---------------- which kite ---------------- */
let nth=-1;
function next(){if(nth<0){try{const q=ET.S().games.kiteshop;nth=(q&&q.n|0)%ORDER.length;}catch(e){nth=0;}}const id=ORDER[nth];nth=(nth+1)%ORDER.length;return id;}
function today(ctx,o){if(o&&KITES[o.kite])return o.kite;if(ctx&&KITES[ctx.kite])return ctx.kite;if(window.PRACTICE)return next();let d=o&&+o.day||ctx&&+ctx.day||0,mon=9;try{const s=window.ET&&ET.S&&ET.S();if(!d&&s)d=s.day|0;if(window.Levels&&Levels.live)mon=Levels.live()|0;}catch(e){}
 if(mon!==9||!d)return next();return d>=25?'red':d>=19?'bird':d>=15?'moon':d>=14?'bag':d>=11?'fish':'plain';}

MiniGames.titles.kiteshop='Kite Workshop';
MiniGames.register('kiteshop',function(){
 const g={rulebook:true,controls:'tap',outro:true,view:{minH:288},voice:DAD,capX:372,clock:[0,20,19,18],cfg:{warm:1,rush:8},minWords:1,maxWords:20,title:'KITE WORKSHOP',
  card:{face:H+'face-kh-dad.png',host:'Dad',goal:'I made a kite. Listen: what did I do? Now you.'}};
 g.makeWords=function(list,ctx,opts){this.level=clamp((opts&&opts.level)|0||1,1,3);this.id=today(ctx,opts);this.fresh=true;return ['cut','paint','string','then'].map(K.entry);};
 g.init=function(rt){
  this.rt=rt;this.fin=new S.Finger(this);this.A=new K.Answer(rt);if(!this.fresh){const a=ORDER.filter(k=>k!==this.id&&(k!=='red'||window.PRACTICE||this.id==='red'));this.id=window.PRACTICE?next():pick(a);}this.fresh=false;const q=this.q=KITES[this.id],lv=this.level;
  /* Dad's sentences, and what the others ask in between */
  const parts=chunk(q.order,lv),list=[];parts.forEach((a,i)=>{const t=told(q,a,lv===1?0:i===0&&lv===2?0:Math.floor(Math.random()*3));a.forEach((s,j)=>list.push({s,say:t,first:j===0,n:a.length}));});
  const at={story:lv===3?1:0,did1:2,what:3,did2:4},out=[];let first=true;list.forEach((e,i)=>{out.push(Object.assign({job:'step',phase:i<1?'warm':'rush',word:K.entry(STEP[e.s].word)},e,first&&rt.watch&&rt.round===1?{demo:true}:{}));first=false;
   const ask=k=>out.push({job:'ask',kind:k,phase:'rush',word:K.entry('did')});if(i===at.story)ask('story');if(i===1&&lv<3)ask('did');if(i===2)ask(lv===1?'what':'did');if(i===3&&lv>1)ask('what');if(i===4)ask('did');if(i===5)ask('last');});
  rt.dir.q=out;rt.dir.finale=true;
  this.done={};this.ph='open';this.script=null;this.talk=null;this.cur=null;this.ges=null;this.tools=[];this.w=0;this.hide=0;this.bad=0;this.act=0;this.idle=0;this.hop={};this.scraps=[];this.gags=shuffle(GAGS);this.told=0;this.up=0;this.fly=0;this.tie=0;this.dabs=[];this.bows=0;this.bend=0;this.cutN=0;this.kept={};this.shine=0;this.asked=[];
  this.mask=canvas(SW,SH);this.mix=canvas(SW,SH);this.lay=canvas(LW,LH);this.cells=[];for(let y=5;y<SH;y+=6)for(let x=5;x<SW;x+=6)if(q.patch?disc(x,y,q.patch.hole[0],q.patch.hole[1],q.patch.r+1):inside(q.poly,x,y))this.cells.push({x,y});
  this.path=q.patch?along(ring(q.patch.at[0],q.patch.at[1],q.patch.r),2.5,true):along(q.poly,2.5,true);
  const nodes=q.patch?ring(q.patch.hole[0],q.patch.hole[1],q.patch.r-1).filter((p,i)=>i%5===0):along(q.poly.map(([x,y])=>[mix(46,x,0.86),mix(38,y,0.86)]),1,true).filter((p,i,a)=>i%Math.round(a.length/13)===0);this.nodes=nodes.map(p=>({x:p[0],y:p[1]}));this.tailP=TAILP(q);
  S.preload([BG,W+'kh-sky.png',S.card('knife'),S.card('string')].concat(...['kh-dad','kh-her','kh-him','kh-girl','kh-yi','jo'].map(S.hostPics)));
  this.onView(rt.vw);if(rt.state==='play')this.start();};
 g.begin=function(){if(!this.script&&this.ph==='open'&&!this.began)this.start();};
 g.start=function(){this.began=true;this.lines(this.q.o,()=>this.step());};
 g.onView=function(v){const fl=Math.round(v.H-v.bot),low=v.H<350;this.low=low;this.rb={x:8,y:fl-47,w:624,h:43};this.ex=low?0:Math.round(clamp((v.H-360)*0.7,0,70));this.T=low?Math.min(205,this.rb.y-42):Math.min(270+this.ex,this.rb.y-42);this.GS=low?2:2.5;
  const gs=this.GS,h=SH*gs+14;this.bd={x:320-(SW/2+11)*gs,y:this.T+5-h,w:(SW+22)*gs,h};this.ox=320-SW/2*gs;this.oy=this.bd.y+5;this.box();if(this.tools.length)this.lay2();};
 g.box=function(){const flat=this.A.flat,h=flat?44:Math.min(148,Math.max(126,Math.round((this.rb.y-44)*0.55)));this.A.box(flat?{x:50,y:this.rb.y-h-7,w:540,h}:{x:104,y:this.rb.y-h-12,w:432,h});};
 g.sx=function(x){return this.ox+x*this.GS;};g.sy=function(y){return this.oy+y*this.GS;};

 /* ---------- lines, one after the other; a tap goes on ---------- */
 g.lines=function(list,done){this.script={list:list.slice(),done};this.line();};
 g.line=function(){const q=this.script;if(!q)return;const l=q.list.shift();if(!l){this.script=null;this.talk=null;q.done&&q.done();return;}this.talk={who:l[0],s:l[1],t:0,len:(0.8+l[1].length*0.046)/clamp(this.rt.speed(),0.85,1.3)};this.hop[l[0]]=0.35;S.speak(this.rt,[[l[0]==='her'?'nar':l[0],l[1]]]);};
 g.near=function(){const d=this.rt.dir;d.q=d.q.filter(t=>t.phase!=='again');return d.q[0];};
 g.C=function(s){return s.replace('{c}',this.q.col).replace('{C}',this.q.col.toUpperCase());};

 /* ---------- Dad says what he did, and she looks for the thing ---------- */
 g.step=function(){const q=this.near();if(this.rt.ending)return;if(!q){this.lift();return;}if(q.job==='ask'){this.ask();return;}
  if(q.first){this.ph='tell';this.typed=0;this.say=q.say;this.talk=null;this.hop[DAD]=0.35;S.speak(this.rt,q.say.map(s=>[DAD,s]));}else this.choose();};
 g.choose=function(){const rt=this.rt,t=rt.nextTurn();if(!t)return;this.cur=t;this.ph='tool';this.act=0;this.bad=0;const want=this.C(STEP[t.s].tool),lv=this.level,n=lv+3,pots=Object.keys(POTS).filter(k=>k!=='white'&&k!==this.q.col&&(this.q.patch||k!=='red')),all=['knife','bamboo','string','glue','tail'];
  /* the paint pot comes with another colour beside it */let o=[want];if(t.s==='paint')o=o.concat(shuffle(pots).slice(0,lv===1?1:2));else if(!this.done.paint)o.push(this.q.col);o=o.concat(shuffle(all.filter(k=>o.indexOf(k)<0)));o=[...new Set(o)].slice(0,n);
  /* things she still needs come before things she is done with */this.tools=shuffle(o).map((k,i)=>({id:'k-'+k,k,a:0,i}));this.lay2();if(lv===3&&!t.demo&&t.first)this.hide=1.6+this.say.join(' ').length*0.045;else if(lv===3&&!t.demo)this.hide=Math.max(this.hide,0);};
 g.lay2=function(){const c=this.rt.c,named=this.level===1,n=this.tools.length;c.save();let w=0;for(const q of this.tools){const s=TOOLNAME[q.k]||q.k;q.w=named?Math.max(66,34+textW(c,s,14)+12):58;w+=q.w+7;}c.restore();let x=320-(w-7)/2;for(const q of this.tools){q.x=Math.round(x);q.y=this.T+1;q.h=36;x+=q.w+7;}};
 g.takeTool=function(q){
  const rt=this.rt,t=rt.turn,s=t.s,want=this.C(STEP[s].tool);
  if(q.k!==want){this.bad++;q.gone=0.5;rt.fxWrong(q.x+q.w/2,q.y+22);rt.markMiss(t);if(!t.demo){if(POTS[q.k]&&s==='paint')rt.test(this.q.col,false);}if(rt.failed)return;this.A.pair={v:STEP[s].pair,t:3.4};const l=this.C(NOPE[s]);S.toast(this,l,2.8);this.toastAt=DAD;S.speak(rt,[[DAD,l]]);this.hop[DAD]=0.4;if(this.level===3)this.hide=4;return;}
  rt.fxRight(q.x+q.w/2,q.y+18);if(s==='paint'&&!t.demo&&!t.missed)rt.test(this.q.col,true);rt.endTurn(t);if(t.demo)rt.combo=0;this.make(s);};

 /* ---------- she does it with her finger ---------- */
 g.make=function(s){this.ph='make';this.tools=[];this.ges={s,k:0,t:0,down:false,ang:null,snd:0};this.idle=0;this.act=0;this.A.pair=null;this._tt=0;if(s==='bamboo')K.noise(0.1,900,0.08);else if(s==='cut')K.noise(0.2,2400,0.05);};
 g.touch=function(x,y,first){
  const e=this.ges,rt=this.rt;if(!e||e.k>=1)return;const X=(x-this.ox)/this.GS,Y=(y-this.oy)/this.GS;this.idle=0;const spark=(a,b,col,n)=>{for(let i=0;i<n;i++)rt.parts.push(new rt.FX.Px(this.sx(a),this.sy(b),rnd(-46,46),rnd(-60,-6),rnd(0.18,0.34),pick(col)));};
  if(e.s==='cut'){let n=0;const p=this.path;while(this.cutN<p.length-1&&n<7){const a=p[this.cutN+1],b=p[Math.min(p.length-1,this.cutN+3)];if(Math.min(Math.hypot(a[0]-X,a[1]-Y),Math.hypot(b[0]-X,b[1]-Y))>11)break;this.cutN++;n++;}
   if(n){const a=p[this.cutN];spark(a[0],a[1],['#fff6c8','#ffd43b','#ff9d3c'],2);if((e.snd+=n)>6){e.snd=0;K.noise(0.09,2100+Math.random()*900,0.09);}}e.k=this.cutN/(p.length-1);}
  else if(e.s==='bamboo'){if(first||e.y0==null){e.y0=y;e.b0=this.bend;}const b=clamp(e.b0+(y-e.y0)/(30*this.GS),0,1),st=Math.floor(b*7);if(st>Math.floor(this.bend*7))Sound.tone(170+st*38,0.07,'sawtooth',0.03,210+st*40);this.bend=Math.max(this.bend*0.6,b);if(b>=1){this.bend=1;e.k=1;}else e.k=Math.min(0.99,b);}
  else if(e.s==='tie'){const m=this.cross(),a=Math.atan2(Y-m[1],X-m[0]);if(e.ang!=null&&!first){let d=a-e.ang;while(d>Math.PI)d-=6.2832;while(d<-Math.PI)d+=6.2832;const o=Math.floor(this.tie);this.tie+=Math.min(0.5,Math.abs(d))/5.4;if(Math.floor(this.tie*2)>Math.floor(o*2)){Sound.tone(520+this.tie*150,0.06,'triangle',0.07,760+this.tie*150);spark(m[0],m[1],['#fffaf0','#e8dcc0'],2);}}e.ang=a;e.fx=X;e.fy=Y;e.k=clamp(this.tie/3,0,1);}
  else if(e.s==='glue'){let hit=false;for(const p of this.nodes)if(!p.on&&Math.hypot(p.x-X,p.y-Y)<11){p.on=1;hit=true;Sound.tone(300+Math.random()*60,0.05,'sine',0.09,170);}if(hit)spark(X,Y,['#fffaf0','#ffffff'],2);e.k=this.nodes.filter(p=>p.on).length/this.nodes.length;}
  else if(e.s==='paint'){const c=this.mask.getContext('2d'),r=this.q.patch?9:11;c.fillStyle='#000';const a=e.lx==null||first?[X,Y]:[e.lx,e.ly],n=Math.max(1,Math.ceil(Math.hypot(X-a[0],Y-a[1])/4));for(let i=1;i<=n;i++){const px=mix(a[0],X,i/n),py=mix(a[1],Y,i/n);for(let j=-r;j<=r;j++){const w=Math.round(Math.sqrt(r*r-j*j)+Math.sin(j*2.3)*1.5);c.fillRect(Math.round(px-w),Math.round(py+j),w*2,1);}for(const q of this.cells)if(!q.on&&Math.hypot(q.x-px,q.y-py)<r)q.on=1;}e.lx=X;e.ly=Y;if((e.snd+=1)>7){e.snd=0;K.noise(0.12,1100+Math.random()*500,0.07);spark(X,Y,POTS[this.q.col],1);}
   const k=this.cells.filter(q=>q.on).length/this.cells.length;e.k=Math.min(1,k/0.9);}
  else if(e.s==='tail'){const p=this.tailP;let n=0;e.n=e.n||0;while(e.n<p.length-1&&n<6){const a=p[e.n+1];if(Math.hypot(a[0]-X,a[1]-Y)>13)break;e.n++;n++;}const b=Math.floor(e.n/(p.length-1)*BOWS);if(b>this.bows){this.bows=b;const a=p[e.n];Sound.tone(440*Math.pow(1.122,b*2),0.12,'triangle',0.08);spark(a[0],a[1],['#87a5bd','#fffaf0','#ffd43b'],5);}e.k=e.n/(p.length-1);}
  if(e.k>=1)this.made();};
 g.cross=function(){return [46,this.q.bow[2]+1];};
 g.made=function(){
  const e=this.ges,rt=this.rt,s=e.s;e.k=1;e.end=0;this.done[s]=true;this.shine=0.5;this.hop.her=0.4;
  if(s==='cut'){this.cutN=this.path.length-1;K.noise(0.35,700,0.12);Sound.tone(900,0.05,'square',0.03,1500);if(!this.q.patch)for(let i=0;i<4;i++)this.scraps.push({i,t:0});}
  if(s==='bamboo'){this.bend=1;Sound.tone(1200,0.03,'square',0.06,300);Sound.boing();}
  if(s==='tie'){this.tie=3;Sound.tone(880,0.05,'square',0.05,1320);}
  if(s==='glue'){this.nodes.forEach(p=>{p.on=1;});Sound.tone(260,0.14,'sine',0.1,140);}
  if(s==='paint')Sound.star(1);if(s==='tail'){this.bows=BOWS;Sound.star(2);}
  const m=s==='tie'?this.cross():s==='tail'?[90,66]:this.q.patch&&s!=='bamboo'?this.q.patch.hole:[46,36];for(let i=0;i<10;i++)rt.parts.push(new rt.FX.Px(this.sx(m[0]),this.sy(m[1]),rnd(-90,90),rnd(-90,-10),0.4,pick(['#ffd43b','#fff','#ffe9a8'])));
  this.ph='made';this.w=0.75;};
 g.after=function(){/* a word from Dad, or somebody else's trouble, and on */const s=this.ges.s;this.ges=null;const n=Object.keys(this.done).length,q=this.near();this.ph='gag';
  if(s==='cut'&&(this.id==='red'||this.id==='plain')&&!this.heart){this.heart=1;this.lines(HEART,()=>this.step());return;}
  if((n===3||n===5)&&q&&this.gags.length){this.lines(this.gags.shift(),()=>this.step());return;}if(n%2||!q||q.job==='ask'){this.lines([[DAD,this.C(pick(QUIP[s]))]],()=>this.step());return;}this.step();};

 /* ---------- somebody asks ---------- */
 g.quiz=function(kind){
  const q=this.q,lv=this.level,order=q.order,n=Object.keys(this.done).length,col=q.col;
  if(kind==='story')return {who:q.q[0],q:q.q[1],right:q.q[2].split('|'),verb:q.q[3],bad:q.q[4],yes:'story'};
  if(kind==='did'){/* what is done, or what is still to do: one true answer in every set */const fresh=a=>a.filter(s=>this.asked.indexOf(s)<0),dn=fresh(order.slice(0,n)),td=fresh(order.slice(n)),yes=!td.length||dn.length&&(this.lastDid==='no'||(!this.lastDid&&Math.random()<0.5)),s=pick(yes?dn:td)||order[0];this.asked.push(s);this.lastDid=yes?'yes':'no';
   const who=pick([HIM,HIM,GIRL,DAD]),big=lv===3&&!yes&&['cut','paint','tail'].indexOf(s)>=0,qs='Did you '+STEP[s].did+(yes?' already':'')+'?';
   if(big){const b=STEP[s].did.split(' ')[0],p=STEP[s].say[1],rest=STEP[s].did.split(' ').slice(1);return {who:this.who(who),q:qs,right:['No,','I',"didn't",b].concat(rest),odd:[p==='cut'?'cutted':p,"don't"],verb:'didnt',yes:'did'};}
   return {who:this.who(who),q:qs,right:yes?['Yes,','I','did']:['No,','I',"didn't"],verb:yes?'did':'didnt',short:yes?["No, I didn't.",'Yes, I do.',"No, I don't."]:['Yes, I did.',"No, I don't.",'Yes, I do.'],yes:'did'};}
  const last=kind==='last'||Math.random()<0.4,s=last?order[n-1]:order[0],[w,v,x]=STEP[s].say,other=order.filter(k=>k!==s&&(kind==='last'||this.done[k])&&STEP[k].say[0]===w),o=other.length?pick(other):null,ob=o?STEP[o].say:null;
  return {who:DAD,q:last?'What did we just '+w+'?':'What did we '+w+' first?',right:['We',v,x.replace('{c}',col)],verb:v,badS:ob?['We',ob[1],ob[2].replace('{c}',col)]:null,yes:'what'};};
 g.who=function(w){return w===GIRL&&(this.id==='bird'||this.id==='fish')?HIM:w;};
 g.ask=function(){
  const rt=this.rt,t0=this.near(),z=this.quiz(t0.kind),V=K.V[z.verb],lv=this.level,right=z.right,vi=right.findIndex(s=>s===V[1]);t0.word=K.entry(V[3]);const swap=(i,s)=>{const a=right.slice();a[i]=s;return K.said(a);};let mode=lv===1?'pick':'tiles',wrong=[],odd=[],alts=[right],R0=right;
  if(z.short){mode='pick';wrong=z.short.slice(0,lv===1?2:3);}
  else if(z.odd)odd=z.odd;
  else if(mode==='pick'){wrong=[swap(vi,V[2][0])];if(z.bad)wrong.push(swap(right.length-1,z.bad));else if(z.badS)wrong.push(K.said(z.badS));else wrong.push(swap(vi,V[2][1]));}
  else{odd=[V[2][0]];if(lv===3&&!/ /.test(V[2][1]))odd.push(V[2][1]);if(z.bad)odd.push(z.bad);else if(z.badS)odd.push(z.badS[1]!==V[1]?z.badS[1]:z.badS[2]);if(lv===3){R0=[].concat(...right.map(s=>s.split(' ')));odd=[...new Set(odd.map(s=>s.split(' ').find(w=>R0.indexOf(w)<0&&w!=='a'&&w!=='the')).filter(Boolean))];alts=[R0];}}
  const t=rt.nextTurn();if(!t)return;S.moreTime(t,z.short?0.7:mode==='pick'?0.9:1.25);this.cur=t;this.ph='ask';this.act=0;this.bad=0;this.qz=z;this.talk={who:z.who,s:z.q,t:0,len:99};this.hop[z.who]=0.35;S.speak(rt,[[z.who,z.q]]);
  this.A.flat=!!z.short;this.box();this.A.open({who:z.who,q:z.q,right:R0,alts,verb:z.verb,mode,wrong,odd,skin:'paper',flat:!!z.short});};
 g.answer=function(id){const rt=this.rt,t=rt.turn,a=this.A.pick(id),z=this.qz;if(!a)return;
  if(a.ok){rt.fxRight(a.x,a.y+20);rt.endTurn(t);this.answered();return;}
  rt.fxWrong(a.x,a.y+20);rt.markMiss(t);this.bad++;if(rt.failed)return;if(a.kind!=='fact')this.A.pair={v:z.verb,t:3.4};const s=pick(a.kind!=='fact'?FORM:z.yes==='story'?NOSTORY:NOTSO);S.toast(this,s,2);this.toastAt=z.who;S.speak(rt,[[z.who,s]]);};
 g.answered=function(){this.ph='said';this.w=0.95+this.A.text.length*0.025;this.hop.her=0.35;S.speak(this.rt,[['nar',this.A.text]]);this.talk=null;};
 g.reply=function(){const z=this.qz;this.A.close();this.A.flat=false;this.ph='gag';if(Math.random()<0.6||z.yes==='did')this.lines([[z.who,pick(YES[z.yes])]],()=>this.step());else this.step();};

 /* ---------- it lifts off ---------- */
 g.lift=function(){if(this.up)return;this.up=0.001;this.ph='hold';this.lines(GO,()=>{this.ph='let';this.w=3;});};
 g.letgo=function(){if(this.ph!=='let')return;this.ph='sky';this.fly=0.001;this.w=0;Sound.tone(300,0.5,'sine',0.08,900);K.noise(1.1,600,0.14);K.noise(1.4,420,0.1,0.5);};

 /* ---------- hint, ear, no time left ---------- */
 g.onHint=function(){const rt=this.rt,t=rt.turn;if(!t||t.done)return;if(this.ph==='tool'){rt.hint();this.A.pair={v:STEP[t.s].pair,t:4};this.glow=4;this.hide=4;}else if(this.ph==='ask'){rt.hint();this.A.pair={v:this.qz.verb,t:4};}};
 g.onHear=function(){const rt=this.rt;if(this.ph==='tool'||this.ph==='tell'||this.ph==='make'){if(this.level===3)this.hide=3.6;S.speak(rt,this.say.map(s=>[DAD,s]),true);}else if(this.ph==='ask')S.speak(rt,[[this.qz.who,this.qz.q]],true);else if(this.talk)S.speak(rt,[[this.talk.who==='her'?'nar':this.talk.who,this.talk.s]],true);};
 g.onTimeUp=function(t){const rt=this.rt;rt.endTurn(t);if(rt.failed)return;if(this.fin.busy())this.fin.stop();if(t.job==='step'){S.toast(this,pick(LATE),1.6);this.toastAt=DAD;this.make(t.s);S.toast(this,LATE[0],1.8);}else{this.A.text=K.said(this.qz.right);this.A.finish(true);this.answered();}};

 /* ---------- her finger ---------- */
 g.live=function(){const t=this.rt.turn;return (this.ph==='tool'||this.ph==='ask')&&!!t&&!t.done&&!this.rt.ending;};
 g.targets=function(){if(!this.live())return [];if(this.ph==='ask')return this.A.targets();return this.tools.filter(q=>!q.gone).map(q=>({id:q.id,x:q.x,y:q.y,w:q.w,h:q.h}));};
 g.pick=function(id){if(!this.live())return;if(this.ph==='ask'){this.answer(id);return;}const q=this.tools.find(q=>q.id===id);if(q&&!q.gone)this.takeTool(q);};
 g.onDown=function(x,y){
  if(this.ph==='make'){this.ges.down=true;this.touch(x,y,true);return true;}if(this.ph==='let'){this.letgo();return true;}if(this.fly>0.8&&y<this.rb.y-6){this.steer=x;this.steerY=y;return true;}
  if(this.live()){const t=this.rt.targetAt(x,y);if(t){this.pick(t.id);return true;}return false;}
  if(this.script&&this.talk&&this.talk.t>0.35){this.talk.t=99;this.rt.talkT=0;return true;}if(this.ph==='tell'){this.typed=999;this.rt.talkT=0;return true;}if(this.ph==='said'&&this.A.ink>8){this.w=0;return true;}if(this.ph==='made'){this.w=Math.min(this.w,0.1);return true;}return false;};
 g.onMove=function(x,y){if(this.steer!=null){this.steer=x;this.steerY=y;return;}if(this.ph==='make'&&this.ges&&this.ges.down)this.touch(x,y,false);};
 g.onUp=function(){this.steer=null;const e=this.ges;if(!e)return;e.down=false;e.ang=null;e.lx=null;e.y0=null;};
 /* keys: the action key does the next bit of the work */
 g.onAct=function(){const e=this.ges;if(this.ph==='make'&&e){const pts=this.plan(),k=Math.floor(pts.length*Math.min(0.99,e.k||0)),n=Math.ceil(pts.length/4);if(e.s==='bamboo'){this.touch(320,100,true);this.touch(320,100+12*this.GS,false);e.y0=null;return;}for(let i=0;i<n&&this.ges&&this.ges.k<1;i++){const p=pts[Math.min(pts.length-1,k+i)];this.touch(p[0],p[1],i===0);}return;}this.onDown(-99,-99);};
 /* where a finger goes for this step, on the screen: for the example, the checks and the ghost hand */
 g.plan=function(){const e=this.ges,T=([x,y])=>[this.sx(x),this.sy(y)];if(!e)return [];if(e.s==='cut')return this.path.map(T);if(e.s==='bamboo'){const y=this.sy(this.q.bow[2]);return [0,0.25,0.5,0.75,1].map(k=>[this.sx(70),y+k*31*this.GS]);}
  if(e.s==='tie'){const m=this.cross(),o=[];for(let i=0;i<=46;i++){const a=i*0.4;o.push(T([m[0]+Math.cos(a)*15,m[1]+Math.sin(a)*15]));}return o;}if(e.s==='glue')return this.nodes.map(p=>T([p.x,p.y]));if(e.s==='tail')return this.tailP.map(T);
  const o=[],b=this.cells,rows=[...new Set(b.map(q=>q.y))];rows.forEach((y,i)=>{if(i%2&&!this.q.patch)return;const r=b.filter(q=>q.y===y),a=[[r[0].x,y+3],[r[r.length-1].x,y+3]];(i%4?a.reverse():a).forEach(p=>o.push(T(p)));});o.push(T([46,72]));return this.q.patch?along(o,4):o;};

 /* ================= time ================= */
 g.update=function(dt){
  const rt=this.rt,sp=clamp(rt.speed(),0.85,1.6),D=rt.dir;if(D.q.some(t=>t.phase==='again'))D.q=D.q.filter(t=>t.phase!=='again');
  this.w-=dt;this.idle+=dt;for(const k in this.hop)if(this.hop[k]>0)this.hop[k]-=dt;if(this.glow>0)this.glow-=dt;if(this.shine>0)this.shine-=dt;if(this.hide>0&&this.ph==='tool')this.hide-=dt;S.toastStep(this,dt);this.A.step(dt);
  for(const q of this.tools){q.a=Math.min(1,q.a+dt*5);if(q.gone>0)q.gone=Math.max(0.0001,q.gone-dt);}for(const s of this.scraps)s.t+=dt;this.scraps=this.scraps.filter(s=>s.t<1.3);
  if(this.ges){this.ges.t+=dt;if(this.ges.s==='bamboo'&&!this.ges.down&&this.bend<1&&this.bend>0){this.bend=Math.max(0,this.bend-dt*0.5);this.ges.k=this.bend;}}
  if(this.talk){this.talk.t+=dt;if(this.script&&this.talk.t>=this.talk.len&&!(rt.talkT>0)&&!rt.ending)this.line();}
  if(this.ph==='tell'){this.typed+=dt*38*Math.min(1.5,sp);if(this.typed>=this.say.join(' ').length+7)this.choose();}
  else if(this.ph==='made'){if(this.w<=0&&!rt.ending)this.after();}
  else if(this.ph==='said'){if(this.w<=0&&!(rt.talkT>0)&&!rt.ending)this.reply();}
  else if(this.ph==='let'){if(this.w<=0)this.letgo();}
  if(this.fly>0){this.fly+=dt;{const on=this.steer!=null,k=Math.min(1,dt*3.2),px=this.px||0,py=this.py||0,tx=on?clamp((this.steer-356)*0.8,-190,170):0,ty=on?clamp((this.steerY-120)*0.5,-24,40):0;this.px=px+(tx-px)*k;this.py=py+(ty-py)*k;this.pv=(this.px-px)/Math.max(dt,0.001);if(on&&Math.abs(this.pv)>120&&(this.whoosh=(this.whoosh||0)-dt)<=0){this.whoosh=0.45;K.noise(0.35,700,0.06);}}if(this.ph==='sky'&&this.fly>2.6){this.ph='end';this.lines(this.q.z,()=>{this.w=1.2;this.ph='bye';});}if(this.ph==='bye'&&this.w<=0){this.ph='over';rt.endRound();}}
  this.auto(dt);this.fin.step(dt);};
 g.auto=function(dt){
  const rt=this.rt,f=this.fin,demo=rt.turn&&rt.turn.demo;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(f.busy()||rt.lockT>0)return;
  if(this.ph==='make'){this.act+=dt;if(this.act<0.35)return;this.act=0;const pts=this.plan().map(p=>[p[0],p[1],0]);if(pts.length){pts[pts.length-1][2]=0.05;f.go(pts,null,demo?460:900);}return;}
  if(!this.live()||rt.talkT>0)return;this.act+=dt;if(this.act<(demo?0.9:0.35))return;this.act=0;const slip=rt.auto&&rt.err&&!demo&&Math.random()<rt.err;let b=null;
  if(this.ph==='ask'){const q=this.A.next(slip);b=q&&(q.used?q.bx&&{x:q.bx.x,y:q.bx.y,w:q.bx.w,h:q.bx.h}:q);}else{const free=this.tools.filter(q=>!q.gone),want=this.C(STEP[rt.turn.s].tool);b=slip?pick(free):free.find(q=>q.k===want);}
  if(b)f.go([[b.x+b.w/2,b.y+b.h/2+2,0.05]],null,demo?300:900);};

 /* ================= the picture ================= */
 g.countPic=(c,x,y)=>{for(let i=0;i<9;i++){const w=i<4?i*2+2:18-i*2;R(c,x+9-w/2-1,y+i*2,w+2,2,INK);R(c,x+9-w/2,y+i*2,w,2,i%2?'#5b80a0':'#87a5bd');}R(c,x+8,y+18,2,2,INK);R(c,x+10,y+20,3,2,INK);};
 /* the yard (bg-kh-yard.png). Row 270 is the table's edge. Over the wall there are the hills, and more sky than fits: the last part looks up */
 g.scene=function(){
  const v=this.rt.vw,im=pic(BG),sky=pic(W+'kh-sky.png'),key=[v.W,v.H,v.S,this.T,im?1:0,sky?1:0].join();if(this.sc&&this.sc.key===key)return this.sc.cv;const UP=this.UP=190;
  const cv=canvas(Math.ceil(v.W*v.S),Math.ceil((v.H+UP)*v.S)),q=cv.getContext('2d'),dy=this.T-270+UP,X0=-Math.ceil(v.l)-2,wide=Math.ceil(v.W)+4;q.setTransform(v.S,0,0,v.S,v.l*v.S,0);q.imageSmoothingEnabled=false;R(q,X0,0,wide,v.H+UP+4,'#c98f5c');
  if(im){const put=(x,f)=>{q.save();q.translate(x+(f?640:0),dy);q.scale(f?-1:1,1);q.drawImage(im,0,0);for(let y=360;y+dy<v.H+UP;y+=30)q.drawImage(im,0,328,136,30,0,y,136,30),q.drawImage(im,520,328,120,30,520,y,120,30),q.drawImage(im,136,328,384,30,136,y,384,30);q.restore();};put(0,0);if(v.l>0)put(-640,1);if(v.r>0)put(640,1);}
  const top=dy+22;{const s=q.createLinearGradient(0,0,0,top-100);s.addColorStop(0,'#8fbcdc');s.addColorStop(1,'#b9d0de');q.fillStyle=s;q.fillRect(X0,0,wide,top);}if(sky)for(let x=-640;x<X0+wide+640;x+=1280)q.drawImage(sky,300,0,1280,128,x,top-116,1280,128-12);else R(q,X0,top-30,wide,30,'#7f9c80');
  /* a few flat clouds, like the painting's */for(const [x,y,w] of[[60,24,90],[250,58,60],[470,30,110],[600,84,60],[-40,90,70]])for(const [a,b,c,f] of[[0,0,1,'#fff8ea'],[0.2,5,0.9,'#fff8ea'],[-0.12,10,0.8,'#f3e6d6']])R(q,x+w*a,y+b,w*c,3,f);
  this.sc={key,cv};return cv;};
 g.stick=function(c,pts){stroke(c,pts,4,INK);stroke(c,pts,2.01,'#c08a44');for(const [x,y] of pts)dot(c,x-1,y-1,1,1,'#ecca82');};
 g.bowPts=function(k){const [a,b,ym,ye]=this.q.bow,m=(a+b)/2,h=(b-a)/2,o=[];for(let x=a;x<=b;x++)o.push([x,ym+(ye-ym)*k*Math.pow((x-m)/h,2)+(1-k)*0]);return o;};
 /* the kite on its small sheet, with everything that is done so far */
 g.kite=function(t,fly){
  const c=this.lay.getContext('2d'),q=this.q,p=pics(this.id),d=this.done,e=this.ges,s=e&&e.s;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,LW,LH);c.translate(OX,OY);c.imageSmoothingEnabled=false;
  const cut=d.cut,tint=(base,paint)=>{c.drawImage(base,0,0);if(d.paint){c.drawImage(paint,0,0);return;}if(s==='paint'){const m=this.mix.getContext('2d');m.globalCompositeOperation='source-over';m.clearRect(0,0,SW,SH);m.drawImage(paint,0,0);m.globalCompositeOperation='destination-in';m.drawImage(this.mask,0,0);c.drawImage(this.mix,0,0);}};
  if(q.patch){c.drawImage(p.cut,0,0);const h=q.patch;if(!cut)c.drawImage(p.sheet,0,0);else{const k=s==='cut'?ease((0.75-this.w)*2):1,x=(h.at[0]-h.hole[0])*(1-k),y=(h.at[1]-h.hole[1])*(1-k)-Math.sin(k*3.14)*8;c.save();c.translate(Math.round(x),Math.round(y));if(d.paint)c.drawImage(p.bitP,0,0);else tint(p.bit,p.bitP);c.restore();}}
  else if(!cut)tint(p.sheet,p.sheetP);else tint(p.cut,p.cutP);
  /* the line to cut */
  if(!cut){const pts=this.path,on=s==='cut';pts.forEach(([x,y],i)=>{if(i<this.cutN){const n=pts[i+1]||[x,y];dot(c,x-1,y-1,2,2,INK);dot(c,(x+n[0])/2-1,(y+n[1])/2-1,2,2,INK);}else if(i%3)dot(c,x-0.5,y-0.5,1,1,on?'#c0392b':'#b59a6a');});}
  if(d.bamboo||s==='bamboo'){const drop=s==='bamboo'?ease(e.t*4):1,sp=q.spine,off=Math.round((1-drop)*-14);c.save();c.globalAlpha=drop;c.translate(0,off);this.stick(c,along([[46,sp[0]],[46,sp[1]]],1));this.stick(c,this.bowPts(this.bend));c.restore();}
  if(d.tie||s==='tie'){const m=this.cross(),n=Math.min(6,Math.floor(this.tie*2+0.01));for(let i=0;i<n;i++){const a=i%2?1:-1;for(let k=-4;k<=4;k++)dot(c,m[0]+k,m[1]+k*a+(i>>1)-1,1,1,i%3?'#f4ecd6':'#d9cba6');}if(n>=6){dot(c,m[0]-3,m[1]-3,6,6,INK);dot(c,m[0]-2,m[1]-2,4,4,'#f4ecd6');dot(c,m[0]+3,m[1]+2,3,1,'#f4ecd6');dot(c,m[0]+4,m[1]+3,1,2,'#f4ecd6');}
   if(s==='tie'&&e.k<1){const fx=e.down&&e.fx!=null?e.fx:m[0]+12,fy=e.down&&e.fy!=null?e.fy:m[1]+10;stroke(c,along([m,[fx,fy]],1),1,'#fffaf0');}}
  if(!fly&&(s==='glue'||d.glue&&this.ph==='made'))for(const n of this.nodes){if(n.on){dot(c,n.x-3,n.y-2,6,4,'#e6dcc4');dot(c,n.x-2,n.y-3,4,6,'#e6dcc4');dot(c,n.x-2,n.y-2,3,3,'#ffffff');}else{const a=0.5+0.5*Math.sin(t*5);c.globalAlpha=0.45+0.5*a;dot(c,n.x-2,n.y-1,4,2,'#c0392b');dot(c,n.x-1,n.y-2,2,4,'#c0392b');c.globalAlpha=1;}}
  if(!fly&&(d.tail||s==='tail')){const pt=this.tailP,n=s==='tail'?(e.n||0):pt.length-1;if(s==='tail')pt.forEach(([x,y],i)=>{if(i>n&&i%2)dot(c,x,y,1,1,'#c0392b');});stroke(c,pt.slice(0,n+1),1.01,'#5b4a3a');for(let i=1;i<=this.bows;i++){const [x,y]=pt[Math.round(i/BOWS*(pt.length-1))];this.bowtie(c,x,y,i);}}
  c.setTransform(1,0,0,1,0,0);return this.lay;};
 g.bowtie=function(c,x,y,i){const q=this.id==='red'?['#fffaf0','#f0dfc0']:[['#fffaf0','#e9dfc6'],POTS[this.q.col]][i%2],f=q[1]||'#fff';dot(c,x-4,y-3,9,6,INK);dot(c,x-3,y-2,3,4,f);dot(c,x+1,y-2,3,4,f);dot(c,x,y-1,1,2,q[0]);};
 g.board=function(c,t){
  const b=this.bd,gs=this.GS;c.globalAlpha=0.28;step(c,b.x+5,b.y+7,b.w,b.h,'#3a1c0a');c.globalAlpha=1;step(c,b.x,b.y,b.w,b.h,INK);step(c,b.x+2,b.y+2,b.w-4,b.h-4,'#d8a765');for(let i=0;i<5;i++)R(c,b.x+4,b.y+10+i*(b.h-16)/5,b.w-8,1,'#c08d4c');R(c,b.x+3,b.y+3,b.w-6,2,'#ecc88c');
  c.imageSmoothingEnabled=false;const j=this.shine>0?Math.sin(this.shine*22)*1.5:0;if(!this.up||this.ph==='hold'||this.ph==='let'){const lift=this.ph==='let'?-3+Math.sin(t*9)*2:0;c.globalAlpha=0.22;c.fillStyle='#4a2a10';if(this.done.cut&&!this.q.patch){c.save();c.translate(this.ox+4,this.oy+5);c.scale(gs,gs);c.beginPath();for(const [x,y] of this.q.poly)c.lineTo(x,y);c.fill();c.restore();}c.globalAlpha=1;c.drawImage(this.kite(t),this.ox-OX*gs,this.oy-OY*gs+j+lift,LW*gs,LH*gs);}
  /* what the knife took off */
  for(const s of this.scraps){const X=s.i%2?1:-1,Y=s.i<2?-1:1,x=320+X*(70+s.t*50),y=this.sy(Y<0?12:62)+s.t*s.t*170-s.t*30,z=26;c.save();c.globalAlpha=Math.max(0,1-s.t/1.2);c.translate(x,y);c.rotate(X*s.t*3);c.fillStyle=INK;c.beginPath();c.moveTo(-X*z-X*2,-z*0.5-2);c.lineTo(X*z+X*2,-z*0.5-2);c.lineTo(X*z+X*2,z*0.6+3);c.fill();c.fillStyle=this.done.paint?POTS[this.q.col][1]:this.q.paper==='bag'?'#c9a06a':'#f7eed6';c.beginPath();c.moveTo(-X*z,-z*0.5);c.lineTo(X*z,-z*0.5);c.lineTo(X*z,z*0.6);c.fill();c.restore();}
  if(this.shine>0){c.globalAlpha=this.shine;c.strokeStyle='#fff6c8';c.lineWidth=4;c.strokeRect(b.x+3,b.y+3,b.w-6,b.h-6);c.globalAlpha=1;c.lineWidth=1;}};
 /* the thing in her hand, and a ghost of the movement when she waits */
 g.holding=function(c,t){const e=this.ges;if(!e||this.ph!=='make')return;const pts=this.plan();if(!pts.length)return;let k=e.k;const at=f=>{const i=clamp(f,0,1)*(pts.length-1),a=pts[Math.floor(i)],b=pts[Math.min(pts.length-1,Math.floor(i)+1)],u=i%1;return [mix(a[0],b[0],u),mix(a[1],b[1],u)];};
  if(e.s==='cut'){const p=at(this.cutN/(this.path.length-1));if(this.idle>0.25)S.ring(c,p[0],p[1],11,t);c.save();c.translate(p[0],p[1]);c.rotate(0.6+Math.sin(t*20)*(e.down?0.07:0));c.scale(1,-1);const im=pic(S.card('knife'));if(im){c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,-21,-2,42,42);c.imageSmoothingEnabled=false;}c.restore();}
  if(e.s==='bamboo'&&!e.down)for(const x of[this.sx(16),this.sx(76)]){const y=this.sy(this.q.bow[2])+20+Math.sin(t*6)*5;c.fillStyle=INK;c.beginPath();c.moveTo(x-12,y-2);c.lineTo(x+12,y-2);c.lineTo(x,y+13);c.fill();c.fillStyle='#ffc93c';c.beginPath();c.moveTo(x-8,y);c.lineTo(x+8,y);c.lineTo(x,y+10);c.fill();}
  if(e.s==='tie'&&!e.down){const m=this.cross();S.ring(c,this.sx(m[0]),this.sy(m[1]),26,t);}
  if(e.s==='tail'&&!e.down){const p=at((e.n||0)/(this.tailP.length-1));S.ring(c,p[0],p[1],11,t);}
  if(this.idle>0.9&&!e.down&&!this.rt.isAuto()){const f=((this.idle-0.9)*(e.s==='cut'?0.16:0.34))%1.15,u=e.s==='cut'||e.s==='tail'?Math.min(1,k+f*0.5):f,p=at(u);if(f<1){c.globalAlpha=0.8*Math.min(1,f*8,(1-f)*8+0.2);S.hand(c,p[0],p[1],true);c.globalAlpha=1;}}};
 g.folk=function(){const o=[['kh-dad',DAD,this.low?158:146,30,2,1],['kh-her','her',this.low?482:494,30,1,1],['kh-him',HIM,582,28,1]];if(this.id==='bird')o.push(['jo','khfarmer',66,28,2]);else if(this.id==='fish')o.push(['kh-yi',YI,84,30,2]);else o.push(['kh-girl',GIRL,76,30,2]);return o;};
 g.people=function(c,t,behind){for(const [id,vo,x,dy,row,tb] of this.folk()){if(!!tb!==behind)continue;const who=this.talk&&this.talk.who,on=who===vo&&this.talk.t<this.talk.len+0.3&&this.talk.t<3||(vo===DAD&&this.ph==='tell'),h=this.hop[vo]>0?Math.abs(Math.sin(this.hop[vo]*9))*4:0,y=this.T+dy,look=(t+x*0.013)%7<1.3;if(!behind)S.blob(c,x,y-2,24,0.3);S.host(c,id,x,y-h+Math.sin(t*1.7+x)*0.4,2,{row:on||look?0:row,talk:on,t});
   if(vo===HIM){/* he is in the string again */c.lineWidth=1.6;c.strokeStyle='#f4ecd6';for(let i=0;i<3;i++){c.beginPath();c.moveTo(x-17,y-56+i*13);c.quadraticCurveTo(x,y-47+i*13+Math.sin(t*2+i)*1.5,x+17,y-60+i*13);c.stroke();}c.beginPath();c.moveTo(x-17,y-30);c.quadraticCurveTo(x-34,y+4,x-26,y-4);c.stroke();c.lineWidth=1;}}};
 g.shelf=function(c,t){for(const q of this.tools){if(q.gone&&q.gone<=0.001)continue;const lit=this.live()&&(this.glow>0||this.bad>1)&&q.k===this.C(STEP[this.cur.s].tool),y=q.y+(1-ease(q.a))*16,x=q.x+(q.gone?Math.sin(q.gone*50)*3:0),named=this.level===1,s=TOOLNAME[q.k]||q.k;c.globalAlpha=q.a*(q.gone?q.gone*2:1);panel(c,x,y,q.w,q.h,lit?'#fff0a0':'#fffbe8',{line:lit?'#c9740c':INK});tool(c,q.k,x+(named?6:(q.w-26)/2),y+4);if(named)text(c,s,x+36,y+q.h/2-2,14,INK);c.globalAlpha=1;}};
 /* up in the air */
 g.air=function(c,t,tilt){
  const v=this.rt.vw,gs=this.GS*0.72,f=this.fly,k=ease(f/2.2),x0=320,y0=this.T-70,x=mix(x0,356,k)+Math.sin(t*1.1)*34*k*(this.steer!=null?0.3:1)+(this.px||0)*k,y=mix(y0+tilt,this.low?103:122,k)+Math.sin(t*1.7)*9*k+(this.py||0)*k,r=(Math.sin(t*1.1+0.8)*0.2+clamp((this.pv||0)/500,-0.45,0.45))*k,hx=286,hy=this.rb.y-34;
  c.strokeStyle='#fffaf0';c.lineWidth=1.6;c.beginPath();c.moveTo(x,y+4);c.quadraticCurveTo((x+hx)/2+24,(y+hy)/2+34,hx,hy);c.stroke();
  /* the tail behind it */const pts=[];for(let i=0;i<=40;i++){const u=i/40;pts.push([x+Math.sin(t*5-u*7)*(6+u*20)-r*60*(1-u)-u*30,y+36*gs+u*84]);}for(let i=0;i<pts.length-1;i++){c.strokeStyle='#5b4a3a';c.lineWidth=2;c.beginPath();c.moveTo(pts[i][0],pts[i][1]);c.lineTo(pts[i+1][0],pts[i+1][1]);c.stroke();}for(let i=1;i<=BOWS;i++){const p=pts[Math.round(i/BOWS*40)];c.save();c.translate(p[0],p[1]);c.rotate(Math.sin(t*5-i)*0.4);c.scale(1.7,1.7);this.bowtie(c,0,0,i);c.restore();}
  c.save();c.translate(x,y);c.rotate(r);c.imageSmoothingEnabled=false;c.drawImage(this.kite(t,true),-(OX+46)*gs,-(OY+38)*gs,LW*gs,LH*gs);c.restore();
  /* the wind */c.strokeStyle='rgba(255,255,255,0.75)';c.lineWidth=2;for(let i=0;i<5;i++){const X=((i*173+t*190)%(v.W+160))-v.l-90,Y=52+i*27;c.beginPath();c.moveTo(X,Y);c.lineTo(X+46,Y);c.quadraticCurveTo(X+60,Y,X+57,Y-8);c.stroke();}c.lineWidth=1;};
 g.crowd=function(c,t,k){/* everybody has come round the table and looks up */const ys=this.rb.y+(this.low?16:24)+(1-k)*130,o=[['kh-him',470],['kh-dad',206],['kh-her',268]];o.push(this.id==='bird'?['jo',132]:this.id==='fish'?['kh-yi',146]:['kh-girl',146]);for(const [id,x] of o){const small=id==='kh-girl'||id==='kh-yi',y=ys+(small?-12+Math.abs(Math.sin(t*6))*-6:0);S.host(c,id,x,y,2,{row:3,t});}};
 g.draw=function(c,t){
  const v=this.rt.vw,sc=this.scene(),tilt=this.fly>0?ease((this.fly-0.35)/1.5)*(this.UP-4):0;c.save();c.setTransform(1,0,0,1,0,0);const oy=Math.round((this.UP-tilt)*v.S);c.drawImage(sc,0,oy,sc.width,Math.min(sc.height-oy,Math.ceil(v.H*v.S)),0,0,sc.width,Math.min(sc.height-oy,Math.ceil(v.H*v.S)));c.restore();
  if(tilt<this.UP-6){c.save();c.translate(0,tilt);this.people(c,t,true);
   /* the table again, in front of the two behind it */{c.save();c.setTransform(1,0,0,1,0,0);const y0=Math.round((this.T-2+this.UP)*v.S),x0=Math.round((136+v.l)*v.S),w=Math.round(384*v.S),h=Math.round(34*v.S);c.drawImage(sc,x0,y0,w,h,x0,Math.round(y0-(this.UP-tilt)*v.S),w,h);c.restore();}
   this.people(c,t,false);if(!this.fly)this.board(c,t);else{const b=this.bd;step(c,b.x,b.y,b.w,b.h,INK);step(c,b.x+2,b.y+2,b.w-4,b.h-4,'#d8a765');}c.restore();}
  if(this.fly>0){const k=ease((this.fly-1)/1);if(k>0)this.crowd(c,t,k);this.air(c,t,tilt);}
  this.shelf(c,t);this.holding(c,t);
  if(this.ph==='let'){const y=this.bd.y+30-((t*60)%46);c.globalAlpha=0.9;for(const y1 of[0,18]){c.fillStyle=INK;c.beginPath();c.moveTo(306,y+44+y1);c.lineTo(334,y+44+y1);c.lineTo(320,y+26+y1);c.fill();c.fillStyle='#ffc93c';c.beginPath();c.moveTo(311,y+42+y1);c.lineTo(329,y+42+y1);c.lineTo(320,y+30+y1);c.fill();}c.globalAlpha=1;}
  this.A.draw(c,t);if(this.A.pair)K.pair(c,this.A.pair,320,this.ph==='ask'&&!this.A.flat?Math.max(42+v.top,this.A.b.y-42):this.bd.y+this.bd.h*0.62);
  if(this._tt>0){const w=this.folk().find(q=>q[1]===this.toastAt)||this.folk()[0];S.toastDraw(c,this,w[2],Math.max(41+v.top,this.T-(w[5]?116:112)-(w[0]==='kh-girl'||w[0]==='kh-yi'?-22:0)));}
  this.speech(c,t);this.fin.draw(c);};
 g.speech=function(c,t){
  const rt=this.rt,rb=this.rb,tk=this.talk,left=this.live()?S.left(rt):null;if(this.ph==='said'){K.ribbon(c,rt,rb,'her',[{s:this.A.text}],null);return;}
  if(this.ph==='let'){K.ribbon(c,rt,rb,DAD,[{s:GO[1][1]}],null);return;}if(tk&&(this.script||this.ph==='ask')){K.ribbon(c,rt,rb,tk.who,[{s:tk.s}],left);return;}
  if(this.say&&(this.ph==='tell'||this.ph==='tool'||this.ph==='make'||this.ph==='made')){const shut=this.level===3&&this.ph==='tool'&&this.hide<=0&&!rt.dir.slow&&!(rt.turn&&rt.turn.demo);
   if(shut||(this.level===3&&(this.ph==='make'||this.ph==='made'))){K.ribbon(c,rt,rb,DAD,[{s:''}],left);const x=rb.x+rb.w/2+20,y=rb.y+rb.h/2-2;for(let i=0;i<3;i++)R(c,x-44+i*12,y-2,5,5,'#cbb894');P.speaker(c,x+2,y-5,rt.speaking>0,t);return;}
   let n=this.ph==='tell'?Math.floor(this.typed):9999;K.ribbon(c,rt,rb,DAD,this.say.map(s=>{const r={s,n};n-=s.length+3;return r;}),left);}};

 /* every line anybody can say here, with its voice, for the recordings and for reading */
 g.allLines=function(){const o=[],seen={},add=(a,s)=>{const k=a+'|'+s;if(s&&!seen[k]){seen[k]=1;o.push([a,s]);}},all=(a,l)=>l.forEach(s=>add(a,s));
  for(const id of ORDER){const q=KITES[id],col=s=>s.replace('{c}',q.col).replace('{C}',q.col.toUpperCase());q.o.concat(q.z).forEach(l=>add(l[0],l[1]));q.order.forEach(s=>{add(DAD,q.say[s]);QUIP[s].forEach(x=>add(DAD,col(x)));add(DAD,col(NOPE[s]));const w=STEP[s];add(DAD,'What did we '+w.say[0]+' first?');add(DAD,'What did we just '+w.say[0]+'?');add('nar',K.said(['We',w.say[1],col(w.say[2])]));for(const a of[HIM,GIRL,DAD])for(const e of['',' already'])add(a,'Did you '+w.did+e+'?');});
   for(const f of[0,1,2]){chunk(q.order,2).forEach(a=>all(DAD,told(q,a,f)));chunk(q.order,3).forEach(a=>all(DAD,told(q,a,f)));}add(q.q[0],q.q[1]);add('nar',K.said(q.q[2].split('|')));}
  for(const a of[HIM,GIRL,DAD])[NOTSO,FORM,YES.did,YES.what,YES.story,NOSTORY].forEach((l,i)=>{if(i!==3||a===DAD)all(a,l);});all(DAD,LATE);all('nar',['Yes, I did.',"No, I didn't.","No, I didn't cut the paper.","No, I didn't paint it.","No, I didn't make the tail."]);[].concat(HEART,GO,...GAGS).forEach(l=>add(l[0]==='her'?'nar':l[0],l[1]));return o;};
 g.data={KITES,ORDER,STEP,QUIP,NOPE,NOTSO,NOSTORY,FORM,YES,LATE,GAGS,HEART,GO,told,chunk};
 return g;});
})();
