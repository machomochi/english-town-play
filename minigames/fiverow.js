/* EnglishTown fun break: Five in a Row with Old Mr Jin (City Garden chess tables, March). plans/03-march/march-plan.md, "Fun breaks".
   The real game (gomoku) on a 15 by 15 board: she is black and goes first, Mr Jin is white; the first to get five or more
   stones in a line (across, down or slanting) wins. No writing anywhere: black and white stones on a wooden board.
   Mr Jin is our own small computer player (no download): he scores every empty point next to the stones for what it makes
   for him and what it stops for her. Level 1 Easy (he often misses the best point), 2 Normal, 3 Hard (he also checks her
   best answer to each of his top points). The level goes up after two good rounds, like every game.
   Controls ('walk'): the arrows, W A S D or the joystick move the ring (her next stone), E or the action button puts it
   down; a tap moves the ring there, a second tap on the same point puts the stone down.
   On the fun frame (fun.js): no hearts, a best score (fewest stones to win), a stamp, at most 2 coins.
   Needs minigames.js and fun.js loaded first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register||!MiniGames.fun)return;
const {W,H,K,R,txt,wtxt,frame,pick,person,Sound}=MiniGames.lib;
const N=15,SP=11,BX=Math.round(160-7*SP),BY=12;           /* 15 points, 11 px apart: the board is 154 px square */
const JIN={k:K,h:'#e8e8e8',s:'#e8c4a0',p:'#3d5a9a',b:'#2b2b2b',sheet:'passer-lee'};
const DIRS=[[1,0],[0,1],[1,1],[1,-1]];
const STR=[null,{name:'Easy',top:5,miss:0.45},{name:'Normal',top:1,miss:0.08},{name:'Hard',top:1,miss:0,look:true}];
const at=(b,c,r)=>c<0||r<0||c>=N||r>=N?-1:b[r*N+c];
/* what a stone at (c,r) does for player p: every run of five points through it with none of the other player's stones counts,
   more for each of p's stones already in it (gaps count too: X X . X X). Five makes 100000. */
const T=[0,1,10,90,1200,100000];
function lineScore(b,c,r,p){let s=0;const q=3-p;
 for(const [dc,dr] of DIRS)for(let k=-4;k<=0;k++){let m=1,ok=true;
  for(let j=0;j<5;j++){const o=k+j;if(o===0)continue;const v=at(b,c+dc*o,r+dr*o);if(v<0||v===q){ok=false;break;}if(v===p)m++;}
  if(ok)s+=T[m];}
 return s;}
function five(b,c,r){const p=at(b,c,r);if(p<=0)return false;
 for(const [dc,dr] of DIRS){let n=1,k=1;while(at(b,c+dc*k,r+dr*k)===p){n++;k++;}k=1;while(at(b,c-dc*k,r-dr*k)===p){n++;k++;}if(n>=5)return true;}return false;}
/* empty points within two of a stone (the middle if the board is empty), best first for player p */
function ranked(b,p){const out=[],q=3-p;let any=false;
 for(let r=0;r<N;r++)for(let c=0;c<N;c++){if(b[r*N+c])continue;let near=false;
  for(let dr=-2;dr<=2&&!near;dr++)for(let dc=-2;dc<=2;dc++)if(at(b,c+dc,r+dr)>0){near=true;break;}
  if(!near)continue;any=true;const at2=lineScore(b,c,r,p),df=lineScore(b,c,r,q);out.push({i:r*N+c,s:at2+(df>=100000?df*0.95:df*0.7)});}
 if(!any)return [{i:7*N+7,s:0}];return out.sort((a,b)=>b.s-a.s);}
function choose(b,p,st){const rs=ranked(b,p);if(!rs.length)return -1;
 if(rs[0].s>=100000)return rs[0].i;                                   /* a win is never missed */
 if(st.look){/* Hard: of his best points, the one that leaves her the weakest best answer */
  let best=rs[0].i,bv=-Infinity;for(const m of rs.slice(0,8)){const n=b.slice();n[m.i]=p;if(five(n,m.i%N,(m.i/N)|0))return m.i;
   const her=ranked(n,3-p)[0],v=m.s-(her?her.s*0.9:0);if(v>bv){bv=v;best=m.i;}}return best;}
 if(Math.random()<st.miss){const k=Math.min(rs.length,st.top+4);return rs[Math.floor(Math.random()*k)].i;}
 return rs[Math.floor(Math.random()*Math.min(rs.length,st.top))].i;}

