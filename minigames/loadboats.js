/* EnglishTown mini-game: Loading the Boats (October, the River Port, with the boatman; her paid job from day 19, a sad, quiet day).
   Three flat boats lie at the quay, one short, one longer, one the longest. Silk, jars, bronze pots, rice and shells stand on the planks.
   The boatman says what goes where, in comparisons, and she carries it over (drag, or tap the thing and then the boat):
     three boats   "The longest roll goes on the shortest boat."  "Put a roll as long as the red one next to it."   the longest boat leaves
     two boats     "The smaller jar goes on the longer boat."     "This boat is almost full. Is there enough room?"  the shorter one leaves
     one boat      "The pot is too heavy for the front."  Then two jars that look the same: one at the front, one at the back, and the
                   boat itself shows which is heavier: "The red one is heavier than the blue one." or "They are the same." How does she know?
   A boat sinks a little under what it carries and leans to where the weight is. A thing on the wrong boat makes it lean too far, and the
   boatman stops her before it tips. When a boat is right he unties the rope and it goes down the river. After the last one the evening
   comes, and far away over the reeds one lamp is lit, with somebody on the bench.
   Levels: 1 written, one order at a time; 2 written in the first half, two at a time; 3 only heard, two at a time.
   A calm game like Stock the Shelf (g.calm): no clock. Hearts only for a wrong thing, a wrong boat, a wrong end or a wrong sentence.
   Pictures: item-loadboats-* (tools/draft/ying/loadboats.py). Needs minigames.js, parts.js, stage.js. Offline.
   Parts of this file: words, a round, orders, loading, sentences, her hand, time, drawing. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,text,textW,panel,INK,GOLD}=P;
const A='assets/october/item-loadboats-',C='assets/characters/',MAN='boatman',HER='nar',pos=n=>A+n+'.png',clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ---------- the things: how wide and high they are, and how heavy ---------- */
const SILK=[36,54,72,90],JAR=[[21,29,1.5],[29,42,3],[39,57,5]],POT=[[29,29,3.5],[43,40,6.5],[55,53,9.5]],COL=['red','blue','green','yellow','black'];
const make=(k,n,col)=>k==='silk'?{k,n,col,w:SILK[n],h:19,m:1+n*0.6}:k==='jar'?{k,n,w:JAR[n][0],h:JAR[n][1],m:JAR[n][2],img:pos('jar-'+(n+1))}:k==='pot'?{k,n,w:POT[n][0],h:POT[n][1],m:POT[n][2],img:pos('pot-'+(n+1))}:
 k==='rice'?{k,n:0,w:38,h:40,m:4,img:pos('rice')}:k==='shells'?{k,n:0,w:41,h:37,m:3,img:pos('shells')}:{k:'same',n:0,col,w:25,h:43,m:3,img:pos('same-'+col)};
/* the three boats: the length of the deck */
const DECK=[84,162,204],NAMES=['silk','jar','pot'];
/* ---------- what he says. An order is two recordings, one after the other: the thing, and where it goes ---------- */
const EST={silk:[['shortest','short'],['longest','long']],jar:[['smallest','small'],['biggest','big']],pot:[['smallest','small'],['biggest','big'],['heaviest','heavy'],['lightest','heavy']]};
const ER={silk:[['shorter','short'],['longer','long']],jar:[['smaller','small'],['bigger','big']],pot:[['smaller','small'],['bigger','big'],['heavier','heavy'],['lighter','heavy']]};
const HIGH=/^(longest|longer|biggest|bigger|heaviest|heavier)$/,first=(q,k)=>'The '+q+' '+(k==='silk'?'roll':k),second=q=>'goes on the '+q+' boat.';
const AS=c=>'Put a roll as long as the '+c+' one next to it.',NEXT=k=>'Put the smaller '+k+' next to the bigger one.',TOO='The bigger pot is too heavy for the shorter boat.';
const BACK='The pot is too heavy for the front. Put it at the back.',FRONT='The jar is light enough. Put it at the front.',TRY='Two jars. Put one at the front and one at the back.';
const ROOM=k=>'This boat is almost full. Is there enough room for '+(k==='rice'?'this bag':k==='shells'?'this basket':'this '+k)+'?',HEAVY='Which one is heavier?',HOW='How do you know?';
const SAY={one:'Three boats today. Long way to go.',two:'Good. Two more boats.',three:'Only this one now.',thing:"That's not the one. Listen again.",short:"No, it isn't as long as that one.",long:"No, that one is longer.",
 tip:'Careful! Not on that boat.',close:'A little closer. Right next to it.',next:'Not there. It goes next to the bigger one.',dip:'Careful! Too heavy at the front.',back:'No, not at the back.',moreF:'A little more to the front.',moreB:'A little more to the back.',
 look:'Look at the boat again.',very:'Very big is fine. Too big is a problem.',again:'Almost. Say it again.',room:'Look at the space again.',go1:'This one is ready. Off you go!',go2:'And that one. Slowly, now.',go3:'That was the last one. Thank you.'};
const GOOD=['Good. It sits well there.',"That's the one.",'Just right.'],LAMP='The lamp is on again.';
const NOT=q=>'No, I need the '+q+' one.',NOTB=q=>'Not that boat. The '+q+' one.';
/* ---------- her sentences: one is true and well made; the others are false, or a real slip ---------- */
const roomSay=yes=>yes?[{s:'Yes. There is enough room.',ok:1},{s:"No. It's too big.",m:'room'},{s:"Yes. It's enough small.",m:'again'}]:[{s:"No. It's too big.",ok:1},{s:'Yes. There is enough room.',m:'room'},{s:"No. It's very big.",m:'very'}];
const heavier=(a,b)=>'The '+a+' one is heavier than the '+b+' one.',SAME='They are the same.';
const heavySay=(h,lv)=>h==='same'?[{s:SAME,ok:1},{s:heavier('red','blue'),m:'look'},{s:heavier('blue','red'),m:'look'}]:(o=>[{s:heavier(h,o),ok:1},Math.random()<0.5?{s:heavier(o,h),m:'look'}:{s:SAME,m:'look'},lv>1?{s:'The '+h+' one is more heavier than the '+o+' one.',m:'again'}:{s:heavier(o,h),m:'look'}])(h==='red'?'blue':'red');
const lower=(a,b)=>'The '+a+' is lower than the '+b+'.',LEVEL='The front is as low as the back.';
const howSay=d=>d===0?[{s:LEVEL,ok:1},{s:pick([lower('front','back'),lower('back','front')]),m:'look'},{s:'The front is same low with the back.',m:'again'}]:(a=>[{s:lower(a[0],a[1]),ok:1},{s:pick([lower(a[1],a[0]),LEVEL]),m:'look'},{s:'The '+a[0]+' is more low than the '+a[1]+'.',m:'again'}])(d>0?['front','back']:['back','front']);
const uniq=l=>{const s={};return l.filter(o=>!s[o.s]&&(s[o.s]=1));};

