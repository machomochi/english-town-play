/* EnglishTown: the street (Old Street), in 3/4 view.
   Map: 40 by 22 tiles of 16 map units (drawn at 32 px). The ground is drawn once into a picture and
   reused; buildings, trees, vehicles and props are sorted by their feet with her and the people.
   Building rectangles (B) and the tiles of the door in front of each building are the same as before,
   so js/alive.js, the playthrough check and saved games keep working.
   Plain script, registers window.Town. Needs view.js and props.js. */
(function(){
'use strict';
const View=window.View,Pix=window.Pix,Props=window.Props,r=Pix.r,o=Pix.o,K=Pix.K,sh=Pix.shade,T=16,TS=32;
const Town={OW:40,OH:22};window.Town=Town;
// A place file (game/places/) replaces the street with Town.use(place): its tile function, buildings and things.
let TILE=null;

/* ---------- buildings ----------
   x, y, w, h: tiles of the building's footprint. The roof is drawn in its top rows and a little above.
   The door is the tile below the middle (dx, dy). Each building is also a sprite slot 'bld-<id>'. */
const B=[{id:'cafe',x:3,y:4,w:6,h:5,name:'Café',wall:'#f4ecd8',band:'#5a3a22',roof:'#8a4a32',awning:['#ce2e32','#fbf0d6'],open:1,word:'café'},
 {id:'hotel',x:11,y:4,w:7,h:5,name:'Hotel',wall:'#d9dde6',band:'#2b3e5c',roof:'#3d4f6e',word:'hotel'},
 {id:'clinic',x:23,y:4,w:6,h:5,name:'Clinic',wall:'#fafafa',band:'#3aa66a',roof:'#6f8a7e',open:1,word:'clinic'},
 {id:'lumi',x:31,y:4,w:6,h:5,name:'Lumi',wall:'#fff5f8',band:'#b0527a',roof:'#7a3a5a',awning:['#e8a0b4','#fff5f8'],open:1},
 {id:'home',x:3,y:15,w:6,h:5,name:'Home',wall:'#f2e2c4',band:'#6b7fa8',roof:'#3d5a9a',open:1,word:'home'},
 {id:'mart',x:11,y:15,w:7,h:5,name:'Shop',wall:'#eef3e2',band:'#e87820',roof:'#7a7a72',awning:['#e87820','#fbf0d6'],open:1,word:'shop'}];
B.forEach(b=>{b.dx=b.x+(b.w>>1);b.dy=b.y+b.h});
Town.B=B;
/* Building fronts drawn by the art thread (art.js 'bld-<id>'): where the door is in the picture (px from its left),
   and the blank sign board to letter. The picture is placed so its door stands on the door tile; it covers only
   its own width, and the rest of the footprint is ground again. The hotel keeps its code drawing for now. */
const BART={home:{door:107},cafe:{door:104,board:[85,38,39,13],text:'CAFE'},clinic:{door:116},mart:{door:148,board:[33,34,162,21],text:'SHOP'},lumi:{door:153,board:[136,53,36,14],text:'LUMI'}};
Town.art=b=>BART[b.id]&&View.art('bld-'+b.id);
const PRIVATE={house:1,farmhouse:1,tong:1,barn:1};// people's homes: a shut door, never a padlock
// The picture's left edge in screen px, and the tiles it covers [first, last].
function span(b){const im=Town.art(b);if(!im)return null;const left=Math.round((b.dx+.5)*TS-BART[b.id].door),right=left+im.naturalWidth;
 let a=b.x+b.w,z=b.x-1;for(let x=b.x-1;x<=b.x+b.w;x++){const ov=Math.min(right,(x+1)*TS)-Math.max(left,x*TS);if(ov>=TS*.3){a=Math.min(a,x);z=Math.max(z,x)}}return{left,right,im,a,z}}   // a tile counts when the picture covers a third of it, so she never stands half inside a wall
// Which building stands on this tile (picture width when there is one, else the footprint).
function bAt(x,y){return B.find(b=>{if(y<b.y||y>=b.y+b.h)return false;const s=span(b);return s?(x>=s.a&&x<=s.z):(x>=b.x&&x<b.x+b.w)})}
Town.buildingAt=bAt;
/* What a building blocks: the tiles its picture covers (its own width, from the ground up), all but the top row of the
   roof. So she can't walk through a house from any side (Daniel, 18 Dec: "make sure I can't walk through buildings"), she
   can step up behind the roof's edge and be hidden by it (everything is drawn sorted by feet), and the open ground above a
   low roof is never a wall ("a lot of invisible walls in this game": the footprint was taller than the picture).
   A building with no picture blocks its footprint but the top row. Check: checks/town-walls.js. */
function solidRows(b){const s=span(b);if(!s)return Math.max(2,b.h-1);const rows=Math.ceil(s.im.naturalHeight/TS-0.3);return Math.max(2,Math.min(b.h,rows-1))}
function bSolid(x,y){const b=bAt(x,y);return !!b&&y>=b.y+b.h-solidRows(b)}
Town.solidRows=solidRows;
Town.buildingSolid=bSolid;
Town.DRIVER={tx:14,ty:10};Town.BF={tx:2,ty:20};

/* ---------- ground ----------
   W water, p promenade, = road, g grass, . paving. */
function tile(x,y){if(TILE)return x<0||y<0||x>=Town.OW||y>=Town.OH?'h':TILE(x,y);if(y<2)return'W';if(y===2)return'p';if(y===11||y===12)return'=';if((x===20||x===21)&&y>2)return'=';
 if(x>=23&&x<=37&&y>=15&&y<=20)return'g';
 if(y>=4&&y<=8&&!bAt(x,y))return'g';
 if(y>=15&&y<=19&&x<20&&!bAt(x,y))return'g';
 return'.'}
Town.tile=tile;

/* ---------- things on the street (tiles: top-left of the footprint) ----------
   Lamps, the bench, the notice board and park flowers belong to js/alive.js (tiles 10,10 / 19,13 /
   31,10 / 2,13; bench 25,16; board 22,9; flowers 23,20 / 33,16 / 27,20), so nothing here covers them. */
// Every tree stands on grass: the park, the strips beside the houses and shops.
const TREES=[[24,15],[30,15],[36,16],[25,19],[34,19],[37,20],[1,8],[38,8],[1,18],[18,16]];
const THINGS=[].concat(TREES.map(([x,y])=>({p:'tree',x,y})),
 [{p:'bus',x:12,y:11},{p:'car',x:30,y:12},{p:'sign-stop',x:15,y:10},{p:'ferry',x:26,y:1},{p:'pond',x:28,y:17},
  {p:'bush',x:9,y:8},{p:'bush',x:10,y:5},{p:'bush',x:18,y:8},{p:'bush',x:29,y:8},{p:'bush',x:37,y:5},{p:'bush',x:0,y:6},{p:'bush',x:22,y:5},
  {p:'flowers',x:9,y:6},{p:'flowers',x:19,y:5},{p:'flowers',x:30,y:6},{p:'flowers',x:38,y:7},{p:'flowers',x:0,y:16},{p:'flowers',x:9,y:17},{p:'flowers',x:19,y:18},
  {p:'planter',x:4,y:9,dy:-14},{p:'planter',x:32,y:9,dy:-14},
  // the post box at the kerb by her front path; the bin by the bus stop; the hydrant at the corner
  {p:'mailbox',x:9,y:20},{p:'bin',x:18,y:9},{p:'hydrant',x:22,y:14},{p:'bush',x:2,y:15},
  {p:'fence',x:0,y:19,w:2},{p:'fence',x:17,y:19,w:2}]);
// The two planters sit against the shop fronts (their footprint is the wall), so they don't block the pavement.
THINGS.forEach(t=>{if(t.p==='planter')t.noBlock=true});
Town.things=THINGS;

/* ---------- what blocks her ---------- */
const OS=new Set();Town.solid=OS;
for(let y=0;y<3;y++)for(let x=0;x<40;x++)OS.add(x+','+y);
THINGS.forEach(t=>{const d=Props.defs[t.p];if(!d||!d.solid||t.noBlock)return;const[fw,fh]=Props.foot(t);for(let i=0;i<fw;i++)for(let j=0;j<fh;j++)OS.add((t.x+i)+','+(t.y+j))});
// The driver and him block their tile only while they are drawn there (main.js sets Town.npcVisible), so no invisible wall is left behind.
Town.npcVisible=()=>true;
// People standing in town take up their tile, like the driver and him (realism review #10: she walked through Mr Ho).
const npcAt=(tx,ty)=>Town.npcVisible()&&((tx===Town.DRIVER.tx&&ty===Town.DRIVER.ty)||(tx===Town.BF.tx&&ty===Town.BF.ty)||(Town.people||[]).some(q=>q.x===tx&&q.y===ty));
// Ground that can't be walked on in a place: sea, stream, hedge, wall, rock, field crops.
Town.BLOCK_TILES=new Set(['W','w','h','x','f']);
Town.blocked=(tx,ty)=>Town.blockedGround(tx,ty)||bSolid(tx,ty);
// everything but the buildings, by whole tiles (the map's edge, props, walls and water, people standing)
Town.blockedGround=(tx,ty)=>tx<0||ty<0||tx>=Town.OW||ty>=Town.OH||OS.has(tx+','+ty)||(TILE&&Town.BLOCK_TILES.has(tile(tx,ty)))||npcAt(tx,ty);
/* Where her feet meet a building, in map units: the picture's own left and right edges, not whole tiles (Daniel, 19 Dec:
   "why is there so many invisible walls?": a tile counted as wall when the picture covered a third of it, so beside every
   shop and the school there was up to a tile of open grass she could not step on). Rows as bSolid: all but the roof's top
   row. World.free uses this for her; people and paths (alive.js) keep the whole tiles of Town.blocked. */
Town.wallAt=function(x,y){const ty=Math.floor(y/T);return B.some(b=>{if(ty>=b.y+b.h||ty<b.y+b.h-solidRows(b))return false;const s=span(b);
 const m=s?clearCols(s.im):null,L=s?(s.left+m[0])/2:b.x*T,R=s?(s.right-m[1])/2:(b.x+b.w)*T;return x>=L&&x<R})};
// the clear columns at a picture's left and right edge in its lower half (where her feet meet it), read once; 0 when the
// browser won't let a file:// page read the pixels
const EDGE=new Map();
function clearCols(im){let e=EDGE.get(im);if(e)return e;e=[0,0];try{const w=im.naturalWidth,h=im.naturalHeight,k=document.createElement('canvas');k.width=w;k.height=h;
 const c=k.getContext('2d');c.drawImage(im,0,0);const d=c.getImageData(0,h>>1,w,h-(h>>1)).data,col=x=>{for(let y=0;y<h-(h>>1);y++)if(d[(y*w+x)*4+3]>40)return true;return false};
 let a=0;while(a<w>>2&&!col(a))a++;let z=0;while(z<w>>2&&!col(w-1-z))z++;e=[a,z]}catch(err){}EDGE.set(im,e);return e}

/* ---------- ground picture (drawn once) ---------- */
let G=null;
function paint(){const OW=Town.OW,OH=Town.OH,cv=document.createElement('canvas');cv.width=OW*TS;cv.height=OH*TS;const c=cv.getContext('2d');
 for(let y=0;y<OH;y++)for(let x=0;x<OW;x++){const t=tile(x,y),f=Town.groundExtra&&Town.groundExtra[t];if(f)f(c,x,y,x*TS,y*TS,tile);else ground(c,t,x,y)}
 if(TILE){narrow(c);edges(c,OW,OH);grassEdge(c,OW,OH);if(Town.paintExtra)Town.paintExtra(c,tile);return cv}
 // Edges with height: the kerb in front of the pavement, the sea wall under the promenade.
 for(let x=0;x<40;x++){if(tile(x,10)==='.'){r(c,x*TS,11*TS-4,TS,4,'#8c8f92');r(c,x*TS,11*TS-4,TS,1,'#ccd1d7');r(c,x*TS,11*TS,TS,3,'rgba(20,16,30,.35)')}
  if(tile(x,13)==='.'){r(c,x*TS,13*TS,TS,2,'#ccd1d7');r(c,x*TS,13*TS+2,TS,2,'#8c8f92')}
  r(c,x*TS,3*TS-8,TS,8,'#6f6a5e');r(c,x*TS,3*TS-8,TS,2,'#a59c88');r(c,x*TS+((x*13)%28),3*TS-6,1,6,'#57524a');
  r(c,x*TS,2*TS-6,TS,6,'rgba(20,40,80,.35)')}
 for(let y=3;y<22;y++){if(tile(19,y)!=='='){r(c,20*TS-4,y*TS,4,TS,'#8c8f92');r(c,20*TS-4,y*TS,1,TS,'#ccd1d7')}if(tile(22,y)!=='='){r(c,22*TS,y*TS,3,TS,'#8c8f92')}}
 // Promenade railing along the water.
 for(let x=0;x<40;x++){r(c,x*TS,2*TS+2,TS,3,K);r(c,x*TS,2*TS+3,TS,1,'#e0e3e6');r(c,x*TS+2,2*TS+2,3,12,K);r(c,x*TS+3,2*TS+2,1,11,'#e0e3e6')}
 // Zebra crossing on the main road, by the bus stop and the vertical road.
 for(let i=0;i<5;i++){r(c,18*TS+i*12,11*TS+4,8,TS*2-8,'#e8e4d8')}
 narrow(c);
 // Where grass meets paving: a stone edging on the paving side, and grass tufts growing over it unevenly,
 // so the lawn has a soft natural border instead of a cut straight line. Corners are rounded off.
 grassEdge(c,40,22);
 return cv}
// Where grass meets paving (any place): stone edging and grass tufts, rounded corners.
function grassEdge(c,OW,OH){const isG=(x,y)=>tile(x,y)==='g',isP=(x,y)=>x>=0&&y>=0&&x<OW&&y<OH&&(Town.PAVED||'.').indexOf(tile(x,y))>=0;
 const tuft=['#4f8a3c','#5e9a46','#6aa84f','#86c96a'];
 for(let y=0;y<OH;y++)for(let x=0;x<OW;x++){if(!isG(x,y))continue;const X=x*TS,Y=y*TS,hh=(a)=>Pix.hash(x*7+a,y*11,5);
  const up=isP(x,y-1),dn=isP(x,y+1),lf=isP(x-1,y),rt=isP(x+1,y);
  if(up){r(c,X,Y-2,TS,2,'#b9b2a2');r(c,X,Y-3,TS,1,'#d6d0c2');for(let i=0;i<TS;i+=2){const n=Math.floor(Pix.hash(X+i,Y,3)*4);if(n)r(c,X+i,Y-n,2,n,tuft[(i>>1)%3]);if(n>2)r(c,X+i,Y-n,1,1,tuft[3])}}
  if(dn){r(c,X,Y+TS,TS,3,'rgba(30,40,20,.18)');r(c,X,Y+TS,TS,1,'#b9b2a2');for(let i=0;i<TS;i+=2){const n=Math.floor(Pix.hash(X+i,Y+TS,4)*3);if(n)r(c,X+i,Y+TS,2,n,tuft[(i>>1)%2])}}
  if(lf){r(c,X-2,Y,2,TS,'#b9b2a2');for(let j=0;j<TS;j+=2){const n=Math.floor(Pix.hash(X,Y+j,5)*3);if(n)r(c,X-n,Y+j,n,2,tuft[(j>>1)%3])}}
  if(rt){r(c,X+TS,Y,2,TS,'#b9b2a2');r(c,X+TS+2,Y,2,TS,'rgba(30,40,20,.12)');for(let j=0;j<TS;j+=2){const n=Math.floor(Pix.hash(X+TS,Y+j,6)*3);if(n)r(c,X+TS,Y+j,n,2,tuft[(j>>1)%3])}}
  // rounded outer corners: paving shows a little into the grass
  const cut=(cx,cy,dx,dy)=>{if(!tex(c,'tex-pavement',0,0))return;const im=texArt('tex-pavement');for(let k=0;k<4;k++){const w=4-k;c.drawImage(im,(cx+ (dx<0?-w:0))%im.width,(cy+dy*k)%im.height,w,1,cx+(dx<0?-w:0),cy+dy*k,w,1)}};
  if(up&&lf)cut(X,Y,1,1);if(up&&rt)cut(X+TS,Y,-1,1);if(dn&&lf)cut(X,Y+TS-1,1,-1);if(dn&&rt)cut(X+TS,Y+TS-1,-1,-1)}}
/* Edges with height in a place, worked out from the tiles (kerbs come from narrow()): the sea wall where
   land meets the sea below it, a railing along the promenade, centre lines on two-lane roads, zebra crossings (Town.crossings). */
function edges(c,OW,OH){const at=(x,y)=>tile(x,y),road=(x,y)=>at(x,y)==='=';
 for(let y=0;y<OH;y++)for(let x=0;x<OW;x++){const X=x*TS,Y=y*TS,t=at(x,y);
  if(t==='='){// centre lines: between the two rows of a two-row road, between the two columns of a two-column road
   if(!road(x,y-1)&&road(x,y+1)&&!road(x,y+2)&&(road(x-1,y)||road(x+1,y))&&!(road(x,y-1)))r(c,X+6,Y+TS-1,18,2,'#efe9d8');
   if(!road(x-1,y)&&road(x+1,y)&&!road(x+2,y)&&(road(x,y-1)||road(x,y+1))&&!(!road(x,y+1)&&road(x+1,y+1)&&road(x-1,y)))r(c,X+TS-1,Y+6,2,18,'#efe9d8')}
  if(t!=='W'&&t!=='w'&&at(x,y+1)==='W'&&y+1<OH){// sea wall face, then the railing on the promenade
   r(c,X,Y+TS,TS,10,'#6f6a5e');r(c,X,Y+TS,TS,2,'#a59c88');r(c,X+((x*13)%28),Y+TS+2,1,8,'#57524a');r(c,X,Y+TS+10,TS,5,'rgba(20,40,80,.35)');
   if(t==='p'){r(c,X,Y+TS-12,TS,3,K);r(c,X,Y+TS-11,TS,1,'#e0e3e6');r(c,X+2,Y+TS-12,3,12,K);r(c,X+3,Y+TS-12,1,11,'#e0e3e6')}}}
 (Town.crossings||[]).forEach(z=>{if(z.v)for(let i=0;i<z.h*TS/12-1;i++)r(c,z.x*TS+4,z.y*TS+i*12+2,z.w*TS-8,8,'#e8e4d8');else for(let i=0;i<z.w*TS/12-1;i++)r(c,z.x*TS+i*12+2,z.y*TS+4,8,z.h*TS-8,'#e8e4d8')})}
/* A narrower road: wherever a road tile touches pavement, the pavement reaches 8 px further onto the road and the
   kerb moves with it, so roads look a quarter narrower while the tiles (and where she can walk) stay the same.
   Works from Town.tile, so any street layout gets it. */
function narrow(c){const N=8,isR=(x,y)=>tile(x,y)==='=',isP=(x,y)=>x>=0&&y>=0&&x<Town.OW&&y<Town.OH&&tile(x,y)==='.';
 const isS=(x,y)=>x>=0&&y>=0&&x<Town.OW&&y<Town.OH&&'arpt'.indexOf(tile(x,y))>=0;
 const pave=(X,Y,w,h)=>{const im=texArt('tex-pavement');if(!im){r(c,X,Y,w,h,'#e8dcc4');return}for(let yy=Y;yy<Y+h;yy++)for(let xx=X;xx<X+w;xx+=TS){const ww=Math.min(TS-(xx%TS),X+w-xx);c.drawImage(im,xx%im.width,yy%im.height,ww,1,xx,yy,ww,1)}};
 const KF='#a39684',KT='#e6dcca',SHD='rgba(36,28,72,.28)';
 for(let y=0;y<Town.OH;y++)for(let x=0;x<Town.OW;x++){if(!isR(x,y))continue;const X=x*TS,Y=y*TS;
  if(isP(x,y-1)){pave(X,Y-4,TS,N+4);r(c,X,Y+N-4,TS,4,KF);r(c,X,Y+N-4,TS,1,KT);r(c,X,Y+N,TS,3,SHD)}
  if(isP(x,y+1)){pave(X,Y+TS-N,TS,N+4);r(c,X,Y+TS-N,TS,1,KT);r(c,X,Y+TS-N+1,TS,2,KF)}
  if(isP(x-1,y)){pave(X-4,Y,N+4,TS);r(c,X+N-4,Y,4,TS,KF);r(c,X+N-4,Y,1,TS,KT);r(c,X+N,Y,2,TS,SHD)}
  if(isP(x+1,y)){pave(X+TS-N,Y,N+4,TS);r(c,X+TS-N,Y,3,TS,KF);r(c,X+TS-N,Y,1,TS,KT)}
  // a road that runs into a square, cobbles, steps or the promenade ends at a kerb instead of just stopping
  if(isS(x,y-1)){r(c,X,Y,TS,3,KF);r(c,X,Y,TS,1,KT);r(c,X,Y+3,TS,3,SHD)}
  if(isS(x,y+1)){r(c,X,Y+TS-3,TS,1,KT);r(c,X,Y+TS-2,TS,2,KF)}
  if(isS(x-1,y)){r(c,X,Y,3,TS,KF);r(c,X,Y,1,TS,KT);r(c,X+3,Y,2,TS,SHD)}
  if(isS(x+1,y)){r(c,X+TS-3,Y,3,TS,KF);r(c,X+TS-3,Y,1,TS,KT)}}
 // where pavement meets another stone, a thin joint so the two don't run into each other
 for(let y=0;y<Town.OH;y++)for(let x=0;x<Town.OW;x++){if(!isP(x,y))continue;const X=x*TS,Y=y*TS;
  if(isS(x+1,y))r(c,X+TS-2,Y,2,TS,KF);if(isS(x-1,y))r(c,X,Y,2,TS,KF);if(isS(x,y+1))r(c,X,Y+TS-2,TS,2,KF);if(isS(x,y-1))r(c,X,Y,TS,2,KF)}}
// A tile cut from a repeating texture picture (tex-*), so neighbouring tiles join up.
// Pavement in a warm cream and road in a blue-grey (no pure grey anywhere): the texture pictures are washed once.
const WASH={'tex-pavement':'#fff7ea','tex-road':'#c8d2ec'},washed={};
function texArt(id){const im=View.art(id);if(!im||!WASH[id])return im;let k=washed[id];if(k&&k.src===im)return k.cv;
 const cv=document.createElement('canvas');cv.width=im.naturalWidth;cv.height=im.naturalHeight;const x=cv.getContext('2d');x.drawImage(im,0,0);
 x.globalCompositeOperation='multiply';x.fillStyle=WASH[id];x.fillRect(0,0,cv.width,cv.height);x.globalCompositeOperation='destination-in';x.drawImage(im,0,0);
 washed[id]={src:im,cv};return cv}
function tex(c,id,X,Y){const im=texArt(id);if(!im)return false;const w=im.width,h=im.height;c.drawImage(im,X%w,Y%h,TS,TS,X,Y,TS,TS);return true}
function ground(c,t,x,y){const X=x*TS,Y=y*TS,h=(a,s)=>Pix.hash(x*3+a,y*5+s,7);
 if(t==='g'&&tex(c,'tex-grass',X,Y)){if(h(9,9)>.86){const col=['#f3f5f6','#faeb66','#ea5c5b'][(x+y)%3];r(c,X+(h(8,1)*26|0)+3,Y+(h(8,2)*24|0)+3,2,2,col)}return}
 if(t==='.'&&tex(c,'tex-pavement',X,Y))return;
 if(t==='='&&tex(c,'tex-road',X,Y)){if(y===11&&x!==20&&x!==21&&!(x>=18&&x<=19))r(c,X+6,Y+TS-1,18,2,'#efe9d8');if(x===20&&y>2&&y!==11&&y!==12)r(c,X+TS-1,Y+6,2,18,'#efe9d8');return}
 if(t==='W'){r(c,X,Y,TS,TS,'#2f6cb8');r(c,X,Y,TS,TS/2,'#3a7cc8');if(h(1,1)>.4)r(c,X+(h(2,1)*20|0),Y+4+(h(3,1)*20|0),8,1,'#85b8e8')}
 else if(t==='p'){r(c,X,Y,TS,TS,'#b08a62');for(let i=0;i<4;i++){r(c,X,Y+i*8+7,TS,1,'#8a6a4a');if(h(i,2)>.5)r(c,X+(h(i,3)*28|0),Y+i*8+2,2,1,'#c8a07a')}}
 else if(t==='='){r(c,X,Y,TS,TS,'#55555c');for(let i=0;i<6;i++){r(c,X+(h(i,4)*30|0),Y+(h(i,5)*30|0),1,1,i%2?'#636369':'#4a4a50')}
  if(y===11&&x!==20&&x!==21&&!(x>=18&&x<=19))r(c,X+6,Y+TS-1,18,2,'#efe9d8');if(x===20&&y>2&&y!==11&&y!==12)r(c,X+TS-1,Y+6,2,18,'#efe9d8')}
 else if(t==='g'){r(c,X,Y,TS,TS,'#6aa84f');r(c,X,Y,TS,1,'#78b85a');for(let i=0;i<7;i++){const gx=X+(h(i,6)*30|0),gy=Y+(h(i,7)*28|0);r(c,gx,gy,1,3,'#4f8a3c');r(c,gx+1,gy+1,1,2,'#5e9a46');if(i<2)r(c,gx+2,gy,1,2,'#8ccc6a')}
  if(h(9,9)>.86){const col=['#f3f5f6','#faeb66','#ea5c5b'][(x+y)%3];r(c,X+(h(8,1)*26|0)+3,Y+(h(8,2)*24|0)+3,2,2,col)}}
 else{r(c,X,Y,TS,TS,'#d8d0c2');const off=(y%2)*16;r(c,X,Y+TS-1,TS,1,'#b8ae9e');r(c,X+((off+15)%TS),Y,1,TS-1,'#b8ae9e');r(c,X,Y,TS,1,'#e4ddd0');
  if(h(1,8)>.6)r(c,X+(h(2,8)*28|0),Y+(h(3,8)*26|0),3,1,'#c8bfb0');if(h(4,8)>.8)r(c,X+(h(5,8)*28|0),Y+(h(6,8)*26|0),1,1,'#a89e8e')}}

/* ---------- a building front ---------- */
function drawBuilding(c,b,glow,t){const W=b.w*TS,H=b.h*TS,dxp=(b.dx-b.x)*TS;// origin: bottom-left of footprint
 const roofH=56,wallTop=-H+roofH-10;
 // Front wall
 r(c,0,wallTop,W,H-roofH+10,K);r(c,1,wallTop+1,W-2,H-roofH+8,b.wall);
 if(b.id==='home'){for(let y=wallTop+8;y<-4;y+=8)r(c,1,y,W-2,1,sh(b.wall,-.08))}// boards
 else if(b.id==='hotel'){for(let y=wallTop+6;y<-4;y+=6)for(let x=((y/6)%2)*8;x<W;x+=16)r(c,x+1,y,14,1,sh(b.wall,-.1))}// bricks
 else for(let i=0;i<14;i++)r(c,2+(Pix.hash(i,b.x,3)*(W-6)|0),wallTop+4+(Pix.hash(i,b.y,4)*(H-roofH)|0),2,1,sh(b.wall,-.05));
 r(c,1,-8,W-2,7,sh(b.wall,-.22));r(c,1,-9,W-2,1,sh(b.wall,-.3));// base course
 // Roof: a lit top face seen from above, with a front edge.
 if(b.id==='home'){r(c,-6,-H-8,W+12,roofH+6,K);r(c,-5,-H-7,W+10,roofH+3,sh(b.roof,-.25));for(let y=0;y<roofH+2;y+=6)for(let x=(y/6%2)*7-7;x<W+10;x+=14){const xx=Math.max(-5,-5+x),ww=Math.min(13,W+5-xx,-5+x+13-xx);if(ww>0){r(c,xx,-H-7+y,ww,5,sh(b.roof,y<20?.18:0));r(c,xx,-H-3+y,ww,1,sh(b.roof,-.25))}}
  r(c,-6,-H+roofH-4,W+12,4,sh(b.roof,-.4));r(c,W-46,-H-26,16,24,K);r(c,W-45,-H-25,14,22,'#a0522d');r(c,W-47,-H-28,18,4,K)}
 else if(b.id==='hotel'){r(c,-2,-H-6,W+4,roofH,K);r(c,-1,-H-5,W+2,roofH-2,b.roof);for(let x=4;x<W;x+=10)r(c,x,-H-5,2,roofH-6,sh(b.roof,-.15));r(c,-2,-H+roofH-8,W+4,4,sh(b.roof,-.4));
  for(let i=0;i<3;i++){o(c,20+i*(W-50)/2,-H+6,18,16,'#ffe9a8')}}
 else{r(c,-2,-H-2,W+4,roofH-4,K);r(c,-1,-H-1,W+2,roofH-8,sh(b.roof,.35));r(c,-1,-H-1,W+2,3,sh(b.roof,.5));r(c,-2,-H+roofH-10,W+4,6,b.roof);r(c,-2,-H+roofH-5,W+4,2,sh(b.roof,-.35));
  Pix.box(c,W-50,-H+4,26,8,10,'#ccd1d7','#8c8f92');r(c,W-46,-H+15,18,1,'#6f7374')}// flat roof with an air box
 // Windows
 const win=(x,y,w,h,inside)=>{o(c,x,y,w,h,'#85aacc');r(c,x+1,y+1,w-2,(h-2)/2|0,'#a9d4f5');r(c,x+3,y+3,3,h/2|0,'#e8f4fb');if(inside)inside(x,y,w,h);r(c,x-2,y+h,w+4,3,K);r(c,x-1,y+h,w+2,1,'#f3f5f6')};
 const wy=wallTop+36;
 if(b.id==='home'){for(const x of[18,W-58]){win(x,wy-6,40,34,(x,y,w,h)=>{r(c,x+1,y+1,8,h-2,'#e8a0b4');r(c,x+w-9,y+1,8,h-2,'#e8a0b4');r(c,x+w/2,y+1,1,h-2,K)});Pix.box(c,x-2,wy+30,44,4,6,'#7a4a2e','#5e3a24');for(let i=0;i<6;i++)r(c,x+2+i*7,wy+26,4,4,['#ea5c5b','#faeb66','#f3f5f6'][i%3])}}
 else if(b.id==='cafe'){win(14,wy,52,30,(x,y)=>{r(c,x+8,y+18,10,8,'#fff');r(c,x+18,y+20,3,4,'#fff');r(c,x+30,y+16,14,10,'#c68366')});win(W-64,wy,48,30,(x,y)=>{r(c,x+6,y+14,36,2,'#5e3a24');for(let i=0;i<4;i++)r(c,x+8+i*9,y+8,6,6,['#c68366','#f3c9d6','#faeb66','#fff'][i])})}
 else if(b.id==='clinic'){win(W-70,wy,52,32);r(c,18,wy+2,40,30,K);r(c,19,wy+3,38,28,'#ffffff');r(c,34,wy+6,8,22,'#3aa66a');r(c,27,wy+13,22,8,'#3aa66a')}
 else if(b.id==='lumi'){win(12,wy-4,W-24-60,36,(x,y,w,h)=>{const cl=['#ea5c5b','#faeb66','#3d6895','#3f8a52','#f3f5f6'];r(c,x+2,y+5,w-4,1,'#8c8f92');for(let i=0;i<Math.floor((w-8)/9);i++){r(c,x+4+i*9,y+6,7,18,K);r(c,x+5+i*9,y+7,5,16,cl[i%5])}})}
 else if(b.id==='mart'){win(14,wy,70,32,(x,y,w)=>{for(let s=0;s<2;s++){r(c,x+2,y+12+s*12,w-4,1,'#8a6a4a');for(let i=0;i<9;i++)r(c,x+4+i*7,y+5+s*12,5,7,['#ea5c5b','#faeb66','#e87820','#67bb92'][(i+s)%4])}});win(W-66,wy,48,32)}
 else if(b.id==='hotel'){for(let i=0;i<4;i++){const x=12+i*52;if(Math.abs(x+16-dxp-16)<34)continue;win(x,wy-4,32,30,(x,y,w,h)=>r(c,x+1,y+1,w-2,6,'#ffe9a8'))}}
 // Awning: striped top seen from above, a scalloped front edge, and the shadow it throws on the wall.
 if(b.awning){const ay=wallTop+16;r(c,4,ay+16,W-8,8,'rgba(28,18,40,.22)');r(c,2,ay,W-4,16,K);for(let x=3;x<W-3;x+=12){r(c,x,ay+1,6,14,b.awning[0]);r(c,x+6,ay+1,6,14,b.awning[1])}
  for(let x=3;x<W-3;x+=12){r(c,x,ay+15,6,5,b.awning[0]);r(c,x+1,ay+20,4,1,sh(b.awning[0],-.3));r(c,x+6,ay+15,6,4,b.awning[1])}r(c,2,ay+1,W-4,2,'rgba(255,255,255,.35)')}
 // Sign board under the roof edge, in the pixel font.
 // Sign text at 27 px: Jersey 15's own pixel grid (27 per em), so every letter stroke is one even pixel.
 const tw=View.text(b.name,27,'#ffffff').width,sw=Math.min(W-24,tw+22),sx=(W-sw)/2|0,sy=wallTop-12;o(c,sx,sy,sw,28,b.band);r(c,sx+1,sy+1,sw-2,2,sh(b.band,.25));View.label(c,b.name,sx+sw/2,sy+14,27,'#ffffff',sh(b.band,-.5));
 // Door: two tiles tall, a step in front, a lamp beside it.
 const dx=dxp,dh=60;r(c,dx-3,-dh-4,38,dh+4,glow?'#f1d413':K);r(c,dx-1,-dh-2,34,dh+2,sh(b.wall,-.25));
 const open=Town.isOpen?Town.isOpen(b):b.open;if(open){r(c,dx+1,-dh,30,dh-2,'#7a4a24');r(c,dx+1,-dh,30,3,'#9a6640');r(c,dx+4,-dh+6,10,22,'#8a5a32');r(c,dx+18,-dh+6,10,22,'#8a5a32');r(c,dx+6,-dh+8,6,12,'#bfe4fa');r(c,dx+20,-dh+8,6,12,'#bfe4fa');r(c,dx+24,-30,3,3,'#f1d413')}
 else{r(c,dx+1,-dh,30,dh-2,'#6f7374');for(let j=0;j<12;j++)r(c,dx+1,-dh+3+j*5,30,1,'#565a5c');o(c,dx+8,-32,16,12,'#f1d413');r(c,dx+12,-38,8,7,K);r(c,dx+14,-36,4,5,'#6f7374')}
 r(c,dx-6,-2,44,4,K);r(c,dx-5,-2,42,2,'#ccd1d7');
 // Contact shadow where the wall meets the pavement.
 r(c,0,0,W,3,'rgba(28,18,40,.3)')}
Town.drawBuilding=drawBuilding;
/* Lettering for the blank sign boards: a small pixel alphabet (5 rows), drawn 2x, so the letters are crisp
   at any size the board has. Only capitals; É gets its accent above. */
const GLYPH={A:['010','101','111','101','101'],B:['110','101','110','101','110'],C:['011','100','100','100','011'],E:['111','100','110','100','111'],F:['111','100','110','100','100'],
 H:['101','101','111','101','101'],I:['111','010','010','010','111'],L:['100','100','100','100','111'],M:['10001','11011','10101','10001','10001'],N:['1001','1101','1011','1001','1001'],
 O:['010','101','101','101','010'],P:['110','101','110','100','100'],S:['011','100','010','001','110'],T:['111','010','010','010','010'],U:['101','101','101','101','111'],
 D:['110','101','101','101','110'],G:['011','100','101','101','011'],K:['101','101','110','101','101'],R:['110','101','110','101','101'],W:['10001','10001','10101','11011','10001'],Y:['101','101','010','010','010'],' ':['00'],'É':['111','100','110','100','111']};
/* The Closed sign on a shut shop door: just a small board with CLOSED on it, centred on the painted door (Daniel, 18 Dec: no string), painted (assets/world/sign-closed.png,
   tools/cut_shop_props.py) when that picture is there, else drawn here. (x, y) = the board's top centre. */
const PAINTED_SIGN=true;// assets/world/sign-closed.png is in the folder (tools/cut_shop_props.py, 19 Dec); false draws the board in code
function closedSign(c,x,y){const w=34,h=14,im=PAINTED_SIGN&&View.img('assets/world/sign-closed.png');x=Math.round(x);
 if(im&&im.naturalWidth){const ph=Math.round(w*im.naturalHeight/im.naturalWidth);c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,x-w/2,y,w,ph);c.restore();View.pixText(c,'CLOSED',x,y+ph/2,1,'#8a2a1e');return}
 r(c,x-w/2,y,w,h,K);r(c,x-w/2+1,y+1,w-2,h-2,'#8a4a2a');r(c,x-w/2+2,y+2,w-4,h-4,'#f4e4c4');View.pixText(c,'CLOSED',x,y+h/2,1,'#8a2a1e')}
function letter(c,b,L,top){const A=BART[b.id];if(!A||!A.board)return;const[bx,by,bw,bh]=A.board,txt=A.text;let sc=bh>=18?3:2;
 const width=s=>[...s].reduce((n,ch)=>n+((GLYPH[ch]||GLYPH.I)[0].length+1)*sc,-sc);while(sc>1&&width(txt)>bw-4)sc--;
 let x=Math.round(L+bx+(bw-width(txt))/2);const y=Math.round(top+by+(bh-5*sc)/2);
 for(const ch of txt){const g=GLYPH[ch]||GLYPH.I;g.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]==='1'){r(c,x+i*sc+1,y+j*sc+1,sc,sc,'rgba(40,24,16,.35)');r(c,x+i*sc,y+j*sc,sc,sc,'#3a2418')}});
  if(ch==='É'){r(c,x+sc,y-2*sc+1,sc,sc,'#3a2418');r(c,x+2*sc,y-2*sc,sc,sc,'#3a2418')}x+=(g[0].length+1)*sc}}

