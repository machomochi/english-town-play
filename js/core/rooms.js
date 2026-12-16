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
const ROOM={
 // Her room is small and real-sized (1 px = 2.75 cm): floor tiles 5-14 by 6-10, zoomed in 2x (see Rooms.view).
 // Things with pictures take their size from the PNG; w, h here only set where each one stands.
 home:{wall:'#8a9cc8',wall2:'#7a8cb8',trim:'#f3efe2',floor:'plank',fc:['#c8945c','#b8844e','#a87444'],box:{x0:5,x1:14,y0:6,wall:80},zoom:2,
  walls:[{p:'shelf',x:6.1,y:4.1,w:.9,h:.5},{p:'window',x:8.4,y:3.85,w:1.4,h:.9,curtain:'#ce2e32'}],
  things:[{p:'bed',x:5.2,y:6,w:1.8,h:2,double:true},{p:'bedside-table',x:6.7,y:5.7,w:.6,h:.6},{p:'lamp',x:6.7,y:5.7,w:.6,h:.6,on:'bedside-table',dy:1},
   {p:'makeup-desk',x:7.9,y:5.75,w:1.3,h:.7},{p:'stool',x:8.3,y:6.6,w:.5,h:.5,walk:true},{p:'wardrobe',x:10.4,y:5.75,w:1.6,h:.7},
   {p:'hat-stand',x:12.4,y:5.8,w:.6,h:.5},{p:'bag-hooks',x:13.3,y:4.2,w:.7,h:.3,walk:true,mount:true},{p:'plant-tall',x:14.05,y:5.9,w:.7,h:.5},
   {p:'rug',x:8.25,y:7.9,w:2.3,h:1.1},{p:'shoe-rack',x:13.75,y:8.6,w:.9,h:.6},{p:'mat',x:9.3,y:10.2,w:1.4,h:.6},{p:'plant-small',x:5.15,y:10.3,w:.3,h:.3}],
  uses:[{use:'bed',x:105,y:124,r:16},{use:'bed',x:95,y:136,r:14},{use:'makeup-desk',x:139,y:118,r:14},{use:'wardrobe',x:179,y:114,r:16},
   {use:'hat-stand',x:203,y:112,r:10},{use:'bag-hooks',x:218,y:112,r:10},{use:'shoe-rack',x:206,y:146,r:16}],
  beam:[8.5*TS,6*TS,1.3*TS,100,40],lamp:true},
 // Shops are real-sized too (1 px = 2.75 cm), boxes of 10 tiles zoomed 2x like her room. The counter is always at tiles 8-11
 // in row 4 with the shopkeeper behind it at (160, 60) and her talk spot in row 5 (main.js); the doorway stays at tiles 9-10.
 // Small things on the counter use on:'counter' to stand on its top. Wall boards that came blank get text in pixel letters.
 cafe:{wall:'#7a4a24',wall2:'#6a3e1e',trim:'#e5d3b7',floor:'check',fc:['#e8d9b8','#d8c49c'],counter:['#c08a4e','#8a5a32'],npc:'barista',box:{x0:5,x1:14,y0:3,wall:80},zoom:2,slide:92,
  walls:[{p:'menu',x:6.2,y:1.4,w:1,h:.7,text:'MENU',ink:'#f3efe2',ty:-3},{p:'picture',x:12.3,y:1.2,w:.7,h:.5},{p:'window',x:7.6,y:.85,w:1.4,h:.9,curtain:'#e8bc42'}],
  things:[{p:'counter',x:8,y:4,w:2,h:1},{p:'counter',x:10,y:4,w:2,h:1},{p:'coffee',x:8.3,y:4,w:.6,h:1,on:'counter',dy:1},{p:'register',x:10.9,y:4,w:.5,h:1,on:'counter',dy:1},
   {p:'cakes',x:6.3,y:4,w:1.2,h:1,block:true},
   {p:'table',x:6,y:7.2,w:.9,h:.8},{p:'chair',x:5.35,y:7.4,w:.5,h:.6},{p:'chair',x:7.05,y:7.4,w:.5,h:.6},
   {p:'table',x:12.4,y:7.2,w:.9,h:.8},{p:'chair',x:11.75,y:7.4,w:.5,h:.6},{p:'chair',x:13.45,y:7.4,w:.5,h:.6},
   {p:'plant-tall',x:5.05,y:3.2,w:.7,h:.5},{p:'plant-tall',x:14.2,y:3.2,w:.7,h:.5},{p:'mat',x:9.3,y:10.2,w:1.4,h:.6}]},
 // The clinic box sits a little left, so the waiting chairs are where the patients in data.js stand (x 56 and 104).
 clinic:{wall:'#bfded3',wall2:'#a9cfc2',trim:'#ffffff',floor:'tile',fc:['#e6f1ee','#d3e6e0'],counter:['#ffffff','#9fd8b8'],npc:'nurse',box:{x0:3,x1:12,y0:3,wall:80},zoom:2,slide:92,
  walls:[{p:'window',x:3.7,y:.85,w:1.4,h:.9,curtain:'#9fd8b8'},{p:'cross',x:6.6,y:1.3,w:.5,h:.5},{p:'clock',x:9.8,y:.6,w:.4,h:.4}],
  things:[{p:'counter',x:8,y:4,w:2,h:1},{p:'counter',x:10,y:4,w:2,h:1},{p:'cabinet',x:3.2,y:3.4,w:1.4,h:.6},
   {p:'chair',x:4.3,y:7.8,w:.5,h:.6},{p:'chair',x:5.5,y:7.8,w:.5,h:.6},{p:'cot',x:11.8,y:6.2,w:.9,h:1.8},
   {p:'plant-tall',x:6.4,y:3.2,w:.7,h:.5},{p:'mat',x:9.3,y:10.2,w:1.4,h:.6}]},
 lumi:{wall:'#e8b4c8',wall2:'#dca4ba',trim:'#fff5f8',floor:'plank',fc:['#f0e0e6','#e4d0d8','#d8c4cc'],counter:['#ffffff','#e8a0b4'],npc:'boutique-owner',box:{x0:5,x1:14,y0:3,wall:80},zoom:2,slide:92,
  walls:[{p:'rail',x:5.8,y:1.6,w:1.2,h:.4},{p:'sign',x:9.65,y:.6,w:.7,h:.4,text:'LUMI',ink:'#b0527a'},{p:'window',x:12.2,y:.85,w:1.4,h:.9,curtain:'#e8a0b4'}],
  things:[{p:'counter',x:8,y:4,w:2,h:1},{p:'counter',x:10,y:4,w:2,h:1},{p:'register',x:10.9,y:4,w:.5,h:1,on:'counter',dy:1},
   {p:'stand',x:5.4,y:3.4,w:.8,h:.6},{p:'mirror',x:14,y:3.3,w:.8,h:.6},
   {p:'rack',x:5.2,y:6.4,w:2,h:.8},{p:'rack',x:12.8,y:6.4,w:2,h:.8},{p:'plant-tall',x:7,y:3.2,w:.7,h:.5},{p:'mat',x:9.3,y:10.2,w:1.4,h:.6}]},
 mart:{wall:'#f2c08a',wall2:'#e8b07a',trim:'#fbf0d6',floor:'tile',fc:['#eef0dc','#e0e4c6'],counter:['#f2ead3','#c9a227'],npc:'clerk',box:{x0:5,x1:14,y0:3,wall:80},zoom:2,slide:92,
  walls:[{p:'sign',x:9.65,y:.6,w:.7,h:.4,text:'SHOP',ink:'#c0561a'},{p:'clock',x:12.6,y:.9,w:.4,h:.4}],
  things:[{p:'counter',x:8,y:4,w:2,h:1},{p:'counter',x:10,y:4,w:2,h:1},{p:'register',x:10.9,y:4,w:.5,h:1,on:'counter',dy:1},
   {p:'shop-shelf',x:5.1,y:3.2,w:1.4,h:.8},{p:'shop-shelf',x:13.4,y:3.2,w:1.4,h:.8},
   {p:'fridge',x:5.1,y:6.2,w:1.3,h:.8},{p:'shop-shelf',x:13.4,y:6.2,w:1.4,h:.8},{p:'mat',x:9.3,y:10.2,w:1.4,h:.6}]}};
