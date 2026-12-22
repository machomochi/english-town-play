/* EnglishTown mini-game parts: the shared look for games that fill the whole screen (view:{minH} in minigames.js, fitView).
   Cream panels with stepped pixel corners on dark walnut, as in Barista Rush.
   Any game with a view gets the top bar (hearts, coins, how many served, hear, hint, pause), the caption ribbon, the coins,
   ticks and sparks, the pause card and the result card for free, and can use the rest:
     panel, wood, plate     cream panel, wooden plate, a word on a small plate
     text, textW            words in Andika bold (default) or numbers and titles in Jersey ('J'), measured the same way
     cardButton             a counter card: picture and word, with lit, done and pressed looks
     shelfButton            a thing standing on a counter, its word on a plate below it (Barista Rush)
     face                   how patient someone is: green smile, yellow flat, red and sad (colour and mouth both change)
     say, mark              a speech bubble with that face and a speaker; the gold "!" and bill cards
     sprite, walkFrame      the town's own walking people at 1x (48x64), and which frame to show while they move
     drink pictures         mug, glass
     bell                   the shop door bell
   Units are art pixels of the 640-wide view. Letters are never under 14 (12 real pixels on a 568-wide phone).
   Needs minigames.js first; nothing here changes the 320x180 games. */
(function(global){
'use strict';
const MG=global.MiniGames;if(!MG||!MG.lib)return;
const L=MG.lib,{rnd,pick,Sound,pic,inBox}=L;
const INK='#2e1a10',CREAM='#fff4dc',FOOT='#e2c48f',GOLD='#ffc93c',TEAL='#2f8f73',RED='#cf4436',WOOD='#7a4424',LIP='#b9763f',DARK='#542c16';
const AND='"Andika","Segoe UI",system-ui,sans-serif',JER='"Jersey 15","Press Start 2P",ui-monospace,monospace';
const P={INK,CREAM,FOOT,GOLD,TEAL,RED,WOOD,LIP,DARK};MG.parts=P;

/* ---------- shapes and words ---------- */
const R=(c,x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h);};
/* a box with stepped pixel corners */
function step(c,x,y,w,h,f){c.fillStyle=f;c.fillRect(x+2,y,w-4,h);c.fillRect(x+1,y+1,w-2,h-2);c.fillRect(x,y+2,w,h-4);}
const font=(z,f)=>f==='J'?z+'px '+JER:'700 '+z+'px '+AND;
function text(c,s,x,y,z,col,al,f){c.font=font(z,f);c.textAlign=al||'left';c.textBaseline='middle';c.fillStyle=col||INK;c.fillText(s,x,y);}
function textW(c,s,z,f){c.font=font(z,f);return Math.ceil(c.measureText(s).width);}
function shade(c,x,y,w,h,a){c.globalAlpha=a||0.32;step(c,x+1,y+3,w,h,'#1a0c05');c.globalAlpha=1;}
/* dark line, light top edge, solid foot. o: {line, lip, foot, flat (no shadow)} */
function panel(c,x,y,w,h,fill,o){o=o||{};if(!o.flat)shade(c,x,y,w,h);
 step(c,x,y,w,h,o.line||INK);step(c,x+1.5,y+1.5,w-3,h-3,o.lip||'#ffffff');step(c,x+1.5,y+3,w-3,h-4.5,o.foot||FOOT);step(c,x+1.5,y+3,w-3,h-7,fill||CREAM);}
const wood=(c,x,y,w,h,o)=>panel(c,x,y,w,h,WOOD,Object.assign({lip:LIP,foot:DARK},o||{}));
function plate(c,s,x,y,o){o=o||{};const w=textW(c,s,o.z||14)+(o.pad||14),h=o.h||20;panel(c,x-w/2,y,w,h,o.fill||CREAM,o);text(c,s,x,y+h/2-0.5,o.z||14,o.ink,'center');return w;}
function shadow(c,x,y,w){c.globalAlpha=0.28;c.fillStyle='#3a1a08';c.beginPath();c.ellipse(x,y,w,w*0.26,0,0,7);c.fill();c.globalAlpha=1;}
function map(c,rows,x,y,z,col){c.fillStyle=col;rows.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]==='#')c.fillRect(x+i*z,y+j*z,z,z);});}

