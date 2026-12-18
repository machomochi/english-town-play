/* EnglishTown: the Hearing Check at the clinic (minigames/ears.js; plans/research/README.md idea 6, 17 Dec).
   Not on the map: Nurse Amy offers it when she taps the clinic and there is nothing to heal (main.js heal()).
   Play, not paid work: the coins she gets in the round are hers. Lines voiced by tools/world-lines.js. */
(function(){
'use strict';
if(!window.Jobs)return;
Jobs.add({id:'ears',place:'old-town',at:[],pay:false,title:'Hearing check',boss:'Nurse Amy',voice:'amy',game:'ears',words:[],
 offer:"You look fine today! Do you have time for a quick hearing check?",yes:'Sure, why not?',no:'Not today, thanks.',later:'Okay! Maybe next time.'});
})();
