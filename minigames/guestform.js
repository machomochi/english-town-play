/* EnglishTown mini-game: The Guest's Form (November, the writing table in the lobby of The Crossing, with Ms Carter; a paid job).
   Plan: plans/11-november/mini-games.md, 1. A guest from some other century talks; she types what he says into the hotel's form.
     - The form sits in the hotel's old typewriter. She taps a box, the right keys come up (letters, days, nights, beds), she
       presses one and it is typed. The next empty box opens by itself. A real keyboard types the name and the numbers too.
     - Guests talk like people: the name is spelled once, then the rest comes in whole sentences, and somewhere he changes his
       mind ("Three nights? No, sorry, two."). She can fill in while he talks, and ask: "Could you repeat that, please?" It's free.
     - She rings the brass bell. Ms Carter ticks box by box; a wrong one gets a red circle and the guest says that part again
       (one heart, once a guest). All right: the stamp comes down, he gets his key, and he has something to say about it.
   Levels: 1 four boxes, short names, his words written (never the spelling); 2 six boxes, written in the first half; 3 all seven with
   the date of birth, longer names, two changes of mind, only heard. A guest who knows only the season: that box stays empty.
   Pictures: nov-guestform-kit.png (tools/draft/november/guestform.py); the lobby is the hotel's own (places/the-crossing-kit.js).

   For November's other games: window.MiniGames.hotel, made here because this file loads first (levels/later.js). Everything takes
   the canvas and art pixels of the 640-wide view, like parts.js:
     lobby(g, c, o)            the hotel behind the game, its pixels doubled like the people: {foot, wall, floor, things, dark}
     table(c, v, y, h)         a writing table right across the screen: mahogany, gold line, green leather
     lampLight(c, x, y, r, t)  a pool of lamp light in flat steps (no soft gradient)
     person(c, who, x, feet, o) someone standing behind a counter, 2x: {talk, t, row, fr, dim, hop}
     bubble(c, rt, o)          what they say, wrapped, the tail at the speaker: {text, tx, y (the tail's tip), x0, x1, p, fill, hide}
     paper(c, x, y, w, h, o)   a sheet of the hotel's paper: crest, name, {title}
     field(c, b, o)            one printed box of a form: {label, value, shown, state, on, t}
     ring(c, x, y, w, h, k)    a red pencil circle, drawn as k goes from 0 to 1
     stampMark(c, x, y, s, k)  what the rubber stamp leaves, x and y its middle; k 0 to 1 while it lands
     bellAt(c, x, y, o)        the brass bell, {down, lit, t}; bellSound()
     key(c, b, o)              a typewriter key, round or wide: {label, lit, down, t, pic}
     kit(c, name, x, y, k)     one small thing from the kit picture (KIT below), k times its size (2)
   Needs minigames.js, parts.js and stage.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,INK,GOLD}=P;

/* ================================================= the hotel's things ================================================= */
const H=MiniGames.hotel={},KITP='assets/world/nov-guestform-kit.png';
const PAL=H.PAL={paper:'#fdf6e0',line:'#cdb98f',red:'#781b29',redD:'#4c0e13',redL:'#9c3340',brass:'#c99130',brassL:'#f6cf4e',brassD:'#82592d',green:'#23584b',greenD:'#1a4838',greenL:'#3a7463',wood:'#5a2c28',woodL:'#8f5a36',typed:'#1f3049',print:'#7a5c3c',lamp:'#fae488'};
const KIT=H.KIT={bell0:[0,0,34,26],bell1:[36,0,34,26],lamp:[72,0,34,44],stamp:[108,0,22,26],ink:[132,0,22,26],pad:[0,28,34,16],key:[36,28,34,16],sheet:[0,46,46,14],cup:[108,28,24,14],knob:[134,28,10,15],crest:[134,46,26,26],tag:[48,46,30,16],bed1:[0,64,26,17],bed2:[28,64,38,17],yes:[68,64,30,16],no:[100,64,30,16],lever:[108,44,22,12]};
H.kit=function(c,name,x,y,k){const im=pic(KITP),q=KIT[name];if(!im||!q)return;k=k||2;c.imageSmoothingEnabled=false;c.drawImage(im,q[0],q[1],q[2],q[3],Math.round(x),Math.round(y),q[2]*k,q[3]*k);};
/* the hotel behind the game. o {foot: where the wall meets the floor, wall, floor, things: [{p: a prop, x, ...}] by the map's own pixels
   (half of these, x 0 at the left of the safe part), dark: how much the evening takes away}. Painted once for each screen */
H.lobby=function(g,c,o){
 const v=g.rt.vw,CX=window.CX,key=[v.W,v.H,v.S,v.l,o.foot,CX?1:0,o.key||''].join('|');
 if(!g._lobby||g._lobby.key!==key){
  const cv=document.createElement('canvas');cv.width=Math.ceil(v.W*v.S);cv.height=Math.ceil(v.H*v.S);const q=cv.getContext('2d'),W=Math.ceil(v.W/2)+34,Hh=Math.ceil(v.H/2)+2,x0=16+Math.ceil(v.l/2),wh=Math.round(o.foot/2);
  q.imageSmoothingEnabled=false;q.setTransform(v.S*2,0,0,v.S*2,(v.l-x0*2)*v.S,0);
  if(CX&&CX.room)CX.room(q,{W,H:Hh,wall:o.wall||'green',wallH:wh,floor:o.floor||'marble',x0:0,t:0,things:(o.things||[]).map(p=>Object.assign({},p,{x:p.x+x0,y:p.y==null?wh:wh+p.y}))});
  else{/* the hotel's own files are not here (a check of this game alone): a plain wall in the same colours */
   R(q,0,0,W,wh,PAL.green);for(let x=7;x<W;x+=16)R(q,x,0,2,wh,'#2b6455');R(q,0,wh-26,W,26,PAL.wood);R(q,0,wh-28,W,2,PAL.brass);for(let x=0;x<W;x+=32){R(q,x+3,wh-22,26,15,'#46211e');R(q,x+4,wh-21,24,13,'#633330');}R(q,0,wh-4,W,4,'#36181a');
   for(let y=wh;y<Hh;y+=16)for(let x=0;x<W;x+=16)R(q,x,y,16,16,(x+y-wh)/16%2?'#eeddc4':'#8ea493');}
  q.setTransform(1,0,0,1,0,0);q.globalAlpha=o.dark==null?0.2:o.dark;R(q,0,0,cv.width,cv.height,'#1c0f22');g._lobby={cv,key};}
 c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(g._lobby.cv,0,0);c.restore();};
/* flat rings of light, one inside the other */
H.lampLight=function(c,x,y,r,t,flat){const f=1+Math.sin(t*2.3)*0.012+Math.sin(t*5.1)*0.008;c.fillStyle=PAL.lamp;for(let i=0;i<4;i++){c.globalAlpha=0.055+i*0.02;c.beginPath();c.ellipse(x,y,r*(1-i*0.21)*f,r*(1-i*0.21)*(flat||0.8)*f,0,0,7);c.fill();}c.globalAlpha=1;};
H.table=function(c,v,y,h){
 const l=-Math.ceil(v.l)-1,W=Math.ceil(v.W)+3;R(c,l,y-2,W,h+4,'#2a1a12');R(c,l,y,W,h,'#6e3526');R(c,l,y,W,2,'#c07a4c');R(c,l,y+2,W,2,'#8f4a33');for(let i=0;i<W;i+=46){R(c,l+i,y+5,26,1,'#5a2a1f');R(c,l+i+12,y+7,20,1,'#7f4030');}
 R(c,l,y+10,W,h,PAL.brassD);R(c,l,y+10,W,1,PAL.brassL);R(c,l,y+12,W,h,PAL.greenD);R(c,l,y+14,W,h,PAL.green);R(c,l,y+14,W,1,PAL.greenL);R(c,l,y+18,W,1,PAL.brass);
 for(let j=0;j*8+24<h;j++)for(let i=0;i*22<W;i++){const q=(i*7+j*13)%5;R(c,l+i*22+q*3+(j%2)*10,y+24+j*8,q>2?4:2,1,q%2?PAL.greenL:PAL.greenD);}};
H.person=function(c,who,x,feet,o){o=o||{};const t=o.t||0,b='assets/characters/char-'+who,step1=o.row||o.fr,im=pic(b+(step1?'-walk.png':'-talk.png'))||pic(b+'-walk.png');if(!im)return;
 /* the talking sheet: still, eyes shut, mouth open, mouth wide */const f=step1?(o.fr||0):im.naturalWidth<192?0:o.talk?[2,0,3,2,0][Math.floor(t*8)%5]:(t+x*0.013)%4.3>4.15?1:0;c.imageSmoothingEnabled=false;c.drawImage(im,f*48,(o.row||0)*64,48,64,Math.round(x-48),Math.round(feet-126-(o.hop||0)),96,128);};
