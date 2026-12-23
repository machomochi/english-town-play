/* EnglishTown fun break: the Drum Run (April, Chang'an, year 751). Plan: plans/04-april/mini-games.md, "Fun breaks", day 5.
   The evening drums: 400 beats shut the city gates, then 600 more shut the ward gates, and a maid caught outside sleeps in
   the street. She runs home up Vermilion Bird Avenue while the count falls. The gates ahead are already swinging, and each
   one she passes shuts behind her. A stumble costs her a second, never the run; only a shut gate ends it.
   Three ways home: from the East Market, from the West Market, from Qujiang (longer, faster, less to spare).
   Controls (one thumb is enough):
     jump   tap the picture or JUMP; hold for a long jump   (up, W, Space or E)
     slide  the SLIDE button, or the left edge of the picture; hold to stay low   (down or S)
   Small tricks worth learning: land on the hay and it throws her high; jump beside Daniel for a high five (a burst of
   speed); jump over Pearl and she drops the bread (another burst). The score is the time, kept for each way home.
   No English test. On the fun frame (fun.js): no hearts, at most 2 coins. Everything here is drawn by code.
   It also makes MiniGames.tang, the Tang people for April's other fun breaks: the real tang-* sheets when they exist, else
   the townsperson they are made from with a robe or a skirt drawn over.
   Needs minigames.js and fun.js loaded first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register||!MiniGames.fun)return;
const L=MiniGames.lib,{W,H,K,R,txt,wtxt,txtW,frame,rnd,pick,Sound}=L;
const INK='#2b1c1a',RED='#b3302a',DRED='#7e1f1e',GOLD='#e9b949';

/* ---------- drawing kit: pictures made once on a small canvas, two canvas pixels to one game unit ---------- */
function mk(w,h,fn){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');g.imageSmoothingEnabled=false;
 fn((x,y,ww,hh,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),ww,hh);},g);return cv;}
