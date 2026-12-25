/* EnglishTown fun break: Build a Snowman (December, the bus stop; the jobs "dec-snowman" with Bo and "dec-snowman-san" with Lao San, who films it).
   No goal, no score, no English test. What it is about is the snow in her hands:
     1 Roll   the ball follows her finger over the snow, slower the bigger it gets, and grows with every bit of fresh snow it touches. It
              really rolls: leaves, twigs and dents go round with it. Round and round makes a round ball; only straight makes a long, lumpy
              one (as in real life), and he keeps that shape. Three balls: as soon as one is big enough, roll it to the ring or lift it.
     2 Stack  a ball dropped off the middle slides. Push it back with a finger before it falls. A fallen one is only a little smaller.
              Nearly in the middle is fine: then he leans a little for the rest of his life.
     3 Dress  a box of real things (Uncle Wong's cone and his old cap, a bucket, a summer hat ...). They stay just where she puts them.
     4 Two neighbours come by. What they say depends on HER snowman: which hat, how many buttons, does he lean, are there leaves in him.
              Then the photo, and he stays in the street the way she made him (S.games.snowman.made; places/snow.js asks Snowman.art).
   Levels only change how fast a crooked ball slides (and a gust at 3). If she does nothing, the friend finishes the step himself.
   window.Snowman: has(), made(), paint(c, made, x, foot, scale, tilt), art(old picture) for the map.
   The place is the bus stop (build-notes.md, 8): its clean round patch was painted for this game, and he stands there afterwards.
   Needs minigames.js, parts.js, stage.js and fun.js. Plain script, offline. */
(function(global){
'use strict';
const W='assets/world/',H='assets/characters/',BACK=W+'bg-dec-busstop.png',PR=id=>W+'prop-dec-snowman-'+id+'.png';
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k);};
const PX=1.5; /* the size of one snow pixel and of one pixel of the things from the box */
/* the things in the box: picture, w, h, and what it is */
const BOX={cone:['hat-cone',38,40,'hat'],knit:['hat-knit',38,34,'hat'],cap:['hat-cap',42,24,'hat'],bucket:['hat-bucket',38,34,'hat'],straw:['hat-straw',52,22,'hat'],red:['scarf-red',46,34,'scarf'],blue:['scarf-blue',46,34,'scarf'],green:['scarf-green',46,34,'scarf'],carrot:['carrot',24,10,'nose'],coal:['coal',6,6,'coal'],twigl:['twig-l',30,24,'arm'],twigr:['twig-r',30,24,'arm']};
const ORDER=['cone','knit','cap','bucket','straw','red','blue','green','carrot','coal','twigl','twigr'];

/* ================= a ball of snow, in big pixels ================= */
const SN=['#fbfcfe','#e7edf2','#c8e0f2','#a9c9d9','#6e96ac'],balls={};let nBalls=0;
/* r: size, e: how long it is (0 round, 1 a roll), a: which way, s: its own little lumps */
function ballPic(r,e,a,s){r=Math.round(r/PX*2)/2;e=Math.round(e*12)/12;a=Math.round(a*8)/8;const key=r+'|'+e+'|'+a+'|'+s;if(balls[key])return balls[key];if(++nBalls>260){for(const k in balls)delete balls[k];nBalls=1;}
 const n=Math.ceil(r*1.36)*2+3,cv=document.createElement('canvas'),m=(n-1)/2;cv.width=cv.height=n;const c=cv.getContext('2d'),edge=t=>r*(1+e*0.2*Math.cos(2*(t-a))+(0.012+e*0.05)*Math.cos(3*t+s)+0.012*Math.cos(5*t+s*2.3));
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const dx=x-m,dy=y-m,d=Math.hypot(dx,dy),R=edge(Math.atan2(dy,dx));if(d>R)continue;const u=d/R,z=Math.sqrt(Math.max(0,1-u*u)),l=(-dx*0.5-dy*0.72)/R+z*0.42,q=((x+y)&1)*0.07,k=d>R-1?4:l+q>0.6?0:l+q>0.12?1:l+q>-0.34?2:3;c.fillStyle=SN[k];c.fillRect(x,y,1,1);}
 return balls[key]=cv;}
const BIT={leaf:[['#d8792c','#8c4a1c'],4,2],red:[['#c8453a','#7c2024'],4,2],twig:[['#6e4a30','#4a2e22'],6,1],stone:[['#8c98a6','#5a6474'],3,2],dent:[['#a9c6dc','#d6e6f2'],3,1]};
/* the leaves and dents on the side we see */
function bitsDraw(c,b,x,y,k){for(const q of b.bits){if(q[2]<0.12)continue;const w=BIT[q[3]],d=b.r*0.9,s=PX*k,X=x+q[0]*d*k,Y=y+q[1]*d*k,ww=Math.max(1,Math.round(w[1]*(0.45+0.55*q[2])));c.fillStyle=w[0][1];c.fillRect(X-ww*s/2,Y,ww*s,(w[2]+(q[3]==='dent'?0:1))*s);c.fillStyle=w[0][0];c.fillRect(X-ww*s/2,Y,ww*s,w[2]*s);}}
function ballDraw(c,b,x,y,k){k=k||1;const im=ballPic(b.r,b.e,b.a,b.s),w=im.width*PX*k;c.drawImage(im,x-w/2,y-w/2,w,w);bitsDraw(c,b,x,y,k);}

/* ================= him: made = {b: [three balls, each {r, e, a, s, o: how far off the middle of the one below, bits}], it: [{id, b: ball, x, y}]} ================= */
const GAP=0.8,sit=r=>r*0.9;
function centres(bs,x,foot){const o=[];let X=x,Y=0;bs.forEach((b,i)=>{Y=i?Y-(bs[i-1].r+b.r)*GAP:foot-sit(b.r);X=i?X+(b.o||0):X;o.push([X,Y]);});return o;}
function thing(c,id,x,y,k,pic){const q=BOX[id],im=pic(PR(q[0]));if(im)c.drawImage(im,x-q[1]*PX*k/2,y-q[2]*PX*k/2,q[1]*PX*k,q[2]*PX*k);}
function paint(c,m,x,foot,k,tilt,pic){k=k||1;pic=pic||(global.MiniGames&&MiniGames.lib&&MiniGames.lib.pic);const p=centres(m.b,0,0);c.save();c.translate(x,foot);if(tilt)c.rotate(tilt);c.imageSmoothingEnabled=false;
 const put=q=>{const z=p[q.b];if(z)thing(c,q.id,(z[0]+q.x)*k,(z[1]+q.y)*k,k,pic);},behind=q=>BOX[q.id][3]==='arm'&&m.b[q.b]&&Math.abs(q.x)>m.b[q.b].r*0.72;
 m.it.filter(behind).forEach(put);m.b.forEach((b,i)=>ballDraw(c,b,p[i][0]*k,p[i][1]*k,k));m.it.filter(q=>!behind(q)).forEach(put);c.restore();}
