/* EnglishTown: light that follows the game's day, on the world canvas only (the interface is never tinted).
   How it works: a light map the size of the screen starts as the hour's colour (the grade), lamps, lit windows,
   doors and sunbeams are added onto it in flat steps, and the world is multiplied by it. So a lamp lights the
   pavement and her when she stands under it, and the rest of the street sinks into the evening or the night.
   Then lamp heads and lit windows get a small glow of their own, and dust drifts in the room's sunbeam.
   Phases: morning (the morning test), day (first and second visit), afternoon (third visit), evening (going home),
   night (asleep, and the nap ritual). Rainy days are greyer. Motion is off under reduced motion and in ?test=1.
   Plain script, registers window.Light. Needs view.js; reads Town, Rooms, Alive and ET when they are there. */
(function(){
'use strict';
const View=window.View,Pix=window.Pix,T=16;
const Light={};window.Light=Light;

/* ---------- the hour ---------- */
const S=()=>window.ET&&ET.S?ET.S():null;
Light.rain=function(){const s=S(),D=window.DATA;if(!s||!D||!D.TOWN||!D.TOWN.days)return false;const d=D.TOWN.days[Math.max(0,Math.min(11,(s.day||1)-1))];return!!(d&&d.rain)&&s.phase!=='asleep'};
Light.phase=function(){const s=S(),A=window.Alive||{};if(!s)return'day';if(s.phase==='asleep'||A.night)return'night';if(s.phase==='nap')return'evening';
 const L=window.DATA&&DATA.LEVEL,from=L&&L.evening&&L.evening[s.day];if(from!=null&&s.phase==='tasks'&&(s.visit||0)>=from)return'evening';// a day of the story that happens after dark: LEVEL.evening {day: from which visit on}
 if(s.phase==='new')return'morning';if(s.phase==='tasks'&&s.visit>=2)return'afternoon';return'day'};
// The grade: what white turns into, per phase. Warm by day, orange in the evening, blue at night; no pure grey.
const GRADE={morning:[255,240,222],day:[255,248,234],afternoon:[255,232,200],evening:[236,170,140],night:[92,100,164]};
// His evening (ui/parts/pickup.js): the pick-up nights are later than a plain evening, dusk going blue (player review, 17 Dec)
const DUSK=[188,150,170],DUSK_HOME=[214,176,184];
const pickNight=()=>!!(window.PickUp&&PickUp.on&&PickUp.on());
const RAIN=[200,208,222];
// Inside: shops keep their own light; her room follows the hour (its lamp decides the night).
function ambient(sc){const ph=Light.phase(),A=window.Alive||{};let g=ph==='evening'&&sc==='out'&&pickNight()?DUSK:GRADE[ph];
 if(sc==='out'){if(Light.rain()&&ph!=='night'&&ph!=='evening')g=g.map((v,i)=>Math.round(v*RAIN[i]/255))}
 else if(sc==='home'){if(ph==='night')g=A.lampOn?[150,140,176]:[76,82,128];else if(ph==='evening')g=pickNight()?DUSK_HOME:[244,196,170]}
 else g=[255,246,232];
 return g}
const dark=sc=>{const ph=Light.phase();return ph==='evening'||ph==='night'||(sc==='out'&&Light.rain())};
Light.dark=dark;

/* ---------- lit windows ----------
   Window glass of each building picture, in the picture's own pixels [x, y, w, h]. In the evening they glow warm,
   and each throws a pool of light on the pavement in front. Buildings register where they were drawn (Light.building). */
const WIN={'bld-home':[[31,106,35,25],[149,106,36,25]],'bld-cafe':[[20,74,50,26],[90,62,31,60]],'bld-mart':[[25,91,70,38],[120,96,28,60],[152,96,28,60]],
 'bld-clinic':[[25,92,40,39],[169,92,40,39],[92,99,24,61],[119,99,22,61]],'bld-lumi':[[21,80,97,49]],
 // Old Town (the temple's are its two lanterns)
 'bld-school':[[25,155,42,25],[78,155,41,25],[196,155,41,25],[248,155,41,25]],'bld-temple':[[41,62,20,22],[156,62,20,22]],'bld-bakery':[[22,70,93,38],[139,78,19,22]],'bld-noodles':[[22,70,62,28],[93,85,32,38]],'bld-laundromat':[[32,90,88,48],[124,90,26,48]],'bld-lau':[[22,40,56,26],[106,40,56,26]],'bld-kwan':[[18,37,48,28],[82,37,52,28]],'bld-tailor':[[22,80,85,40]],'bld-fish':[[16,60,150,34]],'bld-boathut':[[66,58,44,70]],'bld-stationery':[[18,62,68,40],[100,66,26,44]],'bld-bookshop':[[18,48,68,40]],'bld-farmhouse':[[98,66,22,14]],'bld-barn':[[70,37,11,11]],'bld-fong':[[22,72,24,16],[106,72,24,16]],'bld-shoes':[[101,42,38,26]],'bld-barber':[[12,62,62,28],[78,72,30,28]],'bld-ho':[[13,41,28,20]]};
// Code-drawn buildings (or new pictures) can give their own glass rects: Light.setWindows('bld-<id>', [[x,y,w,h],...]),
// in the pixels of what they draw, measured from its top-left; then call Light.building and Light.windows as town.js does.
Light.setWindows=(id,rects)=>{if(Array.isArray(rects))WIN[id]=rects};
const lit={},placed={};// id → {x, y (map units of the picture's top left), w, h (its pixels)}
// Called by town.js when it draws a building picture, with its top-left corner in map units.
// js/core/life.js reads Light.where for the chimney smoke and the café steam.
Light.building=function(id,im,ux,uy){placed[id]={x:ux,y:uy,w:im.naturalWidth,h:im.naturalHeight};if(WIN[id])lit[id]={x:ux,y:uy,h:im.naturalHeight,win:WIN[id]}};
Light.where=id=>placed[id]||null;
const shut=id=>{const b=window.Town&&Town.B&&Town.B.find(b=>'bld-'+b.id===id);return b&&Town.isOpen&&!Town.isOpen(b)};
// Called by View.slot for any picture: lights the windows of a building drawn through a slot.
Light.slot=function(c,id,im){if(!WIN[id]||!dark('out'))return;windowsOn(c,id,-Math.floor(im.naturalWidth/2),-im.naturalHeight)};
// Window glass glows: drawn right after the building, so people walking past stay in front.
function windowsOn(c,id,x0,y0){const ph=Light.phase(),a=ph==='night'?(id==='bld-home'?.5:shut(id)?.12:.4):.32;
 c.save();c.globalCompositeOperation='lighter';for(const[x,y,w,h]of WIN[id]){c.fillStyle='rgba(255,186,90,'+a+')';c.fillRect(x0+x,y0+y,w,h);c.fillStyle='rgba(255,220,150,'+(a*.6).toFixed(2)+')';c.fillRect(x0+x+2,y0+y+Math.round(h*.45),w-4,Math.round(h*.55)-2)}c.restore()}
Light.windows=function(c,id,x0,y0){if(WIN[id]&&dark('out'))windowsOn(c,id,x0,y0)};

/* ---------- the light map ---------- */
// What adds light on the map, in map units: lamps (js/alive.js lists them when it is dark as [x, y, r]: x is the pole,
// y + 9 the lamp head, y + 36 its foot), windows, doors, room lamps.
function addLights(x,sc,t,isDark){const boost=v=>Math.min(1,v);
 if(sc==='out'){
  const A=window.Alive;if(isDark&&A&&A.lights)for(const[lx,ly]of A.lights){View.at(x,lx,ly+34);View.glow(x,0,0,96,'255,200,120',boost(.95),42);View.at(x,lx,ly+9);View.glow(x,0,0,40,'255,214,150',.6)}
  if(isDark)for(const id in lit){if(shut(id)&&Light.phase()==='night')continue;const L=lit[id];for(const[wx,wy,ww,wh]of L.win){View.at(x,L.x+(wx+ww/2)/2,L.y+L.h/2);View.glow(x,0,8,Math.max(36,ww*1.1),'255,190,110',.8,26)}}
  if(window.Town&&Town.lights){View._lm=1;try{Town.lights(x,t,isDark)}finally{View._lm=0}}}
 else if(window.Rooms){const R=Rooms.ROOM[sc];if(!R)return;const A=window.Alive||{},lampOff=sc==='home'&&Light.phase()==='night'&&!A.lampOn;
  if(!lampOff){View._lm=1;try{Rooms.lights(x,sc,t,isDark,true)}finally{View._lm=0}}
  // her room's lamp lights the whole room softly at night
  if(sc==='home'&&isDark&&!lampOff){const th=Rooms.thing('home','lamp');if(th){View.at(x,(th.x+th.w/2)*T,(th.y+th.h)*T);View.glow(x,0,-20,150,'255,200,140',.75,95)}}
  const BM=beamOf(sc);if(BM&&!isDark){View.screen(x);const[bx,by,bw,len,sl]=BM;View.beam(x,bx,by,bw,len,sl,.5)}}}
/* ---------- window sun in every room ----------
   Her room has its own beam. Any other room with a window on its back wall gets one from that window: it falls on the
   floor below the wall and leans toward the middle of the room, longer and lower in the afternoon. [x, y, w, len, slant] */
function beamOf(sc){const R=Rooms.ROOM[sc];if(!R)return null;if(R.beam)return R.beam;
 const w=(R.walls||[]).find(t=>t.p==='window');if(!w)return null;const b=Rooms.box?Rooms.box(sc):null;if(!b)return null;
 const aft=Light.phase()==='afternoon',mid=(b.x0+b.x1+1)/2,lean=(w.x+w.w/2<mid?1:-1)*(aft?56:36);
 return[Math.round((w.x+.1)*T*2),b.y0*T*2,Math.round((w.w-.2)*T*2),aft?118:96,lean]}
Light.beamOf=beamOf;
// Multiply the world by the light map, then the small glows that shine on their own. Before the zoom and the vignette.
// The map is drawn once for the whole street (or room) and kept until the hour, the rain or the lights change; each frame
// only copies the part on screen, which keeps phones fast.
let whole=null,wc=null,wkey='';
function mapKey(sc,isDark){const A=window.Alive||{},B=(window.Town&&Town.B)||[];
 return[sc,Light.phase(),Light.rain(),!!A.lampOn,(A.lights||[]).map(l=>l[0]+','+l[1]).join(';'),Object.keys(lit).join(','),
  sc==='out'?B.map(b=>Town.isOpen?+Town.isOpen(b):1).join(''):'',window.Town?Town.OW+'x'+Town.OH:''].join('|')}
function wholeMap(sc,t,isDark){const k=mapKey(sc,isDark);if(whole&&k===wkey)return whole;wkey=k;
 const W=sc==='out'&&window.Town?Town.OW*32:View.W,H=sc==='out'&&window.Town?Town.OH*32:View.H;
 if(!whole){whole=document.createElement('canvas');wc=whole.getContext('2d');wc.imageSmoothingEnabled=false}
 if(whole.width!==W||whole.height!==H){whole.width=W;whole.height=H;wc.imageSmoothingEnabled=false}
 const g=ambient(sc),cam=[View.cam[0],View.cam[1]];View.setCam(0,0);
 try{wc.globalCompositeOperation='source-over';wc.setTransform(1,0,0,1,0,0);wc.fillStyle='rgb('+g+')';wc.fillRect(0,0,W,H);addLights(wc,sc,t,isDark)}catch(e){View.err(e)}
 finally{View.setCam(cam[0],cam[1])}return whole}
Light._map=()=>whole;// for checks
Light.apply=function(c,sc,t){const isDark=dark(sc),m=wholeMap(sc,t,isDark);
 View.screen(c);c.save();c.globalCompositeOperation='multiply';c.drawImage(m,sc==='out'?-View.cam[0]*2:0,sc==='out'?-View.cam[1]*2:0);c.restore();
 // glows of their own (emissive): lamp heads in the dark, the room's sunbeam by day, dust in the beam
 if(sc==='out'){const A=window.Alive;if(isDark&&A&&A.lights)for(const[lx,ly]of A.lights){View.at(c,lx,ly+9);View.glow(c,0,0,16,'255,230,170',.5)}}
 else if(window.Rooms){const R=Rooms.ROOM[sc];const BM=R&&beamOf(sc);if(BM&&!isDark){View.screen(c);const[bx,by,bw,len,sl]=BM;View.beam(c,bx,by,bw,len,sl,.1);dust(c,BM,t)}}
 View.world(c)};

/* ---------- dust in the sunbeam ---------- */
const DUST=[];for(let i=0;i<14;i++)DUST.push({u:Pix.hash(i,3,11),v:Pix.hash(i,5,13),s:.3+Pix.hash(i,7,17)*.7,p:Pix.hash(i,9,19)*6.28});
function dust(c,beam,t){const[bx,by,bw,len,sl]=beam,still=View.still();View.screen(c);
 for(const d of DUST){let v=d.v,u=d.u;if(!still){v=(d.v+t*.025*d.s)%1;u=d.u+Math.sin(t*.6*d.s+d.p)*.08}
  const y=by+v*len,x=bx+sl*v+Math.max(0,Math.min(1,u))*bw,fade=v<.15?v/.15:v>.8?(1-v)/.2:1;
  c.fillStyle='rgba(255,246,214,'+(.55*fade).toFixed(2)+')';c.fillRect(Math.round(x),Math.round(y),d.s>.75?2:1,d.s>.75?2:1)}}
})();
