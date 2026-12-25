/* EnglishTown mini-game: Too Long, Too Short (October, Lady Jin's stall in the Silk Market; Lady Jin's fitter from day 15).
   A tailor's helper. A customer stands on the round mat with her arms out, in a silk robe that fits badly, and says what is wrong:
   "The sleeves are too long." "It's a bit too tight." She drags three bronze pins: the sleeve, the hem, the width at the waist. The
   cloth really gets longer, shorter, wider; every pin moves along seven notches, so "a bit" is one notch and "too long" is two or
   more. When she lets go the customer answers: "Better. A little shorter, please." "Too short now!" "Perfect."
   Some customers say "The robe is very long, and I like it": that part stays as it is ("very" against "too").
   The words tell her the target, never a picture. The English mistakes (a heart, once per customer): the wrong way, or a part the
   customer likes. Going too far is only a slip (the coin). When everything is perfect Lady Jin cuts and the next one steps up.
   From level 2 the customer asks about the red robe on the stand ("Is this one better than the red one?") and she builds the answer
   from tiles; a verdict gets "Why?" and a reason. One question in four is "the same": "This one is as long as the red one."
   Levels: 1 two things, written; 2 three things, written in the first half; 3 three things, voice only.
   Pictures: the customers' heads, hands and shoes are item-robefit-*.png (tools/draft/ying/robefit.py, from the painted figures); the
   robe is drawn here, because its shape changes under her finger. Women's robes hang straight from shoulder to hem, tight or wide.
   Needs minigames.js, parts.js and stage.js first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,wood,plate,INK,GOLD}=P;
const A='assets/october/',C='assets/characters/',BG=A+'scene-silk.png',HER='nar';

/* ---------- the customers: head picture, where the middle of the neck and the chin are in it, voice, robe ---------- */
const WHO=[
 {id:'courta',h:[73,207],v:'courtlady',robe:'blue'},{id:'folk1',h:[61,148],v:'yingman',robe:'green',man:1},{id:'folk4',h:[71,209],v:'yingwoman',robe:'gold'},
 {id:'courtd',h:[83,170],v:'courtlady',robe:'cream'},{id:'servant',h:[80,168],v:'yingman',robe:'blue',man:1},{id:'folk8',h:[80,230],v:'yingwoman',robe:'green'},{id:'courtb',h:[71,214],v:'courtlady',robe:'plum'}];
/* silk: light, lit, itself, shade, deep, line; and the border */
const SILK={blue:['#a9cbe6','#6f9ac4','#4f7aa8','#3b5f8a','#2b466b','#1c2440'],green:['#a6d6ae','#66a87c','#458860','#326a4b','#234c37','#142a20'],gold:['#fff0b8','#f3cb6c','#e1ac44','#bd8431','#8f5c22','#54301a'],
 cream:['#ffffff','#fbf1d9','#efe0bd','#d3bd92','#a98d66','#5c4238'],plum:['#dcaec2','#a86c86','#8d5267','#6d3c50','#4e2a3b','#2e1424'],red:['#ff9c86','#d8483f','#b6282b','#8c1b22','#651219','#380a12']};
const TRIM={blue:SILK.cream,green:SILK.gold,gold:SILK.red,cream:SILK.red,plum:SILK.gold,red:['#9a90a6','#655d70','#4a4352','#37313e','#28232e','#150f1c']};
const SASH={blue:SILK.red,green:SILK.red,gold:SILK.red,cream:TRIM.red,plum:SILK.cream,red:TRIM.red};

/* ---------- what is said: part, which way it is wrong, how much ---------- */
const TOO={sleeve:{long:['The sleeves are a bit too long.','The sleeves are too long.','The sleeves are much too long!'],short:['The sleeves are a bit too short.',"The sleeves aren't long enough.","The sleeves aren't long enough."],like:['The sleeves are very long, and I like them.']},
 hem:{long:['The robe is a bit too long.','The robe is too long.','The robe is much too long!'],short:['The robe is a bit too short.',"The robe isn't long enough.","The robe isn't long enough."],like:['The robe is very long, and I like it.']},
 waist:{long:["It's a bit too loose.","It's too loose here.","It's too loose here."],short:["It's a bit too tight.","It's too tight here.","It's not wide enough here."],like:["It's very loose, and so comfortable!"]}};
const W2={sleeve:['long','short'],hem:['long','short'],waist:['loose','tight']};
const LESS={long:'shorter',short:'longer',loose:'tighter',tight:'looser'};
const better=w=>'Better. A little '+LESS[w]+', please.',still=()=>'Better. Keep going!',now=w=>'Too '+w+' now!';
const SAY={ok:'Perfect.',like:"No, don't touch that! I like it.",way:'Oh no, the other way, please.',why:'Why?',sorry:'Sorry? Say that again.',thanks:'Thank you! Now I can walk.',thanks2:'Thank you! It feels so good.',late:"Too late. It's cut!"};
const JIN={next:'Next, please!',cut:'Good. Now I can cut.',late:'Never mind. Watch my hands.',end:"That's everybody. Good work!"};
/* the question at the end */
const ASK={better:'Is this one better than the red one?',hem:'Is this one longer than the red one?',waist:'Is this one wider than the red one?'};
const ER={hem:['longer','shorter','long'],waist:['wider','narrower','wide']};
const REASON={hem:["It's longer.","It's shorter.","It's more longer."],waist:["It's wider.","It's narrower.","It's more wider."],sleeve:['The sleeves are longer.','The sleeves are shorter.','The sleeves are more longer.']};
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const IDS=['tight','loose','enough','comfortable','than','wide','long','short','better','perfect'];
const PARTS=['sleeve','hem','waist'],TOP=6;

/* ================= the robe, drawn in the figures' own size (400 from head to floor; the middle is x 0) ================= */
/* a smooth outline through points; a third value 1 = a corner */
function path(c,p,open){const n=p.length,g=i=>open?p[Math.max(0,Math.min(n-1,i))]:p[(i+n)%n];c.moveTo(p[0][0],p[0][1]);for(let i=0;i<(open?n-1:n);i++){const a=g(i-1),b=g(i),d=g(i+1),e=g(i+2),k=1/6,s=b[2]?0:k,q=d[2]?0:k;
  c.bezierCurveTo(b[0]+(d[0]-a[0])*s,b[1]+(d[1]-a[1])*s,d[0]-(e[0]-b[0])*q,d[1]-(e[1]-b[1])*q,d[0],d[1]);}if(!open)c.closePath();}
/* a fold: a wedge that is thin, wide, thin along a line */
function fold(c,p,w,col,a){const l=[],r=[];p.forEach((q,i)=>{const b=p[Math.min(p.length-1,i+1)],o=p[Math.max(0,i-1)],dx=b[0]-o[0],dy=b[1]-o[1],d=Math.hypot(dx,dy)||1,k=w[Math.min(w.length-1,i)]/2;l.push([q[0]-dy/d*k,q[1]+dx/d*k]);r.unshift([q[0]+dy/d*k,q[1]-dx/d*k]);});
 c.globalAlpha=a==null?1:a;c.fillStyle=col;c.beginPath();path(c,l.concat(r));c.fill();c.globalAlpha=1;}
