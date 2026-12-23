/* EnglishTown mini-game: Dress the Extras (March, the costume tent on Central Square, with Mrs Poon).
   Forty soldiers and a few court ladies have to be dressed before ten, and Mrs Poon has pins in her mouth. An extra steps onto
   the carpet; she says what he needs: "A large helmet and a red belt, please." Helmets, robes, belts and fans slide past on the
   rail. She drags the right ones onto the person and they are worn: a helmet that is too big falls over his eyes, one that is too
   small sits on top like a cup, a long robe lies on the floor. Then Mrs Poon says who it is ("Good. She is a maid.") and she
   taps the right way out: the gate, the Lady's room, the maids' yard. From level 2 two people stand side by side and the order
   says who gets what: "The medium robe is for the lady. The large one is for him." Daniel comes through once.
   A wrong piece or a wrong door costs a heart, once per person, and Mrs Poon says what she picked.
   Levels: 1 the order is written; 2 written in the first half, two at once; 3 by ear, said while the last one is still leaving.
   Words: small, medium, large, the colours, and lady, maid, soldier. Eight extras.
   Pictures: figure-* (the town's people), char-poon, film-dress-*.png (made by code). Needs minigames.js, parts.js, stage.js. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,rnd,Sound,pic}=L,{R,step,text,textW,panel,INK,GOLD,CREAM}=P;
const SZ=['small','medium','large'],COL=['red','blue','green','yellow','purple'],ROLE=['soldier','lady','maid'],KIND=['helmet','robe','belt','fan'];
/* what they say, in whole clips that follow each other */
const first=(a,k)=>'A '+a+' '+k,and=(a,k)=>'and a '+a+' '+k+', please.',both=(s,c)=>'A '+s+' '+c+' robe, please.',forLady=s=>'The '+s+' robe is for the lady.',forHim=s=>'The '+s+' one is for him.';
const thats=a=>"That's a "+a+' one.',one=a=>'A '+a+' one, please.',thatK=k=>"That's a "+k+'.',oneK=k=>'A '+k+', please.',HAS='One is enough.';
const GOOD='Good.',is=(r)=>(r==='soldier'?'He':'She')+' is a '+r+'.',NOT='Not that way.',WRAP="That's everybody. You have good hands!",HIMQ="I can't see. Is it on?",YES="Yes, it's on. Don't move.";
const D='assets/world/film-dress-',A='assets/characters/';
/* the people: cx the middle, chin, brow, how far apart the hands are, h the left hand, hw how wide the head is (all in the picture's own pixels, 400 tall) */
const FIG={kwok:{w:179,cx:89,chin:174,brow:84,sp:143,h:[18,302],hw:166},ho:{w:175,cx:88,chin:157,brow:74,sp:146,h:[15,292],hw:156},tam:{w:173,cx:86,chin:176,brow:92,sp:143,h:[15,297],hw:160},wu:{w:194,cx:97,chin:172,brow:78,sp:158,h:[17,298],hw:168},bo:{w:195,cx:97,chin:158,brow:68,sp:157,h:[18,294],hw:160},
 lily:{w:206,cx:103,chin:165,brow:86,sp:148,h:[30,290],hw:180},fong:{w:189,cx:95,chin:166,brow:86,sp:142,h:[25,292],hw:184},mrslee:{w:186,cx:93,chin:164,brow:86,sp:150,h:[18,300],hw:184},chen:{w:168,cx:79,chin:162,brow:84,sp:124,h:[18,284],hw:150,book:1},
 him:{w:176,H:368,cx:86,chin:139,brow:62,sp:112,h:[24,240],hw:112}};
const MEN=['tam','wu','kwok','ho','bo'],WOMEN=['lily','mrslee','fong','chen'];
/* the pieces: size of one picture, where it hangs and where it is held */
const PC={robe:{w:116,h:122,cx:58},armour:{w:116,h:122,cx:58},helmet:{w:104,h:122,cx:52},belt:{w:72,h:46,cx:36},fan:{w:58,h:92,cx:29}};
const FIT=[0.7,0.86,1.02];/* how big small, medium and large are on the rail */

