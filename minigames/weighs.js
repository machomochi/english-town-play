/* EnglishTown mini-game: Weigh and Measure (October, the Minister's Yard, with Sunshu Ao; her paid job from day 25).
   A seller brings goods. Sunshu Ao tells the seller what they should be: "Make it as heavy as two large weights." "Make it heavier
   than the small one, but lighter than the large one." The goods hang on the left of a big balance; she puts bronze weights on the
   right (drag or tap; a tap takes one off again) and sees which side goes down. Then she says what is true with a bronze seal: "It's
   enough." "It's not heavy enough. Add more." "It's too heavy. Take some out." The seller adds or takes out, and the beam comes level.
   The balance is the truth: every verdict follows from the numbers. One seller hides a stone: the weight is right, but shake the goods
   (tap them) and something knocks: "There's something heavy in here." From level 2 silk and rope lie on a table and are measured with
   sticks, two or three times a round. Some sellers ask "Why?", and she picks the sentence that is true and well made.
   Levels: 1 written, the names of the weights under them; 2 written in the first half; 3 only heard, and "as heavy as the large one" is
   not lighter than it. The water clock is the time of a question: its rod sinks and it drips faster later in the round.
   Pictures: item-weighs-* (tools/draft/ying/weighs.py) and October's shared goods. Needs minigames.js, parts.js, stage.js. Offline.
   Parts of this file: words, a round, a seller, the verdict, her hand, time, drawing. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,text,textW,INK,GOLD}=P;
const A='assets/october/item-',C='assets/characters/',W=n=>A+'weighs-'+n+'.png',BG='assets/october/scene-yard.png',AO='sunshu',HER='nar';

/* ---------- the weights and the sticks: names, what they weigh, how long they are, how many there are ---------- */
const NAMES=['smallest','small','middle','large','biggest'],VAL=[1,2,3,5,8],WW=[22,30,38,46,54],WH=[18,25,31,38,44];
const LEN=[106,156,256],MANY=[2,1,1],STICK=['the short stick','the middle stick','the long stick'],ONE=i=>'the '+NAMES[i]+' one';
/* what Sunshu Ao asks for. w: the weights that make it; a, b: heavier than a, lighter than b (their places in the row) */
const AS=[{s:'Make it as heavy as two large weights.',w:[3,3]},{s:'Make it as heavy as two small weights.',w:[1,1]},{s:'Make it as heavy as the middle one.',w:[2]},{s:'Make it as heavy as the biggest one.',w:[4]},
 {s:'Make it as heavy as a large one and a small one.',w:[3,1],l:2},{s:'Make it as heavy as the biggest one and the smallest one.',w:[4,0],l:2},{s:'Make it as heavy as the large one and the middle one.',w:[3,2],l:3}];
const RANGE=[{s:'Make it heavier than the small one, but lighter than the large one.',a:1,b:3},{s:'Heavier than the middle one, but not as heavy as the biggest one.',a:2,b:4},{s:'Make it heavier than the large one, but lighter than the biggest one.',a:3,b:4,l:2}];
const ASL=[{s:'Make it as long as the long stick.',w:[2]},{s:'Make it as long as two short sticks.',w:[0,0]},{s:'Make it as long as the middle stick.',w:[1]}];
const RANGEL=[{s:'Make it longer than the short stick, but shorter than the long one.',a:0,b:2},{s:'Longer than the middle stick, but not as long as the long one.',a:1,b:2}];
/* the bronze seals */
const SEAL={ok:"It's enough.",low:"It's not heavy enough. Add more.",high:"It's too heavy. Take some out.",stone:"There's something heavy in here.",short:"It's too short. Bring a longer one.",long:"It's too long. Cut some off."};
/* ---------- the sellers: goods (base picture, what comes on top and where), the first word, and how they take it ---------- */
const GOODS={rice:{b:'rice-bag',x:'weighs-sack',p:[[-45,5],[45,5],[0,9],[-24,10],[24,10]]},salt:{b:'jar',x:'weighs-jar',p:[[-43,4],[43,4],[-20,9],[20,9],[0,10]]},shells:{b:'shells-basket',x:'weighs-shells',p:[[-43,6],[43,6],[0,10],[-24,10],[24,10]]},
 fish:{b:'weighs-fish',x:'fish',p:[[0,8],[-26,3],[26,4],[-14,12],[16,12]]},oranges:{b:'weighs-oranges',x:'orange',p:[[-38,5],[38,5],[-20,9],[20,9],[0,11]]},melons:{b:'melon',x:'melon',p:[[-36,3],[36,3],[-19,8],[19,8],[0,10]]}};
const MAN='yingman',WOMAN='yingwoman',BOAT='boatman',JIN='ladyjin';
const FOLK=[{f:'folk3',v:MAN,g:'rice',hi:'The best rice in the market.'},{f:'folk7',v:MAN,g:'melons',hi:'My melons are sweeter than honey.'},{f:'folk5',v:MAN,g:'oranges',hi:'Oranges. I picked them myself.'},
 {f:'folk4',v:WOMAN,g:'shells',hi:'Shells. I counted them twice.'},{f:'folk8',v:WOMAN,g:'salt',hi:'Good white salt.'},{f:'boatman',v:BOAT,g:'fish',hi:'Fish, from this morning.'}];
const SLY=[{f:'folk1',v:MAN,g:'rice',hi:"It's rice. Only rice!"},{f:'folk6',v:WOMAN,g:'salt',hi:'Only salt. Nothing else!'},{f:'folk1',v:MAN,g:'oranges',hi:'Just oranges. You can go home now!'}];
const CLOTH=[{f:'jin',v:JIN,g:'silk',hi:'My silk is softer than a cloud.'},{f:'folk1',v:MAN,g:'rope',hi:'The strongest rope in Chu.'},{f:'boatman',v:BOAT,g:'rope',hi:'Rope for a big boat.'}];
const OK={yingman:['You see? I am an honest man.','Thank you. Have a good day!'],yingwoman:['Of course it is. Thank you!'],boatman:['Good. The river is waiting.'],ladyjin:['Naturally. I never cut it wrong.']};
const LOW={yingman:'All right, all right. A little more.',yingwoman:'Oh, sorry. Here, a little more.',boatman:'The small ones always jump out.'},HIGH={yingman:'Too much? I am too kind.',yingwoman:"Really? Then I'll keep the rest.",boatman:'More for my dinner, then.'};
const SHORT={ladyjin:'Fine. Here is a longer one.',yingman:'All right, I have a longer one.',boatman:'All right, I have a longer one.'},LONG={ladyjin:'Careful with that knife!',yingman:'Cut it, then. Not my hand!',boatman:'Cut it, then. Not my hand!'};
const CAUGHT={yingman:"A stone? How did that get in there?",yingwoman:"A stone? I've never seen it before!"},WHY='Why?';
const SAY={noise:'What was that noise?',shake:"Wait. Shake it first. I don't trust that smile.",shake1:'And shake it. Sometimes there is a stone inside.',look:'No. Look at the balance.',lookL:'No. Look at the sticks.',mine:'Look at your weights again.',mineL:'Look at your sticks again.',heard:'No. You heard that noise too.',
 weigh:'Weigh it first.',weighL:'Measure it first.',close:'Almost, but not quite enough.',stone:"You can't cook a stone.",no:'No. Say it again.',lie:"That's not true. Look again.",late:'Too slow. Look, like this.',end:'Good work. The market is honest today.'};
