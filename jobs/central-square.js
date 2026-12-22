/* EnglishTown: the jobs in Central Square (March; plans/03-march/march-plan.md section 7, "Jobs in Central Square"). Data only; the
   shift engine is jobs.js, the model is jobs/market-lane.js. The square is closed until March is the live month, so nothing
   here shows before that. The square's fun breaks (Five in a Row, Fountain Toss, Busker Beat) are in jobs/breaks.js.
   Her real job is the Terrace Café (plans/story.md): she is on trial with Ms Grace all month.
   Where each one is: a building in game/places/central-square.js. The games choose their own words from the curriculum;
   words here are what a shift reviews first when she got them wrong. Every spoken line goes to the voice builder through
   tools/world-lines.js. */
(function(){
'use strict';
if(!window.Jobs)return;
const P='central-square';
Jobs.add({id:'terrace-tables',place:P,at:{building:'terrace'},title:'Waitress',boss:'Ms Grace',voice:'grace',game:'tables',unit:['table','tables'],
 words:['large','medium','bill','card','cash','tray','customer'],
 offer:"Every table is full tonight. Can you take the terrace?",later:'Very well. Tomorrow, then.'});
Jobs.add({id:'hotel-desk',place:P,at:{building:'lobby'},title:'Front desk helper',boss:'Mr Hugo',voice:'hugo',game:'guestbook',unit:['guest','guests'],
 words:['spell','guest','thirteen','fourteen','thirty','forty'],
 offer:"A big bus full of guests is here, miss. Could you help me at the desk?",later:'Of course, miss. Another time.'});
Jobs.add({id:'staff-roster',place:P,at:{building:'staff'},title:'Roster helper',boss:'Nora',voice:'nora',game:'roster',unit:['line','lines'],
 words:['tuesday','thursday','monday','wednesday','friday','saturday','sunday','weekend'],
 offer:"Ms Grace wants the roster in five minutes! Can you help me with the board?",later:"Okay. Wish me luck!"});
Jobs.add({id:'english-corner',place:P,at:{building:'library'},title:'English Corner helper',boss:'Miss Bell',voice:'bell',game:'sentence',unit:['sentence','sentences'],
 words:['from','live','speak','my','your','chinese','english'],
 offer:"The class wrote on the board today. Can you help me correct it?",later:'No problem at all. Come back soon!'});
Jobs.add({id:'post-office',place:P,at:{building:'post'},title:'Post office helper',boss:'Rose',voice:'rose',game:'postcard',unit:['postcard','postcards'],
 words:['postcard','stamp','live','from','city'],
 offer:"The postcards are all mixed up, love! Can you help me find the right ones?",later:'All right, love. Bye for now!'});
Jobs.add({id:'tour-guide',place:P,at:{building:'terminus'},title:'Tourist guide',boss:'Mr Shum',voice:'shum',game:'whichway',unit:['tourist','tourists'],
 words:['straight','turn','near','next','left','right','where'],
 offer:"So many tourists today, and they're all lost! Can you help me show them the way?",later:'Okay! Mind the step!'});
})();
