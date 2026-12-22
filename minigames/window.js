/* EnglishTown mini-game: Window Dresser (Lumi boutique, with Coco). Rebuilt 22 December 2026 as a flip-book of clothes.
   We stand in the shop window, behind a drawn curtain. Coco says the whole outfit in one sentence: "I'd like a red hat, a blue
   dress and black shoes, please." The dress form has a row for the head, the top and the bottom; each row turns like the split
   pages of a flip-book: swipe it sideways, or tap the next piece at its side. When the outfit is right she pulls the gold cord:
   drums, the curtain opens on the street, and the town stops to look. Right: everybody claps and takes pictures.
   Wrong: Coco says what she sees ("That's green. I said red."), that row shakes, the good rows are ticked and stay, the curtain
   closes and she puts it right. One heart at most for each outfit.
   Every row mixes the same piece in other colours with other pieces in the same colour, so both words must be understood.
   Levels: 1 two rows, four pages, written; 2 three rows, five pages, written in the first half; 3 three rows, six pages, voice only.
   Words: clothes and colours from the curriculum (takes), never typed here. Pictures: the painted word cards, dyed; the painted
   shop window, dress form, Coco and the people of the town, all already in the game. Needs minigames.js, parts.js, callkit.js, stage.js. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage||!MiniGames.call)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,rnd,Sound,pic}=L,{R,step,text,textW,panel,plate,INK,GOLD}=P;
/* a cloth dye for each colour word (only how it is drawn; the words come from the curriculum) */
const DYE={red:'#e0313a',blue:'#2f74e0',green:'#2fa257',yellow:'#ffd02e',black:'#3b3a46',white:'#ffffff',pink:'#ff9cc4',purple:'#9a5fd8',brown:'#9c6236',grey:'#9ba3ae'};
/* each piece: its row, how it sits on the dress form (w, h: size against the 48x48 card; y: its top edge in the form's own pixels,
   0 at the neck), the part of the card it fills, and d: how much its painting is lightened before it is dyed */
const WEAR={
 hat:{row:'head',w:1.5,h:1.5,y:-42,b:[1,7,47,41],d:0.24},cap:{row:'head',w:1.35,h:1.35,y:-39,b:[1,5,47,42],d:0.66,x:-2},
 shirt:{row:'top',w:2.1,h:2.1,y:6,b:[1,2,47,46],d:0.16},jacket:{row:'top',w:2.15,h:2.15,y:3,b:[1,2,47,46],d:0.5},
 coat:{row:'top',w:2.55,h:2.55,y:4,b:[6,1,41,47],d:0.57},dress:{row:'top',w:2.45,h:3,y:2,b:[5,1,43,47],d:0.44},
 skirt:{row:'legs',w:2.1,h:2.1,y:74,b:[1,3,47,44],d:0.58},pants:{row:'legs',w:2.1,h:2.25,y:72,b:[7,1,41,47],d:0.57},
 shoes:{row:'feet',w:1.3,h:1.3,y:148,b:[1,8,47,39],d:0.6}};
const A='assets/world/',CH='assets/characters/',FORM=A+'mannequin.png',SHOP=A+'window-scene.png',LUMI=A+'room-lumi.png',COCO='boutique-owner';
const TOWN=['bo','chan','chen','fong','ho','jo','kwok','lau','lily','mrslee','tam','wu','yip'],STREET=['tea','cafe','bakery','bookshop','noodles','stationery'];
/* ---------- what Coco says: short clips, one after the other ---------- */
const many=w=>/s$/.test(w.t)&&!/ss$/.test(w.t),piece=(c,w)=>(many(w)?'':'a ')+c.t+' '+w.t;
const LINE={open:"For the window, I'd like",head:(c,w)=>"I'd like "+piece(c,w)+',',top:(c,w)=>piece(c,w),last:(c,w)=>'and '+piece(c,w)+', please.',
 isCol:c=>"That's "+c.t+'.',saidCol:c=>'I said '+c.t+'.',is:w=>(many(w)?'Those are ':"That's a ")+w.t+'.',said:w=>'I said '+(many(w)?'':'a ')+w.t+'.'};
const YES=['Wow! Everyone is looking in now!',"Yes! That's perfect!",'Oh, I love it!'],LATE='Never mind. It goes like this!';
const mod=(a,n)=>((a%n)+n)%n,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=k=>k*k*(3-2*k);

/* ---------- a piece in any colour: the painting in greys, lightened, then dyed; its outline and folds stay ---------- */
const dyed={};
function cloth(id,col){const k=id+col;if(dyed[k])return dyed[k];const im=pic(S.card(id));if(!im)return null;
 const mk=n=>{const v=document.createElement('canvas');v.width=v.height=n;return v;},a=mk(48),q=a.getContext('2d'),fill=(op,f)=>{q.globalCompositeOperation=op;q.fillStyle=f;q.fillRect(0,0,48,48);};
 q.drawImage(im,0,0,48,48);fill('saturation','#808080');const g=Math.round(255*WEAR[id].d);fill('color-dodge','rgb('+g+','+g+','+g+')');fill('multiply',DYE[col]);
 if(col==='black')fill('screen','#0c0c14');q.globalCompositeOperation='destination-in';q.drawImage(im,0,0,48,48);
 const b=mk(192),z=b.getContext('2d');z.imageSmoothingEnabled=false;z.drawImage(a,0,0,192,192);return dyed[k]=b;}
