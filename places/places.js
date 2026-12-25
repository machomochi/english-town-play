/* EnglishTown: places. Loads a place file into the world and moves her between places.
   Plain script, registers window.Places. Load after js/core/town.js and rooms.js, before the place files.

   ===== THE SHAPE OF A PLACE FILE (game/places/<id>.js) =====
   A place file calls Places.add({...}) once. Every position is in tiles (16 map units, 32 screen px).

   Places.add({
     id:'old-town', title:'Old Town', month:1,        // month it opens (1 = January)
     until:1,                                          // optional: last month it is open (Old Town closes when
                                                       // February starts: the move to the new city, plans/story.md)
     W:80, H:45,                                       // size in tiles; at least 80 by 45 (16 screens)
     ground: g,                                        // a Places.grid (below) with one letter per tile
     paved:'.arpt',                                    // letters that get a stone edge where grass meets them
     areas:[{id,name,x,y,w,h}],                        // the named areas (streets, lanes, squares), for the map
     B:[{id,name,x,y,w,h,kind,word,open,wall,band,roof,awning,npc,say,job,shop,room}],
        // buildings. x,y,w,h = footprint; the door is the tile below its middle (dx = x + floor(w/2), dy = y + h),
        // or give dx, dy. kind: 'shop' (default drawing), 'house', 'tong' (old flats over a shop), 'stall',
        // 'school', 'temple', 'hut', 'farmhouse', 'barn' (game/places/kinds.js). open: 1 = she can go in.
        // npc: who stands inside ('waiter', 'grandma', ...). say: what they say when she comes in.
        // job: a job id from game/jobs/. room: a room layout for Rooms.ROOM (else one is made from the kind).
     things:[{p:'tree',x,y}, ...],                     // props (js/core/props.js and kinds.js), feet-sorted
     people:[{id,who,x,y,dir,name,say:['line',...],voice}], // people standing outdoors; she can talk to them
     exits:[{id,x,y,w,h,to,name,month,closed:'line'}], // ways out. Until its month a barrier stands there and
                                                       // she hears the line. Open: walking in takes her to `to`.
     spots:[{id,name,x,y,w,h,word,say,act}],           // named spots that are not buildings (square, pier, lookout)
     start:{tx,ty},                                    // where she arrives when nothing else says
     busStop:{tx,ty},                                  // where the minibus drops her (Places.travel(id,{by:'bus'}))
     DRIVER:{tx,ty}, BF:{tx,ty},                        // the bus driver and him (January only needs Old Town's)
     lost:[[x,y],...],                                 // 10 open tiles where lost words can lie
     crossings:[{x,y,w,h,v}],                          // zebra crossings painted on roads (v: stripes run down)
     alive:{lamps,benches,board,flowers,secrets,walkers,cats,fountain,still}, // town life spots (js/alive.js); still: true while no bird sings
     art:{'<building id>':{door:px,board:[x,y,w,h],text:'CAFE'}},   // building pictures from art.js 'bld-<id>'
     rooms:{'<building id>':{...Rooms.ROOM shape}},    // inside layouts for its buildings
     city:{x,y}                                        // where it sits on the city map page
   });

   Ground letters: g grass, . pavement, = road, a lane (cobbles), r plaza stone, t steps, p promenade,
   d dirt path, u hill grass, b bridge, k pier planks, s sand; these block her: W sea, w stream, h hedge,
   x wall, f field (crops).

   Places.grid(W,H,fill) makes a ground grid with rect(x,y,w,h,ch), set(x,y,ch), get(x,y), path(points,width,ch).
   ============================================================ */
