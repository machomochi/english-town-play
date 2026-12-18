/* EnglishTown mini-game: Paper Round (Old Street, the paper round job).
   Grandpa Lau's newsstand gives her one letter at a time: "This one is for the bank."
   She crosses the busy street, finds the right door on the far side and posts it (E), then comes back for the next.
   The safe way is the crossing: cars stop on the green man. Walking out between cars is faster, but a car
   that bumps her sends her back to the kerb: that is a slip of the hand, so it costs time and the coin, never a heart.
   Posting at the wrong door is an English mistake and costs a heart (once per letter).
   On the rulebook (plans/minigame-rulebook.md): the runner gives the clock, hearts, speed, levels and coins; traffic speeds up with rt.speed().
   Levels: 1 the letter is written and the door signs show pictures (4 doors); 2 the letter is written in the first half of
   the round only, signs show pictures (5 doors); 3 Grandpa only says it and the signs show words (5 doors). Never like with like.
   Places come from the curriculum (takes: place). Needs minigames.js loaded first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register)return;
const {W,H,K,R,txt,wtxt,txtW,frame,glow,rnd,pick,shuffle,drawIcon,person,hopY,heart,keycap,Sound,PAL,CUST,listenIcon,moveToward,Px}=MiniGames.lib;
const TOP=58,LANE=20,NL=4,BOT=TOP+LANE*NL; /* road from y 58 to 138 */
const CX0=40,CX1=64;                         /* the zebra crossing */
const NX=168; /* the newsstand on her side */
const LAU={k:K,h:'#d9d9d9',s:'#e8c4a0',p:'#6b4a8a',b:'#3d3d3d',sheet:'passer-lee'};
const BCOL=[['#f2e6c8','#3d6895'],['#fbeed6','#ce2e32'],['#e6eef6','#2f8f73'],['#f6e2c6','#8a4a32'],['#efe3d0','#5e3a24']];

