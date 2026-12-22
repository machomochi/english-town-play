/* EnglishTown: Central Square, March's place ("Yes, yes, yes", plans/story.md). 80 by 45 tiles: the downtown of the new
   city, one minibus stop east of Market Lane. Layout from plans/03-march/march-plan.md section 3 (layout brief) and
   plans/world-plan.md "Mar: Central Square": Old Library Steps, City Garden and Bank Street along the top; the Minibus
   Terminus on the west (the way in from Market Lane); the square in the middle with the fountain; the Grand Hotel on
   Hotel Corner (front desk, Terrace Café, the staff door round the side); Arcade Passage along the south side of the
   square and Terrace Row below it. Every building faces down onto the street in front of its door (3/4 view).
   Shape of this file: game/places/places.js. Lesson places use the shop ids of game/levels/03-march.js (terrace, staff,
   lobby, library, terminus, bank, post, fountain); home and Fai's (chaa) stay in Market Lane. The fun breaks of
   game/jobs/breaks.js find their spots here by id: chess-tables, chess-tables-2 (April), fountain-rim, fountain.
   New props for the square (fountain, chess table, cash machine, clock) are drawn by code below, each a sprite slot
   like every other (art.js 'prop-<id>'). Plain script. Needs places.js (and kinds.js for the building kinds). */
