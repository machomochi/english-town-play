/* EnglishTown mini-game: Tell Ah Fu the Way (June, Shanghai: a paid shift, parcels from the Sun store in Ah Fu's rickshaw).
   He can pull, but he can't read a map. She sits behind him with the map and says the way, and he does exactly what she said, right
   or wrong, through the real street: "Turn right" at the wrong place brings them to the river ("I can run, miss, but I can't swim!").
   A ride has three parts, and each is a sentence she builds from tickets and calls with the bell:
     take   at the Sun, with a new parcel: "Can you take me to the hat shop?"   (the order of a question)
     way    he trots along the street: "Turn left at the bank."                 (the map shows the star)
     door   in the right street: "It's opposite the bank."                      (opposite, next to, in front of, between)
     - A wrong sentence is the English mistake (a heart, once a question): he goes there, or he asks what she means, comes back and
       asks again. After two wrong ones he knows it himself. An empty place in the sentence costs nothing.
     - Everything she can say with the tickets has its own real place in the street (g.judge, g.spotOf).
   Levels: 1 the way is dotted on the map and the small words are ready; 2 only the star, "at" or "in", "It's" or "It"; 3 the place is
   only spoken, no star and no names on the map. The last ride is in the evening, with the neon on.
   Keys: the arrows go from ticket to ticket, E takes one. Words come by id (S.take); the tables only hold the sentences.
   Pictures: june-ahfu-ride, -street and -map (tools/draft/june/ahfu.py), June's own buildings and people, and the word cards.
   Needs minigames.js, parts.js and stage.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,INK,GOLD}=P;
const A='assets/world/june-',CH='assets/characters/char-',FU='shahfu',HER='nar',GIRL='shclerk',RIDE=A+'ahfu-ride.png',ST=A+'ahfu-street.png',MAP=A+'ahfu-map.png';
/* where each thing is on its sheet (printed by the script that makes them) */
const B={a:[0,0,120,84],b:[0,84,120,84],u:[0,168,60,84],d:[120,168,60,84],box:[240,168,20,16]};
const G={road:[0,0,256,100],roofs:[256,0,256,192],lane:[0,192,100,96],park:[100,192,256,130],river:[0,322,256,180],hat:[256,322,128,92],shoe:[384,322,128,92],cake:[0,502,128,92],tea:[128,502,128,92],house1:[256,502,128,92],house2:[384,502,128,92]};
const M={paper:[0,0,256,132],thl:[256,0,30,26],thr:[286,0,30,26],bell:[316,0,34,32],bell2:[350,0,34,32]};
/* from one street to the next, and where the wheels roll, below the foot of the houses */
const PITCH=440,RUN=68,KERB=34,NEAR=83;

/* ---------- the city: [sheet, width, height, picture on the map, the door's middle, which one on the sheet] ---------- */
const LM={bank:{t:'bank',f:'bank',w:192,h:226,card:'bank',d:96},hotel:{t:'hotel',f:'cathay',w:192,h:334,card:'hotel',d:96},post:{t:'post office',f:'gpo',w:320,h:268,card:'post-office',d:160},station:{t:'station',f:'station',w:448,h:250,card:'station',d:224}};
const GOAL={hat:{t:'hat shop',card:'hat',f:'shop',v:3,w:128,h:164,d:81,who:'shlady1'},shoe:{t:'shoe shop',card:'shoes',f:'shop',v:4,w:128,h:164,d:81,who:'shman1'},cake:{t:'cake shop',card:'cake',f:'shop',v:2,w:128,h:164,d:81,who:'shlady2'},
 tea:{t:'tea house',card:'tea',f:'old',v:1,w:128,h:152,d:80,who:'shman2'},flower:{t:'flower shop',card:'flower',f:'stall',v:2,w:96,h:104,d:48,who:'shflower',stall:1},fruit:{t:'fruit shop',card:'fruit',f:'stall',v:3,w:96,h:104,d:48,who:'shlady3',stall:1}};
const SUN={f:'sun',w:448,h:344,d:240};
/* houses that are never an answer */
const PLAIN=[['shop',0,128,164],['shop',1,128,164],['old',0,128,152],['old',2,128,152],['lane',0,128,168],['lane',1,128,168],['lane',2,128,168],['lane',3,128,168],['lane',4,128,168],['water',0,128,146]].map(q=>({f:q[0],v:q[1],w:q[2],h:q[3],d:80})),SMALL={f:'attic',v:0,w:96,h:172,d:30};
const NOODLE={f:'stall',v:0,w:96,h:104};
const PAIRS=[['bank','hotel'],['bank','post'],['bank','station'],['hotel','station']];
const PREP={opposite:'opposite',nextto:'next to',infrontof:'in front of',between:'between',behind:'behind'},DOOR=['opposite','nextto','infrontof','between'];
const STROLL=['shman1','shlady3','shboy1','shlady2','shman3','shlady1','shboy2','shman2','shboy3'];
const SAY={first:'You have the map, and I have the legs!',where:'Where to, miss?',many:'There are a hundred of those in this city! Which way?',way:'Which way now, miss?',stop:'Where do I stop?',
 again:'Sorry, miss? Say that again?',ask:'Are you asking me, or telling me?',pull:'You want to pull me? Ha! Sit down, miss!',card:'Look at your card, miss. Is that the right place?',
 river:"That's the river! I can run, miss, but I can't swim!",park:"That's the park! Nice trees, but no shops.",street:'Not this street, miss. But smell those noodles!',big:'In there? My rickshaw is too big for the door!',
 what:'Between that and what, miss?',behind:'Only a cat back here, miss!',door:'Wrong door! No problem. My legs are strong.',know:'Never mind, miss. I know this one!',
 done:'Here we are! Good legs, good map!',team:'You read, I run. We are a good team!',night:'What a ride! Look at all the lights, miss!',end:'My legs say thank you. Noodles now? I know a good place!'};
const THANKS='For me? Thank you, miss! Thank you, Ah Fu!',NOTME='For me? No, sorry!',NOTWHO=['shman3','shboy1'];
const sTake=k=>'Can you take me to the '+GOAL[k].t+'?',sWay=(d,l)=>'Turn '+d+' at the '+(l==='corner'?'corner':LM[l].t)+'.',sDoor=(w,l)=>"It's "+PREP[w]+' the '+LM[l].t+'.',sPair=p=>"It's between the "+LM[p[0]].t+' and the '+LM[p[1]].t+'.',sGirl=k=>'This is for the '+GOAL[k].t+', please.';
/* every sentence of hers that is good English: only these are said out loud */
const GOOD=new Set();Object.keys(GOAL).forEach(k=>GOOD.add(sTake(k)));Object.keys(LM).concat('corner').forEach(l=>['left','right'].forEach(d=>GOOD.add(sWay(d,l))));Object.keys(LM).forEach(l=>['opposite','nextto','infrontof'].forEach(w=>GOOD.add(sDoor(w,l))));PAIRS.forEach(p=>GOOD.add(sPair(p)));

/* the light: a hazy morning, a golden afternoon, the evening */
const TONE=[null,'#ffe6c0','#8d84c0'];
const ease=k=>k<0?0:k>1?1:k*k*(3-2*k),mix=(a,b,k)=>a+(b-a)*k,mod=(a,n)=>((a%n)+n)%n,rnd=(a,b)=>a+Math.random()*(b-a);
let HALO=null;
function halo(c,x,y,r,a){if(!HALO){HALO=document.createElement('canvas');HALO.width=HALO.height=64;const q=HALO.getContext('2d');for(let i=0;i<8;i++){q.globalAlpha=0.07+i*0.012;q.fillStyle='#ffce7a';q.beginPath();q.arc(32,32,32-i*3.7,0,7);q.fill();}}
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha=a;c.imageSmoothingEnabled=false;c.drawImage(HALO,Math.round(x-r),Math.round(y-r),r*2,r*2);c.restore();}
/* warm light from a shop on the road */
const pool=(c,x,y,r)=>{halo(c,-999,-999,1,0);c.save();c.globalCompositeOperation='lighter';c.globalAlpha=0.5;c.imageSmoothingEnabled=false;c.drawImage(HALO,Math.round(x-r),Math.round(y-r*0.3),r*2,Math.round(r*0.6));c.restore();};
const mbit=(c,k,x,y)=>{const im=pic(MAP),b=M[k];if(im)c.drawImage(im,b[0],b[1],b[2],b[3],Math.round(x),Math.round(y),b[2],b[3]);};
/* a long line in two rows, cut near its middle */
const rowsOf=s=>{if(s.length<31)return [s];const m=s.length/2;let b=-1;for(let i=0;i<s.length;i++)if(s[i]===' '&&(b<0||Math.abs(i-m)<Math.abs(b-m)))b=i;return [s.slice(0,b),s.slice(b+1)];};

