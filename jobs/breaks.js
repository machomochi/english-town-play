/* EnglishTown: fun breaks (plans/mini-games/minigame-ideas.md "January picks"; plans/03-march/march-plan.md and plans/04-april/april-plan.md "Fun breaks").
   A fun break is a game just for fun: never a day's goal, no hearts, a best score and a stamp, a coin or two
   (minigames/fun.js). Each one opens on its own day of its month and from then on stays open at its spot:
   standing there, she presses E (or taps) and the host asks "Want to play a game?".
     January, Old Town        Stepping Stones (stones.js, day 3, by the boat hut, Mr Tam), Spelling Bee (bee.js, day 6,
                              the school playground, Miss Chen), Late for the Minibus (dash.js, day 9, the west end of Old
                              Street, Uncle Wong), Chinese Chess (xiangqi.js, day 12, under the banyan, Grandpa Lau)
     March, Central Square    Five in a Row (fiverow.js, day 5, City Garden chess tables, Old Mr Jin), Fountain Toss
                              (toss.js, day 12, the fountain rim), Busker Beat (beat.js, day 19, the fountain, Finn)
     April, Green Park        Kite Flying (kite.js, day 4, picnic lawn, Auntie Fen), Paddle Boat Race (paddle.js, day 7,
                              the pond, Mr Reed), Frisbee with Max (frisbee.js, day 18, dog corner, Mr Dean)
     April, Central Square    Chinese chess against her sister Lao Yi (xiangqi-yi, day 8, City Garden's second chess table).
                              Lao Si, the youngest sister, asks; Lao Yi speaks no English. Banyan Square on day 17 belongs to April's story.
   Every row is a job just for fun (Jobs.add, pay:false), added even before its place file exists. When the place is
   loaded, the row's spot is found there by id, or added from the row if the row gives x and y. So a place file written
   later (central-square.js, green-park.js) only needs spots with these ids: chess-tables, chess-tables-2, fountain-rim,
   fountain, picnic-lawn, pond, dog-corner.
   A spot shows nothing to do before its day: its act is read through a getter (Places finds spots by act).
   Mr Jin, Finn, Mr Reed and Mr Dean have no voice of their own yet: the voices here stand in until their month is built.
   A row whose game file isn't loaded is left out. Needs places.js, jobs.js. Plain script, offline, window.Breaks. */
(function(){
'use strict';
if(!window.Jobs||!window.Places)return;
const S=()=>window.ET&&ET.S&&ET.S();
const OT='old-town',CS='central-square',GP='green-park';
const LIST=[
 {id:'stones-fun',game:'stones',place:OT,month:1,day:3,spot:{id:'stones',name:'Stepping stones',x:76,y:39,w:3,h:2},title:'Stepping Stones',boss:'Mr Tam',voice:'tam',
  offer:"Want to play a game? The tide is out, so the stepping stones are showing. Can you get across before the water comes back?"},
 {id:'bee-fun',game:'bee',place:OT,month:1,day:6,spot:{id:'playground'},title:'Spelling Bee',boss:'Miss Chen',voice:'chen',
  offer:"The children are having a spelling bee. Do you want to play with us?"},
 {id:'dash-fun',game:'dash',place:OT,month:1,day:9,spot:{id:'old-street',name:'Old Street',x:2,y:21,w:3,h:2},title:'Late for the Minibus',boss:'Uncle Wong',voice:'wong',
  offer:"Hey! The minibus is about to go! Run, and I'll hold the door for you!"},
 {id:'chess-fun',game:'xiangqi',place:OT,month:1,day:12,spot:{id:'banyan'},title:'Chinese Chess',boss:'Grandpa Lau',voice:'lau',
  offer:"Want to play a game? Sit down, sit down. Do you know how to play Chinese chess?"},
 {id:'fiverow-fun',game:'fiverow',place:CS,month:3,day:5,spot:{id:'chess-tables',name:'Chess tables'},title:'Five in a Row',boss:'Old Mr Jin',voice:'wu',
  offer:"Do you play five in a row? Sit down, sit down. I'll go easy on you the first time."},
 {id:'toss-fun',game:'toss',place:CS,month:3,day:12,spot:{id:'fountain-rim',name:'The fountain'},title:'Fountain Toss',boss:'Finn',voice:'ben',
  offer:"Make a wish! Throw a coin onto the stone lily in the middle. It's harder than it looks."},
 {id:'beat-fun',game:'beat',place:CS,month:3,day:19,spot:{id:'fountain',name:'The fountain'},title:'Busker Beat',boss:'Finn',voice:'ben',
  offer:"Hey! Do you want to play along with me? Just tap when the notes reach the line."},
 {id:'kite-fun',game:'kite',place:GP,month:4,day:4,spot:{id:'picnic-lawn',name:'Picnic lawn'},title:'Kite Flying',boss:'Auntie Fen',voice:'fong',
  offer:"The wind is perfect today! Do you want to fly my kite for a while?"},
 {id:'paddle-fun',game:'paddle',place:GP,month:4,day:7,spot:{id:'pond',name:'The pond'},title:'Paddle Boat Race',boss:'Mr Reed',voice:'jo',
  offer:"Three boats are free. Do you want to race round the island?"},
 {id:'yi-chess',game:'xiangqi-yi',place:CS,month:4,day:8,spot:{id:'chess-tables-2',name:'Chess tables'},title:'Chess with Lao Yi',boss:'Lao Si',voice:'laosi',
  offer:"Lao Yi wants to play chess with you. Nobody ever beats her. Are you brave enough?"},
 {id:'frisbee-fun',game:'frisbee',place:GP,month:4,day:18,spot:{id:'dog-corner',name:'Dog corner'},title:'Frisbee with Max',boss:'Mr Dean',voice:'wu',
  offer:"Max wants to play! Can you throw the frisbee for him?"}];
const Breaks={list:LIST};window.Breaks=Breaks;
const month=s=>(s.month|0)||1;
/* open from its day of its month, and in every later month */
Breaks.open=function(b){const s=S();if(!s)return false;const m=month(s);return m>b.month||(m===b.month&&(s.day|0)>=b.day);};
Breaks.today=function(){const s=S();return s?LIST.filter(b=>month(s)===b.month&&(s.day|0)===b.day&&has(b)):[];};
function has(b){return !!(window.MiniGames&&MiniGames.has&&MiniGames.has(b.game));}
function add(){LIST.forEach(b=>{if(!has(b))return;
  if(!Jobs.list[b.id])Jobs.add({id:b.id,place:b.place,month:b.month,at:{spot:b.spot.id},pay:false,title:b.title,boss:b.boss,voice:b.voice,game:b.game,words:[],
   offer:b.offer,yes:"Yes, let's play!",no:'Not now, thanks.',later:'Okay! Come back any time.'});
  const pl=Places.get(b.place);if(!pl)return;
  let s=pl.spots.find(x=>x.id===b.spot.id);if(!s){if(b.spot.x==null)return;s=Object.assign({},b.spot);pl.spots.push(s);}
  if(s.__break===b.id)return;s.__break=b.id;s.job=b.id;
  /* the spot's act is the break's offer, shown only from the break's day on */
  const act=()=>Jobs.offer(b.id);
  try{delete s.act;Object.defineProperty(s,'act',{configurable:true,enumerable:true,get(){return Breaks.open(b)?act:null;},set(v){}});}catch(e){}});}
/* the mini-game files load before this one, but some register late: try now and again once the page is ready.
   A place file loaded later calls Breaks.attach(). */
Breaks.attach=add;
add();if(typeof window!=='undefined')window.addEventListener('DOMContentLoaded',add);
})();
