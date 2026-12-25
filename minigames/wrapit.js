/* EnglishTown mini-game: Wrap It Right (December, Farmer Jo's stall at the Christmas market; the job "dec-wrapit").
   Everybody wants a gift, and nobody can wrap one. She stands behind the stall with the things, three papers and four ribbons, and the
   street comes by. People don't say "the gloves": they talk about somebody whose hands are always cold, say no to one paper and
   yes to another, and change their minds while she is folding.
   She really wraps it: drag the thing onto the table, a paper under it, fold both sides over with a finger, pull the ribbon across,
   and hand the parcel up to the customer. A gust of wind opens a side that nobody holds down. Some customers ask her to write the card
   (freetalk.js, her own words): it has to say what they asked for.
   Then the one it is for comes and opens it, right there. A right parcel and a wrong one are both a small scene, and that is the mark.
   Mixed-up parcels: three or four are ready and the names blew away. "Mine is smaller than the other two, but it's the heaviest."
   She lifts them (a heavy one comes up slowly and drops with a bang) and shakes them (one sings, one rattles).
   The last customer is Daniel, with a gift for "a woman you don't know". Whatever he says, she wraps it. It is for her.
   Rules: a wrong thing, paper, ribbon or parcel costs a heart, once for each customer; a card without what they asked for costs the coin
   first and then a heart; a hint and slow hands cost only the coin. The customer's cold face is the clock.
   Levels: 1 the words are written, plain wishes; 2 written in the first half, people correct themselves, wind; 3 voice only, half of
   it not said straight out, somebody changes the paper when it is folded.
   Needs minigames.js, parts.js, stage.js and freetalk.js. Plain script, offline. */
