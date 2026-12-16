/* EnglishTown: things in the world, drawn by code in 3/4 view (top face, front face, shadow).
   Each prop is a sprite slot: if assets/world/art.js lists 'prop-<id>', that picture is drawn instead.
   A placed prop is {p:'<id>', x, y} in tiles: (x, y) is the top-left tile of its footprint, the tiles it
   stands on and that block her. The picture rises above the footprint, so she can walk behind it.
   Drawing origin = bottom-left corner of the footprint, in screen pixels (32 px per tile).
   Light comes from the upper left; shadows fall right and down.
   Plain script, registers window.Props. Needs js/core/view.js. */
(function(){
'use strict';
const Pix=window.Pix,View=window.View,r=Pix.r,o=Pix.o,K=Pix.K,sh=Pix.shade,TS=32;
const Props={defs:{}};window.Props=Props;
// fw, fh: footprint in tiles. solid:false lets her walk over it (rugs, mats). flat:true draws it on the floor layer.
function def(id,d){d.id=id;d.fw=d.fw||1;d.fh=d.fh||1;if(d.solid==null)d.solid=true;Props.defs[id]=d}
Props.def=def;

/* ---------- placing and drawing ---------- */
Props.foot=o=>{const d=Props.defs[o.p]||{};return[o.w||d.fw||1,o.h||d.fh||1]};
// Queue a placed prop for feet sorting (or draw it now when it lies flat on the floor).
Props.place=function(c,o,t){const d=Props.defs[o.p];if(!d)return;const[fw,fh]=Props.foot(o),T=16,ux=o.x*T,uy=(o.y+fh)*T,fy=uy+(o.dy||0);
 const slot='prop-'+o.p+(o.v?'-'+o.v:''),im=!o.code&&View.art(slot),on=!o.code&&o.on&&View.art('prop-'+o.on);// o.code: always the code drawing (rooms at the old big size)
 // Standing on another thing (a lamp on a table): with that thing's picture, sit on its top edge.
 const lift=on?Math.max(0,on.naturalHeight-4)/2:(o.lift||0)/2;
 const draw=cc=>{if(o.double&&im){doubleBed(cc,im,ux+fw*T/2,uy-lift);return}if(im&&View.slot(cc,slot,ux+fw*T/2,uy-lift)){if(o.decor&&d.decor){View.at(cc,ux+fw*T/2,uy-lift);d.decor(cc,o,im)}return}View.at(cc,ux,uy-lift);d.draw(cc,fw*TS,fh*TS,o,t)};
 // With a picture, the shadow is as wide as the picture, not the whole footprint.
 // With js/core/shadow.js, a picture's shadow is its own outline, flattened and leaning right (plus a small contact oval for trees and bushes).
 const own=im&&!o.double&&!d.flat&&window.Shadow?cc=>{if(d.oval){const w=im.naturalWidth;View.at(cc,ux+fw*T/2,uy);View.oval(cc,2,-2,Math.round(w*d.oval*.6),Math.max(3,Math.round(w*d.oval*.18)),.24)}Shadow.slot(cc,im,ux+fw*T/2,uy-lift)}:null;
 const shadow=(d.shadow===false||o.mount)?null:own?own:(im&&d.oval)?cc=>{const w=im.naturalWidth;View.at(cc,ux+fw*T/2,uy);View.oval(cc,4,-3,Math.round(w*d.oval),Math.max(4,Math.round(w*d.oval*.3)),.3)}:im?cc=>{const a=Props.artFoot(o,im);View.at(cc,ux+fw*T/2,uy);boxShadow(cc,a[0],a[1],o,-a[0]/2)}:cc=>{View.at(cc,ux,uy);(d.shadow||boxShadow)(cc,fw*TS,fh*TS,o)};
 if(d.flat){if(shadow)shadow(c);draw(c);return}View.queue(fy,draw,shadow)};
Props.light=function(c,o,t,dark){const d=Props.defs[o.p];if(!d||!d.light)return;const[fw,fh]=Props.foot(o);View.at(c,o.x*16,(o.y+fh)*16);d.light(c,fw*TS,fh*TS,o,t,dark)};
/* A double bed made from the single bed picture: its left and right sides with a wider middle, and two pillows.
   Props.sleepers = ['her','him'] tucks those two in: heads on the pillows, the blanket drawn back over them. */
const DBL=56;let dbl=null,dblSrc=null;
function doubleCanvas(im){if(dbl&&dblSrc===im)return dbl;const w=im.naturalWidth,h=im.naturalHeight,half=Math.floor(w/2),mid=DBL-2*half,k=document.createElement('canvas');k.width=DBL;k.height=h;const x=k.getContext('2d');x.imageSmoothingEnabled=false;
 x.drawImage(im,0,0,half,h,0,0,half,h);x.drawImage(im,w-half,0,half,h,DBL-half,0,half,h);for(let i=0;i<mid;i+=Math.min(mid-i,w-16)){const n=Math.min(mid-i,w-16);x.drawImage(im,8,0,n,h,half+i,0,n,h)}
 // the gap between the two pillows
 x.fillStyle='rgba(60,70,110,.55)';x.fillRect(DBL/2-1,9,2,10);dbl=k;dblSrc=im;return k}
function doubleBed(c,im,cx,by){const k=doubleCanvas(im),h=k.height;View.at(c,cx,by);c.drawImage(k,-DBL/2,-h);
 const who=Props.sleepers;if(!who||!who.length)return;
 who.forEach((w,i)=>{const s=View.img('assets/characters/char-'+w+'-talk.png');if(!s)return;const hx=(i?1:-1)*12;c.drawImage(s,10,0,28,25,hx-14,-h-4,28,25)});
 c.drawImage(k,0,21,DBL,h-21,-DBL/2,-h+21,DBL,h-21)}
function boxShadow(c,w,h,o,x0){x0=x0||0;c.fillStyle=View.SH+'.2)';c.fillRect(x0+5,-h+6,w,h-2);c.fillStyle=View.SH+'.1)';c.fillRect(x0+w,-h+10,6,h-4)}
// The floor a picture covers, in screen pixels [width, depth]. Sizes come from the picture itself (bottom-centre anchor),
// so the art thread can resize pictures without code changes. Depth: about half the width, never more than the footprint.
Props.artFoot=function(o,im){const dd=Props.defs[o.p]||{};if(dd.trunk)return dd.trunk;const[fw,fh]=Props.foot(o),w=o.double?DBL:im.naturalWidth,flat=(Props.defs[o.p]||{}).flat;return[w,flat?im.naturalHeight:Math.max(8,Math.min(fh*TS,Math.round(w*.5)))]};

/* ---------- leaves (trees, bushes, plants) ----------
   A clump is many small leaf shapes, not one round blob: dark underneath, light on the upper left. */
const GREEN=['#1f4a33','#2e6b45','#3f8a52','#5aa95e','#86c96a'];
function clump(c,cx,cy,rad,seed,pal){pal=pal||GREEN;const n=Math.floor(rad*rad/9)+6;
 Pix.ellipse(c,cx+2,cy+3,rad,Math.floor(rad*.85),pal[0]);
 for(let i=0;i<n;i++){const a=Pix.hash(i,seed,1)*Math.PI*2,d=Math.sqrt(Pix.hash(i,seed,2))*rad*.85,x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d*.85;
  const lit=(cx-x)+(cy-y)*1.2;const col=lit>rad*.35?pal[4]:lit>-rad*.1?pal[3]:lit>-rad*.6?pal[2]:pal[1];leafBit(c,x|0,y|0,col,Pix.hash(i,seed,3))}}
function leafBit(c,x,y,col,h){// a 5x4 leaf with a darker tip, pointing one of four ways
 c.fillStyle=col;if(h<.25){c.fillRect(x-2,y-1,4,2);c.fillRect(x-1,y-2,3,4)}else if(h<.5){c.fillRect(x-1,y-2,2,5);c.fillRect(x-2,y-1,4,3)}else if(h<.75){c.fillRect(x-2,y-1,5,3);c.fillRect(x-1,y-2,2,1)}else{c.fillRect(x-1,y-1,3,3);c.fillRect(x,y-2,1,5)}}
// One long pointed leaf, for potted plants: base (x,y), angle in radians (0 = up), length, width.
function leaf(c,x,y,ang,len,wid,col,rib){const s=Math.sin(ang),co=-Math.cos(ang);for(let t=0;t<=len;t++){const hw=Math.max(0,Math.sin(Math.PI*Math.min(1,t/len*1.05))*wid*(1-t/len*.35));
  const px=x+s*t,py=y+co*t;for(let k=-hw;k<=hw;k+=.7){c.fillStyle=Math.abs(k)<.8&&t>2&&t<len-2?rib:(k*co+0<0?col:sh(col,-.12));c.fillRect(Math.round(px+co*k*-1*0+(-co)*0+k*Math.cos(ang)),Math.round(py+k*Math.sin(ang)),1,1)}}}

/* ================= street ================= */
def('tree',{oval:.36,trunk:[20,12],draw(c,w,h,o){const s=(o.x*7+o.y*3)%5;// trunk on its tile, crown about 3x3 tiles above
  r(c,10,-30,12,30,K);r(c,11,-30,10,29,'#6b4430');r(c,11,-30,3,29,'#86583c');r(c,18,-30,3,29,'#523224');r(c,8,-4,16,3,'#523224');
  clump(c,16,-62,30,o.x*31+o.y,GREEN);clump(c,0,-48,17,o.x+5,GREEN);clump(c,32,-46,17,o.y+9,GREEN);clump(c,14,-86,18,o.x*3+s,GREEN)},
 shadow(c){View.oval(c,30,-4,34,9,.32)},light:null});
def('bush',{oval:.45,draw(c,w,h,o){clump(c,16,-12,15,o.x*5+o.y,GREEN);const f=['#ea5c5b','#faeb66','#f3f5f6'][(o.x+o.y)%3];for(let i=0;i<5;i++){const x=6+Pix.hash(i,o.x,4)*20|0,y=-20+Pix.hash(i,o.y,5)*12|0;r(c,x,y,2,2,f);r(c,x,y,1,1,'#fff8')}},
 shadow(c){View.oval(c,20,-3,18,6,.3)}});
def('flowers',{solid:false,draw(c,w,h,o){const cols=['#ea5c5b','#faeb66','#f3f5f6','#c68366','#85aacc'];for(let i=0;i<9;i++){const x=3+Pix.hash(i,o.x,6)*(w-6)|0,y=-4-Pix.hash(i,o.y,7)*(h-8)|0;
  r(c,x,y-4,1,5,'#3f8a52');r(c,x-1,y-2,1,2,'#5aa95e');const col=cols[(i+o.x)%cols.length];r(c,x-1,y-6,3,3,col);r(c,x,y-7,1,1,col);r(c,x,y-5,1,1,'#f1d413')}},shadow:false});
def('planter',{fw:2,oval:.45,draw(c,w,h,o){Pix.box(c,2,-20,w-4,6,14,'#7a4a2e','#9a6040');r(c,3,-19,w-6,4,'#4a2e22');
  const cols=['#ea5c5b','#faeb66','#f3f5f6','#e87820'];for(let i=0;i<10;i++){const x=6+i*5+(i%2),col=cols[(i+o.x)%4];r(c,x,-28,1,9,'#3f8a52');r(c,x-2,-24,2,2,'#5aa95e');r(c,x-1,-31,3,3,col);r(c,x,-30,1,1,'#fff6')}}});
def('street-lamp',{draw(c){r(c,14,-62,4,62,K);r(c,15,-62,2,61,'#424532');r(c,10,-3,12,3,K);r(c,11,-3,10,2,'#5f5146');
  o(c,9,-76,14,14,'#faeb66');r(c,10,-75,12,3,'#fff4c0');r(c,8,-79,16,4,K);r(c,9,-78,14,2,'#424532');r(c,13,-82,6,4,K)},
 shadow(c){View.oval(c,22,-2,10,3,.3)},
 light(c,w,h,o,t,dark){View.glow(c,16,-69,dark?70:34,'255,220,150',dark?.42:.12);if(dark)View.glow(c,16,-2,40,'255,210,140',.2)}});
def('bench',{fw:2,draw(c,w){// seat seen from above and in front, backrest behind it
  r(c,6,-34,w-12,14,K);r(c,7,-33,w-14,12,'#a86a3e');r(c,7,-29,w-14,1,'#7a4a2e');r(c,7,-25,w-14,1,'#7a4a2e');
  Pix.box(c,4,-20,w-8,8,6,'#c08050','#8a5432');r(c,8,-6,3,6,K);r(c,w-11,-6,3,6,K);r(c,8,-20,2,14,'#424532');r(c,w-10,-20,2,14,'#424532')}});
def('mailbox',{draw(c){r(c,13,-12,6,12,K);r(c,14,-12,4,11,'#424532');Pix.box(c,6,-34,20,6,18,'#ea5c5b','#b2191b');r(c,10,-24,12,2,K);r(c,9,-17,14,1,'#861f21')}});
def('bin',{draw(c){Pix.box(c,8,-24,16,5,19,'#6f7374','#3a704f');r(c,11,-15,10,1,'#2e5a40');r(c,11,-11,10,1,'#2e5a40')}});
def('fence',{solid:true,draw(c,w,h,o){// white pickets along the tile row, rails in front
  for(let x=2;x<w;x+=8){r(c,x,-26,6,24,K);r(c,x+1,-25,4,22,'#f3f5f6');r(c,x+1,-25,1,22,'#fff');r(c,x+4,-25,1,22,'#ccd1d7');r(c,x+2,-27,2,1,K)}
  r(c,0,-20,w,3,K);r(c,0,-19,w,1,'#e0e3e6');r(c,0,-10,w,3,K);r(c,0,-9,w,1,'#e0e3e6')},shadow(c,w){c.fillStyle='rgba(28,18,40,.18)';c.fillRect(4,-3,w,4)}});
def('sign-stop',{draw(c){r(c,14,-56,4,56,K);r(c,15,-56,2,55,'#8c8f92');o(c,4,-72,24,18,'#3a704f');r(c,5,-71,22,2,'#67bb92');View.label(c,'BUS',16,-62,12,'#fff')},shadow(c){View.oval(c,20,-2,8,3,.3)}});
def('hydrant',{draw(c){Pix.box(c,10,-22,12,4,16,'#ea5c5b','#b2191b');r(c,7,-14,18,4,K);r(c,8,-13,16,2,'#ce2e32')}});
// Vehicles: seen from above and the side, so the roof is a lit top face, and the side carries the windows.
def('bus',{fw:3,draw(c,w){const L=w+8,x=-4,RF=18;// roof (top face, lit) above the side (front face); the front end wraps round on the right
  r(c,x,-58,L,52,K);
  r(c,x+1,-57,L-2,RF,'#eef5ef');r(c,x+1,-57,L-2,2,'#ffffff');r(c,x+1,-57+RF-2,L-2,2,'#b8cbbd');// roof
  Pix.box(c,x+14,-55,22,4,4,'#ccd1d7','#8c8f92');Pix.box(c,x+L-46,-55,14,4,3,'#ccd1d7','#8c8f92');r(c,x+48,-53,20,8,'#d8e4da');r(c,x+49,-52,18,2,'#ffffff');
  r(c,x+1,-39,L-2,31,'#f3efe2');r(c,x+1,-39,L-2,8,'#3a8a5f');r(c,x+1,-39,L-2,2,'#55aa78');r(c,x+1,-31,L-2,1,'#2e6b45');// side
  for(let i=0;i<4;i++){o(c,x+8+i*19,-30,15,11,'#5f86a8');r(c,x+9+i*19,-29,13,4,'#9fc4e0');r(c,x+9+i*19,-29,3,9,'#cfe7f7')}
  r(c,x+L-22,-39,1,31,K);o(c,x+L-21,-33,12,18,'#5f86a8');r(c,x+L-20,-32,10,6,'#9fc4e0');// door
  r(c,x+L-8,-55,7,48,'#d8d4c4');r(c,x+L-8,-48,7,18,'#5f86a8');r(c,x+L-7,-47,5,6,'#cfe7f7');r(c,x+L-4,-14,3,3,'#faeb66');// front end, turned a little to us
  r(c,x+1,-12,L-2,3,'#c9c2b0');r(c,x+1,-9,L-2,2,'#8c8a80');
  for(const wx of[x+16,x+L-26]){r(c,wx-9,-13,18,5,K);Pix.disc(c,wx,-6,7,K);Pix.disc(c,wx,-6,4,'#6f7374');r(c,wx-1,-7,2,2,'#ccd1d7')}},
 shadow(c,w){c.fillStyle='rgba(28,18,40,.28)';c.fillRect(4,-8,w+10,10);c.fillStyle='rgba(28,18,40,.14)';c.fillRect(w+6,-30,6,24)}});
def('car',{fw:2,draw(c,w){r(c,0,-34,w,30,K);r(c,1,-33,w-2,8,'#ea5c5b');r(c,1,-25,w-2,16,'#b2191b');r(c,1,-25,w-2,1,'#d84040');
  r(c,12,-46,w-24,14,K);r(c,13,-45,w-26,7,'#f0a0a0');r(c,13,-45,w-26,2,'#ffd0d0');r(c,13,-38,w-26,6,'#5f86a8');r(c,14,-37,8,3,'#cfe7f7');r(c,w/2,-38,1,6,K);// roof and windows
  r(c,1,-12,w-2,3,'#861f21');r(c,w-4,-24,3,4,'#faeb66');r(c,1,-24,2,4,'#ea5c5b');for(const wx of[13,w-13]){r(c,wx-7,-12,14,4,K);Pix.disc(c,wx,-5,6,K);Pix.disc(c,wx,-5,3,'#8c8f92')}},
 shadow(c,w){c.fillStyle='rgba(28,18,40,.28)';c.fillRect(3,-6,w+6,8)}});
def('ferry',{fw:4,shadow:false,draw(c,w,h,o,t){const b=Math.round(Math.sin((t||0)*1.5)*1);
  r(c,0,-34+b,w,18,K);r(c,1,-33+b,w-2,6,'#f3f5f6');r(c,1,-27+b,w-2,10,'#e0e3e6');r(c,1,-19+b,w-2,2,'#3a8a5f');
  r(c,14,-52+b,w-28,20,K);r(c,15,-51+b,w-30,5,'#ffffff');r(c,15,-46+b,w-30,13,'#3a8a5f');for(let x=20;x<w-20;x+=10)r(c,x,-44+b,6,6,'#cfe7f7');
  r(c,w-26,-62+b,6,12,K);r(c,w-25,-61+b,4,4,'#ea5c5b');r(c,-4,-16+b,w+8,2,'#ffffff55')}});
def('pond',{fw:3,fh:2,flat:true,shadow:false,draw(c,w,h,o,t){Pix.ellipse(c,w/2,-h/2,w/2,h/2-2,'#7a6a52');Pix.ellipse(c,w/2,-h/2+1,w/2-3,h/2-5,'#2f6cb8');Pix.ellipse(c,w/2,-h/2+3,w/2-6,h/2-9,'#488dde');
  const s=(t||0);for(let i=0;i<3;i++){const x=16+i*22+Math.round(Math.sin(s+i)*2);r(c,x,-h/2-4+i*5,8,1,'#a9d4f5')}Pix.ellipse(c,w-26,-h/2+6,6,3,'#3f8a52');r(c,w-27,-h/2+4,2,2,'#ea5c5b')}});

/* ================= rooms ================= */
const WOOD={top:'#b07a50',front:'#8a5a36',dark:'#5e3a24',light:'#c89060'};
def('bed',{fw:3,fh:5,draw(c,w,h){// headboard at the back wall, quilt down to the footboard
  r(c,2,-h-14,w-4,26,K);r(c,3,-h-13,w-6,24,WOOD.front);r(c,3,-h-13,w-6,5,WOOD.light);for(let x=12;x<w-8;x+=12)r(c,x,-h-6,2,16,WOOD.dark);
  r(c,4,-h+10,w-8,h-24,K);r(c,5,-h+11,w-10,h-26,'#f3f5f6');// sheet
  o(c,14,-h+16,w-28,18,'#ffffff');r(c,15,-h+30,w-30,3,'#ccd1d7');// pillow
  r(c,5,-h+44,w-10,h-58,'#638ab1');r(c,5,-h+44,w-10,4,'#85aacc');r(c,w-14,-h+48,9,h-62,'#3d6895');// quilt
  for(let y=-h+56;y<-24;y+=14)for(let x=16;x<w-16;x+=18)r(c,x,y,2,2,'#e0e3e6');
  Pix.box(c,2,-18,w-4,4,14,WOOD.light,WOOD.front)}});
def('bedside-table',{draw(c){Pix.box(c,3,-30,26,8,22,WOOD.light,WOOD.front);r(c,8,-16,16,1,WOOD.dark);r(c,14,-14,4,2,'#e8bc42')}});
// A table lamp: placed on the bedside table's tile with lift 32 (px) so it stands on the top.
def('lamp',{solid:false,shadow:false,draw(c){r(c,14,-14,4,12,'#5f5146');r(c,10,-2,12,2,'#5f5146');Pix.box(c,7,-27,18,4,12,'#fff4c0','#faeb66');r(c,8,-19,16,2,'#e8bc42')},
 light(c,w,h,o,t,dark){const ly=-(o.lift||0)-20;View.glow(c,16,ly,dark?90:60,'255,214,150',dark?.36:.15)}});
def('wardrobe',{fw:3,draw(c,w){const H=128,x=2,W=w-4;// stands 4 tiles tall on its one-tile footprint
  r(c,x,-H,W,H-2,K);r(c,x+1,-H+1,W-2,8,WOOD.light);r(c,x+1,-H+9,W-2,1,WOOD.dark);
  r(c,x+1,-H+10,W-2,H-14,WOOD.front);for(const dx of[4,W/2+1]){o(c,x+dx,-H+14,W/2-6,H-30,'#9a6640');r(c,x+dx+3,-H+18,W/2-12,40,'#a87048');r(c,x+dx+3,-H+64,W/2-12,40,'#a87048');r(c,x+dx+1,-H+15,1,H-33,WOOD.light)}
  r(c,x+W/2-4,-H+60,2,12,'#e8bc42');r(c,x+W/2+2,-H+60,2,12,'#e8bc42');r(c,x+1,-14,W-2,8,WOOD.dark);r(c,x+4,-6,6,6,K);r(c,x+W-10,-6,6,6,K);
  r(c,x+W/2-14,-H-6,28,6,K);r(c,x+W/2-13,-H-5,26,5,'#e8a0b4')},// a hat box on top
 shadow(c,w){c.fillStyle='rgba(28,18,40,.22)';c.fillRect(8,-8,w,10);c.fillRect(w-2,-100,8,94)}});
def('makeup-desk',{fw:2.5,draw(c,w){// desk with drawers, a round mirror on the wall above, bottles and a lipstick on top
  o(c,10,-96,w-20,40,'#e5d3b7');Pix.ellipse(c,w/2,-76,w/2-16,16,K);Pix.ellipse(c,w/2,-76,w/2-18,14,'#cfe7f7');r(c,w/2-14,-86,6,10,'#ffffff');r(c,w/2-10,-88,3,4,'#ffffff');
  for(let i=0;i<6;i++){Pix.disc(c,14+i*((w-28)/5),-96,2,'#faeb66')}
  Pix.box(c,2,-40,w-4,10,26,'#e8d4c4','#d6b8a8');r(c,6,-22,w/2-8,10,'#c9a898');r(c,w/2+2,-22,w/2-8,10,'#c9a898');r(c,w/4-2,-18,6,2,'#e8bc42');r(c,w*3/4-4,-18,6,2,'#e8bc42');
  r(c,4,-4,4,4,K);r(c,w-8,-4,4,4,K);
  o(c,10,-46,6,9,'#ea5c5b');r(c,11,-49,4,3,'#f1d413');o(c,20,-44,5,7,'#85aacc');r(c,30,-45,4,8,K);r(c,31,-44,2,6,'#ce2e32');r(c,31,-47,2,3,'#e8bc42');
  o(c,w-22,-46,12,9,'#f3c9d6');r(c,w-20,-44,8,2,'#fff')},
 shadow(c,w){c.fillStyle='rgba(28,18,40,.2)';c.fillRect(8,-6,w,8)}});
def('stool',{draw(c){Pix.ellipse(c,16,-18,10,5,K);Pix.ellipse(c,16,-18,9,4,'#e8a0b4');r(c,9,-15,2,14,K);r(c,21,-15,2,14,K);r(c,15,-14,2,12,'#5e3a24')},shadow(c){View.oval(c,20,-2,12,4,.28)}});
def('hat-stand',{draw(c){// a tall pole with pegs and a round foot
  Pix.ellipse(c,16,-3,11,4,K);Pix.ellipse(c,16,-4,10,3,WOOD.front);r(c,14,-96,4,94,K);r(c,15,-96,2,92,WOOD.light);
  for(const[y,d]of[[-90,1],[-82,-1],[-70,1],[-62,-1]]){r(c,d>0?18:4,y,10,3,K);r(c,d>0?18:5,y+1,9,1,WOOD.light);r(c,d>0?26:4,y-2,3,3,K)}
  Pix.disc(c,16,-100,4,K);Pix.disc(c,16,-100,3,WOOD.light)},shadow(c){View.oval(c,22,-2,14,4,.28)}});
// Hooks by the door: a hall stand (back panel and a bench) with the hook rail on its panel.
// The rail is its own slot (prop-bag-hooks, a wall piece), so generated hooks sit on the code-drawn stand.
def('bag-hooks',{fw:2,mount:true,draw(c,w){r(c,2,-100,w-4,80,K);r(c,3,-99,w-6,78,WOOD.front);r(c,3,-99,w-6,5,WOOD.light);for(let x=12;x<w-6;x+=12)r(c,x,-92,1,70,WOOD.dark);
  const im=View.art('prop-bag-hooks');if(im)c.drawImage(im,Math.round(w/2-im.naturalWidth/2),-92);else{r(c,8,-88,w-16,8,K);r(c,9,-87,w-18,6,WOOD.light);for(let i=0;i<4;i++){const x=13+i*12;r(c,x,-82,2,8,'#e8bc42');r(c,x,-76,5,2,'#c0861a')}}
  Pix.box(c,0,-26,w,8,14,WOOD.light,WOOD.front);r(c,3,-6,4,6,K);r(c,w-7,-6,4,6,K)},shadow(c,w){c.fillStyle='rgba(28,18,40,.2)';c.fillRect(6,-8,w,9)}});
/* ---------- shop things for the new lesson rooms (code-drawn at real size: 1 px = 2.75 cm; pictures can replace them) ----------
   Each is drawn centred in its footprint, feet on the footprint's bottom edge. */
const cxOf=w=>Math.round(w/2);
const loaf=(c,x,y,col)=>{r(c,x,y,7,4,K);r(c,x+1,y+1,5,2,col||'#c8843c');r(c,x+1,y+1,5,1,sh(col||'#c8843c',.25));r(c,x+2,y+1,1,1,'#f3d98b');r(c,x+4,y+1,1,1,'#f3d98b')};
// Bakery: a deck oven, steel, two doors with the fire glowing and bread inside.
def('oven',{draw(c,w,h,o,t){const x=cxOf(w)-22;Pix.box(c,x,-58,44,6,52,'#b3b3ba','#8c8f92');r(c,x+3,-48,38,2,'#6f7374');
 for(const dy of[-44,-24]){r(c,x+4,dy,36,16,K);const g=.5+.5*Math.sin((t||0)*3+dy);r(c,x+5,dy+1,34,14,g>.5?'#f28c28':'#e86a20');r(c,x+5,dy+1,34,3,'#ffd27a');loaf(c,x+9,dy+9);loaf(c,x+19,dy+9,'#b8742c');loaf(c,x+29,dy+9);r(c,x+4,dy-2,36,2,'#5a5a60')}
 r(c,x+18,-6,8,2,'#5a5a60')},light(c,w,h,o,t,dark){View.glow(c,w/2,-30,dark?70:40,'255,170,90',dark?.35:.15)}});
// Bakery: a wooden rack of bread, four shelves of loaves and buns.
def('bread-rack',{draw(c,w){const x=cxOf(w)-17;r(c,x,-60,34,60,K);r(c,x+1,-59,32,58,'#6a4428');r(c,x+3,-57,28,54,'#3a2418');
 const cols=['#c8843c','#e0a858','#b8742c','#d89a4a'];for(let i=0;i<4;i++){const y=-55+i*14;r(c,x+2,y+10,30,2,WOOD.light);r(c,x+2,y+12,30,1,WOOD.dark);
  for(let k=0;k<3;k++){if(i===1&&k===1){r(c,x+5+k*9,y+6,9,3,K);r(c,x+6+k*9,y+6,7,2,'#e0a858')}else loaf(c,x+4+k*9,y+5,cols[(i+k)%4])}}}});
// Noodle shop: a stove with two big steaming pots.
def('noodle-stove',{draw(c,w,h,o,t){const x=cxOf(w)-22;Pix.box(c,x,-34,44,8,26,'#8c8f92','#6f7374');r(c,x+3,-20,38,2,'#5a5a60');r(c,x+6,-14,6,6,K);r(c,x+7,-13,4,4,'#3a3a40');r(c,x+32,-14,6,6,K);r(c,x+33,-13,4,4,'#3a3a40');
 for(const px of[x+4,x+24]){r(c,px,-46,16,14,K);r(c,px+1,-45,14,12,'#ccd1d7');r(c,px+1,-45,4,12,'#e8ecef');r(c,px+1,-36,14,3,'#b3b3ba');r(c,px-1,-44,2,3,K);r(c,px+15,-44,2,3,K);r(c,px+1,-46,14,2,'#f3efe2');
  // steam: whole-pixel puffs rising and fading
  for(let i=0;i<3;i++){const ph=(((t||0)*.6)+i/3+px*.01)%1,sy=-50-ph*22,sx=px+6+Math.round(Math.sin(ph*6+i)*3);c.globalAlpha=(1-ph)*.7;r(c,sx,sy,4,3,'#ffffff');r(c,sx+1,sy-1,2,1,'#ffffff');c.globalAlpha=1}}}});
// Tailor: a sewing machine on its little table.
def('sewing',{draw(c,w){const x=cxOf(w)-15;Pix.box(c,x,-30,30,8,18,WOOD.top,WOOD.front);r(c,x+3,-12,3,12,K);r(c,x+24,-12,3,12,K);
 r(c,x+5,-44,20,15,K);r(c,x+6,-43,18,13,'#f3f5f6');r(c,x+6,-43,18,3,'#ffffff');r(c,x+6,-38,6,8,'#2b2b2b');r(c,x+20,-38,3,8,'#2b2b2b');r(c,x+21,-31,1,3,'#b3b3ba');
 r(c,x+8,-41,2,2,'#ce2e32');r(c,x+2,-28,10,3,'#b0527a')}});
// Tailor: rolls of cloth standing in a wooden box.
def('cloth',{draw(c,w){const x=cxOf(w)-18,cols=['#b0527a','#3d6895','#faeb66','#67bb92','#ea5c5b','#f3f5f6'];
 cols.forEach((col,i)=>{const rx=x+2+i*5,top=-44+(i%3)*4;r(c,rx,top,6,30-((i%3)*4)+14,K);r(c,rx+1,top+1,4,42-((i%3)*4),col);r(c,rx+1,top+1,1,42-((i%3)*4),sh(col,.3));Pix.ellipse(c,rx+3,top+1,2,1,sh(col,-.2))});
 Pix.box(c,x,-16,36,4,14,WOOD.top,WOOD.front)}});
// Tailor: a dress form on a stand, half a dress pinned on it.
def('dress-form',{draw(c,w){const x=cxOf(w);r(c,x-1,-18,3,16,K);Pix.ellipse(c,x,-2,7,2,K);Pix.ellipse(c,x,-2,6,1,'#6f7374');
 r(c,x-8,-50,16,32,K);r(c,x-7,-49,14,30,'#e8d8c0');r(c,x-7,-49,4,30,'#f3e8d8');r(c,x-3,-53,6,4,K);r(c,x-2,-52,4,3,'#c8b896');
 r(c,x-7,-38,14,19,'#b0527a');r(c,x-7,-38,14,2,sh('#b0527a',.3));r(c,x-5,-34,1,1,'#faeb66');r(c,x+3,-28,1,1,'#faeb66')}});
// Barber: a big chair, red seat, chrome foot.
def('barber-chair',{draw(c,w){const x=cxOf(w)-12;Pix.ellipse(c,x+12,-2,9,2,K);Pix.ellipse(c,x+12,-2,8,1,'#b3b3ba');r(c,x+10,-12,4,10,K);r(c,x+11,-12,2,10,'#ccd1d7');
 r(c,x+2,-40,20,18,K);r(c,x+3,-39,18,16,'#a3202c');r(c,x+3,-39,18,3,'#ce2e32');r(c,x,-24,24,10,K);r(c,x+1,-23,22,8,'#ce2e32');r(c,x+1,-23,22,2,'#ea5c5b');
 r(c,x-2,-28,4,3,K);r(c,x+22,-28,4,3,K);r(c,x+7,-14,10,3,K)}});
// Farm: sacks of rice, a basket of eggs, a crate of vegetables.
def('sacks',{draw(c,w){const x=cxOf(w)-18;for(const[sx,sy,col]of[[0,0,'#d8c49c'],[16,0,'#c8b48a'],[8,-12,'#e0cfa8']]){r(c,x+sx+1,-22+sy,16,20,K);r(c,x+sx+2,-21+sy,14,18,col);r(c,x+sx+2,-21+sy,4,18,sh(col,.2));r(c,x+sx+6,-24+sy,6,3,K);r(c,x+sx+7,-23+sy,4,2,col);r(c,x+sx+5,-14+sy,8,1,sh(col,-.25))}}});
def('veg-crate',{draw(c,w){const x=cxOf(w)-16;Pix.box(c,x,-20,32,6,14,WOOD.top,WOOD.front);r(c,x+2,-12,28,1,WOOD.dark);
 const v=[['#3f8a52',3],['#e87820',3],['#ce2e32',3],['#67bb92',3],['#faeb66',3]];v.forEach(([col],i)=>{Pix.disc(c,x+5+i*5.5,-22,3,K);Pix.disc(c,x+5+i*5.5,-22,2,col)});
 Pix.ellipse(c,x+16,-27,4,3,K);Pix.ellipse(c,x+16,-27,3,2,'#f3f5f6')}});
/* ---------- the café, dressed up (brick, lamps, flowers, round tables): all code-drawn at real size ---------- */
const ROSE=(c,x,y)=>{r(c,x,y,3,3,K);r(c,x,y,2,2,'#e8384a');r(c,x+1,y,1,1,'#f37a86')};
// A round café table with a cloth and a vase of red roses.
def('cafe-table',{draw(c,w){const x=cxOf(w);Pix.ellipse(c,x,-1,8,2,K);Pix.ellipse(c,x,-1,7,1,WOOD.dark);r(c,x-2,-16,4,15,K);r(c,x-1,-16,2,15,WOOD.front);
 Pix.ellipse(c,x,-26,14,6,K);Pix.ellipse(c,x,-26,13,5,'#f6e6ea');r(c,x-14,-26,28,9,K);r(c,x-13,-26,26,8,'#f0d4dc');r(c,x-13,-26,26,2,'#f6e6ea');
 for(let i=-13;i<13;i+=4){r(c,x+i,-18,3,1,'#f0d4dc');r(c,x+i+1,-17,2,1,K)}Pix.ellipse(c,x,-26,10,4,'#fbf2f4');
 r(c,x-3,-36,6,9,K);r(c,x-2,-35,4,8,'#cfe7f7');r(c,x-2,-35,1,8,'#ffffff');r(c,x-1,-41,1,6,'#3f8a52');r(c,x+1,-40,1,5,'#3f8a52');ROSE(c,x-4,-44);ROSE(c,x,-46);ROSE(c,x+2,-42);ROSE(c,x-2,-41)}});
// A tall stool with a red cushion.
def('bar-stool',{draw(c,w){const x=cxOf(w);for(const lx of[-5,4])r(c,x+lx,-16,2,16,K);r(c,x-4,-16,1,15,WOOD.front);r(c,x+5,-16,1,15,WOOD.front);r(c,x-5,-7,11,1,WOOD.dark);
 Pix.ellipse(c,x,-19,8,4,K);r(c,x-8,-19,17,4,K);r(c,x-7,-19,15,3,'#a3202c');Pix.ellipse(c,x,-20,7,3,'#ce2e32');r(c,x-4,-22,4,1,'#ea5c5b')}});
// Roses in a glass vase, small enough to stand on the counter.
def('vase',{solid:false,shadow:false,draw(c,w){const x=cxOf(w);r(c,x-3,-9,7,9,K);r(c,x-2,-8,5,8,'#cfe7f7');r(c,x-2,-8,1,8,'#ffffff');for(const dx of[-2,0,2])r(c,x+dx,-14,1,6,'#3f8a52');
 r(c,x-6,-13,2,2,'#3f8a52');r(c,x+4,-12,2,2,'#3f8a52');ROSE(c,x-5,-17);ROSE(c,x-1,-19);ROSE(c,x+2,-16);ROSE(c,x-2,-15)}});
// A red runner laid over the counter and hanging down its front, with a gold hem.
def('runner',{solid:false,shadow:false,draw(c,w){const x=cxOf(w)-8;r(c,x,-34,16,30,K);r(c,x+1,-33,14,28,'#ce2e32');r(c,x+1,-33,14,3,'#ea5c5b');r(c,x+1,-8,14,2,'#f1c232');
 for(let i=0;i<4;i++)r(c,x+2+i*4,-6,2,2,'#f1c232');r(c,x+5,-22,6,1,'#a3202c')}});
// The welcome rug at the café door: red, a gold border, a cup in the middle.
def('cafe-rug',{solid:false,flat:true,shadow:false,draw(c,w,h){r(c,0,-h,w,h,K);r(c,1,-h+1,w-2,h-2,'#b8323a');r(c,3,-h+3,w-6,h-6,'#f1c232');r(c,4,-h+4,w-8,h-8,'#b8323a');
 const cx=Math.round(w/2),cy=Math.round(-h/2);r(c,cx-6,cy-3,10,7,'#fbf0d6');r(c,cx-5,cy-2,8,5,'#f3efe2');r(c,cx+4,cy-2,3,3,'#fbf0d6');r(c,cx+5,cy-1,1,1,'#b8323a');r(c,cx-7,cy+4,14,1,'#fbf0d6');
 r(c,cx-3,cy-6,1,2,'#fbf0d6');r(c,cx,cy-7,1,3,'#fbf0d6')}});
// A washing machine for the laundromat (no picture yet): real size, 60 cm wide, white with a round glass door.
def('washer',{draw(c,w){const x=Math.round(w/2-11);Pix.box(c,x,-36,22,6,30,'#f3f5f6','#dfe4e8');r(c,x+2,-29,18,3,'#ccd1d7');r(c,x+15,-29,3,2,'#67bb92');
 Pix.disc(c,x+11,-15,7,K);Pix.disc(c,x+11,-15,6,'#b3b3ba');Pix.disc(c,x+11,-15,4,'#85aacc');r(c,x+8,-18,2,2,'#cfe7f7')}});
// o.decor on a shoe rack (the shoe shop): pairs of shoes on its two shelves, on the picture's own shelf rows.
const SHOES=['#ce2e32','#2b2b2b','#3d6895','#f3f5f6','#c08a4e','#e8a0b4','#5e3a24','#67bb92'];
def('shoe-rack',{decor(c,o,im){const L=-Math.floor(im.naturalWidth/2),top=-im.naturalHeight;let k=(o.x*7|0);
 for(const row of[9,18])for(let x=L+4;x<L+im.naturalWidth-6;x+=7){const col=SHOES[k++%SHOES.length],y=top+row;
  for(const dx of[0,3]){r(c,x+dx,y,3,1,K);r(c,x+dx,y-2,2,2,K);r(c,x+dx,y-2,1,2,col);r(c,x+dx+1,y-1,2,1,col)}}},fw:2,draw(c,w){Pix.box(c,2,-30,w-4,6,24,WOOD.light,WOOD.front);r(c,4,-16,w-8,2,WOOD.dark);r(c,4,-8,w-8,2,WOOD.dark)}});
def('rug',{fw:6,fh:3,solid:false,flat:true,shadow:false,draw(c,w,h){r(c,0,-h,w,h,'#7f2a2a');r(c,2,-h+2,w-4,h-4,'#c0504a');r(c,8,-h+8,w-16,h-16,'#d97a6a');r(c,14,-h+14,w-28,h-28,'#e8a090');
  for(let x=6;x<w-6;x+=10){r(c,x,-h-2,2,2,'#f3e0c8');r(c,x,0,2,2,'#f3e0c8')}for(let x=20;x<w-20;x+=16)r(c,x,-h/2-1,6,2,'#c0504a')}});
def('mat',{fw:2,solid:false,flat:true,shadow:false,draw(c,w,h){r(c,6,-h+6,w-12,h-10,'#7f2a2a');r(c,8,-h+8,w-16,h-14,'#c0504a');for(let x=10;x<w-10;x+=4)r(c,x,-h+12,2,h-22,'#b04440')}});
def('plant-tall',{draw(c,w,h,o){// a pot with long pointed leaves fanning out of it
  const pal=['#2e6b45','#3f8a52','#5aa95e'];const fan=[[-1.1,30],[-.75,38],[-.4,44],[-.1,48],[.25,44],[.6,40],[.95,32],[-.25,34],[.45,30]];
  fan.forEach(([a,len],i)=>leaf(c,16,-22,a,len,4.2,pal[i%3],'#86c96a'));
  Pix.box(c,7,-24,18,4,20,'#d47b42','#b2591e');r(c,9,-23,14,2,'#5e3a24');r(c,8,-16,16,2,'#c86a30')},shadow(c){View.oval(c,22,-2,12,4,.3)}});
def('plant-small',{draw(c){const pal=['#2e6b45','#3f8a52','#5aa95e'];[[-.9,12],[-.4,15],[0,16],[.45,14],[.9,11]].forEach(([a,l],i)=>leaf(c,16,-12,a,l,2.6,pal[i%3],'#86c96a'));Pix.box(c,10,-13,12,3,11,'#d47b42','#b2591e')},shadow(c){View.oval(c,20,-2,8,3,.28)}});
def('desk',{fw:2,draw(c,w){Pix.box(c,2,-34,w-4,14,20,WOOD.light,WOOD.front);r(c,6,-6,3,6,K);r(c,w-9,-6,3,6,K);o(c,10,-40,14,9,'#f3f5f6');r(c,28,-38,8,6,'#ce2e32')}});
def('chair',{draw(c){r(c,8,-44,16,24,K);r(c,9,-43,14,22,WOOD.front);r(c,9,-43,14,3,WOOD.light);Pix.box(c,6,-22,20,6,6,'#ce2e32','#a02020');r(c,8,-10,2,10,K);r(c,22,-10,2,10,K)}});
// Shop furniture
def('counter',{fw:8,draw(c,w,h,o){const top=o.top||'#c08a4e',front=o.front||'#8a5a32';Pix.box(c,0,-40,w,12,28,top,front);for(let x=14;x<w-8;x+=28)r(c,x,-24,2,18,sh(front,-.2));r(c,1,-29,w-2,1,sh(top,.25))}});
def('register',{solid:false,draw(c){Pix.box(c,4,-20,24,8,12,'#6f7374','#3a3a40');o(c,8,-30,16,10,'#67bb92');r(c,10,-28,12,3,'#c8f0d8')},shadow:false});
def('coffee',{solid:false,shadow:false,draw(c){Pix.box(c,2,-40,28,6,32,'#b3b3ba','#6f7374');r(c,6,-26,20,10,'#2a1a12');r(c,10,-16,4,4,'#f3f5f6');r(c,18,-16,4,4,'#f3f5f6');r(c,8,-32,4,3,'#ea5c5b')}});
def('cakes',{solid:false,shadow:false,draw(c){Pix.box(c,2,-26,28,6,18,'#e0e3e6','#cfe7f7');r(c,6,-16,8,6,'#f3c9d6');r(c,6,-17,8,2,'#fff');r(c,18,-16,8,6,'#c68366');r(c,18,-17,8,2,'#faeb66')}});
def('shop-shelf',{fw:3,draw(c,w,h,ob){const items=ob.goods||['#ea5c5b','#faeb66','#e87820','#3a704f','#85aacc','#f3f5f6'];r(c,0,-112,w,108,K);r(c,1,-111,w-2,106,WOOD.front);r(c,1,-111,w-2,4,WOOD.light);
  for(let s=0;s<4;s++){const y=-104+s*25;r(c,3,y,w-6,20,'#4a2e22');r(c,3,y+18,w-6,3,WOOD.light);for(let i=0;i<Math.floor((w-10)/9);i++){const col=items[(i+s*2+Math.floor(ob.x))%items.length],hh=8+((i*7+s)%3)*3;o(c,6+i*9,y+18-hh,8,hh,col);r(c,7+i*9,y+19-hh,6,2,sh(col,.3))}}},
 shadow(c,w){c.fillStyle='rgba(28,18,40,.2)';c.fillRect(6,-6,w,8)}});
def('fridge',{fw:2,draw(c,w){r(c,2,-118,w-4,114,K);r(c,3,-117,w-6,8,'#e0e3e6');r(c,3,-109,w-6,104,'#cfe7f7');for(let y=-104;y<-10;y+=24){r(c,6,y,w-12,20,'#a9d4f5');for(let i=0;i<5;i++)r(c,9+i*10,y+8,7,11,['#f3f5f6','#faeb66','#ea5c5b','#e87820','#67bb92'][(i+y)&3])}}});
def('rack',{fw:3,draw(c,w,h,o){const cols=o.cols||['#ea5c5b','#faeb66','#3d6895','#3f8a52','#f3f5f6','#2a1a12','#e8a0b4'];
  r(c,4,-90,3,88,K);r(c,w-7,-90,3,88,K);r(c,4,-90,w-8,3,K);r(c,5,-89,w-10,1,'#b3b3ba');
  for(let i=0;i<7;i++){const x=10+i*12,col=cols[i%cols.length];r(c,x+4,-88,1,4,K);r(c,x,-84,10,30+(i%2)*8,K);r(c,x+1,-83,8,28+(i%2)*8,col);r(c,x+1,-83,2,28+(i%2)*8,sh(col,.25))}
  r(c,2,-4,10,4,K);r(c,w-12,-4,10,4,K)},shadow(c,w){c.fillStyle='rgba(28,18,40,.18)';c.fillRect(8,-5,w,6)}});
def('mirror',{draw(c){r(c,4,-110,24,108,K);r(c,5,-109,22,106,WOOD.light);r(c,8,-104,16,96,'#cfe7f7');r(c,10,-100,4,30,'#ffffff');r(c,8,-6,16,4,WOOD.front)},shadow(c){c.fillStyle='rgba(28,18,40,.2)';c.fillRect(8,-5,26,6)}});
def('cot',{fw:2,fh:3,draw(c,w,h){r(c,2,-h+4,w-4,h-14,K);r(c,3,-h+5,w-6,h-16,'#f3f5f6');o(c,8,-h+8,w-16,14,'#ffffff');r(c,3,-h+40,w-6,h-52,'#9fd8b8');Pix.box(c,2,-14,w-4,4,10,'#e0e3e6','#b3b3ba')}});
def('cabinet',{fw:2,draw(c,w){r(c,2,-100,w-4,96,K);r(c,3,-99,w-6,92,'#f3f5f6');r(c,w/2,-96,1,88,'#ccd1d7');for(let y=-92;y<-20;y+=22){r(c,6,y,w-12,1,'#ccd1d7');for(let i=0;i<4;i++)o(c,8+i*11,y-10,8,10,['#ffffff','#85aacc','#ea5c5b','#67bb92'][i])}
  r(c,w/2-10,-60,8,22,'#3a8a5f');r(c,w/2-16,-54,20,8,'#3a8a5f')}});
def('table',{fw:2,draw(c,w){Pix.box(c,2,-30,w-4,14,16,'#f3efe2','#c8b896');r(c,6,-14,3,14,K);r(c,w-9,-14,3,14,K);o(c,w/2-5,-40,10,10,'#ffffff');r(c,w/2-3,-38,6,3,'#c68366')}});
def('stand',{draw(c){r(c,14,-70,4,68,K);r(c,15,-70,2,66,'#b3b3ba');Pix.ellipse(c,16,-3,10,3,K);o(c,4,-90,24,22,'#ffffff');r(c,6,-86,20,2,'#ea5c5b');r(c,6,-80,14,2,'#2a1a12');r(c,6,-76,18,2,'#2a1a12')}});

/* ---------- wall things: drawn on the back wall, not sorted, never solid ---------- */
// (x, y) for wall things = top-left corner in tiles; w, h in tiles. Drawn with origin at the top-left.
const WALL={};Props.wall=WALL;
// Café walls: an arched window with leaves outside, a shelf of cups and jars, hanging brass lamps, ivy along the top.
WALL['arch-window']=(c,w,h)=>{w=Math.round(w);h=Math.round(h);const a=Math.round(w/2);r(c,0,a,w,h-a,K);Pix.disc(c,a,a,a,K);
 r(c,2,a,w-4,h-a-5,'#a8d8a0');Pix.disc(c,a,a,a-2,'#bfe6b2');r(c,2,a,w-4,(h-a)/3,'#cfe7f7');Pix.disc(c,a,a,a-4,'#d8f0f8');
 for(let i=0;i<7;i++){const lx=(i*11)%(w-8)+4,ly=a+((i*7)%(h-a-10));r(c,lx,ly,4,3,'#5e9a46');r(c,lx+1,ly,2,1,'#86c96a')}
 r(c,a-1,2,2,h-6,K);r(c,2,a+Math.round((h-a)/2),w-4,2,K);r(c,-2,h-5,w+4,5,K);r(c,-1,h-4,w+2,3,'#c08a4e');
 r(c,4,h-11,6,6,K);r(c,5,h-10,4,5,'#c8643c');r(c,4,h-15,3,4,'#3f8a52');r(c,7,h-16,3,5,'#5e9a46')};
WALL['cup-shelf']=(c,w,h)=>{w=Math.round(w);const jar=(x,y,fill)=>{r(c,x,y,7,9,K);r(c,x+1,y+2,5,6,fill);r(c,x+1,y+1,5,1,'#cfe7f7');r(c,x+1,y-1,5,2,'#8a5a36')};
 for(const y of[12,26]){r(c,0,y,w,3,K);r(c,1,y,w-2,1,WOOD.light);r(c,1,y+1,w-2,1,WOOD.front)}
 for(let x=2;x+7<w;x+=9){jar(x,2,['#6a3e1e','#c8843c','#e0b07a'][(x/9|0)%3])}
 for(let x=2;x+6<w;x+=7){r(c,x,19,6,7,K);r(c,x+1,20,4,5,'#f3f5f6');r(c,x+1,20,4,1,'#ffffff');r(c,x+5,21,2,3,K)}};
WALL['lamp-hang']=(c,w,h)=>{const x=Math.round(w/2);r(c,x,-8,1,h-6,K);r(c,x-7,h-14,15,9,K);r(c,x-6,h-13,13,7,'#c8963c');r(c,x-6,h-13,5,7,'#e8bc62');r(c,x-6,h-7,13,1,'#8a5a1e');
 r(c,x-3,h-6,7,3,K);r(c,x-2,h-6,5,2,'#ffe9a8')};
WALL.ivy=(c,w,h)=>{w=Math.round(w);for(let x=0;x<w;x+=3){const n=Math.floor(Pix.hash(x,7,3)*Math.min(18,h)),gap=Pix.hash(x,9,5)>.55;if(gap)continue;
 r(c,x+1,0,1,n,'#3a704f');for(let y=0;y<n;y+=3){const col=['#3f8a52','#5e9a46','#86c96a'][(x+y)%3];r(c,x+(y%2?-1:1),y,3,2,col)}}};
// The barber's striped pole, its stripes turning.
WALL.pole=(c,w,h,o)=>{const x=Math.round(w/2)-4,t=performance.now()/1000;r(c,x,0,8,h,K);r(c,x-1,0,10,3,'#ccd1d7');r(c,x-1,h-3,10,3,'#ccd1d7');
 for(let y=3;y<h-3;y++){const k=Math.floor((y+t*8)/3)%3;r(c,x+1,y,6,1,k===0?'#ce2e32':k===1?'#f3f5f6':'#3d6895')}r(c,x+1,3,2,h-6,'rgba(255,255,255,.35)')};
WALL.window=(c,w,h,o)=>{const curt=o.curtain||'#ce2e32';r(c,0,0,w,h,K);r(c,3,3,w-6,h-8,'#85aacc');r(c,3,3,w-6,(h-8)/2,'#a9d4f5');r(c,w/2-1,3,3,h-8,K);r(c,3,h/2-2,w-6,3,K);
 r(c,8,8,3,10,'#ffffff');r(c,12,6,2,6,'#ffffff');r(c,-4,h-6,w+8,6,K);r(c,-3,h-5,w+6,3,'#f3f5f6');
 for(const x of[-8,w-6]){r(c,x,-2,14,h-2,K);r(c,x+1,-1,12,h-4,curt);r(c,x+4,-1,2,h-4,sh(curt,-.2))}r(c,-10,-4,w+20,3,'#5e3a24')};
WALL.shelf=(c,w,h,o)=>{const cols=['#b2191b','#3a704f','#e8bc42','#2152a6','#f3f5f6','#e87820'];for(let i=0;i<Math.floor((w-14)/7);i++){const hh=14+(i*5)%6;r(c,4+i*7,h-6-hh,6,hh,K);r(c,5+i*7,h-5-hh,4,hh-1,cols[i%6])}
 r(c,w-14,h-18,10,10,K);r(c,w-13,h-17,8,8,'#d47b42');Pix.disc(c,w-9,h-22,5,'#3f8a52');r(c,0,h-6,w,6,K);r(c,1,h-5,w-2,3,WOOD.light)};
WALL.picture=(c,w,h,o)=>{r(c,0,0,w,h,K);r(c,2,2,w-4,h-4,'#c89060');r(c,4,4,w-8,h-8,o.bg||'#f3efe2');if(o.sun!==false){Pix.disc(c,w/2,h/2-2,Math.min(w,h)/4|0,'#e8bc42')}r(c,4,h-12,w-8,8,'#67bb92')};
WALL.menu=(c,w,h)=>{r(c,0,0,w,h,K);r(c,2,2,w-4,h-4,'#2a2a2a');View.label(c,'MENU',w/2,12,27,'#f1d413');for(let j=0;j<3;j++){r(c,8,30+j*9,w*.5,2,'#e5d3b7');r(c,w-22,30+j*9,12,2,'#f1d413')}};
WALL.clock=(c,w,h)=>{Pix.disc(c,w/2,h/2,Math.min(w,h)/2-1,K);Pix.disc(c,w/2,h/2,Math.min(w,h)/2-3,'#f3f5f6');r(c,w/2,h/2-7,1,7,K);r(c,w/2,h/2,5,1,K)};
WALL.cross=(c,w,h)=>{r(c,0,0,w,h,K);r(c,2,2,w-4,h-4,'#ffffff');r(c,w/2-4,6,8,h-12,'#3a8a5f');r(c,6,h/2-4,w-12,8,'#3a8a5f')};
WALL.sign=(c,w,h,o)=>{r(c,0,0,w,h,K);r(c,2,2,w-4,h-4,o.bg||'#fbf0d6');View.label(c,o.text||'',w/2,h/2,o.size||27,o.col||'#2a1a12')};
WALL.rail=(c,w,h,o)=>{r(c,0,0,w,4,K);r(c,1,1,w-2,1,'#b3b3ba');const cols=o.cols||['#ea5c5b','#faeb66','#3d6895','#3f8a52','#f3f5f6','#e8a0b4'];for(let i=0;i<Math.floor(w/14);i++){const col=cols[i%cols.length],x=4+i*14;r(c,x+4,3,1,4,K);r(c,x,7,10,h-10,K);r(c,x+1,8,8,h-12,col)}};
// A wall picture that came blank (menu board, hanging sign) gets its words in small pixel letters, centred on it.
Props.drawWall=function(c,o){const f=WALL[o.p];if(!f)return;const im=!o.code&&View.art('prop-'+o.p);
 // A name too long for the small hanging board: a wooden board as wide as the word, on two strings.
 if(im&&o.p==='sign'&&o.text&&View.pixW(o.text.toUpperCase(),1)>im.naturalWidth-6){const t=o.text.toUpperCase(),w=View.pixW(t,1)+10,cx=(o.x+o.w/2)*16,by=(o.y+o.h)*16;
  View.at(c,cx,by);const x=-Math.round(w/2);r(c,x+3,-17,1,5,'#6b5a4a');r(c,x+w-4,-17,1,5,'#6b5a4a');r(c,x,-13,w,13,K);r(c,x+1,-12,w-2,11,'#c08a4e');r(c,x+1,-12,w-2,1,'#e0b07a');r(c,x+1,-2,w-2,1,'#8a5a32');
  View.pixText(c,t,0,-6.5,1,o.ink||'#2a1a12');return}
 if(im&&View.slot(c,'prop-'+o.p,(o.x+o.w/2)*16,(o.y+o.h)*16)){if(o.text){View.at(c,(o.x+o.w/2)*16,(o.y+o.h)*16);View.pixText(c,o.text.toUpperCase(),0,-im.naturalHeight/2+(o.ty||0),1,o.ink||'#2a1a12')}return}View.at(c,o.x*16,o.y*16);f(c,o.w*32,o.h*32,o)};
Props.clump=clump;Props.leaf=leaf;
})();
