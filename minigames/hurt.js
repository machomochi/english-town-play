/* EnglishTown mini-game: Where does it hurt? (the clinic, with Nurse Amy). January pick, idea 260 (plans/minigame-ideas.md).
   Patients come in from the waiting room one at a time and say what hurts in their own words: "I fell and hurt my knee."
   She taps the place on the patient (a few spots are marked) and Nurse Amy puts on a plaster or an ice pack.
   Small places (eye, ear, nose, mouth, tooth, face) are shown close up; a bad back turns the patient round.
   Wrong choices are the places she mixes up (hand, finger, arm; leg, knee, foot; head, neck), from rt.choices.
   On the rulebook (plans/minigame-rulebook.md): the runner gives the clock, hearts, speed, levels, taps and keys.
   A wrong spot costs a heart once per patient; time up shows the right spot. The waiting room fills faster as the
   round goes on (rt.speed()), and the clock gets shorter with it.
   Levels: 1 the line is written, 4 spots; 2 written in the first half of the round, 5 spots; 3 voice only, 6 spots.
   Words: the body words (takes: body), never typed here. The room is the painted clinic (assets/world/room-clinic.png); the
   patients are code-drawn pixel people until Francis draws them (update #42).
   Needs minigames.js and callkit.js loaded first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register)return;
const {W,H,K,R,txt,wtxt,frame,glow,rnd,pick,shuffle,person,hopY,Sound}=MiniGames.lib;
const CALL=MiniGames.call;
/* where each place is in its view (game pixels), and which view shows it */
const SPOT0={front:{head:[180,43],neck:[180,64],shoulder:[205,69],arm:[151,86],hand:[153,110],finger:[208,112],leg:[171,117],knee:[190,131],foot:[169,154]},
 face:{eye:[155,78],ear:[128,97],nose:[180,104],mouth:[180,131],tooth:[180,131],face:[210,116]},
 back:{back:[180,88],head:[180,43],neck:[180,64],shoulder:[155,69],arm:[209,86],hand:[207,110],leg:[189,117],foot:[191,154]}};
/* the painted patients (assets/characters/figure-patient-<m|w>[-back].png, 18 Dec; Daniel: no code-drawn people): the same places
   measured on the paintings, drawn 126 high from y 31 and centred on x 180; the close-up is the top of the front painting */
const SPOTP={front:{head:[180,44],neck:[180,80],shoulder:[198,88],arm:[156,104],hand:[148,119],finger:[215,119],leg:[170,124],knee:[190,138],foot:[169,153]},
 face:{eye:[161,113],ear:[130,122],nose:[180,128],mouth:[180,141],tooth:[180,141],face:[211,131]},
 back:{back:[180,97],head:[180,44],neck:[180,80],shoulder:[162,88],arm:[204,104],hand:[212,119],leg:[190,124],foot:[191,153]}};
function patPic(pt,back){return MiniGames.lib.pic('assets/characters/figure-patient-'+(pt.long?'w':'m')+(back?'-back':'')+'.png');}
function painted(){return !!(MiniGames.lib.pic('assets/characters/figure-patient-m.png')&&MiniGames.lib.pic('assets/characters/figure-patient-w.png')&&MiniGames.lib.pic('assets/characters/figure-patient-m-back.png')&&MiniGames.lib.pic('assets/characters/figure-patient-w-back.png'));}
let SPOT=SPOT0;
function drawPainted(c,pt){const v=pt.view,im=patPic(pt,v==='back');if(!im)return false;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 if(v==='face'){const fw=im.naturalWidth,fh=im.naturalHeight;c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.beginPath();c.rect(119,35,122,130);c.clip();{const z=MiniGames.lib.pic('assets/characters/zoom-patient-'+(pt.long?'w':'m')+'.png');/* the full-size face crop stays sharp */if(z)c.drawImage(z,118,40,124,121);else c.drawImage(im,fw*0.18,0,fw*0.64,fh*0.40,118,40,124,121);}c.restore();}
 else{const h=126,w=Math.round(h*im.naturalWidth/im.naturalHeight);c.drawImage(im,180-w/2,31,w,h);}
 c.imageSmoothingEnabled=false;return true;}
