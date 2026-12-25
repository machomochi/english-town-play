/* EnglishTown mini-game, September: What Happened? (whathappened). Nurse Fang's clinic on Kite Hill, 2003. The bench is full, and nobody can
   tell the whole story. She asks what happened, one question in the past at a time ("Where did you fall?"), and every answer is drawn on the
   nurse's card. Then she says it all in one sentence, and Nurse Fang treats exactly what she is told: the wrong foot gets a bandage, too.
   Level 1: pick the question. Level 2: build it from tiles. Level 3: type it from three notes. The kettle on the little stove is the clock.
   Uses the pen and the drawings of The Diary (MiniGames.pen in mydiary.js, loaded first). The tiles, the art and the lines are all here. */
(function(){
'use strict';
const MG=window.MiniGames;if(!MG||!MG.pen||!MG.stage)return;
const K=MG.pen,S=MG.stage,P=MG.parts,L=MG.lib,{R,step,text,textW,panel,INK,GOLD}=P,{pic,pick,shuffle,Sound}=L;
const W='assets/world/',HER='nar',FANG='khfang',clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k);},un=s=>s.replace(/_/g,' ');
K.verbs.bit=['bite','bite',['bited','bite','bites']];
/* a few drawings nobody needs in the diary: the buffalo, green cats, twelve o'clock, an ear with no ring in it */
K.things.gcat=K.things.cat.map(s=>s.replace('k,d|','k,g|'));K.things.noon=['k,w|O0 0 13','k|M-0.8 0L-0.8 -10M0.8 0L0.8 -7'];K.things.ear2=K.things.ear.slice(0,2);
/* black pepper in the air */K.things.puff=['k,w|M-15 6Q-23 -3 -12 -8Q-8 -19 3 -14Q14 -18 15 -7Q23 0 13 6Z','k|O-9 -3 .9','k|O-2 -9 .9','k|O5 -4 .9','k|O10 -10 .9','k|O-3 1 .9','k|O12 1 .9','k|O-18 12 .9','k|O-8 13 .9','k|O3 12 .9','k|O13 14 .9'];
K.things.buff=['k,d|M-20 -4Q-18 -12 -4 -11L10 -11Q20 -10 20 2L18 14L13 14L12 5L-8 5L-9 14L-14 14L-15 4Q-20 4 -20 -4Z','k,s|M12 -12Q10 -18 2 -19Q8 -24 15 -15L19 -15Q26 -24 32 -19Q24 -18 22 -12Z','k,d|M11 -14L23 -14L22 -2Q17 4 12 -2Z','w|M15 -9L15 -8M20 -9L20 -8'];

/* ---------------- the people on the bench ---------------- */
/* who: the sheet · v: the voice · nm: the name on the tag · day: a story case, only from that day · from: somebody who comes to town on that day · say: what they start with (the half story)
   q: three questions {cue: what Nurse Fang wants to know, ask: the question (_ keeps words on one tile), b/v: the verb and its past, no: slips, ans, pic}
   tell: one sentence [the past verb], bad: [a wrong fact, where she puts the bandage then, who shouts, what], odd: the wrong tile at level 2
   fix: where the bandage goes · end: how the visit ends */
