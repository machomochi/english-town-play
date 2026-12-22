/* EnglishTown mini-game: The Barber's Chair (Mr Kwok's shop). Rebuilt 22 December 2026: she looks after the customer by hand.
   A customer sits in the chair and asks: "Can you wash my hair?" She takes the right thing from the counter in front (the water
   spray, the towel, the comb or the brush), puts it on the right place and rubs with her finger: foam grows, water dries, hair
   gets smooth, cut hair flies off. He never says how long: she goes on until he says "Stop, please!", and then she has to lift
   her finger at once. In between he says other things ("More, please!", "Mmm, that feels good!"), so she has to listen while
   her hand is busy. Carrying on after "stop" makes a splash, a slip that costs the coin.
   A wrong place is the English mistake (a heart, once per question): he says what it really is ("No, that's my ear!"). So is
   mixing up "wash", a January word, with the other three jobs; mixing up dry, comb and brush only costs the coin.
   Levels: 1 one job, written; 2 two jobs ("Then comb my hair, please."), written in the first half; 3 two jobs, voice only, and
   he minds how she rubs: "That's too fast!", "That's too slow!".
   Words: the body words (takes: body). Pictures: the painted shop, customer, Mr Kwok and tools that were already in the game; only
   foam, drops, cut hair and sparkles are drawn here. Needs minigames.js, parts.js and stage.js first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,rnd,Sound,pic}=L,{R,step,plate,INK,GOLD}=P;
const V='lee',A='assets/world/',C='assets/characters/',MAN=C+'figure-barber-customer.png',KWOK=C+'figure-kwok.png',BG=A+'bg-barber.png';
/* the jobs: place, thing, in the order a barber does them */
const JOB=[['hair','wash'],['face','wash'],['ear','wash'],['neck','wash'],['hair','dry'],['head','dry'],['face','dry'],['ear','dry'],['hair','comb'],['neck','brush'],['shoulder','brush'],['back','brush']].map((a,i)=>({p:a[0],tool:a[1],i}));
const ask=j=>'Can you '+j.tool+' my '+j.p+'?',then=j=>'Then '+j.tool+' my '+j.p+', please.',no=id=>"No, that's my "+id+'!';
const PLACES=['ear','neck','face','hair','shoulder','back'],WORDS=['hair','face','ear','neck','shoulder','back','head'];
const CALL={stop:['Stop, please!','Okay, stop!',"That's good. Stop!"],more:['More, please!','A little more, please!'],nice:['Mmm, that feels good!',"Oh, that's nice!"],fast:["That's too fast!"],slow:["That's too slow!"]};
const NOT={wash:'No water, please!',dry:'Not the towel!',comb:'Not the comb!',brush:'Not the brush!'},SAID='Hey! I said stop!';
const THANKS=['Thank you! That feels better.','Perfect, thank you!','Ah, lovely. Thank you!'],BYE='Thank you! He looks great!';
/* the four things on the counter: the word under each is the job it does; w, h on the counter and in her hand */
const TOOL={wash:{img:'tool-wash',w:38,h:72,W:36,H:69},dry:{img:'tool-towel',w:88,h:49,W:66,H:37},comb:{img:'tool-comb',w:88,h:32,W:72,H:26},brush:{img:'tool-brush',w:42,h:70,W:36,H:60}},TOOLS=['wash','dry','comb','brush'];
/* the places on the customer, in the pixels of his painting (277x400): outlines, the middle, and how far a hand rubs there */
const SH={hair:[[45,82],[46,58],[60,30],[80,14],[118,4],[160,2],[184,14],[190,30],[186,48],[168,56],[156,50],[138,52],[130,58],[127,72],[120,86],[118,106],[108,92],[95,88],[84,96],[84,112],[92,126],[100,130],[96,144],[80,144],[64,118],[52,102]],
 face:[[130,58],[138,52],[158,50],[172,57],[176,96],[186,112],[176,136],[166,150],[148,151],[128,146],[112,126],[118,108],[121,86],[127,72]],
 ear:[[84,94],[95,88],[106,91],[112,106],[108,122],[96,126],[86,118]],neck:[[90,128],[106,125],[118,138],[138,149],[140,157],[112,151],[86,147]],
 shoulder:[[86,150],[110,152],[138,158],[152,182],[138,202],[112,202],[96,192],[88,170]],back:[[52,160],[84,153],[90,190],[96,214],[94,238],[52,238]]};