MiniGames.titles.ahfu='Tell Ah Fu the Way';
MiniGames.register('ahfu',function(){
 const g={view:{minH:288},cfg:{warm:2,rush:6},rulebook:true,controls:'tap',outro:true,voice:FU,clock:[0,26,24,20],minWords:3,maxWords:6,title:'TELL AH FU THE WAY',capX:380,
  card:{host:'Ah Fu',face:'assets/characters/face-shahfu.png',goal:'Read the map, then tell Ah Fu the way.'}};
 g.makeWords=function(list,ctx,opts){const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1)),use=['take','corner','opposite','nextto','infrontof','between'];this.cfg={warm:2,rush:6};
  const got=S.take(list,ctx,{only:w=>use.indexOf(w.id)>=0,n:6,month:6});use.forEach(id=>{if(!got.some(w=>w.id===id)){const w=Object.assign({},S.word(id)||{id,t:PREP[id]||id});w.isNew=false;w.draw=S.hearIcon;got.push(w);}});return got;};
 g.W=function(id){return this.rt.words.find(w=>w.id===id)||this.rt.words[0];};
 g.init=function(rt){this.rt=rt;
  /* the round is made of rides, not of single words: two to watch, then nine sentences (the words are filled in ride by ride) */
  const demo=rt.dir.q.some(x=>x.demo),q=[],w=rt.words[0];if(demo)for(let i=0;i<2;i++)q.push({word:w,phase:'show',pic:true,text:true,demo:true});
  for(let i=0;i<2;i++)q.push({word:w,phase:'warm',pic:false,text:true,slow:true});for(let i=0;i<6;i++)q.push({word:w,phase:'rush',pic:false,text:false});rt.dir.q=q;
  S.preload([RIDE,ST,MAP].concat(['sun','bank','cathay','gpo','station','shop','old','lane','water','attic','stall'].map(k=>A+'bld-'+k+'.png'),['tram','taxi','taxi-l','lamp','tree','tree-1','gate','flowerpot','sampan','junk'].map(k=>A+'prop-'+k+'.png'),
   [FU,GIRL].concat(STROLL,'shflower').map(k=>CH+k+'-walk.png'),Object.keys(LM).map(k=>S.card(LM[k].card)),Object.keys(GOAL).map(k=>S.card(GOAL[k].card)),[S.card('house')]));
  this.fin=new S.Finger(this);this.stages=[];this.rides=0;this.bag=[];this.lastG='';this.tiles=[];this.ty=0;this.cam={x:0,y:0};this.sel={};this.seq=[];this.talk=null;this.her=null;this.iris=null;this.puffs=[];this.ph='start';this.w=0.2;this.then=null;this.path=null;this.ding=0;this.end=0;this.act=0;this.parcel=1;this.tc={};this.last4=[];
  this.onView(rt.vw);this.newRide(demo?['way','door']:['take','way','door'],demo);this.snap();};

 /* ---------- where things are on the screen ---------- */
 g.onView=function(v){const H=this.H=Math.round(v.H-v.bot),ex=this.ex=Math.max(0,H-288),e=Math.min(44,Math.round(ex*0.3));this.TT=H-104-e;this.th=29+Math.round(e*0.22);this.tg=4+Math.round(e*0.1);
  this.bT=this.TT-RUN-6;this.bG=Math.round(Math.max(168,H*0.56));this.mx=380;this.my=H-Math.min(132+Math.round(e*0.3),H-150);this.bell={x:332,y:this.TT-1,w:42,h:38};if(this.tiles&&this.tiles.length)this.layTiles();};
 g.sx=function(x){return x-this.cam.x;};g.sy=function(y){return y-this.cam.y;};
 /* where the camera wants to be: the whole street while they ride, higher when the tickets are out */
 g.aim=function(){const k=this.rk,up=this.mode==='think',d=this.ride.dir,y=this.onLane?k.y-RUN:this.cr*PITCH;return [k.x-(up?(d>0?150:290):(d>0?230:410))+(this.look||0),y-(up?this.bT:this.bG)+(!up&&!this.onLane&&this.rows[this.cr].kind==='river'?64+this.ex*0.2:0)];};
 g.snap=function(){const a=this.aim();this.cam.x=a[0];this.cam.y=a[1];};

 /* ---------- the streets: houses are put down as they are needed ---------- */
 g.row=function(i,x,kind){const w=this.rows[i]={i,kind:kind||'street',n:{a:x,b:x,l:[]},s:{a:x,b:x,l:[]},men:[],no:0};for(let k=0;k<8;k++)w.men.push({who:STROLL[(k*4+i*3+9)%9],x:x+rnd(-420,420),d:k%2?1:-1,v:rnd(16,34),low:k>5});return w;};
 g.put=function(sd,it,dir){if(dir>0){it.x=sd.b;sd.b+=it.w;}else{sd.a-=it.w;it.x=sd.a;}sd.l.push(it);return it;};
 g.plain=function(sd,d){const by=sd?sd.l.filter(q=>q.k==='bld'&&(d>0?q.x>sd.b-520:q.x<sd.a+520)):[],t=PLAIN.filter(p=>!by.some(q=>q.f===p.f&&q.v===p.v)&&!this.last4.some(q=>q.f===p.f&&q.v===p.v)),p=pick(t);this.last4=this.last4.concat(p).slice(-2);return Object.assign({k:'bld'},p);};
 g.house=function(w){return {k:'near',id:Math.random()<0.5?'house1':'house2',w:w||128};};
 g.fill=function(rw,a,b){for(const [e,d] of [[b,1],[a,-1]]){while(d>0?rw.n.b<e:rw.n.a>e)this.put(rw.n,this.plain(rw.n,d),d);while(d>0?rw.s.b<e:rw.s.a>e)this.put(rw.s,this.house(),d);}};
 /* both sides of a street end at the same place, so the next piece starts level */
 g.level_=function(rw,d){const n=rw.n,s=rw.s;let q=d>0?n.b-s.b:s.a-n.a;while(q<0){this.put(n,this.plain(n,d),d);q=d>0?n.b-s.b:s.a-n.a;}if(q>0)this.put(s,this.house(q),d);};
 g.bld=o=>Object.assign({k:'bld'},o);
 /* the two corners of this ride. The side streets go up to the next street and down to the one below; one of them is wrong */
 g.corners=function(){const r=this.ride,d=r.dir,rw=this.rows[0],i0=this.cr;if(r.cs)return;this.level_(rw,d);r.cs=[];
  r.lanes.forEach((l,i)=>{if(i){this.put(rw.n,this.plain(rw.n,d),d);this.put(rw.s,this.house(),d);}const b=l==='corner'?Object.assign({k:'bld'},PLAIN[4]):this.bld(LM[l]);this.put(rw.n,b,d);this.put(rw.s,this.house(b.w),d);
   const gp=this.put(rw.n,{k:'gap',w:100},d);this.put(rw.s,{k:'gap',w:100},d);r.cs.push({x:gp.x+50,l});});
  const lo=Math.min(r.cs[0].x,r.cs[1].x)-50,wd=Math.abs(r.cs[0].x-r.cs[1].x)-100,up=this.row(i0-1,lo,r.up?'street':'park'),dn=this.row(i0+1,lo,r.up?'river':'street');this.rows[i0-1]=up;this.rows[i0+1]=dn;
  this.put(up.s,{k:'gap',w:100},1);this.put(up.s,this.house(wd),1);this.put(up.s,{k:'gap',w:100},1);
  this.put(dn.n,{k:'gap',w:100},1);let q=wd;while(q>0){const b=q%128?Object.assign({k:'bld'},SMALL):this.plain(dn.n,1);this.put(dn.n,b,1);q-=b.w;}this.put(dn.n,{k:'gap',w:100},1);
  this.lanes=r.cs.map(q=>q.x);this.fill(rw,this.cam.x-500,this.cam.x+1100);};
 /* the block with the right door in it. N: the far side, S: our side of the road, right across from it */
 g.block=function(){const r=this.ride,d=r.dir,rw=this.rows[this.cr];if(r.spots)return;this.level_(rw,d);const gate=()=>{const q=this.put(rw.n,{k:'gate',w:112},d);this.put(rw.s,this.house(112),d);return q.x+56;};
  r.gate=gate();r.spots=r.N.map((n,i)=>{const b=LM[n]?this.bld(LM[n]):n==='G'?this.bld(GOAL[r.goal]):this.plain(rw.n,d),it=this.put(rw.n,b,d),s=r.S[i]==='G'?r.goal:r.deco[i]||(i%2?'house1':'house2'),lo=this.put(rw.s,{k:'near',id:s,w:b.w},d);return {n:it,s:lo,x:it.x+(it.d||80),sx:lo.x+lo.w/2};});
  gate();if(r.word==='infrontof'){const p=r.spots[r.N.indexOf(r.t)],q=GOAL[r.goal];r.stall={x:p.n.x+p.n.w/2-d*Math.min(70,p.n.w/2-52),g:q};}
  this.fill(rw,this.cam.x-500,this.cam.x+1300);};

 /* ---------- a ride ---------- */
 g.newRide=function(stages,demo){const lv=this.level,n=this.rides++;this.stages=stages.slice();if(!this.bag.length)this.bag=shuffle(DOOR.slice());
  if(demo){const i=this.bag.indexOf('opposite');this.bag.splice(i,1);this.bag.push('opposite');}
  const word=this.bag.pop(),gs=Object.keys(GOAL).filter(k=>!!GOAL[k].stall===(word==='infrontof')&&k!==this.lastG),goal=this.lastG=pick(gs),pr=word==='between'?shuffle(pick(PAIRS)):shuffle(Object.keys(LM)).slice(0,2),rest=shuffle(Object.keys(LM).filter(k=>pr.indexOf(k)<0)),t=word==='between'?null:pick(pr);
  const left=this.rt.dir.q.filter(x=>!x.demo).length+(this.rt.dir.finale?0:1)-stages.length;
  const r=this.ride={n,demo:!!demo,word,goal,P:pr[0],Q:pr[1],t,lanes:[!demo&&Math.random()<0.4?'corner':rest[0],rest[1]],li:demo?0:n%2?1:pick([0,1]),up:demo?true:this.lastUp==null?Math.random()<0.5:!this.lastUp,dir:lv===1||demo?1:n%2?1:-1};this.lastUp=r.up;
  r.side=(r.dir>0)===r.up?'left':'right';const f='-';
  r.N=word==='between'?[r.P,'G',r.Q]:word==='nextto'?(t===r.P?[r.P,'G',f,r.Q]:[r.P,f,'G',r.Q]):[r.P,f,r.Q];r.S=r.N.map(k=>word==='opposite'&&k===t?'G':f);/* the other shops on our side of the road, on her map and in the street */
  const more=shuffle(['hat','shoe','cake','tea'].filter(k=>k!==goal));r.deco=r.N.map((k,i)=>(i+n)%2===0&&r.S[i]!=='G'?more.pop():null);
  this.tone=demo?0:left<=0?2:n>1||lv===3&&n>0?1:0;this.tc={};this.rows={};this.lanes=[];this.cars=[];this.carT=1.5;this.cr=0;this.onLane=false;this.puffs=[];this.parcel=1;this.man=null;
  const rw=this.rows[0]=this.row(0,-224);this.put(rw.n,this.bld(SUN),1);this.put(rw.s,this.house(192),1);this.put(rw.s,this.house(),1);this.put(rw.s,this.house(),1);
  const at=stages[0]==='take';this.rk={x:at?16-r.dir*20:r.dir*(420+n*40),y:at?KERB+8:RUN,f:r.dir>0?'r':'l',go:0,d:0};this.girl=at?{x:16+r.dir*44}:null;if(!at)rw.men.forEach(m=>m.x+=this.rk.x);
  this.mode='ride';this.fill(rw,this.rk.x-900,this.rk.x+1100);};
 /* what comes next: the next sentence of this ride, a new ride, or the end */
 g.next=function(){const rt=this.rt,q=rt.dir.q;this.talk=null;this.her=null;
  if(!this.stages.length){const left=q.length+(rt.dir.finale?0:1);if(!left||rt.ending){this.finish();return;}
   this.iris={t:0,mid:()=>{this.newRide(left>=3?['take','way','door']:left===2?['way','door']:['door']);this.snap();},done:()=>this.next()};this.ph='iris';return;}
  const st=this.stage=this.stages.shift(),r=this.ride,w=this.W(st==='take'?'take':st==='way'?'corner':r.word);if(q.length)q[0].word=w;
  const t=rt.nextTurn();if(!t){this.finish();return;}t.word=w;this.tries=0;this.help=0;this.sel={};this.seq=[];this.keep=null;this.setTiles();
  const say=(st==='take'?[[GIRL,sGirl(r.goal)],[FU,SAY.where]]:st==='way'?[[FU,r.demo?SAY.first:SAY.way]]:[[FU,SAY.stop]]);t.said=null;this.line=say;this.stay=st==='take';this.ask=st==='take'?SAY.where:st==='way'?SAY.way:SAY.stop;
  this.talk={s:say[say.length-1][1],girl:st==='take'?say[0][1]:null,gt:1.6};S.speak(rt,say,t.slow||rt.dir.slow);this.think();};
 g.think=function(){this.mode='think';this.ph='think';this.act=0;this.plan=null;this.rk.go=0;};

 /* ---------- the tickets ---------- */
 g.setTiles=function(){const r=this.ride,lv=this.level,st=this.stage,T=[],add=(id,s,k,row)=>T.push({id,s,k,row}),L1=lv===1||r.demo;
  if(st==='take'){const o=pick(Object.keys(GOAL).filter(k=>k!==r.goal&&!GOAL[k].stall===!GOAL[r.goal].stall||k!==r.goal&&lv===1));this.other=r.o2=o;const top=L1?[['can','Can'],['you','you'],['take','take me']]:[['can','can'],['you','you'],['take','take'],['me','me'],['go','go']];
   shuffle(top).forEach(q=>add(q[0],q[1],'w',0));shuffle([r.goal,o]).forEach(k=>add('to-'+k,'to the '+GOAL[k].t+'?','w',1));this.ans=(L1?['can','you','take']:['can','you','take','me']).concat('to-'+r.goal);this.kinds=null;}
  else if(st==='way'){const nm=l=>'the '+(l==='corner'?'corner':LM[l].t);['left','right'].forEach(k=>add(k,'Turn '+k,'dir',0));
   if(L1)r.lanes.forEach((l,i)=>add('l'+i,'at '+nm(l)+'.','lm',1));else{shuffle(['at','in']).forEach(k=>add(k,k,'at',0));r.lanes.forEach((l,i)=>add('l'+i,nm(l)+'.','lm',1));}
   this.kinds=L1?['dir','lm']:['dir','at','lm'];this.ans=(L1?[r.side]:[r.side,'at']).concat('l'+r.li);}
  else{const off=r.word==='nextto'?['between']:r.word==='between'?['nextto']:[],all=['opposite','nextto','infrontof','between','behind'].filter(k=>off.indexOf(k)<0&&k!==r.word&&(k!=='between'||!L1&&PAIRS.some(p=>p.indexOf(r.P)>=0&&p.indexOf(r.Q)>=0))),
    ps=shuffle([r.word].concat(shuffle(all).slice(0,L1?2:3)));ps.forEach(k=>add(k,PREP[k],'pre',0));const both=ps.indexOf('between')>=0,s=(k,e)=>'the '+LM[k].t+e;if(!L1)shuffle(["It's",'It']).forEach(k=>add(k,k,'it',1));
   const ones=both?[r.t||pick([r.P,r.Q])]:[r.P,r.Q];ones.forEach(k=>add(k,s(k,'.'),'lm',1));if(both)add('both',s(r.P,'')+' and '+s(r.Q,'.'),'lm',1);
   this.kinds=L1?['pre','lm']:['it','pre','lm'];this.ans=(L1?[]:["It's"]).concat(r.word,r.word==='between'?'both':r.t);}
  this.tiles=T;this.layTiles();};
 g.layTiles=function(){const c=this.rt.c,X0=7,W=354;if(!c)return;for(const z of [16,15,14]){let ok=true;for(const row of [0,1]){const T=this.tiles.filter(q=>q.row===row),pad=z===16?20:z===15?16:12;let w=0;T.forEach(q=>{q.z=z;q.w=Math.max(34,textW(c,q.s,z)+pad);w+=q.w;});const gap=Math.min(12,(W-w)/Math.max(1,T.length-1));if(T.length>1&&gap<4)ok=false;
    let x=X0+Math.max(0,(W-w-gap*(T.length-1))/2);T.forEach(q=>{q.x=Math.round(x);q.y=this.TT+37+this.tg+row*(this.th+this.tg);q.h=this.th;x+=q.w+Math.max(3,gap);});}if(ok)break;}};
 g.live=function(){const t=this.rt.turn;return this.ph==='think'&&this.ty>0.8&&!!t&&!t.done&&!t.timeUp&&!(this.rt.lockT>0);};
 g.placed=function(q){return this.kinds?this.sel[q.k]===q:this.seq.indexOf(q)>=0;};
 g.words=function(){return this.kinds?this.kinds.map(k=>this.sel[k]||null):this.ans.map((a,i)=>this.seq[i]||null).concat(this.seq.slice(this.ans.length));};
 g.full=function(){return this.words().every(q=>q);};
 g.tap=function(q){if(this.kinds)this.sel[q.k]=this.sel[q.k]===q?null:q;else{const i=this.seq.indexOf(q);if(i>=0)this.seq.splice(i,1);else if(this.seq.length<this.ans.length)this.seq.push(q);else{Sound.pop();return;}}
  if(this.placed(q))Sound.pick();else Sound.pop();q.t=0.18;};
 g.sentence=function(){const s=this.words().filter(Boolean).map(q=>q.s).join(' '),t=this.stage==='door'&&this.kinds.indexOf('it')<0?"It's "+s:s;let u=t[0].toUpperCase()+t.slice(1);if(this.stage==='take'){u=u.replace(/\?/g,'')+'?';}return u;};
 g.ring_=function(){if(!this.live())return;if(!this.full()){this.empty=0.6;Sound.pop();return;}this.ding=0.4;Sound.tone(1568,0.22,'triangle',0.07);Sound.tone(2093,0.3,'triangle',0.05,null,0.12);this.call();};

 /* ---------- what he does with it ---------- */
 g.judge=function(){const r=this.ride,ids=this.words().map(q=>q.id),ok=ids.join()===this.ans.join();if(ok)return {ok};
  if(this.stage==='take'){const j=ids.join(' ');if(/^you can/.test(j))return {say:'ask'};if(/me.*take.*you|^you take me|take you/.test(j)&&ids.indexOf('me')>=0&&ids.indexOf('me')<ids.indexOf('you'))return {say:'pull'};if(this.other&&ids[ids.length-1]==='to-'+this.other&&ids.slice(0,-1).join()===this.ans.slice(0,-1).join())return {say:'card'};return {say:'again'};}
  if(this.stage==='way'){const s=this.sel,i=+s.lm.id[1];if(s.at&&s.at.id==='in')return r.lanes[i]==='corner'?{say:'again'}:{in:i,say:'big'};return {side:s.dir.id,lane:i};}
  const s=this.sel;if(s.it&&s.it.id==='It')return {say:'again'};if(s.pre.id==='between'&&s.lm.id!=='both')return {say:'what'};if(s.pre.id!=='between'&&s.lm.id==='both')return {say:'again'};return {spot:[s.pre.id,s.lm.id]};};
 g.right=function(){const r=this.ride;return this.stage==='take'?{ok:1}:this.stage==='way'?{side:r.side,lane:r.li}:{spot:[r.word,r.word==='between'?'both':r.t]};};
 g.call=function(){const rt=this.rt,s=this.sentence(),j=this.judge(),t=rt.turn;this.keep=t.clock?t.clock.t:null;this.her={s};this.talk=null;this.wide=0;
  const p=[this.sx(this.rk.x),this.TT-60];if(j.ok){rt.fxRight(p[0],p[1]);if(t.special)rt.fxHearts(p[0],p[1]-8);rt.endTurn();this.go(this.right(),s,true);return;}
  rt.fxWrong(p[0],p[1]);if(!t.missed){rt.markMiss();if(this.stage==='door')this.bag.push(this.ride.word);}this.tries++;if(rt.failed){this.ph='over';this.mode='ride';return;}this.go(j,s,false);};
 /* he does exactly what she said. o: {say} he only asks; {in} up to a door that is too small; {side, lane}; {spot} */
 g.go=function(o,s,ok){const rt=this.rt,r=this.ride,k=this.rk,slow=rt.dir.slow,mine=GOOD.has(s)?[[HER,s]]:[];this.ph='talk';this.from=[k.x,k.y,this.cr];const back=(key,wait)=>()=>{this.tell(key,()=>this.comeBack(),wait);};
  if(o.ok){S.speak(rt,mine.concat([[FU,SAY.many]]),slow);this.talk={s:SAY.many,late:1.5};this.w=0.7;this.wait(()=>{this.her=null;this.girl=null;this.next();});k.go=0;return;}
  if(o.say&&o.in==null){S.speak(rt,mine.concat([[FU,SAY[o.say]]]),slow);this.talk={s:SAY[o.say]};this.w=1.1;this.wait(()=>this.retry());return;}
  S.speak(rt,mine,slow);this.mode='ride';const v=ok?430:470,base=this.cr*PITCH;
  if(this.stage==='way'){this.corners();const c=r.cs[o.in!=null?o.in:o.lane];if(o.in!=null){const it=this.rows[this.cr].n.l.find(q=>q.f===LM[r.lanes[o.in]].f&&Math.abs(q.x+q.w/2-c.x)<q.w/2+60);this.run([[it.x+it.d,base+RUN],[it.x+it.d,base+24]],v,back('big'));return;}
   const up=(r.dir>0)===(o.side==='left'),to=this.cr+(up?-1:1),pts=[[c.x,base+RUN],[c.x,to*PITCH+RUN,'lane',to]],good=up===r.up&&o.lane===r.li;
   if(good){pts.push([c.x+r.dir*90,to*PITCH+RUN]);this.run(pts,v,()=>{this.her=null;this.next();});return;}
   if(up===r.up){pts.push([c.x+r.dir*110,to*PITCH+RUN]);r.noodle={x:c.x+r.dir*214,row:to};}else pts.push([c.x,to*PITCH+(up?26:NEAR)]);this.run(pts,v,back(up!==r.up?(up?'park':'river'):'street',0.8));return;}
  this.block();const q=this.spotOf(o.spot[0],o.spot[1]),b2=base;if(ok){this.run([[q.x,b2+RUN],[q.x,b2+q.y]],v,()=>this.arrive(q));return;}
  if(q.behind){this.run([[r.gate,b2+RUN],[r.gate,b2-60],[q.x,b2-60]],v,back('behind',0.6));return;}
  this.run([[q.x,b2+RUN],[q.x,b2+q.y]],v,()=>{const who=NOTWHO[this.tries%2];this.man={who,x:q.x+r.dir*74,y:q.y<60?b2+13:b2+98,no:1,t:0};this.talk={s:NOTME,man:1};S.speak(rt,[[who,NOTME]]);this.w=0.7;this.wait(()=>this.tell('door',()=>{this.comeBack();}));});};
 /* the door a preposition leads to */
 g.spotOf=function(w,l){const r=this.ride,sp=r.spots,i=l==='both'?1:r.N.indexOf(l),q=sp[i];if(w==='behind')return {behind:1,x:q.x};if(w==='opposite')return {x:q.sx,y:NEAR};
  if(w==='infrontof')return r.stall&&l===r.t?{x:r.stall.x,y:KERB+6}:{x:q.x,y:KERB};if(w==='between')return {x:sp[1].x,y:KERB};const n=i===0?1:i-1;return {x:sp[n].x,y:KERB};};
 /* waits for the voice, and at least long enough to read the bubble */
 g.wait=function(f){this.ph='talk';this.then=f;this.read=this.talk?0.5+this.talk.s.length*0.035:0;};
 g.tell=function(key,f,w){this.talk={s:SAY[key]||key};S.speak(this.rt,[[FU,SAY[key]||key]]);this.w=w==null?0.7:w;this.wait(f);};
 /* rides along the points: [x, y, 'lane' (a side street), the street it ends in] */
 g.run=function(pts,v,f){this.path=pts;this.hist=[[this.rk.x,this.rk.y,null,this.cr]];this.pv=v*(0.85+0.15*this.rt.speed());this.ph='run';this.then=f;};
 g.comeBack=function(){this.talk=null;this.her=null;this.man=null;const pts=(this.hist||[]).slice(0,-1).reverse();this.run(pts,760,()=>{const k=this.rk;k.x=this.from[0];k.y=this.from[1];k.f=this.ride.dir>0?'r':'l';this.retry();});this.home=true;};
 g.retry=function(){const t=this.rt.turn,cl=t&&t.clock;if(this.tries>2){this.know();return;}if(cl)cl.t=Math.max(this.keep||0,cl.max*0.6);this.her=null;
  /* the good tickets stay, the wrong ones go back */
  if(this.kinds)this.kinds.forEach((k,i)=>{if(this.sel[k]&&this.sel[k].id!==this.ans[i])this.sel[k]=null;});else{let i=0;while(i<this.seq.length&&this.seq[i].id===this.ans[i])i++;this.seq.length=i;}
  if(this.tries>1)this.help=1;this.talk={s:this.ask};this.stay=true;S.speak(this.rt,[[FU,this.ask]]);this.think();};
 /* he knows it himself: time is up, or she tried three times. The right sentence is said and shown, then he goes there */
 g.know=function(){const rt=this.rt,s=this.stage==='take'?sTake(this.ride.goal):this.stage==='way'?sWay(this.ride.side,this.ride.lanes[this.ride.li]):this.ride.word==='between'?sPairOf(this.ride):sDoor(this.ride.word,this.ride.t);
  if(rt.turn&&!rt.turn.done)rt.endTurn(rt.turn);this.her=null;this.talk={s:SAY.know};S.speak(rt,[[FU,SAY.know]]);this.w=0.5;this.mode='ride';this.wait(()=>{this.her={s};this.talk=null;this.go(this.right(),s,true);});};
 const sPairOf=r=>{const p=PAIRS.find(q=>q.indexOf(r.P)>=0&&q.indexOf(r.Q)>=0);return "It's between the "+LM[r.P].t+' and the '+LM[r.Q].t+'.';};
 g.onTimeUp=function(turn){this.rt.endTurn(turn);this.know();};
 /* the right door: somebody is waiting for the parcel */
 g.arrive=function(q){const rt=this.rt,r=this.ride,w=GOAL[r.goal].who,b=this.cr*PITCH,low=q.y>60;this.her=null;this.man={who:w,x:q.x+r.dir*74,y:low?b+98:b+14,yes:1,t:0};this.parcel=0;this.fly={t:0,x0:this.rk.x,y0:this.rk.y-44,x1:this.man.x,y1:this.man.y-26};
  P.bell&&P.bell();rt.fxHearts&&rt.fxHearts(this.sx(this.man.x),this.sy(this.man.y)-70);this.talk={s:THANKS,man:1};const last=this.tone===2,ln=last?'night':r.n%2?'done':'team';S.speak(rt,[[w,THANKS]]);this.w=0.6;this.wait(()=>{this.tell(ln,()=>this.next(),0.5);});};
 g.finish=function(){if(this.end)return;this.end=0.01;this.ph='talk';this.mode='ride';this.her=null;this.talk={s:SAY.end};S.speak(this.rt,[[FU,SAY.end]]);const d=this.ride.dir,b=this.cr*PITCH;this.w=1.2;this.rt.fxHearts(this.sx(this.rk.x),this.sy(this.rk.y)-90);
  this.wait(()=>{this.rt.endRound();this.man=null;this.run([[this.rk.x+d*30,b+RUN],[this.rk.x+d*900,b+RUN]],300,()=>{});});};
 g.begin=function(){this.ph='talk';this.w=0.3;this.wait(()=>this.next());};

 /* ---------- help ---------- */
 g.onHear=function(){const rt=this.rt;if(this.ph==='think'&&this.line)S.speak(rt,this.stage==='take'?this.line:[[FU,this.ask]],rt.dir.slow);};
 /* a hint: the right tickets shine one after the other, and the way is dotted on the map */
 g.onHint=function(){const t=this.rt.turn;if(this.ph!=='think'||!t||t.done||t.hint)return;this.rt.hint();this.help=1;this.onHear();};
 g.nextTile=function(){const w=this.words();for(let i=0;i<this.ans.length;i++)if(!w[i]||w[i].id!==this.ans[i])return this.tiles.find(q=>q.id===this.ans[i]);return null;};

 /* ---------- her finger ---------- */
 g.onDown=function(x,y){if(this.stage==='take'&&P.inBox(this.tag(),x,y,2)&&this.ph==='think'){this.onHear();return true;}if(!this.live())return false;const b=this.bell;if(P.inBox(b,x,y,6)){this.ring_();return true;}
  let best=null,bd=9;for(const q of this.tiles){const d=Math.max(q.x-x,x-q.x-q.w,q.y-y,y-q.y-q.h,0);if(d<bd){bd=d;best=q;}}if(!best)return false;this.tap(best);return true;};
 g.onMove=g.onUp=function(){};
 g.targets=function(){return this.live()?this.tiles.map(q=>({id:q.id,x:q.x,y:q.y,w:q.w,h:q.h})).concat([Object.assign({id:'bell'},this.bell)]):[];};
 g.pick=function(id){if(id==='bell'){this.ring_();return;}const q=this.tiles.find(k=>k.id===id);if(q&&this.live())this.tap(q);};
 /* ---------- time ---------- */
 g.update=function(dt){const rt=this.rt,k=this.rk,t=rt.turn,cl=t&&t.clock,r=this.ride;
  this.ty=mix(this.ty,this.mode==='think'?1:0,Math.min(1,dt*7));if(this.ding>0)this.ding-=dt;if(this.empty>0)this.empty-=dt;this.tiles.forEach(q=>{if(q.t>0)q.t-=dt;});
  if(cl&&!t.done&&this.ph!=='think'&&this.keep!=null)cl.t=this.keep;
  if(this.talk&&this.talk.late>0)this.talk.late-=dt;if(this.talk&&this.talk.gt>0)this.talk.gt-=dt;if(this.man)this.man.t+=dt;if(this.fly){this.fly.t+=dt*1.9;if(this.fly.t>=1){this.fly=null;if(this.man)this.man.got=1;Sound.coin&&Sound.pop();}}
  /* he trots while she thinks: the houses go by, faster as the round goes on */
  if(this.ph==='think'&&this.stage!=='take'&&!this.stay)this.trot(r.dir,(46+34*rt.progress())*(rt.dir.slow?0.8:1),dt);
  if(this.ph==='run')this.ride_(dt);
  if(this.ph==='talk'){if(this.read>0)this.read-=dt;if(!(rt.talkT>0)&&!(this.read>0)){this.w-=dt;if(this.w<=0&&this.then){const f=this.then;this.then=null;f();}}}
  if(this.ph==='iris'){const i=this.iris;i.t+=dt*1.7;if(i.t>=1&&i.mid){i.mid();i.mid=null;}if(i.t>=2){this.iris=null;this.ph='talk';this.w=0.05;this.read=0;this.then=i.done;}}
  const a=this.aim(),s=Math.min(1,dt*(this.ph==='run'?7:4.5));this.cam.x+=(a[0]-this.cam.x)*s;this.cam.y+=(a[1]-this.cam.y)*s;
  const V=rt.vw;for(const i of [this.cr-1,this.cr,this.cr+1]){const rw=this.rows[i];if(rw)this.fill(rw,this.cam.x-V.l-70,this.cam.x+640+V.r+70);}
  this.street(dt);this.puffs=this.puffs.filter(p=>(p.t+=dt)<0.5);this.auto(dt);this.fin.step(dt);};
 g.trot=function(d,v,dt){const k=this.rk,b=this.cr*PITCH+RUN;k.x+=d*v*dt;k.d+=v*dt;k.f=d>0?'r':'l';k.go=v;k.y+=Math.max(-40*dt,Math.min(40*dt,b-k.y));};
 /* along the points; a tram that is passing goes first */
 g.ride_=function(dt){const k=this.rk,p=this.path[0];if(!p){this.done_();return;}
  const to=p[3]!=null?p[3]:this.cr,dx=p[0]-k.x,dy=p[1]-k.y,far=Math.hypot(dx,dy),rel=k.y-this.cr*PITCH;
  if(Math.abs(dy)>4&&dy<0&&rel>RUN-6&&rel<RUN+20&&!this.home&&this.cars.some(q=>Math.abs(q.x-k.x)<q.w/2+56)){k.go=0;k.hold=(k.hold||0)+dt;if(k.hold>0.2&&!k.rang){k.rang=1;P.bell&&P.bell();}return;}
  k.rang=0;k.hold=0;this.onLane=to!==this.cr;const sp=Math.min(this.pv,90+far*5,this.path.length>1?9999:120+far*4),m=Math.min(far,sp*dt);if(far>0){k.x+=dx/far*m;k.y+=dy/far*m;}k.d+=m;k.go=sp;
  if(far>1)k.f=Math.abs(dx)>Math.abs(dy)?(dx>0?'r':'l'):(Math.abs(dy)<60&&!this.onLane?(this.ride.dir>0?'r':'l'):dy<0?'u':'d');
  if(sp>250&&Math.random()<dt*16)this.puffs.push({x:k.x-(k.f==='r'?34:k.f==='l'?-34:rnd(-14,14)),y:k.y-2,t:0});
  if(far-m<0.5){k.x=p[0];k.y=p[1];if(to!==this.cr){this.cr=to;this.cars=[];this.carT=2.5;}this.onLane=false;this.hist.push([p[0],p[1],null,this.cr]);this.path.shift();if(!this.path.length)this.done_();}};
 g.done_=function(){this.rk.go=0;this.home=false;const f=this.then;this.then=null;this.ph='talk';this.w=0;if(this.rk.y%PITCH!==RUN)this.rk.f=this.ride.dir>0?'r':'l';f&&f();};
 /* the people on the pavement, the trams and the taxis */
 g.street=function(dt){const V=this.rt.vw,cx=this.cam.x+320,half=V.W/2+90,ride=this.rk,base=this.cr*PITCH;
  for(const i in this.rows){if(Math.abs(i-this.cr)>1)continue;for(const m of this.rows[i].men){m.x+=m.d*m.v*dt;m.s=(m.s||0)+m.v*dt;if(m.x<cx-half-30)m.x=cx+half;else if(m.x>cx+half+30)m.x=cx-half;}}
  this.carT-=dt;if(this.carT<=0&&!this.onLane){this.carT=rnd(5,9)/(1+this.rt.progress()*0.7);const d=Math.random()<0.5?1:-1,tram=Math.random()<0.55;if(!this.cars.length)this.cars.push({k:tram?'tram':d>0?'taxi':'taxi-l',w:tram?236:136,h:tram?156:88,x:cx-d*(half+130),d,v:tram?105:150});}
  for(const q of this.cars){const near=(ride.x-q.x)*q.d,stop=Math.abs(ride.y-base-40)<24&&near>0&&near<q.w/2+110;q.v0=stop?Math.max(0,(q.v0==null?q.v:q.v0)-420*dt):Math.min(q.v,(q.v0==null?q.v:q.v0)+160*dt);q.x+=q.d*q.v0*dt;q.s=(q.s||0)+q.v0*dt;}
  this.cars=this.cars.filter(q=>Math.abs(q.x-cx)<half+260);};
 /* the example and the checks: one finger that takes the tickets and rings the bell */
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(f.busy()||rt.talkT>0||!this.live())return;
  if(!this.plan){let p=this.ans.slice();if(rt.auto&&rt.err&&!rt.turn.demo&&Math.random()<rt.err){const n=p.length;if(!this.kinds){if(Math.random()<0.5)[p[0],p[1]]=[p[1],p[0]];else p[n-1]='to-'+this.other;}else{const i=Math.floor(Math.random()*n),k=this.kinds[i],o=this.tiles.filter(q=>q.k===k&&q.id!==p[i]);if(o.length)p[i]=pick(o).id;}}this.plan=p;}
  this.act+=dt;if(this.act<(rt.turn.demo?0.35:0.22))return;this.act=0;const sp=rt.turn.demo?620:760,to=b=>f.go([[b.x+b.w/2,b.y+b.h/2,0.1]],null,sp);
  if(!this.kinds){const i=this.seq.findIndex((q,j)=>q.id!==this.plan[j]);if(i>=0){to(this.seq[this.seq.length-1]);return;}}
  for(const id of this.plan){const q=this.tiles.find(k=>k.id===id);if(q&&!this.placed(q)){to(q);return;}}
  to(this.bell);};

 /* ---------- the picture: the street ---------- */
 /* a picture in the light of this ride */
 g.tp=function(src){const im=pic(src),n=this.tone===2&&(src===RIDE||src.indexOf(CH)===0)?'#c4b6de':TONE[this.tone];if(!im||!n)return im;let cv=this.tc[src];if(cv)return cv;cv=document.createElement('canvas');cv.width=im.naturalWidth;cv.height=im.naturalHeight;const q=cv.getContext('2d');q.drawImage(im,0,0);q.globalCompositeOperation='multiply';q.fillStyle=n;q.fillRect(0,0,cv.width,cv.height);q.globalCompositeOperation='destination-in';q.drawImage(im,0,0);return this.tc[src]=cv;};
 g.housePic=function(it){const src=A+'bld-'+it.f+'.png',im=pic(src),v=it.v|0,key=src+v;if(!im)return null;let cv=this.tc[key];if(cv)return cv;cv=document.createElement('canvas');cv.width=it.w;cv.height=it.h;const q=cv.getContext('2d'),put=n=>q.drawImage(im,n*it.w,v*it.h,it.w,it.h,0,0,it.w,it.h);put(0);
  const n=TONE[this.tone];if(n){q.globalCompositeOperation='multiply';q.fillStyle=n;q.fillRect(0,0,it.w,it.h);q.globalCompositeOperation='destination-in';put(0);q.globalCompositeOperation='source-over';if(this.tone===2){put(1);q.globalCompositeOperation='lighter';q.globalAlpha=0.55;put(2);q.globalAlpha=1;}}
  const cl={station:[224,66,20],gpo:[270,82,17]}[it.f];if(cl){q.globalCompositeOperation='source-over';const go=(a,len,w)=>{q.fillStyle='#2b161b';for(let i=-2;i<=len;i++)q.fillRect(Math.round(cl[0]+Math.sin(a)*i-w/2),Math.round(cl[1]-Math.cos(a)*i-w/2),w,w);};const h=[10.2,3.4,7.5][this.tone];go(h/12*6.2832,cl[2]*0.5,2);go(h%1*6.2832,cl[2]*0.78,2);}
  return this.tc[key]=cv;};
 g.prop=function(c,k,x,y,flip){const im=this.tp(A+'prop-'+k+'.png');if(!im)return;const w=im.width,h=im.height;if(flip){c.save();c.translate(Math.round(x),0);c.scale(-1,1);c.drawImage(im,Math.round(-w/2),Math.round(y-h));c.restore();}else c.drawImage(im,Math.round(x-w/2),Math.round(y-h));};
 g.man_=function(c,who,x,y,row,fr){const im=this.tp(CH+who+'-walk.png');c.globalAlpha=0.26;c.fillStyle='#241030';c.beginPath();c.ellipse(Math.round(x),Math.round(y)-1,12,3.4,0,0,7);c.fill();c.globalAlpha=1;if(im)c.drawImage(im,fr*48,row*64,48,64,Math.round(x-24),Math.round(y-63),48,64);};
 g.bit=function(c,src,b,x,y,i){const im=this.tp(src);if(im)c.drawImage(im,b[0]+(i||0)*b[2],b[1],b[2],b[3],Math.round(x),Math.round(y),b[2],b[3]);};
 /* a strip of ground from left to right */
 g.strip=function(c,k,x0,x1,y,h0,h){const im=this.tp(ST),b=G[k];if(!im)return;const sy=h0||0,sh=h||b[3]-sy;for(let i=Math.floor(x0/b[2]);i*b[2]<x1;i++)c.drawImage(im,b[0],b[1]+sy,b[2],sh,Math.round(i*b[2]-this.camx),Math.round(y-this.camy),b[2],sh);};
 g.world=function(c){const V=this.rt.vw,H=Math.ceil(V.H)+1,cx=this.camx=Math.round(this.cam.x),cy=this.camy=Math.round(this.cam.y),xa=cx-Math.ceil(V.l)-1,xb=cx+640+Math.ceil(V.r)+1,ya=cy,yb=cy+H,on=(x,w)=>x+w>xa&&x<xb,list=[],eve=this.tone===2,t=this.rt.t;
  c.imageSmoothingEnabled=false;for(let j=Math.floor((ya-4)/192);j*192+4<yb;j++)this.strip(c,'roofs',xa,xb,j*192+4);
  const near=Object.keys(this.rows).map(Number).filter(i=>i*PITCH-360<yb&&i*PITCH+330>ya);
  for(const i of near){const rw=this.rows[i],b=i*PITCH,park=rw.kind==='park',river=rw.kind==='river';
   if(park){for(let y=b-128-118*3;y<b-128;y+=118)this.strip(c,'park',xa,xb,y,0,60);this.strip(c,'park',xa,xb,b-128-118,0,118);this.strip(c,'park',xa,xb,b-130);}
   this.strip(c,'road',xa,xb,b);if(river){this.strip(c,'river',xa,xb,b+99);for(let y=b+279;y<yb;y+=150)this.strip(c,'river',xa,xb,y,26,150);}
   c.globalAlpha=0.24;if(!park)R(c,xa-cx,b+2-cy,xb-xa,4,'#1c1228');c.globalAlpha=1;}
  /* the side streets */
  const im=this.tp(ST),ln=(x,y0,y1)=>{if(!im||!on(x-50,100))return;const b=G.lane;for(let y=y0;y<y1;y+=96){const h=Math.min(96,y1-y);c.drawImage(im,b[0],b[1],100,h,Math.round(x-50-cx),Math.round(y-cy),100,h);}};
  for(const x of this.lanes){for(let i=-1;i<1;i++)if(this.rows[i]&&this.rows[i+1])ln(x,i*PITCH+84,(i+1)*PITCH+17);}
  for(const i of near){const rw=this.rows[i],b=i*PITCH,park=rw.kind==='park',river=rw.kind==='river';
   if(!park)rw.n.l.forEach((it,n)=>{if(!on(it.x-20,it.w+40))return;if(it.k==='bld'){list.push([b,()=>{const p=this.housePic(it);if(p)c.drawImage(p,Math.round(it.x-cx),b+2-it.h-cy);if(eve&&it.f!=='lane'&&it.f!=='attic')pool(c,it.x+(it.d||80)-cx,b+30-cy,Math.min(110,it.w*0.55));}]);if(it.f==='lane'&&n%2===0||it.f==='attic'||LM[it.f]&&it.f!=='station')list.push([b+14,()=>{this.prop(c,'lamp',it.x+4-cx,b+15-cy);if(eve)for(const d of [-15,0,15])halo(c,it.x+4+d-cx,b-78-cy-(d?0:10),20,0.8);}]);else if(it.f==='lane')list.push([b+10,()=>this.prop(c,'flowerpot',it.x+it.w-14-cx,b+12-cy)]);}
    else if(it.k==='gate'){ln(it.x+56,b-150,b+17);list.push([b+1,()=>this.prop(c,'gate',it.x+56-cx,b+4-cy)]);}});
   else for(let x=Math.floor(xa/150)*150;x<xb+80;x+=150)list.push([b-30,()=>{this.prop(c,mod(x/150,2)?'tree':'tree-1',x+40-cx,b-32-cy);}],[b-90,()=>this.prop(c,'tree',x+112-cx,b-88-cy)]);
   if(river){for(let x=Math.floor(xa/300)*300;x<xb+200;x+=300){const bob=Math.round(Math.sin(t*1.2+x)*1.4);if(this.lanes[0]==null||Math.abs(x+80-this.lanes[0]-260)>170)list.push([b+200,()=>this.prop(c,'sampan',x+80-cx,b+182+bob-cy)]);}if(this.lanes[0]!=null)list.push([b+260,()=>this.prop(c,'junk',this.lanes[0]+260-cx,b+330+Math.round(Math.sin(t)*1.6)-cy)]);
    for(let x=Math.floor(xa/64)*64;x<xb;x+=64)list.push([b+104,()=>{R(c,x-cx,b+80-cy,4,24,'#17100c');R(c,x+1-cx,b+81-cy,2,22,'#3a4557');R(c,x-cx,b+84-cy,64,3,'#17100c');R(c,x-cx,b+85-cy,64,1,'#6f7374');R(c,x-cx,b+92-cy,64,2,'#17100c');}]);}
   else rw.s.l.forEach(it=>{if(it.k!=='near'||!on(it.x,it.w))return;const shop=GOAL[it.id]&&it.w>=128,mid=Math.round((it.w-128)/2);list.push([b+100,()=>{if(!im)return;const h=G[it.id==='house2'?'house2':'house1'];c.save();c.beginPath();c.rect(it.x-cx,b+60-cy,it.w,120);c.clip();for(let x=0;x<it.w;x+=128)c.drawImage(im,h[0],h[1],128,92,Math.round(it.x+x-cx),b+62-cy,128,92);c.restore();
     if(shop){const q=G[it.id];c.drawImage(im,q[0],q[1],128,92,Math.round(it.x+mid-cx),b+76-cy,128,92);if(eve){const day=pic(ST);if(day)c.drawImage(day,q[0]+20,q[1]+2,88,22,Math.round(it.x+mid+20-cx),b+78-cy,88,22);halo(c,it.x+it.w/2-cx,b+90-cy,60,0.45);}}}]);});
   rw.men.forEach(m=>{if(on(m.x-30,60)&&!(m.low&&(this.ty>0.5||this.talk&&Math.abs(m.x-this.rk.x)<150)))list.push([m.low?b+98:b+12,()=>this.man_(c,m.who,m.x-cx,(m.low?b+98:b+12)-cy,m.d>0?2:1,Math.floor(m.s/8||0)%4)]);});}
  const r=this.ride,b=this.cr*PITCH;
  if(r.stall)list.push([b+15,()=>{const s=r.stall,p=this.housePic(s.g);c.globalAlpha=0.3;R(c,s.x-46-cx,b+12-cy,96,6,'#1c1228');c.globalAlpha=1;if(p)c.drawImage(p,Math.round(s.x-48-cx),b+16-s.g.h-cy);}]);
  if(r.noodle){const q=r.noodle,nb=q.row*PITCH;list.push([nb+15.5,()=>{const p=this.housePic(NOODLE);c.globalAlpha=0.3;R(c,q.x-46-cx,nb+13-cy,96,6,'#1c1228');c.globalAlpha=1;if(p)c.drawImage(p,Math.round(q.x-48-cx),nb+17-104-cy);
   for(let i=0;i<6;i++){const e=(t*0.4+i/6)%1,w=4+e*9;c.globalAlpha=0.6*(1-e);step(c,Math.round(q.x-16+Math.sin(e*5+i)*5-w/2-cx),Math.round(nb-36-e*50-cy),w,w*0.8,'#f6efe2');}c.globalAlpha=1;}]);}
  if(this.girl)list.push([12,()=>this.man_(c,GIRL,this.girl.x-cx,14-cy,0,0)]);
  if(this.man)list.push([this.man.y+0.5,()=>{const m=this.man,hop=m.yes?Math.abs(Math.sin(m.t*7))*Math.max(0,3-m.t)*2:0;this.man_(c,m.who,m.x-cx,m.y-hop-cy,m.no&&m.t<1.1?[1,2][Math.floor(m.t*5)%2]:0,0);if(m.got)this.bit(c,RIDE,B.box,m.x-10-cx,m.y-32-hop-cy);}]);
  for(const q of this.cars)list.push([b+47,()=>{const p=this.tp(A+'prop-'+q.k+'.png');if(!p)return;const x=Math.round(q.x-q.w/2-cx),y=b+48-q.h-cy+(q.v0>20&&Math.floor(q.s/22)%2?-1:0);c.globalAlpha=0.3;R(c,x+8,b+43-cy,q.w-16,6,'#1c1228');c.globalAlpha=1;c.drawImage(p,x,y);if(eve){if(q.k==='tram'){c.globalAlpha=0.6;for(let i=0;i<7;i++)R(c,x+42+i*22,y+62,18,16,'#ffcf74');c.globalAlpha=1;halo(c,x+118,y+74,80,0.35);}halo(c,x+(q.d>0?q.w-6:6),b+18-cy,24,0.9);}}]);
  const k=this.rk;list.push([k.y+0.2,()=>this.rick(c,k.x-cx,k.y-cy)]);
  list.sort((p,q)=>p[0]-q[0]).forEach(q=>q[1]());
  for(const p of this.puffs){const e=p.t/0.5,s=3+e*6;c.globalAlpha=0.5*(1-e);step(c,Math.round(p.x-s/2-cx),Math.round(p.y-s/2-e*8-cy),Math.max(4,s),Math.max(4,s),'#e2d7c3');c.globalAlpha=1;}
  if(this.fly){const f=this.fly,e=ease(f.t);this.bit(c,RIDE,B.box,mix(f.x0,f.x1,e)-10-cx,mix(f.y0,f.y1,e)-Math.sin(e*3.14)*26-cy);}};
 /* the rickshaw with both of them, x, y: the road under its wheels */
 g.rick=function(c,x,y){const k=this.rk,run=k.go>6,fr=run?Math.floor(k.d/9)%4:0,wh=Math.floor(k.d/3)%4,bob=run&&Math.floor(k.d/14)%2?-1:0,s=(q,X,Y,i)=>this.bit(c,RIDE,q,X,Y,i),eve=this.tone===2;x=Math.round(x);y=Math.round(y);
  c.globalAlpha=0.3;c.fillStyle='#1c1228';c.beginPath();c.ellipse(x,y-1,k.f==='r'||k.f==='l'?54:26,k.f==='r'||k.f==='l'?5:7,0,0,7);c.fill();c.globalAlpha=1;
  if(k.f==='r'||k.f==='l'){const m=k.f==='r'?-1:1;c.save();c.translate(x,0);c.scale(m,1);s(B.a,-60,y-82+bob,wh);if(this.parcel)s(B.box,-3,y-50+bob);c.restore();
    /* he is at the shafts; a glad jump when they are there */
    const j=this.man&&this.man.yes?Math.abs(Math.sin(this.man.t*6))*Math.max(0,2.2-this.man.t)*3:0;this.man_(c,FU,x-m*32,y-j,k.f==='r'?2:1,fr);c.save();c.translate(x,0);c.scale(m,1);s(B.b,-60,y-82+bob,wh);c.restore();if(eve)halo(c,x+m*-1*-8,y-26,26,0.9);}
  else if(k.f==='u'){this.man_(c,FU,x,y-42,3,fr);for(const d of [-1,1]){R(c,x+d*15-2,y-60,4,30,'#17100c');R(c,x+d*15-1,y-59,2,28,'#b06a34');}s(B.u,x-30,y-82+bob,Math.floor(k.d/6)%2);}
  else{s(B.d,x-30,y-82+bob,Math.floor(k.d/6)%2);for(const d of [-1,1]){R(c,x+d*13-2,y-10,4,18,'#17100c');R(c,x+d*13-1,y-9,2,16,'#b06a34');}this.man_(c,FU,x,y+26,0,fr);}};

 /* ---------- her map ---------- */
 const STAR=['....#....','....#....','...###...','#########','.#######.','..#####..','..#####..','.##...##.','.#.....#.'];
 const star=(c,x,y,t)=>{const z=2,b=Math.round(Math.abs(Math.sin(t*4))*2);x=Math.round(x-9);y=Math.round(y-9-b);for(const [a,q] of [[-1,0],[1,0],[0,-1],[0,1]])P.map(c,STAR,x+a*z,y+q*z,z,INK);P.map(c,STAR,x,y,z,'#f0463c');R(c,x+8,y+4,2,4,'#ffb0a0');};
 const MR='#fffaf0',ML='#a07a52',MB='#e6d2a6';
 const hroad=(c,x,y,w)=>{R(c,x,y-7,w,14,ML);R(c,x,y-5.5,w,11,MR);for(let i=4;i<w-4;i+=12)R(c,x+i,y-0.5,6,1,'#dcc8a0');},vroad=(c,x,y,h)=>{R(c,x-7,y,14,h,ML);R(c,x-5.5,y,11,h,MR);};
 const icon=(c,card,x,y,s,a)=>{c.globalAlpha=a==null?1:a;S.cover(c,S.card(card),Math.round(x-s/2),Math.round(y-s),s,s);c.globalAlpha=1;};
 /* the little red arrow that is them */
 const here=(c,x,y,d,t)=>{const b=Math.round(Math.sin(t*5));x=Math.round(x)+b*d;R(c,x-8,y-6,16,12,INK);R(c,x-7,y-5,14,10,'#d8483f');for(let i=0;i<7;i++){R(c,x+d*(8+i)-(d<0?1:0),y-7+i,1.5,14-2*i,INK);if(i<5)R(c,x+d*(8+i)-(d<0?1:0),y-5+i,1.5,10-2*i,'#d8483f');}R(c,x-5,y-4,8,2,'#f5938a');};
 g.map=function(c,x0,y0){const r=this.ride,lv=this.level,t=this.rt.t,d=r.dir,W=244,e=this.H-this.my-132,mx=u=>x0+(d>0?u:W-u),names=lv<3||r.demo||this.help||this.rt.dir.slow,dots=lv===1||r.demo||this.help,cl=this.rt.turn&&this.rt.turn.clock,prog=cl?1-Math.max(0,cl.t/cl.max):0.3;y0+=Math.round(Math.max(0,e)/2);
  const label=(s,x,y,al)=>{const w=textW(c,s,14);x=al==='r'?x-w:al==='c'?x-w/2:x;x=Math.max(x0+8,Math.min(x0+W-1-w,x));R(c,Math.round(x)-2,y-8,w+4,16,'#f3e6c8');text(c,s,Math.round(x),y,14,INK);};
  if(this.stage!=='door'){const go=r.up?24:101,st=r.up?80:47,L_=[88,188];R(c,x0+3,y0+Math.min(go,st)+7,W-6,Math.abs(go-st)-14,MB);
   for(const u of L_)vroad(c,mx(u),y0+2,114);hroad(c,x0,y0+st,W);hroad(c,x0,y0+go,W);for(const u of L_){R(c,mx(u)-5.5,y0+st-7,11,14,MR);R(c,mx(u)-5.5,y0+go-7,11,14,MR);}
   /* the park above or the river below: where a wrong turn goes */
   if(r.up){R(c,x0+1,y0+107,W-2,11,'#8fb0c0');for(let i=6;i<W-10;i+=22)R(c,x0+i,y0+112,9,1,'#d8e8ee');}else for(let i=8;i<W-6;i+=20){step(c,x0+i-5,y0+1,12,8,'#6d9a5a');step(c,x0+i-3,y0+1,6,4,'#98bf76');}
   r.lanes.forEach((l,i)=>{const u=L_[i]-28;if(l==='corner')icon(c,'house',mx(u),y0+st-7,28,0.55);else icon(c,LM[l].card,mx(u),y0+st-6,r.up?38:34);if(names&&l!=='corner'){const s=LM[l].t,nx=mx(L_[i]-9);label(s,nx,y0+st+15,d>0?'r':'l');}});
   const gu=L_[r.li]+30,gy=y0+go+(r.up?-13:-14);if(dots){const f=26+prog*10,P_=[[f,st],[L_[r.li],st],[L_[r.li],go],[gu,go]];for(let i=0;i<3;i++){const [ax,ay]=P_[i],[bx,by]=P_[i+1],n=Math.max(1,Math.round(Math.hypot(bx-ax,by-ay)/7));for(let j=0;j<n;j++){const k=j/n;R(c,mx(mix(ax,bx,k))-1.5,y0+mix(ay,by,k)-1.5,3,3,'#d8483f');}}}
   if(lv<3||r.demo||this.help)star(c,mx(gu),gy+3,t);else{icon(c,GOAL[r.goal].card,mx(gu+4),y0+go-(r.up?5:8),24);const o=r.o2||(r.o2=pick(Object.keys(GOAL).filter(k=>k!==r.goal&&!GOAL[k].stall===!GOAL[r.goal].stall)));icon(c,GOAL[o].card,mx(L_[1-r.li]+30),y0+go-(r.up?5:8),24);}
   here(c,mx(18+(this.stage==='way'?prog*20:0)),y0+st,d,t);return;}
  /* the street with the door in it */
  const n=r.N.length,pw=(W-34)/n,ry=y0+62,ux=i=>20+pw*(i+0.5);vroad(c,mx(9),y0+4,52);vroad(c,mx(W-7),y0+4,52);hroad(c,x0,ry,W);
  R(c,x0+20,y0+17,W-40,38,MB);R(c,x0+3,y0+71,W-6,37,MB);
  r.N.forEach((q,i)=>{const x=mx(ux(i));if(LM[q]){icon(c,LM[q].card,x,y0+54,36);if(names)label(LM[q].t,x,y0+9,'c');}else if(q==='G'){if(lv===3&&!r.demo&&!this.help)icon(c,GOAL[r.goal].card,x,y0+53,32);else icon(c,'house',x,y0+54,34,0.6);}else icon(c,'house',x,y0+54,34,0.6);
   const s=r.S[i];if(s==='G'&&lv===3&&!r.demo&&!this.help)icon(c,GOAL[r.goal].card,x,y0+106,32);else if(lv===3&&!r.demo&&!this.help&&r.deco[i])icon(c,GOAL[r.deco[i]].card,x,y0+106,30,0.9);else icon(c,'house',x,y0+106,32,0.6);});
  const gi=r.word==='infrontof'?r.N.indexOf(r.t):Math.max(r.N.indexOf('G'),r.S.indexOf('G')),gx=mx(ux(gi)),gy=y0+(r.S[gi]==='G'?86:r.word==='infrontof'?54:36);
  if(lv<3||r.demo||this.help)star(c,gx,gy,t);else if(r.word==='infrontof')icon(c,GOAL[r.goal].card,gx+14,y0+64,24);
  here(c,mx(14+prog*10),ry+1,d,t);};

 /* ---------- the picture ---------- */
 g.draw=function(c,t){const rt=this.rt,V=rt.vw,turn=rt.turn;this.world(c);const kx=Math.round(this.rk.x-this.camx),ky=Math.round(this.rk.y-this.camy),d=this.ride.dir,think=this.mode==='think';
  if(this.tone===2){c.globalAlpha=0.1;R(c,-Math.ceil(V.l),0,Math.ceil(V.W)+1,Math.ceil(V.H)+1,'#ff9a5a');c.globalAlpha=1;}
  /* what she called, over her head, all the way there */
  const rel=this.rk.y-this.cr*PITCH,far=!think&&!this.onLane&&rel<75&&rel>0&&this.ph!=='run'&&this.stage!=='take',talks=this.talk&&!(this.talk.late>0);
  if(this.her&&!this.iris)this.bub(c,this.her.s,kx-d*4,talks&&!far&&!this.talk.man?ky-(rowsOf(this.talk.s).length>1?117:101):ky-94,false,true);
  if(this.talk&&!(this.talk.late>0)&&!this.iris){const T_=this.talk,wr=think?rt.written(turn)||this.tries>0:true;
   if(T_.man&&this.man)this.bub(c,T_.s,this.man.x-this.camx,this.man.y-this.camy+(far?8:-70),true,true,null,far);
   else{const face=this.rk.f,hx=kx+(face==='r'?34:face==='l'?-34:0),hy=far?ky+(rel>50?-3:10):face==='u'?ky-110:face==='d'?ky-40:ky-68;const first=T_.girl&&this.girl&&(rt.talkT>1.7||T_.gt>0);if(first)this.bub(c,T_.girl,this.girl.x-this.camx,14-this.camy-66,true,this.level<3||this.tries>0);
    if(!first)this.bub(c,T_.s,hx,hy,true,wr,think?S.left(rt):null,far);}}
  if(this.ty>0.02)this.tray(c,t);
  if(this.iris){const i=this.iris,e=i.t<1?1-ease(i.t):ease(i.t-1),r=e*620;c.fillStyle='#17080e';c.beginPath();c.rect(-V.l-2,-2,V.W+6,V.H+6);c.arc(kx,ky-34,Math.max(0.1,r),0,6.2832,true);c.fill('evenodd');}
  this.fin.draw(c);};
 /* a speech bubble over somebody: one row or two, the tail down to them */
 g.bub=function(c,s,x,y,sp,shown,p,under){const rt=this.rt,ls=shown?rowsOf(s):[],hasF=p!=null,tw=ls.length?Math.max(...ls.map(q=>textW(c,q,14))):0,w=16+tw+(hasF?20:0)+(sp?(tw?17:13):0),h=ls.length>1?42:26,V=rt.vw;let bx=Math.round(Math.max(4,Math.min(636-w,x-w/2))),by=Math.round(under?y+6:Math.max(42+V.top,y-h));
  rt.bubbles[shown?'text':'listen']=(rt.bubbles[shown?'text':'listen']|0)+1;if(this.mode==='think'&&bx+w>this.mx-4&&by+h>this.my-58)by=Math.min(by,Math.max(42+V.top,this.my-60-h));
  panel(c,bx,by,w,h,'#ffffff');const tx=Math.max(bx+10,Math.min(bx+w-10,Math.round(x)));for(let i=0;i<6;i++){const u=under;R(c,tx-6+i,u?by+0.8-i:by+h-2+i,12-2*i,1.2,INK);if(i<5)R(c,tx-4.5+i,u?by+2-i:by+h-3+i,9-2*i,1.4,u?'#ffffff':'#e9dcc4');}
  let q=bx+8;if(hasF){P.face(c,q+P.faceX(p,rt.t),by+h/2-8,p,15/13);q+=20;}ls.forEach((l,i)=>text(c,l,q,by+(ls.length>1?13+i*16:12.5),14,INK));if(sp)P.speaker(c,bx+w-17,by+7,rt.speaking>0,rt.t);};
 /* the front of her seat: red lacquer and brass, the tickets, the bell, the map in her hands */
 g.tray=function(c,t){const rt=this.rt,V=rt.vw,dy=Math.round((1-this.ty)*(this.H-this.my+70)),l=-Math.ceil(V.l)-1,W=Math.ceil(V.W)+3,T=this.TT+20+dy,H=Math.ceil(V.H)+1;c.save();
  c.globalAlpha=0.35;R(c,l,T-3,W,4,'#1a0c05');c.globalAlpha=1;R(c,l,T,W,H-T+90,'#17080e');R(c,l,T+1.5,W,3,'#e8bc42');R(c,l,T+4.5,W,1.5,'#835217');R(c,l,T+6,W,H-T+90,'#7a1c1f');R(c,l,T+6,W,3,'#a8322f');
  c.globalAlpha=0.16;for(let x=Math.floor(l/26)*26;x<l+W;x+=26){R(c,x,T+9,1.5,H,'#17080e');}c.globalAlpha=1;for(let x=Math.floor(l/52)*52+13;x<l+W;x+=52){step(c,x-2,T+9,5,5,'#835217');step(c,x-2,T+9,4,4,'#f1d060');}
  /* what she is going to say: a speech bubble from her seat */
  const sx=6,sw=322,sy=this.TT+dy,k=this.rk,hx=Math.max(24,Math.min(300,Math.round(k.x-this.camx-this.ride.dir*4)));if(this.tiles.length){panel(c,sx,sy,sw,31,'#ffffff');for(let i=0;i<7;i++){R(c,hx-7+i,sy+1-i,14-2*i,1.3,INK);if(i<6)R(c,hx-5.5+i,sy+2.2-i,11-2*i,1.4,'#fff');}
   const ws=this.words(),pre=this.stage==='door'&&this.kinds.indexOf('it')<0?"It's":'',lens=z=>ws.reduce((a,q)=>a+(q?textW(c,q.s,z):34)+z*0.42,pre?textW(c,pre,z)+z*0.42:0);let z=16;while(z>12&&lens(z)>sw-22)z--;z=Math.max(14,z);let x=sx+Math.max(9,(sw-lens(z))/2);if(pre){text(c,pre,x,sy+14.5,z,'#8f8375');x+=textW(c,pre,z)+z*0.42;}
   const nx=ws.findIndex(q=>!q);ws.forEach((q,i)=>{if(q){const s0=i||pre?q.s:q.s[0].toUpperCase()+q.s.slice(1);text(c,s0,x,sy+14.5,z,this.help&&q.id===this.ans[i]?'#2f7d58':INK);x+=textW(c,s0,z)+z*0.42;}else{const bad=this.empty>0&&Math.floor(t*14)%2;R(c,Math.round(x),sy+21,32,2.5,bad?'#e0483f':i===nx?'#d99a1c':'#cbb894');x+=34+z*0.42;}});}
  /* the bell */
  const b=this.bell,full=this.full()&&this.live(),by=b.y+dy+(this.ding>0?Math.round(Math.sin(t*50)):0);panel(c,b.x,b.y+dy,b.w,b.h,full?'#fff0b8':'#cdb48c',full?{foot:'#d99a1c'}:{});if(full){c.globalAlpha=0.5+0.5*Math.sin(t*7);c.strokeStyle=GOLD;c.lineWidth=2.5;c.strokeRect(b.x-2,b.y+dy-2,b.w+4,b.h+4);c.globalAlpha=1;c.lineWidth=1;}
  c.globalAlpha=full||this.ding>0?1:0.55;mbit(c,this.ding>0.25?'bell2':'bell',b.x+4,by+2);c.globalAlpha=1;
  /* the tickets */
  const want=this.help&&this.live()?this.nextTile():null;for(const q of this.tiles){const on=this.placed(q),y=q.y+dy+(q.t>0?2:0);if(on){c.globalAlpha=0.35;step(c,q.x,y+2,q.w,q.h,'#17080e');c.globalAlpha=0.5;}
   if(q===want){c.globalAlpha=0.55+0.45*Math.sin(t*8);step(c,q.x-4,y-4,q.w+8,q.h+8,GOLD);c.globalAlpha=1;}
   panel(c,q.x,y,q.w,q.h,on?'#dcc8a0':'#fff4dc',{foot:on?'#c4a878':'#e2a08f',flat:on});c.globalAlpha*=0.9;for(let i=5;i<q.h-7;i+=5){R(c,q.x+4,y+i,1.5,2,'#d9b48c');R(c,q.x+q.w-5.5,y+i,1.5,2,'#d9b48c');}c.globalAlpha=on?0.55:1;text(c,q.s,q.x+q.w/2,y+q.h/2-1,q.z,INK,'center');c.globalAlpha=1;}
  /* the map she holds */
  const mx=this.mx,my=this.my+dy,im=pic(MAP),mh=this.H-this.my;c.globalAlpha=0.35;R(c,mx+5,my+7,256,mh+4,'#17080e');c.globalAlpha=1;if(im){const p=M.paper;c.drawImage(im,p[0],p[1],256,100,mx,my,256,100);for(let y=100;y<mh+8;y+=24)c.drawImage(im,p[0],p[1]+100,256,24,mx,my+y,256,24);}
  if(this.stage)this.map(c,mx+6,my+8);mbit(c,'thl',mx-17,my+mh-42);mbit(c,'thr',mx+243,my+mh-42);
  this.label(c,t,dy);c.restore();};
 /* the card on the parcel: the picture and the name; at level 3 only a voice */
 g.label=function(c,t,dy){const b=this.tag(),r=this.ride,q=GOAL[r.goal],x=b.x,y=b.y+dy,quiet=this.level===3&&!r.demo&&!this.help,on=this.stage==='take';R(c,x+b.w/2-1,y-7,2,9,'#c9a06a');panel(c,x,y,b.w,b.h,'#fff8e2',{foot:'#dcc8a0'});R(c,x+4,y+4,b.w-8,1.5,'#d8483f');step(c,x+b.w/2-3,y+2,6,6,'#835217');
  if(quiet){c.save();c.translate(x+b.w/2-15,y+14);c.scale(2.6,2.6);P.speaker(c,0,0,this.rt.speaking>0&&on,t);c.restore();return;}
  S.cover(c,S.card(q.card),x+b.w/2-17,y+6,34,34);text(c,q.t,x+b.w/2,y+46,14,INK,'center');};
 g.tag=function(){return {x:this.mx+256-90,y:this.my-54,w:88,h:58};};
 /* what the count in the top bar counts: things she told him */
 g.countPic=(c,x,y)=>{step(c,x,y+2,20,14,INK);step(c,x+1,y+3,18,12,'#fff');R(c,x+5,y+15,5,3,INK);R(c,x+6,y+13,3,3,'#fff');R(c,x+5,y+7,10,1.5,'#d8483f');R(c,x+5,y+10,7,1.5,'#7f8cab');};
 /* every line this game can say, for the voice builder */
 g.allLines=function(){const out=[];for(const k in SAY)out.push([FU,SAY[k]]);Object.keys(GOAL).forEach(k=>{out.push([GIRL,sGirl(k)]);out.push([GOAL[k].who,THANKS]);});NOTWHO.forEach(w=>out.push([w,NOTME]));GOOD.forEach(s=>out.push([HER,s]));return out;};
 return g;
});
})();
