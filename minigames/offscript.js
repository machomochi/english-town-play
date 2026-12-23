/* EnglishTown mini-game: Off the Script (April's own game; Chang'an, where everyone is in a film and only says their lines).
   A short scene goes round and round like a film clip: somebody does one thing and says one line. A clapper board shows the scene
   and the take. Next to them is one clear picture of how they really are: a yawn, an empty bowl, a wedding dress, a letter.
   She taps word tiles into three slots (who, am / is / are, the word) and "Say it": one true sentence about somebody in the scene.
     - True and right: the film stops, the scratches clear, they blink slowly and answer with a line that nobody wrote.
     - Good English but not true: a blink, and the same old line again (no heart; the coin is gone).
     - The wrong verb, or he for she: a blink, a heart, and the slip is shown and put right.
     - Three true sentences and they get their red stamp. Three people a visit.
   The loop is the clock: each take is louder and has more scratches; after five takes the scene is cut and that person starts again.
   Levels: 1 one person, small pictures on the word tiles; 2 a second person to talk about ("He is sick." "She is your daughter.");
   3 people in one scene who feel different things, so "They are" is only sometimes true, and no pictures on the tiles.
   One right answer only: words that are also true, or nearly true, never stand on the tiles (NEAR, and every word of the scene).
   Pictures: all rooms and things are drawn here by code in big pixels (2 or 3 to the unit) with the town's people in Tang dress.
   Needs minigames.js, parts.js and stage.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,INK,GOLD}=P;
const C='assets/characters/';

/* ---------------- the people ---------------- */
/* base: the townsperson the Tang sheet is made from (used until the sheet is there); m: a man; hd: how much lower the head is */
const WHO={
 her:{get sheet(){const id=window.Actors&&Actors.costume&&Actors.costume('her')||'';return id.startsWith('tang-her')?id:'tang-her'},base:'her'},// in the clothes she picked in her wardrobe
 feng:{sheet:'tang-feng',base:'look-5',v:'feng',n:'Auntie Feng',hd:3,room:'kitchen',line:'A-Luo! You are late!',stamp:'pot'},
 coco:{sheet:'tang-coco',base:'boutique-owner',v:'silkcoco',n:'Coco',room:'silk',line:'Good morning! Green silk for your lady?',stamp:'silk'},
 an:{sheet:'tang-dran',base:'nurse',v:'dran',n:'Doctor An',room:'medicine',line:'Next, please! Show me your tongue.',stamp:'leaf'},
 wei:{sheet:'tang-ladywei',base:'passer-lily',v:'ladywei',n:'Lady Wei',room:'pavilion',line:'A-Luo! Where is my hairpin?',stamp:'flower'},
 li:{sheet:'tang-generalli',base:'barista',v:'generalli',n:'General Li',m:1,room:'study',line:'Go away! No maids in this room!',stamp:'scroll'},
 luo:{sheet:'tang-motherluo',base:'grandma',v:'motherluo',n:'Mother Luo',hd:3,room:'lane',line:'Hot bread! Two coins!',stamp:'bun'},
 guard:{sheet:'tang-soldier',base:'office-man',v:'guard',n:'The guard',m:1,room:'gate',line:'Stop! No maids at this gate!',stamp:'spear'},
 him:{sheet:'tang-him',base:'him',n:'Daniel',m:1},five:{sheet:'tang-five',base:'passer-bo',n:'Little Five',m:1,hd:11},sis:{sheet:'tang-sis2',base:'look-7',n:'Sister Two'},
 zhou:{sheet:'tang-zhou',base:'jo',n:'Old Zhou',m:1},yu:{sheet:'tang-kiteyu',base:'may',n:'Auntie Yu'},guo:{sheet:'tang-guo',base:'office-man',n:'Sergeant Guo',m:1},guard2:{sheet:'tang-soldier',base:'office-man',n:'The other guard',m:1}};
/* where their eyes are (two, x and x, y) and the colour of the eyelids: the sheets hardly blink, and here a slow blink says everything */
const EYES={her:[-3,4,-47,'#ecb688'],feng:[-3,4,-46,'#ecb688'],coco:[-3,4,-48,'#ecb688'],an:[-3,4,-49,'#ecb688'],wei:[-4,4,-48,'#ecb688'],li:[-4,3,-48,'#ecb688'],luo:[-3,4,-46,'#ecb688'],guard:[-3,3,-48,'#ecb688'],guard2:[-3,3,-48,'#ecb688'],him:[-3,4,-48,'#ecb688'],five:[-4,3,-38,'#ecb688'],sis:[-4,4,-48,'#ecb688'],zhou:[-6,2,-50,'#ecb688'],yu:[-4,4,-48,'#ecb688'],guo:[-3,3,-48,'#ecb688']};
/* the Tang sheets that are in the game (tools/costume.py makes them); a name that is not here is drawn with its base */
const READY=['tang-her','tang-feng','tang-coco','tang-dran','tang-ladywei','tang-generalli','tang-motherluo','tang-soldier','tang-him','tang-five','tang-sis2','tang-zhou','tang-kiteyu','tang-guo'];
const sheet=id=>{const s=WHO[id].sheet;return C+'char-'+(id==='her'||READY.indexOf(s)>=0?s:WHO[id].base)};

/* ---------------- the scenes ---------------- */
/* a clue: [who, the word on the tile, whose (you: the listener, i: Chloe, a and b: the others, ab: both), what is seen, the answer nobody wrote, wrong words when the game can't choose them] */
const T=(who,w,on,see,a,wrong)=>({who,w,on,see,a,wrong});
const SCENES=[
 /* level 1: one person */
 {p:'feng',lv:1,c:[T('You','tired','you','tired','Thirty years in this kitchen. Nobody ever asks.'),T('You','hot','you','hot','The fire is hot, the soup is hot, and I am soup!'),T('You','busy','you','busy','Forty bowls, and I have only two hands!'),
  T('You','proud','you','proud',"That's my boy. He writes his own name now!"),T('I','hungry','i','hungry','Then sit down and eat! Nobody is looking.')]},
 {p:'coco',lv:1,c:[T('You','busy','you','busy','Three customers, two hands, one Coco!'),T('You','happy','you','happy',"These flowers are for me! Shh, it's a secret."),T('You','thirsty','you','thirsty','I talk all day, and I have no tea!'),
  T('You','nervous','you','nervous','My boss is at the door. Smile, A-Luo, smile!'),T('It','heavy','it','heavy','Very heavy! And very, very expensive.',['cheap','hungry','sick'])]},
 {p:'an',lv:1,c:[T('You','tired','you','tired',"My eyes are open, but I'm sleeping."),T('You','kind','you','kind','Shh. The little bird pays nothing.'),T('You','hungry','you','hungry','My lunch is cold. My dinner is cold, too.'),
  T('I','sick','i','sick','Oh! A real one! Sit down, sit down.')]},
 {p:'wei',lv:1,c:[T('You','nervous','you','dress','That is my wedding dress. My hands are cold.'),T('You','sad','you','sad',"The girl in the picture is happy. I'm not her."),T('You','hungry','you','hungry','A lady eats three grapes. Three! I want noodles!'),
  T('You','angry','you','angry','Blue, green, gold! Nobody asks me!')]},
 {p:'li',lv:1,c:[T('You','sad','you','list',"They aren't numbers. They're somebody's sons."),T('You','tired','you','tired','The night is long, and this list is longer.'),T('You','proud','you','girl',"That's my girl. She's five in this picture."),
  T('It','late','it','late',"In this room, it's always late.",['early','hungry','kind'])]},
 {p:'luo',lv:1,c:[T('You','hot','you','hot','My face is bread now! Look!'),T('You','tired','you','tired','I get up before the drums. Every day!'),T('You','happy','you','happy','No more bread! Now I can sit down.'),
  T('You','sad','you','sad','Your bed is empty, A-Luo. Every night.'),T('I','hungry','i','hungry',"Take this one. It's broken, so it's free!")]},
 {p:'guard',lv:1,c:[T('You','tired','you','tired','I sleep standing up. Please tell nobody.'),T('You','hungry','you','hungry','Do you have bread? Quick, nobody is looking!'),T('You','cold','you','cold','The night is long, and my coat is thin.')]},
 /* level 2: somebody to talk about */
 {p:'an',a:'him',lv:2,c:[T('He','sick','a','sick',"Yes, he's very sick. Sit with him."),T('He','my boyfriend','a','love','I know, dear. He says your name all night.',['my son','my doctor','my teacher']),T('He','thirsty','a','thirsty','Give him some water. Slowly, slowly.'),
  T('He','cold','a','cold',"Take my blanket. It's the warm one."),T('You','kind','you','kind','Shh. The little bird pays nothing.'),T('I','nervous','i','nervous',"Sit down, dear. He's strong.")]},
 {p:'luo',a:'five',lv:2,c:[T('He','your son','a','family','My last one! He eats for three.',['your father','your husband','your daughter']),T('He','hungry','a','hungry',"He's always hungry. Always!"),T('He','funny','a','funny',"Don't laugh! He does it all day."),
  T('You','proud','you','proud','Look! He can write his name!'),T('You','tired','you','tired','I get up before the drums. Every day!')]},
 {p:'feng',a:'wei',lv:2,c:[T('She','hungry','a','hungry','Shh! She eats here every night.'),T('She','sad','a','sad','I know, I know. Give her a bun.'),T('She','tired','a','tired',"She can't sleep in that big bed."),
  T('You','kind','you','kindbun','Me? Kind? Go and wash the bowls!'),T('You','busy','you','busy','Forty bowls, and I have only two hands!')]},
 {p:'li',a:'wei',lv:2,c:[T('She','your daughter','a','family','My only one. This house is very quiet without her.',['your son','your mother','your wife']),T('She','nervous','a','dress','Is she? She tells me nothing.'),T('She','angry','a','angry','Yes. At me. Only at me.'),
  T('You','sad','you','list',"They aren't numbers. They're somebody's sons."),T('You','tired','you','tired','The night is long, and this list is longer.')]},
 {p:'wei',a:'coco',lv:2,c:[T('You','my friend','you','friend','Friend? Nobody says that to me.',['my mother','my son','my husband']),T('She','busy','a','busy','Ten dresses in ten days! Poor Coco!'),T('She','tired','a','tired','She sleeps on the silk. Look!'),
  T('You','nervous','you','dress','That is my wedding dress. My hands are cold.'),T('She','thirsty','a','thirsty','Then we drink tea first. The dress can wait.')]},
 {p:'coco',a:'zhou',lv:2,c:[T('He','your customer','a','buys','My best one! He buys, and buys, and buys.',['your son','your teacher','your daughter']),T('He','nervous','a','nervous',"It's for his wife. She doesn't like green!"),T('He','happy','a','happy',"It's his birthday, and his wife is home!"),
  T('You','busy','you','busy','Three customers, two hands, one Coco!'),T('You','thirsty','you','thirsty','I talk all day, and I have no tea!')]},
 /* level 3: they feel different things */
 {p:'guard',a:'guard2',lv:3,c:[T('You','tired','you','tired','I sleep standing up. Please tell nobody.'),T('He','hungry','a','hungry','He talks about noodles all night. All night!'),T('He','nervous','a','nervous',"It's his first night. Be nice to him."),
  T('You','cold','you','cold','The night is long, and my coat is thin.'),T('He','happy','a','happy',"He's a father now! It's a girl!")]},
 {p:'luo',a:'five',b:'sis',lv:3,c:[T('He','funny','a','funny',"Don't laugh! He does it all day."),T('She','angry','b','angry','Little Five has her comb again!'),T('They','hungry','ab','hungry','Two bowls each, and they want more!'),
  T('They','your children','ab','family','All mine! And you too, A-Luo.',['your parents','your teachers','your customers']),T('She','busy','b','busy','She works, and he plays. Every day!'),T('You','tired','you','tired','I get up before the drums. Every day!')]},
 {p:'an',a:'him',b:'wei',lv:3,c:[T('He','sick','a','sick',"Yes, he's very sick. Sit with him."),T('She','nervous','b','nervous',"She doesn't like doctors. Nobody does!"),T('They','tired','ab','tired','Let them sleep. Come, sit here.'),
  T('He','my boyfriend','a','love','I know, dear. He says your name all night.',['my son','my doctor','my teacher']),T('You','kind','you','kind','Shh. The little bird pays nothing.')]},
 {p:'feng',a:'five',b:'wei',lv:3,c:[T('She','sad','b','sad','I know, I know. Give her a bun.'),T('He','happy','a','happy','He has a new kite. Look at that face!'),T('They','hungry','ab','hungry',"Of course they are! It's my kitchen!"),
  T('You','busy','you','busy','Forty bowls, and I have only two hands!'),T('He','funny','a','funny',"That's my best bun! On his head!")]},
 {p:'coco',a:'zhou',b:'yu',lv:3,c:[T('He','nervous','a','nervous',"It's for his wife. She doesn't like green!"),T('She','angry','b','angry','She wants red silk. I have no red silk!'),T('They','your customers','ab','buys','Two at the same time! What a day!',['your children','your parents','your teachers']),
  T('They','thirsty','ab','thirsty','Tea for everybody! Wait a minute!'),T('You','happy','you','happy',"These flowers are for me! Shh, it's a secret.")]},
 {p:'li',a:'guo',b:'wei',lv:3,c:[T('She','your daughter','b','family','My only one. This house is very quiet without her.',['your son','your mother','your wife']),T('He','tired','a','tired','He sleeps on his horse. The horse is tired, too.'),T('They','nervous','ab','nervous','Everybody is nervous in this room.'),
  T('You','sad','you','list',"They aren't numbers. They're somebody's sons."),T('She','angry','b','angry','Yes. At me. Only at me.')]}
];
/* the English behind the tiles */
const PRON=['I','You','He','She','It','We','They'],AGREE={I:'am',You:'are',He:'is',She:'is',It:'is',We:'are',They:'are'},VERBS=['am','is','are'];
const PID={I:'i',You:'you',He:'he',She:'she',It:'it',We:'we',They:'they'};
const lastW=w=>w.split(' ').pop(),wid=w=>({children:'child',parents:'parent',teachers:'teacher',customers:'customer'})[lastW(w)]||lastW(w),full=q=>q.who+' '+AGREE[q.who]+' '+q.w+'.';
const FEEL=['tired','hungry','thirsty','happy','sad','angry','nervous','busy','proud','sick','cold','hot','kind'];
/* words that somebody could also see in the same picture */
const NEAR={tired:['sick','busy','sad','late'],hungry:['sad','thirsty','sick','angry'],thirsty:['hungry','hot','tired','sad'],busy:['tired','nervous','hot','proud','late','angry'],sad:['tired','sick','nervous','angry','busy'],happy:['proud','kind','busy','hot'],
 nervous:['sad','cold','hot','sick','busy','tired','late'],angry:['hot','sad','nervous','busy','late'],proud:['happy','kind','busy'],sick:['hot','tired','sad','cold','hungry','thirsty','late'],cold:['nervous','sick','sad','late'],hot:['tired','thirsty','sick','angry','nervous','busy'],kind:['happy','proud','busy'],funny:['happy','kind','hungry','proud']};