/* one piece of cloth: its line, itself, then what is painted on it (clipped to it) */
function cloth(c,p,k,on,lw){c.lineJoin='round';c.beginPath();path(c,p);c.lineWidth=(lw==null?3:lw)*2;c.strokeStyle=k[5];if(lw!==0)c.stroke();c.fillStyle=k[2];c.fill();if(on){c.save();c.beginPath();path(c,p);c.clip();on(k);c.restore();}}
/* small woven flowers, on a grid that stays with the cloth */
function flowers(c,k,x0,y0,x1,y1){c.globalAlpha=0.55;for(let j=0,y=y0;y<y1;y+=24,j++)for(let x=x0+(j%2?13:0);x<x1;x+=26){c.fillStyle=k[1];for(const [a,b] of[[0,-3.6],[3.4,-1.1],[2.1,2.9],[-2.1,2.9],[-3.4,-1.1]]){c.beginPath();c.arc(x+a,y+b,2.2,0,7);c.fill();}c.fillStyle=k[3];c.beginPath();c.arc(x,y,1.4,0,7);c.fill();}c.globalAlpha=1;}
const NOTCH=19;
const GEO={xe:v=>86+v*NOTCH,yh:v=>323+v*NOTCH,hw:v=>v>=3?50+(v-3)*9:50-(3-v)*1.6};
/* r {sleeve, hem, waist: 0 to 6}; o {silk, rack (nobody in it), who, pins:{part:1}, hop, sway, t, look} */
function robe(c,r,o){const k=SILK[o.silk],tr=TRIM[o.silk],sa=SASH[o.silk],t=o.t||0,xe=GEO.xe(r.sleeve),yh=GEO.yh(r.hem),hw=GEO.hw(r.waist),tight=Math.max(0,3-r.waist)/3,loose=Math.max(0,r.waist-3)/3;
 const over=Math.max(0,yh-394),y1=Math.min(yh,394),sw=(o.sway||0)*4;
 /* shoes and legs */
 if(!o.rack){for(const s of[-1,1]){cloth(c,[[s*22-12,300,1],[s*22+12,300,1],[s*22+11,384],[s*22-11,384]],['#fff','#fffaf0','#f1e6d0','#d5c4a4','#b29c78','#5c4238'],q=>{R(c,s*22+3,300,12,90,q[3]);},2.6);}
  const sh=pic(A+'item-robefit-shoes.png');if(sh){c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(sh,-50,370);}}
 /* arms and hands */
 for(const s of[-1,1]){c.save();c.scale(s,1);
  if(!o.rack){const w=o.who&&o.who.man;cloth(c,[[60,177,1],[132,176],[146,178,1],[146,198,1],[130,200],[60,203,1]],['#ffd9b8','#fbc79c','#f3b48a','#d98f66','#b8694a','#70221e'],q=>{R(c,60,194,90,12,q[3]);},2.6);
   const h=pic(A+'item-robefit-hand'+(w?'m':'')+'.png');if(h){c.save();c.translate(142,188);c.rotate(-1.36);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(h,-21,-16);c.restore();}}
  /* the sleeve hangs from the arm; what is longer than the arm falls down */
  const dr=Math.pow(Math.max(0,xe-158),1.5)*0.16,yt=171+dr,yb=244+dr*1.15,m=(52+xe)/2;
  const q=[[20,160],[46,165],[m,168+dr*0.12],[xe-4,yt,1],[xe+1,(yt+yb)/2],[xe-7,yb,1],[m+6,233+dr*0.4],[60,224],[40,228,1],[30,190]];
  cloth(c,q,k,()=>{if(o.silk!=='plum')flowers(c,k,56,178,xe,262);
   for(let i=0,x=70;x<xe-6;x+=22,i++){const b=226+(x>150?(x-150)*0.3:0)+(i%2)*6;fold(c,[[x-10,176+i%3*4],[x-2,202],[x+4,b]],[1,6,9],i%2?k[3]:k[1],i%2?0.8:0.75);}
   fold(c,[[34,166],[m,175+dr*0.1],[xe,yt+7]],[2,7,3],k[0],0.5);fold(c,[[44,226],[m,230+dr*0.4],[xe-10,yb-2]],[8,14,10],k[3],0.8);fold(c,[[48,176],[54,198],[52,226]],[2,8,6],k[4],0.7);});
  /* its border */
  cloth(c,[[xe-18,yt-0.5+(xe>158?-dr*0.25:0),1],[xe-4,yt,1],[xe+1,(yt+yb)/2],[xe-7,yb,1],[xe-21,yb-2,1],[xe-14,(yt+yb)/2]],tr,z=>{fold(c,[[xe-13,yt],[xe-9,(yt+yb)/2],[xe-17,yb]],[3,4,3],z[0],0.55);},2.4);
  if(o.pins&&o.pins.sleeve)for(let i=0;i<3;i++)pin(c,xe-24-(i===1?-3:0),yt+14+i*24);
  c.restore();}
 /* the cloth that lies on the floor */
 if(over>0){const e=over,x=hw+8+e*0.95,y=398+e*0.62;const q=[[-hw-5,372],[-hw-8,388],[-x,397+e*0.16],[-x*0.82,y-2],[-x*0.45,y-5],[-x*0.12+sw*0,y+3],[x*0.28,y-3],[x*0.62,y+1],[x,396+e*0.2],[hw+8,388],[hw+5,372]];
  cloth(c,q,k,()=>{for(let i=-3;i<=3;i++){const a=i*hw*0.33;fold(c,[[a*0.8,376],[a*1.1,392],[a*1.75,y+2]],[2,7,8],i%2?k[3]:k[1],0.8);}});
  c.save();c.beginPath();path(c,q);c.clip();c.lineJoin='round';for(const [w,col] of[[22,tr[5]],[17,tr[2]]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();path(c,q.slice(2,9),true);c.stroke();}c.strokeStyle=tr[0];c.globalAlpha=0.5;c.lineWidth=2;c.beginPath();path(c,q.slice(2,9).map(z=>[z[0]*0.95,z[1]-5]),true);c.stroke();c.globalAlpha=1;c.restore();}
 /* the body: straight from the shoulders to the hem */
 const top=Math.max(hw-2,46),bd=[[-24,156],[-46,164],[-top,180],[-hw,214],[-hw-1,250],[-hw-4,y1-6,1],[-hw*0.5,y1+1],[0,y1+3],[hw*0.5,y1+1],[hw+4,y1-6,1],[hw+1,250],[hw,214],[top,180],[46,164],[24,156]];
 cloth(c,bd,k,()=>{R(c,hw*0.52,150,hw,260,k[3]);R(c,hw*0.82,150,hw,260,k[4]);if(o.silk!=='plum')flowers(c,k,-hw+8,270,hw,y1);if(o.silk!=='plum')flowers(c,k,-hw+14,186,hw,246);
  R(c,-hw*0.74,262,5+loose*4,150,k[1]);R(c,-hw*0.74+7+loose*4,262,2,150,k[0]);
  const n=5+Math.round(loose*3);for(let i=0;i<n;i++){const a=-hw+(i+0.8)*(2*hw/n);fold(c,[[a*0.86,258],[a,320],[a*1.04,y1]],[0,4+loose*3,8+loose*4],i%2?k[3]:k[4],i%2?0.9:0.55);if(i%2===0)fold(c,[[a*0.86-5,264],[a-6,320],[a*1.04-7,y1]],[0,3,4],k[1],0.9);}
  fold(c,[[-hw+8,184],[-hw+15,212],[-hw+13,244]],[1,8,3],k[1],0.9);
  if(loose>0)for(const s of[-1,1])fold(c,[[s*(hw-10),188],[s*(hw-20),220],[s*(hw-12),248]],[2,8+loose*7,12],k[3],0.8);
  /* tight: the cloth is pulled to the knot from every side */
  if(tight>0)for(const s of[-1,1])for(let i=0;i<4;i++){const y=[196,214,282,302][i],x=s*(hw-2);fold(c,[[x,y],[s*hw*0.55,(y+250)/2+(i<2?6:-6)],[s*10,i<2?242:264]],[4,3.4,0.5],i%2?k[4]:k[3],0.35+tight*0.65);fold(c,[[x,y-4],[s*hw*0.55,(y+250)/2+(i<2?2:-10)],[s*12,i<2?239:261]],[2.4,2,0.4],k[0],0.3+tight*0.5);}
  R(c,-hw-4,262,hw*2+8,7,k[4]);});
 /* the front edge winds round the skirt */
 if(y1>300){c.save();c.beginPath();path(c,bd);c.clip();const e=[[hw+6,264],[hw*0.5,300],[-hw*0.2,342],[-hw*0.72,y1+6]];for(const [w,col] of[[17,tr[5]],[12.5,tr[2]]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();path(c,e,true);c.stroke();}c.globalAlpha=0.55;c.strokeStyle=tr[0];c.lineWidth=2;c.beginPath();path(c,e.map(z=>[z[0]-3,z[1]-2.5]),true);c.stroke();c.globalAlpha=1;c.restore();}
 /* the hem's border */
 if(!over){cloth(c,[[-hw-3.5,y1-18,1],[0,y1-12],[hw+3.5,y1-18,1],[hw+4,y1-5,1],[hw*0.5,y1+1.5],[0,y1+3],[-hw*0.5,y1+1.5],[-hw-4,y1-5,1]],tr,z=>{R(c,hw*0.5,y1-20,hw,30,z[3]);c.globalAlpha=0.6;c.strokeStyle=z[0];c.lineWidth=2.4;c.beginPath();path(c,[[-hw-3,y1-14],[0,y1-8],[hw*0.4,y1-10]],true);c.stroke();c.globalAlpha=1;},2.6);}
 if(o.pins&&o.pins.hem)for(let i=-2;i<=2;i++)pin(c,i*hw*0.42,(over?392:y1)-24-(Math.abs(i)===2?3:0));
 /* the collar: crossed, open a little further when it is tight */
 const g=tight*9;cloth(c,[[-17-g*0.4,155,1],[0,170],[17+g*0.4,155,1],[8+g,182],[-4,206+g,1],[-12-g,182]],['#ffffff','#fffaf0','#f3ead8','#d8c8a8','#b29c78','#5c4238'],q=>{fold(c,[[3,166],[1,184],[-3,204]],[1,3,1],q[3]);},2);
 const co=(p,w)=>{c.lineCap='butt';for(const [z,col] of[[w+4.6,tr[5]],[w,tr[2]]]){c.strokeStyle=col;c.lineWidth=z;c.beginPath();path(c,p,true);c.stroke();}c.globalAlpha=0.55;c.strokeStyle=tr[0];c.lineWidth=2;c.beginPath();path(c,p.map(z=>[z[0]-2.4,z[1]-2]),true);c.stroke();c.globalAlpha=1;};
 c.save();c.beginPath();path(c,bd);c.clip();co([[-23-g*0.4,154],[-13-g*0.5,180],[2,208+g]],10);co([[24+g*0.4,153],[12+g*0.6,184],[-12,214+g*0.6],[-hw+10,250]],11);c.restore();
 /* the sash and its two ends */
 const sag=loose*9;cloth(c,[[-hw-2.5,247,1],[0,251+sag],[hw+2.5,247,1],[hw+2.5,262-tight*2,1],[0,266+sag-tight*2],[-hw-2.5,262-tight*2,1]],sa,z=>{R(c,hw*0.5,240,hw,50,z[3]);fold(c,[[-hw,251],[0,255+sag],[hw*0.5,254+sag]],[2,4,1],z[0],0.7);for(let i=0;i<Math.round(tight*4);i++)fold(c,[[10-i*14,252],[4-i*14,264]],[3,1],z[4],0.8);},2.6);
 for(const e of[[[13,262+sag],[16+sw,292+sag],[13+sw*2,322+sag-tight*20]],[[20,262+sag],[27+sw,286+sag],[27+sw*2,310+sag-tight*18]]]){c.lineCap='butt';for(const [w,col] of[[11.5,sa[5]],[7,sa[2]]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();path(c,e,true);c.stroke();}c.strokeStyle=sa[1];c.lineWidth=2;c.beginPath();path(c,e.map(z=>[z[0]-1.6,z[1]]),true);c.stroke();}
 cloth(c,[[8,252+sag],[16,247+sag],[25,252+sag],[24,263+sag],[16,267+sag],[8,262+sag]],sa,z=>{fold(c,[[11,254+sag],[16,251+sag]],[2,3],z[0],0.9);},2.4);
 if(o.pins&&o.pins.waist)for(const s of[-1,1])for(let i=0;i<2;i++)pin(c,s*(hw-9),236-i*20);
 /* the head */
 if(o.who&&!o.rack){const h=pic(A+'item-robefit-head-'+o.who.id+'.png');if(h){const z=0.76,b=o.nod||0;cloth(c,[[-13,146,1],[13,146,1],[14,160],[0,167],[-14,160]],['#ffd9b8','#fbc79c','#e59c74','#cf8560','#b8694a','#70221e'],null,2);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(h,-o.who.h[0]*z,160-o.who.h[1]*z+b,h.naturalWidth*z,h.naturalHeight*z);}}}
/* a bronze pin with a round head */
function pin(c,x,y){R(c,x-1.2,y,2.4,9,'#5a3412');c.fillStyle='#3a1c10';c.beginPath();c.arc(x,y,4.4,0,7);c.fill();c.fillStyle='#e8bc42';c.beginPath();c.arc(x,y,3,0,7);c.fill();R(c,x-1.8,y-1.8,1.6,1.6,'#fff6c8');}

MiniGames.titles.robefit='Too Long, Too Short';
MiniGames.register('robefit',function(){
 const g={view:{minH:288},voice:'ladyjin',rulebook:true,controls:'tap',clock:[0,44,50,48],cfg:{warm:1,rush:1},minWords:5,maxWords:8,title:'TOO LONG, TOO SHORT',capX:430,outro:true,
  card:{host:'Lady Jin',goal:'Listen, then make the robe fit.',face:C+'face-ying-jin.png'}};
 g.makeWords=function(list,ctx,opts){const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;const ws=S.take(list,ctx,{only:w=>IDS.indexOf(w.id)>=0,n:6,month:10});
  IDS.forEach(id=>{const w=ws.length<5&&!ws.some(o=>o.id===id)&&S.word(id);if(w)ws.push(Object.assign({},w,{draw:w.pic===true?undefined:S.hearIcon}));});
  /* five customers a round, however many of the words are new */
  const f=ws.some(w=>w.isNew!==undefined)?ws.filter(w=>w.isNew).length:2;this.cfg={warm:1,rush:3-Math.min(2,f)};return ws;};
 g.init=function(rt){this.rt=rt;S.preload([BG,C+'figure-ying-jin.png',A+'item-robefit-shoes.png',A+'item-robefit-hand.png',A+'item-robefit-handm.png',...['blue','yellow','red','green'].map(k=>A+'item-silk-'+k+'.png')].concat(...WHO.map(w=>[A+'item-robefit-head-'+w.id+'.png',C+'figure-ying-'+w.id+'.png'])));
  this.fin=new S.Finger(this);this.line=shuffle(WHO.slice(0,3)).concat(shuffle(WHO.slice(3)));this.cu=null;this.ph='gap';this.w=0.2;this.act=0;this.drag=null;this.jin=null;this.nod=0;this.bits=[];this.qs=[];this.step=0;this.back=0;this.qn=0;this.over=false;this.onView(rt.vw);};
 /* the mat in the middle, the queue on the left, Lady Jin on the right */
 g.onView=function(v){const H=Math.round(v.H-v.bot),sh=this.cut=S.shift({vw:v},30),low=H>=420;this.fl=H;this.mat=288-sh;this.k=Math.min(0.72,(this.mat+3-(8+v.top))/(237+160*0.98));if(low)this.k=0.72;
  this.cx=312;const th=this.th=low?46:Math.min(44,38+(H-288)*0.09);this.tileY=H-(low?40:7)-th;this.slotY=this.tileY-th-7;this.qFl=Math.min(this.mat-34,this.slotY-19);this.qk=Math.min(0.5,(this.qFl-(6+v.top))/(237+160));
  this.jx=594;this.jf=low?this.mat+52:H-7;this.jh=low?230:Math.min(214,this.jf-112-v.top);if(this.qt)this.layTiles();};
 /* from robe to screen */
 g.place=function(){const e=this.back,s=e*e*(3-2*e),k=this.k+(this.qk-this.k)*s;return {k,x:this.cx+(301-this.cx)*s+(this.cu?this.cu.dx||0:0),f:this.mat+2+(this.qFl-this.mat-2)*s};};
 
 /* where the bronze pins to drag are: {x, y, dir} */
 g.knob=function(p,v){const q=this.place(),k=q.k,r=this.cu.r;v=v==null?r[p]:v;
  if(p==='sleeve')return {x:q.x+GEO.xe(v)*k+17,y:q.f+(204-400)*k,ax:1};
  if(p==='hem')return {x:q.x+(GEO.hw(r.waist)+8)*k+34,y:q.f+(GEO.yh(v)-8-400)*k,ax:0};
  return {x:q.x-(52+v*NOTCH)*k-16,y:q.f+(268-400)*k,ax:-1};};
 g.open=function(p){return this.ph==='fit'&&this.cu&&!this.cu.done[p];};
 g.live=function(){const t=this.rt.turn;return !!t&&!t.done&&!this.rt.noMore&&(this.ph==='fit'||(this.ph==='q'&&!!this.qt));};

 /* ---------- a customer ---------- */
 g.next=function(t){const rt=this.rt,lv=this.level,w=t.word.id,easy=t.demo||t.phase==='warm',who=this.line.shift();this.line.push(who);
  const c=this.cu={who,r:{},goal:{},like:{},say:[],done:{},pins:{},dx:0,in:0,hop:0,nod:0,shake:0},n=t.demo?1:lv===1?2:3;
  let ps=shuffle(PARTS),like=null;const want=/tight|loose|wide|comfortable/.test(w)?'waist':/enough|long|short/.test(w)?pick(['sleeve','hem']):null;if(want)ps=[want].concat(ps.filter(p=>p!==want));
  if(!easy&&(w==='comfortable'||Math.random()<[0,0.45,0.6,0.85][lv]))like=w==='comfortable'?'waist':ps[1];
  PARTS.forEach(p=>{c.r[p]=c.goal[p]=3;});
  ps.slice(0,n).forEach(p=>{let d,s;if(p===like){c.r[p]=c.goal[p]=p==='waist'?5:5;c.like[p]=1;c.say.push({p,s:TOO[p].like[0]});return;}
   const long=p==='waist'?(w==='loose'?true:/tight|wide/.test(w)?false:Math.random()<0.5):w==='enough'||w==='short'?false:w==='long'||Math.random()<0.6;
   d=pick(easy?[2]:p==='waist'?[1,2,2]:long?[1,2,3]:[1,2]);const goal=p==='waist'?pick(long?[3,4]:[3,4,4]):pick(long?[2,3,3]:[3,3,2].filter(x=>x-d>=0));c.goal[p]=goal;c.r[p]=goal+(long?d:-d);
   s=TOO[p][long?'long':'short'];s=p==='waist'&&!long&&d===2?(w==='wide'?s[2]:pick(s.slice(1))):s[d-1];c.say.push({p,s});});
  PARTS.forEach(p=>{if(!ps.slice(0,n).includes(p)||c.like[p])c.quiet=c.quiet||{};if(!ps.slice(0,n).includes(p)){c.like[p]=1;c.quiet[p]=1;}});
  c.start=Object.assign({},c.r);this.step=0;this.back=0;this.qt=null;this.red=null;this.reply=null;this.ph='in';this.act=0;this.drag=null;
  const ask=lv>1&&!easy;c.ask=ask;if(ask)S.moreTime(t,1.25);};
 g.todo=function(){const c=this.cu;return c?c.say.filter(q=>!c.like[q.p]&&!c.done[q.p]):[];};
 g.sayAll=function(slow){const c=this.cu;S.speak(this.rt,c.say.filter(q=>!c.done[q.p]).map(q=>[c.who.v,q.s]),slow);};
 g.tell=function(s,x,t){this.reply={s,t:t||1.7,x};S.speak(this.rt,[[this.cu.who.v,s]]);this.cu.nod=0.3;};
 g.onHear=function(){const rt=this.rt,c=this.cu;if(!c)return;if(this.ph==='fit')this.sayAll(rt.dir.slow);else if(this.ph==='q')S.speak(rt,[[c.who.v,this.qt&&this.qt.why?SAY.why:this.qs.s]],rt.dir.slow);};
 g.onHint=function(){if(!this.live())return;const rt=this.rt;rt.hint();this.show=3.2;if(this.ph==='fit')this.sayAll(true);else S.speak(rt,[[HER,this.qt.why?this.qt.say:cap(this.qt.ok[0].join(' '))+'.']],true);};

 /* ---------- she lets go of a pin ---------- */
 g.judge=function(p,from){const rt=this.rt,c=this.cu,v=c.r[p],go=c.goal[p],q=this.knob(p),lw=W2[p];this.drag=null;if(v===from)return;
  if(c.like[p]){this.bad(p,from,c.quiet&&c.quiet[p]?SAY.like:SAY.like,q);return;}
  if((v-from)*(go-from)<0){this.bad(p,from,SAY.way,q);return;}
  c.pins[p]=1;Sound.place();
  if(v===go){c.done[p]=1;c.hop=0.3;const left=this.todo().length;if(left){rt.parts.push(new P.FX.Mark(q.x,q.y,true));Sound.right(2);this.tell(SAY.ok,true,1.2);}else this.fitted(q);return;}
  const d=v-go,w=d>0?lw[0]:lw[1];
  if(d*(from-go)<0){rt.slip();Sound.boing();c.shake=0.3;this.tell(now(w));return;}
  Sound.pop();this.tell(Math.abs(d)===1?better(w):still(w));};
 g.bad=function(p,from,s,q){const rt=this.rt,c=this.cu;rt.fxWrong(q.x,q.y);c.shake=0.4;c.backTo={p,v:from,t:0.9};this.tell(s,true,2.2);const t=c.like[p]?(p==='waist'?'comfortable':'long'):p==='waist'?(from>c.goal[p]?'loose':'tight'):from>c.goal[p]?'long':'enough';rt.test(t,false);if(!rt.turn.missed)rt.markMiss();};
 /* everything is perfect: Lady Jin cuts */
 g.fitted=function(q){const rt=this.rt,c=this.cu;this.ph='cut';this.w=0;this.cutT=0;c.say.forEach(z=>{if(!rt.turn.missed)rt.test(z.p==='waist'?(c.start.waist>c.goal.waist?'loose':'tight'):'long',true);});this.reply={s:SAY.ok,t:1.2,x:true};this.jin={s:JIN.cut,t:2.2};S.speak(rt,[[c.who.v,SAY.ok],['ladyjin',JIN.cut]]);
  rt.parts.push(new P.FX.Mark(q.x,q.y,true));Sound.right(4);if(!c.ask){rt.fxRight(this.cx,this.mat-60);if(rt.turn.special)rt.fxHearts(this.cx,this.mat-90);rt.endTurn();}};
 g.snip=function(){const q=this.place(),c=this.cu,k=SILK[c.who.robe],h=GEO.hw(c.r.waist)*q.k,y=q.f+(Math.min(394,GEO.yh(c.r.hem))-400)*q.k;for(let i=0;i<14;i++)this.bits.push({x:q.x-h+Math.random()*h*2,y:y-4+Math.random()*6,vx:(Math.random()-0.5)*70,vy:-20-Math.random()*50,r:Math.random()*3,c:k[i%4],t:0.9+Math.random()*0.5,w:3+Math.random()*4});Sound.tone(1900,0.05,'square',0.03,900);Sound.tone(1500,0.05,'square',0.03,700,0.09);};

 /* ---------- the question at the end: she builds the answer ---------- */
 g.question=function(){const c=this.cu,rt=this.rt,n=this.qn++;let kind=['better','same','better','other'][(n+(this.qo==null?(this.qo=Math.floor(Math.random()*4)):this.qo))%4],p,d=0;
  const cur={sleeve:c.r.sleeve,hem:c.r.hem,waist:c.r.waist};
  p=kind==='better'?pick(PARTS):pick(['hem','waist']);const red=this.red=Object.assign({},cur);this.now=Object.assign({},cur);
  if(kind!=='same'){const o=[0,1,2,3,4,5,6].filter(v=>Math.abs(v-cur[p])>=2&&Math.abs(v-cur[p])<=4&&(p!=='hem'||v<=4)&&(p!=='waist'||(v>=3||cur[p]>=5)));red[p]=pick(o.length?o:[cur[p]>3?cur[p]-2:cur[p]+2]);d=Math.sign(cur[p]-red[p]);}
  this.qs={kind,p,d,s:kind==='better'?ASK.better:ASK[p]};this.ph='q';this.back=this.back||0.001;this.qt=null;this.w=1.1;this.reply=null;S.speak(rt,[[c.who.v,this.qs.s]],rt.turn.slow||rt.dir.slow);};
 const T1='this one',T2='the red one';
 g.makeTiles=function(){const q=this.qs,er=ER[q.p];let ok,ts;
  if(q.kind==='better'){ok=[[T1,'is','better','than',T2],[T2,'is','better','than',T1]];ts=[T1,'is','better','more better','than',T2];}
  else{const as='as '+er[2]+' as',a=q.d?er[0]:0;ok=q.d>0?[[T1,'is',er[0],'than',T2]]:q.d<0?[[T2,'is',er[0],'than',T1],["it",'is']].slice(0,1):[[T1,'is',as,T2],[T2,'is',as,T1]];ts=[T1,'is',er[0],as,'than',T2];if(this.level===3&&q.d)ts.push('more '+er[2]);}
  this.qt={ok,tiles:shuffle(ts).map(s=>({s,at:-1})),got:[],t:0};this.layTiles();};
 g.whyTiles=function(first){const q=this.qs,r=REASON[q.p],up=first===T1?q.d>0:q.d<0,say=r[up?0:1];this.qt={why:true,say,ok:[[say]],tiles:shuffle(r).map(s=>({s,at:-1})),got:[],t:0};this.layTiles();};
 g.measure=function(){const cv=this._mc||(this._mc=document.createElement('canvas').getContext('2d'));return cv;};
 g.layTiles=function(){const c=this.measure(),q=this.qt,fs=this.fs=16,ws=q.tiles.map(t=>t.w=Math.max(44,textW(c,t.s,fs)+22));let gap=8,sum=ws.reduce((a,b)=>a+b,0)+gap*(ws.length-1);if(sum>624){const z=(624-gap*(ws.length-1))/(sum-gap*(ws.length-1));q.tiles.forEach(t=>{t.w=t.w*z;});this.fs=Math.max(14,fs*z);sum=624;}let x=320-sum/2;q.tiles.forEach(t=>{t.hx=x;t.hy=this.tileY;t.h=this.th;if(t.x==null){t.x=x;t.y=this.tileY+30;}x+=t.w+gap;});this.laySlots();};
 g.laySlots=function(){const q=this.qt;let sum=q.got.reduce((a,t)=>a+t.w+5,0),x=Math.max(20,320-Math.max(sum,q.why?0:300)/2);this.slot={x:x-8,w:0};q.got.forEach(t=>{t.sx=x;t.sy=this.slotY+1;x+=t.w+5;});this.slot.next=x;};
 g.tap=function(i){const q=this.qt,t=q.tiles[i],rt=this.rt;if(!t||rt.lockT>0)return;if(t.at>=0){q.got=q.got.filter(o=>o!==t);t.at=-1;q.got.forEach((o,k)=>{o.at=k;});Sound.pop();this.laySlots();return;}
  t.at=q.got.length;q.got.push(t);Sound.pick();this.laySlots();const seq=q.got.map(o=>o.s),np=seq.filter(s=>s===T1||s===T2).length;if(q.why||np===2||seq.length===5)this.checkSay(seq);};
 g.checkSay=function(seq){const rt=this.rt,q=this.qt,c=this.cu,hit=q.ok.find(o=>o.join('|')===seq.join('|')),pl=this.place();
  if(hit){const said=q.why?q.say:cap(seq.join(' '))+'.';q.good=true;
   if(!q.why&&this.qs.kind==='better'){Sound.right(3);rt.parts.push(new P.FX.Mark(320,this.slotY,true));this.first=seq[0];this.ph='why';this.w=0.5;S.speak(rt,[[HER,said],[c.who.v,SAY.why]]);return;}
   if(!rt.turn.missed){rt.test('than',true);}
   rt.fxRight(320,this.slotY);if(rt.turn.special)rt.fxHearts(pl.x,pl.f-120);rt.endTurn();c.hop=0.3;const bye=this.first===T2?SAY.late:c.who.man?SAY.thanks:SAY.thanks2;this.first=null;this.reply={s:bye,t:9,x:true};this.ph='bye';this.w=0.7;S.speak(rt,[[HER,said],[c.who.v,bye]]);return;}
  /* wrong: what was right so far stays */
  rt.fxWrong(320,this.slotY);rt.test(q.why?(this.qs.p==='waist'?'wide':'long'):'than',false);if(!rt.turn.missed)rt.markMiss();this.reply={s:SAY.sorry,t:1.6,x:true};S.speak(rt,[[c.who.v,SAY.sorry]]);q.miss=(q.miss|0)+1;q.fall={t:0.7,keep:Math.max(...q.ok.map(o=>{let n=0;while(n<seq.length&&o[n]===seq[n])n++;return n;}))};if(q.miss>1)this.show=3;};
 g.onTimeUp=function(turn){const rt=this.rt,c=this.cu;this.drag=null;this.jin={s:JIN.late,t:3};if(!c){rt.endTurn(turn);return;}
  if(this.ph==='q'&&this.qt||this.ph==='why'){if(!this.qt||this.ph==='why')this.qt=null;const q=this.qt;if(q){const o=q.ok[0];q.got=[];q.tiles.forEach(t=>{t.at=-1;});o.forEach(s=>{const t=q.tiles.find(z=>z.s===s&&z.at<0);if(t){t.at=q.got.length;q.got.push(t);}});q.good=true;this.laySlots();S.speak(rt,[['ladyjin',JIN.late],[HER,q.why?q.say:cap(o.join(' '))+'.']]);}else S.speak(rt,[['ladyjin',JIN.late]]);}
  else{c.auto=1;S.speak(rt,[['ladyjin',JIN.late]]);}
  this.first=null;this.reply=null;rt.endTurn(turn);this.ph='late';this.w=1.6;};

 /* ---------- her finger ---------- */
 g.knobAt=function(x,y){let b=null,bd=34;for(const p of PARTS)if(this.open(p)){const q=this.knob(p),d=Math.hypot(q.x-x,q.y-y);if(d<bd){bd=d;b=p;}}return b;};
 g.onDown=function(x,y){if(!this.live())return false;if(this.ph==='q'){const i=this.qt.tiles.findIndex(t=>P.inBox({x:t.x,y:t.y,w:t.w,h:t.h},x,y,4));if(i<0||this.qt.good||this.qt.fall)return false;this.tap(i);return true;}
  if(this.cu.backTo)return false;const p=this.knobAt(x,y);if(!p)return false;const q=this.knob(p);this.drag={p,from:this.cu.r[p],dx:q.x-x,dy:q.y-y,sx:x,sy:y,far:0,side:q.ax===0?y-q.y:x-q.x};Sound.pick();return true;};
 g.onMove=function(x,y){const d=this.drag,c=this.cu;if(!d||!c)return;d.far=Math.max(d.far,Math.hypot(x-d.sx,y-d.sy));if(d.far<5)return;const k=this.place().k*NOTCH,ax=this.knob(d.p).ax,m=ax===0?y-d.sy:(x-d.sx)*ax,was=Math.round(c.r[d.p]);c.r[d.p]=Math.max(0,Math.min(TOP,d.from+m/k));if(Math.round(c.r[d.p])!==was)Sound.tone(420+c.r[d.p]*50,0.04,'triangle',0.05);};
 g.onUp=function(x,y,cancel){const d=this.drag,c=this.cu;this.drag=null;if(!d||!c)return;if(cancel){c.r[d.p]=d.from;return;}
  if(d.far<5){const ax=this.knob(d.p).ax,s=(d.side<0?-1:1)*(ax||1);c.r[d.p]=Math.max(0,Math.min(TOP,d.from+s));}else c.r[d.p]=Math.round(c.r[d.p]);this.judge(d.p,d.from);};
 g.targets=function(){if(!this.live())return [];if(this.ph==='q')return this.qt.good||this.qt.fall?[]:this.qt.tiles.map((t,i)=>({id:'t'+i,x:t.x,y:t.y,w:t.w,h:t.h}));
  const o=[];for(const p of PARTS)if(this.open(p)){const q=this.knob(p);if(q.ax===0)o.push({id:p+'-',x:q.x-22,y:q.y-26,w:44,h:26},{id:p+'+',x:q.x-22,y:q.y,w:44,h:26});else o.push({id:p+(q.ax>0?'-':'+'),x:q.x-26,y:q.y-22,w:26,h:44},{id:p+(q.ax>0?'+':'-'),x:q.x,y:q.y-22,w:26,h:44});}return o;};
 g.pick=function(id){if(!this.live())return;if(this.ph==='q'){this.tap(+id.slice(1));return;}const p=id.slice(0,-1),c=this.cu;if(!this.open(p)||c.backTo)return;const f=c.r[p];c.r[p]=Math.max(0,Math.min(TOP,f+(id.slice(-1)==='+'?1:-1)));this.judge(p,f);};

 /* ---------- time ---------- */
 g.update=function(dt){const rt=this.rt,c=this.cu,sp=Math.max(0.85,rt.speed()),hold=()=>{if(!(rt.talkT>0.06))rt.talkT=0.06;};
  if(this.nod>0)this.nod-=dt;if(this.show>0)this.show-=dt;if(this.reply&&(this.reply.t-=dt)<=0&&!(rt.talkT>0&&this.reply.t>-3))this.reply=null;if(this.jin&&(this.jin.t-=dt)<=0)this.jin=null;
  for(const b of this.bits){b.t-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=200*dt;b.r+=dt*4;if(b.y>this.mat+8)b.vy=b.vx=0;}this.bits=this.bits.filter(b=>b.t>0);
  if(c){if(c.hop>0)c.hop-=dt;if(c.nod>0)c.nod-=dt;if(c.shake>0)c.shake-=dt;if(c.backTo&&(c.backTo.t-=dt)<=0){const b=c.backTo;c.r[b.p]+=(b.v-c.r[b.p])*Math.min(1,dt*14);if(Math.abs(c.r[b.p]-b.v)<0.05){c.r[b.p]=b.v;c.backTo=null;}}
   if(c.auto)PARTS.forEach(p=>{c.r[p]+=(c.goal[p]-c.r[p])*Math.min(1,dt*5);});}
  const qt=this.qt;if(qt){qt.t+=dt;const e=1-Math.pow(0.00002,dt);qt.tiles.forEach(t=>{const tx=t.at>=0?t.sx:t.hx,ty=t.at>=0?t.sy:t.hy;t.x+=(tx-t.x)*e;t.y+=(ty-t.y)*e;});if(qt.fall&&(qt.fall.t-=dt)<=0){qt.got.slice(qt.fall.keep).forEach(t=>{t.at=-1;});qt.got=qt.got.slice(0,qt.fall.keep);qt.fall=null;this.laySlots();}}
  if(this.back>0&&this.back<1&&this.ph!=='out')this.back=Math.min(1,this.back+dt*2.2);
  if(this.ph==='gap'){this.w-=dt;if(this.w<=0){const t=rt.nextTurn();if(t)this.next(t);else if(rt.noMore)this.finish();}}
  else if(this.ph==='in'){hold();c.in+=dt*1.7*sp;if(c.in>=1){c.in=1;this.ph='fit';this.act=0;rt.poof(this.cx,this.mat-70);c.hop=0.3;this.sayAll(rt.turn.slow||rt.dir.slow);}}
  else if(this.ph==='cut'){hold();this.w+=dt;const a=0.75;if(this.w>a&&!this.cutT){this.cutT=1;this.snip();}if(this.cutT===1&&this.w>a+0.3){this.cutT=2;this.snip();c.pins={};}
   if(this.w>1.7&&rt.talkT<=0.1){if(c.ask)this.question();else{this.ph='bye';this.w=0.5;const s=c.who.man?SAY.thanks:SAY.thanks2;this.reply={s,t:9,x:true};S.speak(rt,[[c.who.v,s]]);}}}
  else if(this.ph==='q'){if(!this.qt&&!(rt.talkT>0)){this.w-=dt;if(this.w<=0)this.makeTiles();}}
  else if(this.ph==='why'){if(!(rt.talkT>0)){this.w-=dt;if(this.w<=0){this.whyTiles(this.first);this.ph='q';this.act=0;}}}
  else if(this.ph==='bye'||this.ph==='late'){if(!(rt.talkT>0)){this.w-=dt*sp;if(this.w<=0){this.ph='out';this.reply=null;this.qt=null;}}}
  else if(this.ph==='out'){hold();c.dx=(c.dx||0)+dt*(300+c.dx*3)*sp;if(this.cx+c.dx>740){this.cu=null;this.red=null;this.back=0;this.ph='gap';this.w=0.15;this.step=1;if(!rt.noMore&&rt.dir.q.length){this.jin={s:JIN.next,t:1.4};this.nod=0.3;S.speak(rt,[['ladyjin',JIN.next]]);}}}
  if(this.step>0)this.step=Math.max(0,this.step-dt*2.5);
  this.auto(dt);this.fin.step(dt);};
 g.finish=function(){if(this.over)return;this.over=true;this.ph='end';this.jin={s:JIN.end,t:9};S.speak(this.rt,[['ladyjin',JIN.end]]);this.rt.endRound();};
 g.auto=function(dt){const rt=this.rt,f=this.fin,c=this.cu;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.talkT>0||rt.lockT>0||(c&&c.backTo))return;this.act+=dt;if(this.act<(rt.turn.demo?0.6:0.35))return;this.act=0;
  const slip=!!(rt.auto&&rt.err&&!rt.turn.demo&&Math.random()<rt.err);
  if(this.ph==='q'){const q=this.qt;if(q.good||q.fall)return;const seq=q.got.map(t=>t.s),o=q.ok.find(z=>seq.every((s,i)=>z[i]===s))||q.ok[0],n=o[seq.length];let i=q.tiles.findIndex(t=>t.s===n&&t.at<0);if(slip){const w=q.tiles.map((t,k)=>k).filter(k=>k!==i&&q.tiles[k].at<0);if(w.length)i=pick(w);}
   const t=q.tiles[i];if(!t)return;f.x=t.x+t.w/2-30;f.y=t.y+40;f.go([[t.x+t.w/2,t.y+t.h/2,0.08]],null,460);return;}
  let q=this.todo()[0],to;if(!q)return;let p=q.p;to=c.goal[p];if(slip){const l=PARTS.find(z=>c.like[z]&&c.say.some(s=>s.p===z));if(l&&Math.random()<0.5){p=l;to=c.r[p]-2;}else to=c.r[p]+(c.r[p]>to?1:-1);to=Math.max(0,Math.min(TOP,to));}
  else if(rt.auto&&Math.random()<0.25&&Math.abs(to-c.r[p])>1)to+=c.r[p]>to?1:-1;
  const a=this.knob(p),b=Object.assign({},a),m=(to-c.r[p])*this.place().k*NOTCH;if(a.ax===0)b.y+=m;else b.x+=m*a.ax;f.x=a.x+50;f.y=a.y+40;f.go([[a.x,a.y,0.25],[b.x,b.y,0.3]],null,rt.turn.demo?120:260);};

 /* ---------- the picture ---------- */
 g.countPic=(c,x,y)=>{c.save();c.translate(x+9,y+1);c.scale(0.088,0.088);c.translate(0,-155);robe(c,{sleeve:1,hem:3,waist:4},{silk:'gold',rack:true});c.restore();};
 g.person=function(c,id,x,y,h,o){o=o||{};const im=pic(C+'figure-ying-'+id+'.png');if(!im)return;const w=h*im.naturalWidth/im.naturalHeight;S.blob(c,x,y-1,w*0.42,0.3);S.cover(c,im,Math.round(x-w/2),Math.round(y-h-L.hopY(o.hop||0)),w,h,o.flip);};
 g.robeAt=function(c,r,q,o){c.save();const sh=o.shake>0?Math.sin(o.shake*60)*2.5:0;c.translate(Math.round(q.x+sh),q.f-400*q.k-L.hopY(o.hop||0)*1.4);c.scale(q.k,q.k);robe(c,r,o);c.restore();};
 g.draw=function(c,t){const rt=this.rt,cu=this.cu,fl=this.fl,turn=rt.turn;S.back(this,c,BG,{y:30,low:40});
  /* the queue, further back */
  const n=Math.min(3,Math.max(0,(rt.dir.q.length+(rt.dir.finale?0:1)))),qh=this.k*268,qy=this.mat-32,e=this.step;
  for(let i=n-1;i>=0;i--){const w=this.line[i];if(!w)continue;this.person(c,w.id,150-i*56-e*56+(i%2?-3:0),qy+(i%2?6:0),qh*(w.id==='folk8'||w.id==='folk1'?1.03:1),{hop:Math.max(0,Math.sin(t*0.9+i*2.3)-0.96)*4});}
  /* a tablet's long floor: bolts of silk that wait for their turn */
  if(fl>=420&&!this.qt)[['item-silk-blue',34],['item-silk-yellow',120],['item-silk-red',430],['item-silk-green',516]].forEach(([n,x],i)=>{const im=pic(A+n+'.png');if(!im)return;const y=fl-30-(i%2)*10;S.blob(c,x+40,y,48,0.3);S.cover(c,im,x,y-im.naturalHeight*0.8,im.naturalWidth*0.8,im.naturalHeight*0.8);});
  /* the red robe on its stand */
  const q=this.place();
  if(this.red&&this.back>0){const s=this.back*this.back*(3-2*this.back),rx=(fl<340?500:478)+(1-s)*200,k=this.qk,f=this.qFl;S.blob(c,rx,f,46*k/0.45,0.3);R(c,rx-3,f-250*k,6,250*k,INK);R(c,rx-2,f-250*k,3,250*k,'#8a5a34');step(c,rx-26,f-6,52,8,INK);step(c,rx-24,f-5,48,5,'#8a5a34');const ax=GEO.xe(this.red.sleeve)*k+8;R(c,rx-ax,f-(400-168)*k-2,ax*2,6,INK);R(c,rx-ax+1,f-(400-168)*k-1,ax*2-2,3,'#b27a48');
   this.robeAt(c,this.red,{x:rx,f,k},{silk:'red',rack:true,t});}
  /* the customer: walks from the queue in her own clothes, then stands there in the silk */
  if(cu){if(this.ph==='in'){const z=Math.max(0,cu.in),s=z*z*(3-2*z);this.person(c,cu.who.id,150+(this.cx-150)*s,qy+(this.mat+2-qy)*s,qh+(this.k*(237+cu.who.h[1]*0.76)-qh)*s,{hop:(z*3%1)*0.3});}
   else{const hw=GEO.hw(cu.r.waist);S.blob(c,q.x,q.f,(hw+20)*q.k*1.3,0.3);
    const r=this.back>0&&this.now?this.now:cu.r;
    this.robeAt(c,r,q,{silk:cu.who.robe,who:cu.who,pins:cu.pins,t,hop:cu.hop,shake:cu.shake,nod:cu.nod>0?Math.sin(cu.nod*20)*3:Math.sin(t*2)*0.8,sway:this.drag?0:Math.sin(t*1.6)*0.5});}}
  /* the bits of silk that fall */
  for(const b of this.bits){c.save();c.translate(b.x,b.y);c.rotate(b.r);R(c,-b.w/2,-1.5,b.w,3,b.c);c.restore();}
  /* the bronze knife */
  if(this.ph==='cut'&&this.w>0.35&&this.w<1.5){const h=GEO.hw(cu.r.waist)*q.k,y=q.f+(Math.min(394,GEO.yh(cu.r.hem))-400)*q.k,u=Math.min(1,(this.w-0.35)/0.8);this.knife(c,q.x+h+26-u*(2*h+30),y-2+Math.sin(this.w*40)*2);}
  /* Lady Jin */
  {const s=this.back*this.back*(3-2*this.back),h=this.jh+(this.qk*400-this.jh)*s,f=this.jf+(this.qFl+4-this.jf)*s,x=this.jx+(fl<340?110:8)*s;this.person(c,'jin',x,f,h,{hop:this.nod>0?this.nod:0});
   if(this.jin&&!(fl<340&&this.back>0.2))this.jinSay(c,rt,x,f-h);}
  if(cu&&this.ph==='fit')this.knobs(c,t);
  if(this.qt)this.drawTiles(c,t);
  /* what the customer says: beside the head */
  if(cu&&this.ph!=='in'&&this.ph!=='out'){const hx=q.x+cu.who.h[0]*0.76*q.k+12,by=46,shown=rt.written(turn);
   if(this.reply)S.beside(c,rt,{x:hx,y:by,lines:[{s:this.reply.s}],shown:shown||this.reply.x,p:null});
   else if(this.ph==='fit')S.beside(c,rt,{x:hx,y:by,lines:[].concat(...cu.say.map(z=>{const i=z.s.indexOf(', and ');return i>0?[{s:z.s.slice(0,i+1)},{s:z.s.slice(i+2)}]:[{s:z.s,done:!!cu.done[z.p]}];})),shown:shown||this.show>0,p:S.left(rt)});
   else if(this.ph==='q'||this.ph==='why')S.beside(c,rt,{x:hx,y:by,lines:[{s:this.ph==='why'||(this.qt&&this.qt.why)?SAY.why:this.qs.s}],shown:shown||this.show>0||this.ph==='why'||(this.qt&&this.qt.why),p:S.left(rt)});}
  this.fin.draw(c);};
 g.jinSay=function(c,rt,x,y){P.say(c,this.jin.s,x-20,Math.max(118+rt.vw.top,y-2),{on:rt.speaking>0,t:rt.t,max:636,min:380});};
 g.knife=function(c,x,y){c.save();c.translate(Math.round(x),Math.round(y));const r=(a,b,w,h,f)=>R(c,a,b,w,h,f);r(-1,-5,30,10,INK);r(28,-4,20,8,INK);r(1,-3,27,3,'#fff0b0');r(1,0,27,3,'#d99a2c');r(29,-2,17,4,'#a3242a');r(30,-2,15,1,'#e0584c');r(46,-5,8,10,INK);r(48,-3,4,6,'#e8bc42');c.restore();};
 /* the three pins to drag: a cord with seven knots, and a bronze button with arrows on it */
 g.knobs=function(c,t){const rt=this.rt,cu=this.cu,auto=rt.isAuto(),glow=this.show>0;for(const p of PARTS){if(!this.open(p))continue;const a=this.knob(p,0),b=this.knob(p,TOP),q=this.knob(p),on=this.drag&&this.drag.p===p;
   const steps=[];for(let i=0;i<=TOP;i++)steps.push(this.knob(p,i));
   if(on){c.lineCap='round';c.strokeStyle=INK;c.lineWidth=5;c.beginPath();steps.forEach((s,i)=>i?c.lineTo(s.x,s.y):c.moveTo(s.x,s.y));c.stroke();c.strokeStyle='#d8433c';c.lineWidth=2;c.stroke();const at=Math.round(cu.r[p]);steps.forEach((s,i)=>{c.fillStyle=INK;c.beginPath();c.arc(s.x,s.y,i===at?6:4.5,0,7);c.fill();c.fillStyle=i===at?GOLD:'#fff4dc';c.beginPath();c.arc(s.x,s.y,i===at?4:2.6,0,7);c.fill();});}
   else{/* a short thread to the cloth */const pl=this.place(),k=pl.k,ex=p==='sleeve'?pl.x+GEO.xe(cu.r.sleeve)*k:p==='hem'?pl.x+(GEO.hw(cu.r.waist)+3)*k:pl.x-(GEO.hw(cu.r.waist)+1)*k,ey=q.y;c.strokeStyle=INK;c.lineWidth=4;c.beginPath();c.moveTo(ex,ey);c.lineTo(q.x,q.y);c.stroke();c.strokeStyle='#d8433c';c.lineWidth=2;c.stroke();}
   const goal=glow&&!cu.like[p];if(goal){const z=this.knob(p,cu.goal[p]);S.ring(c,z.x,z.y,13,t);}
   const bob=on||auto?0:Math.sin(t*3.4+(p==='hem'?2:p==='waist'?4:0))*1.6,x=Math.round(q.x+(q.ax?bob:0)),y=Math.round(q.y+(q.ax?0:bob)),r=on?16:15;
   c.globalAlpha=0.3;c.fillStyle='#1a0c05';c.beginPath();c.arc(x+1,y+4,r+1,0,7);c.fill();c.globalAlpha=1;for(const [d,f] of[[1.5,INK],[0,'#a86d10'],[-1.5,'#e8bc42']]){c.fillStyle=f;c.beginPath();c.arc(x,y,r+d,0,7);c.fill();}
   c.fillStyle='#fff0b0';c.beginPath();c.arc(x-1,y-1.5,r-4,0,7);c.fill();c.fillStyle='#e8bc42';c.beginPath();c.arc(x+0.6,y+0.8,r-4.2,0,7);c.fill();
   for(const s of[-1,1])for(let i=0;i<5;i++){const w=2+(4-i)*2;if(q.ax)R(c,x+s*(3+i*1.8)-0.9,y-w/2,1.9,w,INK);else R(c,x-w/2,y+s*(3+i*1.8)-0.9,w,1.9,INK);}}};
 g.drawTiles=function(c,t){const q=this.qt,rt=this.rt,x0=-rt.vw.l,W=Math.ceil(rt.vw.W),y0=this.slotY-7;
  /* a lacquered board for the sentence */
  c.globalAlpha=0.35;R(c,x0,y0-3,W,3,'#1a0c05');c.globalAlpha=1;R(c,x0,y0,W,rt.vw.H-y0,'#24130d');R(c,x0,y0,W,2,'#8c1b22');R(c,x0,y0+2,W,2,'#d8483f');R(c,x0,y0+4,W,1,'#5a1016');
  const sx=60,sw=520;step(c,sx,this.slotY-1,sw,this.th+3,'#120806');step(c,sx+2,this.slotY+1,sw-4,this.th-1,'#3a2018');
  if(!q.good&&!q.got.length)text(c,q.why?'Say why.':'Tap the words to answer.',320,this.slotY+this.th/2+0.5,14,'#b98a6a','center');
  else if(!q.good&&!q.fall){const nx=this.slot.next;c.globalAlpha=0.5+0.3*Math.sin(t*5);step(c,nx,this.slotY+4,46,this.th-7,'#6b4030');c.globalAlpha=1;}
  const next=this.show>0&&!q.good?(q.ok.find(z=>q.got.every((s,i)=>z[i]===s.s))||q.ok[0])[q.got.length]:null;
  q.tiles.forEach((k,i)=>{const bad=q.fall&&k.at>=q.fall.keep,sh=bad?Math.sin(q.fall.t*50)*3:0,lit=(next&&k.s===next&&k.at<0)||(q.good&&k.at>=0),dn=this.fin.down&&P.inBox({x:k.x,y:k.y,w:k.w,h:k.h},this.fin.x,this.fin.y);if(q.good&&k.at<0){c.globalAlpha=0.35;}
   panel(c,k.x+sh,k.y+(dn?2:0),k.w,k.h-3,bad?'#ffd0c4':lit?'#fff0a0':P.CREAM,{line:lit?'#c9740c':INK,foot:lit?'#e5b43a':P.FOOT,flat:k.at>=0});text(c,k.at===0?cap(k.s):k.s,k.x+sh+k.w/2,k.y+(dn?2:0)+k.h/2-1.5,this.fs,INK,'center');c.globalAlpha=1;});};
 /* every line this game can say, for the voice builder (tools/minigame-lines.js) */
 g.allLines=function(){const out=[],seen={},add=(v,s)=>{if(!seen[v+s]){seen[v+s]=1;out.push([v,s]);}};
  ['courtlady','yingwoman','yingman'].forEach(v=>{PARTS.forEach(p=>{['long','short','like'].forEach(k=>TOO[p][k].forEach(s=>add(v,s)));});['long','short','loose','tight'].forEach(w=>{add(v,better(w));add(v,still(w));add(v,now(w));});['ok','like','way','why','sorry','late',v==='yingman'?'thanks':'thanks2'].forEach(k=>add(v,SAY[k]));Object.keys(ASK).forEach(k=>add(v,ASK[k]));});
  Object.keys(JIN).forEach(k=>add('ladyjin',JIN[k]));
  [[T1,T2],[T2,T1]].forEach(([a,b])=>{add(HER,cap(a)+' is better than '+b+'.');['hem','waist'].forEach(p=>{add(HER,cap(a)+' is '+ER[p][0]+' than '+b+'.');add(HER,cap(a)+' is as '+ER[p][2]+' as '+b+'.');});});
  Object.keys(REASON).forEach(p=>REASON[p].slice(0,2).forEach(s=>add(HER,s)));return out;};
 return g;
});
})();
