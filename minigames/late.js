/* EnglishTown mini-game: Late for Work (their flat, a busy morning). Rebuilt 22 December 2026 as a big messy flat to look around in.
   He is late and calls out everything he can't find: "Where's my key? I'm late!" Each thing gets a place in the strip at the
   bottom (a speaker to hear the line again, the word while the words are shown, never the picture). The flat is three rooms wide:
   she drags it sideways (or taps the arrows), finds the things in any order and taps them; each one flies to its place.
   Some things are behind something: the wardrobe, the blanket, the rug, the fridge, two kitchen cupboards, the laundry basket and
   the front door open with a tap. A wrong place holds a small surprise (the cat, a teddy, a ball).
   The wrong thing: he says what it is ("That's my cap." "That's your hat!"), a heart once per thing he asked for, and a little time.
   The clock is for the whole morning (the time of each thing he asked for, added up). When it runs out she sees where one of the
   things was, that one is missed, and there is a little more time for the rest. When he has everything he runs out of the door;
   the next morning the flat is a mess again.
   Levels: 1 three things at a time, written, two or three hidden; 2 four things, written in the first half; 3 four things, voice
   only, a fuller flat and more things hidden.
   Words come from the curriculum by kind (takes); LOST and MORE only say which of those lie about in a flat.
   Pictures: paintings the game already had, cut and put side by side at their own size. Needs minigames.js, parts.js, stage.js. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,wood,plate,INK,GOLD,TEAL,RED}=P;
/* what he can lose, and what else lies about: HERS is hers, IT is nobody's */
const LOST=/^(key|phone|book|letter|photo|glasses|bag|umbrella|cap|shoes|socks|scarf|cup|bottle|jacket)$/,MORE=/^(hat|dress|skirt|ring|coat|shirt|plate|spoon)$/,HERS=/^(hat|dress|skirt|ring)$/,IT=/^(plate|spoon)$/;
/* more mess, for fun only: a tap makes it hop */
const JUNK=['ball','slippers','belt','teddy','gloves','banana','sweater','bowl','cookie','jeans','apple'];
const KINDS=['home','clothes','tableware'],MANY=w=>/s$/.test(w.t);
const ASK=w=>["I can't find my "+w.t+'!','Have you seen my '+w.t+'?',(MANY(w)?'Where are my ':"Where's my ")+w.t+"? I'm late!"];
const NOT=w=>HERS.test(w.id)?"That's your "+w.t+'!':IT.test(w.id)?"That's a "+w.t+'.':(MANY(w)?'Those are my ':"That's my ")+w.t+'.';
const V='bf',OPEN="Oh no, I'm late! Can you help me find my things?",BYE='Thank you! See you tonight!',WAS='Oh, there it was!',THANKS=['Thank you!','Oh, there it is!',"You're the best!"],YOURS=['hat','bag','book'];
/* the painted part of each 48x48 card (left, top, width, height), and how big the thing lies in the flat */
const CUT={key:[2,1,44,46],phone:[10,1,27,46],book:[5,1,38,46],letter:[1,6,46,36],photo:[3,1,41,46],glasses:[1,11,46,26],bag:[4,1,40,46],umbrella:[1,3,46,42],hat:[1,7,46,34],cap:[1,5,46,37],shoes:[1,8,46,31],socks:[2,1,43,46],scarf:[6,1,36,46],cup:[1,7,46,33],bottle:[12,1,24,46],coat:[6,1,35,46],jacket:[1,2,46,44],shirt:[1,2,46,44],dress:[5,1,38,46],skirt:[1,3,46,41],ring:[5,1,38,46],plate:[1,1,46,46],spoon:[1,1,46,46],cat:[3,1,42,46],ball:[3,1,42,46],apple:[3,1,42,46],cookie:[1,1,46,46],banana:[2,1,44,46],belt:[1,8,46,32],gloves:[1,5,46,37],slippers:[1,2,46,43],sweater:[1,4,46,40],jeans:[6,1,36,46],bowl:[1,7,46,34]};
const SIZE={key:32,phone:32,ring:28,cup:34,plate:34,spoon:34,cat:44,bag:44,umbrella:48,coat:48,jacket:48,shirt:46,dress:48,shoes:42,hat:44,skirt:42,ball:34,bowl:36,sweater:46,jeans:46,slippers:40,apple:28,cookie:26,banana:32},sz=id=>(SIZE[id]||38)/48;
const FLAT=/^(key|phone|book|letter|photo|glasses|scarf|socks)$/,BIG=/^(umbrella|coat|jacket|shirt|bag|dress|skirt|hat)$/;
/* ---------- the flat: bedroom, kitchen, hall ---------- */
const A='assets/world/',BED=0,KIT=656,HALL=1312,WW=1952,PAD=110,TALL=289,LOW=242;
const ART={bed:A+'room-home.png',star:A+'home-bed-star.png',rug:A+'home-rug-flower.png',kit:A+'kitchen-room.png',front:A+'cafe-counter.png',table:A+'cafe-table.png',stool:A+'cafe-stool.png',fridge:A+'prop-fridge.png',hall:A+'bg-tailor.png',
 in:A+'closeup-wardrobe.png',shelf:A+'closeup-shoe-rack.png',basket:A+'basket.png',out:A+'bg-hopscotch.png',clock:A+'bg-barber.png',teddy:A+'prop-decor-teddy.png',radio:A+'prop-decor-radio.png',cactus:A+'prop-decor-cactus.png',him:'assets/characters/char-him-walk.png',face:'assets/characters/portrait-him.png'};
/* where things can lie: x, y of the lowest point, 1 = on the floor (a little lower on a taller screen) */
const SPOTS=[[[57,107],[377,123],[168,182,1],[188,232,1],[432,186,1],[408,234,1],[500,228,1],[562,190,1],[606,232,1],[548,238,1],[482,168,1]],
 [[226,161],[282,161],[338,161],[394,161],[566,161],[614,161],[470,190],[539,206],[130,240,1],[180,241,1],[238,239,1],[298,241,1],[372,240,1],[600,240,1]],
 [[158,139],[214,139],[270,139],[326,139],[56,239,1],[150,238,1],[200,240,1],[256,238,1],[352,240,1],[504,239,1],[566,238,1],[306,241,1],[103,241,1]]];
