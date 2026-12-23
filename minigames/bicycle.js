/* EnglishTown fun break: Two on a Bicycle (Kite Hill, Inn Lane, with Daniel). September, opens on day 13
   (plans/09-september/mini-games.md, "C"). Dad lends his old black bicycle: Daniel pedals, Chloe sits on the back, and twelve
   oranges ride in the front basket from the orchard to the big tree in the square. What is still in the basket is the score.
   One thumb: slide up and down anywhere to steer across the road, tap to ring the bell.
     the bell   hens run off the road, and people walking on it step aside and say something
     steering   puddles, crates and Lao Yi's ball don't hear a bell; loose oranges on the road can be picked up
     balance    jerky steering, the grass at the sides and the wind make the bicycle wobble, and a big wobble throws an orange out
   Keys: up and down (or W and S), and E or Space for the bell. The road gets faster all the way (level 1 to 3: faster, fuller,
   windier). About 45 seconds. A good ride keeps 7 oranges (8 at level 2, 9 at level 3). No English test (a fun break).

   This file also holds what September's three fun breaks (this one, marbles.js and kite-kh.js) share, because it loads first:
     MiniGames.funView(rt, g, o)   the fun frame (fun.js) for a full-screen game (view:{minH}): the game's own score instead of the
                                   hearts, only the pause button, and a result card where somebody says one last thing
     MiniGames.kh                  the townspeople's sheets by voice id, and the talk bubbles
   Needs minigames.js, parts.js, stage.js and fun.js first. Plain script, offline. */