(function(global){
'use strict';
if(!global.MiniGames||!MiniGames.stage)return;
const MG=MiniGames,L=MG.lib,P=MG.parts,S=MG.stage,{pick,Sound,pic,shuffle}=L,{R,step,text,textW,panel,INK,GOLD,TEAL,RED}=P;
const W='assets/world/',BG=W+'bg-dec-market.png',GP=id=>W+'prop-dec-gift-'+id+'.png',CUT=62;
const THINGS=['ball','book','cake','camera','chess','gloves','jumper','lamp','music','plant','scarf','tea'],RIB=['red','gold','green','blue'],RCOL={red:['#d8343a','#8e1c22','#ff8f80'],gold:['#f2b632','#b9781a','#ffe9a0'],green:['#3f8a52','#24503a','#8fd08a'],blue:['#3f7fc0','#274f80','#9cc8ee']};
const SPR={eric:'eric-winter',sophie:'sophie-winter',lily:'lily-winter',lau:'lau-winter',amy:'amy-winter',wong:'wong-winter',mei:'mei',mrslee:'mrslee-winter',unclebo:'unclebo-winter',kwok:'kwok-winter',ben:'ben-winter',fong:'fong-winter',chen:'chen-winter',jo:'jo-winter',may:'may-winter',coco:'coco-winter',bf:'him-winter',nar:'cx-her'};
const LOW={mrslee:16,fong:16,lau:8,jo:-4,unclebo:-2};

/* ---------- the customers ----------
   by: who asks; to: who gets it; a: about the thing, b: the same said plainly (after a mistake, and for Hint); thing; near: two things that nearly fit,
   and what the one who gets it says then; p: about the paper {s, t: 1 red with gold dots, 2 striped, 3 blue with snow, or first / mid / last / next (the second)};
   r: about the ribbon {s, t}; q: they change the paper when one side is folded; ok: what the one who gets it says; card: {a, need: [[pattern, what they say when it isn't there]], no, s, ok} */
const ORDERS=[
 {id:'eric',by:'eric',to:'sophie',lv:1,a:"It's for Sophie. Her hands are always cold, and she types all day.",b:'The gloves, please! For her cold hands.',thing:'gloves',near:{scarf:'A scarf! Now my neck is warm, and my hands are blue.',jumper:"A jumper! It's lovely. My hands can live inside it."},
  p:{s:'The red paper, please. She likes red. Is red okay?',t:1},r:{s:'And a gold ribbon. Is that too much? No! Gold!',t:'gold'},ok:'Gloves! Eric! My fingers are so happy!',
  card:{a:"Can you write the card? Say thank you. She fixed my computer four times!",need:[['thank','You forgot to say thank you!']],s:['Dear Sophie, thank you for your help. Merry Christmas!','Thank you for my computer. You are great!'],ok:"That's just what I wanted to say!"}},
 {id:'lily',by:'lily',to:'lau',lv:1,a:"It's for Grandpa Lau. He can't eat sugar, but he loves a hot drink with his book.",b:'The tea, please. He drinks it with his book.',thing:'tea',near:{cake:'A cake! The doctor said no cake. But the doctor is not here.',plant:'A plant! Can I drink it?'},
  p:{s:'The paper with the snow on it, please.',t:3},r:{s:'And a green ribbon, like the leaves.',t:'green'},ok:'Tea! Now I only need ten more books.'},
 {id:'amy',by:'amy',to:'wong',lv:1,a:"It's for Uncle Wong. He gets up at four, and his kitchen is so dark.",b:'The lamp, please! His kitchen is dark.',thing:'lamp',near:{camera:'A camera! I took a photo of my kitchen. The photo is black.',music:"It plays music! Very nice. But I still can't find my shoes."},
  p:{s:'The paper with the lines, please. It looks like a road!',t:2},r:{s:'And a red ribbon, like his bus.',t:'red'},ok:'A lamp! Now I can see my breakfast!'},
 {id:'mei',by:'mei',to:'mrslee',lv:1,a:'Mrs Lee has an empty window. She is sad about it. She likes things that grow.',b:'The plant, please. It is for her window.',thing:'plant',near:{tea:"It's green, but it doesn't grow. I gave it water all week!",lamp:'A lamp in the window! Now everybody can see that it is empty.'},
  p:{s:'The red paper, please. Red is lucky.',t:1},r:{s:'And gold, because it is Christmas. I know this word!',t:'gold'},ok:"A plant for my window! I'll call it Mei."},
 {id:'bo',by:'unclebo',nc:1,to:'kwok',lv:2,a:"It's for Mr Kwok. Not the book, he never reads. Something for two people and a long evening.",b:'The chess set! For two people and a long evening.',thing:'chess',near:{book:'A book. And it has no pictures. Thank you, Bo.',ball:'A ball! In a shop full of glass. Interesting.'},
  p:{s:'That red paper. No, sorry, his whole shop is red. The blue one.',t:3},r:{s:"Any colour, but not blue on blue. Green? No. Gold, that's it!",t:'gold'},ok:"Chess! Sit down, Bo. You're going to lose.",
  card:{a:"Write him a card, please. Say I'm sorry about his window. It was a very small football!",need:[['sorry|apolog','You forgot the sorry! He is still angry!']],s:["Dear Mr Kwok, I'm sorry about your window. Bo","I'm so sorry! It was a small football."],ok:"Very good. Now he can't be angry."}},
 {id:'lee',by:'mrslee',to:'lily',lv:2,a:"It's for Lily. Her flowers are so beautiful, and in a week they're gone. She should keep them, somehow.",b:'The camera, dear. For photos of her flowers.',thing:'camera',near:{plant:'Another plant! Now I have four hundred and one.',book:'A book about flowers! I wrote half of it.'},
  p:{s:'The paper in the middle. Is that the middle? Yes, that one.',t:'mid'},r:{s:'A red ribbon. Oh, no, I had red last year. The green one, dear.',t:'green'},ok:'A camera! Now my flowers will live forever!'},
 {id:'ben',by:'ben',nc:1,to:'mei',lv:2,a:"It's for Mei. I wanted to buy her a scarf, but she told me what she really needs: more words.",b:'The book, please! She wants to read.',thing:'book',near:{scarf:'A scarf. It has no words. But thank you!',music:'It sings, but it does not speak. Like me in November.'},
  p:{s:"Not the striped paper. And not the red one. What's left?",t:3},r:{s:"The blue ribbon, so it's all blue. Is that boring? No. Blue.",t:'blue'},ok:'A book! I can read the first page. I can READ it!',
  card:{a:'Write her a card, please. Say something nice about her English. She works so hard!',need:[['english|speak|word|words|read|learn|talk','But it says nothing about her English!']],s:['Dear Mei, your English is getting better every day!','Your English is so good. Keep going!'],ok:"She'll read that ten times. Thank you!"}},
 {id:'kwok',by:'kwok',to:'ben',lv:2,a:"It's for Ben. He plays the same old song in his café every morning. Every morning! Help me.",b:'The music box. I want a new song with my coffee!',thing:'music',near:{tea:"Tea. For a man with a café. You're very funny, Mr Kwok.",cake:'Cake! I made this cake, Mr Kwok. You bought it from me.'},
  p:{s:'The first paper. No, wait. The one next to it.',t:'next'},r:{s:'Gold is for kings, green is for trees. He is a simple man. Red.',t:'red'},ok:'A music box! Mr Kwok, this song is even OLDER!'},
 {id:'sophie',by:'sophie',to:'eric',lv:3,a:"It's for Eric. Don't tell him, but he wears the same one every day, and it has a hole as big as my head.",b:'The jumper! His old one has a hole in it.',thing:'jumper',near:{scarf:"A scarf! It's perfect. It covers the hole in my jumper.",gloves:'Gloves! With ten fingers! And no holes!'},
  p:{s:'Not that paper, the one next to it. Actually, no, the first one.',t:'first',at:1},r:{s:"Gold is too much. Red is too angry. He's always in blue. So, the last one.",t:'green'},ok:"A jumper! What's wrong with this one? Oh. There's a hole.",
  card:{a:"Can you write a card? Say he's a good friend. But don't write my name, it's a secret!",need:[['friend','You must say that he is a good FRIEND!']],no:['sophie','You wrote my name! It was a secret!'],s:['Dear Eric, you are a very good friend.','To a good friend. Merry Christmas!'],ok:"Perfect! He'll never know it was me. He'll know. Oh no."}},
 {id:'fong',by:'fong',to:'unclebo',lv:3,a:"Bo tells everybody he eats less now. I've known him for forty years. Give him what he really wants.",b:'The cake, dear. He wants cake. He always wants cake.',thing:'cake',near:{tea:"Tea. For my health. Thank you, Fong. I'm so... happy.",ball:"A ball! It looks like a big sweet. Can I eat it?"},
  p:{s:"I don't have my glasses. The one with the lines, is that green? That one, dear.",t:2},r:{s:"We haven't seen the sun for a week. Give me a ribbon that looks like it.",t:'gold'},q:null,ok:"A cake! Fong, I'm eating less! Do you have a fork?",
  card:{a:'Write that he must come to dinner. Saturday, at six. And he can bring the cake!',need:[['dinner|eat|come|food|supper','But why do we meet? Write something about dinner!'],['sat|saturday','Which day, dear? You forgot the day!'],['6|six','What time, dear? He will come at four!']],s:['Dear Bo, please come to dinner on Saturday at six. Bring the cake!','Dinner at my house, Saturday, 6 o\'clock!'],ok:"Good. Now he can't forget. He will forget."}},
 {id:'wong',by:'wong',nc:1,to:'amy',lv:3,a:"It's for Nurse Amy. The wind goes right down her coat. No, not gloves, she washes her hands all day.",b:'The scarf, please! For her neck, in the wind.',thing:'scarf',near:{gloves:"Gloves! I take them off a hundred times a day. But they're nice.",jumper:"A jumper! It's under my coat. I'm warm, but my neck isn't."},
  p:{s:'Blue is nice, but it looks so cold. And no lines, I see lines all day.',t:1},r:{s:'Not red on red. Not blue. Something like the grass, when we still had grass.',t:'green'},ok:"A scarf! It's so long, I can wear it twice!"},
 {id:'lau',by:'lau',to:'chen',lv:3,a:"It's for Miss Chen's children. They break everything, so no glass. And they never, never sit down.",b:'The ball, please. For children who run all day.',thing:'ball',near:{chess:'Chess! Eric, stop them! They ate the king!',camera:"A camera! It's broken. It was a nice camera for one minute."},
  p:{s:'The last paper on the table, please. From my side or your side? YOUR side.',t:'last'},r:{s:'I asked the children. Ten said red, ten said blue, and I said gold. So, gold.',t:'gold'},q:{s:"Oh! Stop! Sorry, dear! I can't read lines and I can't see dots. Snow, please!",t:3},ok:'A ball! Not in the classroom! Eric! Put it down!',
  card:{a:'Write that they can come and read with me. I have two chairs and a hundred books.',need:[['read|book|books|story|stories','But the books! You forgot the books!']],s:['Dear children, come and read with me! I have a hundred books.','Please visit me. We can read together.'],ok:'Lovely. I hope they bring their own chairs.'}}
];
/* somebody changes the paper when it is half folded (level 3, and now and then at level 2) */
const CHANGE={1:'Wait! Sorry! I want the red paper. The red one is happier.',2:'Oh! Sorry! Can I have the striped paper? This one looks like my curtains.',3:"Stop! I'm so sorry! The blue one, please. With the snow."};
/* the last customer. any paper and any ribbon is right */
const HIM={id:'him',by:'bf',to:'nar',lv:1,a:"It's for a woman. You don't know her. Her hands are always cold. She lost hers on a train!",b:'The gloves! For her cold hands. HER hands. Not yours.',thing:'gloves',near:{scarf:"She's got a scarf. A red one. I mean, I think she has one!",jumper:"It's nice, but she steals all my jumpers. I mean... she looks like it!"},
  p:{s:'What paper would YOU like? I mean, what would she like?',t:'any'},r:{s:"And the ribbon? You choose. She's got good taste.",t:'any'},ok:'They fit! How did you know?',
  card:{a:'Can you write the card, too? Something nice. From me, to... her.',need:[],s:['For you. Please stay warm this winter!','Merry Christmas! I hope they fit you.'],ok:"That's beautiful. She'll love it. She writes very well. I mean, she READS very well!"},end:[['bf',"Here. It's for you. Look surprised, please!"],['nar','They fit! How did you know?'],['bf','I listen. You told me in October, in November, and this morning.']]};
/* the days when nobody at home feels like it (20 to 23): the last gift is from Farmer Jo */
const JO={id:'jo',by:'jo',to:'nar',lv:1,a:'One more! It is for a girl who worked all day. Her fingers are like ice.',b:'The gloves! Her fingers are like ice.',thing:'gloves',near:{scarf:"No, no. She's got a good red scarf already.",jumper:"No, no. It's her fingers that are cold!"},p:{s:'Any paper you like. You have good eyes.',t:'any'},r:{s:'And any ribbon you like.',t:'any'},ok:'Oh! Thank you, Jo!',end:[['jo',"It's yours, of course! Put them on!"],['nar','Oh! Thank you, Jo!'],['jo','You wrapped half the street today. Go home and get warm.']]};
/* ---------- the parcels whose names blew away ----------
   l: the parcels {s size 1 to 3, w weight 1 to 3, n noise: 'sing' or 'rattle', p paper, r ribbon}; the first one is right */
const CLAIMS=[
 {id:'m1',by:'may',lv:1,a:"Mine is smaller than the other two, but it's the heaviest!",l:[{s:1,w:3,p:1,r:'gold'},{s:3,w:1,p:2,r:'red'},{s:2,w:2,p:3,r:'gold'}],ok:"That's it! It's a stone from the beach. For my brother. He collects stones."},
 {id:'m2',by:'may',lv:1,a:"Which one is mine? It's small, and it's very, very light.",l:[{s:1,w:1,p:3,r:'red'},{s:1,w:3,p:1,r:'green'},{s:3,w:1,p:2,r:'gold'}],ok:"Yes! It's a feather for my mum's hat. Only one feather!"},
 {id:'m3',by:'unclebo',lv:1,a:"Mine isn't small, and it isn't heavy. It's a big, light thing. Don't ask!",l:[{s:3,w:1,p:1,r:'green'},{s:3,w:3,p:2,r:'red'},{s:1,w:1,p:3,r:'gold'}],ok:"That's the one! It's a hat. A very big hat. For a very big head."},
 {id:'m4',by:'kwok',lv:2,a:"If you shake it, it sings. Which one is it? Quietly! My mother can't know!",l:[{s:2,w:2,n:'sing',p:2,r:'gold'},{s:2,w:2,n:'rattle',p:1,r:'gold'},{s:2,w:2,p:3,r:'gold'}],ok:'Shh! Now the whole market knows my song. Thank you!'},
 {id:'m5',by:'amy',lv:2,a:"Mine's the light one. No, sorry, that's my sister's! Mine is the OTHER small one.",l:[{s:1,w:3,p:1,r:'red'},{s:1,w:1,p:3,r:'red'},{s:3,w:2,p:2,r:'green'}],ok:"This is it! Soap. Forty bars. It's a joke for the doctor."},
 {id:'m6',by:'coco',lv:2,a:"It's bigger than the blue one, but it's much lighter. It's only air and love!",l:[{s:3,w:1,p:1,r:'gold'},{s:2,w:3,p:3,r:'red'},{s:3,w:3,p:2,r:'gold'},],ok:"Yes! Careful! It's a hat with a bird on it. The bird is sleeping."},
 {id:'m7',by:'mrslee',lv:3,a:"It's heavier than the red one, but not as heavy as the blue one. And it makes no noise!",l:[{s:2,w:2,p:2,r:'gold'},{s:2,w:1,p:1,r:'gold'},{s:2,w:3,p:3,r:'gold'},{s:2,w:2,n:'rattle',p:2,r:'red'}],ok:"That's my bread! Yes, I put bread in a present. It's very good bread."},
 {id:'m8',by:'lily',lv:3,a:"Two of these are mine, with the red ribbons. The heavy one is Mum's. I need the other one!",l:[{s:2,w:1,p:3,r:'red'},{s:2,w:3,p:2,r:'red'},{s:2,w:1,p:1,r:'gold'},{s:2,w:3,p:3,r:'green'}],ok:"Yes! That's for my teacher. Mum gets the flower pot!"},
 {id:'m9',by:'wong',lv:3,a:"It isn't the biggest one, but it's not small. And something inside goes click, click, click.",l:[{s:2,w:2,n:'rattle',p:1,r:'blue'},{s:3,w:2,n:'rattle',p:2,r:'blue'},{s:2,w:2,p:3,r:'gold'},{s:1,w:1,n:'rattle',p:2,r:'red'}],ok:"Click, click! That's it! A little bus. I made the wheels myself!"}
];
const CNO=["That's not mine! Whose is this?",'No, no. Mine is different.'],MINE=[['jo',"Hey! That one's mine! Give it back!"],['fong','My dear, that is MY present!'],['coco','Excuse me! That one is mine!']],CB='Look, this is mine! This one!';
const PNO={1:'Thank you! But I wanted the red paper!',2:'Thank you! But I wanted the striped paper!',3:'Thank you! But I wanted the blue paper with the snow!'},RNO={red:'It looks nice! But I said a red ribbon.',gold:'It looks nice! But I said a gold ribbon.',green:'It looks nice! But I said a green ribbon.',blue:'It looks nice! But I said a blue ribbon.'};
const ODD="Oh! It's a... thing. Thank you. What do I do with it?",ODDH="No, that's not it. She'd laugh for a week. I mean, SHE would. Not you.",COLD="I'm so cold! I'll come back in the summer!",COLDH="My nose is ice. Give me anything! No! Not anything!",SHORT='Is that all? Write a little more, please!',THANKS=['Thank you! You have magic hands!','Look at that! You did it so fast!','Beautiful! I almost want to keep it.'],INTRO="Everybody wants a gift, and I can't wrap! Listen well. They never say it straight.";
const BYE=["Not one empty box left! You're better than ten farmers.",'Some of them got a surprise today. People like surprises!'];
const PW={1:'red',2:'green',3:'blue'};
let USED=[];

/* ---------- drawing ---------- */
function wrap(c,s,w,fs){const out=[];let l='';for(const x of String(s).split(/\s+/)){const t=l?l+' '+x:x;if(l&&textW(c,t,fs)>w){out.push(l);l=x;}else l=t;}if(l)out.push(l);return out;}
function bubble(c,s,tx,ty,o){const fs=o.fs,lh=fs+4,ls=wrap(c,s,o.w,fs),w=Math.max(...ls.map(l=>textW(c,l,fs)))+24+(o.ear?18:0),h=ls.length*lh+12,x=Math.round(Math.max(o.x0,Math.min(o.x1-w,o.side?tx+16:tx-w/2))),y=Math.round(o.side?Math.max(o.y0,Math.min(ty-h*0.45,o.y1-h)):Math.max(o.y0,ty-h-9)),f=o.fill||'#ffffff';
 panel(c,x,y,w,h,f,{foot:o.foot});if(o.side){const q=Math.max(y+12,Math.min(y+h-14,ty));for(let i=0;i<9;i++){R(c,x+1.6-i,q-8+i,1.4,16-2*i,INK);if(i<8)R(c,x+2.6-i,q-6.4+i,1.4,Math.max(0,12.8-2*i),f);}}
 else{const q=Math.max(x+14,Math.min(x+w-14,tx));for(let i=0;i<9;i++){R(c,q-8+i,y+h-1.6+i,16-2*i,1.4,INK);if(i<8)R(c,q-6.4+i,y+h-2.4+i,Math.max(0,12.8-2*i),1.4,f);}}
 ls.forEach((l,i)=>text(c,l,x+12,y+5+lh/2+i*lh,fs,o.ink));if(o.ear)P.speaker(c,x+w-20,y+h/2-7,o.on,o.t);return {x,y,w,h};}
/* a piece of wrapping paper w by h, pattern side up; kept */
const TILE={};
function paper(n,w,h){w=Math.max(2,Math.round(w));h=Math.max(2,Math.round(h));const k=n+'|'+w+'|'+h;if(TILE[k])return TILE[k];const im=pic(W+'prop-dec-paper-'+n+'.png');if(!im)return null;const cv=document.createElement('canvas');cv.width=w;cv.height=h;const q=cv.getContext('2d');q.imageSmoothingEnabled=false;for(let y=0;y<h;y+=32)for(let x=0;x<w;x+=32)q.drawImage(im,x,y);if(Object.keys(TILE).length>140)for(const z in TILE)delete TILE[z];return TILE[k]=cv;}
const BOW=['.##...##.','#..#.#..#','#...#...#','#..###..#','.#######.','...###...','..##.##..','.##...##.','##.....##'];
function bow(c,x,y,z,col){const [a,b,h]=RCOL[col];for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]])draw(INK,dx*z*0.55,dy*z*0.55);draw(b,0,0);function draw(f,dx,dy){c.fillStyle=f;BOW.forEach((r,j)=>{for(let i=0;i<9;i++)if(r[i]==='#')c.fillRect(x+(i-4.5)*z+dx,y+(j-4.5)*z+dy,z+0.3,z+0.3);});}
 const g=(i,j,w,f)=>R(c,x+(i-4.5)*z,y+(j-4.5)*z,w*z,z,f);g(1,0,2,a);g(6,0,2,a);g(0,1,1,h);g(8,1,1,a);g(1,1,2,b);g(6,1,2,b);g(1,4,2,a);g(6,4,2,a);g(3,3,3,a);g(3,4,3,a);g(4,3,1,h);g(2,7,1,a);g(6,7,1,a);}
