/* EnglishTown: the round minimap at the bottom right.
   It shows the same picture as the full town map (ui/parts/townmap.js), drawn at 4 px per tile with pictures
   shrunk 8 times by tools/map_icons.py, cut to a circle around her: a white arrow for her, the soft yellow way,
   and today's stops as numbered badges (the one she is on stays on the rim when it is off the circle).
   M or a click (tap) on the circle opens the full map. Hidden indoors, while a screen is open, and while #stage
   has the class et-panel-open.
   Plain script, registers window.Minimap (open and show call the town map). Needs townmap.js, view.js; reads window.ET. */
(function(){
'use strict';
const Minimap={};window.Minimap=Minimap;
const SZ=96,K=4;// 96x96 picture pixels, 4 px per tile
let cv=null,c=null,last=0,wayKey='',way=[];
const ET=()=>window.ET,TM=()=>window.TownMap;
function make(){const st=document.getElementById('stage');if(!st||cv)return;cv=document.createElement('canvas');cv.className='minimap';cv.width=SZ;cv.height=SZ;cv.title='Map (M)';cv.setAttribute('aria-label','Map');
 c=cv.getContext('2d');c.imageSmoothingEnabled=false;st.appendChild(cv);
 const k=document.createElement('span');k.className='minimap-key';if(window.UIKit&&UIKit.key)k.appendChild(UIKit.key('M'));else k.textContent='M';st.appendChild(k);Minimap.keyEl=k;
 cv.addEventListener('click',e=>{e.stopPropagation();Minimap.open()})}
function visible(){const e=ET(),st=document.getElementById('stage');return!!(e&&e.G.scene==='out'&&!(window.UI&&UI.isOpen)&&!(st&&st.classList.contains('et-panel-open')))}
function draw(){const e=ET(),T=TM();if(!e||!c||!T)return;const P=e.P,tx=P.x/16,ty=P.y/16,t=performance.now()/1000,plan=T.plan(K);
 // a whole number of screen pixels per picture pixel; the browser fits that sharp picture to the circle
 const rr=cv.getBoundingClientRect(),dev=(rr.width||SZ)*(window.devicePixelRatio||1),n=Math.max(1,Math.ceil(dev/SZ-0.02));if(cv.width!==SZ*n){cv.width=SZ*n;cv.height=SZ*n}
 cv.style.imageRendering=Math.abs(dev-SZ*n)<1.5?'pixelated':'auto';
 c.setTransform(n,0,0,n,0,0);c.imageSmoothingEnabled=false;c.clearRect(0,0,SZ,SZ);c.save();c.beginPath();c.arc(SZ/2,SZ/2,SZ/2-3,0,Math.PI*2);c.clip();c.fillStyle=(window.Places&&Places.current()&&Places.current().beyond)||'#3f7cc4';c.fillRect(0,0,SZ,SZ);
 const ox=Math.round(SZ/2-tx*K),oy=Math.round(SZ/2-ty*K);c.drawImage(plan.cv,ox,oy);
 // the way, see-through yellow (worked out again only when she moves to another tile)
 const g=T.goal(),wk=g?(Math.floor(tx)+','+Math.floor((P.y-2)/16)+'>'+g.x+','+g.y):'';if(wk!==wayKey){wayKey=wk;way=g?T.way():[]}
 if(way.length>1){c.globalAlpha=.55;c.fillStyle='#ffd23a';way.forEach(([x,y])=>c.fillRect(ox+x*K,oy+y*K,K,K));c.globalAlpha=1}
 c.restore();
 // today's stops: numbered badges, a tick on done ones (inside the circle only); the one she is on now stays on the rim
 const stops=T.stops?T.stops():[],R=SZ/2-10,pul=Math.floor(t*3)%2,now=stops.find(o=>o.now);
 const spot=T.spread?T.spread(stops,K,14):stops.map(o=>[o.x*K,o.y*K]);
 stops.forEach((o,i)=>{if(o.now)return;const dx=spot[i][0]-tx*K,dy=spot[i][1]-ty*K;if(Math.hypot(dx,dy)>R)return;T.badge(c,SZ/2+dx,SZ/2+dy,1,o.n,o.done?'done':'next')});
 if(now){const i=stops.indexOf(now);let dx=spot[i][0]-tx*K,dy=spot[i][1]-ty*K;const d=Math.hypot(dx,dy);if(d>R){dx=dx/d*R;dy=dy/d*R}T.badge(c,SZ/2+dx,SZ/2+dy-(pul?1:0),1,now.n,'now')}
 // where to go when it is not one of today's stops (home at night, him): gold dot, kept on the rim when it is far away
 else if(g){let dx=(g.x+.5-tx)*K,dy=(g.y+.5-ty)*K;const d=Math.hypot(dx,dy),R2=SZ/2-9;if(d>R2){dx=dx/d*R2;dy=dy/d*R2}const X=Math.round(SZ/2+dx),Y=Math.round(SZ/2+dy);
  if(g.id==='bf'){// him at night: a small red heart (ui/parts/pickup.js)
   const Hh=['0110110','1111111','1111111','0111110','0011100','0001000'];c.fillStyle='#2a1a12';c.fillRect(X-5,Y-4,11,8);c.fillRect(X-3,Y+3,7,2);c.fillRect(X-1,Y+5,3,1);
   Hh.forEach((row,j)=>{for(let i=0;i<7;i++)if(row[i]==='1'){c.fillStyle=pul&&j<2?'#ff7a6e':'#e03a3a';c.fillRect(X-3+i,Y-3+j,1,1)}})}
  else{c.fillStyle='#2a1a12';c.fillRect(X-4,Y-4,8,8);c.fillStyle=pul?'#ffe680':'#f2b632';c.fillRect(X-3,Y-3,6,6)}}
 // her: a white arrow pointing the way she faces
 const ang={down:Math.PI,up:0,left:-Math.PI/2,right:Math.PI/2}[P.dir||'down'];c.save();c.translate(SZ/2,SZ/2);c.rotate(ang);
 c.fillStyle='#2a1a12';c.beginPath();c.moveTo(0,-7);c.lineTo(6,6);c.lineTo(0,3);c.lineTo(-6,6);c.closePath();c.fill();c.fillStyle='#ffffff';c.beginPath();c.moveTo(0,-5);c.lineTo(4,4);c.lineTo(0,2);c.lineTo(-4,4);c.closePath();c.fill();c.restore();
 // rim
 c.lineWidth=3;c.strokeStyle='#2a1a12';c.beginPath();c.arc(SZ/2,SZ/2,SZ/2-2,0,Math.PI*2);c.stroke();c.lineWidth=2;c.strokeStyle='#f2b632';c.beginPath();c.arc(SZ/2,SZ/2,SZ/2-4.5,0,Math.PI*2);c.stroke()}
function loop(t){requestAnimationFrame(loop);if(!cv)make();if(!cv)return;const on=visible();cv.style.display=on?'block':'none';if(Minimap.keyEl)Minimap.keyEl.style.display=on?'':'none';if(!on||t-last<80)return;last=t;try{draw()}catch(e){if(window.View&&View.err)View.err(e)}}
requestAnimationFrame(loop);
// The full map lives in ui/parts/townmap.js; these two names are kept for main.js and older callers.
Minimap.open=function(){return TM()&&TM().open()};
Minimap.show=function(){return TM()&&TM().show()};
})();