function seed(s){return()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const half=v=>Math.round(v*2)/2;
function blit(c,im,x,y){c.imageSmoothingEnabled=false;c.drawImage(im,half(x),half(y),im.width/2,im.height/2);}
/* a front-on picture leaned along a line on the ground, one canvas column at a time, so every pixel stays whole */
function lean(c,im,x0,y0,x1,y1){const n=Math.max(2,Math.round(Math.abs(x1-x0)*2));c.imageSmoothingEnabled=false;
 for(let i=0;i<n;i++){const f=(i+0.5)/n;c.drawImage(im,Math.min(im.width-1,Math.floor(f*im.width)),0,1,im.height,half(x0+(x1-x0)*f-0.25),half(y0+(y1-y0)*f)-im.height/2,0.5,im.height/2);}}
function outl(P,rs){rs.forEach(r=>P(r[0]-1,r[1]-1,r[2]+2,r[3]+2,INK));rs.forEach(r=>P(r[0],r[1],r[2],r[3],r[4]));}
function blob(P,rd,cx,cy,rx,ry,cs,st){st=st||2;for(let y=-ry;y<=ry;y+=st)for(let x=-rx;x<=rx;x+=st){const d=(x/rx)*(x/rx)+(y/ry)*(y/ry);if(d>1-rd()*0.22)continue;
  const s=-(x/rx)*0.5-(y/ry)*0.8+(rd()-0.5)*0.7;P(cx+x,cy+y,st,st,s>0.42?cs[2]:s>-0.3?cs[1]:cs[0]);}}
/* a long low grey tile roof: ridge line, tile rows, straight eaves as in the Tang (plans/04-april/look.md), round tile ends along the eave */
function roof(P,x,y,w,h){const ins=Math.min(w*0.2,h*1.2);
 for(let r=0;r<h;r++){const f=r/h,i=Math.round(ins*(1-f)*(1-f*0.4)),a=x+i,b=x+w-i;
  for(let q=Math.round(a);q<b;q++){const m=(q-Math.round(x))%5;P(q,y+r,1,1,q<a+1||q>=b-1?INK:m===0?'#33363e':m===1?'#767c88':m===2?'#5d626d':r%5===4?'#444852':'#4f535d');}}
 P(x-1,y+h,w+2,2,INK);for(let q=0;q<w;q+=5)P(x+q,y+h-1,3,2,'#9aa0aa');
 const rx=x+ins-5,rw=w-2*ins+10;P(rx,y-4,rw,5,INK);P(rx+1,y-3,rw-2,2,'#6a6f7a');P(rx+1,y-3,rw-2,1,'#8b919c');
 P(rx-2,y-9,5,8,INK);P(rx-1,y-8,2,6,'#6a6f7a');P(rx+rw-3,y-9,5,8,INK);P(rx+rw-1,y-8,2,6,'#5d626d');}
/* a house front under the roof: white wall, red columns, paper lattice windows */
function front(P,x,y,w,h){P(x,y,w,h,'#efe6d2');P(x,y,w,3,'#b9ad95');P(x,y+3,w,2,RED);for(let q=0;q<=w-5;q+=Math.max(18,Math.floor((w-5)/Math.max(1,Math.round((w-5)/26)))))
 {P(x+q,y,5,h,DRED);P(x+q+1,y,2,h,'#c9463a');if(q+22<w){P(x+q+8,y+9,11,12,'#6a4426');P(x+q+9,y+10,9,10,'#f3e2b4');for(let k=0;k<3;k++){P(x+q+11+k*3-1,y+10,1,10,'#8a5a32');P(x+q+9,y+12+k*3,9,1,'#8a5a32');}}}}

const A={};                                   /* every picture, made at the first run */
function art(){if(A.done)return;const rd=seed(751);
 /* far away: the hills, the drum tower, the great pagoda, a sea of roofs */
 A.far=mk(1100,96,P=>{const hz=['#c9a987','#b48e74'];
  for(let x=0;x<1100;x++){const h=22+Math.sin(x*Math.PI*2/1100*3)*9+Math.sin(x*Math.PI*2/1100*7+1)*5;P(x,96-h-26,1,h+26,hz[0]);}
  for(let i=0;i<26;i++){const x=i*43+rd()*8,w=34+rd()*26,h=10+rd()*6,y=74+rd()*10;P(x,y,w,30,'#a87f69');for(let r=0;r<h;r++){const q=Math.round((h-r)*1.1);P(x-6+q,y-h+r,w+12-2*q,1,r%3?'#8d6c62':'#7d5e58');}P(x-9,y-3,w+18,2,'#7d5e58');}
  /* drum tower */
  const T=(x)=>{P(x,46,74,50,'#a07a64');P(x+2,46,70,2,'#c39b7c');P(x+30,70,14,26,'#6d4f4c');P(x+8,30,58,16,'#b98d72');for(let q=0;q<5;q++)P(x+10+q*13,30,3,16,'#8a4a40');
   for(let r=0;r<9;r++){const q=Math.round((9-r)*1.3);P(x-4+q,22+r,82-2*q,1,r%3?'#7d5e58':'#6d4f4c');}P(x+18,14,38,9,'#b98d72');for(let r=0;r<9;r++){const q=Math.round((9-r)*1.4);P(x+8+q,5+r,58-2*q,1,r%3?'#7d5e58':'#6d4f4c');}P(x+20,3,34,3,'#6d4f4c');};T(250);
  /* the pagoda, seven floors */
  for(let k=0;k<7;k++){const w=46-k*5,y=84-k*12;P(760-w/2,y,w,12,k%2?'#b98d72':'#b38669');P(760-w/2-3,y,w+6,2,'#7d5e58');P(760-w/2-1,y+2,w+2,1,'#96705f');P(757,y+5,6,6,'#7d5e58');}P(754,6,12,6,'#7d5e58');P(758,0,4,7,'#7d5e58');});
 /* the ward wall: packed earth with a tile coping, roofs and trees behind it */
 A.wall=mk(1280,130,P=>{
  const H0=[[20,150,20],[210,110,16],[395,170,22],[640,120,17],[810,180,22],[1060,140,18]];
  H0.forEach(([x,w,h],i)=>{blob(P,rd,x+w+26,38,26,24,['#4f6b34','#6f8f43','#97b257']);if(i%2)blob(P,rd,x-8,42,18,18,['#b96a80','#e59bb0','#f8c9d3']);front(P,x+8,18+h,w-16,50);roof(P,x,16,w,h);});
  for(let x=0;x<1280;x++)for(let y=62;y<130;y++){const l=(y-62)%9;P(x,y,1,1,l===8?'#a87c48':l===0?'#d6ab70':'#c4965c');}
  for(let i=0;i<900;i++){const x=rd()*1280,y=64+rd()*64;P(x,y,1+rd()*3,1,rd()<0.5?'#b08450':'#d9b37c');}
  for(let i=0;i<34;i++)P(rd()*1270,72+Math.floor(rd()*6)*9,3,3,'#8a6238');
  for(let i=0;i<16;i++){const x=rd()*1260;for(let k=0;k<14;k++)P(x+Math.sin(k)*2+k*0.4,76+k*2,1,2,'#97703f');}
  for(let y=0;y<11;y++)for(let x=0;x<1280;x++){const m=x%6;P(x,53+y,1,1,y===0?'#8b919c':y>9?INK:m===0?'#33363e':m===1?'#767c88':m===2?'#5d626d':'#4f535d');}
  for(let x=0;x<1280;x+=6)P(x+1,62,4,2,'#9aa0aa');P(0,64,1280,2,'#8a6238');P(0,124,1280,6,'#a87c48');});
 /* the road: packed tan earth, wheel ruts running her way, hoof marks, small stones */
 A.road=mk(960,140,P=>{for(let y=0;y<140;y++)for(let x=0;x<960;x+=2)P(x,y,2,1,rd()<0.08?'#caa06a':rd()<0.06?'#e6c594':y<8?'#cda672':'#d9b480');
  P(0,0,960,2,'#8a6a44');P(0,2,960,3,'#b08a5a');for(let x=0;x<960;x+=22){P(x,0,21,4,'#a9a294');P(x,0,21,1,'#cfc9ba');P(x+21,0,1,4,'#5e574c');P(x,4,21,1,'#6e6658');}
  [[22,0.7],[34,1.9],[64,0.2],[78,2.8],[104,1.2],[120,3.6]].forEach(([y,ph])=>{for(let x=0;x<960;x++){const w=Math.round(Math.sin(x*Math.PI*2/960*3+ph)*3);P(x,y+w,1,3,'#b98f5b');P(x,y+w,1,1,'#a27a4a');P(x,y+w+3,1,1,'#ecd0a2');}});
  for(let i=0;i<70;i++){const x=rd()*950,y=10+rd()*126;P(x,y,4,2,'#a9825a');P(x+1,y-1,2,1,'#a9825a');P(x,y+2,4,1,'#ecd0a2');}
  for(let i=0;i<46;i++){const x=rd()*950,y=8+rd()*128,w=2+rd()*3;P(x-1,y,w+2,3,'#8a7356');P(x,y-1,w,3,'#c9bda6');P(x,y-1,w-1,1,'#efe6d2');}
  for(let i=0;i<30;i++){const x=rd()*950;P(x,6,1,3,'#7d8f45');P(x+2,5,1,4,'#97a957');P(x+4,6,1,3,'#6c7d3a');}});
 /* trees beside the road */
 const willow=s=>mk(120,150,P=>{const r=seed(s);for(let y=0;y<84;y++){const x=58+Math.sin(y*0.05)*5,w=7+(y>70?(y-70)*0.5:0);P(x-w/2-1,148-84+y,w+2,1,INK);P(x-w/2,148-84+y,w,1,'#6b4a30');P(x-w/2,148-84+y,2,1,'#94704a');}
   blob(P,r,60,34,48,28,['#55702f','#7c9a3e','#a9c25a']);for(let i=0;i<60;i++){const x=10+r()*100,l=34+r()*46,y=24+Math.abs(x-60)*0.25+r()*14,cc=pick(['#55702f','#6f8d39','#8fae49','#a9c25a']);for(let k=0;k<l;k+=2){P(x+Math.sin(k*0.09+i)*2,y+k,2,2,cc);if(k%6===0)P(x+Math.sin(k*0.09+i)*2+2,y+k,1,1,'#c3d67a');}}});
 A.willow=[willow(3),willow(8)];
 A.peach=mk(104,116,P=>{const r=seed(5);for(let y=0;y<56;y++){const x=50+Math.sin(y*0.09)*4,w=6+(y>46?(y-46)*0.6:0);P(x-w/2-1,58+y,w+2,1,INK);P(x-w/2,58+y,w,1,'#5a3a2c');P(x-w/2,58+y,2,1,'#85604a');}
   for(let k=0;k<20;k++){P(48-k,64-k*0.8,3,2,'#5a3a2c');P(54+k,62-k*0.9,3,2,'#5a3a2c');}
   const cs=['#c06a86','#ea9db4','#fbd3dc'];[[28,38,22,17],[74,36,22,17],[50,22,27,19],[52,46,22,13]].forEach(b=>blob(P,r,...b,cs));for(let i=0;i<26;i++)P(10+r()*84,10+r()*52,2,2,'#fff0f3');});
 /* a street lantern on a red post */
 A.post=mk(34,104,P=>{outl(P,[[14,12,4,90,DRED],[4,8,26,4,DRED],[11,98,10,5,'#8f8a80']]);P(15,12,1,86,'#c9463a');P(4,8,26,1,'#c9463a');P(7,12,1,6,INK);P(26,12,1,6,INK);});
 const lamp=on=>mk(18,22,P=>{outl(P,[[4,4,10,13,on?'#ffb347':'#d9603c'],[2,6,14,9,on?'#ffb347':'#d9603c']]);P(4,6,3,9,on?'#ffe9a8':'#ee8a5c');P(8,5,2,11,on?'#fff3c4':'#c04a30');P(5,2,8,2,GOLD);P(5,17,8,2,GOLD);P(8,19,2,3,RED);});A.lamp=[lamp(false),lamp(true)];
 /* a stall packing up */
 A.stall=mk(108,92,P=>{outl(P,[[8,26,4,64,'#7a5232'],[96,26,4,64,'#7a5232'],[4,60,100,8,'#9a6a40'],[8,68,92,14,'#7a5232']]);P(4,60,100,2,'#c08a55');
  for(let i=0;i<13;i++){P(2+i*8,8,8,18,i%2?'#e9dcc0':'#b3302a');P(2+i*8,24,8,5,i%2?'#cfc0a0':'#8e2320');P(4+i*8,29,4,2,i%2?'#cfc0a0':'#8e2320');}P(1,6,106,2,INK);P(1,8,1,20,INK);P(106,8,1,20,INK);
  outl(P,[[16,46,18,13,'#4e8a7a'],[40,42,16,17,'#c9a35a'],[64,48,24,11,'#b5653c']]);P(16,46,18,3,'#7fb8a6');P(40,42,16,3,'#e6c98a');P(66,50,20,2,'#d98a5c');});
 /* things in her way */
 A.basket=mk(28,24,P=>{const o='#e8932f';outl(P,[[6,4,6,6,o],[12,2,7,7,o],[18,5,5,5,o]]);P(7,4,2,2,'#ffd08a');P(13,3,2,2,'#ffd08a');P(19,5,2,2,'#ffd08a');P(15,1,3,1,'#5f8a3a');outl(P,[[2,9,24,5,'#b98449'],[4,14,20,8,'#a06f3a']]);P(2,9,24,1,'#e3b679');for(let i=0;i<6;i++){P(4+i*4,11,2,2,'#7a5232');P(6+i*4,15,2,2,'#c99556');P(4+i*4,19,2,2,'#7a5232');}});
 A.bucket=mk(24,28,P=>{P(5,2,1,10,INK);P(18,2,1,10,INK);P(6,1,12,1,INK);outl(P,[[3,10,18,15,'#9a6a40']]);P(3,10,18,3,'#bfe3ea');P(4,10,8,1,'#fff');for(let i=0;i<4;i++)P(7+i*4,14,1,11,'#7a5232');P(3,17,18,2,'#c9a35a');P(3,14,2,11,'#c08a55');});
 A.cart=mk(120,58,P=>{const o='#8a5a3a',l='#ab7650',d='#5f3c28';/* the ox, walking left */
  outl(P,[[8,20,34,18,o],[2,16,12,12,o],[12,37,5,15,d],[34,37,5,15,d],[0,22,6,6,'#d9b08a']]);P(9,20,32,3,l);P(3,16,9,2,l);P(5,20,2,2,INK);P(1,12,3,5,'#efe6d2');P(10,11,3,6,'#efe6d2');P(41,22,2,14,INK);P(8,34,34,4,d);P(16,16,4,10,'#7a5232');
  /* the shafts, the wheel, the hay */
  P(18,30,36,3,INK);P(18,31,36,1,'#c08a55');
  const r=seed(4);for(let y=0;y<24;y++){const w=46+Math.sin(y/24*2.4)*16;for(let q=0;q<w;q++)P(84-w/2+q,12+y,1,1,q<1||q>w-2||y<1?INK:['#d9b24a','#e8c866','#c4983a','#f3dc8c'][Math.floor(r()*4)]);}
  for(let i=0;i<16;i++)P(56+r()*54,8+r()*8,1,6,'#e8c866');P(60,24,50,2,'#8a6238');outl(P,[[54,36,62,5,'#9a6a40']]);P(54,36,62,1,'#c99556');
  for(let y=-14;y<=14;y++)for(let x=-14;x<=14;x++){const q=Math.hypot(x,y);if(q<=14.4&&q>9.6)P(86+x,42+y,1,1,q>13.2||q<10.6?INK:x+y<0?'#b07c48':'#7a5232');}
  for(let k=0;k<8;k++)for(let q=3;q<10;q++)P(86+Math.cos(k*Math.PI/4)*q,42+Math.sin(k*Math.PI/4)*q,1.5,1.5,'#7a5232');outl(P,[[84,40,4,4,'#c99556']]);});
 const camel=f=>mk(124,98,P=>{const o='#c08e52',l='#dcb077',d='#8e6236',leg=(x,cc,s)=>{outl(P,[[x,62,7,16,cc],[x+1+s,76,4,16,cc],[x-1+s,91,8,3,cc]]);P(x+1,64,5,13,cc);P(x+1+s,74,4,5,cc);P(x+s,76,6,2,cc===d?'#7a5230':l);};
  leg(46+(f?-2:3),d,f?-2:3);leg(84+(f?3:-2),d,f?2:-3);leg(35+(f?2:-1),o,f?2:-3);leg(74+(f?-2:2),o,f?-3:2);
  outl(P,[[34,42,56,26,o],[42,30,14,14,o],[45,27,8,5,o],[68,30,14,14,o],[71,27,8,5,o],[24,44,14,14,o],[17,30,11,24,o],[15,18,10,18,o],[3,14,20,10,o],[1,18,6,7,l],[18,9,4,6,o],[90,46,3,20,d]]);
  P(35,42,54,3,l);P(43,30,8,2,l);P(69,30,8,2,l);P(17,20,3,30,l);P(4,14,16,2,l);P(9,17,2,2,INK);P(2,22,3,1,INK);P(35,64,54,4,d);P(24,54,12,3,d);
  outl(P,[[55,32,14,30,'#a3262c']]);P(55,32,14,2,GOLD);P(55,58,14,2,GOLD);P(60,40,4,8,GOLD);for(let i=0;i<4;i++)P(56+i*4,62,2,4,GOLD);P(6,24,14,1,'#a3262c');P(20,24,40,1,'#7a2320');});A.camel=[camel(0),camel(1)];
 /* the long rolled carpet on the camel's near side: what she has to slide under */
 A.carpet=mk(116,34,P=>{outl(P,[[3,6,110,16,'#a3262c']]);P(3,6,110,3,'#d2564a');P(3,18,110,4,'#741b20');for(let i=0;i<9;i++){const x=11+i*12;P(x,9,6,8,GOLD);P(x+1,10,4,6,'#2f5f6e');P(x+2,12,2,2,'#f3e2b4');}outl(P,[[1,8,3,12,'#e9b949'],[112,8,3,12,'#e9b949']]);
  [30,84].forEach(x=>{P(x,3,3,21,INK);P(x+1,3,1,21,'#c99556');});for(let i=0;i<27;i++)P(4+i*4,24,2,3+i%2*2,i%3?GOLD:'#d2564a');});
 A.banner=mk(108,44,P=>{outl(P,[[2,4,104,24,'#c8322c']]);P(2,4,104,3,GOLD);P(2,25,104,3,GOLD);P(2,7,104,2,'#e8584a');for(let i=0;i<5;i++){const x=16+i*19;for(let k=0;k<6;k++){P(x-k,10+k,2*k+1,1,GOLD);P(x-k,22-k,2*k+1,1,GOLD);}P(x-2,14,5,4,'#c8322c');}
  for(let i=0;i<26;i++){P(3+i*4,28,2,4+i%2*3,i%2?'#c8322c':GOLD);}[0,104].forEach(x=>{P(x,0,4,38,INK);P(x+1,0,2,38,'#c99556');P(x-1,0,6,3,GOLD);});});
 A.fallen=mk(28,14,P=>{outl(P,[[4,5,16,7,'#a06f3a']]);P(4,5,16,2,'#c99556');outl(P,[[21,7,5,5,'#e8932f']]);});
 /* Pearl, trotting, with a round bread in her mouth */
 const dog=f=>mk(40,30,P=>{const w='#fbf7ee',s='#d8cdbd';outl(P,[[8,10,18,9,w],[24,5,10,9,w],[33,9,4,4,w],[4,6,5,6,w],[f?9:12,19,3,7,w],[f?23:19,19,3,7,w],[f?14:9,19,2,5,s],[f?18:23,19,2,5,s]]);P(24,5,3,7,s);P(9,16,16,3,s);P(30,8,2,2,INK);P(36,9,2,2,INK);P(20,12,4,3,'#d2483c');outl(P,[[34,12,5,6,'#dca45c']]);P(35,13,1,1,'#fff3d0');P(37,15,1,1,'#fff3d0');});A.dog=[dog(0),dog(1)];
 A.bread=mk(14,14,P=>{outl(P,[[3,2,8,10,'#dca45c'],[2,3,10,8,'#dca45c']]);P(4,3,5,2,'#f0c98a');P(5,6,1,1,'#fff3d0');P(8,5,1,1,'#fff3d0');P(7,9,1,1,'#fff3d0');});
 /* the gate, seen from the front: one door leaf, the roofed beam, the wall beside it. lean() turns them into the street's angle */
 A.leaf=mk(46,92,P=>{P(0,0,46,92,INK);P(1,1,44,90,'#a02a26');for(let i=0;i<5;i++){P(1+i*9,1,1,90,'#7e1f1e');P(2+i*9,1,1,90,'#c4443a');}P(1,1,44,3,'#c4443a');for(let y=0;y<6;y++)for(let x=0;x<5;x++){P(4+x*9,10+y*14,4,4,'#8a6a24');P(4+x*9,10+y*14,3,3,'#f0cc62');}P(34,46,9,9,INK);P(35,47,7,7,GOLD);P(37,49,3,3,INK);P(1,86,44,5,'#5e3a24');});
 A.beam=mk(120,56,P=>{roof(P,8,12,104,22);P(12,36,96,4,'#efe6d2');for(let i=0;i<9;i++){P(14+i*11,35,6,3,'#3e7a6a');P(16+i*11,38,2,3,RED);}P(8,40,104,12,INK);P(9,41,102,10,RED);P(9,41,102,2,'#d2564a');for(let i=0;i<8;i++)P(15+i*13,45,5,3,GOLD);P(8,52,104,2,DRED);});
 A.col=mk(16,100,P=>{outl(P,[[3,1,10,90,RED],[1,90,14,9,'#a9a294']]);P(4,1,3,89,'#d2564a');P(10,1,3,89,DRED);P(1,90,14,2,'#d6d0c2');P(3,8,10,3,GOLD);});
 A.side=mk(40,74,P=>{for(let y=0;y<74;y++)for(let x=0;x<40;x++){const l=y%9;P(x,y,1,1,y<9?(y===0?'#8b919c':x%6===0?'#33363e':x%6===1?'#767c88':'#4f535d'):y<11?INK:l===8?'#a87c48':l===0?'#d6ab70':'#bd8f56');}});
 A.stub=mk(60,12,P=>{P(0,0,60,12,INK);P(0,1,60,5,'#e3bd86');P(0,6,60,5,'#b08450');});
 /* the drum on the count */
 A.drum=mk(32,32,P=>{outl(P,[[7,5,18,20,RED],[4,8,24,14,RED]]);P(7,5,18,2,'#f3e2b4');P(5,8,3,12,'#d2564a');P(22,8,4,13,DRED);blob(P,seed(2),16,15,7,7,['#d9c08a','#f3e2b4','#fff6dc'],1);P(15,14,3,3,RED);for(let i=0;i<5;i++)P(7+i*4,24,2,2,GOLD);outl(P,[[6,26,4,4,'#7a5232'],[22,26,4,4,'#7a5232']]);});
 A.done=true;}

/* ---------- Tang people ---------- */
/* the real sheets (part K) win as soon as Actors knows them; until then: the townsperson with a robe, a skirt or armour over */
const FROM={her:['her','maid'],him:['him','arm'],soldier:['office-man','arm'],guo:['office-man','arm'],gatelau:['clerk','robe','#6d6a8a'],kiteyu:['may','skirt','#3f7d74'],five:['passer-bo','robe','#8a7a4a'],sis1:['student','skirt','#8a5a7a'],
 jay:['waiter','robe','#4a6f8a'],zhou:['jo','robe','#7a6a4a'],qiao:['driver','robe','#6a5a44'],red:['waiter','robe','#b8302c'],feng:['look-5','skirt','#6a4a3a'],
 1:['grandma','skirt','#4f7f6a'],2:['wu','robe','#7a5a3a'],3:['look-7','skirt','#c07a4a'],4:['passer-lee','robe','#4f6f94'],5:['passer-lily','skirt','#8f5a86'],6:['office-man','robe','#5f7a4a'],7:['look-1','skirt','#c89a3a'],8:['jo','robe','#8a4a3a']};
const made={};
function dress(id){const f=FROM[id]||FROM[4],base=L.pic('assets/characters/char-'+f[0]+'-walk.png');if(!base)return null;if(made[id])return made[id];
 const [,kind,col]=f,maid=kind==='maid',sk=maid||kind==='skirt',c1=maid?'#cf4a40':kind==='arm'?'#7a5a3c':col;
 const mix=(h,k)=>{const n=parseInt(h.slice(1),16),q=v=>Math.max(0,Math.min(255,Math.round(k>0?v+(255-v)*k:v*(1+k))));return '#'+[(n>>16)&255,(n>>8)&255,n&255].map(v=>q(v).toString(16).padStart(2,'0')).join('');};
 const lt=mix(c1,0.22),dk=mix(c1,-0.32);
 return made[id]=mk(192,256,(P,g)=>{g.drawImage(base,0,0);
  for(let row=0;row<4;row++)for(let i=0;i<4;i++){const ox=i*48,oy=row*64,side=row===1||row===2,step=i%2,cx=ox+(side?(row===2?23:24):24),dir=row===2?1:-1;
   const top=sk?33:28,hem=sk?59:55,w0=side?4:6,w1=(sk?(side?8:9):(side?7:8))+(step?2:0);
   for(let y=top;y<=hem;y++){const f=(y-top)/(hem-top),hw=Math.round(w0+(w1-w0)*Math.pow(f,0.8)),sway=side&&step?Math.round(f*(i===1?-1:1)*dir):0,x0=cx-hw+sway;
    P(x0-1,oy+y,hw*2+2,1,INK);P(x0,oy+y,hw*2,1,c1);P(x0,oy+y,2,1,lt);P(x0+hw*2-2,oy+y,2,1,dk);if(f>0.25){P(x0+Math.round(hw*0.7),oy+y,1,1,dk);P(x0+Math.round(hw*1.35),oy+y,1,1,dk);P(x0+Math.round(hw*1.05),oy+y,1,1,lt);}
    if(kind==='arm'&&y%4===0)P(x0,oy+y,hw*2,1,'#4a3424');if(kind==='arm'&&y%4===1)P(x0+1,oy+y,hw*2-2,1,'#a5805a');}
   P(cx-w1,oy+hem+1,w1*2,1,INK);
   if(sk){P(cx-w0-1,oy+top-1,w0*2+2,3,INK);P(cx-w0,oy+top-1,w0*2,2,maid?'#f3e2b4':lt);}else{P(cx-w0-1,oy+40,w0*2+3,3,INK);P(cx-w0,oy+41,w0*2+1,1,kind==='arm'?GOLD:'#5e3a24');
    /* the near arm's sleeve, so the robe has an arm */
    if(side){const ax=cx-2+(step?(i===1?4:-4)*dir:0);for(let k=0;k<12;k++){const q=cx-2+Math.round((ax-cx+2)*k/11);P(q-1,oy+29+k,6,1,INK);P(q,oy+29+k,4,1,k<2?lt:c1);}P(ax,oy+41,4,3,'#e8b88a');}
    /* a soft black cap, or the helmet */
    if(kind==='arm'){P(cx-9,oy+3,18,9,INK);P(cx-8,oy+2,16,9,'#8a8f98');P(cx-8,oy+2,5,8,'#c3c8cf');P(cx-8,oy+9,16,2,'#5e3a24');P(cx-1,oy-1+1,3,3,RED);if(row!==3)P(cx-9,oy+12,2,8,'#5e3a24');P(cx+7,oy+12,2,8,'#5e3a24');}
    else{P(cx-8,oy+4,16,6,INK);P(cx-5,oy+1,10,5,INK);P(cx-6,oy+5,5,1,'#54505a');P(cx-4,oy+2,4,1,'#54505a');P(cx-9*dir-(dir>0?2:0),oy+9,4,2,INK);}}}});}
const tang=MiniGames.tang={from:FROM,mk,seed,blit,outl,blob,roof,front,lean,
 /* is it April? The other fun breaks ask before they put on Chang'an's look; other months keep the old one. The practice page shows April's. */
 on(){const s=window.ET&&ET.S&&ET.S(),m=window.Levels&&Levels.live&&Levels.live()||(s&&s.month|0)||1;return m===4||(typeof location!=='undefined'&&/[?&](practice|month=4)\b/.test(location.search));},
 /* the title card's face: the talking sheet of this person, when there is one */
 face(id){return this.has(id)?'tang-'+id:undefined;},
 has(id){const w=window.Actors&&Actors.WHO;return !!(w&&w['tang-'+id]);},
 sheet(id){if(this.has(id)){const im=L.pic('assets/characters/char-tang-'+id+'-walk.png');if(im)return im;}return dress(id);},
 /* a person at the town's size (24 by 32 units), feet at x, y; dir down, left, right or up; f the step 0 to 3 */
 person(c,x,y,id,dir,f,noShadow){const im=this.sheet(id),row={down:0,left:1,right:2,up:3}[dir]||0;if(!noShadow){c.globalAlpha=0.28;R(c,x-7,y-1,14,2,INK);R(c,x-5,y+1,10,1,INK);c.globalAlpha=1;}
  if(!im)return;c.imageSmoothingEnabled=false;c.drawImage(im,(f&3)*48,row*64,48,64,half(x)-12,half(y)-32,24,32);}};

/* her other poses, cut from her own running frames in whole pixels: lying back in a slide, tipping forward in a stumble */
const poses={};
function pose(kind){const im=tang.sheet('her');if(!im)return null;const key=kind+(tang.has('her')?'t':'');if(poses[key])return poses[key];
 return poses[key]=kind==='slide'?mk(76,44,(P,g)=>{g.save();g.translate(28,34);g.rotate(-Math.PI/2);g.drawImage(im,8,128+35,32,29,-16,0,32,29);g.restore();
   for(let y=24;y<37;y++)g.drawImage(im,0,128+y,48,1,4-Math.round((36-y)*0.7),y+1,48,1);g.drawImage(im,0,128,48,25,-7,3,48,25);})
  :mk(84,66,(P,g)=>{for(let y=0;y<64;y++)g.drawImage(im,48,128+y,48,1,10+Math.round((63-y)*0.42),y+Math.round((63-y)*0.12),48,1);});}

/* ---------- the run ---------- */
const GY=138,BY=122,PX=78;                    /* her feet; the far side of the road; where she runs on the screen */
const GX=22,GB=113,GF=150;                    /* the gate: half its lean, the far post's foot, the near post's foot */
const LV=[null,
 {from:'From the East Market',n:850,d:4300,v:118,spare:4.5,gap:1.5,gates:[0.27,0.52,0.76,1]},
 {from:'From the West Market',n:930,d:5600,v:127,spare:3.7,gap:1.32,gates:[0.2,0.4,0.6,0.8,1]},
 {from:'From Qujiang Pool',n:1000,d:7000,v:137,spare:3.2,gap:1.18,gates:[0.17,0.34,0.5,0.67,0.84,1]}];
const LINES={start:'Run! The drums are starting!',last:'The last gate! Come on, run!'};
const LOW={basket:9,jars:11,dog:9};           /* how high her feet must be */
const TINT=[[255,246,224],[255,214,160],[214,140,140],[130,140,202]];
const SKY=[['#8fc3d9','#cfe0cf','#f8e3b0'],['#e8b878','#f6cf86','#ffe39a'],['#8d6a94','#d98a86','#f7b27a'],['#26305c','#3e4a80','#6a6a9a']];
const mixc=(a,b,f)=>a.map((v,i)=>Math.round(v+(b[i]-v)*f)),hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)),rgb=a=>'rgb('+a.join(',')+')';
const at=(p)=>{const q=Math.max(0,Math.min(2.999,p*3));return [Math.floor(q),q%1];};

