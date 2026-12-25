/* EnglishTown: the full-screen town map (M), drawn like the world at a quarter of its size (plans/map-plan.md).
   Everything comes from the place data (window.Town mirrors the place she is in: W, H, tile, B, things,
   exits, spots, title), so a new street or a new place gets its map for free.
   - The ground is drawn by code in the game palette, 8 px per tile (16 px for a place small enough to fit).
   - A place with a painted map (assets/map/painted.js, Gemini, made from this code map by tools/map_paint.py) shows
     that picture instead, with the same pins, badges, way and names on top. Evening and night darken the map (Daniel, 18 Dec).
   - Building fronts and trees are the world's own pictures, shrunk once by tools/map_icons.py into
     game/assets/map/ (window.MAPART). The map never scales a picture by an uneven amount.
   - The picture is made on the game's 640x360 grid and enlarged by a whole number with hard pixels.
   - Words (title, names, buttons, key) are page text in Jersey 15 laid over the picture, never canvas text.
   - "You" is a red pin, "Go here" a gold flag, the way between them a soft see-through yellow band.
   - A place gets its name plate once she has been inside (or it is today's goal). Pointing at a building shows its name.
   - Ways out that are not open yet: a red and white barrier and a cloud. Open ways out: a plate with the next place.
   Plain script, registers window.TownMap. Needs view.js, town.js, games.js (UI); reads window.ET (main.js).
   Saves: adds S.seen = {id: 1} (buildings, 'spot:<id>', 'place:<id>') to the saved game, read with a default. */
