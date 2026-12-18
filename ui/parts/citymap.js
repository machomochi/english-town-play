/* EnglishTown: the city page of the map, and the minibus "Where to?" screen (plans/map-plan.md, page 2).
   One drawn picture of the whole harbour city on the game's 640x360 grid: coast, sea, woods, hills and the roads
   between places. Each open place is a small group of its own buildings with its name; places that are not open
   yet sit under a cloud (no padlocks, no "coming soon"). It opens from the place map's City button once a second
   place is open (February), so in January it never shows.
   Where places are: each place file may give city:{x,y} (window.Places[id]); CITY below is the fallback for places
   not built yet. Roads join places named in each other's exits (exit.to), plus the planned roads in ROADS.
   CityMap.whereTo() is the same picture in "Where to?" mode for the minibus driver: places she has been to get a
   bobbing bus sign and can be picked (click, tap or the phone microphone); it resolves the place id, or null.
   Plain script, registers window.CityMap. Needs ui/parts/townmap.js, games.js (UI); reads window.Places, window.ET. */
(function(){
'use strict';
const CM={};window.CityMap=CM;
const TM=()=>window.TownMap,INK='#2a1a12',SH='rgba(36,28,72,';
// Fallback spots on the city picture (640x360) and the month each place opens. far: drawn at the edge, reached by ferry, train or plane.
const CITY={'old-town':{name:'Old Town',x:80,y:292,month:1,until:1,pics:['building-cafe','building-home','building-boutique']},
 market:{name:'Market Lane',x:262,y:296,month:2,pics:['building-tea','building-shop']},
 square:{name:'Central Square',x:300,y:190,month:3,pics:['building-clinic','building-stop']},
 park:{name:'Green Park',x:110,y:140,month:4,pics:['building-stop']},
 mall:{name:'Star Mall',x:470,y:240,month:5,pics:['building-shop','building-boutique']},
 station:{name:'Central Station',x:440,y:92,month:6,pics:['building-clinic']},
 island:{name:'Sunny Island',x:618,y:70,month:7,far:'ferry',pics:[]},
 lake:{name:'Lake City',x:441,y:22,month:8,far:'train',pics:[]},
 fashion:{name:'Fashion Avenue',x:505,y:322,month:10,pics:['building-boutique','building-cafe']}};
const ROADS=[['old-town','market'],['market','square'],['square','park'],['old-town','park'],['square','mall'],['square','station'],['mall','fashion'],['market','fashion']];
const LAND=[[0,52],[60,44],[130,50],[200,38],[280,44],[350,34],[430,42],[500,36],[545,60],[560,110],[580,150],[588,210],[572,260],[596,310],[588,359],[0,359]];
const ISLE=[[600,52],[618,44],[634,50],[639,70],[632,88],[610,92],[598,76]];

/* ---------- the places ---------- */
// Every place with its spot, name and month: the built place files first, the plan's list for the rest.
CM.places=function(){const P=(window.Places&&Places.all)||{},out={};
 Object.keys(CITY).forEach(id=>{out[id]=Object.assign({id},CITY[id])});
 Object.keys(P).forEach(id=>{const q=P[id]||{};if(!q.city)return;const o=out[id]||(out[id]={id,pics:[]}),fr=q.city.x<=1&&q.city.y<=1;o.x=Math.round(fr?q.city.x*640:q.city.x);o.y=Math.round(fr?q.city.y*360:q.city.y);if(q.title)o.name=q.title;if(q.month)o.month=q.month;if(q.until)o.until=q.until;o.road=!!(q.road||q.city.road);o.built=true;o.exits=q.exits||[];o.B=q.B||[]});
 return out};
const month=()=>TM().monthNow();
CM.isOpen=pl=>(pl.month||1)<=month()&&!(pl.until&&month()>pl.until);   // Old Town closes in February (plans/story.md)
// The City button shows once a second place is open.
CM.available=()=>{const all=CM.places();return Object.keys(all).filter(id=>!all[id].road&&!all[id].far&&CM.isOpen(all[id])).length>1};
CM.here=function(){const e=window.ET;return(window.Town&&Town.place)||(e&&e.G&&e.G.place)||'old-town'};

/* ---------- drawing (once per month) ---------- */
function inside(poly,x,y){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const[xi,yi]=poly[i],[xj,yj]=poly[j];if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))c=!c}return c}
// Land is a whole-pixel mask made once; each ring (foam, sand, shore) is the mask grown by a few pixels.
const masks={};
function mask(poly,id){if(masks[id])return masks[id];const m=new Uint8Array(640*360);for(let y=0;y<360;y++)for(let x=0;x<640;x++)if(inside(poly,x+.5,y+.5))m[y*640+x]=1;return masks[id]=m}
function grow(m,g){if(!g)return m;const a=new Uint8Array(m.length),b=new Uint8Array(m.length);
 for(let y=0;y<360;y++)for(let x=0;x<640;x++){let on=0;for(let d=-g;d<=g&&!on;d++){const xx=x+d;if(xx>=0&&xx<640&&m[y*640+xx])on=1}a[y*640+x]=on}
 for(let y=0;y<360;y++)for(let x=0;x<640;x++){let on=0;for(let d=-g;d<=g&&!on;d++){const yy=y+d;if(yy>=0&&yy<360&&a[yy*640+x])on=1}b[y*640+x]=on}return b}
