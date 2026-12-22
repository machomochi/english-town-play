/* EnglishTown mini-game: Where does it hurt? (the clinic, with Nurse Amy). Rebuilt 22 December 2026: she treats the patient by hand.
   A patient comes in and says what hurts: "I fell and hurt my knee." She takes the thing from Amy's tray, drags it to that place
   and lets go; then she looks after it: a plaster is pressed on, ice is held on, a bandage is rubbed round and round.
   The whole patient is always in the picture (from the front, from behind in the wooden mirror, and the face close up), so no
   place is ever marked: she has to know the word. A ring shows which place she is over before she lets go.
   A wrong place: the patient says what it really is ("No, that's my hand!"), a heart once per patient. On the small face
   a wanted eye, ear, nose or mouth is no mistake: the close-up blinks at her. Between two places that touch, she gets the benefit
   of the doubt.
   Levels: 1 one place, written; 2 two places ("And my hand hurts too!"), written in the first half; 3 two or three, voice only.
   Words: the body words (takes: body), never typed here. Pictures: the painted patients and clinic that were already in the game.
   Needs minigames.js, parts.js and stage.js first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,panel,wood,plate,INK,GOLD}=P;
/* what each patient says (rulebook 10.5: whole natural sentences with the tested word inside) */
const LINES={head:['My head really hurts.','I hit my head on the door!'],neck:["I can't turn my neck. It hurts!",'My neck hurts so much.'],
 shoulder:['My shoulder hurts so much.','Ouch! My shoulder!'],arm:['I hurt my arm playing ball.','My arm really hurts.'],
 hand:['I burned my hand on the pan!','My hand hurts.'],finger:['I cut my finger.','Ouch! My finger hurts!'],leg:['My leg hurts when I walk.','I hurt my leg on my bike.'],
 knee:['I fell and hurt my knee.','My knee hurts so much!'],foot:['Ouch! I hurt my foot.','Someone stepped on my foot!'],
 eye:['Ouch! Something is in my eye.','My eye really hurts.'],ear:['My ear hurts.','Ouch! My ear hurts so much.'],nose:['I hit my nose on the door!','My nose hurts.'],
 mouth:['My mouth hurts when I eat.','Ouch! My mouth hurts so much!'],tooth:['My tooth hurts so much.',"Ouch! I think it's my tooth."],
 face:['I fell on my face!','My face hurts.'],back:['Oh, my back! It really hurts.','I hurt my back at work.']};
const too=id=>'And my '+id+' hurts too!',no=id=>"No, that's my "+id+'!',THANKS=['Thank you! That feels better.','Oh, that is much better. Thanks!'];
const AID={finger:'plaster',nose:'plaster',face:'plaster',knee:'plaster',head:'ice',eye:'ice',ear:'ice',mouth:'ice',tooth:'ice',neck:'ice',back:'ice',arm:'bandage',leg:'bandage',foot:'bandage',hand:'bandage',shoulder:'bandage'};
const CLOSE={eye:1,ear:1,nose:1,mouth:1,tooth:1};
/* where each place is, in the pixels of each painting; the same place can be there twice (two hands) */
const SPOT={
 m:{front:{head:[[125,36]],neck:[[125,163]],shoulder:[[70,190],[185,190]],arm:[[56,236],[199,236]],hand:[[30,268],[224,268]],finger:[[18,300],[236,300]],leg:[[95,306],[158,306]],knee:[[97,342],[156,342]],foot:[[84,388],[169,388]],face:[[125,112]]},
  zoom:{head:[[125,40]],eye:[[80,152],[170,152]],nose:[[125,190]],mouth:[[127,212]],ear:[[24,172],[228,172]],face:[[66,200],[186,200]]},
  back:{back:[[125,222]],head:[[125,55]],neck:[[125,150]],shoulder:[[70,178],[182,178]],arm:[[52,232],[203,232]],hand:[[22,264],[234,264]],leg:[[92,350],[160,350]],foot:[[86,390],[168,390]]}},
 w:{front:{head:[[125,36]],neck:[[125,176]],shoulder:[[66,205],[184,205]],arm:[[60,238],[190,238]],hand:[[32,266],[222,266]],finger:[[20,298],[234,298]],leg:[[97,306],[156,306]],knee:[[97,342],[156,342]],foot:[[86,389],[165,389]],face:[[125,112]]},
  zoom:{head:[[125,36]],eye:[[78,170],[172,170]],nose:[[127,200]],mouth:[[127,226]],face:[[60,212],[194,212]]},
  back:{back:[[125,236]],head:[[125,60]],shoulder:[[66,205],[184,205]],arm:[[56,238],[196,238]],hand:[[24,264],[232,264]],leg:[[92,350],[160,350]],foot:[[86,390],[166,390]]}}};
