/* EnglishTown fun break: Catch the Tram (June 1937, Nanjing Road, with the tram conductor). Plan: plans/06-june/mini-games.md, "Fun breaks", B.
   The green tram has left without her. She runs after it down Nanjing Road: jump the puddles, the cat and the peaches, step round the
   rickshaws, the bird man, the washing and the lantern cart. The conductor's tickets blow out of the back door and she catches them on the way.
   At each corner the tram slows down and she nearly has it. At the third one she takes the pole and swings onto the back step.
     - No English test and no hearts (the fun frame, fun.js): the score is how many tickets she catches. A bump costs time and nothing else;
       nobody falls over. Too many bumps on the last part and the tram is gone.
     - One run is three parts; day turns into evening on the way, and the neon comes on, house by house.
   Controls: two thumbs. The left half of the screen steps to the other side of the road (a swipe up or down picks the side), the right half
     jumps. Keys: up and down for the side, E or Space to jump.
   Depth: everything stands on a line of the road, and each line slides by at its own speed (kOf), so the street has real depth. The far city
     is slowest. A thing at distance d meets her when the way she has run (g.D) is d, whatever line it stands on.
   Everything is drawn at one art pixel on small canvases (street, lights, road things), put in the evening light there and shown big at once.
   Pictures: june-tramrun-* (tools/draft/june/tramrun.py), June's own houses, props and people.
   Needs minigames.js, parts.js, stage.js and fun.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage||!MiniGames.fun)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,Sound,pic}=L,{R,step,text,textW,panel,wood,INK,GOLD}=P;
const A='assets/world/june-',T=A+'tramrun-',CH='assets/characters/char-',CON='shtram',SIX='shsix',HER='nar';
/* where each thing is on its sheet (printed by the script that makes them) */
const F={},cell=(x,y,w,h)=>[x,y,w,h];
'r0 r1 r2 r3 r4 r5 r6 r7 up dn trip trip2 reach reach2 fly s0 s1 s2 s3 hang hang2 wave wave2 puff puff2'.split(' ').forEach((k,i)=>{F[k]=cell(i%8*84,Math.floor(i/8)*80,84,80);});
Object.assign(F,{six:[84,240,72,76],six2:[156,240,72,76],sixr:[228,240,72,76],sixr2:[300,240,72,76],sixf:[372,240,72,76],sixf2:[444,240,72,76],con:[516,240,72,76],conb:[588,240,72,76],conc:[0,320,72,76],conf:[72,320,72,76]});
const HAND={reach:[62,31],reach2:[62,32],fly:[61,27],s0:[60,29],s1:[53,29],s2:[47,29],s3:[44,29],hang:[50,29],hang2:[50,29],wave:[50,29],wave2:[50,29]};
const B={tram:[0,0,264,156],lit:[264,0,264,156],ra:[0,156,120,84],rb:[0,240,120,84],cart:[0,324,100,92],cartlit:[100,324,100,92],rack:[200,324,118,74],wash:[318,324,100,52],cage:[418,324,26,42],cage2:[444,324,26,42],pud:[470,324,58,15],pud2:[0,416,112,42],crate:[112,416,40,30],cat:[152,416,34,26],tic:[288,416,16,12]};
const CLOTH=[[1,25],[26,17],[45,24],[71,13],[86,12]];
/* the lines of the road, below the foot of the houses: the rails, her two sides, the near kerb */
const RAIL=48,LANE=[76,106],HX=168,kOf=y=>0.62+0.38*y/LANE[1];
const LV=[null,{V:[212,232,250],sec:[14,15,17],pen:0.5,last:0.645,far:380},{V:[244,266,288],sec:[15,16,18],pen:0.55,last:0.72,far:350},{V:[276,302,328],sec:[16,17,19],pen:0.6,last:0.77,far:330}];
const JUMP_H=50,JUMP_T=[0,0.6,0.58,0.55];
const TALL=['rick','rick','birds','wash','cart'],LOW=['pud','pud','cat','crate'];
const KIND={rick:{hw:34,tall:1,s:0.22},birds:{hw:26,tall:1,s:0.1},wash:{hw:40,tall:1,s:0},cart:{hw:34,tall:1,s:0.06},pud:{hw:17,h:5,s:0},pud2:{hw:36,h:5,s:0},cat:{hw:9,h:14,s:0.05},crate:{hw:13,h:15,s:0}};
const OOPS={pud:'Splash!',pud2:'Splash!',cat:'Sorry, cat!',crate:'Oops! Peaches!',rick:'Oh! Sorry!',birds:'Sorry, birds!',wash:'Wet shirts!',cart:'Careful! Lanterns!'};
const SAY={go:[CON,'Run, miss! Run!'],tick:[CON,'Oh no, my tickets! Catch my tickets, miss!'],near:[SIX,'Come on! Give me your hand!'],away:[CON,'Hold tight, please!'],oh:[SIX,'So close! Run!'],fast:[SIX,'Faster! You can do it!'],now:[SIX,'Now! Jump!'],
 on:[SIX,'You did it! Ha ha!'],free:[CON,'You caught my tickets! You ride for free, miss.'],thanks:[HER,'Thank you! Oh, look at the lights!'],late:[CON,'Sorry, miss! Catch the next one!'],bye:[SIX,'Next time!']};
const POOL=['shman1','shlady3','shboy1','shlady2','shman3','shlady1','shboy2','shman2','shboy3','shqian','shflower','shdoor'];
const SHOPS=[['shop',1],['shop',2],['shop',3],['shop',4],['shop',0],['old',0],['old',1],['old',2]];
const DIM={shop:[128,164,81],old:[128,152,80],lane:[128,168,80],stall:[96,104,48],cathay:[192,334,96],sun:[448,344,240]};
const clamp=(a,b,c)=>a<b?b:a>c?c:a,ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k);},mix=(a,b,k)=>a+(b-a)*k,mod=(a,n)=>((a%n)+n)%n,rnd=(a,b)=>a+Math.random()*(b-a);
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)],col=(a,b,k)=>{a=hex(a);b=hex(b);return 'rgb('+a.map((v,i)=>Math.round(mix(v,b[i],k))).join(',')+')';};
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));const q=c.getContext('2d');q.imageSmoothingEnabled=false;return {c,q,w:c.width,h:c.height};};
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
/* the light, from hazy day to evening: [how far, the colour everything is seen in, sky at the top, sky low down, wash over the people] */
const LIGHT=[[0,'#ffffff','#a8c4da','#e6ebe6','#ffffff',0],[0.42,'#ffeccd','#a9c0d6','#fbe6c4','#ffb060',0.08],[0.68,'#dba9b4','#c0b0dc','#ffc79a','#8a4a78',0.16],[0.88,'#9484c6','#a8a2ec','#ffb4bc','#3c2a70',0.22],[1,'#8278c0','#8f92ea','#f2a8d0','#2c2064',0.23]];
const lightAt=p=>{let i=0;while(i<LIGHT.length-2&&p>LIGHT[i+1][0])i++;const a=LIGHT[i],b=LIGHT[i+1],k=clamp((p-a[0])/(b[0]-a[0]),0,1);return {i,k,mul:col(a[1],b[1],k),wash:col(a[4],b[4],k),wa:mix(a[5],b[5],k)};};
/* a soft round light, stepped like everything else */
const HALOS={};
const halo=(q,x,y,r,a,c)=>{c=c||'#ffce7a';let h=HALOS[c];if(!h){h=HALOS[c]=canvas(64,64);for(let i=0;i<8;i++){h.q.globalAlpha=0.07+i*0.012;h.q.fillStyle=c;h.q.beginPath();h.q.arc(32,32,32-i*3.7,0,7);h.q.fill();}}q.save();q.globalCompositeOperation='lighter';q.globalAlpha=a;q.drawImage(h.c,Math.round(x-r),Math.round(y-r),r*2,r*2);q.restore();};

