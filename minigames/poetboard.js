/* EnglishTown fun break: The Poet's Go Board (November, The Crossing, the end of the bar in the Dining Room, every day). Plan:
   plans/11-november/mini-games.md, "The fun breaks". Old Li left a game here in 762 and nobody finished it.
   Little puzzles with the stones of the game of Go, for somebody who has never played it. One rule, and it can be seen: a stone needs
   air, a free point beside it. His white stones have faces and breathe. Put a black stone on the last bit of air and they are hers.
     - In her tray lie as many black stones as the board needs: one, two, three, later six. He answers each of them as well as it
       can be done. With one point of air left the white stones are frightened; with none they jump into her bowl.
     - Too much air for the stones she has left: they laugh, grow feet and run off the board, and Old Li drinks a cup of tea to
       that. The same board comes back. Four cups in the pot; when they are gone, the evening is over.
     - Eight boards a round, the last one is his game from 762. Five are a good round. No clock.
   Levels: longer chases, stones given away to win more (one for five). No English to test.
   Every board is real Go and proved by a solver: N stones are enough against every defence, and N-1 are not. The boards are turned
   and mirrored at random. Not Five in a Row and not Grandpa Lau's chess: nobody plays a whole game here.
   Controls: a tap (or the mouse) on a point; or the arrow keys and E.
   Pictures: drawn here; the bar is the hotel's own (places/the-crossing-kit.js, guestform.js), the cat is the town's own.
   On the fun frame (fun.js): no hearts, a best score, a stamp, at most 2 coins.
   Needs minigames.js, parts.js, stage.js, fun.js and guestform.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage||!MiniGames.fun||!MiniGames.hotel)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,H=MiniGames.hotel,{pick,rnd,shuffle,Sound,pic}=L,{R,step,text,textW,panel,wood,INK,GOLD,TEAL}=P;
const LI='cxli',HER='nar',CAT='assets/world/nov-popup-cat.png',CUPS=4,WIN=5,TAU=Math.PI*2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,ease=k=>k<0?0:k>1?1:k*k*(3-2*k);

/* ---------- the rules of Go, small: 0 empty, 1 black (hers), 2 white. A point is y*n+x ---------- */
const GO=(function(){
 const near={},nb=(n,p)=>{const k=n*100+p;if(near[k])return near[k];const x=p%n,y=(p-x)/n,o=[];if(x)o.push(p-1);if(x<n-1)o.push(p+1);if(y)o.push(p-n);if(y<n-1)o.push(p+n);return near[k]=o;};
 /* the stones joined to this one, and the free points beside them: their air */
 const chain=(b,n,p)=>{const w=b[p],st=[p],seen={},lib=[];seen[p]=1;for(let i=0;i<st.length;i++)for(const q of nb(n,st[i])){if(seen[q])continue;if(b[q]===w){seen[q]=1;st.push(q);}else if(!b[q]){seen[q]=1;lib.push(q);}}return {st,lib};};
 /* one stone goes down: null if it may not (taken, no air of its own, or straight back into a ko) */
 const play=(b,n,p,w,ko)=>{if(p<0)return {b,took:[],ko:-1};if(b[p]||p===ko)return null;const o=b.slice();o[p]=w;let took=[];for(const q of nb(n,p))if(o[q]===3-w){const c=chain(o,n,q);if(!c.lib.length){c.st.forEach(s=>o[s]=0);took=took.concat(c.st);}}const me=chain(o,n,p);if(!me.lib.length)return null;return {b:o,took,ko:took.length===1&&me.st.length===1&&me.lib.length===1?took[0]:-1};};
 const all=(b)=>{const o=[];for(let i=0;i<b.length;i++)if(!b[i])o.push(i);return o;};
 let memo={},size=0;const fresh=()=>{memo={};size=0;};
 /* can black, to move, take the stone on t with k stones or fewer, whatever white does? */
 const win=(b,n,t,k,ko)=>{if(b[t]!==2)return true;const c=chain(b,n,t);if(c.lib.length>k)return false;const key=b.join('')+'|'+k+'|'+ko+'|'+t;if(key in memo)return memo[key];let r=false;for(const p of blacks(b,n,c,k)){const m=play(b,n,p,1,ko);if(m&&holds(m,n,t,k-1)){r=true;break;}}if(++size>400000)fresh();return memo[key]=r;};
 /* where black may have to play: every move takes one point of air at most and white can always wait, so with no stone to spare it must be the air itself (in a long chase we only look there) */
 const blacks=(b,n,c,k)=>k===c.lib.length||k>3?c.lib:c.lib.concat(all(b).filter(p=>c.lib.indexOf(p)<0));
 /* what white can try: with one point of air left only running there or taking a black stone beside it can help */
 const whites=(b,n,t,ko)=>{const c=chain(b,n,t);if(c.lib.length===1&&ko!==c.lib[0]){const o=[-1,c.lib[0]],s={};for(const p of c.st)for(const q of nb(n,p))if(b[q]===1&&!s[q]){const d=chain(b,n,q);d.st.forEach(z=>s[z]=1);if(d.lib.length===1&&o.indexOf(d.lib[0])<0)o.push(d.lib[0]);}return o;}return [-1].concat(c.lib,all(b).filter(p=>c.lib.indexOf(p)<0));};
 /* white to move, black has k stones left: does black still take it, whatever white does? */
 const holds=(m,n,t,k)=>{if(m.b[t]!==2)return true;if(k<=0||chain(m.b,n,t).lib.length>k)return false;for(const p of whites(m.b,n,t,m.ko)){const r=play(m.b,n,p,2,m.ko);if(r&&!win(r.b,n,t,k,r.ko))return false;}return true;};
 /* the fewest stones black needs, up to max; 0 if it can't be done */
 const need=(b,n,t,max,ko)=>{for(let k=1;k<=max;k++)if(win(b,n,t,k,ko==null?-1:ko))return k;return 0;};
 const firsts=(b,n,t,k,ko)=>(k>3?chain(b,n,t).lib:all(b)).filter(p=>{const m=play(b,n,p,1,ko==null?-1:ko);return m&&holds(m,n,t,k-1);});
 /* white's best answer: one that gets away if there is one, else the one that lasts longest; it runs before it takes, it takes before it waits */
 const reply=(m,n,t,k)=>{let best=null;const w=whites(m.b,n,t,m.ko),c0=chain(m.b,n,t);/* in a long chase it only looks round its own air */const w1=k>3&&c0.lib.length>1?w.filter(p=>p<0||c0.lib.indexOf(p)>=0||nb(n,p).some(q=>c0.lib.indexOf(q)>=0)):w;for(const p of w1){const r=play(m.b,n,p,2,m.ko);if(!r)continue;const f=win(r.b,n,t,k,r.ko),c=chain(r.b,n,t),d=f?need(r.b,n,t,k,r.ko):0,v=(f?0:1000)+d*40+r.took.length*(f?1:30)+c.lib.length*6+(c.st.indexOf(p)>=0?5:0)+(p<0?-9:0);if(!best||v>best.v)best={v,p,r,free:!f};}return best;};
 return {nb,chain,play,win,holds,need,firsts,reply,fresh,all};
})();

