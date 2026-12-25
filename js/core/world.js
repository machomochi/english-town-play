/* EnglishTown: one frame of the world, street or room, put together.
   main.js keeps the game (day, visits, saves) and asks this file to draw, to check where she can walk,
   and where the camera is. Order: ground, then everything sorted by feet (furniture, buildings, trees,
   people), then light, then js/alive.js's top layer (rain, evening).
   Plain script, registers window.World. Needs view.js, props.js, town.js, rooms.js, actors.js. */
(function(){
'use strict';
const World={};window.World=World;
const T=16;

/* ---------- walking ---------- */
World.blocked=(scene,tx,ty)=>scene==='out'?Town.blocked(tx,ty):Rooms.blocked(scene,tx,ty);
// Her feet are a small box (8 by 6 map units) at P; only that box has to be on free floor.
World.free=function(scene,x,y){if(scene!=='out'&&Rooms.paints&&Rooms.paints(scene))return Rooms.free(scene,x,y)||Rooms.atExit(x,y);
 // on the street the buildings stop her at their picture's edge, not at the edge of the tile it partly covers (Town.wallAt)
 const s=scene==='out'&&Town.wallAt?(px,py)=>Town.blockedGround(Math.floor(px/T),Math.floor(py/T))||Town.wallAt(px,py):(px,py)=>World.blocked(scene,Math.floor(px/T),Math.floor(py/T));
 // Small rooms: her body (not only her feet) stays clear of the dark side walls, 7 units thick (realism review #3).
 if(scene!=='out'&&Rooms.ROOM&&Rooms.ROOM[scene]&&Rooms.ROOM[scene].zoom){const b=Rooms.box(scene);if(x-13<b.x0*T||x+13>(b.x1+1)*T)return false}
 return!s(x-4,y-6)&&!s(x+4,y-6)&&!s(x-4,y)&&!s(x+4,y)};
// Street zoom, the same on every device (Daniel, 16 and 18 Dec): 1 = the whole 20 x 11 tile view, no extra zoom.
// It lives here, not in ui/parts/touch.js, because that file only runs on phones (plans/known-bugs.md #14).
// Above 1, World.streetView crops the part around her and shows it zoomed (whole pixels, no smoothing).
// World.camera stays in map units for the 1x picture; that crop follows her inside it and stops at the map's edges.
World.ZOOM=1;
World.streetView=function(P){if(!P||!World.ZOOM||World.ZOOM<=1)return null;const z=World.ZOOM,w=View.W/z,h=View.H/z,c=View.cam;
 const x=Math.round(Math.max(0,Math.min(View.W-w,(P.x-c[0])*2-w/2))),y=Math.round(Math.max(0,Math.min(View.H-h,(P.y-16-c[1])*2-h/2)));return[x,y,z]};
World.camera=function(scene,P){if(scene!=='out')return[0,0];/* small rooms zoom instead: Rooms.view */return[Math.max(0,Math.min(((Town.OW||40)*T)-View.UW,Math.round(P.x-View.UW/2))),Math.max(0,Math.min(((Town.OH||22)*T)-View.UH,Math.round(P.y-View.UH/2)))]};

/* ---------- never stuck ----------
   The tiles she can reach on foot: from the room's doorway, or outdoors from her front door (refreshed every 2 s).
   World.unstick moves her to the nearest reachable free spot if she is ever somewhere she can't walk out of
   (an old save, a spawn spot that furniture now covers). main.js calls it every frame; it costs nothing when she is fine. */
const reach={};
function reachable(scene0){const scene=scene0,key=scene==='out'?'out:'+(Town.place||''):scene,now=performance.now(),r=reach[key];if(r&&now-r.t<2000)return r.set;
 let start=[9,10];if(scene==='out'){const h=Town.B.find(b=>b.id==='home')||Town.B.find(b=>b.open)||Town.B[0];start=Town.start?[Town.start.tx,Town.start.ty]:h?[h.dx,h.dy]:[9,10]}
 const set=new Set([start+'']),q=[start];while(q.length){const[x,y]=q.shift();for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,k=nx+','+ny;
  if(set.has(k)||nx<-1||ny<-1||nx>Math.max(60,Town.OW||0)||ny>Math.max(40,Town.OH||0)||World.blocked(scene,nx,ny))continue;set.add(k);q.push([nx,ny])}}
 reach[key]={t:now,set};return set}
World.unstick=function(scene,P){if(!P)return false;const tx=Math.floor(P.x/T),ty=Math.floor(P.y/T),set=reachable(scene);
 if(set.has(tx+','+ty)&&World.free(scene,P.x,P.y))return false;let best=null,bd=1e9;
 set.forEach(k=>{const[x,y]=k.split(',').map(Number),px=x*T+8,py=y*T+12;if(!World.free(scene,px,py))return;const d=Math.hypot(px-P.x,py-P.y);if(d<bd){bd=d;best=[px,py]}});
 if(!best)return false;P.x=best[0];P.y=best[1];return true};

/* ---------- drawing ----------
   o: {scene, P (x, y, dir, moving, step), worn: [], t (seconds), glow: building id to light up,
       people: [{who, x, y, dir, talk}], under(c), over(c): extra drawing in map units,
       dark: evening light, alive: call js/alive.js hooks (default true)} */
// A person sorted by feet. With js/core/shadow.js their shadow is their own leaning outline, drawn with the other shadows.
function person(who,x,y,p){const sh=window.Shadow&&!p.noShadow;View.queue(y,cc=>Actors.draw(cc,who,x,y,sh?Object.assign({},p,{noShadow:true}):p),sh?cc=>Shadow.actor(cc,who,x,y,p):null)}
World.draw=function(c,o){const sc=o.scene,P=o.P,t=o.t||performance.now()/1000,out=sc==='out';
 const cam=World.camera(sc,P);View.setCam(cam[0],cam[1]);View.zoomed=null;View.actorScale=out||!Rooms.scaleOf?1:Rooms.scaleOf(sc);/* painted rooms: people at the painting's size */const zv=out?null:Rooms.view(sc,P);View.sharp(!out&&!zv&&View.actorScale%1!==0);View.screen(c);c.fillStyle='#000';c.fillRect(0,0,View.W,View.H);
 if(out){Town.drawGround(c,t);Town.queue(c,t,o.glow)}else{Rooms.drawGround(c,sc,t);Rooms.queue(c,sc,t,P);
  const npc=Rooms.npcOf(sc);if(npc&&!(Rooms.paints&&Rooms.paints(sc))){const q=Rooms.npcAt?Rooms.npcAt(sc,t,P):{x:Rooms.NPC.x,y:Rooms.NPC.y,dir:'down'};person(npc,q.x,q.y,{dir:q.dir,moving:q.moving,step:q.step,seed:3})}
  if(Rooms.people)Rooms.people(sc,t,P).forEach(p=>person(p.who,p.x,p.y,p))}
 (o.people||[]).forEach(p=>person(p.who,p.x,p.y,p));
 if(P&&!o.hideMe)person(o.meWho||'her',P.x,P.y,{dir:P.dir,moving:P.moving,step:P.step,talk:o.meTalk,worn:o.worn,after:c2=>Actors.worn(c2,o.worn,P.dir,P.step,P.moving)});
 View.world(c);if(o.under)o.under(c);
 // js/core/life.js: grass bending under her feet, a bird sorted with everyone, then smoke, steam and leaves after.
 if(window.Life){try{Life.ground(c,sc,t);Life.queue(c,sc,t)}catch(e){View.err(e)}View.world(c)}
 if(o.alive!==false&&window.Alive&&Alive.drawWorld){View.world(c);try{Alive.drawWorld(c,sc)}catch(e){View.err(e)}}
 View.flush(c);
 // Behind a house or a tree she stays findable: a faint copy of her drawn over everything (where nothing covers her it
 // lands on her own pixels and changes nothing). Daniel, 18 Dec: walk behind houses and trees; the player review: hidden under the banyan.
 if(P&&!o.hideMe&&window.Actors){c.save();c.globalAlpha=.38;try{Actors.draw(c,o.meWho||'her',P.x,P.y,{dir:P.dir,moving:P.moving,step:P.step,talk:o.meTalk,worn:o.worn,noShadow:true,after:c2=>Actors.worn(c2,o.worn,P.dir,P.step,P.moving)})}catch(e){}c.restore();View.world(c)}
 View.actorScale=1;
 if(window.Life){try{Life.air(c,sc,t)}catch(e){View.err(e)}View.world(c)}
 // Light (js/core/light.js): the hour's colour, lamps, windows and sunbeams, on the world only. Without it, the older glows.
 if(window.Light){Light.apply(c,sc,t);View.world(c);if(o.over)o.over(c)}
 else{View.world(c);if(o.over)o.over(c);if(out)Town.lights(c,t,o.dark);else Rooms.lights(c,sc,t,o.dark,true)}
 // The street and a small room are drawn at 1x, then the part around her is shown zoomed (World.ZOOM, Rooms.view); then darker corners.
 const zz=out?World.streetView(P):zv;if(zz){View.zoom(c,zz[0],zz[1],zz[2])}
 View.screen(c);View.vignette(c,o.dark?.36:out?.18:.2);
 if(o.alive!==false&&window.Alive&&Alive.drawTop){View.half(c);try{Alive.drawTop(c)}catch(e){View.err(e)}}
 View.screen(c);View.present()};
})();
