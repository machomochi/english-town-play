/* EnglishTown mini-game: The Barber's Chair (the barber, with Mr Kwok). January pick, idea 87 (plans/minigame-ideas.md).
   One customer sits in the chair for the whole round. Mr Kwok, busy with his scissors, asks her to help: "Can you wash his
   hair?" She picks the right thing from the tray (the water spray, the brush, the towel or the comb) and does it to the right
   place on the customer. From level 2 he asks for two things at once, and at level 3 three ("First wash his hair, then dry
   it, and then comb it."), and she has to remember them and do them in order: that is what makes it different from the
   clinic (one customer, steps to remember, not a queue).
   Tested words: the place (head, hair, face, back, neck, shoulder; the turn's word, a heart once per request) and "wash"
   (rt.test, when washing is asked for or picked by mistake). Any other wrong tool just bounces: brush, towel and comb are
   carried by the pictures, not tested.
   On the rulebook (plans/minigame-rulebook.md): the runner gives the clock, hearts, speed, levels, taps and keys.
   Levels: 1 one thing at a time, written, 4 places; 2 two things, written in the first half of the round, 5 places;
   3 three things, voice only, 5 places. Words: the body words (takes: body). Lines: allLines() for the voice builder.
   The customer and the shop are code-drawn stand-ins until Francis draws them. Needs minigames.js and callkit.js first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register||!MiniGames.call)return;
const {W,H,K,R,txt,wtxt,frame,glow,rnd,pick,shuffle,person,hopY,Sound}=MiniGames.lib;
const CALL=MiniGames.call;
/* where each place is on the customer (side view, facing the mirror on the left); head and hair share a spot and are never shown together */
const SPOT={hair:[172,40],head:[172,40],face:[146,66],neck:[172,88],shoulder:[200,94],back:[212,124]};
/* the painted shop and customer (18 Dec; Daniel: no code-drawn people or rooms): assets/world/bg-barber.png and
   assets/characters/figure-barber-customer.png (facing right in the picture, turned to face the mirror), drawn 140 high from
   x 119, y 18; the places measured on the painting. The tools are the painted tool-<id>.png. Code drawing is the fallback. */
const SPOTP={hair:[172,30],head:[172,30],face:[158,59],neck:[180,64],shoulder:[189,82],back:[190,105]};
const BIT0={neck:[[170,82],[174,87]],shoulder:[[194,95],[202,98],[197,102]],back:[[208,114],[214,121],[206,127]]};
const BITP={neck:[[176,68],[182,71]],shoulder:[[185,80],[192,84],[188,88]],back:[[186,102],[193,108],[188,113]]};
let BIT=BIT0;
function pics(){const L=MiniGames.lib;return {bg:L.pic('assets/world/bg-barber.png'),man:L.pic('assets/characters/figure-barber-customer.png'),kwok:L.pic('assets/characters/figure-kwok.png')};}
function toolPic(c,id,x,y,w,h){const im=MiniGames.lib.pic('assets/world/tool-'+id+'.png');if(!im)return false;const k=Math.min(w/im.naturalWidth,h/im.naturalHeight),dw=im.naturalWidth*k,dh=im.naturalHeight*k;
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,Math.round(x+(w-dw)/2),Math.round(y+(h-dh)/2),dw,dh);c.imageSmoothingEnabled=false;return true;}
/* every step: what Mr Kwok asks (a phrase to join into a sentence), the place and the tool */
const STEP={
 'wash-hair':{p:'hair',tool:'wash',s:'wash his hair'},'dry-hair':{p:'hair',tool:'towel',s:'dry his hair'},'comb-hair':{p:'hair',tool:'comb',s:'comb his hair'},
 'towel-head':{p:'head',tool:'towel',s:'put a towel on his head'},'wash-face':{p:'face',tool:'wash',s:'wash his face'},'wipe-face':{p:'face',tool:'towel',s:'wipe his face'},
 'brush-neck':{p:'neck',tool:'brush',s:'brush his neck'},'brush-shoulder':{p:'shoulder',tool:'brush',s:'brush his shoulders'},'brush-back':{p:'back',tool:'brush',s:'brush his back'}};
