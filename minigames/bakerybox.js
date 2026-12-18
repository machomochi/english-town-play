/* EnglishTown mini-game: Bakery Box (the bakery, with Mrs Lee). January pick, idea 261 (plans/minigame-ideas.md).
   Customers order from the glass case: "Two cookies and a cake, please." She taps a tray to put one piece in the box; when
   the box holds the whole order it closes and the customer pays. A piece that isn't in the order, or one too many, goes back.
   This retires bread falling from the ceiling at the bakery (Kitchen Catch), which failed the real-world check.
   Level 1: one thing ("A cake, please."). Level 2: a number and a thing ("Three cookies, please."). Level 3: two things,
   voice only ("Two cookies and a cake, please."). The turn's word (a thing or a number) costs the heart; the other words of
   the order are recorded too (rt.test). The queue at the door grows faster as the round speeds up.
   On the rulebook (plans/minigame-rulebook.md): the runner gives the clock, hearts, speed, levels, taps and keys.
   Words: bakery food and numbers from the curriculum (takes), never typed here. Needs minigames.js and callkit.js first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register||!MiniGames.call)return;
const {W,H,K,R,txt,wtxt,frame,glow,rnd,pick,shuffle,drawIcon,person,hopY,Sound,CUST,plural}=MiniGames.lib;
const CALL=MiniGames.call;
const CASE=new Set(['cake','bread','cookie','sandwich','chocolate','toast']);
const NUM=['','one','two','three','four'];
const LEE={k:K,h:'#e8e2d6',s:'#f0c9a0',p:'#f7f7f5',b:'#c0504d',sheet:'grandma'};
/* bread is sold by the loaf: "a loaf of bread", "two loaves of bread" */
function many(w,n){if(w.id==='bread')return n===1?'a loaf of bread':NUM[n]+' loaves of bread';if(w.id==='toast')return n===1?'a slice of toast':NUM[n]+' slices of toast';
 return n===1?'a '+w.t:NUM[n]+' '+plural(w,n);}
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
/* each line is recorded once, in one customer voice: a woman's or a man's, picked by the line */
function voiceOf(s){let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return (h&1)?'lee':'nar';}
function lines(items,ns,lv){const [a,b]=items,[n]=ns;
 if(lv<=1)return [cap(many(a,1))+', please.','Can I have '+many(a,1)+', please?'];
 if(lv===2||!b)return n===1?['Just '+many(a,1)+', please.']:[cap(many(a,n))+', please.','Can I have '+many(a,n)+', please?'];
 return [cap(many(a,n))+' and '+many(b,1)+', please.'];}

