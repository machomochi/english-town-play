/* EnglishTown mini-game: Paper Round (Old Street, the paper round job).
   Rebuilt 22 December 2026 as a full-screen walking game: a bag with several letters at once, a busy street, doors to remember.
   At his newsstand Grandpa Lau gives her one, two or three letters and says where each one goes: "This one is for the bank."
   She keeps it in her head, crosses the road and knocks at the right doors, in any order, then comes back for more. The envelopes in
   the bag (top of the screen) show how many are left; touching the bag, or the ear, says them again, as often as she likes.
   The road: three lanes, cars, minibuses and bikes. The line between two lanes is safe to stand on, and at the zebra crossing the
   cars stop once a driver sees her waiting. Too close to a car: it honks and she jumps back to the pavement. That is a slip, so it
   costs time and one coin, never a heart. Knocking at the wrong door is the English mistake: the person who opens says what this
   place is, and she reads the envelope again (a heart, once per letter).
   To knock: walk up against a door, or touch it, or E. Touching the street walks her there.
   Levels: 1 four doors with pictures, the letters are written while he talks; 2 five doors, written in the first half; 3 six doors
   with words, voice only, more traffic. Bags of 1, 2, 2, 3 letters, then faster to 3. The traffic speeds up with rt.speed().
   Places come from the curriculum (takes: place). The street is the town's own pictures. Needs minigames.js, parts.js, stage.js first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,rnd,Sound,pic,hopY}=L,{R,step,text,textW,panel,wood,plate,INK,GOLD,TEAL,CREAM}=P;
const A='assets/world/',world=n=>A+n+'.png',HER='nar',clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* places with no door to post a letter through ("Can you take this to the road?" makes no sense): never on a letter */
const NOMAIL={home:1,street:1,road:1,bridge:1,park:1,sea:1,beach:1};
/* each place: its house, the middle of the door and the door's size, where the sign hangs (all from the picture's left and foot), who opens */
const DOORS={shop:{b:'building-shop',w:228,d:148,dw:70,dh:72,s:57,who:'may',v:'may'},clinic:{b:'building-clinic',w:232,d:116,dw:58,dh:74,s:44,who:'nurse',v:'amy'},
 hotel:{b:'building-tea',w:242,d:120,dw:54,dh:75,s:46,who:'look-8',v:'yip'},bank:{b:'building-laundromat',w:186,d:134,dw:34,dh:56,s:70,sw:92,who:'look-3',v:'ming'},
 station:{b:'building-farmhouse',w:154,d:48,dw:34,dh:52,s:107,sw:64,who:'driver',v:'wong'},market:{b:'building-fish',w:186,d:128,dw:72,dh:58,s:46,who:'look-11',v:'chan'}};
const OTHER={b:'building-kwan',w:154,d:123,dw:32,dh:52,s:58,who:'look-7',v:'yip'};
/* what is said: his three ways to give a letter (first, second, third in the bag), and what the doors say */
const ASK=[w=>'This one is for the '+w+'.',w=>'This letter goes to the '+w+'.',w=>'Can you take this to the '+w+'?'];
const NOT=w=>'Sorry, this is the '+w+'.',THANKS='Thank you!',HIM="It's for me! Thank you!",CARE='Careful!',LATE="I'll take it later, then.";
const BAGS=[0,[1,2,2,3,2,3,2],[1,2,3,3,3,2],[1,3,3,3,3,3]],RUSH=[0,5,7,9],GAPS=[0,[210,400],[170,330],[135,270]],WAITS=[0,0.5,1,1.5];
const HUES=[null,null,['#d83a34','#ffd2c8'],['#e0a52c','#ffe9b8'],['#2f9e72','#cdebd6'],['','#e9ecef']],RIDERS=['student','look-3','look-8','look-1','look-10'],WALKERS=['look-5','office-man','look-9','look-7'];
const WALK=165,ZW=66,M=110;

/* a picture at its own size, bottom centre at (x,y) */
function put(c,n,x,y){const im=pic(world(n));if(im)c.drawImage(im,Math.round(x-im.naturalWidth/2),Math.round(y-im.naturalHeight));return !!im;}
function tile(c,n,x,y,w,h){const im=pic(world(n));if(!im||h<=0)return;const tw=im.naturalWidth,th=im.naturalHeight;c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
 for(let b=y;b<y+h;b+=th)for(let a=Math.floor(x/tw)*tw;a<x+w;a+=tw)c.drawImage(im,a,b);c.restore();}
/* the town's car in another paint: [hue, how deep]; no hue is the silver one */
const paints={};
function carPic(h){const im=pic(world('prop-car'));if(!im||!h)return im;if(paints[h])return paints[h];const cv=document.createElement('canvas');cv.width=im.naturalWidth;cv.height=im.naturalHeight;const q=cv.getContext('2d');
 q.drawImage(im,0,0);const f=(op,k)=>{q.globalCompositeOperation=op;q.fillStyle=k;q.fillRect(0,0,cv.width,cv.height);};if(h[0])f('hue',h[0]);else f('saturation','#8a8a8a');f('multiply',h[1]);q.globalCompositeOperation='destination-in';q.drawImage(im,0,0);return paints[h]=cv;}

