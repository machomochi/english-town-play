/* EnglishTown mini-game: Minibus Run (bus). She drives; the passenger says where to go and she steers by listening.
   Rebuilt 22 Dec 2026 on the way of playing of Crazy Taxi: City Rush (why and what: the Minibus Run row in plans/mini-games/minigame-rulebook.md).
     - The picture fills the whole screen (view, fitView in minigames.js), seen from above, going up. The bus
       drives by itself. The streets are the town's own: its road, pavement, houses, people and minibus.
     - "Turn left at the clinic, please." She touches the left or the right half of the screen (A and D), or the stop sign (Space).
       The bus's light blinks for the next crossing; a second touch takes it back. No touch: it goes straight on.
     - What counts is the light that is on when the bus reaches the white line. So she has to hear the side and the place: turning at the
       shop when the clinic was asked is a miss, and so is driving past.
     - An early answer makes the bus drive faster, and every drop-off ("Stop at the park, please.") gives extra time. The time
       waits while someone speaks, while she sees a right answer, and during Watch. Time up ends the round with what she has: no heart.
       This shift clock (shift) is the rulebook's written exception to its clock per question.
     - A miss costs a heart (never in the warm-up). The bus brakes, the names of the places and the right button light up, the line is
       said again, and the bus then does the right thing by itself, so she sees the answer. The word comes back later.
     - No arrow over the road ever shows the way (it would answer for her). The names of the places show only in Watch, in the
       warm-up, after a hint or a miss, and while she struggles.
   Levels (rulebook 6): 1 the line is written; 2 written in the first half; 3 voice only. Crossings to let go by first: 0 or 1,
   0 or 1, 0 to 2; from level 2 a crossing can have a place on both corners; less time.
   Tested words: go, stop, left, right (the four of this place) and shop, clinic, park, tree (rt.test). A place needs a picture the
   town already has; bank, hotel, station and market join PLACES when theirs exist.
   Needs minigames.js and parts.js first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register||!MiniGames.parts)return;
const L=MiniGames.lib,P=MiniGames.parts;
const {K,rnd,pick,shuffle,Sound,pic}=L;
const {step,panel,wood,text,textW,INK,GOLD}=P;
const R=(c,x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(Math.round(x),Math.round(y),w,h);}; /* whole art pixels: the street scrolls */

/* ---------------- what is said ---------------- */
const CMDS=['left','right','stop','go'];
const HOW={left:'Turn left',right:'Turn right',go:'Go straight',stop:'Stop'};
const PLACES={shop:'the shop',clinic:'the clinic',park:'the park',tree:'the big tree'},IDS=Object.keys(PLACES);
/* one line in its two rows, as the bubble shows it; without a place it is the next crossing (the warm-up) */
const rows=(cmd,place)=>place?[HOW[cmd],(cmd==='go'?'past ':'at ')+PLACES[place]+', please.']:[cmd==='stop'?'Stop here, please.':HOW[cmd]+', please.'];
const lineOf=(cmd,place)=>rows(cmd,place).join(' ');
const BYE='Thank you! Bye!',HERE='Here we are!';
/* who rides: people she knows, the same person as in town (their walking picture and their talking face), in their own voice */
const RIDERS=[{who:'driver',voice:'wong'},{who:'barista',voice:'ben'},{who:'boutique-owner',voice:'coco'},{who:'nurse',voice:'amy'}],HIM={who:'him',voice:'bf'};

/* ---------------- the street, in art pixels ---------------- */
const W0='assets/world/',world=n=>W0+n+'.png',card=id=>'assets/cards/card-'+id+'.png';
const RX=256,RW=128,LANE=352;      /* the road, and the middle of her lane */
const CH=96,PITCH=512,GAP=34;      /* a cross street's height, from one crossing to the next, and from where the nose waits to the crossing */
const BASE=216;                    /* from the white line down to the foot of the corner building */
/* houses only, never a shop: "the shop" must be only one. The tall ones stand across from a place; the low ones fill the ground beyond
   each crossing, so the only place at a crossing is on the corner she drives past just before it */
