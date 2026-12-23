/* EnglishTown mini-game: Sword Dance Says (April, Lady Wei's garden, with Madam Gongsun). Built 22 December 2026 as Tai Chi Says;
   moved to Chang'an 23 December. The morning class stands on the stone floor under the peach tree, seen from behind, so her left is the
   left of the screen: A-Luo in front, Lady Wei and a maid behind her, a wooden sword in every hand. Madam Gongsun calls the move:
   "Left arm up." "Put your right hand on your head." "Right foot out." She takes hold of that hand or foot and moves it there, slowly;
   the sword in the moving hand turns with it. The arm bends at the elbow and follows her finger, and it stays where she leaves it:
   each pose grows out of the last one, so "Left arm down" comes too. When it is right the whole class moves the same way, a moment later.
     - Slowly is the skill: the hand floats after her finger on a soft thread. If the finger runs away, A-Luo wobbles, petals
       fall, "Slowly, slowly!", and the arm goes back (a slip: time and the coin, never a heart).
     - Nothing marks the answer. Letting go is the answer; a hand let go near nothing just floats back.
     - The wrong arm, side or place: Madam Gongsun says what it was ("That's your right arm.") and calls it again, the class shows the
       move, a heart once a call. She herself never shows it. The hint: the class shows it too.
     - The ring on the ground is the breath the move has; it is shorter as the class goes on, and the morning gets warmer.
   Levels: 1 one move, written; 2 a hand on a place, or two moves ("Left arm up." "And right foot out."), written in the first half;
   3 only heard, mostly two moves, and "No, not that one. The other one!"
   Words: January's body words and directions (S.take), never typed here as a list to teach. The class from behind, the teacher, the sword
   and the garden are drawn by tools/april_people.py and tools/april_rooms.py; this file cuts the figures out like paper puppets.
   Parts of this file: the moves and lines, the paper puppet, the round, her hand, drawing.
   Needs minigames.js, parts.js and stage.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,panel,plate,INK,GOLD}=P;
const A='assets/april/',BG=A+'bg-garden.png',TEACHER=A+'fig-gongsun.png',SWORD=A+'sword.png';

/* ---------- the moves ---------- */
/* what she can be asked: the word she hears for the arm or leg, and where it goes */
const MOVES=[['arm','up'],['arm','out'],['arm','down'],['hand','head'],['hand','shoulder'],['hand','back'],['hand','knee'],['leg','up'],['foot','out'],['foot','down']];
const DIR={up:1,out:1,down:1},SIDES=['left','right'],LEG={leg:1,foot:1},cap=s=>s[0].toUpperCase()+s.slice(1);
const call=(n,s,to)=>DIR[to]?cap(s)+' '+n+' '+to+'.':'Put your '+s+' hand on your '+to+'.',also=(n,s,to)=>{const l=call(n,s,to);return 'And '+l[0].toLowerCase()+l.slice(1);};
const was=(n,s)=>"That's your "+s+' '+n+'.',wasAt=to=>DIR[to]?"No, that's "+to+'.':"No, that's your "+to+'.';
const OTHER='No, not that one. The other one!',CALM='Nice and slow.',SLOW=['Slowly, slowly!','Slowly! You are not chopping wood!'],LATE='Never mind. Watch the class.',END='Very good, ladies! Same time tomorrow!';
const GOOD=['Good. Very good!','Lovely. Breathe out.','Beautiful! Like water.','Yes! Strong arms!'],CHAT=['Lady Wei! Please stop talking!','My knees are old. My arms are strong!','Is that Pearl? No dogs in my class!','This sword is wood. It is not a stick!'];
const other=s=>s==='left'?'right':'left',keyOf=(n,s)=>(s==='left'?'L':'R')+(LEG[n]?'L':'A'),sideOf=k=>k[0]==='L'?'left':'right';

/* ---------- the paper puppet ---------- */
/* every figure is one painting seen from behind: its arms and legs are cut out along these lines (pixels of the painting) and moved.
   All of it is for the left side; the right side is the same cut in the mirrored painting (x becomes mx - x). P the shoulder, H the
   palm, a how far the elbow is, w half of the soft bend there; hem: where the leg goes under the shorts, hip: what it turns about */
const UP=60; /* the paintings are this much taller, for the hair on top; y counts from the top of the head */
const CUT={mid:126.5,mx:253,P:[77,190],H:[33,274],a:49,w:11,s:27,
  at:{down:[33,274],out:[-17,190],up:[20,112],head:[78,96],shoulder:[74,174],back:[108,236],knee:[78,318]},foot:[86,388],
  arm:[[87,176],[87,236],[79,238],[70,248],[56,268],[53,284],[44,302],[34,307],[-4,307],[-4,250],[24,250],[36,232],[46,211],[47,202],[54,192],[64,178],[72,168],[80,165]],
  cut:[[74,173],[78,190],[84,206],[84,236],[79,241],[76,250],[64,264],[50,307],[-4,307],[-4,250],[24,250],[36,232],[46,211],[47,202],[54,192],[64,178],[70,170]],
  leg:[[76,334],[118,334],[118,362],[113,400],[56,400],[56,382],[77,372]],
  legCut:[[76,331],[90,331],[90,334.5],[120,334.5],[120,362],[115,400],[54,400],[54,382],[76,372]],hem:338,top:[79,116],hip:[98,312]};
