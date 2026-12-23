/* EnglishTown fun break: Chinese Chess with Grandpa Lau (under the banyan tree). January pick, idea 121 (plans/mini-games/minigame-ideas.md).
   Daniel, 16 Dec: "I would love to play with an actual chess bot", and "a chess puzzle: if you move wrongly, you lose".
   Two ways to play, picked at the start:
     Puzzles   a real position, red (her) to move, one winning move: checkmate now, or (harder) a move that wins on the next
               one whatever he does. One wrong move ends the run. The score is how many she solved in a row (best kept).
               Three or more is a good run. Level 1 only one-move wins, level 2 a mix, level 3 mostly two-move wins.
     A game   the whole game against Grandpa Lau at three strengths (Easy, Normal, Hard): our own computer player
               (minigames/xiangqi-engine.js, no download). Win by checkmate (or when he has no move left).
   The pieces are pictures, not characters (English only on screen): general = crown, advisor = shield, elephant, horse,
   chariot = wheel, cannon, soldier = spear. Tapping a piece shows where it can go (that is how she learns the moves).
   Keys: the arrows go from piece to piece or square to square, E picks. Taps: a piece, then a dot.
   'xiangqi-yi' (April, plans/04-april/mini-games.md): the same game with Sister One, the maid's eldest sister, on the low wall in
   Bread Lane (Chang'an, 751). Puzzles, or her whole game at the Hard strength. No words from her: her bubbles are pieces and
   small pictures (a tick, a cross, "!", "?", a crown). Little Five looks on, and when she thinks for long he shows her a
   move, in pictures. It is always a bad one, and Sister One shakes her head at it.
   On the fun frame (fun.js): no hearts, at most 2 coins. Needs minigames.js, fun.js, xiangqi-engine.js and
   xiangqi-puzzles.js loaded first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register||!MiniGames.fun||!window.Xiangqi)return;
const X=window.Xiangqi;
const {W,H,K,R,txt,wtxt,txtW,frame,pick,shuffle,person,Sound}=MiniGames.lib;
const CELL=15,BX=112,BY=22;                          /* the board's top-left point; 9 by 10 points, 15 px apart */
const px=i=>BX+X.COL(i)*CELL,py=i=>BY+X.ROW(i)*CELL;
const LAU={k:K,h:'#d8d8d8',s:'#e8c4a0',p:'#6f6a5e',b:'#3d3a34',sheet:'passer-lee'};
/* Sister One: the Tang sheet from MiniGames.tang (drumrun.js, loaded with April); this one stands in without it */
const YI={k:K,h:'#2a2a2a',s:'#f0c8a0',p:'#e07a3a',b:'#3d4f6e',sheet:'student'};
const STRENGTH=[null,{name:'Easy',depth:1,noise:60,blunder:0.2,ms:300},{name:'Normal',depth:2,noise:12,blunder:0.03,ms:600},{name:'Hard',depth:3,noise:0,blunder:0,ms:1400}];
const LINES={
 game:"Let's play! You're red, so you go first.",think:'Hmm, let me think.',checkHer:'Check! Watch your general.',checkHim:'Oh! Check, is it?',
 lauWins:'Checkmate! Good game. Shall we play again?',herWins:'Checkmate! You beat me! Well played.',draw:"It's getting late. Let's call it a draw.",
 p1:"Here's a puzzle. Find the move that wins!",p2:'This one is harder. You can win in two moves.',
 solved:"Yes! That's the one.",wrong:"Oh no, not that one. That's the end of the puzzles.",all:'You solved every puzzle! Very clever.'};
/* the pictures: x = the piece's colour, w = the disc showing through */
const PIC={
 K:["x...x...x","xx.xxx.xx","xxxxxxxxx","xxwxwxwxx","xxxxxxxxx",".........","xxxxxxxxx"],
 A:[".xxxxxxx.","xxxxwxxxx","xxxxwxxxx","xwwwwwwwx","xxxxwxxxx",".xxxwxxx.","..xxxxx..","...xxx..."],
 B:["...xxxx..",".xxxxxxx.","xxwxxxxxx","xxxxxxxxx","xx.xxxxx.","xx..xx.x.","xx..xx.x.",".x......."],
 N:["....xx...","...xxxx..","..xxwxxx.",".xxxxxxxx","xxxx.xxxx","xxx..xxxx",".....xxxx","....xxxxx"],
 R:["..xxxxx..",".xx.x.xx.","xx..x..xx","x...x...x","xxxxwxxxx","x...x...x","xx..x..xx",".xx.x.xx.","..xxxxx.."],
 C:["......xxx","....xxxxx","..xxxxxx.","xxxxxxx..","xxxxx....",".........",".xxx.xxx.",".xwx.xwx.",".xxx.xxx."],
 P:["....x....","...xxx...","..xxxxx..","...xxx...","....x....","....x....","....x....","..xxxxx.."]};