(function(){
'use strict';
if(!window.Places)return;
const W=80,H=45,g=Places.grid(W,H,'.');

/* ---------- new props (3/4 view, light from the upper left, 1 px outline; a tile is 32 px) ---------- */
if(window.Props&&window.Pix&&Props.def){const def=Props.def,Pix=window.Pix,r=Pix.r,o=Pix.o,K=Pix.K;
 // the fountain: a round stone basin with a stone lily on a column in the middle, water falling back in
 if(!Props.defs.fountain)def('fountain',{fw:4,fh:2,draw(c,w,h,_,t){const cx=w/2,s=t||0;
  Pix.ellipse(c,cx,-h/2+2,w/2,h/2,K);Pix.ellipse(c,cx,-h/2+2,w/2-1,h/2-1,'#cfc6b4');Pix.ellipse(c,cx,-h/2+4,w/2-6,h/2-6,'#6f9fd8');Pix.ellipse(c,cx,-h/2+5,w/2-10,h/2-10,'#8ab8ea');
  r(c,cx-5,-h/2-34,10,36,K);r(c,cx-4,-h/2-33,8,34,'#d8d0bf');r(c,cx-4,-h/2-33,3,34,'#ece6d8');
  Pix.ellipse(c,cx,-h/2-36,14,5,K);Pix.ellipse(c,cx,-h/2-36,13,4,'#e6dfd0');Pix.ellipse(c,cx,-h/2-37,6,2,'#f3c9d6');
  for(let i=0;i<6;i++){const ph=(s*1.4+i/6)%1,x=cx+(i%2?-1:1)*(6+ph*20),y=-h/2-38+ph*30-Math.sin(ph*Math.PI)*10;r(c,Math.round(x),Math.round(y),2,3,'#dff3ff')}}});
 // a stone chess table with two stools (City Garden)
 if(!Props.defs['chess-table'])def('chess-table',{fw:2,draw(c,w){Pix.box(c,6,-26,w-12,8,12,'#cfc6b4','#a99f8c');for(let j=0;j<2;j++)for(let i=0;i<4;i++)if((i+j)%2)r(c,10+i*((w-20)/4),-25+j*3,(w-20)/4,3,'#6f6a5e');
  r(c,w/2-3,-14,6,14,K);r(c,w/2-2,-14,4,13,'#a99f8c');Pix.box(c,0,-12,8,4,8,'#a99f8c','#8a8170');Pix.box(c,w-8,-12,8,4,8,'#a99f8c','#8a8170')}});
 // the bank's cash machine in the wall of Bank Street
 if(!Props.defs['cash-machine'])def('cash-machine',{draw(c){Pix.box(c,4,-44,24,6,38,'#3d4f6e','#2b3e5c');o(c,8,-40,16,10,'#9fe0c8');r(c,10,-26,12,2,K);r(c,9,-20,14,6,'#ccd1d7');r(c,12,-18,8,1,'#2b2b2b')}});
 // the square's clock on a post
 if(!Props.defs['clock-post'])def('clock-post',{draw(c){r(c,14,-50,4,50,K);r(c,15,-50,2,49,'#424532');Pix.disc(c,16,-56,11,K);Pix.disc(c,16,-56,10,'#f3efe2');r(c,15,-62,2,7,K);r(c,15,-56,7,2,K)}});
}

/* ---------- ground ---------- */
g.rect(0,0,W,1,'x').rect(0,0,1,H,'x').rect(W-1,0,1,H,'x').rect(0,H-1,W,1,'x');
// City Garden: lawns, the two crossing paths, the gate north to Green Park (open in April)
g.rect(27,1,30,12,'g').rect(27,6,30,2,'d').rect(41,0,2,13,'d');
g.rect(27,1,1,5,'h').rect(56,1,1,5,'h').rect(27,8,1,5,'h').rect(56,8,1,5,'h');
// Old Library Steps: wide steps down from the library door
g.rect(7,10,10,2,'t');
// Bank Street: the street in front of the bank and the post office
g.rect(57,10,22,2,'=');
// the Minibus Terminus: the minibus road in from the west, and the bays
g.rect(1,21,14,4,'=').rect(1,25,8,7,'=');
// the square: big warm stone slabs, from the terminus to Hotel Corner
g.rect(15,14,48,16,'r');
// Hotel Corner: the hotel's forecourt, and the terrace in front of the café
g.rect(63,14,15,1,'r').rect(59,22,4,8,'r');
// Arcade Passage: a covered lane behind the small shops; Terrace Row below it
g.rect(15,34,62,2,'a');
// the way out west stays open ground under its barrier
g.rect(0,22,1,2,'=');

/* ---------- buildings ---------- */
const B=[
 // Old Library Steps: the library, English Corner inside
 {id:'library',name:'Library',kind:'school',x:7,y:3,w:10,h:7,dx:12,wall:'#e6dcc6',band:'#2f5a3a',roof:'#5e5a52',open:1,npc:'may',who:'Miss Bell',say:'Welcome to English Corner! Everyone here is new.'},
 {id:'bookcart',name:'Books',kind:'stall',x:19,y:7,w:4,h:3,wall:'#f3efe2',band:'#3d6895',roof:'#85aacc'},
 // Bank Street
 {id:'bank',name:'Bank',kind:'shop',x:59,y:3,w:8,h:6,dx:63,wall:'#e6eef6',band:'#2b3e5c',roof:'#3d4f6e',open:1,npc:'passer-lee',who:'Victor',say:'Good morning. Please take a number.'},
 {id:'post',name:'Post office',kind:'shop',x:69,y:3,w:8,h:6,dx:73,wall:'#f6e8d6',band:'#ce2e32',roof:'#8a4a32',awning:['#ce2e32','#fbf0d6'],open:1,npc:'grandma',who:'Rose',say:'Hello, love! Stamps are on the left.'},
 // the Minibus Terminus: the ticket booth (talked to through its window)
 {id:'terminus',name:'Tickets',kind:'stall',x:4,y:16,w:5,h:4,dx:6,wall:'#faeb66',band:'#2f6c5a',roof:'#3f8a52',open:1,npc:'driver',who:'Mr Shum',say:'Market Lane! Every ten minutes! Mind the step!'},
 // Hotel Corner: the Grand Hotel's front door (front desk), the Terrace Café on the square, the staff door round the side
 {id:'lobby',name:'Grand Hotel',kind:'shop',x:65,y:15,w:12,h:7,dx:71,wall:'#f3efe2',band:'#8a6a24',roof:'#5e3a24',awning:['#8a6a24','#f3efe2'],open:1,npc:'office-man',who:'Mr Hugo',say:'Good afternoon, miss. Welcome to the Grand Hotel.'},
 {id:'terrace',name:'Terrace Cafe',kind:'shop',x:63,y:23,w:7,h:5,dx:66,wall:'#fbf0d6',band:'#2f6c5a',roof:'#5e3a24',awning:['#2f6c5a','#fbf0d6'],open:1,npc:'boutique-owner',who:'Ms Grace',say:'We are busy. Walk quickly, smile, and never run.'},
 {id:'staff',name:'Staff',kind:'shop',x:72,y:25,w:5,h:4,dx:74,wall:'#d6dfe6',band:'#3d4f6e',roof:'#6f6a5e',open:1,npc:'student',who:'Nora',say:"Staff only! Oh, it's you. Come in."},
 // Arcade Passage: small shops along the south side of the square (watches, keys, stamps, sweets)
 {id:'watchshop',name:'Watches',kind:'shop',x:18,y:30,w:5,h:4,dx:20,wall:'#d9dde6',band:'#2b3e5c',roof:'#6f6a5e'},
 {id:'keys',name:'Keys',kind:'shop',x:24,y:30,w:5,h:4,dx:26,wall:'#efe3d0',band:'#8a5a32',roof:'#6f6a5e'},
 {id:'stamps',name:'Stamps',kind:'shop',x:33,y:30,w:5,h:4,dx:35,wall:'#f6e8d6',band:'#ce2e32',roof:'#6f6a5e'},
 {id:'sweets',name:'Sweets',kind:'shop',x:39,y:30,w:5,h:4,dx:41,wall:'#fff5f8',band:'#b0527a',roof:'#6f6a5e'},
 {id:'shirts',name:'Shirts',kind:'shop',x:48,y:30,w:6,h:4,dx:51,wall:'#e6eef6',band:'#3d6895',roof:'#6f6a5e'},
 {id:'clockshop',name:'Clocks',kind:'shop',x:55,y:30,w:5,h:4,dx:57,wall:'#e6d2b0',band:'#5e3a24',roof:'#6f6a5e'},
 // Terrace Row
 {id:'sandwich',name:'Sandwiches',kind:'shop',x:20,y:37,w:7,h:5,dx:23,wall:'#fdf3e0',band:'#e87820',roof:'#7a7a72',awning:['#e87820','#fdf3e0']},
 {id:'bakerycafe',name:'Bakery',kind:'shop',x:32,y:37,w:7,h:5,dx:35,wall:'#fbeed6',band:'#c08a4e',roof:'#8a4a32',awning:['#c08a4e','#fbf0d6']},
 {id:'florist',name:'Flowers',kind:'shop',x:46,y:37,w:6,h:5,dx:49,wall:'#eef6e6',band:'#3f8a52',roof:'#6f6a5e',awning:['#86c96a','#eef6e6']}
];

/* ---------- things ---------- */
const T=[],add=(p,x,y,o)=>T.push(Object.assign({p,x,y},o||{}));
// the fountain in the middle of the square, benches round it, the clock, the news kiosk
add('fountain',37,19);
[[32,17],[43,17],[32,25],[43,25]].forEach(([x,y])=>add('bench',x,y));
add('clock-post',27,15);add('stall-news',20,15);add('bin',25,27);add('bin',50,27);
[[16,14],[16,28],[61,14],[52,15]].forEach(([x,y])=>add('planter',x,y));
// City Garden: trees, the chess tables, the statue's plinth (a planter for now), benches by the paths
[[29,2],[38,2],[46,2],[54,2],[29,10],[38,10],[46,10],[54,10]].forEach(([x,y])=>add('tree',x,y));
add('chess-table',31,3);add('chess-table',35,3);add('bench',48,4);add('bench',48,9);add('flowers',44,4);add('flowers',44,9);
// Bank Street: the cash machine by the bank, a mailbox by the post office
add('cash-machine',67,8);add('mailbox',77,8);
// the library: a book cart, two planters on the steps
add('planter',5,11);add('planter',18,11);
// the terminus: a parked minibus, the stop sign, the ferry sign that sends tourists the wrong way, a bench
add('bus',2,27,{w:3});add('sign-stop',10,26);add('sign-ferry',12,20);add('bench',10,28);
// the Terrace: tables out on the square, the lamp by the table for two
add('cafe-table',59,23);add('cafe-table',61,25);add('cafe-table',59,27);add('cafe-table',61,28);add('street-lamp',62,24);
// street lamps round the square
[[15,20],[15,27],[26,14],[48,14],[26,29],[48,29],[62,19],[66,13],[17,35],[44,35],[70,35]].forEach(([x,y])=>add('street-lamp',x,y));
// Terrace Row: an ice cream cart is a crate stack for now
add('crates',60,38);add('planter',28,40);add('planter',42,40);

/* ---------- ways out ---------- */
const exits=[
 {id:'west',x:0,y:22,w:1,h:2,bx:1,by:22,to:'market-lane',name:'Market Lane',month:3,closed:'The minibus to Market Lane leaves from here.'},
 {id:'park',x:41,y:0,w:2,h:1,bx:41,by:1,to:'green-park',name:'Green Park',month:4,closed:'The park opens in April.'}];

/* ---------- named areas (the map shows these names) and spots ---------- */
const areas=[
 {id:'library-steps',name:'Old Library Steps',x:1,y:1,w:26,h:13},
 {id:'city-garden',name:'City Garden',x:27,y:1,w:30,h:13},
 {id:'bank-street',name:'Bank Street',x:57,y:1,w:22,h:13},
 {id:'terminus',name:'Minibus Terminus',x:1,y:14,w:14,h:20},
 {id:'square',name:'Central Square',x:15,y:14,w:48,h:16},
 {id:'hotel-corner',name:'Hotel Corner',x:63,y:14,w:16,h:20},
 {id:'arcade',name:'Arcade Passage',x:15,y:30,w:48,h:6},
 {id:'terrace-row',name:'Terrace Row',x:1,y:36,w:78,h:8}];
const spots=[
 {id:'chess-tables',name:'Chess tables',x:31,y:3,w:3,h:2},
 {id:'chess-tables-2',name:'Chess tables',x:35,y:3,w:3,h:2},
 {id:'fountain-rim',name:'The fountain',x:37,y:21,w:4,h:1,word:'fountain'},
 {id:'fountain',name:'The fountain',x:42,y:19,w:2,h:2},
 {id:'bus-stop',name:'Minibus stop',x:9,y:25,w:2,h:3},
 {id:'garden-gate',name:'Green Park gate',x:41,y:1,w:2,h:2,say:'The park opens in April.'},
 {id:'kiosk',name:'News kiosk',x:20,y:16,w:2,h:1,say:'Newspapers, maps and phone cards.'}];

/* ---------- people standing outdoors ----------
   Finn is the fountain's lesson (shop 'fountain'): talking to him starts it on the days it is the stop. Tom and Anna,
   the lost tourists, stand outside the hotel; Old Mr Jin sits by the chess tables (the game is at the spot beside him). */
const mar=()=>window.ET&&ET.S&&ET.S().month===3;
const people=[
 {id:'finn',shop:'fountain',who:'passer-bo',x:33,y:21,dir:'down',name:'Finn',voice:'finn',say:['La la la... Oh, hi! Any requests?','This song is about the square. Everyone is in it.','Coins in the hat, please! Just kidding.']},
 {id:'tourists',who:'look-3',x:69,y:23,dir:'down',name:'Tom',voice:'tom',when:mar,say:['Excuse me! Where is the station?','We went to the ferry. Again!','This city is so big!']},
 {id:'jin',who:'passer-lee',x:29,y:4,dir:'right',name:'Old Mr Jin',voice:'jin',say:['Five in a row. Black goes first.','Nobody beats me on Sundays.']},
 {id:'doorman',who:'waiter',x:68,y:22,dir:'down',name:'Doorman',say:['Good afternoon! Welcome to the Grand Hotel.','The Terrace is round the corner, miss.']}];

/* ---------- town life (js/alive.js) ---------- */
const alive={
 lamps:[[15,20],[15,27],[26,14],[48,14],[26,29],[48,29],[62,19],[66,13],[17,35],[44,35],[70,35],[62,24]],
 benches:[[32,17],[43,17],[32,25],[43,25],[48,4],[48,9],[10,28]],
 flowers:[[44,4],[44,9]],
 secrets:[],
 walkers:{},
 cats:[[22,12,'sleep'],[58,13],[12,33,'sleep']],
 fountain:null};

/* ---------- where he waits in the evening (ui/parts/pickup.js; the nights are in plans/story.md, March) ----------
   {tx, ty}: where he stands; with: where someone stands beside him on nights that name one. */
const wait={
 terminus:{tx:9,ty:24,with:{tx:10,ty:24}}, library:{tx:12,ty:12,with:{tx:13,ty:12}}, ferry:{tx:12,ty:22,with:{tx:13,ty:22}},
 fountain:{tx:36,ty:23,with:{tx:35,ty:23}}, hotel:{tx:62,ty:21,with:{tx:63,ty:21}}, bank:{tx:62,ty:10,with:{tx:61,ty:10}},
 kiosk:{tx:22,ty:17,with:{tx:23,ty:17}}, staffdoor:{tx:75,ty:30,with:{tx:76,ty:30}}, lamp:{tx:61,ty:24,with:{tx:60,ty:24}},
 cashmachine:{tx:68,ty:10,with:{tx:69,ty:10}}, garden:{tx:48,ty:6,with:{tx:49,ty:6}}, post:{tx:74,ty:10,with:{tx:75,ty:10}},
 desk:{tx:70,ty:23,with:{tx:72,ty:23}}, arcade:{tx:51,ty:35,with:{tx:52,ty:35}}};

Places.add({id:'central-square',title:'Central Square',month:3,W,H,ground:g,paved:'.arpt',areas,B,things:T,people,exits,spots,wait,
 start:{tx:12,ty:23},BF:{tx:10,ty:24},DRIVER:{tx:8,ty:24},busStop:{tx:9,ty:23},
 lost:[[20,20],[30,27],[45,22],[55,18],[12,13],[40,8],[62,12],[70,32],[30,35],[55,42]],
 alive,
 city:{x:.6,y:.55}});
if(window.Breaks&&Breaks.attach)Breaks.attach();
})();
