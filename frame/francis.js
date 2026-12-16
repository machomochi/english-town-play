/* EnglishTown: the frame for Francis's work (LANES.md). Claude's file: Francis never edits it, and Claude never
   edits anything inside game/francis/ (except its README.md, the manual for this frame).

   Reads game/francis/list.js (window.FRANCIS_LIST) and plugs each line into the real game:
     {game:'koi', file:'games/koi.js', title:'Koi Camera', where:'sea-view', host:'Mr Tam', words:['red','blue',...], offer:'...'}
         a mini-game file that calls MiniGames.register('koi', factory); offered just for fun at a free Old Town spot
     {room:'cafe', file:'rooms/cafe/room.js'}       the file calls Francis.room('cafe', {shell, floor, pieces, ...})
     {person:'nurse', portrait:'people/nurse/portrait.png', walk:'people/nurse/walk.png', talk:'people/nurse/talk.png'}
     {background:'fishing', file:'backgrounds/fishing.png'}     a mini-game's painted background (assets/world/bg-<name>.png)
     {thing:'bed', file:'things/bed.png'}            a sprite slot in assets/world/art.js ('bed' means 'prop-bed'; 'bld-cafe' as it is)
     {swap:'assets/world/tile-cats-wall.png', file:'backgrounds/cats-wall.png'}  any other picture the game already has
   File paths are relative to game/francis/.

   Safe fallback: nothing in the game changes until his file has loaded and passed its checks (right size and shape,
   registers what the line says, the room's door can be reached). A missing, broken or wrong-sized file leaves the
   game's own version in place. A mini-game of his that throws while she plays is stopped and she is back in town.
   Every result is in Francis.status, shown by the playground (game/frame/playground.html).
   Plain script, window.Francis. index.html loads game/francis/list.js, then this file, after jobs/ and before main.js. */