/* ---------- small pictures ---------- */
const HEART=['.##.##.','#######','#######','.#####.','..###..','...#...'];
function heart(c,x,y,on,z){z=z||2;for(const [a,b] of [[-1,0],[1,0],[0,-1],[0,1]])map(c,HEART,x+a*z/1.5,y+b*z/1.5,z,INK);map(c,HEART,x,y,z,on===false?'#5b3524':'#ec4c4c');if(on!==false)R(c,x+z,y+z,z,z,'#ffc1b8');}
function coin(c,x,y){step(c,x,y,12,12,INK);step(c,x+1,y+1,10,10,GOLD);R(c,x+4,y+3,2,6,'#fff0b8');R(c,x+8,y+4,1,5,'#d9921a');}
function speaker(c,x,y,on,t,f){f=f||TEAL;R(c,x,y+3,3,4,f);R(c,x+3,y+2,1,6,f);R(c,x+4,y+1,1,8,f);R(c,x+5,y,1,10,f);const a=on?Math.floor((t||0)*6)%3:2;if(a>=1)R(c,x+7,y+3,1,4,f);if(a>=2)R(c,x+9,y+1,1,8,f);}
function bulb(c,x,y){step(c,x,y,13,12,INK);step(c,x+1,y+1,11,10,GOLD);R(c,x+3,y+3,2,4,'#fff6c8');R(c,x+3,y+11,7,5,INK);R(c,x+4,y+11,5,2,'#cbb894');R(c,x+4,y+14,5,1,'#cbb894');}
const TICK=['......#','.....##','#...##.','##.##..','.###...','..#....'];
function tick(c,x,y,z,col){map(c,TICK,x,y,z||1,col||'#fff');}
/* how patient: p 1 (happy) to 0 (leaving) */
function face(c,x,y,p,z){z=z||1;const r=(a,b,w,h,f)=>R(c,x+a*z,y+b*z,w*z,h*z,f),f=p>0.5?'#7ed6a5':p>0.25?'#ffd166':'#ff8a75';
 step(c,x,y,13*z,13*z,INK);step(c,x+1,y+1,13*z-2,13*z-2,f);r(4,4,1.5,2.5,INK);r(8,4,1.5,2.5,INK);
 if(p>0.5){r(4,8,5,1,INK);r(3,7,1,1,INK);r(9,7,1,1,INK);}else if(p>0.25)r(4,8,5,1,INK);else{r(4,8,5,1,INK);r(3,9,1,1,INK);r(9,9,1,1,INK);}}
const faceX=(p,t)=>p<=0.25?Math.round(Math.sin(t*28)):0; /* a red face shakes a little */

/* drinks, 18 x 21 */
function mug(c,x,y,liq,top,steam){const r=(a,b,w,h,f)=>R(c,x+a,y+b,w,h,f);
 r(2,5,13,13,INK);r(3,6,11,11,'#fbf6ec');r(12,7,2,10,'#d8cbb6');r(15,8,3,2,INK);r(17,9,2,5,INK);r(15,13,3,2,INK);r(3,6,11,3,'#e6dac6');
 if(liq)r(4,7,9,2,liq);if(top==='cream'){r(4,4,9,4,INK);r(5,4,7,3,'#fffaf0');}r(0,18,18,3,INK);r(1,18,16,2,'#f0e6d4');if(steam){r(6,0,1,3,'#fff');r(9,-1,1,3,'#fff');}}
function glass(c,x,y,liq,top){const r=(a,b,w,h,f)=>R(c,x+a,y+b,w,h,f);
 r(3,2,12,18,INK);r(4,3,10,16,'#dff1f5');if(liq){r(4,7,10,12,liq);r(4,7,10,1,'#ffffff');c.globalAlpha=0.7;r(5,9,4,4,'#ffffff');r(9,12,4,4,'#ffffff');c.globalAlpha=1;}
 if(top==='cream'){r(4,5,10,3,'#fffaf0');}r(5,4,1,14,'#fff');r(10,-3,2,10,'#e5483c');r(10,-3,1,10,'#ff8f80');r(4,19,10,1,'#a9cdd6');}
