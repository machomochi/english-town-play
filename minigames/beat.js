/* EnglishTown fun break: Busker Beat (Central Square, the fountain, with Finn; March). plans/03-march/march-plan.md, "Fun breaks".
   Finn plays his guitar and she plays along: notes slide in on four strings, and she plays each string as its note reaches
   the line. Three songs, one per level, each faster: our own little tunes (written here, played by the game's own sound).
   A stray tap or a missed note counts against her; the score is how much of the song she played right, in percent.
   Seven in ten (70%) is a good round. No English.
   Controls ('four', like Minibus Run): tap a string, or the arrows: up = top string, left = second, right = third,
   down = bottom string (the arrow is drawn at the start of each string).
   On the fun frame (fun.js): no hearts, a best score, a stamp, at most 2 coins. Needs minigames.js and fun.js. Offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register||!MiniGames.fun)return;
const {W,H,K,R,txt,wtxt,frame,pick,person,Sound}=MiniGames.lib;
const LANE_Y=[34,59,84,109],HIT=96,X0=72,X1=250,LEAD=2.2;            /* a note is seen LEAD seconds before it is played */
const PITCH=[784,659,587,523],COL=['#d2483c','#e0a030','#2e8b57','#2f6cb8'],KEYS=['up','left','right','down'];
const ROOT=[131,110,87,98];                                            /* Finn's chords: C, A minor, F, G, one a bar */
/* the songs: one letter for each half beat, 0 to 3 a string, '.' a rest */
const SONGS=[null,
 {bpm:92, s:'0.1.2.3.2.1.0...1.1.2.2.3.2.1...0.2.1.3.0.2.1...3.2.1.0.1.2.3...'},
 {bpm:108,s:'01.2.32.1.0.12.3.2.10.2.3.21.0..0.1.23.2.1.0.31.2.0.1.2.3.2.1.0...'},
 {bpm:126,s:'0123.2101.2321.0.1032.1.2301.2.31.20.1.0123.3210.1.2.0.13.2.0....'}];
const FINN={k:K,h:'#c08a4e',s:'#f0c9a0',p:'#2f6cb8',b:'#3d3a34',sheet:'clerk'};