/* the boards: X black, O the white stones to take, o other white stones; "/" ends a row. By how many stones it takes: every one is proved by a solver
   (N stones are enough whatever white does, N-1 are not) and turned or mirrored at random each time */
const BOARDS={
 1:['...../..X../.XO../..X../.....','..XOX/...../...../...../.....','...X./..XOX/..XO./...X./.....','.X.../XOX../XOO../.XX../.....','.OX../OOX../XX.../...../.....','.XXX./XOOOX/.XOX./.XO../..X..','OOOOO/XXXXO/...XO/...X./.....'],
 9:['XXXXX./XOOOX./XO.OX./XOOOX./XXXXX./......'],
 2:['...../...../....X/....O/.....','...X./.XO../..X../...../.....','..XOO/..XO./...../...../.....','.XOOO/...X./...../...../.....','OOO../O.X../X..../...../.....','...../....X/....O/....O/...XO','...../...../...../.XX../OOO..'],
 '2s':['X.X../OOOX./XX.../...../.....','...../...../.XX../OOOX./X.OX.','.OX../XO.../OOX../XX.../.....','XOX../.O.../XOX../.X.../.....','X.X../OOOX./O.X../X..../.....','..X.X/.XOOO/..XOO/....X/.....'],
 3:['O..../...../...../...../.....','...X./...O./...X./...../.....','OO.../O..../X..../X..../.....','.X.../OOX../...../...../.....','..X../..O../.XX../...../.....','...../...../..XOO/..XOO/...XO','...../.X.../OO.../OXX../X....','....X/..XOO/....O/....X/.....','...../...../...X./..X../..OOX'],
 '3s':['XOO.X/.X.../...../...../.....','...../X..../X.X../OOOX./X.O..','..X.X/...OO/...X./...../.....','XOOX../....../..X.../....../....../......','....../....../...X../...OX./.XOO../..XOX.'],
 4:['....../....../....../....../O...../OX....','OO..../OX..X./....../....../....../......'],
 5:['......./......./...X.../..XO.../..XO.../...X.../.......','......./......./......./......./...X.../.XOO.../..XX...'],
 6:['...XOX./...OOX./...X.../......./......./......./.......','....X../....O../....X../......./......./......./.......','......./......./.....X./....XOX/.....OO/......X/.......'],
 E:['....XO/....XO/.....O/....../....../......']};

/* which boards make a round: a = one stone, easy; b = one stone, look twice; 9 = the big ring; s = give one to win more; E and 4 to 6 = his last game */
const ROUND=[null,['a','a','b','2','9','2','3','E'],['b','2','2','2s','3','2s','3',['4','5']],['2','2s','3','3s','3','3s','3',['5','6']]];
const POOL=k=>k==='a'?BOARDS[1].slice(0,4):k==='b'?BOARDS[1].slice(4):BOARDS[k];

/* ================= what they say ================= */
const SAY={air:[LI,'Every stone needs air. Take the last bit away.'],two:[LI,"Two stones this time. Don't let them run!"],three:[LI,'Three stones now. Slowly, slowly.'],ring:[LI,'One stone, miss. Only one. Look inside!'],
 last:[LI,'This is it. My last game from 762.'],train:[LI,'My train? It left an hour ago. Your turn!'],hint:[LI,"If I were you, I'd put it here."],own:[LI,'Careful! Your own stones need air, too.'],mine:[LI,'Ha! This one is mine now.'],
 ok0:[LI,"Oh! I didn't see that."],ok1:[LI,'Into the bowl they go!'],ok2:[LI,'Poor things. They were only sleeping.'],ok3:[LI,"Beautiful! I'll write a poem about it."],
 no0:[LI,"They got away! I'll drink to that."],no1:[LI,'Ha! My stones can run, you know.'],no2:[HER,'Hey! Come back here!'],no3:[LI,'So close! Once more?'],
 done:[LI,'Finished, after all these years! Thank you, miss.'],all:[LI,'You won, and I never got my tea!'],good:[LI,'You play very well. More tea?'],lose:[LI,'The teapot is empty. One more game?']};

/* ================= sounds: a stone on wood, a plucked string, small feet ================= */
const play=(function(){
 const tone=(a,type,f,to,t,d,v)=>{const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d*0.8);g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+0.004);g.gain.exponentialRampToValueAtTime(0.0005,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+0.03);};
 const puff=(a,f,q,t,d,v,type)=>{const n=Math.floor(a.sampleRate*d),b=a.createBuffer(1,n,a.sampleRate),k=b.getChannelData(0);for(let i=0;i<n;i++)k[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);const s=a.createBufferSource(),w=a.createBiquadFilter(),g=a.createGain();s.buffer=b;w.type=type||'bandpass';w.frequency.value=f;w.Q.value=q;g.gain.value=v;s.connect(w);w.connect(g);g.connect(a.destination);s.start(t);};
 const N=[262,294,330,392,440,523,587,659,784,880,1047,1175,1319,1568,1760];
 const K={tock:(a,t,v)=>{puff(a,2300,3,t,0.05,0.5*v);tone(a,'sine',v>0.9?420:520,210,t,0.09,0.2*v);tone(a,'triangle',1250,900,t,0.04,0.06*v);},
  pluck:(a,t,v,i)=>{const f=N[clamp(i|0,0,N.length-1)];tone(a,'sawtooth',f*1.01,f,t,0.1,0.05*v);tone(a,'triangle',f,0,t,0.55,0.13*v);tone(a,'sine',f*2,0,t,0.25,0.05*v);},
  pop:(a,t,v)=>tone(a,'sine',300,900,t,0.09,0.16*v),clink:(a,t,v)=>{tone(a,'sine',2100,0,t,0.16,0.05*v);tone(a,'sine',3300,0,t,0.08,0.025*v);puff(a,3800,4,t,0.03,0.2*v);},
  feet:(a,t,v)=>{puff(a,900,2,t,0.04,0.35*v);tone(a,'sine',240,150,t,0.05,0.08*v);},hehe:(a,t,v,i)=>{for(let k=0;k<3;k++)tone(a,'triangle',(620+i*90)*(1-k*0.08),(760+i*90)*(1-k*0.08),t+k*0.11,0.08,0.07*v);},
  eek:(a,t,v)=>tone(a,'triangle',700,1200,t,0.12,0.06*v),sip:(a,t,v)=>{puff(a,1700,5,t,0.35,0.32*v);puff(a,2300,6,t+0.12,0.25,0.25*v);},no:(a,t,v)=>{tone(a,'triangle',220,160,t,0.16,0.12*v);tone(a,'triangle',180,130,t+0.12,0.18,0.12*v);},thud:(a,t,v)=>{tone(a,'sine',130,60,t,0.18,0.35*v);puff(a,500,1,t,0.06,0.4*v);}};
 return (k,v,late,i)=>{const a=Sound.ctx;if(!a||a.state!=='running'||window.Snd&&window.Snd.muted)return;try{K[k](a,a.currentTime+0.004+(late||0),v==null?1:v,i);}catch(e){}};})();

