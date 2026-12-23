/* EnglishTown fun break: Tea Foam (May, at Young Ben's tea house). Plan: plans/05-may/mini-games.md. True to the Song: tea was whisked
   white and pictures were drawn in the foam.
   Three teas a round. First she whisks: the whisk follows her finger, fast circles raise bubbles where it goes, and the tea turns white
   (Ben whisks his own bowl beside her). Then Ben draws a picture in his foam and says what it is, and she draws the same one in hers with
   one finger, right under the finger, before the foam sinks. The light round the rim of the bowl shows how white the tea is, and then how
   long the foam still holds. Ben lays his own lines over hers in gold and gives points out of 10.
   Level 1: easy pictures, with a faint line to follow. Level 2: harder ones, the line only shows at first. Level 3: Ben drinks his picture
   before she starts, so she draws it from memory. Whisking fast makes thick foam, which holds a little longer.
   No English test and no hearts (the fun frame, fun.js): the score is the points of the three pictures. Doing nothing ends the round too:
   Ben whisks for her, and the foam sinks by itself.
   The foam is worked out here, not painted: a round field of how much foam there is, turned with the tea, with bubbles laid over it.
   Needs minigames.js, parts.js, stage.js and fun.js first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{shuffle,Sound,pic}=L,{R,step,text,textW,panel,wood,INK,GOLD}=P;
const A='assets/may/item-teafoam-',CH='assets/characters/',BEN='ben',FACE=CH+'face-bj-ben.png',FIG=CH+'figure-bj-ben.png';
const clamp=(v,a,b)=>v<a?a:v>b?b:v,TAU=Math.PI*2;

/* ---------- the pictures: lines in a space 100 wide each way from the middle of the bowl (up is minus) ---------- */
function C(p,shut){const o=[],n=p.length,at=i=>shut?p[(i%(n-1)+n-1)%(n-1)]:p[clamp(i,0,n-1)];
 for(let i=0;i<n-1;i++){const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2);for(let k=0;k<8;k++){const t=k/8,u=t*t,w=u*t;o.push([0,1].map(j=>0.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*u+(3*b[j]-a[j]-3*c[j]+d[j])*w)));}}o.push(p[n-1].slice());return o;}
const O=(x,y,rx,ry,a,b)=>{const o=[],n=Math.max(8,Math.round((rx+(ry||rx))/3));a=a==null?-Math.PI/2:a;b=b==null?a+TAU:b;for(let i=0;i<=n;i++){const q=a+(b-a)*i/n;o.push([x+Math.cos(q)*rx,y+Math.sin(q)*(ry||rx)]);}return o;};
const flip=s=>s.map(p=>[-p[0],p[1]]),both=s=>[s,flip(s)];
const PICS={
 moon:['a moon',()=>[O(-4,0,64,64,-1.2,-TAU+1.2).concat(O(42,0,64,64,1.98,4.3)),]],
 fish:['a fish',()=>[C([[-82,-36],[-46,8],[-4,38],[44,28],[76,0],[44,-28],[-4,-38],[-46,-8],[-82,36]]),C([[-82,-36],[-70,0],[-82,36]]),O(46,-6,5)]],
 heart:['a heart',()=>both(C([[0,-24],[-24,-56],[-62,-46],[-66,-4],[-36,34],[0,66]]))],
 leaf:['a leaf',()=>[C([[-60,38],[-46,-14],[4,-50],[74,-56]]),C([[-60,38],[-8,44],[46,10],[74,-56]]),C([[-88,60],[-60,38],[0,-2],[44,-34]])]],
 cat:['a cat',()=>[[[-52,-12],[-52,-64],[-22,-42],[22,-42],[52,-64],[52,-12]],C([[52,-12],[56,18],[36,46],[0,56],[-36,46],[-56,18],[-52,-12]]),O(-22,-4,5,7),O(22,-4,5,7),C([[-16,22],[-8,30],[0,20],[8,30],[16,22]]),[[34,16],[86,8]],[[34,26],[84,34]],[[-34,16],[-86,8]],[[-34,26],[-84,34]]]],
 boat:['a boat',()=>[[[-82,24],[82,24],[50,58],[-50,58],[-82,24]],[[0,24],[0,-70]],C([[0,-66],[36,-44],[52,-14],[50,10]]),[[50,10],[0,10]],[[0,-28],[46,-28]]]],
 flower:['a flower',()=>{const o=[];for(let i=0;i<=80;i++){const a=i/80*TAU-Math.PI/2,r=32+15*Math.cos((a+Math.PI/2)*5);o.push([Math.cos(a)*r,-24+Math.sin(a)*r]);}return [o,O(0,-24,8),C([[0,16],[4,44],[-2,78]]),C([[2,56],[22,34],[44,36],[28,54],[2,58]])];}],
 umbrella:['an umbrella',()=>[C([[-74,2],[-56,-38],[0,-62],[56,-38],[74,2]]),O(-49,2,25,13,Math.PI,TAU).concat(O(0,2,24,13,Math.PI,TAU),O(49,2,25,13,Math.PI,TAU)),[[0,-76],[0,48]],C([[0,48],[-6,64],[-22,62],[-24,48]])]],
 duck:['a duck',()=>[C([[-76,-6],[-46,14],[-10,4],[14,0],[20,-20],[14,-44],[34,-62],[56,-46],[50,-22],[54,14],[34,46],[-10,56],[-52,42],[-76,-6]]),[[56,-46],[80,-36],[54,-28]],O(38,-44,4),C([[-32,22],[-6,38],[20,20]])]],
 sun:['the sun',()=>[O(0,0,34)].concat([0,1,2,3,4,5,6,7].map(i=>{const a=i*TAU/8-Math.PI/2;return [[Math.cos(a)*48,Math.sin(a)*48],[Math.cos(a)*72,Math.sin(a)*72]];}))],
 house:['a house',()=>[C([[-86,-2],[-54,-18],[-36,-52]]).concat([[36,-52]],C([[36,-52],[54,-18],[86,-2]]),[[-86,-2]]),[[-58,0],[-58,58],[58,58],[58,0]],[[-14,58],[-14,20],[14,20],[14,58]]]],
 rabbit:['a rabbit',()=>[O(0,26,42,36)].concat(both(C([[-24,-2],[-36,-46],[-24,-78],[-10,-48],[-8,-8]])),[O(-16,20,4,6),O(16,20,4,6),C([[-10,40],[-5,46],[0,38],[5,46],[10,40]])],both([[26,38],[64,34]]))],
 bird:['a bird',()=>[C([[-84,-24],[-42,-14],[-8,-30],[18,-54],[46,-44],[52,-20],[36,14],[2,32],[-38,16],[-84,-24]]),[[50,-38],[74,-30],[52,-20]],O(32,-34,4),C([[-32,-6],[0,-12],[20,-4],[2,14],[-32,-6]]),C([[-74,52],[-10,46],[74,56]]),[[0,32],[2,47]],[[16,26],[18,49]]]],
 butterfly:['a butterfly',()=>both(C([[0,-12],[-28,-54],[-70,-58],[-78,-20],[-46,4],[0,0]])).concat(both(C([[0,2],[-46,8],[-60,38],[-34,58],[-10,34],[0,10]])),[[[0,-24],[0,42]]],both(C([[0,-24],[-6,-48],[-22,-66]])))],
 lantern:['a lantern',()=>[O(0,-4,54,40),C([[0,-44],[-24,-26],[-24,18],[0,36]]),C([[0,-44],[24,-26],[24,18],[0,36]]),[[-20,-44],[20,-44]],[[-20,36],[20,36]],[[0,-44],[0,-76]],[[0,36],[0,74]],[[-10,40],[-12,64]],[[10,40],[12,64]]]]};