(function(global){
'use strict';
const MG=global.MiniGames;if(!MG||!MG.register||!MG.fun||!MG.parts||!MG.stage)return;
const L=MG.lib,P=MG.parts,S=MG.stage,{rnd,pick,Sound,pic,keysHints}=L,{R,step,text,textW,panel,wood,INK,GOLD}=P;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ================= shared by the three fun breaks ================= */
const KH=MG.kh={};
/* who: their own sheet, or the townsperson it was made from until it is there (build-notes, section 2) */
const SHEET={khdad:['kh-dad','office-man'],khmum:['kh-mum','may'],khgirl:['kh-girl','sw-dot'],khyi:['kh-yi','sw-dot'],khtao:['kh-tao','grandma'],khfang:['kh-fang','nurse'],khnoodle:['kh-noodle','waiter'],
 khegg:['kh-egg','may'],khchen:['kh-chen','student'],khpedlar:['kh-pedlar','jo'],khphoto:['kh-photo','clerk'],khfarmer:['jo','jo'],khfilm:['kh-film','barista'],khcond:['kh-cond','driver'],bf:['him','him'],nar:['her','her']};
KH.sheet=id=>{const a=SHEET[id]||[id,id];return pic('assets/characters/char-'+a[0]+'-walk.png')||pic('assets/characters/char-'+a[1]+'-walk.png');};
/* x their middle, y their feet; row 0 down, 1 left, 2 right, 3 up; o {k size, hop, a shadow, cut: only this many rows from the top} */
KH.man=(c,id,x,y,row,fr,o)=>{o=o||{};const im=KH.sheet(id),k=o.k||1,h=o.cut||64;if(o.a!==0)P.shadow(c,Math.round(x),Math.round(y)-1,(id==='khyi'||id==='khgirl'?9:11)*k);if(!im)return;
 c.imageSmoothingEnabled=false;c.drawImage(im,(fr||0)*48,(row||0)*64,48,h,Math.round(x-24*k),Math.round(y-63*k-(o.hop||0)),48*k,h*k);};
KH.tall=id=>id==='khyi'?44:id==='khgirl'?50:62;
/* talking: one bubble at a time, over whoever speaks. say(g, id, line, where): where() gives {x, y} of the bubble's tip */
KH.say=(g,id,s,where,keep)=>{g.talk={id,s,where,t:keep||Math.max(1.7,0.8+s.length*0.055)};S.speak(g.rt,[[id,s]]);};
KH.talkStep=(g,dt)=>{if(g.talk&&(g.talk.t-=dt)<=0)g.talk=null;};
KH.talkDraw=(c,g)=>{const q=g.talk;if(!q)return;const w=q.where();if(!w)return;const v=g.rt.vw,tw=textW(c,q.s,14)+22,x=clamp(w.x,tw/2-v.l+4,640+v.r-tw/2-4);
 P.say(c,q.s,w.x,Math.max(w.y,72+v.top),{quiet:true,min:Math.round(x-tw/2)-6,max:Math.round(x+tw/2)+6});};
/* the fun frame on a full screen. o {unit, better, hud(c), art(c, rt, r): a picture for the card, last(r): {id, s} who says the last line} */
MG.funView=function(rt,g,o){MG.fun(rt,g,{unit:o.unit,better:o.better});const proto=Object.getPrototypeOf(rt);
 const swap=(k,f,run)=>{const keep=P[k];P[k]=f(keep);try{return run();}finally{P[k]=keep;}};
 const pause=(c,r)=>{const q=P.hudBoxes(r).pause,mx=q.x+q.w/2,my=q.y+q.h/2-1.5;wood(c,q.x,q.y,q.w,q.h);R(c,mx-6,my-6,4,12,'#fff');R(c,mx+2,my-6,4,12,'#fff');if(keysHints())text(c,'P',q.x+q.w-5,q.y+q.h-9,14,'#f3cf8a','right','J');};
 rt.drawView=function(){swap('hud',()=>(c,r)=>{o.hud(c);pause(c,r);},()=>proto.drawView.call(this));};
 rt.pointer=function(x,y,e){return swap('hudHit',k=>(r,a,b)=>k(r,a,b)==='pause'?'pause':null,()=>proto.pointer.call(this,x,y,e));};
 rt.payCoin=function(){if(this.jar+this.jarPending<2)this.jarPending++;};   /* the card shows them; nothing flies over the picture */
 g.onHear=g.onHint=()=>{};
 const btn=(c,b,s,main,on,key)=>{panel(c,b.x,b.y,b.w,b.h,main?(on?'#3aa587':P.TEAL):P.CREAM,main?{lip:'#8fdcc0',foot:'#1c5c49'}:{});text(c,s,b.x+b.w/2-(key?8:0),b.y+b.h/2-0.8,main?14:11,main?'#fff':INK,'center',main?'J':0);
  if(key){step(c,b.x+b.w-20,b.y+4,12,b.h-9,INK);step(c,b.x+b.w-19,b.y+5,10,b.h-11,P.CREAM);text(c,key,b.x+b.w-14,b.y+b.h/2-0.8,11,INK,'center','J');}};
 rt.drawResult=function(c){const r=this.res||this.makeResult(false),k=keysHints(),unit=o.unit||String,t=this.stateT,last=this._last||(this._last=o.last&&o.last(r)||null);
  wood(c,37,3,246,176);panel(c,42,24,236,150,P.CREAM,{flat:1});text(c,r.text||(r.won?'Well done!':'Good try!'),160,14.5,16,'#ffe08a','center','J');
  /* who says the last word, and the words */
  if(last){const im=KH.sheet(last.id);S.blob(c,68,82,14,0.25);if(im){c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';const hop=Math.abs(Math.sin(Math.min(t,1.2)*8))*3;c.drawImage(im,0,0,48,64,50,34-hop,36,48);c.imageSmoothingEnabled=false;}
   const ls=wrap(c,last.s,12,152),h=12+ls.length*14,y=56-h/2;panel(c,96,y,170,h,'#ffffff');for(let i=0;i<4;i++){R(c,96-i,y+h/2-4+i,1.2,8-2*i,INK);if(i<3)R(c,97-i,y+h/2-3+i,1.2,6-2*i,'#fff');}
   ls.forEach((s,i)=>text(c,s,181,y+h/2-1-(ls.length-1)*7+i*14,12,INK,'center'));}
  if(o.art)o.art(c,this,r);
  if(r.points!=null){text(c,unit(r.points),160,103,22,INK,'center','J');if(r.best!=null&&!r.newBest)text(c,'Best: '+unit(r.best),160,121,11,'#6b5a45','center');}
  if(r.newBest){const z=Math.max(1,1.8-t*2.4);c.save();c.translate(160,123);c.rotate(-0.06);c.scale(z,z);const w=textW(c,'NEW BEST!',14,'J')+14;step(c,-w/2,-9,w,18,P.RED);step(c,-w/2+2,-7,w-4,14,'#fff8ea');text(c,'NEW BEST!',0,0.3,14,P.RED,'center','J');c.restore();}
  const b=this.resultButtons(),on=Math.sin(this.t*4)>0.6&&t>=0.8;if(r.coins){P.coin(c,141,153);text(c,'+'+r.coins,157,159,16,'#8a5a32','left','J');}
  btn(c,b.again,'Again',false);btn(c,b.go,'Go on',true,on,k?'E':'');
  if(k&&this.resultSel>=0){const q=this.resultSel===0?b.again:b.go;c.strokeStyle=GOLD;c.lineWidth=2;c.strokeRect(q.x-2,q.y-2,q.w+4,q.h+4);c.lineWidth=1;}};
 rt._last=null;};
/* words on as many lines as they need, as even as they can be */
function wrap(c,s,z,w){const ws=s.split(' ');let n=1,out=[s];while(out.some(l=>textW(c,l,z)>w)&&n<5){n++;let lim=textW(c,s,z)/n*0.98;for(let tryN=0;tryN<24;tryN++){out=[];let cur='';for(const q of ws){const t=cur?cur+' '+q:q;if(cur&&textW(c,t,z)>lim){out.push(cur);cur=q;}else cur=t;}out.push(cur);if(out.length<=n)break;lim*=1.04;}}return out;}
KH.wrap=wrap;
/* a painting that stands on the bottom of the screen; a taller screen gets more sky on top. dx: how far it has rolled (it repeats) */
KH.scene=(c,rt,src,dx,sky)=>{const im=pic(src),v=rt.vw;if(!im)return false;const w=im.naturalWidth,y=Math.round(v.H-im.naturalHeight),x0=-Math.ceil(v.l)-1,x1=640+Math.ceil(v.r)+1;
 if(y>0){const g=c.createLinearGradient(0,0,0,y+1);g.addColorStop(0,sky[0]);g.addColorStop(1,sky[1]);c.fillStyle=g;c.fillRect(x0,0,x1-x0,y+1);}
 c.imageSmoothingEnabled=false;let x=-(((dx||0)%w)+w)%w;while(x>x0)x-=w;for(;x<x1;x+=w)c.drawImage(im,Math.round(x*2)/2,y);return true;};
/* small pictures drawn once from letters: rows of text and what colour each letter is */
KH.art=(rows,pal)=>{const cv=document.createElement('canvas');cv.width=Math.max(...rows.map(r=>r.length));cv.height=rows.length;const q=cv.getContext('2d');rows.forEach((r,j)=>{for(let i=0;i<r.length;i++){const f=pal[r[i]];if(f){q.fillStyle=f;q.fillRect(i,j,1,1);}}});return cv;};
KH.put=(c,im,x,y,flip)=>{c.imageSmoothingEnabled=false;x=Math.round(x);y=Math.round(y);if(flip){c.save();c.translate(x+im.width,y);c.scale(-1,1);c.drawImage(im,0,0);c.restore();}else c.drawImage(im,x,y);};
const ORANGE=KH.art(['...kk....','..kGGk...','..kkgkk..','.kOOooook','kOwOoooDk','kOOooooDk','kooooooDk','.koooDDk.','..kkkkk..'],{k:'#5a2208',G:'#7ec850',g:'#2e7a3c',O:'#ffb648',o:'#f58a1f',w:'#ffe9b0',D:'#c9600f'});
KH.orange=(c,x,y)=>KH.put(c,ORANGE,x-4,y-9);

/* ================= the bicycle and the two on it ================= */
const K='#17131a',DARK='#0e1213',BLUE='#233452',NAVY='#181e2e',TAN='#a98b72',TAN2='#805f45',SKIN='#ecb688',SKIN2='#dca079',SKIN3='#c68366';
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
const line=(q,x0,y0,x1,y1,w,f)=>{const n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));q.fillStyle=f;for(let i=0;i<=n;i++)q.fillRect(Math.round(x0+(x1-x0)*i/n-w/2),Math.round(y0+(y1-y0)*i/n-w/2),w,w);};
const limb=(q,p,w,f,sh)=>{for(let i=1;i<p.length;i++)line(q,p[i-1][0],p[i-1][1],p[i][0],p[i][1],w+2,DARK);for(let i=1;i<p.length;i++)line(q,p[i-1][0],p[i-1][1],p[i][0],p[i][1],w,f);if(sh)for(let i=1;i<p.length;i++)line(q,p[i-1][0]-(w-1)/2,p[i-1][1]+0.4,p[i][0]-(w-1)/2,p[i][1]+0.4,1,sh);};
/* the knee: two bones of length a and b from hip to foot, bent forwards (d 1) */
function knee(hx,hy,fx,fy,a,b,d){const dx=fx-hx,dy=fy-hy,D=Math.min(a+b-0.01,Math.hypot(dx,dy)),m=(a*a-b*b+D*D)/(2*D),h=Math.sqrt(Math.max(0,a*a-m*m)),ux=dx/D,uy=dy/D;return [hx+ux*m+uy*h*d,hy+uy*m-ux*h*d];}
let HIM=null,HER=null;
/* him: the step with the arm in front (it reaches the handlebar), without the arm behind and without legs */
function cutHim(){if(HIM)return HIM;const im=pic('assets/characters/char-him-walk.png');if(!im)return null;const c=cv(48,64),q=c.getContext('2d');q.drawImage(im,144,128,48,64,0,0,48,64);q.clearRect(0,43,48,21);q.clearRect(0,29,17,20);q.clearRect(0,41,18,3);return HIM=c;}
/* her: standing sideways, without the arm that hangs down and without legs; the ponytail apart, so the wind can have it */
function cutHer(){if(HER)return HER;const im=pic('assets/characters/char-her-walk.png');if(!im)return null;const b=cv(48,64),q=b.getContext('2d'),h=cv(48,64),z=h.getContext('2d');q.drawImage(im,0,128,48,64,0,0,48,64);z.drawImage(im,0,128,48,64,0,0,48,64);
 q.clearRect(0,43,48,21);z.clearRect(19,0,29,64);z.clearRect(0,32,48,32);q.clearRect(0,0,19,31);
 for(let y=31;y<43;y++){const white=y<37;q.fillStyle=white?'#b3b3ba':NAVY;q.fillRect(22,y,3,1);q.fillStyle=white?'#8c8f92':DARK;q.fillRect(21,y,1,1);if(y>36){q.clearRect(19,y,2,1);}}
 return HER={b,h};}
const WHEEL=13;
function wheel(q,cx,cy,a){for(let y=-WHEEL-1;y<=WHEEL+1;y++)for(let x=-WHEEL-1;x<=WHEEL+1;x++){const d=Math.hypot(x,y);if(d>WHEEL+0.4||d<9.6)continue;q.fillStyle=d>11?(x+y<-9?'#3b3440':K):(x+y<0?'#c9ced6':'#8b919c');q.fillRect(cx+x,cy+y,1,1);}
 q.globalAlpha=0.75;for(let i=0;i<6;i++){const u=a+i*Math.PI/3;line(q,cx,cy,cx+Math.cos(u)*9.5,cy+Math.sin(u)*9.5,1,i%2?'#aab0bb':'#d9dde3');}q.globalAlpha=1;R(q,cx-2,cy-2,4,4,K);R(q,cx-1,cy-1,2,2,'#d9dde3');}
const RW=104,RH=92,OX=48,OY=88;                      /* the drawing's size, and where the ground under the pedals is in it */
const rider=cv(RW,RH);
/* o {a wheel turn, p pedal turn, t, wind -1 to 1, n oranges, jolt 0 to 1, swing her feet, look (0: ahead)} */
function drawRider(o){const q=rider.getContext('2d');q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,RW,RH);const him=cutHim(),her=cutHer();q.translate(OX,OY);
 const rx=-19,fx=23,wy=-WHEEL-1,bx=2,by=-13,sx=-5,sy=-27,hx=15,hy=-31;     /* rear and front wheel, pedals, saddle, head of the frame */
 const foot=u=>[bx+Math.cos(u)*4.5,by+Math.sin(u)*4.5],hip=[-4,-29];
 /* his far leg, behind the frame */
 {const f=foot(o.p+Math.PI),k=knee(hip[0]+1,hip[1],f[0],f[1]-2,11,11,-1);limb(q,[[hip[0]+1,hip[1]],k,[f[0],f[1]-2]],4,TAN2,'#61372c');line(q,bx,by,f[0],f[1],1,'#777d88');R(q,Math.round(f[0])-3,Math.round(f[1])-2,8,3,DARK);R(q,Math.round(f[0])-2,Math.round(f[1])-2,6,2,'#8c8f92');}
 wheel(q,rx,wy,o.a);wheel(q,fx,wy,o.a*1.02+0.4);
 /* mudguards, rack, frame: black with a thin light along the top */
 const bar=(x0,y0,x1,y1)=>{line(q,x0,y0,x1,y1,3,K);line(q,x0,y0-1,x1,y1-1,1,'#5b6272');};
 for(let u=-2.9;u<-0.35;u+=0.05)R(q,Math.round(rx+Math.cos(u)*15),Math.round(wy+Math.sin(u)*15),1,2,u<-1.6?'#4a4f5e':K);for(let u=-2.75;u<-0.75;u+=0.05)R(q,Math.round(fx+Math.cos(u)*15),Math.round(wy+Math.sin(u)*15),1,2,u<-1.6?'#4a4f5e':K);
 line(q,rx,wy,-28,-27,1,'#777d88');line(q,rx,wy,-14,-27,1,'#777d88');R(q,-33,-29,25,3,K);R(q,-33,-29,25,1,'#777d88');
 bar(rx,wy,bx,by);bar(bx,by,sx,sy);bar(rx,wy,sx+1,sy+3);bar(sx+1,sy+4,hx,hy+3);bar(bx,by,hx+1,hy+6);bar(hx,hy-1,hx+3,hy+8);bar(hx+3,hy+8,fx,wy);
 R(q,rx+3,wy-3,20,5,K);R(q,rx+3,wy-3,20,1,'#4a4f5e');R(q,-11,sy-3,12,4,'#5a2f1a');R(q,-11,sy-3,12,1,'#a0643a');R(q,-12,sy-3,2,3,'#5a2f1a');
 /* the basket and what is in it */
 const kx=18,ky=-43;R(q,kx-1,ky+13,3,3,K);
 const heap=[[2,3],[7,3],[11,3],[4,0],[9,0],[6,-3],[1,0],[12,0],[3,-3],[10,-3],[7,-6],[5,-6]],n=Math.min(12,o.n|0);
 heap.slice(0,n).forEach(([x,y],i)=>{const j=o.jolt>0?-Math.round(Math.abs(Math.sin(o.t*22+i*1.7))*o.jolt*4):0;q.drawImage(ORANGE,kx+x-1,ky+y-3+j);});
 for(let y=0;y<13;y++){const in_=y>8?1:0;R(q,kx+in_,ky+y,17-in_*2,1,y===0||y===12?'#5a3216':'#7a4a22');}
 for(let y=1;y<12;y++)for(let x=(y>8?1:0)+1;x<(y>8?15:16);x++){const m=(x+(y%4<2?0:2))%4;R(q,kx+x,ky+y,1,1,m<2?'#d9a55c':m===2?'#b87c3a':'#7a4a22');}
 R(q,kx-1,ky,19,2,'#5a3216');R(q,kx,ky,17,1,'#e6bd7a');
 /* her: on the rack, feet hanging, one arm round him */
 if(her){const ox=-49,oy=-72,w=o.wind,sw=Math.sin(o.t*3.1)*1.6+(o.swing||0);
  /* ponytail: each row further down moves more */
  for(let y=3;y<31;y++){const far=Math.max(0,y-8)/22,dx=Math.round(-Math.abs(w)*far*5-far*2+Math.sin(o.t*9-y*0.35)*far*(1+Math.abs(w)*1.5));q.drawImage(her.h,0,y,48,1,ox+dx,oy+y-Math.round(far*Math.abs(w)*4),48,1);}
  const kn=[-15,-27],ft=[-15+sw,-14];limb(q,[[-21,-28],[kn[0]+2,kn[1]+1],[ft[0]+3,ft[1]-1]],3,SKIN3,'#926e5b');R(q,Math.round(ft[0])+1,Math.round(ft[1])-1,7,3,DARK);R(q,Math.round(ft[0])+2,Math.round(ft[1])-1,5,2,'#ccd1d7');
  q.drawImage(her.b,ox,oy);
  limb(q,[[-22,-29],[kn[0],kn[1]]],4,BLUE,NAVY);limb(q,[[kn[0],kn[1]],[ft[0],ft[1]]],3,SKIN,SKIN2);R(q,Math.round(kn[0])-3,Math.round(kn[1])-1,2,3,BLUE);
  R(q,Math.round(ft[0])-2,Math.round(ft[1])-1,8,4,DARK);R(q,Math.round(ft[0])-1,Math.round(ft[1])-1,6,2,'#f3f5f6');R(q,Math.round(ft[0])-1,Math.round(ft[1])+1,6,1,'#b3b3ba');}
 if(him){const ox=-27,oy=-71;for(let y=0;y<43;y++)q.drawImage(him,0,y,48,1,ox+Math.round((42-y)*0.07),oy+y,48,1);}
 if(her)limb(q,[[-25,-39],[-20,-35],[-11,-36]],2,SKIN,SKIN3);
 /* his near leg, the pedal, the handlebar in his hand, the bell */
 {const f=foot(o.p),k=knee(hip[0],hip[1],f[0],f[1]-2,11,11,-1);limb(q,[hip,k,[f[0],f[1]-2]],4,TAN,TAN2);line(q,bx,by,f[0],f[1],1,'#c9ced6');R(q,bx-2,by-2,4,4,'#777d88');R(q,bx-1,by-1,2,2,K);R(q,Math.round(f[0])-3,Math.round(f[1])-3,9,4,DARK);R(q,Math.round(f[0])-2,Math.round(f[1])-3,7,2,'#f3f5f6');R(q,Math.round(f[0])-2,Math.round(f[1])-1,7,1,'#b3b3ba');}
 line(q,hx,hy-1,hx-1,hy-5,2,'#8b919c');line(q,hx-1,hy-5,hx-6,hy-3,1,'#c9ced6');R(q,hx-9,hy-3,4,2,K);R(q,hx+1,hy-7,4,3,K);R(q,hx+2,hy-7,2,2,'#fff6c8');
 return rider;}
/* put on the picture: it leans by moving its rows sideways, whole pixels only */
function putRider(c,x,y,lean){x=Math.round(x)-OX;y=Math.round(y)-OY;c.imageSmoothingEnabled=false;for(let r=0;r<RH;r+=2){c.drawImage(rider,0,r,RW,2,x+Math.round(lean*(OY-r)/2)/1,y+r,RW,2);}}
KH.rider=drawRider;KH.putRider=putRider;
})(window);