const A='assets/characters/',FIG=(g,v)=>A+(v==='zoom'?'zoom-patient-'+g:'figure-patient-'+g+(v==='back'?'-back':''))+'.png';
const ROOM='assets/world/room-clinic.png';
/* ---------- the three things on the tray (the pictures the old game put on the patient, and the ice from the word card) ---------- */
function plaster(c,x,y){step(c,x-17,y-8,34,16,INK);step(c,x-15,y-6,30,12,'#e8b98a');R(c,x-15,y-5,30,2,'#f6d3ab');step(c,x-6,y-6,12,12,'#f7e6c8');for(const a of[-12,-9,8,11])for(const b of[-2,2])R(c,x+a,y+b,1.5,1.5,'#b98556');}
function roll(c,x,y){step(c,x-14,y-10,28,20,INK);step(c,x-12,y-8,24,16,'#f6f3ea');for(let i=0;i<4;i++)R(c,x-9+i*6,y-8,1,16,'#d5cdb9');R(c,x+12,y+4,12,5,INK);R(c,x+12,y+5,11,3,'#f6f3ea');}
function ice(c,x,y,z){S.cover(c,S.card('ice'),x-(z||17),y-(z||17),(z||17)*2,(z||17)*2);}
const thing=(c,k,x,y)=>(k==='ice'?ice:k==='bandage'?roll:plaster)(c,x,y);
/* a bandage going round: k is how much of it is on */
function wrap(c,x,y,k){const n=Math.ceil(k*5);for(let i=0;i<n;i++){const a=y-12+i*5;for(let j=0;j<6;j++){const b=x-12+j*4,q=a-j+2;R(c,b,q-1,4,7,INK);}for(let j=0;j<6;j++){const b=x-12+j*4,q=a-j+2;R(c,b+(j?0:1),q,j===0||j===5?3:4,5,'#fbf8f0');R(c,b+(j?0:1),q+3.5,j===0||j===5?3:4,1.5,'#d9d0ba');}}}