/* words broken to fit; '#' is a sound she has to hear, drawn as a little wave */
H.wrap=function(c,s,z,max){const sp=textW(c,' ',z),ls=[];let l=null;s.split(' ').forEach(w=>{const ww=w[0]==='#'?22+(w.length>1?textW(c,w.slice(1),z):0):textW(c,w,z);if(!l||l.w+sp+ww>max){l={a:[],w:-sp};ls.push(l);}l.a.push({w,ww});l.w+=sp+ww;});return {ls,sp,w:Math.max.apply(null,ls.map(q=>q.w)),h:ls.length*(z+2)};};
H.wave=function(c,x,y,col){[3,7,11,6,9,4].forEach((h,i)=>R(c,x+i*3.4,Math.round(y-h/2),2,h,col||'#2f8f73'));};
H.words=function(c,q,x,y,z,col){q.ls.forEach((l,j)=>{let a=x;const yy=y+(z+2)*(j+0.5)-0.5;l.a.forEach(o=>{if(o.w[0]==='#'){H.wave(c,a,yy);if(o.w.length>1)text(c,o.w.slice(1),a+22,yy,z,col||INK);}else text(c,o.w,a,yy,z,col||INK);a+=o.ww+q.sp;});});};
H.bubble=function(c,rt,o){
 const z=14,x0=o.x0,x1=o.x1,ph=o.p!=null?7:0,fill=o.fill||'#ffffff',sp=20;rt.bubbles[o.hide?'listen':'text']=(rt.bubbles[o.hide?'listen':'text']|0)+1;
 let q=null,w=112,h=28+ph;if(!o.hide&&o.text){q=H.wrap(c,o.text,z,x1-x0-18-sp);w=Math.max(ph?74:44,q.w+18+sp);h=q.h+11+ph;}
 const x=Math.round(Math.max(x0,Math.min(x1-w,o.tx-w/2))),y=Math.round(Math.max(o.top||0,o.y-h-7)),tx=Math.max(x+12,Math.min(x+w-12,o.tx));
 panel(c,x,y,w,h,fill,{foot:'#d9c7a4'});for(let i=0;i<7;i++){R(c,tx-7+i,y+h-1.5+i,14-2*i,1.2,INK);if(i<6)R(c,tx-5.6+i,y+h-2.2+i,11.2-2*i,1.3,i?fill:'#d9c7a4');}
 P.speaker(c,x+9,y+(h-ph)/2-6,rt.speaking>0&&o.on!==false,rt.t);
 if(q)H.words(c,q,x+26,y+5,z);else for(let i=0;i<15;i++){const a=rt.speaking>0&&o.on!==false?3+Math.abs(Math.sin(rt.t*9+i*1.3)*Math.cos(rt.t*5+i*0.7))*13:2;R(c,x+28+i*5,Math.round(y+13-a/2),3,Math.round(a),i%2?'#2f8f73':'#46b07f');}
 if(ph){const X=x+8,Y=y+h-9.5,ww=w-16;R(c,X,Y,ww,4,'#eadfc8');R(c,X,Y,ww*o.p,4,o.p>0.5?'#46b07f':o.p>0.25?'#f2b632':'#d2483c');}
 return {x,y,w,h};};
H.paper=function(c,x,y,w,h,o){o=o||{};
 c.globalAlpha=0.34;R(c,x+5,y+5,w,h,'#120803');c.globalAlpha=1;R(c,x-1.5,y-1.5,w+3,h+3,INK);R(c,x,y,w,h,PAL.paper);R(c,x,y,w,1.5,'#ffffff');R(c,x+w-3,y,3,h,'#eadcb6');
 R(c,x+5,y+5,w-10,1.2,PAL.brass);R(c,x+5,y+5,1.2,h-5,PAL.brass);R(c,x+w-6.2,y+5,1.2,h-5,PAL.brass);
 const hh=o.head||32,m=y+5+(hh-5)/2;H.kit(c,'crest',x+11,m-13,1);text(c,'THE CROSSING',x+44,m+0.5,22,PAL.red,'left','J');if(o.title)text(c,o.title,x+w-14,m+0.5,14,PAL.print,'right');R(c,x+5,y+hh,w-10,1.2,PAL.brass);R(c,x+5,y+hh+2.4,w-10,0.8,PAL.brass);};
H.ring=function(c,x,y,w,h,k){if(k<=0)return;const n=Math.ceil(44*Math.min(1,k)),cx=x+w/2,cy=y+h/2;for(let p=0;p<2;p++){c.strokeStyle=p?'#d2363a':'rgba(120,20,30,.35)';c.lineWidth=p?2.6:4.4;c.beginPath();for(let i=0;i<=n;i++){const a=-2.2+i/44*6.9,r=1+0.03*Math.sin(a*2.3)+i*0.0011;const X=cx+Math.cos(a)*w*0.5*r,Y=cy+Math.sin(a)*h*0.5*r;if(i)c.lineTo(X,Y);else c.moveTo(X,Y);}c.stroke();}c.lineWidth=1;};
/* one printed box. b {x, y, w, h}; o {label, value, shown (letters typed so far), state: '', 'pre' (typed before), 'ok', 'bad', 'help'; on (open), slots, k (ring), t} */
H.field=function(c,b,o){
 const {x,y,w,h}=b,Z=o.z||18,vy=y+h-(h-16)/2-1,pre=o.state==='pre';
 if(o.on){const a=0.5+0.5*Math.sin(o.t*5);R(c,x+1.5,y+1.5,w-3,h-3,'#fff0b0');c.globalAlpha=0.6+0.4*a;c.strokeStyle='#d9921a';c.lineWidth=2.5;c.strokeRect(x+2.5,y+2.5,w-5,h-5);c.globalAlpha=1;c.lineWidth=1;}
 else if(pre)R(c,x+1.5,y+1.5,w-3,h-3,'#f1e6c9');else if(o.state==='help')R(c,x+1.5,y+1.5,w-3,h-3,'#dcf0dc');
 text(c,o.label,x+8,y+11,14,pre?'#a08c6c':PAL.print);
 const x0=x+9,n=o.slots||0;let X=x0;
 if(n){const sw=Math.min(17,(w-18)/Math.max(n,(o.value||'').length));for(let i=0;i<Math.max(n,(o.value||'').length);i++){R(c,x0+i*sw+1,vy+10,sw-4,1.5,i<n?'#b39a6c':'#d2363a');const ch=(o.value||'')[i];if(ch)text(c,ch,x0+i*sw+sw/2-1,vy+(i*7%3-1)*0.5,Z,PAL.typed,'center');}X=x0+(o.value||'').length*sw;}
 else{for(let i=x0;i<x+w-12;i+=5)R(c,i,vy+10.5,3,1.2,pre?'#d8c8a0':'#b39a6c');const s=String(o.value||'').slice(0,o.shown==null?99:o.shown);
  if(o.faint)text(c,s,x0,vy,14,'#a08c6c');else for(let i=0;i<s.length;i++){text(c,s[i],X,vy+(i*7%3-1)*0.5,Z,pre?'#8296aa':o.state==='help'?'#23724a':PAL.typed);X+=textW(c,s[i],Z)+0.6;}}
 if(o.on&&Math.sin(o.t*7)>-0.2)R(c,Math.min(X+1,x+w-12),vy-8,2,16,PAL.red);
 if(o.state==='ok'){step(c,x+w-21,y+4,15,14,'#2f9e68');P.tick(c,x+w-18,y+8,1.3,'#fff');}
 if(o.state==='bad')H.ring(c,x+4,vy-14,Math.min(w-8,Math.max(46,X-x+12)),28,o.k==null?1:o.k);};
/* what the stamp leaves: a turned box in red ink, with a few dry spots */
H.stampMark=function(c,x,y,s,k,z){if(k<=0)return;z=z||38;const w=textW(c,s,z,'J')+30,h=z+20,q=1+(1-Math.min(1,k))*0.5;c.save();c.translate(x,y);c.rotate(-0.12);c.scale(q,q);c.globalAlpha=0.5*Math.min(1,k);R(c,-w/2,-h/2,w,h,PAL.paper);c.globalAlpha=0.94*Math.min(1,k*1.6);c.strokeStyle='#a32638';c.lineWidth=4;c.strokeRect(-w/2,-h/2,w,h);c.lineWidth=1.6;c.strokeRect(-w/2+6,-h/2+6,w-12,h-12);text(c,s,0,1,z,'#a32638','center','J');c.lineWidth=1;
 c.globalAlpha=0.75*Math.min(1,k);for(let i=0;i<30;i++){const e=i%2,a=e?(i*61%w)-w/2:(i%4?w/2-2:-w/2-1),b=e?(i%4>1?h/2-1:-h/2-1):(i*37%h)-h/2;R(c,a,b,i%3?2:4,2,PAL.paper);}c.globalAlpha=1;c.restore();};
H.bellAt=function(c,x,y,o){o=o||{};if(o.lit){c.fillStyle='#ffe07a';for(let i=3;i>0;i--){c.globalAlpha=(0.16+0.1*Math.sin((o.t||0)*6))*(4-i)/2;c.beginPath();c.ellipse(x+34,y+30,34+i*5,24+i*4,0,0,7);c.fill();}c.globalAlpha=1;}
 c.globalAlpha=0.35;step(c,x+3,y+46,68,9,'#0c1c16');c.globalAlpha=1;H.kit(c,o.down?'bell1':'bell0',x,y,2);
 if(o.ring>0){c.strokeStyle='#fff0b4';c.lineWidth=2;c.globalAlpha=Math.min(1,o.ring*2);for(let i=0;i<2;i++){const r=30+i*9+(1-o.ring)*16;c.beginPath();c.arc(x+34,y+22,r,-2.5,-2.0);c.stroke();c.beginPath();c.arc(x+34,y+22,r,-1.14,-0.64);c.stroke();}c.globalAlpha=1;c.lineWidth=1;}};
