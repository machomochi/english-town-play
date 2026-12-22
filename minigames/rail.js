/* EnglishTown mini-game: Collection Rail (the tailor, with Mrs Yip). January pick, idea 262 (plans/mini-games/minigame-ideas.md).
   The finished clothes go round on a moving rail in clear covers, as at a dry cleaner's. A customer comes to the counter:
   "I've come for my big coat." She taps the right piece as it goes by; the rail stops and the piece comes down to the counter.
   The rail turns faster through the round (rt.speed()), so she has to listen, look and be quick.
   Level 1: the clothes word only, every piece a different kind. From level 2: big or small too, and the rail carries the same
   piece in both sizes. The turn's word (a piece or a size) costs the heart; the other is recorded too (rt.test).
   On the rulebook (plans/mini-games/minigame-rulebook.md): the runner gives the clock, hearts, speed, levels, taps and keys.
   Levels: 1 written, 4 pieces; 2 written in the first half of the round, 5 pieces; 3 voice only, 6 pieces.
   Words: the tailor's clothes and big, small from the curriculum (takes), never typed here. Needs minigames.js and callkit.js. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register||!MiniGames.call)return;
const {W,H,K,R,txt,wtxt,frame,glow,rnd,pick,shuffle,person,hopY,Sound,CUST}=MiniGames.lib;
const CALL=MiniGames.call,PAINT=CALL.PAINT;
const KINDS=new Set(['coat','skirt','pants','scarf','shirt','dress']);
const SIZE=new Set(['big','small']);
const YIP={k:K,h:'#2b2b2b',s:'#f0c9a0',p:'#b0527a',b:'#3a3a3a',sheet:'grandma'};
const RY=40;   /* the rail */
function voiceOf(s){let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return (h&1)?'lee':'nar';}
const LINE1=x=>["I've come for my "+x+'.',"Hello! I'm here for my "+x+'.'],LINE2=(z,x)=>["I've come for my "+z+' '+x+'.','Hi! Can I have my '+z+' '+x+', please?'];

