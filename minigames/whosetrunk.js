/* EnglishTown mini-game: Whose Trunk? (November, the luggage room of The Crossing, with Hal the porter; a paid job).
   Plan: plans/11-november/mini-games.md, 5. The last days: everybody wants their luggage back before midnight.
     1 Listen: "What does it look like?" An owner says it in two or three sentences of his own.
     2 Look: the luggage room is three and a half screens long. She slides it along with her finger; the owner and Hal walk with her.
       Shelves, the lamp, the clock, the window, the bird, and Daniel by his sea chest. She taps the one it must be.
     3 Ask: sometimes two pieces fit every word he said. Hal puts both on the table, close up: what is different? Three questions,
       one of them helps ("What colour is the label?"). He told her one of the others already, and one is the same on both.
     - Every part of the sentence counts: for each thing he says there is a piece in the room that is wrong in that one thing only
       (stock()), and what he mentions but doesn't mean is there too ("I asked for red, but they gave me green").
     - A wrong piece is wheeled out, and he says what is wrong with it (one heart, once an owner); then she looks again.
     - A question that doesn't help costs the coin only. "Could you repeat that, please?" is always free. The bulb asks Daniel.
     - What is found is gone: the room gets emptier. The last thing on Hal's list is number 2026.
   Not June's Lost and Found (she opens boxes in one cabinet and builds the question) and not October's Find That Man (people walk by):
   here she walks along a real room, holds a whole description in her head, and compares two pieces to find the question.
   Levels: 1 the owner's words written, plain sentences, two pairs; 2 written in the first half, "not", "but", "the other one",
   three pairs; 3 only heard, each thing said once, four pairs, more pieces that are nearly right.
   Pictures: nov-whosetrunk.png (tools/draft/november/whosetrunk.py), the room's own things (places/the-crossing-props-*.js),
   table, keys and bubbles from MiniGames.hotel (guestform.js).
   Parts of this file: the luggage, the owners, what they say, the room, a round, talking, her hands, right and wrong, the table,
   every moment, the end, drawing, all lines.
   Needs minigames.js, parts.js, stage.js and guestform.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage||!MiniGames.hotel)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,H=MiniGames.hotel,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,INK}=P,PAL=H.PAL;
const SHEET='assets/world/nov-whosetrunk.png',HAL='cxhal',HER='nar',HIM='bf';

/* ===================================================== the luggage ===================================================== */
/* a piece: k kind, c colour, z 1 big, b belts, s picture, l the colour of its label, o what hangs out, key 1 it has a lock */
const COLS=['red','blue','green','yellow','brown','black','pink','white'],KINDS=['S','B','R','Q'],PICS=['star','moon','sun','fish','flower','cat'],LABS=['white','red','blue','yellow','green'];
const DIM={S0:[40,29],S1:[60,43],B0:[40,26],B1:[60,40],R0:[38,26],R1:[56,38],Q0:[40,29],Q1:[60,43]};
const ART={star:[0,720,17,17],moon:[18,720,17,17],sun:[36,720,17,17],fish:[54,720,17,17],flower:[72,720,17,17],cat:[90,720,17,17],Lwhite:[108,720,16,18],Lred:[125,720,16,18],Lblue:[142,720,16,18],Lyellow:[159,720,16,18],Lgreen:[176,720,16,18],sock:[193,720,14,20],scarf:[208,720,14,24],lock:[223,720,13,14],cart:[237,720,72,12],clock:[310,720,52,52]};
const pieces={};
/* one piece put together from the sheet, 1x, its foot on row 74 and its middle on column 40 */
function piece(i){
 const id=[i.k,i.c,i.z,i.b,i.s,i.l,i.o,i.key].join('|');let cv=pieces[id];if(cv)return cv;const im=pic(SHEET);if(!im)return null;
 cv=document.createElement('canvas');cv.width=80;cv.height=80;const q=cv.getContext('2d'),sh=KINDS.indexOf(i.k)*2+i.z,[w,h]=DIM[i.k+i.z],x0=40-w/2,y0=74-h,big=i.z,ox=8,oy=16;q.imageSmoothingEnabled=false;
 const put=(n,x,y,cut)=>{const a=ART[n];q.drawImage(im,a[0],a[1]+(cut||0),a[2],a[3]-(cut||0),Math.round(x),Math.round(y),a[2],a[3]-(cut||0));};
 q.drawImage(im,sh*64,COLS.indexOf(i.c)*60,64,60,ox,oy,64,60);const dark={yellow:1,white:1,brown:1,pink:1}[i.c]?2:0;if(i.b)q.drawImage(im,sh*64,(8+dark+i.b-1)*60,64,60,ox,oy,64,60);
 const lid={S:0,B:2,R:big?15:11,Q:big?10:7}[i.k];
 if(i.o){const x=x0+(i.b===1?(big?24:17):i.b===2?(big?17:13):big?9:5)-2,y=y0+lid,cut=Math.max(0,ART[i.o][3]-(h-lid)-2);put(i.o,x,y,cut);}
 if(i.s)put(i.s,(i.b===1?x0+w*0.66:i.o&&!big&&!i.b?44:40)-8,y0+h*(i.k==='R'?0.66:0.62)-8);
 if(i.key)put('lock',34,i.k==='S'?y0-1:i.k==='B'?y0-3:i.k==='R'?y0+(big?9:6):y0+(big?4:1));
 put('L'+i.l,{S:big?47:45,B:big?50:47,R:big?48:46,Q:big?50:46}[i.k],{S:y0-4,B:y0-6,R:y0+1,Q:y0+1}[i.k]);
 pieces[id]=cv;return cv;}
/* k: how many picture pixels to a pixel of the sheet */
function luggage(c,i,x,foot,k){const cv=piece(i);if(!cv)return;c.imageSmoothingEnabled=false;c.drawImage(cv,Math.round(x-40*k),Math.round(foot-75*k),80*k,80*k);}
const kit=(c,n,x,y,k)=>{const im=pic(SHEET),a=ART[n];if(!im)return;c.imageSmoothingEnabled=false;c.drawImage(im,a[0],a[1],a[2],a[3],Math.round(x),Math.round(y),a[2]*k,a[3]*k);};

/* ===================================================== the owners ===================================================== */
/* no: before he says what is wrong; told: she asks what he has said already; same: that is the same on both; ok: he has it back;
   ask: [what about, how his is, his answer] */
const GUEST={
 hugh:{who:'cxhugh',v:'cxhugh',no:'Ah, no, good lady.',told:'I told you that, good lady.',same:"But they're the same there, good lady.",ok:["That's the one! My horse will be so happy.",'You found it faster than a knight.'],
  ask:[['l','red',"It's red, like a dragon."],['key',1,'Yes, and the key is on my horse.'],['o','sock','No. My sock wants to see the world.'],['b',1,'Yes, one. The other one holds my trousers.']]},
 vega:{who:'cxvega',v:'cxvega',no:'No, sorry.',told:'I told you that already.',same:"That's no help. They're the same there.",ok:['Great! It came all the way from the moon.','Thank you! Now I can fly home.'],
  ask:[['l','blue','Blue, like your world.'],['key',0,'No. It opens when I say my name.'],['o','','Yes. In space, everything must be closed.'],['s','',"No, there's nothing on it."]]},
 pirate:{who:'cxpirate',v:'cxpirate',no:'No, no, no.',told:'I said that already. My parrot heard me.',same:"Look again. They're the same there.",ok:["Ha! It's still heavy, so nobody opened it.",'Good eyes! Do you want to be a pirate?'],
  ask:[['l','yellow','Yellow, like my gold. I mean, like the sun.'],['key',1,'Yes, and the key is under my hat.'],['o','sock',"No. That's my best sock, and it needs air."],['s','cat','Yes, a cat. She catches more fish than I do.']]},
 li:{who:'cxli',v:'cxli',no:'Close, but no.',told:'I said that already, child.',same:"They're the same there, child, like two rivers.",ok:['My poems are home! Thank you, child.','You have good ears, child.'],
  ask:[['l','white','White, like my hair.'],['key',0,'No. Who steals poems?'],['o','scarf','No. My scarf always wants to leave early.'],['s','','No. I drew one, but the rain took it.']]},
 trader:{who:'song-m1',v:'bjm1',no:'Sorry, no.',told:'I told you that one for free.',same:"They're the same there. Ask me another one.",ok:["That's my tea! I'll bring you a cup.",'Good work. You should work for me.'],
  ask:[['l','green','Green, like good tea.'],['key',1,'Yes, because good tea is expensive.'],['b',1,'Yes, one. Two cost more.'],['o','',"Yes, always. Tea doesn't like fresh air."]]},
 singer:{who:'si-band3',v:'band3',no:'Oh no, darling.',told:'I told you that, darling.',same:"They're the same there, darling. Look closer.",ok:['Darling! You saved my show.',"That's my baby! Thank you, darling."],
  ask:[['l','red','Red, darling, like my lips.'],['key',0,'No, darling. I always lose my keys.'],['o','scarf','No, darling. My scarf wanted to see you.'],['s','star','Yes, a star, darling. Like me.']]},
 lady:{who:'chu-courta',v:'bjw1',no:"That isn't mine.",told:'At home, I only say things once.',same:"They're the same there. Even I can see it.",ok:['You found it. My king will hear your name.','How quick you are! Thank you.'],
  ask:[['l','yellow',"Yellow. It's the colour of kings."],['key',1,'Yes. A little boy carries it for me.'],['s','','No. I am the picture.'],['b',1,"Yes, one. It's silk, so please be careful."]]},
 gent:{who:'shman2',v:'shman2',no:'Oh, no, miss.',told:"I said that, miss. Didn't I?",same:'They look the same there, miss.',ok:["That's it! I'll tell my wife that I found it.",'Wonderful, miss! What good eyes you have.'],
  ask:[['l','blue','Blue. I asked my wife.'],['key',1,'Yes, and my wife has the key.'],['o','sock',"Oh dear, no. That's my sock!"],['b',0,"No. I'm wearing all my belts."]]},
 surfer:{who:'si-surfer',v:'surfer',no:'No, sorry!',told:'Hey, I said that already!',same:"Ha, they're the same there!",ok:['Yes! My beach shoes are in there.',"You're a star! Thanks!"],
  ask:[['l','green','Green, like the sea.'],['key',0,'No, I just sit on it.'],['o','sock','No! My sock wants to go to the beach.'],['s','','No, the sea washed it off.']]},
 official:{who:'song-m4',v:'bjm3',no:'No. Wrong one.',told:'I said that. Shall I write it down?',same:"They're the same there. Next question, please.",ok:["Correct! I'll write that down.",'Very good. That was almost too easy.'],
  ask:[['l','white','White, of course.'],['key',1,'Yes. It has three keys, and I lost two.'],['b',1,'Yes, one. I measured it.'],['o','','Of course. Open luggage is against the rules.']]}};