/* what opens: where it is (for the finger), where the thing behind it is */
const HIDE=[{id:'wardrobe',x:BED+445,y:30,w:67,h:84,ix:BED+478,iy:111},{id:'bed',x:BED+24,y:110,w:102,h:92,ix:BED+76,iy:151},{id:'rug',x:BED+240,y:154,w:120,h:84,ix:BED+268,iy:210,flat:1},
 {id:'fridge',x:KIT+10,y:106,w:80,h:124,ix:KIT+57,iy:205,low:1},{id:'cupboard1',x:KIT+195,y:172,w:65,h:50,ix:KIT+228,iy:212,low:1},{id:'cupboard2',x:KIT+325,y:172,w:65,h:50,ix:KIT+358,iy:212,low:1},
 {id:'basket',x:HALL+382,y:166,w:71,h:72,ix:HALL+417,iy:186},{id:'door',x:HALL+555,y:49,w:67,h:149,ix:HALL+588,iy:196}];
/* a tall thing on the floor in front of a cupboard: her tap on the door would hit it instead, and cost a heart */
const front=(id,q)=>(BIG.test(id)||/^(jeans|sweater|teddy)$/.test(id))&&HIDE.some(h=>h.low&&Math.abs(h.x+h.w/2-q[0])<48&&q[1]>h.y+h.h/2);
const lay=(bag,id)=>{let i=bag.length-1;while(i>0&&front(id,bag[i]))i--;return bag.splice(i,1)[0];};
/* painted things that answer a tap, for fun only: hers on the stands, and a few that make a sound */
const TOYS=[{x:BED+533,y:28,w:40,h:30,say:'hat'},{x:BED+546,y:62,w:24,h:52,say:'bag'},{x:BED+150,y:48,w:38,h:36,say:'book'},{x:BED+125,y:60,w:34,h:48,f:900},{x:BED+345,y:40,w:62,h:62,f:1400},{x:KIT+250,y:6,w:180,h:92,f:1900},{x:KIT+448,y:14,w:96,h:78,f:1200},{x:HALL+40,y:122,w:62,h:92,f:240},{x:HALL+456,y:60,w:50,h:140,f:1500}];

/* the three rooms on one long picture; TALL rows high, a phone shows about 242 of them */
function flat(){const cv=document.createElement('canvas');cv.width=WW+PAD*2;cv.height=TALL;const q=cv.getContext('2d');q.imageSmoothingEnabled=false;q.translate(PAD,0);
 const p=k=>pic(ART[k]),cut=(k,sx,sy,w,h,x,y,flip,up)=>{q.save();q.translate(x+(flip?w:0),y+(up?h:0));q.scale(flip?-1:1,up?-1:1);q.drawImage(p(k),sx,sy,w,h,0,0,w,h);q.restore();};
 /* a wooden floor as in the bedroom, from row y down */
 const floor=(x,y)=>{for(let i=0;i<2;i++)cut('bed',275,200,320,Math.min(62,TALL-y),x+i*320,y,i);};
 /* the bedroom, with her star blanket on the bed */
 cut('bed',0,22,640,243,BED,0);floor(BED,241);cut('bed',0,232,128,33,BED,210);q.drawImage(p('star'),BED+14,52);
 /* the kitchen: the painted wall, and its worktop lower down on a row of cupboards */
 for(let i=0;i<2;i++){cut('kit',210,130,320,38,KIT+i*320,108,i);cut('kit',150,318,320,27,KIT+i*320,144,i);}cut('kit',0,14,640,110,KIT,0);cut('kit',46,280,104,62,KIT+94,106);
 for(let i=0;i<10;i++)q.drawImage(p('front'),0,22,65,54,KIT+i*65,170,65,54);floor(KIT,224);q.globalAlpha=0.3;R(q,KIT,224,640,5,'#2a1206');q.globalAlpha=1;
 q.drawImage(p('cactus'),KIT+514,138,16,24);
 S.blob(q,KIT+470,238,30);q.drawImage(p('table'),KIT+433,174);S.blob(q,KIT+539,239,17);q.drawImage(p('stool'),KIT+523,199);S.blob(q,KIT+52,229,42);q.drawImage(p('fridge'),KIT+10,106,80,124);
 /* the hall with the front door */
 cut('hall',0,84,640,276,HALL,0);cut('hall',0,347,640,13,HALL,276,0,1);q.save();q.beginPath();q.arc(HALL+250,60,21,0,7);q.clip();q.drawImage(p('clock'),399,19,42,42,HALL+229,39,42,42);q.restore();
 q.drawImage(p('radio'),HALL+352,122,24,18);
 /* the walls between them */
 for(const x of [640,1296]){R(q,x,0,16,TALL,INK);cut('hall',545,130,12,150,x+2,0);cut('hall',545,130,12,139,x+2,150,0,1);}
 /* a little more wall at both ends, for very long screens */
 q.save();q.scale(-1,1);q.drawImage(cv,PAD,0,PAD,TALL,0,0,PAD,TALL);q.drawImage(cv,PAD+WW-PAD,0,PAD,TALL,-WW-PAD,0,PAD,TALL);q.restore();return cv;}

/* a thing from its card, standing or lying with its lowest point at x, y */
function thing(c,id,x,y,k,rot){const im=pic(id==='teddy'?ART.teddy:S.card(id));if(!im)return;const q=id==='teddy'?[0,0,11,14]:CUT[id]||[0,0,48,48],w=q[2]*k,h=q[3]*k;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 if(rot){c.save();c.translate(x,y-h/2);c.rotate(rot);c.drawImage(im,q[0],q[1],q[2],q[3],-w/2,-h/2,w,h);c.restore();}else c.drawImage(im,q[0],q[1],q[2],q[3],x-w/2,y-h,w,h);c.imageSmoothingEnabled=false;}
const kOf=o=>o.id==='teddy'?2:sz(o.id),high=o=>(o.id==='teddy'?14:CUT[o.id][3])*kOf(o),wide=o=>(o.id==='teddy'?11:CUT[o.id][2])*kOf(o);
const ease=k=>k<0?0:k>1?1:k*k*(3-2*k);

