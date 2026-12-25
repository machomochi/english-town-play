/* EnglishTown mini-game: The Wedding Day (August, the end of the dock in Stillwater, with Iris and Paul; no pay).
   Plan: plans/08-august/mini-games.md, 6. Iris has a date. Now the day needs an order.
     - A line hangs between two posts, with a plate for every hour from ten to five. The day's cards wait on the tablecloth.
     - Iris says a wish ("The boat ride is before lunch."), Paul has his own ("I want to swim before the photo!"). She takes the right
       card and hangs it at the right hour. Any hour that keeps every wish is right. A card pushes the others along to make room.
     - Sometimes they change their minds: then a card that already hangs has to move.
     - A card that has its hour from them gets a brass pin and stays.
     - When every wish is kept, the day plays: a small sun runs along the line and the whole town comes to the dock.
     - Then: "I have a new idea!" and a second plan. After it the evening comes, the cards turn into paper lamps, and they dance.
   Levels: 1 at, before, after, last, written; 2 also morning, afternoon and changed minds, written in the first half;
   3 only heard: one hour before, two hours after, two things in one wish.
   Pictures: sw-weddingday-back, -kit (tools/draft/stillwater/weddingday.py), the map's bench and boat, the town's own people, the word cards.
   Parts of this file: the plans, the rules of a day, layout, a wish, her finger, right and wrong, time, the day plays, the evening, drawing.
   Needs minigames.js, parts.js, stage.js and timekit.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage||!MiniGames.time)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,TM=MiniGames.time,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,INK,GOLD}=P;
const I='iris',U='paul',IRIS=TM.who.iris,PAUL=TM.who.paul,N=8,HOUR=i=>(i+9)%12+1; /* places 0 to 7: ten to five */

/* ---------------- the plans. A wish: v who says it, s the line, k the words that matter, r its rules, w its word in the word list,
   out: how many wishes back the one is that no longer counts. Rules: at (card, place), bef (a before b), aft (a after b),
   last, morn, noon (in the afternoon), gap (a is n hours after b). The wedding is at ten: it always hangs. ---------------- */
const PLANS=[
 {lv:1,go:[{v:I,s:"Let's have lunch at twelve o'clock.",k:"at twelve o'clock",r:[['at','lunch',2]],w:'lets'},
  {v:I,s:'The boat ride is before lunch.',k:'before lunch',r:[['bef','boat','lunch']],w:'before'},
  {v:U,s:'I want cake after lunch. Lots of cake!',k:'after lunch',r:[['aft','cake','lunch']],w:'after'},
  {v:I,s:"Let's have tea at four.",k:'at four',r:[['at','tea',6]],w:'at'},
  {v:U,s:'The dance is last. Put your shoes on!',k:'last',r:[['last','dance']],w:'last'}]},
 {lv:1,go:[{v:U,s:"Lunch is at one o'clock. I'm always hungry!",k:"at one o'clock",r:[['at','lunch',3]],w:'at'},
  {v:I,s:'I want a photo before lunch.',k:'before lunch',r:[['bef','photo','lunch']],w:'before'},
  {v:U,s:"I'm going to swim after lunch!",k:'after lunch',r:[['aft','swim','lunch']],w:'goingto'},
  {v:I,s:'The cake is before the swim.',k:'before the swim',r:[['bef','cake','swim']],w:'before'},
  {v:I,s:'The dance is last, after everything.',k:'last',r:[['last','dance']],w:'last'}]},
 {lv:1,go:[{v:I,s:"The photo is at eleven o'clock.",k:"at eleven o'clock",r:[['at','photo',1]],w:'at'},
  {v:I,s:"Let's have lunch at two.",k:'at two',r:[['at','lunch',4]],w:'lets'},
  {v:U,s:"Let's go out on the boat before lunch.",k:'before lunch',r:[['bef','boat','lunch']],w:'before'},
  {v:I,s:'We can have tea after lunch.',k:'after lunch',r:[['aft','tea','lunch']],w:'after'},
  {v:U,s:'And the cake is after the tea.',k:'after the tea',r:[['aft','cake','tea']],w:'after'}]},
 {lv:2,go:[{v:I,s:"Let's have lunch at one o'clock.",k:"at one o'clock",r:[['at','lunch',3]],w:'lets'},
  {v:I,s:'First the photo, then lunch.',k:'First the photo',r:[['bef','photo','lunch']],w:'first'},
  {v:U,s:"I'm going to swim before the photo!",k:'before the photo',r:[['bef','swim','photo']],w:'goingto'},
  {v:I,s:'No, Paul! Your hair! The photo is before the swim.',k:'before the swim',r:[['bef','photo','swim']],out:1,w:'before'},
  {v:U,s:'OK, OK. Then the cake is after the swim.',k:'after the swim',r:[['aft','cake','swim']],w:'after'}]},
 {lv:2,go:[{v:U,s:'The boat ride is in the morning.',k:'in the morning',r:[['morn','boat']],w:'morning'},
  {v:I,s:"Let's have lunch at twelve o'clock.",k:"at twelve o'clock",r:[['at','lunch',2]],w:'lets'},
  {v:I,s:"Let's have tea in the afternoon.",k:'in the afternoon',r:[['noon','tea']],w:'afternoon'},
  {v:U,s:'The cake is after the tea.',k:'after the tea',r:[['aft','cake','tea']],w:'after'},
  {v:I,s:'I want a photo before the cake. Paul eats fast!',k:'before the cake',r:[['bef','photo','cake']],w:'before'}]},
 {lv:2,go:[{v:I,s:"Let's have lunch at twelve o'clock.",k:"at twelve o'clock",r:[['at','lunch',2]],w:'lets'},
  {v:U,s:"I'm going to swim in the afternoon.",k:'in the afternoon',r:[['noon','swim']],w:'afternoon'},
  {v:U,s:'I want cake before the swim!',k:'before the swim',r:[['bef','cake','swim']],w:'before'},
  {v:I,s:'Cake and then a swim? No! The cake is after.',k:'The cake is after',r:[['aft','cake','swim']],out:1,w:'after'},
  {v:I,s:'And the dance is last.',k:'last',r:[['last','dance']],w:'last'}]},
 {lv:3,go:[{v:I,s:'Lunch is two hours after the wedding.',k:'two hours after the wedding',r:[['gap','lunch','wedding',2]],w:'after'},
  {v:U,s:"I'm going to swim one hour after lunch!",k:'one hour after lunch',r:[['gap','swim','lunch',1]],w:'goingto'},
  {v:I,s:'One hour? No, no. Wait two hours after lunch!',k:'two hours after lunch',r:[['gap','swim','lunch',2]],out:1,w:'after'},
  {v:I,s:'The photo is before the swim, please.',k:'before the swim',r:[['bef','photo','swim']],w:'before'},
  {v:U,s:"The dance is last, and it's at five.",k:'last, and it\'s at five',r:[['last','dance'],['at','dance',7]],w:'last'},
  {v:I,s:'The cake is after the swim, but before the dance.',k:'after the swim, but before the dance',r:[['aft','cake','swim'],['bef','cake','dance']],w:'before'}]},
 {lv:3,go:[{v:I,s:"Let's have tea at three.",k:'at three',r:[['at','tea',5]],w:'lets'},
  {v:U,s:'The boat ride is one hour before the tea.',k:'one hour before the tea',r:[['gap','tea','boat',1]],w:'before'},
  {v:I,s:'Lunch is after the wedding, but before the boat ride.',k:'before the boat ride',r:[['aft','lunch','wedding'],['bef','lunch','boat']],w:'after'},
  {v:U,s:"I can't wait! I want cake before lunch.",k:'before lunch',r:[['bef','cake','lunch']],w:'before'},
  {v:I,s:'Cake before lunch? No, no! First lunch, then cake.',k:'First lunch, then cake',r:[['bef','lunch','cake']],out:1,w:'first'},
  {v:I,s:'The photo is two hours after the tea.',k:'two hours after the tea',r:[['gap','photo','tea',2]],w:'after'}]},
 {lv:3,go:[{v:U,s:'The boat ride is one hour after the wedding.',k:'one hour after the wedding',r:[['gap','boat','wedding',1]],w:'after'},
  {v:I,s:"Let's have lunch at one o'clock.",k:"at one o'clock",r:[['at','lunch',3]],w:'lets'},
  {v:I,s:'The photo is before lunch.',k:'before lunch',r:[['bef','photo','lunch']],w:'before'},
  {v:U,s:"The dance is last, and it's at five.",k:'last, and it\'s at five',r:[['last','dance'],['at','dance',7]],w:'last'},
  {v:I,s:'The cake is one hour before the dance.',k:'one hour before the dance',r:[['gap','dance','cake',1]],w:'before'},
  {v:U,s:"I'm going to swim after lunch, but before the cake.",k:'after lunch, but before the cake',r:[['aft','swim','lunch'],['bef','swim','cake']],w:'goingto'}]}];