/* the jobs in a real order, as a barber would ask for them */
const ROUTINE={2:[['wash-hair','dry-hair'],['dry-hair','comb-hair'],['towel-head','wipe-face'],['wash-face','wipe-face'],['brush-neck','brush-shoulder'],['brush-shoulder','brush-back'],['comb-hair','brush-neck'],['wash-hair','towel-head']],
 3:[['wash-hair','dry-hair','comb-hair'],['towel-head','wipe-face','brush-neck'],['brush-neck','brush-shoulder','brush-back'],['wash-face','wipe-face','comb-hair'],['comb-hair','brush-neck','brush-shoulder'],['wash-hair','towel-head','wipe-face'],['dry-hair','comb-hair','brush-back'],['wipe-face','brush-neck','brush-back']]};
const cap=s=>s[0].toUpperCase()+s.slice(1);
function line(ids){const s=ids.map(id=>STEP[id].s);if(s.length===1)return 'Can you '+s[0]+', please?';if(s.length===2)return 'First '+s[0]+', then '+s[1]+'.';return 'First '+s[0]+', then '+s[1]+', and then '+s[2]+'.';}
const TOOLS=['wash','brush','towel','comb'];
/* the tools, 12 by 12 (x = the tool's colour, d = dark, w = shine) */
const TOOL={
 wash:["....kkk.....","....kxk.....","...kkxkkk...","...kwwwk.k..","..kwwwwwkk..","..kxxxxxk...","..kxwxxxk...","..kxwxxxk...","..kxxxxxk...","..kxxxxxk...","..kxxxxxk...","..kkkkkkk..."],
 brush:["............","..kkkkkkkk..",".kxxxxxxxxk.",".kxwwxxxxxk.",".kkkkkkkkkk.",".kdkdkdkdkk.",".kdkdkdkdkk.","..k.k.k.k...","............","............","............","............"],
 towel:["............",".kkkkkkkkkk.",".kxxxxxxxxk.",".kwwwwwwwwk.",".kxxxxxxxxk.",".kxxxxxxxxk.",".kwwwwwwwwk.",".kxxxxxxxxk.",".kkkkkkkkkk.","..k.k.k.k...","............","............"],
 comb:["............","............","kkkkkkkkkkkk","kxxxxxxxxxxk","kkkkkkkkkkkk","kxkxkxkxkxkx","kxkxkxkxkxkx","kxkxkxkxkxkx",".k.k.k.k.k.k","............","............","............"]};
const TCOL={wash:['#5aa0d8','#2f6fa8'],brush:['#c08a4e','#5e3a24'],towel:['#f3f5f6','#c8ccd0'],comb:['#d2483c','#8e1c22']};
function tool(c,id,x,y,s){const m=TOOL[id],[a,d]=TCOL[id];s=s||1;m.forEach((row,r)=>{for(let i=0;i<12;i++){const ch=row[i];if(ch==='.')continue;R(c,x+i*s,y+r*s,s,s,ch==='k'?K:ch==='x'?a:ch==='d'?d:ch==='w'?'#ffffff':a);}});}
const KWOK={k:K,h:'#1e1e1e',s:'#e8b88a',p:'#f3f5f6',b:'#3a3a3a',sheet:'office-man'};
const MEN=[{s:'#f0c9a0',h:'#2b2018',c:'#3d6895'},{s:'#e8b88a',h:'#1e1e1e',c:'#2e8b57'},{s:'#d9a77c',h:'#5a3a22',c:'#8a5ab0'},{s:'#f5d2b8',h:'#9a9a9a',c:'#c0504d'}];
function oval(c,cx,cy,rx,ry,col){for(let y=-ry;y<=ry;y++){const w=Math.round(rx*Math.sqrt(Math.max(0,1-(y*y)/(ry*ry))));if(w>0)R(c,cx-w,cy+y,w*2,1,col);}}
function mark(c,x,y,t,tried){const a=tried?0.35:0.75+0.25*Math.sin(t*5);c.globalAlpha=a;oval(c,x,y,7,7,K);oval(c,x,y,6,6,tried?'#bbb':'#fff');R(c,x-3,y,7,1,tried?'#888':'#2f6cb8');R(c,x,y-3,1,7,tried?'#888':'#2f6cb8');c.globalAlpha=1;}

