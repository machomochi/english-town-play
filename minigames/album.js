/* EnglishTown mini-game: The Year Album (December, on the floor of her room, with her little brother Lao Wu; the job "dec-album", from day 24).
   Eric spilled his tea on the box, and the photos of the whole year are wet and mixed up. Three parts:
   1. The string. She hangs the photos up to dry in the order they happened: drag one between two others and they move over for it.
      In the wrong place it swings off again, and Lao Wu reads what he wrote down in his phone that day ("That was in June, ...").
   2. The album. He points at a photo and asks a real question. She writes or says what happened in her own words (freetalk.js), in the
      past, and her sentence stands under the picture. Level 2 and 3: he asks one thing more. Level 3: the page has a word on it for her
      to use (before, after, while, because, when).
   3. The photo of her and her dad has a place of its own, on the first page. She may write something there; nobody checks it. Then she
      turns the pages of her year (pull a page with a finger, or tap): her own words under her pictures, and where she wrote nothing yet,
      the line she said that day. Every page plays the next bar of an old New Year song. The last page is empty: that is next year.
   Rules: the first miss costs only the coin, the second one a heart; a doubtful sentence passes; a verb that forgot the past is said
   back right and mended on the page. The game goes on by itself if she does nothing.
   Her sentences are kept in the save: S.album = {told: {<photo>: {t}}, dad}. window.YearAlbum = {has(), pages(), open(o)} opens the
   finished album again; the game itself offers it, too, as soon as there is something in it.
   Levels: 1 photos from far apart; 2 nearer; 3 photos that look alike (two piers, two boats, two trains) and no months on them.
   The pictures are the painted snippets (assets/snippets/snip-<id>.jpg). None of them shows a ring.
   Needs minigames.js, parts.js, stage.js and freetalk.js. Plain script, offline. */