(function(){
'use strict';
const TM={};window.TownMap=TM;
const INK='#2a1a12',SH='rgba(36,28,72,',GOLD='#f2b632',RED='#ce2e32';
const ET=()=>window.ET;
const hash=(x,y,s)=>window.Pix?Pix.hash(x,y,s):((Math.sin(x*12.9898+y*78.233+(s||0)*3.1)*43758.5453)%1+1)%1;

/* ---------- the place she is in ---------- */
// Town mirrors the current place (Places[id]); older builds only have the 40x22 street.
TM.place=function(){const T=window.Town||{},e=ET();
 return{id:T.place||(e&&e.G&&e.G.place)||'old',title:T.title||'Old Street',W:T.W||T.OW||40,H:T.H||T.OH||22,tile:T.tile||(()=>'g'),
  B:T.B||[],things:T.things||[],exits:T.exits||[],spots:T.spots||[],areas:T.areas||[],art:(window.Places&&Places.current&&(Places.current()||{}).art)||{},blocked:T.blocked||(()=>false),T}};
// The month she is in (1 = January). TownMap.month overrides it for checks and screenshots.
TM.monthNow=function(){if(TM.month)return TM.month;if(window.Places&&Places.month)return Places.month()||1;const e=ET();if(!e)return 1;try{return(e.month&&e.month())||e.G.month||(e.S&&e.S().month)||1}catch(err){return 1}};
// An exit is closed until its month (or while it has a reason to be closed and no month).
TM.exitOpen=x=>TM.month||!(window.Places&&Places.exitOpen)?(x.month?TM.monthNow()>=x.month:!x.closed):Places.exitOpen(x);

/* ---------- what she has seen (kept in the saved game) ---------- */
TM.seen=function(){const e=ET();if(!e||!e.S)return{};const S=e.S();if(!S.seen||typeof S.seen!=='object'||Array.isArray(S.seen))S.seen={};return S.seen};
TM.hasSeen=function(id){const e=ET();if(id==='home')return true;const s=TM.seen();if(s[id])return true;const S=e&&e.S&&e.S();return!!(S&&S.vis&&S.vis[id])};
// Twice a second: the room she is in, the spot she stands in and the place she is in count as seen.
setInterval(function(){const e=ET();if(!e||!e.G||!e.S)return;try{const s=TM.seen(),p=TM.place(),G=e.G,P=e.P;s['place:'+p.id]=1;
 if(G.scene!=='out'){if(p.B.some(b=>b.id===G.scene))s[G.scene]=1;return}
 const tx=P.x/16,ty=P.y/16,inR=r=>tx>=r.x&&tx<r.x+(r.w||1)&&ty>=r.y&&ty<r.y+(r.h||1);p.spots.forEach(sp=>{if(inR(sp))s['spot:'+sp.id]=1});p.areas.forEach(a=>{if(inR(a))s['area:'+a.id]=1})}catch(err){}},500);

/* ---------- small pictures (tools/map_icons.py) ---------- */
const base=p=>String(p||'').split('/').pop().replace(/\.png$/,'');
// The map picture for a world picture name at f times smaller (2, 4 or 8), or null.
TM.pic=function(name,f){const M=window.MAPART||{},m=M[name];if(!m||!m[f]||!window.View)return null;return View.img(m[f])};
function picPath(name,f){const m=(window.MAPART||{})[name];return m&&m[f]}
// Which world picture a building uses (the same slot the street draws), by its file name.
TM.bldPic=function(b){const A=window.ART||{};return A['bld-'+b.id]?base(A['bld-'+b.id]):null};
// Ask for the small pictures early, so they are ready when the map opens.
TM.preload=function(){[2,4,8].forEach(f=>{const M=window.MAPART||{};Object.keys(M).forEach(n=>TM.pic(n,f))});
 const PM=window.MAPPAINT||{};Object.keys(PM).forEach(id=>['day','night'].forEach(w=>{if(PM[id][w]&&window.View)View.img(PM[id][w])}))};
setTimeout(()=>{try{TM.preload()}catch(err){}},1500);

/* ---------- the ground, in the game palette ---------- */
// Letters from game/places/places.js: g grass, u hill grass, h hedge, W sea, w stream, = road, . pavement, a lane, r plaza,
// t steps, p promenade, d dirt, s sand, f field, k pier, b bridge, x wall.
const GROUND={g:'#74b257',u:'#86bf5e',h:'#3f7a3a',W:'#3f7cc4',w:'#3f7cc4','=':'#ddc89a','.':'#efe4c8',a:'#e6d4aa',r:'#e9dfc8',t:'#d9c8a4',d:'#d4ad72',s:'#e6cf98',f:'#9c6b3f',k:'#b08a62',b:'#b08a62',p:'#c9a678',x:'#8c7f74'};
const GREEN=new Set(['g','h','u']),WET=new Set(['W','w']);
const isPath=t=>!GREEN.has(t)&&!WET.has(t)&&t!=='f'&&t!=='x';
// water: its colour, light and dark ripples, the edge; a place with a river of another colour hands its own (June: mapWater)
const SEA=['#3f7cc4','#7fb0e6','#3468aa','#a9d4f5'];
function ground(c,t,x,y,k,sea){const S4=sea||SEA,X=x*k,Y=y*k,R=(a,b,w,h,col)=>{c.fillStyle=col;c.fillRect(X+a,Y+b,w,h)},u=Math.max(1,k>>3),h1=hash(x,y,1),h2=hash(x,y,2);
 R(0,0,k,k,WET.has(t)?S4[0]:GROUND[t]||GROUND['.']);
 if(t==='g'){if(h1>.45)R((h2*(k-2*u))|0,(hash(x,y,3)*(k-u))|0,2*u,u,'#5d9a45');if(h2>.8)R((h1*(k-u))|0,(hash(x,y,4)*(k-u))|0,u,u,'#8ccc6a');if(k>=8&&hash(x,y,5)>.96)R((h1*(k-u))|0,(h2*(k-u))|0,u,u,['#f3f5f6','#faeb66','#ea5c5b'][(x+y)%3])}
 else if(t==='h'){R(0,0,k,u,'#5aa95e');if(h1>.3)R((h2*(k-2*u))|0,(hash(x,y,3)*(k-2*u))|0,2*u,2*u,'#2e6b45');if(h2>.6)R((h1*(k-u))|0,(hash(x,y,4)*(k-u))|0,u,u,'#86c96a')}
 else if(t==='u'){if(h1>.5)R((h2*(k-2*u))|0,(hash(x,y,3)*(k-u))|0,2*u,u,'#6aa84f')}
 else if(t==='a'){if(k>=8){R(0,k-u,k,u,'#cdb98e');R((x%2)*(k>>1),0,u,k,'#cdb98e')}else if(h1>.5)R(0,0,u,u,'#cdb98e')}
 else if(t==='t'){for(let i=k>>2;i<k;i+=k>>1)R(0,i,k,u,'#b9a582')}
 else if(t==='x'){R(0,0,k,u,'#a89c90');R(0,k-u,k,u,'#6a5f56')}
 else if(t==='W'||t==='w'){if(h1>.55)R((h2*(k-5*u))|0,(hash(x,y,3)*(k-2*u))|0,Math.min(k,5*u),u,S4[1]);if(h2>.7)R((h1*(k-4*u))|0,(hash(x,y,4)*(k-u))|0,4*u,u,S4[2])}
 else if(t==='d'){if(h1>.5)R((h2*(k-u))|0,(hash(x,y,3)*(k-u))|0,u,u,'#b88f58')}
 else if(t==='s'){if(h1>.6)R((h2*(k-u))|0,(hash(x,y,3)*(k-u))|0,u,u,'#cdb27a')}
 else if(t==='f'){for(let i=1;i<k;i+=Math.max(2,k>>2))R(0,i,k,u,'#7e5532');if(h1>.7)R((h2*(k-u))|0,0,u,u,'#6aa84f')}
 else if(t==='k'||t==='b'||t==='p'){for(let i=k>>2;i<k;i+=Math.max(2,k>>2))R(0,i,k,u,'#8a6a4a')}
 else if(t==='r'&&k>=8){R(k-u,0,u,k,'#d6c9ad');R(0,k-u,k,u,'#d6c9ad')}
 else if(t==='.'&&k>=16){if(h1>.7)R((h2*(k-3))|0,(hash(x,y,3)*(k-1))|0,3,1,'#e2d5b6')}}
// Where a path meets grass: a thin brown edge, like a drawn map. Where land meets water: sand and foam.
function edges(c,p,k){const u=Math.max(1,k>>3),tl=(x,y)=>x<0||y<0||x>=p.W||y>=p.H?null:p.tile(x,y);
 for(let y=0;y<p.H;y++)for(let x=0;x<p.W;x++){const t=tl(x,y),X=x*k,Y=y*k;
  const N=[[0,-1],[0,1],[-1,0],[1,0]];
  if(isPath(t)){c.fillStyle='#96704a';N.forEach(([dx,dy])=>{const n=tl(x+dx,y+dy);if(n!=null&&GREEN.has(n)){if(dy<0)c.fillRect(X,Y,k,u);if(dy>0)c.fillRect(X,Y+k-u,k,u);if(dx<0)c.fillRect(X,Y,u,k);if(dx>0)c.fillRect(X+k-u,Y,u,k)}})}
  if(t==='W'){N.forEach(([dx,dy])=>{const n=tl(x+dx,y+dy);if(n==null||n==='W')return;c.fillStyle=(p.mapWater||SEA)[3];if(dy<0)c.fillRect(X,Y,k,u);if(dy>0)c.fillRect(X,Y+k-u,k,u);if(dx<0)c.fillRect(X,Y,u,k);if(dx>0)c.fillRect(X+k-u,Y,u,k)})}
  else if(t!=null){N.forEach(([dx,dy])=>{const n=tl(x+dx,y+dy);if(n!=='W')return;const s=Math.max(1,k>>2);c.fillStyle=GREEN.has(t)?'#d6be86':'#8c8f92';
   if(dy<0)c.fillRect(X,Y,k,s);if(dy>0)c.fillRect(X,Y+k-s,k,s);if(dx<0)c.fillRect(X,Y,s,k);if(dx>0)c.fillRect(X+k-s,Y,s,k)})}}}

/* ---------- things on the map ---------- */
// A building drawn by code when it has no picture: a roof seen from above, its front wall, awning and door.
function codeBuilding(c,b,k){const X=b.x*k,Y=b.y*k,W=b.w*k,H=b.h*k,u=Math.max(1,k>>3),sh=window.Pix?Pix.shade:(h=>h);
 const roof=b.roof||sh(b.band||'#7a7a72',-.2),wall=b.wall||'#f2e2c4',band=b.band||'#6b7fa8',rh=Math.round(H*.48);
 c.fillStyle=SH+'.25)';c.fillRect(X+2*u,Y+2*u,W,H);
 c.fillStyle=INK;c.fillRect(X-u,Y-u,W+2*u,H+2*u);
 c.fillStyle=roof;c.fillRect(X,Y,W,rh);c.fillStyle=sh(roof,.25);c.fillRect(X,Y,W,u);c.fillStyle=sh(roof,-.18);for(let yy=Y+3*u;yy<Y+rh-u;yy+=3*u)c.fillRect(X,yy,W,u);
 c.fillStyle=sh(roof,-.4);c.fillRect(X,Y+rh-u,W,u);
 c.fillStyle=wall;c.fillRect(X,Y+rh,W,H-rh);c.fillStyle=band;c.fillRect(X,Y+rh,W,Math.max(u,k>>2));
 if(b.awning){const ay=Y+rh+Math.max(u,k>>2),ah=Math.max(u,k>>2);for(let xx=0;xx<W;xx+=2*Math.max(u,k>>3)*2){c.fillStyle=b.awning[0];c.fillRect(X+xx,ay,Math.min(2*Math.max(u,k>>3),W-xx),ah);c.fillStyle=b.awning[1]||'#fbf0d6';c.fillRect(X+xx+2*Math.max(u,k>>3),ay,Math.min(2*Math.max(u,k>>3),Math.max(0,W-xx-2*Math.max(u,k>>3))),ah)}}
 const dx=((b.dx!=null?b.dx:b.x+(b.w>>1))-b.x)*k,dw=Math.max(2*u,k>>1),dh=Math.max(3*u,Math.round(k*.75));
 if(k>=8){c.fillStyle='#85aacc';const wy=Y+rh+(k>>1)+u,ww=Math.max(2*u,k>>1);for(let xx=X+(k>>2);xx+ww<X+W-u;xx+=k+(k>>1)){if(Math.abs(xx-(X+dx))<k)continue;c.fillStyle=INK;c.fillRect(xx-u,wy-u,ww+2*u,ww+2*u);c.fillStyle='#a9d4f5';c.fillRect(xx,wy,ww,ww)}}
 c.fillStyle=INK;c.fillRect(X+dx+((k-dw)>>1)-u,Y+H-dh-u,dw+2*u,dh+u);c.fillStyle='#7a4a24';c.fillRect(X+dx+((k-dw)>>1),Y+H-dh,dw,dh)}
// A building with its world picture: the bottom of the picture on the bottom of its footprint, its door over the door tile.
function picBuilding(c,b,k,im,art){const f=32/k,a=art&&art[b.id],door=a&&a.door!=null?a.door:null;
 const cx=door!=null?((b.dx+.5)*k-door/f+im.width/2):(b.x+b.w/2)*k,by=(b.y+b.h)*k;
 const x=Math.round(cx-im.width/2),y=by-im.height;c.fillStyle=SH+'.22)';c.fillRect(x+Math.max(1,k>>2),by-Math.max(1,k>>2),im.width,Math.max(2,k>>1));c.drawImage(im,x,y);return[x,y,im.width,im.height]}
// The red and white barrier on a closed way out, as wide as the road.
function barrier(c,x,y,w,h,k){const u=Math.max(1,k>>3),horiz=w>=h,X=x*k,Y=y*k,W=w*k,H=h*k;
 if(horiz){const by=Y+(H>>1)-u*2,bh=4*u;c.fillStyle=SH+'.3)';c.fillRect(X+u,by+bh,W,u*2);c.fillStyle=INK;c.fillRect(X,by-u,W,bh+2*u);
  for(let i=0;i<W;i+=4*u){c.fillStyle=((i/(4*u))|0)%2?'#ffffff':RED;c.fillRect(X+i,by,Math.min(4*u,W-i),bh)}c.fillStyle=INK;c.fillRect(X,by,u,bh+4*u);c.fillRect(X+W-u,by,u,bh+4*u)}
 else{const bx=X+(W>>1)-u*2,bw=4*u;c.fillStyle=SH+'.3)';c.fillRect(bx+bw,Y+u,u*2,H);c.fillStyle=INK;c.fillRect(bx-u,Y,bw+2*u,H);
  for(let i=0;i<H;i+=4*u){c.fillStyle=((i/(4*u))|0)%2?'#ffffff':RED;c.fillRect(bx,Y+i,bw,Math.min(4*u,H-i))}}}
TM.barrier=barrier;
// A plain dead end: a low wooden fence (or a hedge) across the road, as in the world.
function fence(c,x,y,w,h,k,kind){const u=Math.max(1,k>>3),X=x*k,Y=y*k,W=w*k,H=h*k;
 if(kind==='hedge'){c.fillStyle=INK;c.fillRect(X,Y+(H>>2)-u,W,(H>>1)+2*u);c.fillStyle='#2e6b45';c.fillRect(X+u,Y+(H>>2),W-2*u,H>>1);c.fillStyle='#5aa95e';for(let i=u;i<W-u;i+=3*u)c.fillRect(X+i,Y+(H>>2),u*2,u);return}
 const top=Y+(H>>1)-3*u;c.fillStyle=SH+'.25)';c.fillRect(X+u,top+6*u,W,u*2);c.fillStyle=INK;c.fillRect(X,top,W,u*6);c.fillStyle='#b08a62';c.fillRect(X,top+u,W,u);c.fillRect(X,top+4*u,W,u);
 for(let i=0;i<W;i+=Math.max(3*u,k>>1)){c.fillStyle=INK;c.fillRect(X+i,top-u,u*2,u*8);c.fillStyle='#c89a6a';c.fillRect(X+i,top,u,u*6)}}
// A soft white cloud made of round puffs, with a blue-grey underside.
function cloud(c,cx,cy,w,seed){const P=[];for(let i=0;i<8;i++)P.push([cx+(hash(i,seed,1)-.5)*w,cy+(hash(i,seed,2)-.5)*w*.3,w*(.16+hash(i,seed,3)*.14)]);
 [['#9fb2cf',0,Math.max(2,w/22)],['#ffffff',0,0]].forEach(([col,dx,dy])=>P.forEach(([x,y,r])=>{disc(c,Math.round(x+dx),Math.round(y+dy),Math.round(r),Math.round(r*.7),col)}))}
TM.cloud=cloud;
function disc(c,cx,cy,rx,ry,col){c.fillStyle=col;for(let y=-ry;y<=ry;y++){const w=Math.floor(rx*Math.sqrt(Math.max(0,1-(y*y)/(ry*ry+.5))));c.fillRect(cx-w,cy+y,w*2+1,1)}}
TM.disc=disc;
const foot=t=>window.Props&&Props.foot?Props.foot(t):[t.w||1,t.h||1];

/* ---------- the hour on the map (Daniel, 18 Dec: a little darker in the evening and at night) ---------- */
// The phase of the day from js/core/light.js; TownMap.phase overrides it for checks and screenshots.
TM.phaseNow=function(){if(TM.phase)return TM.phase;try{return window.Light&&Light.phase?Light.phase():'day'}catch(err){return'day'}};
// What white turns into on the map: gentler than the street's own light, so roads, pins and names stay easy to read.
const MAPGRADE={evening:[240,202,178],dusk:[212,192,212],night:[136,150,208],rain:[226,230,240]};
TM.grade=function(){const ph=TM.phaseNow();if(ph==='evening')return window.PickUp&&PickUp.on&&PickUp.on()?MAPGRADE.dusk:MAPGRADE.evening;if(ph==='night')return MAPGRADE.night;
 try{if(!TM.phase&&window.Light&&Light.rain&&Light.rain())return MAPGRADE.rain}catch(err){}return null};
// Darkens the map picture already drawn in the rectangle (canvas units), before the pins and names go on top.
TM.shade=function(c,x,y,w,h,g){g=g===undefined?TM.grade():g;if(!g)return;c.save();c.globalCompositeOperation='multiply';c.fillStyle='rgb('+g.join(',')+')';c.fillRect(x,y,w,h);c.restore()};

/* ---------- painted maps (assets/map/painted.js, made by tools/map_paint.py) ---------- */
// The painted day and night pictures of a place once they have loaded, or null (then the code-drawn map shows).
TM.painted=function(p){const M=(window.MAPPAINT||{})[p.id];if(!M||!M.day||!window.View)return null;const d=View.img(M.day);if(!d)return null;
 return{day:d,night:M.night?View.img(M.night):null}};
// Draws the part (sx, sy, w, h) of the place, in map pixels, at (dx, dy): the painted picture when there is one, then the hour's shade.
TM.ground=function(c,P,sx,sy,w,h,dx,dy){const pt=TM.painted(P.p),ph=TM.phaseNow(),PW=P.cv.width,PH=P.cv.height;
 if(!pt){c.drawImage(P.cv,sx,sy,w,h,dx,dy,w,h);TM.shade(c,dx,dy,w,h);return}
 const night=ph==='night'&&pt.night,im=night?pt.night:pt.day,fx=im.width/PW,fy=im.height/PH;
 c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,sx*fx,sy*fy,w*fx,h*fy,dx,dy,w,h);
 // the evening: a little of the night picture (its lit windows) shows through the day
 if(ph==='evening'&&pt.night){c.globalAlpha=.3;c.drawImage(pt.night,sx*fx,sy*fy,w*fx,h*fy,dx,dy,w,h)}c.restore();
 if(!night)TM.shade(c,dx,dy,w,h)};

/* ---------- the whole place as one picture, k px per tile (drawn once) ---------- */
// Returns {cv, k, hit:[{b, rect}]}: hit rectangles for pointing at buildings.
TM.paint=function(k){const p=TM.place(),f=32/k,cv=document.createElement('canvas');cv.width=p.W*k;cv.height=p.H*k;const c=cv.getContext('2d');c.imageSmoothingEnabled=false;
 for(let y=0;y<p.H;y++)for(let x=0;x<p.W;x++)ground(c,p.tile(x,y),x,y,k,p.mapWater);
 edges(c,p,k);
 // ponds, the ferry and other flat things first
 const items=[],hit=[];
 p.things.forEach(t=>{const[fw,fh]=foot(t),X=t.x*k,Y=t.y*k;
  if(t.p==='pond'){disc(c,Math.round(X+fw*k/2),Math.round(Y+fh*k/2),Math.round(fw*k/2),Math.round(fh*k/2),'#3a7cc8');disc(c,Math.round(X+fw*k/2-k/4),Math.round(Y+fh*k/2-k/5),Math.round(fw*k/5),Math.round(fh*k/6),'#7fb0e6');return}
  const by=(t.y+fh)*k,cx=(t.x+fw/2)*k;
  if(t.p==='tree'||t.p==='bush'||t.p==='flowers'||t.p==='bench'){const im=TM.pic('prop-'+t.p,f);if(im)items.push({y:by,draw:()=>{if(t.p==='tree'){c.fillStyle=SH+'.22)';disc(c,Math.round(cx+k/4),by-Math.max(1,k>>3),Math.round(im.width*.38),Math.max(1,Math.round(k/4)),SH+'.25)')}c.drawImage(im,Math.round(cx-im.width/2),by-im.height)}});return}
  if(t.p==='sign-stop'){const im=TM.pic('building-stop',f*2>8?8:f*2)||TM.pic('building-stop',f);if(im)items.push({y:by,draw:()=>c.drawImage(im,Math.round(cx-im.width/2),by-im.height)});return}
  if(t.p==='barrier'&&!t.hidden)items.push({y:by,draw:()=>barrier(c,t.x,t.y,fw,fh,k)});
  if(t.p==='fence'||t.p==='hedge')items.push({y:by,draw:()=>fence(c,t.x,t.y,fw,fh,k,t.p)});
  if(t.p==='ferry')items.push({y:by,draw:()=>boat(c,Math.round(cx),by,k)})});
 p.B.forEach(b=>{const n=TM.bldPic(b),im=n&&TM.pic(n,f);items.push({y:(b.y+b.h)*k,draw:()=>{const r=im?picBuilding(c,b,k,im,p.art):(codeBuilding(c,b,k),[b.x*k,b.y*k,b.w*k,b.h*k]);hit.push({b,rect:r})}})});
 items.sort((a,b)=>a.y-b.y).forEach(o=>o.draw());
 // closed ways out: barrier across the road and a cloud over what lies beyond
 const ownBar=p.things.some(t=>t.p==='barrier');
 p.exits.forEach((x,i)=>{if(TM.exitOpen(x))return;const w=x.w||1,h=x.h||1;if(!ownBar)barrier(c,x.x,x.y,w,h,k);
  const cx=(x.x+w/2)*k,cy=(x.y+h/2)*k,o=3*k,cw=Math.max(6*k,Math.max(w,h)*k*2);
  // the cloud only peeks in from the map's edge, so a place by a closed road (the bus stop) stays in sight (player review, 18 Dec)
  const PW=p.W*k,PH=p.H*k,m=cw*.3,at={n:[cx,Math.min(cy-o,-m)],s:[cx,Math.max(cy+o,PH+m)],w:[Math.min(cx-o,-m),cy],e:[Math.max(cx+o,PW+m),cy]}[x.side]||[cx,cy];cloud(c,at[0],at[1],cw,i+7)});
 return{cv,k,hit,p}};
function boat(c,cx,by,k){const u=Math.max(1,k>>3);c.fillStyle=INK;c.fillRect(cx-7*u,by-4*u,14*u,4*u);c.fillStyle='#fafafa';c.fillRect(cx-6*u,by-3*u,12*u,2*u);c.fillStyle=INK;c.fillRect(cx-3*u,by-7*u,6*u,4*u);c.fillStyle=RED;c.fillRect(cx-2*u,by-6*u,4*u,2*u)}

/* ---------- the way: shortest walk over tiles she can walk on ---------- */
TM.path=function(from,to){const p=TM.place(),W=p.W,H=p.H,key=(x,y)=>y*W+x,prev=new Int32Array(W*H).fill(-2),q=[from];if(from[0]<0||from[1]<0||from[0]>=W||from[1]>=H)return[];prev[key(from[0],from[1])]=-1;
 let found=false;for(let i=0;i<q.length;i++){const[x,y]=q[i];if(x===to[0]&&y===to[1]){found=true;break}for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=W||ny>=H)continue;const kk=key(nx,ny);if(prev[kk]!==-2)continue;
  if(p.blocked(nx,ny)&&!(nx===to[0]&&ny===to[1]))continue;prev[kk]=key(x,y);q.push([nx,ny])}}
 if(!found)return[];const out=[];let cur=key(to[0],to[1]);while(cur>=0){out.push([cur%W,(cur/W)|0]);cur=prev[cur]}return out.reverse()};
