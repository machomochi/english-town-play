/* EnglishTown mini-game: Message for Miss Chen (December, the front desk of the English school; the job "dec-message", boss Sophie).
   Miss Chen is teaching and the phone rings. A real caller talks, once, at a normal speed. She writes the note in her own words
   (freetalk.js, typed or spoken) while he talks or after it: who, what, which day, what time. "Mr Lau, class, Mon 10" is a good note,
   and so is a whole sentence. Nothing marks how she writes it.
   Then the note is acted out: Miss Chen comes in, reads it, the calendar turns to the day SHE wrote and the clock to the time SHE
   wrote. A right note: the door opens, and there he is. A wrong one: Miss Chen waits for nobody, or the wrong neighbour runs in,
   and the real caller walks in when she is not ready at all. Then the red pen shows the word that was wrong.
   Rules: something missing: Sophie asks once ("Wait! Which day?"), that costs the coin; a wrong or missing thing in the note costs a heart.
   "Could you say that again?" (the ear, R, or a tap on the bubble) says the call again and costs 8 seconds, never a heart. Miss Chen's
   face on its way to the desk is the clock; it nearly stops while she writes, and at the end Miss Chen takes the note as it is.
   Levels: 1 short calls, the words can be read while he says them; 2 callers who change their mind ("Tuesday. No, sorry, Thursday."),
   words in the first half only; 3 long calls, only the voice, noise in the room, and a second line that rings before she is done
   (tap it to ask them to wait).
   Needs minigames.js, parts.js, stage.js and freetalk.js. Plain script, offline. */