/* ===================================================== what they say ===================================================== */
/* [who, level, how it is, the words, what he mentions but doesn't mean]; w: which place, r: 1 on the shelf, 0 on the floor */
const TALK=[
 ['hugh',1,{k:'S',c:'red',z:1,b:2},"It's a big red suitcase with two belts. One of them is my best belt."],
 ['hugh',1,{k:'R',z:0,c:'green',l:'red'},"It's a small round box, and it's green. The label is red. My helmet sleeps in it."],
 ['vega',1,{k:'S',z:0,c:'white',s:'star'},"It's a small white suitcase with a star on it. The star was on my way."],
 ['vega',1,{k:'B',c:'blue',s:'moon'},"It's a blue bag, and there's a moon on it. That's my house."],
 ['pirate',1,{k:'Q',z:1,c:'black',s:'fish'},"It's a big square box, as black as the sea at night. There's a fish on it."],
 ['pirate',1,{k:'B',c:'brown',b:1,o:'scarf'},"It's my brown bag with one belt. There's a scarf hanging out of it."],
 ['li',1,{k:'S',z:0,c:'brown',s:'moon'},"It's a small brown suitcase, and there's a moon on it. It's full of poems."],
 ['li',1,{k:'B',z:1,c:'green',l:'white'},"It's a big green bag with a white label. I wrote a poem on the label, too."],
 ['trader',1,{k:'Q',z:1,c:'yellow',b:2},"It's a big yellow box, a square one. It has two belts, so the tea stays in."],
 ['trader',1,{k:'S',c:'green',l:'yellow',s:'flower'},"It's a green suitcase with a yellow label. There's a flower on the front."],
 ['singer',1,{k:'S',z:0,c:'pink',s:'flower'},"It's a small pink suitcase, darling, with a flower on it. My shoes are in there."],
 ['singer',1,{k:'R',z:1,c:'red',l:'white'},"It's a big round box, darling, and it's red. It has a white label. It's for my hats."],
 ['lady',1,{k:'B',c:'red',l:'blue',w:'clock'},"It's a red bag with a blue label. I left it under the clock."],
 ['lady',1,{k:'R',z:0,c:'yellow',s:'sun'},"It's a small yellow box, a round one. There's a sun on it."],
 ['gent',1,{k:'S',z:1,c:'blue',b:1},"It's a big blue suitcase. My wife put one belt round it, just to be safe."],
 ['gent',1,{k:'B',c:'black',s:'star',w:'window'},"It's a black bag with a star on it. It's under the window, I think."],
 ['surfer',1,{k:'B',c:'yellow',s:'sun',o:'sock'},"It's a yellow bag with a sun on it. My sock is hanging out. Sorry about that!"],
 ['surfer',1,{k:'S',z:1,c:'white',w:'bird'},"It's a big white suitcase. It's next to that noisy bird."],
 ['official',1,{k:'Q',z:0,c:'red',l:'white'},"It's a small square box, and it's red. The label is white, because that's the rule."],
 ['official',1,{k:'S',c:'black',b:0,w:'lamp'},"It's a black suitcase, next to the lamp. It has no belts. Belts are for trousers."],

 ['hugh',2,{k:'S',c:'red',b:2},"My horse has a blue suitcase with two belts. Mine is the same, but it's red.",{c:'blue'}],
 ['hugh',2,{k:'B',c:'brown',b:1},"It's a brown bag, and it had two belts. My horse ate one of them.",{b:2}],
 ['vega',2,{k:'B',c:'white',s:'star'},"It's a white bag. Everybody thinks there's a moon on it, but it's a star.",{s:'moon'}],
 ['vega',2,{k:'S',z:0,c:'blue',l:'red'},"I wanted a big one, but my ship is very small. So it's a small blue suitcase with a red label.",{z:1}],
 ['pirate',2,{k:'S',c:'black',s:'fish',r:0},"It's a black suitcase with a fish on it. It isn't up on the shelf. My bad leg doesn't like shelves.",{r:1}],
 ['pirate',2,{k:'B',c:'pink',b:2},"It was red, but then it fell into the sea. Now it's a pink bag with two belts.",{c:'red'}],
 ['li',2,{k:'S',c:'green',s:'moon'},"I wanted a flower on it, but that night I saw the moon. So there's a moon on my green suitcase.",{s:'flower'}],
 ['li',2,{k:'R',z:0,c:'brown',l:'yellow'},"I have two round brown boxes with yellow labels. Tonight I only need the smaller one.",{z:1}],
 ['trader',2,{k:'B',c:'green',s:'flower'},"My brother's bag is yellow, and mine is green. They both have a flower on them.",{c:'yellow'}],
 ['trader',2,{k:'S',z:1,c:'blue',l:'yellow'},"It's a big blue suitcase, but the label isn't blue. It's yellow, so I can find it.",{l:'blue'}],
 ['singer',2,{k:'R',z:1,c:'pink'},"Not the red box, darling. Red is for the show. I want the pink one, the big round one.",{c:'red'}],
 ['singer',2,{k:'S',c:'red',s:'star',o:''},"My scarf was hanging out of it, but I put it back in. It's a red suitcase with a star on it.",{o:'scarf'}],
 ['lady',2,{k:'Q',z:0,c:'red',s:'sun'},"I have two square red boxes with a sun on them. The big one is for my hair. I want the other one.",{z:1}],
 ['lady',2,{k:'B',c:'white',l:'red'},"It's a white bag. The king gave me a blue label, but I put a red one on it.",{l:'blue'}],
 ['gent',2,{k:'S',c:'blue',b:0},"My wife and I have the same blue suitcase. Hers has two belts, and mine has none.",{b:2}],
 ['gent',2,{k:'B',c:'brown',s:'cat'},"It's a bag with a cat on it, and it's black. No, sorry, brown! My wife's is black.",{c:'black'}],
 ['surfer',2,{k:'S',c:'yellow',w:'bird'},"It's a yellow suitcase. It was under the window, but it got cold, so I put it next to the bird.",{w:'window'}],
 ['surfer',2,{k:'B',c:'blue',s:'sun',o:''},"It's a blue bag with a sun on it. My sock isn't hanging out any more. I found it!",{o:'sock'}],
 ['official',2,{k:'Q',c:'green',b:1},"It's a green box, a square one. It has one belt. Two belts are against the rules.",{b:2}],
 ['official',2,{k:'S',z:0,c:'black',l:'blue'},'The label must be white, but they gave me a blue one. It\'s on a small black suitcase.',{l:'white'}],

 ['hugh',3,{k:'S',c:'green',b:1},"I asked for red, but they gave me green. It's a suitcase with one belt, because I'm wearing the other one.",{c:'red'}],
 ['hugh',3,{k:'Q',c:'yellow',s:'cat'},"My wife's box is round. Mine is square, because I like corners. It's yellow, and there's a cat on it.",{k:'R'}],
 ['vega',3,{k:'S',c:'white',s:'sun'},"If there's a moon on it, it's my sister's. Mine has a sun on it. We both have white suitcases.",{s:'moon'}],
 ['vega',3,{k:'B',z:1,c:'black',l:'white'},"I have two black bags with white labels, and I can't see them in the dark. I need the bigger one.",{z:0}],
 ['pirate',3,{k:'B',c:'red',s:'fish',w:'clock'},"It isn't a suitcase. Suitcases are for people with a house. It's a red bag with a fish on it, under the clock.",{k:'S'}],
 ['pirate',3,{k:'Q',z:0,c:'blue',b:2},"One belt wasn't enough for what's in it, so now it has two. Don't ask. It's a small blue box, a square one.",{b:1}],
 ['li',3,{k:'B',c:'brown',s:'flower',w:'bird'},"My bag likes music, so I put it next to the bird. It's a brown one with a flower on it.",{}],
 ['li',3,{k:'S',c:'white',s:'moon'},"In summer my suitcase was green, but now it's winter, so I painted it white. The moon on it is still there.",{c:'green'}],
 ['trader',3,{k:'R',z:1,c:'brown',b:1},'My wife said, "Take the small one." So I took the big one. It\'s a round brown box with one belt.',{z:0}],
 ['trader',3,{k:'B',c:'blue',l:'green'},"There are two blue bags. The one with the yellow label is my brother's, so mine has the green label.",{l:'yellow'}],
 ['singer',3,{k:'B',c:'pink',s:'cat'},"I asked for a star on it, darling, and they gave me a cat! It's a pink bag, if that helps.",{s:'star'}],
 ['singer',3,{k:'S',z:0,c:'black',s:'flower'},"Everybody wants the pink one, darling, but I'm tired of pink. It's the small black suitcase with the flower.",{c:'pink'}],
 ['lady',3,{k:'R',c:'red',w:'lamp'},"I left my round red box under the clock. Then somebody moved it, and now it's next to the lamp.",{w:'clock'}],
 ['lady',3,{k:'B',c:'green',s:'sun',l:'red'},"It's a green bag with a sun on it. The white label wasn't pretty enough, so I asked for a red one.",{l:'white'}],
 ['gent',3,{k:'S',z:1,c:'blue',s:'star'},"I say it's green, and my wife says it's blue. She's always right. It's a big suitcase with a star on it.",{c:'green'}],
 ['gent',3,{k:'S',c:'brown',b:1,o:'scarf'},"It's a brown suitcase with one belt. I closed it too fast, so half of my scarf is still outside.",{}],
 ['surfer',3,{k:'B',z:0,c:'yellow',s:'fish'},"My friend and I both have a yellow bag with a fish on it. His is big, and mine isn't.",{z:1}],
 ['surfer',3,{k:'B',c:'white',l:'blue',r:1},"The floor was wet, so my bag isn't on the floor any more. It's up there, a white one with a blue label.",{r:0}],
 ['official',3,{k:'S',c:'red',l:'yellow'},"A red suitcase needs a white label. That's the rule. But mine has a yellow one. Please don't tell anybody.",{l:'white'}],
 ['official',3,{k:'Q',z:0,c:'black',b:1},"It's a box, but not a round one. Round things run away. It's small and black, with one belt.",{k:'R'}]
].map(q=>({g:q[0],lv:q[1],need:q[2],s:q[3],lure:q[4]||{}}));
/* what is wrong with the piece she brought */
const FIX={k:{S:'Mine is a suitcase.',B:'Mine is a bag.',R:'Mine is a round box.',Q:'Mine is a square box.'},c:v=>'Mine is '+v+'.',z:['Mine is smaller than that.','Mine is bigger than that.'],b:['There are no belts on mine.','There is only one belt on mine.','There are two belts on mine.'],
 s:v=>v?"There's a "+v+' on mine.':"There's no picture on mine.",l:v=>'The label on mine is '+v+'.',o:{'':'Nothing is hanging out of mine.',sock:"There's a sock hanging out of mine.",scarf:"There's a scarf hanging out of mine."},
 w:{clock:'Mine is under the clock.',window:'Mine is under the window.',lamp:'Mine is next to the lamp.',bird:'Mine is next to the bird.'},r:['Mine is on the floor.','Mine is up on the shelf.'],key:["Mine doesn't need a key.",'Mine needs a key.']};
