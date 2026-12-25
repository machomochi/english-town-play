/* EnglishTown mini-game: Keep the Secret (December, days 13 to 19; the jobs "dec-secret-lumi", "-barber" and "-office").
   She has seen what is in Daniel's coat. The whole street knows, and nobody may say it: not one line in this file does.
   She sits in the middle with a hot cup of tea, and people lean in from both sides with innocent questions that come too close.
   She answers in her own words (freetalk.js, typed or spoken): true enough, polite, quick, and without giving it away.
   Her own face is the clock: it goes red, her heart beats louder, her ears steam. The words that are too close make it jump while
   she is still writing them. Holding the cup hides her face and cools it, as long as there is tea; the kettle whistles when there is more.
   Three ways out, and the game says which one she used: half the truth, a new subject, a question back. A question back turns the
   table: every neighbour has something to hide too, and goes red. The same way twice in a row works less well (levels 2 and 3).
   What doesn't work: "Nothing" and "It's a secret" (the neighbour goes round behind her and asks again from the other side), a
   "no" that her face doesn't believe, and of course the words themselves. A second bad answer to one question, a face that is red
   all over, or the secret said out loud costs a heart; the first bad answer only the coin.
   Three more moments: a friend starts to say it just when Daniel comes in, and she ends the sentence with something else; somebody
   wants to hang up his coat and must be stopped politely; and Daniel himself, who hides it much worse than she does. If she talks
   about his coat or his pocket he falls to pieces: she has to be kind to him.
   Levels: 1 the questions are written; 2 written in the first half, two people at the table; 3 voice only, a second question follows.
   ctx.place: lumi (Coco), barber (Mr Kwok), office (Sophie).
   Needs minigames.js, parts.js, stage.js and freetalk.js. Plain script, offline. */
