/* EnglishTown: the film on Central Square, March's "Ten lines" (plans/03-march/map.md, march-build.md "How the square changes").
   Two halves:
     1. the film's things, drawn by code in 3/4 view (light from the upper left, 1 px outline, three tones): the Tang gate,
        the Lady's room, the garden corner, camera, lamps, trucks, trailer, costume tent, ice cream cart, the big screen.
        Each is a sprite slot like every other prop (art.js 'prop-film-<id>' replaces the drawing). Each drawing is made once
        on its own small canvas and copied after that.
     2. FilmSet: what stands on the square today. It rebuilds the place's things, people, exits and spots when the month,
        the day or the evening changes: day 1 trucks and a bare frame, day 2 to 29 the whole set, day 28 ropes and a crowd,
        day 30 the first showing. In any other month there is no film at all and the square is as game/places/central-square.js
        wrote it.
   Loaded by game/levels/later.js (March's block) after the square itself. Plain script, registers window.FilmSet. */
(function(){
'use strict';
if(!window.Props||!window.Pix||!window.View||!window.Props.def)return;
const View=window.View,Pix=window.Pix,Props=window.Props,r=Pix.r,o=Pix.o,K=Pix.K,sh=Pix.shade,box=Pix.box,TS=32,T=16;
const FilmSet=window.FilmSet=window.FilmSet||{};
const h3=(x,y,s)=>Pix.hash(x,y,s);
const RED=['#7a1418','#b2191b','#ce2e32','#ea5c5b'],TILE=['#302f3a','#454a58','#5f6675','#8c93a0'],WOOD=['#5e3a24','#8a5a32','#b07a50','#dca079'],GOLD=['#835217','#c0861a','#f1d413','#faeb66'],
 STONE=['#6f6a5e','#a59c88','#cfc6b4','#ece6d8'],STEEL=['#2b2b33','#5e6470','#9aa0a6','#e0e3e6'];

/* ---------- a drawing made once ---------- */
const made={};
function canvas(key,w,h,paint){let k=made[key];if(k)return k;k=made[key]=document.createElement('canvas');k.width=w;k.height=h;const c=k.getContext('2d');c.imageSmoothingEnabled=false;paint(c);return k}
/* spr(id, {fw, fh, w, h, ox, by, paint(c, o), ...}): a prop whose picture is w by h px; (0, 0) in paint is the bottom left
   corner of its footprint, ox px in from the picture's left edge and by px up from its bottom. key(o): one picture per key.
   behind: she sees through it while she stands behind it. over(c, w, h, o, t): moving parts drawn live. */
function spr(id,d){const ox=d.ox||0,by=d.by||0;
 const pic=op=>canvas(id+'|'+(d.key?d.key(op):''),d.w,d.h,c=>{c.translate(ox,d.h-by);d.paint(c,op)});
 Props.def(id,Object.assign({draw(c,w,h,op,t){const cv=pic(op);const a=d.behind?fade(op,d):1;if(a<1){c.save();c.globalAlpha=a}
   c.drawImage(cv,-ox,-d.h+by);if(a<1)c.restore();if(d.over)d.over(c,w,h,op,t)},
  shadow:d.shadow!=null?d.shadow:function(c,w,h,op){if(!window.Shadow)return;Shadow.cast(c,pic(op),0,0,d.w,d.h-by,-ox,1,.2)}},
  {fw:d.fw,fh:d.fh,solid:d.solid!=null?d.solid:!d.flat,flat:d.flat,light:d.light}))}
FilmSet.P=null;
function fade(op,d){const P=FilmSet.P;if(!P)return 1;const x=P.x/T,y=P.y/T,b=op.y+(op.h||d.fh||1);return x>op.x-.4&&x<op.x+(op.w||d.fw||1)+.4&&y<b-.6&&y>b-(d.h/TS)-.2?.34:1}
function line(c,x0,y0,x1,y1,w,col){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);c.fillStyle=col;for(let i=0;i<=n;i++)c.fillRect(Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),w,w)}
// a pole with an outline: upright timber or steel
function post(c,x,y0,y1,w,P){r(c,x-1,y0-1,w+2,y1-y0+1,K);r(c,x,y0,w,y1-y0,P[1]);r(c,x,y0,1,y1-y0,P[2]);if(w>3)r(c,x+w-1,y0,1,y1-y0,P[0])}
function beam(c,x,y,w,h,P){r(c,x-1,y-1,w+2,h+2,K);r(c,x,y,w,h,P[1]);r(c,x,y,w,1,P[2]);r(c,x,y+h-1,w,1,P[0])}
function strut(c,x0,y0,x1,y1,P){line(c,x0-1,y0-1,x1-1,y1-1,5,K);line(c,x0,y0,x1,y1,3,P[1]);line(c,x0,y0,x1,y1,1,P[2])}
function sandbag(c,x,y,w){w=w||18;Pix.ellipse(c,x+w/2,y-4,w/2,5,K);Pix.ellipse(c,x+w/2,y-4,w/2-1,4,'#a98b72');r(c,x+4,y-8,w-9,2,'#dab39d');r(c,x+w/2-1,y-8,2,7,'#805f45')}
// a round lacquered pillar with a stone foot; x is its left side
function pillar(c,x,w,top){r(c,x-1,top,w+2,-top-7,K);r(c,x,top,w,-top-8,RED[2]);r(c,x+2,top,2,-top-8,RED[3]);r(c,x+w-4,top,4,-top-8,RED[1]);r(c,x+w-1,top,1,-top-8,RED[0]);
 r(c,x-1,top,w+2,1,K);r(c,x,top+1,w,4,GOLD[1]);r(c,x,top+2,w,1,GOLD[2]);r(c,x,top+5,w,3,'#2f6c5a');r(c,x-1,top+8,w+2,1,K);
 r(c,x-5,-9,w+10,9,K);r(c,x-4,-8,w+8,7,STONE[1]);r(c,x-4,-8,w+8,2,STONE[3]);r(c,x+w,-6,4,5,STONE[0])}
// a paper lantern hanging from (x, y): red ribs, gold caps, a tassel
function lantern(c,x,y,s){s=s||1;const w=s>1?9:7,h=s>1?16:12;r(c,x,y-4,1,5,K);r(c,x-3,y,7,2,K);r(c,x-2,y,5,1,GOLD[2]);
 for(let j=0;j<h;j++){const k=Math.sin((j+.5)/h*Math.PI),W=Math.round(2+w*k);r(c,x-W-1,y+2+j,W*2+3,1,K);r(c,x-W,y+2+j,W*2+1,1,RED[2]);r(c,x-W+1,y+2+j,Math.max(1,W>>1),1,RED[3]);r(c,x+W-1,y+2+j,2,1,RED[1])}
 r(c,x,y+2,1,h,GOLD[1]);r(c,x-3,y+2+h,7,2,K);r(c,x-2,y+2+h,5,1,GOLD[2]);r(c,x,y+4+h,1,5,GOLD[1]);r(c,x-1,y+8+h,3,3,RED[2])}

/* ---------- the Tang gate: ten tiles wide, she walks through the four in the middle ---------- */
const GW=320,GC=160;// px; the middle of the opening
// the roof's outline: for a distance d from the middle, [top y, bottom y] of the tiles
const EAVE=182,RIDGE=112,RY=-150,EY=-104;
const roofAt=d=>{const u=d/EAVE,bot=EY-Math.round(15*Math.pow(u,4));if(d<=RIDGE)return[RY,bot];const s=(d-RIDGE)/(EAVE-RIDGE);return[Math.min(bot-3,Math.round(RY+(EY-16-RY)*Math.pow(s,.62))),bot]};
function gateRoof(c){
 // the dark underside, rafters' ends and the brackets that carry the eaves
 for(let x=GC-EAVE+8;x<GC+EAVE-8;x++){const b=roofAt(Math.abs(x-GC))[1];r(c,x,b+1,1,8,K);r(c,x,b+2,1,6,RED[0])}
 for(let x=GC-EAVE+12;x<GC+EAVE-12;x+=6){const b=roofAt(Math.abs(x-GC))[1];r(c,x,b+4,4,3,'#2f6c5a');r(c,x,b+4,3,1,'#67bb92')}
 // tiles, column by column
 for(let x=GC-EAVE;x<=GC+EAVE;x++){const d=Math.abs(x-GC),[a,b]=roofAt(d);r(c,x,a-1,1,b-a+3,K);
  const m=((x-GC)%8+8)%8,hip=d>RIDGE;for(let y=a;y<=b;y++){const k=(y-a)/(b-a+1);let col=m===0?TILE[0]:m<3?TILE[3]:m<6?TILE[2]:TILE[1];if(k<.12)col=sh(col,.12);if((y-RY)%7===0&&m!==0)col=sh(col,-.2);if(hip&&x>GC)col=sh(col,-.16);r(c,x,y,1,1,col)}}
 // round tile ends along the eave, each with a small light
 for(let x=GC-EAVE+4;x<=GC+EAVE-4;x+=8){const b=roofAt(Math.abs(x-GC))[1];Pix.disc(c,x,b,3,K);Pix.disc(c,x,b,2,TILE[3]);r(c,x-1,b-1,1,1,'#ccd1d7')}
 // the hips: a raised line of tiles down to each upturned corner, with three little guardians
 for(const s of[-1,1]){for(let d=RIDGE;d<=EAVE;d++){const a=roofAt(d)[0],x=GC+s*d;r(c,x,a-4,1,6,K);r(c,x,a-3,1,3,d%5?TILE[2]:TILE[3])}
  const tx=GC+s*EAVE;for(let i=0;i<9;i++){r(c,tx+s*i-1,EY-20-i-Math.round(i*i/9),3,5,K);r(c,tx+s*i-1,EY-19-i-Math.round(i*i/9),2,3,i>6?GOLD[2]:TILE[2])}
  for(let i=0;i<3;i++){const d=EAVE-14-i*10,a=roofAt(d)[0],x=GC+s*d;r(c,x-1,a-9,4,6,K);r(c,x,a-8,2,4,GOLD[1]);r(c,x,a-8,1,1,GOLD[3])}}
 // the main ridge with an owl tail curling in at each end
 r(c,GC-RIDGE-2,RY-9,RIDGE*2+5,11,K);r(c,GC-RIDGE-1,RY-8,RIDGE*2+3,8,TILE[2]);r(c,GC-RIDGE-1,RY-8,RIDGE*2+3,2,TILE[3]);r(c,GC-RIDGE-1,RY-2,RIDGE*2+3,1,TILE[0]);
 for(let x=GC-RIDGE+16;x<GC+RIDGE-12;x+=12)r(c,x,RY-5,5,2,TILE[1]);
 Pix.disc(c,GC,RY-11,6,K);Pix.disc(c,GC,RY-11,5,GOLD[1]);Pix.disc(c,GC-1,RY-12,3,GOLD[2]);r(c,GC-2,RY-14,2,1,'#fff6c0');
 for(const s of[-1,1]){const x=GC+s*(RIDGE-2);// tail: a hook that leans in
  [[0,12,-2],[1,12,-6],[3,10,-10],[6,8,-14],[9,6,-17]].forEach(([i,w,y])=>{r(c,x-(s>0?i+w-6:-i+6),RY+y-7,w+2,7,K)});
  [[0,12,-2],[1,12,-6],[3,10,-10],[6,8,-14],[9,6,-17]].forEach(([i,w,y],n)=>{r(c,x-(s>0?i+w-7:-i+5),RY+y-6,w,5,n%2?TILE[2]:TILE[1]);r(c,x-(s>0?i+w-7:-i+5),RY+y-6,w,1,TILE[3])})}}