H.bellSound=function(){Sound.tone(2093,0.9,'sine',0.075);Sound.tone(4186,0.5,'sine',0.03);Sound.tone(5588,0.25,'sine',0.015);Sound.tone(900,0.02,'square',0.04,500);};
/* a key with a brass ring and a cream face. b {x, y, w, h}; o {label, lit, down, t, round, pic: [kit name, its size], z} */
const pill=(c,x,y,w,h,r,f)=>{c.fillStyle=f;r=Math.min(r,w/2,h/2);for(let j=0;j<h;j++){const e=j<r?r-j-0.5:j>=h-r?j-(h-r)+0.5:-1,d=e<0?0:Math.round(r-Math.sqrt(Math.max(0,r*r-e*e)));c.fillRect(x+d,y+j,w-2*d,1);}};
const faces={};
H.key=function(c,b,o){
 const w=Math.round(o.round?Math.min(b.w-3,b.h):b.w),h=Math.round(b.h),x=Math.round(b.x+(b.w-w)/2),y=Math.round(b.y)+(o.down?2:0),id=w+'|'+h+'|'+(o.lit?1:0)+'|'+(o.down?1:0),K=3;let f=faces[id];
 if(!f){f=faces[id]=document.createElement('canvas');f.width=(w+4)*K;f.height=(h+5)*K;const q=f.getContext('2d');q.setTransform(K,0,0,K,2*K,K);const r=o.round?w/2:Math.min(14,h/2);
  if(!o.down)pill(q,-1,3,w+2,h,r,'#0b0709');pill(q,-1,-1,w+2,h+2,r+1,'#0b0709');pill(q,0,0,w,h,r,o.lit?'#ffb52e':PAL.brassD);pill(q,0,0,w,h-2,r,o.lit?'#ffe07a':PAL.brassL);pill(q,1.5,1.5,w-3,h-4,r-1.5,o.lit?'#ffc93c':PAL.brass);pill(q,3,3,w-6,h-7,r-3,o.lit?'#e5b43a':'#cbb48a');pill(q,3,3,w-6,h-9,r-3,o.lit?'#fff3b8':'#fdf3da');}
 if(o.lit){c.globalAlpha=0.45+0.35*Math.sin((o.t||0)*7);pill(c,x-4,y-4,w+8,h+8,(o.round?w/2:Math.min(14,h/2))+4,'#ffd75e');c.globalAlpha=1;}
 c.drawImage(f,x-2,y-1,w+4,h+5);
 const m=y+(h-3)/2;let z=o.z||17,tx=x+w/2,room=w-14;if(o.pic){const q=KIT[o.pic],k=o.k||1,pw=q[2]*k;let tw=textW(c,o.label,z);const all=pw+6+tw;H.kit(c,o.pic,tx-all/2,m-q[3]*k/2,k);tx=tx-all/2+pw+6+tw/2;}
 else while(z>14&&textW(c,o.label,z)>room)z--;text(c,o.label,tx,m+0.5,z,INK,'center');};

/* ===================================================== the guests ===================================================== */
/* n: short name and long name; hi: how he starts ({n} is the name). Then what he says about each box: [answer, line] and, for some,
   [.., .., the new answer, the line that changes it]. day: Monday is 0. born: [day month, line, three near dates] or ['', line, dates, what
   Ms Carter wrote] when nobody knows the day */
const DAY=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],NUM=['','one','two','three','four','five','six','seven','eight'];
const GUESTS=[
 {id:'li',who:'cxli',v:'cxli',from:'China',n:['Li','Li'],hi:'You know me, child. My name is {n}.',country:"I'm from China, and from every river in it.",
  day:[[4,'I arrived on Friday. My train left without me.']],room:[['s','A single room with a window, please. For the moon.']],nights:[[1,'Only one night. My train is tomorrow.',2,'I missed my train again. Two nights, please.']],food:[[0,"No breakfast, thank you. I'd like wine."]],
  born:['','I was born in spring. The flowers remember the day.',['3 April','13 April','30 March','4 May'],'In spring'],bye:"Thank you. I'll write you a poem on the back."},
 {id:'hugh',who:'cxhugh',v:'cxhugh',from:'England',n:['Hugh','Hugh'],hi:'Good evening, good lady! My name is {n}.',country:"I'm from England. It rains there every day, and I like it.",
  day:[[0,'I arrived on Monday, with my horse.',1,"Wait, that's wrong. I arrived on Tuesday."],[3,'I arrived on Thursday. My horse arrived on Friday.']],
  room:[['s',"I'd like a single room, please. The horse sleeps outside.",'d','Sorry, my wife is coming! A double room, please.']],
  nights:[[3,"I'd like to stay for three nights.",2,'Three nights? No, sorry, two. The king is waiting.'],[5,"I'd like five nights, please. My feet hurt."]],food:[[1,'And breakfast, please. A big one.'],[0,'I never eat before a fight, so no breakfast, thank you.']],
  born:['','My date of birth? I only know the season. One day in spring.',['1 April','10 March','21 May','11 April'],'In spring'],bye:'Thank you, good lady! This paper was worse than a dragon.'},
 {id:'vega',who:'cxvega',v:'cxvega',from:'The moon',n:['Vega','Vega'],hi:"Hello! I'm Captain {n}.",country:"I'm from the moon. The quiet side.",
  day:[[2,'I landed here on Wednesday.',3,'Oh, sorry. It was Thursday, not Wednesday. I always lose a day in space.']],
  room:[['s',"It's only me and my helmet, so a single room is fine."],['s',"I'm travelling alone, so one bed is enough."]],
  nights:[[1,'Only one night, please. My ship leaves tomorrow.'],[4,"I'd like to stay for four nights.",5,'Could I change that? Five nights, not four.']],food:[[0,'No breakfast for me, thank you. I brought my own.'],[1,'Is breakfast included? Then yes, please!']],
  born:['3 May','I was born on the third of May.',['13 May','30 May','3 March']],bye:'Thank you. In my time, forms fill in themselves. I like yours better.'},
 {id:'pirate',who:'cxpirate',v:'cxpirate',from:'Spain',n:['Jack','Jackson'],hi:"My name is {n}, and I don't like paper.",country:"I'm from the sea, but my mother lives in Spain. Write Spain.",
  day:[[1,'I came on Tuesday. I always come on Tuesdays.',2,'No, hold on. The ship was late. I came on Wednesday.'],[5,'I arrived on Saturday, very quietly.']],
  room:[['d','A double room, please. One bed is for my gold.','s','A double is too expensive. Make it a single, please.'],['s','One bed, please. The parrot sleeps on me.']],
  nights:[[6,"I'd like to stay for six nights.",3,"Six nights? That's too long. Three, please."],[2,'Two nights, please, and nobody asks me any questions.']],food:[[1,"And I'd like breakfast. The parrot would like it too."],[0,'No breakfast, thank you. I sleep until lunch.']],
  born:['13 June','I was born on the thirteenth of June. Not a lucky day.',['30 June','3 June','13 July']],bye:'Thank you! You write faster than I run.'},
 {id:'trader',who:'song-m1',v:'bjm1',from:'China',n:['Shen','Zheng'],hi:'Good evening. I sell tea, and my name is {n}.',country:"I'm from China. You've had my tea, I think.",
  day:[[4,'I arrived on Friday, with six bags.',5,'Sorry, six bags and one mistake. I came on Saturday.'],[0,'I came on Monday. Business was good.']],
  room:[['s','A single room, please. The cheap one.'],['d',"My wife is with me, so we'd like a double room.",'s','Is a double more expensive? Then a single, please.']],
  nights:[[7,"I'd like to stay for a week."],[4,'Four nights, please.',3,'Four nights is too much money. Could you write three?']],food:[[1,'Breakfast is included? Then of course I want breakfast!'],[0,"I don't eat breakfast, so please write no."]],
  born:['2 October','I was born on the second of October.',['12 October','2 November','20 October']],bye:'Thank you. You should work in a bank.'},
 {id:'singer',who:'si-band3',v:'band3',from:'China',n:['Rose','Violet'],hi:"Good evening, darling. I'm {n}.",country:"I'm from Shanghai, in China. You can hear it when I sing.",
  day:[[6,'I arrived on Sunday, after the show.',0,'Oh! It was after midnight, so I arrived on Monday.'],[3,'I came on Thursday, on the slow train.']],
  room:[['s',"I'd like a single room with a big mirror, please.",'d',"My husband just called. He's coming, so a double, please."]],
  nights:[[2,"I'm staying for two nights.",3,'They want one more show, so three nights, please.'],[8,'Eight nights, please. One show every night.']],food:[[0,'No breakfast, please. Singers sleep in the morning.'],[1,'Could I have breakfast in my room, please?']],
  born:['30 August','I was born on the thirtieth of August.',['13 August','30 April','3 August']],bye:'Thank you. Come and hear me sing tonight!'},
 {id:'lady',who:'chu-courta',v:'bjw1',from:'China',n:['Lan','Meilan'],hi:'Good evening. My name is {n}. Is this chair for me?',country:"I'm from Ying. It's in China, they tell me.",
  day:[[5,'I arrived on Saturday, in a very loud machine.'],[2,'I came on Wednesday, in the snow.',1,"Wednesday? No, I'm sorry, Tuesday."]],
  room:[['d','A double room, please. My hair needs a pillow too.','s','My hair says one pillow is enough. A single, please.']],
  nights:[[5,"I'd like to stay for five nights.",6,'The bath is wonderful. Could I stay six nights, not five?'],[3,'Three nights, please, if the soup is good.']],food:[[1,"I'd like breakfast, but no fork, please."],[0,'Breakfast? No, thank you. I only drink tea.']],
  born:['','I was born in winter. Nobody wrote down the day.',['5 January','15 January','12 December','20 December'],'In winter'],bye:'Thank you. At home, this takes a whole summer.'},
 {id:'gent',who:'shman2',v:'shman2',from:'America',n:['Ted','Albert'],hi:'Good evening, miss. The name is {n}.',country:"I'm from America, but I love your coffee.",
  day:[[1,"I arrived on Tuesday, and I'm still reading the paper.",3,"Oh no, I'm wrong. I came on Thursday."],[4,'I came on Friday, on the night train.']],
  room:[['s','Just me, so a single room would be lovely.','d',"I forgot my wife! She's coming. A double room, please."],['d','My wife likes a big bed. A double, please.']],
  nights:[[3,'Three nights would be perfect.',4,'Sorry, four nights, not three. I counted on my fingers.'],[1,"I'm only staying tonight."]],food:[[1,'Is breakfast included? Wonderful. Yes, please.'],[0,"No breakfast. My doctor says I'm too round."]],
  born:['15 January','I was born on the fifteenth of January.',['5 January','15 June','25 January']],bye:"Thank you. I'll tell my wife I did it myself."},
 {id:'surfer',who:'si-surfer',v:'surfer',from:'Australia',n:['Kai','Cooper'],hi:"Hi! I'm {n}. Is it always this cold?",country:"I'm from Australia. It's summer there!",
  day:[[3,'I got here on Thursday. It was so cold!',1,'Wait, no, Tuesday. My head is still cold.']],
  room:[['s','A single room, please, near the fire.','d',"My friend just sent a message. She's coming too, so a double."],['d','My friend is on the next train, so a room for two, please.']],
  nights:[[2,'Just two nights. Then I need some sun.',1,"It's snowing again! One night is enough."]],food:[[1,'Breakfast? Yes, please! Something hot.'],[0,'No breakfast, thanks. I get up at lunchtime.']],
  born:['1 December','My birthday is the first of December.',['1 November','3 December','31 December']],bye:"Thanks! Where's the beach?"},
 {id:'official',who:'song-m4',v:'bjm3',from:'China',n:['Meng','Meng'],hi:'Good evening. My name is {n}, and I wrote this form.',country:"I'm from China. The hat is from China too.",
  day:[[0,'I arrived on Monday, before breakfast.',6,'No, the hat arrived on Monday. I arrived on Sunday.']],
  room:[['d','A double room, please. The hat needs space.','s','The hat says a single is enough. A single room, please.'],['s',"I'm alone, so one bed is enough."]],
  nights:[[4,'Four nights, please.',5,'Four is an unlucky number. Could you write five?'],[8,'Eight nights, please. I read slowly.']],food:[[1,'Breakfast at eight, please, every morning.'],[0,"No breakfast, please. I'm busy in the morning."]],
  born:['12 March','I was born on the twelfth of March.',['20 March','12 May','2 March']],bye:'Beautiful. You fill it in better than I do.'}];
