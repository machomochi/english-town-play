/* EnglishTown mini-game: Pier Fishing (the pier on Harbour Road, for Uncle Chan's fish stall).
   Uncle Chan asks for a fish by its colour, later by colour and size: "A big red fish, please!"
   She steers the hook through the water (arrows or joystick). A fish that touches the hook bites, so she has to
   keep the hook away from the wrong ones. Then she reels it in: E when the marker is in the green part
   (a big fish needs two good pulls). A wrong fish is an English mistake and costs a heart (once per order).
   A fish that gets away is a slip of the hand (time and the coin); an old shoe or a bottle on the hook only costs time.
   On the rulebook (plans/mini-games/minigame-rulebook.md): the runner gives the clock, hearts, speed and levels; the fish swim faster.
   Levels: 1 the colour, written (the fish are the pictures), 4 colours; 2 size and colour, written in the first half of
   the round, 5 colours; 3 size and colour, voice only, 6 colours. Colours come from the curriculum (takes: colour).
   Needs minigames.js loaded first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register)return;
const {W,H,K,R,txt,wtxt,txtW,frame,glow,rnd,pick,shuffle,drawIcon,person,hopY,keycap,Sound,PAL,listenIcon,Px}=MiniGames.lib;
const COLS={red:'#e03a2a',blue:'#2f6fd0',green:'#2e9b57',yellow:'#ffd43b',pink:'#ef8fb4',purple:'#8e5ac8',black:'#2b2b2b',white:'#f3f5f6',grey:'#9aa3ad',brown:'#8a5a32'};
const SURF=62,SAND=168,TIPX=72,TIPY=30; /* the rod tip sits under the R and H keys */
/* a painted harbour in Francis's style (from the art thread) when assets/world/bg-fishing.png is there; the code-drawn one otherwise */
let seaImg=null;
function seaPic(){if(!seaImg){seaImg=new Image();seaImg.onerror=()=>{seaImg.bad=1;};seaImg.src='assets/world/bg-fishing.png';}return seaImg.complete&&seaImg.naturalWidth&&!seaImg.bad?seaImg:null;}
const CHAN={k:K,h:'#1e1e1e',s:'#e8b88a',p:'#2f6cb8',b:'#333',sheet:'driver'};
const dark=hex=>{const n=parseInt(hex.slice(1),16),f=v=>Math.max(0,Math.round(v*0.6));return '#'+[(n>>16)&255,(n>>8)&255,n&255].map(f).map(v=>v.toString(16).padStart(2,'0')).join('')};