const TALL=['building-kwan','building-lau','building-temple'],LOW=['building-fong','building-ho','building-farmhouse'],LOWY=150,WALK=28,LOTX=[120,520],NAMEY={shop:127,clinic:145,park:104,tree:94}; /* a name never covers what she knows the place by: the clinic's cross */
const STROLL=['student','office-man','grandma','passer-lee','passer-lily','look-1','look-4','look-7','look-10','look-12'];
const TREES=['prop-street-lamp','prop-planter','prop-bench','prop-mailbox','prop-bush','prop-flowers','prop-bin','prop-sign-stop','prop-fence','prop-swings','prop-banyan','building-stop','building-shop','building-clinic','tex-road','tex-pavement','tex-grass'];
/* a picture at its own size, bottom centre at (x,y) */
function put(c,n,x,y){const im=pic(world(n));if(im)c.drawImage(im,Math.round(x-im.naturalWidth/2),Math.round(y-im.naturalHeight));}
function tile(c,n,x,y,w,h,oy){const im=pic(world(n));if(!im){R(c,x,y,w,h,n==='tex-grass'?'#5a9a52':n==='tex-road'?'#3b3d49':'#b9afa2');return;}
 const tw=im.naturalWidth,th=im.naturalHeight;x=Math.round(x);y=Math.round(y);oy=Math.round(oy);c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
 for(let ty=y-((((y-oy)%th)+th)%th);ty<y+h;ty+=th)for(let tx=Math.floor(x/tw)*tw;tx<x+w;tx+=tw)c.drawImage(im,tx,ty);c.restore();}

