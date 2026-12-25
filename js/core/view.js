/* EnglishTown: the view.
   The world canvas is 640x360 and is drawn at 2 pixels per map unit, so a tile (16 units) is 32 px.
   Game positions (P, B, SPOTS, js/alive.js) stay in map units; only the drawing is doubled.
   This file: the canvas and its whole-number scaling, the camera, drawing in order of where things
   touch the floor (feet sorting), shadows, soft light, crisp pixel signs and sprite slots
   (generated art listed in assets/world/art.js replaces the code-drawn version of the same id).
   Plain script, registers window.View and window.Pix. Runs offline from file://. */
(function(){
'use strict';
const View={W:640,H:360,UW:320,UH:180,S:2,T:16,cam:[0,0]};
window.View=View;
let disp=null,dc=null,buf=null,bc=null,K=1;// K: buffer pixels per 640x360 pixel; 1 on the street, up to 4 in painted rooms
const kOf=c=>c===bc?K:1;

/* ---------- canvas and scaling ----------
   The world is drawn on a 640x360 buffer, copied to the page canvas at a whole-number size
   (2x, 3x...) with no smoothing. If the window is not an exact multiple, the browser then fits that
   sharp picture to the window, so pixels stay even instead of some being doubled and some not.
   In a painted room people are drawn 1.6 or 1.75 times their sheet. On a 640x360 buffer that doubles some of a face's
   pixels and not others, which smears it (Daniel, 25 Dec: "what happened to his face?"). So there the buffer itself is
   made as big as the page canvas (View.sharp) and every pixel of a face comes out nearly the same size. */
// The phone's street can be wider than 16:9 (Daniel, 19 Dec: "full immersive" on the street). resize(w) sets the buffer's
// width in screen pixels (even, 640 or more; the height stays 360) and the view's width in map units with it. Rooms,
// mini-games and the laptop keep 640. Called by ui/parts/touch.js only.
View.resize=function(w){w=Math.max(640,Math.round(w/2)*2);if(w===View.W)return false;View.W=w;View.UW=w/2;K=1;
 if(buf){buf.width=w;buf.height=View.H;bc.imageSmoothingEnabled=false}if(View._zk){View._zk.width=w;View._zk.height=View.H}fit();return true};
View.init=function(canvas){disp=canvas;buf=document.createElement('canvas');buf.width=View.W;buf.height=View.H;bc=buf.getContext('2d');bc.imageSmoothingEnabled=false;
 fit();if(window.ResizeObserver)new ResizeObserver(fit).observe(canvas);window.addEventListener('resize',fit);return bc};
function fit(){if(!disp)return;const r=disp.getBoundingClientRect(),dpr=window.devicePixelRatio||1,dev=(r.width||View.W)*dpr;
 const n=Math.max(1,Math.ceil(dev/View.W-0.02));if(disp.width!==View.W*n){disp.width=View.W*n;disp.height=View.H*n}
 const exact=Math.abs(dev-View.W*n)<1.5;disp.style.imageRendering=exact?'pixelated':'auto';dc=disp.getContext('2d');dc.imageSmoothingEnabled=false;View.scale=n}
// A still copy of the last frame, used behind close-up screens.
View.snapshot=function(){const k=document.createElement('canvas');k.width=View.W;k.height=View.H;if(buf)k.getContext('2d').drawImage(buf,0,0,k.width,k.height);return k};
// How finely the world is drawn: sharp(true) before drawing a room whose people are not a whole number of times their sheet.
View.sharp=function(on){const k=on&&buf?Math.max(1,Math.min(4,View.scale||1)):1;if(!buf||k===K&&buf.width===View.W*k)return;K=k;buf.width=View.W*k;buf.height=View.H*k;bc.imageSmoothingEnabled=false};
View.present=function(){if(!dc)return;dc.imageSmoothingEnabled=false;dc.setTransform(1,0,0,1,0,0);dc.drawImage(buf,0,0,disp.width,disp.height)};
View.ctx=()=>bc;

/* ---------- transforms ----------
   world(c): map units, camera applied (what js/alive.js gets in drawWorld).
   at(c,ux,uy): screen pixels with (0,0) at a map point: props draw in whole pixels from their anchor.
   screen(c): screen pixels, 640x360.  half(c): screen in map units (320x180), for js/alive.js drawTop. */
View.world=c=>{const k=kOf(c);c.setTransform(2*k,0,0,2*k,-View.cam[0]*2*k,-View.cam[1]*2*k)};
View.at=(c,ux,uy)=>{const k=kOf(c);c.setTransform(k,0,0,k,Math.round((ux-View.cam[0])*2)*k,Math.round((uy-View.cam[1])*2)*k)};
View.screen=c=>{const k=kOf(c);c.setTransform(k,0,0,k,0,0)};
View.half=c=>{const k=kOf(c);c.setTransform(2*k,0,0,2*k,0,0)};
View.setCam=(x,y)=>{View.cam[0]=x;View.cam[1]=y};
// Map point -> screen pixel, for things laid over the canvas.
// Map units to final canvas pixels (640x360), zoom included. Use this for anything placed over the world.
// The zoom crop is in buffer pixels, after the camera, so the camera comes off first (indoors it is 0,0; on the street it is not).
View.toScreen=(ux,uy)=>{const z=View.zoomed,cx=(ux-View.cam[0])*2,cy=(uy-View.cam[1])*2;return z?[(cx-z.x)*z.z,(cy-z.y)*z.z]:[cx,cy]};
// Indoor zoom: View.zoomed={x,y,z} is the crop (in 640x360 pixels) shown at z times, or null.
View.zoomed=null;
// The other way: a point on the 640x360 canvas -> map units, zoom included (for clicks).
View.fromScreen=(sx,sy)=>{const z=View.zoomed;return z?[(sx/z.z+z.x)/2+View.cam[0],(sy/z.z+z.y)/2+View.cam[1]]:[sx/2+View.cam[0],sy/2+View.cam[1]]};
View.zoom=function(c,x,y,z){const w=View.W/z,h=View.H/z;let k=View._zk;if(!k){k=View._zk=document.createElement('canvas');k.width=View.W;k.height=View.H}
 const kc=k.getContext('2d');kc.imageSmoothingEnabled=false;kc.clearRect(0,0,w,h);const q=kOf(c);kc.drawImage(c.canvas,x*q,y*q,w*q,h*q,0,0,w,h);
 View.screen(c);c.imageSmoothingEnabled=false;c.fillStyle='#1c141c';c.fillRect(0,0,View.W,View.H);c.drawImage(k,0,0,w,h,0,0,View.W,View.H);View.zoomed={x,y,z}};

/* ---------- feet sorting ----------
   queue(footY, draw, shadow): footY is where the thing touches the floor, in map units.
   Everything queued in a frame is drawn from the back (small footY) to the front.
   draw(c) and shadow(c) get the world transform; use View.at for pixel work. Shadows all go
   first, so they lie on the floor and never on top of another object. */
let Q=[];
View.queue=function(y,draw,shadow){Q.push({y:+y||0,draw,shadow,i:Q.length})};
View.flush=function(c){const q=Q;Q=[];q.sort((a,b)=>a.y-b.y||a.i-b.i);
 for(const o of q)if(o.shadow){View.world(c);try{o.shadow(c)}catch(e){View.err(e)}}
 for(const o of q){View.world(c);try{o.draw(c)}catch(e){View.err(e)}}View.world(c)};
View.err=e=>{if(!View._err){View._err=1;console.error(e)}};

/* ---------- sprite slots ----------
   assets/world/art.js lists generated pictures: window.ART={'prop-wardrobe':'assets/world/prop-wardrobe.png',...}.
   Only listed files are ever requested, so a missing picture never makes an error offline.
   A slot picture is drawn at its own pixel size with its bottom centre on the object's anchor. */
const imgs={};
View.art=function(id){const A=window.ART||{};if(!A[id])return null;let im=imgs[id];
 if(!im){im=imgs[id]=new Image();im.onerror=()=>{im.bad=1};im.src=A[id]}
 return(im.complete&&im.naturalWidth&&!im.bad)?im:null};
// Draws slot id at map point (ux,uy) = bottom centre. Returns false when there is no picture, so the caller draws by code.
View.slot=function(c,id,ux,uy){const im=View.art(id);if(!im)return false;View.at(c,ux,uy);
 // js/core/life.js may draw it swaying in the wind; js/core/light.js lights its windows in the evening.
 if(!(window.Life&&Life.slot&&Life.slot(c,id,im,ux,uy)))c.drawImage(im,-Math.floor(im.naturalWidth/2),-im.naturalHeight);
 if(window.Light&&Light.slot)Light.slot(c,id,im,ux,uy);return true};
// Any picture by path (character sheets, icons). Same rule: only call it for files that exist.
View.imgBad=src=>{const im=imgs['@'+src];return!!(im&&im.bad)};// failed to load (not merely still loading)
View.img=function(src){let im=imgs['@'+src];if(!im){im=imgs['@'+src]=new Image();im.onerror=()=>{im.bad=1};im.src=src}return(im.complete&&im.naturalWidth&&!im.bad)?im:null};

/* ---------- shadows and light ----------
   Pixel-art light: every glow, shadow and darker corner is a few flat steps (no smooth blur), in whole pixels.
   Shadows are a soft purple-blue, lights lean warm. js/core/light.js and js/core/shadow.js build on these. */
const SH='rgba(36,28,72,';View.SH=SH;
// Stepped oval on the floor, centre (px,py) in the current pixel transform: a pale outer ring and a darker middle.
View.oval=function(c,x,y,rx,ry,a){a=a||.35;rx=Math.max(2,Math.round(rx));ry=Math.max(1,Math.round(ry));x=Math.round(x);y=Math.round(y);
 Pix.ellipse(c,x,y,rx,ry,SH+(a*.55)+')');Pix.ellipse(c,x,y,Math.max(1,Math.round(rx*.66)),Math.max(1,Math.round(ry*.6)),SH+(a*.5)+')')};
// Drop shadow of a box: always falls to the right and down (light from the upper left).
View.drop=function(c,x,y,w,h,a){c.fillStyle=SH+(a||.22)+')';c.fillRect(x+4,y+3,w,h);c.fillStyle=SH+((a||.22)*.5)+')';c.fillRect(x+w+4,y+5,3,h-4)};
// Warm glow in three flat steps (a falloff, never one hard disc), added onto what is there. Drawn after objects.
// ry (optional) flattens it into a pool on the floor.
View.glow=function(c,x,y,r,col,a,ry){col=col||'255,214,140';a=a==null?.28:a;if(r<2||a<=0)return;x=Math.round(x);y=Math.round(y);const k=ry?ry/r:1;
 // On js/core/light.js's light map (View._lm) a glow counts double: there it lifts the dark back toward full colour.
 if(View._lm)a=Math.min(1,a*2.2);
 c.save();c.globalCompositeOperation='lighter';
 for(const[f,s]of[[1,.3],[.68,.32],[.38,.38]]){const rr=Math.max(1,Math.round(r*f));Pix.ellipse(c,x,y,rr,Math.max(1,Math.round(rr*k)),'rgba('+col+','+(a*s).toFixed(3)+')')}
 c.restore()};
// Darker corners in three flat steps, so the middle of the screen reads as lit. Screen space; the bands are made once.
const vig={};
View.vignette=function(c,a){a=a||.28;const key=a.toFixed(2)+'@'+View.W;let v=vig[key];
 if(!v){v=vig[key]=document.createElement('canvas');v.width=View.W;v.height=View.H;const x=v.getContext('2d'),B=2;
  for(let py=0;py<View.H;py+=B)for(let px=0;px<View.W;px+=B){const dx=(px+1-View.W/2)/(350*View.W/640),dy=(py+1-180)/215,e=dx*dx+dy*dy;
   const s=e>1.12?1:e>.96?.6:e>.82?.28:0;if(s){x.fillStyle='rgba(20,14,40,'+(a*s).toFixed(3)+')';x.fillRect(px,py,B,B)}}}
 View.screen(c);c.drawImage(v,0,0)};
// A beam of sunlight across the floor: a slanted band in three flat steps that fade toward its far end.
View.beam=function(c,x,y,w,len,slant,a){a=a||.22;c.save();c.globalCompositeOperation='lighter';c.fillStyle='rgba(255,236,190,1)';
 const n=3;for(let i=0;i<n;i++){const y0=Math.round(y+len*i/n),y1=Math.round(y+len*(i+1)/n),s0=slant*i/n,s1=slant*(i+1)/n;c.globalAlpha=a*(1-i/n)*.8;
  c.beginPath();c.moveTo(Math.round(x+s0),y0);c.lineTo(Math.round(x+w+s0),y0);c.lineTo(Math.round(x+w+s1),y1);c.lineTo(Math.round(x+s1),y1);c.closePath();c.fill()}
 c.restore()};
// Motion is off when the system asks for less motion and in the automated check (?test=1).
View.still=()=>!!window.TEST||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);

/* ---------- crisp pixel text ----------
   Canvas text is smoothed; a sign is drawn once on its own small canvas, its edges are made hard
   (each pixel fully on or off), and the result is kept. The picture is then copied without smoothing. */
const signs={};let fontOk=false;
View.font='"Jersey 15","Press Start 2P",monospace';
if(document.fonts&&document.fonts.load)document.fonts.load('16px "Jersey 15"').then(()=>{fontOk=true;for(const k in signs)delete signs[k]},()=>{});
View.text=function(s,size,col,shade){s=String(s);size=size||16;const key=s+'|'+size+'|'+col+'|'+shade+'|'+fontOk;let cv=signs[key];
 if(!cv){cv=document.createElement('canvas');const x=cv.getContext('2d');x.font=size+'px '+View.font;const w=Math.ceil(x.measureText(s).width)+3,h=Math.ceil(size*1.25)+2;
  cv.width=w;cv.height=h;x.font=size+'px '+View.font;x.textBaseline='top';
  if(shade){x.fillStyle=shade;x.fillText(s,1,2)}x.fillStyle=col||'#fff';x.fillText(s,1,1);
  try{const d=x.getImageData(0,0,w,h),p=d.data;for(let i=3;i<p.length;i+=4)p[i]=p[i]>=110?255:0;x.putImageData(d,0,0)}catch(e){}
  cv.tw=w;signs[key]=cv}return cv};
// Draws text centred on (x,y) in the current pixel transform. On a crisp canvas (View.crisp) the text is drawn
// by the font itself at the screen's real size, so it stays sharp at any window size.
/* Small pixel letters (3 or 5 wide, 5 tall) at sc px each, centred on (cx, cy) in the current transform, for words
   painted on small pictures (shop boards, menus). Capitals, digits and a few marks. */
const PIXG={A:'010101111101101',B:'110101110101110',C:'011100100100011',D:'110101101101110',E:'111100110100111',F:'111100110100100',G:'011100101101011',
 H:'101101111101101',I:'111010010010111',J:'001001001101010',K:'101101110101101',L:'100100100100111',M:'1000111011101011000110001',N:'10011101101110011001',
 O:'010101101101010',P:'110101110100100',Q:'010101101110011',R:'110101110101101',S:'011100010001110',T:'111010010010010',U:'101101101101111',
 V:'101101101101010',W:'1000110001101011101110001',X:'101101010101101',Y:'101101010010010',Z:'111001010100111',' ':'000000000000000',
 '0':'111101101101111','1':'010110010010111','2':'110001010100111','3':'110001010001110','4':'101101111001001','5':'111100110001110',
 '6':'011100111101111','7':'111001010010010','8':'111101111101111','9':'111101111001110','.':'000000000000010','!':'010010010000010','$':'011110010011110'};
const pg=ch=>PIXG[ch]||PIXG[' '],pw=ch=>pg(ch).length/5;
View.pixW=(s,sc)=>[...s].reduce((n,ch)=>n+(pw(ch)+1)*sc,-sc);
View.pixText=function(c,s,cx,cy,sc,col){sc=sc||1;let x=Math.round(cx-View.pixW(s,sc)/2);const y=Math.round(cy-5*sc/2);c.fillStyle=col||'#2a1a12';
 for(const ch of s){const g=pg(ch),w=pw(ch);for(let j=0;j<5;j++)for(let i=0;i<w;i++)if(g[j*w+i]==='1')c.fillRect(x+i*sc,y+j*sc,sc,sc);x+=(w+1)*sc}};
View.label=function(c,s,x,y,size,col,shade){if(c.isCrisp)return c.text(s,x,y,size,col,shade);const t=View.text(s,size,col,shade);c.drawImage(t,Math.round(x-t.width/2),Math.round(y-t.height/2))};

/* ---------- crisp canvases for full screens (close-ups, town map) ----------
   A screen drawn on a 640x360 plan but shown at, say, 1011 px wide gets blurry or uneven if the
   browser stretches it. View.crisp(canvas, w, h) instead sizes the canvas to the real screen pixels
   and returns a drawing context that keeps the 640x360 plan: rectangles snap to whole screen pixels,
   pictures are drawn at a whole number of screen pixels per picture pixel (never smeared),
   and text is drawn by the font at its real size. Call c.fit() at the start of each frame. */
View.crisp=function(cv,LW,LH){const raw=cv.getContext('2d');let base=1,ox=0,oy=0,d=1;const st=[];
 const c={isCrisp:true,raw,canvas:cv,get d(){return d},
  fit(){const r=cv.getBoundingClientRect(),dpr=window.devicePixelRatio||1,w=Math.max(1,Math.round((r.width||LW)*dpr)),h=Math.max(1,Math.round((r.height||LH)*dpr));
   if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}else raw.clearRect(0,0,w,h);base=Math.min(w/LW,h/LH);ox=Math.round((w-LW*base)/2);oy=Math.round((h-LH*base)/2);d=base;st.length=0;raw.setTransform(1,0,0,1,0,0);raw.imageSmoothingEnabled=false;return c},
  // A point on the page (relative to the canvas's top left, in CSS pixels) as a point on the plan.
  toPlan(px,py){const r=cv.getBoundingClientRect(),sx=cv.width/(r.width||1),sy=cv.height/(r.height||1),b=Math.min(cv.width/LW,cv.height/LH);
   return[(px*sx-Math.round((cv.width-LW*b)/2))/b,(py*sy-Math.round((cv.height-LH*b)/2))/b]},
  set fillStyle(v){raw.fillStyle=v},get fillStyle(){return raw.fillStyle},
  set globalAlpha(v){raw.globalAlpha=v},get globalAlpha(){return raw.globalAlpha},
  set globalCompositeOperation(v){raw.globalCompositeOperation=v},get globalCompositeOperation(){return raw.globalCompositeOperation},
  set imageSmoothingEnabled(v){},get imageSmoothingEnabled(){return false},
  font:'16px sans-serif',textAlign:'start',textBaseline:'alphabetic',
  X(x){return Math.round(ox+x*d)},Y(y){return Math.round(oy+y*d)},
  fillRect(x,y,w,h){const x0=c.X(x),y0=c.Y(y),x1=c.X(x+w),y1=c.Y(y+h);raw.fillRect(Math.min(x0,x1),Math.min(y0,y1),Math.abs(x1-x0),Math.abs(y1-y0))},
  clearRect(x,y,w,h){raw.clearRect(c.X(x),c.Y(y),c.X(x+w)-c.X(x),c.Y(y+h)-c.Y(y))},
  // Pictures: a whole number of screen pixels per picture pixel, centred where the plan put it.
  // A big backdrop that would grow too much that way is drawn at its exact size instead.
  drawImage(im,a,b,e,f,g,h,i,j){let sx=0,sy=0,sw=im.width,sh=im.height,dx,dy,dw,dh;
   if(g===undefined){dx=a;dy=b;dw=e===undefined?sw:e;dh=f===undefined?sh:f}else{sx=a;sy=b;sw=e;sh=f;dx=g;dy=h;dw=i;dh=j}
   const want=dw*d/sw,k=Math.max(1,Math.round(want));
   if(Math.abs(k-want)/want>.12){raw.imageSmoothingEnabled=want<1||sw>=200;raw.drawImage(im,sx,sy,sw,sh,c.X(dx),c.Y(dy),c.X(dx+dw)-c.X(dx),c.Y(dy+dh)-c.Y(dy));raw.imageSmoothingEnabled=false;return}
   const kh=Math.max(1,Math.round(dh*d/sh));raw.drawImage(im,sx,sy,sw,sh,Math.round(ox+(dx+dw/2)*d-sw*k/2),Math.round(oy+(dy+dh/2)*d-sh*kh/2),sw*k,sh*kh)},
  save(){st.push([ox,oy,d]);raw.save()},restore(){const t=st.pop();if(t){ox=t[0];oy=t[1];d=t[2]}raw.restore();raw.imageSmoothingEnabled=false},
  translate(x,y){ox+=x*d;oy+=y*d},
  // Zooming in snaps to a whole number of screen pixels per plan pixel, so sprites and drawn details line up.
  scale(a){ox=Math.round(ox);oy=Math.round(oy);d=Math.max(1,Math.round(d*a))},
  setTransform(){ox=Math.round((cv.width-LW*base)/2);oy=Math.round((cv.height-LH*base)/2);d=base},
  beginPath(){raw.beginPath()},rect(x,y,w,h){raw.rect(c.X(x),c.Y(y),c.X(x+w)-c.X(x),c.Y(y+h)-c.Y(y))},clip(){raw.clip()},
  fillText(s,x,y){raw.font=c.font.replace(/([\d.]+)px/,(m,n)=>(n*d)+'px');raw.textAlign=c.textAlign;raw.textBaseline=c.textBaseline;raw.fillText(s,ox+x*d,oy+y*d)},
  // Jersey 15 is drawn on a grid of 27 font pixels per em: sizes that are whole multiples of 27 screen pixels keep every stroke even.
  fontPx(size){return 27*Math.max(1,Math.round((size||16)*d/27))},
  textW(s,size){raw.font=c.fontPx(size)+'px '+View.font;return raw.measureText(String(s)).width/d},
  text(s,x,y,size,col,shade){raw.font=c.fontPx(size)+'px '+View.font;raw.textAlign='center';raw.textBaseline='middle';const X=ox+x*d,Y=oy+y*d;
   if(shade){raw.fillStyle=shade;raw.fillText(String(s),X+Math.max(1,Math.round(d)),Y+Math.max(1,Math.round(d)))}raw.fillStyle=col||'#fff';raw.fillText(String(s),X,Y)}};
 return c};