const DOLL={w:Object.assign({},CUT,{src:A+'back-aluo.png'}),l:Object.assign({},CUT,{src:A+'back-lady.png'}),m:Object.assign({},CUT,{src:A+'back-maid.png'})};
/* how the wooden sword lies in a hand at each place (degrees, for the left hand); in between, the nearest places share it out */
const TILT={down:104,out:192,up:262,head:238,shoulder:222,back:292,knee:150},SW=[128,28,15,14,0.74];
function tilt(p){let s=0,n=0;for(const k in CUT.at){const a=CUT.at[k],w=1/(60+Math.pow(Math.hypot(a[0]-p[0],a[1]-p[1]),2));s+=w*TILT[k];n+=w;}return s/n*Math.PI/180;}
function drawSword(c,x,y){const im=pic(SWORD);if(!im)return;c.save();c.translate(x,y);c.rotate(tilt([x,y]));c.scale(SW[4],SW[4]);c.drawImage(im,-SW[2],-SW[3],SW[0],SW[1]);c.restore();}
const Q=3,DEG=Math.PI/180,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function path(c,p){c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();}
function canvas(w,h){const cv=document.createElement('canvas');cv.width=Math.ceil(w);cv.height=Math.ceil(h);const q=cv.getContext('2d');q.imageSmoothingEnabled=false;return [cv,q];}
/* cut one painting up, once: arms lie along x from the shoulder, so a bend is a row of thin upright slices */
function cutOut(k){const D=DOLL[k];if(D.parts)return D.parts;const im=pic(D.src);if(!im)return null;const W=im.naturalWidth,H=im.naturalHeight;
 D.L=Math.hypot(D.H[0]-D.P[0],D.H[1]-D.P[1]);D.rest=Math.atan2(D.H[1]-D.P[1],D.H[0]-D.P[0]);
 const side=flip=>{const put=q=>{if(flip){q.translate(D.mx,0);q.scale(-1,1);}q.drawImage(im,0,-UP);};
  const [av,a]=canvas(170*Q,110*Q);a.scale(Q,Q);a.translate(30,55);a.rotate(-D.rest);a.translate(-D.P[0],-D.P[1]);path(a,D.arm);a.clip();put(a);
  /* a dark line all round the sleeve, so a bent arm keeps its edge */
  const [ov,o]=canvas(170*Q,110*Q);for(const [x,y] of [[-1,0],[1,0],[0,-1],[0,1]])o.drawImage(av,x*Q,y*Q);o.globalCompositeOperation='source-in';o.fillStyle='#2c1820';o.fillRect(0,0,ov.width,ov.height);o.globalCompositeOperation='source-over';o.drawImage(av,0,0);
  /* the leg goes on, under the shorts: its top rows, drawn longer */
  const [lv,l]=canvas(140*Q,130*Q);l.scale(Q,Q);l.translate(0,-275);l.save();path(l,D.leg);l.clip();put(l);l.restore();l.save();l.beginPath();l.rect(D.top[0],D.hip[1]-14,D.top[1]-D.top[0],D.hem+1-D.hip[1]+14);l.clip();l.translate(0,D.hem);l.scale(1,12);l.translate(0,-D.hem-3);l.beginPath();l.rect(0,D.hem-1,140,4);l.clip();put(l);l.restore();
  return {arm:ov,leg:lv};};
 const [bv,b]=canvas(W*2,H*2);b.scale(2,2);b.translate(0,UP);b.drawImage(im,0,-UP);b.globalCompositeOperation='destination-out';for(const f of [0,1]){b.save();if(f){b.translate(D.mx,0);b.scale(-1,1);}path(b,D.cut);b.fill();path(b,D.legCut);b.fill();b.restore();}
 return D.parts={body:bv,L:side(false),R:side(true),W,H};}
/* the bend: where a hand at (x, y) puts the whole arm. Returns the slices' angles: a0 at the shoulder, b more after the elbow */
function chord(D,b){let x=0,y=0;const n=14,z=2*D.w/n;x+=D.a-D.w;for(let i=0;i<n;i++){const t=b*(i+0.5)/n;x+=Math.cos(t)*z;y+=Math.sin(t)*z;}const r=D.L-D.a-D.w;x+=Math.cos(b)*r;y+=Math.sin(b)*r;return [x,y];}
function reach(D,x,y){const dx=x-D.P[0],dy=y-D.P[1];let g=Math.atan2(dy,dx)/DEG;if(g<-78)g+=360;g=clamp(g,28,292);const d=clamp(Math.hypot(dx,dy),16,D.L-0.01);
 let lo=0,hi=165*DEG;for(let i=0;i<12;i++){const m=(lo+hi)/2,q=chord(D,m);if(Math.hypot(q[0],q[1])>d)lo=m;else hi=m;}
 /* the elbow points out: one way when the hand is low, the other way when it is high, and the arm is long in between */
 const s=clamp((g-150)/22,-1,1),b=lo*(s<0?-1:1)*Math.min(1,Math.abs(s)),q=chord(D,b),a0=g*DEG-Math.atan2(q[1],q[0]);
 return {a0,b,x:D.P[0]+Math.cos(a0)*q[0]-Math.sin(a0)*q[1],y:D.P[1]+Math.sin(a0)*q[0]+Math.cos(a0)*q[1]};}
/* part 0: the sleeve, behind the body; part 1: from its hem to the fingers, in front of it */
function drawArm(c,D,im,r,part){c.save();c.translate(D.P[0],D.P[1]);c.rotate(r.a0);const sl=(s,w,x)=>c.drawImage(im,(30+s)*Q,0,w*Q,110*Q,x,-55,w,110),n=14,z=2*D.w/n,e=0.6+Math.abs(r.b)/n*8;
 if(!part)sl(-30,30+D.s+1,-30);else{sl(D.s,D.a-D.w-D.s+0.6,D.s);c.translate(D.a-D.w,0);
  for(let i=0;i<n;i++){c.rotate(r.b/n/2);sl(D.a-D.w+i*z-e,z+2*e,-e);c.translate(z,0);c.rotate(r.b/n/2);}
  sl(D.a+D.w-e,140-D.a-D.w+e,-e);}c.restore();}