function banner(c,x,y,w,hh){r(c,x-3,y-3,w+6,4,K);r(c,x-2,y-2,w+4,2,WOOD[2]);r(c,x-1,y,w+2,hh,K);r(c,x,y+1,w,hh-2,'#e8bc42');r(c,x,y+1,4,hh-2,'#faeb66');r(c,x+w-4,y+1,4,hh-2,'#c0861a');
 r(c,x+2,y+4,w-4,1,RED[2]);r(c,x+2,y+hh-12,w-4,1,RED[2]);
 // a round cloud flower in the middle, no writing
 const cx=x+(w>>1),cy=y+(hh>>1)-3;Pix.disc(c,cx,cy,6,RED[2]);Pix.disc(c,cx,cy,4,'#faeb66');r(c,cx-1,cy-4,2,9,RED[2]);r(c,cx-4,cy-1,9,2,RED[2]);
 for(let i=0;i<w/2;i++){const n=Math.min(i,7);c.clearRect(cx-1-(w/2-i-1)+((w/2)|0)-0,0,0,0);void n}
 for(let i=0;i<=(w>>1);i++){const d=(w>>1)-i;c.clearRect(cx-i,y+hh-1-Math.round(d*.7),1,14);c.clearRect(cx+i,y+hh-1-Math.round(d*.7),1,14);r(c,cx-i,y+hh-2-Math.round(d*.7),1,1,K);r(c,cx+i,y+hh-2-Math.round(d*.7),1,1,K)}}
spr('film-gate',{fw:10,w:GW+80,h:196,ox:40,by:0,behind:true,solid:false,paint(c){
 // side walls between the pillars: a red dado, white plaster, a green lattice window
 for(const x of[14,238]){r(c,x,-84,68,84,K);r(c,x+1,-83,66,58,'#f3efe2');r(c,x+1,-83,66,7,'#d9cfba');r(c,x+1,-26,66,24,RED[1]);r(c,x+1,-26,66,2,RED[3]);r(c,x+5,-21,58,14,RED[0]);r(c,x+6,-20,56,12,RED[1]);r(c,x+1,-4,66,3,STONE[0])}
 // pillars: outer pair, inner pair
 pillar(c,2,17,-86);pillar(c,GW-19,17,-86);pillar(c,74,18,-86);pillar(c,GW-92,18,-86);
 // the painted beams: blue and green panels with gold lines
 beam(c,-2,-88,GW+4,11,[RED[0],RED[1],RED[3]]);
 for(let i=0;i<10;i++){const x=4+i*32;r(c,x,-86,24,7,K);r(c,x+1,-85,22,5,i%2?'#2f6c5a':'#2b5a9a');r(c,x+1,-85,22,1,i%2?'#67bb92':'#638ab1');r(c,x+9,-84,6,3,GOLD[2]);r(c,x+4,-83,2,1,GOLD[2]);r(c,x+18,-83,2,1,GOLD[2])}
 beam(c,2,-99,GW-4,5,[GOLD[0],'#2f6c5a','#67bb92']);
 // brackets, one cluster over each pillar and between them
 for(let i=0;i<13;i++){const x=6+i*25.6|0;r(c,x-6,-107,20,6,K);r(c,x-5,-106,18,4,i%2?'#2b5a9a':'#2f6c5a');r(c,x-5,-106,18,1,GOLD[2]);r(c,x,-101,8,12,K);r(c,x+1,-100,6,11,i%2?'#2f6c5a':'#2b5a9a');r(c,x+1,-100,6,1,GOLD[2]);r(c,x-3,-96,14,3,RED[2])}
 gateRoof(c);
 // the plaque: dark blue in a gold frame, nothing written on it yet
 r(c,GC-36,-104,72,27,K);r(c,GC-35,-103,70,25,GOLD[1]);r(c,GC-35,-103,70,2,GOLD[3]);r(c,GC-35,-80,70,2,GOLD[0]);r(c,GC-31,-99,62,17,K);r(c,GC-30,-98,60,15,'#233452');r(c,GC-30,-98,60,2,'#2c4768');
 for(const x of[GC-33,GC+31]){r(c,x,-92,2,4,GOLD[3])}
 banner(c,34,-78,26,64);banner(c,GW-60,-78,26,64);
 lantern(c,108,-73,2);lantern(c,GW-108,-73,2)},
 light(c,w,h,op,t,dark){if(!dark)return;for(const x of[108,GW-108])View.glow(c,x,-62,44,'255,150,80',.5);
  if(op.red){View.glow(c,GC,-60,190,'255,190,170',.3,110)}}});
// what holds it up: two timber towers behind the side walls, with planks, a ladder and sandbags
spr('film-scaffold',{fw:3,w:120,h:150,ox:12,by:0,key:op=>op.flip?1:0,paint(c,op){if(op.flip){c.translate(96,0);c.scale(-1,1)}
 strut(c,4,-128,88,-70,WOOD);strut(c,88,-66,6,-6,WOOD);
 post(c,4,-142,0,6,WOOD);post(c,46,-134,0,6,WOOD);post(c,86,-138,0,6,WOOD);
 beam(c,-4,-122,104,5,WOOD);beam(c,-4,-66,104,5,WOOD);beam(c,-6,-70,108,4,[WOOD[1],WOOD[2],WOOD[3]]);beam(c,-6,-126,108,4,[WOOD[1],WOOD[2],WOOD[3]]);
 // ladder
 post(c,60,-72,0,3,WOOD);post(c,74,-72,0,3,WOOD);for(let y=-64;y<-4;y+=9)beam(c,63,y,11,2,WOOD);
 // rope lashings, a paint pot on the planks
 for(const[x,y]of[[4,-122],[46,-122],[86,-122],[4,-66],[46,-66],[86,-66]]){r(c,x-1,y,8,4,'#e5d3b7');r(c,x-1,y+2,8,1,'#a98b72')}
 box(c,20,-82,12,4,8,RED[3],'#ccd1d7');
 sandbag(c,-8,0,22);sandbag(c,34,0,24);sandbag(c,40,-7,18);sandbag(c,80,0,22)}});
// day 1: only the frame stands, with one pillar painted
spr('film-frame',{fw:10,w:GW+40,h:176,ox:20,by:0,behind:true,solid:false,paint(c){
 for(const[a,b]of[[4,80],[240,316]]){strut(c,a+2,-6,b-4,-92,WOOD);strut(c,b-4,-6,a+2,-92,WOOD)}
 for(const x of[4,42,78,236,274,310])post(c,x,-128,0,7,WOOD);
 beam(c,-8,-96,GW+16,7,WOOD);beam(c,-2,-126,GW+4,6,WOOD);beam(c,-8,-101,96,4,[WOOD[1],WOOD[2],WOOD[3]]);beam(c,234,-101,96,4,[WOOD[1],WOOD[2],WOOD[3]]);
 // the bones of the roof
 for(let i=0;i<9;i++){const x=16+i*36,d=(x-GC)*.62;strut(c,x,-126,GC+d|0,-158,WOOD)}beam(c,52,-162,216,6,WOOD);
 // one pillar already red, a sheet over the plaque's place
 pillar(c,74,18,-88);r(c,GC-36,-112,72,30,K);r(c,GC-35,-111,70,28,'#85aacc');r(c,GC-35,-111,70,3,'#a9d4f5');for(let i=0;i<5;i++)r(c,GC-28+i*14,-108,1,24,'#638ab1');
 post(c,254,-98,0,3,WOOD);post(c,268,-98,0,3,WOOD);for(let y=-90;y<-4;y+=9)beam(c,257,y,11,2,WOOD);
 sandbag(c,-4,0,24);sandbag(c,34,0,22);sandbag(c,300,0,24);sandbag(c,304,-7,18)}});
// timber and rolled cloth waiting on the ground on day 1
spr('film-timber',{fw:3,w:110,h:44,ox:4,by:0,paint(c){for(let j=0;j<3;j++)for(let i=0;i<4-j;i++){const y=-10-j*9,x=2+j*6+i*2;if(i===0)beam(c,x,y,84-j*12,8,WOOD)}for(let j=0;j<3;j++){r(c,2+j*6,-10-j*9,5,8,WOOD[3]);r(c,3+j*6,-8-j*9,2,3,WOOD[1])}
 r(c,30,-42,44,12,K);r(c,31,-41,42,10,'#e8bc42');r(c,31,-41,42,3,'#faeb66');Pix.disc(c,31,-36,5,K);Pix.disc(c,31,-36,4,'#c0861a');Pix.disc(c,31,-36,2,'#faeb66')}});
/* ---------- the garden corner and the Lady's room (their fronts face the camera) ---------- */
const WHITE=['#a9a6a0','#d3d6d8','#eef0f0','#ffffff'],INK=['#15181f','#272b35','#3d4350','#6b7280'];
// a painted cloth flat with a timber frame and a foot on each side
function flat(c,w,hh,paint){for(const x of[6,w-14]){strut(c,x,-2,x+(x<w/2?-10:12),-2,WOOD)}r(c,0,-hh,w,hh,K);r(c,1,-hh+1,w-2,hh-2,WOOD[1]);r(c,1,-hh+1,w-2,1,WOOD[3]);c.save();c.beginPath();c.rect(4,-hh+4,w-8,hh-10);c.clip();paint(c);c.restore();r(c,1,-5,w-2,4,WOOD[0])}
spr('film-moon',{fw:8,w:290,h:132,ox:16,by:4,behind:true,solid:true,paint(c){flat(c,256,122,c=>{
  // a night sky in four painted bands, a big moon with a ring of light, far hills, mist, a plum branch
  ['#172447','#1f3160','#2a4378','#3a5a90'].forEach((k,i)=>r(c,0,-122+i*26,256,40,k));for(let i=0;i<30;i++)r(c,8+(h3(i,1,2)*240|0),-114+(h3(i,2,3)*50|0),h3(i,3,3)>.8?2:1,1,'#dfe8f5');
  Pix.disc(c,176,-82,31,'#3a5a90');Pix.disc(c,176,-82,27,'#6f8fc0');Pix.disc(c,176,-82,23,'#f6e9b8');Pix.disc(c,172,-86,17,'#fff8de');Pix.disc(c,184,-74,4,'#e2cf94');Pix.disc(c,169,-78,3,'#ead9a4');Pix.disc(c,180,-92,2,'#ead9a4');
  const hill=(b,a,f,q,col,lt)=>{for(let x=0;x<256;x++){const y=Math.round(b-a*Math.abs(Math.sin(x*f+q))-a*.4*Math.abs(Math.sin(x*f*2.3+q)));r(c,x,y,1,-y,col);r(c,x,y,1,2,lt)}};
  hill(-30,26,.018,.6,'#2c4a78','#4a6c9e');hill(-20,20,.027,2,'#20385c','#35557f');for(let i=0;i<5;i++)r(c,20+i*46,-34+(i%2)*6,40,2,'#7f9cc4');hill(-8,12,.04,1,'#14263f','#27425f');
  // the branch
  const br=[[0,-104],[26,-98],[48,-86],[74,-82],[98,-68]];for(let i=0;i<4;i++)line(c,br[i][0],br[i][1],br[i+1][0],br[i+1][1],i<2?4:2,'#2a1a12');line(c,48,-86,62,-104,2,'#2a1a12');line(c,26,-98,34,-74,2,'#2a1a12');
  for(const[x,y]of[[20,-102],[34,-76],[44,-90],[60,-104],[66,-86],[84,-78],[98,-70],[52,-80],[30,-88],[76,-90]]){Pix.disc(c,x,y,3,'#c97a98');Pix.disc(c,x,y,2,'#f3c9d6');r(c,x,y,1,1,'#fff5f8')}})}});
// a little red bridge over a strip of blue cloth
spr('film-pond',{fw:4,w:150,h:62,ox:10,by:6,solid:true,paint(c){Pix.ellipse(c,64,-5,68,9,K);Pix.ellipse(c,64,-5,67,8,'#3d6895');Pix.ellipse(c,60,-7,56,5,'#6f9fd8');for(let i=0;i<7;i++)r(c,14+i*16,-6+(i%3)*2,9,1,'#cfe7f7');
  const arc=x=>Math.round(-10-20*Math.sin(Math.PI*x/112));for(let x=0;x<=112;x++){const y=arc(x);r(c,8+x,y-3,1,13,K);r(c,8+x,y-2,1,6,x%8?'#b07a50':'#5e3a24');r(c,8+x,y+4,1,4,RED[1])}
  for(let x=0;x<=112;x+=16){const y=arc(x);r(c,7+x,y-19,5,18,K);r(c,8+x,y-18,3,16,RED[2]);r(c,8+x,y-18,1,16,RED[3]);r(c,7+x,y-21,5,3,GOLD[2])}for(let x=0;x<=112;x++){const y=arc(x);r(c,8+x,y-16,1,4,K);r(c,8+x,y-15,1,2,RED[3]);r(c,8+x,y-9,1,1,RED[1])}}});