(function(){
'use strict';
const Places={all:{},order:[]};window.Places=Places;

Places.grid=function(W,H,fill){const a=[];for(let y=0;y<H;y++)a.push(new Array(W).fill(fill||'g'));
 const g={W,H,a,
  get:(x,y)=>x<0||y<0||x>=W||y>=H?'h':a[y][x],
  set(x,y,ch){if(x>=0&&y>=0&&x<W&&y<H)a[y][x]=ch;return g},
  rect(x,y,w,h,ch){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)g.set(i,j,ch);return g},
  // A path through points, `width` tiles wide; diagonal steps are filled so she can always walk it.
  path(pts,width,ch){width=width||2;for(let k=0;k<pts.length-1;k++){let[x,y]=pts[k];const[x1,y1]=pts[k+1];
   for(let n=0;n<400;n++){g.rect(x,y,width,width,ch);if(x===x1&&y===y1)break;const sx=Math.sign(x1-x),sy=Math.sign(y1-y);if(sx&&sy){g.rect(x+sx,y,width,width,ch)}x+=sx;y+=sy}}return g},
  // Replace one letter with another inside a rectangle (e.g. turn pavement under a crossing back into road).
  swap(x,y,w,h,from,to){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(g.get(i,j)===from)g.set(i,j,to);return g}};
 return g};

Places.add=function(p){p.things=p.things||[];p.B=p.B||[];p.people=p.people||[];p.exits=p.exits||[];p.spots=p.spots||[];
 p.B.forEach(b=>{if(b.dx==null)b.dx=b.x+(b.w>>1);if(b.dy==null)b.dy=b.y+b.h;b.place=p.id});
 if(p.ground&&!p.tile){const g=p.ground;p.tile=(x,y)=>g.get(x,y)}
 // A closed way out has a barrier across it from the start (Daniel: dead ends show they are closed).
 p.exits.forEach(e=>{if(e.barrier===false)return;const v=e.h>e.w;p.things.push({p:'barrier',x:e.bx!=null?e.bx:e.x,y:e.by!=null?e.by:e.y,w:v?1:e.w,h:v?e.h:1,v,exit:e.id,month:e.month})});
 if(p.rooms&&window.Rooms)for(const k in p.rooms)Rooms.ROOM[k]=p.rooms[k];
 Places.all[p.id]=p;if(Places.order.indexOf(p.id)<0)Places.order.push(p.id);return p};
Places.get=id=>Places.all[id]||null;
Places.current=()=>Places.get(window.Town&&Town.place);

/* The month she is in: January for now (the level files set Places.month when later months exist). */
Places.month=()=>window.ET&&ET.S&&ET.S().month||1;
/* A month in another world (April on, plans/the-year.md) names its own places in its level file, level:{places:['sunny-island']}:
   then only those are open, and the minibus, the city page and the way to a lesson leave Market Lane and the square out. */
Places.isOpen=id=>{const p=Places.get(id),m=Places.month(),only=window.DATA&&DATA.LEVEL&&DATA.LEVEL.places;if(Array.isArray(only))return !!p&&only.indexOf(id)>=0;return !!p&&m>=(p.month||1)&&!(p.until&&m>p.until)};
Places.exitOpen=e=>!!e&&Places.month()>=(e.month||99)&&Places.isOpen(e.to);
/* Where she is when nothing else says: the newest place open this month (Old Town in January, Market Lane from
   February); Old Town while the month's own place file isn't built yet. */
Places.first=()=>{const h=window.DATA&&DATA.LEVEL&&DATA.LEVEL.home;if(h&&Places.isOpen(h))return h;// March: the flat stays in Market Lane
 const o=Places.open().slice().sort((a,b)=>(Places.get(b).month||1)-(Places.get(a).month||1));return o[0]||'old-town'};

/* Load a place into the world. at: {tx,ty} or an exit id of that place to arrive at. */
Places.load=function(id){const p=Places.get(id);if(!p||!window.Town||!Town.use)return null;
 // a barrier lifts when its way out opens (checked again on every load, so a new month opens it)
 let changed=false;p.things.forEach(t=>{if(t.p==='barrier'){const e=p.exits.find(x=>x.id===t.exit),h=Places.exitOpen(e);if(!!t.hidden!==h)changed=true;t.hidden=h;t.noBlock=h}});
 if(Town.place===id&&!changed)return p;
 Town.use(p);if(window.ET&&ET.G)ET.G.place=id;return p};

/* Take her to another place. o.by: 'walk' (she arrives at the way in from where she came) or 'bus' (at its bus stop).
   Marks both places as seen (S.seen, for the city map and the minibus). The caller saves afterwards. */
Places.travel=function(to,o){o=o||{};const from=window.Town&&Town.place,p=Places.load(to);if(!p)return null;const e=window.ET;
 let pos=null;if(o.by==='bus'&&p.busStop)pos={x:p.busStop.tx*16+8,y:p.busStop.ty*16+12};else if(window.Visits)pos=Visits.arrive(p,from);
 if(e&&e.P&&pos){e.P.x=pos.x;e.P.y=pos.y;e.P.dir='down'}if(e&&e.G)e.G.scene='out';
 const s=e&&e.S&&e.S();if(s){if(!s.seen||typeof s.seen!=='object'||Array.isArray(s.seen))s.seen={};s.seen[to]=1;if(from)s.seen[from]=1}
 if(window.Visits)Visits.rooms(p);return p};
Places.seen=id=>{const s=window.ET&&ET.S&&ET.S();return !!(s&&s.seen&&s.seen[id])};
/* Places she can go to now: open, and (for the minibus) already walked to once. */
Places.open=()=>Places.order.filter(Places.isOpen);

/* Two places open in one month (March: home and Fai's in Market Lane, the rest on Central Square).
   Places.holder(id): the open place that has building or person `id` (or `id` itself when it is a place).
   Places.wayTo(id): the open way out of the place she is in that leads there, or null when it is here (main.js puts
   the quest arrow on it). One step only: every place so far is next to the other. */
Places.holder=function(id){if(!id)return null;for(const k of Places.open()){const p=Places.get(k);
 if(p.B.some(b=>b.id===id)||p.people.some(q=>q.id===id||q.shop===id))return k}return Places.isOpen(id)?id:null};
Places.wayTo=function(id){const cur=Places.current(),to=Places.holder(id);if(!cur||!to||to===cur.id)return null;
 return cur.exits.find(e=>e.to===to&&Places.exitOpen(e))||null};

/* Which named area a tile is in (for the place name in the corner and the map). */
Places.areaAt=function(tx,ty){const p=Places.current();if(!p||!p.areas)return null;for(const a of p.areas)if(tx>=a.x&&ty>=a.y&&tx<a.x+a.w&&ty<a.y+a.h)return a;return null};

/* The way out she is standing at, or null. */
Places.exitAt=function(tx,ty){const p=Places.current();if(!p)return null;
 return p.exits.find(e=>tx>=e.x-1&&tx<=e.x+e.w&&ty>=e.y-1&&ty<=e.y+e.h)||null};

/* A person standing outdoors who is close to her (feet within r map units). */
Places.personNear=function(x,y,r){const p=Places.current();if(!p)return null;let best=null,bd=r||24;
 for(const q of p.people){if(q.when&&!q.when())continue;const d=Math.hypot(x-(q.x*16+8),y-(q.y*16+14));if(d<bd){bd=d;best=q}}return best};
/* A named spot she is standing at (spots with something to do), or null. */
Places.spotNear=function(x,y){const p=Places.current();if(!p)return null;const tx=x/16,ty=y/16;
 return p.spots.find(s=>s.act&&tx>=s.x-.3&&tx<=s.x+(s.w||1)+.3&&ty>=s.y-.3&&ty<=s.y+(s.h||1)+.6)||null};
})();
