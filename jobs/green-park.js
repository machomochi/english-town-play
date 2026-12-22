/* EnglishTown: the jobs in Green Park (April; plans/04-april/april-plan.md section 7). Data only; the shift engine is jobs.js, the
   model is jobs/central-square.js. The park has no place file yet (game/places/green-park.js), so nothing here shows in town
   before that; month:4 lists the games under April on the practice page. The park's fun breaks (Kite Flying, Paddle Boat
   Race, Frisbee with Max) are in jobs/breaks.js. Washing day (Whose Is It?) is at home, so it is only a Help out row in
   curriculum/lines.csv, never a job.
   Where each one is: the building ids the place file will use, the same as the lesson places. The games choose their own
   words from the curriculum; words here are what a shift reviews first when she got them wrong. Every spoken line goes to
   the voice builder through tools/world-lines.js. */
(function(){
'use strict';
if(!window.Jobs)return;
const P='green-park';
Jobs.add({id:'gao-fruit',place:P,month:4,at:{building:'fruit'},title:'Fruit seller',boss:'Mr Gao',voice:'gao',game:'melon',unit:['customer','customers'],
 words:['ripe','heavy','fresh','old','big','small','very'],
 offer:"Everybody wants fruit for a picnic today! Can you help me find the good ones?",later:'No problem. The fruit can wait!'});
Jobs.add({id:'park-nurse',place:P,month:4,at:{building:'parkclinic'},title:"Nurse's helper",boss:'Nurse Ruby',voice:'ruby',game:'interpreter',unit:['patient','patients'],
 words:['tired','hurt','fever','headache','hungry','thirsty','he','she','they','his','her'],
 offer:"The waiting room is full, and some people don't speak any English. Can you speak for them?",later:"That's all right. Come by any time."});
Jobs.add({id:'photo-helper',place:P,month:4,at:{building:'photo'},title:"Photographer's helper",boss:'Penny',voice:'penny',game:'whoswho',unit:['photo','photos'],
 words:['son','daughter','husband','wife','parent','child','tall','young','he','she'],
 offer:"So many families today! Can you take some of the photos for me?",later:'Okay! Another day, then.'});
Jobs.add({id:'dog-walker',place:P,month:4,at:{building:'dogs'},title:'Dog walker',boss:'Mr Dean',voice:'dean',game:'maxsit',unit:['command','commands'],
 words:['sit','come','stop','run','go','wait'],
 offer:"Max doesn't listen to me today. Maybe he'll listen to you! Do you want to try?",later:'All right. Say bye, Max!'});
/* just for fun: she keeps the coins she finds */
Jobs.add({id:'fen-picnic',place:P,month:4,at:{building:'picnic'},pay:false,title:'Picnic lunch',boss:'Auntie Fen',voice:'fen',game:'picnic',
 words:['hungry','thirsty','he','she','we','they','warm','cool'],
 offer:"Lunch is ready, dear, and everyone's asking for something. Can you pass things down the table?",yes:'Yes, of course!',no:'Not today, sorry.'});
Jobs.add({id:'tao-class',place:P,month:4,at:{building:'pavilion'},pay:false,title:'Tai chi class',boss:'Granny Tao',voice:'tao',game:'taichi',
 words:['arm','leg','hand','foot','head','left','right','up','down'],
 offer:"Good morning, my girl! We're just starting. Will you do tai chi with us?",yes:"Yes, I'd love to!",no:'Not today, sorry.'});
})();