function bill(c,x,y){R(c,x,y,12,15,INK);R(c,x+1,y+1,10,13,'#fff');for(let i=0;i<3;i++)R(c,x+3,y+3+i*3,i===2?4:6,1,'#8f8375');R(c,x+7,y+11,2,1,TEAL);}

/* ---------- people: the town's walking sheets, one art pixel each ---------- */
function sprite(c,who,x,y,row,fr,noShadow){const im=pic('assets/characters/char-'+who+'-walk.png');if(!noShadow)shadow(c,x,y-2,11);if(!im)return;
 c.imageSmoothingEnabled=false;c.drawImage(im,(fr||0)*48,(row||0)*64,48,64,Math.round(x)-24,Math.round(y)-64,48,64);}
/* {row, fr} for something with x and y that moves; it remembers the last way it went. face: the row to stand in */
function walkFrame(o,face){const px=o._px==null?o.x:o._px,py=o._py==null?o.y:o._py,dx=o.x-px,dy=o.y-py,d=Math.abs(dx)+Math.abs(dy);o._px=o.x;o._py=o.y;
 if(d>0.05&&d<60){o._d=(o._d||0)+d;o._row=Math.abs(dx)>=Math.abs(dy)?(dx<0?1:2):(dy<0?3:0);o._still=0;return {row:o._row,fr:Math.floor(o._d/11)%4};}
 o._still=(o._still||0)+1;if(o._still<3&&o._row!=null)return {row:o._row,fr:Math.floor((o._d||0)/11)%4}; /* a fast screen can draw twice between two steps */
 return {row:face!=null?face:o._row||0,fr:0};}

/* ---------- order cards ---------- */
/* the counter card: b {x,y,w,h}, o {img, word, fill, lit, done, down, t, draw(c,cx,cy)} */
function cardButton(c,b,o){const dy=o.down?2:0,x=b.x,y=b.y+dy,lit=o.lit;
 panel(c,x,y,b.w,b.h,lit?'#fff0a0':o.fill||CREAM,{line:lit?'#c9740c':INK,foot:o.down?o.fill||CREAM:lit?'#e5b43a':FOOT,flat:!!o.down});
 if(lit&&o.pulse){c.globalAlpha=0.45+0.45*Math.sin(o.t*6);c.strokeStyle='#ffffff';c.lineWidth=2;c.strokeRect(x+3,y+3,b.w-6,b.h-6);c.globalAlpha=1;c.lineWidth=1;}
 const cx=x+b.w/2;if(o.draw)o.draw(c,cx,y+20);else{const im=pic(o.img);if(im){c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,cx-16,y+4,32,32);c.imageSmoothingEnabled=false;}}
 text(c,o.word,cx,y+b.h-14,14,INK,'center');
 if(o.done){step(c,x+b.w-15,y+3,13,13,INK);step(c,x+b.w-14,y+4,11,11,'#2f9e68');tick(c,x+b.w-12,y+6.5,1);}}
/* a thing standing on a counter with its word on a plate below: the same b and o as cardButton; the whole of b can be tapped */
P.shelfButton=function(c,b,o){const cx=Math.round(b.x+b.w/2),y=b.y+(o.down?2:0),lit=o.lit;
 if(lit){c.globalAlpha=o.pulse?0.55+0.35*Math.sin(o.t*6):0.4;step(c,cx-20,y-3,40,40,'#fff3a0');c.globalAlpha=1;}
 panel(c,cx-17,y,34,34,lit?'#fff0a0':o.fill||CREAM,{line:lit?'#c9740c':INK,foot:o.down?o.fill||CREAM:lit?'#e5b43a':FOOT,flat:!!o.down});
 if(o.draw)o.draw(c,cx,y+16);else{const im=pic(o.img);if(im){c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,cx-14,y+2,28,28);c.imageSmoothingEnabled=false;}}
 plate(c,o.word,cx,b.y+38,{h:19,pad:10,flat:1,fill:lit?GOLD:CREAM,foot:lit?'#d99a1c':FOOT});
 if(o.done){step(c,cx+7,y-3,13,13,INK);step(c,cx+8,y-2,11,11,'#2f9e68');tick(c,cx+10,y+0.5,1);}};
