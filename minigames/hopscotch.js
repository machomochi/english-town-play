/* EnglishTown mini-game: Hopscotch (the pocket park on School Road, played with the children after school).
   A chalk court with the numbers 1 to 10. A girl calls a number: "Throw it on six!" A chalk light runs up and
   down the court, square by square; she presses E to throw her stone when the light is on the right square.
   A good throw: she hops the court and back, skipping the square with the stone, like the real game. A wrong
   square: the girl says which square it landed on, and she can throw again until time runs out (a second miss on the same call costs a heart).
   The light gets faster through the round. Teaches the numbers one to ten by ear.
   Levels (opts.level): 1 the call shows the number picture and the word, the light runs over one to six only;
   2 the word only, one to ten; 3 voice only, faster light. Needs minigames.js loaded first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register)return;
const {W,H,K,R,txt,wtxt,txtW,frame,glow,pick,shuffle,drawIcon,person,hopY,keycap,Sound,PAL,CUST,listenIcon}=MiniGames.lib;
const NUMS=['one','two','three','four','five','six','seven','eight','nine','ten'];
const KID={k:K,h:'#2a1c14',s:'#f0c9a0',p:'#ef8fb4',b:'#3d405b',sheet:'passer-bo'};
/* the court, left to right: 1 2 3, 4 over 5, 6, 7 over 8, 9, 10 (the round end). SQ: square size. */
const SQ=24,X0=64,MY=112;
const COL=[0,1,2,3,3,4,5,5,6,7],ROW=[0,0,0,-1,1,0,-1,1,0,0];
const sqX=i=>X0+COL[i]*SQ,sqY=i=>MY-SQ/2+ROW[i]*SQ/2;
const cx=i=>sqX(i)+SQ/2,cy=i=>sqY(i)+SQ/2;
const START=36;