// Today's goal as a tile [x, y] (the door of the building), or null.
// A person of the place who is a lesson stop or an errand's boss (id, or their shop field), as main.js personFor():
// the person wins over a building of the same name (Grandpa Lau stands outside, not in his house).
TM.person=function(id){const pl=window.Places&&Places.current&&Places.current();return id&&pl?(pl.people||[]).find(q=>(q.id===id||q.shop===id)&&!(q.when&&!q.when()))||null:null};
TM.goal=function(){const e=ET();if(!e)return null;const q=e.quest&&e.quest();if(!q||!q.target)return null;const p=TM.place();
 // the goal is in another place (March: she lives on Market Lane and works on Central Square): the way out that leads there,
 // so the yellow way, the flag and "Go there" work across places too (main.js puts its arrow on the same way out)
 const far=q.target==='bf'&&e.G&&e.G.bf&&e.G.bf.place&&e.G.bf.place!==p.id?e.G.bf.place:q.target,wo=window.Places&&Places.wayTo?Places.wayTo(far):null;
 if(wo&&!TM.person(q.target)&&!p.B.some(b=>b.id===q.target))return{x:wo.x+((wo.w||1)>>1),y:wo.y+((wo.h||1)>>1),id:'exit:'+wo.id,exit:wo};
 const pq=TM.person(q.target);if(pq)return{x:pq.x,y:pq.y,id:q.target,person:pq};
 const b=p.B.find(b=>b.id===q.target);if(b)return{x:b.dx,y:b.dy,id:b.id,b};
 if(q.target==='street'){const L=p.T.LILY||(p.T.BF&&{tx:p.T.BF.tx+3,ty:p.T.BF.ty});if(L&&L.tx>-50)return{x:L.tx,y:L.ty,id:'street'}}
 if(q.target==='bus'&&p.T.DRIVER)return{x:p.T.DRIVER.tx,y:p.T.DRIVER.ty,id:'bus'};
 const s=p.spots.find(s=>s.id===q.target);if(s)return{x:s.x+((s.w||1)>>1),y:s.y+((s.h||1)>>1),id:s.id};
 // him at night: where he really stands (ui/parts/pickup.js puts him at the day's spot)
 if(q.target==='bf'){const b=e.G&&e.G.bf;if(b&&b.scene==='out')return{x:Math.floor(b.x/16),y:Math.floor((b.y-2)/16),id:'bf'};if(p.T.BF)return{x:p.T.BF.tx,y:p.T.BF.ty,id:'bf'}}return null};