spr('film-rock',{fw:1,w:44,h:46,ox:6,by:2,solid:true,paint(c){// a scholar's rock with holes, ferns at its foot
  for(let y=0;y<36;y++){const k=Math.sin(y*.32)*3+(36-y)*.16,x0=Math.round(6-k*.5+Math.sin(y*.5)*2),x1=Math.round(26+k*.4+Math.cos(y*.37)*3);r(c,x0-1,-y-2,x1-x0+2,1,K);r(c,x0,-y-2,x1-x0,1,STONE[1]);r(c,x0,-y-2,Math.max(2,(x1-x0)*.4|0),1,STONE[2]);r(c,x1-4,-y-2,4,1,STONE[0])}
  Pix.disc(c,14,-24,3,INK[2]);Pix.disc(c,20,-13,3,INK[2]);r(c,9,-36,8,2,STONE[3]);for(let i=0;i<7;i++){line(c,14,-1,-2+i*6,-10-(i%2)*4,2,i%2?'#3f8a52':'#5aa95e')}}});
// a lantern stand: a red post with an arm to each side
spr('film-lanterns',{fw:1,w:72,h:112,ox:20,by:2,solid:true,paint(c){r(c,4,-6,24,6,K);r(c,5,-5,22,4,WOOD[1]);post(c,13,-96,-4,5,RED);beam(c,-10,-94,52,4,RED);r(c,-12,-96,3,4,GOLD[2]);r(c,42,-96,3,4,GOLD[2]);lantern(c,-5,-86,2);lantern(c,37,-86,2);r(c,12,-101,7,5,K);r(c,13,-100,5,3,GOLD[2])},
  light(c,w,h,op,t,dark){View.glow(c,-5,-74,dark?40:20,'255,150,80',dark?.5:.16);View.glow(c,37,-74,dark?40:20,'255,150,80',dark?.5:.16)}});
// the Lady's room: back wall and two short side walls, open to the camera
spr('film-room',{fw:8,w:290,h:140,ox:16,by:4,behind:true,solid:true,paint(c){const H=126;
  // side walls seen a little from inside, held up by struts
  strut(c,-10,-2,4,-60,WOOD);strut(c,264,-2,250,-60,WOOD);
  r(c,0,-H,256,H,K);r(c,1,-H+1,254,H-2,'#f1e6cc');for(let i=0;i<40;i++)r(c,4+(h3(i,5,2)*246|0),-H+14+(h3(i,6,2)*70|0),3,1,'#e6d8b8');
  r(c,1,-34,254,32,RED[1]);r(c,1,-34,254,3,RED[3]);for(let x=10;x<250;x+=30){o(c,x,-26,24,18,RED[2],RED[0]);r(c,x+4,-22,16,1,GOLD[2]);r(c,x+4,-13,16,1,GOLD[1])}
  for(const x of[0,82,166,247]){r(c,x-1,-H,11,H-1,K);r(c,x,-H+1,9,H-3,RED[2]);r(c,x+1,-H+1,2,H-3,RED[3]);r(c,x+7,-H+1,2,H-3,RED[0])}
  r(c,-4,-H-4,264,12,K);r(c,-3,-H-3,262,10,'#2f6c5a');r(c,-3,-H-3,262,2,'#67bb92');for(let x=4;x<250;x+=20){r(c,x,-H,12,4,GOLD[2]);r(c,x+4,-H+1,4,2,RED[2])}
  // middle: a round moon window with lattice and night blue behind
  Pix.disc(c,128,-74,30,K);Pix.disc(c,128,-74,28,WOOD[1]);Pix.disc(c,128,-74,25,K);Pix.disc(c,128,-74,24,'#2a4378');Pix.disc(c,136,-82,6,'#f6e9b8');for(const d of[-16,-8,0,8,16]){r(c,128+d,-98+Math.abs(d),2,48-Math.abs(d)*2,WOOD[1]);r(c,104+Math.abs(d),-74+d,48-Math.abs(d)*2,2,WOOD[1])}
  // right: a folding screen of four painted leaves
  for(let i=0;i<4;i++){const x=178+i*17,y=-92+(i%2)*3;r(c,x-1,y-1,18,92-(i%2)*3,K);r(c,x,y,16,88-(i%2)*3,GOLD[1]);r(c,x+2,y+3,12,76,'#efe0b0');const m=[12,26,18,30][i];for(let k=0;k<m;k++)r(c,x+2+Math.max(0,((m-k)*.12|0)),y+60-k,12-Math.max(0,((m-k)*.12|0)),1,k>m-4?'#67bb92':'#2f6c5a');Pix.disc(c,x+(i%2?6:10),y+16,i===2?4:1,i===2?RED[2]:'#6b7280');r(c,x+2,y+62,12,14,'#85aacc');r(c,x+4,y+66,7,1,'#cfe7f7')}
  // left: a hanging picture, no writing
  r(c,30,-104,34,4,K);r(c,31,-103,32,2,GOLD[1]);r(c,32,-100,30,46,K);r(c,33,-99,28,44,'#ece6d8');line(c,40,-58,48,-88,2,'#5e3a24');for(const[x,y]of[[46,-90],[52,-84],[42,-78],[50,-74],[40,-68]]){Pix.disc(c,x,y,3,RED[3]);r(c,x,y,1,1,GOLD[3])}r(c,30,-54,34,3,K)}});
spr('film-floor',{fw:8,fh:2,w:264,h:74,ox:4,by:6,flat:true,shadow:false,paint(c){r(c,-3,-65,262,70,K);r(c,-2,-64,260,62,WOOD[2]);for(let j=0;j<8;j++){r(c,-2,-57+j*8,260,1,WOOD[1]);for(let i=0;i<6;i++)r(c,(i*47+j*23)%256,-64+j*8,1,8,WOOD[1])}r(c,-2,-2,260,6,WOOD[0]);r(c,-2,-2,260,1,WOOD[3]);
  // a red carpet with a gold border under the table
  r(c,100,-50,138,44,K);r(c,101,-49,136,42,RED[1]);r(c,104,-46,130,36,GOLD[1]);r(c,106,-44,126,32,RED[2]);for(let i=0;i<5;i++){const x=122+i*24;Pix.disc(c,x,-28,6,RED[1]);Pix.disc(c,x,-28,3,GOLD[2])}}});
// a bed with a canopy, its curtain tied back on one side
spr('film-bed',{fw:3,w:104,h:112,ox:4,by:2,solid:true,paint(c){r(c,2,-100,92,98,'#a0522d');r(c,2,-100,92,78,'#c98a86');for(let x=6;x<92;x+=9)r(c,x,-94,2,64,'#b5706e');
  r(c,0,-34,96,34,K);r(c,1,-33,94,16,'#f4e4d0');r(c,1,-33,94,2,'#fffaf0');r(c,1,-18,94,17,WOOD[1]);r(c,1,-18,94,2,WOOD[3]);for(let x=8;x<90;x+=20)o(c,x,-13,14,9,WOOD[0],K);
  r(c,30,-34,65,16,K);r(c,31,-33,63,14,'#3d8a7a');r(c,31,-33,63,3,'#67bb92');for(let x=38;x<92;x+=14){Pix.disc(c,x,-25,2,GOLD[2])}Pix.ellipse(c,16,-30,12,5,K);Pix.ellipse(c,16,-31,11,4,'#e8bc42');r(c,8,-34,14,1,GOLD[3]);
  for(const x of[0,90]){post(c,x+1,-100,0,5,RED)}
  r(c,-3,-108,102,14,K);r(c,-2,-107,100,8,RED[2]);r(c,-2,-107,100,2,RED[3]);for(let i=0;i<12;i++){r(c,-2+i*8.4,-99,7,5,i%2?GOLD[2]:GOLD[1])}
  // curtains
  for(let y=0;y<66;y++){const k=y<40?Math.round(20-y*.35):Math.round(6+(y-40)*.35);r(c,6,-94+y,k+1,1,K);r(c,6,-94+y,k,1,y%2?'#d9a5bb':'#e8b8c8');r(c,8,-94+y,2,1,'#f6dbe4');r(c,90-k-1,-94+y,k+1,1,K);r(c,90-k,-94+y,k,1,'#d9a5bb');r(c,90-(k>>1),-94+y,2,1,'#c08aa4')}r(c,5,-56,9,4,GOLD[2]);r(c,83,-56,9,4,GOLD[2])}});
spr('film-tea',{fw:2,w:80,h:52,ox:8,by:4,solid:true,paint(c){for(const x of[-4,54]){Pix.ellipse(c,x+7,-5,10,5,K);Pix.ellipse(c,x+7,-6,9,4,'#e8bc42');r(c,x+1,-9,9,1,GOLD[3])}box(c,6,-26,52,12,8,WOOD[2],WOOD[1]);r(c,9,-8,4,8,K);r(c,51,-8,4,8,K);r(c,10,-8,2,7,WOOD[1]);r(c,52,-8,2,7,WOOD[1]);
  Pix.ellipse(c,24,-29,7,6,K);Pix.ellipse(c,24,-29,6,5,'#cfe8dc');r(c,20,-32,4,3,'#ffffff');r(c,31,-31,5,2,K);r(c,22,-37,4,3,K);r(c,23,-36,2,2,GOLD[2]);for(const x of[38,48]){r(c,x-1,-24,8,6,K);r(c,x,-23,6,4,'#cfe8dc');r(c,x,-23,6,1,'#7fb59a')}}});
/* ---------- the crew's things ---------- */
spr('film-rails',{fw:6,w:200,h:34,ox:4,by:2,flat:true,shadow:false,paint(c){for(let i=0;i<12;i++){r(c,4+i*16,-25,8,23,K);r(c,5+i*16,-24,6,21,WOOD[2]);r(c,5+i*16,-24,1,21,WOOD[3])}for(const y of[-21,-9]){r(c,0,y-1,192,5,K);r(c,0,y,192,2,STEEL[3]);r(c,0,y+2,192,1,STEEL[1])}r(c,0,-23,4,9,RED[2]);r(c,188,-11,4,9,RED[2])}});
// a film camera on its dolly: big box, two film cans on top, a long lens, a seat behind
spr('film-camera',{fw:2,w:98,h:92,ox:16,by:2,solid:true,paint(c){for(const x of[6,52]){for(const y of[-14,-3]){Pix.disc(c,x,y,4,K);Pix.disc(c,x,y,2,STEEL[2])}}box(c,0,-22,62,10,8,STEEL[1],INK[2]);r(c,4,-18,54,1,STEEL[2]);
  // the seat and the pole
  r(c,8,-38,3,20,K);Pix.ellipse(c,10,-40,9,4,K);Pix.ellipse(c,10,-41,8,3,RED[2]);r(c,34,-50,9,34,K);r(c,35,-49,7,32,STEEL[1]);r(c,35,-49,2,32,STEEL[3]);r(c,31,-30,15,4,K);r(c,32,-29,13,2,STEEL[2]);
  // body
  r(c,18,-72,42,24,K);r(c,19,-71,40,22,INK[2]);r(c,19,-71,40,3,INK[3]);r(c,22,-65,14,11,INK[1]);r(c,23,-64,12,2,STEEL[1]);Pix.disc(c,50,-58,4,K);Pix.disc(c,50,-58,3,STEEL[2]);r(c,40,-66,5,4,RED[2]);
  // film cans
  for(const x of[28,49]){Pix.disc(c,x,-79,10,K);Pix.disc(c,x,-79,9,INK[2]);Pix.disc(c,x,-79,6,INK[3]);Pix.disc(c,x,-79,2,STEEL[3]);r(c,x-5,-85,4,1,STEEL[2])}
  // eye piece to the left, lens pointing up at the set on the right
  r(c,8,-68,11,6,K);r(c,9,-67,9,4,INK[2]);r(c,60,-70,12,18,K);r(c,61,-69,10,16,STEEL[1]);r(c,61,-69,10,3,STEEL[3]);r(c,72,-73,7,24,K);r(c,73,-72,5,22,INK[1]);r(c,73,-72,1,22,INK[3])}});
spr('film-chair',{fw:1,w:44,h:58,ox:6,by:2,solid:true,paint(c){// the director's folding chair: red cloth, crossed legs
  strut(c,5,-2,26,-22,WOOD);strut(c,26,-2,5,-22,WOOD);box(c,2,-28,28,7,3,RED[3],RED[1]);post(c,1,-50,-24,3,WOOD);post(c,28,-50,-24,3,WOOD);r(c,1,-52,31,15,K);r(c,2,-51,29,13,RED[2]);r(c,2,-51,29,3,RED[3]);r(c,2,-41,29,2,RED[1]);Pix.disc(c,16,-45,3,GOLD[2]);r(c,-1,-36,8,4,K);r(c,0,-35,6,2,WOOD[3]);r(c,26,-36,8,4,K);r(c,27,-35,6,2,WOOD[3])}});