/* a leg: out turns it about the hip, up lifts it (from behind, a lifted knee only makes the foot come up) */
function drawLeg(c,D,im,f){const [o,u]=f,h=D.hip;c.save();c.translate(h[0],h[1]-u);c.rotate(o/95);c.translate(-h[0],-h[1]);c.drawImage(im,0,275,140,130);c.restore();}
/* pose {LA:[x, y] of the left palm, RA (mirrored, so the same numbers), LL:[out, up], RL}; (x, y) is the ground between the feet.
   A hand on a knee is lower than an arm can reach: the whole body goes down for it, and the knees come out from under the shorts */
const need=(D,p)=>p[0]>48?clamp(p[1]-D.P[1]-D.L+1,0,30):0,dip=(k,pose)=>Math.max(need(DOLL[k],pose.LA),need(DOLL[k],pose.RA));
function doll(c,k,x,y,z,pose,o){o=o||{};const D=DOLL[k],p=cutOut(k);if(!p)return;const drop=dip(k,pose),low=a=>a[1]-drop*Math.min(1,need(D,a)/8);
 c.save();c.translate(x,y);if(o.lean)c.rotate(o.lean);c.scale(z,z*(o.breath||1));c.translate(-D.mid,-397);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 const mir=f=>{c.save();c.translate(D.mx,0);c.scale(-1,1);f();c.restore();};
 drawLeg(c,D,p.L.leg,pose.LL);mir(()=>drawLeg(c,D,p.R.leg,pose.RL));c.translate(0,drop);
 const l=reach(D,pose.LA[0],low(pose.LA)),r=reach(D,pose.RA[0],low(pose.RA));
 drawArm(c,D,p.L.arm,l,0);mir(()=>drawArm(c,D,p.R.arm,r,0));c.drawImage(p.body,0,-UP,p.W,p.H);
 drawSword(c,l.x,l.y);mir(()=>drawSword(c,r.x,r.y));
 drawArm(c,D,p.L.arm,l,1);mir(()=>drawArm(c,D,p.R.arm,r,1));c.imageSmoothingEnabled=false;c.restore();}