const LV=[null,{p:['moon','fish','heart','leaf'],need:32,time:22,guide:1},{p:['cat','boat','flower','umbrella','duck','sun','house'],need:38,time:22,guide:0.5},{p:['rabbit','bird','butterfly','lantern','duck','flower'],need:44,time:22,guide:0}];
const lines=id=>{const m=lines.m||(lines.m={});return m[id]||(m[id]=PICS[id][1]());};
/* points every few steps along the lines, each with the way the line runs there */
function dots(ls,gap){const o=[];for(const l of ls){let left=0;if(l.length===1)o.push([l[0][0],l[0][1],0,0]);for(let i=1;i<l.length;i++){const a=l[i-1],b=l[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]);let s=left;while(s<d){o.push([a[0]+(b[0]-a[0])*s/d,a[1]+(b[1]-a[1])*s/d,(b[0]-a[0])/d,(b[1]-a[1])/d]);s+=gap;}left=s-d;}}return o;}
/* how well her lines (H) match Ben's (M): a drawing that is a little to one side, or a little big or small, counts as well as one in place */
function match(M,H){if(!H.length)return {f:0,n:0,s:1,x:0,y:0};
 const mid=q=>{const x=q.reduce((a,p)=>a+p[0],0)/q.length,y=q.reduce((a,p)=>a+p[1],0)/q.length;return [x,y,Math.sqrt(q.reduce((a,p)=>a+(p[0]-x)**2+(p[1]-y)**2,0)/q.length)||1];},a=mid(M),b=mid(H);
 const near=(P,Q)=>{let t=0;for(const p of P){let m=1e9;for(const q of Q){const e=(p[0]-q[0])**2+(p[1]-q[1])**2;if(e<440){const d=Math.sqrt(e)+(q[2]||q[3]?9*(1-Math.abs(p[2]*q[2]+p[3]*q[3])):0);if(d<m)m=d;}}t+=clamp(1-(m-5)/16,0,1);}return t/P.length;};
 let best=null;const s0=clamp(a[2]/b[2],0.72,1.4),go=(s,x,y)=>{const Q=H.map(p=>[(p[0]-b[0])*s+x,(p[1]-b[1])*s+y,p[2],p[3]]),c=near(M,Q),e=near(Q,M),f=(c+e?2*c*e/(c+e):0)*(0.6+0.4*c)*Math.min(1,1.7*M.length/H.length);if(!best||f>best.f)best={f,s,x:x-b[0]*s,y:y-b[1]*s};};
 go(1,b[0],b[1]);const X=clamp(a[0],b[0]-34,b[0]+34),Y=clamp(a[1],b[1]-34,b[1]+34);for(const s of [s0,(1+s0)/2])for(const dx of [-9,0,9])for(const dy of [-9,0,9])go(s,X+dx,Y+dy);
 best.n=Math.max(1,Math.round(10*clamp((best.f-0.28)/0.52,0,1)));return best;}

/* ---------- the foam ---------- */
const TINT=[[43,33,15],[62,49,22],[88,72,34],[118,100,52],[150,133,80],[182,168,116],[209,199,156],[230,223,192],[244,240,220],[254,252,243]];
let TEX=null;
/* bubbles: how near each place is to the skin between two bubbles, 0 the middle of one, 1 the skin */
function bubbles(N,size,seed){const n=Math.ceil(N/size)+2,o=new Float32Array(N*N),r=(i,j,k)=>{const s=Math.sin(i*127.1+j*311.7+k*74.7+seed)*43758.5453;return s-Math.floor(s);},px=[],py=[];
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){px.push((i-0.5+r(i,j,1)*0.9)*size);py.push((j-0.5+r(i,j,2)*0.9)*size);}
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const ci=Math.floor(x/size)+1,cj=Math.floor(y/size)+1;let a=1e9,b=1e9;for(let j=Math.max(0,cj-1);j<=Math.min(n-1,cj+1);j++)for(let i=Math.max(0,ci-1);i<=Math.min(n-1,ci+1);i++){const q=j*n+i,d=Math.hypot(x-px[q],y-py[q]);if(d<a){b=a;a=d;}else if(d<b)b=d;}o[y*N+x]=clamp(1.08-(b-a)/size*1.7,0,1);}
 return o;}
