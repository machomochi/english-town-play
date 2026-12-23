/* EnglishTown mini-game: Wind the Clock (August, day 29, inside the clock tower, with the whole town). Built 22 December 2026.
   The great clock has not been wound in forty years. Three jobs in one round, and then the clock starts.
     1 the wheels   Ming and Mei bring a cart of brass wheels. Mr Song says the order ("The big wheel goes in first. The red wheel
                    goes in after the blue one."); she puts them on the long bar one after the other. The wrong one jams, grinds and
                    comes back; a heart, once a question; he says which one it was and what goes wrong.
     2 the key      Paul and Mr Tan stand at the great key, the pendulum swings. A tap on the tick turns it once and a weight climbs;
                    a tap off the tick lets it slip back. She stops at the number he said ("ten times, and then twice more") and locks it.
     3 the hands    She sets the small dial; the shadows of the great hands follow behind the glass. Ming tries the bell: she counts
                    the strokes and taps the number, or the time an hour before or after.
   The last one is always eight o'clock. Then the clock starts: pendulum, wheels, hands, up to the bell; it strikes eight, and with
   every stroke the first night in forty years comes on. A tap goes faster.
   Levels: 1 three wheels, o'clock and half past, plain numbers, always written; 2 four wheels, quarters, "once more", written in the
   first half; 3 only heard: clues out of order, any five minutes, "twice more", an hour before or after what the bell said.
   Pictures: tools/draft/stillwater/windclock.py. One long room (1920 wide) that the picture moves along, and the bell above its right end.
   Parts of this file: words and lines, places, a round, the wheels, the key, the hands and the bell, her finger, the start, drawing.
   Needs minigames.js, parts.js and stage.js; timekit.js when it plays. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,INK,GOLD}=P,TM=()=>MiniGames.time;

/* ---------------- words and lines ---------------- */
const V='song',MING='kidboy',MEI='kidgirl',PAUL='paul',TAN='tan';
const NUM=['','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen'];
const IDS=[[],['first','second','third','last','before','after','half'],['first','second','third','last','before','after','half','quarter','once'],['first','second','third','last','before','after','once','twice','quarter','past']];
const POS=['first','second','third','last'];
const KINDS=['big','small','red','blue','green'];
const inAt=(k,p)=>'The '+k+' wheel goes in '+p+'.',goes=k=>'The '+k+' wheel goes in',before=k=>'before the '+k+' one.',after=k=>'after the '+k+' one.',that=k=>"That's the "+k+' one.';
const turn=n=>'Turn the key '+NUM[n]+' times.',MORE=['','And then once more.','And then twice more.','And then three more times.'],stopped=n=>"That's only "+NUM[n]+'.',over=n=>"That's "+NUM[n]+' already.';
const SET='Set the hands to',LISTEN='Listen to the bell, and count.',ASK={count:'How many times did it ring?',time:'So what time is it?',before:'What time was it one hour before that?',after:'What time is it one hour after that?'};
const SAY={jam:"Oh! It's stuck.",late:'Look, like this.',key:'All the wheels are in! Now we turn the big key.',tick:'Tap when it goes tick, and lock it when I say.',hands:'Both weights are up! Now, the hands and the bell.',
 fin1:"Now set the clock to eight o'clock.",fin2:"It still says seven o'clock. Set it one hour later.",fin3:"It was seven o'clock for forty years. Set it to one hour after that.",
 go:'Ready, everyone? Paul, let it go!',eight:"It's eight o'clock.",bye:'Good night, everyone. See you tomorrow!'};
const GOOD=['Good!','Just right.','Very good, my dear.'],TURNS=['It turns!','They fit!'];
const KID=[[MING,'Here are the first wheels!'],[MEI,'More wheels, Mr Song!'],[MING,'These are the last ones!']],MEN=[[PAUL,"We're ready!"],[TAN,'One more weight to go.']],BELL=[MING,"I'll ring it!"],DARK=[MEI,"Look, it's dark! There are stars!"];
/* the times he can ask for, by level: [h, m] */
const TIMES=[[],[[3,0],[5,0],[6,0],[9,0],[10,0],[2,30],[4,30],[6,30],[8,30],[9,30],[11,30]],[[2,15],[4,15],[6,15],[9,15],[2,45],[4,45],[6,45],[9,45],[5,30],[7,30],[10,30]],[[3,20],[8,40],[4,10],[4,50],[6,25],[5,35],[9,5],[8,55],[2,40],[7,20],[10,15],[3,45]]];
const sayT=(h,m)=>TM()?TM().say(h,m):'',oclock=h=>NUM[(h+11)%12+1]+" o'clock";

/* ---------------- places: the long room, in its own art pixels ---------------- */
const A='assets/world/sw-windclock-',IMG={room:A+'room.png',dark:A+'room-night.png',bell:A+'bell.png',bellDark:A+'bell-night.png',wheels:A+'wheels.png',parts:A+'parts.png'};
const FLOOR=480,RAIL=338,PIN=150,FEET=466,BED=460;                    /* the bar the wheels sit on, the first pinion, the people's feet */
const HUB=[1130,398],PEND=[1378,196],PLEN=196,WEIGHT=[1296,1330];      /* the great key, the pendulum, the two weights */
const DIAL=[1530,352,66],GLASS=[1735,330,118],BELLAT=[1600,-268];     /* the small dial she sets, the great glass one, the bell */
const CAM={key:800,end:1280};
/* the wheels: pitch radius, teeth, row in the sheet {y, cell}, and how many frames make one spoke's turn */
const WH={big:{r:36,T:24,y:0,c:84,sp:6},red:{r:27,T:18,y:84,c:64,sp:6},blue:{r:27,T:18,y:148,c:64,sp:6},green:{r:27,T:18,y:212,c:64,sp:6},small:{r:15,T:10,y:276,c:40,sp:5}},FR=24,TAU=Math.PI*2;
const mod=(a,b)=>((a%b)+b)%b,ease=k=>k<0?0:k>1?1:k*k*(3-2*k),lerp=(a,b,k)=>a+(b-a)*k;

