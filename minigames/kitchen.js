/* EnglishTown mini-game: Kitchen Catch (Ben's café kitchen, Mrs Lee's bakery, Uncle Bo's noodle shop).
   The cook behind the pass calls an order ("Two buns, coming up!") and tosses food over the pass, one piece at a time.
   She slides the tray left and right and catches only what was called, as many as were called.
   Catching the wrong food is an English mistake and costs a heart (once per order); a called piece that hits the floor
   is a slip of the hand (time and the coin). The runner's clock ends an order that takes too long.
   On the rulebook (plans/mini-games/minigame-rulebook.md): controls 'slide' (drag on a phone), the runner gives the clock, hearts,
   speed, levels and coins. Levels: 1 the order is written (the flying food is the picture), 4 foods, two of each;
   2 written in the first half of the round, 5 foods, two or three; 3 voice only, 6 foods, and the number is the second
   thing to listen for (two to four). Food comes from the curriculum (takes: food, fruit). Needs minigames.js loaded first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register)return;
const {W,H,K,R,txt,wtxt,txtW,frame,rnd,pick,drawIcon,person,hopY,heart,keycap,Sound,PAL,listenIcon,Px,walkOf}=MiniGames.lib;
let kitImg=null;
function kitchenPic(){if(!kitImg){kitImg=new Image();kitImg.onerror=()=>{kitImg.bad=1;};kitImg.src='assets/world/kitchen-room.png';}return kitImg.complete&&kitImg.naturalWidth&&!kitImg.bad?kitImg:null;}
const NUM=['zero','one','two','three','four'];
/* food that can fly over a pass and land on a tray: no soup, ice cream or a spoon of salt */
const NOT={soup:1,ice:1,icecream:1,salt:1,sugar:1,butter:1,cone:1};
/* food you don't count one by one is counted by the piece or the bowl ("Two pieces of bread", never "two breads") */
const UNIT={bread:['piece of bread','pieces of bread'],toast:['slice of toast','slices of toast'],rice:['bowl of rice','bowls of rice'],noodles:['bowl of noodles','bowls of noodles'],
 cheese:['piece of cheese','pieces of cheese'],chicken:['piece of chicken','pieces of chicken'],meat:['piece of meat','pieces of meat'],fish:['fish','fish']};
