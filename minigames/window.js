/* EnglishTown mini-game: Window Dresser (Lumi boutique, with Coco). January pick, idea 237 (plans/minigame-ideas.md).
   Coco wants the shop window dressed: "Can you put the red dress in the window?" She taps the right piece on the rail and it
   goes onto the dummy in the window. People outside stop and look when the window gets better.
   Level 1: the clothes word only ("the dress"), every piece on the rail a different kind. From level 2 the order has a colour
   too, and the rail holds the same piece in other colours and other pieces in the same colour (tricky choices, rulebook 10.4).
   Each order tests one word (the turn's word: a piece or a colour) for the heart; the other word is still recorded (rt.test).
   On the rulebook (plans/minigame-rulebook.md): the runner gives the clock, hearts, speed, levels, taps and keys.
   Levels: 1 written, 4 pieces; 2 colour and piece, written in the first half, 5 pieces; 3 voice only, 6 pieces.
   Words: clothes and colours from the curriculum (takes), never typed here. Needs minigames.js and callkit.js first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register||!MiniGames.call)return;
const {W,H,K,R,txt,wtxt,frame,glow,rnd,pick,shuffle,person,hopY,Sound,CUST}=MiniGames.lib;
const CALL=MiniGames.call,PAINT=CALL.PAINT,KINDS=CALL.CLOTHES;
const SLOT={hat:'head',cap:'head',shirt:'top',coat:'top',dress:'dress',skirt:'legs',pants:'legs',shoes:'feet',socks:'feet',bag:'hand',scarf:'neck'};
const AT={head:[252,30],neck:[252,54],top:[252,58],dress:[252,62],legs:[252,82],feet:[252,124],hand:[226,84]};
/* the painted shop window and dress form (tools/gen/jan-fixes-2026-12-18.json "window-scene" and "mannequin", cut to 2x):
   the window fills x 206-316, y 22-158; its glass is GLASS; the dress form stands on the display box, centred on MQ.x.
   Until both have loaded, the code-drawn window and dummy show. */
const WINDOW='assets/world/window-scene.png',MANNEQUIN='assets/world/mannequin.png',GLASS=[223,44,77,81],MQ={x:261,y:45};
const PAINTED=()=>!!(MiniGames.lib.pic(WINDOW)&&MiniGames.lib.pic(MANNEQUIN));
/* where each piece goes on the dress form: a hat on its neck, shoes and the bag on the display box at its foot */
const AT2={head:[261,34],neck:[261,52],top:[261,54],dress:[261,57],legs:[261,85],feet:[261,117],hand:[234,113]};
const COCO={k:K,h:'#3b2418',s:'#f5d2b8',p:'#ef8fb4',b:'#3d405b',sheet:'boutique-owner'};
const LINE1=x=>['Can you put the '+x+' in the window?',"Let's put the "+x+' in the window.'],LINE2=(c,x)=>['Can you put the '+c+' '+x+' in the window?'];

