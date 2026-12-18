/* EnglishTown: the New Year in Market Lane, by day number (build list B9; plans/story.md, days 6, 17 to 22, 28, 29).
   Owner: "Break February into build tasks". Settings: festival in game/levels/02-february.js, read from DATA.LEVEL.festival
   while that month is live: {lanterns, market, eve, day, place}.
     from lanterns (day 6)  strings of red lanterns over the lanes (Market Lane, Tea Restaurant Row, Bargain Street,
                            Home Lane); at night each one glows
     from market (day 17)   the New Year market on Tea Restaurant Row: four little stalls in the gaps between the shops
                            (red packets, oranges, peach blossom, couplets), with a bell now and then. They block their tiles.
     eve (day 28) evening   firecrackers in the distance
     day (day 29)           New Year's day: big lanterns at Temple Court, red firecracker paper on the court and the lanes,
                            firecrackers now and then, the market still open. Gone again on day 30 except the lanterns.
   Drawn by code in the town's pixel look; nothing moves under reduced motion or ?test=1, and no sound in ?test=1.
   How: wraps World.draw (js/core/world.js) to add its drawing to o.under (sorted with people) and o.over (overhead).
   Plain script, window.Festival. Needs world.js, view.js; reads ET, Town, Light, Alive when they are there. */
(function(){
'use strict';
if(!window.World||!World.draw||!window.View)return;
const T=16,K='#2b1a1a',RED='#ce2e32',DARK='#8e1c22',GOLD='#f1d413',PLACE='market-lane';
const S=()=>window.ET&&ET.S?ET.S():null;
const still=!!window.TEST||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
const Festival={};window.Festival=Festival;
function F(){const L=window.DATA&&DATA.LEVEL;const f=L&&L.festival;return f&&typeof f==='object'?f:null}
function here(){return window.Town&&Town.place===PLACE}
// What is on today: lanterns, market, eve, newyear
Festival.today=function(){const f=F(),s=S();if(!f||!s)return{};const d=s.day|0;
 return {lanterns:d>=(+f.lanterns||6),market:d>=(+f.market||17)&&d<=(+f.day||29),eve:d===(+f.eve||28)&&(s.phase==='nap'||s.phase==='asleep'),newyear:d===(+f.day||29)}};

/* ---------- where things go (tiles) ---------- */
// lantern strings: [from x, to x, the lane's top row]; hung over the lane
const STRINGS=[[2,62,26],[19,63,9],[42,78,34],[18,37,38]];
// the New Year market's stalls on Tea Restaurant Row: top-left tile, 2 wide, 1 deep
const STALLS=[{x:32,y:8,goods:'packets'},{x:48,y:8,goods:'oranges'},{x:57,y:8,goods:'blossom'},{x:60,y:8,goods:'couplets'}];
// big lanterns either side of the temple door on New Year's day, and where the red paper lies
const BIG=[[67,8],[73,8]];
const COURT=[64,78,12];// one more string across the court on New Year's day
const PAPER=[[64,1,15,13],[1,26,63,3],[18,9,46,2]];

/* ---------- blocking the stalls' tiles while the market is on ---------- */
let blocked=false;
function block(on){const OS=window.Town&&Town.solid;if(!OS)return;
 if(on&&!(blocked&&OS.has(STALLS[0].x+','+STALLS[0].y))){STALLS.forEach(s=>{OS.add(s.x+','+s.y);OS.add((s.x+1)+','+s.y)});blocked=true}
 else if(!on&&blocked){STALLS.forEach(s=>{OS.delete(s.x+','+s.y);OS.delete((s.x+1)+','+s.y)});blocked=false}}

/* ---------- drawing (map units; View.world puts 1 unit on 2 screen pixels) ---------- */
const R=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)};
function lantern(c,x,y,big){const w=big?9:5,h=big?11:6;R(c,x-(w>>1),y,w,1,GOLD);R(c,x-(w>>1)-1,y+1,w+2,h,K);R(c,x-(w>>1),y+1,w,h,RED);
 R(c,x-(w>>1)+1,y+2,1,h-2,'#e8606a');R(c,x-(w>>1),y+1+h,w,1,GOLD);R(c,x,y+2+h,1,big?4:2,GOLD)}
function strings(c,t,glow,ny){(ny?STRINGS.concat([COURT]):STRINGS).forEach(([x1,x2,row],si)=>{const y0=row*T-36,L=(x2-x1)*T;
 for(let u=0;u<=L;u+=2){const k=(u%96)/96,sag=Math.round(Math.sin(k*Math.PI)*5);R(c,x1*T+u,y0+sag,2,1,'#5a3a2a')}
 for(let u=12;u<L;u+=24){const k=(u%96)/96,sag=Math.round(Math.sin(k*Math.PI)*5),sw=still?0:Math.round(Math.sin(t*1.6+u*.07+si));
  const x=x1*T+u+sw,y=y0+sag+1;if(glow)halo(c,x,y+4,9);else lantern(c,x,y)}})}