MiniGames.titles.rail='Collection Rail';
MiniGames.register('rail',function(){
 const g={voice:'yip',rulebook:true,controls:'tap',clock:[0,16,15,14],cfg:{warm:2,rush:8},minWords:4,maxWords:9,title:'COLLECTION RAIL',hintKey:true,
  card:{host:'Mrs Yip',goal:'Find the clothes each customer comes for.'}};
 g.makeWords=function(list,ctx,opts){const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.cfg={warm:2,rush:[0,8,9,10][lv]};this.n=[0,4,5,6][lv];
  const T=MiniGames.lib.takeWords;this.items=T(list,ctx,{takes:['clothes'],n:lv>1?4:5,only:w=>KINDS.has(w.id)});
  this.sizes=lv>1?T(list,ctx,{takes:['describing'],n:2,only:w=>SIZE.has(w.id)}):[];
  return this.items.concat(this.sizes);};
 g.init=function(rt){this.rt=rt;this.ord=null;this.rail=[];this.off=0;this.wait=0.6;this.auto={};this.sayT=0;this.hop=0;this.stopT=0;this.down=null;};
 g.sp=function(){return Math.max(0.6,this.rt.speed());};
 g.drawHelp=function(){};
 g.onHear=function(){if(this.ord){const v=this.rt.voice;this.rt.voice=this.ord.voice;this.rt.say(this.ord.said,this.rt.dir.slow);this.rt.voice=v;}};
 g.onHint=function(){if(!this.ord)return;this.rt.hint();this.ord.glow=1.6;};
 g.isSize=function(w){return SIZE.has(w.id);};
 g.newOrder=function(t){const lv=this.level,w=t.word;let item,big=Math.random()<0.5;
  if(this.isSize(w)){big=w.id==='big';item=pick(this.items);}else item=w;
  const ask=lv>1,zw=window.DATA&&DATA.WORDS[big?'big':'small'],said=ask?pick(LINE2(zw?zw.t:(big?'big':'small'),item.t)):pick(LINE1(item.t));
  /* the pieces on the rail: the right one, the same piece in the other size, the pieces she mixes up */
  const key=(i,b)=>i+(b?'+':'-'),have=new Set([key(item.id,big)]),list=[{id:key(item.id,big),item:item.id,big}];
  const add=(i,b)=>{const k=key(i,b);if(list.length>=this.n||have.has(k)||!KINDS.has(i))return;if(!ask&&list.some(r=>r.item===i))return;have.add(k);list.push({id:k,item:i,big:b});};
  if(ask)add(item.id,!big);
  const others=this.rt.choices(item,6,this.items).map(v=>v.id).concat(shuffle([...KINDS]));
  for(let k=0;list.length<this.n&&k<30;k++)add(others[k%others.length],ask?(k%2?big:!big):Math.random()<0.5);
  const cols=shuffle(Object.keys(PAINT));this.rail=shuffle(list).map((r,i)=>Object.assign(r,{col:cols[i%cols.length],shake:0}));
  this.loop=Math.max(380,this.rail.length*64);this.off=Math.random()*this.loop;
  this.ord={word:w,item,big,ask,said,voice:voiceOf(said),pal:pick(CUST),glow:0,done:0,x:340,tried:{}};this.auto={};
  const v=this.rt.voice;this.rt.voice=this.ord.voice;this.rt.say(said,t.slow||this.rt.dir.slow);this.rt.voice=v;};
 g.pos=function(r,i){const x=((this.off+i*this.loop/this.rail.length)%this.loop)-30;return x;};
 g.box=function(r,i){const x=this.pos(r,i),s=r.big?3:2;return {x:Math.round(x-6*s-3),y:RY+6,w:12*s+6,h:12*s+12};};
 g.targets=function(){const o=this.ord;if(!o||o.done||!this.rt.turn||this.rt.turn.done)return [];
  return this.rail.map((r,i)=>Object.assign({id:r.id},this.box(r,i))).filter(b=>b.x>-10&&b.x+b.w<330).map(b=>b.w<25?Object.assign(b,{x:b.x-(25-b.w)/2,w:25}):b);};
 g.pick=function(id){const rt=this.rt,o=this.ord,turn=rt.turn;if(!o||o.done||!turn||turn.done)return;const i=this.rail.findIndex(r=>r.id===id);if(i<0)return;const r=this.rail[i],b=this.box(r,i);
  const itemOk=r.item===o.item.id,sizeOk=!o.ask||r.big===o.big,mine=this.isSize(o.word)?sizeOk:itemOk,zid=o.big?'big':'small';
  if(itemOk&&sizeOk){rt.test(o.item.id,true);if(o.ask)rt.test(zid,true);Sound.pick();rt.fxRight(b.x+b.w/2,b.y+10);if(turn.special)rt.fxHearts(b.x+b.w/2,b.y);
   CALL.say(this,pick(['Here you are!','There you go. All done!','Thank you, see you soon!']));this.hop=0.3;o.done=1;o.leave=0;this.stopT=1.0;this.down={r,x:b.x+b.w/2,t:0};
   this.rail.splice(i,1);rt.endTurn();this.wait=1.3/this.sp();return;}
  if(o.tried[id])return;o.tried[id]=1;r.shake=0.5;rt.fxWrong(b.x+b.w/2,b.y+10);
  if(!itemOk)rt.test(o.item.id,false);if(o.ask&&!sizeOk)rt.test(zid,false);
  if(!mine)Sound.boing();else if(!turn.missed)rt.markMiss();else Sound.boing();CALL.say(this,'No, that one is not mine.');};
 g.onTimeUp=function(turn){const o=this.ord;if(o){o.glow=1.6;o.done=1;o.leave=0;}this.stopT=1.6;CALL.say(this,'It was that one. Never mind!',1.6);this.rt.endTurn(turn);this.wait=1.6;};
 g.update=function(dt){const rt=this.rt;if(this.sayT>0)this.sayT-=dt;if(this.hop>0)this.hop-=dt;
  this.rail.forEach(r=>{if(r.shake>0)r.shake-=dt;});
  /* the rail turns, faster as the round speeds up; it stops while a piece comes down */
  if(this.stopT>0)this.stopT-=dt;else if(this.rail.length)this.off=(this.off+dt*26*this.sp())%(this.loop||380);
  if(this.down){this.down.t+=dt*1.8;if(this.down.t>=1.6)this.down=null;}
  const o=this.ord;if(o){if(o.glow>0)o.glow-=dt;o.x+=(262-o.x)*Math.min(1,dt*3);if(o.done)o.leave+=dt;}
  if(!o||o.done){this.wait-=dt;if(this.wait<=0&&!rt.noMore&&!this.down){const t=rt.nextTurn();if(t)this.newOrder(t);else this.ord=null;}}
  /* self-play taps the right piece once it is well on screen */
  if(o&&!o.done&&rt.isAuto()){const i=this.rail.findIndex(r=>r.item===o.item.id&&(!o.ask||r.big===o.big));const b=i>=0?this.box(this.rail[i],i):null;
   if(b&&b.x>20&&b.x+b.w<240)CALL.auto(rt,this.auto,dt,this.rail[i].id,this.targets().map(t=>t.id),id=>this.pick(id));}};
 g.drawPiece=function(c,r,x,shake,t,lit){const s=r.big?3:2,w=12*s,sx=Math.round(x+(shake>0?(Math.floor(shake*30)%2?1:-1):0));
  R(c,sx-1,RY,2,6,K);R(c,sx-w/2+2,RY+6,w-4,2,K);CALL.clothes(c,r.item,PAINT[r.col],sx-w/2,RY+9,s);
  c.globalAlpha=0.28;R(c,sx-w/2-2,RY+7,w+4,w+6,'#e6f6ff');c.globalAlpha=1;R(c,sx-w/2-2,RY+7,1,w+6,'#9fc6dc');R(c,sx+w/2+1,RY+7,1,w+6,'#9fc6dc');
  if(lit)glow(c,sx-w/2-3,RY+6,w+6,w+12,t*2);};
 g.draw=function(c,t){const rt=this.rt,o=this.ord;
  /* the tailor's: striped wallpaper, the rail along the top, the counter, the door */
  /* Mrs Yip's painted shop (assets/world/bg-tailor.png, 18 Dec: wallpaper, panelling, cloth shelf, mirror, hat stand, door); code room as fallback */
  const own=CALL.room(c,'bg-tailor');
  if(!own){
  R(c,0,0,W,H,'#efe6d6');for(let x=0;x<W;x+=12)R(c,x,0,4,140,'#e6dbc6');R(c,0,140,W,40,'#a87444');for(let x=0;x<W;x+=22)R(c,x,140,1,40,'#986a3e');
  /* wood panelling under the wallpaper, the painted floor, a skirting board */
  R(c,0,96,W,44,'#b98a5a');for(let x=0;x<W;x+=40){R(c,x+4,100,32,34,'#a87444');R(c,x+4,100,32,1,'#8a5a32');R(c,x+4,133,32,1,'#d0a578');}R(c,0,95,W,2,'#7a4e2c');
  CALL.tile(c,'floor-wood',0,140,W,40);R(c,0,138,W,3,'#5e3a24');
  /* bolts of cloth on a shelf behind her, a full-length mirror, a hat stand and a plant (the game's own props) */
  R(c,96,104,124,3,'#5e3a24');[['#d8343a',102],['#2f6fd0',116],['#f2c230',130],['#2e9b57',144],['#ef8fb4',158],['#8e5ac8',172],['#f3f5f6',186],['#2b2b2b',200]].forEach(([col,x])=>{
   R(c,x,86,12,18,K);R(c,x+1,87,10,16,col);R(c,x+1,87,3,16,'rgba(255,255,255,0.25)');R(c,x+5,86,2,18,'rgba(0,0,0,0.15)');});
  CALL.prop(c,'mirror',250,138);CALL.prop(c,'hat-stand',230,138);CALL.prop(c,'plant-tall',12,140);}
  R(c,0,RY-3,W,3,K);R(c,0,RY-2,W,1,'#c9ced6');for(let x=8;x<W;x+=60){R(c,x,30,2,8,'#9aa3ad');}
  this.rail.forEach((r,i)=>{const x=this.pos(r,i);if(x<-30||x>350)return;this.drawPiece(c,r,x,r.shake,t,o&&o.glow>0&&r.item===o.item.id&&(!o.ask||r.big===o.big));});
  /* the piece she chose comes down to the counter */
  if(this.down){const d=this.down,e=Math.min(1,d.t),x=d.x+(150-d.x)*e;c.save();c.translate(0,Math.round(e*58));this.drawPiece(c,d.r,x,0,t,false);c.restore();}
  /* Mrs Yip at the counter, the customer in front of it */
  person(c,70,124,YIP,hopY(this.hop),false,true);
  R(c,20,118,200,6,K);R(c,20,119,199,4,'#c08a4e');R(c,20,119,199,1,'#e0aa6a');frame(c,24,124,192,22,'#8a5a32','#5e3a24');for(let x=34;x<210;x+=36)R(c,x,128,28,14,'#7a4e2c');
  /* on the counter: a tape measure, scissors, a pincushion */
  R(c,184,113,14,5,K);R(c,185,114,12,3,'#f2c230');for(let x=186;x<196;x+=2)R(c,x,114,1,2,K);R(c,196,116,22,2,'#f2c230');
  R(c,30,114,8,4,'#9aa3ad');R(c,36,112,3,3,K);R(c,38,115,3,3,K);R(c,40,113,10,1,'#c9ced6');
  R(c,206,111,9,7,K);R(c,207,112,7,5,'#d8343a');R(c,209,110,1,2,'#c9ced6');R(c,212,110,1,2,'#c9ced6');
  if(!own){frame(c,282,64,34,76,'#a0522d','#5e3a24');R(c,286,68,26,30,'#cfe6f0');}
  if(o){const lx=o.done?o.x+Math.min(1,o.leave)*80:o.x;person(c,lx,152,o.pal,0,true,true);}
  if(o&&!o.done)CALL.bubble(c,rt,o.said,o.item,{right:250,y:96,tail:'right'});
  CALL.sayDraw(c,this);};
 g.allLines=function(D){const out=[],add=s=>out.push([voiceOf(s),s]);[...KINDS].filter(i=>D&&D[i]).forEach(i=>{const x=D[i].t;LINE1(x).forEach(add);['big','small'].forEach(z=>LINE2(D[z]?D[z].t:z,x).forEach(add));});return out;};
 return g;
});
})();