MiniGames.titles.beat='Busker Beat';
MiniGames.register('beat',function(){
 const g={voice:'nar',controls:'four',cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:'BUSKER BEAT',hearHint:false,hintKey:false,
  card:{host:'Finn',goal:'Play each note as it reaches the line.'}};
 g.makeWords=function(list,ctx,opts){this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));return [];};
 g.init=function(rt){this.rt=rt;MiniGames.fun(rt,this,{better:'more',unit:n=>n+'%',hud:c=>this.hud(c)});
  const S=SONGS[this.level],half=30/S.bpm;this.half=half;this.notes=[];
  S.s.split('').forEach((ch,i)=>{if(ch>='0'&&ch<='3')this.notes.push({lane:+ch,t:2+i*half,hit:false,miss:false});});
  this.len=2+S.s.length*half+0.6;this.t=0;this.hits=0;this.misses=0;this.stray=0;this.beatN=-1;this.flash=[0,0,0,0];this.fb=null;this.done=false;this.over=0;this.combo=0;};
 g.begin=function(){};
 g.drawHelp=function(){};
 g.play=function(l){const rt=this.rt;if(this.done||rt.state!=='play')return;this.flash[l]=0.15;
  let best=null,bd=1;for(const n of this.notes){if(n.lane!==l||n.hit||n.miss)continue;const d=Math.abs(n.t-this.t);if(d<bd){bd=d;best=n;}}
  if(best&&bd<=0.16){best.hit=true;this.hits++;this.combo++;Sound.tone(PITCH[l],0.25,'triangle',0.07);this.fb={s:bd<0.07?'great':'good',l,t:0.4};
   if(this.combo%8===0)rt.fxRight(HIT,LANE_Y[l]);}
  else{this.stray++;this.combo=0;Sound.tone(PITCH[l]*0.94,0.08,'square',0.025);this.fb={s:'off',l,t:0.3};}};
 g.onDir=function(a){const l=KEYS.indexOf(a);if(l>=0)this.play(l);};
 g.targets=function(){return this.done?[]:LANE_Y.map((y,l)=>({id:'s'+l,x:X0,y:y-12,w:X1-X0,h:25}));};
 g.pick=function(id){const l=+String(id).slice(1);if(l>=0&&l<4)this.play(l);};
 g.acc=function(){const all=this.notes.filter(n=>n.hit||n.miss).length+this.stray;return all?Math.round(this.hits/all*100):(this.done?0:100);};
 g.update=function(dt){const rt=this.rt;for(let i=0;i<4;i++)if(this.flash[i]>0)this.flash[i]-=dt;if(this.fb&&(this.fb.t-=dt)<=0)this.fb=null;
  if(this.over>0){this.over-=dt;if(this.over<=0){const a=this.acc();rt.funEnd({won:a>=70,score:a,text:a>=90?'Finn loves it! '+a+'%':a>=70?'Nice playing! '+a+'%':'Out of tune! '+a+'%'});}return;}
  if(this.done)return;
  this.t+=dt;
  /* Finn's strum on every beat */
  const b=Math.floor((this.t-2)/(this.half*2));if(b>this.beatN&&this.t>=2&&this.t<this.len-0.6){this.beatN=b;const root=ROOT[Math.floor(b/4)%4];Sound.tone(root,0.18,'triangle',0.05);Sound.tone(root*1.5,0.14,'triangle',0.03);}
  for(const n of this.notes)if(!n.hit&&!n.miss&&this.t>n.t+0.16){n.miss=true;this.misses++;this.combo=0;}
  if(this.t>=this.len){this.done=true;this.over=1.2;return;}
  /* self-play: each note on time (in a sloppy run, often missed or the wrong string) */
  if(rt.isAuto())for(const n of this.notes){if(!n.hit&&!n.miss&&!n.tried&&this.t>=n.t-0.02){n.tried=true;if(rt.err&&Math.random()<rt.err){if(Math.random()<0.5)this.play((n.lane+1)%4);}else this.play(n.lane);}}};
 g.hud=function(c){frame(c,4,4,62,16,'#fdf8ec');wtxt(c,this.acc()+'%',35,12,K,9);
  const p=Math.max(0,Math.min(1,this.t/this.len));frame(c,110,4,100,10,'#fdf8ec');R(c,111,5,Math.round(98*p),8,'#e0a030');};
 function arrow(c,x,y,d){/* a small arrow pointing up, left, right or down */
  for(let k=0;k<4;k++){const w=1+k*2;if(d==='up')R(c,x-k,y-3+k,w,1,K);if(d==='down')R(c,x-k,y+3-k,w,1,K);if(d==='left')R(c,x-3+k,y-k,1,w,K);if(d==='right')R(c,x+3-k,y-k,1,w,K);}}
 g.draw=function(c,t){const rt=this.rt;
  /* evening in the square: the fountain behind, string lights, Finn on his box with the guitar case open */
  R(c,0,0,W,H,'#3d4a6a');for(let x=6;x<W;x+=18){R(c,x,6+Math.round(Math.sin(x)*2),2,2,(Math.floor(t*2+x)%3)?'#ffe08a':'#fff6c0');}
  R(c,0,132,W,48,'#8a8270');for(let x=0;x<W;x+=16)R(c,x,132,1,48,'#7a7262');
  R(c,250,112,60,20,'#b9b2a4');R(c,256,100,48,14,'#b9b2a4');R(c,276,82,8,20,'#b9b2a4');for(let i=0;i<4;i++)R(c,272+i*4,76+((t*20+i*5)%10),2,3,'#9fd3f0');
  R(c,14,150,26,8,K);R(c,15,151,24,6,'#8a5a32');person(c,28,152,FINN,Math.abs(Math.sin(t*(this.done?2:6)))*1.5,false,true);
  R(c,22,138,14,5,'#a8743e');R(c,34,136,10,2,'#5e3a24');R(c,50,160,26,8,K);R(c,51,161,24,6,'#5a2a2a');R(c,56,160,3,2,'#ffd43b');R(c,64,161,3,2,'#ffd43b');
  /* the four strings, the line, the notes */
  frame(c,X0-4,LANE_Y[0]-14,X1-X0+8,LANE_Y[3]-LANE_Y[0]+28,'#2b2b38','#14161c');
  LANE_Y.forEach((y,l)=>{const fl=this.flash[l]>0;R(c,X0,y,X1-X0,fl?2:1,fl?'#fff':'#c8c0a8');frame(c,X0+1,y-8,16,16,'#fdf8ec');arrow(c,X0+9,y,KEYS[l]);});
  R(c,HIT-1,LANE_Y[0]-12,3,LANE_Y[3]-LANE_Y[0]+24,'#ffd43b');
  const sp=(X1-6-HIT)/LEAD;
  for(const n of this.notes){if(n.hit)continue;const x=HIT+(n.t-this.t)*sp;if(x<X0+18||x>X1-6)continue;const y=LANE_Y[n.lane];
   R(c,Math.round(x)-5,y-5,11,11,K);R(c,Math.round(x)-4,y-4,9,9,n.miss?'#6a6a72':COL[n.lane]);R(c,Math.round(x)-3,y-3,3,2,'#fff');}
  if(this.fb){const y=LANE_Y[this.fb.l]-8;const s=this.fb.s;if(s==='great'||s==='good'){R(c,HIT-6,y-1,13,13,s==='great'?'#ffd43b':'#fff6c0');R(c,HIT-3,y+5,3,2,K);R(c,HIT-1,y+6,2,2,K);R(c,HIT+1,y+3,2,4,K);R(c,HIT+3,y+2,2,2,K);}
   else{R(c,HIT-4,y+1,2,2,'#d2483c');R(c,HIT+2,y+1,2,2,'#d2483c');R(c,HIT-2,y+3,4,4,'#d2483c');R(c,HIT-4,y+7,2,2,'#d2483c');R(c,HIT+2,y+7,2,2,'#d2483c');}}
  /* the count-in before the first note */
  if(this.t<2&&!this.done){const n=3-Math.floor(this.t/0.67);if(n>0)txt(c,String(n),160,72,'#fff',20);}};
 g.allLines=function(){return [];};
 return g;
});
})();