// Where she is, in tiles: on the street her feet; in a room the door she went in by.
TM.me=function(){const e=ET();if(!e)return null;const p=TM.place(),G=e.G,P=e.P;if(G.scene==='out')return[P.x/16,P.y/16];const b=p.B.find(b=>b.id===G.scene);return b?[b.dx+.5,b.dy+.6]:[P.x/16,P.y/16]};
// The way as a band of tiles from her to the goal.
TM.way=function(){const g=TM.goal(),me=TM.me();if(!g||!me)return[];const e=ET(),out=e.G.scene==='out';
 const from=out?[Math.floor(me[0]),Math.floor((e.P.y-2)/16)]:[Math.floor(me[0]),Math.floor(me[1])];return TM.path(from,[g.x,g.y])};
// The way drawn once into its own picture: pale edge, gold middle. It is laid over the map see-through.
function wayPic(way,k,W,H){const cv=document.createElement('canvas');cv.width=W*k;cv.height=H*k;const c=cv.getContext('2d'),e=Math.max(1,k>>3);
 c.fillStyle='#fff3b0';way.forEach(([x,y])=>c.fillRect(x*k-e,y*k-e,k+2*e,k+2*e));c.fillStyle='#ffd23a';way.forEach(([x,y])=>c.fillRect(x*k+e,y*k+e,k-2*e,k-2*e));
 // fill the joins between neighbouring tiles so the band is one smooth ribbon
 for(let i=1;i<way.length;i++){const[a,b]=way[i-1],[x,y]=way[i];c.fillRect(Math.min(a,x)*k+e,Math.min(b,y)*k+e,(Math.abs(x-a)+1)*k-2*e,(Math.abs(y-b)+1)*k-2*e)}return cv}