MiniGames.titles.crossing='Paper Round';
/* places with no door to post a letter through ("Can you take this to the road?" makes no sense): never on a letter */
const NOMAIL={home:1,street:1,road:1,bridge:1,park:1,sea:1,beach:1};
MiniGames.register('crossing',function(){
 const g={voice:'lau',rulebook:true,clock:[0,26,24,22],cfg:{warm:1,rush:4},minWords:3,maxWords:5,title:'PAPER ROUND',card:{host:'Grandpa Lau',goal:'Cross safely. Post each letter.'}};
 g.makeWords=function(list,ctx,opts){
  const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.cfg={warm:1,rush:[0,4,4,5][lv]};
  /* level 3 signs show the word, so it has to fit over a door at a readable size */
  return MiniGames.lib.takeWords(list,ctx,{takes:['place'],n:lv===1?4:5,only:w=>String(w.t).length<=7&&!NOMAIL[w.id]});};
 g.init=function(rt){this.rt=rt;const n=rt.words.length,span=184/n;
  this.bw=Math.min(52,Math.floor(span)-2);this.doors=shuffle(rt.words).map((w,i)=>({w,x:Math.round(72+span*(i+0.5)),col:BCOL[i%BCOL.length],shake:0,ok:0}));
  this.p={x:NX,y:162,hop:0,step:0,face:1,safe:0};this.letter=null;this.cars=[];this.spawn=[0.2,0.9,0.5,1.3];
  this.light={green:false,t:2.5};this.say='';this.sayT=0;this.lauHop=0;this.wait=0.4;this.auto={};
  /* the street already has traffic when she arrives */
  for(let i=0;i<NL;i++)for(let k=0;k<3;k++){const v=this.car(i,Math.random()*W);if(!this.cars.some(o=>o.lane===i&&Math.abs(o.x-v.x)<v.w+30))this.cars.push(v);}};
 g.lanes=[{dir:-1,sp:46},{dir:-1,sp:58},{dir:1,sp:52},{dir:1,sp:40}];
 g.car=function(lane,x){const L=this.lanes[lane],kind=pick(lane===3?['car','taxi','car']:lane===1?['minibus','car','taxi']:['car','taxi','car','minibus']),
  w=kind==='minibus'?36:kind==='bike'?14:26,col=kind==='taxi'?'#d2342c':kind==='minibus'?'#f3efe2':pick(['#3d6895','#f3f5f6','#2b2b2b','#3f8a52','#e8bc42','#7a7f88']);
  return {lane,kind,w,col,x:x!=null?x:(L.dir>0?-w-2:W+2),v:L.sp*rnd(0.9,1.1),cur:0};};
 g.drawHelp=function(c,t){const w=this.rt.words[0];frame(c,96,62,40,26,'#fdf8ec');R(c,98,64,36,2,'#d2483c');drawIcon(c,w,110,68,1);
  txt(c,'→',150,76,K,11);R(c,166,62,26,24,K);R(c,167,63,24,23,'#efe3d0');R(c,174,72,10,14,K);R(c,175,73,8,13,'#8a5a32');keycap(c,198,70,'E',false,false,t);
  for(let i=0;i<4;i++)R(c,100+i*6,94,4,10,i%2?'#fff':K);R(c,96,94,30,1,K);R(c,96,104,30,1,K);};
 g.begin=function(){this.wait=0.2;};
 g.lineFor=function(w){return pick(['This one is for the '+w.t+'.','Can you take this to the '+w.t+'?','This letter goes to the '+w.t+'.']);};
 g.onHear=function(){if(this.letter)this.rt.say(this.letter.said,this.rt.dir.slow);};
 g.talk=function(s,t){this.say=s;this.sayT=t||1.6;};
 g.give=function(t){this.letter={word:t.word,said:this.lineFor(t.word)};this.lauHop=0.3;this.rt.say(this.letter.said,t.slow||this.rt.dir.slow);};
 /* time up: the right door lights up for a moment, and she brings the letter back */
 g.onTimeUp=function(turn){const l=this.letter;if(l)this.showDoor={id:l.word.id,t:1.8};this.talk("I'll take it later, then.",2);this.rt.endTurn(turn);this.letter=null;};
 g.doorAt=function(){const p=this.p;if(p.y>TOP)return null;return this.doors.find(d=>Math.abs(d.x-p.x)<14)||null;};
 g.onAct=function(){const rt=this.rt,l=this.letter;if(!l)return;const d=this.doorAt();if(!d)return;
  if(d.w.id===l.word.id){d.ok=0.8;this.p.hop=0.3;rt.fxRight(d.x,TOP-20);if(rt.turn.special)rt.fxHearts(d.x,TOP-30);this.talk(pick(['Thank you!','Thanks, dear!','Oh, lovely. Thank you!']));rt.endTurn();this.letter=null;}
  else{d.shake=0.4;rt.fxWrong(d.x,TOP-20);rt.markMiss();l.hint=2.5;this.talk("Sorry, that's not for us.",1.8);rt.say(this.say);}};
 g.hit=function(){const rt=this.rt,p=this.p;Sound.honk();rt.shake(0.3);rt.fxWrong(p.x,p.y-20);this.talk('Careful! Use the crossing.',2);
  if(this.letter)rt.slip(); /* a slip of the hand: time and the coin, never a heart (rulebook 4) */
  p.y=p.y<(TOP+BOT)/2?TOP-6:162;p.safe=1.4;};
 g.update=function(dt){
  const rt=this.rt,p=this.p,lv=this.level,sp=rt.speed();
  if(p.hop>0)p.hop-=dt;if(p.safe>0)p.safe-=dt;if(this.sayT>0)this.sayT-=dt;if(this.lauHop>0)this.lauHop-=dt;
  for(const d of this.doors){if(d.shake>0)d.shake-=dt;if(d.ok>0)d.ok-=dt;}
  /* the crossing light: green man for her, then red man (cars go) */
  const L=this.light;L.t-=dt;if(L.t<=0){L.green=!L.green;L.t=L.green?3.6:4.4/Math.min(1.4,sp);}
  /* traffic: cars keep their gap and stop at the crossing on the green man, or when she is on it */
  const onX=p.x>CX0-6&&p.x<CX1+6&&p.y>TOP&&p.y<BOT+10;
  for(let i=0;i<NL;i++){const ln=this.lanes[i],cs=this.cars.filter(v=>v.lane===i).sort((a,b)=>ln.dir>0?b.x-a.x:a.x-b.x);
   cs.forEach((v,k)=>{let want=v.v*sp;const front=ln.dir>0?v.x+v.w:v.x;
    const stopLine=ln.dir>0?CX0-3:CX1+3,before=ln.dir>0?front<=stopLine+1&&front>stopLine-34:front>=stopLine-1&&front<stopLine+34;
    const must=(L.green||onX)&&before;if(must)want=Math.min(want,Math.max(0,(Math.abs(stopLine-front)-1)*3));
    const ah=cs[k-1];if(ah){const gap=ln.dir>0?ah.x-(v.x+v.w):v.x-(ah.x+ah.w);if(gap<26)want=Math.min(want,Math.max(0,(gap-8)*3));}
    v.cur+=(want-v.cur)*Math.min(1,dt*6);if(want<v.cur)v.cur=Math.max(want,v.cur-dt*400);v.x+=ln.dir*v.cur*dt;
    if(must){if(ln.dir>0&&v.x+v.w>stopLine)v.x=stopLine-v.w;if(ln.dir<0&&v.x<stopLine)v.x=stopLine;}});
   this.spawn[i]-=dt*sp;if(this.spawn[i]<=0){this.spawn[i]=rnd(1.2,2.6)/(1+0.15*(lv-1));const v=this.car(i);if(!cs.some(o=>Math.abs(o.x-v.x)<v.w+34))this.cars.push(v);}}
  this.cars=this.cars.filter(v=>v.x>-60&&v.x<W+60);
  /* the letter's clock is the runner's (onTimeUp below) */
  const l=this.letter;if(l&&l.hint>0)l.hint-=dt;if(this.showDoor&&(this.showDoor.t-=dt)<=0)this.showDoor=null;
  /* a new letter when she is back at the newsstand */
  if(!this.letter&&p.y>140&&Math.abs(p.x-NX)<24){this.wait-=dt;if(this.wait<=0){const t=rt.nextTurn();if(t)this.give(t);this.wait=0.4;}}
  /* moving */
  let dx=0,dy=0;
  if(rt.isAuto())[dx,dy]=this.autopilot(dt);
  else{dx=(rt.held('right')?1:0)-(rt.held('left')?1:0);dy=(rt.held('down')?1:0)-(rt.held('up')?1:0);}
  if(dx&&dy){dx*=0.707;dy*=0.707;}const v=(rt.turn&&rt.turn.demo?62:72)*dt;
  p.x=Math.max(8,Math.min(312,p.x+dx*v));p.y=Math.max(TOP-8,Math.min(174,p.y+dy*v));if(dx)p.face=dx<0?-1:1;if(dx||dy)p.step+=dt*8;
  /* cars */
  if(p.safe<=0&&p.y>TOP+2&&p.y<BOT+12)for(const c of this.cars){const ly=TOP+LANE*c.lane+LANE/2,hh=c.kind==='minibus'?8:6;
   if(p.x+5>c.x&&p.x-5<c.x+c.w&&p.y>ly-hh&&p.y-8<ly+hh){this.hit();break;}}
 };
 /* the careful player: walk to the crossing, wait for the green man, cross, walk to the door */
 g.clear=function(){const L=this.light;return L.green&&L.t<3.0&&L.t>1.5&&!this.cars.some(v=>v.x+v.w>CX0-2&&v.x<CX1+2);};
 g.autopilot=function(dt){const rt=this.rt,p=this.p,l=this.letter,A=this.auto;
  const go=(x,y)=>{const ddx=x-p.x,ddy=y-p.y;return[Math.abs(ddx)>2?Math.sign(ddx):0,Math.abs(ddy)>2?Math.sign(ddy):0]};
  if(A.pause>0){A.pause-=dt;return[0,0];}
  const top=p.y<TOP+2,bottom=p.y>BOT+4,midX=(CX0+CX1)/2;
  if(l){let d=A.door&&A.word===l.word.id?A.door:null;
   if(!d){A.word=l.word.id;d=(rt.auto&&rt.err&&!rt.turn.missed&&Math.random()<rt.err)?pick(this.doors.filter(x=>x.w.id!==l.word.id)):this.doors.find(x=>x.w.id===l.word.id);A.door=d;}
   if(top){const m=go(d.x,TOP-4);if(!m[0]&&!m[1]){A.door=null;A.pause=0.3;this.onAct();}return m;}
   if(bottom&&Math.abs(p.x-midX)>2)return go(midX,BOT+12);
   if(bottom&&!this.clear())return[0,0];
   return go(midX,TOP-4);}
  if(bottom)return go(NX,162);
  if(top&&Math.abs(p.x-midX)>2)return go(midX,TOP-4);
  if(top&&!this.clear())return[0,0];
  return go(midX,BOT+12);};
 /* painted vehicles (Daniel, 18 Dec: no code-drawn cars): the word cards' car, taxi and bike at their own size (24 = 48 pixels of
    the 640x360 picture) and the painted red minibus, turned to face the way the lane goes; the code-drawn shapes stay as the fallback */
 const VPIC={car:'assets/cards/card-car.png',taxi:'assets/cards/card-taxi.png',minibus:'assets/world/prop-bus.png'};
 /* cars in several colours: the blue card turned round the colour wheel (canvas filter; where a browser has no filter they stay blue) */
 const HUES=[0,0,150,200,250,320],tintCache={};
 function carPic(im,h){if(!h)return im;if(tintCache[h])return tintCache[h];const cv=document.createElement('canvas');cv.width=cv.height=48;const x=cv.getContext('2d');
  if(!('filter' in x))return tintCache[h]=im;x.filter='hue-rotate('+h+'deg)';x.imageSmoothingEnabled=false;x.drawImage(im,0,0,48,48);return tintCache[h]=cv;}
 function vehiclePic(c,v,x,y,dir){let im=MiniGames.lib.pic(VPIC[v.kind]);if(!im)return false;
  if(v.kind==='car'){if(v.hue===undefined)v.hue=pick(HUES);im=carPic(im,v.hue);}
  const mb=v.kind==='minibus',w=mb?v.w+2:24,h=mb?Math.round(w*im.naturalHeight/im.naturalWidth):24,top=mb?y+6-h:y-17,left=mb?x-1:x+Math.round((v.w-24)/2);
  /* the card pictures face right; the minibus faces left */
  const flip=mb?dir>0:dir<0;c.save();c.imageSmoothingEnabled=mb;c.imageSmoothingQuality='high';
  if(flip){c.translate(left+w,top);c.scale(-1,1);c.drawImage(im,0,0,w,h);}else c.drawImage(im,left,top,w,h);c.restore();return true;}
 function vehicle(c,v){const y=TOP+LANE*v.lane+LANE/2,x=Math.round(v.x),dir=g.lanes[v.lane].dir;
  if(vehiclePic(c,v,x,y,dir))return;
  if(v.kind==='bike'){R(c,x+1,y+1,4,4,K);R(c,x+9,y+1,4,4,K);R(c,x+3,y-1,8,2,'#7a7f88');R(c,x+5,y-9,5,8,K);R(c,x+6,y-8,3,6,'#3d6895');R(c,x+6,y-12,4,4,'#f0c9a0');return;}
  const h=v.kind==='minibus'?16:12,top=y-h+5;
  R(c,x,top,v.w,h,K);R(c,x+1,top+1,v.w-2,h-2,v.col);
  if(v.kind==='minibus'){R(c,x+1,top+9,v.w-2,2,'#2f8f73');R(c,x+1,top+1,v.w-2,1,'#c8443a');for(let i=0;i<4;i++)R(c,x+4+i*8,top+3,6,5,'#9ad0ec');}
  else{R(c,x+6,top-3,v.w-12,4,K);R(c,x+7,top-2,v.w-14,3,'#9ad0ec');if(v.kind==='taxi'){R(c,x+v.w/2-3,top-5,6,2,'#f3efe2');R(c,x+1,top+5,v.w-2,1,'#f3efe2');}}
  R(c,x+3,y+3,6,4,K);R(c,x+v.w-9,y+3,6,4,K);R(c,dir>0?x+v.w-2:x,top+4,2,2,'#ffd43b');}
 g.draw=function(c,t){
  const rt=this.rt,p=this.p,l=this.letter,lv=this.level,turn=rt.turn;
  /* the far side: shop fronts with their doors and signs */
  /* Francis-style painting (shop row, road with its lane dashes, near pavement, planters); the code scene is the fallback */
  const painted=MiniGames.lib.paint(c,'assets/world/bg-crossing.png');
  if(!painted)R(c,0,0,W,TOP-10,'#d9cfbd');
  const bw=this.bw;for(const d of this.doors){const bx=d.x-bw/2+(d.shake>0?(Math.floor(d.shake*30)%2?1:-1):0);if(!painted){R(c,bx,2,bw,TOP-12,K);R(c,bx+1,3,bw-2,TOP-14,d.col[0]);R(c,bx+1,3,bw-2,3,d.col[1]);
   R(c,bx+3,9,8,8,K);R(c,bx+4,10,6,6,'#9ad0ec');R(c,bx+bw-11,9,8,8,K);R(c,bx+bw-10,10,6,6,'#9ad0ec');}
   /* the door under its sign; both sit below the clock, the caption and the counter (rulebook 11) */
   R(c,d.x-6,TOP-13,12,12,K);R(c,d.x-5,TOP-12,10,11,d.ok>0?'#ffd43b':'#8a5a32');R(c,d.x+2,TOP-7,2,2,'#ffd43b');
   /* the sign: a picture at levels 1 and 2 (the letter is written), the word at level 3 (Grandpa only says it) */
   const words=lv>=3,sy=TOP-28,sw=words?Math.ceil(txtW(c,d.w.t,9,true))+6:16,sh=words?13:15;
   frame(c,d.x-sw/2,sy,sw,sh,'#fdf8ec');if(words)wtxt(c,d.w.t,d.x,sy+6.5,K,9);else drawIcon(c,d.w,d.x-6,sy+1.5,1);
   if((l&&l.hint>0&&d.w.id===l.word.id)||(this.showDoor&&this.showDoor.id===d.w.id))glow(c,d.x-sw/2,sy,sw,sh,t);}
  if(!painted){R(c,0,TOP-10,W,10,'#e8dcc0');for(let x=0;x<W;x+=16)R(c,x,TOP-10,1,10,'#d4c6a6');R(c,0,TOP-1,W,1,K);}
  /* the road, lane lines and the crossing */
  if(!painted){R(c,0,TOP,W,BOT-TOP,'#5f6470');for(let i=1;i<NL;i++){const y=TOP+LANE*i;if(i===2){R(c,0,y-1,W,1,'#f2c230');R(c,0,y+1,W,1,'#f2c230');}else for(let x=0;x<W;x+=20)R(c,x,y,10,1,'#d9dce0');}}
  else R(c,CX0-2,TOP+2,CX1-CX0+4,BOT-TOP-4,'#635a57'); /* clear the painted dashes under the zebra */
  for(let y=TOP+2;y<BOT-2;y+=6)R(c,CX0,y,CX1-CX0,3,'#f3f5f6');
  for(const v of this.cars)vehicle(c,v);
  /* her side: the pavement, Grandpa Lau's newsstand and the crossing light */
  if(!painted){R(c,0,BOT,W,H-BOT,'#e8dcc0');for(let x=0;x<W;x+=16)R(c,x,BOT,1,H-BOT,'#d4c6a6');R(c,0,BOT,W,1,K);}
  const nx=NX-40,stall=MiniGames.lib.pic('assets/world/prop-stall-news.png');if(stall){c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(stall,nx+2,BOT+30-34,31,34);c.imageSmoothingEnabled=false;}else{R(c,nx,BOT+4,36,24,K);R(c,nx+1,BOT+5,34,22,'#3f8a52');R(c,nx+1,BOT+5,34,4,'#f3efe2');for(let i=0;i<4;i++){R(c,nx+4+i*8,BOT+12,6,8,'#f3f5f6');R(c,nx+5+i*8,BOT+14,4,1,'#7a7f88');}
  txt(c,'NEWS',nx+18,BOT+23,'#fff',9);}
  const lh=hopY(this.lauHop);person(c,nx+44,BOT+30,LAU,lh,true,false);
  const L=this.light;R(c,CX1+6,BOT-16,2,22,K);R(c,CX1+3,BOT-28,8,13,K);R(c,CX1+4,BOT-27,6,5,L.green?'#1e1e1e':'#d8343a');R(c,CX1+4,BOT-21,6,5,L.green?'#2e9b57':'#1e1e1e');
  /* her, with the letter in her hand */
  const hy=hopY(p.hop),blink=p.safe>0&&Math.floor(p.safe*10)%2;
  if(!blink)person(c,p.x,p.y,PAL.me,hy+(Math.floor(p.step)%2),p.face<0,false);
  if(l&&!blink){R(c,p.x+3,p.y-10-hy,7,5,K);R(c,p.x+4,p.y-9-hy,5,3,'#fdf8ec');}
  /* the letter card, bottom right: who it is for */
  if(l&&turn){const showPic=turn.demo||turn.hint||l.hint>0,showText=rt.written(turn)||l.hint>0,lab='To: '+l.word.t,
    cw=showText?Math.ceil(txtW(c,lab,9,true))+(showPic?32:16):showPic?50:44,cx=W-cw-4,cy=148;
   frame(c,cx,cy,cw,28,'#fdf8ec');R(c,cx+1,cy+1,cw-2,2,'#d2483c');R(c,cx+cw-9,cy+5,6,7,'#e84a5f');
   if(showPic)drawIcon(c,l.word,showText?cx+4:cx+cw-28,cy+9,1);
   if(showText)wtxt(c,lab,cx+(showPic?18:8)+(cw-(showPic?26:16))/2,cy+16,K,9);else if(showPic){wtxt(c,'To:',cx+11,cy+16,K,9);}else listenIcon(c,cx+6,cy+7,rt.speaking>0,rt.t);
   rt.bubbles[showPic?'pic':showText?'text':'listen']=(rt.bubbles[showPic?'pic':showText?'text':'listen']|0)+1;
   const d=this.doorAt();if(d&&!rt.isAuto())keycap(c,d.x+(d.x>W/2?-30:18),TOP-14,'E',false,true,t);}
  else if(!l&&p.y<BOT&&!rt.isAuto()){const s='Back to Grandpa Lau',sw=Math.ceil(txtW(c,s,9,true))+10;frame(c,W-sw-4,156,sw,13,'#fdf8ec');wtxt(c,s,W-4-sw/2,162.5,K,9);}
  if(this.sayT>0&&this.say){const sw=Math.min(220,txtW(c,this.say,9,true)+14),sx=Math.max(4,Math.min(W-sw-4,p.x-sw/2)),sy=p.y>100?p.y-46:p.y+8;frame(c,sx,sy,sw,16,'#fff8d6');wtxt(c,this.say,sx+sw/2,sy+8,K,9);}
 };
 return g;
});
})();