const VIEW={eye:'face',ear:'face',nose:'face',mouth:'face',tooth:'face',face:'face',back:'back'};
/* what each patient says (rulebook 10.5: whole natural sentences with the tested word inside) */
const LINES={head:['My head really hurts.','I hit my head on the door!'],neck:["I can't turn my neck. It hurts!",'My neck hurts so much.'],
 shoulder:['My shoulder hurts so much.','Ouch! My shoulder!'],arm:['I hurt my arm playing ball.','My arm really hurts.'],
 hand:['I burned my hand on the pan!','My hand hurts.'],finger:['I cut my finger.','Ouch! My finger hurts!'],leg:['My leg hurts when I walk.','I hurt my leg on my bike.'],
 knee:['I fell and hurt my knee.','My knee hurts so much!'],foot:['Ouch! I hurt my foot.','Someone stepped on my foot!'],
 eye:['Ouch! Something is in my eye.','My eye really hurts.'],ear:['My ear hurts.','Ouch! My ear hurts so much.'],nose:['I hit my nose on the door!','My nose hurts.'],
 mouth:['My mouth hurts when I eat.','I bit my mouth! Ouch!'],tooth:['My tooth hurts so much.','Ouch! I think it is my tooth.'],
 face:['I fell on my face!','My face hurts.'],back:['Oh, my back! It really hurts.','I hurt my back at work.']};
const AID={finger:'plaster',hand:'plaster',arm:'plaster',leg:'plaster',knee:'plaster',foot:'plaster',face:'plaster',nose:'plaster',eye:'patch'};
/* patients: skin, hair, shirt, trousers; long hair = a woman's voice */
const PAT=[{s:'#f0c9a0',h:'#2b2018',p:'#d2483c',b:'#3d4f7a',long:1},{s:'#e8b88a',h:'#1e1e1e',p:'#3f8a52',b:'#4a4a52'},{s:'#f5d2b8',h:'#8a5a32',p:'#e8bc42',b:'#5a3a22',long:1},
 {s:'#d9a77c',h:'#3b2418',p:'#5aa0d8',b:'#2b3e5c'},{s:'#f0c9a0',h:'#9a9a9a',p:'#9b8ec4',b:'#3a3a3a',long:1},{s:'#e8c4a0',h:'#555',p:'#e07a5f',b:'#333'}];
const AMY={k:K,h:'#2b2b2b',s:'#f0c8a0',p:'#ffffff',b:'#4f7cc9',sheet:'nurse'};
const CUSTW=MiniGames.lib.CUST;
/* a person from the walking sheet at 1:1 (48x64), feet at (x, y); row 0 faces her, 1 faces left. False until it has loaded. */
function tall(c,x,y,pal,row,hop){const im=MiniGames.lib.walkSheet&&MiniGames.lib.walkSheet(pal);if(!im||!im.complete||!im.naturalWidth)return false;
 c.imageSmoothingEnabled=false;c.drawImage(im,0,(row||0)*64,48,64,Math.round(x)-24,Math.round(y)-62-(hop||0),48,64);return true;}
