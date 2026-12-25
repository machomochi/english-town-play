/* EnglishTown: Old Town, her home town (January). 80 by 45 tiles, 8 areas, over 30 buildings and spots, 5 ways out.
   Layout from plans/world-plan.md "Old Town in detail" and plans/world/old-town-layout.png. Every building faces
   down onto the road, lane or path in front of its door (3/4 view). Shape of this file: game/places/places.js.
   Plain script. Needs places.js. */
(function(){
'use strict';
if(!window.Places)return;
const W=80,H=45,g=Places.grid(W,H,'g');

/* ---------- ground ---------- */
// The town edge: a hedge all round; the harbour along the bottom.
g.rect(0,0,W,1,'h').rect(0,0,1,39,'h').rect(W-1,0,1,39,'h');
g.rect(0,39,W,2,'p').rect(0,41,W,4,'W');
// Old Street, the main street, across the middle; pavements on both sides.
g.rect(0,20,W,1,'.').rect(0,21,W,2,'=').rect(0,23,W,1,'.');
// Temple Lane, the back lane along the top row of buildings (ends at the wish tree by the stream).
g.rect(2,10,49,2,'a');
// School Road and North Road, up from Old Street to the town edge.
g.rect(16,1,1,19,'.').rect(17,0,2,20,'=').rect(19,1,1,19,'.');
g.rect(38,1,1,14,'.').rect(39,0,2,15,'=').rect(41,1,1,14,'.');
// Banyan Square in the middle: plaza stone, no cars.
g.rect(36,15,10,13,'r');
// Pocket park with hopscotch, and the empty lot ("Coming soon").
g.rect(2,12,13,3,'r');g.rect(42,12,7,3,'d');
// Home Lane: down from Old Street, then along her row of homes to the street cats yard.
g.rect(11,24,2,8,'a').rect(2,30,31,2,'a');
// Cat Alley: the narrow shortcut from Old Street to Home Lane.
g.rect(28,24,1,6,'a');
// The secret garden behind its hedge, gate on Cat Alley.
g.rect(20,24,8,6,'h').rect(21,25,6,4,'g').set(27,27,'a');
// Street cats yard at the end of Home Lane.
g.rect(33,28,6,7,'d');
// Harbour Steps down to the sea, then the fishing pier.
g.rect(48,24,2,13,'t').rect(48,39,2,2,'t').rect(48,41,2,4,'k');
// A path along the back of Harbour Steps' houses, ending at the sitting-out garden.
g.rect(50,30,21,2,'a').rect(71,27,7,6,'r');
// Harbour Road: from the fish stall to the boat hut; a little forecourt at each end.
g.rect(34,36,36,1,'.').rect(34,37,36,2,'=').rect(26,36,8,3,'.').rect(70,37,7,2,'.');
// The ferry pier (closed until July).
g.rect(62,41,2,4,'k');
// The stream: down from the hills, then east along the back of the shops; Riverside Farm on the flat land beside it.
g.rect(52,0,2,13,'w').rect(52,13,28,2,'w');
// Hill Road: up from Old Street, over the stream bridge, past the farm track, then up the hill to the lookout.
g.rect(63,15,2,5,'d').rect(63,13,2,2,'b');
for(let y=12;y>=4;y--)g.rect(63+(12-y),y,3,1,'d');
g.rect(70,1,9,4,'u').rect(70,0,9,1,'h');
// The farm: yard, the track down to Hill Road, two fields.
g.rect(55,8,11,1,'d').rect(60,6,6,2,'d').rect(60,8,2,5,'d').rect(54,11,10,2,'d');
g.rect(54,9,6,2,'f').rect(62,9,3,2,'f');
// The ways out stay open ground under their barriers.
g.rect(0,20,1,4,'.').rect(0,21,1,2,'=').rect(W-1,20,1,4,'.').rect(W-1,21,1,2,'=');

/* ---------- buildings ----------
   Lesson buildings keep their ids (cafe, lumi, clinic, mart, home), so lessons, saves and the playthrough check work. */
const B=[
 // Temple Lane row
 {id:'school',name:'School',kind:'school',x:3,y:4,w:10,h:6,dx:8,wall:'#f2e6c8',band:'#3d6895',roof:'#b2513a',open:1,npc:'look-2',who:'Miss Chen',voice:'chen',say:'Hello! The children are in class. Come back after school!'},
 {id:'stationery',name:'Pens',kind:'shop',x:20,y:5,w:5,h:5,dx:23,wall:'#fdf3e0',band:'#3f8a52',roof:'#6f8a7e',awning:['#3f8a52','#fbf0d6'],open:1,npc:'student',say:'Hi! We have pens, paper and stickers.'},
 {id:'bookshop',name:'Books',kind:'shop',x:26,y:5,w:5,h:5,dx:29,wall:'#efe3d0',band:'#7a3a5a',roof:'#5e3a24',open:1,npc:'grandma',say:'Hello, dear. Take your time and look around.'},
 {id:'laundromat',name:'Wash',kind:'shop',x:31,y:4,w:6,h:6,dx:35,wall:'#e6eef6',band:'#3d6895',roof:'#7a7a72',awning:['#85aacc','#f3f5f6'],open:1,npc:'passer-lily',say:'Hi! The machines are all busy today.'},
 {id:'temple',name:'Temple',kind:'temple',x:42,y:4,w:7,h:6,dx:45,wall:'#c8443a',band:'#f1d413',roof:'#3f8a52',open:1,npc:'grandma',who:'the temple keeper',say:'Welcome. You can make a wish at the tree.'},
 {id:'farmhouse',name:'Farm',kind:'farmhouse',x:55,y:3,w:5,h:5,dx:56,wall:'#f2e2c4',band:'#8a4a32',roof:'#b2513a',open:1,npc:'jo',who:'Farmer Jo',voice:'jo',say:'Hello! The hens are laying well today.'},
 {id:'barn',name:'Barn',kind:'barn',x:61,y:2,w:5,h:4,dx:63,wall:'#b2513a',band:'#f3efe2',roof:'#6f6a5e',dy:6},
 // Old Street, north side
 {id:'bakery',name:'Bakery',kind:'shop',x:2,y:15,w:6,h:5,dx:7,wall:'#fbeed6',band:'#c08a4e',roof:'#8a4a32',awning:['#c08a4e','#fbf0d6'],open:1,npc:'grandma',who:'Mrs Lee',voice:'mrslee',say:'Good morning! The bread is still warm.'},
 {id:'cafe',name:'Café',x:9,y:15,w:6,h:5,wall:'#f4ecd8',band:'#5a3a22',roof:'#8a4a32',awning:['#ce2e32','#fbf0d6'],open:1,word:'café'},
 {id:'lumi',name:'Lumi',x:20,y:15,w:6,h:5,wall:'#fff5f8',band:'#b0527a',roof:'#7a3a5a',awning:['#e8a0b4','#fff5f8'],open:1},
 {id:'barber',name:'Barber',kind:'shop',x:27,y:15,w:4,h:5,dx:29,wall:'#eef3f6',band:'#2b3e5c',roof:'#3d4f6e',awning:['#ce2e32','#f3f5f6'],open:1,npc:'office-man',who:'Mr Kwok',say:'Hello! A little shorter today?'},
 {id:'flowers',name:'Flowers',kind:'stall',x:32,y:16,w:3,h:4,dx:34,wall:'#f3c9d6',band:'#3f8a52',roof:'#e8a0b4',open:1,npc:'passer-lily',who:'Lily',voice:'lily',say:'Hi! These roses came in this morning.'},
 {id:'mart',name:'Shop',x:47,y:15,w:7,h:5,wall:'#eef3e2',band:'#e87820',roof:'#7a7a72',awning:['#e87820','#fbf0d6'],open:1,word:'shop'},
 {id:'noodles',name:'Noodles',kind:'shop',x:55,y:15,w:6,h:5,dx:58,wall:'#f6e2c6',band:'#ce2e32',roof:'#5e3a24',awning:['#ce2e32','#faeb66'],open:1,npc:'waiter',who:'Uncle Bo',voice:'unclebo',say:'Hi! Sit down. The soup is hot today.'},
 {id:'clinic',name:'Clinic',x:72,y:15,w:6,h:5,wall:'#fafafa',band:'#3aa66a',roof:'#6f8a7e',open:1,word:'clinic'},
 // Home Lane
 {id:'home',name:'Home',x:3,y:25,w:6,h:5,wall:'#f2e2c4',band:'#6b7fa8',roof:'#3d5a9a',open:1,word:'home'},
 {id:'fong',name:'Fong',kind:'house',x:14,y:25,w:5,h:5,dx:16,wall:'#e8d8c0',band:'#7a4a2e',roof:'#8a4a32',npc:'grandma',who:'Auntie Fong'},
 {id:'ho',name:'Ho',kind:'house',x:29,y:25,w:4,h:5,dx:31,wall:'#dfe6d4',band:'#3a704f',roof:'#3d5a9a'},
 // Harbour Steps path
 {id:'tailor',name:'Tailor',kind:'shop',x:51,y:25,w:6,h:5,dx:55,wall:'#f3e8f0',band:'#6b4a8a',roof:'#4a3a5e',awning:['#b0527a','#fff5f8'],open:1,npc:'boutique-owner',who:'Mrs Yip',voice:'yip',say:'Hello! Do you need anything sewn today?'},
 {id:'lau',name:'Lau',kind:'tong',x:58,y:24,w:6,h:6,dx:62,wall:'#e6d2b0',band:'#5e3a24',roof:'#6f6a5e'},
 {id:'kwan',name:'Kwan',kind:'tong',x:65,y:24,w:5,h:6,dx:68,wall:'#d6dfe6',band:'#3d4f6e',roof:'#6f6a5e'},
 // Harbour Road
 {id:'fish',name:'Fish',kind:'stall',x:27,y:32,w:6,h:4,dx:30,wall:'#d9eef6',band:'#2f6cb8',roof:'#85aacc',open:1,npc:'look-11',who:'Uncle Chan',voice:'chan',say:'Fresh fish! Caught this morning!'},
 {id:'shoes',name:'Shoes',kind:'shop',x:40,y:31,w:5,h:5,dx:42,wall:'#efe3d0',band:'#5e3a24',roof:'#8a4a32',open:1,npc:'office-man',who:'Uncle Ming',voice:'ming',say:'Hello! Are your shoes all right?'},
 {id:'boathut',name:'Boats',kind:'hut',x:70,y:33,w:6,h:4,dx:74,wall:'#c08a4e',band:'#2f6cb8',roof:'#3d5a9a',open:1,npc:'look-4',who:'Mr Tam',voice:'tam',say:'Hi! The sea is so calm today.'}
];

/* ---------- things ---------- */
const T=[],add=(p,x,y,o)=>T.push(Object.assign({p,x,y},o||{}));
// trees: town edge, gardens, orchard on the hill, along the stream
[[2,2],[6,1],[10,2],[14,1],[22,2],[27,1],[33,2],[45,1],[49,2],[1,13],[15,13],[36,13],[46,12],
 [22,13],[25,12],[59,13],[61,14],[1,24],[9,24],[19,24],[45,24],[47,28],[46,33],[1,32],[6,35],[12,33],[20,36],[25,34],
 [51,33],[55,33],[60,32],[66,33],[77,33],[77,24],[71,24],[56,2],[50,1],[68,15]].forEach(([x,y])=>add('tree',x,y));
// the apple orchard on the hill, in rows beside Hill Road
[[72,8],[75,8],[78,7],[71,11],[74,11],[77,11],[69,1],[66,2]].forEach(([x,y])=>add('apple-tree',x,y));
// the banyan tree in the middle of the square, with benches round it
add('banyan',40,22,{w:2,h:2});
// bushes and flower beds
[[8,13],[19,12],[37,12],[3,24],[16,24],[34,24],[46,26],[78,28],[70,26],[2,37],[30,38],[44,35],[56,36]].forEach(([x,y])=>add('bush',x,y));
[[13,12],[24,24],[38,14],[43,14],[36,26],[44,26],[22,26],[24,27],[67,35],[52,36]].forEach(([x,y])=>add('flowers',x,y));
// Grandpa Lau's old history books, in two piles on the bench beside him (plans/the-year.md, "Seeds"; his moment is lau-s1, day 13)
add('books',38.1,17,{lift:14,dy:1});add('books',38.7,17,{lift:14,dy:1});
// stalls in Banyan Square: herbal tea and the newsstand
add('stall-tea',37,24,{w:2,h:1,npc:1});add('stall-news',43,24,{w:2,h:1,npc:1});
// the bus stop: sign, shelter bench, the minibus waiting on the road
add('sign-stop',73,19);add('bus',67,21);add('bin',66,19);
// street furniture
add('mailbox',10,29);add('hydrant',31,20);add('hydrant',61,23);add('bin',16,23);add('bin',46,23);
// pocket park: swings and a slide; school playground fence
add('swings',3,12,{w:3,h:1});add('fence',3,10,{w:0}); // (placeholder removed below)
// capsule machines by the laundromat; the wish tree by the temple; the empty lot's fence and sign
add('capsule',30,12);add('capsule',31,12);add('capsule',32,12);
add('wish-tree',49,6,{w:2,h:2});
add('fence',42,14,{w:3});add('fence',46,14,{w:3});add('sign-soon',45,13);
// washing lines in the back yards; the community garden
add('washing',3,33,{w:3});add('washing',8,34,{w:3});add('washing',15,33,{w:3});
// street cats yard: crates and a fence
add('crates',35,29);add('crates',37,33);add('fence',34,34,{w:5});add('fence',38,28,{w:1});
// the farm: hen house, fences round the fields
add('henhouse',66,4,{w:2,h:1});add('fence',54,8,{w:1});
// the lookout: a bench and a telescope over the whole city
add('bench',73,2);add('telescope',77,2);
// the harbour: sea-view bench, the ferry tied up, a boat by the boat hut
add('bench',56,39);add('ferry',64,42);add('boat',73,41,{w:3,h:1});add('sign-ferry',61,40);
// sitting-out garden at the end of the Harbour Steps path
add('bench',72,28);add('bench',75,30);add('planter',74,32);
// remove the placeholder entry
for(let i=T.length-1;i>=0;i--)if(T[i].p==='fence'&&T[i].w===0)T.splice(i,1);

/* ---------- ways out: each closed for a natural reason until its month ---------- */
const exits=[
 {id:'west',x:0,y:20,w:1,h:4,bx:1,by:21,to:'green-park',name:'Green Park',month:4,closed:"The park path is still being built. It opens in April."},
 {id:'east',x:W-1,y:20,w:1,h:4,bx:W-2,by:21,to:'central-square',name:'Central Square',month:3,closed:"Road works! The minibus to Central Square starts in March."},
 {id:'north',x:39,y:0,w:2,h:1,bx:39,by:1,to:'market-lane',name:'Market Lane',month:2,closed:"Wet paint! The gate to Market Lane opens in February."},
 {id:'school-top',x:17,y:0,w:2,h:1,bx:17,by:1,to:'fashion-avenue',name:'Fashion Avenue',month:10,closed:"This road is closed until October."},
 {id:'ferry',x:62,y:44,w:2,h:1,bx:62,by:41,to:'sunny-island',name:'Sunny Island',month:7,closed:"The ferry to Sunny Island starts in July."}];

/* ---------- named areas (the map shows these names) and spots ---------- */
const areas=[
 {id:'old-street',name:'Old Street',x:0,y:15,w:36,h:9},{id:'old-street-e',name:'Old Street',x:46,y:15,w:34,h:9},
 {id:'banyan',name:'Banyan Square',x:36,y:15,w:10,h:13},
 {id:'home-lane',name:'Home Lane',x:2,y:24,w:31,h:15},
 {id:'cat-alley',name:'Cat Alley',x:20,y:24,w:9,h:6},
 {id:'school-road',name:'School Road',x:2,y:1,w:30,h:14},
 {id:'north-road',name:'North Road',x:31,y:1,w:21,h:14},
 {id:'harbour',name:'Harbour Road',x:26,y:28,w:54,h:17},
 {id:'hill-road',name:'Hill Road',x:52,y:0,w:28,h:15}];
const spots=[
 {id:'banyan',name:'Banyan Square',x:39,y:21,w:4,h:4,word:'tree'},
 {id:'pocket-park',name:'Pocket park',x:2,y:12,w:13,h:3},
 {id:'playground',name:'Playground',x:3,y:10,w:9,h:2},
 {id:'capsules',name:'Capsule machines',x:30,y:12,w:3,h:1},
 {id:'wish-tree',name:'Wish tree',x:49,y:6,w:2,h:2},
 {id:'lot',name:'Coming soon',x:42,y:12,w:7,h:3},
 {id:'secret-garden',name:'Secret garden',x:21,y:25,w:6,h:4},
 {id:'cats',name:'Street cats',x:33,y:28,w:6,h:7},
 {id:'mailbox',name:'Mailbox',x:10,y:29,w:1,h:1},
 {id:'bus-stop',name:'Bus stop',x:66,y:18,w:10,h:3},
 {id:'pier',name:'Pier',x:48,y:39,w:2,h:6,word:'water'},
 {id:'sea-view',name:'Sea view',x:55,y:39,w:3,h:2},
 {id:'bridge',name:'Stream bridge',x:63,y:13,w:2,h:2},
 {id:'fields',name:'Riverside Farm',x:54,y:2,w:13,h:11},
 {id:'lookout',name:'Lookout',x:70,y:1,w:9,h:4},
 {id:'sitting-out',name:'Sitting-out garden',x:71,y:27,w:7,h:6}];

/* ---------- people standing outdoors ----------
   Each stands on open ground, never just north of a tree, the minibus or a building, where only a head would show
   (realism review #5, 18 Dec: Grandpa Lau and Mr Wu were behind the banyan, Farmer Jo behind a farm tree). */
const people=[
 {id:'lau',who:'passer-lee',x:36,y:18,dir:'down',name:'Grandpa Lau',voice:'lau',say:["Hello! Have you read the news today?","The old tree is older than me!","Lovely day for sitting outside."]},
 {id:'fong',who:'grandma',x:15,y:31,dir:'down',name:'Auntie Fong',voice:'fong',say:["Good morning, neighbour!","Have you eaten yet?","Come and play cards with me later."]},
 {id:'chen',who:'look-2',x:13,y:11,dir:'down',name:'Miss Chen',voice:'chen',say:["Hello! The children love the hopscotch.","School finishes at three today."]},
 {id:'jo',who:'jo',x:60,y:10,dir:'down',name:'Farmer Jo',voice:'jo',say:["Hi there! The hens are busy today.","The apples on the hill are nearly ready."]},
 {id:'ho',who:'look-10',x:54,y:20,dir:'down',name:'Mr Ho',voice:'ho',say:["These boxes are heavy!","I bring fruit to the corner shop every morning."]},
 {id:'wu',who:'wu',x:43,y:18,dir:'down',name:'Mr Wu',voice:'wu',say:["Hello! Do you play cards?","I sit under this tree every afternoon."]}];

/* ---------- town life (js/alive.js) ---------- */
const alive={
 lamps:[[8,23],[17,23]  ,[26,23],[35,23],[46,23],[57,23],[67,23],[76,23],[15,20],[44,20],[36,15],[45,15],[36,27],[45,27],[9,12],[33,14],[50,12],[47,32],[58,36],[25,36]],
 benches:[[38,17],[42,17],[37,26],[42,26],[10,13]],
 board:[41,16],
 flowers:[[22,27,'#ffd43b'],[25,26,'#e03a2a'],[23,25,'#f3f5f6'],[66,36,'#ffd43b'],[14,13,'#e03a2a']],
 secrets:[
  {id:'water',row:41,word:'water',anim:'fish',sound:'splash'},
  {id:'tree',x:40,y:22,r:30,word:'tree',anim:'leaves',sound:'leaves'},
  {id:'tree2',x:68,y:6,r:22,word:'apple',anim:'bird',sound:'chirp'},
  {id:'flowers',x:24,y:27,r:18,word:'red',sound:'sparkle'},
  {id:'flowers2',x:13,y:12,r:18,word:'yellow',sound:'sparkle'},
  {id:'bench',x:38,y:17,r:18,word:'sit'},
  {id:'board',x:41,y:16,r:18},
  {id:'cat',r:18}],
 // The named walkers (Lily, Mr Lee, the boy Bo) don't walk here: their sheets are Lily at her stall, Grandpa Lau and Mr Tam,
 // so each showed up twice (Daniel, 18 Dec: "THERE ARE 2 OLD GUYS HERE"). Strangers walk instead.
 walkers:{},
 // Strangers in the street (Daniel, 18 Dec: "make random NPCs here walking. it doesn't have to be interactable"): townspeople
 // in their own clothes (char-look-<n>, tools/looks.py), no lines, no chats. path: [tile x, tile y, seconds to wait].
 strangers:[
  {id:'s1',art:'look-1',quiet:true,speed:24,path:[[3,20],[18,20,2],[34,20,3],[18,20]]},
  {id:'s2',art:'look-2',quiet:true,speed:22,path:[[78,20],[62,20,2],[48,20,4],[66,20]]},
  {id:'s3',art:'look-3',quiet:true,speed:26,path:[[34,23],[17,23,2],[3,23,3],[24,23]]},
  {id:'s4',art:'look-5',quiet:true,speed:14,path:[[37,16,6],[44,16],[44,28,5],[37,28]]},
  {id:'s5',art:'look-7',quiet:true,speed:22,path:[[30,30],[50,30,2],[70,30,3],[50,30]]},
  {id:'s6',art:'look-9',quiet:true,speed:24,path:[[12,24],[12,30],[30,30,2],[40,29],[46,23,2],[24,23]]},
  {id:'s7',art:'look-4',quiet:true,speed:24,path:[[2,10],[24,10,2],[48,10,3],[30,10]]},
  {id:'s8',art:'look-6',quiet:true,speed:16,path:[[52,39,3],[70,39],[78,36,4],[60,38]]},
  {id:'s9',art:'look-12',quiet:true,speed:15,path:[[48,36],[49,40,8],[47,36,4],[30,38]]}],
 cats:[[35,31,'sleep'],[22,27],[28,26,'right'],[36,30],[49,40,'sleep'],[56,9],[24,26,'sleep'],[37,29],[74,3],[10,31],[40,26,'right'],[34,33,'sleep']],
 fountain:null};

Places.add({id:'old-town',title:'Old Town',month:1,until:1,W,H,ground:g,paved:'.arpt',areas,B,things:T,people,exits,spots,
 start:{tx:6,ty:31},DRIVER:{tx:73,ty:20},BF:{tx:9,ty:31},LILY:{tx:32,ty:20},
 lost:[[8,20],[26,20],[37,17],[44,26],[55,23],[62,20],[14,31],[24,31],[48,33],[58,36]],
 crossings:[{x:11,y:21,w:2,h:2},{x:46,y:21,w:2,h:2},{x:64,y:21,w:2,h:2},{x:48,y:37,w:2,h:2}],
 alive,
 art:{home:{door:107},cafe:{door:104,board:[85,38,39,13],text:'CAFE'},clinic:{door:116},mart:{door:148,board:[33,34,162,21],text:'SHOP'},lumi:{door:153,board:[136,53,36,14],text:'LUMI'},
  // Old Town's own building pictures (assets/world/building-<id>.png, art thread 848b779): door = the painted door's centre, px from the left;
  // sign = where the Closed sign hangs when the painted door's middle is not quite at door (measured from the door frame, 18 Dec)
  school:{door:157,board:[116,83,80,16],text:'SCHOOL'},temple:{door:107},bakery:{door:158,sign:148,board:[28,29,132,18],text:'BAKERY'},noodles:{door:102},laundromat:{door:132,board:[32,39,123,15],text:'LAUNDRY'},tailor:{door:140,sign:143,board:[67,23,52,18],text:'TAILOR'},fish:{door:93,board:[46,4,94,21],text:'FRESH FISH'},boathut:{door:128,sign:126},lau:{door:153},kwan:{door:123},stationery:{door:110,sign:117,board:[31,19,94,16],text:'STATIONERY'},bookshop:{door:112},farmhouse:{door:44},barn:{door:78},fong:{door:76},shoes:{door:76},barber:{door:92,sign:88},ho:{door:66},flowers:{door:66,sign:70}},
 busStop:{tx:74,ty:20},
 // His evening (ui/parts/pickup.js): where he waits for her at night, in tiles; with: where the person beside him stands.
 // The day's place is D.PICKUP in the level file. A point that isn't free floor moves to the nearest one that is.
 wait:{cafe:{where:'the café',tx:14,ty:20,with:{tx:11,ty:20}},lumi:{where:'Lumi',tx:21,ty:20,with:{tx:23,ty:20}},mailbox:{where:'the mailbox',tx:11,ty:30},'bus-stop':{where:'the bus stop',tx:75,ty:20,with:{tx:73,ty:20}},
  'sea-view':{where:'the sea view',tx:55,ty:40},barber:{where:"the barber's",tx:30,ty:21},'wish-tree':{where:'the wish tree',tx:48,ty:8},fong:{where:"Auntie Fong's",tx:17,ty:31,with:{tx:15,ty:31}},chess:{where:'the chess tables',tx:40,ty:19,with:{tx:37,ty:19}},
  bench:{where:'the bench',tx:38,ty:18},pier:{where:'the pier',tx:48,ty:44},home:{where:'your door',tx:8,ty:31},bakery:{where:'the bakery',tx:5,ty:21},noodles:{where:"Uncle Bo's",tx:59,ty:21,with:{tx:56,ty:21}}},
 city:{x:.125,y:.81}});
})();