// a monitor on a trolley, shaded by a big black and white umbrella
spr('film-monitor',{fw:2,w:122,h:120,ox:28,by:2,solid:true,paint(c){r(c,56,-104,4,104,K);r(c,57,-103,2,102,STEEL[2]);box(c,2,-34,46,10,6,STEEL[2],STEEL[1]);r(c,5,-18,3,18,K);r(c,42,-18,3,18,K);r(c,4,-10,42,3,K);r(c,5,-9,40,1,STEEL[2]);
  r(c,6,-64,38,34,K);r(c,7,-63,36,32,INK[2]);r(c,10,-60,30,22,K);r(c,11,-59,28,20,'#cfc6b4');r(c,11,-46,28,7,'#a59c88');r(c,14,-56,22,3,TILE[2]);for(const x of[16,30])r(c,x,-53,3,9,RED[2]);r(c,22,-50,5,6,'#2f6c5a');r(c,12,-58,8,1,'#ffffff');Pix.disc(c,12,-34,1,'#5aa95e');for(let i=0;i<3;i++)r(c,30+i*4,-35,2,2,STEEL[2]);
  const cx=34;for(let j=0;j<24;j++){const k=Math.round(56*Math.sqrt(1-Math.pow(1-(j+1)/24,2)));r(c,cx-k-1,-116+j,k*2+2,1,K);for(let x=-k;x<k;x++){const u=Math.floor((x/k+1)*4);r(c,cx+x,-116+j,1,1,sh(u%2?'#3d4350':'#e8ecee',x<-k*.3?.12:x>k*.5?-.14:0))}}for(let i=0;i<8;i++){r(c,cx-56+i*14,-92,13,6,K);r(c,cx-55+i*14,-92,11,5,i%2?'#272b35':'#c3c8cc')}r(c,cx-1,-119,3,4,K)}});
// a lamp on three legs with its four black doors; it shines on the set
spr('film-lamp',{fw:1,w:64,h:132,ox:16,by:2,key:o=>o.flip?1:0,solid:true,paint(c,op){if(op.flip){c.translate(32,0);c.scale(-1,1)}strut(c,14,-44,0,-3,STEEL);strut(c,16,-44,30,-3,STEEL);post(c,14,-104,0,3,STEEL);r(c,11,-46,9,5,K);r(c,12,-45,7,3,RED[2]);r(c,11,-74,9,4,K);
  r(c,2,-124,28,24,K);r(c,3,-123,26,22,INK[2]);r(c,3,-123,26,3,INK[3]);r(c,3,-104,26,3,INK[1]);r(c,6,-119,18,15,K);r(c,7,-118,16,13,'#fff3c0');r(c,8,-117,8,6,'#ffffff');for(let j=0;j<13;j+=4)r(c,7,-115+j,16,1,'#e8bc42');
  r(c,-7,-126,10,28,K);r(c,-6,-125,8,26,INK[1]);r(c,-6,-125,2,26,INK[3]);r(c,29,-126,8,28,K);r(c,30,-125,6,26,INK[1])},light(c,w,h,op,t,dark){View.glow(c,15,-112,dark?46:26,'255,240,190',dark?.55:.22)}});
spr('film-boom',{fw:1,w:130,h:128,ox:14,by:2,solid:true,paint(c){strut(c,16,-30,2,-2,STEEL);strut(c,16,-30,30,-2,STEEL);post(c,15,-86,0,3,STEEL);line(c,-8,-72,92,-116,4,K);line(c,-8,-71,92,-115,2,STEEL[2]);r(c,-14,-78,12,14,K);r(c,-13,-77,10,12,'#a98b72');// sandbag as the weight, the furry microphone at the end
  line(c,92,-114,92,-104,2,K);Pix.ellipse(c,94,-98,17,8,K);Pix.ellipse(c,94,-98,16,7,'#8c8f92');for(let i=0;i<22;i++)r(c,80+(h3(i,2,9)*28|0),-104+(h3(i,3,9)*12|0),2,1,i%2?'#ccd1d7':'#6b7280')}});
Props.def('film-marks',{flat:true,solid:false,shadow:false,draw(c){for(const[x,y,k]of[[4,-22,'#faeb66'],[18,-10,'#ea5c5b']]){r(c,x,y,11,3,k);r(c,x+4,y+3,3,7,k)}}});
Props.def('film-marks-yard',{fw:14,fh:6,flat:true,solid:false,shadow:false,draw(c,w,h){// cable and tyre marks left on the empty ground
  c.fillStyle='rgba(20,16,30,.28)';for(let i=0;i<6;i++){const x=10+i*64;for(let y=-h+20;y<-h+80;y+=5){c.fillRect(x,y,6,3);c.fillRect(x+34,y,6,3)}if(i<5)for(let y=-60;y<-6;y+=5){c.fillRect(x+4,y,6,3);c.fillRect(x+38,y,6,3)}}
  c.fillStyle='rgba(230,220,200,.35)';for(let i=0;i<w-30;i+=6)c.fillRect(i+10,-h/2+Math.round(Math.sin(i*.03)*9),5,2)}});
// a cable lying loosely on the ground, corner to corner through pts (tiles)
Props.def('film-cable',{flat:true,solid:false,shadow:false,draw(c,w,h,op){const q=op.pts||[];if(!op.run){const L=op.run=[];for(let i=1;i<q.length;i++){const[a,b]=q[i-1],[x,y]=q[i],n=Math.max(Math.abs(x-a),Math.abs(y-b))*TS;for(let u=0;u<n;u+=2){const k=u/n,v=Math.round(Math.sin(u*.045+i*2)*3*Math.min(1,Math.min(u,n-u)/40));L.push([(a+(x-a)*k)*TS+16+(a===x?v:0)|0,(b+(y-b)*k)*TS-10+(b===y?v:0)|0])}}}
  c.fillStyle='rgba(28,18,40,.22)';for(const[x,y]of op.run)c.fillRect(x+1,y+2,2,2);c.fillStyle='#3d4350';for(const[x,y]of op.run)c.fillRect(x,y,2,2)}});
// the soldiers' bench: a plain bench, two helmets on it, a rack of spears behind
function helmet(c,x,y){Pix.disc(c,x,y-5,7,K);Pix.disc(c,x,y-5,6,STEEL[2]);r(c,x-4,y-10,3,4,STEEL[3]);r(c,x-8,y-4,17,4,K);r(c,x-7,y-3,15,2,GOLD[1]);r(c,x-1,y-15,3,5,K);r(c,x-2,y-20,5,6,RED[2]);r(c,x-2,y-20,2,5,RED[3]);r(c,x-7,y,4,4,STEEL[1]);r(c,x+4,y,4,4,STEEL[1])}
spr('film-bench',{fw:3,w:112,h:128,ox:8,by:2,solid:true,paint(c){for(const x of[6,84])post(c,x,-62,-2,5,WOOD);beam(c,2,-60,92,4,WOOD);beam(c,2,-30,92,4,WOOD);
  for(let i=0;i<5;i++){const x=16+i*15;r(c,x-1,-108,5,106,K);r(c,x,-107,3,104,i%2?WOOD[2]:RED[2]);r(c,x,-107,1,104,i%2?WOOD[3]:RED[3]);for(let j=0;j<14;j++){const k=j<7?j*.6|0:4-(j-7)*.4|0;r(c,x+1-k-1,-122+j,k*2+3,1,K);r(c,x+1-k,-122+j,k*2+1,1,j<9?STEEL[3]:STEEL[2])}r(c,x-3,-108,9,6,K);r(c,x-2,-107,7,4,RED[3])}
  box(c,0,-22,96,9,6,WOOD[3],WOOD[2]);r(c,8,-7,6,7,K);r(c,82,-7,6,7,K);r(c,9,-7,4,6,WOOD[1]);r(c,83,-7,4,6,WOOD[1]);helmet(c,20,-19);helmet(c,72,-19);r(c,40,-24,12,8,K);r(c,41,-23,10,6,'#f3f5f6');r(c,43,-21,6,1,'#8c8f92')}});
// the props table: red cloth, a teapot, fans, a scroll, a sword and the small red box with the ring
spr('film-props',{fw:3,w:112,h:66,ox:8,by:2,solid:true,paint(c){box(c,0,-38,96,16,20,'#efe3d0','#d9c9ae');r(c,1,-22,94,3,'#c9b795');for(let x=6;x<94;x+=13)r(c,x,-19,2,15,'#c9b795');r(c,4,-3,6,3,K);r(c,86,-3,6,3,K);
  // teapot and cups
  Pix.ellipse(c,14,-37,8,6,K);Pix.ellipse(c,14,-37,7,5,'#3d8a7a');r(c,10,-41,5,2,'#67bb92');r(c,21,-40,6,2,K);r(c,12,-45,4,3,K);
  // two round fans
  for(const[x,k]of[[34,'#f3c9d6'],[46,'#cfe8dc']]){r(c,x-1,-34,3,10,K);Pix.disc(c,x,-39,8,K);Pix.disc(c,x,-39,7,k);Pix.disc(c,x-1,-39,2,RED[3]);r(c,x-4,-43,3,2,'#ffffff')}
  // the velvet box, open: a jade green ring on white silk
  r(c,58,-48,18,11,K);r(c,59,-47,16,9,RED[1]);r(c,61,-45,12,6,'#f3f5f6');box(c,57,-38,20,7,6,RED[2],RED[1]);r(c,59,-37,16,5,'#f3f5f6');Pix.disc(c,67,-39,4,'#1d6a50');Pix.disc(c,67,-39,3,'#67d3a6');Pix.disc(c,67,-39,1,'#f3f5f6');r(c,65,-42,2,1,'#e2fff3');
  // a rolled scroll
  r(c,81,-34,12,6,K);r(c,82,-33,10,4,'#ece6d8');r(c,80,-35,3,8,WOOD[1]);r(c,91,-35,3,8,WOOD[1])}});
Props.def('film-permit',{solid:false,shadow:false,draw(c){r(c,20,-64,14,19,K);r(c,21,-63,12,17,'#fbf8f0');r(c,23,-60,8,1,'#6b7280');r(c,23,-57,8,1,'#6b7280');r(c,23,-54,6,1,'#6b7280');Pix.disc(c,30,-50,2,RED[2]);r(c,26,-65,2,2,RED[3])}});
spr('film-cases',{fw:2,w:80,h:62,ox:6,by:2,solid:true,paint(c){box(c,0,-34,60,12,22,INK[3],INK[2]);for(const x of[6,50]){r(c,x,-20,5,5,STEEL[2])}r(c,24,-16,14,3,STEEL[2]);r(c,1,-10,58,2,STEEL[1]);box(c,8,-56,44,10,16,STEEL[2],STEEL[1]);r(c,24,-42,12,3,INK[1]);r(c,12,-52,20,2,STEEL[3])}});
/* ---------- Crew Base: white trucks nose out, the generator, the make-up trailer, a rope ---------- */
spr('film-truck',{fw:2,w:80,h:96,ox:8,by:3,solid:true,key:o=>String(o.n%3),paint(c,op){// a white box truck from the front: the tall box behind, the cab before it
  r(c,3,-88,58,80,K);r(c,4,-87,56,16,'#f6f8f9');r(c,4,-72,56,2,'#a9b1b8');r(c,4,-70,56,58,'#dfe4e8');r(c,4,-70,4,58,'#f3f6f8');r(c,56,-70,4,58,'#b6bec6');r(c,9,-83,46,2,'#ffffff');
  for(const x of[8,46]){r(c,x-1,-9,12,10,K);r(c,x+1,-8,8,8,'#3d4350')}
  r(c,5,-56,54,49,K);r(c,6,-55,52,46,'#f3f6f8');r(c,6,-55,52,4,'#ffffff');r(c,55,-51,3,42,'#c3cbd2');
  r(c,9,-49,46,18,K);r(c,10,-48,44,16,'#6f93b8');r(c,10,-48,44,7,'#a9d4f5');for(let j=0;j<14;j++)r(c,16+j,-34-j,5,1,'#cfe7f7');r(c,31,-48,2,16,K);
  r(c,0,-50,5,12,K);r(c,1,-49,3,10,'#5e6470');r(c,59,-50,5,12,K);r(c,60,-49,3,10,'#5e6470');
  r(c,18,-28,28,9,K);for(let i=0;i<3;i++)r(c,19,-27+i*3,26,1,'#8c959e');for(const x of[8,47]){r(c,x,-28,9,9,K);r(c,x+1,-27,7,7,'#fff3c0');r(c,x+1,-27,3,3,'#ffffff')}
  r(c,4,-17,56,8,K);r(c,5,-16,54,5,'#8c959e');r(c,5,-16,54,1,'#ccd4da');r(c,23,-16,18,6,K);r(c,24,-15,16,4,'#faeb66');
  // what each carries shows a little: a rolled cloth, a ladder, nothing
  if(op.n%3===0){r(c,10,-94,44,8,K);r(c,11,-93,42,6,RED[2]);r(c,11,-93,42,2,RED[3]);Pix.disc(c,11,-90,3,GOLD[2])}else if(op.n%3===1){r(c,12,-93,40,3,K);r(c,13,-92,38,1,WOOD[3]);for(let i=0;i<5;i++)r(c,15+i*8,-92,2,6,WOOD[2]);r(c,12,-88,40,2,WOOD[1])}}});