const CASES=[
 {id:'pond',who:'tao',v:'khtao',nm:'Granny Tao',g:'her',say:"I'm fine. My bicycle isn't.",q:[
   {cue:'Ask her where she fell.',ask:'Where did you fall?',b:'fall',v:'fell',ans:'In the pond. It was a nice pond.',pic:'pond 50 52 1.1; tao 50 52 34 up; bang 82 20 1.2'},
   {cue:'Ask her what she saw there.',ask:'What did you see there?',b:'see',v:'saw',ans:'I saw a duck. It was very angry.',pic:'pond 50 50 1.2; duck 50 36 1.5; bang 80 16 1.2; bang 90 18 1'},
   {cue:'Ask her what she hurt.',ask:'What did you hurt?',b:'hurt',v:'hurt',ans:"I hurt my arm. The duck didn't help.",pic:'tao 44 66 52 sad; bang 74 34 1.4; bang 82 38 1.1'}],
  tell:'She [fell] in_the_pond and_hurt her_arm.',bad:['She fell in the pond and hurt her head.','head','khtao','My head is fine! It was the only dry part!'],odd:'her head',fix:'arm',end:[[FANG,'And what did the duck want?'],['khtao','My lunch. It has it now.']]},
 {id:'finger',who:'noodle',v:'khnoodle',nm:'Noodle man',g:'him',say:'I had a fight with an onion. The onion won.',q:[
   {cue:'Ask him what he cut.',ask:'What did you cut?',b:'cut',v:'cut',ans:'My finger! The onion is fine.',pic:'hand 46 38 1.5; drops 74 24 1.2'},
   {cue:'Ask him when it happened.',ask:'When did it happen?',b:'happen',v:'happened',also:['when did this happen','when did that happen'],ans:'At twelve. Twenty people watched.',pic:'noon 26 34 1.6; noodle 70 64 40 sad'},
   {cue:'Ask him what he did then.',ask:'What did you do then?',b:'do',v:'did',no:['What did you did then?','What do you do then?'],also:['what did you do'],ans:'I finished the soup. Then I looked.',pic:'bowl 50 46 2; steam 50 20 1.4'}],
  tell:'He [cut] his_finger at twelve.',bad:['He cut his foot at twelve.','foot','khnoodle',"That's my foot! It never did anything!"],odd:'his foot',fix:'hand',end:[[FANG,'What colour was the soup?'],['khnoodle','...Tomato.']]},
 {id:'wall',who:'kid1',v:'khkid1',nm:'The bicycle boy',g:'him',say:"I didn't do anything.",q:[
   {cue:'Ask him how fast he went.',ask:'How_fast did you go?',b:'go',v:'went',ans:'Very fast! I was a bus!',pic:'bike 60 44 1.2; kid1 58 44 30; wind 20 34 .9'},
   {cue:'Ask him if he saw the wall.',ask:'Did you see the_wall?',b:'see',v:'saw',no:['Did you saw the wall?','Do you saw the wall?'],ans:"I saw it. It didn't move.",pic:'wall 50 40 1.15; what 50 12 1.2'},
   {cue:'Ask him what he hurt.',ask:'What did you hurt?',b:'hurt',v:'hurt',ans:'My knee. And the wall.',pic:'kneeup 45 42 1.2; drops 58 14 1'}],
  tell:'He [went] very_fast and_hurt his_knee.',bad:['He went very fast and hurt his nose.','nose','khkid1','I need that nose! It goes first!'],odd:'his nose',fix:'knee',end:[[FANG,'And where is your bicycle?'],['khkid1',"It's still in the wall."]]},
 {id:'oranges',who:'kid2',v:'khkid2',nm:'A schoolboy',g:'him',say:'My stomach is too full to talk.',q:[
   {cue:'Ask him what he ate.',ask:'What did you eat?',b:'eat',v:'ate',ans:'Eleven oranges. It was a race.',pic:'orange 22 24 1; orange 42 20 1; orange 62 24 1; orange 82 20 1; orange 30 46 1; orange 50 44 1; orange 70 46 1'},
   {cue:'Ask him who was with him.',ask:'Who was with you?',be:1,b:'is',v:'was',no:['Who were with you?','Who did with you?'],ans:'My dog. He came second.',pic:'dog 42 44 1.7; heart 82 20 1'},
   {cue:'Ask him when he stopped.',ask:'When did you stop?',b:'stop',v:'stopped',ans:"I didn't. The oranges stopped.",pic:'peel 26 40 1.2; peel 58 44 1.1; peel 80 30 .9'}],
  tell:'He [ate] eleven_oranges.',bad:['He ate one orange.','','khkid2',"One? I'm not a baby! ELEVEN!"],odd:'one orange',fix:'tum',end:[[FANG,'And what did you win?'],['khkid2','...An orange.']]},
 {id:'hair',who:'barber',v:'khbarber',nm:'The barber',g:'him',say:"Don't look at my hair. Please.",q:[
   {cue:'Ask him who cut his hair.',ask:'Who cut your_hair?',sub:1,b:'cut',v:'cut',no:['Who did cut your hair?','Who cutted your hair?'],ans:'I did. I was very brave.',pic:'scissors 28 34 1.7; barber 70 66 48 sad'},
   {cue:'Ask him why he closed his eyes.',ask:'Why did you close your_eyes?',b:'close',v:'closed',ans:'I was afraid.',pic:'barber 50 68 58 sleep; bang 82 18 1.3; bang 18 18 1.3'},
   {cue:'Ask him what he cut then.',ask:'What did you cut then?',b:'cut',v:'cut',also:['what did you cut'],ans:'My ear. Only a little. I have two.',pic:'ear2 48 36 1.9; drops 74 40 1.2'}],
  tell:'He [closed] his_eyes and_cut his_ear.',bad:['He closed his eyes and cut his nose.','nose','khbarber','My nose saw nothing! It was the ear!'],odd:'his nose',fix:'ear',end:[[FANG,'Next time, ask a friend.'],['khbarber','My friends saw it. They ran.']]},
 {id:'film',from:13,who:'film',v:'khfilm',nm:'Film man',g:'him',say:"Is it day? I can't open my eyes.",q:[
   {cue:'Ask him what he watched.',ask:'What did you watch?',b:'watch',v:'watched',ans:'My film. I watched it nine times.',pic:'screen 50 36 1.1; heart 50 32 1.2'},
   {cue:'Ask him when he slept.',ask:'When did you sleep?',b:'sleep',v:'slept',ans:'On Monday, I think.',pic:'bed 50 46 1.2; what 50 18 1.5'},
   {cue:'Ask him what he drank.',ask:'What did you drink?',b:'drink',v:'drank',ans:'Eleven cups of tea. It was a long film.',pic:'cup 22 26 1.1; cup 54 26 1.1; cup 84 26 .9; cup 36 52 1.1; cup 68 52 1.1'}],
  tell:'He [watched] his_film nine_times.',bad:['He watched his film once.','','khfilm','Once? You go home after ONCE?'],odd:'once',fix:'eyes',end:[[FANG,'Is it a sad film?'],['khfilm',"I don't know. I always sleep at the end."]]},
 {id:'eggs',who:'egg',v:'khegg',nm:'Auntie Egg',g:'her',say:"The eggs are fine. I'm not.",q:[
   {cue:'Ask her what she carried.',ask:'What did you carry?',b:'carry',v:'carried',ans:'Forty eggs. On my head.',pic:'egg 50 66 50; basket 50 12 .7; egg 34 8 .5; egg 66 8 .5'},
   {cue:'Ask her where she fell.',ask:'Where did you fall?',b:'fall',v:'fell',ans:'On the step. The step was wet.',pic:'step1 50 48 1; rain 50 18 1.2; puddle 76 30 .7'},
   {cue:'Ask her how many eggs she dropped.',ask:'How_many eggs did you drop?',b:'drop',v:'dropped',also:['how many did you drop'],ans:'None! I fell under them.',pic:'egg 24 22 1.5; egg 50 18 1.5; egg 76 22 1.5; heart 50 50 1.6'}],
  tell:'She [fell] on_the_step with forty_eggs.',bad:['She dropped forty eggs on the step.','','khegg','I did NOT! Count them! Count them now!'],odd:'dropped',fix:'back',end:[[FANG,'And your back?'],['khegg',"My back isn't an egg. It can wait."]]},
 {id:'sun',from:26,who:'photo',v:'khphoto',nm:'Photographer',g:'him',say:'Hello? Is somebody there? Everything is white.',q:[
   {cue:'Ask him what he did.',ask:'What did you do?',b:'do',v:'did',no:['What did you did?','What do you do?'],ans:"I took a photo of the sun. It didn't smile.",pic:'sun 76 20 1.3; cam 34 44 1.4'},
   {cue:'Ask him when he took it.',ask:'When did you take it?',b:'take',v:'took',also:['when did you take the photo','when did you take that photo'],ans:'At twelve. It was a very big sun.',pic:'noon 28 36 1.6; sun 76 34 1.6'},
   {cue:'Ask him what he saw then.',ask:'What did you see then?',b:'see',v:'saw',also:['what did you see'],ans:'Green cats. A lot of green cats.',pic:'gcat 22 40 1.3; gcat 50 34 1.1; gcat 76 42 1.3'}],
  tell:'He [took] a_photo of_the_sun.',bad:['He took a photo of a cat.','','khphoto',"Which cat? They're all green!"],odd:'of a cat',fix:'eyes',end:[[FANG,'And was it a good photo?'],['khphoto','It was white. All of it.']]},
 {id:'pepper',who:'rice',v:'khricer',nm:'The rice man',g:'him',say:"I can't... ah... I can't... AH...",q:[
   {cue:'Ask him what he dropped.',ask:'What did you drop?',b:'drop',v:'dropped',ans:'A big bag of... ah... pepper.',pic:'sack 34 44 1.9; puff 72 34 1.5; bang 84 60 .9'},
   {cue:'Ask him who was there.',ask:'Who was there?',be:1,b:'is',v:'was',no:['Who were there?','Who did there?'],ans:'Thirty people and a goat.',pic:'goat 72 44 1.3; old 20 62 34 sad; mum 40 62 34 sad'},
   {cue:'Ask him what the goat did.',ask:'What did the_goat do?',b:'do',v:'did',no:['What did the goat did?','What does the goat do?'],ans:'It ate my hat. Then it... AH!',pic:'goat 38 44 1.7; hat 78 28 1.1'}],
  tell:'He [dropped] a_bag of_pepper.',bad:['He dropped a goat.','','khricer','The goat is very happy! It... AH!'],odd:'a goat',fix:'nose',end:[['khricer','Ah... AH... CHOO!'],[FANG,'Close your mouth. Close the... ah... AH...']]},
 {id:'dog',who:'post',v:'khposter',nm:'Post office lady',g:'her',say:'It was a very small dog.',q:[
   {cue:'Ask her what the dog bit.',ask:'What did the_dog bite?',b:'bite',v:'bit',ans:'My foot. Then it bit a letter.',pic:'dog 32 40 1.5; shoe 74 48 1.3; bang 58 14 1.2'},
   {cue:'Ask her what she gave the dog.',ask:'What did you give the_dog?',b:'give',v:'gave',also:['what did you give it','what did you give to the dog','what did you give him'],ans:'My lunch. It was a good lunch.',pic:'dog 28 44 1.4; lunch 74 42 1.5; heart 52 16 1'},
   {cue:'Ask her who wrote the letter.',ask:'Who wrote the_letter?',sub:1,b:'write',v:'wrote',no:['Who did wrote the letter?','Who writed the letter?'],ans:'My mother. It said, "Watch out for dogs."',pic:'sq 40 36 2; line 40 32 .35; line 40 44 .35; pencil 78 34 1.4'}],
  tell:'A_small_dog [bit] her_foot.',bad:['A small dog bit her hand.','hand','khposter','I need that hand! It has forty letters!'],odd:'her hand',fix:'foot',end:[[FANG,'Did the dog say sorry?'],['khposter','No. It asked about lunch tomorrow.']]},
 {id:'tooth',who:'tea',v:'khtea',nm:'The tea man',g:'him',say:'Mm. Mmm. MMM.',q:[
   {cue:'Ask him when the pain started.',ask:'When did the_pain start?',b:'start',v:'started',ans:'This morning. At the first sweet.',pic:'tooth 36 38 1.9; bang 66 18 1.3; sweet 76 48 1.4'},
   {cue:'Ask him how many sweets he ate.',ask:'How_many sweets did you eat?',b:'eat',v:'ate',also:['how many did you eat'],ans:'Only twenty. They were very small.',pic:'sweet 20 20 1.1; sweet 50 16 1.1; sweet 80 20 1.1; sweet 32 40 1.1; sweet 66 40 1.1; sweet 20 58 1; sweet 50 60 1; sweet 80 58 1'},
   {cue:'Ask him if he brushed his teeth.',ask:'Did you brush your_teeth?',b:'brush',v:'brushed',no:['Did you brushed your teeth?','Do you brushed your teeth?'],ans:'I drank tea. Tea is the same.',pic:'cup 34 42 1.8; what 72 30 2'}],
  tell:'He [ate] twenty_sweets.',bad:['He ate two sweets.','','khtea','MMM! MM! ...Twenty!'],odd:'two sweets',fix:'jaw',end:[[FANG,'No sweets for a month.'],['khtea','Mm. ...Is cake a sweet?']]},
 {id:'chess',who:'chess',v:'khchess',nm:'A chess player',g:'him',say:"My legs are asleep. I'm not.",q:[
   {cue:'Ask him how long he sat there.',ask:'How_long did you sit there?',b:'sit',v:'sat',also:['how long did you sit'],ans:'Nine hours. It was a good game.',pic:'clock 78 22 1.2; stool 38 54 1.3; old2 38 50 40 sit'},
   {cue:'Ask him who won the game.',ask:'Who won the_game?',also:['who won'],sub:1,b:'win',v:'won',no:['Who did won the game?','Who winned the game?'],ans:'Nobody. The other man went home at six.',pic:'stool 26 46 1.3; stool 74 46 1.3; what 74 18 1.6'},
   {cue:'Ask him if he walked here.',ask:'Did you walk here?',b:'walk',v:'walked',no:['Did you walked here?','Do you walked here?'],ans:'No. Four men carried me. And the chair.',pic:'old 15 66 36; noodle 33 66 36; rice 67 66 36; barber 85 66 36; old2 50 36 32 sit'}],
  tell:'He [sat] in_a_chair for_nine_hours.',bad:['He sat in a chair for nine minutes.','','khchess',"Nine minutes? That's one move!"],odd:'for nine minutes',fix:'knee',end:[[FANG,'Good. Now stand up.'],['khchess',"Wait. It's my turn."]]},
 {id:'buff',who:'kid3',v:'khkid3',nm:'The buffalo girl',g:'her',say:"It wasn't me. It was the buffalo.",q:[
   {cue:'Ask her where she sat.',ask:'Where did you sit?',b:'sit',v:'sat',ans:'On my buffalo. We go to school together.',pic:'buff 46 48 1.5; kid3 42 32 28 sit'},
   {cue:'Ask her what the buffalo saw.',ask:'What did the_buffalo see?',b:'see',v:'saw',ans:'A big puddle. She loves puddles.',pic:'buff 26 34 1.1; puddle 68 54 1.2; heart 72 18 1.1'},
   {cue:'Ask her what the buffalo did.',ask:'What did the_buffalo do?',b:'do',v:'did',no:['What did the buffalo did?','What does the buffalo do?'],ans:"She sat down. I didn't.",pic:'puddle 40 58 1.6; buff 36 46 1.3; kid3 80 40 26 up sad'}],
  tell:'The_buffalo [sat] in_a_puddle, and_she fell.',bad:['The teacher sat in a puddle, and she fell.','','khkid3','No! That was on Friday!'],odd:'the teacher',fix:'arm',end:[[FANG,'And where is the buffalo now?'],['khkid3','Behind you.']]},
 {id:'voice',who:'chen',v:'khchen',nm:'Teacher Chen',g:'her',say:'...',q:[
   {cue:'Ask her what she sang.',ask:'What did you sing?',b:'sing',v:'sang',ans:'One song. We sang it ninety times.',pic:'chen 34 66 52 sing; note 68 24 1.4; note 86 40 1.1'},
   {cue:'Ask her who was there.',ask:'Who was there?',be:1,b:'is',v:'was',no:['Who were there?','Who did there?'],ans:'Forty children. Nobody knew the words.',pic:'kid1 16 62 36 sing; kid2 38 64 36 sing; kid3 62 64 36 sing; kid1 84 62 36 sing'},
   {cue:'Ask her what she said to them.',ask:'What did you say to_them?',b:'say',v:'said',also:['what did you say'],ans:'I said, "Quiet, please." I said it all day.',pic:'chen 28 66 46 wave; say 66 24 1.6; dots 66 21 1.4'}],
  tell:'She [sang] one_song ninety_times.',bad:['She sang ninety songs once.','','khchen','Ninety songs? I know three!'],odd:'ninety songs',fix:'neck',end:[[FANG,"Don't speak for two days."],['khchen',"The children heard. They're dancing."]]},
 {id:'back',day:4,who:'him',v:'bf',nm:'Daniel',g:'him',say:"I'm fine! ...Ow.",q:[
   {cue:'Ask him what he carried.',ask:'What did you carry?',b:'carry',v:'carried',ans:'Two boxes at a time. My boss does it, too.',pic:'him 36 66 50 hold; box 66 44 1; box 66 26 1'},
   {cue:'Ask him what he did then.',ask:'What did you do then?',b:'do',v:'did',no:['What did you did then?','What do you do then?'],also:['what did you do'],ans:'I dropped them. He just moved his feet.',pic:'boxo 28 48 1.2; boxo 72 50 1.2; bang 50 18 1.6; orange 50 58 .8'},
   {cue:'Ask him if he told his boss.',ask:'Did you tell your_boss?',b:'tell',v:'told',no:['Did you told your boss?','Do you told your boss?'],ans:'No. I smiled. It hurt.',pic:'him 34 68 54; dad 74 68 54; bang 14 36 1.1'}],
  tell:'He [carried] two_boxes at_a_time.',bad:['He carried two oranges at a time.','','bf','BOXES! They were... ow. Boxes.'],odd:'two oranges',fix:'back',end:[[FANG,'No boxes tomorrow. Not one.'],['bf','What about a small one?']]},
 {id:'bite',day:8,who:'him',v:'bf',nm:'Daniel',g:'him',say:"It's nothing. Don't tell me about the blood.",q:[
   {cue:'Ask him what he said to the girl.',ask:'What did you say to_her?',b:'say',v:'said',also:['what did you say','what did you say to the girl','what did you say to lao yi'],ans:'I said, "Good morning." That was all.',pic:'him 30 66 50 wave; say 66 22 1.4; yi 74 66 28'},
   {cue:'Ask him where she bit him.',ask:'Where did she bite you?',b:'bite',v:'bit',also:['where did lao yi bite you'],ans:'My hand. Six small holes. I counted.',pic:'hand 48 38 1.8; bite 48 40 1.6'},
   {cue:'Ask him what she took.',ask:'What did she take?',b:'take',v:'took',ans:'My orange. She said, "Mine!"',pic:'yi 34 66 40 run; orange 64 30 1.2; wind 14 40 .6'}],
  tell:'Lao_Yi [bit] his_hand.',bad:['Lao Yi bit his nose.','nose','bf',"My HAND! ...Is there something on my nose?"],odd:'his nose',fix:'hand',end:[[FANG,'Did you cry?'],['bf','No! ...Did she hear me?']]},
 {id:'scar',day:27,who:'girl',v:'khgirl',nm:'Little Chloe',g:'her',say:'Look at my scar! A tiger did it!',q:[
   {cue:'Ask her where she ran.',ask:'Where did you run?',b:'run',v:'ran',ans:'Down the hill, with my kite. Very fast.',pic:'hill 50 40; girl 40 40 28 run; kite 74 16 .9'},
   {cue:'Ask her what she cut.',ask:'What did you cut?',b:'cut',v:'cut',ans:'My knee. The tiger was a stone.',pic:'kneeup 40 38 1.15; stone 76 58 .75'},
   {cue:'Ask her who carried her.',ask:'Who carried you?',sub:1,b:'carry',v:'carried',no:['Who did carried you?','Who carryed you?'],also:['who carried you here'],ans:'You did! Did you forget?',pic:'hill 50 44; me 48 46 40 hold; girl 58 36 24'}],
  tell:'She [fell] on_a_stone and_cut her_knee.',bad:['She fell on a tiger and cut her knee.','','khgirl','YES! Write it! Write TIGER!'],odd:'on a tiger',fix:'knee',end:[[FANG,"It's a small scar. Everybody needs one."],['khgirl','Do you have one, Big Sister?'],[HER,"Yes. It's very old."],['khgirl','Was it a tiger, too?']]}
];
const SO=['Well? What happened?','Tell me. What happened?','And what happened?'];
/* how the round ends: somebody from the bench has the last word, or the nurse has */
const CLOSE=[{by:'chess',l:[['khchess','Is it my turn?'],[FANG,'Yes. What happened?'],['khchess','I... forgot.']]},
 {by:'noodle',l:[['khnoodle',"I'm fine. I only came for the stories."],[FANG,'So did I.']]},
 {by:'barber',l:[['khbarber',"I heard everything. I'm very quiet."],[FANG,'Last time, you told the whole town.']]},
 {l:[[FANG,"You're fast. Do you want a job?"],[HER,'I have one. I sell eggs.']]},
 {l:[[FANG,'They told you more than they told me.'],[HER,'I only asked.']]}];
