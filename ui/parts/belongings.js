/* EnglishTown: her things, kept where people really keep them.
   Wardrobe = clothes. Make-up desk = make-up, jewellery, hair clips, sunglasses. Hat stand = hats.
   Hooks by the door = bags. Shoe rack = shoes. Lumi's clothes rack sells everything.
   Each opens a close-up drawn in the same pixel style: 8 places per page, more pages when needed
   (walk past the left or right edge, arrows and "1 / 3" show it). Things she doesn't own are dark
   shapes with a coin price, and she can buy them right there. A mirror shows her wearing what she picks.
   A new accessory only needs an entry in DATA.ITEMS with furniture: '<one of the ids below>' and,
   if there is a picture, icon: 'assets/outfits/icon-<name>.png'.
   Plain script, registers window.Belongings. Needs view.js, actors.js, js/games.js (UI). */
(function(){
'use strict';
const Bl={};window.Belongings=Bl;
const Pix=()=>window.Pix,K='#2a1a12';
const FURN={'wardrobe':{name:'Wardrobe',wood:['#9a6640','#7a4a2e','#5e3a24','#3a2218'],slot:'hanger'},
 'makeup-desk':{name:'Make-up desk',wood:['#e8d4c4','#d6b8a8','#b89888','#6a4a40'],slot:'tray'},
 'hat-stand':{name:'Hat stand',wood:['#b07a50','#8a5a36','#5e3a24','#3a2218'],slot:'peg'},
 'bag-hooks':{name:'Bag hooks',wood:['#b07a50','#8a5a36','#5e3a24','#3a2218'],slot:'hook'},
 'shoe-rack':{name:'Shoe rack',wood:['#b07a50','#8a5a36','#5e3a24','#3a2218'],slot:'shelf'},
 'rack':{name:'Lumi',wood:['#f3f5f6','#e8a0b4','#b0527a','#5a2a40'],slot:'hanger'}};
Bl.FURN=FURN;
const PER=8,COLS=4;
Bl.itemsOf=f=>(window.DATA.ITEMS||[]).filter(it=>f==='rack'?(it.price>0):((it.furniture||'wardrobe')===f));

/* ---------- item pictures: an icon file if the item has one, else drawn by code, else its emoji ---------- */
const ART={// 32x32 pixel drawings for January's things
 beret(c,r){r(8,8,16,2,K);r(5,10,22,2,K);r(3,12,26,8,K);r(6,10,20,2,'#c62a2f');r(4,12,24,7,'#c62a2f');r(7,11,10,3,'#e05a50');r(5,13,4,2,'#e05a50');r(4,20,24,4,K);r(5,20,22,2,'#a3202c');r(15,5,3,4,K);r(16,6,1,3,'#c62a2f')},
 flower(c,r){const p='#ff8fc7',d='#d65a98';[[13,6],[13,20],[6,13],[20,13]].forEach(([x,y])=>{r(x-1,y-1,8,8,K);r(x,y,6,6,p);r(x+1,y+1,2,2,'#ffc4e0')});r(11,11,10,10,K);r(12,12,8,8,'#f1d413');r(13,13,3,3,'#fff6a0');r(6,26,20,3,K);r(7,27,18,1,d)},
 scarf(c,r){// a scarf hanging over a hanger: a loop at the top and two long ends
  r(6,4,20,6,K);r(7,5,18,4,'#f1d413');r(4,8,8,22,K);r(20,8,8,22,K);r(5,9,6,20,'#f1d413');r(21,9,6,20,'#f1d413');r(5,9,2,20,'#faeb66');r(21,9,2,20,'#faeb66');
  for(const x of[5,21]){r(x,24,6,2,'#c0861a');for(let i=0;i<3;i++)r(x+i*2,30,1,2,'#c0861a')}r(11,6,10,2,'#e8bc42')},
 bagb(c,r){r(10,4,12,3,K);r(9,6,3,8,K);r(20,6,3,8,K);r(10,7,1,6,'#1d4a94');r(21,7,1,6,'#1d4a94');r(4,12,24,17,K);r(5,13,22,15,'#2f6fd0');r(5,13,22,3,'#5a8fe0');r(14,17,4,4,'#f1d413')},
 badge(c,r){const G='#e8bc42',L='#faeb66',D='#c0861a',N='#61372c';// March's prize (plans/03-march/story.md): a gold name badge, CHLOE cut into it, its pin under it
  r(1,10,30,12,K);r(0,11,32,10,K);r(1,11,30,10,G);r(2,11,28,1,'#fffbe0');r(1,12,30,1,L);r(1,19,30,2,D);r(1,11,1,9,L);r(30,12,1,8,D);r(9,22,14,1,K);r(10,23,12,2,K);r(11,23,10,1,'#b3b3ba');
  ['### #.# #.. ### ###','#.. #.# #.. #.# #..','#.. ### #.. #.# ##.','#.. #.# #.. #.# #..','### #.# ### ### ###'].forEach((l,y)=>{for(let x=0;x<l.length;x++)if(l[x]==='#')r(6+x,13+y,1,1,N)});
  r(3,8,1,3,'#ffffff');r(2,9,3,1,'#ffffff')},
 kucci(c,r){const T='#8a4a2a',L='#c07a3a',G='#f1c232',P='#f6cfd8';// January's prize (plans/story.md): drawn from the sunglasses; our own look, no real brand's logo or pattern
  r(1,9,3,3,K);r(28,9,3,3,K);r(2,10,1,1,G);r(29,10,1,1,G);r(2,11,28,3,K);r(3,12,26,1,T);r(6,12,3,1,L);r(23,12,3,1,L);
  r(3,13,11,10,K);r(18,13,11,10,K);r(4,14,9,8,T);r(19,14,9,8,T);r(5,15,7,6,P);r(20,15,7,6,P);r(6,16,2,2,'#ffffff');r(21,16,2,2,'#ffffff');r(9,19,2,1,'#e8aab8');r(24,19,2,1,'#e8aab8');
  r(14,14,4,2,K);r(15,14,2,1,L);r(4,14,1,1,G);r(27,14,1,1,G)},
 shades(c,r){r(2,11,28,3,K);r(3,13,11,9,K);r(18,13,11,9,K);r(4,14,9,7,'#3a3a40');r(19,14,9,7,'#3a3a40');r(5,15,3,2,'#8c8f92');r(20,15,3,2,'#8c8f92');r(14,14,4,2,K)}};
// Drawn pictures from assets/outfits for January's things; a red picture is recoloured to the item's colour
// with canvas blending (no pixel reading, so it works offline from file://). Things without one use ART.
const ICONS={shades:{src:'assets/outfits/icon-sunglasses.png'},bagb:{src:'assets/outfits/icon-red-bag.png',hue:'#2f6fd0'},
 scarf:{src:'assets/outfits/icon-red-scarf.png',hue:'#f1c40f',lift:'rgba(255,236,120,.45)'}};
function iconCanvas(id){const I=ICONS[id];if(!I||!window.View)return null;const im=View.img(I.src);if(!im)return undefined;
 const cv=document.createElement('canvas');cv.width=32;cv.height=32;const c=cv.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(im,0,0,32,32);
 if(I.hue){c.globalCompositeOperation='color';c.fillStyle=I.hue;c.fillRect(0,0,32,32);if(I.lift){c.globalCompositeOperation='screen';c.fillStyle=I.lift;c.fillRect(0,0,32,32)}
  c.globalCompositeOperation='destination-in';c.drawImage(im,0,0,32,32)}return cv}
const pics={};
function itemCanvas(it){if(pics[it.id])return pics[it.id];const cv=document.createElement('canvas');cv.width=32;cv.height=32;const c=cv.getContext('2d');
 const r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 if(it.icon&&window.View){const im=View.img(it.icon);if(!im)return null;c.drawImage(im,0,0,32,32)}
 else if(ICONS[it.id]){const ic=iconCanvas(it.id);if(!ic)return null;pics[it.id]=ic;return ic}
 else if(ART[it.id])ART[it.id](c,r);
 else{c.font='24px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(it.pic||'?',16,18)}
 pics[it.id]=cv;return cv}
// Dark shape of the same picture (canvas compositing; works offline from file://).
function dark(cv){if(cv.dark)return cv.dark;const d=document.createElement('canvas');d.width=cv.width;d.height=cv.height;const c=d.getContext('2d');c.drawImage(cv,0,0);c.globalCompositeOperation='source-in';c.fillStyle='#24161c';c.fillRect(0,0,d.width,d.height);cv.dark=d;return d}
Bl.drawItem=function(c,it,x,y,size,owned){const cv=itemCanvas(it);if(!cv)return;c.imageSmoothingEnabled=false;c.drawImage(owned?cv:dark(cv),x,y,size,size)};

/* ---------- the close-up ---------- */
// Slot centres on the 640x360 close-up, 4 across, 2 down, inside the furniture.
const SLOTS=[];for(let j=0;j<2;j++)for(let i=0;i<COLS;i++)SLOTS.push([272+i*88,140+j*112]);
function drawScene(c,f,st){const F=FURN[f],P=window.Pix,r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x|0,y|0,w|0,h|0)},[w1,w2,w3,w4]=F.wood;
 // the room behind, dimmed
 if(st.back){c.drawImage(st.back,0,0,640,360);c.fillStyle='rgba(24,14,28,.62)';c.fillRect(0,0,640,360)}else{c.fillStyle='#2a1e2a';c.fillRect(0,0,640,360)}
 // furniture body, different for each piece
 const X=210,Y=48,W=412,H=284,sl=F.slot;
 c.fillStyle='rgba(0,0,0,.35)';c.fillRect(X+10,Y+H-4,W,14);
 const panel=(bg,lines)=>{r(X-6,Y-10,W+12,H+16,K);r(X-5,Y-9,W+10,12,w1);r(X-5,Y+3,W+10,1,w3);r(X,Y+4,W,H-10,bg);if(lines)for(let y=Y+8;y<Y+H-10;y+=6)r(X+2,y,W-4,1,P.shade(bg,.06));r(X-5,Y+H-8,W+10,14,w2);r(X-5,Y+H-8,W+10,2,w1)};
 const shelfAt=(yy)=>{r(X+4,yy,W-8,12,w2);r(X+4,yy,W-8,3,w1);r(X+4,yy+12,W-8,5,'rgba(0,0,0,.3)')};
 if(f==='wardrobe'||f==='rack'){panel(w4,true);r(X+8,Y+22,W-16,4,K);r(X+9,Y+23,W-18,1,'#ccd1d7');if(f==='rack'){r(X+8,Y+134,W-16,4,K);r(X+9,Y+135,W-18,1,'#ccd1d7')}shelfAt(Y+232);
  if(f==='wardrobe'){// the right door stands open
   r(X+W+6,Y-4,22,H+4,K);r(X+W+7,Y-3,20,H+2,w2);r(X+W+9,Y+10,16,H-30,w1);r(X+W+10,Y+H/2-10,3,20,'#e8bc42')}}
 else if(f==='makeup-desk'){// the top of the desk, seen from above, with velvet trays; drawers in front
  r(X-6,Y-10,W+12,H+16,K);r(X-5,Y-9,W+10,H-30,w1);for(let y=Y-6;y<Y+H-40;y+=8)r(X-4,y,W+8,1,P.shade(w1,-.04));
  for(const yy of[Y+40,Y+152]){r(X+12,yy,W-24,92,K);r(X+13,yy+1,W-26,90,'#8a2a4a');r(X+13,yy+1,W-26,4,'#a8466a');for(let i=1;i<4;i++)r(X+12+i*(W-24)/4,yy+1,2,90,'#6a1a36')}
  r(X-5,Y+H-38,W+10,44,w2);r(X-5,Y+H-38,W+10,3,P.shade(w1,.2));for(let i=0;i<3;i++){r(X+20+i*136,Y+H-30,112,26,K);r(X+21+i*136,Y+H-29,110,24,w2);r(X+66+i*136,Y+H-20,20,4,'#e8bc42')}}
 else if(f==='hat-stand'){// a wall of pegs
  r(X-6,Y-10,W+12,H+16,K);r(X-5,Y-9,W+10,H+14,'#8a9cc8');for(let x=X-5;x<X+W+5;x+=24)r(x,Y-9,12,H+14,'#7a8cb8');
  for(const yy of[Y+46,Y+158]){r(X+6,yy,W-12,12,K);r(X+7,yy+1,W-14,10,w1);r(X+7,yy+1,W-14,3,P.shade(w1,.25))}}
 else if(f==='bag-hooks'){panel(w2,false);for(let x=X+20;x<X+W;x+=30)r(x,Y+4,2,H-12,w3);
  for(const yy of[Y+46,Y+158]){r(X+6,yy,W-12,12,K);r(X+7,yy+1,W-14,10,w1)}}
 else{// shoe rack: open shelves
  panel(w4,false);for(const yy of[Y+120,Y+232])shelfAt(yy);r(X+4,Y+4,10,H-10,w2);r(X+W-14,Y+4,10,H-10,w2)}
 // the mirror: her, wearing what she picked
 const MX=40,MY=48,MW=150,MH=284;
 if(f==='wardrobe'){r(MX+150,MY+10,24,MH-12,K);r(MX+151,MY+11,22,MH-14,w2)}// the open door edge
 r(MX,MY,MW,MH,K);r(MX+2,MY+2,MW-4,MH-4,w1);r(MX+8,MY+8,MW-16,MH-16,'#b9d8ea');r(MX+8,MY+8,MW-16,MH/2,'#cfe7f7');r(MX+14,MY+14,6,80,'#ffffff');r(MX+24,MY+14,3,40,'#ffffff');
 const S=st.S,who=window.Actors,im=window.View&&View.img('assets/characters/char-her-talk.png');
 c.save();c.beginPath();c.rect(MX+8,MY+8,MW-16,MH-16);c.clip();c.translate(MX+MW/2,MY+MH-14);c.scale(3,3);
 c.fillStyle='rgba(28,18,40,.3)';c.fillRect(-14,-2,28,3);
 if(im){c.imageSmoothingEnabled=false;c.drawImage(who&&who.under?who.under(im,S.worn,'talk'):im,0,0,48,64,-24,-63,48,64)}else if(who){}
 if(who)who.worn(c,S.worn,'down',0,false);c.restore();
 // page arrows and marker
 const pages=st.pages;
 if(pages>1)View.label(c,(st.page+1)+' / '+pages,X+W-22,Y-30,16,'#fbf0d6',K);
 View.label(c,F.name,X+W/2,Y-30,20,'#fbf0d6',K);
 // coins, top right
 const cn=String(S.coins);r(40,8,74,26,K);r(41,9,72,24,'#fbf0d6');P.disc(c,56,21,7,K);P.disc(c,56,21,6,'#f2b632');r(54,17,2,6,'#c9861a');View.label(c,cn,86,21,16,K);
 // the things (the gold frame goes under them, so a price tag on the frame's edge stays whole)
 const items=st.items.slice(st.page*PER,st.page*PER+PER),sel=st.sel;
 if(sel!=null&&SLOTS[sel]){const[sx,sy]=SLOTS[sel];frame(c,sx-38,sy-38,76,76,Math.floor(performance.now()/300)%2)}
 SLOTS.forEach(([sx,sy],i)=>{const it=items[i];if(!(f==='wardrobe'&&i>=COLS))decor(c,sl,sx,sy,F);if(!it)return;const own=S.owned.includes(it.id),on=S.worn.includes(it.id);
  c.fillStyle='rgba(0,0,0,.25)';c.fillRect(sx-22,sy+30,48,5);Bl.drawItem(c,it,sx-32,sy-28,64,own);
  if(on){r(sx-34,sy-34,12,12,K);r(sx-33,sy-33,10,10,'#3fa283');r(sx-30,sy-29,2,3,'#fff');r(sx-28,sy-31,2,5,'#fff')}});
 // price and prize tags after all the things, so the next thing never covers a long tag ("January"); a prize tag is centred under its thing
 SLOTS.forEach(([sx,sy],i)=>{const it=items[i];if(!it||S.owned.includes(it.id))return;const lab=it.price?String(it.price):(it.prize||''),w=lab.length*8+22,x0=it.price?sx+2:sx-Math.round(w/2);
  r(x0,sy+20,w,18,K);r(x0+1,sy+21,w-2,16,'#fbf0d6');if(it.price){P.disc(c,x0+10,sy+29,5,'#f2b632');View.label(c,lab,x0+18+lab.length*4,sy+29,16,K)}else View.label(c,lab,x0+11+lab.length*4,sy+29,14,K)});
 // the word tag, kept clear of the page arrows at the furniture's edges
 if(sel!=null&&SLOTS[sel]){const[sx,sy]=SLOTS[sel];
  const it=items[sel];if(it){const tw=Math.max(70,(c.textW?c.textW(it.name,16):View.text(it.name,16,K).width)+18),tx=Math.max(X+32,Math.min(X+W-32-tw,sx-tw/2));r(tx,sy+42,tw,22,K);r(tx+1,sy+43,tw-2,20,'#fbf0d6');r(sx-2,sy+36,4,7,'#c9861a');View.label(c,it.name,tx+tw/2,sy+53,16,K)}}
 // page arrows last, so a name tag never covers them
 if(pages>1){const pul=Math.floor(performance.now()/350)%2;if(st.page>0)arrow(c,X+16-pul*2,Y+H/2,-1);if(st.page<pages-1)arrow(c,X+W-16+pul*2,Y+H/2,1)}}
// The buy question over the close-up, and short notes ("You need 50 coins").
function drawAsk(c,st){const r=(a,b,w,h,col)=>{c.fillStyle=col;c.fillRect(a|0,b|0,w|0,h|0)},tw=(t,z)=>c.textW?c.textW(t,z):View.text(t,z,K).width;
 if(st.note&&performance.now()<st.note.until){const w=Math.round(tw(st.note.text,16))+28,x=320-(w>>1);r(x,300,w,26,K);r(x+1,301,w-2,24,'#fbf0d6');View.label(c,st.note.text,320,313,16,K)}
 const it=st.ask;if(!it){st.btns=null;return}
 r(0,0,640,360,'rgba(20,12,30,.45)');
 const q='Buy '+it.name+' for '+it.price+'?',w=Math.max(260,Math.round(tw(q,20))+60),x=320-(w>>1),y=120,h=110;
 r(x-2,y-2,w+4,h+4,K);r(x,y,w,h,'#fbf0d6');r(x,y,w,4,'#f2b632');
 View.label(c,q,320,y+34,20,K);
 st.btns=[[320-116,y+60,104,34,true,'Yes'],[320+12,y+60,104,34,false,'No']];
 st.btns.forEach(([bx,by,bw,bh,yes,t])=>{r(bx,by,bw,bh,K);r(bx+2,by+2,bw-4,bh-4,yes?'#3fa283':'#e8e0cc');r(bx+2,by+bh-6,bw-4,4,yes?'#2e7d64':'#cfc6b0');View.label(c,t,bx+bw/2,by+bh/2-1,18,yes?'#ffffff':K)})}
function decor(c,sl,x,y,F){const r=(a,b,w,h,col)=>{c.fillStyle=col;c.fillRect(a|0,b|0,w|0,h|0)};
 if(sl==='hanger'){r(x-1,y-58,3,8,'#ccd1d7');r(x-24,y-50,48,3,'#ccd1d7');r(x-24,y-50,2,6,'#ccd1d7');r(x+22,y-50,2,6,'#ccd1d7');r(x-2,y-62,5,4,'#ccd1d7')}
 if(sl==='peg'){r(x-3,y-46,6,12,K);r(x-2,y-45,4,10,F.wood[0])}
 if(sl==='hook'){r(x-2,y-46,4,10,'#c9861a');r(x-2,y-38,8,3,'#c9861a');r(x+4,y-41,2,5,'#c9861a')}}
function arrow(c,x,y,d){c.fillStyle=K;for(let i=0;i<12;i++)c.fillRect(x+(d>0?-i:i)-1,y-12+i,2+0,24-i*2);c.fillStyle='#f2b632';for(let i=1;i<10;i++)c.fillRect(x+(d>0?-i-1:i),y-11+i,1,22-i*2)}
function frame(c,x,y,w,h,pul){const g=pul?'#ffe680':'#f2b632';c.fillStyle=K;c.fillRect(x-1,y-1,w+2,5);c.fillRect(x-1,y+h-4,w+2,5);c.fillRect(x-1,y-1,5,h+2);c.fillRect(x+w-4,y-1,5,h+2);
 c.fillStyle=g;c.fillRect(x,y,w,3);c.fillRect(x,y+h-3,w,3);c.fillRect(x,y,3,h);c.fillRect(x+w-3,y,3,h);c.fillRect(x+w/2-4,y-8,8,4);c.fillRect(x+w/2-2,y-4,4,3)}

/* ---------- open one ----------
   f: furniture id. o: {S (saved game), save(), hud(), back (canvas of the room to dim behind)}.
   Resolves when she closes it (Esc, OK, or E on nothing). */
Bl.open=function(f,o){return new Promise(res=>{const UI=window.UI,S=o.S,D=window.DATA;if(!FURN[f])f='wardrobe';
 const items=Bl.itemsOf(f).filter(it=>!it.old||(S.owned||[]).includes(it.id)),st={S,items,page:0,sel:0,pages:Math.max(1,Math.ceil(items.length/PER)),back:o.back};
 UI.open(true);const box=document.getElementById('box');box.classList.add('closeup');
 const cv=document.createElement('canvas');cv.width=640;cv.height=360;cv.className='cu';box.appendChild(cv);
 // Drawn at the screen's real pixel size, on the same 640x360 plan (View.crisp): sharp pictures and text at any window size.
 const c=View.crisp(cv,640,360);
 const bar=UI.el('div','','cu-bar');const hint=(keys,txt)=>{const s=UI.el('span','','',bar);keys.forEach(k=>UI.cap(s,k));s.appendChild(document.createTextNode(txt))};
 // Key hints only where there is a keyboard; on a phone she taps a thing to wear or buy it, and OK closes.
 const touch=window.matchMedia&&matchMedia('(pointer: coarse)').matches;let eLab={};
 if(!touch){hint(['W','A','S','D'],'Look');hint(['E'],'Wear');eLab=bar.lastChild.lastChild}// no Esc hint: OK is the close control (ui-spec, Controls 20)
const ok=UI.el('button','OK','',bar);ok.dataset.go=1;
 let done=false,raf=0;const close=()=>{if(done)return;done=true;cancelAnimationFrame(raf);res()};ok.onclick=close;
 const cur=()=>st.items[st.page*PER+st.sel];
 const what=()=>{const it=cur();eLab.textContent=!it?'Wear':S.owned.includes(it.id)?(S.worn.includes(it.id)?'Take off':'Wear'):(it.price?'Buy':'Locked')};
 const tell=()=>{what();const it=cur();if(it)Snd.say(it.name)};
 const move=(dx,dy)=>{st.ask=null;let i=st.sel%COLS+dx,j=Math.floor(st.sel/COLS)+dy;
  if(i<0){if(st.page>0){st.page--;i=COLS-1}else i=0}else if(i>=COLS){if(st.page<st.pages-1){st.page++;i=0}else i=COLS-1}
  j=Math.max(0,Math.min(1,j));st.sel=j*COLS+i;Snd.beep('tap');tell()};
 const act=()=>{const it=cur();if(!it){Snd.beep('no');return}const own=S.owned.includes(it.id),on=S.worn.includes(it.id);
  if(own){S.worn=on?S.worn.filter(x=>x!==it.id):S.worn.concat(it.id);Snd.beep('tap');if(!on)Snd.say(it.name)}
  else if(it.price&&S.coins>=it.price){st.ask=it;Snd.beep('tap');return}// asks first: "Buy for 50?"
  else{Snd.beep('no');shake=performance.now();st.note={text:it.price?'You need '+it.price+' coins':'Finish '+it.prize+' to win it',until:performance.now()+2200}}
  what();o.save&&o.save();o.hud&&o.hud()};
 let shake=0;
 // The buy question: Yes pays and puts it on; No (or Esc, or a step away) closes it.
 const answer=yes=>{const it=st.ask;st.ask=null;if(!it)return;
  if(yes&&!S.owned.includes(it.id)&&S.coins>=it.price){S.coins-=it.price;S.owned.push(it.id);S.worn.push(it.id);Snd.beep('star');Snd.say('Thank you!','coco')}else Snd.beep('tap');
  what();o.save&&o.save();o.hud&&o.hud()};
 UI.onKey=k=>{if(st.ask){if(k==='e'||k==='enter'||k===' '||k==='y')answer(true);else if(k==='escape'||k==='n')answer(false);return true}
  if(k==='escape'){close();return true}const m={w:[0,-1],arrowup:[0,-1],s:[0,1],arrowdown:[0,1],a:[-1,0],arrowleft:[-1,0],d:[1,0],arrowright:[1,0]}[k];
  if(m){move(m[0],m[1]);return true}if(k==='e'||k==='enter'||k===' '){act();return true}return true};
 // Clicks: a thing selects it and wears / buys it; the arrows turn the page.
 cv.addEventListener('click',e=>{e.stopPropagation();const b=cv.getBoundingClientRect(),[x,y]=c.toPlan(e.clientX-b.left,e.clientY-b.top);
  if(st.ask){const h=st.btns&&st.btns.find(q=>x>=q[0]&&x<q[0]+q[2]&&y>=q[1]&&y<q[1]+q[3]);if(h)answer(h[4]);return}
  if(x>210&&x<250&&st.page>0){st.page--;Snd.beep('tap');return}if(x>580&&x<622&&st.page<st.pages-1){st.page++;Snd.beep('tap');return}
  const i=SLOTS.findIndex(([sx,sy])=>Math.abs(x-sx)<40&&Math.abs(y-sy)<44);if(i<0)return;if(st.sel!==i){st.sel=i;tell()}act()});
 const loop=()=>{if(done||!cv.isConnected){done=true;res();return}const dx=performance.now()-shake<260?Math.round(Math.sin(performance.now()/20)*3):0;c.fit();c.save();c.translate(dx,0);drawScene(c,f,st);c.restore();drawAsk(c,st);raf=requestAnimationFrame(loop)};
 loop();setTimeout(tell,0)})};
})();