MiniGames.titles.hopscotch='Hopscotch';
MiniGames.register('hopscotch',function(){
 const g={cfg:{warm:2,rush:6},minWords:4,maxWords:10,title:'HOPSCOTCH',card:{host:'Miss Chen',goal:'Throw your stone on the number.',zh:'把石头扔到那个数字上。'}};
 g.makeWords=function(list,ctx,opts){
  const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.cfg={warm:2,rush:[0,5,7,8][lv]};
  const pool=lv===1?NUMS.slice(0,6):NUMS;
  const D=window.DATA&&DATA.WORDS,mk=id=>{const w=D&&D[id]?Object.assign({},D[id]):{id,t:id,thing:true};w.id=id;w.t=w.t||id;w.n=NUMS.indexOf(id)+1;return w};
  const want=(list||[]).map(x=>typeof x==='object'?String(x.id):String(x)).filter(id=>pool.indexOf(id)>=0);
  const ids=want.concat(shuffle(pool.filter(f=>want.indexOf(f)<0))).slice(0,lv===1?6:10);
  const known=new Set((ctx&&ctx.known||[]).map(String));
  const ws=ids.map(mk);if(known.size)ws.forEach(w=>{w.isNew=!known.has(w.id)});return ws;};
 g.init=function(rt){this.rt=rt;this.p={x:START,y:MY+8,hop:0,face:1};this.stone=null;this.call=null;this.wait=0.6;
  this.light=0;this.ldir=1;this.lt=0;this.path=null;this.say='';this.sayT=0;this.kidHop=0;this.auto={};
  try{const cv=document.createElement('canvas').getContext('2d');rt.words.forEach(w=>drawIcon(cv,w,0,0,1));}catch(e){}/* load the number pictures now, not mid-call */};
 g.drawHelp=function(c,t){const w=this.rt.words[0];drawIcon(c,w,100,62,2);txt(c,'?',128,74,K,11);
  for(let i=0;i<3;i++){frame(c,148+i*16,64,15,15,i===1?'#ffe9a8':'#e9e4da','#7a756c');txt(c,String(i+1),155.5+i*16,71.5,K,9);}
  glow(c,164,64,15,15,t);keycap(c,206,64,'E',false,true,t);};
 g.begin=function(){this.wait=0.3;};
 g.voice='girl';   // the girl who calls has her own voice (tools/make_voices.py); words fall back to the narrator
 g.line=function(w){return pick(['Throw it on '+w.t+'!','Can you get '+w.t+'?','Try number '+w.t+'!']);};
 g.onHear=function(){if(this.call)this.rt.say(this.call.said,this.rt.dir.slow);};
 g.talk=function(s,t){this.say=s;this.sayT=t||1.6;};
 g.onHint=function(){const cl=this.call;if(!cl)return;this.rt.hint();cl.show=2.5;};
 g.step=function(){/* the light runs 1..10..1, one square at a time; it only visits the numbers in play */
  const top=this.level===1?5:9;let n=this.light+this.ldir;if(n>top||n<0){this.ldir=-this.ldir;n=this.light+this.ldir;}this.light=n;};
 g.newCall=function(t){const lv=this.level,tl=[0,14,13,12][lv];this.call={word:t.word,t:tl,max:tl,show:0};this.call.said=this.line(t.word);this.kidHop=0.3;
  this.light=0;this.ldir=1;this.lt=0;this.rt.say(this.call.said,t.slow||this.rt.dir.slow);};
 g.onAct=function(){const rt=this.rt,cl=this.call;if(!cl||this.stone||this.path)return;
  const i=this.light;this.stone={i,t:0,fly:0.4,ok:i===cl.word.n-1};Sound.pick();};
 /* a tap on a square throws the stone there (phone and mouse); the running light stays for the keys */
 g.onTap=function(x,y){const top=10;let i=-1;for(let k=0;k<top;k++)if(x>=sqX(k)&&x<sqX(k)+SQ&&y>=sqY(k)&&y<sqY(k)+SQ)i=k;
  if(i<0)return false;if(!this.call||this.stone||this.path)return true;this.light=i;this.lt=0;this.onAct();return true;};
 g.landed=function(){const rt=this.rt,cl=this.call,s=this.stone;
  if(s.ok){rt.fxRight(cx(s.i),sqY(s.i),rt.turn.missed?0:1);if(rt.turn.special)rt.fxHearts(cx(s.i),sqY(s.i)-10);
   this.talk(pick(['Good throw! Now hop!','Nice one! Hop, hop!','Yes! Off you go!']),1.6);
   /* the hop: up the court skipping the stone, then back, picking the stone up on the way */
   const seq=[],top=10;for(let k=0;k<top;k++){if(k===s.i)continue;seq.push(k);}
   const back=seq.slice().reverse();this.path={pts:seq.concat(back).map(k=>({x:cx(k),y:cy(k)+8})).concat([{x:START,y:MY+8}]),k:0,t:0};
   rt.endTurn();this.call=null;}
  else{rt.fxWrong(cx(s.i),sqY(s.i));cl.wrong=(cl.wrong|0)+1;if(cl.wrong>=2&&!rt.turn.missed)rt.markMiss();else Sound.wrong();cl.show=2;this.talk("Oops, that's "+NUMS[s.i]+'. Try for '+cl.word.t+'!',2.2);rt.say(cl.word);this.stone=null;}};
 g.update=function(dt){
  const rt=this.rt,p=this.p,lv=this.level,cl=this.call;
  if(p.hop>0)p.hop-=dt;if(this.sayT>0)this.sayT-=dt;if(this.kidHop>0)this.kidHop-=dt;
  if(this.path){const P=this.path,hopT=0.16;P.t+=dt;if(P.t>=hopT){P.t=0;P.k++;p.hop=0.15;}
   const q=P.pts[Math.min(P.k,P.pts.length-1)];p.x=q.x;p.y=q.y;
   if(this.stone&&P.k>=P.pts.length/2)this.stone=null;// she picked it up on the way back
   if(P.k>=P.pts.length){this.path=null;this.stone=null;p.x=START;p.y=MY+8;this.wait=0.5;}return;}
  if(this.stone){const s=this.stone;if(s.t<s.fly){s.t+=dt;if(s.t>=s.fly){s.t=s.fly;this.landed();}}return;}
  if(!cl){this.wait-=dt;if(this.wait<=0){const t=rt.nextTurn();if(t)this.newCall(t);}return;}
  if(cl.show>0)cl.show-=dt;
  /* the chalk light */
  const per=[0,0.62,0.5,0.4][lv]/rt.speed()*(rt.dir.slow?1.3:1)*(rt.turn.demo?1.4:1);
  this.lt+=dt;if(this.lt>=per){this.lt=0;this.step();}
  if(!rt.turn.demo){cl.t-=dt;if(cl.t<=0){rt.markMiss();Sound.wrong();this.talk("Too slow! It's my turn now.",1.8);rt.endTurn();this.call=null;this.wait=0.9;return;}}
  if(rt.isAuto())this.autopilot(dt,per);};
 g.autopilot=function(dt,per){const rt=this.rt,cl=this.call,A=this.auto;if(!cl)return;
  if(A.c!==cl){A.c=cl;A.sloppy=rt.err&&Math.random()<rt.err;A.wait=0.6;}
  if(A.wait>0){A.wait-=dt;return;}
  const goal=cl.word.n-1+(A.sloppy?(this.ldir>0?1:-1):0);
  if(this.light===goal&&this.lt>per*0.2){A.sloppy=false;this.onAct();}};
 /* ---------- drawing ---------- */
 function chalkBox(c,x,y,w,h,on){c.globalAlpha=on?0.55:0.0;R(c,x+2,y+2,w-4,h-4,'#ffe9a8');c.globalAlpha=1;
  R(c,x,y,w,1,'#f7f5ef');R(c,x,y+h-1,w,1,'#f7f5ef');R(c,x,y,1,h,'#f7f5ef');R(c,x+w-1,y,1,h,'#f7f5ef');}
 function stoneAt(c,x,y){x=Math.round(x);y=Math.round(y);R(c,x-3,y-2,6,4,K);R(c,x-2,y-3,4,6,K);R(c,x-2,y-2,4,4,'#8d8a84');R(c,x-1,y-2,2,1,'#b9b6ae');}
 function swing(c,x){R(c,x,40,2,44,'#5f5b54');R(c,x+38,40,2,44,'#5f5b54');R(c,x-2,38,44,3,'#c0392b');R(c,x+10,41,1,26,'#7a756c');R(c,x+18,41,1,26,'#7a756c');R(c,x+8,67,13,3,'#3d6895');
  R(c,x+24,41,1,22,'#7a756c');R(c,x+32,41,1,22,'#7a756c');R(c,x+22,63,13,3,'#3d6895');}
 function bench(c,x,y){R(c,x,y,40,4,K);R(c,x+1,y+1,38,2,'#a8743a');R(c,x,y-8,40,4,K);R(c,x+1,y-7,38,2,'#a8743a');R(c,x+3,y+4,2,6,K);R(c,x+35,y+4,2,6,K);}
 function tree(c,x,y){R(c,x-3,y-18,6,18,'#6b3f1f');c.fillStyle='#2e7d4f';c.beginPath();c.arc(x,y-28,16,0,7);c.fill();c.fillStyle='#3f9a5e';c.beginPath();c.arc(x-5,y-32,9,0,7);c.fill();}
 g.draw=function(c,t){
  const rt=this.rt,p=this.p,lv=this.level,cl=this.call,turn=rt.turn,top=10;
  /* the park: grass and the school fence at the back, a swing and a tree, then the paved play area */
  /* Francis-style painting (tree, fence, swing, bench, paving); the code scene is the fallback */
  if(!MiniGames.lib.paint(c,'assets/world/bg-hopscotch.png')){
  R(c,0,0,W,H,'#7ec850');for(let y=4;y<80;y+=9)for(let x=(y*7)%13;x<W;x+=17)R(c,x,y,1,2,'#6db842');
  R(c,0,20,W,2,'#5f5b54');for(let x=4;x<W;x+=10){R(c,x,10,2,28,'#7a756c');}R(c,0,14,W,1,'#7a756c');
  tree(c,26,74);swing(c,232);bench(c,120,70);R(c,150,58,6,4,'#d8343a');R(c,151,57,4,1,'#ffe9a8');
  R(c,0,80,W,H-80,'#c9c4b8');for(let y=80;y<H;y+=16)R(c,0,y,W,1,'#bab4a6');for(let y=80;y<H;y+=16)for(let x=((y/16)%2)*16;x<W;x+=32)R(c,x,y,1,16,'#bab4a6');
  }
  /* a pot of chalk and somebody's sun drawing */
  R(c,8,150,10,9,K);R(c,9,151,8,7,'#5aa0d8');R(c,10,148,2,4,'#ffe9a8');R(c,13,147,2,5,'#ef8fb4');
  c.strokeStyle='#ffe9a8';c.lineWidth=1;c.beginPath();c.arc(290,160,6,0,7);c.stroke();for(let a=0;a<8;a++){R(c,Math.round(290+Math.cos(a*0.785)*10),Math.round(160+Math.sin(a*0.785)*10),1,1,'#ffe9a8');}
  /* the court */
  R(c,START-12,MY-SQ,1,SQ*2,'#f7f5ef');
  for(let i=0;i<top;i++){const x=sqX(i),y=sqY(i),lit=cl&&!this.stone&&this.light===i;
   if(i===9){c.fillStyle=lit?'rgba(255,233,168,0.55)':'rgba(0,0,0,0)';c.beginPath();c.arc(x,MY,SQ,-Math.PI/2,Math.PI/2);c.fill();c.strokeStyle='#f7f5ef';c.beginPath();c.arc(x,MY,SQ-0.5,-Math.PI/2,Math.PI/2);c.stroke();
    /* a dark chalk shadow under each white number: white on the pale pavement was hard to read (text check, 15 Dec) */txt(c,'10',x+10,MY+1,'#5d5850',10);txt(c,'10',x+9,MY,'#fff',10);if(lit)glow(c,x,MY-SQ,SQ,SQ*2,t*1.5);continue;}
   chalkBox(c,x,y,SQ,SQ,lit);txt(c,String(i+1),x+SQ/2+1,y+SQ/2+1,'#5d5850',10);txt(c,String(i+1),x+SQ/2,y+SQ/2,'#fff',10);if(lit)glow(c,x,y,SQ,SQ,t*1.5);}
  /* the stone */
  const s=this.stone;if(s){const f=s.t/s.fly,x0=p.x+6,y0=p.y-20,x1=cx(s.i),y1=cy(s.i)+2;stoneAt(c,x0+(x1-x0)*f,y0+(y1-y0)*f-Math.sin(Math.PI*f)*26);}
  /* the girl who calls, at the top end */
  const kx=292,ky=118;person(c,kx,ky,KID,hopY(this.kidHop),true,true);
  /* her */
  person(c,p.x,p.y,PAL.me,hopY(p.hop),false,true);
  /* the call */
  if(cl&&turn){const showPic=lv===1||turn.demo||turn.hint||cl.show>0,showText=lv<3||turn.text||turn.demo||cl.show>0,lab=cl.said,pw=showPic?28:0;
   const bw=(showText?Math.ceil(txtW(c,lab,9,true))+14:40)+pw,bx=Math.min(W-6-bw,kx-bw+10),by=46; /* below the jar's "4 of 12" counter (y 33 to 44), which covered its corner at 36 */
   frame(c,bx,by,bw,26,'#fff');R(c,kx-2,by+25,4,4,K);R(c,kx-1,by+25,2,2,'#fff');
   if(showPic)drawIcon(c,cl.word,bx+3,by+1,2);
   if(showText)wtxt(c,lab,bx+pw+(bw-pw)/2,by+13,K,9);else listenIcon(c,bx+pw+6,by+4,rt.speaking>0,rt.t);
   rt.bubbles[showPic?'pic':showText?'text':'listen']=(rt.bubbles[showPic?'pic':showText?'text':'listen']|0)+1;
   if(!turn.demo){const f=Math.max(0,cl.t/cl.max),col=f>0.5?'#2f8f73':f>0.25?'#f2b632':'#d2483c';R(c,bx,by+29,bw,4,K);R(c,bx+1,by+30,Math.round((bw-2)*f),2,col);}
   if(!rt.isAuto()&&!this.stone)keycap(c,p.x+12,p.y-44,'E',false,true,t);}
  if(this.sayT>0&&this.say){const sw=Math.min(240,txtW(c,this.say,9,true)+14);frame(c,W/2-sw/2,150,sw,14,'#fff8d6');wtxt(c,this.say,W/2,157,K,9);}
 };
 return g;
});
})();