const DISC=[4,8,10,12,12,14,14,14,14,14,12,12,10,8,4];     /* a 14 px round disc, row by row */
function disc(c,x,y,rim,fill){x=Math.round(x);y=Math.round(y);for(let r=0;r<15;r++){const w=DISC[r];R(c,x-w/2,y-7+r,w,1,rim);
 if(r>=2&&r<=12){const a=Math.min(DISC[r-1],DISC[r+1],w)-2;if(a>0)R(c,x-a/2,y-7+r,a,1,fill);}}}
function piece(c,p,x,y,lift){const red=X.isRed(p),col=red?'#c62a2f':'#2b2b2b',m=PIC[p.toUpperCase()];y-=lift||0;
 R(c,x-6,y+6,12,2,'rgba(0,0,0,0.25)');disc(c,x,y,col,'#f6e7c8');
 const ox=Math.round(x-4.5),oy=Math.round(y-m.length/2);m.forEach((row,r)=>{for(let i=0;i<row.length;i++){const ch=row[i];if(ch==='x')R(c,ox+i,oy+r,1,1,col);}});}
/* small pictures for Sister One's bubbles: x = ink, r = red, g = green, y = gold */
const GLYPH={
 tick:["........g",".......gg","......gg.","g....gg..","gg..gg...",".gggg....","..gg....."],
 cross:["rr....rr",".rr..rr.","..rrrr..","...rr...","..rrrr..",".rr..rr.","rr....rr"],
 bang:["rr","rr","rr","rr","rr","..","rr"],
 ask:[".xxxx.","xx..xx","....xx","...xx.","..xx..","......","..xx.."],
 dots:["..........","..........","..........","..........","..........","xx..xx..xx","xx..xx..xx"],
 moon:["..yyy...",".yy.....","yy......","yy......","yy......",".yy.....","..yyy..."],
 crown:["y..y..y","yy.y.yy","yyyyyyy","yxyyyxy","yyyyyyy"],
 arrow:["...x...","..xxx..",".xxxxx.","xxxxxxx","..xxx..","..xxx..","..xxx.."],
 two:[".xxx.","x...x","....x","...x.","..x..",".x...","xxxxx"]};
const GCOL={x:K,r:'#c62a2f',g:'#2e8b57',y:'#e0a030'};
function glyph(c,name,x,y){const m=GLYPH[name];y=Math.round(y-m.length/2);m.forEach((row,r)=>{for(let i=0;i<row.length;i++){const ch=row[i];if(GCOL[ch])R(c,x+i,y+r,1,1,GCOL[ch]);}});return m[0].length;}
/* what each of her lines shows: pieces (letters) and pictures */
const PICS={menu:['ask'],game:['K','arrow'],you:['K','arrow'],think:['dots'],checkHer:['K','bang'],checkHim:['k','bang'],
 lauWins:['crown','k'],herWins:['crown','K'],draw:['moon'],p1:['K','ask'],p2:['K','ask','two'],solved:['tick'],wrong:['cross'],all:['crown','tick']};
/* the words a bubble can hold, broken into lines that fit */
function wrap(c,s,w){const out=[];let line='';s.split(' ').forEach(word=>{const t=line?line+' '+word:word;if(txtW(c,t,9,true)>w&&line){out.push(line);line=word;}else line=t;});if(line)out.push(line);return out;}