/* the piece with the middle of what is painted at x, y */
function put(c,id,col,x,y,w,h){const im=cloth(id,col);if(!im)return;const b=WEAR[id].b;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,x-(b[0]+b[2])/2*w,y-(b[1]+b[3])/2*h,48*w,48*h);c.imageSmoothingEnabled=false;}

MiniGames.titles.window='Window Dresser';
MiniGames.register('window',function(){
 const g={view:{minH:288},voice:'coco',rulebook:true,controls:'tap',clock:[0,28,30,28],cfg:{warm:2,rush:5},minWords:6,maxWords:12,title:'WINDOW DRESSER',capX:300,
  card:{art:'boutique-owner',host:'Coco',goal:'Dress the shop window.'}};
 g.makeWords=function(list,ctx,opts){const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.level=lv;this.cfg={warm:2,rush:[0,5,6,6][lv]};this.n=[0,4,5,6][lv];
  const T=(k,only)=>L.takeWords(list,ctx,{takes:[k],n:12,only}),all=T('clothes',w=>!!WEAR[w.id]&&(lv>1||WEAR[w.id].row!=='head'));
  this.items=all;this.cols=T('colour',w=>!!DYE[w.id]);
  /* the round's own words, with at least one piece for every row she can meet */
  const its=all.slice(0,lv>1?5:4);for(const r of lv>1?['head','top','legs']:['top','legs'])if(!its.some(w=>WEAR[w.id].row===r)){const o=all.find(w=>WEAR[w.id].row===r);if(o)its.push(o);}
  return its.concat(this.cols.slice(0,lv>1?5:4));};
 g.init=function(rt){this.rt=rt;this.rows=[];this.ph='gap';this.w=0.35;this.open=0;this.held=null;this.cord=0;this.swing=0;this.act=0;this.good=0;this.crowd=[];this.walk=[];this.flash=[];this.note=null;this.hop=0;this.fin=new S.Finger(this);
  S.preload([FORM,SHOP,LUMI,...S.hostPics(COCO)].concat(STREET.map(k=>A+'building-'+k+'.png'),TOWN.map(k=>CH+'figure-'+k+'.png'),Object.keys(WEAR).map(S.card)));this.onView(rt.vw);};
 /* Coco on the left, the dress form in the middle with the next pieces on both sides, the cord on the right */
 g.onView=function(v){const H=this.H=Math.round(v.H),by=this.by=H-Math.round(v.bot)-62;this.base=by+25;this.k=Math.min(1.75,(this.base-(H<300?76:86))/186);this.cx=this.k>1.2?400:386;this.ny=this.base-186*this.k;
  this.sx=Math.round(clamp(50*this.k+38,92,118));this.cb={x:594,y:Math.round(clamp(this.ny+70*this.k,112,190))};this.hk=H>=400?4:3;this.bust=Math.min(64*this.hk,H-112);this._lay={};this.lay();};
 const MID={head:-14,top:50,legs:122,feet:158};
 g.lay=function(){const gap=56;let last=-99;for(const r of this.rows){r.y=Math.round(Math.max(this.ny+MID[r.id]*this.k,last+gap,r.id==='head'?68:0));last=r.y;}
  const r=this.rows[this.rows.length-1];if(r&&r.y>this.H-34){let d=r.y-(this.H-34);for(let i=this.rows.length-1;i>=0&&d>0;i--){this.rows[i].y-=d;d=i?Math.max(0,this.rows[i-1].y+gap-this.rows[i].y):0;}}};

 /* ---------- a new outfit ---------- */
 g.isCol=w=>!!DYE[w.id]&&!WEAR[w.id];
 g.newOrder=function(t){const rt=this.rt,lv=this.level,w=t.word,isC=this.isCol(w),wr=isC?null:WEAR[w.id].row,has=(r,only)=>rt.words.filter(v=>WEAR[v.id]&&WEAR[v.id].row===r&&(!only||only(v)));
  /* with shoes she wears a dress or a coat; with a skirt or pants a shirt, a jacket or a coat */
  const long=v=>v.id==='dress'||v.id==='coat',feet=wr==='feet'||w.id==='dress'||(wr!=='legs'&&w.id!=='shirt'&&w.id!=='jacket'&&has('feet').length&&Math.random()<0.5);
  const topOk=v=>feet?long(v):v.id!=='dress',ids=(lv>1?['head']:[]).concat(['top',feet?'feet':'legs']),cols=shuffle(rt.words.filter(this.isCol).filter(c=>c.id!==w.id)),at=isC?pick(ids):null;
  const all=r=>this.items.filter(v=>WEAR[v.id].row===r&&(r!=='top'||topOk(v)));
  this.rows=ids.map((id,i)=>{const col=id===at?w:cols[i%cols.length],mine=has(id,id==='top'?topOk:null),item=wr===id?w:pick(mine.length?mine:all(id));
   return {id,item,col,pages:this.pages(id,item,col,all(id)),pos:0,to:0,done:false,shake:0};});
  for(const r of this.rows){const n=r.pages.length,ok=r.pages.findIndex(p=>p.item.id===r.item.id&&p.col.id===r.col.id);r.ok=ok;r.to=r.pos=mod(ok+1+Math.floor(Math.random()*(n-1)),n);r.goal=null;}
  this.lay();this.lines=this.rows.map((r,i)=>i===this.rows.length-1?LINE.last(r.col,r.item):r.id==='head'?LINE.head(r.col,r.item):LINE.top(r.col,r.item));
  this.said=(lv>1?[]:[LINE.open]).concat(this.lines);this.ph='ask';this.in=0;this.act=0;this.note=null;this.cord=0;
  S.speak(rt,this.said.map(s=>['coco',s]),t.slow||rt.dir.slow);};
 /* the pages of a row: the right one, the same piece in other colours, other pieces in the same colour, and one that is wrong twice */
 g.pages=function(id,item,col,all){const n=this.n,out=[],add=(i,c)=>{if(i&&c&&out.length<n&&!out.some(p=>p.item.id===i.id&&p.col.id===c.id))out.push({item:i,col:c});};
  const kin={red:'pink',pink:'red',blue:'purple',purple:'blue'},oc=shuffle(this.cols.filter(c=>c.id!==col.id&&c.id!==kin[col.id])).concat(this.cols.filter(c=>c.id===kin[col.id])),oi=shuffle(all.filter(v=>v.id!==item.id));
  add(item,col);add(item,oc[0]);add(oi[0],col);add(oi[0],oc[0]);if(this.level===3)add(item,oc[1]);add(oi[1],col);add(item,oc[2]);for(let i=1;out.length<n&&i<oc.length;i++){add(oi[0],oc[i]);add(item,oc[i]);}
  /* neighbours differ, so a turn of the page always shows */
  return shuffle(out);};
 g.now=r=>r.pages[mod(Math.round(r.to),r.pages.length)];
 g.right=function(r){return mod(Math.round(r.to),r.pages.length)===r.ok;};
 g.live=function(){const t=this.rt.turn;return this.ph==='ask'&&!!t&&!t.done&&!(this.rt.lockT>0);};
 g.hearIt=function(slow){S.speak(this.rt,this.said.map(s=>['coco',s]),slow);};
 g.onHear=function(){if(this.ph==='ask')this.hearIt(this.rt.dir.slow);};
 /* a hint puts one row right for her and writes the sentence down */
 g.onHint=function(){if(!this.live())return;const r=this.rows.find(q=>!q.done&&!this.right(q));this.rt.hint();if(r){this.turnTo(r,r.ok);r.done=true;r.glow=1.4;}this.hearIt();};
 g.turnTo=function(r,i){const n=r.pages.length;let d=mod(i-Math.round(r.to),n);if(d>n/2)d-=n;r.to=Math.round(r.to)+d;};
 g.flip=function(r,d){if(r.done){r.shake=0.25;return;}r.to=Math.round(r.to)+d;Sound.tone(420+60*mod(r.to,4),0.05,'triangle',0.07,620);this.swing=0.25;};

 /* ---------- the cord: drums, the curtain, the street ---------- */
 g.pull=function(){if(!this.live())return;const rt=this.rt,v=Math.max(0.85,rt.speed());this.held=null;this.pulled=0.5;this.ph='drum';this.w=0.85/v;this.roll=0;if(rt.turn.clock)rt.turn.clock.t=Math.max(rt.turn.clock.t,1.5);
  this.bad=this.rows.filter(r=>!this.right(r));this.come();};
 g.tall=function(){return Math.min(270,(this.by+26-Math.max(70,this.ny+14*this.k))*1.06);};
 /* who stops to look: two people at first, a third (where the glass is wide enough) after two good outfits, and more cameras each time */
 g.come=function(){const ok=!this.bad.length,w=this.tall()*0.47,near=44*this.k+w*0.5,room=584-this.cx-44*this.k>w*1.75,n=room&&this.good>=2?3:2,x=[n>2?this.cx+near:(this.cx+44*this.k+584)/2,this.cx-near,584-w*0.5],who=shuffle(TOWN);
  this.crowd=x.slice(0,n).map((q,i)=>({who:who[i],x:q,from:q>this.cx?760:-120,in:0,late:0.12+i*0.16,hop:0,ok}));
  this.walk=[0,1,2].map(i=>({who:pick(L.CUST&&L.CUST.length&&['look-1','look-4','look-6','look-9','look-11','student','office-man']||['student','office-man']),x:rnd(120,600),v:(i%2?-1:1)*rnd(16,26),y:i%2?0:6}));};
 g.reveal=function(){const rt=this.rt,t=rt.turn,v=Math.max(0.85,rt.speed());this.ph='show';this.t0=0;Sound.tone(1047,0.5,'triangle',0.06);Sound.tone(2093,0.7,'sine',0.03);
  if(!this.bad.length){for(const r of this.rows){r.done=true;if(!t.missed){rt.test(r.item.id,true);rt.test(r.col.id,true);}}this.good++;this.hop=0.3;
   rt.fxRight(this.cx+58*this.k,this.ny+34*this.k);if(t.special)rt.fxHearts(this.cx,this.ny+20*this.k);rt.endTurn();const s=pick(YES);this.note=s;S.speak(rt,[['coco',s]]);this.w=(t.special?2.8:2.1)/v;return;}
  /* wrong: she says what she sees; the first wrong row is the one she talks about, and all of them shake */
  const r=this.bad[0],p=this.now(r),parts=p.item.id!==r.item.id?[LINE.is(p.item),LINE.said(r.item)]:[LINE.isCol(p.col),LINE.saidCol(r.col)];
  for(const q of this.rows)if(this.bad.indexOf(q)<0)q.done=true;for(const q of this.bad){q.shake=1.1;const a=this.now(q);if(a.item.id!==q.item.id)rt.test(q.item.id,false);if(a.col.id!==q.col.id)rt.test(q.col.id,false);}
  this.talkRow=r;rt.fxWrong(this.cx+34*this.k,r.y);if(!t.missed)rt.markMiss();this.note=parts.join(' ');S.speak(rt,parts.map(s=>['coco',s]));this.w=1.3/v;};
 g.onTimeUp=function(turn){this.held=null;this.cord=0;for(const r of this.rows){this.turnTo(r,r.ok);r.done=true;r.glow=1.4;}this.bad=[];this.rt.endTurn(turn);this.note=LATE;S.speak(this.rt,[['coco',LATE]]);this.ph='late';this.w=1.5;};

 /* ---------- her hand ---------- */
 g.rowAt=function(y){let b=null,bd=48;for(const r of this.rows){const d=Math.abs(r.y-y);if(d<bd){bd=d;b=r;}}return b;};
 g.onDown=function(x,y){if(!this.live())return false;const cb=this.cb;if(Math.abs(x-cb.x)<34&&y>40&&y<cb.y+52){this.held={cord:1,y,d:0};Sound.pop();return true;}
  if(Math.abs(x-this.cx)>this.sx+40||y<38)return false;const r=this.rowAt(y);if(!r)return false;this.held={r,x,sx:x,from:r.to,v:0};return true;};
 g.onMove=function(x,y){const h=this.held;if(!h)return;if(h.cord){h.d=clamp(y-h.y,0,46);this.cord=h.d;if(h.d>=34)this.pull();return;}
  if(h.r.done)return;h.x=x;h.r.pos=h.from-(x-h.sx)/this.sx;h.r.to=h.r.pos;};
 g.onUp=function(x,y,cancel){const h=this.held;this.held=null;if(!h)return;if(h.cord){if(!cancel&&h.d<8)this.pull();return;}
  const r=h.r,dx=x-h.sx;r.to=h.from;if(cancel)return;if(Math.abs(dx)<8){const s=h.sx-this.cx;if(Math.abs(s)>this.sx-34)this.flip(r,s>0?1:-1);return;}
  if(r.done){r.shake=0.25;return;}const n=Math.round(-dx/this.sx);this.flip(r,n||(Math.abs(dx)>16?(dx<0?1:-1):0));};
 g.targets=function(){if(!this.live())return [];const o=[];for(const r of this.rows)if(!r.done)for(const s of[-1,1])o.push({id:r.id+(s<0?'<':'>'),x:this.cx+s*this.sx-27,y:r.y-25,w:54,h:50});o.push({id:'cord',x:this.cb.x-28,y:this.cb.y-14,w:56,h:62});return o;};
 g.pick=function(id){if(!this.live())return;if(id==='cord'){this.pull();return;}const r=this.rows.find(q=>q.id===id.slice(0,-1));if(r)this.flip(r,id.slice(-1)==='<'?-1:1);};

 /* ---------- time ---------- */
 g.update=function(dt){const rt=this.rt,v=Math.max(0.85,rt.speed()),t=rt.turn;
  if(this.hop>0)this.hop-=dt;if(this.swing>0)this.swing-=dt;if(this.pulled>0)this.pulled-=dt;this.in=Math.min(1,(this.in||0)+dt*2.6*v);
  if(!this.held||!this.held.cord)this.cord=this.ph==='drum'?Math.min(40,this.cord+dt*300):Math.max(0,this.cord-dt*160);
  for(const r of this.rows){if(r.shake>0)r.shake-=dt;if(r.glow>0)r.glow-=dt;if(this.held&&this.held.r===r)continue;const d=r.to-r.pos;r.pos=Math.abs(d)<0.01?r.to:r.pos+d*(1-Math.pow(0.00002,dt));}
  if(this.ph==='show'||this.ph==='drum'){if(t&&t.clock&&!t.done)t.clock.t=Math.min(t.clock.max,t.clock.t+(rt.talkT>0?0:dt));}
  const want=this.ph==='show'?1:0;this.open=clamp(this.open+(want?1:-1)*dt*2.4*v,0,1);
  for(const p of this.walk)p.x+=p.v*dt*v;
  for(const p of this.crowd){if(this.ph==='show'){p.late-=dt;if(p.late<0)p.in=Math.min(1,p.in+dt*2*v);if(p.in>=1&&p.ok){p.hop-=dt;if(p.hop<=0)p.hop=0.34+Math.random()*0.2;}}}
  if(this.ph==='gap'){this.w-=dt;if(this.w<=0&&this.open<=0&&!rt.noMore){const q=rt.nextTurn();if(q)this.newOrder(q);}}
  else if(this.ph==='drum'){this.roll-=dt;if(this.roll<=0){this.roll=0.05;Sound.tone(rnd(120,150),0.05,'triangle',0.1+0.08*(1-this.w),90);}this.w-=dt;if(this.w<=0)this.reveal();}
  else if(this.ph==='show'){this.t0+=dt;if(!this.bad.length){this.clap=(this.clap||0)-dt;if(this.clap<=0&&this.t0>0.45&&rt.noise!==0){this.clap=0.055;Sound.tone(rnd(1500,2600),0.018,'square',0.018,900);}
     if(Math.random()<dt*(3+this.good)&&this.t0>0.5)this.flash.push({x:pick(this.crowd).x+rnd(-20,20),y:rnd(this.by-90,this.by-24),t:0});}
   if(!(rt.talkT>0)){this.w-=dt;if(this.w<=0){if(this.bad.length){this.ph='ask';this.act=0;this.note=null;for(const r of this.rows)r.goal=r.ok;if(this.bad.length>1)this.hearIt();}else{this.ph='gap';this.w=0.1;this.note=null;}}}}
  else if(this.ph==='late'){if(!(rt.talkT>0)){this.w-=dt;if(this.w<=0){this.ph='gap';this.w=0.1;this.note=null;}}}
  for(const f of this.flash)f.t+=dt;this.flash=this.flash.filter(f=>f.t<0.22);
  this.auto(dt);this.fin.step(dt);};
 /* the example and the checks: she swipes the rows and pulls the cord, the same finger moves */
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.talkT>0||this.open>0)return;
  this.act+=dt;if(this.act<(rt.turn.demo?0.45:0.3))return;this.act=0;const slow=rt.turn.demo?300:520;
  if(this.rows[0].goal==null){const bad=rt.auto&&rt.err&&!rt.turn.demo&&Math.random()<rt.err?pick(this.rows):null;for(const r of this.rows)r.goal=r===bad?mod(r.ok+1,r.pages.length):r.ok;}
  for(const r of this.rows){const n=r.pages.length;let d=mod(r.goal-Math.round(r.to),n);if(r.done||!d)continue;if(d>n/2)d-=n;const s=d>0?-1:1;f.x=this.cx-s*40;f.y=r.y+8;f.go([[this.cx-s*34,r.y+6,0.08],[this.cx+s*46,r.y+4,0.05]],null,slow);return;}
  f.x=this.cb.x+20;f.y=this.cb.y+30;f.go([[this.cb.x,this.cb.y+16,0.12],[this.cb.x,this.cb.y+56,0.05]],null,slow);};

 /* ---------- the picture ---------- */
 /* a part of the scene that never moves, drawn once for this screen */
 g.layer=function(c,name,need,paint){const v=this.rt.vw,ok=need.every(pic),key=ok+'|'+v.W+'|'+v.H+'|'+v.S,b=this._lay[name];let cv=b&&b.key===key?b.cv:null;
  if(!cv){cv=document.createElement('canvas');cv.width=Math.ceil(v.W*v.S);cv.height=Math.ceil(v.H*v.S);const q=cv.getContext('2d');q.imageSmoothingEnabled=false;q.setTransform(v.S,0,0,v.S,v.l*v.S,0);if(ok)paint(q,-Math.ceil(v.l),Math.ceil(v.W-v.l));this._lay[name]={cv,key};}
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(cv,0,0);c.restore();};
 /* the street outside: the town's own houses across the road, seen through the glass */
 g.street=function(q,l,r){const by=this.by,far=by-62;R(q,l,0,r-l,far,'#bfe3f2');for(let y=0;y<far;y+=8){q.globalAlpha=y/far*0.5;R(q,l,y,r-l,8,'#fdf3d8');}q.globalAlpha=1;
  let x=l-30;for(let i=0;x<r;i++){const im=pic(A+'building-'+STREET[i%STREET.length]+'.png');q.drawImage(im,Math.round(x),far-im.naturalHeight+4);x+=im.naturalWidth+10;}
  const tile=(n,y,h)=>{const im=pic(A+n);for(let x=l;x<r;x+=im.naturalWidth){q.save();q.beginPath();q.rect(l,y,r-l,h);q.clip();q.drawImage(im,x,y);q.restore();}};
  tile('tex-pavement.png',far,18);R(q,l,far+18,r-l,3,'#8d877b');tile('tex-road.png',far+21,20);R(q,l,far+40,r-l,2,'#c9c2b2');tile('tex-pavement.png',far+42,40);
  q.globalAlpha=0.2;R(q,l,0,r-l,by+20,'#fff2d6');q.globalAlpha=1;};
 /* the painted shop window, as wide and as tall as the screen: its corners as they are, its plain parts longer */
 g.frame=function(q,l,r){const im=pic(SHOP),by=this.by,cut=(sx,sy,w,h,x,y,W,H,f)=>{q.save();q.translate(x+(f?(W||w):0),y);if(f)q.scale(-1,1);q.drawImage(im,sx,sy,w,h,0,0,W||w,H||h);q.restore();};
  const run=(sx,sy,w,h,y,a,b,flip)=>{q.save();q.beginPath();q.rect(a,y,b-a,h);q.clip();for(let x=a,i=0;x<b;x+=w,i++)cut(sx,sy,w,h,x,y,0,0,flip&&i%2);q.restore();};
  run(50,30,100,17,30,l+35,r-35,true);run(50,204,100,58,by-13,l+35,r-35,true);if(this.H-(by+45)>0)run(50,262,100,10,by+45,l,r,true);for(let y=by+55;y<this.H;y+=10)run(50,262,100,10,y,l,r,true);
  for(const s of[0,1]){const sx=s?185:0,x=s?r-35:l;cut(sx,30,35,40,x,30);cut(sx,70,35,110,x,70,35,by-13-24-70);cut(sx,180,35,82,x,by-37);}
  run(38,0,123,31,0,l,r);};
 /* the curtain: the pink satin that hangs in Lumi, drawn to; k 0 closed, 1 open */
 g.curtain=function(c,k){const im=pic(LUMI);if(!im)return;const v=this.rt.vw,l=-v.l+33,r=v.W-v.l-33,mid=(l+r)/2,top=44,h=this.by-2-top,w=(mid-l+3)*(1-ease(k)*0.92),n=Math.max(4,Math.round((mid-l)/46)),pw=w/n;c.imageSmoothingEnabled=true;
  const sway=this.ph==='drum'?Math.sin(this.rt.t*40)*1.2:Math.sin(this.rt.t*1.3)*0.8;
  for(const s of[0,1]){c.save();if(s){c.translate(l+r,0);c.scale(-1,1);}c.beginPath();c.rect(l,top,w,h);c.clip();
   for(let i=0;i<n;i++){const x=l+i*pw+(i?sway*(i/n):0);c.save();c.translate(x+(i%2?pw+0.6:0),top);c.scale(i%2?-1:1,1);c.drawImage(im,154,13,27,42,0,0,pw+0.8,h);c.restore();}
   c.globalAlpha=0.28;R(c,l,top+h-6,w,2,'#7a2347');R(c,l,top+h-3,w,3,'#ffd9e6');c.globalAlpha=1;R(c,l+w-1.5,top,1.5,h,'#8d2f55');c.restore();}
  c.imageSmoothingEnabled=false;const grad=c.createLinearGradient(0,top,0,top+34);grad.addColorStop(0,'rgba(74,16,44,0.55)');grad.addColorStop(1,'rgba(74,16,44,0)');c.fillStyle=grad;c.fillRect(l,top,r-l,34);
  /* the rail with its gold rings */
  c.save();c.beginPath();c.rect(l,top-4,r-l,12);c.clip();for(let x=l;x<r;x+=30)c.drawImage(im,172,0,30,9,x,top-3,30,9);c.restore();};
 g.people=function(c){const t=this.rt.t,by=this.by;for(const p of this.walk){const f=P.walkFrame(p);P.sprite(c,p.who,p.x,by-46+p.y,p.v<0?1:2,f.fr);}
  const h=this.tall();for(const p of this.crowd.slice().reverse()){if(p.in<=0)continue;const im=pic(CH+'figure-'+p.who+'.png');if(!im)continue;const e=ease(p.in),x=p.from+(p.x-p.from)*e,w=h*im.naturalWidth/400,step=p.in<1?Math.abs(Math.sin(p.in*14))*5:0;
   S.cover(c,im,Math.round(x-w/2),Math.round(by+30-h*1.02-step-(p.ok&&p.in>=1?L.hopY(Math.min(0.3,p.hop))*1.6:0)),w,h);
   if(p.ok&&p.in>=1&&this.t0>0.7){const y=by+18-h+Math.sin(t*5+p.x)*2;P.heart(c,Math.round(x-7),Math.round(y-10),true,2);}}};
 g.dress=function(c){const k=this.k,cx=this.cx,ny=this.ny,im=pic(FORM),ask=this.ph==='ask'||this.ph==='gap'||this.ph==='late'||this.ph==='drum',e=ease(this.in||0);
  S.blob(c,cx,this.base-2,40*k,0.3);if(im)S.cover(c,im,cx-26*k,ny,52*k,186*k);
  const side=(ask?Math.max(0,1-this.open*6):0)*e;
  /* the next pieces wait on a card at each side: tap one, or swipe the row */
  if(side>0)for(const r of this.rows)for(const s of[-1,1]){const x=cx+s*this.sx;if(r.done)continue;c.save();c.translate(x,r.y);c.scale(side,side);c.translate(-x,-r.y);panel(c,x-27,r.y-25,54,50,'#fff8ec',{foot:'#e9b9c8'});const a=x+s*20,d=this.live()&&!this.rt.isAuto()?Math.round(Math.sin(this.rt.t*4)):0;c.fillStyle='#b8386a';c.beginPath();c.moveTo(a+s*(4+d),r.y-1);c.lineTo(a-s*(3-d),r.y-8);c.lineTo(a-s*(3-d),r.y+6);c.closePath();c.fill();c.restore();}
  for(const id of['legs','feet','top','head']){const r=this.rows.find(q=>q.id===id);if(!r)continue;const n=r.pages.length,sh=r.shake>0?Math.sin(r.shake*46)*4*Math.min(1,r.shake*2):0,list=r.pages.map((p,i)=>{let d=mod(i-r.pos,n);if(d>n/2)d-=n;return {p,d};}).filter(o=>Math.abs(o.d)<1.75).sort((a,b)=>Math.abs(b.d)-Math.abs(a.d));
   for(const o of list){const a=Math.abs(o.d),s=o.d<0?-1:1,q=Math.min(1,a),z=ease(q),W=WEAR[o.p.item.id],b=W.b,bw=b[2]-b[0],bh=b[3]-b[1],cy=ny+(W.y+bh*W.h/2)*k,f=Math.min(31/bw,40/bh);
    const al=(a>1?Math.max(0,1-(a-1)*1.5):1)*(r.done&&q>0.5?0:1);if(al<=0)continue;
    const x=cx+(W.x||0)*k*(1-z)+s*(this.sx-3)*Math.min(1.2,a)+sh*(1-q),y=cy+(r.y-cy)*z,u=1-(1-side)*z,w=(W.w*k+(f-W.w*k)*z)*u,h=(W.h*k+(f-W.h*k)*z)*u;c.globalAlpha=al;
    if(q<0.02&&r.glow>0){c.globalAlpha=0.5+0.4*Math.sin(this.rt.t*9);c.fillStyle='#fff3a0';c.beginPath();c.ellipse(x,y,bw*w*0.62,bh*h*0.62,0,0,7);c.fill();c.globalAlpha=1;}
    put(c,o.p.item.id,o.p.col.id,x,y,w,h);}
   c.globalAlpha=1;}
  /* a row that is right already */
  if(side>0&&this.rows.some(r=>!r.done))for(const r of this.rows)if(r.done){c.globalAlpha=side;const x=cx+this.sx-16;step(c,x-12,r.y-12,24,24,INK);step(c,x-10.5,r.y-10.5,21,21,'#2f9e68');P.tick(c,x-7,r.y-6,2);c.globalAlpha=1;}};
 g.rope=function(c){const b=this.cb,t=this.rt.t,wob=this.pulled>0?Math.sin(t*30)*2:Math.sin(t*1.6)*1.5,y=b.y+this.cord,live=this.live(),all=live&&!this.rt.isAuto();
  const x=b.x;for(let q=36;q<y;q+=5){const dx=wob*(q/y);R(c,x-3+dx,q,6,5.2,INK);R(c,x-2+dx,q,4,5.2,q%10<5?'#ffd977':'#e0a637');}
  const X=x+wob;step(c,X-9,y-2,18,15,INK);step(c,X-7.5,y-0.5,15,12,GOLD);R(c,X-5,y+1.5,6,2,'#fff3c0');R(c,X-7.5,y+7,15,2,'#cf8f1f');
  for(let i=0;i<5;i++){const a=X-10+i*4;R(c,a-1,y+13,6,17+(i%2?3:0),INK);}for(let i=0;i<5;i++){const a=X-10+i*4;R(c,a,y+12,4,16+(i%2?3:0),i%2?'#ffd04a':'#eab032');R(c,a,y+13,1,13,'#fff0b0');}
  if(live){const by=y+38+(all?Math.round(Math.sin(t*4)*1.5):0);plate(c,'Open',X,by,{fill:GOLD,foot:'#d99a1c',lip:'#fff0b8',pad:18,h:23,z:15});}};
 /* Coco, a whole person as big as the people outside, talking */
 g.host=function(c){const rt=this.rt,k=this.hk,y=this.H-this.bust+60*k;if(y<this.H)S.blob(c,62,y-2,38,0.3);S.host(c,COCO,62,y-L.hopY(this.hop),k,{talk:rt.speaking>0,t:rt.t});};
 g.talk=function(c){const rt=this.rt,tu=rt.turn,note=this.note;if(!note&&(this.ph!=='ask'&&this.ph!=='drum'))return;const show=!!note||rt.written(tu),fs=14;
  let ls=note?note.replace(/([.!?]) /g,'$1|').split('|').map(s=>({s})):this.said.map((s,i)=>({s,r:this.rows[i-(this.said.length-this.rows.length)]}));if(!show)ls=[];
  rt.bubbles[show?'text':'listen']=(rt.bubbles[show?'text':'listen']|0)+1;const p=S.left(rt),face=p!=null&&!note&&!tu.done,w=show?Math.max(...ls.map(l=>textW(c,l.s,fs)+(l.r&&l.r.done?16:0)))+36+(face?21:0):face?62:36,h=show?11+ls.length*19:32;
  const x=8,y=Math.max(42,Math.round(this.H-this.bust-h+(this.H<300?8:-6))),tx=clamp(55,30,x+w-22);panel(c,x,y,w,h,note&&this.bad&&this.bad.length?'#fff0ec':'#ffffff');
  for(let i=0;i<6;i++){R(c,tx+i,y+h-1.5+i,14-2*i,1.3,INK);if(i<5)R(c,tx+1.4+i,y+h-2.6+i,11-2*i,1.5,'#fff');}
  if(face)P.face(c,x+8+P.faceX(p,rt.t),y+8,p,1.2);P.speaker(c,x+w-19,y+(show?8:10),rt.speaking>0,rt.t);ls.forEach((l,i)=>{const q=x+10+(face?21:0),yy=y+15+i*19,ok=l.r&&l.r.done;text(c,l.s,q,yy,fs,ok?'#8f8375':INK);if(ok)P.tick(c,q+3+textW(c,l.s,fs),yy-6,1.6,'#2f9e68');});};
 g.draw=function(c,t){const rt=this.rt,cx=this.cx,k=this.k,by=this.by,show=this.open>0;
  if(show){this.layer(c,'street',STREET.map(k=>A+'building-'+k+'.png').concat(A+'tex-pavement.png',A+'tex-road.png'),(q,l,r)=>this.street(q,l,r));this.people(c);
   /* light on the glass */c.globalAlpha=0.13;c.fillStyle='#fff';for(const [a,w] of[[250,26],[290,9],[520,18]]){c.beginPath();c.moveTo(a,44);c.lineTo(a+w,44);c.lineTo(a+w-by*0.55,by);c.lineTo(a-by*0.55,by);c.closePath();c.fill();}c.globalAlpha=1;
   for(const f of this.flash){c.globalAlpha=1-f.t/0.22;c.fillStyle='#fff';const r=26*(1-f.t/0.3);c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,q=i%2?r*0.28:r;c.lineTo(f.x+Math.cos(a)*q,f.y+Math.sin(a)*q);}c.closePath();c.fill();}c.globalAlpha=1;}
  this.curtain(c,this.open);this.layer(c,'frame',[SHOP],(q,l,r)=>this.frame(q,l,r));
  /* a warm lamp on the dress form */
  const g2=c.createRadialGradient(cx,this.ny+80*k,20,cx,this.ny+80*k,150*k);g2.addColorStop(0,'rgba(255,240,200,'+(show?0.3:0.42)+')');g2.addColorStop(1,'rgba(255,240,200,0)');c.fillStyle=g2;c.fillRect(cx-160*k,44,320*k,by-30);
  this.dress(c);this.rope(c);this.host(c);this.talk(c);
  if(this.ph==='show'&&this.bad.length&&this.talkRow){const p=this.now(this.talkRow);plate(c,p.col.t+' '+p.item.t,cx,Math.min(this.H-26,this.talkRow.y+14),{z:15,h:22});}
  this.fin.draw(c);};
 /* what the count in the top bar counts: outfits */
 g.countPic=(c,x,y)=>put(c,'dress','pink',x+9,y+11,0.46,0.46);
 /* every line this game can say, for the voice list (game/tools/minigame-lines.js) */
 g.allLines=function(D){const out=[],W=Object.values(D||{}),its=W.filter(w=>WEAR[w.id]&&(w.month||1)===1),cols=W.filter(w=>DYE[w.id]&&(w.month||1)===1),say=s=>out.push(['coco',s]);
  say(LINE.open);YES.forEach(say);say(LATE);its.forEach(w=>{const r=WEAR[w.id].row;cols.forEach(c=>say((r==='head'?LINE.head:r==='top'?LINE.top:LINE.last)(c,w)));say(LINE.is(w));say(LINE.said(w));});cols.forEach(c=>{say(LINE.isCol(c));say(LINE.saidCol(c));});return out;};
 return g;
});
})();
