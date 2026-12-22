/* EnglishTown mini-game: Stock the Shelf (May's corner shop, also with Mr Ho's boxes; the same job at Mrs Yip's tailor shop
   and Coco's clothes shop).
   The delivery van has been. Open boxes stand on the floor and the shelves are half empty. May says where each thing goes:
   "Can you put the eggs next to the milk?" She takes the eggs out of the box and puts them down beside the milk, by dragging
   or with two taps, and the shop slowly fills up. Nobody walks and no clock runs (Daniel, 22 Dec 2026: the way of playing is
   modelled on the calm unpacking game from his list; the pictures, people, words and sounds are our own).
     - Two words to hear in every line: the thing, and what it goes next to. Both reach her word memory.
     - Any free place directly left or right of the right thing counts, on the same shelf.
     - "Next to" is shown (the example, and the light after a mistake), never tested: it is taught in June.
     - A wrong thing or a wrong place costs a heart, once a question; then the words show and the right thing or place lights up.
       Dropping something between two places, or putting it back in the box, costs nothing.
   Levels: 1 the line is written, 4 things in the boxes, 5 on the shelves; 2 written in the first half, 5 and 6; 3 only heard,
   6 and 8. Words come from the curriculum by kind (takes): goods a shop keeps on a shelf, or clothes.
   A calm game (g.calm): the one written exception to the rulebook's clock (plans/mini-games/minigame-rulebook.md).
   The picture fills the whole screen (view, see fitView in minigames.js). Needs minigames.js and parts.js first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register||!MiniGames.parts)return;
const L=MiniGames.lib,P=MiniGames.parts;
const {rnd,pick,shuffle,hopY,Sound,pic,takeWords}=L;
const {R,step,panel,text,textW,INK}=P;

/* ---------------- words and lines ---------------- */
/* named by what the picture shows: two eggs, a bunch of grapes, one apple */
const SHOWN={egg:'eggs',grape:'grapes',vegetable:'vegetables'};
const the=w=>'the '+(SHOWN[w.id]||w.t);
/* not on a storeroom shelf: drinks in a glass, bowls and plates of hot food, ice, raw meat and fish (milk is a bottle, so it stays) */
const NOT_HERE=new Set('rice noodles ice icecream cone soup toast coffee tea water juice straw chicken fish meat beef pork duck shrimp crab dumpling'.split(' '));
const goods=w=>['food','fruit','vegetable'].indexOf(w.group)>=0&&!NOT_HERE.has(w.id)||w.id==='milk';
const wear=w=>w.group==='clothes'&&!!w.thing; /* not "size", "long", "new" */
/* a line is two recordings, one after the other: "Can you put the eggs," + "next to the milk." (every pair on its own would be thousands) */
const FIRST=[w=>'Can you put '+the(w)+',',w=>"Let's put "+the(w)+','];
const SECOND=w=>'next to '+the(w)+'.';
const THANKS='Thank you! It all looks great!';
/* the thing is amber and what it goes next to is green: the words in the bubble, and the lights after a mistake or a hint */
const HOT={thing:'#b5560c',place:'#1f7a4a',thingLit:'#ffb01f',placeLit:'#7dff9a'};

/* ---------------- the place and the person ---------------- */
const A='assets/world/',C='assets/characters/';
/* floor: where the wall meets the floor in the painting; both rooms are paintings the town already uses */
const ROOMS={shop:{img:A+'bg-boxes.png',floor:307,wall:'#d9b48f',back:'#a9bfa6',beam:true},clothes:{img:A+'bg-tailor.png',floor:283,wall:'#f3e3c8',back:'#a9bfa6'}};
const WOODS=A+'bg-boxes.png'; /* the planks and posts are cut from this painting's own wood */
/* face: one picture; soft: the talking portrait, 6 frames (still, blink, half, open, happy, oops) */
const HOSTS={may:{name:'May',soft:C+'soft-may.png'},ho:{name:'Mr Ho',face:C+'face-ho.png'},yip:{name:'Mrs Yip',face:C+'face-yip.png'},coco:{name:'Coco',soft:C+'soft-boutique-owner.png'}};
const CLOTHES_SHOP={tailor:1,lumi:1,clothes:1,boutique:1};
const card=id=>'assets/cards/card-'+id+'.png';

const COLS=9,ROWS=3,THINGS=[0,4,5,6],START=[0,5,6,8],RUSH=[0,8,9,10];
/* where the first things stand: all with room beside them */
const FIRST_SPOTS=[1,4,7,COLS+2,COLS+5,COLS+7,COLS*2+1,COLS*2+4,COLS*2+7];

/* one row of pixels after another between two slanted edges, so a flap has pixel steps and not a soft line */
function slant(c,y,h,a0,b0,a1,b1,f){c.fillStyle=f;for(let i=0;i<h;i++){const k=h>1?i/(h-1):0,a=Math.round(a0+(a1-a0)*k),b=Math.round(b0+(b1-b0)*k);c.fillRect(a,y+i,b-a,1);}}
const BOX={front:'#cf9f63',top:'#e6bf86',in:'#6e4425',deep:'#4f2f1a',foot:'#a87642',tape:'#ecd6a6'};