/* ================= stones, drawn once for each size ================= */
const made={};
function stone(kind,r){r=Math.round(r);const key=kind+r;if(made[key])return made[key];const d=r*2+2,cv=document.createElement('canvas');cv.width=cv.height=d;const q=cv.getContext('2d'),W=kind==='w',C=W?['#ffffff','#f8f3e6','#ece3d0','#d8cab0','#4a3428']:['#7d7d92','#3b3a47','#2b2a34','#1d1c24','#08070a'];
 for(let y=0;y<d;y++)for(let x=0;x<d;x++){const X=(x+0.5-d/2)/r,Y=(y+0.5-d/2)/r,e=Math.hypot(X,Y);if(e>1.02)continue;const k=Math.hypot(X+0.3,Y+0.36),edge=e>1-1.7/r;q.fillStyle=edge?C[4]:W?(k<0.34?C[0]:k<0.92?C[1]:k<1.14?C[2]:C[3]):(k<0.17?C[0]:k<0.34?'#55546a':k<0.86?C[1]:k<1.1?C[2]:C[3]);q.fillRect(x,y,1,1);}return made[key]=cv;}
const drop=(c,x,y,r,a)=>{c.globalAlpha=a==null?0.3:a;c.fillStyle='#2a1206';c.beginPath();c.ellipse(x,y,r,r*0.9,0,0,7);c.fill();c.globalAlpha=1;};
const disc=(c,kind,x,y,r)=>{const im=stone(kind,r);c.drawImage(im,Math.round(x-im.width/2),Math.round(y-im.height/2));};
/* a white stone's face: zzz, awake, afraid, ha (it got away), dizzy (it is hers) */
function face(c,x,y,r,mood,t,look){const u=r/20,X=Math.round(x),Y=Math.round(y),b=(a,o,w,h,col)=>R(c,X+a*u,Y+o*u,Math.max(1,w*u),Math.max(1,h*u),col||'#3a2418'),lx=look?look[0]*2:0,ly=look?look[1]*1.6:0;
 if(mood!=='afraid'){b(-14,3,5,3,'#f3b8a6');b(9,3,5,3,'#f3b8a6');}
 if(mood==='zzz'){for(const s of [-1,1]){b(s*8-4,-1,2,2);b(s*8-2,1,4,2);b(s*8+2,-1,2,2);}b(-2,7,4,2);}
 else if(mood==='awake'){const bl=(t+x*0.07)%3.4>3.25;for(const s of [-1,1]){if(bl)b(s*8-3,-2,6,2);else{b(s*8-2.5+lx,-5+ly,5,7);b(s*8-1.5+lx,-4+ly,2,2,'#ffffff');}}b(-3,7,6,2);}
 else if(mood==='afraid'){const el=(a,o,w,h,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(X+a*u,Y+o*u,w*u,h*u,0,0,7);c.fill();};for(const s of [-1,1]){el(s*7.4,-2.5,5.6,6.6,'#3a2418');el(s*7.4,-2.5,4.3,5.3,'#ffffff');el(s*7.4+lx*0.9,-2+ly,2.1,2.6,'#3a2418');b(s*8-1.5,-12.5,4,2);b(s*8+(s>0?1.5:-4.5),-11,3,2);}el(0,9,4.4,4,'#3a2418');el(0,10,2.6,2,'#d9604f');/* a drop of sweat */const q=(t*0.9+x*0.01)%1;c.globalAlpha=1-q;b(13,-12+q*9,4,5,'#7cc4ea');b(14,-14+q*9,2,2,'#7cc4ea');c.globalAlpha=1;}
 else if(mood==='ha'){for(const s of [-1,1]){b(s*8-4,-2,2,2.5);b(s*8-2,-4.5,4,2.5);b(s*8+2,-2,2,2.5);}b(-6,4,12,3);b(-5,7,10,4);b(-3,8,6,3,'#e06a5a');}
 else{/* dizzy */for(const s of [-1,1])for(let i=0;i<5;i++){b(s*8-4+i*1.7,-6+i*1.7,2,2);b(s*8+2.8-i*1.7,-6+i*1.7,2,2);}b(-5,7,3,2);b(-2,5.5,4,2);b(2,7,3,2);}}

