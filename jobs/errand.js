/* EnglishTown: one errand a day (plans/01-january/january-polish.md, item 4).
   After the second stop of the day, the person there asks a favour that sends her to a job or game she hasn't tried:
   "I just saw Farmer Jo. So many people at his fruit stand!" She can say "Not today, sorry." and go on to the
   third stop; the errand never blocks the day. Said yes, the day's goal and the arrow point at the job's boss until
   she has worked one shift there (paid as usual), then they go back to the third stop.

   Errand.offer(sh)     main.js, at the end of the second visit (sh = that place's D.SHOPS entry)
   Errand.quest(stop)   main.js quest(): {text, target, say} while the errand is on, else null
   Errand.worked(job)   jobs.js, after a shift
   Errand.today()       {job, state:'on'|'done'|'no', boss, goal, tried:[job ids]} or null (the noticeboard, js/alive.js)
   Saves: S.errand = {day, job, state}; anything else there is ignored. Plain script, window.Errand. */
(function(){
'use strict';
const Errand={};window.Errand=Errand;
const S=()=>window.ET&&ET.S&&ET.S();
const D=()=>window.DATA||{};
// The order she meets them: the paid jobs near the middle of town first, the games for fun in between.
const ORDER=['farm','bakery','paper','family-cards','boxes','hopscotch','noodles','flowers','cards','fish-stall','shelves','cafe'];
// What the person at the second stop says. Anyone in town can say these.
const ASK={
 farm:'I just saw Farmer Jo. So many people at his fruit stand! Can you go up and help him?',
 bakery:"Mrs Lee's oven is full and there's a line out the door. Can you go and help her?",
 paper:'Poor Grandpa Lau has a big bag of letters and tired legs. Can you help him?',
 'family-cards':'Auntie Fong has her photo cards out, but nobody to play with. Do you want to go and see her?',
 boxes:'A van just came for Mr Ho. So many boxes! Can you help him?',
 hopscotch:"School's out, and the children are looking for someone to play with. Do you want to go?",
 noodles:'Have you seen the noodle shop? People are waiting outside! Can you help Uncle Bo?',
 flowers:"Everyone wants flowers today. Lily can't keep up! Can you help her?",
 'fish-stall':"Uncle Chan's line goes all the way down the road today. Can you help him at his stall?",
 cards:'Mr Wu is sitting alone with his cards again. Do you want to play with him?',
 shelves:"May's shelves are empty and the van just came. Can you help her?",
 cafe:'Ben is running around like crazy at the café. Can you help him make the drinks?'};
// The day's goal while the errand is on: something she can picture.
const GOAL={farm:'Help Farmer Jo at his fruit stand.',bakery:'Help Mrs Lee at the bakery.',paper:'Help Grandpa Lau with the letters.',
 'family-cards':'Play cards with Auntie Fong.',boxes:'Help Mr Ho with the boxes.',hopscotch:'Play hopscotch with the children.',
 noodles:'Help Uncle Bo at the noodle shop.',flowers:'Help Lily sell flowers.','fish-stall':'Help Uncle Chan at the fish stall.',
 cards:'Play cards with Mr Wu.',shelves:'Help May stack the shelves.',cafe:'Help Ben make drinks.'};
// Her answers: the job reply she already uses with the bosses, "Yes, let's go!" for the games, one way to say no.
Errand.YES='Yes, I can help!';Errand.GO="Yes, let's go!";Errand.NO='Not today, sorry.';Errand.THANKS='Thank you so much!';Errand.OKAY='No problem!';
Errand.ASK=ASK;Errand.GOAL=GOAL;

// Where she finds a job: a person first (the arrow goes over them), then a building, a January shop, a spot.
function places(j){return [].concat(j.at||[]).filter(Boolean)}
function where(j){const at=places(j),f=k=>{const a=at.find(a=>a[k]);return a&&a[k]};return f('person')||f('building')||f('shop')||f('spot')||null}
Errand.where=id=>{const j=window.Jobs&&Jobs.list[id];return j?where(j):null};
const tried=(s,id)=>!!(s.jobs&&s.jobs[id]&&typeof s.jobs[id]==='object'&&(s.jobs[id].n|0)>0);
const mine=s=>{const e=s&&s.errand;return e&&typeof e==='object'&&!Array.isArray(e)&&e.day===s.day&&typeof e.job==='string'?e:null};

// Today's errand: the first job in ORDER she hasn't tried yet, not at one of today's stops; after all, a different one each day.
// A lesson place's own person never sends her to their own work (Lily's street lesson and her flower stall).
const SAME={street:['flowers']};
Errand.pick=function(s){if(!s||!window.Jobs)return null;const day=(D().DAYS||[])[s.day-1]||[],here=window.Town&&Town.place;
 const own=[].concat(...day.map(id=>SAME[id]||[]));
 const ok=id=>{const j=Jobs.list[id];if(!j||!ASK[id]||own.includes(id)||(here&&j.place!==here))return false;const at=places(j);
  return !!where(j)&&!at.some(a=>day.includes(a.person)||day.includes(a.building)||day.includes(a.shop))};
 // Yesterday's favour never comes back the next day, and the ask turns over the first three she hasn't tried (16 Dec
 // audit: "I just saw Farmer Jo. Eggs everywhere..." came word for word 16 times in January when she didn't go).
 const e=s.errand,last=e&&typeof e==='object'&&e.day===s.day-1?e.job:'';
 let list=ORDER.filter(ok);if(!list.length)return null;
 // Several jobs share a game since 22 Dec (Market Counter at three stalls): a game she plays in a lesson yesterday, today or tomorrow,
 // or was sent to yesterday, waits when another job is free.
 const near=new Set(last&&Jobs.list[last]?[Jobs.list[last].game]:[]);if(window.Lessons&&Lessons.dayPlan)[s.day-1,s.day,s.day+1].forEach(d=>{if(d>0&&d<=((D().DAYS||[]).length))Lessons.dayPlan(d).games.forEach(g=>near.add(g))});
 const far=list.filter(id=>!near.has(Jobs.list[id].game));if(far.length)list=far;let left=list.filter(id=>!tried(s,id));
 if(left.length>1)left=left.filter(id=>id!==last);
 if(left.length)return left[s.day%Math.min(3,left.length)];
 const any=list.length>1?list.filter(id=>id!==last):list;return any[(s.day*5)%any.length]};
// No favour from him on a day the story gives him a moment at home (the fight on day 12, the cold tea on day 18).
const storyHome=s=>!!(window.LINES&&LINES.lines||[]).some(r=>r.shop==='home'&&r.day===s.day&&r.format!=='text');

// The favour, asked once a day at the end of the second visit.
Errand.offer=async function(sh){const s=S();if(!s||!sh||mine(s))return;if(sh===(D().SHOPS||{}).home&&storyHome(s))return;const id=Errand.pick(s);if(!id)return;
 const F=window.Formats,v=sh.voice||'nar';let yes=true;
 // the objective strip says what the favour is (in Chinese in easy months: curriculum/goals-zh.csv has a row per GOAL)
 if(F&&F.screen&&F.choose){const sc=F.screen({who:v,voice:v,title:window.UI?UI.nice(sh.name):sh.name,goal:GOAL[id]});sc.say(ASK[id],{voice:v});
  const game=window.Jobs&&Jobs.list[id]&&Jobs.list[id].pay===false;
  const r=await F.choose(sc,[{key:'y',text:game?Errand.GO:Errand.YES,ok:true},{key:'n',text:Errand.NO,ok:true}],{kind:'reply',any:true});yes=!(r&&r.picked&&r.picked.key==='n')}
 else if(window.UI)await UI.say(sh.npc,ASK[id],v);
 s.errand={day:s.day,job:id,state:yes?'on':'no'};save();
 if(window.UI)await UI.say(sh.npc,yes?Errand.THANKS:Errand.OKAY,v)};

// The goal while the errand is on (only between the second and the third stop).
Errand.quest=function(stop){const s=S(),e=mine(s);if(!e||e.state!=='on'||s.phase!=='tasks'||s.visit!==2)return null;
 const t=Errand.where(e.job);if(!t||!GOAL[e.job])return null;return{text:GOAL[e.job],say:GOAL[e.job],pic:'',target:t,errand:e.job}};

// One shift there (any result she didn't quit) finishes the errand; the goal goes back to the third stop.
Errand.worked=function(id){const s=S(),e=mine(s);if(!e||e.job!==id||e.state!=='on')return;e.state='done';save();
 try{if(window.ET&&ET.hud)ET.hud()}catch(_){}};

Errand.today=function(){const s=S(),e=mine(s);if(!e)return null;const j=window.Jobs&&Jobs.list[e.job];
 return{job:e.job,state:e.state,boss:j?j.boss:'',goal:GOAL[e.job]||'',tried:ORDER.filter(id=>tried(s,id))}};

function save(){try{if(window.ET&&ET.save)ET.save()}catch(_){}}
})();