/* ---------- drawing the street ---------- */
let gKey='';
Town.drawGround=function(c,t){const k=['tex-grass','tex-pavement','tex-road'].map(id=>View.art(id)?1:0).join('')+B.map(b=>Town.art(b)?1:0).join('');if(!G||k!==gKey){G=paint();gKey=k}View.screen(c);const[cx,cy]=View.cam;c.drawImage(G,-cx*2,-cy*2);
 // moving sparkles on the water
 View.world(c);const ph=Math.floor(t*2);if(TILE){sparkle(c,t);return}for(let i=0;i<14;i++){const x=(i*47+ph*5*(i%3?1:-1))%640,y=4+((i*13)%22);if(y<30){c.fillStyle='rgba(220,240,255,.7)';c.fillRect(x/2,y/2,3,.5)}}};
// Sea sparkles in a place: a few moving glints on the water tiles in view.
function sparkle(c,t){const[cx,cy]=View.cam,x0=Math.floor(cx/T),y0=Math.floor(cy/T);c.fillStyle='rgba(220,240,255,.7)';
 for(let y=y0;y<y0+13;y++)for(let x=x0;x<x0+22;x++){if(tile(x,y)!=='W')continue;const k=Pix.hash(x,y,9),ph=(t*.7+k*5)%3;if(ph<1)c.fillRect(x*T+((k*97)%12)+ph*3,y*T+((k*53)%12)+2,3,.5)}}
