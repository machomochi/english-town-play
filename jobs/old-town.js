/* EnglishTown: the jobs and games in Old Town (January). Data only; the shift engine is jobs.js.
   Where each one is: a building, a person or a spot in game/places/old-town.js. Lines are natural everyday speech.
   Voices: the recorded Kokoro voices (game/tools/make_voices.py); every line here is listed for recording by tools/world-lines.js. */
(function(){
'use strict';
if(!window.Jobs)return;
const P='old-town';
/* paid work */
Jobs.add({id:'farm',place:P,at:[{person:'jo'},{building:'farmhouse'}],title:'Farm hand',boss:'Farmer Jo',voice:'jo',game:'eggs',unit:['basket','baskets'],
 words:['egg','apple','pear','peach','orange','lemon','one','two','three','four','five','six'],
 offer:"The hens laid eggs all over the farm today! Can you help me pick them up?",later:'No problem. The hens will wait!'});
Jobs.add({id:'paper',place:P,at:{person:'lau'},title:'Paper round',boss:'Grandpa Lau',voice:'lau',game:'crossing',unit:['letter','letters'],
 words:['bank','hotel','clinic','shop','station','market'],
 offer:"These letters need to go across the street. Can you take them for me? Use the crossing!",later:'Okay, young lady. Maybe tomorrow.'});
Jobs.add({id:'boxes',place:P,at:{person:'ho'},title:'Storeroom helper',boss:'Mr Ho',voice:'ho',game:'boxes',unit:['box','boxes'],
 words:['apple','banana','orange','rice','noodles','grape','pear','tomato','potato','onion','carrot','corn'],
 offer:"Phew, so many boxes for the corner shop today! Can you help me stack them in the storeroom?",later:"That's fine. I'll manage!"});
Jobs.add({id:'fish-stall',place:P,at:{building:'fish'},title:'Fish stall helper',boss:'Uncle Chan',voice:'chan',game:'fishing',unit:['fish','fish'],
 words:['red','blue','green','yellow','pink','purple','black','white','grey','brown','big','small'],
 offer:"Customers want fresh fish, but I'm busy at the stall. Can you catch some off the pier for me?",later:'Okay! The fish will still be there tomorrow.'});
Jobs.add({id:'bakery',place:P,at:{building:'bakery'},title:'Bakery helper',boss:'Mrs Lee',voice:'mrslee',game:'kitchen',unit:['order','orders'],
 words:['bread','cake','egg','apple','banana'],
 offer:"Good morning! The oven is full and the orders keep coming. The bread is flying off the shelves! Can you catch what people ask for?",later:'Okay, dear. Come back when you\'re hungry!'});
Jobs.add({id:'flowers',place:P,at:{building:'flowers'},title:'Flower seller',boss:'Lily',voice:'lily',game:'flowers',unit:['bunch','bunches'],
 words:['red','yellow','pink','white','purple','blue','one','two','three','four'],
 offer:"Hi! Everyone wants roses today and I can't keep up. Can you help me make the bunches?",later:'Okay! See you later.'});
Jobs.add({id:'noodles',place:P,at:{building:'noodles'},title:'Noodle cook',boss:'Uncle Bo',voice:'unclebo',game:'kitchen',unit:['bowl','bowls'],
 words:['noodles','rice','egg','bread'],
 offer:"Lunch time is crazy here! Can you help in the kitchen? I'll call out what I need!",later:'No problem. Come and eat with us sometime!'});
/* at January's lesson shops: the shopkeeper offers a shift before the practice (main.js counter) */
Jobs.add({id:'cafe',place:P,at:{shop:'cafe'},title:'Café helper',boss:'Ben',voice:'ben',game:'barista',unit:['drink','drinks'],
 words:['coffee','tea','milk','water','juice'],
 offer:"It's so busy today! Can you help me make the drinks? I'll pay you, of course!",later:'No worries. Come back any time!'});
Jobs.add({id:'shelves',place:P,at:{shop:'mart'},title:'Shelf stacker',boss:'May',voice:'may',game:'shelf',unit:['box','boxes'],
 words:['apple','banana','orange','rice','noodles','bread','egg','milk','juice','water'],
 offer:"The new stock just came in. Can you put it on the shelves for me?",later:'Okay! See you tomorrow.'});
/* play, just for fun: she keeps the coins she finds */
Jobs.add({id:'pier',place:P,at:[{spot:'pier'},{building:'boathut'}],pay:false,title:'Pier fishing',boss:'Mr Tam',voice:'tam',game:'fishing',
 words:['red','blue','green','yellow','pink','purple','black','white','grey','brown','big','small'],
 offer:"Hello! Do you want to try fishing off the pier? They're biting today!",yes:"Yes, let's go!",no:'Not today, sorry.'});
Jobs.add({id:'cats',place:P,at:{person:'fong'},pay:false,title:'Cat Alley',boss:'Auntie Fong',voice:'fong',game:'cats',
 words:['black','white','brown','grey','big','small','up','down','left','right'],
 offer:"Oh dear, my cats ran off into Cat Alley again. Can you help me find them before dinner?",yes:"Yes, let's go!",no:'Not today, sorry.'});
Jobs.add({id:'cards',place:P,at:{person:'wu'},pay:false,title:'Card table',boss:'Mr Wu',voice:'wu',game:'pairs',
 words:['apple','banana','bread','cake','egg','cat','dog','bus','car','chair','shoes','hat'],
 offer:"Hello! Do you want to play cards with me? I'll go easy on you!",yes:"Yes, let's go!",no:'Not today, sorry.'});
Jobs.add({id:'hopscotch',place:P,at:[{person:'chen'},{spot:'pocket-park'}],pay:false,title:'Hopscotch',boss:'Miss Chen',voice:'chen',game:'hopscotch',
 words:['one','two','three','four','five','six','seven','eight','nine','ten'],
 offer:"School's out! The children want someone to play hopscotch with. Do you want to join them?",yes:"Yes, let's go!",no:'Not today, sorry.'});
})();