/* a speech bubble; (x,y) is the tip. o {p: patience or null, min, max (how far left and right it may go), t, on (being said), quiet (no speaker), heart}
   returns its box, so a tap on it can say the line again */
function say(c,s,x,y,o){o=o||{};const tw=s?textW(c,s,14):0,hasF=o.p!=null,sp=!o.quiet,w=8+(hasF?16+(s||sp?4:0):0)+(s?tw+(sp?6:0):0)+(sp?11:0)+7,h=26;
 let bx=x-w/2;bx=Math.round(Math.max(o.min==null?2:o.min,Math.min((o.max==null?638:o.max)-w,bx)));const by=y-h-5,tx=Math.max(bx+9,Math.min(bx+w-9,x));
 panel(c,bx,by,w,h,o.fill||'#ffffff');for(let i=0;i<5;i++){R(c,tx-6+i,y-6.5+i,12-2*i,1.2,INK);if(i<4)R(c,tx-4.6+i,y-7+i,9.2-2*i,1.2,'#fff');}
 let q=bx+8;if(hasF){face(c,q+faceX(o.p,o.t||0),by+4.5,o.p,15/13);q+=20;}if(s){text(c,s,q,by+h/2-1,14);q+=tw+6;}if(sp)speaker(c,bx+w-18,by+7,o.on,o.t);
 if(o.heart)heart(c,bx+w-9,by-5);return {x:bx,y:by,w,h:h+5};}
/* the gold card over a table: '!' (ready to order) or 'bill', with the patience face beside it. (x,y) is the tip */
function mark(c,k,x,y,p,t){const w=p==null?26:44,b=Math.round(Math.sin(t*4+x)),bx=x-w/2,by=y-31+b;panel(c,bx,by,w,26,GOLD,{foot:'#d99a1c',lip:'#fff0b8'});R(c,x-2,y-6+b,4,3,INK);
 const cx=bx+(p==null?w/2:w-13);if(k==='bill')bill(c,cx-6,by+4);else text(c,k,cx,by+11.5,22,RED,'center','J');
 if(p!=null)face(c,bx+6+faceX(p,t),by+5,p,14/13);return {x:bx,y:by,w,h:31};}

/* ---------- the top bar ---------- */
const HB={w:42,h:32,gap:5};
function hudBoxes(rt){const y=5+rt.vw.top,o={};['pause','hint','hear'].forEach((k,i)=>{o[k]={x:636-(i+1)*(HB.w+HB.gap)+HB.gap,y,w:HB.w,h:HB.h};});return o;}
P.hudBoxes=hudBoxes;
/* a tap may miss a button by a few pixels: 47 x 45 each, 42 real pixels on the smallest phone and more on every other */
P.hudHit=function(rt,x,y){const b=hudBoxes(rt);for(const k in b)if(x>=b[k].x-2.5&&x<b[k].x+b[k].w+2.5&&y>=-5&&y<=b[k].y+b[k].h+8)return k;return null;};
P.hudX=rt=>rt.game.hudX||6;
/* where coins fly to */
P.coinAt=rt=>({x:P.hudX(rt)+72+15,y:5+rt.vw.top+13});
P.hud=function(c,rt){const x=P.hudX(rt),y=5+rt.vw.top;if(rt.lifeT>0)rt.lifeT-=1/60;
 wood(c,x,y,68,28);for(let i=0;i<3;i++)heart(c,x+8+i*19,y+7-(rt.lifeT>0&&i===rt.lives?2:0),i<rt.lives);
 const up=rt.jarBump>0?2:0;wood(c,x+72,y,50,28);coin(c,x+80,y+7-up);text(c,String(rt.jar),x+97,y+13.5,20,'#fff','left','J');
 const pl=rt.plan();if(!(rt.turn&&rt.turn.demo&&!rt.dir.total)&&pl.n>0){const s=pl.done+' / '+pl.n,w=textW(c,s,20,'J')+36;wood(c,x+126,y,w,28);(rt.game.countPic||((c,x,y)=>mug(c,x,y,'#8a4a26')))(c,x+132,y+2);/* countPic: what this game counts, 18 x 21 (a cup if it doesn't say) */text(c,s,x+126+w-8,y+13.5,20,'#fff','right','J');}
 const b=hudBoxes(rt),keys=L.keysHints();
 for(const k of ['hear','hint','pause']){const q=b[k];wood(c,q.x,q.y,q.w,q.h);const mx=q.x+q.w/2,my=q.y+q.h/2-1.5;
  if(k==='pause'){R(c,mx-6,my-6,4,12,'#fff');R(c,mx+2,my-6,4,12,'#fff');}else if(k==='hear')speaker(c,mx-5,my-5,rt.speaking>0,rt.t,'#fff4dc');else bulb(c,mx-6.5,my-8);
  if(keys)text(c,k==='pause'?'P':k==='hear'?'R':'H',q.x+q.w-5,q.y+q.h-9,14,'#f3cf8a','right','J');}};
