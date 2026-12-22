/* EnglishTown: the jobs and games in Old Town (January). Data only; the shift engine is jobs.js.
   Where each one is: a building, a person or a spot in game/places/old-town.js. Lines are natural everyday speech.
   Hidden since 22 Dec (Daniel): Kitchen Catch, Storeroom Stack, Farm Basket, Cat Alley, Pier Fishing and Collection Rail are
   in no job and no lesson; their files stay (plans/mini-games/minigame-ideas.md, "Hidden games"). checks/minigames.js keeps them out.
   Voices: the recorded Kokoro voices (game/tools/make_voices.py); every line here is listed for recording by tools/world-lines.js. */
(function(){
'use strict';
if(!window.Jobs)return;
const P='old-town';
/* paid work */
Jobs.add({id:'farm',place:P,at:[{person:'jo'},{building:'farmhouse'}],title:'Fruit seller',boss:'Farmer Jo',voice:'jo',game:'scale',unit:['customer','customers'],
 words:['apple','pear','peach','orange','lemon','banana','three','four','five','six','seven','eight'],
 offer:"Everyone wants fresh fruit today! Can you help me at my fruit stand?",later:'No problem. Come back any time!'});
Jobs.add({id:'paper',place:P,at:{person:'lau'},title:'Paper round',boss:'Grandpa Lau',voice:'lau',game:'crossing',unit:['letter','letters'],
 words:['bank','hotel','clinic','shop','station','market'],
 offer:"These letters need to go across the street. Can you take them for me? Use the crossing!",later:'Okay, young lady. Maybe tomorrow.'});
Jobs.add({id:'boxes',place:P,at:{person:'ho'},title:'Box helper',boss:'Mr Ho',voice:'ho',game:'shelf',unit:['box','boxes'],
 words:['apple','banana','orange','rice','noodles','grape','pear','tomato','potato','onion','carrot','corn'],
 offer:"Phew, so many boxes for the corner shop today! Can you help me put everything on the shelves?",later:"That's fine. I'll manage!"});
Jobs.add({id:'fish-stall',place:P,at:{building:'fish'},title:'Fish stall helper',boss:'Uncle Chan',voice:'chan',game:'scale',unit:['customer','customers'],
 words:['red','blue','green','yellow','pink','purple','black','white','three','five','seven','ten'],
 offer:"I have fish in every colour today, and a very long line! Can you help me at the stall?",later:'Okay! The fish will still be there tomorrow.'});
Jobs.add({id:'bakery',place:P,at:{building:'bakery'},title:'Bakery helper',boss:'Mrs Lee',voice:'mrslee',game:'bakerybox',unit:['box','boxes'],
 words:['bread','cake','cookie','sandwich','chocolate','toast','one','two','three'],
 offer:"Good morning! There's a long line and the orders keep coming. Can you help me fill the boxes?",later:'Okay, dear. Maybe next time!'});
Jobs.add({id:'flowers',place:P,at:{building:'flowers'},title:'Flower seller',boss:'Lily',voice:'lily',game:'flowers',unit:['bunch','bunches'],
 words:['red','yellow','pink','white','purple','blue','one','two','three','four'],
 offer:"Hi! Everyone wants roses today and I can't keep up. Can you help me make the bunches?",later:'Okay! See you later.'});
Jobs.add({id:'noodles',place:P,at:{building:'noodles'},title:'Noodle shop helper',boss:'Uncle Bo',voice:'unclebo',game:'scale',unit:['customer','customers'],
 words:['noodles','rice','soup','chicken','three','four','six','eight','nine','ten'],
 offer:"Lunchtime is crazy here! Can you help me at the counter?",later:'No problem. Come and eat with us sometime!'});
/* at January's lesson shops: the shopkeeper offers a shift before the practice (main.js counter) */
Jobs.add({id:'cafe',place:P,at:{shop:'cafe'},title:'Café helper',boss:'Ben',voice:'ben',game:'barista',unit:['drink','drinks'],
 words:['coffee','tea','milk','water','juice'],
 offer:"It's so busy today! Can you help me make the drinks? I'll pay you, of course!",later:'No worries. Come back any time!'});
Jobs.add({id:'shelves',place:P,at:{shop:'mart'},title:'Shelf stacker',boss:'May',voice:'may',game:'shelf',unit:['box','boxes'],
 words:['apple','banana','orange','rice','noodles','bread','egg','milk','juice','water'],
 offer:"The new stock just came in. Can you put it on the shelves for me?",later:'Okay! See you tomorrow.'});
/* play, just for fun: she keeps the coins she finds */
Jobs.add({id:'family-cards',place:P,at:{person:'fong'},pay:false,title:'Family cards',boss:'Auntie Fong',voice:'fong',game:'pairs',skin:'fong',
 words:['mother','father','sister','brother','baby','boy','girl','man','woman','family'],
 offer:"Come and sit with me! Do you want to play cards? My whole family is on them!",yes:"Yes, let's play!",no:'Not today, sorry.'});
Jobs.add({id:'cards',place:P,at:{person:'wu'},pay:false,title:'Card table',boss:'Mr Wu',voice:'wu',game:'pairs',
 words:['apple','banana','bread','cake','egg','cat','dog','bus','car','chair','shoes','hat'],
 offer:"Hello! Do you want to play cards with me? I'll go easy on you!",yes:"Yes, let's go!",no:'Not today, sorry.'});
Jobs.add({id:'hopscotch',place:P,at:[{person:'chen'},{spot:'pocket-park'}],pay:false,title:'Hopscotch',boss:'Miss Chen',voice:'chen',game:'hopscotch',
 words:['one','two','three','four','five','six','seven','eight','nine','ten'],
 offer:"School's out! The children want someone to play hopscotch with. Do you want to join them?",yes:"Yes, let's go!",no:'Not today, sorry.'});
})();