/* it goes both ways: a yawn that could be busy means a busy face that could be tired, so neither is ever a wrong tile beside the other */
Object.keys(NEAR).forEach(a=>NEAR[a].slice().forEach(b=>{if(NEAR[b]&&NEAR[b].indexOf(a)<0)NEAR[b].push(a);}));

/* ---------------- drawing in big pixels ---------------- */
const W2='#fffaf0',DK='#2a1710',RD='#c8342c',RL='#e8604a';
/* a box with a dark line round it, light on its top edge, dark at its foot */
const bx=(c,x,y,w,h,f,hi,lo)=>{R(c,x-1,y,w+2,h,DK);R(c,x,y-1,w,h+2,DK);R(c,x,y,w,h,f);if(hi)R(c,x,y,w,1,hi);if(lo)R(c,x,y+h-1,w,1,lo);};
const dots=(c,l,f)=>l.forEach(([x,y,w,h])=>R(c,x,y,w||1,h||1,f));
const rows=(c,m,x,y,pal)=>m.forEach((r,j)=>{for(let i=0;i<r.length;i++){const f=pal[r[i]];if(f)R(c,x+i,y+j,1,1,f);}});
/* the same scatter every time, so a wall doesn't boil */
const rng=s=>()=>{s=(s*16807)%2147483647;return (s-1)/2147483646;};
function glow(c,x,y,r,col,a){const g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');c.globalCompositeOperation='lighter';c.globalAlpha=a;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.globalAlpha=1;c.globalCompositeOperation='source-over';}
/* a column: red lacquer on a stone foot */
function column(c,x,top,y,w){w=w||9;R(c,x-1,top,w+2,y-top,DK);R(c,x,top,w,y-top,'#a62a20');R(c,x+1,top,2,y-top,'#d6503a');R(c,x+w-2,top,2,y-top,'#74170f');bx(c,x-2,y-4,w+4,5,'#b9b0a0','#ded6c6','#857b6c');}
/* a paper window with a wooden lattice; night: lit from inside is dark blue outside */
function lattice(c,x,y,w,h,night){bx(c,x-2,y-2,w+4,h+4,'#7a3b22','#a85c34','#4e2413');R(c,x,y,w,h,night?'#23305a':'#fff0c8');if(!night)R(c,x,y+h-6,w,6,'#f6dda2');else R(c,x,y,w,4,'#1a2448');
 for(let i=5;i<w;i+=6)R(c,x+i,y,1,h,'#8a4a28');for(let j=5;j<h;j+=6)R(c,x,y+j,w,1,'#8a4a28');}
function lantern(c,x,y,on){R(c,x,y-6,1,6,DK);bx(c,x-4,y,9,10,on===false?'#8c2a20':'#e2452f','#ff8a5a','#9a2015');R(c,x-2,y+1,1,8,'#ffb27a');R(c,x+2,y+1,1,8,'#a82a1c');R(c,x-3,y-1,7,1,'#e8b84a');R(c,x-3,y+10,7,1,'#e8b84a');R(c,x,y+11,1,4,'#e8b84a');}
/* floor boards or packed earth going away from her */
function floor(c,l,w,y,h,a,b,lo,earth){R(c,l,y,w,h,a);R(c,l,y,w,1,b);const q=rng(77);if(earth){for(let i=0;i<w*0.8;i++)R(c,l+Math.floor(q()*w),y+1+Math.floor(q()*(h-1)),1+Math.floor(q()*3),1,q()<0.5?b:lo);R(c,l,y+h-9,w,1,lo);R(c,l,y+h-8,w,1,b);}
 else{for(let j=4,k=4;j<h;j+=k,k+=1)R(c,l,y+j,w,1,lo);for(let j=0,k=4,o=0;j<h;j+=k,k+=1,o+=17)for(let i=l+(o%31);i<l+w;i+=31)R(c,i,y+j,1,k,lo);}}
function plaster(c,l,top,w,y,a,b,lo){R(c,l,top,w,y-top,a);const q=rng(31);for(let i=0;i<w*0.9;i++)R(c,l+Math.floor(q()*w),top+Math.floor(q()*(y-top)),1+Math.floor(q()*4),1,q()<0.5?b:lo);}
function beam(c,l,w,y,h){R(c,l,y-1,w,h+2,DK);R(c,l,y,w,h,'#7c3a20');R(c,l,y,w,1,'#b0653a');R(c,l,y+h-2,w,2,'#54230f');for(let i=l-l%26;i<l+w;i+=26){R(c,i,y+2,8,h-4,'#2f7f73');R(c,i+1,y+3,6,1,'#7fc7b4');R(c,i+3,y+3,2,h-6,'#e8b84a');}}
/* a shelf with things on it */
function jar(c,x,y,f,hi){bx(c,x,y-8,7,8,f,hi,'#3a2a22');R(c,x+1,y-10,5,2,'#d8c49a');R(c,x+1,y-7,1,5,hi);}
function roll(c,x,y,f,hi,lo,w){w=w||12;bx(c,x,y-5,w,5,f,hi,lo);R(c,x+w-3,y-4,2,3,W2);R(c,x+w-2,y-3,1,1,DK);}
const SILK=[['#c8342c','#f07a62','#861a14'],['#2f8f73','#7fd0b0','#17574a'],['#e8b84a','#fff0a8','#a87418'],['#4a6fb8','#94b4ea','#28407a'],['#d77aa0','#ffc0d6','#94405f'],['#f0e6d0','#ffffff','#b8a888'],['#7d57a0','#b796d6','#4c2f68']];
const tree=(c,x,y,h,q)=>{for(let i=0;i<h;i++)R(c,x+Math.round(Math.sin(i/9)*3),y-i,i<h*0.5?4:3,1,i%5?'#5a3826':'#7a5036');for(let i=0;i<120;i++){const a=q()*6.3,d=Math.sqrt(q())*22,px=Math.round(x+Math.cos(a)*d*1.25),py=Math.round(y-h-2+Math.sin(a)*d*0.62);R(c,px,py,3,2,q()<0.3?'#ffe6ee':q()<0.55?'#f4a9c0':'#e2809f');}};
const willow=(c,x,y,h,q)=>{R(c,x-1,y-h,6,h,DK);R(c,x,y-h,4,h,'#6b4a30');R(c,x,y-h,1,h,'#94693f');for(let i=0;i<34;i++){const sx=Math.round(x-26+i*1.7),dy=Math.round(Math.abs(i-17)*0.7),len=18+Math.floor(q()*26);for(let j=0;j<len;j++)R(c,sx+Math.round(Math.sin(j/7+i)*1.4),y-h-10+dy+j,1,1,j%4===0?'#c4dc6a':i%2?'#7faf4a':'#5e8f3a');}};

/* the rooms: c is in big pixels, x 0 is the middle, y 0 the line where people stand; l is the left edge, w how wide, top the highest row to fill */
const NIGHT={study:1,gate:1};
const ROOM={
 kitchen(c,l,w,top){
  plaster(c,l,top,w,-15,'#cda072','#dcb488','#b98a5c');R(c,l,-28,w,13,'#a87449');R(c,l,-28,w,1,'#7c4d2c');beam(c,l,w,-84,7);if(top<-100)for(let i=l;i<l+w;i+=22){R(c,i,top,5,-85-top,'#6b3a22');R(c,i,top,1,-85-top,'#94593a');}
  lattice(c,-62,-70,42,32);glow(c,-41,-54,60,'#ffe2a0',0.35);
  /* the brick stove with two pots */
  bx(c,82,-42,62,36,'#a8573a','#d08a62','#6e3020');for(let j=0;j<5;j++)for(let i=0;i<8;i++){R(c,82+i*8+(j%2)*4,-40+j*7,7,1,'#c47a56');R(c,82+i*8+(j%2)*4,-34+j*7,7,1,'#7e3a26');}
  bx(c,79,-46,68,4,'#8b8278','#b9b0a4','#5c544c');bx(c,102,-26,18,17,'#2a120a');R(c,104,-20,14,10,'#e2561e');R(c,106,-17,10,7,'#ffb43a');R(c,109,-14,4,4,'#fff0a0');glow(c,111,-16,46,'#ff8a2a',0.55);
  bx(c,86,-54,22,8,'#3a3632','#6a645c','#1c1916');R(c,84,-55,26,1,DK);bx(c,120,-58,18,12,'#b98a4a','#e6bd78','#7c5524');R(c,120,-54,18,1,'#7c5524');
  /* what hangs on the wall */
  R(c,30,-72,46,1,DK);for(const [x,f] of[[33,'#8b8278'],[42,'#b98a4a'],[51,'#8b8278']]){R(c,x+1,-71,1,9,DK);bx(c,x-1,-62,6,5,f,'#e0d6c4');}for(let i=0;i<5;i++){bx(c,63+(i%2)*4,-70+i*4,4,3,'#f3ead8','#ffffff','#b8a888');}
  /* the shelf of jars, left */
  bx(c,-150,-46,62,3,'#7a3b22','#a85c34');[['#5a7f8c','#9cc4d0'],['#8c5a3a','#c4885c'],['#3f6a4a','#7fae84'],['#a84a34','#e08a6c'],['#5a7f8c','#9cc4d0']].forEach((q,i)=>jar(c,-146+i*12,-47,q[0],q[1]));bx(c,-150,-26,62,3,'#7a3b22','#a85c34');for(let i=0;i<4;i++){bx(c,-146+i*14,-33,10,6,'#f3ead8','#ffffff','#b8a888');R(c,-146+i*14,-31,10,1,'#4a6fb8');}
  floor(c,l,w,-15,24,'#a87f5c','#c49a72','#87603f');},
 silk(c,l,w,top){
  plaster(c,l,top,w,-15,'#f0e2c8','#fbf2de','#dccaa8');beam(c,l,w,-84,7);if(top<-100){R(c,l,top,w,-85-top,'#caa878');for(let i=l;i<l+w;i+=16)R(c,i,top,3,-85-top,'#8c5a34');}
  /* hanging silk */
  for(const [x,i,h] of[[-150,1,52],[-134,4,44],[122,0,54],[138,2,46]]){const s=SILK[i];bx(c,x,-75,13,h,s[0]);R(c,x+1,-75,3,h,s[1]);R(c,x+9,-75,3,h,s[2]);for(let j=-70;j<-75+h-4;j+=9)R(c,x+5,j,3,3,s[1]);R(c,x-2,-77,17,2,'#7a3b22');}
  /* the wall of rolls */
  for(let k=0;k<3;k++){const y=-34-k*17;bx(c,-66,y,134,3,'#7a3b22','#a85c34','#4e2413');for(let i=0;i<9;i++){const s=SILK[(i*3+k*2)%7];roll(c,-64+i*15,y-1,s[0],s[1],s[2],12);if((i+k)%3)roll(c,-62+i*15,y-7,...SILK[(i+k*4+2)%7],10);}}
  R(c,-69,-76,3,60,'#5a2814');R(c,68,-76,3,60,'#5a2814');column(c,-88,top,-13);column(c,80,top,-13);
  glow(c,-110,-50,60,'#ffe2a0',0.3);floor(c,l,w,-15,24,'#b98a5c','#d8ac7c','#94683f');bx(c,-34,-10,70,12,'#a8343a','#d8646a','#74191f');for(let i=-31;i<34;i+=7)R(c,i,-6,3,3,'#e8b84a');},
 medicine(c,l,w,top){
  plaster(c,l,top,w,-15,'#d8cfae','#e8e0c4','#bfb48e');beam(c,l,w,-84,7);if(top<-100){R(c,l,top,w,-85-top,'#8c6a48');for(let i=l;i<l+w;i+=20)R(c,i,top,4,-85-top,'#5e3f28');}
  /* the wall of little drawers */
  bx(c,-70,-74,92,56,'#7c4526','#a8683e','#4e2413');for(let j=0;j<6;j++)for(let i=0;i<10;i++){R(c,-68+i*9,-72+j*9,8,8,'#9a5c36');R(c,-68+i*9,-72+j*9,8,1,'#c4885a');R(c,-68+i*9,-65+j*9,8,1,'#6a3a20');R(c,-65+i*9,-69+j*9,2,2,'#e8b84a');}
  lattice(c,34,-70,36,30);glow(c,52,-54,56,'#ffe8b0',0.4);
  /* herbs hang from the beam */
  for(const [x,f,g] of[[-140,'#6f8f4a','#a8c070'],[-126,'#a8743a','#d8a860'],[-112,'#6f8f4a','#a8c070'],[-98,'#8a5a80','#c090b4'],[86,'#6f8f4a','#a8c070'],[100,'#a8743a','#d8a860'],[114,'#8a5a80','#c090b4']]){R(c,x+3,-76,1,5,DK);R(c,x,-71,8,12,DK);R(c,x+1,-70,6,10,f);for(let i=0;i<4;i++)R(c,x+1+i*2-(i%2),-68+i*2,1,4,g);R(c,x+1,-71,6,1,RD);}
  bx(c,-150,-30,66,4,'#8c4f2c','#b9763f','#54230f');R(c,-146,-26,4,14,'#6a3a20');R(c,-92,-26,4,14,'#6a3a20');[['#5a7f8c','#9cc4d0'],['#8c5a3a','#c4885c'],['#3f6a4a','#7fae84']].forEach((q,i)=>jar(c,-144+i*12,-31,q[0],q[1]));bx(c,-104,-37,14,6,'#8b8278','#b9b0a4');R(c,-96,-44,2,9,'#b9b0a4');
  floor(c,l,w,-15,24,'#a88a64','#c8a87e','#866846');},
 pavilion(c,l,w,top){
  const q=rng(9);for(let y=top;y<-15;y++){const k=(y-top)/(-15-top);R(c,l,y,w,1,k<0.35?'#8fc4d8':k<0.6?'#aed6de':k<0.8?'#cfe6dc':'#dcebc8');}
  for(let i=0;i<5;i++)R(c,l+20+i*66,-72+i%2*8,26,3,'#f4fbf6');
  /* the garden: a wall with a dark roof, peach trees, grass */
  R(c,l,-42,w,18,'#f2e8d4');R(c,l,-42,w,1,DK);for(let i=l;i<l+w;i+=5){R(c,i,-47,5,5,'#4a4a54');R(c,i,-47,1,5,'#6e6e7a');R(c,i+4,-47,1,5,'#33333c');}R(c,l,-48,w,1,'#7e7e8a');R(c,l,-24,w,10,'#8fb45a');R(c,l,-24,w,1,'#b8d47c');for(let i=0;i<60;i++)R(c,l+Math.floor(q()*w),-23+Math.floor(q()*7),1,2,q()<0.5?'#b8d47c':'#6e9444');
  tree(c,-118,-16,34,q);tree(c,112,-16,38,q);tree(c,38,-18,24,q);
  beam(c,l,w,-84,8);if(top<-100){R(c,l,top,w,-85-top,'#8c2a20');for(let i=l;i<l+w;i+=12)R(c,i,top,4,-85-top,'#b9432e');}
  for(let i=l;i<l+w;i+=3){R(c,i,-75,1,3,'#e8b84a');}column(c,-104,top,-12,10);column(c,92,top,-12,10);
  /* a painted screen stands behind her */
  bx(c,-40,-66,68,52,'#7a3b22','#a85c34','#4e2413');R(c,-37,-63,62,44,'#fff4d8');R(c,-16,-63,1,44,'#7a3b22');R(c,4,-63,1,44,'#7a3b22');R(c,-37,-32,62,13,'#dfe6c4');for(const [x,y,h] of[[-31,-26,20],[-10,-24,26],[12,-26,18]]){for(let i=0;i<h;i++)R(c,x+Math.round(Math.sin(i/5)*2),y-i,1,1,'#5a3826');for(let i=0;i<9;i++)R(c,x-4+Math.floor(q()*9),y-h+Math.floor(q()*9),2,2,q()<0.5?'#e2809f':RL);}
  floor(c,l,w,-15,24,'#b0714a','#d0966a','#8a5030');glow(c,60,-40,70,'#fff0c0',0.25);},
 study(c,l,w,top){
  plaster(c,l,top,w,-15,'#6e5a58','#7c6866','#5c4a4a');beam(c,l,w,-84,7);if(top<-100){R(c,l,top,w,-85-top,'#3a2620');for(let i=l;i<l+w;i+=20)R(c,i,top,4,-85-top,'#54332a');}
  /* the round moon window */
  c.save();c.translate(0,10);for(let j=-17;j<=17;j++){const k=Math.round(Math.sqrt(17*17-j*j));R(c,-52-k-2,-55+j,k*2+4,1,DK);R(c,-52-k,-55+j,k*2,1,'#7a3b22');}for(let j=-14;j<=14;j++){const k=Math.round(Math.sqrt(14*14-j*j));R(c,-52-k,-55+j,k*2,1,'#1f2c58');}
  for(let j=-5;j<=5;j++){const k=Math.round(Math.sqrt(25-j*j));R(c,-49-k,-59+j,k*2,1,'#fdf3cc');}R(c,-52,-61,2,2,'#e6d8a4');dots(c,[[-62,-60],[-58,-48],[-42,-50],[-60,-52]],'#cfdcff');R(c,-53,-69,1,29,'#7a3b22');R(c,-66,-55,28,1,'#7a3b22');c.restore();
  /* scrolls in their pigeon holes */
  bx(c,18,-76,56,60,'#5a2c18','#8a4a28','#34160a');for(let j=0;j<4;j++)for(let i=0;i<4;i++){const x=21+i*13,y=-73+j*14;R(c,x,y,11,11,'#2c140a');const n=(i*5+j*3)%4;for(let k=0;k<=n;k++){const px=x+1+(k%3)*3,py=y+7-Math.floor(k/3)*3;R(c,px,py,3,3,'#f0e0b8');R(c,px+1,py+1,1,1,'#a8743a');}}
  /* armour on a stand */
  R(c,98,-52,2,38,'#5a2c18');R(c,90,-16,18,3,'#5a2c18');bx(c,90,-50,18,22,'#8a8478','#c8c2b4','#54504a');for(let j=0;j<5;j++)for(let i=0;i<6;i++){R(c,90+i*3,-49+j*4,2,3,'#b4ae9e');R(c,90+i*3,-47+j*4,2,1,'#6a655c');}R(c,90,-30,18,2,RD);bx(c,94,-61,10,9,'#8a8478','#d8d2c4','#54504a');R(c,98,-66,2,5,RD);
  /* a sword, and a lamp on a tall foot */
  R(c,-92,-66,3,38,DK);R(c,-91,-65,1,34,'#d8d8e0');R(c,-94,-38,7,2,'#e8b84a');R(c,-92,-36,3,7,RD);
  R(c,-118,-30,3,17,'#3a1c10');R(c,-124,-14,15,3,'#3a1c10');bx(c,-124,-44,15,14,'#ffdf8a','#fff6c8','#e0a040');R(c,-117,-44,1,14,'#c8843a');glow(c,-117,-37,90,'#ffb648',0.6);glow(c,90,-40,40,'#ff9a3a',0.12);
  floor(c,l,w,-15,24,'#6a4634','#8a5e46','#4e3022');},
 lane(c,l,w,top){
  for(let y=top;y<-40;y++){const k=(y-top)/(-40-top);R(c,l,y,w,1,k<0.3?'#7fc0e0':k<0.6?'#a4d4e6':'#d4e8e2');}const q=rng(5);
  R(c,l+30,-78,30,3,'#fff');R(c,l+38,-81,16,3,'#fff');R(c,l+210,-74,24,3,'#fff');
  /* the rammed-earth wall and a house with a long grey roof */
  R(c,l,-50,w,36,'#c99a62');for(let j=-50;j<-14;j+=6){R(c,l,j,w,1,'#a87a46');R(c,l,j+1,w,1,'#dcb47c');}for(let i=0;i<70;i++)R(c,l+Math.floor(q()*w),-49+Math.floor(q()*34),2,1,'#b0844e');R(c,l,-53,w,3,'#8c6236');R(c,l,-54,w,1,DK);
  R(c,-66,-52,132,38,'#f2e8d4');for(let i=0;i<30;i++)R(c,-64+Math.floor(q()*128),-50+Math.floor(q()*34),3,1,'#e0d2b4');for(let j=0;j<20;j++){const k=Math.round(j*0.9);R(c,-74-k+(j>16?-(j-16)*2:0),-74+j,148+k*2+(j>16?(j-16)*4:0),1,j<1?'#8a8a96':j>17?'#33333c':'#4e4e5a');}for(let i=-74;i<76;i+=6)for(let j=1;j<18;j++)R(c,i+Math.round((i/74)*j*0.7),-74+j,1,1,j%6?'#6a6a78':'#3a3a44');R(c,-76,-77,152,3,'#5c5c68');R(c,-76,-78,152,1,'#9a9aa8');
  lattice(c,-54,-46,24,20);bx(c,-14,-48,24,34,'#7a3b22','#a85c34','#4e2413');R(c,-2,-48,1,34,DK);dots(c,[[-5,-32,2,2],[1,-32,2,2]],'#e8b84a');column(c,-70,-55,-13,6);column(c,62,-55,-13,6);
  /* the round clay oven */
  for(let j=0;j<34;j++){const k=Math.round(20*Math.sqrt(1-Math.pow((33-j)/34,2)));R(c,104-k-1,-46+j,k*2+2,1,DK);R(c,104-k,-46+j,k*2,1,'#c0764a');R(c,104-k,-46+j,Math.max(2,Math.round(k*0.5)),1,'#dc9a68');R(c,104+k-5,-46+j,5,1,'#94522e');}bx(c,96,-30,17,16,'#2a120a');R(c,98,-24,13,10,'#e2561e');R(c,100,-20,9,6,'#ffb43a');glow(c,104,-20,44,'#ff8a2a',0.5);
  willow(c,-122,-14,50,q);floor(c,l,w,-15,24,'#d0a470','#e6c08c','#b0844e',1);
  bx(c,132,-34,30,3,'#8c4f2c','#b9763f');for(let i=0;i<4;i++){bx(c,133+i*7,-39,6,4,'#dc9a4a','#ffd28a','#94582a');}R(c,134,-31,2,18,'#6a3a20');R(c,156,-31,2,18,'#6a3a20');},
 gate(c,l,w,top){
  for(let y=top;y<-15;y++)R(c,l,y,w,1,y<-90?'#101a3c':y<-60?'#16224a':'#1e2c58');const q=rng(13);for(let i=0;i<40;i++)R(c,l+Math.floor(q()*w),top+Math.floor(q()*(-30-top)),1,1,q()<0.4?'#fff':'#8fa4d8');
  if(top<-100){for(let j=-7;j<=7;j++){const k=Math.round(Math.sqrt(49-j*j));R(c,-74-k,-122+j,k*2,1,'#fdf3cc');}R(c,-77,-124,3,2,'#e6d8a4');glow(c,-74,-122,40,'#8fa4e8',0.3);}
  /* the white wall with its stone foot, the red gate with gold studs */
  R(c,l,-58,w,44,'#c8c0c4');for(let i=0;i<60;i++)R(c,l+Math.floor(q()*w),-56+Math.floor(q()*36),3,1,q()<0.5?'#d8d0d2':'#b0a8b0');R(c,l,-24,w,10,'#6e6a76');for(let i=l;i<l+w;i+=13)R(c,i,-24,1,10,'#4a4652');R(c,l,-24,w,1,'#94909c');
  for(let i=l;i<l+w;i+=6){R(c,i,-66,6,8,'#3c3c4a');R(c,i,-66,1,8,'#5a5a6a');R(c,i+5,-66,1,8,'#262630');R(c,i+2,-59,3,2,'#262630');}R(c,l,-68,w,2,'#5a5a6a');R(c,l,-69,w,1,DK);
  bx(c,-46,-80,96,66,'#5a1610','#8c2a20');bx(c,-40,-72,41,58,'#b02a20','#de5a44','#74170f');bx(c,3,-72,41,58,'#b02a20','#de5a44','#74170f');for(let j=0;j<5;j++)for(let i=0;i<4;i++)for(const o of[-36,7]){R(c,o+i*10,-67+j*10,4,4,'#7c4a10');R(c,o+i*10,-67+j*10,3,3,'#e8b84a');R(c,o+i*10,-67+j*10,1,1,'#fff0a8');}
  bx(c,-6,-46,6,7,'#e8b84a','#fff0a8','#a87418');bx(c,4,-46,6,7,'#e8b84a','#fff0a8','#a87418');column(c,-60,top<-100?-96:top,-12,10);column(c,54,top<-100?-96:top,-12,10);
  if(top<-90)for(let j=0;j<16;j++){R(c,-84-j,-106+j,176+j*2,1,j<1?'#7a7a8a':j>13?'#1c1c26':'#3c3c4a');}
  lantern(c,-68,-56);lantern(c,72,-56);glow(c,-68,-50,60,'#ff8a3a',0.6);glow(c,72,-50,60,'#ff8a3a',0.6);
  floor(c,l,w,-15,24,'#7c6a68','#9a8682','#5c4c50',1);}
};

/* ---------------- how somebody really is ---------------- */
/* a thought: a white cloud with something in it; (x, y) is its middle */
function cloud(c,x,y,dir,w,h){w=w||26;h=h||20;const a=w>>1,b=h>>1,B=(f,o)=>{R(c,x-a-o,y-b+3-o,w+o*2,h-6+o*2,f);R(c,x-a+3-o,y-b-o,w-6+o*2,h+o*2,f);R(c,x-a-2-o,y-b+6-o,w+4+o*2,h-12+o*2,f);R(c,x-a+7-o,y-b-2-o,w-14+o*2,h+2+o*2,f);};
 for(const [d,k,z] of[[a+1,b-1,4],[a+5,b+4,2]]){R(c,x-dir*d-(z>>1)-1,y+k-1,z+2,z+2,DK);R(c,x-dir*d-(z>>1),y+k,z,z,'#fff');}B(DK,1);B('#ffffff',0);R(c,x-a+4,y+b-1,w-8,1,'#d5dee8');}
const bowl=(c,x,y,f)=>{R(c,x-8,y-7,17,1,DK);bx(c,x-7,y-6,15,3,'#f3ead8','#ffffff');R(c,x-5,y-3,11,2,'#f3ead8');R(c,x-6,y-3,1,2,DK);R(c,x+6,y-3,1,2,DK);R(c,x-4,y-1,9,1,DK);R(c,x-7,y-5,15,1,'#4a6fb8');if(f){R(c,x-6,y-9,13,3,f);R(c,x-4,y-11,9,2,f);R(c,x-5,y-9,3,1,'#fff');}else R(c,x-6,y-7,13,1,'#b8a888');};
const BUN=['.....#.....','...##o##...','..#wwowwo..','.#wowwwow#.','#wowwwwwow#','#wwwwwwwww#','#wwwwwwwss#','.#sssssss#.','..#######..'],bun=(c,x,y)=>rows(c,BUN,x-5,y-8,{'#':DK,w:'#fff8e8',o:'#c9a06a',s:'#e2c48f'});
const steam=(c,x,y,t)=>{for(let i=0;i<3;i++){const k=(t*0.7+i/3)%1;c.globalAlpha=(1-k)*0.8;R(c,x-4+i*4+Math.round(Math.sin(t*3+i)),Math.round(y-k*10),2,2,'#fff');c.globalAlpha=1;}};
const HRT=['.#.#.','#####','#####','.###.','..#..'],heart=(c,x,y,f)=>{for(const [a,b] of[[-1,0],[1,0],[0,-1],[0,1]])rows(c,HRT,x+a,y+b,{'#':DK});rows(c,HRT,x,y,{'#':f||'#ec4c5c'});R(c,x+1,y+1,1,1,'#ffc1c8');};
const stand=(c,x,y)=>{bx(c,x-9,y-13,19,3,'#8c4f2c','#b9763f','#54230f');R(c,x-7,y-10,2,10,'#6a3a20');R(c,x+6,y-10,2,10,'#6a3a20');};
const drop=(c,x,y,f)=>{R(c,x,y-1,1,1,f||'#6cc0f0');R(c,x-1,y,3,2,f||'#6cc0f0');R(c,x,y+2,1,1,f||'#3a8ccc');};
const ZED=['####','..#.','.#..','####'];
/* a painting on a scroll: the heads of two or three people, with a heart; the real faces of the scene */
function family(c,x,y,ids,t){const n=ids.length,w=n>2?46:36;R(c,x,y-60,1,5,DK);bx(c,x-(w>>1)-2,y-55,w+5,3,'#7a3b22','#a85c34');bx(c,x-(w>>1),y-52,w,32,'#fff4d8','#ffffff','#e2c48f');bx(c,x-(w>>1)-2,y-20,w+5,3,'#7a3b22','#a85c34');R(c,x-(w>>1)+2,y-50,w-4,28,'#d8e6cf');
 ids.forEach((id,i)=>{const im=pic(sheet(id)+'-walk.png'),d=WHO[id].hd||0;if(im)c.drawImage(im,10,2+d,28,Math.min(26,60-d),Math.round(x+(i-(n-1)/2)*(n>2?14:15))-14,y-48+(i?Math.min(6,d>8?6:2):0),28,26-(i?Math.min(6,d>8?6:2):0));});heart(c,x-2,y-51+Math.round(Math.sin(t*3)),'#ec4c5c');}
/* what: the picture; p {x, y (feet), dir (which side the thing stands), hd}; q: extra */
const SEE={
 tired(c,p,t){const y=p.y-60+p.hd,k=Math.sin(t*1.5),x=p.x+p.dir*24,u0=p.y-44+p.hd;/* a bed in the thought, and Zs on the other side */cloud(c,x,u0,p.dir);R(c,x-10,u0-1,20,6,DK);R(c,x-9,u0,18,3,'#4a6fb8');R(c,x-9,u0+3,18,1,'#28407a');R(c,x-9,u0-4,6,4,DK);R(c,x-8,u0-4,5,3,'#fff4dc');R(c,x-11,u0-6,2,13,'#7a3b22');R(c,x+9,u0-2,2,9,'#7a3b22');
  for(let i=0;i<3;i++){const u=(t*0.4+i/3)%1,z=i===1?1:2,xx=p.x-p.dir*(13+Math.round(u*15))-(p.dir>0?z*4:0),yy=Math.round(y+30-u*20);c.globalAlpha=u>0.8?(1-u)*5:1;ZED.forEach((r,j)=>{for(let a=0;a<4;a++)if(r[a]==='#')R(c,xx+a*z-1,yy+j*z-1,z+2,z+2,DK);});ZED.forEach((r,j)=>{for(let a=0;a<4;a++)if(r[a]==='#')R(c,xx+a*z,yy+j*z,z,z,'#fff');});c.globalAlpha=1;}
  if(k>0){R(c,p.x-1,y+20,4,4,DK);R(c,p.x,y+21,2,2,'#a83a3a');}R(c,p.x-4,y+18,3,1,'#8a6a8c');R(c,p.x+3,y+18,3,1,'#8a6a8c');},
 hungry(c,p,t){const x=p.x+p.dir*24;stand(c,x,p.y+1);bowl(c,x,p.y-12);cloud(c,x,p.y-44+p.hd,p.dir);bun(c,x,p.y-40+p.hd);steam(c,x,p.y-50+p.hd,t);const s=Math.floor(t*4)%2;for(const o of[-10,10]){R(c,p.x+o+s,p.y-26,1,2,DK);R(c,p.x+o-1+s,p.y-24,1,2,DK);R(c,p.x+o+s,p.y-22,1,2,DK);}},
 thirsty(c,p,t){const x=p.x+p.dir*24;stand(c,x,p.y+1);/* the tea bowl lies upside down, one last drop */bx(c,x-6,p.y-17,13,4,'#5a7f8c','#9cc4d0');R(c,x-3,p.y-19,7,2,'#5a7f8c');cloud(c,x,p.y-44+p.hd,p.dir);const u=p.y-44+p.hd;rows(c,['....#....','...#w#...','...#w#...','..#www#..','..#wwb#..','.#hwwwb#.','#hhwwwwb#','#hwwwwwb#','#wwwwwbb#','.#wwwbb#.','..#####..'],x-4,u-6+Math.floor(t*2)%2,{'#':DK,w:'#4aa8e0',h:'#c8ecff',b:'#2a78b8'});R(c,p.x,p.y-37+p.hd,3,3,'#e8707c');},
 busy(c,p,t,q){const x=p.x+p.dir*25,k=Math.round(Math.sin(t*5)*1);for(let i=0;i<6;i++){const y=p.y+1-i*6,o=i>2?k*(i-2>>1):0;if(q.room==='kitchen'||q.room==='lane'){bx(c,x-7+o,y-5,15,4,'#f3ead8','#ffffff','#b8a888');R(c,x-7+o,y-4,15,1,'#4a6fb8');}else if(q.room==='study'||q.room==='medicine'){bx(c,x-8+o,y-5,17,4,'#f0e0b8','#ffffff','#c8a870');R(c,x-2+o,y-5,3,4,RD);}else{const s=SILK[(i*3+1)%7];roll(c,x-9+o,y,s[0],s[1],s[2],18);}}
  for(let i=0;i<2;i++){const u=(t*1.4+i/2)%1;drop(c,p.x+(i?11:-10)+(i?1:-1)*Math.round(u*4),Math.round(p.y-54+p.hd+u*5));}},
 tears(c,p,t){const y=p.y-44+p.hd;for(let i=0;i<4;i++){const u=(t*0.8+i/4)%1,s=i%2?5:-3;drop(c,p.x+s+(i%2?1:-1)*Math.round(u*3),Math.round(y+u*24));}R(c,p.x-9,p.y,19,2,'#6cc0f0');R(c,p.x-6,p.y,8,1,'#c8ecff');},
 sad(c,p,t){SEE.tears(c,p,t);/* a letter, held tight */const x=p.x+p.dir*22;stand(c,x,p.y+1);bx(c,x-7,p.y-20,15,7,'#fffaf0','#ffffff','#d8c8a8');for(let j=0;j<2;j++)R(c,x-5,p.y-18+j*2,j?7:10,1,'#5a4a42');R(c,x+3,p.y-16,3,2,RD);},
 list(c,p,t,o){if(!o.calm)SEE.tears(c,p,t);const x=p.x+p.dir*24,y=p.y-62;bx(c,x-13,y,27,42,'#fff4d8','#ffffff','#d8b878');R(c,x-13,y+2,27,1,RD);for(let j=0;j<5;j++){text(c,String(j+1),x-8,y+9+j*7,8,DK,'center','J');R(c,x-4,y+8+j*7,14,1,j===2?RD:'#8a7a6a');R(c,x-4,y+10+j*7,9,1,'#b8a890');}},
 happy(c,p,t){const y=p.y-60+p.hd,x=p.x+p.dir*23;for(let i=0;i<3;i++){const u=(t*0.6+i/3)%1,xx=p.x+[-15,13,-11][i],yy=Math.round(y+16-u*16);c.globalAlpha=1-u*0.6;R(c,xx,yy,1,6,DK);R(c,xx-2,yy+5,3,2,DK);R(c,xx,yy,3,1,DK);c.globalAlpha=1;}
  R(c,p.x-6,y+20,3,2,'#ff9aa8');R(c,p.x+5,y+20,3,2,'#ff9aa8');stand(c,x,p.y+1);bx(c,x-4,p.y-22,9,9,'#5a7f8c','#9cc4d0');for(const [a,b,f] of[[-7,-32,'#e2809f'],[0,-36,RL],[6,-31,'#ffd45a'],[-2,-29,'#ffffff']]){R(c,x+a,p.y+b+3,1,6,'#4e8a3e');R(c,x+a-2,p.y+b-1,6,4,DK);R(c,x+a-1,p.y+b-2,4,6,DK);R(c,x+a-1,p.y+b-1,4,4,f);R(c,x+a,p.y+b,2,2,'#fff0a8');}},
 nervous(c,p,t){const y=p.y-56+p.hd;for(let i=0;i<4;i++){const u=(t*1.3+i/4)%1,s=i%2?1:-1;drop(c,p.x+s*(9+Math.round(u*6)),Math.round(y+i%3*3-Math.sin(u*3.1)*5));}
  const s=Math.floor(t*9)%2;for(const o of[-14,15]){R(c,p.x+o+s,p.y-28,1,3,DK);R(c,p.x+o-1+s,p.y-25,1,3,DK);R(c,p.x+o+s,p.y-22,1,3,DK);}if(p.row!==2)for(let i=0;i<5;i++)R(c,p.x-1+i,y+19+i%2,1,1,DK);},
 dress(c,p,t,o){/* the wedding dress on its stand: blue-green with gold */const x=p.x+p.dir*26,y=p.y;if(!o.calm)SEE.nervous(c,p,t);R(c,x,y-52,2,52,'#5a2c18');R(c,x-7,y-1,16,3,'#5a2c18');R(c,x-13,y-47,28,2,'#5a2c18');const k=(a,b,w,h,f)=>R(c,x+a,y+b,w,h,f);
  k(-15,-46,32,12,DK);k(-14,-45,30,10,'#2f8f8a');k(-14,-37,6,14,'#2f8f8a');k(10,-37,6,14,'#2f8f8a');k(-15,-37,1,15,DK);k(16,-37,1,15,DK);k(-8,-36,1,14,DK);k(9,-36,1,14,DK);k(-14,-24,6,2,'#e8b84a');k(10,-24,6,2,'#e8b84a');for(let j=0;j<34;j++){const w=8+Math.floor(j/5);k(-w,-36+j,w*2+2,1,DK);k(-w+1,-36+j,w*2,1,j%9===8?'#e8b84a':'#2f8f8a');k(-w+2,-36+j,2,1,'#6cc8c0');k(w-3,-36+j,3,1,'#1c5f60');}k(-2,-46,6,9,'#fff4dc');k(0,-46,2,9,RD);k(-9,-32,20,4,RD);k(-9,-32,20,1,RL);k(0,-28,2,14,RD);k(-6,-18,3,3,'#e8b84a');k(5,-12,3,3,'#e8b84a');},
 angry(c,p,t){const y=p.y-60+p.hd;c.globalAlpha=0.42;R(c,p.x-6,y+13,14,11,'#ff3a20');c.globalAlpha=1;for(let i=0;i<2;i++){const u=(t*1.1+i/2)%1,z=2+Math.round(u*4);c.globalAlpha=1-u;for(const s of[-1,1])R(c,p.x+s*(12+Math.round(u*7))-(z>>1)+1,Math.round(y+12-u*4),z,z,'#fff');c.globalAlpha=1;}
  const x=p.x+10,yy=y-1+Math.floor(t*5)%2;dots(c,[[x,yy,2,4],[x-3,yy+3,4,2],[x+4,yy,2,4],[x+5,yy+3,4,2],[x,yy+7,2,4],[x-3,yy+6,4,2],[x+4,yy+7,2,4],[x+5,yy+6,4,2]],'#e0281c');
  const q=p.x+p.dir*24;/* the broken bowl */for(const [a,b,w,h] of[[-10,-3,7,4],[-1,-5,6,5],[7,-2,5,3],[-4,1,4,2]]){bx(c,q+a,p.y+b,w,h,'#f3ead8','#ffffff');R(c,q+a,p.y+b+1,w,1,'#4a6fb8');}R(c,q-8,p.y-12,1,4,DK);R(c,q+2,p.y-14,1,4,DK);R(c,q+10,p.y-11,1,4,DK);},
 proud(c,p,t){const x=p.x+p.dir*26,y=p.y-60;/* his writing, with the teacher's red ring and a flower */bx(c,x-14,y+4,29,40,'#fff8e4','#ffffff','#d8b878');for(let j=0;j<4;j++)for(let i=0;i<18-j%2*5;i++)R(c,x-9+i,y+11+j*7+(Math.floor((i+j)/2)%2?0:2),1,2,DK);for(let a=0;a<24;a++)R(c,Math.round(x+5+Math.cos(a/24*6.3)*7),Math.round(y+34+Math.sin(a/24*6.3)*7),2,2,RD);R(c,x-6,y-2,13,7,DK);R(c,x-5,y-1,11,5,RD);R(c,x-2,y-1,5,5,'#ffd45a');
  const s=Math.floor(t*3)%3;for(const [i,a,b] of[[0,-13,-56],[1,14,-52],[2,-15,-34]]){const k=i===s?2:1;R(c,p.x+a-k,p.y+b,k*2+1,1,'#ffd45a');R(c,p.x+a,p.y+b-k,1,k*2+1,'#ffd45a');}},
 girl(c,p,t){SEE.proud(c,p,t);const x=p.x+p.dir*26,y=p.y-60,im=pic(sheet('wei')+'-walk.png');bx(c,x-14,y+4,29,40,'#d8e6cf','#ffffff','#d8b878');if(im)c.drawImage(im,10,2,28,36,x-14,y+7,28,36);heart(c,x-2,y-2);},
 sick(c,p,t){const y=p.y-60+p.hd,x=p.x+p.dir*24;if(p.row===2){R(c,p.x+4,y+19,4,3,'#ff7a6a');bx(c,p.x+1,y+9,8,4,'#e8f4fa','#ffffff','#a8c8dc');}else{R(c,p.x-6,y+19,4,3,'#ff7a6a');R(c,p.x+5,y+19,4,3,'#ff7a6a');bx(c,p.x-5,y+9,13,4,'#e8f4fa','#ffffff','#a8c8dc');}steam(c,p.x+1,y+6,t);stand(c,x,p.y+1);bowl(c,x,p.y-12,'#5a3a1e');steam(c,x,p.y-24,t+0.4);if(Math.sin(t*2.2)>0.4){for(const [a,b] of[[9,24],[12,22],[12,26]])R(c,p.x+p.dir*a,y+b,2,2,'#fff');R(c,p.x,y+23,3,3,DK);}},
 love(c,p,t){const x=p.x+p.dir*31,y=p.y-46,im=pic(sheet('her')+'-walk.png'),k=Math.round(Math.sin(t*4));cloud(c,x,y,p.dir,34,30);if(im)c.drawImage(im,12,2,24,25,x-12,y-12,24,25);heart(c,x+(p.dir>0?13:-17),y-16+k);heart(c,p.x-13,p.y-58+p.hd-k);heart(c,p.x+10,p.y-62+p.hd+k,'#ff8aa0');},
 friend(c,p,t){const x=p.x+p.dir*35,y=p.y-40,k=Math.round(Math.sin(t*4));bx(c,x-20,y-15,40,28,'#fff4d8','#ffffff','#e2c48f');['her','wei'].forEach((id,i)=>{const im=pic(sheet(id)+'-walk.png');if(im)c.drawImage(im,12,3,24,24,x-21+i*17,y-12,24,24);});heart(c,x-2,y-19+k,'#ffd45a');heart(c,x-24,y-12-k);heart(c,x+19,y-12+k);},
 cold(c,p,t){const y=p.y-60+p.hd,s=Math.floor(t*10)%2;c.globalAlpha=0.35;R(c,p.x-6,y+12,14,12,'#4a90ff');c.globalAlpha=1;for(const o of[-14,-17,15,18]){R(c,p.x+o+s,p.y-34,1,4,'#cfe6ff');R(c,p.x+o-1+s,p.y-30,1,4,'#cfe6ff');R(c,p.x+o+s,p.y-26,1,4,'#cfe6ff');}const u=(t*0.6)%1;c.globalAlpha=1-u;R(c,p.x+p.dir*(8+Math.round(u*8))-2,y+22-Math.round(u*4),5+Math.round(u*3),4,'#eaf4ff');c.globalAlpha=1;
  const q=rng(3);for(let i=0;i<12;i++){const w=(t*0.35+q())%1,xx=p.x-26+Math.floor(q()*54),yy=Math.round(p.y-62+w*60);R(c,xx-1,yy,3,1,'#fff');R(c,xx,yy-1,1,3,'#fff');}},
 hot(c,p,t){const y=p.y-60+p.hd;c.globalAlpha=0.4;R(c,p.x-6,y+13,14,11,'#ff4a20');c.globalAlpha=1;for(let i=0;i<5;i++){const u=(t*1.1+i/5)%1;drop(c,p.x+[-9,10,-7,9,-11][i],Math.round(y+10+u*22));}const x=p.x+p.dir*24;/* a fire pan and a paper fan */bx(c,x-9,p.y-7,19,7,'#5c544c','#8b8278');for(let i=0;i<4;i++){const h=8+Math.round(Math.sin(t*9+i*2)*3);R(c,x-7+i*4,p.y-7-h,4,h,'#e2561e');R(c,x-6+i*4,p.y-6-(h>>1),2,h>>1,'#ffd45a');}for(let i=0;i<3;i++){const u=(t*0.8+i/3)%1;c.globalAlpha=1-u;R(c,x-6+i*6+Math.round(Math.sin(u*9)),Math.round(p.y-22-u*18),1,4,'#ff8a3a');c.globalAlpha=1;}},
 kind(c,p,t){const x=p.x+p.dir*24,k=Math.floor(t*3)%6===0?1:0;stand(c,x,p.y+1);/* a small bird with its wing tied up */const y=p.y-13;R(c,x-6,y-9,12,9,DK);R(c,x-5,y-8,10,7,'#5a9ad0');R(c,x-5,y-3,10,2,'#e8f0f4');R(c,x+3,y-13+k,8,8,DK);R(c,x+4,y-12+k,6,6,'#5a9ad0');R(c,x+7,y-10+k,1,2,DK);R(c,x+10,y-9+k,3,2,'#f0a030');R(c,x-9,y-7,4,3,DK);R(c,x-8,y-6,3,1,'#3a6fa0');R(c,x-4,y-8,6,5,W2);R(c,x-2,y-7,2,3,RD);R(c,x-3,y-6,4,1,RD);heart(c,x-2,y-22+Math.round(Math.sin(t*3)*1.4));heart(c,p.x+p.dir*12-2,p.y-52+p.hd-Math.round(Math.sin(t*3)));},
 kindbun(c,p,t){const x=p.x+p.dir*24;stand(c,x,p.y+1);bowl(c,x,p.y-12,'#f0dca8');bun(c,x,p.y-20);steam(c,x,p.y-30,t);heart(c,x-2,p.y-44+Math.round(Math.sin(t*3)*1.4));heart(c,p.x+p.dir*12-2,p.y-52+p.hd-Math.round(Math.sin(t*3)));/* a cat gets one, too */const q=x-p.dir*17,y=p.y+3;rows(c,['.#...#......','#o#.#o#.....','#ooooo#...#.','#o#o#o#..#o#','#oowoo#..#o#','.#ooo####oo#','..#ooooooo#.','..#oowwooo#.','..#oowwooo#.','..#o##.#o##.','..##...##...'],q-6,y-11,{'#':DK,o:'#e8a04a',w:'#fff4dc'});},
 funny(c,p,t){const y=p.y-60+p.hd,k=Math.round(Math.abs(Math.sin(t*5))*2);bun(c,p.x+1,y+6-k);bun(c,p.x+1,y-1-k*2);R(c,p.x,y+22,4,4,'#e8506a');for(const [a,b] of[[-16,8],[16,4],[-14,22]]){R(c,p.x+a,y+b-k,1,4,DK);R(c,p.x+a,y+b-k+5,1,1,DK);}bun(c,p.x+p.dir*Math.round(20+Math.sin(t*4)*3),Math.round(p.y-24-Math.abs(Math.sin(t*4))*16));},
 heavy(c,p,t){const k=Math.floor(t*6)%2;for(let i=0;i<3;i++){const q=SILK[[0,2,1][i]],y=p.y-20-i*8+k;bx(c,p.x-27,y,55,7,q[0],q[1],q[2]);R(c,p.x+24,y+1,4,5,W2);R(c,p.x+25,y+3,2,1,DK);for(let a=-20;a<20;a+=10)R(c,p.x+a,y+2,3,3,q[1]);}for(const o of[-9,6]){bx(c,p.x+o,p.y-15+k,4,4,'#f0b088');}
  for(let i=0;i<4;i++){const u=(t*1.2+i/4)%1;drop(c,p.x+[-12,13,-14,11][i],Math.round(p.y-54+u*14));}for(const o of[-32,32]){R(c,p.x+o,p.y-30,1,9,DK);R(c,p.x+o-2,p.y-23,5,1,DK);R(c,p.x+o-1,p.y-22,3,1,DK);R(c,p.x+o,p.y-21,1,1,DK);}},
 late(c,p,t){const x=p.x+p.dir*26;/* a big candle, almost gone, and the moon high up */stand(c,x,p.y+1);R(c,x-8,p.y-16,17,3,DK);R(c,x-7,p.y-16,15,2,'#f3e4b8');R(c,x-4,p.y-20,9,5,DK);R(c,x-3,p.y-19,7,4,'#fff4d0');const f=Math.floor(t*8)%2;R(c,x-1,p.y-26-f,3,6+f,'#ffb43a');R(c,x,p.y-24,1,3,'#fff0a0');cloud(c,x,p.y-46,p.dir,30,24);R(c,x-11,p.y-55,23,18,'#1f2c58');R(c,x-12,p.y-53,25,14,'#1f2c58');rows(c,['...###...','..##.....','.##......','###......','###......','###......','.##....#.','..#####..','...###...'],x-4,p.y-51,{'#':'#fdf3cc'});dots(c,[[x-9,p.y-51],[x-8,p.y-42],[x+8,p.y-50],[x+4,p.y-47]],'#fff');},
 family(c,p,t,q){const ids=q.a&&q.b&&q.on==='ab'?[q.p,q.a,q.b]:[q.p,q.on==='b'?q.b:q.a];family(c,q.mid+(q.off||0),p.y,ids,t);heart(c,p.x-2,p.y-68+p.hd+Math.round(Math.sin(t*3)));},
 buys(c,p,t){const x=p.x+p.dir*21,y=p.y-30+Math.round(Math.sin(t*4));/* a string of coins held out */for(let i=0;i<4;i++){R(c,x-3,y-2+i*5,7,6,DK);R(c,x-2,y-1+i*5,5,4,'#d8a040');R(c,x-1,y-1+i*5,2,1,'#fff0a8');R(c,x,y+i*5,1,2,DK);}cloud(c,x,p.y-48+p.hd,p.dir);const s=SILK[0];roll(c,x-8,p.y-43+p.hd,s[0],s[1],s[2],16);roll(c,x-7,p.y-49+p.hd,...SILK[1],14);}
};
/* the small pictures on the word tiles (level 1): a face, 14 x 14 */
function moji(c,id,x,y){const r=(a,b,w,h,f)=>R(c,x+a,y+b,w,h,f),f={angry:'#ff7a5a',sick:'#b8d878',cold:'#9cc8ff',hot:'#ff9a5a'}[id]||'#ffd45a',I=INK;
 if(id==='late'||id==='early'){step(c,x,y,14,14,I);step(c,x+1,y+1,12,12,id==='late'?'#1f2c58':'#8fd0f0');if(id==='late'){r(5,3,5,8,'#fdf3cc');r(4,4,3,6,'#1f2c58');}else{r(5,7,5,5,'#ffd45a');r(7,4,1,2,'#ffd45a');r(3,8,1,1,'#ffd45a');r(11,8,1,1,'#ffd45a');}return true;}
 if(id==='heavy'){r(2,4,10,9,I);r(5,1,4,4,I);r(3,5,8,7,'#8b8278');r(6,2,2,2,'#fff4dc');return true;}if(id==='cheap'){r(3,1,8,12,I);r(4,2,6,10,GOLD);r(6,4,2,6,'#fff0b8');return true;}
 if(FEEL.indexOf(id)<0&&id!=='funny')return false;step(c,x,y,14,14,I);step(c,x+1,y+1,12,12,f);
 const eye=(a,b,h)=>{r(4,a,1.5,h||2,I);r(8.5,b==null?a:b,1.5,h||2,I);};
 if(id==='tired'){r(3,6,3,1,I);r(8,6,3,1,I);r(6,8,3,3,I);r(11,0,3,1,I);r(12,1,1,1,I);r(11,2,3,1,I);}else if(id==='sad'){eye(5);r(5,10,4,1,I);r(4,11,1,1,I);r(9,11,1,1,I);r(3,8,2,3,'#4aa8e0');}
 else if(id==='happy'){r(3,5,1,1,I);r(4,4,1,1,I);r(5,5,1,1,I);r(8,5,1,1,I);r(9,4,1,1,I);r(10,5,1,1,I);r(4,8,6,1,I);r(5,9,4,2,'#c8342c');}else if(id==='angry'){r(3,3,2,1,I);r(5,4,1,1,I);r(9,3,2,1,I);r(8,4,1,1,I);eye(5);r(4,10,6,1,I);}
 else if(id==='nervous'){eye(4);r(3,9,2,1,I);r(5,10,2,1,I);r(7,9,2,1,I);r(9,10,2,1,I);r(11,2,2,3,'#4aa8e0');}else if(id==='hungry'){eye(4);r(5,8,4,3,I);r(6,10,2,3,'#e8506a');}else if(id==='thirsty'){eye(4);r(5,8,4,2,I);r(10,8,3,4,'#4aa8e0');r(11,7,1,1,'#4aa8e0');}
 else if(id==='busy'){eye(4);r(4,9,6,1,I);r(1,0,4,3,'#c8342c');r(5,-1,4,3,'#4a6fb8');r(9,0,4,3,'#2f8f73');}else if(id==='proud'){r(3,5,3,1,I);r(8,5,3,1,I);r(5,9,4,1,I);r(9,8,1,1,I);r(9,10,4,4,'#c8342c');r(10,11,2,2,GOLD);}
 else if(id==='sick'){eye(5);r(4,10,6,1,I);r(2,2,10,2,'#fff');r(3,8,2,1,'#ff7a6a');r(9,8,2,1,'#ff7a6a');}else if(id==='cold'){eye(4);r(4,9,1,1,I);r(5,10,1,1,I);r(6,9,1,1,I);r(7,10,1,1,I);r(8,9,1,1,I);r(9,10,1,1,I);r(1,1,2,2,'#fff');r(11,2,2,2,'#fff');}
 else if(id==='hot'){eye(4);r(6,8,3,3,I);r(3,6,1,3,'#4aa8e0');r(10,6,1,3,'#4aa8e0');}else if(id==='kind'){eye(4);r(4,8,1,1,I);r(5,9,4,1,I);r(9,8,1,1,I);r(9,9,2,2,'#ec4c4c');r(11,9,2,2,'#ec4c4c');r(10,11,2,1,'#ec4c4c');}else{eye(4);r(4,8,6,1,I);r(6,9,3,3,'#e8506a');}
 return true;}
/* the red stamps, 11 x 11 */
const SEAL={pot:['...........','....###....','..#######..','.#########.','###########','.#########.','.#########.','.#########.','..#######..','...#...#...','...........'],
 silk:['...........','.#########.','.#.......#.','.#########.','...........','.#########.','.#.......#.','.#########.','...........','.#########.','...........'],
 leaf:['......####.','....######.','...###.###.','..###.####.','..##.#####.','.##.#####..','.#.#####...','.#####.....','.#.........','#..........','...........'],
 flower:['....###....','...#####...','.##.###.##.','####.#.####','#####.#####','####.#.####','.##.###.##.','...#####...','....###....','...........','...........'],
 scroll:['.#########.','.#.......#.','..#######..','..#.....#..','..#.###.#..','..#.....#..','..#.###.#..','..#.....#..','..#######..','.#.......#.','.#########.'],
 bun:['...........','....###....','..##.#.##..','.###.#.###.','.#########.','###########','###########','.#########.','...........','.#.#.#.#.#.','...........'],
 spear:['.....#.....','....###....','...#####...','....###....','..#######..','.....#.....','.....#.....','.....#.....','.....#.....','.....#.....','.....#.....']};
const seal=(c,k,x,y,z)=>{step(c,x,y,13*z+6,13*z+6,'#8c1a14');step(c,x+1,y+1,13*z+4,13*z+4,'#d03a2c');SEAL[k].forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]==='#')R(c,x+3+z+i*z,y+3+z+j*z,z,z,'#fff0dc');});};

