/* EnglishTown: January level data. Everything the level teaches lives in this file. */
(function(){
// id: [text, picture, flags]  flags: t = a thing you can order, c = colour swatch, k = command key for "Do it"
const W={
 hello:['hello','🙋'], coffee:['coffee','☕',{t:1}], tea:['tea','🍵',{t:1}], please:['please','🙏'],
 thankyou:['thank you','😊'], milk:['milk','🥛',{t:1}], water:['water','💧',{t:1}], juice:['juice','🍹',{t:1}],
 cake:['cake','🍰',{t:1}], bread:['bread','🍞',{t:1}], egg:['egg','🥚',{t:1}], yes:['yes','✅'], no:['no','❌'],
 bye:['bye','👋'], drink:['drink','🥤'], eat:['eat','🍽️'],
 hat:['hat','👒',{t:1}], bag:['bag','👜',{t:1}], shoes:['shoes','👠',{t:1}], dress:['dress','👗',{t:1}], shirt:['shirt','👕',{t:1}],
 red:['red','',{c:'#e03a2a'}], blue:['blue','',{c:'#2f6fd0'}], green:['green','',{c:'#2e9b57'}], yellow:['yellow','',{c:'#ffd43b'}],
 black:['black','',{c:'#1a1a1a'}], white:['white','',{c:'#ffffff'}], look:['look','👀'],
 eye:['eye','👁️'], ear:['ear','👂'], nose:['nose','👃'], mouth:['mouth','👄'], hand:['hand','✋'], foot:['foot','🦶'],
 sit:['sit','💺'], open:['open','🔓'], close:['close','🔒'], sorry:['sorry','😣'],
 go:['go','🟢',{k:'go'}], stop:['stop','🛑',{k:'stop'}], left:['left','⬅️',{k:'left'}], right:['right','➡️',{k:'right'}],
 up:['up','⬆️',{k:'up'}], down:['down','⬇️',{k:'down'}], bus:['bus','🚌'], street:['street','🛣️'], home:['home','🏠'],
 shop:['shop','🏪'], clinic:['clinic','🏥'], door:['door','🚪'],
 apple:['apple','🍎',{t:1}], banana:['banana','🍌',{t:1}], orange:['orange','🍊',{t:1}], rice:['rice','🍚',{t:1}], noodles:['noodles','🍜',{t:1}]
};
const WORDS={};for(const id in W){const f=W[id][2]||{};WORDS[id]={id,t:W[id][0],p:W[id][1],thing:!!f.t,col:f.c||'',key:f.k||''}}

const TH=/thank/i, HI=/\b(hello|hi|hey)\b/i, BYE=/\b(bye|goodbye)\b/i;
// A conversation is a list of tasks. needs = a word she must already know for the task to appear.
const SHOPS={
 cafe:{name:'CAFE',npc:'BEN',voice:'ben',go:'Go to the café. Ben needs help with the orders.',goPic:'☕',
  words:['hello','coffee','tea','please','thankyou','milk','water','juice','cake','bread','egg','yes','no','bye','drink','eat'],
  games:['listen','barista','match','order','catch','spell'],
  talk:[{id:'hi',label:'Say hello to Ben',pic:'🙋',re:HI,ask:'Hi there! Come on in!',ok:'Nice to see you!',hint:'Hello!',no:["Bye!","Good night!"]},
   {id:'drink',label:'Order a drink',pic:'☕',re:/\b(coffee|tea|milk|water|juice)s?(?![a-z])/i,ask:'What would you like to drink?',ok:"Sure! Here's your drink.",hint:'Coffee, please.',needs:'coffee',no:["I like coffee, please.","Me coffee, please.","Coffee, sorry."]},
   {id:'food',label:'Order something to eat',pic:'🍰',re:/\b(cake|bread|egg)s?(?![a-z])/i,ask:'Are you hungry? Something to eat?',ok:'Here you go. Enjoy!',hint:'Cake, please.',needs:'cake',no:["I like cake, please.","Me cake, please.","Cake, sorry."]},
   {id:'thanks',label:'Thank Ben',pic:'😊',re:TH,ask:'Here you go!',ok:"You're welcome!",hint:'Thank you!',needs:'thankyou',no:["Thanks you!","Thank for you!","You're welcome!"]},
   {id:'bye',label:'Say goodbye to Ben',pic:'👋',re:BYE,ask:'Okay, see you next time!',ok:'Bye! Have a nice day!',hint:'Bye!',needs:'bye',no:["Hello!","Good morning!"]}]},
 lumi:{name:'LUMI',npc:'COCO',voice:'coco',go:'Go to Lumi. Coco needs a hand in the shop.',goPic:'👒',
  words:['hat','bag','red','blue','shoes','dress','green','yellow','shirt','black','white','look'],
  games:['listen','shelf','match','catch','spell','order'],
  talk:[{id:'hi',label:'Say hello to Coco',pic:'🙋',re:HI,ask:'Hi! Welcome to Lumi!',ok:'Have a look around!',hint:'Hello!',no:["Bye!","Good night!"]},
   {id:'want',label:'Ask Coco for a hat or a bag',pic:'👜',re:/\b(hat|bag|shoe|dress|shirt)(s|es)?(?![a-z])/i,ask:'What are you looking for?',ok:'Oh, I love that one!',hint:'A bag, please.',needs:'hat',no:["An bag, please.","Me a bag, please.","I like a bag, please."]},
   {id:'col',label:'Tell Coco the colour you like',pic:'🎨',re:/\b(red|blue|green|yellow|black|white)(?![a-z])/i,ask:'What colour do you like?',ok:'Great choice!',hint:'Red, please.',needs:'red',no:["A red, please.","The red, please."]},
   {id:'thanks',label:'Thank Coco',pic:'😊',re:TH,ask:'Here you go!',ok:"You're welcome!",hint:'Thank you!',needs:'thankyou',no:["Thanks you!","Thank for you!","You're welcome!"]},
   {id:'bye',label:'Say goodbye to Coco',pic:'👋',re:BYE,ask:'Okay, see you next time!',ok:'Bye! Have a nice day!',hint:'Bye!',needs:'bye',no:["Hello!","Good morning!"]}]},
 clinic:{name:'CLINIC',npc:'AMY',voice:'amy',go:'Go to the clinic. Amy wants to check on you.',goPic:'🏥',
  words:['eye','ear','nose','sit','mouth','hand','open','close','foot','sorry'],
  games:['listen','match','catch','spell'],
  talk:[{id:'hi',label:'Say hello to Amy',pic:'🙋',re:HI,ask:'Hi! Come on in.',ok:'Please sit down.',hint:'Hello!',no:["Bye!","Good night!"]},
   {id:'body',label:'Tell Amy what hurts',pic:'🤕',re:/\b(eye|ear|nose|mouth|hand|foot|feet)s?(?![a-z])/i,ask:'So, what hurts today?',ok:'Okay. Let me take a look.',hint:'My nose.',needs:'eye',no:["Me nose.","I nose.","Mine nose."]},
   {id:'yes',label:'Tell Amy if it feels better',pic:'✅',re:/\b(yes|no|okay|ok)\b/i,ask:'How is it now? Better?',ok:"Good! I'm glad.",hint:'Yes!',needs:'yes',no:["Yes, please!","You're welcome!"]},
   {id:'thanks',label:'Thank Amy',pic:'😊',re:TH,ask:"All done! You're fine.",ok:"You're welcome. Take care!",hint:'Thank you!',needs:'thankyou',no:["Thanks you!","Thank for you!","You're welcome!"]},
   {id:'bye',label:'Say goodbye to Amy',pic:'👋',re:BYE,ask:'Okay, see you next time!',ok:'Bye! Take care!',hint:'Bye!',needs:'bye',no:["Hello!","Good morning!"]}]},
 bus:{name:'BUS',npc:'UNCLE WONG',voice:'wong',go:'Go to the bus stop. Uncle Wong is waiting.',goPic:'🚌',
  words:['go','stop','left','right','bus','home','up','down','street','shop','clinic','door'],
  games:['listen','minibus','doit','match','catch','spell'],
  talk:[{id:'hi',label:'Say hello to Uncle Wong',pic:'🙋',re:HI,ask:'Hi! Hop on!',ok:'Nice to see you!',hint:'Hello!',no:["Bye!","Good night!"]},
   {id:'where',label:"Tell Uncle Wong where you're going",pic:'🏠',re:/\b(home|shop|clinic|street|caf(e|é)?)s?(?![a-z])/i,ask:'Where are you going?',ok:"Okay! Let's go!",hint:'Home, please.',needs:'home',no:["To the home, please.","At home, please."]},
   {id:'dir',label:'Tell him to turn left or right',pic:'⬅️',re:/\b(left|right)(?![a-z])/i,ask:'Which way, left or right?',ok:'Got it!',hint:'Left, please.',needs:'left',no:["The left, please.","Left, sorry."]},
   {id:'stop',label:'Ask him to stop the bus',pic:'🛑',re:/\bstop(?![a-z])/i,ask:'Is this your stop?',ok:'Okay, here we are!',hint:'Stop, please!',needs:'stop',no:["Go, please!","Stops, please!"]},
   {id:'thanks',label:'Thank Uncle Wong',pic:'😊',re:TH,ask:'Here we are!',ok:"You're welcome!",hint:'Thank you!',needs:'thankyou',no:["Thanks you!","Thank for you!","You're welcome!"]},
   {id:'bye',label:'Say goodbye to Uncle Wong',pic:'👋',re:BYE,ask:'Okay, see you next time!',ok:'Bye! Have a nice day!',hint:'Bye!',needs:'bye',no:["Hello!","Good morning!"]}]},
 mart:{name:'SHOP',npc:'MAY',voice:'may',go:'Go to the shop. May needs help in the storeroom.',goPic:'🏪',
  words:['apple','banana','orange','rice','noodles'],
  games:['listen','kitchen','order','shelf','match','spell','catch'],
  talk:[{id:'hi',label:'Say hello to May',pic:'🙋',re:HI,ask:'Hi! Come on in!',ok:'Hello! Can I help you?',hint:'Hello!',no:["Bye!","Good night!"]},
   {id:'fruit',label:'Ask May for some food',pic:'🍎',re:/\b(apple|banana|orange|rice|noodle)s?(?![a-z])/i,ask:'What would you like today?',ok:'Sure! Here you go.',hint:'An apple, please.',needs:'apple',no:["A apple, please.","Me an apple, please.","Apple, please me."]},
   {id:'thanks',label:'Thank May',pic:'😊',re:TH,ask:'Here you go!',ok:"You're welcome!",hint:'Thank you!',needs:'thankyou',no:["Thanks you!","Thank for you!","You're welcome!"]},
   {id:'bye',label:'Say goodbye to May',pic:'👋',re:BYE,ask:'Okay, see you next time!',ok:'Bye! Have a nice day!',hint:'Bye!',needs:'bye',no:["Hello!","Good morning!"]}]}
};
// Lines every shop person can say (recorded in each voice).
const NPC_LINES=['Hello! Welcome!','Listen to this.','Good!','Very good!','Sorry?','Bye! See you!','Hello!',"Your Kucci glasses! And he says: come home, he's cooking."];
// Narrator lines.
const NAR=['Good morning!','Good night!','Listen to this.',"Let's go home.",'Time to sleep.','See you tomorrow!','Time for a break!','Closed.','Go to the clinic.','Oh no!','Look!','café','hotel',"Let's walk.",'Now you say it.'];

// Three shop visits a day. The third one ends with the conversation.
const DAYS=[['cafe','bus','clinic'],['cafe','lumi','bus'],['cafe','clinic','mart'],['cafe','lumi','bus'],
 ['cafe','clinic','lumi'],['cafe','bus','mart'],['cafe','lumi','clinic'],['cafe','bus','lumi'],
 ['cafe','lumi','clinic'],['bus','lumi','cafe'],['mart','clinic','bus'],['cafe','mart','lumi']];

// One voice text a day from him: [what he says, her right reply, word id for the reply's picture].
// She hears it, then picks the reply. Wrong choices are made from words she already knows.
// Every reply uses only words she has learned by that morning (day 1's text comes after the first shop).
const TEXTS=[["Hi! How's your first day?",'Hello!','hello'],['Coffee or tea for you?','Coffee, please.','coffee'],['I got you some tea!','Thank you!','thankyou'],
 ['Do you want milk or water?','Water, please.','water'],['I left some money by the door. Go and have lunch!','Thank you!','thankyou'],["I'm at the shop. An apple or a banana?",'A banana, please.','banana'],
 ['Do you want some cake?','Yes, please.','yes'],['Rice or noodles for dinner?','Noodles, please.','noodles'],["Let's go home soon, okay?",'Yes!','yes'],
 ["Don't forget to drink some water!",'Yes! Thank you!','thankyou'],['A black bag or a white bag?','White, please.','white'],['Have a great day!','Thank you! Bye!','bye']];
// Real-life missions: she says it to him, he presses K.
const MISSIONS=['Hello!','Coffee, please.','Thank you!','Left, please!','Look! A cat!','An apple, please.','Look at this!','Stop here, please.','Yes, please.','Good night!','Bye!','Thank you! Bye!'];

// Accessories. Brands are made up for the game (Kucci is a playful nod in name only: never a real logo, lettering or pattern). price 0 = level prize: prize names its month, gift is what the keeper says
// when she hands it over (js/main.js reads the item whose prize is the level's month). old = no longer a prize;
// kept so old saves still own it, and shown only to someone who owns it (ui/parts/belongings.js).
// furniture: where she keeps it at home (wardrobe, makeup-desk, hat-stand, bag-hooks, shoe-rack); see game/ui/parts/belongings.js.
const ITEMS=[{id:'kucci',name:'Kucci glasses',pic:'👓',price:0,prize:'January',furniture:'makeup-desk',gift:"Your Kucci glasses! And he says: come home, he's cooking."},
 {id:'beret',name:'Red hat',pic:'👒',price:0,old:true,furniture:'hat-stand'},{id:'flower',name:'Flower',pic:'🌸',price:30,furniture:'makeup-desk'},
 {id:'scarf',name:'Yellow scarf',pic:'🧣',price:50,furniture:'wardrobe'},{id:'bagb',name:'Blue bag',pic:'👜',price:60,furniture:'bag-hooks'},{id:'shades',name:'Sunglasses',pic:'🕶️',price:80,furniture:'makeup-desk'}];

window.DATA={WORDS,SHOPS,NPC_LINES,NAR,DAYS,TEXTS,MISSIONS,ITEMS,BF_VOICE:'bf',
 MONTHS:['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC']};
if(typeof module!=='undefined')module.exports=window.DATA;
})();