P.caption=function(c,rt){const s=rt.cap.s,w=textW(c,s,20,'J')+26,cx=rt.game.capX||400,y=(rt.game.capY||6)+rt.vw.top;panel(c,cx-w/2,y,w,26,GOLD,{foot:'#d99a1c',lip:'#fff0b8'});text(c,s,cx,y+12,20,INK,'center','J');};

/* ---------- sparks, ticks and coins (the same moments as the 320x180 games, at this picture's size) ---------- */
const calm=!!(global.matchMedia&&global.matchMedia('(prefers-reduced-motion: reduce)').matches);
function Px(x,y,vx,vy,life,col){this.x=x;this.y=y;this.vx=vx*1.7;this.vy=vy*1.7;this.l=calm?0.12:life*1.2;this.col=col;}
Px.prototype.update=function(dt){this.x+=this.vx*dt;this.y+=this.vy*dt;this.vy+=340*dt;this.l-=dt;if(this.l<=0)this.done=true;};
Px.prototype.draw=function(c){R(c,Math.round(this.x)-1,Math.round(this.y)-1,3,3,this.col);};
function Mark(x,y,ok){this.x=x;this.y=y;this.ok=ok;this.t=0;}
Mark.prototype.update=function(dt){this.t+=dt;if(this.t>0.8)this.done=true;};
Mark.prototype.draw=function(c){const x=Math.round(this.x),y=Math.round(this.y-30-Math.min(1,this.t*6)*8);step(c,x-13,y-12,26,25,INK);step(c,x-11,y-10,22,21,this.ok?'#2f9e68':RED);
 if(this.ok)tick(c,x-7,y-5.5,2);else for(let i=0;i<7;i++){R(c,x-6+i*1.7,y-6+i*1.7,3,3,'#fff');R(c,x+4-i*1.7,y-6+i*1.7,3,3,'#fff');}};
function Heart(x,y,delay){this.x=x;this.y=y;this.t=-delay;}
Heart.prototype.update=function(dt){this.t+=dt;if(this.t>0)this.y-=40*dt;if(this.t>1.1)this.done=true;};
Heart.prototype.draw=function(c){if(this.t>0)heart(c,Math.round(this.x)-7,Math.round(this.y));};
function CoinFly(x,y,delay){this.x0=x;this.y0=y;this.t=-delay;this.d=0.6;}
CoinFly.prototype.update=function(dt,rt){this.t+=dt;if(this.t>=this.d){this.done=true;rt.jarPending--;rt.jar++;rt.jarBump=0.15;Sound.coin();}};
CoinFly.prototype.draw=function(c,rt){if(this.t<0)return;const k=this.t/this.d,q=P.coinAt(rt),x=this.x0+(q.x-this.x0)*k,y=this.y0+(q.y-this.y0)*k-Math.sin(Math.PI*k)*40;coin(c,Math.round(x)-6,Math.round(y)-6);};
P.FX={Px,Mark,Heart,CoinFly};
/* the bell on a shop door */
P.bell=function(){Sound.tone(1568,0.35,'sine',0.05);Sound.tone(2093,0.5,'sine',0.045,null,0.13);};

/* ---------- pause and result cards, on the runner's 320x180 card grid (the runner's own hit boxes) ---------- */
function bigButton(c,b,s,main,on,key,t){panel(c,b.x,b.y,b.w,b.h,main?(on?'#3aa587':TEAL):CREAM,main?{lip:'#8fdcc0',foot:'#1c5c49'}:{});
 text(c,s,b.x+b.w/2-(key?8:0),b.y+b.h/2-0.8,main?14:11,main?'#fff':INK,'center',main?'J':0);if(key){step(c,b.x+b.w-20,b.y+4,12,b.h-9,INK);step(c,b.x+b.w-19,b.y+5,10,b.h-11,CREAM);text(c,key,b.x+b.w-14,b.y+b.h/2-0.8,11,INK,'center','J');}}