MiniGames.titles.xiangqi='Chinese Chess';
MiniGames.titles['xiangqi-yi']='Chess with Sister One';
/* Bread Lane, drawn by code once: the white house wall under its eave, the clay bread oven, the low earth wall they play on */
const LANE={};
function lane(){if(LANE.bg)return LANE;const T=MiniGames.tang,{mk,outl,blob}=T,rd=T.seed(8),I='#2b1c1a';
 LANE.bg=mk(640,360,P=>{
  for(let y=0;y<230;y++)for(let x=0;x<640;x+=2){const n=rd();P(x,y,2,1,n<0.04?'#d8c8a8':n<0.07?'#f6ecd8':'#e9dcc0');}
  for(let k=0;k<9;k++){const x=rd()*620,y=60+rd()*130;for(let q=0;q<18;q++)P(x+Math.sin(q)*2+q*0.3,y+q*1.5,1,2,'#cbb891');}
  /* the lower wall shows its mud bricks */
  for(let y=168;y<230;y++)for(let x=0;x<640;x++){const row=Math.floor((y-168)/10),m=(x+row%2*12)%24;if(y<174+Math.sin(x*0.09)*4)continue;P(x,y,1,1,(y-168)%10===9||m===23?'#a07a4e':m<1||(y-168)%10===0?'#dcb57e':'#c89c64');}
  /* red posts, a door with a blue cloth, a paper window */
  [[2,8],[212,8],[474,8],[630,8]].forEach(([x,w])=>{P(x-1,30,w+2,200,I);P(x,30,w,200,'#a02a26');P(x,30,2,200,'#d2564a');P(x+w-2,30,2,200,'#7e1f1e');});
  P(24,72,84,158,I);P(26,74,80,156,'#5e3a24');P(32,80,68,150,'#3a2620');for(let x=32;x<100;x++)for(let y=80;y<212;y++)P(x,y,1,1,(x+Math.floor(y/30))%17<2?'#1f4a56':x%17<4?'#4a8a96':'#2f6472');P(32,80,68,4,'#e9dcc0');for(let i=0;i<5;i++){const x=38+i*13;P(x,118,5,5,'#e9dcc0');P(x+2,116,1,9,'#e9dcc0');P(x-2,120,9,1,'#e9dcc0');}P(65,84,2,128,'#173b45');
  P(130,96,68,58,I);P(132,98,64,54,'#7a5232');P(136,102,56,46,'#f3e2b4');for(let k=1;k<7;k++)P(136+k*8,102,2,46,'#8a5a32');for(let k=1;k<5;k++)P(136,102+k*9,56,2,'#8a5a32');P(132,98,64,2,'#a5754f');
  /* the eave over it all */
  for(let y=0;y<30;y++)for(let x=0;x<640;x++){const m=x%8;P(x,y,1,1,m===0?'#33363e':m<3?'#767c88':m<5?'#5d626d':(y%7===6?'#444852':'#4f535d'));}P(0,30,640,2,I);for(let x=0;x<640;x+=8){P(x,27,7,6,I);P(x+1,28,5,4,'#9aa0aa');P(x+2,29,2,2,'#5d626d');}P(0,33,640,4,'#7e1f1e');P(0,33,640,1,'#d2564a');for(let y=0;y<10;y++)P(0,37+y,640,1,y<4?'#b5a583':'#d2c4a2');
  /* the oven: a clay dome with fire in its mouth, breads drying on a board */
  for(let y=0;y<78;y++){const w=Math.round(62*Math.sqrt(1-Math.pow(1-(y+2)/82,2)));P(566-w-1,152+y,w*2+2,1,I);for(let x=-w;x<w;x+=2)P(566+x,152+y,2,1,rd()<0.08?'#a9713f':x<-w*0.4?'#d9a066':x<w*0.4?'#c98b52':'#a96f3e');}
  for(let y=0;y<32;y++){const w=Math.round(20*Math.sqrt(1-Math.pow(1-(y+2)/34,2)));P(566-w,198+y,w*2,1,I);P(566-w+2,199+y,w*2-4,1,y<12?'#5a1f14':y<22?'#c8441e':'#f29a2e');}for(let i=0;i<8;i++)P(552+i*4,214+(i%3)*3,2,10,'#ffe08a');
  /* a branch of peach blossom over the lane */
  for(let k=0;k<80;k++)P(640-k*1.4,60+Math.sin(k*0.09)*6+k*0.12,3,3,'#5a3a2c');[[610,58,22,10],[572,66,18,9],[540,74,14,8]].forEach(b=>blob(P,rd,...b,['#c06a86','#ea9db4','#fbd3dc']));
  /* the ground of the lane */
  for(let y=286;y<360;y++)for(let x=0;x<640;x+=2){const n=rd();P(x,y,2,1,n<0.07?'#c99e66':n<0.13?'#ecd0a2':y<290?'#b58c58':'#d9b480');}
  for(let i=0;i<40;i++){const x=rd()*630,y=294+rd()*60;P(x-1,y,5,3,'#8a7356');P(x,y-1,3,3,'#c9bda6');}
  for(let i=0;i<4;i++){const x=20+i*160;for(let k=0;k<150;k++)P(x+k,324+Math.sin(k*0.05+i)*3,1,2,'#b98f5b');}
  /* a hen with two chicks */
  outl(P,[[40,322,20,12,'#b5652f'],[55,313,8,12,'#b5652f'],[34,316,8,10,'#8a4520'],[63,317,4,3,'#f2b632'],[56,309,5,4,'#c8322c'],[45,334,2,6,'#e0a03a'],[53,334,2,6,'#e0a03a']]);P(41,322,16,3,'#d98a4c');P(59,316,2,2,I);
  [[78,334],[94,338]].forEach(([x,y])=>{outl(P,[[x,y,8,6,'#f7d65a'],[x+5,y-4,5,5,'#f7d65a'],[x+10,y-2,2,2,'#e0842a'],[x+3,y+6,1,2,'#e0842a']]);P(x+7,y-3,1,1,I);});});
 /* the low wall in front of Sister One's knees, a lid of flat stones on it */
 LANE.wall=mk(640,72,P=>{for(let x=0;x<640;x++)for(let y=0;y<72;y++)P(x,y,1,1,y===0||y===71?I:y<3?'#fbe9c4':y<14?'#e6c795':y<16?'#8a6238':(y-16)%9===8?'#a87c48':(y-16)%9===0?'#d6ab70':'#c4965c');for(let x=0;x<640;x+=52){P(x+(x%104?14:0),2,1,12,'#a27a4a');}
  for(let i=0;i<120;i++)P(rd()*630,18+rd()*50,2+rd()*4,1,rd()<0.5?'#b08450':'#d9b37c');P(0,68,640,3,'#9a7040');
  /* a tray of sesame breads and two bowls of tea */
  outl(P,[[494,4,70,6,'#7a5232']]);P(494,4,70,1,'#b5784a');[500,517,534,548].forEach((x,i)=>{outl(P,[[x,-1+i%2,13,5,'#dca45c']]);P(x+1,-1+i%2,9,1,'#f3cf92');P(x+4,1+i%2,1,1,'#fff3d0');P(x+8,1+i%2,1,1,'#fff3d0');});outl(P,[[150,3,14,7,'#6d9a8a']]);P(150,3,14,2,'#d7a24a');P(150,5,3,5,'#9cc6b6');});
 LANE.smoke=mk(20,14,P=>{[[4,5,12,6],[7,2,8,6],[2,7,16,4]].forEach(q=>P(...q,'#f4ecdc'));});
 return LANE;}
