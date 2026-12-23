/* EnglishTown: what the places are made of, drawn by code in 3/4 view (light from the upper left, 1 px outline
   in a dark shade, three flat tones): the ground letters a place uses beyond the street's, building kinds
   (house, tong, stall, school, temple, hut, farmhouse, barn, and windows for 'shop'), and new props.
   Each new prop is a sprite slot like every other: art.js 'prop-<id>' replaces the code drawing when it exists.
   Plain script. Needs js/core/view.js, props.js, town.js, actors.js. */
(function(){
'use strict';
if(!window.Town||!window.Props||!window.Pix)return;
const View=window.View,Pix=window.Pix,Props=window.Props,r=Pix.r,o=Pix.o,K=Pix.K,sh=Pix.shade,TS=32,T=16;
const h3=(x,y,s)=>Pix.hash(x,y,s);
const GREEN=['#1f4a33','#2e6b45','#3f8a52','#5aa95e','#86c96a'];

/* ---------- ground letters ---------- */
function tex(c,id,X,Y){const im=View.art(id);if(!im)return false;c.drawImage(im,X%im.naturalWidth,Y%im.naturalHeight,TS,TS,X,Y,TS,TS);return true}
const G=Town.groundExtra=Town.groundExtra||{};
// a lane: small grey-brown cobbles
G.a=(c,x,y,X,Y)=>{r(c,X,Y,TS,TS,'#b7aa96');for(let j=0;j<4;j++)for(let i=0;i<4;i++){const ox=(j%2)*4,cx=X+i*8+ox-2,cy=Y+j*8;const k=h3(x*4+i,y*4+j,3);
  r(c,cx+1,cy+1,7,6,k>.6?'#c9bca6':k>.3?'#bdb09a':'#ad9f89');r(c,cx+1,cy+1,6,1,'#d8ccb8');r(c,cx+1,cy+7,7,1,'#958873')}};
// plaza stone: big warm slabs in a running bond
G.r=(c,x,y,X,Y)=>{r(c,X,Y,TS,TS,'#e2d6bf');const off=(y%2)*16;r(c,X,Y+TS-1,TS,1,'#c4b59b');r(c,X+((off+15)%TS),Y,1,TS-1,'#c4b59b');r(c,X,Y,TS,1,'#efe5d2');
  if(h3(x,y,4)>.7)r(c,X+(h3(x,y,5)*26|0)+2,Y+(h3(x,y,6)*24|0)+3,3,1,'#d3c6ad')};
// steps: stone treads with a dark riser every half tile
G.t=(c,x,y,X,Y)=>{r(c,X,Y,TS,TS,'#cfc6b6');for(let j=0;j<2;j++){r(c,X,Y+j*16+11,TS,4,'#a59c8c');r(c,X,Y+j*16,TS,1,'#e4ddd0')}r(c,X,Y,2,TS,'#9a9080');r(c,X+TS-2,Y,2,TS,'#9a9080')};
// dirt path and yards
G.d=(c,x,y,X,Y)=>{r(c,X,Y,TS,TS,'#c9a878');for(let i=0;i<6;i++){const k=h3(x*6+i,y,7);r(c,X+(k*30|0),Y+(h3(x,y*6+i,8)*30|0),k>.5?2:1,1,k>.5?'#a8885a':'#dcc196')}
  if(h3(x,y,9)>.75)r(c,X+(h3(x,y,10)*24|0)+4,Y+(h3(x,y,11)*20|0)+6,3,2,'#9a7c52')};
// hill grass: the grass texture with a darker tone
G.u=(c,x,y,X,Y)=>{if(!tex(c,'tex-grass',X,Y))r(c,X,Y,TS,TS,'#6aa84f');c.fillStyle='rgba(30,60,30,.16)';c.fillRect(X,Y,TS,TS);if(h3(x,y,12)>.8)r(c,X+(h3(x,y,13)*26|0)+2,Y+(h3(x,y,14)*24|0)+4,2,2,'#f3f5f6')};
// sea and stream water (the stream is lighter and narrower-looking)
function water(c,x,y,X,Y,a,b,hi){r(c,X,Y,TS,TS,a);r(c,X,Y,TS,TS/2,b);if(h3(x,y,15)>.4)r(c,X+(h3(x,y,16)*20|0),Y+4+(h3(x,y,17)*20|0),8,1,hi)}
G.w=(c,x,y,X,Y,tile)=>{water(c,x,y,X,Y,'#3f86c8','#4f96d6','#a9d4f5');
  // grassy banks where the stream meets land
  const land=(i,j)=>{const t=tile(i,j);return t!=='w'&&t!=='b'&&t!=='W'};
  if(land(x,y-1)){r(c,X,Y,TS,3,'#4f8a3c');r(c,X,Y+3,TS,2,'#2f6a5a')}if(land(x,y+1)){r(c,X,Y+TS-3,TS,3,'#7a6a4a')}
  if(land(x-1,y)){r(c,X,Y,3,TS,'#4f8a3c')}if(land(x+1,y)){r(c,X+TS-3,Y,3,TS,'#7a6a4a')}};
// a wooden bridge over the stream: planks across, rails at the sides
G.b=(c,x,y,X,Y,tile)=>{water(c,x,y,X,Y,'#3f86c8','#4f96d6','#a9d4f5');r(c,X+2,Y,TS-4,TS,'#8a5a32');for(let j=0;j<4;j++){r(c,X+2,Y+j*8,TS-4,1,'#6b4430');r(c,X+3,Y+j*8+1,TS-6,2,'#a87444')}
  if(tile(x-1,y)!=='b'){r(c,X,Y,4,TS,K);r(c,X+1,Y,2,TS,'#c08a4e')}if(tile(x+1,y)!=='b'){r(c,X+TS-4,Y,4,TS,K);r(c,X+TS-3,Y,2,TS,'#c08a4e')}};
// pier planks over the sea
G.k=(c,x,y,X,Y,tile)=>{water(c,x,y,X,Y,'#2f6cb8','#3a7cc8','#85b8e8');r(c,X,Y,TS,TS,'#9a6a40');for(let i=0;i<4;i++){r(c,X+i*8,Y,1,TS,'#6b4430');r(c,X+i*8+1,Y,2,TS,'#b88454')}
  if(tile(x,y+1)!=='k'){r(c,X,Y+TS-6,TS,6,'#5e3a24');r(c,X+2,Y+TS-6,4,6,K);r(c,X+TS-6,Y+TS-6,4,6,K)}
  if(tile(x-1,y)!=='k'&&tile(x-1,y)!=='t'){r(c,X,Y,3,TS,'#5e3a24')}if(tile(x+1,y)!=='k'&&tile(x+1,y)!=='t'){r(c,X+TS-3,Y,3,TS,'#5e3a24')}};
// sand
G.s=(c,x,y,X,Y)=>{r(c,X,Y,TS,TS,'#ecd9a8');for(let i=0;i<5;i++)r(c,X+(h3(x*5+i,y,18)*30|0),Y+(h3(x,y*5+i,19)*30|0),1,1,i%2?'#d8c088':'#f8ecc8')};
// a hedge: dark leafy top, and a darker front face where the hedge ends above open ground
G.h=(c,x,y,X,Y,tile)=>{r(c,X,Y,TS,TS,'#2e6b45');for(let i=0;i<10;i++){const k=h3(x*10+i,y,20);r(c,X+(k*28|0),Y+(h3(x,y*10+i,21)*26|0),4,3,k>.5?'#3f8a52':'#1f4a33')}
  for(let i=0;i<6;i++)r(c,X+(h3(x*6+i,y,22)*28|0),Y+(h3(x,y*6+i,23)*24|0),2,2,'#5aa95e');
  if(tile(x,y+1)!=='h'&&y<Town.OH-1){r(c,X,Y+TS-10,TS,10,'#1f4a33');for(let i=0;i<TS;i+=4)r(c,X+i,Y+TS-10+(h3(x*8+i,y,24)*3|0),3,2,'#2e6b45');r(c,X,Y+TS-1,TS,1,'#163626')}};
// a field: dark soil in rows with green crops
G.f=(c,x,y,X,Y)=>{r(c,X,Y,TS,TS,'#7a5236');for(let j=0;j<4;j++){r(c,X,Y+j*8+5,TS,2,'#5e3e28');for(let i=0;i<4;i++){const k=h3(x*4+i,y*4+j,25);r(c,X+i*8+2,Y+j*8,4,4,k>.3?'#5aa95e':'#86c96a');r(c,X+i*8+3,Y+j*8-1,2,2,'#86c96a')}}};
// a stone wall
G.x=(c,x,y,X,Y)=>{r(c,X,Y,TS,TS,'#a59c88');for(let j=0;j<4;j++)r(c,X,Y+j*8+7,TS,1,'#6f6a5e');r(c,X+((y%2)*16+8)%TS,Y,1,TS,'#6f6a5e')};

/* ---------- building kinds ----------
   Origin: bottom-left of the footprint, screen px. W = width, H = footprint depth. The front wall stands on the
   footprint's bottom edge; the roof is its top face, filling the rest of the footprint and a little above. */
const D=Town.drawers=Town.drawers||{};
const isOpen=b=>Town.isOpen?Town.isOpen(b):b.open;
function sign(c,b,cx,y,size){size=size||27;const tw=View.text(b.name,size,'#ffffff').width,sw=tw+22,sx=Math.round(cx-sw/2);o(c,sx,y,sw,size+1,b.band);r(c,sx+1,y+1,sw-2,2,sh(b.band,.25));View.label(c,b.name,cx,y+Math.round(size/2)+1,size,'#ffffff',sh(b.band,-.5))}
let REC=null;// window glass drawn by the drawer running now, for the evening light (see the end of this part)
function win(c,x,y,w,h,inside){if(REC)REC.push([x,y,w,h]);o(c,x,y,w,h,'#85aacc');r(c,x+1,y+1,w-2,(h-2)/2|0,'#a9d4f5');r(c,x+3,y+3,3,h/2|0,'#e8f4fb');if(inside)inside(x,y,w,h);r(c,x-2,y+h,w+4,3,K);r(c,x-1,y+h,w+2,1,'#f3f5f6')}
function door(c,b,x,glow,col,hgt){const dh=hgt||60;r(c,x-3,-dh-4,38,dh+4,glow?'#f1d413':K);r(c,x-1,-dh-2,34,dh+2,sh(b.wall,-.25));
 if(isOpen(b)||b.kind==='house'||b.kind==='farmhouse'){r(c,x+1,-dh,30,dh-2,col||'#7a4a24');r(c,x+1,-dh,30,3,sh(col||'#7a4a24',.2));r(c,x+4,-dh+6,10,22,sh(col||'#7a4a24',.1));r(c,x+18,-dh+6,10,22,sh(col||'#7a4a24',.1));r(c,x+6,-dh+8,6,12,'#bfe4fa');r(c,x+20,-dh+8,6,12,'#bfe4fa');r(c,x+24,-30,3,3,'#f1d413')}
 else{r(c,x+1,-dh,30,dh-2,'#6f7374');for(let j=0;j<12;j++)r(c,x+1,-dh+3+j*5,30,1,'#565a5c')}
 r(c,x-6,-2,44,4,K);r(c,x-5,-2,42,2,'#ccd1d7')}
function wallFace(c,W,top,col,tex){r(c,0,top,W,-top,K);r(c,1,top+1,W-2,-top-1,col);r(c,1,-8,W-2,7,sh(col,-.22));r(c,1,-9,W-2,1,sh(col,-.3));
 if(tex==='brick')for(let y=top+6;y<-10;y+=6)for(let x=((y/6)%2)*8;x<W;x+=16)r(c,x+1,y,14,1,sh(col,-.1));
 if(tex==='board')for(let y=top+8;y<-10;y+=8)r(c,1,y,W-2,1,sh(col,-.1))}
function tileRoof(c,x,y,w,h,col){r(c,x,y,w,h,K);r(c,x+1,y+1,w-2,h-2,sh(col,-.25));for(let j=0;j<h-4;j+=6)for(let i=((j/6)%2)*7-7;i<w;i+=14){const xx=Math.max(x+1,x+1+i),ww=Math.min(13,x+w-1-xx,x+1+i+13-xx);if(ww>0){r(c,xx,y+1+j,ww,5,sh(col,j<h*.4?.18:0));r(c,xx,y+5+j,ww,1,sh(col,-.25))}}r(c,x,y+h-4,w,4,sh(col,-.4))}
function flatRoof(c,x,y,w,h,col){r(c,x,y,w,h,K);r(c,x+1,y+1,w-2,h-6,sh(col,.35));r(c,x+1,y+1,w-2,3,sh(col,.5));r(c,x,y+h-6,w,6,col);r(c,x,y+h-2,w,2,sh(col,-.35))}
function shadowBase(c,W){r(c,0,0,W,3,'rgba(28,18,40,.3)')}
// A family house: tiled roof, two windows with flower boxes, a front door.
D.house=function(c,b,glow){const W=b.w*TS,H=b.h*TS,wallH=Math.min(92,H-40),dx=(b.dx-b.x)*TS;wallFace(c,W,-wallH,b.wall,'board');tileRoof(c,-6,-H-8,W+12,H-wallH+12,b.roof);
 r(c,W-40,-H-24,14,22,K);r(c,W-39,-H-23,12,20,'#a0522d');r(c,W-41,-H-26,16,4,K);
 for(const x of[12,W-50])if(Math.abs(x+19-dx-16)>40){win(c,x,-wallH+18,38,30,(x,y,w,h)=>{r(c,x+1,y+1,7,h-2,b.band);r(c,x+w-8,y+1,7,h-2,b.band)});Pix.box(c,x-2,-wallH+48,42,4,6,'#7a4a2e','#5e3a24');for(let i=0;i<6;i++)r(c,x+2+i*7,-wallH+44,4,4,['#ea5c5b','#faeb66','#f3f5f6'][i%3])}
 door(c,b,dx,glow,b.band);shadowBase(c,W)};
// Old flats over a shop (tong lau): tall, a balcony with washing, a shuttered shop below.
D.tong=function(c,b,glow){const W=b.w*TS,H=b.h*TS,wallH=H-14,dx=(b.dx-b.x)*TS;wallFace(c,W,-wallH,b.wall,'brick');flatRoof(c,-2,-H-6,W+4,22,b.roof);
 // upper floors: windows with bars, a balcony with washing on a pole
 for(let f=0;f<2;f++){const y=-wallH+10+f*46;for(let x=10;x<W-30;x+=40){win(c,x,y,28,26);for(let i=x+4;i<x+28;i+=6)r(c,i,y,1,26,'#57524a')}}
 const by=-wallH+86;Pix.box(c,4,by,W-8,4,10,'#ccd1d7','#8c8f92');r(c,6,by-24,W-12,1,'#57524a');for(let i=10;i<W-14;i+=13){const col=['#ea5c5b','#85aacc','#faeb66','#f3f5f6','#67bb92'][Math.floor(h3(i,b.x,3)*5)];r(c,i,by-23,9,12,K);r(c,i+1,by-22,7,10,col)}
 door(c,b,dx,glow,b.band,54);
 // shop shutter beside the door
 const sx=dx>W/2?10:dx+44,sw=Math.min(W-sx-10,dx>W/2?dx-20:W-sx-10);if(sw>20){r(c,sx,-54,sw,50,K);r(c,sx+1,-53,sw-2,48,'#9aa0a6');for(let j=0;j<12;j++)r(c,sx+1,-52+j*4,sw-2,1,'#7a8086')}
 shadowBase(c,W)};
// A market stall: an open front with a striped canopy, a counter of goods, the seller behind it.
const GOODS={flowers:['#ea5c5b','#faeb66','#e8a0b4','#f3f5f6','#c8443a'],fish:['#85aacc','#ccd1d7','#e87820','#a9d4f5'],tea:['#5e3a24','#c08a4e'],news:['#f3f5f6','#e0e3e6','#ea5c5b']};
D.stall=function(c,b,glow){const W=b.w*TS,H=b.h*TS,dx=(b.dx-b.x)*TS;
 // back wall and posts
 r(c,4,-H+8,W-8,H-30,K);r(c,5,-H+9,W-10,H-32,sh(b.wall,-.15));r(c,4,-H+8,4,H-8,K);r(c,W-8,-H+8,4,H-8,K);
 // the seller stands behind the counter
 if(b.npc&&!(Town.sellerAway&&Town.sellerAway(b))&&!(Town.isOpen&&!Town.isOpen(b))&&window.Actors){Actors.draw(c,b.npc,(b.x+b.w/2)*T,(b.y+b.h)*T-4,{dir:'down',seed:5,noShadow:true});View.at(c,b.x*T,(b.y+b.h)*T)}
 // counter with goods
 Pix.box(c,0,-34,W,10,26,sh(b.wall,.2),b.band);const gs=GOODS[b.id]||GOODS.flowers;for(let i=4;i<W-8;i+=7){const col=gs[Math.floor(h3(i,b.x,4)*gs.length)];r(c,i,-38,6,6,K);r(c,i+1,-37,4,4,col);r(c,i+1,-37,2,1,'#fff8')}
 // canopy: striped, seen from above
 const ty=-H-4;r(c,-4,ty,W+8,30,K);for(let x=-3;x<W+3;x+=12){r(c,x,ty+1,6,28,b.roof);r(c,x+6,ty+1,6,28,'#fbf0d6')}r(c,-4,ty+26,W+8,4,sh(b.roof,-.3));
 for(let x=-3;x<W+3;x+=12){r(c,x,ty+30,6,4,b.roof)}r(c,-3,ty+1,W+6,2,'rgba(255,255,255,.35)');
 sign(c,b,W/2,ty-26,27);shadowBase(c,W)};
// The primary school: wide, two floors of windows, a clock and a flag.
D.school=function(c,b,glow){const W=b.w*TS,H=b.h*TS,wallH=H-30,dx=(b.dx-b.x)*TS;wallFace(c,W,-wallH,b.wall,'brick');tileRoof(c,-8,-H-14,W+16,40,b.roof);
 for(let f=0;f<2;f++)for(let x=14;x<W-30;x+=44){if(f===1&&Math.abs(x+15-dx-16)<36)continue;win(c,x,-wallH+16+f*58,30,32,(x,y)=>r(c,x+1,y+1,28,4,'#f3f5f6'))}
 o(c,W/2-18,-H-36,36,36,'#f3f5f6');r(c,W/2-1,-H-30,2,13,K);r(c,W/2-1,-H-19,10,2,K);// clock
 r(c,W-14,-H-60,3,60,K);r(c,W-11,-H-58,22,14,'#ea5c5b');r(c,W-11,-H-58,22,2,'#f3a0a0');
 sign(c,b,W/2-60,-wallH+4,27);door(c,b,dx,glow,'#3d6895',64);shadowBase(c,W)};
// The old temple: red walls, a green tiled roof with upturned eaves, a gold name board, an incense burner.
D.temple=function(c,b,glow){const W=b.w*TS,H=b.h*TS,wallH=H-60,dx=(b.dx-b.x)*TS;wallFace(c,W,-wallH,b.wall);
 for(let x=8;x<W;x+=34)r(c,x,-wallH,6,wallH-8,sh(b.wall,-.3));
 tileRoof(c,-14,-H-14,W+28,70,b.roof);r(c,-22,-H+44,14,8,K);r(c,-20,-H+46,10,4,sh(b.roof,.2));r(c,W+8,-H+44,14,8,K);r(c,W+10,-H+46,10,4,sh(b.roof,.2));
 r(c,W/2-6,-H-26,12,14,K);r(c,W/2-4,-H-24,8,10,'#f1d413');// roof pearl
 o(c,W/2-50,-wallH+6,100,24,'#2b2b2b');r(c,W/2-48,-wallH+8,96,20,'#5e3a24');View.label(c,'TEMPLE',W/2,-wallH+18,18,'#f1d413');
 door(c,b,dx,glow,'#8e1c22',58);Pix.box(c,dx-46,-30,24,8,22,'#8a6a4a','#5e3a24');r(c,dx-38,-46,2,10,'#c8bfb0');r(c,dx-34,-44,2,8,'#c8bfb0');shadowBase(c,W)};
// A wooden hut (boats, fishing): planks, a blue door, nets hung on the wall.
D.hut=function(c,b,glow){const W=b.w*TS,H=b.h*TS,wallH=H-30,dx=(b.dx-b.x)*TS;wallFace(c,W,-wallH,b.wall,'board');tileRoof(c,-6,-H-6,W+12,40,b.roof);
 for(let i=0;i<5;i++)for(let j=0;j<4;j++){r(c,14+i*8,-wallH+20+j*8,1,8,'#3a2418');r(c,14+i*8,-wallH+20+j*8,8,1,'#3a2418')}
 o(c,W-58,-wallH+24,30,14,'#ea5c5b');r(c,W-56,-wallH+26,26,4,'#f3f5f6');// a life ring
 sign(c,b,W/2,-wallH-8,18);door(c,b,dx,glow,'#2f6cb8',56);shadowBase(c,W)};
// The farmhouse and the barn.
D.farmhouse=function(c,b,glow){D.house(c,b,glow);sign(c,b,(b.w*TS)/2,-Math.min(92,b.h*TS-40)-14,18)};
D.barn=function(c,b){const W=b.w*TS,H=b.h*TS,wallH=H-24;wallFace(c,W,-wallH,b.wall,'board');tileRoof(c,-6,-H-6,W+12,34,b.roof);
 const dx=W/2-30;r(c,dx,-70,60,70,K);r(c,dx+2,-68,27,66,sh(b.wall,-.2));r(c,dx+31,-68,27,66,sh(b.wall,-.2));for(const x of[dx+2,dx+31]){r(c,x,-68,27,2,b.band);r(c,x,-36,27,2,b.band);for(let i=0;i<27;i++)r(c,x+i,-68+Math.floor(i*66/27),2,2,b.band)}
 o(c,W/2-12,-wallH+8,24,18,'#3a2418');r(c,W/2-10,-wallH+10,20,14,'#c9a878');shadowBase(c,W)};
// A shop drawn by town.js, plus display windows either side of the door with this shop's goods.
const SHOW={bakery:['#c68366','#e8c48a','#f3d98b','#a0522d'],noodles:['#faeb66','#f3f5f6','#ea5c5b'],stationery:['#ea5c5b','#3d6895','#faeb66','#67bb92'],
 bookshop:['#3d6895','#b0527a','#3f8a52','#e87820','#f3f5f6'],laundromat:['#f3f5f6','#ccd1d7'],barber:['#ce2e32','#f3f5f6','#3d6895'],tailor:['#b0527a','#3d6895','#faeb66','#f3f5f6'],shoes:['#5e3a24','#2b2b2b','#ea5c5b']};
D.shop=function(c,b,glow,t){Town.drawBuilding(c,b,glow,t);const W=b.w*TS,H=b.h*TS,dx=(b.dx-b.x)*TS,wallTop=-H+46,wy=wallTop+38,gs=SHOW[b.id]||['#c68366'];
 const show=(x,w)=>{if(w<24)return;win(c,x,wy,w,26,(x,y,w,h)=>{if(b.id==='laundromat'){for(let i=0;i+18<=w;i+=20){o(c,x+3+i,y+4,16,18,'#f3f5f6');Pix.disc(c,x+11+i,y+13,5,'#85aacc');Pix.disc(c,x+11+i,y+13,2,'#a9d4f5')}return}
  r(c,x+2,y+h-8,w-4,1,'#8a6a4a');for(let i=4;i<w-6;i+=7){const col=gs[Math.floor(h3(i,b.x,6)*gs.length)];r(c,x+i,y+h-15,5,7,col);r(c,x+i,y+h-15,5,1,sh(col,.3))}})};
 show(10,dx-22);show(dx+44,W-dx-54)};

/* Evening light (js/core/light.js): every window a drawer draws glows warm in the evening and lights the pavement,
   like the building pictures. The glass rects are collected while the drawer runs, then handed to Light. */
Object.keys(D).forEach(k=>{const f=D[k];D[k]=function(c,b,glow,t){if(REC||!window.Light||!Light.setWindows)return f(c,b,glow,t);
 REC=[];let rs;try{f(c,b,glow,t)}finally{rs=REC;REC=null}
 if(!rs.length)return;const top=Math.min(...rs.map(q=>q[1])),h=-top+2,W=b.w*TS,id='bld-'+b.id;
 Light.setWindows(id,rs.map(([x,y,w,hh])=>[x,y+h,w,hh]));Light.building(id,{naturalWidth:W,naturalHeight:h},b.x*T,(b.y+b.h)*T-h/2);Light.windows(c,id,0,-h)}});

/* ---------- props ---------- */
const def=Props.def;
const tree=()=>View.art('prop-tree');
// The big banyan in the middle of Banyan Square: three crowns over a wide trunk with hanging roots.
def('banyan',{fw:2,fh:2,oval:.5,draw(c,w,h){const im=tree();
  r(c,w/2-22,-44,44,44,K);r(c,w/2-21,-44,42,43,'#6b4430');r(c,w/2-21,-44,10,43,'#86583c');r(c,w/2+10,-44,11,43,'#523224');
  for(let i=0;i<9;i++){const x=w/2-40+i*10;r(c,x,-70,2,60+(i%3)*4,'#523224');r(c,x,-70,1,58,'#86583c')}
  if(im){for(const[dx,dy]of[[-52,-30],[52,-30],[0,-60],[-30,-4],[30,-4]])c.drawImage(im,Math.round(w/2+dx-im.naturalWidth/2),Math.round(-44+dy-im.naturalHeight+40))}
  else{Props.clump(c,w/2,-100,52,7,GREEN);Props.clump(c,w/2-50,-80,34,3,GREEN);Props.clump(c,w/2+50,-80,34,5,GREEN)}
  for(let i=0;i<7;i++){const x=w/2-48+i*16;r(c,x,-60,1,30+(i%2)*10,'#523224')}
  r(c,w/2-30,-8,60,8,K);r(c,w/2-29,-8,58,6,'#a59c88');r(c,w/2-29,-8,58,2,'#ccd1d7')},// stone ring round the trunk
 shadow(c,w){View.oval(c,w/2+30,-6,90,22,.3)}});
// A street cart: herbal tea (a big pot) or the newsstand (papers on a rack). The seller stands behind it.
def('stall-tea',{fw:2,draw(c,w){Pix.box(c,0,-30,w,10,22,'#c08a4e','#8a5a32');r(c,4,-6,6,6,K);r(c,w-10,-6,6,6,K);
  Pix.box(c,10,-52,24,6,18,'#8c8f92','#5e5a56');r(c,12,-56,20,4,K);for(let i=0;i<3;i++)r(c,14+i*6,-62-i%2*3,2,5,'rgba(240,240,240,.7)');
  for(let i=0;i<3;i++){o(c,38+i*7,-38,6,8,'#f3f5f6');r(c,39+i*7,-37,4,3,'#5e3a24')}
  r(c,-2,-82,w+4,6,K);r(c,-1,-81,w+2,4,'#3f8a52');r(c,2,-76,2,46,K);r(c,w-4,-76,2,46,K)}});
def('stall-news',{fw:2,draw(c,w){Pix.box(c,0,-30,w,10,22,'#3d6895','#2b3e5c');for(let i=0;i<6;i++){o(c,3+i*10,-40,9,12,'#f3f5f6');r(c,5+i*10,-37,5,1,'#8c8f92');r(c,5+i*10,-35,5,1,'#8c8f92');if(i%2)r(c,5+i*10,-33,5,2,'#ea5c5b')}
  r(c,-2,-84,w+4,6,K);r(c,-1,-83,w+2,4,'#ea5c5b');r(c,2,-78,2,48,K);r(c,w-4,-78,2,48,K);for(let i=0;i<4;i++){o(c,8+i*14,-74,12,16,'#f3f5f6');r(c,10+i*14,-70,8,2,'#3d6895')}}});
// Swings in the pocket park.
def('swings',{fw:3,draw(c,w){r(c,4,-70,4,70,K);r(c,w-8,-70,4,70,K);r(c,4,-72,w-8,5,K);r(c,5,-71,w-10,3,'#ea5c5b');r(c,5,-70,2,68,'#ea5c5b');r(c,w-7,-70,2,68,'#ea5c5b');
  for(const x of[20,w-40]){r(c,x,-67,1,44,'#57524a');r(c,x+18,-67,1,44,'#57524a');Pix.box(c,x-2,-24,22,3,4,'#faeb66','#c9a227')}}});
// A capsule toy machine: a clear dome full of balls on a red stand.
def('capsule',{draw(c){Pix.box(c,6,-28,20,6,22,'#ce2e32','#8e1c22');o(c,14,-18,6,6,'#ccd1d7');Pix.disc(c,16,-40,11,K);Pix.disc(c,16,-40,10,'#d6ecf8');
  for(let i=0;i<9;i++)Pix.disc(c,10+(i%3)*6,-44+Math.floor(i/3)*5,2,['#ea5c5b','#faeb66','#67bb92','#85aacc','#e8a0b4'][i%5]);r(c,10,-48,4,2,'#fff')}});
// An apple tree: the tree picture with red apples in its crown.
def('apple-tree',{oval:.36,trunk:[20,12],draw(c,w,h,o){const im=tree();if(im)c.drawImage(im,Math.round(w/2-im.naturalWidth/2),-im.naturalHeight+6);else Props.clump(c,w/2,-62,30,o.x,GREEN);
  for(let i=0;i<11;i++){const x=w/2-30+(h3(i,o.x,8)*60|0),y=-100+(h3(i,o.y,9)*56|0);r(c,x,y,5,5,K);r(c,x+1,y+1,3,3,'#ce2e32');r(c,x+1,y+1,1,1,'#f3a0a0')}},
 shadow(c){View.oval(c,30,-4,34,9,.32)}});
// The wish tree: a tree hung with red wish ribbons, a little fence round it.
def('wish-tree',{fw:2,fh:2,oval:.45,draw(c,w,h){const im=tree();if(im)c.drawImage(im,Math.round(w/2-im.naturalWidth/2),-im.naturalHeight+10);else Props.clump(c,w/2,-70,34,4,GREEN);
  for(let i=0;i<14;i++){const x=w/2-34+(h3(i,1,3)*68|0),y=-90+(h3(i,2,4)*44|0);r(c,x,y,2,8,'#ce2e32');r(c,x,y,2,2,'#f1d413')}
  r(c,0,-12,w,3,K);r(c,1,-11,w-2,1,'#c08a4e');for(let x=0;x<w;x+=10)r(c,x,-16,3,16,K)}});
// A "Coming soon" board on two posts.
def('sign-soon',{draw(c){r(c,4,-40,3,40,K);r(c,26,-40,3,40,K);o(c,0,-50,34,22,'#f3efe2');View.label(c,'SOON',17,-39,14,'#ce2e32')}});
// A washing line between two poles with clothes drying.
def('washing',{fw:3,solid:false,draw(c,w){r(c,2,-58,3,58,K);r(c,w-5,-58,3,58,K);r(c,4,-54,w-8,1,'#57524a');
  for(let i=10;i<w-14;i+=14){const col=['#ea5c5b','#85aacc','#faeb66','#f3f5f6','#e8a0b4','#67bb92'][Math.floor(h3(i,w,7)*6)];r(c,i,-54,11,14,K);r(c,i+1,-53,9,12,col);r(c,i+1,-53,9,2,sh(col,.3))}}});
// Wooden crates the cats sleep on.
def('crates',{draw(c){Pix.box(c,2,-26,28,8,18,'#c08a4e','#8a5a32');r(c,4,-14,24,1,'#6b4430');r(c,15,-18,1,16,'#6b4430')}});
// A small pile of old books (Grandpa Lau's history books, on his bench).
def('books',{solid:false,shadow:false,draw(c){['#852132','#3b8d4c','#2f6cb8'].forEach((col,i)=>{r(c,11,-3-i*3,10,3,K);r(c,12,-3-i*3,8,2,col)})}});
// The hen house at the farm.
def('henhouse',{fw:2,draw(c,w){Pix.box(c,4,-40,w-8,12,26,'#b2513a','#8a3a2a');r(c,w/2-6,-16,12,14,K);r(c,w/2-5,-15,10,13,'#3a2418');r(c,2,-48,w-4,10,K);r(c,3,-47,w-6,8,'#6f6a5e');
  for(let i=0;i<3;i++){r(c,8+i*16,-6,6,5,'#f3f5f6');r(c,12+i*16,-7,2,2,'#ea5c5b')}}});
// A coin telescope at the lookout.
def('telescope',{draw(c){r(c,14,-30,4,30,K);r(c,8,-4,16,4,K);Pix.box(c,6,-44,22,6,10,'#8c8f92','#5e5a56');r(c,26,-42,6,6,K)}});
// A small rowing boat on the water.
def('boat',{fw:3,solid:true,shadow:false,draw(c,w,h,o,t){const b=Math.round(Math.sin((t||0)*1.7));r(c,4,-18+b,w-8,16,K);r(c,6,-16+b,w-12,6,'#c08a4e');r(c,6,-10+b,w-12,6,'#2f6cb8');r(c,10,-15+b,w-20,3,'#8a5a32')}});
// The ferry timetable board.
def('sign-ferry',{draw(c){r(c,14,-44,4,44,K);o(c,0,-62,32,22,'#2f6cb8');View.label(c,'JULY',16,-51,14,'#ffffff')}});
// A barrier across a closed way out: red and white boards on posts. o.v: across a road that runs left-right.
def('barrier',{draw(c,w,h,op){if(op.hidden)return;if(op.v){for(let y=-h+4;y<0;y+=TS){r(c,8,y-24,16,TS,K);for(let j=0;j<4;j++)r(c,9,y-23+j*8,14,7,j%2?'#f3f5f6':'#ce2e32')}r(c,6,-h-24,4,h+24,K);r(c,22,-h-24,4,h+24,K);return}
  r(c,2,-30,4,30,K);r(c,w-6,-30,4,30,K);r(c,0,-36,w,14,K);for(let x=1;x<w-1;x+=12){r(c,x,-35,6,12,'#ce2e32');r(c,x+6,-35,6,12,'#f3f5f6')}r(c,1,-35,w-2,2,'rgba(255,255,255,.35)');
  o(c,w/2-6,-50,12,12,'#f1d413');r(c,w/2-1,-47,2,5,K);r(c,w/2-1,-41,2,2,K)},
 shadow(c,w,h,o){if(!o.hidden)View.oval(c,w/2,-2,w/2,5,.25)}});
})();
