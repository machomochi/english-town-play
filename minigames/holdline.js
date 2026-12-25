/* EnglishTown mini-game: Hold the Line (August, the telephone exchange in Stillwater's post office, with Dot; a paid job).
   Plan: plans/08-august/mini-games.md, 4. She works an old switchboard by ear.
     - A bulb blinks. She taps it and hears a caller, never sees one. She pulls that line's cord down to the right socket: the cord
       hangs and swings like a real one, the plug clicks in, the bulb turns green and the person there says hello.
     - Callers ask by job or by need ("What time does the first train leave?"), so she must know who works where.
     - From level 2 some callers leave a message ("This is for Iris. Her dress will be ready on Friday at four."): three note cards
       slide onto the desk, one detail apart, and she pins the right one on the right person's place. Two things to get right.
     - Calls pile up: more bulbs blink while she works, faster the longer they wait. A bulb nobody picks up goes out (time up).
     - A wrong place answers all the same: "Hello, this is the school. Sorry, wrong number." A wrong card: Dot says what it says.
   Levels: 1 calls, written; 2 calls and messages (o'clock, half past), written in the first half; 3 only heard: quarter past and
   quarter to, before and after, and callers who change their mind ("Oh, hold on! Sorry, not four. Half past four.").
   Pictures: sw-holdline-room, -wood and -kit (tools/draft/stillwater/holdline.py), Dot is the town's own person.
   Parts of this file: calls and lines, layout, questions, her finger, a turn, cords, the end, drawing.
   Needs minigames.js, parts.js, stage.js and timekit.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage||!MiniGames.time)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,TM=MiniGames.time,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,INK,GOLD}=P;

/* ---------------- the places on the board, in the order of their sockets ---------------- */
const PL=[
 {id:'tea',sign:'Tea House',who:'Master Lin',v:'lin',hi:'Tea house, good evening!',is:"That's the tea house, love.",o:"His tea never gets cold, you know."},
 {id:'station',sign:'Station',who:'Mr Tan',v:'tan',hi:'Stillwater Station, hello!',is:"That's the station, love.",o:'Everyone wants a train. We just need one!'},
 {id:'school',sign:'School',who:'Miss Ho',v:'missho',hi:'Hello, this is the school.',is:"That's the school, love.",o:'That class never goes home, poor things.'},
 {id:'clocks',sign:'Clock Shop',who:'Mr Song',v:'song',hi:'The clock shop. Good evening.',is:"That's the clock shop, love.",o:'Every clock in there says something different.'},
 {id:'dock',sign:'The Dock',who:'Iris, Paul',v:'paul',hi:'Hi, this is the dock!',is:"That's the dock, love.",o:'Paul and his boat! He always comes back.'},
 {id:'dress',sign:'Dress Shop',who:"Iris's mum",v:'amy',hi:'Hello, the dress shop!',is:"That's the dress shop, love.",o:"She's changed that dress forty times!"}];
const at=id=>PL.findIndex(p=>p.id===id),SORRY='Sorry, wrong number.',D='dot';
/* ---------------- people who want to talk to someone. n: 1 asks for a person, 2 has a need, 3 has a trap in it. k: what gives it away ---------------- */
const CALLS=[
 {to:'station',v:'iris',n:1,s:'Hello, can I speak to the station master, please?',k:'the station master',w:['speak','station']},
 {to:'station',v:'missho',n:2,s:'Good evening. What time does the first train leave?',k:'the first train leave',w:['leave','first']},
 {to:'station',v:'kidboy',n:2,s:'Hi! When will the next train arrive?',k:'the next train arrive',w:['arrive','will']},
 {to:'station',v:'fan',n:2,s:"Hello, dear. I'm going to visit my sister. I need a ticket, please.",k:'I need a ticket',w:['goingto','ticket']},
 {to:'station',v:'amy',n:3,s:'My daughter wants to travel alone after the wedding. Is there an early train?',k:'an early train',w:['travel','alone']},
 {to:'tea',v:'tan',n:1,s:'Good evening. Can I have a table for two tonight?',k:'a table for two',w:['tonight','table']},
 {to:'tea',v:'missho',n:2,s:'We finish work at six. Can we come and eat after that?',k:'come and eat',w:['finish','after']},
 {to:'tea',v:'kidgirl',n:2,s:'Is my grandma there? She always sits by the window with a hot cup.',k:'with a hot cup',w:['always','cup']},
 {to:'tea',v:'paul',n:2,s:"I'm so hungry! What's on your menu tonight?",k:"on your menu",w:['tonight','menu']},
 {to:'tea',v:'song',n:3,s:'My clock says it is time to eat. Could you keep me some soup?',k:'keep me some soup',w:['clock','soup']},
 {to:'school',v:'fan',n:1,s:'Hello, can I speak to the teacher, please?',k:'the teacher',w:['speak','teacher']},
 {to:'school',v:'amy',n:2,s:'My daughter wants to learn English. When does the class start?',k:'the class start',w:['learn','start']},
 {to:'school',v:'kidboy',n:2,s:"I'm sick today, so I can't come to class. Sorry, Miss!",k:"can't come to class",w:['sick','today']},
 {to:'school',v:'iris',n:2,s:"I'd like to study music. Do you have a lesson on Monday?",k:'a lesson on Monday',w:['study','monday']},
 {to:'school',v:'tan',n:3,s:"I'm planning a train trip for your students. How many are there?",k:'your students',w:['plan','student']},
 {to:'clocks',v:'lin',n:1,s:'Good evening. Can I speak to the clockmaker, please?',k:'the clockmaker',w:['speak','clock']},
 {to:'clocks',v:'missho',n:2,s:'I never wake up early. Do you have something loud for my bedroom?',k:'something loud',w:['never','wakeup']},
 {to:'clocks',v:'kidgirl',n:2,s:'It fell off my wall and it stopped. Can you make it tick again?',k:'make it tick again',w:['stop','again']},
 {to:'clocks',v:'tan',n:2,s:'My watch is always ten minutes late. Can you look at it?',k:'My watch',w:['always','late']},
 {to:'clocks',v:'paul',n:3,s:"I dropped it in the lake, and now it's seven o'clock all day!",k:"seven o'clock all day",w:['lake','oclock']},
 {to:'dock',v:'kidboy',n:1,s:'Hi! Can I speak to the boatman, please?',k:'the boatman',w:['speak','boat']},
 {to:'dock',v:'fan',n:2,s:"Let's go out on the lake! Is there a seat for me on Sunday?",k:'out on the lake',w:['lets','lake']},
 {to:'dock',v:'kidgirl',n:2,s:'How much is it to go around the lake once? There are three of us.',k:'around the lake once',w:['lake','once']},
 {to:'dock',v:'song',n:2,s:'I left my umbrella in your boat. Is it still there?',k:'in your boat',w:['umbrella','boat']},
 {to:'dock',v:'missho',n:3,s:"My class is going to learn to swim. Is the water cold there?",k:'the water cold',w:['learn','water']},
 {to:'dress',v:'missho',n:1,s:'Hello, can I speak to the lady who makes the dresses?',k:'makes the dresses',w:['speak','dress']},
 {to:'dress',v:'fan',n:2,s:"I'm going to a wedding, and I have nothing to wear!",k:'nothing to wear',w:['wedding','wear']},
 {to:'dress',v:'kidgirl',n:2,s:'Do you have a blue skirt in a small size?',k:'a blue skirt',w:['skirt','size']},
 {to:'dress',v:'tan',n:2,s:"There's a hole in my uniform. Can you fix it before Friday?",k:'a hole in my uniform',w:['uniform','before']},
 {to:'dress',v:'iris',n:3,s:"Mum, I'm at the dock. It's too long again! Can you make it shorter?",k:'make it shorter',w:['long','again']}];
/* ---------------- people who leave a message. c: what the card says. at: when [day (Monday 0), hour, minute, before or after]
   (the first is said at levels 2 and 3, the ones with a quarter, before or after only at level 3). fix: "hold on", on the first one ---------------- */