// Where a street name goes: on the area's road, in the middle of its longest stretch (like names printed along a road on a map).
function areaSpot(p,a){const W=a.w||1,H=a.h||1;let best=null;
 for(let y=a.y;y<a.y+H;y++){let run=0,start=0;for(let x=a.x;x<=a.x+W;x++){const on=x<a.x+W&&isPath(p.tile(x,y))&&!p.B.some(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h);
  if(on){if(!run)start=x;run++}else if(run){const cx=start+run/2,road='=ad'.includes(p.tile(Math.floor(cx),y)),score=run*(road?1.3:1)-Math.abs(cx-(a.x+W/2))*.3;if(!best||score>best.s)best={s:score,x:cx,y:y+.5,alt:[start+run*.25,start+run*.75,start+run*.12,start+run*.88]};run=0}}}
 // a vertical road (taller than wide): the middle of the area
 if(!best||(H>W*2))return[a.x+W/2,a.y+H/2,[]];return[best.x,best.y,best.alt]}

/* ---------- pins ---------- */
// Her red pin, point at (X,Y), in whole pixels of size u.
function pin(c,X,Y,u){X=Math.round(X);Y=Math.round(Y);const r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(X+x*u,Y+y*u,w*u,h*u)};
 r(-4,1,9,3,SH+'.3)');r(-6,-17,13,13,INK);r(-2,-5,5,4,INK);r(-1,-1,3,2,INK);r(-5,-16,11,11,RED);r(-1,-5,3,3,RED);r(-2,-13,5,5,'#ffffff');r(-4,-15,3,2,'#ff7a6e')}
TM.pin=pin;
// The gold "Go here" flag, foot of the pole at (X,Y).
function flag(c,X,Y,u,up){X=Math.round(X);Y=Math.round(Y)-(up?u*2:0);const r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(X+x*u,Y+y*u,w*u,h*u)};
 r(-3,up?3:1,8,2,SH+'.3)');r(-1,-22,3,23,INK);r(1,-23,14,12,INK);r(2,-22,12,10,GOLD);r(2,-22,12,2,'#ffe680');r(12,-20,2,6,'#c9861a')}
TM.flag=flag;
// Him at night (the "Pick him up" mission): a red heart on a short pole instead of the flag, foot at (X,Y).
const HEART=['0110110','1111111','1111111','0111110','0011100','0001000'];
function heart(c,X,Y,u,up){X=Math.round(X);Y=Math.round(Y)-(up?u*2:0);const r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(X+x*u,Y+y*u,w*u,h*u)};
 r(-3,up?3:1,8,2,SH+'.3)');r(-1,-10,3,11,INK);const ox=-8,oy=-24;
 for(let j=-1;j<=HEART.length;j++)for(let i=-1;i<=7;i++){const on=(a,b)=>b>=0&&b<HEART.length&&a>=0&&a<7&&HEART[b][a]==='1';if(!on(i,j)&&(on(i-1,j)||on(i+1,j)||on(i,j-1)||on(i,j+1)))r(ox+i*2,oy+j*2,2,2,INK)}
 HEART.forEach((row,j)=>{for(let i=0;i<7;i++)if(row[i]==='1')r(ox+i*2,oy+j*2,2,2,j===0||(j===1&&i<2)?'#ff7a6e':RED)})}