const MID={hair:[108,38,38,14],head:[108,38,38,14],face:[150,120,16,11],ear:[97,106,7,10],neck:[110,141,11,5],shoulder:[116,176,15,9],back:[74,192,8,16]};
const WET={hair:[[62,52],[84,28],[112,20],[140,18],[170,24],[72,92],[104,58]],face:[[134,96],[150,132],[166,64],[168,122]],ear:[[92,100],[103,112],[96,120]],neck:[[104,134],[114,143],[128,150]]};
const BIT={neck:[[102,132],[110,140],[120,144],[130,151],[108,146]],shoulder:[[100,164],[112,160],[126,170],[118,184],[136,182],[104,180]],back:[[74,172],[80,186],[72,198],[78,210],[84,200],[76,184]]};
/* the way his hair lies: combing makes these shine, a bit at a time */
const STRAND=[[176,22,140,2,92,26,60,74],[166,14,128,2,82,24,54,60],[184,38,150,10,100,34,66,92],[170,42,138,20,104,44,74,106],[150,46,126,32,100,56,80,120],[132,54,112,46,96,66,62,112],[122,72,104,60,88,72,58,90],[120,90,108,72,86,76,70,126]].map(a=>{const o=[];for(let i=0;i<=16;i++){const t=i/16,u=1-t,b=[u*u*u,3*u*u*t,3*u*t*t,t*t*t];o.push([b[0]*a[0]+b[1]*a[2]+b[2]*a[4]+b[3]*a[6],b[0]*a[1]+b[1]*a[3]+b[2]*a[5]+b[3]*a[7]]);}return o;});
const seat=id=>id==='head'?'hair':id;
function inside(q,x,y){let r=false;for(let i=0,j=q.length-1;i<q.length;j=i++){const a=q[i],b=q[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])r=!r;}return r;}
function gap(q,x,y){let m=1e9;for(let i=0,j=q.length-1;i<q.length;j=i++){const a=q[i],b=q[j],dx=b[0]-a[0],dy=b[1]-a[1],k=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy)));m=Math.min(m,Math.hypot(a[0]+dx*k-x,a[1]+dy*k-y));}return m;}
/* where the foam lands when she goes on too long: a tall hat and a beard */
const HAT=[[54,44],[64,30],[78,20],[94,12],[110,8],[126,4],[142,3],[158,4],[172,10],[180,22],[84,4],[100,-4],[118,-9],[136,-10],[152,-5],[122,-20],[122,136],[130,146],[140,152],[151,154],[162,153],[170,146],[146,162],[156,163],[136,141]];
/* ---------- small effects ---------- */
function disc(c,x,y,r,f){c.fillStyle=f;for(let j=-Math.ceil(r);j<=r;j++){const w=Math.sqrt(Math.max(0,r*r-j*j));if(w>0.4)c.fillRect(Math.round(x-w),Math.round(y+j),Math.round(w*2),1);}}
function drop(c,x,y,z){x=Math.round(x);y=Math.round(y);R(c,x-1,y-3*z,2,2*z,'#2f7fc0');R(c,x-2,y-z,4,4*z-1,'#2f7fc0');R(c,x-1,y-z,2,3*z-1,'#8fd4f7');R(c,x-1,y-z,1,z,'#fff');}
/* a lock of cut hair */
function lock(c,x,y,a,k){c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);c.strokeStyle='#17131f';c.lineCap='round';c.lineWidth=2.4;c.beginPath();c.moveTo(-5,2);c.quadraticCurveTo(0,-4,5,1);c.stroke();c.lineWidth=1.4;c.beginPath();c.moveTo(-3,4);c.quadraticCurveTo(1,-1,5,3);c.stroke();c.restore();}
function star(c,x,y,r){R(c,x-r,y-0.8,r*2,1.6,'#fff3b0');R(c,x-0.8,y-r,1.6,r*2,'#fff3b0');R(c,x-1.5,y-1.5,3,3,'#fff');}