const TN=268;
function Foam(rx,ry){this.rx=rx;this.ry=ry;const w=this.w=rx*2,h=this.h=ry*2,G=this.G=84;TEX=TEX||[bubbles(TN,12,3),bubbles(TN,4.6,8)];
 this.F=new Float32Array(G*G);this.F2=new Float32Array(G*G);this.ink=new Float32Array(w*h);this.a=0;this.w0=0;this.p=0;this.sink=0;this.dirty=true;
 const n=[],u=[],v=[],sh=[],li=[],lu=[],gl=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=(x+0.5-rx)/rx,b=(y+0.5-ry)/ry,d=a*a+b*b;if(d>1)continue;n.push(y*w+x);u.push(a);v.push(b);const r=Math.sqrt(d);
   sh.push(-0.34*clamp((r-0.83)/0.17,0,1)*clamp(0.35-(a+b*1.2)*0.6,0,1)-(r>0.975?0.12:0));{const e=Math.hypot((a+0.1)/0.62,(b+0.62)/0.2),w=Math.sin(b*40+Math.sin(a*9)*1.5);gl.push((e<1&&w>-0.55?0.17*(1-e*0.4):0)+(Math.abs(r-0.9)<0.018&&a+b>0.5?0.13:0)+0.05*(1-r)+0.03);}lu.push(0.09*Math.sin(a*7+Math.sin(b*5+1)*2.2)*Math.cos(b*8-a*3+Math.sin(a*6))-0.05);li.push(0.3+0.8*(1-d)+0.3*(0.5+0.5*Math.sin(a*8+Math.sin(b*6)*2)*Math.cos(b*9+a*4)));}
 this.n=Int32Array.from(n);this.u=Float32Array.from(u);this.v=Float32Array.from(v);this.sh=Float32Array.from(sh);this.li=Float32Array.from(li);this.lu=Float32Array.from(lu);this.gl=Float32Array.from(gl);
 this.cv=document.createElement('canvas');this.cv.width=w;this.cv.height=h;this.q=this.cv.getContext('2d');this.im=this.q.createImageData(w,h);this.px=new Uint32Array(this.im.data.buffer);this.col=Uint32Array.from(TINT.map(c=>(255<<24|c[2]<<16|c[1]<<8|c[0])>>>0));}
/* the whisk goes by: more foam round it. x, y in the round of the bowl, -1 to 1 */
Foam.prototype.beat=function(x,y,k,r){const G=this.G,c=Math.cos(-this.a),s=Math.sin(-this.a),X=((x*c-y*s)+1)/2*(G-1),Y=((x*s+y*c)+1)/2*(G-1),q=(r||0.24)*G/2,F=this.F;
 for(let j=Math.max(0,Math.floor(Y-q));j<=Math.min(G-1,Y+q);j++)for(let i=Math.max(0,Math.floor(X-q));i<=Math.min(G-1,X+q);i++){const d=1-Math.hypot(i-X,j-Y)/q;if(d>0){const e=j*G+i;F[e]=Math.min(1,F[e]+k*d);}}};
Foam.prototype.step=function(dt){const G=this.G,F=this.F,E=this.F2,p=this.p,up=Math.min(1,dt*1.1),dn=Math.min(1,dt*0.55);this.a+=this.w0*dt;
 for(let j=0;j<G;j++)for(let i=0;i<G;i++){const e=j*G+i,f=F[e],m=(F[i?e-1:e]+F[i<G-1?e+1:e]+F[j?e-G:e]+F[j<G-1?e+G:e])/4;let g=f+(m-f)*0.22;g+=(p-g)*(g<p?up:dn);E[e]=g;}
 this.F=E;this.F2=F;this.dirty=true;};
Foam.prototype.line=function(x0,y0,x1,y1,r){const n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)/1.4)),w=this.w,h=this.h,I=this.ink;for(let k=0;k<=n;k++){const x=x0+(x1-x0)*k/n+this.rx,y=y0+(y1-y0)*k/n+this.ry;
  for(let j=Math.max(0,Math.floor(y-r));j<=Math.min(h-1,y+r);j++)for(let i=Math.max(0,Math.floor(x-r));i<=Math.min(w-1,x+r);i++){const d=(1-Math.hypot(i+0.5-x,j+0.5-y)/r)*2.3;if(d>0){const e=j*w+i;if(d>I[e])I[e]=d>1?1:d;}}}this.dirty=true;};
Foam.prototype.clear=function(){this.F.fill(0);this.ink.fill(0);this.p=0;this.sink=0;this.w0=0;this.dirty=true;};
Foam.prototype.paint=function(){if(!this.dirty)return this.cv;this.dirty=false;const {n,u,v,sh,li,lu,gl,px,col,ink,F,G,rx}=this,c=Math.cos(-this.a),s=Math.sin(-this.a),B=TEX[0],T=TEX[1],H=TN/2,k=(G-1)/2,sk=this.sink*1.6;
 for(let i=0;i<n.length;i++){const a=u[i]*c-v[i]*s,b=u[i]*s+v[i]*c,X=(a+1)*k,Y=(b+1)*k,x=X|0,y=Y|0,fx=X-x,fy=Y-y,e=y*G+x,f0=F[e]+(F[e+1]-F[e])*fx,f1=F[e+G]!==undefined?F[e+G]+(F[e+G+1]-F[e+G])*fx:f0,f=f0+(f1-f0)*fy,
   t=((b*rx+H)|0)*TN+((a*rx+H)|0),m=f*(1-f);let q=f+(B[t]-0.42)*m*2.1+(T[t]-0.5)*(0.1+0.14*f+m*0.5)+sh[i]+lu[i]*f+(f<0.4?gl[i]*(1-f*2.5):0);
  if(sk>li[i])q-=(sk-li[i])*2.4*(1.15-B[t]*0.75);const I=ink[n[i]];if(I>0){const e=I*(0.82+T[t]*0.4);q=e>=1?0.1+B[t]*0.16:q*(1-e)+0.16*e;}
  px[n[i]]=col[q<0?0:q>=0.999?9:(q*10)|0];}
 this.q.putImageData(this.im,0,0);return this.cv;};