const SAY={hi:"Let's plan my wedding day!",no:'No, not then. Listen.',noU:'Hmm, no. Listen again.',card:'Not that one! Listen again.',room:"There's no time there!",good:['Lovely!',"Yes! That's it!"],goodU:['Great idea!','I love it already!'],show:'Look. It goes here.',
 all:"That's our day! Let's see it!",idea:'I love it! But wait. I have a new idea!',more:'Another one?',end:"It's perfect. Don't change anything!",look:'Look at the lights!',dance:'Dance with me!'};
const NAME={wedding:'wedding',lunch:'lunch',boat:'boat',cake:'cake',tea:'tea',dance:'dance',photo:'photo',swim:'swim'},ART={wedding:'ring',lunch:'noodles'};
const cards=p=>{const o=[];p.go.forEach(w=>w.r.forEach(r=>{for(const c of[r[1],typeof r[2]==='string'?r[2]:null])if(c&&c!=='wedding'&&o.indexOf(c)<0)o.push(c);}));return o;};

/* ---------------- the rules of a day. pos: card -> place. true, false, or null when a card isn't on the line yet ---------------- */
const RULE=(r,pos)=>{const a=pos[r[1]],b=typeof r[2]==='string'?pos[r[2]]:0;if(a==null||b==null)return null;
 switch(r[0]){case'at':return a===r[2];case'bef':return a<b;case'aft':return a>b;case'morn':return a<=1;case'noon':return a>=3;case'gap':return a-b===r[3];case'last':return Object.keys(pos).every(k=>k===r[1]||pos[k]==null||pos[k]<a);}return false;};
const who=(pos,i)=>Object.keys(pos).find(k=>pos[k]===i);
/* ways to put a card at a place: alone, or pushing the others along to the right, to the left, or the one that hangs there to a free place */
function ways(pos,pin,card,at){
 const p=Object.assign({},pos);delete p[card];const o=who(p,at);if(!o)return [Object.assign(p,{[card]:at})];if(pin[o])return [];const out=[];
 for(const d of[1,-1]){const q=Object.assign({},p);let i=at,c=o,ok=true;while(c){delete q[c];let j=i+d;while(j>=0&&j<N&&who(q,j)&&pin[who(q,j)])j+=d;if(j<0||j>=N){ok=false;break;}const n=who(q,j);q[c]=j;i=j;if(n){delete q[n];q[c]=j;c=n;}else c=null;}if(ok){q[card]=at;out.push(q);}}
 for(let j=0;j<N;j++)if(j!==at&&!who(p,j))out.push(Object.assign({},p,{[o]:j,[card]:at}));return out;}
const all=(rules,pos)=>rules.every(r=>RULE(r,pos)!==false);
const fit=(rules,pos,pin,card,at)=>ways(pos,pin,card,at).find(q=>all(rules,q))||null;

const W='assets/world/',BACK=W+'sw-weddingday-back.png',KITP=W+'sw-weddingday-kit.png',BENCH=W+'sw-map-prop-bridebench.png',BOAT=W+'sw-map-prop-boat.png',FLAGS=W+'sw-map-prop-flags.png',DUCKS=W+'sw-map-prop-ducks.png';
const KIT={table:[0,0,100,44],cake:[110,0,48,60],bowl:[164,0,24,20],camera:[192,0,26,48],pot:[222,0,34,24],cup:[258,0,12,10],lamp:[276,0,20,28],lit:[300,0,20,28],sp0:[0,50,42,26],sp1:[42,50,42,26],sp2:[84,50,42,26],note:[156,62,12,12],peg:[170,62,7,17],pin:[182,62,11,11],plate:[200,60,36,26],plate2:[240,60,36,26],gram:[290,40,48,48]};
const spr=(c,k,x,y,z)=>{const im=pic(KITP),q=KIT[k];z=z||1;if(im)c.drawImage(im,q[0],q[1],q[2],q[3],Math.round(x),Math.round(y),q[2]*z,q[3]*z);};
const img=(c,src,x,y,z,flip)=>{const im=pic(src);if(!im)return;z=z||1;c.save();c.translate(Math.round(x),Math.round(y));if(flip){c.translate(im.naturalWidth*z,0);c.scale(-1,1);}c.drawImage(im,0,0,im.naturalWidth*z,im.naturalHeight*z);c.restore();};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=k=>k*k*(3-2*k),CW=68,CH=70;
/* the town, as they stand when the day plays */
const TOWN=[['sw-lin',36],['sw-fan',84],['sw-ho',132],['sw-her',180],['sw-iris',288],['sw-paul',352],['sw-dot',460],['sw-tan',512],['sw-girl',562],['sw-boy',606]];

