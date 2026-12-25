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
// The same people in other clothes (tools/looks.py: char-look-<n>-walk/talk.png, recoloured from the sheets above), so no two
// people in town look the same (Daniel, 18 Dec: "THERE ARE 2 OLD GUYS HERE") and random people can walk the streets.
for(let n=1;n<=12;n++)WHO['look-'+n]={walk:1,talk:1};
// Named people whose sprite now matches their face (tools/people_looks.py, Daniel 18 Dec): Mr Wu grey-haired, Farmer Jo in his straw hat, May in the shop's polo.
['wu','jo','may'].forEach(id=>{WHO[id]={walk:1,talk:1}});
// She carries him piggyback (art thread, 16 Dec): one sheet of the pair, frames 48x72 (fh), feet on the bottom line.
WHO['her-carry']={walk:1,fh:72};
Actors.WHO=WHO;
// Another world's people (tools/costume.py): a month's cast file names its sheets here (Actors.world(4,['tang-feng',...])). They
// are asked for only when somebody is drawn, or all at once when that month goes live, so the other months load nothing more.
const WORLDS={};
Actors.world=function(month,ids){WORLDS[month]=(WORLDS[month]||[]).concat(ids);ids.forEach(id=>{if(!WHO[id])WHO[id]={walk:1,talk:1,world:month}})};
// The world's clothes on Chloe and Daniel, for the whole month: DATA.LEVEL.costume={her:'tang-her',him:'tang-him'} (set by the
// month's level file). Her modern hat, bag and scarf stay off then. Without it (January to March) nothing changes.
const costume=who=>{const L=window.DATA&&DATA.LEVEL&&DATA.LEVEL.costume,id=L&&L[who];return id&&WHO[id]&&!View.imgBad(path(id,'walk'))?id:null};
Actors.costume=costume;
// Which shop voice belongs to which person on screen (D.SHOPS[id].voice → person).
Actors.BY_SHOP={cafe:'barista',clinic:'nurse',mart:'may',lumi:'boutique-owner',bus:'driver'};
const path=(who,kind)=>'assets/characters/char-'+who+'-'+kind+'.png';
// Her dressed sheet (game/dress/paperdoll.js) when she has changed her look; her own picture otherwise.
const sheet=(who,kind)=>{const cos=costume(who);if(cos)return View.img(path(cos,kind));if(who==='her'&&Actors.dressed){const d=Actors.dressed(kind);if(d)return d}return WHO[who]&&WHO[who][kind]?View.img(path(who,kind)):null};
// Ask for every sheet at start, so nobody shows as a stand-in while the picture is still on its way (phone over the network).
Actors.preload=()=>{const live=window.DATA&&DATA.LEVEL&&DATA.LEVEL.month;for(const w in WHO)for(const k of['walk','talk'])if(WHO[w][k]&&(!WHO[w].world||WHO[w].world===live))View.img(path(w,k))};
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
 const f=Actors.frame(who,o),im=o.worn&&who==='her'&&!costume('her')?Actors.under(sheet(who,f.kind),o.worn,f.kind):sheet(who,f.kind);
 const FH=(WHO[costume(who)||who]||{}).fh||64;
 if(im){const cols=(im.naturalWidth||im.width)/48|0,sx=(f.i%cols)*48,sy=Math.floor(f.i/cols)*FH;let flip=false;
  // Standing still, people breathe: the body above the waist sinks 1 px and comes back on a slow beat, each on their own.
  const br=FH===64&&!o.moving&&!o.still&&!View.still()&&((t+(o.seed||0)*1.3)%3.4)<1.5?1:0;
  if(br){c.drawImage(im,sx,sy+WAIST,48,64-WAIST,-24,-63+WAIST,48,64-WAIST);c.drawImage(im,sx,sy,48,WAIST,-24,-62,48,WAIST);c.translate(0,1)}
  else c.drawImage(im,sx,sy,48,FH,-24,-FH+1,48,FH);}
 // The stand-in figure only when the sheet is missing or failed; while it is still loading, draw nothing for a moment.
 else if(!(WHO[who]&&WHO[who][f.kind])||View.imgBad(path(who,f.kind)))fallback(c,who,o);else{View.world(c);return f}
 if(o.after)o.after(c,f);View.world(c);return f};