// Only what can be on screen is drawn (a place can hold hundreds of things).
function near(x,y,pad){const[cx,cy]=View.cam,px=pad||3;return x>=cx/T-px-4&&x<=cx/T+View.UW/T+px+4&&y>=cy/T-2&&y<=cy/T+View.UH/T+px+4}
Town.queue=function(c,t,glowId){B.forEach(b=>{if(TILE&&!near(b.x+b.w/2,b.y+b.h,b.w+2))return;const s=span(b);
  const draw=cc=>{if(s){View.at(cc,b.x*T,(b.y+b.h)*T);const L=s.left-b.x*TS,h=s.im.naturalHeight;cc.drawImage(s.im,L,-h);letter(cc,b,L,-h);
    // js/core/light.js: where the picture is (lit windows, chimney smoke, café steam), and its windows glowing in the evening
    if(window.Light){Light.building('bld-'+b.id,s.im,b.x*T+L/2,(b.y+b.h)*T-h/2);Light.windows(cc,'bld-'+b.id,L,-h)}
    const open=Town.isOpen?Town.isOpen(b):b.open,dxp=(b.dx-b.x)*TS+16;
    if(!open&&!PRIVATE[b.kind]){const A=BART[b.id]||{};closedSign(cc,dxp+(A.sign!=null?A.sign-A.door:0),-46)}// a Closed sign hangs on a shut door (Daniel, 18 Dec: a sign, not a padlock)
    if(glowId===b.id){r(cc,dxp-20,-78,40,3,'#f1d413')}return}
   View.at(cc,b.x*T,(b.y+b.h)*T);const dr=b.kind&&Town.drawers&&Town.drawers[b.kind];if(dr)dr(cc,b,glowId===b.id,t);else drawBuilding(cc,b,glowId===b.id,t)};
  const shadow=s&&window.Shadow?cc=>{View.at(cc,b.x*T,(b.y+b.h)*T);Shadow.cast(cc,s.im,0,0,s.im.naturalWidth,s.im.naturalHeight,s.left-b.x*TS,0,.22)}:s?cc=>{View.at(cc,b.x*T,(b.y+b.h)*T);cc.fillStyle='rgba(28,18,40,.2)';cc.fillRect(s.right-b.x*TS,-s.im.naturalHeight+30,10,s.im.naturalHeight-30);cc.fillRect(s.left-b.x*TS+6,0,s.right-s.left,4)}
   :cc=>{View.at(cc,b.x*T,(b.y+b.h)*T);cc.fillStyle='rgba(28,18,40,.2)';cc.fillRect(b.w*TS,-b.h*TS+20,10,b.h*TS-16)};
  View.queue((b.y+b.h)*T,draw,shadow)});
 // a bush or flower bed placed in a gap between the old drawn fronts is left out where a building picture now stands
 THINGS.forEach(th=>{if(TILE&&!near(th.x,th.y))return;if((th.p==='bush'||th.p==='flowers')&&bAt(th.x,th.y))return;Props.place(c,th,t)})};
