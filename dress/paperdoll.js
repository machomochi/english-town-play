/* EnglishTown: her dressed sprite sheets, painted from her parts (game/dress/parts-her.js, made by
   tools/dress_parts.py) and the look she picked (S.look, game/dress/looks.js).

   Each part of her sheet (hair, top, collar, shorts, shoes, arms, legs, eyes, lips) has a shade level, 0 (outline)
   to 4 (light). A worn thing gives a part a colour ramp of five shades; a part with no ramp keeps her own colours.
   Hairstyles, skirts, coat hems, blush and freckles are extra layers painted over her.
   The pixels come from a script, not a picture, so this works from file:// as well (no reading of image pixels).

   Paperdoll.sheet(kind)          her dressed sheet for 'walk' or 'talk' (a canvas), or null for her own sheet
   Paperdoll.frame(look, kind, i) one 48x64 frame (a canvas) for any look, for the wardrobe's cards
   Paperdoll.ramp(hex)            five shades from one colour
   Plain script, registers window.Paperdoll. Hooks into js/core/actors.js through Actors.dressed. */
(function(){
'use strict';
const PD={};window.Paperdoll=PD;
const DATA=()=>window.DRESS_PARTS;
let parts=null;// decoded sheets: {walk:{w,h,pix,rl,over:{name:Uint8Array}}, talk:{...}}, pal:[[r,g,b]]

/* ---------- decoding the parts (once) ---------- */
function unrle(s,n,map){const out=new Uint8Array(n).fill(255);let i=0;const re=/(\D)(\d*)/g;let m;
 while((m=re.exec(s))){const k=m[2]?+m[2]:1,v=map(m[1]);out.fill(v,i,i+k);i+=k}return out}
function decode(){if(parts)return parts;const D=DATA();if(!D)return null;
 const pc='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
 const pal=D.pal.map(h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]);
 const sheets={};for(const k in D.sheets){const s=D.sheets[k],n=s.w*s.h,o={};
  for(const name in s.over)o[name]=unrle(s.over[name],n,c=>c==='.'?255:'ABCDE'.indexOf(c));
  sheets[k]={w:s.w,h:s.h,pix:unrle(s.pix,n,c=>c==='.'?255:pc.indexOf(c)),rl:unrle(s.rl,n,c=>c==='.'?255:c.charCodeAt(0)-65),over:o}}
 parts={sheets,pal,P:{}};D.parts.forEach((p,i)=>parts.P[p]=i);return parts}
PD.ready=()=>!!decode();

/* ---------- colours ---------- */
function rgb(h){return[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]}
function hsl(r,g,b){r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;let h=0,s=0;
 if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h*=60}return[h,s,l]}
function fromHsl(h,s,l){h=((h%360)+360)%360;s=Math.max(0,Math.min(1,s));l=Math.max(0,Math.min(1,l));
 const c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2;let r=0,g=0,b=0;
 if(h<60)[r,g,b]=[c,x,0];else if(h<120)[r,g,b]=[x,c,0];else if(h<180)[r,g,b]=[0,c,x];else if(h<240)[r,g,b]=[0,x,c];else if(h<300)[r,g,b]=[x,0,c];else[r,g,b]=[c,0,x];
 return[Math.round((r+m)*255),Math.round((g+m)*255),Math.round((b+m)*255)]}
// Shadows lean toward blue-purple and highlights toward warm yellow, as pixel artists do.
function toward(h,t,a){let d=((t-h+540)%360)-180;return h+Math.max(-a,Math.min(a,d))}
PD.ramp=function(hex){if(Array.isArray(hex))return hex.map(rgb);const[h,s,l]=hsl(...rgb(hex)),k=Math.min(1,s*2);// greys and whites stay grey
 return[fromHsl(toward(h,250,24*k),Math.min(1,s*1.1),l*.32),fromHsl(toward(h,250,16*k),Math.min(1,s*1.06),l*.64),
  fromHsl(toward(h,250,8*k),s*1.03,l*.83),rgb(hex),fromHsl(toward(h,55,8*k),s*.95,l+(1-l)*.38)]};