/* yi: Sister One (April). The same game and engine; she plays a whole game at the Hard strength and talks in pictures */
function make(yi){
 const WHO=yi?'Sister One':'Lau',TG=yi&&MiniGames.tang;
 const g={voice:yi?'sis1':'lau',controls:'tap',cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:yi?'CHESS WITH SISTER ONE':'CHINESE CHESS',hearHint:false,hintKey:false,
  card:yi?{who:TG?TG.face('sis1'):null,host:'Sister One',goal:'Nobody beats her at chess. Can you?'}:{host:'Grandpa Lau',goal:'Solve the puzzles, or play a whole game.'}};
 g.makeWords=function(list,ctx,opts){this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));return [];};
 g.init=function(rt){this.rt=rt;MiniGames.fun(rt,this,{better:'more',unit:n=>n+(n===1?' puzzle':' puzzles'),hud:c=>this.hud(c)});
  this.mode=null;this.b=null;this.sel=null;this.last=null;this.msg='';this.turn='her';this.think=0;this.solved=0;this.plies=0;this.done=false;this.over=0;this.autoT=0;
  this.puz=shuffle((window.XQ_PUZZLES||[]).slice());this.lv=this.level;};
 g.begin=function(){};
 g.drawHelp=function(){};
 g.say=function(k){if(yi){this.pic=PICS[k]?k:null;this.msg='';return;}this.msg=LINES[k]||k;this.rt.say(this.msg);};
 /* ---------- the start: pick puzzles or a game ---------- */
 const MODES=yi?[{id:'m-p',s:'Puzzles'},{id:'m-3',s:'Whole game',n:3}]:[{id:'m-p',s:'Puzzles'},{id:'m-1',s:'Easy game',n:1},{id:'m-2',s:'Normal game',n:2},{id:'m-3',s:'Hard game',n:3}];
 g.choose=function(id){if(id==='m-p'){this.mode='puzzle';this.nextPuzzle();}else{this.mode='game';this.str=STRENGTH[+id.slice(2)];this.b=X.start();this.turn='her';this.say('game');}Sound.pick&&Sound.pick();};
 g.nextPuzzle=function(){const lv=this.lv,want=lv===1?1:lv===2?(this.solved<3?1:2):(this.solved<1?1:2);
  let i=this.puz.findIndex(p=>p.n===want);if(i<0)i=this.puz.findIndex(()=>true);
  if(i<0){this.finish(true,this.solved,'all');return;}
  const p=this.puz.splice(i,1)[0];this.b=p.b.split('').map(ch=>ch==='.'?'':ch);this.pn=p.n;this.step=0;this.sel=null;this.last=null;this.turn='her';this.sol=X.mateIn(this.b,true,p.n)[0]||null;this.say(p.n===1?'p1':'p2');};
 /* ---------- her move ---------- */
 g.mine=function(){return X.moves(this.b,true);};
 g.tapSq=function(i){if(this.done||this.turn!=='her'||!this.b)return;const p=this.b[i];
  if(p&&X.isRed(p)){this.sel=this.mine().some(m=>m[0]===i)?i:null;Sound.pick&&Sound.pick();return;}
  if(this.sel==null)return;const m=this.mine().find(m=>m[0]===this.sel&&m[1]===i);if(!m){this.sel=null;return;}
  this.move(m);};
 g.move=function(m){const rt=this.rt;if(TG){this.oops=this.adv&&this.adv.m[0]===m[0]&&this.adv.m[1]===m[1]?2.5:0;this.adv=null;this.advT=0;}this.prev=this.b;this.b=X.play(this.b,m);this.last=m;this.sel=null;this.plies++;Sound.pick&&Sound.pick();
  if(this.mode==='puzzle'){const won=X.mated(this.b,false);
   if(won){this.solved++;rt.fxRight(px(m[1]),py(m[1]));this.say('solved');this.turn='wait';this.wait=1.6;return;}
   if(this.pn===2&&this.step===0&&this.isWinning(m)){this.step=1;this.turn='lau';this.think=0.8;return;}
   /* wrong: the board goes back and the winning move is shown */
   rt.fxWrong(px(m[1]),py(m[1]));this.showWin=this.sol;this.b=this.prev;this.last=null;this.finish(this.solved>=3,this.solved,'wrong');return;}
  /* a game */
  if(X.mated(this.b,false)){rt.fxRight(px(m[1]),py(m[1]));this.finish(true,null,'herWins');return;}
  if(X.inCheck(this.b,false))this.say('checkHim');
  if(this.plies>=150){this.finish(false,null,'draw');return;}
  this.turn='lau';this.think=yi?1.1:0.7;if(yi){if(this.pic!=='checkHim')this.pic='think';}else if(this.msg!==LINES.checkHim)this.msg=LINES.think;};
 /* in a two-move puzzle: is her first move the one that forces the win? (every reply leaves a mate) */
 g.isWinning=function(m){const rs=X.moves(this.b,false);return rs.length>0&&rs.every(r=>{const c=X.play(this.b,r);return X.moves(c,true).some(m2=>X.mated(X.play(c,m2),false));});};
 g.lauMove=function(){const rt=this.rt;let m;
  if(this.mode==='puzzle'){const rs=X.moves(this.b,false);m=pick(rs);}
  else m=X.best(this.b,false,this.str);
  if(!m){this.finish(true,null,'herWins');return;}
  this.b=X.play(this.b,m);this.last=m;this.turn='her';Sound.pop&&Sound.pop();
  if(this.mode==='game'){if(X.mated(this.b,true)){rt.fxWrong(px(m[1]),py(m[1]));this.finish(false,null,'lauWins');return;}
   if(yi)this.say(X.inCheck(this.b,true)?'checkHer':'you');else this.msg=X.inCheck(this.b,true)?(this.say('checkHer'),LINES.checkHer):'Your move!';}
  else{if(yi)this.say('you');else this.msg='Your move!';this.sol=X.mateIn(this.b,true,1)[0]||null;}};
 /* Little Five's advice: a legal move that throws a good piece away (never the winning one) */
 g.advise=function(){const V={R:5,C:4,N:4,B:2,A:2,P:1,K:0},sol=this.sol,ms=this.mine().filter(m=>!(sol&&m[0]===sol[0]&&m[1]===sol[1]));let best=null,bs=-1;
  shuffle(ms).slice(0,24).forEach(m=>{const b=X.play(this.b,m);if(X.mated(b,false))return;if(this.mode==='puzzle'&&this.pn===2&&this.step===0&&this.isWinningFrom(m))return;const lost=X.moves(b,false).some(q=>q[1]===m[1]),v=(lost?10:0)+(V[String(this.b[m[0]]).toUpperCase()]||0);if(v>bs){bs=v;best=m;}});
  if(best){this.adv={m:best,t:0,p:this.b[best[0]]};Sound.pop&&Sound.pop();}};
 g.isWinningFrom=function(m){const keep=this.b;this.b=X.play(keep,m);let w=false;try{w=this.isWinning(m);}finally{this.b=keep;}return w;};
 g.finish=function(won,score,line){this.done=true;this.say(line);this.over=line==='herWins'||line==='lauWins'?2.4:1.8;
  this.end={won,score,text:line==='herWins'?(yi?'You beat Sister One!':'You beat Grandpa Lau!'):line==='lauWins'?(yi?'Sister One wins this time':'Grandpa Lau wins this time'):line==='draw'?'A draw!':
   score>=3?score+' puzzles solved!':score>0?score+(score===1?' puzzle solved':' puzzles solved'):'Not that move!'};
  if(this.mode==='game'&&line!=='herWins')this.end.score=null;};
 /* ---------- taps and keys ---------- */
 g.targets=function(){if(this.done)return [];
  if(!this.mode)return MODES.map((m,i)=>({id:m.id,x:112,y:34+i*32,w:120,h:26}));
  if(this.turn!=='her'||!this.b)return [];
  const ms=this.mine(),from=[...new Set(ms.map(m=>m[0]))],out=from.map(i=>({id:'q'+i,x:px(i)-7,y:py(i)-7,w:15,h:15}));
  if(this.sel!=null)ms.filter(m=>m[0]===this.sel).forEach(m=>{if(!this.b[m[1]]||!X.isRed(this.b[m[1]]))out.push({id:'q'+m[1],x:px(m[1])-7,y:py(m[1])-7,w:15,h:15});});
  return out;};
 g.pick=function(id){id=String(id);if(id.startsWith('m-')){if(!this.mode)this.choose(id);return;}if(id.startsWith('q'))this.tapSq(+id.slice(1));};
 /* a tap between points goes to the nearest point */
 g.onTap=function(x,y){if(!this.mode||!this.b)return;const c=Math.round((x-BX)/CELL),r=Math.round((y-BY)/CELL);if(c>=0&&c<9&&r>=0&&r<10&&Math.abs(x-BX-c*CELL)<=8&&Math.abs(y-BY-r*CELL)<=8)this.tapSq(r*9+c);};
 g.update=function(dt){const rt=this.rt;
  if(TG){if(this.oops>0)this.oops-=dt;if(this.adv){this.adv.t+=dt;if(this.adv.t>5)this.adv=null;}
   else if(this.mode&&this.turn==='her'&&!this.done&&this.b){this.advT=(this.advT||0)+dt;if(this.advT>(this.mode==='puzzle'?9:6)&&this.advT<90){this.advT=-14;this.advise();}}}
  if(this.over>0){this.over-=dt;if(this.over<=0)rt.funEnd(this.end);return;}
  if(this.done)return;
  if(this.turn==='wait'){this.wait-=dt;if(this.wait<=0){if(this.solved>=10)this.finish(true,this.solved,'all');else this.nextPuzzle();}return;}
  if(this.turn==='lau'){this.think-=dt;if(this.think<=0)this.lauMove();return;}
  /* self-play (the checks): puzzles, the winning move (in a sloppy run, sometimes another one) */
  if(rt.isAuto()){this.autoT-=dt;if(this.autoT>0)return;this.autoT=0.5;
   if(!this.mode){this.choose('m-p');return;}
   if(this.turn!=='her')return;const ms=this.mine();if(!ms.length)return;
   let m=this.mode==='puzzle'?(X.mateIn(this.b,true,this.step===0?this.pn:1)[0]||ms[0]):X.best(this.b,true,{depth:2,ms:300});
   if(rt.err&&Math.random()<rt.err)m=pick(ms);this.move(m);}};
 g.hud=function(c){frame(c,4,4,70,16,'#fdf8ec');wtxt(c,this.mode==='game'?(this.str?this.str.name:'')+' game':this.mode==='puzzle'?'Puzzle '+(this.solved+1):'Chess',39,12,K,9);};
 g.draw=function(c,t){const rt=this.rt;
  /* Banyan Square: the painted square from the Card Table game (Daniel, 18 Dec: no code-drawn places); the code square is the fallback */
  if(yi){if(TG)TG.blit(c,lane().bg,0,0);else R(c,0,0,W,H,'#d9b480');}else if(MiniGames.lib.paint(c,'assets/world/bg-pairs.png')){}else{
  /* Banyan Square: plaza stones, the big tree's shade, a stone table */
  R(c,0,0,W,H,'#cfc6b4');for(let y=0;y<H;y+=10)for(let x=(y/10%2)*10;x<W;x+=20)R(c,x,y,19,9,'#c6bca8');
  R(c,0,0,W,10,'#4f7a3a');for(let x=0;x<W;x+=14)R(c,x,8+(x%28?2:0),12,4,'#3e6a2e');
  /* his tea on a little stone table */
  R(c,262,126,46,4,K);R(c,263,127,44,2,'#a09682');R(c,270,130,4,22,'#8a8270');R(c,296,130,4,22,'#8a8270');
  R(c,276,114,14,12,K);R(c,277,115,12,10,'#7a5a3a');R(c,280,112,8,3,K);R(c,289,117,5,2,K);R(c,272,118,4,2,K);
  R(c,296,120,7,6,K);R(c,297,121,5,4,'#f3f5f6');R(c,265,120,7,6,K);R(c,266,121,5,4,'#f3f5f6');
  }
  if(TG){const A=lane();TG.person(c,42,113,'sis1','down',0,true);TG.blit(c,A.wall,0,108);
   for(let k=0;k<3;k++){const f=(t*0.25+k/3)%1;c.globalAlpha=0.55*(1-f);TG.blit(c,A.smoke,279+Math.sin(f*6+k)*4,72-f*34);}c.globalAlpha=1;
   const talk=!!this.adv||this.oops>0;TG.person(c,285,171,'five',talk?'left':'down',talk?Math.floor(t*4)&3:0);}
  else person(c,44,112,yi?YI:LAU,0,false,true);
  /* the board */
  frame(c,BX-10,BY-10,8*CELL+20,9*CELL+20,'#e8c48a','#8a5a32');
  const ln='#7a4a24';for(let r=0;r<10;r++)R(c,BX,BY+r*CELL,8*CELL+1,1,ln);
  for(let cc=0;cc<9;cc++){if(cc===0||cc===8)R(c,BX+cc*CELL,BY,1,9*CELL+1,ln);else{R(c,BX+cc*CELL,BY,1,4*CELL+1,ln);R(c,BX+cc*CELL,BY+5*CELL,1,4*CELL+1,ln);}}
  R(c,BX+1,BY+4*CELL+1,8*CELL-1,CELL-1,'#cfe0e8');for(let x=0;x<8*CELL-8;x+=12)R(c,BX+5+x,BY+4*CELL+6+((x/12)%2)*3,6,1,'#9fc3dc');
  [[0,2],[7,9]].forEach(([r0,r1])=>{for(let k=0;k<=2*CELL;k++){R(c,BX+3*CELL+k,BY+r0*CELL+k,1,1,ln);R(c,BX+5*CELL-k,BY+r0*CELL+k,1,1,ln);}});
  if(!this.mode){c.globalAlpha=0.5;R(c,BX-10,BY-10,8*CELL+20,9*CELL+20,'#fdf8ec');c.globalAlpha=1;
   MODES.forEach((m,i)=>{const y=34+i*32,on=rt.selId===m.id;frame(c,112,y,120,26,on?'#ffe9a8':'#f4ecd8');R(c,113,y+22,118,3,'#d9cdb3');
    wtxt(c,m.s,m.n?160:172,y+12,K,10);if(m.n)for(let k=0;k<m.n;k++){const sx=200+k*10,sy=y+8;R(c,sx+2,sy,2,2,'#e0a030');R(c,sx,sy+2,6,2,'#e0a030');R(c,sx+1,sy+4,4,2,'#e0a030');}
    else piece(c,'K',126,y+12);});
   if(yi)this.picBubble(c,'menu');else this.bubble(c,'Do you want a puzzle, or a whole game?');return;}
  if(!this.b)return;
  /* the last move, the picked piece, where it can go */
  if(this.last){[this.last[0],this.last[1]].forEach(i=>{const x=px(i),y=py(i);R(c,x-7,y-7,3,1,'#2e8b57');R(c,x+5,y-7,3,1,'#2e8b57');R(c,x-7,y+7,3,1,'#2e8b57');R(c,x+5,y+7,3,1,'#2e8b57');});}
  const lift=i=>this.sel===i?2:0;
  for(let i=0;i<90;i++)if(this.b[i])piece(c,this.b[i],px(i),py(i),lift(i));
  if(this.sel!=null){const x=px(this.sel),y=py(this.sel)-2;c.strokeStyle='#ffd43b';c.lineWidth=1;c.strokeRect(x-8.5,y-8.5,17,17);
   this.mine().filter(m=>m[0]===this.sel).forEach(m=>{const x=px(m[1]),y=py(m[1]);if(this.b[m[1]]){c.strokeStyle='#c62a2f';c.strokeRect(x-8.5,y-8.5,17,17);}else{R(c,x-2,y-2,5,5,'#1f7a6c');R(c,x-1,y-1,3,3,'#7fe0b0');}});}
  /* the keyboard's choice */
  if(rt.selId&&String(rt.selId).startsWith('q')&&!rt.isAuto()){const i=+String(rt.selId).slice(1),x=px(i),y=py(i);c.strokeStyle='#2f6cb8';c.strokeRect(x-9.5,y-9.5,19,19);}
  /* whose move */
  const herTurn=this.turn==='her';if(yi){frame(c,245,72,72,20,'#fdf8ec');piece(c,herTurn?'K':'k',255,82);wtxt(c,herTurn?'You':WHO,289,82,K,9);}else{frame(c,248,74,68,22,'#fdf8ec');piece(c,herTurn?'K':'k',260,85);wtxt(c,herTurn?'You':WHO,290,85,K,9);}
  /* Little Five's bubble: the piece, an arrow, the square he means blinking on the board; Sister One's cross says no */
  if(TG&&(this.adv||this.oops>0)&&!this.done){const x=250,y=99,w=this.adv?56:22,h=26;frame(c,x,y,w,h,'#fff');R(c,x+26,y+h-1,6,4,K);R(c,x+27,y+h-1,4,3,'#fff');if(!this.adv){R(c,x+26,y+h-1,6,4,'rgba(0,0,0,0)');}
   if(this.adv){piece(c,this.adv.p,x+12,y+13);c.save();c.translate(x+29,y+13);c.rotate(Math.PI/2);glyph(c,'arrow',-3,0);c.restore();glyph(c,'bang',x+46,y+13);
    if(Math.floor(t*4)&1){const q=this.adv.m[1],a=px(q),b=py(q);[[-7,-7],[4,-7],[-7,6],[4,6]].forEach(([dx,dy])=>R(c,a+dx,b+dy,4,1.5,'#e0842a'));[[-7,-7],[6.5,-7],[-7,4],[6.5,4]].forEach(([dx,dy])=>R(c,a+dx,b+dy,1.5,4,'#e0842a'));}}
   else glyph(c,'ask',x+8,y+13);}
  if(yi){if(TG&&this.adv&&this.adv.t>0.9&&this.adv.t<3.4)this.picBubble(c,'wrong');else if(this.pic)this.picBubble(c,this.pic);}else if(this.msg)this.bubble(c,this.msg);
  if(this.done&&this.showWin){/* the move that would have won */const [f,to]=this.showWin;c.strokeStyle='#2e8b57';c.lineWidth=2;c.beginPath();c.moveTo(px(f),py(f));c.lineTo(px(to),py(to));c.stroke();c.lineWidth=1;}};
 g.bubble=function(c,s){const ls=wrap(c,s,90),h=ls.length*11+8;frame(c,4,28,98,h,'#fff');R(c,40,28+h-1,6,4,K);R(c,41,28+h-1,4,3,'#fff');
  ls.forEach((l,i)=>wtxt(c,l,53,37.5+i*11,K,9));};
 /* Sister One's bubble: pieces and small pictures, never words */
 g.picBubble=function(c,k){const items=PICS[k]||[];let w=8;items.forEach(it=>{w+=(GLYPH[it]?GLYPH[it][0].length:14)+5;});w=Math.max(30,w);
  const h=26,x=4,y=28;frame(c,x,y,w,h,'#fff');R(c,x+14,y+h-1,6,4,K);R(c,x+15,y+h-1,4,3,'#fff');
  let cx=x+Math.round((w-(items.reduce((n,it)=>n+(GLYPH[it]?GLYPH[it][0].length:14)+5,0)-5))/2);items.forEach(it=>{if(GLYPH[it])cx+=glyph(c,it,cx,y+h/2)+5;else{piece(c,it,cx+7,y+h/2);cx+=19;}});};
 g.allLines=function(){return yi?[]:Object.keys(LINES).map(k=>['lau',LINES[k]]);};
 return g;
}
MiniGames.register('xiangqi',()=>make(false));
MiniGames.register('xiangqi-yi',()=>make(true));
})();