const fixOf=(a,v)=>typeof FIX[a]==='function'?FIX[a](v):FIX[a][v],ORDER=['k','c','z','b','s','l','o','w','r','key'];
/* her questions */
const ASK={l:'What colour is the label?',key:'Does it need a key?',o:'Is it closed?',b:'Does it have any belts?',s:'Is there a picture on it?',c:'What colour is it?',z:'Is it big or small?'};
const MINE={first:'What does it look like?',more:['Could you tell me what it looks like?','What does yours look like?'],again:'Could you repeat that, please?',this:'Is this it?',him:"That one's mine."};
const SAY={hello:'Good evening, miss. Everybody wants their luggage back tonight.',how:'Walk along the room, and look at everything twice.',two:['Here are two of them, miss. What could you ask?','There are two like that, miss. You could ask one more thing.'],late:'Let me find this one for you, miss.',end:'The room looks almost empty, miss. One more thing on my list.',no:'I know, miss. But the list says the thirtieth.'};
const GOOD=['Good eyes, miss.','One less for my cart.'];
const LAST=["Number 2026. It's tall, it has black hair, and it's always hungry.","Number 2026. It isn't heavy, but it eats two bowls of noodles a night.","Number 2026. It's wearing a blue jacket, and it says good morning to everybody."];
const DAN={good:['That was fast!','I knew it was that one.','Bye bye, neighbour!'],oops:'Oh, so close!',look:"Look at both of them. What's different?",end:["That's me! I can walk, you know.",'Careful, please. I break easily.','Finally! Where do I sign?'],
 z:{lamp:'Psst! Look near the lamp.',clock:'Psst! Look under the clock.',window:'Psst! Look under the window.',bird:'Psst! Look next to the bird.',up:'Psst! Look up, on the shelves.',down:'Psst! Look down, under the shelves.'}};
/* the words a thing he says is about */
const WORD={k:{S:'suitcase',B:'bag',R:'box',Q:'box'},z:['small','big'],b:'belt',l:'label',o:{scarf:'scarf',sock:'socks'},r:['floor','high']};
const wordOf=(a,v)=>a==='c'||a==='s'||a==='w'?v:typeof WORD[a]==='string'?WORD[a]:WORD[a]&&WORD[a][v]||null;
const wordsOf=n=>{const o=ORDER.filter(a=>n[a]!==undefined).map(a=>wordOf(a,n[a])).filter(Boolean);if(n.k==='R')o.push('round');if(n.k==='Q')o.push('square');return o;};

/* ===================================================== the room ===================================================== */
/* its own pixels, from the left: the door to the lobby and Hal's desk, then seven places. slots: [middle, row (1 shelf), room for a big one] */
const PLACES=[];let RW=0;
(function(){const add=(id,w,slots,o)=>{PLACES.push(Object.assign({id,x:RW,w,slots},o||{}));RW+=w;};
 add('door',262,[]);
 add('lamp',252,[[122,0,1],[212,0,0],[112,1,0],[206,1,0]],{rack:[66,184]});
 add('shelfa',322,[[64,0,1],[163,0,0],[260,0,1],[56,1,0],[160,1,0],[264,1,0]],{rack:[4,314]});
 add('clock',304,[[60,0,1],[152,0,0],[244,0,1]]);
 add('him',292,[]);
 add('shelfb',322,[[64,0,1],[163,0,0],[260,0,1],[56,1,0],[160,1,0],[264,1,0]],{rack:[4,314]});
 add('window',304,[[60,0,1],[152,0,0],[244,0,1]]);
 add('bird',252,[[62,0,1],[150,0,0],[46,1,0],[142,1,0]],{rack:[2,184]});RW+=34;})();
const SLOTS=[];PLACES.forEach(p=>p.slots.forEach(q=>SLOTS.push({x:p.x+q[0],row:q[1],big:q[2],w:p.id})));
const HIMX=PLACES.find(p=>p.id==='him').x+146;
const has=(i,a)=>a==='w'?i.slot.w:a==='r'?i.slot.row:i[a];
const fits=(i,need,but)=>{for(const a in need)if(a!==but&&has(i,a)!==need[a])return false;return true;};

