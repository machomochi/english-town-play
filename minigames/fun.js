/* EnglishTown mini-games: the frame for just-for-fun breaks (plans/mini-games/minigame-ideas.md, "Just-for-fun games", Daniel 16-17 Dec).
   A fun break has no hearts and no word test, never blocks the day, and pays a few coins at most. It still runs on the shared
   runner, so pause, the title card, the phone frame, Again / Go on and self-play are the same as in every game.
   A fun game calls MiniGames.fun(rt, g, o) at the top of its init(rt), and ends a round with rt.funEnd({won, score, text}) (score null: a game with no score, e.g. a won chess game).
     o.unit       how a score reads on the card: s => '12 stones' (default: the number)
     o.better     'more' (a bigger score is better, default) or 'less' (a smaller one, e.g. seconds)
     o.hud(c, rt) draws the game's own score where the hearts would be (optional)
   The best score and a stamp (first win) are kept in the main save, in the game's own entry: S.games[name].best and .stamp
   (added when missing, so old saves keep working). The level still goes up after two good rounds, like every game.
   Coins: 1 for a win and 1 more for a new best; never more than 2 a round.
   Needs minigames.js loaded first. Plain script, offline. */
(function(){
'use strict';
const MG=window.MiniGames;if(!MG||!MG.lib)return;
const L=MG.lib,{W,H,K,R,txt,wtxt,frame}=L;
function stamp(c,x,y,s){c.save();c.translate(x,y);c.rotate(-0.12);const w=Math.ceil(L.txtW(c,s,13.5))+12;R(c,-w/2,-10,w,20,'#d2483c');R(c,-w/2+2,-8,w-4,16,'#fdf8ec');txt(c,s,0,0,'#d2483c',13.5);c.restore();}
MG.fun=function(rt,g,o){o=o||{};g.fun=true;
 const unit=o.unit||(s=>String(s)),less=o.better==='less';
 rt.dir.q=[];rt.dir.finale=true;rt.funRes=null;
 /* one open "turn" for the whole round, so the runner and the checks see a round in play (there is no question to answer) */
 const turn=()=>({word:{id:rt.name||'fun',t:''},phase:'fun',missed:false,start:rt.t||0,fun:true});rt.turn=turn();
 rt.funEnd=function(r){if(this.funRes||this.state!=='play')return;this.funRes=r||{};if(!r.won)this.lives=0;this.endRound();};
 rt.drawHud=function(c){if(o.hud)o.hud(c,this);};
 rt.resultSpots=function(){return [];};
 rt.makeResult=function(quit){const r=this.funRes||{},gs=this.gsave||{},won=!quit&&!!r.won,has=r.score!=null,sc=has?r.score:0;
  if(!this.resMade){const prev=gs.best;this.funBetter=won&&has&&(prev==null||(less?sc<prev:sc>prev));this.funFirst=prev==null;}
  const better=!!this.funBetter;
  if(!this.resMade){this.resMade=true;if(better&&this.gsave)this.gsave.best=sc;if(won&&this.gsave&&!this.gsave.stamp)this.gsave.stamp=1;
   if(won&&!quit){this.payCoin(160,90);if(better&&!this.funFirst)this.payCoin(170,90);}}
  const coins=Math.min(2,this.bank+this.jar+this.jarPending);
  return {score:won?1:0,total:1,missed:[],missedIds:[],right:[],helped:[],stars:quit?0:won?3:1,perfect:won,failed:!won&&!quit,coins,noHeart:true,quit:!!quit,
   game:this.name,level:this.level,rounds:this.round,words:[],bestStreak:0,fun:true,won,points:has?sc:null,best:this.gsave?this.gsave.best:sc,newBest:better,text:r.text||''};};
 /* coins from a fun round reach the jar before the card shows them */
 const show=rt.showResult;rt.showResult=function(){if(this.state==='result')return;this.makeResult(false);this.jar+=this.jarPending;this.jarPending=0;this.resMade=true;show.call(this);this.res=this.makeResult(false);};
 const again=rt.again;rt.again=function(){this.resMade=false;this.funRes=null;this.funBetter=false;again.call(this);this.turn=turn();};
 rt.drawResult=function(c){const r=this.res||this.makeResult(false),k=L.keysHints();
  c.globalAlpha=0.8;R(c,0,0,W,H,'#14161c');c.globalAlpha=1;
  frame(c,40,6,240,168,'#fdf8ec');R(c,41,7,238,18,'#8e1c22');txt(c,r.text||(r.won?'Well done!':'Good try!'),160,16,'#fff',13.5);
  if(o.card)o.card(c,this,r);
  if(r.won&&r.points!=null)txt(c,unit(r.points),160,72,'#3b2a4d',20);
  if(r.best!=null)wtxt(c,'Best: '+unit(r.best),160,96,'#5d5850',10);
  if(r.newBest)stamp(c,160,118,'NEW BEST!');else if(r.won)wtxt(c,'Stamp collected',160,118,'#8a5a32',9);
  const b=this.resultButtons(),on=Math.sin(this.t*4)>0.6,ready=this.stateT>=0.8;
  if(r.coins){if(L.bigCoin)L.bigCoin(c,149,141);else{R(c,145,136,9,10,K);R(c,146,137,7,8,'#ffd43b');}txt(c,'+'+r.coins,158,141,'#8a5a32',13.5,'left');} /* the round coin of every result card (text check 16 Dec) */
  frame(c,b.again.x,b.again.y,b.again.w,b.again.h,'#f4ecd8');wtxt(c,'Again',b.again.x+b.again.w/2,b.again.y+b.again.h/2,K,10);
  frame(c,b.go.x,b.go.y,b.go.w,b.go.h,ready&&on?'#25917f':'#1f7a6c');txt(c,'Go on',b.go.x+b.go.w/2-(k?9:0),b.go.y+b.go.h/2,'#fff',13.5);
  if(k)L.keycap(c,b.go.x+b.go.w-21,b.go.y+3,'E',true,false,this.t);
  if(k&&this.resultSel>=0){const q=this.resultSel===0?b.again:b.go;c.strokeStyle='#ffd43b';c.lineWidth=2;c.strokeRect(q.x-2,q.y-2,q.w+4,q.h+4);c.lineWidth=1;}};
};
})();