TM.heart=heart;
/* ---------- today's stops (plans/01-january/january-polish.md, 5b): numbered badges, a tick on the ones she has done ---------- */
// Where a lesson stop is, in tiles: a building's front, the bus driver, Lily, a person or a spot of the place.
TM.where=function(id){const p=TM.place(),pq=TM.person(id);if(pq)return{x:pq.x+.5,y:pq.y-1};const b=p.B.find(b=>b.id===id);if(b)return{x:b.x+b.w/2,y:b.y+Math.max(1,b.h*.35),b};
 const T=p.T||{},at=(o)=>o&&o.tx>-50?{x:o.tx+.5,y:o.ty-1.2}:null;
 if(id==='bus')return at(T.DRIVER);if(id==='street')return at(T.LILY||(T.BF&&{tx:T.BF.tx+3,ty:T.BF.ty}));
 const s=p.spots.find(s=>s.id===id);return s?{x:s.x+(s.w||1)/2,y:s.y+(s.h||1)/2-1}:null};
// Today's stops in order: {n, id, x, y, done, now}. Before the day starts none is done; after the last one all are.
TM.stops=function(){const e=ET(),D=window.DATA;if(!e||!e.S||!D||!D.DAYS)return[];const S=e.S(),day=D.DAYS[(S.day||1)-1];if(!day)return[];
 const all=S.phase==='nap'||S.phase==='asleep';
 return day.map((id,i)=>{const w=TM.where(id);return w?{n:i+1,id,x:w.x,y:w.y,done:all||(S.phase==='tasks'&&i<S.visit),now:S.phase==='tasks'&&i===S.visit}:null}).filter(Boolean)};
const DIG={1:['010','110','010','010','111'],2:['110','001','010','100','111'],3:['110','001','010','001','110'],4:['101','101','111','001','001'],5:['111','100','110','001','110'],6:['011','100','110','101','010'],7:['111','001','010','010','010'],8:['010','101','010','101','010'],9:['010','101','011','001','110']};
const TICK=['00001','00010','10100','01000'];
// A round badge centred on (X,Y), u screen pixels per art pixel: gold for the stop she is on, cream for later ones,
// green with a white tick for done ones.
function badge(c,X,Y,u,n,st){X=Math.round(X);Y=Math.round(Y);const r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(X+x*u,Y+y*u,w*u,h*u)};
 const fill=st==='done'?'#3e9b57':st==='now'?GOLD:'#fff6e0',hi=st==='done'?'#6cc47f':st==='now'?'#ffe680':'#ffffff';
 r(-4,7,9,2,SH+'.3)');
 r(-3,-6,7,13,INK);r(-5,-5,11,11,INK);r(-6,-3,13,7,INK);
 r(-2,-5,5,11,fill);r(-4,-4,9,9,fill);r(-5,-2,11,5,fill);r(-2,-5,5,1,hi);r(-4,-4,2,1,hi);
 if(st==='done'){TICK.forEach((row,y)=>[...row].forEach((v,x)=>{if(v==='1')r(x-2,y-2,1,1,'#ffffff')}))}
 else{const d=DIG[n]||DIG[1];d.forEach((row,y)=>[...row].forEach((v,x)=>{if(v==='1')r(x-1,y-2,1,1,INK)}))}}
TM.badge=badge;
// Badges that would touch (the bus stop beside the clinic) stand side by side: positions in map pixels at k px a tile.
TM.spread=function(list,k,gap){const out=[];list.forEach(o=>{let x=o.x*k,y=o.y*k;for(let t=0;t<6&&out.some(q=>Math.abs(q[0]-x)<gap&&Math.abs(q[1]-y)<gap);t++)x+=gap;out.push([x,y])});return out};

/* ---------- the screen ---------- */
let cache=null;
function plan(k){const p=TM.place(),key=p.id+'|'+k+'|'+p.W+'x'+p.H+'|'+p.B.length+'|'+p.things.length+'|'+TM.monthNow()+'|'+p.exits.filter(TM.exitOpen).length;
 if(!cache||cache.key!==key||cache.partial){const r=TM.paint(k);r.key=key;r.partial=!picsLoaded(k);cache=r}return cache}
function picsLoaded(k){const f=32/k,p=TM.place();return p.B.every(b=>{const n=TM.bldPic(b);return!n||!picPath(n,f)||TM.pic(n,f)})&&(!picPath('prop-tree',f)||TM.pic('prop-tree',f))}
TM.plan=plan;
// px per tile on the big map: 16 for a place that fits at that size (today's street), else 8 (80x45 tiles fill the screen).
TM.scaleFor=p=>(p.W*16<=640&&p.H*16<=368)?16:8;

// Opens the map. Resolves 'months' (My year), 'city' or nothing. TownMap.open is what M and the minimap call.
TM.open=function(){const e=ET();if(!e||e.G.busy||(window.UI&&UI.isOpen))return;
 return e.run(async()=>{for(let page='town';;){const r=page==='town'?await TM.show():await window.CityMap.show();
  if(r==='city'&&window.CityMap){page='city';continue}if(r==='town'){page='town';continue}if(r==='months'&&e.showMap)return e.showMap();return}})};

