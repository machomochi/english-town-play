/* EnglishTown: inside the buildings, in 3/4 view.
   A room is 20 by 11 tiles (or a smaller box inside that, zoomed in: her room). Rows 0-2 are the back wall, standing 3 tiles tall with trim and skirting;
   the floor is rows 3-10. The side and front walls show only their dark tops; the front wall has a gap
   at tiles 9-10: walking down through it takes her outside, with no key.
   Each room is a list of things (props.js) and wall things. The walls and floor are drawn once and reused.
   Plain script, registers window.Rooms. Needs view.js and props.js. */
(function(){
'use strict';
const View=window.View,Pix=window.Pix,Props=window.Props,r=Pix.r,o=Pix.o,K=Pix.K,sh=Pix.shade,T=16,TS=32;
const Rooms={};window.Rooms=Rooms;
// Where she stands to use a thing: spots are map-unit points; use = the id main.js acts on.
const ROOM={};
// The January shops are painted rooms (below). Rooms.small's insides are real-sized boxes of 10 tiles zoomed 2x: the
// counter at tiles 8-11 in row 4, the shopkeeper behind it at (160, 72), her talk spot in row 5; doorway at tiles 9-10.
// Small things on the counter use on:'counter' to stand on its top. Wall boards that came blank get text in pixel letters.
Rooms.ROOM=ROOM;
/* ---------- painted rooms (Daniel, 16 Dec: Francis's café wins outright) ----------
   A room with pic is one painting that fills the whole 640x360 view at its own ratio: no zoom and no crop, so the
   laptop and the phone show the same room with no dark strips. People stand at the painting's size (scale: sprites
   drawn bigger). What blocks her is rectangles in map units, not tiles: floor [x0,y0,x1,y1] is where her feet may go,
   solid lists furniture. front [x,y,w,h,sortY] is a strip of the painting (the counter) drawn again over whoever stands
   behind it. host is the shopkeeper, drawn as the big talk portrait (soft-<id>.png) behind the counter, feet at y;
   talk is where she stands to talk to them; arrow is the map point for the quest arrow over their head. */
// All four January shops share Francis's layout: the counter across the middle (its front at y 111), the shopkeeper
// behind it, the doormat at the bottom; only the furniture at the sides and the customers differ.
const shop=(kind,npc,o)=>Object.assign({pic:'assets/world/room-'+kind+'.png',scale:1.6,npc,host:{x:160,y:100,bust:npc,size:40,base:146},roam:[150,200],
 floor:[8,112,312,179],talk:[116,112,204,140],arrow:[160,36],front:[104,146,432,82,111]},o);
ROOM.cafe=shop('cafe','barista',{
 solid:[[0,96,50,169],[270,96,320,169],[248,136,266,146],[66,114,90,128],[50,142,66,156],[232,114,250,128]],talk:[116,112,204,140],arrow:[160,36],
 front:[104,146,432,82,111],
 // Customers, all standing: Mrs Lee by the left table, Lily by the right one, a student choosing a cake at the case,
 // a man waiting at the far end of the counter.
 people:[{who:'passer-lily',x:256,y:150,dir:'right',turn:'down',seed:5},{who:'student',x:78,y:124,dir:'up',turn:'right',seed:2},
  {who:'grandma',x:58,y:154,dir:'left',turn:'down',seed:7},{who:'office-man',x:241,y:126,dir:'up',turn:'left',seed:3}]});
// The clinic: medicine cabinets, a bed behind a curtain, ferns. Mrs Lee's son and Lily wait at (56,134) and (104,134)
// (TOWN.patients in data.js, drawn by js/alive.js); a boy waits by the right fern.
ROOM.clinic=shop('clinic','nurse',{solid:[[0,96,40,152],[262,96,320,118],[280,110,320,166],[48,124,64,138],[96,124,112,138],[244,140,258,152]],
 people:[{who:'passer-bo',x:251,y:152,dir:'left',turn:'down',seed:4}]});
// Lumi: dress racks, a mirror and gift boxes; the rose rug in the middle is floor. Two shoppers at the racks.
ROOM.lumi=shop('lumi','boutique-owner',{solid:[[0,96,50,172],[282,96,320,154],[58,132,72,144],[258,138,274,150]],
 people:[{who:'student',x:65,y:144,dir:'left',turn:'down',seed:2},{who:'passer-lee',x:266,y:150,dir:'right',turn:'down',seed:6}]});
// The mart: fruit crates on the left, vegetables, a sack and a basket on the right. Mrs Lee picks fruit; a man the carrots.
ROOM.mart=shop('mart','clerk',{solid:[[0,96,42,134],[268,96,320,124],[290,100,320,136],[296,130,320,172],[46,134,62,146],[254,122,270,134]],
 people:[{who:'grandma',x:54,y:146,dir:'left',turn:'down',seed:7},{who:'office-man',x:262,y:134,dir:'right',turn:'down',seed:3}]});
// Blocked: only the furniture (18 Dec, Daniel hit an invisible wall: the bed's box ran across open floor and a box sat
// on the sunny floor under the window, both left from an older layout). The things along the front edge (shoe rack,
// bag hooks, the two plants) block only their lower part, so she can walk right up to them (Daniel: "it should reach the bag"). Check: checks/room-floor.js (plans/known-bugs.md #13).
// Her room (Daniel, 16 Dec): Francis's bedroom with his layout, floorboards and decorations, the walls made pink.
// She starts with a plain bed and a bare floor; the starry bed and the flower rug are skins bought with coins in
// Decorate (js/alive.js; DATA.TOWN.decor items with a skin slot). A skin is a cut of his painting drawn back over the
// plain room at the same place, so the two always line up. She is drawn a little bigger here, to fit the bed.
ROOM.home={pic:'assets/world/room-home.png',scale:1.75,
 floor:[6,62,314,179],solid:[[8,38,70,131],[60,56,84,88],[166,56,212,84],[216,56,262,82],[262,56,286,84],[284,56,320,86],
  [80,160,124,180],[192,160,232,180],[0,156,32,180],[286,156,320,180]],
 // the things along the front edge, drawn again over her when she stands behind them (realism review #19: her feet
 // were drawn on top of the shoe rack and the bag hooks): [x, y, w, h] in painting pixels, then the map y they sort at
 fronts:[[160,276,90,82,160],[386,278,76,78,160],[4,284,62,74,156],[574,274,66,86,156]],
 // ...drawn from a cut-out of just those things, no floor (Daniel's playtest, 18 Dec: a square of floor cut off the cat
 // behind the shoe rack). Made by tools/room_fronts.py; the plain strips of the painting only until it has loaded.
 frontsPic:'assets/world/room-home-fronts.png',
 skins:[{slot:'skin-bed',pic:'assets/world/home-bed-star.png',x:14,y:74},{slot:'skin-rug',pic:'assets/world/home-rug-flower.png',x:210,y:152}],
 // pillows (buffer px) for the two of them asleep, and the blanket drawn back over them
 pillows:[[54,112],[92,112]],blanket:[18,128,108,122],marks:{bed:[38,84]},
 things:[{p:'lamp',x:4,y:2.96,w:.6,h:.6}],// the bedside lamp, for the night glow (js/core/light.js)
 // the make-up desk's spot is at the desk's left end, beside the stool, not on it (realism review #19)
 // Bed (Daniel's playtest, 18 Dec: "the bed button is hard to find and too close to the frame button"): the whole foot of
 // the bed and its right side, and the bed's arrow over the blanket (it pointed at the nightstand, where the photo is)
 uses:[{use:'bed',x:38,y:140,r:28},{use:'bed',x:74,y:122,r:12},{use:'makeup-desk',x:166,y:90,r:18},{use:'wardrobe',x:239,y:90,r:18},
  {use:'hat-stand',x:274,y:92,r:12},{use:'shoe-rack',x:102,y:148,r:18},{use:'bag-hooks',x:212,y:148,r:18}]};
Rooms.mark=(kind,name,def)=>((ROOM[kind]||{}).marks||{})[name]||def;
Rooms.paints=kind=>!!(ROOM[kind]&&ROOM[kind].pic);
// Ask for the paintings at start, so walking in never shows a dark room while the picture is on its way (phones).
setTimeout(()=>{for(const k in ROOM){const R=ROOM[k];if(R.pic){View.img(R.pic);(R.skins||[]).forEach(k=>View.img(k.pic));if(R.host&&R.host.bust)View.img('assets/characters/soft-'+R.host.bust+'.png')}}},0);
Rooms.scaleOf=kind=>(ROOM[kind]&&ROOM[kind].scale)||1;
const inR=(r,x,y)=>x>=r[0]&&x<=r[2]&&y>=r[1]&&y<=r[3];
// Her feet box (8 by 6 map units, like World.free) must be on the floor and touch no furniture.
// The people standing in a painted room block a small box round their own feet, so she stops beside them instead of
// standing inside them (realism review #10: the old boxes sat behind their feet).
Rooms.free=function(kind,x,y){const R=ROOM[kind],f=R.floor;if(x-4<f[0]||x+4>f[2]||y-6<f[1]||y>f[3])return false;
 for(const s of R.solid||[])if(x+4>s[0]&&x-4<s[2]&&y>s[1]&&y-6<s[3])return false;
 for(const p of R.people||[])if(Math.abs(x-p.x)<12&&y>p.y-6&&y<p.y+8)return false;return true};
// She is at the counter: in the room's talk box, or (tile rooms) on row 5 at tiles 8-11.
Rooms.atCounter=function(kind,x,y){const R=ROOM[kind];if(R&&R.talk)return inR(R.talk,x,y);const tx=Math.floor(x/T),ty=Math.floor((y-2)/T);return ty===5&&tx>=8&&tx<=11};
Rooms.arrowAt=kind=>(ROOM[kind]&&ROOM[kind].arrow)||[160,22];
/* ---------- real-sized insides for the other buildings (Old Town and later places) ----------
   Rooms.small(b) makes a layout like the January shops: a 10-tile box zoomed 2x, the counter at tiles 8-11 with the
   person behind it at (160, 72) and her talk spot in row 5, the doorway at 9-10. What stands inside follows the
   building (b.id first, then b.kind); colours come from the building's own wall and band. */
const C2=[{p:'counter',x:8,y:4,w:2,h:1},{p:'counter',x:10,y:4,w:2,h:1}],REG={p:'register',x:10.9,y:4,w:.5,h:1,on:'counter',dy:1},MAT={p:'mat',x:9.3,y:10.2,w:1.4,h:.6};
const shelf=(x,y)=>({p:'shop-shelf',x,y,w:1.4,h:.8}),plant=(x,y)=>({p:'plant-tall',x,y,w:.7,h:.5}),chair=(x,y)=>({p:'chair',x,y,w:.5,h:.6}),
 table=(x,y)=>({p:'table',x,y,w:.9,h:.8}),board=(text,x)=>({p:'sign',x:x==null?9.65:x,y:.6,w:.7,h:.4,text}),win=(x,c)=>({p:'window',x,y:.85,w:1.4,h:.9,curtain:c});
const INSIDE={
 shop:b=>({walls:[board(b.name),win(12.2,b.band)],things:[...C2,REG,shelf(5.1,3.2),shelf(13.4,3.2),shelf(5.1,6.2),shelf(13.4,6.2),plant(7,3.2),MAT]}),
 bakery:b=>({walls:[board(b.name),{p:'menu',x:9.4,y:1.1,w:1.2,h:.8,text:'BREAD',ink:'#f3efe2',ty:-3},win(12.4,b.band)],
  things:[...C2,REG,{p:'oven',x:5.3,y:3.1,w:1.4,h:.6},{p:'bread-rack',x:6.9,y:3.1,w:1,h:.6},{p:'bread-rack',x:13.7,y:3.1,w:1,h:.6},
   {p:'cakes',x:6.3,y:4,w:1.2,h:1,block:true},{p:'cakes',x:12.5,y:4,w:1.2,h:1,block:true},table(6,7.2),chair(5.35,7.4),chair(7.05,7.4),plant(14.2,6.8),MAT]}),
 noodles:b=>({walls:[board(b.name),{p:'menu',x:12.6,y:1.2,w:1,h:.7,text:'MENU',ink:'#f3efe2',ty:-3},{p:'picture',x:5.6,y:1.2,w:.7,h:.5}],
  things:[...C2,REG,{p:'noodle-stove',x:6.3,y:3.1,w:1.4,h:.6},table(6,6.6),chair(5.35,6.8),chair(7.05,6.8),table(12.4,6.6),chair(11.75,6.8),chair(13.45,6.8),
   table(6,8.8),chair(5.35,9),chair(7.05,9),plant(14.2,3.2),MAT]}),
 barber:b=>({walls:[board(b.name),{p:'pole',x:7.75,y:.9,w:.3,h:1},{p:'picture',x:12.3,y:1.2,w:.7,h:.5}],
  things:[...C2,REG,{p:'mirror',x:5.2,y:3.3,w:.8,h:.6},{p:'mirror',x:6.5,y:3.3,w:.8,h:.6},{p:'barber-chair',x:5.2,y:4.3,w:.8,h:.6},{p:'barber-chair',x:6.5,y:4.3,w:.8,h:.6},
   {p:'cabinet',x:13.2,y:3.4,w:1.4,h:.6},chair(13.2,7.6),chair(13.9,7.6),plant(5.1,7.4),MAT]}),
 tailor:b=>({walls:[board(b.name),{p:'rail',x:5.8,y:1.6,w:1.2,h:.4},win(12.2,b.band)],
  things:[...C2,REG,{p:'sewing',x:5.3,y:3.4,w:1,h:.6},{p:'dress-form',x:6.9,y:3.4,w:.6,h:.6},{p:'cloth',x:12.3,y:3.3,w:1.2,h:.6},{p:'mirror',x:14,y:3.3,w:.8,h:.6},
   {p:'rack',x:5.2,y:6.4,w:2,h:.8},{p:'dress-form',x:13.4,y:6.6,w:.6,h:.6},MAT]}),
 laundromat:b=>({walls:[board(b.name),{p:'clock',x:12.6,y:.9,w:.4,h:.4}],
  things:[...C2,REG,{p:'cabinet',x:5.1,y:3.4,w:1.4,h:.6},{p:'cabinet',x:13.4,y:3.4,w:1.4,h:.6},chair(5.4,7.4),chair(6.1,7.4),{p:'stand',x:13.6,y:7,w:.8,h:.6},MAT]}),
 school:b=>({walls:[{p:'menu',x:9.4,y:1.1,w:1.2,h:.8,text:'ABC',ink:'#f3efe2',ty:-3},{p:'clock',x:12.6,y:.9,w:.4,h:.4},win(5.6,'#85aacc'),{p:'shelf',x:7.2,y:1.6,w:.9,h:.5}],
  things:[{p:'desk',x:9.3,y:4,w:1.4,h:1},{p:'desk',x:5.6,y:6.4,w:1.4,h:.8},chair(6.05,7),{p:'desk',x:12.9,y:6.4,w:1.4,h:.8},chair(13.35,7),
   {p:'desk',x:5.6,y:8.4,w:1.4,h:.8},chair(6.05,9),{p:'desk',x:12.9,y:8.4,w:1.4,h:.8},chair(13.35,9),plant(14.2,3.2),MAT]}),
 temple:b=>({floor:'tile',fc:['#c9bfa8','#b8ad94'],walls:[board('PEACE'),{p:'picture',x:6.3,y:1.2,w:.7,h:.5},{p:'picture',x:12.9,y:1.2,w:.7,h:.5}],
  things:[...C2,plant(5.05,3.2),plant(14.2,3.2),{p:'stool',x:6.3,y:7.4,w:.5,h:.5},{p:'stool',x:13.2,y:7.4,w:.5,h:.5},{p:'rug',x:8.4,y:6.6,w:3.2,h:1.4},MAT]}),
 hut:b=>({walls:[win(5.6,b.band),{p:'picture',x:12.6,y:1.2,w:.7,h:.5}],
  things:[...C2,{p:'cabinet',x:5.1,y:3.4,w:1.4,h:.6},table(12.4,7.2),chair(11.75,7.4),chair(13.45,7.4),{p:'stool',x:6,y:7.6,w:.5,h:.5},{p:'rug',x:8.4,y:7,w:2.3,h:1.1},plant(14.2,3.2),MAT]})};
// Books and pens: walls of bookshelves; shoes: racks of shoes; the laundromat: washing machines.
const books=x=>[1,1.55,2.1].map(y=>({p:'shelf',x,y,w:.9,h:.5}));
INSIDE.bookshop=b=>({walls:[board(b.name),...books(5.4),...books(6.5),...books(12.4),...books(13.5)],
 things:[...C2,REG,{p:'desk',x:5.5,y:6.6,w:1.4,h:.8},chair(5.95,7.2),{p:'cabinet',x:13.3,y:6.4,w:1.4,h:.6},plant(14.2,3.2),MAT]});
INSIDE.stationery=b=>({walls:[board(b.name),...books(5.4),...books(12.9),win(6.8,b.band)],
 things:[...C2,REG,{p:'desk',x:5.5,y:6.6,w:1.4,h:.8},{p:'desk',x:12.9,y:6.6,w:1.4,h:.8},plant(14.2,3.2),MAT]});
INSIDE.shoes=b=>({walls:[board(b.name),win(12.2,b.band)],
 things:[...C2,REG,...[5.1,5.9,12.9,13.7].map(x=>({p:'shoe-rack',x,y:3.4,w:.9,h:.6,decor:1})),...[5.1,13.7].map(x=>({p:'shoe-rack',x,y:6.6,w:.9,h:.6,decor:1})),
  {p:'mirror',x:7,y:3.3,w:.8,h:.6},{p:'stool',x:6.4,y:8.2,w:.5,h:.5},{p:'stool',x:13,y:8.2,w:.5,h:.5},MAT]});
INSIDE.laundromat=b=>({walls:[board(b.name),{p:'clock',x:12.6,y:.9,w:.4,h:.4}],
 things:[...C2,REG,...[5.1,5.9,6.7,12.6,13.4].map(x=>({p:'washer',x,y:3.3,w:.8,h:.6})),chair(5.4,7.4),chair(6.1,7.4),{p:'stand',x:13.6,y:7,w:.8,h:.6},MAT]});
INSIDE.farmhouse=b=>{const R=INSIDE.hut(b);R.things=R.things.filter(t=>t.p!=='table'&&t.p!=='chair').concat([{p:'sacks',x:12.4,y:6.6,w:1.2,h:.6},{p:'veg-crate',x:13.2,y:8.4,w:1,h:.6},{p:'veg-crate',x:5.6,y:8.6,w:1,h:.6}]);return R};INSIDE.house=INSIDE.hut;INSIDE.tong=INSIDE.hut;
Rooms.small=function(b){const mk=INSIDE[b.id]||INSIDE[b.kind]||INSIDE.shop,R=mk(b),w=b.wall||'#e8dcc0',band=b.band||'#8a5a32';
 const plankish=['hut','farmhouse','house','tong','school','bakery','noodles'].includes(b.kind)||['bakery','noodles','bookshop'].includes(b.id);
 return Object.assign({wall:sh(w,-.08),wall2:sh(w,-.16),trim:'#f3efe2',floor:plankish?'plank':'tile',fc:plankish?['#c8945c','#b8844e','#a87444']:[sh(w,.02),sh(w,-.08)],
  counter:['#f2ead3',band],box:{x0:5,x1:14,y0:3,wall:80},zoom:2,slide:92},R,{npc:b.npc})};
Rooms.has=k=>!!ROOM[k];

/* ---------- what blocks her ---------- */
const solid={};
// A thing with a picture blocks only the tiles under the picture's own floor (Props.artFoot); the list is rebuilt when pictures arrive.
// Pictures are real-sized, so only zoomed (real-sized) rooms use them; the big rooms keep their code drawings.
const artOf=(R,t)=>R.zoom?View.art('prop-'+t.p):null;
function solids(kind){const R=ROOM[kind],arts=(R.things||[]).map(t=>artOf(R,t)?1:0).join('');
 if(solid[kind]&&solid[kind].arts===arts)return solid[kind];const s=new Set();s.arts=arts;
 (R.things||[]).forEach(t=>{const d=Props.defs[t.p];if(!d||!(d.solid||t.block)||t.walk)return;const[fw,fh]=Props.foot(t),im=artOf(R,t);
  let x0=t.x,x1=t.x+fw,y0=t.y,y1=t.y+fh;
  if(im){const a=Props.artFoot(t,im),cx=t.x+fw/2;x0=cx-a[0]/64;x1=cx+a[0]/64;y0=y1-a[1]/32}
  for(let i=Math.floor(x0+.15);i<Math.ceil(x1-.15);i++)for(let j=Math.floor(y0+.15);j<Math.ceil(y1-.15);j++)s.add(i+','+j)});
 if(R.counter)for(let x=4;x<16;x++)s.add(x+',3');// behind the counter is staff only
 solid[kind]=s;return s}
// Tiles: rows 3-10 are floor. Row 11 is the doorway, only at tiles 9 and 10.
Rooms.blocked=function(kind,tx,ty){if(Rooms.paints(kind))return ty===11&&(tx===9||tx===10)?false:!Rooms.free(kind,tx*T+8,ty*T+12);const b=Rooms.box(kind);if(ty===11&&(tx===9||tx===10))return false;if(tx<b.x0||tx>b.x1||ty>10||ty<b.y0)return true;return solids(kind).has(tx+','+ty)};
// She is through the door when her feet pass the front wall.
Rooms.EXIT_Y=11*T-4;
Rooms.atExit=(x,y)=>y>=Rooms.EXIT_Y&&x>=9*T&&x<11*T;
// The person behind the counter: feet point in map units.
// Feet at y 72: behind the counter's front (it is drawn after him, sorted at y 80), so it hides him below the waist.
// At y 60 his shoes stood on the counter's back edge, as if he were standing on a box (realism review #3).
Rooms.NPC={x:160,y:72};
/* Where the shopkeeper is now. In a room with roam [x1, x2] they walk along behind the counter to the machine and back,
   on their own slow beat, and come back to the middle (their host x) when she is at the counter or anyone is talking, so
   they face her across the counter and never talk past her (realism review #6). Without roam they stand in the middle
   and turn their head her way when she is off to one side of the shop. */
const roam={x:160,t:0};
Rooms.npcAt=function(kind,t,P){const R=ROOM[kind]||{},H=R.host||Rooms.NPC,near=!!P&&(R.talk?Rooms.atCounter(kind,P.x,P.y):P.y<104&&Math.abs(P.x-160)<40),home={x:H.x,y:H.y,dir:!R.host&&P&&!near&&Math.abs(P.x-H.x)>56?(P.x<H.x?'left':'right'):'down',near};if(!R.roam||View.still())return home;
 const dt=Math.min(.1,Math.max(0,t-roam.t));roam.t=t;const busy=(window.UI&&UI.isOpen)||(window.Actors&&Actors.isTalking(R.npc));
 const ph=t%16,away=!near&&!busy&&ph>6&&ph<11,target=away?R.roam[0]:(near||busy?H.x:R.roam[1]),d=target-roam.x;
 if(Math.abs(d)>.5){roam.x+=Math.sign(d)*Math.min(Math.abs(d),34*dt);return{x:Math.round(roam.x),y:home.y,dir:d<0?'left':'right',moving:true,step:t*7}}
 roam.x=target;return{x:target,y:home.y,dir:away?'up':'down',near}};
// People who are just there (a customer at a table): they breathe, look round now and then, each on their own beat
// (it was one 9 second beat for all), and look at her while she stands close by (realism review #20).
Rooms.people=function(kind,t,P){const R=ROOM[kind];if(!R||!R.people)return[];
 return R.people.filter(p=>window.Actors&&Actors.WHO[p.who]).map(p=>{let dir=p.dir;
  const dx=P?P.x-p.x:999,dy=P?P.y-p.y:999;
  if(Math.hypot(dx,dy)<40)dir=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');
  else if(!View.still()&&p.turn){const per=7+(p.seed%5)*1.7,look=1.8+(p.seed%3)*.8;if((t+p.seed*3.1)%per<look)dir=p.turn}
  return Object.assign({},p,{dir})})};
Rooms.npcOf=kind=>(ROOM[kind]||{}).npc;
// The furniture she is standing at, or null.
Rooms.use=function(kind,x,y){const R=ROOM[kind];if(!R||!R.uses)return null;let best=null,bd=1e9;for(const u of R.uses){const d=Math.hypot(x-u.x,y-u.y);if(d<u.r&&d<bd){bd=d;best=u}}return best&&best.use};
// Where each piece of her room is, for other files (js/alive.js decor, ui/parts/belongings.js).
Rooms.thing=(kind,p)=>(ROOM[kind].things||[]).find(t=>t.p===p);

/* ---------- walls and floor, drawn once per room ---------- */
// The room's floor box: tiles x0..x1, y0..10, and the back wall's height in pixels. Rooms without one fill the screen.
const BIG={x0:0,x1:19,y0:3,wall:96};
Rooms.box=kind=>(ROOM[kind]&&ROOM[kind].box)||BIG;
// For a small room: the part of the 1x picture to show, [x, y, zoom], following her up and down. null = no zoom.
// Rooms.zoomCap: the most a small room is zoomed, the same on every device (Daniel, 16 and 18 Dec): 1.5x = 3 buffer pixels per art pixel, still crisp.
// It lives here, not in ui/parts/touch.js, because that file only runs on phones (plans/known-bugs.md #14).
Rooms.zoomCap=1.5;
Rooms.view=function(kind,P){const R=ROOM[kind];if(!R||!R.zoom)return null;const b=Rooms.box(kind),z=Math.min(R.zoom,Rooms.zoomCap||R.zoom),w=View.W/z,h=View.H/z;
 const left=b.x0*TS,right=(b.x1+1)*TS,top=b.y0*TS-b.wall-8,bottom=View.H;
 const x=Math.round(w>=right-left+16?(left+right)/2-w/2:Math.max(left-8,Math.min(right+8-w,(left+right)/2-w/2)));// wider than the room: the room sits in the middle
 // Up and down: at the back wall the whole wall shows; at the door the doorway shows; in between it slides evenly.
 const s0=R.slide||b.y0*T+4,k=Math.max(0,Math.min(1,(P.y-s0)/(10.7*T-s0)));// shops: the whole wall stays in view while she is at the counter
 const y=Math.round(top+(Math.max(top,bottom-h)-top)*k);return[x,y,z]};
const cache={};
function paint(kind){const R=ROOM[kind],cv=document.createElement('canvas');cv.width=640;cv.height=360;const c=cv.getContext('2d'),B=Rooms.box(kind),WB=B.y0*TS,WT=WB-B.wall,L=B.x0*TS,RT=(B.x1+1)*TS;
 // floor
 for(let y=WB;y<360;y+=16){const row=(y-WB)/16|0;
  if(R.floor==='plank'){let x=-((row*37)%64);while(x<640){const len=48+((row*13+x)&31),col=R.fc[(((row+(x>>5))%R.fc.length)+R.fc.length)%R.fc.length];r(c,x,y,len,16,col);r(c,x,y+15,len,1,sh(col,-.18));r(c,x,y,1,15,sh(col,-.12));r(c,x+1,y,len-1,1,sh(col,.12));
    if(Pix.hash(x,y,3)>.6)r(c,x+8+(Pix.hash(x,y,4)*30|0),y+6,4,1,sh(col,-.08));x+=len}}}
 if(R.floor==='terracotta'){for(let y=WB;y<360;y+=10){const row=(y-WB)/10|0;for(let x=0;x<640;x+=14){const k=Pix.hash(x,y,6),col=R.fc[k<.4?0:k<.75?1:2];
   r(c,x,y,14,10,sh(col,-.32));r(c,x+1,y,12,9,col);r(c,x+1,y,12,1,sh(col,.16));r(c,x+1,y+8,12,1,sh(col,-.1));if(Pix.hash(x,y,8)>.85)r(c,x+3+(Pix.hash(x,y,9)*7|0),y+4,2,1,sh(col,-.12))}}}
 else if(R.floor!=='plank')for(let y=WB;y<360;y+=TS)for(let x=0;x<640;x+=TS){const col=R.fc[((x+y)/TS)%2];r(c,x,y,TS,TS,col);r(c,x,y,TS,1,sh(col,.1));r(c,x,y+TS-1,TS,1,sh(col,-.1));r(c,x+TS-1,y,1,TS,sh(col,-.08))}
 // back wall: wallpaper stripes, a rail, wainscot below, skirting and its shadow on the floor
 r(c,0,0,640,WB,'#1c141c');r(c,0,WT,640,WB-WT,R.wall);for(let x=0;x<640;x+=24)r(c,x,WT,12,WB-WT,R.wall2);
 if(R.wallStyle==='brick'){for(let y=WT;y<WB-30;y+=6){const row=(y-WT)/6|0;for(let x=-(row%2)*7;x<640;x+=14){const k=Pix.hash(x,y,4);const col=k>.7?R.wall2:k<.15?sh(R.wall,.12):R.wall;
   r(c,x,y,14,6,sh(R.wall,-.35));r(c,x+1,y+1,12,4,col);r(c,x+1,y+1,12,1,sh(col,.15))}}}
 r(c,0,WB-30,640,28,sh(R.trim,-.05));r(c,0,WB-30,640,2,R.trim);r(c,0,WB-31,640,1,sh(R.wall,-.3));for(let x=8;x<640;x+=40)r(c,x,WB-26,1,22,sh(R.trim,-.15));
 r(c,0,WB-6,640,6,sh(R.trim,-.3));r(c,0,WB-6,640,1,R.trim);r(c,0,WB,640,8,'rgba(28,18,40,.22)');r(c,0,WB+8,640,6,'rgba(28,18,40,.08)');
 r(c,0,WT,640,3,K);
 // side walls (dark tops) and the front wall with the doorway
 if(L>0)r(c,0,0,L,360,'#1c141c');if(RT<640)r(c,RT,0,640-RT,360,'#1c141c');
 r(c,L,WT,12,360-WT,'#3a2a2e');r(c,L+12,WT,2,360-WT,'#5a4248');r(c,RT-14,WT,14,360-WT,'#3a2a2e');r(c,RT-16,WT,2,360-WT,'#5a4248');r(c,L+14,WB,8,360-WB,'rgba(28,18,40,.15)');
 r(c,L,344,288-L,16,'#3a2a2e');r(c,352,344,RT-352,16,'#3a2a2e');r(c,L,342,288-L,2,'#5a4248');r(c,352,342,RT-352,2,'#5a4248');
 r(c,288,344,64,16,'#fff4d8');r(c,288,344,64,4,'#e8d8b0');r(c,286,336,2,24,'#5a4248');r(c,352,336,2,24,'#5a4248');
 return cv}
Rooms.drawGround=function(c,kind,t){if(Rooms.paints(kind))return painted(c,kind);if(!cache[kind])cache[kind]=paint(kind);View.screen(c);c.drawImage(cache[kind],0,0);
 const R=ROOM[kind];(R.walls||[]).forEach(w=>Props.drawWall(c,R.zoom?w:Object.assign({code:true},w)));
 const ph=window.Light&&Light.phase?Light.phase():'day';sun(c,R,ph==='night'||ph==='evening');
 if(R.beam){View.screen(c);const[x,y,w,len,sl]=R.beam;View.beam(c,x,y,w,len,sl,.2)}};
Rooms.queue=function(c,kind,t,P){const R=ROOM[kind];if(R.pic)return paintedQueue(c,kind,t,P);(R.things||[]).forEach(th=>{if(th.p==='counter'&&R.counter&&!th.top){th.top=R.counter[0];th.front=R.counter[1]}Props.place(c,R.zoom?th:Object.assign({code:true},th),t)})};
// A painted room: the painting, then (sorted with everyone) the counter strip over the shopkeeper's big portrait.
const skinOn=k=>!!(window.Alive&&Alive.placed&&Alive.placed(k.slot));
function painted(c,kind){const R=ROOM[kind],im=View.img(R.pic);View.screen(c);if(im)c.drawImage(im,0,0,View.W,View.H);else{c.fillStyle='#2a1c18';c.fillRect(0,0,View.W,View.H)}
 for(const k of R.skins||[]){const p=skinOn(k)&&View.img(k.pic);if(p)c.drawImage(p,k.x,k.y)}
 if(R.draw)try{R.draw(c)}catch(e){}}// R.draw: small things another file hangs on the painting, in its pixels (her wall calendar, life/calendar.js)
// Asleep: their heads on the pillows (eyes shut), then the blanket of whichever bed she has drawn back over them.
function sleepers(c,R){const who=window.Props&&Props.sleepers;if(!who||!R.pillows)return;const S=R.scale||1;View.screen(c);
 // her and him: sleep-heads.png (tools/sleep_heads.py), eyes shut, facing each other, her ponytail on the pillow
 const SLEEP={her:0,him:48},sh=View.img('assets/characters/sleep-heads.png');
 who.forEach((w,i)=>{const pl=R.pillows[i],own=sh&&w in SLEEP,im=pl&&(own?sh:View.img('assets/characters/char-'+w+'-talk.png'));if(!im)return;
  c.drawImage(im,own?SLEEP[w]:48,0,48,30,Math.round(pl[0]-24*S),Math.round(pl[1]-14*S),Math.round(48*S),Math.round(30*S))});
 const[bx,by,bw,bh]=R.blanket,k=(R.skins||[]).find(k=>k.slot==='skin-bed'),fancy=k&&skinOn(k)&&View.img(k.pic),base=View.img(R.pic);
 if(fancy)c.drawImage(fancy,bx-k.x,by-k.y,bw,bh,bx,by,bw,bh);else if(base)c.drawImage(base,bx,by,bw,bh,bx,by,bw,bh)}
function paintedQueue(c,kind,t,P){const R=ROOM[kind],im=View.img(R.pic);if(!im)return;if(R.pillows&&window.Props&&Props.sleepers)View.queue(R.blanket[1]/2+60,cc=>sleepers(cc,R));
 // fronts: more strips like front, for things along the front edge she can stand behind (her room's shoe rack, bag hooks, plants)
 const fim=(R.frontsPic&&View.img(R.frontsPic))||im;for(const[x,y,w,h,sy]of R.fronts||[])View.queue(sy,cc=>{View.screen(cc);cc.drawImage(fim,x,y,w,h,x,y,w,h)});
 if(!R.front)return;const[x,y,w,h,sy]=R.front;
 View.queue(sy,cc=>{View.screen(cc);cc.drawImage(im,x,y,w,h,x,y,w,h)});
 if(R.host&&R.host.bust){const q=Rooms.npcAt(kind,t,P);View.queue(q.y,cc=>bust(cc,R,q,t))}}
/* The shopkeeper behind the counter: one frame of the talk portrait (neutral, blink, half, open, happy, oops).
   Drawn at 40 (it was 56, a head twice hers). Mouth moves while their line plays, a smile now and then while she is at the counter, a blink now and then, a slow breath,
   a little bob while walking to the machine and back. */
function bust(c,R,q,t){const H=R.host,im=View.img('assets/characters/soft-'+H.bust+'.png');if(!im)return;const still=View.still();
 const talk=window.Actors&&Actors.isTalking(R.npc);let f=0;if(talk)f=[2,3,2,0][Math.floor(t*7)%4];else if(q.near&&(t%5)<1.8)f=4;else if(!still&&(t%4.2)<.14)f=1;
 const s=H.size,bob=still?0:q.moving?Math.round(Math.abs(Math.sin(t*8))*2):((t%3.4)<1.5?1:0),x=Math.round(q.x*2-s/2),y=H.base-s+bob;
 View.screen(c);c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,f*256,0,256,256,x,y,s,s);c.restore()}
// Sun through the windows: flat, warm, four-pane patches leaning right, only by day. Hanging lamps glow, more at night.
function sun(c,R,dark){if(dark||!R.sun)return;View.at(c,0,0);c.save();c.globalCompositeOperation='lighter';c.fillStyle='rgba(255,214,140,.15)';
 for(const[x,y,w,h,lean]of R.sun)for(let j=0;j<h;j++){if(j===Math.floor(h/2))continue;const off=Math.round(lean*j/h),half=Math.floor(w/2);c.fillRect(x+off,y+j,half-1,1);c.fillRect(x+off+half+1,y+j,w-half-1,1)}c.restore()}
Rooms.lights=function(c,kind,t,dark,noVignette){const R=ROOM[kind];(R.walls||[]).forEach(w=>{if(w.p==='lamp-hang'){View.at(c,(w.x+w.w/2)*T,(w.y+w.h)*T);View.glow(c,0,-6,dark?80:46,'255,214,140',dark?.4:.16)}});(R.things||[]).forEach(th=>Props.light(c,th,t,dark));if(!noVignette)View.vignette(c,dark?.5:.26)};
})();