const rampCache={};const R=x=>x==null?null:(rampCache[String(x)]||(rampCache[String(x)]=PD.ramp(x)));

/* ---------- what each part gets, from a look ---------- */
// Returns {part name: ramp or null, ...} and the extra layers in drawing order [[layer, ramp, {alpha, over:[parts it may cover]}]].
// Her own white shirt keeps its sailor kerchief; every other top and dress is plain cloth with a round neckline in its
// collar colour, and a coat or jacket is its own shaped layer with lapels over whatever she wears (realism review #7).
PD.plan=function(look){const L=window.Looks;const it=id=>L&&L.get(id)||null;look=look||{};
 const pr={},lay=[];const set=(p,r)=>{if(r)pr[p]=r};
 const top=it(look.top),coat=it(look.coat),bot=it(look.bottom),sh=it(look.shoes),so=it(look.socks);
 const dress=top&&top.kind==='dress',pants=!dress&&bot&&bot.legs;
 // Gemini's clothes shapes (tools/wear_gen.py, layers g-*; Daniel 19 Dec) when the parts have them, else the code-drawn ones.
 const G=n=>{const p=decode();return!!(p&&p.sheets.walk&&p.sheets.walk.over[n])};
 if(top){set('top',R(top.col));set('collar',R(top.collar===undefined?top.col:top.collar));if(top.sleeves){set('arm-up',R(top.col));set('arm-low',R(top.col))}
  if(top.col&&!dress){if(G('g-tee')){set('collar',R(top.col));lay.push(['g-tee',R(top.col),{}])}else{lay.push(['tee',R(top.col),{}]);lay.push(['tee-trim',R(top.collar===undefined?top.col:top.collar),{}])}}}
 if(dress){set('bottom',R(top.col));const g=top.skirt==='long-skirt'?'g-long-dress':'g-dress';
  if(G(g)){set('collar',R(top.col));lay.push([g,R(top.col),{}])}else{if(top.col)lay.push(['tee',R(top.col),{}]);if(top.skirt)lay.push([top.skirt,R(top.col),{cover:'legs'}])}}
 else if(bot){set('bottom',R(bot.col));if(bot.legs){set('thigh',R(bot.col));set('shin',R(bot.col));set('ankle',R(bot.col))}
  if(bot.skirt){const g='g-'+bot.skirt;if(G(g))lay.push([g,R(bot.col),{}]);else lay.push([bot.skirt,R(bot.col),{cover:'legs'}])}}
 if(pants){if(G('g-pants'))lay.push(['g-pants',R(bot.col),{}]);else{lay.push(['pants',R(bot.col),{}]);if(!(sh&&sh.boots))lay.push(['pants-ankle',R(bot.col),{}])}}
 if(so&&!pants)set('ankle',R(so.col));
 if(sh){set('shoes',R(sh.col));if(sh.boots){set('ankle',R(sh.col));set('shin',R(sh.col));if(G('g-boots'))lay.push(['g-boots',R(sh.col),{}])}}
 if(coat){set('arm-up',R(coat.col));set('arm-low',R(coat.col));const g=coat.hem?'g-coat':'g-jacket';
  if(G(g))lay.push([g,R(coat.col),{}]);else{lay.push(['coat-body',R(coat.col),{}]);lay.push(['coat-lapel',R(coat.lapel||coat.col),{}]);if(coat.hem)lay.push(['coat-hem',R(coat.col),{cover:'coat'}])}}
 const hs=it(look.hair),hc=it(look.hairCol);const style=hs&&hs.style||'pony';
 lay.push(['hair-'+style,R(hc&&hc.col||Looks.HAIR_BLACK),{}]);
 lay.push(['tie-'+style,R(hs&&hs.tie||Looks.TIE_RED),{}]);
 const ey=it(look.eyes);if(ey&&ey.col)set('eyes',R(ey.col));
 const lp=it(look.lips);if(lp&&lp.col)set('lips',R(lp.col));
 const ch=it(look.cheeks);if(ch&&ch.col)lay.push(['cheeks',R(ch.col),{alpha:.55}]);
 const mk=it(look.marks);if(mk&&mk.layer)lay.push([mk.layer,R(mk.col),{alpha:mk.alpha||.8}]);
 return{pr,lay}};