(function(global){
'use strict';
if(!global.MiniGames||!MiniGames.stage)return;
const MG=MiniGames,L=MG.lib,P=MG.parts,S=MG.stage,{pick,Sound,pic}=L,{R,step,text,textW,panel,wood,INK,GOLD,TEAL,RED}=P;
const C='assets/characters/',W='assets/world/',BG=W+'bg-dec-desk.png',FRONT=W+'bg-dec-desk-front.png',CUT=30;

/* ---------- the calls ----------
   by: the voice; name: what Miss Chen reads; who: words that name him in a note; sheet: how he looks at the door; come: [voice, sheet] when somebody else comes
   say: what he says, a sentence at a time; what: words that hold the reason; act: what Miss Chen reads for it; day, at (minutes on a 12 hour clock)
   other: days that may stand in a good note too; ok: he comes and she is ready; bad: he comes and she is not; k: the word for the result card */
const T=(h,m)=>(h%12)*60+(m||0);
const CALLS=[
 {lv:1,id:'lau',by:'lau',name:'Grandpa Lau',who:'lau|low|lao|law|grandpa',sheet:'lau-winter',say:['Hello, this is Grandpa Lau.',"I can't come to my class on Friday.",'Can I come on Monday at ten?'],
  what:'class|lesson|come|coming|change|move|study|learn|english|school',act:'his class',day:'monday',at:T(10),other:'friday',s:["Grandpa Lau can't come Friday. Class on Monday at 10?",'Mr Lau, class, Monday, 10'],k:'student',
  ok:["Ten o'clock, and I did my homework. All of it!","On a Monday! You're my best student, Mr Lau."],bad:["I'm here for my lesson! Why is everyone eating cake?","Mr Lau! It's Sophie's birthday. Sit down and have some."]},
 {lv:1,id:'heat',by:'hugo',name:'Pete, the heating man',who:'pete|peter|pit|warm house|heating man|heater man|heating',sheet:'look-11-winter',say:["Good morning. It's Pete, from Warm House Heating.",'I can fix your heater on Wednesday.',"I'll be there at nine."],
  what:'heater|heating|heat|fix|fixes|repair|mend|warm|cold|come|coming',act:'the heater',day:'wednesday',at:T(9),s:["Pete from Warm House will fix the heater on Wednesday at 9.",'Pete, heater, Wed 9'],k:'cold',
  ok:["Nine o'clock! So, where's the cold?","Everywhere! Come in, come in!"],bad:["I'm here for the heater! Oh. Is this a test?","It's a very cold test. Please, come in!"]},
 {lv:1,id:'eric',by:'eric',name:'Eric',who:'eric|erik|erick|eric\'s',sheet:'eric-winter',say:["Hi, it's Eric. I'm late again.",'My bus is stuck in the snow.',"I'll be there at eleven. Please don't tell Sophie!"],
  what:'late|bus|snow|come|coming|stuck|here|arrive|be',act:'late again',day:null,at:T(11),s:["Eric is late again. His bus is stuck in the snow. He'll be here at 11.",'Eric late, bus, 11'],k:'late',
  ok:["Eleven o'clock! Did you start without me?",'We started, Eric. And we finished.'],bad:["Hi! I'm only a little bit late!",'We all waited for you, Eric. The biscuits are gone.']},
 {lv:1,id:'lee',by:'mrslee',name:'Mrs Lee',who:'lee|li|mrs lee|bakery|baker',sheet:'mrslee-winter',say:["It's Mrs Lee, from the bakery.",'Your students sing too loudly, and my bread falls down!',"I'm coming to talk to Miss Chen on Thursday at three."],
  what:'noise|noisy|loud|loudly|sing|singing|song|music|bread|talk|come|coming|quiet|angry|visit|meeting',act:'the singing',day:'thursday',at:T(3),s:['Mrs Lee is coming on Thursday at 3 to talk about the noise.','Mrs Lee, too loud, Thu 3'],k:'loud',
  ok:["It's so quiet today! Here, I made you some buns.",'Thank you! We only sang the short song.'],bad:["You're singing again! I told you I was coming!",'Oh no. Quietly, everybody! Quietly!']},
 {lv:1,id:'tam',by:'tam',name:'Mr Tam',who:'tam|tom|tan|father|dad|mother|mum|mom|grandma',sheet:'look-5-winter',come:['mother','look-5-winter'],say:["Hello, my name's Mr Tam.",'My mother wants to learn English.','Can she try a class on Saturday at two?'],
  what:'mother|mum|mom|learn|class|lesson|try|english|study|grandma',act:"a class for his mother",day:'saturday',at:T(2),s:["Mr Tam's mother wants to try a class on Saturday at 2.",'Mr Tam, class for his mother, Sat 2'],k:'learn',
  ok:['My son says I talk too much. Now I can do it in English!',"Then you're in the right place."],bad:["I'm here for my first class! Where's the teacher?","I'm the teacher, and I'm going home. No, wait. Come in!"]},
 {lv:1,id:'kwok',by:'kwok',name:'Mr Kwok',who:'kwok|kwock|kwak|quok|kwo|barber',sheet:'kwok-winter',say:['Mr Kwok here, the barber.',"Somebody left a red scarf in my shop, and I think it's Miss Chen's.","I'll bring it on Tuesday at half past five."],
  what:'scarf|scarves',act:'my red scarf',day:'tuesday',at:T(5,30),s:["Mr Kwok has your red scarf. He'll bring it on Tuesday at 5:30.",'Mr Kwok, scarf, Tue 5:30'],k:'scarf',
  ok:["I looked at every neck on this street. It's yours!","You're a real detective, Mr Kwok."],bad:["I've got your scarf! Hey, where are you going?","To buy a new scarf. Oh, Mr Kwok, thank you!"]},
 {lv:1,id:'yip',by:'yip',name:'Mrs Yip',who:'yip|yep|yap|yipp|tailor',sheet:'yip-winter',say:['This is Mrs Yip, the tailor.',"Miss Chen's new coat is ready.","I'll bring it on Friday at four, and she can try it on."],
  what:'coat|jacket|clothes',act:'my new coat',day:'friday',at:T(4),s:["Mrs Yip will bring your new coat on Friday at 4.",'Mrs Yip, coat ready, Fri 4'],k:'coat',
  ok:['Arms up. Perfect! And you can still breathe.','I look like a boss!'],bad:["Here's your coat! Oh, you're in a meeting. Arms up!",'Everybody, five minutes. My coat is here.']},
 {lv:1,id:'fong',by:'fong',name:'Auntie Fong',who:'fong|fung|phong|auntie|aunty|aunt',sheet:'fong-winter',say:["It's Auntie Fong, dear.","It's too cold to dance in the square.",'Can we use your big room on Monday at six?'],
  what:'dance|dancing|room|use|music',act:'the big room, for dancing',day:'monday',at:T(6),s:['Auntie Fong wants to use the big room for dancing on Monday at 6.','Auntie Fong, big room, dance, Mon 6'],k:'dance',
  ok:['Twelve ladies and one radio. Are you ready?','The tables are out. Can I dance too?'],bad:["One, two, three! Oh! There are people in here.","That's my class! Well, okay. Everybody up. We're dancing."]},

 {lv:2,id:'jo',by:'jo',name:'Farmer Jo',who:'jo|joe|joan|farmer',sheet:'jo-winter',say:['Hello there, Farmer Jo speaking.',"I've got a Christmas tree for your school, and it's a big one!",'I can bring it on Tuesday. No, sorry, not Tuesday. Thursday.','Eight in the morning, before I open the market.'],
  what:'tree|christmas',act:'a Christmas tree',day:'thursday',at:T(8),trap:'tuesday',s:['Farmer Jo will bring a big Christmas tree on Thursday at 8.','Farmer Jo, tree, Thu 8am'],k:'tree',
  ok:["Where do you want it? Quick, it's heavy!","By the window! Oh, it's beautiful!"],bad:["Hold the door! The tree is coming in!","Now? I've got forty books in my arms!"]},
 {lv:2,id:'amy',by:'amy',name:'Nurse Amy',who:'amy|ami|emmy|aimee|nurse|clinic',sheet:'amy-winter',say:["Hi, it's Amy, from the clinic.",'I want to teach your students about colds this winter.','Is Wednesday at one okay? Oh, wait. I work at one.',"Let's say half past two."],
  what:'cold|colds|flu|teach|teaching|talk|sick|health|winter|students|class|lesson',act:'a lesson about colds',day:'wednesday',at:T(2,30),trapT:T(1),s:['Amy from the clinic will teach the students about colds on Wednesday at 2:30.','Amy, colds, Wed 2:30'],k:'cold',
  ok:['Wash your hands and count to twenty. Easy!','Eric, that means you too.'],bad:["Where are my students? I've got forty bars of soap!","They're having lunch! Can you teach me and Eric?"]},
 {lv:2,id:'bo',by:'unclebo',name:'Uncle Bo',who:'bo|bow|beau|uncle',sheet:'unclebo-winter',say:['Uncle Bo here! You ordered noodles for your office lunch.',"You said ten bowls, but I know Eric. I'll make fifteen.",'I can come on Friday at twelve. No, hold on.',"The soup needs more time. One o'clock!"],
  what:'noodle|noodles|bowl|bowls|soup|lunch|food',act:'noodles for lunch',day:'friday',at:T(1),trapT:T(12),s:['Uncle Bo will bring fifteen bowls of noodles on Friday at 1.','Uncle Bo, noodles, Fri 1'],k:'noodles',
  ok:["Fifteen bowls! Who's hungry?",'Everybody! Eric, you only get two.'],bad:['Fifteen bowls of hot noodles! Where is everybody?',"They went out for lunch! Can you eat seven?"]},
 {lv:2,id:'coco',by:'coco',name:'Coco',who:'coco|koko|cocoa|lumi|glasses shop',sheet:'coco-winter',say:["Hi, it's Coco! Miss Chen's new glasses are here!","I'll bring them on Monday at five.",'No, wait, I close late on Monday. Tuesday. Same time!'],
  what:'glasses|glass',act:'my new glasses',day:'tuesday',at:T(5),trap:'monday',s:["Coco will bring your new glasses on Tuesday at 5.",'Coco, glasses, Tue 5'],k:'glasses',
  ok:["Don't move. Oh, wow. You look like a film star!",'Coco, I can see the whole street!'],bad:["Your glasses are here! Why are you reading with your nose?","Because I couldn't wait! Give me those."]},
 {lv:2,id:'may',by:'may',name:'May',who:'may|mei|mai|mart|shop',sheet:'may-winter',say:["Hello, it's May, from the corner shop.",'Your paper came today. It\'s ten boxes!',"I can bring it on Wednesday at nine. Oh, sorry, that's my day off.",'Thursday at nine, then. Is that okay?'],
  what:'paper|box|boxes',act:'ten boxes of paper',day:'thursday',at:T(9),trap:'wednesday',s:['May will bring ten boxes of paper on Thursday at 9.','May, paper, Thu 9'],k:'paper',
  ok:['Ten boxes. Please tell me you have strong teachers.',"We have Eric. He's strong when there's cake."],bad:['Ten boxes of paper! Where can I put them?',"On my chair, please. It's the only empty place."]},
 {lv:2,id:'ben',by:'ben',name:'Ben',who:'ben|benn|cafe|coffee shop',sheet:'ben-winter',say:["Hey, it's Ben, from the café.",'Somebody at your school paid for four coffees and only took three.',"I'll bring the last one on Friday at ten.","Oh, you have a meeting at ten. Okay, eleven. And I'll make it fresh!"],
  what:'coffee|coffees|cup|drink',act:'one coffee',day:'friday',at:T(11),trapT:T(10),s:['Ben will bring one more coffee on Friday at 11.','Ben, coffee, Fri 11'],k:'coffee',
  ok:['One coffee, nice and hot! Who forgot it?','I did. I was teaching a class about memory.'],bad:['Your coffee! It was hot when I left.',"It's perfect. I drink everything cold in this job."]},
 {lv:2,id:'hall',by:'rose',name:'Mrs Hall',who:'hall|hal|hole|exam office|test office',sheet:'look-7-winter',say:['Good afternoon. This is Mrs Hall, from the test office.','I have thirty new tests for Miss Chen.',"I'll bring them on Monday at three. Sorry, that's wrong.",'Monday is right, but at four.'],
  what:'test|tests|exam|exams|paper|papers',act:'thirty tests',day:'monday',at:T(4),trapT:T(3),s:['Mrs Hall will bring thirty tests on Monday at 4.','Mrs Hall, tests, Mon 4'],k:'student',
  ok:["Thirty tests. Please don't show them to the students.",'Eric, close your eyes.'],bad:["Hello? I've got thirty secret tests here!",'Shh! The students are right behind me!']},
 {lv:2,id:'lily',by:'lily',name:'Lily',who:'lily|lili|lilly|flower|flowers',sheet:'lily-winter',say:["Hi, it's Lily! I want to bring red paper for your students.",'Everyone can write a wish for the tree!','Is Thursday at four okay? Oh, no, I sell flowers on Thursday.','Saturday, then. Four is still good.'],
  what:'wish|wishes|paper|tree|red',act:'paper for the wishes',day:'saturday',at:T(4),trap:'thursday',s:['Lily will bring red paper for wishes on Saturday at 4.','Lily, wish paper, Sat 4'],k:'wish',
  ok:["One paper and one wish for everyone. That's the rule.",'Can the boss have two?'],bad:['Who wants to write a wish? Hello? Is anyone here?',"Only me, and I've got my coat on. Okay. One wish."]},

 {lv:3,id:'wong',by:'wong',name:'Uncle Wong',who:'wong|wang|uncle|bus driver|driver',sheet:'wong-winter',say:['Hello, Uncle Wong here, the bus driver.',"It's about your trip to the lighthouse.","I said Tuesday at nine, remember? Well, there's too much snow on the hill.","So let's go on Friday. And not at nine, please. Half past ten.",'Tell them to wear two pairs of socks!'],
  what:'trip|bus|lighthouse|snow|travel',act:'the trip to the lighthouse',day:'friday',at:T(10,30),trap:'tuesday',trapT:T(9),s:['Uncle Wong says the lighthouse trip is on Friday at 10:30.','Uncle Wong, bus trip, Fri 10:30'],k:'trip',
  ok:["Everybody on the bus! Who's got cold feet?",'Nobody! Two pairs of socks!'],bad:['The bus is outside! Where are the children?','At home, in bed, with no socks on!']},
 {lv:3,id:'sam',by:'sam',name:'Sam, from Happy Photos',who:'sam|happy photos|happy photo|photographer|photo man',sheet:'look-4-winter',say:["Hello, this is Sam, from Happy Photos.","I'm taking your school picture this year.","I'm busy on Monday, and on Tuesday I'm in another town.","So I'm coming on Wednesday, at a quarter past two.",'Please ask everyone to smile, and ask Eric to stop talking.'],
  what:'photo|photos|picture|pictures|camera',act:'the school picture',day:'wednesday',at:T(2,15),trap:'monday|tuesday',s:['Sam from Happy Photos will take the school picture on Wednesday at 2:15.','Sam, school photo, Wed 2:15'],k:'photo',
  ok:["Everybody, smile! Eric, don't say anything.","That's the best picture in ten years."],bad:['Smile, everyone! Why is your hair wet?',"Because it's snowing, and I didn't know! Oh, just take it."]},
 {lv:3,id:'mei',by:'mei',name:'Mei',who:'mei|may|mai|me',sheet:'mei',say:["Hello? This is Mei. I'm calling in English! I'm very nervous.","I'm sick today, so I can't come to my lesson.",'Can I come on Saturday? Oh, no, I clean my room on Saturday.',"Sunday is good. At eleven, please.",'Did I say it right?'],
  what:'sick|cold|lesson|class|ill|come|coming',act:'her lesson',day:'sunday',at:T(11),trap:'saturday',s:["Mei is sick. She wants her lesson on Sunday at 11.",'Mei sick, lesson Sun 11'],k:'word',
  ok:["I'm not sick now. And I called in English!","I know! The whole office heard you. We're so proud."],bad:['Hello, teacher! Is it time for my lesson?','Is it? I only came to water the plants! Sit down, Mei.']},
 {lv:3,id:'book',by:'lau',name:'Grandpa Lau',who:'lau|low|lao|law|grandpa',sheet:'lau-winter',say:['Hello, dear, this is Grandpa Lau.','Miss Chen wants my old book about the kings, for her class.',"I'll bring it on Monday. No. I play chess on Monday, and I always win.",'Tuesday, then, at a quarter to four.','Tell her to wash her hands first!'],
  what:'book|books|king|kings|history',act:'his book about the kings',day:'tuesday',at:T(3,45),trap:'monday',s:['Grandpa Lau will bring his book about the kings on Tuesday at 3:45.','Mr Lau, old book, Tue 3:45'],k:'book',
  ok:['Be careful with it. This book is older than me.','My hands are clean. Look!'],bad:["Here's the book! Where is your class?","Out in the snow, making a king. Come and see!"]},
 {lv:3,id:'grant',by:'mrlau',name:'Mr Grant',who:'grant|grand|owner|landlord',sheet:'look-3-winter',say:["Good morning. This is Mr Grant. I'm the owner of your building.","There's a lot of snow, so I want to look at the roof.","I'm on a plane on Wednesday, so I can't come before Thursday.",'Thursday at twelve? No, I need my lunch.',"Let's say two o'clock."],
  what:'roof|snow|building|look|check',act:'the roof',day:'thursday',at:T(2),trap:'wednesday',trapT:T(12),s:['Mr Grant wants to look at the roof on Thursday at 2.','Mr Grant, roof, Thu 2'],k:'roof',
  ok:['Good roof. Good walls. And who is that singing?',"That's Eric. He comes with the building."],bad:["I'm here about the roof! Why is there a bucket on your desk?","Because of the roof, Mr Grant."]},
 {lv:3,id:'sing',by:'fong',name:'Auntie Fong',who:'fong|fung|phong|auntie|aunty|aunt|ladies',sheet:'fong-winter',say:["Auntie Fong here, dear! It's about our Christmas song.",'We want to sing it for your students.','There are ten of us, and two of us are really good!',"Not on Wednesday, because my knee hurts. Friday.","We'll be there at a quarter past five."],
  what:'sing|singing|song|songs|christmas|music',act:'a Christmas song',day:'friday',at:T(5,15),trap:'wednesday',s:['Auntie Fong and her friends want to sing a Christmas song on Friday at 5:15.','Auntie Fong, Christmas song, Fri 5:15'],k:'song',
  ok:["Ready, ladies? Loud, please! Mrs Lee can't hear us!",'Oh, Mrs Lee can always hear us.'],bad:["La la la! Hey, where's everybody going?",'Home! But nobody goes home before a song. Sing!']},
 {lv:3,id:'danny',by:'tony',name:'Danny, from Big Box',who:'danny|dany|denny|big box|delivery',sheet:'look-9-winter',say:["Hi, it's Danny, from Big Box Delivery.","I've got a very, very big box for your Mr Eric.","My phone says Monday, but my boss says Tuesday. My boss is right.","I'll be there at twenty past eight in the morning.",'Someone has to be awake, okay?'],
  what:'box|boxes|delivery|parcel|package|eric',act:'a big box for Eric',day:'tuesday',at:T(8,20),trap:'monday',s:['Danny from Big Box will bring a very big box for Eric on Tuesday at 8:20.','Danny, big box for Eric, Tue 8:20'],k:'box',
  ok:['One very big box! Write your name here, please.','Eric, why did you buy a drum?'],bad:['Big box! Hello? Is anybody awake?',"No! It's so early! I haven't got my shoes on!"]},
 {lv:3,id:'nina',by:'kam',name:'Nina, from the newspaper',who:'nina|nena|newspaper|paper',sheet:'look-1-winter',say:["Good afternoon. My name's Nina, from the city newspaper.","We're writing about small schools, and people say yours is the happiest.","I'm free on Thursday and Friday. Oh, no, I'm not. Only Friday.",'Can I talk to Miss Chen at half past nine?',"And I'd love to meet a student."],
  what:'newspaper|write|writing|talk|story|school|schools|visit|news|student|meet',act:'a story in the newspaper',day:'friday',at:T(9,30),trap:'thursday',s:['Nina from the newspaper wants to talk to you about the school on Friday at 9:30.','Nina, newspaper, Fri 9:30'],k:'newspaper',
  ok:['So this is the happiest school in the city. Why is everyone shouting?',"That's how we say good morning."],bad:["Good morning, I'm from the newspaper! Is this a bad time?","Eric is on the table, but no, no, it's a perfect time!"]}
];
/* a neighbour whose name she wrote and who never called: he comes anyway. id: [words in the note, voice, sheet, what he says] */
const OOPS={mrslee:['lee|bakery','mrslee','mrslee-winter','You wanted me? I ran here with flour on my hands!'],lau:['lau|grandpa','lau','lau-winter',"You called? I didn't bring my glasses. Or my book."],wong:['wong','wong','wong-winter','You need a bus? In here?'],fong:['fong|auntie','fong','fong-winter',"What's wrong, dear? I came in my slippers!"],
 bo:['bo','unclebo','unclebo-winter','You called me? Is somebody hungry?'],kwok:['kwok|barber','kwok','kwok-winter','You need a haircut? Now? Okay, sit down.'],yip:['yip|tailor','yip','yip-winter','You called? Whose trousers are too long?'],jo:['jo|farmer','jo','jo-winter',"You called me? I've only got potatoes today."],
 amy:['amy|nurse|clinic','amy','amy-winter',"Who's hurt? I ran all the way!"],coco:['coco','coco','coco-winter','You called? Is it about the dress?'],may:['may','may','may-winter','You called? The shop is open, so please be quick!'],ben:['ben|cafe','ben','ben-winter','You called? My milk is still on the stove!'],lily:['lily','lily','lily-winter','You called? Do you need flowers? Is it a party?'],eric:['eric','eric','eric-winter',"Me? But I'm always here!"]};
/* who walks in on the wrong day instead: [voice, sheet, what he says] */
const STRAY=[['wong','wong-winter','Is this the bus stop? I lost it in the snow.'],['mrslee','mrslee-winter','I smell coffee. Is there coffee?'],['lau','lau-winter',"Don't get up. I only came in to get warm."],['jo','jo-winter','Did you order a hundred eggs? No? Oh dear.'],['kwok','kwok-winter','Hello! Who needs a haircut?']];
const NOTHIM=["You're not the one I'm waiting for!","Hello! No, it's somebody else today."],NOBODY=["Hello? Anybody? I even made tea.","Nobody. Is my clock broken?","That's strange. The note says now!"];
const WHOHE=["Hello! Sorry, who are you?"],READ={who:"But who called? It doesn't say.",what:"But what is it about? It doesn't say.",day:"But which day? It doesn't say.",time:"But what time? It doesn't say.",two:'It says two different things!'};
const ASK={who:'Wait! Who called?',what:'Wait! What is it about?',day:'Wait! Which day?',time:'Wait! What time?'};
const HI='English school, hello!',AGAIN='Sorry, could you say that again, please?',HOLD='One moment, please!',EMPTY="There's nothing on this note!",OHNO='Oh no.';
const INTRO='Write who called, what it is about, which day and what time.',LAST="There's one more note. It's for you!";
const BYE=["Every name, every day, every time. I can't run this school without you."],DAN='Daniel called three times. He only wanted to say hello!',THANKS="It's from Miss Chen.";
const DAYS=['monday','tuesday','wednesday','thursday','friday','saturday','sunday'],cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const NUMS='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
const clock=m=>{const h=Math.floor(m/60)||12,x=m%60;return h+':'+(x<10?'0':'')+x;};
const sayTime=m=>{const h=Math.floor(m/60)||12,x=m%60,n=NUMS[h],u=NUMS[h%12+1];return x===0?"At "+n+" o'clock.":x===30?'At half past '+n+'.':x===15?'At a quarter past '+n+'.':x===45?'At a quarter to '+u+'.':x===20?'At twenty past '+n+'.':x===40?'At twenty to '+u+'.':x===10?'At ten past '+n+'.':x===50?'At ten to '+u+'.':'At '+clock(m)+'.';};

/* ---------- reading her note ---------- */
function lev(a,b){const d=[];for(let i=0;i<=a.length;i++){d[i]=[i];for(let j=1;j<=b.length;j++)d[i][j]=i?Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1)):j;}return d[a.length][b.length];}
function flat(s){let t=' '+String(s||'').toLowerCase().replace(/[\u2018\u2019]/g,"'").replace(/o'?\s?clock\b/g,' oclock').replace(/n't\b/g,'nt').replace(/(\d)\s*(am|pm|a\.m\.?|p\.m\.?)\b/g,'$1 ').replace(/(\d{1,2})\s*[:.]\s*(\d{2})\b/g,'$1:$2').replace(/[^a-z0-9':]+/g,' ')+' ';
 t=t.replace(/ (twenty|thirty|forty|fifty) (one|two|three|four|five|six|seven|eight|nine) /g,(m,a,b)=>' '+({twenty:20,thirty:30,forty:40,fifty:50}[a]+NUMS.indexOf(b))+' ');
 NUMS.forEach((w,i)=>{t=t.replace(new RegExp(' '+w+'(?= )','g'),' '+i);});return t.replace(/ twenty(?= )/g,' 20').replace(/ thirty(?= )/g,' 30').replace(/ forty(?= )/g,' 40').replace(/ fifty(?= )/g,' 50').replace(/ (noon|midday)(?= )/g,' 12 ');}
const SHORT={mon:0,mondays:0,tue:1,tues:1,wed:2,weds:2,thu:3,thur:3,thurs:3,fri:4,sat:5,sun:6};
const NEG=/^(not|no|nt|cant|cannot|couldnt|wont|isnt|from|instead|never|dont)$/;
function findDays(s){const t=flat(s).trim().split(/\s+/),out=[];let last=-1;t.forEach((w,i)=>{let d=-1;if(w in SHORT)d=SHORT[w];else if(w.length>4&&/d[ae]?y?s?$/.test(w)&&!/^(today|holiday|birthday|yesterday|everyday|midday|sunny|saturdays?night)$/.test(w)){let b=3;DAYS.forEach((x,k)=>{const l=lev(w.replace(/s$/,''),x);if(l<b){b=l;d=k;}});}
  if(d>=0){let neg=false;for(let j=i-1;j>=Math.max(last+1,i-3);j--)if(NEG.test(t[j]))neg=true;out.push({d:DAYS[d],neg});last=i;}});return out;}
/* every time in the note, in minutes on a 12 hour clock; loose: only a bare number (it may be ten boxes) */
function findTimes(s,plain){let t=flat(s);const out=[],put=(h,m,at,loose)=>{h=+h;m=+m;if(h>24||m>59)return;out.push({m:T(h,m),at,loose:!!loose,neg:NEG.test(t.slice(0,at+1).trim().split(/\s+/).pop())||/ (not|no) at $/.test(t.slice(0,at+1))});};
 const eat=(re,f)=>{t=t.replace(re,function(m){f.apply(null,arguments);return m.replace(/\S/g,'~');});},at=a=>a[a.length-2];
 eat(/(\d{1,2}):(\d{2})/g,function(m,h,x){put(h,x,at(arguments));});
 eat(/ half (?:past |after )?(\d{1,2})(?= )/g,function(m,h){put(h,30,at(arguments));});
 eat(/ (?:quarter|15) (past|after|to|before) (\d{1,2})(?= )/g,function(m,k,h){if(/past|after/.test(k))put(h,15,at(arguments));else put(+h-1||12,45,at(arguments));});
 eat(/ (5|10|20|25)(?: minutes?| mins?)? (past|after|to) (\d{1,2})(?= )/g,function(m,x,k,h){if(k==='to')put(+h-1||12,60-x,at(arguments));else put(h,x,at(arguments));});
 eat(/ (\d{1,2}) oclock(?= )/g,function(m,h){put(h,0,at(arguments));});
 if(!plain){eat(/ (\d{1,2}) (15|20|30|45|10|50|40)(?= )/g,function(m,h,x){if(+h<13)put(h,x,at(arguments));});}
 eat(/ (\d{1,2})(\d{2})(?= )/g,function(m,h,x){if(+x<60&&+h>0)put(h,x,at(arguments));});
 eat(/ (\d{1,2})(?= )/g,function(m,h){if(+h>0&&+h<13)put(h,0,at(arguments),true);});return out.sort((a,b)=>a.at-b.at);}
const has=(s,l)=>{l=[].concat(l).join('|').split('|');if(global.FreeTalk&&FreeTalk.has(s,l))return true;const t=flat(s).replace(/'s(?= )/g,'');return l.some(w=>t.indexOf(' '+w+' ')>=0);};
const STOP=/^(the|a|an|and|for|to|at|on|is|in|of|will|he|she|they|mr|mrs|miss|ms|call|called|calling|message|say|says|said|oclock|uncle|chen|please|i|you|her|his|\d+|~+)$/;
/* -> {who, what, day, time}: 'ok', 'miss', 'two' (two answers) or the wrong thing itself */
function read(s,c){const r={},ds=findDays(s),d=ds.filter(x=>!x.neg),other=(c.other||'').split('|');
 r.who=has(s,c.who)?'ok':Object.keys(OOPS).find(k=>has(s,OOPS[k][0]))||'miss';
 if(!c.day)r.day='ok';else{const l=d.map(x=>x.d),wrong=l.filter(x=>x!==c.day&&other.indexOf(x)<0);r.day=l.indexOf(c.day)>=0?(wrong.length?'two':'ok'):wrong[0]||l[0]||'miss';}
 const ts=findTimes(s),t2=findTimes(s,true),hit=l=>l.some(x=>!x.neg&&x.m===c.at),bad=ts.filter(x=>!x.neg&&x.m!==c.at);
 r.time=hit(ts)||hit(t2)?(bad.some(x=>x.m===c.trapT||!x.loose&&!(t2.length&&hit(t2)&&!hit(ts)))?'two':'ok'):bad.length?bad[0].m:'miss';
 r.what=has(s,c.what)?'ok':flat(s).trim().split(/\s+/).some(w=>w&&!STOP.test(w)&&!has(w,c.who.split("|"))&&!findDays(w).length&&!/^(half|past|quarter|noon|today|tomorrow|morning|afternoon|evening)$/.test(w))?'vague':'miss';
 r.ok=r.who==='ok'&&r.day==='ok'&&r.time==='ok'&&(r.what==='ok'||r.what==='vague');return r;}
const NAMES={mrslee:'Mrs Lee',lau:'Grandpa Lau',wong:'Uncle Wong',fong:'Auntie Fong',bo:'Uncle Bo',kwok:'Mr Kwok',yip:'Mrs Yip',jo:'Farmer Jo',amy:'Nurse Amy',coco:'Coco',may:'May',ben:'Ben',lily:'Lily',eric:'Eric'};
let USED=[];   /* calls she has had since the page opened: a new one every time until all are used */

/* ---------- drawing ---------- */
function wrap(c,s,w,fs){const out=[];let l='';for(const x of String(s).split(/\s+/)){const t=l?l+' '+x:x;if(l&&textW(c,t,fs)>w){out.push(l);l=x;}else l=t;}if(l)out.push(l);return out;}
/* a speech bubble over a head (tx, ty: where the tail points); it stays between x0 and x1 and under y0 */
function bubble(c,s,tx,ty,o){const fs=o.fs||16,lh=fs+4,ls=wrap(c,s,o.w||240,fs),w=Math.max(...ls.map(l=>textW(c,l,fs)))+24+(o.ear?16:0),h=ls.length*lh+12,x=Math.round(Math.max(o.x0,Math.min(o.x1-w,tx-w/2))),y=Math.round(Math.max(o.y0,ty-h-9));
 panel(c,x,y,w,h,o.fill||'#ffffff');const q=Math.max(x+14,Math.min(x+w-14,tx));for(let i=0;i<9;i++){R(c,q-8+i,y+h-1.6+i,16-2*i,1.4,INK);if(i<8)R(c,q-6.4+i,y+h-2.4+i,Math.max(0,12.8-2*i),1.4,'#ffffff');}
 ls.forEach((l,i)=>text(c,l,x+12,y+5+lh/2+i*lh,fs));if(o.ear)P.speaker(c,x+w-18,y+h/2-7,o.on,o.t);return {x,y,w,h};}
/* a sheet of the note pad: her words in big letters on ruled lines */
function paper(c,x,y,w,h,o){const fs=o.fs||18,lh=o.lh||fs+7;c.globalAlpha=0.3;step(c,x+3,y+5,w,h,'#1a0c05');c.globalAlpha=1;step(c,x,y,w,h,INK);step(c,x+1.5,y+1.5,w-3,h-3,'#fffdf2');
 R(c,x+1.5,y+3,w-3,24,o.head||'#c9463c');R(c,x+1.5,y+25,w-3,2,'#8e2a26');for(let i=x+14;i<x+w-8;i+=16){R(c,i,y-4,4,11,INK);R(c,i+1,y-3,2,9,'#d8dde2');}
 text(c,o.title||'For Miss Chen',x+w/2,y+15.5,16,'#fff8e6','center');
 const y0=y+34,rows=Math.max(1,Math.floor((h-34-(o.chips?32:6))/lh));for(let i=0;i<rows;i++)R(c,x+8,y0+(i+1)*lh-3,w-16,1,'#a9cbe0');R(c,x+22,y+28,1.2,h-30,'#e79a92');
 let f=fs,ls=wrap(c,o.s||'',w-44,f);while(ls.length>rows&&f>14){f--;ls=wrap(c,o.s||'',w-44,f);}ls=ls.slice(-rows);ls.forEach((l,i)=>text(c,l,x+30,y0+i*lh+lh/2,f,'#23407a'));
 if(o.caret&&Math.floor(o.t*2)%2===0){const i=Math.max(0,ls.length-1),q=ls.length?textW(c,ls[i],f):0;R(c,x+32+q,y0+i*lh+4,2,f,'#23407a');}return {y0,lh};}
/* the four things a note needs. st: 0 not there yet, 1 written, 2 right, 3 wrong */
const CH=[['who','Who'],['what','What'],['day','Day'],['time','Time']];
function chips(c,x,y,w,st,t,call,flash,small){const n=4,cw=(w-(n-1)*5)/n;CH.forEach(([k,s],i)=>{let v=st[k]|0;const q=x+i*(cw+5),today=k==='day'&&!call.day,f=flash===k&&Math.floor(t*5)%2===0;if(today)v=Math.max(v,1);
  step(c,q,y,cw,22,INK);step(c,q+1.5,y+1.5,cw-3,19,f?GOLD:v===3?'#f2a79c':v===2?'#8fd8a8':v===1?'#cfe6f4':'#efe4cb');const l=today?'Today':s,z=14,tw=textW(c,l,z)+(v&&!small?14:0);text(c,l,q+cw/2-tw/2,y+10.5,z,v?INK:'#8f7a5c');if(small){if(v>1){const a=q+cw-8,b=y-6;step(c,a,b,14,14,INK);step(c,a+1,b+1,12,12,v===2?'#2f9e68':RED);if(v===2)P.tick(c,a+3,b+3.5,1.2);else for(let j=0;j<4;j++){R(c,a+3.4+j*1.8,b+3.4+j*1.8,2,2,'#fff');R(c,a+8.8-j*1.8,b+3.4+j*1.8,2,2,'#fff');}}return;}
  if(v===3)for(let j=0;j<5;j++){R(c,q+cw/2+tw/2-10+j*2,y+6+j*2,2.4,2.4,RED);R(c,q+cw/2+tw/2-2-j*2,y+6+j*2,2.4,2.4,RED);}else if(v)P.tick(c,q+cw/2+tw/2-10,y+6.5,1.5,v===2?'#1f7a46':'#23407a');});}

MG.titles.message='Message for Miss Chen';
MG.register('message',function(){
 const g={view:{minH:288},rulebook:true,controls:'tap',clock:[0,62,58,58],cfg:{warm:1,rush:2},minWords:6,maxWords:9,title:'MESSAGE FOR MISS CHEN',capX:268,outro:true,typing:true,voice:'sophie',
  card:{host:'Sophie',face:C+'face-sophie.png',goal:'Write down who called, why, and when.'}};
 g.countPic=(c,x,y)=>P.bill(c,x+3,y+3);
 g.makeWords=function(list,ctx,o){this.level=Math.max(1,Math.min(3,(o&&o.level)|0||1));this.cfg={warm:1,rush:this.level>2?3:2};return S.take(list,ctx,{n:6,month:12}).map(w=>Object.assign(w,{isNew:false}));};
 g.init=function(rt){this.rt=rt;this.ph='';this.w=0;this.jobs=[];this.two=null;this.k=0;this.sid=(this.sid|0)+1;this.now={d:0,m:T(4)};this.people={};this.door=0;this.fade=0;this.note=null;this.line=null;this.bubs=null;this.minus=0;this.good=0;this.did=0;this.heldT=0;this.flash=null;this.big=null;this.lastNote=null;this.ended=false;this.dT=null;
  S.preload([BG,FRONT,C+'face-chen.png',W+'bg-dec-street.png'].concat(S.hostPics('chen-office'),S.hostPics('her'),S.hostPics('sophie')));this.onView(rt.vw);};
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),strip=(global.innerHeight<=340?68:74)/v.u;this.sh=S.shift(this.rt,CUT);this.top=45+v.top;this.sb=Math.round(fl-strip-6);this.fy=Math.round(Math.min(fl-7,322-this.sh+Math.max(0,Math.min(36,(v.H-370)*0.35))));this.tall=v.H>400;this.fs=this.tall?18:16;
  this.pad={x:334,y:this.top,w:298,h:Math.min(this.sb-this.top-2,this.tall?300:214)};};
 g.py=function(y){return y-this.sh;};
 g.phone=function(){return {x:160,y:this.py(186),w:74,h:46};};
 g.begin=function(){const rt=this.rt;this.ph='lines';this.sophie=true;this.talk([['sophie',INTRO]],()=>this.next());};

 /* ---------- people who say something in the room: [voice, line, who] one after the other ---------- */
 g.talk=function(list,then){this.tq=list.slice();this.then=then;this.ph='lines';this.nextTalk();};
 g.nextTalk=function(){const rt=this.rt,l=this.tq.shift();if(rt.dead||rt.failed)return;if(!l){const f=this.then;this.then=null;this.bub=null;if(f)f();return;}
  this.bub={who:l[0],s:l[1]};this.said=0;this.wait=(0.7+l[1].length*0.04)/Math.max(0.85,Math.min(1.4,rt.speed()));S.speak(rt,[l]);};

 /* ---------- a call ---------- */
 g.pickCall=function(demo){const lv=demo?1:this.level,first=!demo&&this.k===0&&lv>1?lv-1:lv;let l=CALLS.filter(c=>c.lv===first&&USED.indexOf(c.id)<0&&!(this.two&&this.two.c===c));if(!l.length){USED=USED.filter(id=>!CALLS.some(c=>c.id===id&&c.lv===first));l=CALLS.filter(c=>c.lv===first);}
  const j=this.jobs.map(x=>x.c.by);const m=l.filter(c=>j.indexOf(c.by)<0&&!(this.cur&&this.cur.by===c.by));const c=pick(m.length?m:l);USED.push(c.id);return c;};
 g.next=function(){const rt=this.rt;if(rt.dead||rt.failed||rt.ending)return;const two=this.two;this.two=null;const t=rt.nextTurn();if(!t){this.finish();return;}
  const c=this.cur=two&&!t.demo?two.c:this.pickCall(t.demo);if(!t.demo)this.k++;if(two&&two.gone)rt.slip(t);this.askd=false;this.txt='';this.heard=0;this.flash=null;this.note=null;this.people={};this.door=0;this.lastNote=null;this.sophie=false;this.redo=null;
  const w=S.word(c.k)||S.word(c.day||'monday');if(w&&!t.demo){const i=rt.dir.met.indexOf(t.word),o=Object.assign({},w,w.pic===true?{}:{draw:S.hearIcon});if(i>=0)rt.dir.met[i]=o;t.word=o;}
  this.noise=!t.demo&&this.level>2?pick(['sing','plough']):null;this.line=null;
  if(two&&!two.gone){this.ph='';this.answer();return;}this.ph='ring';this.ringT=0;this.w=rt.isAuto()?1.1:7;};
 /* the receiver comes up; she says hello, and he starts */
 g.answer=function(){const rt=this.rt;if(this.ph==='call')return;Sound.place();this.ph='call';this.bub={who:'nar',s:HI};this.hi=0.9;S.speak(rt,[['nar',HI]]);this.q=this.cur.say.slice();this.i=-1;this.line=null;this.playing=true;this.said=0;this.wait=0.9;if(!rt.isAuto())this.openStrip();};
 g.nextLine=function(){const rt=this.rt,c=this.cur;this.i++;this.bub=null;const s=c.say[this.i];if(s==null){this.playing=false;this.line=null;this.heard++;this.strip('Hear it again');if(rt.isAuto()&&!global.FreeTalk.isOpen())this.openStrip();return;}
  const slow=rt.turn&&rt.turn.slow&&this.level<3||rt.dir.slow;this.line={s,shown:rt.written()||rt.turn.hint};this.said=0;this.wait=(0.8+s.length*0.052)/Math.max(0.85,Math.min(1.3,rt.speed()))*(slow?1.25:1);this.strip(this.line.shown?s:'Listen ...');S.speak(rt,[[c.by,s]],slow);
  /* the other line, once she is busy */
  if(this.level>2&&!rt.turn.demo&&!this.two&&!this.jobs.length&&this.heard===0&&this.i===2&&rt.dir.q.length&&(this.k%2===0||this.k===1&&rt.dir.q.length>2)){this.two={c:this.pickCall(),p:1,held:0};this.twoT=0;}};
 /* the words on the strip, for a phone whose keyboard hides the picture */
 g.strip=function(s){const q=document.querySelector('.ft-strip .ft-q');if(q&&q.lastChild)q.lastChild.textContent=s;};
 g.openStrip=function(keep){const rt=this.rt,c=this.cur,id=++this.sid,au=rt.isAuto(),sp=rt.timeScale*(rt.ff?6:1);this.idle=0;
  global.FreeTalk.ask({parent:rt.cv.parentNode||document.body,question:this.line&&this.line.shown?this.line.s:'',placeholder:'Write the note here',samples:c.s.slice(),auto:au?this.auto():false,speed:sp,onHint:()=>this.hinted(),onHear:()=>this.onHear(),onText:s=>{this.idle=0;this.txt=s;this.flash=null;}})
   .then(r=>{if(this.sid===id&&!rt.dead&&r.how!=='closed')this.got(r.text);});
  if(keep){const inp=document.querySelector('.ft-strip input');if(inp){inp.value=keep;inp.dispatchEvent(new Event('input',{bubbles:true}));inp.selectionStart=inp.selectionEnd=keep.length;}}};
 /* self-play: a good note, or one with a wrong day, a wrong time or a wrong name */
 g.auto=function(){const c=this.cur,rt=this.rt,s=c.s[0],b=c.s[1].split(', ');if(rt.turn.demo||Math.random()>=rt.err)return s;const k=c.day?pick(['day','day','time','who']):'time',d=c.trap?c.trap.split('|')[0]:c.other||(c.day==='monday'?'tuesday':'monday'),h=c.trapT!=null?c.trapT:(c.at+60*2)%720;
  return (k==='who'?(c.id==='kwok'?'Ben':'Mr Kwok'):b[0])+', '+b[1]+', '+(c.day?cap(k==='day'?d:c.day)+' ':'')+clock(k==='time'?h:c.at);};
 g.hinted=function(){const rt=this.rt;if(rt.turn&&!rt.turn.hint){rt.turn.hint=true;rt.ctx.hints=(rt.ctx.hints|0)+1;Sound.pop();}this.showAll=7;if(this.line)this.line.shown=true;};
 g.onHint=function(){if(this.ph!=='call')return;this.hinted();global.FreeTalk.hint();};
 g.onHear=function(){const rt=this.rt,cl=rt.turn&&rt.turn.clock;if(this.ph!=='call'||this.playing||rt.isAuto())return;if(cl){cl.t=Math.max(Math.min(cl.t,5),cl.t-8);this.minus=1.4;}
  this.playing=true;this.i=-1;this.line=null;this.bub={who:'nar',s:AGAIN};this.said=0;this.wait=1.5;this.strip(AGAIN);S.speak(rt,[['nar',AGAIN]]);};
 /* the second line: ask them to wait */
 g.hold=function(){const w=this.two;if(!w||w.gone||this.heldT>0)return;if(w.held<2){w.held++;w.p=Math.min(1,w.p+0.6);}this.heldT=1.5;Sound.pick();if(!this.playing)S.speak(this.rt,[['nar',HOLD]]);};

 /* ---------- the note is written ---------- */
 g.got=function(s){const rt=this.rt,t=rt.turn,c=this.cur;if(rt.ending||rt.failed||!t||t.done||this.ph!=='call')return;const r=read(s,c),miss=['who','what','day','time'].filter(k=>r[k]==='miss');
  if(miss.length&&!this.askd&&!rt.isAuto()&&!(t.clock&&t.clock.t<2)){this.askd=true;rt.slip();this.flash=miss[0];Sound.pop();this.sophie=true;this.playing=false;this.line=null;this.bub={who:'sophie',s:ASK[miss[0]]};this.said=0;this.wait=2.2;S.speak(rt,[['sophie',ASK[miss[0]]]]);this.openStrip(s);return;}
  this.sid++;this.playing=false;this.line=null;this.bub=null;this.txt=s;this.jobs.push({c,r,s,t});if(t.clock)t.clock=null;Sound.place();
  if(this.two){this.two.p=Math.max(this.two.p,0.3);this.next();return;}this.ph='act';this.actOut();};
 g.onTimeUp=function(){this.empty();};
 /* nothing written: Miss Chen finds an empty sheet (the runner has taken the heart) */
 g.empty=function(){const rt=this.rt,t=rt.turn;this.sid++;global.FreeTalk.close();this.playing=false;this.line=null;this.bub=null;if(rt.failed){this.over();return;}
  const c=this.cur,job={c,s:'',t,r:{who:'miss',what:'miss',day:'miss',time:'miss',ok:false},late:true};this.jobs.push(job);this.two=null;this.ph='act';this.actOut();};
 g.over=function(){this.sid++;try{global.FreeTalk.close();}catch(e){}this.ph='end';this.bub=null;this.playing=false;};

 /* ---------- and acted out ----------
    a step is a function that starts something and returns how to know when it is over (seconds, or a function) */
 g.actOut=function(){const js=this.jobs;this.jobs=[];const st=[];js.sort((a,b)=>DAYS.indexOf(a.c.day||'monday')-DAYS.indexOf(b.c.day||'monday')||a.c.at-b.c.at);js.forEach((j,i)=>this.scene(j,st,i));st.push(()=>this.dim(()=>{this.people={};this.door=0;this.note=null;}));this.run(st,()=>this.next());};
 g.run=function(st,then){this.st=st;this.sthen=then;this.cond=null;this.ph='act';};
 g.scene=function(job,st,i){const c=job.c,r=job.r,rt=this.rt,say=(v,s)=>()=>this.speak(v,s),ok=r.ok,X=()=>this.people;
  const wrongD=c.day&&DAYS.indexOf(r.day)>=0?r.day:null,wrongT=typeof r.time==='number'?r.time:null,day=c.day||DAYS[this.now.d];
  if(i)st.push(()=>{const p=X().him;if(p){p.tx=589;p.ty=this.py(290);p.gone=true;p.v=300;}return 0.45;},()=>{this.door=0;return 0.15;});
  st.push(()=>{this.note={job,k:0};if(i){X().chen.tx=318;return ()=>this.there('chen');}X().chen={sheet:'chen-office',x:-50-(rt.vw.l||0),y:this.fy,tx:318,v:330};return ()=>this.there('chen');});
  st.push(()=>{Sound.pick();job.taken=true;return 0.25;});
  if(!job.s)st.push(say('chen',EMPTY));
  else{const p=[];if(r.who==='ok')p.push(c.name+'.');else if(NAMES[r.who])p.push(NAMES[r.who]+'.');if(r.what==='ok')p.push(cap(c.act)+'.');if(c.day&&(r.day==='ok'||wrongD))p.push('On '+cap(wrongD||c.day)+'.');if(r.time==='ok'||wrongT!=null)p.push(sayTime(wrongT!=null?wrongT:c.at));
   st.push(()=>this.speak('chen',p));const m=['who','what','day','time'].filter(k=>r[k]==='miss')[0];if(m)st.push(say('chen',READ[m]));else if(r.day==='two'||r.time==='two')st.push(say('chen',READ.two));}
  const turn=(d,m)=>()=>this.flip(d,m),enter=(id,sheet,x)=>()=>{this.door=1;P.bell();X()[id]={sheet,x:589,y:this.py(290),tx:x||530,ty:this.fy,v:190,kid:/lao-wu/.test(sheet)};return ()=>this.there(id);},leave=id=>()=>{const p=X()[id];if(p){p.tx=589;p.ty=this.py(290);p.gone=true;p.v=300;}return 0.4;};
  const come=c.come||[c.by,c.sheet];
  if(ok){st.push(turn(day,c.at));st.push(()=>{X().chen.tx=408;return 0.25;});st.push(enter('him',come[1]));st.push(say(come[0],c.ok[0]));
   st.push(()=>{const t=job.t;job.done=2;rt.fxRight(232,this.top+92);if(t.special)rt.fxHearts(430,this.py(180));this.good++;this.score(job);rt.endTurn(t);return this.speak('chen',c.ok[1]);});st.push(()=>0.5);return;}
  const other=OOPS[r.who];
  if(other){st.push(turn(wrongD||day,wrongT!=null?wrongT:c.at));st.push(()=>{X().chen.tx=408;return 0.2;});st.push(enter('oops',other[2]));st.push(say(other[1],other[3]));st.push(say('chen',NOTHIM[0]));st.push(leave('oops'));}
  else if(wrongD||wrongT!=null){st.push(turn(wrongD||day,wrongT!=null?wrongT:c.at));st.push(()=>{X().chen.tx=408;return 0.5;});const a=STRAY.filter(q=>q[0]!==c.by);
   if(Math.random()<0.6){const q=pick(a);st.push(enter('oops',q[1]));st.push(say(q[0],q[2]));st.push(say('chen',NOTHIM[1]));st.push(leave('oops'));}else st.push(say('chen',pick(NOBODY)));}
  st.push(()=>{this.door=0;X().chen.tx=130;return 0.7;});if(wrongD||wrongT!=null||other)st.push(()=>{if(wrongD||wrongT!=null)return this.flip(day,c.at);return 0.1;});else st.push(turn(day,c.at));
  st.push(enter('him',come[1],500));st.push(say(come[0],c.bad[0]));st.push(()=>{X().chen.tx=380;X().chen.v=300;return 0.3;});st.push(say('chen',c.bad[1]));
  /* the red pen */
  st.push(()=>{const k=['who','day','time','what'].filter(q=>r[q]!=='ok'&&r[q]!=='vague'&&(q!=='day'||c.day)),f=k[0]||'what',w=f==='who'?c.name:f==='day'?'On '+cap(c.day):f==='time'?sayTime(c.at).replace(/\.$/,''):c.act;job.done=3;this.big={job,t:0,red:k.map(q=>q==='who'?c.name:q==='day'?cap(c.day):q==='time'?clock(c.at):c.act)};
    if(!job.late){rt.fxWrong(500,this.top+66);}this.score(job);if(rt.failed)return 0.4;const line='It was '+(f==='who'?w:f==='day'?'on '+cap(c.day):f==='time'?w.charAt(0).toLowerCase()+w.slice(1):'about '+w)+'.';return this.speak('nar',[OHNO,line]);});
  st.push(()=>{if(!rt.failed&&!job.late)rt.markMiss(job.t);rt.endTurn(job.t);if(rt.failed){this.over();}return 0.6;});st.push(()=>{this.big=null;return 0.05;});};
 /* what she heard right and wrong goes to her word memory */
 g.score=function(job){const rt=this.rt,c=job.c;this.did++;if(job.t.demo)return;if(c.day&&S.word(c.day))rt.test(c.day,job.r.day==='ok');};
 g.speak=function(v,s){const list=[].concat(s),rt=this.rt;this.bub={who:v,s:list.join(' ')};this.said=0;const len=this.bub.s.length;S.speak(rt,list.map(q=>[v,q]));const need=(0.6+len*0.042)/Math.max(0.9,Math.min(1.4,rt.speed()));return ()=>{if(this.said>=need&&!(rt.talkT>0)||this.skip){this.skip=false;this.bub=null;rt.talkT=0;return true;}return false;};};
 g.there=function(id){const p=this.people[id];return !p||Math.abs(p.x-p.tx)<1&&(p.ty==null||Math.abs(p.y-p.ty)<1);};
 g.dim=function(f){this.fade=0.001;this.fadeF=f;return ()=>!(this.fade>0);};
 /* the calendar comes forward and turns, page by page, and the hands of the clock go round */
 g.flip=function(d,m){let a=this.now.d,b=typeof d==='number'?d:DAYS.indexOf(d),n=(b-a+7)%7;const from=this.now.m,go=(m-from+720)%720;this.cal={t:0,from:a,n,m0:from,dm:go,len:0.55+n*0.17+(go?0.25:0)};return ()=>{const q=this.cal;if(!q)return true;if(q.t>=q.len+0.75||this.skip&&q.t>0.3){this.skip=false;this.now={d:b,m};this.cal=null;return true;}return false;};};

 /* ---------- the end: one note is for her ---------- */
 g.finish=function(){if(this.ended)return;this.ended=true;const rt=this.rt,X=this.people={};this.two=null;let day=0;try{const l=(global.DATA||{}).LEVEL||{};day=l.freeTalk&&global.ET&&ET.S&&ET.S()?+ET.S().day||0:0;}catch(e){}
  const cold=day>=20&&day<=23;this.sophie=true;X.chen={sheet:'chen-office',x:-50,y:this.fy,tx:136,v:260};this.note=null;this.door=0;
  this.run([()=>()=>this.there('chen'),()=>this.speak('chen',this.good*2>=this.did?BYE[0]:"Some of them came on the wrong day. But they all came, and we had cake!"),()=>this.speak('sophie',LAST),
   ()=>{Sound.star(1);this.big={own:true,t:0,s:cold?'Miss Chen says thank you. Every day, any time.':'Daniel says hello. Every day, any time.'};if(!cold)rt.fxHearts(602,this.top+110);return this.speak('sophie',cold?THANKS:DAN);},()=>1.6],()=>{this.ph='end';rt.endRound();});};

 /* ---------- her hands ---------- */
 g.twoBox=function(){return {x:8,y:this.sb-46,w:150,h:44};};
 g.againBox=function(){return {x:8,y:this.top,w:214,h:44};};
 g.onTap=function(x,y){const FT=global.FreeTalk,on=(b,m)=>x>=b.x-m&&x<=b.x+b.w+m&&y>=b.y-m&&y<=b.y+b.h+m;if(this.ph==='ring'){if(x<330&&y>60){this.answer();return true;}return false;}
  if(this.ph==='call'){if(this.two&&!this.two.gone&&on(this.twoBox(),5)){this.hold();return true;}if(!this.playing&&!(FT&&FT.isUp())&&on(this.againBox(),4)){this.onHear();return true;}return false;}if((this.ph==='act'||this.ph==='lines')&&this.said>0.4){this.skip=true;if(this.ph==='lines')this.wait=0;this.rt.talkT=0;try{global.Snd&&Snd.stop&&Snd.stop();}catch(e){}return true;}return false;};
 /* E, Enter or Space picks up the phone, or goes on when she has read a line; while the strip is open the letters are hers */
 g.onKeyName=function(k){if(this.ph==='ring')this.answer();else if(this.ph!=='call')this.onTap(0,0);return true;};

 g.update=function(dt){const rt=this.rt,t=rt.turn,FT=global.FreeTalk;this.said=(this.said||0)+dt;if(this.minus>0)this.minus-=dt;if(this.heldT>0)this.heldT-=dt;if(this.showAll>0)this.showAll-=dt;if(this.big)this.big.t+=dt;if(this.cal)this.cal.t+=dt;
  if(this.fade>0){const f=this.fade;this.fade+=dt*4;if(f<1&&this.fade>=1&&this.fadeF){const h=this.fadeF;this.fadeF=null;h();}if(this.fade>=2)this.fade=0;}
  for(const k in this.people){const p=this.people[k],dx=p.tx-p.x,dy=(p.ty==null?p.y:p.ty)-p.y,d=Math.hypot(dx,dy),m=p.v*dt;if(d>1){const q=Math.min(1,m/d);p.x+=dx*q;p.y+=dy*q;p.d=(p.d||0)+Math.min(d,m);p.row=Math.abs(dx)>=Math.abs(dy)*1.4?(dx<0?1:2):(dy<0?3:0);p.move=true;}else{p.move=false;if(p.gone)delete this.people[k];}}
  if(rt.failed&&this.ph!=='end'){this.over();return;}
  if(this.ph==='lines'){this.wait-=dt;if(this.wait<=0&&!(rt.talkT>0))this.nextTalk();return;}
  if(this.ph==='act'){let n=0;while(n++<20&&this.ph==='act'){if(this.cond!=null){if(typeof this.cond==='number'){this.cond-=dt;if(this.cond>0)return;}else if(!this.cond())return;this.cond=null;dt=0;}const f=this.st.shift();if(!f){const h=this.sthen;this.sthen=null;this.ph='';if(h)h();return;}this.cond=f();if(this.cond==null)this.cond=0;}return;}
  if(this.ph==='ring'){this.ringT-=dt;this.w-=dt;if(this.ringT<=0){this.ringT=1.9;for(let i=0;i<10;i++)Sound.tone(i%2?1180:980,0.06,'square',0.03,null,i*0.07);}if(this.w<=0)this.answer();return;}
  if(this.ph!=='call')return;
  if(this.playing){this.wait-=dt;if(t&&t.clock)t.clock.t=Math.min(t.clock.max,t.clock.t+dt);if(this.wait<=0&&!(rt.talkT>0))this.nextLine();
   if(this.noise){this.nT=(this.nT||0)-dt;if(this.nT<=0){if(this.noise==='sing'){this.nT=0.42;const N=[523,587,659,587,523,440,494,523];this.nI=((this.nI|0)+1)%N.length;Sound.tone(N[this.nI],0.34,'triangle',0.022);Sound.tone(N[this.nI]*1.26,0.34,'triangle',0.014);}else{this.nT=0.24;Sound.tone(70+Math.random()*26,0.26,'sawtooth',0.03,58);}}}}
  else if(this.bub){this.wait-=dt;if(this.wait<=0&&!(rt.talkT>0)){this.bub=null;if(!this.flash)this.sophie=false;}}
  if(this.two&&!this.two.gone){this.twoT=(this.twoT||0)-dt;if(this.twoT<=0){this.twoT=2.2;Sound.tone(1480,0.07,'square',0.014);Sound.tone(1320,0.07,'square',0.014,null,0.1);}this.two.p-=dt/(this.two.held?34:26);if(this.two.p<=0){this.two.p=0;this.two.gone=true;S.toast(this,'They will call again.',2);}}S.toastStep(this,dt);
  this.idle=(this.idle||0)+dt;const cl=t&&t.clock,busy=FT&&(FT.text()&&this.idle<7||global.Hear&&Hear.busy&&Hear.busy());
  if(cl&&!t.done&&!this.playing&&!(rt.talkT>0)&&busy)cl.t=Math.min(cl.max,cl.t+dt*0.75);
  if(cl&&!rt.isAuto()&&!this.playing&&cl.t<0.4&&FT.text().trim()){const s=FT.text().trim();this.askd=true;this.sid++;FT.close();rt.caption("Miss Chen's here!",1.4);this.got(s);return;}
  if(rt.ff&&rt.isAuto()&&FT.isOpen()){this.sid++;const s=this.auto();FT.close();this.got(s);}};

 /* ---------- the picture ---------- */
 const CHLOE=265,SOPHIE=52,low={'mrslee-winter':18,'look-5-winter':14,'fong-winter':16,'lao-wu':30};
 g.head=function(who){if(who==='nar')return [CHLOE+6,this.py(142)];if(who==='sophie')return [SOPHIE,this.py(140)];const X=this.people,p=who==='chen'?X.chen:X.him||X.oops;return p?[p.x,p.y-124+(low[p.sheet]||0)]:[320,this.py(150)];};
 /* the red telephone: the receiver is cut out of the painting, so it can jump when it rings and lie in her hand when she talks */
 g.phoneArt=function(){if(this._ph)return this._ph;const f=pic(FRONT),b=pic(BG);if(!f||!b)return null;const m=(w,h,d)=>{const v=document.createElement('canvas');v.width=w;v.height=h;d(v.getContext('2d'));return v;};
  const hand=m(58,14,q=>q.drawImage(f,-166,-195)),rest=m(640,360,q=>{q.drawImage(f,0,0);q.clearRect(164,194,62,14);}),wall=m(62,14,q=>q.drawImage(b,-408,-194));return this._ph={hand,rest,wall};};
 g.draw=function(c,t){const rt=this.rt,v=rt.vw,FT=global.FreeTalk,py=y=>this.py(y),call=this.ph==='call',onPhone=call||this.two&&this.ph==='act'&&false;
  S.back(this,c,BG,{y:CUT,low:40});this.wallClock(c);this.wallDay(c);this.doorway(c);
  const talk=w=>this.bub&&this.bub.who===w&&rt.speaking>0;
  c.save();c.beginPath();c.rect(-60,0,420,py(214));c.clip();S.host(c,'sophie',SOPHIE,py(262),2,{talk:talk('sophie'),t});c.restore();const F=this.phoneArt();if(F&&(call||this.ph==='ring'))c.drawImage(F.wall,164,py(194));S.host(c,'her',CHLOE,py(262),2,{talk:talk('nar'),t});
  if(F&&(call||this.ph==='ring')){c.drawImage(F.rest,0,-this.sh);R(c,184,py(205),6,4,'#5c1220');R(c,200,py(205),6,4,'#5c1220');
   if(call){const hx=CHLOE+21,hy=py(168);c.strokeStyle='#7c1a26';c.lineWidth=2;c.beginPath();c.moveTo(226,py(218));for(let i=1;i<=16;i++){const k=i/16;c.lineTo(226+(hx-226)*k+Math.sin(i*1.9)*2.5,py(218)+(hy+12-py(218))*k+Math.sin(k*3.14)*14);}c.stroke();c.lineWidth=1;c.save();c.translate(hx,hy);c.rotate(-1.15);c.drawImage(F.hand,-19,-5,38,9);c.restore();}
   else{const j=this.ringT>1.1,a=j?Math.abs(Math.sin(t*38))*4:0;c.drawImage(F.hand,166+(j?Math.sin(t*50)*1.2:0),py(195)-a);if(j)for(const s of [-1,1])for(let i=0;i<2;i++){c.strokeStyle=INK;c.lineWidth=5;for(let q=0;q<2;q++){c.beginPath();c.arc(195,py(212),44+i*11,s<0?2.75:-0.4,s<0?3.55:0.4);c.stroke();c.strokeStyle=GOLD;c.lineWidth=2.6;}}c.lineWidth=1;}}
  else{const im=pic(FRONT);if(im)c.drawImage(im,0,-this.sh);}
  if(this.noise&&call&&this.playing)this.noises(c,t);
  Object.keys(this.people).map(k=>this.people[k]).sort((a,b)=>a.y-b.y).forEach(p=>{const me=this.bub&&(this.bub.who==='chen'?p===this.people.chen:p!==this.people.chen&&this.bub.who!=='nar'&&this.bub.who!=='sophie'),row=p.move?p.row:me&&rt.speaking>0?0:p===this.people.chen?(this.people.him||this.people.oops?2:0):1;S.blob(c,p.x,p.y-1,24,0.25);S.host(c,p.sheet,p.x,p.y,2,{talk:me&&rt.speaking>0,t,row,fr:p.move?Math.floor(p.d/20)%4:0});});
  if(this.people.chen&&this.note&&!this.big)this.inHand(c);
  /* ---------- on top of the picture ---------- */
  if(this.ph==='ring'){const b=this.phone(),n=this.tall?18:16;P.plate(c,'Answer the phone',195,b.y+b.h+12,{z:n,h:26,pad:22,fill:GOLD,foot:'#d99a1c'});this.pane(c,t);}
  if(call){if(FT&&FT.isUp()){this.small(c,t,v);return;}this.pane(c,t);this.meter(c,t);this.caller(c,t);}
  if(this.note&&!this.big&&!this.cal)this.noteCard(c,t);
  if(this.cal)this.calendar(c,t);
  if(this.big)this.bigNote(c,t);
  if(this.bub&&this.bub.s&&!(this.big&&!this.big.own&&this.bub.who!=='nar')){const [x,y]=this.head(this.bub.who),n=!!this.note,w=call?300:300;bubble(c,this.bub.s,x,y,{fs:this.fs,w,x0:call?6:this.big?6:n&&this.bub.who!=='nar'&&this.bub.who!=='sophie'?238:6,x1:call?328:this.big&&this.big.own?312:634,y0:this.top});}
  S.toastDraw(c,this,170,this.sb-78);
  if(this.fade>0){const k=this.fade<1?this.fade:2-this.fade;c.globalAlpha=Math.max(0,Math.min(1,k));R(c,-v.l-2,0,v.W+4,v.H+2,'#1d1009');c.globalAlpha=1;}};
 /* what the caller says: the words, or only the voice */
 g.caller=function(c,t){const rt=this.rt,tx=196,ty=this.py(190);
  if(this.showAll>0){const ls=wrap(c,this.cur.say.join(' '),296,15);panel(c,8,this.top,318,ls.length*19+14,'#fff8d6',{foot:'#e8cf7a'});ls.forEach((l,i)=>text(c,l,19,this.top+16+i*19,15));return;}
  if(this.heldT>0)bubble(c,HOLD,CHLOE+6,this.py(142),{fs:this.fs,w:220,x0:170,x1:328,y0:this.top});
  if(this.bub||!this.cur)return;const room=this.py(134)-this.top;
  if(this.playing&&this.line){if(this.line.shown)bubble(c,this.line.s,tx,ty,{fs:this.fs,w:room>84?290:208,x0:6,x1:room>84?328:242,y0:this.top});
   else{const w=150,h=44,x=88,y=Math.max(this.top,ty-h-10);panel(c,x,y,w,h,'#ffffff');for(let i=0;i<9;i++){R(c,tx-8+i,y+h-1.6+i,16-2*i,1.4,INK);if(i<8)R(c,tx-6.4+i,y+h-2.4+i,Math.max(0,12.8-2*i),1.4,'#ffffff');}
    for(let i=0;i<17;i++){const k=rt.speaking>0||rt.opts.silent?4+Math.abs(Math.sin(t*9+i*1.7)*Math.sin(t*3.1+i))*24:4;R(c,x+17+i*7,y+h/2-1-k/2,4,k,i%2?TEAL:'#57b08f');}}}
  else if(!this.playing){const b=this.againBox();panel(c,b.x,b.y,b.w,b.h,'#ffffff');P.speaker(c,b.x+14,b.y+16,false,t);text(c,'Say that again, please?',b.x+34,b.y+b.h/2-1,15);if(this.minus>0){c.globalAlpha=Math.min(1,this.minus);text(c,'-8 s',b.x+b.w+16,b.y+18-(1.4-this.minus)*8,20,RED,'left','J');c.globalAlpha=1;}}
  if(this.two&&!this.two.gone){const b=this.twoBox(),on=Math.floor(t*4)%2===0,p=this.two.p;panel(c,b.x,b.y,b.w,b.h,on?'#ffe9a0':CREAM2,{line:on?'#c9740c':INK,foot:'#e5b43a'});step(c,b.x+9,b.y+12,18,18,INK);step(c,b.x+11,b.y+14,14,14,on?'#ff5a48':'#8e2a26');text(c,'Line 2',b.x+35,b.y+14,16);text(c,this.two.held<2?'One moment!':'Waiting ...',b.x+35,b.y+30,14,'#8a5a32');P.face(c,b.x+b.w-24+P.faceX(p,t),b.y+13,p,1.2);}};
 const CREAM2='#fff4dc';
 g.stOf=function(s,c){const r=read(s||'',c);return {who:r.who!=='miss',what:r.what!=='miss',day:r.day!=='miss'&&!!c.day&&!!s,time:r.time!=='miss'};};
 /* the pad in the big picture: her note grows while she writes */
 g.pane=function(c,t){const q=this.pad,cur=this.cur;if(!cur)return;if((this.mz=(this.mz|0)+1)%8===0){const el=document.querySelector('.ft-strip'),v=this.rt.vw,b=el&&this.ph==='call'?el.getBoundingClientRect():null,top=b&&b.height?(b.top-this.rt.cv.getBoundingClientRect().top)/v.u-9:this.sb;q.h=Math.min(Math.min(this.sb,top)-this.top-2,this.tall?300:214);}const ch=this.ph==='call'?28:28;paper(c,q.x,q.y+4,q.w,q.h-4,{s:this.txt,fs:this.tall?24:20,caret:this.ph==='call',t,chips:true});chips(c,q.x+10,q.y+q.h-ch,q.w-20,this.txt?this.stOf(this.txt,cur):{},t,cur,this.flash);};
 /* on a phone the strip stands over the picture while she types: what the note still needs, right under it */
 g.small=function(c,t,v){const el=document.querySelector('.ft-strip'),r=el&&el.getBoundingClientRect(),k=this.rt.cv.getBoundingClientRect(),y=r?(r.bottom-k.top)/v.u+9:100;panel(c,96,y,448,34,'#fff8e6');chips(c,104,y+4.5,300,this.txt?this.stOf(this.txt,this.cur):{},t,this.cur,this.flash);
  if(this.two&&!this.two.gone){text(c,'Line 2',412,y+16,16,Math.floor(t*4)%2?RED:'#8e2a26');P.face(c,466,y+8,this.two.p,1.1);}const f=S.left(this.rt);if(f!=null){step(c,492,y+11,42,11,INK);R(c,494,y+13,38*f,7,f>0.5?TEAL:f>0.25?'#f2b632':RED);}};
 /* Miss Chen on her way to the desk: the time she has */
 g.meter=function(c,t){const f=S.left(this.rt);if(f==null||this.rt.cap)return;const x=300,y=6+this.rt.vw.top,w=192;panel(c,x,y,w,28,CREAM2);R(c,x+10,y+17,w-42,3,'#c9b083');R(c,x+10,y+17,(w-42)*(1-f),3,f>0.5?TEAL:f>0.25?'#d99a1c':RED);P.bill(c,x+w-21,y+5);
  const im=pic(C+'face-chen.png'),q=x+4+(w-56)*(1-f),b=f<0.25?Math.abs(Math.sin(t*9))*2:Math.abs(Math.sin(t*4));if(im){c.imageSmoothingEnabled=true;c.drawImage(im,q,y-1-b,27,27*im.naturalHeight/im.naturalWidth);c.imageSmoothingEnabled=false;}};
 g.wallClock=function(c){const x=472,y=this.py(55.5);let m=this.now.m;if(this.cal)m=this.cal.m0+this.cal.dm*this.turned();c.fillStyle='#fbeed2';c.beginPath();c.arc(x,y,12.5,0,7);c.fill();for(let i=0;i<12;i++){const a=i*0.5236;R(c,x+Math.sin(a)*12-0.7,y-Math.cos(a)*12-0.7,1.5,1.5,'#7a4424');}this.hands(c,x,y,12,m);};
 g.hands=function(c,x,y,r,m){const h=(a,l,w)=>{c.strokeStyle=INK;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.sin(a)*l,y-Math.cos(a)*l);c.stroke();};h(m/720*6.2832,r*0.52,r*0.15);h((m%60)/60*6.2832,r*0.8,r*0.1);c.lineCap='butt';c.lineWidth=1;R(c,x-r*0.08,y-r*0.08,r*0.16,r*0.16,RED);};
 g.wallDay=function(c){const x=382,y=this.py(74),d=DAYS[this.now.d];step(c,x,y,44,40,INK);step(c,x+1.5,y+1.5,41,37,'#fffaf0');R(c,x+1.5,y+3,41,10,'#c9463c');for(const i of [10,30])R(c,x+i,y-3,3,8,INK);text(c,d.slice(0,3).toUpperCase(),x+22,y+26,22,INK,'center','J');};
 /* the door: the painted leaf swings in, and there is the white street */
 g.doorway=function(c){const o=this.dT=(this.dT==null?0:this.dT)+((this.door?1:0)-(this.dT||0))*0.2;if(o<0.03)return;const im=pic(BG),s=pic(W+'bg-dec-street.png'),x=556,y=this.py(134),w=66,h=149;if(!im)return;c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
  if(s)c.drawImage(s,1088,186,w,h,x,y,w,h);else R(c,x,y,w,h,'#c9d8ea');c.globalAlpha=0.25;R(c,x,y,w,6,INK);R(c,x,y,4,h,INK);c.globalAlpha=1;for(let i=0;i<14;i++)R(c,x+(i*23+this.rt.t*9)%w,y+(i*37+this.rt.t*(26+i%4*8))%h,2,2,'#ffffff');
  const k=w*(1-o*0.78);c.drawImage(im,x,134,w,h,x+w-k,y,k,h);c.globalAlpha=0.35*o;R(c,x+w-k,y,k,h,'#2a1206');c.globalAlpha=1;R(c,x+w-k-1.5,y,2,h,INK);c.restore();};
 g.noises=function(c,t){if(this.noise==='sing')for(let i=0;i<5;i++){const k=(t*0.35+i*0.21)%1,x=12+k*150+Math.sin(t*3+i)*5,y=this.sb-24-(i%3)*16-Math.sin(k*3.1)*22;c.globalAlpha=Math.min(1,(1-k)*2,k*6);const f=['#c9463c','#2f8f73','#2f6fd0'][i%3];for(const [a,b] of [[1.5,INK],[0,f]]){step(c,x-a,y-a,8+a*2,6+a*2,b);R(c,x+6-a,y-14-a,2+a*2,17+a,b);R(c,x+7,y-14-a,6+a,4+a*2,b);}c.globalAlpha=1;}
  else{const k=0.5+0.5*Math.sin(t*7);c.globalAlpha=0.16+0.3*k;c.fillStyle='#ff9d2e';c.fillRect(214,this.py(26),46,105);c.fillRect(265,this.py(26),45,105);c.fillRect(314,this.py(26),46,105);c.globalAlpha=1;}};
 /* the note in Miss Chen's hands, and her words where they can be read */
 g.inHand=function(c){const p=this.people.chen,j=this.note.job;if(!j.taken||p.move&&p.row===3)return;const x=p.x+(p.row===1&&p.move?-20:6),y=p.y-58;step(c,x,y,17,20,INK);step(c,x+1,y+1,15,18,'#fffdf2');R(c,x+1,y+2,15,4,'#c9463c');for(let i=0;i<3;i++)R(c,x+3,y+9+i*3,i===2?6:10,1,'#4a6ea8');};
 g.noteCard=function(c,t){const j=this.note.job,r=j.r,x=8,y=this.top+4,w=222,fs=this.tall?16:15,n=Math.max(2,Math.min(4,wrap(c,j.s||'',w-44,fs).length)),h=68+n*(fs+4);const st={};['who','what','day','time'].forEach(k=>{const ok=r[k]==='ok'||r[k]==='vague';st[k]=j.done?(ok?2:3):r[k]==='miss'?0:1;});paper(c,x,y,w,h,{s:j.s,fs,lh:fs+4,t,chips:true});chips(c,x+6,y+h-27,w-12,st,t,j.c,null,true);};
 g.bigNote=function(c,t){const b=this.big,k=Math.min(1,b.t*5),own=b.own,w=own?306:380,h=own?166:172,x=own?322:320-w/2,y=Math.round(this.top+14+(1-k)*30);c.globalAlpha=0.42*k;R(c,-this.rt.vw.l-2,0,this.rt.vw.W+4,this.rt.vw.H+2,'#1d1009');c.globalAlpha=k;
  if(own){paper(c,x,y,w,h,{title:'For Chloe',s:b.s,fs:21,head:'#2f8f73',chips:true});P.heart(c,x+w-36,y+h-62,true,2.8);chips(c,x+10,y+h-30,w-20,{who:b.t>0.5?2:0,what:b.t>0.8?2:0,day:b.t>1.1?2:0,time:b.t>1.4?2:0},t,{day:'x'});c.globalAlpha=1;return;}
  const q=paper(c,x,y,w,h,{s:b.job.s||'...',fs:19}),yy=y+h-32;if(b.t>0.35){const s=b.red.join(', '),fs=22,tw=textW(c,s,fs);text(c,s,320,yy,fs,'#c2261f','center');c.strokeStyle='#c2261f';c.lineWidth=2.6;c.beginPath();const n=Math.min(1,(b.t-0.35)*2.5);c.ellipse(320,yy,tw/2+18,20,-0.03,-2.4,-2.4+6.6*n);c.stroke();c.lineWidth=1;}c.globalAlpha=1;};
 g.turned=function(){const q=this.cal;return Math.max(0,Math.min(1,(q.t-0.3)/Math.max(0.1,q.len-0.3)));};
 g.calendar=function(c,t){const q=this.cal,k=Math.min(1,q.t*6,(q.len+0.75-q.t)*6),w=230,h=168,x=320-w/2,y=Math.round(this.top+16+(1-k)*40),f=this.turned()*q.n,i=Math.floor(f+0.001),part=f-i,d=n=>DAYS[(q.from+n)%7],m=q.m0+q.dm*this.turned();
  if(i!==q.last){q.last=i;if(q.t>0.2)Sound.pop();}c.globalAlpha=0.35*k;R(c,-this.rt.vw.l-2,0,this.rt.vw.W+4,this.rt.vw.H+2,'#1d1009');c.globalAlpha=k;
  const page=(n,dy)=>{step(c,x,y+dy,w,h,INK);step(c,x+2,y+2+dy,w-4,h-4,'#fffaf0');R(c,x+2,y+4+dy,w-4,26,'#c9463c');text(c,'DECEMBER',320,y+16.5+dy,20,'#fff1dc','center','J');text(c,cap(d(n)),320,y+58+dy,40,INK,'center','J');};
  c.globalAlpha=0.4*k;step(c,x+4,y+7,w,h,'#1a0c05');c.globalAlpha=k;page(i+(part>0?1:0),0);if(part>0&&i<q.n){c.save();c.beginPath();c.rect(x-4,y-4,w+8,(h+8)*(1-part));c.clip();page(i,0);c.restore();R(c,x,y+(h+4)*(1-part)-5,w,5,'#d8c49a');}
  for(let j=x+22;j<x+w-10;j+=31){R(c,j,y-7,6,14,INK);R(c,j+1.5,y-5.5,3,11,'#d8dde2');}
  const cx=320-54,cy=y+118;c.fillStyle=INK;c.beginPath();c.arc(cx,cy,33,0,7);c.fill();c.fillStyle='#fff6e0';c.beginPath();c.arc(cx,cy,30,0,7);c.fill();for(let j=0;j<12;j++){const a=j*0.5236;R(c,cx+Math.sin(a)*26-1.2,cy-Math.cos(a)*26-1.2,2.5,2.5,'#7a4424');}this.hands(c,cx,cy,27,m);text(c,clock(Math.round(m/5)*5%720),320+44,cy,38,'#8e2a26','center','J');c.globalAlpha=1;};

 /* every line it can speak: [voice, line] */
 g.allLines=function(){const o=[],a=(v,l)=>[].concat(l).forEach(s=>o.push([v,s]));a('sophie',[INTRO,LAST,DAN,THANKS]);a('sophie',Object.keys(ASK).map(k=>ASK[k]));a('nar',[HI,AGAIN,HOLD,OHNO]);a('chen',Object.keys(READ).map(k=>READ[k]));a('chen',NOTHIM.concat(NOBODY,BYE,[EMPTY,'Some of them came on the wrong day. But they all came, and we had cake!']));
  DAYS.forEach(d=>{a('chen','On '+cap(d)+'.');a('nar','It was on '+cap(d)+'.');});for(let h=0;h<12;h++)[0,15,30,45].forEach(m=>a('chen',sayTime(h*60+m)));a('chen',sayTime(T(8,20)));
  Object.keys(NAMES).forEach(k=>a('chen',NAMES[k]+'.'));Object.keys(OOPS).forEach(k=>a(OOPS[k][1],OOPS[k][3]));STRAY.forEach(q=>a(q[0],q[2]));
  CALLS.forEach(c=>{const v=(c.come||[c.by])[0];a(c.by,c.say);a('chen',[c.name+'.',cap(c.act)+'.',c.ok[1],c.bad[1]]);a(v,[c.ok[0],c.bad[0]]);const st=sayTime(c.at);a('nar',['It was '+c.name+'.','It was about '+c.act+'.','It was '+st.charAt(0).toLowerCase()+st.slice(1)]);});return o;};
 g.read=read;g.calls=CALLS;   /* for the checks */
 return g;});
})(window);