/* a round: st is how many boats are gone, o the orders of one question, go: the boat leaves after it */
const PLAN=[null,[{st:0,o:['a']},{st:0,o:['b']},{st:0,o:['c'],go:2},{st:1,o:['d']},{st:1,o:['e']},{st:1,o:['room'],go:0},{st:2,o:['g']},{st:2,o:['try'],go:1}],
 [{st:0,o:['a','b']},{st:0,o:['c'],go:2},{st:1,o:['d']},{st:1,o:['e']},{st:1,o:['room'],go:0},{st:2,o:['g','h']},{st:2,o:['try'],go:1}],
 [{st:0,o:['a','b']},{st:0,o:['c'],go:2},{st:1,o:['d','e']},{st:1,o:['room'],go:0},{st:2,o:['g','h']},{st:2,o:['try'],go:1}]];
const IDS=['as','enough','long','short','big','small','heavy','too'];

MiniGames.titles.loadboats='Loading the Boats';
MiniGames.register('loadboats',function(){
 const g={view:{minH:288},cfg:{warm:0,rush:6},rulebook:true,calm:true,controls:'tap',minWords:3,maxWords:8,title:'LOADING THE BOATS',capX:375,outro:true,voice:MAN,
  card:{host:'The boatman',face:C+'face-ying-boatman.png',goal:'Listen, and put each thing on the right boat.'}};

 /* ================= a round ================= */
 g.makeWords=function(list,ctx,opts){this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));return IDS.map(id=>{const w=Object.assign({},S.word(id)||{id,t:id});w.isNew=id==='as'||id==='enough';if(w.pic!==true)w.draw=S.hearIcon;return w;});};
 g.wordFor=function(id){return this.rt.words.find(w=>w.id===id)||this.rt.words[0];};
 g.init=function(rt){this.rt=rt;this.fin=new S.Finger(this);const d=rt.dir;this.demo=d.q.some(x=>x.demo);const Q=(pl,o)=>Object.assign({word:rt.words[0],pl},o),p=PLAN[this.level];
  d.q=(this.demo?[Q({st:0,o:['show']},{phase:'show',text:true,demo:true})]:[]).concat(p.map((q,i)=>Q(q,{phase:i===p.length-1?'finale':'rush',special:i===p.length-1})));d.finale=true;
  S.preload([C+'figure-ying-boatman.png',C+'face-ying-her.png'].concat(['day','evening','boat-1','boat-2','boat-3','jar-1','jar-2','jar-3','pot-1','pot-2','pot-3','rice','shells','same-red','same-blue','post','board','lamp'].map(pos),COL.map(c=>pos('silk-'+c))));
  this.boats=shuffle([0,1,2]).map(n=>({n,w:DECK[n],items:[],s:0,vs:0,a:0,va:0,ph:Math.random()*6,out:0}));this.quay=[];this.flies=[];this.lines=[];this.talk=null;this.held=null;this.sel=null;this.bad=null;this.ord=[];this.tiles=null;
  this.guest=this.set=this.said=this.splash=null;this.go=null;this.ph='gap';this.w=0.3;this.st=-1;this.t=0;this.act=0;this.nod=0;this.eve=0;this.eveTo=0;this.lamp=0;this.dark=0;this.met=[];this.lit=this.spoke=0;this.over=false;this.goodN=(Math.random()*3)|0;
  /* some of it is on the boats already: one silk on the longest, one jar (or pot) on the middle one */
  this.cols=shuffle(COL.slice());this.mate=make('silk',1,this.cols[0]);this.put0(2,this.mate,100);this.vary=pick(this.level===1?['next','next','back','front']:['next','front']);this.big=make(this.level===1&&this.vary==='next'&&Math.random()<0.5?'pot':'jar',1);this.put0(1,this.big,64);
  this.onView(rt.vw);};
 /* the word this question is about, for the result card; a tick or a cross stays under the boatman's bubble */
 g.about=function(id){const w=this.wordFor(id),l=this.met;if(l.indexOf(w)<0)l.push(w);this.rt.turn.word=w;this.rt.dir.met=l.slice();};
 g.low=function(y){return Math.max(y,this.y2-this.mh+48);};
 g.boat=function(n){return this.boats.find(b=>b.n===n);};
 g.put0=function(n,it,x){const b=this.boat(n);it.b=b;it.px=x;b.items.push(it);b.items.sort((p,q)=>p.px-q.px);this.pack(b);it.rx=it.tx;};
 /* a phone 288 high up to a tablet 480 high: the quay goes down, there is more sky and more floor */
 g.onView=function(v){const H=Math.round(v.H-v.bot),x=Math.max(0,H-296);this.fl=H;this.Q=Math.round(196+x*0.565+v.top*0.4);this.y1=Math.round(this.Q+33+x*0.12);this.y2=Math.round(Math.min(H-9,this.y1+57+x*0.1));this.mh=Math.round(174+x*0.25);
  const all=DECK.reduce((a,b)=>a+b+25,0),x0=97,gap=(637-x0-all)/2;let q=x0;this.boats.forEach((b,i)=>{b.x=q+11;b.wl=this.Q-(i===1?17:11);q+=b.w+25+gap;});
  if(this.fin)this.fin.stop();this.held=null;this.places();this.quay.forEach(o=>{if(!o.moving)o.x=o.hx;o.y=o.hy;/* also what is still on its way in */});};
 g.places=function(){const row=(l,y)=>{const w=l.reduce((n,o)=>n+o.w,0),gp=Math.min(34,(516-w)/Math.max(1,l.length));let x=374-(w+gp*(l.length-1))/2;l.forEach(o=>{o.hx=Math.round(x+o.w/2);o.hy=y;x+=o.w+gp;});};if(!this.set)return;row(this.set.filter(o=>o.k==='silk'),this.y1);row(this.set.filter(o=>o.k!=='silk'),this.y2);};
 /* new things come along the quay; what is left over goes back */
 g.bring=function(list){this.clear();this.set=list;this.places();list.forEach((o,i)=>{o.x=o.hx+560;o.y=o.hy;o.moving=0.15+i*0.05;this.quay.push(o);});this.sel=null;};
 g.clear=function(){this.quay.forEach((o,i)=>this.flies.push({it:o,x:o.x,y:o.y,x1:o.x,y1:this.fl+80,t:0,d:0.3+i*0.03,flat:1}));this.quay=[];this.set=null;this.sel=null;};
 g.free=function(b){return b.w-b.items.reduce((n,o)=>n+o.w,0);};

 /* ================= the orders ================= */
 g.stage=function(st){this.st=st;const lv=this.level,J=n=>make('jar',n),T=n=>make('pot',n),l=[];
  if(st===0){const all=lv>1||this.demo,k=all?0:Math.random()<0.5?1:2;shuffle(lv>1?[0,1,2,3]:[0,1,3]).forEach((n,i)=>l.push(make('silk',n,this.cols[1+i])));if(k!==2)l.push(J(0),J(1),J(2));if(k!==1)l.push(T(0),T(1),T(2));}
  else if(st===1){/* two of each kind; what goes on the last boat has to leave room for what comes later */
   const s=this.free(this.boat(0))-22,m=lv===1?40:29,kinds=shuffle(NAMES.slice()),W=(k,n)=>make(k,n,'red').w;this.pair={};
   const can=(k,lim)=>{const o=[];for(let n=0;n<3;n++){[n,n+1].forEach(q=>{if(n+1<(k==='silk'?4:3)&&W(k,q)<=lim)o.push({k,lo:n,to:q});});}return o;};
   const too=lv>1&&Math.random()<0.45,ks=kinds.find(k=>can(k,s).length&&!(too&&k==='pot'))||'jar',km=too?'pot':kinds.find(k=>k!==ks&&can(k,m).length)||(ks==='jar'?'pot':'jar');
   this.pair.s=pick(can(ks,s));this.pair.m=too?{k:'pot',lo:0,to:1,too:1}:pick(can(km,m));if(!this.pair.s)this.pair.s={k:ks,lo:0,to:0};
   [this.pair.s,this.pair.m].forEach(p=>{l.push(make(p.k,p.lo,this.cols[1]),make(p.k,p.lo+1,this.cols[2]));});const r=NAMES.find(k=>k!==ks&&k!==km);if(lv>1)l.push(make(r,1,this.cols[3]));l.push(make(pick(['rice','shells'])));this.flip=Math.random()<0.5;}
  else{l.push(make(this.big.k,0),make('silk',0,this.cols[4]));if(this.big.k==='jar')l.push(T(0));else l.push(J(0));l.push(make('rice'),make('shells'));}
  this.bring(shuffle(l));};
 /* one order: it (what), b (which boat), and for some a place on it */
 g.order=function(k){const Qy=this.quay,of=(kd,n)=>Qy.find(o=>o.k===kd&&(n==null||o.n===n)),lv=this.level;
  const est=(n,lim,no)=>{const o=[];NAMES.forEach(kd=>{const l=Qy.filter(q=>q.k===kd);if(l.length<3||kd===no)return;const s=l.slice().sort((a,b)=>a.n-b.n);EST[kd].forEach(w=>{const it=HIGH.test(w[0])?s[s.length-1]:s[0];if(it.w<=lim)o.push({it,w,kd});});});const q=pick(o),bq=n===2?'longest':'shortest';return q&&{it:q.it,b:n,s:[first(q.w[0],q.kd),second(bq)],q:q.w[0],bq,id:q.w[1]};};
  if(k==='show')return {it:of('jar',0),b:2,s:[first('smallest','jar'),second('longest')],q:'smallest',bq:'longest',id:'small'};
  if(k==='a')return est(2,this.free(this.boat(2))-54,null);
  if(k==='b')return est(0,40,this.ord[0]?this.ord[0].it.k:null)||est(0,40);
  if(k==='c')return {it:of('silk',1),b:2,near:this.mate,s:[AS(this.mate.col)],id:'as'};
  if(k==='d'||k==='e'){const m=(k==='d')===this.flip,p=m?this.pair.m:this.pair.s,it=of(p.k,p.to),w=pick(ER[p.k].filter(z=>HIGH.test(z[0])===p.to>p.lo)),bq=m?'longer':'shorter';return p.too?{it,b:1,s:[TOO],q:'bigger',bq:'longer',id:'too'}:{it,b:m?1:0,s:[first(w[0],p.k),second(bq)],q:w[0],bq,id:w[1]};}
  const rem=this.free(this.boat(1))-50-(this.ord[0]?this.ord[0].it.w:0);
  if(k==='g'||k==='h'){let v=k==='h'?'back':this.vary;if(v==='back'&&rem<30){if(k==='h')return null;v='next';}const kd=this.big.k;
   if(v==='next')return {it:of(kd,0),b:1,at:'next',s:[NEXT(kd)],id:'small'};if(v==='back')return {it:of('pot',0),b:1,at:'back',s:[BACK],id:'too'};return {it:of('jar',0),b:1,at:'front',s:[FRONT],id:'enough'};}
  return null;};
 g.next=function(t){const p=t.pl,lv=this.level;this.go=p.go;this.pl=p;this.ord=[];this.tiles=null;this.help=false;this.miss=0;this.act=0;this.fresh=0;let intro=null;
  if(p.st!==this.st){intro=[MAN,[SAY.one,SAY.two,SAY.three][p.st]];this.stage(p.st);}
  if(p.o[0]==='room'){this.roomQ(t);return;}if(p.o[0]==='try'){this.tryQ(t);return;}
  p.o.forEach(k=>{const o=this.order(k);if(o)this.ord.push(o);});this.about(this.ord[0].id);this.ph='work';this.said=[].concat(...this.ord.map(o=>o.s.map(s=>[MAN,s,1])));this.tell((intro?[intro]:[]).concat(this.said));};
 g.tell=function(ls,then){this.lines=ls.slice();this.after=then||null;this.speakNext();};
 /* the clips of an order follow each other as one */
 g.speakNext=function(){const l=this.lines.shift();if(!l){this.talk=null;const f=this.after;this.after=null;if(f)f();return;}const cl=[[l[0],l[1]]];if(l[2])while(this.lines.length&&this.lines[0][2]){const m=this.lines.shift();cl.push([m[0],m[1]]);}
  this.talk={v:l[0],s:l[1],q:l[2],t:0};if(l[0]===MAN)this.nod=0.3;S.speak(this.rt,cl,!!(this.rt.dir.slow||this.slowT));this.slowT=0;};
 g.live=function(){const rt=this.rt,t=rt.turn;return !!(t&&!t.done&&/^(work|tiles)$/.test(this.ph)&&!this.bad&&!(rt.lockT>0)&&!rt.ending&&!rt.noMore&&!this.quay.some(o=>o.moving));};
 g.onHear=function(){if(this.live()&&this.said)this.tell(this.said);};
 g.onHint=function(){const t=this.rt.turn;if(!this.live()||!t)return;this.rt.hint();this.help=true;this.slowT=1;if(this.said)this.tell(this.said);};

 /* ================= on the boats ================= */
 /* the things on a deck stand in a row, each as near as it can be to where she put it; tx: the middle of it, from the back of the deck */
 g.pack=function(b){const l=b.items,n=l.length;let e=0;l.forEach(o=>{o.tx=Math.max(e+o.w/2,o.px);e=o.tx+o.w/2;});let r=b.w;for(let i=n-1;i>=0;i--){l[i].tx=Math.min(l[i].tx,r-l[i].w/2);r=l[i].tx-l[i].w/2;}};
 g.load=function(o,it,rx){const b=this.boat(o?o.b:1);this.quay=this.quay.filter(q=>q!==it);it.b=b;const l=b.items;
  if(o&&o.near||o&&o.at==='next'){const m=o.near||this.big,i=l.indexOf(m),right=rx>=m.tx;it.px=right?m.tx+(m.w+it.w)/2+1:m.tx-(m.w+it.w)/2-1;l.splice(right?i+1:i,0,it);}
  else if(o&&o.at==='front'){it.px=b.w-it.w/2;l.push(it);}else if(o&&o.at==='back'){it.px=it.w/2;l.unshift(it);}
  else{it.px=rx;let i=0;while(i<l.length&&l[i].tx<rx)i++;l.splice(i,0,it);}
  this.pack(b);it.rx=clamp(rx,it.w/2,b.w-it.w/2);it.fall=0.16;b.vs+=8+it.m*5;b.va+=(it.tx/b.w-0.5)*it.m*8;Sound.tone(200-it.m*9,0.13,'triangle',0.13,110);Sound.tone(420,0.16,'sine',0.025,220,0.08);};
 g.rim=function(b){return b.wl-31+b.s+Math.sin(this.t*1.3+b.ph)*0.9;};
 g.off=function(b,rx){return b.a*(rx-b.w/2)/(b.w/2);};
 g.open=function(){return this.ord.filter(o=>!o.done);};
 g.drop=function(it,b,rx){const rt=this.rt,t=rt.turn,op=this.open();if(!it||!b||!t||t.done)return;this.sel=null;this.fresh=0;
  if(it.k==='same'){const o=this.quay.find(q=>q.k==='same'&&q!==it),oth=b.items.find(q=>q.k==='same'),fr=oth?!(oth.end>0):rx>b.w/2;it.end=fr?1:-1;this.load({b:1,at:fr?'front':'back'},it,rx);if(!o){this.ord[0].done=1;this.T=0;}return;}
  const o=op.find(q=>q.it===it),back=()=>{it.x=it.hx;it.y=it.hy;};
  if(o&&this.boat(o.b)===b){
   if(o.at==='next'){const l=b.items,i=l.indexOf(this.big),m=this.big;let j=0;while(j<l.length&&l[j].tx<rx)j++;if(j!==i&&j!==i+1)return this.wrong(it,b,rx,SAY.next,'next',o);if(Math.abs(rx-m.tx)>(m.w+it.w)/2+34){rt.slip();this.flyHome(it);this.tell([[MAN,SAY.close]]);return;}}
   if(o.at==='front'||o.at==='back'){const f=rx/b.w;if(f>0.38&&f<0.62){rt.slip();this.flyHome(it);this.tell([[MAN,o.at==='front'?SAY.moreF:SAY.moreB]]);return;}if((f>0.5)!==(o.at==='front'))return this.wrong(it,b,rx,o.at==='front'?SAY.back:SAY.dip,'end',o);}
   this.load(o,it,rx);o.done=1;const y=this.rim(b)-it.h;if(!t.demo&&!this.miss)rt.test(o.id,true);
   if(this.open().length){Sound.right(1);rt.parts.push(new P.FX.Mark(b.x+it.tx,this.low(y),true));this.lines=[];this.talk=null;return;}
   this.good(b.x+it.tx,this.low(y));return;}
  /* the wrong thing, or the right thing on the wrong boat */
  back();const w=op[0],same=op.find(q=>q.it.k===it.k);
  if(o)return this.wrong(it,b,rx,o.bq?NOTB(o.bq):SAY.tip,'boat',o);
  const q=same||w;this.wrong(it,b,rx,!same?SAY.thing:q.near?(it.w>q.it.w?SAY.long:SAY.short):q.q&&q.s[0]!==TOO?NOT(q.q):SAY.thing,'thing',q);};
 g.wrong=function(it,b,rx,s,kind,o){const rt=this.rt,d=rx>b.w/2?1:-1;this.quay=this.quay.filter(q=>q!==it);this.bad={it,b,rx:clamp(rx,it.w/2-4,b.w-it.w/2+4),d,t:0,s};this.miss++;this.help=true;b.va+=d*40;b.vs+=30;this.splash={x:b.x+(d>0?b.w:0),y:b.wl,t:0};
  rt.fxWrong(b.x+this.bad.rx,this.low(this.rim(b)-it.h));Sound.tone(500,0.3,'sine',0.04,160,0.05);this.about(o.id);rt.test(o.id,false);rt.markMiss();if(rt.failed)this.over=true;};
 g.flyHome=function(it,x,y){if(this.quay.indexOf(it)<0)this.quay.push(it);if(x!=null){it.x=x;it.y=y;}it.back=1;};
 g.good=function(x,y){const rt=this.rt,t=rt.turn;rt.fxRight(x,y);if(t.special)rt.fxHearts(x,y);rt.endTurn(t);this.ph='done';this.T=0;this.said=null;const s=this.go!=null?[SAY.go2,SAY.go3,SAY.go1][this.go]:GOOD[this.goodN++%GOOD.length];this.tell([[MAN,s]]);};

 /* ================= the sentences ================= */
 g.roomQ=function(t){const b=this.boat(0);this.clear();let x=0;b.items.forEach(o=>{o.px=x+o.w/2;x+=o.w;});this.pack(b);const f=this.free(b),all=[make('jar',0),make('jar',1),make('jar',2),make('pot',0),make('pot',1),make('pot',2),make('rice'),make('shells')],yes=all.filter(o=>o.w<=f&&o.w>f-24),no=all.filter(o=>o.w>=f+11&&o.w<=f+34);
  const y=yes.length&&(!no.length||Math.random()<0.5),it=this.guest=pick(y?yes:no.length?no:all.slice(-1));it.x=Math.min(632-it.w/2,b.x+b.w-f/2+8);it.y=this.Q+26;it.x0=60;it.t=0;this.yes=!!y;this.about(y?'enough':'too');this.said=[[MAN,ROOM(it.k),1]];this.ask(roomSay(y),this.said);};
 g.tryQ=function(t){this.about('heavy');const d=Math.random()<0.4?0:Math.random()<0.5?1:-1,r=make('same',0,'red'),u=make('same',0,'blue');r.m=3+d*1.6;u.m=3-d*1.6;this.heavy=d>0?'red':d<0?'blue':'same';this.bring(shuffle([r,u]));this.ord=[{it:r,b:1,s:[TRY],id:'heavy'}];this.ph='work';this.said=[[MAN,TRY,1]];this.tell(this.said);};
 g.ask=function(list,said){this.ph='tiles';this.act=0;this.said=said;this.tiles={t:0,o:shuffle(uniq(list)).slice(0,3)};const n=this.tiles.o.length,w=172,x0=98;this.tiles.o.forEach((o,i)=>{o.x=x0+i*(w+9);o.w=w;o.h=62;});this.tell(said);};
 g.tileY=function(){return this.fl-68-Math.round(Math.max(0,this.fl-296)*0.2);};
 g.answer=function(i){const rt=this.rt,T=this.tiles,o=T&&T.o[i],t=rt.turn;if(!this.live()||!o||o.out||T.done)return;const y=this.tileY(),id=t.word.id;
  if(o.ok){T.done=1;this.said=null;this.lines=[];this.talk=null;this.after=null;S.speak(rt,[[HER,o.s]]);
   if(this.guest){this.good2=1;Sound.right(3);this.ph='said';this.T=0;return;}
   if(!T.how){Sound.right(2);rt.parts.push(new P.FX.Mark(o.x+o.w/2,y+6,true));this.ph='how';this.T=0;return;}
   rt.test(id,!t.missed);this.ph='said';this.T=0;return;}
  o.out=1;this.miss++;this.help=this.miss>1||this.level===1;rt.fxWrong(o.x+o.w/2,y+8);rt.test(id,false);rt.markMiss();if(rt.failed){this.over=true;return;}this.tell([[MAN,SAY[o.m]]].concat(this.miss>1?this.said:[]));};

 /* ================= her hand ================= */
 g.itemAt=function(x,y){let best=null,bd=1e9;for(const o of this.quay){const w=Math.max(23,o.w/2+3),h=Math.max(o.h,34);if(Math.abs(x-o.x)>w||y>o.y+10||y<o.y-h-7)continue;const d=Math.abs(x-o.x)/w+Math.abs(y-(o.y-o.h/2))/h;if(d<bd){bd=d;best=o;}}return best;};
 g.boatAt=function(x,y){if(y>this.Q+16||y<44)return null;let best=null,bd=1e9;for(const b of this.boats){if(b.out||b.gone)continue;const d=x<b.x?b.x-x:x>b.x+b.w?x-b.x-b.w:0;if(d<bd){bd=d;best=b;}}return bd<=20?best:null;};
 g.onDown=function(x,y){if(!this.live())return false;if(this.ph==='tiles'){const i=this.tiles.o.findIndex(o=>P.inBox({x:o.x,y:this.tileY(),w:o.w,h:o.h},x,y,3));if(i<0)return false;this.answer(i);return true;}
  const it=this.itemAt(x,y);if(it){if(this.sel===it){this.sel=null;Sound.pop();}this.held={it,x,y,sx:x,sy:y,dx:it.x-x,far:0};Sound.pick();return true;}
  if(this.sel){const b=this.boatAt(x,y);if(b){this.drop(this.sel,b,x-b.x);return true;}this.sel=null;return true;}return false;};
 g.onMove=function(x,y){const h=this.held;if(!h)return;h.x=x;h.y=y;h.far=Math.max(h.far,Math.hypot(x-h.sx,y-h.sy));if(h.far>7)this.sel=null;};
 /* where the held thing is: its middle, its foot */
 g.at=function(h){return {x:h.x+h.dx*Math.max(0,1-h.far/40),y:h.y+Math.min(14,h.it.h/2)-(this.rt.isAuto()?0:S.holdY())};};
 g.onUp=function(x,y,cancel){const h=this.held;this.held=null;if(!h)return;const it=h.it;if(cancel)return;if(h.far<=7){this.sel=this.rt.isAuto()?null:it;return;}const p=this.at(h),b=this.boatAt(p.x,p.y-10);if(b){it.x=p.x;it.y=p.y;this.drop(it,b,p.x-b.x);}else{this.flyHome(it,p.x,p.y);Sound.pop();}};
 g.targets=function(){if(!this.live())return [];if(this.ph==='tiles')return this.tiles.o.map((o,i)=>({id:'t'+i,x:o.x,y:this.tileY(),w:o.w,h:o.h})).filter((o,i)=>!this.tiles.o[i].out);
  const o=this.quay.map(q=>({id:'i'+this.set.indexOf(q),x:q.x-Math.max(13,q.w/2),y:q.y-Math.max(26,q.h),w:Math.max(26,q.w),h:Math.max(26,q.h)}));if(this.sel){const k=this.st===2?[0.12,0.31,0.5,0.69,0.88]:[0.5];this.boats.forEach(b=>{if(b.out||b.gone)return;const w=b.w/k.length;k.forEach((f,i)=>o.push({id:'b'+b.n+'_'+f,x:b.x+i*w,y:b.wl-66,w,h:70}));});}return o;};
 g.pick=function(id){if(!this.live())return;if(id[0]==='t')this.answer(+id.slice(1));else if(id[0]==='i'){const it=this.set[+id.slice(1)];this.sel=this.sel===it?null:it;Sound.pick();if(this.sel&&this.rt.selId!=null){const b=this.boats.find(q=>!q.out&&!q.gone);this.rt.selId='b'+b.n+'_0.5';}}
  else if(this.sel){const q=id.slice(1).split('_'),b=this.boat(+q[0]);this.sel.y=this.rim(b)-4;this.drop(this.sel,b,b.w*+q[1]);}};
 /* what is still to do, for the hint and the checks */
 g.need=function(){const o=this.open()[0];if(!o)return null;if(this.pl.o[0]==='try'){const it=this.quay.find(q=>q.k==='same');if(!it)return null;const b=this.boat(1),z=b.items.find(q=>q.k==='same');return {it,b,rx:z?(z.end>0?0.1:0.9)*b.w:(it===this.set[0]?0.1:0.9)*b.w};}
  const b=this.boat(o.b),l=b.items,m=o.near||(o.at==='next'?this.big:null);let rx=b.w/2;if(m){const lt=m.tx-m.w/2,rt=b.w-m.tx-m.w/2,right=rt>=lt;rx=m.tx+(right?1:-1)*((m.w+o.it.w)/2+2);}else if(o.at)rx=(o.at==='front'?0.88:0.12)*b.w;else{/* the widest open space */let e=0,bw=-1;l.concat([{tx:b.w,w:0}]).forEach(q=>{const s=q.tx-q.w/2-e;if(s>bw){bw=s;rx=e+s/2;}e=q.tx+q.w/2;});}return {it:o.it,b,rx:clamp(rx,3,b.w-3),o};};

 /* ================= time ================= */
 g.update=function(dt){const rt=this.rt,sp=Math.max(0.85,rt.speed());this.t+=dt;if(this.nod>0)this.nod-=dt;this.fresh+=dt;if(this.splash&&(this.splash.t+=dt)>0.6)this.splash=null;
  this.eve+=clamp(this.eveTo-this.eve,-dt*0.3,dt*(this.eveTo===1?0.34:0.12));
  if(this.talk)this.talk.t+=dt;if(!(rt.talkT>0.02)&&!rt.paused){if(this.lines.length&&(!this.talk||this.talk.t>0.3))this.speakNext();else if(!this.lines.length&&this.talk&&this.talk.t>0.5&&!this.talk.q){this.talk=null;const f=this.after;this.after=null;if(f)f();}}
  /* the things on the quay */
  const e=1-Math.pow(0.0004,dt);for(const o of this.quay){if(o.moving){o.moving-=dt;if(o.moving<=0){o.moving=0.001;o.x+=(o.hx-o.x)*e*1.3;if(Math.abs(o.x-o.hx)<1){o.x=o.hx;o.moving=0;}}}else if(o.back){o.x+=(o.hx-o.x)*e*1.4;o.y+=(o.hy-o.y)*e*1.4;if(Math.hypot(o.x-o.hx,o.y-o.hy)<1){o.x=o.hx;o.y=o.hy;o.back=0;Sound.place();}}}
  for(const f of this.flies){f.t+=dt/f.d;if(f.t>=1&&f.f)f.f();}this.flies=this.flies.filter(f=>f.t<1);
  if(this.guest&&this.guest.t<1)this.guest.t=Math.min(1,this.guest.t+dt*2.2);if(this.tiles)this.tiles.t+=dt;
  /* the boats: they sink under what they carry, lean to where it is, and rock until they are still */
  for(const b of this.boats){let m=0,q=0,tr=null;for(const o of b.items){o.rx+=(o.tx-o.rx)*Math.min(1,dt*9);if(o.fall>0)o.fall-=dt;if(o.k==='same')tr=(tr||0)+(o.m-3)*(o.end||0);else{q+=o.m*(o.tx/b.w-0.5);}m+=o.m;}
   let s=Math.min(12,m*0.55),a=tr!=null&&(this.ord[0]&&this.ord[0].done||b.out)?tr*2.9:clamp(q*0.55,-3,3);if(tr!=null&&!(this.ord[0]&&this.ord[0].done)&&!b.out){const z=b.items.find(o=>o.k==='same');a=(z.end||0)*4;}
   if(this.bad&&this.bad.b===b&&this.bad.t<1.1){s+=5;a=this.bad.d*Math.min(15,9+this.bad.it.m);}
   b.vs+=((s-b.s)*60-b.vs*7)*dt;b.s+=b.vs*dt;b.va+=((a-b.a)*34-b.va*4.2)*dt;b.a=clamp(b.a+b.va*dt,-17,17);
   if(b.out&&!b.gone){b.out+=dt*(0.7+sp*0.3);if(b.x+b.dx>760)b.gone=true;const k=b.out;b.dy=-13*Math.min(1,Math.max(0,k-0.7)/1.2);b.dx=k<1?0:Math.pow(k-1,2)*88;}}
  const Bd=this.bad;if(Bd){Bd.t+=dt;if(Bd.t>1.1&&!Bd.sent){Bd.sent=1;const p=this.badAt();this.flyHome(Bd.it,p.x,p.y);this.bad=null;if(!this.over)this.tell([[MAN,Bd.s]].concat(this.miss>1?this.said||[]:[]));}}
  if(this.ph==='gap'){this.w-=dt;if(this.w<=0&&!(rt.talkT>0)&&!this.talk&&(this.st===2||!this.boats.some(b=>b.out&&!b.gone&&b.x+b.dx<600))){/* she watches it go before the next order: "the longer boat" is one of those still here */const d=rt.dir;d.q=d.q.filter(q=>q.pl);const t=rt.nextTurn();if(t)this.next(t);else if(rt.noMore)this.evening();}}
  else if(this.ph==='work'){if(this.ord[0]&&this.ord[0].done&&this.pl.o[0]==='try'){this.T+=dt;if(this.T>1.7&&!(rt.talkT>0))this.ask(heavySay(this.heavy,this.level),[[MAN,HEAVY,1]]);}}
  else if(this.ph==='how'){this.T+=dt;if(this.T>0.4&&!(rt.talkT>0)){const b=this.boat(1),r=b.items.find(o=>o.col==='red'&&o.k==='same');this.ask(howSay(this.heavy==='same'?0:(this.heavy==='red'?1:-1)*r.end),[[MAN,HOW,1]]);this.tiles.how=1;}}
  else if(this.ph==='said'){this.T+=dt;if(this.T>0.3&&!(rt.talkT>0)){const b=this.boat(this.go);if(this.guest){const it=this.guest;this.guest=null;rt.test(this.yes?'enough':'too',!rt.turn.missed);if(this.yes){const x=it.x,rx=b.w-it.w/2;this.flies.push({it,x,y:it.y,x1:b.x+rx,y1:this.rim(b)+2,t:0,d:0.36,f:()=>{this.load({b:0,at:'front'},it,rx);this.good(b.x+rx,this.low(0));}});this.ph='fly';}else{this.flies.push({it,x:it.x,y:it.y,x1:it.x,y1:this.fl+80,t:0,d:0.5,flat:1});this.good(b.x+b.w/2,this.low(0));}}else this.good(b.x+b.w/2,this.low(0));}}
  else if(this.ph==='done'){this.T+=dt;if(this.T>0.45&&!(rt.talkT>0)&&!this.lines.length&&!this.talk){this.tiles=null;if(this.go!=null){const b=this.boat(this.go);b.out=0.001;b.dx=b.dy=0;this.go=null;if(this.st===2)this.clear();this.eveTo=[0.16,0.36,0.6][this.st];Sound.tone(300,0.1,'triangle',0.08,500);Sound.tone(170,0.5,'sine',0.05,110,0.2);this.w=this.st===2?2.2:0.4;}else this.w=0.25/sp;this.ph='gap';}}
  else if(this.ph==='end'){this.T+=dt;this.dark=clamp((this.T-1.2)/2.4,0,1);this.lamp=clamp((this.T-2.6)/0.8,0,1);if(this.T>2.6&&!this.lit){this.lit=1;Sound.tone(1175,0.7,'sine',0.04);Sound.tone(1760,0.9,'sine',0.03,null,0.16);}if(this.T>3.9&&!this.spoke){this.spoke=1;S.speak(rt,[[HER,LAMP]]);}if(this.T>6.2&&!(rt.talkT>0)&&!this.over){this.over=true;rt.endRound();}}
  this.auto(dt);this.fin.step(dt);};
 g.evening=function(){if(this.ph==='end')return;this.ph='end';this.T=0;this.eveTo=1;};
 g.badAt=function(){const d=this.bad,b=d.b,u=b.items.find(o=>Math.abs(o.rx-d.rx)<(o.w+d.it.w)/2-3);return {x:b.x+d.rx,y:this.rim(b)+2+this.off(b,d.rx)-(u?Math.min(u.h-2,30):0)};};
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.talkT>0||this.held||this.lines.length||this.flies.length||this.quay.some(o=>o.back))return;this.act+=dt;if(this.act<(rt.turn.demo?0.6:0.45))return;this.act=0;const demo=rt.turn.demo,bad=!!(rt.auto&&rt.err&&!demo&&Math.random()<rt.err),sp=demo?250:420;
  if(this.ph==='tiles'){if(this.tiles.t<0.8)return;const o=this.tiles.o,l=o.filter(q=>!q.out&&(bad?!q.ok:q.ok)),q=l.length?pick(l):o.find(z=>z.ok),y=this.tileY();f.x=q.x+q.w/2+40;f.y=y+50;f.go([[q.x+q.w/2,y+34,0.1]],null,sp);return;}
  const n=this.need();if(!n)return;let it=n.it,b=n.b,rx=n.rx;if(bad){const oth=this.boats.filter(q=>q!==b&&!q.out&&!q.gone),l=this.quay.filter(q=>!this.ord.some(o=>o.it===q)&&q.k!=='same');if(n.o&&n.o.at&&/front|back/.test(n.o.at)&&Math.random()<0.6)rx=b.w-rx;else if(oth.length&&Math.random()<0.5)b=pick(oth);else if(l.length)it=pick(l);}
  const y0=it.y-Math.min(14,it.h/2);f.x=it.x+30;f.y=Math.min(this.fl-6,y0+26);f.go([[it.x,y0,0.12],[(it.x+b.x+rx)/2,Math.min(y0,this.rim(b))-24,0],[b.x+rx,this.rim(b)-Math.min(14,it.h/2)-6,demo?0.35:0.12]],null,sp);};

 /* ================= drawing ================= */
 g.countPic=(c,x,y)=>{const im=pic(pos('jar-1'));if(im)c.drawImage(im,x+1,y+2,15,20);};
 /* one painting behind it all; by day, and the evening laid over it more and more */
 const sheets={};g.scene=function(c,n){const v=this.rt.vw,im=pic(pos(n)),dy=this.Q-300,key=(im?1:0)+'|'+v.W+'|'+v.H+'|'+v.S+'|'+dy,b=sheets[n];if(!b||b.key!==key){const cv=document.createElement('canvas');cv.width=Math.ceil(v.W*v.S);cv.height=Math.ceil(v.H*v.S);const q=cv.getContext('2d');q.imageSmoothingEnabled=false;q.setTransform(v.S,0,0,v.S,v.l*v.S,0);R(q,-Math.ceil(v.l)-1,0,Math.ceil(v.W)+3,Math.ceil(v.H),'#b1bab6');
   if(im)for(let k=-Math.ceil(Math.max(0,v.l)/640);k*640<v.W-v.l;k++){const put=(fy,y)=>{q.save();q.translate(k*640+(k&1?640:0),y+(fy?480:0));q.scale(k&1?-1:1,fy?-1:1);q.drawImage(im,0,0);q.restore();};if(dy>0)put(true,dy-480);put(false,dy);if(dy+480<v.H)put(true,dy+480);}sheets[n]={cv,key};}
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(sheets[n].cv,0,0);c.restore();};
 /* one thing: x its middle, y its foot */
 g.thing=function(c,o,x,y){x=Math.round(x-o.w/2);y=Math.round(y);if(o.k==='silk'){const im=pic(pos('silk-'+o.col));if(im){c.drawImage(im,0,0,o.w-14,20,x,y-20,o.w-14,20);c.drawImage(im,im.naturalWidth-14,0,14,20,x+o.w-14,y-20,14,20);}return;}const im=pic(o.img);if(im)c.drawImage(im,x+Math.round((o.w-im.naturalWidth)/2),y-im.naturalHeight);};
 g.shine=function(c,x,y,w){const k=0.5+0.5*Math.sin(this.t*6);c.globalAlpha=0.35+0.25*k;c.fillStyle='#fff3a0';c.beginPath();c.ellipse(x,y,w,Math.max(5,w*0.2),0,0,7);c.fill();c.globalAlpha=1;};
 g.arrow=function(c,x,y){y+=Math.round(Math.sin(this.t*7)*3);for(let i=0;i<9;i++)R(c,x-9+i,y+i,18-2*i,1,INK);R(c,x-4,y-7,8,8,INK);R(c,x-3,y-6,6,8,GOLD);for(let i=0;i<7;i++)R(c,x-7+i,y+1+i,14-2*i,1,GOLD);};
 g.drawBoat=function(c,b){const dx=b.out?b.dx:0,dy=b.out?b.dy:0,x=b.x+dx,wl=Math.round(b.wl+dy),rim=this.rim(b)+dy,im=pic(pos('boat-'+(b.n+1))),t=this.t;if(!im)return;const W=im.naturalWidth,mid=x+b.w/2;
  /* its shadow on the water */c.globalAlpha=0.34;for(let i=0;i<5;i++){const w=b.w/2+10-i*i*2+Math.sin(t*1.7+i)*3;R(c,Math.round(mid-w),wl-1+i*2,Math.round(w*2),2,'#16282c');}c.globalAlpha=1;
  c.save();c.beginPath();c.rect(x-40,wl-160,b.w+80,160);c.clip();
  const strip=(sy,sh)=>{for(let q=0;q<W;q+=4){const o=Math.round(this.off(b,q+2-14));c.drawImage(im,q,sy,4,sh,Math.round(x)-14+q,Math.round(rim)-18+sy+o,4,sh);}};
  strip(0,20);const it=b.items.slice();for(const o of it)this.thing(c,o,x+o.rx,rim+3+this.off(b,o.rx)-(o.fall>0?o.fall*110:0));if(this.bad&&this.bad.b===b){const p=this.badAt();this.thing(c,this.bad.it,p.x,p.y);}
  strip(18,W&&im.naturalHeight-18);c.restore();
  /* small waves where it meets the water */for(let i=0;i<b.w/9;i++){const k=Math.sin(t*2.1+i*2.4+b.ph),xx=x-4+i*9+k*2,hw=4+((i*7)%5);if(k>-0.35)R(c,Math.round(xx),wl-1+(i%3===0?1:0),hw,1,this.eve>0.5?'#f4c088':'#dfe8dc');}
  if(b.out>1.05&&!b.gone)for(let i=0;i<4;i++)R(c,Math.round(x-20-i*13-Math.sin(t*3+i)*3),wl+1+(i%2)*3,9-i,1,this.eve>0.5?'#f4c088':'#dfe8dc');};
 g.rope=function(c,b){const px=Math.round(b.x-1),py=this.Q-15,im=pic(pos('post'));if(im)c.drawImage(im,px-8,this.Q+8-38);if(b.gone||b.out>0.5)return;const x1=b.x-7,y1=this.rim(b)-1+this.off(b,-7),sag=b.out?b.out*50:5;for(const [w,col] of[[4,'#2b1d18'],[2,'#d3b577']]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(px-2,py-1);c.quadraticCurveTo((px+x1)/2-8,(py+y1)/2+sag,x1,y1);c.stroke();}c.lineWidth=1;};
 const cut={};g.split=function(c,s,w){const key=s+w;if(cut[key])return cut[key];const q=s.split(' ');const tot=textW(c,s,14);for(let n=Math.ceil(tot/w);n<5;n++){const l=[];let a='';const aim=Math.min(w,tot/n+22);q.forEach(z=>{const b=a?a+' '+z:z;if(a&&textW(c,b,14)>aim){l.push(a);a=z;}else a=b;});l.push(a);if(l.length<=n||n>=4)return cut[key]=l;}return [s];};
 g.board=function(c,o,i){const T=this.tiles,im=pic(pos('board')),u=Math.max(0,1-(T.t-i*0.07)*4),y=this.tileY()+Math.round(u*u*90),fin=T.done;if(!im)return;const glow=!fin&&o.ok&&this.help;if(glow){c.globalAlpha=0.5+0.35*Math.sin(this.t*7);R(c,o.x-4,y-4,o.w+8,70,'#fff6c0');c.globalAlpha=1;}
  c.globalAlpha=0.3;R(c,o.x+2,y+5,o.w,62,'#1a0c05');c.globalAlpha=1;c.drawImage(im,o.x-1,y-1);if(o.out||fin&&!o.ok){c.globalAlpha=0.5;R(c,o.x,y,o.w,62,'#3a2018');c.globalAlpha=1;}if(fin&&o.ok){c.globalAlpha=0.32;R(c,o.x+1,y+1,o.w-2,60,'#8fe0a4');c.globalAlpha=1;}
  const l=this.split(c,o.s,o.w-32);l.forEach((s,k)=>text(c,s,o.x+o.w/2,y+31+(k-(l.length-1)/2)*17.5,14,o.out?'#e8c89a':'#2e1406','center'));};
 /* what the boatman says, over his hat: one or two orders, each ticked after its words */
 g.bubble=function(c,ls,shown,done){const rt=this.rt,x0=54,yb=this.y2-this.mh-7,many=ls.length>1,ws=ls.map(s=>shown?textW(c,s,14):16),tk=done?16:0,w=Math.max(...ws)+34+tk,h=9+ls.length*17,x=Math.round(clamp(x0-w/2,5,635-w)),y=Math.round(yb-h);rt.bubbles[shown?'text':'listen']=(rt.bubbles[shown?'text':'listen']|0)+1;
  panel(c,x,y,w,h,'#ffffff');for(let i=0;i<6;i++){R(c,x0-7+i,y+h-1.5+i,14-2*i,1.2,INK);if(i<5)R(c,x0-5.6+i,y+h-2+i,11.2-2*i,1.2,'#fff');}
  ls.forEach((s,i)=>{const yy=y+12+i*17,d=done&&done[i];if(shown)text(c,s,x+9,yy,14,d?'#8f8375':INK);else for(let k=0;k<3;k++)R(c,x+10+k*6,yy-1,3,3,d?'#b8ae9c':INK);if(d)P.tick(c,x+12+ws[i],yy-5,1.5,'#2f9e68');});P.speaker(c,x+w-18,y+Math.round(h/2)-6,rt.speaking>0,rt.t);};
 /* the lamp far away over the reeds, and somebody on the bench */
 g.farLamp=function(c,t){const Q=this.Q;if(this.lamp>0){const im=pic(pos('lamp')),x=530,y=Q-76-40,k=this.lamp,f=1+Math.sin(t*5)*0.04;[[58,0.05],[50,0.05],[42,0.06],[35,0.06],[28,0.08],[22,0.10],[16,0.13],[11,0.18],[7,0.3]].forEach(q=>{c.globalAlpha=q[1]*k;c.fillStyle='#ffd883';c.beginPath();c.ellipse(x+21,y+13,q[0]*f,q[0]*0.9*f,0,0,7);c.fill();});c.globalAlpha=k;for(let i=0;i<7;i++){const w=10-i+Math.sin(t*2.4+i*1.7)*3;c.globalAlpha=k*(0.75-i*0.08);R(c,Math.round(x+21-w),y+47+i*4,Math.round(w*2),2,'#ffe6a0');}c.globalAlpha=Math.min(1,k*2);if(im)c.drawImage(im,x,y);c.globalAlpha=1;}};
 g.draw=function(c,t){const rt=this.rt,wr=rt.written()||this.miss>0&&this.help,live=this.live(),Q=this.Q;c.imageSmoothingEnabled=false;this.scene(c,'day');if(this.eve>0.01){c.globalAlpha=Math.min(1,this.eve);this.scene(c,'evening');c.globalAlpha=1;}
  const n=live&&this.help&&this.ph==='work'?this.need():null;
  this.boats.filter(b=>b.out&&!b.gone).forEach(b=>this.drawBoat(c,b));
  const h=this.held,hp=h&&this.at(h),hb=h&&h.far>7?this.boatAt(hp.x,hp.y-10):null;
  this.boats.filter(b=>!b.out&&!b.gone).forEach(b=>{this.drawBoat(c,b);if(b===hb||this.sel){c.globalAlpha=b===hb?0.95:0.6+0.25*Math.sin(t*6);const y=Math.round(this.rim(b));for(let q=0;q<b.w;q+=8)R(c,b.x+q,y+1+Math.round(this.off(b,q)),5,2,b===hb?'#fff3a0':GOLD);c.globalAlpha=1;}});
  this.boats.forEach(b=>this.rope(c,b));
  if(this.splash){const s=this.splash,k=s.t/0.6;for(let i=0;i<9;i++){const a=(i-4)*0.32;R(c,Math.round(s.x+Math.sin(a)*46*k),Math.round(s.y-Math.cos(a)*34*Math.sin(k*3.1)),3,3,i%2?'#e8f0e6':'#a9c4c0');}}
  /* the quay */
  const back=(o,x,y)=>{S.blob(c,x+2,y-1,o.w/2+3,0.32);this.thing(c,o,x,y);};
  this.quay.slice().sort((a,b)=>a.y-b.y).forEach(o=>{if(h&&h.it===o&&h.far>7)return;const up=this.sel===o||h&&h.it===o?7+Math.sin(t*6)*2:0;if(n&&n.it===o)this.shine(c,o.x,o.y-2,o.w/2+12);if(this.sel===o)this.shine(c,o.x,o.y-1,o.w/2+8);S.blob(c,o.x+2,o.y-1,o.w/2+3,0.32);this.thing(c,o,o.x,o.y-up);if(n&&n.it===o&&this.sel!==o)this.arrow(c,o.x,o.y-o.h-16);});
  if(this.guest){const o=this.guest,k=o.t*o.t*(3-2*o.t);back(o,o.x0+(o.x-o.x0)*k,o.y-Math.sin(k*3.14)*20);if(live&&(this.help||this.level===1)){const b=this.boat(0),f=this.free(b),y=Math.round(this.rim(b))-9,x=b.x+b.w-f;for(const [d,col] of[[1,INK],[0,GOLD]]){R(c,x+1-d,y-d,f-2+2*d,3+2*d,col);R(c,x+1-d,y-5-d,3+2*d,10+2*d,col);R(c,x+f-4-d,y-5-d,3+2*d,10+2*d,col);}}}
  const im=pic(C+'figure-ying-boatman.png'),mw=this.mh*229/400;S.blob(c,50,this.y2-1,38,0.32);if(im)S.cover(c,im,Math.round(50-mw/2),Math.round(this.y2-this.mh+(this.nod>0?Math.sin(this.nod/0.3*Math.PI)*3:0)-Math.max(0,Math.sin(t*2.2))*1.4),mw,this.mh);c.imageSmoothingEnabled=false;
  if(this.eve>0){c.globalAlpha=0.20*this.eve+0.22*this.dark;const v=rt.vw;R(c,-v.l-1,0,v.W+2,v.H,'#24103a');c.globalAlpha=1;this.farLamp(c,t);}
  for(const f of this.flies){const k=f.t;this.thing(c,f.it,f.x+(f.x1-f.x)*k,f.y+(f.y1-f.y)*(f.flat?k*k:k)-(f.flat?0:Math.sin(k*3.14)*46));}
  if(n&&(this.sel===n.it||h&&h.it===n.it))this.arrow(c,Math.round(n.b.x+n.rx),Math.round(this.rim(n.b)-(n.o&&n.o.at==='next'||n.o&&n.o.near?26:30)));
  if(h&&h.far>7){if(hb){const rx=clamp(hp.x-hb.x,h.it.w/2,hb.w-h.it.w/2);c.globalAlpha=0.38;this.thing(c,h.it,hb.x+rx,this.rim(hb)+3+this.off(hb,rx));c.globalAlpha=1;}this.thing(c,h.it,hp.x,hp.y);}
  if(this.tiles)this.tiles.o.forEach((o,i)=>this.board(c,o,i));
  /* the talk */
  const tk=this.talk,wait=live&&this.said;if(tk&&!tk.q&&tk.v===MAN)this.bubble(c,[tk.s],true);else if(tk&&tk.q||wait){if(this.ph==='tiles')this.bubble(c,[this.said[0][1]],wr||this.level<3&&true);else{const d=this.ord.map(o=>o.done);this.bubble(c,this.ord.map(o=>o.s.join(' ')),wr,this.ord.length>1?d:null);}}
  if(this.spoke){/* her one line */const w=textW(c,LAMP,16)+78,x=Math.round(368-w/2),y=this.y2-46;panel(c,x,y,w,42,'#fff4dc');const f=pic(C+'face-ying-her.png');S.cover(c,f,x+6,y-12,52,52);text(c,LAMP,x+64,y+20,16,INK);}
  this.fin.draw(c);};

 /* every line this game can say (tools/minigame-lines.js) */
 g.allLines=function(){const out=[],seen={},add=(v,s)=>{if(!seen[v+s]){seen[v+s]=1;out.push([v,s]);}};NAMES.forEach(k=>EST[k].concat(ER[k]).forEach(w=>add(MAN,first(w[0],k))));['longest','shortest','longer','shorter'].forEach(q=>{add(MAN,second(q));add(MAN,NOTB(q));});COL.forEach(c=>add(MAN,AS(c)));
  ['jar','pot'].forEach(k=>{add(MAN,NEXT(k));});['jar','pot','rice','shells'].forEach(k=>add(MAN,ROOM(k)));[TOO,BACK,FRONT,TRY,HEAVY,HOW].concat(GOOD,Object.keys(SAY).map(k=>SAY[k])).forEach(s=>add(MAN,s));NAMES.forEach(k=>EST[k].concat(ER[k]).forEach(w=>add(MAN,NOT(w[0]))));
  [roomSay(1)[0].s,roomSay(0)[0].s,heavier('red','blue'),heavier('blue','red'),SAME,lower('front','back'),lower('back','front'),LEVEL,LAMP].forEach(s=>add(HER,s));return out;};
 return g;
});
})();