MiniGames.titles.tramrun='Catch the Tram';
MiniGames.register('tramrun',function(){
 const g={view:{minH:288},voice:CON,controls:'four',cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:'CATCH THE TRAM',hearHint:false,hintKey:false,card:{host:'The conductor',face:'assets/characters/face-shtram.png',who:CON,goal:'Jump, step aside, and catch the tram!'}};
 g.makeWords=function(list,ctx,opts){this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));return [];};
 g.init=function(rt){this.rt=rt;MiniGames.fun(rt,this,{better:'more',unit:s=>s+(s===1?' ticket':' tickets')});this.frame(rt);
  S.preload(['people','bits','road','far'].map(k=>T+k+'.png').concat(['shop','old','lane','stall'].map(k=>A+'bld-'+k+'.png'),['tree','tree-1','lamp','pole-tall','flowerpot','stopsign','bench'].map(k=>A+'prop-'+k+'.png'),[A+'ahfu-street.png',CH+'shahfu-walk.png'],POOL.map(p=>CH+p+'-walk.png')));
  const lv=LV[this.level];this.lv=lv;this.D=0;this.leg=0;this.V=lv.V[0];this.v=0;this.gap=26;this.tv=0;this.l=1;this.to=1;this.air=-1;this.y=0;this.want=0;this.step=0;this.trip=0;this.safe=0;this.over=null;
  this.obs=[];this.tics=[];this.n=0;this.bits=[];this.fly=[];this.next=0;this.last=[];this.ph='start';this.pt=0;this.t=0;this.p=0;this.cam={z:1,k:0};this.talk=null;this.row=[];this.rowX=-260;this.B=0;this.far=0;this.walk=[];this.told={};this.press={};this.used={step:0,jump:0};this.bumps=0;this.neon=0;this.fin=new S.Finger(this);this.act=0;this.ding=0;this.wind=0;this.lamps=[];this.farV=0.08;Object.assign(this,{done:0,on:0,r1:0,r2:0,bye:0,park:false,got:0,rowN:0,foot:0,combo:0,ct:0,tramD:0,wSeed:0,wt:0,hold:null,pop:0,lastSaid:null,zo:null,lock:0,lastK:null});
  this.build(700);if(rt.vw)this.onView(rt.vw);};
 g.begin=function(){this.say('go',2.4);P.bell();this.ding=0.8;};
 g.drawHelp=function(){};
 g.frame=function(rt){const pr=Object.getPrototypeOf(rt),me=this;rt.drawView=function(){const o=P.hud;P.hud=(c,r)=>me.hud(c,r,o);try{pr.drawView.call(this);}finally{P.hud=o;}};rt.drawResult=c=>me.result(c);rt.plan=()=>({n:3,done:Math.min(3,me.leg),open:0});};
 g.onView=function(v){const H=this.H=Math.ceil(v.H)+1,over=Math.max(0,H-291);this.G=H-123-Math.round(over*0.3);this.oL=Math.ceil(v.l)+1;const w=Math.ceil(v.W)+3;this.W=w;this.sky=null;this.wide=null;
  this.bg=canvas(w,H);this.li=canvas(w,H);this.fg=canvas(w,H);const y=Math.round(v.H-v.bot)-46;this.btn={step:{x:10,y,w:86,h:39},jump:{x:544,y,w:86,h:39}};};
 g.say=function(k,t){this.talk={k,t:t||2.6,who:SAY[k][0]};S.speak(this.rt,[SAY[k]]);};
 g.onHear=function(){const k=this.talk?this.talk.k:this.lastSaid||'go';this.say(k,2.4);};g.onHint=function(){this.press.step=this.press.jump=1.2;};

 /* ---------- her thumbs ---------- */
 g.targets=function(){return this.btn&&/start|run|corner|last|grab/.test(this.ph)?['step','jump'].map(id=>Object.assign({id},this.btn[id])):[];};
 g.pick=function(id){if(id==='jump')this.jump();else this.side(1-this.to);};
 g.onDown=function(x,y){this.hold=null;if(this.ph==='swing'||this.ph==='ride'||this.ph==='miss')return false;if(x<320){this.hold={y};this.side(1-this.to);}else this.jump();return true;};
 g.onMove=function(x,y){const h=this.hold;if(h&&Math.abs(y-h.y)>16){this.side(y<h.y?0:1);h.y=y;}};
 g.onUp=function(){this.hold=null;};
 g.onDir=function(a){if(a==='up')this.side(0);else if(a==='down')this.side(1);else if(a==='right')this.jump();};
 g.onAct=function(){this.jump();};
 g.side=function(k){if(!/run|corner|last|start/.test(this.ph))return;this.press.step=0.14;this.used.step++;if(k===this.to)return;this.to=k;Sound.tone(300,0.06,'triangle',0.04,420);this.dust(3);};
 g.jump=function(){this.press.jump=0.14;if(this.ph==='grab'){this.leap();return;}if(!/run|corner|last|start/.test(this.ph)||this.trip>0.25)return;this.used.jump++;if(this.air>=0){this.want=0.16;return;}this.air=0;Sound.tone(330,0.12,'triangle',0.06,700);this.dust(4);};

 /* ---------- what comes next on the road ---------- */
 g.put=function(sec,k,l){const d=this.next+sec*this.V,K=KIND[k],o={k,l,d,hw:K.hw,s:K.s,who:k==='rick'?0:pick(['shman1','shman2','shman3']),t:Math.random()*9};this.obs.push(o);return o;};
 g.line=function(sec,l,n,gap){for(let i=0;i<n;i++)this.tics.push({d:this.next+(sec+i*(gap||0.13))*this.V,l,h:24,t:i*0.4});};
 g.arc=function(sec,l){const T_=JUMP_T[this.level];for(let i=0;i<5;i++){const k=0.14+i*0.18;this.tics.push({d:this.next+(sec+(k-0.5)*T_)*this.V,l,h:26+4*JUMP_H*k*(1-k),t:i*0.4});}};
 g.any=function(list){const l=list.filter(k=>k!==this.lastK);const k=pick(l);this.lastK=k;return k;};
 g.make=function(){const a=pick([0,1]),b=1-a,hard=this.level+this.leg,q=[
   ()=>{this.line(0,a,3);this.put(1,this.any(LOW),a);this.arc(1,a);return 1.75;},
   ()=>{this.put(0.75,this.any(TALL),a);this.line(0.4,b,5);return 1.6;},
   ()=>{this.line(0.1,a,3);this.put(0.95,'pud2',2);this.arc(0.95,a);return 1.7;},
   ()=>{const g1=hard>4?0.95:1.15;this.put(0.7,this.any(TALL),a);this.line(0.5,b,3);this.put(0.7+g1,this.any(TALL),b);this.line(0.5+g1,a,3);return 1.55+g1;}];
  if(hard>=2)q.push(()=>{this.put(0.95,this.any(TALL),a);this.put(0.95,this.any(['pud','crate','cat']),b);this.arc(0.95,b);return 1.9;},
   ()=>{this.put(0.7,'pud2',2);this.arc(0.7,a);const g1=hard>4?0.95:1.1;this.put(0.7+g1,this.any(TALL),a);this.line(0.6+g1,b,3);return 1.55+g1;});
  if(hard>=3)q.push(()=>{const g1=0.82;this.put(0.6,this.any(LOW),a);this.arc(0.6,a);this.put(0.6+g1,this.any(LOW),a);this.arc(0.6+g1,a);return 1.3+g1;},
   ()=>{const g1=hard>4?0.9:1.05;for(let i=0;i<3;i++){this.put(0.7+i*g1,this.any(TALL),i%2?b:a);this.line(0.6+i*g1,i%2?a:b,2);}return 1.5+2*g1;});
  let i;do{i=Math.floor(Math.random()*q.length);}while(this.last.includes(i));this.last=[i].concat(this.last).slice(0,2);this.next+=q[i]()*this.V;};
 g.start=function(){this.V=this.lv.V[this.leg];this.legA=this.D;this.end=this.D+this.V*this.lv.sec[this.leg];this.next=this.D+this.V*(this.leg?1.5:1.9);if(!this.leg)this.obs=[];
  /* the far city arrives with the Sun in the middle when the run ends */
  let left=0;for(let i=this.leg;i<3;i++)left+=this.lv.V[i]*(this.lv.sec[i]+3.4);const goal=-150+1024*3,now=this.far;this.farV=clamp(mod(goal-now,1024)/left,0.02,0.2);if(this.farV<0.05)this.farV=(mod(goal-now,1024)+1024)/left;};

 /* ---------- the row of houses ---------- */
 g.build=function(to){while(this.rowX<to){const n=this.rowN=(this.rowN|0)+1,at=this.rowX;let it;if(this.park)it={k:'park',w:192,n};else{const m=n%6;if(m===2||m===5&&n%12===5){it={k:'gap',w:104+Math.floor(Math.random()*4)*10,wash:n%12!==5,tree:n%12===5};}
    else if(m===5){const v=pick([0,1,2,3]);it={k:'stall',f:'stall',v,w:96+34};}else{let s;do{s=pick(SHOPS.concat([['lane',Math.floor(Math.random()*5)]]));}while(this.row.slice(-4).some(q=>q.f===s[0]&&q.v===s[1]));it={k:'b',f:s[0],v:s[1],w:DIM[s[0]][0]};}}
   it.x=at;it.on=rnd(0.52,0.86);it.fl=0;this.row.push(it);this.rowX+=it.w;}
  this.row=this.row.filter(q=>q.x+q.w>this.B-this.oL-300||q.x+q.w>this.B-300);};

 /* ---------- every moment ---------- */
 g.dust=function(n){for(let i=0;i<n;i++)this.bits.push({k:'dust',x:HX-6+rnd(-8,6),y:-rnd(0,3),l:this.l,vx:-rnd(20,60),vy:-rnd(4,16),t:0,d:rnd(0.25,0.45),s:rnd(2,5)});};
 g.update=function(dt){const rt=this.rt;if(this.fin)this.fin.step(dt);for(const k in this.press)if(this.press[k]>0)this.press[k]-=dt;
  this.t+=dt;if(this.talk&&(this.talk.t-=dt)<=0){this.lastSaid=this.talk.k;this.talk=null;}if(this.ding>0)this.ding-=dt;
  const slow=this.ph==='grab'?0.22:this.ph==='swing'&&this.pt<0.9?mix(0.3,1,ease(this.pt/0.9)):1,d=dt*slow;this.pt+=dt;
  this[this.ph+'_'](d,dt);
  /* her feet */
  if(this.trip>0)this.trip-=d;if(this.safe>0)this.safe-=d;if(this.want>0)this.want-=d;
  const dl=clamp(this.to-this.l,-d*7.5,d*7.5);this.l+=dl;
  if(this.air>=0){this.air+=d;const T_=JUMP_T[this.level],k=this.air/T_;if(k>=1){this.air=-1;this.y=0;this.dust(4);Sound.tone(150,0.05,'triangle',0.05);if(this.want>0){this.want=0;this.jump();}}else this.y=4*JUMP_H*k*(1-k);}
  const go=this.v*d;this.D+=go;this.B+=go*kOf(0);this.far+=go*this.farV;this.step+=go;this.wind+=d*(1+this.v/200);
  if(this.v>40&&this.y===0&&!/ride|swing/.test(this.ph)){const s=Math.floor(this.step/38);if(s!==this.foot){this.foot=s;Sound.tone(s%2?120:140,0.03,'triangle',0.022);if(s%2)this.dust(1);}}
  /* the tram */
  const goT=(this.tv-this.v)*d;this.gap+=goT;this.tramD=(this.tramD||0)+this.tv*d;
  this.build(this.B+this.W+80);this.people(d);
  const X=o=>HX+(o.d-this.D)*kOf(o.l===2?91:LANE[o.l])*(1+(o.s||0));
  this.obs.forEach(o=>{o.x=X(o);o.t+=d;if(o.hit!=null)o.hit+=d;});this.obs=this.obs.filter(o=>o.x>-150-this.oL);
  this.tics.forEach(o=>{o.x=HX+(o.d-this.D)*kOf(LANE[o.l]);o.t+=d*6;});this.tics=this.tics.filter(o=>o.x>-30-this.oL&&!o.got);
  for(const b of this.bits){b.t+=d;b.x+=(b.vx||0)*d-(b.fix?go:0);b.y+=(b.vy||0)*d;if(b.g)b.vy+=b.g*d;if(b.g&&b.y>0&&b.vy>0){b.y=0;b.vy*=-0.3;b.vx*=0.6;}}this.bits=this.bits.filter(b=>b.t<b.d);
  for(const f of this.fly)f.t+=dt*2.4;this.fly=this.fly.filter(f=>{if(f.t<1)return true;this.pop=0.18;return false;});if(this.pop>0)this.pop-=dt;
  if(/run|corner|last/.test(this.ph))this.touch();
  /* tickets blow out of the back door */
  if(/run|corner|last/.test(this.ph)&&this.gap<520&&Math.random()<d*1.6)this.bits.push({k:'tic',x:HX+this.gap+20,y:-60-rnd(0,20),l:-1,vx:-rnd(60,130),vy:-rnd(10,40),g:70,t:0,d:1.3});
  this.auto(dt);};
 /* a round of evening light: how far the run is */
 g.time=function(k){this.p=Math.max(this.p,clamp(k,0,1));};
 g.speed=function(d,v){const s=this.trip>0?0.5:1;this.v+=clamp(v*s-this.v,-d*900,d*520);};

 g.start_=function(d){this.tv=this.pt<0.7?0:Math.min(this.V*1.25,this.tv+d*260);this.speed(d,this.pt<1.1?0:this.V);if(this.pt>1.2&&this.gap>300||this.pt>4){this.to_('run');this.start();this.say('tick',3);}};
 g.to_=function(p){this.ph=p;this.pt=0;};
 g.run_=function(d){const V=this.V,far=this.lv.far;this.speed(d,V);while(this.next<this.D+V*3.4&&this.next<this.end-V*1.9)this.make();
  const last=this.leg===2,hi=last?far+80:far;this.tv=this.gap>hi?V*0.93:this.gap<120?V*1.12:this.gap<200?V*1.0:V*0.985;if(this.trip>0&&this.gap>hi)this.tv=this.v;
  this.time((this.leg+clamp((this.D-this.legA)/(this.end-this.legA),0,1))/3*0.96);
  if(this.pt>6&&!this.told['f'+this.leg]&&!this.talk&&this.leg){this.told['f'+this.leg]=1;this.say('fast',2);}
  if(this.D>=this.end){this.to_(last?'last':'corner');P.bell();this.ding=1;this.got=0;if(last){this.park=true;}}};
 /* the tram slows down on the corner: nearly! Then the bell, and it is away again */
 g.corner_=function(d){const V=this.V;this.speed(d,V);if(this.got){this.got+=d;if(this.got<1){this.tv=this.v+clamp(34-this.gap,-1,1)*30;return;}if(!this.bye){this.bye=1;P.bell();this.ding=1;this.say('away',2);}this.tv=Math.min(V*1.95,this.tv+d*520);
    if(this.gap>290){this.bye=0;this.leg++;this.to_('run');this.start();if(!this.told.oh){this.told.oh=1;}this.say('oh',2);}return;}
  this.tv=Math.max(V*0.42,this.tv-d*420);if(this.gap<90&&!this.talk&&!this.told['n'+this.leg]){this.told['n'+this.leg]=1;this.say('near',2);}
  if(this.gap<40||this.pt>3.4)this.got=0.01;};
 g.last_=function(d){const V=this.V;this.speed(d,V);this.tv=Math.max(V*this.lv.last,this.tv-d*300);this.time(0.96);if(this.gap<130&&!this.talk&&!this.told.n2){this.told.n2=1;this.say('near',2);}
  if(this.gap<46&&this.trip<=0){this.to_('grab');this.obs=[];this.walk=this.walk.filter(m=>m.x>300&&m.x<this.W-60);this.say('now',2.4);Sound.tone(880,0.5,'sine',0.04,1320);return;}
  if(this.pt>4){this.to_('miss');P.bell();this.ding=1;this.say('late',3);}};
 g.grab_=function(d){this.speed(d,this.V);this.to=0;this.tv=this.v+clamp(42-this.gap,-1,1)*60;if(this.pt>3)this.leap();};
 g.leap=function(){if(this.ph!=='grab')return;this.used.jump++;this.to_('swing');this.y0=this.y;this.air=-1;this.g0=this.gap;this.l0=this.l;this.dust(7);Sound.tone(392,0.3,'triangle',0.07,1175);};
 /* she flies, takes the pole and swings round it; the last lights come on all along the road */
 g.swing_=function(d){this.time(1);const V=this.V*0.8;this.v+=(V-this.v)*Math.min(1,d*3);this.tv=this.v+(42-this.gap)*2;
  if(this.pt>0.5&&!this.on){this.on=1;[523,659,784,1047,1319].forEach((f,i)=>Sound.tone(f,0.5,'triangle',0.05,null,i*0.08));Sound.tone(196,0.4,'sine',0.08,null);this.say('on',2.2);for(let i=0;i<16;i++)this.bits.push({k:'tic',x:HX+this.gap-rnd(24,60),y:-50-rnd(0,40),l:-1,vx:-rnd(40,170),vy:-rnd(30,90),g:80,t:0,d:2});for(let i=0;i<10;i++)this.bits.push({k:'spark',x:HX+this.gap+8+rnd(-4,4),y:-88+rnd(-6,6),l:-1,vx:rnd(-70,70),vy:rnd(-70,50),t:0,d:rnd(0.4,0.8)});}
  if(this.pt>1.2)this.neon=Math.min(1,this.neon+d*0.8);if(this.pt>2.4)this.to_('ride');};
 g.ride_=function(d){this.neon=Math.min(1,this.neon+d*0.8);this.v+=(this.V*0.62-this.v)*Math.min(1,d);this.tv=this.v+(42-this.gap)*2;if(this.pt>0.15&&!this.r1){this.r1=1;this.say('free',3);}
  if(this.pt>3.3&&!this.r2){this.r2=1;this.say('thanks',3);P.bell();this.ding=1;}if(this.pt>6.6&&!this.done){this.done=1;this.leg=3;this.rt.funEnd({won:true,score:this.n,text:'You caught the tram!'});}};
 g.miss_=function(d){this.speed(d,this.pt<0.5?this.V*0.6:0);if(this.pt>0.6)this.v=Math.max(0,this.v-d*300);this.tv+=clamp(this.V*(this.pt<3?0.3:0.8)-this.tv,-d*260,d*220);this.to=1;if(this.pt>2.5&&!this.r1){this.r1=1;this.say('bye',2);}
  if(this.pt>4.9&&!this.done){this.done=1;this.rt.funEnd({won:false,score:this.n,text:'So close! Try again?'});}};

 /* ---------- bumps and tickets ---------- */
 g.touch=function(){const X0=HX;for(const o of this.obs){if(o.hit!=null||o.past)continue;const K=KIND[o.k];if(o.x<X0-o.hw-10){o.past=1;continue;}if(this.safe>0||Math.abs(o.x-X0)>o.hw+(K.tall?4:0))continue;if(o.l!==2&&Math.abs(this.l-o.l)>0.5)continue;if(!K.tall&&this.y>K.h)continue;this.bump(o);break;}
  for(const q of this.tics){if(q.got||Math.abs(q.x-X0-3)>15||Math.abs(this.l-q.l)>0.62||Math.abs(this.y+30-q.h)>34)continue;q.got=1;this.n++;this.gap-=this.gap>150?3:1;const s=this.combo=(this.t-(this.ct||0)<0.5?(this.combo|0)+1:0);this.ct=this.t;Sound.tone([880,988,1109,1175,1319,1480,1568,1760][Math.min(7,s)],0.07,'triangle',0.05);
   this.fly.push({x:q.x,y:this.G+LANE[q.l]-q.h,t:0});}};
 g.bump=function(o){const K=KIND[o.k];o.hit=0;this.bumps++;this.trip=this.lv.pen+0.15;this.safe=1.35;this.trip0=this.trip;Sound.wrong();this.rt.caption&&this.rt.caption(OOPS[o.k],1.1);this.tripK=o.k;
  if(o.k==='pud'||o.k==='pud2'){for(let i=0;i<16;i++)this.bits.push({k:'drop',x:HX+rnd(-14,14),y:-2,l:this.l,vx:rnd(-90,90),vy:-rnd(60,190),g:560,t:0,d:rnd(0.4,0.8)});Sound.tone(700,0.18,'sine',0.05,180);}
  else if(o.k==='birds'){for(let i=0;i<9;i++)this.bits.push({k:'feather',x:HX+rnd(10,34),y:-rnd(30,60),l:this.l,vx:rnd(-60,30),vy:-rnd(10,40),g:30,t:0,d:rnd(0.8,1.5)});[1800,2100,1900].forEach((f,i)=>Sound.tone(f,0.08,'sine',0.03,f*1.2,i*0.09));}
  else if(o.k==='crate'){for(let i=0;i<5;i++)this.bits.push({k:'peach',x:HX+rnd(0,20),y:-14,l:this.l,vx:rnd(-40,70),vy:-rnd(60,150),g:420,t:0,d:1.2});}
  else if(o.k==='cat')Sound.tone(720,0.25,'sawtooth',0.02,1100);
  if(K.tall&&o.l!==2){this.to=1-o.l;}};

 /* walkers on the far pavement */
 g.people=function(d){if(!this.walk.length&&!this.wSeed){this.wSeed=1;for(let i=0;i<5;i++)this.walk.push(this.man(rnd(0,640)));}this.wt=(this.wt||0)-d*(0.3+this.v/260);if(this.wt<=0&&this.walk.length<9&&!/last|grab|swing/.test(this.ph)&&!(this.ph==='ride'&&this.pt<1.6)){this.wt=rnd(0.7,1.8);this.walk.push(this.man(this.W+30));}
  for(const m of this.walk){m.x-=this.v*d*kOf(8)-m.v*d;m.s+=Math.abs(m.v)*d;}this.walk=this.walk.filter(m=>m.x>-40-this.oL&&m.x<this.W+90);};
 g.man=function(x){const f=Math.random()<0.5?1:-1;return {who:pick(POOL.filter(w=>!this.walk.some(m=>m.who===w))),x,v:f*rnd(24,38),s:rnd(0,30),y:rnd(9,15)};};

 /* ---------- self-play, with the same two buttons ---------- */
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(this.lock>0)this.lock-=dt;const tap=k=>{const b=this.btn[k];if(f.busy())return;f.go([[b.x+b.w/2,b.y+b.h/2,0.04]],null,9000);this.lock=0.12;};
  if(this.ph==='grab'){if(this.pt>0.9&&!(this.lock>0))tap('jump');return;}if(!/run|corner|last/.test(this.ph)||this.lock>0||f.busy())return;
  const tta=o=>(o.x-HX-(o.k==='pud2'?0:0))/(this.V*kOf(o.l===2?91:LANE[o.l])*(1+(o.s||0))),err=o=>{if(o.e==null)o.e=Math.random()<(rt.err||0)*0.45?1:0;return o.e;};
  const near=this.obs.filter(o=>o.hit==null&&!o.past&&o.x>HX-o.hw-6).map(o=>({o,t:tta(o)})).sort((a,b)=>a.t-b.t);
  for(const {o,t} of near){if(t>0.62)break;if(err(o))continue;if(KIND[o.k].tall){if(o.l===this.to&&this.air<0){const block=near.some(q=>q.o!==o&&KIND[q.o.k].tall&&q.o.l===1-this.to&&q.t<0.32&&q.t>-0.3);if(!block){tap('step');return;}}}
   else if((o.l===2||o.l===this.to)&&t<JUMP_T[this.level]*0.5+0.03&&t>0.05&&this.air<0){tap('jump');return;}}
  /* and goes for the tickets when the way is free */
  const q=this.tics.find(q=>{const s=(q.x-HX)/this.V;return s>0.18&&s<0.5;});if(q&&q.l!==this.to&&this.air<0&&!near.some(n=>KIND[n.o.k].tall&&n.o.l===q.l&&n.t<0.95)&&!(rt.err>0.6))tap('step');};

 /* ================= the picture ================= */
 g.tile=function(){const G=this.G,H=this.H,t=canvas(4,H),out=[];LIGHT.forEach(l=>{const c=canvas(4,H),a=hex(l[2]),b=hex(l[3]);for(let y=0;y<H;y++)for(let x=0;x<4;x++){const k=clamp(y/G,0,1)*11,n=Math.floor(k+BAY[(y&3)*4+x]/16)/11,e=clamp(n,0,1);c.q.fillStyle='rgb('+a.map((v,i)=>Math.round(mix(v,b[i],e))).join(',')+')';c.q.fillRect(x,y,1,1);}out.push(c.c);});return out;};
 g.b=function(q,b,x,y,i){const im=pic(T+'bits.png');if(im)q.drawImage(im,b[0]+(i||0)*b[2],b[1],b[2],b[3],Math.round(x)+this.oL,Math.round(y),b[2],b[3]);};
 g.who=function(q,k,x,y,row,fr){const im=pic(CH+k+'-walk.png');if(im)q.drawImage(im,fr*48,row*64,48,64,Math.round(x-24)+this.oL,Math.round(y-63),48,64);};
 g.shade=function(q,x,y,w,a){q.globalAlpha=a||0.28;q.fillStyle='#1c1228';q.beginPath();q.ellipse(Math.round(x)+this.oL,Math.round(y),w,Math.max(2,w*0.17),0,0,7);q.fill();q.globalAlpha=1;};
 g.prop=function(q,k,x,y){const im=pic(A+'prop-'+k+'.png');if(im)q.drawImage(im,Math.round(x-im.naturalWidth/2)+this.oL,Math.round(y-im.naturalHeight));};

 /* the street behind: sky, far city, houses, the road; then the evening over it, then every light */
 g.street=function(li){const {q}=this.bg,lq=this.li.q,G=this.G,W=this.W,H=this.H,oL=this.oL;if(!this.sky)this.sky=this.tile();
  lq.clearRect(0,0,W,H);q.globalAlpha=1;q.globalCompositeOperation='source-over';
  /* a thing in front of a light hides it */const cut=(im,...a)=>{q.drawImage(im,...a);if(e>0){lq.globalCompositeOperation='destination-out';lq.drawImage(im,...a);lq.globalCompositeOperation='source-over';}};
  const sky=(i,a)=>{q.globalAlpha=a;q.fillStyle=q.createPattern(this.sky[i],'repeat');q.fillRect(0,0,W,H);};sky(li.i,1);if(li.k>0)sky(li.i+1,li.k);q.globalAlpha=1;
  /* thin clouds */
  for(let i=0;i<5;i++){const w=70+i*23,x=mod(i*197-this.far*0.5-this.t*2,W+260)-130,y=Math.round(this.G*(0.1+0.13*i)),cc=this.p<0.55?'#f6f7f2':'#ffd2c4';q.globalAlpha=0.55;R(q,x,y,w,3,cc);R(q,x+12,y-3,w*0.55,3,cc);R(q,x-14,y+3,w*0.7,2,cc);q.globalAlpha=1;}
  const far=pic(T+'far.png'),fy=G-192+Math.round(clamp(30-(H-291)*0.5,0,30)),e=ease((this.p-0.5)/0.35);
  if(far){const o=Math.round(mod(this.far,1024));for(let x=-o;x<W;x+=1024){q.drawImage(far,0,0,1024,172,x,fy,1024,172);if(e>0){lq.globalAlpha=e*0.85;/* the big sign of the Sun waits for her */lq.drawImage(far,0,172,1024,172,x,fy,1024,172);lq.globalAlpha=1;const s=x+158;if(this.neon<1){const fl=this.neon<=0?0:this.neon<0.6?(Math.sin(this.t*47)>0.1?0.8:0.15):1;lq.clearRect(s,fy+18,134,32);if(fl){lq.globalAlpha=fl;lq.drawImage(far,158,172+18,134,32,s,fy+18,134,32);lq.globalAlpha=1;}}if(this.neon>0.3)halo(lq,s+67,fy+34,92,(this.neon-0.3)*0.9,'#ff5a78');}}}
  const road=pic(T+'road.png'),st=pic(A+'ahfu-street.png');
  R(q,0,G-20,W,20,'#8d8a86');R(q,0,G-20,W,1,'#6d6a6e');
  /* the row of houses */
  for(const it of this.row){const x=Math.round(it.x-this.B)+oL;if(x>W+20||x+it.w<-60)continue;
   const lit=this.p>it.on;if(lit)it.fl=Math.min(1,it.fl+0.03);const fl=!lit?0:it.fl<0.55?(Math.sin(this.t*53+it.x)>0?0.9:0.15):1;
   if(it.k==='b'||it.k==='stall'){const D=DIM[it.f],im=pic(A+'bld-'+it.f+'.png'),bx=x+Math.round((it.w-D[0])/2);if(it.k==='stall'&&st){for(let i=0;i<it.w;i+=100)q.drawImage(st,0,192,Math.min(100,it.w-i),24,x+i,G-22,Math.min(100,it.w-i),24);}
     if(im){cut(im,0,it.v*D[1],D[0],D[1],bx,G+(it.k==='stall'?4:2)-D[1],D[0],D[1]);if(fl){lq.globalAlpha=fl;lq.drawImage(im,D[0],it.v*D[1],D[0],D[1],bx,G+(it.k==='stall'?4:2)-D[1],D[0],D[1]);lq.globalAlpha=1;}}}
   else if(it.k==='gap'){if(st)for(let i=0;i<it.w;i+=100)q.drawImage(st,0,192,Math.min(100,it.w-i),26,x+i,G-24,Math.min(100,it.w-i),26);
     const tr=it.tree&&pic(A+'prop-tree.png');if(tr)cut(tr,Math.round(x+it.w/2-tr.naturalWidth/2),G+2-tr.naturalHeight);
     if(it.wash){const im=pic(T+'bits.png'),y=G-122;R(q,x,y,it.w,1,'#5f5146');if(im)CLOTH.forEach((z,i)=>{const sw=Math.round(Math.sin(this.wind*2+i)*1.4);cut(im,318+z[0],324,z[1],52,x+Math.round((it.w-100)/2)+z[0]+sw,y,z[1],52);});}}
   else if(st){/* the park over its low wall */cut(st,100,252,192,70,x,G-66,192,70);}}
  /* the ground: every line of it at its own speed */
  if(road){/* one wide copy, so a line of the road is one picture */if(!this.wide||this.wide.w<W+256){this.wide=canvas(W+300,200);for(let x=0;x<W+300;x+=256)this.wide.q.drawImage(road,x,0);}const wr=this.wide.c;for(let y=0;y<H-G;y+=y<16?16:y<54?2:3){const h=y<16?16:y<54?2:3,sy=Math.min(y,197),k=kOf(y<16?0:y),o=Math.round(mod((y<16?this.B:this.D*k)-oL,256));q.drawImage(wr,o,sy,W,h,0,G+y,W,h);}}
  q.globalAlpha=0.22;R(q,0,G+2,W,5,'#1c1228');q.globalAlpha=1;
  /* lamps on the kerb of the far pavement, and the poles of the tram wire */
  const kl=kOf(14),sp=230;for(let i=Math.floor((this.D*kl-oL)/sp)-1;i*sp-this.D*kl<W+40;i++){const x=i*sp-this.D*kl;if(i%2){const im=pic(A+'prop-pole-tall.png');if(im)cut(im,Math.round(x-15)+oL,G+17-im.naturalHeight);}else{this.prop(q,'lamp',x,G+17);if(e>0)for(const d of [-15,0,15])halo(lq,x+d+oL,G-76-(d?0:10),20,0.8*e);}}
  /* a tall screen shows the near pavement: pots and benches slide by there */
  if(H-G>168){const k=kOf(150);for(let i=Math.floor((this.D*k-oL)/290)-1;i*290-this.D*k<W+60;i++){const n=mod(i,3);this.prop(q,n===1?'bench':'flowerpot',i*290-this.D*k,G+(n===1?160:154));}}
  R(q,0,G+RAIL-153,W,1,'#4c4b50');R(q,0,G+RAIL-147,W,1,'#6f7374');
  for(const m of this.walk){this.shade(q,m.x,G+m.y,11,0.22);const im=pic(CH+m.who+'-walk.png');if(im)cut(im,Math.floor(m.s/8)%4*48,(m.v>0?2:1)*64,48,64,Math.round(m.x-24)+oL,G+Math.round(m.y)-63,48,64);}
  /* the evening */
  if(this.p>0.02){q.globalCompositeOperation='multiply';q.fillStyle=li.mul;q.fillRect(0,0,W,H);q.globalCompositeOperation='source-over';}
  q.drawImage(this.li.c,0,0);if(e>0){q.globalCompositeOperation='lighter';q.globalAlpha=0.28*e;q.drawImage(this.li.c,0,0);
   /* and its broken copy on the wet road */
   for(let y=4;y<H-G-2;y+=3){const s=Math.round(G-2-y*1.25);if(s<0)break;q.globalAlpha=e*0.42*(1-y/(H-G)*0.55)*(y%9<6?1:0.5);q.drawImage(this.li.c,0,s,W,2,Math.round(Math.sin(y*0.9+this.t*3)*2),G+y,W,2);}
   q.globalAlpha=1;q.globalCompositeOperation='source-over';}};

 g.cage=function(q,x,y,sw,flap){this.b(q,flap?B.cage2:B.cage,x-13+Math.round(sw),y);};
 g.thing=function(o){const q=this.fg.q,y=this.G+(o.l===2?LANE[1]+3:LANE[o.l]),x=o.x,t=o.t,h=o.hit,sh=h!=null&&h<0.5?Math.round(Math.sin(h*50)*2*(1-h*2)):0;
  if(o.k==='pud'){this.b(q,B.pud,x-29,y-9);if(h!=null&&h<0.5)this.ring(q,x,y-2,10+h*50,1-h*2);}
  else if(o.k==='pud2'){this.b(q,B.pud2,x-56,y-39);if(h!=null&&h<0.5)this.ring(q,HX,this.G+mix(LANE[0],LANE[1],this.l)-2,10+h*50,1-h*2);}
  else if(o.k==='crate'){this.shade(q,x,y-1,20);this.b(q,B.crate,x-20+sh,y-28);}
  else if(o.k==='cat'){const j=h!=null?Math.max(0,Math.sin(Math.min(1,h*2.4)*3.14))*26:0;this.shade(q,x,y-1,9);this.b(q,B.cat,x-17,y-25-j,h!=null?1:Math.floor(t*7)%4);}
  else if(o.k==='rick'){const fr=Math.floor(t*9)%4,bob=Math.floor(t*6)%2;this.shade(q,x+6,y-1,56,0.3);this.b(q,B.ra,x-50,y-83-bob,Math.floor(t*12)%4);this.who(q,'shahfu',x-22,y,1,fr);this.b(q,B.rb,x-50,y-83-bob,Math.floor(t*12)%4);}
  else if(o.k==='birds'){const fr=Math.floor(t*5)%4,sw=Math.sin(t*4)*1.6+sh,fl=h!=null||Math.floor(t*3+x*0.01)%5===0;this.shade(q,x,y-1,13);this.shade(q,x-30,y-1,10,0.18);this.shade(q,x+30,y-1,10,0.18);this.cage(q,x+31,y-46,-sw,fl);this.who(q,o.who,x,y,1,fr);const X=Math.round(x)+this.oL,Y=y-43;R(q,X-36,Y-1,72,4,'#17100c');R(q,X-35,Y,70,2,'#c9a24a');R(q,X-35,Y,70,1,'#ecd58a');this.cage(q,x-31,y-46,sw,fl);}
  else if(o.k==='wash'){const im=pic(T+'bits.png');this.shade(q,x,y-1,54,0.18);this.b(q,B.rack,x-59,y-73);if(im)CLOTH.forEach((z,i)=>{const sw=Math.sin(this.wind*2.2+i*0.9)*1.6+(h!=null&&h<0.8?Math.sin(h*18+i)*5*(1-h):0),cx=Math.round(x-50+z[0])+this.oL;for(let r=0;r<52;r+=4)q.drawImage(im,318+z[0],324+r,z[1],4,cx+Math.round(sw*r/40),y-64+r,z[1],4);});}
  else if(o.k==='cart'){this.shade(q,x,y-1,50,0.3);this.who(q,o.who,x+58,y,1,Math.floor(t*5)%4);this.b(q,B.cart,x-50+sh,y-90);}};
 g.ring=function(q,x,y,r,a){q.globalAlpha=Math.max(0,a);q.strokeStyle='#e0e3e6';q.lineWidth=1;q.beginPath();q.ellipse(Math.round(x)+this.oL,Math.round(y),r,r*0.26,0,0,7);q.stroke();q.globalAlpha=1;};
 g.pose=function(){const ph=this.ph,t=this.t;if(ph==='start'&&this.v<30)return Math.floor(t*3)%2?'puff':'puff2';if(ph==='miss'&&this.v<60)return Math.floor(t*2.6)%2?'puff':'puff2';
  if(this.trip>0.12)return this.trip>this.trip0*0.5?'trip':'trip2';if(this.air>=0)return this.air<JUMP_T[this.level]*0.5?'up':'dn';const r=Math.floor(this.step/19)%8;if(ph==='grab'||ph==='corner'&&(this.got||this.gap<64))return r<4?'reach':'reach2';return 'r'+r;};
 g.her=function(q,k,x,y){const im=pic(T+'people.png'),b=F[k];if(im)q.drawImage(im,b[0],b[1],84,80,Math.round(x-40)+this.oL,Math.round(y-74),84,80);};
 g.man2=function(q,k,x,y){const im=pic(T+'people.png'),b=F[k];if(im)q.drawImage(im,b[0],b[1],72,76,Math.round(x-36)+this.oL,Math.round(y-74),72,76);};
 g.tram=function(q){const x=HX+this.gap,y=this.G+RAIL,bob=this.tv>30&&Math.floor((this.tramD||0)/30)%3===0?-1:0;if(x>this.W)return;q.globalAlpha=0.32;q.fillStyle='#1c1228';q.beginPath();q.ellipse(Math.round(x)+136+this.oL,Math.round(y),128,6,0,0,7);q.fill();q.globalAlpha=1;
  const near=/corner|last|grab/.test(this.ph)&&this.gap<110,t=this.t,late=this.ph==='miss';
  const con=this.ding>0&&this.ph!=='grab'?'conb':this.ph==='ride'?'conf':this.ph==='start'||late&&this.pt<2.5?'conc':'con',six=this.ph==='swing'&&this.on||this.ph==='ride'?(Math.floor(t*4)%2?'sixf':'sixf2'):near?(Math.floor(t*5)%2?'sixr':'sixr2'):late?(Math.floor(t*4)%2?'sixf':'sixf2'):Math.floor(t*2.5)%2?'six':'six2';
  this.b(q,B.tram,x,y-154+bob);const fy=y-28+bob;this.man2(q,con,x+50,fy);const got=/swing|ride/.test(this.ph)&&this.on;this.man2(q,six,x+(got?28:near?18:20),fy);
  /* the pole at the corner is in front of Little Six */
  if(!got){R(q,Math.round(x)+7+this.oL,y-93+bob,4,70,'#0e1213');R(q,Math.round(x)+8+this.oL,y-93+bob,2,69,'#e8bc42');R(q,Math.round(x)+8+this.oL,y-93+bob,1,69,'#faeb66');}
  if(got){const p=this.pt+(this.ph==='ride'?2.4:0),s=p-0.5,k=s<0.12?'s0':s<0.26?'s1':s<0.42?'s2':s<0.72?'s3':s<0.88?'s2':s<1.04?'s1':s<2.2?(Math.floor(t*5)%2?'hang':'hang2'):(this.ph==='ride'&&(this.pt<1.8||this.pt>3.2)?(Math.floor(t*4)%2?'wave':'wave2'):(Math.floor(t*4)%2?'hang':'hang2')),h=HAND[k],px=Math.round(x)+9,py=y-76+bob;
   this.her(q,k,px-h[0]+40,py-h[1]+74+(s<0.42?-1:0));R(q,px-1+this.oL,py-5,3,4,'#e8bc42');}};
 /* what stands or runs on the road, back to front, in the light of the hour, and its own lights */
 g.front=function(li){const f=this.fg,q=f.q,G=this.G,oL=this.oL,e=ease((this.p-0.5)/0.35),W=this.W;q.globalCompositeOperation='source-over';q.globalAlpha=1;q.clearRect(0,0,f.w,f.h);
  for(const o of this.obs)if(o.k==='pud'||o.k==='pud2')this.thing(o);
  this.tram(q);
  const list=this.obs.filter(o=>o.k!=='pud'&&o.k!=='pud2').map(o=>[LANE[o.l===2?1:o.l]+0.2,()=>this.thing(o)]);
  const hy=G+mix(LANE[0],LANE[1],this.l);
  if(!(/swing|ride/.test(this.ph)))list.push([mix(LANE[0],LANE[1],this.l)+(this.trip>0?1:0.1),()=>{const k=this.pose(),blink=this.safe>0&&this.trip<=0&&Math.floor(this.t*12)%2;this.shade(q,HX,hy-1,this.y>0?13-this.y*0.08:15,0.3);if(!blink)this.her(q,k,HX,hy-this.y+(this.trip>0?-Math.abs(Math.sin(this.trip*9))*4:0));
    if(this.trip>0&&this.tripK==='wash'){/* a shirt on her head */const im=pic(T+'bits.png');if(im)q.drawImage(im,319,325,23,28,HX-8+oL,Math.round(hy-70-this.y),23,28);}}]);
  else if(!this.on)list.push([1,()=>{const k=clamp(this.pt/0.5,0,1),X=mix(HX,HX+this.gap+9-21,ease(k)),y0=G+mix(LANE[0],LANE[1],this.l0),Y=mix(y0-this.y0,G+RAIL-76+47,k)-Math.sin(k*3.14)*24;this.her(q,'fly',X,Y);}]);
  this.tics.forEach(o=>list.push([LANE[o.l]+0.05,()=>{const y=G+LANE[o.l]-o.h+Math.sin(o.t*0.7)*2;q.globalAlpha=0.16;R(q,Math.round(o.x-5)+oL,G+LANE[o.l]-2,10,2,'#1c1228');q.globalAlpha=1;this.b(q,B.tic,o.x-8,y-6,Math.floor(o.t)%4);}]));
  this.bits.forEach(b=>list.push([b.l<0?1:mix(LANE[0],LANE[1],b.l)+0.5,()=>{const y=(b.l<0?G+RAIL:G+mix(LANE[0],LANE[1],b.l))+b.y,x=b.x+oL,k=b.t/b.d;if(b.k==='dust'){q.globalAlpha=0.55*(1-k);R(q,Math.round(x),Math.round(y),Math.round(b.s+k*3),Math.round(b.s+k*2),'#d9d0bd');}else if(b.k==='drop'){R(q,Math.round(x),Math.round(y),2,3,'#a9c8e4');R(q,Math.round(x),Math.round(y),1,1,'#f3f5f6');}
    else if(b.k==='feather'){q.globalAlpha=1-k*0.6;R(q,Math.round(x+Math.sin(b.t*7)*4),Math.round(y),4,2,'#faeb66');}else if(b.k==='peach'){R(q,Math.round(x)-3,Math.round(y)-6,7,6,'#0e1213');R(q,Math.round(x)-2,Math.round(y)-5,5,4,'#ea5c5b');R(q,Math.round(x)-2,Math.round(y)-5,2,2,'#f8c3cf');}
    else if(b.k==='tic'){q.globalAlpha=1-k*k;this.b(q,B.tic,b.x-8,y-6,Math.floor(b.t*9+b.d*7)%4);}else if(b.k==='spark'){q.globalAlpha=1-k;R(q,Math.round(x),Math.round(y),2,2,'#ffe9a8');}q.globalAlpha=1;}]));
  list.sort((a,b)=>a[0]-b[0]).forEach(z=>z[1]());
  if(li.wa>0){q.globalCompositeOperation='source-atop';q.globalAlpha=li.wa;q.fillStyle=li.wash;q.fillRect(0,0,f.w,f.h);q.globalAlpha=1;q.globalCompositeOperation='source-over';}
  /* lights on the road things */
  if(e>0){const x=HX+this.gap,y=G+RAIL;if(x<W){q.globalCompositeOperation='source-atop';}
   q.globalCompositeOperation='source-over';for(const o of this.obs){if(o.k==='cart'){q.globalAlpha=e;const sh=o.hit!=null&&o.hit<0.5?Math.round(Math.sin(o.hit*50)*2):0;this.b(q,B.cartlit,o.x-50+sh,G+LANE[o.l]-90);q.globalAlpha=1;halo(q,o.x+oL,G+LANE[o.l]-52,66,0.5*e,'#ff9a5a');}if(o.k==='rick')halo(q,o.x+22+oL,G+LANE[o.l]-30,22,0.9*e);}}};
 /* the lit windows of the tram go under its people */
 const tram0=g.tram;g.tram=function(q){tram0.call(this,q);const e=ease((this.p-0.5)/0.35),x=HX+this.gap,y=this.G+RAIL;if(e>0&&x<this.W){const im=pic(T+'bits.png'),bob=this.tv>30&&Math.floor((this.tramD||0)/30)%3===0?-1:0;if(im){q.globalAlpha=e;/* not over the platform, where the people stand */q.drawImage(im,B.lit[0]+68,0,196,156,Math.round(x)+68+this.oL,y-154+bob,196,156);q.globalAlpha=1;}}};

 g.draw=function(c){const rt=this.rt,V=rt.vw;if(!V)return;if(!this.bg)this.onView(V);const li=lightAt(this.p),e=ease((this.p-0.5)/0.35);this.street(li);this.front(li);const q=this.bg.q;q.globalAlpha=1;q.globalCompositeOperation='source-over';q.drawImage(this.fg.c,0,0);
  /* the glow of the tram on everything near it */
  if(e>0&&HX+this.gap<this.W){const x=HX+this.gap+this.oL,y=this.G+RAIL;halo(q,x+36,y-84,40,0.4*e);halo(q,x+36,y+4,70,0.16*e);halo(q,x+160,y+6,110,0.2*e);halo(q,x+257,y-40,26,0.9*e);halo(q,x+3,y-20,14,0.8*e,'#ff5a5a');}
    /* the camera goes close when she takes the pole, and back for the whole street */
  const p=this.ph==='swing'?this.pt:this.ph==='ride'?2.4+this.pt:0,z=this.ph==='swing'||this.ph==='ride'?1+(p<3.6?ease((p-0.1)/0.7):1-ease((p-3.6)/1.6)):1,fx=HX+this.gap+24,fy=this.G+RAIL-66;
  c.imageSmoothingEnabled=false;const X0=-V.l,W=V.W,H=V.H;
  if(z<=1.001)c.drawImage(this.bg.c,-this.oL,0);
  else{const k=(z-1),sx=mix(fx,300,k),sy=mix(fy,H*0.56,k);let ox=sx-fx*z,oy=sy-fy*z;ox=Math.min(X0,Math.max(X0+W-(W+0)*z+X0*(z-1)*-1-0,ox));oy=Math.min(0,Math.max(H-H*z,oy));c.save();c.beginPath();c.rect(X0-1,0,W+2,H+1);c.clip();c.drawImage(this.bg.c,ox-this.oL*z,oy,this.bg.w*z,this.bg.h*z);c.restore();this.zo={z,ox,oy};}
  if(z<=1.001)this.zo=null;
  const at=(x,y)=>this.zo?[x*z+this.zo.ox,y*z+this.zo.oy]:[x,y];
  /* the place to jump for */
  if(this.ph==='grab'){const [x,y]=at(HX+this.gap+9,this.G+RAIL-76);S.ring(c,x,y,13,rt.t);}
  /* what they say */
  if(this.talk&&rt.state==='play'){const k=this.talk,s=SAY[k.k][1],w=k.who;let x,y;if(w===HER){[x,y]=at(HX+this.gap-6,this.G+RAIL-108);}else if(HX+this.gap>600+V.r){x=600;y=this.G-30;}else{[x,y]=at(HX+this.gap+(w===SIX?26:50),this.G+RAIL-(w===SIX?84:98));}
   S.bubble(c,rt,{x:clamp(x+(this.ph==='grab'?60:0),40,600),y:Math.max(82+V.top,y),text:s,shown:true,min:4,max:636});}
  for(const f of this.fly){const k=ease(f.t),x=mix(f.x,26,k),y=mix(f.y,18+V.top,k)-Math.sin(k*3.14)*26,im=pic(T+'bits.png');if(im)c.drawImage(im,B.tic[0],B.tic[1],16,12,x-8,y-6,16,12);}
  if(/start|run|corner|last|grab/.test(this.ph))this.buttons(c);this.fin.draw(c);};
 g.buttons=function(c){const k=L.keysHints();for(const id of ['step','jump']){const b=this.btn[id],on=this.press[id]>0,hot=id==='jump'&&this.ph==='grab',dn=on?2:0,x=b.x,y=b.y+dn;c.globalAlpha=on||hot||this.used[id]<4?1:0.6;panel(c,x,y,b.w,b.h-dn,on||hot&&Math.sin(this.t*12)>0?'#ffe9a8':'#fdf3dc',{foot:'#d9c49a'});
   if(id==='step'){const ax=x+18,ay=y+b.h/2-1;for(const d of [-1,1])for(let r=0;r<6;r++)R(c,ax-5.5+r,ay+d*(3+r)-(d<0?1:0)+(d<0?-1:1),11-r*2,1.4,'#1f7a6c');text(c,'Step',x+35,y+b.h/2-1,16,INK);}
   else{const ax=x+17,ay=y+b.h/2+6;for(let i=0;i<=10;i++){const a=i/10;R(c,ax-10+a*17,ay-Math.sin(a*3.14)*15,2.4,2.4,'#1f7a6c');}for(let r=0;r<4;r++)R(c,ax+4+r,ay-3+r,9-r*2,1.4,'#1f7a6c');text(c,'Jump',x+33,y+b.h/2-1,16,INK);if(k){step(c,x+b.w-16,y-9,18,17,INK);step(c,x+b.w-15,y-8,16,14,P.CREAM);text(c,'E',x+b.w-7,y-1.5,13,INK,'center','J');}}
   c.globalAlpha=1;}};

 /* ---------- the top bar and the card at the end ---------- */
 g.hud=function(c,rt,runner){const y=5+rt.vw.top,v=rt.vw,im=pic(T+'bits.png');c.save();c.beginPath();c.rect(480,0,200+v.r,60+v.top);c.clip();runner(c,rt);c.restore();if(this.zo&&this.ph!=='ride')return;
  const up=this.pop>0?2:0;wood(c,6,y,74,28);if(im){c.imageSmoothingEnabled=false;c.drawImage(im,B.tic[0],B.tic[1],16,12,14,y+8-up,20,15);}text(c,String(this.n),72,y+13.5-up,20,'#fff','right','J');
  /* the way: three corners, her and the tram */
  const x=84,w=150;wood(c,x,y,w,28);const x0=x+12,x1=x+w-20,yy=y+15;R(c,x0,yy,x1-x0,3,'#3a2418');const part=i=>x0+(x1-x0)*i/3,done=clamp(this.p/0.96,0,1);R(c,x0,yy,(x1-x0)*done,3,GOLD);for(let i=1;i<=3;i++){const X=part(i);step(c,X-4,yy-3,9,9,'#0e1320');step(c,X-3,yy-2,7,7,done>=i/3-0.01?GOLD:'#8a6a4a');}
  const tx=Math.min(x1-2,x0+(x1-x0)*done+4+Math.min(18,this.gap*0.05)),hx=x0+(x1-x0)*done;R(c,tx,yy-10,16,8,'#0e1320');R(c,tx+1,yy-9,14,3,'#e5d3b7');R(c,tx+1,yy-6,14,3,'#2e6b45');R(c,tx+3,yy-2,3,2,'#0e1320');R(c,tx+10,yy-2,3,2,'#0e1320');
  step(c,hx-4,yy-9,8,8,'#0e1320');R(c,hx-2.5,yy-6,5,4,'#ecb688');};
 g.result=function(c){const rt=this.rt,r=rt.res||rt.makeResult(false),b=rt.resultButtons(),k=L.keysHints(),t=rt.t,on=Math.sin(t*4)>0.6&&rt.stateT>=0.8,im=pic(T+'bits.png'),pe=pic(T+'people.png'),far=pic(T+'far.png');
  wood(c,37,3,246,176);panel(c,42,24,236,150,'#fff4dc',{flat:1});text(c,r.text||'Good try!',160,14.5,16,'#ffe08a','center','J');
  c.save();c.beginPath();c.rect(52,32,216,58);c.clip();c.imageSmoothingEnabled=false;R(c,52,32,216,58,r.won?'#8a7cc4':'#c9b0c8');
  if(far){c.drawImage(far,60,0,360,172,56,10,180,86);if(r.won){c.globalCompositeOperation='multiply';R(c,52,32,216,58,'#9a88cc');c.globalCompositeOperation='source-over';c.drawImage(far,60,172,360,172,56,10,180,86);}}R(c,52,82,216,8,'#4a4c5e');R(c,52,84,216,1,'#aeb1c0');
  const tx=r.won?118:178+Math.min(40,rt.stateT*10);if(im){c.drawImage(im,B.tram[0],B.tram[1],264,156,tx,9,132,78);if(pe){const f=(q,x,y,w,h)=>c.drawImage(pe,q[0],q[1],q[2],q[3],x,y,w,h);f(F[Math.floor(t*4)%2?'sixf':'sixf2'],tx-4,36,36,38);if(r.won)f(F[Math.floor(t*4)%2?'wave':'wave2'],tx-20.5,34.5,42,40);else f(F[Math.floor(t*2.6)%2?'puff':'puff2'],76,46,42,40);}}
  c.restore();
  if(im)c.drawImage(im,B.tic[0],B.tic[1],16,12,107,97,24,18);text(c,String(r.points==null?this.n:r.points)+(this.n===1?' ticket':' tickets'),137,106,20,INK,'left','J');
  if(r.best!=null&&r.best>0)text(c,r.newBest&&r.won?'Your best so far!':'Best: '+r.best,160,123,11,r.newBest&&r.won?'#2f8f73':'#6b5a45','center');
  if(r.coins){P.coin(c,143,130);text(c,'+'+r.coins,158,136,16,'#8a5a32','left','J');}
  const btn=(q,s,main,sel)=>{panel(c,q.x,q.y,q.w,q.h,main?(on?'#3aa587':P.TEAL):P.CREAM,main?{lip:'#8fdcc0',foot:'#1c5c49'}:{});text(c,s,q.x+q.w/2-(main&&k?8:0),q.y+q.h/2-0.8,main?14:11,main?'#fff':INK,'center',main?'J':0);if(main&&k){step(c,q.x+q.w-20,q.y+4,12,q.h-9,INK);step(c,q.x+q.w-19,q.y+5,10,q.h-11,P.CREAM);text(c,'E',q.x+q.w-14,q.y+q.h/2-0.8,11,INK,'center','J');}if(sel){c.strokeStyle=GOLD;c.lineWidth=2;c.strokeRect(q.x-2,q.y-2,q.w+4,q.h+4);c.lineWidth=1;}};
  btn(b.again,'Again',false,k&&rt.resultSel===0);btn(b.go,'Go on',true,k&&rt.resultSel===1);};
 g.allLines=function(){return Object.keys(SAY).map(k=>SAY[k]);};
 return g;
});
})();