MiniGames.titles.weddingday='The Wedding Day';
MiniGames.register('weddingday',function(){
 const g={rulebook:true,controls:'tap',outro:true,view:{minH:288},voice:I,capX:376,clock:[0,22,24,26],cfg:{warm:2,rush:7},minWords:5,maxWords:12,title:'THE WEDDING DAY',
  card:{face:IRIS.face,host:'Iris',goal:'Listen to their wishes and plan the day.'}};
 g.idsFor=function(lv){const o={};PLANS.forEach(p=>{if(p.lv===lv)p.go.forEach(w=>o[w.w]=1);});return o;};
 g.makeWords=function(list,ctx,opts){
  const lv=this.level=clamp((opts&&opts.level)|0||1,1,3),ok=this.idsFor(lv),ws=S.take(list,ctx,{n:8,month:8,only:w=>!!ok[w.id]}),ids=Object.keys(ok);
  while(ws.length<Math.min(6,Object.keys(ok).length)&&ids.length){const id=ids.shift();if(!ws.some(w=>w.id===id))ws.push(this.wordBy(id));}return ws;};
 g.wordBy=id=>Object.assign({id,t:id},S.word(id)||{},{draw:S.hearIcon});
 g.wordOf=function(id){return this.rt.words.find(w=>w.id===id)||this.wordBy(id);};
 g.init=function(rt){
  this.rt=rt;this.fin=new S.Finger(this);S.preload([BACK,KITP,BENCH,BOAT,FLAGS,DUCKS].concat(S.hostPics(IRIS.sprite),S.hostPics(PAUL.sprite),Object.keys(NAME).map(k=>S.card(ART[k]||k)),TOWN.map(q=>'assets/characters/char-'+q[0]+'-walk.png')));
  const gs=rt.gsave,own=PLANS.map((p,i)=>i).filter(i=>PLANS[i].lv===this.level),last=gs?gs.last|0:0;
  /* two of the level's three plans, not the pair she had last time */
  const o=own.map((x,i)=>own[(i+last)%own.length]).slice(0,2);if(gs)gs.last=last+1;this.plans=o.map(i=>PLANS[i]);
  const d=rt.dir.q[0]&&rt.dir.q[0].demo;this.pi=d?-1:0;this.wi=0;this.fresh();this.say=null;this.hold=null;this.arm=null;this.good=0;this.dark=0;this.sun=-1;this.table=1;this.lampK=0;this.day=0;this.petals=[];this.drops=[];this.wet=0;this.act=0;this.film=null;this.happy=0;this.shake=0;
  this.crew=TOWN.map(q=>({who:q[0],hx:q[1],x:q[1]<320?-60-q[1]*0.3:700+(q[1]-320)*0.4,st:0}));
  this.st='in';this.stT=0.5;this.onView(rt.vw);};
 g.plan=function(){return this.pi<0?{demo:true,go:[{v:I,s:'The boat ride is before lunch.',k:'before lunch',r:[['bef','boat','lunch']],w:'before'}]}:this.plans[this.pi];};
 /* a clean line: only the wedding, at ten */
 g.fresh=function(){const p=this.plan();this.pos={wedding:0};this.pin={wedding:1};this.all=p.demo?['boat','cake']:cards(p);if(p.demo){this.pos.lunch=2;this.pin.lunch=1;}this.c={};['wedding','lunch'].concat(this.all).forEach(k=>{if(!this.c[k])this.c[k]={k,x:0,y:0,sw:0,sv:0,t:0};});this.active=[];this.lay=true;this.tray=[];this.fill();};
 g.go=function(s,t){this.st=s;this.stT=t||0;this.act=0;};
 /* the cards that wait: the next two, or three from level 2 */
 g.fill=function(){const n=this.level>1?3:2,w=this.all.filter(k=>this.pos[k]==null&&this.tray.indexOf(k)<0);for(let i=0;i<n;i++)if(!this.tray[i]||this.pos[this.tray[i]]!=null){this.tray[i]=w.shift()||null;if(this.tray[i]&&!this.lay)this.c[this.tray[i]].t=0;}
  if(this.lay&&Math.random()<0.6)this.tray.reverse();};

 /* ================= layout ================= */
 g.onView=function(v){
  const fl=this.fl=Math.round(v.H-v.bot),top=this.top=40+Math.round(v.top);this.dy=fl-Math.round(clamp(fl*0.33,96,150));this.ry=top+13+Math.round(clamp((fl-296)*0.12,0,24));this.cy=this.ry+17;
  this.feet=this.dy+Math.round((fl-this.dy)*0.63);this.ty=fl-(fl<330?84:92);this.lay=true;this.hold=null;if(this.fin)this.fin.stop();};
 g.slot=i=>({x:24+i*74,cx:58+i*74});
 g.home=function(k){if(this.pos[k]!=null){const s=this.slot(this.pos[k]);return {x:s.cx,y:this.cy+CH/2+Math.round(Math.sin(s.cx/640*3.14)*5)};}const i=this.tray.indexOf(k),n=this.tray.length;return i<0?{x:320,y:this.fl+80}:{x:320+(i-(n-1)/2)*78,y:this.ty+7+CH/2};};
 g.slotAt=function(x){return clamp(Math.floor((x-21)/74),0,N-1);};

 /* ================= a wish ================= */
 g.left=function(){let n=this.plan().go.length-this.wi;for(let i=this.pi+1;i<this.plans.length;i++)if(this.pi>=0)n+=this.plans[i].go.length;return n;};
 g.ask=function(){
  const rt=this.rt,d=rt.dir,p=this.plan();if(this.wi>=p.go.length){this.go('full');return;}
  const w=this.wish=p.go[this.wi],word=this.wordOf(w.w);
  if(p.demo)d.q[0].word=word;else{/* the round is as long as its plans; the last wish is the special one */const n=this.left();d.q=[];for(let i=0;i<n-1;i++)d.q.push({word,phase:this.asked<2?'warm':'rush',pic:false,text:false});d.finale=n<=1;if(n<=1)d.q=[{word,phase:'finale',pic:false,text:false,special:true}];}
  const t=rt.nextTurn();if(!t)return;this.asked=(this.asked|0)+(p.demo?0:1);t.said=w.s;this.help=false;this.glow=false;this.wrongs=0;this.arm=null;this.was=null;
  if(w.out)this.active.splice(this.active.length-w.out,1);this.now=[];this.active.forEach(a=>this.now=this.now.concat(a.r));this.rules=this.now.concat(w.r);
  this.named=[];w.r.forEach(r=>{for(const c of[r[1],typeof r[2]==='string'?r[2]:null])if(c&&this.named.indexOf(c)<0)this.named.push(c);});
  this.go('say');this.tell();};
 g.speak=function(v,s,t){this.said={v,s,t:t||9};S.speak(this.rt,[[v,s]]);};
 g.tell=function(slow,first){const w=this.wish;this.said=null;S.speak(this.rt,(first?[[w.v,first]]:[]).concat([[w.v,w.s]]),slow);};
 /* the hours that are right for a card now */
 g.right=function(k){const o=[];for(let i=0;i<N;i++){const q=fit(this.rules,this.pos,this.pin,k,i);if(q&&all2(this.wish.r,q))o.push(i);}return o;};
 const all2=(rules,pos)=>rules.every(r=>RULE(r,pos)===true);
 /* the card this wish is about: the new one, else one that hangs and can still move */
 g.main=function(){const n=this.named.filter(k=>!this.pin[k]&&this.right(k).length);return n.find(k=>this.pos[k]==null)||n[n.length-1]||this.named[0];};

 /* ================= her finger ================= */
 g.live=function(){const t=this.rt.turn;return this.st==='say'&&!!t&&!t.done&&!this.rt.ending;};
 g.cardAt=function(x,y){for(const k of Object.keys(this.c)){if(this.pos[k]==null&&this.tray.indexOf(k)<0)continue;const h=this.home(k);if(Math.abs(x-h.x)<=CW/2+3&&Math.abs(y-h.y)<=CH/2+4)return k;}return null;};
 g.onDown=function(x,y){
  if(!this.live())return false;const k=this.cardAt(x,y);
  if(this.arm&&k!==this.arm&&y<this.cy+CH+12&&y>this.top-4){const a=this.arm;this.arm=null;this.drop(a,this.slotAt(x));this.hold={m:'no'};return true;}
  if(!k){if(y>this.dy-60&&y<this.ty&&this.said==null){this.onHear();this.hold={m:'no'};return true;}return false;}
  if(this.pin[k]){this.c[k].sv+=260;Sound.boing();this.hold={m:'no'};return true;}
  this.arm=null;this.hold={m:'card',k,x,y,x0:x,y0:y,go:0,at:-1};const c=this.c[k];c.lift=1;Sound.tone(520,0.05,'triangle',0.06,760);return true;};
 g.over=function(h){const y=h.y-S.holdY()-14;return y<this.cy+CH+30?this.slotAt(h.x):-1;};
 g.onMove=function(x,y){const h=this.hold;if(!h||h.m!=='card')return;h.go+=Math.hypot(x-h.x,y-h.y);h.x=x;h.y=y;const a=h.go>10?this.over(h):-1;if(a!==h.at){h.at=a;if(a>=0)Sound.tone(440+a*55,0.04,'triangle',0.05);}};
 g.onUp=function(x,y,cancel){
  const h=this.hold;this.hold=null;if(!h||h.m!=='card')return;const c=this.c[h.k];c.lift=0;if(cancel||!this.live())return;h.x=x;h.y=y;
  if(h.go<10){this.arm=h.k;return;} /* a tap: the card waits for a tap on an hour */
  const a=this.over(h);if(a<0){Sound.tone(420,0.07,'triangle',0.04,260);return;}this.drop(h.k,a);};
 g.targets=function(){
  if(!this.live()||this.hold)return [];if(this.arm)return Array.from({length:N},(q,i)=>({id:'h'+i,x:this.slot(i).x,y:this.cy,w:CW,h:CH}));
  return Object.keys(this.c).filter(k=>!this.pin[k]&&(this.pos[k]!=null||this.tray.indexOf(k)>=0)).map(k=>{const h=this.home(k);return {id:'c'+k,x:h.x-CW/2,y:h.y-CH/2,w:CW,h:CH};});};
 g.pick=function(id){if(!this.live())return;if(id[0]==='h'){const a=this.arm;this.arm=null;if(a)this.drop(a,+id.slice(1));}else{this.arm=id.slice(1);Sound.tone(520,0.05,'triangle',0.06,760);}};
 g.onTap=function(){if(this.st==='film'&&this.film&&this.film.t>1)this.film.quick=2.2;return true;};
 g.onHear=function(){if(this.live())this.tell();};
 g.onHint=function(){const t=this.rt.turn;if(!this.live()||t.hint)return;this.rt.hint(t);this.help=this.glow=true;this.tell(true);};

 /* ================= right and wrong ================= */
 g.drop=function(k,at){
  const rt=this.rt,t=rt.turn,w=this.wish,x=this.slot(at).cx,y=this.cy+CH+26,c=this.c[k],from=this.pos[k];if(at===from){Sound.tone(420,0.07,'triangle',0.04,260);return;}
  c.t=0;const good=ways(this.pos,this.pin,k,at).find(q=>all(this.now,q)&&all2(w.r,q));
  if(good){this.hang(good,k);
   w.r.forEach(r=>{if(r[0]==='at'||r[0]==='gap'&&this.level<3)this.pin[r[1]]=1;});if(!t.missed&&!t.hint&&!t.demo)rt.test(w.w,true);
   rt.fxRight(x,y+8);if(t.special)rt.fxHearts(x,y);this.active.push(w);this.wi++;rt.endTurn(t);const o=w.v===I?SAY.good:SAY.goodU,left=this.wi<this.plan().go.length;this.happy=1.2;
   if(left&&this.good++%2===0){this.speak(w.v,o[(this.good>>1)%2]);this.go('ok',0.3);}else this.go('ok',0.75/Math.max(0.8,rt.speed()));return;}
  /* a place that is taken by something with a pin, or with nowhere to push it: no mistake, only no room */
  const taken=who(this.pos,at);if(taken&&taken!==k){const q=Object.assign({},this.pos);delete q[taken];q[k]=at;if(this.named.indexOf(k)>=0&&all(this.now,q)&&w.r.every(r=>RULE(r,q)!==false)){this.c[taken].sv+=300;Sound.boing();this.speak(w.v,SAY.room,1.8);return;}}
  /* a card that nobody talked about, from one good hour to another: fine, if it breaks nothing */
  if(this.named.indexOf(k)<0&&from!=null){const q=ways(this.pos,this.pin,k,at).find(q=>all(this.now,q));if(q){this.hang(q,k);return;}Sound.boing();c.sv+=300;return;}
  this.wrongs++;rt.fxWrong(x,y+8);c.sv+=420;this.shake=0.4;if(!t.demo){rt.test(w.w,false);rt.markMiss(t);}if(rt.failed)return;
  this.help=true;if(this.wrongs>1)this.glow=true;if(t.clock)t.clock.t=Math.max(t.clock.t,t.clock.max*0.55);
  /* another wish breaks: that one again */
  const old=this.named.indexOf(k)>=0&&this.active.find(a=>{const q=Object.assign({},this.pos,{[k]:at});return a.r.some(r=>RULE(r,q)===false);}),cur=Object.assign({},this.pos,{[k]:at});
  if(old&&w.r.every(r=>RULE(r,cur)!==false)){this.said={v:old.v,s:old.s,t:4.5,k:old.k};S.speak(rt,[[old.v,old.v===I?SAY.no:SAY.noU],[old.v,old.s]]);}
  else{this.said={v:w.v,s:this.named.indexOf(k)<0?SAY.card:w.v===I?SAY.no:SAY.noU,t:1.5};S.speak(rt,[[w.v,this.said.s],[w.v,w.s]]);}};
 /* the card goes on its peg; the ones it pushes move over, one after the other */
 g.hang=function(q,k){const old=this.pos;this.pos=q;const c=this.c[k];c.sv+=300;for(const o in q)if(o!==k&&old[o]!==q[o]){this.c[o].sv+=q[o]>old[o]?420:-420;Sound.tone(360,0.05,'triangle',0.05,300,0.08);}
  Sound.tone(980,0.03,'square',0.05,1500);Sound.tone(1500,0.04,'triangle',0.05,null,0.05);const i=this.tray.indexOf(k);if(i>=0){this.tray[i]=null;this.need=1;}};
 g.onTimeUp=function(t){
  if(this.fin.busy())this.fin.p=null;this.fin.down=false;if(this.hold&&this.hold.k)this.c[this.hold.k].lift=0;this.hold=null;this.arm=null;const w=this.wish,k=this.main(),at=this.right(k)[0];this.help=true;
  if(at!=null){const q=ways(this.pos,this.pin,k,at).find(q=>all(this.rules,q)&&all2(w.r,q));this.c[k].slow=1;this.hang(q,k);w.r.forEach(r=>{if(r[0]==='at')this.pin[r[1]]=1;});}
  this.active.push(w);this.wi++;this.rt.endTurn(t);this.go('late',1.6);this.said={v:w.v,s:SAY.show,t:1.4};S.speak(this.rt,[[w.v,SAY.show],[w.v,w.s]]);};

 /* ================= time ================= */
 g.update=function(dt){
  const rt=this.rt,st=this.st;if(this.stT>0)this.stT-=dt;if(this.happy>0)this.happy-=dt;if(this.shake>0)this.shake-=dt;if(this.said&&(this.said.t-=dt)<=0)this.said=null;
  /* every card swings on its string, and comes to where it belongs */
  const pr=rt.progress?rt.progress():0;this.wx=(this.wx||0)+dt*(26+95*pr);const wind=Math.sin(this.wx/22)*(3+6*pr); /* the wind picks up as the plan gets harder */
  for(const k in this.c){const c=this.c[k],h=this.home(k);c.t+=dt;c.sv+=(wind*2-c.sw*70)*dt*2.2;c.sv*=Math.pow(0.12,dt);c.sw=clamp(c.sw+c.sv*dt,-9,9);
   if(this.hold&&this.hold.k===k){const m=1-Math.pow(0.0000005,dt);c.x+=(this.hold.x-c.x)*m;c.y+=(this.hold.y-S.holdY()-14-c.y)*m;}else if(this.lay){c.x=h.x;c.y=h.y+(this.pos[k]==null?50:0);}else{const m=1-Math.pow(c.slow?0.02:0.0002,dt);c.x+=(h.x-c.x)*m;c.y+=(h.y-c.y)*m;}}this.lay=false;
  this.petals=this.petals.filter(p=>{p.y+=p.v*dt;p.x+=Math.sin(rt.t*3+p.p)*18*dt;return p.y<this.fl+6;});this.drops=this.drops.filter(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=330*dt;return (p.l-=dt)>0;});
  const want=st==='film'||st==='all'||st==='over'||st==='idea'&&!this.film?0:1;this.table+=(want-this.table)*(1-Math.pow(0.01,dt));
  this.walk(dt);
  if(rt.ending)return;
  if(st==='in'){if(this.stT<=0){this.go('hi',0.3);this.speak(I,SAY.hi);}}
  else if(st==='hi'){if(this.stT<=0&&!(rt.talkT>0)){this.said=null;this.go('gap');}}
  else if(st==='gap'){if(this.stT<=0){if(this.need){this.need=0;this.fill();}this.ask();}}
  else if(st==='ok'||st==='late'){if(this.stT<=0&&!(rt.talkT>0)){this.said=null;for(const k in this.c)this.c[k].slow=0;this.go('gap',0.15);}}
  else if(st==='full'){if(this.pi<0){/* the example is over */this.pi=0;this.wi=0;this.fresh();this.lay=false;for(const k in this.c){const h=this.home(k);this.c[k].x=h.x;this.c[k].y=this.pos[k]!=null?-60:this.fl+60;}this.go('gap',0.7);}else{this.go('all',0.4);this.speak(U,SAY.all);}}
  else if(st==='all'){if(this.stT<=0&&!(rt.talkT>0)){this.said=null;this.film={i:-1,t:0,k:0,quick:1+0.2*this.pi,on:null};this.wet=0;this.go('film');}}
  else if(st==='film')this.play(dt);
  else if(st==='idea'){if(this.step===0&&!(rt.talkT>0)&&this.stT<=0){this.step=1;this.speak(U,SAY.more);this.stT=0.3;}else if(this.step===1&&!(rt.talkT>0)&&this.stT<=0){this.said=null;this.pi++;this.wi=0;const c0=this.c;this.fresh();this.lay=false;for(const k in this.c){const h=this.home(k);if(c0[k]&&k==='wedding'){this.c[k].x=h.x;this.c[k].y=h.y;}else{this.c[k].x=h.x;this.c[k].y=this.pos[k]!=null?-60:this.fl+70;}}Sound.tone(700,0.25,'sawtooth',0.02,200);this.go('gap',0.8);}}
  else if(st==='over')this.evening(dt);
  const wants=st==='film'?this.sunDark():st==='over'?1:0;this.dark+=(wants-this.dark)*(1-Math.pow(0.25,dt));
  this.auto(dt);this.fin.step(dt);};
 g.auto=function(dt){
  const rt=this.rt,f=this.fin,t=rt.turn;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.talkT>0||rt.lockT>0)return;
  this.act+=dt;if(this.act<(t.demo?0.7:0.4))return;this.act=0;let k=this.main(),o=this.right(k);if(!o.length)return;let at=pick(o);
  if(rt.auto&&rt.err&&!t.demo&&!t.bot){t.bot=1;if(Math.random()<rt.err){const w=[];for(let i=0;i<N;i++)if(o.indexOf(i)<0&&!who(this.pos,i))w.push(i);if(w.length)at=pick(w);}}
  const h=this.home(k);f.go([[h.x+6,h.y+14,0.18],[(h.x+this.slot(at).cx)/2,this.dy-20,0],[this.slot(at).cx,this.cy+CH/2+14+S.holdY(),0.25]],null,t.demo?330:620);};

 /* ================= the day plays ================= */
 g.sunDark=function(){return this.film?clamp((this.film.i-5)/9,0,0.22):0;};
 const LEN={wedding:2.2,boat:2.5,lunch:1.6,photo:2,cake:2.1,tea:1.6,swim:2.1,dance:2};
 g.play=function(dt){
  const f=this.film,rt=this.rt;dt*=f.quick;f.t+=dt;if(f.i<0){if(f.t>1){f.i=0;f.t=0;this.hour(0);}return;}
  const e=f.on,len=e?LEN[e]:0.32;f.k=Math.min(1,f.t/len);this.event(e,f.k,dt);
  if(f.t>=len){f.i++;f.t=0;f.k=0;if(f.i>=N){this.film.on=null;this.film.i=N-1;if(this.pi+1<this.plans.length){this.step=0;this.go('idea',0.2);this.film=null;this.speak(I,SAY.idea);}else{this.film=null;this.ot=0;this.es=0;this.go('over');rt.cap=null;}return;}this.hour(f.i);}};
 g.hour=function(i){const e=who(this.pos,i)||null,f=this.film;f.on=e;f.done={};Sound.tone(660+i*50,0.06,'triangle',0.05);if(e){this.c[e].sv+=260;Sound.tone(990,0.1,'sine',0.04,null,0.06);}};
 g.once=function(n,k,f){const d=this.film.done;if(!d[n]&&this.film.k>=k){d[n]=1;f();}};
 g.event=function(e,k,dt){
  const y=this.feet,T=(f,l,t,v,b,d)=>Sound.tone(f,l,t,v,b,d);if(!e)return;
  if(e==='wedding'){if(Math.random()<dt*34)this.petals.push({x:200+Math.random()*240,y:this.cy+CH,v:46+Math.random()*30,p:Math.random()*6,c:pick(['#ffffff','#ffd9dc','#f6b8b0'])});this.once('b',0.2,()=>{[784,988,1175,1568].forEach((q,i)=>T(q,0.35,'sine',0.05,null,i*0.16));});this.once('h',0.55,()=>this.rt.fxHearts(320,y-118));}
  else if(e==='boat'){this.once('b',0.05,()=>T(300,0.4,'sine',0.05,240));if(Math.random()<dt*5)T(420+Math.random()*80,0.08,'sine',0.02,300);}
  else if(e==='lunch'){this.once('p',0.15,()=>T(300,0.06,'square',0.05,200));for(let i=0;i<5;i++)this.once('n'+i,0.35+i*0.11,()=>T(700+(i%2)*160,0.09,'sawtooth',0.018,1300));}
  else if(e==='photo'){this.once('c',0.42,()=>{f0(this);T(2600,0.03,'square',0.05,1500);T(1500,0.05,'square',0.04,900,0.06);});}
  else if(e==='cake'){this.once('p',0.12,()=>{T(260,0.1,'triangle',0.1,150);T(1320,0.2,'sine',0.04,null,0.05);});for(let i=0;i<3;i++)this.once('n'+i,0.45+i*0.13,()=>T(560-i*70,0.07,'square',0.04,340));}
  else if(e==='tea'){this.once('p',0.25,()=>T(900,0.5,'sine',0.03,1500));this.once('q',0.75,()=>{T(1900,0.1,'sine',0.04);T(2300,0.14,'sine',0.03,null,0.05);});}
  else if(e==='swim'){this.once('r',0.1,()=>T(300,0.3,'triangle',0.05,700));this.once('s',0.5,()=>{Sound.bang();for(let i=0;i<26;i++)this.drops.push({x:320+Math.random()*40-20,y:this.dy-14,vx:Math.random()*220-110,vy:-120-Math.random()*150,l:0.9,c:Math.random()<0.5?'#ffffff':'#9cc8dc'});this.wet=1;});}
  else if(e==='dance'){for(let i=0;i<9;i++)this.once('n'+i,0.06+i*0.1,()=>{const q=[523,659,784,659,523,698,880,698,784][i];T(q,0.16,'triangle',0.06);if(i%3===0)T(q/4,0.14,'sine',0.09);});}
  if(this.wet&&e!=='swim'&&Math.random()<dt*9){const p=this.crew[5];this.drops.push({x:p.x+Math.random()*30-15,y:this.feet-70+Math.random()*30,vx:0,vy:10,l:0.5,c:'#9cc8dc'});}};
 const f0=g=>{g.flash=0.5;g.snap=1;};
 /* where everyone goes: on from the sides for the day, off again to plan the next one */
 g.walk=function(dt){
  const st=this.st,out=!(st==='film'||st==='over'||st==='all'),e=this.film&&this.film.on,k=this.film?this.film.k:0;if(this.flash>0)this.flash-=dt;
  this.crew.forEach((p,i)=>{let x=p.hx;const c=i===4||i===5;if(out)x=c?(i===4?50:590):p.hx<320?-60-p.hx*0.3:700+(p.hx-320)*0.4;
   else if(c)x=e==='wedding'?(i===4?292:348):e==='photo'?(i===4?270:370):e==='swim'?(i===4?236:k<0.8?320:p.hx):e==='cake'||e==='lunch'||e==='tea'?(i===4?230:410):p.hx;
   if(e==='cake'&&i===9&&k>0.45)x=k<0.9?700:p.hx;
   const d=x-p.x,v=(e==='cake'&&i===9||e==='swim'&&i===5?330:out?230:260)*dt*(this.film?this.film.quick:1);p.st=Math.abs(d)>1.5?1:0;p.dir=d<0?1:2;if(p.st)p.w=(p.w||0)+Math.min(Math.abs(d),v);p.x+=Math.abs(d)<=v?d:Math.sign(d)*v;});};

 /* ================= the evening: lamps, and a dance ================= */
 g.evening=function(dt){
  const rt=this.rt;this.ot+=dt;const o=this.ot;this.lampK=clamp((o-1)/2.2,0,1);
  const n=Math.floor(this.lampK*N);if(n>(this.ln|0)){this.ln=n;Sound.tone(660+n*66,0.2,'sine',0.05);}
  if(this.es===0&&o>0.4){this.es=1;this.speak(I,SAY.end);}else if(this.es===1&&!(rt.talkT>0)&&o>3.2){this.es=2;this.speak(U,SAY.look);}
  else if(this.es===2&&!(rt.talkT>0)&&o>4.4){this.es=3;this.speak(U,SAY.dance);this.d0=o;}
  else if(this.es===3&&!(rt.talkT>0)&&o>this.d0+0.6){this.es=4;this.said=null;this.d0=o;this.dn=-1;rt.fxHearts(320,this.feet-120);}
  if(this.es>=4){const b=Math.floor((o-this.d0)/0.21),M=[523,659,784,659,587,698,880,698,659,784,1047,784,698,587,494,523,659,784,1047];if(b!==this.dn&&b<M.length){this.dn=b;Sound.tone(M[b],0.2,'triangle',0.07);if(b%3===0)Sound.tone(M[b]/4,0.2,'sine',0.1);if(b===9)rt.fxHearts(320,this.feet-120);}if(o>this.d0+4.6&&this.es===4){this.es=5;rt.endRound();}}};

 /* ================= drawing ================= */
 g.back=function(c){const im=pic(BACK),v=this.rt.vw,y=this.dy-330;R(c,-v.l,0,Math.ceil(v.W)+1,Math.ceil(v.H)+1,'#8cb8cb');if(!im)return;for(let k=-1;k<2;k++){if(k<0&&!(v.l>0)||k>0&&!(v.W-v.l>640))continue;c.save();if(k){c.translate(k<0?0:1280,0);c.scale(-1,1);}c.drawImage(im,0,y);if(v.H>y+480){c.save();c.translate(0,2*(y+480));c.scale(1,-1);c.drawImage(im,0,y);c.restore();}c.restore();}};
 g.tint=function(c){const v=this.rt.vw,x=-Math.ceil(v.l)-1,w=Math.ceil(v.W)+3,h=Math.ceil(v.H)+1,wash=(col,m)=>{c.globalCompositeOperation=m;c.fillStyle=col;c.fillRect(x,0,w,h);c.globalCompositeOperation='source-over';};
  const mix=(a,b,k)=>'rgb('+a.map((q,i)=>Math.round(q+(b[i]-q)*k)).join()+')',D=[255,255,255],E=[255,186,120],Nn=[128,126,180];
  /* Stillwater's gold while they plan; a real day when it plays: pale morning, noon, a gold end; then the night */
  if(this.st==='film'&&this.film){const q=clamp((this.film.i+this.film.k)/7,0,1);const m=q<0.5?0:(q-0.5)*1.5;wash(mix(D,E,m),'multiply');}else if(this.st==='over')wash(mix(E,Nn,clamp(this.ot/2.6,0,1)),'multiply');else TM.gold(c);};
 /* the posts, the line and its hours */
 g.line=function(c,t){
  const y=this.ry,w=8;for(const x of[3,625]){R(c,x-1,y-15,w+6,this.feet-y-26,INK);R(c,x,y-14,w+4,this.feet-y-28,'#96714f');R(c,x,y-14,3,this.feet-y-28,'#d0ab7c');R(c,x+w+1,y-14,3,this.feet-y-28,'#75543f');R(c,x-3,y-19,w+10,6,INK);R(c,x-2,y-18,w+8,4,'#e8cb9c');}
  for(let i=0;i<=310;i++){const x=12+i*2,s=Math.sin((x-12)/616*3.14)*5;R(c,x,y+s-1,2,4,INK);R(c,x,y+s,2,2,i%3?'#e6d2a0':'#bd9c62');}
  /* the sun runs along the line, behind the hours */
  const f=this.film,on=f?f.i:-1;if(on>=0){const a=this.slot(on).cx,b=on+1<N?this.slot(on+1).cx:a,x=a+(b-a)*(f.on?clamp((f.k-0.86)/0.14,0,1):f.k),yy=y+Math.sin((x-12)/616*3.14)*5;for(let i=0;i<12;i++){const q=TM.tip(x,yy,29+Math.sin(t*6+i*3)*1.5,i/12+t*0.05);R(c,q[0]-2,q[1]-2,4,4,'#ffc93c');}TM.disc(c,x,yy,24,INK);TM.disc(c,x,yy,22.5,'#ffc93c');TM.disc(c,x-3,yy-3,16,'#ffe88a');}
  for(let i=0;i<N;i++){const s=this.slot(i),yy=y+Math.sin((s.cx-12)/616*3.14)*5,lit=i===on;
   spr(c,i<3?'plate':'plate2',s.cx-18,yy-14);text(c,String(HOUR(i)),s.cx,yy,20,lit?'#cf4436':'#2e1a10','center','J');}};
 /* after a mistake or a hint the line itself shows the word: arrows run before or after the card they talk about, the hours count along, the morning or the afternoon lights up */
 g.teach=function(c,t){
  const w=this.wish;if(!this.help||!w||!this.live()&&this.st!=='late'||this.said&&this.said.k)return;const Y=x=>this.ry+Math.sin((x-12)/616*3.14)*5;
  const badge=(i,s,on)=>{const q=this.slot(i),x=q.cx+20,y=Y(q.cx)-9-(on?3:0);TM.disc(c,x,y,11,INK);TM.disc(c,x,y,9.5,on?'#fff3a0':'#ffc93c');text(c,s,x,y+0.5,14,'#2e1a10','center','J');};
  w.r.forEach(r=>{const b=typeof r[2]==='string'?this.pos[r[2]]:null;
   if((r[0]==='bef'||r[0]==='aft')&&b!=null){const d=r[0]==='bef'?-1:1,x0=this.slot(b).cx+d*26;for(let i=0;i<4;i++){const m=(t*0.9+i/4)%1,x=x0+d*m*78;if(x<14||x>626)continue;c.globalAlpha=Math.min(1,Math.sin(m*3.14)*1.6);for(let j=0;j<8;j++){const X=x+d*(4-Math.abs(j-3.5))*1.6;R(c,X-3,Y(x)-8+j*2,7,3,INK);}for(let j=1;j<7;j++){const X=x+d*(4-Math.abs(j-3.5))*1.6;R(c,X-1.5,Y(x)-8+j*2,4,2,'#ffe07a');}c.globalAlpha=1;}}
   if(r[0]==='gap'){/* a is n hours after b: count from the one that hangs */const a=this.pos[r[1]],fw=this.named.indexOf(r[1])>=0&&b!=null&&(a==null||!this.pin[r[1]])&&r[1]===this.main(),from=fw?b:a,n=1+Math.floor(t*1.4)%(r[3]+1);if(from!=null)for(let i=1;i<=r[3];i++){const at=from+(fw?i:-i);if(at>=0&&at<N&&i<=n)badge(at,String(i),i===n);}}
   if(r[0]==='morn'||r[0]==='noon'){const m=0.5+0.5*Math.sin(t*5);for(let i=r[0]==='morn'?0:3;i<(r[0]==='morn'?3:N);i++){const q=this.slot(i);c.globalAlpha=m;c.strokeStyle='#fff3a0';c.lineWidth=4;c.strokeRect(q.cx-19,Y(q.cx)-14,38,27);c.globalAlpha=1;c.lineWidth=1;}}});};
 g.cardPic=function(c,k,x,y,o){
  const X=Math.round(x-CW/2),Y=Math.round(y-CH/2),hung=o.hung,fo=o.fold||0,CH2=Math.round(CH-46*fo);
  if(hung){R(c,x-1+(o.sw>0?1:0),Y-7,2,9,INK);}
  c.globalAlpha=0.28;R(c,X+(o.lift?6:3),Y+(o.lift?10:5),CW,CH2,'#1a0c05');c.globalAlpha=1;
  step(c,X,Y,CW,CH2,o.glow?'#c9740c':INK);step(c,X+1.5,Y+1.5,CW-3,CH2-3,o.glow?'#ffe07a':'#fffaf0');R(c,X+3,Y+CH2-20,CW-6,17,o.glow?'#fff0a0':'#f3e3c0');
  if(fo<0.05){if(k==='dance')spr(c,'gram',x-24,Y+2);else{const im=pic(S.card(ART[k]||k));if(im)c.drawImage(im,Math.round(x-24),Y+2,48,48);}}
  text(c,NAME[k],x,Y+CH2-11.5,14,INK,'center');if(hung&&fo<0.4)spr(c,'peg',x-3,Y-9);if(o.pin&&fo<0.05)spr(c,'pin',X+CW-13,Y+3);};
 g.bubble=function(c,t){
  const rt=this.rt,w=this.wish,sa=this.said;let v,s,k=null,on=true;if(rt.state!=='play')return;
  if(sa){v=sa.v;s=sa.s;k=sa.k;}else if(w&&(this.st==='say'||this.st==='late'||this.st==='ok')){v=w.v;s=w.s;on=this.help||rt.written();k=this.help?w.k:null;}else return;
  rt.bubbles[on?'text':'listen']=(rt.bubbles[on?'text':'listen']|0)+1;const z=16,lh=20,up=this.st==='over'||this.st==='idea'||this.st==='all',ls=[];let l=null,at=0;const li=k?s.indexOf(k):-1,sp=textW(c,' ',z)+1;
  const p=!sa&&this.st==='say'?S.left(rt):null;
  if(on)s.split(' ').forEach(q=>{const ww=textW(c,q,z);if(!l||l.w+sp+ww>258){l={a:[],w:-sp};ls.push(l);}l.a.push({q,ww,hit:li>=0&&at<li+k.length&&at+q.length>li});l.w+=sp+ww;at+=q.length+1;});
  const W0=on?Math.max(...ls.map(l=>l.w))+44:170,h=(on?ls.length*lh:18)+16+(p!=null?5:0),left=v===I,ax=left?(up?this.crew[4].x:50):(up?this.crew[5].x:590),room=this.ty-(this.cy+CH+6);
  let x,y;if(up){x=clamp(ax-(left?W0-30:30),8,632-W0);y=this.feet-124-h;y=Math.max(y,this.top+4);}else{x=left?96:544-W0;y=Math.round(this.cy+CH+8+Math.max(0,(room-h)/2));}
  panel(c,x,y,W0,h,'#ffffff');
  if(up){const tx=clamp(ax,x+14,x+W0-14);for(let i=0;i<7;i++){R(c,tx-7+i,y+h-1.5+i,14-2*i,1.2,INK);if(i<6)R(c,tx-5.6+i,y+h-2.5+i,11.2-2*i,1.3,'#fff');}}
  else for(let i=0;i<8;i++){const X=left?x-i-0.5:x+W0+i-1;R(c,X,y+h/2-8+i,1.6,16-2*i,INK);if(i<7)R(c,X+(left?1.5:-1.5),y+h/2-6.5+i,1.6,13-2*i,'#fff');}
  P.speaker(c,x+11,y+(h-(p!=null?5:0))/2-6,rt.speaking>0,t);const hh=h-(p!=null?5:0);
  if(on)ls.forEach((l,j)=>{let X=x+30;const Y=y+hh/2-1+(j-(ls.length-1)/2)*lh;l.a.forEach((q,i)=>{if(q.hit)R(c,X-2,Y-9,q.ww+4+(l.a[i+1]&&l.a[i+1].hit?sp:0),18,'#ffe07a');text(c,q.q,X,Y,z,INK);X+=q.ww+sp;});});
  else for(let i=0;i<14;i++){const a=rt.speaking>0?3+Math.abs(Math.sin(t*9+i*1.3)*Math.cos(t*5+i*0.7))*14:3;R(c,x+32+i*9,Math.round(y+hh/2-1-a/2),5,Math.round(a),i%2?'#2f8f73':'#46b07f');}
  if(p!=null){R(c,x+9,y+h-10,W0-18,4,'#eadfc8');R(c,x+9,y+h-10,(W0-18)*p,4,p>0.5?'#46b07f':p>0.25?'#f2b632':'#d2483c');}};
 g.cloth=function(c,x,y,w){const im=pic(KITP);if(!im)return;const h=w/2;c.drawImage(im,0,0,50,44,Math.round(x-h),y,100,88);c.drawImage(im,50,0,50,44,Math.round(x+h-100),y,100,88);for(let X=100;X<w-100;X+=18)c.drawImage(im,32,0,9,44,Math.round(x-h+X),y,18,88);};
 /* a person of the day: who, where, what they do */
 g.person=function(c,p,i,t){
  const e=this.film&&this.film.on,k=this.film?this.film.k:0,y0=this.feet+(i%2?5:-3)+(i===4||i===5?4:0),o={row:0,fr:0};let y=y0,x=p.x;const ph=t*7+i*1.9;
  if(p.st){o.row=p.dir;o.fr=Math.floor((p.w||0)/12)%4;}
  else if(this.st==='over'&&this.es>=4||e==='dance'){const b=e==='dance'?k*9:(this.ot-this.d0)/0.42,n=Math.floor(b+(i%3)*0.33),h=Math.abs(Math.sin((b+(i%3)*0.33)*3.14))*8;y-=h;o.fr=n%2?1:3;
   if(i===4||i===5){const turn=n%8>4;o.row=i===4?(turn?[2,3,1,0][n%4]:2):1;x+=Math.sin(b*0.8)*14+(i===4?8:-8);}else{o.row=i%2?[0,1,3,2][n%4]:[1,0,2,0][n%4];x+=Math.sin(b*1.57+i)*4;}}
  else if(e==='boat')o.row=3;else if(e==='wedding'&&(i===4||i===5)){o.row=i===4?2:1;if(k>0.6)x+=(i===4?1:-1)*6;}
  else if(e==='wedding'&&k>0.5||e==='photo'&&k<0.45&&k>0.3)y-=Math.max(0,Math.sin(ph*1.6))*7;
  else if(e==='swim'&&k>0.5&&k<0.8)y-=Math.max(0,Math.sin(ph*1.6))*6;
  else if((e==='lunch'||e==='tea'||e==='cake')&&(i===3||i===4))o.row=2;else if((e==='lunch'||e==='tea'||e==='cake')&&(i===5||i===6))o.row=1;
  if(e==='boat'&&(i===4||i===5))return;
  if(e==='swim'&&i===5){if(k<0.42&&!p.st)o.row=3;if(k>=0.38&&k<0.5){const q=(k-0.38)/0.12;y-=Math.sin(q*3.14)*66+q*60;o.row=3;o.fr=1;}else if(k>=0.5&&k<0.8)return;}
  if(e==='cake'&&i===9&&k>0.5&&p.x>560)spr(c,'cake',x-24,y-96,0.7);
  S.blob(c,p.x,y0,24,0.26);S.host(c,p.who,x,y,2,o);};
 g.scene=function(c,t){
  const f=this.film,e=f&&f.on,k=f?f.k:0,wy=this.dy-22;
  /* the lake: ducks, Paul's boat, and them in it */
  const dx=((t*7)%820)-90;img(c,DUCKS,dx,wy-22+Math.round(Math.sin(t*2)));
  if(e==='boat'){const x=70+ease(k)*300,y=this.dy-86+Math.round(Math.sin(t*3)*2),im=pic(BOAT);c.save();c.beginPath();c.rect(-90,0,820,this.dy-1);c.clip();
   if(im)c.drawImage(im,Math.round(x),y,198,90);c.save();c.beginPath();c.rect(x,y-90,200,90+50);c.clip();S.host(c,'sw-iris',x+70,y+106,2,{row:2,fr:0});S.host(c,'sw-paul',x+126,y+106,2,{row:1,fr:0});c.restore();if(im)c.drawImage(im,0,24,99,21,Math.round(x),y+48,198,42);
   for(let i=0;i<5;i++)R(c,x-10-i*22,y+74+i%2*6,18,2,'#ffffff');c.restore();}
  else img(c,BOAT,470,wy-32+Math.round(Math.sin(t*1.4)));
  if(e==='swim'&&k>0.5){const i=k<0.58?0:k<0.68?1:2;if(k<0.8)spr(c,'sp'+i,278,wy-34,2);if(k>0.62&&k<0.82){c.save();c.beginPath();c.rect(270,0,100,wy+4);c.clip();S.host(c,'sw-paul',320,wy+66,2,{row:0,fr:0});c.restore();R(c,286,wy+3,68,2,'#fff');}}
  /* the lamps' light on the still water */
  if(this.st==='over')for(let i=0;i<N;i++){const z=clamp(this.lampK*N-i,0,1),x=this.slot(i).cx;c.globalAlpha=0.8*z;for(let q=0;q<5;q++)R(c,x-11+q%2*4+Math.round(Math.sin(t*2+q+i)*2),this.dy-62+q*9,22-q*2,2,'#ffe9a0');c.globalAlpha=1;}
  img(c,FLAGS,209,this.dy-37);img(c,BENCH,-8,this.feet-90,2);
  if(this.table<0.98||f||this.st==='over'){this.crew.map((p,i)=>i).filter(i=>i!==4&&i!==5).forEach(i=>{const p=this.crew[i];if(p.x>-50&&p.x<690)this.person(c,p,i,t);});}
  /* what the hour brings */
  const y=this.feet;
  if(e==='lunch'||e==='cake'||e==='tea'){const u=k<0.14?k/0.14:k>0.92?(1-k)/0.08:1,yy=y-52+(1-u)*130;this.cloth(c,320,yy,150);
   if(e==='lunch')for(let i=0;i<3;i++){spr(c,'bowl',262+i*42,yy-32-(k>0.35&&Math.sin(k*34+i*2)>0.6?3:0),1.6);if(Math.floor(t*4+i)%2)R(c,280+i*42,yy-44-i%2*4,2,6,'#ffffff');}
   if(e==='cake'){const n=k<0.45?0:k<0.58?1:k<0.71?2:3,q=KIT.cake,im=pic(KITP),cut=[0,12,25,38][n];if(im)c.drawImage(im,q[0],cut,48,60-cut,272,Math.round(yy-112+cut*2),96,(60-cut)*2);}
   if(e==='tea'){const a=k>0.25&&k<0.7;spr(c,'pot',250+(a?16:0),yy-(a?70:46),2);if(a)R(c,253+16,yy-50,3,32,'#b9763f');for(let i=0;i<2;i++)spr(c,'cup',262+i*70,yy-18,2);if(k>0.7)for(let i=0;i<3;i++)R(c,274+i*30,yy-26-((t*20+i*7)%16),2,6,'#fff');}}
  if(this.table<0.98||f||this.st==='over'){[4,5].forEach(i=>this.person(c,this.crew[i],i,t));}
  if(e==='photo'){const u=k<0.15?k/0.15:k>0.9?(1-k)/0.1:1;spr(c,'camera',294,y-34+(1-u)*140,2);
   if(this.flash>0){c.globalAlpha=clamp(this.flash*2.2,0,1);R(c,-60,0,780,this.fl+40,'#ffffff');c.globalAlpha=1;}}};
 /* the photograph itself: the two of them, straight from the camera */
 g.photo=function(c,t){const f=this.film;if(!f||f.on!=='photo'||f.k<0.5)return;const u=ease(clamp((f.k-0.5)/0.15,0,1)),o=clamp((1-f.k)/0.08,0,1),x=320,y=this.dy+20-u*26+(1-o)*200;R(c,x-66,y-68,136,124,'rgba(26,12,5,.35)');step(c,x-70,y-74,136,124,INK);step(c,x-68,y-72,132,120,'#fffdf4');R(c,x-60,y-64,116,88,'#b9d4dc');R(c,x-60,y-14,116,38,'#96714f');c.save();c.beginPath();c.rect(x-60,y-64,116,88);c.clip();S.host(c,'sw-iris',x-26,y+68,2,{});S.host(c,'sw-paul',x+24,y+68,2,{});if(this.wet)for(let i=0;i<7;i++)R(c,x+4+i*7,y-34+((t*40+i*17)%50),2,5,'#6fb4d8');c.restore();P.heart(c,x-9,y+30,true,2);};
 g.lamps=function(c,t){/* the cards have become paper lamps: warm light on everyone */
  const w=this.rt.vw;c.globalCompositeOperation='lighter';for(let q=0;q<4;q++){c.globalAlpha=0.03*this.lampK;R(c,-w.l-1,this.feet-128+q*22,w.W+2,this.fl+60-(this.feet-128+q*22),'#ff9a3a');}c.globalCompositeOperation='source-over';c.globalAlpha=1;
  for(let i=0;i<N;i++){const k=clamp(this.lampK*N-i,0,1),s=this.slot(i),y=this.ry+Math.sin((s.cx-12)/616*3.14)*5+8,sw=Math.round(Math.sin(t*1.3+i)*2);if(k<=0)continue;const h=i%2?10:0;c.globalCompositeOperation='lighter';for(let q=2;q>0;q--){c.globalAlpha=0.09*k*(1+0.15*Math.sin(t*5+i));TM.disc(c,s.cx+sw,y+h+34,16+q*12,'#ffb84a');}c.globalAlpha=1;c.globalCompositeOperation='source-over';R(c,s.cx-1,y,2,h+4,INK);spr(c,'lit',s.cx-20+sw,y+h,2);}};
 g.draw=function(c,t){
  if(this.lay)for(const k in this.c){const q=this.home(k);this.c[k].x=q.x;this.c[k].y=q.y;}
  const rt=this.rt,st=this.st,plan=!(st==='film'||st==='over');this.back(c);this.scene(c,t);
  /* Iris on her bench side, Paul on his */
  if(plan&&this.table>0.02){const said=this.said,sp=rt.speaking>0,v=said?said.v:this.wish&&this.wish.v,lf=S.left(rt),jump=lf!=null&&lf<0.35?Math.abs(Math.sin(t*9))*4:this.happy>0?Math.abs(Math.sin(this.happy*8))*9:0;if(this.table>0.98){
    S.blob(c,50,this.feet+4,28,0.28);S.host(c,IRIS.sprite,50,this.feet+4-(v===I?jump:0),2,{talk:true,t:sp&&v===I?t:0});S.blob(c,590,this.feet+4,28,0.28);S.host(c,PAUL.sprite,590,this.feet+4-(v===U?jump:0),2,{talk:true,t:sp&&v===U?t:0});}}
  if(plan){const y=this.ty+(1-this.table)*150;const tw=this.level>1?254:190;S.blob(c,320,this.fl-3,tw/2-8,0.25*this.table);this.cloth(c,320,y,tw);}
  /* leaves from the willow, more and faster as the round goes on */
  if(plan){const n=4+Math.round(14*(rt.progress?rt.progress():0)),h=this.feet-70;for(let i=0;i<n;i++){const m=((this.wx||0)*(1+i%4*0.22)+i*173)%760-40,y=60+(i*67)%Math.max(60,h-90)+m*0.12+Math.sin(m/26+i)*9;R(c,m,y,i%3?5:4,2,i%2?'#8f8a3a':'#5f7d3e');R(c,m+1,y+2,3,1,'#3c5230');}}
  this.tint(c);this.line(c,t);
  if(st==='over'&&this.lampK>0)this.lamps(c,t);
  const h=this.hold,live=this.live();
  /* where it will hang; the good hours after a hint or two mistakes */
  const mk=this.glow&&live?this.main():null,ok=mk?this.right(mk):[];ok.forEach(i=>{const s=this.slot(i);c.globalAlpha=0.35+0.25*Math.sin(t*6);step(c,s.x-2,this.cy-1,CW+4,CH+8,'#ffe07a');c.globalAlpha=1;});
  if(h&&h.m==='card'&&h.at>=0||this.arm){for(let i=0;i<N;i++){const s=this.slot(i),o=h&&h.at===i;if(who(this.pos,i)&&!o)continue;c.globalAlpha=o?0.85:0.3;c.strokeStyle=o?'#fff3a0':'#ffffff';c.lineWidth=o?3:2;c.strokeRect(s.x+2,this.cy+3,CW-4,CH-2);c.globalAlpha=1;c.lineWidth=1;}}
  const ks=Object.keys(this.c),fl=st==='over';ks.forEach(k=>{if(h&&h.k===k)return;const q=this.c[k],hung=this.pos[k]!=null;if(!hung&&this.tray.indexOf(k)<0||!hung&&!plan)return;const i=this.pos[k];if(fl){const z=clamp(this.lampK*N-i+0.6,0,1);if(z>=1)return;c.globalAlpha=1-z;}
   const on=this.film&&this.film.on===k,dn=!hung&&this.table<0.98?(1-this.table)*150:0;this.cardPic(c,k,q.x+Math.round(q.sw*(hung?0.35+0.65*this.table:1)),q.y+dn-(on?Math.round(Math.abs(Math.sin(t*7))*4):0)-(this.arm===k?6:0),{hung,pin:this.pin[k]&&k!=='wedding'||k==='wedding',sw:q.sw,fold:hung?1-this.table:0,glow:on||this.arm===k||mk===k&&Math.sin(t*6)>0});c.globalAlpha=1;});
  this.teach(c,t);this.petals.forEach(p=>R(c,p.x,p.y,4,3,p.c));this.drops.forEach(p=>R(c,p.x,p.y,3,4,p.c));this.photo(c,t);
  this.bubble(c,t);if(h&&h.m==='card')this.cardPic(c,h.k,this.c[h.k].x,this.c[h.k].y,{lift:1,sw:0});this.fin.draw(c);};
 g.countPic=(c,x,y)=>{R(c,x+1,y+3,17,16,INK);R(c,x+2,y+4,15,14,'#fffaf0');R(c,x+2,y+4,15,4,'#cf4436');R(c,x+5,y+1,2,4,INK);R(c,x+12,y+1,2,4,INK);P.heart(c,x+6,y+10,true,1);};

 /* every line they can say, for the voice builder; and the plans, for the check that no day can get stuck */
 g.allLines=function(){const o=[],n=(v,s)=>o.push([v,s]);PLANS.forEach(p=>p.go.forEach(w=>n(w.v,w.s)));[SAY.hi,SAY.no,SAY.card,SAY.room,SAY.show,SAY.idea,SAY.end].concat(SAY.good).forEach(s=>n(I,s));[SAY.noU,SAY.card,SAY.room,SAY.show,SAY.all,SAY.more,SAY.look,SAY.dance].concat(SAY.goodU).forEach(s=>n(U,s));
  const seen={};return o.filter(x=>{const k=x.join('|');return seen[k]?false:(seen[k]=true);});};
 g.proof={PLANS,ways,all,RULE,N};
 return g;
});
})();