spr('film-generator',{fw:2,w:90,h:66,ox:8,by:3,solid:true,paint(c){for(const x of[12,48]){Pix.disc(c,x,-5,7,K);Pix.disc(c,x,-5,3,STEEL[2])}box(c,0,-54,62,16,34,'#ffd45a','#e8a820');for(let i=0;i<6;i++)r(c,6+i*5,-32,3,16,'#8a5a14');o(c,40,-34,18,18,INK[2]);for(const[x,y,k]of[[43,-31,'#5aa95e'],[49,-31,RED[3]],[43,-24,'#ccd1d7'],[50,-24,'#ccd1d7']])r(c,x,y,4,4,k);r(c,50,-64,6,14,K);r(c,51,-63,4,12,STEEL[1]);r(c,-7,-12,9,3,K);r(c,1,-10,60,2,'#a87414');r(c,62,-10,16,3,INK[1])}});
spr('film-trailer',{fw:5,w:186,h:126,ox:12,by:6,solid:true,paint(c){for(const x of[34,52,112]){Pix.disc(c,x,-6,9,K);Pix.disc(c,x,-6,6,'#3d4350');Pix.disc(c,x,-6,3,STEEL[2])}
  r(c,-1,-104,162,96,K);r(c,0,-103,160,20,'#fbf6ee');for(let x=8;x<160;x+=22)r(c,x,-101,1,16,'#dcd2c4');r(c,56,-108,30,9,K);r(c,57,-107,28,7,'#d3d6d8');r(c,0,-83,160,2,'#b8a99a');
  r(c,0,-81,160,70,'#f7eee2');r(c,0,-81,160,4,'#fffaf2');r(c,0,-30,160,10,'#e8a0b4');r(c,0,-30,160,2,'#f6c9d6');r(c,0,-13,160,3,'#b8a99a');r(c,157,-81,3,70,'#d8c8b6');
  // two windows with curtains and warm bulbs, the awning over the door
  for(const x of[12,56]){r(c,x-2,-73,36,30,'#c9b7a4');r(c,x-1,-72,34,28,K);r(c,x,-71,32,26,'#ffe3a0');r(c,x,-71,8,26,'#f3c9d6');r(c,x+24,-71,8,26,'#f3c9d6');for(let i=0;i<3;i++){Pix.disc(c,x+11+i*5,-66,1,'#ffffff')}r(c,x+12,-58,8,13,'#8a5a32');r(c,x-3,-44,38,3,K)}
  r(c,107,-76,28,68,K);r(c,108,-75,26,66,'#d9a5bb');r(c,108,-75,26,2,'#f6dbe4');r(c,112,-70,18,18,K);r(c,113,-69,16,16,'#a9d4f5');r(c,128,-42,3,4,GOLD[2]);
  // a gold star on the door
  for(const[x,y,w]of[[120,-44,2],[119,-42,4],[115,-40,12],[117,-38,8],[118,-36,6],[117,-34,3],[122,-34,3]])r(c,x,y,w,2,GOLD[2]);
  for(let i=0;i<6;i++){r(c,100+i*7,-86,7,12,K);r(c,100+i*7,-85,7,8,i%2?'#ffffff':'#e8a0b4');r(c,100+i*7,-77,6,2,i%2?'#d3d6d8':'#c97a98')}
  // steps, and a mat
  for(let i=0;i<2;i++){r(c,104-i*3,-13+i*7,34+i*6,8,K);r(c,105-i*3,-12+i*7,32+i*6,3,STEEL[3]);r(c,105-i*3,-9+i*7,32+i*6,3,STEEL[1])}
  r(c,160,-20,12,4,K);r(c,160,-19,11,2,STEEL[2]);Pix.disc(c,152,-94,3,'#ffd45a')},light(c,w,h,op,t,dark){if(dark)for(const x of[28,72])View.glow(c,x,-58,34,'255,214,140',.45)}});
// a red rope between brass posts
Props.def('film-rope',{solid:true,draw(c,w){const n=Math.max(1,Math.round(w/64)),s=(w-10)/n;for(let i=0;i<=n;i++){const x=Math.round(i*s);r(c,x-1,-4,12,5,K);r(c,x,-3,10,3,GOLD[1]);r(c,x+2,-32,6,29,K);r(c,x+3,-31,4,28,GOLD[1]);r(c,x+3,-31,1,28,GOLD[3]);Pix.disc(c,x+5,-34,3,K);Pix.disc(c,x+5,-34,2,GOLD[2])}
  for(let i=0;i<n;i++)for(let u=0;u<=s-6;u++){const k=u/(s-6),y=-28+Math.round(Math.sin(k*Math.PI)*9);r(c,i*s+8+u,y,1,4,K);r(c,i*s+8+u,y+1,1,2,(u>>2)%2?RED[2]:RED[3])}},shadow(c,w){c.fillStyle='rgba(36,28,72,.2)';c.fillRect(6,-3,w,4)}});
// the crew's table: a white awning, a steel urn, cups, sandwiches, oranges
spr('film-catering',{fw:4,w:156,h:128,ox:12,by:3,solid:true,paint(c){for(const x of[-2,124])post(c,x,-104,0,5,STEEL);
  box(c,2,-40,124,16,24,'#f7f2e6','#e6dfd0');for(let x=8;x<122;x+=12)r(c,x,-22,2,18,'#cfc6b4');r(c,3,-24,122,3,'#cfc6b4');
  // the urn with its little tap
  r(c,8,-66,24,34,K);r(c,9,-65,22,32,STEEL[2]);r(c,11,-65,4,32,STEEL[3]);r(c,26,-65,5,32,STEEL[1]);r(c,7,-70,26,5,K);r(c,8,-69,24,3,STEEL[3]);r(c,18,-74,5,4,K);r(c,18,-40,5,6,K);r(c,19,-39,3,3,RED[2]);
  for(let i=0;i<4;i++){r(c,38+i*8,-40,7,8,K);r(c,39+i*8,-39,5,6,'#ffffff');r(c,42+i*8,-39,2,6,'#d3d6d8')}
  Pix.ellipse(c,84,-32,13,5,K);Pix.ellipse(c,84,-33,12,4,'#ffffff');for(let i=0;i<3;i++){r(c,75+i*7,-41,7,8,K);r(c,76+i*7,-40,5,2,'#f4e4c4');r(c,76+i*7,-38,5,2,'#5aa95e');r(c,76+i*7,-36,5,2,'#f4e4c4')}
  Pix.ellipse(c,111,-32,11,5,K);Pix.ellipse(c,111,-33,10,4,WOOD[2]);for(const[x,y]of[[105,-37],[112,-37],[117,-36],[108,-42],[114,-42]]){Pix.disc(c,x,y,4,K);Pix.disc(c,x,y,3,'#f28c28');r(c,x-1,y-2,2,1,'#ffd08a')}
  r(c,-9,-122,146,22,K);for(let i=0;i<12;i++){r(c,-8+i*12,-121,12,16,i%2?'#ffffff':'#85aacc');r(c,-8+i*12,-105,11,5,i%2?'#d3d6d8':'#638ab1')}r(c,-8,-121,144,3,'rgba(255,255,255,.45)')},
  over(c,w,h,op,t){if(View.still())return;for(let i=0;i<3;i++){const k=(t*.5+i/3)%1;c.fillStyle='rgba(255,255,255,'+(.4*(1-k)).toFixed(2)+')';c.fillRect(18+Math.round(Math.sin(t*2+i)*3),-76-Math.round(k*18),3,3)}}});
/* ---------- the costume tent (a building: she goes in) ---------- */
if(window.Town){Town.drawers=Town.drawers||{};Town.drawers.filmtent=function(c,b,glow){const W=b.w*TS,cv=canvas('tent',W+40,170,c=>{c.translate(20,164);
   const top=-100;// the walls: heavy cream cloth in folds, a red band, a scalloped edge
   r(c,2,top,W-4,-top,K);for(let x=3;x<W-3;x++){const k=((x+4)%16);r(c,x,top+1,1,-top-2,k<4?'#f7f0de':k<11?'#ece0c6':'#d3c4a4')}
   // the roof: two slopes to a ridge with a round top and flags
   for(let j=0;j<52;j++){const k=Math.round((51-j)*.62);r(c,k-9,top-50+j,W+18-k*2,1,K);for(let x=k-8;x<W+8-k;x++){const u=Math.floor((x-W/2)/(W/2-k+9)*4+4);r(c,x,top-50+j,1,1,sh(u%2?'#8e1c22':'#f1e6cc',x>W/2+30?-.12:j<8?.12:0))}}
   for(let i=0;i<14;i++){const x=-9+i*15;r(c,x,top+1,14,11,K);r(c,x+1,top+1,12,8,i%2?'#a92a30':'#f1e6cc');r(c,x+3,top+9,8,2,i%2?'#7a1418':'#d3c4a4')}
   r(c,W/2-46,top-55,92,7,K);r(c,W/2-45,top-54,90,4,GOLD[1]);r(c,W/2-45,top-54,90,1,GOLD[3]);
   // the door: cloth tied back, a rack of robes and warm light inside
   const x=W/2;r(c,x-4,-76,42,76,K);r(c,x-3,-75,40,74,'#6b3f22');r(c,x-3,-75,40,30,'#8a5a32');r(c,x-1,-64,36,2,STEEL[3]);[RED[2],GOLD[2],'#3d8a7a','#c97a98',RED[3]].forEach((k,i)=>{r(c,x+i*7,-62,6,34,K);r(c,x+1+i*7,-62,4,32,k);r(c,x+1+i*7,-62,1,32,sh(k,.3))});r(c,x-3,-14,40,13,'#a0522d');
   for(let y=0;y<74;y++){const k=y<46?Math.round(14-y*.26):Math.round(2+(y-46)*.22);r(c,x-4,-75+y,k+2,1,K);r(c,x-4,-75+y,k+1,1,y%3?'#f1e6cc':'#dccfae');r(c,x+37-k,-75+y,k+2,1,K);r(c,x+38-k,-75+y,k,1,'#d3c4a4')}r(c,x-6,-32,7,4,RED[2]);r(c,x+33,-32,7,4,RED[2]);
   // a dress form with a robe outside, ropes and pegs
   const m=26;r(c,m+10,-16,3,16,K);Pix.ellipse(c,m+11,-2,8,2,K);r(c,m-1,-56,25,42,K);r(c,m,-55,23,40,'#2f6c5a');r(c,m,-55,6,40,'#3d8a7a');r(c,m+9,-55,5,40,GOLD[1]);r(c,m,-36,23,4,RED[2]);r(c,m-6,-54,8,24,K);r(c,m-5,-53,6,22,'#3d8a7a');r(c,m+22,-54,8,24,K);r(c,m+23,-53,6,22,'#26594a');Pix.disc(c,m+11,-61,5,K);Pix.disc(c,m+11,-61,4,'#dca079');
   line(c,-1,top+16,-14,-2,2,'#a98b72');line(c,W,top+16,W+13,-2,2,'#a98b72');r(c,-17,-5,5,6,K);r(c,W+12,-5,5,6,K);r(c,3,-6,W-6,5,'rgba(60,40,30,.3)')});
  c.drawImage(cv,-20,-164);const w=View.text(b.name,27,'#ffffff').width+20,y=-124;o(c,Math.round(W/2-w/2),y,w,28,'#5e3a24');r(c,Math.round(W/2-w/2)+1,y+1,w-2,2,'#8a5a32');View.label(c,b.name,W/2,y+14,27,'#faeb66','#2a1a12');if(glow)r(c,W/2-4,-80,42,4,'#f1d413')}}
