/* EnglishTown: Central Square, March's place ("Yes, yes, yes", plans/story.md). 80 by 45 tiles: the downtown of the new
   city, one minibus stop east of Market Lane. Layout from plans/03-march/march-plan.md section 3 (layout brief) and
   plans/world-plan.md "Mar: Central Square": Old Library Steps, City Garden and Bank Street along the top; the Minibus
   Terminus on the west (the way in from Market Lane); the square in the middle with the fountain; the Grand Hotel on
   Hotel Corner (front desk, Terrace Café, the staff door round the side); Arcade Passage along the south side of the
   square and Terrace Row below it, the loading area in the south west. Every building faces down onto the street in
   front of its door (3/4 view). In March a film stands on it: game/places/film-set.js adds the Tang gate, the set, the
   trucks and their people for that month only and changes them by the day; this file is the square without the film.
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
 if(!Props.defs.fountain)def('fountain',{fw:4,fh:2,shadow(c,w,h){Pix.ellipse(c,w/2+6,-h/2+6,w/2,h/2,'rgba(36,28,72,.2)')},draw(c,w,h,_,t){const cx=w/2,s=t||0;
  Pix.ellipse(c,cx,-h/2+2,w/2,h/2,K);Pix.ellipse(c,cx,-h/2+2,w/2-1,h/2-1,'#cfc6b4');Pix.ellipse(c,cx,-h/2+4,w/2-6,h/2-6,'#6f9fd8');Pix.ellipse(c,cx,-h/2+5,w/2-10,h/2-10,'#8ab8ea');
  r(c,cx-5,-h/2-34,10,36,K);r(c,cx-4,-h/2-33,8,34,'#d8d0bf');r(c,cx-4,-h/2-33,3,34,'#ece6d8');
  Pix.ellipse(c,cx,-h/2-36,14,5,K);Pix.ellipse(c,cx,-h/2-36,13,4,'#e6dfd0');Pix.ellipse(c,cx,-h/2-37,6,2,'#f3c9d6');
  for(let i=0;i<6;i++){const ph=(s*1.4+i/6)%1,x=cx+(i%2?-1:1)*(6+ph*20),y=-h/2-38+ph*30-Math.sin(ph*Math.PI)*10;r(c,Math.round(x),Math.round(y),2,3,'#dff3ff')}}});
 // a stone chess table with two stools (City Garden)
 if(!Props.defs['chess-table'])def('chess-table',{fw:2,draw(c,w){Pix.box(c,6,-26,w-12,8,12,'#cfc6b4','#a99f8c');for(let j=0;j<2;j++)for(let i=0;i<4;i++)if((i+j)%2)r(c,10+i*((w-20)/4),-25+j*3,(w-20)/4,3,'#6f6a5e');
  r(c,w/2-3,-14,6,14,K);r(c,w/2-2,-14,4,13,'#a99f8c');Pix.box(c,0,-12,8,4,8,'#a99f8c','#8a8170');Pix.box(c,w-8,-12,8,4,8,'#a99f8c','#8a8170')}});
 // the bank's cash machine in the wall of Bank Street
 if(!Props.defs['cash-machine'])def('cash-machine',{draw(c){Pix.box(c,4,-44,24,6,38,'#3d4f6e','#2b3e5c');o(c,8,-40,16,10,'#9fe0c8');r(c,10,-26,12,2,K);r(c,9,-20,14,6,'#ccd1d7');r(c,12,-18,8,1,'#2b2b2b')}});
 // the fountain's two low steps, flat stone she can stand on (she and Daniel rehearse there)
 if(!Props.defs['fountain-steps'])def('fountain-steps',{fw:8,fh:5,flat:true,solid:false,shadow:false,draw(c,w,h){const cx=w/2,cy=-h/2+4;
  for(const[rx,ry,a,b]of[[w/2-2,h/2-6,'#b9ae98','#e2dac8'],[w/2-26,h/2-22,'#a99f8c','#ece6d8']]){Pix.ellipse(c,cx,cy+5,rx,ry,'rgba(42,26,18,.55)');Pix.ellipse(c,cx,cy+4,rx-1,ry,a);Pix.ellipse(c,cx,cy,rx-1,ry-1,b);
   c.fillStyle=a;for(let i=0;i<14;i++){const g=i/14*Math.PI*2+.2;for(let k=.84;k<.98;k+=.03)c.fillRect(Math.round(cx+Math.cos(g)*rx*k),Math.round(cy+Math.sin(g)*ry*k),2,1)}}}});
 // the ice cream cart: a pink and white box on two wheels, a striped umbrella, cones in a rack
 if(!Props.defs['ice-cart'])def('ice-cart',{fw:2,draw(c,w){Pix.disc(c,14,-8,8,K);Pix.disc(c,14,-8,6,'#5e6470');Pix.disc(c,14,-8,3,'#e0e3e6');Pix.disc(c,50,-8,8,K);Pix.disc(c,50,-8,6,'#5e6470');Pix.disc(c,50,-8,3,'#e0e3e6');
  Pix.box(c,0,-46,64,14,28,'#fff5f8','#f3c9d6');for(let i=0;i<8;i++)r(c,1+i*8,-31,4,24,'#fff5f8');r(c,1,-9,62,2,'#b0527a');
  for(const[x,col]of[[6,'#fbf0d6'],[20,'#e8a0b4'],[34,'#8a5a32']]){Pix.ellipse(c,x+5,-40,6,3,K);Pix.ellipse(c,x+5,-40,5,2,col)}
  // a big cone painted on the front
  for(let i=0;i<12;i++)r(c,26+(i>>1),-20+i,12-(i>>1)*2,1,i%3?'#dca079':'#8a5a32');Pix.disc(c,31,-23,5,K);Pix.disc(c,31,-23,4,'#ffffff');r(c,29,-26,3,2,'#f3c9d6');
  r(c,54,-108,4,64,K);r(c,55,-107,2,62,'#ccd1d7');const cx=44;for(let j=0;j<20;j++){const k=Math.round(38*Math.sqrt(1-Math.pow(1-(j+1)/20,2)));r(c,cx-k-1,-120+j,k*2+2,1,K);for(let x=-k;x<k;x++){const u=Math.floor((x/k+1)*4);r(c,cx+x,-120+j,1,1,u%2?'#e8a0b4':'#fff5f8')}}
  for(let i=0;i<8;i++){r(c,cx-38+i*9.5,-100,9,5,K);r(c,cx-37+i*9.5,-100,7,4,i%2?'#c97a98':'#e6d8dc')}r(c,cx-1,-124,3,4,K)}});
 // City Garden's statue: a bronze lady reading on a stone block; and the bandstand, a small round roof on white posts
 if(!Props.defs['garden-statue'])def('garden-statue',{fw:2,shadow(c){window.View.oval(c,36,-4,34,7,.28)},draw(c){Pix.box(c,4,-40,56,14,26,'#d8d0bf','#a99f8c');r(c,0,-6,64,6,K);r(c,1,-5,62,4,'#cfc6b4');r(c,18,-20,28,9,K);r(c,19,-19,26,7,'#c0861a');r(c,19,-19,26,2,'#f1d413');
  const D='#2f5f56',M='#4a8a7c',L='#7fc0ac';r(c,22,-62,20,28,K);r(c,23,-61,18,26,M);r(c,23,-61,5,26,L);r(c,37,-61,4,26,D);for(const x of[30,34])r(c,x,-46,1,11,D);r(c,23,-88,18,28,K);r(c,24,-87,16,27,M);r(c,24,-87,4,26,L);r(c,36,-87,4,26,D);r(c,20,-84,6,16,K);r(c,21,-83,4,14,L);r(c,38,-84,6,16,K);r(c,39,-83,4,14,D);
  r(c,22,-75,20,9,K);r(c,23,-74,9,7,'#a8dccb');r(c,33,-74,8,7,L);Pix.disc(c,32,-95,8,K);Pix.disc(c,32,-95,7,M);r(c,27,-99,4,6,L);Pix.disc(c,36,-101,4,K);Pix.disc(c,36,-101,3,D)}});
 if(!Props.defs.bandstand)def('bandstand',{fw:4,fh:2,shadow(c,w,h){Pix.ellipse(c,w/2+8,-h/2+8,w/2,h/2,'rgba(36,28,72,.24)')},draw(c,w,h){const cx=w/2,by=-h/2;
  Pix.ellipse(c,cx,by+6,w/2,h/2-4,K);Pix.ellipse(c,cx,by+5,w/2-1,h/2-5,'#b8ad98');Pix.ellipse(c,cx,by-3,w/2-1,h/2-6,K);Pix.ellipse(c,cx,by-4,w/2-2,h/2-7,'#c9955f');for(let i=-3;i<4;i++)r(c,cx-50,by-4+i*6,100,1,'#a87444');
  const post=(x,y)=>{r(c,x-3,y-86,7,86,K);r(c,x-2,y-85,5,84,'#f3efe2');r(c,x+1,y-85,2,84,'#cfc6b4')};post(cx-44,by-16);post(cx+44,by-16);post(cx-16,by-22);post(cx+16,by-22);
  for(const s of[-1,1])for(let i=0;i<5;i++){r(c,cx+s*(22+i*8)-1,by+4-i*3,3,18,K);r(c,cx+s*(22+i*8),by+5-i*3,1,16,'#f3efe2')}for(const s of[-1,1]){r(c,cx+(s<0?-58:20),by-1,38,4,K);r(c,cx+(s<0?-57:21),by,36,2,'#f3efe2')}
  post(cx-56,by+4);post(cx+56,by+4);post(cx-20,by+20);post(cx+20,by+20);
  for(let j=0;j<44;j++){const k=Math.round(4+66*Math.pow((j+1)/44,.8)),y=by-112+j;r(c,cx-k-1,y,k*2+3,1,K);for(let q=0;q<8;q++){const a=cx-k+Math.round(q*k/4),b=cx-k+Math.round((q+1)*k/4);r(c,a,y,Math.max(1,b-a),1,Pix.shade(q%2?'#2f6c5a':'#3f8a72',q<3?.14:q>5?-.2:0))}}
  r(c,cx-71,by-69,143,9,K);r(c,cx-70,by-68,141,6,'#f3efe2');for(let i=0;i<14;i++)r(c,cx-68+i*10,by-63,6,5,'#f3efe2');Pix.disc(c,cx,by-114,5,K);Pix.disc(c,cx,by-114,4,'#e8bc42')}});
 // the square's clock on a post
 if(!Props.defs['clock-post'])def('clock-post',{shadow(c){window.View.oval(c,18,-2,9,3,.3)},draw(c){r(c,14,-50,4,50,K);r(c,15,-50,2,49,'#424532');Pix.disc(c,16,-56,11,K);Pix.disc(c,16,-56,10,'#f3efe2');r(c,15,-62,2,7,K);r(c,15,-56,7,2,K)}});
}

/* ---------- two buildings of their own (kinds only this place uses) ---------- */
if(window.Town&&window.Pix&&window.View){const D=Town.drawers=Town.drawers||{},Pix=window.Pix,View=window.View,r=Pix.r,o=Pix.o,K=Pix.K,sh=Pix.shade,TS=32;
 const lit=()=>!!(window.Light&&Light.dark&&Light.dark('out'));
 // each front is painted once by day and once with its windows lit, then copied
 const made={};function once(key,w,h,paint){let k=made[key];if(k)return k;k=made[key]=document.createElement('canvas');k.width=w;k.height=h;const c=k.getContext('2d');c.imageSmoothingEnabled=false;c.translate(20,h-6);paint(c);return k}
 let G=null;const glass={};// the glass of each front, for the evening light (js/core/light.js), measured from the building's bottom left
 function shine(c,b,H){const L=window.Light,id='bld-'+b.id;if(!L||!L.setWindows||!glass[b.kind])return;L.setWindows(id,glass[b.kind].filter((q,i)=>i%3===0).map(([x,y,w,h])=>[x,y+H,w,h]));L.building(id,{naturalWidth:b.w*TS,naturalHeight:H},b.x*16,(b.y+b.h)*16-H/2);L.windows(c,id,0,-H)}
 function pane(c,x,y,w,h,on,arch){if(G)G.push([x,y,w,h]);r(c,x-3,y-3,w+6,h+7,'#b8a888');r(c,x-2,y-2,w+4,h+4,K);if(arch){r(c,x+2,y-6,w-4,4,K);r(c,x+3,y-5,w-6,4,on?'#ffd98a':'#a9d4f5')}
  r(c,x,y,w,h,on?'#ffcf74':'#6f93b8');r(c,x,y,w,h>>1,on?'#ffe3a0':'#a9d4f5');r(c,x+2,y+2,3,h-6,on?'#fff3cf':'#e8f4fb');r(c,x+(w>>1)-1,y,2,h,'#8a6a24');r(c,x,y+(h>>1)-1,w,2,'#8a6a24');r(c,x-4,y+h+2,w+8,4,K);r(c,x-3,y+h+2,w+6,2,'#f3efe2')}
 // the Grand Hotel: a cream front of three floors with a brass canopy, and its plain side wing on the square (the blank wall)
 D.grandhotel=function(c,b,glow){const on=lit(),W=b.w*TS,H=b.h*TS,wing=7*TS,dx=(b.dx-b.x)*TS;
  c.drawImage(once('hotel'+on,W+40,H+40,k=>{G=glass[b.kind]=[];const top=-H+34,L=wing;
   // the wing: one storey lower, no windows, only courses of stone, a downpipe and a small service lamp
   r(k,0,top+14,wing+2,-top-14,K);r(k,1,top+15,wing,-top-16,'#e9e0cc');for(let y=top+30;y<-14;y+=12){r(k,1,y,wing,1,'#d8cdb4');for(let x=((y/12|0)%2)*14+6;x<wing;x+=28)r(k,x,y,1,12,'#d8cdb4')}
   for(let i=0;i<26;i++)r(k,4+(Pix.hash(i,3,5)*(wing-14)|0),top+24+(Pix.hash(i,7,6)*(-top-50)|0),5,2,i%2?'#dfd5bf':'#f3ecdc');
   r(k,-5,top+4,wing+8,13,K);r(k,-4,top+5,wing+6,7,'#f3efe2');r(k,-4,top+12,wing+6,3,'#b8a888');r(k,-2,top-6,wing+4,11,K);r(k,-1,top-5,wing+2,9,'#6f5a48');r(k,-1,top-5,wing+2,2,'#8d7663');
   r(k,1,-14,wing,13,'#b8a888');r(k,1,-14,wing,2,'#d8cdb4');r(k,8,top+16,5,-top-18,K);r(k,9,top+16,3,-top-18,'#8c8f92');r(k,9,top+16,1,-top-18,'#ccd1d7');for(const y of[top+50,top+110])r(k,6,y,9,3,'#5e6470');
   // the hotel itself
   r(k,L,top-12,W-L,-top+12,K);r(k,L+1,top-11,W-L-2,-top+10,'#f3efe2');for(let y=top+2;y<-56;y+=8)r(k,L+1,y,W-L-2,1,'#e6dfcc');
   for(let i=0;i<9;i++){r(k,L+1,top+i*22,10,12,'#dcd2ba');r(k,W-11,top+i*22,10,12,'#dcd2ba')}
   // the mansard roof with round windows and two flags
   for(let j=0;j<34;j++){const k2=Math.round((33-j)*.35);r(k,L-6+k2-1,top-46+j,W-L+12-k2*2+2,1,K);r(k,L-6+k2,top-46+j,W-L+12-k2*2,1,j%7===6?'#4a2e20':j<8?'#80553a':'#69432c')}
   r(k,L-8,top-13,W-L+16,9,K);r(k,L-7,top-12,W-L+14,4,'#fbf6e8');r(k,L-7,top-8,W-L+14,3,'#b8a888');
   for(let i=0;i<5;i++){const x=L+44+i*74;Pix.disc(k,x,top-28,10,K);Pix.disc(k,x,top-28,9,'#d8cdb4');Pix.disc(k,x,top-28,6,on?'#ffd98a':'#85aacc');r(k,x-3,top-32,3,3,on?'#fff3cf':'#cfe7f7')}
   // two rows of tall windows with little balconies
   for(let i=0;i<8;i++){const x=L+22+i*45;pane(k,x,top+8,22,30,on&&i%3!==1,1);if(i!==4&&i!==5||1){pane(k,x,top+62,22,28,on&&i%4!==2);r(k,x-7,top+88,36,3,K);for(let j=0;j<8;j++)r(k,x-6+j*5,top+80,1,9,K);r(k,x-7,top+79,36,2,K)}}
   r(k,L+1,top+100,W-L-2,3,'#b8a888');r(k,L+1,top+98,W-L-2,2,'#fbf6e8');
   // ground floor: big windows, base course
   for(const x of[L+18,L+66,W-130,W-82,W-46])if(Math.abs(x+16-dx-16)>58)pane(k,x,-70,x===W-46?26:36,46,on);
   r(k,L+1,-10,W-L-2,9,'#b8a888');r(k,L+1,-11,W-L-2,2,'#d8cdb4');
   // the revolving door in a dark frame, brass canopy, the name in gold on dark wood
   r(k,dx-22,-74,76,74,K);r(k,dx-21,-73,74,72,'#5e3a24');r(k,dx-16,-68,64,67,on?'#ffcf74':'#7fa6c4');r(k,dx-16,-68,64,20,on?'#ffe3a0':'#a9d4f5');for(const x of[-16,4,26,46])r(k,dx+x,-68,3,67,'#c0861a');r(k,dx-16,-36,64,3,'#c0861a');
   r(k,dx-44,-88,120,20,K);r(k,dx-43,-87,118,18,'#8a6a24');r(k,dx-43,-87,118,4,'#f1d413');r(k,dx-43,-73,118,3,'#5e4a14');for(let i=0;i<9;i++)r(k,dx-36+i*13,-80,3,3,on?'#fff6c0':'#e8bc42');
   r(k,dx-40,-68,4,68,K);r(k,dx-39,-68,2,67,'#e8bc42');r(k,dx+68,-68,4,68,K);r(k,dx+69,-68,2,67,'#e8bc42');
   r(k,dx-30,-1,92,6,K);r(k,dx-29,-1,90,4,'#8e1c22')}),-20,-H-34);
  const w=View.text(b.name,27,'#f1d413').width+22,cx=dx+16;o(c,Math.round(cx-w/2),-120,w,28,'#3a241a');r(c,Math.round(cx-w/2)+1,-119,w-2,2,'#8a6a24');View.label(c,b.name,cx,-106,27,'#f1d413','#1c120c');
  if(glow){r(c,dx-24,-94,80,4,'#f1d413')}shine(c,b,H+20)};
 // the town hall: six columns on wide steps, a pediment with a round clock, tall doors; notices are pinned on the right door
 D.townhall=function(c,b,glow){const on=lit(),W=b.w*TS,H=b.h*TS;c.drawImage(once('townhall'+on,W+40,H+30,k=>{G=glass[b.kind]=[];const top=-H+52;
   r(k,0,top,W,-top,K);r(k,1,top+1,W-2,-top-2,'#d9d2c2');for(let y=top+10;y<-20;y+=10)r(k,1,y,W-2,1,'#c8bfab');
   // the pediment
   for(let j=0;j<44;j++){const s=Math.round((43-j)*2.4);r(k,s-7,top-44+j,W-s*2+14,1,K);if(j>1)r(k,s-5,top-44+j,W-s*2+10,1,j>38?'#b8a888':'#ece6d8')}
   r(k,-7,top,W+14,9,K);r(k,-6,top+1,W+12,4,'#f7f2e6');r(k,-6,top+5,W+12,3,'#b8a888');
   Pix.disc(k,W/2,top-17,13,K);Pix.disc(k,W/2,top-17,12,'#c0861a');Pix.disc(k,W/2,top-17,10,on?'#ffe9a8':'#f7f2e6');r(k,W/2-1,top-24,2,8,K);r(k,W/2,top-17,6,2,K);
   // behind the columns: tall windows and the doors
   for(const x of[30,170])pane(k,x,top+28,24,44,on);
   r(k,W/2-25,-88,50,76,K);r(k,W/2-24,-87,48,74,'#2f5a3a');r(k,W/2-24,-87,48,3,'#5aa95e');r(k,W/2-1,-87,2,74,K);for(const x of[-19,5])for(const y of[-80,-48])o(k,W/2+x,y,14,26,'#264a30');r(k,W/2-6,-50,3,5,'#f1d413');r(k,W/2+4,-50,3,5,'#f1d413');
   for(const x of[8,56,86,W-98,W-68,W-20]){r(k,x-1,top+9,14,-top-21,K);r(k,x,top+9,12,-top-22,'#e6dfd0');r(k,x,top+9,4,-top-22,'#fbf8f0');r(k,x+9,top+9,3,-top-22,'#b8ad98');r(k,x-3,top+9,18,5,K);r(k,x-2,top+10,16,3,'#f7f2e6');r(k,x-3,-19,18,6,K);r(k,x-2,-18,16,4,'#cfc6b4')}
   // the steps
   for(let i=0;i<3;i++){r(k,-6+i*4,-3-i*5,W+12-i*8,7,K);r(k,-5+i*4,-2-i*5,W+10-i*8,4,i%2?'#d8d0bf':'#ece6d8')}}),-20,-H-24);
  const w=View.text(b.name,18,'#ffffff').width+18;View.label(c,b.name,W/2,-H+66,18,'#4a3a2a','#f7f2e6');shine(c,b,H+20);void w}}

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
g.rect(63,14,15,1,'r').rect(58,22,20,8,'r');
// Arcade Passage: a covered lane behind the small shops; Terrace Row below it
g.rect(15,34,62,2,'a');
// the loading area in the south west (the film's Crew Base in March) and its road south
g.rect(1,36,18,8,'=');
// the way out west stays open ground under its barrier
g.rect(0,22,1,2,'=');