const COUNTRY=['England','Spain','China','America','Australia','The moon'],MC='cxcarter',HER='nar';
const SAY={hello:'Listen to the guest, and fill in the form.',bell:'If you miss something, ask. Then ring the bell.',empty:'One box is still empty, madam.',some:'Some boxes are still empty, madam.',talk:'One moment, madam. Our guest is still talking.',know:'Nobody knows the day. You can leave that box empty.',late:'Let me help you with this one, madam.',end:'Every form is full, and nobody cried. Thank you, madam!'};
const GOOD=['Everything is right. Welcome to The Crossing!','Very good, madam.','Beautiful work, madam.'];
const BAD={name:"I'm afraid the name isn't right, madam.",country:'Is that really the right country?',born:'Look at the date of birth again, please.',day:"That isn't the right day, madam.",room:"I'm afraid that's the wrong room, madam.",nights:'How many nights, madam? Please ask again.',food:'Could you check the breakfast, please?'};
const MINE={first:'Could I help you with your form?',next:"Who's next, please?",again:'Could you repeat that, please?'};
const spell=n=>"That's "+n.toUpperCase().split('').join(', ')+'.';
/* the boxes: [key, label, row, share of the row] */
const BOX=[['name','Name',0,0.6],['country','Country',0,0.4],['born','Date of birth',1,0.48],['day','Arrived on',1,0.52],['room','Room',2,0.36],['nights','Nights',2,0.25],['food','Breakfast',2,0.39]];
const NEED=[null,['name','room','nights'],['name','country','day','room','nights','food'],['name','country','born','day','room','nights','food']];
const ROWS=['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'],LAMPX=4;
const show=(k,v)=>k==='room'?(v==='s'?'Single':v==='d'?'Double':''):k==='day'?(v===''?'':DAY[v]):k==='food'?(v===''?'':v?'Yes':'No'):v==='-'?'Left empty':String(v);
const wordsOf=(k,v)=>{switch(k){case 'name':return ['name','spell'];case 'country':return ['country','from'];case 'born':return ['born','date'].concat(v?[v.split(' ')[1].toLowerCase()]:[]);case 'day':return [DAY[v].toLowerCase(),'arrive'];case 'room':return [v==='d'?'double':'single','room'];case 'nights':return ['night','stay',NUM[v]];}return ['breakfast','included'];};

/* words that count only when he really says them */
const HEARD={included:'included',arrive:'arrived',stay:'stay',born:'born',night:'night'};

