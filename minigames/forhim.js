/* EnglishTown mini-game: A Present for Him (May, Bianjing 1102: the temple market, with Jay the bird seller).
   She wrote down in her notebook what she found out about someone: "He likes fish. He can't sing. He doesn't like red." She walks along
   the big stalls in front of the temple gate, and every seller holds something up and asks: "A fishing rod! Does he like fish?" She looks
   in the notebook and answers with a tile: "Yes, he does." or "No, he doesn't." A "no" is the end of it, and she walks on; a "yes", and
   the seller asks one more thing. Only one present gets a yes to everything, and that is the one she takes home. A quick reader hears the
   first question and walks past a stall without stopping.
   The answers must fit the question too: does, doesn't, can or can't, never "Yes, he likes." A wrong yes is a wrong present: the line in
   the notebook that it breaks lights up and is read out (a heart, once for each person she shops for).
   Every notebook and every street is made anew (makePage): one present fits every line, two break exactly one line, and the others have
   nothing for them on the page. MiniGames.forhim.makePage(level, she, word) is what a check calls.
   Levels: 1 five stalls, four lines; 2 six stalls, five lines, the sellers are only heard in the second half; 3 seven stalls, six lines,
   which are read out once and then the notebook shuts (a tap on it, or the hint, opens it again and costs the coin).
   Pictures: scene-market, item-forhim-*, item-present-* (tools/draft/bianjing/scene_market.py, item_forhim.py), May's people.
   Needs minigames.js, parts.js and stage.js first. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,wood,INK,GOLD}=P;
const A='assets/may/',CH='assets/characters/',IT=n=>A+'item-forhim-'+n+'.png',ROOM=A+'scene-market.png',FIG=id=>CH+'figure-bj-'+id+'.png',FACE=id=>CH+'face-bj-'+id+'.png',WALK=id=>CH+'char-song-'+id+'-walk.png';
const clamp=(v,a,b)=>v<a?a:v>b?b:v;

/* ---------- what can stand in the notebook: [the word she learns, the verb, the rest of the sentence] ---------- */
const TOP={music:['music','like','music'],animal:['animal','like','animals'],fish:['fish','like','fish'],tea:['tea','like','tea'],beer:['beer','like','beer'],noodles:['noodles','like','noodles'],spicy:['spicy','like','spicy food'],
 quiet:['quiet','like','quiet mornings'],walk:['walk','like','long walks'],red:['red','like','red'],blue:['blue','like','blue'],painting:['painting','like','paintings'],flower:['flower','like','flowers'],
 sing:['sing','can','sing'],read:['read','can','read'],cook:['cook','can','cook'],paint:['paint','can','paint'],hat:['hat','need','a hat'],shoes:['shoes','need','shoes'],scarf:['scarf','need','a scarf']};
const line=(t,yes,she)=>{const [,v,o]=TOP[t],h=she?'She':'He';return h+' '+(v==='can'?(yes?'can ':"can't "):yes?v+'s ':"doesn't "+v+' ')+o+'.';};
const ask=(t,she)=>{const [,v,o]=TOP[t],h=she?'she':'he';return v==='can'?'Can '+h+' '+o+'?':'Does '+h+' '+v+' '+o+'?';};
const reply=(t,yes,she)=>{const h=she?'she':'he';return (yes?'Yes, ':'No, ')+h+' '+(TOP[t][1]==='can'?(yes?'can':"can't"):yes?'does':"doesn't")+'.';};
/* who sells it, what they call out, what they ask; sex: for whom it can be ('h' a man, 's' a woman) */
const SELL={g1:'bjm1',g2:'bjw1',g3:'bjw2',g4:'bjm3',g5:'bjm2',zhang:'ho',jay:'tam',fai:'fai'};
const PRES={hat:['g1','A straw hat!','hat','walk','hs'],drum:['g1','A big red drum!','music','red','hs'],pan:['g1','A pan for fish!','cook','fish','h'],
 flute:['g2','A flute!','music','blue','hs'],songbook:['g2','A song book!','sing','read','h'],comb:['g2','A red comb!','flower','red','s'],shoes:['g3','New shoes!','shoes','walk','h'],fan:['g3','A painted fan!','painting','flower','s'],
 book:['g4','Three books!','read','quiet','hs'],scarf:['g4','A warm blue scarf!','scarf','blue','hs'],brush:['zhang','A good brush!','paint','quiet','h'],painting:['zhang','A painting of a cat!','painting','animal','hs'],
 bird:['jay','A little bird!','animal','music','hs'],bell:['jay',"A dog's bell!",'animal','walk','hs'],rod:['g5','A fishing rod!','fish','quiet','hs'],beer:['g5','Beer, very cold!','beer','spicy','h'],
 tea:['fai','A tea bowl!','tea','quiet','hs'],pepper:['fai','Black pepper!','spicy','cook','h'],noodles:['fai','A blue noodle bowl!','noodles','blue','h']};