MiniGames.titles.late='Late for Work';
MiniGames.register('late',function(){
 const g={view:{minH:288},voice:V,rulebook:true,controls:'tap',clock:[0,22,20,18],cfg:{warm:2,rush:5},minWords:5,maxWords:9,title:'LATE FOR WORK',capX:400,outro:true,
  card:{art:'him',host:'Daniel',goal:'Find his things before the bus goes.'}};
 /* his name on the card, as set in config.js (title case) */
 {const n=String((window.CONFIG&&CONFIG.boyfriendName)||'Daniel');g.card.host=n.charAt(0).toUpperCase()+n.slice(1).toLowerCase();}
 g.makeWords=function(list,ctx,opts){const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.cfg={warm:2,rush:[0,5,7,8][lv]};this.per=[0,3,4,4][lv];
  const ws=L.takeWords(list,ctx,{takes:KINDS,n:[0,6,8,9][lv],only:w=>LOST.test(w.id)}),has=new Set(ws.map(w=>w.id));
  /* the wrong things: the rest of what lies about */
  const near={cup:'bottle',bottle:'cup',cap:'hat',jacket:'coat',shoes:'socks',socks:'shoes',letter:'photo',photo:'letter',bag:'umbrella',phone:'photo'},want=new Set(ws.map(w=>near[w.id]).filter(Boolean));
  const more=L.takeWords(list,ctx,{takes:KINDS,n:30,only:w=>!has.has(w.id)&&(w.month||1)===1&&(LOST.test(w.id)||MORE.test(w.id))});
  this.extra=more.filter(w=>want.has(w.id)).concat(more.filter(w=>!want.has(w.id))).slice(0,[0,8,10,12][lv]);return ws;};
 g.init=function(rt){this.rt=rt;this.fin=new S.Finger(this);this.cam=0;this.vel=0;this.goal=null;this.slots=[];this.items=[];this.hides=HIDE.map(h=>Object.assign({k:0,shake:0},h));this.fly=[];this.ph='idle';this.w=0;this.day=0;this.used=new Set();this.asked={};this.foc=-1;this.bub=null;this.act=0;this.him=null;this.beep=0;this.wink=2;this.seen=0;
  S.preload(Object.values(ART).concat(rt.words.concat(this.extra).map(w=>S.card(w.id)),['cat'].concat(JUNK.filter(j=>j!=='teddy')).map(S.card)));this.onView(rt.vw);this.mess();this.cam=this.max();};
 /* the strip at the bottom; above it the flat, bigger on a taller screen */
 g.onView=function(v){this.fl=Math.round(v.H-v.bot);this.sy=this.fl-48;const k=this.sy/LOW;this.z=k<1.12?1:Math.min(1.5,k);this.ex=Math.max(0,Math.min(TALL-LOW,this.sy/this.z-LOW));this.cam=Math.max(0,Math.min(this.max(),this.cam));};
 g.max=function(){return WW-640/this.z;};
 g.sx=function(x){return (x-this.cam)*this.z;};

 /* ---------- the mess: every thing of the round lies somewhere, some behind something ---------- */
 g.mess=function(){const rt=this.rt,q=rt.dir.q,demo=q[0]&&q[0].demo?q[0].word.id:'',mine=shuffle(rt.words),all=mine.concat(this.extra);
  this.hides.forEach(h=>{h.open=false;h.k=0;h.toy=null;h.full=false;});this.items=[];
  /* behind things: he will ask for some of them this morning */
  const soon=q.slice(0,this.per+1).map(x=>x.word.id),order=mine.slice().sort((a,b)=>(soon.indexOf(b.id)>=0)-(soon.indexOf(a.id)>=0));let n=[0,2,3,4][this.level];const hid=new Set();
  const put=(w,h)=>{hid.add(w.id);h.full=true;this.items.push(this.make(w,h.ix,h.iy,h));};
  const free=()=>shuffle(this.hides.filter(h=>!h.full)),ok=(w,h)=>(!h.flat||FLAT.test(w.id))&&(!h.low||!BIG.test(w.id));
  if(demo)put(mine.find(w=>w.id===demo),this.hides[0]);
  for(const w of order.concat(shuffle(this.extra))){if(n<=0)break;if(hid.has(w.id)||this.extra.indexOf(w)<0&&Math.random()<0.25)continue;const h=free().find(h=>ok(w,h));if(h){put(w,h);n--;}}
  {const w=shuffle(this.extra).find(w=>!hid.has(w.id)),h=w&&free().find(h=>ok(w,h));if(h)put(w,h);}
  free().filter(h=>!h.flat).forEach((h,i)=>{h.toy=h.id==='fridge'?'apple':i===0?'cat':i===1?'teddy':i===2?'ball':'';if(h.toy==='cat'&&h.low)h.toy='teddy';});
  /* the rest in the open, spread over the rooms */
  const bags=SPOTS.map((r,i)=>shuffle(r).map(s=>[s[0]+[BED,KIT,HALL][i],s[1],s[2]]));let r=0;
  for(const w of shuffle(all)){if(hid.has(w.id))continue;for(let k=0;k<3&&!bags[r%3].length;k++)r++;const s=lay(bags[r++%3],w.id);if(s)this.items.push(this.make(w,s[0],s[1],null,s[2]));}
  for(const id of JUNK){if(this.hides.some(h=>h.toy===id))continue;for(let k=0;k<3&&!bags[r%3].length;k++)r++;const s=lay(bags[r++%3],id);if(s)this.items.push(Object.assign(this.make({id,t:''},s[0],s[1],null,s[2]),{junk:true}));}};
 g.make=(w,x,y,box,f)=>({w,id:w.id,x,y,box,f,rot:box||!FLAT.test(w.id)?0:(Math.random()-0.5)*0.5,shake:0,glow:0,name:0,hop:0});
 g.iy=function(o){return o.y+(o.f?this.ex*0.75:0)+(o.box&&o.box.id==='rug'?this.ex*0.4:0);};
 g.out=o=>!o.box||o.box.open&&o.box.k>0.6;

 /* ---------- a morning ---------- */
 g.begin=function(){this.morning(true);};
 g.morning=function(first){this.day++;this.used.clear();this.slots=[];this.foc=-1;if(!first)this.mess();this.him=null;this.cam=this.max();this.goal=0;this.vel=0;this.ph='sweep';this.w=first?1.2:0.9;this.beep=0;
  if(first){this.bub={s:OPEN,show:true,t:3};S.speak(this.rt,[[V,OPEN]]);}};
 /* the next things he asks for: never one she has already found this morning */
 g.batch=function(){const rt=this.rt,d=rt.dir;this.slots=[];const gone=id=>this.used.has(id)||this.slots.some(s=>s.w.id===id);
  const add=()=>{let i=d.q.findIndex(x=>!gone(x.word.id));if(i<0){/* only things he has this morning: ask for the one he has asked for least */i=d.q.findIndex(x=>x.phase!=='again');const w=shuffle(rt.words).filter(w=>!gone(w.id)).sort((a,b)=>(this.asked[a.id]|0)-(this.asked[b.id]|0))[0];if(i<0||!w)return null;d.q[i]=Object.assign({},d.q[i],{word:w});}
   if(i>0)d.q.unshift(d.q.splice(i,1)[0]);const t=rt.nextTurn();if(t){this.asked[t.word.id]=(this.asked[t.word.id]|0)+1;this.slots.push({t,w:t.word,line:pick(ASK(t.word))});}return t;};
  if(d.q[0]&&d.q[0].demo)add();else{let n=this.per;if(d.q.length===n+1)n++;while(this.slots.length<n&&add());}
  this.call(0);};
 g.call=function(i){this.ph='call';this.ci=i;this.w=0.15;};
 g.ask=function(i,pre){const s=this.slots[i],rt=this.rt;if(!s)return;this.foc=i;rt.turn=s.t;s.on=true;s.pop=0.3;this.bub={slot:s,t:3.2};S.speak(rt,(pre?[[V,pre]]:[]).concat([[V,s.line]]),s.t.slow||rt.dir.slow);};
 /* everything is called out: one clock for all of it, kept by the runner on the thing she is looking for */
 g.start=function(){const o=this.slots.filter(s=>!s.t.done&&!s.t.demo&&s.t.clock);if(o.length){const m=o.reduce((a,s)=>a+s.t.clock.max,0)*(this.away?0.35:1);/* away: the last time ran out without one touch */this.ck={t:m,max:m};this.one=m/o.length;o.forEach(s=>{s.t.clock=this.ck;});}else this.ck=null;this.ph='find';this.focus();this.act=0;};
 g.focus=function(){const i=this.slots.findIndex(s=>s.on&&!s.t.done);if(this.slots[this.foc]&&!this.slots[this.foc].t.done)return;this.foc=i;if(i>=0)this.rt.turn=this.slots[i].t;};
 g.live=function(){return (this.ph==='find'||this.ph==='call')&&!this.rt.noMore&&!this.rt.failed;};
 g.cur=function(){return this.slots[this.foc]||null;};
 g.itemOf=function(s){return s&&this.items.find(o=>o.id===s.w.id);};
 g.onHear=function(){const s=this.cur();if(s&&this.live())this.ask(this.foc);};
 g.onHint=function(){const s=this.cur(),o=this.itemOf(s);if(!o||this.ph!=='find')return;this.rt.hint(s.t);o.glow=6;this.bub={slot:s,t:3};};

 /* ---------- what a tap does ---------- */
 g.take=function(o){if(o.junk){o.hop=0.6;Sound.pop();return;}const rt=this.rt,i=this.slots.findIndex(s=>s.on&&!s.t.done&&s.w.id===o.id),x=this.sx(o.x),y=(this.iy(o)-high(o)/2)*this.z;
  if(i>=0){const s=this.slots[i],t=s.t;this.used.add(o.id);this.send(o,i);rt.turn=t;rt.fxRight(x,y);if(t.special)rt.fxHearts(x,y-10);rt.endTurn(t);const th=pick(THANKS);
   if(this.ph==='find'){this.focus();const n=this.cur();if(n&&!n.t.done)this.ask(this.foc,th);else{this.bub={s:th,show:true,t:1.4};S.speak(rt,[[V,th]]);this.ph='gap';this.w=0.8;}}return;}
  /* not something he is looking for */
  const no=NOT(o.w);o.shake=0.5;o.name=2.8;this.bub={s:no,show:true,t:2.2};S.speak(rt,[[V,no]]);if(this.ph!=='find'){Sound.boing();return;}
  rt.fxWrong(x,y);const c=this.cur();if(c&&!c.t.missed)rt.markMiss(c.t);if(this.ck)this.ck.t=Math.max(1,this.ck.t-2);};
 g.send=function(o,i){this.items=this.items.filter(q=>q!==o);this.fly.push({o,i,x:this.sx(o.x),y:this.iy(o)*this.z,t:0});};
 g.openUp=function(h){if(h.open)return;h.open=true;Sound.tone(h.id==='bed'||h.id==='rug'||h.id==='basket'?300:190,0.16,'triangle',0.07,h.id==='rug'?200:420);if(h.toy)h.pop=0.5;};
 g.play=function(q){const rt=this.rt,x=this.sx(q.x+q.w/2),y=(q.y+q.h/2)*this.z;if(q.say){const s="That's your "+q.say+'!';this.bub={s,show:true,t:2};S.speak(rt,[[V,s]]);return;}Sound.tone(q.f,0.12,'sine',0.05,q.f*1.3);Sound.tone(q.f*1.5,0.16,'sine',0.04,null,0.12);for(let i=0;i<6;i++)rt.parts.push(new P.FX.Px(x,y,L.rnd(-40,40),L.rnd(-60,-10),0.4,pick(['#fff6c8','#ffd43b','#ffffff'])));};
 g.meow=function(h){h.pop=0.5;if(h.toy==='cat'){Sound.tone(620,0.18,'triangle',0.08,900);Sound.tone(900,0.3,'triangle',0.07,480,0.17);this.rt.fxHearts(this.sx(h.ix),h.iy*this.z-50);}else Sound.boing();};
 g.arrows=function(){const y=Math.round(this.sy*0.5)-28,o=[];if(this.cam>4)o.push({id:'left',x:6,y,w:40,h:56,d:-1});if(this.cam<this.max()-4)o.push({id:'right',x:594,y,w:40,h:56,d:1});return o;};
 g.slotBox=function(i){const n=Math.max(1,this.slots.length),w=Math.min(124,Math.floor(490/n)-6);return {x:78+i*(w+6),y:this.sy+6,w,h:36};};
 g.boxOf=function(o){const w=Math.max(40,wide(o)),h=Math.max(40,high(o)),y=this.iy(o)-high(o)/2;return {x:this.sx(o.x-w/2),y:(y-h/2)*this.z,w:w*this.z,h:h*this.z};};
 g.hideBox=function(h){const y=h.y+(h.id==='rug'?this.ex*0.4:0);return {x:this.sx(h.x),y:y*this.z,w:h.w*this.z,h:h.h*this.z};};
 g.inView=b=>b.x+b.w/2>20&&b.x+b.w/2<620;
 g.targets=function(){if(!this.live())return [];const o=[];this.slots.forEach((s,i)=>{if(s.on&&!s.t.done)o.push(Object.assign({id:'s'+i},this.slotBox(i)));});this.arrows().forEach(a=>o.push(a));
  this.items.forEach(q=>{if(this.out(q)){const b=this.boxOf(q);if(this.inView(b))o.push(Object.assign({id:'i-'+q.id},b));}});this.hides.forEach(h=>{if(!h.open){const b=this.hideBox(h);if(this.inView(b))o.push(Object.assign({id:'h-'+h.id},b));}});return o;};
 g.pick=function(id){this.here=true;this.away=false;if(id==='left'||id==='right'){this.vel=0;this.goal=this.clamp((this.goal==null?this.cam:this.goal)+(id==='left'?-1:1)*400/this.z);Sound.pop();return;}
  if(id[0]==='s'){if(this.ph==='find')this.ask(+id.slice(1));return;}if(id[0]==='h'){const h=this.hides.find(q=>'h-'+q.id===id);if(h)this.openUp(h);return;}const o=this.items.find(q=>'i-'+q.id===id);if(o)this.take(o);};
 g.clamp=function(x){return Math.max(0,Math.min(this.max(),x));};
 /* the nearest thing under the finger wins; then what opens; then the toys */
 g.tap=function(x,y){if(!this.live())return;for(const a of this.arrows())if(P.inBox(a,x,y,4)){this.pick(a.id);return;}
  if(y>this.sy){this.slots.forEach((s,i)=>{if(s.on&&!s.t.done&&P.inBox(this.slotBox(i),x,y,3))this.pick('s'+i);});return;}
  let b=null,bd=1e9;for(const o of this.items){if(!this.out(o))continue;const q=this.boxOf(o),d=Math.hypot(q.x+q.w/2-x,q.y+q.h/2-y);if(P.inBox(q,x,y,5)&&d<bd){bd=d;b=o;}}if(b){this.take(b);return;}
  const h=this.hides.find(q=>P.inBox(this.hideBox(q),x,y,2));if(h){if(!h.open)this.openUp(h);else if(h.toy)this.meow(h);return;}
  const t=TOYS.find(q=>P.inBox({x:this.sx(q.x),y:q.y*this.z,w:q.w*this.z,h:q.h*this.z},x,y,2));if(t)this.play(t);};
 g.onDown=function(x,y){if(this.ph==='bye'||this.ph==='card'||this.ph==='end'||this.ph==='sweep')return false;this.here=true;this.away=false;this.dr={x,y,x0:x,y0:y,far:0};if(!this.rt.isAuto()||this.ph==='find')this.goal=null;this.vel=0;return true;};
 g.onMove=function(x,y){const d=this.dr;if(!d)return;const dx=x-d.x;d.x=x;d.y=y;d.far=Math.max(d.far,Math.hypot(x-d.x0,y-d.y0));if(d.y0>this.sy)return;if(d.far>8){this.cam=this.clamp(this.cam-dx/this.z);d.on=true;d.v=-dx/this.z;d.vt=0;this.seen=1;}};
 g.onUp=function(x,y,cancel){const d=this.dr;this.dr=null;if(!d||cancel)return;if(d.far<=10&&!d.on){this.tap(x,y);return;}if(d.vt<0.05&&!this.rt.isAuto())this.vel=Math.max(-900,Math.min(900,(d.v||0)*45));};
 g.onTimeUp=function(turn){const i=this.slots.findIndex(s=>s.t===turn),s=this.slots[i],o=this.itemOf(s);this.rt.endTurn(turn);if(!s)return;s.lost=true;this.away=!this.here;this.here=false;this.used.add(s.w.id);this.bub={s:WAS,show:true,t:2.4};S.speak(this.rt,[[V,WAS]]);this.dr=null;this.vel=0;
  if(o){if(o.box)this.openUp(o.box);o.glow=3;this.goal=this.clamp(o.x-320/this.z);}this.shown=[o,i];this.ph='show';this.w=2.1;};

 g.update=function(dt){const rt=this.rt,v=Math.max(0.8,rt.speed());this.wink-=dt;
  if(this.bub&&!(rt.talkT>0&&this.bub.t<0.4)){this.bub.t-=dt;if(this.bub.t<=0)this.bub=null;}
  if(this.dr&&this.dr.v)this.dr.vt+=dt;if(!this.dr&&this.vel){this.cam=this.clamp(this.cam+this.vel*dt);this.vel*=Math.pow(0.02,dt);if(Math.abs(this.vel)<8)this.vel=0;}
  if(this.goal!=null){const d=this.goal-this.cam,m=Math.min(Math.abs(d),Math.max(60,Math.abs(d)*4)*dt);this.cam+=Math.sign(d)*Math.min(m,1500*dt);if(Math.abs(d)<1){this.cam=this.goal;this.goal=null;}}
  for(const h of this.hides){h.k=Math.max(0,Math.min(1,h.k+(h.open?dt*4.5:-dt*5)));if(h.shake>0)h.shake-=dt;if(h.pop>0)h.pop-=dt;}
  if(this.wink<=0){this.wink=2.4;const h=pick(this.hides.filter(q=>!q.open&&this.inView(this.hideBox(q))).concat([null]));if(h)h.shake=0.7;}
  for(const o of this.items){if(o.shake>0)o.shake-=dt;if(o.glow>0)o.glow-=dt;if(o.name>0)o.name-=dt;if(o.hop>0)o.hop-=dt;}
  for(const s of this.slots)if(s.pop>0)s.pop-=dt;
  for(const f of this.fly){f.t+=dt*1.9;if(f.t>=1){this.slots[f.i]&&(this.slots[f.i].in=true);Sound.place();}}this.fly=this.fly.filter(f=>f.t<1);
  if(rt.failed||rt.ending){this.fin.step(dt);return;}
  if(this.ph==='sweep'){if(this.goal==null&&!(rt.talkT>0)){this.w-=dt;if(this.w<=0)this.batch();}}
  else if(this.ph==='call'){if(!(rt.talkT>0)){this.w-=dt;if(this.w<=0){while(this.slots[this.ci]&&this.slots[this.ci].on)this.ci++;if(this.ci<this.slots.length){this.ask(this.ci++);this.w=0.35;}else{this.foc=-1;if(this.slots.some(s=>!s.t.done))this.start();else{this.ph='gap';this.w=0.5;}}}}}
  else if(this.ph==='show'){this.w-=dt;if(this.w<=0){const [o,i]=this.shown;if(o)this.send(o,i);this.focus();const n=this.cur();if(n&&!n.t.done){if(this.ck)this.ck.t=this.one*(this.away?0.35:0.8);this.ph='find';this.ask(this.foc);}else{this.ph='gap';this.w=0.9;}}}
  else if(this.ph==='gap'){if(!(rt.talkT>0)&&!this.fly.length){this.w-=dt*v;if(this.w<=0)this.after();}}
  else if(this.ph==='bye')this.leave(dt);
  else if(this.ph==='card'){const w0=this.w;this.w-=dt;if(w0>0.9&&this.w<=0.9)this.morning();if(this.ph==='sweep')this.cover=0.9;}
  if(this.cover>0)this.cover-=dt;
  /* the bus is near: it honks */
  const lf=S.left(rt);if(this.ph==='find'&&lf!=null&&lf<0.28&&!(rt.talkT>0)){this.beep-=dt;if(this.beep<=0){this.beep=6;Sound.honk();S.toast(this,'Beep beep!',1.3);}}S.toastStep(this,dt);
  this.auto(dt);this.fin.step(dt);};
 /* everything he asked for is found (or shown) */
 g.after=function(){const d=this.rt.dir,rt=this.rt;if(this.slots[0]&&this.slots[0].t.demo){this.batch();return;}
  if(!d.q.length&&!d.finale){const t=rt.nextTurn();if(t){this.used.has(t.word.id)&&this.again(t.word);if(this.slots.length>4)this.slots=[];this.slots.push({t,w:t.word,line:pick(ASK(t.word)),last:true});this.call(this.slots.length-1);return;}}
  this.ph='bye';this.w=0;this.goal=this.max();this.him={x:HALL+130,y:234,k:0,row:2};this.bub={s:BYE,show:true,t:2.6};S.speak(rt,[[V,BYE]]);};
 /* he has lost the same thing again: it is somewhere else now */
 g.again=function(w){if(this.items.some(o=>o.id===w.id))return;const all=[].concat(...SPOTS.map((r,i)=>r.map(s=>[s[0]+[BED,KIT,HALL][i],s[1],s[2]]))),s=pick(all.filter(q=>!front(w.id,q)&&!this.items.some(o=>Math.hypot(o.x-q[0],o.y-q[1])<30)&&(q[0]<this.cam-20||q[0]>this.cam+640/this.z+20)))||all[0];this.items.push(this.make(w,s[0],s[1],null,s[2]));};
 /* he runs to the door and out */
 g.leave=function(dt){const m=this.him,door=this.hides[7],rt=this.rt;if(this.goal!=null&&this.max()-this.cam>260)return;if(m.x<HALL+588){m.x=Math.min(HALL+588,m.x+250*dt);m.k+=dt*9;m.row=2;if(m.x>HALL+470&&!door.open)this.openUp(door);return;}
  m.row=3;if(m.y>199){m.y-=46*dt;m.k+=dt*7;return;}if(!m.gone){m.gone=true;door.open=false;this.w=1.1;Sound.honk();Sound.tone(150,0.1,'triangle',0.08,90,0.2);return;}
  this.w-=dt;if(this.w<=0&&!(rt.talkT>0)){if(rt.dir.q.length){this.ph='card';this.w=1.9;}else{this.ph='end';rt.nextTurn();rt.endRound();}}};

 /* ---------- the example and the checks: the same finger moves she makes ---------- */
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(this.ph!=='find'||f.busy()||rt.talkT>0||rt.lockT>0||this.vel||this.goal!=null)return;
  this.act+=dt;if(this.act<(rt.turn.demo?0.45:0.3))return;this.act=0;const s=this.cur();let o=this.itemOf(s);if(!o)return;
  if(rt.auto&&rt.err&&!rt.turn.demo&&s.err==null)s.err=Math.random()<rt.err;
  if(s.err){const bad=this.items.filter(q=>!q.junk&&this.out(q)&&!this.slots.some(n=>!n.t.done&&n.w.id===q.id)&&this.inView(this.boxOf(q))&&this.boxOf(q).x>50&&this.boxOf(q).x<550);s.err=false;if(bad.length)o=pick(bad);}
  const h=o.box&&!o.box.open?o.box:null;if(o.box&&!h&&!this.out(o))return;const b=h?this.hideBox(h):this.boxOf(o),x=b.x+b.w/2,y=b.y+Math.min(b.h/2,this.sy-b.y-8),want=this.clamp(this.cam+(x-320)/this.z),move=(want-this.cam)*this.z;
  if((x<70||x>570)&&Math.abs(move)>3){const d=Math.max(-360,Math.min(360,move)),y0=this.sy-24,x0=320+d/2;f.x=x0;f.y=y0;f.go([[x0,y0],[x0-d-Math.sign(d)*0.01,y0,0.12]],null,rt.turn.demo?430:640);return;}
  f.go([[x,y,0.12]],null,rt.turn.demo?360:520);};

 /* ---------- the picture ---------- */
 const leaf=(c,k,sx,sy,sw,sh,x,y,w,h,hinge,kk)=>{const im=pic(ART[k]);if(!im)return;/* a door turning on its hinge: narrow in the middle, then the other way round */
  const a=Math.cos(ease(kk)*Math.PI*0.68),ww=w*Math.abs(a);c.save();c.translate(hinge==='l'?x:x+w,y);c.scale(hinge==='l'?(a<0?-1:1):(a<0?1:-1)*-1,1);if(hinge==='l')c.drawImage(im,sx,sy,sw,sh,0,0,ww,h);else c.drawImage(im,sx,sy,sw,sh,-ww,0,ww,h);if(a<0.9){c.globalAlpha=0.28*(1-Math.max(0,a));R(c,hinge==='l'?0:-ww,0,ww,h,'#1a0c05');}c.restore();};
 /* what is behind something that opens; the thing itself is drawn in front of the inside */
 g.hide=function(c,h,t){const k=h.k,e=ease(k),sh=h.shake>0?Math.round(Math.sin(h.shake*40)):0,on=k>0.02,id=h.id,im=n=>pic(ART[n]);const put=()=>{const o=this.items.find(q=>q.box===h);if(o&&k>0.3)this.item(c,o,t);else if(h.toy&&k>0.3){const q={id:h.toy},hop=h.pop>0?Math.abs(Math.sin(h.pop*12))*6:0;S.blob(c,h.ix,h.iy-1,wide(q)*0.42,0.35);thing(c,h.toy,h.ix,h.iy-hop,kOf(q));}};
  if(id==='wardrobe'){if(on){R(c,h.x,h.y,h.w,h.h,'#5a3018');c.imageSmoothingEnabled=true;im('in')&&c.drawImage(im('in'),137,74,366,270,h.x,h.y,h.w,h.h);c.imageSmoothingEnabled=false;c.globalAlpha=0.25;R(c,h.x,h.y,h.w,10,'#1a0c05');c.globalAlpha=1;put();}if(on||sh){leaf(c,'bed',445,52,34,84,h.x+sh,h.y,34,h.h,'l',k);leaf(c,'bed',479,52,33,84,h.x+34-sh,h.y,33,h.h,'r',k);}}
  else if(id==='bed'){if(on||sh){const d=Math.round(e*46)+sh;/* the sheet under it, and the blanket pulled down */if(im('star')&&on){c.imageSmoothingEnabled=true;c.drawImage(im('star'),13,57,96,8,h.x+3,106,96,56);c.imageSmoothingEnabled=false;c.globalAlpha=0.16;R(c,h.x+3,107+d-5,96,6,'#1a0c05');c.globalAlpha=1;put();}
    if(im('star'))c.drawImage(im('star'),9,55,103,Math.max(4,84-d),h.x-1,107+d,103,Math.max(4,84-d));}}
  else if(id==='rug'){const y=h.y+this.ex*0.4,dx=Math.round(e*66)+sh;if(on)put();if(im('rug')){c.save();c.beginPath();c.ellipse(h.x+60+dx,y+42,60,41.5,0,0,7);c.clip();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im('rug'),9,11,194,134,h.x+dx,y,120,83);c.imageSmoothingEnabled=false;c.restore();}}
  else if(id==='fridge'){const x=h.x+20,y=h.y+14;if(on){c.globalAlpha=0.35;R(c,x+2,y+2,52,98,'#dff4ff');c.globalAlpha=0.8;R(c,x+4,y+60,48,33,'#5b3a2c');c.globalAlpha=1;R(c,x+4,y+93,48,3,'#e9f6fb');c.save();c.translate(0,0);put();c.restore();}if(on||sh)leaf(c,'fridge',10,7,28,51,x+sh,y,56,102,'r',k);}
  else if(id[0]==='c'){const x=h.x+7,y=h.y+7;if(on){im('shelf')&&(c.imageSmoothingEnabled=true,c.drawImage(im('shelf'),88,90,464,108,x,y,51,35),c.imageSmoothingEnabled=false);put();}if(on||sh)leaf(c,'front',7,29,51,35,x+sh,y,51,35,'l',k);}
  else if(id==='basket'){const y=h.y+this.ex*0.75,q=im('basket'),W=71,H=72;S.blob(c,h.x+W/2,y+H-2,38);if(!q)return;c.save();c.translate(h.x+W/2+sh,y+H);c.rotate(e*-0.07);c.translate(-W/2,-H);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(q,0,0,W,H);
    /* clothes in it, and what was under them comes up */thing(c,'jeans',25,25,0.6,-0.5);thing(c,'sweater',46,23,0.6,0.4);if(on){const o=this.items.find(q=>q.box===h),id=o?o.id:h.toy;if(id){const a={id};if(o&&o.glow>0)S.ring(c,W/2,14,26,t);thing(c,id,W/2+(o&&o.shake>0?Math.sin(o.shake*40)*2:0),40-e*14,kOf(a));}}
    c.beginPath();c.moveTo(3,12);c.ellipse(W/2,12,27,11,0,Math.PI,0,true);c.lineTo(W,H);c.lineTo(0,H);c.closePath();c.clip();c.imageSmoothingEnabled=true;c.drawImage(q,0,0,W,H);c.restore();
    const o=this.items.find(q=>q.box===h);if(o&&o.name>0&&o.name<2)plate(c,o.w.t,h.x+W/2,y-34);}
  else if(id==='door'){if(on){im('out')&&c.drawImage(im('out'),100,42,h.w,h.h,h.x,h.y,h.w,h.h);if(this.him&&this.him.row===3)this.walker(c);put();}if(on||sh)leaf(c,'hall',555,133,67,149,h.x+sh,h.y,67,149,'r',k);}
  if(!h.open&&h.shake>0){const a=Math.sin((0.7-h.shake)/0.7*Math.PI)*5,x=h.x+h.w*0.72,y=h.y+(id==='rug'?this.ex*0.4:0)+h.h*0.24;c.fillStyle='#fffbe6';c.fillRect(x-a,y-0.8,a*2,1.6);c.fillRect(x-0.8,y-a,1.6,a*2);}};
 g.item=function(c,o,t){const y=this.iy(o),k=kOf(o),dx=o.shake>0?Math.sin(o.shake*40)*3:0;S.blob(c,o.x,y-(FLAT.test(o.id)?0:1),wide(o)*0.46,0.3);if(o.glow>0)S.ring(c,o.x,y-high(o)/2,Math.max(wide(o),high(o))*0.5+7,t);thing(c,o.id,o.x+dx,y-(o.hop>0?Math.abs(Math.sin(o.hop*10.5))*12*o.hop/0.6:0),k,o.rot);if(o.name>0&&o.name<2)plate(c,o.w.t,o.x,y-high(o)-25);};
 g.walker=function(c){const m=this.him,im=pic(ART.him);if(!m||!im||m.gone)return;S.blob(c,m.x,m.y-3,26);c.imageSmoothingEnabled=false;c.drawImage(im,(Math.floor(m.k)%4)*48,m.row*64,48,64,Math.round(m.x-48),Math.round(m.y-126),96,128);};
 g.draw=function(c,t){const rt=this.rt,z=this.z,v=rt.vw;if(!this.big){if(!Object.values(ART).every(s=>pic(s))){R(c,-v.l,0,Math.ceil(v.W),Math.ceil(v.H),'#c98a4e');return;}this.big=flat();}
  c.save();c.translate(-this.cam*z,0);c.scale(z,z);
  {const x0=Math.max(-PAD,Math.floor(this.cam-v.l/z)-1),x1=Math.min(WW+PAD,Math.ceil(this.cam+(640+v.r)/z)+1),smooth=Math.abs(z*v.S-Math.round(z*v.S))>0.01;c.imageSmoothingEnabled=smooth;c.imageSmoothingQuality='high';c.drawImage(this.big,x0+PAD,0,x1-x0,TALL,x0,0,x1-x0,TALL);c.imageSmoothingEnabled=false;}
  /* the hall clock shows how late it is */
  const lf=S.left(rt),late=lf==null?0:1-lf,hand=(x,y,a,l,w,f)=>{c.strokeStyle=f;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.sin(a)*l,y-Math.cos(a)*l);c.stroke();c.lineCap='butt';c.lineWidth=1;};
  const clock=(x,y,r)=>{const m=-1.75+late*1.75;hand(x,y,-Math.PI*2/3-0.12+late*0.12,r*0.5,r*0.17,INK);hand(x,y,m,r*0.8,r*0.12,INK);R(c,x-1,y-1,2,2,RED);};
  {const x=HALL+250,y=60;c.fillStyle='#fdf3dd';c.beginPath();c.arc(x,y,12.5,0,7);c.fill();for(let i=0;i<12;i++){const a=i*Math.PI/6;R(c,x+Math.sin(a)*11-0.6,y-Math.cos(a)*11-0.6,1.3,1.3,'#7a4424');}clock(x,y,12);}
  for(const h of this.hides)if(this.hideBox(h).x<700&&this.hideBox(h).x+h.w*z>-60)this.hide(c,h,t);
  this.items.filter(o=>!o.box).sort((a,b)=>this.iy(a)-this.iy(b)).forEach(o=>{const x=this.sx(o.x);if(x>-60-v.l&&x<700+v.r)this.item(c,o,t);});
  /* a hint on something still closed */
  for(const o of this.items)if(o.glow>0&&o.box&&!o.box.open){const h=o.box;S.ring(c,h.x+h.w/2,h.y+h.h/2+(h.id==='rug'?this.ex*0.4:0),Math.min(h.w,h.h)*0.5,t);}
  if(this.him&&this.him.row!==3)this.walker(c);c.restore();
  /* the arrows: there is more flat that way */
  if(this.live()){const hot=this.items.find(o=>o.glow>0);for(const a of this.arrows()){const x=hot?this.sx(hot.x):320,lit=a.d<0?x<20:x>620,b=(lit||!this.seen)?Math.round(Math.sin(t*6)*2)*a.d:0;c.globalAlpha=lit?1:0.88;panel(c,a.x+b,a.y,a.w,a.h,lit?GOLD:P.CREAM,lit?{foot:'#d99a1c'}:{});const cx=a.x+a.w/2+b,cy=a.y+a.h/2-2;c.strokeStyle=INK;c.lineWidth=6;c.lineJoin='miter';c.beginPath();c.moveTo(cx-a.d*5,cy-12);c.lineTo(cx+a.d*7,cy);c.lineTo(cx-a.d*5,cy+12);c.stroke();c.lineWidth=1;c.globalAlpha=1;}}
  this.strip(c,t,clock,lf);
  for(const f of this.fly){const b=this.slotBox(f.i),e=ease(f.t),x=f.x+(b.x+b.w/2-f.x)*e,y=f.y+(b.y+b.h-2-f.y)*e-Math.sin(f.t*Math.PI)*50;thing(c,f.o.id,x,y,kOf(f.o)*z*(1.25-e*0.5));}
  /* what he says */
  const bb=this.bub;if(bb&&this.ph!=='card'){const s=bb.slot;S.beside(c,rt,{x:82,y:this.sy-34,ty:15,lines:[{s:s?s.line:bb.s}],shown:s?rt.written(s.t):true});}
  S.toastDraw(c,this,592,this.sy-32);
  if(this.ph==='card'||this.cover>0){const k=this.ph==='card'?Math.min(1,(1.9-this.w)*2.6):Math.min(1,this.cover*2.4);c.globalAlpha=k;R(c,-v.l,0,Math.ceil(v.W),Math.ceil(v.H),'#2a1a3e');c.globalAlpha=k;const y=Math.round(v.H/2);panel(c,220,y-30,200,58,P.CREAM);S.cover(c,S.card('sun'),232,y-23,40,40);text(c,'The next day',282,y-2,20,INK);c.globalAlpha=1;}
  this.fin.draw(c);};
 /* the strip: him, a place for each thing, the clock */
 g.strip=function(c,t,clock,lf){const rt=this.rt,y=this.sy,v=rt.vw,l=-v.l,W=Math.ceil(v.W);c.globalAlpha=0.35;R(c,l,y-3,W,4,'#1a0c05');c.globalAlpha=1;R(c,l,y,W,v.H-y+1,INK);R(c,l,y+2,W,2,P.LIP);R(c,l,y+4,W,v.H-y,P.WOOD);R(c,l,this.fl-3,W,3,P.DARK);
  if(!this.him)S.cover(c,ART.face,6,this.fl-70+(rt.speaking>0?Math.round(Math.sin(t*14)):0),70,70);
  this.slots.forEach((s,i)=>{if(!s.on)return;const b=this.slotBox(i),on=i===this.foc&&!s.t.done&&this.ph==='find',done=s.t.done,p=s.pop>0?Math.round(Math.sin(s.pop/0.3*Math.PI)*4):0;panel(c,b.x,b.y-p,b.w,b.h,done?(s.lost?'#e7d6c4':'#d9f2d4'):on?'#fff0a0':P.CREAM,{line:on?'#c9740c':INK,foot:on?'#e5b43a':done?'#a9cfa0':P.FOOT});const cy=b.y-p+b.h/2-2;
   if(done){if(s.in){const k=kOf({id:s.w.id})*0.75;thing(c,s.w.id,b.x+b.w/2-(s.lost?0:8),cy+high({id:s.w.id})*0.375,k);if(!s.lost)P.tick(c,b.x+b.w/2+16,cy-6,2,'#2f9e68');}return;}
   const show=rt.written(s.t),w=s.w.t,big=textW(c,w,18)<b.w-46?18:15,x=show?b.x+(b.w-textW(c,w,big)-20)/2:b.x+b.w/2-18;c.save();c.translate(x,cy-7);c.scale(1.4,1.4);P.speaker(c,0,0,rt.speaking>0&&i===this.foc,t);c.restore();
   if(show)text(c,w,x+21,cy+1,big,INK);else text(c,'?',x+30,cy+1,24,s.t.special?RED:'#8a5a32','center','J');});
  /* the clock runs to eight, when the bus comes */
  const x=606,cy=y+24,hot=lf!=null&&lf<0.28,sh=hot?Math.sin(t*30):0,r=19;c.fillStyle=INK;c.beginPath();c.arc(x+sh,cy,r+2,0,7);c.fill();c.fillStyle='#fdf3dd';c.beginPath();c.arc(x+sh,cy,r,0,7);c.fill();
  if(lf!=null&&this.ph!=='bye'){c.fillStyle=lf>0.5?'#a8dcb4':lf>0.28?'#ffd97a':'#ff9a86';c.beginPath();c.moveTo(x+sh,cy);c.arc(x+sh,cy,r-1,-Math.PI/2-1.75*lf,-Math.PI/2);c.closePath();c.fill();}
  for(let i=0;i<12;i++){const a=i*Math.PI/6;R(c,x+sh+Math.sin(a)*(r-3)-1,cy-Math.cos(a)*(r-3)-1,2,2,i%3?'#b98f5c':INK);}clock(x+sh,cy,r-2);};
 g.countPic=(c,x,y)=>{S.cover(c,S.card('key'),x-1,y+1,20,20);};
 /* every line this game can say, for the voice list (game/tools/minigame-lines.js) */
 g.allLines=function(D){const out=[OPEN,BYE,WAS].concat(THANKS,YOURS.map(s=>"That's your "+s+'!')).map(s=>[V,s]);Object.values(D||{}).forEach(w=>{if((w.month||1)!==1||KINDS.indexOf(w.group)<0||w.pic===false)return;if(LOST.test(w.id))ASK(w).forEach(s=>out.push([V,s]));if(LOST.test(w.id)||MORE.test(w.id))out.push([V,NOT(w)]);});return out;};
 return g;
});
})();