MiniGames.register('minibus',function(){
 const g={voice:'wong',rulebook:true,view:{minH:288},shift:[0,75,75,80],controls:'four',capX:364,capY:58,cfg:{warm:3,rush:9},minWords:4,maxWords:4,title:'MINIBUS RUN',
  card:{art:'driver',face:'assets/characters/face-wong.png',host:'Uncle Wong',goal:'Listen and drive.'},accepts:w=>CMDS.indexOf(w.id)>=0,outro:true};
 const RUSH=[0,9,10,11],MORE=[0,20,20,20];
 g.makeWords=function(list,ctx,opts){this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.cfg={warm:3,rush:RUSH[this.level]};
  const ws=L.takeWords(list,ctx,{takes:['direction','action'],n:4,only:w=>CMDS.indexOf(w.id)>=0});
  return ws.length>=4?ws:CMDS.map(id=>({id,t:id,key:id}));};

 /* the order of the calls: a side each way and a stop to warm up, then rides of two or three calls that each end with a stop */
 g.plan=function(rt){const by={};rt.words.forEach(w=>{by[w.id]=w;});const T=(id,phase)=>({word:by[id],phase,pic:false,text:phase!=='rush'});
  const demo=rt.dir.q.some(x=>x.demo),q=[],s=shuffle(['left','right']);
  if(demo)q.push(Object.assign(T(s[1],'show'),{pic:true,demo:true}));
  q.push(T(s[0],'warm'),T(s[1],'warm'),T('stop','warm'));
  const n=RUSH[this.level];let bag=[],last='',ride=0;
  for(let i=0;i<n;i++){let id;if(ride>=2&&(ride>=3||Math.random()<0.6)){id='stop';ride=0;}
   else{if(!bag.length)bag=shuffle(['left','right','go','left','right']);id=bag.find(x=>x!==last)||bag[0];bag.splice(bag.indexOf(id),1);ride++;}
   last=id;q.push(T(id,'rush'));}
  rt.dir.q=q;};

 g.init=function(rt){this.rt=rt;TREES.concat(TALL,LOW).forEach(n=>pic(world(n)));['left','right','stop','go'].concat(IDS).forEach(id=>pic(card(id)));
  RIDERS.concat([HIM]).forEach(r=>{pic('assets/characters/bust-'+r.who+'.png');pic('assets/characters/char-'+r.who+'-walk.png');});STROLL.forEach(w=>pic('assets/characters/char-'+w+'-walk.png'));
  this.plan(rt);this.time=g.shift[this.level];this.timeUp=false;this.more=null;this.pressed={};this.q=null;this.riderN=0;this.rider=RIDERS[0];rt.voice=this.rider.voice;
  this.off=null;this.on=null;this.black=0;this.wait=0;this.newStreet(true);this.state='park';this.onView(rt.vw);};
 g.begin=function(){this.state='board';this.t0=0;this.on={who:this.rider.who,x:470,y:this.by+18};};

 /* ---------------- the screen ---------------- */
 g.onView=function(v){const was=this.line;this.v=v;this.fl=Math.round(v.H-v.bot);this.by=this.fl-48;this.line=this.by-40; /* her bus's middle; its nose waits at this height */
  /* a turned tablet: the street moves with the bus, or the crossing she was asked about is suddenly behind it and the round never ends */
  if(was!=null&&this.nodes&&this.line!==was){const d=this.line-was;for(const n of this.nodes)n.y+=d;if(this.shelter!=null)this.shelter+=d;for(const o of [this.end,this.off,this.on])if(o)o.y+=d;}
  const y=this.fl-62;this.btn={left:{x:8,y,w:82,h:56},right:{x:550,y,w:82,h:56},stop:{x:470,y,w:72,h:56}};};
 /* the two halves of the screen, the stop sign, and the bubble (hear it again). The list also feeds the runner's taps and the checks */
 g.targets=function(){const v=this.v,b=this.btn;if(!b)return [];const top=54,h=this.v.H-top,s=b.stop;
  return [{id:'left',x:-v.l,y:top,w:v.l+318,h},{id:'right',x:322,y:top,w:318+v.r,h},{id:'stop',x:s.x-3,y:s.y-6,w:s.w+6,h:v.H-s.y+6}].concat(this.box?[Object.assign({id:'hear'},this.box)]:[]);};
 g.onTap=function(x,y){const hit=this.targets().slice().reverse().find(t=>x>=t.x&&x<=t.x+t.w&&y>=t.y&&y<=t.y+t.h);if(hit)this.pick(hit.id);return !!hit;};
 g.pick=function(id){if(id==='hear')this.onHear();else this.onCmd(id);};
 g.onDir=function(d){if(d==='left'||d==='right')this.onCmd(d);else if(d==='down')this.onCmd('stop');else if(this.sig)this.onCmd(this.sig);};
 g.onKeyName=function(k){if(k===' '||k==='enter'){this.onCmd('stop');return true;}return false;};
 g.onHear=function(){const q=this.q;if(q&&q.said)this.rt.say(q.said,this.rt.dir.slow);};
 /* a hint: the names of the places and the picture of the way; the coin is gone, never a heart */
 g.onHint=function(){const t=this.rt.turn;if(!t||t.done||t.hint||!this.q)return;t.hint=true;this.rt.ctx.hints=(this.rt.ctx.hints|0)+1;Sound.pop();this.rt.say(this.q.said,true);};
 g.onCmd=function(cmd){this.pressed[cmd]=0.18;if(this.state!=='drive'||!this.q||this.q.led)return;
  this.sig=this.sig===cmd?null:cmd;Sound.pick();this.blinkT=0;};

 /* ---------------- streets ---------------- */
 /* the corners of a crossing: one place, sometimes two, and a house. Places never repeat on neighbouring crossings */
 g.addNode=function(y){const last=this.nodes.slice(-2),used=[].concat(...last.map(n=>n.places)),free=shuffle(IDS.filter(p=>used.indexOf(p)<0)),a=free[0]||pick(IDS.filter(p=>!last.length||last[last.length-1].places.indexOf(p)<0));
  const two=this.level>1&&free.length>1&&Math.random()<0.4,b=two?free[1]:null,s=Math.random()<0.5,house=pick(TALL.filter(h=>h!==this.lastHouse));this.lastHouse=house;
  const nd={y,places:b?[a,b]:[a],sides:s?[a,b||house]:[b||house,a],low:shuffle(LOW).slice(0,2),walk:null};
  const sd=Math.random()<0.5;nd.walk={who:pick(STROLL),side:sd,x:sd?rnd(410,560):rnd(30,170),d:Math.random()<0.5?-1:1};this.nodes.push(nd);return nd;};
 g.newStreet=function(stop){this.nodes=[];this.shelter=stop?0:null;this.scrollY=0;this.sig=null;this.bus={x:LANE,dy:0,rot:0};this.end=null;
  this.firstY=stop?-350:-330;this.cam=0;};
 g.fillStreet=function(){if(!this.nodes.length){const n=this.addNode(this.line+this.firstY);if(this.shelter!=null)n.low=[n.low[0],null];}while(this.nodes[this.nodes.length-1].y>-PITCH*2.6)this.addNode(this.nodes[this.nodes.length-1].y-PITCH);};
 g.move=function(d){for(const n of this.nodes)n.y+=d;this.scrollY+=d;if(this.shelter!=null)this.shelter+=d;if(this.end)this.end.y+=d;if(this.off)this.off.y+=d;if(this.on)this.on.y+=d;
  while(this.nodes.length&&this.nodes[0].y-CH>this.v.H+20)this.nodes.shift();this.fillStreet();};

 /* ---------------- the calls ---------------- */
 g.ask=function(){const rt=this.rt;if(this.timeUp){this.last();return;}
  const t=rt.nextTurn();if(!t){if(rt.noMore)this.last();return;}
  const cmd=t.word.id,ahead=this.nodes.filter(n=>n.y<this.line-170),near=this.nodes.filter(n=>!(n.y<this.line-170)&&n.y-CH<this.by);
  /* how many crossings go by first. In the warm-up, and while she struggles, it is the next one */
  const lv=this.level,p=rt.progress();let d=t.demo?1:t.phase==='warm'||rt.dir.slow||(lv===1&&p<0.35)?0:lv===3?pick([0,1,1,2]):Math.random()<0.5?1:0;
  const plain=t.phase==='warm',seen=i=>[].concat(...near.concat(ahead.slice(0,i)).map(n=>n.places));
  let place=null;for(;d>=0&&!place;d--){const s=seen(d),ok=ahead[d]?ahead[d].places.filter(x=>s.indexOf(x)<0):[];if(ok.length||d===0){place=ok[0]?pick(ok):ahead[0].places[0];this.goal=ahead[d];}}
  if(plain)place=null;
  this.q={cmd,place,rows:rows(cmd,place),said:lineOf(cmd,place),led:false,show:0};this.sig=null;
  if(t.special){this.next=HIM;}
  rt.say(this.q.said,t.phase==='warm'||t.demo||rt.dir.slow);this.state='drive';};
 /* the picture's own help: names on the places */
 g.named=function(){const t=this.rt.turn;return !!(this.q&&t&&(t.demo||t.phase==='warm'||t.hint||this.q.led||this.q.show>0||this.rt.dir.slow));};
 g.want=function(nd){return nd===this.goal?this.q.cmd:'go';};
 g.lift=function(){return this.q&&this.q.place?Math.max(0,Math.min(this.line+BASE+20-(this.fl-75),this.by-104)):0;};
 /* the nose is at a white line: what is on now is her answer */
 g.atLine=function(nd){const rt=this.rt,q=this.q,want=this.want(nd),did=this.sig||'go';nd.done=true;
  if(!q.led&&did!==want){ /* a miss: brake, show it, say it again; then the bus goes the right way by itself */
   nd.done=false;q.led=true;q.show=0.01;this.sig=null;Sound.brake();rt.shake(0.25);rt.fxWrong(this.bus.x-62,this.by+30-this.lift());
   if(q.place)rt.test(q.place,false);rt.markMiss();rt.endTurn();if(!rt.failed)rt.say(q.said,true);return;}
  if(nd!==this.goal){if(!q.led)Sound.pop();this.sig=null;return;} /* the right one to let go by */
  if(!q.led){rt.fxRight(this.bus.x,this.by-30);if(rt.turn.special)rt.fxHearts(this.bus.x,this.by-40);if(q.place&&!rt.turn.demo&&!rt.turn.hint)rt.test(q.place,true);}
  rt.endTurn();const led=q.led;this.t0=0;this.sig=want==='go'?null:want;
  if(want==='go'){this.state='on';if(!led)Sound.honk();}
  else if(want==='stop'){this.state='stop';Sound.brake();this.off={who:this.rider.who,x:392,y:this.by+14,said:false};if(!rt.turn.demo){this.time+=MORE[this.level];this.more={n:MORE[this.level],t:0};}}
  else{this.state='turn';if(!led)Sound.honk();}};
 /* everyone home, or no time left: the last stop comes up, the bus pulls in, and the round ends */
 g.last=function(){this.q=null;this.box=null;this.sig=null;this.state='last0';};

 g.speedNow=function(){return 60*Math.sqrt(this.rt.speed());};
 g.update=function(dt){const rt=this.rt,q=this.q,b=this.bus;this.blinkT=(this.blinkT||0)+dt;
  for(const k in this.pressed)if(this.pressed[k]>0)this.pressed[k]-=dt;if(this.more&&(this.more.t+=dt)>1.6)this.more=null;
  for(const n of this.nodes)if(n.walk){const k=n.walk;k.x+=k.d*16*dt;if(k.x<(k.side?412:26))k.d=1;else if(k.x>(k.side?614:228))k.d=-1;} /* they stay on the pavement */
  this.fillStreet();
  /* a miss: the picture moves up a little, so the corner she has just passed is in sight with its name on */
  {const up=this.q&&this.q.show>0?this.lift():0;this.cam=(this.cam||0)+(up-(this.cam||0))*Math.min(1,dt*7);if(!up&&this.cam<0.5)this.cam=0;}
  const s=this.state;
  if(s==='park')return;
  if(s==='board'){this.t0+=dt;const o=this.on;if(o){o.x-=70*dt;if(o.x<=386){this.on=null;Sound.place();}}else if(this.t0>1.4)this.ask();}
  else if(s==='drive'){
   const nd=this.nodes.find(n=>!n.done&&n.y<=this.line+0.01);
   if(q.show>0){q.show+=dt;if(q.show>2.2&&!(rt.talkT>0)){q.show=0;if(nd)this.pressed[this.want(nd)]=0.5;}return;}
   if(rt.failed)return;
   if((rt.isAuto()||q.led)&&nd&&this.line-nd.y<(q.led?150:rt.turn.demo?120:170)&&!nd.auto){nd.auto=true;let w=this.want(nd);
    if(rt.auto&&!q.led&&rt.err&&Math.random()<rt.err)w=pick(['left','right','stop','go'].filter(x=>x!==w));this.sig=w==='go'?null:w;if(this.sig){this.pressed[w]=0.4;Sound.pick();}}
   let v=this.speedNow();if(this.sig&&!(rt.talkT>0)&&!rt.turn.demo)v*=1.9;if(q.led)v=Math.max(v,90);
   const gap=nd?this.line-nd.y:1e9;this.move(Math.min(v*dt,gap));
   if(nd&&gap<=v*dt+0.01)this.atLine(nd);
   if(!rt.isAuto()&&!q.led&&!(rt.talkT>0)&&this.time>0){this.time-=dt*(rt.dir.slow?0.5:1);if(this.time<=0){this.time=0;this.timeUp=true;rt.caption("Time's up!",2);Sound.brake();this.last();}}}
  else if(s==='on'){this.move(this.speedNow()*1.5*dt);if(this.goal.y-GAP-CH>this.by-30)this.ask();}
  else if(s==='turn'){ /* up to its side of the cross street, round, and away */
   const nd=this.goal,left=this.sig==='left',to=nd.y-GAP-(left?CH*0.72:CH*0.28),left0=this.by-to;
   if(left0>0.5)this.move(Math.min(left0,95*dt));const k=Math.max(0,Math.min(1,1-left0/34));b.rot=(left?-1:1)*k;
   if(k>0.5)b.x+=(left?-1:1)*(150+this.t0*260)*dt*k;if(k>=1)this.t0+=dt;
   if(b.x<-70||b.x>710)this.fade(()=>{this.newStreet(false);this.fillStreet();this.bus.dy=120;this.state='enter';});}
  else if(s==='enter'){b.dy=Math.max(0,b.dy-150*dt);if(b.dy<=0)this.ask();}
  else if(s==='stop'){this.t0+=dt;const o=this.off;
   if(o){if(!o.said&&this.t0>0.35){o.said=true;this.q={cmd:'',bye:true,rows:[BYE],said:BYE};rt.say(BYE);}if(this.t0>0.35)o.x+=70*dt;if(o.x>560){this.off=null;this.q.gone=true;const nx=this.next||RIDERS[++this.riderN%RIDERS.length];this.on={who:nx.who,x:560,y:o.y,r:nx};}}
   else if(this.on){this.on.x-=90*dt;if(this.on.x<=386){this.rider=this.on.r;rt.voice=this.rider.voice;this.on=null;Sound.place();this.sig=null;this.ask();}}}
  else if(s==='last0'){if(!this.black)this.fade(()=>{this.newStreet(false);this.end={y:this.line-190};
   const plain=(y,low)=>({y,places:[],sides:shuffle(TALL).slice(0,2),low,plain:true,done:true});this.nodes=[plain(this.line-540,[LOW[0],null]),plain(this.line-900,[LOW[1],LOW[2]]),{y:-9999,places:[],sides:[],low:[],plain:true,done:true}];this.off=null;this.on=null;this.state='last';this.t0=0;});}
  else if(s==='last'){const e=this.end,gap=this.line-e.y;if(gap>0.5)this.move(Math.min(gap,Math.max(24,Math.min(120,gap*2))*dt));
   else{if(!this.t0){Sound.brake();this.off={who:this.rider.who,x:392,y:this.by+14};}this.t0+=dt;if(this.off&&this.off.x<520)this.off.x+=70*dt;
    if(!e.said&&this.t0>0.5){e.said=true;rt.voice='wong';rt.say(HERE);rt.caption(HERE,3);Sound.honk();}if(this.t0>2.8)rt.endRound();}}
  if(this.black){const f=this.black;f.t+=dt;if(!f.did&&f.t>=0.25){f.did=true;f.fn();}if(f.t>=0.5)this.black=0;}};
 g.fade=function(fn){if(!this.black)this.black={t:0,fn,did:false};};

 /* ---------------- drawing ---------------- */
 g.lot=function(c,nd,side){const id=nd.sides[side],cx=LOTX[side],y=nd.y+BASE;
  if(id&&id!=='park'){put(c,'prop-flowers',cx-72,y-158);put(c,'prop-bush',cx+(side?84:-84),y-150);put(c,'prop-flowers',cx+44,y-164);}
  if(id==='shop')put(c,'building-shop',cx,y);else if(id==='clinic')put(c,'building-clinic',cx,y);
  else if(id==='tree'){put(c,'prop-banyan',cx,y);put(c,'prop-flowers',cx-52,y+2);put(c,'prop-flowers',cx+54,y);}
  else if(id==='park'){for(let i=0;i<3;i++)put(c,'prop-fence',cx-64+i*64,y-140);
   put(c,'prop-bush',cx-84,y-122);put(c,'prop-bush',cx+86,y-120);put(c,'prop-swings',cx-34,y-70);put(c,'prop-bench',cx+58,y-62);put(c,'prop-flowers',cx+28,y-112);put(c,'prop-flowers',cx+4,y-116);put(c,'prop-flowers',cx+92,y-50);put(c,'prop-flowers',cx-92,y-48);
   for(let i=0;i<3;i++)put(c,'prop-fence',cx-64+i*64,y+4);}
  else if(id)put(c,id,cx,y);};
 g.cross=function(c,y){const v=this.v,x0=-v.l,w=Math.ceil(v.W),WH='#ece6da',sc=this.scrollY;y=Math.round(y);
  tile(c,'tex-road',x0,y-CH,w,CH,sc);for(const x of [[x0,RX-x0],[RX+RW,640+v.r-RX-RW]]){R(c,x[0],y-CH-2,x[1],2,'#8a857c');R(c,x[0],y,x[1],2,'#8a857c');}
  for(let x=x0+6;x<RX-40;x+=40)R(c,x,y-CH/2-1,22,3,WH);for(let x=RX+RW+24;x<640+v.r;x+=40)R(c,x,y-CH/2-1,22,3,WH);
  for(let x=RX+6;x<RX+RW-6;x+=16)R(c,x,y+6,9,16,WH);R(c,RX+RW/2+3,y+27,RW/2-6,4,WH);};
 g.names=function(c,nd){for(const s of [0,1]){const id=nd.sides[s];if(!PLACES[id])continue;const lit=this.q&&this.q.place===id&&nd===this.goal;
   P.plate(c,id==='tree'?'big tree':id,LOTX[s],Math.round(nd.y+BASE-NAMEY[id]),{z:18,h:26,fill:lit?GOLD:undefined,foot:lit?'#d99a1c':undefined});}};
 /* the ground of a block (no other trees: "the big tree" must be the only one): grass, with a paved walk along every road and in front of the places */
 g.walkway=function(c,x,y,w,h){tile(c,'tex-pavement',x,y,w,h,this.scrollY);R(c,x,y-2,w,2,'#7d8f5c');R(c,x,y+h,w,2,'#3f6f3a');};
 g.draw=function(c,t){const v=this.v,x0=-v.l,w=Math.ceil(v.W),cam=Math.round(this.cam||0),H=Math.ceil(v.H)+cam,sc=this.scrollY,rt=this.rt;c.imageSmoothingEnabled=false;c.save();c.translate(0,-cam);
  tile(c,'tex-grass',x0,0,w,H,sc);
  for(const n of this.nodes){if(n.y<-560||n.y-CH>H+60)continue;this.walkway(c,x0,n.y+BASE-8,w,50);if(!n.plain)this.walkway(c,x0,n.y-GAP-CH-30,w,CH+60);}
  if(this.end)this.walkway(c,RX+RW,this.end.y-this.line+this.by-30,640+v.r-RX-RW,60);if(this.shelter!=null&&this.state!=='last')this.walkway(c,RX+RW,this.by+this.shelter-30,640+v.r-RX-RW,60);
  tile(c,'tex-pavement',RX-WALK,0,RW+WALK*2,H,sc);R(c,RX-WALK-2,0,2,H,'#3f6f3a');R(c,RX+RW+WALK,0,2,H,'#3f6f3a');
  for(const n of this.nodes){if(n.y<-560||n.y-CH>H+60)continue;tile(c,'tex-pavement',RX-WALK-2,n.y+BASE-8,RW+WALK*2+4,50,sc);if(!n.plain)tile(c,'tex-pavement',RX-WALK-2,n.y-GAP-CH-30,RW+WALK*2+4,CH+60,sc);}
  tile(c,'tex-road',RX,0,RW,H,sc);
  R(c,RX-4,0,4,H,'#a39c90');R(c,RX-1,0,1,H,'#3a3632');R(c,RX+RW,0,4,H,'#a39c90');R(c,RX+RW,0,1,H,'#3a3632');
  for(let y=-48;y<H;y+=48)R(c,RX+RW/2-2,y+((sc%48)+48)%48,4,24,'#ece6da');
  for(const n of this.nodes)if(!n.plain&&n.y>-300&&n.y-CH<H+40)this.cross(c,n.y-GAP);
  const ppl=[];
  for(const n of this.nodes){if(n.y<-560||n.y-CH>H+20)continue;const y=n.y-GAP;
   put(c,'prop-street-lamp',RX-14,y+40);this.lot(c,n,0);this.lot(c,n,1);if(!n.plain)put(c,'prop-street-lamp',RX+RW+14,y+40);
   for(const s of [0,1]){put(c,'prop-bush',s?622:16,n.y+BASE+LOWY-6);put(c,'prop-flowers',s?618:22,n.y+BASE+LOWY-52);put(c,'prop-flowers',s?414:222,n.y+BASE+LOWY-60);}
   for(const s of [0,1])if(n.low[s]){const cx=s?520:120;put(c,n.low[s],cx,n.y+BASE+LOWY);put(c,'prop-bush',cx+(s?-98:98),n.y+BASE+LOWY-4);}
   put(c,'prop-planter',RX-24,y+BASE+52);put(c,'prop-planter',RX+RW+26,y+BASE+52);put(c,'prop-mailbox',624,y+BASE+54);put(c,'prop-bin',14,y+BASE+54);
   if(n.walk)ppl.push({who:n.walk.who,x:n.walk.x,y:n.y+BASE+23,o:n.walk});}
  if(this.shelter!=null&&this.state!=='last')this.stopAt(c,this.by+this.shelter);
  if(this.end)this.stopAt(c,this.end.y-this.line+this.by);
  for(const p of ppl){const f=P.walkFrame(Object.assign(p.o,{y:0}));P.sprite(c,p.who,p.x,p.y,p.o.d<0?1:2,f.fr);}
  if(this.named())for(const n of this.nodes)if(n.y>-260&&n.y<H+40)this.names(c,n);
  /* people getting on and off */
  for(const o of [this.off,this.on])if(o){const st=Math.floor((t*8))%4;P.sprite(c,o.who,o.x,o.y,o===this.off?2:1,st);}
  this.drawTheBus(c,t);
  c.restore();
  if(this.black){const f=this.black.t;c.globalAlpha=Math.min(1,f<0.25?f/0.25:(0.5-f)/0.25);R(c,x0,0,w,H,'#1d1009');c.globalAlpha=1;}
  if(rt.state==='play'&&!rt.paused){this.clock(c,t);this.buttons(c,t);this.bubble(c,t);}};
 g.stopAt=function(c,y){put(c,'building-stop',462,y+6);put(c,'prop-sign-stop',RX+RW+14,y+4);put(c,'prop-planter',560,y+4);};
 g.drawTheBus=function(c,t){const b=this.bus,x=Math.round(b.x),y=Math.round(this.by+b.dy);
  c.save();c.translate(x,y);if(b.rot)c.rotate(b.rot*Math.PI/2);c.globalAlpha=0.28;c.fillStyle='#120a14';c.fillRect(-21,-31,48,72);c.globalAlpha=1;c.scale(2,2);drawBus(c,-11,-18,0);
  const on=(this.blinkT||0)%0.5<0.3,s=this.sig,amber='#ffb01f';
  if(on&&(s==='left'||s==='right')){const d=s==='left'?-1:1;R(c,d<0?-13:10,-16,3,5,amber);R(c,d<0?-13:10,12,3,5,amber);}
  if(s==='stop'||this.state==='stop'||this.state==='last'&&this.t0>0){R(c,-10,15,5,3,'#ff3b2a');R(c,5,15,5,3,'#ff3b2a');}
  c.restore();};
 /* the time left, under the hearts; a drop-off adds some */
 g.clock=function(c,t){const x=6,y=37+this.v.top,s=Math.ceil(this.time),low=s<=10&&s>0&&!this.timeUp;wood(c,x,y,68,28);
  const cx=x+16,cy=y+13;step(c,cx-9,cy-9,18,18,INK);step(c,cx-7,cy-7,14,14,'#fff');R(c,cx-1,cy-5,2,6,INK);R(c,cx-1,cy-1,5,2,INK);
  text(c,String(s),x+60,y+13.5,20,low&&Math.sin(t*8)>0?'#ff8a75':'#fff','right','J');
  if(this.more){const k=Math.min(1,this.more.t*5);text(c,'+'+this.more.n,x+80,y+14-(1-k)*-10,22,INK,'left','J');text(c,'+'+this.more.n,x+79,y+13-(1-k)*-10,22,'#9df0b8','left','J');}};
 g.buttons=function(c,t){if(this.state==='last'||this.state==='last0')return;const keys=L.keysHints(),q=this.q;
  for(const id of ['left','right','stop']){const b=this.btn[id],down=this.pressed[id]>0,on=this.sig===id,tell=q&&q.cmd===id&&(q.show>0||q.led),lit=on||tell,y=b.y+(down?2:0);
   panel(c,b.x,y,b.w,b.h,lit?GOLD:undefined,lit?{foot:'#d99a1c',lip:'#fff0b8'}:{});const im=pic(card(id));if(im)c.drawImage(im,Math.round(b.x+b.w/2-24-(keys?8:0)),y+2);
   if(keys){const k=id==='left'?'A':id==='right'?'D':'Space';if(id==='stop')text(c,k,b.x+b.w-6,y+b.h-11,14,INK,'right','J');else text(c,k,b.x+b.w-8,y+b.h-13,20,INK,'right','J');}}};
 /* the passenger and what they say, over the road */
 g.bubble=function(c,t){const rt=this.rt,q=this.q,turn=rt.turn;this.box=null;if(!q||q.gone||this.state==='last'||this.state==='last0'||this.state==='enter')return;
  const y=4+this.v.top,show=q.bye||q.show>0||q.led||rt.written(turn),pics=!q.bye&&(turn&&(turn.hint||turn.demo)||q.show>0),z=16,ls=q.rows,tw=show?Math.max(...ls.map(s=>textW(c,s,z))):56,w=58+tw+(pics?38:show?26:6),x=Math.round(Math.max(214,Math.min(490-w,360-w/2)));
  panel(c,x,y,w,48,'#ffffff');this.box={x,y,w,h:48};
  const im=pic('assets/characters/bust-'+this.rider.who+'.png'),fr=rt.speaking>0?(Math.floor(t*8)%2?3:2):(t%3.4)>3.25?1:q.show>0?5:0;
  panel(c,x-2,y-1,54,58,'#cfe6ea');if(im)c.drawImage(im,fr*144+24,2,96,106,x+1,y+1,48,53);
  const tx=x+59;if(pics){const ci=pic(card(q.cmd));if(ci){c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(ci,x+w-36,y+8,30,30);c.imageSmoothingEnabled=false;}}
  if(show)ls.forEach((s,i)=>text(c,s,tx,y+(ls.length>1?14+i*18.5:23),z,INK));
  else L.listenIcon(c,tx+10,y+14,rt.speaking>0,t);
  if(show&&!pics)P.speaker(c,x+w-18,y+18,rt.speaking>0,t);rt.bubbles[pics?'pic':show?'text':'listen']=(rt.bubbles[pics?'pic':show?'text':'listen']|0)+1;};
 /* how many calls so far, beside the hearts: a small bus instead of the shared cup */
 g.countPic=function(c,x,y){step(c,x,y+4,20,14,INK);R(c,x+2,y+6,16,8,'#2f8f73');R(c,x+3,y+7,4,4,'#cfeef4');R(c,x+8,y+7,4,4,'#cfeef4');R(c,x+13,y+7,4,4,'#cfeef4');R(c,x+2,y+13,16,2,'#fff2c5');R(c,x+3,y+17,4,3,INK);R(c,x+13,y+17,4,3,INK);};

 /* every line anyone can say, for the voice builder (tools/minigame-lines.js) */
 g.allLines=function(){const out=[['wong',HERE]];for(const r of RIDERS.concat([HIM])){out.push([r.voice,BYE]);for(const k of CMDS)[null].concat(IDS).forEach(p=>out.push([r.voice,lineOf(k,p)]));}return out;};
 return g;
});

