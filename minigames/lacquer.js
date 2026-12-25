/* EnglishTown mini-game: Lacquer Lines (October, Mrs Qi's lacquer workshop; the lacquer painter from day 17).
   A black cup, box or jar turns on the painter's wheel. Mrs Qi says what she wants: "A wide line round the top." "A narrower one
   under it." "A round shape in the middle, bigger than a shell." She touches the piece and holds: the brush comes down at that height
   and the line runs round and swells for as long as she holds. Two pots, bright red and dark red.
   Mrs Qi judges every line against what is really painted: "Not wide enough. Once more, slowly." (hold it again), "Too wide."
   (lacquer can't be wiped: she paints it black again; three spoiled lines and the cup goes in the basket).
   The English mistakes (a heart, once per piece): the wrong place, the wrong red, narrow for wide, wider for narrower. A line that
   is only a little off is a slip of the hand (the coin). When a piece is done Mrs Qi puts hers beside it and Chloe says what is
   different from tiles: "Yours is brighter." "Mine is simpler." "They are the same." The pieces stay on the sill as she painted them.
   Levels: 1 one line at a time, written; 2 up to two at a time, written in the first half; 3 all three or four at once, voice only.
   The piece is drawn here, point by point, because it turns and carries her own lines (body() below); the pots, the wheel's foot and
   the brush are item-lacquer-*.png (tools/draft/ying/lacquer.py). Needs minigames.js, parts.js and stage.js first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,wood,plate,INK,GOLD}=P;
const A='assets/october/',C='assets/characters/',BG=A+'scene-lacquer.png',HER='nar',QI='qi';

/* ---------- what Mrs Qi says ---------- */
const AT={top:'round the top',mid:'round the middle',low:'round the bottom'};
const FIRST=(w,at)=>'A '+w+' line '+AT[at]+'.',REL=(w,at)=>w==='same'?'Now one '+at+' it, as wide as the last one.':'A '+w+' one '+at+' it.';
const RING={big:'A round shape in the middle, bigger than a shell.',small:'A round shape in the middle, smaller than a shell.'},RED={2:'Darker red this time.',1:'Brighter red this time.'};
const SAY={ok:'Perfect.',ok2:"Perfect. Don't smile, you'll shake.",ok3:'Good. That one is special.',more:'Not wide enough. Once more, slowly.',wide:'Too wide.',big:'Too big.',grow:'Not big enough. A little more.',
 narrower:'Narrower than the last one, please.',up:'No, higher than that.',down:'No, lower than that.',red:'No, not that red.',bin:'Three bad lines! This one goes in the basket.',again:'Here is a new one.',late:'Never mind. Watch my hand.',
 q:'This one is mine. Is anything different?',else:'True. And what else?',yes:'Yes. You have good eyes.',no:'No. Look again.',sorry:'Not quite. Say it again.',end:'Look at them all. Not bad!'};
const NAR=10,WIDE=16,MAXW=30,SHELL=26;
const IDS=['wide','narrow','bright','dark','simple','special','perfect','round','enough','than'];

/* ================= the turning piece ================= */
const TH=360,H=125,TILT=0.17;
const SHAPE={
 cup:{p:[[0,63],[6,61],[40,55],[86,50],[108,45],[114,39],[118,45],[125,49]]},
 jar:{p:[[0,36],[5,40],[11,33],[18,36],[34,60],[54,75],[74,74],[98,58],[114,42],[119,41],[125,46]]},
 box:{p:[[0,70],[4,76],[30,76],[31,79],[36,79],[37,74],[117,74],[121,71],[125,74]],lid:1},
 tall:{p:[[0,60],[8,57],[40,50],[72,47],[100,49],[112,54],[118,53],[125,57]]}};
for(const k in SHAPE){const s=SHAPE[k],p=s.p;s.r=new Float32Array(H+1);for(let v=0;v<=H;v++){let i=0;while(i<p.length-2&&v>p[i+1][0])i++;const a=p[i],b=p[i+1],q=(v-a[0])/(b[0]-a[0]),e=b[0]-a[0]>8?q*q*(3-2*q)*0.45+q*0.55:q;s.r[v]=a[1]+(b[1]-a[1])*e;}
 s.max=Math.max(...s.r);s.sl=new Float32Array(H+1);for(let v=0;v<=H;v++)s.sl[v]=(s.r[Math.min(H,v+2)]-s.r[Math.max(0,v-2)])/4;}
const rgb=l=>l.split(' ').map(h=>{const n=parseInt(h,16);return (255<<24)|((n&255)<<16)|(n&0xff00)|(n>>16);});
const RAMP=[rgb('0b0a0f 17141c 231f29 332d38 5a5160 9d93a2 e9e2e6'),rgb('5a1014 8a1a1c b2221f c8332a d9513c ef8c6a ffd9c0'),rgb('320a0d 52120f 6e1a19 852422 9c3a34 bb6a5a ecc4b2'),rgb('0b0a0f 141119 1b1720 241f29 332c37 463e49 5d5561')];
const LINE=rgb('120a0c')[0];
/* one piece: tex holds what is painted (0 black, 1 bright red, 2 dark red, 3 a line she had to paint over); rot turns it, z is its size */
function body(out,sh,tex,rot,z){const s=SHAPE[sh],Rm=s.max,W=Math.ceil(Rm*2*z)+4,e0=TILT*s.r[0]*z,hh=Math.ceil((H+TILT*s.r[H])*z+e0)+6;let cv=out.cv;if(!cv){cv=out.cv=document.createElement('canvas');}if(cv.width!==W||cv.height!==hh||!out.d){cv.width=W;cv.height=hh;out.d=cv.getContext('2d').createImageData(W,hh);out.b=new Uint32Array(out.d.data.buffer);}
 const b=out.b,cx=W/2,oy=e0+2,st=1/z;b.fill(0);const off=((rot/(Math.PI*2))%1+1)%1*TH;
 for(let sx=0;sx<W;sx++){const X=(sx+0.5-cx)/z;let last=-1;for(let v=0;v<=H;v+=st*0.7){const vi=v|0,r=s.r[vi]+((s.r[vi+1]||s.r[vi])-s.r[vi])*(v-vi);if(Math.abs(X)>=r){last=-1;continue;}const u=X/r,nz=Math.sqrt(1-u*u),sy=Math.round(oy+(v+TILT*r*nz)*z);if(last<0)last=Math.min(sy,Math.round(oy+v*z))-1;if(sy<=last)continue;
   const th=((Math.asin(u)/(Math.PI*2)*TH+off+TH)|0)%TH,q=vi*TH+th,m=vi<H?tex[q]:0,sl=s.sl[vi];let c;
   if(1-Math.abs(u)<1.5/(r*z)*Math.max(0.35,nz*2)||(vi>=H-1))c=LINE;
   else{let l=-0.52*u+0.72*nz-0.10+sl*0.28,t=l>0.78?3:l>0.42?2:l>0.05?1:0;const mt=m===3;
    /* the shine stays where it is while the piece turns: a tall window on the left, a thin light on the right */
    if(!mt){if(u>-0.65&&u<-0.51&&vi>5&&sl>-0.7)t=(u<-0.555&&vi%37>2)?6:5;else if(u>-0.46&&u<-0.42)t=4;else if(u>0.80&&u<0.86)t=Math.min(5,t+2);}
    if(m){const up=vi>0?tex[q-TH]:0,dn=vi<H-1?tex[q+TH]:0;if(m!==3){if(up===0||up===3)t=Math.min(6,t+1);if(dn===0||dn===3)t=Math.max(0,t-1);}}
    else if(((th*13+vi*5)%97)===0&&t<3)t++;
    c=RAMP[m][t];}
   for(let y=last+1;y<=sy;y++)if(y>=0&&y<hh)b[y*W+sx]=c;last=sy;}}
 /* the mouth, or the lid */
 const rx=s.r[0]*z,ry=e0;for(let y=-Math.ceil(ry);y<=ry;y++)for(let x=-Math.ceil(rx);x<=rx;x++){const d=Math.hypot((x+0.5)/rx,(y+0.5)/ry);if(d>1)continue;const k=(Math.round(oy+y))*W+Math.round(cx+x);let c;
  if(s.lid){const g=-x/rx*0.5-y/ry*0.4;c=d>0.97?RAMP[0][4]:d>0.80&&d<0.87?RAMP[1][g>0.2?4:3]:d<0.24?RAMP[1][g>0?4:2]:d>0.40&&d<0.46?RAMP[1][3]:RAMP[0][Math.abs(x/rx*1.2+y/ry*0.35+0.42)<0.11?5:g>0.3?3:g>-0.1?2:1];}
  else{const wl=Math.hypot((x+0.5)/(rx*0.9),(y+0.5-ry*0.10)/(ry*0.80));c=wl>1?RAMP[0][x<-rx*0.3&&y<ry*0.5?5:y>0?4:3]:wl>0.94?LINE:RAMP[1][y<-ry*0.1?(x>rx*0.2?3:2):y<ry*0.35?1:0];}
  if(k>=0&&k<b.length)b[k]=c;}
 cv.getContext('2d').putImageData(out.d,0,0);return {cv,ox:cx,oy:oy+(H)*z};}