MiniGames.titles.extras='Dress the Extras';
MiniGames.register('extras',function(){
 const g={view:{minH:288},voice:'poon',rulebook:true,controls:'tap',outro:true,clock:[0,30,26,22],cfg:{warm:1,rush:4},minWords:5,maxWords:8,title:'DRESS THE EXTRAS',capX:400,
  card:{host:'Mrs Poon',face:A+'face-poon.png',goal:'Dress everyone for the film!'}};
 g.makeWords=function(list,ctx,opts){const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1)),get=(ids,n)=>{const ws=S.take(list,ctx,{takes:['describing','colour','people'],only:w=>ids.indexOf(w.id)>=0,n,month:3});for(const id of shuffle(ids.slice()))if(ws.length<n&&!ws.some(w=>w.id===id)){const w=Object.assign({},S.word(id)||{id,t:id});if(w.pic!==true)w.draw=S.hearIcon;ws.push(w);}return ws;};
  const big=get(['large','medium'],2),sm=lv>1?get(['small'],1):[],r=get(['lady','maid','soldier'],3);return big.concat(sm,get(COL,2),r);};
 g.init=function(rt){this.rt=rt;this.st='in';this.stT=0;this.t=0;this.act=0;this.men=[];this.gone=[];this.rack=[];this.off=0;this.run=0;this.hold=null;this.fly=[];this.sp=null;this.fin=new S.Finger(this);this.told=[];this.near=null;this.hintT=0;this.n=0;this.doorT=0;this.bad=null;this.poonHop=0;
  this.pool={m:shuffle(MEN.slice()),w:shuffle(WOMEN.slice())};this.line=[];
  S.preload(['robe','armour','helmet','belt','fan','him','wall','floor','table','doors','mirror','poon','carpet'].map(k=>D+k+'.png').concat(Object.keys(FIG).filter(k=>k!=='him').map(k=>A+'figure-'+k+'.png'),['him-soldier','lady','maid'].map(k=>A+'face-'+k+'.png')));
  /* the round: who comes, in which order. two = two people side by side */
  const lv=this.level,W=id=>rt.words.find(w=>w.id===id),sz=shuffle(rt.words.filter(w=>SZ.indexOf(w.id)>=0)),co=shuffle(rt.words.filter(w=>COL.indexOf(w.id)>=0)),q=[];const kinds=lv>1?['soldier','maid','two','him','lady','two']:['soldier','lady','maid','him','soldier','maid','lady'];
  const wordOf=(k,i)=>k==='two'?sz[i%sz.length]:k==='him'?(W('large')||sz[0]):i%2?co[i%co.length]:sz[i%sz.length];
  if(rt.watch)q.push({word:sz[0],phase:'show',text:true,demo:true,kind:'soldier'});
  const last=lv>1?'soldier':'maid';kinds.forEach((k,i)=>q.push({word:wordOf(k,i),phase:i?i<3?'new':'rush':'warm',text:i<3,slow:!i,kind:k}));rt.dir.q=q;this.lastKind=last;
  for(let i=0;i<5;i++)this.line.push(this.next(i%2?'w':'m'));
  this.onView(rt.vw);};
 g.next=function(s){const p=this.pool;if(!p[s].length)p[s]=shuffle((s==='m'?MEN:WOMEN).slice());return p[s].shift();};
 g.peek=function(){const d=this.rt.dir;if(!d.q.length&&!d.finale){d.finale=true;let w=this.rt.words[0],n=0;for(const id in d.miss)if(d.miss[id]>n){n=d.miss[id];w=this.rt.words.find(x=>x.id===id)||w;}d.q.push({word:w,phase:'finale',special:true,kind:ROLE.indexOf(w.id)>=0?w.id:this.lastKind});}return d.q[0]||null;};
 g.onView=function(v){const H=Math.round(v.H-v.bot);this.H=H;const k=Math.max(0,Math.min(1,(H-288)/192));this.K=0.45+0.17*k;this.big=H>430;this.ft=H-9-Math.round(16*k);this.hz=this.ft-44-Math.round(26*k);this.ry=46+v.top+Math.round(10*k);this.ph=400*this.K*0.93;this.px=Math.round(6+this.ph*0.2);this.tx=Math.round(this.px+this.ph*0.21+(this.big?2:10));
  /* three ways out on the right */
  const z=0.53+0.2*k,w=100*z,h=196*z;this.dz=z;this.doors=ROLE.map((r,i)=>({id:'d'+r,r,x:636-(3-i)*(w+1),y:this.hz+5-h,w,h}));this.mx=Math.round(this.doors[0].x-60-24*k);this.hold=null;
  this.men.forEach((p,i)=>{p.tx=this.markX(i,this.men.length);p.x=p.tx;});};
 g.markX=function(i,n){return n>1?this.mx-(i?0:114*(this.K/0.45)*(this.big?0.8:0.85)):this.mx;};
 g.go=function(st){this.st=st;this.stT=0;this.act=0;};

 /* ---------- talking ---------- */
 g.talk=function(id,parts,then){const s=parts.join(' '),e=0.4+s.length*0.05,o=this.sp={id,s,t:0,min:e,cap:e*2.4+2,done:false,then,over:false};
  Promise.resolve(S.speak(this.rt,parts.map(p=>[id,p]),this.rt.turn&&this.rt.turn.slow)).then(()=>{o.done=true;});};
 g.talkStep=function(dt){const o=this.sp;if(!o||o.over)return;o.t+=dt;if((o.done&&o.t>=o.min)||o.t>=o.cap){o.over=true;const f=o.then;o.then=null;if(f)f();}};

 /* ---------- a new person (or two) ---------- */
 g.man=function(f,sex,i,n){const x=this.markX(i,n);return {f,sex,x:x-190-(n-1-i)*30,tx:x,need:[],on:[],role:null,t:rnd(0,6),bow:0,shake:0,try:null,k:0};};
 g.newTurn=function(t){const lv=this.rt.level,id=t.word.id,sizes=lv>1?SZ:['medium','large'],s=SZ.indexOf(id)>=0?id:pick(sizes),c=COL.indexOf(id)>=0?id:pick(COL),k=t.kind;this.n++;this.bad=null;this.told=[];this.hintT=0;this.cur=t;
  const put=(p,i)=>{const j=this.line.indexOf(p.f);if(j>=0)this.line.splice(j,1);return p;};let m;
  if(k==='two'){let b=pick(SZ.filter(x=>x!==s));const w=put(this.man(this.next('w'),'w',0,2)),h=put(this.man(this.next('m'),'m',1,2)),col=pick(COL);w.role='lady';h.role='soldier';w.need=[{k:'robe',s,hue:col,say:forLady(s)}];h.need=[{k:'robe',s:b,hue:col,say:forHim(b)}];m=[w,h];this.say=[forLady(s),forHim(b)];
   this.lines=[['The '+s+' robe'],['is for the lady.',w],['The '+b+' one'],['is for him.',h]];}
  else if(k==='soldier'||k==='him'){const p=put(this.man(k==='him'?'him':this.next('m'),'m',0,1)),sz=k==='him'?'large':s;p.role='soldier';p.on=[{k:'armour',t:9,fit:0}];p.need=[{k:'helmet',s:sz,say:one(sz)},{k:'belt',col:c,say:one(c)}];m=[p];this.say=[first(sz,'helmet'),and(c,'belt')];this.lines=[[first(sz,'helmet'),0],[and(c,'belt'),1]];}
  else if(k==='maid'){const p=put(this.man(this.next('w'),'w',0,1));p.role='maid';m=[p];if(lv>1&&this.n%2===0){p.need=[{k:'robe',s,col:c,say:both(s,c)}];this.say=[both(s,c)];this.lines=[[both(s,c),0]];}
   else{p.need=[{k:'robe',s,say:one(s)},{k:'belt',col:c,say:one(c)}];this.say=[first(s,'robe'),and(c,'belt')];this.lines=[[first(s,'robe'),0],[and(c,'belt'),1]];}}
  else{const p=put(this.man(this.next('w'),'w',0,1));p.role='lady';m=[p];const c2=pick(COL.filter(x=>x!==c));if(lv>1&&this.n%2){p.need=[{k:'robe',s,col:c,say:both(s,c)}];this.say=[both(s,c)];this.lines=[[both(s,c),0]];}
   else{p.need=[{k:'robe',col:c,say:one(c)},{k:'fan',col:c2,say:one(c2)}];this.say=[first(c,'robe'),and(c2,'fan')];this.lines=[[first(c,'robe'),0],[and(c2,'fan'),1]];}}
  while(this.line.length<Math.min(5,2+this.n))this.line.push(this.next(this.n%2?'w':'m'));
  this.men=m;this.fool=!t.demo&&this.rt.auto&&Math.random()<(this.rt.err||0);this.foolDoor=this.fool&&Math.random()<0.4;this.fill();this.go('dress');this.doorT=0;
  if(k==='two')S.moreTime(t,1.25);this.talk('poon',this.say);};
 /* the rail: the right pieces, the near ones, and a few others. The old ones run off to the left and the new ones come in */
 g.fill=function(){const need=[].concat(...this.men.map(p=>p.need)),out=[],has=(k,s,c)=>out.some(i=>i.k===k&&(k==='belt'||k==='fan'||i.s===s)&&(k==='helmet'||i.col===c)),add=(k,s,c)=>{if(k==='helmet')c=null;if(k==='belt'||k==='fan')s='medium';if(!has(k,s,c))out.push({k,s,col:c});},oth=c=>pick(COL.filter(x=>x!==c&&!out.some(i=>i.col===x))||COL)||pick(COL);
  for(const n of need){if(n.k==='helmet')SZ.forEach(s=>add('helmet',s));
   else if(n.k==='robe'){const c=n.col||n.hue||pick(COL),s=n.s||'medium';if(n.s)SZ.forEach(z=>add('robe',z,c));else add('robe',s,c);if(n.col){add('robe',s,oth(c));if(!n.s)add('robe',s,oth(c));}}
   else{add(n.k,'medium',n.col);add(n.k,'medium',oth(n.col));add(n.k,'medium',oth(n.col));}}
  const more=shuffle(['belt','fan','robe','helmet']);for(let i=0;out.length<9&&i<30;i++){const k=more[i%4];if((k==='robe'||k==='helmet')&&need.some(n=>n.k===k))continue;add(k,k==='helmet'?pick(SZ):'medium',pick(COL));}
  const gap=this.gap(),N=out.length;let a=shuffle(out);/* the right ones never last in the row */const right=i=>need.some(n=>this.fits(n,i));for(let j=0;j<60&&!(a.slice(0,3).some(right)&&!a.slice(6).some(right));j++)a=shuffle(a);
  const x0=this.rack.length?Math.max(690+this.rt.vw.r,...this.rack.map(i=>i.x+gap)):60;a.forEach((it,i)=>{it.x=x0+i*gap;it.id='r'+this.n+'_'+i;it.sw=0;it.n=N;});this.rack.forEach(i=>i.old=true);this.rack=this.rack.concat(a);this.run=x0-60;};
 g.gap=function(){return 88+18*((this.K-0.45)/0.17);};
 g.fits=(n,i)=>n.k===i.k&&(!n.s||n.s===i.s)&&(!n.col||n.col===i.col);
 g.scale=function(i){return this.K*2*(i.k==='robe'||i.k==='helmet'?FIT[SZ.indexOf(i.s)]*(i.k==='helmet'?0.76:0.82):i.k==='belt'?1.04:0.86);};
 /* where a piece hangs: its box */
 g.ibox=function(i){const p=PC[i.k],z=this.scale(i),w=p.w*z,h=(p.h+(i.k==='belt'?10:0))*z;return {x:i.x-w/2,y:this.ry+9,w,h,z};};
 g.body=function(p){const k=this.K;return {x:p.x-50*k/0.45,y:this.ft-400*k-6,w:100*k/0.45,h:400*k+10};};

 /* ---------- putting a piece on ---------- */
 g.wear=function(p,i){const rt=this.rt,t=this.cur;if(this.st!=='dress'||rt.lockT>0)return this.back(i);const b=this.body(p),open=p.need.filter(n=>!n.ok),n=open.find(q=>q.k===i.k),mx=p.x,my=i.k==='helmet'?b.y+30:b.y+b.h*0.55;
  if(n&&this.fits(n,i)){n.ok=true;i.gone=true;const fresh={k:i.k,col:i.col,s:i.s,t:0,fit:0};if(p.f==='him'&&i.k==='helmet')fresh.fit=1;p.on.push(fresh);p.shake=0;p.k=0.25;if(!t.missed){if(n.s)rt.test(n.s,true);if(n.col&&COL.indexOf(n.col)>=0&&n.say.indexOf(n.col)>=0)rt.test(n.col,true);}
   rt.fxAt={x:mx,y:my};rt.parts.push(new P.FX.Mark(mx+44,my,true));Sound.right(p.on.length);Sound.tone(520,0.06,'triangle',0.06,900);for(let j=0;j<9;j++)rt.parts.push(new P.FX.Px(mx+rnd(-34,34),my+rnd(-14,14),rnd(-50,50),rnd(-60,-10),0.35,pick([GOLD,'#fff','#ffe9a0'])));
   if(fresh.fit){this.go('joke');this.talk('bf',[HIMQ],()=>this.talk('poon',[YES],()=>{this.go('dress');this.ready();}));return;}
   this.ready();return;}
  /* not this one: it stays on for a moment so she sees why */
  const w={k:i.k,col:i.col,s:i.s,t:0,fit:0};if(n&&n.s&&n.s!==i.s)w.fit=SZ.indexOf(i.s)-SZ.indexOf(n.s);else if(this.men.length>1&&n&&n.s)w.fit=0;p.try={w,i,t:1.7};i.held=true;p.shake=1.2;
  const near=open[0]||p.need[0],say=n?(n.s&&n.s!==i.s?[thats(i.s),n.say===one(n.s)||this.men.length>1?n.say:one(n.s)]:[thats(i.col),one(n.col)]):p.need.some(q=>q.k===i.k)?[HAS]:[thatK(i.k),oneK(near.k)];
  if(n)rt.test(n.s&&n.s!==i.s?n.s:n.col,false);rt.fxWrong(mx+44,my);this.badLine={t:2.8,s:[].concat(...say.map(q=>q.indexOf('The ')===0?[q.replace(/ is for .*/,''),q.replace(/.* (is for .*)/,'$1')]:[q]))};if(!t.missed)rt.markMiss();this.talk('poon',say);};
 g.back=function(i){i.held=false;i.fly=i.fly||{x:i.x,y:this.ibox(i).y,t:0};};
 g.ready=function(){const p=this.men.find(q=>!q.sent);if(this.men.every(q=>q.need.every(n=>n.ok))){/* the robe goes under his armour */
   this.men.forEach(q=>{if(q.role==='soldier'&&!q.on.some(o=>o.k==='armour')){q.on.push({k:'armour',t:-0.35,fit:0},{k:'helmet',t:-0.7,fit:0});}});this.go('door');this.name(p,true);}};
 g.name=function(p,good){this.askee=p;const s=good?[GOOD,is(p.role)]:[is(p.role)];this.doorSay=s;this.talk('poon',s);};
 g.door=function(d){const rt=this.rt,t=this.cur,p=this.askee;if(this.st!=='door'||rt.lockT>0||!p)return;const cx=d.x+d.w/2,cy=d.y+d.h*0.45;
  if(d.r!==p.role){rt.test(p.role,false);rt.fxWrong(cx,cy);if(!t.missed)rt.markMiss();this.badLine={t:2.4,s:[NOT,is(p.role)]};this.talk('poon',[NOT,is(p.role)]);return;}
  if(!t.missed)rt.test(p.role,true);p.sent=true;const nx=this.men.find(q=>!q.sent);if(nx){Sound.right(2);rt.parts.push(new P.FX.Mark(cx,cy,true));}else{rt.fxRight(cx,cy);rt.endTurn(t);}this.leave(p,d);if(nx){this.name(nx,false);this.stT=0;}else this.done();};
 g.leave=function(p,d){p.out={t:-0.45,x:p.x,d};p.bow=0.45;this.men.splice(this.men.indexOf(p),1);this.gone.push(p);};
 g.done=function(){this.askee=null;this.go('next');};
 g.onTimeUp=function(turn){this.hold=null;this.fin.stop();for(const p of this.men){p.try=null;p.need.forEach(n=>{if(!n.ok){n.ok=true;const i=this.rack.find(q=>!q.old&&!q.gone&&this.fits(n,q));if(i){i.gone=true;i.held=false;}p.on.push({k:n.k,s:n.s||'medium',col:n.col||(i&&i.col)||'blue',t:0,fit:0});}});if(p.role==='soldier'&&!p.on.some(o=>o.k==='armour'))p.on.push({k:'armour',t:-0.3,fit:0},{k:'helmet',t:-0.5,fit:0});}
  this.rack.forEach(i=>i.held=false);this.rt.endTurn(turn);this.go('late');const m=this.men.slice();this.askee=null;this.talk('poon',m.length?[is(m[0].role)].concat(m[1]?[is(m[1].role)]:[]):[GOOD],()=>{m.forEach(p=>this.leave(p,this.doors.find(d=>d.r===p.role)));this.done();});};
 g.onHear=function(){if(!this.cur)return;if(this.st==='dress'){if(this.rt.level>2)this.rt.slip();this.talk('poon',this.say);}else if(this.st==='door')this.talk('poon',this.doorSay);};
 g.onHint=function(){if(this.st!=='dress'&&this.st!=='door')return;this.rt.hint();this.hintT=5;};

 /* ---------- her finger ---------- */
 const inn=(b,x,y,p)=>x>=b.x-p&&x<=b.x+b.w+p&&y>=b.y-p&&y<=b.y+b.h+p;
 g.free=function(){return this.rack.filter(i=>!i.old&&!i.gone&&!i.held&&!i.fly);};
 g.wants=function(i){return this.men.some(p=>p.need.some(n=>!n.ok&&this.fits(n,i)));};
 g.targets=function(){if(this.st==='door')return this.doors;if(this.st!=='dress'||this.run>0)return [];if(this.sel&&this.men.length>1)return this.men.map((p,i)=>Object.assign({id:'p'+i},this.body(p)));
  return this.free().filter(i=>i.x>30&&i.x<610).sort((a,b)=>a.x-b.x).map(i=>{const b=this.ibox(i);return {id:i.id,x:b.x,y:b.y,w:b.w,h:b.h};});};
 g.pick=function(id){const d=this.doors.find(q=>q.id===id);if(d){this.door(d);return;}if(id[0]==='p'&&this.sel){const i=this.sel;this.sel=null;const p=this.men[+id[1]];if(p)this.wear(p,i);return;}const i=this.free().find(q=>q.id===id);if(!i)return;if(this.men.length>1){this.sel=i;return;}if(this.men[0])this.wear(this.men[0],i);};
 g.onDown=function(x,y){if(this.st==='door'){const d=this.doors.find(q=>inn(q,x,y,4));if(d){this.door(d);return true;}return false;}
  if(this.st!=='dress')return false;let best=null,bd=1e9;for(const i of this.free()){const b=this.ibox(i);if(inn(b,x,y,8)){const q=Math.abs(i.x-x);if(q<bd){bd=q;best=i;}}}if(!best)return false;this.sel=null;const b=this.ibox(best);best.held=true;Sound.tone(700,0.05,'triangle',0.05,500);
  this.hold={i:best,x,y,dx:Math.max(-12,Math.min(12,best.x-x)),lift:0};return true;};
 g.onMove=function(x,y){const h=this.hold;if(!h)return;h.vx=(h.vx||0)*0.7+(x-h.x)*0.3;h.x=x;h.y=y;this.near=this.over(h);};
 g.over=function(h){const y=h.y-S.holdY();let b=null,bd=1e9;for(const p of this.men){const q=this.body(p),d=Math.abs(h.x-p.x);if((inn(q,h.x,y,14)||inn(q,h.x,h.y,14))&&d<bd){bd=d;b=p;}}return b&&h.y>this.ry+60?b:null;};
 g.onUp=function(x,y,cancel){const h=this.hold;this.hold=null;if(!h)return;const p=cancel?null:this.over(Object.assign(h,{x,y}));this.near=null;h.i.held=false;if(p)this.wear(p,h.i);else{h.i.fly={x:h.x+h.dx,y:h.y-S.holdY(),t:0};Sound.tone(300,0.05,'triangle',0.04,200);}};

 /* ---------- time ---------- */
 g.update=function(dt){const rt=this.rt;this.t+=dt;this.stT+=dt;this.talkStep(dt);if(this.hintT>0)this.hintT-=dt;if(this.badLine&&(this.badLine.t-=dt)<=0)this.badLine=null;
  /* the rail runs; between two people it runs fast and brings the next pieces */
  let v=(16+18*rt.speed())*(rt.level>2?1.25:1)*(this.st==='dress'?1:0.35);if(this.run>0){const q=Math.min(this.run,Math.max(260,this.run*4.2)*dt);this.run-=q;for(const i of this.rack)i.x-=q;if((this.clk=(this.clk||0)-q)<=0){this.clk=70;Sound.tone(1900+rnd(-200,200),0.02,'square',0.018,1500);}}
  const gap=this.gap();for(const i of this.rack){i.x-=v*dt;if(!i.old&&i.x<-60-rt.vw.l){i.x+=i.n*gap;/* a piece somebody still needs comes back on the next hook, she never waits a whole round for it */if(!i.gone&&this.wants(i)){const e=640+rt.vw.r+50,o=this.rack.filter(q=>!q.old&&q!==i&&q.x>e&&(q.gone||!this.wants(q))).sort((a,b)=>a.x-b.x)[0];if(o&&o.x<i.x){const x=o.x;o.x=i.x;i.x=x;}}}if(i.fly){i.fly.t+=dt*4;if(i.fly.t>=1)i.fly=null;}i.sw=(i.sw||0)*0.94+(this.run>0?0.02:0);}
  this.rack=this.rack.filter(i=>!(i.old&&(i.x<-80-rt.vw.l||i.gone))||i===(this.hold&&this.hold.i));
  for(const p of this.men.concat(this.gone)){p.t+=dt;if(p.k>0)p.k-=dt;if(p.shake>0)p.shake-=dt;for(const o of p.on)o.t+=dt;if(p.try){p.try.w.t+=dt;if((p.try.t-=dt)<=0){const i=p.try.i;p.try=null;i.held=false;i.fly={x:p.x,y:this.ft-200*this.K,t:0};}}
   if(p.out){p.out.t+=dt;}else if(Math.abs(p.tx-p.x)>0.5){const d=p.tx-p.x,s=230*dt;p.x=Math.abs(d)<=s?p.tx:p.x+Math.sign(d)*s;p.walk=(p.walk||0)+dt;}else p.walk=0;}
  for(const p of this.gone)if(p.on.some(o=>o.k==='armour'&&o.t>0&&!o.snd)){p.on.forEach(o=>o.snd=1);}
  this.gone=this.gone.filter(p=>p.out.t<0.95);
  if(this.st==='in'||this.st==='next'){const w=this.st==='in'?0.3:rt.level>2?0.15:0.75;if(this.stT>w&&!rt.noMore&&!(this.sp&&!this.sp.over&&rt.level<3&&this.st==='next'&&this.stT<2)){this.peek();const t=rt.nextTurn();if(t)this.newTurn(t);else{this.go('end');this.cur=null;this.talk('poon',[WRAP],()=>rt.endRound());}}}
  this.auto(dt);this.fin.step(dt);};
 /* the example and the checks: the same finger moves she makes */
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(f.busy()||rt.lockT>0)return;this.act+=dt;const demo=rt.turn&&rt.turn.demo;if(rt.talkT>0||(this.sp&&!this.sp.over)||this.act<(demo?0.4:0.2))return;
  if(this.st==='dress'&&this.run<=0){const p=this.men.find(q=>q.need.some(n=>!n.ok)&&!q.try);if(!p||p.walk||this.men.some(q=>q.try))return;const n=p.need.find(q=>!q.ok);let i=this.free().filter(q=>q.x>40&&q.x<600);const bad=this.fool&&!this.foolDoor;i=i.filter(q=>bad?q.k===n.k&&!this.fits(n,q):this.fits(n,q));if(!i.length)return;i=i[0];if(bad)this.fool=false;this.act=0;
   const b=this.ibox(i),y=b.y+Math.min(b.h*0.6,60);f.x=i.x;f.y=y;f.go([[i.x,y,0.12],[p.x,this.ft-(n.k==='helmet'?300:210)*this.K+S.holdY(),0.14]],null,demo?300:460);return;}
  if(this.st==='door'&&this.askee){this.act=0;let d=this.doors.find(q=>q.r===this.askee.role);if(this.foolDoor){this.foolDoor=false;d=this.doors.find(q=>q!==d);}f.x=d.x+d.w/2-40;f.y=d.y+d.h*0.8;f.go([[d.x+d.w/2,d.y+d.h*0.62,0.2]],null,300);}};

 /* ---------- pictures ---------- */
 const smooth=(c,on)=>{c.imageSmoothingEnabled=!!on;if(on)c.imageSmoothingQuality='high';};
 g.piece=function(c,k,col){const p=PC[k],im=pic(D+k+'.png');if(!im)return;const n=k==='robe'||k==='belt'||k==='fan'?Math.max(0,COL.indexOf(col)):0;c.drawImage(im,n*p.w,0,p.w,p.h,-p.cx,0,p.w,p.h);};
 /* one worn piece, in the figure's own pixels. pop: it has just been put on; fit: -2..2, too small or too big */
 g.on=function(c,F,o,talk){if(o.t<0)return;const pop=1+0.16*Math.max(0,1-o.t/0.18),f=o.fit||0,wob=f?Math.sin(o.t*13)*0.05*Math.max(0.25,1-o.t):0,sx=F.sp/144;c.save();
  if(o.k==='robe'||o.k==='armour'){const y=F.chin-8,q=(((F.H||400)-26)-F.chin)/224,z=f>0?1.16+0.05*f:f<0?0.8+0.06*f:1;c.translate(F.cx,y);if(f>0)c.translate(5,8);c.scale(2*sx*(o.k==='armour'?1.02:1)*(f<0?z+0.05:z)*pop,2*q*z*pop);this.piece(c,o.k,o.col);}
  else if(o.k==='belt'){const q=(((F.H||400)-26)-F.chin)/224;c.translate(F.cx,F.chin-8+47*2*q);const z=2*sx*0.86*pop;c.scale(z,z);c.translate(0,-12);this.piece(c,'belt',o.col);}
  else if(o.k==='helmet'){const z=2*F.hw/172*(f>0?1.2+0.1*f:f<0?0.62+0.07*(f+1):1)*pop,drop=f>0?Math.min(1,o.t/0.35):0,y=f>0?F.brow+(F.hw*0.36)*drop*drop:f<0?F.brow*0.36:F.brow+1;c.translate(F.cx,y);c.rotate(f<0?-0.12+wob:f>0?0.05*drop+wob:0);c.scale(z,z);c.translate(0,-66);this.piece(c,'helmet');}
  else{c.translate(F.h[0]+4,F.h[1]+4);c.rotate(-0.24+Math.sin(o.t*2.2)*0.06);const z=1.9*sx*pop;c.scale(z,z);c.translate(0,-72);this.piece(c,'fan',o.col);}
  c.restore();};
 g.person=function(c,p,x,y,k,al){const him=p.f==='him',F=FIG[p.f],im=pic(him?D+'him.png':A+'figure-'+p.f+'.png'),H=F.H||400,z=k*400/H*(him?1.03:1),all=p.try?p.on.concat(p.try.w):p.on,hat=all.find(o=>o.k==='helmet'&&o.t>=0&&o.fit>=0),robe=all.some(o=>o.k==='robe'),w=p.walk||0,br=1+0.006*Math.sin(p.t*2.2),bow=p.bow&&p.out&&p.out.t<0?Math.sin((p.out.t+0.45)/0.45*Math.PI):0,sh=p.shake>0?Math.sin(p.t*30)*2.2*Math.min(1,p.shake):0;
  if(!im)return;c.save();c.globalAlpha=al==null?1:al;c.translate(Math.round(x+sh),y-(w?Math.abs(Math.sin(w*9))*5:0)-(p.k>0?Math.sin(p.k/0.25*Math.PI)*4:0));if(w)c.rotate(Math.sin(w*9)*0.035);c.scale(z,z*br*(1-0.09*bow));c.translate(-F.cx,-H+4);smooth(c,true);
  const iw=him?im.naturalWidth/2:im.naturalWidth,sx0=him&&this.sp&&this.sp.id==='bf'&&!this.sp.over&&Math.sin(p.t*16)>0?iw:0,cut=hat?Math.max(0,Math.round(F.brow-12)):0;
  c.drawImage(im,sx0,cut,iw,H-cut,0,cut,iw,H-cut);
  const ORD={robe:0,armour:1,belt:2,fan:3,helmet:4};all.slice().sort((a,b)=>ORD[a.k]-ORD[b.k]).forEach(o=>{this.on(c,F,o);if(o.k==='fan'&&o.t>=0){const [hx,hy]=F.h;c.save();c.beginPath();c.rect(hx-22,hy-16,44,38);c.clip();c.drawImage(im,sx0,0,iw,H,0,0,iw,H);c.restore();}});
  smooth(c,false);c.restore();};
 g.world=function(c,t){const v=this.rt.vw,hz=this.hz,wall=pic(D+'wall.png'),fl=pic(D+'floor.png'),l=v.l,W=640;c.imageSmoothingEnabled=false;
  if(this._bg&&this._bk===v.W+'|'+v.H+'|'+v.S+'|'+(wall?1:0)+(fl?1:0)){c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(this._bg,0,0);c.restore();}
  else{this._bk=v.W+'|'+v.H+'|'+v.S+'|'+(wall?1:0)+(fl?1:0);const cv=this._bg=document.createElement('canvas');cv.width=Math.ceil(v.W*v.S);cv.height=Math.ceil(v.H*v.S);const q=cv.getContext('2d');q.imageSmoothingEnabled=false;q.setTransform(v.S,0,0,v.S,l*v.S,0);R(q,-l-2,0,v.W+4,v.H+2,'#c9ae82');
   const put=(im,x,y,f)=>{q.save();q.translate(f?x+W:x,y);if(f)q.scale(-1,1);q.drawImage(im,0,0);q.restore();};for(const x of [0].concat(l>0?[-W]:[],v.r>0?[W]:[])){if(wall)put(wall,x,hz-430,x!==0);if(fl)put(fl,x,hz,x!==0);}
   c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(cv,0,0);c.restore();}};
 g.doorPic=function(c,t){const im=pic(D+'doors.png'),z=this.dz,ask=this.st==='door';this.doors.forEach((d,i)=>{if(im){smooth(c,true);c.drawImage(im,i*100,0,100,196,d.x,d.y,d.w,d.h);smooth(c,false);}
   const hot=ask&&!(this.badLine),h=this.hintT>0&&ask&&this.askee&&this.askee.role===d.r;if(hot||h){c.globalAlpha=h?0.7+0.3*Math.sin(t*9):0.45+0.35*Math.sin(t*5);c.strokeStyle=h?'#ffffff':GOLD;c.lineWidth=h?4:2.5;c.strokeRect(d.x+1,d.y+1,d.w-2,d.h-3);c.globalAlpha=1;c.lineWidth=1;}});};
 g.signs=function(c){const z=this.dz/0.53;this.doors.forEach((d,i)=>{const im=pic(A+'face-'+['him-soldier','lady','maid'][i]+'.png'),w=Math.round(44*z),h=Math.round(40*z),x=Math.round(d.x+d.w/2-w/2),y=Math.round(d.y-10*z);panel(c,x,y,w,h,['#cfe2f2','#f8dcd8','#dbe8cf'][i],{line:INK,foot:'#c9a56a'});if(im){smooth(c,true);c.drawImage(im,0,0,256,232,x+2.5,y+2.5,w-5,(w-5)*232/256);smooth(c,false);R(c,x+1.5,y+h-3.5,w-3,2,'#c9a56a');}});};
 /* the rail and what hangs on it */
 g.rail=function(c,t){const v=this.rt.vw,y=this.ry,x0=-v.l-4,w=v.W+8;R(c,x0,y-3,w,8,INK);R(c,x0,y-2,w,6,'#8c8f92');R(c,x0,y-1,w,2,'#e0e3e6');R(c,x0,y+3,w,1,'#4a4f5a');
  for(const i of this.rack){if(i.x<x0-60||i.x>v.W+60)continue;const b=this.ibox(i),sw=(i.sw||0)*Math.sin(t*9+i.x*0.02)+Math.sin(t*1.7+i.x*0.03)*0.015;
   /* the hook */c.strokeStyle=INK;c.lineWidth=3;c.beginPath();c.arc(i.x,y,5,Math.PI,Math.PI*2.4);c.stroke();c.strokeStyle='#cfd4de';c.lineWidth=1.4;c.beginPath();c.arc(i.x,y,5,Math.PI,Math.PI*2.4);c.stroke();c.lineWidth=1;
   if(i.gone||i.held||(this.hold&&this.hold.i===i)){continue;}
   if(i.fly){const k=i.fly.t,e=k*k*(3-2*k);this.hang(c,i,i.fly.x+(i.x-i.fly.x)*e,i.fly.y+(b.y-i.fly.y)*e,0);continue;}
   const hi=this.hintT>0&&this.wants(i)&&this.st==='dress',sel=this.sel===i;if(hi||sel){const rr=Math.max(b.w,b.h)/2+16,gr=c.createRadialGradient(i.x,b.y+b.h/2,8,i.x,b.y+b.h/2,rr);gr.addColorStop(0,'rgba(255,244,150,1)');gr.addColorStop(0.6,'rgba(255,214,70,0.8)');gr.addColorStop(1,'rgba(255,200,60,0)');c.globalAlpha=0.7+0.3*Math.sin(t*8);c.fillStyle=gr;c.beginPath();c.arc(i.x,b.y+b.h/2,rr,0,7);c.fill();c.globalAlpha=1;}
   this.hang(c,i,i.x,b.y,sw);}};
 g.hang=function(c,i,x,y,rot,zz){const z=zz||this.scale(i),p=PC[i.k];c.save();c.translate(x,y);c.rotate(rot);smooth(c,true);
  if(i.k==='robe'){/* the wooden hanger */c.strokeStyle='#3a2214';c.lineWidth=4;c.beginPath();c.moveTo(-20*z,8*z);c.lineTo(0,-2);c.lineTo(20*z,8*z);c.stroke();c.strokeStyle='#c4935f';c.lineWidth=2;c.stroke();c.lineWidth=1;c.scale(z,z);this.piece(c,'robe',i.col);}
  else if(i.k==='belt'){/* a bar with two clips */c.scale(z,z);for(const [q,l] of [['#3a2214',4.5],['#c4935f',2]]){c.strokeStyle=q;c.lineWidth=l;c.beginPath();c.moveTo(0,-3);c.lineTo(0,4);c.moveTo(-27,4);c.lineTo(27,4);c.stroke();}c.lineWidth=1;c.translate(0,7);this.piece(c,'belt',i.col);for(const q of [-24,19]){R(c,q,-5,5,9,INK);R(c,q+1,-4,3,7,'#e0e3e6');}}
  else{c.scale(z,z);this.piece(c,i.k,i.col);}
  smooth(c,false);c.restore();};
 g.countPic=function(c,x,y){const im=pic(D+'robe.png');if(!im)return;smooth(c,true);c.drawImage(im,116,0,116,122,x-1,y+2,20,21);smooth(c,false);};
 /* what Mrs Poon says: beside her on a phone, over her head on a tall screen, where the person on the carpet stands closer */
 g.says=function(c,o){const rt=this.rt,px=this.px,ph=this.ph,py=this.ft-ph;if(!this.big)return S.beside(c,rt,Object.assign({x:px+ph*0.21,y:py+ph*0.18},o));
  const ls=o.shown?o.lines:[],hasF=o.p!=null,any=ls.some(l=>l.done!=null),w=o.shown?Math.max(...ls.map(l=>textW(c,l.s,14)))+34+(hasF?20:0)+(any?14:0):hasF?52:30,h=o.shown?10+ls.length*17:27,x=6,y=Math.round(py-h-9),tx=px+4;rt.bubbles[o.shown?'text':'listen']=(rt.bubbles[o.shown?'text':'listen']|0)+1;
  panel(c,x,y,w,h,'#ffffff');for(let i=0;i<5;i++){R(c,tx-6+i,y+h-1.5+i,12-2*i,1.2,INK);if(i<4)R(c,tx-4.6+i,y+h-2+i,9.2-2*i,1.2,'#fff');}if(hasF)P.face(c,x+8+P.faceX(o.p,rt.t),y+6,o.p,15/13);P.speaker(c,x+w-17,y+8,rt.speaking>0,rt.t);
  ls.forEach((l,i)=>{const lx=x+8+(hasF?20:0),yy=y+13+i*17;text(c,l.s,lx,yy,14,l.done?'#8f8375':INK);if(l.done)P.tick(c,lx+2+textW(c,l.s,14),yy-5,1.4,'#2f9e68');});};
 g.draw=function(c,t){const v=this.rt.vw,rt=this.rt,K=this.K,F=this.ft,k=K/0.45;this.world(c,t);
  const two=this.men.length>1,mir=pic(D+'mirror.png'),mz=0.62*k;
  this.doorPic(c,t);
  /* who goes out: into the doorway, smaller and smaller, and gone behind the curtain */
  for(const p of this.gone){const q=Math.max(0,p.out.t)/0.95,e=q*q*(3-2*q),d=p.out.d,x=p.out.x+(d.x+d.w*0.58-p.out.x)*e,y=F+(this.hz+4-F)*e;if(q>0){p.walk=q*2+0.01;c.save();if(q>0.62){c.beginPath();c.rect(d.x+4*this.dz,d.y+8*this.dz,d.w-8*this.dz,d.h);c.clip();}this.person(c,p,x,y,K*(1-0.42*e),q>0.85?1-(q-0.85)/0.15:1);c.restore();}}
  this.signs(c);
  if(mir){smooth(c,true);c.drawImage(mir,82*k-10,this.hz+10-176*mz,74*mz,176*mz);smooth(c,false);}
  this.rail(c,t);const cp=pic(D+'carpet.png');if(cp){smooth(c,true);c.drawImage(cp,this.mx-(two?50*k:0)-200*k,this.hz+18*k,400*k,F+13-this.hz-18*k);smooth(c,false);}
  /* the line: it grows */
  const lx=this.mx-(two?0:84*k);this.line.forEach((f,i)=>{const x=lx-i*39*k;if(x<120*k)return;const j=this.line.length-1-i,q=this.lineP=this.lineP||{};const o=q[f]=q[f]||{f,on:[],t:i*1.7,x:x-60};if(Math.abs(o.x-x)>0.5){o.x+=Math.max(-2.2,Math.min(2.2,x-o.x));o.walk=(o.walk||0)+0.016;}else o.walk=0;o.t+=0.016;S.blob(c,o.x,this.hz+15,17*k,0.25);this.person(c,o,o.x,this.hz+16-(i%2)*3,K*0.66);});
  const tab=pic(D+'table.png');if(tab){const z=this.big?1.08:0.98*k,ty=F+7-104*z;smooth(c,true);S.blob(c,this.tx+88*z,F+5,80*z,0.25);c.drawImage(tab,this.tx,ty,176*z,104*z);smooth(c,false);}
  for(const p of this.men){S.blob(c,p.x,F-1,44*k,0.3);if(this.near===p){c.save();c.translate(p.x,F-200*K);c.scale(1,1.7);const gr=c.createRadialGradient(0,0,20*k,0,0,74*k);gr.addColorStop(0,'rgba(255,246,176,0.95)');gr.addColorStop(0.55,'rgba(255,236,140,0.6)');gr.addColorStop(1,'rgba(255,230,120,0)');c.fillStyle=gr;c.globalAlpha=0.85+0.15*Math.sin(t*10);c.beginPath();c.arc(0,0,74*k,0,7);c.fill();c.restore();}this.person(c,p,p.x,F,K);
   if(p.try&&p.try.t<1.5){const q=Math.floor(p.t*3)%2;for(const s of [-1,1]){const a=p.x+s*(46+q*3)*k,b=F-(330+q*8)*K;step(c,a-3,b,6,9,INK);R(c,a-2,b+1,4,7,'#8fd3f5');R(c,a-1,b+2,1.5,3,'#fff');}}
   if(this.st==='door'&&this.askee===p&&two){S.ring(c,p.x,F-420*K,5,t);}}
  for(const p of this.gone)if(p.out.t<=0){S.blob(c,p.x,F-1,44*k,0.3);this.person(c,p,p.x,F,K);}
  const sp=this.sp,tk=!!(sp&&sp.id==='poon'&&!sp.over),px=this.px,ph=this.ph,py=F-ph,pm=pic(D+'poon.png');S.blob(c,px,F-1,ph*0.17,0.28);if(pm){const up=tk?Math.abs(Math.sin(t*8))*1.6:0;c.save();c.translate(px,F+3-up);c.rotate(tk?Math.sin(t*5)*0.02:0);c.scale(ph/400,ph/400*(1+0.006*Math.sin(t*2)));smooth(c,true);c.drawImage(pm,-pm.naturalWidth/2,-400);smooth(c,false);c.restore();}
  /* what she asked for, each line ticked when it is on */
  if(this.badLine)this.says(c,{lines:this.badLine.s.map(s=>({s})),shown:true,p:S.left(rt)});
  else if(this.st==='dress'&&this.cur){const n=this.men[0]&&this.men[0].need;this.says(c,{shown:rt.written(),p:S.left(rt),lines:this.lines.map(l=>({s:l[0],done:l[1]==null?null:typeof l[1]==='number'?!!(n&&n[l[1]]&&n[l[1]].ok):l[1].need.every(q=>q.ok)}))});}
  else if(this.st==='door')this.says(c,{shown:rt.written(),p:S.left(rt),lines:this.doorSay.map(s=>({s}))});
  else if(sp&&sp.id==='poon'&&(!sp.over||this.st==='end'))this.says(c,{shown:true,p:null,lines:this.st==='end'?[{s:"That's everybody."},{s:'You have good hands!'}]:[{s:sp.s}]});
  if(sp&&sp.id==='bf'&&!sp.over&&this.men[0])S.bubble(c,rt,{x:this.men[0].x,y:F-430*K,text:sp.s,shown:true,p:null,min:120,max:636});
  /* what she holds floats over her finger, and grows to its real size over a person */
  const h=this.hold;if(h){const i=h.i,z=this.scale(i)*(this.near?1.16:1.08),q=PC[i.k],hh=q.h*z;h.lift+=(1-h.lift)*0.25;c.globalAlpha=0.25;c.fillStyle='#2a1206';c.beginPath();c.ellipse(h.x+h.dx,h.y+6,20,6,0,0,7);c.fill();c.globalAlpha=1;this.hang(c,i,h.x+h.dx*(1-h.lift),h.y-S.holdY()*h.lift-hh*0.55,Math.max(-0.3,Math.min(0.3,(h.vx||0)*0.03)),z);}
  this.fin.draw(c);};
 /* every line this game can say, for the voice list (game/tools/minigame-lines.js) */
 g.allLines=function(){const o=[],a=s=>o.push(['poon',s]);SZ.forEach(s=>{a(first(s,'helmet'));a(first(s,'robe'));a(thats(s));a(one(s));a(forLady(s));a(forHim(s));COL.forEach(c=>a(both(s,c)));});COL.forEach(c=>{a(first(c,'robe'));a(and(c,'belt'));a(and(c,'fan'));a(thats(c));a(one(c));});KIND.forEach(k=>{a(thatK(k));a(oneK(k));});[HAS,GOOD,NOT,WRAP,YES].forEach(a);ROLE.forEach(r=>a(is(r)));o.push(['bf',HIMQ]);return o;};
 return g;
});
})();