function drawBus(c,x,y,rot){
 c.save();c.translate(Math.round(x)+11,Math.round(y)+18);if(rot)c.rotate(rot*Math.PI/2);c.translate(-11,-18);
 R(c,-2,5,2,3,K);R(c,22,5,2,3,K); /* mirrors */
 R(c,0,0,22,36,K);R(c,1,1,20,34,'#fff2c5');R(c,2,2,18,5,'#7fc4d6');R(c,3,3,5,1,'#cdeef4');
 R(c,1,8,20,22,'#1f7a6c');R(c,3,10,16,18,'#fff2c5');R(c,5,12,12,6,'#f1d9a0');R(c,8,13,6,4,'#d3a86e'); /* green roof, cream top, hatch */
 for(let i=0;i<4;i++){R(c,1,10+i*5,1,3,'#8ad4d9');R(c,20,10+i*5,1,3,'#8ad4d9');} /* side windows */
 R(c,1,30,20,1,'#d2483c');R(c,9,0,4,1,'#e03a2a');R(c,2,33,4,2,'#ffd43b');R(c,16,33,4,2,'#ffd43b');R(c,7,34,8,1,'#8a857c');
 c.restore();
}

})();

/* Minibus Run just for fun at the bus stop (Daniel, 16 Dec: replay through games-for-fun). jobs/jobs.js loads after this
   file, so the job is added once every script has run. She walks into the bus stop and Uncle Wong asks; the coins are hers.
   Talking to Uncle Wong himself still opens his lesson and practice as before. */
if(typeof window!=='undefined')window.addEventListener('DOMContentLoaded',()=>{try{
 if(window.Jobs&&Jobs.add&&!Jobs.list['bus-fun'])Jobs.add({id:'bus-fun',place:'old-town',at:{spot:'bus-stop'},pay:false,title:'Minibus Run',boss:'Uncle Wong',voice:'wong',game:'minibus',
  words:['left','right','go','stop'],
  offer:"Do you want to drive the minibus? I'll tell you where to go!",yes:"Yes, let's go!",no:'Not today, sorry.'});}catch(e){}});