const PLAN=[null,[['as','low'],['as','ok'],['as','high',1],['as','stone'],['range','ok'],['range','low']],[['as','high'],['len','ok'],['range','low',1],['as','stone'],['as','ok',1],['lrange','high']],[['as','ok',1],['lrange','low',1],['range','high',1],['as','stone'],['len','ok'],['range','ok']]];
const WORD={low:'enough',ok:'as',high:'too',stone:'heavy'};

/* ---------- the sentences for "Why?": one is true and well made, the others are the real slips ---------- */
const whyRight=(r,ref,len)=>r==='ok'?"It's as "+(len?'long':'heavy')+' as '+ref+'.':"It's "+(r==='low'?(len?'shorter':'lighter'):(len?'longer':'heavier'))+' than '+ref+'.';
const whyAll=(r,ref,len,n)=>{const er=r==='low'?(len?'shorter':'lighter'):(len?'longer':'heavier'),op=r==='low'?(len?'longer':'heavier'):(len?'shorter':'lighter'),b=len?'long':'heavy';
 const no=r==='ok'?[["It's same "+b+' with '+ref+'.',1],["It's as "+er+' as '+ref+'.',1],["It's "+er+' than '+ref+'.',0]]:[["It's more "+er+' than '+ref+'.',1],["It's than "+ref+' '+er+'.',1],["It's "+op+' than '+ref+'.',0]];
 return shuffle([{s:whyRight(r,ref,len),ok:1}].concat((n<4?[no[0],no[2]]:no).map(q=>({s:q[0],form:q[1]}))));};