MiniGames.titles.fiverow='Five in a Row';
MiniGames.register('fiverow',function(){
 const g={voice:'nar',controls:'walk',cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:'FIVE IN A ROW',hearHint:false,hintKey:false,
  card:{host:'Old Mr Jin',goal:'Get five stones in a row before he does.'}};
 g.makeWords=function(list,ctx,opts){this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));return [];};
 g.init=function(rt){this.rt=rt;MiniGames.fun(rt,this,{better:'less',unit:n=>n+(n===1?' stone':' stones'),hud:c=>this.hud(c)});
  this.b=new Array(N*N).fill(0);this.cur={c:7,r:7};this.p={x:7,y:7};this.turn='her';this.think=0;this.last=-1;this.mine=0;this.win=null;this.done=false;this.over=0;this.autoT=0;this.str=STR[this.level];};
 g.begin=function(){};
 g.drawHelp=function(){};
 g.setCur=function(c,r){this.cur={c:Math.max(0,Math.min(N-1,c)),r:Math.max(0,Math.min(N-1,r))};this.p={x:this.cur.c,y:this.cur.r};};
 g.onDir=function(a){if(this.done)return;const d={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[a];if(d){this.setCur(this.cur.c+d[0],this.cur.r+d[1]);Sound.pick&&Sound.pick();}};
 g.onAct=function(){this.put();};
 g.onTap=function(x,y){if(this.done)return;const c=Math.round((x-BX)/SP),r=Math.round((y-BY)/SP);if(c<0||r<0||c>=N||r>=N)return;
  if(c===this.cur.c&&r===this.cur.r)this.put();else{this.setCur(c,r);Sound.pick&&Sound.pick();}};
 /* the big button beside the board puts her stone down too (a thumb never has to hit an 11 px point twice) */
 g.targets=function(){return this.done||this.turn!=='her'?[]:[{id:'put',x:248,y:84,w:66,h:28}];};
 g.pick=function(id){if(id==='put')this.put();};
 g.put=function(){if(this.done||this.turn!=='her'||this.rt.state!=='play')return;const i=this.cur.r*N+this.cur.c;if(this.b[i]){Sound.boing&&Sound.boing();return;}
  this.b[i]=1;this.last=i;this.mine++;Sound.place&&Sound.place();
  if(five(this.b,this.cur.c,this.cur.r)){this.end(true);return;}
  if(this.b.every(x=>x)){this.end(null);return;}
  this.turn='jin';this.think=0.5+Math.random()*0.5;};
 g.jinMove=function(){const i=choose(this.b,2,this.str);if(i<0){this.end(null);return;}this.b[i]=2;this.last=i;this.turn='her';Sound.pop&&Sound.pop();
  if(five(this.b,i%N,(i/N)|0)){this.end(false);return;}if(this.b.every(x=>x))this.end(null);};
 g.end=function(won){this.done=true;this.win=won;this.over=won===false?2.2:1.6;
  if(won)this.rt.fxRight(BX+this.cur.c*SP,BY+this.cur.r*SP);else if(won===false)Sound.wrong();
  this.res={won:!!won,score:won?this.mine:null,text:won?'Five in a row! You win!':won===false?'Mr Jin got five in a row':'The board is full: a draw!'};};
 g.update=function(dt){const rt=this.rt;
  if(this.over>0){this.over-=dt;if(this.over<=0)rt.funEnd(this.res);return;}
  if(this.done)return;
  if(this.turn==='jin'){this.think-=dt;if(this.think<=0)this.jinMove();return;}
  /* self-play (the checks): a strong move (in a sloppy run, often a random one) */
  if(rt.isAuto()){this.autoT-=dt;if(this.autoT>0)return;this.autoT=0.3;
   let i=choose(this.b,1,STR[3]);if(rt.err&&Math.random()<rt.err){const e=[];this.b.forEach((v,k)=>{if(!v)e.push(k);});i=pick(e);}
   this.setCur(i%N,(i/N)|0);this.put();}};
 g.hud=function(c){frame(c,4,4,70,16,'#fdf8ec');wtxt(c,this.str.name,39,12,K,9);};
 function stone(c,x,y,p){const col=p===1?'#1e1e1e':'#f4f1ea',hi=p===1?'#5a5a5a':'#ffffff';
  R(c,x-3,y-4,7,9,K);R(c,x-4,y-3,9,7,K);R(c,x-2,y-3,5,7,col);R(c,x-3,y-2,7,5,col);R(c,x-2,y-2,2,1,hi);R(c,x-2,y-1,1,1,hi);}
 g.draw=function(c,t){const rt=this.rt;
  /* City Garden: a gravel path, a hedge, the stone chess table under a tree */
  /* the painted stone tables under the banyan (also in Chinese Chess); the code-drawn path only while it loads */
  const pt=MiniGames.lib.paint(c,'assets/world/bg-pairs.png');
  if(!pt){R(c,0,0,W,H,'#cdbf9e');for(let y=0;y<H;y+=6)for(let x=(y%12)?3:0;x<W;x+=9)R(c,x,y,2,1,'#bfb08c');
  R(c,0,0,W,12,'#4f7a3a');for(let x=0;x<W;x+=12)R(c,x,10,10,4,'#3e6a2e');}
  person(c,40,120,JIN,0,false,true);if(!pt)R(c,22,120,36,5,'#8a7a62');
  /* the board */
  frame(c,BX-8,BY-8,14*SP+16,14*SP+16,'#e2b874','#8a5a32');
  for(let k=0;k<N;k++){R(c,BX,BY+k*SP,14*SP+1,1,'#7a4a24');R(c,BX+k*SP,BY,1,14*SP+1,'#7a4a24');}
  [[3,3],[11,3],[7,7],[3,11],[11,11]].forEach(([cc,rr])=>R(c,BX+cc*SP-1,BY+rr*SP-1,3,3,'#7a4a24'));
  for(let i=0;i<N*N;i++)if(this.b[i])stone(c,BX+(i%N)*SP,BY+((i/N)|0)*SP,this.b[i]);
  if(this.last>=0){const x=BX+(this.last%N)*SP,y=BY+((this.last/N)|0)*SP;R(c,x,y,1,1,'#d2483c');R(c,x-1,y,1,1,'#d2483c');}
  /* her ring */
  if(!this.done&&this.turn==='her'){const x=BX+this.cur.c*SP,y=BY+this.cur.r*SP,a=Math.sin(t*6)>0?'#2f6cb8':'#5aa0d8',free=!this.b[this.cur.r*N+this.cur.c];
   R(c,x-5,y-5,11,1,a);R(c,x-5,y+5,11,1,a);R(c,x-5,y-5,1,11,a);R(c,x+5,y-5,1,11,a);if(free){c.globalAlpha=0.45;stone(c,x,y,1);c.globalAlpha=1;}}
  /* whose turn, and the button */
  frame(c,248,52,66,22,'#fdf8ec');stone(c,262,63,this.turn==='her'?1:2);if(this.turn==='jin'&&!this.done){for(let k=0;k<3;k++)if(Math.floor(t*3)%3>=k)R(c,276+k*6,62,3,3,K);}
  if(!this.done&&this.turn==='her'){frame(c,248,84,66,28,'#f4ecd8');R(c,249,108,64,3,'#d9cdb3');R(c,267,90,3,7,K);for(let r=0;r<4;r++)R(c,265+r,97+r,7-r*2,1,K);stone(c,290,98,1);}
  /* the line of five */
  if(this.done&&this.win!=null){const p=this.win?1:2;for(let i=0;i<N*N;i++)if(this.b[i]===p&&five(this.b,i%N,(i/N)|0)){const x=BX+(i%N)*SP,y=BY+((i/N)|0)*SP;R(c,x-5,y+5,11,1,'#e0a030');}}};
 g.allLines=function(){return [];};
 return g;
});
})();