MiniGames.titles.guestform="The Guest's Form";
MiniGames.register('guestform',function(){
 const g={rulebook:true,controls:'tap',outro:true,view:{minH:288},voice:MC,capX:376,clock:[0,40,46,50],cfg:{warm:1,rush:1},minWords:4,maxWords:9,title:"THE GUEST'S FORM",
  card:{face:'assets/characters/face-cxcarter.png',host:'Ms Carter',goal:'Listen to the guest and fill in the form.'}};
 g.idsFor=function(lv){const o={};['name','spell','night','stay','room','single','double','breakfast','included'].concat(DAY.map(d=>d.toLowerCase())).forEach(w=>o[w]=1);if(lv>1)['country','from','arrive'].forEach(w=>o[w]=1);if(lv>2)['born','date'].forEach(w=>o[w]=1);return o;};
 g.wordBy=id=>Object.assign({id,t:id},S.word(id)||{},{draw:S.hearIcon});
 g.wordOf=function(id){return this.rt.words.find(w=>w.id===id)||this.wordBy(id);};
 g.makeWords=function(list,ctx,opts){
  const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1)),ok=this.idsFor(lv),ws=S.take(list,ctx,{n:8,month:11,only:w=>!!ok[w.id]}),ids=shuffle(Object.keys(ok));
  while(ws.length<4&&ids.length){const id=ids.shift();if(!ws.some(w=>w.id===id))ws.push(this.wordBy(id));}
  /* four guests a round: one to warm up, the new words, the last one (with nothing known yet the runner calls the last two words new) */const fresh=ws.some(w=>w.isNew!==undefined)?ws.filter(w=>w.isNew).length:2;this.cfg={warm:1,rush:Math.max(0,2-Math.min(2,fresh))};return ws;};
 g.init=function(rt){
  this.rt=rt;this.fin=new S.Finger(this);S.preload([KITP].concat([].concat.apply([],GUESTS.map(q=>S.hostPics(q.who))),S.hostPics(MC)));
  this.used={};this.met=[];this.line=shuffle(GUESTS.filter(q=>q.id!=='li'&&q.id!=='official'));this.people=[];this.q=[];this.cur=null;this.last=null;this.boxes=[];this.opts=[];this.act=null;this.form=null;this.off=1;this.pile=0;this.n=0;this.kb=0;this.ringT=0;this.kd=null;this.kdT=0;this.fly=null;this.stampT=-1;this.wait=0;this.bot=0;this.goodN=0;this.wasNear=0;this.ot=0;
  this.st='in';this.stT=rt.round===1?0.5:0.3;if(rt.round===1&&!rt.auto){this.say(MC,SAY.hello,{k:'mc'});/* her first few rounds: how it goes on */if(rt.watch)this.say(MC,SAY.bell,{k:'mc'});}this.queueUp();this.onView(rt.vw);
  /* a real keyboard types the name; the arrows and E still choose a key on the picture */
  const me=this,proto=Object.getPrototypeOf(rt).onKey;
  rt.onKey=function(e,down){const k=(e.key||'').toLowerCase();if(/^arrow/.test(k)){me.arrows=true;return proto.call(this,e,down);}
   if(this.state!=='play'||this.paused||this.isAuto()||!me.live())return proto.call(this,e,down);const b=me.act;if((k==='e'||k==='enter')&&me.arrows&&this.selId!=null)return proto.call(this,e,down);
   const name=me.typing,num=b&&b.k==='nights'&&/^[1-8]$/.test(k);if(name&&(/^[a-z]$/.test(k)||k==='backspace'||k==='enter')||num){e.preventDefault();e.stopImmediatePropagation();if(down&&(!e.repeat||k==='backspace')){me.arrows=false;me.press(num?+k:k==='backspace'?'<':k==='enter'?'ok':k.toUpperCase());}return;}return proto.call(this,e,down);};};
 Object.defineProperty(g,'typing',{get(){return !!(this.act&&this.act.k==='name'&&this.st==='fill');}});

 /* checks/practice-pics.js waits for this: a form on the table and somebody talking */
 Object.defineProperty(g,'word',{get(){return this.st==='fill'&&this.kb===0&&this.cur?this.cur.s:null;}});

 /* ================= layout ================= */
 g.onView=function(v){
  const fl=this.fl=Math.round(v.H-v.bot),top=this.top=Math.round(41+v.top),small=fl<330,big=fl>=410;
  this.th=small?50:big?66:58;this.ky=fl-this.th;this.kh=small?33:big?47:39;this.kbTop=fl-(this.kh*3+4*2+13);
  this.ty=Math.round(this.ky-54-Math.min(46,(fl-296)*0.3));this.feet=this.ty+28;this.foot=this.ty-30;this.head=this.feet-124;
  const h=Math.round(Math.min(this.ky-11-top,300)),w=348;this.pf={x:286,y:this.ky-11-h,w,h};const hd=this.hd=Math.round(31+Math.min(13,(h-190)*0.13)),ft=9,rh=Math.floor((h-hd-3-ft)/3);
  this.rects={};const X=this.pf.x+6,W=w-12;[0,1,2].forEach(r=>{let x=X;BOX.filter(b=>b[2]===r).forEach((b,i,a)=>{const bw=i===a.length-1?X+W-x:Math.round(W*b[3]);this.rects[b[0]]={x,y:this.pf.y+hd+3+r*rh,w:bw,h:rh};x+=bw;});});
  this.boxes.forEach(b=>Object.assign(b,this.rects[b.k]));this.bell={x:182,y:this.ky-8-52,w:68,h:52};
  const gx=62.6,kw=59;this.keys=[];ROWS.forEach((r,j)=>r.split('').forEach((ch,i)=>this.keys.push({id:ch,x:8+i*gx+(j?gx*0.5*j:0)-(j>1?gx*0.5:0)+(j>1?gx*0.5:0),y:this.kbTop+9+j*(this.kh+4),w:kw,h:this.kh})));
  this.keys.push({id:'<',x:8+9.5*gx-8,y:this.kbTop+9+this.kh+4,w:kw-22,h:this.kh},{id:'ok',x:8+8*gx+6,y:this.kbTop+9+2*(this.kh+4),w:gx*2-10,h:this.kh});
  if(this.act||this.opts&&this.opts.length)this.lay();if(this.fin)this.fin.stop();};/* the bell's key too, when the phone is turned */
 /* the row of wide keys for the box that is open */
 g.lay=function(){
  const b=this.act;this.opts=[];const o=b?this.choices(b):this.st==='fill'&&this.full()&&!this.busy()?[['ring','Ring the bell']]:[];if(!o.length)return;const c=this.rt.c,n=o.length,gap=n>6?5:7,h=this.th-13;
  /* each key as wide as its word needs, the row as wide as it may be */const ws=o.map(q=>textW(c,q[1],16)+(q[2]?62:0)),sum=ws.reduce((x,y)=>x+y,0),more=Math.min(n>7?60:n>2?56:96,(630-gap*(n-1)-sum)/n),all=sum+more*n+gap*(n-1);let x=Math.round(Math.max(5,Math.min(635-all,460-all/2)));
  o.forEach((q,i)=>{const w=Math.floor(ws[i]+more);this.opts.push({id:q[0],label:q[1],pic:q[2],x,y:this.ky+8,w,h});x+=w+gap;});};
 g.choices=function(b){switch(b.k){case 'name':return [];case 'country':return COUNTRY.map(s=>[s,s]);case 'day':return DAY.map((s,i)=>[i,s]);case 'room':return [['s','Single','bed1'],['d','Double','bed2']];case 'nights':return [1,2,3,4,5,6,7,8].map(i=>[i,String(i)]);case 'food':return [[1,'Yes','yes'],[0,'No','no']];case 'born':return b.o.map(s=>[s,s]).concat([['-','Leave it empty']]);}return [];};

 /* ================= who comes, and what he says ================= */
 g.queueUp=function(){/* two people always wait behind the one at the table */while(this.people.filter(p=>p.st==='wait').length<2&&this.line.length){const q=this.line.shift();this.people.push({g:q,st:'wait',x:-90-this.people.length*50,_d:0});}};
 g.compose=function(q,lv,demo){
  const need=demo?['room','nights']:NEED[lv].slice();if(lv===1&&!demo)need.push(Math.random()<0.6?'day':'food');const f={},lines=[],nm=q.n[lv>2?1:0];
  const can=['day','room','nights'].filter(k=>need.indexOf(k)>=0&&q[k].some(o=>o.length>2)),fix=demo?['nights']:shuffle(can).slice(0,lv>2?2:1);
  ['day','room','nights','food'].forEach(k=>{const o=fix.indexOf(k)>=0?pick(q[k].filter(x=>x.length>2)):pick(q[k]);f[k]={v:o[0],s:o[1]};if(fix.indexOf(k)>=0){f[k].v2=o[2];f[k].s2=o[3];}});
  f.name={v:nm.toUpperCase()};f.country={v:q.from,s:q.country};f.born={v:q.born[0],s:q.born[1]};
  if(!demo){lines.push({k:'hi',box:'name',s:q.hi.replace('{n}',nm),m:q.hi.replace('{n}','#')});const sp=spell(nm);lines.push({k:'spell',box:'name',v:f.name.v,s:sp,m:"That's "+nm.split('').map(()=>'#').join(' ')});}
  let order=['country','born','day','room','nights','food'].filter(k=>need.indexOf(k)>=0);if(lv>1&&Math.random()<0.5){const i=order.indexOf('room'),j=order.indexOf('nights');order[i]='nights';order[j]='room';}
  const rest=order.map(k=>({k:'fact',box:k,v:f[k].v,s:f[k].s}));
  fix.forEach(k=>{const i=rest.findIndex(l=>l.box===k&&l.k==='fact');let at=i+1+(Math.random()<0.6?1:0);if(demo)at=99;rest.splice(Math.min(at,rest.length),0,{k:'fix',box:k,v:f[k].v2,s:f[k].s2});});
  const ans={},words=[];BOX.forEach(b=>{const k=b[0];ans[k]=f[k].v2!=null?f[k].v2:f[k].v;if(need.indexOf(k)>=0){const heard=rest.filter(l=>l.box===k).map(l=>l.s).join(' ');wordsOf(k,ans[k]).forEach(w=>{if(!HEARD[w]||heard.indexOf(HEARD[w])>=0)words.push(w);});}});
  return {g:q,need,ans,lines:lines.concat(rest),words,o:shuffle((q.born[0]?[q.born[0]]:[]).concat(q.born[2]).slice(0,4)),pre:q.born[0]||q.born[3]};};
 g.ask=function(){
  const rt=this.rt,d=rt.dir;if(!d.q.length&&d.finale){rt.nextTurn();this.finish();return;}
  const top=d.q[0],phase=top?top.phase:'finale',lv=this.level,ok=this.idsFor(lv);let want=top?top.word.id:null;if(!top){let n=0;for(const id in d.miss)if(d.miss[id]>n){n=d.miss[id];want=id;}}
  let p=null;if(phase==='show'||phase==='finale'){const id=phase==='show'?'li':'official';if(!this.used[id]&&(phase==='show'||lv>1||Math.random()<0.6)){p={g:GUESTS.find(q=>q.id===id),st:'wait',x:-70,_d:0};this.people.unshift(p);}}
  if(!p){if(!this.people.some(q=>q.st==='wait')){this.line=shuffle(GUESTS.filter(q=>this.met.slice(-2).indexOf(q)<0));this.queueUp();}p=this.people.find(q=>q.st==='wait');}
  let q=null,bs=-1e9;for(let i=0;i<14;i++){const o=this.compose(p.g,lv,phase==='show'),s=Math.random()+(want&&o.words.indexOf(want)>=0?4:0);if(s>bs){bs=s;q=o;}}
  const main=want&&q.words.indexOf(want)>=0?want:(shuffle(q.words.filter(w=>ok[w]))[0]||q.words[0]);
  if(top)top.word=this.wordOf(main);else{d.finale=true;d.q.push({word:this.wordOf(main),phase:'finale',pic:false,text:false,special:true});}
  const t=rt.nextTurn();if(!t)return;this.form=q;this.guest=p;p.st='come';this.used[p.g.id]=1;this.met.push(p.g);this.queueUp();t.said=q.lines.map(l=>l.s).join(' ');
  this.boxes=BOX.map(b=>{const k=b[0],need=q.need.indexOf(k)>=0;return Object.assign({k,label:b[1],need,ans:q.ans[k],v:need?'':k==='born'?q.pre:q.ans[k],st:need?'':'pre',tt:9,heard:null,o:q.o,rk:0,glow:false},this.rects[k]);});
  this.act=null;this.opts=[];this.tries=0;this.last=null;this.q=[];this.bot=0;this.botBad=null;this.off=1;this.stampT=-1;this.fly=null;this.st='come';this.stT=0.55;this.ratchet=0;
  if(!t.demo)this.say(HER,this.n?MINE.next:MINE.first,{k:'me'});this.n++;q.lines.forEach(l=>this.q.push({v:p.g.v,s:l.s,m:l.m,k:l.k,box:l.box,ans:l.v}));};
 g.say=function(v,s,o){this.q.push(Object.assign({v,s},o||{}));};
 g.box=function(k){return this.boxes.find(b=>b.k===k);};
 g.full=function(){return this.boxes.length>0&&this.boxes.every(b=>!b.need||b.v!==''||b.k==='born'&&b.ans==='');};
 g.talking=function(){return !!this.cur||this.q.length>0;};
 /* he has something new to say */
 g.busy=function(){return this.q.some(l=>isGuest(l)&&!l.rep)||!!this.cur&&isGuest(this.cur)&&!this.cur.rep&&!this.cur.over;};
 const isGuest=l=>l&&(l.k==='hi'||l.k==='spell'||l.k==='fact'||l.k==='fix'||l.k==='bye');

 /* lines one after the other; he waits a little for her pen */
 g.talkStep=function(dt){
  const rt=this.rt,lv=this.level,sp=Math.max(0.85,rt.speed());let l=this.cur;
  if(l){l.t+=dt;if(l.cut){l.cut=false;this.start(l);return;}if(!(l.t>=l.min&&l.done||l.t>l.max))return;
   if(!l.over){l.over=true;l.w=0;if(l.ans!==undefined){const b=this.box(l.box);if(b)b.heard=l.ans;}}
   l.w+=dt;const b=l.box&&this.box(l.box);let hold=0.25;if((l.k==='spell'||l.k==='fact')&&!l.rep&&b&&b.need&&b.v==='')hold=[0,6,3,1.3][lv]*(l.k==='spell'?1.3:1)/sp;else if((l.k==='spell'||l.k==='fact')&&this.typing&&b&&b.k==='name'&&!l.rep)hold=Math.min(3,1.5/sp*(4-lv));if(rt.auto)hold=Math.min(hold,2.2);if(l.k==='mc'||l.k==='bye')hold=0.45;if(l.w<hold)return;
   if(isGuest(l))this.last=l;this.cur=null;return;}
  if(this.st==='come'||!this.q.length)return;this.start(this.q.shift());};
 g.start=function(l){
  const rt=this.rt,slow=!!(l.slow||rt.turn&&rt.turn.slow&&isGuest(l)&&this.level<3||rt.dir.slow);this.cur=l;l.t=0;l.over=false;l.done=false;l.min=0.5+l.s.length*0.045;l.max=2.5+l.s.length*0.16;if(l.k==='fix')this.hopT=0.4;
  S.speak(rt,[[l.v,l.s]],slow).then(()=>{if(rt.paused)l.cut=true;else l.done=true;});};
 /* what she has written and heard so far decides what he says again */
 g.again=function(slow){
  if(this.st!=='fill'||!this.form)return;const all=this.form.lines,c0=this.cur&&!this.cur.over&&isGuest(this.cur)&&!this.cur.rep?this.cur:null,b=this.act;let l=null;
  const said=x=>{const q=this.q.find(y=>y.s===x.s&&!y.rep);return !q&&!(c0&&c0.s===x.s&&!this.last);};if(b)for(const x of all)if(x.box===b.k&&x.k!=='hi'&&said(x))l=x;if(!l&&c0)l=all.find(x=>x.s===c0.s);if(!l&&this.last)l=all.find(x=>x.s===this.last.s);if(!l)l=all[0];
  const mk=(x,rep)=>({v:this.guest.g.v,s:x.s,m:x.m,k:x.k,box:x.box,ans:x.v,rep,slow:rep&&slow}),q=[{v:HER,s:MINE.again,k:'me'},mk(l,true)];if(c0&&c0.s!==l.s)q.push(mk(all.find(x=>x.s===c0.s),false));
  this.q=this.q.filter(x=>!x.rep&&x.k!=='me');this.q=q.concat(this.q);this.cur=null;};

 /* ================= her hands ================= */
 g.live=function(){const t=this.rt.turn;return this.st==='fill'&&!!t&&!t.done&&!this.rt.ending;};
 g.open=function(b){if(this.act===b)return;this.act=b;this.lay();if(b)Sound.tone(420,0.04,'triangle',0.05,560);};
 g.nextBox=function(b){const l=this.boxes.filter(q=>q.need),i=l.indexOf(b),o=l.slice(i+1).concat(l.slice(0,i+1)).find(q=>q.v==='');this.act=null;this.open(o||null);this.lay();};
 const click=()=>{Sound.tone(1900,0.018,'square',0.045,700);Sound.tone(210,0.035,'square',0.06,110);};
 g.press=function(id){
  const b=this.act;this.kd=id;this.kdT=0.13;if(id==='ring'){this.ring();return;}if(!b)return;click();this.bot=0;
  if(b.k==='name'){if(id==='<')b.v=b.v.slice(0,-1);else if(id==='ok'){this.nextBox(b);return;}else if(b.v.length<9)b.v+=id;if(b.st==='bad'){b.st='';b.rk=0;}
   if(this.level===1&&b.v.length===b.ans.length&&id!=='<')this.doneT=0.35;return;}
  b.v=id;b.tt=0;if(b.st==='bad'){b.st='';b.rk=0;}this.nextBox(b);};
 g.hit=function(x,y){let r=null,bd=1e9;for(const q of this.targets()){if(x>=q.x-3&&x<=q.x+q.w+3&&y>=q.y-3&&y<=q.y+q.h+3){const d=Math.hypot(x-q.x-q.w/2,(y-q.y-q.h/2)*1.4);if(d<bd){bd=d;r=q;}}}return r;};
 g.targets=function(){
  if(!this.live())return [];const o=[],kb=this.typing;if(kb)for(const k of this.keys)o.push({id:'K'+k.id,x:k.x,y:k.y,w:k.w,h:k.h});else for(const k of this.opts)o.push({id:'O'+k.id,x:k.x,y:k.y,w:k.w,h:k.h});
  for(const b of this.boxes)if(b.need&&(!kb||b.y+b.h/2<this.kbTop))o.push({id:'B'+b.k,x:b.x+1,y:b.y+1,w:b.w-2,h:b.h-2});
  if(!kb)o.push({id:'bell',x:this.bell.x,y:this.bell.y,w:this.bell.w,h:this.bell.h});o.push({id:'guest',x:74,y:this.head,w:76,h:(kb?Math.min(this.kbTop,this.ty):this.ty)-this.head-2});return o;};
 g.pick=function(id){if(!this.live()||this.rt.selId==null&&!this.rt.isAuto()&&!id)return;this.go(id);};
 g.go=function(id){const a=id[0],s=id.slice(1);if(id==='bell')this.ring();else if(id==='guest')this.again(true);else if(a==='K')this.press(s);else if(a==='O'){const o=this.opts.find(k=>String(k.id)===s);if(o)this.press(o.id);}else if(a==='B')this.open(this.box(s));};
 g.onDown=function(x,y){if(!this.live())return false;this.arrows=false;const q=this.hit(x,y);if(!q)return false;this.go(q.id);return true;};
 g.onUp=function(){};g.onMove=function(){};
 g.onHear=function(){if(this.live())this.again(true);};
 g.onHint=function(){const t=this.rt.turn;if(!this.live())return;if(!t.hint){t.hint=true;this.rt.ctx.hints=(this.rt.ctx.hints|0)+1;}Sound.pop();if(this.act)this.act.glow=true;this.again(true);};

 /* ================= the bell ================= */
 g.ring=function(){
  const rt=this.rt,t=rt.turn;this.ringT=0.6;H.bellSound();const em=this.boxes.filter(b=>b.need&&b.v===''&&!(b.k==='born'&&b.ans==='')),e=em[0];
  if(e||this.busy()){if(this.q.some(l=>l.k==='mc'))return;if(e){rt.slip(t);this.open(e);this.q.unshift({v:MC,s:em.length>1?SAY.some:SAY.empty,k:'mc'});}else this.q.unshift({v:MC,s:SAY.talk,k:'mc'});if(this.cur&&isGuest(this.cur)&&!this.cur.over){this.q.splice(1,0,this.cur);}this.cur=null;return;}
  this.q=[];this.cur=null;this.st='check';this.ci=0;this.stT=0.35;this.act=null;this.opts=[];};
 g.right=b=>b.v===b.ans||b.k==='born'&&b.ans===''&&b.v==='-';
 g.checkStep=function(){
  const l=this.boxes.filter(b=>b.need),rt=this.rt;if(this.ci<l.length){const b=l[this.ci++];if(this.right(b)){b.st='ok';Sound.tone(780+this.ci*70,0.05,'triangle',0.06);}else{b.st='bad';b.rk=0;Sound.tone(300,0.12,'sawtooth',0.04,200);}this.stT=0.15/Math.max(0.9,rt.speed());return;}
  const bad=l.filter(b=>b.st==='bad');if(bad.length)this.wrong(bad);else this.allRight();};
 g.wrong=function(bad){
  const rt=this.rt,t=rt.turn,b=bad[0],f=this.form;this.tries++;rt.fxWrong(b.x+b.w-18,b.y+b.h/2+40);
  if(!t.missed&&!t.demo){const w=wordsOf(b.k,b.ans),id=w.indexOf(t.word.id)>=0?t.word.id:w[0];this.boxes.forEach(q=>{if(q.need&&q.st==='ok')wordsOf(q.k,q.ans).slice(0,1).forEach(x=>rt.test(x,true));});if(id!==t.word.id){t.word=this.wordOf(id);if(!rt.dir.met.some(m=>m.id===id))rt.dir.met.push(t.word);}rt.markMiss(t);}
  if(rt.failed){this.q=[];return;}
  this.say(MC,b.k==='born'&&b.ans===''?SAY.know:BAD[b.k],{k:'mc'});bad.slice(0,2).forEach(q=>{const x=f.lines.filter(l=>l.box===q.k&&l.k!=='hi').pop();if(x)this.q.push({v:this.guest.g.v,s:x.s,m:x.m,k:x.k,box:x.box,ans:x.v,rep:true,slow:true});});
  if(this.tries>1)bad.forEach(q=>{q.glow=true;});this.boxes.forEach(q=>{if(q.st==='ok')q.st='';});
  this.st='fill';this.open(b);if(t.clock)t.clock.t=Math.max(t.clock.t,t.clock.max*0.5);};
 const stampAt=f=>({x:f.x+f.w/2+14,y:f.y+f.h*0.58});
 g.allRight=function(){
  const rt=this.rt,t=rt.turn,p=stampAt(this.pf);if(!t.missed&&!t.hint&&!t.demo)this.form.words.forEach(w=>rt.test(w,true));this.st='good';this.stampT=0;this.stT=0.75;this.paid=false;this.act=null;this.opts=[];this.fxA=p;};
 g.goodStep=function(dt){
  const rt=this.rt,t=rt.turn,a=this.stampT;this.stampT+=dt;
  if(a<0.24&&this.stampT>=0.24){Sound.tone(95,0.16,'square',0.13,48);Sound.tone(1400,0.03,'square',0.03,300);rt.shake(0.12);rt.fxRight(this.fxA.x,this.fxA.y);if(t.special)rt.fxHearts(this.fxA.x,this.fxA.y);rt.endTurn(t);
   const g0=this.guest.g;if(!t.demo){if(t.special||this.goodN===0)this.say(MC,GOOD[0],{k:'mc'});else if(this.goodN%2===0)this.say(MC,GOOD[1+this.goodN/2%2],{k:'mc'});this.goodN++;}this.say(g0.v,g0.bye,{k:'bye'});}
  if(a<0.7&&this.stampT>=0.7){this.fly={t:0};Sound.tone(1568,0.06,'triangle',0.05);Sound.tone(2093,0.08,'triangle',0.05,null,0.07);}
  if(this.stampT>1&&!this.talking()){this.leave();}};
 g.leave=function(){this.guest.st='go';this.guest.happy=this.st==='good';this.st='away';this.stT=0.5;this.pile++;Sound.tone(300,0.22,'sawtooth',0.03,900);};
 g.onTimeUp=function(turn){
  if(this.fin.busy())this.fin.p=null;this.fin.down=false;this.boxes.forEach(b=>{if(b.need&&!this.right(b)){b.v=b.ans===''?'-':b.ans;b.tt=0;b.st='help';b.rk=0;}});this.act=null;this.opts=[];this.q=[];this.cur=null;this.last=null;this.rt.endTurn(turn);this.say(MC,SAY.late,{k:'mc'});this.st='late';this.stT=2.2;};

 /* ================= every moment ================= */
 g.update=function(dt){
  const rt=this.rt,t=rt.turn,sp=Math.max(0.85,rt.speed());if(this.stT>0)this.stT-=dt;if(this.ringT>0)this.ringT-=dt;if(this.kdT>0)this.kdT-=dt;if(this.hopT>0)this.hopT-=dt;if(this.fly){this.fly.t+=dt;}
  if(this.doneT>0){this.doneT-=dt;if(this.doneT<=0&&this.typing&&this.act.v.length===this.act.ans.length)this.nextBox(this.act);}
  this.boxes.forEach(b=>{b.tt+=dt;if(b.st==='bad')b.rk=Math.min(1,b.rk+dt*3.2);});
  const up=this.typing?1:0;this.kb+=(up-this.kb)*(1-Math.pow(0.00002,dt));if(Math.abs(up-this.kb)<0.01)this.kb=up;
  this.walkStep(dt);this.talkStep(dt);
  if(t&&!t.done&&(this.st!=='fill'||this.talking()))rt.talkT=Math.max(rt.talkT,0.11);
  if(this.st==='over'){this.end(dt);return;}if(rt.ending)return;
  if(this.st==='in'){if(rt.auto)this.q=[],this.cur=null;if(this.stT<=0&&!this.talking())this.ask();}
  else if(this.st==='come'){/* a new sheet goes in, click by click */const a=Math.max(0,1-Math.max(0,0.55-this.stT)/0.45),r=Math.floor(a*7);if(r!==this.ratchet){this.ratchet=r;Sound.tone(500+r*30,0.02,'square',0.03,260);}this.off=r/7;if(this.stT<=0&&this.guest.x>92){this.off=0;this.st='fill';this.guest.st='here';const b=this.boxes.find(q=>q.need&&q.v==='');this.open(b);}}
  else if(this.st==='fill'){if(!this.act){const r=this.full()&&!this.busy();if(r!==this.canRing){this.canRing=r;this.lay();}}else this.canRing=null;}
  else if(this.st==='check'){if(this.stT<=0)this.checkStep();}
  else if(this.st==='good')this.goodStep(dt);
  else if(this.st==='late'){if(this.stT<=0&&!this.talking())this.leave();}
  else if(this.st==='away'){this.off=-(1-Math.max(0,this.stT)/0.5);if(this.stT<=0){this.boxes=[];this.form=null;this.last=null;this.ask();}}
  this.auto(dt);this.fin.step(dt);};
 g.walkStep=function(dt){
  const wait=this.people.filter(p=>p.st==='wait');wait.forEach((p,i)=>{p.to=34-i*58;});
  for(const p of this.people){const to=p.st==='wait'?p.to:p.st==='go'?760:p.st==='over'?p.to:112,v=p.st==='go'?300:240,d=to-p.x;if(Math.abs(d)<1){p.x=to;p.mv=0;continue;}const m=Math.min(Math.abs(d),v*dt);p.x+=d>0?m:-m;p.mv=d>0?2:1;p._d+=m;}
  this.people=this.people.filter(p=>!(p.st==='go'&&p.x>=755));};

 /* the example and the checks: the same taps she makes */
 g.auto=function(dt){
  const rt=this.rt,f=this.fin,t=rt.turn;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.lockT>0)return;this.bot+=dt;if(this.bot<(t.demo?0.35:0.08))return;
  const v=t.demo?330:1100,w=t.demo?0.14:0.05,tap=q=>{this.bot=0;f.go([[q.x+q.w/2,q.y+q.h/2,w]],null,v);};
  if(this.botBad===null){this.botBad='';if(rt.auto&&rt.err&&!t.demo&&!t.bot){t.bot=1;if(Math.random()<rt.err)this.botBad=pick(this.boxes.filter(b=>b.need&&b.k!=='name'&&b.k!=='born')).k;}}
  const free=!this.busy();
  const wish=b=>{const c=this.tries>0?b.ans:b.heard;if(this.botBad===b.k&&this.tries===0&&c!=null){const o=this.choices(b).map(q=>q[0]).filter(x=>x!==b.ans&&x!=='-');return b.v!==''&&b.v!==b.ans?b.v:o[0];}return c===''?(b.v===''?'':'-'):c;};
  const l=this.boxes.filter(b=>b.need&&wish(b)!=null&&b.v!==wish(b)).sort((a,b)=>(a===this.act?-1:0)-(b===this.act?-1:0)),b=l[0];
  if(b){if(this.act!==b){if(this.typing&&b.y+b.h/2>=this.kbTop){tap(this.keys.find(k=>k.id==='ok'));return;}tap(b);return;}
   if(b.k==='name'){const s=wish(b),bad=s.indexOf(b.v)!==0;tap(this.keys.find(k=>k.id===(bad?'<':s[b.v.length])));return;}const o=this.opts.find(k=>k.id===wish(b));if(o)tap(o);return;}
  if(this.typing&&this.act.v&&this.act.v===wish(this.act)&&!(this.level===1)){tap(this.keys.find(k=>k.id==='ok'));return;}
  if(free&&this.full()&&!this.typing&&!this.q.length&&(!t.demo||!this.cur))tap(this.bell);};

 /* ================= the end: they all come back to look at her pile of paper ================= */
 g.finish=function(){this.st='over';this.ot=0;this.oi=0;this.rt.cap=null;this.act=null;this.opts=[];this.boxes=[];this.form=null;this.cur=null;this.last=null;this.q=[];const seen=[];this.met.slice().reverse().forEach(q=>{if(seen.indexOf(q)<0)seen.push(q);});
  this.people=this.people.filter(p=>p.st==='go');seen.slice(0,4).forEach((q,i)=>this.people.push({g:q,st:'over',x:-60-i*46,to:[590,500,410,112][i],_d:i*7}));};
 g.end=function(dt){const rt=this.rt;this.ot+=dt;const a=this.people.filter(p=>p.st==='over');
  if(this.oi===0&&this.ot>0.3){this.oi=1;H.bellSound();this.ringT=0.6;}
  if(this.oi===1&&(this.ot>3.2||a.every(p=>p.x===p.to))){this.oi=2;this.say(MC,SAY.end,{k:'mc'});Sound.star(2);a.forEach(p=>{if(p.x>300)rt.fxHearts(p.x,this.head-8);});this.cheer=1;}
  if(this.oi===2&&!this.talking()&&this.ot>3.4){this.oi=3;rt.endRound();}};

 /* ================= drawing ================= */
 const THINGS=[{p:'cx-palm',x:-38,y:6},{p:'cx-cwindow',x:2},{p:'cx-sconce',x:64},{p:'cx-keys',x:92},{p:'cx-fire',x:222},{p:'cx-palm',x:322,y:6}];
 g.draw=function(c,t){
  const rt=this.rt,v=rt.vw,l=-v.l,W=Math.ceil(v.W)+2,tu=rt.turn,ty=this.ty;H.lobby(this,c,{foot:this.foot,things:THINGS});
  /* light from the fire, the wall lamp and the table lamp */
  H.lampLight(c,540,this.foot-30,120,t*1.7);H.lampLight(c,160,this.foot-84,50,t);H.lampLight(c,LAMPX+34,ty-26,104,t+2);
  /* the people: the ones who wait, the one who talks, Ms Carter at her place */
  const cur=this.cur,busy=cur&&!cur.over,order=this.people.slice().sort((a,b)=>(a.st==='wait'?0:a.st==='go'?1:2)-(b.st==='wait'?0:b.st==='go'?1:2)||a.x-b.x);
  for(const p of order){const here=p===this.guest&&p.st!=='go',w=p.st==='wait',hop=here&&this.hopT>0?Math.sin(this.hopT/0.4*3.14)*7:p.happy||p.st==='over'&&this.cheer&&!p.mv?Math.abs(Math.sin(t*6+p.x))*5:0,talk=here&&busy&&isGuest(cur);
   H.person(c,p.g.who,p.x,this.feet-(w?9:0),{t,talk,row:p.mv||0,fr:p.mv?Math.floor(p._d/20)%4:0,hop});}
  H.person(c,MC,232,this.feet,{t,talk:busy&&cur.k==='mc',hop:this.st==='good'&&this.stampT<0.3?-2:0});
  /* the table and what lies on it */
  H.table(c,v,ty,this.fl-ty+Math.ceil(v.bot)+4);H.lampLight(c,LAMPX+36,ty+34,92,t+2,0.42);
  const by=this.ky-8;H.kit(c,'lamp',LAMPX,by-92,2);for(let i=0;i<Math.min(9,this.pile);i++)H.kit(c,'sheet',88+(i*5%7)-3,by-26-i*3,2);if(!this.pile)H.kit(c,'pad',90,by-32,2);
  /* the stamp keeps the pile from flying away */if(!(this.st==='good'&&this.stampT<0.6))H.kit(c,'stamp',this.pile?112:104,by-(this.pile?66+Math.min(9,this.pile)*3:74),2);
  const lit=this.st==='fill'&&!this.act&&this.full()&&!this.busy();H.bellAt(c,this.bell.x,this.bell.y,{down:this.ringT>0.42,ring:this.ringT/0.6,lit,t});
  this.drawPaper(c,t);this.drawMachine(c,t);this.drawTalk(c,t);
  /* the key goes across the table */
  if(this.fly&&this.fly.t<0.55&&this.guest){const k=this.fly.t/0.5,x=226+(this.guest.x-226)*Math.min(1,k),y=ty-34-Math.sin(Math.min(1,k)*3.14)*38;H.kit(c,'tag',x-34,y+6,2);H.kit(c,'key',x-14,y-6,2);}
  this.fin.draw(c);};
 g.drawPaper=function(c,t){
  if(!this.form)return;const f=this.pf,rt=this.rt,o=this.off,dy=o>0?Math.round(o*(f.h+4)):Math.round(o*o*-(f.h+f.y+20));if(o>=1)return;c.save();c.beginPath();c.rect(f.x-8,-4,f.w+20,this.ky+2);c.clip();c.translate(0,dy);
  H.paper(c,f.x,f.y,f.w,f.h+14,{head:this.hd,title:'Guest form'});
  /* the printed lines between the boxes, then each box */
  const r=this.rects;[r.born,r.room].forEach(q=>R(c,f.x+6,q.y,f.w-12,1.2,PAL.line));R(c,f.x+6,r.room.y+r.room.h,f.w-12,1.2,PAL.line);[r.country,r.day,r.nights,r.food].forEach(q=>R(c,q.x,q.y,1.2,q.h,PAL.line));
  for(const b of this.boxes){const on=b===this.act,faint=b.v==='-',s=b.k==='name'?b.v:show(b.k,b.v);H.field(c,b,{label:b.label,value:s,shown:b.tt<1?Math.floor(b.tt*26):null,state:b.st,on,t,faint,k:b.rk,slots:b.k==='name'&&b.need&&(this.level===1||b.glow)?b.ans.length:0});}
  if(this.st==='good'||this.st==='away'&&this.stampT>0.24){const p=stampAt(f),k=(this.stampT-0.24)/0.12;H.stampMark(c,p.x,p.y,'CHECKED IN',k);if(this.stampT<0.5&&this.st==='good'){const a=this.stampT,y=a<0.24?-150*(1-a/0.24):-(a-0.24)/0.26*150;H.kit(c,'stamp',p.x-33,p.y-66+y,3);}}
  c.restore();};
 /* the typewriter: black enamel, a gold line, the roller with its brass knob, and the keys the open box needs */
 g.drawMachine=function(c,t){
  const v=this.rt.vw,l=-Math.ceil(v.l)-1,W=Math.ceil(v.W)+3,ky=this.ky,rt=this.rt,kb=this.kb;
  /* roller, paper bar, knob */
  R(c,276,ky-13,W,16,'#0b0709');R(c,277,ky-12,W,13,'#2e272b');R(c,277,ky-12,W,2,'#6a5f64');R(c,277,ky-8,W,1,'#4a4146');R(c,277,ky-3,W,3,'#181215');
  if(this.form&&this.off<0.2&&this.off>-0.1){R(c,280,ky-19,W,4,'#0b0709');R(c,280,ky-18,W,2,'#e8eef2');R(c,280,ky-16.5,W,1,'#8d99a6');for(const x of[352,560]){step(c,x,ky-22,20,10,'#0b0709');R(c,x+2,ky-20,16,6,'#3a3236');R(c,x+2,ky-20,16,1.5,'#8d8488');}}
  H.kit(c,'lever',250,ky-34,2);H.kit(c,'knob',260,ky-21,2);
  const body=(y,h)=>{R(c,l,y-2,W,h+6,'#0b0709');R(c,l,y,W,h+4,'#221a1e');R(c,l,y,W,1.5,'#6a5f64');R(c,l,y+1.5,W,2,'#3a3034');R(c,l,y+5,W,1.2,PAL.brass);};
  body(ky,this.fl-ky+Math.ceil(v.bot));
  if(kb<0.98){for(const o of this.opts)H.key(c,o,{label:o.label,lit:this.litKey(o.id)||o.id==='ring',down:this.kdT>0&&this.kd===o.id,t,pic:o.pic,z:this.th>55?18:17});
   if(!this.opts.length){/* nothing to press now: the keys rest */const h=this.th-20,n=Math.floor(620/(h+13));for(let i=0;i<n;i++)H.key(c,{x:320+(i-n/2)*(h+13)+5,y:ky+11,w:h+3,h},{label:'',round:true});c.globalAlpha=0.5;R(c,l,ky+8,W,h+10,'#221a1e');c.globalAlpha=1;}}
  if(kb>0.01){const y=Math.round((1-kb)*(this.fl-this.kbTop+6));c.save();c.translate(0,y);body(this.kbTop,this.fl-this.kbTop+Math.ceil(v.bot));for(const k of this.keys)H.key(c,k,{label:k.id==='<'?'':k.id==='ok'?'Done':k.id,round:k.id.length===1&&k.id!=='<',lit:this.litKey(k.id),down:this.kdT>0&&this.kd===k.id,t,z:19});
   const q=this.keys.find(k=>k.id==='<'),X=q.x+q.w/2,Y=q.y+q.h/2-1;for(let i=0;i<6;i++)R(c,X-9+i,Y-i,1.2,2*i+1,INK);R(c,X-4,Y-1.5,12,4,INK);c.restore();}};
 g.litKey=function(id){const b=this.act;if(!b||this.st!=='fill')return false;if(!b.glow||b.heard==null&&this.tries===0)return false;if(b.k!=='name')return id===(b.ans===''?'-':b.ans);if(b.ans.indexOf(b.v)!==0)return id==='<';return b.v===b.ans?id==='ok':id===b.ans[b.v.length];};
 /* one bubble at a time: the guest's stays up while he waits for her pen */
 g.drawTalk=function(c,t){
  const rt=this.rt,cur=this.cur,l=cur||(this.st==='fill'||this.st==='check'?this.last:null);if(rt.state!=='play'||!l)return;const x0=4-Math.min(20,rt.vw.l),x1=280,top=this.top-1,on=!!cur&&!cur.over;
  if(l.k==='me'){const q=H.wrap(c,l.s,14,178),w=q.w+18,h=q.h+11,y=Math.min(this.ky,this.kb>0.5?this.kbTop:1e4)-h-10,x=84;panel(c,x,y,w,h,'#dcecf8',{foot:'#a9c9d9'});for(let i=0;i<6;i++){R(c,x+20+i,y+h-1.5+i,12-2*i,1.2,INK);if(i<5)R(c,x+21.4+i,y+h-2+i,9.2-2*i,1.2,'#a9c9d9');}H.words(c,q,x+9,y+5,14);return;}
  if(l.k==='mc'){H.bubble(c,rt,{text:l.s,tx:232,y:this.head+4,x0,x1,top,fill:'#fff8d6',on});return;}
  const tu=rt.turn,wr=l.k==='bye'||rt.written(tu)||this.tries>1,help=tu&&(tu.hint||this.tries>1),p=this.st==='fill'&&tu&&!tu.done?S.left(rt):null;
  H.bubble(c,rt,{text:l.m&&!help?l.m:l.s,hide:!wr,tx:this.guest?this.guest.x:112,y:this.head+2,x0,x1,top,p,on});};
 g.countPic=(c,x,y)=>{R(c,x+2,y+1,15,19,INK);R(c,x+3,y+2,13,17,PAL.paper);R(c,x+5,y+4,6,2,PAL.red);R(c,x+5,y+8,9,1,'#a3937a');R(c,x+5,y+11,9,1,'#a3937a');R(c,x+5,y+14,5,1,'#a3937a');R(c,x+10,y+13,5,4,PAL.redL);};

 /* every line they can say, for the voice builder (tools/minigame-lines.js) */
 g.allLines=function(){
  const o=[],n=(v,s)=>o.push([v,s]);GUESTS.forEach(q=>{q.n.forEach(m=>{n(q.v,q.hi.replace('{n}',m));n(q.v,spell(m));});n(q.v,q.country);['day','room','nights','food'].forEach(k=>q[k].forEach(a=>{n(q.v,a[1]);if(a[3])n(q.v,a[3]);}));n(q.v,q.born[1]);n(q.v,q.bye);});
  Object.values(SAY).concat(GOOD,Object.values(BAD)).forEach(s=>n(MC,s));Object.values(MINE).forEach(s=>n(HER,s));const seen={};return o.filter(x=>{const k=x.join('|');return seen[k]?false:(seen[k]=true);});};
 return g;
});
})();
