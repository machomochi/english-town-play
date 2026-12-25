/* EnglishTown: what happens at the buildings, people, spots and ways out of a place that are not January lessons.
   main.js asks Visits for these; lessons (D.SHOPS) stay in main.js. Jobs (game/jobs/) plug in through
   Visits.jobHook(building) when that file is loaded.
   Plain script, registers window.Visits. Needs places.js, js/core/rooms.js, ui (UI.say). */
(function(){
'use strict';
const Visits={};window.Visits=Visits;
const T=16;
const say=(who,line,voice,pic)=>window.UI&&UI.say?UI.say(who,line,voice||'nar',pic||''):Promise.resolve();
const nice=s=>window.UI&&UI.nice?UI.nice(s):s;

/* People and the cat need their sheets listed for js/core/actors.js (the new townspeople share the nine looks). */
function people(){const W=window.Actors&&Actors.WHO;if(!W)return;['grandma','office-man','student','passer-bo','passer-lee','passer-lily','waiter','driver','barista','clerk','nurse','boutique-owner'].forEach(k=>{if(!W[k])W[k]={walk:1,talk:1};else W[k].walk=1})}

/* ---------- insides made from a building's kind ----------
   A room is 20 by 11 tiles like the January shops (rows 0-2 wall, 3-10 floor, doorway at 9-10). */
const LAYOUT={
 shop:(b)=>({wall:b.wall?shade(b.wall,-.25):'#c8b8a0',wall2:shade(b.wall||'#c8b8a0',-.32),trim:'#f3efe2',floor:'plank',fc:['#c8945c','#b8844e','#a87444'],counter:['#f2ead3',b.band||'#8a5a32'],
  walls:[{p:'sign',x:7,y:.6,w:6,h:.9,text:b.name,bg:b.band||'#5e3a24',col:'#ffffff'},{p:'window',x:15.5,y:.5,w:2.6,h:1.6,curtain:b.band||'#e8bc42'},{p:'clock',x:2.5,y:.5,w:1,h:1}],
  things:[{p:'counter',x:4,y:4,w:12},{p:'register',x:12,y:4,lift:40,dy:1},{p:'shop-shelf',x:.5,y:3,goods:goods(b)},{p:'shop-shelf',x:16.5,y:3,goods:goods(b).slice().reverse()},
   {p:'shop-shelf',x:16.5,y:7,goods:goods(b)},{p:'plant-tall',x:1,y:7},{p:'mat',x:9,y:10}]}),
 school:(b)=>({wall:'#e8dcc0',wall2:'#dccfae',trim:'#f3efe2',floor:'plank',fc:['#c8945c','#b8844e','#a87444'],
  walls:[{p:'sign',x:5,y:.5,w:10,h:1.4,text:'ABC',bg:'#2f5a3a',col:'#ffffff'},{p:'clock',x:16,y:.5,w:1,h:1},{p:'window',x:1,y:.5,w:2.6,h:1.6,curtain:'#85aacc'}],
  things:[{p:'desk',x:3,y:5},{p:'chair',x:3,y:6},{p:'desk',x:7,y:5},{p:'chair',x:7,y:6},{p:'desk',x:12,y:5},{p:'chair',x:12,y:6},{p:'desk',x:16,y:5},{p:'chair',x:16,y:6},
   {p:'desk',x:3,y:8},{p:'desk',x:16,y:8},{p:'plant-tall',x:18,y:3},{p:'mat',x:9,y:10}]}),
 temple:(b)=>({wall:'#8e1c22',wall2:'#7a161c',trim:'#f1d413',floor:'tile',fc:['#a59c88','#958c78'],counter:['#c08a4e','#8e1c22'],
  walls:[{p:'sign',x:6,y:.5,w:8,h:1.2,text:'PEACE',bg:'#2b2b2b',col:'#f1d413'},{p:'picture',x:1.5,y:.6,w:1.4,h:1.1},{p:'picture',x:17,y:.6,w:1.4,h:1.1}],
  things:[{p:'counter',x:4,y:4,w:12},{p:'plant-tall',x:1,y:3},{p:'plant-tall',x:18,y:3},{p:'stool',x:6,y:7},{p:'stool',x:13,y:7},{p:'mat',x:9,y:10}]}),
 hut:(b)=>({wall:'#8a5a32',wall2:'#7a4e2a',trim:'#c08a4e',floor:'plank',fc:['#a87444','#986a3e'],counter:['#c08a4e','#5e3a24'],
  walls:[{p:'window',x:3,y:.5,w:2.6,h:1.6,curtain:'#2f6cb8'},{p:'picture',x:15,y:.6,w:1.4,h:1.1}],
  things:[{p:'counter',x:4,y:4,w:12},{p:'cabinet',x:1,y:3},{p:'stool',x:15,y:7},{p:'mat',x:9,y:10}]})};
LAYOUT.farmhouse=LAYOUT.hut;LAYOUT.house=LAYOUT.hut;
function shade(hex,k){return window.Pix?Pix.shade(hex,k):hex}
const GOODS={bakery:['#c68366','#e8c48a','#f3d98b','#a0522d'],noodles:['#faeb66','#f3f5f6','#ea5c5b','#c08a4e'],stationery:['#ea5c5b','#3d6895','#faeb66','#67bb92'],
 bookshop:['#3d6895','#b0527a','#3f8a52','#e87820','#f3f5f6'],laundromat:['#f3f5f6','#85aacc','#ccd1d7'],barber:['#ce2e32','#f3f5f6','#3d6895'],tailor:['#b0527a','#3d6895','#faeb66','#f3f5f6'],shoes:['#5e3a24','#2b2b2b','#ea5c5b']};
function goods(b){return GOODS[b.id]||['#c68366','#faeb66','#f3f5f6','#ea5c5b']}
// Rooms for every open building of a place that has none yet. Stalls and huts with no npc are talked to at the counter outside.
Visits.rooms=function(pl){if(!pl||!window.Rooms)return;people();
 pl.B.forEach(b=>{if(!b.open||Visits.outside(b)||Rooms.ROOM[b.id])return;const mk=LAYOUT[b.kind]||LAYOUT.shop,R=window.Rooms&&Rooms.small?Rooms.small(b):mk(b);if(b.npc)R.npc=b.npc;Rooms.ROOM[b.id]=R})};
Visits.isLesson=id=>!!(window.DATA&&DATA.SHOPS&&DATA.SHOPS[id]);
Visits.building=id=>{const pl=Places.current();return pl&&pl.B.find(b=>b.id===id)};
// A building she talks to from the street (a stall) instead of going in.
Visits.outside=b=>!!b&&b.kind==='stall';

/* ---------- talking ---------- */
const seen={};
// At the counter of a building that has no lesson: the person there says their line, then offers work if there is a job.
Visits.counter=async function(id){const b=Visits.building(id);if(!b)return;const who=nice(b.who||b.name);
 const lines=[].concat(b.say||'Hello! Nice to see you.');const line=lines[(seen[id]=(seen[id]||0)+1)%lines.length];
 // today's errand is this building's job (game/jobs/errand.js): straight to the work
 const er=window.Errand&&Errand.today&&Errand.today();if(er&&er.state==='on'&&b.job===er.job&&Visits.jobHook){await Visits.jobHook(b,who);return}
 // the day's short store visit with its own words (game/levels/january-stores.js), once a day
 if(Visits.storeHook&&await Visits.storeHook(b))return;
 // food to buy (game/jobs/buy.js); "Do you need any help today?" there leads to the job
 if(Visits.buyHook&&Visits.buyHook.has(id)){const r=await Visits.buyHook(id,who,!!(b.job&&Visits.jobHook));if(r==='job')await Visits.jobHook(b,who);return}
 if(Visits.jobHook&&b.job){const done=await Visits.jobHook(b,who);if(done)return}
 await say(who,line,b.voice)};
Visits.person=async function(q){if(q.job&&Visits.jobHook){const done=await Visits.jobHook(q,nice(q.name));if(done)return}const n=(seen['p:'+q.id]=(seen['p:'+q.id]||0)+1)-1;await say(nice(q.name),q.say[n%q.say.length],q.voice)};
Visits.exit=e=>say('',e.closed||'This way is closed for now.','nar');
Visits.spot=async function(s){if(typeof s.act==='function')return s.act();if(s.say)return say(nice(s.name),s.say,'nar')};

/* ---------- where she arrives after changing place ---------- */
Visits.arrive=function(pl,fromId){const e=pl.exits.find(x=>x.to===fromId);if(e){const tx=Math.min(pl.W-2,Math.max(1,e.x+(e.w>1?0:e.x===0?2:-2))),ty=Math.min(pl.H-2,Math.max(1,e.y+(e.h>1?1:e.y===0?2:-2)));return{x:tx*T+8,y:ty*T+12}}
 const s=pl.start||{tx:pl.W>>1,ty:pl.H>>1};return{x:s.tx*T+8,y:s.ty*T+12}};
})();