const TEA="My tea is ready. I'll ask.";

/* ---------------- questions: what is right, and what the slip was ---------------- */
const toks=s=>s.toLowerCase().replace(/[^a-z' ]/g,' ').split(/ +/).filter(Boolean),low=s=>toks(un(s)).join(' ');
/* the slips to pick from: "Where did you fell?", "Where you fell?", "Where do you fall?" */
const slips=q=>{if(q.no)return q.no;const a=un(q.ask),bad={cut:'cutted',hurt:'hurted'}[q.v]||q.v,o=[a.replace(new RegExp('\\b'+q.b+'\\b'),bad)],m=/^(.*?)\bdid (you|she|it|the \w+)\b(.*)$/.exec(a);
 if(m){o.push((m[1]+m[2]+m[3].replace(new RegExp('\\b'+q.b+'\\b'),q.v)));o.push(a.replace(/\bdid\b/,/^(you)$/.test(m[2])?'do':'does'));}return o;};
const tilesOf=q=>un2(q.ask),un2=s=>s.replace(/[?.,!]/g,'').split(' ').map(un);
const pairOf=q=>q.be?{a:'is',b:'was'}:q.sub?{a:q.b,b:q.v}:{a:q.v,b:'did ... '+q.b};
/* her own words -> {ok} or {why: 'verb' | 'order' | 'more' (w)} */
function judge(s,q){const t=toks(s),want=toks(un(q.ask)),j=t.join(' ');if(j===want.join(' ')||(q.also||[]).indexOf(j)>=0)return {ok:1};
 const slip=slips(q).map(low);if(slip.indexOf(j)>=0)return {why:'verb'};const has=w=>t.indexOf(w)>=0,wh=want[0],form=K.form(q.v);
 if(q.be){if(has('is')||has('are')||has('were')||has('did'))return {why:'verb'};if(!has('was'))return {why:'more',w:'was'};return t[0]===wh&&t.length>2?{ok:1}:{why:'order'};}
 if(q.sub){if(has('did')||form.near.some(n=>toks(n).length===1&&has(n)&&n!==q.v))return {why:'verb'};if(!has(q.v))return {why:has(q.b)?'verb':'more',w:has(q.b)?null:form.base};return t[0]===wh&&t[1]===q.v&&t.length>2?{ok:1}:{why:t.length<3?'more':'order',w:want[want.length-1]};}
 if(!has('did')){if(has(q.v)||has('do')||has('does')||has('was')||has('were'))return {why:'verb'};return {why:'more',w:'did'};}
 const i=t.indexOf('did'),who=/^(you|he|she|it|they|the)$/;if(form.near.concat(q.v===q.b?[]:[q.v]).some(n=>n!==q.b&&toks(n).length===1&&has(n))&&q.b!=='do')return {why:'verb'};if(q.b==='do'&&t.lastIndexOf('did')!==i)return {why:'verb'};
 if(!has(q.b))return {why:'more',w:q.b};if(wh!=='did'&&!has(wh))return {why:'more',w:wh};if(t[0]!==wh)return {why:'order'};if(!who.test(t[i+1]||''))return {why:t.some(w=>who.test(w))?'order':'more',w:'you'};if(t.indexOf(q.b)<i)return {why:'order'};
 return {ok:1};}

/* somebody, then what they did: "stone on she fell" is not a sentence yet */
const inOrder=s=>{const t=toks(s),j=t.join(' ');return /^(he|she|it|they|the|a|an|his|her|one|two|then|yesterday|today|at|on|in|when|lao|daniel|chloe|this|there|forty|twenty|nine|eleven)$/.test(t[0])&&!/\b(on|in|at|of|with|a|an|the|his|her) (he|she|they)\b/.test(j)&&!/\b(he|she|they)$/.test(j);};
/* she wrote a wrong fact: a word of the nurse's favourite mistake, and nothing of the true one */
const falseFact=(s,cs,full)=>{const t=toks(s),a=toks(full),b=toks(cs.bad[0]),odd=b.filter(w=>a.indexOf(w)<0&&w.length>2),real=a.filter(w=>b.indexOf(w)<0&&w.length>2&&!/^(the|and|with)$/.test(w));return odd.some(w=>t.indexOf(w)>=0)&&!real.some(w=>t.indexOf(w)>=0);};

/* ---------------- who comes in tonight: a story case on its day, then the ones she has not met ---------------- */
let nth=-1,today=31;
const saved=()=>{try{const s=ET.S(),g=s.games=s.games||{};return g.whathappened=g.whathappened||{};}catch(e){return {};}};
function bench(ctx,o){const by=id=>CASES.find(c=>c.id===id);
 today=31;if(o&&o.cases)return [].concat(o.cases).map(by).filter(Boolean);
 if(window.PRACTICE){if(nth<0)nth=(saved().n|0)*2%CASES.length;const a=[CASES[nth],CASES[(nth+1)%CASES.length]];nth=(nth+2)%CASES.length;return a;}
 let day=ctx&&+ctx.day||0,mon=9;try{const s=ET.S();if(!day&&s)day=s.day|0;if(window.Levels&&Levels.live)mon=Levels.live()|0;}catch(e){}if(mon!==9)day=31;today=day||31;
 const done=saved().p||[],/* Daniel's back and his bite are news for a few days only */can=CASES.filter(c=>c.day&&mon===9?today>=c.day&&today<=c.day+3:(c.day||c.from||0)<=today),fresh=can.filter(c=>done.indexOf(c.id)<0),story=fresh.filter(c=>c.day).sort((a,b)=>b.day-a.day)[0],rest=shuffle(fresh.filter(c=>c!==story&&!c.day)).concat(shuffle(can.filter(c=>done.indexOf(c.id)>=0)));
 const a=story?[rest[0],story]:[rest[0],rest[1]];return a.filter(Boolean);}

/* ---------------- the game ---------------- */
const NX=172,PX=238,HX=302;/* where Nurse Fang, the patient and Chloe stand */
const CX=334,CW=298,TAB={nar:'#8a5a86',khfang:'#2f7f8f'},CREAM='#fdf4dc';
/* where a bandage goes on somebody twice the size of the sheet: x, y over the feet (a child is shorter), w, h */
const PROP={buff:W+'kh-prop-buffalo.png',cat:W+'sw-life-cat.png',duck:W+'sw-map-prop-ducks.png',orange:W+'prop-kh-orange.png'};
const PART={head:[0,-103,44,11],nose:[1,-82,16,9],eyes:[0,-90,38,11],ear:[17,-88,10,16],jaw:[0,-80,38,10],neck:[0,-70,26,10],arm:[-19,-52,13,16],hand:[-21,-40,14,13],back:[0,-50,36,13],tum:[0,-46,34,13],knee:[-8,-20,14,12],foot:[-9,-6,18,10]};
const KID={girl:1,kid1:1,kid2:1,kid3:1};
MG.titles.whathappened='What Happened?';
MG.register('whathappened',function(){
 const g={rulebook:true,controls:'tap',outro:true,view:{minH:288},voice:FANG,capX:372,clock:[0,22,36,60],cfg:{warm:1,rush:6},minWords:1,maxWords:20,title:'WHAT HAPPENED?',
  card:{who:'kh-fang',face:'assets/characters/face-kh-fang.png',host:'Nurse Fang',goal:'They tell you only half. Ask what happened, then tell the nurse.'},cases:CASES};
 g.makeWords=function(list,ctx,opts){this.level=clamp((opts&&opts.level)|0||1,1,3);this.two=bench(ctx,opts);this.fresh=true;const ids=[];for(const c of this.two)c.q.map(q=>q.v).concat(K.read(c.tell).v).forEach(v=>{const id=K.form(v).id;if(ids.indexOf(id)<0)ids.push(id);});return ids.map(K.entry);};
 g.init=function(rt){
  this.rt=rt;this.fin=new S.Finger({rt,onDown:(x,y)=>{const q=this.targets().find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);if(q)this.pick(q.id);return !!q;}});
  if(!this.fresh&&window.PRACTICE)this.two=bench(null,null);else if(!this.fresh)this.two=bench(null,this.keep);this.fresh=false;
  const list=[];this.two.forEach((cs,k)=>{cs.q.forEach((q,i)=>list.push({kind:'ask',cs,q,i,v:q.v,phase:list.length?'rush':'warm'}));const q=K.read(cs.tell);list.push({kind:'tell',cs,q,i:3,v:q.v,phase:k===this.two.length-1?'finale':'rush'});});
  if(rt.watch&&rt.round===1){list[0].demo=true;list[0].phase='show';list[1].phase='warm';}
  rt.dir.q=list.map(t=>Object.assign(t,{word:K.entry(K.form(t.v).id)}));rt.dir.finale=true;
  const names=CASES.filter(c=>this.two.indexOf(c)<0&&(c.from||0)<=today&&c.v!=='bf'&&c.id!=='scar');this.end=pick(CLOSE.filter(e=>!e.by||names.some(c=>c.who===e.by)));const last=names.filter(c=>c.who===this.end.by);this.sit=this.two.slice(1).concat(last,shuffle(names.filter(c=>c!==last[0]))).slice(0,2).map((c,i)=>({c,x:[80,128][i]}));
  this.ph='in';this.cs=null;this.it=null;this.pat=null;this.script=null;this.talk=null;this.tiles=[];this.kb=null;this.notes=[];this.pair=null;this.w=0;this.act=0;this.glow=0;this.left=1;this.cam=0;this.steam=0;this.bands=[];this.pans=[];this.stamp=0;this.line=null;this.nx=NX;this.nto=NX;this.nurse=null;this.closing=0;this.quake=0;this.ach=3;this.beast=null;this.bits=[];this.toastT=0;this.boil=0;this.drop=0;
  S.preload([W+'bg-kh-clinic.png'].concat(Object.keys(PROP).map(k=>PROP[k]),...['fang','her'].concat(this.two.map(c=>c.who),this.sit.map(s=>s.c.who)).map(w=>S.hostPics('kh-'+w))));try{document.fonts.load('italic 400 15px Andika');document.fonts.load('400 15px Andika');}catch(e){}
  this.onView(rt.vw);if(rt.state==='play')this.start();};
 g.begin=function(){if(!this.cs&&this.ph==='in')this.start();};
 g.start=function(){if(this.cs)return;this.next();};
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot);this.dy=S.shift(this.rt,65);this.foot=Math.min(fl-14,350-this.dy);this.cy=Math.round(Math.max(v.top+43,Math.min(56,v.H*0.15)));this.ch=132;this.tools();};

 /* ---------- what is said; a tap goes on ---------- */
 g.lines=function(list,done){this.script={list:list.filter(l=>l[1]),done};this.say();};
 g.say=function(){const q=this.script;if(!q)return;const l=q.list.shift();if(!l){this.script=null;this.talk=null;q.done();return;}this.talk={who:l[0],s:l[1],t:0,len:0.9+l[1].length*0.05};if(/[a-z]/i.test(l[1]))S.speak(this.rt,[[l[0],l[1]]]);if(l[2])l[2]();};
 g.nm=function(v){return v===FANG?'Nurse Fang':v===HER?'Chloe':this.cs?this.cs.nm:'';};

 /* ---------- one after the other ---------- */
 /* a missed question is asked till it is right, there and then: it does not come a second time */
 g.tidy=function(){const d=this.rt.dir;d.q=d.q.filter(t=>t.kind);};
 g.next=function(){
  const rt=this.rt,d=rt.dir;if(rt.ending)return;while(d.q[0]&&d.q[0].phase==='again'&&!d.q[0].kind)d.q.shift();const t=d.q[0];
  if(!t){const e=this.end,at=this.sit.findIndex(q=>q.c.who===e.by),bye=()=>this.lines(e.l,()=>{this.ph='end';rt.endRound();});this.ph='close';this.closing=1;if(at<0){bye();return;}const q=this.sit.splice(at,1)[0];this.cs=q.c;this.bands=[];this.pat={x:q.x,to:PX,k:0,shake:0};this.arrive=bye;return;}
  if(t.cs!==this.cs){this.come(t.cs);return;}
  this.it={kind:t.kind,q:t.q,i:t.i,got:'',put:[],n:0};this.ask();};
 g.come=function(cs){/* the next one gets up from the bench */
  this.cs=cs;this.ph='in';this.bands=[];this.pans=cs.q.map(q=>({src:q.pic,k:0,on:0}));this.stamp=0;this.line=null;this.it=null;this.drop=0.01;const i=this.sit.findIndex(s=>s.c===cs),from=i>=0?this.sit[i].x:-50;if(i>=0)this.sit.splice(i,1);
  this.pat={x:from,to:PX,k:0,shake:0};this.beast=null;this.wet=0;this.arrive=()=>this.lines([[cs.v,cs.say]].concat(cs.id==='voice'?[[FANG,'Nothing? Then give us small answers.']]:[]),()=>this.next());};
 g.ask=function(){
  const rt=this.rt,t=rt.nextTurn();if(!t)return;const it=this.it;this.act=0;this.ph='ask';it.word=t.word;
  const s=it.kind==='ask'?it.q.cue:pick(SO);it.cue=s;S.speak(rt,[[FANG,s]]);if(it.kind==='tell')S.moreTime(t,1.3);it.old=this.line;this.line=null;this.tools();this.tiles.forEach((p,i)=>{p.a=-0.18*i;});};
 /* the questions, the tiles or the letter keys */
 g.tools=function(){
  const it=this.it,rt=this.rt,fl=this.fl;if(!it||!rt||this.ph!=='ask')return;const c=rt.c,lv=this.level,tell=it.kind==='tell',y0=this.cy+this.ch;c.save();
  if(!it.ready){it.ready=1;this.tiles=[];this.kb=null;this.notes=[];const cs=this.cs;
   if(lv===1){const f=tell?K.form(it.q.v):null,o=tell?[{s:it.q.full,ok:1},{s:cs.bad[0],fact:1},{s:(it.q.pre+un(it.q.a)+(({cut:'cutted'})[it.q.v]||f.near[0])+un(it.q.b)+it.q.post)}]:[{s:un(it.q.ask),ok:1}].concat(shuffle(slips(it.q)).slice(0,2).map(s=>({s})));this.tiles=shuffle(o).map((p,i)=>Object.assign(p,{id:'o'+i}));}
   else if(lv===2){let all,odd;if(tell){all=K.chunks(it.q).all;odd=[{s:K.form(it.q.v).near[0]==='was cut'?'cutted':K.form(it.q.v).near[0],odd:1},{s:cs.odd,odd:1,fact:1}];}else{all=tilesOf(it.q);const v=it.q.v,b=it.q.b;odd=it.q.be?[{s:'were',odd:1},{s:'did',odd:1}]:it.q.sub?[{s:'did',odd:1}]:v!==b&&b!=='do'?[{s:v,odd:1}]:[{s:b==='do'?'does':'do',odd:1}];}
    it.need=all;this.tiles=shuffle(all.map(s=>({s})).concat(odd)).map((p,i)=>Object.assign(p,{id:'c'+i}));}
   else{const ns=tell?K.chunks(it.q):null,v=tell?{s:K.form(it.q.v).base,verb:1}:{s:it.q.b,verb:1},o=tell?ns.a.concat(ns.b).map(s=>({s})):tilesOf(it.q).filter(s=>s!==it.q.b&&s!==it.q.v&&s!=='did'&&s!=='was').map(s=>({s}));this.notes=shuffle(o.concat(it.q.be?[]:[v])).map((n,i)=>Object.assign(n,{id:'n'+i,a:0}));}
   this.tiles.forEach(p=>{p.a=0;});}
  if(lv===1){const h=33,w=CW,n=this.tiles.length,y=Math.min(fl-6-n*(h+4),y0+12);this.tiles.forEach((p,i)=>{p.x=CX;p.y=y+i*(h+4);p.w=w;p.h=h;});const z=[17,15.5,14.5,14].find(z=>this.tiles.every(p=>textW(c,p.s,z)<w-20))||13.5;this.tiles.forEach(p=>{p.z=z;});}
  else if(lv===2)K.place(c,this.tiles,CX-4,CX+CW+4,Math.min(fl-7,y0+14+3*36),16,32);
  else{this.kb=K.keys(26,fl-2,588).map((k,i)=>Object.assign(this.kb&&this.kb[i]||{},k));let x=62;const y=this.kb[0].y-28;for(const n of this.notes){n.w=Math.max(30,textW(c,n.s,14)+16);n.h=25;n.x=x;n.y=y;x+=n.w+6;}}
  c.restore();};
 const KY=122;/* how high the keys and the notes stand */

 /* ---------- what she does ---------- */
 g.live=function(){const t=this.rt.turn;return this.ph==='ask'&&!!t&&!t.done&&!this.rt.ending;};
 g.targets=function(){if(!this.live())return [];const box=t=>({id:t.id,x:t.x,y:t.y,w:t.w,h:t.h});if(this.kb)return this.kb.map(box).concat(this.notes.filter(n=>n.on).map(box));
  const o=this.tiles.filter(t=>!t.used&&t.gone==null).map(box);(this.words||[]).forEach(w=>{if(w.ref&&w.i===0)o.push({id:w.ref.id,x:w.x-3,y:w.y-13,w:Math.max(26,w.w+6),h:26});});return o;};
 g.pick=function(id){
  if(!this.live())return;const it=this.it;
  if(this.kb){const n=this.notes.find(k=>k.id===id);if(n){const s=K.finish(it.got,n.s);if(s){it.got=s;Sound.pick();this.typed();}return;}const k=this.kb.find(k=>k.id===id);if(!k)return;k.down=0.14;this.key(k.id);return;}
  const p=this.tiles.find(t=>t.id===id);if(!p)return;
  if(this.level===1){if(p.ok)this.good(p.s);else if(p.fact)this.wrongFact(p);else{p.gone=0.45;this.miss(p.x+p.w-22,p.y+14);}return;}
  if(p.used){p.used=false;p.a=0.4;it.put=it.put.filter(t=>t!==p);Sound.pop();return;}
  p.used=true;it.put.push(p);Sound.pick();if(it.put.length>=it.need.length)this.check();};
 g.full=function(){const it=this.it;return it.kind==='tell'?it.q.full:un(it.q.ask);};
 g.check=function(){const it=this.it,got=it.put.map(p=>p.s),same=l=>l.join('|')===got.join('|'),alt=it.kind==='tell'?K.alts(it.q).find(same):null;
  if(same(it.need)){this.good(this.full());return;}if(alt){this.good(K.join(it.q,alt));return;}
  const fact=it.put.find(p=>p.fact),odd=it.put.find(p=>p.odd&&!p.fact),i=got.findIndex((s,k)=>s!==it.need[k]);if(fact&&!odd){this.wrongFact(fact);it.put=[];this.tiles.forEach(p=>{p.used=false;if(p!==fact)p.a=0.3;});return;}
  this.miss(CX+CW-20,this.cy+108);if(this.rt.failed)return;if(!odd)this.pair=null;else{odd.gone=0.45;this.tiles=this.tiles.filter(p=>p!==odd);}it.put.slice(i).forEach(p=>{p.used=false;p.a=0.3;});it.put=it.put.slice(0,i);};
 g.key=function(k){const it=this.it;if(k==='ok'){this.judge();return;}const s=K.type(it.got,k);if(s===it.got)return;it.got=s;Sound.tone(k==='<'?300:520+Math.random()*60,0.03,'triangle',0.05);this.typed();};
 g.onType=function(k){if(!this.live()||!this.kb)return false;const b=this.kb.find(q=>q.id===(k==='Enter'?'ok':k==='Backspace'?'<':k.toLowerCase()));if(!b)return false;b.down=0.14;this.key(b.id);return true;};
 g.typed=function(){for(const n of this.notes)n.on=!n.verb&&!!K.finish(this.it.got,n.s);};
 g.judge=function(){
  const it=this.it,rt=this.rt,s=it.got.trim(),X=CX+CW-20,Y=this.cy+108;if(!s)return;const tell=it.kind==='tell',r=tell?K.judge(s,{mine:it.q.mine,v:it.q.v,q:it.q}):judge(s,it.q);
  /* typed by hand: a good past sentence that isn't true gets the wrong bandage, and costs nothing; any true one will do */
  if(tell&&(r.free||r.why==='more')&&toks(s).length>2&&!inOrder(s)){this.miss(X,Y);this.pair=null;S.toast(this,'Who first, then what happened.',2.4);return;}
  if(tell&&(r.ok||r.why==='more')){const f=falseFact(s,this.cs,it.q.full);if(f){it.got='';rt.slip(rt.turn);this.oopsNow(1);return;}
   if(!r.ok&&toks(s).length>3){const know=toks(this.cs.q.map(q=>un(q.ask)+' '+q.ans).join(' ')+' '+it.q.full);if(toks(s).some(w=>w.length>3&&!/^(what|when|where|with|that|this|there|then|did|didn't)$/.test(w)&&know.indexOf(w)>=0))r.ok=1;}}
  if(r.ok){this.good(s[0].toUpperCase()+s.slice(1)+(tell?'.':'?'));return;}
  if(r.why==='verb'){this.miss(X,Y,tell?r.v:null);return;}
  if(r.why==='order'){this.miss(X,Y);this.pair=null;S.toast(this,'All the words are there. Not in this order.',2.4);return;}
  rt.slip(rt.turn);Sound.pop();S.toast(this,r.w?'Write a little more: '+r.w:'Write a little more.',2.4);};
 g.miss=function(x,y,v){const rt=this.rt,it=this.it;rt.fxWrong(x,y);rt.markMiss(rt.turn);if(this.pat)this.pat.shake=0.5;const f=K.form(v||it.q.v);this.pair=Object.assign(it.kind==='ask'?pairOf(it.q):{a:f.pair[0],b:f.pair[1]},{t:3});};
 /* the nurse does exactly what she is told */
 g.wrongFact=function(p){const rt=this.rt;rt.fxWrong(p?p.x+p.w-22:CX+CW-20,p&&!p.used?p.y+14:this.cy+108);if(p)p.gone=0.45;rt.markMiss(rt.turn);if(rt.failed)return;this.oopsNow(0);};
 g.oopsNow=function(quiet){const rt=this.rt,b=this.cs.bad;if(quiet)Sound.pop();this.pair=null;this.nto=PX-38;this.oops={t:0,part:b[1],who:b[2],s:b[3]};this.ph='oops';if(rt.turn&&rt.turn.clock)rt.turn.clock.t=Math.min(rt.turn.clock.max,rt.turn.clock.t+4);};
 g.good=function(s){
  const rt=this.rt,it=this.it,t=rt.turn,cs=this.cs;if(it.kind==='tell')rt.fxRight(CX+CW-18,this.cy+108);else rt.fxRight(CX+51+it.i*98.5,this.cy+56);if(t.demo)rt.combo=0;rt.endTurn(t);this.tidy();this.after(s,false);};
 g.after=function(s,late){
  const it=this.it,cs=this.cs;this.pair=null;this.glow=0;this.tiles=[];this.kb=null;this.notes=[];
  if(it.kind==='ask'){const p=this.pans[it.i];this.ph='tellme';this.lines([[late?FANG:HER,s],[cs.v,it.q.ans,()=>{p.on=1;}]],()=>this.next());return;}
  this.line={s,n:0};this.ph='fix';this.lines([[late?FANG:HER,s]],()=>{this.nto=PX-38;this.ph='treat';this.w=0;});};
 g.leave=function(){const cs=this.cs;this.ph='bye';this.stamp=0.01;Sound.tone(523,0.18,'triangle',0.05);Sound.tone(784,0.26,'triangle',0.05,null,0.1);
  try{const q=saved();q.p=q.p||[];if(q.p.indexOf(cs.id)<0)q.p.push(cs.id);}catch(e){}
  this.lines(cs.end.map(l=>l[1]==='Behind you.'?[l[0],l[1],()=>{this.beast={x:-200,to:-58,go:true};Sound.tone(98,0.5,'sawtooth',0.05,82);}]:l[1]==='Ah... AH... CHOO!'?[l[0],l[1],()=>{this.sneeze(true);}]:l.slice()),()=>{this.ph='out';this.pat.to=-70;if(this.beast)this.beast.back=true;});};
 g.onHint=function(){const rt=this.rt,t=rt.turn;if(!this.live()||t.done)return;rt.hint();this.glow=4;const it=this.it,f=K.form(it.q.v);this.pair=Object.assign(it.kind==='ask'?pairOf(it.q):{a:f.pair[0],b:f.pair[1]},{t:3.6});};
 g.onHear=function(){const rt=this.rt;if(this.talk)S.speak(rt,[[this.talk.who,this.talk.s]],true);else if(this.it&&this.it.cue)S.speak(rt,[[FANG,this.it.cue]],true);};
 g.onTimeUp=function(t){/* the kettle sings: Nurse Fang asks it herself */const rt=this.rt;rt.endTurn(t);this.tidy();if(rt.failed)return;if(this.fin.busy())this.fin.stop();this.boil=1.6;[0,0.12,0.24].forEach(d=>Sound.tone(1480,0.4,'sine',0.05,1720,d));const s=this.full();this.ph='tea';this.pair=null;this.tiles=[];this.kb=null;this.lines([[FANG,TEA]],()=>this.after(s,true));};
 g.onDown=function(){if(this.live())return false;if(this.script&&this.talk&&this.talk.t>0.35){this.talk.t=99;this.rt.talkT=0;return true;}return false;};
 g.onUp=function(){};g.onAct=function(){this.onDown();};

 /* ================= time ================= */
 g.update=function(dt){
  const rt=this.rt,it=this.it,sp=Math.max(0.8,rt.speed());this.w+=dt;S.toastStep(this,dt);if(this.pair&&(this.pair.t-=dt)<=0)this.pair=null;if(this.glow>0)this.glow-=dt;if(this.boil>0)this.boil-=dt;if(this.drop>0)this.drop=Math.min(1,this.drop+dt*3);
  const lf=this.live()?S.left(rt):null;this.left+=((lf==null?1:lf)-this.left)*Math.min(1,dt*(lf==null?1.6:8));
  for(const t of this.tiles){t.a=Math.min(1,(t.a||0)+dt*5);if(t.gone!=null)t.gone-=dt;}this.tiles=this.tiles.filter(t=>!(t.gone<=0));if(this.kb)for(const k of this.kb)if(k.down>0)k.down-=dt;for(const n of this.notes)n.a=Math.min(1,n.a+dt*5);
  for(const p of this.pans)if(p.on)p.k=Math.min(1,p.k+dt*0.8);for(const b of this.bands)b.k=Math.min(1,b.k+dt*4);if(this.stamp)this.stamp=Math.min(1,this.stamp+dt*5);if(this.quake>0)this.quake-=dt*1.4;for(const b of this.bits){b.t-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=150*dt;}this.bits=this.bits.filter(b=>b.t>0);
  if(this.cs&&this.pat&&!this.pat.go&&!this.closing){this.wet=(this.wet||0)+dt;if(this.cs.id==='pepper'&&!this.bands.some(b=>!b.bad)&&(this.ach-=dt)<=0){this.ach=4.5+Math.random()*2;this.sneeze(false);}}
  const B=this.beast;if(B){if(B.back)B.x-=dt*150;else if(B.x<B.to){B.x=Math.min(B.to,B.x+dt*170);B.go=B.x<B.to;}if(B.x<-240)this.beast=null;}if(this.line)this.line.n+=dt*34*sp;
  this.cam+=((this.kb&&this.ph==='ask'?1:0)-this.cam)*Math.min(1,dt*8);
  const walk=(o,to,v)=>{const d=to-o.x;if(Math.abs(d)<1){o.x=to;o.go=0;return true;}o.go=d>0?2:1;o.x+=Math.sign(d)*Math.min(Math.abs(d),v*dt*sp);o.step=(o.step||0)+dt*8;return false;};
  if(this.pat){if(this.pat.shake>0)this.pat.shake-=dt;const at=walk(this.pat,this.pat.to,this.ph==='out'?210:150);if(at&&(this.ph==='in'||this.ph==='close')&&this.arrive){const f=this.arrive;this.arrive=null;f();}if(at&&this.ph==='out'){this.pat=null;this.cs=null;this.drop=0;this.next();}}
  const N=this.nurse=this.nurse||{x:this.nx};const there=walk(N,this.nto,170);
  if(this.ph==='oops'){const o=this.oops;if(there){if(!o.on){o.on=1;if(o.part)this.bands.push({p:o.part,k:0,bad:1});Sound.pop();this.lines([[o.who,o.s]],()=>{this.bands=this.bands.filter(b=>!b.bad);this.nto=NX;this.ph='ask';});}}}
  if(this.ph==='treat'&&there&&!this.done){this.done=1;this.bands.push({p:this.cs.fix,k:0});Sound.pop();this.w=0;}if(this.ph==='treat'&&this.done&&this.w>0.7){this.done=0;this.nto=NX;this.leave();}
  if(this.talk){this.talk.t+=dt;if(this.script&&this.talk.t>=this.talk.len&&!(rt.talkT>0)&&!rt.ending)this.say();}
  this.auto(dt);this.fin.step(dt);};
 /* the example and the checks: a finger that does what she would do */
 g.auto=function(dt){
  const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.lockT>0||rt.talkT>0)return;this.act+=dt;const demo=rt.turn.demo,it=this.it;if(this.act<(this.kb&&it.got?0.02:demo?1:0.35))return;this.act=0;let t=null;const slip=rt.auto&&rt.err&&!demo&&Math.random()<rt.err;
  if(this.kb){const want=(it.kind==='tell'?it.q.mine:un(it.q.ask)).replace(/[.,!?"]+/g,'');if(it.auto==null)it.auto=slip?(it.kind==='tell'?want.replace(it.q.v,K.form(it.q.v).near[0]):slips(it.q)[0].replace(/[.,!?"]+/g,'')):'';const w=it.auto||want,g0=it.got;let id;
   if(w.toLowerCase().indexOf(g0.toLowerCase())===0){id=g0.length>=w.length?'ok':w[g0.length].toLowerCase();if(id==='ok'&&it.auto)it.auto='';}else id='<';t=this.kb.find(k=>k.id===id);}
  else if(this.level===1){const free=this.tiles.filter(p=>p.gone==null);t=slip?pick(free):free.find(p=>p.ok);}
  else{const free=this.tiles.filter(p=>!p.used&&p.gone==null);t=slip?pick(free):free.find(p=>!p.odd&&p.s===it.need[it.put.length])||(it.put.length?this.targets().find(b=>b.id===it.put[it.put.length-1].id):null);}
  if(t)f.go([[t.x+t.w/2,t.y+t.h/2+2,this.kb?0.02:0.1]],null,demo?300:this.kb?2200:700);};

 /* ================= the picture ================= */
 g.countPic=(c,x,y)=>{R(c,x+2,y+1,15,19,INK);R(c,x+3,y+2,13,17,'#c98a4a');R(c,x+5,y+5,9,12,'#fdf4dc');R(c,x+6,y,7,4,INK);R(c,x+7,y+1,5,2,'#cfd6dc');R(c,x+8.5,y+7,2.4,8,'#d8382f');R(c,x+5.7,y+9.8,8,2.4,'#d8382f');};
 g.who=function(c,id,x,y,o){o=o||{};S.blob(c,x,y+1,26,0.26);S.host(c,'kh-'+id,Math.round(x),Math.round(y),2,o);};
 /* somebody on the bench: down to the knees, and two feet that don't reach the floor */
 g.sits=function(c,id,x,seat,t,i){const im=pic('assets/characters/char-kh-'+id+'-walk.png');if(!im)return;const kid=KID[id],hip=kid?53:48,sw=kid?Math.round(Math.sin(t*2.6+i*1.7)*1.4):0,y=Math.round(seat+4);c.imageSmoothingEnabled=false;S.blob(c,x,y+18,22,0.22);c.drawImage(im,0,55,48,9,Math.round(x-48+sw),y,96,18);c.drawImage(im,0,0,48,hip,Math.round(x-48),y-hip*2+4,96,hip*2);R(c,x-14,y+3,28,1.6,'rgba(30,14,6,.45)');};
 g.kettle=function(c,x,y,t){/* a small coal stove, and the kettle that tells the time */
  const l=this.boil>0?0:this.left,hot=1-l,rat=l<0.3||this.boil>0?Math.sin(t*46)*1.2:0;S.blob(c,x,y,25,0.3);step(c,x-21,y-34,42,34,INK);R(c,x-19.5,y-32,39,30,'#a5543a');R(c,x-19.5,y-32,39,4,'#c9734f');R(c,x-19.5,y-7,39,5,'#7d3a28');R(c,x-9,y-20,18,11,INK);R(c,x-7.5,y-18.5,15,8,'#ff9a2e');const fl=Math.sin(t*11)*1.4;R(c,x-5,y-16+fl*0.4,4,5.5,'#ffd76a');R(c,x+1,y-15-fl*0.4,4,4.5,'#ffd76a');
  c.save();c.translate(x+rat*0.4,y-35);const S1='#8f9aa6',S2='#c3ccd4',S3='#6b7682';R(c,-17,-20,34,20,INK);R(c,-19,-16,38,13,INK);R(c,-15.5,-18.5,31,17,S1);R(c,-17.5,-14.5,35,10,S1);R(c,-13,-17,7,13,S2);R(c,10,-15,5.5,11,S3);
  R(c,17,-15,8,5,INK);R(c,23,-22,5,10,INK);R(c,17,-13.6,7,2.6,S1);R(c,24.3,-20.6,2.4,8.5,S1);R(c,-14,-37,28,3,INK);R(c,-14,-36,3,17,INK);R(c,11,-36,3,17,INK);R(c,-8,-39,16,5,INK);R(c,-6.8,-38,13.6,2.6,'#a5703c');
  c.translate(0,rat);R(c,-10,-24,20,5,INK);R(c,-8.6,-22.8,17.2,3,S2);R(c,-2.5,-27,5,4,INK);c.restore();
  const n=this.boil>0?9:Math.round(1+hot*7);for(let i=0;i<n;i++){const a=(t*(0.5+hot*0.8)+i/n)%1,X=x+27+Math.sin(a*7+i)*4+a*10,Y=y-58-a*(14+hot*34);c.globalAlpha=(1-a)*(0.35+hot*0.45);c.fillStyle='#ffffff';c.beginPath();c.arc(X,Y,2.4+a*(4+hot*5),0,7);c.fill();}c.globalAlpha=1;};
/* what a patient brings along: water, oranges, green cats that only he can see */
 g.cat=function(c,x,y,flip,k,t){const im=pic(PROP.cat);if(!im)return;const q=this._green=this._green&&this._green.im===im?this._green:(()=>{const cv=document.createElement('canvas');cv.width=44;cv.height=34;const a=cv.getContext('2d');a.drawImage(im,132,0,44,34,0,0,44,34);a.globalCompositeOperation='source-atop';a.globalAlpha=0.55;a.fillStyle='#3fae4a';a.fillRect(0,0,44,34);return {im,cv};})();
  c.save();c.globalAlpha=0.9*k;c.translate(x,y-Math.abs(Math.sin(t*3+x))*3);if(flip)c.scale(-1,1);c.drawImage(q.cv,-44,-66,88,68);c.restore();c.globalAlpha=1;};
 g.under=function(c,p,F,t){const id=this.cs.id;if(this.closing)return;
  if(id==='pond'&&this.wet>0){c.fillStyle='rgba(74,140,190,.45)';c.beginPath();c.ellipse(PX,F+1,Math.min(34,this.wet*7),Math.min(6,this.wet*1.3),0,0,7);c.fill();}
  if(id==='oranges'&&p.go===1){const im=pic(PROP.orange);if(im)for(let i=0;i<3;i++){const X=p.x+34+i*21+Math.sin(t*3+i)*2;c.drawImage(im,Math.round(X-9),Math.round(F-20-Math.abs(Math.sin(t*7+i*2))*5),18,22);}}
  if(id==='pond'&&p.go===1){const im=pic(PROP.duck);if(im){const X=p.x+54,y=F-26-Math.abs(Math.sin(t*10))*2;S.blob(c,X,F,18,0.24);c.save();c.translate(X,y);c.scale(-1,1);c.drawImage(im,0,3,22,14,-22,0,44,28);c.restore();}}};
 g.over=function(c,p,F,t){const id=this.cs.id;if(this.closing)return;
  if(id==='pond'&&!p.go)for(let i=0;i<4;i++){const a=(t*0.9+i*0.27)%1,X=p.x+[-19,17,-12,20][i];R(c,X,F-[46,50,70,66][i]+a*a*[44,48,66,62][i],2.4,4,'#7cc0ea');}
  if(id==='film'&&!p.go&&!(this.talk&&this.talk.who===this.cs.v))for(let i=0;i<2;i++){const a=(t*0.45+i*0.5)%1;c.globalAlpha=Math.sin(a*3.1416);text(c,'z',p.x+20+a*9+i*2,F-96-a*20,14+a*5,'#5a6ea8','center');c.globalAlpha=1;}
  if(id==='sun'&&this.pans[2]&&this.pans[2].on&&!this.bands.length){const k=this.pans[2].k;this.cat(c,58,F+6,false,k,t);this.cat(c,206,F+8,true,k,t+1);this.cat(c,358,F+4,true,this.ph==='ask'?0.3*k:k,t+2);}
  if(id==='voice'&&this.talk&&this.talk.who==='khchen')for(let i=0;i<2;i++){const a=(t*0.6+i*0.5)%1,X=p.x+(i?24:-26)+Math.sin(a*6)*3,Y=F-86-a*26;c.globalAlpha=Math.sin(a*3.1416);R(c,X,Y,5,4,'#8a5a86');R(c,X+4,Y-10,1.8,12,'#8a5a86');R(c,X+4,Y-10,6,2.4,'#8a5a86');c.globalAlpha=1;}
  for(const b of this.bits){c.globalAlpha=clamp(b.t*2,0,1);R(c,b.x,b.y,b.s,b.s,b.c);c.globalAlpha=1;}};
 /* a sneeze: everybody on the bench jumps, and the card swings on its hook */
 g.sneeze=function(big){this.quake=big?1:0.4;Sound.tone(big?180:260,big?0.22:0.1,'sawtooth',big?0.07:0.035,60);const n=big?26:9;for(let i=0;i<n;i++)this.bits.push({x:this.pat.x-4,y:this.foot-82,vx:(Math.random()-0.35)*190,vy:-20-Math.random()*70,t:0.5+Math.random()*0.7,s:1.6+Math.random()*1.6,c:i%4?'#4a3c36':'#ffffff'});};
 /* a bandage where it was said */
 g.band=function(c,x,y,b){const q=PART[b.p];if(!q)return;const kid=KID[this.cs.who],s=kid?0.74:1,k=ease(b.k),X=x+q[0]*(kid?0.86:1),Y=y+q[1]*s,w=q[2]*(kid?0.9:1),h=q[3]*(kid?0.9:1);c.save();c.translate(X,Y);c.scale(0.6+0.4*k,k);
  step(c,-w/2-1.5,-h/2-1.5,w+3,h+3,INK);R(c,-w/2,-h/2,w,h,'#fffdf2');for(let i=0;i<w-3;i+=7)R(c,-w/2+3+i,-h/2+1,1.4,h-2,'#d8d2c2');R(c,-2,-h/2+2,4,h-4,b.bad?'#e2483e':'#f0a09a');c.restore();if(b.k<1)for(let i=0;i<6;i++){const a=i*1.05;c.globalAlpha=1-b.k;R(c,X+Math.cos(a)*(12+b.k*20)-1.5,Y+Math.sin(a)*(10+b.k*16)-1.5,3,3,'#ffffff');c.globalAlpha=1;}};
/* the fewest lines, and those as even as they go; a full stop is a good place to break */
 const wrap=(c,s,z,w)=>{const q=s.split(' '),m=q.length,memo={},go=(i,n)=>{if(n===1){const l=q.slice(i).join(' ');return textW(c,l,z)<=w?[0,[l]]:null;}const k=i+'|'+n;if(memo[k]!==undefined)return memo[k];let b=null;for(let e=i+1;e<=m-n+1;e++){const l=q.slice(i,e).join(' '),lw=textW(c,l,z);if(lw>w)break;const r=go(e,n-1);if(!r)continue;const cost=Math.max(r[0],Math.abs(lw-textW(c,s,z)/n)-(/[.!?]$/.test(l)?60:/,$/.test(l)?14:0));if(!b||cost<b[0])b=[cost,[l].concat(r[1])];}return memo[k]=b;};for(let n=1;n<=4;n++){const r=go(0,n);if(r)return r[1];}return [s];};
 /* a speech bubble with a name on it, over whoever speaks: right of the bench, under the buttons, above everybody's head */
 g.bubble=function(c,who,s,x,head,t){const v=this.rt.vw,w16=wrap(c,s,16,160),w15=w16.length>2?wrap(c,s,15,162):w16,z=w15.length<w16.length?15:16,ls=z===15?w15:w16,nm=this.nm(who),nw=textW(c,nm,14)+16,w=Math.max(nw+34,...ls.map(l=>textW(c,l,z)+22)),h=11+ls.length*18+8,low=Math.min(head,this.heads)-9,x0=clamp(Math.round(x-w/2),146,327-w),y=Math.max(v.top+47,Math.round(low-h));
  panel(c,x0,y,w,h,'#ffffff');const tx=clamp(x,x0+16,x0+w-16),ty=y+h-2,len=Math.max(8,Math.min(60,head-4-ty)),wd=Math.min(9,5+len*0.4);c.fillStyle=INK;c.beginPath();c.moveTo(tx-wd,ty);c.lineTo(tx+wd,ty);c.lineTo(tx,ty+len);c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(tx-wd+2,ty-1.6);c.lineTo(tx+wd-2,ty-1.6);c.lineTo(tx,ty+len-4);c.fill();
  step(c,x0+8,y-11,nw,19,INK);step(c,x0+9.2,y-9.8,nw-2.4,16.6,TAB[who]||'#8a5a2b');text(c,nm,x0+8+nw/2,y-1.6,14,'#fff','center');ls.forEach((l,i)=>text(c,l,x0+11,y+17.5+i*18,z,INK));if(this.rt.speaking>0)P.speaker(c,x0+12+nw,y-9,true,t);};
 /* the nurse's card: three drawings and one sentence */
 g.sheet=function(c,t){
  const cs=this.cs,x=CX-4,w=CW+8,y=this.cy-(1-ease(this.drop))*170,it=this.it;if(!cs||this.closing)return;const film=this.line&&this.ph==='fix'?Math.min(2,Math.floor(this.line.n/this.line.s.length*3)):-1;c.save();if(this.quake>0){c.translate(x+w/2,y);c.rotate(Math.sin(this.quake*30)*0.035*this.quake);c.translate(-x-w/2,-y);}panel(c,x,y,w,this.ch,CREAM,{line:'#6b4a2c',foot:'#d9c08e'});R(c,x+w/2-17,y-5,34,10,INK);R(c,x+w/2-15.5,y-3.5,31,7,'#b8c0c8');R(c,x+w/2-15.5,y-3.5,31,2,'#e6ebef');
  text(c,cs.nm,x+10,y+13,15,'#2f7f8f');if(!this.stamp){R(c,x+w-20,y+7,4,12,'#d8382f');R(c,x+w-24,y+11,12,4,'#d8382f');}
  const pw=94,ph=66;cs.q.forEach((q,i)=>{const X=x+8+i*(pw+4.5),Y=y+23,p=this.pans[i],now=it&&it.kind==='ask'&&it.i===i&&this.ph==='ask'||film===i;step(c,X,Y,pw,ph,now?'#c9740c':'#c9b48c');step(c,X+1.4,Y+1.4,pw-2.8,ph-2.8,now?'#fffbe0':'#fffdf4');
   if(p.on){c.save();c.beginPath();c.rect(X+2,Y+2,pw-4,ph-4);c.clip();K.draw(c,p.src,X+pw/2-44,Y+ph/2-31,0.88,p.k);c.restore();}else{text(c,String(i+1),X+pw/2,Y+ph/2,22,now?'#c9740c':'#dccba6','center');}});
  /* the line under them: what she builds, and what the nurse writes down */
  const Y=y+104;R(c,x+10,Y+11,w-20,1,'#c6d5e4');this.words=[];const z=15.5,X0=x+12,mx=x+w-12;
  if(this.line){K.hand(c,this.line.s,X0,Y,Math.min(16,16*(w-24)/K.handW(c,this.line.s,16)),{n:Math.floor(this.line.n)});}
  else if(it&&this.ph==='ask'&&this.level===2){let X=X0,yy=Y-3,row=0;const zz=15,tot=it.put.reduce((a,p)=>a+K.handW(c,p.s,zz)+7,0)+Math.max(0,it.need.length-it.put.length)*26,two=tot>w-24;if(two)yy=Y-6;
   for(const p of it.put){const ww=K.handW(c,p.s,zz);if(X+ww>mx&&X>X0){X=X0;yy+=18;}const s=p===it.put[0]?p.s[0].toUpperCase()+p.s.slice(1):p.s;K.hand(c,s,X,yy,zz,{col:'#3f6fe0'});this.words.push({ref:p,i:0,x:X,y:yy,w:ww});X+=ww+7;}
   for(let i=it.put.length;i<it.need.length;i++){if(X+22>mx){X=X0;yy+=18;}R(c,X,yy+8,20,1.6,'#a08a6c');X+=26;}if(it.kind==='ask')text(c,'?',Math.min(mx-6,X+2),yy,16,'#a08a6c');}
  else if(it&&this.ph==='ask'&&this.level===3){const zz=15;let X=X0,yy=Y;const ws=it.got.split(' ');if(K.handW(c,it.got,zz)>w-30)yy=Y-6;ws.forEach((q,i)=>{const ww=K.handW(c,q+(i<ws.length-1?' ':''),zz);if(X+ww>mx&&X>X0){X=X0;yy+=17;}K.hand(c,q,X,yy,zz,{col:'#3f6fe0'});X+=ww;});if(Math.sin(t*6)>0)R(c,X+1,yy-8,2,16,'#c9740c');}
  else if(it&&this.ph==='ask'&&it.kind==='tell')text(c,'What happened?',X0,Y,15,'#b9a47c');
  if(this.stamp){const k=ease(this.stamp),q=2-k;c.save();c.translate(x+w-42,y+13);c.rotate(-0.1);c.scale(q*0.9,q*0.9);c.globalAlpha=k*0.9;step(c,-34,-12,68,24,'#2f9e68');step(c,-32,-10,64,20,CREAM);text(c,'BETTER',0,0,15,'#2f9e68','center');c.restore();c.globalAlpha=1;}c.restore();};
 g.draw=function(c,t){
  const v=this.rt.vw,rt=this.rt;S.back(this,c,W+'bg-kh-clinic.png',{y:65,low:44,fill:'#cbb89b'});const F=this.foot,up=Math.round(ease(this.cam)*Math.max(0,F-(this.fl-44-clamp((v.H-300)*0.5,0,30))));
  if(up>0){c.save();c.setTransform(1,0,0,1,0,0);const b=this._back.cv;c.drawImage(b,0,Math.round(up*v.S),b.width,b.height-Math.round(up*v.S),0,0,b.width,b.height-Math.round(up*v.S));c.restore();}
  this.heads=F-10-126-up;c.save();c.translate(this.quake>0?Math.round(Math.sin(this.quake*44)*3*this.quake):0,-up);const seat=240-this.dy,N=this.nurse||{x:NX},pt=this.pat,tk=this.talk,cs=this.cs,hop=this.quake>0?Math.abs(Math.sin(this.quake*12))*7*this.quake:0;
  this.sit.forEach((s,i)=>this.sits(c,s.c.who,s.x,seat-hop,t,i));const cam=ease(this.cam),up1=10*cam,upP=cs&&KID[cs.who]?34*cam:up1;/* at the letter keys everybody stands high enough to be seen, the kettle too */this.kettle(c,26,Math.round(mix(F-22,this.fl-133+up,cam)),t);
  const B=this.beast;if(B){const im=pic(PROP.buff);if(im){const X=Math.round(B.x),Y=F-14-124+Math.round(B.go?Math.abs(Math.sin(t*9))*-2:Math.sin(t*2));S.blob(c,X+92,F-15,70,0.3);c.save();if(B.back){c.translate(X+192,0);c.scale(-1,1);c.drawImage(im,0,Y,192,124);}else c.drawImage(im,X,Y,192,124);c.restore();}}
  const ns=!!tk&&tk.who===FANG||this.ph==='ask'&&rt.talkT>0&&!tk,hs=!!tk&&tk.who===HER;
  this.who(c,'fang',N.x,F-10-hop,N.go?{row:N.go,fr:Math.floor(N.step)%4}:{talk:ns&&rt.speaking>0,t,row:ns?0:this.ph==='treat'||this.ph==='oops'?2:B&&!B.back?1:0});
  /* Chloe with the card: she looks at whoever is talking, and she writes */
  this.who(c,'her',HX,F-2-up1,{talk:hs,t,row:hs||this.ph==='ask'?0:1});if(!hs){const wr=this.line&&this.line.n<this.line.s.length||this.pans.some(p=>p.on&&p.k<1),X=this.ph==='ask'?HX-9:HX-19,Y=F-62-up1;R(c,X,Y,18,22,INK);R(c,X+1.5,Y+1.5,15,19,CREAM);R(c,X+5,Y-2,8,4,'#8f9aa6');for(let i=0;i<3;i++)R(c,X+4,Y+6+i*4,10-i*2,1.4,'#7b93bd');if(wr)R(c,X+8+Math.sin(t*22)*4,Y+3,2.4,10,'#d8382f');}
  if(pt){const sh=pt.shake>0?Math.sin(pt.shake*50)*2.5:this.ach<0.5&&cs.id==='pepper'?Math.sin(this.ach*70)*1.5:0,ps=!!tk&&cs&&tk.who===cs.v;const PF=Math.round(F-upP);this.under(c,pt,F,t);this.who(c,cs.who,pt.x+sh,PF-hop,pt.go?{row:pt.go,fr:Math.floor(pt.step)%4}:{talk:ps,t,row:this.ph==='tellme'&&!ps&&hs?2:0});for(const b of this.bands)if(!pt.go||!b.bad)this.band(c,pt.x+sh,PF-hop,b);this.over(c,pt,PF,t);}
  c.restore();
  this.sheet(c,t);
  const kh=pt&&cs&&KID[cs.who]?90:126;
  if(tk)this.bubble(c,tk.who,tk.s,tk.who===FANG?N.x:tk.who===HER?HX:pt?pt.x:PX,(tk.who===FANG?F-136:tk.who===HER?F-128:F-kh)-up,t);
  else if(this.ph==='ask'&&this.it&&this.it.cue)this.bubble(c,FANG,this.it.cue,N.x,F-136-up,t);
  if(this.kb&&this.ph==='ask'){c.globalAlpha=0.62;R(c,-v.l-2,this.kb[0].y-31,v.W+4,this.fl+40,'#2a150c');c.globalAlpha=1;this.kb.forEach(k=>K.keyDraw(c,k,{ready:!!this.it.got.trim()}));text(c,'Notes:',14,this.kb[0].y-16,14,'#ffe2a6');
   for(const n of this.notes){c.globalAlpha=n.a;panel(c,n.x,n.y,n.w,n.h,n.on?'#fff0a0':n.verb?'#ffd9b0':'#f3e6c4',{line:n.on?'#c9740c':INK,foot:n.on?'#e5b43a':'#cdb484'});text(c,n.s,n.x+n.w/2,n.y+n.h/2-1.5,14,n.verb?'#a33a12':INK,'center');c.globalAlpha=1;}}
  else if(this.ph==='ask'){const nx=this.glow>0&&this.level===2?this.it.need[this.it.put.length]:null;for(const p of this.tiles)K.tile(c,p,{glow:nx!=null&&p.s===nx});}
  if(this.pair)K.pair(c,this.pair,CX+CW/2,this.cy-6);
  S.toastDraw(c,this,CX+CW/2,this.cy-3);this.fin.draw(c);};

 /* every line anybody can say here, with its voice */
 g.allLines=function(){const o=[],seen={},add=(v,s)=>{if(!/[a-z]/i.test(s||''))return;const k=v+'|'+s;if(!seen[k]){seen[k]=1;o.push([v,s]);}};CASES.forEach(cs=>{add(cs.v,cs.say);cs.q.forEach(q=>{add(FANG,q.cue);add(HER,un(q.ask));add(FANG,un(q.ask));add(cs.v,q.ans);});const f=K.read(cs.tell).full;add(HER,f);add(FANG,f);add(cs.bad[2],cs.bad[3]);cs.end.forEach(l=>add(l[0],l[1]));});CLOSE.forEach(e=>e.l.forEach(l=>add(l[0],l[1])));SO.concat(TEA,'Nothing? Then give us small answers.').forEach(s=>add(FANG,s));return o;};
 return g;});
})();