/* ---------- what Ben says ---------- */
const SAY={start:'Make the tea white. Round and round!',again:'New tea! Round and round!',fast:'Faster! Round and round!',help:'I can help you. Look!',thick:'Wow! Look at that foam!',drink:'Mmm! Good tea. Now you draw it!',quick:'Quick! The foam is going down!',
 none:"It's all white! Is it a cloud?",good:'Very good! I like it!',nice:'Nice! I know what it is!',odd:"Hmm! Is it a shoe? It's a good shoe.",great:"You're good at this! Cheers!",end:"Let's drink our pictures. Cheers!"};
const isIt=n=>n==='the sun'?'the sun':n,LOOK=n=>"Look! It's "+n+'. Can you draw it?',WOW=n=>'Wow! '+(n==='the sun'?"It's the sun":"That's "+n)+'! I love it!',ISIT=n=>'Is it '+n+'? Yes! I think so!';

/* her bowl: the middle of the tea and how big its round is; Ben's; the places of the rest */
const X0=320,Y0=162,RX=132,RY=100,BX=84,BY=203,BRX=57,BRY=43,BK=0.43,EDGE=142,DONE={x:502,y:238,w:130,h:42};
MiniGames.register('teafoam',function(){
 const g={view:{minH:288},voice:BEN,controls:'tap',cfg:{warm:0,rush:0},minWords:0,maxWords:0,title:'TEA FOAM',card:{host:'Young Ben',face:FACE,goal:'Whisk the tea white. Then draw in it!'}};
 g.PICS=PICS;g.match=match;g.dots=dots;g.lines=lines;g.LV=LV;
 g.makeWords=function(list,ctx,opts){this.level=clamp((opts&&opts.level)|0||1,1,3);return [];};
 g.init=function(rt){this.rt=rt;MiniGames.fun(rt,this,{better:'more',unit:s=>s+' points'});this.frame(rt);S.preload(['assets/may/scene-teahouse.png',A+'bowl.png',A+'cup.png',A+'whisk.png',A+'spoon.png',FACE,FIG]);
  this.mine=this.mine||new Foam(RX,RY);this.his=this.his||new Foam(BRX,BRY);this.fin=new S.Finger(this);this.fx=[];this.talk=null;this.done=[];this.total=0;this.over=false;this.n=-1;this.lv=LV[this.level];this.plan=shuffle(this.lv.p.slice()).slice(0,3);this.next();};
 g.begin=function(){this.say(SAY.start,4);};
 /* the runner's top bar shows hearts and its result card is small: a fun break on a full screen draws its own */
 g.frame=function(rt){const pr=Object.getPrototypeOf(rt),me=this;rt.drawView=function(){const o=P.hud;P.hud=(c,r)=>me.hud(c,r,o);try{pr.drawView.call(this);}finally{P.hud=o;}};rt.drawResult=c=>me.result(c);rt.plan=()=>({n:3,done:Math.min(3,me.done.length),open:0});};
 g.say=function(s,t){this.talk={s,t:t||3};S.speak(this.rt,[[BEN,s]]);};
 g.onHear=function(){this.say(this.talk?this.talk.s:this.ph==='whisk'?SAY.start:LOOK(PICS[this.id][0]),3);};
 g.onHint=function(){if(this.ph==='draw')this.tip=3;else if(this.ph==='whisk')this.spin=Math.max(this.spin,0.9);};
 g.to=function(ph){this.ph=ph;this.t0=0;};
 g.next=function(){this.n++;this.id=this.plan[this.n];this.mine.clear();this.his.clear();this.strokes=[];this.cur=null;this.hold=false;this.w={x:X0+40,y:Y0+10,vx:0,out:0,a:0};this.p=0;this.spin=0;this.idle=0;this.slow=0;this.helped=false;this.tick=0;this.tw=0;this.tip=0;this.warned=false;this.res=null;this.sk=0;this.drunk=0;this.pop=null;
  this.M=dots(lines(this.id),5);this.hisN=0;this.time=this.timeMax=this.lv.time;this.to('whisk');if(this.n)this.say(SAY.again,2.5);};
 const inBowl=(x,y,k)=>((x-X0)/RX)**2+((y-Y0)/RY)**2<=k*k;
 g.onDown=function(x,y){this.idle=0;
  if(this.ph==='whisk'){if(!inBowl(x,y,1.12))return false;this.hold=true;this.moveTo(x,y,true);return true;}
  if(this.ph==='draw'){const d=DONE;if(this.strokes.length&&x>=d.x-6&&x<=d.x+d.w+6&&y>=d.y-6&&y<=d.y+d.h+8){this.finished();return false;}if(!inBowl(x,y,1.04))return false;this.cur=[[x-X0,y-Y0]];this.strokes.push(this.cur);this.mine.line(x-X0,y-Y0,x-X0,y-Y0,6);Sound.tone(420,0.04,'sine',0.03,300);return true;}
  if(this.ph==='judge'&&this.t0>2.6){this.t0=Math.max(this.t0,9);return false;}return false;};
 g.moveTo=function(x,y,first){const w=this.w,a=(x-X0)/RX,b=(y-Y0)/RY,d=Math.hypot(a,b),k=d>0.8?0.8/d:1;w.tx=X0+a*k*RX;w.ty=Y0+b*k*RY;if(first){w.x=w.tx;w.y=w.ty;}};
 g.onMove=function(x,y){this.idle=0;if(this.ph==='whisk'&&this.hold)this.moveTo(x,y);
  else if(this.ph==='draw'&&this.cur){const a=(x-X0)/RX,b=(y-Y0)/RY,d=Math.hypot(a,b),k=d>0.97?0.97/d:1,X=a*k*RX,Y=b*k*RY,l=this.cur[this.cur.length-1];if(Math.hypot(X-l[0],Y-l[1])<1.5)return;this.mine.line(l[0],l[1],X,Y,5.4);this.cur.push([X,Y]);this.tick+=Math.hypot(X-l[0],Y-l[1]);if(this.tick>34){this.tick=0;Sound.tone(300+Math.random()*60,0.05,'sine',0.016,240);}}};
 g.onUp=function(){this.hold=false;this.cur=null;};
 g.targets=function(){return this.ph==='whisk'?[{id:'whisk',x:X0-RX,y:Y0-RY,w:RX*2,h:RY*2}]:this.ph==='draw'&&this.strokes.length?[Object.assign({id:'done'},DONE)]:[];};
 g.pick=function(id){this.idle=0;if(id==='whisk'&&this.ph==='whisk')this.spin=Math.max(this.spin,0.55);if(id==='done'&&this.ph==='draw'&&this.strokes.length)this.finished();};
 g.bub=function(x,y,n,up){for(let i=0;i<n&&this.fx.length<70;i++)this.fx.push({x:x+(Math.random()-0.5)*34,y:y+(Math.random()-0.5)*14,vx:(Math.random()-0.5)*50,vy:-(up||30)-Math.random()*40,r:1.5+Math.random()*3,l:0.35+Math.random()*0.5});};
 /* the whisk: how far it goes, how fast, and how it turns the tea */
 g.whisking=function(dt){const w=this.w,rt=this.rt,f=this.mine;this.tw+=dt;
  if(this.spin>0||this.helped){this.spin-=dt;w.a+=dt*13;w.tx=X0+Math.cos(w.a)*RX*0.58;w.ty=Y0+Math.sin(w.a)*RY*0.58;}
  const x0=w.x,y0=w.y;if(w.tx!=null){w.x=w.tx;w.y=w.ty;}const a=(x0-X0)/RX,b=(y0-Y0)/RY,c=(w.x-X0)/RX,d=(w.y-Y0)/RY,go=Math.hypot(c-a,d-b),v=dt>0?go/dt:0,turn=Math.atan2(a*d-b*c,a*c+b*d);
  w.vx+=((w.x-x0)/Math.max(dt,0.008)-w.vx)*Math.min(1,dt*14);w.v=(w.v||0)+(v-(w.v||0))*Math.min(1,dt*8);
  if(go>0.001){const n=Math.ceil(go/0.09);for(let i=1;i<=n;i++)f.beat(a+(c-a)*i/n,b+(d-b)*i/n,0.12*clamp(w.v/4,0.25,1.3)*Math.min(1,go/n/0.05));this.p+=go*clamp((w.v-0.8)/4,0.3,1.05)/this.lv.need;this.tick+=go;}
  else this.p=Math.max(0,this.p-dt*0.012);
  f.w0+=((Math.abs(turn)<2&&dt>0?turn/dt:0)*0.42-f.w0)*Math.min(1,dt*(go>0.001?3:0.9));f.p=this.p;
  if(this.tick>0.95){this.tick=0;const q=this.p;Sound.tone(210+q*170+Math.random()*50,0.06,'triangle',0.035,130+q*110);Sound.tone(1500+Math.random()*500,0.03,'sawtooth',0.006,900);this.bub(w.x,w.y,1+Math.round(q*2+w.v/5),20+w.v*4);}
  this.slow=w.v<2.2?this.slow+dt:0;if(this.slow>4.5&&!this.helped&&!(rt.talkT>0)&&this.t0>5){this.slow=0;this.say(SAY.fast,2.4);}
  if(this.idle>11&&!this.helped){this.helped=true;this.say(SAY.help,2.6);}
  const h=this.his;h.p=Math.min(1,this.p*1.05);h.w0+=(4-h.w0)*Math.min(1,dt*2);const ba=this.t0*9;h.beat(Math.cos(ba)*0.55,Math.sin(ba)*0.55,0.1,0.3);
  if(this.p>=1){this.p=1;f.p=h.p=1.02;this.hold=false;this.fast=!this.helped&&this.tw<this.lv.need/5.2+1.2;if(this.fast){this.time=this.timeMax=this.lv.time+3;}this.to('white');this.pop={s:'White!',t:0};Sound.right(4);this.bub(X0,Y0,22,60);if(this.fast)this.say(SAY.thick,1.8);}};
 g.update=function(dt){const rt=this.rt;this.t0+=dt;this.idle+=dt;if(this.talk){this.talk.t-=dt*(rt.talkT>0?0.4:1);if(this.talk.t<=0)this.talk=null;}if(this.pop){this.pop.t+=dt;if(this.pop.t>1.1)this.pop=null;}
  for(const b of this.fx){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=130*dt;b.l-=dt;}this.fx=this.fx.filter(b=>b.l>0);if(this.tip>0)this.tip-=dt;
  const m=this.mine,h=this.his,w=this.w,ph=this.ph;
  if(ph==='whisk'){if(dt>0)this.whisking(dt);}
  else if(ph==='white'){m.p=h.p=1.02;m.w0*=Math.exp(-dt*3);h.w0*=Math.exp(-dt*3);w.out=Math.min(1,w.out+dt*2.2);if(this.t0>(this.fast?1.5:1)){this.to('show');this.say(LOOK(PICS[this.id][0]),3.4);}}
  /* Ben's picture, line by line */
  else if(ph==='show'){m.w0*=Math.exp(-dt*5);h.w0*=Math.exp(-dt*5);const N=this.hd=this.hd&&this.hd.id===this.id?this.hd:{id:this.id,l:lines(this.id).map(l=>dots([l],3)),n:0};if(!N.n)N.n=N.l.reduce((a,l)=>a+l.length,0);
   const to=Math.min(N.n,Math.floor(clamp((this.t0-0.3)/1.9,0,1)*N.n));let i=0;for(const l of N.l)for(let k=0;k<l.length;k++,i++)if(i>=this.hisN&&i<to){const q=l[k],o=k?l[k-1]:q;h.line(o[0]*BK,o[1]*BK,q[0]*BK,q[1]*BK,2.6);this.pen=[BX+q[0]*BK,BY+q[1]*BK];if(i%14===0)Sound.tone(360+i%5*30,0.04,'sine',0.018);}this.hisN=to;
   if(to>=N.n&&this.t0>2.4){if(this.level<3)this.toDraw();else if(this.t0>4.6&&!(rt.talkT>0)){this.to('drink');this.say(SAY.drink,3);}}}
  else if(ph==='drink'){if(this.t0>0.75&&!this.drunk){this.drunk=1;h.ink.fill(0);h.F.fill(0.16);h.p=0.16;h.dirty=true;[0,0.16,0.32].forEach(d=>Sound.tone(240,0.09,'sine',0.06,170,d));}if(this.t0>1.7)this.toDraw();}
  else if(ph==='draw'){if(this.strokes.length||!(rt.talkT>0))this.time-=dt;const s=1-this.time/this.timeMax;if(Math.floor(s*160)!==this.ss){this.ss=Math.floor(s*160);m.sink=s;m.dirty=true;}
   if(this.time<6&&!this.warned){this.warned=true;this.say(SAY.quick,2.4);}if(this.time<5&&Math.ceil(this.time)!==this.sec){this.sec=Math.ceil(this.time);Sound.tone(660,0.05,'triangle',0.04);}if(this.time<=0)this.finished();}
  else if(ph==='judge')this.judging(dt);
  if(ph!=='draw'){m.step(dt);if(ph!=='judge')h.step(dt);}this.auto(dt);this.fin.step(dt);};
 g.toDraw=function(){this.to('draw');this.sec=0;this.ss=-1;this.idle=0;if(this.lv.guide)this.tip=this.lv.guide===1?99:4.5;};
 /* ---------- his picture against hers ---------- */
 g.finished=function(){if(this.ph!=='draw')return;this.cur=null;const H=dots(this.strokes,5),r=this.res=match(this.M,H);this.gold=r.n||H.length?this.M.map(p=>[(p[0]-r.x)/r.s,(p[1]-r.y)/r.s]):[];if(this.gold.some(p=>(p[0]/RX)**2+(p[1]/RY)**2>1.02))this.gold=this.M;this.H=H;this.shown=0;this.rang=0;this.told=false;this.to('judge');Sound.tone(520,0.12,'triangle',0.05,780);};
 g.judging=function(dt){const m=this.mine,r=this.res;m.sink+=(Math.min(m.sink,0.22)-m.sink)*Math.min(1,dt*5);m.dirty=true;const k=clamp((this.t0-0.5)/1.3,0,1),n=Math.round(r.n*k);if(n>this.rang){this.rang=n;Sound.tone(440+n*55,0.07,'triangle',0.05);}this.shown=k;
  if(this.t0>1.9&&!this.told){this.told=true;const s=PICS[this.id][0];this.total+=r.n;if(r.n>=8){Sound.right(8);this.bub(X0,Y0-10,34,110);}else if(r.n>=5)Sound.right(3);else Sound.boing();
   this.say(!this.strokes.length?SAY.none:r.n>=9?WOW(s):r.n>=7?SAY.good:r.n>=5?SAY.nice:r.n>=3?ISIT(s):SAY.odd,3);const cv=document.createElement('canvas'),b=pic(A+'bowl.png');cv.width=307;cv.height=253;const q=cv.getContext('2d');if(b)q.drawImage(b,0,0);q.drawImage(m.paint(),153-RX,118-RY);this.done.push({id:this.id,n:r.n,cv});}
  if(this.told&&(this.t0>8||(this.t0>4.4&&!(this.rt.talkT>0)))){if(this.n>=2)this.finish();else this.next();}};
 g.finish=function(){if(this.over)return;this.over=true;this.to('end');const t=this.total;this.say(t>=22?SAY.great:SAY.end,3);this.rt.funEnd({won:t>=12,score:t,text:t>=26?'A tea painter!':t>=12?'Beautiful tea!':'Funny tea!'});};
 /* ---------- it plays itself ---------- */
 g.auto=function(){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(f.busy())return;
  if(this.ph==='whisk'&&this.t0>0.5){const o=[],a0=Math.random()*6;for(let i=0;i<=44;i++){const a=a0+i/22*TAU;o.push([X0+Math.cos(a)*RX*0.56,Y0+Math.sin(a)*RY*0.56]);}f.go(o,null,rt.err?700:980);}
  else if(this.ph==='draw'&&this.t0>0.6){const l=lines(this.id),e=(rt.err||0)*26;if(this.sk<l.length&&!(rt.err>0.7&&this.sk>1)){const s=l[this.sk++],dx=(Math.random()-0.5)*e,dy=(Math.random()-0.5)*e;f.go(dots([s],6).concat([s[s.length-1]]).map((p,i)=>[X0+p[0]+dx+Math.sin(i*0.5)*e*0.2,Y0+p[1]+dy+Math.cos(i*0.4)*e*0.2]),null,430);}
   else f.go([[DONE.x+66,DONE.y+22,0.1]],null,560);}};

 /* ---------- the picture ---------- */
 const sprite=(c,n,sx,sy,w,h,x,y)=>{const im=pic(A+n+'.png');if(im)c.drawImage(im,sx,sy,w,h,Math.round(x),Math.round(y),w,h);};
 const shade=(c,x,y,rx,ry,a)=>{c.globalAlpha=a;c.fillStyle='#2a1206';c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill();c.globalAlpha=1;};
 g.draw=function(c,t){S.back(this,c,'assets/may/scene-teahouse.png',{low:0});const ph=this.ph,w=this.w;
  this.ben(c,t);
  /* her bowl */
  shade(c,X0+7,Y0+22,158,118,0.34);sprite(c,'bowl',0,0,307,253,X0-153,Y0-118);c.drawImage(this.mine.paint(),X0-RX,Y0-RY);
  this.rim(c,t);
  if(ph==='draw')this.guide(c,t);if(ph==='judge')this.goldLine(c,t);
  if(ph==='whisk'||(ph==='white'&&w.out<1)){const fr=clamp(Math.round(2-w.vx/420),0,4),up=w.out*70,b=ph==='whisk'?Math.abs(Math.sin(this.t0*20))*(w.v>1?2:0):0;c.globalAlpha=1-w.out*w.out;shade(c,w.x+4,w.y+2,25,11,0.25*(1-w.out));sprite(c,'whisk',fr*84,0,84,104,w.x-42+w.out*50,w.y-91-up-b);c.globalAlpha=1;
   if(ph==='whisk'&&this.p<0.06&&!this.hold&&this.spin<=0&&!this.helped&&!this.rt.isAuto()){const a=t*4.4,x=X0+Math.cos(a)*RX*0.58,y=Y0+Math.sin(a)*RY*0.58;for(let i=1;i<16;i++){const q=a-i*0.2;c.globalAlpha=0.8*(1-i/16);R(c,Math.round(X0+Math.cos(q)*RX*0.58)-2,Math.round(Y0+Math.sin(q)*RY*0.58)-2,4,4,'#fff4dc');}c.globalAlpha=1;S.hand(c,x,y,true);}}
  if(ph==='draw'&&this.cur){const q=this.cur[this.cur.length-1];sprite(c,'spoon',0,0,52,72,X0+q[0]-4,Y0+q[1]-67);}
  for(const b of this.fx){const r=Math.max(1,Math.round(b.r));c.globalAlpha=Math.min(1,b.l*4);step(c,Math.round(b.x)-r,Math.round(b.y)-r,r*2,r*2,'#fdfbf0');if(r>2)R(c,Math.round(b.x)-r+1,Math.round(b.y),r*2-2,r-1,'#d8d1a8');c.globalAlpha=1;}
  if(this.pop){const k=this.pop.t,y=Y0-10-Math.min(1,k*5)*14;if(k<1){const s=this.pop.s,v=textW(c,s,34,'J')+34;panel(c,X0-v/2,y-20,v,40,GOLD,{foot:'#d99a1c',lip:'#fff0b8'});text(c,s,X0,y-1,34,INK,'center','J');}}
  if(ph==='draw'&&this.strokes.length){const d=DONE,on=this.time<7&&Math.sin(t*9)>0;panel(c,d.x,d.y,d.w,d.h,on?'#3aa587':P.TEAL,{lip:'#8fdcc0',foot:'#1c5c49'});P.tick(c,d.x+13,d.y+15,2);text(c,'Finished!',d.x+78,d.y+20,20,'#fff','center','J');}
  if(ph==='judge'&&this.t0>0.4)this.slip(c,t);
  this.bubble(c);this.fin.draw(c);};
 /* Ben stands behind the counter, his own bowl in front of him */
 g.ben=function(c,t){const im=pic(FIG),talk=this.talk&&this.rt.talkT>0,ph=this.ph,up=ph==='drink'?Math.sin(clamp(this.t0/1.7,0,1)*Math.PI):0,y=38+(talk?Math.round(Math.abs(Math.sin(t*9))*2):Math.round(Math.sin(t*2)*0.6+0.5))-(this.told&&this.res&&this.res.n>=8&&ph==='judge'?Math.round(Math.abs(Math.sin(t*8))*4):0);
  if(im){c.save();c.beginPath();c.rect(0,0,200,EDGE);c.clip();S.cover(c,im,35,y,98,216);c.restore();}
  const lift=Math.round(up*74),cy=BY-51-lift;shade(c,BX+4+lift*0.1,BY+10,66,48,0.32*(1-up*0.5));sprite(c,'cup',0,0,135,113,BX-67,cy);{const e=this.drunk?0.52:1;c.drawImage(this.his.paint(),Math.round(BX-BRX*e),Math.round(BY-BRY*e-lift+(1-e)*10),BRX*2*e,BRY*2*e);}
  if(ph==='whisk'||(ph==='white'&&this.w.out<0.5)){const a=this.t0*9,x=BX+Math.cos(a)*BRX*0.5,q=BY+Math.sin(a)*BRY*0.5;sprite(c,'whisk',420+42*clamp(Math.round(2+Math.sin(a)*2),0,4),52,42,52,x-21,q-46);}
  if(ph==='show'&&this.pen&&this.t0<2.3){const im2=pic(A+'spoon.png');if(im2)c.drawImage(im2,this.pen[0]-3,this.pen[1]-46,36,50);}
  if((ph==='show'&&this.t0>0.2)||ph==='drink'||ph==='draw'||ph==='judge'){const s=PICS[this.id][0],v=textW(c,s,16)+24;panel(c,BX-v/2,258,v,25,'#fff8d6');text(c,s,BX,269,16,INK,'center');}};
 /* the light round the rim: how white the tea is, then how long the foam holds */
 g.rim=function(c,t){const ph=this.ph;let k=0,col='#fff4dc';if(ph==='whisk')k=this.p;else if(ph==='white'||ph==='show'||ph==='drink')k=1;else if(ph==='draw'){k=clamp(this.time/this.timeMax,0,1);col=this.time<6?(Math.sin(t*12)>0?'#ff8a4a':'#e0522e'):'#ffc93c';}else return;if(ph!=='whisk'&&ph!=='draw')col='#ffc93c';if(k<=0.004)return;
  const a=-Math.PI/2,arc=(w,s)=>{c.lineWidth=w;c.strokeStyle=s;c.beginPath();c.ellipse(X0,Y0-2,147,110,0,a,a+TAU*k);c.stroke();};c.lineCap='butt';arc(7,INK);arc(4,col);c.lineWidth=1;const e=a+TAU*k;if(k<1){const x=X0+Math.cos(e)*147,y=Y0-2+Math.sin(e)*110;step(c,Math.round(x)-6,Math.round(y)-6,12,12,INK);step(c,Math.round(x)-4,Math.round(y)-4,8,8,'#fff');}};
 g.guide=function(c,t){const a=Math.min(1,this.tip)*(this.lv.guide===1?0.5:0.62);if(!(a>0.02))return;c.fillStyle='#8a7434';dots(lines(this.id),9).forEach((p,i)=>{const x=X0+p[0],y=Y0+p[1],w=1+((i+Math.floor(t*6))%8===0?1:0);if(this.mine.ink[Math.round(p[1]+RY)*this.mine.w+Math.round(p[0]+RX)]>0.3)return;c.globalAlpha=a*(w>1?1.4:1);R(c,Math.round(x)-w,Math.round(y)-w,w*2+1,w*2+1,'#8a7434');});c.globalAlpha=1;};
 g.goldLine=function(c,t){const G=this.gold,n=Math.floor(G.length*this.shown),f=this.t0>3.6?0.6+0.4*Math.sin(t*5):1;c.globalAlpha=f;for(let i=0;i<n;i++)R(c,Math.round(X0+G[i][0])-2,Math.round(Y0+G[i][1])-2,5,5,'#7a4a12');for(let i=0;i<n;i++)R(c,Math.round(X0+G[i][0])-1,Math.round(Y0+G[i][1])-1,3,3,(i+Math.floor(t*14))%9===0?'#ffffff':'#ffc93c');c.globalAlpha=1;
  if(n&&n<G.length){const p=G[n-1];step(c,Math.round(X0+p[0])-5,Math.round(Y0+p[1])-5,10,10,'#fff4c0');}};
 g.slip=function(c,t){const n=this.told?this.res.n:Math.round(this.res.n*this.shown),k=clamp((this.t0-0.4)*5,0,1),x=500+(1-k)*150,y=150,big=this.told&&this.t0<2.3?3:0;panel(c,x,y,130,82,'#fff8e6');text(c,String(n),x+(n>9?46:44),y+38-big,52,n>=8?'#2f8f73':n>=5?'#c07a1c':INK,'center','J');text(c,'/ 10',x+94,y+48,20,'#6b5a45','center','J');text(c,n===1?'point':'points',x+65,y+69,14,'#6b5a45','center');};
 g.bubble=function(c){if(!this.talk)return;const s=this.talk.s,w=Math.max(120,textW(c,s,15)+26),x=148,y=5+this.rt.vw.top;panel(c,x,y,Math.min(w,342),29,'#fffdf4');c.fillStyle='#fffdf4';for(let i=0;i<8;i++)R(c,x+2-i,y+14+i,10,2,'#fffdf4');for(let i=0;i<9;i++){R(c,x+1-i,y+13+i,2,2,INK);}R(c,x-7,y+22,11,2,INK);text(c,s,x+w/2,y+12.5,15,INK,'center');};

 /* ---------- the top bar and the card at the end ---------- */
 const mini=(c,x,y)=>{step(c,x,y,22,12,INK);step(c,x+1,y+1,20,8,'#8a5a3a');step(c,x+3,y+2,16,6,'#fdfbf0');step(c,x+4,y+10,14,8,INK);step(c,x+5,y+9,12,7,'#35262c');};
 g.hud=function(c,rt,runner){const y=5+rt.vw.top,v=rt.vw;c.save();c.beginPath();c.rect(492,0,200+v.r,60+v.top);c.clip();runner(c,rt);c.restore();
  wood(c,6,y,74,28);mini(c,12,y+5);text(c,Math.min(3,this.n+1)+' / 3',74,y+13.5,20,'#fff','right','J');wood(c,84,y,52,28);const s=String(this.total);text(c,s,110,y+13.5,20,'#ffe08a','center','J');};
 g.result=function(c){const rt=this.rt,r=rt.res||rt.makeResult(false),b=rt.resultButtons(),k=L.keysHints(),t=rt.t,on=Math.sin(t*4)>0.6&&rt.stateT>=0.8;
  wood(c,37,3,246,176);panel(c,42,24,236,150,'#fff4dc',{flat:1});text(c,r.text||'Good try!',160,14.5,16,'#ffe08a','center','J');
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';for(let i=0;i<3;i++){const d=this.done[i],x=52+i*73;if(d){c.drawImage(d.cv,x,31,70,57.7);}}c.imageSmoothingEnabled=false;
  this.done.forEach((d,i)=>{const x=87+i*73;step(c,x-9,79,18,14,INK);step(c,x-8,80,16,12,d.n>=8?'#2f8f73':d.n>=5?'#c98a24':'#8a6a4a');text(c,String(d.n),x,85.5,11,'#fff','center','J');});
  text(c,(r.points==null?this.total:r.points)+(this.total===1?' point!':' points!'),160,107,20,INK,'center','J');if(r.best!=null&&r.best>0)text(c,r.newBest&&r.won?'Your best so far!':'Best: '+r.best+' points',160,122,11,r.newBest&&r.won?'#2f8f73':'#6b5a45','center');
  if(r.coins){P.coin(c,143,130);text(c,'+'+r.coins,158,136,16,'#8a5a32','left','J');}
  const btn=(q,s,main,sel)=>{panel(c,q.x,q.y,q.w,q.h,main?(on?'#3aa587':P.TEAL):P.CREAM,main?{lip:'#8fdcc0',foot:'#1c5c49'}:{});text(c,s,q.x+q.w/2-(main&&k?8:0),q.y+q.h/2-0.8,main?14:11,main?'#fff':INK,'center',main?'J':0);if(main&&k){step(c,q.x+q.w-20,q.y+4,12,q.h-9,INK);step(c,q.x+q.w-19,q.y+5,10,q.h-11,P.CREAM);text(c,'E',q.x+q.w-14,q.y+q.h/2-0.8,11,INK,'center','J');}if(sel){c.strokeStyle=GOLD;c.lineWidth=2;c.strokeRect(q.x-2,q.y-2,q.w+4,q.h+4);c.lineWidth=1;}};
  btn(b.again,'Again',false,k&&rt.resultSel===0);btn(b.go,'Go on',true,k&&rt.resultSel===1);};
 /* everything Ben can say, for the recordings */
 g.allLines=function(){const o=Object.keys(SAY).map(k=>[BEN,SAY[k]]);for(const id in PICS){const n=PICS[id][0];o.push([BEN,LOOK(n)],[BEN,WOW(n)],[BEN,ISIT(n)]);}return o;};
 return g;
});
MiniGames.titles&&(MiniGames.titles.teafoam='Tea Foam');
})();