/* ---------- the round ---------- */
const V=122,LAG=74; /* how fast a hand can float (pixels of the painting a second), and how far ahead her finger may be */
const clone=p=>({LA:p.LA.slice(),RA:p.RA.slice(),LL:p.LL.slice(),RL:p.RL.slice()});
const FOOT={down:[0,0],out:[40,0],up:[0,42]};
const spot=(k,key,to)=>key[1]==='A'?DOLL[k].at[to]:FOOT[to];
const LEAF=['..##.','.#oo#','#ooo#','#oo#.','.##..'];
MiniGames.titles.taichi='Sword Dance Says';
MiniGames.register('taichi',function(){
 const g={view:{minH:288},voice:'gongsun',rulebook:true,controls:'tap',capX:350,clock:[0,18,18,17],cfg:{warm:2,rush:8},minWords:6,maxWords:10,title:'SWORD DANCE SAYS',
  card:{face:A+'face-gongsun.png',host:'Madam Gongsun',goal:'Listen, then move slowly.'}};
 g.makeWords=function(list,ctx,opts){const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.cfg={warm:2,rush:[0,7,8,8][lv]};
  const ok={left:1,right:1};MOVES.forEach(m=>m.forEach(w=>{ok[w]=1;}));return S.take(list,ctx,{takes:['body','direction'],only:w=>!!ok[w.id],n:[0,8,10,10][lv],month:4});};
 g.init=function(rt){this.rt=rt;this.q=null;this.wait=0.5;this.held=null;this.fin=new S.Finger(this);this.trail=[];this.leaves=[];this.breath=0;this.wob=0;this.idle=0;this.turns=0;this.slips=0;this.sel=null;this.hop=0;this.bye='';this.last='';
  S.preload([BG,TEACHER,SWORD,DOLL.w.src,DOLL.l.src,DOLL.m.src]);this.st={LA:'down',RA:'down',LL:'down',RL:'down'};this.me=this.rest('w');
  this.mates=[{k:'l'},{k:'m'}].map((m,i)=>({k:m.k,pose:this.rest(m.k),go:{},t:0,late:0.25+i*0.22}));this.onView(rt.vw);};
 g.rest=k=>({LA:DOLL[k].at.down.slice(),RA:DOLL[k].at.down.slice(),LL:[0,0],RL:[0,0]});
 /* Madam Gongsun faces the class from the left; A-Luo is in front, big; Lady Wei and a maid stand behind on both sides */
 g.onView=function(v){const H=this.H=Math.round(v.H-v.bot),k=this.k=Math.min(0.76,(H-60)/400),f=this.y=H-11;this.x=410;
  const z=Math.min(0.47,k*0.69);this.mates.forEach((m,i)=>{m.x=[212,572][i];m.y=Math.round(f-52*k);m.z=z;});this.gr={x:58,y:Math.round(f-62*k),h:Math.round(Math.min(430*k*0.84,H*0.66))};this.back=null;this.trail=[];};
 /* from the painting to the screen and back */
 g.toX=(key,x)=>g.x+((key[0]==='L'?x:DOLL.w.mx-x)-DOLL.w.mid)*g.k;g.toY=y=>g.y+(y-397)*g.k;
 g.fromX=(key,x)=>{const q=(x-g.x)/g.k+DOLL.w.mid;return key[0]==='L'?q:DOLL.w.mx-q;};g.fromY=y=>(y-g.y)/g.k+397;
 /* where a hand or a foot is now, in the painting */
 g.end=function(key,pose){const p=(pose||this.me)[key];const D=DOLL.w;if(key[1]==='A')return [p[0],p[1]+this.sink(key)*(1-Math.min(1,need(D,p)/8))];const a=p[0]/95,dx=D.foot[0]-D.hip[0],dy=D.foot[1]-D.hip[1];return [D.hip[0]+dx*Math.cos(a)-dy*Math.sin(a),D.hip[1]+dx*Math.sin(a)+dy*Math.cos(a)-p[1]];};
 /* how far down the body is because the other hand is on a knee: then everything on it is lower */
 g.sink=function(key){return need(DOLL.w,this.me[key==='LA'?'RA':'LA']);};
 g.endAt=function(key){const p=this.end(key);return {x:this.toX(key,p[0]),y:this.toY(p[1])};};
 g.spotAt=function(key,to){const D=DOLL.w,p=key[1]==='A'?[D.at[to][0],D.at[to][1]+(to==='knee'?0:this.sink(key))]:this.end(key,{[key]:FOOT[to]});return {x:this.toX(key,p[0]),y:this.toY(p[1])};};
 g.live=function(){const q=this.q,t=this.rt.turn;return !!(q&&q.on&&!q.done&&!q.back&&t&&!t.done&&!this.rt.noMore&&!(this.held&&this.held.off==null));};
 g.todo=function(){return this.q?this.q.need.filter(n=>!n.done):[];};

 /* a move for this word that changes something: not where that arm already is; one leg at a time; a hand on a knee needs both feet down */
 g.moveFor=function(w,not){const st=this.st,all=[],legUp=['LL','RL'].find(k=>st[k]!=='down');
  for(const [n,to] of MOVES)for(const s of SIDES){const key=keyOf(n,s);if(st[key]===to||not&&(not.key===key||LEG[n]&&LEG[not.n]))continue;
   if(w&&w!==n&&w!==to&&w!==s)continue;
   if(LEG[n]&&to==='down'&&!(st[key]==='up'||st[key]==='out'))continue;if(LEG[n]&&to!=='down'&&(legUp&&legUp!==key||st[key]!=='down'))continue;
   if(LEG[n]&&to==='up'&&(st.LA==='knee'||st.RA==='knee'||not&&not.to==='knee'))continue;if(to==='knee'&&(legUp||not&&LEG[not.n])||not&&n==='hand'&&not.n==='hand')continue;
   all.push({n,s,to,key,done:false});}
  const fresh=all.filter(m=>m.key+m.to!==this.last&&(!w||m.key!==this.lastKey));return all.length?pick(fresh.length?fresh:all):null;};
 g.newCall=function(t){const rt=this.rt,lv=this.level,easy=t.demo||t.phase==='warm'||t.phase==='new';
  let m=this.moveFor(t.word.id)||this.moveFor(null);
  if([m.n,m.s,m.to].indexOf(t.word.id)<0){const id=pick([m.n,m.s].concat(S.word(m.to)?[m.to]:[]));this.swap(t,id);}
  const need=[m];if(!easy&&(lv===2&&DIR[m.to]&&Math.random()<0.6||lv===3&&Math.random()<0.6)){const b=this.moveFor(null,m);if(b)need.push(b);}
  this.last=m.key+m.to;this.lastKey=m.key;
  const flip=lv===3&&!easy&&need.length===1&&Math.random()<0.5,said=flip?[call(m.n,other(m.s),m.to),OTHER]:need.map((n,i)=>(i?also:call)(n.n,n.s,n.to));
  if(need.length===1&&DIR[m.to]&&(t.demo||t.phase==='warm'))said.push(CALM);
  const chat=!easy&&!t.special&&this.turns>2&&this.turns%4===3?CHAT[(this.turns>>2)%CHAT.length]:'';this.turns++;
  this.q={need,said,flip,chat,on:false,done:false,back:0,show:false,note:''};this.sel=null;this.idle=0;this.slips=0;this.bye='';
  if(t.clock){const c=t.clock;c.max=Math.max(c.max*(need.length>1?1.6:1),6*need.length);c.t=c.max;}
  /* a foot in the air comes down by itself when the next move is not about it */
  for(const k of ['LL','RL'])if(this.st[k]!=='down'&&!need.some(n=>n.key===k)){this.st[k]='down';this.drift=k;this.mates.forEach(q=>{q.go[k]='down';});}
  if(chat){const q=this.q;q.t=0.5;S.speak(rt,[['gongsun',chat]]).then(()=>{q.over=true;});}else this.ask();};
 g.swap=function(t,id){const w=this.rt.words.find(x=>x.id===id)||Object.assign({},S.word(id));if(!w.id)return;if(w.pic!==true&&!w.draw)w.draw=S.hearIcon;const met=this.rt.dir.met,i=met.findIndex(x=>x===t.word);t.word=w;if(met.some(x=>x.id===id)){if(i>=0&&!this.rt.dir.miss[met[i].id]&&this.rt.dir.total===0)met.splice(i,1);return;}met.push(w);};
 g.ask=function(){const q=this.q;q.on=true;q.chat='';S.speak(this.rt,q.said.map(s=>['gongsun',s]),this.rt.turn.slow||this.rt.dir.slow);};
 g.onHear=function(){const q=this.q;if(q&&q.on&&!q.done)S.speak(this.rt,q.said.map(s=>['gongsun',s]),this.rt.dir.slow);};
 g.showIt=function(){const q=this.q;q.show=true;this.mates.forEach(m=>{q.need.forEach(n=>{if(!n.done)m.go[n.key]=n.to;});m.t=0.05;});};
 g.onHint=function(){if(!this.live())return;this.rt.hint();this.plain();this.showIt();};
 /* after a mistake or a hint: the move itself, in plain words */
 g.plain=function(){const q=this.q;q.said=q.need.map((n,i)=>(i?also:call)(n.n,n.s,n.to));q.flip=false;};

 /* ---------- her hand ---------- */
 g.onDown=function(x,y){if(!this.live()||this.held)return false;let b=null,bd=34;for(const key of ['LA','RA','LL','RL']){const e=this.endAt(key),d=Math.hypot(e.x-x,e.y-y);if(d<bd){bd=d;b=key;}}
  if(!b)return false;return this.take(b,x,y);};
 g.take=function(key,x,y){if(this.q.need.some(n=>n.done&&n.key===key)){Sound.boing();return false;}
  if(key[1]==='L'&&['LL','RL'].some(k=>k!==key&&this.st[k]!=='down')){this.wob=0.5;Sound.boing();return false;} /* never both feet off the ground */
  const e=this.endAt(key),up=this.rt.isAuto()?0:S.holdY();this.held={key,x,y,off:[e.x-x,e.y-y],up:key[1]==='A'?up:up*0.5,from:this.st[key],way:0,beep:0,soft:[this.fromX(key,x),this.fromY(y)]};this.idle=0;Sound.tone(262,0.25,'sine',0.05);return true;};
 g.onMove=function(x,y){const h=this.held;if(h&&h.off){h.x=x;h.y=y;}};
 /* where her finger wants it: the point in the painting, and that point as near as the arm or the leg can go */
 g.want=function(h){const x=this.fromX(h.key,h.x+h.off[0]),y=this.fromY(h.y+h.off[1]),D=DOLL.w,z=h.key[1]==='A'?this.sink(h.key):0;return [x,z&&!(x>48&&y>D.P[1]+D.L+z-6)?y-z:y];};
 g.limit=function(key,p){const D=DOLL.w;if(key[1]==='A'){const n=need(D,p),r=reach(D,p[0],p[1]-n);return [r.x,r.y+n];}const o=clamp(D.foot[0]-p[0],-2,44);return [o,clamp(D.foot[1]-p[1]-o*0.12,0,46)];};
 /* the place this point means; the asked one wins when two are almost as near */
 g.near=function(h){const p=this.want(h);if(h.key[1]==='L'){const o=DOLL.w.foot[0]-p[0],u=DOLL.w.foot[1]-p[1];if(Math.hypot(Math.max(0,o),Math.max(0,u))<17)return 'down';return u>o?'up':'out';}
  const q=this.limit(h.key,p),at=DOLL.w.at,n=this.todo().find(a=>a.key===h.key);if(n&&n.to==='up'&&p[1]<70)return 'up'; /* high over her head is up too */let b=null,bd=52;for(const to in at){let d=Math.hypot(at[to][0]-q[0],at[to][1]-q[1]);if(n&&n.to===to)d-=8;if(to===h.from)d+=6;if(d<bd){bd=d;b=to;}}return b;};
 g.onUp=function(x,y,cancel){const h=this.held;if(!h||!h.off)return;if(!cancel){h.x=x;h.y=y;if(h.soft&&Math.hypot(this.fromX(h.key,x)-h.soft[0],this.fromY(y)-h.soft[1])>LAG){this.wobble();return;}}const to=cancel?h.from:this.near(h)||h.from;h.off=null;h.to=to;};
 /* her finger ran away from the hand */
 g.wobble=function(){const rt=this.rt,h=this.held;rt.slip();h.off=null;h.to=h.from;h.fell=true;this.wob=1;Sound.boing();const say=SLOW[this.slips%2];this.slips++;this.q.note=say;this.q.noteT=1.7;S.speak(rt,[['gongsun',say]]);
  for(let i=0;i<7;i++)this.leaves.push({x:this.x-120+i*38+Math.random()*20,y:44-Math.random()*90,z:pick([2,3]),v:46+Math.random()*26,s:Math.random()*6,c:pick(['#f0a3b4','#d9788f','#ffe0e6','#f7bcc8'])});};
 /* it has come to rest: the answer */
 g.settle=function(h){const rt=this.rt,t=rt.turn,q=this.q,to=h.to;this.held=null;this.sel=null;if(to===h.from||!q||q.done)return;
  const n=q.need.find(a=>!a.done&&a.key===h.key),e=this.endAt(h.key);this.st[h.key]=to;
  if(n&&n.to===to){n.done=true;q.note='';this.breath=1;Sound.tone(392,0.5,'sine',0.06);Sound.tone(587,0.7,'sine',0.045,null,0.12);this.mates.forEach(m=>{m.go[h.key]=to;m.t=m.late;});
   if(this.todo().length){rt.parts.push(new P.FX.Mark(e.x,Math.max(e.y,84),true));return;}
   if(!t.missed)q.need.forEach(a=>[a.n,a.s,a.to].forEach(id=>{if(S.word(id))rt.test(id,true);}));
   rt.fxRight(e.x,Math.max(e.y,84));if(t.special)rt.fxHearts(this.x,this.toY(60));rt.endTurn();q.done=true;this.hop=0.3;this.bye=t.special?END:GOOD[this.turns%GOOD.length];if(!t.demo||t.special)S.speak(rt,[['gongsun',this.bye]]);this.wait=1.6/Math.max(0.8,rt.speed());return;}
  /* what it was: another arm or leg, or the right one in another place */
  const f=n||this.todo()[0],leg=h.key[1]==='L',mine=sideOf(h.key),noun=leg===!!LEG[f.n]?f.n:leg?to==='up'?'leg':'foot':DIR[to]?'arm':'hand';
  const line=n?wasAt(to):was(noun,mine),bad=n?S.word(f.to)?f.to:f.n:!!LEG[f.n]!==leg?f.n:f.s;q.tag=n?to:mine+' '+noun;q.tagKey=h.key;q.note=line;q.noteT=2.6;
  rt.fxWrong(e.x,Math.max(e.y,84));if(!t.missed&&!t.demo){if(bad!==t.word.id){rt.test(t.word.id,true);this.swap(t,bad);}rt.markMiss(t);}
  this.plain();q.back=1.7;q.fix={key:h.key,to:h.from};if(rt.failed)return;this.showIt();S.speak(rt,[['gongsun',line]].concat(this.todo().map(a=>['gongsun',call(a.n,a.s,a.to)])));};
 g.onTimeUp=function(turn){const q=this.q;this.held=null;if(q){if(q.fix){this.st[q.fix.key]=q.fix.to;q.fix=null;}q.back=0;q.need.forEach(n=>{this.st[n.key]=n.to;n.done=true;this.mates.forEach(m=>{m.go[n.key]=n.to;m.t=m.late;});});q.done=true;this.bye=LATE;if(!this.rt.failed)S.speak(this.rt,[['gongsun',LATE]]);}this.wait=2;this.rt.endTurn(turn);};
 /* keys: arrows go to a hand or a foot, E takes it; then arrows go from place to place and E moves it there, slowly */
 g.targets=function(){if(!this.live()||this.held)return [];const box=(id,p)=>({id,x:p.x-15,y:p.y-15,w:30,h:30});
  if(this.sel){const k=this.sel;return Object.keys(k[1]==='A'?DOLL.w.at:FOOT).map(to=>box('to-'+to,this.spotAt(k,to)));}
  return ['LA','RA','LL','RL'].map(k=>box(k,this.endAt(k)));};
 g.pick=function(id){if(!this.live())return;if(!this.sel){if(!L.keysHints())return;const e=this.endAt(id);if(this.take(id,e.x,e.y)){this.held=null;this.sel=id;this.rt.selId='to-'+this.st[id];}return;}
  const k=this.sel,to=id.slice(3);this.sel=null;if(to===this.st[k])return;this.held={key:k,from:this.st[k],to,off:null,way:0,beep:0};};

 /* move one arm or leg a little towards a point; true when it is there */
 const turnOf=(P,q)=>{let a=Math.atan2(q[1]-P[1],q[0]-P[0]);return a<-78*DEG?a+2*Math.PI:a;};
 const glide=(pose,key,to,d,D)=>{const p=pose[key];
  /* an arm goes round its shoulder, never through it */
  if(D&&key[1]==='A'){const a=turnOf(D.P,p),b=turnOf(D.P,to),r=Math.hypot(p[0]-D.P[0],p[1]-D.P[1]),e=Math.hypot(to[0]-D.P[0],to[1]-D.P[1]),n=Math.hypot((b-a)*(r+e)/2,e-r),f=n<=d?1:d/n;if(f===1){pose[key]=to.slice();return true;}const w=a+(b-a)*f,z=r+(e-r)*f;p[0]=D.P[0]+Math.cos(w)*z;p[1]=D.P[1]+Math.sin(w)*z;return false;}
  const dx=to[0]-p[0],dy=to[1]-p[1],n=Math.hypot(dx,dy);if(n<=d){pose[key]=to.slice();return true;}p[0]+=dx/n*d;p[1]+=dy/n*d;return false;};
 g.update=function(dt){const rt=this.rt,q=this.q,h=this.held,sp=Math.max(0.8,rt.speed()),v=V*(0.9+0.12*sp);
  if(this.breath>0)this.breath-=dt/1.3;if(this.wob>0)this.wob-=dt;if(this.hop>0)this.hop-=dt;
  this.trail.forEach(p=>{p.t-=dt;});this.trail=this.trail.filter(p=>p.t>0);this.leaves.forEach(l=>{l.y+=l.v*dt;l.x+=Math.sin(l.y/16+l.s)*26*dt;});this.leaves=this.leaves.filter(l=>l.y<this.H+10);
  if(q){if(q.noteT>0&&(q.noteT-=dt)<=0)q.note='';
   if(q.chat){q.t-=dt;if(q.t<=0&&(q.over||rt.talkT<=0))this.ask();}
   if(q.back>0){q.back-=dt;if(q.back<=0){q.back=0;if(q.fix){this.st[q.fix.key]=q.fix.to;q.fix=null;}}}}
  /* the limb in her hand */
  if(h){if(h.off){const up=Math.min(1,dt*4);h.off[0]-=h.off[0]*up;h.off[1]-=(h.off[1]+h.up)*up;}
   const goal=h.off?this.limit(h.key,this.want(h)):spot('w',h.key,h.to),p=this.me[h.key],far=Math.hypot(goal[0]-p[0],goal[1]-p[1]);
   /* a quiet point runs after her finger at the speed of the dance: when it is left too far behind, she was too fast (never the arm's own way round) */
   if(h.off){const w=[this.fromX(h.key,h.x),this.fromY(h.y)],s=h.soft,dx=w[0]-s[0],dy=w[1]-s[1],n=Math.hypot(dx,dy),k=n>v*dt?v*dt/n:1;h.soft=[s[0]+dx*k,s[1]+dy*k];h.lag=n*(1-k);}
   if(h.off&&h.lag>LAG)this.wobble();
   else{const there=glide(this.me,h.key,goal,v*(h.fell?1.6:1.25)*dt,DOLL.w),step=Math.min(far,v*1.25*dt);h.way+=step;h.beep+=step;const e=this.endAt(h.key);
    if(far>1&&!h.fell){const l=this.trail[this.trail.length-1];if(!l||Math.hypot(l.x-e.x,l.y-e.y)>4)this.trail.push({x:e.x,y:e.y,t:1.1});if(h.beep>17){h.beep=0;Sound.tone(262*Math.pow(2,Math.min(1.2,h.way/190)),0.3,'sine',0.028);}}
    if(!h.off&&there)this.settle(h);}}
  for(const k in this.me)if(!(this.held&&this.held.key===k))glide(this.me,k,spot('w',k,this.st[k]),v*dt,DOLL.w);
  for(const m of this.mates){if(m.t>0){m.t-=dt;continue;}for(const k in m.go)if(glide(m.pose,k,spot(m.k,k,m.go[k]),v*1.05*dt,DOLL[m.k]))delete m.go[k];}
  if(this.live()&&!this.held)this.idle+=dt;
  if((!q||q.done)&&!rt.noMore){this.wait-=dt;if(this.wait<=0&&(rt.talkT<=0||this.wait<-2.5)){const t=rt.nextTurn();if(t)this.newCall(t);}}
  this.auto(dt);this.fin.step(dt);};
 /* the example and the checks: the same slow finger she uses */
 g.auto=function(){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||this.held||f.busy()||rt.talkT>0||rt.lockT>0||this.idle<0.35)return;
  let n=this.todo()[0],key=n.key,to=n.to;
  if(rt.auto&&rt.err&&!rt.turn.demo&&Math.random()<rt.err){const w=key[1]==='A'?key[0]==='L'?'RA':'LA':['up','out'].find(d=>d!==to&&d!==this.st[key])?key:key;if(w!==key&&this.st[w]!==to)key=w;else to=key[1]==='A'?['up','out','head'].find(d=>d!==to&&d!==this.st[key]):['up','out','down'].find(d=>d!==to&&d!==this.st[key]);}
  const a=this.endAt(key),b=this.spotAt(key,to),go=[[a.x,a.y,0.15]];
  if(key[1]==='L'){const s=key[0]==='L'?-1:1;go.push(to==='down'?[a.x-(this.st[key]==='out'?s*42*this.k:0),a.y+(this.st[key]==='up'?46*this.k:0),0.2]:to==='up'?[a.x,a.y-46*this.k,0.2]:[a.x+s*44*this.k,a.y,0.2]);}
  else{const hi={up:1,head:1},w=hi[to]&&this.st[key]==='down'||hi[this.st[key]]&&to==='down'?this.spotAt(key,'out'):null;if(w)go.push([w.x+(this.x-w.x)*0.06,w.y,0]);go.push([b.x,b.y,0.25]);}
  f.x=a.x;f.y=a.y;f.go(go,null,V*this.k*(rt.turn.demo?0.85:1.1));};

 /* ---------- drawing ---------- */
 /* on the count of moves: a petal */
 const leaf=(c,x,y,z,col)=>LEAF.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]!=='.')R(c,x+i*z,y+j*z,z,z,r[i]==='#'?'#4a2a12':col);});
 g.countPic=(c,x,y)=>leaf(c,x+1,y+4,3,'#f0a3b4');
 g.draw=function(c,t){const rt=this.rt,q=this.q,v=rt.vw,k=this.k,W=Math.ceil(v.W)+2;S.back(this,c,BG,{y:60,low:62});
  /* the morning: cool at first, warm at the end */
  const pr=rt.dir.total?rt.progress():0;c.globalAlpha=pr<0.5?0.16*(1-pr*2):0.12*(pr*2-1);R(c,-v.l-1,0,W,v.H,pr<0.5?'#3f6fb0':'#ffb02e');c.globalAlpha=1;
  const sway=Math.sin(t*1.7)*0.004;
  /* the teacher */
  const G=this.gr,im=pic(TEACHER),gw=G.h*260/430;S.blob(c,G.x,G.y-2,gw*0.3,0.3);if(im)S.cover(c,im,Math.round(G.x-gw/2),G.y-G.h*(1+sway)-L.hopY(this.hop),gw,G.h*(1+sway));
  for(const m of this.mates){S.blob(c,m.x,m.y-1,66*m.z,0.3);doll(c,m.k,m.x,m.y,m.z,m.pose,{breath:1+Math.sin(t*1.7+m.x)*0.004,lean:this.lean(m.pose)});}
  /* the breath this move has left: a ring on the ground */
  const p=S.left(rt),x=this.x,y=this.y,rx=104*k,ry=22*k,live=q&&q.on&&!q.done;S.blob(c,x,y-1,70*k,0.34);
  if(live&&p!=null){c.lineCap='round';const arc=(w,col,f)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.ellipse(x,y-2,rx,ry,0,Math.PI/2-Math.PI*f,Math.PI/2+Math.PI*f);c.stroke();};arc(6,INK,p);arc(3.4,p>0.5?'#7ed6a5':p>0.25?'#ffd166':'#ff8a75',p);c.lineCap='butt';}
  if(this.breath>0){const b=1-this.breath;c.globalAlpha=this.breath*0.7;c.strokeStyle='#fff6d0';c.lineWidth=4;c.beginPath();c.ellipse(x,y-2,rx*(1+b*0.9),ry*(1+b*0.9),0,0,7);c.stroke();c.globalAlpha=1;}
  c.lineWidth=1;
  /* A-Luo */
  const w=this.wob>0?Math.sin(this.wob*19)*0.075*this.wob:0;doll(c,'w',x,y,k,this.me,{lean:w+this.lean(this.me),breath:1+sway+(this.breath>0?Math.sin(this.breath*Math.PI)*0.014:0)});
  /* the soft trail of a slow hand */
  for(const a of this.trail){c.globalAlpha=Math.min(0.5,a.t*0.5);c.fillStyle='#fff2b0';c.beginPath();c.arc(a.x,a.y,2+a.t*4,0,7);c.fill();}c.globalAlpha=1;
  this.drawHold(c,t);
  if(q&&q.back>0&&q.tag){const e=this.endAt(q.tagKey);S.ring(c,e.x,e.y,17,0,P.RED);plate(c,q.tag,clamp(e.x,46,594),Math.min(e.y+22,this.H-26));}
  for(const l of this.leaves)leaf(c,Math.round(l.x),Math.round(l.y),l.z,l.c);
  this.drawTalk(c,rt,q);this.fin.draw(c);};
 /* the body leans a little over the foot it stands on */
 g.lean=p=>(p.RL[1]-p.LL[1])/42*-0.03+(p.RL[0]-p.LL[0])/40*-0.012;
 g.drawHold=function(c,t){const h=this.held;
  if(h&&h.off){const at=h.key[1]==='A'?DOLL.w.at:FOOT,to=this.near(h),e=this.endAt(h.key),f=clamp((h.lag||0)/LAG,0,1);
   /* every place this hand can go, so nothing is given away; the one she is over is lit */
   for(const id in at){if(id===h.from&&id!==to)continue;const s=this.spotAt(h.key,id);if(id===to)S.ring(c,s.x,s.y,15,t);else{c.globalAlpha=0.55;c.strokeStyle='#fffbe8';c.lineWidth=2;c.setLineDash([4,4]);c.beginPath();c.arc(s.x,s.y,11,0,7);c.stroke();c.setLineDash([]);c.globalAlpha=1;}}
   /* the thread between the hand and her finger: it gets red before it breaks */
   const wx=h.x+h.off[0],wy=h.y+h.off[1];if(f>0.12){c.lineCap='round';c.strokeStyle=INK;c.lineWidth=5;c.beginPath();c.moveTo(e.x,e.y);c.lineTo(wx,wy);c.stroke();c.strokeStyle=f>0.72?'#ff6a55':f>0.42?'#ffd166':'#fff6d0';c.lineWidth=2.6;c.beginPath();c.moveTo(e.x,e.y);c.lineTo(wx,wy);c.stroke();c.lineCap='butt';c.fillStyle=INK;c.beginPath();c.arc(wx,wy,5,0,7);c.fill();c.fillStyle='#fff6d0';c.beginPath();c.arc(wx,wy,3.4,0,7);c.fill();}c.lineWidth=1;return;}
  if(!this.live()||this.held)return;
  /* the four things she can take hold of */
  const a=0.35+0.25*Math.sin(t*3.2),big=this.idle>3?1:0;for(const k of ['LA','RA','LL','RL']){if(this.sel&&this.sel!==k)continue;const e=this.endAt(k);c.globalAlpha=a+big*0.25;c.strokeStyle='#fffbe8';c.lineWidth=2.5;c.beginPath();c.arc(e.x,e.y,15+big*Math.sin(t*3.2)*2,0,7);c.stroke();}c.globalAlpha=1;c.lineWidth=1;};
 g.drawTalk=function(c,rt,q){if(!q)return;const G=this.gr,o={x:G.x+44,y:Math.max(42,G.y-G.h-14),ty:15,p:null,shown:true};
  let ls;if(q.done){if(!this.bye)return;ls=[{s:this.bye}];}else if(q.chat)ls=[{s:q.chat}];else if(!q.on)return;
  else if(q.note)ls=[{s:q.note}];else{o.shown=rt.written()||!!(rt.turn&&rt.turn.missed);o.p=S.left(rt);ls=[];if(o.shown)q.said.forEach((s,i)=>{const many=q.need.length>1,at=s.indexOf(' on your ');if(at>0){const n=q.need[i];if(many&&n.done)s=cap(n.s)+' hand on your '+n.to+'.';else{ls.push({s:s.slice(0,at)});s=s.slice(at+1);}}ls.push(many?{s,done:q.need[i].done}:{s});});}
  o.lines=ls;S.beside(c,rt,o);};
 /* every line Madam Gongsun can say, for the voice list (game/tools/minigame-lines.js) */
 g.allLines=function(){const o=[];for(const [n,to] of MOVES)for(const s of SIDES)o.push(call(n,s,to),also(n,s,to));for(const n of ['arm','hand','leg','foot'])for(const s of SIDES)o.push(was(n,s));
  [...new Set(MOVES.map(m=>m[1]))].forEach(to=>o.push(wasAt(to)));return [...new Set(o.concat(OTHER,CALM,SLOW,LATE,END,GOOD,CHAT))].map(l=>['gongsun',l]);};
 return g;
});
})();
