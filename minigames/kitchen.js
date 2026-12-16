/* EnglishTown mini-game: Kitchen Catch (shop). Food falls; she catches only the word that was called. Needs minigames.js loaded first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.register)return;
const {W,H,K,R,txt,wtxt,txtW,spr,frame,glow,rnd,pick,shuffle,drawIcon,iconCanvas,person,hopY,heart,speaker,keycap,Sound,PAL,CUST,NS,GF,bubble,moveToward,Px}=MiniGames.lib;
/* ================= Kitchen Catch ================= */
let kitImg=null;
function kitchenPic(){if(!kitImg){kitImg=new Image();kitImg.onerror=()=>{kitImg.bad=1;};kitImg.src='assets/world/kitchen-room.png';}return kitImg.complete&&kitImg.naturalWidth&&!kitImg.bad?kitImg:null;}
MiniGames.register('kitchen',function(){
 const g={cfg:{warm:2,rush:8},minWords:3,maxWords:6,title:'KITCHEN CATCH',accepts:MiniGames.lib.isSolid};
 const TRAY=142,IS=2;
 /* the host and the title card: Ben at the café, Mrs Lee at the bakery, Uncle Bo at the noodle shop */
 const HOSTS={ben:{art:'barista',face:'assets/characters/spring-barista.png',host:'Ben'},mrslee:{host:'Mrs Lee'},unclebo:{host:'Uncle Bo'}};
 g.init=function(rt){this.rt=rt;kitchenPic();
  this.card=Object.assign({goal:'Catch only the food you hear.',zh:'只接住你听到的食物。'},HOSTS[rt.ctx&&rt.ctx.voice]||HOSTS.ben);
  /* the host behind the pass, drawn from their own walking picture (Ben, Mrs Lee, Uncle Bo), as in town */
  this.chefPal=Object.assign({},PAL.chef,{sheet:{mrslee:'grandma',unclebo:'waiter'}[rt.ctx&&rt.ctx.voice]||'barista'});this.p={x:160,hop:0,step:0,face:1};this.items=[];this.wave=null;this.wait=0.5;this.spawnT=0;this.sinceTarget=0;this.chefHop=0;this.stack=[];};
 g.drawHelp=function(c,t){const ws=this.rt.words;drawIcon(c,ws[0],110,64,2);drawIcon(c,ws[1]||ws[0],150,70,1);txt(c,'↓',122,92,K);
  frame(c,104,98,26,4,'#c0c4cc');keycap(c,170,84,'A',false,false,t);keycap(c,188,84,'D',false,false,t);};
 g.begin=function(){this.wait=0.3;};
 g.onHear=function(){if(this.wave)this.rt.say(this.wave.word,this.rt.dir.slow);};
 g.update=function(dt){
  const rt=this.rt,p=this.p,sp=rt.speed();
  if(p.hop>0)p.hop-=dt;if(this.chefHop>0)this.chefHop-=dt;
  if(!this.wave){this.wait-=dt;if(this.wait<=0){const t=rt.nextTurn();if(t){this.wave={word:t.word,need:t.special||(t.phase==='rush'&&rt.progress()>0.5)?3:2,got:0,drops:0,picT:t.pic?2.2:0};this.stack=[];this.spawnT=0.4;this.sinceTarget=0;this.chefHop=0.3;rt.say(t.word,t.slow||rt.dir.slow);if(t.special){this.bfT=0;rt.caption('♥',1.5);}}}}
  const wv=this.wave;
  if(wv){if(wv.picT>0)wv.picT-=dt;
   this.spawnT-=dt*sp;
   if(this.spawnT<=0){this.spawnT=1.0;const others=rt.words.filter(w=>w.id!==wv.word.id);
    const tFalling=this.items.some(it=>it.state==='fall'&&it.w.id===wv.word.id); /* one called food at a time, so a drop is always catchable */
    const isT=!tFalling&&(this.sinceTarget>=2||Math.random()<0.45-0.15*rt.progress()||!others.length);const w=isT?wv.word:pick(others);this.sinceTarget=isT?0:this.sinceTarget+1;
    const vy=rnd(30,38),reach=Math.max(70,0.7*120*(TRAY-24-44)/(vy*sp)); /* the called food always lands within her reach */
    let x;let tries=0;do{x=rnd(8,288);tries++;}while(tries<40&&(this.items.some(it=>it.y<100&&Math.abs(it.x-x)<34)||(isT&&(Math.abs(x+12-p.x)<50||Math.abs(x+12-p.x)>reach)))); /* the called food never drops where she already stands */
    this.items.push({w,x,y:44,vy,vx:0,state:'fall'});}}
  for(const it of this.items){
   if(it.state==='fall'){it.y+=it.vy*sp*dt;
    const isT=wv&&it.w.id===wv.word.id;
    if(wv&&it.y+24>=TRAY-2&&it.y+24<=TRAY+10&&Math.abs(it.x+12-p.x)<(isT?18:13)){
     if(it.w.id===wv.word.id){it.state='gone';wv.got++;this.stack.push(it.w);p.hop=0.3;rt.fxRight(p.x,TRAY-10,wv.got>=wv.need&&!rt.turn.missed?1+(rt.turn.special?1:0):0);
      if(wv.got>=wv.need){if(rt.turn.special)rt.fxHearts(p.x,TRAY-20);rt.endTurn();this.chefHop=0.3;for(const o of this.items)if(o.state==='fall'){o.state='gone';rt.parts.push(new Px(o.x+12,o.y+12,0,-20,0.2,'#d9d4c7'));}this.wave=null;this.wait=0.65;}}
     else{it.state='bounce';it.vy=-120;it.vx=(it.x+12<p.x?-1:1)*80;Sound.boing();rt.fxWrong(it.x+12,TRAY-8);rt.markMiss();wv.picT=1.6;}}
    if(it.y>H){it.state='gone';
     /* the called food hit the floor: that costs the coin and a heart, and shows the picture */
     if(isT&&!rt.turn.demo){wv.drops++;Sound.wrong();rt.shake(0.15);if(wv.drops===1){rt.markMiss();wv.picT=1.6;}}}}
   else if(it.state==='bounce'){it.x+=it.vx*dt;it.y+=it.vy*dt;it.vy+=320*dt;if(it.y>H||it.x<-20||it.x>W+20)it.state='gone';}}
  this.items=this.items.filter(it=>it.state!=='gone');
  // move
  let dx=0;
  if(rt.isAuto()){if(wv){let tgt=null;const wantWrong=rt.auto&&rt.err&&!rt.turn.missed&&(this.autoWrong===undefined?(this.autoWrong=Math.random()<rt.err):this.autoWrong);
    for(const it of this.items)if(it.state==='fall'&&(wantWrong?it.w.id!==wv.word.id:it.w.id===wv.word.id)&&it.y<TRAY)if(!tgt||it.y>tgt.y)tgt=it;
    if(tgt){const d=tgt.x+12-p.x;if(Math.abs(d)>2)dx=Math.sign(d);
     /* a careful player waits for a wrong food to pass rather than walking into it */
     if(!wantWrong)for(const it of this.items)if(it.state==='fall'&&it.w.id!==wv.word.id&&it.y+24>=TRAY-14&&it.y+24<=TRAY+10){const nx=p.x+dx*6;if(Math.abs(it.x+12-nx)<16){dx=Math.abs(it.x+12-p.x)<15?Math.sign(p.x-(it.x+12))||1:0;break;}}}}
   if(!wv)this.autoWrong=undefined;}
  else dx=(rt.held('right')?1:0)-(rt.held('left')?1:0);
  const speed=(rt.turn&&rt.turn.demo?80:120);p.x=Math.max(14,Math.min(306,p.x+dx*speed*dt));if(dx){p.face=dx;p.step+=dt*8;}
 };
 g.draw=function(c,t){
  const rt=this.rt,p=this.p,wv=this.wave,turn=rt.turn;
  const pic=kitchenPic();
  if(pic){/* Francis's painted kitchen (Daniel 16 Dec): window, shelves, copper pans, green tiles, the worktop */
   c.imageSmoothingEnabled=false;c.drawImage(pic,0,0,W,H);
   const ch=hopY(this.chefHop),cp=this.chefPal||PAL.chef;person(c,160,58,cp,ch,false,true);if(!MiniGames.lib.walkSheet(cp)){R(c,153,20-ch,14,9,'#f7f7f5');R(c,152,28-ch,16,2,K);}
   if(turn&&turn.special)person(c,190,58,PAL.bf,0,false,true);}
  else{
  /* kitchen wall: white tiles, a stove with pots, pans on hooks, heat lamps over the pass */
  R(c,0,0,W,48,'#e9eef0');for(let y=7;y<48;y+=6)R(c,0,y,W,1,'#c9d2d6');for(let y=7;y<48;y+=6)for(let x=((y/6)%2)*6;x<W;x+=12)R(c,x,y,1,6,'#c9d2d6');
  for(let x=0;x<W;x+=20)R(c,x,0,10,6,'#e03a2a');R(c,0,6,W,1,K);
  R(c,6,26,56,20,K);R(c,7,27,54,18,'#9aa3ad');R(c,7,27,54,3,'#c0c6cc');for(const kx of[14,30,46])R(c,kx,38,4,4,'#3a3f4a');
  for(const [px,col] of [[12,'#5a606c'],[36,'#b5562e']]){R(c,px,18,18,9,K);R(c,px+1,19,16,7,col);R(c,px-2,20,3,2,K);R(c,px+17,20,3,2,K);
   const st=((t*1.2)+px/40)%1;c.globalAlpha=0.6*(1-st);R(c,px+6,15-Math.round(st*10),2,2,'#ffffff');R(c,px+10,13-Math.round(st*9),2,2,'#ffffff');c.globalAlpha=1;}
  R(c,66,10,30,1,'#555');for(const [hx,r] of [[70,5],[82,4],[92,3]]){R(c,hx,10,1,4,'#555');R(c,hx-r,14,r*2+1,r*2,K);R(c,hx-r+1,15,r*2-1,r*2-2,'#3a3f4a');}
  for(const lx of [122,174]){R(c,lx,0,1,4,K);R(c,lx-4,4,9,3,'#d2483c');c.globalAlpha=0.12;R(c,lx-6,7,13,38,'#ffb36b');c.globalAlpha=1;}
  for(let y=56;y<H;y+=10)for(let x=0;x<W;x+=10)R(c,x,y,10,10,((x/10|0)+((y-56)/10|0))%2?'#f4ecd8':'#d9cbb0');
  frame(c,100,4,96,42,'#1e1e1e');R(c,101,5,94,40,'#3a3f4a');
  const ch=hopY(this.chefHop);person(c,130,46,PAL.chef,ch,false,true);R(c,123,8-ch,14,9,'#f7f7f5');R(c,122,16-ch,16,2,K);
  if(turn&&turn.special)person(c,166,46,PAL.bf,0,false,true);
  R(c,0,46,W,8,K);R(c,0,47,W,6,'#c0c4cc');}
  if(wv&&turn)bubble(c,rt,202,10,Object.assign({},turn,{pic:turn.pic||wv.picT>0}),true);
  for(const it of this.items)drawIcon(c,it.w,it.x,it.y,IS);
  // her with the tray
  const hy=hopY(p.hop);person(c,p.x,177,PAL.me,hy+(Math.floor(p.step)%2),p.face<0,true);
  R(c,p.x-20,TRAY-hy,40,4,K);R(c,p.x-19,TRAY+1-hy,38,2,'#c0c4cc');R(c,p.x-9,TRAY+4-hy,2,6,K);R(c,p.x+7,TRAY+4-hy,2,6,K);
  this.stack.slice(-3).forEach((w,i)=>drawIcon(c,w,p.x-18+i*12,TRAY-12-hy,1));
  if(wv){for(let i=0;i<wv.need;i++){const x=276+i*10;R(c,x,166,8,8,K);R(c,x+1,167,6,6,i<wv.got?'#ffd43b':'#c9c4b6');}}
 };
 return g;
});

})();