MiniGames.titles.fishing='Pier Fishing';
MiniGames.register('fishing',function(){
 const g={voice:'chan',rulebook:true,clock:[0,24,26,28],cfg:{warm:2,rush:6},minWords:3,maxWords:6,title:'PIER FISHING',card:{host:'Uncle Chan',goal:'Catch the fish he asks for.'}};
 g.makeWords=function(list,ctx,opts){
  const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.cfg={warm:2,rush:[0,8,9,12][lv]};if(ctx&&ctx.voice==='tam')this.voice='tam';
  /* Lily at the pier (Help out on Old Street, taking turns with her flower stand): her voice and her name on the card */
  if(ctx&&ctx.voice==='lily'){this.voice='lily';this.card=Object.assign({},this.card,{host:'Lily'});this.host={k:K,h:'#8a5a32',s:'#f0c9a0',p:'#f2cc8f',b:'#5a3a22',sheet:'passer-lily'};}
  /* colour words from the curriculum that fish come in (COLS is only how each one is painted) */
  const ws=MiniGames.lib.takeWords(list,ctx,{takes:['colour'],n:[0,4,5,6][lv],only:w=>!!COLS[w.id]});
  ws.forEach(w=>{const col=COLS[w.id];w.col=col;w.draw=(c,x,y,s)=>fishPx(c,x+6*s,y+6*s,col,s>1,1,0);});
  return ws;};
 /* Uncle Chan's order sits under the top frame (y 32), so the clock and the caption keep their place (rulebook 11) */
 g.init=function(rt){this.rt=rt;if(rt.ctx&&rt.ctx.voice==='tam')this.card=Object.assign({},this.card,{host:'Mr Tam'});this.hook={x:150,y:110,state:'free',fish:null};this.fish=[];this.junk=[];this.order=null;this.wait=0.6;this.chanHop=0;this.say='';this.sayT=0;this.reel=null;this.bubbles=[];this.auto={};
  for(let i=0;i<6;i++)this.fish.push(this.newFish(null,Math.random()*W));
  this.junk.push({kind:'shoes',x:rnd(110,280),y:SAND-8,vx:rnd(-4,4)});this.junk.push({kind:'bottle',x:rnd(110,280),y:rnd(90,150),vx:rnd(-6,6)});};
 g.newFish=function(word,x){const lv=this.level,w=word||pick(this.rt.words),big=lv===1?Math.random()<0.5:Math.random()<0.5,dir=Math.random()<0.5?-1:1;
  return {w,big,dir,x:x!=null?x:(dir>0?-24:W+24),y:rnd(SURF+16,SAND-14),v:rnd(14,24)*(big?0.8:1),wob:rnd(0,6),state:'swim'};};
 g.drawHelp=function(c,t){const w=this.rt.words[0];fishPx(c,118,70,w.col,true,1,0);txt(c,'?',150,72,K,11);R(c,170,58,1,14,K);R(c,168,72,5,2,K);R(c,172,70,1,3,K);
  frame(c,110,90,80,8,'#fdf8ec');R(c,140,91,16,6,'#7ec850');R(c,150,88,2,12,K);keycap(c,196,86,'E',false,false,t);};
 g.begin=function(){this.wait=0.3;};
 g.line=function(o){return pick(['A '+(o.size?o.size+' ':'')+o.word.t+' fish, please!','Can you catch me a '+(o.size?o.size+' ':'')+o.word.t+' fish?','I need a '+(o.size?o.size+' ':'')+o.word.t+' one.']);};
 g.onHear=function(){if(this.order)this.rt.say(this.order.said,this.rt.dir.slow);};
 g.talk=function(s,t){this.say=s;this.sayT=t||1.6;};
 g.matches=function(f){const o=this.order;return !!o&&f.w.id===o.word.id&&(!o.size||(o.size==='big')===f.big);};
 g.newOrder=function(t){const lv=this.level,size=lv>=2&&!t.demo?pick(['big','small']):'';
  this.order={word:t.word,size,show:0};this.order.said=this.line(this.order);this.chanHop=0.3;
  /* make sure the fish he wants is in the water */
  if(!this.fish.some(f=>f.state==='swim'&&this.matches(f))){const f=this.newFish(t.word);if(size)f.big=size==='big';this.fish.push(f);}
  this.rt.say(this.order.said,t.slow||this.rt.dir.slow);};
 g.endOrder=function(){this.rt.endTurn();this.order=null;this.wait=0.8;};
 /* time up (the runner's clock): he shows what he wanted, and the next order */
 g.onTimeUp=function(){const o=this.order;if(o)o.show=2;this.talk('Oh well. Maybe next time!',1.8);if(this.reel){const f=this.reel.f;f.state='flee';f.v=90;this.reel=null;this.hook.state='free';this.hook.fish=null;}this.endOrder();};
 /* the fish got away: a slip of the hand, never a heart (rulebook 4) */
 g.away=function(){const r=this.reel,h=this.hook;this.talk('It got away!',1.3);if(r){const f=r.f;f.state='flee';f.dir=f.x<150?-1:1;f.v=90;}this.reel=null;h.state='free';h.fish=null;this.rt.slip();};
 /* E: pull while reeling */
 g.onAct=function(){const r=this.reel;if(!r||r.done)return;const rt=this.rt;
  if(r.m>=r.z0&&r.m<=r.z0+r.zw){r.hits++;Sound.pick();this.hook.y-=18;if(r.hits>=r.need){r.done=true;this.landed(r.f);}else{r.z0=rnd(4,76-r.zw);}}
  else{Sound.wrong();this.away();}};
 g.landed=function(f){const rt=this.rt,o=this.order;f.state='gone';this.hook.state='free';this.hook.fish=null;this.reel=null;this.hook.y=SURF+10;
  if(!o)return;
  if(o.size&&!rt.turn.demo)rt.test(o.size,f.w.id!==o.word.id||(f.big?'big':'small')===o.size);
  if(this.matches(f)){this.chanHop=0.3;rt.fxRight(40,30);if(rt.turn.special)rt.fxHearts(40,20);this.talk(pick(['Beautiful fish! Thank you!','Great catch!','That\'s the one!']));this.endOrder();}
  else{rt.fxWrong(40,30);rt.markMiss();o.show=2.5;const what=(o.size&&(f.big?'big':'small')!==o.size&&f.w.id===o.word.id)?'That one is too '+(f.big?'big':'small')+'.':"That's not the one. I want a "+o.word.t+' one.';
   this.talk(what,2.6);rt.say(what);this.splash(60,SURF);}};
 g.splash=function(x,y){for(let i=0;i<8;i++)this.rt.parts.push(new Px(x,y,rnd(-40,40),rnd(-70,-20),0.35,'#d8eef7'));};
 g.update=function(dt){
  const rt=this.rt,h=this.hook,lv=this.level,sp=rt.speed();
  if(this.chanHop>0)this.chanHop-=dt;if(this.sayT>0)this.sayT-=dt;
  if(!this.order){this.wait-=dt;if(this.wait<=0){const t=rt.nextTurn();if(t)this.newOrder(t);}}
  const o=this.order;
  if(o){if(o.show>0)o.show-=dt;
   if(!this.fish.some(f=>f.state!=='gone'&&this.matches(f))){const f=this.newFish(o.word);if(o.size)f.big=o.size==='big';this.fish.push(f);}}
  /* fish swim, turn at the edges, and keep coming */
  for(const f of this.fish){if(f.state==='swim'){f.x+=f.dir*f.v*sp*dt;f.wob+=dt*3;f.y+=Math.sin(f.wob)*6*dt;if(f.y<SURF+12)f.y=SURF+12;if(f.y>SAND-10)f.y=SAND-10;
    if((f.dir>0&&f.x>W+30)||(f.dir<0&&f.x<-30)){if(Math.random()<0.3){f.state='gone';}else{f.dir*=-1;f.y=rnd(SURF+16,SAND-14);}}}
   else if(f.state==='flee'){f.x+=f.dir*f.v*dt;if(f.x<-40||f.x>W+40)f.state='gone';}}
  this.fish=this.fish.filter(f=>f.state!=='gone');while(this.fish.length<6)this.fish.push(this.newFish());
  for(const j of this.junk){if(j!==h.junk){j.x+=j.vx*dt;if(j.x<100||j.x>300)j.vx*=-1;}}
  /* the hook */
  if(h.state==='free'){let dx=0,dy=0;
   if(rt.isAuto())[dx,dy]=this.autopilot(dt);else{dx=(rt.held('right')?1:0)-(rt.held('left')?1:0);dy=(rt.held('down')?1:0)-(rt.held('up')?1:0);}
   if(dx&&dy){dx*=0.707;dy*=0.707;}const v=(rt.turn&&rt.turn.demo?60:80)*dt;h.x=Math.max(TIPX+8,Math.min(W-8,h.x+dx*v));h.y=Math.max(SURF+6,Math.min(SAND-4,h.y+dy*v));
   if(h.wait>0)h.wait-=dt;
   else{for(const f of this.fish){if(f.state!=='swim')continue;const mx=f.x+f.dir*(f.big?10:6);if(Math.abs(mx-h.x)<(f.big?6:5)&&Math.abs(f.y-h.y)<(f.big?6:4)){this.bite(f);break;}}
    if(h.state==='free')for(const j of this.junk)if(Math.abs(j.x-h.x)<7&&Math.abs(j.y-h.y)<7){h.state='junk';h.junk=j;h.t=1.4;Sound.boing();this.talk(j.kind==='shoes'?'Just an old shoe!':'Just a bottle!',1.4);break;}}}
  else if(h.state==='junk'){h.t-=dt;h.y-=60*dt;h.junk.x=h.x;h.junk.y=h.y+4;if(h.y<SURF+4){h.junk.x=rnd(110,280);h.junk.y=h.junk.kind==='shoes'?SAND-8:rnd(90,150);h.junk=null;h.state='free';h.wait=0.6;h.y=SURF+10;}}
  else if(h.state==='hooked'){const r=this.reel;if(r){r.m+=r.dir*r.speed*dt;if(r.m>80){r.m=80;r.dir=-1;}if(r.m<0){r.m=0;r.dir=1;}
    r.f.x=h.x-r.f.dir*(r.f.big?10:6);r.f.y=h.y;r.t+=dt;
    if(rt.isAuto()&&!r.done){const want=r.z0+r.zw/2,bad=rt.auto&&rt.err&&!rt.turn.missed&&r.f&&!this.matches(r.f)?false:false;if(Math.abs(r.m-want)<r.zw/2-2&&r.t>0.25)this.onAct();}
    if(r.t>6&&!r.done)this.away();}}
 };
 g.bite=function(f){const h=this.hook,lv=this.level;h.state='hooked';h.fish=f;f.state='hooked';Sound.pop();this.splash(h.x,h.y);
  this.reel={f,m:0,dir:1,speed:(f.big?95:80)*Math.min(1.3,this.rt.speed()),zw:f.big?16:22,z0:rnd(20,56),hits:0,need:f.big?2:1,t:0};};
 /* steer to the wanted fish's mouth, around the others */
 g.autopilot=function(dt){const rt=this.rt,h=this.hook,o=this.order,A=this.auto;if(!o)return[0,0];
  if(A.word!==o){A.word=o;A.wrong=rt.auto&&rt.err&&!(rt.turn&&rt.turn.demo)&&Math.random()<rt.err;}
  let tgt=null,best=1e9;for(const f of this.fish){if(f.state!=='swim')continue;const ok=this.matches(f);if(A.wrong?ok:!ok)continue;const mouth=f.x+f.dir*(f.big?10:6),ahead=Math.max(TIPX+10,Math.min(W-10,mouth+f.dir*Math.min(40,Math.abs(mouth-h.x)+12)));if((f.dir>0&&mouth>W-14)||(f.dir<0&&mouth<TIPX+14))continue;
   /* wait in front of the fish: aim where its mouth will be, unless the hook is already right in its path */
   const inPath=Math.abs(f.y-h.y)<3&&(h.x-mouth)*f.dir>0&&(h.x-mouth)*f.dir<60,mx=inPath?h.x:ahead,d=Math.hypot(mx-h.x,f.y-h.y)+Math.abs(mouth-h.x)*0.3;if(d<best){best=d;tgt={x:mx,y:f.y};}}
  if(!tgt)return[0,0];let dx=tgt.x-h.x,dy=tgt.y-h.y;
  for(const f of this.fish){if(f.state!=='swim'||this.matches(f)!==!!A.wrong)continue;if(Math.abs(f.x-h.x)<24&&Math.abs(f.y-h.y)<14){dy+=f.y>h.y?-30:30;}}
  return[Math.abs(dx)>2?Math.sign(dx):0,Math.abs(dy)>2?Math.sign(dy):0];};
 /* the painted fish (assets/world/fish-<colour>.png, from the 18 Dec props sheet; Daniel: "the fish are weird"), facing right
    in the picture; small 16x11, big 30x20, centred on x,y. The code-drawn fish below stays as the fallback. */
 const NAME={};for(const k in COLS)NAME[COLS[k]]=k;
 function fishPic(c,x,y,col,big,dir){const n=NAME[col],im=n&&MiniGames.lib.pic('assets/world/fish-'+n+'.png');if(!im)return false;
  const w=big?30:16,h=Math.round(w*im.naturalHeight/im.naturalWidth);c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  c.translate(Math.round(x),Math.round(y));if(dir<0)c.scale(-1,1);c.drawImage(im,-w/2,-h/2,w,h);c.restore();c.imageSmoothingEnabled=false;return true;}
 function fishPx(c,x,y,col,big,dir,t){if(fishPic(c,x,y,col,big,dir))return;const s=big?2:1,ox=Math.round(x),oy=Math.round(y),fl=dir>0;
  const m=["....kkkk.....","..kkcccckk..k",".kccwcccccckk","kcckkcccccck.","kcccccccccck.",".kccccccccckk","..kkcccckk..k","....kkkk....."];
  const p={k:K,c:col,w:'#fff'};if(col==='#2b2b2b')p.k='#5a606c';
  c.save();c.translate(ox,oy);c.scale(fl?-s:s,s);
  for(let j=0;j<m.length;j++)for(let i=0;i<m[j].length;i++){const ch=m[j][i];if(ch==='.')continue;c.fillStyle=ch==='w'?'#fff':ch==='k'?p.k:col;if(ch==='w'){c.fillRect(i-6.5,j-4,1,1);c.fillStyle=K;c.fillRect(i-5.5,j-4,1,1);}else c.fillRect(i-6.5,j-4,1,1);}
  c.restore();}
 g.draw=function(c,t){
  const rt=this.rt,h=this.hook,o=this.order,lv=this.level,turn=rt.turn;
  /* sky, the harbour and the far shore */
  const pic=seaPic();if(pic){c.imageSmoothingEnabled=false;c.drawImage(pic,0,0,W,H);}else{
  R(c,0,0,W,SURF,'#a9d8f0');R(c,0,SURF-14,W,14,'#c4e4f2');
  for(const [bx,bh,col] of [[120,18,'#cfd8e0'],[138,26,'#bcc8d2'],[160,14,'#d6dde4'],[230,22,'#bcc8d2'],[252,30,'#cfd8e0'],[276,16,'#d6dde4']]){R(c,bx,SURF-bh,18,bh,col);for(let y=SURF-bh+3;y<SURF-2;y+=5)for(let x=bx+3;x<bx+16;x+=5)R(c,x,y,2,2,'#eef3f6');}
  /* the water */
  for(let y=SURF;y<SAND;y++){const k=(y-SURF)/(SAND-SURF);R(c,0,y,W,1,k<0.33?'#4f9ed6':k<0.66?'#3c86c0':'#2f6fa8');}
  for(let i=0;i<W;i+=12){const yy=SURF+Math.round(Math.sin(t*2+i/20));R(c,i,yy,7,1,'#d8eef7');}
  c.globalAlpha=0.12;for(const rx of [100,170,240])R(c,rx+Math.round(Math.sin(t+rx)*4),SURF,6,SAND-SURF,'#fff');c.globalAlpha=1;
  R(c,0,SAND,W,H-SAND,'#e8d49a');for(let x=4;x<W;x+=9)R(c,x,SAND+3+(x%3),2,1,'#d4bc7a');}
  if(!pic)for(const sx of [96,150,212,286]){const sw=Math.round(Math.sin(t*1.5+sx)*2);for(let k=0;k<4;k++)R(c,sx+(k%2?sw:0),SAND-6-k*5,2,6,'#2e7d4f');}
  /* rubbish on the sea bed */
  for(const j of this.junk){const im=MiniGames.lib.pic('assets/world/junk-'+(j.kind==='shoes'?'boot':'bottle')+'.png');
   if(im){const w=j.kind==='shoes'?16:18,h=Math.round(w*im.naturalHeight/im.naturalWidth);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,Math.round(j.x-w/2),Math.round(j.y+5-h),w,h);c.imageSmoothingEnabled=false;}
   else drawIcon(c,{id:j.kind,t:j.kind},j.x-6,j.y-6,1);}
  /* fish */
  for(const f of this.fish)fishPx(c,f.x,f.y,f.w.col,f.big,f.dir,t);
  /* the pier, Uncle Chan and her with the rod */
  if(!pic){R(c,0,SURF-6,70,6,K);R(c,0,SURF-5,69,4,'#a8743f');for(let x=8;x<68;x+=14){R(c,x,SURF,4,SAND-SURF,K);R(c,x+1,SURF,2,SAND-SURF,'#7a4e2a');}}
  const DY=pic?46:SURF-6; /* the painted pier stands higher */
  /* on the painted pier they stand small, so the hearts and the R and H keys above them never cover their faces */
  const BIG=!pic,ch=hopY(this.chanHop);person(c,14,DY,this.host||CHAN,ch,false,BIG);if(!pic){R(c,4,SURF-16,10,10,K);R(c,5,SURF-15,8,9,'#85aacc');}
  person(c,44,DY,PAL.me,0,false,BIG);
  c.strokeStyle=K;c.lineWidth=1.5;c.beginPath();c.moveTo(48,DY-(BIG?20:10));c.lineTo(TIPX,TIPY);c.stroke();c.lineWidth=1;
  c.strokeStyle='#f3f5f6';c.beginPath();c.moveTo(TIPX+0.5,TIPY);c.lineTo(Math.round(h.x)+0.5,Math.round(h.y)-3);c.stroke();
  R(c,h.x-1,h.y-4,2,2,'#e03a2a');R(c,h.x,h.y-2,1,4,'#c9c9c9');R(c,h.x-2,h.y+1,3,1,'#c9c9c9');R(c,h.x-2,h.y,1,1,'#c9c9c9');
  /* what Uncle Chan wants */
  /* never like with like (rulebook 10.3): the order is written, the fish are the pictures; his picture only in Watch, a hint or after a miss */
  if(o&&turn){const showPic=turn.demo||turn.hint||o.show>0,showText=rt.written(turn)||o.show>0,lab=(o.size?o.size+' ':'')+o.word.t+' fish',
    bw=(showText?Math.ceil(txtW(c,lab,10,true))+12:40)+(showPic?30:0),bx=80,by=32;
   frame(c,bx,by,bw,26,'#fff');R(c,bx-3,by+16,4,3,K);R(c,bx-1,by+17,2,1,'#fff');
   if(showPic)fishPx(c,bx+15,by+13,o.word.col,o.size?o.size==='big':false,1,t);
   if(showText)wtxt(c,lab,bx+(showPic?30:0)+(bw-(showPic?30:0))/2,by+13,K,10);else listenIcon(c,bx+(showPic?32:6),by+4,rt.speaking>0,rt.t);
   rt.bubbles[showPic?'pic':showText?'text':'listen']=(rt.bubbles[showPic?'pic':showText?'text':'listen']|0)+1;
  }
  /* the reel bar while a fish fights */
  const r=this.reel;if(r){const rx=Math.max(80,Math.min(W-92,h.x-42)),ry=Math.max(SURF+4,h.y-30);frame(c,rx,ry,84,10,'#fdf8ec');R(c,rx+2+r.z0,ry+2,r.zw,6,'#7ec850');R(c,rx+2+Math.round(r.m),ry-1,2,12,K);
   for(let i=0;i<r.need;i++)R(c,rx+86+i*5,ry+2,3,6,i<r.hits?'#ffd43b':'#c9c4b6');if(!rt.isAuto())keycap(c,rx+86+r.need*5+2,ry-2,'E',false,true,t);}
  if(this.sayT>0&&this.say){const sw=Math.min(236,txtW(c,this.say,9,true)+14);frame(c,4,SURF+4,sw,16,'#fff8d6');wtxt(c,this.say,4+sw/2,SURF+12,K,9);}
 };
 return g;
});
})();