const SM=global.Snowman={paint,
 made(){try{const s=global.ET&&ET.S&&ET.S(),g=s&&s.games&&s.games.snowman;return g&&g.made&&g.made.b&&g.made.b.length===3?g.made:null;}catch(e){return null;}},
 has(){return !!SM.made();},
 /* for the map: hers as small as the old one was, with clean pixel edges; the old picture until everything has loaded */
 art(old){const m=SM.made(),pic=n=>{const im=global.View&&View.img(n);return im&&im.naturalWidth?im:null;};if(!m||!old||!global.View)return old;const key=JSON.stringify(m);if(SM._k===key)return SM._p;
  if(m.it.some(q=>!BOX[q.id]||!pic(PR(BOX[q.id][0]))))return old;
  const big=document.createElement('canvas');big.width=300;big.height=360;const b=big.getContext('2d');paint(b,m,150,356,1,0,pic);
  /* small, with hard edges and a dark line, all by drawing: a page opened from the disk may not read pixels back */
  const w=52,h=62,k=0.255,sheet=()=>{const v=document.createElement('canvas');v.width=w;v.height=h;return v;},one=sheet(),cv=sheet(),o=one.getContext('2d'),c=cv.getContext('2d');
  o.imageSmoothingEnabled=true;o.imageSmoothingQuality='high';for(let i=0;i<4;i++)o.drawImage(big,w/2-150*k,h-1-356*k,300*k,360*k);
  const dark=sheet(),d=dark.getContext('2d');d.drawImage(one,0,0);d.globalCompositeOperation='source-in';d.fillStyle='#4e6c8a';d.fillRect(0,0,w,h);for(const [x,y] of [[-1,0],[1,0],[0,-1],[0,1]])c.drawImage(dark,x,y);c.fillStyle='#b4cfe2';c.fillRect(w/2-14,h-3,28,3);c.drawImage(one,0,0);
  cv.naturalWidth=w;cv.naturalHeight=h;cv.complete=true;cv.src='snowman#hers';SM._k=key;SM._p=cv;return cv;}};

if(!global.MiniGames||!MiniGames.stage||!MiniGames.fun)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,Sound,pic}=L,{R,step,text,panel,wood,INK,GOLD}=P,rnd=(a,b)=>a+Math.random()*(b-a);
/* the snow she can roll on, and where he stands, on the painting */
const F={x0:96,x1:560,y0:268,y1:346},AT=[326,320],BIG=[50,38,29],MIN=[36,27,20],FIRST=[[300,306],[214,332],[452,330]];
const BOYS={who:'kid1',spr:'lao-wu-friend',x:112},SAN={who:'laosan',spr:'lao-san-winter',x:112};
const SAY={boy:{start:'Push it round and round! My friend here needs a big friend.',round:"If it only goes straight, you get a sausage. I know. I've made three.",long:'It looks like a sausage! I like sausages.',leaf:"There's a leaf in it! Leave it in. It's pretty.",big:["Whoa! It's bigger than me!","Stop, stop! It won't fit in the street!"],here:'Roll it into the ring!',tum:'Now his tummy!',head:'And now a head! Not too big, or he thinks too much.',lift:'Pick it up! Put it on top. Slowly...',wob:["He's falling! Push him back!",'No, no, no! Catch him!'],fell:['Oh no! He jumped!','He wanted to see the sea.'],up:['Phew! He stopped.','He can stand! Good boy!'],dress:'This is the box! Put on anything you like.',coal:"More buttons! He's a rich man.",photo:"Quick, stand next to him! Everybody say 'snow'!",end:"He's not lonely now. They can talk all night."},
 san:{start:"And... action! Push it round and round. Don't look at me!",round:"Round and round! If it only goes straight, it's a sausage.",long:"It's a very long ball. It's art. Keep going!",leaf:'A leaf! Leave it in. It looks great on film.',big:['Bigger! No, stop! It fills my whole picture!','That is a very big ball. People will love it.'],here:'Roll it into the ring!',tum:'Take two! Now the tummy!',head:'Now the head! This is the big moment!',lift:'Pick it up! Put it on top. Slowly...',wob:["He's falling! I'm still filming! Push him back!",'Catch him! This is so good!'],fell:['He fell! Can he do that again?','That was the best part of the film!'],up:['He stands! The people are crying!','Yes! What an actor!'],dress:"Here's the box! He needs a costume.",coal:'More buttons! He looks like a star.',photo:"And now the last picture! Everybody say 'snow'!",end:"Four hundred people have seen it. One of them is Mum, four hundred times."}};
/* who comes by: [person, sheet, line], and when. The first list looks at the hat, the second at the rest of him */
const HATS={many:['kwok','kwok-winter','So many hats! I have one head and one hat. I feel poor.'],cone:['wong','wong-winter',"That's where my cone is! No, no, leave it. He looks better in it than I do."],cap:['wong','wong-winter','My old cap! I looked for it all summer. He can drive the bus tomorrow.'],bucket:['mrslee','mrslee-winter','I needed that bucket this morning! Well. He needs it more.'],knit:['fong','fong-winter','I made that hat! He can keep it. He looks so cold.'],straw:['jo','jo-winter',"My summer hat! In the snow! He's braver than me."],none:['lau','lau-winter',"No hat? In this weather? I'm cold just looking at him."]};
const REST=[[f=>f.bare,'coco','coco-winter',"He's wearing nothing at all! ...I like him. He's honest."],[f=>f.tummyNose,'amy','amy-winter',"His nose is on his tummy. I'm a nurse. I've seen worse."],[f=>f.lean>9,'kwok','kwok-winter',"He's leaning over. Careful, I think he's listening to us."],[f=>f.long>0.5,'ben','ben-winter','He looks just like my bread this morning. I love him.'],[f=>f.noFace,'coco','coco-winter',"He has no face! It's okay. I'm like that before coffee."],[f=>f.coal>7,'yip','yip-winter','So many buttons! I would like to work with this man.'],[f=>f.scarves>1,'yip','yip-winter','More than one scarf! He knows what winter is.'],[f=>f.leaves>4,'lily','lily-winter',"He's full of leaves! He'll be a garden in the spring."],[f=>f.size>108,'chen','chen-winter',"He's so tall! He can clean the school windows."],[f=>f.size<92,'chen','chen-winter',"He's so small! He can start school on Monday."],[f=>true,'coco','coco-winter',"Oh, he's perfect! He's looking at me. Is he looking at me?"],[f=>true,'ben','ben-winter',"What a face! He can have a free coffee. A cold one."]];