const WAIST=40;// sprite row where the legs start
// Under a hat her hair doesn't show above the crown: her sheet once more, without the pixels of wear-<hat>-off.png (tools/wear_gen.py),
// kept until her look or her hat changes. (row, col): where one single frame of hers comes from (the wardrobe's mirror).
let tucked={};
Actors.under=function(im,worn,kind,row,col){const hat=worn&&['cap','hat','beret'].find(id=>worn.includes(id));if(!im||!hat)return im;
 const off=View.img('assets/characters/wear-'+hat+'-off.png');if(!off||!View.img('assets/characters/wear-'+hat+'.png'))return im;
 const key=kind+'|'+hat,W=im.naturalWidth||im.width,H=im.naturalHeight||im.height;if(row==null&&tucked[key]&&tucked[key].of===im)return tucked[key].cv;
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');c.drawImage(im,0,0);c.globalCompositeOperation='destination-out';
 if(kind==='walk'&&row==null)c.drawImage(off,0,0);else for(let x=0;x<W;x+=48)c.drawImage(off,(col|0)*48,(row|0)*64,48,64,x,0,48,64);
 if(row==null)tucked[key]={of:im,cv};return cv};
// Simple stand-in figure if a sheet is missing: a body, a head, the right height.
function fallback(c,who,o){const small=WHO[who]&&WHO[who].small;if(small){Pix.ellipse(c,0,-10,10,8,'#f3f5f6');Pix.disc(c,6,-20,6,'#f3f5f6');return}
 Pix.r(c,-8,-60,16,16,'#3b2418');Pix.r(c,-6,-54,12,12,'#f5d2b8');Pix.r(c,-9,-42,18,22,o.col||'#ce2e32');Pix.r(c,-8,-20,7,19,'#3d6895');Pix.r(c,1,-20,7,19,'#3d6895')}

/* ---------- what she wears, drawn over her sprite ----------
   Everything here is placed in frame pixels (her 48x64 frame: head top about row 4, eyes row 18, neck rows 24 to 27,
   hips row 39), measured on her sheet for each way she faces, and moves down 1 px on the walk's lower steps.
   Realism review (Daniel, 18 Dec: "not only the hair but all the accessories"): hats sit down on the head instead of
   floating above it, glasses sit on the eyes with their arm back to the ear, the scarf wraps the neck (under long
   hair from behind), bags hang at the hip on a strap across the body, the bow is tied where the hair is tied. */
const HEAD={down:[24,3],up:[23,3],left:[21,3],right:[26,3]};
// One letter per pixel; '.' is see-through.
function pic(c,x,y,rows,pal){rows.forEach((row,j)=>{for(let i=0;i<row.length;i++){const col=pal[row[i]];if(col)Pix.r(c,x+i,y+j,1,1,col)}})}
const FLOWER={K:'#5a1f3e',P:'#ffc2df',p:'#ff8fc7',d:'#d65a98',y:'#f1d413'},SCARF={K:'#4a3410',y:'#f1d413',Y:'#faeb66',d:'#c0861a'},
 BERET={K:'#2a0c10',r:'#c62a2f',L:'#e05a50',d:'#a3202c'},BOW={K:'#5a1f3e',P:'#ffc4dc',p:'#f07aa8',d:'#b0406e'},
 CAP={K:'#2a1a12',C:'#d2483c',L:'#ec7a6a',D:'#8f2a26',W:'#fbf6ee'},HAT={K:'#3a2a10',Y:'#f5d55a',L:'#fff1b8',D:'#c9a232',R:'#d2483c',r:'#9a2a26'},
 BAGS={bagb:{K:'#1a2238',C:'#2f6fd0',L:'#5a8fe0',D:'#1d4a94',Y:'#f1d413'},bagr:{K:'#2a1014',C:'#c8323a',L:'#e8636a',D:'#8a1f26',Y:'#f1d413'}};
// where things go, per way she faces (frame pixels)
const SKULL={down:{cx:24.5,w:23,top:3},up:{cx:23.5,w:21,top:3},left:{cx:22.5,w:23,top:3},right:{cx:25.5,w:23,top:3}};
const EYES={down:[[22,17],[29,17]],left:[[14,17]],right:[[29,17]]};// top-left of each lens
const TIE={down:[15,5],up:[19,4],left:[25,4],right:[15,4]};// the bow, on the hair's tie
const NECK={down:[20,24,13],up:[17,24,13],left:[14,24,11],right:[22,24,11]};// x, y, width of the scarf's wrap
const BAG={down:{s:[21,28],b:[29,38]},up:{s:[29,28],b:[11,38]},left:{s:[20,28],b:[19,38]},right:{s:[27,28],b:[21,38]}};
// a dome (cap or hat crown): rows top..bot, as wide as w at the bottom, outlined, lit on the upper left
function dome(c,o,cx,w,top,bot,col,lit,dark,K){for(let y=top;y<=bot;y++){const k=(y-top+1)/(bot-top+1),hw=Math.max(2,Math.round(w/2*Math.sqrt(1-(1-k)*(1-k)))),x0=Math.round(cx-hw),x1=Math.round(cx+hw)-1;
  for(let x=x0;x<=x1;x++){const edge=y===top||x===x0||x===x1;let p=edge?K:(y===bot?dark:col);if(!edge&&y<top+3&&x<cx-1&&x>x0+1)p=lit;Pix.r(c,o[0]+x,o[1]+y,1,1,p)}}}