MiniGames.titles.hurt='Where does it hurt?';
MiniGames.register('hurt',function(){
 const g={view:{minH:288},voice:'amy',rulebook:true,controls:'tap',clock:[0,18,17,16],cfg:{warm:2,rush:8},minWords:5,maxWords:9,title:'WHERE DOES IT HURT?',capX:420,
  card:{art:'nurse',face:'assets/characters/spring-nurse.png',host:'Nurse Amy',goal:'Help each patient where it hurts.'}};
 g.makeWords=function(list,ctx,opts){const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.cfg={warm:2,rush:[0,8,7,7][lv]};
  return L.takeWords(list,ctx,{takes:['body'],n:[0,7,8,9][lv],only:w=>!!LINES[w.id]});};
 g.init=function(rt){this.rt=rt;this.pt=null;this.wait=0.3;this.held=null;this.fin=new S.Finger(this);this.closeT=0;
  S.preload([ROOM,...S.hostPics('nurse'),S.card('ice')].concat(...['m','w'].map(k=>['front','back','zoom'].map(v=>FIG(k,v)))));this.onView(rt.vw);};
 /* the patient from the front, from behind in the mirror, and the face close up; the tray is under Amy */
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),top=72,h=Math.min(250,fl-top-6),k=h/400,y=fl-6-h;this.k=k;const was=this.front&&{front:this.front,back:this.mirror,zoom:this.zoom};
  this.front={x:346,y,k};this.mirror={x:540,y,k};
  const z=Math.min(156,fl-96),zy=Math.max(48,Math.round(fl-44-z));this.zoom={x:188,y:zy,k:z/256,w:z};
  this.tray={x:8,y:fl-66,w:94,h:58};this.home={x:55,y:fl-41};
  /* a turned phone or tablet: the places to touch, and what is on them already, move with the patient */
  this._pk=null;const now={front:this.front,back:this.mirror,zoom:this.zoom},go=a=>{const o=was[a.v],f=now[a.v];return Object.assign({},a,{x:f.x+(a.x-o.x)/o.k*f.k,y:f.y+(a.y-o.y)/o.k*f.k});};
  if(was&&this.pt){for(const n of this.pt.need)if(n.at)n.at=go(n.at);if(this.pt.wrong)this.pt.wrong=go(this.pt.wrong);}};
 g.at=function(v,q){const f=v==='front'?this.front:v==='back'?this.mirror:this.zoom;return v==='zoom'?[f.x+(q[0]-128)*f.k,f.y+q[1]*f.k]:[f.x+(q[0]-127)*f.k,f.y+q[1]*f.k];};
 /* every place in the picture: {id, v, x, y} */
 g.places=function(){const pt=this.pt;if(!pt)return [];const key=pt.g+this.k;if(this._pk===key)return this._pl;const o=[],s=SPOT[pt.g];
  for(const v in s)for(const id in s[v])s[v][id].forEach((q,i)=>{const p=this.at(v,q);o.push({key:v+'-'+id+i,id,v,x:p[0],y:p[1]});});this._pk=key;this._pl=o;return o;};
 g.todo=function(){return this.pt?this.pt.need.filter(n=>!n.done):[];};
 g.live=function(){const t=this.rt.turn;return !!(this.pt&&this.pt.in>=1&&this.pt.out<0&&t&&!t.done&&!this.rt.noMore);};
 const same=(a,b)=>a===b||(a==='mouth'&&b==='tooth')||(a==='tooth'&&b==='mouth');
 /* which place this point means: the nearest, but a wanted place that is almost as near wins */
 g.find=function(x,y,fair){let b=null,bd=1e9;const ps=this.places();for(const p of ps){const d=Math.hypot(p.x-x,p.y-y)*(p.id==='back'||p.id==='face'&&p.v==='front'?0.6:1);if(d<bd){bd=d;b=p;}}
  if(!b||bd>40)return null;if(fair)for(const n of this.todo())for(const p of ps)if(same(n.id,p.id)&&Math.hypot(p.x-x,p.y-y)<Math.min(24,bd+8))return p;return b;};

 g.newPatient=function(t){const rt=this.rt,lv=this.level,w=t.word,ids=[w.id];
  let n=t.demo||t.phase==='warm'||t.phase==='new'||lv===1?1:lv===2?2:Math.random()<0.4?3:2;
  for(const o of shuffle(rt.words)){if(ids.length>=n)break;if(ids.some(a=>same(a,o.id)))continue;ids.push(o.id);}
  const man=ids.indexOf('ear')>=0||this.last!=='m';this.last=man?'m':'w';
  const pt={g:man?'m':'w',voice:man?'lee':'nar',need:ids.map(id=>({id,kind:AID[id],k:0,done:false,at:null})),in:0,out:-1,glow:0,hop:0,wrong:null,wrongT:0,cur:null};
  pt.said=[[pt.voice,pick(LINES[w.id])]].concat(ids.slice(1).map(id=>[pt.voice,too(id)]));this.pt=pt;this._pk=null;this.act=0;S.moreTime(t,1+0.6*(ids.length-1));
  S.speak(rt,pt.said,t.slow||rt.dir.slow);};
 g.onHear=function(){if(this.pt)S.speak(this.rt,this.pt.said,this.rt.dir.slow);};
 g.onHint=function(){if(!this.pt)return;this.rt.hint();this.pt.glow=2.2;};

 /* ---------- her hand ---------- */
 g.onDown=function(x,y){if(!this.live())return false;const cu=this.pt.cur;
  if(cu){if(Math.hypot(x-cu.at.x,y-cu.at.y)>44)return false;this.press={x,y,d:0};return true;}
  if(y<40)return false;this.held={x,y};this.move(x,y);Sound.pop();return true;};
 g.move=function(x,y){const h=this.held,up=this.rt.isAuto()?0:S.holdY();h.x=x;h.y=y-up;const t=this.tray;h.over=x<t.x+t.w+8&&y>t.y-60?null:this.find(h.x,h.y,true);};
 g.onMove=function(x,y){if(this.held){this.move(x,y);return;}const q=this.press,cu=this.pt&&this.pt.cur;if(!q||!cu)return;
  if(cu.kind==='bandage'){const d=Math.hypot(x-q.x,y-q.y);cu.k+=d/300;cu.rub=(cu.rub||0)+d;if(cu.rub>46){cu.rub=0;Sound.tone(300+cu.k*260,0.05,'triangle',0.04);}if(cu.k>=1)this.finishAid();}q.x=x;q.y=y;};
 g.onUp=function(x,y,cancel){const h=this.held;this.held=null;this.press=null;if(cancel||!h||!this.live())return;if(h.over)this.drop(h.over);};
 g.drop=function(p){const rt=this.rt,pt=this.pt,todo=this.todo(),n=todo.find(q=>same(q.id,p.id));
  if(n){if(p.id==='face'&&p.v==='front')p=this.places().find(q=>q.id==='face'&&q.v==='zoom')||p; /* on the cheek, close up */n.at={x:p.x,y:p.y,v:p.v};pt.cur=n;n.k=0;pt.wrong=null;Sound.pick();if(n.kind==='plaster')n.press=0.35;return;}
  if(p.v==='front'&&p.id==='face'&&todo.some(q=>CLOSE[q.id])){this.closeT=1.6;Sound.boing();return;} /* the right idea, too small to see: use the close-up */
  if(pt.need.some(q=>q.done&&same(q.id,p.id))){Sound.boing();return;}
  const miss=todo[0].id;rt.test(miss,false);rt.fxWrong(p.x,p.y);if(!rt.turn.missed)rt.markMiss();pt.wrong=p;pt.wrongT=2.2;S.speak(rt,[[pt.voice,no(p.id)]]);};
 g.finishAid=function(){const rt=this.rt,pt=this.pt,n=pt.cur,t=rt.turn;n.k=1;n.done=true;pt.cur=null;this.press=null;pt.hop=0.3;if(!t.missed)rt.test(n.id,true);
  if(this.todo().length){rt.parts.push(new P.FX.Mark(n.at.x,n.at.y,true));Sound.right(2);return;}
  rt.fxRight(n.at.x,Math.max(n.at.y,this.front.y+54)/* never over what the patient says */);if(t.special)rt.fxHearts(n.at.x,n.at.y-8);rt.endTurn();pt.out=1.5/Math.max(0.8,rt.speed());pt.bye=pick(THANKS);S.speak(rt,[[pt.voice,pt.bye]]);};
 g.onTimeUp=function(turn){const pt=this.pt;this.held=null;this.press=null;if(pt){pt.cur=null;pt.glow=2;pt.out=2;}this.rt.endTurn(turn);};
 /* keys: arrows go from place to place, E puts the thing there; then E a few times looks after it */
 g.targets=function(){if(!this.live())return [];const cu=this.pt.cur;if(cu)return cu.kind==='plaster'?[]:[{id:'aid',x:cu.at.x-22,y:cu.at.y-22,w:44,h:44}];
  return this.places().map(p=>({id:p.key,x:p.x-13,y:p.y-13,w:26,h:26}));};
 g.pick=function(id){if(!this.live())return;const cu=this.pt.cur;if(cu){cu.k+=0.34;Sound.pop();if(cu.k>=1)this.finishAid();return;}const p=this.places().find(q=>q.key===id);if(p)this.drop(p);};

 g.update=function(dt){const rt=this.rt,pt=this.pt;if(this.closeT>0)this.closeT-=dt;
  if(pt){if(pt.in<1)pt.in=Math.min(1,pt.in+dt*3*Math.max(0.8,rt.speed()));if(pt.glow>0)pt.glow-=dt;if(pt.hop>0)pt.hop-=dt;if(pt.wrongT>0)pt.wrongT-=dt;
   const cu=pt.cur;if(cu){if(cu.kind==='plaster'){cu.press-=dt;cu.k=Math.min(1,1-cu.press/0.35);if(cu.press<=0)this.finishAid();}
    else if(cu.kind==='ice'&&this.press){cu.k+=dt/0.9;if(cu.k>=1)this.finishAid();}}
   if(pt.out>=0){pt.out-=dt;if(pt.out<0){this.pt=null;this.wait=0.25/Math.max(0.8,rt.speed());}}}
  if(!this.pt&&!rt.noMore){this.wait-=dt;if(this.wait<=0){const t=rt.nextTurn();if(t)this.newPatient(t);}}
  this.auto(dt);this.fin.step(dt);};
 /* the example and the checks: the same finger moves she makes */
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.talkT>0||rt.lockT>0)return;
  this.act+=dt;if(this.act<(rt.turn.demo?0.5:0.35))return;this.act=0;const cu=this.pt.cur;
  if(cu){const a=cu.at;if(cu.kind==='ice')f.go([[a.x,a.y,1.1]]);else if(cu.kind==='bandage'){const q=[];for(let i=0;i<14;i++)q.push([a.x+(i%2?17:-17),a.y+(i%3-1)*4]);f.go(q,null,420);}return;}
  const want=this.todo()[0],ps=this.places();let p=ps.filter(q=>same(q.id,want.id)&&!(CLOSE[want.id]&&q.v!=='zoom'))[0];
  if(rt.auto&&rt.err&&!rt.turn.demo&&Math.random()<rt.err)p=pick(ps.filter(q=>!this.todo().some(n=>same(n.id,q.id))&&!(q.id==='face'&&q.v==='front')))||p;
  const hx=this.tray.x+18+['plaster','ice','bandage'].indexOf(want.kind)*29;f.x=hx;f.y=this.home.y;f.go([[hx,this.home.y,0.15],[p.x,p.y,0.3]],null,rt.turn.demo?360:520);};

 /* on the count of patients: a little person, not a cup */
 g.countPic=(c,x,y)=>{step(c,x+4,y+2,10,10,INK);step(c,x+5,y+3,8,8,'#f3c39c');R(c,x+5,y+3,8,3,'#3a2a22');step(c,x+1,y+13,16,10,INK);step(c,x+2,y+14,14,9,'#3aa587');};
 g.fig=function(c,v,o){const f=v==='back'?this.mirror:this.front,im=pic(FIG(this.pt.g,v));if(!im)return;const h=400*f.k,w=h*im.naturalWidth/400;S.cover(c,im,Math.round(f.x-w/2+(o||0)),f.y-L.hopY(this.pt.hop),w,h);};
 g.draw=function(c,t){const rt=this.rt,pt=this.pt;S.back(this,c,ROOM,{y:60,low:12});const fl=this.fl,m=this.mirror,z=this.zoom;
  /* Amy and her tray */
  S.host(c,'nurse',55,this.fl-4-(pt&&pt.bye?Math.round(Math.abs(Math.sin(t*6))*4):0),3);wood(c,this.tray.x,this.tray.y,this.tray.w,this.tray.h);step(c,this.tray.x+6,this.tray.y+6,this.tray.w-12,this.tray.h-14,'#eef4f2');
  /* the mirror */
  const mw=Math.round(286*m.k),mt=m.y-14;wood(c,Math.round(m.x-mw/2)-7,mt-7,mw+14,fl-mt+4);R(c,Math.round(m.x-mw/2),mt,mw,fl-mt-9,'#cfe6ea');for(let i=0;i<3;i++){c.fillStyle='#e2f1f3';c.beginPath();const a=m.x-mw/2+16+i*mw*0.3;c.moveTo(a,fl-10);c.lineTo(a+mw*0.12,fl-10);c.lineTo(Math.min(m.x+mw/2,a+mw*0.34),mt);c.lineTo(Math.min(m.x+mw/2,a+mw*0.22),mt);c.closePath();c.fill();}
  if(pt){const out=pt.out>=0&&pt.out<0.35?(0.35-pt.out)*900:0,off=Math.round((1-pt.in)*260+out);
   c.save();c.beginPath();c.rect(Math.round(m.x-mw/2),mt,mw,fl-mt-9);c.clip();this.fig(c,'back',off);c.restore();
   S.blob(c,this.front.x+off,fl-8,58*this.k*2);this.fig(c,'front',off);
   /* the close-up */
   const x=Math.round(z.x-z.w/2),lit=this.closeT>0;wood(c,x-6,z.y-6,z.w+12,z.w+14);R(c,x,z.y,z.w,z.w,'#e6f2ec');c.save();c.beginPath();c.rect(x,z.y,z.w,z.w);c.clip();S.cover(c,FIG(pt.g,'zoom'),x,z.y+3+(1-pt.in)*z.w,z.w,z.w);c.restore();
   if(lit&&Math.sin(t*14)>0){c.strokeStyle=GOLD;c.lineWidth=5;c.strokeRect(x-4,z.y-4,z.w+8,z.w+8);c.lineWidth=1;}
   if(pt.in>=1&&!out){
    for(const n of pt.need)if(n.at&&(n.done||n===pt.cur)){const a=n.at;if(n.kind==='plaster')plaster(c,a.x,a.y);else if(n.kind==='ice')ice(c,a.x,a.y,15);else wrap(c,a.x,a.y,n.done?1:n.k);}
    if(pt.glow>0)for(const p of this.places())if(this.todo().some(n=>same(n.id,p.id))&&!(p.v==='front'&&p.id==='face'))S.ring(c,p.x,p.y,15,t);
    const cu=pt.cur;if(cu&&cu.kind!=='plaster'){S.dial(c,cu.at.x,cu.at.y,25,cu.k);if(!this.press&&!rt.isAuto()){const a=cu.kind==='bandage'?Math.sin(t*7)*18:0;S.hand(c,cu.at.x+a,cu.at.y+8,cu.kind==='ice'&&Math.sin(t*4)>-0.5);}}
    if(pt.wrongT>0&&pt.wrong){S.ring(c,pt.wrong.x,pt.wrong.y,14,0,P.RED);plate(c,pt.wrong.id,pt.wrong.x,pt.wrong.y+18);}}
   /* what they say */
   const right=pt.out>=0&&pt.bye,line=right?pt.bye:pt.wrongT>0&&pt.wrong?no(pt.wrong.id):pt.said.map(s=>s[1]).join(' ');
   if(pt.in>=1&&!(pt.out>=0&&!pt.bye)){const b={x:this.front.x,y:this.front.y+2,text:line,shown:right||pt.wrongT>0||rt.written(),p:right?1:S.left(rt),min:108,max:636};
    if(b.shown&&!right&&!(pt.wrongT>0)&&pt.said.length>1){/* two things that hurt: two lines, each ticked when it is done */S.beside(c,rt,{x:8,y:Math.max(42,Math.min(this.front.y,this.zoom.y-18-pt.said.length*17)),lines:pt.said.map((q,i)=>({s:q[1],done:pt.need[i].done})),shown:true,p:b.p,tail:'right'});}else S.bubble(c,rt,b);}}
  /* the thing: on the tray, or in her hand */
  const nx=this.todo()[0],k=nx?nx.kind:'plaster',busy=pt&&pt.cur,h=this.held;
  ['plaster','ice','bandage'].forEach((q,i)=>{const mine=this.live()&&!busy&&q===k;if(mine&&h)return;const x=this.tray.x+18+i*29;c.save();c.translate(x,this.home.y-(mine?3+Math.round(Math.sin(t*5)*2):-2));c.scale(mine?1:0.72,mine?1:0.72);if(!mine)c.globalAlpha=0.55;thing(c,q,0,0);c.restore();});
  if(this.live()&&!busy&&h){if(h.over)S.ring(c,h.over.x,h.over.y,15,t);thing(c,k,h.x,h.y);}
  this.fin.draw(c);};
 /* every line this game can say, for the voice list (game/tools/minigame-lines.js) */
 g.allLines=function(){const out=[],both=s=>{out.push(['nar',s]);out.push(['lee',s]);};for(const id in LINES){LINES[id].forEach(both);both(too(id));both(no(id));}THANKS.forEach(both);return out;};
 return g;
});
})();
