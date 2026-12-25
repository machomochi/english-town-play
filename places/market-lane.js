/* EnglishTown: Market Lane, February's place ("Short on rent", plans/story.md). 80 by 45 tiles in the new city.
   Layout from plans/02-february/february-plan.md section 3 (layout brief) and plans/world-plan.md "Feb: Market Lane": the Truck Yard
   and Wet Market Hall on the west, Tea Restaurant Row along the top, Temple Court in the north-east, Market Lane across
   the middle, Dry Goods Alley (Mrs Choi's rice shop), Bargain Street in the south-east, and the new flat on Home Lane.
   Every building faces down onto the lane in front of its door (3/4 view). Shape of this file: game/places/places.js.
   Lesson buildings use the shop ids of game/levels/02-february.js (veg, fishmarket, rice, chaa, icetea, clothes, bargain,
   nails, lucky, court, home). Stalls are talked to from the lane; shops have code-drawn rooms (places/visits.js) until
   Francis's rooms arrive. Plain script. Needs places.js. */
(function(){
'use strict';
if(!window.Places)return;
const W=80,H=45,g=Places.grid(W,H,'.');

/* ---------- ground ---------- */
// The city edge: a stone wall all round.
g.rect(0,0,W,1,'x').rect(0,0,1,H,'x').rect(W-1,0,1,H,'x').rect(0,H-1,W,1,'x');
// Truck Yard (trucks come by their own road, through the gate at the top) and the hall's back doors.
g.rect(1,1,17,11,'d').rect(9,12,2,2,'d');
// Wet Market Hall: one big floor under the roof.
g.rect(1,14,18,12,'r');
// Tea Restaurant Row, the lane along the top row of restaurants, from the hall to Temple Court.
g.rect(18,9,46,2,'a').rect(18,11,2,3,'a');
// Temple Court: quiet stone square at the far end, away from the trucks.
g.rect(64,1,15,13,'r');
// Market Lane, the loud street across the middle.
g.rect(1,26,63,3,'a');
// Two lanes up from Market Lane to Tea Restaurant Row; Dry Goods Alley off the second one.
g.rect(33,11,2,15,'a');
g.rect(41,16,2,10,'a').rect(41,16,21,2,'a');
// The east lane: Tea Restaurant Row down past Market Lane to Bargain Street.
g.rect(62,9,2,27,'a');
// Gate Road: down from Market Lane to the south gate; Home Lane off it to the west.
g.rect(38,29,3,15,'a');
g.rect(18,38,20,2,'a');
// Bargain Street: from Gate Road east to the way out to Central Square.
g.rect(41,34,38,2,'a');
// The steps up to the Rooftop Night Market (open in the evening).
g.rect(74,29,3,5,'t');
// The ways out stay open ground under their barriers.
g.rect(8,0,2,1,'d').rect(38,44,3,1,'a').rect(W-1,34,1,2,'a');

/* ---------- buildings ----------
   Lesson places keep the shop ids of game/levels/02-february.js. */
const B=[
 // Wet Market Hall: stalls under the roof
 {id:'veg',name:'Vegetables',kind:'stall',x:3,y:16,w:5,h:3,wall:'#dff0d0',band:'#3f8a52',roof:'#86c96a',open:1,npc:'grandma',who:'Auntie Ping',voice:'ping',say:'Come, come! Everything is fresh this morning.'},
 {id:'fishmarket',name:'Fish',kind:'stall',x:10,y:16,w:5,h:3,wall:'#d9eef6',band:'#2f6cb8',roof:'#85aacc',open:1,npc:'nurse',who:'Auntie Kam',voice:'kam',say:'Fresh fish! My brother caught these this morning!'},
 {id:'tofu',name:'Tofu',kind:'stall',x:3,y:21,w:5,h:3,wall:'#f6f0dc',band:'#c08a4e',roof:'#e8c48a'},
 {id:'meat',name:'Meat',kind:'stall',x:10,y:21,w:5,h:3,wall:'#f3d6d0',band:'#ce2e32',roof:'#ea5c5b'},
 // Tea Restaurant Row
 {id:'chaa',name:'Tea Restaurant',kind:'shop',x:22,y:3,w:8,h:6,dx:26,wall:'#f6e2c6',band:'#2f6c5a',roof:'#5e3a24',awning:['#2f6c5a','#faeb66'],open:1,npc:'waiter',who:'Fai',voice:'fai',say:'Sit anywhere. The menu is on the wall.'},
 {id:'noodlebar',name:'Noodles',kind:'shop',x:36,y:4,w:5,h:5,dx:38,wall:'#f6e2c6',band:'#ce2e32',roof:'#8a4a32',awning:['#ce2e32','#fbf0d6']},
 {id:'dumplings',name:'Dumplings',kind:'shop',x:43,y:4,w:5,h:5,dx:45,wall:'#fbeed6',band:'#c08a4e',roof:'#8a4a32',awning:['#c08a4e','#fbf0d6']},
 {id:'dessert',name:'Dessert',kind:'shop',x:50,y:4,w:6,h:5,dx:53,wall:'#fff5f8',band:'#b0527a',roof:'#7a3a5a',awning:['#e8a0b4','#fff5f8']},
 // Temple Court
 {id:'court',name:'Temple',kind:'temple',x:67,y:2,w:7,h:6,dx:70,wall:'#c8443a',band:'#f1d413',roof:'#3f8a52',open:1,npc:'passer-lee',who:'Old Mr Yuen',voice:'yuen',say:'Welcome. Mind the lanterns. The paint is still wet.'},
 // Dry Goods Alley
 {id:'rice',name:'Rice',kind:'shop',x:44,y:11,w:6,h:5,dx:47,wall:'#efe3d0',band:'#8a5a32',roof:'#6f6a5e',awning:['#c08a4e','#fbf0d6'],open:1,npc:'grandma',who:'Mrs Choi',voice:'choi',say:'Rice, oil and spices! I sell it all by weight.'},
 {id:'drygoods',name:'Dry goods',kind:'shop',x:52,y:12,w:5,h:4,dx:54,wall:'#e6d2b0',band:'#5e3a24',roof:'#6f6a5e'},
 // Market Lane, north side
 {id:'clothes',name:'Clothes',kind:'stall',x:21,y:22,w:5,h:4,dx:23,wall:'#f3e8f0',band:'#6b4a8a',roof:'#b0527a',open:1,npc:'boutique-owner',who:'Mui',voice:'mui',say:'New things every Friday! Have a look.'},
 {id:'icetea',name:'Ice cream',kind:'shop',x:27,y:21,w:5,h:5,dx:29,wall:'#fdf3e0',band:'#e87820',roof:'#7a7a72',awning:['#faeb66','#fdf3e0'],open:1,npc:'passer-bo',who:'Leo',voice:'leo',say:'Hey! Lemon tea or ice cream?'},
 {id:'nails',name:'Nails',kind:'shop',x:36,y:21,w:4,h:5,dx:38,wall:'#fff5f8',band:'#b0527a',roof:'#7a3a5a',awning:['#e8a0b4','#fff5f8'],open:1,npc:'passer-lily',who:'Kiki',voice:'kiki',say:'Hi, gorgeous! Sit, sit. What colour today?'},
 {id:'lucky',name:'Lucky draw',kind:'stall',x:44,y:22,w:4,h:4,dx:46,wall:'#faeb66',band:'#ce2e32',roof:'#ce2e32',open:1,npc:'driver',who:'Mr Luk',voice:'luk',say:'Lucky draw! Lucky draw! Everyone wins today!'},
 {id:'snacks',name:'Snacks',kind:'stall',x:50,y:22,w:4,h:4,dx:52,wall:'#fbeed6',band:'#e87820',roof:'#e87820'},
 {id:'phones',name:'Phones',kind:'shop',x:55,y:21,w:6,h:5,dx:58,wall:'#e6eef6',band:'#3d6895',roof:'#3d4f6e'},
 // Home Lane: the new flat (Mr Lau lives downstairs) and the next building
 {id:'home',name:'Home',kind:'tong',x:22,y:32,w:6,h:6,dx:25,wall:'#e6d2b0',band:'#6b7fa8',roof:'#6f6a5e',open:1,word:'home'},
 {id:'flats',name:'Flats',kind:'tong',x:30,y:33,w:5,h:5,dx:32,wall:'#d6dfe6',band:'#3d4f6e',roof:'#6f6a5e'},
 // Bargain Street, north side
 {id:'bargain',name:'Bargains',kind:'stall',x:50,y:30,w:5,h:4,dx:52,wall:'#efe3d0',band:'#5e3a24',roof:'#8a4a32',open:1,npc:'office-man',who:'Tony',voice:'tony',say:'Shoes, bags, belts! Best price on the street!'},
 {id:'bags',name:'Bags',kind:'stall',x:56,y:30,w:4,h:4,dx:58,wall:'#f3c9d6',band:'#b0527a',roof:'#e8a0b4'},
 {id:'watches',name:'Watches',kind:'stall',x:65,y:30,w:4,h:4,dx:67,wall:'#d9dde6',band:'#2b3e5c',roof:'#85aacc'}
];

/* ---------- things ---------- */
const T=[],add=(p,x,y,o)=>T.push(Object.assign({p,x,y},o||{}));
// the Truck Yard: crates waiting, a parked truck
[[3,3],[5,3],[3,5],[13,4],[15,4],[14,7]].forEach(([x,y])=>add('crates',x,y));add('car',6,8,{w:3,h:1});
// the hall: vegetable crates and sacks beside the stalls
[[2,19],[8,19],[15,19]].forEach(([x,y])=>add('veg-crate',x,y));add('sacks',16,22);add('sacks',2,24);
// Dry Goods Alley: sacks of rice outside Mrs Choi's
add('sacks',43,14);add('sacks',50,14);
// Tea Restaurant Row: tables out on the lane
add('cafe-table',31,9);add('cafe-table',20,9);
// Temple Court: trees and benches round the square
[[65,2],[77,2],[65,11],[77,11]].forEach(([x,y])=>add('tree',x,y));add('bench',66,9);add('bench',75,9);add('planter',68,11);add('planter',72,11);
// street furniture
[[6,29],[18,29],[30,29],[48,29],[60,29],[42,36],[56,36],[70,36],[37,40],[20,40]].forEach(([x,y])=>add('street-lamp',x,y));
add('bin',32,25);add('bin',61,29);add('hydrant',40,25);add('mailbox',28,40);
// Bargain Street: capsule machines and a crate of odds and ends
add('capsule',70,33);add('capsule',71,33);add('capsule',72,33);add('crates',61,32);
// the minibus stop on Gate Road
add('sign-stop',41,41);add('bench',42,42);
// Home Lane: a planter by the door, washing up on the flats
add('planter',21,37);add('washing',30,40,{w:3});

/* ---------- ways out: each closed for a natural reason ---------- */
const exits=[
 {id:'south',x:38,y:44,w:3,h:1,bx:38,by:43,to:'old-town',name:'Old Town',month:99,closed:"Old Town is far away now. You live in Market Lane."},
 {id:'east',x:W-1,y:34,w:1,h:2,bx:W-2,by:34,to:'central-square',name:'Central Square',month:3,closed:"The road to the square is being painted. Come back in March."},
 {id:'trucks',x:8,y:0,w:2,h:1,bx:8,by:1,to:'truck-road',name:'Truck road',month:99,closed:"Trucks only! Be careful."}];

/* ---------- named areas (the map shows these names) and spots ---------- */
const areas=[
 {id:'truck-yard',name:'Truck Yard',x:1,y:1,w:17,h:13},
 {id:'wet-market',name:'Wet Market Hall',x:1,y:14,w:18,h:12},
 {id:'tea-row',name:'Tea Restaurant Row',x:18,y:1,w:46,h:10},
 {id:'temple-court',name:'Temple Court',x:64,y:1,w:15,h:13},
 {id:'dry-goods',name:'Dry Goods Alley',x:35,y:11,w:27,h:9},
 {id:'market-lane',name:'Market Lane',x:1,y:20,w:61,h:9},
 {id:'home-lane',name:'Home Lane',x:1,y:29,w:37,h:15},
 {id:'gate-road',name:'Gate Road',x:38,y:29,w:3,h:15},
 {id:'bargain',name:'Bargain Street',x:41,y:29,w:38,h:15},
 {id:'east-lane',name:'Market Lane',x:62,y:14,w:17,h:15}];
const spots=[
 {id:'gate',name:'Market gate',x:38,y:42,w:3,h:2},
 {id:'bus-stop',name:'Minibus stop',x:41,y:40,w:2,h:3},
 {id:'capsules',name:'Capsule machines',x:70,y:33,w:3,h:1},
 {id:'rooftop',name:'Rooftop Night Market',x:74,y:29,w:3,h:5,say:'The Rooftop Night Market opens in the evening.'},
 {id:'yard',name:'Truck Yard',x:1,y:1,w:17,h:11},
 {id:'temple-square',name:'Temple Court',x:64,y:8,w:15,h:6,word:'lantern'}];

/* ---------- people standing outdoors ---------- */
// Mr Lau, the landlord, at his door downstairs; Slick Sam's folding table on Bargain Street on day 15 only (plans/story.md).
const feb=()=>window.ET&&ET.S&&ET.S().month===2;
const people=[
 {id:'mrlau',who:'clerk',x:21,y:39,dir:'down',name:'Mr Lau',voice:'mrlau',say:["Rent is due every ten days.","Good morning. Wipe your feet, please.","The stairs are clean. Keep them clean."]},
 {id:'slicksam',who:'barista',x:46,y:36,dir:'down',name:'Sam',when:()=>feb()&&ET.S().day===15,voice:'sam',say:["Rice cooker! Half price! Today only!","Very good quality. Trust me!"]},
 {id:'porter',who:'driver',x:12,y:10,dir:'down',name:'Mr Ho',voice:'ho',say:["These crates are heavy!","The trucks come every morning at five."]}];

/* ---------- town life (js/alive.js) ---------- */
const alive={
 lamps:[[6,29],[18,29],[30,29],[48,29],[60,29],[42,36],[56,36],[70,36],[37,40],[20,40]],
 benches:[[66,9],[75,9],[42,42]],
 flowers:[],
 secrets:[{id:'cat',r:18}],
 walkers:{},
 cats:[[16,12,'sleep'],[60,33],[24,40,'sleep'],[76,12]],
 fountain:null};

/* ---------- where he waits in the evening (ui/parts/pickup.js; the nights are in plans/story.md) ----------
   where: the place as the mission says it; {tx, ty}: where he stands; with: where a keeper stands beside him on nights that name one. Unknown ids fall back to a building's door or a spot. */
const wait={
 stairs:{where:'the stairs',tx:26,ty:39,with:{tx:27,ty:39}}, flat:{where:'your door',tx:24,ty:39,with:{tx:25,ty:39}}, laudoor:{where:"Mr Lau's",tx:20,ty:39,with:{tx:22,ty:39}},
 tea:{where:'the tea restaurant',tx:27,ty:10,with:{tx:28,ty:10}}, hall:{where:'the market hall',tx:16,ty:26,with:{tx:17,ty:26}}, minibus:{where:'the minibus stop',tx:42,ty:41,with:{tx:42,ty:40}},
 icecream:{where:"Leo's",tx:30,ty:27,with:{tx:31,ty:27}}, gate:{where:'the market gate',tx:39,ty:42,with:{tx:40,ty:42}}, bargain:{where:"Tony's",tx:53,ty:35,with:{tx:54,ty:35}},
 veg:{where:"Auntie Ping's",tx:6,ty:20,with:{tx:7,ty:20}}, clothes:{where:"Mui's",tx:24,ty:27,with:{tx:25,ty:27}}, lucky:{where:'the lucky draw',tx:47,ty:27,with:{tx:48,ty:27}},
 nails:{where:"Kiki's",tx:39,ty:27,with:{tx:40,ty:27}}, temple:{where:'Temple Court',tx:70,ty:9,with:{tx:71,ty:9}}, nymarket:{where:'the New Year market',tx:45,ty:10,with:{tx:46,ty:10}}};

Places.add({id:'market-lane',title:'Market Lane',month:2,W,H,ground:g,paved:'.arpt',areas,B,things:T,people,exits,spots,wait,
 start:{tx:25,ty:39},BF:{tx:27,ty:39},DRIVER:{tx:41,ty:42},busStop:{tx:40,ty:41},
 lost:[[6,27],[20,27],[34,18],[45,27],[57,27],[62,20],[30,39],[39,36],[50,35],[70,12]],
 alive,
 city:{x:.41,y:.82}});
})();