Town.lights=function(c,t,dark){THINGS.forEach(th=>{if(!TILE||near(th.x,th.y))Props.light(c,th,t,dark)});if(dark)B.forEach(b=>{if(!(Town.isOpen?Town.isOpen(b):b.open))return;View.at(c,b.x*T,(b.y+b.h)*T);View.glow(c,(b.dx-b.x)*TS+16,-40,60,'255,210,140',.3)})};
/* ---------- switching to a place (game/places/places.js calls this) ----------
   place: {id, title, W, H, tile(x,y), B, things, DRIVER, BF, crossings, alive, ...}. Arrays and the DRIVER and BF
   objects are changed in place, so every file that kept a reference (main.js, alive.js, the map) sees the new place. */
const BASE={OW:40,OH:22,B:B.slice(),things:THINGS.slice(),DRIVER:Object.assign({},Town.DRIVER),BF:Object.assign({},Town.BF),BART:Object.assign({},BART)};
Town.use=function(pl){if(!pl){TILE=null;Town.OW=BASE.OW;Town.OH=BASE.OH;Town.W=BASE.OW;Town.H=BASE.OH}
 else{TILE=pl.tile;Town.OW=Town.W=pl.W;Town.OH=Town.H=pl.H}
 B.length=0;(pl?pl.B:BASE.B).forEach(b=>{if(b.dx==null)b.dx=b.x+(b.w>>1);if(b.dy==null)b.dy=b.y+b.h;B.push(b)});
 THINGS.length=0;(pl?pl.things:BASE.things).forEach(t=>THINGS.push(t));
 Object.assign(Town.DRIVER,pl&&pl.DRIVER?pl.DRIVER:pl?{tx:-99,ty:-99}:BASE.DRIVER);Object.assign(Town.BF,pl&&pl.BF?pl.BF:pl?{tx:-99,ty:-99}:BASE.BF);
 for(const k in BART)delete BART[k];Object.assign(BART,BASE.BART,pl&&pl.art||{});
 OS.clear();if(!pl)for(let y=0;y<3;y++)for(let x=0;x<40;x++)OS.add(x+','+y);
 THINGS.forEach(t=>{if(t.p==='planter'&&!pl)t.noBlock=true;const d=Props.defs[t.p];if(!d||!d.solid||t.noBlock||t.walk)return;const[fw,fh]=Props.foot(t);for(let i=0;i<fw;i++)for(let j=0;j<fh;j++)OS.add((t.x+i)+','+(t.y+j))});
 ['title','place','exits','spots','alive','crossings','lost','areas','LILY','start','people'].forEach(k=>{Town[k]=pl?(k==='place'?pl.id:pl[k]):undefined});
 Town.PAVED=pl&&pl.paved||'.';G=null;gKey=''};
})();
