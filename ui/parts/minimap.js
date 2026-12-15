/* EnglishTown: the round minimap at the bottom right, and the full town map it opens.
   Drawn by the game from the street data (js/core/town.js): nearby streets and buildings, a white
   arrow for her, a gold dot for where to go today (on the rim when it is off the circle).
   M or a click on the circle opens the full town map with the way marked. Hidden indoors, while a
   screen is open, and while #stage has the class et-panel-open.
   Plain script, registers window.Minimap. Needs town.js, view.js; reads window.ET (main.js). */
(function(){
'use strict';
const Minimap={};window.Minimap=Minimap;
const SZ=96,PX=3;// 96x96 canvas pixels, 3 px per tile
const COL={W:'#2f6cb8',p:'#b08a62','=':'#55555c',g:'#6aa84f','.':'#d8d0c2'};
let cv=null,c=null,base=null,last=0;
function ET(){return window.ET}
function target(){const e=ET();if(!e)return null;const q=e.quest();if(!q||!q.target)return null;const b=Town.B.find(b=>b.id===q.target);
 if(b)return[b.dx+.5,b.dy+.3];if(q.target==='bus')return[Town.DRIVER.tx+.5,Town.DRIVER.ty+.5];return null}
// The whole town at 3 px per tile, drawn once.
function townPic(px){const m=document.createElement('canvas');m.width=40*px;m.height=22*px;const x=m.getContext('2d');
 for(let ty=0;ty<22;ty++)for(let tx=0;tx<40;tx++){x.fillStyle=COL[Town.tile(tx,ty)]||'#d8d0c2';x.fillRect(tx*px,ty*px,px,px)}
 Town.B.forEach(b=>{x.fillStyle='#2a1a12';x.fillRect(b.x*px-1,b.y*px-1,b.w*px+2,b.h*px+2);x.fillStyle=b.band;x.fillRect(b.x*px,b.y*px,b.w*px,b.h*px);x.fillStyle=b.wall;x.fillRect(b.x*px+1,b.y*px+Math.ceil(b.h*px*.45),b.w*px-2,Math.floor(b.h*px*.55)-1)});
 (Town.things||[]).forEach(t=>{if(t.p==='tree'||t.p==='bush'){x.fillStyle='#2e6b45';x.fillRect(t.x*px,t.y*px,px,px)}});return m}
function make(){const st=document.getElementById('stage');if(!st||cv)return;cv=document.createElement('canvas');cv.className='minimap';cv.width=SZ;cv.height=SZ;cv.title='Map (M)';cv.setAttribute('aria-label','Map');
 c=cv.getContext('2d');c.imageSmoothingEnabled=false;st.appendChild(cv);
 const k=document.createElement('span');k.className='minimap-key';if(window.UIKit&&UIKit.key)k.appendChild(UIKit.key('M'));else k.textContent='M';st.appendChild(k);Minimap.keyEl=k;
 cv.addEventListener('click',e=>{e.stopPropagation();Minimap.open()})}
function visible(){const e=ET(),st=document.getElementById('stage');return!!(e&&e.G.scene==='out'&&!(window.UI&&UI.isOpen)&&!(st&&st.classList.contains('et-panel-open')))}
function draw(){const e=ET();if(!e||!c)return;if(!base)base=townPic(PX);const P=e.P,tx=P.x/16,ty=P.y/16,t=performance.now()/1000;
 // the canvas has as many pixels as the screen shows, so the circle and arrow stay sharp at any window size
 const rr=cv.getBoundingClientRect(),dev=Math.max(SZ,Math.round((rr.width||SZ)*(window.devicePixelRatio||1)));if(cv.width!==dev){cv.width=dev;cv.height=dev}const k=dev/SZ;
 c.setTransform(k,0,0,k,0,0);c.imageSmoothingEnabled=false;c.clearRect(0,0,SZ,SZ);c.save();c.beginPath();c.arc(SZ/2,SZ/2,SZ/2-3,0,Math.PI*2);c.clip();c.fillStyle='#1e3a5c';c.fillRect(0,0,SZ,SZ);
 c.drawImage(base,Math.round(SZ/2-tx*PX),Math.round(SZ/2-ty*PX));c.restore();
 // where to go: gold dot, kept on the rim when it is far away
 const g=target();if(g){let dx=(g[0]-tx)*PX,dy=(g[1]-ty)*PX;const d=Math.hypot(dx,dy),R=SZ/2-9;if(d>R){dx=dx/d*R;dy=dy/d*R}const pul=Math.floor(t*3)%2;
  c.fillStyle='#2a1a12';c.fillRect(SZ/2+dx-4,SZ/2+dy-4,8,8);c.fillStyle=pul?'#ffe680':'#f2b632';c.fillRect(SZ/2+dx-3,SZ/2+dy-3,6,6);c.fillStyle='#2a1a12';c.fillRect(SZ/2+dx-5,SZ/2+dy-2,1,4);c.fillRect(SZ/2+dx+4,SZ/2+dy-2,1,4);c.fillRect(SZ/2+dx-2,SZ/2+dy-5,4,1);c.fillRect(SZ/2+dx-2,SZ/2+dy+4,4,1)}
 // her: a white arrow pointing the way she faces
 const ang={down:Math.PI,up:0,left:-Math.PI/2,right:Math.PI/2}[P.dir||'down'];c.save();c.translate(SZ/2,SZ/2);c.rotate(ang);
 c.fillStyle='#2a1a12';c.beginPath();c.moveTo(0,-7);c.lineTo(6,6);c.lineTo(0,3);c.lineTo(-6,6);c.closePath();c.fill();c.fillStyle='#ffffff';c.beginPath();c.moveTo(0,-5);c.lineTo(4,4);c.lineTo(0,2);c.lineTo(-4,4);c.closePath();c.fill();c.restore();
 // rim
 c.lineWidth=3;c.strokeStyle='#2a1a12';c.beginPath();c.arc(SZ/2,SZ/2,SZ/2-2,0,Math.PI*2);c.stroke();c.lineWidth=2;c.strokeStyle='#f2b632';c.beginPath();c.arc(SZ/2,SZ/2,SZ/2-4.5,0,Math.PI*2);c.stroke()}
function loop(t){requestAnimationFrame(loop);if(!cv)make();if(!cv)return;const on=visible();cv.style.display=on?'block':'none';if(Minimap.keyEl)Minimap.keyEl.style.display=on?'':'none';if(!on||t-last<80)return;last=t;try{draw()}catch(e){}}
requestAnimationFrame(loop);

/* ---------- the full town map ---------- */
// Shortest walk from her to the door, over tiles she can walk on (for the marked way).
function path(from,to){const key=(x,y)=>x+','+y,seen=new Map([[key(from[0],from[1]),null]]),q=[from];
 while(q.length){const[x,y]=q.shift();if(x===to[0]&&y===to[1])break;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,k=key(nx,ny);if(seen.has(k))continue;if(Town.blocked(nx,ny)&&!(nx===to[0]&&ny===to[1]))continue;seen.set(k,[x,y]);q.push([nx,ny])}}
 const out=[];let cur=[to[0],to[1]];if(!seen.has(key(cur[0],cur[1])))return out;while(cur){out.push(cur);cur=seen.get(key(cur[0],cur[1]))}return out.reverse()}
// Opens the town map. Resolves 'months' when she asks for the twelve-month map, otherwise nothing.
Minimap.open=function(){const e=ET();if(!e||e.G.busy||(window.UI&&UI.isOpen))return;return e.run(()=>Minimap.show().then(r=>r==='months'&&e.showMap?e.showMap():null))};
/* The full town map: a drawn plan of the town on a crisp canvas (View.crisp), 10 plan pixels per tile.
   Everything comes from js/core/town.js (tiles, buildings, trees), so new districts show up by adding
   them there; the plan grows with the town (Town.W, Town.H when they exist, else 40 by 22). */
const MPX=10,INK='#2a1a12';
function mapPlan(){const TW=Town.W||40,TH=Town.H||22,m=document.createElement('canvas');m.width=TW*MPX;m.height=TH*MPX;const x=m.getContext('2d');
 const R=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h)};
 for(let ty=0;ty<TH;ty++)for(let tx=0;tx<TW;tx++){const k=Town.tile(tx,ty),X=tx*MPX,Y=ty*MPX;
  if(k==='W'){R(X,Y,MPX,MPX,'#3f7cc4');if((tx*7+ty*3)%5===0)R(X+2,Y+4,5,1,'#7fb0e6')}
  else if(k==='='){R(X,Y,MPX,MPX,'#5d5d66');const up=Town.tile(tx,ty-1),dn=Town.tile(tx,ty+1);if(up!=='='&&tx%2===0)R(X+1,Y+MPX-1,6,1,'#e8e2d0');if(dn==='='&&up==='='&&ty%2===0&&Town.tile(tx-1,ty)!=='=')R(X+4,Y+1,1,6,'#e8e2d0')}
  else if(k==='g'){R(X,Y,MPX,MPX,'#74b257');if((tx*5+ty*11)%7===0)R(X+3,Y+3,2,1,'#5d9a45')}
  else if(k==='p'){R(X,Y,MPX,MPX,'#b58f64');R(X,Y+MPX-1,MPX,1,'#a07a52')}
  else{R(X,Y,MPX,MPX,'#e3dccd');R(X+MPX-1,Y,1,MPX,'#d4ccba');R(X,Y+MPX-1,MPX,1,'#d4ccba')}}
 (Town.things||[]).forEach(t=>{if(t.p==='tree'||t.p==='bush'){const X=Math.round((t.x+.5)*MPX),Y=Math.round((t.y+.5)*MPX),r=t.p==='tree'?4:3;
  R(X-r+1,Y-r+2,2*r,2*r,'rgba(20,40,20,.25)');R(X-r,Y-r+1,2*r,2*r-2,'#2e6b45');R(X-r+1,Y-r,2*r-2,2*r,'#2e6b45');R(X-r+1,Y-r+1,r,r-1,'#4f9a5a')}});
 Town.B.forEach(b=>{const X=b.x*MPX,Y=b.y*MPX,W=b.w*MPX,H=b.h*MPX;
  R(X+3,Y+3,W,H,'rgba(28,18,40,.3)');R(X-1,Y-1,W+2,H+2,INK);R(X,Y,W,H,b.roof||b.band);
  for(let yy=Y+3;yy<Y+H-2;yy+=4)R(X+2,yy,W-4,1,'rgba(0,0,0,.12)');R(X,Y,W,2,'rgba(255,255,255,.22)');
  const dx=(b.dx!=null?b.dx:b.x+b.w/2)*MPX;R(dx+1,Y+H-1,MPX-2,4,INK);R(dx+2,Y+H,MPX-4,3,b.band)});
 return m}