/* the tent inside: robes on rails, a tall mirror, a sewing machine, armour on stands, Mrs Poon behind her cutting table */
spr('film-robes',{fw:2,w:90,h:96,ox:8,by:2,solid:true,key:o=>String(o.n||0),paint(c,op){for(const x of[0,60])post(c,x,-84,0,3,STEEL);r(c,-3,-86,70,5,K);r(c,-2,-85,68,2,STEEL[3]);const Q=[[RED[2],GOLD[2],'#c97a98','#3d8a7a',RED[1]],['#2b5a9a','#cfe8dc','#e8bc42','#7a4a8a','#2f6c5a']][(op.n||0)%2];
  Q.forEach((k,i)=>{const x=5+i*11;r(c,x-1,-81,13,66,K);r(c,x,-80,11,64,k);r(c,x,-80,3,64,sh(k,.25));r(c,x+8,-80,3,64,sh(k,-.25));r(c,x+4,-80,3,18,'#f3efe2');r(c,x,-52,11,4,sh(k,-.45));r(c,x,-20,11,3,GOLD[2]);r(c,x+4,-84,2,4,STEEL[1])})}});
spr('film-armour',{fw:1,w:56,h:88,ox:12,by:2,solid:true,paint(c){r(c,14,-26,4,26,K);Pix.ellipse(c,16,-2,11,3,K);Pix.ellipse(c,16,-3,10,2,WOOD[1]);r(c,0,-62,33,42,K);r(c,1,-61,31,40,STEEL[1]);for(let j=0;j<8;j++)for(let i=0;i<6;i++){r(c,2+i*5,-60+j*5,4,4,j%2?STEEL[2]:'#8b7a4a');r(c,2+i*5,-60+j*5,4,1,STEEL[3])}r(c,1,-40,31,4,RED[2]);r(c,13,-41,7,6,GOLD[2]);for(const x of[-7,30]){r(c,x,-62,10,16,K);r(c,x+1,-61,8,14,STEEL[2]);r(c,x+1,-61,8,2,GOLD[2])}helmet(c,16,-66)}});
if(window.Rooms&&Rooms.ROOM&&Rooms.small){const R=Rooms.small({id:'tent',name:'Costumes',kind:'filmtent',wall:'#f1e6cc',band:'#8e1c22',npc:FilmSet.who?FilmSet.who('poon'):'grandma'});
 R.floor='plank';R.fc=['#c8945c','#b8844e','#a87444'];R.wall='#f1e6cc';R.wall2='#e2d3b0';R.trim='#a92a30';
 R.things=[{p:'counter',x:8,y:4,w:2,h:1},{p:'counter',x:10,y:4,w:2,h:1},{p:'cloth',x:10.7,y:4,w:1.2,h:1,on:'counter',dy:1},{p:'film-robes',x:5.2,y:3.1,w:2,h:.8,n:0},{p:'film-robes',x:12.8,y:3.1,w:2,h:.8,n:1},{p:'film-robes',x:5.2,y:5.8,w:2,h:.8,n:1},
  {p:'sewing',x:5.3,y:8.2,w:1,h:.6},{p:'chair',x:6.5,y:8.3,w:.5,h:.6},{p:'mirror',x:14,y:5.2,w:.8,h:.6},{p:'film-armour',x:13.8,y:8.7,w:1,h:.7},{p:'film-armour',x:12.3,y:8.7,w:1,h:.7},{p:'mat',x:9.3,y:10.2,w:1.4,h:.6}];
 R.walls=[{p:'sign',x:9.65,y:.6,w:.7,h:.4,text:'Costumes'},{p:'rail',x:7.6,y:1.6,w:1.2,h:.4}];Rooms.ROOM.tent=R}
/* ---------- the first showing ---------- */
// what is on the screen: painted once each, 208 by 117 px
const PICS=[c=>{// 1: the title over the moon
   ['#101a33','#172447','#1f3160','#2a4378'].forEach((k,i)=>r(c,0,i*30,208,30,k));Pix.disc(c,104,50,36,'#2f4a80');Pix.disc(c,104,50,31,'#1d6a50');Pix.disc(c,104,50,29,'#67d3a6');Pix.disc(c,98,44,22,'#8fe6c0');Pix.disc(c,104,50,18,'#172447');Pix.disc(c,104,50,16,'#1f3160');for(let i=0;i<26;i++)r(c,h3(i,1,1)*206|0,h3(i,2,1)*70|0,1,1,'#ffffff');
   for(let x=0;x<208;x++){const y=104-Math.round(9*Math.abs(Math.sin(x*.03))+5*Math.abs(Math.sin(x*.07)));r(c,x,y,1,117-y,'#0c1526')}},
  c=>{// 2: the gate at night, two people under it
   r(c,0,0,208,117,'#1f3160');r(c,0,70,208,47,'#3a2f3f');Pix.disc(c,166,24,12,'#f6e9b8');r(c,30,22,148,12,'#454a58');r(c,20,32,168,5,'#5f6675');for(const x of[44,76,124,156]){r(c,x,37,9,54,RED[2]);r(c,x,37,2,54,RED[3])}r(c,40,40,130,5,'#2f6c5a');for(const x of[66,142]){Pix.disc(c,x,52,5,RED[3]);Pix.disc(c,x,52,2,GOLD[3])}
   for(const[x,k,q]of[[92,'#c97a98','#f3c9d6'],[108,'#3d8a7a','#67bb92']]){r(c,x,68,10,26,k);r(c,x,68,3,26,q);Pix.disc(c,x+5,62,5,'#f4d3b8');r(c,x,56,11,5,'#15181f')}},
  c=>{// 3: the ring in an open hand
   r(c,0,0,208,117,'#5e1c22');for(let i=0;i<5;i++)Pix.ellipse(c,104,66,110-i*18,60-i*9,['#6e2228','#7e2a30','#8e343a','#a0444a','#b0565a'][i]);Pix.ellipse(c,104,82,58,20,'#c98a68');Pix.ellipse(c,102,78,54,17,'#f0c4a0');for(let i=0;i<4;i++){r(c,128+i*3,54+i*9,40-i*4,8,'#c98a68');r(c,128+i*3,54+i*9,38-i*4,6,'#f0c4a0')}
   Pix.disc(c,98,64,17,'#1d6a50');Pix.disc(c,98,64,15,'#4fb98c');Pix.disc(c,95,61,11,'#8fe6c0');Pix.disc(c,98,64,8,'#e0ac88');r(c,88,54,5,3,'#eafff6')}];
const pic=i=>canvas('screen'+i,208,117,PICS[i]);
const SY=-142;// the top of the picture above the hotel's foot
spr('film-screen',{fw:7,w:240,h:210,ox:8,by:0,solid:true,key:o=>o.on?1:0,paint(c,op){// ropes from the roof, a white cloth in a black frame, weights below
   for(const x of[10,212])r(c,x,-196,2,60,'#a98b72');r(c,4,SY-4,216,125,K);r(c,5,SY-3,214,123,INK[1]);r(c,8,SY,208,117,op.on?'#ffffff':'#f3f3ee');if(!op.on){r(c,8,SY,208,5,'#ffffff');for(let i=0;i<4;i++)r(c,50+i*44,SY+6,1,108,'#e2e2da')}for(const x of[14,206]){r(c,x-1,SY+121,6,12,K);r(c,x,SY+122,4,10,'#a98b72')}},
  shadow:false,light(c,w,h,op,t,dark){if(!op.on||!dark)return;View.glow(c,112,SY+60,150,'200,215,255',.3);View.glow(c,112,34,200,'190,205,255',.34,80)}});
// the picture itself shines: drawn after the evening light, so it stays bright (behind anybody standing in front of it it would not, so nobody can)
function film(c,t){const X=58*32-View.cam[0]*2+8,Y=22*32-View.cam[1]*2+SY;if(X>View.W||Y>View.H||X<-210||Y<-120)return;View.screen(c);const k=View.still()?0:Math.floor(t/5)%3;c.drawImage(pic(k),X,Y);if(k===0)View.label(c,'The Jade Ring',X+104,Y+94,32,'#fff3cf','#101a33')}
// folding chairs in a row, seen from behind (they face the screen); sit: {seat: person id, or a number for a face in the crowd}
const FACES=['student','passer-bo','passer-lily','look-1','look-2','look-4','look-5','look-7','look-8','look-9','look-10','look-11','look-12'];
function chairBack(c,x){r(c,x+2,-8,3,8,K);r(c,x+17,-8,3,8,K);r(c,x+1,-28,20,12,K);r(c,x+2,-27,18,9,'#cfd5da');r(c,x+2,-27,18,2,'#ffffff');r(c,x+2,-20,18,2,'#8c959e');r(c,x+2,-16,2,10,STEEL[2]);r(c,x+18,-16,2,10,STEEL[2]);r(c,x+3,-12,16,3,K);r(c,x+4,-12,14,2,STEEL[1])}
function sheetOf(id){return window.Actors&&Actors.WHO[id]?View.img('assets/characters/char-'+id+'-walk.png'):null}
Props.def('film-chairs',{fw:8,solid:true,draw(c,w,h,op,t){const s=op.sit||{};for(let n=0;n<10;n++){const x=3+n*25,q=s[n];if(q!=null){const id=typeof q==='number'?FACES[q%FACES.length]:q,im=sheetOf(id);if(im){const cols=im.naturalWidth/48|0,i=12;c.drawImage(im,(i%cols)*48,Math.floor(i/cols)*64,48,44,x-13,-56+(View.still()?0:Math.sin(t*1.1+n*1.7+op.x)>.93?1:0),48,44)}}chairBack(c,x)}},
  shadow(c,w){c.fillStyle='rgba(36,28,72,.2)';for(let n=0;n<10;n++)c.fillRect(8+n*25,-5,22,6)}});
spr('film-stack',{fw:2,w:80,h:60,ox:6,by:2,solid:true,paint(c){for(let i=0;i<7;i++){const x=2+i*7;r(c,x,-46+(i%2),14,44,K);r(c,x+1,-45+(i%2),12,42,'#cfd5da');r(c,x+1,-45+(i%2),12,2,'#ffffff');r(c,x+3,-34,8,18,STEEL[1]);r(c,x+11,-45,2,42,'#8c959e')}}});
// somebody sitting on a folding stool, facing us: the body a little lower, feet in front
Props.def('film-sitter',{solid:true,draw(c,w,h,op){const im=sheetOf(op.who);r(c,4,-16,3,15,K);r(c,25,-16,3,15,K);r(c,3,-20,26,6,K);r(c,4,-19,24,3,'#3d6895');if(!im)return;c.drawImage(im,0,0,48,48,-8,-59,48,48);c.drawImage(im,0,54,48,10,-8,-11,48,10)},shadow(c){View.oval(c,16,-2,14,4,.3)}});
/* lantern strings over the square on the last evening: from lamp post to lamp post, over everybody */
const STR=[[27,57,23],[27,63,33]];
// day 30: red lamps on the ground light the gate from below
function redGate(c){const X=37*32-View.cam[0]*2,Y=17*32-View.cam[1]*2;if(X>View.W||X<-GW||Y<-20||Y>View.H+200)return;View.screen(c);
 c.save();c.globalCompositeOperation='lighter';for(const x of[10,48,83,GW-83,GW-48,GW-10])for(const[h0,w,a]of[[96,30,.10],[66,22,.13],[38,14,.18]]){c.fillStyle='rgba(255,52,30,'+a+')';for(let j=0;j<h0;j+=2){const k=Math.round(w*(.35+.65*j/h0));c.fillRect(X+x-k,Y-6-j,k*2,2)}}c.restore();
 View.glow(c,X+GC,Y-122,150,'255,60,40',.24,34);for(const x of[10,48,83,GW-83,GW-48,GW-10]){r(c,X+x-6,Y-5,12,7,K);r(c,X+x-5,Y-4,10,4,'#ff8a70');r(c,X+x-3,Y-4,6,1,'#fff0e0')}}