/* a parcel, its middle at x and its foot at y. o {p paper, r ribbon, band 0 to 1 (how far across), bow 0 to 1, tilt} */
function parcel(c,x,y,w,h,o){c.save();c.translate(x,y);if(o.tilt)c.rotate(o.tilt);if(!o.air){c.globalAlpha=0.3;step(c,-w/2-2,-3,w+8,8,'#1a0c05');c.globalAlpha=1;}step(c,-w/2-1.5,-h-1.5,w+3,h+3,INK);const im=paper(o.p,w,h);if(im)c.drawImage(im,-w/2,-h);
 c.globalAlpha=0.2;R(c,-w/2,-h,w,h*0.13,'#ffffff');R(c,-w/2,-h*0.16,w,h*0.16,'#1a0c05');R(c,w/2-w*0.08,-h,w*0.08,h,'#1a0c05');c.globalAlpha=0.35;R(c,-0.7,-h,1.4,h,'#1a0c05');c.globalAlpha=1;
 if(o.r){const [a,b,hi]=RCOL[o.r],k=o.band==null?1:o.band,t=Math.max(5,h*0.13);R(c,-w/2,-h/2-t/2-1,w*k,t+2,INK);R(c,-w/2,-h/2-t/2,w*k,t,a);R(c,-w/2,-h/2-t/2,w*k,1.6,hi);const v=o.bow==null?1:o.bow;if(v>0){R(c,-t/2-1,-h,t+2,h*Math.min(1,v*1.6),INK);R(c,-t/2,-h,t,h*Math.min(1,v*1.6),a);R(c,-t/2,-h,1.6,h*Math.min(1,v*1.6),hi);if(v>0.5)bow(c,0,-h/2-1,Math.max(2,h/22)*(0.7+0.3*Math.min(1,(v-0.5)*2.4))*(v<0.8?1.25:1),o.r);}}c.restore();}
/* a roll of paper standing on the table */
function roll(c,x,y,w,h,n){c.globalAlpha=0.3;step(c,x-w/2+2,y-3,w+3,7,'#1a0c05');c.globalAlpha=1;step(c,x-w/2-1.5,y-h-1.5,w+3,h+3,INK);const im=paper(n,w,h);if(im)c.drawImage(im,x-w/2,y-h);c.globalAlpha=0.3;R(c,x-w/2,y-h,w*0.16,h,'#ffffff');c.globalAlpha=0.28;R(c,x+w/2-w*0.2,y-h,w*0.2,h,'#1a0c05');c.globalAlpha=1;c.fillStyle=INK;c.beginPath();c.ellipse(x,y-h,w/2+1.5,6.5,0,0,7);c.fill();c.fillStyle='#f4ead2';c.beginPath();c.ellipse(x,y-h,w/2-0.5,5,0,0,7);c.fill();c.strokeStyle='#b89a6a';c.lineWidth=1;c.beginPath();c.ellipse(x,y-h,w/3.2,3.1,0,0,7);c.stroke();c.fillStyle='#7a5a34';c.beginPath();c.ellipse(x,y-h,w/8,1.6,0,0,7);c.fill();}