const count=(w,n)=>UNIT[w.id]?UNIT[w.id][n===1?0:1]:MiniGames.lib.plural(w,n);
MiniGames.titles.kitchen='Kitchen Catch';
MiniGames.register('kitchen',function(){
 const g={rulebook:true,controls:'slide',clock:[0,15,20,26],cfg:{warm:2,rush:8},minWords:4,maxWords:6,title:'KITCHEN CATCH',hintKey:true};
 const TRAY=142,IS=2,CX=160,CY=40; /* the cook's hands over the pass */
 /* the host, the voice and the title card: Ben at the café, Mrs Lee at the bakery, Uncle Bo at the noodle shop */
 const HOSTS={ben:{art:'barista',face:'assets/characters/spring-barista.png',host:'Ben',sheet:'barista'},mrslee:{host:'Mrs Lee',sheet:'grandma'},unclebo:{host:'Uncle Bo',sheet:'waiter'}};
 g.makeWords=function(list,ctx,opts){
  const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.cfg={warm:2,rush:[0,8,9,10][lv]};
  const who=HOSTS[ctx&&ctx.voice]?ctx.voice:'ben';this.who=who;this.voice=who;
  this.card=Object.assign({goal:'Catch only the food you hear.'},HOSTS[who]);delete this.card.sheet;
  return MiniGames.lib.takeWords(list,ctx,{takes:['food','fruit'],n:lv+3,only:w=>!NOT[w.id]});};
 g.init=function(rt){this.rt=rt;kitchenPic();
  this.chefPal=Object.assign({},PAL.chef,{sheet:HOSTS[this.who].sheet});this.p={x:160,hop:0,step:0,face:1};this.items=[];this.wave=null;this.wait=0.5;this.spawnT=0;this.sinceTarget=0;this.chefHop=0;this.stack=[];};
 g.drawHelp=function(c,t){const ws=this.rt.words;drawIcon(c,ws[0],110,64,2);drawIcon(c,ws[1]||ws[0],150,70,1);txt(c,'↓',122,92,K);
  frame(c,104,98,26,4,'#c0c4cc');keycap(c,170,84,'A',false,false,t);keycap(c,188,84,'D',false,false,t);};
 g.begin=function(){this.wait=0.3;};
 g.line=function(wv){const pl=count(wv.word,wv.need),n=NUM[wv.need]||String(wv.need),N=n.charAt(0).toUpperCase()+n.slice(1);
  return pick([N+' '+pl+', coming up!','Catch '+n+' '+pl+'!',N+' '+pl+' for table four!']);};
 g.onHear=function(){if(this.wave)this.rt.say(this.wave.said,this.rt.dir.slow);};
 g.onHint=function(){const wv=this.wave;if(!wv)return;this.rt.hint();wv.picT=3;};
 g.endWave=function(){const rt=this.rt;for(const o of this.items)if(o.state==='fly'){o.state='gone';rt.parts.push(new Px(o.x+12,o.y+12,0,-20,0.2,'#d9d4c7'));}this.wave=null;this.wait=0.65/Math.max(0.6,rt.speed());};
 /* time up (the runner's clock): the cook shows the picture, and the next order */
 g.onTimeUp=function(turn){const wv=this.wave;if(wv)wv.picT=1.6;this.rt.endTurn(turn);this.endWave();};
 /* a toss: from the cook's hands up over the pass and down onto her side, landing within her reach */
 g.toss=function(w,isT){const rt=this.rt,p=this.p,sp=Math.max(0.6,rt.speed());let x1,tries=0;
  do{x1=rnd(20,300);tries++;}while(tries<40&&(this.items.some(it=>it.state==='fly'&&Math.abs(it.x1-x1)<30)||(isT&&(Math.abs(x1-p.x)<40||Math.abs(x1-p.x)>150))));
  this.items.push({w,x0:CX,x1,x:CX-12,y:CY,u:0,T:2.4/sp,state:'fly'});};
 g.update=function(dt){
  const rt=this.rt,p=this.p,sp=rt.speed();
  if(p.hop>0)p.hop-=dt;if(this.chefHop>0)this.chefHop-=dt;
  if(!this.wave){this.wait-=dt;if(this.wait<=0){const t=rt.nextTurn();if(t){const lv=this.level,need=t.demo?2:lv===1?2:lv===2?2+(Math.random()<0.5?1:0):2+Math.floor(Math.random()*3);
     this.wave={word:t.word,need,got:0,picT:t.demo?2.2:0};this.wave.said=this.line(this.wave);this.stack=[];this.spawnT=0.6;this.sinceTarget=0;this.chefHop=0.3;rt.say(this.wave.said,t.slow||rt.dir.slow);
     if(t.special)rt.caption('♥',1.5);}}}
  const wv=this.wave;
  if(wv){if(wv.picT>0)wv.picT-=dt;
   this.spawnT-=dt*sp;
   if(this.spawnT<=0){this.spawnT=1.0;const others=rt.words.filter(w=>w.id!==wv.word.id);
    const tFlying=this.items.some(it=>it.state==='fly'&&it.w.id===wv.word.id); /* one called food at a time, so every one can be caught */
    const isT=!tFlying&&(this.sinceTarget>=2||Math.random()<0.45||!others.length);this.sinceTarget=isT?0:this.sinceTarget+1;this.chefHop=0.15;
    this.toss(isT?wv.word:pick(others),isT);}}
  for(const it of this.items){
   if(it.state==='fly'){it.u+=dt/it.T;const u=it.u;
    /* up over the pass, then down past the tray line (u = 1 at the tray) */
    it.x=it.x0+(it.x1-it.x0)*Math.min(1,u)-12;it.y=CY+(TRAY-24-CY)*u-40*4*Math.min(1,u)*(1-Math.min(1,u));
    const isT=wv&&it.w.id===wv.word.id;
    if(wv&&u>0.92&&u<1.12&&Math.abs(it.x+12-p.x)<(isT?18:13)){
     if(isT){it.state='gone';wv.got++;this.stack.push(it.w);p.hop=0.3;Sound.pick();
      if(wv.got>=wv.need){rt.fxRight(p.x,TRAY-10);if(rt.turn.special)rt.fxHearts(p.x,TRAY-20);rt.endTurn();this.chefHop=0.3;this.endWave();}}
     else{it.state='bounce';it.vy=-120;it.vx=(it.x+12<p.x?-1:1)*80;Sound.boing();rt.fxWrong(it.x+12,TRAY-8);rt.markMiss();wv.picT=1.6;}}
    if(it.y>H){it.state='gone';
     /* a called piece on the floor: a slip of the hand, never a heart (rulebook 4) */
     if(isT&&!rt.turn.demo){Sound.wrong();rt.shake(0.15);rt.slip();}}}
   else if(it.state==='bounce'){it.x+=it.vx*dt;it.y+=it.vy*dt;it.vy+=320*dt;if(it.y>H||it.x<-20||it.x>W+20)it.state='gone';}}
  this.items=this.items.filter(it=>it.state!=='gone');
  let dx=0;
  if(rt.isAuto()){if(wv){let tgt=null;const wantWrong=rt.auto&&rt.err&&!rt.turn.demo&&!rt.turn.missed&&(wv.autoWrong===undefined?(wv.autoWrong=Math.random()<rt.err):wv.autoWrong);
    for(const it of this.items)if(it.state==='fly'&&(wantWrong?it.w.id!==wv.word.id:it.w.id===wv.word.id)&&it.u<1)if(!tgt||it.u>tgt.u)tgt=it;
    if(tgt){const d=tgt.x1-p.x;if(Math.abs(d)>2)dx=Math.sign(d);
     /* a careful player waits for a wrong food to pass rather than walking into it */
     if(!wantWrong)for(const it of this.items)if(it.state==='fly'&&it.w.id!==wv.word.id&&it.u>0.8&&it.u<1.12){const nx=p.x+dx*6;if(Math.abs(it.x+12-nx)<16){dx=Math.abs(it.x+12-p.x)<15?Math.sign(p.x-(it.x+12))||1:0;break;}}}}}
  else dx=(rt.held('right')?1:0)-(rt.held('left')?1:0);
  const speed=(rt.turn&&rt.turn.demo?80:130);p.x=Math.max(14,Math.min(306,p.x+dx*speed*dt));if(dx){p.face=dx;p.step+=dt*8;}
 };
 g.draw=function(c,t){
  const rt=this.rt,p=this.p,wv=this.wave,turn=rt.turn;
  const pic=kitchenPic();
  if(pic){/* Francis's painted kitchen (Daniel 16 Dec): window, shelves, copper pans, green tiles, the worktop */
   c.imageSmoothingEnabled=false;c.drawImage(pic,0,0,W,H);
   const ch=hopY(this.chefHop),cp=this.chefPal||PAL.chef;person(c,CX,58,cp,ch,false,true);if(!MiniGames.lib.walkSheet(cp)){R(c,CX-7,20-ch,14,9,'#f7f7f5');R(c,CX-8,28-ch,16,2,K);}}
  else{
  /* kitchen wall: white tiles, a stove with pots, the pass */
  R(c,0,0,W,48,'#e9eef0');for(let y=7;y<48;y+=6)R(c,0,y,W,1,'#c9d2d6');for(let y=7;y<48;y+=6)for(let x=((y/6)%2)*6;x<W;x+=12)R(c,x,y,1,6,'#c9d2d6');
  for(let x=0;x<W;x+=20)R(c,x,0,10,6,'#e03a2a');R(c,0,6,W,1,K);
  R(c,6,26,56,20,K);R(c,7,27,54,18,'#9aa3ad');R(c,7,27,54,3,'#c0c6cc');for(const kx of[14,30,46])R(c,kx,38,4,4,'#3a3f4a');
  for(let y=56;y<H;y+=10)for(let x=0;x<W;x+=10)R(c,x,y,10,10,((x/10|0)+((y-56)/10|0))%2?'#f4ecd8':'#d9cbb0');
  const ch=hopY(this.chefHop),cp=this.chefPal||PAL.chef;person(c,CX,46,cp,ch,false,true);if(!MiniGames.lib.walkSheet(cp)){R(c,CX-7,8-ch,14,9,'#f7f7f5');R(c,CX-8,16-ch,16,2,K);}
  R(c,0,46,W,8,K);R(c,0,47,W,6,'#c0c4cc');}
  /* the flying food first, so the order bubble always reads on top of it */
  for(const it of this.items)drawIcon(c,it.w,it.x,it.y,IS);
  /* the order, beside the cook and under the top frame (rulebook 11): written while rt.written says so, the picture only
     in Watch, a hint or after a miss (the flying food is the picture: never like with like) */
  /* the bubble stands LEFT of the cook, its tail pointing at him, and a long call wraps onto two lines: a one-line bubble
     ran across the cook and hid him (Daniel, 18 Dec: "the guy is speaking over it") */
  if(wv&&turn){const showPic=turn.demo||turn.hint||wv.picT>0,showText=rt.written(turn),lab=wv.said,pw=showPic?18:0,maxT=118-pw;
    let lines=[lab];if(showText&&txtW(c,lab,9,true)>maxT){const ws=lab.split(' ');let best=null;for(let i=1;i<ws.length;i++){const a=ws.slice(0,i).join(' '),b=ws.slice(i).join(' '),m=Math.max(txtW(c,a,9,true),txtW(c,b,9,true));if(!best||m<best.m)best={a,b,m};}if(best)lines=[best.a,best.b];}
    const tw=showText?Math.ceil(Math.max(...lines.map(l=>txtW(c,l,9,true))))+12:36,bw=tw+pw,bh=lines.length>1&&showText?30:20,bx=Math.max(6,CX-18-bw),by=lines.length>1&&showText?26:32;
   frame(c,bx,by,bw,bh,'#fff');R(c,bx+bw-1,by+8,4,3,K);R(c,bx+bw-1,by+9,2,1,'#fff');
   if(showPic)drawIcon(c,wv.word,bx+3,by+(bh-14)/2,1.2);
   if(showText)lines.forEach((l,i)=>wtxt(c,l,bx+pw+(bw-pw)/2,by+10+i*10,K,9));else listenIcon(c,bx+pw+8,by+1,rt.speaking>0,rt.t);
   if(turn.special)heart(c,bx+bw-5,by-3);
   const kind=showPic?'pic':showText?'text':'listen';rt.bubbles[kind]=(rt.bubbles[kind]|0)+1;}
  /* her with the tray */
  const hy=hopY(p.hop);person(c,p.x,177,PAL.me,hy,p.face<0,true,walkOf(p));
  R(c,p.x-20,TRAY-hy,40,4,K);R(c,p.x-19,TRAY+1-hy,38,2,'#c0c4cc');R(c,p.x-9,TRAY+4-hy,2,6,K);R(c,p.x+7,TRAY+4-hy,2,6,K);
  this.stack.slice(-4).forEach((w,i)=>drawIcon(c,w,p.x-20+i*10,TRAY-12-hy,1));
  if(wv){for(let i=0;i<wv.need;i++){const x=W-14-(wv.need-i)*10;R(c,x,166,8,8,K);R(c,x+1,167,6,6,i<wv.got?'#ffd43b':'#c9c4b6');}}
 };
 /* every line Uncle Bo can call in January, for the voice builder (tools/minigame-lines.js) */
 g.allLines=function(D){const out=[],ids=['noodles','rice','egg','bread','chicken','fish','meat'];
  /* any January food or fruit she may know: the game fills a short list from what she knows (takeWords) */
  Object.values(D||{}).forEach(w=>{if((w.month||1)===1&&['food','fruit'].includes(w.group)&&!NOT[w.id]&&w.pic!==false&&!ids.includes(w.id))ids.push(w.id);});
  ids.forEach(id=>{const w=D&&D[id];if(!w)return;[1,2,3,4].forEach(n=>{
  const pl=count(w,n),N=NUM[n].charAt(0).toUpperCase()+NUM[n].slice(1);[N+' '+pl+', coming up!','Catch '+NUM[n]+' '+pl+'!',N+' '+pl+' for table four!'].forEach(s=>out.push(['unclebo',s]));});});return out;};
 return g;
});
})();