MiniGames.titles.shelf='Stock the Shelf';
MiniGames.register('shelf',function(){
 const g={rulebook:true,calm:true,controls:'tap',outro:true,view:{minH:288},capX:348,cfg:{warm:2,rush:8},minWords:5,maxWords:9,title:'STOCK THE SHELF'};
 g.makeWords=function(list,ctx,opts){
  const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.cfg={warm:2,rush:RUSH[lv]};
  const D=(window.DATA&&DATA.WORDS)||{},pl=ctx&&ctx.place,of=x=>D[String(x&&typeof x==='object'?x.id:x)];
  const clothes=!!CLOTHES_SHOP[pl]||((ctx&&ctx.shopWords)||[]).some(x=>{const w=of(x);return w&&w.group==='clothes';});
  this.room=clothes?'clothes':'shop';this.voice=clothes?(pl==='tailor'?'yip':'coco'):ctx&&ctx.voice==='ho'?'ho':'may'; /* Mr Ho brings his boxes to the corner shop (jobs/old-town.js, market-lane.js) */
  this.host=HOSTS[this.voice];const goal='Listen. Put it on the right shelf.';
  this.card=this.voice==='may'?{art:'clerk',face:C+'spring-clerk.png',host:'May',goal}:{host:this.host.name,goal};
  /* a word of a later month only comes in when the caller or her own words are from that month */
  const month=Math.max(1,...[].concat(list||[],(ctx&&ctx.shopWords)||[],(ctx&&ctx.known)||[]).map(x=>{const w=of(x);return w&&w.month||1;}));
  return takeWords(list,ctx,{takes:clothes?['clothes']:['food','fruit','vegetable','drink'],n:START[lv]+2,only:w=>(w.month||1)<=month&&(clothes?wear(w):goods(w))});};

 g.init=function(rt){
  this.rt=rt;const ws=rt.words;[ROOMS[this.room].img,WOODS,this.host.soft||this.host.face].forEach(pic);ws.forEach(w=>pic(card(w.id)));
  this.cells=[];for(let i=0;i<COLS*ROWS;i++)this.cells.push({w:null,hop:0});
  this.box=[];for(let i=0;i<THINGS[this.level];i++)this.box.push({w:null,pop:0});
  const first=shuffle(ws).slice(0,Math.min(START[this.level],ws.length-1)),at=shuffle(FIRST_SPOTS);first.forEach((w,i)=>{this.cells[at[i]].w=w;});
  this.used={};this.held=null;this.fly=[];this.wait=0.4;this.autoT=0;this.mood='';this.moodT=0;this.shake=0;this.over=0;this.bub=null;this.bg=null;this.pat=0;
  this.fill(null,null);if(rt.vw)this.onView(rt.vw);
 };
 g.begin=function(){this.wait=0.3;};

 /* ---------------- where everything stands (again whenever the screen changes shape) ---------------- */
 g.onView=function(v){
  this.H=v.H;const fl=this.fl=Math.round(v.H-v.bot),ex=Math.max(0,fl-300),top=40+Math.round(v.top);
  this.base=Math.round(fl-6-ex*0.12);this.rim=this.base-31;                       /* the boxes: their foot and their open edge */
  const low=this.rim-49;this.pitch=Math.min(84,Math.floor((low-top)/ROWS));       /* three shelves, further apart on a taller screen */
  this.top=low-this.pitch*ROWS-Math.max(0,Math.round((low-top-this.pitch*ROWS)*0.3));
  this.x0=206;this.x1=636;this.cw=(this.x1-this.x0-14)/COLS;
  this.fy=this.top+this.pitch*ROWS+18;                                             /* the wall meets the floor just under the lowest shelf */
  /* the open boxes: two of them, side by side */
  const n=this.box.length,a=Math.ceil(n/2),W=k=>k*50+12;this.boxes=[{x:208,w:W(a),i:0,n:a},{x:208+W(a)+34,w:W(n-a),i:a,n:n-a}];
  this.bg=null;
 };
 g.cellAt=function(i){return {x:Math.round(this.x0+7+(i%COLS+0.5)*this.cw),y:this.top+(Math.floor(i/COLS)+1)*this.pitch-8};}; /* bottom middle of the thing that stands there */
 g.slotAt=function(i){const b=this.boxes.find(q=>i>=q.i&&i<q.i+q.n)||this.boxes[0];return {x:b.x+31+(i-b.i)*50,y:this.rim+7};};

 /* ---------------- the question ---------------- */
 g.beside=function(i,id){const c=i%COLS,cs=this.cells,is=k=>cs[k].w&&cs[k].w.id===id;return c>0&&is(i-1)||c<COLS-1&&is(i+1);};
 g.free=function(){return this.cells.map((q,i)=>q.w?-1:i).filter(i=>i>=0);};
 g.spots=function(id){return this.free().filter(i=>this.beside(i,id));};
 /* what the thing goes next to: something on a shelf with room beside it, not asked for lately, and with other free places to choose wrongly */
 g.place=function(thing){
  const free=this.free().length,seen={},all=[];this.cells.forEach(q=>{if(q.w&&!seen[q.w.id]&&q.w.id!==thing.id){seen[q.w.id]=1;const n=this.spots(q.w.id).length;if(n&&n<free)all.push(q.w);}});
  if(!all.length)return null;const least=Math.min(...all.map(w=>this.used[w.id]||0));return pick(all.filter(w=>(this.used[w.id]||0)<=least));};
 /* the boxes always hold the thing May asks for; the others are what she could mix it up with, often the thing it goes next to */
 g.fill=function(thing,place){
  const has=id=>this.box.some(b=>b.w&&b.w.id===id),put=(b,w)=>{b.w=w;b.pop=0.3;},empty=()=>pick(this.box.filter(b=>!b.w));
  /* never more in the boxes than the shelves can still take (3 at least), so the boxes can end empty */
  const room=Math.max(3,this.free().length),full=()=>this.box.filter(q=>q.w).length>=room;
  if(thing&&!has(thing.id))put(!full()&&empty()||pick(this.box.filter(b=>b.w)),thing);
  const more=[];if(place&&Math.random()<0.6)more.push(place);
  if(thing)more.push(...this.rt.choices(thing,this.box.length));more.push(...shuffle(this.rt.words));
  for(const w of more){const b=empty();if(!b||full())break;if(!has(w.id))put(b,w);}
 };
 /* the shelves are nearly full (many missed words came back): some things are sold, so there is always a real choice */
 g.sell=function(){const c=this.cells.map((q,i)=>i).filter(i=>this.cells[i].w);shuffle(c).slice(0,8).forEach(i=>{const p=this.cellAt(i);this.rt.poof(p.x,p.y-20);this.cells[i].w=null;});};
 g.ask=function(){
  const rt=this.rt,t=rt.nextTurn();if(!t){this.over=0.01;return;}
  t.thing=t.word;let pl=this.free().length>3?this.place(t.thing):null;for(let i=0;!pl&&i<4;i++){this.sell();pl=this.place(t.thing);}
  if(!pl){const i=pick(this.free().filter(k=>k%COLS)),w=pick(rt.words.filter(q=>q.id!==t.thing.id));this.cells[i].w=w;pl=w;}
  t.place=pl;this.used[pl.id]=(this.used[pl.id]||0)+1;this.fill(t.thing,pl);
  const a=t.demo?0:this.pat++%3===2?1:0;t.said=[FIRST[a](t.thing),SECOND(pl)];t.end=a?'.':'?';
  this.autoT=t.demo&&!rt.auto?0.6:0.2;this.tell();
 };
 g.tell=function(){const t=this.rt.turn;if(t&&t.said&&!t.done)this.rt.say(t.said,t.slow||this.rt.dir.slow);};
 g.onHear=g.tell;
 g.onHint=function(){const t=this.rt.turn;if(t&&!t.done&&!t.hint){t.help=true;this.rt.hint(t);}};
 g.helping=t=>!!t&&!t.done&&(t.demo||t.help||t.hint);

 /* ---------------- take it out, put it down ---------------- */
 const LIFT=16;
 g.take=function(i,x,y){const b=this.box[i];if(!b||!b.w)return false;if(this.held)this.back();const s=this.slotAt(i);this.held={w:b.w,i,x:s.x,y:s.y,tx:x==null?s.x:x,ty:y==null?s.y-LIFT:y};Sound.pick();return true;};
 /* back into its box: no harm done */
 g.back=function(){const h=this.held;if(!h)return;this.held=null;const s=this.slotAt(h.i);this.fly.push({w:h.w,box:h.i,x0:h.x,y0:h.y,x1:s.x,y1:s.y,t:0,d:0.18});};
 g.put=function(k){
  const rt=this.rt,h=this.held,t=rt.turn,q=this.cells[k];if(!h||!q||q.w||!t||t.done)return;
  const p=this.cellAt(k),okThing=h.w.id===t.thing.id,okPlace=this.beside(k,t.place.id);
  if(okThing&&okPlace){this.held=null;this.box[h.i].w=null;q.w=h.w;q.hop=0.3;this.setMood('happy',1);Sound.place();rt.fxRight(p.x,this.mark(p));
   if(!t.demo)rt.test(t.place.id,true);if(t.special)rt.fxHearts(p.x,p.y-40);rt.endTurn(t);this.wait=rt.auto?0.4:0.9;return;}
  /* wrong. The word that is marked is the one she got wrong: the thing, or what it goes next to */
  rt.fxWrong(p.x,this.mark(p));this.setMood('oops',1.2);this.shake=0.35;
  if(!t.missed&&!t.demo){if(okThing){rt.test(t.thing.id,true);t.word=t.place;if(!rt.dir.met.some(w=>w.id===t.place.id))rt.dir.met.push(t.place);}rt.markMiss(t);}
  t.help=true;if(okThing){const s=this.slotAt(h.i);h.tx=s.x;h.ty=s.y-LIFT;}else this.back();
 };
  /* the tick and the cross rise from here: under the buttons, also on the top shelf */
 g.mark=function(p){return Math.max(p.y-20,this.top+44);};
 g.setMood=function(m,s){this.mood=m;this.moodT=s;};

 /* ---------------- fingers, the mouse and keys ---------------- */
 const above=()=>window.PHONE?26:0; /* on a phone the thing rides above the finger, so the finger doesn't hide it */
 g.slotHit=function(x,y){for(let i=0;i<this.box.length;i++){const s=this.slotAt(i);if(Math.abs(x-s.x)<=25&&y>=s.y-54&&y<=this.fl)return i;}return -1;};
 /* the free place under a point (the middle of the thing); near is enough */
 g.cellHit=function(x,y){let best=-1,bd=1e9;for(const i of this.free()){const p=this.cellAt(i),dx=Math.abs(x-p.x),dy=Math.abs(y-(p.y-22));if(dx>this.cw*0.72||dy>this.pitch*0.62)continue;const d=dx+dy*0.8;if(d<bd){bd=d;best=i;}}return best;};
 g.busy=function(){const t=this.rt.turn;return !t||t.done||!!this.over;};
 g.onDown=function(x,y){
  if(this.busy())return false;const i=this.slotHit(x,y);
  if(i>=0){if(this.held&&this.held.i===i){this.drag={x,y,far:false,again:true};return true;}
   if(!this.take(i))return false;this.drag={x,y,far:false};return true;}
  if(this.held){const k=this.cellHit(x,y);if(k>=0){this.put(k);return true;}}
  return false;};
 g.onMove=function(x,y){const d=this.drag,h=this.held;if(!d||!h)return;if(!d.far&&Math.hypot(x-d.x,y-d.y)<9)return;d.far=true;h.tx=x;h.ty=Math.max(this.top+46,y+22-above());h.quick=true;};
 g.onUp=function(x,y,cancelled){const d=this.drag,h=this.held;this.drag=null;if(!d||!h)return;h.quick=false;
  if(!d.far){if(d.again&&!cancelled)this.back();return;} /* a tap: it stays up in her hand until she taps a place (or its box) */
  h.x=h.tx;h.y=h.ty;const k=cancelled||this.busy()?-1:this.cellHit(h.x,h.y-22);if(k>=0)this.put(k);else this.back();};
 g.onTap=function(x,y){const b=this.bub;if(b&&P.inBox(b,x,y)||x<200&&y>this.H-150){this.tell();return true;}return false;};
 /* for keys and the checks: the things in the boxes, and the free places while she holds something */
 g.targets=function(){if(this.busy())return [];const out=[],h=this.held;
  if(h)for(const i of this.free()){const p=this.cellAt(i);out.push({id:'s'+i,x:p.x-this.cw/2+1,y:p.y-49,w:this.cw-2,h:52});}
  this.box.forEach((b,i)=>{if(b.w){const s=this.slotAt(i);out.push({id:'b'+i,x:s.x-24,y:s.y-50,w:48,h:this.base-s.y+48});}});return out;};
 g.pick=function(id){const n=+id.slice(1),key=this.rt.selId!=null;
  if(id[0]==='b'){if(this.held&&this.held.i===n)this.back();else if(this.take(n)&&key){const f=this.free(),m=this.slotAt(n);f.sort((a,b)=>{const p=this.cellAt(a),q=this.cellAt(b);return Math.hypot(p.x-m.x,p.y-m.y)-Math.hypot(q.x-m.x,q.y-m.y);});this.rt.selId='s'+f[0];}}
  else{this.put(n);if(key)this.rt.selId='b0';}};

 g.update=function(dt){
  const rt=this.rt,t=rt.turn;
  for(const q of this.cells)if(q.hop>0)q.hop-=dt;for(const b of this.box)if(b.pop>0)b.pop-=dt;if(this.moodT>0&&(this.moodT-=dt)<=0)this.mood='';if(this.shake>0)this.shake-=dt;
  for(const f of this.fly)f.t+=dt/f.d;this.fly=this.fly.filter(f=>f.t<1);
  const h=this.held;if(h){const k=h.quick?1:Math.min(1,dt*(h.slow?5:16));h.x+=(h.tx-h.x)*k;h.y+=(h.ty-h.y)*k;}
  /* the end: May looks at the full shelves and says thank you */
  if(this.over){if(this.over<0.02){this.setMood('happy',9);rt.say(THANKS);P.bell();}
   const o=this.over;this.over+=dt;const now=at=>o<at&&this.over>=at;
   /* what is left in the boxes goes up too, so the boxes end empty */
   this.box.forEach((b,i)=>{if(!b.w||!now(0.1+i*0.12))return;const k=pick(this.free());if(k==null)return;const s=this.slotAt(i),p=this.cellAt(k);this.fly.push({w:b.w,box:i,cell:k,x0:s.x,y0:s.y,x1:p.x,y1:p.y,t:0,d:0.32});this.cells[k].w=b.w;b.w=null;});
   this.cells.forEach((q,i)=>{if(q.w&&now(1.2+(i%COLS)*0.09))q.hop=0.3;});if(this.over>(rt.opts.silent?2.2:3.4))rt.endRound();return;}
  if(rt.ending)return;
  if(!t||t.done){this.wait-=dt;if(this.wait<=0)this.ask();return;}
  if(rt.isAuto())this.autopilot(dt,t);
 };
 /* the example and the checks: take it, hold it over the place, put it down */
 g.autopilot=function(dt,t){
  const rt=this.rt,show=t.demo&&!rt.auto;if((this.autoT-=dt)>0||rt.lockT>0||show&&rt.talkT>0)return;
  if(rt.auto&&rt.err&&!t.demo&&!t.bot){t.bot=Math.random()<rt.err?(Math.random()<0.5?'thing':'place'):'ok';}
  const wrong=!t.missed&&t.bot;
  if(!this.held){const i=this.box.findIndex(b=>b.w&&(wrong==='thing'?b.w.id!==t.thing.id:b.w.id===t.thing.id));if(i<0||!this.take(i))return;this.held.slow=show;this.autoT=show?0.7:0.1;return;}
  if(!t.missed&&!t.bot2){t.bot2=1;}
  const good=this.spots(t.place.id),bad=this.free().filter(i=>good.indexOf(i)<0),k=wrong==='place'&&bad.length?pick(bad):good[0];if(k==null)return;
  if(this.held.to!==k&&!(wrong==='place')){const p=this.cellAt(k);this.held.to=k;this.held.tx=p.x;this.held.ty=p.y-4;this.autoT=show?1.1:0.1;return;}
  this.put(k);this.autoT=0.3;
 };

 /* ---------------- drawing ---------------- */
 const thing=(c,w,x,y)=>{const im=pic(card(w.id));c.imageSmoothingEnabled=false;if(im)c.drawImage(im,Math.round(x)-24,Math.round(y)-48,48,48);else L.drawIcon(c,w,Math.round(x)-24,Math.round(y)-48,4);};
 /* a light round the shape of a thing (its own pixels, two steps wide): drawn once for each picture and colour */
 const halos={};
 const halo=(c,w,x,y,f,edge,k)=>{const im=pic(card(w.id)),key=w.id+f;if(!im)return;if(!halos[key]){const mk=()=>{const v=document.createElement('canvas');v.width=v.height=64;const q=v.getContext('2d');q.imageSmoothingEnabled=false;return [v,q];};
   const tint=col=>{const [v,q]=mk();q.drawImage(im,8,8,48,48);q.globalCompositeOperation='source-in';q.fillStyle=col;q.fillRect(0,0,64,64);return v;},[v,q]=mk(),A=tint(edge),B=tint(f),ring=(m,n)=>{for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++)if(Math.abs(a)+Math.abs(b)<=n+1)q.drawImage(m,a,b);};ring(A,4);ring(B,3);halos[key]=v;}
  c.save();c.imageSmoothingEnabled=false;c.globalAlpha=0.6+0.4*k;c.drawImage(halos[key],Math.round(x)-32,Math.round(y)-56);c.restore();};
 const corners=(c,x,y,w,h,f)=>{for(const [a,b] of[[0,0],[1,0],[0,1],[1,1]]){R(c,a?x+w-9:x,b?y+h-2:y,9,2,f);R(c,a?x+w-2:x,b?y+h-9:y,2,9,f);}};
 g.draw=function(c,t){
  const rt=this.rt,tu=rt.turn,h=this.held,help=this.helping(tu);this.back0(c);
  /* the shelves: free places show only while she holds something; the right ones shine after a mistake or a hint */
  const live=!this.busy(),shine=0.5+0.5*Math.sin(t*6),over=h&&this.drag&&this.drag.far?this.cellHit(h.tx,h.ty-22):-1,right=help&&h&&h.w.id===tu.thing.id?this.spots(tu.place.id):[];
  if(h&&live)for(const i of this.free()){const p=this.cellAt(i),lit=right.indexOf(i)>=0,on=i===over,x=Math.round(p.x),y=p.y;
   if(lit||on){c.globalAlpha=lit?0.3+shine*0.3:0.4;step(c,x-21,y-46,42,47,lit?HOT.placeLit:'#fffbe8');c.globalAlpha=1;corners(c,x-22,y-47,44,49,lit?HOT.place:'#fffbe8');}
   c.globalAlpha=lit||on?1:0.75;const f=lit?HOT.place:'#fffbe8';R(c,x-11,y-5,22,4,f);R(c,x-13,y-4,26,2,f);c.globalAlpha=1;}
  this.cells.forEach((q,i)=>{if(!q.w||this.fly.some(f=>f.cell===i))return;const p=this.cellAt(i),y=p.y-1-hopY(q.hop)*2;c.globalAlpha=0.35;R(c,p.x-17,p.y-4,34,4,'#4a2a12');R(c,p.x-19,p.y-3,38,2,'#4a2a12');c.globalAlpha=1;
   if(help&&q.w.id===tu.place.id)halo(c,q.w,p.x,y,HOT.placeLit,HOT.place,shine);thing(c,q.w,p.x,y);});
  /* the delivery: closed boxes still to open, then the two open ones */
  this.pile(c);for(const b of this.boxes)this.openBox(c,b,t,help&&!(h&&h.w.id===tu.thing.id)?tu.thing.id:null,shine);
  this.host0(c,t);
  for(const f of this.fly){const k=f.t;thing(c,f.w,f.x0+(f.x1-f.x0)*k,f.y0+(f.y1-f.y0)*k-Math.sin(k*Math.PI)*8);}
  if(h){const bob=h.quick||h.to!=null?0:Math.round(Math.sin(t*5)*1.5);if(help&&h.w.id===tu.thing.id)halo(c,h.w,h.x,h.y+bob,HOT.thingLit,'#7a3a06',shine);thing(c,h.w,h.x,h.y+bob);}
 };
 /* the painted room and the empty shelves: drawn once for this screen size */
 g.back0=function(c){
  const v=this.rt.vw,rm=ROOMS[this.room],im={room:pic(rm.img),wood:pic(WOODS)},key=(im.room?1:0)+(im.wood?2:0);
  if(!this.bg||this.bg.key!==key){const cv=document.createElement('canvas');cv.width=Math.ceil(v.W*v.S);cv.height=Math.ceil(v.H*v.S);const b=cv.getContext('2d');b.imageSmoothingEnabled=false;b.setTransform(v.S,0,0,v.S,v.l*v.S,0);this.paintBack(b,im,rm);this.bg={cv,key};}
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(this.bg.cv,0,0);c.restore();
 };
 g.paintBack=function(c,im,rm){
  const v=this.rt.vw,H=Math.ceil(v.H),l=Math.ceil(v.l),r=Math.ceil(v.r),dy=this.fy-rm.floor;R(c,-l,0,640+l+r,H,rm.wall);
  if(im.room){
   /* the painting, its floor on the game's floor line; the wall goes on above it, the floor again (upside down, so its boards meet) below, its edges under a notch */
   const put=(sx,sw,x,w)=>{if(dy>0)c.drawImage(im.room,sx,0,sw,1,x,0,w,dy);c.drawImage(im.room,sx,0,sw,360,x,dy,w,360);const y=dy+360;if(y<H){const n=360-rm.floor-4;for(let k=0,q=y;q<H;q+=n,k++){c.save();if(k%2){c.drawImage(im.room,sx,rm.floor+4,sw,n,x,q,w,n);}else{c.translate(0,q+n);c.scale(1,-1);c.drawImage(im.room,sx,rm.floor+4,sw,n,x,0,w,n);}c.restore();}}};
   put(0,640,0,640);if(l)put(0,2,-l,l);if(r)put(638,2,640,r);}
  /* a taller screen shows more wall: a beam closes the painting off, the rail hangs from it */
  if(rm.beam&&dy>10){const g1=dy-9;R(c,-l,0,640+l+r,g1,'#c99f77');for(let y=0;y<g1;y+=26)R(c,-l,y,640+l+r,1,'#bb8f68');c.globalAlpha=0.18;R(c,-l,g1-7,640+l+r,7,'#5a2f14');c.globalAlpha=1;R(c,-l,g1-1,640+l+r,14,INK);R(c,-l,g1,640+l+r,12,'#a5683d');R(c,-l,g1,640+l+r,3,'#c98a52');R(c,-l,g1+9,640+l+r,3,'#8a5230');c.globalAlpha=0.2;R(c,-l,g1+13,640+l+r,5,'#5a2f14');c.globalAlpha=1;}
  /* the shelves stand against the wall: painted boards at the back, so every thing stands out; each shelf has a top she looks down on, and a front */
  const x0=this.x0-6,x1=this.x1+2,w=x1-x0,y0=this.top-7,y1=this.fy+3,wood=(sx,sy,sw,sh,x,y,w,h,f)=>{if(im.wood)c.drawImage(im.wood,sx,sy,sw,sh,x,y,w,h);else R(c,x,y,w,h,f);},dim=(k,x,y,w,h)=>{c.globalAlpha=k;R(c,x,y,w,h,'#2f3a2a');c.globalAlpha=1;};
  c.globalAlpha=0.25;R(c,x0-4,y0+8,w+4,y1-y0-2,'#3a1a08');R(c,x0-2,y1-1,w+4,5,'#3a1a08');c.globalAlpha=1;
  R(c,x0-1,y0-1,w+2,y1-y0+2,INK);R(c,x0,y0,w,y1-y0,rm.back);for(let x=x0+17;x<x1;x+=24){c.globalAlpha=0.2;R(c,x,y0,1,y1-y0,'#2f3a2a');c.globalAlpha=0.25;R(c,x+1,y0,1,y1-y0,'#ffffff');c.globalAlpha=1;}
  const front=(y,h)=>{for(let x=x0;x<x1;x+=400)wood(150,103,Math.min(400,x1-x),12,x,y,Math.min(400,x1-x),h,'#b97a45');};
  for(let k=0;k<ROWS;k++){const y=this.top+(k+1)*this.pitch-8,up=y-this.pitch;
   dim(0.16,x0,up+8,w,14);dim(0.16,x0,up+8,w,8);dim(0.12,x0+7,up+8,5,this.pitch);dim(0.12,x1-12,up+8,5,this.pitch); /* the shelf above and the sides throw a shade */
   dim(0.2,x0,y-10,w,2);R(c,x0,y-8,w,8,'#c78f55');R(c,x0,y-8,w,1,'#a87040');R(c,x0,y-3,w,3,'#dba869');R(c,x0,y,w,1,INK);front(y+1,9);R(c,x0,y+1,w,1,'#efc283');R(c,x0,y+10,w,1,INK);}
  front(y0,10);R(c,x0,y0,w,1,'#efc283');R(c,x0,y0+10,w,1,INK);
  const n=this.top+ROWS*this.pitch+3;R(c,x0,n,w,y1-n,'#8a5230');R(c,x0,n,w,3,'#6e3f22');R(c,x0,y1-3,w,3,'#74431f'); /* the foot board */
  for(const x of[x0,x1-7]){R(c,x-1,y0-4,9,y1-y0+5,INK);wood(103,140,7,150,x,y0-3,7,y1-y0+3,'#c98a52');R(c,x,y0-3,1,y1-y0+3,'#dda065');R(c,x+6,y0-3,1,y1-y0+3,'#9e5e39');}
 };
 g.openBox=function(c,b,t,glow,shine){
  const x=b.x,w=b.w,y=this.rim,h=this.base-y,sh=this.shake>0?(Math.floor(this.shake*40)%2?1:-1):0;
  c.globalAlpha=0.28;c.fillStyle='#3a1a08';c.beginPath();c.ellipse(x+w/2+3,this.base,w/2+9,7,0,0,7);c.fill();c.globalAlpha=1;
  /* the flap at the back, the dark inside, the side flaps folded out */
  slant(c,y-21,10,x+11,x+w-11,x+6,x+w-6,INK);slant(c,y-20,8,x+12,x+w-12,x+8,x+w-8,'#b98650');
  slant(c,y-12,14,x+6,x+w-6,x,x+w,INK);slant(c,y-11,13,x+7,x+w-7,x+1,x+w-1,BOX.in);slant(c,y-11,4,x+7,x+w-7,x+5,x+w-5,BOX.deep);
  for(let i=b.i;i<b.i+b.n;i++){const q=this.box[i],s=this.slotAt(i);if(!q.w||this.held&&this.held.i===i||this.fly.some(f=>f.box===i))continue;
   const lit=glow===q.w.id,k=q.pop>0?q.pop/0.3:0,tx=s.x+(lit?sh:0),ty=s.y+Math.round(k*k*38)-(lit?3+Math.round(shine*3):0);c.save();c.beginPath();c.rect(s.x-30,0,60,y+3);c.clip();if(lit)halo(c,q.w,tx,ty,HOT.thingLit,'#7a3a06',shine);thing(c,q.w,tx,ty);c.restore();}
  for(const d of[-1,1]){const e=d<0?x:x+w;for(let i=0;i<13;i++){const a=e+d*Math.round(i*1.1),q=y-11+Math.round(i*0.5);R(c,Math.min(a,a+d),q-1,2,13,INK);R(c,Math.min(a,a+d),q,2,11,i<2?BOX.foot:BOX.top);}R(c,e+d*14-(d>0?0:1),y-5,1,13,INK);}
  /* the front, its flap folded down over it, a strip of tape */
  R(c,x-1,y,w+2,h+1,INK);R(c,x,y+1,w,h-1,BOX.front);R(c,x,this.base-4,w,4,BOX.foot);R(c,x,y+1,w,2,'#f1d2a0');
  slant(c,y+3,9,x+1,x+w-1,x+4,x+w-4,BOX.top);slant(c,y+12,1,x+4,x+w-4,x+4,x+w-4,'#a06c3a');slant(c,y+13,1,x+4,x+w-4,x+4,x+w-4,'#b98650');
  const m=Math.round(x+w/2);R(c,m-5,y+1,10,8,BOX.tape);R(c,m-5,y+13,10,h-13,'#dcc08c');R(c,m-5,y+13,1,h-13,'#b98f58');R(c,m+4,y+13,1,h-13,'#b98f58');
  for(const a of[x+w-20,x+w-13]){R(c,a+1,y+17,2,7,'#8a5a32');R(c,a,y+18,4,1,'#8a5a32');}R(c,x+w-21,y+25,13,1,'#8a5a32');R(c,x+8,y+18,16,1,'#a06c3a');R(c,x+8,y+21,11,1,'#a06c3a');
 };
 const shut=(c,x,y,w,h)=>{R(c,x-1,y-9,w+2,h+10,INK);R(c,x,y-8,w,8,BOX.top);R(c,x,y-8,w,1,'#f1d2a0');R(c,x,y,w,h,BOX.front);R(c,x,y,w,1,'#a06c3a');R(c,x,y+h-3,w,3,BOX.foot);const m=Math.round(x+w/2)-4;R(c,m,y-8,8,h+1,'#dcc08c');R(c,m,y-8,8,8,BOX.tape);R(c,x+5,y+7,9,1,'#a06c3a');R(c,x+5,y+10,6,1,'#a06c3a');};
 g.pile=function(c){
  const pl=this.rt.plan(),n=Math.max(0,Math.min(3,Math.ceil((pl.n-pl.done-1)/4))),e=this.boxes[1],x=Math.max(e.x+e.w+26,562),y=this.base,two=638-x>=74;if(!n||x>596)return;
  c.globalAlpha=0.28;c.fillStyle='#3a1a08';c.beginPath();c.ellipse(x+(two&&n>1?37:18),y,two&&n>1?42:24,6,0,0,7);c.fill();c.globalAlpha=1;
  if(two){if(n>1)shut(c,x+38,y-22,34,22);shut(c,x,y-24,36,24);if(n>2)shut(c,x+18,y-51,34,19);}else{shut(c,x,y-24,36,24);if(n>1)shut(c,x+3,y-52,30,19);}
 };
 /* the person who is asking: their portrait at the bottom left, their words above */
 g.host0=function(c,t){
  const rt=this.rt,tu=rt.turn,hs=this.host,on=rt.speaking>0||rt.talkT>0,im=pic(hs.soft||hs.face),z=140,x=36,y=Math.round(this.H-z+(on&&!this.over?Math.round(Math.sin(t*9)*0.8):0));
  if(im){let f=0;if(hs.soft)f=this.mood==='oops'?5:on?[2,3,2,0][Math.floor(t*9)%4]:this.mood==='happy'?4:t%3.7>3.55?1:0;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';if(hs.soft)c.drawImage(im,f*256,0,256,256,x,y,z,z);else c.drawImage(im,0,0,im.naturalWidth,im.naturalHeight,x,y,z,z*im.naturalHeight/im.naturalWidth);c.imageSmoothingEnabled=false;}
  this.bub=null;if(rt.state!=='play'||!(this.over||tu&&!tu.done))return;
  const show=this.over||rt.written(tu)||tu.help,max=176;let Z=15,lines=[];
  if(this.over)lines=[[{s:'Thank you!'}],[{s:'It all looks great!'}]];
  else if(show){const lead={s:tu.said[0].split(' the ')[0]+' the'},th={s:the(tu.thing).slice(4),f:HOT.thing},to={s:'next to the'},pl={s:the(tu.place).slice(4)+tu.end,f:HOT.place};
   /* one line for each recording; a long word gets a line of its own, so a phrase is never cut in two */
   const fits=z=>textW(c,lead.s+' '+th.s,z)<=max;Z=fits(15)?15:14;lines=fits(Z)?[[lead,th],[to,pl]]:[[lead],[th],[to,pl]];}
  const sp=textW(c,' ',Z);for(const l of lines)for(const q of l)q.w=textW(c,q.s,Z);
  const wid=l=>l.reduce((a,q)=>a+q.w,0)+sp*(l.length-1),w=show?Math.ceil(Math.max(...lines.map(wid)))+22:58,h=show?lines.length*18+13:34,tip=y+Math.round(z*0.03),bx=Math.round(Math.max(4,Math.min(199-w,106-w/2))),by=tip-h-7;
  panel(c,bx,by,w,h,'#ffffff');for(let i=0;i<6;i++){R(c,101+i,tip-8.5+i,12-2*i,1.2,INK);if(i<5)R(c,102.4+i,tip-9+i,9.2-2*i,1.2,'#fff');}
  if(show){lines.forEach((l,j)=>{let q=bx+11;for(const a of l){text(c,a.s,q,by+6+9+j*18,Z,a.f||INK);q+=a.w+sp;}});
   /* hear it again: a small tag on the corner, out of the words' way */
   const ex=bx+w-26,ey=by-15;step(c,ex-1,ey-1,26,19,INK);step(c,ex,ey,24,17,'#e6f4ea');P.speaker(c,ex+6,ey+3,on,t);}
  else{c.save();c.translate(bx+w/2-10,by+h/2-11);c.scale(2,2);P.speaker(c,0,0,on,t);c.restore();}
  rt.bubbles[show?'text':'listen']=(rt.bubbles[show?'text':'listen']|0)+1;
  this.bub={x:bx,y:by-(show?16:0),w,h:h+6+(show?16:0)};
 };
 g.countPic=(c,x,y)=>{x+=2;step(c,x,y+5,16,13,INK);R(c,x+1,y+6,14,4,BOX.top);R(c,x+1,y+10,14,7,BOX.front);R(c,x+6,y+6,4,7,BOX.tape);};
 /* every line they can say, for the voice builder (tools/minigame-lines.js) */
 g.allLines=function(D){const out=[],add=(vs,w)=>vs.forEach(v=>{FIRST.forEach(f=>out.push([v,f(w)]));out.push([v,SECOND(w)]);});
  Object.values(D||{}).forEach(w=>{if((w.month||1)>2||w.pic===false)return;if(goods(w))add(['may','ho'],w);if(wear(w))add(['yip','coco'],w);});
  ['may','ho','yip','coco'].forEach(v=>out.push([v,THANKS]));return out;};
 return g;
});
})();