/* ---------- Town life (js/alive.js). Edit freely: a line waits until she has learned every word in it that is something to order or a colour; other everyday words are always fine. ----------
   days: one entry per January day. cat = where the town cat sits [tile x, tile y, 'sit' | 'sleep' | 'right'],
         poster = word on the notice board, window = word in the café window, show = word on a shop's table, rain = true for a rainy day.
   greet: what each shopkeeper says first. daily = lines for any day; again = when she asked for something on her last day there
          (only for the things in againWords, each with the words that fit that line: "More apples today?", never "More Tomato today?");
          thanks = the day after she finds a lost thing that belongs to that shop (thanksAny when it is not a thing). {word} is filled in.
   secrets: things in the street she can press E on. x, y = tile; r = how close (pixels); row = a whole row of tiles; word = the word it says.
   passers: people in the street. path = [tile x, tile y, seconds to wait, 'in' (goes inside) | 'sit'].
   chats: two lines that two passers-by say to each other. changes: what appears in town after a day is done.
   decor: things for her room. price = coins; no price = a gift from a town change. */
window.DATA.TOWN={
 autoNext:true,
 roomSay:'Make your room cozy!',
 days:[
  {cat:[9,3],poster:'coffee',window:'cake'},
  {cat:[22,10,'sleep'],poster:'red',window:'bread',show:{lumi:'hat'}},
  {cat:[2,9],poster:'apple',window:'egg',show:{mart:'banana'}},
  {cat:[18,14,'right'],poster:'bus',window:'tea',rain:true,show:{cafe:'milk'}},
  {cat:[36,13,'sleep'],poster:'eye',window:'juice',show:{clinic:'hand'}},
  {cat:[27,16],poster:'shoes',window:'cake',show:{lumi:'dress'}},
  {cat:[10,14],poster:'yellow',window:'water',show:{mart:'orange'}},
  {cat:[37,10,'right'],poster:'go',window:'bread',show:{cafe:'egg'}},
  {cat:[19,20,'sleep'],poster:'banana',window:'milk',rain:true},
  {cat:[1,17],poster:'dress',window:'coffee',show:{lumi:'blue'}},
  {cat:[9,3,'sleep'],poster:'noodles',window:'tea'},
  {cat:[23,14],poster:'thankyou',window:'cake',show:{cafe:'coffee'}}],
 greet:{
  cafe:{daily:['Hi! How are you today?','Good morning! Nice to see you again.','Hello! The coffee is fresh today.','Hi there! Sit anywhere you like.','Welcome back! Are you hungry today?','Hello! The cake is very good today.'],again:'Hi! {word} again today?',againWords:{coffee:'Coffee',tea:'Tea',milk:'Milk',water:'Water',juice:'Juice',cake:'Cake',bread:'Bread',egg:'Eggs',cookie:'A cookie',sandwich:'A sandwich',soup:'Soup',toast:'Toast'},thanks:'You found the {word}! Thank you so much!',thanksAny:'You found it! Thank you so much!'},
  lumi:{daily:['Hi! You look lovely today.','Hello! We have new colours today.','Welcome back! Take a look around.','Good morning! Try something on!','Hi! I like your style.'],again:'Hi! {word} today?',againWords:{hat:'Another hat',bag:'Another bag',dress:'Another dress',shirt:'Another shirt',skirt:'Another skirt',coat:'Another coat',jacket:'Another jacket',scarf:'Another scarf',cap:'Another cap',ring:'Another ring',umbrella:'Another umbrella',shoes:'More shoes',socks:'More socks',pants:'More pants',red:'Something red again',blue:'Something blue again',green:'Something green again',yellow:'Something yellow again',black:'Something black again',white:'Something white again',pink:'Something pink again',purple:'Something purple again',brown:'Something brown again',grey:'Something grey again'},thanks:'You found the {word}! Thank you so much!',thanksAny:'You found it! Thank you so much!'},
  clinic:{daily:['Hello! How are you feeling today?','Hi! Please sit down.','Good morning! Feeling okay today?','Hello again! Let me have a look.'],thanks:'You found the {word}! Thank you so much!',thanksAny:'You found it! Thank you so much!'},
  bus:{daily:['Morning! Where are we going today?','Morning! Hop on!','Hello again! Nice day for a ride.',"Hi! Take a seat. We're leaving soon."],thanks:'You found the {word}! Thank you so much!',thanksAny:'You found it! Thank you so much!'},
  mart:{daily:['Hi! The fruit is fresh today.','Hello! Do you need anything today?','Welcome back! Bananas are cheap today.','Good morning! Take a basket.'],again:'Hi! More {word} today?',againWords:{apple:'apples',banana:'bananas',orange:'oranges',rice:'rice',noodles:'noodles',grape:'grapes',pear:'pears',peach:'peaches',lemon:'lemons',mango:'mangoes',strawberry:'strawberries',tomato:'tomatoes',potato:'potatoes',onion:'onions',carrot:'carrots',chicken:'chicken',fish:'fish',meat:'meat',corn:'corn'},thanks:'You found the {word}! Thank you so much!',thanksAny:'You found it! Thank you so much!'}},
 secrets:[
  {id:'water',row:3,word:'water',anim:'fish',sound:'splash'},
  {id:'pond',x:29,y:17,r:34,word:'water',anim:'fish',sound:'splash'},
  {id:'car',x:30,y:12,r:28,word:'red',anim:'lights',sound:'honk'},
  {id:'tree',x:24,y:15,r:22,word:'green',anim:'leaves',sound:'leaves'},
  {id:'tree2',x:38,y:14,r:22,word:'green',anim:'bird',sound:'chirp'},
  {id:'flowers',x:33,y:16,r:18,word:'red',sound:'sparkle'},
  {id:'flowers2',x:23,y:20,r:18,word:'yellow',sound:'sparkle'},
  {id:'bench',x:25,y:16,r:18,word:'sit'},
  {id:'board',x:22,y:9,r:18},
  {id:'cat',r:18,pic:'🐱'}],
 // people waiting at the clinic (shown once they have sprites in the new style); at = feet in map units, beside the chairs
 // fireflies in Old Town (js/alive.js)
 ffGot:'You caught a firefly!',ffAll:'You caught all the fireflies! Now they follow you.',ffAway:'Oh! It flew away. Try again later!',
 boardSay:"Here's your plan for today!",
 // the check-up picture at the clinic (js/alive.js A.mouthCheck, said by the nurse)
 mouthCheck:{img:'assets/world/scene-mouth-check.png',say:'Open your mouth and say "Ahh"!'},
 patients:[
  {id:'lee',at:[56,134],lines:['My tooth hurts a little.','I\'m waiting for the nurse too.']},
  {id:'lily',at:[104,134],lines:['I have a bad cold today.','The nurse here is very kind.']}],
 passers:[
  {id:'lily',voice:'lily',pal:{h:'#7a3b12',s:'#f5d2b8',p:'#ffd43b',b:'#3f6fa8'},umbrella:'#e84a5f',speed:26,lines:['Hi! Nice day, isn\'t it?','Good morning! I love your hat.','Hello! Are you going to the café?','See you later!'],
   path:[[6,9,6,'in'],[10,10],[19,10],[21,13],[24,14],[27,16,6],[33,14],[34,9,8,'in'],[33,10],[19,10],[8,10]]},
  {id:'lee',voice:'lee',pal:{h:'#d9d9d9',s:'#e8b88a',p:'#8a5a32',b:'#4b5160'},cane:true,umbrella:'#2b3e5c',speed:15,lines:['Hello there!','Lovely morning, isn\'t it?','Come and sit with me for a while.'],
   path:[[25,17,30,'sit'],[26,14],[19,14],[19,20],[14,20,10,'in'],[19,20],[19,14],[25,14]]},
  {id:'bo',voice:'bo',kid:true,balloon:true,pal:{h:'#1e1e1e',s:'#f0c9a0',p:'#e84a5f',b:'#2b3e5c'},speed:38,lines:['Hi! Look at my balloon!','Do you want to play later?','Hello! I like your bag!'],
   path:[[26,15],[27,20],[32,20],[35,17],[33,15],[31,16,3],[26,15]]}],
 chats:[['Good morning! How are you?',"I'm good, thanks! And you?"],["Coffee later, at Ben's?",'Yes, that sounds nice!'],['Look at that cat!','So cute!'],['Is it going to rain today?','I hope not!'],['Where are you going?','To the shop. See you!'],['I love this street.',"Me too. It's so pretty."],['Nice hat!',"Thank you! It's new."],['See you tomorrow!','Bye! Take care!']],
 changes:[
  {id:'cafeflowers',day:1,at:[6,8],say:'Look! New flowers at the café!',pic:'🌼',decor:'plant'},
  {id:'bunting',day:3,at:[20,9],say:'Look! The street looks so pretty now!',pic:'🎏',decor:'poster'},
  {id:'lumisign',day:5,at:[34,5],say:'Look! Lumi has a new sign!',pic:'💗',decor:'lamp'},
  {id:'fountain',day:7,at:[32,17],say:'Look! A fountain in the park!',pic:'⛲',decor:'fish'},
  {id:'trees',day:9,at:[22,3],say:'Look! The trees are pink!',pic:'🌸',decor:'rug'},
  {id:'lanterns',day:12,at:[20,13],say:'Look! Lanterns, just for you!',pic:'🏮',decor:'teddy'}],
 companion:{fromDay:2,stuckAfter:35},
 decor:[
  {id:'plant',pic:'🪴',slots:['floorL','floorR','sill','shelf']},
  {id:'poster',pic:'☕',draw:'poster',slots:['wallL']},
  {id:'lamp',pic:'💡',draw:'lamp',slots:['floorL','floorR']},
  {id:'fish',pic:'🐟',draw:'fish',slots:['shelf','sill','floorR']},
  {id:'rug',pic:'🟪',draw:'rug',col:'#e8a0b4',slots:['rug']},
  {id:'teddy',pic:'🧸',slots:['floorL','floorR','shelf']},
  {id:'flowers',pic:'💐',price:20,slots:['shelf','sill','floorL','floorR']},
  {id:'books',pic:'📚',price:15,slots:['shelf','floorL']},
  {id:'clock',pic:'⏰',price:25,slots:['shelf','wallL']},
  {id:'heart',pic:'❤️',draw:'poster',col:'#ffe0e8',price:30,slots:['wallL']},
  {id:'cactus',pic:'🌵',price:20,slots:['shelf','sill','floorL','floorR']},
  {id:'radio',pic:'📻',price:40,slots:['shelf','floorL','floorR']},
  // her painted room's skins (js/core/rooms.js ROOM.home.skins): bought once, tap again to put the plain one back
  {id:'starbed',pic:'🛏️',skin:'bed',price:40,slots:['skin-bed']},
  {id:'flowerrug',pic:'🌸',skin:'rug',price:30,slots:['skin-rug']}]
};
