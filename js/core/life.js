/* EnglishTown: small life on the street. Trees and bushes sway in the wind, flowers bob, grass bends where she
   walks, smoke rises from her chimney, steam from the café window, a bird hops on the pavement and flies off
   when she comes close, and a few leaves drift past.
   Pixel rules: everything moves in whole pixels, fades in flat steps, and nothing moves at all under reduced
   motion or in the automated check (?test=1, View.still()).
   Hooks: View.slot asks Life.slot to draw a picture swaying; js/core/world.js calls Life.ground (under
   everything), Life.queue (sorted by feet) and Life.air (over the street, before the light).
   Plain script, registers window.Life. Needs view.js; reads Town, ET and js/core/light.js's Light.where. */
(function(){
'use strict';
const View=window.View,Pix=window.Pix,T=16;
const Life={};window.Life=Life;
const out=()=>window.ET&&ET.G&&ET.G.scene==='out';
const now=()=>performance.now()/1000;

/* ---------- wind ----------
   A picture is drawn in bands of rows; each band shifts sideways by whole pixels, more toward the top.
   amp: pixels at the top, f: speed, base: the lowest part that stays still (trunk, pot), from 0 to 1. */
const SWAY={'prop-tree':{amp:2,f:.9,base:.38,p:1.6},'prop-bush':{amp:1,f:1.3,base:.3,p:1},'prop-flowers':{amp:1,f:2.6,base:.15,p:1},'prop-planter':{amp:1,f:2.2,base:.55,p:1}};
// A gust now and then: the wind swells for a few seconds and settles again.
const gust=t=>.7+.3*Math.max(0,Math.sin(t*.23))+.25*Math.max(0,Math.sin(t*.61+1));
Life.slot=function(c,id,im,ux,uy){const s=SWAY[id];if(!s||View.still()||!out())return false;
 const t=now(),w=im.naturalWidth,h=im.naturalHeight,ph=ux*.13+uy*.07,g=gust(t),x0=-Math.floor(w/2),y0=-h,B=2;
 let start=0,last=null;
 const flush=(a,b,dx)=>{if(b>a)c.drawImage(im,0,a,w,b-a,x0+dx,y0+a,w,b-a)};
 for(let y=0;y<h;y+=B){const up=1-y/h,k=up<=s.base?0:Math.pow((up-s.base)/(1-s.base),s.p);
  // the flowers' heads lead, the stems follow: a small lag up the plant
  const dx=Math.round(s.amp*g*k*Math.sin(t*s.f*Math.PI*2/2+ph-up*.8));
  if(last===null)last=dx;if(dx!==last){flush(start,y,last);start=y;last=dx}}
 flush(start,h,last||0);return true};

/* ---------- grass bending where she walks ----------
   Each step through grass leaves two blades pressed down beside her feet; they spring back up in a moment. */
const BLADES=[];let lastStep=-1;
function grassAt(x,y){return window.Town&&Town.tile&&Town.tile(Math.floor(x/T),Math.floor(y/T))==='g'}
Life.ground=function(c,sc,t){if(sc!=='out'||View.still())return;const P=window.ET&&ET.P;
 if(P&&P.moving&&Math.floor(P.step)!==lastStep){lastStep=Math.floor(P.step);
  for(const sx of[-7,6])if(grassAt(P.x+sx,P.y))BLADES.push({x:Math.round(P.x+sx),y:Math.round(P.y+(sx<0?-1:1)),t,lean:sx<0?-1:1})}
 while(BLADES.length&&t-BLADES[0].t>1.1)BLADES.shift();
 for(const b of BLADES){const a=(t-b.t)/1.1,bend=a<.35?2:a<.7?1:0;View.at(c,b.x,b.y);
  // three blades of grass: lying flat at first, then half up, then standing
  for(let i=0;i<3;i++){const bx=i*2-2;Pix.r(c,bx,-1,1,1,'#3f7a34');if(bend===2){Pix.r(c,bx+b.lean,-2,2,1,'#4f8a3c');Pix.r(c,bx+b.lean*3,-2,1,1,'#6aa84f')}
   else if(bend===1){Pix.r(c,bx+b.lean,-3,1,2,'#4f8a3c');Pix.r(c,bx+b.lean*2,-4,1,1,'#6aa84f')}else{Pix.r(c,bx,-4,1,3,'#4f8a3c');Pix.r(c,bx,-5,1,1,'#6aa84f')}}}
 View.world(c)};

/* ---------- a bird on the pavement ----------
   It hops about on a free paving tile near her, pecks, and flies off when she comes close (or at night it is gone). */
const bird={st:'none',x:0,y:0,t:0,next:2,dir:1};
function birdSpot(P){for(let k=0;k<30;k++){const tx=Math.floor(P.x/T)+Math.round((Math.random()-.5)*14),ty=Math.floor(P.y/T)+Math.round((Math.random()-.5)*8);
  if(window.Town&&Town.tile(tx,ty)==='.'&&!Town.blocked(tx,ty)&&Math.hypot(tx*T-P.x,ty*T-P.y)>70)return[tx*T+8,ty*T+10]}return null}
function birdTick(t,dt,P){const s=window.ET&&ET.S&&ET.S(),dayTime=s&&s.phase==='tasks'&&!(window.Light&&Light.rain());
 if(bird.st==='none'){if(!dayTime||t<bird.next)return;const sp=birdSpot(P);if(!sp){bird.next=t+3;return}bird.st='hop';bird.x=sp[0];bird.y=sp[1];bird.t=t;bird.dir=Math.random()<.5?-1:1;bird.hop=t+1;return}
 if(bird.st==='hop'){if(!dayTime||Math.hypot(P.x-bird.x,P.y-bird.y)<34){bird.st='fly';bird.t=t;bird.dir=P.x<bird.x?1:-1;return}
  if(t>bird.hop){bird.hop=t+.8+Math.random()*1.6;if(Math.random()<.6){const nx=bird.x+bird.dir*3;if(Town.tile(Math.floor(nx/T),Math.floor(bird.y/T))==='.')bird.x=nx;else bird.dir*=-1}else bird.dir=Math.random()<.5?-1:1}
  if(Math.hypot(P.x-bird.x,P.y-bird.y)>260){bird.st='none';bird.next=t+4}return}
 if(bird.st==='fly'){bird.x+=bird.dir*70*dt;bird.y-=46*dt;if(t-bird.t>2.5){bird.st='none';bird.next=t+8+Math.random()*10}}}
// A sparrow, facing right, one letter per pixel: K outline, b brown back, w dark wing, l pale belly, e eye, o beak and legs.
const SPARROW=['.....KKK...','....KbbeKo.','K...KbbbK..','KK.KKbbbbK.','.KKwwwbllK.','..KwwbbllK.','...KKKKKK..','....o..o...'];
const FLY=[['K.......K','.KK...KK.','..KbbbK..','...KKK...'],['...KKK...','..KbbbK..','.KK...KK.','K.......K']];
const BC={K:'#3a2a2a',b:'#9a7454',w:'#5e4636',l:'#e4cfae',e:'#120c10',o:'#e8a23a'};
function sprite(c,rows,x0,y0,flip){const w=rows[0].length;for(let y=0;y<rows.length;y++)for(let x=0;x<w;x++){const ch=rows[y][x];if(ch==='.')continue;c.fillStyle=BC[ch];c.fillRect(x0+(flip?w-1-x:x),y0+y,1,1)}}
function drawBird(c,t){const x=Math.round(bird.x),y=Math.round(bird.y),d=bird.dir;View.at(c,x,y);
 if(bird.st==='hop'){const hop=(bird.hop-t)>.62&&(bird.hop-t)<.8?-2:0;
  c.fillStyle='rgba(36,28,72,.25)';c.fillRect(-4,-1,8,2);// its shadow on the pavement
  sprite(c,SPARROW,-5,-8+hop,d<0)}
 else{const up=Math.floor(t*10)%2;sprite(c,FLY[up],-4,-6,d<0)}
 View.world(c)}
let lastT=0;
Life.queue=function(c,sc,t){const dt=Math.min(.05,t-(lastT||t));lastT=t;if(sc!=='out'||View.still()){bird.st='none';return}const P=window.ET&&ET.P;if(!P)return;
 birdTick(t,dt,P);if(bird.st!=='none')View.queue(bird.st==='fly'?9999:bird.y,cc=>drawBird(cc,t))};

/* ---------- smoke, steam and leaves (over the street) ---------- */
// Where on the building pictures they come from, in the picture's own pixels.
const SMOKE={'bld-home':[42,2]},STEAM={'bld-cafe':[[34,93],[52,93]]};
function puff(c,x,y,a,s,col){const k=a>.66?.22:a>.33?.36:.5;c.fillStyle='rgba('+col+','+(1-a)*k*2+')';c.fillRect(Math.round(x-s/2),Math.round(y-s/2),s,s)}
const LEAVES=[];for(let i=0;i<3;i++)LEAVES.push({u:Pix.hash(i,2,31),v:Pix.hash(i,4,37),s:.6+Pix.hash(i,6,41)*.6,c:['#c8743a','#d9a03a','#a8542e'][i%3]});
Life.air=function(c,sc,t){if(sc!=='out'||View.still())return;const L=window.Light;
 // chimney smoke: grey-white squares that rise, drift right with the wind and fade in three steps
 if(L&&L.where)for(const id in SMOKE){const b=L.where(id);if(!b)continue;const[sx,sy]=SMOKE[id];View.at(c,b.x+sx/2,b.y+sy/2);
  for(let i=0;i<7;i++){const a=((t*.32+i/7)%1),s=2+Math.round(a*4);puff(c,a*16*gust(t)+Math.sin(t+i)*2,-a*44,a,s,'236,232,240')}}
 // café steam: thin wisps behind the window glass
 if(L&&L.where)for(const id in STEAM){const b=L.where(id);if(!b)continue;for(const[sx,sy]of STEAM[id]){View.at(c,b.x+sx/2,b.y+sy/2);
  for(let i=0;i<4;i++){const a=((t*.5+i/4+sx*.01)%1);puff(c,Math.round(Math.sin(a*6+t*2+sx)*2),-a*12,a,1,'255,255,255')}}}
 // leaves drifting across the view, tumbling as they go
 const s=window.ET&&ET.S&&ET.S();if(s&&(s.phase==='asleep'||(L&&L.rain())))return;
 // inside the part of the street that is shown (the 2x view), so they are always on screen
 const v=(window.World&&World.streetView&&World.streetView(ET.P))||[0,0,1],vw=View.W/v[2],vh=View.H/v[2];View.screen(c);
 for(const f of LEAVES){const k=(f.v+t*.045*f.s)%1,x=v[0]+((f.u*vw+t*14*f.s)%(vw+20))-10,y=v[1]+k*(vh+10)-5+Math.sin(t*1.7*f.s+f.u*9)*4,flip=Math.floor(t*3*f.s+f.u*5)%3;
  c.fillStyle=f.c;if(flip===0){c.fillRect(Math.round(x),Math.round(y),3,2)}else if(flip===1){c.fillRect(Math.round(x),Math.round(y),2,2)}else{c.fillRect(Math.round(x),Math.round(y),1,3);c.fillRect(Math.round(x)+1,Math.round(y)+1,1,1)}}
 View.world(c)};
})();
