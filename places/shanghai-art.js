/* June's buildings (Shanghai, 1937): one drawer for each kind that starts with "sh-", used by the map in places/shanghai.js.
   The pictures are drawn by tools/draft/june/buildings.py, which also writes the size table below. Each file is a sheet:
   one row for each variant (`goods` or `v` on the building), and side by side the day picture, the night layer (lit glass
   and neon, laid over the day picture at dusk) and the light the building gives (added to the evening's light map).
   Loaded only in June (levels/later.js). Plain script; needs core/town.js, core/view.js and core/light.js. */
(function(){
'use strict';
const View=window.View,Town=window.Town,Light=window.Light;if(!View||!Town)return;
const SH=window.SH=window.SH||{},T=16,TS=32,K='#17080e';
const A=/*SIZES*/{
"attic":{"w":96,"h":172,"v":[{"door":[10,120,38,50],"pools":[[54,-90,40],[48,8,40]]}]},
"bank":{"w":192,"h":226,"v":[{"door":[76,160,40,52],"pools":[[96,8,80]]}]},
"cathay":{"w":192,"h":334,"v":[{"door":[70,288,52,43],"pools":[[96,8,80],[30,8,40],[162,8,40]]}]},
"custom":{"w":224,"h":344,"v":[{"door":[92,284,40,50],"pools":[[112,8,90],[27,6,36],[197,6,36]],"clock":[[112,112,27]]}]},
"gpo":{"w":320,"h":268,"v":[{"door":[132,220,56,45],"pools":[[160,8,90],[60,8,50],[270,8,50]],"clock":[[270,82,17]]}]},
"lane":{"w":128,"h":168,"v":[{"door":[60,126,40,40],"pools":[[80,10,60]]},{"door":[60,126,40,40],"pools":[[80,10,60]]},{"door":[60,126,40,40],"pools":[[80,10,60]]},{"door":[60,126,40,40],"pools":[[80,10,60]]},{"door":[60,126,40,40],"pools":[[80,10,60]]},{"door":[60,126,40,40],"pools":[[80,10,60]]}]},
"old":{"w":128,"h":152,"v":[{"door":[64,106,32,44],"pools":[[80,8,50],[30,8,40]]},{"door":[64,106,32,44],"pools":[[80,8,50],[30,8,40]]},{"door":[64,106,32,44],"pools":[[80,8,50],[30,8,40]]}]},
"paramount":{"w":256,"h":336,"v":[{"door":[80,286,96,44],"pools":[[128,10,120],[30,6,40],[226,6,40]],"sweep":[91,45,74,217]}]},
"police":{"w":64,"h":98,"v":[{"door":[21,55,22,39],"pools":[[32,6,44,"150,190,255"]]}]},
"shop":{"w":128,"h":164,"v":[{"door":[66,116,30,46],"pools":[[32,8,46],[81,8,40]]},{"door":[66,116,30,46],"pools":[[32,8,46],[81,8,40]]},{"door":[66,116,30,46],"pools":[[32,8,46],[81,8,40]]},{"door":[66,116,30,46],"pools":[[32,8,46],[81,8,40]]},{"door":[66,116,30,46],"pools":[[32,8,46],[81,8,40]]}]},
"stall":{"w":96,"h":104,"v":[{"door":[32,40,32,62],"pools":[[48,8,56]],"steam":[[26,52],[34,52]]},{"door":[32,40,32,62],"pools":[[48,8,56]]},{"door":[32,40,32,62],"pools":[[48,8,56]]},{"door":[32,40,32,62],"pools":[[48,8,56]]},{"door":[32,40,32,62],"pools":[[48,8,56]],"steam":[[22,38],[32,38]]},{"door":[32,40,32,62],"pools":[[48,8,56]]}]},
"station":{"w":448,"h":250,"v":[{"door":[207,180,34,68],"pools":[[224,8,110],[80,8,60],[368,8,60]],"clock":[[224,66,20]]}]},
"steamer":{"w":192,"h":172,"v":[{"door":[80,92,44,77],"pools":[[102,8,66],[35,8,40],[160,8,40]]}]},
"sun":{"w":448,"h":344,"v":[{"door":[193,302,94,39],"pools":[[43,8,60],[152,8,40],[240,8,90],[370,8,90]]}]},
"sunside":{"w":128,"h":242,"v":[{"door":[60,195,42,44],"pools":[[24,8,40],[81,8,50]]}]},
"ware":{"w":256,"h":200,"v":[{"door":[90,124,76,74],"pools":[[128,8,90],[27,6,40],[229,6,40]]},{"door":[90,124,76,74],"pools":[[128,8,90],[27,6,40],[229,6,40]]}]},
"water":{"w":128,"h":146,"v":[{"door":[66,82,32,62],"pools":[[64,8,80]],"steam":[[33,78],[57,112],[112,96],[101,2]]}]}}/*END*/;
const GOODS={shop:['camera','silk','cakes','hats','shoes'],old:['tailor','tea','pawn'],stall:['wonton','news','flowers','fruit','dumplings','rank']};
const r=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
const file=k=>'assets/world/june-bld-'+k+'.png';
const isDark=()=>!!(Light&&Light.dark&&Light.dark('out')&&Light.phase()!=='day'&&Light.phase()!=='morning'&&Light.phase()!=='afternoon');
const row=(k,b)=>{const n=A[k].v.length,g=GOODS[k];if(k==='ware'&&b.v==null)return/2/.test(b.word||b.id)?1:0;if(g)return Math.max(0,g.indexOf(b.goods));return(((b.v|0)%n)+n)%n};
SH.art={sizes:A,goods:GOODS,row};

/* the lights come on over a second and a half at dusk; neon trembles a little, each building in its own time */
let lum=0,lastT=0;
function level(t){const to=isDark()?1:0;if(t!==lastT){const d=Math.min(.1,Math.max(0,t-lastT));lastT=t;lum+=Math.sign(to-lum)*Math.min(Math.abs(to-lum),d/1.5)}return lum}
const tremble=(b,t)=>{const s=(b.x*7+b.y*13)%11,q=(t*.6+s)%9;return q<.06||(q>.14&&q<.18)?.72:1};

/* the hands of a big clock: mornings start at nine, each visit moves them on, evenings are half past seven */
function hands(c,x,y,rad){const s=window.ET&&ET.S?ET.S():null,ph=Light?Light.phase():'day';let h=ph==='night'?22.2:ph==='evening'?19.5:9+Math.min(8,((s&&s.visit)||0)*2.6);
 const go=(a,len,w)=>{const dx=Math.sin(a),dy=-Math.cos(a);for(let i=-2;i<=len;i++)r(c,Math.round(x+dx*i-w/2),Math.round(y+dy*i-w/2),w,w,'#2b161b')};
 go((h%12)/12*6.2832,rad*.5,rad>22?3:2);go((h%1)*6.2832,rad*.78,2);r(c,x-1,y-1,3,3,'#a52f2d')}
function steam(c,x,y,t,s){for(let i=0;i<5;i++){const p=((t*.45+i*.2+s)%1),w=3+Math.round(p*7);c.globalAlpha=.5*(1-p);r(c,Math.round(x+Math.sin(p*5+i*2)*5-w/2),Math.round(y-p*34),w,Math.max(2,w-2),'#f3f0ea')}c.globalAlpha=1}
function closed(c,x,y){r(c,x-17,y,34,14,K);r(c,x-16,y+1,32,12,'#8a4a2a');r(c,x-15,y+2,30,10,'#f4e4c4');View.pixText(c,'CLOSED',x,y+7,1,'#8a2a1e')}

function draw(k,c,b,glow,t){const S=A[k],im=View.img(file(k));
 if(!im){if(View.imgBad&&View.imgBad(file(k)))Town.drawBuilding(c,b,glow,t);return}
 const n=row(k,b),m=S.v[n],w=S.w,h=S.h,on=level(t);
 c.drawImage(im,0,n*h,w,h,0,-h,w,h);
 r(c,0,0,w,3,'rgba(28,18,40,.3)');
 if(on>0){const f=on*tremble(b,t);c.globalAlpha=f;
  if(m.sweep){// the Paramount's tower runs up from the bottom, holds, blinks twice, and starts again
   const[sx,sy,sw,sh]=m.sweep,q=t%8,up=q<1.6?Math.floor(q/1.6*18)/18:(q>6.6&&q<6.8)||(q>7&&q<7.2)?.0001:1,sh2=Math.round(sh*up);
   c.drawImage(im,w,n*h,w,sy,0,-h,w,sy);c.drawImage(im,w,n*h+sy+sh,w,h-sy-sh,0,-h+sy+sh,w,h-sy-sh);
   c.drawImage(im,w,n*h+sy,sx,sh,0,-h+sy,sx,sh);c.drawImage(im,w+sx+sw,n*h+sy,w-sx-sw,sh,sx+sw,-h+sy,w-sx-sw,sh);
   if(sh2>0)c.drawImage(im,w+sx,n*h+sy+sh-sh2,sw,sh2,sx,-h+sy+sh-sh2,sw,sh2)}
  else c.drawImage(im,w,n*h,w,h,0,-h,w,h);
  c.globalAlpha=1}
 (m.clock||[]).forEach(q=>hands(c,q[0],-h+q[1],q[2]));
 (m.steam||[]).forEach((q,i)=>steam(c,q[0],-h+q[1],t,i*.37));
 const d=m.door;if(d){const dy=-h+d[1];if(glow){r(c,d[0]-3,dy-3,d[2]+6,3,'#f1d413');r(c,d[0]-3,dy,3,d[3],'#f1d413');r(c,d[0]+d[2],dy,3,d[3],'#f1d413')}
  if(b.dx!=null&&b.closedSign!==0&&b.id&&!(Town.isOpen?Town.isOpen(b):b.open)&&b.open!==undefined&&!/^lane|^home/.test(b.id))closed(c,d[0]+(d[2]>>1),dy+Math.round(d[3]*.4))}
 // the evening's light map is kept until a light changes: tell it that this building's picture has arrived
 if(Light&&Light.building&&!b._shLit){b._shLit=1;Light.setWindows('sh-'+b.id,[]);Light.building('sh-'+b.id,{naturalWidth:w,naturalHeight:h},b.x*T,(b.y+b.h)*T-h/2)}}
Object.keys(A).forEach(k=>{Town.drawers['sh-'+k]=(c,b,glow,t)=>draw(k,c,b,glow,t)});

/* January's own paintings go by the building's id (home, water ...): never on one of these */
const paint=Town.art;Town.art=b=>b&&b.kind&&b.kind.slice(0,3)==='sh-'?null:paint(b);

/* what the buildings add to the evening: their own glass and neon at full strength, a halo round it, and pools on the road */
const before=Town.lights;
Town.lights=function(c,t,dark){before(c,t,dark);if(!dark||!View._lm||!isDark())return;
 (Town.B||[]).forEach(b=>{const k=b.kind&&b.kind.slice(0,3)==='sh-'&&b.kind.slice(3);if(!k||!A[k])return;const im=View.img(file(k));if(!im)return;
  const S=A[k],n=row(k,b),m=S.v[n],w=S.w,h=S.h;View.at(c,b.x*T,(b.y+b.h)*T);c.save();c.globalCompositeOperation='lighter';
  c.drawImage(im,2*w,n*h,w,h,0,-h,w,h);c.restore();
  (m.pools||[]).forEach(q=>View.glow(c,q[0],q[1],q[2],q[3]||'255,190,110',.75,Math.round(q[2]*.42)))})};
})();