MiniGames.titles.drumrun='Drum Run';
MiniGames.register('drumrun',function(){
 const g={voice:'gatelau',controls:'four',cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:'DRUM RUN',hearHint:false,hintKey:false,
  card:{host:'The gatekeeper',goal:'Run home before the last drum! Jump and slide.'}};
 g.makeWords=function(list,ctx,opts){this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));return [];};
 g.init=function(rt){this.rt=rt;art();if(tang.has('gatelau'))this.card.who='tang-gatelau';const gs=rt.gsave;
  /* each way home keeps its own best time; the fun frame looks at .best */
  if(gs){gs.times=gs.times||{};if(gs.times[this.level]!=null)gs.best=gs.times[this.level];else delete gs.best;}
  MiniGames.fun(rt,this,{better:'less',unit:s=>s.toFixed(1)+' seconds',hud:c=>this.hud(c)});
  const V=this.L=LV[this.level];this.x=0;this.v=V.v*0.5;this.tm=0;this.y=0;this.vy=0;this.hold=0;this.slide=0;this.low=false;this.buf=0;this.hurt=0;this.safe=0;this.flow=0;this.boost=0;
  this.end=null;this.count=V.n;this.boomT=0;this.pulse=0;this.fx=[];this.btn=null;this.started=false;this.city=false;this.lastSaid=false;this.cam=0;this.slow=1;this.p={x:PX,y:GY};
  this.pet=Array.from({length:16},()=>({x:rnd(0,W),y:rnd(0,130),s:rnd(8,20),p:rnd(0,6)}));
  /* a clean run without tricks, second by second: it sets when each gate shuts */
  let t=0,x=0;const par=[];while(x<V.d){x+=V.v*(1+0.2*x/V.d)*1.08/20;t+=1/20;par.push([x,t]);}
  const parAt=d=>{const q=par.find(p=>p[0]>=d);return q?q[1]:t;};
  this.gates=V.gates.map((f,i)=>({x:f*V.d,shut:parAt(f*V.d)+V.spare+(V.gates.length-1-i)*0.25,q:0,past:0,last:i===V.gates.length-1}));
  this.T=this.gates[this.gates.length-1].shut;this.obs=[];this.make();};
 g.begin=function(){};g.drawHelp=function(){};
 g.speed=function(d){return this.L.v*(1+0.2*Math.min(1,d/this.L.d));};
 /* what is on the road tonight. Each stretch between two gates has its own crowd: the market packing up, the Avenue with its
    carts and camels, the wedding party; the last stretch is clear, for the sprint */
 g.make=function(){const V=this.L,O=this.obs,G=this.gates;let x=330,n=0,last='';
  const SET=[['basket','jars','basket','banner'],['cart','jars','carpet','basket'],['banner','basket','banner','jars'],['carpet','cart','basket','dog'],['cart','banner','jars','carpet'],['banner','carpet','basket','cart']];
  while(x<V.d-190){const gi=G.findIndex(q=>q.x>x),gx=G[gi].x,p=x/V.d;
   if(gx-x<88){x=gx+110;continue;}
   let k=n===0?'basket':n===1?'banner':pick(SET[gi%SET.length]);if(k===last&&k!=='basket')k=pick(SET[(gi+1)%SET.length]);if(n>1&&n%9===5)k='dog';
   const o={k,x,n};if(k==='basket'){o.c=1+(p>0.25&&Math.random()<0.5?1:0);o.w=o.c*13;}else if(k==='jars')o.w=27;else if(k==='banner')o.w=52;else if(k==='carpet')o.w=56;else if(k==='cart')o.w=58;else o.w=16;
   if(k==='carpet'||k==='banner'||k==='jars')o.who=pick([2,4,6,8]);
   O.push(o);last=k;n++;x+=o.w+(k==='dog'?80:0)+this.speed(x)*(V.gap-0.42*p+rnd(0,0.45));}
  /* Daniel: once near the middle, once before the last stretch, never beside something in the road */
  const spot=f=>{let q=f*V.d;for(let i=0;i<60;i++){if(O.every(o=>q<o.x-56||q>o.x+o.w+(o.k==='dog'?150:44))&&G.every(o=>Math.abs(o.x-q)>70))return q;q+=14;}return null;};
  [0.44,0.86].forEach(f=>{const q=spot(f);if(q!=null)O.push({k:'him',x:q,w:10});});O.sort((a,b)=>a.x-b.x);
  /* people and things that only pass by, on the far side of the road */
  this.side=[];let s=40,i=0;while(s<V.d+260){const near=G.some(o=>s>o.x-60&&s<o.x+70);if(!near)this.side.push({k:['willow','post','walk','peach','post','stall','walk','willow'][i%8],x:s,who:1+Math.floor(rnd(0,8)),v:rnd(10,22)*(i%3?-1:1),n:i});s+=rnd(46,78);i++;}
  const busy=O.filter(o=>o.k==='him'||o.k==='jars'||o.k==='carpet'||o.k==='banner'||o.k==='cart');this.side=this.side.filter(q=>(q.k!=='walk'&&q.k!=='stall')||(q.x<V.d+20||q.x>V.d+150)&&busy.every(o=>q.x<o.x-60||q.x>o.x+o.w+(q.k==='walk'?70:40)));
  /* the bride's party, in the wedding stretch */
  const wg=G[Math.min(2,G.length-1)].x-(G[2].x-G[1].x)*0.5;this.wed=wg;};
 /* controls */
 g.jump=function(h){if(this.end||this.rt.state!=='play')return;this.buf=this.hurt>0?0.24:0.13;/* a tap at the end of a stumble still counts */this.hold=h||0;this.btn={id:'jump',t:0.15};};
 g.leap=function(){this.buf=0;this.slide=0;this.vy=-192;this.y=0.6;this.lift=this.hold>0?0.2:0;Sound.tone(300,0.12,'triangle',0.05,620);this.dust(PX-4,GY,4);};
 g.crouch=function(h){if(this.end||this.hurt>0||this.rt.state!=='play')return;this.btn={id:'slide',t:0.15};this.low=!!h;if(this.y>0){this.vy=Math.max(this.vy,230);this.want=0.25;return;}if(this.slide<=0)Sound.tone(420,0.2,'sawtooth',0.02,160);this.slide=Math.max(this.slide,0.5);};
 g.onDir=function(a){if(a==='up'){this.jump(9);this.key='up';}else if(a==='down'){this.crouch(true);this.key='down';}};
 g.onAct=function(){this.jump(0.2);};
 g.targets=function(){return this.end?[]:[{id:'slide',x:158,y:153,w:74,h:23},{id:'jump',x:240,y:153,w:74,h:23}];};
 g.pick=function(id){if(id==='jump')this.jump(0.2);else this.crouch(false);};
 g.onDown=function(x,y){if(this.end)return false;const b=y>=150&&x>=154?(x<236?'slide':'jump'):x<64?'slide':'jump';this.key='hand';if(b==='jump')this.jump(9);else this.crouch(true);return true;};
 g.onUp=function(){this.key=null;this.hold=0;this.low=false;};
 g.dust=function(x,y,n){for(let i=0;i<n;i++)this.fx.push({k:'dust',x:x+rnd(-5,5),y:y+rnd(-2,1),vx:rnd(-46,-10),vy:rnd(-22,-4),t:0,l:rnd(0.25,0.5),s:pick([1,1.5,2])});};
 g.pop=function(k,x,y){for(let i=0;i<5;i++)this.fx.push({k,x:x+rnd(-6,6),y,vx:rnd(-20,16),vy:rnd(-46,-22),t:0,l:rnd(0.6,1),s:1});};
 g.trip=function(o){this.hurt=0.62;this.safe=1.25;this.flow=0;this.boost=0;this.slide=0;this.low=false;o.hit=true;this.v*=0.3;Sound.wrong();this.rt.shake&&this.rt.shake(0.2);this.dust(PX+4,GY,8);if(o.k==='jars')for(let i=0;i<12;i++)this.fx.push({k:'drop',x:PX+rnd(4,20),y:GY-rnd(4,14),vx:rnd(-30,40),vy:rnd(-70,-30),t:0,l:0.5,s:1});};
 g.gain=function(o,s){o.done=true;this.boost=1.3;this.pop('heart',PX+4,GY-34);Sound.right(s||3);};
 g.boom=function(){this.pulse=1;const late=this.count<=120;Sound.tone(late?104:88,0.26,'sine',0.15,42);if(late)Sound.tone(70,0.12,'triangle',0.05,40,0.12);};

 g.update=function(dt0){const rt=this.rt,V=this.L;let dt=dt0*this.slow;
  if(this.btn&&(this.btn.t-=dt0)<=0)this.btn=null;this.pulse=Math.max(0,this.pulse-dt0*4);
  this.fx.forEach(f=>{f.t+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;if(f.k==='drop')f.vy+=260*dt;});this.fx=this.fx.filter(f=>f.t<f.l);
  if(this.end){this.after(dt0);return;}
  if(!this.started){this.started=true;rt.caption&&rt.caption(V.from,1.8);rt.say(LINES.start);}
  if(!rt.isAuto()){if(this.key==='up'&&!rt.held('up')){this.key=null;this.hold=0;}if(this.key==='down'&&!rt.held('down')){this.key=null;this.low=false;}}
  /* the drums: the count falls ten at a time, a little faster and faster */
  this.tm+=dt;const u=Math.min(1,this.tm/this.T),c=Math.max(0,Math.ceil(V.n*(1-(0.82*u+0.18*u*u))/10)*10);if(c<this.count){this.count=c;this.boom();}
  if(!this.city&&this.count<=600){this.city=true;rt.caption&&rt.caption('The city gates are shut!',1.8);Sound.tone(196,0.9,'triangle',0.1,186);Sound.bang();}
  /* her speed */
  let want=this.speed(this.x)*(1+Math.min(8,this.flow)*0.012);if(this.boost>0){this.boost-=dt;want*=1.32;}if(this.slide>0)want*=1.03;
  if(this.hurt>0){this.hurt-=dt;want*=0.3;}this.safe=Math.max(0,this.safe-dt);this.v+=(want-this.v)*Math.min(1,dt*(this.v<want?3.6:6));
  if(rt.isAuto())this.self();
  /* up and down */
  this.buf-=dt;if(this.buf>0&&this.y<=0&&!(this.hurt>0.2))this.leap();
  if(this.y>0||this.vy<0){if(this.lift>0&&this.hold>0){this.lift-=dt;this.vy+=250*dt;}else{this.lift=0;this.vy+=820*dt;}if(this.hold<9)this.hold-=dt;this.y-=this.vy*dt;
   if(this.y<=0){this.y=0;this.vy=0;this.dust(PX,GY,3);if(this.want>0||this.low){this.slide=0.42;}this.want=0;}}
  else if(this.slide>0){this.slide-=dt;if(this.low&&this.slide<0.1)this.slide=0.1;if(Math.random()<0.5)this.dust(PX-2,GY,1);}
  else if(Math.random()<dt*9)this.dust(PX-6,GY,1);
  const dx=this.v*dt;this.x+=dx;this.p.x=PX;this.p.y=GY-this.y;
  /* the gates */
  for(const q of this.gates){if(q.past){q.past+=dt;if(!q.bang&&q.past>0.3){q.bang=true;Sound.bang();rt.shake&&rt.shake(0.15);}q.q=Math.min(1,q.q+dt*3.4);continue;}
   q.q=Math.max(0,Math.min(1,1-(q.shut-this.tm)/(q.last?5.5:3.8)));
   if(q.last&&!this.lastSaid&&q.x-this.x<230){this.lastSaid=true;rt.say(LINES.last);}
   const d=q.x-10-this.x;if(q.q>=1&&d<24){this.out(q);return;}
   if(q.last&&d<40&&d>0){this.slow=0.5;if(this.y<=0){this.slide=Math.max(this.slide,0.3);}}
   if(d<=0){q.past=0.01;if(q.last){this.home(q);return;}Sound.place();}break;}
  /* the road */
  for(const o of this.obs){const mv=o.k==='cart'?-14:o.k==='dog'?this.v*0.45:0;const sx=o.x-this.x;if(sx<(o.k==='dog'?100:W-PX+20)&&sx>-120)o.x+=mv*dt;if(o.hit||o.done)continue;
   if(o.k==='him'){if(Math.abs(sx)<15&&this.y>7){this.gain(o,5);o.five=1;}continue;}
   if(sx>6)continue;if(sx+o.w<-5){o.done=true;this.flow++;if(o.k==='dog')this.gain(o,4);continue;}if(this.safe>0)continue;
   if(o.k==='banner'||o.k==='carpet'){if(this.y>32)continue;if(this.slide<=0||this.y>2)this.trip(o);}
   else if(o.k==='cart'){const in1=sx<4&&sx+24>-4,in2=sx+26<5&&sx+o.w>-5;if(in2&&this.y>=17&&this.y<30&&this.vy>0){this.vy=-262;this.y=30;this.lift=0;o.done=true;this.boost=Math.max(this.boost,0.7);this.flow++;Sound.boing();for(let i=0;i<9;i++)this.fx.push({k:'hay',x:PX+rnd(-10,10),y:GY-24,vx:rnd(-40,20),vy:rnd(-60,-10),t:0,l:0.6,s:1});}
    else if((in1&&this.y<15)||(in2&&this.y<17))this.trip(o);}
   else if(this.y<LOW[o.k])this.trip(o);}
  this.pet.forEach(q=>{q.x-=(q.s+dx/dt*0.35)*dt;q.y+=q.s*0.5*dt;q.p+=dt*3;if(q.x<-4||q.y>150){q.x=W+rnd(0,60);q.y=rnd(-10,90);}});};
 /* self-play for the checks: the right move at the right moment; in a sloppy run often no move at all */
 g.self=function(){const o=this.obs.find(o=>!o.hit&&!o.done&&o.k!=='him'&&o.x+o.w-this.x>-5);this.low=false;if(!o)return;const d=o.x-this.x;if(o.lazy==null)o.lazy=this.rt.err?Math.random()<Math.max(0.5,this.rt.err):false;if(o.lazy)return;
  if(o.k==='banner'||o.k==='carpet'){if(d<this.v*0.12+8&&this.y<=0){this.crouch(true);this.low=true;}}
  else if(this.y<=0&&d<this.v*0.13+6&&d>-4)this.jump(o.k==='cart'||o.w>15?0.2:0);};
 g.left=function(){return Math.max(0,this.T-this.tm);};
 g.home=function(q){this.end={k:'home',t:0,q,v:this.v,beats:this.count};this.slow=1;q.past=0.01;this.slide=0.7;this.y=0;const s=Math.round(this.tm*10)/10;this.time=s;};
 g.out=function(q){this.end={k:'out',t:0,q};this.slow=1;this.v=0;this.hurt=0;this.slide=0;this.y=0;q.q=1;this.x=Math.min(this.x,q.x-34);Sound.bang();this.rt.shake&&this.rt.shake(0.25);};
 g.after=function(dt){const e=this.end,rt=this.rt;e.t+=dt;
  if(e.k==='home'){e.v=Math.max(0,e.v-225*dt);this.x+=e.v*dt;e.q.q=Math.min(1,e.q.q+dt*3.2);this.slide=e.v>26?0.3:0;if(this.slide>0)this.dust(PX,GY,1);
   if(!e.bang&&e.q.q>=1){e.bang=true;Sound.bang();rt.shake&&rt.shake(0.35);this.pop('heart',PX,GY-32);Sound.right(6);rt.caption&&rt.caption(e.beats?e.beats+' beats to spare!':'On the very last beat!',2);for(let i=0;i<14;i++)this.fx.push({k:'dust',x:e.q.x-this.x+PX+rnd(-14,8),y:GY-rnd(0,8),vx:rnd(-30,30),vy:rnd(-30,-6),t:0,l:0.7,s:2});}
   if(e.t>2.9&&!e.sent){e.sent=true;const gs=rt.gsave,s=this.time;rt.funEnd({won:true,score:s,text:'Home before the last drum!'});if(gs)gs.times[this.level]=gs.times[this.level]==null?s:Math.min(s,gs.times[this.level]);}}
  else{if(this.count>0&&e.t*30%1<dt*30){this.count=Math.max(0,this.count-10);}if(e.t>2.8&&!e.sent){e.sent=true;rt.funEnd({won:false,score:null,text:'The gate is shut. Try again?'});}}};

 /* ---------- the picture ---------- */
 g.sky=function(c,p,t){const [i,f]=at(p),a=SKY[i],b=SKY[Math.min(3,i+1)],cs=[0,1,2].map(k=>mixc(hex(a[k]),hex(b[k]),f));
  for(let y=0;y<66;y+=2){const q=y/66*2,k=Math.min(1,Math.floor(q)),m=Math.round((q-k)*8)/8;R(c,0,y,W,2,rgb(mixc(cs[k],cs[k+1],m)));}
  /* the sun going down behind the wall, then the moon */
  const sy=Math.round(16+p*62),disc=(x,y,r,col)=>{for(let k=-r;k<r;k++){const w=Math.round(Math.sqrt(r*r-(k+0.5)*(k+0.5)));R(c,x-w,y+k,w*2,1,col);}};
  if(p<0.85){c.globalAlpha=0.25;disc(66,sy,15,'#fff0b8');c.globalAlpha=1;disc(66,sy,10,p<0.4?'#fff3c4':'#ff9a5a');}
  if(p>0.6){c.globalAlpha=Math.min(1,(p-0.6)*4);disc(250,Math.round(40-p*16),7,'#fff6dc');disc(247,Math.round(39-p*16),6,rgb(cs[0]));for(let k=0;k<22;k++)if((k*7+Math.floor(t*2))%9)R(c,(k*53)%W,(k*29)%44,0.5,0.5,'#fff');c.globalAlpha=1;}
  const cl=rgb(mixc(cs[2],[255,255,255],0.3));c.globalAlpha=0.7;for(let k=0;k<5;k++){const x=((k*83-this.x*0.02-t*1.5)%400+400)%400-50,y=10+(k*17)%30;R(c,x,y,34,2,cl);R(c,x+7,y-2,18,2,cl);R(c,x-6,y+2,30,1,cl);}c.globalAlpha=1;};
 const loop=(c,im,off,y)=>{const w=im.width/2,o=((off%w)+w)%w;for(let x=-o;x<W;x+=w)blit(c,im,x,y);};
 g.glow=function(c,x,y,r,a){c.save();c.globalCompositeOperation='lighter';for(let k=3;k>0;k--){c.globalAlpha=a/3;const q=r*k/3;c.fillStyle='#ff9a3c';for(let yy=-q;yy<q;yy+=2){const w=Math.round(Math.sqrt(Math.max(0,q*q-yy*yy)));c.fillRect(Math.round(x)-w,Math.round(y+yy),w*2,2);}}c.restore();};
 g.gateBack=function(c,q,sx){const th=q.q*Math.PI/2,co=Math.cos(th),si=Math.sin(th),hy=(GF-GB)/2;
  lean(c,A.side,sx+GX+20,100,sx+GX,GB);blit(c,A.col,sx+GX-4,GB-46);
  if(q.q<1||q.past||true)lean(c,A.leaf,sx+GX-1,GB,sx+GX-1+co*28-si*(GX-1),GB+si*hy);};
 g.gateFront=function(c,q,sx,hide){const th=q.q*Math.PI/2,co=Math.cos(th),si=Math.sin(th),hy=(GF-GB)/2;c.globalAlpha=hide;
  lean(c,A.leaf,sx-GX+1,GF,sx-GX+1+co*28+si*(GX-1),GF-si*hy);c.globalAlpha=1;
  lean(c,A.beam,sx+GX+6,GB-42,sx-GX-6,GF-42);c.globalAlpha=Math.max(hide,0.6);blit(c,A.col,sx-GX-4,GF-46);c.globalAlpha=1;lean(c,A.stub,sx-GX-3,GF+1,sx-GX-42,GF+34);};
 g.draw=function(c,t){const x=this.x,p=Math.min(1,this.end?1:this.tm/this.T*0.98),V=this.L,X=o=>o.x-x+PX;
  this.sky(c,p,t);loop(c,A.far,x*0.05,22);loop(c,A.wall,x*0.42,38);loop(c,A.road,x,101);R(c,0,171,W,9,'#cda672');
  const lit=[],step=v=>Math.floor(Math.abs(v))&3;
  /* the far side of the road */
  for(const s of this.side){let sx=X(s);if(sx<-90||sx>W+90)continue;
   if(s.k==='willow')blit(c,A.willow[s.n&1],sx-30,38);else if(s.k==='peach')blit(c,A.peach,sx-26,54);else if(s.k==='stall'){blit(c,A.stall,sx-27,66);tang.person(c,sx+4,BY-6,s.who,'down',0,true);c.drawImage(A.stall,0,58,108,34,half(sx-27),95,54,17);}
   else if(s.k==='post'){blit(c,A.post,sx-8,62);const on=p>0.42+(s.n%5)*0.05;[-6,3.5].forEach(d=>{blit(c,A.lamp[on?1:0],sx+d-1,70);if(on)lit.push([sx+d+3,76]);});}
   else{s.w=(s.w||0)+s.v*0.016;tang.person(c,sx+s.w,BY-4,s.who,s.v<0?'left':'right',step(t*5+s.n));}}
  /* the wedding: pipers, the bride in blue-green on her cart, the groom in red */
  const ws=this.wed-x+PX;if(ws>-160&&ws<W+160){const ww=-t*0;['red','red'].forEach((w,i)=>{tang.person(c,ws-54+i*17+ww,BY-2,w,'left',step(t*4+i));R(c,ws-62+i*17,BY-20,7,1.5,GOLD);R(c,ws-64+i*17,BY-21,2,3.5,GOLD);});
   blit(c,A.cart,ws-8,BY-27);R(c,ws+24,BY-44,28,2,INK);R(c,ws+22,BY-46,32,2,RED);R(c,ws+25,BY-42,2,18,DRED);R(c,ws+49,BY-42,2,18,DRED);tang.person(c,ws+38,BY-9,'bride','down',0,true);R(c,ws+25,BY-42,5,14,'#c8322c');R(c,ws+46,BY-42,5,14,'#c8322c');tang.person(c,ws+70,BY-2,'red','left',step(t*4+2));}
  /* gates: the far half first, she runs through, then the near half */
  const G=this.gates.map(q=>({q,sx:X(q)})).filter(o=>o.sx>-80&&o.sx<W+80);
  G.forEach(o=>{this.gateBack(c,o.q,o.sx);const kx=o.sx+GX+15;if(!(this.end&&this.end.k==='out'&&o.q===this.end.q)){tang.person(c,kx,BY-2,'gatelau','left',0);blit(c,A.lamp[1],kx-17,BY-20);R(c,kx-13,BY-21,6,0.5,INK);lit.push([kx-12.5,BY-14]);}});
  {const fx=V.d+88-x+PX;if(fx<W+20){tang.person(c,fx,BY+2,'feng',this.end&&this.end.k==='home'?'left':'down',0);blit(c,A.lamp[1],fx-16,BY-16);R(c,fx-12,BY-17,6,0.5,INK);lit.push([fx-11.5,BY-10]);}}
  for(const o of this.obs){const sx=X(o);if(sx>W+70||sx<-100)continue;this.thing(c,o,sx,t,lit);}
  this.her(c,t);
  /* the near edge of the banners and carpets passes in front of her */
  for(const o of this.obs){const sx=X(o);if(sx>W+70||sx<-100)continue;if(o.k==='carpet')blit(c,A.carpet,sx-1,GY-35+(o.hit?6:0));if(o.k==='banner'){const sw=Math.round(Math.sin(t*4+o.n))*0.5;blit(c,A.banner,sx-1,GY-36+sw+(o.hit?5:0));}}
  this.fx.forEach(f=>{c.globalAlpha=Math.max(0,1-f.t/f.l);if(f.k==='heart'){R(c,f.x,f.y,2,2,'#e84a5f');R(c,f.x+3,f.y,2,2,'#e84a5f');R(c,f.x,f.y+1,5,2,'#e84a5f');R(c,f.x+1,f.y+3,3,1,'#e84a5f');R(c,f.x+2,f.y+4,1,1,'#e84a5f');}else R(c,f.x,f.y,f.k==='hay'?3:f.s,f.k==='hay'?0.5:f.s,f.k==='drop'?'#8fd0e6':f.k==='hay'?'#f3dc8c':'#efd6a8');});c.globalAlpha=1;
  G.forEach(o=>{const d=o.sx-PX;this.gateFront(c,o.q,o.sx,this.end&&this.end.k==='out'?1:d>-26&&d<34?0.42:1);});
  if(this.end&&this.end.k==='out'){const kx=PX-30+Math.min(12,this.end.t*14);tang.person(c,kx,GY+2,'gatelau','right',this.end.t<0.9?step(t*6):0);blit(c,A.lamp[1],kx+7,GY-17);lit.push([kx+11,GY-11]);}
  this.pet.forEach(q=>{R(c,half(q.x),half(q.y+Math.sin(q.p)*3),1.5,1,'#fbd3dc');R(c,half(q.x)+0.5,half(q.y+Math.sin(q.p)*3)+1,1,0.5,'#ea9db4');});
  /* the light: white, gold, rose, then blue with the lanterns coming on */
  const [i,f]=at(p);c.save();c.globalCompositeOperation='multiply';c.fillStyle=rgb(mixc(TINT[i],TINT[Math.min(3,i+1)],f));c.fillRect(-8,-8,W+16,H+16);c.restore();
  if(p>0.35)lit.forEach(([a,b],k)=>this.glow(c,a,b,16+Math.round(Math.sin(t*7+k*2)),0.5*Math.min(1,(p-0.35)*2.4)));
  if(this.boost>0&&!this.end)for(let k=0;k<9;k++){const y=62+(k*37)%84,q=(k*71+t*620)%(W+80);c.globalAlpha=0.5;R(c,W-q,y,26,0.5,'#fff6dc');}c.globalAlpha=1;
  /* the two buttons under her thumb; tapping the picture jumps too */
  if(!this.end)[['slide','SLIDE',158],['jump','JUMP',240]].forEach(([id,s,bx])=>{const on=this.btn&&this.btn.id===id;frame(c,bx,153,74,23,on?'#ffe9a8':'#f4ecd8');R(c,bx+1,173,72,2,'#d9cdb3');const ax=bx+13,ay=164,up=id==='jump';R(c,ax-1,up?ay-1:ay-6,3,7,K);for(let r=0;r<5;r++){const w=9-r*2;R(c,ax+1-Math.ceil(w/2),up?ay-2-r:ay+1+r,w,1,K);}wtxt(c,s,bx+45,164,K,10);});};
 g.thing=function(c,o,sx,t,lit){const sh=(x,w)=>{c.globalAlpha=0.28;R(c,x,GY-1,w,2,INK);R(c,x+2,GY+1,w-4,1,INK);c.globalAlpha=1;},st=Math.floor(t*5+o.n)&3;
  if(o.k==='basket'){sh(sx-2,o.w+3);for(let i=0;i<o.c;i++)blit(c,o.hit?A.fallen:A.basket,sx-1+i*13,o.hit?GY-6:GY-11.5);}
  else if(o.k==='jars'){tang.person(c,sx+13,BY,'8','down',0);R(c,sx-2,BY-22,31,1.5,INK);R(c,sx-2,BY-22,31,0.5,'#c99556');sh(sx-1,29);if(o.hit)blit(c,A.fallen,sx,GY-6);else blit(c,A.bucket,sx-0.5,GY-13);blit(c,A.bucket,sx+15.5,GY-13);if(o.hit){R(c,sx-6,GY-1,20,2,'#9fc6cf');}}
  else if(o.k==='cart'){sh(sx,58);const b=Math.floor(t*4)%2?0.5:0;blit(c,A.cart,sx,GY-28+b*0);}
  else if(o.k==='carpet'){const b=Math.floor(t*2+o.n)%2?0.5:0;tang.person(c,sx-9,GY-7,o.who,'left',0);c.globalAlpha=0.28;R(c,sx+12,GY-5,40,2,INK);c.globalAlpha=1;blit(c,A.camel[Math.floor(t*2.4+o.n)&1],sx-3,GY-53+b);}
  else if(o.k==='banner'){tang.person(c,sx+1,GY-5,'red','left',0);tang.person(c,sx+51,GY-5,'red','left',0);}
  else if(o.k==='dog'){sh(sx+1,13);blit(c,A.dog[Math.floor(t*10)&1],sx-2,GY-14);if(o.done)return;}
  else if(o.k==='him'){const up=o.five?0:Math.floor(t*5)&1,im=tang.sheet('him'),fy=GY-9;c.globalAlpha=0.28;R(c,sx-7,fy-1,14,2,INK);c.globalAlpha=1;
   /* his own sheet without the hanging arm, and the arm up instead, waving */
   if(im){const X0=half(sx)-12,Y0=fy-32;c.imageSmoothingEnabled=false;c.drawImage(im,0,0,48,25,X0,Y0,24,12.5);c.drawImage(im,0,25,33,21,X0,Y0+12.5,16.5,10.5);c.drawImage(im,0,46,48,18,X0,Y0+23,24,9);R(c,X0+16.5,Y0+12.5,0.5,10.5,INK);
    const ax=X0+16+up,ay=Y0+3;R(c,ax,ay,4,11.5,INK);R(c,ax-1,ay+8,4,5,INK);R(c,ax+0.5,ay+0.5,3,10.5,'#7a5236');R(c,ax-0.5,ay+8.5,3,4,'#7a5236');R(c,ax+0.5,ay+0.5,1,10,'#a5754f');R(c,ax+up*0.5,ay-3.5,4,4,INK);R(c,ax+0.5+up*0.5,ay-3,3,3,'#f0c09a');}
   if(!o.five){const b=Math.floor(t*4)&1;for(let r=0;r<4;r++)R(c,sx-r-0.5,GY-52-b+r,r*2+1,1,'#ffd43b');R(c,sx-1.5,GY-48-b,3,4,'#ffd43b');}}
  /* the first basket and the first banner of the first way home show the move */
  if(this.level===1&&o.n<2&&!o.hit&&!o.done&&o.k!=='him'){const up=o.k==='basket',b=Math.floor(t*5)&1,ax=sx+o.w/2,ay=(up?GY-30:GY-50)-b;R(c,ax-6,ay-7,13,14,INK);R(c,ax-5.5,ay-6.5,12,13,'#ffd43b');R(c,ax-0.5,ay-(up?1:4),2,6,INK);for(let r=0;r<4;r++)R(c,ax+0.5-(3-r)-0.5,up?ay-2-(r):ay+1+r,(3-r)*2+1,1,INK);}};
 g.her=function(c,t){const im=tang.sheet('her'),fy=GY-this.y;c.globalAlpha=0.3;const sw=this.y>0?Math.max(4,8-this.y/8):8;R(c,PX-sw,GY-1,sw*2,2,INK);c.globalAlpha=1;if(!im)return;
  if(this.hurt>0){const q=pose('trip');blit(c,q,PX-17,GY-32+Math.round(Math.sin(t*30)));for(let k=0;k<3;k++){const a=t*7+k*2.1;R(c,PX+16+Math.cos(a)*7,GY-34+Math.sin(a)*2.5,1.5,1.5,'#ffd43b');}return;}
  if(this.safe>0&&Math.floor(t*16)%2&&!this.end)c.globalAlpha=0.55;
  if(this.slide>0&&this.y<=0)blit(c,pose('slide'),PX-14,GY-19.5);
  else{const still=this.end&&(this.end.k==='out'||this.slide<=0),f=still?0:this.y>0?1:Math.floor(this.x/10)&3;tang.person(c,PX,fy,'her',this.end&&this.end.k==='out'&&this.end.t>1?'left':'right',f,true);}
  c.globalAlpha=1;};
 /* the count, big enough to read while she runs, and the way home with its gates */
 g.hud=function(c){const n=this.count,city=n>600,b=this.pulse>0.5?1:0,late=!city&&n<=120;frame(c,4,4,76,26,late?'#f7c9b8':'#fdf8ec');blit(c,A.drum,7-b*0.5,8-b);txt(c,String(city?n-600:n),50,13,late?RED:K,18);wtxt(c,city?'city gates':'ward gates',49,23.5,'#6a5a4a',9);
  const x0=88,w=150,y=11,X=d=>x0+Math.round(d/this.L.d*w);R(c,x0-3,y-5,w+12,13,INK);R(c,x0-2,y-4,w+10,11,'#fdf8ec');R(c,x0,y+1,w,2,'#d9b480');R(c,x0,y+1,Math.min(w,X(this.x)-x0),2,RED);
  this.gates.forEach(q=>{const gx=X(q.x),shut=q.q>=1;R(c,gx-2,y-2,5,7,INK);R(c,gx-1,y-1,3,6,shut?RED:q.q>0?'#ffb347':'#fff');});
  const hx=Math.min(x0+w+3,X(this.x));R(c,hx-2,y-3,5,8,INK);R(c,hx-1,y-2,3,6,'#cf4a40');R(c,hx-1,y-2,3,2,'#f5d2b8');};
 g.allLines=function(){return [['gatelau',LINES.start],['gatelau',LINES.last]];};
 return g;
});
FROM.bride=['passer-lily','skirt','#2f7f7a'];
/* loaded after the town (the checks do that): put the run on its spot now */
if(window.Breaks&&Breaks.attach)Breaks.attach();
})();