MiniGames.titles.windclock='Wind the Clock';
MiniGames.register('windclock',function(){
 const g={rulebook:true,controls:'tap',outro:true,view:{minH:288},voice:V,capX:372,clock:[0,30,28,28],cfg:{warm:2,rush:7},minWords:6,maxWords:12,title:'WIND THE CLOCK',
  card:{face:'assets/characters/face-lau.png',host:'Mr Song',goal:'Wind the big clock and set the hands.'}};
 const wordOf=id=>{const w=g.rt&&g.rt.words&&g.rt.words.find(w=>w.id===id);if(w)return w;const o=Object.assign({},S.word(id)||{id,t:id});if(o.pic!==true)o.draw=S.hearIcon;return o;};
 g.makeWords=function(list,ctx,opts){
  const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1)),ids=IDS[lv],ws=S.take(list,ctx,{n:ids.length,month:8,only:w=>ids.indexOf(w.id)>=0});
  ids.forEach(id=>{if(!ws.some(w=>w.id===id)&&ws.length<ids.length)ws.push(wordOf(id));});
  this.cfg={warm:2,rush:7-Math.min(2,ws.filter(w=>w.isNew).length)};return ws;};
 g.init=function(rt){
  this.rt=rt;this.fin=new S.Finger(this);S.preload(Object.values(IMG));['song','paul','tan','boy','girl'].forEach(k=>S.preload(S.hostPics('sw-'+k)));S.preload(S.hostPics('her'));
  this.n=0;this.sets=0;this.keys=0;this.rail=[];this.travel=0;this.spin=0;this.q=null;this.used={};this.cam={x:0,a:0,b:0,t:1,d:1};this.up=0;this.upTo=0;this.dark=0;
  this.cart=null;this.hold=null;this.pp=0;this.amp=0;this.cnt=0;this.show=0;this.wt=[0,0];this.tilt=0;this.tiltTo=0;this.kick=0;this.hand={h:7,m:0};this.sh={h:7/12,m:0};this.reply=null;this.hop={};this.loose=[];this.ring=[];this.birds=null;this.big=null;this.coach=0;this.done1={};this.shakeT=0;this.dust=[];
  this.st='gap';this.stT=0.5;this.act=0;this.beat=-9;this.plates=null;this.strokes=null;this.who={};this.stage='wheels';};

 /* ================= the picture on any screen ================= */
 g.onView=function(v){const f=this.fl=Math.round(v.H-(v.bot||0));this.cy0=FLOOR-f;this.cy1=Math.max(-360,Math.round(-190-v.H/2));if(this.fin)this.fin.stop();if(this.hold){this.hold=null;}this.lay();};
 g.cy=function(){return Math.round(lerp(this.cy0,this.cy1,ease(this.up)));};
 g.cx=function(){return Math.round(this.cam.x);};
 g.sx=function(x){return x-this.cx();};g.sy=function(y){return y-this.cy();};
 g.glide=function(x,d){this.cam={x:this.cam.x,a:this.cam.x,b:x,t:0,d:d||1.1};};

 /* ================= a round: three wheels sets, two weights, then the hands and the bell ================= */
 g.ask=function(){
  const rt=this.rt,d=rt.dir;if(!d.q.length&&d.finale){rt.nextTurn();this.start();return;}
  const top=d.q[0],phase=top?top.phase:'finale',demo=phase==='show';let want=top?top.word.id:null;
  const type=demo||this.sets<3?'wheels':this.keys<2?'key':phase==='finale'?'eight':this.n%2?'bell':'hands';
  if(phase==='finale'&&type!=='eight'){d.q.push({word:wordOf('last'),phase:'rush',pic:false,text:false});this.ask();return;}
  if(!this.arrive(type,demo))return;
  const q=type==='wheels'?this.newWheels(phase,want):type==='key'?this.newKey():type==='bell'?this.newBell(want):this.newHands(type==='eight',want);
  const main=want&&q.words.indexOf(want)>=0?want:q.words[0];
  if(top)top.word=wordOf(main);else{d.finale=true;d.q.push({word:wordOf(main),phase:'finale',pic:false,text:false,special:true});}
  const t=rt.nextTurn();if(!t)return;this.q=q;q.words.forEach(w=>this.used[w]=(this.used[w]||0)+1);if(!demo&&type!=='wheels')this.n++;
  this.help=false;this.glow=false;this.reply=null;this.hold=null;this.act=0;this.idle=0;this.st='ask';this.lay();this.tell(this.lead);this.lead=null;};
 /* the walk to the next job, once each */
 g.arrive=function(type,demo){
  const go=type==='wheels'?'wheels':type==='key'?'key':'end';
  if(go==='wheels'){if(this.cart)return true;const x=this.sets?this.rail[this.rail.length-1].x+WH[this.rail[this.rail.length-1].k].r+9-PIN:0;if(x!==this.cam.b)this.glide(x,1);
   this.cart={x:-1,t:0};this.st='move';this.stT=1.15;const k=KID[Math.min(2,this.sets)];if(!demo)this.talk(k[0],k[1]);else this.talk(KID[0][0],KID[0][1]);return false;}
  if(go==='key'&&this.stage!=='key'){this.stage='key';this.glide(CAM.key,1.5);this.cart=null;this.reply={v:V,s:SAY.key,t:4};S.speak(this.rt,[[V,SAY.key],[V,SAY.tick]]);this.st='move';this.stT=1.7;this.coach=1;this.pp=0;return false;}
  if(go==='key'&&this.keys===1&&!this.wtMid){this.wtMid=1;this.talk(TAN,MEN[1][1]);this.st='move';this.stT=0.8;return false;}
  if(go==='end'&&this.stage!=='end'){this.stage='end';this.glide(CAM.end,1.5);this.talk(V,SAY.hands);this.st='move';this.stT=1.8;this.coach=1;return false;}
  return true;};
 g.talk=function(v,s,t){this.reply={v,s,t:t||2.2};S.speak(this.rt,[[v,s]]);};
 /* the question, said (again) */
 g.tell=function(first,slow){
  const q=this.q,rt=this.rt,ps=[].concat(...q.lines.map(l=>l.parts)).map(s=>[V,s]),sl=slow||rt.turn&&rt.turn.slow||rt.dir.slow;
  if(q.type==='bell'&&!q.rung){S.speak(rt,(first?[first]:[]).concat([[V,LISTEN]]),sl);this.strokes={n:q.n,i:0,t:1.1,wait:true};return;}
  S.speak(rt,(first?[first]:[]).concat(ps),sl);};
 g.line=(...p)=>({parts:p,s:p.join(' ')});
 g.live=function(){const t=this.rt.turn;return this.st==='ask'&&!!t&&!t.done&&!this.rt.ending;};
 g.right=function(x,y){
  const q=this.q,rt=this.rt,t=rt.turn;if(!t.missed&&!t.hint&&!t.demo)q.words.forEach(w=>rt.test(w,true));
  rt.fxRight(x,y);if(t.special)rt.fxHearts(x,y);rt.endTurn(t);this.hop.song=0.45;this.st='ok';this.stT=1/Math.max(0.8,rt.speed());this.done1[q.type]=1;this.coach=0;};
 g.wrong=function(x,y,word,parts,shown){
  const rt=this.rt,t=rt.turn;rt.markMiss(t);rt.fxWrong(x,y);if(!t.demo)rt.test(word,false);this.help=true;if(rt.ending)return;
  this.reply=shown?{v:V,s:shown,t:2}:null;S.speak(rt,parts.map(s=>[V,s]),true);};
 g.onTimeUp=function(turn){
  const q=this.q,rt=this.rt;this.hold=null;if(this.fin.busy())this.fin.stop();this.help=true;this.strokes=null;
  if(q.type==='wheels'){q.order.slice(q.placed.length).forEach((k,i)=>{q.placed.push(k);this.put(k,0.25+i*0.35);});this.sets++;this.spin=2.4;}
  else if(q.type==='key'){this.cnt=q.n;this.lockIt();}
  else if(q.type==='bell'){q.show=true;q.rung=true;}else{this.hand={h:q.h,m:q.m};}
  this.reply={v:V,s:SAY.late,t:1.5};S.speak(rt,[[V,SAY.late]].concat([].concat(...q.lines.map(l=>l.parts)).map(s=>[V,s])));rt.endTurn(turn);if(!rt.ending){this.st='ok';this.stT=2.6;}};

 /* ================= 1. the wheels ================= */
 const perms=a=>a.length<2?[a]:[].concat(...a.map((x,i)=>perms(a.slice(0,i).concat(a.slice(i+1))).map(p=>[x].concat(p))));
 const at=(c,n)=>c.p===3?n-1:c.p;
 const holds=(c,o)=>c.k==='pos'?o.indexOf(c.a)===at(c,o.length):c.k==='before'?o.indexOf(c.a)<o.indexOf(c.b):o.indexOf(c.a)>o.indexOf(c.b);
 g.newWheels=function(phase,want){
  const lv=this.level,demo=phase==='show',n=demo||lv===1?3:phase==='warm'&&lv===2?3:4,us=this.used;let best=null,bs=-1e9;
  for(let tr=0;tr<60;tr++){
   const mid=shuffle(['red','blue','green']),set=n===3?shuffle([pick(['big','small']),mid[0],mid[1]]):shuffle(['big','small',mid[0],mid[1]]),all=perms(set),o=pick(all),pool=[];
   set.forEach((a,i)=>{const p=o.indexOf(a);pool.push({k:'pos',a,p:p===n-1?3:p});set.forEach(b=>{if(b!==a){if(o.indexOf(a)<o.indexOf(b))pool.push({k:'before',a,b});else pool.push({k:'after',a,b});}});});
   for(let j=0;j<12;j++){
    const m=n===3?2:3,cs=shuffle(pool).slice(0,m);if(all.filter(p=>cs.every(c=>holds(c,p))).length!==1)continue;
    /* no clue that the others already say; at most one plain "first" and "last" from level 2 */
    if(cs.some((c,i)=>all.filter(p=>cs.every((d,e)=>e===i||holds(d,p))).length===1))continue;
    const rel=cs.filter(c=>c.k!=='pos').length,ws=cs.map(c=>c.k==='pos'?POS[c.p]:c.k);let v=Math.random()*1.5-Math.abs(rel-(demo?0:lv===1?(phase==='warm'?0.5:1):lv===2?1:2))*2;
    if(want&&ws.indexOf(want)>=0)v+=phase==='again'?30:3;ws.forEach(w=>v-=(us[w]||0)*0.5);if(new Set(ws).size<ws.length)v-=1.5;
    if(lv<3)cs.sort((a,b)=>(a.k==='pos'?a.p:1.5)-(b.k==='pos'?b.p:1.5));else if(cs[0].k==='pos'&&cs[0].p===0)v-=1.2;
    if(v>bs){bs=v;best={set,o,cs,ws};}}}
  const lines=best.cs.map(c=>c.k==='pos'?this.line(inAt(c.a,POS[c.p])):this.line(goes(c.a),c.k==='before'?before(c.b):after(c.b)));
  return {type:'wheels',n,set:best.set,order:best.o,clues:best.cs,words:best.ws,lines,placed:[],base:this.rail.length,back:[]};};
 /* could this still end well? */
 g.fits=function(pl){const q=this.q;return perms(q.set).some(o=>pl.every((k,i)=>o[i]===k)&&q.clues.every(c=>holds(c,o)));};
 g.broken=function(k){ /* the thing he said that this wheel goes against */
  const q=this.q,p=q.placed.length,b=(c)=>c.k==='pos'?(c.a===k)!==(at(c,q.n)===p):(c.k==='before'?c.b:c.a)===k&&q.placed.indexOf(c.k==='before'?c.a:c.b)<0;
  let i=q.clues.findIndex(b);if(i<0)i=q.clues.findIndex(c=>c.a===k||c.b===k);return Math.max(0,i);};
 g.tail=function(){const l=this.rail[this.rail.length-1];return l?{x:l.x,r:WH[l.k].r,T:WH[l.k].T,ph:l.ph,dir:l.dir}:{x:PIN,r:9,T:6,ph:0,dir:1};};
 g.nextX=function(k){const l=this.tail();return l.x+l.r+WH[k].r;};
 g.put=function(k,delay,from){ /* it slides along the bar until its teeth meet the last one's */
  const l=this.tail(),w=WH[k],T1=l.T,ph=Math.PI+(0.5-T1*l.ph/TAU)*TAU/w.T,o={k,x:l.x+l.r+w.r,ph,dir:-l.dir,t:-(delay||0),from:from||null};this.rail.push(o);return o;};
 g.place=function(k,x,y){
  const q=this.q,rt=this.rt,X=this.nextX(k),fx=()=>[this.sx(X),this.sy(RAIL)-14];
  if(this.fits(q.placed.concat(k))){
   q.placed.push(k);const o=this.put(k,0,{x:x==null?X+30:x+this.cx(),y:y==null?RAIL:y+this.cy()});o.clack=1;this.spin=Math.max(this.spin,0.5);
   q.lines.forEach((l,i)=>{const c=q.clues[i];l.done=q.placed.indexOf(c.a)>=0&&(c.k==='pos'||q.placed.indexOf(c.b)>=0);});
   if(q.placed.length===q.n){if(!rt.turn.demo)this.sets++;this.spin=1.9;const s=pick(TURNS);this.right(...fx());this.talk(V,s,1.4);}
   else{Sound.right(q.placed.length-1);rt.parts.push(new P.FX.Px(fx()[0],fx()[1],0,-60,0.3,GOLD));}
   return;}
  const i=this.broken(k),c=q.clues[i];q.back.push({k,t:0,x:X,x0:X+16});this.shakeT=0.5;for(let j=0;j<9;j++)rt.parts.push(new P.FX.Px(this.sx(X-WH[k].r),this.sy(RAIL),(Math.random()-0.5)*120,-60-Math.random()*60,0.45,pick([GOLD,'#ffef9f','#ff9a3c'])));
  Sound.tone(140,0.35,'sawtooth',0.05,70);Sound.tone(210,0.3,'sawtooth',0.03,90,0.05);
  this.wrong(...fx(),c.k==='pos'?POS[c.p]:c.k,[that(k)].concat(q.lines[i].parts));q.warn=i;};
 /* where each loose wheel stands on the cart */
 g.lay=function(){
  const q=this.q;this.slots=[];if(q&&q.type==='wheels'){const ws=q.set.map(k=>Math.max(54,WH[k].r*2+12)),W=ws.reduce((a,b)=>a+b,0);let x=316-W/2;q.set.forEach((k,i)=>{this.slots.push({k,x:x+ws[i]/2,w:ws[i]});x+=ws[i];});}
  if(q&&q.type==='bell'){const n=q.opts.length,w=n>4?90:112;q.opts.forEach((o,i)=>{o.x=108+i*(w+6);o.w=w;o.h=42;o.y=this.fl-66;});}};
 g.onCart=function(k){const q=this.q;return q.placed.indexOf(k)<0&&!(this.hold&&this.hold.k===k)&&!q.back.some(b=>b.k===k);};
 g.slotBox=function(s){const h=Math.max(56,WH[s.k].r*2+14);return {id:s.k,x:s.x-s.w/2,y:this.sy(BED)-h+4,w:s.w,h};};
 g.over=function(x,y){const Y=this.sy(RAIL);return y<Y+52&&y>Y-86&&x>112&&x<520;};

 /* ================= 2. the great key ================= */
 g.newKey=function(){
  const lv=this.level,k=this.keys,n0=lv===1?[5,6,7,8,9]:lv===2?[7,8,9,10,11]:[7,8,9,10,11],b=pick(n0.filter(x=>x!==this.lastN)),m=lv===1?0:lv===2?(k?1:0):k?2:pick([1,3]);this.lastN=b;this.cnt=0;this.beat=-9;this.quiet=0;this.locked=false;
  const lines=[this.line(turn(b))];if(m)lines.push(this.line(MORE[m]));
  return {type:'key',base:b,more:m,n:b+m,words:(m===1?['once']:m===2?['twice']:[]).concat([NUM[b]]).concat(m===3?['three']:[]),lines};};
 g.period=function(){return Math.max(0.6,[0,1.02,0.92,0.84][this.level]/Math.max(0.85,Math.min(1.35,this.rt.speed()*0.85)));};
 g.turnKey=function(){
  const rt=this.rt,b=Math.round(this.pp),off=Math.abs(this.pp-b)*this.period();if(this.beat===b)return; /* two taps on one tick */
  if(off<Math.min(0.24,this.period()*0.3)&&this.cnt<15){this.beat=b;this.cnt++;this.quiet=0;this.tiltTo=this.tiltTo>0?-1:1;this.kick=1;this.coach=0;this.hop[this.tiltTo>0?'paul':'tan']=0;Sound.tone(190,0.07,'square',0.05,120);Sound.tone(1400,0.03,'square',0.03,null,0.03);rt.parts.push(new P.FX.Px(this.sx(HUB[0]),this.sy(HUB[1])-34,0,-50,0.3,GOLD));}
  else{this.kick=-1;Sound.tone(120,0.12,'sawtooth',0.04,80);if(this.offT!==b){this.offT=b;this.slipBack();}S.toast(this,off?'Wait for the tick.':'',1.1);}};
 g.slipBack=function(){if(this.cnt>0){this.cnt--;this.kick=-1;Sound.tone(700,0.05,'square',0.03,300);Sound.tone(500,0.05,'square',0.03,220,0.06);}};
 g.lockIt=function(){this.locked=true;this.keys++;this.wtDone=1;Sound.tone(98,0.25,'triangle',0.12,60);Sound.tone(880,0.05,'square',0.03);this.shakeT=0.18;this.hop.paul=this.hop.tan=0.45;};
 g.lock=function(){
  const q=this.q,rt=this.rt,x=this.sx(HUB[0]+72),y=this.sy(322);if(!this.cnt)return;
  if(this.cnt===q.n){this.lockIt();this.right(x,y+10);this.talk(V,pick(GOOD),1.3);return;}
  Sound.tone(150,0.2,'triangle',0.08,90);const c=this.cnt,w=q.more&&c===q.base?q.words[0]:c<q.n?NUM[q.base]:q.words[0];
  this.wrong(x,y+10,w,[c<q.n?stopped(c):over(c)].concat(...q.lines.map(l=>l.parts)),c<q.n?stopped(c):over(c));};

 /* ================= 3. the hands and the bell ================= */
 g.newHands=function(eight,want){
  const lv=this.level;let t=[8,0];if(!eight){const o=TIMES[lv].filter(t=>!this.used['t'+t]&&(t[0]!==this.hand.h));let a=shuffle(o);if(want==='half'||want==='quarter'){const b=a.filter(t=>want==='half'?t[1]===30:t[1]%30===15);if(b.length)a=b;}t=a[0]||TIMES[lv][0];this.used['t'+t]=1;}
  const [h,m]=t,words=eight?(lv===1?['oclock','eight']:lv===2?['hour','later']:['after','hour']):m===0?['oclock',NUM[h]]:m===30?['half','past']:m%30===15?['quarter',m<30?'past':NUM[h%12+1]]:m<30?['past',NUM[h]]:['minute',NUM[h%12+1]];
  if(eight){this.hand={h:7,m:0};}const s=eight?SAY['fin'+lv]:null,i=s?s.indexOf('. '):-1;
  return {type:'hands',eight,h,m,words,lines:eight?(i>0?[Object.assign(this.line(s.slice(0,i+1)),{parts:[]}),Object.assign(this.line(s.slice(i+2)),{parts:[s]})]:[this.line(s)]):[this.line(SET,sayT(h,m)+'.')],moved:false,back:[]};};
 g.setHands=function(){
  const q=this.q,rt=this.rt,H=this.hand,x=this.sx(DIAL[0]),y=this.sy(DIAL[1])+30;if(!q.moved)return;
  if(H.h%12===q.h%12&&H.m===q.m){this.right(x,y);if(!q.eight)this.talk(V,pick(GOOD),1.3);return;}
  const w=H.m===q.m?q.words[1]:q.words[0],s="That's "+sayT(H.h,H.m)+'.';this.wrong(x,y,w,[].concat(...q.lines.map(l=>l.parts)));this.reply={v:V,s,t:2.6};};
 g.newBell=function(want){
  const lv=this.level;let n=lv===1?3+Math.floor(Math.random()*5):lv===2?5+Math.floor(Math.random()*5):4+Math.floor(Math.random()*7);if(n===this.lastB)n+=n>6?-2:2;this.lastB=n;
  const ask=want==='before'||want==='after'?want:lv===1?(this.bells?'time':'count'):lv===2?(this.bells?pick(['before','after']):'time'):pick(this.lastAsk==='before'?['after']:['before']);this.bells=(this.bells||0)+1;this.lastAsk=ask;
  const ans=ask==='before'?n-1:ask==='after'?n+1:n,near=ask==='before'?[n,n+1,n-2]:ask==='after'?[n,n-1,n+2]:[n-1,n+1,n+2],w=k=>ask==='count'?NUM[k]:oclock(k),opts=[ans].concat(near).sort((a,b)=>a-b).map(k=>({v:k,s:w(k)}));
  return {type:'bell',n,ask,ans,opts,words:ask==='before'||ask==='after'?[ask,'hour']:ask==='time'?['oclock',NUM[n]]:[NUM[n]],lines:[this.line(ASK[ask])],rung:false};};
 g.bong=function(big){const v=big?1:0.55,T=(f,d,vol,dl)=>Sound.tone(f,d,'sine',vol*v,null,dl);T(131,big?2.6:1.5,0.17);T(262,big?2.1:1.2,0.1);T(311,1.4,0.07);T(392,1.2,0.05);T(523,0.8,0.045);Sound.tone(1570,0.05,'square',0.02*v);
  this.kick2=1;this.shakeT=big?0.3:0.16;if(this.stage==='end'&&this.dust.length<40)for(let i=0;i<5;i++)this.dust.push({x:CAM.end+40+Math.random()*580,y:this.cy0+36+Math.random()*20,v:26+Math.random()*30,t:0});};
 g.answer=function(o){
  const q=this.q,rt=this.rt;if(o.v===q.ans){q.show=true;this.right(o.x+o.w/2,o.y+6);this.talk(V,pick(GOOD),1.3);return;}
  o.no=1;const s=o.s.charAt(0).toUpperCase()+o.s.slice(1)+'?';this.wrong(o.x+o.w/2,o.y+6,q.words[0],q.lines[0].parts);this.reply={v:V,s:o.v===q.n&&q.ans!==q.n?'It rang '+NUM[q.n]+' times. Listen again.':s+' Listen again.',t:2.8};if(!(o.v===q.n&&q.ans!==q.n)){q.rung=false;this.tell();}};

 /* ================= her finger ================= */
 g.onDown=function(x,y){
  if(!this.live())return false;const q=this.q;
  if(q.type==='wheels'){
   if(this.hold&&this.hold.up){if(this.over(x,y)){const k=this.hold.k;this.hold=null;this.place(k,x,y);return true;}this.hold=null;}
   const s=this.slots.find(s=>this.onCart(s.k)&&P.inBox(this.slotBox(s),x,y,4));if(!s)return false;Sound.pick();this.hold={k:s.k,x,y,x0:x,y0:y,far:0};this.coach=0;return true;}
  if(q.type==='key'){const b=this.lockBox();if(P.inBox(b,x,y,4)){this.lock();return true;}if(y<40)return false;this.turnKey();return true;}
  if(q.type==='bell'){if(!q.rung)return false;const o=q.opts.find(o=>P.inBox(o,x,y,3));if(!o||o.no)return false;this.answer(o);return true;}
  const b=this.setBox();if(P.inBox(b,x,y,4)){this.setHands();return true;}
  const cx=this.sx(DIAL[0]),cy=this.sy(DIAL[1]),d=Math.hypot(x-cx,y-cy);if(d>DIAL[2]+22||d<4)return false;
  const T=TM(),k=T.turns(x,y,cx,cy),hk=T.hourTurns(this.hand.h,this.hand.m),mk=this.hand.m/60,gap=(a,b)=>{const e=Math.abs(a-b);return Math.min(e,1-e);},near=(kk,len)=>{const e=T.tip(cx,cy,Math.min(d,len),kk);return Math.hypot(x-e[0],y-e[1]);};
  this.hold={w:near(hk,DIAL[2]*0.46)<near(mk,DIAL[2]*0.74)-(gap(hk,mk)<0.02?-0.01:0)&&d<DIAL[2]*0.68?'h':'m'};this.coach=0;this.onMove(x,y);return true;};
 g.onMove=function(x,y){
  const h=this.hold,q=this.q;if(!h)return;if(q.type==='wheels'){h.x=x;h.y=y;h.far=Math.max(h.far,Math.hypot(x-h.x0,y-h.y0));return;}
  if(q.type!=='hands')return;const T=TM(),k=T.turns(x,y,this.sx(DIAL[0]),this.sy(DIAL[1])),H=this.hand,o=H.h*60+H.m;
  if(h.w==='m')H.m=mod(Math.round(k*12),12)*5;else H.h=mod(Math.round(k*12-H.m/60),12)||12;if(H.h*60+H.m!==o){q.moved=true;Sound.tone(h.w==='m'?900:520,0.03,'square',0.025);}};
 g.onUp=function(x,y,cancel){
  const h=this.hold,q=this.q;if(!h)return;if(!q||q.type!=='wheels'){this.hold=null;return;}
  if(cancel||!this.live()){this.hold=null;return;}
  if(h.far<9){h.up=true;h.x=316;h.y=this.sy(RAIL)+30;return;} /* a short tap picks it up; the next tap puts it on the bar */
  const y1=y-S.holdY();this.hold=null;if(this.over(x,y1)||this.over(x,y))this.place(h.k,x,y1);else Sound.tone(300,0.06,'triangle',0.05,200);};
 g.lockBox=function(){return {id:'lock',x:this.sx(HUB[0]+44),y:this.sy(300),w:74,h:46};};
 g.setBox=function(){return {id:'set',x:this.sx(DIAL[0]-40),y:this.sy(428),w:80,h:34};};
 g.targets=function(){
  if(!this.live())return [];const q=this.q;if(q.type==='wheels')return this.slots.filter(s=>this.onCart(s.k)).map(s=>this.slotBox(s));
  if(q.type==='key')return [{id:'turn',x:this.sx(HUB[0]-44),y:this.sy(HUB[1]-34),w:88,h:70},this.lockBox()];
  if(q.type==='bell')return q.rung?q.opts.filter(o=>!o.no).map(o=>({id:'o'+o.v,x:o.x,y:o.y,w:o.w,h:o.h})):[];
  const T=TM(),cx=this.sx(DIAL[0]),cy=this.sy(DIAL[1]),b=(id,k,r)=>{const e=T.tip(cx,cy,r,k);return {id,x:e[0]-15,y:e[1]-15,w:30,h:30};};
  return [b('h',T.hourTurns(this.hand.h,this.hand.m),DIAL[2]*0.42),b('m',this.hand.m/60,DIAL[2]*0.7),this.setBox()];};
 g.pick=function(id){
  if(!this.live())return;const q=this.q;if(q.type==='wheels')this.place(id);else if(q.type==='key'){if(id==='lock')this.lock();else this.turnKey();}
  else if(q.type==='bell'){const o=q.opts.find(o=>'o'+o.v===id);if(o)this.answer(o);}
  else if(id==='set')this.setHands();else{q.moved=true;Sound.tone(id==='m'?900:520,0.03,'square',0.025);if(id==='m')this.hand.m=(this.hand.m+5)%60;else this.hand.h=this.hand.h%12+1;}};
 g.onAct=function(){if(this.live()&&this.q.type==='key')this.turnKey();};
 g.onTap=function(x,y){if(this.st==='over'){this.fast=true;return true;}return y>40;};
 g.onHear=function(){if(!this.live())return;const q=this.q;if(q.type==='bell'&&q.rung)q.rung=false;else if(q.type==='bell')return;this.tell();this.hop.song=0.3;};
 g.onHint=function(){const t=this.rt.turn,q=this.q;if(!this.live()||t.hint||q.type==='bell'&&!q.rung)return;this.rt.hint(t);this.help=true;this.glow=true;if(q.type==='bell'){q.rung=false;q.count=true;}this.tell(null,true);};

 /* ================= the example and the checks: the same moves she makes ================= */
 g.auto=function(dt){
  const rt=this.rt,f=this.fin,t=rt.turn;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.lockT>0)return;const q=this.q,show=t.demo&&!rt.auto;
  if(q.type==='key'){ /* on the tick, but only after he has said it */
   if(rt.talkT>0&&!this.cnt)return;const hx=this.sx(HUB[0]),hy=this.sy(HUB[1])+6,b=Math.round(this.pp);let n=q.n;if(rt.err&&!t.bot){t.bot=1;t.off=Math.random()<rt.err;}if(t.off&&!t.missed)n=q.more?q.base:q.n-1;
   if(this.cnt===n){const o=this.lockBox();f.go([[o.x+o.w/2,o.y+o.h/2,0.06]],null,900);return;}
   if(this.cnt>n)return;if(this.beat!==b&&Math.abs(this.pp-b)*this.period()<0.07){f.x=hx;f.y=hy;f.go([[hx,hy,0.05]],null,900);}return;}
  if(rt.talkT>0)return;this.act+=dt;if(this.act<(show?0.6:0.4))return;this.act=0;let bad=false;if(rt.auto&&rt.err&&!t.demo&&!t.bot){t.bot=1;bad=Math.random()<rt.err;}
  if(q.type==='wheels'){
   if(q.back.length)return;const left=q.set.filter(k=>q.placed.indexOf(k)<0),ok=left.find(k=>this.fits(q.placed.concat(k))),k=bad&&left.find(k=>!this.fits(q.placed.concat(k)))||ok,s=this.slots.find(s=>s.k===k),b=this.slotBox(s),x=s.x,y=b.y+b.h/2,X=this.sx(this.nextX(k)),Y=this.sy(RAIL)+S.holdY();
   f.x=x+30;f.y=y+24;f.go([[x,y,0.15],[lerp(x,X,0.5),lerp(y,Y,0.6),0],[X,Y,0.18]],null,show?220:460);return;}
  if(q.type==='bell'){if(!q.rung)return;const o=bad?q.opts.find(o=>o.v!==q.ans):q.opts.find(o=>o.v===q.ans);if(o){f.x=o.x+o.w/2+20;f.y=o.y+60;f.go([[o.x+o.w/2,o.y+o.h/2,0.1]],null,460);}return;}
  const T=TM(),cx=this.sx(DIAL[0]),cy=this.sy(DIAL[1]),H=this.hand,gh=bad?q.h%12+1:q.h,arc=(a,b,r)=>{let d=b-a;d-=Math.round(d);const o=[];for(let i=0;i<=8;i++){const e=T.tip(cx,cy,r,a+d*i/8);o.push([e[0],e[1],i===8?0.1:0]);}return o;};
  if(H.m!==q.m){f.go(arc(H.m/60,q.m/60,DIAL[2]*0.78),null,300);return;}if(H.h%12!==gh%12){f.go(arc(T.hourTurns(H.h,H.m),T.hourTurns(gh,q.m),DIAL[2]*0.4),null,240);return;}
  if(!q.moved)q.moved=true;const b=this.setBox();f.go([[b.x+b.w/2,b.y+b.h/2,0.08]],null,420);};

 /* ================= time passing ================= */
 g.update=function(dt){
  if(this.st==='over'&&this.fast)dt*=3;const rt=this.rt,sp=Math.max(0.85,rt.speed()),dn=(k)=>{if(this[k]>0)this[k]=Math.max(0,this[k]-dt);};
  dn('stT');dn('shakeT');dn('kick2');S.toastStep(this,dt);for(const k in this.hop)if(this.hop[k]>0)this.hop[k]-=dt;
  if(this.reply){this.reply.t-=dt;if(this.reply.t<=0&&!(rt.talkT>0))this.reply=null;}
  const c=this.cam;if(c.t<1){c.t=Math.min(1,c.t+dt/c.d);c.x=lerp(c.a,c.b,ease(c.t));if(c.t===1)this.lay();}
  if(this.up!==this.upTo)this.up=this.upTo>this.up?Math.min(this.upTo,this.up+dt/1.3):Math.max(this.upTo,this.up-dt/1.5);
  /* the wheels: a set she has finished turns for a while; once the clock runs, all of them, a tooth at every tick */
  if(this.spin>0){this.spin-=dt;const v=Math.min(1,this.spin*2)*5*sp;this.travel+=v*dt;if(Math.floor(this.travel)!==this._tv){this._tv=Math.floor(this.travel);Sound.tone(1100,0.02,'square',0.012);}}
  for(const o of this.rail){const b=o.t;o.t+=dt;if(b<0.2&&o.t>=0.2){Sound.tone(330,0.06,'square',0.05,220);Sound.tone(980,0.05,'square',0.03,null,0.03);}}
  if(this.cart)this.cart.t=Math.min(1,this.cart.t+dt/0.9*Math.min(1.5,sp));
  /* the pendulum */
  const swing=this.stage==='key'||this.run;this.amp+=((swing?1:0)-this.amp)*Math.min(1,dt*(this.run?1.1:2));if(swing){const o=Math.floor(this.pp);this.pp+=dt/(this.run?0.8:this.period());if(Math.floor(this.pp)!==o){const k=Math.floor(this.pp)%2;Sound.tone(k?1700:1350,0.03,'square',this.run||this.q&&this.q.type==='key'?0.045:0.02);this.tickT=0.22;if(this.run){this.travel+=1;this.runT=0.16;}}}
  if(this.tickT>0)this.tickT-=dt;this.kick*=Math.pow(0.002,dt);this.tilt+=(this.tiltTo-this.tilt)*Math.min(1,dt*16);this.show+=(this.cnt-this.show)*Math.min(1,dt*14);
  const wi=this.locked?this.keys-1:this.keys;if(this.stage==='key'&&wi<2)this.wt[wi]+=((this.cnt)-this.wt[wi])*Math.min(1,dt*8);
  if(this.run)for(let i=0;i<2;i++)this.wt[i]=Math.max(0,this.wt[i]-dt*0.05);
  /* the great hands follow the small ones, slowly and heavily */
  const T=TM();if(T){const f=(a,b,k)=>{let d=b-a;d-=Math.round(d);return a+d*k;},k=Math.min(1,dt*(this.hold?7:5));this.sh.h=f(this.sh.h,T.hourTurns(this.hand.h,this.hand.m),k);this.sh.m=f(this.sh.m,this.hand.m/60,k);}
  for(const d of this.dust){d.t+=dt;d.y+=d.v*dt;}this.dust=this.dust.filter(d=>d.t<2.2);for(const r of this.ring)r.t+=dt;this.ring=this.ring.filter(r=>r.t<1.6);if(this.birds)this.birds.t+=dt;
  if(this.st==='over'){this.play(dt);return;}if(rt.ending)return;
  if(this.st==='move'){if(this.stT<=0&&!(rt.talkT>0&&this.stage!=='wheels')&&(!this.cart||this.cart.t>=1)&&this.cam.t>=1){this.st='gap';this.stT=0.1;if(this.stage==='wheels'&&!this.q0){this.q0=1;}}}
  else if(this.st==='gap'){if(this.stT<=0)this.ask();}
  else if(this.st==='ok'){if(this.stT<=0&&!(rt.talkT>0)&&this.spin<0.5){this.leave();this.st='gap';this.stT=0.25/sp;}}
  else if(this.live()){const q=this.q;
   if(q.back)q.back=q.back.filter(b=>(b.t+=dt)<0.95);
   if(q.type==='key'){this.quiet+=dt;if(this.quiet>this.period()*2.8&&this.cnt>0&&!(rt.talkT>0)&&!(rt.lockT>0)&&!rt.isAuto()){this.quiet-=this.period();this.slipBack();}}
   const s=this.strokes;if(s&&rt.talkT<=0||s&&!s.wait){s.wait=false;rt.talkT=Math.max(rt.talkT,0.4);s.t-=dt;if(s.t<=0){if(s.i<s.n){s.i++;s.t=Math.max(0.62,[0,1,0.9,0.8][this.level]/Math.min(1.3,sp));if(this.help&&q.count)s.t=1;this.bong();}
     else{this.strokes=null;q.rung=true;rt.talkT=0;S.speak(rt,q.lines[0].parts.map(p=>[V,p]));Sound.pop();}}}}
  this.auto(dt);this.fin.step(dt);};
 /* after a question: the example's wheels go back, a finished cart rolls away */
 g.leave=function(){const q=this.q;if(!q)return;if(q.type==='wheels'){if(this.rt.turn&&this.rt.turn.demo){this.rail.length=q.base;}else this.cart=null;}this.q=null;this.reply=null;};

 /* ================= the clock starts ================= */
 g.start=function(){
  const rt=this.rt,T=(a,f)=>[a,f];this.st='over';this.q=null;this.reply=null;this.hand={h:8,m:0};this.cnt=0;
  this.script=[
   T(0.2,()=>{this.talk(V,SAY.go,2.2);this.glide(CAM.key,1.5);}),
   T(2.6,()=>{this.run=true;this.pp=0;this.amp=0.15;this.hop.paul=0.45;Sound.tone(90,0.3,'triangle',0.12,60);this.poofs(PEND[0],420);}),
   T(2.2,()=>{this.glide(0,2);}),
   T(2.5,()=>{this.glide(CAM.end,3);}),
   T(3.3,()=>{this.hop.song=0.4;}),
   T(0.5,()=>{this.upTo=1;this.birds={t:-9};}),
   T(1.7,()=>{})];
  for(let i=1;i<=8;i++)this.script.push(T(i===1?0.3:1.2,()=>{this.bong(true);this.darkTo=i/8;this.big={s:NUM[i],t:1.15};this.ring.push({t:0});if(i===1)this.birds={t:0};}));
  this.script.push(T(1.9,()=>{this.big=null;this.upTo=0;this.crowd=true;}),T(2,()=>{this.talk(DARK[0],DARK[1],2.4);this.hop.girl=this.hop.boy=0.45;}),T(2.6,()=>{this.talk(V,SAY.eight,2);}),T(1.9,()=>{this.talk(V,SAY.bye,2.8);['paul','tan','boy','girl','her'].forEach((k,i)=>this.hop[k]=0.45+i*0.05);Sound.star(2);rt.fxHearts(320,this.sy(330));}),T(3,()=>{rt.endRound();}));};
 g.play=function(dt){const s=this.script;if(this.darkTo!=null)this.dark+=(this.darkTo-this.dark)*Math.min(1,dt*3.5);if(this.big){this.big.t-=dt;if(this.big.t<=0)this.big=null;}
  if(!s||!s.length)return;s[0][0]-=dt;if(s[0][0]<=0&&!(this.rt.talkT>0&&!this.fast&&s.length<5)){const f=s.shift();f[1]();}};
 g.poofs=function(x,y){for(let i=0;i<10;i++)this.rt.parts.push(new P.FX.Px(this.sx(x),this.sy(y),(Math.random()-0.5)*110,-Math.random()*70,0.5,'#e8d9b8'));};

 /* ================= drawing ================= */
 g.pics=function(c,a,b,x,y,k){const im=pic(a),d=pic(b);const put=(m)=>{if(!m)return;const w=m.naturalWidth,h=m.naturalHeight;c.drawImage(m,x,y);if(x===0){const v=this.rt.vw;if(this.cx()<v.l){c.save();c.scale(-1,1);c.drawImage(m,0,0,120,h,0,y,120,h);c.restore();}if(this.cx()+640+v.r>w){c.save();c.translate(w*2,0);c.scale(-1,1);c.drawImage(m,w-200,0,200,h,w-200,y,200,h);c.restore();}}};
  if(k<1)put(im);if(k>0&&d){c.globalAlpha=Math.min(1,k);put(d);c.globalAlpha=1;}return !!im;};
 g.wheel=function(c,k,x,y,ph,o){
  const w=WH[k],im=pic(IMG.wheels),per=TAU/w.sp,f=Math.floor(mod(ph,per)/per*FR)%FR,h=w.c/2;if(im)c.drawImage(im,f*w.c,w.y,w.c,w.c,Math.round(x-h),Math.round(y-h),w.c,w.c);else{c.fillStyle=k==='big'||k==='small'?'#d9a441':k;c.beginPath();c.arc(x,y,w.r,0,7);c.fill();}};
 g.phase=function(o){return o.ph+o.dir*this.travel*TAU/WH[o.k].T;};
 g.draw=function(c,t){
  const rt=this.rt,v=rt.vw,W=Math.ceil(v.W)+2,H=Math.ceil(v.H)+1,cx=this.cx(),cy=this.cy(),sk=this.shakeT>0?Math.round(Math.sin(t*70)*Math.min(3,this.shakeT*9)):0,k=this.dark;
  R(c,-v.l,0,W,H,'#2a1a12');c.save();c.translate(-cx,-cy+sk);c.imageSmoothingEnabled=false;
  if(this.up<1||cy>-100)if(!this.pics(c,IMG.room,IMG.dark,0,0,k))R(c,0,0,1920,504,'#8a6a4a');
  if(cy<0){if(cx>700)this.pics(c,IMG.bell,IMG.bellDark,CAM.end,-360,k);else{const m=pic(IMG.room);if(m){c.save();c.scale(1,-1);c.drawImage(m,0,0,1920,160,0,0,1920,160);c.restore();}}}
  if(this.up<1){this.machine(c,t);this.people(c,t);}
  if(cy<0&&cx>700)this.belfry(c,t);
  for(const d of this.dust)R(c,Math.round(d.x),Math.round(d.y),2,2,k>0.5?'#9aa3c8':'#ffe6b0');
  if(k>0.02){c.globalAlpha=0.26*k;R(c,cx-v.l-4,cy-4,W+8,H+8,'#1a2160');c.globalAlpha=1;}
  c.restore();
  this.front(c,t);};
 g.machine=function(c,t){
  const cx=this.cx(),q=this.q;
  /* the train on its bar */
  this.pinion(c,PIN,RAIL);for(const o of this.rail){if(o.t<0||o.x<cx-60-this.rt.vw.l||o.x>cx+700+this.rt.vw.r)continue;const e=ease(Math.min(1,o.t/0.2)),x=o.from?lerp(o.from.x,o.x,e):lerp(o.x+40,o.x,e),y=o.from?lerp(o.from.y,RAIL,e):RAIL;this.wheel(c,o.k,x,y,this.phase(o));}
  if(cx>500||this.run)this.keyWork(c,t);if(cx>700)this.dialWork(c,t);
  if(q&&q.back)for(const b of q.back){const s=this.slots.find(s=>s.k===b.k),j=b.t<0.5?Math.sin(b.t*60)*2:0,e=ease((b.t-0.5)/0.4);if(s)this.wheel(c,b.k,lerp(b.x,s.x+cx,e)+j,lerp(RAIL,this.wheelY(b.k),e)-Math.sin(e*3.14)*20,b.t<0.5?Math.sin(b.t*50)*0.05:0);}};
 g.pinion=function(c,x,y){const T=TM();if(!T)return;T.disc(c,x,y,10,INK);T.disc(c,x,y,8,'#7d8894');T.disc(c,x-1,y-1,5,'#a9b4be');T.disc(c,x,y,3,INK);};
 g.wheelY=function(k){return BED-WH[k].r-3;};
 g.part=function(c,s,x,y){const im=pic(IMG.parts);if(im)c.drawImage(im,s[0],s[1],s[2],s[3],Math.round(x),Math.round(y),s[2],s[3]);return !!im;};
 g.keyWork=function(c,t){};
 g.dialWork=function(c,t){};
 g.belfry=function(c,t){};
 g.people=function(c,t){};
 g.front=function(c,t){};

 /* what the count in the top bar counts: jobs done on the clock */
 g.countPic=(c,x,y)=>{const T=TM();if(T)T.face(c,x+9,y+11,9,8,0,{nums:false});};
 /* every line they can say, for the voice builder (tools/minigame-lines.js) */
 g.allLines=function(){
  const o=[],n=s=>o.push([V,s]);KINDS.forEach(k=>{POS.forEach(p=>n(inAt(k,p)));n(goes(k));n(before(k));n(after(k));n(that(k));});
  for(let i=5;i<=11;i++)n(turn(i));MORE.slice(1).forEach(n);for(let i=3;i<=13;i++)n(stopped(i));for(let i=6;i<=14;i++)if(NUM[i])n(over(i));
  n(SET);const T=TM();if(T)[].concat(TIMES[1],TIMES[2],TIMES[3]).forEach(t=>n(T.say(t[0],t[1])+'.'));n(LISTEN);Object.values(ASK).forEach(n);Object.values(SAY).forEach(n);GOOD.concat(TURNS).forEach(n);
  KID.concat(MEN,[BELL,DARK]).forEach(p=>o.push(p.slice()));return o;};
 return g;
});
})();