function fillMask(c,m,col){c.fillStyle=col;for(let y=0;y<360;y++){let x0=-1;for(let x=0;x<=640;x++){const on=x<640&&m[y*640+x];if(on&&x0<0)x0=x;if(!on&&x0>=0){c.fillRect(x0,y,x-x0,1);x0=-1}}}}
function fillPoly(c,poly,col,g){fillMask(c,grow(mask(poly,poly===LAND?'land':'isle'),g),col)}
const hash=(x,y,s)=>window.Pix?Pix.hash(x,y,s):Math.abs(Math.sin(x*12.99+y*78.23+s*3.7)*43758.5)%1;
let cache=null;
function paint(){const all=CM.places(),key=month()+'|'+Object.keys(all).map(id=>id+all[id].x+all[id].y).join(',');if(cache&&cache.key===key&&!cache.partial)return cache;
 const cv=document.createElement('canvas');cv.width=640;cv.height=360;const c=cv.getContext('2d'),T=TM();
 // sea
 c.fillStyle='#3f7cc4';c.fillRect(0,0,640,360);for(let i=0;i<900;i++){const x=(hash(i,1,1)*632)|0,y=(hash(i,2,1)*358)|0;c.fillStyle=i%2?'#7fb0e6':'#3468aa';c.fillRect(x,y,5,1)}
 // land with a sand edge and foam
 [LAND,ISLE].forEach(poly=>{fillPoly(c,poly,'#7fb0e6',6);fillPoly(c,poly,'#ecd6a0',3);fillPoly(c,poly,'#d6be86',1);fillPoly(c,poly,'#74b257',0)});
 for(let i=0;i<1600;i++){const x=(hash(i,3,2)*638)|0,y=(hash(i,4,2)*358)|0;if(inside(LAND,x,y)&&inside(LAND,x+2,y)){c.fillStyle='#5d9a45';c.fillRect(x,y,2,1)}}
 // tea hills in three steps
 [['#78583e','#b08c62'],['#8c6a4a','#c4a074'],['#a07c58','#d6b68a']].forEach(([edge,col],i)=>{const cx=219,cy=105+i,rx=43-i*10,ry=27-i*6;T.disc(c,cx,cy+4,rx,ry,edge);T.disc(c,cx,cy,rx,ry,col)});
 // roads between places: the plan's roads and every exit of a built place
 const pairs=ROADS.slice();Object.values(all).forEach(p=>(p.exits||[]).forEach(x=>{if(x.to&&all[x.to])pairs.push([p.id,x.to])}));
 const pt=id=>all[id]&&[all[id].x,all[id].y];
 const road=(a,b,w,col)=>{const A=pt(a),B=pt(b);if(!A||!B||all[a].far||all[b].far)return;c.fillStyle=col;const h=w>>1;
  c.fillRect(Math.min(A[0],B[0])-h,A[1]-h,Math.abs(B[0]-A[0])+w,w);c.fillRect(B[0]-h,Math.min(A[1],B[1])-h,w,Math.abs(B[1]-A[1])+w)};
 pairs.forEach(([a,b])=>road(a,b,8,'#96704a'));pairs.forEach(([a,b])=>road(a,b,6,'#e8d6aa'));
 // railway north from the station, the ferry line to the island
 if(all.station){const x=all.station.x;c.fillStyle='#5a5050';c.fillRect(x-2,40,1,48);c.fillRect(x+2,40,1,48);c.fillStyle='#3c3232';for(let y=40;y<88;y+=4)c.fillRect(x-3,y,7,1)}
 c.fillStyle='#ffffff';for(let x=576;x<606;x+=8){const y=146-((x-576)*1.6|0);c.fillRect(x,y-2,3,1)}c.fillStyle=INK;c.fillRect(559,145,24,8);c.fillStyle='#96704a';c.fillRect(560,146,22,6);
 // woods: trees everywhere on land except on places and roads
 const tr=T.pic('prop-tree',4),busy=(x,y)=>Object.values(all).some(p=>!p.far&&Math.abs(x-p.x)<46&&Math.abs(y-p.y)<40)||pairs.some(([a,b])=>{const A=pt(a),B=pt(b);if(!A||!B)return false;
   return(Math.min(A[0],B[0])-12<x&&x<Math.max(A[0],B[0])+12&&Math.abs(y-A[1])<16)||(Math.abs(x-B[0])<12&&Math.min(A[1],B[1])-4<y&&y<Math.max(A[1],B[1])+22)})||(178<x&&x<262&&70<y&&y<140);
 if(tr){const spots=[];for(let i=0;i<5000&&spots.length<190;i++){const x=10+(hash(i,7,3)*580|0),y=56+(hash(i,8,3)*300|0);
   if(!inside(LAND,x,y)||!inside(LAND,Math.max(0,x-10),y)||!inside(LAND,Math.min(639,x+10),y-8)||busy(x,y))continue;
   if(hash(i,9,3)<.7&&!spots.slice(-3).some(([a,b])=>Math.abs(x-a)<26&&Math.abs(y-b)<22))continue;if(spots.some(([a,b])=>Math.abs(x-a)<11&&Math.abs(y-b)<7))continue;spots.push([x,y])}
  spots.push([608,84],[626,80]);spots.sort((a,b)=>a[1]-b[1]).forEach(([x,y])=>c.drawImage(tr,x-(tr.width>>1),y-tr.height))}
 // places: open ones show a few of their buildings on a paved patch; closed ones go under a cloud
 const hit=[];
 Object.values(all).forEach((p,i)=>{if(p.road)return;const open=CM.isOpen(p);
  if(p.id==='island'){c.fillStyle=INK;c.fillRect(615,49,9,24);c.fillStyle='#fafafa';c.fillRect(616,50,7,22);c.fillStyle='#ce2e32';c.fillRect(616,58,7,4);c.fillStyle=INK;c.fillRect(613,45,13,6);c.fillStyle='#f2b632';c.fillRect(614,46,11,4)}
  if(p.id==='lake'){c.fillStyle=INK;c.fillRect(p.x-3,34,7,1);c.fillRect(p.x-2,33,5,1);c.fillRect(p.x-1,32,3,1);c.fillRect(p.x,31,1,1)}
  if(!open)return;if(p.far){hit.push({p,r:[p.x-16,p.y-16,32,32]});return}
  T.disc(c,p.x,p.y,40,16,'#bebaa5');T.disc(c,p.x,p.y,39,15,'#e3dccd');
  let pics=(p.B||[]).map(b=>T.bldPic(b)).filter(Boolean);if(!pics.length)pics=p.pics||[];pics=pics.slice(0,3);
  const offs=pics.length===1?[[0,8]]:pics.length===2?[[-18,4],[22,8]]:[[-24,2],[0,10],[26,0]];
  pics.map((n,j)=>[n,offs[j]]).sort((a,b)=>a[1][1]-b[1][1]).forEach(([n,[ox,oy]])=>{const im=T.pic(n,4);if(!im)return;const x=p.x+ox-(im.width>>1),y=p.y+oy-im.height;
   c.fillStyle=SH+'.22)';c.fillRect(x+2,p.y+oy-2,im.width,3);c.drawImage(im,x,y)});
  hit.push({p,r:[p.x-40,p.y-30,80,46]})});
 Object.values(all).forEach((p,i)=>{if(!p.road&&!CM.isOpen(p))T.cloud(c,p.x,p.y-4,p.far?44:76,i+3)});
 cache={key,cv,hit,all,partial:!tr};return cache}