MiniGames.titles.barber="The Barber's Chair";
MiniGames.register('barber',function(){
 const g={voice:'kwok',rulebook:true,controls:'tap',clock:[0,14,20,26],cfg:{warm:2,rush:6},minWords:4,maxWords:6,title:"THE BARBER'S CHAIR",hintKey:true,
  card:{host:'Mr Kwok',goal:'Do what Mr Kwok asks, in the right order.'}};
 g.makeWords=function(list,ctx,opts){const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.n=[0,4,5,5][lv];this.cfg={warm:lv===1?2:1,rush:[0,6,5,4][lv]};
  return MiniGames.lib.takeWords(list,ctx,{takes:['body'],n:6,only:w=>!!SPOT[w.id]});};
 g.init=function(rt){this.rt=rt;this.man=Object.assign({},pick(MEN));this.job=null;this.sel=null;this.fx=null;this.wait=0.6;this.auto={};this.kwokHop=0;this.sayT=0;
  this.wet=0;this.towel=0;this.bits={neck:1,shoulder:1,back:1};this.snip=0;};
 g.drawHelp=function(){};
 g.onHear=function(){if(this.job)this.rt.say(this.job.said,this.rt.dir.slow);};
 g.onHint=function(){if(!this.job)return;this.rt.hint();this.job.glow=1.8;};
 /* a request for this turn's place: one step at level 1, a routine of 2 or 3 at the higher levels with the turn's place in it */
 g.newJob=function(t){const id=t.word.id,n=this.level;let ids;
  if(n===1){const c=Object.keys(STEP).filter(k=>STEP[k].p===id);ids=[pick(c.length?c:Object.keys(STEP))];}
  else{const rs=ROUTINE[n].filter(r=>r.some(k=>STEP[k].p===id));ids=pick(rs.length?rs:ROUTINE[n]).slice();}
  /* the places shown: every place in the routine, then others (never head and hair together) up to this.n */
  const need=[...new Set(ids.map(k=>STEP[k].p))],out=need.slice();
  const ok=p=>out.indexOf(p)<0&&!(p==='head'&&out.indexOf('hair')>=0)&&!(p==='hair'&&out.indexOf('head')>=0);
  for(const p of shuffle(Object.keys(SPOT)))if(out.length<this.n&&ok(p))out.push(p);
  this.job={ids,k:0,said:line(ids),spots:shuffle(out),tried:{},glow:0,word:t.word,missed:false};this.sel=null;this.auto={};
  this.rt.say(this.job.said,t.slow||this.rt.dir.slow);};
 g.step=function(){return this.job&&STEP[this.job.ids[this.job.k]];};
 g.targets=function(){const j=this.job,rt=this.rt;if(!j||!rt.turn||rt.turn.done||j.done)return [];
  const out=TOOLS.map((id,i)=>({id:'t-'+id,x:104+i*30,y:140,w:28,h:26}));
  j.spots.forEach(p=>out.push({id:p,x:SPOT[p][0]-12,y:SPOT[p][1]-12,w:25,h:25}));return out;};
 g.pick=function(id){const rt=this.rt,j=this.job,turn=rt.turn;if(!j||!turn||turn.done||j.done)return;const st=this.step();
  if(String(id).startsWith('t-')){const tl=id.slice(2);this.sel=tl;Sound.pick();
   /* "wash" is a tested word: picking the spray when he asked for something else, or anything else when he said wash */
   if(tl==='wash'||st.tool==='wash'){if(tl!==st.tool){rt.test('wash',false);rt.fxWrong(118+TOOLS.indexOf(tl)*30,152);if(!turn.missed)rt.markMiss();CALL.say(this,'Not that one. Listen again.');this.sel=null;}else rt.test('wash',true);}
   return;}
  const p=SPOT[id];if(!p)return;
  if(!this.sel){CALL.say(this,'Pick something from the tray first.');Sound.boing&&Sound.boing();return;}
  if(id!==st.p&&!(st.p==='head'&&id==='hair')&&!(st.p==='hair'&&id==='head')){
   if(!j.tried[id]){j.tried[id]=1;rt.fxWrong(p[0],p[1]);if(!turn.missed)rt.markMiss();else Sound.boing&&Sound.boing();CALL.say(this,'Not there. Listen again.');}return;}
  if(this.sel!==st.tool){Sound.boing&&Sound.boing();CALL.say(this,'Hmm, not with that.');return;}
  /* right: do it */
  rt.test(st.p,true);rt.fxRight(p[0],p[1]);this.fx={tool:st.tool,x:p[0],y:p[1],t:0.8};this.apply(j.ids[j.k]);this.sel=null;j.k++;j.tried={};
  if(j.k>=j.ids.length){j.done=true;this.kwokHop=0.3;CALL.say(this,pick(['Perfect, thank you!','Great job!','Lovely. Thank you!']));rt.endTurn();this.wait=1.1/Math.max(0.6,rt.speed());}};
 g.apply=function(k){if(k==='wash-hair')this.wet=1;if(k==='dry-hair'||k==='towel-head')this.wet=0;if(k==='towel-head')this.towel=1.5;
  if(k==='brush-neck')this.bits.neck=0;if(k==='brush-shoulder')this.bits.shoulder=0;if(k==='brush-back')this.bits.back=0;};
 g.onTimeUp=function(turn){const j=this.job;if(j){j.glow=1.6;j.done=true;}CALL.say(this,"Never mind, I'll do it.",1.6);this.rt.endTurn(turn);this.wait=1.6;};
 g.update=function(dt){const rt=this.rt;if(this.sayT>0)this.sayT-=dt;if(this.kwokHop>0)this.kwokHop-=dt;if(this.fx&&(this.fx.t-=dt)<=0)this.fx=null;if(this.towel>0)this.towel-=dt;
  this.snip+=dt;if(this.snip>2.5){this.snip=0;Object.keys(this.bits).forEach(k=>{if(Math.random()<0.4)this.bits[k]=1;});}  /* he keeps cutting: hair falls again */
  const j=this.job;if(j&&j.glow>0)j.glow-=dt;
  if((!j||j.done)&&!rt.noMore){this.wait-=dt;if(this.wait<=0){this.job=null;const t=rt.nextTurn();if(t)this.newJob(t);}}
  /* self-play: the tool, then the place (in a sloppy check run, sometimes a wrong place) */
  if(j&&!j.done&&rt.isAuto()){const st=this.step();if(this.sel!==st.tool)CALL.auto(rt,this.auto,dt,'t-'+st.tool,['t-'+st.tool],id=>this.pick(id));
   else CALL.auto(rt,this.auto,dt,st.p,j.spots,id=>this.pick(id));}};
 g.draw=function(c,t){const rt=this.rt,j=this.job,m=this.man;
  const P=pics();if(P.bg&&P.man&&BIT!==BITP&&!(j&&!j.done)){Object.assign(SPOT,SPOTP);BIT=BITP;}
  if(BIT===BITP&&P.bg&&P.man){c.imageSmoothingEnabled=false;c.drawImage(P.bg,0,0,W,H);
   c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.translate(119+97,18);c.scale(-1,1);c.drawImage(P.man,0,0,97,140);c.restore();c.imageSmoothingEnabled=false;
   if(this.wet){[[160,22],[172,18],[184,26],[188,40],[156,34]].forEach(([x,y])=>R(c,x,y+Math.round(Math.sin(t*4+x)),2,3,'#9fd3f0'));}
   if(this.towel>0){R(c,149,16,44,13,K);R(c,150,17,42,11,'#f3f5f6');R(c,150,22,42,1,'#c8ccd0');R(c,189,26,5,14,K);R(c,190,27,3,12,'#f3f5f6');}}
  else{
  /* the barber's: striped wallpaper, a big mirror, the counter, a barber pole, the tiled floor */
  R(c,0,0,W,H,'#e9e2cf');for(let x=0;x<W;x+=12)R(c,x,0,5,120,'#e0d6bd');
  if(!CALL.tile(c,'floor-tile',0,120,W,60)){R(c,0,120,W,60,'#cfc4ac');for(let x=0;x<W;x+=16)for(let y=120;y<H;y+=16)R(c,x+((y/16)%2)*8,y,8,8,'#bfb39a');}
  R(c,0,96,W,24,'#2f5a4a');R(c,0,96,W,2,'#1f3e33');for(let x=4;x<W;x+=24)R(c,x,101,18,15,'#3a6a58');R(c,0,118,W,3,'#1f3e33');
  /* on the wall: a clock, a picture, a plant by the pole (the game's own props) */
  CALL.prop(c,'clock',128,36);CALL.prop(c,'picture',252,46);CALL.prop(c,'plant-tall',292,124);
  /* the big mirror in a gold frame, with the room in it */
  frame(c,14,16,86,80,'#b8d4e0','#b08a3e');R(c,15,17,84,1,'#f2d27a');R(c,15,17,1,78,'#f2d27a');R(c,22,24,20,30,'#d6e8f0');R(c,26,22,4,40,'#e8f4f8');R(c,16,72,82,22,'#a9c6d2');R(c,70,30,22,14,'#c4dce6');
  R(c,8,96,98,8,'#8a5a32');R(c,10,104,94,16,'#a8743e');[[20,90,'#5aa0d8'],[34,88,'#e8bc42'],[48,91,'#c0504d']].forEach(([x,y,cl])=>{R(c,x,y,7,7,K);R(c,x+1,y+1,5,5,cl);});
  R(c,300,10,10,50,K);for(let i=0;i<6;i++)R(c,301,11+((i*8+Math.floor(t*12))%48),8,4,i%2?'#d2483c':'#2f6cb8');
  /* the chair: its tall back behind him, the seat, the pump */
  R(c,186,136,10,14,'#6a6a72');R(c,168,148,46,6,'#4a4a52');R(c,204,80,30,58,K);R(c,205,81,28,56,'#8e1c22');R(c,207,83,4,52,'#a83a3a');R(c,156,128,62,10,K);R(c,157,129,60,8,'#8e1c22');
  /* the customer under his cape, facing the mirror: the cape slopes from his neck to his shoulder and back */
  for(let y=90;y<=134;y++){const k=Math.min(1,(y-90)/16),l=Math.round(166-k*14),r=Math.round(182+Math.min(1,(y-90)/10)*40);R(c,l-1,y,r-l+2,1,K);R(c,l,y,r-l,1,y<92?K:m.c);}
  R(c,150,134,74,1,K);R(c,170,100,1,30,'#00000022');
  /* the cape's pinstripes and folds, the paper collar at his neck */
  for(let x=172;x<218;x+=8)R(c,x,98+Math.round((x-172)/6),1,134-98-Math.round((x-172)/6),'rgba(255,255,255,0.18)');
  R(c,190,104,2,28,'rgba(0,0,0,0.16)');R(c,206,110,2,22,'rgba(0,0,0,0.16)');R(c,162,88,20,4,K);R(c,163,89,18,2,'#f3f5f6');
  /* neck, head, ear, face looking left */
  R(c,163,76,16,16,K);R(c,164,76,14,16,m.s);
  oval(c,168,58,18,21,K);oval(c,168,58,17,20,m.s);R(c,149,58,3,5,K);R(c,150,59,2,3,m.s);
  /* the back of his head in shade (the light is behind her, by the mirror) */
  for(let y=-18;y<=18;y++){const w=Math.round(17*Math.sqrt(Math.max(0,1-(y*y)/(20*20))));if(w>4)R(c,168+w-5,58+y,5,1,'#00000018');}
  R(c,164,76,4,16,'#00000014');
  const hc=this.wet?'#1a1410':m.h;
  for(let y=-20;y<=-7;y++){const w=Math.round(17*Math.sqrt(Math.max(0,1-(y*y)/(20*20))));R(c,168-w,58+y,w*2,1,hc);}
  for(let y=-7;y<=10;y++){const w=Math.round(17*Math.sqrt(Math.max(0,1-(y*y)/(20*20))));R(c,172,58+y,168+w-172,1,hc);}
  R(c,153,51,4,6,hc);if(!this.wet){R(c,160,41,10,2,'rgba(255,255,255,0.22)');R(c,157,44,5,2,'rgba(255,255,255,0.22)');}
  if(this.wet){[[156,40],[170,37],[182,46],[184,60]].forEach(([x,y])=>R(c,x,y+Math.round(Math.sin(t*4+x)),2,3,'#9fd3f0'));}
  oval(c,175,60,4,5,K);oval(c,175,60,3,4,m.s);R(c,155,56,3,3,K);R(c,156,56,1,1,'#fff');R(c,155,71,6,1,'#a8484a');R(c,152,66,3,2,'#d9a080');
  if(this.towel>0){R(c,151,34,36,11,K);R(c,152,35,34,9,'#f3f5f6');R(c,152,39,34,1,'#c8ccd0');R(c,184,42,4,12,K);R(c,185,43,2,10,'#f3f5f6');}
  }
  /* hair clippings where he has been cutting */
  const bit=(x,y)=>{R(c,x,y,3,1,BIT===BITP?'#1e1a1e':m.h);R(c,x+1,y+1,2,1,BIT===BITP?'#1e1a1e':m.h);};
  for(const k of ['neck','shoulder','back'])if(this.bits[k])BIT[k].forEach(([x,y])=>bit(x,y));
  /* Mr Kwok with his scissors */
  /* in the painted shop he is his painted figure, the customer's size (text check, 18 Dec: the customer was 4x him) */
  const kw=BIT===BITP&&P.kwok&&P.kwok.complete&&P.kwok.naturalWidth?P.kwok:null;
  if(kw){const kh=150,kwW=Math.round(kh*kw.naturalWidth/kw.naturalHeight);c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(kw,268-kwW/2,174-kh-hopY(this.kwokHop),kwW,kh);c.restore();c.imageSmoothingEnabled=false;}
  else{person(c,252,150,KWOK,hopY(this.kwokHop),true,true);const sn=Math.sin(t*10)>0?1:0;R(c,236,128,7,1,'#aab');R(c,236,130-sn,7,1,'#aab');R(c,243,127,3,4,K);}
  /* the tray: the tools she can pick */
  frame(c,100,136,126,32,'#8a5a32','#5e3a24');TOOLS.forEach((id,i)=>{const x=104+i*30,on=this.sel===id;frame(c,x,140,28,26,on?'#ffe9a8':'#f4ecd8');if(!toolPic(c,id,x+2,142,24,22))tool(c,id,x+2,141,2);
   if(j&&j.glow>0&&this.step()&&this.step().tool===id)glow(c,x,140,28,26,t*2);});
  if(this.fx){const f=this.fx,fx=f.x-6+Math.round(Math.sin(f.t*20)*3);if(!toolPic(c,f.tool,fx-2,f.y-18,16,16))tool(c,f.tool,fx,f.y-14,1);}
  /* the places, the hint glow, how many things he asked for (done ones ticked) */
  if(j&&!j.done&&rt.state==='play'){j.spots.forEach(p=>mark(c,SPOT[p][0],SPOT[p][1],t,!!j.tried[p]));
   if(j.glow>0&&this.step()){const p=SPOT[this.step().p];glow(c,p[0]-12,p[1]-12,25,25,t*2);}}
  if(j&&j.ids.length>1){for(let i=0;i<j.ids.length;i++){const x=236+i*22,y=74;frame(c,x,y,18,16,i<j.k?'#bfe8c8':'#fdf8ec');txt(c,i<j.k?'':String(i+1),x+9,y+8,K,10);if(i<j.k){R(c,x+4,y+8,3,2,'#1f7a6c');R(c,x+6,y+9,2,2,'#1f7a6c');R(c,x+8,y+5,2,5,'#1f7a6c');R(c,x+10,y+4,2,2,'#1f7a6c');}}}
  if(j&&!j.done)this.bubble(c,j.said);
  CALL.sayDraw(c,this);};
 /* Mr Kwok's request, over the mirror: written while rt.written() says so (wrapped to fit), otherwise the listen icon */
 g.bubble=function(c,said){const rt=this.rt,turn=rt.turn;if(!turn)return;const L=MiniGames.lib;
  if(rt.written(turn)){const ls=[];let cur='';said.split(' ').forEach(w=>{const tt=cur?cur+' '+w:w;if(L.txtW(c,tt,9,true)>118&&cur){ls.push(cur);cur=w;}else cur=tt;});if(cur)ls.push(cur);
   frame(c,4,34,130,ls.length*11+8,'#fff');ls.forEach((l,i)=>wtxt(c,l,69,40+i*11,K,9));rt.bubbles.text=(rt.bubbles.text|0)+1;}
  else{frame(c,4,34,36,20,'#fff');L.listenIcon(c,12,35,rt.speaking>0,rt.t);rt.bubbles.listen=(rt.bubbles.listen|0)+1;}};
 /* every line this game can say, for the voice list (game/tools/minigame-lines.js) */
 g.allLines=function(){const out=[];Object.keys(STEP).forEach(k=>out.push(['kwok',line([k])]));[2,3].forEach(n=>ROUTINE[n].forEach(r=>out.push(['kwok',line(r)])));return out;};
 return g;
});
})();
