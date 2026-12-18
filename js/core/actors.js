/* EnglishTown: people and the cat, drawn from the 48x64 character sheets in assets/characters/.
   Three looks: idle (standing, blinks now and then), walk (only while moving) and talk (mouth moves
   while that person's line is being said). Walk sheets: rows down, left, right, up, 4 frames each.
   Talk sheets: idle, blink, talk, talk-wide, facing the front.
   Positions are feet positions in map units (16 per tile). Plain script, registers window.Actors.
   Needs js/core/view.js; wraps Snd.say (js/audio.js) to know who is speaking. */
(function(){
'use strict';
const View=window.View,Pix=window.Pix;
const Actors={};window.Actors=Actors;
const DIRS={down:0,left:1,right:2,up:3};
// who → sheets. A person without a walk sheet stands still behind a counter or at a stop.
const WHO={her:{walk:1,talk:1},him:{walk:1,talk:1},companion:{walk:1,talk:1,small:1},barista:{walk:1,talk:1},clerk:{walk:1,talk:1},driver:{walk:1,talk:1},nurse:{walk:1,talk:1},waiter:{walk:1,talk:1},'boutique-owner':{walk:1,talk:1}};
// Townspeople with walk and talk sheets (alive.js and places/visits.js also register them; listed here so they load at start).
['grandma','office-man','student','passer-bo','passer-lee','passer-lily'].forEach(id=>{WHO[id]={walk:1,talk:1}});
// She carries him piggyback (art thread, 16 Dec): one sheet of the pair, frames 48x72 (fh), feet on the bottom line.
WHO['her-carry']={walk:1,fh:72};
Actors.WHO=WHO;
// Which shop voice belongs to which person on screen (D.SHOPS[id].voice → person).
Actors.BY_SHOP={cafe:'barista',clinic:'nurse',mart:'clerk',lumi:'boutique-owner',bus:'driver'};
const path=(who,kind)=>'assets/characters/char-'+who+'-'+kind+'.png';
// Her dressed sheet (game/dress/paperdoll.js) when she has changed her look; her own picture otherwise.
const sheet=(who,kind)=>{if(who==='her'&&Actors.dressed){const d=Actors.dressed(kind);if(d)return d}return WHO[who]&&WHO[who][kind]?View.img(path(who,kind)):null};
// Ask for every sheet at start, so nobody shows as a stand-in while the picture is still on its way (phone over the network).
Actors.preload=()=>{for(const w in WHO)for(const k of['walk','talk'])if(WHO[w][k])View.img(path(w,k))};
setTimeout(Actors.preload,0);

/* ---------- who is speaking ---------- */
const talking={};// who → until (seconds)
const now=()=>performance.now()/1000;
Actors.speak=function(who,text,secs){if(!who)return;talking[who]=now()+(secs||Math.max(.9,String(text||'').length*.065))};
Actors.quiet=function(who){if(who)delete talking[who]};
Actors.isTalking=who=>(talking[who]||0)>now();
Actors.voiceOwner=null;// set by main.js: voice key → person
function wrapSnd(){const S=window.Snd;if(!S||S.__actors)return;S.__actors=true;const say=S.say;
 S.say=function(text,voice){const who=Actors.voiceOwner?Actors.voiceOwner(voice):null,t0=now();if(who)Actors.speak(who,text);const p=say.apply(S,arguments);
  // With real sound, the mouth stops when the line ends. Muted, it moves for about as long as the line would take.
  if(who&&p&&p.then)p.then(()=>{if(now()-t0>.4)Actors.quiet(who)});return p}}
if(window.Snd)wrapSnd();else window.addEventListener('DOMContentLoaded',wrapSnd);

/* ---------- drawing ----------
   o: {dir, moving, step, talk, seed}. Feet at (ux,uy). Draws the floor shadow too, unless o.noShadow. */
Actors.frame=function(who,o){o=o||{};const t=now(),dir=o.dir||'down',w=WHO[who]||{};
 const talk=o.talk!=null?o.talk:Actors.isTalking(who);
 if(o.moving&&w.walk)return{kind:'walk',i:DIRS[dir]*4+(Math.floor(o.step||0)%4)};
 if(talk&&w.talk&&(dir==='down'||!w.walk)){const seq=[0,2,3,2];return{kind:'talk',i:seq[Math.floor(t*7)%4]}}
 // Idle: blink for a moment every few seconds (each person on their own beat).
 if(w.talk&&(dir==='down'||!w.walk)){const ph=(t+(o.seed||0)*1.7)%4.2;return{kind:'talk',i:ph<.14?1:0}}
 return{kind:'walk',i:DIRS[dir]*4}};
Actors.draw=function(c,who,ux,uy,o){o=o||{};View.at(c,ux,uy);if(View.actorScale>1)c.scale(View.actorScale,View.actorScale);/* painted rooms draw people bigger */const t=now();
 if(!o.noShadow){const s=WHO[who]&&WHO[who].small;View.oval(c,0,-1,s?11:14,s?3:4,.38)}
 const f=Actors.frame(who,o),im=sheet(who,f.kind);
 const FH=(WHO[who]&&WHO[who].fh)||64;
 if(im){const cols=(im.naturalWidth||im.width)/48|0,sx=(f.i%cols)*48,sy=Math.floor(f.i/cols)*FH;let flip=false;
  // Standing still, people breathe: the body above the waist sinks 1 px and comes back on a slow beat, each on their own.
  const br=FH===64&&!o.moving&&!o.still&&!View.still()&&((t+(o.seed||0)*1.3)%3.4)<1.5?1:0;
  if(br){c.drawImage(im,sx,sy+WAIST,48,64-WAIST,-24,-63+WAIST,48,64-WAIST);c.drawImage(im,sx,sy,48,WAIST,-24,-62,48,WAIST);c.translate(0,1)}
  else c.drawImage(im,sx,sy,48,FH,-24,-FH+1,48,FH);}
 // The stand-in figure only when the sheet is missing or failed; while it is still loading, draw nothing for a moment.
 else if(!(WHO[who]&&WHO[who][f.kind])||View.imgBad(path(who,f.kind)))fallback(c,who,o);else{View.world(c);return f}
 if(o.after)o.after(c,f);View.world(c);return f};
const WAIST=40;// sprite row where the legs start
// Simple stand-in figure if a sheet is missing: a body, a head, the right height.
function fallback(c,who,o){const small=WHO[who]&&WHO[who].small;if(small){Pix.ellipse(c,0,-10,10,8,'#f3f5f6');Pix.disc(c,6,-20,6,'#f3f5f6');return}
 Pix.r(c,-8,-60,16,16,'#3b2418');Pix.r(c,-6,-54,12,12,'#f5d2b8');Pix.r(c,-9,-42,18,22,o.col||'#ce2e32');Pix.r(c,-8,-20,7,19,'#3d6895');Pix.r(c,1,-20,7,19,'#3d6895')}

/* ---------- what she wears, drawn over her sprite ----------
   Head top is row 3 of the frame, face centre about x 24. Side views shift the face. */
const HEAD={down:[24,3],up:[23,3],left:[21,3],right:[26,3]};
Actors.worn=function(c,worn,dir,step,moving){if(!worn||!worn.length)return;const K=Pix.K,R=Pix.r;dir=dir||'down';const[hx,ht]=HEAD[dir];const bob=moving&&(Math.floor(step||0)%2)?1:0;
 const X=hx-24,Y=ht-63+bob;// frame row 3 → this y
 const has=id=>worn.includes(id);
 if(has('scarf')){const sy=Y+23,cx=X+(dir==='left'?-1:dir==='right'?1:0);R(c,cx-8,sy,16,4,K);R(c,cx-7,sy+1,14,2,'#f1d413');R(c,cx-7,sy+1,14,1,'#faeb66');if(dir!=='up'){const tx=dir==='left'?cx-6:cx+1;R(c,tx,sy+3,5,7,K);R(c,tx+1,sy+3,3,6,'#f1d413');R(c,tx+1,sy+8,3,1,'#c0861a')}}
 if(has('bagb')){const sx=dir==='left'?X-12:X+9;R(c,sx+3,Y+26,2,14,'#1d4a94');R(c,sx-1,Y+38,11,10,K);R(c,sx,Y+39,9,8,'#2f6fd0');R(c,sx,Y+39,9,2,'#5a8fe0');R(c,sx+3,Y+42,3,2,'#f1d413')}
 if(has('shades')&&!has('kucci')&&dir!=='up'){const ey=Y+13;if(dir==='down'){R(c,X-10,ey,20,2,K);R(c,X-9,ey+1,8,5,K);R(c,X+1,ey+1,8,5,K);R(c,X-8,ey+2,6,3,'#3a3a40');R(c,X+2,ey+2,6,3,'#3a3a40');R(c,X-7,ey+2,2,1,'#8c8f92');R(c,X+3,ey+2,2,1,'#8c8f92')}
  else{const sx=dir==='left'?X-11:X+3;R(c,sx,ey,9,2,K);R(c,sx+(dir==='left'?0:2),ey+1,7,5,K);R(c,sx+(dir==='left'?1:3),ey+2,5,3,'#3a3a40');R(c,dir==='left'?sx+8:sx-6,ey,7,1,K)}}
 if(has('kucci')&&dir!=='up'){const ey=Y+13,T='#8a4a2a',L='rgba(255,214,224,.22)',rim=(x,y,w,h)=>{R(c,x,y,w,1,K);R(c,x,y+h-1,w,1,K);R(c,x,y,1,h,K);R(c,x+w-1,y,1,h,K);R(c,x+1,y+1,w-2,h-2,L)};// January's prize, the Kucci glasses: thin frames as wide as her face, near-clear lenses so her eyes show
  if(dir==='down'){rim(X,ey+1,5,4);rim(X+6,ey+1,5,4);R(c,X,ey+1,5,1,T);R(c,X+6,ey+1,5,1,T);R(c,X+5,ey+2,1,1,K)}// over her face, which sits right of X in her front frames
  else{const sx=dir==='left'?X-11:X+3;R(c,sx,ey,9,2,K);R(c,sx+1,ey,7,1,T);rim(sx+(dir==='left'?0:2),ey+1,7,5);R(c,dir==='left'?sx+8:sx-6,ey,7,1,T)}}
 if(has('flower')){const fx=dir==='right'?X-9:dir==='left'?X+5:X+8,fy=Y+4;R(c,fx-1,fy,5,6,'#ff8fc7');R(c,fx-2,fy+1,7,4,'#ff8fc7');R(c,fx,fy+2,3,2,'#f1d413');R(c,fx-2,fy+1,1,1,'#d65a98')}
 if(has('beret')){const bx=X+(dir==='left'?-2:dir==='right'?2:0),by=Y-2;// a soft round beret on the top of her head, tilted a little
  R(c,bx-12,by+2,24,6,K);R(c,bx-10,by,20,2,K);R(c,bx-11,by+1,22,6,'#c62a2f');R(c,bx-9,by+1,12,2,'#e05a50');R(c,bx-12,by+7,24,3,K);R(c,bx-11,by+7,22,2,'#a3202c');R(c,bx+1,by-3,3,3,K);R(c,bx+2,by-2,1,2,'#c62a2f')}};
})();