/* where on the screen a height v of the piece is, at u across (-1 to 1), for a piece whose foot is at (x, y) */
const at=(sh,v,u,x,y,z)=>{const r=SHAPE[sh].r[Math.max(0,Math.min(H,v|0))];return {x:x+u*r*z,y:y-(H-v)*z+TILT*r*Math.sqrt(1-u*u)*z};};
/* ---------- painting on the texture ---------- */
const fill=(t,c0,n,a,b,col)=>{a=Math.max(0,Math.round(a));b=Math.min(H,Math.round(b));for(let i=0;i<n;i++){const x=(((c0+i)|0)%TH+TH)%TH;for(let v=a;v<b;v++)t[v*TH+x]=col;}};
const ring=(t,sh,c0,cv,d,col)=>{const r=SHAPE[sh].r[Math.round(cv)],n=Math.ceil(d/2/r/(Math.PI*2)*TH)+1;for(let i=-n;i<=n;i++){const dx=i/TH*Math.PI*2*r,h=Math.sqrt(Math.max(0,d*d/4-dx*dx));if(h>0.3)fill(t,c0+i,1,cv-h,cv+h,col);}};
const lay=(t,sh,q)=>{if(q.d)for(let i=0;i<3;i++)ring(t,sh,q.c0+i*TH/3,q.c,q.d,q.col);else fill(t,0,TH,q.a,q.b,q.col);};
/* a thin zigzag between two lines, Mrs Qi's own hand */
const zig=(t,a,b,col)=>{const m=(a+b)/2,h=Math.min(9,(b-a)/2-3);for(let x=0;x<TH;x++){const k=(x%30)/30,w=(k<0.5?k*4-1:3-k*4)*h;fill(t,x,1,m+w-1.6,m+w+1.6,col);}fill(t,0,TH,m-h-4,m-h-2.4,col);fill(t,0,TH,m+h+2.4,m+h+4,col);};