MiniGames.titles.window='Window Dresser';
MiniGames.register('window',function(){
 const g={voice:'coco',rulebook:true,controls:'tap',clock:[0,15,15,14],cfg:{warm:2,rush:8},minWords:4,maxWords:10,title:'WINDOW DRESSER',hintKey:true,
  card:{art:'boutique-owner',host:'Coco',goal:'Dress the shop window.'}};
 g.makeWords=function(list,ctx,opts){const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.cfg={warm:2,rush:[0,10,11,12][lv]};this.n=[0,4,5,6][lv];
  const T=MiniGames.lib.takeWords,items=T(list,ctx,{takes:['clothes'],n:lv>1?5:6,only:w=>!!SLOT[w.id]});
  this.items=items;this.cols=T(list,ctx,{takes:['colour'],n:4,only:w=>!!PAINT[w.id]});
  return lv>1?items.concat(this.cols):items;};
 g.init=function(rt){this.rt=rt;this.order=null;this.rail=[];this.on={};this.wait=0.5;this.auto={};this.sayT=0;this.cocoHop=0;this.walk=[];this.next=0;this.stars=0;};
 g.sp=function(){return Math.max(0.6,this.rt.speed());};
 g.drawHelp=function(){};
 g.onHear=function(){if(this.order)this.rt.say(this.order.said,this.rt.dir.slow);};
 g.onHint=function(){if(!this.order)return;this.rt.hint();this.order.glow=1.6;};
 g.isCol=function(w){return !!PAINT[w.id]&&!SLOT[w.id];};
 /* the order: the turn's word plus, from level 2, a word of the other kind */
 g.newOrder=function(t){const lv=this.level,w=t.word;let item,col;
  if(this.isCol(w)){col=w;item=pick(this.items);}else{item=w;col=lv>1?pick(this.cols):pick(this.cols.length?this.cols:[{id:'red',t:'red'}]);}
  const ask=lv>1,x=item.t,said=ask?pick(LINE2(col.t,x)):pick(LINE1(x));
  /* the rail: the right piece, then the tricky ones */
  const key=(i,c)=>i+'|'+c,have=new Set([key(item.id,col.id)]),rail=[{id:key(item.id,col.id),item:item.id,col:col.id}];
  const add=(i,c)=>{const k=key(i,c);if(rail.length>=this.n||have.has(k)||!PAINT[c]||!SLOT[i])return;if(!ask&&rail.some(r=>r.item===i))return;have.add(k);rail.push({id:k,item:i,col:c});};
  const others=this.rt.choices(item,6,this.items).map(v=>v.id).concat(shuffle(this.items.map(v=>v.id))),ocols=shuffle(this.cols.map(v=>v.id).filter(c=>c!==col.id)).concat(shuffle(Object.keys(PAINT)));
  if(ask){add(item.id,ocols[0]);add(others[0],col.id);if(this.level>2)add(item.id,ocols[1]);add(others[1]||others[0],col.id);}
  for(let k=0;rail.length<this.n&&k<40;k++)add(others[k%others.length]||pick(KINDS),ask?ocols[k%ocols.length]:pick(Object.keys(PAINT)));
  for(let k=0;rail.length<this.n&&k<40;k++)add(pick(KINDS),pick(Object.keys(PAINT)));
  this.rail=shuffle(rail).map((r,i)=>Object.assign(r,{x:10+i*31,y:64,shake:0,gone:0}));
  this.order={word:w,item,col,ask,said,glow:0,done:0,tries:{}};this.auto={};this.rt.say(said,t.slow||this.rt.dir.slow);};
 g.targets=function(){const o=this.order;if(!o||o.done||!this.rt.turn||this.rt.turn.done)return [];return this.rail.filter(r=>!r.gone).map(r=>({id:r.id,x:r.x-2,y:r.y-6,w:28,h:34}));};
 g.pick=function(id){const rt=this.rt,o=this.order,turn=rt.turn;if(!o||o.done||!turn||turn.done)return;const r=this.rail.find(v=>v.id===id);if(!r||r.gone)return;
  const itemOk=r.item===o.item.id,colOk=!o.ask||r.col===o.col.id,mine=this.isCol(o.word)?colOk:itemOk;
  if(itemOk&&colOk){rt.test(o.item.id,true);if(o.ask)rt.test(o.col.id,true);r.gone=1;this.place(r);Sound.pick();rt.fxRight(r.x+12,r.y+12);if(turn.special)rt.fxHearts(r.x+12,r.y);
   CALL.say(this,pick(['Perfect!','Oh, that looks great!','Lovely!']));this.cocoHop=0.3;o.done=1;rt.endTurn();this.wait=1.0/this.sp();this.walk.push({x:330,stop:1,t:0,pal:pick(CUST),look:2.2});return;}
  if(o.tries[id])return;o.tries[id]=1;r.shake=0.5;rt.fxWrong(r.x+12,r.y+12);
  /* an English mistake: the turn's own word costs the heart; the other word is recorded, and costs time */
  if(!itemOk)rt.test(o.item.id,false);if(o.ask&&!colOk)rt.test(o.col.id,false);
  if(!mine)Sound.boing();else if(!turn.missed)rt.markMiss();else Sound.boing();
  CALL.say(this,'Hmm, not that one.');};
 g.place=function(r){const s=SLOT[r.item];if(s==='dress'){delete this.on.top;delete this.on.legs;}if(s==='top'||s==='legs')delete this.on.dress;this.on[s]={item:r.item,col:r.col,t:0};};
 g.onTimeUp=function(turn){const o=this.order;if(o){o.glow=1.6;o.done=1;}CALL.say(this,'It was this one. Never mind!',1.6);this.rt.endTurn(turn);this.wait=1.6;};
 g.update=function(dt){const rt=this.rt;if(this.sayT>0)this.sayT-=dt;if(this.cocoHop>0)this.cocoHop-=dt;
  this.rail.forEach(r=>{if(r.shake>0)r.shake-=dt;});if(this.order&&this.order.glow>0)this.order.glow-=dt;
  for(const k in this.on)this.on[k].t+=dt;
  /* people walk past outside the window, faster as the round speeds up; a better window makes them stop */
  this.next-=dt*this.sp();if(this.next<=0){this.next=rnd(2.5,4.5);this.walk.push({x:330,pal:pick(CUST),t:0});}
  this.walk.forEach(p=>{p.t+=dt;if(p.stop&&p.x<=262&&p.look>0){p.look-=dt;return;}p.x-=dt*22*this.sp();});this.walk=this.walk.filter(p=>p.x>200);
  const o=this.order;
  if(!o||o.done){this.wait-=dt;if(this.wait<=0&&!rt.noMore){const t=rt.nextTurn();if(t)this.newOrder(t);else this.order=null;}}
  if(o&&!o.done&&rt.isAuto()){const right=this.rail.find(r=>r.item===o.item.id&&(!o.ask||r.col===o.col.id));if(right)CALL.auto(rt,this.auto,dt,right.id,this.rail.map(r=>r.id),id=>this.pick(id));}};
 g.drawDummy=function(c,t){const x=252,mq=PAINTED()&&MiniGames.lib.pic(MANNEQUIN);
  if(mq){/* the painted dress form standing on the display box (18 Dec Gemini picture, 2x) */
   c.save();c.imageSmoothingEnabled=false;c.drawImage(mq,MQ.x-mq.naturalWidth/4,MQ.y,mq.naturalWidth/2,mq.naturalHeight/2);c.restore();
   const order=['legs','feet','dress','top','neck','hand','head'];
   for(const s of order){const p=this.on[s];if(!p)continue;const a=AT2[s],pop=p.t<0.25?Math.round((0.25-p.t)*20):0;
    const sc=s==='dress'?3:s==='top'||s==='legs'?3:2;CALL.clothes(c,p.item,PAINT[p.col],a[0]-6*sc,a[1]-pop,sc);}
   return;}
  R(c,x-1,128,3,22,'#6b4a2e');R(c,x-10,148,22,4,K);R(c,x-9,149,20,2,'#8a6a4a');
  R(c,x-6,34,13,15,K);R(c,x-5,35,11,13,'#efe2cc');R(c,x-2,49,5,5,'#e6d6bc');
  R(c,x-12,54,25,30,K);R(c,x-11,55,23,28,'#efe2cc');R(c,x-9,84,8,40,K);R(c,x+2,84,8,40,K);R(c,x-8,84,6,39,'#efe2cc');R(c,x+3,84,6,39,'#efe2cc');
  R(c,x-16,56,4,26,'#e6d6bc');R(c,x+13,56,4,26,'#e6d6bc');
  const order=['legs','feet','dress','top','neck','hand','head'];
  for(const s of order){const p=this.on[s];if(!p)continue;const a=AT[s],pop=p.t<0.25?Math.round((0.25-p.t)*20):0;
   const sc=s==='dress'?3:s==='top'||s==='legs'?3:2;CALL.clothes(c,p.item,PAINT[p.col],a[0]-6*sc,a[1]-pop,sc);}};
 g.draw=function(c,t){const rt=this.rt,o=this.order;
  /* Lumi: pink walls, a wooden floor, the rail on the left, the big shop window on the right */
  /* the painted Lumi (the same room as Coco's lessons) behind the rail; code drawing until it has loaded */
  if(!CALL.room(c,'room-lumi')){
  R(c,0,0,W,H,'#f6e3ea');for(let x=0;x<W;x+=16)R(c,x,0,1,140,'#efd5df');R(c,0,140,W,40,'#c8945c');for(let x=0;x<W;x+=24)R(c,x,140,1,40,'#b8844e');R(c,0,140,W,1,'#8a5a32');
  R(c,6,30,190,6,'#e8bc42');wtxt(c,'LUMI',100,33,'#8e1c22',9);}
  else{/* the shop window stands in the right-hand corner: a little wall around it */R(c,200,26,W-200,H-26,'#f1d3de');for(let x=204;x<W;x+=8)R(c,x,26,1,H-26,'#e8c3d1');R(c,200,26,1,H-26,'#c99aac');}
  /* the window, the street outside, and the dummy */
  const ws=PAINTED()&&MiniGames.lib.pic(WINDOW);
  if(ws){c.save();c.imageSmoothingEnabled=false;c.drawImage(ws,206,22,110,136);c.restore();
   /* people outside, seen through the glass */
   c.save();c.beginPath();c.rect(GLASS[0],GLASS[1],GLASS[2],GLASS[3]);c.clip();c.globalAlpha=0.9;
   this.walk.forEach(p=>person(c,p.x,132,p.pal,p.stop&&p.look>0&&p.look<2?hopY((p.look%0.6)/2):0,true,true));c.globalAlpha=1;
   this.walk.forEach(p=>{if(p.stop&&p.look>0&&p.x<=262){R(c,p.x-4,92,9,8,K);R(c,p.x-3,93,7,6,'#fff');R(c,p.x-2,94,2,2,'#e84a5f');R(c,p.x+1,94,2,2,'#e84a5f');R(c,p.x-1,96,3,2,'#e84a5f');}});
   c.restore();}
  else{
  frame(c,206,30,110,124,'#cfe6f0','#6b4a2e');R(c,208,128,106,24,'#b9b2a4');R(c,208,128,106,1,'#8a8478');
  c.save();c.beginPath();c.rect(208,32,106,120);c.clip();
  this.walk.forEach(p=>person(c,p.x,148,p.pal,p.stop&&p.look>0&&p.look<2?hopY((p.look%0.6)/2):0,true,true));
  this.walk.forEach(p=>{if(p.stop&&p.look>0&&p.x<=262){R(c,p.x-4,112,9,8,K);R(c,p.x-3,113,7,6,'#fff');R(c,p.x-2,114,2,2,'#e84a5f');R(c,p.x+1,114,2,2,'#e84a5f');R(c,p.x-1,116,3,2,'#e84a5f');}});
  c.restore();
  c.globalAlpha=0.25;R(c,214,34,4,110,'#fff');R(c,300,34,3,110,'#fff');c.globalAlpha=1;
  /* a striped awning over the window and a little display box under the dummy */
  for(let i=0;i<9;i++){R(c,206+i*12,24,12,8,i%2?'#fff4f7':'#e889a8');R(c,206+i*12,32,12,2,i%2?'#e8dde0':'#c86a8a');}R(c,205,23,112,1,K);R(c,205,34,112,1,K);
  for(let i=0;i<9;i++)R(c,206+i*12+(i%2?0:1),34,10,1,i%2?'#fff4f7':'#e889a8');}
  this.drawDummy(c,t);
  /* the rail with its hangers */
  /* a pale display board behind the rail, so the clothes read against the painted shop */
  c.globalAlpha=0.82;R(c,9,53,186,50,'#fdf1f5');c.globalAlpha=1;R(c,9,103,186,2,'#d9a9bb');
  R(c,6,50,192,3,K);R(c,7,51,190,1,'#e8bc42');R(c,6,50,3,90,'#b08a3e');R(c,195,50,3,90,'#b08a3e');R(c,3,138,9,3,K);R(c,192,138,9,3,K);
  this.rail.forEach(r=>{if(r.gone)return;const sx=r.x+(r.shake>0?(Math.floor(r.shake*30)%2?1:-1):0);R(c,sx+11,52,2,6,K);R(c,sx+4,58,16,2,K);
   CALL.clothes(c,r.item,PAINT[r.col],sx,r.y,2);if(o&&o.glow>0&&r.item===o.item.id&&(!o.ask||r.col===o.col.id))glow(c,sx-2,r.y-6,28,34,t*2);});
  /* Coco by the rail */
  person(c,40,150,COCO,hopY(this.cocoHop),false,true);
  if(o&&!o.done)CALL.bubble(c,rt,o.said,o.item,{x:104,picW:16,drawPic:(c,x,y)=>CALL.clothes(c,o.item.id,PAINT[o.col.id],x,y+1,1)});
  CALL.sayDraw(c,this);};
 g.allLines=function(D){const out=[],C=Object.keys(PAINT).filter(c=>D&&D[c]),I=KINDS.filter(i=>D&&D[i]);
  I.forEach(i=>{const x=D[i].t;LINE1(x).forEach(l=>out.push(['coco',l]));C.forEach(c=>LINE2(D[c].t,x).forEach(l=>out.push(['coco',l])));});return out;};
 return g;
});
})();