/* ---------- buildings ---------- */
const B=[
 // Old Library Steps: the library, English Corner inside
 {id:'library',name:'Library',kind:'school',x:7,y:3,w:10,h:7,dx:12,wall:'#e6dcc6',band:'#2f5a3a',roof:'#5e5a52',open:1,npc:'may',who:'Miss Bell',voice:'bell',say:'Welcome to English Corner! Everyone here is new.'},
 {id:'bookcart',name:'Books',kind:'stall',x:19,y:7,w:4,h:3,wall:'#f3efe2',band:'#3d6895',roof:'#85aacc'},
 // Bank Street
 {id:'bank',name:'Bank',kind:'shop',x:58,y:3,w:6,h:6,dx:61,wall:'#e6eef6',band:'#2b3e5c',roof:'#3d4f6e',open:1,npc:'passer-lee',who:'Victor',voice:'victor',say:'Good morning. Please take a number.'},
 {id:'post',name:'Post office',kind:'shop',x:65,y:3,w:6,h:6,dx:68,wall:'#f6e8d6',band:'#ce2e32',roof:'#8a4a32',awning:['#ce2e32','#fbf0d6'],open:1,npc:'grandma',who:'Rose',voice:'rose',say:'Hello, love! Stamps are on the left.'},
 // the town hall: its doors stay shut to her (dy is up on the steps); the notices on the door are the spot 'townhall'
 {id:'townhalldoor',name:'Town Hall',kind:'townhall',x:72,y:3,w:7,h:6,dx:75,dy:7,wall:'#d9d2c2',band:'#4a3a2a',roof:'#ece6d8'},
 // the Minibus Terminus: the ticket booth (talked to through its window)
 {id:'terminus',name:'Tickets',kind:'stall',x:4,y:16,w:5,h:4,dx:6,wall:'#faeb66',band:'#2f6c5a',roof:'#3f8a52',open:1,npc:'driver',who:'Mr Shum',voice:'shum',say:'Market Lane! Every ten minutes! Mind the step!'},
 // Hotel Corner: the Grand Hotel's front door (front desk), the Terrace Café on the square, the staff door round the side
 {id:'lobby',name:'Grand Hotel',kind:'grandhotel',x:58,y:15,w:19,h:7,dx:71,wall:'#f3efe2',band:'#8a6a24',roof:'#5e3a24',awning:['#8a6a24','#f3efe2'],open:1,npc:'office-man',who:'Mr Hugo',say:'Good afternoon, miss. Welcome to the Grand Hotel.'},
 {id:'terrace',name:'Terrace Cafe',kind:'shop',x:63,y:23,w:7,h:5,dx:66,wall:'#fbf0d6',band:'#2f6c5a',roof:'#5e3a24',awning:['#2f6c5a','#fbf0d6'],open:1,npc:'boutique-owner',who:'Ms Grace',voice:'grace',say:'We are busy. Walk quickly, smile, and never run.'},
 {id:'staff',name:'Staff',kind:'shop',x:72,y:25,w:5,h:4,dx:74,wall:'#d6dfe6',band:'#3d4f6e',roof:'#6f6a5e',open:1,npc:'student',who:'Nora',voice:'nora',say:"Staff only! Oh, it's you. Come in."},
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
add('fountain-steps',35,18);add('fountain',37,19);
[[32,17],[43,17],[32,25],[43,25]].forEach(([x,y])=>add('bench',x,y));
add('clock-post',27,15);add('stall-news',20,15);add('bin',25,27);add('bin',50,27);
[[16,14],[16,28],[52,15]].forEach(([x,y])=>add('planter',x,y));
// City Garden: trees, the chess tables, the statue's plinth (a planter for now), benches by the paths
[[29,2],[38,2],[46,2],[54,2],[29,10],[38,10],[46,10],[54,10]].forEach(([x,y])=>add('tree',x,y));
add('chess-table',31,3);add('chess-table',35,3);add('bench',48,4);add('bench',46,9);add('flowers',44,4);add('flowers',44,9);add('garden-statue',51,4);add('bandstand',49,9);add('flowers',50,5);add('flowers',53,5);
// Bank Street: the cash machine by the bank, a mailbox by the post office
add('cash-machine',64,8);add('mailbox',71,8);
// the library: a book cart, two planters on the steps
add('planter',5,11);add('planter',18,11);
// the terminus: a parked minibus, the stop sign, the ferry sign that sends tourists the wrong way, a bench
add('bus',2,27,{w:3});add('sign-stop',10,26);add('sign-ferry',12,20);add('bench',10,28);
// the Terrace: tables out on the square, the lamp by the table for two
add('cafe-table',59,23);add('cafe-table',61,25);add('cafe-table',59,27);add('cafe-table',61,28);add('street-lamp',62,24);
// street lamps round the square
[[15,20],[15,27],[26,14],[48,14],[26,29],[48,29],[57,22],[66,13],[17,35],[44,35],[70,35]].forEach(([x,y])=>add('street-lamp',x,y));
// Terrace Row: an ice cream cart is a crate stack for now
// the loading area: crates by the wall
add('ice-cart',55,38);add('crates',2,37);add('crates',4,37);add('crates',9,42);add('planter',28,40);add('planter',42,40);

/* ---------- ways out ---------- */
const exits=[
 {id:'west',x:0,y:22,w:1,h:2,bx:1,by:22,to:'market-lane',name:'Market Lane',month:3,closed:'The minibus to Market Lane leaves from here.'},
 {id:'park',x:41,y:0,w:2,h:1,bx:41,by:1,to:'green-park',name:'Green Park',month:4,closed:'The park opens in April.'}];

/* ---------- named areas (the map shows these names) and spots ---------- */
const areas=[
 {id:'library-steps',name:'Old Library Steps',x:1,y:1,w:26,h:13},
 {id:'city-garden',name:'City Garden',x:27,y:1,w:30,h:13},
 {id:'bank-street',name:'Bank Street',x:57,y:1,w:22,h:13},
 {id:'terminus',name:'Minibus Terminus',x:1,y:14,w:14,h:22},
 {id:'square',name:'Central Square',x:15,y:14,w:43,h:16},
 {id:'hotel-corner',name:'Hotel Corner',x:58,y:14,w:21,h:16},
 {id:'arcade',name:'Arcade Passage',x:15,y:30,w:64,h:6},
 {id:'loading',name:'Loading Area',x:1,y:36,w:18,h:8},
 {id:'terrace-row',name:'Terrace Row',x:19,y:36,w:60,h:8}];
const spots=[
 {id:'chess-tables',name:'Chess tables',x:31,y:3,w:3,h:2},
 {id:'chess-tables-2',name:'Chess tables',x:35,y:3,w:3,h:2},
 {id:'fountain-rim',name:'The fountain',x:37,y:21,w:4,h:1,word:'fountain'},
 {id:'fountain',name:'The fountain',x:42,y:19,w:2,h:2},
 {id:'bus-stop',name:'Minibus stop',x:9,y:25,w:2,h:3},
 {id:'garden-gate',name:'Green Park gate',x:41,y:1,w:2,h:2,say:'The park opens in April.'},
 {id:'kiosk',name:'News kiosk',x:20,y:16,w:2,h:1,say:'Newspapers, maps and phone cards.'},
 {id:'steps',name:'Fountain steps',x:35,y:19,w:2,h:2},
 {id:'cart',name:'Ice cream',x:55,y:39,w:2,h:1},
 {id:'townhall',name:'Town hall',x:74,y:9,w:3,h:1}];
// what she reads or hears at a spot of the square itself; a game that belongs there replaces it (Breaks, the month's jobs)
const says=(id,who,line,voice)=>{const s=spots.find(x=>x.id===id);if(s)s.act=()=>window.UI&&UI.say?UI.say(who,line,voice||'nar',''):Promise.resolve()};
says('kiosk','News kiosk','Good morning! Newspapers, maps and phone cards.');
says('cart','Ice cream cart','One ice cream? Vanilla or strawberry?');
says('townhall','Town hall','The office is open from Monday to Friday.');

/* ---------- people standing outdoors ----------
   Finn is the fountain's lesson (shop 'fountain'): talking to him starts it on the days it is the stop. Tom and Anna,
   the lost tourists, stand outside the hotel; Old Mr Jin sits by the chess tables (the game is at the spot beside him). */
const mar=()=>window.ET&&ET.S&&ET.S().month===3;
const people=[
 {id:'finn',shop:'fountain',who:'look-11',x:33,y:21,dir:'down',name:'Finn',voice:'finn',say:['La la la... Oh, hi! Any requests?','This song is about the square. Everyone is in it.','Coins in the hat, please! Just kidding.']},
 {id:'tourists',who:'look-3',x:73,y:23,dir:'down',name:'Tom',voice:'tom',when:mar,say:['Excuse me! Where is the station?','We went to the ferry. Again!','This city is so big!']},
 {id:'jin',who:'passer-lee',x:29,y:4,dir:'right',name:'Old Mr Jin',voice:'jin',say:['Five in a row. Black goes first.','Nobody beats me on Sundays.']},
 {id:'doorman',who:'waiter',x:68,y:22,dir:'down',name:'Doorman',voice:'doorman',say:['Good afternoon! Welcome to the Grand Hotel.','The Terrace is round the corner, miss.']}];

/* ---------- town life (js/alive.js) ---------- */
const alive={
 lamps:[[15,20],[15,27],[26,14],[48,14],[26,29],[48,29],[57,22],[66,13],[17,35],[44,35],[70,35],[62,24]],
 benches:[[32,17],[43,17],[32,25],[43,25],[48,4],[46,9],[10,28]],
 flowers:[[44,4],[44,9]],
 secrets:[],
 walkers:{},
 cats:[[22,12,'sleep'],[58,13],[12,33,'sleep']],
 fountain:null};

/* ---------- where he waits in the evening (ui/parts/pickup.js; the nights are in plans/story.md, March) ----------
   {tx, ty}: where he stands; with: where someone stands beside him on nights that name one. */
const wait={
 steps:{tx:35,ty:20,where:'the fountain steps',with:{tx:34,ty:20}}, sidedoor:{tx:71,ty:28,where:"the Terrace's side door",with:{tx:71,ty:29}}, minibus:{tx:9,ty:27,where:'the minibus stop',with:{tx:9,ty:28}},
 terminus:{tx:9,ty:24,where:'the minibus terminus',with:{tx:10,ty:24}}, library:{tx:12,ty:12,where:'the library',with:{tx:13,ty:12}}, ferry:{tx:12,ty:22,where:'the ferry gate',with:{tx:13,ty:22}},
 fountain:{tx:36,ty:23,where:'the fountain',with:{tx:35,ty:23}}, hotel:{tx:69,ty:23,where:'the hotel',with:{tx:70,ty:23}}, bank:{tx:60,ty:10,where:'the bank',with:{tx:59,ty:10}},
 kiosk:{tx:22,ty:17,where:'the news kiosk',with:{tx:23,ty:17}}, staffdoor:{tx:75,ty:30,where:'the staff door',with:{tx:76,ty:30}}, lamp:{tx:61,ty:24,where:'the big lamp',with:{tx:60,ty:24}},
 cashmachine:{tx:64,ty:10,where:'the cash machine',with:{tx:63,ty:10}}, garden:{tx:48,ty:6,where:'the City Garden',with:{tx:49,ty:6}}, post:{tx:67,ty:10,where:'the post office',with:{tx:69,ty:10}},
 desk:{tx:70,ty:23,where:'the hotel',with:{tx:72,ty:23}}, arcade:{tx:51,ty:35,where:'the arcade',with:{tx:52,ty:35}}};

Places.add({id:'central-square',title:'Central Square',month:3,W,H,ground:g,paved:'.arpt',areas,B,things:T,people,exits,spots,wait,
 start:{tx:12,ty:23},BF:{tx:10,ty:24},DRIVER:{tx:8,ty:24},busStop:{tx:9,ty:23},
 lost:[[20,20],[30,27],[45,22],[55,18],[12,13],[40,8],[62,12],[70,32],[30,35],[55,42]],
 alive,
 city:{x:.6,y:.55}});
if(window.Breaks&&Breaks.attach)Breaks.attach();

/* ---------- wide things ----------
   town.js leaves out a thing whose top-left tile is well off the screen. The gate, the painted rooms and the rows of chairs
   are so wide that their right side would still be showing, so here every wide thing is drawn while any of it can be seen.
   box: [x0, y0, x1, y1] in tiles, for a thing that reaches further than its footprint (a cable). */
if(window.Town&&Town.queue&&Town.lights&&window.View&&window.Props){
 const missed=f=>{const V=window.View,x0=V.cam[0]/16,y0=V.cam[1]/16,x1=x0+V.UW/16,y1=y0+V.UH/16;(Town.things||[]).forEach(t=>{const[w,h]=Props.foot(t);if(w<4&&!t.box)return;
   if(t.x>=x0-7&&t.x<=x1+7&&t.y>=y0-2&&t.y<=y1+7)return;const b=t.box||[t.x-2,t.y-6,t.x+w+2,t.y+h];if(b[2]>=x0&&b[0]<=x1&&b[3]>=y0&&b[1]<=y1)f(t)})};
 const queue=Town.queue,lights=Town.lights,here=()=>Town.place==='central-square';
 Town.queue=function(c,t,glow){queue.apply(Town,arguments);if(here())missed(q=>Props.place(c,q,t))};
 Town.lights=function(c,t,dark){lights.apply(Town,arguments);if(here())missed(q=>Props.light(c,q,t,dark))}}

/* ---------- the town map (ui/parts/townmap.js) ----------
   It draws the ground, trees, benches and buildings itself. The square's own things (fountain, bandstand, the film's
   gate and trucks) are drawn small on top here, so the map shows the landmarks she looks for. */
const ONMAP=/^(fountain|fountain-steps|garden-statue|bandstand|ice-cart|bus|stall-news|film-(frame|gate|moon|pond|floor|room|bed|tea|scaffold|lanterns|rails|camera|monitor|bench|props|truck|trailer|generator|catering|screen|chairs|timber))$/;
function mapThings(){const M=window.TownMap;if(!M||!M.paint||M.__square)return;M.__square=1;const paint=M.paint;
 M.paint=function(k){const R=paint.call(M,k),p=R&&R.p;if(!p||p.id!=='central-square'||!window.Props)return R;const c=R.cv.getContext('2d'),F=window.FilmSet,keep=F&&F.P;if(F)F.P=null;
  c.save();try{p.things.filter(t=>ONMAP.test(t.p)&&Props.defs[t.p]).map(t=>({t,d:Props.defs[t.p],f:Props.foot(t)})).sort((a,b)=>(a.d.flat?0:1)-(b.d.flat?0:1)||a.t.y+a.f[1]-b.t.y-b.f[1]).forEach(({t,d,f})=>{
    c.setTransform(k/32,0,0,k/32,t.x*k,(t.y+f[1])*k);c.imageSmoothingEnabled=true;const im=window.View&&View.art('prop-'+t.p);if(im)c.drawImage(im,f[0]*16-(im.naturalWidth>>1),-im.naturalHeight);else d.draw(c,f[0]*32,f[1]*32,t,0)})}
  catch(e){}finally{c.restore();if(F)F.P=keep}return R}}
if(typeof window.addEventListener==='function')window.addEventListener('load',mapThings);setTimeout(mapThings,0);
})();