Minimap.show=function(){return new Promise(done=>{const e=ET(),UI=window.UI;UI.open(true);document.getElementById('box').classList.add('townmap');UI.head('Town map');
 const TW=Town.W||40,TH=Town.H||22,LW=TW*MPX,LH=TH*MPX;
 const wrap=UI.el('div','','tm-wrap'),m=document.createElement('canvas');m.className='tm';wrap.appendChild(m);const c=View.crisp(m,LW,LH),plan=mapPlan();
 const P=e.P,out=e.G.scene==='out',inside=Town.B.find(b=>b.id===e.G.scene);
 const me=out?[P.x/16,P.y/16]:inside?[inside.dx+.5,inside.dy+1]:[P.x/16,P.y/16],g=target();
 const way=(g&&out)?path([Math.floor(me[0]),Math.floor((P.y-2)/16)],[Math.floor(g[0]),Math.floor(g[1])]):[];
 let raf=0,closed=false;const res=v=>{if(closed)return;closed=true;cancelAnimationFrame(raf);done(v)};
 const frame=()=>{if(closed)return;if(!m.isConnected){res();return}raf=requestAnimationFrame(frame);const t=performance.now()/1000,pul=Math.floor(t*2.5)%2;
  c.fit();c.drawImage(plan,0,0,LW,LH);
  // the way: gold steps
  way.forEach(([tx,ty],i)=>{if(i%2)return;c.fillStyle=INK;c.fillRect(tx*MPX+3,ty*MPX+3,4,4);c.fillStyle='#f2b632';c.fillRect(tx*MPX+4,ty*MPX+4,2,2)});
  // names on cream plates under the roofs
  Town.B.forEach(b=>{const name=UI.nice?UI.nice(b.word||b.name):b.name,cx=(b.x+b.w/2)*MPX,cy=(b.y+b.h*.42)*MPX,w=Math.max(38,Math.ceil(c.textW(name,13))+14);
   const ph=Math.round(c.fontPx(13)/c.d*.62)+6;
   c.fillStyle=INK;c.fillRect(cx-w/2-1,cy-ph/2-1,w+2,ph+2);c.fillStyle='#fbf0d6';c.fillRect(cx-w/2,cy-ph/2,w,ph);c.fillStyle='rgba(0,0,0,.12)';c.fillRect(cx-w/2,cy+ph/2-2,w,2);
   View.label(c,name,cx,cy,13,INK)});
  // where to go: a gold flag that bobs
  if(g){const X=g[0]*MPX,Y=g[1]*MPX-(pul?2:0);c.fillStyle=INK;c.fillRect(X-1,Y-16,3,18);c.fillRect(X+1,Y-17,12,10);c.fillStyle=pul?'#ffe680':'#f2b632';c.fillRect(X+2,Y-16,10,8);c.fillStyle='rgba(28,18,40,.3)';c.fillRect(X-3,Y+2,8,2)}
  // her: a red pin with a white ring
  {const X=me[0]*MPX,Y=me[1]*MPX;c.fillStyle='rgba(28,18,40,.3)';c.fillRect(X-4,Y+1,9,3);c.fillStyle=INK;c.fillRect(X-6,Y-17,13,13);c.fillRect(X-2,Y-5,5,5);c.fillRect(X-1,Y,3,2);
   c.fillStyle='#ce2e32';c.fillRect(X-5,Y-16,11,11);c.fillRect(X-1,Y-5,3,4);c.fillStyle='#ffffff';c.fillRect(X-2,Y-13,5,5);c.fillStyle='#ff7a6e';c.fillRect(X-4,Y-15,3,2)}};
 frame();
 // A key under the map: where she is, and where to go next.
 const key=UI.el('div','','tm-key');const k1=UI.el('span','','tm-me',key);k1.textContent='You';const k2=UI.el('span','','tm-go',key);k2.textContent=g?'Go here':'';if(!g)k2.style.display='none';
 const row=UI.el('div','','row');const mo=UI.el('button','My year','',row);mo.onclick=()=>res('months');const ok=UI.el('button','OK','',row);ok.dataset.go=1;ok.onclick=()=>res();
 UI.onKey=k=>{if(k==='escape'||k==='m'||k==='e'){res();return true}}})};
})();