Rooms.ROOM=ROOM;
/* ---------- real-sized insides for the other buildings (Old Town and later places) ----------
   Rooms.small(b) makes a layout like the January shops: a 10-tile box zoomed 2x, the counter at tiles 8-11 with the
   person behind it at (160, 60) and her talk spot in row 5, the doorway at 9-10. What stands inside follows the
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
Rooms.blocked=function(kind,tx,ty){const b=Rooms.box(kind);if(ty===11&&(tx===9||tx===10))return false;if(tx<b.x0||tx>b.x1||ty>10||ty<b.y0)return true;return solids(kind).has(tx+','+ty)};
// She is through the door when her feet pass the front wall.
Rooms.EXIT_Y=11*T-4;
Rooms.atExit=(x,y)=>y>=Rooms.EXIT_Y&&x>=9*T&&x<11*T;
// The person behind the counter: feet point in map units.
Rooms.NPC={x:160,y:60};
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
Rooms.view=function(kind,P){const R=ROOM[kind];if(!R||!R.zoom)return null;const b=Rooms.box(kind),z=Math.min(R.zoom,Rooms.zoomCap||R.zoom),w=View.W/z,h=View.H/z;// phones cap the zoom (ui/parts/touch.js)
 const left=b.x0*TS,right=(b.x1+1)*TS,top=b.y0*TS-b.wall-8,bottom=View.H;
 const x=Math.round(w>=right-left+16?(left+right)/2-w/2:Math.max(left-8,Math.min(right+8-w,(left+right)/2-w/2)));// wider than the room (phones): the room sits in the middle
 // Up and down: at the back wall the whole wall shows; at the door the doorway shows; in between it slides evenly.
 const s0=R.slide||b.y0*T+4,k=Math.max(0,Math.min(1,(P.y-s0)/(10.7*T-s0)));// shops: the whole wall stays in view while she is at the counter
 const y=Math.round(top+(Math.max(top,bottom-h)-top)*k);return[x,y,z]};
const cache={};
function paint(kind){const R=ROOM[kind],cv=document.createElement('canvas');cv.width=640;cv.height=360;const c=cv.getContext('2d'),B=Rooms.box(kind),WB=B.y0*TS,WT=WB-B.wall,L=B.x0*TS,RT=(B.x1+1)*TS;
 // floor
 for(let y=WB;y<360;y+=16){const row=(y-WB)/16|0;
  if(R.floor==='plank'){let x=-((row*37)%64);while(x<640){const len=48+((row*13+x)&31),col=R.fc[(((row+(x>>5))%R.fc.length)+R.fc.length)%R.fc.length];r(c,x,y,len,16,col);r(c,x,y+15,len,1,sh(col,-.18));r(c,x,y,1,15,sh(col,-.12));r(c,x+1,y,len-1,1,sh(col,.12));
    if(Pix.hash(x,y,3)>.6)r(c,x+8+(Pix.hash(x,y,4)*30|0),y+6,4,1,sh(col,-.08));x+=len}}}
 if(R.floor!=='plank')for(let y=WB;y<360;y+=TS)for(let x=0;x<640;x+=TS){const col=R.fc[((x+y)/TS)%2];r(c,x,y,TS,TS,col);r(c,x,y,TS,1,sh(col,.1));r(c,x,y+TS-1,TS,1,sh(col,-.1));r(c,x+TS-1,y,1,TS,sh(col,-.08))}
 // back wall: wallpaper stripes, a rail, wainscot below, skirting and its shadow on the floor
 r(c,0,0,640,WB,'#1c141c');r(c,0,WT,640,WB-WT,R.wall);for(let x=0;x<640;x+=24)r(c,x,WT,12,WB-WT,R.wall2);
 r(c,0,WB-30,640,28,sh(R.trim,-.05));r(c,0,WB-30,640,2,R.trim);r(c,0,WB-31,640,1,sh(R.wall,-.3));for(let x=8;x<640;x+=40)r(c,x,WB-26,1,22,sh(R.trim,-.15));
 r(c,0,WB-6,640,6,sh(R.trim,-.3));r(c,0,WB-6,640,1,R.trim);r(c,0,WB,640,8,'rgba(28,18,40,.22)');r(c,0,WB+8,640,6,'rgba(28,18,40,.08)');
 r(c,0,WT,640,3,K);
 // side walls (dark tops) and the front wall with the doorway
 if(L>0)r(c,0,0,L,360,'#1c141c');if(RT<640)r(c,RT,0,640-RT,360,'#1c141c');
 r(c,L,WT,12,360-WT,'#3a2a2e');r(c,L+12,WT,2,360-WT,'#5a4248');r(c,RT-14,WT,14,360-WT,'#3a2a2e');r(c,RT-16,WT,2,360-WT,'#5a4248');r(c,L+14,WB,8,360-WB,'rgba(28,18,40,.15)');
 r(c,L,344,288-L,16,'#3a2a2e');r(c,352,344,RT-352,16,'#3a2a2e');r(c,L,342,288-L,2,'#5a4248');r(c,352,342,RT-352,2,'#5a4248');
 r(c,288,344,64,16,'#fff4d8');r(c,288,344,64,4,'#e8d8b0');r(c,286,336,2,24,'#5a4248');r(c,352,336,2,24,'#5a4248');
 return cv}
Rooms.drawGround=function(c,kind,t){if(!cache[kind])cache[kind]=paint(kind);View.screen(c);c.drawImage(cache[kind],0,0);
 const R=ROOM[kind];(R.walls||[]).forEach(w=>Props.drawWall(c,R.zoom?w:Object.assign({code:true},w)));
 if(R.beam){View.screen(c);const[x,y,w,len,sl]=R.beam;View.beam(c,x,y,w,len,sl,.2)}};
Rooms.queue=function(c,kind,t){const R=ROOM[kind];(R.things||[]).forEach(th=>{if(th.p==='counter'&&R.counter&&!th.top){th.top=R.counter[0];th.front=R.counter[1]}Props.place(c,R.zoom?th:Object.assign({code:true},th),t)})};
Rooms.lights=function(c,kind,t,dark,noVignette){const R=ROOM[kind];(R.things||[]).forEach(th=>Props.light(c,th,t,dark));if(!noVignette)View.vignette(c,dark?.5:.26)};
})();