function outline(c,b){c.strokeStyle=GOLD;c.lineWidth=2;c.strokeRect(b.x-2,b.y-2,b.w+4,b.h+4);c.lineWidth=1;}
function sheet(c,x,y,w,h,title){wood(c,x-5,y-5,w+10,h+10);panel(c,x,y+16,w,h-16,CREAM,{flat:1});text(c,title,x+w/2,y+6.5,16,'#ffe08a','center','J');}
P.pauseCard=function(c,rt){const b=rt.pauseButtons(),k=L.keysHints();sheet(c,92,46,136,94,'Paused');bigButton(c,b.go,'Go on',true,false,k?'E':'');bigButton(c,b.stop,'Stop',false);if(k)outline(c,rt.pauseSel?b.stop:b.go);};
/* the same facts in the same places as the runner's card: a cheer, the stars, the score, the words she met (tap one to hear it), the coins */
P.resultCard=function(c,rt,CHEER){const r=rt.res,s=r.stars,shown=Math.min(3,Math.floor(rt.stateT/0.35)),k=L.keysHints(),n=rt.dir.met.length;
 const news=rt.game.news&&rt.stateT>1.5?rt.game.news:null;
 sheet(c,42,8,236,166,news||(r.failed?'Out of hearts':CHEER[r.score*2<r.total?0:s]));
 for(let i=0;i<3;i++){const on=i<s&&i<shown,dy=on?-Math.round(Math.max(0,Math.sin(Math.min(1,(rt.stateT-0.35*(i+1))/0.25)*Math.PI))*4):0;L.drawStar(c,132+i*28,28+dy,on);}
 const miss=rt.dir.met.some(w=>r.missedIds.indexOf(w.id)>=0),two=n>5;
 text(c,r.score+' of '+r.total+' right   ·   '+(miss?'Pick a missed word to hear it.':'best run '+(r.bestStreak|0)),160,54.5,9,'#6b5a45','center');
 /* the words she met: one row, or two rows of smaller cards; a long name goes on two lines */
 for(const q of rt.resultSpots()){const bad=r.missedIds.indexOf(q.w.id)>=0,sel=k&&q.i===rt.resultSel,h=two?21:28;
  step(c,q.x-15,q.y-1,30,h+2,bad?RED:'#c9a56a');step(c,q.x-14,q.y,28,h,sel?'#ffe9a8':'#ffffff');L.drawIcon(c,q.w,q.x-(two?9:12),q.y+1.5,two?1.5:2);
  let ws=[q.w.t],fs=9;if(textW(c,q.w.t,9)>42&&/ /.test(q.w.t)){const a=q.w.t.split(' ');ws=[a[0],a.slice(1).join(' ')];if(textW(c,ws[1],9)>42)fs=8.5;}else while(fs>7.5&&textW(c,q.w.t,fs)>42)fs-=0.5;
  ws.forEach((t,i)=>text(c,t,q.x,q.y+h+5.5+i*8.5,fs,bad?'#b0282e':INK,'center'));}
 const b=rt.resultButtons(),on=Math.sin(rt.t*4)>0.6&&rt.stateT>=0.8;coin(c,137,154);text(c,'+'+r.coins,152,159.5,16,'#8a5a32','left','J');text(c,rt.opts.paid?'Tips':'Coins',160,147,9,'#8a5a32','center');
 bigButton(c,b.again,r.failed?'Try again':'Again',false);bigButton(c,b.go,r.failed?'Stop':'Go on',true,on,k?'E':'');
 if(k&&rt.resultSel>=n)outline(c,rt.resultSel===n?b.again:b.go);};

Object.assign(P,{R,step,text,textW,panel,wood,plate,shadow,map,heart,coin,speaker,bulb,tick,face,faceX,mug,glass,bill,sprite,walkFrame,cardButton,say,mark,inBox,pick,rnd});
})(window);