MiniGames.titles.barber="The Barber's Chair";
MiniGames.register('barber',function(){
 const g={view:{minH:288},voice:V,rulebook:true,controls:'tap',clock:[0,20,19,18],cfg:{warm:2,rush:7},minWords:4,maxWords:7,title:"THE BARBER'S CHAIR",capX:400,outro:true,
  card:{host:'Mr Kwok',goal:'Wash, dry, comb and brush. Stop when he says stop!'}};
 g.makeWords=function(list,ctx,opts){const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.cfg={warm:lv===1?2:1,rush:[0,7,5,5][lv]};
  return L.takeWords(list,ctx,{takes:['body'],n:[0,5,6,7][lv],only:w=>WORDS.indexOf(w.id)>=0});};
 g.init=function(rt){this.rt=rt;S.preload([BG,MAN,KWOK].concat(TOOLS.map(k=>A+TOOL[k].img+'.png')));this.fin=new S.Finger(this);
  this.job=null;this.wait=0.3;this.held=null;this.sel=null;this.key=null;this.call=null;this.talk=null;this.mv=0;this.v=0;this.em=0;this.act=0;this.glow=0;this.hop=0;this.jolt=0;this.nudge=0;this.back=[];
  this.used={};this.foam=[];this.px=[];this.shine={};this.wet={};this.bits={neck:1,shoulder:1,back:1};this.late={};this.wetT={};this.onView(rt.vw);};
 /* the customer in the middle, Mr Kwok on the right, the counter with the things in front of them */
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),ex=Math.max(0,fl-288);this.top=Math.round(fl-70-Math.min(26,ex*0.16));const k=this.k=Math.min(1.34,(this.top-42)/212);
  this.my=Math.max(42,Math.round(this.top-272*k));this.mx=Math.round(262-112*k);this.bx=Math.round(this.mx+193*k);this.kk=k*0.66;this.ky=Math.max(92,Math.round(this.top-255*this.kk));
  this.slots={};TOOLS.forEach((id,i)=>{const x=[80,206,340,464][i];this.slots[id]={x,y:this.top+Math.round((fl-this.top)*0.5),b:{x:x-58,y:this.top-(TOOL[id].h>60?22:0),w:116,h:fl-this.top+(TOOL[id].h>60?20:-2)}};});this._ctr=null;};
 g.at=function(x,y){return [this.mx+x*this.k,this.my+y*this.k];};g.un=function(x,y){return [(x-this.mx)/this.k,(y-this.my)/this.k];};
 g.mid=function(id){return this.at(MID[id][0],MID[id][1]);};
 g.step=function(){const j=this.job;return j&&j.k<j.steps.length?j.steps[j.k]:null;};
 g.live=function(){const t=this.rt.turn;return !!(this.job&&!this.job.over&&t&&!t.done&&!this.rt.noMore);};
 /* the place under this point; a small place he asked for wins when it is nearly as close (the big ones are easy to hit) */
 g.find=function(x,y){const q=this.un(x,y),st=this.step(),w=st&&seat(st.p);if(y>this.top)return null;if(w&&(inside(SH[w],q[0],q[1])||gap(SH[w],q[0],q[1])<(w==='hair'||w==='face'?2:9)))return w;
  for(const id of PLACES)if(inside(SH[id],q[0],q[1]))return id;for(const id of PLACES)if(gap(SH[id],q[0],q[1])<5)return id;return null;};

 /* ---------- a request ---------- */
 /* the thing she has used least, so all four come round */
 g.rare=function(js){const n=Math.min(...js.map(j=>this.used[j.tool]|0));return pick(js.filter(j=>(this.used[j.tool]|0)===n));};
 g.newJob=function(t){const rt=this.rt,lv=this.level,w=t.word.id,mine=JOB.filter(j=>j.p===w&&j.i!==this.last);let a=this.rare(mine.length?mine:JOB.filter(j=>j.p===w));
  if(t.demo){a=JOB.find(j=>j.p===w&&j.tool==='wash')||a;}this.last=a.i;let js=[a];
  if(lv>1&&!t.demo&&t.phase!=='warm'){const known=rt.words.map(q=>q.id),o=JOB.filter(j=>j!==a&&(known.indexOf(j.p)>=0)&&!(j.p===a.p&&j.tool===a.tool)&&!(seat(j.p)===seat(a.p)&&j.p!==a.p));js.push(this.rare(o.length?o:JOB.filter(j=>j!==a)));js.sort((x,y)=>x.i-y.i);}js.forEach(j=>this.used[j.tool]=(this.used[j.tool]|0)+1);
  this.job={k:0,over:false,steps:js.map(j=>({p:j.p,tool:j.tool,done:false,go:0,ev:this.plan(t),next:rnd(1.1,2.1)})),said:js.map((j,i)=>[V,i?then(j):ask(j)])};
  js.forEach(j=>this.ready(j));this.call=null;this.talk=null;this.tries=0;this.act=0;this.idle=0;this.w=null;S.moreTime(t,js.length>1?1.7:1);S.speak(rt,this.job.said,t.slow||rt.dir.slow);};
 /* what he says while she rubs, always ending with stop */
 g.plan=function(t){const lv=this.level,o=[];if(!t.demo&&t.phase!=='warm'){const kind=()=>lv===3&&Math.random()<0.55?'pace':Math.random()<0.5?'more':'nice';if(Math.random()<[0,0.5,0.7,1][lv])o.push(kind());if(lv===3&&Math.random()<0.4){const q=kind();if(q!==o[0])o.push(q);}}o.push('stop');return o;};
 /* there is something to dry or brush off, and never only at the place he asks for */
 g.ready=function(j){if(j.tool==='dry'){const p=seat(j.p);shuffle(Object.keys(WET)).filter(q=>q!==p).slice(0,2).concat(p).forEach(q=>{if(!this.wet[q]){this.wet[q]=1;this.wetT[q]=0;}});}
  if(j.tool==='brush')Object.keys(BIT).forEach(q=>{if(!this.bits[q]){this.bits[q]=1;this.late[q]=0;}});};
 g.onHear=function(){if(!this.job)return;const cl=this.call;S.speak(this.rt,cl?[[V,cl.s]]:this.job.said.filter((q,i)=>this.job.over||!this.job.steps[i].done),this.rt.dir.slow);};
 g.onHint=function(){if(!this.live())return;this.rt.hint();this.glow=3;};
 g.say=function(s,t,shown){this.talk={s,t:t||1.6,shown:shown!==false};S.speak(this.rt,[[V,s]]);};
 g.onTimeUp=function(turn){this.held=null;this.key=null;this.sel=null;this.call=null;this.talk=null;this.job.over=true;this.glow=2.2;this.wait=2.2;this.rt.endTurn(turn);};

 /* ---------- her hand ---------- */
 g.up=function(){return this.rt.isAuto()?0:S.holdY();};
 g.toolAt=function(x,y){return TOOLS.find(id=>P.inBox(this.slots[id].b,x,y,2));};
 g.onDown=function(x,y){if(!this.live()||y<38)return false;const t=this.toolAt(x,y);if(t){this.key=null;this.grab(t,x,y,true);return true;}if(this.sel){this.grab(this.sel,x,y);return true;}return false;};
 g.grab=function(t,x,y,from){this.held={tool:t,sx:x,sy:y,from};this.sel=t;this.w=null;this.mv=0;this.v=0;this.move(x,y);Sound.pop();};
 g.move=function(x,y){const h=this.held,cy=y-this.up();if(h.x!=null)this.mv+=Math.hypot(x-h.x,cy-h.y);h.x=x;h.y=cy;h.fx=x;h.fy=y;};
 g.onMove=function(x,y){if(this.held)this.move(x,y);};
 g.onUp=function(x,y,cancel){const h=this.held;this.held=null;if(!h||!this.live())return;const cl=this.call;
  if(cl&&cl.k==='stop'){this.finishStep(true,h);return;}if(cancel)return;
  /* he said "more" and she stopped */
  if(cl&&(cl.k==='more'||cl.k==='nice')&&!cl.no){cl.no=1;this.rt.slip();Sound.boing();this.say('More, please!',1.4,this.rt.written());}
  this.idle=0;};
 g.targets=function(){if(!this.live())return [];const box=(id,x,y)=>({id,x:x-14,y:y-14,w:28,h:28});if(this.key){const m=this.mid(this.key);return [box('rub',m[0],m[1])];}
  return TOOLS.map(id=>Object.assign({id:'t-'+id},this.slots[id].b)).concat(PLACES.map(id=>{const m=this.mid(id);return box(id,m[0],m[1]);}));};
 /* keys: pick a thing, then a place: her hand rubs by itself until she presses again */
 g.pick=function(id){if(!this.live())return;id=String(id);if(id==='rub'){const m=this.mid(this.key),h={x:m[0],y:m[1],tool:this.sel};this.key=null;if(this.call&&this.call.k==='stop')this.finishStep(true,h);return;}
  if(id.indexOf('t-')===0){this.sel=id.slice(2);Sound.pick();return;}if(!this.sel){this.nudge=1;Sound.boing();S.toast(this,'Pick something up first.',1.6);return;}
  const st=this.step();if(seat(st.p)!==id||st.tool!==this.sel){const m=this.mid(id);this.wrong(id,this.sel,m[0],m[1]);}else this.key=id;};

 /* the wrong place, or the wrong thing */
 g.wrong=function(place,tool,x,y){const rt=this.rt,st=this.step(),t=rt.turn;this.w=null;this.key=null;
  if(seat(st.p)!==place){if(st.p==='head'&&place==='face'){Sound.boing();S.toast(this,'A little higher!',1.4);return;}rt.test(st.p,false);rt.fxWrong(x,y);if(!t.missed)rt.markMiss();this.show={id:place,t:2};this.say(no(place),2);}
  else{rt.fxWrong(x,y);this.sel=null;this.held=null;this.putBack(tool,x,y);if(tool==='wash'||st.tool==='wash'){rt.test('wash',false);if(!t.missed)rt.markMiss();}else rt.slip();this.say(NOT[tool],1.8);}
  this.jolt=0.35;for(let i=0;i<10;i++)this.fleck(tool,x,y,1.4);if(++this.tries>1)this.glow=2.4;};
 g.putBack=function(tool,x,y){this.back.push({tool,x,y,t:0});};
 /* he said stop: she lifted her finger (ok), or carried on */
 g.finishStep=function(ok,h){const rt=this.rt,j=this.job,st=this.step(),t=rt.turn,p=seat(st.p);this.held=null;this.key=null;this.call=null;this.sel=null;this.w=null;st.done=true;this.putBack(st.tool,h.x,h.y);
  if(st.tool==='wash'){this.wet[p]=1;this.wetT[p]=1;}else if(st.tool==='dry'){this.wet[p]=0;this.foam=this.foam.filter(f=>f.p!==p);}else if(st.tool==='brush')this.bits[p]=0;
  const m=this.mid(st.p);for(let i=0;i<7;i++){const q=MID[st.p],a=this.at(q[0]+rnd(-1.2,1.2)*q[2],q[1]+rnd(-1.4,1.2)*q[3]);this.px.push({k:'star',x:a[0],y:a[1],vx:0,vy:-8,t:-i*0.07,d:0.6,r:rnd(4,8)});}
  if(!t.missed)rt.test(st.p,true);if(st.tool==='wash')rt.test('wash',true);if(ok)rt.test('stop',true);else this.splash(st,h);
  j.k++;const all=j.k>=j.steps.length;if(!all){if(ok){rt.parts.push(new P.FX.Mark(m[0],m[1],true));Sound.right(2);this.talk=null;}return;}
  j.over=true;if(ok){this.hop=0.3;rt.fxRight(m[0],m[1]);}if(ok&&t.special)rt.fxHearts(m[0],m[1]-8);rt.endTurn();this.wait=0.35/Math.max(0.8,rt.speed());if(ok)this.say(pick(THANKS),3);};
 /* too late: water and foam (or fluff, or hair) everywhere */
 g.splash=function(st,h){const rt=this.rt;rt.slip();this.jolt=0.8;Sound.boing();rt.shake(0.25);const x=h.x,y=h.y;for(let i=0;i<34;i++)this.fleck(st.tool,x,y,2.6);
  if(st.tool==='wash')HAT.forEach((q,i)=>{this.foam.push({p:i<16?'hair':'face',x:q[0]+rnd(-3,3),y:q[1]+rnd(-3,3),r:0,R:rnd(10,15),t:-1.4});});
  this.say(SAID,2.2);if(!this.told&&!rt.isAuto()){this.told=1;S.toast(this,'Lift your finger when he says stop.',3);}};
 g.fleck=function(tool,x,y,z){const s=(z||1);this.px.push({k:tool==='wash'?(Math.random()<0.6?'drop':'foam'):tool==='dry'?(Math.random()<0.5?'drop':'fluff'):tool==='brush'?'bit':'star',x:x+rnd(-8,8),y:y+rnd(-6,4),vx:rnd(-60,60)*s,vy:rnd(-90,-20)*s,g:260,t:0,d:rnd(0.4,0.8),r:rnd(2,4)});};

 /* ---------- rubbing ---------- */
 g.emit=function(st,h,p){const q=this.un(h.x,h.y),n=Math.max(0.7,this.k);if(st.tool==='wash'){if(this.foam.length<64)this.foam.push({p,x:q[0]+rnd(-13,13),y:q[1]+rnd(-9,9),r:0,R:rnd(5,10)*(p==='hair'?1.15:0.8),t:0});if(Math.random()<0.7)this.fleck('wash',h.x,h.y,0.8);Sound.tone(rnd(500,900),0.05,'sine',0.03,rnd(900,1300));}
  else if(st.tool==='dry'){this.foam=this.foam.filter(f=>Math.hypot(f.x-q[0],f.y-q[1])>16);if(Math.random()<0.6)this.fleck('dry',h.x,h.y,0.8);Sound.tone(rnd(160,200),0.05,'triangle',0.05,120);}
  else if(st.tool==='brush'){for(let i=0;i<2;i++)this.fleck('brush',h.x,h.y+4*n,0.9);Sound.tone(rnd(300,360),0.05,'triangle',0.04,220);}
  else{if(Math.random()<0.4)this.px.push({k:'star',x:h.x+rnd(-20,20),y:h.y+rnd(-8,8),vx:0,vy:0,t:0,d:0.4,r:rnd(3,6)});Sound.tone(rnd(1100,1500),0.03,'triangle',0.03);}};
 g.rub=function(dt){const rt=this.rt,st=this.step(),key=this.key;let h=this.held,mv=this.mv;this.mv=0;
  if(key){const m=MID[st.p],a=this.at(m[0]+Math.sin(rt.t*7)*m[2],m[1]+Math.cos(rt.t*5)*m[3]*0.6);h=this.hk={x:a[0],y:a[1],tool:this.sel};mv=300*dt;}
  if(!h){this.v*=Math.pow(0.01,dt);return;}
  this.v+=(mv/Math.max(0.001,dt)-this.v)*Math.min(1,dt*7);if(rt.lockT>0){this.w=null;return;}
  const p=this.find(h.x,h.y),cl=this.call,right=p&&p===seat(st.p)&&h.tool===st.tool;
  if(cl&&cl.k==='stop'){if(right&&mv>0&&(this.em+=mv)>14){this.em=0;this.emit(st,h,p);}
   /* the voice has to finish first; then she has a moment. Holding still counts as stopping */
   if(!(rt.talkT>0)){cl.t+=dt;if(cl.t>cl.grace){cl.over+=mv;if(cl.over>26||key){this.finishStep(false,h);return;}}}
   cl.still=mv<0.4?cl.still+dt:0;if(cl.still>0.5&&!key)this.finishStep(true,h);return;}
  if(!p){this.w=null;return;}
  if(!right){/* not a mistake to pass over it, only to rub it */let w=this.w;if(!w||w.p!==p)w=this.w={p,x:h.x,y:h.y,d:-mv,t:0};w.d+=mv;w.t+=dt;if((this.em+=mv)>16){this.em=0;this.fleck(h.tool,h.x,h.y,0.7);}
   if(w.d-Math.hypot(h.x-w.x,h.y-w.y)>36&&w.t>0.12||w.t>1.2)this.wrong(p,h.tool,h.x,h.y);return;}
  this.w=null;this.idle=0;if((this.em+=mv)>13){this.em=0;this.emit(st,h,p);}
  if(st.tool==='comb'){const q=this.un(h.x,h.y);STRAND.forEach((a,i)=>a.forEach((e,n)=>{if(Math.abs(e[0]-q[0])<34&&Math.abs(e[1]-q[1])<15)this.shine[i*20+n]=Math.min(7,(this.shine[i*20+n]||0)+dt*22);}));}
  const on=this.v>30;st.go+=dt*(on?1:0.3);const c=rt.turn.clock;if(c)c.t=Math.min(c.max,c.t+dt); /* her time stands still while she works */
  if(cl){if(cl.k==='fast'||cl.k==='slow'){if(!(rt.talkT>0)){cl.t+=dt;const ok=cl.k==='fast'?this.v<Math.max(150,cl.v*0.66):this.v>Math.min(300,cl.v*1.4);cl.ok=ok?cl.ok+dt:0;
     if(cl.ok>0.35){rt.test(cl.k,true);Sound.right(1);rt.parts.push(new P.FX.Mark(h.x,h.y-10,true));this.call=null;this.talk=null;st.next=st.go+rnd(0.9,1.7);}
     else if(cl.t>2.6){if(!cl.again){cl.again=1;cl.t=0;this.jolt=0.4;for(let i=0;i<14;i++)this.fleck(st.tool,h.x,h.y,2);rt.slip();this.say(cl.s,1.8);}else{this.call=null;this.talk=null;st.next=st.go+0.8;}}}}
   else if(!(rt.talkT>0)&&(cl.t+=dt)>0.9){this.call=null;this.talk=null;st.next=st.go+rnd(0.9,1.8)/Math.sqrt(rt.speed());}return;}
  if(st.go>=st.next&&!(rt.talkT>0))this.event(st,key);};
 g.event=function(st,key){const rt=this.rt;let k=st.ev.shift()||'stop';if(k==='pace'){if(key)k='more';else k=this.v>=230?'fast':'slow';}
  const s=k===this.lk?pick(CALL[k].filter(q=>q!==this.ls).concat(CALL[k].length<2?CALL[k]:[])):pick(CALL[k]);this.lk=k;this.ls=s;
  this.call={k,s,t:0,v:this.v,ok:0,over:0,still:0,grace:[0,1,0.8,0.65][this.level]/Math.sqrt(Math.max(0.8,rt.speed()))};this.say(s,9,rt.written());if(k==='nice')this.hop=0;};

 g.update=function(dt){const rt=this.rt;S.toastStep(this,dt);for(const k of ['glow','hop','jolt','nudge'])if(this[k]>0)this[k]-=dt;if(this.show&&(this.show.t-=dt)<=0)this.show=null;
  if(this.talk&&!(rt.talkT>0)&&(this.talk.t-=dt)<=0)this.talk=null;if(this.talk&&!this.call&&!(rt.talkT>0)&&this.talk.t>1.2)this.talk.t=1.2;
  for(const k in this.late)this.late[k]+=dt;for(const k in this.wetT)this.wetT[k]+=dt;
  const st=this.live()?this.step():null,washing=st&&st.tool==='wash'?seat(st.p):null;
  for(const f of this.foam){if(f.r<f.R&&!f.die)f.r=Math.min(f.R,f.r+dt*34);if(f.p!==washing){f.t+=dt;if(f.t>0.9){f.die=1;f.r-=dt*9;f.y+=dt*6;}}}this.foam=this.foam.filter(f=>!(f.die&&f.r<1));
  for(const q of this.px){q.t+=dt;if(q.t>0){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=(q.g||0)*dt;}}this.px=this.px.filter(q=>q.t<q.d);
  for(const q in this.shine)if((this.shine[q]-=dt)<=0)delete this.shine[q];
  for(const b of this.back)b.t+=dt*3.2;this.back=this.back.filter(b=>b.t<1);
  if(st){this.rub(dt);
   /* she stopped too early: he wants more */
   if(this.live()&&this.step()===st&&!this.held&&!this.key&&st.go>0.25&&!this.call&&!(rt.talkT>0)){this.idle+=dt;if(this.idle>1&&!st.more){st.more=1;this.say('More, please!',1.5,rt.written());}}
   if(this.call&&!this.held&&!this.key&&this.live()&&this.call.k!=='stop'&&!(rt.talkT>0)){this.call=null;st.next=st.go+0.8;}}
  if((!this.job||this.job.over)&&!this.over&&!(rt.talkT>0)){this.wait-=dt;if(this.wait<=0){const t=rt.nextTurn();if(t)this.newJob(t);else if(rt.noMore)this.finish();}}
  if(this.over&&!(rt.talkT>0)&&!this.gone){this.wait-=dt;if(this.wait<=0){this.gone=1;rt.endRound();}}
  this.auto(dt);this.fin.step(dt);};
 g.finish=function(){this.over=true;this.talk=null;this.job=null;this.wait=0.7;this.hop=0.3;this.kw=1;P.bell();S.speak(this.rt,[['kwok',BYE]]);};
 /* the example and the checks: the same finger moves she makes, and the finger lifts when he says stop */
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()){if(f.busy()&&!this.held)f.p=null,f.down=false;return;}const cl=this.call,st=this.step();
  if(f.busy()){const lift=()=>{f.p=[[f.x,f.y,0]];f.i=0;f.w=0;};if(f.down&&!this.held){f.p=null;f.down=false;return;}
   if(cl&&cl.k==='stop'){if(cl.late==null)cl.late=rt.err&&!rt.turn.demo&&Math.random()<rt.err*0.6?9:0.25;if(!(rt.talkT>0)&&cl.t>cl.late)lift();}
   else if(cl&&!(rt.talkT>0)&&cl.t>0.2){if(cl.k==='fast')f.v=130;if(cl.k==='slow')f.v=420;}
   else if(!cl&&this.held&&!f.wr&&st.go>0&&(f.v<200||f.v>400))f.v=rnd(190,330);
   if(f.wr&&this.tries>f.wr-1){f.wr=0;lift();}return;}
  if(rt.talkT>0||rt.lockT>0)return;this.act+=dt;if(this.act<(rt.turn.demo?0.5:0.35))return;this.act=0;
  const bad=rt.auto&&rt.err&&!rt.turn.demo&&Math.random()<rt.err;let p=seat(st.p),tool=st.tool;if(bad){if(Math.random()<0.75)p=pick(PLACES.filter(q=>q!==p&&!(st.p==='head'&&q==='face')));else tool=pick(TOOLS.filter(q=>q!==tool));}
  const s=this.slots[tool],m=MID[p],q=[[s.x,s.y,0.12]];for(let i=0;i<70;i++){const a=i*0.9+1,e=this.at(m[0]+(i%2?1:-1)*m[2]*(0.75+0.25*Math.sin(a)),m[1]+Math.sin(a*0.8)*m[3]);q.push([e[0],e[1],0]);}
  f.x=s.x;f.y=s.y+12;f.wr=bad?this.tries+1:0;f.go(q,null,rt.turn.demo?300:330);};

 /* ---------- the picture ---------- */
 g.countPic=(c,x,y)=>{S.cover(c,A+'tool-wash.png',x+3,y,12,23);};
 /* the counter in front: the shop's own painted counter, its clean wood and panels side by side */
 g.counter=function(c){const rt=this.rt,v=rt.vw,im=pic(BG);if(!im)return;const h=Math.ceil(v.H-this.top);if(!this._ctr){const s=2,cv=document.createElement('canvas');cv.width=Math.ceil(v.W+4)*s;cv.height=h*s;const q=cv.getContext('2d');q.scale(s,s);q.imageSmoothingEnabled=false;
   const deep=Math.round((this.fl-this.top)*0.56),W=v.W+4;for(let x=0,i=0;x<W;x+=34,i++){q.save();q.translate(i%2?x+34:x,0);q.scale(i%2?-1:1,1);q.drawImage(im,97,178,34,15,0,1,34,deep-1);q.drawImage(im,97,193,34,12,0,deep,34,12);q.restore();}
   for(let x=-20;x<W;x+=88)q.drawImage(im,70,204,88,82,x,deep+11,88,82);R(q,0,0,W,1.5,INK);R(q,0,1.5,W,1.5,'#d9a066');this._ctr=cv;}
  c.globalAlpha=0.25;R(c,-v.l-2,this.top-4,v.W+4,4,'#2a1206');c.globalAlpha=1;c.imageSmoothingEnabled=false;c.drawImage(this._ctr,-v.l-2,this.top,this._ctr.width/2,h);};
 g.tool=function(c,id,x,y,w,h,o){const im=pic(A+TOOL[id].img+'.png');if(!im)return;o=o||{};c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.translate(x,y);if(o.a)c.rotate(o.a);c.scale(o.fx?-1:1,o.fy?-1:1);c.drawImage(im,-w/2,-h/2,w,h);c.restore();c.imageSmoothingEnabled=false;};
 /* in her hand: the spray points at the place, the brush is upside down, the comb and the towel lie on it */
 g.hand=function(c,h,t){const T=TOOL[h.tool],on=Math.min(1,this.v/260),a=Math.sin(t*20)*0.07*on;if(h.tool==='wash'){this.tool(c,'wash',h.x+T.W/2+9,h.y+T.H/2-7,T.W,T.H,{fx:1,a});if(on>0.15&&this.step()&&h.y<this.top)for(let i=0;i<5;i++){const e=(t*4+i*0.2)%1;R(c,h.x+9-e*14,h.y-1+(i-2)*e*4,2,2,i%2?'#8fd4f7':'#e8f8ff');}}
  else if(h.tool==='brush')this.tool(c,'brush',h.x,h.y+7-T.H/2,T.W,T.H,{fy:1,a:a*2});else if(h.tool==='comb')this.tool(c,'comb',h.x,h.y-4,T.W,T.H,{a});else this.tool(c,'dry',h.x,h.y,T.W,T.H,{a:a*1.5});};
 g.clip=function(c,id){const q=SH[id];c.beginPath();q.forEach((a,i)=>{const e=this.at(a[0],a[1]);if(i)c.lineTo(e[0],e[1]);else c.moveTo(e[0],e[1]);});c.closePath();c.clip();};
 g.draw=function(c,t){const rt=this.rt,k=this.k,st=this.live()?this.step():null,turn=rt.turn;S.back(this,c,BG,{y:44,low:24});
  /* Mr Kwok, behind the counter */
  const kw=pic(KWOK);if(kw){const h=400*this.kk,w=179*this.kk;S.cover(c,kw,Math.round(574-w/2),Math.round(this.ky-L.hopY(this.hop)),w,h);}
  /* the customer in his chair, and everything that is on him */
  const busy=this.held||this.key,sx=(this.jolt>0?Math.sin(t*50)*4*Math.min(1,this.jolt*2):0)+(busy&&st&&st.go>0?Math.sin(t*16)*Math.min(1.3,this.v/220):0);c.save();c.translate(Math.round(sx),0);
  S.cover(c,MAN,this.mx,this.my,277*k,400*k);
  for(const p in BIT)if(this.bits[p]){const wk=st&&st.tool==='brush'&&seat(st.p)===p?Math.max(0.2,1-st.go*0.35):1;BIT[p].forEach((q,i)=>{if(i>=BIT[p].length*wk)return;const L8=this.late[p]==null?1:Math.min(1,this.late[p]*1.6-i*0.12);if(L8<=0)return;const e=this.at(q[0],q[1]-(1-L8)*90);lock(c,e[0],e[1],i*2.3+q[0],k);});}
  if(Object.keys(this.shine).length){c.save();this.clip(c,'hair');c.lineCap='round';c.lineJoin='round';STRAND.forEach((a,i)=>{/* each combed stretch in one stroke */let run=[],m=0;const ink=()=>{if(run.length>2)[['#4a5070',5,0],['#a8afcc',1.7,-1]].forEach(o=>{c.globalAlpha=Math.min(1,m*0.7);c.strokeStyle=o[0];c.lineWidth=o[1]*k;c.beginPath();run.forEach((q,n)=>n?c.lineTo(q[0],q[1]+o[2]):c.moveTo(q[0],q[1]+o[2]));c.stroke();});run=[];m=0;};
    for(let n=0;n<=16;n++){const z=this.shine[i*20+n]||0;if(z>0){run.push(this.at(a[n][0],a[n][1]));m=Math.max(m,z);}else ink();}ink();});c.restore();c.globalAlpha=1;}
  for(const p in WET)if(this.wet[p]){const wk=st&&st.tool==='dry'&&seat(st.p)===p?Math.max(0.2,1-st.go*0.35):1;WET[p].forEach((q,i)=>{if(i>=WET[p].length*wk)return;const s=((t*0.35+i*0.37)%1),l=Math.min(1,(this.wetT[p]||0)*2-i*0.1);if(l<=0)return;const e=this.at(q[0],q[1]+s*9);c.globalAlpha=s>0.8?(1-s)*5:1;drop(c,e[0],e[1],p==='hair'?2.4:2);c.globalAlpha=1;});}
  /* foam: one outline round all of it, then white, then shine */
  const F=this.foam.map(f=>{const e=this.at(f.x,f.y);return [e[0],e[1],Math.max(1,f.r*Math.min(1.15,k))];});for(const f of F)disc(c,f[0],f[1],f[2]+1.5,'#5c93bb');for(const f of F)disc(c,f[0],f[1],f[2],'#cfe6f5');for(const f of F)disc(c,f[0]-f[2]*0.14,f[1]-f[2]*0.16,f[2]*0.8,'#ffffff');for(let i=0;i<F.length;i+=3){const f=F[i];if(f[2]>4){R(c,f[0]+f[2]*0.3,f[1]+f[2]*0.35,2,2,'#a9d0ea');}}
  c.restore();
  if(this.show){const m=this.mid(this.show.id);S.ring(c,m[0],m[1],14,0,P.RED);plate(c,this.show.id,m[0],m[1]+20);}
  if(this.glow>0&&this.step()){const m=this.mid(this.step().p);S.ring(c,m[0],m[1],17,t);}
  /* the counter and what stands on it */
  this.counter(c);
  const lit=this.glow>0&&this.step()?this.step().tool:null,hl=this.held&&this.held.tool||(this.key?this.sel:null);
  for(const id of TOOLS){const s=this.slots[id],T=TOOL[id],away=hl===id||this.back.some(b=>b.tool===id),up=this.sel===id&&!away,bob=this.nudge>0?Math.abs(Math.sin(t*12))*6:up?5+Math.sin(t*6)*2:0,by=s.y+8;
   S.blob(c,s.x,by,T.w*0.52,away?0.12:0.3);if(!away){if(up||lit===id){c.globalAlpha=0.45+0.25*Math.sin(t*7);c.fillStyle='#fff3a0';c.beginPath();c.ellipse(s.x,by-T.h/2-bob,T.w/2+16,T.h/2+10,0,0,7);c.fill();c.globalAlpha=1;}this.tool(c,id,s.x,by-T.h/2+2-bob,T.w,T.h);}
   plate(c,id,s.x,this.fl-25,{h:20,pad:18,flat:1,fill:up||lit===id?GOLD:P.CREAM,foot:up||lit===id?'#d99a1c':P.FOOT});}
  for(const b of this.back){const s=this.slots[b.tool],T=TOOL[b.tool],e=b.t;this.tool(c,b.tool,b.x+(s.x-b.x)*e,b.y+(s.y+10-T.h/2-b.y)*e-Math.sin(e*3.14)*26,T.w,T.h,{a:Math.sin(e*3.14)*0.5});}
  for(const q of this.px){if(q.t<0)continue;const a=1-q.t/q.d;c.globalAlpha=Math.min(1,a*2);if(q.k==='drop')drop(c,q.x,q.y,1.3);else if(q.k==='star')star(c,q.x,q.y,q.r*Math.sin(Math.min(1,q.t/q.d)*3.14));else if(q.k==='bit')lock(c,q.x,q.y,q.t*9+q.r,0.9);else{disc(c,q.x,q.y,q.r+1,'#5c93bb');disc(c,q.x,q.y,q.r,'#fff');}c.globalAlpha=1;}
  const h=this.held||(this.key?this.hk:null);if(h&&h.x!=null)this.hand(c,h,t);
  /* on him but not rubbing yet: show how */
  if(this.held&&st&&!rt.isAuto()&&this.v<25&&!this.call&&this.find(h.x,h.y)){this.stillT=(this.stillT||0)+1/60;if(this.stillT>0.7)S.toastDraw(c,{_tt:1,_ts:'Rub it!'},h.x,Math.max(44,h.y-78));}else this.stillT=0;
  /* what he says */
  const y=this.my+6;if(this.talk)S.beside(c,rt,{x:this.bx,y,lines:[{s:this.talk.s}],shown:this.talk.shown,ty:14});
  else if(this.job&&!this.job.over)S.beside(c,rt,{x:this.bx,y,lines:this.job.said.map((q,i)=>({s:q[1],done:this.job.steps.length>1?this.job.steps[i].done:null})),shown:rt.written(turn),p:S.left(rt),ty:14});
  if(this.over)P.say(c,BYE,574,Math.max(74,this.ky-2),{on:rt.speaking>0,t:rt.t,max:634});
  S.toastDraw(c,this,320,this.top-34);this.fin.draw(c);};
 /* every line this game can say, for the voice list (game/tools/minigame-lines.js) */
 g.allLines=function(){const out=[],a=s=>out.push([V,s]);JOB.forEach(j=>{a(ask(j));a(then(j));});PLACES.forEach(id=>a(no(id)));for(const k in CALL)CALL[k].forEach(a);TOOLS.forEach(k=>a(NOT[k]));a(SAID);THANKS.forEach(a);out.push(['kwok',BYE]);return out;};
 return g;
});
})();