const MSG=[
 {to:'dock',v:'amy',s:'Hi! This is for Iris. Her dress will be ready',c:'The dress is ready',w:['dress','ready','will'],at:[[4,4,0],[1,5,0],[5,3,30],[3,5,0,'before']],fix:[4,4,30,'Oh, hold on! Sorry, not four. Half past four.']},
 {to:'dock',v:'kidboy',s:"Hi! This is for the boatman. We're going to need two boats",c:'We need two boats',w:['boat','need','goingto'],at:[[5,4,0],[1,3,30],[6,4,15]],fix:[6,4,0,'Oh, hold on! Not Saturday. Sunday!']},
 {to:'clocks',v:'missho',s:'Hello. This is for Mr Song. My class is going to visit him',c:'The class visits',w:['visit','goingto'],at:[[1,3,0],[3,4,30],[0,4,15]],fix:[3,3,0,'Hold on. No, sorry, not Tuesday. Thursday.']},
 {to:'clocks',v:'fan',s:"Hello, dear. This is for the clockmaker. I'm going to bring him some soup",c:'Some hot soup',w:['soup','goingto'],at:[[3,5,30],[6,5,0],[1,6,0,'after']]},
 {to:'tea',v:'iris',s:"Hi! This is for Master Lin. We're going to come for dinner",c:'Dinner for two',w:['dinner','goingto'],at:[[5,6,0],[3,5,30],[4,5,45]],fix:[5,5,30,'Hold on, Paul says six is too late. Half past five!']},
 {to:'tea',v:'song',s:'Good evening. This is for Master Lin. His clock will be ready',c:'The clock is ready',w:['clock','ready'],at:[[1,4,0],[2,5,0],[3,4,45],[0,5,0,'after']]},
 {to:'school',v:'paul',s:'Hi! This is for the teacher. Our boat trip will start',c:'The boat trip starts',w:['start','teacher','boat'],at:[[5,3,0],[1,4,0],[3,4,45]],fix:[5,4,0,'Oh, hold on! Three is too early. Four!']},
 {to:'school',v:'amy',s:"Hello. This is for Miss Ho. The children's hats will be ready",c:'The hats are ready',w:['hat','child','ready'],at:[[3,3,30],[0,4,0],[1,3,0,'before']]},
 {to:'station',v:'song',s:"Good evening. This is for the station master. I'm going to fix his clock",c:'Fix the clock',w:['station','fix','clock'],at:[[6,4,0],[3,3,0],[1,5,15]],fix:[6,5,0,'Hold on, please. Not four. Five.']},
 {to:'station',v:'lin',s:"Good evening. This is for Mr Tan. His birthday dinner will start",c:'Birthday dinner starts',w:['birthday','dinner','start'],at:[[4,6,0],[5,5,30],[6,5,45]]},
 {to:'dress',v:'tan',s:"Hello. This is for Iris's mum. I'm going to pick up my uniform",c:'Pick up the uniform',w:['pickup','uniform'],at:[[3,4,0],[0,4,30],[1,4,45]],fix:[1,4,0,'Hold on, my mistake. Not Thursday. Tuesday.']},
 {to:'dress',v:'missho',s:"Hello. This is for Iris's mum. Our school show will finish",c:'The show finishes',w:['finish','school'],at:[[4,5,30],[1,6,0],[5,6,0,'before']]}];
const T0=(h,m)=>m?TM.say(h,m):TM.num(h),when=a=>'on '+TM.DAY[a[0]]+(a[3]?', '+a[3]+' ':' at ')+T0(a[1],a[2])+'.',onCard=a=>TM.DAY[a[0]]+(a[3]?', '+a[3]+' ':', ')+TM.short(a[1],a[2]);
const LIKE=[6,3,0,1,3,6,5]; /* the day she could mix each one up with */
const timeLike=(h,m)=>m===15?[h,45]:m===45?[h,15]:m===30?[h===5?4:h+1,30]:[h===3?4:h===4?5:h===5?4:5,0];
const timeId=a=>a[3]?a[3]:a[2]===30?'half':a[2]?'quarter':TM.num(a[1]);
const says=a=>'That one says '+T0(a[1],a[2])+(a[2]?'':" o'clock")+'.',saysDay=d=>'That one says '+TM.DAY[d]+', love.';
const SAY={pick:'Pick up a light, love!',gone:'Oh! They hung up, love.',look:'Look, love. It goes here.',card:'Look, love. This one.',before:'That one says before, not after.',after:'That one says after, not before.',end:'Listen to that, love. The whole town is talking!'};
const GOSSIP=['Listen to them, making plans!',"I didn't hear a thing, love. Well, nearly.",'Quick hands, love!',"You're a natural at this!"];
const ROOM='assets/world/sw-holdline-room.png',WOOD='assets/world/sw-holdline-wood.png',KITP='assets/world/sw-holdline-kit.png',DOT=TM.who.dot;
const KIT={b_off:[0,0,26,26],b_amber:[28,0,26,26],b_on:[56,0,26,26],b_green:[84,0,26,26],b_red:[112,0,26,26],jack:[141,0,18,18],jack_lit:[161,0,18,18],small:[181,0,12,12],eye:[196,0,22,12],phone:[100,30,62,46],cup:[166,30,48,32],book:[0,76,128,44],pin:[132,76,10,10],bell:[146,80,26,24]};
/* cloth cords: dark, middle, light, shine; the plug of each is in the kit */
const CORD=[['#7e1f1c','#b5322a','#dd5342','#ff9a86'],['#1f3f7c','#2f62ad','#4f8fe0','#a9cdfa'],['#1d5a3a','#2c8253','#46b07f','#a6e8c6'],['#8f5a10','#c98a1e','#f0b83c','#ffe69a'],['#4a2a78','#7046a8','#9a6fd2','#d6bdf6'],['#7c6a50','#b7a284','#e6d8bc','#fffaf0']];
const spr=(c,k,x,y)=>{const im=pic(KITP),q=KIT[k];if(im)c.drawImage(im,q[0],q[1],q[2],q[3],Math.round(x),Math.round(y),q[2],q[3]);};
const plug=(c,i,x,y,cut)=>{const im=pic(KITP);if(im)c.drawImage(im,i*16,30+(cut||0),14,40-(cut||0),Math.round(x)-7,Math.round(y)+(cut||0),14,40-(cut||0));};
const N=6,PLUGIN=15; /* lines; how much of the plug goes into the socket */