(function(){
'use strict';
const Francis={status:[],rooms:{},games:{},swaps:{},list:[]};
window.Francis=Francis;
const me=document.currentScript&&document.currentScript.src||'';
const V=(me.match(/[?&]v=([^&#]+)/)||[])[1]||'';// the phone copy asks for scripts as name.js?v=<commit> (sw.js)
const DIR='francis/';// relative to game/, like every other path the engine uses (the playground sets <base href="../">)
const PLAYGROUND=!!window.FRANCIS_PLAYGROUND;
const ROOM_W=640,ROOM_H=360,BG_W=320,BG_H=180;

/* ---------- status ---------- */
function note(kind,id,ok,why){const s={kind,id,ok:!!ok,why:why||''};Francis.status.push(s);
 if(!ok)try{console.warn('[francis] '+kind+' '+id+': '+why)}catch(e){}
 if(Francis.onStatus)try{Francis.onStatus(s)}catch(e){}return ok}
const safePath=p=>typeof p==='string'&&/^[A-Za-z0-9_][A-Za-z0-9_\-./]*\.(png|js)$/.test(p)&&p.indexOf('..')<0&&p.indexOf('//')<0;

/* ---------- loading ---------- */
function loadImg(src){return new Promise(res=>{const im=new Image();im.onload=()=>res(im.naturalWidth?im:null);im.onerror=()=>res(null);im.src=src})}
function loadScript(file){return new Promise(res=>{const s=document.createElement('script');let done=false;
 s.onload=()=>{if(!done){done=true;res(true)}};s.onerror=()=>{if(!done){done=true;res(false)}};
 s.src=DIR+file+(V?'?v='+V:'');document.head.appendChild(s)})}

/* ---------- picture swaps ----------
   MAP: the game's own path → his path. ART_MAP: a sprite slot id → his path. Only filled after his picture loaded
   and passed the size check, so the engine never asks for a picture that isn't there. */
const MAP={},ART_MAP={};
const ALLOWED=t=>/^(prop|bld|tex)-[a-z0-9-]+$/.test(t)||/^assets\/(characters|world)\/[A-Za-z0-9_\-]+\.png$/.test(t);
const PLAYER=t=>/(^|\/)(char|soft|bust|portrait)-her(-|\.)/.test(t);// the player keeps her own look (Daniel)
const isBackground=t=>/^assets\/world\/(bg|room)-[a-z0-9-]+\.png$/.test(t);
async function swap(kind,id,target,file){
 if(!ALLOWED(target))return note(kind,id,false,'"'+target+'" is not a picture the frame can swap (characters, world pictures and sprite slots only)');
 if(PLAYER(target))return note(kind,id,false,"the player's own look stays as it is (Daniel)");
 if(!safePath(file))return note(kind,id,false,'file path "'+file+'" is not allowed (a .png inside game/francis/)');
 const art=/^(prop|bld|tex)-/.test(target),orig=art?(window.ART||{})[target]:target;
 if(!orig)return note(kind,id,false,'the game has no sprite slot "'+target+'" yet: ask in messages/from-francis.md');
 const [a,b]=await Promise.all([loadImg(orig),loadImg(DIR+file)]);
 if(!a)return note(kind,id,false,'the game has no picture at '+orig+' to replace: ask in messages/from-francis.md');
 if(!b)return note(kind,id,false,'could not load game/francis/'+file);
 const W=b.naturalWidth,H=b.naturalHeight;
 if(isBackground(target)){const k=W/BG_W;if(W%BG_W||H%BG_H||H/BG_H!==k)return note(kind,id,false,'is '+W+'x'+H+'; a background must be 320x180 times a whole number (640x360, 1280x720)')}
 else if(W!==a.naturalWidth||H!==a.naturalHeight)return note(kind,id,false,'is '+W+'x'+H+'; it must be '+a.naturalWidth+'x'+a.naturalHeight+', the same as '+orig);
 if(art)ART_MAP[target]=DIR+file;else MAP[target]=DIR+file;Francis.swaps[target]={file:DIR+file,orig,kind,id};hook();
 return note(kind,id,true,'replaces '+orig)}
let hooked=false;
function hook(){if(hooked)return;hooked=true;
 // the world (rooms, people, sprite slots)
 const View=window.View;if(View&&View.img){const img=View.img,bad=View.imgBad,art=View.art;
  View.img=src=>img(MAP[src]||src);View.imgBad=src=>bad(MAP[src]||src);View.art=id=>ART_MAP[id]?img(ART_MAP[id]):art(id)}
 // mini-game backgrounds and tiles (games call MiniGames.lib.paint / pic at draw time)
 const L=window.MiniGames&&MiniGames.lib;if(L&&L.pic){const pic=L.pic,paint=L.paint;L.pic=src=>pic(MAP[src]||src);if(paint)L.paint=(c,src)=>paint(c,MAP[src]||src)}
 // talk portraits in the dialogue box (ui/parts/speaker.js sets them as a CSS background)
 const fix=el=>{const bg=el.style&&el.style.backgroundImage;if(!bg)return;const m=bg.match(/url\(["']?([^"')]+)["']?\)/);if(!m)return;
  const k=Object.keys(MAP).find(t=>m[1]===t||m[1].endsWith('/'+t));if(k)el.style.backgroundImage='url("'+MAP[k]+'")'};
 const scan=root=>{if(!root||!root.querySelectorAll)return;if(root.classList&&root.classList.contains('sp-fig'))fix(root);root.querySelectorAll('.sp-fig').forEach(fix)};
 if(window.MutationObserver&&document.documentElement){new MutationObserver(list=>{for(const m of list){if(m.type==='attributes'){if(m.target.classList&&m.target.classList.contains('sp-fig'))fix(m.target)}else m.addedNodes.forEach(scan)}})
  .observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['style']});scan(document.body)}}

/* ---------- mini-games ----------
   His file registers itself on the shared runner. While it loads, MiniGames.register only takes the name on his line,
   and the factory is wrapped: an error inside his game stops that game (she goes back to the town) instead of freezing. */
const SPOT_PLACE='old-town',RESERVED=['lot'];// the empty lot is kept for the world build
function freeSpots(){const pl=window.Places&&Places.get&&Places.get(SPOT_PLACE);return pl?pl.spots.filter(s=>!s.act&&!s.job&&!s.say&&RESERVED.indexOf(s.id)<0).map(s=>s.id):[]}
Francis.freeSpots=freeSpots;
function guard(name,factory){return function(){const g=factory.apply(this,arguments);if(!g||typeof g!=='object')return g;let broke=false;
 // the runner calls these without asking first: a game that leaves one out gets a harmless stand-in
 const nop=()=>{};['init','update','draw','drawHelp'].forEach(k=>{if(typeof g[k]!=='function')g[k]=nop});if(typeof g.accepts!=='function')g.accepts=()=>true;
 if(!g.cfg)g.cfg={warm:2,rush:6};if(!(g.minWords>0))g.minWords=3;if(!(g.maxWords>0))g.maxWords=8;if(!g.title)g.title=String(name).toUpperCase();
 Object.keys(g).forEach(k=>{const f=g[k];if(typeof f!=='function')return;g[k]=function(){try{return f.apply(this,arguments)}catch(e){
  if(!broke){broke=true;note('game',name,false,'stopped while playing: '+(e&&e.message||e));setTimeout(()=>{try{MiniGames.stop()}catch(x){}},0)}}}});return g}}
async function game(it){const id=it.game;
 if(!window.MiniGames||!MiniGames.register)return note('game',id,false,'the mini-game runner is not loaded');
 if(typeof id!=='string'||!/^[a-z][a-z0-9-]*$/.test(id))return note('game',String(id),false,'a game name is small letters, numbers and dashes');
 if(MiniGames.has(id))return note('game',id,false,'"'+id+'" is already the name of a game of ours: pick another name');
 if(!safePath(it.file)||!/\.js$/.test(it.file))return note('game',id,false,'file path "'+it.file+'" is not allowed (a .js inside game/francis/)');
 const reg=MiniGames.register;let other='';
 MiniGames.register=function(name,factory){if(name!==id){other=name;return}return reg.call(MiniGames,name,guard(name,factory))};
 let ok;try{ok=await loadScript(it.file)}finally{MiniGames.register=reg}
 if(!ok)return note('game',id,false,'could not load game/francis/'+it.file);
 if(!MiniGames.has(id))return note('game',id,false,other?'the file registers "'+other+'", not "'+id+'"':'the file did not call MiniGames.register("'+id+'", ...) (or it has an error)');
 if(it.title&&MiniGames.titles&&!MiniGames.titles[id])MiniGames.titles[id]=String(it.title);
 const D=window.DATA&&DATA.WORDS,words=(it.words||[]).map(String).filter(w=>!D||D[w]),dropped=(it.words||[]).filter(w=>D&&!D[w]);
 Francis.games[id]={title:it.title||id,words,where:it.where||''};
 if(dropped.length)note('game',id,true,'not in the word list, left out: '+dropped.join(', '));
 if(!it.where||PLAYGROUND)return note('game',id,true,it.where?'loaded (in the game it is offered at "'+it.where+'")':'loaded; add where: to offer it in Old Town');
 if(freeSpots().indexOf(it.where)<0)return note('game',id,false,'"'+it.where+'" is not a free spot in Old Town. Free spots: '+freeSpots().join(', '));
 if(words.length<4)return note('game',id,false,'needs at least 4 words from the word list to be offered in town');
 if(!window.Jobs||!Jobs.add)return note('game',id,false,'jobs are not loaded, so it can\'t be offered in town');
 Jobs.add({id:'francis-'+id,place:SPOT_PLACE,at:{spot:it.where},pay:false,title:String(it.title||id),boss:String(it.host||it.title||''),voice:it.voice||'nar',game:id,words,
  offer:String(it.offer||'Do you want to play '+(it.title||'a game')+'?'),yes:"Yes, let's go!",no:'Not today, sorry.'});
 return note('game',id,true,'offered at "'+it.where+'" in Old Town')}

/* ---------- rooms ----------
   Francis.room(id, def), called from his rooms/<id>/room.js. Everything in picture pixels on the 640x360 room:
     shell   'rooms/<id>/shell.png': walls and floor only, 640x360 (or 1280x720: then pieces are drawn at half size too)
     floor   [x0,y0,x1,y1]: where her feet may go. Must reach the door gap at the bottom middle (x 288-352, y 344 down)
     pieces  [{id, pic, x, y}]: x, y = the picture's top-left. Standing pieces sort with people and block her on their
             bottom foot pixels (default 24). flat:true = lies on the floor (rugs: she walks over it), wall:true = on the
             back wall (drawn behind everyone), walk:true = stands but never blocks (a hanging lamp, a plant she brushes past)
     host    [x,y]: where the shopkeeper stands (default: the game's own spot). In the café, clinic, Lumi and the shop the
             shopkeeper is the big talk portrait: y is where its bottom edge sits, so hide that edge behind your counter
     talk    [x0,y0,x1,y1]: where she stands to talk to them (default: the game's own)
     scale   how big people are drawn, 1 to 2 (default 1: an adult is 64 px, the look rules' size) */
const pending={};
Francis.room=function(id,def){pending[id]=def};
const mu=a=>a.map(v=>Math.round(v/2));
async function room(it){const id=it.room;
 if(typeof id!=='string'||!/^[a-z][a-z0-9-]*$/.test(id))return note('room',String(id),false,'a room name is small letters, numbers and dashes');
 if(!safePath(it.file)||!/\.js$/.test(it.file))return note('room',id,false,'file path "'+it.file+'" is not allowed (a .js inside game/francis/)');
 if(!await loadScript(it.file))return note('room',id,false,'could not load game/francis/'+it.file);
 const def=pending[id];delete pending[id];
 if(!def||typeof def!=='object')return note('room',id,false,'the file did not call Francis.room("'+id+'", {...})');
 if(!window.Rooms||!Rooms.ROOM)return note('room',id,false,'the rooms engine is not loaded');
 if(id==='home'&&!PLAYGROUND)return note('room',id,true,"her bedroom shows in the playground; Claude's side wires the bed, wardrobe and sleep spots before it goes in the game");
 try{
  if(!safePath(def.shell))throw 'shell must be a .png inside game/francis/';
  const shell=await loadImg(DIR+def.shell);if(!shell)throw 'could not load the shell game/francis/'+def.shell;
  const k=shell.naturalWidth/ROOM_W;if(shell.naturalWidth%ROOM_W||shell.naturalHeight!==ROOM_H*k)throw 'the shell is '+shell.naturalWidth+'x'+shell.naturalHeight+'; it must be 640x360 or 1280x720';
  const f=def.floor;if(!Array.isArray(f)||f.length!==4||f.some(v=>typeof v!=='number'))throw 'floor must be [x0, y0, x1, y1]';
  const pieces=[];
  for(const p of def.pieces||[]){if(!p||!safePath(p.pic))throw 'piece '+(p&&p.id||'?')+': pic must be a .png inside game/francis/';
   const im=await loadImg(DIR+p.pic);if(!im)throw 'could not load piece game/francis/'+p.pic;
   const w=Math.round(im.naturalWidth/k),h=Math.round(im.naturalHeight/k),x=+p.x||0,y=+p.y||0;
   pieces.push({id:p.id||p.pic,src:DIR+p.pic,x,y,w,h,flat:!!p.flat,wall:!!p.wall,walk:!!p.walk||!!p.flat||!!p.wall,foot:Math.min(h,p.foot>0?+p.foot:24),base:p.base>0?+p.base:y+h})}
  const old=Rooms.ROOM[id]||{},pl=window.Places&&Places.get&&Places.get(SPOT_PLACE),b=pl&&pl.B&&pl.B.find(x=>x.id===id);
  const R={pic:DIR+def.shell,scale:Math.max(1,Math.min(2,+def.scale||1)),francis:{pieces},npc:old.npc||(b&&b.npc)||null,
   floor:mu(f),solid:pieces.filter(p=>!p.walk).map(p=>mu([p.x,p.base-p.foot,p.x+p.w,p.base])),
   // the game's own room drew its counter again over the shopkeeper; this 1-pixel strip of the shell keeps that step harmless
   front:[0,0,1,1,-1e9],people:def.people===false?[]:(old.people||[])};
  if(old.host)R.host=Object.assign({},old.host);if(old.roam)R.roam=old.roam.slice();if(old.talk)R.talk=old.talk.slice();if(old.arrow)R.arrow=old.arrow.slice();
  if(Array.isArray(def.host)){const[hx,hy]=mu(def.host);R.host=Object.assign(R.host||{},{x:hx,y:hy});R.arrow=[hx,Math.max(8,hy-64*R.scale/2)];
   if(R.host.bust)R.host.base=Math.round(def.host[1]);delete R.roam}
  if(!R.host&&R.npc){R.host={x:160,y:100};R.arrow=[160,36]}
  if(Array.isArray(def.talk))R.talk=mu(def.talk);else if(!R.talk&&R.host)R.talk=[R.host.x-40,R.host.y+12,R.host.x+40,R.host.y+40];
  // her feet must reach the door gap (map units: x 144-176, the front wall from y 172)
  const free=(x,y)=>{const F=R.floor;if(x-4<F[0]||x+4>F[2]||y-6<F[1]||y>F[3])return false;for(const s of R.solid)if(x+4>s[0]&&x-4<s[2]&&y>s[1]&&y-6<s[3])return false;return true};
  if(!free(160,172))throw 'her feet can\'t reach the door: the floor must go down to y 344 or more at x 300-340, with nothing standing there';
  if(R.talk&&!free((R.talk[0]+R.talk[2])/2,(R.talk[1]+R.talk[3])/2))throw 'the talk spot is not on free floor';
  // the game's own customers stay only where his furniture leaves room for them
  R.people=R.people.filter(p=>free(p.x,p.y));
  Rooms.ROOM[id]=R;roomHooks();Francis.rooms[id]={def,old:Object.keys(old).length?old:null};
  return note('room',id,true,(Object.keys(old).length?'replaces the game\'s own room':'new room')+', '+pieces.length+' pieces')}
 catch(e){return note('room',id,false,typeof e==='string'?e:'error: '+(e&&e.message||e))}}
let roomsHooked=false;
function roomHooks(){if(roomsHooked||!window.Rooms)return;roomsHooked=true;const View=window.View,g0=Rooms.drawGround,q0=Rooms.queue;
 const draw=(c,p)=>{const im=View.img(p.src);if(im){View.screen(c);c.drawImage(im,p.x,p.y,p.w,p.h)}};
 Rooms.drawGround=function(c,kind){const r=g0.apply(this,arguments),R=Rooms.ROOM[kind];if(R&&R.francis){try{R.francis.pieces.forEach(p=>{if(p.wall)draw(c,p)});R.francis.pieces.forEach(p=>{if(p.flat)draw(c,p)})}catch(e){View.err(e)}}return r};
 Rooms.queue=function(c,kind,t,P){const r=q0.apply(this,arguments),R=Rooms.ROOM[kind];if(!R||!R.francis)return r;
  try{R.francis.pieces.forEach(p=>{if(!p.flat&&!p.wall)View.queue(p.base/2,cc=>draw(cc,p))});
   // a shopkeeper without a big talk portrait stands behind the counter as a walking figure
   if(R.npc&&!(R.host&&R.host.bust)&&window.Actors){const q=Rooms.npcAt(kind,t,P);View.queue(q.y,cc=>Actors.draw(cc,R.npc,q.x,q.y,{dir:q.dir,moving:q.moving,step:q.step,seed:3}))}}
  catch(e){View.err(e)}return r}}

/* ---------- people: the people kit is three picture swaps ---------- */
async function person(it){const who=it.person;
 if(typeof who!=='string'||!/^[a-z][a-z0-9-]*$/.test(who))return note('person',String(who),false,'a person is named like the game names them (nurse, driver, clerk ...)');
 const jobs=[];
 if(it.portrait)jobs.push(swap('person',who+' portrait','assets/characters/soft-'+who+'.png',it.portrait));
 if(it.walk)jobs.push(swap('person',who+' walk','assets/characters/char-'+who+'-walk.png',it.walk));
 if(it.talk)jobs.push(swap('person',who+' talk','assets/characters/char-'+who+'-talk.png',it.talk));
 if(!jobs.length)return note('person',who,false,'give portrait:, walk: or talk:');
 return Promise.all(jobs)}

/* ---------- read the list ---------- */
async function one(it){try{
 if(!it||typeof it!=='object')return note('list','?',false,'each line is {...}');
 if(it.game)return await game(it);
 if(it.room)return await room(it);
 if(it.person)return await person(it);
 if(it.background){const n=String(it.background);return await swap('background',n,'assets/world/bg-'+n+'.png',it.file)}
 if(it.thing){const n=String(it.thing);return await swap('thing',n,/^(prop|bld|tex)-/.test(n)?n:'prop-'+n,it.file)}
 if(it.swap)return await swap('swap',String(it.swap),String(it.swap),it.file);
 return note('list',JSON.stringify(it).slice(0,60),false,'a line needs game:, room:, person:, background:, thing: or swap:')}
 catch(e){return note('list',String(it&&(it.game||it.room||it.person||it.background||it.thing||it.swap)),false,'error: '+(e&&e.message||e))}}
// One at a time: a game's register guard must only see its own file.
Francis.ready=(async function(){const L=Array.isArray(window.FRANCIS_LIST)?window.FRANCIS_LIST:[];Francis.list=L;
 await new Promise(r=>document.readyState==='loading'?document.addEventListener('DOMContentLoaded',r,{once:true}):r());
 for(const it of L)await one(it);return Francis.status})();
})();