MG.titles.wrapit='Wrap It Right';
MG.register('wrapit',function(){
 const g={view:{minH:288},rulebook:true,controls:'tap',clock:[0,96,84,74],cfg:{warm:1,rush:2},minWords:4,maxWords:8,title:'WRAP IT RIGHT',capX:374,outro:true,typing:true,voice:'jo',card:{host:'Farmer Jo',face:'assets/characters/face-jo.png',goal:'Listen to what they want, and wrap it for them.'}};
 g.countPic=(c,x,y)=>{R(c,x+2,y+5,14,13,INK);R(c,x+3,y+6,12,11,'#d8343a');R(c,x+8,y+6,2,11,GOLD);R(c,x+3,y+10,12,2,GOLD);R(c,x+5,y+2,3,4,GOLD);R(c,x+10,y+2,3,4,GOLD);};
 g.makeWords=function(list,ctx,o){const lv=this.level=Math.max(1,Math.min(3,(o&&o.level)|0||1));this.cfg={warm:1,rush:lv+1};return S.take(['wrap','surprise','christmas','heavy','light'].filter(S.word).concat(list||[]),ctx,{n:6,month:12}).map(w=>Object.assign(w,{isNew:false}));};
 g.init=function(rt){this.rt=rt;this.ph='';this.st=null;this.P={};this.queue=[];this.bub=null;this.said=0;this.sid=(this.sid|0)+1;this.w=null;this.hold=null;this.fly=null;this.good=0;this.did=0;this.wind=0;this.windX=0;this.gT=9;this.gust=0;this.used={};this.lay=[1,2,3];this.tray=[];this.open=null;this.txt='';this.papers=[];this.finger=new S.Finger(this);this.walk=[];this.walkT=1;this.glow=null;this.hopT=0;this.ended=false;this.shown={};
  let day=0;try{const l=(global.DATA||{}).LEVEL||{};day=l.freeTalk&&global.ET&&ET.S&&ET.S()?+ET.S().day||0:0;}catch(e){}this.last=day>=20&&day<=23?JO:HIM;
  this.plan=[null,['o','m','o'],['o','m','o','m'],['o','m','o','m','o']][this.level].slice();
  S.preload([BG].concat(THINGS.map(GP),[1,2,3].map(n=>W+'prop-dec-paper-'+n+'.png'),RIB.map(r=>W+'prop-dec-ribbon-'+r+'.png'),S.hostPics('him-winter'),S.hostPics('jo-winter'),S.hostPics('cx-her')));this.onView(rt.vw);};
 g.onView=function(v){const H=v.H,fl=this.fl=Math.round(H-v.bot),ex=Math.max(0,H-296);this.sh=S.shift(this.rt,CUT);this.top=44+v.top;this.cy=Math.round(150+v.top*0.6+ex*0.44);this.k=Math.max(1,Math.min(1.45,(fl-this.cy)/146));this.fs=fl>400?18:16;this.foot=this.cy+36;
  const h=fl-this.cy;this.mat={x:206,y:this.cy+11,w:226,h:h-19};this.mx=319;this.my=Math.round(this.mat.y+this.mat.h/2);this.ry=this.cy+Math.round(h*0.46);this.by=fl-Math.round(12+h*0.02);};
 g.py=function(y){return y-this.sh;};
 /* the boxes of the things she can take */
 g.tBox=function(i){const h=(this.fl-this.cy-16)/2;return {x:9+(i%3)*63,y:this.cy+9+Math.floor(i/3)*h,w:61,h:h-3};};
 g.pBox=function(i){return {x:442+i*65,y:this.cy+8,w:62,h:this.ry-this.cy-4};};
 g.rBox=function(i){return {x:440+i*49.5,y:this.ry+5,w:47,h:this.fl-this.ry-9};};
 g.cBox=function(i){const n=this.w.l.length,q=this.w.l[i],s=this.cSize(q.s),x=320+(i-(n-1)/2)*(n>3?140:176);return {x,y:Math.round(this.my+48*this.k),w:s[0],h:s[1]};};
 g.cSize=function(s){const k=Math.min(1.35,this.k);return [[58,46],[84,68],[112,92]][s-1].map(n=>Math.round(n*k));};
 g.pSize=function(s){const k=this.k;return [[46,36],[58,50],[74,66]][s-1].map(n=>Math.round(n*k));};
 g.begin=function(){const rt=this.rt;this.fillQueue();this.P.jo={id:'jo',x:700+rt.vw.r,tx:560,v:240,d:0};this.run([()=>()=>this.there('jo'),this.say('jo',INTRO),()=>{this.leave('jo');return 0.2;}],()=>this.next());};

 /* ---------- one thing after the other ---------- */
 g.run=function(st,then){this.st=st;this.sthen=then;this.cond=null;this.ph='act';};
 g.speak=function(v,s){const rt=this.rt;this.bub={who:v,s,shown:true};this.said=0;this.skip=false;S.speak(rt,[[v,s]]);const need=(0.8+s.length*0.045)/Math.max(0.9,Math.min(1.35,rt.speed()));return ()=>{if(this.said>=need&&!(rt.talkT>0)||this.skip){this.skip=false;this.bub=null;rt.talkT=0;return true;}return false;};};
 g.say=function(v,s){return ()=>this.speak(v,s);};
 g.there=function(id){const p=this.P[id];return !p||Math.abs(p.x-p.tx)<1;};
 g.leave=function(id,to){const p=this.P[id],i=this.queue.findIndex(e=>e.out&&e.q.by===id);if(p){p.tx=i>=0?this.qx(i):to||(-90-this.rt.vw.l);p.gone=true;p.v=230;}};
 /* somebody who stands in the queue steps out of it for a gift, and goes back to his place */
 g.enter=function(id,x,from){return ()=>{const e=this.queue.find(e=>e.q.by===id);if(e)e.out=true;this.P[id]={id,x:e&&e.x!=null?e.x:from||700+this.rt.vw.r,tx:x,v:300,d:0};return ()=>this.there(id);};};

 /* ---------- who is next ---------- */
 g.pickOrder=function(){let l=ORDERS.filter(q=>q.lv<=this.level&&!this.used[q.id]);if(this.level>1)l=l.filter(q=>q.lv>=this.level-1).concat([]);const top=l.filter(q=>q.lv===this.level),f=(top.length&&(this.level>1||true)&&Math.random()<0.75?top:l),n=f.filter(q=>USED.indexOf(q.id)<0),q=pick(n.length?n:f.length?f:ORDERS.filter(q=>q.lv<=this.level));this.used[q.id]=1;USED=USED.concat(q.id).slice(-9);return q;};
 g.pickClaim=function(){const l=CLAIMS.filter(q=>q.lv<=this.level&&!this.used[q.id]),t=l.filter(q=>q.lv===this.level),q=pick(t.length?t:l.length?l:CLAIMS.filter(q=>q.lv<=this.level));this.used[q.id]=1;return q;};
 g.fillQueue=function(){this.cards=this.cards||0;while(this.queue.length<3){const k=this.plan.shift()||(this.rt.dir&&this.rt.dir.q.length>this.queue.length?pick(['o','m']):null);if(!k)break;const q=k==='m'?this.pickClaim():this.pickOrder();const here=id=>this.queue.some(x=>x.q.by===id)||!!this.cur&&this.cur.by===id;if(here(q.by)){this.plan.push(k);if(this.plan.length>8)break;const alt=k==='m'?this.pickClaim():this.pickOrder();if(here(alt.by))break;this.queue.push({k,q:alt});this.plan.pop();continue;}this.queue.push({k,q});}};
 g.next=function(){const rt=this.rt;if(rt.dead||rt.failed||rt.ending)return;const t=rt.nextTurn();if(!t){this.finish();return;}this.open=null;this.fly=null;this.w=null;this.glow=null;this.tries=0;
  let e;if(t.demo)e={k:'o',q:Object.assign({},ORDERS[0],{card:null,demo:true})};else if(t.phase==='finale'){e={k:'him',q:this.last};}else{if(!this.queue.length)this.fillQueue();e=this.queue.shift()||{k:'o',q:this.pickOrder()};}
  this.cur=e.q;this.kind=e.k;const q=e.q,at=e.x!=null?e.x:this.qx(0),st=[];
  st.push(()=>{const f=this.P[q.by];this.P[q.by]={id:q.by,x:t.demo||e.k==='him'?-70-rt.vw.l:f?f.x:at,tx:86,v:320,d:0};if(!t.demo&&t.phase!=='finale')this.fillQueue();return ()=>this.there(q.by);});
  if(e.k==='m')st.push(()=>{this.newClaim(q);this.gust=1.6;Sound.tone(220,1.1,'sine',0.04,480);return 0.7;});else st.push(()=>{this.newWork(q);return 0.15;});
  this.run(st,()=>{this.ph='work';this.ask(q.a);});};
 g.qx=function(i){return 478+i*62;};
 g.newWork=function(q){const more=shuffle(THINGS.filter(x=>x!==q.thing&&!q.near[x])).slice(0,3);this.tray=shuffle([q.thing].concat(Object.keys(q.near),more));this.lay=shuffle([1,2,3]);if(q.q&&this.level>2)while(this.lay[2]===q.q.t)this.lay=shuffle([1,2,3]);this.w={stage:0,f:[0,0],pull:0,bow:0,k:0};const s=q.p.t,L3=this.lay;this.want={thing:q.thing,p:s==='first'?L3[0]:s==='mid'||s==='next'?L3[1]:s==='last'?L3[2]:s,r:q.r.t};
  this.change=null;if(q.q&&this.level>2)this.change=q.q;else if(!q.demo&&!q.nc&&this.kind==='o'&&typeof this.want.p==='number'&&this.level>1&&!this.changed&&Math.random()<(this.level>2?0.6:0.45)){const n=pick([1,2,3].filter(x=>x!==this.want.p));this.change={s:CHANGE[n],t:n};}if(this.change)this.changed=true;this.appear=0;};
 g.newClaim=function(q){const l=q.l.map((x,i)=>Object.assign({},x,{ok:i===0,hop:0,ring:0}));this.w={claim:true,l:shuffle(l)};this.tray=[];this.appear=0;};
 /* what the customer says now; the bubble stays while her hands work */
 g.ask=function(s,shown){const rt=this.rt,t=rt.turn;this.line=s;this.said=0;this.bub={who:this.cur.by,s,ask:true,shown:shown||rt.written()||this.plain===s};S.speak(rt,[[this.cur.by,s]],t&&t.slow&&this.level<3||rt.dir.slow);};
 g.onHear=function(){if(this.line&&(this.ph==='work'||this.ph==='card')){this.bub=this.bub||{who:this.cur.by,s:this.line,ask:true,shown:this.rt.written()};S.speak(this.rt,[[this.cur.by,this.line]],this.rt.dir.slow);}};
 g.onHint=function(){const rt=this.rt,t=rt.turn;if(this.ph==='card'){this.hinted();global.FreeTalk.hint();return;}if(this.ph!=='work'||!t)return;this.hinted();if(this.w.claim){this.glow={c:1,t:5};return;}const s=this.w.stage;if(s===0){this.glow={thing:this.want.thing,t:4};this.plain=this.cur.b;this.ask(this.cur.b,true);}else if(s===1&&this.want.p!=='any')this.glow={p:this.want.p,t:4};else if(s===3&&this.want.r!=='any')this.glow={r:this.want.r,t:4};};
 g.hinted=function(){const rt=this.rt;if(rt.turn&&!rt.turn.hint){rt.turn.hint=true;rt.ctx.hints=(rt.ctx.hints|0)+1;Sound.pop();}if(this.bub)this.bub.shown=true;};

 /* ---------- her hands ---------- */
 const on=(b,x,y,m)=>x>=b.x-m&&x<=b.x+b.w+m&&y>=b.y-m&&y<=b.y+b.h+m;
 g.parc=function(){const s=this.pSize(3),w=Math.round(s[0]*1.25),h=Math.round(s[1]*1.05);return {w,h,x:this.mx,y:this.my+Math.round(h*0.55)};};
 g.sheet=function(){const k=this.k,w=Math.min(this.mat.w-10,Math.round(196*k*(k>1.1?0.88:1)));return {w,h:Math.round(92*k),in:Math.min(Math.round(w/2),Math.round(80*k))};};
 g.onDown=function(x,y){const rt=this.rt,w=this.w;if(this.ph!=='work'||!w)return false;const up=S.holdY();if(w.claim){for(let i=w.l.length-1;i>=0;i--){const b=this.cBox(i),q=w.l[i];if(q.gone)continue;if(x>b.x-b.w/2-8&&x<b.x+b.w/2+8&&y>b.y-b.h-10&&y<b.y+12){this.hold={k:'c',i,x:b.x,y:b.y,px:x,py:y,sx:x,sy:y,dir:0,turns:0,t:0};Sound.pick();return true;}}return false;}
  if(w.stage===5){const b=this.parc();if(x>b.x-b.w/2-16&&x<b.x+b.w/2+16&&y>b.y-b.h-18&&y<b.y+14){this.hold={k:'g',x:b.x,y:b.y,px:x,py:y,sx:x,sy:y,t:0};Sound.pick();return true;}if(x<150&&y<this.cy&&y>44){this.give();return true;}}
  for(let i=0;i<this.tray.length;i++)if(on(this.tBox(i),x,y,1)&&this.tray[i]!==w.thing){this.hold={k:'t',id:this.tray[i],x,y:y-up,sx:x,sy:y,t:0};Sound.pick();return true;}
  for(let i=0;i<3;i++)if(on(this.pBox(i),x,y,1)&&this.lay[i]!==w.p){this.hold={k:'p',id:this.lay[i],x,y:y-up,sx:x,sy:y,t:0};Sound.pick();return true;}
  for(let i=0;i<4;i++)if(on(this.rBox(i),x,y,1)&&RIB[i]!==w.r){this.hold={k:'r',id:RIB[i],x,y:y-up,sx:x,sy:y,t:0};Sound.pick();return true;}
  if(on(this.mat,x,y,4)){this.hold={k:w.stage===2?'f':w.stage===4?'l':'h',x,y,sx:x,sy:y,t:0,side:x<this.mx?0:1};if(w.stage===4)this.hold.p0=w.pull;return true;}return false;};
 g.onMove=function(x,y){const h=this.hold,w=this.w;if(!h||!w)return;const up=S.holdY();if(h.k==='c'||h.k==='g'){if(h.k==='c'){const d=x-h.px;if(Math.abs(d)>2){const s=Math.sign(d);if(h.dir&&s!==h.dir){h.turns++;if(h.turns%2===0)this.shakeIt(w.l[h.i]);}h.dir=s;}}h.px=x;h.py=y;return;}
  if(h.k==='f'){const s=this.sheet(),half=s.w/2-4,go=h.side?h.sx-x:x-h.sx;if(w.f[h.side]<1){const k=Math.max(w.f[h.side],Math.min(1,go/(half*0.86)));if(Math.floor(k*6)!==Math.floor(w.f[h.side]*6))Sound.tone(900+k*500,0.03,'triangle',0.02);w.f[h.side]=k;if(k>=1){this.folded(h.side);}}h.x=x;h.y=y;return;}
  if(h.k==='l'){const b=this.parc();w.pull=Math.max(w.pull,Math.min(1,h.p0+(Math.abs(x-h.sx))/(b.w*0.85)));if(w.pull>=1&&w.stage===4)this.tied();h.x=x;h.y=y;return;}
  h.x=x;h.y=y-(h.k==='h'?0:up);};
 g.onUp=function(x,y,cancel){const h=this.hold,w=this.w;this.hold=null;if(!h||!w||this.ph!=='work')return;const tap=Math.abs(x-h.sx)+Math.abs(y-h.sy)<9;
  if(cancel){if(h.k==='c'){const q=w.l[h.i];q.hop=0;}return;}
  if(h.k==='c'){const q=w.l[h.i];if(!tap&&(y<this.cy+4&&x<260||y<this.cy-24)){this.claim(h.i,h);return;}if(tap){q.hop=1;this.weigh(q);}else this.drop(q);return;}
  if(h.k==='g'){if(tap||y<this.cy+8||x<140)this.give(h);return;}
  if(h.k==='f'){if(tap&&w.f[h.side]<1)w.auto=h.side;return;}
  if(h.k==='l'){if(tap)w.autoL=true;return;}
  if(h.k==='h')return;
  if(!tap&&!on(this.mat,x,y-S.holdY(),24)&&!on(this.mat,x,y,10)){Sound.place();return;}
  this.put(h.k,h.id,h);};
 g.put=function(k,id,h){const w=this.w;if(k==='t'){if(w.stage>2&&w.stage<5){w.stage=1;w.p=null;w.r=null;}w.thing=id;w.drop=1;w.f=[0,0];w.pull=0;w.bow=0;w.r=null;Sound.place();const again=w.stage;w.stage=w.p?2:1;if(!w.saidP){w.saidP=true;this.ask(this.cur.p.s);if(this.cur.p.at!=null)this.point=2.6;}return;}
  if(!w.thing){Sound.pop();S.toast(this,'First, what goes inside?',1.6);return;}
  if(k==='p'){w.p=id;w.f=[0,0];w.pull=0;w.bow=0;w.r=null;w.stage=2;w.lay=0;Sound.tone(700,0.12,'triangle',0.04,1100);return;}
  if(k==='r'){if(w.stage<3){Sound.pop();S.toast(this,w.p?'Fold it first!':'First, the paper!',1.6);return;}w.r=id;w.pull=0;w.bow=0;w.stage=4;Sound.place();}};
 g.folded=function(side){const w=this.w;Sound.place();this.rt.parts.push(new P.FX.Px(this.mx,this.my,30,-40,0.2,'#fff'));if(this.change&&w.f[1-side]<1&&!this.rt.turn.demo){const c=this.change;this.change=null;this.want.p=c.t;if(w.p!==c.t){this.jolt=0.4;P.bell();w.p=null;w.f=[0,0];w.stage=1;}this.ask(c.s);this.point=0;return;}
  if(w.f[0]>=1&&w.f[1]>=1){if(this.change){this.change=null;}w.stage=w.r?4:3;if(!w.saidR){w.saidR=true;this.ask(this.cur.r.s);}}};
 g.tied=function(){const w=this.w,q=this.cur;w.stage=4.5;w.bowT=0;Sound.star(0);this.run([()=>()=>w.bow>=1],()=>{const c=q.card;if(c&&!this.rt.turn.demo&&!w.card&&(this.kind==='him'||this.level>1||!this.shown.card)){this.shown.card=true;this.write(c.a);return;}this.ready();});};
 g.ready=function(){this.w.stage=5;this.ph='work';if(!this.w.card)this.bub=null;};

 /* ---------- the card ---------- */
 g.write=function(s){this.ph='act';this.w.stage=4.8;this.run([()=>0.1],()=>{this.ph='card';this.ask(s,this.rt.written());this.openT=0.3;this.txt=this.keep||'';});};
 g.openStrip=function(){const rt=this.rt,c=this.cur.card,id=++this.sid,au=rt.isAuto(),keep=this.keep;this.idle=0;this.isOpen=true;
  global.FreeTalk.ask({parent:rt.cv.parentNode||document.body,question:this.bub&&this.bub.shown?this.line:'',placeholder:'Write the card here',samples:c.s,auto:au?pick(c.s):false,speed:rt.timeScale*(rt.ff?6:1),onHint:()=>this.hinted(),onHear:()=>this.onHear(),onText:s=>{this.txt=s;this.idle=0;}})
   .then(r=>{this.isOpen=false;if(this.sid===id&&!rt.dead&&r.how!=='closed')this.gotCard(r.text);});
  if(keep&&!au){const inp=document.querySelector('.ft-strip input');if(inp){inp.value=keep;inp.dispatchEvent(new Event('input',{bubbles:true}));}}this.keep='';};
 g.gotCard=function(s){const rt=this.rt,t=rt.turn,q=this.cur,c=q.card;if(this.ph!=='card'||rt.failed)return;s=String(s).replace(/[\u2018\u2019]/g,"'").trim();const n=(s.match(/[a-z0-9']+/gi)||[]).length,miss=c.need.find(x=>!new RegExp('\\b('+x[0]+')','i').test(s)),bad=c.no&&new RegExp('\\b'+c.no[0]+'\\b','i').test(s)?c.no[1]:'',why=bad||(miss?miss[1]:n<3?SHORT:'');this.txt=s;
  if(!why){this.w.card=s;Sound.star(1);this.run([this.say(q.by,c.ok)],()=>this.ready());return;}
  this.cardTry=(this.w.ct=(this.w.ct||0)+1);const st=[()=>{Sound.wrong();return 0.1;},this.say(q.by,why)];if(this.cardTry>1&&this.kind!=='him'){st.push(()=>{rt.fxWrong(this.mx+90,this.my-20);rt.markMiss(t);return 0.4;});this.w.card=s;this.run(st,()=>{if(rt.failed){this.over();return;}this.ready();});return;}
  if(this.cardTry>1){this.w.card=s;this.run([this.say(q.by,c.ok)],()=>this.ready());return;}rt.slip(t);this.keep=s;this.run(st,()=>{this.ph='card';this.ask(c.a,true);this.openT=0.2;});};

 /* ---------- the parcel goes over the counter ---------- */
 g.give=function(h){const rt=this.rt,t=rt.turn,q=this.cur,w=this.w,b=this.parc(),W2=this.want;if(this.ph!=='work'||w.stage!==5||!t||t.done)return;const bad={thing:w.thing!==W2.thing,p:W2.p!=='any'&&w.p!==W2.p,r:W2.r!=='any'&&w.r!==W2.r},wrong=bad.thing||bad.p||bad.r,clk=t.clock;t.clock=null;this.bub=null;
  this.fly={x:h&&h.x||b.x,y:h&&h.y||b.y,to:[86+26,this.cy+2],k:0,s:1};w.stage=6;const st=[()=>()=>this.fly.k>=1];Sound.pick();if(!t.demo)this.did++;
  if(this.kind==='him'){this.giveHim(st,bad,clk);return;}
  if(q.to==='jo'||this.P[q.to]&&!this.P[q.to].gone&&q.to!==q.by){}
  if(!bad.thing&&wrong){st.push(()=>{this.glow=bad.p?{p:W2.p,t:9}:{r:W2.r,t:9};return 0.1;},this.say(q.by,bad.p?PNO[W2.p]:RNO[W2.r]),()=>this.miss(t));}
  else{if(!wrong&&Math.random()<0.5)st.push(this.say(q.by,pick(THANKS)));
   st.push(this.enter(q.to,212),()=>{this.fly.to=[190,this.cy+2];this.fly.k=0;this.fly.z=0.62;this.fly.x=this.fly.lx;this.fly.y=this.fly.ly;return ()=>this.fly.k>=1;},()=>{this.unpack(w.thing,212);return 0.45;},this.say(q.to,bad.thing?q.near[w.thing]||ODD:q.ok));
   if(bad.thing)st.push(()=>{this.bub=null;this.open=null;this.leave(q.to,760+rt.vw.r);this.glow={thing:W2.thing,t:9};return 0.5;},this.say(q.by,q.b),()=>this.miss(t));
   else st.push(()=>{rt.fxRight(212,this.cy-104);if(t.special)rt.fxHearts(212,this.cy-90);if(!t.demo){this.good++;if(S.word(q.thing))rt.test(q.thing,true);this.meet(t,q.thing);}rt.endTurn(t);return 0.5;});}
  st.push(()=>{this.leave(q.by);if(this.P[q.to])this.leave(q.to,760+rt.vw.r);this.open=null;this.fly=null;return 0.35;});this.run(st,()=>{if(rt.failed){this.over();return;}this.next();});};
 g.miss=function(t){const rt=this.rt;rt.fxWrong(150,this.cy-96);rt.markMiss(t);if(!t.demo&&S.word(this.cur.thing))rt.test(this.cur.thing,false);rt.endTurn(t);return 0.6;};
 g.meet=function(t,id){const rt=this.rt,w=S.word(id);if(!w||this.shown['w'+id])return;this.shown['w'+id]=1;const i=rt.dir.met.indexOf(t.word),o=Object.assign({},w,w.pic===true?{}:{draw:S.hearIcon});if(i>=0)rt.dir.met[i]=o;t.word=o;};
 g.unpack=function(id,x){const rt=this.rt,w=this.w;for(let i=0;i<18;i++)rt.parts.push(new P.FX.Px(x,this.cy-44,(Math.random()-0.5)*150,-60-Math.random()*90,0.5,pick(w.p===1?['#d8343a','#f2b632']:w.p===2?['#2f8f56','#fff4dc']:['#3f7fc0','#ffffff'])));Sound.tone(1200,0.1,'triangle',0.05,300);Sound.star(0);this.open={id,x,t:0};this.fly=null;};
 /* the last one: he takes it, goes three steps, and comes back */
 g.giveHim=function(st,bad,clk){const rt=this.rt,t=rt.turn,q=this.cur,w=this.w;
  if(bad.thing){this.tries++;st.push(this.say(q.by,q.near[w.thing]||(q.by==='bf'?ODDH:"No, no. It's her fingers that are cold!")),()=>{if(this.tries===1){rt.fxWrong(150,this.cy-96);rt.markMiss(t);}return 0.4;});this.run(st,()=>{if(rt.failed){this.over();return;}const card=w.card;this.newWork(q);this.w.card=card;this.glow={thing:q.thing,t:this.tries>1?30:4};this.fly=null;if(clk)t.clock=clk;this.ph='work';this.ask(q.b,true);});return;}
  st.push(()=>{const p=this.P[q.by];p.tx=250;p.v=110;return ()=>this.there(q.by);},()=>0.5,()=>{const p=this.P[q.by];p.tx=100;p.v=150;return ()=>this.there(q.by);},   ()=>{this.P.nar={id:'nar',x:700+rt.vw.r,tx:408,v:230,d:0};return ()=>this.there('nar');});
  st.push(this.say(q.end[0][0],q.end[0][1]),()=>{this.fly={z:0.62,x:122,y:this.cy+2,to:[386,this.cy+2],k:0};return ()=>this.fly.k>=1;},()=>{this.unpack(q.thing,408);this.open.held=true;return 0.6;},this.say(q.end[1][0],q.end[1][1]),()=>{rt.fxRight(260,this.cy-104);if(!t.demo){this.good++;this.meet(t,q.thing);if(S.word(q.thing))rt.test(q.thing,true);}rt.endTurn(t);return 0.4;},this.say(q.end[2][0],q.end[2][1]));
  if(q.by==='bf')st.push(()=>{const p=this.P.nar;this.bub=null;this.open=null;p.tx=146;p.v=210;return ()=>this.there('nar');},()=>{rt.fxHearts(124,this.cy-92);Sound.star(1);return 1;});else st.push(()=>0.4);
  this.run(st,()=>{if(rt.failed){this.over();return;}this.next();});};

 /* ---------- the mixed-up parcels ---------- */
 g.shakeIt=function(q){q.ring=0.7;if(q.n==='sing')[784,988,880,1175].forEach((f,i)=>Sound.tone(f,0.16,'triangle',0.07,null,i*0.09));else if(q.n==='rattle')for(let i=0;i<5;i++)Sound.tone(1500+Math.random()*900,0.03,'square',0.04,null,i*0.05);else Sound.tone(150,0.05,'sine',0.05);};
 g.weigh=function(q){if(q.w>2)Sound.tone(120,0.2,'sine',0.12,90);else Sound.tone(q.w>1?320:620,0.12,'sine',0.06,q.w>1?380:900);};
 g.drop=function(q){if(q.w>2){Sound.tone(70,0.25,'sine',0.3,40);this.jolt=0.35;}else if(q.w>1)Sound.place();else Sound.tone(500,0.08,'sine',0.04,420);};
 g.claim=function(i,h){const rt=this.rt,t=rt.turn,q=this.cur,w=this.w,p=w.l[i];if(!t||t.done)return;p.gone=true;t.clock=null;this.bub=null;this.fly={par:p,x:h.x,y:h.y,to:[86+26,this.cy+2],k:0};if(!t.demo)this.did++;const st=[()=>()=>this.fly.k>=1];
  if(p.ok){st.push(this.say(q.by,q.ok),()=>{rt.fxRight(150,this.cy-96);if(!t.demo)this.good++;rt.endTurn(t);return 0.4;});}
  else{const m=pick(MINE.filter(x=>x[0]!==q.by&&!this.queue.some(z=>z.q.by===x[0])));st.push(this.say(q.by,pick(CNO)),this.enter(m[0],212),this.say(m[0],m[1]),()=>{this.fly.to=[190,this.cy+2];this.fly.k=0;this.fly.z=0.62;this.fly.x=this.fly.lx;this.fly.y=this.fly.ly;return ()=>this.fly.k>=1;},()=>{this.leave(m[0],760+rt.vw.r);this.fly=null;this.glow={c:1,t:9};return 0.2;},this.say(q.by,CB),()=>this.miss(t));}
  st.push(()=>{this.leave(q.by);this.fly=null;return 0.35;});this.run(st,()=>{if(rt.failed){this.over();return;}this.next();});};
 g.onTimeUp=function(turn){const rt=this.rt,q=this.cur;this.sid++;try{global.FreeTalk.close();}catch(e){}this.isOpen=false;this.hold=null;this.finger.p=null;this.finger.down=false;if(!turn.demo)this.did++;if(rt.failed){this.over();return;}this.run([this.say(q.by,q.by==='bf'?COLDH:COLD),()=>{rt.endTurn(turn);this.leave(q.by);return 0.4;}],()=>this.next());};
 g.over=function(){this.sid++;try{global.FreeTalk.close();}catch(e){}this.isOpen=false;this.ph='end';this.bub=null;this.hold=null;};
 g.finish=function(){if(this.ended)return;this.ended=true;const rt=this.rt;this.w=null;this.open=null;this.bub=null;this.queue=[];const jo=this.P.jo&&!this.P.jo.gone;const st=[];if(!jo)st.push(this.enter('jo',470));st.push(this.say('jo',this.good>=this.did-1?BYE[0]:BYE[1]),()=>{Sound.star(2);return 0.7;});this.run(st,()=>{this.ph='end';rt.endRound();});};

 g.onTap=function(x,y){if(this.ph==='act'&&this.said>0.4&&this.bub){this.skip=true;this.rt.talkT=0;try{global.Snd&&Snd.stop&&Snd.stop();}catch(e){}return true;}const b=this.bb;if((this.ph==='work'||this.ph==='card')&&b&&on(b,x,y,2)){this.onHear();return true;}return this.ph==='work';};
 g.onKeyName=function(){if(this.ph==='act')this.onTap(0,0);return true;};

 /* ---------- self-play: the same hands ---------- */
 g.auto=function(dt){const rt=this.rt,w=this.w,F=this.finger,t=rt.turn;if(!w||F.busy())return;this.aw=(this.aw||0)-dt;if(this.aw>0||rt.talkT>0&&!rt.ff||this.said<(t.demo?Math.max(0.9,(this.line||'').length*0.042):0.9)&&!rt.ff)return;this.aw=0.25;const v=rt.ff?2600:620,mid=(b)=>[b.x+b.w/2,b.y+b.h/2],up=S.holdY(),m=[this.mx,this.my+up],bad=!t.demo&&Math.random()<rt.err;
  if(w.claim){const ok=w.l.findIndex(q=>q.ok),i=bad?(ok+1)%w.l.length:ok,look=w.look||0;const b=this.cBox(look<2?look:i),y=b.y-b.h/2;if(look<2){w.look=look+1;F.go([[b.x,y,0.05],[b.x,y-34,0.35],[b.x+16,y-34],[b.x-16,y-34],[b.x+16,y-34],[b.x,y-30,0.1],[b.x,y,0.05]],null,v*0.7);return;}F.go([[b.x,y,0.1],[120,this.cy-20,0.5]],null,v);return;}
  if(w.stage===0){const id=bad?Object.keys(this.cur.near)[0]:this.want.thing;F.go([mid(this.tBox(this.tray.indexOf(id))).concat(0.1),m],null,v);}
  else if(w.stage===1){const n=this.want.p==='any'?1:this.want.p;F.go([mid(this.pBox(this.lay.indexOf(n))).concat(0.1),m],null,v);}
  else if(w.stage===2){const s=this.sheet(),l=w.f[0]<1,x=this.mx+(l?-1:1)*(s.w/2-8);F.go([[x,this.my,0.05],[this.mx+(l?6:-6),this.my,0.05]],null,v*0.55);}
  else if(w.stage===3){const n=this.want.r==='any'?'gold':this.want.r;F.go([mid(this.rBox(RIB.indexOf(n))).concat(0.1),m],null,v);}
  else if(w.stage===4){const b=this.parc();F.go([[this.mx-b.w/2,this.my,0.05],[this.mx+b.w/2+4,this.my]],null,v*0.55);}
  else if(w.stage===5){const b=this.parc();F.go([[b.x,b.y-b.h/2,0.1],[118,this.cy-24,0.05]],null,v);}};

 g.update=function(dt){const rt=this.rt,t=rt.turn,w=this.w,FT=global.FreeTalk;this.said+=dt;this.hopT+=dt;if(this.jolt>0)this.jolt-=dt;if(this.point>0)this.point-=dt;if(this.open)this.open.t+=dt;if(this.glow){this.glow.t-=dt;if(this.glow.t<=0)this.glow=null;}this.appear=Math.min(1,(this.appear||0)+dt*2.6);S.toastStep(this,dt);
  for(const id in this.P){const p=this.P[id],d=p.tx-p.x,m=p.v*dt;if(Math.abs(d)>m){p.x+=Math.sign(d)*m;p.d+=m;p.row=d<0?1:2;p.mv=true;}else{p.x=p.tx;p.mv=false;if(p.gone){delete this.P[id];const e=this.queue.find(e=>e.out&&e.q.by===id);if(e){e.out=false;e.x=p.x;}}}}
  /* people who only walk past */
  this.walkT-=dt;if(this.walkT<=0&&this.walk.length<1){this.walkT=7+Math.random()*9;const r=Math.random()<0.5,v=rt.vw;this.walk.push({id:pick(['look-1-winter','look-3-winter','look-4-winter','look-5-winter','look-9-winter','look-11-winter']),x:r?-60-v.l:700+v.r,s:r?1:-1,v:44+Math.random()*24,d:0});}this.walk=this.walk.filter(p=>{p.x+=p.s*p.v*dt;p.d+=p.v*dt;return p.x>-90-rt.vw.l&&p.x<730+rt.vw.r;});
  const f=this.fly;if(f){f.k=Math.min(1,f.k+dt*2.4);const e=f.k*f.k*(3-2*f.k);f.lx=f.x+(f.to[0]-f.x)*e;f.ly=f.y+(f.to[1]-f.y)*e-Math.sin(e*3.14)*22;}
  if(rt.failed&&this.ph!=='end'){this.over();return;}
  /* the wind */
  this.wind+=((this.gust>0?1:0)-this.wind)*Math.min(1,dt*4);this.windX+=this.wind*dt*170;if(this.gust>0)this.gust-=dt;else if(this.ph==='work'&&!t.demo&&w&&!w.claim&&w.stage>=2&&w.stage<=4){this.gT-=dt;if(this.gT<=0){this.gT=this.level>2?11:16;this.gust=2.4;for(let i=0;i<4;i++)Sound.tone(260+i*50,0.7,'sine',0.03,520+i*60,i*0.35);}}
  if(w&&!w.claim){if(w.drop>0)w.drop=Math.max(0,w.drop-dt*4);w.lay=Math.min(1,(w.lay||0)+dt*4);
   if(w.stage===4.5){w.bow=Math.min(1,w.bow+dt*1.9);}
   if(w.auto!=null&&this.ph==='work'){const i=w.auto;w.f[i]=Math.min(1,w.f[i]+dt*2.4);if(w.f[i]>=1){w.auto=null;this.folded(i);}}
   if(w.autoL&&w.stage===4){w.pull=Math.min(1,w.pull+dt*2);if(w.pull>=1){w.autoL=false;this.tied();}}
   if(this.level>1&&this.gust>0&&this.gust<1.8&&!this.hold&&this.ph==='work'&&(w.stage===2||w.stage===3)&&!rt.isAuto()){const i=w.f[0]>0?0:1;if(w.f[i]>0){w.f[i]=Math.max(0,w.f[i]-dt*1.5);w.stage=2;if(!w.told){w.told=true;S.toast(this,'Hold it down! The wind!',2);}}}}
  const h=this.hold;if(h){h.t+=dt;if(h.k==='c'||h.k==='g'){const q=h.k==='c'?w.l[h.i]:null,wt=q?q.w:1.4,up=S.holdY(),b=h.k==='c'?this.cSize(q.s)[1]:this.parc().h,tx=h.px,ty=h.py+b/2-up*0.6+(wt>2?13:0),e=Math.min(1,dt*(wt>2?3.4:wt>1?9:17));h.x+=(tx-h.x)*e;h.y+=(ty-h.y)*e;}}
  if(w&&w.claim)w.l.forEach(q=>{if(q.hop>0)q.hop=Math.max(0,q.hop-dt*(q.w>2?3.2:q.w>1?1.9:1.15));if(q.hop===0&&q.was>0)this.drop(q);q.was=q.hop;if(q.ring>0)q.ring-=dt;});
  if(this.ph==='act'){let n=0;while(n++<20&&this.ph==='act'){if(this.cond!=null){if(typeof this.cond==='number'){this.cond-=dt;if(this.cond>0)return;}else if(!this.cond())return;this.cond=null;dt=0;}const s=this.st.shift();if(!s){const h=this.sthen;this.sthen=null;this.ph='';if(h)h();return;}this.cond=s();if(this.cond==null)this.cond=0;}return;}
  if(this.ph==='card'){if(!this.isOpen){this.openT-=dt;if(this.openT<=0)this.openStrip();return;}this.idle+=dt;const cl=t&&t.clock;if(cl&&!t.done&&!(rt.talkT>0)&&(FT.text()&&this.idle<8||global.Hear&&Hear.busy&&Hear.busy()))cl.t=Math.min(cl.max,cl.t+dt*0.85);if(rt.ff&&rt.isAuto()&&FT.isOpen()){this.sid++;this.isOpen=false;FT.close();this.gotCard(this.cur.card.s[0]);}return;}
  if(this.ph==='work'&&rt.isAuto()){this.auto(dt);this.finger.step(dt);}};

 /* ---------- the picture ---------- */
 g.table=function(){const v=this.rt.vw,im=pic(BG),k=v.W+'|'+v.H+'|'+v.S+'|'+(im?1:0);if(this._tb&&this._tb.k===k)return this._tb.cv;const w=Math.ceil(v.W)+4,h=Math.ceil(v.H-this.cy)+4,cv=document.createElement('canvas');cv.width=w;cv.height=h;const q=cv.getContext('2d');q.imageSmoothingEnabled=false;R(q,0,0,w,h,'#b98a55');
  if(im){const l=Math.ceil(v.l)+2,rows=74;for(let y=0,n=0;y<h;y+=rows,n++)for(const [x,f] of [[l,0],[l-640,1],[l+640,1]]){q.save();if(f){q.translate(x+640,0);q.scale(-1,1);}else q.translate(x,0);if(n%2){q.translate(0,y+rows);q.scale(1,-1);q.drawImage(im,0,204,640,rows,0,0,640,rows);}else q.drawImage(im,0,204,640,rows,0,y,640,rows);q.restore();}}
  const g1=q.createLinearGradient(0,0,0,h);g1.addColorStop(0,'rgba(255,226,170,0.25)');g1.addColorStop(1,'rgba(60,24,8,0.4)');q.fillStyle=g1;q.fillRect(0,0,w,h);R(q,0,0,w,2,INK);R(q,0,2,w,3,'#f0c98d');this._tb={k,cv};return cv;};
 g.person=function(c,p,t,o){o=o||{};const s=SPR[p.id]||p.id,talk=this.bub&&this.bub.who===p.id&&(this.rt.speaking>0||this.said<0.4+this.bub.s.length*0.035),y=(o.y||this.foot)-(o.hop||0);S.host(c,s,p.x,y,2,{t,talk:talk&&!p.mv,row:p.mv?p.row:o.row||0,fr:p.mv?Math.floor(p.d/17)%4:0});
  /* breath in the cold */if(!p.mv&&!o.back){const q=(t*0.42+p.id.length*0.31)%1;if(q<0.55){c.globalAlpha=0.5*(1-q/0.55);step(c,Math.round(p.x+8+q*26),Math.round(y-86+(LOW[p.id]||0)-q*12),6+q*12,5+q*9,'#ffffff');c.globalAlpha=1;}}};
 g.draw=function(c,t){const rt=this.rt,v=rt.vw,FT=global.FreeTalk,xl=-Math.ceil(v.l)-2,xw=Math.ceil(v.W)+4,cy=this.cy,w=this.w,q=this.cur,k=this.k;this.bb=null;
  S.back(this,c,BG,{y:CUT});c.globalAlpha=0.14;R(c,xl,0,xw,cy+4,'#101a3a');c.globalAlpha=1;
  c.save();c.beginPath();c.rect(xl,0,xw,cy+1);c.clip();
  c.globalAlpha=1;this.walk.forEach(p=>S.host(c,p.id,p.x,cy+22,2,{t,row:p.s<0?1:2,fr:Math.floor(p.d/16)%4}));
  c.globalAlpha=0.3;R(c,xl,cy-60,xw,70,'#16204a');c.globalAlpha=1;
  this.queue.forEach((e,i)=>{if(e.out)return;const to=this.qx(i);e.x=e.x==null?720+v.r+i*50:e.x+(to-e.x)*0.06;const mv=Math.abs(to-e.x)>5;this.person(c,{id:e.q.by,x:e.x,mv,row:1,d:e.x*1.2},t,{y:this.foot-4,back:false,hop:!mv&&(Math.sin(t*2.6+i*2)>0.86||this.gust>0)?Math.abs(Math.sin(t*13+i))*3:0});});
  const ids=Object.keys(this.P).sort((a,b)=>(q&&a===q.by?1:0)-(q&&b===q.by?1:0));ids.forEach(id=>{const p=this.P[id],mine=q&&id===q.by,l=S.left(rt);this.person(c,p,t,{hop:this.open&&this.open.x===p.x&&this.open.t<0.8?Math.abs(Math.sin(this.open.t*8))*8:mine&&l!=null&&l<0.3?Math.abs(Math.sin(t*20))*1.5:0,row:mine&&this.open?2:id==='nar'?1:0});});
  for(let i=0;i<60;i++){const z=1+i%3;R(c,xl+(((i*83+t*(8+z*6))+this.windX*(1+z*0.4))%xw+xw)%xw,(i*37+t*(16+z*12))%(cy+8)-4,z+this.wind*z*4,z,'#ffffff');}
  c.restore();
  const l=S.left(rt);if(l!=null&&q&&this.P[q.by]&&!this.P[q.by].mv){const x=30,y=cy-118;step(c,x-3,y-3,27,27,INK);P.face(c,x+P.faceX(l,t),y,l,1.6);}
  /* a present that has just been opened, over the hands of the one who got it */
  if(this.open){const o=this.open,s=(o.held?42:50)*Math.min(1,o.t*5)*(1+0.12*Math.max(0,1-o.t*3)),y=cy-66-Math.min(1,o.t*4)*14+Math.sin(t*3)*1.5+(o.held?56:0),x=o.x-(o.held?0:64);c.globalAlpha=0.55;c.fillStyle='#ffe9a0';for(let i=0;i<8;i++){const a=t*0.7+i*0.785;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a-0.16)*44,y+Math.sin(a-0.16)*44);c.lineTo(x+Math.cos(a+0.16)*44,y+Math.sin(a+0.16)*44);c.fill();}c.globalAlpha=1;const im=pic(GP(o.id));if(im)c.drawImage(im,x-s/2,y-s/2,s,s);}
  c.drawImage(this.table(),xl,cy);
  const jx=this.jolt>0?Math.sin(t*80)*2:0;c.save();c.translate(0,jx);
  if(w&&!w.claim)this.bench(c,t,w);else if(w)this.parcels(c,t,w);else this.idleBench(c,t);
  c.restore();
  if(this.fly)this.flying(c,t);
  if(this.ph==='card'||w&&w.stage===4.8)this.drawCard(c,t);
  const h=this.hold;if(h&&w&&(h.k==='t'||h.k==='p'||h.k==='r'))this.held(c,h);
  if(rt.isAuto())this.finger.draw(c);
  if(this.wind>0.05){c.globalAlpha=0.5*this.wind;for(let i=0;i<14;i++){const x=xl+((i*137+t*760)%(xw+160))-80,y=(i*53)%v.H;R(c,x,y,46+i%4*16,1.6,'#ffffff');}c.globalAlpha=1;if(w&&w.claim)for(let i=0;i<4;i++){const x=200+((t*330+i*120)%620),y=cy+10-Math.abs(Math.sin(t*3+i))*60-i*12;c.save();c.translate(x,y);c.rotate(Math.sin(t*6+i)*0.8);step(c,-14,-8,28,16,INK);step(c,-13,-7,26,14,'#fff4dc');R(c,-8,-2,16,1.6,'#8a7a63');R(c,-8,2,10,1.6,'#8a7a63');c.restore();}}
  if(FT&&FT.isUp())return;
  if(this.bub)this.talk(c,t,v);S.toastDraw(c,this,this.mx,cy-30);};
 g.talk=function(c,t,v){const b=this.bub,rt=this.rt,p=this.P[b.who];if(!p)return;const right=p.x>330,tx=p.x+(right?-30:30),ty=this.cy-62,y0=this.top;if(b.shown){if(right){const ls=wrap(c,b.s,this.ended?200:280,this.fs),w=Math.max(...ls.map(l=>textW(c,l,this.fs)))+42;const bx=tx-16-w;this.bb=bubble(c,b.s,tx,ty,{fs:this.fs,w:this.ended?200:280,side:true,x0:bx,x1:bx+w,y0,y1:this.cy-6,ear:true,on:rt.speaking>0,t});const x=bx+w;for(let i=0;i<9;i++){R(c,x-3+i,ty-8+i,1.4,16-2*i,INK);if(i<8)R(c,x-4+i,ty-6.4+i,1.4,Math.max(0,12.8-2*i),'#ffffff');}R(c,bx-9,ty-12,9,24,'rgba(0,0,0,0)');}
   else this.bb=bubble(c,b.s,tx,ty,{fs:this.fs,w:p.x>150?330:this.kind==='him'&&this.P.nar?186:286,side:true,x0:tx+16,x1:638+v.r,y0,y1:this.cy-6,ear:true,on:rt.speaking>0,t});return;}
  const w=156,h=44,x=tx+16,y=ty-24;panel(c,x,y,w,h,'#ffffff');for(let i=0;i<9;i++){R(c,x+1.6-i,ty-8+i,1.4,16-2*i,INK);if(i<8)R(c,x+2.6-i,ty-6.4+i,1.4,Math.max(0,12.8-2*i),'#ffffff');}for(let i=0;i<17;i++){const k=rt.speaking>0?4+Math.abs(Math.sin(t*9+i*1.7)*Math.sin(t*3.1+i))*22:4;R(c,x+19+i*7,y+h/2-1-k/2,4,k,i%2?TEAL:'#57b08f');}this.bb={x,y,w,h};};
 /* a soft frame round the things she can take next */
 g.call=function(c,b,t){const a=0.5+0.5*Math.sin(t*5);c.globalAlpha=0.45+0.5*a;c.strokeStyle=GOLD;c.lineWidth=3;c.strokeRect(b.x-2,b.y-2,b.w+4,b.h+4);c.lineWidth=1;c.globalAlpha=1;};
 g.chev=function(c,x,y,dx,dy,t){for(let i=0;i<3;i++){const a=Math.max(0,Math.sin(t*5-i*0.8));c.globalAlpha=0.25+0.75*a;const px=x+dx*i*13,py=y+dy*i*13;for(const [f,m] of [[INK,7],[GOLD,4]]){c.strokeStyle=f;c.lineWidth=m;c.lineCap='round';c.beginPath();if(dx){c.moveTo(px-dx*5,py-8);c.lineTo(px+dx*4,py);c.lineTo(px-dx*5,py+8);}else{c.moveTo(px-8,py-dy*5);c.lineTo(px,py+dy*4);c.lineTo(px+8,py-dy*5);}c.stroke();}}c.lineCap='butt';c.lineWidth=1;c.globalAlpha=1;};
 g.wares=function(c,t,w){const k=this.k,G=this.glow||{},ap=1-Math.pow(1-this.appear,3),st=w?w.stage:-1,h=this.hold;
  const n=this.tray.length;if(n){const b0=this.tBox(0),b1=this.tBox(5);step(c,b0.x-5,b0.y-5,b1.x+b1.w-b0.x+10,b1.y+b1.h-b0.y+10,INK);step(c,b0.x-3.5,b0.y-3.5,b1.x+b1.w-b0.x+7,b1.y+b1.h-b0.y+7,'#7a4424');}
  for(let i=0;i<n;i++){const b=this.tBox(i),id=this.tray[i],lit=G.thing===id,off=w&&w.thing===id||h&&h.k==='t'&&h.id===id;step(c,b.x,b.y,b.w,b.h,lit?'#ffe9a0':off?'#c9a878':'#f6e7c6');R(c,b.x+2,b.y,b.w-4,2,'#d8bd8c');if(off)continue;const z=Math.min(b.w-8,b.h-8,64),im=pic(GP(id)),y=b.y+b.h/2-z/2-(1-ap)*40+(lit?-Math.abs(Math.sin(t*6))*5:0);if(im)c.drawImage(im,b.x+b.w/2-z/2,y,z,z);if(lit)this.call(c,b,t);}
  for(let i=0;i<3;i++){const b=this.pBox(i),id=this.lay[i],lit=G.p===id,off=h&&h.k==='p'&&h.id===id||w&&w.p===id&&w.stage<6,pt=this.point>0&&this.cur&&this.cur.p.at===i,hop=pt||lit?Math.abs(Math.sin(t*7))*7:0;if(lit)this.call(c,b,t);if(!off)roll(c,b.x+b.w/2,b.y+b.h-5-hop,Math.min(50,46*k),b.h-19,id);else{c.globalAlpha=0.25;step(c,b.x+8,b.y+b.h-12,b.w-16,8,'#1a0c05');c.globalAlpha=1;}if(pt)this.chev(c,b.x+b.w/2,b.y-26,0,1,t);}
  for(let i=0;i<4;i++){const b=this.rBox(i),id=RIB[i],lit=G.r===id,off=h&&h.k==='r'&&h.id===id,im=pic(W+'prop-dec-ribbon-'+id+'.png'),z=Math.min(1.75,b.h/28);if(lit)this.call(c,b,t);c.globalAlpha=0.28;step(c,b.x+4,b.y+b.h-9,b.w-6,8,'#1a0c05');c.globalAlpha=1;if(im&&!off)c.drawImage(im,b.x+b.w/2-14*z,b.y+b.h-4-25*z-(lit?Math.abs(Math.sin(t*6))*5:0),28*z,25*z);}
  if(w&&this.ph==='work'&&!h&&!this.rt.isAuto()){if(st===0){const a=this.tBox(0),b=this.tBox(5);this.call(c,{x:a.x-4,y:a.y-4,w:b.x+b.w-a.x+8,h:b.y+b.h-a.y+8},t);}else if(st===1){const a=this.pBox(0);this.call(c,{x:a.x-2,y:a.y-1,w:195,h:a.h+1},t);}else if(st===3){const a=this.rBox(0);this.call(c,{x:a.x-1,y:a.y,w:197,h:a.h},t);}}};
 g.mats=function(c,m){m=m||this.mat;c.globalAlpha=0.3;step(c,m.x+2,m.y+4,m.w,m.h,'#1a0c05');c.globalAlpha=1;step(c,m.x,m.y,m.w,m.h,INK);step(c,m.x+1.5,m.y+1.5,m.w-3,m.h-3,'#2f6b56');step(c,m.x+1.5,m.y+1.5,m.w-3,3,'#4f9478');for(let x=m.x+9;x<m.x+m.w-12;x+=10){R(c,x,m.y+7,5,1.5,'#9fd0b8');R(c,x,m.y+m.h-9,5,1.5,'#9fd0b8');}for(let y=m.y+12;y<m.y+m.h-14;y+=10){R(c,m.x+6,y,1.5,5,'#9fd0b8');R(c,m.x+m.w-8,y,1.5,5,'#9fd0b8');}};
 g.idleBench=function(c,t){this.mats(c);this.wares(c,t,null);};
 g.bench=function(c,t,w){this.mats(c);this.wares(c,t,w);const k=this.k,mx=this.mx,my=this.my,s=this.sheet(),st=w.stage,fl=this.wind*Math.sin(t*22)*3;
  if(st>=6)return;
  if(w.p&&st===2||w.p&&st===1){const cl=mx-s.in/2,cr=mx+s.in/2,fw=s.w/2-s.in/2,o0=Math.max(0,1-2*w.f[0]),o1=Math.max(0,1-2*w.f[1]),e=0.4+0.6*Math.min(1,w.lay),x0=cl-fw*o0*e,x1=cr+fw*o1*e,y0=my-s.h/2,im=paper(w.p,s.w,s.h);
   c.globalAlpha=0.3;step(c,x0+3,y0+5,x1-x0,s.h,'#1a0c05');c.globalAlpha=1;step(c,x0-1.5,y0-1.5+(o0?fl*0.4:0),x1-x0+3,s.h+3,INK);if(im)c.drawImage(im,x0-(mx-s.w/2),0,x1-x0,s.h,x0,y0,x1-x0,s.h);R(c,x0+5,y0+5,x1-x0-10,s.h-10,'#fbf2dc');if(im){c.globalAlpha=0.2;c.drawImage(im,x0-(mx-s.w/2),0,x1-x0,s.h,x0,y0,x1-x0,s.h);c.globalAlpha=1;}
   c.globalAlpha=0.35;for(let y=y0+4;y<y0+s.h-4;y+=8){R(c,cl,y,1.4,4,INK);R(c,cr,y,1.4,4,INK);}c.globalAlpha=1;this.thing(c,w,k);
   for(const i of [0,1]){const f=w.f[i];if(f<=0.5)continue;const q=(fw+4)*(2*f-1)+(f<1?fl:0),x=i?cr-q:cl;step(c,x-1.5,y0-1.5,q+3,s.h+3,INK);const p2=paper(w.p,q,s.h);if(p2)c.drawImage(p2,x,y0);c.globalAlpha=0.25;R(c,i?x:x+q-4,y0,4,s.h,'#ffffff');R(c,i?x+q-5:x,y0,5,s.h,'#1a0c05');c.globalAlpha=1;}
   if(this.ph==='work'&&!this.rt.isAuto()){if(w.f[0]<0.1)this.chev(c,mx-s.w/2+4,my,1,0,t);if(w.f[1]<0.1)this.chev(c,mx+s.w/2-4,my,-1,0,t);}}
  else if(st<2)this.thing(c,w,k);
  else{const b=this.parc(),h=this.hold,g5=h&&h.k==='g',x=g5?h.x:b.x,y=g5?h.y:b.y-(st===5&&this.ph==='work'?Math.abs(Math.sin(t*3))*3:0);
   parcel(c,x,y,b.w,b.h,{p:w.p,r:st>=4?w.r:null,band:w.pull,bow:w.bow,air:g5,tilt:g5?Math.sin(t*4)*0.04:0});if(w.card&&st===5)this.tag(c,x+b.w*0.36,y-b.h*0.2);
   if(st===4&&this.ph==='work'){const e=x-b.w/2+b.w*w.pull,im=pic(W+'prop-dec-ribbon-'+w.r+'.png'),z=1.5*Math.min(1.2,k);if(im)c.drawImage(im,e-14*z,y-b.h/2-14*z,28*z,25*z);if(!this.rt.isAuto()&&w.pull<0.1)this.chev(c,x-b.w/2+30,y-b.h/2,1,0,t);}
   if(st===5&&this.ph==='work'&&!g5&&!this.rt.isAuto())this.chev(c,x-b.w/2-26,y-b.h*0.4,0,-1,t);}};
 g.thing=function(c,w,k){if(!w.thing)return;const im=pic(GP(w.thing)),z=Math.round(64*Math.min(1.4,k)),y=this.my-z/2-(w.drop||0)*22;c.globalAlpha=0.28;step(c,this.mx-z*0.36,this.my+z*0.4,z*0.74,7,'#1a0c05');c.globalAlpha=1;if(im)c.drawImage(im,this.mx-z/2,y,z,z);};
 g.tag=function(c,x,y){c.save();c.translate(x,y);c.rotate(0.22);step(c,-1,-1,32,20,INK);step(c,0,0,30,18,'#fffaf0');for(let i=0;i<3;i++)R(c,7,4+i*4.5,i===2?11:18,1.5,'#4a6ea8');R(c,2.5,7,3,3,RED);c.restore();};
 g.held=function(c,h){const k=this.k;if(h.k==='t'){const im=pic(GP(h.id)),z=66;c.globalAlpha=0.25;S.blob(c,h.x,h.y+44,26,0.2);c.globalAlpha=1;if(im)c.drawImage(im,h.x-z/2,h.y-z/2,z,z);}else if(h.k==='p'){roll(c,h.x,h.y+28,46*Math.min(1.2,k),52,h.id);}else{const im=pic(W+'prop-dec-ribbon-'+h.id+'.png');if(im)c.drawImage(im,h.x-28,h.y-25,56,50);}};
 g.flying=function(c,t){const f=this.fly,w=this.w;if(f.par){const p=f.par,s=this.cSize(p.s),z=1-0.42*f.k;parcel(c,f.lx||f.x,(f.ly||f.y),s[0]*z,s[1]*z,{p:p.p,r:p.r,air:true});return;}if(!w||!w.p)return;const b=this.parc(),z=(f.z||1)+((f.z2||0.62)-(f.z||1))*f.k;parcel(c,f.lx||f.x,f.ly||f.y,b.w*z,b.h*z,{p:w.p,r:w.r,air:true});if(w.card)this.tag(c,(f.lx||f.x)+b.w*0.3*z,(f.ly||f.y)-b.h*0.2);};
 /* the parcels without names */
 g.parcels=function(c,t,w){this.mats(c,{x:26,y:this.mat.y,w:588,h:this.mat.h});const h=this.hold;w.l.forEach((p,i)=>{if(p.gone||h&&h.k==='c'&&h.i===i)return;const b=this.cBox(i),hp=Math.sin(Math.min(1,p.hop)*3.14)*(p.w>2?5:p.w>1?18:36),ap=1-Math.pow(1-this.appear,3);parcel(c,b.x,b.y-hp-(1-ap)*60,b.w,b.h,{p:p.p,r:p.r,tilt:p.hop>0&&p.w<2?Math.sin(t*8)*0.08:0});this.noise(c,p,b.x,b.y-b.h-hp,t);if(this.glow&&this.glow.c&&p.ok)this.call(c,{x:b.x-b.w/2-4,y:b.y-b.h-4,w:b.w+8,h:b.h+8},t);});
  if(this.ph==='work'&&!h&&!this.rt.isAuto()&&!w.l.some(p=>p.hop>0)&&this.hopT%6>3.4)w.l.forEach((p,i)=>{if(!p.gone){const b=this.cBox(i);this.chev(c,b.x,b.y+10,0,-1,t);}});
  if(h&&h.k==='c'){const p=w.l[h.i],s=this.cSize(p.s),b=this.cBox(h.i),tr=p.w>2?Math.sin(t*40)*0.8:0;S.blob(c,h.x,b.y,s[0]*0.45,0.25);parcel(c,h.x+tr,h.y,s[0],s[1],{p:p.p,r:p.r,air:true,tilt:Math.max(-0.35,Math.min(0.35,(h.px-h.x)*0.012))});this.noise(c,p,h.x,h.y-s[1],t);}};
 g.noise=function(c,p,x,y,t){if(!(p.ring>0))return;const a=Math.min(1,p.ring*3);c.globalAlpha=a;if(p.n==='sing')for(const [i,f] of [[-1,'#d8343a'],[0,'#f2b632'],[1,'#3f7fc0']]){const nx=x+i*22+Math.sin(t*8+i)*3,ny=y-14-(1-p.ring)*16-Math.abs(i)*3;for(const [m,q] of [[1.5,INK],[0,f]]){step(c,nx-m-4,ny-m,9+m*2,7+m*2,q);R(c,nx+3-m,ny-15-m,2+m*2,17+m,q);R(c,nx+4,ny-15-m,6+m,4+m*2,q);}}
  else if(p.n==='rattle')for(const s of [-1,1])for(let i=0;i<2;i++){const q=x+s*(34+i*11),e=y+16+Math.sin(t*50+i)*2;c.strokeStyle=INK;c.lineWidth=5;for(let m=0;m<2;m++){c.beginPath();c.moveTo(q,e-12);c.lineTo(q+s*6,e-4);c.lineTo(q,e+4);c.lineTo(q+s*6,e+12);c.stroke();c.strokeStyle=GOLD;c.lineWidth=2.4;}}c.lineWidth=1;c.globalAlpha=1;};
 /* the card she writes: her own words, big */
 g.drawCard=function(c,t){const w=Math.min(330,300*this.k),strip=(global.innerHeight<=340?70:76)/this.rt.vw.u,y0=this.cy+7,y1=this.fl-strip-6,h=Math.max(66,Math.min(150,y1-y0)),x=Math.round(this.mx-w/2),y=Math.round(y0+(y1-y0-h)/2);c.globalAlpha=0.35;step(c,x+3,y+5,w,h,'#1a0c05');c.globalAlpha=1;step(c,x,y,w,h,INK);step(c,x+1.5,y+1.5,w-3,h-3,'#fffaf0');step(c,x+5,y+5,w-10,h-10,'#cf4436');step(c,x+6.5,y+6.5,w-13,h-13,'#fffaf0');for(const [a,b] of [[x+13,y+13],[x+w-13,y+13],[x+13,y+h-13],[x+w-13,y+h-13]]){R(c,a-4,b-1,8,2,'#2f8f56');R(c,a-1,b-4,2,8,'#2f8f56');R(c,a-1,b-1,2,2,GOLD);}
  let fs=this.fs+4,ls=wrap(c,this.txt||'',w-48,fs);while(ls.length*(fs+4)>h-22&&fs>14){fs--;ls=wrap(c,this.txt||'',w-48,fs);}ls=ls.slice(-Math.max(1,Math.floor((h-20)/(fs+4))));const y2=y+h/2-ls.length*(fs+4)/2+(fs+4)/2;if(!this.txt)text(c,'...',x+w/2,y+h/2,fs,'#b8a88a','center');ls.forEach((l,i)=>text(c,l,x+w/2,y2+i*(fs+4),fs,'#23407a','center'));};

 /* every line it can speak: [voice, line] */
 g.allLines=function(){const o=[],a=(v,l)=>[].concat(l).forEach(s=>{if(s)o.push([v,s]);});ORDERS.concat([HIM,JO]).forEach(q=>{a(q.by,[q.a,q.b,q.p.s,q.r.s,q.q&&q.q.s]);if(q.to!=='nar'){a(q.to,[q.ok,ODD].concat(Object.keys(q.near).map(k=>q.near[k])));a(q.by,THANKS.concat(COLD,Object.keys(PNO).map(k=>PNO[k]),Object.keys(RNO).map(k=>RNO[k]),Object.keys(CHANGE).map(k=>CHANGE[k])));}else{a(q.by,Object.keys(q.near).map(k=>q.near[k]));q.end.forEach(x=>a(x[0],x[1]));}if(q.card){a(q.by,[q.card.a,q.card.ok,SHORT].concat(q.card.need.map(x=>x[1]),q.card.no?q.card.no[1]:[]));}});a('bf',[ODDH,COLDH]);a('jo',"No, no. It's her fingers that are cold!");
  CLAIMS.forEach(q=>a(q.by,[q.a,q.ok,CB].concat(CNO,COLD)));MINE.forEach(x=>a(x[0],x[1]));a('jo',[INTRO].concat(BYE));const seen={};return o.filter(x=>{const k=x.join('|');if(seen[k])return false;return seen[k]=1;});};
 g.data={ORDERS,CLAIMS,HIM,JO};   /* for the checks */
 return g;});
})(window);
