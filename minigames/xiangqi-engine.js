/* EnglishTown: a small Chinese chess (xiangqi) engine for Grandpa Lau (minigames/xiangqi.js) and the puzzle maker
   (game/tools/xiangqi-puzzles.js). Our own code: no outside engine, nothing to download, runs offline in a plain script.
   The board is 90 squares, 9 columns by 10 rows, row 0 at the top (black's side), row 9 at the bottom (red, hers).
   Pieces: K general, A advisor, B elephant, N horse, R chariot, C cannon, P soldier; capitals red, small letters black.
   Xiangqi.start()               the opening position (an array of 90, '' for empty)
   Xiangqi.moves(b, red)         every legal move for a side: [from, to] pairs (a move that leaves your general in check, or
                                 the two generals facing each other on an open file, is not legal)
   Xiangqi.play(b, m)            a new board with the move made
   Xiangqi.inCheck(b, red)       is that side's general attacked?
   Xiangqi.best(b, red, o)       the computer's move: o.depth (1 to 5), o.ms (time limit), o.noise (random points added, so a
                                 weak Grandpa Lau makes human mistakes), o.blunder (chance of a random legal move)
   Xiangqi.mateIn(b, red, n)     the moves that force checkmate within n of her moves (n = 1 or 2), for the puzzles
   Losing every legal move (checkmate, or no move at all) loses the game, as in the real rules.
   Works in a browser (window.Xiangqi) and in node (module.exports). */