MiniGames.titles.snowman='Build a Snowman';
MiniGames.register('snowman',function(){
 const g={view:{minH:288},voice:'kid1',controls:'tap',capX:376,cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:'BUILD A SNOWMAN',noLose:true,card:{host:'Bo',face:H+'face-bo-kid.png',goal:'Roll three big snowballs, and make him any way you like!'}};
 g.makeWords=function(list,ctx,opts){this.level=clamp((opts&&opts.level)|0||1,1,3);this.film=!!(ctx&&ctx.film);this.host=this.film?SAN:BOYS;this.T=this.film?SAY.san:SAY.boy;this.voice=this.host.who;if(this.film)this.card={host:'Lao San',face:H+'face-lao-san-winter.png',goal:this.card.goal};return [];};
 g.init=function(rt){
  this.rt=rt;MiniGames.fun(rt,this,{});const pr=Object.getPrototypeOf(rt),me=this;rt.drawView=function(){const o=P.hud;P.hud=(c,r)=>me.hud(c,r,o);try{pr.drawView.call(this);}finally{P.hud=o;}};rt.drawResult=c=>me.result(c);rt.plan=()=>({n:4,done:me.ph==='roll'||me.ph==='wob'?me.n:me.ph==='dress'?3:4,open:0});
  S.preload([BACK,W+'prop-dec-snowbank.png'].concat(ORDER.map(i=>PR(BOX[i][0])),S.hostPics('cx-her'),S.hostPics(this.host.spr)));
  this.m={b:[],it:[]};this.ph='roll';this.n=0;this.t0=0;this.talk=null;this.quiet=0;this.said={};this.idle=0;this.fin=new S.Finger(this);this.fin.x=400;this.fin.y=300;this.puffs=[];this.tilt=0;this.tv=0;this.hold=null;this.box=0;this.falls=0;this.slid=0;this.asked=0;this.snap=0;this.look=null;this.fall=null;this.lifted=0;this.showT=0;this.guests=[];this.hop=0;this.shot=null;this.flash=0;this.over=false;this.help=false;this.wind=0;
  this.trk=[0,1].map(()=>{const v=document.createElement('canvas');v.width=640;v.height=110;return v;});this.flakes=[];for(let i=0;i<46;i++)this.flakes.push([rnd(-120,760),rnd(0,480),rnd(14,34),rnd(0,6),i%5?2:3]);
  /* what lies in the snow */this.lie=[];const kinds=['leaf','red','leaf','twig','leaf','stone','red','leaf','twig','red','leaf','leaf','stone','red'];kinds.forEach(k=>this.lie.push({k,x:rnd(130,530),y:rnd(F.y0+4,F.y1-4)}));
  this.her={x:244,y:312,d:0,row:2,mv:0};if(rt.vw)this.onView(rt.vw);this.newBall();};
 g.begin=function(){this.say(this.T.start,3.4);};
 g.onView=function(v){this.dy=S.shift(this.rt,58);this.h=v.H-(v.bot||0);this.add=v.H>380?Math.round((v.H-380)*0.3):0;this.dy-=this.add?0:0;};
 g.G=function(y){return y-this.dy;};
 g.newBall=function(){const q=FIRST[this.n];this.ball={r:9,e:0,a:0,s:Math.floor(Math.random()*60)/10,o:0,bits:[],x:q[0],y:q[1],vx:0,vy:0,h:0,vh:0,dx:0,dy:0,go:0};for(let i=0;i<5;i++)this.stick('dent');this.grid={};const c=this.trk;c.forEach(v=>{const q=v.getContext('2d');q.globalCompositeOperation='destination-out';q.globalAlpha=0.55;q.fillRect(0,0,640,110);q.globalAlpha=1;q.globalCompositeOperation='source-over';});this.rolled=0;};
 g.stick=function(k){const b=this.ball,z=k==='dent'?rnd(-1,1):rnd(-0.2,0.1),a=rnd(0,6.28),s=Math.sqrt(1-z*z);b.bits.push(k==='dent'?[Math.cos(a)*s,Math.sin(a)*s,z,k]:[rnd(-0.3,0.3),0.93,0.2,k]);};
 g.say=function(s,len){if(Array.isArray(s))s=pick(s);this.talk={who:this.host.who,s,t:len||clamp(1.1+s.length*0.045,1.6,3.6)};S.speak(this.rt,[[this.host.who,s]]);};
 g.once=function(k,len){if(this.said[k]||this.talk&&k==='leaf')return;this.said[k]=1;this.say(this.T[k],len);};
 g.onHear=function(){this.say(this.ph==='roll'?(this.ball.r<MIN[this.n]?this.T.round:this.n?this.T.lift:this.T.here):this.ph==='wob'?this.T.wob[0]:this.T.dress);};
 g.onHint=function(){this.onHear();this.showT=4;};
 g.onAct=function(){if(this.ph==='dress'&&this.m.it.length>2){this.photo();return;}this.help=true;this.idle=99;};
 g.puff=function(x,y,n,v){for(let i=0;i<n;i++)this.puffs.push({x:x+rnd(-8,8),y,vx:rnd(-1,1)*(v||60),vy:rnd(-1,-0.2)*(v||60),t:0,l:rnd(0.35,0.75),z:pick([2,3,4])});if(this.puffs.length>90)this.puffs.splice(0,this.puffs.length-90);};
 g.crunch=function(){Sound.tone(rnd(900,1500),0.025,'square',0.010,rnd(500,800));Sound.tone(rnd(240,320),0.05,'triangle',0.022,180);};

 /* ================= her finger ================= */
 g.stackAt=function(){return centres(this.m.b,AT[0],this.G(AT[1]));};
 g.onDown=function(x,y){this.idle=0;if(!this.rt.isAuto()&&!this._fin){this.help=false;this.fin.stop();}
  if(this.ph==='roll'){const b=this.ball;if(b.drop||b.set)return true;if(y<this.G(196)&&Math.hypot(x-b.x,y-(this.G(b.y)-b.r))>b.r+30)return false;this.hold={k:'ball',x,y};return true;}
  if(this.ph==='wob'){this.hold={k:'push',x,y,o:this.ball.o};return true;}
  if(this.ph==='dress'){const p=this.stackAt();for(let i=this.m.it.length-1;i>=0;i--){const q=this.m.it[i],z=p[q.b],w=BOX[q.id],mw=Math.max(13,w[1]*PX/2),mh=Math.max(13,w[2]*PX/2);if(Math.abs(x-z[0]-q.x)<mw&&Math.abs(y-z[1]-q.y)<mh){this.m.it.splice(i,1);this.hold={k:'thing',id:q.id,x:z[0]+q.x,y:z[1]+q.y,fx:x,fy:y,gx:z[0]+q.x-x,gy:z[1]+q.y-y,from:1};Sound.pick();return true;}}
   for(const q of this.cells()){if(x>=q.x&&x<q.x+q.w&&y>=q.y&&y<q.y+q.h){if(q.id==='photo'){this.photo();return true;}if(q.gone)return true;this.hold={k:'thing',id:q.id,x:q.x+q.w/2,y:q.y+q.h/2,fx:x,fy:y,gx:0,gy:-S.holdY()*0.7};Sound.pick();return true;}}}
  return false;};
 g.onMove=function(x,y){this.idle=0;const h=this.hold;if(!h)return;if(h.k==='thing'){h.fx=x;h.fy=y;}else{h.x=x;h.y=y;}};
 g.onUp=function(x,y,cancel){const h=this.hold;this.hold=null;this.idle=0;if(!h)return;
  if(h.k==='ball'){const b=this.ball,p=this.stackAt();
   if(this.n&&b.h>8){const top=p[p.length-1],below=this.m.b[this.m.b.length-1],d=b.x-top[0];if(Math.abs(d)<below.r*0.92&&this.G(b.y)-b.h-sit(b.r)<top[1]+below.r*0.4){b.drop={y:this.G(b.y)-b.h-sit(b.r),v:0};return;}b.vh=0;}
   else if(!this.n&&b.r>=MIN[0]&&Math.hypot(b.x-AT[0],(b.y-AT[1])*1.6)<48)b.set=0.01;}
  else if(h.k==='thing')this.putOn(h);};

 /* ---------- the box ---------- */
 g.cells=function(){const v=this.rt.vw,y0=46+v.top,ch=Math.min(58,(Math.min(this.h,400)-y0-14)/4),x0=478+(1-ease(this.box))*(200+v.r),o=[];if(this.box<=0)return o;ORDER.forEach((id,i)=>o.push({id,x:x0+(i%3)*52,y:y0+5+Math.floor(i/3)*ch,w:52,h:ch,gone:id!=='coal'&&(this.m.it.some(q=>q.id===id)||this.hold&&this.hold.id===id)}));
  o.push({id:'photo',x:10-(1-ease(this.box))*160,y:Math.min(this.h,400)-62,w:112,h:46});return o;};
 g.putOn=function(h){const p=this.stackAt(),w=BOX[h.id],bs=this.m.b,hw=w[1]*PX/2,hh=w[2]*PX/2;let best=-1,bd=1e9;
  p.forEach((z,i)=>{const d=Math.hypot(h.x-z[0],h.y-z[1])/bs[i].r;if(d<bd){bd=d;best=i;}});let ok=bd<1.35;
  const hats=this.m.it.filter(q=>BOX[q.id][3]==='hat'&&q.b===2);
  if(w[3]==='hat'){const z=p[2];let top=z[1]-bs[2].r*0.98;hats.forEach(q=>{top=Math.min(top,z[1]+q.y-BOX[q.id][2]*PX/2+7);});if(Math.abs(h.x-z[0])<bs[2].r+22&&h.y+hh>top-34&&h.y-hh<z[1]){best=2;ok=true;h.y=Math.min(top+(hats.length?4:9),h.y+hh)-hh;if(h.y+hh<top+4)h.y=top+(hats.length?4:9)-hh;if(Math.abs(h.x-z[0])<9)h.x=z[0]+(h.id==='cap'?4:0);}}
  else if(w[3]==='scarf'){const y=(p[2][1]+bs[2].r+p[1][1]-bs[1].r)/2+13;if(Math.abs(h.x-p[2][0])<30&&Math.abs(h.y-y)<26){h.x=p[2][0]+mix(0,h.x-p[2][0],0.2)+5;h.y=y;best=1;ok=true;}}
  else if(w[3]==='arm'){const i=best,z=p[i],r=bs[i].r,sd=h.x<z[0]?-1:1;if(Math.abs(h.x-z[0])<r*1.3+hw&&Math.abs(h.y-z[1])<r*1.3)ok=true;if(ok&&Math.abs(h.x-z[0])>r*0.6)h.x=z[0]+sd*Math.min(Math.abs(h.x-z[0]),r+hw-9);}
  if(!ok||best<0){this.fall={id:h.id,x:h.x,y:h.y,v:0};Sound.tone(300,0.12,'triangle',0.05,150);return;}
  this.m.it.push({id:h.id,b:best,x:Math.round((h.x-p[best][0])*2)/2,y:Math.round((h.y-p[best][1])*2)/2});if(this.m.it.length>30)this.m.it.splice(this.m.it.findIndex(q=>q.id==='coal'),1);
  const n=this.m.it.length;Sound.place();Sound.tone([523,587,659,784,880][n%5],0.12,'sine',0.05,null,0.05);this.tv+=(h.x<p[2][0]?-1:1)*0.16;this.puff(h.x,h.y+hh*0.4,5,34);if(h.id==='coal'&&this.m.it.filter(q=>q.id==='coal').length===8)this.once('coal');this.hop=0.4;};

 /* ---------- facts about him, and who comes ---------- */
 g.facts=function(){const it=this.m.it,b=this.m.b,n=k=>it.filter(q=>BOX[q.id][3]===k),nose=n('nose');return {hats:n('hat'),bare:!it.length,coal:n('coal').length,scarves:n('scarf').length,noFace:!nose.some(q=>q.b===2)&&n('coal').filter(q=>q.b===2).length<2,tummyNose:nose.length>0&&nose[0].b<2,lean:Math.max(Math.abs(b[1].o),Math.abs(b[2].o),Math.abs(b[1].o+b[2].o)),long:Math.max(b[0].e,b[1].e,b[2].e),leaves:b.reduce((a,q)=>a+q.bits.filter(z=>z[3]==='leaf'||z[3]==='red').length,0),size:b[0].r+b[1].r+b[2].r};};
 g.visitors=function(){const f=this.facts(),h=f.hats.length>2?HATS.many:f.hats.length?HATS[f.hats[f.hats.length-1].id]:f.bare?null:HATS.none,q=REST.filter(r=>r[0](f)&&(!h||r[1]!==h[0])).slice(0,h?1:2).map(r=>r.slice(1));return (h?[h]:[]).concat(q);};
 g.photo=function(){if(this.ph!=='dress')return;this.hold=null;this.fall=null;this.fin.stop();this.ph='visit';this.t0=0;this.box=0.999;this.guests=this.visitors().map((v,i)=>({who:v[0],spr:v[1],s:v[2],x:690+this.rt.vw.r+i*150,to:i?540:446,d:0,said:0}));Sound.tone(988,0.2,'sine',0.05);Sound.tone(1319,0.3,'sine',0.05,null,0.12);};
 g.save=function(){const m={v:1,b:this.m.b.map(b=>({r:Math.round(b.r*2)/2,e:Math.round(b.e*100)/100,a:Math.round(b.a*100)/100,s:b.s,o:Math.round(b.o*2)/2,bits:b.bits.map(q=>[+q[0].toFixed(2),+q[1].toFixed(2),+q[2].toFixed(2),q[3]]).filter(q=>q[2]>0).slice(0,14)})),it:this.m.it.slice()};if(this.rt.gsave)this.rt.gsave.made=m;return m;};

 /* ================= time ================= */
 g.update=function(dt){
  const rt=this.rt,auto=rt.isAuto();this.t0+=dt;if(this.talk&&(this.talk.t-=dt)<=0)this.talk=null;if(this.hop>0)this.hop-=dt;if(this.flash>0)this.flash-=dt;if(this.showT>0)this.showT-=dt;
  if(!this.hold||this.help)this.idle+=dt;if(this.idle>(this.ph==='dress'?26:20)&&!auto)this.help=true;
  if(auto||this.help){if(!this.fin.busy()&&!this.hold)this.plan();this._fin=true;this.fin.step(dt);this._fin=false;}
  this.tv+=(-this.tilt*70-this.tv*3.2)*dt;this.tilt+=this.tv*dt;
  if(this.ph==='roll')this.rollStep(dt);else if(this.ph==='wob')this.wobStep(dt);
  else if(this.ph==='dress'){this.box=Math.min(1,this.box+dt*2.2);const h=this.hold;if(h){const k=Math.min(1,dt*20);h.x+=(h.fx+h.gx-h.x)*k;h.y+=(h.fy+h.gy-h.y)*k;}}
  else if(this.ph==='visit')this.visitStep(dt);
  else if(this.ph==='end'&&this.t0>3.4&&!this.over){this.over=true;rt.funEnd({won:true,score:null,text:'Your snowman'});}
  if(this.fall){const f=this.fall;f.v+=700*dt;f.y+=f.v*dt;if(f.y>this.G(338)){this.puff(f.x,this.G(338),8,60);this.fall=null;Sound.tone(150,0.06,'triangle',0.07,80);}}
  for(const p of this.puffs){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=170*dt;}this.puffs=this.puffs.filter(p=>p.t<p.l);
  for(const f of this.flakes){f[1]+=f[2]*dt;f[0]+=(Math.sin(rt.t*0.8+f[3])*7+this.wind*160)*dt;if(f[1]>this.h+8){f[1]=-6;f[0]=rnd(-120,760);}if(f[0]>770)f[0]=-124;}if(this.wind>0)this.wind-=dt*0.6;
  this.herStep(dt);};
 /* the ball follows her finger: heavy when it is big */
 g.rollStep=function(dt){const b=this.ball,h=this.hold,rt=this.rt;
  if(b.set){/* the first ball sinks into its place */b.set+=dt*2.6;b.x+=(AT[0]-b.x)*Math.min(1,dt*9);b.y+=(AT[1]-b.y)*Math.min(1,dt*9);if(b.set>1){b.x=AT[0];b.y=AT[1];this.stand();}return;}
  if(b.drop){const p=this.stackAt(),low=this.m.b[this.m.b.length-1],top=p[p.length-1],want=top[1]-(low.r+b.r)*GAP;b.drop.v+=900*dt;b.drop.y+=b.drop.v*dt;if(b.drop.y>=want){b.o=clamp(b.x-top[0],-low.r*0.86,low.r*0.86);b.drop=null;this.ph='wob';this.t0=0;b.vo=0;b.pack=0;this.tv+=(b.o/low.r)*1.0;Sound.tone(130,0.16,'triangle',0.16,60);this.puff(top[0]+b.o,top[1]-low.r*0.7,14,80);if(Math.abs(b.o)>this.zone())this.say(this.T.wob);}return;}
  const w=13-7*b.r/50,gx=h?h.x:b.x,gy=h?h.y+this.dy+b.r*0.9:b.y,low=this.n&&b.r>=MIN[this.n],up=low&&h&&gy<F.y0-10;
  if(up){/* in her arms */const k=Math.min(1,dt*(9-b.r*0.09));b.x+=(h.x-b.x)*k;const want=Math.max(0,AT[1]-(gy-b.r*0.9)-sit(b.r)*0.0-b.r*0.9);b.y+=(AT[1]+1-b.y)*k;b.h+=(want-b.h)*k;b.vx=b.vy=0;if(!this.lifted){this.lifted=1;Sound.tone(220,0.2,'sine',0.07,440);}return;}
  if(b.h>0&&!up){b.vh+=1000*dt;b.h=Math.max(0,b.h-b.vh*dt);if(!b.h){b.vh=0;this.puff(b.x,this.G(b.y),12,70);Sound.tone(120,0.14,'triangle',0.14,60);}return;}this.lifted=0;
  if(h){b.vx+=((gx-b.x)*w*w-2*w*b.vx)*dt;b.vy+=((gy-b.y)*w*w-2*w*b.vy)*dt;}else{const q=Math.exp(-dt*6);b.vx*=q;b.vy*=q;}
  let sp=Math.hypot(b.vx,b.vy);if(sp>640){b.vx*=640/sp;b.vy*=640/sp;}let nx=clamp(b.x+b.vx*dt,F.x0,F.x1),ny=clamp(b.y+b.vy*dt,F.y0,F.y1);
  /* not through the one who is standing there */if(this.n){const z=this.m.b[0].r*0.86+b.r*0.7,dx=nx-AT[0],dy=(ny-AT[1])*2.3,d=Math.hypot(dx,dy);if(d<z){const a=d?z/d:1;nx=AT[0]+dx*a;ny=AT[1]+dy*a/2.3;if(ny>F.y1||ny<F.y0){ny=clamp(ny,F.y0,F.y1);nx=AT[0]+(dx<0?-1:1)*z;}}}
  const dx=nx-b.x,dy=ny-b.y,dd=Math.hypot(dx,dy*2);b.x=nx;b.y=ny;if(dd<0.05)return;
  /* turn it: right and left round the line to us, near and far over the top */
  const A=dx/b.r,B=dy*1.9/b.r,ca=Math.cos(A),sa=Math.sin(A),cb=Math.cos(B),sb=Math.sin(B);for(const q of b.bits){let X=q[0]*ca-q[1]*sa,Y=q[0]*sa+q[1]*ca,Z=q[2];q[0]=X;q[1]=Y*cb+Z*sb;q[2]=Z*cb-Y*sb;}
  /* fresh snow sticks to it */
  const cell=(b.x/13|0)+','+(b.y/8|0),fresh=this.grid[cell]?0.42:1;this.grid[cell]=1;const r0=b.r;b.r=Math.min(BIG[this.n],b.r+dd*fresh*0.026*(b.r<BIG[this.n]*0.94?1:0.4));this.rolled+=dd;
  /* round or long: the ways it has rolled, added up */
  const th=2*Math.atan2(dy*2,dx),q=dd/340;b.dx=mix(b.dx,Math.cos(th),Math.min(1,q));b.dy=mix(b.dy,Math.sin(th),Math.min(1,q));const long=clamp((Math.hypot(b.dx,b.dy)-0.42)*1.7,0,1);b.e+=(long*clamp(this.rolled/300,0,1)-b.e)*Math.min(1,dt*2);b.a=Math.PI/2;
  /* its road through the snow */
  const [E,I]=this.trk.map(v=>v.getContext('2d')),k=b.r*0.62;E.fillStyle='#b6cfe6';E.beginPath();E.ellipse(b.x,b.y-245,k+2,k*0.34+2,0,0,7);E.fill();I.fillStyle='#d3e3f1';I.beginPath();I.ellipse(b.x,b.y-245,k,k*0.34,0,0,7);I.fill();
  this.go=(this.go||0)+dd;if(this.go>26){this.go=0;this.crunch();this.puff(b.x-Math.sign(dx)*b.r*0.5,this.G(b.y)-2,2,40);}
  for(const l of this.lie)if(!l.got&&Math.abs(l.x-b.x)<b.r*0.7&&Math.abs(l.y-b.y)<6+b.r*0.16){l.got=1;this.stick(l.k);Sound.tone(1400,0.03,'triangle',0.04,1800);if(l.k!=='stone'&&l.k!=='twig')this.once('leaf');}
  if(b.bits.length<9+b.r*0.3&&Math.random()<dd/90)this.stick('dent');
  if(this.rolled>520&&b.e>0.62&&!this.said['long'])this.once('long');else if(this.rolled>380&&!this.said.round&&!this.talk)this.once('round');
  if(r0<MIN[this.n]&&b.r>=MIN[this.n]){this.hop=0.8;Sound.right(3+this.n);this.say(this.n?this.T.lift:this.T.here);}if(r0<BIG[this.n]&&b.r>=BIG[this.n])this.say(this.T.big);};
 g.stand=function(){const b=this.ball;/* the side with the leaves looks at us */for(const q of b.bits)if(q[3]!=='dent'&&q[2]<0.2){q[2]=0.35+Math.abs(q[2])*0.5;q[0]*=0.8;q[1]*=0.8;}this.m.b.push({r:b.r,e:b.e,a:b.a,s:b.s,o:b.o||0,bits:b.bits});this.hold=null;this.fin.stop();Sound.tone(110,0.2,'triangle',0.18,55);Sound.right(this.n*3);this.puff(b.x||AT[0],this.G(AT[1]),16,80);this.hop=0.9;this.n++;this.idle=0;this.showT=0;if(this.n<3){this.ph='roll';this.newBall();this.say(this.n===1?this.T.tum:this.T.head);}else{this.ph='dress';this.t0=0;this.box=0;this.ball=null;this.say(this.T.dress);}};
 /* a crooked ball slides; her finger pushes it back; a nearly straight one packs */
 g.zone=function(){return [0,12,9,7][this.level];};
 g.wobStep=function(dt){const b=this.ball,h=this.hold,low=this.m.b[this.m.b.length-1],z=this.zone(),p=this.stackAt(),top=p[p.length-1];
  if(this.level===3&&!b.gust&&this.t0>0.7){b.gust=1;this.wind=1;b.vo+=rnd(-1,1)<0?-26:26;for(let i=0;i<3;i++)Sound.tone(170+i*24,0.5,'sine',0.03,210,i*0.12);}
  if(h){const want=h.o+(h.x-(h.x0==null?(h.x0=h.x):h.x0));b.vo=(want-b.o)*9;b.o+=b.vo*dt;}
  else{const a=Math.abs(b.o)<=z?-b.o*0-b.vo*5:b.o*[0,3.2,4.6,6][this.level]/(1+(this.falls||0)*0.6);b.vo+=a*dt;b.o+=b.vo*dt;}
  if(Math.abs(b.o)<=z&&Math.abs(b.vo)<14){b.pack+=dt;if(b.pack>0.65){b.x=top[0]+b.o;if(this.n<2||this.slid)this.say(this.T.up);this.stand();return;}}else b.pack=Math.max(0,b.pack-dt);
  if(Math.abs(b.o)>z){this.slid=1;if(Math.random()<dt*14){this.puff(top[0]+b.o*0.7,top[1]-low.r*0.72,1,30);Sound.tone(rnd(300,420),0.04,'triangle',0.02,260);}}
  if(Math.abs(b.o)>low.r*0.9){/* over it goes */b.x=clamp(top[0]+Math.sign(b.o)*(low.r+b.r*0.9),F.x0+10,F.x1-10);b.y=334;b.h=Math.max(20,AT[1]-this.dy-(top[1]-low.r));b.vh=0;b.vx=Math.sign(b.o)*170;b.o=0;b.r=Math.max(MIN[this.n],b.r-2);this.falls=(this.falls||0)+1;this.ph='roll';this.hold=null;this.fin.stop();this.tv+=0.6;Sound.boing();this.say(this.T.fell);this.idle=0;}};
 g.visitStep=function(dt){const G=this.guests,rt=this.rt;this.box=Math.max(0,this.box-dt*2.4);let all=true;G.forEach((q,i)=>{if(i&&!(G[i-1].said>1.1))q.wait=1;else q.wait=0;if(q.wait){all=false;return;}const d=q.to-q.x;if(Math.abs(d)>1){const m=Math.min(Math.abs(d),150*dt);q.x+=Math.sign(d)*m;q.d+=m;all=false;}else{if(!q.said){this.talk={who:q.who,s:q.s,t:clamp(1.4+q.s.length*0.05,2.4,4.4),x:q.x};S.speak(rt,[[q.who,q.s]]);q.len=this.talk.t;}q.said+=dt/(q.len||3)*1.15;if(q.said<1.12)all=false;}});
  if(all&&!this.asked){this.asked=1;this.t1=0;this.say(this.T.photo,2.6);}if(this.asked){this.t1+=dt;if(this.t1>2.5&&!this.snap){this.snap=1;}}};
 g.herStep=function(dt){const q=this.her,b=this.ball;let x=206,y=322,v=230;if(this.ph==='roll'&&b&&!b.drop&&!b.set&&b.h<4){const s=this.hold?(b.vx>18?1:b.vx<-18?-1:q.s||1):q.s||1;q.s=s;x=b.x-s*(b.r+20);y=b.y-3;v=330;}else if(this.ph==='roll'||this.ph==='wob'){x=AT[0]-104;y=326;}else if(this.ph==='visit'||this.ph==='end'){x=214;y=326;}
  x=clamp(x,60,590);const dx=x-q.x,dy=y-q.y,d=Math.hypot(dx,dy);if(d>3){const m=Math.min(d,v*dt);q.x+=dx/d*m;q.y+=dy/d*m;q.d+=m;q.mv=1;q.row=Math.abs(dx)>4?(dx<0?1:2):q.row;}else{q.mv=0;q.row=q.x<(b&&this.ph==='roll'?b.x:AT[0])?2:1;}if((this.asked||this.ph==='end')&&!q.mv)q.row=0;};
 /* self-play, and the friend who helps when nobody plays: the same moves with a finger */
 g.plan=function(){const b=this.ball,f=this.fin;
  if(this.ph==='roll'){if(b.drop||b.set||b.h>0)return;const by=b.y-this.dy-b.r*0.9,goal=Math.min(BIG[this.n]-2,MIN[this.n]+4+this.level);
   if(b.r<goal){const P0=[[b.x,by,0]],cx=this.n?(this.n===1?210:445):AT[0],rx=this.n?84:150,a0=Math.atan2((b.y-306)*3,b.x-cx);for(let i=1;i<=26;i++){const a=a0+i*0.52;P0.push([clamp(cx+Math.cos(a)*rx*(0.62+0.38*Math.sin(i*0.31)),F.x0,F.x1),306+Math.sin(a)*32-this.dy-b.r*0.9,0]);}f.go(P0,null,470);return;}
   if(!this.n){f.go([[b.x,by,0.05],[AT[0],AT[1]-this.dy-b.r*0.9,0.7]],null,260);return;}
   const p=this.stackAt(),t=p[p.length-1],lr=this.m.b[this.m.b.length-1].r,y=t[1]-(lr+b.r)*GAP-22,off=(this.rt.err&&Math.random()<this.rt.err?0.7:0.4)*lr*(Math.random()<0.5?-1:1);f.go([[b.x,by,0.1],[b.x,y,0.2],[t[0]+off,y,0.75]],null,240);return;}
  if(this.ph==='wob'){const p=this.stackAt(),t=p[p.length-1];if(Math.abs(b.o)>this.zone()*0.7&&this.t0>0.35)f.go([[t[0]+b.o,t[1]-50,0],[t[0]+1,t[1]-50,0.5]],null,320);return;}
  if(this.ph==='dress'&&this.box>=1&&!this.fall){if(!this.look){const h=pick(['cone','knit','cap','bucket','straw']),s=pick(['red','blue','green']);this.look=[[h,2,0,-40],['carrot',2,10,6],['coal',2,-9,-4],['coal',2,8,-5],[s,1,0,-30],['twigl',1,-46,-6],['twigr',1,46,-6],['coal',1,-2,2],['coal',1,-1,14]];}
   const q=this.look.shift();if(!q){f.go([[60,this.cells().pop().y+22,0.1]],null,420);return;}const s=this.cells().find(z=>z.id===q[0]);if(!s||s.gone)return;const p=this.stackAt()[q[1]],up=S.holdY()*0.7;f.go([[s.x+s.w/2,s.y+s.h/2,0.1],[p[0]+q[2],p[1]+q[3]+up,0.28]],null,560);}};

 /* ================= the picture ================= */
 g.person=function(c,spr,x,y,o,t){S.blob(c,x,y-1,26,0.2);S.host(c,spr,x,y-(o.hop||0),2,{t,talk:o.talk,row:o.row||0,fr:o.mv?Math.floor(o.d/22)%4:0});};
 g.ballShown=function(c,t){const b=this.ball;if(!b)return;const p=this.stackAt();
  if(this.ph==='wob'){const l=this.m.b[this.m.b.length-1],q=p[p.length-1],k=b.o/l.r;ballDraw(c,b,q[0]+b.o,q[1]-(l.r+b.r)*GAP*Math.sqrt(Math.max(0.2,1-k*k*0.5))+Math.sin(t*22)*(Math.abs(b.o)>this.zone()?0.8:0));return;}
  if(b.drop){ballDraw(c,b,b.x,b.drop.y);return;}const y=this.G(b.y);S.blob(c,b.x,y-1,b.r*(1-Math.min(0.5,b.h/300)),0.26-Math.min(0.14,b.h/900));ballDraw(c,b,b.x,y-sit(b.r)*(b.set?1:1)-b.h);};
 /* a tall screen (a tablet) sees more snow than the painting has: soft drifts, and two heaps in front */
 g.floor=function(q){const v=this.rt.vw,y0=346-this.dy;if(v.H<y0+16)return;const x0=-Math.ceil(v.l)-2,w=Math.ceil(v.W)+4;R(q,x0,y0+8,w,v.H-y0,'#d3e1f2');let s=5;const r=()=>(s=(s*16807)%2147483647)/2147483647,C=['#dfe9f6','#e9f0f9','#c6d8ee','#e4ecf7','#cddcf0'];for(let i=0;i<64;i++){const x=x0+r()*w,y=y0+4+Math.pow(r(),0.8)*(v.H-y0),a=36+r()*92,h=4+r()*9;q.fillStyle=C[i%5];for(let j=-h;j<=h;j+=2){const k=Math.sqrt(1-j*j/h/h),e=Math.round(a*k/4)*4;q.fillRect(Math.round(x-e),Math.round(y+j),e*2,2);}}for(let i=0;i<22;i++)R(q,x0+r()*w,y0+14+r()*(v.H-y0-20),4+r()*8,2,'#b4cbe4');};
 g.draw=function(c,t){const rt=this.rt,v=rt.vw,G=y=>this.G(y);S.back(this,c,BACK,{y:58,low:20,over:q=>this.floor(q)});
  c.drawImage(this.trk[0],0,G(245));c.drawImage(this.trk[1],0,G(245));
  for(const l of this.lie){if(l.got)continue;const w=BIT[l.k];R(c,l.x-w[1],G(l.y)+w[2]*1.5,w[1]*2,1.5,'#a9c4dc');R(c,l.x-w[1],G(l.y),w[1]*2,w[2]*1.5,w[0][0]);R(c,l.x-w[1]+1.5,G(l.y)+w[2]*1.5-1.5,w[1]*2-3,1.5,w[0][1]);}
  /* the ring where he will stand */
  const b=this.ball;if(!this.n&&b&&b.r>=MIN[0]-4&&!b.set){const k=0.6+0.4*Math.sin(t*6);c.lineWidth=5;c.strokeStyle='rgba(46,26,16,0.55)';c.beginPath();c.ellipse(AT[0],G(AT[1]),44+k*2,14+k,0,0,7);c.stroke();c.lineWidth=2.5;c.strokeStyle=GOLD;c.setLineDash([9,6]);c.lineDashOffset=-t*22;c.stroke();c.setLineDash([]);c.lineWidth=1;}
  /* everyone, the far ones first */
  const tk=this.talk&&this.talk.who,list=[],hp=(this.hop>0?Math.abs(Math.sin(this.hop*11))*9:0);
  list.push([this.film?330:324,()=>this.person(c,this.host.spr,this.host.x,G(this.film?330:324),{talk:tk===this.host.who,row:tk===this.host.who||this.asked?0:2,hop:hp},t)]);
  list.push([this.her.y,()=>this.person(c,'cx-her',this.her.x,G(this.her.y),{row:this.her.row,mv:this.her.mv,d:this.her.d,hop:this.ph==='end'||this.asked?hp:0},t)]);
  if(this.m.b.length)list.push([AT[1],()=>{const w=this.m.b[0].r;S.blob(c,AT[0],G(AT[1])-1,w*1.15,0.26);paint(c,this.m,AT[0],G(AT[1]),1,this.tilt*0.5,pic);}]);
  if(b)list.push([this.ph==='wob'||b.drop||b.h>4?400:b.y,()=>this.ballShown(c,t)]);
  this.guests.forEach((q,i)=>{if(q.x<650+v.r)list.push([324+i,()=>this.person(c,q.spr,q.x,G(324+i*4),{talk:tk===q.who,row:this.asked?0:q.to-q.x<-1?1:tk===q.who?0:1,mv:q.to-q.x<-1,d:q.d,hop:this.asked?hp:0},t)]);});
  list.sort((a,z)=>a[0]-z[0]).forEach(q=>q[1]());
  /* where the next ball goes: over his shoulders */
  if(this.n&&this.ph==='roll'&&b&&b.r>=MIN[this.n]&&!b.drop){const p=this.stackAt(),l=this.m.b[this.m.b.length-1],q=p[p.length-1],y=q[1]-(l.r+b.r)*GAP,on=b.h>8&&Math.abs(b.x-q[0])<l.r*0.9;c.globalAlpha=0.75;c.lineWidth=2.5;c.strokeStyle=on?'#fff':GOLD;c.setLineDash([8,6]);c.lineDashOffset=-t*20;c.beginPath();c.arc(q[0],y,b.r*0.94,0,7);c.stroke();c.setLineDash([]);c.lineWidth=1;c.globalAlpha=1;}
  if(this.ph==='wob'&&Math.abs(b.o)>this.zone()){const p=this.stackAt(),q=p[p.length-1],s=b.o>0?-1:1,x=q[0]+b.o-s*(b.r+16),y=q[1]-this.m.b[this.m.b.length-1].r-b.r*0.6,k=Math.sin(t*12)*4;c.fillStyle=INK;tri(c,x+s*k,y,s,13);c.fillStyle=GOLD;tri(c,x+s*k,y,s,9);}
  for(const p of this.puffs){c.globalAlpha=clamp((p.l-p.t)*4,0,1);R(c,p.x-p.z/2,p.y-p.z/2+1,p.z,p.z,'#b4cfe2');R(c,p.x-p.z/2,p.y-p.z/2,p.z,p.z,'#fff');}c.globalAlpha=1;
  if(v.H>430){const im=pic(W+'prop-dec-snowbank.png');if(im)for(const x of [150,-40,430,560])c.drawImage(im,x,v.H-im.naturalHeight*(x===150||x===560?1.4:2),im.naturalWidth*2,im.naturalHeight*2);}
  if(this.fall)thing(c,this.fall.id,this.fall.x,this.fall.y,1,pic);
  c.globalAlpha=0.85;for(const f of this.flakes)R(c,f[0],f[1],f[4],f[4],'#fff');c.globalAlpha=1;
  /* the photo: the picture without the box, the bubbles and the bar */
  if(this.snap&&!this.shot){const cv=document.createElement('canvas'),s=v.S;cv.width=492*s;cv.height=273*s;try{const top=clamp(G(AT[1]+20)-273,0,999);cv.getContext('2d').drawImage(c.canvas,(v.l+80)*s,top*s,492*s,273*s,0,0,cv.width,cv.height);this.shot=cv;}catch(e){this.shot=cv;}this.save();this.flash=0.7;this.ph='end';this.t0=0;Sound.tone(2200,0.03,'square',0.08,900);Sound.tone(1500,0.05,'square',0.06,500,0.07);Sound.star(2);this.hop=1.4;this.say(this.T.end,3.2);}
  if(this.film)this.rec(c,t);
  if(this.box>0)this.boxDraw(c,t);
  if(this.hold&&this.hold.k==='thing'){c.globalAlpha=0.25;c.fillStyle='#2a1206';c.beginPath();c.ellipse(this.hold.x+3,this.hold.y+BOX[this.hold.id][2]*0.75+5,BOX[this.hold.id][1]*0.6,4,0,0,7);c.fill();c.globalAlpha=1;thing(c,this.hold.id,this.hold.x,this.hold.y,1,pic);}
  this.guide(c,t);
  if(this.talk){const q=this.guests.find(q=>q.who===tk),x=q?q.x:this.host.x,y=q?G(324)-122:G(324)-(this.film?124:112);speech(c,this.talk.s,x,y,q?238:this.n?196:300,40+v.top,q?384:4,q?636:this.n?280:470);}
  if(rt.isAuto())this.fin.draw(c);else if(this.help&&this.fin.busy())S.hand(c,this.fin.x,this.fin.y,this.fin.down);
  if(this.flash>0){c.globalAlpha=clamp(this.flash*1.6,0,1);R(c,-v.l,0,v.W+1,v.H+1,'#fff');c.globalAlpha=1;}};
 /* lines of about the same length: never one word alone on the last one */const wrap=(c,s,max)=>{const f=w=>{const o=[];let l='';for(const z of s.split(' ')){const q=l?l+' '+z:z;if(l&&P.textW(c,q,14)>w){o.push(l);l=z;}else l=q;}o.push(l);return o;};let b=f(max);for(let w=max-10;w>70;w-=10){const o=f(w);if(o.length>b.length||o.some(q=>P.textW(c,q,14)>w))break;b=o;}return b;};
 /* a bubble of a few short lines over somebody's head, so it never hides the snowman */
 const speech=(c,s,x,y,wide,top,min,max)=>{const ls=wrap(c,s,wide);const w=Math.max(...ls.map(q=>P.textW(c,q,14)))+18,h=ls.length*17+9;x=Math.round(x);const bx=Math.round(clamp(x-w/2,min,Math.max(min,max-w))),by=Math.max(top,Math.round(y-h-7));panel(c,bx,by,w,h,'#fffdf4');const tx=clamp(x,bx+10,bx+w-10);for(let i=0;i<6;i++){R(c,tx-6+i,by+h-1.5+i,12-2*i,1.2,INK);if(i<5)R(c,tx-4.6+i,by+h-2+i,9.2-2*i,1.2,'#fffdf4');}ls.forEach((q,i)=>text(c,q,bx+w/2,by+13+i*17,14,INK,'center'));};
 const tri=(c,x,y,s,z)=>{c.beginPath();c.moveTo(x-s*z*0.7,y-z);c.lineTo(x+s*z,y);c.lineTo(x-s*z*0.7,y+z);c.fill();};
 /* the first seconds: a hand that draws the circle */
 g.guide=function(c,t){if(this.rt.isAuto()||this.help)return;const b=this.ball,first=this.ph==='roll'&&!this.n&&this.rolled<160&&!this.hold,want=first||this.showT>0||this.idle>7;if(!want||this.hold&&!(this.showT>0))return;
  if(this.ph==='roll'){if(b.r<MIN[this.n]||this.n===0&&b.r<MIN[0]){const a=t*3.4,x=b.x+Math.cos(a)*70,y=this.G(b.y)-b.r+Math.sin(a)*22;c.lineWidth=3;c.strokeStyle='rgba(255,255,255,0.8)';c.setLineDash([7,7]);c.lineDashOffset=-t*30;c.beginPath();c.ellipse(b.x,this.G(b.y)-b.r,70,22,0,0,7);c.stroke();c.setLineDash([]);c.lineWidth=1;S.hand(c,x,y,true);}
   else{const k=(t*0.5)%1,p=this.stackAt(),l=p[p.length-1],tx=this.n?l[0]:AT[0],ty=this.n?l[1]-this.m.b[this.m.b.length-1].r-b.r*0.7:this.G(AT[1])-b.r*0.9;S.hand(c,mix(b.x,tx,ease(k*1.3)),mix(this.G(b.y)-b.r*0.9,ty,ease(k*1.3)),k<0.85);}}
  else if(this.ph==='dress'){const q=this.cells()[this.m.it.length?8:0],p=this.stackAt()[2],k=ease(((t*0.55)%1)*1.3);S.hand(c,mix(q.x+26,p[0],k),mix(q.y+26,p[1]-20,k),true);}};
 g.boxDraw=function(c,t){const q=this.cells(),a=q[0],l=q[11],ph=q[12],h=l.y+l.h-a.y;wood(c,a.x-6,a.y-6,168,h+13);step(c,a.x-2,a.y-2,160,h+4,'#4a2a18');for(let i=1;i<4;i++)R(c,a.x-2,a.y+a.h*i-1.5,160,2,'#6b3f22');for(let i=1;i<3;i++)R(c,a.x+52*i-1,a.y-2,2,h+4,'#6b3f22');
  for(const s of q){if(s.id==='photo')continue;const w=BOX[s.id],im=pic(PR(w[0]));if(!im||s.gone)continue;const cx=s.x+26,cy=s.y+s.h/2;c.globalAlpha=0.35;c.fillStyle='#120804';c.beginPath();c.ellipse(cx,cy+w[2]/2+1,w[1]*0.44,3,0,0,7);c.fill();c.globalAlpha=1;if(s.id==='coal'){for(const [x,y] of [[-13,4],[-4,6],[6,5],[-9,-3],[1,-3],[-4,-10]])c.drawImage(im,cx+x-1,cy+y-2,10,10);}else c.drawImage(im,Math.round(cx-w[1]/2),Math.round(cy-w[2]/2),w[1],w[2]);}
  const on=this.m.it.length>2,k=on?0.5+0.5*Math.sin(t*5):0;panel(c,ph.x,ph.y,ph.w,ph.h,on?(k>0.5?'#ffe08a':'#fff0a0'):'#fff4dc',on?{foot:'#e5b43a'}:{});const im=pic(W+'prop-dec-gift-camera.png');if(im){const z=Math.min(1.2,34/im.naturalHeight);c.drawImage(im,ph.x+9,ph.y+ph.h/2-im.naturalHeight*z/2-1,im.naturalWidth*z,im.naturalHeight*z);}text(c,'Photo!',ph.x+ph.w-11,ph.y+ph.h/2-1,16,INK,'right');};
 /* Lao San is filming: the corners of his phone's picture, a red light and the time */
 g.rec=function(c,t){if(this.ph==='end'&&this.shot)return;const v=this.rt.vw,x0=8-v.l*0,y0=44+v.top,x1=(this.box>0?466:632),y1=this.h-8;c.globalAlpha=0.8;for(const [x,y,a,b] of [[x0,y0,1,1],[x1,y0,-1,1],[x0,y1,1,-1],[x1,y1,-1,-1]]){R(c,a>0?x:x-22,y-1.5,22,3,'#fff');R(c,x-1.5,b>0?y:y-22,3,22,'#fff');}c.globalAlpha=1;};
 g.hud=function(c,rt,runner){const v=rt.vw,y=5+v.top;c.save();c.beginPath();c.rect(492,0,200+v.r,60+v.top);c.clip();runner(c,rt);c.restore();
  wood(c,6,y,122,28);for(let i=0;i<3;i++){const X=22+i*24,on=i<this.n,r=[9,7.5,6][i];c.fillStyle=INK;c.beginPath();c.arc(X,y+14,r+1.5,0,7);c.fill();c.fillStyle=on?'#fbfcfe':i===this.n?'#a9826a':'#5b3524';c.beginPath();c.arc(X,y+14,r,0,7);c.fill();if(on){c.fillStyle='#c8e0f2';c.beginPath();c.arc(X+1.5,y+16,r*0.6,0,7);c.fill();}}const im=pic(PR('hat-cone'));if(im){c.globalAlpha=this.n>2?1:0.4;c.drawImage(im,96,y+2,20,21);c.globalAlpha=1;}
  if(this.film&&this.ph!=='end'){const s=Math.floor(rt.t),m=String(s/60|0)+':'+String(s%60).padStart(2,'0');wood(c,133,y,62,28);if(Math.floor(rt.t*1.6)%2){c.fillStyle='#ff4b3e';c.beginPath();c.arc(146,y+13.5,5,0,7);c.fill();}text(c,m,187,y+13.5,20,'#fff','right','J');}};
 g.result=function(c){const rt=this.rt,b=rt.resultButtons(),k=L.keysHints(),t=rt.t,on=Math.sin(t*4)>0.6&&rt.stateT>=0.8,a=ease(rt.stateT/0.6);
  wood(c,37,3,246,176);panel(c,42,24,236,150,'#fff4dc',{flat:1});text(c,'Your snowman',160,14.5,16,'#ffe08a','center','J');
  /* the photo, dropped on the table */
  c.save();c.translate(160,mix(40,84,a));c.rotate(mix(-0.3,-0.035,a));c.globalAlpha=0.3;R(c,-83,-51,170,109,'#3a1a08');c.globalAlpha=1;R(c,-86,-55,172,110,INK);R(c,-85,-54,170,108,'#fdfaf2');if(this.shot){c.imageSmoothingEnabled=true;c.drawImage(this.shot,-80,-49,160,88.8);c.imageSmoothingEnabled=false;}else if(this.m.b.length===3)paint(c,this.m,0,38,0.36,0,pic);text(c,'He lives at the bus stop now.',0,46.5,9,'#5d5850','center');c.restore();
  const r=rt.res||{};if(r.coins){P.coin(c,143,142);text(c,'+'+r.coins,158,148,15,'#8a5a32','left','J');}
  const btn=(q,s,main,sel)=>{panel(c,q.x,q.y,q.w,q.h,main?(on?'#3aa587':P.TEAL):P.CREAM,main?{lip:'#8fdcc0',foot:'#1c5c49'}:{});text(c,s,q.x+q.w/2-(main&&k?8:0),q.y+q.h/2-0.8,main?14:11,main?'#fff':INK,'center',main?'J':0);if(main&&k){step(c,q.x+q.w-20,q.y+4,12,q.h-9,INK);step(c,q.x+q.w-19,q.y+5,10,q.h-11,P.CREAM);text(c,'E',q.x+q.w-14,q.y+q.h/2-0.8,11,INK,'center','J');}if(sel){c.strokeStyle=GOLD;c.lineWidth=2;c.strokeRect(q.x-2,q.y-2,q.w+4,q.h+4);c.lineWidth=1;}};
  btn(b.again,'Again',false,k&&rt.resultSel===0);btn(b.go,'Go on',true,k&&rt.resultSel===1);};
 g.allLines=function(){const o=[];[['kid1',SAY.boy],['laosan',SAY.san]].forEach(([w,q])=>{for(const k in q)[].concat(q[k]).forEach(s=>o.push([w,s]));});for(const k in HATS)o.push([HATS[k][0],HATS[k][2]]);REST.forEach(q=>o.push([q[1],q[3]]));return o;};
 return g;});
})(window);