(function(global){
'use strict';
if(!global.MiniGames||!MiniGames.stage)return;
const MG=MiniGames,L=MG.lib,P=MG.parts,S=MG.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,INK,GOLD,TEAL,RED}=P;
const W='assets/world/',SN='assets/snippets/snip-',BG=W+'bg-dec-floor.png',DAD='assets/story/photo.jpg',DADBOX=[458,80,424,318],FACE='assets/characters/face-lao-wu.png',CREAM='#fff8e6',PAPER='#fbf1d8',BLUE='#27408b';
const MONTHS=['','January','February','March','April','May','June','July','August','September','October','November','December'];

/* ---------- the photos ----------
   id: the snippet; d: month * 100 + day; l: the line she said that day (curriculum: the snip-* rows); c: what Lao Wu reads in his phone;
   q: his question; w: words a good answer could hold; s: a good answer, and one with the word j in it; r: what he says to it;
   f: his next question [question, words, a good answer]; from: only from this day of December on */
const PH=[
 {id:'cafe',d:102,l:'My first shift! I spilled a coffee, and Ben just laughed.',c:'That was January, in your first week. You were so new!',q:'Why is there coffee in the air?',w:'spill coffee cup drop fall work café ben first shift tray laugh nervous job',s:['I spilled a coffee on my first day.','While I was carrying the coffee, I dropped it.'],j:'while',r:'I spill things every day, and nobody gives me a job.',f:['Was Ben angry?','angry laugh nice kind smile help funny',"No, he wasn't angry. He just laughed."]},
 {id:'street',d:105,l:'Look! A cat! She likes me!',c:'That was January, too, a few days after you started at the café.',q:"That's the town cat! How did you two meet?",w:'cat street meet see find hug hold like catch friend food fish walk come',s:['I met the cat on the street.','After the cat ate my fish, we were friends.'],j:'after',r:"I want a cat. Mum says I'm enough.",f:['Did it want a hug?','want like happy run away jump hug hold love stay',"It didn't, but I hugged it."]},
 {id:'farmhouse',d:110,l:'Eggs on the hill. A hen chased me twice!',c:'That was January, up on the hill, when the days were cold.',q:'Why were you running?',w:'hen chicken bird chase egg run scared angry farm jo afraid',s:['A hen chased me, so I ran.','I ran because the hen was very angry.'],j:'because',r:'That hen is my hero.',f:['Did you drop the eggs?','egg drop break basket hold one two three carry fine','I dropped two, but the others were fine.']},
 {id:'eve-12',d:112,l:'He went to the pier alone. I went home alone.',c:'That was January, on a bad night. It was before the big moon.',q:'Why was Daniel there alone?',w:'argue fight angry sad lie alone home pier work problem sorry say quarrel quarreled go',s:['We were angry, so he went to the pier alone.','Before he came home, he walked to the pier alone.'],j:'before',r:"When I'm angry, I walk around the house. It's a small house.",f:['Did you say sorry?','sorry say both home hug later first talk','We both said sorry.']},
 {id:'eve-22',d:122,l:'The same pier, a big moon, and now there are two of us.',c:'That was January, at the end. It was ten days after your fight.',q:'What did you two do there?',w:'moon look pier walk talk sit see watch sea hold hug together night stand',s:['We walked on the pier and looked at the moon.','After we said sorry, we looked at the moon together.'],j:'after',r:"It's so big! Look, there's the rabbit in it.",f:['Was it cold?','cold warm wind coat jacket hand hug','It was cold, but his hands were warm.']},
 {id:'m2-home',d:201,l:'Our new home! One small room and a lot of boxes.',c:'That was the first of February. You moved to the big city!',q:"Why were you so happy? It's only boxes!",w:'move home new room house flat city first box small together our',s:['We moved to the city, and it was our first home.','After we carried all the boxes, we sat down and laughed.'],j:'after',r:'My room is smaller. And it has Lao Si in it.',f:['What was in the red suitcase?','clothes photo dad book shoe everything thing','All my clothes were in it.']},
 {id:'m2-fishmarket',d:203,l:'My first fish jumped out of my hands! Auntie Kam laughed so hard.',c:'That was February, at your new job, just after you moved.',q:'What happened to the fish?',w:'fish jump hand fall drop floor run catch water big fly away hold',s:['The fish jumped out of my hands.','While I was holding the fish, it jumped away.'],j:'while',r:'It only wanted to go home.',f:['Did you catch it?','catch floor fish run two hand auntie kam somebody',"I didn't, but Auntie Kam caught it."]},
 {id:'m2-court',d:210,l:'The New Year lanterns are going up. Everything is red!',c:'That was February, before Chinese New Year.',q:'What were you doing with all those lanterns?',w:'lantern help hang put new year red hold light temple up ladder',s:['I helped a man with the New Year lanterns.','Before New Year came, we put up the red lanterns.'],j:'before',r:"I'm going to climb that ladder one day.",f:['Did anybody fall?','fall nobody ladder hold careful safe stand','Nobody fell, because I held the ladder.']},
 {id:'m2-eve-28',d:228,l:'His mother ate two bowls of my curry. Two!',c:'That was February, at the end. His mum came to dinner!',q:'What did you cook?',w:'cook curry fish dinner food make rice vegetable mother mum meat',s:['I cooked a curry for his mother.','I made a curry because his mother came to dinner.'],j:'because',r:'You cooked, and everybody lived!',f:['Did his mum like it?','like love two bowl eat more smile happy say','She ate two bowls of it!']},
 {id:'m2-clothes-2',d:230,l:'Payday! I bought the red bag with my own money.',c:'That was the end of February, when you got your money.',q:'Why was that bag so important?',w:'bag buy money own pay work first save red want',s:['I bought the red bag with my own money.','After I got paid, I bought the red bag.'],j:'after',r:'I want my own money, too. For sweets.',f:['Was it expensive?','expensive cheap money dollar much cost proud','It was expensive, but I was proud.']},
 {id:'m3-fountain',d:304,l:'I met Finn five minutes ago. Now I have my own song!',c:'That was March, in the big square, before you were in the film.',q:'What did the man with the guitar do?',w:'sing song play guitar music name finn me funny',s:['He made a song about me.','While he was singing my name, I was laughing.'],j:'while',r:'I want a song about me. A loud one!',f:['Did you give him any money?','give money coin hat two some','I gave him two coins.']},
 {id:'m3-set-2',d:312,l:'Forty people looked at me. All my words ran away.',c:'That was March, on your first big day in the film.',q:'What went wrong?',w:'forget word line scared nervous camera film people say afraid remember',s:['I forgot all my words.','When I saw the camera, I forgot my words.'],j:'when',r:'I forget my words, too, when my teacher looks at me.',f:['Were you scared?','scared nervous very people afraid hand shake','I was very scared.']},
 {id:'m3-terminus-2',d:320,l:'Forty soldiers followed me across the square. One of them is mine!',c:'That was March, a week before the end of the film.',q:'Where did all those soldiers go?',w:'follow walk square film city gate go me forty behind bus lead take',s:['They followed me across the square.','They followed me because I had the yellow flag.'],j:'because',r:"Forty soldiers did what you said? I'm one boy, and I don't.",f:['Which one was Daniel?','third number three behind tall first short front funny last','He was number three.']},
 {id:'m3-set-4',d:329,l:'I said all ten lines. All ten!',c:'That was the end of March. You called me at midnight and shouted!',q:'Why was everybody so happy?',w:'finish say line ten film all remember word last good end',s:['I said all ten lines, and the film was finished.','They were happy because I said all ten lines.'],j:'because',r:'Your ten lines! I still know them. I heard them all month.',f:['Did you cry?','cry little happy laugh smile tear','I cried a little.']},
 {id:'m4-picnic',d:404,l:'The sky is full of kites. I miss my brother.',c:'That was April, in spring, when the wind was good.',q:'So many kites! Did you fly one?',w:'kite fly mine my make buy sky brother miss think you wind high',s:['I flew a kite, and I thought about you.','While I was flying the kite, I missed you.'],j:'while',r:'You did? Ha. I mean, good.',f:['How high did it go?','high tree sky up very fall cloud bird tower','It went higher than the trees.']},
 {id:'m4-dogs-2',d:425,l:'He is a bad soldier. He is very good at falling.',c:'That was April, after the kites and before the river.',q:'Why was Daniel on the ground?',w:'fall horse bad ride off soldier jump funny laugh tired sit',s:['He fell off the horse, but he was fine.','He fell when the horse looked at him.'],j:'when',r:'I like him. He falls like me.',f:['Was the horse okay?','horse fine okay laugh good happy eat','The horse was fine.']},
 {id:'m4-eve-30',d:430,l:'He is wet. He is not dead!',c:'That was the last night of April. You said good night from a boat!',q:'Why was he so wet?',w:'river water fall jump swim wet boat rain help pull',s:['He jumped into the river, and we helped him.','He was wet because he jumped into the river.'],j:'because',r:"At night? In his clothes? I'm telling Mum.",f:['Were you scared?','scared very cry afraid lose happy smile','I was scared, but then he smiled.']},
 {id:'m5-boat',d:501,l:'The whole bridge says hello! I like this city.',c:'That was the first of May. You came to the city on the river!',q:'What did all those people do?',w:'wave people say hello bridge city boat look shout hundred stand',s:['The whole bridge waved at us.','When our boat came, the whole bridge waved.'],j:'when',r:'Nobody waves when I come home from school.',f:['Did you wave back?','wave both hand shout hello arm say','We waved with both arms.']},
 {id:'m5-hat',d:524,l:"He can't see, but he really likes it!",c:'That was May, two days before the pizza.',q:'Why did he have a hat like that?',w:'hat sun big buy gift present head like funny hot see give',s:['I bought him a hat, but it was too big.','I bought him a hat because the sun was so hot.'],j:'because',r:'He looks like a mushroom!',f:['Did he like it?','like love say wear see really happy',"He loved it, but he couldn't see."]},
 {id:'m5-pizza',d:526,l:'Everyone likes pizza. Everyone!',c:'Pizza! That was May, near the end. I read it, and I was so hungry.',q:'What did the camel do?',w:'eat camel pizza cheese steal take bite like mouth',s:['The camel ate some of my pizza.','While I was talking, the camel ate my pizza.'],j:'while',r:'Best animal in the world. I want one.',f:['Who made the pizza?','make me we friend together cook daniel i he','I made it with a friend.']},
 {id:'m5-sing',d:527,l:"It's not beautiful, but I can't stop!",c:'That was May, one day after the pizza.',q:'What did people do when you sang?',w:'like clap laugh people song sing dog daniel dance nobody ear love',s:['Daniel clapped, and we all laughed.','When I sang, Daniel clapped, and a dog sang, too.'],j:'when',r:'One man put his hands on his ears. Look!',f:['What was the song about?','song sing love old about my funny home cat','It was about my home.']},
 {id:'m6-station',d:601,l:"My bag is gone. Dad's photo is in it!",c:"That was the first of June. You didn't send me a joke that day.",q:'What happened to your bag?',w:'bag steal take lose man boy gone photo station run somebody someone find',s:['Somebody took my bag at the station.','While I was reading the board, somebody took my bag.'],j:'while',r:'But you got it back! I remember. I jumped on the bed.',f:['What was in it?','photo dad money book phone clothes everything',"Dad's photo was in it."]},
 {id:'m6-taxi',d:604,l:"Ah Fu knows every road in this city. Daniel doesn't know one!",c:'That was June, when you were new in Shanghai.',q:'Where did that man take you?',w:'take city street home hotel road drive run everywhere river room shop work',s:['He took me to every street in the city.','After he took me home, he drank a lot of tea.'],j:'after',r:'No engine! Just legs!',f:['Did you pay him?','pay money coin tea give','I paid him, and I gave him some tea.']},
 {id:'m6-sun',d:606,l:'Everyone here is lost, and they all ask me. I love this job!',c:'That was June, too, just after you found a job in Shanghai.',q:'What did they ask you?',w:'ask where shop lift floor toilet find shoe way go hat',s:['They asked me the way to the lift.','They asked me the way because they were lost.'],j:'because',r:'You got lost in our kitchen once.',f:['Did you know the answer?','know always answer guess point sometimes',"I didn't know, so I guessed."]},
 {id:'m6-eve-30',d:630,l:'Goodbye, Shanghai. You are so beautiful tonight.',c:'That was the last night of June. You left the big city.',q:'Where did you go that night?',w:'go leave boat ship home island away hotel sea sail shanghai',s:['We left Shanghai on a big ship.','Before we left, we looked at all the lights.'],j:'before',r:"So many lights! I'd never go to sleep.",f:['Who were the children?','child friend street attic family boy girl live they','They were our friends.']},
 {id:'m7-eve-5',d:705,l:"Today is a holiday. It's the first one in his life.",c:'That was July, on the island, in the first week of summer.',q:'What did Daniel do all day?',w:'sleep nothing beach sun eat sand rest lie holiday tired',s:['He slept on the beach all day.','He slept because he was very tired.'],j:'because',r:"That's my dream job.",f:['And what did you do?','listen shell sea swim eat sit read fruit beach hear','I listened to the sea in a shell.']},
 {id:'m7-eve-26',d:726,l:"We're not going in. And now nobody is!",c:'That was July, four days before the ferry.',q:'Why were you all out in the rain?',w:'rain umbrella wait stand hotel save beach together friend close pier help stay',s:['We stood there together for our friends.','We stayed because our friends were there.'],j:'because',r:'Six people and four umbrellas. You needed me for the maths.',f:['Did you get wet?','wet very shoe hair everything water','My shoes were full of water.']},
 {id:'m7-eve-30',d:730,l:"One seat, and it's mine. Seven o'clock, Daniel. Every night!",c:'That was the end of July. He stayed, and you went.',q:"Why didn't he go with you?",w:'work stay seat one ticket boat ferry later job full',s:['There was only one seat on the ferry.','He stayed because there was only one seat.'],j:'because',r:'You can always have my seat.',f:['Did you wave?','wave until long hand cry see goodbye',"I waved until I couldn't see him."]},
 {id:'m8-dock',d:801,l:"It's seven o'clock, and I'm here.",c:'That was the first of August, one day after the ferry.',q:'Who did you wait for?',w:'wait daniel boat him seven ferry come nobody he',s:["I waited for Daniel, but he didn't come.",'I waited for Daniel after I got off the ferry.'],j:'after',r:'I waited six minutes for you at the bus stop. It was terrible.',f:['Were you sad?','sad little alone worried hope cry tired','I was a little sad.']},
 {id:'m8-phone-2',d:815,l:'He always picks up.',c:"That was August, in the middle, when you couldn't see him.",q:'Who did you call?',w:'call daniel talk phone night him every voice he',s:['I called Daniel every night.','Before I went to bed, I always called Daniel.'],j:'before',r:'You called me, too. You talked about him.',f:['What did he say?','say tell miss love night soon hello come','He said he missed me.']},
 {id:'m8-dock-3',d:830,l:"Good morning, Daniel! You're half a year late.",c:'That was the end of August, after all the phone calls.',q:'Why was he so late?',w:'boat late build sea sail storm slow small far long wind',s:['His boat was small and very slow.','He was late because his boat was so slow.'],j:'because',r:'He looks like a pirate. A nice one.',f:['What did you say to him?','say late hello morning hug nothing cry you',"I said good morning. He was only half a year late!"]},
 {id:'m9-knee',d:912,l:'I carried her. I carried me.',c:'That was September, in autumn, when the oranges were ready.',q:'Why did you carry that girl?',w:'fall hurt knee cut leg cry help clinic carry girl kite blood walk',s:['She fell and hurt her knee, so I carried her.','I carried her because she hurt her knee.'],j:'because',r:"That's funny. She looks just like you.",f:['Was she brave?','brave cry stop laugh little very','She cried, but she was very brave.']},
 {id:'m10-hall',d:1015,l:'A king asked me a question, and he waited for my answer.',c:'A king! That was October, before the snow.',q:'What did the king want?',w:'ask question ring country name think answer war home me talk hear know advice',s:['He asked me a hard question.','When he asked me a question, I told him the truth.'],j:'when',r:'Nobody at my school believes me about the king.',f:['Were you polite?','polite very bow say please thank try',"I tried, but my knees hurt."]},
 {id:'m11-platform',d:1101,l:'This is where every line ends.',c:'Snow! That was the first of November, at the last station.',q:'Where was everybody?',w:'nobody night station train snow cold empty late alone sleep inside',s:['It was late, and nobody was there.','After the train stopped, we were alone in the snow.'],j:'after',r:"He's got white shoes on! In the snow!",f:['Were you cold?','cold scarf coat warm hand hold very','It was cold, but Daniel held my hand.']},
 {id:'m11-eve-20',d:1120,l:'He was taken out for airing.',c:'That was November, at the party in the big hotel.',q:'What kind of party was that?',w:'dance hotel music fun astronaut knight people strange night play funny',s:['It was a strange party, and we danced all night.','While the music was playing, we danced.'],j:'while',r:"There's an astronaut. Why is nobody looking at the astronaut?",f:['Did Daniel dance well?','dance well foot feet bad good step try','He danced on my feet.']},
 {id:'m11-eve-28',d:1128,l:'He is not luggage. He is with me.',c:'That was the end of November, two days before you left the hotel.',q:'Why was Daniel with the suitcases?',w:'luggage suitcase hotel think tired sit cart bag people mistake manager',s:['They thought he was a suitcase.','He sat there because they thought he was a suitcase.'],j:'because',r:'I want to ride on that thing!',f:['What did you tell them?','tell say he with me daniel boyfriend',"I told them, he's with me."]},
 {id:'m12-bus',d:1201,l:"We're home.",c:'That was the first of December. You came home!',q:'How did you feel?',w:'happy tired home cold cry glad good snow warm',s:['I was so happy, and I cried a little.','When I saw our street, I was so happy.'],j:'when',r:'I counted the days. Then I lost count, so I started again.',f:['What did you do first?','sleep eat tea bed home hug cat open drink shower','We drank tea, and then we slept.']},
 {id:'m12-hill',d:1228,from:28,l:'It still flies.',c:"That was this week! That's my hat.",q:'Who flew it best?',w:'fly kite me you daniel dad high wind hold',s:['You flew it, and Daniel held the string.','After the wind came, you flew the kite so well.'],j:'after',r:'Me! It was me. Good. Write it down.',f:['Did Dad fly it like that, too?','dad fly hold same high just run laugh','He held it just like that.']}
];
PH.forEach((p,i)=>{p.i=i;p.m=Math.floor(p.d/100);p.w=p.w.split(' ');p.f=[p.f[0],p.f[1].split(' '),p.f[2]];});
const BY={};PH.forEach(p=>{BY[p.id]=p;});
/* the page of a month she has not told about yet */
const MAIN=['','eve-22','m2-home','m3-set-4','m4-eve-30','m5-boat','m6-eve-30','m7-eve-30','m8-dock-3','m9-knee','m10-hall','m11-eve-28','m12-bus'];
const ALIKE=[['eve-12','eve-22'],['m4-eve-30','m5-boat'],['m7-eve-30','m8-dock'],['m11-platform','m12-bus'],['m8-dock','m8-dock-3'],['m3-terminus-2','m4-dogs-2'],['m2-fishmarket','m2-court'],['m5-pizza','m5-hat']];

/* ---------- what is said ---------- */
const INTRO=['Eric put his tea on the box. Then the tea was in the box!','Now all your photos are wet. Can we hang them up, in the right order?'],HANG=['Which one was first? Hang it on the left.','Then what happened?','And then?','What was after that?','Where does this one go?'],
 HERE='This one goes here. Look.',MINE="I'll do one!",DONE="That's your whole year on one string!",DRY="They're dry. Now tell me about them. I'll put them in the album.",NOVERB='But that was months ago! What happened then?',SHORT='Tell me more! I want the whole story.',OFF='Hmm. Look at the photo again. What happened there?',IDK="That's okay. Just say who was there, and what you did.",
 USE='The page has a word on it. Can you use it?',OLD="Never mind. I've got your old message. I'll put that on the page.",MORE='Say a little more!',ONEMORE="There's one more, under all the others. This one isn't wet.",FIRSTPAGE='It goes on the first page.',WRITE='Do you want to write something there? I won\'t look.',TURN='Now you turn the pages. Slowly!',EMPTY='This page is empty.',NEXT="That's next year.",AGAIN='Do you want to look at the album first, or hang up some more photos?';

/* ---------- her words ---------- */
const FT=()=>global.FreeTalk,norm=s=>' '+String(s||'').toLowerCase().replace(/[\u2018\u2019]/g,"'").replace(/[^a-z0-9' ]+/g,' ').replace(/ +/g,' ').trim()+' ';
/* a sentence as it is written on a page */
function tidy(s){s=String(s||'').replace(/\s+/g,' ').trim().replace(/\bi\b(?!\.)/g,'I');if(!s)return '';s=s.charAt(0).toUpperCase()+s.slice(1);return /[.!?]$/.test(s)?s:s+'.';}
/* -> {ok, why, slip}; more: his second question, where a few words are an answer; join: the word on the page */
function judge(s,p,o){o=o||{};const n=norm(s).trim().split(' ').filter(Boolean).length,f=FT(),r=o.more?f.judge(s,{verb:'any',words:p.f[1],min:2}):f.judge(s,{verb:'past',words:p.w,min:4}),told=f.judge(s,{verb:'past',words:[],min:o.tries?3:4}),join=()=>o.join&&!o.tries&&norm(s).indexOf(' '+o.join+' ')<0?{ok:false,why:'join'}:null;
 if(!n)return {ok:false,why:'empty'};
 if(r.dodge)return o.tries||o.more?{ok:true,why:r.dodge,slip:null}:{ok:false,why:'idk'};
 if(!r.ok){if(o.more){if(o.tries||n>=2&&r.why!=='short')return {ok:true,why:'ok',slip:r.slip};return {ok:false,why:'more'};}
  /* the photo can hold more than this file knows: a whole sentence in the past is a right answer, a short one the second time */
  if(told.ok&&!told.dodge&&(o.tries||n>=6))return join()||{ok:true,why:'ok',slip:told.slip};if(o.tries&&n>=2&&told.why==='short')return {ok:true,why:'ok',slip:null};
  return {ok:false,why:r.why};}
 /* no past in it at all, and nothing that shows how to mend it: he asks once more */
 if(!o.more&&told.why==='noverb'&&!r.slip&&!o.tries)return {ok:false,why:'noverb'};
 return join()||{ok:true,why:'ok',slip:r.slip};}
/* the one slip, mended in her own sentence: [text, from, to] */
function mend(s,slip){if(!slip||!slip.was||!slip.should)return [s,-1,-1];const re=new RegExp('(^|[^A-Za-z])('+slip.was.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/'/g,"['\u2019]").replace(/ /g,'\\s+')+')(?![A-Za-z])','i'),m=re.exec(s);if(!m)return [s,-1,-1];const a=m.index+m[1].length,put=a===0?slip.should.charAt(0).toUpperCase()+slip.should.slice(1):slip.should;return [s.slice(0,a)+put+s.slice(a+m[2].length),a,a+put.length];}

/* ---------- the save ---------- */
let MEM={told:{},dad:''};   /* the practice page has no save */
function book(){try{const s=global.ET&&ET.S&&ET.S();if(s){if(!s.album||typeof s.album!=='object')s.album={told:{},dad:''};if(!s.album.told)s.album.told={};return s.album;}}catch(e){}return MEM;}
function keep(){try{if(global.ET&&ET.save)ET.save();}catch(e){}}
const day=()=>{try{const s=global.ET&&ET.S&&ET.S(),l=(global.DATA||{}).LEVEL||{};return s&&l.freeTalk?+s.day||31:31;}catch(e){return 31;}};
const open1=p=>!p.from||day()>=p.from;
/* the pages: Dad first, then the year. extra: photos of this round (they are in the album, too) */
function pages(b,extra){const o=[{dad:true,t:b.dad||''}];for(let m=1;m<=12;m++){let l=PH.filter(p=>p.m===m&&open1(p)&&b.told[p.id]&&b.told[p.id].t);if(!l.length)l=(extra||[]).filter(p=>p.m===m).slice(0,1);if(!l.length)l=[BY[MAIN[m]]];l.sort((x,y)=>x.d-y.d).forEach(p=>o.push({p,t:(b.told[p.id]||{}).t||''}));}o.push({next:true});return o;}

/* ---------- the song: one bar for a page (an old tune everybody sings at New Year) ---------- */
const N={C:261.6,D:293.7,F:349.2,G:392,A:440,c:523.3,d:587.3,f:698.5},SONG=['C1','F1.5 F.5 F1 A1','G1.5 F.5 G1 A1','F1.5 F.5 A1 c1','d3 d1','c1.5 A.5 A1 F1','G1.5 F.5 G1 A1','F1.5 D.5 D1 C1','F3 d1','c1.5 A.5 A1 F1','G1.5 F.5 G1 d1','c1.5 A.5 A1 c1','d3 f1','c1.5 A.5 A1 F1','G1.5 F.5 G1 A1','F1.5 D.5 D1 C1','F4'];
function bars(a,b,rt){if(!rt||rt.opts.silent)return;let t=0.12;const q=0.36/Math.max(1,rt.timeScale);for(let i=a;i<b;i++)(SONG[i]||'').split(' ').forEach(x=>{if(!x)return;const f=N[x[0]]*2,d=parseFloat(x.slice(1));Sound.tone(f,0.9+d*0.25,'sine',0.055,null,t);Sound.tone(f*2,0.5,'sine',0.018,null,t);if(d>=1.5)Sound.tone(f/2,1.1,'triangle',0.02,null,t);t+=d*q;});}

/* ---------- pictures ---------- */
/* a photo at the size it is shown, made once: drawing 1280 wide paintings every frame is slow on a phone */
const TH={};let thN=0;
function thumb(src,w,h,Sc,box){const key=src+'|'+Math.round(w)+'|'+Math.round(h)+'|'+Sc,o=TH[key];if(o)return o;const im=pic(src);if(!im)return null;if(++thN>70){Object.keys(TH).forEach(k=>delete TH[k]);thN=0;}
 const cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(w*Sc));cv.height=Math.max(1,Math.round(h*Sc));const q=cv.getContext('2d');q.imageSmoothingEnabled=true;q.imageSmoothingQuality='high';if(box)q.drawImage(im,box[0],box[1],box[2],box[3],0,0,cv.width,cv.height);else q.drawImage(im,0,0,cv.width,cv.height);return TH[key]=cv;}
function put(c,src,x,y,w,h,Sc,box){const t=thumb(src,w,h,Sc,box);if(t){c.imageSmoothingEnabled=true;c.drawImage(t,x,y,w,h);c.imageSmoothingEnabled=false;return true;}R(c,x,y,w,h,'#c9b48e');return false;}
/* a printed photo, its middle at x, y. o: {w (of the picture), foot (room for the month), label, wet, shade, box, src} */
function photo(c,p,x,y,o,Sc){const w=o.w,h=Math.round(w*(o.box?o.box[3]/o.box[2]:9/16)),b=o.b||4,f=o.foot||b,X=-w/2-b,Y=-(h+b+f)/2;c.save();c.translate(x,y);if(o.r)c.rotate(o.r);if(o.shade!==0){c.globalAlpha=0.3;R(c,X+2,Y+(o.shade||4),w+2*b,h+b+f,'#140a06');c.globalAlpha=1;}
 R(c,X-1,Y-1,w+2*b+2,h+b+f+2,INK);R(c,X,Y,w+2*b,h+b+f,o.wet?'#efe0bd':CREAM);put(c,o.src||SN+p.id+'.jpg',X+b,Y+b,w,h,Sc,o.box);
 if(o.wet>0){c.globalAlpha=0.55*o.wet;const s=p.i*37%97;c.strokeStyle='#7a4a1c';c.lineWidth=3;c.beginPath();c.arc(X+b+w*(0.3+s/220),Y+b+h*0.5,h*0.34,0.4,5.9);c.stroke();c.lineWidth=1;c.globalAlpha=0.3*o.wet;R(c,X+b+w*0.62,Y+b,w*0.38,h*0.42,'#8a5520');R(c,X+b+w*0.7,Y+b+h*0.42,w*0.2,h*0.16,'#8a5520');c.globalAlpha=1;}
 if(o.label)text(c,o.label,0,Y+b+h+f/2,15,'#6b3a1c','center','J');c.restore();}
const MOT={snow:['..#..','#.#.#','.###.','#.#.#','..#..'],bloom:['.#.#.','#####','.#o#.','#####','.#.#.'],sun:['#.#.#','.ooo.','#ooo#','.ooo.','#.#.#'],leaf:['..#..','.###.','#####','.###.','..#..']},MCOL={snow:['#7f9cc4','#fff'],bloom:['#e58fa8','#ffd166'],sun:['#e9a13a','#ffd166'],leaf:['#c8642a','#ffb067']};
function motif(c,m,x,y,z){const k=m===12||m<3?'snow':m<6?'bloom':m<9?'sun':'leaf';MOT[k].forEach((r,j)=>{for(let i=0;i<5;i++)if(r[i]!=='.')R(c,x+i*z,y+j*z,z,z,MCOL[k][r[i]==='o'?1:0]);});}
/* words in a box: [{s, x, y, a (its first letter in the text)}], and the size that fits */
function wrap(c,s,w,h,fs,min){for(;;fs--){const lh=Math.round(fs*1.32),o=[],sp=textW(c,'n n',fs)-textW(c,'nn',fs);let x=0,y=0,re=/\S+/g,m;while((m=re.exec(s))){const q=textW(c,m[0],fs);if(x&&x+q>w){x=0;y+=lh;}o.push({s:m[0],x,y,a:m.index});x+=q+sp;}if(y+lh<=h||fs<=(min||13))return {l:o,fs,lh,h:y+lh};}}

MG.titles.album='The Year Album';
MG.register('album',function(){
 const g={view:{minH:288},rulebook:true,controls:'tap',clock:[0,85,80,75],cfg:{warm:1,rush:6},minWords:6,maxWords:10,title:'THE YEAR ALBUM',capX:380,outro:true,typing:true,voice:'laowu',card:{host:'Lao Wu',face:FACE,goal:'Put the photos of your year in order, and tell me what happened.'}};
 g.countPic=(c,x,y)=>{R(c,x,y+3,18,15,INK);R(c,x+1,y+4,16,13,CREAM);R(c,x+3,y+6,12,7,'#7fb3d8');R(c,x+3,y+10,12,3,'#6fa85a');};
 g.makeWords=function(list,ctx,o){this.level=Math.max(1,Math.min(3,(o&&o.level)|0||1));this.nHang=this.level>2?6:5;this.nTell=this.level>2?4:3;this.cfg={warm:1,rush:this.nHang+this.nTell-2};return S.take(list,ctx,{n:8,month:12}).map(w=>Object.assign(w,{isNew:false}));};
 g.init=function(rt){this.rt=rt;this.sid=(this.sid|0)+1;this.ph='';this.tq=[];this.said=0;this.wait=0;this.note=HANG[0];this.who='laowu';this.line=[];this.rug=[];this.held=null;this.gap=-1;this.fin=new S.Finger(this);this.idle=0;this.txt='';this.page=null;this.tell=[];this.k=0;this.showing=null;this.stamps=[];this.wet=0;this.b=rt.isAuto()||rt.opts.autoplay?JSON.parse(JSON.stringify(book())):book();this.view1=!!(this.ctx1=rt.ctx||{}).album;
  this.deal();S.preload([BG,DAD,FACE]);this.photos.forEach(p=>pic(SN+p.id+'.jpg'));this.onView(rt.vw);
  if(!this.layer){const me=this;this.layer={update(){},draw(c){if(me.showing)me.drawShow(c,me.rt.t);}};}if(rt.parts.indexOf(this.layer)<0)rt.parts.push(this.layer);};
 /* which photos: level 1 one from every two months, 2 from anywhere, 3 with pairs that look alike. New ones first */
 g.deal=function(){const b=this.b,n=this.nHang+1,ok=PH.filter(open1),rank=l=>shuffle(l.slice()).sort((x,y)=>(b.told[x.id]?1:0)-(b.told[y.id]?1:0)),o=[];const add=p=>{if(p&&o.indexOf(p)<0&&o.length<n)o.push(p);};
  if(this.level===1)[1,3,5,7,9,11].forEach(m=>add(rank(ok.filter(p=>p.m===m||p.m===m+1))[0]));
  else if(this.level===2){const seen={};rank(ok).forEach(p=>{if((seen[p.m]|0)<1&&o.length<n-1){seen[p.m]=1;add(p);}});add(rank(ok.filter(p=>seen[p.m]&&o.indexOf(p)<0))[0]);}
  else shuffle(ALIKE.slice()).slice(0,2).forEach(q=>q.forEach(id=>add(BY[id])));
  rank(ok).forEach(p=>add(p));this.photos=o.map(p=>({p,x:0,y:0,r:0,wet:1}));this.photos.forEach(q=>{q.id=q.p.id;});};
 g.onView=function(v){const fl=Math.round(v.H-v.bot),strip=(global.innerHeight<=340?68:74)/v.u;this.H=v.H;this.fl=fl;this.top=40+v.top;this.sb=Math.round(fl-strip-4);const n=this.nHang+1;this.step0=Math.min(102,Math.floor(626/n));this.hw=this.step0-10;this.hh=Math.round(this.hw*9/16);this.foot=17;this.lineY=this.top+3;this.lineB=this.lineY+10+this.hh+this.foot+6;
  this.bar={x:6,y:fl-54,w:628,h:50};const a0=this.lineB+4,a1=this.bar.y-6,area=a1-a0,two=area>150;this.rw=Math.round(Math.min(150,(two?Math.min(96,(area-26)/2):Math.min(90,area*0.66))*16/9));const rh=this.rw*9/16+8;
  this.spots=[];const m=this.rugN||this.nHang;for(let i=0;i<m;i++){if(two)this.spots.push([118+(i%3)*202+(i>2?(m-3<3?60:0):0),a0+rh/2+3+(i>2?area-rh-6:0)]);else{const w=(620-this.rw-10)/(m-1||1);this.spots.push([12+this.rw/2+i*w,a0+rh/2+(i%2?area-rh:0)]);}}
  this.rug.forEach(q=>{if(q!==this.held&&!q.fly)this.home(q);});
  const h1=Math.min(270,this.sb-this.top-8),h2=Math.min(350,fl-14-v.top);this.bk={x:22,y:Math.round(this.top+4+(this.sb-this.top-8-h1)*0.4),w:596,h:h1};this.sbk={x:14,y:Math.round(8+v.top+(fl-14-v.top-h2)/2),w:612,h:h2};this.spine=320;};
 g.home=function(q){const s=this.spots[q.spot%this.spots.length];q.tx=s[0];q.ty=s[1];q.tr=((q.spot*37%11)-5)*0.018;};
 g.slotX=function(i,n){return 320+(i-(n-1)/2)*this.step0;};
 g.sag=function(x){const k=(x-320)/330;return this.lineY+7*(1-k*k);};
 g.begin=function(){const rt=this.rt;if(this.view1){this.showing=null;this.openShow('view');return;}
  /* she can look at it again, before any photo */
  if(!rt.auto&&Object.keys(this.b.told).length&&rt.round<2){this.ph='menu';this.w=14;this.say('laowu',AGAIN);return;}this.start();};
 g.start=function(){this.photos.forEach((q,i)=>{q.spot=0;q.on=false;q.wet=1;q.x=575;q.y=this.fl-90;q.r=0.2;});this.rug=shuffle(this.photos.slice());const demo=this.rt.dir.q[0]&&this.rt.dir.q[0].demo;Sound.place();
  if(!demo){const q=this.rug.shift();this.line=[q];q.on=true;q.wet=0.9;}this.rugN=this.rug.length;this.onView(this.rt.vw);this.rug.forEach((q,i)=>{q.spot=i;this.home(q);});this.talk([['laowu',INTRO[0]],['laowu',INTRO[1]]],()=>this.nextHang());};

 /* ---------- talking ---------- */
 g.talk=function(list,then){this.tq=list.slice();this.then=then;this.ph='lines';this.nextTalk();};
 g.nextTalk=function(){const rt=this.rt,l=this.tq.shift();if(rt.dead)return;if(!l||rt.failed){const f=this.then;this.then=null;if(f&&!rt.failed)f();return;}this.say(l[0],l[1]);};
 g.say=function(v,s){this.note=s;this.who=v;this.said=0;this.wait=(0.8+s.length*0.05)/Math.max(0.85,Math.min(1.4,this.rt.speed()));S.speak(this.rt,[[v,s]]);};

 /* ---------- 1. the string ---------- */
 g.nextHang=function(){const rt=this.rt;if(rt.dead||rt.failed)return;if(!this.rug.length){this.hung();return;}const t=rt.nextTurn();if(!t){this.hung();return;}t.clock=null;this.ph='hang';this.idle=0;this.cur=null;this.gap=-1;this.w=rt.isAuto()?0.9:0;this.note=HANG[Math.min(HANG.length-1,this.line.length)];this.who='';if(t.demo){this.note='Pick up a photo, and hang it on the string.';}};
 g.rightAt=function(q){let i=0;while(i<this.line.length&&this.line[i].p.d<q.p.d)i++;return i;};
 g.gapAt=function(x){let i=0;const n=this.line.length;while(i<n&&this.slotX(i,n)<x)i++;return i;};
 g.rugAt=function(x,y){for(let i=this.rug.length-1;i>=0;i--){const q=this.rug[i];if(Math.abs(x-q.x)<=this.rw/2+5&&Math.abs(y-q.y)<=this.rw*9/32+7)return q;}return null;};
 g.lift=function(q){this.held=q;q.sel=false;this.rug=this.rug.filter(z=>z!==q).concat([q]);this.idle=0;Sound.pick();if(this.cur!==q){this.cur=q;}};
 g.letHome=function(q){this.home(q);q.sel=false;};
 g.place=function(q,i){const rt=this.rt,t=rt.turn;this.held=null;this.sel=null;this.gap=-1;if(this.ph!=='hang'||!t||t.done)return;
  if(i===this.rightAt(q)){this.hangIt(q,i,true);return;}
  /* the wrong place: the peg lets go */
  q.miss=(q.miss|0)+1;q.shake=0.6;Sound.boing();rt.slip();if(q.miss<2){this.letHome(q);this.cur=q;this.say('laowu',q.p.c);this.hot=q;return;}
  rt.fxWrong(q.x,q.y+10);rt.markMiss();if(rt.failed){this.over();return;}this.say('laowu',HERE);this.hangIt(q,this.rightAt(q),false);};
 g.hangIt=function(q,i,good){const rt=this.rt,t=rt.turn;this.rug=this.rug.filter(z=>z!==q);this.line.splice(i,0,q);q.on=true;q.sway=1;q.dry=0.01;this.hot=null;const x=this.slotX(i,this.line.length);Sound.tone(1400,0.05,'square',0.05);Sound.tone(900,0.06,'square',0.04,null,0.06);
  if(good){rt.fxRight(x,this.lineY+this.hh+20);}rt.endTurn(t);this.ph='wait';this.w=good?0.75:2.2;};
 /* she is thinking for a long time: he takes one */
 g.helps=function(){const q=this.cur&&this.rug.indexOf(this.cur)>=0?this.cur:this.rug[0];this.held=null;this.sel=null;if(!q)return;this.rt.slip();this.say('laowu',MINE);this.hangIt(q,this.rightAt(q),false);};
 g.hung=function(){this.held=null;const n=this.nTell,l=this.line.slice(),fresh=l.filter(q=>!this.b.told[q.id]),pool=shuffle(fresh).concat(shuffle(l.filter(q=>this.b.told[q.id])));this.tell=pool.slice(0,n).sort((a,b)=>a.p.d-b.p.d);this.talk([['laowu',DONE],['laowu',DRY]],()=>{this.bookK=0;this.ph='openBook';this.w=0.7;Sound.place();});};

 /* ---------- 2. what happened ---------- */
 g.nextTell=function(){const rt=this.rt;if(rt.dead||rt.failed)return;const q=this.tell[this.k];if(!q){this.dadPart();return;}const t=rt.nextTurn();if(!t){this.dadPart();return;}this.k++;this.now=q;this.tries=0;this.more=false;this.page={text:'',a:-1,b:-1,t:0,k:0,join:this.level>2?q.p.j:''};this.txt='';this.ph='fly';this.w=0.55;q.gone=0.01;Sound.pick();
  /* the word of this turn: one of hers this month that is in his question or her line, else as it came */
  const id=(q.p.s[1]+' '+q.p.l+' '+q.p.c).toLowerCase().split(/[^a-z']+/).filter(x=>x.length>3).find(x=>S.word(x)&&!rt.dir.met.some(m=>m.id===S.word(x).id)),o=id&&S.word(id);if(o){const i=rt.dir.met.indexOf(t.word),z=Object.assign({},o,o.pic===true?{}:{draw:S.hearIcon});if(i>=0)rt.dir.met[i]=z;t.word=z;}};
 g.ask=function(keepText){const rt=this.rt,p=this.now.p,id=++this.sid,au=rt.isAuto(),more=this.more,join=this.page.join&&!more?this.page.join:'';this.ph='read';this.idle=0;this.txt=keepText||'';
  const good=more?p.f[2]:p.s[join?1:0],bad=au&&!this.tries&&Math.random()<rt.err;
  FT().ask({parent:rt.cv.parentNode||document.body,question:more?p.f[0]:p.q,placeholder:join?'Use "'+join+'" in your sentence':'What happened? Write or say it',samples:[good],auto:au?(bad?(more?'Hmm.':'It is a photo.'):good):false,speed:rt.timeScale,onHint:()=>this.hinted(),onHear:()=>this.onHear(),onText:s=>{this.idle=0;this.txt=s;}}).then(r=>{if(this.sid===id&&!rt.dead&&r.how!=='closed')this.got(r.text);});
  if(keepText){const inp=document.querySelector('.ft-strip input');if(inp){inp.value=keepText;inp.dispatchEvent(new Event('input',{bubbles:true}));inp.selectionStart=inp.selectionEnd=keepText.length;}}};
 g.hinted=function(){const rt=this.rt;if(rt.turn&&!rt.turn.hint){rt.turn.hint=true;rt.ctx.hints=(rt.ctx.hints|0)+1;Sound.pop();}};
 g.onHint=function(){if(this.ph==='read'){this.hinted();if(FT().isOpen())FT().hint();return;}if(this.ph!=='hang'||this.rt.isAuto())return;const q=this.held||this.sel||this.cur&&this.rug.indexOf(this.cur)>=0&&this.cur||this.rug[this.rug.length-1];if(!q)return;this.hinted();this.cur=q;this.hot=q;this.show1=4;this.say('laowu',q.p.c);};
 g.onHear=function(){if(this.ph==='read')this.say('laowu',this.more?this.now.p.f[0]:this.now.p.q);else if(this.note&&this.who==='laowu')this.say('laowu',this.note);};
 g.got=function(s){const rt=this.rt,t=rt.turn,p=this.now.p;if(rt.ending||rt.failed||!t||t.done||this.ph!=='read')return;const r=judge(s,p,{more:this.more,tries:this.tries,join:this.page.join});
  if(!r.ok){this.missed(r.why,s);return;}
  if(r.why==='idk'||r.why==='private'||r.why==='secret'){if(this.more)this.done1();else{this.page.text='';this.oldLine();}return;}
  let q=tidy(s);const m=mend(q,r.slip);q=m[0];if(m[1]>=0)rt.slip();
  if(this.more){this.note='';const had=this.page.text;let z=q.replace(/^(yes|no|yeah|nope|oh)\b[,.!]?\s*/i,'');const cut=q.length-z.length;z=tidy(z);if(norm(z).trim().split(' ').length>=3&&(had+' '+z).length<190){this.page.text=had+' '+z;this.page.from=had.length+1;if(m[1]>=0&&m[1]>=cut){this.page.a=had.length+1+m[1]-cut;this.page.b=this.page.a+m[2]-m[1];}else this.page.a=-1;}}
  else{this.page.text=q.slice(0,170);this.page.a=m[1];this.page.b=m[2];this.page.from=0;}
  this.page.t=0;this.txt='';Sound.right(3);rt.fxAt={x:500,y:this.bk.y+40};this.b.told[p.id]={t:this.page.text};if(!rt.auto)keep();
  if(r.slip&&r.slip.say&&m[1]>=0){this.ph='back';this.say('laowu',r.slip.say);}else this.done1();};
 g.missed=function(why,s){const rt=this.rt,t=rt.turn;this.tries++;Sound.wrong();rt.slip();this.page.shake=0.4;if(this.tries<2&&why!=='time'){this.say('laowu',{noverb:NOVERB,short:SHORT,offtopic:OFF,idk:IDK,join:USE,more:MORE,empty:SHORT}[why]||OFF);if(t.clock)t.clock.t=Math.max(t.clock.t,t.clock.max*0.5);this.ask(why==='idk'?'':s);return;}
  if(this.more){this.done1();return;}rt.fxWrong(580,this.bk.y+50);rt.markMiss(t);if(rt.failed){this.over();return;}this.oldLine();};
 /* no story this time: the line she said that day stands on the page */
 g.oldLine=function(){this.page.text=this.now.p.l;this.page.old=true;this.page.a=-1;this.page.from=0;this.page.t=0;this.txt='';this.ph='old';this.queue=[['laowu',OLD],['nar',this.now.p.l]];this.step1();};
 g.step1=function(){const q=this.queue.shift();if(q){this.say(q[0],q[1]);return;}this.finish1();};
 /* after her sentence: what he says, then (level 2 and 3) one more question */
 g.done1=function(){const p=this.now.p;if(!this.more&&this.level>1&&!this.page.old){this.more=true;this.tries=0;const cl=this.rt.turn.clock;if(cl)cl.t=cl.max*0.8;this.ph='asks';this.queue=[['laowu',p.r]];this.say('laowu',p.r);return;}
  this.queue=this.more?[]:[['laowu',p.r]];this.ph='old';if(!this.queue.length){this.finish1();return;}this.step1();};
 g.finish1=function(){const rt=this.rt;this.ph='stamp';this.w=1.05;this.page.stamp=0.001;Sound.place();Sound.tone(140,0.16,'triangle',0.12,70,0.1);if(!rt.turn.missed)rt.fxRight(560,this.bk.y+this.bk.h-30);rt.endTurn();};
 g.over=function(){this.sid++;try{FT().close();}catch(e){}this.ph='end';this.held=null;};

 /* ---------- 3. Dad's page, and the whole year ---------- */
 g.dadPart=function(){if(this.b.dad||this.rt.failed){this.openShow('end');return;}this.now=null;this.page={dad:true,text:'',a:-1,b:-1,t:9,from:0,k:0};this.dadP={x:320,y:this.fl+80,on:false};this.dadIn=0;this.talk([['laowu',ONEMORE],['nar',FIRSTPAGE]],()=>{this.ph='dadPut';this.w=this.rt.isAuto()?1:9;this.idle=0;});};
 g.dadHome=function(){return {x:this.bk.x+this.bk.w*0.25,y:this.bk.y+this.bk.h/2};};
 g.dadDone=function(){this.held=null;this.dadP.on=true;this.dadP.k=0;Sound.star(0);this.rt.fxHearts(this.dadHome().x,this.dadHome().y-20);this.talk([['laowu',WRITE]],()=>this.dadAsk());};
 g.dadAsk=function(){const rt=this.rt,id=++this.sid;this.ph='dadWrite';this.txt='';FT().ask({parent:rt.cv.parentNode||document.body,question:'',placeholder:'Dad, this year I ...',starters:['Dad, this year I ...','Dad, I wanted to tell you ...','Thank you for ...'],limit:rt.isAuto()?0:120000,auto:rt.isAuto()?'Dad, this year I learned English. I wanted to tell you.':false,speed:rt.timeScale,onText:s=>{this.txt=s;}}).then(r=>{if(this.sid!==id||rt.dead||r.how==='closed')return;this.dadGot(r.text);});};
 g.dadGot=function(s){this.sid++;if(FT().isOpen())FT().close();const q=tidy(s);this.page.text=q;this.page.t=0;this.page.from=0;this.txt='';if(q){this.b.dad=q;if(!this.rt.auto)keep();Sound.star(1);}this.ph='dadEnd';this.w=q?2.4:0.6;};
 g.skipBox=function(){return {x:468,y:this.bk.y+this.bk.h-40,w:138,h:34};};

 g.openShow=function(how){this.how=how;this.sid++;this.held=null;this.pg=pages(this.b,this.line.map(q=>q.p));this.at=-1;this.flip=null;this.ph='show';this.idle=0;this.showT=0;this.showing=true;this.closing=0;this.barN=0;this.spokeAt=-1;this.said2=0;this.pg.slice(0,3).forEach(q=>q.p&&pic(SN+q.p.id+'.jpg'));if(how!=='view')this.say('laowu',TURN);};
 g.turnTo=function(d){if(this.flip||this.ph!=='show')return;const n=this.at+d;if(n<-1||n>=this.pg.length)return;this.flip={d,k:0,go:true};this.idle=0;Sound.tone(500,0.09,'triangle',0.03,180);Sound.tone(260,0.16,'sine',0.02,420,0.06);};
 g.arrive=function(){const q=this.pg[this.at];this.idle=0;this.pageT=0;try{global.Snd&&Snd.stop&&Snd.stop();}catch(e){}this.rt._talk=(this.rt._talk|0)+1;[1,2].forEach(k=>{const z=this.pg[this.at+k];if(z&&z.p)pic(SN+z.p.id+'.jpg');});if(!q)return;
  const to=Math.min(SONG.length,Math.max(this.barN,Math.round((this.at+1)/this.pg.length*SONG.length)));if(this.at===0&&!this.barN)bars(0,Math.max(2,to),this.rt);else bars(this.barN,to,this.rt);this.barN=Math.max(this.barN,this.at===0?2:to);
  if(q.p&&!q.t)this.sayL=1.5;else this.sayL=0;if(q.next){this.ph='last';this.queue=[['laowu',EMPTY],['nar',NEXT]];this.w=1.6;}};

 /* ---------- her hands ---------- */
 g.menuBox=function(i){const w=230,h=Math.min(150,this.bar.y-this.top-20),y=this.top+(this.bar.y-this.top-h)/2;return {id:i?'more':'look',x:i?336:74,y,w,h};};
 g.targets=function(){if(this.ph==='menu')return [this.menuBox(0),this.menuBox(1)];
  if(this.ph==='hang'){if(this.sel){const n=this.line.length,o=[];for(let i=0;i<=n;i++){const x=n?this.slotX(i,n)-this.step0/2:320;o.push({id:'gap'+i,x:x-22,y:this.lineY,w:44,h:this.lineB-this.lineY});}return o;}return this.rug.map(q=>({id:'p-'+q.id,x:q.x-this.rw/2,y:q.y-this.rw*9/32,w:this.rw,h:this.rw*9/16}));}
  if(this.showing&&this.ph==='show')return [{id:'next',x:330,y:50,w:280,h:this.fl-70},{id:'prev',x:30,y:50,w:280,h:this.fl-70}];return [];};
 g.pick=function(id){this.idle=0;if(id==='look'){this.openShow('look');return;}if(id==='more'){this.start();return;}if(id==='next')this.turnTo(1);else if(id==='prev')this.turnTo(-1);
  else if(id.slice(0,3)==='gap'&&this.sel)this.place(this.sel,+id.slice(3));else if(id.slice(0,2)==='p-'){const q=this.rug.find(z=>z.id===id.slice(2));if(q){this.lift(q);this.held=null;this.home(q);this.sel=q;q.sel=true;}}};
 g.onAct=function(){if(this.ph==='show')this.turnTo(1);else if(this.ph==='dadPut')this.dadDone();else this.onTap(0,0);};
 g.onDown=function(x,y){this.idle=0;
  if(this.ph==='hang'){if(this.sel){if(y<this.lineB+16){this.place(this.sel,this.gapAt(x));return true;}this.letHome(this.sel);this.sel=null;}const q=this.rugAt(x,y);if(!q)return false;this.lift(q);this.gx0=x;this.gy0=y;this.gt=0;q.hx=x;q.hy=y;return true;}
  if(this.ph==='dadPut'){const d=this.dadP;if(Math.abs(x-d.x)<110&&Math.abs(y-d.y)<90){this.dadHeld=true;d.hx=x;d.hy=y;return true;}return false;}
  if(this.ph==='show'&&!this.flip){this.pull={x0:x};return true;}return false;};
 g.onMove=function(x,y){this.idle=0;const up=S.holdY();if(this.held){const q=this.held;q.hx=x;q.hy=y;this.gap=y-up<this.lineB+22?this.gapAt(x):-1;return;}
  if(this.dadHeld){this.dadP.hx=x;this.dadP.hy=y;return;}
  if(this.pull&&this.ph==='show'){const dx=this.pull.x0-x,d=dx>0?1:-1,n=this.at+d;if(Math.abs(dx)<7&&!this.flip)return;if(n<-1||n>=this.pg.length){this.flip=null;return;}this.flip={d,k:Math.min(0.96,Math.abs(dx)/330),go:false};}};
 g.onUp=function(x,y,cancel){if(this.held){const q=this.held,tap=Math.hypot(x-this.gx0,y-this.gy0)<9&&this.gt<0.35;this.held=null;if(cancel){this.gap=-1;this.letHome(q);return;}if(tap&&!this.rt.isAuto()){this.home(q);this.sel=q;q.sel=true;this.gap=-1;return;}if(this.gap>=0)this.place(q,this.gap);else this.letHome(q);this.gap=-1;return;}
  if(this.dadHeld){this.dadHeld=false;const h=this.dadHome();if(!cancel&&Math.hypot(this.dadP.x-h.x,this.dadP.y-h.y)<120)this.dadDone();return;}
  if(this.pull){this.pull=null;if(this.flip&&!this.flip.go){if(!cancel&&this.flip.k>0.2){this.flip.go=true;Sound.tone(500,0.09,'triangle',0.03,180);}else this.flip.back=true;}else if(!cancel&&!this.flip)this.turnTo(x<230?-1:1);}};
 g.onTap=function(x,y){if(this.ph==='dadWrite'&&!(FT().isUp())){const b=this.skipBox();if(x>=b.x-4&&x<=b.x+b.w+4&&y>=b.y-4&&y<=b.y+b.h+4){Sound.pop();this.dadGot('');return true;}}
  if((this.ph==='lines'||this.ph==='old'||this.ph==='back'||this.ph==='asks')&&this.said>0.4){this.wait=0;this.rt.talkT=0;try{global.Snd&&Snd.stop&&Snd.stop();}catch(e){}return true;}return false;};

 g.update=function(dt){const rt=this.rt,t=rt.turn,cl=t&&t.clock,quiet=!(rt.talkT>0);this.said+=dt;if(this.fin.busy())this.fin.step(dt);
  for(const q of this.rug)if(q!==this.held){const e=Math.min(1,dt*9);q.x+=(q.tx-q.x)*e;q.y+=(q.ty-q.y)*e;q.r+=((q.tr||0)-q.r)*e;if(q.shake>0)q.shake-=dt;}
  if(this.held){const q=this.held,e=Math.min(1,dt*22);this.gt+=dt;q.x+=(q.hx-q.x)*e;q.y+=(q.hy-S.holdY()-q.y)*e;q.r+=(Math.max(-0.2,Math.min(0.2,(q.hx-q.x)*0.01))-q.r)*Math.min(1,dt*8);}
  {const n=this.line.length+(this.gap>=0?1:0);this.line.forEach((q,i)=>{const j=this.gap>=0&&i>=this.gap?i+1:i,x=this.slotX(j,n),y=this.sag(x)+12+this.hh/2+this.foot/2,e=Math.min(1,dt*10);q.x+=(x-q.x)*e;q.y+=(y-q.y)*e;q.r*=1-e;if(q.sway>0)q.sway=Math.max(0,q.sway-dt*0.7);if(q.wet>0)q.wet=Math.max(0,q.wet-dt*0.22);});}
  if(this.page){this.page.t+=dt;if(this.page.shake>0)this.page.shake-=dt;if(this.page.stamp>0)this.page.stamp=Math.min(1,this.page.stamp+dt*4);}
  if(rt.failed&&this.ph!=='end'){this.over();return;}
  switch(this.ph){
  case 'menu':this.w-=dt;if(this.w<=0)this.start();return;
  case 'lines':this.wait-=dt;if(this.wait<=0&&quiet)this.nextTalk();return;
  case 'wait':this.w-=dt;if(this.w<=0&&quiet)this.nextHang();return;
  case 'hang':if(rt.isAuto()){this.w-=dt;if(this.w<=0&&!this.fin.busy()&&!this.held&&quiet){const q=this.cur&&this.rug.indexOf(this.cur)>=0?this.cur:pick(this.rug),n=this.line.length;let i=this.rightAt(q);if(!q.miss&&!t.demo&&n>1&&Math.random()<rt.err)i=i?i-1:i+1;const gx=n?this.slotX(i,n)-this.step0/2:320;
     /* past the middle of the photos it goes between */
     this.w=0.9;this.fin.go([[q.x,q.y,0.25],[gx,this.lineY+42+S.holdY(),0.35]],null,430);}return;}
   if(!this.held){this.idle+=dt;if(this.idle>24&&quiet)this.helps();}if(this.show1>0)this.show1-=dt;return;
  case 'openBook':this.bookK=Math.min(1,(this.bookK||0)+dt*1.6);this.w-=dt;if(this.w<=0)this.nextTell();return;
  case 'fly':this.page.k=Math.min(1,this.page.k+dt*2);this.w-=dt;if(this.w<=0){this.page.k=1;this.say('laowu',this.now.p.q);this.ask();}return;
  case 'asks':this.wait-=dt;if(this.wait<=0&&quiet){this.say('laowu',this.now.p.f[0]);this.ask();}return;
  case 'back':this.wait-=dt;if(this.wait<=0&&quiet)this.done1();return;
  case 'old':this.wait-=dt;if(this.wait<=0&&quiet)this.step1();return;
  case 'stamp':this.w-=dt;if(this.w<=0)this.nextTell();return;
  case 'read':{this.idle+=dt;const f=FT(),busy=f&&(f.text()&&this.idle<7||global.Hear&&Hear.busy&&Hear.busy());if(cl&&!t.done&&quiet&&busy)cl.t=Math.min(cl.max,cl.t+dt*0.7);
   if(cl&&!t.done&&cl.t<0.3){cl.t=0.5;this.sid++;const s=f.text();f.close();if(s&&s.split(' ').length>3){const n=judge(s,this.now.p,{more:this.more,tries:1});if(n.ok){this.sid++;this.tries=1;this.got(s);return;}}this.missed('time',s);}return;}
  case 'dadPut':{const d=this.dadP;this.dadIn=Math.min(1,this.dadIn+dt*1.4);const e=Math.min(1,dt*(this.dadHeld?20:6)),hx=this.dadHeld?d.hx:470,hy=this.dadHeld?d.hy-S.holdY():this.bk.y+this.bk.h/2+6;d.x+=(hx-d.x)*e;d.y+=(hy-d.y)*e;if(!this.dadHeld){this.w-=dt;if(this.w<=0)this.dadDone();}return;}
  case 'dadEnd':this.w-=dt;if(this.w<=0)this.openShow('end');return;
  case 'show':case 'last':this.runShow(dt,quiet);return;}};
 g.runShow=function(dt,quiet){const rt=this.rt,f=this.flip;this.showT+=dt;if(this.dadP&&this.dadP.on)this.dadP.k=1;
  if(f){if(f.go){f.k+=dt*(1.5+f.k);if(f.k>=1){this.at+=f.d;this.flip=null;this.arrive();}}else if(f.back){f.k-=dt*3;if(f.k<=0)this.flip=null;}return;}
  if(this.ph==='last'){this.w-=dt;if(this.w>0||!quiet)return;const q=this.queue.shift();if(q){this.say(q[0],q[1]);this.lastWho=q[0];this.w=this.wait+0.3;return;}
   if(this.how==='end'){this.ph='end';rt.endRound();}else if(this.how==='view'){this.ph='end';rt.finish(true);}else{this.showing=null;this.ph='menu';this.w=20;this.note=AGAIN;this.who='laowu';}return;}
  const q=this.pg[this.at];if(this.sayL>0){this.sayL-=dt;if(this.sayL<=0&&q&&q.p)S.speak(rt,[['nar',q.p.l]]);return;}
  if(this.pull)return;if(quiet)this.idle+=dt;const long=!q?7:6.5+((q.t||'').length+(q.p&&!q.t?q.p.l.length:0))*0.07;if(this.idle>(rt.isAuto()?(q?2.6:1.6):long))this.turnTo(1);};

 /* ---------- the picture ---------- */
 const rope=(c,pts)=>{for(const [w,f] of [[4,INK],[2,'#d9b36a']]){c.strokeStyle=f;c.lineWidth=w;c.beginPath();pts.forEach((q,i)=>i?c.quadraticCurveTo(q[2],q[3],q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke();}c.lineWidth=1;};
 const peg=(c,x,y)=>{R(c,x-4,y-7,8,17,INK);R(c,x-3,y-6,6,15,'#d99a52');R(c,x-3,y-6,2,15,'#f0bd7c');R(c,x-3,y,6,2,'#8a5a2c');};
 const sit=(c,src,x,y,s,b)=>{step(c,x-3,y-3,s+6,s+6,INK);step(c,x-1.5,y-1.5,s+3,s+3,GOLD);R(c,x,y,s,s,'#8fb8d6');const im=pic(src);if(im){const w=im.naturalWidth,h=im.naturalHeight,q=Math.min(w,h);c.save();c.beginPath();c.rect(x,y,s,s);c.clip();c.imageSmoothingEnabled=true;c.drawImage(im,(w-q)/2,0,q,q,x,y-(b||0)+1,s,s);c.imageSmoothingEnabled=false;c.restore();}};
 const WHOSE={laowu:FACE,nar:'assets/characters/portrait-her.png'};
 /* what is said, along the bottom, with the face of the one who says it */
 g.talkBar=function(c,t){const b=this.bar,s=this.note;if(!s)return;const who=this.who||'laowu',on=this.rt.speaking>0&&!!this.who,hop=on?Math.abs(Math.sin(t*9))*3:0,fs=17,w=wrap(c,s,b.w-84,b.h-10,fs,14),my=who==='nar',fx=my?b.x+b.w-54:b.x+4,x0=my?b.x:b.x+64;panel(c,x0,b.y,b.w-64,b.h,'#ffffff');for(let i=0;i<6;i++){const d=my?1:-1,ex=my?x0+b.w-64:x0;R(c,ex+d*i-(d<0?1.4:0),b.y+20+i,1.6,12-2*i,INK);if(i<5)R(c,ex+d*(i-1.2)-(d<0?1.4:0),b.y+21.5+i,1.6,9-2*i,'#fff');}
  sit(c,WHOSE[who],fx,b.y-2,50,hop);const y0=b.y+(b.h-3-w.h)/2+w.lh/2;w.l.forEach(q=>text(c,q.s,x0+12+q.x,y0+q.y,w.fs));};
 g.draw=function(c,t){const rt=this.rt,v=rt.vw;if(this.showing)return;S.back(this,c,BG,{y:0,low:10});
  if(this.now||this.page||this.ph==='openBook'){this.drawBook(c,t);if(this.ph==='dadPut'||this.ph==='lines'&&this.page&&this.page.dad||this.dadHeld)this.talkBar(c,t);if(this.page&&this.page.dad)this.drawDad(c,t);return;}
  if(this.ph==='menu'){this.drawMenu(c,t);this.talkBar(c,t);return;}
  this.drawLine(c,t);this.talkBar(c,t);if(this.held)this.one(c,this.held,1.16,t);this.fin.draw(c);};
 g.one=function(c,q,k,t){const Sc=this.rt.vw.S,hot=q===this.hot||q.sel;if(hot){c.globalAlpha=0.5+0.3*Math.sin(t*7);c.save();c.translate(q.x,q.y);c.rotate(q.r);const w=this.rw*k+18,h=this.rw*9/16*k+18;step(c,-w/2,-h/2,w,h,GOLD);c.restore();c.globalAlpha=1;}
  photo(c,q.p,q.x+(q.shake>0?Math.sin(q.shake*50)*5:0),q.y-(q.sel?4+Math.sin(t*6)*2:0),{w:this.rw*k,r:q.r,wet:q.wet,shade:q===this.held?12:q.sel?9:4},Sc);};
 g.drawLine=function(c,t){const v=this.rt.vw,Sc=v.S,n=this.line.length,y=this.lineY;rope(c,[[-v.l-4,y-2],[640+v.r+4,y-2,320,y+16]]);
  if(this.gap>=0||this.sel){const m=n+1,i=this.gap>=0?this.gap:-1;if(i>=0){const x=this.slotX(i,m),yy=this.sag(x)+12;c.globalAlpha=0.55+0.25*Math.sin(t*8);step(c,x-this.hw/2-3,yy-3,this.hw+6,this.hh+this.foot+6,GOLD);c.globalAlpha=1;step(c,x-this.hw/2,yy,this.hw,this.hh+this.foot,'#6e87a8');}
   else for(let j=0;j<=n;j++){const x=n?this.slotX(j,n)-this.step0/2:320,yy=y+34+Math.sin(t*6)*3;for(let k=0;k<7;k++){R(c,x-8+k,yy+k,16-2*k,1.5,INK);if(k<6)R(c,x-6+k,yy+0.5+k,Math.max(0,12-2*k),1.4,GOLD);}}}
  /* Hint: where the photo he talks about belongs */
  if(this.show1>0&&this.hot&&this.gap<0&&n){const j=this.rightAt(this.hot),x=this.slotX(j,n)-this.step0/2;S.ring(c,x,y+40,13,t);}
  this.line.forEach((q,i)=>{const sw=q.sway>0?Math.sin(q.sway*16)*q.sway*0.16:Math.sin(t*1.3+i)*0.008,py=q.y-this.hh/2-this.foot/2-8;c.save();c.translate(q.x,py);c.rotate(sw);c.translate(-q.x,-py);photo(c,q.p,q.x,q.y,{w:this.hw-6,b:3,foot:this.foot,r:q.r,wet:q.wet,label:this.level<3||!this.rug.length&&this.ph==='lines'?MONTHS[q.p.m]:''},Sc);peg(c,q.x,py+3);c.restore();
   if(q.wet>0.25){const k=(t*0.9+i*0.37)%1;R(c,q.x-this.hw*0.3+((i*29)%50),q.y+this.hh/2+10+k*k*46,2,4,'rgba(140,86,34,'+(0.8*(1-k)).toFixed(2)+')');}});
  for(const q of this.rug)this.one(c,q,1,t);};
 g.drawMenu=function(c,t){const Sc=this.rt.vw.S,a=this.menuBox(0),b=this.menuBox(1);[a,b].forEach((q,i)=>{panel(c,q.x,q.y,q.w,q.h,i?CREAM:'#ffe9b0');const my=q.y+(q.h-34)/2+4;if(i){const l=PH.filter(p=>!this.b.told[p.id]).slice(0,3);[[-52,6,-0.12],[50,4,0.1],[0,0,0.02]].forEach((z,j)=>photo(c,l[j]||PH[j],q.x+q.w/2+z[0],my+z[1],{w:92,r:z[2],wet:0.8,b:3},Sc));}
   else this.cover(c,q.x+q.w/2-46,my-(q.h-52)/2,92,q.h-52,Sc,true);text(c,i?'Hang up more photos':'Open the album',q.x+q.w/2,q.y+q.h-20,22,INK,'center','J');});};
 /* the front of the album: blue cloth, a gold line, one photo set into it */
 g.cover=function(c,x,y,w,h,Sc,small){step(c,x,y,w,h,INK);step(c,x+2,y+2,w-4,h-4,'#8e2a2e');R(c,x+2,y+2,small?6:14,h-4,'#6d1d22');c.strokeStyle='#e9b949';c.lineWidth=small?1.4:2;c.strokeRect(x+(small?12:24),y+(small?6:12),w-(small?18:36),h-(small?12:24));c.lineWidth=1;const cx=x+w/2+(small?3:5);if(small){text(c,'Our Year',cx,y+h*0.3,19,'#ffe08a','center','J');put(c,SN+'eve-22.jpg',cx-25,y+h*0.46,50,28,Sc);return;}
  const pw=Math.min(190,(h-120)*16/9);text(c,'Our Year',cx,y+h*0.24,46,'#ffe08a','center','J');R(c,cx-pw/2-5,y+h*0.42-5,pw+10,pw*9/16+10,'#e9b949');R(c,cx-pw/2-3,y+h*0.42-3,pw+6,pw*9/16+6,CREAM);put(c,SN+'eve-22.jpg',cx-pw/2,y+h*0.42,pw,pw*9/16,Sc);};
 const leaf=(c,b,side,o)=>{const m=b.x+b.w/2,x=side?m:b.x+6,w=b.w/2-6;R(c,x,b.y+5,w,b.h-10,PAPER);R(c,side?x:x+w-14,b.y+5,14,b.h-10,'#ead9b2');R(c,side?x:x+w-5,b.y+5,5,b.h-10,'#d6c092');if(!o)R(c,side?x+w-2:x,b.y+5,2,b.h-10,'#e2cf9f');};
 const boards=(c,b,half)=>{const x=half?b.x+b.w/2-4:b.x,w=half?b.w/2+4:b.w;c.globalAlpha=0.35;step(c,x+3,b.y+6,w,b.h,'#140a06');c.globalAlpha=1;step(c,x,b.y,w,b.h,INK);step(c,x+2,b.y+2,w-4,b.h-4,'#8e2a2e');};
 const corners=(c,x,y,w,h)=>{for(const [a,b,p,q] of [[x-5,y-5,1,1],[x+w+5,y-5,-1,1],[x-5,y+h+5,1,-1],[x+w+5,y+h+5,-1,-1]]){c.fillStyle='#6b3a1c';c.beginPath();c.moveTo(a,b);c.lineTo(a+18*p,b);c.lineTo(a,b+18*q);c.closePath();c.fill();}};
 /* the open album while she tells: his question and her sentence on the right, the photo on the left */
 g.drawBook=function(c,t){const v=this.rt.vw,Sc=v.S,b=this.bk,pg=this.page,k=this.bookK==null?1:this.bookK,e=1-Math.pow(1-k,3);c.globalAlpha=0.35*e;R(c,-v.l,0,v.W,v.H,'#1a1026');c.globalAlpha=1;c.save();if(e<1){c.translate(320,b.y+b.h/2);c.scale(0.5+e/2,0.5+e/2);c.translate(-320,-b.y-b.h/2);}if(pg&&pg.shake>0)c.translate(Math.sin(pg.shake*50)*4,0);boards(c,b);leaf(c,b,0);leaf(c,b,1);
  const lx=b.x+b.w*0.25+1,ly=b.y+b.h/2;
  if(pg&&!pg.dad&&this.now){const p=this.now.p,pw=Math.min(b.w/2-40,(b.h-48)*16/9),q=pg.k,z=1-Math.pow(1-q,3),fx=this.now.x,fy=this.now.y,w0=this.hw,w=w0+(pw-w0)*z;photo(c,p,fx+(lx-fx)*z,fy+(ly-fy)*z,{w,foot:24,b:5,r:(1-z)*0.2-0.015,label:MONTHS[p.m],wet:0},Sc);
   if(q>=1)this.rightPage(c,t,b,pg,p);}
  if(pg&&pg.dad)this.rightPage(c,t,b,pg,null);c.restore();};
 g.rightPage=function(c,t,b,pg,p){const x=b.x+b.w/2+20,w=b.w/2-40,rd=this.ph==='read'||this.ph==='dadWrite';let y=b.y+14;
  if(p){const s=this.who==='laowu'?this.note:'';if(s){const on=this.rt.speaking>0,q=wrap(c,s,w-66,52,16,14),h=Math.max(38,q.h+10);sit(c,FACE,x,y+1,38,on?Math.abs(Math.sin(t*9))*3:0);panel(c,x+50,y-3,w-46,h,'#ffffff');for(let i=0;i<5;i++){R(c,x+48.6-i,y+14+i,1.6,10-2*i,INK);if(i<4)R(c,x+49.8-i,y+15.5+i,1.6,7-2*i,'#fff');}const y0=y-3+(h-3-q.h)/2+q.lh/2;q.l.forEach(z=>text(c,z.s,x+58+z.x,y0+z.y,q.fs));y+=Math.max(48,h+4);}else y+=48;}
  else{text(c,'Dad',x,y+12,30,'#8e2a2e','left','J');y+=32;}
  const live=rd?(this.more?pg.text+' ':'')+this.txt:pg.text,join=pg.join&&!this.more&&p?pg.join:'',bot=b.y+b.h-14-(join||pg.stamp||!p&&rd?30:0),h=bot-y,q=wrap(c,live||'',w,h,pg.old?20:21,14),lh=q.lh,n=Math.max(2,Math.floor(h/lh));
  for(let i=1;i<=n;i++)R(c,x-2,y+i*lh-1,w+4,1,'#d9c79a');const wr=!rd&&pg.t<1.2&&!pg.old?Math.floor((live.length-(pg.from||0))*pg.t/1)+(pg.from||0):1e9;
  q.l.forEach(z=>{if(z.a>wr)return;const mk=!rd&&pg.a>=0&&z.a+z.s.length>pg.a&&z.a<pg.b;if(mk){const ww=textW(c,z.s,q.fs);c.globalAlpha=0.45+0.2*Math.sin(t*5);R(c,x+z.x-3,y+z.y+1,ww+6,lh-3,'#ffe08a');c.globalAlpha=1;}text(c,z.s,x+z.x,y+z.y+lh/2,q.fs,mk?TEAL:pg.old?'#6b3a1c':BLUE);});
  if(rd&&Math.sin(t*6)>0){const l=q.l[q.l.length-1],cx=l?x+l.x+textW(c,l.s,q.fs)+3:x,cy=l?y+l.y:y;R(c,cx,cy+4,2,lh-8,BLUE);}
  if(join){const ok=norm(live).indexOf(' '+join+' ')>=0,ww=textW(c,join,24,'J')+30;c.save();c.translate(x+w-ww/2-4,b.y+b.h-24);c.rotate(-0.04);panel(c,-ww/2,-13,ww,28,ok?'#9fe0b8':GOLD,{foot:ok?'#4fa878':'#d99a1c'});text(c,join,ok?8:0,-0.5,24,INK,'center','J');if(ok)P.tick(c,-ww/2+8,-5,1.6,'#1f7a4c');c.restore();}
  if(pg.stamp>0&&p)this.stamp(c,x+w-34,b.y+b.h-36,p,2.2-1.2*pg.stamp);
  if(!p&&this.ph==='dadWrite'&&!(FT().isUp())){const z=this.skipBox();panel(c,z.x,z.y,z.w,z.h,CREAM);text(c,'Leave it empty',z.x+z.w/2,z.y+z.h/2-1.5,20,INK,'center','J');}};
 /* a round red stamp with the month */
 g.stamp=function(c,x,y,p,k){c.save();c.translate(x,y);c.rotate(-0.22);c.scale(k,k);c.globalAlpha=0.85;c.strokeStyle='#c0392f';c.lineWidth=2.6;c.beginPath();c.arc(0,0,25,0,7);c.stroke();c.lineWidth=1;c.beginPath();c.arc(0,0,21,0,7);c.stroke();text(c,MONTHS[p.m].slice(0,3),0,-4,19,'#c0392f','center','J');motif(c,p.m,-5,6,2);c.restore();c.globalAlpha=1;};
 g.dadSize=function(b){const h=Math.min(b.h-46,190);return [h*4/3,h];};
 g.drawDad=function(c,t){const b=this.bk,Sc=this.rt.vw.S,z=this.dadSize(b),h=this.dadHome(),d=this.dadP;corners(c,h.x-z[0]/2-3,h.y-z[1]/2-3,z[0]+6,z[1]+6);if(!d.on&&this.ph==='dadPut'&&!this.dadHeld)S.ring(c,h.x,h.y,30,t);
  if(this.ph!=='dadPut'&&!d.on)return;const x=d.on?h.x:d.x,y=d.on?h.y:d.y,k=d.on?1:0.86;photo(c,{i:0},x,y,{src:DAD,box:DADBOX,w:z[0]*k,b:5,r:d.on?-0.012:0.05,shade:this.dadHeld?12:4},Sc);if(d.on)corners(c,h.x-z[0]/2-3,h.y-z[1]/2-3,z[0]+6,z[1]+6);if(!d.on&&this.rt.isAuto())S.hand(c,x+20,y+30,true);};

 /* ---------- turning the pages ---------- */
 g.side=function(c,i,right,t){const b=this.sbk,Sc=this.rt.vw.S,q=this.pg[i],m=b.x+b.w/2;if(!q){if(i<0&&right)this.cover(c,m-4,b.y,b.w/2+4,b.h,Sc);return;}
  leaf(c,b,right?1:0);const px=right?m+24:b.x+22,pw=b.w/2-44;
  if(!right){const cx=b.x+b.w*0.25+1,cy=b.y+b.h/2;if(q.dad){const h=Math.min(b.h-46,(pw-8)*3/4),w=h*4/3;photo(c,{i:0},cx,cy,{src:DAD,box:DADBOX,w,b:5,r:-0.012},Sc);corners(c,cx-w/2-3,cy-h/2-3,w+6,h+6);return;}
   const w=pw-6,h=w*9/16;if(q.next){corners(c,cx-w/2,cy-h/2,w,h);for(let i=0;i<12;i++)for(const y of [cy-h/2,cy+h/2])R(c,cx-w/2+18+i*(w-36)/11.5,y-1,8,1.6,'#d3bd8a');return;}
   photo(c,q.p,cx,cy-2,{w,b:5,foot:9,r:((q.p.i%5)-2)*0.007},Sc);return;}
  const head=q.dad?'Dad':q.next?'Next year':MONTHS[q.p.m];text(c,head,px,b.y+32,36,'#8e2a2e','left','J');if(q.p)motif(c,q.p.m,px+textW(c,head,36,'J')+14,b.y+23,3.4);const y=b.y+60,h=b.h-60-20,s=q.t||(q.p?q.p.l:''),own=!!q.t,z=wrap(c,s,pw,h-(own||!s?0:24),own?26:22,15),lh=s?z.lh:32;
  const y1=y+(own||!s?0:22),n=Math.max(3,Math.floor((h-(own||!s?0:22))/lh));for(let i=1;i<=n;i++)R(c,px-2,y1+i*lh-1,pw+4,1,'#dccb9f');if(!s)return;if(!own)text(c,'That day I said:',px,y+8,16,'#a5743c');z.l.forEach(k=>text(c,k.s,px+k.x,y1+k.y+lh/2,z.fs,own?BLUE:'#5b3a22'));};
 g.drawShow=function(c,t){const rt=this.rt,v=rt.vw,b=this.sbk,m=b.x+b.w/2,f=this.flip,a=this.at;S.back(this,c,BG,{y:0,low:10});c.globalAlpha=0.55;R(c,-v.l-2,0,v.W+4,v.H+2,'#1a1026');c.globalAlpha=1;
  {const gl=c.createRadialGradient(60,30,10,60,30,320);gl.addColorStop(0,'rgba(255,206,120,0.38)');gl.addColorStop(1,'rgba(255,190,90,0)');c.fillStyle=gl;c.fillRect(-v.l,0,v.W,v.H);}
  const to=f?a+f.d:a,lo=Math.min(a,to),hi=Math.max(a,to),half=lo<0&&(!f||f.k<0.5&&f.d>0||f.k>=0.5&&f.d<0);
  if(lo>=0||!half||f)boards(c,b,lo<0);if(lo<0&&f&&(f.d>0?f.k>=0.5:f.k<0.5)){/* the back of the cover comes over */const s=Math.abs(Math.cos(f.k*Math.PI));step(c,m-(b.w/2)*s,b.y,(b.w/2)*s,b.h,'#6d1d22');}
  if(!f){this.side(c,a,0,t);this.side(c,a,1,t);}
  else{if(lo>=0)this.side(c,lo,0,t);this.side(c,hi,1,t);const k=f.d>0?f.k:1-f.k,s=Math.cos(k*Math.PI),r=k<0.5,sh=Math.sin(k*Math.PI);c.save();c.translate(m,b.y+b.h);c.transform(Math.max(0.004,Math.abs(s)),(r?-1:1)*0.16*sh,0,1,0,0);c.translate(-m,-b.y-b.h);this.side(c,r?lo:hi,r?1:0,t);c.globalAlpha=0.32*sh;R(c,r?m:b.x+6,b.y+5,b.w/2-6,b.h-10,r?'#2a1608':'#4a2c12');c.globalAlpha=1;c.restore();}
  R(c,m-1,b.y+5,2,lo<0&&!f?0:b.h-10,'#b89b62');
  if(this.how==='end'||this.how)this.snow(c,t);
  /* what they say on the last page */
  if(this.at>=this.pg.length-1&&this.lastWho&&!f){const s=this.lastWho==='laowu'?EMPTY:NEXT,mine=this.lastWho==='nar',x=mine?m+30:b.x+40,y=b.y+b.h-66,w=wrap(c,s,190,40,18,14),ww=Math.max(...w.l.map(q=>q.x+textW(c,q.s,w.fs)))+24;sit(c,WHOSE[this.lastWho],x,y,44,rt.speaking>0?Math.abs(Math.sin(t*9))*3:0);panel(c,x+58,y+4,ww,36,'#ffffff');w.l.forEach(q=>text(c,q.s,x+70+q.x,y+20+q.y,w.fs));}
  /* a hand shows how, on the cover and when she waits */
  if(this.ph==='show'&&!f&&!this.pull&&!rt.isAuto()&&(this.at<0&&this.showT>1.2||this.at===0&&this.idle>4)){const k=(t*0.6)%1.4;if(k<1){c.globalAlpha=k>0.8?(1-k)*5:1;S.hand(c,b.x+b.w-60-k*170,b.y+b.h-60,true);c.globalAlpha=1;}}
  const h=P.hudBoxes(rt).pause;if(rt.state==='play'&&!rt.paused){P.wood(c,h.x,h.y,h.w,h.h);const mx=h.x+h.w/2,my=h.y+h.h/2-1.5;R(c,mx-6,my-6,4,12,'#fff');R(c,mx+2,my-6,4,12,'#fff');}};
 g.snow=function(c,t){const v=this.rt.vw;for(let i=0;i<26;i++){const x=-v.l+((i*97+Math.sin(t*0.6+i)*14)%v.W+v.W)%v.W,y=((i*53+t*(9+i%5*3))%(v.H+8))-4;c.globalAlpha=0.35;R(c,x,y,i%3?1.6:2.4,i%3?1.6:2.4,'#fff');}c.globalAlpha=1;};
 g.allLines=function(){const o=[],a=(v,l)=>[].concat(l).forEach(s=>o.push([v,s]));a('laowu',INTRO.concat([HERE,MINE,DONE,DRY,NOVERB,SHORT,OFF,IDK,USE,OLD,MORE,ONEMORE,WRITE,TURN,EMPTY,AGAIN]));a('nar',[FIRSTPAGE,NEXT]);PH.forEach(p=>{a('laowu',[p.c,p.q,p.r,p.f[0]]);a('nar',p.l);});return o;};
 g.judge=judge;g.photos0=PH;g.mend=mend;g.tidy=tidy;   /* for the checks */
 return g;});

/* the finished album, to open anywhere: YearAlbum.has(), YearAlbum.open({mount, onDone}) */
global.YearAlbum={has(){const b=book();return !!(b.dad||Object.keys(b.told).length);},pages(){return pages(book());},open(o){const rt=MiniGames.start('album',Object.assign({watch:false,words:[]},o||{},{ctx:Object.assign({album:true},o&&o.ctx)}));if(rt.begin&&rt.state==='title')rt.begin();return rt;}};
})(window);