MiniGames.titles.lacquer='Lacquer Lines';
MiniGames.register('lacquer',function(){
 const g={view:{minH:288},voice:QI,rulebook:true,controls:'tap',clock:[0,46,56,62],cfg:{warm:1,rush:0},minWords:5,maxWords:8,title:'LACQUER LINES',capX:400,outro:true,
  card:{host:'Mrs Qi',goal:'Listen, then paint the lines she wants.',face:C+'face-ying-qi.png'}};
 g.makeWords=function(list,ctx,opts){const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;const ws=S.take(list,ctx,{only:w=>IDS.indexOf(w.id)>=0,n:6,month:10});
  IDS.forEach(id=>{const w=ws.length<5&&!ws.some(o=>o.id===id)&&(S.word(id)||{id,t:id});if(w)ws.push(Object.assign({},w,{draw:w.pic===true?undefined:S.hearIcon}));});
  const f=ws.some(w=>w.isNew!==undefined)?ws.filter(w=>w.isNew).length:2;this.cfg={warm:1,rush:2-Math.min(2,f)};return ws;};
 g.init=function(rt){this.rt=rt;S.preload([BG,C+'figure-ying-qi.png'].concat(['pot-bright','pot-dark','foot','brush-bright','brush-dark'].map(k=>A+'item-lacquer-'+k+'.png'),[A+'item-shell.png',A+'item-basket.png']));
  this.fin=new S.Finger(this);this.out={};this.out2={};this.tex=new Uint8Array(TH*H);this.tex2=new Uint8Array(TH*H);this.rot=0;this.vel=1.2;this.shelf=[];this.pc=null;this.ph='gap';this.w=0.3;this.pot=1;this.br={x:0,y:0};this.hold=null;this.talk=null;this.nod=0;this.act=0;this.kinds=shuffle(['cup','jar','box','tall']);this.qk=shuffle(['same','bright','simple','both']);this.nq=0;this.qt=null;this.cmp=0;this.over=false;this.show=0;this.drops=[];this.onView(rt.vw);};
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),ex=Math.max(0,fl-288),low=fl>=420;this.px=low?344:350-Math.round(ex*0.2);this.z=low?1.85:Math.min(1.5,1.08+ex*0.0062);const fb=fl-(low?44:5+ex*0.12);this.fz=this.z/1.1;this.fb=fb;this.py=fb-33*this.fz-1;
  this.qh=low?310:Math.min(236,200+ex*0.5);this.qx=low?72:60;this.qy=fl-(low?30:3);this.pots=[{x:533,y:fl-(low?40:7)},{x:604,y:fl-(low?40:7)}];this.bk={x:low?486:463,y:fl-(low?30:4)};
  const th=this.th=low?46:Math.min(44,38+ex*0.09);this.tileY=fl-(low?36:7)-th;this.slotY=this.tileY-th-7;this.cz0=Math.min(1.35,(this.slotY-26-92)/(H+24));this.cz=Math.min(this.cz0,1.1);this.cy=this.slotY-28;if(this.qt)this.layTiles();if(!this.hold){this.br.x=this.potAt().x;this.br.y=this.potAt().y;}};
 /* a question she missed comes back as one more piece: then they stand closer together */
 g.shelfX=function(i){return 462+i*Math.min(46,152/Math.max(3,this.shelf.length));};
 g.potAt=function(){const p=this.pots[this.pot-1];return {x:p.x-6,y:p.y-52};};

 /* ---------- a piece and its orders ---------- */
 g.next=function(t){const lv=this.level,w=t.word.id,easy=t.demo||t.phase==='warm',n=t.demo?1:lv===1?2:lv===2?(easy?2:3):(easy?3:pick([3,4])),k=this.kinds[this.shelf.length%4];
  const pc=this.pc={sh:t.demo?this.kinds[3]:k,lines:[],ord:[],i:0,upto:0,bad:0,in:0,dy:0,spoil:0},o=pc.ord,wd=w==='wide'?'wide':w==='narrow'?'narrow':pick(['wide','narrow']),top=Math.random()<0.6,opp=x=>x==='wide'?pick(['narrower','narrower','same']):pick(['wider','wider','same']);
  const A1={k:'line',w:wd,at:top?'top':'low'},A2={k:'rel',w:opp(wd),at:top?'under':'above'},B1={k:'line',w:pick(['wide','narrow']),at:top?'low':'top'},RI={k:'ring',w:pick(['big','small'])};
  if(n===1)o.push({k:'line',w:'wide',at:'top'});else if(n===2)o.push(...(w==='round'||(!easy&&Math.random()<0.3)?[RI,A1]:Math.random()<0.25?[{k:'line',w:wd,at:'mid'},Object.assign(A2,{at:pick(['under','above'])})]:[A1,A2]));
  else if(n===3)o.push(...(w==='round'||Math.random()<0.35?[A1,B1,RI]:[A1,A2,B1]));else o.push(A1,A2,B1,{k:'rel',w:opp(B1.w),at:top?'above':'under'});
  /* the other pot, for the last one */
  if(!t.demo&&!easy&&(lv>1||this.shelf.length>1)&&(w==='bright'||w==='dark'||Math.random()<0.6))o[o.length-1].red=this.pot===1?2:1;
  o.forEach(q=>{q.say=(q.red?[RED[q.red]]:[]).concat(q.k==='line'?FIRST(q.w,q.at):q.k==='rel'?REL(q.w,q.at):RING[q.w]);});
  pc.step=t.demo||lv===1?1:lv===2?(easy?1:2):4;pc.pot0=this.pot;this.tex.fill(0);this.qt=null;this.cmp=0;this.cz=Math.min(this.cz0,88/SHAPE[pc.sh].max);this.hold=null;this.line=null;this.ph='in';this.act=0;S.moreTime(t,(n+1.2)/[3,3.2,4.2,4.8][lv]);};
 g.ord=function(){return this.pc&&this.pc.ord[this.pc.i];};
 g.say=function(s,t,x){this.talk={s,t:t||1.8,x:x!==false};S.speak(this.rt,[[QI,s]]);this.nod=0.3;};
 g.tellOrders=function(slow){const p=this.pc;if(p.upto<=p.i)p.upto=Math.min(p.ord.length,p.i+p.step);this.talk=null;S.speak(this.rt,[].concat(...p.ord.slice(p.i,p.upto).map(q=>q.say.map(s=>[QI,s]))),slow);this.nod=0.3;this.ph='paint';this.act=0;};
 g.live=function(){const t=this.rt.turn;return !!t&&!t.done&&!this.rt.noMore&&(this.ph==='paint'||(this.ph==='q'&&!!this.qt));};
 g.onHear=function(){const rt=this.rt;if(this.ph==='paint')this.tellOrders(rt.dir.slow);else if(this.ph==='q')S.speak(rt,[[QI,this.said1?SAY.else:SAY.q]],rt.dir.slow);};
 g.onHint=function(){if(!this.live())return;const rt=this.rt;rt.hint();this.show=4;if(this.ph==='paint')this.tellOrders(true);else{const s=this.right()[0];S.speak(rt,[[HER,s.join(' ')+'.']],true);}};
 /* the line that would be right: {c, w} (d for a round one) */
 g.goal=function(){const q=this.ord(),L0=this.lastLine();if(!q)return null;if(q.k==='ring')return {c:62,d:q.w==='big'?44:14};
  if(q.k==='line'){const w=q.w==='wide'?21:7;return {c:q.at==='top'?6+w/2+(this.pc.sh==='jar'?12:0):q.at==='low'?108-w/2:62,w};}
  const w0=L0?L0.b-L0.a:16,w=q.w==='same'?w0:q.w==='wider'?Math.min(29,Math.max(18,w0*1.7)):Math.max(5,w0*0.5);return {c:q.at==='under'?(L0?L0.b:30)+6+w/2:(L0?L0.a:90)-6-w/2,w};};
 g.lastLine=function(){const l=this.pc.lines.filter(q=>!q.d);return l[l.length-1]||null;};
 g.rate=function(){return 12.5*Math.max(0.85,Math.min(1.3,this.rt.speed()));};

 /* ---------- the brush ---------- */
 const U=0.34;
 g.start=function(v){const pc=this.pc,q=this.ord(),old=this.line;this.hold={v,t:0,on:false,more:!!old,ring:old?!!old.d:q.k==='ring'};Sound.pick();};
 g.down=function(){const h=this.hold,q=this.ord();h.on=true;if(this.line)return;const c=Math.max(3,Math.min(H-8,h.v));
  this.line=h.ring?{c:Math.max(20,Math.min(H-22,c)),d:4,col:this.pot,c0:0}:{a:c-2,b:c+2,col:this.pot};this.line.c0=this.col(h.ring?0:U);this.line.sw=this.line.c0;Sound.place();};
 g.col=function(u){return (Math.asin(u)/(Math.PI*2)*TH+this.rot/(Math.PI*2)*TH);};
 /* it swells while she holds; it stops at the lines that are already there */
 g.grow=function(dt){const l=this.line,r=this.rate(),pc=this.pc;if(l.d){l.d=Math.min(70,l.d+r*1.7*dt,2*(l.c-3),2*(H-6-l.c));for(const o of pc.lines)if(!o.d)l.d=Math.min(l.d,2*Math.max(2,o.a>l.c?o.a-l.c-3:l.c-o.b-3));ring(this.tex,pc.sh,l.c0,l.c,l.d,l.col);return;}
  let lo=2,hi=H-7;for(const o of pc.lines){const a=o.d?o.c-o.d/2:o.a,b=o.d?o.c+o.d/2:o.b,m=(l.a+l.b)/2;if(a>m)hi=Math.min(hi,a-3);else lo=Math.max(lo,b+3);}
  const w=r*dt;let a=Math.max(lo,l.a-w/2),b=Math.min(hi,l.b+w/2);if(a===lo)b=Math.min(hi,b+w/2);if(b===hi)a=Math.max(lo,a-w/2);l.full=a<=lo&&b>=hi;l.a=a;l.b=b;
  const c=this.col(U),n=Math.max(1,Math.ceil(c-l.sw)+1);fill(this.tex,l.sw,Math.min(TH,n),l.a,l.b,l.col);l.sw=c;};
 g.up=function(){const h=this.hold;this.hold=null;if(!h)return;if(!h.on){this.down.call(Object.assign(this,{hold:h}));this.hold=null;}
  this.ph='run';this.T=0;this.run0=this.col(U);this.runN=0;};
 g.vOf=function(y){const s=this.pc.sh,z=this.z,r=SHAPE[s].r;let v=H-(this.py-y)/z;for(let i=0;i<3;i++)v=H-(this.py-y)/z-TILT*r[Math.max(0,Math.min(H,v|0))]*0.94;return Math.max(2,Math.min(H-8,v));};
 g.onDown=function(x,y){if(!this.live())return false;if(this.ph==='q'){const i=this.qt.tiles.findIndex(t=>P.inBox({x:t.x,y:t.y,w:t.w,h:t.h},x,y,4));if(i<0||this.qt.good||this.qt.fall)return false;this.tap(i);return true;}
  for(let i=0;i<2;i++){const p=this.pots[i];if(Math.abs(x-p.x)<36&&y>p.y-66&&y<p.y+8){this.dip(i+1);return true;}}
  const up=S.holdY(),z=this.z;if(Math.abs(x-this.px)>(SHAPE[this.pc.sh].max+16)*z||y-up<this.py-(H+22)*z-8||y-up>this.py+26)return false;this.start(this.vOf(y-up));this.hold.dy=up;return true;};
 g.onMove=function(x,y){const h=this.hold;if(h&&!h.on&&h.dy!=null)h.v=this.vOf(y-h.dy);};
 g.onUp=function(x,y,cancel){const h=this.hold;if(!h||h.key)return;if(cancel&&!h.on){this.hold=null;return;}this.up();};
 g.dip=function(n){if(this.pot!==n){this.pot=n;Sound.pop();}else Sound.tone(300,0.06,'sine',0.05,220);this.dipT=0.35;};
 g.targets=function(){if(!this.live())return [];if(this.ph==='q')return this.qt.good||this.qt.fall?[]:this.qt.tiles.map((t,i)=>({id:'t'+i,x:t.x,y:t.y,w:t.w,h:t.h}));
  const o=[];if(this.hold&&this.hold.key)return [{id:'stop',x:this.px-40,y:this.py-H*this.z*0.6,w:80,h:50}];for(let i=0;i<4;i++){const y=this.py-(H-6-i*28)*this.z;o.push({id:'v'+i,x:this.px-50,y,w:100,h:Math.max(26,27*this.z)});}this.pots.forEach((p,i)=>o.push({id:'p'+(i+1),x:p.x-34,y:p.y-58,w:68,h:58}));return o;};
 g.pick=function(id){if(!this.live())return;if(id==='stop'){this.up();return;}if(id[0]==='t'){this.tap(+id.slice(1));return;}if(id[0]==='p'){this.dip(+id.slice(1));return;}this.start([12,42,74,104][+id.slice(1)]);this.hold.key=true;};

 /* ---------- Mrs Qi looks at the line ---------- */
 g.judge=function(){const rt=this.rt,pc=this.pc,q=this.ord(),l=this.line,L0=this.lastLine(),c=l.d?l.c:(l.a+l.b)/2,w=l.d||l.b-l.a,w0=L0?L0.b-L0.a:16,p=at(pc.sh,c,0,this.px,this.py,this.z);
  let bad=null,heart=false,more=null,id='than';
  const lo=q.k==='ring'||q.at==='mid'?[34,90]:q.at==='top'?[0,48]:q.at==='low'?[78,H]:q.at==='under'?[L0?L0.b:0,H]:[0,L0?L0.a:H];
  if(q.red&&l.col!==q.red){bad=SAY.red;heart=true;id=q.red===2?'dark':'bright';}
  else if(c<lo[0]){bad=SAY.down;heart=true;id=q.k==='ring'?'round':q.w==='wide'?'wide':'narrow';}else if(c>lo[1]){bad=SAY.up;heart=true;id=q.k==='ring'?'round':q.w==='wide'?'wide':'narrow';}
  else if(q.k==='ring'){id='round';if(q.w==='big'){if(w<SHELL*1.25&&!l.full)more=SAY.grow;}else if(w>SHELL*0.85){bad=SAY.big;heart=w>SHELL*1.2;}}
  else if(q.w==='wide'){id='wide';if(w<WIDE&&!l.full)more=SAY.more;else if(w>MAXW)bad=SAY.wide;}
  else if(q.w==='narrow'){id='narrow';if(w>NAR){bad=SAY.wide;heart=w>=WIDE;}}
  else if(q.w==='narrower'){if(w>w0*0.78){bad=w>=w0?SAY.narrower:SAY.wide;heart=w>=w0;}}
  else if(q.w==='wider'){if(w<w0*1.28&&!l.full)more=SAY.more;else if(w>MAXW+8)bad=SAY.wide;}
  else if(w<w0*0.76&&!l.full)more=SAY.more;else if(w>w0*1.32){bad=SAY.wide;heart=w>w0*1.7;}
  this.pos=p;
  if(more){rt.slip();Sound.boing();this.ph='paint';this.act=0;this.say(more,2.4);return;}
  if(bad){pc.bad++;this.ph='cover';this.T=0;if(heart){rt.fxWrong(p.x,p.y);rt.test(id,false);if(!rt.turn.missed)rt.markMiss();}else{rt.slip();Sound.wrong();rt.parts.push(new P.FX.Mark(p.x,p.y,false));}this.say(bad,2.4);return;}
  /* right */
  if(l.d)for(let i=1;i<3;i++)ring(this.tex,pc.sh,l.c0+i*TH/3,l.c,l.d,l.col);pc.lines.push(l);this.line=null;pc.i++;if(!rt.turn.missed)rt.test(id,true);
  if(pc.i>=pc.ord.length){this.ph='done';this.T=0;Sound.right(4);rt.parts.push(new P.FX.Mark(p.x,p.y,true));this.say(rt.turn.demo?SAY.ok:SAY.ok3,1.8);return;}
  Sound.right(2);rt.parts.push(new P.FX.Mark(p.x,p.y,true));const again=pc.i>=pc.upto;this.ph=again?'next':'paint';this.T=0;this.act=0;if(again)this.say(pc.i===1&&!this.joked?(this.joked=1,SAY.ok2):SAY.ok,1.4);};

 /* ---------- hers beside Mrs Qi's: what is different? ---------- */
 g.compare=function(){const rt=this.rt,pc=this.pc;let k=this.qk[this.nq++%4],cols=[...new Set(pc.lines.map(l=>l.col))];if(this.level===1&&k==='both')k=Math.random()<0.5?'bright':'simple';if(cols.length>1&&k==='bright')k='simple';if(cols.length>1&&k==='both')k='simple';
  const d=this.diff={k,bright:0,simple:0},t2=this.tex2,mine=pc.lines;t2.fill(0);let ls=mine.map(l=>Object.assign({},l));
  if(k==='bright'||k==='both'){const to=cols[0]===1?2:1;ls.forEach(l=>{l.col=to;});d.bright=to===1?1:-1;}
  if(k==='simple'||k==='both'){if(ls.length>1&&cols.length<2&&Math.random()<0.45){ls=ls.slice(0,1);d.simple=1;}else d.simple=-1;}
  ls.forEach(l=>lay(t2,pc.sh,l));
  if(d.simple<0){/* she adds a zigzag where there is room */const s=mine.map(l=>l.d?[l.c-l.d/2,l.c+l.d/2]:[l.a,l.b]).concat([[pc.sh==='jar'?14:0,pc.sh==='jar'?16:2],[H-8,H]]).sort((a,b)=>a[0]-b[0]);let best=[0,0,0];for(let i=1;i<s.length;i++){const n=s[i][0]-s[i-1][1];if(n>best[0])best=[n,s[i-1][1],s[i][0]];}zig(t2,best[1],best[2],ls[0].col);}
  this.ph='show';this.T=0;this.said1=null;this.qt=null;this.talk=null;S.speak(rt,[[QI,SAY.q]],rt.turn.slow||rt.dir.slow);};
 /* every true thing to say, as tiles */
 g.right=function(){const d=this.diff,o=[],s1=this.said1;if(d.bright>0)o.push(['Yours is','brighter'],['Mine is','darker']);if(d.bright<0)o.push(['Mine is','brighter'],['Yours is','darker']);if(d.simple>0)o.push(['Yours is','simpler']);if(d.simple<0)o.push(['Mine is','simpler']);if(!o.length)o.push(['They are','the same'],['Yours is','the same'],['Mine is','the same']);
  const dim=a=>a==='simpler'?'s':'b';return s1?o.filter(q=>dim(q[1])!==dim(s1)):o;};
 g.makeTiles=function(){const ts=['Yours is','Mine is','They are','brighter','simpler','the same'];if(this.level>1)ts.push('darker');ts.push('more bright');const keep=this.qt&&this.said1?this.qt.tiles.map(t=>t.s):null;this.qt={tiles:(keep||shuffle(ts.slice(0,3)).concat(shuffle(ts.slice(3)))).map(s=>({s,at:-1})),got:[],t:0};this.layTiles();};
 g.layTiles=function(){const c=this._mc||(this._mc=document.createElement('canvas').getContext('2d')),q=this.qt,gap=7;let fs=this.fs=16,sum;for(;;){q.tiles.forEach(t=>{t.w=textW(c,t.s,fs)+(fs<15.5?14:18);});sum=q.tiles.reduce((a,t)=>a+t.w,0)+gap*(q.tiles.length-1);if(sum<=626||fs<=14)break;fs-=0.5;}this.fs=fs;if(sum>626){const z=(626-gap*(q.tiles.length-1))/(sum-gap*(q.tiles.length-1));q.tiles.forEach(t=>{t.w*=z;});sum=626;}
  let x=320-sum/2;q.tiles.forEach(t=>{t.hx=x;t.hy=this.tileY;t.h=this.th;if(t.x==null){t.x=x;t.y=this.tileY+30;}x+=t.w+gap;});this.laySlots();};
 g.laySlots=function(){const q=this.qt;let x=320-Math.max(180,q.got.reduce((a,t)=>a+t.w+5,0))/2;q.got.forEach(t=>{t.sx=x;t.sy=this.slotY+1;x+=t.w+5;});q.next=x;};
 g.tap=function(i){const q=this.qt,t=q.tiles[i],rt=this.rt;if(!t||rt.lockT>0)return;if(t.at>=0){q.got=q.got.filter(o=>o!==t);t.at=-1;q.got.forEach((o,k)=>{o.at=k;});Sound.pop();this.laySlots();return;}t.at=q.got.length;q.got.push(t);Sound.pick();this.laySlots();if(q.got.length===2)this.checkSay();};
 g.checkSay=function(){const rt=this.rt,q=this.qt,seq=q.got.map(t=>t.s),hit=this.right().find(o=>o[0]===seq[0]&&o[1]===seq[1]);
  if(hit){const said=seq.join(' ')+'.';q.good=true;if(this.diff.k==='both'&&!this.said1){this.said1=seq[1];Sound.right(3);rt.parts.push(new P.FX.Mark(320,this.slotY,true));this.ph='else';this.w=0.4;this.talk={s:SAY.else,t:3,x:true};S.speak(rt,[[HER,said],[QI,SAY.else]]);return;}
   if(!rt.turn.missed)rt.test(this.diff.simple?'simple':this.diff.bright?'bright':'than',true);rt.fxRight(320,this.slotY);if(rt.turn.special)rt.fxHearts(320,this.slotY-20);rt.endTurn();this.talk={s:SAY.yes,t:9,x:true};S.speak(rt,[[HER,said],[QI,SAY.yes]]);this.ph='bye';this.w=0.7;return;}
  const bad=seq[1]==='more bright'||!/ (is|are)$/.test(seq[0])||/^(Yours|Mine) is$/.test(seq[1])||seq[1]==='They are';
  rt.fxWrong(320,this.slotY);rt.test(this.diff.simple?'simple':'bright',false);if(!rt.turn.missed)rt.markMiss();this.say(bad?SAY.sorry:SAY.no,2);q.fall=0.7;q.miss=(q.miss|0)+1;if(q.miss>1)this.show=3;};
 g.onTimeUp=function(turn){const rt=this.rt,pc=this.pc;this.hold=null;if(pc&&(this.ph==='q'||this.ph==='show'||this.ph==='else')){if(!this.qt)this.makeTiles();const q=this.qt,o=this.right()[0];q.got=[];q.fall=0;q.tiles.forEach(t=>{t.at=-1;});o&&o.forEach(s=>{const t=q.tiles.find(z=>z.s===s);t.at=q.got.length;q.got.push(t);});q.good=true;this.laySlots();this.talk=null;S.speak(rt,o?[[HER,o.join(' ')+'.']]:[]);this.ph='bye';this.w=1.4;}
  else if(pc){/* her hand paints what is missing */if(this.line){const l=this.line;if(l.d)ring(this.tex,pc.sh,l.c0,l.c,l.d+2,0);else fill(this.tex,0,TH,l.a-1,l.b+1,0);this.line=null;}this.ph='late';this.T=0.4;this.say(SAY.late,2.4);}rt.endTurn(turn);};

 /* ---------- time ---------- */
 g.update=function(dt){const rt=this.rt,pc=this.pc,sp=Math.max(0.85,rt.speed()),hold=()=>{if(!(rt.talkT>0.06))rt.talkT=0.06;};if(this.nod>0)this.nod-=dt;if(this.show>0)this.show-=dt;if(this.dipT>0)this.dipT-=dt;if(this.talk&&(this.talk.t-=dt)<=0)this.talk=null;
  for(const d of this.drops){d.t-=dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=260*dt;}this.drops=this.drops.filter(d=>d.t>0);
  /* the wheel: faster under the brush, and faster later in the round; it stands still for a round shape */
  const h=this.hold,vt=this.ph==='q'||this.ph==='show'||this.ph==='else'||this.cmp>0?0.7:h&&h.ring||(this.line&&this.line.d&&/run|paint/.test(this.ph))?0:h&&h.on||this.ph==='run'||this.ph==='cover'?6.5*Math.min(1.25,sp):1.15*sp;this.vel+=(vt-this.vel)*Math.min(1,dt*(vt?9:22));this.rot+=this.vel*dt;
  if(h){h.t+=dt;if(!h.on&&h.t>=0.22&&(!h.ring||Math.abs(this.vel)<0.25))this.down();if(h.on&&this.line){this.grow(dt);this.hum=(this.hum||0)+dt;if(this.hum>0.11){this.hum=0;const w=this.line.d||this.line.b-this.line.a;Sound.tone(190+w*9,0.12,'sine',0.045,200+w*9);}if((this.line.d||this.line.b-this.line.a)>=(this.line.d?70:44)||h.t>6)this.up();}}
  /* the brush goes to the piece or waits over its pot */
  const e=1-Math.pow(0.00002,dt);let to;if(h&&pc){const l=this.line,v=l&&h.on?(l.d?l.c:(l.a+l.b)/2):h.v;to=at(pc.sh,v,h.ring?0:U,this.px,this.py,this.z);if(!h.on){to.x+=7;to.y-=5;}}else{to=this.potAt();if(this.dipT>0)to.y+=12;}this.br.x+=(to.x-this.br.x)*e;this.br.y+=(to.y-this.br.y)*e;
  const qt=this.qt;if(qt){qt.t+=dt;qt.tiles.forEach(t=>{const tx=t.at>=0?t.sx:t.hx,ty=t.at>=0?t.sy:t.hy;t.x+=(tx-t.x)*e;t.y+=(ty-t.y)*e;});if(qt.fall&&(qt.fall-=dt)<=0){qt.fall=0;qt.got.forEach(t=>{t.at=-1;});qt.got=[];this.laySlots();}}
  if(/show|q|else/.test(this.ph)&&this.cmp<1)this.cmp=Math.min(1,this.cmp+dt*2.4);
  if(this.ph==='gap'){this.w-=dt;if(this.w<=0){const t=rt.nextTurn();if(t)this.next(t);else if(rt.noMore)this.finish();}}
  else if(this.ph==='in'){hold();pc.in=Math.min(1,pc.in+dt*2.6);if(pc.in>=1){if(!pc.set){pc.set=1;Sound.place();}if(!(rt.talkT>0.1))this.tellOrders(rt.turn.slow||rt.dir.slow);}}
  else if(this.ph==='run'){hold();this.T+=dt;const l=this.line;if(!l.d){const n=Math.min(TH,Math.ceil(this.T/0.42*TH));fill(this.tex,this.run0,n,l.a,l.b,l.col);}if(this.T>0.5){if(!l.d)fill(this.tex,0,TH,l.a,l.b,l.col);this.judge();}}
  else if(this.ph==='next'){if(!(rt.talkT>0)){this.T+=dt;if(this.T>0.15)this.tellOrders(rt.turn.slow||rt.dir.slow);}}
  else if(this.ph==='cover'){hold();this.T+=dt;const l=this.line;if(this.T>1&&l){const n=Math.min(TH,Math.ceil((this.T-1)/0.45*TH));if(l.d)ring(this.tex,pc.sh,l.c0,l.c,l.d+2,3);else fill(this.tex,this.run0,n,l.a-0.5,l.b+0.5,3);if(this.T>1.5){this.line=null;if(pc.bad>=3){this.ph='bin';this.T=0;this.say(SAY.bin,2.6);}else{this.ph='paint';this.act=0;if(!rt.written(rt.turn)||pc.bad>1)this.tellOrders();}}}}
  else if(this.ph==='bin'){hold();this.T+=dt;if(this.T>0.7&&!pc.fell){pc.fell=1;Sound.boing();}if(this.T>1.5&&!pc.thud){pc.thud=1;Sound.tone(120,0.2,'triangle',0.14,60);}if(this.T>2.1){pc.fell=pc.thud=0;pc.bad=0;pc.i=0;pc.upto=0;pc.lines=[];pc.in=0;pc.set=0;this.tex.fill(0);this.ph='in';this.say(SAY.again,1.5);}}
  else if(this.ph==='late'){hold();this.T-=dt;if(this.T<=0){const q=this.ord();if(q){const go=this.goal(),l=go.d?{c:go.c,d:go.d,col:q.red||this.pot,c0:this.col(0)}:{a:Math.max(2,go.c-go.w/2),b:Math.min(H-6,go.c+go.w/2),col:q.red||this.pot};lay(this.tex,pc.sh,l);pc.lines.push(l);pc.i++;Sound.pick();this.T=0.55;}else{this.ph='bye';this.w=0.5;}}}
  else if(this.ph==='done'){hold();this.T+=dt;if(this.T>0.6&&!(rt.talkT>0.1)){if(rt.turn.demo){rt.endTurn();this.ph='bye';this.w=0.4;}else this.compare();}}
  else if(this.ph==='show'){if(!(rt.talkT>0)){this.T+=dt;if(this.T>1){this.makeTiles();this.ph='q';this.act=0;}}}
  else if(this.ph==='else'){if(!(rt.talkT>0)){this.w-=dt;if(this.w<=0){this.makeTiles();this.ph='q';this.act=0;}}}
  else if(this.ph==='bye'){if(!(rt.talkT>0)){this.w-=dt*sp;if(this.w<=0){this.ph='out';this.T=0;this.qt=null;this.talk=null;}}}
  else if(this.ph==='out'){hold();this.T+=dt*1.6*sp;if(this.T>=1){const demo=rt.turn&&rt.turn.demo;if(!demo){const o={};const b=body(o,pc.sh,this.tex,this.rot,0.36);this.shelf.push({cv:b.cv,ox:b.ox,oy:b.oy});Sound.place();}this.pc=null;this.cmp=0;this.ph='gap';this.w=0.2;}}
  this.auto(dt);this.fin.step(dt);};
 g.finish=function(){if(this.over)return;this.over=true;this.ph='end';this.talk={s:SAY.end,t:9,x:true};S.speak(this.rt,[[QI,SAY.end]]);this.rt.endRound();};
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.talkT>0||rt.lockT>0||this.hold)return;this.act+=dt;if(this.act<(rt.turn.demo?0.7:0.4))return;this.act=0;const slip=!!(rt.auto&&rt.err&&!rt.turn.demo&&Math.random()<rt.err);
  if(this.ph==='q'){const q=this.qt;if(q.good||q.fall)return;const seq=q.got.map(t=>t.s),o=this.right().find(z=>seq.every((s,i)=>z[i]===s))||this.right()[0];let i=q.tiles.findIndex(t=>t.s===o[seq.length]&&t.at<0);if(slip&&seq.length){const w=q.tiles.map((t,k)=>k).filter(k=>k!==i&&k>2&&q.tiles[k].at<0);if(w.length)i=pick(w);}const t=q.tiles[i];if(!t)return;f.x=t.x+t.w/2-30;f.y=t.y+40;f.go([[t.x+t.w/2,t.y+t.h/2,0.08]],null,460);return;}
  const q=this.ord(),go=this.goal();if(!q||!go)return;if(q.red&&this.pot!==q.red&&!slip){const p=this.pots[q.red-1];f.x=p.x-40;f.y=p.y;f.go([[p.x,p.y-26,0.2]],null,420);return;}
  let w=go.d||go.w,c=go.c;if(slip){if(Math.random()<0.5)w=go.d?(go.d>30?go.d:50):w>12?5:24;else c=c<62?100:20;}const l=this.line;if(l)w=Math.max(2,(go.d?go.d-l.d:go.w-(l.b-l.a))+4);
  const t=0.24+Math.max(0.04,(w-4)/(this.rate()*(go.d?1.7:1))),y=at(this.pc.sh,c,U,this.px,this.py,this.z);f.x=this.px+130;f.y=y.y+S.holdY()+30;f.go([[y.x,y.y+S.holdY(),t]],null,rt.turn.demo?260:480);};

 /* ---------- the picture ---------- */
 g.countPic=(c,x,y)=>{step(c,x+1,y+2,16,18,INK);step(c,x+2,y+3,14,16,'#332d38');R(c,x+2,y+6,14,4,'#c8332a');R(c,x+3,y+14,12,2,'#c8332a');R(c,x+4,y+4,2,13,'#9d93a2');R(c,x+4,y+6,2,4,'#ffd9c0');};
 g.wheel=function(c,x,y,z,rot){const im=pic(A+'item-lacquer-foot.png'),fz=this.fz;S.blob(c,x,this.fb-2,64*fz,0.4);if(im)S.cover(c,im,Math.round(x-57.5*fz),Math.round(this.fb-37*fz),115*fz,37*fz);
  /* the plate: wood, with bronze studs that turn */
  const rx=86*fz,ry=rx*TILT,th=6*fz,py=y+1;const el=(dy,w,col)=>{c.fillStyle=col;for(let q=-Math.ceil(ry+w*TILT);q<=ry+w*TILT;q++){const k=1-(q*q)/Math.pow(ry+w*TILT,2);if(k<=0)continue;const m=Math.round((rx+w)*Math.sqrt(k));c.fillRect(Math.round(x)-m,Math.round(py+dy+q),m*2,1.2);}};
  el(th+1.5,1.5,INK);for(let d=th;d>0;d-=1)el(d,0,d>th*0.6?'#4a2a1a':'#7a4a2c');el(0,1.2,INK);el(0,0,'#a8713f');el(0,-4,'#8f5c33');el(0,-7*fz,'#a06a3a');
  for(let i=0;i<10;i++){const a=i/10*6.2832-rot,sx=Math.sin(a),cz=Math.cos(a),X=x+sx*(rx-5*fz),Y=py+cz*(ry-1.5*fz);R(c,X-2,Y-1.2,4,3,INK);R(c,X-1.2,Y-1,2.6,1.8,cz>0?'#f3d673':'#c0861a');if(cz>0.1){const X2=x+sx*rx;R(c,X2-1,py+cz*ry+1.5,2,th-1,'#3a1f12');}}};
 g.piece=function(c,out,sh,tex,rot,x,y,z,a){const b=body(out,sh,tex,rot,z);c.imageSmoothingEnabled=false;if(a){c.save();c.translate(Math.round(x),Math.round(y));c.rotate(a);c.drawImage(b.cv,Math.round(-b.ox),Math.round(-b.oy));c.restore();}else c.drawImage(b.cv,Math.round(x-b.ox),Math.round(y-b.oy));};
 g.potPic=function(c,i){const p=this.pots[i],im=pic(A+'item-lacquer-pot-'+(i?'dark':'bright')+'.png');if(!im)return;S.blob(c,p.x,p.y-2,34,0.4);if(this.pot===i+1&&this.ph==='paint'){c.globalAlpha=0.35;c.fillStyle=GOLD;c.beginPath();c.ellipse(p.x,p.y-2,39,9,0,0,7);c.fill();c.globalAlpha=1;}c.imageSmoothingEnabled=false;c.drawImage(im,Math.round(p.x-33),Math.round(p.y-57));};
 g.brushPic=function(c,x,y){const im=pic(A+'item-lacquer-brush-'+(this.pot===2?'dark':'bright')+'.png');if(!im)return;c.imageSmoothingEnabled=false;c.drawImage(im,Math.round(x),Math.round(y-52));};
 g.draw=function(c,t){const rt=this.rt,pc=this.pc,fl=this.fl,turn=rt.turn,z=this.z,s=this.cmp*this.cmp*(3-2*this.cmp);S.back(this,c,BG,{y:0,low:36});
  /* her finished pieces on the window sill */
  const sy=184;this.shelf.forEach((q,i)=>{const x=this.shelfX(i);S.blob(c,x,sy+1,20,0.45);c.imageSmoothingEnabled=false;c.drawImage(q.cv,Math.round(x-q.ox),Math.round(sy-q.oy));});
  /* Mrs Qi */
  const im=pic(C+'figure-ying-qi.png');if(im){const w=this.qh*im.naturalWidth/im.naturalHeight;S.blob(c,this.qx,this.qy-1,w*0.42,0.35);S.cover(c,im,Math.round(this.qx-w/2),Math.round(this.qy-this.qh-L.hopY(this.nod)),w,this.qh);}
  const bk=pic(A+'item-basket.png');if(bk){S.blob(c,this.bk.x,this.bk.y-2,32,0.35);c.imageSmoothingEnabled=false;c.drawImage(bk,Math.round(this.bk.x-30),Math.round(this.bk.y-48));}
  this.wheel(c,this.px,this.py,z,this.rot);
  this.potPic(c,0);this.potPic(c,1);
  if(pc){let x=this.px,y=this.py-3*this.fz,zz=z,a=0;const oh=this.ph;
   if(oh==='in'){const e=1-Math.pow(1-pc.in,3);y-=(1-e)*(this.py+20);}
   if(oh==='bin'&&this.T>0.7){const e=Math.min(1,(this.T-0.7)/0.8);x+=(this.bk.x-x)*e;y+=(this.bk.y-14-y)*e-Math.sin(e*3.14)*70;zz=z*(1-e*0.62);a=e*2.2;if(e>=1)x=-999;}
   if(oh==='out'){const e=Math.min(1,this.T),demo=turn&&turn.demo,k=e*e*(3-2*e),x0=this.px+(this.cmp?(436-this.px)*s:0),y0=y+(this.cmp?(this.cy-y)*s:0),z0=z+(this.cz-z)*s;if(demo){x=x0;y=y0-k*(this.py+60);zz=z0;}else{x=x0+(this.shelfX(this.shelf.length)-x0)*k;y=y0+(184-y0)*k-Math.sin(k*3.14)*40;zz=z0+(0.36-z0)*k;}}
   else if(this.cmp>0){x+=(436-x)*s;y+=(this.cy-y)*s;zz=z+(this.cz-z)*s;
    /* a low table for the two of them */
    const ty=this.cy+3+(1-s)*80,w=390;c.globalAlpha=s;step(c,344-w/2,ty-12,w,22,INK);step(c,344-w/2+2,ty-10,w-4,12,'#2b2027');R(c,344-w/2+6,ty-9,w-12,1.6,'#6b5344');R(c,344-w/2+3,ty+2,w-6,3,'#a92a22');R(c,344-w/2+3,ty+5,w-6,3,'#4f1319');for(const lx of[344-w/2+12,344+w/2-22]){step(c,lx-1,ty+9,12,fl-ty+20,INK);R(c,lx+1,ty+9,8,fl-ty+20,'#2b2027');R(c,lx+2,ty+9,2,fl-ty+20,'#5a4652');}c.globalAlpha=1;
    S.blob(c,252,this.cy+1,60*this.cz,0.5);this.piece(c,this.out2,pc.sh,this.tex2,this.rot+0.6,252-(1-s)*300,this.cy,this.cz);}
   if(x>-900){if(this.cmp>0&&oh!=='out')S.blob(c,x,y+1,60*zz,0.5*s);this.piece(c,this.out,pc.sh,this.tex,this.rot,x,y,zz,a);}
   if(this.cmp>=1&&oh!=='out'){plate(c,'Mrs Qi',252,this.cy+4,{h:19,flat:1});plate(c,'Me',436,this.cy+4,{h:19,flat:1});}
   /* hint: where the line belongs, and how wide */
   if(oh==='paint'&&this.show>0&&!this.hold){const go=this.goal();if(go){c.globalAlpha=0.88+0.12*Math.sin(t*8);if(go.d){const p=at(pc.sh,go.c,0,this.px,this.py,z);S.ring(c,p.x,p.y,go.d/2*z,t);}else for(const v of[go.c-go.w/2,go.c+go.w/2])this.dash(c,v,GOLD);c.globalAlpha=1;}const q=this.ord();if(q&&q.red&&q.red!==this.pot){const p=this.pots[q.red-1];S.ring(c,p.x,p.y-30,34,t);}}
   /* where the brush will come down */
   if(this.hold&&!this.hold.on)this.dash(c,this.hold.v,'#ffffff');
   /* a shell to compare with */
   const q=this.ord();if(q&&q.k==='ring'&&/paint|run|next/.test(oh)&&(pc.i<pc.upto)){const sh=pic(A+'item-shell.png'),x1=this.px-(SHAPE[pc.sh].max+4)*z-24;const y1=this.py-6;if(sh){const k=SHELL*z/18;S.blob(c,x1,y1+2,12*z,0.35);c.imageSmoothingEnabled=false;c.drawImage(sh,Math.round(x1-9*k),Math.round(y1-13*k),18*k,14*k);}}
   if(pc.bad&&/paint|cover|bin|run|next/.test(oh)){const x1=this.bk.x-32,y1=this.bk.y-74;panel(c,x1,y1,64,21,'#fff4dc');for(let i=0;i<3;i++){const on=i<pc.bad,X=x1+9+i*18,Y=y1+4.5;step(c,X,Y,11,11,on?P.RED:'#d9c4a0');if(on)for(let j=0;j<4;j++){R(c,X+2+j*1.8,Y+2+j*1.8,2,2,'#fff');R(c,X+7.4-j*1.8,Y+2+j*1.8,2,2,'#fff');}}}}
  if(!this.qt&&this.cmp<0.5)this.brushPic(c,this.br.x,this.br.y);
  if(this.qt)this.drawTiles(c,t);
  /* what Mrs Qi says */
  const bx=this.qx+this.qh*0.19+8,shown=rt.written(turn),top=46;
  if(this.talk)S.beside(c,rt,{x:bx,y:top,lines:[{s:this.talk.s}],shown:shown||this.talk.x});
  else if(pc&&/paint|run|next/.test(this.ph)){const ls=[];pc.ord.slice(this.level===1?pc.i:Math.max(0,pc.upto-pc.step),pc.upto).forEach(q=>{const k=pc.ord.indexOf(q),done=k<pc.i;q.say.forEach(s=>ls.push({s,done,old:done,k}));});let live=ls.filter(l=>!l.old);if(!shown||live.length>3)live=live.filter(l=>l.k===pc.i);S.beside(c,rt,{x:bx,y:top,lines:live.length?live:ls.slice(-1),shown:(shown||this.show>0)&&live.length>0,p:S.left(rt)});}
  else if(/show|q|else/.test(this.ph))S.beside(c,rt,{x:bx,y:top,lines:[{s:this.said1?SAY.else:SAY.q}],shown:shown||this.show>0,p:S.left(rt)});
  this.fin.draw(c);};
 g.dash=function(c,v,col){for(let i=-9;i<=9;i++){const u=i/9.6,p=at(this.pc.sh,v,u,this.px,this.py-3*this.fz,this.z);R(c,p.x-3,p.y-1.5,6,3.6,INK);R(c,p.x-2.2,p.y-0.7,4.4,2,col);}};
 g.drawTiles=function(c,t){const q=this.qt,rt=this.rt,x0=-rt.vw.l,W=Math.ceil(rt.vw.W),y0=this.slotY-7;c.globalAlpha=0.35;R(c,x0,y0-3,W,3,'#1a0c05');c.globalAlpha=1;R(c,x0,y0,W,rt.vw.H-y0,'#24130d');R(c,x0,y0,W,2,'#8c1b22');R(c,x0,y0+2,W,2,'#d8483f');R(c,x0,y0+4,W,1,'#5a1016');
  const sw=360,sx=320-sw/2;step(c,sx,this.slotY-1,sw,this.th+3,'#120806');step(c,sx+2,this.slotY+1,sw-4,this.th-1,'#3a2018');
  if(!q.good&&!q.got.length)text(c,'Tap the words to answer.',320,this.slotY+this.th/2+0.5,14,'#b98a6a','center');else if(!q.good&&!q.fall){c.globalAlpha=0.5+0.3*Math.sin(t*5);step(c,q.next,this.slotY+4,70,this.th-7,'#6b4030');c.globalAlpha=1;}
  const o=this.show>0&&!q.good?this.right().find(z=>q.got.every((s,i)=>z[i]===s.s))||this.right()[0]:null,nx=o&&o[q.got.length];
  q.tiles.forEach(k=>{const bad=q.fall>0&&k.at>=0,sh=bad?Math.sin(q.fall*50)*3:0,lit=(nx&&k.s===nx&&k.at<0)||(q.good&&k.at>=0),dn=this.fin.down&&P.inBox({x:k.x,y:k.y,w:k.w,h:k.h},this.fin.x,this.fin.y);if(q.good&&k.at<0)c.globalAlpha=0.35;panel(c,k.x+sh,k.y+(dn?2:0),k.w,k.h-3,bad?'#ffd0c4':lit?'#fff0a0':P.CREAM,{line:lit?'#c9740c':INK,foot:lit?'#e5b43a':P.FOOT,flat:k.at>=0});text(c,k.s,k.x+sh+k.w/2,k.y+(dn?2:0)+k.h/2-1.5,this.fs,INK,'center');c.globalAlpha=1;});};
 /* every line this game can say, for the voice builder (tools/minigame-lines.js) */
 g.allLines=function(){const o=[];['wide','narrow'].forEach(w=>Object.keys(AT).forEach(a=>o.push([QI,FIRST(w,a)])));['narrower','wider','same'].forEach(w=>['under','above'].forEach(a=>o.push([QI,REL(w,a)])));Object.keys(RING).forEach(k=>o.push([QI,RING[k]]));Object.keys(RED).forEach(k=>o.push([QI,RED[k]]));Object.keys(SAY).forEach(k=>o.push([QI,SAY[k]]));
  ['Yours is','Mine is'].forEach(a=>['brighter','darker','simpler','the same'].forEach(b=>o.push([HER,a+' '+b+'.'])));o.push([HER,'They are the same.']);return o;};
 return g;
});
})();