MiniGames.titles.holdline='Hold the Line';
MiniGames.register('holdline',function(){
 const g={rulebook:true,controls:'tap',outro:true,view:{minH:288},voice:D,capX:376,clock:[0,24,24,24],cfg:{warm:2,rush:6},minWords:6,maxWords:12,title:'HOLD THE LINE',
  card:{face:DOT.face,host:'Dot',goal:'Pick up a light, listen, and connect the call.'}};
 const usable=(lv,c)=>lv===1||c.n>1||true;
 g.idsFor=function(lv){const o={};CALLS.forEach(c=>c.w.forEach(w=>o[w]=1));if(lv>1){MSG.forEach(m=>m.w.forEach(w=>o[w]=1));TM.DAY.forEach(d=>o[d.toLowerCase()]=1);o.half=1;}if(lv>2){o.quarter=o.before=o.after=1;}return o;};
 g.makeWords=function(list,ctx,opts){
  const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1)),ok=this.idsFor(lv),ws=S.take(list,ctx,{n:9,month:8,only:w=>!!ok[w.id]}),ids=Object.keys(ok);
  while(ws.length<6&&ids.length){const id=ids.shift();if(!ws.some(w=>w.id===id))ws.push(this.wordBy(id));}
  this.turnsN=[0,10,10,11][lv];this.cfg={warm:2,rush:this.turnsN-3-Math.min(2,ws.filter(w=>w.isNew).length)};return ws;};
 g.wordBy=id=>Object.assign({id,t:id},S.word(id)||{},{draw:S.hearIcon});
 g.wordOf=function(id){return this.rt.words.find(w=>w.id===id)||this.wordBy(id);};
 g.init=function(rt){
  const lv=this.level;this.rt=rt;this.fin=new S.Finger(this);S.preload([ROOM,WOOD,KITP].concat(S.hostPics(DOT.sprite)));
  /* messages, and callers who change their mind, are new at levels 2 and 3: their first round shows one */
  const gs=rt.gsave;if(lv>1&&gs&&!gs['l'+lv]&&rt.round===1&&rt.opts.watch!==false){gs['l'+lv]=1;if(!rt.dir.q[0].demo)rt.dir.q.unshift({word:rt.words[0],phase:'show',pic:true,text:true,demo:true});}
  this.lines=[];for(let i=0;i<N;i++)this.lines.push({i,st:'idle',p:1,t:0});
  this.cords=[];this.cards=[];this.notes=PL.map(()=>0);this.used={};this.q=null;this.hold=null;this.arm=null;this.on=-1;this.said=null;this.dots=null;this.over=null;this.mark=null;this.nudge=0;this.n=0;this.msgs=0;this.lastTo='';this.act=0;this.ot=0;this.gossip=null;this.gN=0;this.nextIn=4;
  this.st='in';this.stT=0.8;this.onView(rt.vw);};

 /* ================= layout ================= */
 g.onView=function(v){
  const fl=this.fl=Math.round(v.H-v.bot),top=42+Math.round(v.top),tall=v.H-v.top-v.bot,dh=this.dh=Math.round(Math.max(60,Math.min(92,60+(tall-296)*0.18))),ty=this.ty=fl-dh;
  const bx=this.bx=6,bw=this.bw=530,bh=this.bh=Math.min(ty+3-top,336),by=this.by=ty+3-bh,ex=Math.max(0,bh-196); /* what a taller screen has to give away */
  const crown=this.crown=6+Math.round(Math.min(24,ex*0.2)),ix=this.ix=bx+8,iw=this.iw=bw-16;let y=by+crown;
  this.lh=42+Math.round(Math.min(10,ex*0.12));this.uy=y;y+=this.lh;this.sh=41+Math.round(Math.min(6,ex*0.06));this.sy=y;y+=this.sh;
  const field=this.field=ex>90?Math.round(Math.min(34,(ex-60)*0.36)):0;this.fy=y;y+=field;this.py=y;this.ph=Math.floor((by+bh-5-y)/2);this.pw=iw/3;this.uw=iw/N;
  this.cut=S.shift(this.rt,40);this.baked=null;if(this.fin)this.fin.stop();this.hold=null;this.arm=null;
  /* what is already on the board moves with it */
  (this.cards||[]).forEach((k,i)=>{const h=this.cardAt(i);k.x=h.x;k.y=h.y;});
  (this.cords||[]).forEach(k=>{const p=k.pl>=0?this.jackAt(k.pl,k.j):this.restAt(k.i);if(k.st==='in'){k.x=p.x;k.y=p.y-PLUGIN;}k.pts=null;});};
 g.unit=function(i){const x=this.ix+i*this.uw;return {x,y:this.uy,w:this.uw,h:this.lh};};
 g.bulbAt=function(i){const u=this.unit(i);return {x:Math.round(u.x+25),y:Math.round(u.y+u.h/2)};};
 g.restAt=function(i){const u=this.unit(i);return {x:Math.round(u.x+60),y:Math.round(u.y+u.h/2-20)};}; /* where the plug's tip is when it waits */
 g.eyeAt=function(i){const r=this.restAt(i);return {x:r.x,y:r.y+37};};
 g.place=function(k){const col=k%3,row=Math.floor(k/3);return {x:Math.round(this.ix+col*this.pw),y:this.py+row*this.ph,w:Math.round(this.pw),h:this.ph};};
 g.jackAt=function(k,j){const p=this.place(k);return {x:p.x+14+j*21,y:p.y+Math.round(Math.min(this.ph*0.27,20))};};
 g.placeAt=function(x,y){for(let k=0;k<PL.length;k++){const p=this.place(k);if(x>=p.x&&x<p.x+p.w&&y>=p.y-(k<3?10:0)&&y<p.y+p.h+(k<3?0:14))return k;}return -1;};
 g.freeJack=function(k,x){const o=[0,1,2].filter(j=>!this.cords.some(c=>c.pl===k&&c.j===j&&c.st!=='back'));if(!o.length)return 1;return o.sort((a,b)=>Math.abs(this.jackAt(k,a).x-x)-Math.abs(this.jackAt(k,b).x-x))[0];};
 g.cardAt=function(i){const gap=8,w=Math.floor((this.bw-gap*2)/3),h=Math.min(this.dh-10,58);return {x:this.bx+i*(w+gap),y:this.ty+Math.round((this.dh-h)/2)+1,w,h};};

 /* ================= the questions ================= */
 /* q: to (the place), v (who calls), parts (what they say), words (tested; the first is the main one), msg and when for a message */
 g.asCall=c=>({kind:'call',to:at(c.to),v:c.v,parts:[c.s],k:[c.k],words:c.w,n:c.n,id:c.s});
 g.asMsg=function(m,i,fix){
  const a=m.at[i],b=fix?m.fix.slice(0,3)/* the 4th is what they say, not before or after */:a,q={kind:'msg',to:at(m.to),v:m.v,msg:m,a:b,parts:[m.s,when(a)],k:[],id:m.s,n:fix?3:a[2]%30||a[3]?3:2};if(fix){q.parts.push(m.fix[3]);q.first=a;}
  const day=TM.DAY[b[0]].toLowerCase(),tm=timeId(b);q.words=[day,tm].concat(m.w);
  /* the two wrong cards are one detail away: what was said first, a look-alike day, a near time */
  const same=(x,y)=>x[0]===y[0]&&x[1]===y[1]&&x[2]===y[2]&&(x[3]||'')===(y[3]||''),o=[],add=x=>{if(!same(x,b)&&!o.some(y=>same(x,y)))o.push(x);};if(fix)add(a);
  add([LIKE[b[0]],b[1],b[2],b[3]]);if(b[3])add([b[0],b[1],b[2],b[3]==='before'?'after':'before']);else{const l=timeLike(b[1],b[2]);add([b[0],l[0],l[1]]);}
  q.cards=shuffle([b].concat(o.slice(0,2)));return q;};
 g.all=function(demo){
  const lv=this.level,o=[];CALLS.forEach(c=>{if(!demo||c.n===1)o.push(this.asCall(c));});
  if(lv>1)MSG.forEach(m=>{m.at.forEach((a,i)=>{const hard=a[2]%30||a[3];if(lv>2||!hard)o.push(this.asMsg(m,i));});if(lv>2&&m.fix)o.push(this.asMsg(m,0,true));});return o;};
 g.nextQ=function(phase,word){
  const lv=this.level,wantMsg=phase==='show'?lv>1:lv===1?false:phase==='warm'?this.n===1&&lv>2:lv===2?this.msgs<=(this.n-1)*0.55:this.msgs<=(this.n-1)*0.72;
  const score=q=>{let v=Math.random()*1.2;if((q.kind==='msg')!==wantMsg)v-=4;if(word&&q.words.indexOf(word)>=0)v+=phase==='again'?3.4:2;v-=(this.used[q.id]||0)*9+(this.used['to'+q.to]||0)*0.7;if(q.to===this.lastTo)v-=3;
   if(phase==='show')v+=q.kind==='call'?(q.to===1?6:0):lv===3?(q.first?6:0):(q.msg===MSG[0]&&q.a===MSG[0].at[0]?6:0);
   else if(phase==='warm')v-=q.n*0.9;else if(lv===1)v+=q.n===1?-0.7:0.2*q.n;else if(lv===3)v+=q.n===3?1.3:q.n===1?-1.5:0;
   if(q.first)v+=0.9-(this.used.fix||0)*0.9;return v;};
  return this.all(phase==='show').map(q=>[score(q),q]).sort((a,b)=>b[0]-a[0])[0][1];};
 g.left=function(){const d=this.rt.dir;return d.q.filter(x=>!x.demo).length+(d.finale?0:1);};
 g.ask=function(){
  const rt=this.rt,d=rt.dir;if(!d.q.length&&d.finale){rt.nextTurn();this.finish();return;}
  const top=d.q[0],phase=top?top.phase:'finale';let want=top?top.word.id:null;if(!top){let n=0;for(const id in d.miss)if(d.miss[id]>n){n=d.miss[id];want=id;}}
  const q=this.nextQ(phase,want),main=want&&q.words.indexOf(want)>=0?want:q.words[0];
  if(top)top.word=this.wordOf(main);else{d.finale=true;d.q.push({word:this.wordOf(main),phase:'finale',pic:false,text:false,special:true});}
  const t=rt.nextTurn();if(!t)return;this.q=q;t.said=q.parts.join(' ');
  if(!t.demo){this.n++;if(q.kind==='msg')this.msgs++;}this.used[q.id]=(this.used[q.id]||0)+1;this.used['to'+q.to]=(this.used['to'+q.to]||0)+1;if(q.first)this.used.fix=(this.used.fix||0)+1;this.lastTo=q.to;
  this.help=false;this.keyw=false;this.glow=false;this.dim=[];this.wrongs=0;this.act=0;this.on=-1;this.said=null;this.cards=[];this.mark=null;
  let w=this.waiting();if(!w.length)this.ring();w=this.waiting();if(t.clock)t.clock.t=t.clock.max*Math.max(0.5,w[0].p);this.st='ring';this.nextIn=Math.min(this.nextIn,3.5);
  if(this.gossip){const s=this.gossip;this.gossip=null;this.dot(s,2.6);S.speak(rt,[[D,s]]);}};
 /* bulbs that blink, the one that has waited longest first */
 g.waiting=function(){return this.lines.filter(l=>l.st==='ring').sort((a,b)=>a.p-b.p);};
 g.ring=function(){const o=this.lines.filter(l=>l.st==='idle'&&!this.cords.some(c=>c.i===l.i));if(!o.length)return;const near=this.lines.filter(l=>l.st==='ring'||l.st==='on'),far=o.filter(l=>!near.some(n=>Math.abs(n.i-l.i)<2)),l=pick(far.length?far:o);
  l.st='ring';l.p=1;l.t=0;if(!(this.rt.talkT>0)){Sound.tone(1318,0.09,'sine',0.05);Sound.tone(1568,0.09,'sine',0.05,null,0.1);Sound.tone(1318,0.09,'sine',0.045,null,0.2);Sound.tone(1568,0.12,'sine',0.045,null,0.3);}};
 g.dot=function(s,t){this.dots={s,t:t||2.2};};
 g.tell=function(slow,first){const q=this.q,rt=this.rt;S.speak(rt,(first?[[D,first]]:[]).concat(q.parts.map(s=>[q.v,s])),slow||rt.turn&&rt.turn.slow||rt.dir.slow);};

 /* ================= her finger ================= */
 g.live=function(){const t=this.rt.turn;return (this.st==='ring'||this.st==='ask')&&!!t&&!t.done&&!this.rt.ending;};
 const TIP=()=>S.holdY()+18; /* the plug's tip, above her finger */
 g.answer=function(i){
  const rt=this.rt,t=rt.turn,l=this.lines[i];l.st='on';l.t=0;this.on=i;this.st='ask';this.dots=null;this.act=0;Sound.tone(520,0.04,'square',0.05,300);Sound.tone(980,0.06,'triangle',0.05,null,0.05);
  if(t.clock){t.clock.t=t.clock.max;if(this.q.kind==='msg')S.moreTime(t,this.q.first?1.5:1.3);}this.cardT=this.q.kind==='msg'?1.4:-1;this.tell();
  /* never more than two finished calls on the board, and never one in the way */
  const old=this.cords.filter(c=>c.st==='in');if(old.length>1)this.pull(old[0]);};
 g.dealCards=function(){this.cards=this.q.cards.map((a,i)=>Object.assign({i,a,ok:a===this.q.a,st:'desk',t:-i*0.09,ax:0,ay:0},this.cardAt(i)));Sound.tone(900,0.07,'sawtooth',0.02,500);Sound.tone(1000,0.07,'sawtooth',0.02,560,0.1);Sound.tone(1100,0.07,'sawtooth',0.02,600,0.2);};
 g.onDown=function(x,y){
  if(!this.live())return false;const y2=y;
  if(this.st==='ring'){for(const l of this.waiting()){const u=this.unit(l.i);if(x>=u.x-4&&x<=u.x+u.w+4&&y>=u.y-8&&y<=u.y+u.h+12){this.answer(l.i);this.hold={m:'tap'};return true;}}
   if(y>this.by&&y<this.ty&&x<this.bx+this.bw){this.nudge=0.4;Sound.boing();this.hold={m:'no'};return true;}return false;}
  const q=this.q;
  if(this.arm!=null){const k=this.placeAt(x,y);if(k>=0){const a=this.arm;this.arm=null;this.hold={m:'no'};this.put(k,a);return true;}}
  if(q.kind==='call'){const u=this.unit(this.on),r=this.restAt(this.on);
   if(x>=u.x-6&&x<=u.x+u.w+6&&y>=u.y-10&&y<=u.y+u.h+16||Math.hypot(x-r.x,y-r.y-20)<34){this.grab(x,y);return true;}}
  else for(const k of this.cards)if(k.st==='desk'&&x>=k.x-3&&x<=k.x+k.w+3&&y>=k.y-6&&y<=k.y+k.h+8){this.arm=null;this.hold={m:'card',k,x,y,x0:x,y0:y,pl:-1};k.st='held';k.hx=k.x+k.w/2;k.hy=k.y+k.h/2;Sound.tone(700,0.05,'triangle',0.05,900);return true;}
  if(y2>this.uy&&y2<this.ty&&x<this.bx+this.bw&&x>this.bx){if(y<this.py&&y>this.sy)this.onHear();else{this.nudge=0.5;Sound.boing();}this.hold={m:'no'};return true;}
  return false;};
 g.grab=function(x,y){
  let k=this.cords.find(c=>c.i===this.on);const r=this.restAt(this.on);if(!k){k={i:this.on,x:r.x,y:r.y,pl:-1,j:0,st:'held',t:0,pts:null};this.cords.push(k);}k.st='held';k.pl=-1;this.arm=null;
  this.hold={m:'cord',k,x,y,x0:x,y0:y,pl:-1};Sound.tone(240,0.07,'triangle',0.08,420);Sound.tone(1600,0.03,'square',0.02,900);};
 g.onMove=function(x,y){
  const h=this.hold;if(!h||!this.live()||h.m!=='cord'&&h.m!=='card')return;const d=Math.hypot(x-h.x,y-h.y);h.x=x;h.y=y;h.go=(h.go||0)+d;
  if(h.m==='cord'){h.reel=(h.reel||0)+d;if(h.reel>34){h.reel=0;Sound.tone(190+Math.random()*40,0.03,'triangle',0.035,150);}}
  const k=this.over1(h);if(k!==h.pl){h.pl=k;if(k>=0)Sound.tone(620+k*40,0.04,'triangle',0.05);}};
 g.over1=function(h){if(h.m==='card'&&h.y>this.ty+2+S.holdY()*0.5&&h.y-S.holdY()>this.ty-6)return -1;const ty=h.y-(h.m==='cord'?TIP():S.holdY()+8);if(h.m==='cord'&&ty<this.py-12)return -1;return this.placeAt(h.x,ty);};
 g.onUp=function(x,y,cancel){
  const h=this.hold;this.hold=null;if(!h||h.m!=='cord'&&h.m!=='card')return;const k=h.k;
  if(cancel||!this.live()){this.letGo(h);return;}h.x=x;h.y=y;const pl=this.over1(h);
  if(pl>=0){this.put(pl,h.m==='card'?k:'cord');return;}
  if(Math.hypot(x-h.x0,y-h.y0)<9&&(h.go||0)<16){this.arm=h.m==='card'?k:'cord';if(h.m==='card'){k.st='desk';}else this.letGo(h,true);return;} /* a tap: it waits, lifted, for a tap on a place */
  this.letGo(h);};
 g.letGo=function(h,soft){if(h.m==='card'){h.k.st='desk';h.k.ax=h.k.hx-(h.k.x+h.k.w/2);h.k.ay=h.k.hy-(h.k.y+h.k.h/2);if(!soft)Sound.tone(500,0.08,'triangle',0.04,300);}else this.pull(h.k,soft);};
 /* the cord reels back into the board */
 g.pull=function(k,soft){if(k.st==='back')return;if(k.st==='in'){const l=this.lines[k.i];if(l.st==='live')l.st='idle';Sound.tone(300,0.06,'square',0.04,520);}k.st='back';k.t=0;k.fx=k.x;k.fy=k.y;k.pl=-1;if(!soft)Sound.tone(420,0.2,'triangle',0.05,150);};
 /* she lets go over a place: the plug clicks in, or the card is pinned */
 g.put=function(pl,what){
  if(what==='cord'){let k=this.cords.find(c=>c.i===this.on);const r=this.restAt(this.on);if(!k){k={i:this.on,x:r.x,y:r.y,pts:null};this.cords.push(k);}k.pl=pl;k.j=this.freeJack(pl,k.x);k.st='fly';k.t=0;k.fx=k.x;k.fy=k.y;this.st='plug';this.act=0;return;}
  what.st='fly';what.t=0;what.pl=pl;if(what.hx==null){what.hx=what.x+what.w/2;what.hy=what.y+what.h/2;}what.fx=what.hx;what.fy=what.hy;this.st='plug';this.act=0;};
 /* keys: arrows between the bulbs, the cards or the places; E picks */
 g.targets=function(){
  if(!this.live()||this.hold)return [];const box=(k,p)=>({id:k,x:p.x+2,y:p.y+2,w:p.w-4,h:p.h-4});
  if(this.st==='ring')return this.waiting().map(l=>box('L'+l.i,this.unit(l.i)));
  if(this.q.kind==='msg'&&this.arm==null)return this.cards.filter(k=>k.st==='desk').map(k=>box('C'+k.i,k));
  return PL.map((p,k)=>box('P'+k,this.place(k)));};
 g.pick=function(id){if(!this.live()||this.rt.selId==null)return;const n=+id.slice(1);if(id[0]==='L')this.answer(n);else if(id[0]==='C'){this.arm=this.cards[n];Sound.tone(700,0.05,'triangle',0.05,900);}else{const a=this.q.kind==='call'?'cord':this.arm;if(a){this.arm=null;this.put(n,a);}}this.rt.selId=null;};
 g.onTap=function(){return true;};
 g.onHear=function(){if(this.st==='ask'){this.tell();}else if(this.st==='ring'){this.dot(SAY.pick,2);S.speak(this.rt,[[D,SAY.pick]]);}};
 g.onHint=function(){const t=this.rt.turn;if(!this.live())return;if(this.st==='ring'){this.nudge=0.6;this.onHear();return;}if(t.hint)return;this.rt.hint(t);this.help=this.keyw=true;this.fewer();this.tell(true);};
 /* fewer places to choose from, and one wrong card less */
 g.fewer=function(){const o=shuffle([0,1,2,3,4,5].filter(k=>k!==this.q.to));this.dim=o.slice(0,3);if(this.cards.length){const w=this.cards.filter(k=>!k.ok&&k.st==='desk');if(w.length>1)w[0].st='out';}};

 /* ================= a turn ================= */
 /* the plug is in, or the card is up: right or wrong */
 const click=()=>{Sound.tone(170,0.06,'square',0.09,80);Sound.tone(2400,0.025,'square',0.04,1200);Sound.tone(1150,0.05,'triangle',0.06,null,0.03);};
 g.plugged=function(k){click();const j=this.jackAt(k.pl,k.j);this.spark={x:j.x,y:j.y,t:0};this.judge(k.pl,null);};
 g.judge=function(pl,card){
  const rt=this.rt,q=this.q,t=rt.turn,p=this.place(pl),x=p.x+p.w/2,y=p.y+p.h/2+8,l=this.lines[this.on],right=pl===q.to&&(!card||card.ok);
  if(right){
   if(!t.missed&&!t.hint&&!t.demo)q.words.forEach(w=>rt.test(w,true));
   l.st=q.kind==='msg'?'done':'live';l.t=0;if(card){this.notes[pl]++;card.st='gone';this.cards.forEach(k=>{if(k.st==='desk')k.st='out';});}
   rt.fxRight(x,y);if(t.special)rt.fxHearts(x,y);rt.endTurn(t);this.st='ok';this.stT=0.9/Math.max(0.8,rt.speed());
   const at=PL[pl];if(card){const s=this.gN++%2?GOSSIP[(this.gN>>1)%GOSSIP.length]:GOSSIP[0];if(this.gN%2){this.dot(s,2.4);S.speak(rt,[[D,s]]);}else{this.dot(GOSSIP[2+(this.gN>>1)%2],1.6);S.speak(rt,[[D,GOSSIP[2+(this.gN>>1)%2]]]);}}
   else{this.said={s:at.hi,pl,t:9};S.speak(rt,[[at.v,at.hi]]);if(!this.told)this.told={};if(!this.told[pl]&&!t.demo&&this.left()>0&&(this.gN++%2===0)){this.told[pl]=1;this.gossip=at.o;}}
   return;}
  this.wrongs++;rt.fxWrong(x,y);let id=t.word.id,say=null;
  if(!card){this.said={s:PL[pl].hi+' '+SORRY,pl,t:9,bad:1};l.st='bad';S.speak(rt,[[PL[pl].v,PL[pl].hi],[PL[pl].v,SORRY]]);this.st='bad';this.stT=1.3;}
  else{
   if(pl!==q.to){say=PL[pl].is;id=q.msg.w[0];this.mark={pl,t:2};}
   else{const a=card.a,b=q.a;if(a[0]!==b[0]){say=saysDay(a[0]);id=TM.DAY[b[0]].toLowerCase();}else if((a[3]||'')!==(b[3]||'')){say=SAY[a[3]||b[3]];id=b[3]||a[3];}else{say=says(a);id=timeId(b);}}
   card.st='desk';card.ax=card.fx-(card.x+card.w/2);card.ay=card.fy-(card.y+card.h/2);card.bad=1.6;if(rt.failed){this.dot(say,2.6);}else{this.dot(say,2.8);S.speak(rt,[[D,say]]);}this.st='bad';this.stT=0.9;}
  if(!t.missed&&!t.demo){if(id!==t.word.id){if(q.words.indexOf(t.word.id)>=0)rt.test(t.word.id,true);t.word=this.wordOf(id);if(!rt.dir.met.some(m=>m.id===id))rt.dir.met.push(t.word);}rt.markMiss(t);}
  if(t.clock)t.clock.t=Math.max(t.clock.t,t.clock.max*0.55);this.help=true;if(this.wrongs>1){this.keyw=true;this.glow=true;}};
 g.onTimeUp=function(turn){
  this.letGoNow();const q=this.q,rt=this.rt;
  if(this.st==='ring'){const l=this.waiting()[0];if(l){l.st='gone';l.t=0;}this.dot(SAY.gone,2.2);S.speak(rt,[[D,SAY.gone]]);Sound.tone(500,0.3,'triangle',0.05,120);rt.endTurn(turn);this.st='ok';this.stT=1.6;return;}
  this.help=this.keyw=this.glow=true;this.late=true;rt.endTurn(turn);this.st='late';
  if(q.kind==='call'){this.dot(SAY.look,2.6);this.put(q.to,'cord');}else{if(!this.cards.length)this.dealCards();this.dot(SAY.card,2.6);this.put(q.to,this.cards.find(k=>k.ok));}this.st='late';this.stT=3;S.speak(rt,[[D,q.kind==='call'?SAY.look:SAY.card]].concat(q.parts.map(s=>[q.v,s])));};
 g.letGoNow=function(){if(this.fin.busy())this.fin.p=null;this.fin.down=false;const h=this.hold;this.hold=null;this.arm=null;if(h&&(h.m==='cord'||h.m==='card'))this.letGo(h,true);};
 /* a call that is over: its bulb goes dark; the cord of a connected call stays in for a while */
 g.clearTurn=function(){this.said=null;this.cards=[];this.q=null;this.on=-1;this.late=false;this.lines.forEach(l=>{if(l.st==='done'||l.st==='gone'||l.st==='on'||l.st==='bad')l.st='idle';});};

 g.update=function(dt){
  const rt=this.rt,sp=Math.max(0.85,rt.speed());
  if(this.stT>0)this.stT-=dt;if(this.nudge>0)this.nudge-=dt;for(const k of['said','dots','mark']){const o=this[k];if(o){o.t-=dt;if(o.t<=0)this[k]=null;}}if(this.spark){this.spark.t+=dt;if(this.spark.t>0.4)this.spark=null;}
  for(const l of this.lines)l.t+=dt;this.cordStep(dt);
  for(const k of this.cards){k.t+=dt;if(k.bad>0)k.bad-=dt;if(k.st==='desk'){const m=Math.pow(0.0004,dt);k.ax*=m;k.ay*=m;}
   if(k.st==='held'&&this.hold&&this.hold.k===k){const m=1-Math.pow(0.000001,dt);k.hx+=(this.hold.x-k.hx)*m;k.hy+=(this.hold.y-S.holdY()-6-k.hy)*m;}
   if(k.st==='fly'&&k.t>=0.24){if(this.st==='late'){k.st='gone';this.notes[k.pl]++;click();}else if(this.st==='plug'){click();this.judge(k.pl,k);}}}
  if(this.st==='over'){this.end(dt);return;}if(rt.ending)return;
  /* calls pile up, faster and faster */
  const w=this.waiting(),t=rt.turn,most=Math.min([0,2,2,3][this.level],this.left()+(this.st==='ring'?1:0));
  if(this.n>1&&this.st!=='in'){this.nextIn-=dt*sp;if(this.nextIn<=0){this.nextIn=[0,11,10,8][this.level]*(0.8+Math.random()*0.4);if(w.length<most)this.ring();}}
  w.forEach((l,i)=>{if(this.st==='ring'&&i===0&&t&&t.clock&&!t.done)l.p=t.clock.max?t.clock.t/t.clock.max:1;else if(!(rt.talkT>0))l.p=Math.max(0.4,l.p-dt*sp/45);});
  if(this.cardT>0&&this.st==='ask'){if(!(rt.talkT>0))this.cardT=0;else this.cardT-=dt*0.4;if(this.cardT<=0){this.cardT=0;this.dealCards();}}
  if(this.st==='in'){if(this.stT<=0){this.st='gap';this.stT=0;}}
  else if(this.st==='gap'){if(this.stT<=0)this.ask();}
  else if(this.st==='bad'){if(this.stT<=0&&!(rt.talkT>0)){const k=this.cords.find(c=>c.i===this.on&&c.st==='in');if(k&&this.q.kind==='call')this.pull(k);this.said=null;if(this.lines[this.on])this.lines[this.on].st='on';this.st='ask';this.act=0;}}
  else if(this.st==='ok'||this.st==='late'){if(this.stT<=0&&!(rt.talkT>0)){if(this.st==='late'&&this.q.kind==='call'){const l=this.lines[this.on];if(l)l.st='live';}this.clearTurn();this.st='gap';this.stT=0.25/sp;}}
  this.auto(dt);this.fin.step(dt);};

 /* the example and the checks: the same moves she makes */
 g.auto=function(dt){
  const rt=this.rt,f=this.fin,t=rt.turn;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.talkT>0||rt.lockT>0)return;
  this.act+=dt;if(this.act<(t.demo?0.7:0.45))return;const q=this.q,v=t.demo?240:480;
  if(this.st==='ring'){const l=this.waiting()[0];if(!l)return;const b=this.bulbAt(l.i);if(f.y>this.ty+40||f.y<this.uy)f.y=this.ty;this.act=0;f.go([[b.x,b.y+4,0.12]],null,v);return;}
  if(q.kind==='msg'&&(!this.cards.length||this.cards.some(k=>k.st==='desk'&&k.t<0.4)))return;this.act=0;
  let pl=q.to,card=this.cards.find(k=>k.ok);
  if(rt.auto&&rt.err&&!t.demo&&!t.bot){t.bot=1;if(Math.random()<rt.err){if(q.kind==='msg'&&Math.random()<0.7)card=pick(this.cards.filter(k=>!k.ok));else pl=pick([0,1,2,3,4,5].filter(k=>k!==q.to));}}
  const p=this.place(pl),up=q.kind==='call'?TIP():S.holdY()+8,tx=q.kind==='call'?this.jackAt(pl,1).x:p.x+p.w*0.55,tyy=(q.kind==='call'?this.jackAt(pl,1).y+4:p.y+p.h/2)+up;
  if(q.kind==='call'){const r=this.restAt(this.on);f.go([[r.x,r.y+22,0.18],[(r.x+tx)/2+14,Math.max(r.y,tyy)*0.6+r.y*0.4+30,0],[tx,tyy,0.22]],null,v);}
  else f.go([[card.x+card.w*0.5,card.y+card.h*0.6,0.18],[tx,tyy,0.22]],null,v);};

 /* ================= cords: a row of points that hang, swing and pull on each other ================= */
 const PT=20;
 g.cordStep=function(dt){
  for(const k of this.cords){k.t+=dt;
   if(k.st==='held'){const h=this.hold;if(!h||h.k!==k){this.pull(k,true);continue;}let tx=h.x,ty=h.y-TIP();if(h.pl>=0){const j=this.jackAt(h.pl,this.freeJack(h.pl,tx)),d=Math.hypot(j.x-tx,j.y-PLUGIN-ty),m=d<46?0.55:0.12;tx+=(j.x-tx)*m;ty+=(j.y-PLUGIN+5-ty)*m;}const m=1-Math.pow(0.0000001,dt);k.x+=(tx-k.x)*m;k.y+=(ty-k.y)*m;}
   else if(k.st==='fly'){const j=this.jackAt(k.pl,k.j),d=k.slow||0.16+Math.min(0.2,Math.hypot(j.x-k.fx,j.y-k.fy)/1400),q=Math.min(1,k.t/d),e=q*q*(3-2*q);k.x=k.fx+(j.x-k.fx)*Math.min(1,e*1.25);k.y=k.fy+(j.y+6-k.fy)*Math.min(1,e*1.25);if(q>0.8)k.y=j.y+6-(q-0.8)/0.2*(6+PLUGIN);if(q>=1){k.x=j.x;k.y=j.y-PLUGIN;k.st='in';k.t=0;
     if(this.st==='plug')this.plugged(k);else if(this.st==='late'){click();this.spark={x:j.x,y:j.y,t:0};this.lines[k.i].st='live';this.said={s:PL[k.pl].hi,pl:k.pl,t:9};}else if(this.st==='over'){click();this.lines[k.i].st='live';this.spark={x:j.x,y:j.y,t:0};}}}
   else if(k.st==='back'){const r=this.restAt(k.i),q=Math.min(1,k.t/0.34),e=1-(1-q)*(1-q);k.x=k.fx+(r.x-k.fx)*e;k.y=k.fy+(r.y-k.fy)*e;if(q>=1){k.off=true;Sound.tone(210,0.05,'square',0.05,120);}}
   this.hang(k,dt);}
  this.cords=this.cords.filter(k=>!k.off);};
 g.hang=function(k,dt){
  const a=this.eyeAt(k.i),b={x:k.x,y:k.y+39},d=Math.hypot(b.x-a.x,b.y-a.y),len=k.st==='back'?d*1.03+4:d*1.06+Math.min(46,12+d*0.22);
  if(!k.pts){k.pts=[];for(let i=0;i<PT;i++){const q=i/(PT-1),x=a.x+(b.x-a.x)*q,y=a.y+(b.y-a.y)*q+Math.sin(q*3.14)*len*0.12;k.pts.push({x,y,px:x,py:y});}k.len=len;}
  k.len+=(len-k.len)*(1-Math.pow(0.001,dt));const p=k.pts,n=PT-1,seg=k.len/n,st=Math.max(1,Math.min(3,Math.round(dt*60)));
  for(let s=0;s<st;s++){
   for(let i=1;i<n;i++){const o=p[i],vx=(o.x-o.px)*0.955,vy=(o.y-o.py)*0.955;o.px=o.x;o.py=o.y;o.x+=vx;o.y+=vy+0.42;}
   for(let it=0;it<14;it++){p[0].x=a.x;p[0].y=a.y;p[n].x=b.x;p[n].y=b.y;for(let i=0;i<n;i++){const u=p[i],w=p[i+1],dx=w.x-u.x,dy=w.y-u.y,q=Math.hypot(dx,dy)||0.01;if(q>seg){const m=(q-seg)/q*0.5,f=i===0?0:i===n-1?2:1,h=i===n-1?0:i===0?2:1;u.x+=dx*m*f;u.y+=dy*m*f;w.x-=dx*m*h;w.y-=dy*m*h;}}}
   p[0].x=a.x;p[0].y=a.y;p[n].x=b.x;p[n].y=b.y;}};
 const walk=(pts,gap,f)=>{let left=0,s=0;for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],d=Math.hypot(b.x-a.x,b.y-a.y);let q=left;while(q<d){f(a.x+(b.x-a.x)*q/d,a.y+(b.y-a.y)*q/d,s);q+=gap;s+=gap;}left=q-d;}};
 g.drawCord=function(c,k){
  const col=CORD[k.i],pts=k.pts;if(pts){c.globalAlpha=0.26;c.strokeStyle='#120803';c.lineWidth=5;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p.x+3,p.y+5):c.moveTo(p.x+3,p.y+5));c.stroke();c.globalAlpha=1;c.lineWidth=1;
   walk(pts,1.7,(x,y)=>R(c,Math.round(x)-3,Math.round(y)-3,6,6,INK));walk(pts,1.2,(x,y,s)=>{const m=Math.floor(s/3)%2,X=Math.round(x),Y=Math.round(y);R(c,X-2,Y-2,4,4,m?col[1]:col[2]);});walk(pts,1.2,(x,y,s)=>{const X=Math.round(x),Y=Math.round(y);R(c,X-1,Y-2,1,1,Math.floor(s/3)%2?col[2]:col[3]);R(c,X+1,Y+1,1,1,col[0]);});}
  if(k.st==='in'){const q=Math.min(1,k.t/0.12),b=k.t<0.12?Math.round(Math.sin(q*3.14)*2):0;plug(c,k.i,k.x,k.y+b,PLUGIN);}
  else{c.globalAlpha=0.25;step(c,k.x-3,k.y+8,14,34,'#120803');c.globalAlpha=1;plug(c,k.i,k.x,k.y);}};

 /* ================= the end: every line in town is busy ================= */
 g.finish=function(){this.clearTurn();this.st='over';this.ot=0;this.ob=0;this.rt.cap=null;this.lines.forEach(l=>{if(l.st==='ring')l.st='idle';});};
 g.end=function(dt){
  const rt=this.rt;this.ot+=dt;const plan=[4,2,0,5,1,3];
  if(this.ob<N&&this.ot>0.25+this.ob*0.34){const i=this.ob++,k=this.cords.find(c=>c.i===i);if(!k){const r=this.restAt(i);const n={i,x:r.x,y:r.y,fx:r.x,fy:r.y,pl:plan[i],j:0,st:'fly',t:0,slow:0.5,pts:null};n.j=this.freeJack(plan[i],r.x);this.cords.push(n);}else if(k.st==='back'){k.st='fly';k.t=0;k.fx=k.x;k.fy=k.y;k.pl=plan[i];k.slow=0.5;}Sound.tone(300,0.12,'triangle',0.05,520);}
  if(this.ob===N&&this.ot>3.1){this.ob++;this.dot(SAY.end,9);S.speak(rt,[[D,SAY.end]]);Sound.star(2);rt.fxHearts(588,this.ty-90);this.ow=1.8;}
  if(this.ob===N+1&&!(rt.talkT>0)&&(this.ow-=dt)<=0){this.ob++;rt.endRound();}};

 /* ================= drawing ================= */
 /* the cabinet: walnut, brass, sockets and signs, painted once for each screen. Two sheets: the board, and the signs (cords pass behind them) */
 g.bake=function(){
  const v=this.rt.vw,wd=pic(WOOD),kt=pic(KITP),fonts=!document.fonts||!document.fonts.check||document.fonts.check('700 14px "Andika"'),key=(wd?1:0)+'|'+(kt?1:0)+'|'+(fonts?1:0);if(this.baked&&this.baked.key===key)return this.baked;
  const {bx,by,bw,bh,ix,iw}=this,M=8,mk=()=>{const cv=document.createElement('canvas');cv.width=Math.ceil((bw+M*2)*v.S);cv.height=Math.ceil((bh+M*2)*v.S);const c=cv.getContext('2d');c.imageSmoothingEnabled=false;c.setTransform(v.S,0,0,v.S,(M-bx)*v.S,(M-by)*v.S);return [cv,c];};
  const [cv,c]=mk(),[sv,s]=mk(),W0=(x,y,w,h,sx,sy)=>{if(wd)c.drawImage(wd,sx,sy,w,h,x,y,w,h);else R(c,x,y,w,h,'#5b2d1a');};
  /* the case */
  c.globalAlpha=0.35;step(c,bx+3,by+5,bw,bh,'#1a0c05');c.globalAlpha=1;step(c,bx-1,by-1,bw+2,bh+2,INK);
  W0(bx+1,by+1,bw-2,Math.min(40,this.crown+2),40,344);for(let y=by+1+Math.min(40,this.crown+2);y<by+bh-1;y+=38)W0(bx+1,y,bw-2,Math.min(38,by+bh-1-y),40,345);
  R(c,bx+1,by+1,bw-2,2,'#dba05c');R(c,bx+1,by+bh-3,bw-2,2,'#4a2315');R(c,bx+1,by+1,2,bh-2,'#c38145');R(c,bx+bw-3,by+1,2,bh-2,'#5a2c17');
  if(this.crown>13){const w=236,x=bx+bw/2-w/2,y=by+4,h=this.crown-7;step(c,x-1,y-1,w+2,h+2,INK);step(c,x,y,w,h,'#dba23a');R(c,x+2,y+1,w-4,1,'#fff0b4');R(c,x+2,y+h-2,w-4,1,'#8a5417');if(h>=15)text(c,'STILLWATER TELEPHONES',x+w/2,y+h/2+0.5,Math.min(20,h),'#4a2a10','center','J');for(const X of[x+5,x+w-8]){R(c,X,y+h/2-1,3,3,'#8a5417');}}
  R(c,ix-1,this.uy-1,iw+2,by+bh-5-this.uy+2,INK);W0(ix,this.uy,iw,by+bh-5-this.uy,60,0);
  /* a sunk panel for every line */
  const sunk=(x,y,w,h,a)=>{c.fillStyle='rgba(18,8,3,'+(a||0.3)+')';c.fillRect(x,y,w,h);R(c,x,y,w,1.5,'#24100a');R(c,x,y,1.5,h,'#24100a');R(c,x,y+h-1.5,w,1.5,'#93583a');R(c,x+w-1.5,y,1.5,h,'#7b4327');};
  for(let i=0;i<N;i++){const u=this.unit(i),e=this.eyeAt(i);sunk(u.x+2,u.y+2,u.w-4,u.h-4,0.24);spr(c,'eye',e.x-11,e.y-7);}
  /* the band where the callers' words come up: brass, with a row of rivets */
  const y0=this.sy+2,h0=this.sh-4;sunk(ix+3,y0,iw-6,h0,0.42);for(let x=ix+14;x<ix+iw-10;x+=12)for(let y=y0+7;y<y0+h0-5;y+=8){R(c,x+((y-y0-7)/8%2?6:0),y,3,3,'#2b1409');R(c,x+((y-y0-7)/8%2?6:0),y+3,3,1,'#7b4327');}
  if(this.field){const n=Math.floor(iw/14.2),rows=Math.max(1,Math.floor(this.field/15));for(let r=0;r<rows;r++)for(let i=0;i<n;i++)spr(c,'small',ix+4+i*14.2,this.fy+2+r*15);}
  /* the places */
  for(let k=0;k<PL.length;k++){const p=this.place(k),q=PL[k];sunk(p.x+2,p.y+2,p.w-4,p.h-4,0.18);for(let j=0;j<3;j++){const a=this.jackAt(k,j);spr(c,'jack',a.x-9,a.y-9);}
   const X=p.x+68,WW=p.w-75,Y=p.y+5,H=Math.min(23,p.h*0.44);
   s.globalAlpha=0.4;step(s,X+1,Y+3,WW,H,'#120803');s.globalAlpha=1;step(s,X,Y,WW,H,INK);step(s,X+1,Y+1,WW-2,H-2,'#2b4f80');step(s,X+3,Y+3,WW-6,H-6,'#fff8ea');R(s,X+4,Y+3,WW-8,1,'#ffffff');R(s,X+4,Y+H-4,WW-8,1,'#e2cfa6');
   let z=16;while(z>14&&textW(s,q.sign,z)>WW-10)z--;text(s,q.sign,X+WW/2,Y+H/2+0.5,z,'#1f3656','center');
   text(s,q.who,X+WW/2,Math.min(p.y+p.h-9,Y+H+12),14,'#ffe2a8','center');}
  return this.baked={key,cv,sv,M};};
 g.sheet=function(c,cv){const b=this.baked;c.drawImage(cv,this.bx-b.M,this.by-b.M,this.bw+b.M*2,this.bh+b.M*2);};
 const halo=(c,x,y,r,col,a)=>{c.fillStyle=col;for(let i=3;i>0;i--){c.globalAlpha=a*(4-i)/6;c.beginPath();c.arc(x,y,r+i*4,0,7);c.fill();}c.globalAlpha=1;};
 g.drawLines=function(c,t){
  for(const l of this.lines){const b=this.bulbAt(l.i);let k='off',h=null;
   if(l.st==='ring'){const f=1.5+(1-l.p)*5.5;l.ph=(l.ph||0)+f/60;const on=(l.ph%1)<0.56;k=on?'amber':'off';h=on?'#ffb52e':null;if(this.nudge>0&&on)halo(c,b.x,b.y,20,'#ffe07a',0.8);}
   else if(l.st==='on'){k='on';h='#ffe9ae';}else if(l.st==='live'||l.st==='done'){k='green';h='#3fbf7c';}else if(l.st==='bad'){k=Math.sin(t*22)>-0.3?'red':'off';h='#e24a38';}else l.ph=0;
   if(h)halo(c,b.x,b.y,11,h,0.5);spr(c,'b_'+k,b.x-13,b.y-13);
   if(!this.cords.some(q=>q.i===l.i)){const r=this.restAt(l.i),wait=l.st==='on'&&this.st==='ask'&&this.q.kind==='call'&&!this.hold,up=wait?Math.max(0,Math.sin(t*5))*4+(this.nudge>0?3:0)+(this.arm==='cord'?5:0):0;if(wait)halo(c,r.x,r.y+18,12,'#ffe07a',0.45);plug(c,l.i,r.x,r.y-up);}}};
 g.words=function(c,s,keys,z,max){/* the line, broken to fit, with the words that matter marked */
  const on=[];(keys||[]).forEach(k=>{const i=s.indexOf(k);if(i>=0)on.push([i,i+k.length]);});const sp=textW(c,' ',z),ls=[];let l=null,at=0;
  s.split(' ').forEach(w=>{const ww=textW(c,w,z),hit=on.some(o=>at<o[1]&&at+w.length>o[0]);if(!l||l.w+sp+ww>max){l={a:[],w:-sp};ls.push(l);}l.a.push({w,ww,hit});l.w+=sp+ww;at+=w.length+1;});return {ls,sp};};
 g.strip=function(c,t){
  const rt=this.rt,q=this.q,sa=this.said,tu=rt.turn;this.bub=null;let s=null,keys=null,tx=0,up=true,p=null,fill='#ffffff';
  if(sa){s=sa.s;const pl=this.place(sa.pl);tx=pl.x+34;up=false;fill=sa.bad?'#ffe4dc':'#e6f8ea';}
  else if(q&&this.on>=0&&(this.st==='ask'||this.st==='plug'||this.st==='late'||this.st==='bad'||this.st==='ok'&&q.kind==='msg')){tx=this.bulbAt(this.on).x;p=this.st==='ask'?S.left(rt):null;
   if(this.help||rt.written(tu)){s=q.parts.join(' ');keys=this.keyw?(q.kind==='msg'?[TM.DAY[q.a[0]],T0(q.a[1],q.a[2])].concat(q.a[3]?[q.a[3]]:[]):q.k):null;}else s='';}
  if(s==null)return;const x0=this.ix+4,w0=this.iw-8,ph=p!=null?6:0,y0=this.sy+1,h0=this.sh-2;rt.bubbles[s?'text':'listen']=(rt.bubbles[s?'text':'listen']|0)+1;
  let x=x0,w=w0,W1=null,z=16;
  if(s){const fit=()=>{for(z=16;z>=14;z--){W1=this.words(c,s,keys,z,w0-36);if(W1.ls.length*(z+2)<=h0-ph-3)return true;}return false;};if(!fit()){const cut=s.replace(/^(Hello, dear|Good evening|Hello|Hi)[.!,] /,'');if(cut!==s){s=cut;fit();}}z=Math.max(14,z);w=Math.min(w0,Math.max(...W1.ls.map(l=>l.w))+38);}else w=118;
  x=Math.max(x0,Math.min(x0+w0-w,tx-w/2));const n=s?W1.ls.length:1,h=s?Math.max(26+ph,n*(z+2)+7+ph):31+ph*0.5,y=up?y0:y0+h0-h;
  panel(c,x,y,w,h,fill,{foot:'#d9c7a4'});const ty=up?y:y+h;for(let i=0;i<7;i++){const Y=up?ty-i-0:ty+i-1.5;R(c,tx-7+i,Y,14-2*i,1.2,INK);if(i<6)R(c,tx-5.6+i,Y+(up?1.2:-1.2),11.2-2*i,1.3,fill);}
  if(s){P.speaker(c,x+9,y+(h-ph)/2-6,rt.speaking>0,t);W1.ls.forEach((l,j)=>{let a=x+27;const yy=y+(h-ph-n*(z+2))/2+(z+2)*(j+0.5)-0.5;for(const o of l.a){if(o.hit)R(c,a-1,yy-z/2+1,o.ww+2+(l.a[l.a.indexOf(o)+1]&&l.a[l.a.indexOf(o)+1].hit?W1.sp:0),z,'#ffe07a');a+=o.ww+W1.sp;}a=x+27;for(const o of l.a){text(c,o.w,a,yy,z,INK);a+=o.ww+W1.sp;}});}
  else{/* only a voice: the sound itself */P.speaker(c,x+12,y+8,rt.speaking>0,t);for(let i=0;i<15;i++){const a=rt.speaking>0?3+Math.abs(Math.sin(t*9+i*1.3)*Math.cos(t*5+i*0.7))*13:2;R(c,x+32+i*5,Math.round(y+13-a/2),3,Math.round(a),i%2?'#2f8f73':'#46b07f');}}
  if(p!=null){const X=x+8,Y=y+h-8.5,ww=w-16;R(c,X,Y,ww,4,'#eadfc8');R(c,X,Y,ww*p,4,p>0.5?'#46b07f':p>0.25?'#f2b632':'#d2483c');}
  this.bub={x,y,w,h};};
 g.note=function(c,x,y,i){/* a card that has been pinned up, small */R(c,x+2,y+3,30,21,'rgba(18,8,3,.35)');R(c,x,y,30,21,INK);R(c,x+1,y+1,28,19,i%2?'#fff3c4':'#fffaf0');R(c,x+4,y+8,18,1,'#8f8375');R(c,x+4,y+11,22,2,'#3d5a8c');R(c,x+4,y+15,13,2,'#3d5a8c');spr(c,'pin',x+10,y-3);};
 g.paper=function(c,k,x,y,z,t){/* a message card */
  const w=k.w*z,h=k.h*z,lift=k.st==='held'||this.arm===k,bad=k.bad>0;c.globalAlpha=0.3;step(c,x-w/2+(lift?5:2),y-h/2+(lift?9:4),w,h,'#1a0c05');c.globalAlpha=1;
  const X=x-w/2,Y=y-h/2,good=this.glow&&k.ok&&this.st!=='plug';step(c,X,Y,w,h,good?'#c9740c':INK);step(c,X+1.5,Y+1.5,w-3,h-3,bad?'#ffd9cf':good?'#fff0a0':'#fffaf0');R(c,X+1.5,Y+3,w-3,5*z,bad?'#cf4436':'#c8553d');for(let i=0;i<Math.floor(w/9);i++)R(c,X+5+i*9,Y+4,3,3,'#7e2f22');
  if(z<0.7){R(c,X+6*z,Y+h*0.45,w*0.6,2,'#8f8375');R(c,X+6*z,Y+h*0.65,w*0.8,2,'#3d5a8c');return;}
  const s1=k.i>=0?this.q.msg.c:'',s2=onCard(k.a),m=Y+8+(h-9)/2;let f=17;while(f>14&&textW(c,s2,f)>w-12)f--;text(c,s1,x,m-8.5,14,'#7a5c3c','center');text(c,s2,x,m+8.5,f,'#1f3656','center');};
 g.draw=function(c,t){
  const rt=this.rt,v=rt.vw,l=-v.l,W=Math.ceil(v.W)+2,ty=this.ty;S.back(this,c,ROOM,{y:40,low:36,over:TM.gold});
  /* Dot, behind the desk at the end of the board */
  const dotTalk=this.dots&&rt.speaking>0,by=Math.round(Math.sin(t*1.6)*0.5),feet=ty+(this.dh>70?26:34);S.blob(c,588,ty+2,44,0.3);S.host(c,DOT.sprite,588,feet+by,2,{talk:true,t:dotTalk?t:Math.floor(t/3.7)*0});
  if(!dotTalk&&t%3.9>3.75)S.host(c,DOT.sprite,588,feet+by,2,{talk:true,t:0});
  this.dotTop=feet-122;
  /* the desk */
  const wd=pic(WOOD);R(c,l,ty,W,this.fl-ty+Math.ceil(v.bot)+4,'#8a4d22');if(wd){const H=Math.min(130,Math.ceil(v.H-ty)+1);for(let x=0;x<v.W-v.l+2;x+=640)c.drawImage(wd,0,389,640,H,x,ty,640,H);if(v.l>0){c.save();c.scale(-1,1);c.drawImage(wd,0,389,640,H,0,ty,640,H);c.restore();}}
  R(c,l,ty-1,W,1.5,INK);R(c,l,ty+0.5,W,2,'#f8cf8a');c.fillStyle='rgba(26,12,5,.28)';c.fillRect(this.bx,ty+3,this.bw+6,5);
  /* the cabinet */
  const b=this.bake();this.sheet(c,b.cv);this.drawLines(c,t);
  this.notes.forEach((n,k)=>{const p=this.place(k);for(let i=0;i<Math.min(3,n);i++)this.note(c,p.x+7+i*13,p.y+p.h-25-(i%2)*2,i+k);});
  /* where it will land; the right place after two mistakes; three places less after a hint */
  const h=this.hold,q=this.q,over=h&&h.pl>=0?h.pl:-1,play=this.st==='ask'||this.st==='plug';
  const frame=(k,col,a)=>{const p=this.place(k);c.globalAlpha=a;c.strokeStyle=col;c.lineWidth=3;c.strokeRect(p.x+3.5,p.y+3.5,p.w-7,p.h-7);c.globalAlpha=a*0.22;c.fillStyle=col;c.fillRect(p.x+3,p.y+3,p.w-6,p.h-6);c.globalAlpha=1;c.lineWidth=1;};
  if(over>=0){frame(over,'#ffe07a',1);if(h.m==='cord'){const a=this.jackAt(over,this.freeJack(over,h.x));halo(c,a.x,a.y,8,'#ffe07a',0.8);spr(c,'jack_lit',a.x-9,a.y-9);}}
  if((this.glow||this.arm!=null&&this.glow)&&q&&(play||this.st==='late'))frame(q.to,GOLD,0.55+0.45*Math.sin(t*7));
  if(this.mark)frame(this.mark.pl,'#e24a38',0.9);
  const top=this.cords.filter(k=>k.st==='held'||k.st==='fly'&&this.st!=='over'),rest=this.cords.filter(k=>top.indexOf(k)<0);
  rest.forEach(k=>this.drawCord(c,k));this.sheet(c,b.sv);
  if(play&&this.dim.length)for(const k of this.dim){const p=this.place(k);c.globalAlpha=0.62;R(c,p.x+3,p.y+3,p.w-6,p.h-6,'#1d0d06');c.globalAlpha=1;}
  if(this.spark){const s=this.spark,r=6+s.t*50;c.globalAlpha=1-s.t/0.4;c.strokeStyle='#fff0b4';c.lineWidth=2.5;c.beginPath();c.arc(s.x,s.y,r,0,7);c.stroke();c.globalAlpha=1;c.lineWidth=1;}
  /* what lies on the desk */
  const dy=ty+Math.round((this.dh-44)/2);if(!this.cards.some(k=>k.st!=='gone')){spr(c,'book',206,dy);spr(c,'bell',60,dy+8);}spr(c,'phone',540,ty+4);spr(c,'cup',588,ty+this.dh-38);if(t%2<2){c.globalAlpha=0.4;for(let i=0;i<3;i++){const a=(t*0.5+i/3)%1;R(c,Math.round(605+i*4+Math.sin(t*2+i)*2),Math.round(ty+this.dh-38-a*14),2,3,'#fff');}c.globalAlpha=1;}
  this.strip(c,t);top.forEach(k=>this.drawCord(c,k));
  for(const k of this.cards){if(k.st==='gone'||k.st==='held'||k.st==='fly')continue;const e=Math.max(0,Math.min(1,k.t/0.28)),out=k.st==='out';if(out){k.oy=(k.oy||0)+4;if(k.oy>120)continue;}const X=k.x+k.w/2+(k.bad>0.9?Math.sin(t*50)*3:0),Y=k.y+k.h/2+(1-e)*(1-e)*90+(k.oy||0)-(this.arm===k?6:0);this.paper(c,k,X+k.ax,Y+k.ay,1,t);}
  for(const k of this.cards){if(k.st==='held'){this.paper(c,k,k.hx,k.hy,1,t);}else if(k.st==='fly'){const m=Math.min(1,k.t/0.24),p=this.place(k.pl),X=p.x+22,Y=p.y+p.h-15;this.paper(c,k,k.fx+(X-k.fx)*m,k.fy+(Y-k.fy)*m,1-m*0.8,t);}}
  this.dotSay(c,t);this.fin.draw(c);};
 /* what Dot says, over her head */
 g.dotSay=function(c,t){
  const o=this.dots;if(!o||this.rt.state!=='play')return;const v=this.rt.vw,Z=14,W1=this.words(c,o.s,null,Z,Math.min(86+v.r,100)),w=Math.max(...W1.ls.map(l=>l.w))+16,h=W1.ls.length*17+9,x=Math.round(Math.min(638+v.r-w-2,588-w/2)),y=Math.max(40+v.top,this.dotTop-h-6);
  panel(c,x,y,w,h,'#fff8d6');for(let i=0;i<6;i++){R(c,582+i,y+h-1.5+i,12-2*i,1.2,INK);if(i<5)R(c,583.4+i,y+h-2+i,9.2-2*i,1.2,'#fff8d6');}
  W1.ls.forEach((l,j)=>{let a=x+8;for(const q of l.a){text(c,q.w,a,y+13+j*17,Z,INK);a+=q.ww+W1.sp;}});};
 /* what the count in the top bar counts: calls */
 g.countPic=(c,x,y)=>{R(c,x,y+4,19,7,INK);R(c,x,y+8,6,6,INK);R(c,x+13,y+8,6,6,INK);R(c,x+1,y+5,17,4,'#574a4e');R(c,x+1,y+5,17,1,'#d8ccd0');R(c,x+1,y+9,4,4,'#362c2e');R(c,x+14,y+9,4,4,'#362c2e');R(c,x+5,y+13,9,7,INK);R(c,x+6,y+13,7,6,'#dba23a');R(c,x+8,y+15,3,2,INK);};

 /* every line they can say, for the voice builder (tools/minigame-lines.js) */
 g.allLines=function(){
  const o=[],n=(v,s)=>o.push([v,s]);PL.forEach(p=>{n(p.v,p.hi);n(p.v,SORRY);n(D,p.is);n(D,p.o);});CALLS.forEach(c=>n(c.v,c.s));
  MSG.forEach(m=>{n(m.v,m.s);m.at.forEach(a=>n(m.v,when(a)));if(m.fix)n(m.v,m.fix[3]);[].concat(m.at.map((a,i)=>this.asMsg(m,i)),m.fix?[this.asMsg(m,0,true)]:[]).forEach(q=>q.cards.forEach(a=>{const b=q.a;if(a===b)return;if(a[0]!==b[0])n(D,saysDay(a[0]));else if((a[3]||'')===(b[3]||''))n(D,says(a));}));});
  Object.values(SAY).concat(GOSSIP).forEach(s=>n(D,s));const seen={};return o.filter(x=>{const k=x.join('|');return seen[k]?false:(seen[k]=true);});};
 return g;
});
})();
