/* EnglishTown mini-game: Flower Stall (Lily's flower stall on Old Street, the flower seller job).
   A customer asks for a bunch of roses: "Three red roses, please." Later two colours: "Two pink and one white, please."
   She walks along the buckets behind the counter, takes one rose at a time (E), and hands the bunch over at the
   wrapping table on the right (E). The wrong colours or the wrong number cost a heart (once per customer); the bin on
   the left starts the bunch again. On the rulebook (plans/minigame-rulebook.md): the runner gives the clock, hearts and
   levels; customers walk in faster through the round. Teaches colours and numbers together.
   Levels: 1 one colour, the order written (the buckets are the pictures, so no words on them), 4 buckets; 2 two colours,
   written in the first half of the round, 5 buckets; 3 two colours, voice only, 6 buckets.
   Colours come from the curriculum (takes: colour). Needs minigames.js loaded first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register)return;
const {W,H,K,R,txt,wtxt,txtW,frame,glow,rnd,pick,shuffle,person,hopY,keycap,Sound,PAL,CUST,listenIcon,moveToward,Px}=MiniGames.lib;
const COLS={red:'#e03a2a',yellow:'#ffd43b',pink:'#ef8fb4',white:'#f3f5f6',purple:'#8e5ac8',blue:'#2f6fd0'};
const NUM=['zero','one','two','three','four','five'];
const FY=104,WRAP=272,BIN=16;

MiniGames.titles.flowers='Flower Stall';
MiniGames.register('flowers',function(){
 const g={rulebook:true,clock:[0,16,20,22],cfg:{warm:2,rush:6},minWords:3,maxWords:6,title:'FLOWER STALL',card:{host:'Lily',goal:'Make the bunch they ask for.'}};
 g.makeWords=function(list,ctx,opts){
  const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.cfg={warm:2,rush:[0,9,10,11][lv]};
  /* colour words from the curriculum that roses come in (COLS is only how each one is painted) */
  const ws=MiniGames.lib.takeWords(list,ctx,{takes:['colour'],n:[0,4,5,6][lv],only:w=>!!COLS[w.id]});
  ws.forEach(w=>{const col=COLS[w.id];w.col=col;w.draw=(c,x,y,s)=>{c.save();c.translate(x,y);c.scale(s,s);rose(c,3,0,col);rose(c,7,1,col);c.restore();};});
  return ws;};
 g.init=function(rt){this.rt=rt;const n=rt.words.length,gap=Math.min(40,Math.floor(176/n));
  /* the buckets stay left of the painted wrapping table (x 220 to 295) */
  this.buckets=rt.words.map((w,i)=>({w,x:Math.round(44+gap*i+gap/2),hop:0}));
  this.p={x:150,y:FY,hop:0,step:0,face:1};this.hand=[];this.cust=null;this.wait=0.6;this.say='';this.sayT=0;this.auto={};};
 g.drawHelp=function(c,t){const w=this.rt.words[0];wtxt(c,'2',104,72,K,13);rose(c,118,66,w.col);rose(c,126,64,w.col);txt(c,'?',146,72,K,11);
  bucket(c,170,92,w.col);keycap(c,186,70,'E',false,false,t);txt(c,'→',210,72,K,11);R(c,222,62,14,18,'#f3e6c8');rose(c,226,62,w.col);rose(c,232,64,w.col);};
 g.begin=function(){this.wait=0.3;};
 g.text=function(o){if(o.parts.length===1)return NUM[o.parts[0].n]+' '+o.parts[0].w.t+' '+(o.parts[0].n===1?'rose':'roses');
  return o.parts.map(p=>NUM[p.n]+' '+p.w.t).join(' and ');};
 g.line=function(o){const s=this.text(o),S=s.charAt(0).toUpperCase()+s.slice(1);return o.parts.length>1?S+', please.':pick([S+', please.','Can I have '+s+', please?','I\'d like '+s+', please.']);};
 g.onHear=function(){if(this.cust)this.rt.say(this.cust.said,this.rt.dir.slow);};
 g.talk=function(s,t){this.say=s;this.sayT=t||1.6;};
 g.newCust=function(t){const lv=this.level,max=lv===1?3:4,parts=[{w:t.word,n:t.demo?2:1+Math.floor(Math.random()*max)}];
  if(lv>=2&&!t.demo&&t.phase!=='warm'){parts[0].n=Math.min(parts[0].n,3);const o=pick(this.rt.words.filter(w=>w.id!==t.word.id));if(o)parts.push({w:o,n:1+Math.floor(Math.random()*2)});}
  this.cust={parts,pal:pick(CUST),x:W+20,state:'in',show:0,hop:0};this.cust.said=this.line(this.cust);this.hand=[];};
 g.counts=function(list){const m={};list.forEach(w=>{m[w.id]=(m[w.id]||0)+1});return m;};
 g.bucketAt=function(){return this.buckets.find(b=>Math.abs(b.x-this.p.x)<12)||null;};
 g.onAct=function(){const rt=this.rt,p=this.p,cu=this.cust;
  if(p.x<BIN+14){if(this.hand.length){this.hand=[];rt.poof(BIN,FY-20);this.talk('Oops! Let\'s start again.',1.4);}return;}
  if(p.x>WRAP-12){if(!cu||cu.state!=='wait'||!this.hand.length)return;
   const want=this.counts(cu.parts.reduce((a,q)=>a.concat(Array(q.n).fill(q.w)),[])),got=this.counts(this.hand);
   const ok=Object.keys(want).length===Object.keys(got).length&&Object.keys(want).every(k=>want[k]===got[k]);
   /* every word she had to understand (rulebook 10.2): the second colour and the numbers */
   if(!rt.turn.demo)cu.parts.forEach((q,i)=>{if(i)rt.test(q.w.id,got[q.w.id]===q.n);if(NUM[q.n])rt.test(NUM[q.n],got[q.w.id]===q.n);});
   if(ok){cu.hop=0.3;cu.state='out';rt.fxRight(WRAP,FY-30);if(rt.turn.special)rt.fxHearts(WRAP,FY-40);this.talk(pick(['They\'re beautiful. Thank you!','Lovely! Thank you!','Perfect, thanks!']));rt.endTurn();this.hand=[];this.wait=0.8;}
   else{rt.fxWrong(WRAP,FY-30);rt.markMiss();cu.show=3;this.talk('Hmm, I asked for '+this.text(cu)+'.',2.6);this.hand=[];}
   return;}
  const b=this.bucketAt();if(!b)return;if(this.hand.length>=8){this.talk('Your hands are full!',1.2);return;}
  this.hand.push(b.w);b.hop=0.25;p.hop=0.15;Sound.pick();};
 /* time up (the runner's clock): the customer leaves, and the next one comes */
 g.onTimeUp=function(turn){const cu=this.cust;if(cu){cu.show=2;cu.state='out';}this.talk('Sorry, I have to go.',1.6);this.rt.endTurn(turn);this.hand=[];this.wait=0.8;};
 g.update=function(dt){
  const rt=this.rt,p=this.p,lv=this.level,sp=rt.speed();
  if(p.hop>0)p.hop-=dt;if(this.sayT>0)this.sayT-=dt;for(const b of this.buckets)if(b.hop>0)b.hop-=dt;
  const cu=this.cust;
  if(!cu){this.wait-=dt*sp;if(this.wait<=0){const t=rt.nextTurn();if(t)this.newCust(t);}}
  else{if(cu.hop>0)cu.hop-=dt;if(cu.show>0)cu.show-=dt;
   if(cu.state==='in'){cu.x-=70*sp*dt;if(cu.x<=294){cu.x=294;cu.state='wait';rt.say(cu.said,rt.turn.slow||rt.dir.slow);}}
   else if(cu.state==='out'){cu.x+=80*dt;if(cu.x>W+24)this.cust=null;}}
  let dx=0;if(rt.isAuto())dx=this.autopilot(dt);else dx=(rt.held('right')?1:0)-(rt.held('left')?1:0);
  p.x=Math.max(10,Math.min(WRAP+8,p.x+dx*(rt.turn&&rt.turn.demo?70:96)*dt));if(dx){p.face=dx;p.step+=dt*8;}
 };
 g.autopilot=function(dt){const rt=this.rt,p=this.p,cu=this.cust,A=this.auto;if(!cu||cu.state!=='wait')return 0;
  if(A.c!==cu){A.c=cu;A.plan=[];cu.parts.forEach(q=>{for(let i=0;i<q.n;i++)A.plan.push(q.w.id)});if(rt.auto&&rt.err&&Math.random()<rt.err)A.plan.push(A.plan[0]);A.t=0;}
  if(A.t>0){A.t-=dt;return 0;}
  const need=A.plan[this.hand.length];
  const gx=need?this.buckets.find(b=>b.w.id===need).x:WRAP;
  if(Math.abs(gx-p.x)<2){this.onAct();A.t=rt.turn.demo?0.45:0.2;if(!need)A.c=null;return 0;}
  return Math.sign(gx-p.x);};
 function rose(c,x,y,col){x=Math.round(x);y=Math.round(y);R(c,x+2,y+4,1,8,'#2e7d4f');R(c,x+3,y+7,2,1,'#3f8a52');R(c,x,y,5,5,K);R(c,x+1,y,3,5,col);R(c,x,y+1,5,3,col);R(c,x+2,y+1,1,2,col==='#f3f5f6'?'#d9d4c7':'rgba(0,0,0,0.25)');}
 function bucket(c,x,y,col){R(c,x-11,y-16,22,16,K);R(c,x-10,y-15,20,14,'#9aa3ad');R(c,x-10,y-15,20,2,'#c9cdd2');R(c,x-10,y-6,20,1,'#7a7f88');
  for(const [fx,fy] of [[-9,-30],[-3,-34],[3,-31],[-6,-25],[1,-27],[6,-24]])rose(c,x+fx,y+fy,col);}
 g.draw=function(c,t){
  const rt=this.rt,p=this.p,cu=this.cust,lv=this.level,turn=rt.turn;
  /* the stall: striped canopy, a green back board, the street behind the customer */
  /* Francis-style painting (canopy, green board, stall floor, wrapping table, counter, paving); the code scene is the fallback */
  const painted=MiniGames.lib.paint(c,'assets/world/bg-flowers.png');
  if(!painted){
  R(c,0,0,W,FY+4,'#3f8a52');for(let x=0;x<W;x+=8)R(c,x,0,1,FY+4,'#357a47');
  for(let x=0;x<W;x+=24){R(c,x,0,12,14,'#f3c9d6');R(c,x+12,0,12,14,'#fdf3f6');}for(let x=0;x<W;x+=12){c.fillStyle='#f3c9d6';c.beginPath();c.arc(x+6,14,6,0,Math.PI);c.fill();}R(c,0,14,W,1,'rgba(0,0,0,0.15)');
  }
  /* the buckets are the pictures; their colour words only as a hint or after a miss (never like with like) */
  for(const b of this.buckets){bucket(c,b.x,FY-2-hopY(b.hop),b.w.col);if(turn&&(turn.hint||(cu&&cu.show>0))){const tw=Math.ceil(txtW(c,b.w.t,9,true))+6;frame(c,b.x-tw/2,FY-52,tw,12,'#fdf8ec');wtxt(c,b.w.t,b.x,FY-46,K,9);}}
  /* bin and wrapping table */
  R(c,BIN-8,FY-14,16,14,K);R(c,BIN-7,FY-13,14,12,'#5e3a24');R(c,BIN-8,FY-16,16,3,K);
  if(!painted){R(c,WRAP-14,FY-18,30,18,K);R(c,WRAP-13,FY-17,28,16,'#c08a4e');R(c,WRAP-11,FY-16,22,3,'#f3e6c8');}
  /* her, carrying the bunch */
  const hy=hopY(p.hop);person(c,p.x,p.y+2,PAL.me,hy+(Math.floor(p.step)%2),p.face<0,true);
  this.hand.slice(0,8).forEach((w,i)=>rose(c,p.x-10+(i%4)*5,p.y-36-Math.floor(i/4)*5-hy,w.col));
  if(this.hand.length)txt(c,String(this.hand.length),p.x+14,p.y-36-hy,'#fff',9);
  /* counter in front of her */
  if(!painted){R(c,0,FY+4,W,20,K);R(c,0,FY+5,W,4,'#c08a4e');R(c,0,FY+9,W,14,'#8a5a32');for(let x=10;x<W;x+=40)R(c,x,FY+12,20,1,'#7a4e2a');}
  /* the street and the customer */
  if(!painted){R(c,0,FY+24,W,H-FY-24,'#e8dcc0');for(let x=0;x<W;x+=16)R(c,x,FY+24,1,H-FY-24,'#d4c6a6');}
  if(cu){person(c,cu.x,176,cu.pal,hopY(cu.hop)+(cu.state!=='wait'?Math.floor(cu.x/6)%2:0),cu.state!=='out',true);
   if(cu.state==='wait'){const showPic=turn.demo||turn.hint||cu.show>0,showText=rt.written(turn)||cu.show>0,lab=this.text(cu);
    const n=cu.parts.reduce((a,q)=>a+q.n,0),pw=showPic?n*6+8:0,bw=(showText?Math.ceil(txtW(c,lab,9,true))+12:40)+pw,bx=Math.max(110,276-bw),by=FY+30;
    frame(c,bx,by,bw,22,'#fff');R(c,bx+bw-6,by+21,4,4,K);R(c,bx+bw-5,by+21,2,2,'#fff');
    if(showPic){let i=0;cu.parts.forEach(q=>{for(let k=0;k<q.n;k++)rose(c,bx+5+(i++)*6,by+4,q.w.col);});}
    if(showText)wtxt(c,lab,bx+pw+(bw-pw)/2,by+11,K,9);else listenIcon(c,bx+pw+6,by+2,rt.speaking>0,rt.t);
    rt.bubbles[showPic?'pic':showText?'text':'listen']=(rt.bubbles[showPic?'pic':showText?'text':'listen']|0)+1;
   }}
  if(!rt.isAuto()){const b=this.bucketAt();if(p.x<BIN+14&&this.hand.length)keycap(c,BIN+10,FY-30,'E',false,true,t);else if(p.x>WRAP-12&&this.hand.length&&cu&&cu.state==='wait')keycap(c,WRAP+8,FY-34,'E',false,true,t);else if(b)keycap(c,b.x+12,FY-30,'E',false,false,t);}
  if(this.sayT>0&&this.say){const sw=Math.min(240,txtW(c,this.say,9,true)+14);frame(c,W-sw-4,FY+56,sw,16,'#fff8d6');wtxt(c,this.say,W-4-sw/2,FY+64,K,9);}
 };
 return g;
});
})();