const PIC=id=>/^(tea|beer|noodles)$/.test(id)?A+'item-dish-'+id+'.png':A+'item-present-'+id+'.png';
/* the people she shops for: him first, always */
const FOR=[['him','A present for him!',0],['sun','A present for Madam Sun!',1],['ben','A present for Ben!',0],['mei','A present for Mrs Mei!',1],['oldbo','A present for Old Bo!',0],['lily','A present for Lily!',1],['liu','A present for Grandpa Liu!',0]];
/* what the story says about him (plans/05-may/story.md, days 22 to 24): his page never says the opposite */
const HIM={tea:1,noodles:1,quiet:1,read:1,hat:1,beer:0,sing:0};
const THANKS='Thank you!',ROOF=['mat','blue','red','gold'],FRONT=['cloth','wood','mat','plum'];

/* one notebook page and its street. facts: {topic: 1 or 0}; stalls: [{id, ask:[topics on the page], fit}]; far ones first ask what is a no */
function makePage(lv,she,word,sure){sure=sure||{};const nS=[0,5,6,7][lv],nL=[0,4,5,6][lv],all=Object.keys(PRES).filter(id=>PRES[id][4].indexOf(she?'s':'h')>=0),tp=id=>[PRES[id][2],PRES[id][3]],by=id=>PRES[id][0];
 for(let tryN=0;tryN<1500;tryN++){const can=all.filter(id=>!tp(id).some(t=>sure[t]===0)),want=tryN<500&&word?can.filter(id=>tp(id).some(t=>TOP[t][0]===word)):can,T=pick(want.length?want:can),[a,b]=tp(T),F={};F[a]=F[b]=1;
  /* two that nearly fit: they share one line with the right one and break one other line */
  const near=shuffle(all.filter(id=>id!==T&&tp(id).filter(t=>t===a||t===b).length===1)),N=[],used={};used[by(T)]=1;
  for(const id of near){if(N.length>1)break;const o=tp(id).find(t=>t!==a&&t!==b);if(used[by(id)]||sure[o]===1)continue;N.push(id);used[by(id)]=1;F[o]=0;}if(N.length<2)continue;
  /* more lines: things this person does not like, need or do, and (from level 2) perhaps one more thing that is true and asked by nobody */
  const rest=shuffle(Object.keys(TOP).filter(t=>F[t]==null&&all.some(id=>tp(id).indexOf(t)>=0)));let free=lv>1&&Math.random()<0.6?rest.find(t=>sure[t]!==0)||null:null;const no=rest.filter(t=>t!==free&&sure[t]!==1);
  while(Object.keys(F).length<nL-(free?1:0)&&no.length)F[no.pop()]=0;if(free)F[free]=1;if(Object.keys(F).length!==nL)continue;
  const far=shuffle(all.filter(id=>id!==T&&N.indexOf(id)<0&&!used[by(id)]&&tp(id).some(t=>F[t]===0)&&!tp(id).some(t=>F[t]===1))),X=[];for(const id of far){if(X.length>=nS-3)break;if(used[by(id)])continue;used[by(id)]=1;X.push(id);}
  if(X.length<nS-3)continue;const st=shuffle([T].concat(N,X));if(st[0]===T||st.indexOf(T)===1&&Math.random()<0.6)continue;
  return {she,fit:T,near:N,facts:F,lines:shuffle(Object.keys(F)),stalls:st.map(id=>{let q=tp(id).filter(t=>F[t]!=null);if(id===T||q.length<2)q=shuffle(q);else if(Math.random()<0.75)q.sort((x,y)=>F[y]-F[x]);else q=shuffle(q);return {id,ask:q,fit:id===T};})};}
 return null;}
MiniGames.forhim={makePage,TOP,PRES,HIM};

