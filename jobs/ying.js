/* EnglishTown: the jobs and fun breaks in Ying (October; plans/10-october/mini-games.md). Data only; the shift engine is
   jobs.js, the model is jobs/green-park.js. The place is game/places/ying.js; month:10 lists the games under October on the
   practice page. In the cold week she earns the luggage fare herself, so five of the games are paid work from their day on
   (`from`): Lady Jin's fittings, Master Tong's bells, Mrs Qi's lacquer, Sunshu Ao's weights and the silk boats. The others
   belong to the story (the king's questions, the photos, the lost boy, the stable round) and pay nothing.
   Pay is cowrie shells this month. The games choose their own words; the words here are what a shift reviews first. */
(function(){
'use strict';
if(!window.Jobs)return;
const P='ying';
Jobs.add({id:'king-asks',place:P,month:10,at:{building:'hall'},pay:false,title:'The king asks',boss:'King Zhuang',voice:'zhuang',game:'kingasks',unit:['question','questions'],
 words:['than','most','best','worst','as','enough','compare','dangerous'],
 offer:"Come and sit down. I have two things here, and I want to know which one is better.",yes:'Yes, my king.',no:'Not today, sorry.',later:'Tomorrow, then. I will keep them.'});
Jobs.add({id:'jin-robes',place:P,month:10,from:15,at:{building:'silk'},title:"Lady Jin's fitter",boss:'Lady Jin',voice:'ladyjin',game:'robefit',unit:['customer','customers'],
 words:['tight','loose','comfortable','enough','than','soft'],
 offer:"Three robes to fix before lunch, and nobody can stand still! Can you help me with the pins?",later:'All right. My pins and I will be here.'});
Jobs.add({id:'tong-bells',place:P,month:10,from:16,at:{building:'foundry'},title:'Bell tester',boss:'Master Tong',voice:'tong',game:'bellsear',unit:['bell','bells'],
 words:['loud','high','low','bell','heavy','round'],
 offer:"The new bells are cold now. My ears are old. Can you test them for me?",later:'No hurry. Bronze can wait.'});
Jobs.add({id:'ao-weights',place:P,month:10,from:25,at:{building:'minister'},title:'Weight checker',boss:'Sunshu Ao',voice:'sunshu',game:'weighs',unit:['seller','sellers'],
 words:['enough','quite','almost','heavy','empty','difficult'],
 offer:"Six sellers are waiting, and I think one of them is not honest. Will you check their weights with me?",later:'Of course. Come when you can.'});
Jobs.add({id:'qi-lines',place:P,month:10,from:17,at:{building:'lacquer'},title:'Lacquer painter',boss:'Mrs Qi',voice:'qi',game:'lacquer',unit:['piece','pieces'],
 words:['wide','narrow','bright','simple','special','perfect'],
 offer:"I have four pieces to paint and only two hands. Do you want to try the brush?",later:'Fine. Wash your hands before you come back.'});
Jobs.add({id:'silk-boats',place:P,month:10,from:19,at:{building:'port'},title:'Loading the boats',boss:'The boatman',voice:'boatman',game:'loadboats',unit:['boat','boats'],
 words:['heavy','wide','narrow','than','most','empty'],
 offer:"This silk goes down the river today. Can you help me put it on the right boats?",later:'All right. The river is not going anywhere.'});
/* part of the story: no pay */
Jobs.add({id:'photos',place:P,month:10,at:{building:'hall'},pay:false,title:'Pictures of tomorrow',boss:'King Zhuang',voice:'zhuang',game:'tomorrow',unit:['picture','pictures'],
 words:['modern','popular','famous','comfortable','plastic','cotton','wood'],
 offer:"Show me tomorrow again. The small bright pictures. Everybody wants to see them.",yes:'Yes, my king.',no:'Not today, sorry.'});
Jobs.add({id:'wu-gate',place:P,month:10,at:{building:'eastgate'},pay:false,title:'Find that man',boss:'Captain Wu',voice:'wucap',game:'findman',unit:['person','people'],
 words:['curly','friendly','polite','rude','smart','lazy'],
 offer:"Another lost person, and I have never seen his face. Can you help me look?",yes:"Yes, let's find him.",no:'Not today, sorry.'});
Jobs.add({id:'stable-round',place:P,month:10,at:{building:'stables'},pay:false,title:'The stable round',boss:'Old Shen',voice:'shen',game:'stableround',unit:['chariot','chariots'],
 words:['horse','strong','lazy','smart','friendly','quiet','shy'],
 offer:"Five chariots leave this morning, and every one wants a different horse. Can you help the boy?",yes:'Yes, of course!',no:'Not today, sorry.'});

/* ---------- fun breaks (jobs/breaks.js): no English, no hearts, a stamp and a few shells ---------- */
if(window.Breaks&&Breaks.list){Breaks.list.push(
 {id:'chariot-fun',game:'chariotrace',place:P,month:10,day:5,spot:{id:'racetrack',name:'The race track'},title:'Chariot Race',boss:'A charioteer',voice:'boatman',
  offer:"We race every afternoon. Do you want to take the reins today? Hold on tight in the corners!"},
 {id:'archery-fun',game:'archery',place:P,month:10,day:11,spot:{id:'archery',name:'The archery ground'},title:'Archery',boss:'A young officer',voice:'boatman',
  offer:"They say people from tomorrow can't shoot. Do you want to show them?"},
 {id:'polish-fun',game:'polishing',place:P,month:10,day:16,until:26,spot:{id:'bianmat',name:"Old Bian's mat"},title:'Polishing',boss:'Old Bian',voice:'bian',
  offer:"Sit. Here is a ring and some wet sand. Go slowly. There is no prize for fast."});
 Breaks.attach&&Breaks.attach();}
})();