FilmSet.over=function(c,t,dark){if(!FilmSet.evening())return;film(c,t);redGate(c);const lan=canvas('lan',26,34,q=>{q.translate(13,6);lantern(q,0,0,1)}),[cx,cy]=View.cam;
 STR.forEach(([a,b,row],k)=>{for(let u=0;u<(b-a)*32;u+=4){const X=a*32+u-cx*2;if(X<-20||X>View.W+20)continue;const m=(u%192)/192,sag=Math.round(Math.sin(m*Math.PI)*14),Y=row*32-104+sag-cy*2;View.screen(c);r(c,X,Y,4,2,'#3a241a');
   if(u%64===32){const sw=View.still()?0:Math.round(Math.sin(t*1.3+u*.05+k)*1.5);View.glow(c,X+sw,Y+12,30,'255,160,90',.42);c.drawImage(lan,X-13+sw,Y-3)}}})};
/* ---------- what stands on the square, day by day ---------- */
const PL=window.Places&&Places.get('central-square');if(!PL||!window.World)return;
Props.def('film-block',{solid:true,shadow:false,draw(){}});// a tile the gate's walls stand on: nothing drawn, only solid
const st=()=>window.ET&&ET.S&&ET.S();
// the people of the film have their own pictures (places/film-people.js); until those are there somebody else stands in
const STAND={kit:'passer-lily',fang:'office-man',poon:'grandma',soldier:'waiter','soldier-2':'student','soldier-3':'look-3',vivian:'boutique-owner',lady:'passer-lily',general:'look-10',maid:'passer-lily','him-soldier':'waiter'};
const who=FilmSet.who=id=>window.Actors&&Actors.WHO&&Actors.WHO[id]?id:STAND[id]||id;
if(window.Rooms&&Rooms.ROOM&&Rooms.ROOM.tent)Rooms.ROOM.tent.npc=who('poon');
const base={things:PL.things.slice(),people:PL.people.slice(),exits:PL.exits.slice(),areas:PL.areas.slice(),B:PL.B.slice(),lost:PL.lost.slice(),alive:PL.alive,spots:PL.spots.slice()};
const say=(id,w,line,v)=>window.UI&&UI.say?UI.say(w,line,v||'nar',''):Promise.resolve();
// the spots of the set. Each has a short line of its own until a job or a story step gives it something to do.
const SPOTS=[
 {id:'gate',name:'The Tang gate',x:40,y:16,w:4,h:1,line:'It is only wood and paint. But it looks a thousand years old.'},
 {id:'ladys-room',name:"The Lady's room",x:51,y:16,w:4,h:1,line:'Three walls, a bed and a tea table. There is no fourth wall. The camera goes there.'},
 {id:'garden-corner',name:'The garden corner',x:30,y:16,w:4,h:1,line:'A little bridge, some lanterns and a painted moon.'},
 {id:'props-table',name:'Props table',x:24,y:19,w:3,h:1,line:'A teapot, two fans, and a small red box. The ring is in the box.'},
 {id:'camera',name:'The camera',x:45,y:20,w:4,h:1,line:'The camera is on rails. It can move without a sound.'},
 {id:'soldiers-bench',name:"Soldiers' bench",x:54,y:21,w:3,h:1,line:'The soldiers wait here. They wait a lot.'},
 {id:'trailer',name:'Make-up trailer',x:14,y:41,w:3,h:1,line:"Vivian's name is on the door. She is inside."},
 {id:'trucks',name:'Film trucks',x:4,y:40,w:3,h:1,line:'Count the white trucks. One, two, three... eleven!'},
 {id:'catering',name:'Catering table',x:66,y:39,w:4,h:1,line:'Tea, sandwiches and oranges. It is free for the crew.'},
 {id:'north-rope',name:'The garden path',x:41,y:2,w:2,h:1,who:'Film guard',line:'Film crew only, sorry.'},
 {id:'screen',name:'The big screen',x:58,y:22,w:5,h:1,line:"The film starts when it is dark."}];
SPOTS.forEach(s=>{s.act=()=>say(s.id,s.who||s.name,s.line)});
// two spots of the square itself say something about the film while it is here
for(const[id,name,line]of[['townhall','Town hall',()=>'A paper on the door says: "Film permit. Central Square, 1 to 30 March."'],['kiosk','News kiosk',()=>paper((st()||{}).day|0)]]){const q=base.spots.find(x=>x.id===id);if(q&&q.act){const was=q.act;q.act=()=>FilmSet.state()==='none'?was():say(id,name,line())}}
PL.spots=base.spots.concat(SPOTS);if(window.Breaks&&Breaks.attach)Breaks.attach();
Object.assign(PL.wait,{
 line:{tx:36,ty:18,where:"the soldiers' line by the gate",with:{tx:37,ty:18}},tent:{tx:66,ty:35,where:'the costume tent',with:{tx:65,ty:35}},bench:{tx:55,ty:21,where:"the soldiers' bench",with:{tx:56,ty:21}},
 gate:{tx:42,ty:18,where:'the Tang gate',with:{tx:43,ty:18}},cart:{tx:56,ty:39,where:'the ice cream cart',with:{tx:57,ty:39}},seats:{tx:53,ty:26,where:'row twelve',with:{tx:54,ty:26}}});
FilmSet.SPOTS=SPOTS;

const t=(p,x,y,op)=>Object.assign({p,x,y},op||{});
// base things the film moves out of the way: [prop, x, y]
const off=(L,list)=>L.filter(q=>!list.some(([p,x,y])=>q.p===p&&q.x===x&&q.y===y));
const CLEAR=[['bench',43,17],['bench',32,17],['planter',52,15],['street-lamp',48,14],['street-lamp',26,14],['crates',2,37],['crates',4,37],['crates',9,42]];
const SHOW=[['bench',32,25],['bench',43,25],['bin',50,27],['cafe-table',59,23],['cafe-table',61,25],['cafe-table',59,27],['cafe-table',61,28],['street-lamp',62,24],['street-lamp',57,22]];
const trucks=()=>{const L=[];for(let i=0;i<6;i++)L.push(t('film-truck',1+i*2,38,{n:i}));for(let i=0;i<5;i++)L.push(t('film-truck',1+i*2,42,{n:6+i}));return L};
const gate=red=>[t('film-gate',37,16,{red}),t('film-block',37,16,{w:3}),t('film-block',44,16,{w:3})];
function setThings(d,night){const L=[t('film-scaffold',36,14),t('film-scaffold',45,14,{flip:1})].concat(gate(d===30&&night),[
  t('film-moon',28,14),t('film-pond',29,15),t('film-rock',28,16),t('film-lanterns',34,15),
  t('film-room',48,14),t('film-floor',48,15),t('film-bed',48,15),t('film-tea',52,15)]);
 if(d<30)L.push(t('film-rails',44,19),t('film-camera',46,19),t('film-chair',50,21),t('film-monitor',51,20),t('film-bench',54,20),t('film-props',24,18),
  t('film-lamp',47,17),t('film-lamp',56,17,{flip:1}),t('film-lamp',35,17,{flip:1}),t('film-boom',49,17),t('film-marks',41,18),t('film-marks',52,16),
  t('film-cable',19,29,{pts:[[-1,7],[-1,6],[4,6],[4,-6],[25,-6],[25,-10]],w:29,h:1,box:[17,17,48,38]}),t('film-cable',52,20,{pts:[[0,0],[0,-2],[4,-2]],w:1,h:1}));
 return L}
const yard=()=>trucks().concat([t('film-generator',12,42),t('film-trailer',13,38),t('film-rope',14,40,{w:4}),t('film-cable',14,42,{pts:[[0,0],[4,0],[4,-6],[5,-6]],w:1,h:1})]);
const catering=()=>[t('film-catering',66,38),t('cafe-table',72,41),t('cafe-table',63,41)];
// who is there: soldiers, crew, fans. Lines are everyday English.
const p=(id,w,x,y,dir,name,lines,voice)=>({id,who:who(w),x,y,dir,name,say:lines,voice});
const guards=()=>[p('film-guard-north','look-4',40,2,'down','Film guard',['Film crew only, sorry.','You can come back in April.']),
 p('film-guard-east','wu',77,12,'down','Film guard',['Film vehicles only.','You can walk back by the bank.']),
 p('film-guard-south','look-9',17,43,'up','Film guard',["Sorry, you're not on my list.",'The road is closed this month.'])];
const drivers=()=>[p('film-driver','driver',9,40,'down','Truck driver',['We have eleven trucks. I drive number four.','I drove all night. Where can I get some tea?']),
 p('film-driver-2','look-10',3,40,'right','Truck driver',['Be careful! The lamps are very heavy.','Vivian is nice. She said good morning to me!'])];
const paper=d=>d>=30?'The Jade Ring, tonight, on the big screen! The seats are free!':PAPERS[Math.min(3,Math.max(0,(d-1)/7|0))];
const PAPERS=['A film comes to Central Square! Read all about it!','Vivian Lin is here! See her picture on page one!','Who is the new maid? Nobody knows her name!','The last week of the film! Don\'t miss it!'];
const TOM=['Excuse me, where is the film? We want to see Leo.','Is that a real gate? It looks so old!','We went to the ferry. Again!'];
function people(d,night){const job=id=>window.FilmJobs?FilmJobs.job('person',id):null;const L=base.people.filter(q=>q.id!=='tourists').concat(guards());
 L.push({id:'tourists',who:'look-3',x:12,y:25,dir:'down',name:'Tom',voice:'tom',say:TOM},{id:'anna',who:'look-7',x:13,y:25,dir:'down',name:'Anna',voice:'anna',say:['Hi! We are lost. Again.','I want a photo with a soldier!','Is Vivian Lin here today?']});
 L.push(p('newsman','look-5',19,16,'down','Newspaper seller',[paper(d),'Good morning! Do you want a newspaper?']),
  p('ice-seller','barista',54,38,'down','Ice cream seller',['Hello! Vanilla or strawberry?','I sold twenty ice creams to soldiers today!']));
 if(d<30)L.push(...drivers());
 if(d===1)L.push(p('builder','look-9',36,17,'down','Builder',["Good morning! We're building a gate. A very old gate!",'It will be ready tomorrow.']),p('builder-2','look-12',47,17,'left','Builder',['Can you hold this? Thank you!','Red here, gold there. Lots of paint!']));
 if(d>=2&&d<30){L.push({id:'kit',shop:'set',who:who('kit'),x:39,y:17,dir:'down',name:'Kit',voice:'kit',say:["Hi! I'm Kit. Quiet, please. We're filming!",'Stand on the tape. Yes, right there!','Ten more minutes, everybody!']},
   {id:'fang',who:who('fang'),x:51,y:22,dir:'down',name:'Mr Fang',voice:'fang',say:['Again, please. One more time.','Good. Very good. Again.','Where is my coffee?']},
   p('propsman','clerk',27,18,'down','Props man',["Please don't touch the red box. The ring is in there.",'I have forty fans and one teapot.']),
   p('makeup','look-8',16,39,'down','Make-up artist',['Vivian sits here for two hours every morning.','You have a nice face. Do you want some powder?']),
   p('fan-1','student',15,41,'up','Fan',['Is Vivian in there? I love her!',"What's your name? Are you in the film too?"]),
   p('fan-2','passer-lily',17,41,'up','Fan',["I've been here since six o'clock!",'Can you ask Leo to write his name on my bag?']),
   p('cook','look-12',68,37,'down','Cook',['Would you like some tea? It is free for the crew.','The soldiers eat a lot!']));
  if(d<28)L.push(p('soldier-a','soldier',57,40,'left','Soldier',['One vanilla ice cream, please!','This hat is so hot.']),p('soldier-b','soldier-2',58,40,'left','Soldier',["I'm a bus driver. This week I'm a soldier.",'Is my hat straight?']),
   p('soldier-c','soldier-3',55,22,'down','Soldier',["We wait, and wait, and then we wait again.",'Do you want to sit down?']),p('soldier-d','soldier',35,18,'right','Soldier',['I say nothing. I just stand here. I am very good at it!','Is this the line? Yes, it is.']));
  else if(d===28)L.push(p('soldier-c','soldier-3',45,17,'left','Soldier',["It's the big day! Good luck!"]),p('soldier-d','soldier',38,17,'right','Soldier',["Good luck, Chloe! You'll be great."]));
  else L.push(p('soldier-a','soldier',57,40,'left','Soldier',["It's my last day. I'll miss this hat."]))}
 // Soldier Number Three, by day (in the evening pickup.js puts him where he waits for her): in the line at first, then on the fountain steps with her page
 if(d>=3&&d<30&&!night){const daniel=d<11?{x:36,y:18,dir:'down',say:["Hey! It's me. I'm Soldier Number Three!",'Shh. I am working. I stand here, and I say nothing.',"I didn't look at the camera. Okay, one time."]}:
   d===28?{x:36,y:17,dir:'right',say:["You are ready. I know every line, and you are ready."]}:{x:36,y:20,dir:'down',say:['I have no lines. So I have time for yours.','Is my hat straight? Be honest.']};
  L.push(Object.assign({id:'daniel',who:who('him-soldier'),name:'Daniel',voice:'bf',job:job('daniel')},daniel))}
 // the two stars come out of the trailer on day 8, the first time she sees a scene
 if(d>=8&&d<30&&!night)L.push({id:'leolin',who:who('general'),x:45,y:18,dir:'left',name:'Leo',voice:'leolin',say:['Good morning! Is my sword straight?','I say the same line forty times a day. Forty!'],job:job('leolin')},
  {id:'vivian',who:who('lady'),x:53,y:18,dir:'down',name:'Vivian Lin',voice:'vivian',say:['This dress is beautiful. And very, very heavy.','Breathe first. Then say your line. It always helps.']});
 if(d===28)CROWD.forEach(([w,x,y,name,line],i)=>L.push(p('crowd-'+i,w,x,y,'up',name,[line])));
 if(d===30)L.push(p('kit','kit',53,23,'down','Kit',['Four hundred chairs! Can you help me with this one?','It starts when it is dark. Sit in row twelve!'],'kit'),p('chairs-1','look-9',45,27,'right','Crew',['Forty-one, forty-two, forty-three...','My arms are so tired!']),
  {id:'fang',who:who('fang'),x:60,y:23,dir:'up',name:'Mr Fang',voice:'fang',say:['Is the screen straight? Is it?',"Tonight I'll sit at the back. I'm nervous."]});
 return L}