function line(c,o,a,b,col){let[x0,y0]=a;const[x1,y1]=b,n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));for(let i=0;i<=n;i++)Pix.r(c,o[0]+Math.round(x0+(x1-x0)*i/n),o[1]+Math.round(y0+(y1-y0)*i/n),1,1,col)}
const LONG_BACK=['pony','hair-long','hair-braid'];// hair that hangs over the back of her neck
// Gemini's drawings of each thing on her (tools/wear_gen.py -> assets/characters/wear-<id>.png, her walk sheet's layout,
// Daniel 19 Dec: the code drawings "look pixelated"). Drawn frame for frame over her; the code drawings below are only
// the stand-in while a picture loads or if one is missing.
const WEAR_ORDER=['bagb','bagr','scarf','glasses','shades','kucci','flower','hairpin','sunpin','shellclip','bow','blueribbon','beret','cap','hat'];// (hairpin, sunpin, shellclip, blueribbon: April's to July's prizes, tools/hair_things.py)
Actors.worn=function(c,worn,dir,step,moving){if(!worn||!worn.length||costume('her'))return;dir=dir||'down';if(!SKULL[dir])dir='down';const bob=moving&&(Math.floor(step||0)%2)?1:0;
 const hatOn=worn.includes('cap')||worn.includes('hat')||worn.includes('beret'),row={down:0,left:1,right:2,up:3}[dir],col=moving?Math.floor(step||0)%4:0,drawn={};
 for(const id of WEAR_ORDER){if(!worn.includes(id)||((id==='bow'||id==='blueribbon')&&hatOn))continue;const im=View.img('assets/characters/wear-'+id+'.png');if(im){c.drawImage(im,col*48,row*64,48,64,-24,-63,48,64);drawn[id]=1}}
 const o=[-24,-63+bob],X=HEAD[dir][0]-24,Y=HEAD[dir][1]-63+bob,has=id=>worn.includes(id)&&!drawn[id],side=dir==='left'?-1:dir==='right'?1:0;
 const S=window.ET&&ET.S&&ET.S(),hair=(S&&S.look&&S.look.hair)||'pony';
 // bags first: the strap goes over her shoulder and across her body, the bag hangs at her hip
 for(const id of['bagb','bagr'])if(has(id)){const P=BAGS[id],g=BAG[dir];line(c,o,g.s,[g.b[0]+(dir==='up'?6:2),g.b[1]],P.D);line(c,o,[g.s[0]+1,g.s[1]],[g.b[0]+(dir==='up'?7:3),g.b[1]],P.K);
  pic(c,o[0]+g.b[0],o[1]+g.b[1],['.KKKKKK.','KLLLLLLK','KCCCCCCK','KDDDDDDK','KCCYYCCK','KCCCCCCK','.KKKKKK.'],P)}
 if(has('scarf')){const[nx,ny,nw]=NECK[dir],P=SCARF,back=dir==='up'&&LONG_BACK.includes(hair);
  for(let j=0;j<4;j++)for(let i=0;i<nw;i++){if((j===0||j===3)&&(i===0||i===nw-1))continue;const mid=i>3&&i<nw-4;if(back&&mid&&j<3)continue;
   const edge=j===0||j===3||i===0||i===nw-1;Pix.r(c,o[0]+nx+i,o[1]+ny+j,1,1,edge?P.K:(j===2?P.d:((i+j)%3?P.y:P.Y)))}
  if(dir!=='up'){const tx=dir==='down'?nx+nw-6:dir==='left'?nx+1:nx+nw-6;pic(c,o[0]+tx,o[1]+ny+3,['KyyyK','KyYyK','KyyyK','KyYyK','KdddK','.d.d.'],P)}}
 // the gold name badge, pinned small on her top: seen only from the front
 if(has('badge')&&dir==='down'){Pix.r(c,o[0]+28,o[1]+33,4,1,'#faeb66');Pix.r(c,o[0]+28,o[1]+34,4,1,'#e8bc42');Pix.r(c,o[0]+28,o[1]+35,4,1,'#4a2c26')}
 // glasses on the eyes: two lenses from the front, one from the side with its arm back to the ear
 const specs=(lens,rim,frame,big)=>{if(dir==='up')return;const w=big?6:5,h=big?5:4;EYES[dir].forEach(([ex,ey])=>{const x=o[0]+ex-(big?1:0),y=o[1]+ey;
   Pix.r(c,x,y,w,1,frame);Pix.r(c,x,y+h-1,w,1,rim);Pix.r(c,x,y,1,h,rim);Pix.r(c,x+w-1,y,1,h,rim);Pix.r(c,x+1,y+1,w-2,h-2,lens);if(big)Pix.r(c,x+1,y+1,2,1,'#8c8f92')});
  if(dir==='down')Pix.r(c,o[0]+27,o[1]+18,2,1,rim);else if(dir==='left')Pix.r(c,o[0]+19+(big?0:0),o[1]+18,4,1,frame);else Pix.r(c,o[0]+25,o[1]+18,4,1,frame)};
 if(has('kucci'))specs('rgba(255,214,224,.22)','#2a1a12','#8a4a2a');
 else if(has('shades'))specs('#2e2e36','#111114','#111114',true);
 else if(has('glasses'))specs('rgba(220,236,255,.28)','#2a1a12','#2a1a12');
 if(has('flower')){// a pink flower tucked in her hair over one ear; it shows from behind too
  const fx=dir==='right'?X-10:dir==='left'?X+4:dir==='up'?X+5:X+6,fy=Y+3;
  pic(c,fx,fy,['.KK.KK.','KPpKPpK','KpyyypK','.KyyyK.','KPpKpdK','.KK.KK.'],FLOWER)}
 if(has('bow')&&!has('cap')&&!has('hat')&&!has('beret')){const[bx,by]=TIE[dir];/* hidden under a hat */pic(c,o[0]+bx,o[1]+by,['.KK...KK.','KPpK.KpPK','KppKdKppK','KpdK.KdpK','.KK.K.KK.','...K.K...'],BOW)}
 if(has('beret')){// a soft round red beret on the top of her head, a dome tilted a little, with its stalk
  const bx=X+(dir==='left'?-2:dir==='right'?2:0)-12,by=Y-1;
  pic(c,bx,by,['...........KK...........','...........Kr...........','.......KKKKKKKKKK.......','....KKKrrLLLLrrrrrKKK...','..KKrrrLLLLrrrrrrrrrrKK.',
   '.KrrrrrrrrrrrrrrrrrrrrrK','KrrrrrrrrrrrrrrrrrrrrrrK','KdrrrrrrrrrrrrrrrrrrrddK','.KddddddddddddddddddddK.','..KKKKKKKKKKKKKKKKKKKK..'],BERET)}
 if(has('cap')){// a red cap pulled down on her head: the crown down to her brow, the peak out over her face
  const k=SKULL[dir],P=CAP;
  dome(c,o,k.cx,k.w,k.top-1,11,P.C,P.L,P.D,P.K);
  if(dir==='down')pic(c,o[0]+Math.round(k.cx)-6,o[1]+11,['KKKKKKKKKKKKKKKKK.','.KDDDDDDDDDDDDDDDDK','..KKKKKKKKKKKKKKKKK'],P);Pix.r(c,o[0]+Math.round(k.cx)-1,o[1]+k.top-2,2,1,P.K);
  if(side){const fx=side<0?Math.round(k.cx-k.w/2)-7:Math.round(k.cx+k.w/2)-1;pic(c,o[0]+fx,o[1]+10,side<0?['.KKKKKKK','KDDDDDDD','.KKKKKKK']:['KKKKKKK.','DDDDDDDK','KKKKKKK.'],P)}
  if(dir==='up'){Pix.r(c,o[0]+Math.round(k.cx)-2,o[1]+9,4,2,P.K);Pix.r(c,o[0]+Math.round(k.cx)-1,o[1]+9,2,1,P.W)}}
 if(has('hat')){// a yellow sun hat: a round brim all the way round her head (seen from above), the crown on it, a red band
  const k=SKULL[dir],P=HAT,cx=k.cx,by=9;
  for(let y=-3;y<=3;y++){const hw=Math.round(16*Math.sqrt(1-(y/3.6)*(y/3.6)));for(let x=-hw;x<hw;x++){const edge=x===-hw||x===hw-1||Math.abs(y)===3||(Math.abs(y)===2&&Math.abs(x)>=hw-3);Pix.r(c,o[0]+Math.round(cx)+x,o[1]+by+y,1,1,edge?P.K:(y>0?P.D:P.Y))}}
  dome(c,o,cx,16,k.top-1,by,P.Y,P.L,P.R,P.K);for(let x=-7;x<7;x++)Pix.r(c,o[0]+Math.round(cx)+x,o[1]+by-1,1,1,x===-7||x===6?P.K:P.R)}};
})();