function halo(c,x,y,r){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.22;c.fillStyle='#ff9a3c';c.beginPath();c.arc(x,y,r,0,7);c.fill();
 c.globalAlpha=.3;c.beginPath();c.arc(x,y,r*.5,0,7);c.fill();c.restore()}
function stall(c,s,t){const x=s.x*T,y=(s.y+1)*T;// feet line
 R(c,x+2,y-4,28,4,'rgba(28,18,40,.2)');
 R(c,x+2,y-14,2,12,'#6b4a2a');R(c,x+28,y-14,2,12,'#6b4a2a');// legs
 R(c,x+1,y-16,30,3,K);R(c,x+2,y-15,28,1,'#e8c48a');R(c,x+2,y-14,28,5,RED);R(c,x+2,y-10,28,1,DARK);// table and red cloth
 R(c,x+4,y-32,2,16,'#6b4a2a');R(c,x+26,y-32,2,16,'#6b4a2a');// awning posts
 for(let i=0;i<7;i++)R(c,x+i*4+2,y-36,4,5,i%2?GOLD:RED);R(c,x+1,y-37,30,1,K);// awning
 const g=s.goods;
 if(g==='packets'){for(let i=0;i<6;i++){R(c,x+4+i*4,y-20,3,4,RED);R(c,x+5+i*4,y-19,1,1,GOLD)}}
 else if(g==='oranges'){for(let i=0;i<5;i++){R(c,x+5+i*5,y-19,4,3,'#f28c28');R(c,x+6+i*5,y-20,2,1,'#f6b04a')}for(let i=0;i<3;i++)R(c,x+8+i*5,y-22,4,3,'#f28c28')}
 else if(g==='blossom'){R(c,x+14,y-30,2,14,'#5a3a2a');for(const[dx,dy]of[[-6,-28],[4,-30],[-3,-24],[6,-24],[0,-33],[9,-27],[-8,-22]]){R(c,x+15+dx,y+dy,3,3,'#f4a6c0');R(c,x+16+dx,y+dy+1,1,1,'#fff0f5')}}
 else{for(let i=0;i<2;i++){R(c,x+6+i*16,y-30,4,14,RED);R(c,x+7+i*16,y-28,2,1,GOLD);R(c,x+7+i*16,y-25,2,1,GOLD);R(c,x+7+i*16,y-22,2,1,GOLD)}
  R(c,x+12,y-21,8,5,RED);R(c,x+14,y-20,4,3,GOLD)}
 if(!still&&Math.sin(t*.7+s.x)>.96)R(c,x+15,y-40,2,2,'#fff8d8')}// a glint
function paper(c,t){PAPER.forEach(([ax,ay,w,h],k)=>{for(let i=0;i<w*h/3;i++){const a=(i*9301+k*49297)%233280,px=ax*T+(a%(w*T)),py=ay*T+((a*7)%(h*T));
 R(c,px,py,2,1,i%5?RED:GOLD)}})}

/* ---------- sound: a bell at the market, firecrackers at New Year ---------- */
let nextSnd=0;
function sound(on){if(window.TEST||!window.Alive||!Alive.sfx)return;const now=performance.now()/1000;if(now<nextSnd)return;
 if(on.newyear||on.eve){nextSnd=now+9+Math.random()*8;for(let i=0;i<7;i++)setTimeout(()=>{try{Alive.sfx('pop')}catch(e){}},i*(60+Math.random()*70))}
 else if(on.market){nextSnd=now+22+Math.random()*14;try{Alive.sfx('bell')}catch(e){}}
 else nextSnd=now+5}

/* ---------- into the frame ---------- */
const base=World.draw;
World.draw=function(c,o){
 if(!o||o.scene!=='out'||!here()){block(false);return base.call(this,c,o)}
 const on=Festival.today();block(!!on.market);
 if(!on.lanterns&&!on.market&&!on.newyear)return base.call(this,c,o);
 const t=o.t||performance.now()/1000,u=o.under,v=o.over;
 sound(on);
 const o2=Object.assign({},o,{
  under:cc=>{if(u)u(cc);
   if(on.newyear)View.queue(1,c3=>{View.world(c3);paper(c3,t)});
   if(on.market)STALLS.forEach(s=>View.queue((s.y+1)*T+1,c3=>{View.world(c3);stall(c3,s,t)}));
   if(on.newyear)BIG.forEach(([bx,by])=>View.queue((by+1)*T,c3=>{View.world(c3);R(c3,bx*T+7,by*T-24,2,24+T,'#5a3a2a');lantern(c3,bx*T+8,by*T-22,true)}));
   View.world(cc)},
  over:cc=>{if(v)v(cc);View.world(cc);if(on.lanterns){strings(cc,t,false,on.newyear);if(window.Light&&Light.dark&&Light.dark('out'))strings(cc,t,true,on.newyear)}
   if(on.newyear&&window.Light&&Light.dark&&Light.dark('out'))BIG.forEach(([bx,by])=>halo(cc,bx*T+8,by*T-15,16))}});
 return base.call(this,c,o2)};
})();