/* things that stay in the picture while they talk about them */
const STAYS=['dress','list','family','friend','girl','proud','kind','kindbun','busy','happy','late','heavy','buys'];
const TINT={who:['#fff4dc','#e2c48f'],verb:['#d8f0dc','#9ccaa4'],word:['#ffe9b0','#dcb65c']};
const END='The film is quiet. Now everybody is real.';

MiniGames.titles.offscript='Off the Script';
MiniGames.register('offscript',function(){
 const g={rulebook:true,controls:'tap',outro:true,view:{minH:288},voice:'nar',capX:330,clock:[0,34,33,31],cfg:{warm:2,rush:6},minWords:5,maxWords:12,title:'OFF THE SCRIPT',
  card:{who:'tang-feng',host:'Auntie Feng',goal:'Look at them. Then tell them one true thing!'}};

 /* ================= who comes, and what is true about them ================= */
 g.makeWords=function(list,ctx,opts){
  const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1)),skin=ctx&&ctx.place;let all=shuffle(SCENES.filter(s=>s.lv===lv));
  const first=all.find(s=>s.p===(skin==='silkcoco'?'coco':skin));if(first)all=[first].concat(all.filter(s=>s!==first));
  {const f=WHO[(first||all[0]).p];this.card=Object.assign({},this.card,{host:f.n,who:f.sheet});}
  this.plan=all.slice(0,3).map(s=>{const c=shuffle(s.c.slice());/* the story's own sentence comes early: what level 2 and 3 are about */if(lv>1){const i=c.findIndex(q=>q.on!=='you'&&q.on!=='i');if(i>0)c.unshift(c.splice(i,1)[0]);if(lv===3){const j=c.findIndex(q=>q.on==='ab');if(j>2)[c[2],c[j]]=[c[j],c[2]];}}return {s,c,goal:3,done:0,used:[]};});
  const ids=[];this.plan.forEach(p=>p.c.slice(0,3).forEach(q=>{const id=wid(q.w);if(ids.indexOf(id)<0)ids.push(id);}));this.known=(ctx&&ctx.known||[]).map(String);
  return ids.map(id=>this.entry(id)).filter(Boolean);};
 g.entry=function(id){const o=Object.assign({},S.word(id)||{id,t:id});o.isNew=!(this.known&&this.known.indexOf(id)>=0);if(o.pic!==true)o.draw=(c,x,y,s)=>{c.save();c.translate(x,y);c.scale(s*0.85,s*0.85);const ok=moji(c,id,0,0);c.restore();if(!ok)S.hearIcon(c,x,y,s);};return o;};
 g.scenes=SCENES;/* for the checks and the test page */
 g.init=function(rt){
  this.rt=rt;const all={her:1};this.plan.forEach(p=>['p','a','b'].forEach(k=>{if(p.s[k])all[p.s[k]]=1;}));['wei'].concat(Object.keys(all)).forEach(id=>S.preload([sheet(id)+'-walk.png',sheet(id)+'-talk.png']));
  this.i=0;this.ph='gap';this.w=0.1;this.q=null;this.sel={};this.grain=0.2;this.quiet=0;this.stamps=[];this.take=1;this.talk=null;this.show=0;this.tries=0;this.fix=null;this.blink=0;this.act=0;this.ft=0;this.hand=null;this.over=false;this.leader=0;this.lt=0;this.kick=0;this.rooms={};
  /* a new round of the same words (Again): the same people, their sentences in a new order */
  this.plan.forEach(p=>{p.goal=3;p.done=0;p.used=[];});
  const q=rt.dir.q,demo=q[0]&&q[0].demo?q[0]:null;this.demo=!!demo;if(demo)this.plan[0].goal=4;
  const seq=[].concat(...this.plan.map(p=>p.c.slice(0,3).map(c=>this.entry(wid(c.w))))).slice(0,8);rt.dir.q=(demo?[Object.assign(demo,{word:seq[0]})]:[]).concat(seq.map((w,i)=>({word:w,phase:i<2?'warm':'rush',pic:false,text:i<2})));
  this.onView(rt.vw);};
 /* the round is as long as what is still to say: the runner's list of questions follows the people, not the other way round */
 g.sync=function(){const d=this.rt.dir,left=this.plan.slice(this.i).reduce((a,p)=>a+Math.max(0,p.goal-p.done),0),demo=d.q[0]&&d.q[0].demo?1:0;let n=left-demo-1;if(left<=0){d.q=[];d.finale=true;return;}
  if(n<0)n=0;while(d.q.length-demo>n)d.q.pop();while(d.q.length-demo<n)d.q.push({word:this.rt.words[0],phase:'rush',pic:false,text:false});if(!d.q.length)d.finale=false;};
 g.onView=function(v){
  const fl=this.fl=Math.round(v.H-v.bot);this.th=fl>420?56:fl>330?48:44;this.ty=fl-this.th-4;this.sh=fl>330?40:34;this.sy=this.ty-this.sh-5;this.by=this.sy-13;/* the bottom of the picture, over the strip of film */this.px=this.by>300?3:2;this.gy=this.by-Math.round(this.px*5);this.rooms={};this.lay();};

 /* ================= tiles ================= */
 g.tiles=function(){
  const q=this.q,sc=this.plan[this.i].s,lv=this.level,lm=!!WHO[sc.p].m;let who;
  if(lv===1)who=q.who==='It'?['I','You','It','They']:['I','You',lm?'She':'He','They'];
  else if(sc.b)who=['You','He','She','They'];else who=q.who==='I'?['I','You','He','She']:lv===2?['You','He','She',Math.random()<0.5?'They':'I']:['You','He','She','They'];
  who=PRON.filter(p=>who.indexOf(p)>=0);
  let words;const mine=sc.c.map(c=>c.w);
  if(q.wrong)words=[q.w].concat(shuffle(q.wrong).slice(0,q.w.indexOf(' ')>0?2:3));
  else{const no=(NEAR[q.w]||[]).concat(mine),ok=shuffle(FEEL.filter(w=>w!==q.w&&no.indexOf(w)<0));words=[q.w];/* "You are late!" is her line, so it is a good trap; never beside "I", because Chloe may well be late, and only when the answer is about Auntie Feng: nobody can see whether the Lady is late */if(sc.p==='feng'&&q.who==='You'&&q.w!=='late'&&who.indexOf('I')<0)words.push('late');for(const w of ok)if(words.length<4&&words.indexOf(w)<0)words.push(w);
   if(words.length<4)for(const w of shuffle(['kind','proud','hot','sick']))if(words.length<4&&words.indexOf(w)<0&&(NEAR[q.w]||[]).indexOf(w)<0&&!sc.c.some(c=>c.w===w&&c.who===q.who))words.push(w);}
  this.opt={who,verb:VERBS.slice(),word:shuffle(words)};this.sel={};this.lay();};
 g.lay=function(){
  if(!this.opt||this.ty==null)return;const y=this.ty,h=this.th,o=this.opt,out=[],put=(k,list,x,w,gap)=>list.forEach((s,i)=>out.push({id:k+':'+s,k,s,x:Math.round(x+i*(w+gap)),y,w:Math.round(w),h}));
  put('who',o.who,4,48,4);put('verb',o.verb,216,46,4);const n=o.word.length,w=(262-(n-1)*4)/n;put('word',o.word,374,w,4);this.tile=out;
  const s=this.sy,sh=this.sh;this.slot={who:{x:104,y:s,w:86,h:sh},verb:{x:194,y:s,w:70,h:sh},word:{x:268,y:s,w:146,h:sh}};this.sayB={id:'say',x:424,y:s-(44-sh>0?44-sh:0),w:212,h:Math.max(44,sh)};};
 g.ready=function(){return !this.fix&&!!(this.sel.who&&this.sel.verb&&this.sel.word);};
 g.live=function(){const t=this.rt.turn;return this.ph==='loop'&&!!t&&!t.done&&!this.rt.ending;};
 g.targets=function(){if(!this.live()||!this.tile)return [];const o=this.tile.map(t=>({id:t.id,x:t.x,y:t.y,w:t.w,h:t.h}));if(this.ready())o.push(this.sayB);return o;};
 g.pick=function(id){
  if(!this.live())return;if(this.fix){this.unfix();if(id==='say')return;}if(id==='say'){if(this.ready())this.speakIt();return;}
  const k=id.slice(0,id.indexOf(':')),s=id.slice(k.length+1);if(this.sel[k]===s){delete this.sel[k];Sound.pop();return;}this.sel[k]=s;this.pop=k;this.popT=0.18;Sound.pick();};

 /* ================= one sentence ================= */
 g.ask=function(){
  const rt=this.rt;let p=this.plan[this.i];if(!p||p.done>=p.goal){this.finish();return;}
  this.sync();const t=rt.nextTurn();if(!t){if(rt.noMore)this.finish();return;}
  let c=null;const free=p.c.filter(q=>p.used.indexOf(q)<0);if(t.phase==='again')c=free.find(q=>wid(q.w)===t.word.id||AGREE[q.who]===t.word.id||PID[q.who]===t.word.id);c=c||free[0]||(p.missed&&p.missed!==this.q?p.missed:null)||pick(p.c.filter(q=>q!==this.q));
  p.used.push(c);this.q=c;const e=this.entry(wid(c.w)),m=rt.dir.met;t.word=e;/* what the card shows is what she met */
  const had=m.findIndex(w=>w.id===e.id);if(had<0)m[m.length?m.length-1:0]=e;
  if(!m.some(w=>w.id===e.id))m.push(e);
  if(window.UI)try{UI.answer=e.id;}catch(err){}
  t.said=WHO[p.s.p].line;this.tiles();this.ph='loop';this.take=1;this.lastTake=1;this.tries=0;this.show=0;this.fix=null;this.act=0;this.hand=null;this.lt=0;this.quiet=0;this.idle=0;this.kick=1;this.script(true);};
 /* the scripted line, louder every time round; the clock waits only for the first one */
 g.script=function(wait){const p=this.plan[this.i],w=WHO[p.s.p];this.talk={s:w.line,k:'script'};this.sayT=1.1+w.line.length*0.055;S.speak(this.rt,[[w.v,w.line]]);if(!wait)this.rt.talkT=0;};
 g.speakIt=function(){
  const rt=this.rt,t=rt.turn,q=this.q,s=this.sel,sc=this.plan[this.i].s,me=s.who+' '+s.verb+' '+s.word+'.';this.said=me;this.act=-0.4;this.hopT=0.35;const at={x:this.slot.verb.x+35,y:this.sy+4};
  const miss=(id,fix)=>{this.fix=Object.assign({t:2.4},fix);rt.fxWrong(at.x+(fix.k==='who'?-80:0),this.sy);this.tries++;if(!t.missed&&!t.demo){const w=this.entry(id);if(w&&t.word.id!==id){t.word=w;if(!rt.dir.met.some(o=>o.id===id))rt.dir.met.push(w);}rt.markMiss(t);this.plan[this.i].missed=q;}};
  if(s.verb!==AGREE[s.who]){miss(AGREE[s.who],{k:'verb',bad:s.verb,good:AGREE[s.who],at:s.who});this.glitch(s.who+' '+AGREE[s.who]+'.');return;}
  if(s.who===q.who&&s.word===q.w){this.right();return;}
  if(s.word===q.w&&/^(He|She)$/.test(s.who)&&/^(He|She)$/.test(q.who)){miss(PID[q.who],{k:'who',bad:s.who,good:q.who});this.glitch(q.who+' '+AGREE[q.who]+'.');return;}
  /* good English, but not true */
  rt.slip();this.tries++;Sound.tone(300,0.12,'triangle',0.06,220);if(s.word===q.w&&q.who==='You')S.toast(this,WHO[sc.p].m?'You are talking to him.':'You are talking to her.',2.4);else S.toast(this,s.word===q.w?'Who is it? Look again.':'Not true! Look again.',2);
  if(this.tries>1)this.show=4;this.glitch();};
 /* a blink, a jump in the film, and the same line again */
 g.glitch=function(fix){const rt=this.rt;this.blink=0.5;this.jump=0.35;rt.lockT=Math.max(rt.lockT||0,0.9);if(rt.failed||rt.ending)return;const w=WHO[this.plan[this.i].s.p];this.talk={s:w.line,k:'script'};this.sayT=1.6+w.line.length*0.055;this.sel=this.fix?Object.assign({},this.sel):{};S.speak(rt,(fix?[['nar',fix]]:[]).concat([[w.v,w.line]]));if(this.tries>1)this.show=4;};
 /* the slip was shown and put right: only that slot is empty again */
 g.unfix=function(){if(!this.fix)return;delete this.sel[this.fix.k];this.fix=null;};
 g.right=function(){
  const rt=this.rt,t=rt.turn,q=this.q,p=this.plan[this.i];if(!t.missed&&!t.demo&&!t.hint){[PID[q.who],AGREE[q.who]].concat(/^(my|your) /.test(q.w)?[q.w.split(' ')[0]]:[]).forEach(id=>{if(id!==t.word.id&&S.word(id))rt.test(id,true);});}
  rt.fxRight(this.slot.word.x+60,this.sy+2);if(t.special)rt.fxHearts(320,this.by-60);if(t.missed)p.goal=Math.min(4+(this.demo&&this.i===0?1:0),p.goal+1);p.done++;rt.endTurn();
  this.ph='still';this.w=1.5;this.talk=null;this.blink=0;this.slow=1.4;S.speak(rt,[['nar',full(q)]]);};
 g.answer=function(){const w=WHO[this.plan[this.i].s.p];this.ph='answer';this.w=1.1;this.talk={s:this.q.a,k:'real'};S.speak(this.rt,[[w.v,this.q.a]]);};
 /* five takes and nobody said a true thing: the scene is cut, and this person starts again */
 g.onTimeUp=function(turn){const p=this.plan[this.i];this.ph='cut';this.w=2.6;this.talk=null;this.fix=null;this.sel={who:this.q.who,verb:AGREE[this.q.who],word:this.q.w};this.hand=null;p.missed=this.q;p.done=0;p.goal=turn.phase==='finale'?0:3;p.used=[this.q];
  Sound.tone(140,0.1,'square',0.09);Sound.tone(90,0.16,'square',0.08,null,0.05);S.speak(this.rt,[['nar',full(this.q)]]);this.rt.endTurn(turn);};
 g.finish=function(){if(this.over)return;this.over=true;this.ph='end';this.w=1.4;this.talk=null;this.quiet=1;S.speak(this.rt,[['nar',END]]);};
 g.onHear=function(){const p=this.plan[this.i];if(p&&this.live())S.speak(this.rt,[[WHO[p.s.p].v,WHO[p.s.p].line]],true);};
 g.onHint=function(){if(!this.live())return;this.rt.hint();this.show=6;};

 /* ================= time ================= */
 g.update=function(dt){
  const rt=this.rt;S.toastStep(this,dt);for(const k of['show','blink','jump','popT','sayT','hopT','slow','kick'])if(this[k]>0)this[k]-=dt;if(this.fix&&(this.fix.t-=dt)<=0)this.unfix();
  const rolling=this.ph==='loop';this.ft+=dt*(rolling?0.8+this.take*0.35:this.ph==='gap'||this.ph==='in'?1.4:0);this.quiet+=((this.ph==='still'||this.ph==='answer'||this.ph==='stamp'||this.ph==='end'?1:0)-this.quiet)*Math.min(1,dt*4);
  if(this.ph==='gap'){this.w-=dt;if(this.w<=0&&!rt.ending){this.ph='in';this.w=1.5;Sound.tone(700,0.04,'square',0.06);}}
  else if(this.ph==='in'){const o=this.w;this.w-=dt;if(o>0.62&&this.w<=0.62){Sound.tone(190,0.05,'square',0.1);Sound.tone(1200,0.03,'square',0.05);}if(this.w<=0)this.ask();}
  else if(this.ph==='loop'){if(this.live()){const l=S.left(rt);if(!(rt.talkT>0)){this.lt+=dt;this.idle+=dt;}if(l!=null){this.take=Math.max(1,Math.min(5,1+Math.floor((1-l)*5)));if(this.take!==this.lastTake){this.lastTake=this.take;this.kick=1;this.jump=0.12;Sound.tone(520,0.03,'square',0.04+this.take*0.01);this.script(false);}}}}
  else if(this.ph==='still'){if(!(rt.talkT>0)){this.w-=dt;if(this.w<=0)this.answer();}}
  else if(this.ph==='answer'){if(!(rt.talkT>0)){this.w-=dt;if(this.w<=0){const p=this.plan[this.i];if(p.done>=p.goal){this.ph='stamp';this.w=1.5;this.stT=0;this.stamps.push(WHO[p.s.p].stamp);Sound.tone(120,0.12,'triangle',0.14,70);Sound.coin();}else if(!rt.ending)this.ask();}}}
  else if(this.ph==='stamp'){this.stT+=dt;this.w-=dt;if(this.w<=0){this.i++;this.talk=null;if(this.i>=this.plan.length){this.i=this.plan.length-1;this.finish();}else{this.q=null;this.opt=null;this.tile=null;this.ph='gap';this.w=0.1;}}}
  else if(this.ph==='cut'){if(!(rt.talkT>0)){this.w-=dt;if(this.w<=0&&!rt.ending){this.sel={};if(this.plan[this.i].goal<=0)this.finish();else{this.ph='in';this.w=1.5;}}}}
  else if(this.ph==='end'){if(!(rt.talkT>0)){this.w-=dt;if(this.w<=0){this.ph='done';rt.endRound();}}}
  this.auto(dt);};
 /* the example and the checks: a finger that taps the tiles one by one */
 g.auto=function(dt){
  const rt=this.rt;if(!rt.isAuto()||!this.live()){if(!this.live())this.hand=null;return;}if(rt.talkT>0||rt.lockT>0||this.fix)return;const q=this.q;
  if(!this.hand){this.hand={x:320,y:this.ty-20,d:0};this.act=rt.turn.demo?-0.9:-0.1;this.bad=rt.auto&&rt.err&&!rt.turn.demo&&Math.random()<rt.err;}
  this.act+=dt;if(this.act<0)return;const want={who:q.who,verb:this.bad?VERBS.find(v=>v!==AGREE[q.who]):AGREE[q.who],word:q.w},k=['who','verb','word'].find(a=>this.sel[a]!==want[a]),t=k?this.tile.find(b=>b.id===k+':'+want[k]):this.sayB;if(!t)return;
  const tx=t.x+t.w/2,ty=t.y+t.h/2+4,h=this.hand,dx=tx-h.x,dy=ty-h.y,d=Math.hypot(dx,dy),m=Math.min(d,(rt.turn.demo?330:700)*dt);if(h.d>0)h.d-=dt;if(d>1){h.x+=dx/d*m;h.y+=dy/d*m;return;}
  h.d=0.2;this.act=rt.turn.demo?-0.55:-0.12;if(!k)this.hand=null;this.pick(t.id);};

 /* ================= the picture ================= */
 /* what this game counts: a clapper board */
 g.countPic=(c,x,y)=>{step(c,x,y+7,18,12,INK);R(c,x+1,y+8,16,10,'#5a5450');R(c,x+3,y+11,9,1,'#fff4dc');R(c,x+3,y+14,6,1,'#fff4dc');step(c,x,y+2,18,6,INK);for(let i=0;i<4;i++)R(c,x+1+i*4.5,y+3,2.5,4,'#fff4dc');};
 g.room=function(name){
  const v=this.rt.vw,px=this.px,key=name+px+'|'+this.by+'|'+Math.round(v.W);if(this.rooms[key])return this.rooms[key];const half=Math.ceil(Math.max(320+v.l,v.W-v.l-320)/px)+2,h=Math.ceil(this.by/px)+1,cv=document.createElement('canvas');cv.width=half*2;cv.height=h;const c=cv.getContext('2d'),gy=h-Math.round((this.by-this.gy)/px)-1;c.translate(half,gy);
  ROOM[name](c,-half,half*2,-gy);return this.rooms[key]={cv,half,gy};};
 g.people=function(){
  const p=this.plan[this.i];if(!p)return [];const s=p.s,b=!!s.b,a=!!s.a;const o=[{id:'her',k:'i',x:-84,y:0,dir:1,row:2},{id:s.p,k:'you',x:b?-18:a?-6:6,y:0,dir:-1,row:0}];
  if(a)o.push({id:s.a,k:'a',x:b?28:46,y:-1,dir:1,row:0});if(b)o.push({id:s.b,k:'b',x:74,y:0,dir:1,row:0});o.forEach(q=>{q.hd=WHO[q.id].hd||0;});return o;};
 g.body=function(c,p,t,o){
  const base=sheet(p.id),talk=p.row===0&&pic(base+'-talk.png'),im=talk||pic(base+'-walk.png');S.blob(c,p.x,p.y+1,11);if(!im)return;let fr=0;if(talk&&o.talk&&!o.shut)fr=2+Math.floor(t*7)%2;
  c.imageSmoothingEnabled=false;c.drawImage(im,fr*48,talk?0:p.row*64,48,64,p.x-24+(o.dx||0),p.y-63-(o.dy||0),48,64);
  const e=EYES[p.id];if(o.shut&&p.row===0&&e&&READY.indexOf(WHO[p.id].sheet)>=0)for(const x of e.slice(0,2)){const X=p.x+x+(o.dx||0),Y=p.y+e[2]-(o.dy||0);R(c,X,Y,3,3,e[3]);R(c,X,Y+2,3,1,'#4a2418');}};
 g.draw=function(c,t){
  const rt=this.rt,v=rt.vw,px=this.px,p=this.plan[this.i],q=this.q,sc=p&&p.s;R(c,-v.l,0,Math.ceil(v.W)+1,Math.ceil(v.H)+1,'#2a1710');if(!p){this.board(c,t);return;}
  const rm=this.room(WHO[sc.p].room),jy=this.ph==='loop'&&(this.jump>0||this.take>3&&Math.sin(t*23)>0.93)?Math.round(Math.sin(t*60)*3):0,ps=this.people(),calm=this.quiet;
  c.save();c.beginPath();c.rect(-v.l,0,Math.ceil(v.W)+1,this.by);c.clip();c.translate(0,jy);
  c.save();c.translate(320,this.gy);c.scale(px,px);c.imageSmoothingEnabled=false;c.drawImage(rm.cv,-rm.half,-rm.gy);
  /* everyone, and what can be seen about them; the others in the scene feel something else */
  const calmed=this.ph==='still'||this.ph==='answer',stays=q&&STAYS.indexOf(q.see)>=0,seeing=q&&(this.ph==='loop'||this.ph==='cut'||this.ph==='still'||this.ph==='answer'&&stays),gone=this.ph==='still'&&this.w<0.7&&!stays,tt=calmed?this.stillT||0:t,is=(pp,k)=>k===pp.k||k==='ab'&&(pp.k==='a'||pp.k==='b');if(!calmed)this.stillT=t;
  const mood=pp=>{if(!q||!seeing)return null;if(is(pp,q.on))return q.see;if(sc.lv!==3||calmed)return null;const o=sc.c.find(k=>k!==q&&k.on===pp.k&&['tired','hungry','sad','nervous','angry','cold','happy','funny'].indexOf(k.see)>=0);return o?o.see:null;};
  for(const pp of ps){
   const m=mood(pp),me=pp.k==='you',talking=me&&this.talk&&(rt.speaking>0||this.sayT>0),still=this.ph==='still'&&me,sl=still&&this.slow>0.25&&this.slow<1.0,k=Math.floor(t*9)%2;
   const o={talk:talking&&!(this.ph==='still'),shut:sl||(me&&this.blink>0&&Math.floor(this.blink*10)%2===0)||m==='tired'&&!calmed&&Math.sin(t*1.5)<0.55||Math.sin(t*0.9+pp.x)>0.985,dx:!calmed&&(m==='nervous'||m==='cold'||m==='dress')&&k?1:0,dy:m==='happy'&&!calmed?Math.round(Math.abs(Math.sin(t*5))*3):pp.k==='i'&&this.hopT>0?Math.round(Math.sin((0.35-this.hopT)/0.35*3.14)*5):m==='tired'?-(Math.sin(t*1.5)>0?1:0):0};
   this.body(c,pp,t,o);}
  for(const pp of ps){const m=mood(pp);if(m&&SEE[m]&&!gone)if(!(m==='family'&&q.on==='ab'&&pp.k==='b'))SEE[m](c,pp,tt,{calm:calmed,room:WHO[sc.p].room,on:q.on,p:sc.p,a:sc.a,b:sc.b,mid:sc.b?-51:-45});}
  if(q&&seeing&&q.on==='it'&&!gone)SEE[q.see](c,ps[1],tt,{room:WHO[sc.p].room});
  c.restore();
  if(NIGHT[WHO[sc.p].room]){c.globalCompositeOperation='multiply';c.globalAlpha=0.16;R(c,-v.l,-4,Math.ceil(v.W)+1,this.by+8,'#4a5aa8');c.globalAlpha=1;c.globalCompositeOperation='source-over';}
  this.film(c,t,v,calm);this.focus(c,t,ps);c.restore();
  this.clapper(c,t);this.says(c,t,ps);this.strip(c,t,v);this.board(c,t);
  if(this.ph==='stamp')this.stampIt(c);if(this.ph==='cut'&&this.w>1.4){const s='CUT!';panel(c,250,this.by/2-24,140,48,'#2a1710',{lip:'#6a4a3a',foot:'#160a05'});text(c,s,320,this.by/2-3,40,'#fff4dc','center','J');}
  if(this.ph==='in'||this.ph==='gap')this.lead(c,v);
  S.toastDraw(c,this,320,this.by-34);if(this.hand&&rt.isAuto())S.hand(c,this.hand.x,this.hand.y,this.hand.d>0);};
 /* old film: brown light, dust and scratches, more with every take; when somebody says a true thing it all goes */
 g.film=function(c,t,v,calm){
  const a=(1-calm)*(this.ph==='cut'?1:0.35+this.take*0.13),W=Math.ceil(v.W)+1,h=this.by;if(a<0.03){return;}c.globalCompositeOperation='multiply';c.globalAlpha=a*0.55;R(c,-v.l,-4,W,h+8,'#e0c49a');c.globalAlpha=1;c.globalCompositeOperation='source-over';
  const f=Math.floor(t*14),q=rng(f*7919+11),n=Math.round((this.take*this.take*16+24)*a);for(let i=0;i<n;i++){c.globalAlpha=0.22+0.4*a*q();const w=q()<0.12?4:2;R(c,-v.l+Math.floor(q()*W/2)*2,Math.floor(q()*h/2)*2,w,w===4?2:q()<0.2?6:2,q()<0.5?'#fff8e4':'#1c0f08');}
  for(let i=0;i<this.take*1.6;i++)if(q()<0.55*a){c.globalAlpha=0.3*a;R(c,-v.l+Math.floor(q()*W/2)*2,-4,2,h+8,q()<0.6?'#fff4dc':'#1c0f08');}c.globalAlpha=1;
  /* dark corners */const k=Math.round(26*a);for(let i=0;i<3;i++){c.globalAlpha=0.12*a;R(c,-v.l,0,W,k-i*7,'#1c0f08');R(c,-v.l,0,k-i*7+8,h,'#1c0f08');R(c,-v.l+W-(k-i*7+8),0,k-i*7+8,h,'#1c0f08');}c.globalAlpha=1;};
 /* white corners of the camera round whoever it is about: in levels 1 and 2 while she is new to it, and as a hint */
 g.focus=function(c,t,ps){
  const q=this.q;if(!q||!this.live())return;const on=this.show>0||(this.level<3&&this.rt.written(this.rt.turn)&&this.lt>0.8&&this.lt%5<1.7);if(!on)return;const px=this.px,who=ps.filter(p=>p.k===q.on||q.on==='ab'&&(p.k==='a'||p.k==='b')||q.on==='it'&&p.k==='you');if(!who.length)return;
  const l=Math.min(...who.map(p=>p.x-(p.dir<0?42:15))),r=Math.max(...who.map(p=>p.x+(p.dir>0?42:15))),top=Math.min(...who.map(p=>p.y-66+Math.min(8,p.hd))),x=320+l*px,y=Math.max(42,this.gy+top*px),w=(r-l)*px,h=this.by-6-y,m=14;
  for(const [lw,col] of[[7,INK],[3.5,'#fff']]){c.lineWidth=lw;c.strokeStyle=col;c.lineCap='square';c.beginPath();for(const [a,b,sx,sy] of[[x,y,1,1],[x+w,y,-1,1],[x,y+h,1,-1],[x+w,y+h,-1,-1]]){c.moveTo(a+sx*m,b);c.lineTo(a,b);c.lineTo(a,b+sy*m);}c.stroke();}c.lineWidth=1;c.lineCap='butt';};
 /* the clapper board: which scene, which take */
 g.clapper=function(c,t){
  const x=6,y=43+this.rt.vw.top,w=80,h=40,open=this.kick>0.6?1:0;c.save();c.translate(x+4,y+8);c.rotate(open?-0.3:0);R(c,-4,-8,w,9,INK);for(let i=0;i<6;i++){R(c,-2+i*13,-6,7,5,'#fff4dc');}c.restore();
  panel(c,x,y+8,w,h-8,'#34302e',{lip:'#5a5450',foot:'#1c1a18'});text(c,'Scene '+(this.i+1),x+7,y+17,15,'#fff4dc','left','J');text(c,'Take '+this.take,x+7,y+30,15,this.take>3?'#ff9a7a':'#ffd45a','left','J');};
 g.says=function(c,t,ps){
  if(!this.talk||this.ph==='in'||this.ph==='gap')return;const p=ps.find(q=>q.k==='you'),real=this.talk.k==='real',x=320+p.x*this.px,y=Math.max(72+this.rt.vw.top,this.gy+(p.y-62+p.hd)*this.px),sh=!real&&this.ph==='loop'?Math.round(Math.sin(t*40)*(this.kick>0.5?this.take*0.5:0)):0;if(!real&&!(this.sayT>0)&&this.ph==='loop'&&this.lt%5>3)return;
  S.bubble(c,this.rt,{x:x+sh,y:y-(real?0:Math.abs(sh)),text:this.talk.s,shown:true,p:null,min:92,max:634,fill:real?'#fff4c0':'#ffffff'});};
 /* the strip of film between the picture and her words; it runs with the loop and stops with it */
 g.strip=function(c,t,v){const y=this.by,W=Math.ceil(v.W)+1;R(c,-v.l,y,W,12,'#1c1210');R(c,-v.l,y,W,1,'#5a4438');const o=Math.round((this.ft*46)%16);for(let x=-Math.ceil(v.l/16)*16-16-o;x<640+v.r+16;x+=16){step(c,x+3,y+3,9,6,this.quiet>0.5?'#ffe9b0':'#d8ccb8');}};
 /* her words: three stamps, three slots, "Say it", and the tiles */
 g.board=function(c,t){
  const v=this.rt.vw,rt=this.rt,y0=this.by+12;R(c,-v.l,y0,Math.ceil(v.W)+1,Math.ceil(v.H)-y0+1,'#54291a');R(c,-v.l,y0,Math.ceil(v.W)+1,2,'#8a4e30');for(let y=y0+14;y<v.H;y+=17)R(c,-v.l,y,Math.ceil(v.W)+1,1,'#452012');
  for(let i=0;i<3;i++){const x=6+i*31,y=this.sy+Math.round((this.sh-28)/2);step(c,x,y,28,28,'#38180e');step(c,x+1,y+1,26,26,'#6e3a24');if(this.stamps[i]&&!(this.ph==='stamp'&&i===this.stamps.length-1&&this.stT<0.8))seal(c,this.stamps[i],x+4,y+4,1);else if(i===this.i&&this.plan){const p=this.plan[i];for(let k=0;k<3;k++){const on=k<p.done-(p.goal-3);R(c,x+5+k*6.5,y+11,5,6,'#38180e');R(c,x+6+k*6.5,y+12,3,4,on?'#ffd45a':'#a8745a');}}}
  if(!this.slot)this.lay0();const f=this.fix;
  for(const k of['who','verb','word']){const b=this.slot[k],s=this.sel[k],ink=TINT[k],bad=f&&f.k===k,done=this.ph==='still'||this.ph==='answer';step(c,b.x,b.y,b.w,b.h,INK);step(c,b.x+1.5,b.y+1.5,b.w-3,b.h-3,bad?(f.t>1.5?'#ffc4b4':'#c8f0cc'):s?ink[0]:'#a8745a');if(!s&&!bad)for(let i=0;i<Math.floor((b.w-20)/8);i++)R(c,b.x+11+i*8,b.y+b.h-9,5,2,ink[0]);
   if(bad){text(c,f.t>1.5?f.bad:f.good,b.x+b.w/2,b.y+b.h/2,18,f.t>1.5?'#b0282e':'#1c6a3c','center');if(f.t>1.5){const w=textW(c,f.bad,18);R(c,b.x+b.w/2-w/2-3,b.y+b.h/2,w+6,2,'#b0282e');}else P.tick(c,b.x+b.w-13,b.y+5,1.4,'#2f9e68');}
   else if(s)text(c,s,b.x+b.w/2,b.y+b.h/2+(this.pop===k&&this.popT>0?-2:0),18,done?'#1c6a3c':INK,'center');}
  if(this.tile&&(this.ph==='loop'||this.ph==='still'||this.ph==='answer'||this.ph==='cut')){const live=this.ph==='loop';
   const b=this.sayB,on=live&&this.ready();if(on){const k=Math.sin(t*6)>0;panel(c,b.x,b.y,b.w-2,b.h,k?'#3aa587':P.TEAL,{lip:'#8fdcc0',foot:'#1c5c49'});P.speaker(c,b.x+b.w/2-42,b.y+b.h/2-7,true,t,'#fff');text(c,'Say it',b.x+b.w/2+8,b.y+b.h/2-1.5,20,'#fff','center');}else if(live){step(c,b.x,this.sy,b.w-2,this.sh,'#43200f');text(c,'What is true?',b.x+b.w/2,this.sy+this.sh/2,16,'#d8a888','center');}
   const pics=this.level===1||rt.turn&&(rt.turn.hint||this.level===2&&rt.dir.slow);
   for(const q of this.tile){const lit=this.sel[q.k]===q.s,ink=TINT[q.k];c.globalAlpha=live?1:0.45;panel(c,q.x,q.y+(lit?2:0),q.w,q.h-(lit?2:0),lit?GOLD:ink[0],{foot:lit?'#d99a1c':ink[1],flat:lit});const cx=q.x+q.w/2,cy=q.y+q.h/2-(lit?0:1.5),two=q.s.indexOf(' ')>0;
    if(two){const w=q.s.split(' ');text(c,w[0],cx,cy-8,14,INK,'center');text(c,w[1],cx,cy+8,14,INK,'center');}else if(q.k==='word'&&pics&&moji(c,q.s,Math.round(cx-7),Math.round(cy-17)))text(c,q.s,cx,cy+9,14,INK,'center');else text(c,q.s,cx,cy,q.k==='word'?(q.s.length>6?14:15):17,INK,'center');c.globalAlpha=1;}}};
 g.lay0=function(){const o=this.opt;this.opt={who:[],verb:[],word:['']};this.lay();this.opt=o;this.tile=null;};
 g.stampIt=function(c){const k=Math.min(1,this.stT/0.16),z=this.stT<0.8?Math.round(9-5*k):0;if(!z)return;const w=13*z+6,y=Math.round(this.by/2-w/2+8);seal(c,this.stamps[this.stamps.length-1],Math.round(320-w/2),y,z);};
 /* between two people: the black start of a film, and the board */
 g.lead=function(c,v){
  const w=this.ph==='gap'?1.5:this.w,k=w>0.45?1:w/0.45,W=Math.ceil(v.W)+1,h=this.by,half=Math.round(h/2*k);R(c,-v.l,0,W,half,'#160d0a');R(c,-v.l,h-half,W,half,'#160d0a');if(k<1)return;
  const p=this.plan[this.i],n=WHO[p.s.p].n,shut=w<0.62,x=230,y=Math.round(h/2-34)+10;c.save();c.translate(x+6,y+4);c.rotate(shut?0:-0.32);R(c,-6,-16,180,18,INK);R(c,-5,-15,178,16,'#34302e');for(let i=0;i<8;i++)R(c,1+i*23,-13,12,12,'#fff4dc');c.restore();
  panel(c,x,y+6,180,62,'#34302e',{lip:'#5a5450',foot:'#1c1a18'});text(c,'Scene '+(this.i+1),320,y+24,24,'#ffd45a','center','J');text(c,n,320,y+47,16,'#fff4dc','center');};

 /* every line this game can say, for the voice list (game/tools/minigame-lines.js) */
 g.allLines=function(){
  const seen={},out=[],add=(v,s)=>{const k=v+'|'+s;if(!seen[k]){seen[k]=1;out.push([v,s]);}};SCENES.forEach(s=>{const v=WHO[s.p].v;add(v,WHO[s.p].line);s.c.forEach(q=>{add('nar',full(q));add(v,q.a);});});
  PRON.forEach(p=>add('nar',p+' '+AGREE[p]+'.'));add('nar',END);return out;};
 return g;
});
})();