MiniGames.titles.whosetrunk='Whose Trunk?';
MiniGames.register('whosetrunk',function(){
 const g={rulebook:true,controls:'tap',outro:true,view:{minH:288},voice:HAL,capX:376,clock:[0,44,44,46],cfg:{warm:1,rush:1},minWords:4,maxWords:9,title:'WHOSE TRUNK?',
  card:{face:'assets/characters/face-cxhal.png',host:'Hal',goal:'Listen to the owner, and find the right one in the room.'}};
 g.idsFor=function(lv){const o={};['suitcase','bag','box','label','belt','small','big','round','square'].concat(COLS,PICS).forEach(w=>o[w]=1);['window','clock','lamp','bird'].forEach(w=>o[w]=1);if(lv>1)['scarf','floor'].forEach(w=>o[w]=1);return o;};
 g.wordBy=id=>Object.assign({id,t:id},S.word(id)||{},{draw:S.hearIcon});
 g.wordOf=function(id){return this.rt.words.find(w=>w.id===id)||this.wordBy(id);};
 g.makeWords=function(list,ctx,opts){
  const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1)),ok=this.idsFor(lv),ws=S.take(list,ctx,{n:8,month:11,only:w=>!!ok[w.id]}),ids=['suitcase','label','belt'].concat(shuffle(Object.keys(ok)));
  while(ws.length<7&&ids.length){const id=ids.shift();if(!ws.some(w=>w.id===id))ws.push(this.wordBy(id));}
  /* five owners a round: one to warm up, the new words, the last one */const fresh=ws.some(w=>w.isNew!==undefined)?ws.filter(w=>w.isNew).length:2;this.cfg={warm:1,rush:3-Math.min(2,fresh)};return ws;};
 g.init=function(rt){
  this.rt=rt;this.fin=new S.Finger(this);S.preload([SHEET,H.KITP||'assets/world/nov-guestform-kit.png','assets/characters/char-cx-him-walk.png','assets/characters/char-cx-him-talk.png'].concat([].concat.apply([],Object.values(GUEST).map(q=>S.hostPics(q.who))),S.hostPics(HAL)));
  this.seen=this.seen||[];this.items=[];this.plan=[];this.people=[];this.now=null;this.D=null;this.q=[];this.cur=null;this.last=null;this.cam=0;this.vel=0;this.camTo=null;this.hand=null;this.mv=null;this.tab=null;this.up=0;this.lit=null;this.n=0;this.bot=0;this.missN=0;this.goodN=0;this.panned=0;this.ot=0;this.peek=0;this.step=0;this.out=null;this.whistle=0;this.tapped=null;
  this.fill();this.st='in';this.stT=rt.round===1?0.4:0.3;if(rt.round===1&&!rt.auto){this.say(HAL,SAY.hello,{k:'hal'});if(rt.watch||rt.gsave&&rt.gsave.n<4)this.say(HAL,SAY.how,{k:'hal'});}this.onView(rt.vw);};
 /* checks/practice-pics.js waits for this: an owner talking, the room full */
 Object.defineProperty(g,'word',{get(){return this.st==='find'&&this.D&&!this.mv?this.D.g:null;}});

 /* ================= what stands in the room ================= */
 g.roll=function(need,like,p){const i={k:pick(KINDS),c:pick(COLS),z:Math.random()<0.35?1:0,b:pick([0,0,0,1,2]),s:Math.random()<0.45?'':pick(PICS),l:pick(LABS),o:Math.random()<0.86?'':pick(['sock','scarf']),key:Math.random()<0.4?1:0};
  if(like)for(const a in i)if(Math.random()<p)i[a]=like[a];for(const a in need)if(a!=='w'&&a!=='r')i[a]=need[a];return i;};
 g.place=function(i,need){const free=shuffle(SLOTS.filter(s=>!this.items.some(q=>q.slot===s)&&(!i.z||s.big)&&(need.w===undefined||s.w===need.w)&&(need.r===undefined||s.row===need.r)));
  if(!free.length)return null;/* small ones leave the big places alone while they can */i.slot=(!i.z&&free.find(s=>!s.big))||free[0];return i;};
 /* put this description into the room: the right one, sometimes a second one that fits, and one piece wrong in each thing he says */
 g.stock=function(D,twin,demo){
  const all=this.plan.filter(q=>!q.done),keep=this.items.slice(),fail=()=>{this.items=keep;return null;};
  if(this.items.some(i=>fits(i,D.need)))return null;
  const o={D,need:D.need,done:false,twin:null,diff:null},free=i=>!all.some(q=>fits(i,q.need));
  let t=null;for(let n=0;n<30&&!t;n++){const i=this.place(this.roll(D.need),D.need);if(i&&free(i))t=i;}if(!t)return fail();
  if(twin){const as=shuffle(GUEST[D.g].ask.filter(a=>D.need[a[0]]===undefined&&D.lure[a[0]]===undefined));if(!as.length)return fail();const a=as[0],k=a[0];t[k]=a[1];if(!free(t))return fail();
   const v=k==='l'?pick(LABS.filter(x=>x!==a[1])):k==='key'?1-a[1]:k==='o'?(a[1]?'':pick(['sock','scarf'])):k==='b'?(a[1]?0:pick([1,2])):a[1]?'':pick(PICS);
   this.items.push(t);const u=Object.assign({},t);u[k]=v;delete u.slot;if(!this.place(u,D.need)||!free(u))return fail();this.items.push(u);o.twin=u;o.diff={a:k,v:a[1],n:v,s:a[2]};}
  else this.items.push(t);
  o.item=t;
  const keys=Object.keys(D.need),lured=keys.filter(a=>D.lure[a]!==undefined),want=lured.concat(shuffle(keys.filter(a=>D.lure[a]===undefined))),max=demo?2:[0,2,3,4][this.level];let made=0;
  for(const a of want){if(made>=max)break;const lure=D.lure[a];if(this.items.some(i=>i!==t&&i!==o.twin&&fits(i,D.need,a)&&has(i,a)!==D.need[a]&&(lure===undefined||has(i,a)===lure))){made++;continue;}
   for(let n=0;n<16;n++){const nd=Object.assign({},D.need),not=xs=>pick(xs.filter(x=>x!==D.need[a]));
    nd[a]=lure!==undefined?lure:a==='k'?not(KINDS):a==='c'?not(COLS):a==='z'?1-nd.z:a==='b'?not([0,1,2]):a==='s'?not(PICS):a==='l'?not(LABS):a==='o'?not(['','sock','scarf']):a==='r'?1-nd.r:not(['lamp','clock','window','bird','shelfa','shelfb']);
    if(a==='w'&&lure===undefined&&nd.w===D.need.w)continue;const i=this.place(this.roll(nd,t,this.level>2?0.75:0.45),nd);if(!i||fits(i,D.need)||!free(i))continue;this.items.push(i);made++;break;}}
  if(made<Math.min(2,max))return fail();return o;};
 g.pool=function(){const lv=this.level;return TALK.filter(d=>d.lv===lv||lv===3&&d.lv===2&&Math.random()<0.3);};
 g.choose=function(want,used){const seen=this.seen,sc=d=>Math.random()*2-(seen.indexOf(d)>=0?6:0)+(want&&wordsOf(d.need).concat(wordsOf(d.lure)).indexOf(want)>=0?3:0)-(used.some(u=>u.g===d.g)?20:0)-(used.some(u=>u.need.k===d.need.k)?0.8:0)-(used.some(u=>u.need.c===d.need.c)?0.8:0);
  return this.pool().map(d=>[sc(d),d]).sort((a,b)=>b[0]-a[0]).map(q=>q[1]);};
 /* the whole room before the first owner comes: it is the same room for all of them */
 g.fill=function(){
  const rt=this.rt,q=rt.dir.q,demo=q.length&&q[0].phase==='show',n=q.length+1;let pairs=[0,2,3,4][this.level];
  for(let tr=0;tr<40;tr++){this.items=[];this.plan=[];const used=[],at=shuffle(Array.from({length:n-(demo?1:0)},(_,i)=>i+(demo?1:0))).filter(i=>!(this.level===1&&i===(demo?1:0))).slice(0,pairs);if(demo)at.push(0);let bad=false;
   for(let i=0;i<n&&!bad;i++){const w=q[i]&&q[i].word?q[i].word.id:null;let o=null;const list=(demo&&i===0?shuffle(TALK.filter(d=>d.lv===1&&!d.need.w)):this.choose(w,used)).slice(0,9);for(const d of list){if(used.some(u=>u.g===d.g))continue;o=this.stock(d,at.indexOf(i)>=0,demo&&i===0);if(o)break;}if(!o){bad=true;break;}this.plan.push(o);used.push(o.D);}
   if(!bad)break;}
  /* a few more, so that no shelf is bare */
  for(let n2=0;n2<40&&this.items.length<Math.min(24,17+this.level*2);n2++){const i=this.place(this.roll({}),{});if(i&&!this.plan.some(o=>fits(i,o.need)))this.items.push(i);}
  this.seen=this.seen.concat(this.plan.map(o=>o.D)).slice(-14);};
 /* a word she missed comes back: new luggage for it comes down the chute into the empty places */
 g.extra=function(want){
  const used=this.plan.filter(o=>!o.done||o.was).map(o=>o.D),old=this.items.slice();
  for(let k=0;k<3;k++){for(const d of this.choose(want,used)){if(this.plan.some(o=>o.D===d))continue;const o=this.stock(d,k===0&&Math.random()<0.5);if(o){this.items.filter(i=>old.indexOf(i)<0).forEach((i,n)=>{i.drop=0.25+n*0.13;});this.plan.push(o);this.seen.push(d);return o;}}
   /* no room: something nobody asks for goes up to the Lobby */const spare=this.items.filter(i=>!this.plan.some(o=>!o.done&&(o.item===i||o.twin===i)));spare.slice(0,5).forEach(i=>this.items.splice(this.items.indexOf(i),1));}
  return null;};

 /* ================= layout ================= */
 g.onView=function(v){
  const fl=this.fl=Math.round(v.H-v.bot),top=this.top=Math.round(41+v.top),more=Math.max(0,fl-296);
  this.fy=fl-26-Math.round(more*0.12);this.sy=this.fy-108;this.wf=this.fy-30;this.feet=fl-5;this.head=this.feet-124;
  /* the table: two pieces three times as big, her three questions in front */
  this.kh=Math.round(Math.max(40,Math.min(54,40+more*0.1)));this.ky=fl-this.kh-6;this.ty=this.ky-34-Math.round(Math.min(24,more*0.14));this.tf=this.ky-9-Math.round(Math.min(10,more*0.06));
  this.tabs=[{id:'left',x:1-Math.min(12,v.l),y:this.sy-70,w:40,h:68},{id:'right',x:599+Math.min(12,v.r),y:this.sy-70,w:40,h:68}];
  this.max=RW-640-v.r;this.cam=Math.max(0,Math.min(this.max,this.cam));if(this.fin)this.fin.stop();};
 /* on a tall screen the table stands high: the guest and Hal come up behind it, so they never hide */
 g.lift=function(){return Math.round(this.up*Math.max(0,this.head+49+Math.min(20,Math.max(0,this.fl-296)*0.1)-this.ty));};
 g.sx=function(i){return i.slot.x-this.camD;};
 Object.defineProperty(g,'camD',{get(){return Math.round(this.cam/2)*2;}});
 g.foot=function(i){return i.slot.row?this.sy:this.fy;};
 g.box=function(i){const d=DIM[i.k+i.z],x=this.sx(i),f=this.foot(i);return {x:x-d[0],y:f-(d[1]+6)*2,w:d[0]*2,h:(d[1]+6)*2+2};};

 /* ================= an owner ================= */
 g.ask=function(){
  const rt=this.rt,d=rt.dir,top=d.q[0];if(!top&&d.finale){rt.nextTurn();this.finish();return;}
  let want=top&&top.word?top.word.id:null;if(!top){let n=0;for(const id in d.miss)if(d.miss[id]>n){n=d.miss[id];want=id;}}
  let o=null;if(top&&top.phase==='again')o=this.extra(want);if(!o)o=this.plan.find(q=>!q.done);if(!o)o=this.extra(want);if(!o){rt.nextTurn();this.finish();return;}
  const ok=this.idsFor(this.level),ws=wordsOf(o.need),main=want&&ws.indexOf(want)>=0?want:shuffle(ws.filter(w=>ok[w]))[0]||ws[0];
  if(top)top.word=this.wordOf(main);else{d.finale=true;d.q.push({word:this.wordOf(main),phase:'finale',pic:false,text:false,special:true});}
  const t=rt.nextTurn();if(!t)return;t.said=o.D.s;this.o=o;this.D=o.D;this.G=GUEST[o.D.g];this.missN=0;this.lit=null;this.bot=0;this.botBad=null;this.q=[];this.last=null;this.tab=null;this.hinted=0;this.whistle=0;this.asked=false;this.tapped=null;
  this.now={g:this.G,x:-60,to:56,_d:0};this.people=this.people.filter(p=>p.go);this.people.push(this.now);this.line={v:this.G.v,s:o.D.s,k:'g'};
  this.say(HER,this.n===0?MINE.first:MINE.more[this.n%2],{k:'me'});this.n++;this.q.push(Object.assign({},this.line));this.st='come';};
 g.say=function(v,s,o){this.q.push(Object.assign({v,s},o||{}));};
 g.talking=function(){return !!this.cur||this.q.length>0;};
 g.quiet=function(){this.q=[];if(this.cur&&this.cur.k==='g')this.last=this.cur;this.cur=null;this.rt.speaking=0;try{window.Snd&&Snd.stop&&Snd.stop();}catch(e){}};
 /* lines one after the other; the clock waits for them */
 g.talkStep=function(dt){let l=this.cur;if(l){l.t+=dt;if(l.cut){l.cut=false;this.start(l);return;}if(!(l.t>=l.min&&l.done||l.t>l.max))return;l.w=(l.w||0)+dt;l.over=true;if(l.w<(l.k==='g'?0.15:l.k==='me'?0.12:0.35))return;if(l.k==='g')this.last=l;this.cur=null;return;}
  if(this.st==='come'&&this.now&&this.now.x<20||!this.q.length)return;this.start(this.q.shift());};
 g.start=function(l){const rt=this.rt,slow=!!(l.slow||l.k==='g'&&rt.turn&&rt.turn.slow&&this.level<3||rt.dir.slow);this.cur=l;l.t=0;l.w=0;l.over=false;l.done=false;l.min=0.45+l.s.length*0.04;l.max=2.5+l.s.length*0.16;
  S.speak(rt,l.p?l.p.map(s=>[l.v,s]):[[l.v,l.s]],slow).then(()=>{if(rt.paused)l.cut=true;else l.done=true;});};
 g.again=function(slow){if(!this.live()||!this.line||this.st==='table'&&this.asked&&this.answer){if(this.live()&&this.answer){this.q=[{v:HER,s:MINE.again,k:'me'},Object.assign({},this.answer,{slow:!!slow})];this.cur=null;}return;}this.q=[{v:HER,s:MINE.again,k:'me'},Object.assign({},this.line,{slow:!!slow})];this.cur=null;};

 /* ================= her hands ================= */
 g.live=function(){const t=this.rt.turn;return (this.st==='find'||this.st==='table'&&this.up>0.95)&&!!t&&!t.done&&!this.rt.ending;};
 g.canPan=function(){return (this.st==='find'||this.st==='come'||this.st==='in'&&!this.rt.auto)&&!this.rt.ending;};
 g.targets=function(){
  if(this.st==='over')return this.oi===2?[this.himBox()]:[];if(!this.live())return [];const o=[];
  if(this.st==='table'){if(!this.asked)this.keys.forEach(k=>{if(!k.dead)o.push(k);});this.pair.forEach((p,i)=>{if(this.asked)o.push(this.pairBox(i));});}
  else{for(const i of this.items){if(i.drop>0||i===this.tapped)continue;const b=this.box(i),x=b.x+b.w/2;if(x<22||x>618||!i.slot.row&&x<206)continue;o.push(Object.assign({id:'i'+this.items.indexOf(i)},b));}
   if(this.cam>2)o.push(this.tabs[0]);if(this.cam<this.max-2)o.push(this.tabs[1]);}
  o.push({id:'guest',x:12,y:this.head-this.lift(),w:88,h:(this.st==='table'?this.ty:this.fl)-this.head+this.lift()});return o;};
 g.hit=function(x,y){let r=null,bd=1e9;for(const q of this.targets()){if(x>=q.x-3&&x<=q.x+q.w+3&&y>=q.y-3&&y<=q.y+q.h+3){const d=(q.id==='left'||q.id==='right'||q.id==='guest'?-1000:0)+Math.hypot(x-q.x-q.w/2,(y-q.y-q.h/2)*1.4);if(d<bd){bd=d;r=q;}}}return r;};
 g.onDown=function(x,y){
  if(this.st==='over'){const q=this.hit(x,y);if(q)this.pick(q.id);return !!q;}
  if(this.st==='table'){if(!this.live())return false;const q=this.hit(x,y);if(!q)return false;this.pick(q.id);return true;}
  if(!this.canPan())return false;this.camTo=null;this.vel=0;this.hand={x,y,x0:x,lx:x,far:0,v:0};return true;};
 g.onMove=function(x,y){const h=this.hand;if(!h)return;const dx=x-h.x;h.far=Math.max(h.far,Math.hypot(x-h.x0,y-h.y));h.x=x;if(h.far>7){this.cam=Math.max(0,Math.min(this.max,this.cam-dx));if(h.far>60)this.panned=1;}};
 g.onUp=function(x,y,cancel){const h=this.hand;this.hand=null;if(!h)return;if(h.far<=7){if(!cancel&&this.live()){const q=this.hit(x,y);if(q)this.pick(q.id);}return;}this.vel=cancel?0:-h.v;};
 g.pick=function(id){
  if(this.st==='over'){if(id==='him')this.claim();return;}if(!this.live()||!id)return;this.bot=0;
  if(id==='guest'){this.again(true);return;}if(id==='left'||id==='right'){this.camTo=Math.max(0,Math.min(this.max,this.cam+(id==='left'?-400:400)));this.vel=0;this.panned=1;Sound.tone(300,0.12,'triangle',0.04,420);return;}
  if(this.st==='table'){if(id[0]==='q'){const k=this.keys.find(q=>q.id===id);if(k&&!k.dead&&!this.asked)this.question(k);}else if(id[0]==='p'&&this.asked)this.point(+id[1]);return;}
  if(id[0]==='i'){const i=this.items[+id.slice(1)];if(i)this.pull(i);}};
 g.onHear=function(){this.again(true);};
 g.onHint=function(){const t=this.rt.turn;if(!this.live())return;if(!t.hint){t.hint=true;this.rt.ctx.hints=(this.rt.ctx.hints|0)+1;}Sound.pop();this.hinted++;this.quiet();
  if(this.st==='table'){if(this.asked){this.again(true);if(this.hinted>2)this.lit=this.o.item;}else this.say(HIM,DAN.look,{k:'dan'});return;}
  const s=this.o.item.slot,z=DAN.z[s.w]||(s.row?DAN.z.up:DAN.z.down);this.say(HIM,z,{k:'dan'});if(this.hinted>1)this.lit=this.o.item;};

 /* ================= right and wrong ================= */
 /* it is wheeled out to its owner */
 const CARTX=236;
 g.pull=function(i){this.quiet();this.vel=0;this.camTo=null;this.tapped=i;Sound.pick();Sound.tone(110,0.4,'sawtooth',0.02,150);const fit=fits(i,this.D.need),two=fit&&this.o.twin;
  this.mv={i,x0:this.sx(i),y0:this.foot(i),t:0,d:Math.max(0.34,Math.min(0.62,Math.abs(this.sx(i)-CARTX)/620)),back:false};this.st='roll';if(!two)this.say(HER,MINE.this,{k:'me'});};
 g.rollStep=function(dt){const m=this.mv,rt=this.rt;m.t+=dt*Math.max(1,rt.speed());if(m.t<m.d)return;if(m.back){this.mv=null;this.tapped=null;this.st='find';Sound.place();return;}
  m.t=m.d;if(this.talking()&&!(fits(m.i,this.D.need)&&this.o.twin))return;
  if(this.st!=='roll')return;if(fits(m.i,this.D.need)){if(this.o.twin&&!this.asked)this.table();else this.right();}else this.wrong(m.i);};
 g.miss=function(a){const rt=this.rt,t=rt.turn;this.missN++;if(!t.missed&&!t.demo){const id=a&&wordOf(a,this.D.need[a]!==undefined?this.D.need[a]:this.o.item[a]);if(id&&id!==t.word.id){t.word=this.wordOf(id);if(!rt.dir.met.some(m=>m.id===id))rt.dir.met.push(t.word);}rt.markMiss(t);}if(t.clock)t.clock.t=Math.max(t.clock.t,t.clock.max*0.5);return rt.failed;};
 g.fixLine=function(a,v){const s=fixOf(a,v),G=this.G;return {v:G.v,s:G.no+' '+s,p:[G.no,s],k:'fix'};};
 g.wrong=function(i){
  const rt=this.rt,a=ORDER.find(k=>this.D.need[k]!==undefined&&has(i,k)!==this.D.need[k])||'c';rt.fxWrong(CARTX,this.fl-70);if(this.miss(a)){this.q=[];return;}
  this.q.push(this.fixLine(a,this.D.need[a]));if(this.missN===1&&Math.random()<0.35)this.say(HIM,DAN.oops,{k:'dan'});if(this.missN>1)this.lit=this.o.item;this.st='sorry';};
 g.sorryStep=function(){if(this.talking())return;const m=this.mv;m.back=true;m.t=0;m.x0=this.sx(m.i);this.st='roll';Sound.tone(150,0.35,'sawtooth',0.02,100);if(this.lit)this.look(this.lit);};
 /* bring a piece into the picture */
 g.look=function(i){this.camTo=Math.max(0,Math.min(this.max,i.slot.x-420));};
 g.right=function(){
  const rt=this.rt,t=rt.turn,o=this.o;this.st='good';this.stT=0.7;o.done=true;o.was=1;this.lit=null;this.happy=1;if(!t.missed&&!t.hint&&!t.demo)wordsOf(o.need).forEach(w=>rt.test(w,true));
  const y=this.fl-DIM[o.item.k+o.item.z][1]*2-22;rt.fxRight(CARTX,Math.max(this.top+70,y));if(t.special)rt.fxHearts(CARTX,y);rt.endTurn(t);this.say(this.G.v,this.G.ok[t.demo?0:Math.random()*2|0],{k:'bye'});
  if(!t.demo){this.goodN++;if(!t.special){if(this.goodN%3===1)this.say(HIM,DAN.good[(this.goodN/3|0)%3],{k:'dan'});else if(this.goodN%3===2)this.say(HAL,GOOD[(this.goodN/3|0)%2],{k:'hal'});}}};
 /* he goes, and his luggage rolls out behind him */
 g.leave=function(){const i=this.o.item,k=this.items.indexOf(i);if(k>=0)this.items.splice(k,1);this.now.go=1;this.now.to=-90;this.out={i,x:CARTX};this.mv=null;this.tapped=null;this.happy=0;this.st='away';this.stT=0.45;Sound.tone(110,0.6,'sawtooth',0.02,170);};
 g.onTimeUp=function(turn){
  if(this.fin.busy())this.fin.p=null;this.fin.down=false;this.hand=null;const o=this.o;o.done=true;o.was=1;this.quiet();this.rt.endTurn(turn);this.say(HAL,SAY.late,{k:'hal'});
  if(this.up>0.3){this.lit=o.item;this.st='late';this.stT=1.6;this.tapped=null;}else{this.lit=o.item;this.look(o.item);this.mv=null;this.tapped=null;this.st='late';this.stT=1.6;}};
 g.lateStep=function(){if(this.stT>0||this.talking())return;if(this.tab){this.close(this.o.item);this.st='late';this.stT=0.3;return;}const i=this.o.item;if(!this.mv){this.tapped=i;this.mv={i,x0:this.sx(i),y0:this.foot(i),t:0,d:0.5};this.lit=null;return;}
  if(this.mv.t<this.mv.d){return;}this.say(this.G.v,this.G.ok[0],{k:'bye'});this.st='bye';};

 /* ================= the table: two pieces that both fit ================= */
 g.table=function(){
  const o=this.o,d=o.diff.a,need=this.D.need,told=shuffle(['c','z','l','b','s','o'].filter(a=>need[a]!==undefined)),same=shuffle(['l','key','o','b','s'].filter(a=>need[a]===undefined&&a!==d));
  this.pair=shuffle([o.item,o.twin]);const as=[d,told[0]||same[1],same[0]||told[1]];this.keys=shuffle(as).map((a,n)=>({id:'q'+n,a,s:ASK[a],dead:false,x:5+n*212,y:this.ky,w:206,h:this.kh}));
  this.mv=null;this.tapped=o.item;this.tab=1;this.st='table';this.asked=false;this.answer=null;this.lit=null;this.bot=0;this.say(HAL,SAY.two[this.n%2],{k:'hal'});Sound.tone(220,0.2,'triangle',0.06,330);};
 g.pairBox=function(i){const p=this.pair[i],d=DIM[p.k+p.z];return {id:'p'+i,x:(i?512:322)-d[0]*1.5-4,y:this.tf-d[1]*3-20,w:d[0]*3+8,h:d[1]*3+24};};
 g.question=function(k){
  this.quiet();Sound.tone(1900,0.018,'square',0.045,700);this.kd=k.id;this.kdT=0.16;const G=this.G,o=this.o,t=this.rt.turn;this.say(HER,k.s,{k:'me'});
  if(k.a===o.diff.a){this.answer={v:G.v,s:o.diff.s,k:'ans'};this.q.push(Object.assign({},this.answer));this.asked=true;this.bot=0;if(!t.missed&&!t.demo&&k.a==='l')this.rt.test('label',true);}
  else{k.dead=true;this.rt.slip(t);this.say(G.v,this.D.need[k.a]!==undefined?G.told:G.same,{k:'ans'});}};
 g.point=function(i){
  const p=this.pair[i],o=this.o,rt=this.rt;this.quiet();if(p===o.item){Sound.pick();this.chosen=p;this.close(p);this.st='shut';return;}
  const b=this.pairBox(i);rt.fxWrong(b.x+b.w/2,b.y+b.h/2+24);if(this.miss(o.diff.a==='l'?'l':null)){this.q=[];return;}this.lit=o.item;this.q.push(this.fixLine(o.diff.a,o.diff.v));};
 /* the table goes down again; the right one stands on the cart, the other one goes back to its place */
 g.close=function(i){this.tab=null;this.mv={i,x0:CARTX,y0:this.fl-14,t:1,d:0.5};this.tapped=i;this.lit=null;};

 /* ================= every moment ================= */
 g.update=function(dt){
  const rt=this.rt,t=rt.turn;if(this.stT>0)this.stT-=dt;if(this.kdT>0)this.kdT-=dt;this.up+=((this.tab?1:0)-this.up)*(1-Math.pow(0.0004,dt));if(Math.abs((this.tab?1:0)-this.up)<0.012)this.up=this.tab?1:0;
  this.items.forEach(i=>{if(i.drop>0){i.drop-=dt;if(i.drop<=0){i.drop=0;i.fall=1;}}else if(i.fall>0){i.fall-=dt*3.2;if(i.fall<=0){i.fall=0;const x=this.sx(i);if(x>-40&&x<680)Sound.tone(120,0.1,'triangle',0.08,70);}}});
  this.panStep(dt);this.walkStep(dt);this.talkStep(dt);const dl=this.cur&&this.cur.k==='dan'||this.q.length&&this.q[0].k==='dan'&&!this.cur;this.peek+=((dl?1:0)-this.peek)*(1-Math.pow(0.001,dt));
  if(t&&!t.done&&(this.st!=='find'&&this.st!=='table'||this.up>0&&this.up<1||this.talking()))rt.talkT=Math.max(rt.talkT,0.11);
  if(t&&t.clock&&!t.done){const p=S.left(rt);if(p<0.25&&!this.whistle&&this.live()){this.whistle=1;/* the Conductor's whistle */[0,0.16].forEach(q=>{Sound.tone(2350,0.13,'triangle',0.05,2500,q);Sound.tone(2790,0.13,'triangle',0.03,2900,q);});}}
  if(this.st==='over'){this.end(dt);return;}if(rt.ending)return;
  if(this.st==='in'){if(rt.auto)this.q=[],this.cur=null;if(this.stT<=0&&!this.talking())this.ask();}
  else if(this.st==='come'){if(this.now.x>=this.now.to)this.st='find';}
  else if(this.st==='roll')this.rollStep(dt);
  else if(this.st==='sorry')this.sorryStep();
  else if(this.st==='shut'){if(this.up<0.05)this.right();}
  else if(this.st==='good'||this.st==='bye'){if(this.stT<=0&&!this.talking())this.leave();}
  else if(this.st==='late'){if(this.mv)this.mv.t+=dt;this.lateStep();}
  else if(this.st==='away'){if(this.stT<=0)this.ask();}
  this.auto(dt);this.fin.step(dt);};
 g.panStep=function(dt){
  const h=this.hand,c0=this.cam;if(h){const v=(h.x-h.lx)/Math.max(0.001,dt);h.v+=(v-h.v)*Math.min(1,dt*18);h.lx=h.x;}
  else if(this.camTo!=null){const d=this.camTo-this.cam;if(Math.abs(d)<1.5){this.cam=this.camTo;this.camTo=null;}else this.cam+=Math.sign(d)*Math.min(Math.abs(d),Math.max(60,Math.min(900,Math.abs(d)*5))*dt);}
  else if(Math.abs(this.vel)>8){this.cam+=this.vel*dt;this.vel*=Math.pow(0.02,dt);}else this.vel=0;
  this.cam=Math.max(0,Math.min(this.max,this.cam));const m=this.cam-c0;this.step+=Math.abs(m);if(Math.abs(m)>0.3){this.wd=m>0?2:1;this.wt=0.12;}else if(this.wt>0)this.wt-=dt;};
 g.walkStep=function(dt){for(const p of this.people){const d=p.to-p.x,v=(p.go?300:250)*Math.max(1,this.rt.speed()*0.9);if(Math.abs(d)<1){p.x=p.to;p.mv=0;continue;}const m=Math.min(Math.abs(d),v*dt);p.x+=d>0?m:-m;p._d+=m;p.mv=d>0?2:1;}this.people=this.people.filter(p=>!(p.go&&p.x<=p.to));
  if(this.out){this.out.x-=300*Math.max(1,this.rt.speed()*0.9)*dt;if(this.out.x<-120)this.out=null;}};

 /* the example and the checks: the same taps she makes */
 g.auto=function(dt){
  const rt=this.rt,f=this.fin,t=rt.turn;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.lockT>0)return;this.bot+=dt;if(this.bot<(t.demo?0.45:0.06)||t.demo&&this.talking())return;
  const w=t.demo?0.16:0.03,v=t.demo?420:1500,tap=b=>{this.bot=0;f.go([[b.x+b.w/2,b.y+b.h/2,w]],null,v);};
  if(this.botBad===null){this.botBad=0;if(rt.auto&&rt.err&&!t.demo&&!t.bot){t.bot=1;if(Math.random()<rt.err)this.botBad=1;}}
  if(this.st==='table'){if(!this.asked){tap(this.keys.find(k=>k.a===this.o.diff.a));return;}if(this.talking()&&!rt.auto)return;const k=this.pair.indexOf(this.o.item);tap(this.pairBox(this.botBad&&this.missN===0?1-k:k));return;}
  if(this.camTo!=null||this.vel)return;let i=this.o.item;if(this.botBad&&this.missN===0&&!this.o.twin)i=this.items.find(q=>!fits(q,this.D.need)&&fits(q,this.D.need,'c'))||this.items.find(q=>!fits(q,this.D.need))||i;
  const x=this.sx(i),lo=250,hi=560;if(x>=lo&&x<=hi||x<lo&&this.cam<=2||x>hi&&this.cam>=this.max-2){tap(this.box(i));return;}
  const m=Math.max(-300,Math.min(300,x-420)),a=m>0?560:250,y=this.fy-40;this.bot=0;f.go([[a,y,0.02],[a-m,y,0.12]],null,t.demo?560:1500);};

 /* ================= the end: number 2026 ================= */
 g.finish=function(){this.st='over';this.ot=0;this.oi=0;this.rt.cap=null;this.q=[];this.cur=null;this.last=null;this.tapped=null;this.mv=null;this.lit=null;this.now=null;this.camTo=Math.max(0,Math.min(this.max,HIMX-380));this.say(HAL,SAY.end,{k:'hal'});this.say(HAL,LAST[(this.rt.round+(Math.random()*3|0))%3],{k:'hal'});};
 g.himBox=function(){return {id:'him',x:HIMX-this.camD-44,y:this.fy-134,w:88,h:136};};
 g.end=function(dt){const rt=this.rt;this.ot+=dt;
  if(this.oi===0&&this.camTo==null&&!this.q.length){this.oi=2;this.wait=0;}
  if(this.oi===2){this.wait+=dt;if(rt.auto?this.wait>0.4:!this.talking()&&this.wait>9)this.claim();}
  if(this.oi===3&&!this.talking()&&this.ot>1){this.oi=4;rt.endRound();}};
 g.claim=function(){if(this.oi!==2)return;this.oi=3;this.ot=0;this.quiet();Sound.star(2);const b=this.himBox();this.rt.fxHearts(b.x+44,b.y+4);this.cheer=1;this.say(HER,MINE.him,{k:'me'});this.say(HIM,pick(DAN.end),{k:'dan'});this.say(HAL,SAY.no,{k:'hal'});};

 /* ================= drawing ================= */
 const DP=40;/* so much wall beyond both ends */
 g.bake=function(v){
  const CX=window.CX,im=pic(SHEET),key=[v.H,this.fy,CX?1:0,im?1:0,RW].join('|');if(this._room&&this._room.key===key)return this._room.cv;
  const W=RW/2+DP*2,Hh=Math.ceil(v.H/2)+2,cv=document.createElement('canvas');cv.width=W;cv.height=Hh;const q=cv.getContext('2d');q.imageSmoothingEnabled=false;const wh=Math.round(this.wf/2),X=p=>DP+PLACES.find(z=>z.id===p).x/2;
  if(CX&&CX.room)CX.room(q,{W,H:Hh,wall:'brick',wallH:wh,floor:'wood',x0:0,t:0,things:[]});
  else{/* the hotel's own files are not here (a check of this game alone) */R(q,0,0,W,wh,'#9a5b45');for(let y=0;y<wh;y+=6)for(let x=(y/6%2)*7-7;x<W;x+=14)R(q,x,y,13,5,(x*7+y)%5?'#8e5240':'#a5654d');R(q,0,wh,W,Hh,'#734528');for(let y=wh;y<Hh;y+=8)R(q,0,y,W,1,'#4a2a18');}
  /* evening: the wall is a little darker than the luggage */q.globalAlpha=0.24;R(q,0,0,W,wh,'#1c0f22');q.globalAlpha=0.1;R(q,0,wh,W,Hh,'#1c0f22');q.globalAlpha=1;
  /* the way to the Lobby */
  {const x=X('door')+4,h=74,y=wh-h;R(q,x-5,y-5,62,h+5,'#2a1612');R(q,x-4,y-4,60,h+4,'#6b3f26');R(q,x-4,y-4,60,1,'#b57a4a');R(q,x-4,y-4,1,h+4,'#8f5a36');R(q,x-1,y-1,54,h+1,'#2a1612');R(q,x,y,52,h,'#2f6b58');for(let i=4;i<52;i+=9)R(q,x+i,y,1,h-20,'#3a7463');R(q,x,y+h-30,52,1,'#f6cf4e');R(q,x,y+h-29,52,14,'#5a2c28');for(let i=0;i<52;i++)for(let j=0;j<15;j+=5)if((i/6|0)%2===(j/5)%2)R(q,x+i,wh-15+j,1,5,'#8ea493');else R(q,x+i,wh-15+j,1,5,'#eeddc4');
   for(let i=0;i<20;i++)R(q,x+16+i,wh-15,1,15,i<2||i>17?'#c99130':'#781b29');q.globalAlpha=0.2;R(q,x,y,52,h,'#fae488');q.globalAlpha=1;R(q,x,y,52,1,'#1a0e0c');}
  /* the racks: posts, boards, and on the boards nobody can reach the rest of the hundred trunks, in the dark */
  const sy=this.sy/2;PLACES.forEach((p,n)=>{if(!p.rack)return;const x=DP+(p.x+p.rack[0])/2,w=p.rack[1]/2;q.globalAlpha=0.36;R(q,x,0,w,wh,'#1a0c0a');q.globalAlpha=1;
   for(let b=0;b<6;b++){const y=Math.round(sy-b*47);if(y<4)break;if(b&&im){for(let i=0;i*40+22<w;i++){const h=(n*7+b*5+i*3)%11,u={k:KINDS[h%4],c:COLS[(h*3+i)%8],z:0,b:h%3,s:'',l:'white',o:'',key:0},pc=piece(u);if(!pc)continue;const t=document.createElement('canvas');t.width=t.height=80;const tq=t.getContext('2d');tq.drawImage(pc,0,0);tq.globalCompositeOperation='source-atop';tq.globalAlpha=0.6;tq.fillStyle='#24120f';tq.fillRect(0,0,80,80);q.drawImage(t,Math.round(x+24+i*(w-46)/Math.max(1,Math.floor((w-22)/40))-40),y-75);}}
    R(q,x-1,y,w+2,6,'#2a1612');R(q,x,y+1,w,4,'#7a4a2c');R(q,x,y+1,w,1,'#c98a58');R(q,x,y+4,w,1,'#54301c');q.globalAlpha=0.3;R(q,x,y+6,w,3,'#120806');q.globalAlpha=1;}
   for(const px of [x-2,x+w-3]){R(q,px,0,5,wh+3,'#2a1612');R(q,px+1,0,3,wh+2,'#8f5a36');R(q,px+1,0,1,wh+2,'#b57a4a');}});
  if(CX){const D=(id,x,y,o)=>CX.draw(q,id,Math.round(x),Math.round(y),o||{},0),f=Math.round(this.fy/2)-3;D('cx-haldesk',X('door')+62,f+1);D('cx-floorlamp',X('lamp')-1,f);
   const h=X('him');D('cx-sconce',X('clock')-4,wh);D('cx-pipes',h+8,wh-(this.fy>=290?14:4),{hot:true});D('cx-harp',h+4,f-3);D('cx-chest',h+40,f-4);D('cx-armour',h+106,f-3);D('cx-cage',X('bird')+93,f);}
  this._room={cv,key};return cv;};
 g.draw=function(c,t){
  const rt=this.rt,v=rt.vw,CX=window.CX,cam=this.camD,l=-Math.ceil(v.l),cur=this.cur,on=cur&&!cur.over;
  const cv=this.bake(v),sx=cam/2+DP+l/2,W=Math.ceil(v.W)+2;c.imageSmoothingEnabled=false;c.drawImage(cv,sx,0,W/2,cv.height,l,0,W,cv.height*2);
  const at=(id)=>PLACES.find(p=>p.id===id).x-cam,see=(x,w)=>x+w>l&&x<640+v.r;
  /* what moves on the wall: snow at the window, the big clock on its way to midnight */
  if(CX&&see(at('window')+88,128)){c.save();c.translate(at('window')+88,this.fy-94);c.scale(2,2);CX.draw(c,'cx-smallwindow',0,0,{},t);c.restore();}
  if(see(at('clock')+100,104))this.drawClock(c,at('clock')+100,this.sy-94,t);
  H.lampLight(c,at('lamp')+32,this.fy-96,120,t);H.lampLight(c,at('him')+146,this.fy-150,130,t+2);H.lampLight(c,at('bird')+150,this.fy-90,110,t+4);H.lampLight(c,at('door')+200,this.fy-70,80,t+1);
  /* Daniel, by his sea chest */
  const talkD=on&&cur.k==='dan',home=this.st==='over'||this.homeSeen();if(home&&see(at('him'),292))H.person(c,'cx-him',HIMX-cam,this.fy+4,{t,talk:talkD,hop:this.cheer?Math.abs(Math.sin(t*6))*5:0});
  /* the luggage, the shelves first */
  const lit=this.lit;for(const row of [1,0])for(const i of this.items){if(i.slot.row!==row||i.drop>0||this.tapped===i||this.st==='table'&&this.o&&i===this.o.twin)continue;const x=this.sx(i);if(x<l-90||x>730+v.r)continue;const f=this.foot(i),d=DIM[i.k+i.z];
   S.blob(c,x+3,f,d[0]*1.02,row?0.4:0.45);if(i===lit){const k=0.5+0.3*Math.sin(t*7);c.globalAlpha=k;step(c,x-d[0]-6,f-(d[1]+8)*2,d[0]*2+12,(d[1]+8)*2+6,'#ffe07a');c.globalAlpha=1;}
   luggage(c,i,x,f-(i.fall>0?Math.round(i.fall*i.fall*170):0),2);if(i===lit)this.arrow(c,x,f-(d[1]+16)*2-6,t);}
  if(this.canPan()||this.st==='find')this.drawTabs(c,t);
  /* the people walk along with her */
  const walk=this.wt>0,fr=Math.floor(this.step/16)%4;
  for(const p of this.people){const me=p===this.now,talk=me&&on&&(cur.k==='g'||cur.k==='ans'||cur.k==='fix'||cur.k==='bye'),mv=p.mv||(me&&walk?this.wd:0);S.blob(c,p.x,(this.feet-this.lift())-1,30,0.4);H.person(c,p.g.who,p.x,(this.feet-this.lift()),{t,talk,row:mv,fr:mv?(p.mv?Math.floor(p._d/18)%4:fr):0,hop:me&&this.happy?Math.abs(Math.sin(t*7))*6:0});}
  S.blob(c,146,(this.feet-this.lift())-1,30,0.4);H.person(c,HAL,146,(this.feet-this.lift()),{t,talk:on&&cur.k==='hal',row:walk?this.wd:0,fr:walk?fr:0});
  /* what rolls */
  if(this.mv&&!this.tab){const m=this.mv,k=Math.min(1,m.t/m.d),e=k*k*(3-2*k),q=m.back?1-e:e,x1=m.back?this.sx(m.i):m.x0,x=x1+(CARTX-x1)*q,y=m.y0+(this.fl-14-m.y0)*Math.min(1,q*2.2);this.cart(c,m.i,x,y,q>0.12);}
  if(this.out)this.cart(c,this.out.i,this.out.x,this.fl-14,true);
  if(this.up>0.01)this.drawTable(c,v,t);
  /* he comes along the room when he has something to say */
  if(this.peek>0.03&&!home){const x=640+v.r+50-this.peek*84;H.person(c,'cx-him',x,this.up>0.5?this.ty+72:this.feet,{t,talk:talkD,row:this.peek<0.9&&!talkD?1:0,fr:Math.floor(t*8)%4*(this.peek<0.9&&!talkD?1:0)});}
  if(this.st==='over'&&this.oi===2){const b=this.himBox();this.arrow(c,b.x+44,b.y-14,t);if(this.wait>3)S.hand(c,b.x+56,b.y+70+Math.sin(t*5)*4,Math.sin(t*5)>0);}
  this.drawTalk(c,t);this.fin.draw(c);};
 g.homeSeen=function(){const x=HIMX-this.camD;return x>200&&x<600&&this.up<0.3;};
 g.arrow=function(c,x,y,t){const d=Math.round(Math.sin(t*6)*4);for(let i=0;i<9;i++)R(c,x-11+i*1.2,y+d+i*1.6,22-i*2.4,2,INK);for(let i=0;i<7;i++)R(c,x-8+i*1.2,y+1.5+d+i*1.5,16-i*2.4,1.8,'#ffc93c');};
 g.cart=function(c,i,x,y,wheels){if(wheels){S.blob(c,x,this.fl-4,66,0.4);kit(c,'cart',x-72,y-3,2);}luggage(c,i,x,y+(wheels?0:0),2);};
 /* the big clock: every owner is a step nearer to midnight */
 g.drawClock=function(c,x,y,t){const p=this.st==='over'?1:this.rt.progress(),m=-0.95+p*0.93,cx=x+52,cy=y+52;kit(c,'clock',x,y,2);const hand=(a,len,w,col)=>{const n=Math.round(len/2);for(let i=-2;i<=n;i++)R(c,Math.round((cx+Math.sin(a)*i*2)/2)*2-w/2,Math.round((cy-Math.cos(a)*i*2)/2)*2-w/2,w,w,col);};
  hand(m*0.52,20,6,INK);hand(m*6.283,32,4,INK);R(c,cx-4,cy-4,8,8,PAL.red);};
 g.drawTabs=function(c,t){for(const [i,b] of this.tabs.entries()){if(i?this.cam>=this.max-2:this.cam<=2)continue;const call=!this.panned&&i&&this.st==='find',a=call?0.5+0.5*Math.sin(t*6):0,want=this.hinted&&this.o&&this.st==='find'?this.o.item.slot.x-this.cam:null,go=want!=null&&(i?want>600:want<40);
   const x=b.x+3,y=b.y+6,w=34,h=b.h-12;c.globalAlpha=0.35;step(c,x+2,y+3,w,h,'#120803');c.globalAlpha=1;step(c,x-1,y-1,w+2,h+2,INK);step(c,x,y,w,h,go||a>0.5?'#ffd75e':PAL.brass);step(c,x+2,y+2,w-4,h-4,go||a>0.5?'#ffc93c':'#8a3a2e');R(c,x+4,y+2,w-8,2,go||a>0.5?'#fff3b8':'#b5604a');
   const cx=x+w/2+(i?1:-1)*(1+a*2),cy=y+h/2;for(let k=0;k<11;k++){const d=Math.abs(k-5)*1.6;R(c,Math.round(cx+(i?5-d:-9+d)),Math.round(cy-11+k*2),5,2.2,go||a>0.5?INK:'#ffe9b0');}}};
 g.drawTable=function(c,v,t){
  const l=-Math.ceil(v.l)-1,W=Math.ceil(v.W)+3,dy=Math.round((1-this.up)*(v.H-this.ty+130)),rt=this.rt,on=this.live(),cur=this.cur;c.globalAlpha=0.42*this.up;R(c,l,0,W,Math.ceil(v.H)+2,'#160a10');c.globalAlpha=1;
  /* the owner and Hal stay in the light, behind the table */
  for(const p of this.people)if(p===this.now)H.person(c,p.g.who,p.x,(this.feet-this.lift()),{t,talk:cur&&!cur.over&&(cur.k==='g'||cur.k==='ans'||cur.k==='fix')});H.person(c,HAL,146,(this.feet-this.lift()),{t,talk:cur&&!cur.over&&cur.k==='hal'});
  c.save();c.translate(0,dy);H.table(c,v,this.ty,this.fl-this.ty+Math.ceil(v.bot)+4);H.lampLight(c,418,this.ty+20,230,t,0.36);
  if(this.pair){this.pair.forEach((p,i)=>{const x=i?512:322,b=this.pairBox(i),hot=on&&this.asked;c.globalAlpha=0.4;c.fillStyle='#0c1c16';c.beginPath();c.ellipse(x+5,this.tf-2,DIM[p.k+p.z][0]*1.62,9,0,0,7);c.fill();c.globalAlpha=1;
    if(hot||this.lit===p){const k=this.lit===p?0.55+0.35*Math.sin(t*7):0.26+0.14*Math.sin(t*4);c.globalAlpha=k;step(c,b.x-5,b.y-6,b.w+10,b.h+10,'#ffe07a');c.globalAlpha=1;}
    luggage(c,p,x,this.tf,3);if(this.lit===p)this.arrow(c,x,b.y-22,t);});}
  if(this.keys&&!this.asked){const hint=rt.turn&&rt.turn.hint&&this.hinted>0&&this.st==='table';for(const k of this.keys){if(k.dead)c.globalAlpha=0.42;const lit=!k.dead&&(hint&&this.hinted>1||this.missN>1)&&k.a===this.o.diff.a;H.key(c,k,{label:k.s,down:this.kdT>0&&this.kd===k.id,lit,t,z:16});c.globalAlpha=1;}}
  c.restore();};
 /* one bubble at a time, over the shelves; its tail reaches down to the one who speaks */
 g.drawTalk=function(c,t){
  const rt=this.rt,cur=this.cur,l=cur||(this.live()||this.st==='roll'?(this.st==='table'?this.asked?this.answer:this.line&&Object.assign({},this.line):this.last):null);if(rt.state!=='play'||!l)return;const x0=4-Math.min(20,rt.vw.l),x1=636,top=this.top-1,on=!!cur&&!cur.over,tu=rt.turn;
  if(l.k==='me'){const q=H.wrap(c,l.s,16,300),w=q.w+20,h=q.h+12,x=Math.round(330-w/2),y=(this.up>0.5?this.ky-2:this.fl)-h-12;panel(c,x,y,w,h,'#dcecf8',{foot:'#a9c9d9'});for(let i=0;i<6;i++){R(c,x+w/2-6+i,y+h-1.5+i,12-2*i,1.2,INK);if(i<5)R(c,x+w/2-4.6+i,y+h-2+i,9.2-2*i,1.2,'#a9c9d9');}H.words(c,q,x+10,y+6,16);return;}
  const say=(s,tx,ty,o)=>{const q=H.wrap(c,s,14,x1-x0-38),h=o.hide?28+(o.p!=null?7:0):q.h+11+(o.p!=null?7:0),y=Math.min(ty,Math.max(top+h+7,Math.min(this.sy-78,ty)));/* the long tail */if(ty-y>10&&!o.flat){const n=ty-y;for(let i=0;i<n;i+=2){const w=Math.max(2,12-10*i/n);R(c,tx-w/2-1.4,y-8+i,w+2.8,2.2,INK);}for(let i=0;i<n-4;i+=2){const w=Math.max(1,12-10*i/n);R(c,tx-w/2,y-8+i,w,2.2,o.fill||'#ffffff');}}
   H.bubble(c,rt,Object.assign({text:s,tx,y,x0,x1,top,on},o));};
  if(l.k==='hal'){say(l.s,146,this.head-this.lift()+2,{fill:'#fff8d6'});return;}
  if(l.k==='dan'){const home=this.st==='over'||this.homeSeen(),x=home?HIMX-this.camD:606+rt.vw.r;if(this.peek>0.6||home)say(l.s,x,home?this.fy-118:this.up>0.5?this.ty-46:this.head+2,{fill:'#dff0ff'});return;}
  if(!this.now)return;const wr=l.k==='bye'||l.k==='fix'||rt.written(tu)||this.missN>0,p=this.live()&&tu&&!tu.done?S.left(rt):null;say(l.s,this.now.x,this.head-this.lift()+2,{hide:!wr,p});};
 g.countPic=(c,x,y)=>{R(c,x+6,y+3,7,3,INK);R(c,x+7,y+4,5,2,'#b57a4a');step(c,x,y+5,19,13,INK);step(c,x+1,y+6,17,11,'#ad2d33');R(c,x+2,y+6,15,1,'#e4685c');R(c,x+4,y+6,2,11,PAL.brassL);R(c,x+13,y+6,2,11,PAL.brassL);};

 /* every line they can say, for the voice builder (tools/minigame-lines.js) */
 g.allLines=function(){
  const o=[],n=(v,s)=>o.push([v,s]);TALK.forEach(d=>{const v=GUEST[d.g].v;n(v,d.s);ORDER.forEach(a=>{if(d.need[a]!==undefined)n(v,fixOf(a,d.need[a]));});});
  Object.values(GUEST).forEach(G=>{[G.no,G.told,G.same].concat(G.ok).forEach(s=>n(G.v,s));G.ask.forEach(a=>{n(G.v,a[2]);n(G.v,fixOf(a[0],a[1]));});});
  [SAY.hello,SAY.how,SAY.late,SAY.end,SAY.no].concat(SAY.two,GOOD,LAST).forEach(s=>n(HAL,s));DAN.good.concat([DAN.oops,DAN.look],DAN.end,Object.values(DAN.z)).forEach(s=>n(HIM,s));
  Object.values(ASK).concat([MINE.first,MINE.again,MINE.this,MINE.him],MINE.more).forEach(s=>n(HER,s));const seen={};return o.filter(x=>{const k=x.join('|');return seen[k]?false:(seen[k]=true);});};
 return g;
});
})();