MiniGames.titles.bakerybox='Bakery Box';
MiniGames.register('bakerybox',function(){
 const g={voice:'mrslee',rulebook:true,controls:'tap',clock:[0,15,17,19],cfg:{warm:2,rush:8},minWords:4,maxWords:9,title:'BAKERY BOX',hintKey:true,
  card:{host:'Mrs Lee',goal:'Fill the box with what they order.'}};
 g.makeWords=function(list,ctx,opts){const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.cfg={warm:2,rush:[0,13,12,13][lv]};this.n=[0,4,5,6][lv];
  const T=MiniGames.lib.takeWords;this.foods=T(list,ctx,{takes:['food'],n:6,only:w=>CASE.has(w.id)});
  this.nums=lv>1?T(list,ctx,{takes:['number'],n:lv>2?3:3,only:w=>{const i=NUM.indexOf(w.id);return i>=1&&i<=(lv>2?3:3);}}):[];
  return this.foods.concat(this.nums);};
 g.init=function(rt){this.rt=rt;this.ord=null;this.trays=[];this.wait=0.6;this.auto={};this.sayT=0;this.hop=0;this.queue=[];this.arrive=1;this.flies=[];
  for(let i=0;i<2;i++)this.queue.push({pal:pick(CUST),x:330});};
 g.sp=function(){return Math.max(0.6,this.rt.speed());};
 g.drawHelp=function(){};
 g.onHear=function(){if(this.ord){const v=this.rt.voice;this.rt.voice=this.ord.voice;this.rt.say(this.ord.said,this.rt.dir.slow);this.rt.voice=v;}};
 g.onHint=function(){if(!this.ord)return;this.rt.hint();this.ord.glow=1.6;};
 g.isNum=function(w){return NUM.indexOf(w.id)>0;};
 g.newOrder=function(t){const lv=this.level,w=t.word;let a,n=1,b=null;
  if(this.isNum(w)){n=NUM.indexOf(w.id);a=pick(this.foods);}else{a=w;if(lv>1)n=this.nums.length?NUM.indexOf(pick(this.nums).id):pick([1,2,3]);}
  if(lv>2){const o=this.foods.filter(f=>f.id!==a.id);b=o.length?pick(o):null;if(n<1)n=2;}
  const need={};need[a.id]=n;if(b)need[b.id]=1;
  const said=pick(lines(b?[a,b]:[a],[n],lv));
  /* the trays: what the order needs, then the foods she mixes up with them (rt.choices) */
  const ids=Object.keys(need);this.rt.choices(a,6,this.foods).concat(shuffle(this.foods)).forEach(f=>{if(ids.length<this.n&&ids.indexOf(f.id)<0)ids.push(f.id);});
  this.trays=shuffle(ids).map((id,i)=>({id,w:this.foods.find(f=>f.id===id)||(window.DATA&&DATA.WORDS[id])||{id,t:id},x:10+i*32,y:112,shake:0}));
  const q=this.queue.shift()||{pal:pick(CUST)};this.queue.push({pal:pick(CUST),x:330});
  this.ord={word:w,a,b,n,need,box:{},said,voice:voiceOf(said),pal:q.pal,glow:0,done:0,x:q.x||240,tried:{}};this.auto={};
  const v=this.rt.voice;this.rt.voice=this.ord.voice;this.rt.say(said,t.slow||this.rt.dir.slow);this.rt.voice=v;};
 g.targets=function(){const o=this.ord;if(!o||o.done||!this.rt.turn||this.rt.turn.done)return [];return this.trays.map(tr=>({id:tr.id,x:tr.x,y:tr.y-2,w:30,h:34}));};
 g.full=function(){const o=this.ord;return Object.keys(o.need).every(id=>(o.box[id]|0)===o.need[id]);};
 g.pick=function(id){const rt=this.rt,o=this.ord,turn=rt.turn;if(!o||o.done||!turn||turn.done)return;const tr=this.trays.find(v=>v.id===id);if(!tr)return;
  const numW=window.DATA&&DATA.WORDS[NUM[o.n]],numTurn=this.isNum(o.word);
  if(o.need[id]&&(o.box[id]|0)<o.need[id]){o.box[id]=(o.box[id]|0)+1;Sound.pick();this.flies.push({w:tr.w,x:tr.x+15,y:tr.y+12,t:0});
   if(this.full()){rt.test(o.a.id,true);if(o.b)rt.test(o.b.id,true);if(this.level>1&&numW)rt.test(numW.id,true);
    rt.fxRight(182,84);if(turn.special)rt.fxHearts(182,74);CALL.say(this,pick(['Here you are!','Enjoy!','Thank you, come again!']));this.hop=0.3;o.done=1;o.leave=0;rt.endTurn();this.wait=1.2/this.sp();}
   return;}
  /* a thing that isn't in the order, or one too many: it goes back */
  tr.shake=0.5;rt.fxWrong(tr.x+15,tr.y+12);const tooMany=!!o.need[id];
  if(tooMany){if(numW)rt.test(numW.id,false);CALL.say(this,"That's too many!");if(numTurn&&!turn.missed)rt.markMiss();else Sound.boing();}
  else{rt.test(o.a.id,o.box[o.a.id]>0);CALL.say(this,'Hmm, they didn\'t ask for that.');if(!numTurn&&!turn.missed)rt.markMiss();else Sound.boing();}};
 g.onTimeUp=function(turn){const o=this.ord;if(o){o.glow=1.6;o.done=1;o.leave=0;}CALL.say(this,'Oh dear, they had to go!',1.6);this.rt.endTurn(turn);this.wait=1.6;};
 g.update=function(dt){const rt=this.rt;if(this.sayT>0)this.sayT-=dt;if(this.hop>0)this.hop-=dt;
  this.trays.forEach(tr=>{if(tr.shake>0)tr.shake-=dt;});this.flies.forEach(f=>f.t+=dt*2.5);this.flies=this.flies.filter(f=>f.t<1);
  this.arrive-=dt*this.sp()*0.3;if(this.arrive<=0){this.arrive=1;if(this.queue.length<4)this.queue.push({pal:pick(CUST),x:330});}
  this.queue.forEach((q,i)=>{const tx=278+i*22;q.x+=(tx-q.x)*Math.min(1,dt*3);});
  const o=this.ord;if(o){if(o.glow>0)o.glow-=dt;o.x+=(236-o.x)*Math.min(1,dt*4);if(o.done)o.leave+=dt;}
  if(!o||o.done){this.wait-=dt;if(this.wait<=0&&!rt.noMore){const t=rt.nextTurn();if(t)this.newOrder(t);else this.ord=null;}}
  if(o&&!o.done&&rt.isAuto()){const need=Object.keys(o.need).find(id=>(o.box[id]|0)<o.need[id]);CALL.auto(rt,this.auto,dt,need,this.trays.map(t=>t.id),id=>this.pick(id));}};
 g.draw=function(c,t){const rt=this.rt,o=this.ord;
  /* the bakery: warm walls, shelves of loaves, the counter with the glass case, the door on the right */
  /* the painted shop (wall shelves, lamps, the sea in the windows, a wooden floor), with her loaves on a rack and a cake stand */
  /* Mrs Lee's own painted bakery (assets/world/bg-bakery.png, 18 Dec: her bread rack, lamps, the door); Ben's café painting before it */
  const own=CALL.room(c,'bg-bakery'),painted=own||CALL.room(c,'barista-cafe');
  if(!painted){
  R(c,0,0,W,H,'#f6e7cf');R(c,0,140,W,40,'#b8844e');for(let x=0;x<W;x+=20)R(c,x,140,1,40,'#a87444');
  frame(c,70,30,66,6,'#8e1c22');wtxt(c,'BAKERY',103,33,'#fff',9);
  for(const y of [48,72]){R(c,6,y,140,3,'#8a5a32');for(let x=10;x<140;x+=14){R(c,x,y-7,11,7,K);R(c,x+1,y-6,9,6,'#d9a05b');R(c,x+3,y-5,4,1,'#f2d27a');}}
  frame(c,280,50,36,90,'#a0522d','#5e3a24');R(c,284,54,28,40,'#cfe6f0');}
  else if(!own){/* the bread rack against the wall behind her: three shelves of loaves */
   R(c,10,58,124,38,'#6b4528');R(c,10,58,124,1,K);R(c,9,58,1,38,K);R(c,134,58,1,38,K);
   for(const y of [68,80,92]){R(c,12,y,120,2,'#8a5a32');for(let x=14;x<128;x+=13){R(c,x,y-8,11,8,K);R(c,x+1,y-7,9,7,(x+y)%3?'#d9a05b':'#c4803e');R(c,x+3,y-6,4,1,'#f2d27a');R(c,x+2,y-3,7,1,'#b87436');}}
   CALL.prop(c,'plant-tall',306,98);CALL.prop(c,'mat',290,154);}
  /* customers waiting by the door */
  this.queue.forEach(q=>person(c,q.x,160,q.pal,0,true,2));
  if(o){const lx=o.done?o.x+Math.min(1,o.leave)*90:o.x;person(c,lx,160,o.pal,0,true,2);}
  /* Mrs Lee behind the counter, then the counter */
  person(c,104,112,LEE,hopY(this.hop),false,2); /* life-size beside the painted counter and door (Daniel, 18 Dec) */
  R(c,0,96,212,8,K);R(c,0,97,211,6,'#c08a4e');R(c,0,97,211,1,'#e0aa6a');frame(c,4,104,206,48,'#e6f3f8','#5e3a24');c.globalAlpha=0.35;R(c,8,108,6,40,'#fff');R(c,18,108,2,40,'#fff');c.globalAlpha=1;
  R(c,4,146,206,6,'#8a5a32');R(c,4,146,206,1,'#5e3a24');for(let x=14;x<206;x+=32)R(c,x,148,12,2,'#a87444');
  if(painted){CALL.prop(c,'register',28,97);CALL.prop(c,'cakes',72,97);}
  /* the box on the counter */
  /* the cake box: card with open flaps and a ribbon */
  frame(c,150,74,62,22,'#f3dfbf','#8a5a32');R(c,150,70,62,4,'#e8c79a');R(c,151,71,60,1,'#fff');
  R(c,146,66,8,6,K);R(c,147,67,6,4,'#e8c79a');R(c,208,66,8,6,K);R(c,209,67,6,4,'#e8c79a');R(c,151,92,60,3,'#e8c79a');R(c,180,74,3,22,'#ef8fb4');
  if(o){let k=0;for(const id in o.box)for(let i=0;i<o.box[id];i++){const w=this.trays.find(tr=>tr.id===id);if(w)drawIcon(c,w.w,153+k*12,79,1);k++;}}
  /* the trays in the glass case */
  this.trays.forEach(tr=>{const sx=tr.x+(tr.shake>0?(Math.floor(tr.shake*30)%2?1:-1):0);R(c,sx,tr.y+26,30,4,'#c9ced6');drawIcon(c,tr.w,sx+3,tr.y,2);
   if(o&&o.glow>0&&o.need[tr.id])glow(c,sx,tr.y-2,30,32,t*2);});
  this.flies.forEach(f=>{const e=Math.min(1,f.t),x=f.x+(160+((o&&Object.values(o.box).reduce((a,b)=>a+b,0))||0)*12-f.x)*e,y=f.y+(85-f.y)*e-Math.sin(e*Math.PI)*24;drawIcon(c,f.w,x-6,y-6,1);});
  if(o&&!o.done)CALL.bubble(c,rt,o.said,o.a,{x:206,y:44});
  CALL.sayDraw(c,this);};
 g.allLines=function(D){const out=[],F=[...CASE].filter(id=>D&&D[id]).map(id=>D[id]),add=s=>out.push([voiceOf(s),s]);
  F.forEach(a=>{lines([a],[1],1).forEach(add);for(let n=1;n<=3;n++)lines([a],[n],2).forEach(add);F.forEach(b=>{if(b.id!==a.id)for(let n=1;n<=3;n++)lines([a,b],[n],3).forEach(add);});});return out;};
 return g;
});
})();