MiniGames.titles.crossing='Paper Round';
MiniGames.register('crossing',function(){
 const g={voice:'lau',rulebook:true,view:{minH:288},controls:'walk',clock:[0,25,25,26],cfg:{warm:1,rush:5},minWords:3,maxWords:6,title:'PAPER ROUND',capX:447,outro:true,
  card:{host:'Grandpa Lau',goal:'Remember each door. Watch the cars!'}};
 g.makeWords=function(list,ctx,opts){const lv=this.level=clamp((opts&&opts.level)|0||1,1,3);this.cfg={warm:1,rush:RUSH[lv]};
  return L.takeWords(list,ctx,{takes:['place'],n:3+lv,only:w=>!NOMAIL[w.id]&&String(w.t).length<=8});};
 g.init=function(rt){this.rt=rt;/* the street: the doors in a new order every round, his newsstand in the middle of the other side */
  let x=70;const ws=shuffle(rt.words);if(ws[0].id==='station')ws.push(ws.shift());/* its keeper stands on the left, so there must be a house there */
  this.doors=ws.map(w=>{const k=DOORS[w.id]||OTHER,d={w,k,x0:x,x:x+k.d,sx:x+k.s,near:0,glow:0,name:0,out:null,ok:0};x+=k.w+20;return d;});
  this.W=Math.max(640,x+215);const cx=this.cx=Math.round(this.W/2);this.zx=cx-135;this.lau={x:cx+6,hop:0};
  this.p={x:cx-34,y:0,hop:0,side:'near',safe:0};this.cam=clamp(cx-320,0,this.W-640);this.open=[];this.trip=0;this.told=0;this.list=0;this.last=false;this.wait=0.3;this.idle=0;this.goal=null;this.jump=null;this.pan=null;this.late=0;this.oops=0;this.over=0;this.A={};
  this.zt=0;this.zon=false;this.zhold=0;this.cry=null;this.lanes=[{dir:-1,v:95},{dir:1,v:122},{dir:1,v:84}].map((l,i)=>Object.assign(l,{i,cars:[],gap:0}));
  this.folk=WALKERS.map((who,i)=>({who,x:this.W*(0.12+i*0.25),far:i%2===0,d:i%3?1:-1,v:24+i*4}));
  ['prop-car','prop-bus','prop-tree','prop-bush','prop-flowers','prop-planter','prop-street-lamp','prop-sign-stop','prop-bench','prop-bin','prop-mailbox','prop-hydrant','prop-stall-news','tex-road','tex-pavement','tex-grass'].concat(this.doors.map(d=>d.k.b)).forEach(n=>pic(world(n)));
  [S.card('letter'),S.card('bike')].concat(rt.words.map(w=>S.card(w.id)),['her','him','passer-lee'].concat(RIDERS,WALKERS,this.doors.map(d=>d.k.who)).map(n=>'assets/characters/char-'+n+'-walk.png')).forEach(pic);
  this.onView(rt.vw);
  for(const l of this.lanes)for(let q=-M-60;q<this.W+M;){const v=this.car(l,q);q+=v.w+this.gapOf();l.cars.push(v);}
  for(const l of this.lanes)if(l.dir>0)l.cars.reverse();}; /* the one in front comes first */
 /* the houses at the top, their pavement, three lanes, her pavement. A taller screen gives every part a little more room */
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),ex=clamp(fl-288,0,200),old=this.B;this.near=Math.round(40+ex*0.33);this.lh=35+Math.floor(ex*0.055);const pave=26+Math.round(ex*0.07);
  this.B=fl-this.near;this.T=this.B-3*this.lh;this.F=this.T-pave;this.nearY=this.B+Math.min(28,Math.round(this.near*0.62));this._st=null;
  if(this.p){const p=this.p;p.y=!p.y||p.side==='near'?this.nearY:this.F+14;if(this.goal)this.goal=null;}};
 g.yOf=l=>Math.round(g.T+l.i*g.lh+g.lh*0.76);
 g.gapOf=function(){const q=GAPS[this.level];return rnd(q[0],q[1]);};
 g.car=function(l,x){const r=Math.random(),k=l.i===0&&r<0.34&&!(this.last&&this.open.length<2)?'bus':l.i===2&&r<0.42?'bike':'car',w=k==='bus'?166:k==='bike'?48:90;return {k,w,x:x==null?(l.dir>0?-M-w-20:this.W+M+20):x,cur:l.v,hue:pick(HUES),who:this.rider=pick(RIDERS.filter(r=>r!==this.rider)),t:rnd(0,5)};};

 /* ---------- his letters ---------- */
 g.begin=function(){this.wait=0.4;};
 /* the next bag: letters for different places. The last question of the round joins the last bag */
 g.fill=function(){const rt=this.rt,q=rt.dir.q,bags=BAGS[this.level],demo=!!(q[0]&&q[0].demo);let n=demo?1:bags[Math.min(this.trip,bags.length-1)];if(rt.dir.slow)n=Math.min(n,2);
  const got=[];while(got.length<n){if(q.length){const i=q.findIndex(o=>!got.some(t=>t.word.id===o.word.id)&&(!o.demo||!got.length));if(i>0)q.unshift(q.splice(i,1)[0]);if(q[0].demo&&got.length)break;}else if(rt.dir.finale)break;
   const t=rt.nextTurn();if(!t)break;if(got.some(o=>o.word.id===t.word.id))t.word=pick(rt.words.filter(w=>!got.some(o=>o.word.id===w.id)));t.said=ASK[got.length%3](t.word.t);got.push(t);
   if(!demo&&!q.length&&!rt.dir.finale&&got.length===n&&n<3)n++;}
  if(!got.length){this.finish();return;}if(!demo)this.trip++;
  /* one clock for the whole bag, on the letter the runner watches (rt.turn) */
  const cl=got[got.length-1].clock;got.forEach(t=>{t.clock=null;});if(cl){cl.max*=1+0.4*(got.length-1);cl.t=cl.max;got[0].clock=cl;}rt.turn=got[0];
  this.open=got;this.full=got.length;this.last=got.some(t=>t.special);this.told=1;this.list=0;this.A={};this.lau.hop=0.3;this.p.hop=0.3;Sound.pick();S.speak(rt,got.map(t=>['lau',t.said]),got[0].slow||rt.dir.slow);};
 g.onHear=function(){if(!this.open.length)return;if(!this.told)this.list=0.9;S.speak(this.rt,this.open.map(t=>['lau',t.said]),this.rt.dir.slow);};
 /* a hint is for one letter: its picture beside the line, and its door shines */
 g.onHint=function(){const rt=this.rt,t=this.open.find(o=>!o.hint);if(!t)return;rt.hint(t);const d=this.doorOf(t);if(d)d.glow=5;this.list=3.2;this.hinted=t;};
 g.doorOf=t=>g.doors.find(d=>d.w.id===t.word.id);
 g.drop=function(t){const rt=this.rt,cl=t.clock;this.open=this.open.filter(o=>o!==t);if(rt.turn===t&&this.open.length){this.open[0].clock=cl;t.clock=null;rt.turn=this.open[0];}rt.endTurn(t);};

 /* ---------- a door ---------- */
 g.sx=x=>x-g.camX();g.camX=()=>Math.round(g.cam);
 g.answer=function(d,who,v,s,mood){d.out={who,s,t:0,mood,w:textW(this.rt.c,s,14)+36};if(mood==='no')this.oops=0.01;S.speak(this.rt,[[v,s]].concat(mood==='no'?[[HER,ASK[0](this.blame.word.t)]]:[]));};
 g.knock=function(d){const rt=this.rt,p=this.p;if(!d||!this.open.length||rt.lockT>0||d.shut||this.jump||this.late>0)return;d.shut=true;this.goal=null;const x=this.sx(d.x),t=this.open.find(o=>o.word.id===d.w.id);
  if(t){const end=this.last&&this.open.length===1&&!t.demo;d.ok=2.2;d.name=1.6;p.hop=0.3;d.glow=0;rt.fxRight(x,this.F-40);if(end)rt.fxHearts(x+20,this.F-40);this.drop(t);
   this.answer(d,end?'him':d.k.who,end?'bf':d.k.v,end?HIM:THANKS,end?'love':'yes');if(!this.open.length){this.told=0;this.list=0;this.back=3;}return;}
  /* the wrong door: they say what this place is, and she reads the envelope again */
  this.blame=this.open.find(o=>!o.missed)||this.open[0];rt.fxWrong(x,this.F-40);rt.markMiss(this.blame);d.name=3;p.back=0.22;this.blame.tries=(this.blame.tries|0)+1;if(this.blame.tries>1)this.doorOf(this.blame).glow=5;
  this.answer(d,d.k.who,d.k.v,NOT(d.w.t),'no');};
 /* E, Enter or Space on a keyboard; with a finger she touches the door or walks up against it, so there is no action button to need */
 g.onKeyName=function(k){if(k==='e'||k==='enter'||k===' '){this.knock(this.at());return true;}return false;};
 g.at=function(){const p=this.p;return p.y<this.F+24?this.doors.find(d=>Math.abs(d.x-p.x)<=Math.max(18,d.k.dw/2)):null;};
 /* time up: the right doors shine, the street slides over to one of them, and the letters go back */
 g.onTimeUp=function(turn){const o=this.open.slice();o.forEach(t=>{const d=this.doorOf(t);if(d){d.glow=3;d.name=3;}if(t!==turn&&!t.missed)t.missed=true;});this.open=[];o.forEach(t=>this.rt.endTurn(t));
  const d=this.doorOf(o.sort((a,b)=>Math.abs(this.doorOf(a).x-this.p.x)-Math.abs(this.doorOf(b).x-this.p.x))[0]);this.late=2.6;this.pan=d.x;this.told=0;this.list=0;this.goal=null;S.speak(this.rt,[[HER,LATE]]);
  if(this.p.side==='road')this.hopTo(this.p.from);};
 g.finish=function(){if(!this.over)this.over=0.01;};

 /* ---------- the road ---------- */
 g.hopTo=function(side){const p=this.p;this.jump={x0:p.x,y0:p.y,y1:side==='far'?this.T-9:this.nearY,t:0,side};this.goal=null;};
 g.bump=function(v){const rt=this.rt,p=this.p;Sound.honk();rt.shake(0.2);this.hopTo(p.from||'near');this.cry={v,t:1.3};v.cur*=0.2;v.scare=0.7;if(this.open.length&&!rt.isAuto())rt.slip(rt.turn);if(!(rt.talkT>0))S.speak(rt,[['wong',CARE]]);};
 g.onZebra=()=>Math.abs(g.p.x-g.zx)<ZW/2+2;
 g.traffic=function(dt){const p=this.p,sp=0.5+0.5*this.rt.speed(),onRoad=p.side==='road',z0=this.zx-ZW/2-8,z1=this.zx+ZW/2+8;
  /* the drivers see her at the zebra after a moment, and wait while she crosses */
  const waits=!onRoad&&Math.abs(p.x-this.zx)<ZW/2+6&&(p.side==='near'?p.y<this.B+30:p.y>this.T-24);this.zt=waits?this.zt+dt:0;const cross=onRoad&&this.onZebra();
  if(cross||(this.zt>WAITS[this.level]&&this.zt<8))this.zhold=0.35;else if(this.zhold>0)this.zhold-=dt;this.zon=this.zhold>0;
  for(const l of this.lanes){const cs=l.cars,y=this.yOf(l),D=l.dir;let ahead=null;
   for(const v of cs){v.t+=dt;if(v.scare>0)v.scare-=dt;const nose=D>0?v.x+v.w:v.x;let want=l.v*sp;if(v.scare>0)want=0;const room=(at,min)=>{const q=(at-nose)*D-min;want=Math.min(want,q<=0?0:Math.sqrt(2*330*q));};
    if(this.zon){const line=D>0?z0:z1,q=(line-nose)*D;if(q>-4&&q>=v.cur*v.cur/(2*430)-2)room(line,2);}
    if(ahead)room(D>0?ahead.x:ahead.x+ahead.w,26);
    if(v.cur<25&&onRoad&&Math.abs(p.y-y)<15&&(p.x-nose)*D>-4&&(p.x-nose)*D<46)want=0;/* a car that stands still waits for her */
    v.cur+=clamp(want-v.cur,-460*dt,150*dt);if(v.cur<0.5)v.cur=Math.max(0,want<1?0:v.cur);v.x+=D*v.cur*dt;ahead=v;}
   while(cs.length&&(D>0?cs[0].x>this.W+M+30:cs[0].x+cs[0].w<-M-30))cs.shift();
   const e=cs[cs.length-1],free=e?(D>0?e.x+M+20:this.W+M+20-e.x-e.w):1e9;if(free>l.gap+(l.gap?0:120)){cs.push(this.car(l));l.gap=this.gapOf();}
   if(onRoad&&!this.jump&&!(p.safe>0)&&Math.abs(p.y-y)<11)for(const v of cs){if(v.cur<25)continue;const lead=v.cur*0.09,a=v.x-(D<0?lead:-6),b=v.x+v.w+(D>0?lead:-6);if(p.x+7>a&&p.x-7<b){this.bump(v);break;}}}};
 /* a car that stands still is in the way */
 g.wall=function(x,y){for(const l of this.lanes)if(Math.abs(y-this.yOf(l))<9)for(const v of l.cars)if(v.cur<25&&x+6>v.x&&x-6<v.x+v.w)return true;return false;};

 /* ---------- walking ---------- */
 g.onTap=function(x,y){return this.onDown(x,y);};
 g.onDown=function(x,y){const b=this.bag;if(b&&P.inBox(b,x,y,4)){this.onHear();return false;}if(this.late>0||this.over||this.jump)return false;this.steer(x,y,true);return true;};
 g.onMove=function(x,y){if(this.goal||this.aim)this.steer(x,y,false);};
 g.onUp=function(){this.aim=0;};
 g.steer=function(x,y,first){const wx=x+this.camX(),d=y<this.F+4&&this.doors.find(d=>Math.abs(d.x-wx)<=d.k.dw/2+14||wx>d.x0&&wx<d.x0+d.k.w);this.aim=1;if(first)Sound.pop();
  this.goal=d?{x:d.x,y:this.F+8,door:d,t:0}:{x:wx,y:clamp(y,this.F+12,this.fl-6),t:0};};
 g.moveBy=function(dx,dy,dt){const p=this.p,d=Math.hypot(dx,dy);if(!d)return false;const v=WALK*dt/Math.max(1,d);let nx=clamp(p.x+dx*v,14,this.W-14),ny=clamp(p.y+dy*v,this.F+8,this.fl-6);
  if(!this.wall(p.x,p.y)){if(this.wall(nx,p.y))nx=p.x;if(this.wall(nx,ny))ny=p.y;}const m=nx!==p.x||ny!==p.y;p.x=nx;p.y=ny;this.sideNow();return m;};
 g.sideNow=function(){const p=this.p,s=p.y<this.T-1?'far':p.y>this.B+3?'near':'road';if(s!=='road')p.from=s;p.side=s;};
 g.update=function(dt){const rt=this.rt,p=this.p;S.toastStep(this,dt);
  for(const k of ['hop','safe','back'])if(p[k]>0)p[k]-=dt;if(this.lau.hop>0)this.lau.hop-=dt;if(this.cry&&(this.cry.t-=dt)<=0)this.cry=null;if(this.back>0)this.back-=dt;if(this.oops>0&&(this.oops+=dt)>3.2)this.oops=0;
  if(this.list>0&&!(rt.talkT>0))this.list-=dt;
  for(const d of this.doors){for(const k of ['ok','glow','name'])if(d[k]>0)d[k]-=dt;if(d.out&&(d.out.t+=dt)>(d.out.mood==='no'?2.8:1.9)&&!(d.out.mood!=='yes'&&rt.talkT>0))d.out=null;if(d.shut&&(Math.abs(p.x-d.x)>d.k.dw/2+12||p.y>this.F+22))d.shut=false;}
  for(const f of this.folk){f.x+=f.d*f.v*dt;if(f.far&&this.doors.some(d=>d.out&&Math.abs(f.x-d.x)<95&&(d.x-f.x)*f.d>0))f.d*=-1;if(f.x<20)f.d=1;if(f.x>this.W-20)f.d=-1;}
  if(this.jump){const j=this.jump;j.t+=dt/0.42;p.y=j.y0+(j.y1-j.y0)*Math.min(1,j.t);if(j.t>=1){p.y=j.y1;p.side=p.from=j.side;p.safe=0.9;this.jump=null;}}
  this.traffic(dt);
  if(this.late>0){this.late-=dt;if(this.late<=0){this.pan=null;this.back=3;}}
  else if(this.over){this.over+=dt;if(this.over>2&&!(rt.talkT>0)&&!rt.ending)rt.endRound();}
  else if(!this.jump&&!rt.ending)this.walk(dt);
  const to=clamp((this.pan!=null?this.pan:p.x)-320,0,this.W-640);this.cam+=(to-this.cam)*(1-Math.pow(this.pan!=null?0.02:0.003,dt));};
 g.walk=function(dt){const rt=this.rt,p=this.p,atLau=p.side==='near'&&Math.abs(p.x-this.lau.x)<74;
  /* the bag is empty: at his stand he fills it again; when all are done the round ends where she stands */
  if(!this.open.length){if(!rt.dir.q.length&&rt.dir.finale){this.finish();return;}if(atLau&&!(rt.talkT>0)){this.wait-=dt;if(this.wait<=0){this.wait=0.35;this.back=0;this.idle=0;this.fill();return;}}}
  else if(this.told&&!atLau)this.told=0;
  if(p.back>0){this.moveBy(0,1,dt*0.35);return;}
  let dx=(rt.held('right')?1:0)-(rt.held('left')?1:0),dy=(rt.held('down')?1:0)-(rt.held('up')?1:0),keys=dx||dy;
  if(rt.isAuto()||(!keys&&!this.goal&&!this.open.length&&(this.idle+=dt)>4)){this.goal=null;[dx,dy]=this.pilot(dt);this.moveBy(dx,dy,dt);return;}/* with an empty bag she walks back by herself after a while */
  if(keys){this.goal=null;this.idle=0;const d=this.at();
   if(dy<0&&d&&(!dx||Math.abs(d.x-p.x)<8)){if(!dx&&Math.abs(d.x-p.x)>2&&p.y<this.F+18)dx=Math.sign(d.x-p.x)*0.6;if(p.y<=this.F+9){this.knock(d);return;}}
   this.moveBy(dx,dy,dt);return;}
  const q=this.goal;if(q){this.idle=0;const ex=q.x-p.x,ey=q.y-p.y;if(Math.hypot(ex,ey)<3||(q.t>0.5&&!q.door)){this.goal=null;if(q.door)this.knock(q.door);return;}
   if(!this.moveBy(ex/(WALK*dt),ey/(WALK*dt),dt))q.t+=dt;else q.t=0;}};
 /* the careful walker: to the zebra, wait for the cars, over, and to the door (the example, the checks, and the way back when she stands still) */
 g.clear=function(){for(const l of this.lanes)for(const v of l.cars){if(v.cur<25)continue;const nose=l.dir>0?v.x+v.w:v.x,tail=l.dir>0?v.x:v.x+v.w,z=this.zx-l.dir*(ZW/2+4),far=this.zx+l.dir*(ZW/2+4);if((tail-far)*l.dir<0&&(z-nose)*l.dir<v.cur*v.cur/860+12)return false;}return true;};
 g.pilot=function(dt){const rt=this.rt,p=this.p,q=this.A;if(q.w>0){q.w-=dt;return [0,0];}
  const go=(x,y)=>{const a=x-p.x,b=y-p.y,m=WALK*dt;return [clamp(a/m,-1,1),clamp(b/m,-1,1)];},near=(x,y)=>Math.abs(p.x-x)<4&&Math.abs(p.y-y)<4;
  let to='near',tx=this.lau.x-38,d=null;
  if(this.open.length){if(rt.talkT>0&&p.side==='near'&&this.told)return [0,0];if(!q.d||!this.open.includes(q.t)){const o=this.open.slice().sort((a,b)=>Math.abs(this.doorOf(a).x-(p.side==='far'?p.x:this.zx))-Math.abs(this.doorOf(b).x-(p.side==='far'?p.x:this.zx)));q.t=o[0];q.d=this.doorOf(q.t);
     if(rt.auto&&rt.err&&!q.t.demo&&!q.t.missed&&Math.random()<rt.err)q.d=pick(this.doors.filter(k=>!this.open.some(t=>t.word.id===k.w.id)))||q.d;}
   d=q.d;to='far';tx=d.x;}
  else if(rt.auto&&this.back>2.1)return [0,0];
  const fy=this.F+14;
  if(p.side===to){q.go=null;if(to==='near')return near(tx,this.nearY)?[0,0]:go(tx,this.nearY);if(Math.abs(p.x-tx)>3)return go(tx,fy);if(p.y>this.F+9)return [0,-1];if(!(rt.lockT>0)&&!d.shut){this.knock(d);q.d=null;q.w=0.5;}else if(d.shut)return [0,1];return [0,0];}
  if(p.side==='road'||q.go===to)return go(this.zx,to==='far'?this.T-12:this.B+14);q.go=null;
  const ky=p.side==='near'?this.B+14:this.T-8;if(!near(this.zx,ky))return go(this.zx,Math.abs(p.x-this.zx)>24&&p.side==='far'?fy:ky);
  if(this.zon&&this.clear())q.go=to;return [0,0];};

 /* ---------- the picture ---------- */
 /* who opens steps out on the side away from the sign, unless what they say has no room there */
 g.side=d=>{const w=d.out.w+50,x=d.x-g.camX(),l=x-w>8,q=x+w<632;return d.sx>d.x?(l||!q?-1:1):q||!l?1:-1;};
 /* everything that stands still, once, at its own size: houses, pavements, the road and the zebra */
 g.still=function(){const v=this.rt.vw,H=Math.ceil(v.H)+2,imgs=['prop-tree','prop-bush','prop-flowers','prop-planter','prop-street-lamp','prop-sign-stop','prop-mailbox','prop-hydrant','prop-banyan','prop-bench','tex-road','tex-pavement','tex-grass'].concat(this.doors.map(d=>d.k.b)),n=imgs.filter(q=>pic(world(q))).length;
  if(this._st&&this._stn===n)return this._st;this._stn=n;const cv=document.createElement('canvas'),X=-M,Wd=this.W+2*M;cv.width=Wd;cv.height=H;const c=cv.getContext('2d');c.imageSmoothingEnabled=false;c.translate(M,0);
  const {F,T,B,lh}=this;R(c,X,0,Wd,H,'#5a9a52');tile(c,'tex-grass',X,0,Wd,F);for(let x=X+30,i=0;x<this.W+M;x+=74,i++)put(c,'prop-tree',x,F-34-(i%2)*14);
  tile(c,'tex-pavement',X,F-12,Wd,T-F+12);R(c,X,F-13,Wd,1,'#8a857c');
  for(const d of this.doors){put(c,d.k.b,d.x0+d.k.w/2,F);if(d.x0>90){put(c,'prop-street-lamp',d.x0-10,F+3);}}
  const e=this.doors[this.doors.length-1],xe=e.x0+e.k.w;for(const x of [18,-34,-80])put(c,'prop-bush',x,F+(x<0?2:0));put(c,'prop-banyan',xe+118,F-2);for(const x of [xe+34,xe+214,xe+262])put(c,'prop-bush',x,F+1);put(c,'prop-mailbox',46,F+3);put(c,'prop-flowers',-8,F+4);put(c,'prop-flowers',xe+178,F+4);put(c,'prop-bench',xe+68,F+4);
  /* the road */
  R(c,X,T-5,Wd,1,'#a39c90');R(c,X,T-4,Wd,4,'#d8d0c2');tile(c,'tex-road',X,T,Wd,B-T);R(c,X,T,Wd,1,'#2b2a33');R(c,X,B-1,Wd,1,'#2b2a33');
  const z0=this.zx-ZW/2,z1=this.zx+ZW/2,dash=(y)=>{for(let x=Math.floor(X/44)*44;x<this.W+M;x+=44)if(x+26<z0-14||x>z1+14)R(c,x,y,26,2,'#ece6da');};
  for(const y of [T+lh-3,T+lh+1])for(const s of [[X,z0-16-X],[z1+16,this.W+M-z1-16]])R(c,s[0],y,s[1],2,'#e9b93c');dash(T+2*lh-1);
  for(let y=T+6;y<B-6;y+=13)R(c,z0,y,ZW,7,'#ece6da');R(c,z1+9,T+4,3,lh-10,'#ece6da');R(c,z0-12,T+lh+5,3,2*lh-10,'#ece6da');
  /* her side */
  R(c,X,B,Wd,4,'#d8d0c2');tile(c,'tex-pavement',X,B+4,Wd,H-B);R(c,X,B+4,Wd,1,'#a39c90');
  return this._st=cv;};
 /* a car, a minibus or a bike with its rider; y is where the wheels stand */
 g.vehicle=function(c,l,v,y){const x=v.x,D=l.dir,bob=v.cur>10&&Math.floor(v.t*9)%2?0.5:0;c.globalAlpha=0.3;c.fillStyle='#120a14';c.beginPath();c.ellipse(x+v.w/2,y-1,v.w*0.52,6,0,0,7);c.fill();c.globalAlpha=1;
  if(v.k==='bike'){const im=pic('assets/characters/char-'+v.who+'-walk.png'),b=pic(S.card('bike'));c.save();c.translate(Math.round(x)+24,Math.round(y));if(D<0)c.scale(-1,1);c.imageSmoothingEnabled=false;
    if(im)c.drawImage(im,(v.cur>10?Math.floor(v.t*6)%4:0)*48,128,48,64,-26,-72-bob,48,64);if(b)c.drawImage(b,-24,-41);c.restore();return;}
  const im=v.k==='bus'?pic(world('prop-bus')):carPic(v.hue),h=v.k==='bus'?86:50;if(im)S.cover(c,im,x,y-h+2-bob,v.w,h,v.k==='bus'?D>0:D<0);
  if(v.cur<l.v*0.45){const bx=D>0?x+1:x+v.w-4;R(c,bx,y-(v.k==='bus'?26:24),3,5,'#ff4a36');}};
 g.sign=function(c,d,t){const x=d.sx,F=this.F,im=pic(S.card(d.w.id));
  const w=Math.max(d.k.sw||58,this.level<3?58:textW(c,d.w.t,21)+22);wood(c,x-w/2,F-76,w,58);R(c,x-w/2+4,F-72,w-8,48,'#fff8e6');
  if(this.level<3){if(im)c.drawImage(im,x-24,F-72);}else text(c,d.w.t,x,F-48.5,21,INK,'center');
};
 g.arrow=function(c,x,y,t){const b=Math.round(Math.sin(t*6)*3);c.fillStyle=INK;c.beginPath();c.moveTo(x-13,y-15+b);c.lineTo(x+13,y-15+b);c.lineTo(x,y+3+b);c.fill();c.fillStyle=GOLD;c.beginPath();c.moveTo(x-8,y-12.5+b);c.lineTo(x+8,y-12.5+b);c.lineTo(x,y-1.5+b);c.fill();};
 g.draw=function(c,t){const rt=this.rt,p=this.p,v=rt.vw,cam=this.camX(),F=this.F,T=this.T,B=this.B,st=this.still(),x0=cam-v.l-190,x1=cam+640+v.r+190;
  c.imageSmoothingEnabled=false;c.save();c.translate(-cam,0);{const sx=Math.max(0,Math.floor(cam-v.l+M)-1),sw=Math.min(st.width-sx,Math.ceil(v.W)+3);c.drawImage(st,sx,0,sw,st.height,sx-M,0,sw,st.height);}
  const here=this.open.length&&!this.jump&&!rt.isAuto()?this.at():null;
  for(const d of this.doors){if(d.x0>x1||d.x0+d.k.w<x0)continue;this.sign(c,d,t);const k=d.k,shine=d.glow>0,on=shine||d===here;
   if(on){c.globalAlpha=shine?0.6+0.4*Math.sin(t*8):1;c.strokeStyle=INK;c.lineWidth=6;c.strokeRect(d.x-k.dw/2-1,F-k.dh-1,k.dw+2,k.dh+1);c.strokeStyle=GOLD;c.lineWidth=3;c.strokeRect(d.x-k.dw/2-1,F-k.dh-1,k.dw+2,k.dh+1);c.globalAlpha=1;c.lineWidth=1;}}
  /* everything that moves or stands in front, from the back to the front */
  const z=[],add=(y,f)=>z.push([y,f]);
  for(const d of this.doors)if(d.out){const o=d.out,k=Math.min(1,o.t/0.25),ox=d.ox=d.x+this.side(d)*34*k;add(F+4+6*k,()=>{c.globalAlpha=k;P.sprite(c,o.who,ox,F+3+7*k,Math.abs(p.x-ox)<70&&k===1?(p.x<ox?1:2):0,0);c.globalAlpha=1;});}
  for(const f of this.folk){const y=f.far?F+13:B+Math.min(this.near-4,Math.round(this.near*0.45));add(y,()=>{const w=P.walkFrame(f._w||(f._w={x:0,y:0}));f._w.x=f.x;f._w.y=0;P.sprite(c,f.who,f.x,y,f.d<0?1:2,Math.floor(t*5+f.v)%4);});}
  for(const l of this.lanes){const y=this.yOf(l);for(const k of l.cars)if(k.x<x1&&k.x+k.w>x0)add(y+3,()=>this.vehicle(c,l,k,y+3));}
  for(const s of [[this.zx-ZW/2-17,T-6],[this.zx+ZW/2+17,B+12]])add(s[1],()=>put(c,'prop-sign-stop',s[0],s[1]));
  const lx=this.lau.x,ly=B+this.near-8;add(ly-3,()=>{P.shadow(c,lx+54,ly-4,34);put(c,'prop-stall-news',lx+54,ly-2);});add(ly,()=>P.sprite(c,'passer-lee',lx,ly-hopY(this.lau.hop),Math.abs(p.x-lx)<90&&p.side==='near'?(p.x<lx?1:2):0,0));
  for(const q of [['prop-bench',lx-250,ly-2],['prop-bin',lx-206,ly-2],['prop-planter',lx+250,ly-2],['prop-hydrant',lx+140,B+14],['prop-bench',lx+330,ly-2],['prop-planter',lx-330,ly-2],['prop-planter',lx+490,ly-2],['prop-planter',lx-500,ly-2]])if(q[1]>x0&&q[1]<x1)add(q[2],()=>put(c,q[0],q[1],q[2]));
  const her=()=>{const j=this.jump,f=P.walkFrame(p),up=j?Math.sin(Math.min(1,j.t)*Math.PI)*26:hopY(p.hop),y=p.y;if(p.safe>0&&!j&&Math.floor(p.safe*12)%2)return;if(j)P.shadow(c,p.x,y-2,11);
    const back=f.row===3,env=()=>{if(!this.open.length)return;const im=pic(S.card('letter')),ex=p.x+(f.row===1?-13:f.row===2?-3:back?2:-1),n=Math.min(3,this.open.length);for(let i=n-1;i>=0;i--)if(im)S.cover(c,im,Math.round(ex)+i*2,Math.round(y-31-up-i*3),17,17);};
    if(back)env();P.sprite(c,'her',p.x,y-up,j?0:f.row,j?1:f.fr,!!j);if(!back)env();};
  add(p.y,her);z.sort((a,b)=>a[0]-b[0]);z.forEach(q=>q[1]());
  if(this.level<3)for(const d of this.doors)if(d.name>0)plate(c,d.w.t,d.sx,F-19,{z:16,h:23});
  if(here&&L.keysHints()){step(c,here.x-9,F+30,18,18,INK);step(c,here.x-7.5,F+31.5,15,14,CREAM);text(c,'E',here.x,F+38.5,16,INK,'center','J');}
  c.restore();
  /* ----- what people say, on top of the street ----- */
  const L0=8,L1=632;
  for(const d of this.doors)if(d.out&&d.out.t>0.15&&this.late<=0&&!(d.out.mood==='no'&&(d.out.t>1.9||Math.abs(p.x-d.x)>60))){const o=d.out,r=this.side(d);S.beside(c,rt,{x:d.ox-cam+r*17,side:r<0?'right':'left',y:F-60,ty:16,lines:[{s:o.s}],shown:true});if(o.mood==='love')P.heart(c,d.ox-cam-7,F-78,true);}
  if(this.late>0&&this.late<2.3)this.note(c,LATE);if(this.oops>1.1&&this.late<=0)this.note(c,ASK[0](this.blame.word.t));
  if(this.cry){const k=this.cry.v;P.say(c,CARE,clamp(k.x+k.w/2-cam,60,580),clamp(p.y-40,F-10,B-40),{min:L0,max:L1,on:true,t:rt.t,fill:'#ffe3dc'});}
  if(this.told&&this.open.length){const show=rt.written(this.open[0]),n=this.open.length,h=show?10+n*17:27;S.beside(c,rt,{x:lx-cam+20,y:Math.min(ly-50,this.fl-h-8),ty:14,lines:this.open.map(o=>({s:o.said})),shown:show});}
  if(!this.open.length&&!this.over&&this.late<=0&&!rt.ending&&rt.turn){const far=Math.abs(lx-p.x)>40||p.side!=='near';if(far){const ax=clamp(lx-cam,30,610);this.arrow(c,ax,Math.min(ly-70,this.fl-78),t);}
   if(this.back>0&&this.back<2.2&&p.side!=='near')plate(c,'Back to Grandpa Lau!',320,B-34,{z:16,h:26,fill:'#fff8d6'});}
  for(const d of this.doors)if(d.glow>0&&(d.x<cam+10||d.x>cam+630)){const r=d.x>cam+320,b=Math.sin(t*6)*3,x=r?628+b:12-b,s=r?-1:1,y=F+2;for(const [q,f] of [[0,INK],[3,GOLD]]){c.fillStyle=f;c.beginPath();c.moveTo(x+s*q*1.6,y);c.lineTo(x+s*(20-q),y-15+q*1.4);c.lineTo(x+s*(20-q),y+15-q*1.4);c.fill();}}
  this.bagDraw(c,t);S.toastDraw(c,this,320,B-40);};
 /* what she says to herself, with the envelope in her hand, low on the screen so no door is covered */
 g.note=function(c,s){const w=textW(c,s,16)+46,x=Math.round(322-w/2),y=this.fl-42,im=pic(S.card('letter'));panel(c,x,y,w,34,'#fff8d6');if(im)S.cover(c,im,x+7,y+2,28,28);text(c,s,x+38,y+16,16,INK);};
 /* the bag: an envelope for every letter she still has, and the time. Touch it to hear them again */
 g.bagDraw=function(c,t){const rt=this.rt,y=5+rt.vw.top,n=this.open.length,left=S.left(rt),im=pic(S.card('letter'));this.bag=null;if(!n)return;
  const w=14+n*30+(left!=null?48:0),x=Math.round(322-w/2);wood(c,x,y,w,32);this.bag={x,y,w,h:32};for(let i=0;i<n;i++)if(im)S.cover(c,im,x+7+i*30,y+1,28,28);
  if(left!=null){const bx=x+w-46;P.face(c,bx+P.faceX(left,rt.t),y+7,left,15/13);step(c,bx+19,y+10,20,9,INK);R(c,bx+20.5,y+11.5,17*left,6,left>0.5?'#5fce95':left>0.25?'#ffc93c':'#ff6a55');}
  if(!(this.list>0)||this.oops>1.1)return;const show=rt.written(this.open[0]),ht=this.hinted&&this.hinted.hint&&this.open.includes(this.hinted)?this.hinted:null,ls=show?this.open:ht?[ht]:[];
  rt.bubbles[ls.length?'text':'listen']=(rt.bubbles[ls.length?'text':'listen']|0)+1;const rowH=o=>o===ht?32:18,tw=ls.length?Math.max(...ls.map(o=>textW(c,o.said,14)+(o===ht?36:0))):0,pw=ls.length?tw+38:46,ph=ls.length?10+ls.reduce((a,o)=>a+rowH(o),0):27,px=Math.round(322-pw/2),py=this.p.y<this.T+this.lh*2?this.fl-ph-8:y+36;
  panel(c,px,py,pw,ph,'#ffffff');P.speaker(c,px+pw-(ls.length?18:28),py+8,rt.speaking>0,rt.t);let yy=py+4;for(const o of ls){const h=rowH(o);if(o===ht){const ci=pic(S.card(o.word.id));if(ci)S.cover(c,ci,px+7,yy,31,31);}text(c,o.said,px+9+(o===ht?36:0),yy+h/2,14,INK);yy+=h;}};
 /* what the count in the top bar counts: letters */
 g.countPic=(c,x,y)=>{const im=pic(S.card('letter'));if(im)S.cover(c,im,x-2,y+1,22,22);};
 /* every line this game can say, for the voice builder (tools/minigame-lines.js) */
 g.allLines=function(D){const out=[['wong',CARE],['bf',HIM],[HER,LATE]];Object.values(D||{}).forEach(w=>{if((w.month||1)!==1||w.group!=='place'||w.pic===false||NOMAIL[w.id])return;const k=DOORS[w.id]||OTHER;
   ASK.forEach(f=>out.push(['lau',f(w.t)]));out.push([HER,ASK[0](w.t)],[k.v,NOT(w.t)],[k.v,THANKS]);});return out;};
 return g;
});
})();