function box(c,x,y,w,h,col){R(c,x-1,y-1,w+2,h+2,K);R(c,x,y,w,h,col);}
/* a pixel ellipse filled row by row (crisp, no smoothing) */
function oval(c,cx,cy,rx,ry,col){for(let y=-ry;y<=ry;y++){const w=Math.round(rx*Math.sqrt(Math.max(0,1-(y*y)/(ry*ry))));if(w>0)R(c,cx-w,cy+y,w*2,1,col);}}
function shade(hex,k){const n=parseInt(hex.slice(1),16),f=v=>Math.max(0,Math.min(255,Math.round(v*k)));return '#'+[(n>>16)&255,(n>>8)&255,n&255].map(f).map(v=>v.toString(16).padStart(2,'0')).join('');}
/* a box with its corners rounded off by one pixel, outlined */
function rbox(c,x,y,w,h,col){R(c,x,y-1,w,1,K);R(c,x,y+h,w,1,K);R(c,x-1,y,1,h,K);R(c,x+w,y,1,h,K);R(c,x,y,w,h,col);}
/* the patient, standing: same places as SPOT (front and back), drawn as a pixel person with light from the left */
function drawBody(c,pt,back,x){const o=x-180,X=v=>v+o,sk=pt.s,sd=shade(pt.s,0.82),cl=pt.p,cd=shade(pt.p,0.78),cL=shade(pt.p,1.12),tr=pt.b,td=shade(pt.b,0.75);
 /* arms: sleeves with a cuff, forearms, hands with a thumb */
 for(const s of [-1,1]){const ax=s<0?X(149):X(201),dark=(s>0)!==!!back;
  rbox(c,ax,66,10,19,dark?cd:cl);R(c,ax+(s<0?0:7),68,3,16,dark?shade(cd,0.9):cd);R(c,ax,82,10,2,shade(cl,0.65));
  rbox(c,ax+1,85,8,19,sk);R(c,ax+(s<0?1:6),86,2,18,sd);
  rbox(c,ax,104,10,10,sk);R(c,ax+(s<0?7:0),103,3,5,sk);R(c,ax+(s<0?7:0)+(s<0?2:0),103,1,5,K);
  for(let k=1;k<4;k++)R(c,ax+k*2+1,111,1,3,sd);}
 /* trousers: belt, the gap between the legs, a crease at the knee */
 rbox(c,X(163),106,34,44,tr);R(c,X(163),106,34,3,shade(tr,0.55));R(c,X(178),107,3,3,'#c9a24a');
 R(c,X(179),112,2,38,K);R(c,X(183),110,4,40,td);R(c,X(193),110,4,40,td);R(c,X(165),130,12,1,td);R(c,X(183),130,12,1,td);
 /* shoes */
 for(const sx of [X(160),X(182)]){rbox(c,sx,150,18,7,'#3a2a20');R(c,sx+2,151,6,1,'#6a5040');R(c,sx,155,18,2,'#241a14');}
 /* the shirt: rounded shoulders, shade on the right, a collar and buttons in front */
 rbox(c,X(158),65,44,43,cl);R(c,X(158),64,3,2,K);R(c,X(199),64,3,2,K);R(c,X(196),66,6,40,cd);R(c,X(159),66,3,40,cL);R(c,X(162),104,36,2,cd);
 if(back){R(c,X(179),70,2,34,cd);R(c,X(166),66,28,3,shade(cl,0.9));}
 else{R(c,X(175),65,10,6,sk);R(c,X(177),71,6,2,sk);R(c,X(173),64,3,6,cL);R(c,X(184),64,3,6,cL);R(c,X(172),69,4,1,K);R(c,X(184),69,4,1,K);
  for(let k=0;k<3;k++)R(c,X(179),77+k*9,2,2,shade(cl,0.6));R(c,X(186),80,8,7,cd);R(c,X(186),80,8,1,shade(cl,0.6));}
 /* neck */
 rbox(c,X(176),57,8,8,sk);R(c,X(176),57,8,2,sd);
 /* head: ears, face, hair */
 rbox(c,X(168),34,24,24,sk);R(c,X(168),33,24,1,K);R(c,X(187),36,5,22,sd);
 if(back){R(c,X(167),33,26,pt.long?29:21,pt.h);R(c,X(166),35,1,pt.long?27:17,K);R(c,X(193),35,1,pt.long?27:17,K);R(c,X(170),36,4,2,shade(pt.h,1.5));
  if(pt.long){R(c,X(165),42,30,22,pt.h);R(c,X(164),42,1,22,K);R(c,X(195),42,1,22,K);R(c,X(165),64,30,1,K);}}
 else{rbox(c,X(165),43,3,7,sk);rbox(c,X(192),43,3,7,sd);
  R(c,X(167),32,26,8,pt.h);R(c,X(166),33,1,8,K);R(c,X(193),33,1,8,K);R(c,X(168),31,24,1,K);R(c,X(168),40,4,6,pt.h);R(c,X(188),40,4,6,pt.h);R(c,X(176),40,7,2,pt.h);R(c,X(171),34,5,2,shade(pt.h,1.6));
  if(pt.long){R(c,X(164),37,4,26,pt.h);R(c,X(192),37,4,26,pt.h);R(c,X(163),37,1,26,K);R(c,X(196),37,1,26,K);}
  R(c,X(172),43,4,1,shade(pt.h,0.8));R(c,X(184),43,4,1,shade(pt.h,0.8));R(c,X(173),45,2,3,K);R(c,X(185),45,2,3,K);R(c,X(173),45,1,1,'#fff');R(c,X(185),45,1,1,'#fff');
  R(c,X(179),48,2,3,sd);R(c,X(176),53,8,1,'#a8484a');R(c,X(177),54,6,1,shade('#a8484a',1.3));
  c.globalAlpha=0.3;R(c,X(170),50,3,2,'#e86a6a');R(c,X(187),50,3,2,'#e86a6a');c.globalAlpha=1;}
}
function drawFace(c,pt,tooth){const cx=180,cy=96;
 R(c,cx-12,148,24,20,pt.s);R(c,cx-13,148,1,20,K);R(c,cx+12,148,1,20,K);R(c,cx-40,163,80,6,pt.p);
 if(pt.long){oval(c,cx,cy+4,57,66,K);oval(c,cx,cy+4,55,64,pt.h);R(c,cx-56,cy+20,112,50,pt.h);R(c,cx-57,cy+20,1,50,K);R(c,cx+56,cy+20,1,50,K);}
 oval(c,128,97,9,13,K);oval(c,128,97,7,11,pt.s);oval(c,232,97,9,13,K);oval(c,232,97,7,11,pt.s);R(c,126,93,3,8,shade(pt.s,0.85));R(c,231,93,3,8,shade(pt.s,0.85));
 oval(c,cx,cy,48,60,K);oval(c,cx,cy,46,58,pt.s);
 /* the right side of the face in shade (light from the left) */
 const sd=shade(pt.s,0.86);for(let y=-56;y<=56;y++){const w=Math.round(46*Math.sqrt(Math.max(0,1-(y*y)/(58*58))));if(w>6)R(c,cx+w-Math.max(4,Math.round(w*0.22)),cy+y,Math.max(4,Math.round(w*0.22)),1,sd);}
 R(c,126,93,1,8,shade(pt.s,0.7));R(c,233,93,1,8,shade(pt.s,0.7));
 /* hair on top, a fringe and a shine */
 for(let y=-58;y<-30;y++){const w=Math.round(46*Math.sqrt(Math.max(0,1-(y*y)/(58*58))));if(w>0)R(c,cx-w,cy+y,w*2,1,pt.h);}
 for(let k=0;k<7;k++){const fx=cx-40+k*12;R(c,fx,cy-31,10,3+(k%2)*2,pt.h);}
 R(c,cx-26,cy-50,14,2,shade(pt.h,1.7));R(c,cx-30,cy-47,6,2,shade(pt.h,1.7));
 /* brows, eyes with lashes, a nose with its shadow, cheeks, lips */
 R(c,145,68,20,3,shade(pt.h,0.9));R(c,147,67,14,1,shade(pt.h,0.9));R(c,195,68,20,3,shade(pt.h,0.9));R(c,199,67,14,1,shade(pt.h,0.9));
 for(const ex of [155,205]){R(c,ex-9,75,18,8,K);R(c,ex-8,76,16,6,'#fff');R(c,ex-3,76,6,6,'#3b2a20');R(c,ex-2,77,4,4,'#14100c');R(c,ex-1,77,2,2,'#fff');R(c,ex-9,74,18,1,K);R(c,ex-8,83,16,1,shade(pt.s,0.8));}
 R(c,181,90,3,14,sd);R(c,176,103,12,3,shade(pt.s,0.75));R(c,177,104,2,1,shade(pt.s,0.55));R(c,185,104,2,1,shade(pt.s,0.55));R(c,178,92,2,8,shade(pt.s,1.08));
 c.globalAlpha=0.35;oval(c,212,116,8,5,'#e86a6a');oval(c,148,116,8,5,'#e86a6a');c.globalAlpha=1;
 if(tooth){R(c,166,124,28,14,K);R(c,167,125,26,12,'#6a2a2a');R(c,169,125,22,4,'#fff');for(let i=0;i<5;i++)R(c,170+i*4+3,125,1,4,'#ddd');}
 else{R(c,168,129,24,5,K);R(c,169,130,22,3,'#c25a5a');R(c,169,130,22,1,'#9a3e3e');R(c,172,134,16,2,shade(pt.s,0.8));}
}
function aid(c,kind,x,y){if(kind==='plaster'){R(c,x-8,y-3,16,7,K);R(c,x-7,y-2,14,5,'#e8c79a');R(c,x-3,y-2,6,5,'#f3dfbf');R(c,x-2,y,1,1,'#c7a273');R(c,x+1,y-1,1,1,'#c7a273');}
 else if(kind==='patch'){oval(c,x,y,8,6,K);oval(c,x,y,7,5,'#fff');R(c,x-14,y-1,6,1,K);R(c,x+8,y-1,6,1,K);}
 else{R(c,x-9,y-6,18,12,K);R(c,x-8,y-5,16,10,'#9fd3f0');R(c,x-6,y-4,5,3,'#e6f6ff');R(c,x-2,y-8,4,3,'#2f6fd0');}}