const CROWD=[['student',28,19,'Fan','I can see the gate! I can see everything!'],['look-5',29,20,'Woman','My son is a soldier today. That one!'],['look-4',30,19,'Man','I came by bus at five this morning.'],['wu',31,20,'Man','Is the maid coming? What is her name?'],['passer-lily',32,19,'Fan','Chloe! Chloe! Good luck!'],
 ['look-9',45,24,'Man','Shh! They said quiet.'],['look-6',46,25,'Woman','She is from Market Lane, you know.'],['student',48,24,'Fan',"I can't see! Is that Leo?"],['office-man',49,25,'Man','I told my boss I was sick.'],['look-7',50,24,'Woman','I love the lanterns.'],['passer-lee',54,24,'Man','I want to see the lady in the long dress.'],['look-8',56,24,'Fan','This is the best Sunday ever!']];
// the first showing: who sits where (block x, row y, seat number) and what they say to her
const ROWS=[24,26,28],BLOCKS=[30,45,55];// each block is eight tiles wide, ten chairs
const GUESTS=[
 ['grace','boutique-owner','Ms Grace',55,24,1,'I closed the Terrace early tonight. I never do that.','grace'],['nora','student','Nora',55,24,2,'I kept some popcorn for you!','nora'],['hugo','office-man','Mr Hugo',55,24,5,'Good evening, miss. This is a very good seat.','hugo'],
 ['bell','may','Miss Bell',45,24,7,'Ten lines, Chloe! In English! I am so proud.','bell'],['victor','passer-lee','Victor',45,24,3,'I am not working tonight. No numbers!','victor'],['rose','grandma','Rose',45,26,2,"I sent your postcard, love. She'll have it on Monday.",'rose'],
 ['poon','poon','Mrs Poon',55,26,2,'I made that dress. Look at the back!','poon'],['shum','driver','Mr Shum',45,26,5,'No minibus tonight. Everybody is here!','shum'],['fai','waiter','Fai',55,26,6,'I brought noodles. Do you want some?','fai'],
 ['fang','fang','Mr Fang',55,28,4,"Don't look at me. Look at the screen.",'fang'],['kit','kit','Kit',55,28,1,'Quiet, please! Sorry. I always say that.','kit'],['finn','look-11','Finn',45,28,3,'They used my song! Listen for it.','finn'],
 ['mother','grandma',"Daniel's mother",45,26,8,'Come here, my girl. I cried already.','mother'],['vivian','vivian','Vivian Lin',55,24,8,'Your first film. You never forget it.','vivian'],['leo','look-10','Leo',55,24,7,'Hey, it is A-Luo! Are you nervous?','leolin'],
 ['tom','look-3','Tom',30,24,6,'We found it! We found the film!','tom'],['anna','look-7','Anna',30,24,7,'I took fifty photos today.','anna'],['jin','passer-lee','Old Mr Jin',30,26,4,'Is this a chess film? No? Hmm.','jin']];
function seatXY(bx,row,n){return[bx+(n*25+16)/32,row]}
const seatSpots=GUESTS.map(([id,w,name,bx,row,n,line,v])=>({id:'seat-'+id,name,label:'Talk',x:Math.round(bx+(n*25+4)/32*1)-.4,y:row-1,w:.8,h:2,act:()=>UI.say(name,line,v,'')}));
function rows(full){const L=[];ROWS.forEach((y,j)=>BLOCKS.forEach((x,i)=>{if(!full&&(j>1||(i===0&&j)))return;const sit={};
  if(full){for(let n=0;n<10;n++)if(h3(n+x,y,11)<.62)sit[n]=1+(h3(n,y+x,12)*12|0);GUESTS.forEach(g=>{if(g[3]===x&&g[4]===y)sit[g[5]]=who(g[1])});if(x===45&&y===26)delete sit[9]}
  L.push(t('film-chairs',x,y,{w:8,sit,full}))}));if(!full)L.push(t('film-stack',45,29),t('film-stack',49,29),t('film-stack',31,28));return L}
const DAYS={
 // day 1: trucks, a bare frame, timber
 first(){return{things:off(base.things,CLEAR).concat([t('film-frame',37,16),t('film-block',37,16,{w:3}),t('film-block',44,16,{w:3}),t('film-timber',48,16),t('film-timber',29,16),t('film-cases',52,18),t('film-cases',33,16)],yard())}},
 full(d){return{things:off(base.things,CLEAR).concat(setThings(d),yard(),catering(),d===28?[t('film-rope',28,18,{w:7}),t('film-rope',44,23,{w:13}),t('film-sitter',52,24,{who:'grandma'})]:[])}},
 last(d,night){return{things:off(base.things,CLEAR.concat(SHOW)).concat(setThings(d,night),[t('film-screen',58,21,{on:night}),t('film-marks-yard',1,37)],rows(night),night?catering():[t('film-catering',66,38)])}}};

let last=null;
FilmSet.state=function(){const s=st();if(!s||(s.month|0)!==3)return'none';const night=s.phase==='nap'||s.phase==='asleep';return(s.day|0)+(night?'n':'')};
FilmSet.evening=()=>FilmSet.state()==='30n';
FilmSet.apply=function(){const k=FilmSet.state();if(k===last)return false;last=k;const w=PL,d=parseInt(k,10)||0,night=/n$/.test(k);
 if(k==='none'){Object.assign(w,{things:base.things,people:base.people,exits:base.exits,areas:base.areas,B:base.B,lost:base.lost,alive:base.alive,spots:base.spots})}
 else{const f=d===1?DAYS.first():d>=30?DAYS.last(d,night):DAYS.full(d),lamp=(list,rm)=>(list||[]).filter(([x,y])=>!rm.some(q=>q[1]===x&&q[2]===y)),gone=d>=30?CLEAR.concat(SHOW):CLEAR;
  w.exits=base.exits.map(e=>e.id==='park'?Object.assign({},e,{closed:'Film crew only, sorry.'}):e).concat([{id:'east',x:78,y:10,w:1,h:2,name:'Harbour Road',month:99,closed:'Film vehicles only.'},{id:'south',x:15,y:43,w:2,h:1,name:'Ring Road',month:99,closed:"The road is closed. The guard has a list, and you're not on it."}]);
  w.things=f.things.concat([t('film-permit',75,8),t('barrier',78,10,{w:1,h:2,v:true,exit:'east',month:99}),t('barrier',15,43,{w:2,h:1,v:false,exit:'south',month:99})]);
  w.people=people(d,night);
  w.areas=[{id:'the-set',name:'The Set',x:24,y:14,w:33,h:5}].concat(base.areas.map(a=>a.id==='loading'?Object.assign({},a,{name:'Crew Base'}):a));
  w.B=d===1?base.B:base.B.concat([TENT()]);
  const hide=d===1?['gate','ladys-room','garden-corner','props-table','camera','soldiers-bench','catering','screen']:d>=30?['props-table','camera','soldiers-bench','trailer','trucks']:['screen'];
  w.spots=base.spots.filter(q=>q.id!=='garden-gate').concat(SPOTS.filter(q=>!hide.includes(q.id)),d===28?[MOTHER]:[],d>=30&&night?seatSpots:[]);
  w.alive=Object.assign({},base.alive,{lamps:lamp(base.alive.lamps,gone),benches:lamp(base.alive.benches,gone)})}
 if(window.Town&&Town.place===PL.id&&Town.use)Town.use(PL);return true};
const MOTHER={id:'mother-stool',name:"Daniel's mother",label:'Talk',x:51.5,y:24,w:2,h:2,act:()=>UI.say("Daniel's mother",'I brought my own chair. Go on, my girl. I am watching.','mother','')};
const TENT=()=>({id:'tent',job:window.FilmJobs?FilmJobs.job('building','tent'):null,name:'Costumes',kind:'filmtent',x:64,y:30,w:6,h:4,dx:67,dy:34,place:PL.id,wall:'#e8dcc0',band:'#8e1c22',roof:'#ece6d8',open:1,npc:who('poon'),who:'Mrs Poon',voice:'poon',say:['Come in, come in! Mind the robes.','Stand still. Arms up. Good.']});

// looked at before the square is loaded and on every frame, so a new day or the evening changes it at once
const load=Places.load;Places.load=function(id){if(id===PL.id)FilmSet.apply();return load.apply(Places,arguments)};
// at home in the morning she already has an arrow to the tent or the set: the square must be today's before she gets there
const holder=Places.holder;Places.holder=function(){FilmSet.apply();return holder.apply(Places,arguments)};
// day 30, evening: near the seats the view moves up a little, so the screen is in the picture
let lift=0,side=0;const cam=World.camera;World.camera=function(sc,P){const v=cam.apply(World,arguments);if(sc!=='out'||!P||!window.Town||Town.place!==PL.id)return v;
 let want=0,ws=0;const y=P.y/T,x=P.x/T,k=FilmSet.state();if(k==='30n'&&y>=22&&y<30&&x>43&&x<66){const near=Math.min(1,(y-21)/3,(x-43)/4);want=70*near;ws=Math.max(-72,Math.min(72,(58-x)*T))*near}
 else if(k!=='none'&&x>26&&x<58&&y>16.9&&y<23)want=y<19?30:30*(23-y)/4;// and by the gate, so its whole roof shows
 const q=View.still()?1:.08;lift+=(want-lift)*q;side+=(ws-side)*q;return[Math.max(0,Math.min(PL.W*T-View.UW,Math.round(v[0]+side))),Math.max(0,Math.round(v[1]-lift))]};
const draw=World.draw;World.draw=function(c,op){if(op&&op.scene==='out'&&window.Town&&Town.place===PL.id){FilmSet.apply();FilmSet.P=op.P;
  if(FilmSet.over&&FilmSet.state()!=='none'){const over=op.over;op=Object.assign({},op,{over(cc){FilmSet.over(cc,op.t||performance.now()/1000,op.dark);View.world(cc);if(over)over(cc)}})}}
 return draw.call(World,c,op)};
})();