/* ---------- painting ---------- */
const LEGS=['bottom','thigh','shin','ankle'],COAT=['bottom','thigh','top','collar'];
function paint(sh,plan,x0,y0,w,h){const p=decode(),P=p.P,names=window.DRESS_PARTS.parts,img=new ImageData(w,h),d=img.data,W=sh.w;
 const byPart=names.map(n=>plan.pr[n]||null);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y0+y)*W+x0+x,o=(y*w+x)*4,pi=sh.pix[i];if(pi===255)continue;
  const rl=sh.rl[i];let c=p.pal[pi];if(rl!==255){const r=byPart[(rl/5)|0];if(r)c=r[rl%5]}
  d[o]=c[0];d[o+1]=c[1];d[o+2]=c[2];d[o+3]=255}
 for(const[name,ramp,opt]of plan.lay){const L=sh.over[name];if(!L||!ramp)continue;const a=opt.alpha||1,cov=opt.cover==='legs'?LEGS:opt.cover==='coat'?COAT:null;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y0+y)*W+x0+x,lv=L[i];if(lv===255)continue;
   if(cov&&sh.pix[i]!==255){const rl=sh.rl[i];if(rl!==255&&!cov.includes(names[(rl/5)|0]))continue}
   const o=(y*w+x)*4,c=ramp[lv];
   if(a<1&&d[o+3]){d[o]=Math.round(d[o]*(1-a)+c[0]*a);d[o+1]=Math.round(d[o+1]*(1-a)+c[1]*a);d[o+2]=Math.round(d[o+2]*(1-a)+c[2]*a)}
   else{d[o]=c[0];d[o+1]=c[1];d[o+2]=c[2];d[o+3]=255}}}
 return img}
function canvasOf(img){const cv=document.createElement('canvas');cv.width=img.width;cv.height=img.height;cv.getContext('2d').putImageData(img,0,0);return cv}

/* ---------- her sheets for the street (cached until the look changes) ---------- */
let cache={key:'',walk:null,talk:null};
const keyOf=look=>JSON.stringify(look||{});
PD.isDefault=look=>{const L=window.Looks;return!L||L.isDefault(look)};
PD.sheet=function(kind){if(kind!=='walk'&&kind!=='talk')return null;const S=window.ET&&ET.S&&ET.S();const look=S&&S.look;
 if(!look||PD.isDefault(look)||!decode())return null;const k=keyOf(look);if(cache.key!==k)cache={key:k,walk:null,talk:null};
 if(!cache[kind]){const sh=parts.sheets[kind];if(!sh)return null;try{cache[kind]=canvasOf(paint(sh,PD.plan(look),0,0,sh.w,sh.h))}catch(e){console.warn('Dress-up sheet failed',e);return null}}
 return cache[kind]};
PD.forget=()=>{cache={key:'',walk:null,talk:null}};
// One frame for a card or the mirror. dir: down, left, right, up; i: 0..3 (walk frames) or 'talk'.
PD.frame=function(look,dir,i){if(!decode())return null;const talk=i==='talk',sh=parts.sheets[talk?'talk':'walk'];
 const row=talk?0:{down:0,left:1,right:2,up:3}[dir||'down'],col=talk?0:(i|0);
 return canvasOf(paint(sh,PD.plan(look),col*48,row*64,48,64))};

/* ---------- the hook into the street drawing ---------- */
function hook(){if(window.Actors&&!Actors.dressed)Actors.dressed=kind=>PD.sheet(kind)}
hook();if(typeof document!=='undefined')document.addEventListener('DOMContentLoaded',hook);
})();