(function(root){
'use strict';
const IDX=(c,r)=>r*9+c,COL=i=>i%9,ROW=i=>(i/9)|0;
const isRed=p=>p&&p===p.toUpperCase(),side=(p,red)=>!!p&&isRed(p)===red;
const ORTH=[[1,0],[-1,0],[0,1],[0,-1]],DIAG=[[1,1],[1,-1],[-1,1],[-1,-1]];
const HORSE=[[1,2,0,1],[-1,2,0,1],[1,-2,0,-1],[-1,-2,0,-1],[2,1,1,0],[2,-1,1,0],[-2,1,-1,0],[-2,-1,-1,0]];
function start(){const b=Array(90).fill('');const back='RNBAKABNR';
 for(let c=0;c<9;c++){b[IDX(c,0)]=back[c].toLowerCase();b[IDX(c,9)]=back[c];}
 b[IDX(1,2)]='c';b[IDX(7,2)]='c';b[IDX(1,7)]='C';b[IDX(7,7)]='C';
 for(let c=0;c<9;c+=2){b[IDX(c,3)]='p';b[IDX(c,6)]='P';}return b;}
const inB=(c,r)=>c>=0&&c<9&&r>=0&&r<10;
const palace=(c,r,red)=>c>=3&&c<=5&&(red?r>=7:r<=2);
const ownHalf=(r,red)=>red?r>=5:r<=4;
/* every move a piece could make, before the check rule */
function pseudo(b,i,out){const p=b[i];if(!p)return;const red=isRed(p),c=COL(i),r=ROW(i),t=p.toUpperCase();
 const add=(cc,rr)=>{if(!inB(cc,rr))return false;const q=b[IDX(cc,rr)];if(q&&isRed(q)===red)return false;out.push([i,IDX(cc,rr)]);return !q;};
 if(t==='K'){ORTH.forEach(([dc,dr])=>{if(palace(c+dc,r+dr,red))add(c+dc,r+dr);});}
 else if(t==='A'){DIAG.forEach(([dc,dr])=>{if(palace(c+dc,r+dr,red))add(c+dc,r+dr);});}
 else if(t==='B'){DIAG.forEach(([dc,dr])=>{const cc=c+2*dc,rr=r+2*dr;if(inB(cc,rr)&&ownHalf(rr,red)&&!b[IDX(c+dc,r+dr)])add(cc,rr);});}
 else if(t==='N'){HORSE.forEach(([dc,dr,lc,lr])=>{const lc2=c+lc,lr2=r+lr;if(inB(lc2,lr2)&&!b[IDX(lc2,lr2)])add(c+dc,r+dr);});}
 else if(t==='R'){ORTH.forEach(([dc,dr])=>{let cc=c+dc,rr=r+dr;while(inB(cc,rr)){if(!add(cc,rr))break;cc+=dc;rr+=dr;}});}
 else if(t==='C'){ORTH.forEach(([dc,dr])=>{let cc=c+dc,rr=r+dr,jumped=false;while(inB(cc,rr)){const q=b[IDX(cc,rr)];
   if(!jumped){if(!q)out.push([i,IDX(cc,rr)]);else jumped=true;}else if(q){if(isRed(q)!==red)out.push([i,IDX(cc,rr)]);break;}cc+=dc;rr+=dr;}});}
 else if(t==='P'){const f=red?-1:1;add(c,r+f);if(!ownHalf(r,red)){add(c-1,r);add(c+1,r);}}}
function king(b,red){const k=red?'K':'k';for(let i=0;i<90;i++)if(b[i]===k)return i;return -1;}
/* is square i attacked by the side "byRed"? (also true when the two generals face each other) */
function attacked(b,i,byRed){const c=COL(i),r=ROW(i);
 for(const [dc,dr] of ORTH){let cc=c+dc,rr=r+dr,n=0;while(inB(cc,rr)){const q=b[IDX(cc,rr)];if(q){
    if(side(q,byRed)){const t=q.toUpperCase();if(n===0&&(t==='R'||(t==='K'&&dc===0)))return true;if(n===1&&t==='C')return true;}
    n++;if(n>1)break;}cc+=dc;rr+=dr;}}
 /* horses: a horse at (c+dc, r+dr) reaches here if its leg (next to the horse, toward here) is empty */
 for(const [dc,dr] of [[1,2],[-1,2],[1,-2],[-1,-2],[2,1],[2,-1],[-2,1],[-2,-1]]){const hc=c+dc,hr=r+dr;if(!inB(hc,hr))continue;const q=b[IDX(hc,hr)];
  if(q&&side(q,byRed)&&q.toUpperCase()==='N'){const lc=hc-Math.sign(dc)*(Math.abs(dc)===2?1:0),lr=hr-Math.sign(dr)*(Math.abs(dr)===2?1:0);if(!b[IDX(lc,lr)])return true;}}
 /* soldiers */
 const f=byRed?1:-1;let q=inB(c,r+f)?b[IDX(c,r+f)]:'';if(q&&side(q,byRed)&&q.toUpperCase()==='P')return true;
 for(const dc of [-1,1]){if(!inB(c+dc,r))continue;q=b[IDX(c+dc,r)];if(q&&side(q,byRed)&&q.toUpperCase()==='P'&&!ownHalf(r,byRed))return true;}
 /* a general next to it (only matters inside the palace) */
 for(const [dc,dr] of ORTH){if(!inB(c+dc,r+dr))continue;q=b[IDX(c+dc,r+dr)];if(q&&side(q,byRed)&&q.toUpperCase()==='K')return true;}
 return false;}
function inCheck(b,red){const k=king(b,red);return k<0||attacked(b,k,!red);}
function play(b,m){const n=b.slice();n[m[1]]=n[m[0]];n[m[0]]='';return n;}
function moves(b,red){const out=[],ok=[];for(let i=0;i<90;i++)if(side(b[i],red))pseudo(b,i,out);
 for(const m of out){const n=play(b,m);if(!inCheck(n,red))ok.push(m);}return ok;}
/* ---------- the computer player ---------- */
const VAL={K:0,A:20,B:20,N:40,R:90,C:45,P:10};
function score(b){/* from red's side, in tenths of a soldier */let s=0;
 for(let i=0;i<90;i++){const p=b[i];if(!p)continue;const red=isRed(p),t=p.toUpperCase(),r=ROW(i),c=COL(i);let v=VAL[t];
  if(t==='P'){const adv=red?9-r:r;if(adv>=5)v+=10+(c>=2&&c<=6?4:0)+(adv>=7&&adv<=8?4:0);}
  else if(t==='N'||t==='C'){v+=4-Math.abs(4-c);if(t==='N'&&(red?r<=6:r>=3))v+=3;}
  else if(t==='R'){v+=(red?r<=4:r>=5)?4:0;}
  s+=red?v:-v;}return s;}
const MATE=10000;
function ordered(b,ms){return ms.map(m=>{const q=b[m[1]];return [q?VAL[q.toUpperCase()]*10-VAL[b[m[0]].toUpperCase()]:0,m];}).sort((x,y)=>y[0]-x[0]).map(x=>x[1]);}
function search(b,red,depth,alpha,beta,st,ply){
 if(++st.n%2048===0&&Date.now()>st.end)st.stop=true;if(st.stop)return 0;
 if(depth<=0&&!inCheck(b,red))return quies(b,red,alpha,beta,st,4);
 const ms=moves(b,red);if(!ms.length)return -MATE+ply;
 if(depth<=0)depth=1;   /* in check at the horizon: look one move further */
 let best=-Infinity;for(const m of ordered(b,ms)){const v=-search(play(b,m),!red,depth-1,-beta,-alpha,st,ply+1);if(st.stop)return 0;
  if(v>best)best=v;if(v>alpha)alpha=v;if(alpha>=beta)break;}return best;}
function quies(b,red,alpha,beta,st,left){const stand=(red?1:-1)*score(b);if(stand>=beta||left<=0)return stand;if(stand>alpha)alpha=stand;
 const caps=[];for(let i=0;i<90;i++)if(side(b[i],red)){const o=[];pseudo(b,i,o);o.forEach(m=>{if(b[m[1]])caps.push(m);});}
 for(const m of ordered(b,caps)){const n=play(b,m);if(inCheck(n,red))continue;const v=-quies(n,!red,-beta,-alpha,st,left-1);if(v>=beta)return v;if(v>alpha)alpha=v;}
 return alpha;}
function best(b,red,o){o=o||{};const ms=moves(b,red);if(!ms.length)return null;
 if(o.blunder&&Math.random()<o.blunder)return ms[Math.floor(Math.random()*ms.length)];
 const st={n:0,end:Date.now()+(o.ms||800),stop:false},maxD=Math.max(1,Math.min(6,o.depth||3)),noise=o.noise||0;
 let pick=ms[0],order=ordered(b,ms);
 for(let d=1;d<=maxD;d++){let bestV=-Infinity,bestM=null;const vals=[];
  for(const m of order){const v=-search(play(b,m),!red,d-1,-Infinity,Infinity,st,1)+(noise?Math.random()*noise:0);if(st.stop)break;vals.push([v,m]);if(v>bestV){bestV=v;bestM=m;}}
  if(st.stop&&d>1)break;if(bestM)pick=bestM;order=vals.sort((x,y)=>y[0]-x[0]).map(x=>x[1]).concat(order.filter(m=>!vals.some(x=>x[1]===m)));
  if(bestV>MATE-50)break;}
 return pick;}
/* ---------- puzzles ---------- */
function mated(b,red){return moves(b,red).length===0;}
function mateIn(b,red,n){const out=[];for(const m of moves(b,red)){const a=play(b,m);
  if(mated(a,!red)){out.push(m);continue;}
  if(n>=2){const rs=moves(a,!red);if(rs.length&&rs.every(r=>{const c=play(a,r);return moves(c,red).some(m2=>mated(play(c,m2),!red));}))out.push(m);}}
 return out;}
const X={start,moves,play,inCheck,best,mateIn,mated,score,king,IDX,COL,ROW,isRed,pseudo,attacked};
if(typeof module!=='undefined'&&module.exports)module.exports=X;
if(root)root.Xiangqi=X;
})(typeof window!=='undefined'?window:null);