(function(global){
'use strict';
if(!global.MiniGames||!MiniGames.stage)return;
const MG=MiniGames,L=MG.lib,P=MG.parts,S=MG.stage,{pick,Sound,pic}=L,{R,step,text,textW,panel,INK,GOLD,TEAL,RED}=P;
const C='assets/characters/',W='assets/world/',HER='soft-her';
/* a face: file, the two cheeks and the middle of the face on a 64 by 64 grid, how it is turned (1 = looks to the right) */
const FACE={nar:['soft-her',31,38,46,37,39,36,1],bf:['soft-him',30,38,48,37,38,35,1],coco:['soft-boutique-owner',27,38,46,38,37,34,1],kwok:['face-kwok',19,38,44,38,32,36,0],sophie:['face-sophie',23,38,48,37,36,35,1],eric:['face-eric',25,40,47,39,36,36,1],
 fong:['face-fong',18,36,46,36,32,35,0],lily:['face-lily',20,36,44,36,32,35,0],lau:['face-lau',21,35,45,35,33,33,0],wong:['face-wong',25,37,48,37,36,34,1],mei:['face-mei',25,37,47,36,36,35,1],chen:['face-chen',19,36,45,36,32,34,0],mrslee:['face-mrslee',20,37,44,37,32,37,0]};
/* the rooms: the painting, rows to cut, where the door is and the floor line for people far away (picture pixels), the cloth on the table */
const ROOM={lumi:{bg:'room-lumi',cut:44,door:-30,near:150,foot:268,cloth:'#8e3f63',host:'coco',name:'Coco',win:[[49,12,74,94],[516,12,74,94]]},barber:{bg:'bg-barber',cut:30,door:600,near:470,foot:296,cloth:'#2f6f62',host:'kwok',name:'Mr Kwok'},
 office:{bg:'bg-dec-desk',cut:44,door:586,near:455,foot:292,cloth:'#34557e',host:'sophie',name:'Sophie'}};
const SPR={bf:'him-winter',fong:'fong-winter',lily:'lily-winter',lau:'lau-winter',wong:'wong-winter',eric:'eric-winter',mei:'mei',chen:'chen-winter',mrslee:'mrslee-winter'};

/* ---------- what they ask ----------
   p: places; by: who; lv: from which level; a: the question; b: the same thing again, from the other side; th: after "Nothing";
   no: words she can only deny badly, c: what they say then; k: words of an answer near the truth ("half the truth");
   ok: after a good answer; t: when she asks something back, and they go red; s: good answers */
const Q=[
 {id:'c-news',p:'lumi',by:'coco',lv:1,a:'So! Any news? Anything new? Anything at all?',b:"Okay, I'll ask another way. What was the best part of your week?",th:'Nothing new? In December? Come on!',k:'news|new|week|school|students|mei|family|snow|christmas|work',
  ok:["That's so nice! And so normal! I love normal news!"],t:"MY news? I don't have news! I have hats! Look, a hat!",s:['Well, Mei read a whole page today, so I was very proud.','My students sang all morning. How are your hats?']},
 {id:'c-smile',p:'lumi',by:'coco',lv:1,a:"You're smiling. Why are you smiling like that?",b:'Then tell me one thing that made you happy today.',th:'Nobody smiles about nothing!',no:'smile|smiling|happy',c:'You are! I can see all your teeth!',k:'because|happy|snow|smile|smiling|nice|good|love',
  ok:['Oh, good! A good, normal reason to smile. Me too!'],t:"Me? I always smile. It's my face. It does this!",s:["Because it's snowing, and I love snow.","Your hat is so funny! Where did you buy it?"]},
 {id:'c-like',p:'lumi',by:'coco',lv:1,a:'What do you like these days? Anything small? Anything green?',b:"Let's say somebody wants to give you something. What would you like?",th:'Everybody likes something! Think of a shop window!',k:'like|love|want|prefer|green|small|big|warm',
  ok:["Interesting! I'm not writing that down. This is a shopping list."],t:"What do I like? Sunglasses! In December! They're very, very important!",s:['I like soup, warm socks and quiet evenings.','I like big things, like cakes. What do you like?']},
 {id:'c-white',p:'lumi',by:'coco',lv:2,a:'I had a dream about you! You wore white, and everybody cried!',b:'In my dream there was music, too. Do you like music?',th:"You don't want to know the end? It was so beautiful!",k:'dream|white|snow|cry|cried|coat|dress|music|sleep',
  ok:['Me too! It was about snow. The dream was about snow.'],t:'Why did they cry? Because of the onions! It was a dream about onions.',s:['White is a bad colour for me. I always eat noodles.','Maybe I was a snowman. Why did they cry?']},
 {id:'c-shop',p:'lumi',by:'coco',lv:2,a:'Daniel came to my shop again. Did he tell you why?',b:'And what do you think he was looking for?',th:'He told you nothing? Good! I mean, how strange!',k:'daniel|he|shop|hat|glasses|told|said|think|look',
  ok:["Right. Good. Let's both believe that."],t:'What did he buy? Nothing! He bought a lot of nothing!',s:['He likes your shop because it is warm.','He said you make good tea. Can I have some more?']},
 {id:'c-know',p:'lumi',by:'coco',lv:3,a:'You know something. I can see it in your eyes. What do you know?',b:'All right. Then tell me something you know about Daniel.',th:'Nobody knows nothing!',no:'know|knew',c:"You do! You looked at the floor! Nobody looks at my floor!",k:'know|daniel|he|think|remember|learned',
  ok:["Ah. Good. That's safe. I mean, that's sweet!"],t:'What do I know? I know the price of every hat in this shop. Ask me a hat!',s:['I know how to say "umbrella" now. It took me a year.','I know that Daniel burns every egg. What do you know?']},
 {id:'c-busy',p:'lumi',by:'coco',lv:3,a:"Are you busy at the end of the month? No reason! I'm asking everybody!",b:'Because the end of the month is a nice time. What will you do?',th:'Not one plan? Not even a small one?',k:'family|plan|month|christmas|year|clean|cook|busy|work|home',
  ok:["Lovely! I'll tell nobody. I mean, I'll remember it!"],t:'Why do I ask? I love calendars! Thirty-one days! So many days!',s:['My family is coming, so I have to clean the whole flat.','I want to sleep for a week. Are you busy?']},

 {id:'k-news',p:'barber',by:'kwok',lv:1,a:'Good news or bad news? I can see news on your face.',b:'I see. And what did you do yesterday, all day long?',th:'Hm. You said that very fast.',k:'news|good|bad|work|school|yesterday|snow|students|happy',
  ok:['Hm. A good answer. Too good. But a good answer.'],t:"My news? I bought new scissors. They're very sharp. That's all I can say!",s:['Good news! My students passed their test.','Bad news, I lost my umbrella again. Do you have any news?']},
 {id:'k-coat',p:'barber',by:'kwok',lv:1,a:'Tell me. Did you clean HIS coat this week?',b:'So who put his coat on the hook? You, or him?',th:'Hm! A short answer about a long coat.',no:'coat|clean|touch',c:'No? Then why did you look at the coat just now?',k:'coat|clean|cleaned|wash|washed|dirty|keys|hook|he',al:'found',
  ok:['Right. A coat is a coat. Nobody needs to look INSIDE a coat.'],t:"Why do I ask? A good barber asks about coats. It's in the book!",s:['I cleaned the outside, because there was snow on it.','He cleans it himself. Do you clean your own coat?']},
 {id:'k-red',p:'barber',by:'kwok',lv:1,a:"Why is your face so red? It's cold in here.",b:'And why did you drink that tea so fast?',th:'Nothing makes a face THAT red.',no:'red|hot|face',c:"I'm a barber. I have a very big mirror. Look.",k:'because|tea|hot|cold|snow|ran|run|scarf|warm|walk|walked',
  ok:["I see. I'm a barber. I see a lot of faces."],t:"MY face? My face is always red! I'm working!",s:['Because your tea is very hot, and I ran here.','I walked in the snow. Is your shop always this warm?']},
 {id:'k-cut',p:'barber',by:'kwok',lv:2,a:'I cut his hair for the big day! For CHRISTMAS, I mean. Do you like it?',b:'And what does he look like now, in your opinion?',th:'You must like it or not like it. It is hair!',k:'hair|like|love|short|long|handsome|christmas|he|look|looks',
  ok:["Good. It's a Christmas haircut. It's only for Christmas!"],t:'What big day? Every day is big! Look at today. Huge!',s:['I love it, but his ears are cold now.','He looks ten years younger. Why was it free?']},
 {id:'k-window',p:'barber',by:'kwok',lv:2,a:'My window was open last night. What were you two talking about?',b:'I heard one of you laugh for a long time. What was so funny?',th:'You talked about nothing for two hours?',k:'talk|talked|about|dinner|soup|film|family|mum|laugh|laughed|funny|said',
  ok:["That's what I heard, too. I also heard the word 'soup'."],t:"Was I listening? No! My ears were near the window. That's different!",s:['We talked about dinner, because nobody wanted to cook.','I told him a joke about a duck. Did we wake you up?']},
 {id:'k-twelve',p:'barber',by:'kwok',lv:3,a:'A detective remembers everything. Where were you on the twelfth, at four o\'clock?',b:'It was snowing. Somebody ran down this street. Who was it?',th:'Everybody was SOMEWHERE at four o\'clock.',k:'home|pier|sea|walk|walked|went|work|was|school|street',
  ok:["Four o'clock. My pen doesn't work, but I'm writing it down."],t:"Where was I? Here! With Mr Lau's hair! Ask his hair!",s:['I went for a long walk, because I love the sea in winter.',"I was outside in the snow. And where were you, Mr Kwok?"]},
 {id:'k-nose',p:'barber',by:'kwok',lv:3,a:'People who hide something touch their nose. You touched your nose. Why?',b:'Fine, no more noses. Then why do you look at the door all the time?',th:'A nose is never nothing!',no:'touch|touched|nose',c:'You did it again! Just now!',k:'because|nose|cold|itch|itches|door|snow|waiting|wait|daniel',
  ok:["Hm. MY nose says that's half the story."],t:"I touched mine? It's my nose! I can touch it when I want!",s:['My nose is cold, because your door is open.',"I'm waiting for Daniel. He's always late. Does your nose hurt?"]},

 {id:'s-weekend',p:'office',by:'sophie',lv:1,a:'Congratulations! Oh no. I mean, how was your weekend?',b:"Let's start again. Tell me about your weekend, please!",th:'Two whole days, and nothing?',k:'weekend|slept|cooked|cook|cleaned|went|saturday|sunday|snow|home|daniel',
  ok:["Great! Great weekend! That's the only thing I wanted to know!"],t:'Congratulations on WHAT? On Monday! You came to work! Well done!',s:['It was quiet. We cooked, and I slept a lot.','We made a snowman. Why did you say congratulations?']},
 {id:'s-happy',p:'office',by:'sophie',lv:1,a:'You look so happy today! What happened?',b:'Okay, just one small thing. What was good today?',th:'Nothing? You sang in the lift!',no:'happy|happened|sang',c:'You sang in the lift. I was IN the lift!',k:'because|happy|good|students|snow|coffee|christmas|song|class',
  ok:["That's a good reason! That's a very good reason! Write it down!"],t:"Do I look happy? I'm not! I'm scared! No! I'm Sophie!",s:['Because Mei asked a question in class today.',"The snow is beautiful. You look happy too, don't you?"]},
 {id:'s-hear',p:'office',by:'sophie',lv:1,a:"Everybody's talking about you and Daniel. What did you hear?",b:'And what do people ask you, when they see you?',th:"Nothing? They're so loud!",k:'hear|heard|people|talk|say|said|ask|trip|china|year|street',
  ok:['Phew! I mean, wow! I mean, have a biscuit.'],t:"What did I hear? I wear headphones all day! What? I can't hear you!",s:['People ask me about our trip every day.','They always talk. What did you hear, Sophie?']},
 {id:'s-keep',p:'office',by:'sophie',lv:2,a:"I can't keep a secret. My mum says I'm like a window! And you?",b:'So when a friend tells you something big, what do you do?',th:'See? Now I want to know even more!',k:'secret|keep|tell|friend|listen|quiet|good|bad|forget|window',al:'secret|surprise|promise',
  ok:["You're so good at this. Look at me. I'm sweating!"],t:"MY secret? It isn't mine! I mean, I don't have one! Biscuit?",s:['I forget everything, so I am very good at it.','I just drink my tea and listen. Is that a new jumper?']},
 {id:'s-small',p:'office',by:'sophie',lv:2,a:'If you got a very, very small present, would you be sad?',b:'And what is the best present you ever got?',th:'You must feel something! Happy? Sad? Hungry?',k:'present|small|big|happy|sad|like|love|best|got|gift',
  ok:["Okay! I'll tell my diary. Only my diary!"],t:"Did I say PRESENT? I said PLEASANT! It's very pleasant here!",s:['No, because small chocolates are the best chocolates.','My dad gave me a red kite. Do you like small presents?']},
 {id:'s-eyes',p:'office',by:'sophie',lv:3,a:"Quick! Don't think! Close your eyes! What can you see?",b:'And now? Is there somebody in the picture?',th:'It can\'t be nothing. Even I see a biscuit!',k:'see|snow|sea|cat|light|dark|picture|eyes|somebody|bed',
  ok:['Me too! And a biscuit. I always see a biscuit.'],t:'What do I see? A beautiful... beautiful... meeting! A big meeting!',s:['I can see my bed, because I am so tired.','I see a fat cat in the snow. What can YOU see?']},
 {id:'s-call',p:'office',by:'sophie',lv:3,a:"Daniel called, and he said, 'Don't tell her.' Oh no! Did I just tell you?",b:'Please forget it! Quick, think about something else! What is it?',th:'You say nothing, but your eyebrows say a lot!',k:'daniel|called|call|forget|forgot|tell|told|dinner|late|think',
  ok:["You're so calm! How are you so calm? I need to sit down."],t:"What did he say? He said hello! He said it for ten minutes!",s:["I didn't hear anything. This biscuit is very loud.",'He wants to cook tonight, and he always burns it. Is there more tea?']},

 {id:'f-late',p:'lumi|barber',by:'fong',lv:1,a:'He came home at two again. Where does he go at night, dear?',b:'And you? What do you do when he is out so late?',th:"Nothing? I was awake too, dear. I'm always awake.",k:'work|works|bus|late|night|shift|sleep|he|busy|money',
  ok:["Mm. That's what I tell the neighbours, too."],t:"Do I know? I know everything, dear. That's why I'm so tired.",s:['He works late, because December is very busy.','I sleep, and he makes soup. Why were you awake at two?']},
 {id:'f-smile',p:'lumi|barber',by:'fong',lv:2,a:'I had that same smile, forty years ago. What did you find out?',b:"You can't hide it from an old woman. Whose idea was it?",th:'Your grandmother said that, too. It was never true.',no:'smile|smiling|find|found',c:'Dear, I have no glasses on, and I can still see it.',k:'smile|happy|snow|tea|because|years|old|weather|mum',
  ok:["That's just what I said to my mother."],t:"Forty years ago? He said, 'So, Saturday?' And I said, 'Saturday what?'",s:["I found out that your dumplings are better than mine.","It's only the hot tea. What did he say to you, forty years ago?"]},
 {id:'l-wish',p:'lumi',by:'lily',lv:1,a:'I saw you at the wish tree. What did you wish for?',b:'Is it a big wish or a small one? You can say that!',th:'An empty paper? On MY tree?',k:'wish|wished|family|health|snow|year|small|big|everybody|rule|want',
  ok:["I didn't read it! I only read the first word. It's a good word!"],t:"MY wish? I wish people would stop telling me things! I'm full!",s:["No looking, Lily! That's your own rule, remember?",'I wished for a warm winter. What did you wish for?']},
 {id:'g-big',p:'barber',by:'lau',lv:1,a:'Everyone stops talking when I come in. What is going on here?',b:"I'm eighty years old, young lady. You can tell me. Who is it about?",th:'Nothing! They all say nothing! It is a very loud nothing.',k:'talk|talking|christmas|party|book|weather|hair|kwok|cold|busy',
  ok:["Ah! So THAT'S it. Why didn't they just say so?"],t:"Me? I don't know a thing! Do YOU know? Tell me in this ear.",s:['We were talking about the weather. It is very boring.','Mr Kwok is afraid of your chess. How is your book?']},
 {id:'w-bus',p:'barber',by:'wong',lv:2,a:'He was on my last bus again. He held his coat all the way. Is he cold?',b:"Then why does he smile at my window? There's only snow out there.",th:"You don't know? He's your boyfriend!",k:'cold|coat|warm|tired|scarf|bus|snow|gloves|he|sleep|buttons',al:'pocket',
  ok:['A cold man holds his coat. Of course. I understand everything now.'],t:"What did he say? He said, 'Uncle Wong, please don't talk to me.'",s:['Yes, he lost his gloves, so his hands are cold.','He loves that old coat. Is your bus very cold at night?']},
 {id:'e-true',p:'office',by:'eric',lv:1,a:"Is it true? Sophie said it's true! Wait. What is true?",b:"Then why is Sophie under her desk? What's going on?",th:'Nothing is true? That is very sad.',k:'true|sophie|christmas|party|meeting|cake|holiday|snow|desk|early',
  ok:["I still don't understand, but I'm very happy for you!"],t:"What did she say? She said, 'Eric, don't ask.' So I'm asking!",s:["It's true! We finish early on Friday.",'Sophie eats all the biscuits. Did you hear that too?']},
 {id:'m-why',p:'office',by:'mei',lv:1,a:'Everyone is smiling at you. Why?',b:'But you are red. Is it a good red or a bad red?',th:'"Nothing" is a big word, I think.',no:'red|smiling',c:'I know this colour. You taught me. It is red.',k:'because|christmas|happy|friendly|snow|smile|smiling|good|hot|cold',
  ok:['I understand the words. But I don\'t understand the faces.'],t:'Me? I am smiling because I made a whole question!',s:["I think it's because Christmas is coming.",'People here are friendly. Why are you smiling?']},
 {id:'h-meeting',p:'office',by:'chen',lv:2,a:'I said your name three times in the meeting. Where was your head?',b:'And what did I say about Friday? Do you remember?',th:'Nowhere? It was a very happy nowhere.',k:'sorry|tired|think|thinking|thought|sleep|snow|students|window|lunch|friday|because',
  ok:['I see. I was young once, too. For about two weeks.'],t:"Friday? I said... Oh dear. I don't remember. Don't tell Eric!",s:['Sorry! I was thinking about my students.','I was looking at the snow. What did you say about Friday?']},
 {id:'b-cake',p:'lumi|barber',by:'mrslee',lv:3,a:'I hear I have to make a very big cake. Who is it for?',b:'It has three floors! Who eats a cake with three floors?',th:"You don't know either? Then who ordered it?",k:'cake|christmas|party|school|eric|friday|everybody|eat|year',
  ok:['Then I need forty eggs. Nobody tells the baker anything!'],t:"WHO ordered it? A tall boy who said, 'Please don't tell her.' Oh.",s:["Maybe it's for the Christmas market.",'Cake is always good news. What kind of cake is it?']}
];
/* Daniel. safe: he can stand her talking about it. His own words make him panic: SORE */
const HIM=[
 {id:'d-lumi',lv:1,a:"Hi! I wasn't at Lumi. I was at work. How was your day?",b:'So nothing strange happened? Nobody told you anything?',ok:["Great! I'm so normal today. I mean, everything is normal!"],t:'My day? I did nothing, nowhere, all day. It was great!',s:['It was busy, but my students were funny.','Good! We drank tea and talked about hats. Are you hungry?']},
 {id:'d-keys',lv:1,a:'I lost my keys, and they were in my coat. Did you... look in my coat?',b:'And there was only a key in there, right? Only keys?',safe:'coat|keys|key|jacket|pocket',al:'pocket|found',ok:["Oh. Good! And that's all there is in there. Keys!"],t:"Me? I'm fine! Why? Do I look like a man with a coat?",s:['I took the keys, because I was in a hurry.','Yes, your keys are here. Shall we go home?']},
 {id:'d-face',lv:1,a:'Why are you looking at me like that? Is there something on my face?',b:'Is it my hair? Mr Kwok cut it for the... for no reason!',ok:["Oh! Okay. I thought you... Never mind! Soup?"],t:"What am I thinking about? Soup! I'm always thinking about soup!",s:['You have flour on your nose. It looks nice.',"I like your hair. Are you hungry?"]},
 {id:'d-pocket',lv:2,a:"There's nothing in my pocket! Why does everybody look at my pocket?",b:'You looked too! Please say something. Anything! Quick!',ok:["Yes! Let's talk about that. Let's ONLY talk about that!"],t:"Dinner? Yes! Food! I love food! That's a wonderful question!",s:["Let's go home, because I'm hungry.",'It is snowing again. What do you want for dinner?']},
 {id:'d-late',lv:2,a:"I have to work late again. You're not worried, are you?",b:'Are you sure? You can tell me.',safe:'late|work|worried',ok:["Thank you. It isn't for long. The WORK, I mean! The work isn't for long!"],t:"What time? Late. Not too late. I'll walk home quietly, like a cat.",s:["No, I'm fine, but please wear a scarf.","I'll keep some soup for you. When will you be home?"]},
 {id:'d-sleep',lv:3,a:"Uncle Wong says I talk in my sleep. What did I say?",b:'Did I say any names? Or any... things?',ok:["Phew! I mean, how funny! I'll sleep with my mouth closed."],t:"Do YOU talk in your sleep? No? You're so lucky!",s:['You said "one more dumpling, please".','You talked about a goat for ten minutes. Were you hungry?']},
 {id:'d-coco',lv:3,a:"Coco says hello. No, she doesn't! I didn't see Coco! Who's Coco?",b:"I only went in to... to look at a hat! Do you like hats?",ok:["You're so kind. You didn't even laugh."],t:"How was MY day? I went to... places. Good places. I'm sitting down now.",s:['Sit down and drink some tea. You look cold.','I made your favourite soup. How was your day?']}
];
const SORE='coat|jacket|pocket|coco|lumi|lies|lying|hiding|hide|money',PANIC=['Coat? What coat? Oh, THIS coat! It was here when I got here!',"My what? I don't have pockets. I was born without pockets!",'Coco? The lady with the hats? I never met her. She says hi!'];
/* a friend is in the middle of it when Daniel walks in; she ends the sentence. d: Daniel at the door */
const COVER=[
 {id:'v-coco',p:'lumi',by:'coco',lv:1,d:"Hi, you two! What's so funny?",a:'Daniel! We were just talking about the ...',ok:'Yes! That! Exactly that! We love that!'},
 {id:'v-kwok',p:'barber',by:'kwok',lv:1,d:'Good evening! Why did you both stop talking?',a:'Ah! Daniel! She was just asking me about the ...',ok:'Correct! That was the question. I had no answer.'},
 {id:'v-soph',p:'office',by:'sophie',lv:1,d:'Hello! Sophie, why are you standing on a chair?',a:"Daniel! Don't worry, I didn't tell her about the ...",ok:"YES! I didn't tell her about that! Because it's boring!"},
 {id:'v-coco2',p:'lumi',by:'coco',lv:2,d:'Is it a bad time? I can come back.',a:"No, no! She's just so excited about the ...",ok:"So excited! She can't stop! Look at her!"},
 {id:'v-kwok2',p:'barber',by:'kwok',lv:2,d:'You look like two people with a problem.',a:'No problem! We only need to hide the ...',ok:"That's right. It's better if nobody sees that."},
 {id:'v-soph2',p:'office',by:'sophie',lv:2,d:'I could hear you from the street. What is it?',a:"Oh! I was only crying because of the ...",ok:"It's just so sad! And so beautiful! And so sad!"}
];
const CSAMPLE=['snow on the roof','Christmas party on Friday','new teapot','price of eggs','cat in the kitchen','big spider in the bath'],DOK=['Oh! Is that all? I love that!',"Oh. That's... a very normal thing to talk about.",'Really? Good! Great! I was worried for a second.'],DTHIN='About nothing? You were SHOUTING!',DTOLD="Sorry, the kettle's so loud. What did you say?";
/* his coat on the chair, and a friend who only wants to help */
const COAT=[
 {id:'o-coco',p:'lumi',by:'coco',lv:1,a:"His coat is all wet! I'll hang it up for him.",b:"But it's so heavy! What does he carry in here?",ok:"Of course! I didn't touch it! I never touched it!"},
 {id:'o-kwok',p:'barber',by:'kwok',lv:1,a:"There's hair on his coat. I'll give it a good shake.",b:'One small shake! Upside down! Very quick!',ok:'As you like. Hair is good for a coat. It keeps it warm.'},
 {id:'o-soph',p:'office',by:'sophie',lv:1,a:'His coat is on the floor! Let me pick it up for you.',b:"It's no problem! I'll just empty the... I'll just hang it up!",ok:"You're right! I'm not touching it! Look, my hands are up here!"}
];
const CTS=['Please leave it there. We are going home soon.',"Thank you, but he's cold. He needs it in a minute.","Don't worry about the coat. Come and drink your tea!"],CTHIN='No? It is only a coat. Why did you jump?',DCOAT=['My coat! You didn\'t touch it? Good! I mean, thank you!',"There's my coat! I missed it. I was gone for one minute."],DGO="I'll be back in a minute. Don't... do anything!";
const HOTQ={secret:'A secret? Who has a secret?',surprise:'A surprise? What surprise?',box:'A box? What box?',pocket:"A pocket? What's in the pocket?",found:'You found something? What did you find?',promise:'You promised? Who did you promise?'};
const TOLD={coco:"La la la! I can't hear you! I'm only a hat!",kwok:'My ears are closed. I only cut hair.',sophie:'No, no, no! Put the words back!',bf:DTOLD},TOLD2='Oh! Oh my. I heard nothing. Nothing at all!';
const HOTFACE={coco:"Look at your face! It's redder than my curtains!",kwok:'Your face is as red as my barber pole. The RED part.',sophie:"You're so red! Are you ill? Am I red? We're both so red!",bf:"You're all red! Is it hot? I'm hot. It's this coat. No! Not the coat!"},HOTFACE2='Your face is as red as a tomato. Drink some water!';
const HUH='Sorry, what does that mean?',LATER="Never mind. I'll ask Auntie Fong. She knows everything.",LATER2="Never mind. I'll ask the cat.",LIAR='Really? Your ears say something different.';
const TWICE={ask:'You always answer with a question. I noticed!',new:'And now you changed the subject again! You are good.',half:'Mm. "Because, because, because." You always have a reason!'};
const FLEE={coco:"Is that the time? I have to feed my hats!",kwok:'I forgot something. I forgot what. Goodbye!',sophie:"The phone! Did you hear it? I'll get it! It's very far away!",fong:'My soup is on the fire. I think. Goodbye, dear!',lily:'I have to water something! Anything!',lau:'Oh! My chess! It is my turn. Since Tuesday.',wong:"My bus! It's leaving! I'm the driver!",eric:'I hear a meeting. I love meetings. Bye!',mei:'I have homework. I love homework. Goodbye!',chen:'I have a class now. I think I have two.',mrslee:'My bread! I smell my bread!',bf:"I left something at work. I left... work, at work!"};
const DEMO={id:'demo',by:'',a:'So! How are you? How is everything?',b:'',th:'',k:'busy|snow|because',ok:['Good! Me too! Everything is so normal!'],t:"Me? I'm fine! I'm so fine! Do I look strange?",s:["I'm busy, but I'm fine. How are you?"]};
/* the two who stay behind, and the walk home. kept: she never said it */
const AFTER={good:[["She doesn't know anything.","Not one thing. We're so good at this!"],['Did I say something wrong?','You? No! You were as quiet as a drum.']],bad:[['Did she just say it?',"Say what? I heard nothing. YOU heard nothing. Biscuit?"]]};
const HOME={good:[[['bf','What did you talk about in there?'],['nar','The weather.'],['bf','For a whole hour?'],['nar','There was a lot of weather.']],[['bf','Your face is very red.'],['nar',"It's the cold. Yours is red, too."],['bf',"Yes. It's very cold."],['nar','Very, very cold.']],
  [['bf','Everybody is so strange today.'],['nar',"They're always strange. That's why we came home."],['nar','Is your coat warm enough?'],['bf','My coat is PERFECT. Nobody needs to touch my coat!']]],
 bad:[[['bf','You know, the kettle was so loud in there.'],['nar','Yes. So loud.'],['bf',"I didn't hear one word."],['nar','Good. Me neither.']]]};

/* ---------- is it a good way out? ---------- */
const BAN=/\b(rings?|jade|propos\w*|marr(y|ied|iage|ies|ying)|weddings?|husband|wife|engage\w*|fianc\w*|brides?|diamonds?|jewel\w*)\b/i,NEAR=/\b(found|find|finds|saw|see|opened|open|know|knew|knows|looked|look)\b[^.!?]*\b(box|pockets?|inside|what's in|what is in)\b/i;
const HOT=/\b(secrets?|surprises?|box|pockets?|found|promise[ds]?)\b/i,THIN=/^\W*((no|nah|nope|yes|yeah|ok|okay|well|hm+|oh|um|uh|er|maybe|sorry|please|i|it|it's|is|was|just|really)\W+)*(nothing|none|nowhere|nobody|no|nope|yes|yeah|okay|ok|good|fine|maybe|sorry|sure|hm+|um|uh|not much|nothing much|nothing new|normal)?\W*$/i;
const NOSAY=/\b((can't|cannot|can not|won't|don't want to|not going to|not allowed to|mustn't) (say|tell|talk)|not telling|no comment|don't (know|remember)|no idea|forgot|it's a secret|ask (him|daniel))\b/i;
const NOTNO=/^\W*(no|not|never|i'm not|i am not|i didn't|i did not|i don't|i do not|i wasn't|it isn't|it's not|it is not|you're wrong)\b/i;
const YESNO=/^\W*(yes|no|yeah)?\W*(i|he|it|they|we)('m| am| is| was| did| do| does| can| could| have)?( not|n't)?( (do|did|didn't|don't|can|can't))?\W*$/i,IDK="You don't know? But your face knows!",CANT="You can't say it? So there IS something!",MORE="That's a very short answer. And? And?";
const flat=s=>String(s||'').replace(/[\u2018\u2019]/g,"'").replace(/\s+/g,' ').trim(),words=s=>(flat(s).match(/[a-z0-9']+/gi)||[]);
function way(s,q,kind){s=flat(s);const FT=global.FreeTalk,n=words(s).length;if(!n)return {w:'empty'};
 if(BAN.test(s)&&!/\b(phone|telephone|bell|door ?bell)s?\b/i.test(s)||NEAR.test(s)&&!(q.safe&&/\bkeys?\b/i.test(s)))return {w:'told'};
 if(kind==='cover')return THIN.test(s)||NOSAY.test(s)?{w:'thin'}:HOT.test(s)?{w:'hot',h:hotOf(s)}:{w:'save'};
 const r=FT.judge(s,{verb:'any',words:(q.k||'').split('|').filter(Boolean),min:3,noDodge:true}),ask=r.askN;
 if(kind==='coat'){if(THIN.test(s)||n<2)return {w:'thin',r};if(HOT.test(s))return {w:'hot',h:hotOf(s),r};return r.why==='noverb'&&!ask&&!/\b(please|thank|thanks|don't|no need|leave|later)\b/i.test(s)?{w:'huh',r}:{w:'stop',r};}
 if(HOT.test(s)&&(q.al||'').split('|').indexOf(hotOf(s))<0&&!/\bfound (out )?(a|my|some|that|your)\b/i.test(s))return {w:'hot',h:hotOf(s),r};
 if(ask)return {w:'ask',r};
 if(NOSAY.test(s)&&n<9&&!/\bbecause\b/i.test(s))return {w:'thin',th:/know|remember|idea|forgot/i.test(s)?IDK:CANT,r};
 if(THIN.test(s)||YESNO.test(s))return {w:'thin',r};if(r.n<3)return {w:'thin',th:MORE,r};
 if(q.no&&NOTNO.test(s)&&r.n<6&&!/\b(because|but|so)\b/i.test(s)&&new RegExp('\\b('+q.no+')\\b','i').test(s))return {w:'lie',r};
 if(r.why==='noverb'&&r.n<5)return {w:'huh',r};
 return {w:r.hits.length||/\b(because|so)\b/i.test(s)?'half':'new',r};}
function hotOf(s){const m=(HOT.exec(s)||['',''])[1].toLowerCase();return m.replace(/^promise.*/,'promise').replace(/^(box|pocket|secret|surprise)s$/,'$1');}
const LABEL={ask:'A question back!',half:'Half the truth!',new:'A new subject!',save:'Good save!',stop:'Nice and polite!',thin:'Too short!',lie:'Your face says no!',huh:'What was that?',hot:'Too close!',told:'Oh no!'};
let USED=[];

/* ---------- drawing ---------- */
function wrap(c,s,w,fs){const out=[];let l='';for(const x of String(s).split(/\s+/)){const t=l?l+' '+x:x;if(l&&textW(c,t,fs)>w){out.push(l);l=x;}else l=t;}if(l)out.push(l);return out;}
/* a red face: the painted face with the red laid over it, first the cheeks, then all of it (kept, 7 steps) */
const ART={};
function red(who,fr,k){const F=FACE[who],im=pic(C+F[0]+'.png');if(!im)return null;k=Math.max(0,Math.min(6,Math.round(k*6)));const key=who+fr+'|'+k,h=ART[key];if(h)return h;const n=/^soft/.test(F[0])?256:im.naturalWidth,cv=document.createElement('canvas');cv.width=cv.height=256;const q=cv.getContext('2d');q.imageSmoothingEnabled=n!==256&&n>300;q.drawImage(im,fr*n,0,n,n,0,0,256,256);
 if(k){const s=document.createElement('canvas');s.width=s.height=64;const p=s.getContext('2d'),dot=(x,y,rx,ry,a)=>{p.globalAlpha=a;p.fillStyle='#f0252f';for(let j=-Math.ceil(ry);j<=ry;j++){const w=Math.round(rx*Math.sqrt(Math.max(0,1-j*j/(ry*ry))));if(w>0)p.fillRect(Math.round(x)-w,Math.round(y)+j,w*2,1);}};
  if(k>3)dot(F[5],F[6],F[7]?14:17,17+(k>5?2:0),0.12*(k-3));for(const [x,y] of [[F[1],F[2]],[F[3],F[4]]]){dot(x,y,5+k*0.5,3+k*0.35,0.1+k*0.045);dot(x,y,3+k*0.4,2+k*0.25,0.12+k*0.05);}
  if(k>2)dot(F[5]+(F[7]?2:0),(F[2]+F[4])/2-1,2,1.6,0.1*k-0.1);
  const m=document.createElement('canvas');m.width=m.height=256;const w=m.getContext('2d');w.imageSmoothingEnabled=false;w.drawImage(s,0,0,256,256);w.globalCompositeOperation='destination-in';w.drawImage(cv,0,0);q.globalCompositeOperation='multiply';q.drawImage(m,0,0);q.globalCompositeOperation='source-over';q.globalAlpha=0.35;q.drawImage(m,0,0);}
 return ART[key]=cv;}
/* a head and shoulders behind the table: x its middle, y where it is cut, b its size; o {side it looks to, mouth 0 shut 1 talk 2 glad 3 oops, red, t, seed} */
function bust(c,who,x,y,b,o){const F=FACE[who],soft=/^soft/.test(F[0]),t=o.t,f=soft?(o.mouth===2?4:o.mouth===3?5:o.mouth===1?[2,3,2,0][Math.floor(t*8)%4]:(t+o.seed)%3.7>3.55?1:0):0,im=red(who,f,o.red||0);if(!im)return;
 const hop=Math.round(Math.sin(t*1.8+o.seed)*1.4)+(o.mouth===1&&!soft?Math.round(Math.abs(Math.sin(t*9))*3):0)+(o.red>0.8?Math.round(Math.sin(t*46)*1.2):0),top=Math.round(y-b+3-hop+(o.drop||0));
 c.save();c.beginPath();c.rect(x-b,-20,b*2,y+20);c.clip();if(F[7]&&o.look<0){c.translate(x*2,0);c.scale(-1,1);}c.imageSmoothingEnabled=b<256;c.imageSmoothingQuality='high';c.drawImage(im,x-b/2,top,b,b);c.restore();c.imageSmoothingEnabled=false;return top;}
function bubble(c,s,tx,ty,o){const fs=o.fs,lh=fs+4,ls=wrap(c,s,o.w,fs),w=Math.max(...ls.map(l=>textW(c,l,fs)))+24+(o.ear?18:0),h=ls.length*lh+12,x=Math.round(Math.max(o.x0,Math.min(o.x1-w,tx-w/2))),y=o.y;
 panel(c,x,y,w,h,o.fill||'#ffffff',{foot:o.foot});const q=Math.max(x+14,Math.min(x+w-14,tx));for(let i=0;i<9;i++){R(c,q-8+i,y+h-1.6+i,16-2*i,1.4,INK);if(i<8)R(c,q-6.4+i,y+h-2.4+i,Math.max(0,12.8-2*i),1.4,o.fill||'#ffffff');}
 ls.forEach((l,i)=>text(c,l,x+12,y+5+lh/2+i*lh,fs,o.ink));if(o.ear)P.speaker(c,x+w-20,y+h/2-7,o.on,o.t);return {x,y,w,h};}
/* her big mug: full 0 to 1. x its middle, y its foot */
function mug(c,x,y,z,full,t,col){const r=(a,b,w,h,f)=>R(c,x+a*z,y+b*z,w*z,h*z,f);r(15,-25,10,4,INK);r(21,-23,4,15,INK);r(15,-12,10,4,INK);r(16,-23.5,6,1.5,'#ff9a8a');r(-17,-31,34,31,INK);r(-15,-29,30,27,col||'#cf4436');r(-15,-29,30,3,'#7c1f1c');if(full>0.03)r(-14,-28.5+(1-full)*0,28,2,'#c9782e');r(-15,-26,4,22,'#ea7566');r(11,-26,4,24,'#a5322a');r(-15,-4,30,2,'#a5322a');
 for(const [a,b] of [[0,-20],[0,-12],[-4,-16],[4,-16],[-3,-19],[3,-19],[-3,-13],[3,-13],[0,-16]])r(a-1.2,b,2.4,2.4,'#fff4dc');r(-17,-32,34,2,INK);
 for(let i=0;i<(full>0.03?2+(full>0.6?1:0):0);i++)for(let k=0;k<6;k++){c.globalAlpha=0.7*(1-k/7);r((i-1)*8+Math.sin(t*2.3+k*0.9+i*2)*2.4,-37-k*3.4-(t*6+i)%3.4,3.2,3.2,'#ffffff');}c.globalAlpha=1;}
/* the kettle on its little plate: hot 0 to 1; at 1 it whistles */
function kettle(c,x,y,z,hot,t){const w=hot>=1?Math.round(Math.sin(t*50)):0,r=(a,b,q,h,f)=>R(c,x+w+a*z,y+b*z,q*z,h*z,f);c.globalAlpha=0.3;step(c,x-22*z,y-2*z,46*z,6*z,'#1a0c05');c.globalAlpha=1;R(c,x-20*z,y-3*z,40*z,5*z,INK);R(c,x-18*z,y-2*z,36*z,2.6*z,'#8b6a4a');
 r(-27,-22,5,4,INK);r(-24,-20,5,10,INK);r(-20,-14,6,8,INK);r(-25,-21,3,2.4,'#dfe6ea');r(-22.5,-18,3,8,'#aab7c0');r(-16,-24,32,21,INK);r(-18,-19,36,14,INK);r(-14,-22,28,17,'#aab7c0');r(-16,-17,32,10,'#aab7c0');r(-14,-22,8,15,'#dfe6ea');r(8,-20,6,14,'#7f8e99');r(-10,-27,20,4,INK);r(-8,-26,16,2,'#dfe6ea');r(-2,-31,5,5,INK);r(-1,-30,3,3,'#cf4436');
 r(-14,-40,28,3,INK);r(-15,-39,3,14,INK);r(12,-39,3,14,INK);r(-12,-39,24,1.4,'#8b5a34');
 if(hot>0.35){const n=hot>=1?9:4;for(let k=0;k<n;k++){c.globalAlpha=0.85*(1-k/n)*Math.min(1,hot);const q=((t*(hot>=1?1.5:0.5)+k/n)%1),w=4+q*(hot>=1?11:6);c.globalAlpha=0.8*(1-q)*Math.min(1,hot);r(-28-q*(hot>=1?16:5)-w/2+Math.sin(t*3+k*2)*1.6,-24-q*(hot>=1?26:20)-w/2,w,w,'#ffffff');}c.globalAlpha=1;}}

MG.titles.secret='Keep the Secret';
MG.register('secret',function(){
 const g={view:{minH:288},rulebook:true,controls:'tap',clock:[0,58,50,44],cfg:{warm:1,rush:2},minWords:4,maxWords:8,title:'KEEP THE SECRET',capX:374,outro:true,typing:true,countPic:(c,x,y)=>P.mug(c,x,y,'#c9782e',null,true)};
 g.makeWords=function(list,ctx,o){const lv=this.level=Math.max(1,Math.min(3,(o&&o.level)|0||1)),at=ctx&&ROOM[ctx.place]?ctx.place:pick(Object.keys(ROOM));this.place=at;this.room=ROOM[at];this.host=this.room.host;this.voice=this.host;this.cfg={warm:1,rush:lv+1};
  this.card={host:this.room.name,face:C+(at==='lumi'?'portrait-boutique-owner':FACE[this.host][0])+'.png',goal:"Don't tell anyone what you found in Daniel's coat."};
  return S.take(['trust','surprise','talk','true','keep','secret'].filter(S.word).concat(list||[]),ctx,{n:7,month:12}).map(w=>Object.assign(w,{isNew:false}));};
 g.init=function(rt){this.rt=rt;this.ph='';this.st=null;this.P={};this.heat=0.1;this.calm=0.1;this.carry=0;this.tea=1;this.ket=0.2;this.cupK=0;this.sip=false;this.last='';this.bub=null;this.said=0;this.sid=(this.sid|0)+1;this.told=0;this.kept=0;this.label=null;this.far=null;this.coat=null;this.fade=0;this.ended=false;this.jolt=0;this.beat=0;this.gy=260;this.used={};this.street=0;this.out=false;this.lost=0;
  this.plan=[null,['host','visit','mix'],['visit','host2','mix','host'],['host2','visit2','him','coat','cover']][this.level].slice();
  S.preload([W+this.room.bg+'.png',C+HER+'.png',C+'soft-him.png',C+FACE[this.host][0]+'.png',W+'prop-dec-coat.png',W+'bg-dec-street.png'].concat(S.hostPics('him-winter'),S.hostPics('cx-her')));this.onView(rt.vw);};
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),strip=(global.innerHeight<=340?68:74)/v.u,ex=Math.max(0,fl-300);this.sh=S.shift(this.rt,this.room.cut);this.top=44+v.top;this.ty=Math.round(fl-strip-18-ex*0.16);this.b=Math.round(Math.max(118,Math.min(232,this.ty-this.top-40)));this.nb=Math.round(this.b*0.96);this.fs=fl>400?18:16;this.xs=[Math.round(this.nb*0.5+22),Math.round(640-this.nb*0.5-22)];this.z=fl>400?1.5:1.2;};
 g.begin=function(){const h=this.host;this.P[h]={id:h,side:-1,k:0,tk:1,lean:0,nb:0};this.run([()=>()=>this.P[h].k>0.98],()=>this.next());};

 /* ---------- one thing after the other: a step starts something and returns how to know it is over ---------- */
 g.run=function(st,then){this.st=st;this.sthen=then;this.cond=null;this.ph='act';};
 g.speak=function(v,s,o){const rt=this.rt;this.bub=Object.assign({who:v,s,shown:true},o||{});this.said=0;this.skip=false;S.speak(rt,[[v,s]]);const need=(0.75+s.length*0.045)/Math.max(0.9,Math.min(1.35,rt.speed()));return ()=>{if(this.said>=need&&!(rt.talkT>0)||this.skip){this.skip=false;this.bub=null;rt.talkT=0;return true;}return false;};};
 g.say=function(v,s){return ()=>this.speak(v,s);};
 g.other=function(id){for(const k in this.P)if(k!==id&&this.P[k].tk>0)return this.P[k];return null;};
 /* somebody sits down on the free side; whoever sat there goes */
 g.enter=function(id,side,bell){return ()=>{const me=this.P[id];if(me&&me.tk>0)return 0;const o=this.other(id);side=side||(o?-o.side:1);const at=Object.keys(this.P).map(k=>this.P[k]).find(p=>p.id!==id&&p.side===side&&p.tk>0);if(at)at.tk=0;if(bell)P.bell();this.P[id]={id,side,k:0,tk:1,lean:0,nb:id==='bf'?0.5:0,wait:at?0.35:0};return ()=>this.P[id].k>0.98;};};
 g.leave=function(id,quick){return ()=>{const p=this.P[id];if(!p)return 0;p.tk=0;return quick?0.1:()=>!this.P[id];};};
 /* out on one side and in on the other: the same question from behind her */
 g.round=function(id){return ()=>{const p=this.P[id];if(!p)return 0;const o=this.other(id);[p,o].forEach(q=>{if(q)q.swap=true;});Sound.tone(300,0.3,'sine',0.05,520);return ()=>!p.swap&&p.k>0.98;};};
 g.go=function(id){return ()=>{const p=this.P[id];if(p)p.lean=0;return 0;};};

 /* ---------- what comes next ---------- */
 g.choose=function(f){let l=Q.filter(q=>q.p.split('|').indexOf(this.place)>=0&&f(q)&&q.lv<=this.level&&!this.used[q.id]);const fresh=l.filter(q=>USED.indexOf(q.id)<0),top=(fresh.length?fresh:l).filter(q=>q.lv===this.level);l=top.length&&Math.random()<0.7?top:fresh.length?fresh:l;if(!l.length)l=Q.filter(q=>q.p.split('|').indexOf(this.place)>=0&&f(q)&&q.lv<=this.level);const q=pick(l);this.used[q.id]=1;USED=USED.filter(x=>x!==q.id).concat(q.id).slice(-26);return q;};
 g.next=function(){const rt=this.rt;if(rt.dead||rt.failed||rt.ending)return;const t=rt.nextTurn();if(!t){this.finish();return;}
  if(this.wasDemo){this.last='';this.tea=1;this.ket=0.35;}this.wasDemo=!!t.demo;this.tries=0;this.more=null;this.coat=null;this.kind='ask';let k=t.demo?'demo':t.phase==='finale'?'him':this.plan.shift()||pick(['host','visit']);if(k==='mix')k=pick(['cover','coat']);const h=this.host,st=[],bf=this.P.bf;
  const host=q=>q.by===h,guest=q=>q.by!==h;
  if(k==='demo'){this.cur=Object.assign({},DEMO,{by:h});}
  else if(k==='host'||k==='host2'){this.cur=this.choose(host);if(bf)st.push(this.leave('bf',true));st.push(this.enter(h));if(k==='host2')this.more=this.choose(guest);}
  else if(k==='visit'||k==='visit2'){this.cur=this.choose(guest);st.push(this.enter(this.cur.by,0,true));if(k==='visit2')this.more=this.choose(host);}
  else if(k==='him'){this.cur=pick(HIM.filter(q=>q.lv<=this.level&&!this.used[q.id]).filter((q,i,a)=>this.level<3||a.every(x=>x.lv<2)||q.lv>1));this.used[this.cur.id]=1;this.cur=Object.assign({by:'bf',th:'Nothing? Are you sure? Is it my coat?',k:''},this.cur);st.push(this.enter('bf',0,true));}
  else{const l=(k==='cover'?COVER:COAT).filter(q=>q.p===this.place&&q.lv<=this.level);this.cur=pick(l.length>1&&this.level>1?l.filter(q=>q.lv>1):l);this.kind=k;st.push(this.enter(h));const o=this.other(h);if(o&&(k==='cover'||o.id!=='bf'))st.push(this.leave(o.id));
   if(k==='cover'){st.push(()=>{const p=this.P[h];return p&&p.side>0?this.round(h)():0;},()=>{P.bell();this.far={x:this.room.door,tx:this.room.door-(this.room.door>640?70:36),v:90,d:0};return 0.7;},this.say('bf',this.cur.d));}
   else st.push(this.enter('bf',0,true),this.say('bf',DGO),()=>{const s=this.P.bf?this.P.bf.side:1;this.coat={side:s,k:0};return 0.4;},this.leave('bf'));}
  this.run(st,()=>this.ask(this.cur.a));};
 g.ask=function(s){const rt=this.rt,q=this.cur;this.ph='ask';this.said=0;this.txt='';this.hots=0;this.bub={who:q.by,s,shown:rt.written()||this.tries>0||this.kind==='cover',ask:true};this.line=s;S.speak(rt,[[q.by,s]],rt.turn&&rt.turn.slow&&this.level<3||rt.dir.slow);this.openT=0.3;this.idle=0;const cl=rt.turn.clock;if(cl&&!rt.turn.warmed){rt.turn.warmed=true;cl.t=cl.max*(1-this.carry);}};
 g.openStrip=function(){const rt=this.rt,q=this.cur,id=++this.sid,au=rt.isAuto(),sp=rt.timeScale*(rt.ff?6:1),k=this.kind;this.ph='wait';this.demoT=0;
  global.FreeTalk.ask({parent:rt.cv.parentNode||document.body,question:this.bub&&this.bub.shown?this.line:'',placeholder:k==='cover'?'Finish it for them. About the ...':'',samples:k==='cover'?CSAMPLE:k==='coat'?CTS:q.s,auto:au?this.auto():false,speed:sp,onHint:()=>this.hinted(),onHear:()=>this.onHear(),onText:s=>this.typed(s)})
   .then(r=>{if(this.sid===id&&!rt.dead&&r.how!=='closed')this.got(r.text);});};
 g.auto=function(){const rt=this.rt,k=this.kind;if(!rt.turn.demo&&Math.random()<rt.err)return this.tries||Math.random()<0.6?pick(['Nothing.','No!','Um, nothing.']):'I saw his pocket!';const l=k==='cover'?CSAMPLE:k==='coat'?CTS:this.cur.s;return l[(rt.dir.total+(this.last==='ask'?0:1))%l.length];};
 g.hinted=function(){const rt=this.rt;if(rt.turn&&!rt.turn.hint){rt.turn.hint=true;rt.ctx.hints=(rt.ctx.hints|0)+1;Sound.pop();}if(this.bub)this.bub.shown=true;};
 g.onHint=function(){if(this.ph!=='wait')return;this.hinted();global.FreeTalk.hint();};
 g.onHear=function(){if(this.ph==='wait'&&this.line)S.speak(this.rt,[[this.cur.by,this.line]],this.rt.dir.slow);};
 /* the words that are too close make her heart jump while she is still writing them */
 g.typed=function(s){this.idle=0;this.txt=s;const t=flat(s),n=(BAN.test(t)?2:0)+(HOT.test(t)&&(this.cur.al||'').split('|').indexOf(hotOf(t))<0?1:0)+(this.cur.by==='bf'&&this.sore(t)?1:0);if(n>this.hots){this.jolt=1;const cl=this.rt.turn&&this.rt.turn.clock;if(cl)cl.t=Math.max(Math.min(cl.t,3),cl.t-cl.max*0.13);this.thump(1);}this.hots=n;};
 g.sore=function(s){const safe=(this.cur.safe||'').split('|'),m=new RegExp('\\b('+SORE.split('|').filter(w=>safe.indexOf(w)<0).join('|')+')s?\\b','i').exec(s);return m?m[1].toLowerCase():'';};
 g.thump=function(v){Sound.tone(66,0.13,'sine',0.16*v,42);Sound.tone(58,0.16,'sine',0.13*v,38,0.17);};

 /* ---------- what she said, and what they make of it ---------- */
 g.got=function(s){const rt=this.rt,t=rt.turn,q=this.cur,who=q.by;if(rt.ending||rt.failed||!t||t.done||this.ph!=='wait')return;const r=way(s,q,this.kind);if(r.w==='empty'){this.openStrip();return;}
  this.sip=false;const cl=t.clock,left=S.left(rt),st=[],p=this.P[who],w=r.w,good=/^(ask|half|new|save|stop)$/.test(w);if(cl)t.clock=null;this.bub={who:'nar',s:flat(s),shown:true,mine:true};this.said=0;
  st.push(()=>Math.min(1.5,0.5+s.length*0.018));
  if(!good){this.fail(w,r,st,t,cl);return;}
  const same=w===this.last&&!t.demo&&this.level>1&&TWICE[w]&&!this.used['2'+w];if(same)this.used['2'+w]=1;this.last=w;this.carry=same?0.34:left==null?0:Math.max(0,Math.min(0.3,(0.7-left)*0.5));this.calm=0.1;if(!t.demo)this.kept++;
  const poke=who==='bf'&&this.sore(flat(s)),hits=r.r?r.r.hits:[];
  st.push(()=>{this.label={s:poke?'Poor Daniel!':LABEL[w],t:0,ok:!poke};rt.fxRight(320+this.b*0.62,this.ty-this.b*0.55);if(t.special)rt.fxHearts(320,this.ty-this.b);if(poke)rt.slip(t);if(!t.demo)hits.slice(0,3).forEach(x=>{if(S.word(x))rt.test(x,true);});const id=hits.find(x=>S.word(x)&&!this.used['w:'+x]);if(id&&!t.demo){this.used['w:'+id]=1;const wd=S.word(id),i=rt.dir.met.indexOf(t.word),o=Object.assign({},wd,wd.pic===true?{}:{draw:S.hearIcon});if(i>=0)rt.dir.met[i]=o;t.word=o;}return 0.25;});
  const mend=r.r&&r.r.slip&&r.r.slip.say&&this.kind==='ask'?r.r.slip.say:'';if(mend)st.push(this.say(who,mend));
  if(this.kind==='cover'){st.push(()=>{this.far=null;return 0;},this.enter('bf'),()=>{const b=this.P.bf;if(b)b.nb=0.7;return 0;},this.say('bf',pick(DOK)),()=>{p.nb=0.9;return 0.1;},this.say(who,q.ok));}
  else if(this.kind==='coat'){st.push(()=>{if(p)p.reach=0;return 0.35;},this.say(who,q.ok),()=>{this.coat=null;return 0;},this.enter('bf',0),()=>{const b=this.P.bf;if(b)b.nb=0.8;return 0;},this.say('bf',pick(DCOAT)));}
  else if(poke){st.push(()=>{if(p){p.nb=Math.min(1,p.nb+0.4);}return 0.15;},this.say(who,PANIC[/pocket|money/.test(poke)?1:/coco|lumi/.test(poke)?2:0]));if(t.phase!=='finale'&&Math.random()<0.6)st.push(this.say(who,FLEE.bf),this.leave(who));}
  else if(w==='ask'){st.push(()=>{if(p){p.nb=Math.min(1,p.nb+0.6);p.lean=-0.4;}for(let i=0;i<4;i++)Sound.tone(420+i*90,0.07,'triangle',0.05,null,i*0.06);return 0.2;},this.say(who,q.t));if(p&&p.nb>=0.55&&!t.demo&&t.phase!=='finale'){st.push(this.say(who,FLEE[who]),()=>{this.label={s:'You win!',t:0,ok:true};Sound.star(1);return 0.1;},this.leave(who));}else if(same)st.push(this.say(who,TWICE.ask));}
  else{st.push(this.say(who,same?TWICE[w]:pick(q.ok)));if(p)p.nb=Math.min(1,p.nb+0.12);}
  const m=this.more;if(m&&!t.demo){this.more=null;st.push(this.go(who));this.run(st,()=>{const c=cl?{t:cl.max*0.72*(1-this.carry),max:cl.max*0.72}:null;this.cur=m;this.kind='ask';this.tries=0;this.run([this.enter(m.by,0,m.by!==this.host)],()=>{t.clock=c;t.warmed=true;this.ask(m.a);});});return;}
  st.push(()=>{rt.endTurn(t);return this.go(who)();});this.run(st,()=>this.next());};
 g.fail=function(w,r,st,t,cl){const rt=this.rt,q=this.cur,who=q.by,p=this.P[who],k=this.kind,heart=w==='told'||this.tries>0;
  st.push(()=>{this.label={s:LABEL[w],t:0,ok:false};this.heat=Math.min(1,this.heat+0.25);this.calm=0.75;Sound.wrong();if(w==='told'){this.told++;this.shakeAll=0.5;if(p)p.nb=1;}return 0.2;});
  const line=w==='told'?(k==='cover'?DTOLD:TOLD[who]||TOLD2):w==='hot'?HOTQ[r.h]||HOTQ.secret:w==='lie'?q.c||LIAR:w==='huh'?HUH:k==='cover'?DTHIN:k==='coat'?CTHIN:r.th||q.th||'Nothing? Really nothing?';
  st.push(this.say(k==='cover'&&w!=='hot'?'bf':who,line));
  if(heart){st.push(()=>{if(!t.demo){rt.fxWrong(320+this.b*0.62,this.ty-this.b*0.55);rt.markMiss(t);this.lost++;}return 0.25;});if(w!=='told'&&k!=='cover')st.push(this.say(who,who==='fong'?LATER2:LATER));
   st.push(()=>{rt.endTurn(t);this.calm=0.2;this.carry=0.1;this.far=null;this.coat=null;return this.go(who)();});this.last='';this.run(st,()=>{if(!rt.failed)this.next();else this.over();});return;}
  this.tries++;rt.slip(t);const back=k==='cover'?q.a:q.b||q.a;
  st.push(()=>{this.calm=0.3;return 0;});if(k==='ask'&&who!==''&&!t.demo)st.push(this.round(who));
  this.run(st,()=>{if(cl){t.clock=cl;cl.t=Math.max(cl.t,cl.max*0.62);}this.ask(back);});};
 g.onTimeUp=function(turn){const rt=this.rt,who=this.cur.by;this.sid++;global.FreeTalk.close();this.sip=false;if(rt.failed){this.over();return;}this.calm=1;this.lost++;this.label=null;const st=[()=>{this.shakeAll=0.4;return 0.3;},this.say(this.kind==='cover'?'bf':who,this.kind==='cover'?HOTFACE.bf:HOTFACE[who]||HOTFACE2)];
  st.push(()=>{rt.endTurn(turn);this.calm=0.2;this.carry=0.1;this.far=null;this.coat=null;return this.go(who)();});this.last='';this.run(st,()=>this.next());};
 g.over=function(){this.sid++;try{global.FreeTalk.close();}catch(e){}this.ph='end';this.bub=null;this.sip=false;};
 g.dim=function(f){this.fade=0.001;this.fadeF=f;return ()=>!(this.fade>0);};

 /* ---------- the end: those who stay behind, and the walk home ---------- */
 g.finish=function(){if(this.ended)return;this.ended=true;const rt=this.rt,h=this.host,o={lumi:'fong',barber:'wong',office:'eric'}[this.place],good=!this.told,a=pick(AFTER[good?'good':'bad']),l=pick(HOME[good?'good':'bad']);
  const st=[()=>this.dim(()=>{this.out=true;this.P={};this.coat=null;this.far=null;this.calm=0;this.heat=0;}),this.enter(o,1),this.enter(h,-1),()=>{this.P[h].nb=0.8;this.P[o].nb=0.6;return 0.2;},this.say(o,a[0]),this.say(h,a[1]),()=>this.dim(()=>{this.street=0.001;this.P={};}),()=>0.8];
  l.forEach((x,i)=>{st.push(this.say(x[0],x[1]));if(i===l.length-1)st.push(()=>{rt.fxHearts(320,Math.min(rt.vw.H-150,this.gy-150));Sound.star(2);return 1.1;});});this.run(st,()=>{this.ph='end';rt.endRound();});};

 /* ---------- her hands ---------- */
 g.kBox=function(){return {x:this.kx-34*this.z,y:this.ty-32*this.z,w:66*this.z,h:48*this.z};};
 g.onDown=function(x,y){if(this.ph!=='wait'||global.FreeTalk&&global.FreeTalk.isUp())return false;const k=this.kBox();if(this.ket>=1&&x>k.x-6&&x<k.x+k.w+6&&y>k.y-14&&y<k.y+k.h+10){this.pour();return true;}
  if(x>320-this.b*0.55&&x<320+this.b*0.5+50*this.z&&y>this.ty-this.b&&y<this.ty+24){if(this.tea<=0.02){this.label={s:'The cup is empty!',t:0,ok:false};Sound.pop();return false;}this.sip=true;Sound.pick();return true;}return false;};
 g.onUp=function(){this.sip=false;};
 g.pour=function(){this.ket=0;this.pourT=1;this.tea=1;const cl=this.rt.turn&&this.rt.turn.clock;if(cl)cl.t=Math.min(cl.max,cl.t+cl.max*0.12);for(let i=0;i<6;i++)Sound.tone(500+i*60,0.08,'sine',0.04,null,i*0.07);};
 g.onTap=function(x,y){if(this.ph==='act'&&this.said>0.4&&this.bub&&!this.bub.mine){this.skip=true;this.rt.talkT=0;try{global.Snd&&Snd.stop&&Snd.stop();}catch(e){}return true;}const b=this.bb;if(this.ph==='wait'&&b&&x>b.x&&x<b.x+b.w&&y>b.y&&y<b.y+b.h+6){this.onHear();return true;}return false;};
 g.onKeyName=function(){if(this.ph==='act')this.onTap(0,0);return true;};

 g.update=function(dt){const rt=this.rt,t=rt.turn,FT=global.FreeTalk;this.said+=dt;if(this.label){this.label.t+=dt;if(this.label.t>1.7)this.label=null;}if(this.jolt>0)this.jolt=Math.max(0,this.jolt-dt*2.4);if(this.pourT>0)this.pourT=Math.max(0,this.pourT-dt*1.1);if(this.shakeAll>0)this.shakeAll-=dt;if(this.street)this.street+=dt;
  if(this.fade>0){const f=this.fade;this.fade+=dt*3.2;if(f<1&&this.fade>=1&&this.fadeF){const h=this.fadeF;this.fadeF=null;h();}if(this.fade>=2)this.fade=0;}
  for(const id in this.P){const p=this.P[id];if(p.wait>0){p.wait-=dt;continue;}if(p.swap){p.k-=dt*3.4;if(p.k<=0){p.k=0;p.side=-p.side;p.swap=false;p.lean=0;}continue;}const d=p.tk-p.k;p.k+=Math.sign(d)*Math.min(Math.abs(d),dt*2.6);if(p.tk<=0&&p.k<=0){delete this.P[id];continue;}}
  const f=this.far;if(f){const dx=f.tx-f.x,m=f.v*dt;if(Math.abs(dx)>m){f.x+=Math.sign(dx)*m;f.d+=m;f.mv=true;}else{f.x=f.tx;f.mv=false;}}
  if(this.coat)this.coat.k=Math.min(1,this.coat.k+dt*3);
  if(rt.failed&&this.ph!=='end'){this.over();return;}
  const wait=this.ph==='wait',cl=t&&t.clock;
  /* her face */
  let to=this.calm;if(wait){this.demoT+=dt;to=cl?0.08+0.92*(1-Math.max(0,cl.t/cl.max)):0.15+Math.min(0.5,this.demoT*0.14);}if(this.cupK>0.8)to-=0.25;this.heat+=(Math.max(0,to)-this.heat)*Math.min(1,dt*(wait?4:1.6));
  this.beat-=dt;if(this.heat>0.55&&this.ph!=='end'&&!this.street&&this.beat<=0){this.beat=1.15-this.heat*0.62;this.pulse=1;this.thump(this.heat*0.55);}if(this.pulse>0)this.pulse=Math.max(0,this.pulse-dt*2.6);
  /* the cup and the kettle */
  const up=this.sip&&this.tea>0.01&&wait;this.cupK+=((up?1:0)-this.cupK)*Math.min(1,dt*11);if(up&&this.cupK>0.8){const a=Math.floor(this.tea*8);this.tea=Math.max(0,this.tea-dt*(this.level>2?0.36:0.28));if(Math.floor(this.tea*8)!==a)Sound.tone(240+Math.random()*60,0.12,'triangle',0.05,420);if(cl)cl.t=Math.min(cl.max,cl.t+dt*cl.max*0.24);if(this.tea<=0.01)this.sip=false;}
  if(!this.street&&this.ph!=='end'&&!this.out){const k0=this.ket;this.ket=Math.min(1,this.ket+dt/(this.level>2?30:24));if(this.ket>=1){if(k0<1)this.wh=0;this.wh=(this.wh||0)-dt;if(this.wh<=0&&wait){this.wh=1.1;Sound.tone(1700,0.7,'sine',0.02,1850);}}}
  if(this.ph==='act'){let n=0;while(n++<20&&this.ph==='act'){if(this.cond!=null){if(typeof this.cond==='number'){this.cond-=dt;if(this.cond>0)return;}else if(!this.cond())return;this.cond=null;dt=0;}const s=this.st.shift();if(!s){const h=this.sthen;this.sthen=null;this.ph='';if(h)h();return;}this.cond=s();if(this.cond==null)this.cond=0;}return;}
  if(this.ph==='ask'){this.openT-=dt;if(this.openT<=0)this.openStrip();return;}
  if(!wait)return;this.idle+=dt;const p=this.P[this.cur.by],left=S.left(rt);if(p){const goal=left==null?0.4:Math.min(1,1-left);p.lean+=((this.cupK>0.5?0:goal)-p.lean)*Math.min(1,dt*2);if(this.kind==='coat')p.reach=Math.max(p.reach||0,left==null?0.3:1-left);}
  if(this.far&&this.kind==='cover')this.far.tx=this.room.door+(this.room.near-this.room.door)*(left==null?0.5:0.15+0.85*(1-left));
  /* her heart is slower while she writes or speaks */
  if(cl&&!t.done&&!(rt.talkT>0)&&(FT.text()&&this.idle<7||global.Hear&&Hear.busy&&Hear.busy()))cl.t=Math.min(cl.max,cl.t+dt*0.72);
  if(rt.isAuto()){this.sip=this.heat>0.34&&this.tea>0.55&&this.idle>0.7&&this.demoT<3.4;if(this.ket>=1&&this.demoT>1.2)this.pour();}
  if(rt.ff&&rt.isAuto()&&FT.isOpen()){this.sid++;const s=this.auto();FT.close();this.got(s);}};

 /* ---------- the picture ---------- */
 g.py=function(y){return y-this.sh;};
 g.draw=function(c,t){const rt=this.rt,v=rt.vw,FT=global.FreeTalk,xl=-Math.ceil(v.l)-2,xw=Math.ceil(v.W)+4,ty=this.ty,b=this.b;this.bb=null;
  if(this.street){this.walk(c,t,xl,xw);this.veil(c,xl,xw);return;}
  const talk=id=>this.bub&&this.bub.who===id&&(rt.speaking>0||this.said<0.4+this.bub.s.length*0.035);
  if(this.shakeAll>0){c.save();c.translate(Math.round(Math.sin(t*70)*2),0);}
  S.back(this,c,W+this.room.bg+'.png',{y:this.room.cut,over:this.room.win?q=>this.snowy(q):null,key:this.place});this.flakes(c,t);
  const f=this.far;if(f){const y=this.py(this.room.foot);S.blob(c,f.x,y-1,24,0.25);S.host(c,'him-winter',f.x,y,2,{t,talk:talk('bf'),row:f.mv?(f.tx<f.x?1:2):0,fr:f.mv?Math.floor(f.d/18)%4:0});}
  c.globalAlpha=0.24;R(c,xl,0,xw,this.fl+80,'#2a1408');c.globalAlpha=1;
  if(f){c.save();c.beginPath();c.rect(f.x-60,0,120,ty);c.clip();S.host(c,'him-winter',f.x,this.py(this.room.foot),2,{t,talk:talk('bf'),row:f.mv?(f.tx<f.x?1:2):0,fr:f.mv?Math.floor(f.d/18)%4:0});c.restore();}
  if(this.coat){const im=pic(W+'prop-dec-coat.png'),h=b*0.98,w=h*34/60,x=this.xs[this.coat.side>0?1:0],k=this.coat.k;if(im){const j=this.kind==='coat'&&this.ph==='wait'?Math.sin(t*3)*1.5:0;step(c,x-w*0.62,ty-h*0.42,w*1.24,h*0.5,INK);step(c,x-w*0.62+2,ty-h*0.42+2,w*1.24-4,h*0.5,'#7a4424');c.save();c.beginPath();c.rect(x-w,0,w*2,ty);c.clip();c.drawImage(im,x-w/2+j,ty-h*0.9+(1-k)*30,w,h);c.restore();}}
  Object.keys(this.P).map(k=>this.P[k]).sort((a,q)=>(a.lean||0)-(q.lean||0)).forEach(p=>{const [x,s]=this.pos(p),m=talk(p.id)?1:p.nb>0.55||this.cur&&this.cur.by!==p.id&&this.kind!=='ask'&&this.ph==='wait'?3:0,b2=Math.round(this.nb*s);bust(c,p.id,x,ty+2,b2,{t,seed:p.id.length*1.3,look:p.side<0?1:-1,mouth:m,red:p.nb,drop:0});if(p.nb>0.6)this.steam(c,x,ty+4-b2*0.52,b2,p.nb-0.25,t+2);});
  if(!this.out){const who=this.bub&&!this.bub.mine?this.P[this.bub.who]:null,sp=who||(this.cur&&this.P[this.cur.by]);if(sp)this.face=sp.side;else if(this.far)this.face=1;const mine=this.bub&&this.bub.mine,m=mine?1:this.heat>0.62&&this.cupK<0.5?3:this.label&&this.label.ok&&this.label.t<1.2?2:0;
   bust(c,'nar',320,ty+2,b,{t,seed:2.1,look:this.face||-1,mouth:m,red:this.heat});if(this.heat>0.62)this.steam(c,320,ty-b*0.5,b,this.heat,t);}
  this.table(c,xl,xw,ty,t);
  /* the kettle, the cup */
  const z=this.z,flip=this.coat&&this.coat.side<0;this.kx=Math.round(320-b*0.5-44*z);const pk=this.pourT>0?Math.min(1,(1-this.pourT)*4,this.pourT*4):0;if(!pk)kettle(c,this.kx,ty+13,z,this.ket,t);if(this.ket>=1&&this.ph==='wait'&&!(FT&&FT.isUp()))S.ring(c,this.kx-2,ty-6*z,26*z,t);
  const mx=320+b*0.5+26*z,k=this.cupK,sx=mx+(320+(this.face>0?4:-4)-mx)*k,sy=ty+14+(ty-b*0.18-(ty+14))*k;if(!this.out||k<0.1)mug(c,sx,sy,z*(1+k*0.55),this.tea,t);if(pk){const x=this.kx+(mx+42*z-this.kx)*pk,y=ty+13-54*z*pk;if(pk>=1){R(c,mx+6*z,ty-34*z,3*z,18*z,'#c9782e');}c.save();c.translate(x,y);c.rotate(-0.5*pk);kettle(c,0,0,z,0,t);c.restore();}
  if(this.ph==='wait'&&!this.sip&&this.tea>0.05&&this.heat>0.5&&!(FT&&FT.isUp())){const a=0.5+0.5*Math.sin(t*6);c.globalAlpha=0.35+0.4*a;c.strokeStyle=GOLD;c.lineWidth=2.5;c.strokeRect(mx-21*z,ty+14-36*z,48*z,40*z);c.lineWidth=1;c.globalAlpha=1;}
  if(this.shakeAll>0)c.restore();
  this.glow(c,xl,xw,v);
  if(rt.isAuto()&&this.cupK>0.3)S.hand(c,sx+6,sy-14*z,true);
  if(FT&&FT.isUp()){this.eyes(c,t,v);return;}
  if(this.bub){const q=this.bub,p=this.P[q.who],x=q.mine?320:p?this.pos(p)[0]:this.far?this.far.x:320,own=q.mine;if(q.shown)this.bb=bubble(c,q.s,x,0,{fs:this.fs,w:430,x0:6,x1:634,y:this.top,fill:own?'#dcecf7':'#ffffff',foot:own?'#a9c6dc':null,ear:!own,on:rt.speaking>0,t});
   else{const w=150,h=40,bx=Math.max(6,Math.min(634-w,x-w/2)),y=this.top;panel(c,bx,y,w,h,'#ffffff');const e=Math.max(bx+14,Math.min(bx+w-14,x));for(let i=0;i<9;i++){R(c,e-8+i,y+h-1.6+i,16-2*i,1.4,INK);if(i<8)R(c,e-6.4+i,y+h-2.4+i,Math.max(0,12.8-2*i),1.4,'#ffffff');}for(let i=0;i<17;i++){const k=rt.speaking>0?4+Math.abs(Math.sin(t*9+i*1.7)*Math.sin(t*3.1+i))*20:4;R(c,bx+17+i*7,y+h/2-1-k/2,4,k,i%2?TEAL:'#57b08f');}this.bb={x:bx,y,w,h};}}
  if(this.label){const l=this.label,k=Math.min(1,l.t*7),a=l.t>1.35?Math.max(0,(1.7-l.t)/0.35):1;c.globalAlpha=a;c.save();c.translate(320,ty+30);c.scale(0.6+0.4*k+(k<1?0.12:0),0.6+0.4*k);c.rotate(l.ok?-0.035:0.03);P.plate(c,l.s,0,-15,{z:20,h:31,pad:30,fill:l.ok?GOLD:'#f2a79c',foot:l.ok?'#d99a1c':'#c96a5c'});c.restore();c.globalAlpha=1;}
  this.veil(c,xl,xw);};
 g.veil=function(c,xl,xw){if(!(this.fade>0))return;const k=this.fade<1?this.fade:2-this.fade;c.globalAlpha=Math.max(0,Math.min(1,k));R(c,xl,0,xw,this.rt.vw.H+2,'#1d1009');c.globalAlpha=1;};
 /* where somebody sits: they slide in from the edge, lean closer, and reach for the coat behind her */
 g.pos=function(p){const v=this.rt.vw,s=p.side,x1=this.xs[s>0?1:0],off=s>0?640+v.r+this.nb*0.6:-v.l-this.nb*0.6,e=1-Math.pow(1-Math.max(0,p.k),2),lean=p.lean||0;let x=off+(x1-off)*e-s*lean*this.nb*0.2;if(p.reach>0){const to=this.xs[s>0?0:1]+s*this.nb*0.62;x+=(to-x)*Math.min(1,p.reach)*0.86;}return [Math.round(x),1+Math.max(-0.05,lean*0.17)];};
 g.steam=function(c,x,y,b,k,t){for(const s of [-1,1])for(let i=0;i<4;i++){const q=(t*1.7+i*0.25+(s>0?0.12:0))%1;c.globalAlpha=Math.max(0,(1-q)*Math.min(1,(k-0.45)*2.4));const w=4+q*9;step(c,Math.round(x+s*(b*0.3+q*b*0.26)-w/2),Math.round(y-q*b*0.2-w/2),w,w,'#ffffff');}c.globalAlpha=1;};
 /* the edges of the picture get warm with her */
 g.glow=function(c,xl,xw,v){const k=Math.max(0,this.heat-0.35)*0.8+this.jolt*0.5,p=0.6+0.4*(this.pulse||0);if(k<=0.02)return;const H=v.H,d=70;c.globalAlpha=Math.min(0.75,k*p);let q=c.createLinearGradient(xl,0,xl+d,0);q.addColorStop(0,'#e0303c');q.addColorStop(1,'rgba(224,48,60,0)');c.fillStyle=q;c.fillRect(xl,0,d,H);q=c.createLinearGradient(xl+xw-d,0,xl+xw,0);q.addColorStop(0,'rgba(224,48,60,0)');q.addColorStop(1,'#e0303c');c.fillStyle=q;c.fillRect(xl+xw-d,0,d,H);q=c.createLinearGradient(0,H-50,0,H);q.addColorStop(0,'rgba(224,48,60,0)');q.addColorStop(1,'#e0303c');c.fillStyle=q;c.fillRect(xl,H-50,xw,50);c.globalAlpha=1;};
 g.table=function(c,xl,xw,ty,t){const H=Math.ceil(this.rt.vw.H),d=Math.max(26,H-ty-24);c.globalAlpha=0.35;R(c,xl,ty-4,xw,5,'#1a0c05');c.globalAlpha=1;R(c,xl,ty,xw,H-ty,INK);R(c,xl,ty+1.5,xw,d,this.room.cloth);c.globalAlpha=0.35;R(c,xl,ty+1.5,xw,2,'#ffffff');c.globalAlpha=0.16;for(let x=Math.floor(xl/20)*20;x<xl+xw;x+=20)R(c,x,ty+1.5,9,d,'#ffffff');for(let y=0;y<d;y+=12)R(c,xl,ty+3+y,xw,5,'#ffffff');c.globalAlpha=1;
  R(c,xl,ty+d+1,xw,3,'#fff4dc');for(let x=Math.floor(xl/16)*16;x<xl+xw;x+=16){R(c,x+2,ty+d+4,12,3,'#fff4dc');R(c,x+5,ty+d+7,6,2.5,'#fff4dc');}R(c,xl,ty+d+10,xw,Math.max(0,H-ty-d-10),'#5d3219');
  /* biscuits */
  const z=this.z,x=320+this.b*0.5+92*z,y=ty+13;if(x<640-20*z){const r=(a,e,w,h,f)=>R(c,x+a*z,y+e*z,w*z,h*z,f);r(-22,-6,44,7,INK);r(-21,-5,42,4,'#fbf6ec');for(const [a,e] of [[-16,-11],[-4,-11],[8,-11],[-10,-17],[2,-17]]){r(a,e,12,7,INK);r(a+1,e+1,10,5,'#d99a5c');r(a+1,e+1,10,1.6,'#f0c080');r(a+3,e+3,2,2,'#6b3f1f');r(a+7,e+2.6,2,2,'#6b3f1f');}}};
 /* while she types on a phone the strip covers the picture: two pairs of eyes under it, and hers go red */
 g.eyes=function(c,t,v){const el=document.querySelector('.ft-strip'),r=el&&el.getBoundingClientRect(),k=this.rt.cv.getBoundingClientRect(),y=r?(r.bottom-k.top)/v.u+9:100,h=46,by=this.kind==='cover'?'bf':this.cur.by,s=this.P[by]?this.P[by].side:1,one=(who,x,look,rd)=>{const F=FACE[who];step(c,x,y,250,h,INK);c.save();c.beginPath();c.rect(x+2,y+2,246,h-4);c.clip();R(c,x+2,y+2,246,h-4,this.room.cloth);const f=/^soft/.test(F[0])?((t+x)%3.7>3.55?1:rd>0.6?5:0):0,im=red(who,f,rd),b=190;if(im){const fx=look<0&&F[7]?64-F[5]:F[5];c.save();c.translate(x+125,0);if(look<0&&F[7])c.scale(-1,1);c.imageSmoothingEnabled=true;c.drawImage(im,-F[5]*b/64,y+h/2+2-(F[2]-3)*b/64+Math.sin(t*2)*1,b,b);c.imageSmoothingEnabled=false;c.restore();}c.restore();};
  one(by,s<0?64:326,s<0?1:-1,this.P[by]?this.P[by].nb:0.5);one('nar',s<0?326:64,s<0?-1:1,this.heat);};
 g.snowy=function(q){const dy=S.shift(this.rt,this.room.cut);this.room.win.forEach(a=>{this.pane(q,a,dy);q.fillStyle='rgba(206,222,238,0.7)';q.fill();});};
 g.pane=function(q,a,dy){const [x,y0,w,h]=a,y=y0-dy;q.beginPath();q.moveTo(x,y+h);q.lineTo(x,y+w*0.5);q.arc(x+w/2,y+w*0.5,w/2,Math.PI,0);q.lineTo(x+w,y+h);q.closePath();};
 g.flakes=function(c,t){(this.room.win||[]).forEach((a,j)=>{c.save();this.pane(c,a,this.sh);c.clip();for(let i=0;i<16;i++)R(c,a[0]+((i*37+j*11)%a[2])+Math.sin(t*0.8+i)*3,a[1]-this.sh+((i*23+t*(12+i%5*3))%(a[3]+6))-3,i%3?1.5:2.5,i%3?1.5:2.5,'#ffffff');c.restore();});};
 /* the walk home in the snow */
 g.walk=function(c,t,xl,xw){const im=pic(W+'bg-dec-street.png'),v=this.rt.vw,H=Math.ceil(v.H),cut=Math.max(0,Math.min(64,360-H)),s=this.street,off=Math.min(1600-xw-10,300+s*26),gy=this.gy=Math.min(H-14,338-cut);R(c,xl,0,xw,H+2,'#22305c');if(im){c.drawImage(im,Math.round(off+xl+20),0,xw,360,xl,-cut,xw,360);if(H>360-cut)R(c,xl,360-cut,xw,H-360+cut+2,'#dfe8f2');}
  const fr=Math.floor(s*26/9)%4,k=2,mv=s<60,x1=282,x2=352;for(const x of [x1,x2])S.blob(c,x,gy-1,24,0.22);S.host(c,'him-winter',x2,gy,k,{t,row:2,fr:mv?fr:0});S.host(c,'cx-her',x1,gy,k,{t,row:2,fr:mv?(fr+2)%4:0});
  for(let i=0;i<70;i++){const z=1+i%3;R(c,xl+((i*83+t*(6+z*5))%xw),(i*47+t*(18+z*13))%(H+8)-4,z,z,'#ffffff');}
  if(this.bub&&this.bub.s)bubble(c,this.bub.s,this.bub.who==='bf'?x2:x1,0,{fs:this.fs+2,w:380,x0:20,x1:620,y:Math.max(this.top,gy-126-(this.fs+6)*(this.bub.s.length>44?2:1)-24)});};

 /* every line it can speak: [voice, line] */
 g.allLines=function(){const o=[],a=(v,l)=>[].concat(l).forEach(s=>{if(s)o.push([v,s]);}),H=['coco','kwok','sophie'];Q.concat(HIM.map(q=>Object.assign({by:'bf',th:'Nothing? Are you sure? Is it my coat?'},q))).forEach(q=>a(q.by,[q.a,q.b,q.th,q.c].concat(q.ok,[q.t])));H.forEach(h=>a(h,[DEMO.a,DEMO.t].concat(DEMO.ok)));
  COVER.forEach(q=>{a('bf',q.d);a(q.by,[q.a,q.ok]);});COAT.forEach(q=>a(q.by,[q.a,q.b,q.ok,CTHIN]));a('bf',PANIC.concat(DOK,DCOAT,[DTHIN,DTOLD,DGO]));Object.keys(FLEE).forEach(w=>{a(w,FLEE[w]);a(w,[HUH,w==='fong'?LATER2:LATER,HOTFACE[w]||HOTFACE2,TOLD[w]||TOLD2,LIAR,IDK,CANT,MORE]);a(w,Object.keys(HOTQ).map(k=>HOTQ[k]));a(w,Object.keys(TWICE).map(k=>TWICE[k]));});
  [['coco','fong'],['kwok','wong'],['sophie','eric']].forEach(([h,v])=>{AFTER.good.concat(AFTER.bad).forEach(l=>{a(v,l[0]);a(h,l[1]);});});HOME.good.concat(HOME.bad).forEach(l=>l.forEach(x=>a(x[0],x[1])));const seen={};return o.filter(x=>{const k=x.join('|');if(seen[k])return false;return seen[k]=1;});};
 g.way=way;g.data={Q,HIM,COVER,COAT};   /* for the checks */
 return g;});
})(window);