/* ---------- the screen ---------- */
// mode 'look' (from the place map) or 'bus' (Where to?). Resolves 'town', 'months', a place id (bus) or nothing.
CM.show=function(mode){mode=mode||'look';return new Promise(done=>{const UI=window.UI,T=TM(),e=window.ET;
 UI.open(true);const box=document.getElementById('box');box.classList.add('tmap','cmap');
 const wrap=UI.el('div','','tm-wrap'),cv=document.createElement('canvas');cv.className='tm-cv';wrap.appendChild(cv);const lay=UI.el('div','','tm-lay',wrap);const c=cv.getContext('2d');
 UI.el('div',mode==='bus'?'Where to?':'The city','tm-title et-px',wrap);
 const bar=UI.el('div','','tm-bar',wrap);let closed=false,raf=0;const res=v=>{if(closed)return;closed=true;cancelAnimationFrame(raf);done(v)};
 const P0=paint(),here=CM.here(),hereP=P0.all[here]||P0.all['old-town'];
 if(mode!=='bus'){const tb=UI.el('button',hereP?hereP.name:'Back','et-btn',bar);tb.onclick=ev=>{ev.stopPropagation();res('town')};const mo=UI.el('button','My year','et-btn',bar);mo.onclick=ev=>{ev.stopPropagation();res('months')}}
 const ok=UI.el('button',mode==='bus'?'Not now':'OK','et-btn red',bar);ok.dataset.go=1;ok.onclick=ev=>{ev.stopPropagation();res(mode==='bus'?null:undefined)};
 const key=UI.el('div','','tm-key et-px',wrap);UI.el('span','You','tm-me',key);
 // names: open places get their plate; in bus mode the places she has been to are buttons
 const stops=[];Object.values(P0.all).forEach(p=>{if(p.road||!CM.isOpen(p))return;const been=T.hasSeen('place:'+p.id)||p.id===here;
  if(mode==='bus'&&been&&p.id!==here){const b=UI.el('button',p.name,'tm-plate tm-stop et-px',lay);b.dataset.w=p.id;b.onclick=ev=>{ev.stopPropagation();res(p.id)};pos(b,p.x,p.y+24);stops.push(p)}
  else{const s=UI.el('span',p.name,'tm-plate et-px',lay);pos(s,p.x,p.y+24)}});
 if(mode==='bus')UI.answer=stops.length?stops[0].id:null;
 function pos(el,x,y){el.style.left=(x/640*100)+'%';el.style.top=(y/360*100)+'%'}
 const frame=()=>{if(closed)return;if(!cv.isConnected){res();return}raf=requestAnimationFrame(frame);const P=paint(),t=performance.now()/1000;
  const r=cv.getBoundingClientRect(),dpr=window.devicePixelRatio||1,dev=(r.width||640)*dpr,n=Math.max(1,Math.ceil(dev/640-0.02));if(cv.width!==640*n){cv.width=640*n;cv.height=360*n}cv.style.imageRendering=Math.abs(dev-640*n)<1.5?'pixelated':'auto';
  c.setTransform(n,0,0,n,0,0);c.imageSmoothingEnabled=false;c.drawImage(P.cv,0,0);if(T.shade)T.shade(c,0,0,640,360);
  const still=View.still&&View.still(),up=!still&&Math.floor(t*2.5)%2===1;
  if(mode==='bus'){const im=T.pic('building-stop',4);stops.forEach(p=>{if(im)c.drawImage(im,p.x-(im.width>>1),p.y-30-im.height-(up?2:0))})}
  if(hereP)T.pin(c,hereP.x-2,hereP.y+14,1)};
 frame();
 UI.onKey=k=>{if(k==='escape'||k==='m'||(mode!=='bus'&&(k==='e'||k==='enter'))){res(mode==='bus'?null:undefined);return true}const i=+k;if(mode==='bus'&&i>=1&&i<=stops.length){res(stops[i-1].id);return true}return true}})};
// The minibus driver: "Where to?" Resolves the place she picked (after the driver's answer), or null.
CM.whereTo=async function(o){o=o||{};const id=await CM.show('bus');if(!id)return null;const p=CM.places()[id];
 if(window.UI&&UI.say)await UI.say(o.driver||'Driver',(p?p.name:id)+". Let's go!",o.voice||'',null);return id};
})();