TM.show=function(opts){opts=opts||{};return new Promise(done=>{const e=ET(),UI=window.UI,p=TM.place(),k=TM.scaleFor(p),PW=p.W*k,PH=p.H*k;
 UI.open(true);const box=document.getElementById('box');box.classList.add('tmap');
 const wrap=UI.el('div','','tm-wrap'),cv=document.createElement('canvas');cv.className='tm-cv';wrap.appendChild(cv);const lay=UI.el('div','','tm-lay',wrap);
 const c=cv.getContext('2d');
 // top bar: title left; City, My year and OK right
 UI.el('div',p.title,'tm-title et-px',wrap);
 const bar=UI.el('div','','tm-bar',wrap);
 const cityOn=!!(window.CityMap&&CityMap.available());
 if(cityOn){const cb=UI.el('button','City','et-btn',bar);cb.onclick=ev=>{ev.stopPropagation();res('city')}}
 const mo=UI.el('button','My year','et-btn',bar);mo.onclick=ev=>{ev.stopPropagation();res('months')};
 const g=TM.goal(),way=TM.way(),me=TM.me(),stops=TM.stops();
 // "Go there": the map closes and she walks to today's goal herself (ui/parts/thumbs.js TapWalk.goTo; player review, 18 Dec)
 if(g&&window.TapWalk&&TapWalk.goTo&&!opts.look){const gb=UI.el('button','Go there','et-btn teal tm-goto',bar);gb.onclick=ev=>{ev.stopPropagation();TapWalk.goTo(g.x*16+8,g.y*16+8);res()}}
 const ok=UI.el('button','OK','et-btn red',bar);ok.dataset.go=1;ok.onclick=ev=>{ev.stopPropagation();res()};
 const key=UI.el('div','','tm-key et-px',wrap);UI.el('span','You','tm-me',key);if(g)UI.el('span','Go here','tm-go',key);if(stops.length)UI.el('span','Today','tm-today',key);
 // the camera: the whole place when it fits, else 640x360 of it around her (drag to look around)
 const VW=640,VH=360;let cx=Math.max(0,Math.min(PW-VW,Math.round((me?me[0]*k:PW/2)-VW/2))),cy=Math.max(0,Math.min(PH-VH,Math.round((me?me[1]*k:PH/2)-VH/2)));
 const ox=PW<VW?Math.floor((VW-PW)/2):0,oy=PH<VH?Math.floor((VH-PH)/2):0;if(PW<=VW)cx=0;if(PH<=VH)cy=0;
 const toV=(px,py)=>[px-cx+ox,py-cy+oy];
 // name plates (page text): buildings she has been in, today's goal, spots she has stood in, open ways out
 const plates=[];
 function plate(text,px,py,cls,id){const s=UI.el('span',text,'tm-plate et-px'+(cls?' '+cls:''),lay);plates.push({s,px,py,id});return s}
 const known=b=>TM.hasSeen(b.id)||(g&&g.id===b.id);
 const nm=b=>UI.nice?UI.nice(b.word||b.name):(b.word||b.name);
 p.B.forEach(b=>{if(known(b))plate(nm(b),(b.x+b.w/2)*k,(b.y+b.h)*k+Math.round(k*.9),'',b.id)});
 // (a spot with the same name as the building beside it is named once)
 p.spots.forEach(s=>{if(s.name&&!p.B.some(b=>known(b)&&nm(b)===UI.nice(s.name)&&Math.abs(b.x-s.x)<9&&Math.abs(b.y-s.y)<9)&&(TM.hasSeen('spot:'+s.id)||(g&&g.id===s.id)||s.always))plate(UI.nice(s.name),(s.x+(s.w||1)/2)*k,(s.y+(s.h||1))*k+Math.round(k*.6),'spot',s.id)});
 p.areas.forEach(a=>{if(a.name&&TM.hasSeen('area:'+a.id)&&!plates.some(o=>o.s.textContent===a.name)){const at=areaSpot(p,a);plate(a.name,at[0]*k,at[1]*k,'area',a.id);plates[plates.length-1].alt=at[2].map(x=>x*k)}});
 if(e.S&&e.S().vis&&e.S().vis.bus&&p.T.DRIVER&&p.T.DRIVER.tx>=0&&!p.spots.some(s=>/bus/.test(s.id)))plate('Bus',(p.T.DRIVER.tx+.5)*k,(p.T.DRIVER.ty+1)*k+Math.round(k*.6),'spot','bus');
 p.exits.forEach(x=>{if(!TM.exitOpen(x)||!x.name)return;const w=x.w||1,h=x.h||1,X=(x.x+w/2)*k,Y=(x.y+h/2)*k;
  const s=plate(x.name,X,Y,'exit '+(x.side||''),'exit:'+x.id);s.dataset.side=x.side||''});
 const hover=UI.el('span','','tm-plate et-px hover',lay);hover.style.display='none';
 function placePlates(){plates.forEach(o=>{const[vx,vy]=toV(o.px,o.py);o.s.style.left=(vx/VW*100)+'%';o.s.style.top=(vy/VH*100)+'%';o.s.style.display=(vx<-40||vy<-10||vx>VW+40||vy>VH+10)?'none':''});
  // a plate that would sit under the title, the buttons or the key moves up onto the front of its building
  const W0=wrap.getBoundingClientRect(),sc=W0.width/VW,hit=(r,q)=>r.left<q.right&&r.right>q.left&&r.top<q.bottom&&r.bottom>q.top;
  const busy=[...wrap.querySelectorAll('.tm-title,.tm-bar,.tm-key')].map(el=>el.getBoundingClientRect());
  // her pin and the flag must stay visible: a plate on top of them moves below
  const marks=[];if(me){const[vx,vy]=toV(me[0]*k,me[1]*k);marks.push({left:W0.left+(vx-8)*sc,right:W0.left+(vx+8)*sc,top:W0.top+(vy-18)*sc,bottom:W0.top+(vy+2)*sc})}
  if(g){const[vx,vy]=toV((g.x+.5)*k,(g.y+.6)*k);marks.push({left:W0.left+(vx-2)*sc,right:W0.left+(vx+15)*sc,top:W0.top+(vy-24)*sc,bottom:W0.top+(vy+2)*sc})}
  const spot=TM.spread(stops,k,28);
  stops.forEach((o,i)=>{const[vx,vy]=toV(spot[i][0],spot[i][1]);marks.push({left:W0.left+(vx-14)*sc,right:W0.left+(vx+14)*sc,top:W0.top+(vy-14)*sc,bottom:W0.top+(vy+18)*sc})});
  const placed=[],tidy=!!(window.Places&&Places.current&&Places.current().tidyMap);
  plates.filter(o=>!o.s.classList.contains('area')).concat(plates.filter(o=>o.s.classList.contains('area'))).forEach(o=>{if(o.s.style.display==='none')return;let r=o.s.getBoundingClientRect();
   // a crowded place (tidyMap in its place file): each plate takes the nearest free spot, never on another plate, her pin, the flag,
   // a numbered stop or the buttons; a spot's plate that finds none is left out (its name still shows when she points at it)
   if(tidy&&!o.s.classList.contains('area')){const free=(x,y)=>{const q={left:r.left+x-sc,right:r.right+x+sc,top:r.top+y-sc,bottom:r.bottom+y+sc};return q.left>=W0.left&&q.right<=W0.right&&q.top>=W0.top&&q.bottom<=W0.bottom&&!placed.some(z=>hit(q,z))&&!marks.some(z=>hit(q,z))&&!busy.some(z=>hit(q,z))};
    let best=null;for(let y=-40;y<=32;y+=2)for(let x=-36;x<=36;x+=4){const d=Math.abs(y)*1.3+Math.abs(x);if((!best||d<best[2])&&free(x*sc,y*sc))best=[x,y,d]}
    if(best){o.s.style.left='calc('+o.s.style.left+' + '+best[0]*sc+'px)';o.s.style.top='calc('+o.s.style.top+' + '+best[1]*sc+'px)';placed.push(o.s.getBoundingClientRect());return}
    if(o.s.classList.contains('spot')){o.s.style.display='none';return}}
   // keep every plate whole on the screen
   const m=3*sc,sx=Math.max(0,W0.left+m-r.left)-Math.max(0,r.right-(W0.right-m)),sy=Math.max(0,W0.top+m-r.top)-Math.max(0,r.bottom-(W0.bottom-m));
   if(sx||sy){o.s.style.left='calc('+o.s.style.left+' + '+sx+'px)';o.s.style.top='calc('+o.s.style.top+' + '+sy+'px)';r=o.s.getBoundingClientRect()}
   if(busy.some(q=>hit(r,q))){const[,vy]=toV(o.px,o.py-Math.round(k*1.6));o.s.style.top=(vy/VH*100)+'%';r=o.s.getBoundingClientRect()}
   if(marks.some(q=>hit(r,q))){const dy=Math.max(...marks.filter(q=>hit(r,q)).map(q=>q.bottom))-r.top+2*sc;o.s.style.top='calc('+o.s.style.top+' + '+dy+'px)';r=o.s.getBoundingClientRect()}
   // street names give way to everything else
   const pad=3*sc;
   if(o.s.classList.contains('area')){const bad=rr=>{const q2={left:rr.left-pad,right:rr.right+pad,top:rr.top-pad,bottom:rr.bottom+pad};return placed.some(q=>hit(q2,q))||marks.some(q=>hit(q2,q))||busy.some(q=>hit(q2,q))||rr.left<W0.left||rr.right>W0.right};
    // a street name tries a few spots along its road before it gives way
    if(bad(r)){let ok=false;for(const ax of(o.alt||[])){const[vx]=toV(ax,0);o.s.style.left=(vx/VW*100)+'%';r=o.s.getBoundingClientRect();if(!bad(r)){ok=true;break}}if(!ok){o.s.style.display='none';return}}}
   placed.push(r)})}
 requestAnimationFrame(placePlates);
 // whole-number enlargement of the 640x360 picture, with hard pixels (the same rule as the world view)
 function fit(){const r=cv.getBoundingClientRect(),dpr=window.devicePixelRatio||1,dev=(r.width||VW)*dpr,n=Math.max(1,Math.ceil(dev/VW-0.02));
  if(cv.width!==VW*n){cv.width=VW*n;cv.height=VH*n}cv.style.imageRendering=Math.abs(dev-VW*n)<1.5?'pixelated':'auto';return n}
 let raf=0,closed=false,wayCv=null,drag=null;
 const res=v=>{if(closed)return;closed=true;cancelAnimationFrame(raf);done(v)};
 const frame=()=>{if(closed)return;if(!cv.isConnected){res();return}raf=requestAnimationFrame(frame);const n=fit(),t=performance.now()/1000,P=plan(k);
  c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=false;c.fillStyle='#74b257';c.fillRect(0,0,cv.width,cv.height);
  c.setTransform(n,0,0,n,0,0);c.imageSmoothingEnabled=false;
  TM.ground(c,P,cx,cy,Math.min(VW,PW),Math.min(VH,PH),ox,oy);
  // the way: a soft see-through yellow band, with a gentle light running along it toward the goal
  if(way.length>1){if(!wayCv)wayCv=wayPic(way,k,p.W,p.H);c.globalAlpha=.5;c.drawImage(wayCv,cx,cy,Math.min(VW,PW),Math.min(VH,PH),ox,oy,Math.min(VW,PW),Math.min(VH,PH));
   if(!(View.still&&View.still())){const L=way.length,head=Math.floor((t*6)%(L+8));c.globalAlpha=.35;c.fillStyle='#ffffff';
    for(let i=Math.max(0,head-4);i<Math.min(L,head);i++){const[x,y]=way[i],[vx,vy]=toV(x*k,y*k);c.fillRect(vx+(k>>2),vy+(k>>2),k>>1,k>>1)}}c.globalAlpha=1}
  const up=!(View.still&&View.still())&&Math.floor(t*2.5)%2===1,u=k>=16?2:1;
  if(g){let[vx,vy]=toV((g.x+.5)*k,(g.y+.6)*k);if(g.exit)vx=Math.min(vx,ox+PW-cx-17*u);/* a way out on the right edge: the whole flag stays on the map */if(g.id==='bf')heart(c,vx,vy,u,up);else flag(c,vx,vy,u,up)}
  const spot=TM.spread(stops,k,28);stops.forEach((o,i)=>{let[vx,vy]=toV(spot[i][0],spot[i][1]);if(vx>VW-15&&vx<VW+8)vx=VW-15;else if(vx<14&&vx>-8)vx=14;/* never half off the picture (stop 3 of day 1) */badge(c,vx,vy-(o.now&&up?2:0),2,o.n,o.done?'done':o.now?'now':'next')});
  if(me){const[vx,vy]=toV(me[0]*k,me[1]*k);pin(c,vx,vy,u)}};
 frame();
 // pointing at (or tapping) a building shows its name; dragging looks around a place bigger than the screen
 const at=ev=>{const r=cv.getBoundingClientRect();return[(ev.clientX-r.left)/r.width*VW-ox+cx,(ev.clientY-r.top)/r.height*VH-oy+cy]};
 const big=PW>VW||PH>VH;
 function point(ev){const[mx,my]=at(ev),P=plan(k),h=P.hit.slice().reverse().find(o=>{const[x,y,w,hh]=o.rect;return mx>=x&&mx<x+w&&my>=y&&my<y+hh});
  if(h&&!plates.some(o=>o.id===h.b.id)){hover.textContent=nm(h.b);const[vx,vy]=toV((h.b.x+h.b.w/2)*k,(h.b.y+h.b.h)*k+Math.round(k*.9));hover.style.left=(vx/VW*100)+'%';hover.style.top=(vy/VH*100)+'%';hover.style.display=''}else hover.style.display='none';
  cv.style.cursor=big?'grab':(h?'help':'')}
 cv.addEventListener('pointermove',ev=>{if(drag&&ev.pointerId===drag[4]){const r=cv.getBoundingClientRect();cx=Math.max(0,Math.min(PW-VW,drag[2]-(ev.clientX-drag[0])/r.width*VW));cy=Math.max(0,Math.min(PH-VH,drag[3]-(ev.clientY-drag[1])/r.height*VH));if(PW<=VW)cx=0;if(PH<=VH)cy=0;placePlates();return}if(ev.pointerType==='mouse')point(ev)});
 cv.addEventListener('pointerdown',ev=>{ev.stopPropagation();point(ev);if(big){drag=[ev.clientX,ev.clientY,cx,cy,ev.pointerId];try{cv.setPointerCapture(ev.pointerId)}catch(err){}}});
 const stop=()=>{drag=null};cv.addEventListener('pointerup',stop);cv.addEventListener('pointercancel',stop);
 cv.addEventListener('pointerleave',ev=>{if(ev.pointerType==='mouse')hover.style.display='none'});
 UI.onKey=k2=>{if(k2==='escape'||k2==='m'||k2==='e'||k2==='enter'){res();return true}if(k2==='c'&&cityOn){res('city');return true}return true}})};
})();