MiniGames.titles.weighs='Weigh and Measure';
MiniGames.register('weighs',function(){
 const g={view:{minH:288},cfg:{warm:0,rush:6},rulebook:true,controls:'tap',clock:[0,36,36,34],minWords:3,maxWords:8,title:'WEIGH AND MEASURE',capX:375,outro:true,voice:AO,
  card:{host:'Sunshu Ao',face:C+'face-ying-sunshu.png',goal:'Weigh it. Is it enough, or too heavy?'}};

 /* ================= a round: six sellers ================= */
 g.makeWords=function(list,ctx,opts){const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1)),p=PLAN[lv].map(q=>({k:q[0],r:q[1],why:!!q[2]}));
  /* the first stays easy; the stone never comes first or last */
  const st=p.find(q=>q.r==='stone'),rest=shuffle(p.slice(1).filter(q=>q!==st));rest.splice(1+(Math.random()*3|0),0,st);this.plan=[p[0]].concat(rest);
  const ids=[];this.plan.forEach(q=>{const id=this.wordOf(q);if(ids.indexOf(id)<0)ids.push(id);});['enough','than'].forEach(id=>{if(ids.indexOf(id)<0)ids.push(id);});
  return ids.map(id=>{const w=Object.assign({},S.word(id)||{id,t:id});w.isNew=/^(enough|as|than)$/.test(id);if(w.pic!==true)w.draw=S.hearIcon;return w;});};
 g.wordOf=q=>/^l/.test(q.k)?'long':q.k==='range'?'than':WORD[q.r];
 g.init=function(rt){this.rt=rt;this.fin=new S.Finger(this);const d=rt.dir,demo=d.q.some(x=>x.demo),Q=(q,o)=>Object.assign({word:rt.words.find(w=>w.id===this.wordOf(q))||rt.words[0],pl:q},o);
  d.q=(demo?[Q({k:'as',r:'low'},{phase:'show',text:true,demo:true})]:[]).concat(this.plan.map((q,i)=>Q(q,{phase:i===5?'finale':'rush',special:i===5})));d.finale=true;
  S.preload([BG,C+'figure-ying-sunshu.png',A+'post.png',A+'shell.png'].concat(FOLK.concat(SLY,CLOTH).map(f=>C+'figure-ying-'+f.f+'.png'),[1,2,3,4,5].map(i=>A+'w'+i+'.png'),Object.keys(GOODS).map(k=>A+GOODS[k].b+'.png'),['fish','orange','melon'].map(k=>A+k+'.png'),['beam','pan','lip','sack','jar','shells','stone','seal','loop','tray','clock','table','silk','rope','stick-1','stick-2','stick-3'].map(W)));
  this.folk=shuffle(FOLK.slice());this.sly=shuffle(SLY.slice());this.cloth=shuffle(CLOTH.slice());this.ph='gap';this.w=0.2;this.s=null;this.on=[];this.lines=[];this.talk=null;this.held=null;this.a=0;this.va=0;this.sw=0;this.tab=0;this.drop=0;this.t=0;this.still=0;this.act=0;this.nod=0;this.flies=[];this.over=false;this.okN=0;this.bags={};this.left=1;this.onView(rt.vw);};
 /* a phone 290 high up to a tablet 480 high: the people and the row of weights go down, the balance stays its size */
 g.onView=function(v){const H=Math.round(v.H-v.bot),x=Math.max(0,H-288),m=Math.round(x*0.07);this.fl=H;this.by=Math.round(86+v.top+x*0.34);this.gy=Math.round(H-56-m-x*0.12);this.h=Math.round(Math.min(236,this.gy-80-v.top,150+x*0.62));
  this.ty=H-5-m;this.sy=this.ty-52;let q=367;const w=[60,42,48,46,56];this.slot=w.map((k,i)=>{const o={i,x:q+k/2,w:k};q+=k+3.5;return o;});this.tb=this.gy+(H>400?4:0);
  if(this.fin)this.fin.stop();this.held=null;if(this.on)this.lay(true);};
 g.home=function(i){const l=this.isLen();if(!l){const s=this.slot[i];return {x:s.x,y:this.ty-17};}return i===2?{x:360+128,y:this.ty-27}:i===1?{x:360+78,y:this.ty-5}:{x:360+156+8+53,y:this.ty-5};};

 /* ================= a seller ================= */
 g.isLen=function(){return !!(this.s&&this.s.len);};
 g.next=function(t){const dq=this.rt.dir.q;let q=t.pl;
  if(!q){/* a question she missed comes back as one more seller, in the place of a later one */const m=(this.missed||[]).pop();q=m?{k:m.k,r:pick(m.why&&/range$/.test(m.k)?['low','high']:['ok','low','high']),why:m.why}:{k:'as',r:'low'};const j=dq.findIndex(o=>o.phase==='rush');if(j>=0)dq.splice(j,1);}
  const len=/^l/.test(q.k),range=/range$/.test(q.k),list=(range?(len?RANGEL:RANGE):len?ASL:AS).filter(o=>!(o.l>this.level)),key=q.k;if(!(this.bags[key]||[]).length)this.bags[key]=shuffle(list.filter(o=>!(this.shown&&o===AS[1])));if(t.demo)this.shown=1;let o=t.demo?AS[1]:this.bags[key].pop();if(t.demo)this.bags[key]=[];
  const V=len?LEN:VAL;/* the heaviest or longest a thing may be */if(!t.demo&&range&&!len&&q.r==='high'&&o.b===4)o=RANGE[0];
  const lo=range?V[o.a]:0,hi=range?V[o.b]:0,goal=range?(len?Math.round((lo+hi)/2):Math.floor((lo+hi)/2)):o.w.reduce((n,i)=>n+V[i],0);let v=goal;
  if(len)v=q.r==='low'?(range?lo-26:goal-(28+Math.random()*10|0)):q.r==='high'?Math.min(284,range?hi+25:goal+28):goal;
  else if(q.r==='low')v=range?(this.level===3&&Math.random()<0.6?lo:lo-1):goal-(goal>4?pick([1,2]):1);else if(q.r==='high')v=range?(this.level===3&&Math.random()<0.6?hi:hi+pick([1,2])):goal+pick([1,2]);
  const F=q.r==='stone'?this.sly:len?this.cloth:this.folk;/* never the same goods, or the same man, twice in a row */let j=F.findIndex(z=>z.g!==this.g0&&z.f!==this.f0);const f=F.splice(Math.max(0,j),1)[0];F.push(f);this.g0=f.g;this.f0=f.f;
  const s=this.s=Object.assign({},f,{q,o,t,len,range,goal,min:lo,max:hi,val:v,r:q.r,stone:q.r==='stone',x:-70,gone:0,seen:{},miss:0,knock:0,shook:0,gx:0,help:0});
  if(!len){s.ex=[];const n=q.r==='high'?Math.max(v-goal,Math.min(3,v-1)):Math.min(v-1,pick([1,2,3]));for(let i=0;i<n;i++)s.ex.push({k:1});}
  this.on=[];this.bad=null;this.why=null;this.stamp=null;this.ph='in';this.T=0;this.w=0;this.act=0;this.still=0;this.weighed=0;this.lines=[];this.talk=null;S.moreTime(t,(range?1.25:1)*(s.stone?1.3:1)*(q.why?1.35:1));};
 g.arrive=function(){const s=this.s;this.ph='work';this.act=0;Sound.place();this.said=[[s.v,s.hi],[AO,s.o.s,1]];if(s.stone&&this.level===1)this.said.push([AO,SAY.shake1]);this.tell(this.said);};
 /* what is said, one after the other; each has a bubble over whoever says it */
 g.tell=function(ls,then){this.lines=ls.slice();this.after=then||null;this.speakNext();};
 g.speakNext=function(slow){const l=this.lines.shift();if(!l){this.talk=null;const f=this.after;this.after=null;if(f)f();return;}this.talk={v:l[0],s:l[1],q:l[2],t:0};if(l[0]===AO)this.nod=0.3;S.speak(this.rt,[[l[0],l[1]]],!!(this.rt.dir.slow||this.slowT));this.slowT=0;};
 g.live=function(){const rt=this.rt,t=rt.turn;return !!(this.s&&t&&!t.done&&/^(work|why)$/.test(this.ph)&&!(rt.lockT>0)&&!rt.ending&&!rt.noMore&&!(this.why&&this.why.done));};
 g.onHear=function(){const s=this.s;if(!s||!this.live())return;if(this.ph==='why')this.tell([[s.v,WHY]]);else this.tell([[AO,s.o.s,1]]);};
 g.onHint=function(){const s=this.s,t=this.rt.turn;if(!this.live()||!t)return;this.rt.hint();s.help=1;if(this.ph==='work'){this.slowT=1;this.tell([[AO,s.o.s,1]]);}};

 /* ================= weighing ================= */
 g.vals=function(){return this.isLen()?LEN:VAL;};
 g.sum=function(){const V=this.vals();return this.on.reduce((n,m)=>n+(m.land?V[m.i]:0),0);};
 g.stock=function(i){return (this.isLen()?MANY[i]:2)-this.on.filter(m=>m.i===i).length-(this.held&&this.held.i===i?1:0);};
 g.add=function(i,x,y){if(this.stock(i)<=0)return;const V=this.vals();if(this.isLen()){/* the table is only so long: the first stick goes back */while(this.on.length&&this.on.reduce((n,m)=>n+V[m.i],0)+V[i]>300)this.on.shift();}
  else while(this.on.length>=4)this.on.shift();const h=this.home(i);this.on.push({i,x:x==null?h.x:x,y:y==null?h.y:y,land:0});this.weighed=1;this.still=0;this.lay();Sound.pick();};
 g.take=function(m){this.on=this.on.filter(o=>o!==m);const h=this.home(m.i);this.flies.push({w:m.i,len:this.isLen(),x:m.x,y:m.y,x1:h.x,y1:h.y,t:0,d:0.22});this.still=0;this.lay();Sound.pop();};
 /* where they stand: the wide ones below, the small ones on top; sticks one after the other from the bronze stop */
 g.lay=function(now){const on=this.on;if(this.isLen()){let x=this.x0();on.forEach(m=>{m.tx=x+LEN[m.i]/2;m.ty=this.tb-42;x+=LEN[m.i];});}
  else{const a=on.slice().sort((p,q)=>q.i-p.i),r1=[],r2=[];let w=0;a.forEach(m=>{if(w+WW[m.i]<=112){r1.push(m);w+=WW[m.i]+1;}else r2.push(m);});let x=-w/2;r1.forEach(m=>{m.dx=x+WW[m.i]/2;m.dy=4;x+=WW[m.i]+1;});
   const top=r1.length?Math.min(...r1.map(m=>WH[m.i])):0;w=r2.reduce((n,m)=>n+WW[m.i]+1,0);x=-w/2;r2.forEach(m=>{m.dx=x+WW[m.i]/2;m.dy=4-top+7;x+=WW[m.i]+1;});}
  if(now)on.forEach(m=>{const p=this.spot(m);m.x=p.x;m.y=p.y;});};
 g.x0=function(){return 171;};
 g.spot=function(m){if(this.isLen())return {x:m.tx,y:m.ty};const p=this.pan(1);return {x:p.x+m.dx,y:p.y+m.dy};};
 /* the middle of a pan's dish: side -1 (the goods) or 1 (the weights) */
 g.pan=function(d){const q=d*150*Math.sin(this.a);return {x:320+d*150*Math.cos(this.a)+this.sw*d,y:this.by+9+81+q,hook:this.by+9+q};};
 g.need=function(){/* what is still to do, for the hint and for the checks */const s=this.s,ids=this.on.map(m=>m.i);let want;
  if(s.range){if(!s.seen[s.o.a])want=[s.o.a];else if(s.r!=='low'&&!s.seen[s.o.b])want=[s.o.b];else return {do:'seal'};}else want=s.o.w;
  const rest=want.slice();for(const m of this.on){const j=rest.indexOf(m.i);if(j>=0)rest.splice(j,1);else return {do:'take',m};}if(rest.length)return {do:'add',i:rest[0]};if(s.stone&&!s.knock)return {do:'shake'};return s.range?{do:'wait'}:{do:'seal'};};
 g.truth=function(){const s=this.s;return s.stone?(s.knock?'stone':'ok'):s.r;};
 g.shake=function(){const s=this.s;s.shake=0.6;s.shook=1;if(s.stone){s.knock=(s.knock|0)+1;[0,0.13,0.29].forEach(d=>{Sound.tone(150,0.07,'square',0.09,90,d);Sound.tone(620,0.04,'triangle',0.09,300,d);});s.star=0.8;if(s.knock===1&&this.ph==='work')this.tell([[AO,SAY.noise]]);}
  else [0,0.1,0.2].forEach(d=>Sound.tone(2600+d*2000,0.05,'sawtooth',0.012,1500,d));};

 /* ================= the seals ================= */
 g.seals=function(){const s=this.s;if(!s||this.ph!=='work'||!(this.weighed||this.stamp||s.knock))return [];const ks=s.len?['ok','short','long']:s.knock?['ok','stone','high']:['ok','low','high'],w=s.len?[80,136,114]:[84,142,124];let x=6;return ks.map((k,i)=>{const b={k,s:SEAL[k],x,y:this.sy,w:w[i],h:52};x+=w[i]+5;return b;});};
 g.keyOf=function(){const r=this.truth();return this.s.len?(r==='low'?'short':r==='high'?'long':'ok'):r;};
 g.press=function(k){const rt=this.rt,s=this.s,t=rt.turn;if(!this.live())return;const b=this.seals().find(q=>q.k===k);if(!b)return;this.dip={k,t:0.25};Sound.place();
  if(!this.on.length&&!s.knock&&!Object.keys(s.seen).length){this.weighed=1;Sound.boing();this.tell([[AO,s.len?SAY.weighL:SAY.weigh]]);return;}
  if(s.stone&&!s.knock&&k==='ok'){rt.slip();s.point=6;Sound.boing();this.tell([[AO,SAY.shake]]);return;}
  if(k===this.keyOf()){this.stamp={k,t:0};this.lines=[];this.after=null;rt.parts.push(new P.FX.Mark(b.x+b.w/2,b.y+8,true));S.speak(rt,[[HER,SEAL[k]]]);this.talk=null;Sound.tone(150,0.12,'triangle',0.16,80);
   if(s.q.why&&!t.demo){Sound.right(3);this.ph='ask';this.T=0;}else this.good(b.x+b.w/2,b.y);return;}
  s.miss++;if(s.miss>1)s.help=1;rt.fxWrong(b.x+b.w/2,b.y+10);rt.test(this.wordOf(s.q),false);this.lose();if(rt.failed)return;
  const right=s.range||this.sum()===s.goal;this.tell([[AO,s.knock?SAY.heard:right?(s.len?SAY.lookL:SAY.look):s.len?SAY.mineL:SAY.mine]]);};
 g.lose=function(){const t=this.rt.turn;if(!t.missed)(this.missed=this.missed||[]).push(this.s.q);this.rt.markMiss();if(this.rt.failed)this.over=true;};
 g.askWhy=function(){const s=this.s,r=s.r,ref=s.range?(s.len?STICK:NAMES.map((n,i)=>ONE(i)))[r==='low'?s.o.a:s.o.b]:s.len?(s.o.w.length>1?'the sticks':STICK[s.o.w[0]]):'the weights';
  /* "as heavy as the large one" is not lighter than it, and that is the reason */const rr=s.range&&!s.len&&(s.val===s.min||s.val===s.max)?'ok':r;this.ph='why';this.act=0;const n=this.level===1?3:4,w=n===3?204:153;this.why={o:whyAll(rr,ref,s.len,n).map((o,i)=>Object.assign(o,{x:6+i*(w+(n===3?8:5.3)),y:this.sy,w,h:52})),t:0,ref};this.tell([[s.v,WHY]]);};
 g.answer=function(i){const rt=this.rt,w=this.why,o=w.o[i],s=this.s;if(!this.live()||!o||o.out)return;if(o.ok){w.done=1;w.pick=i;S.speak(rt,[[HER,o.s]]);this.talk=null;this.good(o.x+o.w/2,o.y);return;}
  o.out=1;s.miss++;if(s.miss>1)s.help=1;rt.fxWrong(o.x+o.w/2,o.y+8);rt.test(s.r==='ok'?'as':'than',false);this.lose();if(!rt.failed)this.tell([[AO,o.form?SAY.no:SAY.lie]]);};
 g.good=function(x,y){const rt=this.rt,s=this.s,t=rt.turn;rt.fxRight(x,y);if(t.special)rt.fxHearts(320,this.by);if(!t.missed&&!t.demo)rt.test(this.wordOf(s.q),true);rt.endTurn(t);this.ph='done';this.T=0;this.settle=0;};
 /* the seller puts it right */
 g.settleIt=function(){const s=this.s,v=s.v,ls=[],k=s.stone?'stone':s.r;this.settle=1;this.fixN=0;this.fixT=0.15;
  if(k==='ok')ls.push([v,OK[v][this.okN++%OK[v].length]]);else if(k==='stone'){s.stoneT=0;ls.push([v,CAUGHT[v]],[AO,SAY.stone]);}else if(s.len){ls.push([v,(k==='low'?SHORT:LONG)[v]]);}
  else{if(k==='low'&&s.goal-s.val===1&&!s.range)ls.push([AO,SAY.close]);ls.push([v,(k==='low'?LOW:HIGH)[v]]);}
  if(k==='ok')this.smile=2;this.tell(ls);};
 g.onTimeUp=function(turn){const rt=this.rt,s=this.s;this.held=null;if(this.fin.busy())this.fin.stop();if(rt.failed)this.over=true;if(!s||/in|done/.test(this.ph)){rt.endTurn(turn);return;}rt.test(this.wordOf(s.q),false);(this.missed=this.missed||[]).push(s.q);
  /* he shows it: the right weights, the right seal */
  const want=s.range?[s.r==='low'?s.o.a:s.o.b]:s.o.w;this.on.slice().forEach(m=>this.take(m));want.forEach(i=>this.add(i));if(s.stone)s.knock=s.knock||1;this.why=null;this.ph='work';this.weighed=1;this.stamp={k:this.keyOf(),t:0};this.ph='show';this.T=0;rt.endTurn(turn);if(!rt.failed)this.tell([[AO,SAY.late]]);};

 /* ================= her hand ================= */
 g.wAt=function(x,y){const l=this.isLen();for(const m of this.on){const w=l?LEN[m.i]:WW[m.i],h=l?14:WH[m.i];if(Math.abs(x-m.x)<=Math.max(20,w/2+2)&&y>=m.y-Math.max(h,34)-3&&y<=m.y+7)return {m};}
  for(let i=0;i<(l?3:5);i++){if(this.stock(i)<=0)continue;const h=this.home(i),w=l?LEN[i]+6:this.slot[i].w+3;if(Math.abs(x-h.x)<=w/2&&(l?Math.abs(y-(h.y-6))<=13:y>=h.y-Math.max(44,WH[i]+4)&&y<=h.y+20))return {i};}return null;};
 g.inGoods=function(x,y){if(this.isLen()||!this.s)return false;const p=this.pan(-1);return Math.abs(x-p.x)<60&&y>p.y-72&&y<p.y+26;};
 g.onDown=function(x,y){if(!this.live())return false;
  if(this.ph==='why'){const i=this.why.o.findIndex(o=>P.inBox(o,x,y,3));if(i<0)return false;this.answer(i);return true;}
  const b=this.seals().find(q=>P.inBox(q,x,y,2));if(b){this.press(b.k);return true;}
  const h=this.wAt(x,y);if(h){this.held={i:h.m?h.m.i:h.i,m:h.m,x,y,sx:x,sy:y,far:0};if(h.m){this.on=this.on.filter(o=>o!==h.m);this.still=0;this.lay();}Sound.pop();return true;}
  if(this.inGoods(x,y)){this.shake();return true;}return false;};
 g.onMove=function(x,y){const h=this.held;if(!h)return;h.x=x;h.y=y;h.far=Math.max(h.far,Math.hypot(x-h.sx,y-h.sy));};
 g.over_=function(h){const y=h.y-this.up(h);return this.isLen()?y<this.tb+2&&y>this.tb-130&&h.x>110&&h.x<540:h.x>375&&h.x<570&&y<this.pan(1).y+40;};
 g.up=function(h){return this.rt.isAuto()||h.far<8?0:S.holdY();};
 g.onUp=function(x,y,cancel){const h=this.held;this.held=null;if(!h)return;const tap=h.far<10,put=cancel?!!h.m:tap?!h.m:this.over_(h);if(put){this.add(h.i,h.x,h.y-this.up(h));}else{const q=this.home(h.i);this.flies.push({w:h.i,len:this.isLen(),x:h.x,y:h.y-this.up(h),x1:q.x,y1:q.y,t:0,d:0.2});this.still=0;}};
 g.targets=function(){if(!this.live())return [];if(this.ph==='why')return this.why.o.map((o,i)=>({id:'y'+i,x:o.x,y:o.y,w:o.w,h:o.h})).filter((o,i)=>!this.why.o[i].out);
  const l=this.isLen(),o=[];for(let i=0;i<(l?3:5);i++)if(this.stock(i)>0){const h=this.home(i),w=l?LEN[i]:this.slot[i].w;o.push(l?{id:'t'+i,x:h.x-w/2,y:h.y-19,w,h:25}:{id:'t'+i,x:h.x-w/2,y:h.y-44,w,h:62});}
  this.on.forEach((m,i)=>{const w=Math.max(30,l?LEN[m.i]:WW[m.i]),h=l?25:Math.max(34,WH[m.i]);o.push({id:'o'+i,x:m.x-w/2,y:m.y-h,w,h});});if(!l){const p=this.pan(-1);o.push({id:'g',x:p.x-50,y:p.y-66,w:100,h:84});}
  this.seals().forEach(b=>o.push({id:'s'+b.k,x:b.x,y:b.y,w:b.w,h:b.h}));return o;};
 g.pick=function(id){if(!this.live())return;const k=id[0],n=id.slice(1);if(k==='y')this.answer(+n);else if(k==='s')this.press(n);else if(k==='g')this.shake();else if(k==='t')this.add(+n);else if(k==='o'&&this.on[+n])this.take(this.on[+n]);};

 /* ================= time ================= */
 g.update=function(dt){const rt=this.rt,s=this.s,sp=Math.max(0.85,rt.speed()),hold=()=>{if(rt.turn&&!rt.turn.done&&!(rt.talkT>0.06))rt.talkT=0.06;};this.t+=dt;if(this.nod>0)this.nod-=dt;if(this.dip&&(this.dip.t-=dt)<=0)this.dip=null;if(this.smile>0)this.smile-=dt;if(this.stamp)this.stamp.t+=dt;if(this.why)this.why.t+=dt;
  /* the talk */
  if(this.talk)this.talk.t+=dt;if(!(rt.talkT>0.02)&&!rt.paused){if(this.lines.length&&(!this.talk||this.talk.t>0.3))this.speakNext();else if(!this.lines.length&&this.talk&&this.talk.t>0.5&&!this.talk.q){this.talk=null;const f=this.after;this.after=null;if(f)f();}}
  /* the water clock: a drop falls, faster and faster */
  const cl=rt.turn&&!rt.turn.done&&rt.turn.clock;const k=cl?Math.max(0,cl.t/cl.max):1;this.left+=(k-this.left)*Math.min(1,dt*(k>this.left?5:12));this.drop+=dt*(0.9+sp*0.9)*(cl&&k<0.25?1.8:1);if(this.drop>=1){this.drop-=1;if(cl&&k<0.25)Sound.tone(1300,0.03,'sine',0.03,900);}
  /* the balance: it swings to its side and settles */
  const gw=s&&!s.len&&s.land?s.val+(s.stone&&s.stoneT==null?0:0):0,d=s&&s.len?0:this.sum()-gw,to=d===0?0:Math.sign(d)*Math.min(0.135,0.042+Math.abs(d)*0.016);this.va+=((to-this.a)*46-this.va*4.6)*dt;this.a+=this.va*dt;this.a=Math.max(-0.17,Math.min(0.17,this.a));this.sw=-this.va*9;
  this.still+=dt;if(s&&this.still>0.75&&this.on.length===1&&this.on[0].land)s.seen[this.on[0].i]=1;
  const want=s&&s.len?1:0;if(this.tab!==want&&(!s||s.x>-70||this.ph==='in'))this.tab=want>this.tab?Math.min(1,this.tab+dt*2.6):Math.max(0,this.tab-dt*2.6);
  const e=1-Math.pow(0.00001,dt);for(const m of this.on){const p=this.spot(m);if(m.land){m.x=p.x;m.y=p.y;continue;}m.x+=(p.x-m.x)*e;m.y+=(p.y-m.y)*e;if(Math.hypot(p.x-m.x,p.y-m.y)<3){m.land=1;m.x=p.x;m.y=p.y;this.still=0;if(!this.isLen()){this.va+=0.12+VAL[m.i]*0.05;Sound.tone(330-VAL[m.i]*22,0.12,'triangle',0.12,200-VAL[m.i]*12);}else Sound.tone(520,0.06,'triangle',0.08,380);}}
  for(const f of this.flies){f.t+=dt/f.d;if(f.t>=1&&f.f)f.f();}this.flies=this.flies.filter(f=>f.t<1);
  if(s){if(s.shake>0)s.shake-=dt;if(s.star>0)s.star-=dt;if(s.point>0)s.point-=dt;}
  if(this.ph==='gap'){this.w-=dt;if(this.w<=0){const t=rt.nextTurn();if(t)this.next(t);else if(rt.noMore)this.finish();}}
  else if(this.ph==='in'){hold();this.T+=dt*sp;const q=Math.min(1,this.T/0.55);s.x=-70+118*(1-(1-q)*(1-q));s.step=q<1;if(q>=1&&!s.fly){s.fly=1;if(s.len){s.land=1;s.show=0;}else this.flies.push({goods:1,x:s.x+24,y:this.gy-this.h*0.10,t:0,d:0.32/sp,f:()=>{s.land=1;this.va-=0.7;Sound.tone(120,0.16,'triangle',0.16,70);}});}
   if(s.len&&s.fly){s.show=Math.min(1,s.show+dt*2.4);if(s.show>=1&&this.tab>=1)this.arrive();}else if(s.land&&this.tab<=0)this.arrive();}
  else if(this.ph==='ask'){hold();this.T+=dt;if(this.T>0.35&&!(rt.talkT>0.08))this.askWhy();}
  else if(this.ph==='show'){this.T+=dt;if(this.T>1.5&&!(rt.talkT>0)&&!this.over){this.ph='done';this.T=0;this.settle=0;}}
  else if(this.ph==='done'){this.T+=dt;if(!this.settle){if(!(rt.talkT>0)&&this.T>0.3)this.settleIt();}else{const busy=this.fix(dt,sp);if(!busy&&!this.lines.length&&!(rt.talkT>0)&&!this.talk){this.ph='out';this.T=0;this.talk=null;this.on.slice().forEach(m=>this.take(m));this.stamp=null;this.why=null;
     if(!s.len){s.land=0;this.flies.push({goods:1,x:this.pan(-1).x,y:this.pan(-1).y,x1:s.x+24,y1:this.gy-this.h*0.10,t:0,d:0.28/sp,f:()=>{s.carry=0;s.taken=1;}});}}}}
  else if(this.ph==='out'){this.T+=dt*sp;if(s.len)s.show=Math.max(0,1-this.T*3);if(this.T>0.35){const q=Math.min(1,(this.T-0.35)/0.45);s.x=48-118*q*q;s.step=true;if(q>=1){this.s=null;this.ph='gap';this.w=0.1;}}}
  this.auto(dt);this.fin.step(dt);};
 /* the seller adds some, takes some out, cuts it; the stone falls out. true while it is still going on */
 g.fix=function(dt,sp){const s=this.s;if(s.stone){s.stoneT+=dt;if(s.stoneT-dt<0.62&&s.stoneT>=0.62){Sound.tone(110,0.2,'triangle',0.2,50);s.val=Math.max(1,s.val-2);this.va+=0.4;s.ex=s.ex.slice(0,1);}return s.stoneT<1.1;}
  if(s.r==='ok'||s.val===s.goal)return false;
  if(s.len){const d=s.goal-s.val,m=dt*(s.r==='low'?90:1e4);if(s.r==='high'&&!s.cut){s.cut=1;s.cutL=s.val-s.goal;s.cutT=0;Sound.tone(1800,0.08,'sawtooth',0.04,700);}s.val+=Math.sign(d)*Math.min(Math.abs(d),m);return s.val!==s.goal;}
  this.fixT-=dt;if(this.fixT>0)return true;this.fixT=0.42/sp;const p=this.pan(-1),G=GOODS[s.g];
  if(s.val<s.goal){const i=s.ex.length,q=G.p[i%G.p.length];s.ex.push({k:0});const e=s.ex[i];s.val0=s.val;this.flies.push({x_:G.x,x:s.x+24,y:this.gy-this.h*0.25,x1:p.x+q[0],y1:p.y+q[1],t:0,d:0.3,f:()=>{e.k=1;s.val=Math.min(s.goal,s.val+1);this.va-=0.12;Sound.place();}});this.fixT=0.45;}
  else{const i=s.ex.length-1,q=G.p[Math.max(0,i)%G.p.length];if(i>=0)s.ex.pop();s.val--;this.va+=0.1;this.flies.push({x_:G.x,x:p.x+q[0],y:p.y+q[1],x1:s.x+24,y1:this.gy-this.h*0.25,t:0,d:0.3});Sound.pop();}return true;};
 g.finish=function(){if(this.over)return;this.over=true;this.ph='end';this.smile=9;this.tell([[AO,SAY.end]],()=>this.rt.endRound());};
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.talkT>0||this.held||this.lines.length||this.flies.length)return;this.act+=dt;if(this.act<(rt.turn.demo?0.5:0.3))return;this.act=0;const demo=rt.turn.demo,bad=!!(rt.auto&&rt.err&&!demo&&Math.random()<rt.err),s=this.s,sp=demo?420:760,go=(b,o)=>{f.x=b.x+b.w/2+34;f.y=Math.min(this.fl-8,b.y+b.h/2+26);f.go([[b.x+b.w/2,b.y+b.h/2,0.1]].concat(o||[]),null,sp);};
  if(this.ph==='why'){const o=this.why.o,l=o.filter(q=>!q.out&&(bad?!q.ok:q.ok));go(l.length?pick(l):o.find(q=>q.ok));return;}
  const n=this.need(),w=!s.len;
  if(n.do==='add'){const h=this.home(n.i),p=w?this.pan(1):{x:320,y:this.tb-44};go({x:h.x-10,y:h.y-(w?WH[n.i]:12),w:20,h:w?WH[n.i]:12},[[p.x+(w?0:-40),p.y-10,0.05]]);return;}
  if(n.do==='take'){const m=n.m,h=w?WH[m.i]:12;go({x:m.x-6,y:m.y-h,w:12,h});return;}
  if(n.do==='shake'&&!bad){const p=this.pan(-1);go({x:p.x-10,y:p.y-34,w:20,h:20});return;}
  if(this.still<0.8){this.act=0.2;return;}if(n.do==='wait')return;
  const b=this.seals(),k=this.keyOf(),l=b.filter(q=>bad?q.k!==k:q.k===k);if(l.length)go(pick(l));};

 /* ================= drawing ================= */
 const img=(c,n,x,y)=>{const im=pic(n);if(im)c.drawImage(im,Math.round(x),Math.round(y));return im;};
 const foot=(c,n,x,y)=>{const im=pic(n);if(im)c.drawImage(im,Math.round(x-im.naturalWidth/2),Math.round(y-im.naturalHeight));return im;};
 g.countPic=(c,x,y)=>{img(c,A+'w1.png',x-2,y+2);};
 g.back=function(c){S.back(this,c,BG,{y:46,low:60,key:'w',over:z=>{z.globalAlpha=0.30;R(z,-200,0,1200,230-S.shift(this.rt,46),'#2a1a20');z.globalAlpha=1;}});};
 g.balance=function(c,ox){const by=this.by,gy=this.gy,po=pic(A+'post.png'),be=pic(W('beam')),x=320+ox;S.blob(c,x,gy-3,40,0.3);
  if(po){const y0=by-22,h=gy-2-y0,top=70,low=78;c.drawImage(po,0,0,45,top,x-22,y0,45,top);for(let z=top;z<h-low;z+=24){const n=Math.min(24,h-low-z);c.drawImage(po,0,44,45,n,x-22,y0+z,45,n);}c.drawImage(po,0,192-low,45,low,x-22,y0+h-low,45,low);}
  if(be)for(let q=0;q<312;q+=3){const o=Math.round((q+1.5-156)*Math.sin(this.a));c.drawImage(be,q,0,3,21,x-156+q,by-10+o,3,21);}
  for(const d of[-1,1]){const p=this.pan(d),px=p.x+ox;img(c,W('pan'),px-62,p.hook-3);if(ox)img(c,W('lip'),px-61,p.y);}};
 g.goods=function(c,x,y,o){const s=this.s,G=GOODS[s.g],ex=s.ex||[],sh=s.shake>0?Math.round(Math.sin(s.shake*42)*3*Math.min(1,s.shake*3)):0,put=(e,i)=>{if(e.k&&!(o&&o.bare)){const q=G.p[i%G.p.length];foot(c,A+G.x+'.png',x+q[0]+sh,y+q[1]);}};foot(c,A+G.b+'.png',x+sh,y+3);ex.forEach(put);};
 g.weight=function(c,i,x,y,o){o=o||{};const im=pic(this.lenNow(o)?W('stick-'+(i+1)):A+'w'+(i+1)+'.png');if(!im)return;const w=im.naturalWidth,h=im.naturalHeight;if(o.glow){c.globalAlpha=0.45+0.3*Math.sin(this.t*7);c.fillStyle='#fff0a0';c.beginPath();c.ellipse(x,y-h/2,w/2+7,h/2+7,0,0,7);c.fill();c.globalAlpha=1;}c.drawImage(im,Math.round(x-w/2),Math.round(y-h));};
 g.lenNow=function(o){return o&&o.len!=null?o.len:this.isLen();};
 g.water=function(c){const x=262,y=this.gy-8,im=pic(W('clock'));if(!im)return;const top=y-im.naturalHeight,k=this.left,h=Math.round(4+22*k);S.blob(c,x,y-1,24,0.3);
  R(c,x-2.5,top-h-1,5,h+4,INK);R(c,x-1.5,top-h,3,h+3,'#dcb878');for(let q=5;q<h;q+=5)R(c,x-1.5,top-h+q,3,1,'#7a5030');R(c,x-4.5,top-h-4,9,5,INK);R(c,x-3.5,top-h-3,7,3,k<0.25&&Math.sin(this.t*12)>0?'#fff0a0':'#cf4436');
  c.drawImage(im,Math.round(x-26),top);R(c,x-10,top+2,20,2,'#5f94a4');const d=this.drop,dy=top+62+Math.pow(d,2)*20;R(c,x-1.5,dy-1,3,5,'#22485a');R(c,x-0.8,dy,1.6,3,'#bfe6ee');};
 g.table=function(c,ox,s){const x=320+ox,y=this.tb,im=pic(W('table'));S.blob(c,x,y-2,176,0.3);if(im)c.drawImage(im,Math.round(x-180),y-im.naturalHeight);if(!s||!s.len)return;const n=Math.round(s.val*(s.show==null?1:s.show)),rope=s.g==='rope',q=pic(W(rope?'rope':'silk')),h=rope?11:21,x0=this.x0()+ox,y0=y-(rope?73:81);
  const strip=(xx,yy,a,w)=>{if(!q||w<1)return;c.globalAlpha=0.35;R(c,xx+1,yy+3,w,h,'#08060a');c.globalAlpha=1;R(c,xx-1,yy-1,w+2,h+2,'#1d0a0e');c.drawImage(q,a,0,w,h,xx,yy,w,h);R(c,xx+w-1,yy,1,h,rope?'#5f4a38':'#5a1414');};strip(x0,y0,0,n);
  if(s.cut){s.cutT+=1/60;const k=Math.min(1,s.cutT*1.4);if(k<1){c.globalAlpha=1-k*k;strip(x0+s.goal+8+k*16,y0+k*k*60,s.goal,s.cutL);c.globalAlpha=1;}}};
 g.sealDraw=function(c,b,o){const im=pic(W('seal')),lp=pic(W('loop')),y=Math.round(b.y+(o.down?3:0)+(o.rise||0)),x=Math.round(b.x),w=Math.round(b.w);if(!im)return;if(lp&&!o.flat)c.drawImage(lp,Math.round(x+w/2-14),y-13);
  if(o.glow){c.globalAlpha=0.5+0.35*Math.sin(this.t*7);R(c,x-4,y-4,w+8,60,'#fff6c0');c.globalAlpha=1;}c.globalAlpha=0.3;R(c,x+3,y+6,w-2,50,'#1a0c05');c.globalAlpha=1;c.drawImage(im,0,0,16,52,x,y,16,52);c.drawImage(im,20,0,60,52,x+16,y,w-32,52);c.drawImage(im,138,0,16,52,x+w-16,y,16,52);
  if(o.dim){c.globalAlpha=0.55;R(c,x+1,y+1,w-2,50,'#3a2018');c.globalAlpha=1;}if(o.good){c.globalAlpha=0.35;R(c,x+5,y+5,w-10,42,'#6fd08c');c.globalAlpha=1;}
  const ls=this.split(c,b.s,w-18),col=o.dim?'#d8b890':'#3a1608';ls.forEach((l,i)=>text(c,l,x+w/2,y+26+(i-(ls.length-1)/2)*17,14,col,'center'));};
 /* two lines, as equal as the words allow */
 const cut={};g.split=function(c,s,w){const key=s+'|'+w;if(cut[key])return cut[key];if(textW(c,s,14)<=w)return [s];const q=s.split(' ');let best=null,bw=1e9;for(let i=1;i<q.length;i++){const a=q.slice(0,i).join(' '),b=q.slice(i).join(' '),m=Math.max(textW(c,a,14),textW(c,b,14))-(/[.,]$/.test(a)&&m0(c,a,b,w)?40:0);if(m<bw){bw=m;best=[a,b];}}return cut[key]=best;};
 const m0=(c,a,b,w)=>textW(c,a,14)<=w&&textW(c,b,14)<=w;
 g.man=function(c,id,x,h,o){const im=pic(C+'figure-ying-'+id+'.png');S.blob(c,x,this.gy-1,h*0.2,0.32);if(!im)return;const w=h*im.naturalWidth/im.naturalHeight,b=o.step?Math.round(Math.abs(Math.sin(this.t*11))*3):Math.round(Math.max(0,Math.sin(this.t*2.4+x))*1.6);S.cover(c,im,Math.round(x-w/2),this.gy-h-b+(o.nod||0),w,h);};
 g.draw=function(c,t){const rt=this.rt,s=this.s,work=this.ph==='work',len=this.isLen(),live=this.live(),q=this.tab,ez=q*q*(3-2*q),wr=rt.written()||(s&&(s.help||s.miss>0));this.back(c);c.imageSmoothingEnabled=false;
  this.water(c);if(q<1)this.balance(c,Math.round(-720*ez));if(q>0)this.table(c,Math.round(720*(1-ez)),s);
  const nd=live&&s.help&&work?this.need():null;
  if(s&&!s.len&&q<=0){const p=this.pan(-1);if(s.land){this.goods(c,p.x,p.y);}img(c,W('lip'),p.x-61,p.y);
   if(s.star>0){const k=1-s.star/0.8;c.globalAlpha=Math.min(1,s.star*3);for(let i=0;i<8;i++){const a=i*0.785+0.3,r0=34+k*10,r1=r0+10;for(const [w,col] of[[5,INK],[2.6,'#fff0a0']]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(p.x+Math.cos(a)*r0,p.y-30+Math.sin(a)*r0*0.8);c.lineTo(p.x+Math.cos(a)*r1,p.y-30+Math.sin(a)*r1*0.8);c.stroke();}}c.lineWidth=1;c.globalAlpha=1;}
   if(s.stoneT!=null){const k=Math.min(1,s.stoneT/0.62),x=p.x+54*k,y0=p.y-20,y1=this.gy+4,im=pic(W('stone'));if(k>=1)S.blob(c,x,y1-1,16,0.3);if(im)c.drawImage(im,Math.round(x-17),Math.round(y0+(y1-y0)*k*k-Math.sin(k*3.14)*46-28));}
   if(live&&work&&(s.point>0||nd&&nd.do==='shake')){const y=p.y-84+Math.sin(t*7)*4;for(let i=0;i<9;i++)R(c,p.x-9+i,y+i,18-2*i,1,INK);for(let i=0;i<7;i++)R(c,p.x-7+i,y+1+i,14-2*i,1,GOLD);}}
  if(q<=0){const p=this.pan(1);const on=this.on.slice().sort((a,b)=>(b.dy||0)-(a.dy||0));on.reverse();if(!len)on.forEach(m=>{if(m.land)this.weight(c,m.i,m.x,m.y);});img(c,W('lip'),p.x-61,p.y);if(!len)on.forEach(m=>{if(!m.land)this.weight(c,m.i,m.x,m.y);});}
  if(len&&q>=1)this.on.forEach(m=>this.weight(c,m.i,m.x,m.y+6));
  if(s&&s.x>-69)this.man(c,s.f,s.x,this.h,{step:s.step&&/in|out/.test(this.ph)});if(s&&s.knock&&s.x>40&&Math.floor(t*2)%3<2){/* a drop of sweat */const x=s.x+this.h*0.13,y=this.gy-this.h*0.86+(t*14%9);R(c,x-2,y-1,5,7,INK);R(c,x-1,y,3,5,'#9fdcec');}
  this.man(c,'sunshu',592,this.h,{nod:this.nod>0?Math.round(Math.sin(this.nod/0.3*Math.PI)*3):0});
  /* the tray: five weights, or three sticks */
  if(!/why|ask/.test(this.ph)&&!(this.why&&this.why.done)&&s){const n=len?3:5;if(!len)img(c,W('tray'),364,this.ty-24);else{const y=this.ty-46;P.wood(c,353,y,283,46);}
   if((len&&q>0.5)||(!len&&q<0.5))for(let i=0;i<n;i++){const h=this.home(i),st=this.stock(i),glow=nd&&nd.do==='add'&&nd.i===i;if(st>1&&!len){c.globalAlpha=1;this.weight(c,i,h.x+4,h.y-4,{len});c.globalAlpha=0.35;c.globalAlpha=1;}if(st>0)this.weight(c,i,h.x,h.y,{len,glow});
     if(!len&&(wr||this.level===1)){const w=textW(c,NAMES[i],14)+4;R(c,h.x-w/2,h.y+1,w,17,INK);R(c,h.x-w/2+1,h.y+2,w-2,15,'#fff4dc');text(c,NAMES[i],h.x,h.y+9,14,INK,'center');}}}
  /* the seals, or the sentences */
  const bs=this.ph==='why'||this.why&&this.why.done&&/done/.test(this.ph)?this.why.o:null,fin=this.stamp&&/work|show|done|ask/.test(this.ph)?this.stamp.k:null;
  if(bs){const u=Math.max(0,1-this.why.t*5)*60;bs.forEach((b,i)=>this.sealDraw(c,b,{rise:u,flat:1,dim:b.out,good:this.why.done&&b.ok,glow:s.help&&b.ok&&!this.why.done}));}
  else if(work||fin){const ph=this.ph;this.ph='work';const l=this.seals();this.ph=ph;this.up_=Math.min(1,(this.up_||0)+0.08);l.forEach(b=>this.sealDraw(c,b,{rise:(1-this.up_)*70,down:this.dip&&this.dip.k===b.k||fin===b.k,good:fin===b.k,dim:!!fin&&fin!==b.k,glow:nd&&nd.do==='seal'&&b.k===this.keyOf()}));if(!l.length)this.up_=0;}else this.up_=0;
  if(work&&live&&!this.weighed&&!this.held&&!s.knock){const y=this.sy+14;P.plate(c,len?'Measure it with the sticks.':'Put weights on the balance.',184,y,{h:27,fill:'#fff4dc'});}
  for(const f of this.flies){const k=f.t,x1=f.x1==null?this.pan(-1).x:f.x1,y1=f.y1==null?this.pan(-1).y:f.y1,x=f.x+(x1-f.x)*k,y=f.y+(y1-f.y)*k-Math.sin(k*3.14)*26;if(f.goods)this.goods(c,x,y);else if(f.x_)foot(c,A+f.x_+'.png',x,y);else this.weight(c,f.w,x,f.y+(y1-f.y)*k,{len:f.len});}
  const h=this.held;if(h){const y=h.y-this.up(h),ov=this.over_(h),hh=len?6:WH[h.i]/2;if(ov&&!len){const p=this.pan(1);c.strokeStyle=GOLD;c.lineWidth=2;c.globalAlpha=0.6+0.3*Math.sin(t*8);c.beginPath();c.ellipse(p.x,p.y,62,10,0,0,7);c.stroke();c.globalAlpha=1;c.lineWidth=1;}this.weight(c,h.i,h.x,y+hh);}
  const k=this.talk||(live&&work?{v:AO,s:s.o.s,q:1}:null);if(k){const ao=k.v===AO,x=ao?592:Math.max(48,s?s.x:48),y=this.gy-this.h-3;if(k.v!==HER)S.bubble(c,rt,{x,y,text:k.s,shown:!k.q||wr,p:k.q&&live?S.left(rt):null,max:636});}
  this.fin.draw(c);};

 /* every line this game can say (tools/minigame-lines.js) */
 g.allLines=function(){const out=[],seen={},add=(v,s)=>{if(!seen[v+s]){seen[v+s]=1;out.push([v,s]);}};[AS,RANGE,ASL,RANGEL].forEach(l=>l.forEach(o=>add(AO,o.s)));Object.keys(SAY).forEach(k=>add(AO,SAY[k]));Object.keys(SEAL).forEach(k=>add(HER,SEAL[k]));
  FOLK.concat(SLY,CLOTH).forEach(f=>{add(f.v,f.hi);OK[f.v].forEach(s=>add(f.v,s));add(f.v,WHY);});FOLK.forEach(f=>{add(f.v,LOW[f.v]);add(f.v,HIGH[f.v]);});SLY.forEach(f=>add(f.v,CAUGHT[f.v]));CLOTH.forEach(f=>{add(f.v,SHORT[f.v]);add(f.v,LONG[f.v]);});
  ['low','high','ok'].forEach(r=>{add(HER,whyRight(r,'the weights',0));add(HER,whyRight(r,'the sticks',1));});[1,2,3].forEach(i=>add(HER,whyRight('low',ONE(i),0)));[3,4].forEach(i=>add(HER,whyRight('high',ONE(i),0)));[1,2,3,4].forEach(i=>add(HER,whyRight('ok',ONE(i),0)));[0,1,2].forEach(i=>['low','high','ok'].forEach(r=>add(HER,whyRight(r,STICK[i],1))));return out;};
 return g;
});
})();