MiniGames.titles.forhim='A Present for Him';
MiniGames.register('forhim',function(){
 const g={view:{minH:288},voice:'tam',rulebook:true,controls:'tap',clock:[0,44,42,42],cfg:{warm:1,rush:0},minWords:6,maxWords:10,title:'A PRESENT FOR HIM',capX:404,
  card:{host:'Jay',face:FACE('jay'),goal:'Read your notebook. Find the one good present.'}};
 g.makeWords=function(list,ctx,opts){this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));const W={};for(const t in TOP)W[TOP[t][0]]=t;
  const ws=S.take(list,ctx,{n:9,month:5,only:w=>!!W[w.id]});ws.forEach(w=>{const t=W[w.id],id=Object.keys(PRES).find(p=>PRES[p][2]===t||PRES[p][3]===t);if(w.pic!==true&&id)w.draw=(c,x,y,s)=>S.cover(c,PIC(id),x-s,y+s*0.5,14*s,11.6*s);});return ws;};
 g.init=function(rt){this.rt=rt;this.fin=new S.Finger(this);this.ph='gap';this.w=0.4;this.st=[];this.cam=0;this.at=0;this.n=0;this.page=null;this.tiles=[];this.who=null;this.open=0;this.lit=null;this.act=0;this.drag=null;this.fly=null;this.face=0;
  this.people=[['w1',60,18,1],['m2',330,-22,0],['monk',610,15,2],['m3',880,-17,1],['w3',1100,20,0],['kid',430,34,2]].map(q=>({id:q[0],x:q[1],v:q[2],y:q[3]}));
  S.preload([ROOM,IT('pole'),IT('book'),IT('cover')].concat(ROOF.map(k=>IT('roof-'+k)),FRONT.map(k=>IT('counter-'+k)),Object.keys(PRES).map(PIC),Object.keys(SELL).map(FIG),FOR.map(q=>FACE(q[0])),this.people.map(q=>WALK(q.id))));this.order=[FOR[0]].concat(shuffle(FOR.slice(1)));this.onView(rt.vw);};
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),ex=this.ex=clamp(fl-288,0,220);this.top=v.top||0;this.z=fl>=430?1.5:1;this.sp=222*this.z;this.T=Math.round(172+ex*0.68);this.k=this.z>1?0.64:0.44+ex*0.0014;this.fs=this.z>1?17:14;this.lh=this.z>1?21:15.5;};
 g.X=function(i){return Math.round(320+(i-this.cam)*this.sp);};
 g.live=function(){const t=this.rt.turn;return !!t&&!t.done&&!this.rt.noMore&&this.ph==='shop';};
 g.here=function(){return this.live()&&Math.abs(this.cam-this.at)<0.02?this.st[this.at]:null;};

 /* ---------- one person to shop for ---------- */
 g.newTrip=function(t){const rt=this.rt,lv=this.level,who=t.demo?FOR[0]:this.order[this.n++%this.order.length],pg=makePage(t.demo?1:lv,!!who[2],t.word.id,who[0]==='him'?HIM:null);if(!pg){rt.endTurn();this.ph='gap';this.w=0.1;return;}
  this.who=who;this.page=pg;this.st=pg.stalls.map((s,i)=>Object.assign(s,{k:0,seen:0,out:false,hop:0,shake:0,by:PRES[s.id][0],roof:ROOF[(i+this.n)%4],front:FRONT[(i*3+this.n)%4],ans:[]}));if(t.demo){const T=this.st.find(s=>s.fit),o=this.st.filter(s=>!s.fit&&s.ask.length&&!pg.facts[s.ask[0]]);this.st=[o[0]||this.st.find(s=>!s.fit),T].concat(this.st.filter(s=>s!==T&&s!==o[0])).slice(0,5);}
  this.cam=-1.5;this.at=0;this.tiles=[];this.lit=null;this.fly=null;this.open=1;this.slide=1;this.ph='in';this.w=0.8;this.ri=-1;this.act=0;this.peek=0;this.arrived=false;this.nextQ=0;this.nudge=0;rt.caption(who[1].replace(/^A present for /,'For ').replace('!',''),2.4);S.speak(rt,[['nar',who[1]]]);};
 g.shut=function(){return this.level===3&&!(this.rt.turn&&(this.rt.turn.demo||this.rt.turn.hint&&this.peek>0))&&this.ph==='shop'&&!(this.peek>0);};
 /* the seller calls: the thing, and the first question; later the next one */
 g.call=function(again){const rt=this.rt,s=this.st[this.at];if(!s||s.out)return;const t=s.ask[s.k],she=this.page.she;s.seen=1;s.hop=0.3;this.mkTiles(s,t);s.say=(s.k&&!again?'':PRES[s.id][1]+' ')+ask(t,she);S.speak(rt,(s.k&&!again?[]:[[SELL[s.by],PRES[s.id][1]]]).concat([[SELL[s.by],ask(t,she)]]),rt.dir.slow);};
 g.mkTiles=function(s,t){const she=this.page.she,yes=!!this.page.facts[t],can=TOP[t][1]==='can',h=she?'she':'he',v=TOP[t][1],lv=this.rt.turn.demo?1:this.level;
  /* the slips a Mandarin speaker makes, or a good short answer to another question */
  const slips=can?[(yes?'Yes, ':'No, ')+h+(yes?' does.':" doesn't."),yes?'Yes, '+h+' cans.':'No, '+h+' not can.','Yes, '+h+' is.',(yes?'Yes, ':'No, ')+h+(yes?' do.':" don't.")]:[yes?'Yes, '+h+' '+v+'s.':'No, '+h+' not '+v+'.',(yes?'Yes, ':'No, ')+h+(yes?' do.':" don't."),(yes?'Yes, ':'No, ')+h+(yes?' is.':" isn't."),(yes?'Yes, ':'No, ')+h+(yes?' can.':" can't.")];
  const bad=lv===1?slips.slice(0,2):shuffle(slips).slice(0,2);this.tiles=shuffle([{s:reply(t,yes,she),ok:1},{s:reply(t,!yes,she),flip:1}].concat(bad.map(q=>({s:q}))));};
 g.onHear=function(){if(this.here()&&!this.here().out)this.call(true);};
 g.onHint=function(){const rt=this.rt;if(!this.live())return;const had=rt.turn.hint;rt.turn.hint=true;if(!had){Sound.pop();if(!rt.turn.demo)rt.ctx.hints=(rt.ctx.hints|0)+1;}this.peek=6;const s=this.st[this.at];if(s&&!s.out)this.lit={t:s.ask[s.k],w:5};this.glow=5;};

 /* ---------- walking ---------- */
 g.go=function(d){const n=clamp(this.at+d,0,this.st.length-1);if(n===this.at)return;this.at=n;this.tiles=[];Sound.tone(300,0.05,'triangle',0.05,220);this.rt._talk=(this.rt._talk|0)+1;this.rt.talkT=0;this.arrived=false;this.idle=0;};

 /* ---------- her answer ---------- */
 g.say=function(i){const rt=this.rt,s=this.here(),q=this.tiles[i];if(!s||!q||s.out||rt.lockT>0||q.dead)return;const t=s.ask[s.k],she=this.page.she,yes=!!this.page.facts[t],y=this.T-24,x=this.X(this.at)+48*this.z,v=TOP[t][1],w=TOP[t][0];this.idle=0;
  if(!q.ok){rt.fxWrong(x,y);if(!rt.turn.missed)rt.markMiss();q.dead=1;q.shake=0.5;if(q.flip){rt.test(w,false);this.lit={t,w:3.2,bad:1};this.peek=Math.max(this.peek,3.2);s.shake=0.6;if(!yes){this.fly={s,t:0,back:1};}S.speak(rt,[['nar',line(t,yes,she)]]);}
   else{rt.test(v==='can'?(yes?'can':'cant'):yes?'does':'not',false);this.tiles.forEach(k=>{if(k.ok)k.glow=3;});S.speak(rt,[['nar',reply(t,yes,she)]]);}return;}
  if(!rt.turn.missed){rt.test(w,true);rt.test(v==='can'?(yes?'can':'cant'):yes?'does':'not',true);if(v==='need'||v==='like')rt.test(v,true);}
  s.ans.push(yes);this.lit={t,w:1.1};q.good=1;
  if(!yes){s.out=true;s.sad=1;this.tiles=[];Sound.place();S.speak(rt,[['nar',q.s]]);this.nudge=0.6;return;}
  s.k++;s.hop=0.3;if(s.k<s.ask.length){Sound.right(1);rt.parts.push(new P.FX.Mark(x,y,true));S.speak(rt,[['nar',q.s]]);this.tiles=[];this.nextQ=0.35;return;}
  /* yes to everything: this is the one */
  this.tiles=[];rt.fxRight(x,y);rt.endTurn();this.ph='bought';this.w=1.5;this.fly={s,t:0};s.say=THANKS;s.gone=1;S.speak(rt,[['nar',q.s],[SELL[s.by],THANKS]]);};
 g.onTimeUp=function(turn){const rt=this.rt,i=this.st.findIndex(s=>s.fit);this.tiles=[];this.drag=null;this.at=i;this.peek=9;this.lit={t:this.st[i].ask[0],t2:this.st[i].ask[1],w:3};rt.endTurn(turn);this.ph='late';this.w=2.6;this.st[i].say=PRES[this.st[i].id][1];S.speak(rt,[['nar',line(this.st[i].ask[0],1,this.page.she)],['nar',line(this.st[i].ask[1],1,this.page.she)]]);};

 /* ---------- her hand: a tile, an arrow, a stall, or a swipe along the street ---------- */
 g.tileBox=function(i){const h=this.z>1?46:Math.min(42,33+this.ex*0.1),x0=330,w=128,y0=this.fl-6-2*h-7;return {x:x0+(i%2)*(w+7),y:y0+(i>>1)*(h+7),w,h};};
 g.arrow=function(d){const b=this.tileBox(0),h=this.tileBox(2).y+b.h-b.y;return {x:d<0?286:597,y:b.y,w:38,h};};
 g.bookH=function(){return this.page?14+Object.keys(this.page.facts).length*this.lh:0;};
 g.targets=function(){if(!this.live())return [];const o=[];if(this.here())this.tiles.forEach((q,i)=>{if(!q.dead)o.push(Object.assign({id:'t'+i},this.tileBox(i)));});if(this.at<this.st.length-1)o.push(Object.assign({id:'r'},this.arrow(1)));if(this.at>0)o.push(Object.assign({id:'l'},this.arrow(-1)));if(this.shut())o.push({id:'b',x:4,y:this.fl-60,w:270,h:58});return o;};
 g.pick=function(id){if(id==='l')this.go(-1);else if(id==='r')this.go(1);else if(id==='b')this.onHint();else this.say(+id.slice(1));};
 g.onDown=function(x,y){if(!this.live())return false;const t=this.targets().find(b=>x>=b.x-3&&x<=b.x+b.w+3&&y>=b.y-3&&y<=b.y+b.h+3);if(t){this.pick(t.id);return true;}if(y<this.fl-this.bookH()-4&&y>40){this.drag={x,x0:x,c:this.cam};return true;}return false;};
 g.onMove=function(x){if(this.drag)this.drag.x=x;};
 g.onUp=function(x,y,cancel){const d=this.drag;this.drag=null;if(!d||cancel||!this.live())return;const dx=x-d.x0;if(Math.abs(dx)>26)this.go(dx<0?Math.max(1,Math.round(-dx/this.sp)):Math.min(-1,-Math.round(dx/this.sp)));else{const i=Math.round((x-320)/this.sp);if(i)this.go(i);else if(this.here()&&!this.here().out)this.call(true);}};

 g.update=function(dt){const rt=this.rt,sp=Math.max(0.8,rt.speed());
  for(const p of this.people){p.x+=p.v*dt*sp;if(p.v>0&&p.x>1320)p.x=-40;if(p.v<0&&p.x<-40)p.x=1320;}
  for(const s of this.st){if(s.hop>0)s.hop-=dt;if(s.shake>0)s.shake-=dt;}for(const q of this.tiles){if(q.shake>0)q.shake-=dt;if(q.glow>0)q.glow-=dt;}
  if(this.peek>0&&!(this.lit&&this.lit.bad&&rt.talkT>0))this.peek-=dt;if(this.glow>0)this.glow-=dt;if(this.lit&&(this.lit.w-=dt)<=0)this.lit=null;if(this.nudge>0)this.nudge-=dt;if(this.face>0)this.face-=dt;if(this.slide>0)this.slide=Math.max(0,this.slide-dt*3);
  if(this.fly){this.fly.t+=dt*(this.fly.back?1.9:1.3);if(this.fly.t>=1){if(!this.fly.back){this.face=1.2;rt.fxHearts(34,this.fl-this.bookH());}this.fly=null;}}
  const d=this.drag,goal=d?this.cam:this.at;if(d){const c=clamp(d.c-(d.x-d.x0)/this.sp,-0.3,this.st.length-0.7);this.cam=c;}else{const m=goal-this.cam,v=Math.min(Math.abs(m),dt*(1.5+Math.abs(m)*3.2)*sp);this.cam+=Math.sign(m)*v;}
  if(this.ph==='gap'){this.w-=dt;if(this.w<=0){const t=rt.nextTurn();if(t)this.newTrip(t);else this.ph='end';}}
  else if(this.ph==='in'){this.w-=dt;if(this.w<=0&&!(rt.talkT>0)){if(this.level===3&&!rt.turn.demo){this.ph='read';this.ri=-1;this.w=0;}else this.ph='shop';}}
  else if(this.ph==='read'){this.w-=dt;if(this.w<=0&&!(rt.talkT>0)){this.ri++;const t=this.page.lines[this.ri];if(!t){this.ph='shop';Sound.tone(240,0.09,'triangle',0.09,150);}else{this.w=1.15;this.lit={t,w:9};S.speak(rt,[['nar',line(t,!!this.page.facts[t],this.page.she)]]);}}}
  else if(this.ph==='shop'){const s=this.here();if(s&&!this.arrived){this.arrived=true;this.cam=this.at;if(!s.out)this.call();}if(!s)this.arrived=false;
   if(s&&this.nextQ>0&&!(rt.talkT>0)){this.nextQ-=dt;if(this.nextQ<=0)this.call();}
   if(s&&!s.out&&!(rt.talkT>0)){this.idle=(this.idle||0)+dt;if(this.level===1&&(rt.turn.demo||rt.turn.phase==='warm'&&this.idle>0.4||this.idle>7)&&!this.lit&&s.ask[s.k])this.lit={t:s.ask[s.k],w:1.5};if(this.idle>3.2){this.idle=1;s.hop=0.3;}}}
  else if(this.ph==='bought'||this.ph==='late'){if(!(rt.talkT>0)){this.w-=dt;if(this.w<=0){this.ph='out';this.w=0.35;}}}
  else if(this.ph==='out'){this.w-=dt;this.slide=Math.min(1,1-this.w/0.35);if(this.w<=0){this.ph='gap';this.w=0.05;}}
  this.auto(dt);this.fin.step(dt);};
 /* the example and the checks: she walks along, passes most stalls whose first question is a no, and answers the others */
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.talkT>0||rt.lockT>0||this.nextQ>0)return;const s=this.here();if(!s)return;
  this.act+=dt;if(this.act<(rt.turn.demo?0.9:0.45))return;this.act=0;const T=this.st.findIndex(q=>q.fit);let id;
  if(s.out||(!rt.turn.demo&&!s.fit&&this.page.facts[s.ask[0]]===0&&s.k===0&&(s.pass=s.pass==null?Math.random()<0.5:s.pass)))id=T>this.at?'r':'l';
  else{let i=this.tiles.findIndex(q=>q.ok);if(rt.auto&&rt.err&&!rt.turn.demo&&Math.random()<rt.err){const o=this.tiles.map((q,k)=>k).filter(k=>!this.tiles[k].ok&&!this.tiles[k].dead);if(o.length)i=pick(o);}if(i<0)return;id='t'+i;}
  const b=id[0]==='t'?this.tileBox(+id.slice(1)):this.arrow(id==='r'?1:-1),x=b.x+b.w/2,y=b.y+b.h/2;if(!f.x0){f.x=x-40;f.y=y+30;f.x0=1;}f.go([[x,y,0.12]],null,rt.turn.demo?330:520);};

 /* ---------- the picture ---------- */
 g.countPic=(c,x,y)=>{R(c,x+1,y+6,18,13,INK);R(c,x+2,y+7,16,11,'#cf4436');R(c,x+8,y+7,4,11,'#ffc93c');R(c,x+2,y+11,16,3,'#ffc93c');R(c,x+4,y+2,5,5,INK);R(c,x+11,y+2,5,5,INK);R(c,x+5,y+3,3,3,'#ffc93c');R(c,x+12,y+3,3,3,'#ffc93c');};
 g.img=function(c,src,x,y,z,sh){const im=pic(src);if(!im)return null;c.imageSmoothingEnabled=false;c.drawImage(im,0,0,im.naturalWidth,sh||im.naturalHeight,Math.round(x),Math.round(y),im.naturalWidth*z,(sh||im.naturalHeight)*z);return im;};
 g.stall=function(c,s,i,t){const rt=this.rt,z=this.z,T=this.T,k=this.k,x=this.X(i),y0=40+this.top*0.6,roofB=y0+50*z,here=i===this.at;if(x<-this.sp-120||x>640+this.sp+120)return;
  for(const q of [-96,84])this.img(c,IT('pole'),x+q*z,y0+14*z,z,Math.ceil((T-y0-12*z)/z));
  /* the same thing hangs in a row under the roof */
  const im=pic(PIC(s.id)),w=im?im.naturalWidth:76,h=im?im.naturalHeight:64,sm=0.48*z;if(im&&T-roofB>74){c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';for(const q of [-72,34,74]){const a=Math.sin(t*1.6+q+i)*1.2;R(c,x+q*z-0.5+a*0.4,roofB-6*z,1,10*z,'#5e3520');c.drawImage(im,Math.round(x+q*z-w*sm/2+a),Math.round(roofB+2*z),w*sm,h*sm);}c.imageSmoothingEnabled=false;}
  /* the seller */
  const f=pic(FIG(s.by));if(f){const talk=here&&rt.speaking>0&&!s.out,sx=x-22*z+(s.shake>0?Math.sin(s.shake*40)*3:0),top=Math.max(roofB-9*z,T-212*k*(this.ex>60?1.12:1)),hy=L.hopY(s.hop)*1.5+(talk?Math.abs(Math.sin(t*9))*1.6:Math.sin(t*2+i*2)*0.8+0.8),cut=Math.min(400,(T+4-top+hy)/k);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(f,0,0,f.naturalWidth,cut,Math.round(sx-f.naturalWidth*k/2),top-hy+(s.out?3:0),f.naturalWidth*k,cut*k);c.imageSmoothingEnabled=false;
   if(s.out)P.face(c,Math.round(sx+f.naturalWidth*k*0.33),Math.round(top+8),0.1,1.3);}
  const cn=pic(IT('counter-'+s.front));if(cn)this.img(c,IT('counter-'+s.front),x-108*z,T,z);
  this.img(c,IT('roof-'+s.roof),x-105*z,y0,z);
  if(im&&!(s.gone||this.fly&&this.fly.s===s)){const up=here&&this.live()&&!s.out?Math.abs(Math.sin(t*3.2))*2.5:0,bx=x+50*z,by=T+13*z;c.globalAlpha=0.3;c.fillStyle='#2a1206';c.beginPath();c.ellipse(bx+3,by-2*z,32*z,5*z,0,0,7);c.fill();c.globalAlpha=1;c.drawImage(im,Math.round(bx-w*z/2),Math.round(by-h*z-up),w*z,h*z);}
  /* what the notebook has said to this stall so far */
  s.ans.forEach((ok,j)=>{const bx=x+(66+j*19-9*s.ans.length)*z-8,by=T+8*z;step(c,bx,by,17,17,INK);step(c,bx+1,by+1,15,15,ok?'#2f9e68':'#cf4436');if(ok)P.tick(c,bx+5,by+6,1.2);else for(let q=0;q<5;q++){R(c,bx+4.5+q*1.7,by+4.5+q*1.7,2.2,2.2,'#fff');R(c,bx+11.3-q*1.7,by+4.5+q*1.7,2.2,2.2,'#fff');}});};
 g.back=function(c,t){const v=this.rt.vw,im=pic(ROOM),n=Math.max(2,this.st.length),W=640+v.l+v.r,free=Math.max(0,1280-W),pf=Math.min(0.42*this.sp,free/(n+0.6)),x0=-v.l-Math.max(0,Math.min(free,(this.cam+0.8)*pf));this.bx=x0;if(!im){R(c,-v.l,0,W,v.H,'#d8c49a');return;}
  c.imageSmoothingEnabled=false;const s=c.getTransform().a||2,X=Math.round(x0*s)/s;c.drawImage(im,X,0);for(let y=480,k=1;y<v.H;y+=220,k++){/* a tablet held upright: only the paving goes on, there and back */c.save();if(k%2){c.translate(X,y+220);c.scale(1,-1);}else c.translate(X,y);c.drawImage(im,0,260,im.naturalWidth,220,0,0,im.naturalWidth,220);c.restore();}
  for(const p of this.people){const q=pic(WALK(p.id));if(!q)continue;const x=X+p.x,y=198+p.y*4;if(x<-v.l-30||x>670+v.r)continue;P.shadow&&P.shadow(c,x,y-2,11);c.drawImage(q,Math.floor(p.x/9+1200)%4*48,(p.v>0?2:1)*64,48,64,Math.round(x-24),y-64,48,64);}
  c.globalAlpha=0.17;R(c,-v.l,0,W,v.H,'#fff2d0');c.globalAlpha=1;};
 /* a stick of incense that burns down: the time she has */
 g.stick=function(c,t){const k=S.left(this.rt);if(k==null)return;const y=5+this.top,x=210,w=104;wood(c,x,y,w,28);const L_=(w-30)*k,low=k<0.25;R(c,x+10,y+12,w-22,3,'#4a2814');R(c,x+10,y+11,L_,5,INK);R(c,x+10,y+12,L_,3,low&&Math.sin(t*12)>0?'#ff8a75':'#d9a15c');R(c,x+10+L_,y+10.5,4,6,'#ff7a3c');R(c,x+11+L_,y+11.5,2,3,'#ffe08a');for(let i=0;i<4;i++){const q=(t*0.8+i/4)%1;c.globalAlpha=(1-q)*0.7;R(c,x+11+L_+Math.sin(t*3+i*2)*2,y+9-q*9,2.5,2,'#fff4dc');}c.globalAlpha=1;};
 g.book=function(c,t){const rt=this.rt,pg=this.page;if(!pg)return;const h=this.bookH(),off=this.slide*(h+30),y=this.fl-h+off,x=4,shut=this.shut(),all=pg.lines.map(k=>line(k,!!pg.facts[k],pg.she));let fs=this.fs;while(fs>12.5&&Math.max(...all.map(s=>textW(c,s,fs)))>195)fs-=0.5;
  if(shut){this.img(c,IT('cover'),x,this.fl-62+off,1);text(c,'Notebook',x+154,this.fl-14+off,14,INK,'center');}
  else{this.img(c,IT('book'),x,y-6,1);if(this.fl-y>138)R(c,x+3,y+138,262,this.fl-y,'#f3e6cb');pg.lines.forEach((k,i)=>{const s=all[i],yy=y+12+i*this.lh,on=this.lit&&(this.lit.t===k||this.lit.t2===k),fade=this.level===3&&!(rt.turn&&rt.turn.demo)&&(this.ph==='read'&&i>this.ri||this.ph==='in');
    if(on){const bad=this.lit.bad;c.globalAlpha=bad?1:0.65+0.35*Math.sin(t*8);step(c,x+65,yy-this.lh/2-0.5,Math.min(207,textW(c,s,fs)+10),this.lh,bad?'#f7b0a0':'#ffd86a');c.globalAlpha=1;}
    if(!fade)text(c,s,x+70,yy,fs,INK);R(c,x+68,yy+this.lh/2-0.5,196,0.6,'#d8c49a');});}
  const fy=shut?this.fl-60+off:y+4,fc=pic(FACE(this.who[0])),hp=this.face>0?Math.abs(Math.sin(this.face*10))*4:0,fw=50;if(fc){step(c,x+6,fy+2-hp,fw,fw,INK);step(c,x+7,fy+3-hp,fw-2,fw-2,'#cfe0c6');c.save();c.beginPath();c.rect(x+8,fy+4-hp,fw-4,fw-4);c.clip();S.cover(c,fc,x+5,fy+3-hp,fw+2,fw+2);c.restore();}
};
 g.draw=function(c,t){const rt=this.rt,turn=rt.turn,v=rt.vw;this.back(c,t);const order=this.st.map((s,i)=>i).sort((a,b)=>Math.abs(b-this.cam)-Math.abs(a-this.cam));order.forEach(i=>this.stall(c,this.st[i],i,t));
  if(rt.state==='play'&&turn&&!turn.demo&&this.ph!=='gap')this.stick(c,t);
  this.book(c,t);
  const s=this.here()||((this.ph==='bought'||this.ph==='late')&&Math.abs(this.cam-this.at)<0.05?this.st[this.at]:null);
  if(this.live()){/* the tiles, and the two ways along the street */
   let f=this.fs;while(f>14&&this.tiles.some(q=>textW(c,q.s,f)>118))f-=0.5;
   if(s)this.tiles.forEach((q,i)=>{const b=this.tileBox(i),dx=q.shake>0?Math.sin(q.shake*44)*3:0,gl=q.glow>0;panel(c,b.x+dx,b.y,b.w,b.h,q.dead?'#e9c9bf':gl&&Math.sin(t*9)>0?'#c9f0d6':'#fff4dc',{foot:q.dead?'#cf9a8c':gl?'#6fbf8f':'#e2c48f',line:gl?'#1f7a4c':INK});text(c,q.s,b.x+b.w/2+dx,b.y+b.h/2-1,f,q.dead?'#a5665a':INK,'center');});
   const T=this.st.findIndex(q=>q.fit),push=s&&s.out;for(const d of [-1,1]){const b=this.arrow(d),on=d<0?this.at>0:this.at<this.st.length-1;if(!on)continue;const hot=this.glow>0?(d>0?T>this.at:T<this.at):push&&(d>0||this.at===this.st.length-1),up=hot?Math.sin(t*7)*2*d:0;panel(c,b.x+up,b.y,b.w,b.h,hot?GOLD:'#fff4dc',{foot:hot?'#d99a1c':'#e2c48f'});const mx=b.x+b.w/2+up,my=b.y+b.h/2-1;for(let i=0;i<9;i++)R(c,mx+(d>0?-6+i*1.5:6-i*1.5-1.6),my-9+i,1.7,18-2*i,INK);}}
  /* the seller's bubble */
  if(s&&s.say&&!s.out){const shown=rt.written(turn)||this.ph!=='shop';S.bubble(c,rt,{x:this.X(this.at)-22*this.z,y:Math.max(73+this.top,Math.round((40+this.top*0.6+50*this.z)-4)),text:s.say,shown,min:6,max:634});}
  /* the present on its way to the notebook (or back again, when the notebook says no) */
  if(this.fly){const q=this.fly,im=pic(PIC(q.s.id));if(im){const k=q.back?Math.sin(Math.min(1,q.t)*Math.PI)*0.55:Math.min(1,q.t),x0=this.X(this.st.indexOf(q.s))+50*this.z,y0=this.T-18*this.z,x1=60,y1=this.fl-40,x=x0+(x1-x0)*k,y=y0+(y1-y0)*k-Math.sin(k*Math.PI)*70,z=this.z*(1-0.35*k);c.imageSmoothingEnabled=false;c.drawImage(im,Math.round(x-im.naturalWidth*z/2),Math.round(y-im.naturalHeight*z/2),im.naturalWidth*z,im.naturalHeight*z);}}
  this.fin.draw(c);};
 /* every line this game can say, for the voice list (game/tools/minigame-lines.js) */
 g.allLines=function(){const o=new Map(),add=(v,s)=>o.set(v+'|'+s,[v,s]);for(const id in PRES){const [by,call,a,b,sex]=PRES[id],v=SELL[by];add(v,call);add(v,THANKS);for(const she of [false,true])if(sex.indexOf(she?'s':'h')>=0)for(const t of [a,b]){add(v,ask(t,she));for(const y of [true,false]){add('nar',line(t,y,she));add('nar',reply(t,y,she));}}}FOR.forEach(q=>add('nar',q[1]));return [...o.values()];};
 return g;
});
})();