/* ---------- Pix: whole-pixel drawing helpers (pixel transform) ---------- */
const Pix={K:'#2a1a12'};window.Pix=Pix;
Pix.r=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x|0,y|0,w|0,h|0)};
// Outlined rectangle: dark edge, fill inside.
Pix.o=(c,x,y,w,h,fill,edge)=>{Pix.r(c,x,y,w,h,edge||Pix.K);Pix.r(c,x+1,y+1,w-2,h-2,fill)};
// A 3/4 box: top face (depth px deep) above a front face (height px tall). (x,y) = top-left of the top face.
Pix.box=(c,x,y,w,depth,height,top,front,edge)=>{const K=edge||Pix.K;Pix.r(c,x,y,w,depth+height,K);Pix.r(c,x+1,y+1,w-2,depth-1,top);Pix.r(c,x+1,y+depth,w-2,1,Pix.shade(top,-.18));Pix.r(c,x+1,y+depth+1,w-2,height-2,front);Pix.r(c,x+1,y+depth+height-3,w-2,2,Pix.shade(front,-.15))};
// Lighter or darker version of a #rrggbb colour (k from -1 to 1).
Pix.shade=(hex,k)=>{const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;if(k<0){r*=1+k;g*=1+k;b*=1+k}else{r+=(255-r)*k;g+=(255-g)*k;b+=(255-b)*k}
 return'#'+((1<<24)|(Math.round(r)<<16)|(Math.round(g)<<8)|Math.round(b)).toString(16).slice(1)};
// Small repeatable "random" number from a position, so textures don't flicker.
Pix.hash=(x,y,s)=>{let h=(x*374761393+y*668265263+(s||0)*2147483647)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967295};
// Filled circle made of whole pixels (no smoothing), for leaves, wheels, lamps.
Pix.disc=(c,cx,cy,r,col)=>{c.fillStyle=col;for(let y=-r;y<=r;y++){const w=Math.floor(Math.sqrt(r*r-y*y+r*.8));c.fillRect(cx-w|0,cy+y|0,w*2+1,1)}};
Pix.ellipse=(c,cx,cy,rx,ry,col)=>{c.fillStyle=col;for(let y=-ry;y<=ry;y++){const w=Math.floor(rx*Math.sqrt(Math.max(0,1-(y*y)/(ry*ry+.5))));c.fillRect(cx-w|0,cy+y|0,w*2+1,1)}};
})();