MiniGames.titles.poetboard="The Poet's Go Board";
MiniGames.register('poetboard',function(){
 const g={voice:LI,controls:'tap',outro:true,view:{minH:288},cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:"THE POET'S GO BOARD",hearHint:false,
  card:{host:'Old Li',face:'assets/characters/face-cxli.png',goal:'Take the last bit of air away from his white stones.'}};
 g.makeWords=function(list,ctx,opts){this.level=clamp((opts&&opts.level)|0||1,1,3);return [];};
 g.init=function(rt){this.rt=rt;MiniGames.fun(rt,this,{better:'more',unit:n=>n+(n===1?' board':' boards')});this.frame(rt);S.preload([CAT].concat(['talk','walk'].map(w=>'assets/characters/char-'+LI+'-'+w+'.png')));GO.fresh();
  const used={};this.list=ROUND[this.level].map(k=>{const key=Array.isArray(k)?pick(k):k,all=POOL(key),free=all.filter(s=>!used[s]),s=pick(free.length?free:all);used[s]=1;return {s,k:key,N:key==='a'||key==='b'||key==='9'?1:key==='E'?3:parseInt(key,10)};});
  this.at=0;this.solved=0;this.marks=[];this.cups=CUPS;this.bowl=0;this.bowlN=0;this.fx=[];this.fly=[];this.tq=[];this.talk=null;this.used={};this.tries=0;this.ph='wait';this.w=0;this.slide=1;this.hop=0;this.cat=0;this.train=-1;this.load();this.onView(rt.vw);};
 g.begin=function(){this.ph='in';this.w=0;};g.drawHelp=function(){};
 /* one board, turned or mirrored: b the points, t a stone he must not lose, N the stones she has */
 g.load=function(again){const q=this.list[this.at],n=q.s.split('/')[0].length;if(!again||!this.b0){const m=Math.floor(Math.random()*8),src=q.s.replace(/\//g,''),b=[];let t=-1;for(let y=0;y<n;y++)for(let x=0;x<n;x++){let X=m&1?n-1-x:x,Y=m&2?n-1-y:y;if(m&4){const z=X;X=Y;Y=z;}const ch=src[Y*n+X];b.push(ch==='X'?1:ch==='.'?0:2);if(ch==='O'&&t<0)t=b.length-1;}this.b0=b;this.n=n;this.t=t;this.N=q.N;this.first=GO.firsts(b,n,t,q.N);}
  this.b=this.b0.slice();this.ko=-1;this.left=this.N;this.tip=null;this.bad=0;this.seen=0;this.show={};let i=0;const mid=(n-1)/2,far=p=>Math.hypot(p%n-mid,Math.floor(p/n)-mid);GO.all(this.b.map(v=>v?0:1)).sort((a,c)=>far(a)-far(c)).forEach(p=>this.show[p]=-(0.12+0.05*i++));this.moving=null;if(this.rt.vw)this.onView(this.rt.vw);};
 g.onView=function(v){const H0=Math.round(v.H-v.bot),n=this.n||5,top=v.top;this.fl=H0;this.cell=Math.floor(Math.min((H0-top-10)/n,350/n,64));const side=this.cell*n;this.side=side;this.bx=Math.round(320-side/2);this.by=Math.round(top+(H0-top-side)/2);this.r=Math.floor(this.cell*0.455);
  this.ty=Math.round(H0*0.625);this.lx=Math.round((this.bx-6)/2);this.rx=Math.round((this.bx+side+6+640)/2);};
 g.xy=function(p){return [this.bx+this.cell*(p%this.n+0.5),this.by+this.cell*(Math.floor(p/this.n)+0.5)];};
 g.mine=function(){return this.b[this.t]===2?GO.chain(this.b,this.n,this.t):{st:[],lib:[]};};
 g.targets=function(){if(this.ph!=='her')return [];const s=this.cell;return GO.all(this.b).map(p=>{const q=this.xy(p);return {id:p,x:q[0]-s/2,y:q[1]-s/2,w:s,h:s};});};
 g.onHear=function(){const k=this.N===1?'air':this.N===2?'two':'three';this.used[k]=0;this.tell(k);};
 g.onHint=function(){if(this.ph!=='her')return;const f=GO.firsts(this.b,this.n,this.t,this.left,this.ko);this.tip={p:f.length?f[0]:this.mine().lib[0],t:5};this.used.hint=0;this.tell('hint');};
 g.tell=function(...k){k.forEach(q=>{if(this.used[q]>1||this.tq.length>1)return;this.used[q]=(this.used[q]||0)+1;this.tq.push(SAY[q]);});};
 /* at once: what he was saying is old news */
 g.now=function(k){this.tq=[];if((this.used[k]||0)>1)return;this.talk=null;this.gap=1;this.rt.talkT=0;this.tell(k);};
 g.puff=function(x,y,vx,vy,col,l,gr,s){if(this.fx.length<160)this.fx.push({x,y,vx,vy,col,t:0,l,g:gr==null?240:gr,s:s||3});};

 /* ---------- her stone, his answer ---------- */
 g.pick=function(p){if(this.ph!=='her')return;const m=GO.play(this.b,this.n,p,1,this.ko),q=this.xy(p);if(!m){this.no={p,t:0.4};play('no');this.tell('own');return;}
  this.led=1;this.tip=null;this.left--;this.m=m;this.moving={who:1,p,t:0,x:this.rx-(this.N-1)*10+this.left*20,y:this.ty+27,d:0.17};this.ph='drop';this.w=0;play('pop',0.5);};
 g.land=function(){const mv=this.moving,q=this.xy(mv.p),r=this.r;this.moving=null;this.lastP=mv.p;this.b=this.b.slice();this.b[mv.p]=mv.who;this.show[mv.p]=0.16;play('tock',mv.who===1?1:0.75);for(let i=0;i<7;i++){const a=rnd(0,TAU);this.puff(q[0]+Math.cos(a)*r,q[1]+Math.sin(a)*r*0.9,Math.cos(a)*rnd(20,60),Math.sin(a)*rnd(20,50),'#f3dcae',rnd(0.2,0.35),0,2);}
  if(mv.who===1){const m=this.m;this.ko=m.ko;const got=m.took.indexOf(this.t)>=0;if(m.took.length){this.take(m.took,true);this.ph=got?'won':'think';this.w=got?0:-0.1*m.took.length;}else{this.ph='think';this.w=0;if(this.mine().lib.length===1&&this.left)play('eek',0.8,0.06);}}
  else{this.ko=this.r2.r.ko;if(this.r2.r.took.length){this.take(this.r2.r.took,false);this.tell('mine');}this.after();}};
 /* stones leave the board: his into her bowl, one after the other up a scale; hers back over the bar */
 g.take=function(st,his){const o=this.xy(this.lastP);st.slice().sort((a,c)=>{const A=this.xy(a),C=this.xy(c);return Math.hypot(A[0]-o[0],A[1]-o[1])-Math.hypot(C[0]-o[0],C[1]-o[1]);}).forEach((p,i)=>{const q=this.xy(p);this.b[p]=0;this.fly.push({x:q[0],y:q[1],his,t:-0.05-i*0.085,i,n:st.length});if(his)play('pluck',0.9,0.05+i*0.085,i+(st.length>5?0:3));else play('pop',0.8,0.05+i*0.085);});if(his){this.bowl+=st.length;this.cat=1.2;}};
 g.answer=function(){const k=this.left;if(!k){this.run();return;}const r=GO.reply(this.m,this.n,this.t,k);this.r2=r;if(!r||r.p<0){this.ko=-1;this.ph='pass';this.w=0;return;}this.moving={who:2,p:r.p,t:0,x:this.lx+26,y:this.ty-10,d:0.2};this.ph='drop';this.w=0;};
 /* after his answer: with more points of air than she has stones it is over, or it is her turn again */
 g.after=function(){const c=this.mine();if(c.lib.length>this.left)this.run();else{this.ph='her';this.w=0;this.sel();}};
 g.run=function(){const c=this.mine();this.ph='run';this.w=0;this.gone=c.st.map((p,i)=>{const q=this.xy(p);return {p,x:q[0],y:q[1],i,d:0.55+i*0.09};}).sort((a,c)=>a.x-c.x);this.gone.forEach((s,i)=>s.d=0.6+i*0.1);play('hehe',1,0.1,0);play('hehe',0.8,0.32,2);this.cups--;this.tries++;this.sip=0;this.now('no'+(CUPS-1-this.cups)%4);};
 g.sel=function(){const rt=this.rt;if(!L.keysHints()||rt.isAuto())return;const o=this.lastP!=null&&this.lastP<this.b.length?this.lastP:Math.floor(this.b.length/2),n=this.n,f=GO.firsts(this.b,n,this.t,this.left,this.ko),all=GO.all(this.b),e=all.length>f.length?all.filter(p=>f.indexOf(p)<0):all;/* never on the answer */if(rt.selId==null||f.indexOf(rt.selId)>=0||this.b[rt.selId]!==0||rt.selId>=this.b.length)rt.selId=e.sort((a,c)=>Math.hypot(a%n-o%n,Math.floor(a/n)-Math.floor(o/n))-Math.hypot(c%n-o%n,Math.floor(c/n)-Math.floor(o/n)))[0];};
 g.greet=function(){const q=this.list[this.at];this.tq=[];if(this.tries)return;if(this.at===this.list.length-1)this.tell('last');else if(q.k==='9')this.tell('ring');else if(this.at===0)this.tell('air');else if(q.N===2)this.tell('two');else if(q.N===3)this.tell('three');if(this.at===4&&this.train<0){this.train=0;this.tq.push(SAY.train);}};
 g.next=function(ok){if(ok){this.solved++;this.marks.push(1);this.at++;this.tries=0;}if(this.at>=this.list.length||this.cups<=0){this.ph='end';this.w=0;const all=this.solved===this.list.length;this.tq=[];this.tell(all?(this.cups===CUPS?'all':'done'):this.solved>=WIN?'good':'lose');if(all)for(let i=0;i<40;i++)this.puff(rnd(20,620),rnd(-60,20),rnd(-12,12),rnd(40,90),pick(['#ea8aa8','#f8b9cc','#ffd43b','#ffffff']),3.4,0,4);return;}
  this.ph='in';this.w=0;if(ok)this.b0=null;this.load(!ok);};

 g.update=function(dt){const rt=this.rt,talk=rt.talkT>0;this.w+=dt;if(this.hop>0)this.hop-=dt;if(this.cat>0)this.cat-=dt;if(this.train>=0&&this.train<9)this.train+=dt;if(this.no){this.no.t-=dt;if(this.no.t<=0)this.no=null;}if(this.tip){this.tip.t-=dt;if(this.tip.t<=0)this.tip=null;}if(this.sip!=null){const a=this.sip;this.sip+=dt;if(a<0.75&&this.sip>=0.75)play('sip');if(this.sip>2.1){this.sip=null;play('clink',0.7);}}
  if(this.talk)this.talk.t-=dt;if(!talk&&(!this.talk||this.talk.t<=0)){this.gap=(this.gap||0)+dt;if(this.talk&&this.gap>0.3)this.talk=null;if(this.tq.length&&this.gap>0.35){const l=this.tq.shift();this.talk={v:l[0],s:l[1],t:1.1+l[1].length*0.05};this.gap=0;S.speak(rt,[l]);}}else this.gap=0;
  for(const f of this.fx){f.t+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=f.g*dt;}this.fx=this.fx.filter(f=>f.t<f.l);
  for(const p in this.show)if(this.show[p]<0){if(this.ph!=='in'||this.w>0.3){this.show[p]+=dt;if(this.show[p]>=0){this.show[p]=0.16;play('tock',0.45);}}}else if(this.show[p]>0)this.show[p]=Math.max(0,this.show[p]-dt);
  for(const f of this.fly){f.t+=dt/(f.his?0.6:0.5);if(f.t>=1&&f.his){this.bowlN++;play('clink',0.6);for(let i=0;i<3;i++)this.puff(this.rx+rnd(-10,10),this.ty+78,rnd(-40,40),rnd(-70,-30),'#ffe9a0',0.3,240,2);}}this.fly=this.fly.filter(f=>f.t<1);
  const ph=this.ph;
  if(ph==='in'){const some=Object.keys(this.show).some(p=>this.show[p]<0);if(this.w>0.3&&!this.seen){this.seen=1;play('thud',0.8);}if(this.w>0.5&&!some){this.ph='her';this.w=0;this.greet();this.sel();if(this.tries>=2)this.tip={p:this.first[0],t:99};}}
  else if(ph==='her'){if(rt.isAuto()&&this.w>0.35){let f=GO.firsts(this.b,this.n,this.t,this.left,this.ko);if(this.wrong==null)this.wrong=!!(rt.err&&Math.random()<rt.err);if(this.wrong){const x=GO.all(this.b).filter(p=>f.indexOf(p)<0&&GO.play(this.b,this.n,p,1,this.ko)&&GO.play(this.b,this.n,p,1,this.ko).took.indexOf(this.t)<0);if(x.length)f=[pick(x)];}this.wrong=null;this.pick(f.length?f[0]:pick(GO.all(this.b)));}}
  else if(ph==='drop'){const mv=this.moving;mv.t+=dt/mv.d;if(mv.t>=1)this.land();}
  else if(ph==='think'){if(this.w>(this.N>3?0.32:0.5))this.answer();}
  else if(ph==='pass'){if(this.w>0.3)this.after();}
  else if(ph==='won'){if(this.w>0.25&&!this.said){this.said=1;this.hop=0.3;const last=this.at===this.list.length-1;if(this.talk&&this.talk.s===SAY.mine[1])this.talk.t=0;if(!last&&(this.at%2===0||this.N>2)&&!this.tq.length)this.tell('ok'+(this.okN=((this.okN==null?Math.floor(Math.random()*4):this.okN)+1)%4));}if(!this.fly.length&&this.w>1.15&&!(this.talk&&this.talk.t>0.9)){this.said=0;this.next(true);}}
  else if(ph==='run'){for(const s of this.gone)if(this.w>s.d){if(this.b[s.p]){this.b[s.p]=0;}const v=150+s.i*6,k=Math.floor((this.w-s.d)*7);s.x-=v*dt;s.up=Math.abs(Math.sin((this.w-s.d)*11));if(k!==s.k){s.k=k;if(s.x>0)play('feet',0.5);}s.y+=(this.ty+30-s.y)*Math.min(1,dt*1.4);}
   if(this.w>2.7&&!this.gone.some(s=>s.x>-60))this.next(false);}
  else if(ph==='end'&&(this.w>1.6&&!talk&&!this.talk&&!this.tq.length||this.w>8)){this.ph='over';const n=this.solved;rt.funEnd({won:n>=WIN,score:n,text:n===this.list.length?'The game is finished!':n>=WIN?'Well played!':n===WIN-1?'So close!':'One more pot of tea?'});}};

 /* ================= the picture ================= */
 g.board=function(c){const n=this.n,s=this.cell,key=n+'|'+s;if(!this._bd||this._bd.key!==key){const m=5,w=s*n+m*2,cv=document.createElement('canvas');cv.width=w;cv.height=w;const q=cv.getContext('2d');R(q,0,0,w,w,'#2a1408');R(q,1,1,w-2,w-2,'#8a5a2c');R(q,2,2,w-4,w-6,'#e3b56c');R(q,2,2,w-4,2,'#f6d695');R(q,2,2,1,w-6,'#f0c97f');
   for(let i=0;i<w*w/60;i++){const x=3+(i*97)%(w-8),y=5+(i*53+((i*i)%7)*11)%(w-14),l=8+(i*31)%34;R(q,x,y,Math.min(l,w-5-x),1,i%3?'#d8a65b':'#ecc37e');}R(q,1,w-4,w-2,3,'#6e4420');
   for(let i=0;i<n;i++){const a=m+Math.round(s*(i+0.5)),z=m+Math.round(s*0.5),l=s*(n-1);R(q,z-1,a-1,l+2,2,'#5a3416');R(q,a-1,z-1,2,l+2,'#5a3416');}const st=n===7?[1,3,5]:n===5?[2]:[1,4];st.forEach(i=>st.forEach(j=>{const x=m+Math.round(s*(i+0.5)),y=m+Math.round(s*(j+0.5));step(q,x-3,y-3,6,6,'#5a3416');}));this._bd={key,cv,m};}
  c.globalAlpha=0.4;R(c,this.bx+1,this.by+8,this.side+10,this.side+2,'#140806');c.globalAlpha=1;c.drawImage(this._bd.cv,this.bx-this._bd.m,this.by-this._bd.m);};
 /* the breath of a frightened stone: a small cloud on each free point beside it */
 g.breath=function(c,p,t,few){const q=this.xy(p),r=this.r,k=0.5+0.5*Math.sin(t*(few?6:2.6)+p),u=r/20;c.globalAlpha=0.95;const o=(x,y,z,col)=>{c.fillStyle=col;c.beginPath();c.arc(q[0]+x*u,q[1]+y*u-k*1.5,Math.max(1,z*u),0,7);c.fill();},z=few?1.15:0.95;for(const w of [1.8,0]){const col=w?(few?'#c8453c':'#9a6a34'):'#ffffff';o(-6*z,2,5*z+k+w,col);o(5*z,2.5,4.6*z+k+w,col);o(-0.5,-2.5*z,6*z+k+w,col);}c.globalAlpha=1;};
 g.pot=function(c,t){const x=this.lx-34,y=this.ty+34;c.globalAlpha=0.3;c.fillStyle='#140806';c.beginPath();c.ellipse(x,y+17,27,7,0,0,7);c.fill();c.globalAlpha=1;const el=(X,Y,a,b,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(X,Y,a,b,0,0,7);c.fill();};
  c.strokeStyle=INK;c.lineWidth=6;c.beginPath();c.arc(x-19,y+1,9,1.2,5);c.stroke();c.strokeStyle='#8a4a30';c.lineWidth=3;c.beginPath();c.arc(x-19,y+1,9,1.2,5);c.stroke();c.lineWidth=1;step(c,x+14,y-8,14,9,INK);step(c,x+15,y-7,12,6,'#a45a3a');el(x,y+2,21,16,INK);el(x,y+2,19,14,'#a45a3a');el(x-5,y-3,9,6,'#c47a52');R(c,x-11,y-13,22,4,INK);R(c,x-10,y-12,20,2,'#c47a52');step(c,x-4,y-19,8,7,INK);step(c,x-3,y-18,6,5,'#d9a441');
  if(this.cups>0)for(let i=0;i<3;i++){const q=(t*0.45+i/3)%1;c.globalAlpha=(1-q)*0.4;el(x+26+Math.sin(q*6+i)*3,y-12-q*26,3+q*4,3+q*4,'#ffffff');}c.globalAlpha=1;
  for(let i=0;i<CUPS;i++){const X=this.lx+16+(i%2)*34,Y=this.ty+28+(i>>1)*26,full=i<this.cups,up=this.sip!=null&&i===this.cups&&this.sip>0.3&&this.sip<1.9;if(up)continue;this.cup(c,X,Y,full,0);}};
 g.cup=function(c,x,y,full,tilt){c.save();c.translate(Math.round(x),Math.round(y));if(tilt)c.rotate(tilt);const rows=[12,12,11.5,11,10.5,10,9,8,6.5,5];if(full||tilt){rows.forEach((w,i)=>R(c,-w-1.2,-7+i*1.7,w*2+2.4,1.9,INK));R(c,-6,9,12,3,INK);R(c,-11.8,-8.2,23.6,1.6,INK);rows.forEach((w,i)=>{R(c,-w,-7+i*1.6,w*2,1.8,i<7?'#a9d3c4':'#86b5a6');R(c,-w,-7+i*1.6,3,1.8,'#d8f0e6');R(c,w-3,-7+i*1.6,3,1.8,'#74a394');});R(c,-10.5,-6.6,21,2.4,full?'#c98a3c':'#5f8d7f');if(full)R(c,-10.5,-6.6,12,1,'#eeb868');R(c,-5,9,10,1.8,'#6d9a8b');}
  else{/* empty: upside down */c.globalAlpha=0.9;rows.forEach((w,i)=>R(c,-w-1.2,8-i*1.5,w*2+2.4,1.7,INK));R(c,-5.5,-8.4,11,2.6,INK);rows.forEach((w,i)=>R(c,-w,7.4-i*1.5,w*2,1.6,i<6?'#6f9486':'#82a899'));R(c,-4.5,-7.6,9,1.6,'#5d8274');c.globalAlpha=1;}c.restore();};
 /* her side of the bar: the tray with the stones this board needs, and the bowl */
 g.herSide=function(c,t){const x=this.rx,y=this.ty+27,n=this.N,w=Math.max(46,n*20+12);c.globalAlpha=0.3;R(c,x-w/2+3,y-9,w,28,'#140806');c.globalAlpha=1;step(c,x-w/2-1,y-14,w+2,28,INK);step(c,x-w/2,y-13,w,25,'#8f5a36');step(c,x-w/2+3,y-10,w-6,19,'#4a2818');for(let i=0;i<n;i++){const X=x-(n-1)*10+i*20;c.fillStyle='#331a0f';c.beginPath();c.arc(X,y,8.5,0,7);c.fill();if(i<this.left){const bob=this.ph==='her'&&i===this.left-1?Math.max(0,Math.sin(t*4))*2:0;disc(c,'k',X,y-1-bob,8);}}
  const by=this.ty+70,el=(X,Y,a,b,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(X,Y,a,b,0,0,7);c.fill();};c.globalAlpha=0.3;el(x,by+16,46,14,'#140806');c.globalAlpha=1;el(x,by+5,44,23,INK);el(x,by+5,42,21,'#8a4a30');el(x,by,44,20,INK);el(x,by,42,18,'#b5693f');el(x,by+1,36,14,'#3a1c10');
  const k=Math.min(this.bowlN,26);for(let i=0;i<k;i++){const a=i*2.4,q=i<12?Math.sqrt(i/12):Math.sqrt((i-12)/14)*0.72,X=x+Math.cos(a)*27*q,Y=by+1+Math.sin(a)*8*q-(i<12?0:6);disc(c,'w',X,Y,7);if(i>=k-3)face(c,X,Y,8,'dizzy',t);}el(x,by+3,0.1,0.1,INK);};
 g.window=function(c,t){/* the 762, late as always, goes by outside */const wh=Math.round(this.ty/2)*2-14;if(!(this.train>0&&this.train<4))return;const x0=(2+11)*2,x1=x0+84,y=wh-38*2+20,X=Math.round(x1+40-this.train*70);c.save();c.beginPath();c.rect(x0,y,84,24);c.clip();for(let i=0;i<4;i++){R(c,X+i*46,y+4,42,16,'#1c0f22');R(c,X+i*46+2,y+6,38,12,'#4c0e13');for(let j=0;j<3;j++)R(c,X+i*46+5+j*12,y+8,8,6,'#ffd27a');}c.restore();R(c,x0+40,y,4,24,'#36181a');};
 const THINGS=[{p:'cx-cwindow',x:2},{p:'cx-bottles',x:244}];
 g.draw=function(c,t){const rt=this.rt,v=rt.vw,ty=this.ty,busy=!!this.talk&&this.ph!=='over',li=busy&&this.talk.v===LI&&(rt.speaking>0||this.talk.t>0.4);c.imageSmoothingEnabled=false;
  H.lobby(this,c,{foot:ty-14,wall:'green',floor:'wood',things:THINGS,dark:0.26,key:'poet'});this.window(c,t);H.lampLight(c,320,40,240,t);
  /* Old Li, at the end of the bar */
  const sp=this.sip,lh=this.hop>0?Math.sin(this.hop/0.3*3.14)*5:this.ph==='run'&&this.w<1.4?Math.abs(Math.sin(this.w*12))*3:0;H.person(c,LI,this.lx,ty+56,{t,talk:li,hop:lh});if(sp!=null&&sp>0.3&&sp<1.9){const k=ease((sp-0.3)/0.35)*ease((1.9-sp)/0.35);this.cup(c,mix(this.lx+20,this.lx+8,k),mix(ty+10,ty-20,k)-6,false,-0.55*k-0.01);}
  const cat=pic(CAT);if(cat){const cy=ty+6-(this.cat>0?Math.abs(Math.sin(this.cat*9))*5:0);c.drawImage(cat,t%4<0.25||this.cat>0?38:0,0,38,40,Math.round(this.rx+8),Math.round(cy-74),76,80);}
  /* the bar */
  const l=-Math.ceil(v.l)-1,W=Math.ceil(v.W)+3,h=this.fl-ty+Math.ceil(v.bot)+6;R(c,l,ty-2,W,h,'#1c0d08');R(c,l,ty,W,h,'#5f2c1d');R(c,l,ty,W,2,'#c98a55');R(c,l,ty+2,W,3,'#8f4a33');for(let j=0;j*26<h;j++){R(c,l,ty+5+j*26,W,1,'#46200f');R(c,l,ty+6+j*26,W,1,'#74392a');for(let i=0;i*38<W;i++){const q=(i*7+j*13)%9;R(c,l+i*38+q*3,ty+11+j*26+q,16+q,1,q%2?'#6e3526':'#532417');}}H.lampLight(c,320,ty+46,300,t+1,0.3);
  this.pot(c,t);this.herSide(c,t);
  /* the board: a new one comes down from above, the old one has gone the same way */
  const off=this.ph==='in'?-(1-ease(this.w/0.32))*(this.fl+20):this.ph==='won'&&!this.fly.length&&this.w>1.15?0:0;c.save();c.translate(0,Math.round(off));this.board(c);this.stones(c,t);c.restore();
  for(const f of this.fly){if(f.t<0){disc(c,f.his?'w':'k',f.x,f.y,this.r);if(f.his)face(c,f.x,f.y,this.r,'dizzy',t);continue;}const k=f.t,tx=f.his?this.rx:this.lx+20,yy=f.his?this.ty+68:this.ty-20,x=mix(f.x,tx,ease(k)),y=mix(f.y,yy,k)-Math.sin(k*Math.PI)*64,r=mix(this.r,8,k);disc(c,f.his?'w':'k',x,y,r);if(f.his)face(c,x,y,r,'dizzy',t);}
  if(this.moving){const m=this.moving,q=this.xy(m.p),k=ease(m.t),x=mix(m.x,q[0],k),y=mix(m.y,q[1],k)-Math.sin(k*Math.PI)*26,r=mix(9,this.r*1.08,k);drop(c,mix(m.x,q[0],k)+3,mix(m.y,q[1],k)+8,r);disc(c,m.who===1?'k':'w',x,y,r);if(m.who===2&&this.kin(m.p))face(c,x,y,r,'afraid',t);}
  if(this.ph==='run')for(const s of this.gone)if(this.w>s.d&&s.x>-60){const y=s.y-(s.up||0)*9,u=this.r/20,f=Math.floor(this.w*11+s.i)%2;drop(c,s.x+2,s.y+this.r+4,this.r*0.8,0.25);for(const z of [-1,1]){const lift=(f?z:-z)>0?4:0;step(c,s.x+z*7*u-5*u,y+this.r-3-lift,11*u,8*u,INK);step(c,s.x+z*7*u-4*u,y+this.r-2-lift,9*u,5*u,'#d2483c');}disc(c,'w',s.x,y,this.r);face(c,s.x,y,this.r,'ha',t);}
  for(const f of this.fx){c.globalAlpha=clamp((f.l-f.t)*5,0,1);R(c,Math.round(f.x-f.s/2),Math.round(f.y-f.s/2),f.s,f.s,f.col);}c.globalAlpha=1;
  /* nothing done yet: a hand shows the first point */
  if(this.ph==='her'&&this.at===0&&!this.led&&!rt.isAuto()&&this.w>0.8&&this.first.length){const q=this.xy(this.first[0]);S.hand(c,q[0]+4,q[1]+8,Math.sin(t*5)>0);}
  if(busy){const s=this.talk.s;if(this.talk.v===LI)H.bubble(c,rt,{text:s,tx:this.lx,y:ty-71,x0:5-Math.min(v.l,0),x1:this.bx-8,top:40+v.top});else H.bubble(c,rt,{text:s,tx:this.rx-30,y:ty-30,x0:this.bx+this.side+8,x1:636,top:40+v.top});}};
 /* a white stone that belongs to the ones she is after */
 g.kin=function(p){return this.b[this.t]===2&&(this.mine().st.indexOf(p)>=0||GO.nb(this.n,p).some(q=>this.b[q]===2&&this.mine().st.indexOf(q)>=0));};
 g.stones=function(c,t){const b=this.b,n=this.n,r=this.r,c0=this.mine(),few=c0.lib.length,turn=this.ph==='her';
  if(turn||this.ph==='think'||this.ph==='drop'||this.ph==='pass')if(c0.st.length)for(const p of c0.lib)if(!(this.moving&&this.moving.p===p))this.breath(c,p,t,few===1);
  if(this.tip&&turn){const q=this.xy(this.tip.p),k=0.5+0.5*Math.sin(t*6);c.globalAlpha=0.35+k*0.25;disc(c,'k',q[0],q[1],r);c.globalAlpha=1;S.ring(c,q[0],q[1],r*0.9,t);}
  /* with the keys: her stone, not yet down */if(turn&&!this.tip&&!this.no&&L.keysHints()&&this.rt.selId!=null&&b[this.rt.selId]===0){const q=this.xy(this.rt.selId);c.globalAlpha=0.42;disc(c,'k',q[0],q[1],r);c.globalAlpha=1;}
  if(this.no){const q=this.xy(this.no.p),x=q[0]+Math.sin(this.no.t*50)*3;c.globalAlpha=0.6;disc(c,'k',x,q[1],r);c.globalAlpha=1;for(let i=-6;i<=6;i++){R(c,x+i*1.4-2,q[1]+i*1.4-2,4,4,'#d2483c');R(c,x-i*1.4-2,q[1]+i*1.4-2,4,4,'#d2483c');}}
  const sel=this.rt.selId,look=p=>{let q=null;if(this.moving)q=this.moving.p;else if(sel!=null&&turn)q=sel;else if(this.lastP!=null&&this.lastP<b.length)q=this.lastP;if(q==null||q===p)return null;const x=q%n-p%n,y=Math.floor(q/n)-Math.floor(p/n),d=Math.hypot(x,y)||1;return [x/d,y/d];};
  for(let p=0;p<b.length;p++){if(!b[p]||this.show[p]<0)continue;const q=this.xy(p),s=this.show[p]||0,z=s>0?1+s*1.5:1,run=this.ph==='run'?this.gone.find(o=>o.p===p):null,his=!!run||c0.st.indexOf(p)>=0,sh=his&&few===1&&!run&&this.ph!=='in'?Math.round(Math.sin(t*38+p)*0.9):0,hop=run?Math.abs(Math.sin(this.w*12+run.i))*5:0;if(run&&this.w>run.d)continue;
   drop(c,q[0]+2,q[1]+3+(z-1)*24,r);disc(c,b[p]===1?'k':'w',q[0]+sh,q[1]-(z-1)*20-hop,r*z);if(his)face(c,q[0]+sh,q[1]-(z-1)*20-hop,r*z,run?'ha':few<=1?'afraid':few===2?'awake':'zzz',t,look(p));
   if(his&&few>2&&p===c0.st[0]&&!run){const k=(t*0.4)%1;c.globalAlpha=1-k;text(c,'z',q[0]+r*0.5+k*6,q[1]-r*0.7-k*14,14,INK,'center','J');c.globalAlpha=1;}
   /* one of hers with a single bit of air: he may take it */if(b[p]===1&&turn&&GO.chain(b,n,p).lib.length===1){c.globalAlpha=0.45+0.4*Math.sin(t*6);c.strokeStyle='#e0503c';c.lineWidth=2.4;c.beginPath();c.arc(q[0],q[1],r-1,0,7);c.stroke();c.lineWidth=1;c.globalAlpha=1;}
   if(this.lastP===p&&b[p]===1&&!run){step(c,q[0]-3,q[1]-3,6,6,'#d9a441');}}};

 /* ---------- the top bar and the card at the end ---------- */
 g.frame=function(rt){const pr=Object.getPrototypeOf(rt),me=this;rt.drawView=function(){const o=P.hud;P.hud=(c,r)=>me.hud(c,r,o);try{pr.drawView.call(this);}finally{P.hud=o;}};rt.drawResult=c=>me.result(c);rt.plan=()=>({n:8,done:me.at||0,open:0});};
 g.hud=function(c,rt,runner){const y=5+rt.vw.top,v=rt.vw;c.save();c.beginPath();c.rect(480,0,200+v.r,60+v.top);c.clip();runner(c,rt);c.restore();const s=Math.min(8,this.at+1)+' / 8';wood(c,6,y,80,28);disc(c,'k',22,y+14,8);text(c,s,37,y+13.5,20,'#fff','left','J');};
 g.result=function(c){const rt=this.rt,r=rt.res||rt.makeResult(false),b=rt.resultButtons(),k=L.keysHints(),t=rt.t,on=Math.sin(t*4)>0.6&&rt.stateT>=0.8,n=this.solved;
  wood(c,37,3,246,176);panel(c,42,24,236,150,'#fff4dc',{flat:1});text(c,r.text||'Good try!',160,14.5,16,'#ffe08a','center','J');
  R(c,43,25,234,60,'#23584b');R(c,43,74,234,11,'#5f2c1d');R(c,43,74,234,1.5,'#c98a55');const im=pic('assets/characters/char-'+LI+'-walk.png');c.save();c.beginPath();c.rect(43,25,234,49);c.clip();if(im)c.drawImage(im,0,0,48,64,48,29,48,64);const cat=pic(CAT);if(cat)c.drawImage(cat,0,0,38,40,234,36,38,40);c.restore();
  /* eight boards: whose stones are in the bowl, and which ones still laugh */for(let i=0;i<8;i++){const x=106+(i%4)*36,y=38+(i>>2)*24,won=i<n,s=rt.stateT>i*0.07;if(!s)continue;if(won){disc(c,'w',x,y,10);face(c,x,y,10,'dizzy',t);}else{c.globalAlpha=0.55;disc(c,'w',x,y,10);c.globalAlpha=1;face(c,x,y,10,'ha',t);}}
  text(c,n+(n===1?' board':' boards'),160,99,22,INK,'center','J');const st=this.bowl,s=r.best!=null&&!r.newBest&&r.best>n?'Your best: '+r.best+' boards':st===0?'Not one stone in your bowl yet.':st+(st===1?' white stone':' white stones')+' in your bowl.';text(c,r.newBest&&r.won?'Your best so far! '+s:s,160,115,10,r.newBest&&r.won?'#2f8f73':'#6b5a45','center');
  if(r.coins){P.coin(c,143,124);text(c,'+'+r.coins,158,130,16,'#8a5a32','left','J');}
  const btn=(q,s,main,sel)=>{panel(c,q.x,q.y,q.w,q.h,main?(on?'#3aa587':TEAL):P.CREAM,main?{lip:'#8fdcc0',foot:'#1c5c49'}:{});text(c,s,q.x+q.w/2-(main&&k?8:0),q.y+q.h/2-0.8,main?14:11,main?'#fff':INK,'center',main?'J':0);if(main&&k){step(c,q.x+q.w-20,q.y+4,12,q.h-9,INK);step(c,q.x+q.w-19,q.y+5,10,q.h-11,P.CREAM);text(c,'E',q.x+q.w-14,q.y+q.h/2-0.8,11,INK,'center','J');}if(sel){c.strokeStyle=GOLD;c.lineWidth=2;c.strokeRect(q.x-2,q.y-2,q.w+4,q.h+4);c.lineWidth=1;}};
  btn(b.again,'Again',false,k&&rt.resultSel===0);btn(b.go,'Go on',true,k&&rt.resultSel===1);};
 /* everything they can say, for the recordings; and the boards, for the solver */
 g.allLines=function(){return Object.keys(SAY).map(k=>SAY[k]);};
 g.go={GO,BOARDS};
 return g;
});
})();