/* the marked spots she can tap: a soft ring with a cross, the same for every place */
function mark(c,x,y,t,tried){const a=tried?0.35:0.75+0.25*Math.sin(t*5);c.globalAlpha=a;oval(c,x,y,7,7,K);oval(c,x,y,6,6,tried?'#bbb':'#fff');R(c,x-3,y,7,1,tried?'#888':'#d2483c');R(c,x,y-3,1,7,tried?'#888':'#d2483c');c.globalAlpha=1;}

MiniGames.titles.hurt='Where does it hurt?';
MiniGames.register('hurt',function(){
 const g={voice:'amy',rulebook:true,controls:'tap',clock:[0,15,14,13],cfg:{warm:2,rush:8},minWords:5,maxWords:9,title:'WHERE DOES IT HURT?',hintKey:true,
  card:{art:'nurse',face:'assets/characters/spring-nurse.png',host:'Nurse Amy',goal:'Help each patient where it hurts.'}};
 g.makeWords=function(list,ctx,opts){const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.cfg={warm:2,rush:[0,13,14,15][lv]};this.n=[0,4,5,6][lv];
  return MiniGames.lib.takeWords(list,ctx,{takes:['body'],n:[0,7,8,9][lv],only:w=>!!LINES[w.id]});};
 g.init=function(rt){this.rt=rt;this.pt=null;this.wait=0.4;this.queue=[];this.arrive=1;this.auto={};this.sayT=0;this.amyHop=0;
  for(let i=0;i<3;i++)this.queue.push(this.newcomer());};
 g.newcomer=function(){const pal=pick(CUSTW);return {pal,x:-20,tx:0};};
 g.sp=function(){return Math.max(0.6,this.rt.speed());};
 g.drawHelp=function(c){};
 g.onHear=function(){if(this.pt&&this.pt.said)this.rt.say(this.pt.said,this.rt.dir.slow);};
 g.onHint=function(){if(!this.pt)return;this.rt.hint();this.pt.glow=1.6;};
 /* the spots for this patient: the answer, then the places she mixes up (rt.choices), then the rest of that view; never two that overlap */
 g.spots=function(word){const v=VIEW[word.id]||'front',S=SPOT[v],out=[word.id];
  const fit=id=>S[id]&&out.indexOf(id)<0&&!(id==='mouth'&&out.indexOf('tooth')>=0)&&!(id==='tooth'&&out.indexOf('mouth')>=0)&&out.every(o=>Math.max(Math.abs(S[o][0]-S[id][0]),Math.abs(S[o][1]-S[id][1]))>=25);
  const pref=this.rt.choices(word,8).map(w=>w.id).concat(shuffle(Object.keys(S)));
  for(const id of pref){if(out.length>=this.n)break;if(fit(id))out.push(id);}
  return {view:v,ids:shuffle(out)};};
 g.newPatient=function(t){const w=t.word,sp=this.spots(w),q=this.queue.shift()||this.newcomer();this.queue.push(this.newcomer());
  const pt=Object.assign({},pick(PAT));pt.word=w;pt.view=sp.view;pt.ids=sp.ids;pt.tried={};pt.in=0;pt.out=-1;pt.glow=0;pt.aid=null;
  pt.said=pick(LINES[w.id]);pt.voice=pt.long?'nar':'lee';this.pt=pt;this.auto={};
  const prev=this.rt.voice;this.rt.voice=pt.voice;this.rt.say(pt.said,t.slow||this.rt.dir.slow);this.rt.voice=prev;};
 g.targets=function(){const pt=this.pt;if(!pt||pt.out>=0||pt.in<1||!this.rt.turn||this.rt.turn.done)return [];const S=SPOT[pt.view];
  return pt.ids.map(id=>({id,x:S[id][0]-12,y:S[id][1]-12,w:25,h:25}));};
 g.pick=function(id){const rt=this.rt,pt=this.pt,turn=rt.turn;if(!pt||!turn||turn.done||pt.out>=0)return;const S=SPOT[pt.view],p=S[id];if(!p)return;
  if(id===pt.word.id){pt.aid={kind:AID[id]||'ice',x:p[0],y:p[1]};Sound.pick();rt.fxRight(p[0],p[1]);if(turn.special)rt.fxHearts(p[0],p[1]-8);
   CALL.say(this,pick(['There you go!','All better now.','Good. That should help.']));this.amyHop=0.3;rt.endTurn();pt.out=0.9/this.sp();this.wait=0;}
  else if(!pt.tried[id]){pt.tried[id]=1;rt.fxWrong(p[0],p[1]);if(!turn.missed){rt.markMiss();pt.glow=0;}else Sound.boing();CALL.say(this,'Not there. Listen again.');}};
 g.onTimeUp=function(turn){const pt=this.pt;if(pt){pt.glow=1.6;pt.out=1.6;}CALL.say(this,'It was here. Never mind!',1.6);this.rt.endTurn(turn);};
 g.update=function(dt){const rt=this.rt;if(this.sayT>0)this.sayT-=dt;if(this.amyHop>0)this.amyHop-=dt;
  /* the waiting room: people arrive faster as the round speeds up */
  this.arrive-=dt*this.sp()*0.35;if(this.arrive<=0){this.arrive=1;if(this.queue.length<5)this.queue.push(this.newcomer());}
  this.queue.forEach((q,i)=>{q.tx=14+i*16;q.x+=(q.tx-q.x)*Math.min(1,dt*4);});
  const pt=this.pt;
  if(pt){if(pt.in<1)pt.in=Math.min(1,pt.in+dt*3);if(pt.glow>0)pt.glow-=dt;
   if(pt.out>=0){pt.out-=dt;if(pt.out<0){this.pt=null;this.wait=0.35/this.sp();}}}
  if(!this.pt&&!rt.noMore){this.wait-=dt;if(this.wait<=0){const t=rt.nextTurn();if(t)this.newPatient(t);}}
  if(this.pt&&rt.isAuto()&&this.pt.out<0&&this.pt.in>=1)CALL.auto(rt,this.auto,dt,this.pt.word.id,this.pt.ids,id=>this.pick(id));};
 g.draw=function(c,t){const rt=this.rt,pt=this.pt;if(!pt||pt.in<1)SPOT=painted()?SPOTP:SPOT0; /* switch only between patients */
  /* the clinic: pale tiles, a blue stripe, the red cross, an eye chart, the waiting room door */
  /* the painted clinic (the same room as Amy's lessons): medicine cabinets, the counter, the bed behind the curtain */
  if(!CALL.room(c,'room-clinic')){
  R(c,0,0,W,H,'#eef3f6');for(let y=0;y<H;y+=10)for(let x=0;x<W;x+=10)R(c,x,y,1,10,'#dde6ec');R(c,0,30,W,4,'#4f7cc9');R(c,0,140,W,40,'#dfe8ee');R(c,0,140,W,1,'#c4d0d8');
  frame(c,6,40,22,22,'#fff');R(c,14,44,6,14,'#d2483c');R(c,10,48,14,6,'#d2483c');
  frame(c,240,40,22,30,'#fff');[[251,45,6],[251,52,4],[251,58,3],[251,63,2]].forEach(([x,y,s])=>R(c,x-s/2,y,s,s-1,K));
  frame(c,32,62,46,78,'#c9d6de');R(c,34,64,42,76,'#a9bccb');R(c,70,100,3,4,'#f2c230');}
  else if(pt){/* a soft shadow under the patient */c.globalAlpha=0.2;oval(c,180+Math.round((1-pt.in)*-60),158,32,4,K);c.globalAlpha=1;}
  /* the waiting room queue, by the door */
  /* the waiting room queue and Nurse Amy at the walking sheets' own size (48x64, twice the street's), so beside the
     painted patient they read as people a step further back, not tiny dolls (text check, 18 Dec: the patient was 4x them) */
  this.queue.slice(0,3).forEach((q,i)=>{if(!tall(c,q.x*1.6+6,152+(i%2)*2,q.pal,0,0))person(c,q.x+4,150+(i%2),q.pal,0,false,true)});
  if(!tall(c,284,156,AMY,1,hopY(this.amyHop)))person(c,286,152,AMY,hopY(this.amyHop),true,true);
  if(pt){const slide=Math.round((1-pt.in)*-60+(pt.out>=0&&pt.out<0.5?(0.5-pt.out)*120:0));c.save();c.translate(slide,0);
   if(pt.view==='face'){frame(c,118,34,124,132,'#e6f2ec');R(c,119,35,122,2,'#f6fbf8');}
   if(SPOT===SPOTP&&drawPainted(c,pt)){if(pt.view==='face'&&pt.word.id==='tooth'){/* the sore tooth: an open mouth on the painting */R(c,172,137,16,8,K);R(c,173,138,14,6,'#6a2a2a');R(c,174,138,12,2,'#fff');}}
   else if(pt.view==='face')drawFace(c,pt,pt.word.id==='tooth');else drawBody(c,pt,pt.view==='back',180);
   const S=SPOT[pt.view];
   if(pt.aid)aid(c,pt.aid.kind,pt.aid.x,pt.aid.y);
   else if(rt.state==='play'&&pt.in>=1){pt.ids.forEach(id=>mark(c,S[id][0],S[id][1],t,!!pt.tried[id]));
    if(pt.glow>0){const p=S[pt.word.id];glow(c,p[0]-12,p[1]-12,25,25,t*2);}}
   c.restore();
   /* the patient speaks: beside the head in the body views, over the hair in the close-up */
   if(pt.out<0)CALL.bubble(c,rt,pt.said,pt.word,pt.view==='face'?{}:{right:164,y:40,tail:'right'});}
  CALL.sayDraw(c,this);};
 /* every line this game can say, for the voice list (game/tools/minigame-lines.js) */
 g.allLines=function(){const out=[];for(const id in LINES)LINES[id].forEach(l=>{out.push(['nar',l]);out.push(['lee',l]);});return out;};
 return g;
});
})();
