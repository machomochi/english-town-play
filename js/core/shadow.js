/* EnglishTown: shadows made from each thing's own outline.
   The picture's shape is flattened to under half its height and leaned to the right, so every shadow falls the
   same way (light from the front left) and is about the same length. It is one flat, soft purple-blue shape,
   with hard pixel edges, made once per picture (or per frame of a character sheet) and kept.
   Shadows are drawn in the shadow pass (View.queue's shadow), so they lie on the floor under everything.
   Plain script, registers window.Shadow. Needs view.js; js/core/actors.js for people. */
(function(){
'use strict';
const View=window.View;
const Shadow={K:.42,S:.8,A:.26};window.Shadow=Shadow;
const cache=new Map();// pictures not loaded yet are never cached (View.art and View.img only return loaded ones)
// The silhouette of part of a picture: a canvas whose bottom-left is the picture part's bottom-left.
// Made only with drawing (no reading of pixels), so it works from file:// where pictures can't be read back.
function shape(im,sx,sy,sw,sh){const key=(im.src||im._sid||(im._sid=String(Math.random())))+'|'+sx+'|'+sy+'|'+sw+'|'+sh;let k=cache.get(key);if(k!==undefined)return k;
 const h=sh,K=Shadow.K,S=Shadow.S,H=Math.max(1,Math.ceil(h*K)),lean=Math.ceil(h*K*S),cv=document.createElement('canvas');cv.width=sw+lean+1;cv.height=H;
 const c=cv.getContext('2d');c.imageSmoothingEnabled=false;
 // each source row y lands at height (h-y)*K above the base, shifted right by that height times S
 for(let y=0;y<h;y++){const up=(h-y)*K,dy=Math.round(H-up),dx=Math.round(up*S);c.drawImage(im,sx,sy+y,sw,1,dx,dy,sw,1)}
 // one flat colour, keeping only the shape
 c.globalCompositeOperation='source-in';c.fillStyle='rgb(36,28,72)';c.fillRect(0,0,cv.width,cv.height);
 k={cv,base:h,sw};cache.set(key,k);return k}
// Draw the shadow of a picture part whose bottom-left corner (as drawn) is at (x, y) in the current pixel transform.
Shadow.cast=function(c,im,sx,sy,sw,sh,x,y,a){const k=shape(im,sx,sy,sw,sh);if(!k)return false;c.save();c.globalAlpha=a||Shadow.A;
 c.drawImage(k.cv,Math.round(x),Math.round(y-(sh-k.base)-k.cv.height));c.restore();return true};
// A whole picture drawn bottom-centre at map point (ux, uy), as View.slot draws it.
Shadow.slot=function(c,im,ux,uy,a){View.at(c,ux,uy);return Shadow.cast(c,im,0,0,im.naturalWidth,im.naturalHeight,-Math.floor(im.naturalWidth/2),0,a)};
// A person: a small flat oval where the feet touch the floor, and the leaning shape of the frame being shown.
Shadow.actor=function(c,who,ux,uy,o){const A=window.Actors;if(!A)return;o=o||{};const small=A.WHO[who]&&A.WHO[who].small;View.at(c,ux,uy);if(View.actorScale>1)c.scale(View.actorScale,View.actorScale);
 View.oval(c,0,-1,small?10:12,small?3:4,.34);
 const f=A.frame(who,o),im=View.img('assets/characters/char-'+who+'-'+f.kind+'.png');if(!im)return;
 const cols=im.naturalWidth/48|0,FH=(A.WHO[(A.costume&&A.costume(who))||who]||{}).fh||64;Shadow.cast(c,im,(f.i%cols)*48,Math.floor(f.i/cols)*FH,48,FH,-24,1,.2)};
})();
