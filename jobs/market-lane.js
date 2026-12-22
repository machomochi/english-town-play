/* EnglishTown: the jobs and play in Market Lane (February; plans/world-plan.md "Feb: Market Lane", plans/02-february/february-plan.md
   "Jobs and play in Market Lane"; build list C4). Data only; the shift engine is jobs.js, the model is jobs/old-town.js.
   Owner: "Break February into build tasks".
   Where each one is: a building or a person in game/places/market-lane.js. A lesson building offers its job only when it is
   not today's lesson stop there (places/visits.js counter), so a lesson never starts with a question about work.
   Her real job is Auntie Kam's fish stall (plans/story.md): Kam keeps the pay until day 30 (payday in jobs.js), then pays
   ¥30 for each day she had her lesson at the stall that month, plus any extra shifts. About ten days: ¥300, the rent.
   The games choose their own words from the curriculum for the stall or shop (minigames/scale.js and the others);
   words here are what a shift reviews first when she got them wrong. Every spoken line is everyday speech and goes to the
   voice builder through tools/world-lines.js. */
(function(){
'use strict';
if(!window.Jobs)return;
const P='market-lane';
/* paid work */
Jobs.add({id:'kam-stall',place:P,at:{building:'fishmarket'},title:'Fish stall helper',boss:'Auntie Kam',voice:'kam',game:'scale',unit:['customer','customers'],
 words:['pork','duck','shrimp','crab','fish','chicken','seventeen','eighteen','nineteen','twenty','thirty','forty'],
 payday:30,wage:30,payTitle:'February at the fish stall',
 offer:"Busy, busy! Can you take the customers for an hour? The fish won't wait!",later:'Fine. Go, go!',
 held:'I pay at the end of the month. Not before!',paid:"Payday! You worked hard, fish girl. Here's all your money:"});
Jobs.add({id:'ping-stall',place:P,at:{building:'veg'},title:'Vegetable stall helper',boss:'Auntie Ping',voice:'ping',game:'scale',unit:['customer','customers'],
 words:['cabbage','mushroom','cucumber','garlic','tofu','thirteen','fourteen','fifteen','sixteen'],
 offer:"My back hurts today. Can you weigh the vegetables for me? I'll pay you, of course.",later:'Okay, my dear. Come back any time.'});
Jobs.add({id:'choi-shop',place:P,at:{building:'rice'},title:'Rice shop helper',boss:'Mrs Choi',voice:'choi',game:'scale',unit:['customer','customers'],
 words:['rice','noodles','egg','eleven','twelve','yuan','money'],
 offer:"New Year is coming and everyone wants rice. Can you help me at the counter?",later:'Another day, then.'});
Jobs.add({id:'chaa-kitchen',place:P,at:{building:'chaa'},title:'Tea restaurant helper',boss:'Fai',voice:'fai',game:'scale',unit:['customer','customers'],
 words:['dumpling','bun','beef','noodles','rice','eleven','twelve','twenty','thirty'],
 offer:"The lunch rush is crazy! Can you help me at the counter?",later:'No problem. Sit down and eat sometime!'});
Jobs.add({id:'leo-scoops',place:P,at:{building:'icetea'},title:'Ice cream helper',boss:'Leo',voice:'leo',game:'icecream',unit:['ice cream','ice creams'],
 words:['chocolate','strawberry','mango','lemon','banana','peach','big','small'],
 offer:"There's a big line outside! Can you help me scoop? I'll pay you!",later:'Okay! See you later.'});
Jobs.add({id:'kiki-nails',place:P,at:{building:'nails'},title:'Nail artist',boss:'Kiki',voice:'kiki',game:'nails',unit:['customer','customers'],
 words:['nail','colour','gold','silver','red','pink','blue','purple'],
 offer:"Gorgeous, I have three ladies waiting and only two hands! Can you paint for me?",later:'Okay! Next time, then.'});
Jobs.add({id:'truck-yard',place:P,at:{person:'porter'},title:'Truck Yard helper',boss:'Mr Ho',voice:'ho',game:'shelf',unit:['box','boxes'],
 words:['cabbage','mushroom','cucumber','tofu','rice','noodles','apple','orange','potato','carrot'],
 offer:"The trucks came early and there are boxes everywhere! Can you help me put everything on the shelves?",later:"That's fine. I'll manage!"});
/* play, just for fun: she keeps the coins she finds */
Jobs.add({id:'tony-guess',place:P,at:{building:'bargain'},pay:false,title:'Bargain game',boss:'Tony',voice:'tony',game:'haggle',
 words:['thirty','forty','fifty','cheap','expensive'],
 offer:"Let's play a game! I say a price, and you make it lower!",yes:"Yes, let's play!",no:'Not today, sorry.'});
Jobs.add({id:'luk-wheel',place:P,at:{building:'lucky'},pay:false,title:'Lucky wheel',boss:'Mr Luk',voice:'luk',game:'lucky',
 words:['sixty','seventy','eighty','ninety','hundred','number','lucky','win'],
 offer:"Can you turn the lucky wheel for me? Stop it on my number!",yes:"Yes, let's go!",no:'Not today, sorry.'});
})();
