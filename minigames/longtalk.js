/* EnglishTown mini-game: The Long Talk (December, at every neighbour's door). The heart of the month: they have been away for
   eight months, and everyone wants to hear about it. Two people at a small table with one cup of tea between them.
   The neighbour asks an open question, out loud. She answers in her own words, typed or spoken (freetalk.js); there is nothing to
   pick. The neighbour says something to what she said first, and then asks the next thing, about a word she used when it fits.
   The cup is the meter: every good answer pours a little tea, and it fills twice as fast when she asks something back. The small
   question mark on the cup glows until she has asked something ("And you?" counts). While she waits the tea cools: the steam
   goes, then the neighbour helps and goes on (the clock; it nearly stops while she is writing or speaking).
   Help, the way a friend helps: too short: "Tell me more!"; no verb or something else: an easier question, and what she wrote is
   still there. A heart is lost only for three empty answers, for a second try with no sentence in it, and for cold tea.
   A slip is never a fault: the neighbour says it back right ("You went to China?"). Hint shows how an answer can begin.
   Levels: 1 the question is written; 2 written in the first half; 3 voice only.
   What each neighbour asks: longtalk-data.js (window.LONGTALK, keys are the places; ctx.place says where she is).
   LongTalk.visit(id, {turns: 3}) -> Promise of { turns, asked, right, quit } or null: the talk that ends a day's last visit, the
   same table with no hearts, no coins and no cards. LongTalk.has(id) -> true when that neighbour has something to ask.
   Needs minigames.js, parts.js, stage.js, freetalk.js and longtalk-data.js. Plain script, offline. */
(function(global){
'use strict';
if(!global.MiniGames||!MiniGames.stage||!global.FreeTalk)return;
const MG=MiniGames,L=MG.lib,P=MG.parts,S=MG.stage,FT=global.FreeTalk,{pick,Sound,pic}=L,{R,step,text,textW,panel,wood,INK,GOLD,TEAL}=P;
const DATA12=()=>global.LONGTALK||{},C='assets/characters/',W='assets/world/';
/* who sits there: the name, then the painted face: soft (six frames that blink and talk) or one still face; flip: turned to her */
const WHO={coco:['Coco','soft-boutique-owner'],ben:['Ben','soft-barista'],may:['May','soft-may'],amy:['Nurse Amy','soft-nurse'],wong:['Uncle Wong','face-wong'],mrslee:['Mrs Lee','soft-grandma'],bo:['Uncle Bo','face-bo'],unclebo:['Uncle Bo','face-bo'],
 kwok:['Mr Kwok','face-kwok'],lau:['Grandpa Lau','face-lau'],yip:['Mrs Yip','face-yip'],fong:['Auntie Fong','face-fong'],lily:['Lily','face-lily'],jo:['Farmer Jo','face-jo'],chen:['Miss Chen','face-chen'],bf:['Daniel','soft-him'],
 mei:['Mei','face-mei','char-mei','char-student'],eric:['Eric','face-eric','char-eric','char-clerk'],sophie:['Sophie','face-sophie','char-sophie','char-look-6'],mother:['Mum','face-mum','char-mum','char-sw-neighbour'],laoyi:['Lao Yi','face-lao-yi','char-lao-yi','char-look-3'],laowu:['Lao Wu','face-lao-wu','char-lao-wu','char-passer-bo']};
/* the panes of each room's windows, for the snow outside: [x, y, w, h, round top] in the picture's own pixels */
const WIN={'room-lumi':[[49,12,74,94,1],[516,12,74,94,1]],'room-cafe':[[52,14,74,94,1],[526,14,74,94,1]],'clinic-room':[[50,12,74,98,1],[522,12,74,98,1]],'bg-bakery':[[110,28,54,52]],
 /* a window with another month's view behind it (o: 1): snowy roofs instead, pane by pane */
 'bg-kh-room':[[20,30,51,73,0,1],[76,30,58,73,0,1],[140,30,59,73,0,1],[204,30,51,73,0,1],[20,109,51,59,0,1],[76,109,58,59,0,1],[140,109,59,59,0,1],[204,109,51,59,0,1]]};
const HER='soft-her',HERCOAT='soft-cx-her',OUTDOORS=/^bg-dec-(busstop|tree|lookout|market|street|harbour)$/,PER=[0.5,0.9,1.15];
const NUDGE=['Come on, ask me something too!','And you? No questions for me?'],FIRST=['Me? You first!','Ha! You answer first, then me.'],LATER="Never mind. We'll come back to that.",SHORT=['Tell me more!','And then?','Go on, I want to hear it all.'];

/* ---------- what is asked, and when ---------- */
function today(){try{const s=global.ET&&ET.S&&ET.S(),l=(global.DATA||{}).LEVEL||{};return l.freeTalk&&s?+s.day||1:0;}catch(e){return 0;}}
function memo(){try{const s=today()&&ET.S();if(!s)return {};if(!s.talked||typeof s.talked!=='object')s.talked={};return s.talked;}catch(e){return {};}}
const fits=t=>{const d=today();return !d||((t.from||1)<=d&&(t.to||30)>=d);};
const has=id=>{const q=DATA12()[id];return !!(q&&q.turns&&q.turns.length);};
const spec=t=>({verb:t.verb||'any',words:t.words||[],sample:t.sample,min:t.min,reason:t.reason,need:t.need});

/* ---------- drawing ---------- */
/* one line of text into lines no wider than w; more than n lines end in three dots */
function wrap(c,s,w,fs,n){const out=[];let l='';for(const x of String(s).split(/\s+/)){const t=l?l+' '+x:x;if(l&&textW(c,t,fs)>w){out.push(l);l=x;}else l=t;}if(l)out.push(l);if(n&&out.length>n){out.length=n;out[n-1]=out[n-1].replace(/[ ,.!?]*$/,'')+' ...';}return out;}
/* a speech bubble with its tail on the side of the one who speaks */
function bubble(c,x,y,lines,o){const fs=o.fs,lh=fs+4,w=Math.max(o.minW||60,...lines.map(l=>textW(c,l,fs)))+24+(o.ear?16:0),h=lines.length*lh+13,bx=o.right?x-w:x;
 panel(c,bx,y,w,h,o.fill,{foot:o.foot});const ty=y+Math.min(h-15,o.ty||h*0.55),ex=o.right?bx+w:bx,d=o.right?1:-1;
 for(let i=0;i<7;i++){R(c,ex+d*(i-0.5)-(d<0?1:0),ty-6+i,1.4,13-i*1.8,INK);if(i<6)R(c,ex+d*(i-1.6)-(d<0?1:0),ty-4.5+i,1.4,Math.max(1,9.5-i*1.8),o.fill);}
 lines.forEach((l,i)=>text(c,l,bx+12,y+6+lh/2+i*lh,fs,o.ink||INK));if(o.ear)P.speaker(c,bx+w-18,y+h/2-7,o.on,o.t);return {x:bx,y,w,h};}
/* a painted head and shoulders: b its size, x its middle, y where the table hides it. mouth: 0 shut, 1 talking, 2 glad, 3 oops */
function bust(c,who,x,y,b,t,mouth,flip,seed){let im=null,i=0;for(const f of who.slice(1)){im=pic(C+f+(/^char-/.test(f)?'-talk':'')+'.png');if(im){i=f;break;}}if(!im)return false;
 const br=Math.round(Math.sin(t*1.7+seed)*1.2)+(mouth===1&&!/^soft/.test(i)?Math.round(Math.abs(Math.sin(t*9))*2.5):0),top=Math.round(y-b+3-br);c.save();c.beginPath();c.rect(x-b,0,b*2,y);c.clip();c.imageSmoothingEnabled=!/^char/.test(i);c.imageSmoothingQuality='high';
 if(flip){c.translate(x*2,0);c.scale(-1,1);}
 if(/^soft/.test(i)){const f=mouth===2?4:mouth===3?5:mouth===1?[2,3,2,0][Math.floor(t*8)%4]:(t+seed)%3.7>3.55?1:0;c.drawImage(im,f*256,0,256,256,x-b/2,top,b,b);}
 else if(/^char/.test(i)){const f=mouth===1?2+Math.floor(t*7)%2:(t+seed)%3.7>3.55?1:0;c.drawImage(im,f*48+7,0,34,34,x-b/2,top,b,b);}
 else c.drawImage(im,x-b/2,top,b,b*im.naturalHeight/im.naturalWidth);
 c.restore();c.imageSmoothingEnabled=false;return true;}
/* the glass of tea. x its middle, y its foot; full 0 to 1, warm 0 to 1 */
function cup(c,x,y,full,warm,t,z){const r=(a,b,w,h,f)=>R(c,x+a*z,y+b*z,w*z,h*z,f);
 c.globalAlpha=0.3;step(c,x-25*z,y-1*z,52*z,7*z,'#1a0c05');c.globalAlpha=1;
 step(c,x-24*z,y-4*z,48*z,6*z,INK);step(c,x-23*z,y-4*z,46*z,4*z,'#fbf6ec');r(-14,-3,28,1.5,'#d8cbb6');
 /* handle */
 r(15,-25,9,3,INK);r(22,-23,3,12,INK);r(15,-13,9,3,INK);r(15,-24,8,1.4,'#e9f4f6');
 r(-17,-33,34,29,INK);r(-15,-33,30,27.5,'#eaf5f6');
 const h=25*Math.max(0.05,Math.min(1,full)),y0=-6-h,cold=1-warm,mix=(a,b)=>Math.round(a+(b-a)*cold*0.7),tea='rgb('+mix(205,150)+','+mix(116,112)+','+mix(34,74)+')';
 r(-15,y0,30,h,tea);r(-15,y0,30,1.6,warm>0.4?'#f2b85a':'#c2a878');c.globalAlpha=0.35;r(-12,y0+3,2.5,Math.max(0,h-5),'#fff2c8');c.globalAlpha=0.8;r(-12,-31,2,Math.max(0,y0+30),'#ffffff');c.globalAlpha=0.5;r(9,-31,3,25,'#ffffff');c.globalAlpha=1;
 r(-17,-34,34,1.6,INK);r(-15,-33.4,30,1.2,'#ffffff');
 /* steam, as long as it is warm */
 const n=warm>0.66?3:warm>0.33?2:warm>0.12?1:0;for(let i=0;i<n;i++){const sx=(i-(n-1)/2)*10;for(let k=0;k<7;k++){c.globalAlpha=0.85*(1-k/8)*Math.min(1,0.45+warm);r(sx+Math.round(Math.sin(t*2.2+k*0.9+i*2)*2.4),-39-k*3.2-(t*5+i)%3.2,3.4,3.4,'#ffffff');}}c.globalAlpha=1;}

MG.titles.longtalk='The Long Talk';
MG.register('longtalk',function(){
 const g={view:{minH:288},rulebook:true,controls:'tap',clock:[0,75,66,58],cfg:{warm:1,rush:4},minWords:6,maxWords:9,title:'THE LONG TALK',capX:374,outro:true};
 g.countPic=(c,x,y)=>P.glass(c,x,y,'#cd7422');
 g.makeWords=function(list,ctx,opts){const lv=Math.max(1,Math.min(3,(opts&&opts.level)|0||1)),D=DATA12(),ids=Object.keys(D).filter(has);this.level=lv;this.visit=!!(opts&&opts.visit);this.turnsN=this.visit?Math.max(1,opts.turns|0||3):5+(lv>1?1:0);
  this.place=ctx&&has(ctx.place)?ctx.place:ctx&&has(ctx.neighbour)?ctx.neighbour:pick(ids);this.d=D[this.place];this.who=WHO[this.d.who]||[this.d.name||'A neighbour','char-'+this.d.who];this.voice=this.d.who;this.out=OUTDOORS.test(this.d.room||'');if(this.out&&this.voice==='laowu')this.who=['Lao Wu','face-lao-wu-winter'].concat(this.who.slice(1));
  this.cfg={warm:1,rush:Math.max(0,this.turnsN-2)};if(!this.visit)this.card={host:this.who[0],face:(f=>f&&C+f+'.png')(this.d.who==='bf'?'face-cx-him':this.who.find(f=>/^face-/.test(f))),goal:'Have a real talk, and ask something back.'};
  /* the words on the result card are the ones she really used; until then, words this neighbour likes to hear */
  const seen={},ws=[];this.d.turns.forEach(t=>(t.words||[]).forEach(w=>{const id=this.idOf(w),o=id&&!seen[id]&&S.word(id);if(o){seen[id]=1;ws.push(Object.assign({},o,{isNew:false},o.pic===true?{}:{draw:S.hearIcon}));}}));
  return L.shuffle(ws).slice(0,9).concat(ws.length<3?S.take(list,ctx,{n:6,month:12}).map(w=>Object.assign(w,{isNew:false})):[]);};
 g.idOf=function(w){w=String(w).toLowerCase().replace(/\s+/g,'');return S.word(w)?w:null;};
 g.init=function(rt){this.rt=rt;this.ph='gap';this.w=0.4;this.q=[];this.then=null;this.line=null;this.her=null;this.cup=0;this.pour=0;this.asked=0;this.used={};this.last=[];this.thin=0;this.tries=0;this.dry=0;this.mood=0;this.hm=0;this.k=0;this.askedAll=0;this.rightAll=[];this.said=0;
  S.preload([this.pic(),C+(this.out?HERCOAT:HER)+'.png'].concat(this.who.slice(1).map(f=>C+f+(/^char-/.test(f)?'-talk':'')+'.png')));this.onView(rt.vw);};
 g.pic=function(){const r=this.d.room||'room-home';return /\//.test(r)?r:W+r+'.png';};
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),strip=(global.innerHeight<=340?70:76)/v.u,ex=Math.max(0,fl-288);this.ty=Math.round(fl-strip-44-Math.min(26,ex*0.12));this.b=Math.round(Math.max(118,Math.min(196,this.ty-46)));this.x0=Math.round(this.b*0.93+8);this.x1=640-this.x0;
  this.y0=43+v.top;this.fs=fl>400?16:15;this.z=fl>400?1.55:1.28;};
 g.begin=function(){const rt=this.rt;this.ph='gap';this.w=0.3;this.tell([this.visit&&this.d.stay||this.d.hello].filter(Boolean),()=>this.nextQ());};

 /* ---------- the neighbour's lines, one after the other ---------- */
 g.tell=function(list,then){this.q=list.filter(Boolean);this.then=then;this.ph='lines';this.nextLine();};
 g.nextLine=function(){const rt=this.rt,s=this.q.shift();if(rt.dead||rt.failed)return;if(s==null){const f=this.then;this.then=null;if(f)f();return;}
  this.line={s,shown:true};this.said=0;this.read=(0.7+s.length*0.045)/Math.max(0.85,Math.min(1.4,rt.speed()));S.speak(rt,[[this.voice,s]]);};
 g.busy=function(){return this.ph==='lines';};

 /* ---------- one question ---------- */
 g.choose=function(){const T=this.d.turns.filter(t=>fits(t)&&!this.used[t.id]),m=memo(),old=t=>m[t.id]|0,said=this.last;if(!T.length){this.used={};return this.d.turns.filter(fits)[0]||this.d.turns[0];}
  const h=said.length?T.filter(t=>FT.has(said.join(' '),t.hook||[])):[];if(h.length)return h.sort((a,b)=>old(a)-old(b))[0];
  const open=T.filter(t=>!(t.hook||[]).length),l=open.length?open:T;return l.map((t,i)=>[old(t)*100+i,t]).sort((a,b)=>a[0]-b[0])[0][1];};
 g.nextQ=function(){const rt=this.rt;if(rt.ending||rt.failed||rt.dead)return;if((this.cup>=0.999||this.visit&&this.k>=this.turnsN)&&!this.lastDemo){this.finish();return;}
  const t=rt.nextTurn();if(!t){this.finish();return;}if(this.lastDemo){this.cup=0;this.asked=0;this.her=null;}this.lastDemo=!!t.demo;
  const q=this.cur=this.choose();this.used[q.id]=1;if(!t.demo){const m=memo();if(today())m[q.id]=today();}this.tries=0;this.asked=0;this.spec=spec(q);this.ph='ask';this.keep=false;this.helped=null;this.askNow(q.ask);};
 g.askNow=function(s){const rt=this.rt;this.line={s,shown:rt.written()||!!this.helped||this.visit,ask:true};this.said=0;this.ph='ask';this.mood=0;S.speak(rt,[[this.voice,s]],rt.turn&&rt.turn.slow&&this.level<3||rt.dir.slow);this.openT=0.35;this.idle=0;};
 g.openStrip=function(){const rt=this.rt,q=this.cur,id=this.sid=(this.sid|0)+1,au=rt.isAuto(),sp=rt.timeScale*(rt.ff?6:1);this.ph='wait';
  FT.ask({parent:rt.cv.parentNode||document.body,question:this.line.shown?this.line.s:'',spec:this.spec,samples:(q.sample||[]).slice(),keep:this.keep,auto:au?this.auto():false,speed:sp,onHint:()=>this.hinted(),onHear:()=>this.onHear(),onText:()=>{this.idle=0;}}).then(r=>{if(this.sid===id&&!rt.dead&&r.how!=='closed')this.got(r);});};
 /* self-play: a good sample and a question back, or, for the checks, an answer with no sentence in it */
 g.auto=function(){const rt=this.rt,bad=!rt.turn.demo&&Math.random()<rt.err;if(bad)return 'Big bus, red apple, my hat';const s=pick(this.cur.sample||['I had a very good time.']);return FT.asks(s)||Math.random()<0.3&&!rt.turn.demo?s:s+' '+pick(['And you?','How was your year?','How about you?']);};
 g.hinted=function(){const rt=this.rt;if(rt.turn&&!rt.turn.hint){rt.turn.hint=true;rt.ctx.hints=(rt.ctx.hints|0)+1;Sound.pop();}if(this.line)this.line.shown=true;};
 g.onHint=function(){if(this.ph!=='wait')return;this.hinted();FT.hint();};
 g.onHear=function(){const rt=this.rt;if(this.line&&this.line.s)S.speak(rt,[[this.voice,this.line.s]],rt.dir.slow);};

 /* ---------- what she said ---------- */
 g.got=function(o){const rt=this.rt,t=rt.turn,s=o.text;if(rt.ending||rt.failed||!t||t.done)return;const r=FT.judge(s,this.spec);if(r.why==='empty'){this.ph='ask';this.openT=0.1;return;}
  this.her={s,t:0};this.hm=0.7+Math.min(1.4,s.length*0.02);this.keep=true;this.asked=Math.max(this.asked,r.askN);this.ph='think';
  if(r.ok||(r.why==='offtopic'||r.why==='noreason')&&this.tries>0){this.good(s,r);return;}
  if(r.why==='short'){if(r.askN===2&&r.n<2){this.again(pick(FIRST));return;}this.thin++;if(this.thin%3===0)this.miss();if(rt.failed)return;this.again(pick(this.d.short||SHORT));rt.slip();return;}
  this.tries++;rt.slip();if(r.why==='noverb'&&this.tries>1){this.miss();if(rt.failed)return;rt.endTurn();this.mood=3;this.tell([this.cur.never||LATER],()=>this.nextQ());return;}
  this.again(this.cur.help||'Tell me a little more. What was it like?');};
 /* a heart, once a question; never at the end of a visit */
 g.miss=function(){const rt=this.rt;if(this.visit)return;rt.fxWrong(320,this.ty+40);rt.markMiss();if(rt.failed)this.over();};
 g.again=function(s){this.helped=s;this.mood=3;this.w=0.45;this.ph='turn';this.after=()=>this.askNow(s);};
 g.good=function(s,r){const rt=this.rt,t=rt.turn,q=this.cur,d=this.d,x=320,y=this.ty+44;   /* over the cup: higher up it ran across her words */
  this.cup=Math.min(1,this.cup+PER[this.asked]/this.turnsN);this.pour=1;for(let i=0;i<5;i++)Sound.tone(520+i*70,0.07,'sine',0.03,null,0.25+i*0.08);this.mood=2;
  rt.fxRight(x,y);if(t.special)rt.fxHearts(x,y-40);
  r.hits.forEach(w=>{const id=this.idOf(w);if(!id)return;if(!t.demo){rt.test(id,true);if(this.rightAll.indexOf(id)<0)this.rightAll.push(id);}});
  if(!t.demo){const id=r.hits.map(w=>this.idOf(w)).find(i=>i&&!this.used['w:'+i]),w=id&&S.word(id);if(w){this.used['w:'+id]=1;const i=rt.dir.met.indexOf(t.word),o=Object.assign({},w,w.pic===true?{}:{draw:S.hearIcon});if(i>=0)rt.dir.met[i]=o;t.word=o;}this.k++;if(this.asked){this.askedAll++;this.dry=0;}else this.dry++;}
  this.last=[s];const back=this.asked?this.answer(s):this.dry===2&&!t.demo&&!(this.visit&&this.k>=this.turnsN)?pick(d.nudge||NUDGE):'';rt.endTurn();
  /* one slip at most, said back the right way first, as a friend does (never on a dodge) */
  const mend=r.slip&&!r.dodge?r.slip.say:'',go=line=>{if(!rt.dead&&!rt.failed)this.tell([mend,line,back],()=>this.nextQ());};this.ph='turn';this.w=0.55;
  this.after=()=>{this.ph='think';const p=FT.reply(s,{who:d.who,name:this.who[0],ask:q.ask,r,say:q.say,other:q.other,dodge:q.dodge||d.dodge,story:d.about?'You are talking about '+d.about+'.':'',recast:false,ai:rt.isAuto()?false:undefined});p.then(go,()=>go(pick(q.other||['Really?'])));};};
 /* what the neighbour answers when she asks them something */
 g.answer=function(s){const l=this.d.back||[],q=l.filter(b=>!this.used['b:'+b.line]),ask=FT.question(s),h=q.find(b=>(b.has||[]).length&&FT.has(ask,b.has))||q.find(b=>!(b.has||[]).length)||l.find(b=>!(b.has||[]).length);if(!h)return '';this.used['b:'+h.line]=1;return h.line;};
 g.onTimeUp=function(turn){this.sid++;FT.close();this.cup=Math.max(0,this.cup-0.06);this.mood=3;if(this.rt.failed){this.over();return;}this.rt.endTurn(turn);this.tell([this.d.cold||'Your tea is getting cold.'],()=>this.nextQ());};
 g.over=function(){this.sid++;FT.close();this.ph='end';this.mood=3;};
 g.finish=function(){const rt=this.rt;if(this.ended)return;this.ended=true;if(!this.visit&&this.cup>0.9){this.cup=1;rt.fxHearts(320,this.ty-30);}this.mood=2;this.tell([this.d.bye||'Come again soon!'],()=>{this.ph='end';if(this.visit){this.result={turns:this.k,asked:this.askedAll,right:this.rightAll};rt.finish(true);}else rt.endRound();});};

 /* the bubble says the line again; a tap anywhere else goes on when she has read it */
 g.typing=true;   /* the letters are hers (P and E too); Escape pauses, as in Spelling Bee */
 g.onTap=function(x,y){const b=this.bub;if(b&&(this.ph==='wait'||this.ph==='ask')&&x>b.x-6&&x<b.x+b.w+6&&y>b.y-6&&y<b.y+b.h+6){this.onHear();return true;}
  if(this.ph==='lines'&&this.said>0.5){this.read=0;this.rt.talkT=0;try{global.Snd&&Snd.stop&&Snd.stop();}catch(e){}return true;}return false;};

 g.update=function(dt){const rt=this.rt,t=rt.turn;this.said+=dt;if(this.her)this.her.t+=dt;if(this.hm>0)this.hm-=dt;if(this.pour>0)this.pour=Math.max(0,this.pour-dt*0.75);
  if(rt.failed&&this.ph!=='end'){this.over();return;}
  if(this.ph==='lines'){this.read-=dt;if(this.read<=0&&!(rt.talkT>0))this.nextLine();}
  else if(this.ph==='turn'){this.w-=dt;if(this.w<=0){const f=this.after;this.after=null;this.ph='think';if(f)f();}}
  else if(this.ph==='ask'){this.openT-=dt;if(this.openT<=0)this.openStrip();}
  else if(this.ph==='wait'){this.idle+=dt;
   /* the tea keeps warm while she writes or speaks */
   const cl=t&&t.clock;if(cl&&!t.done&&!(rt.talkT>0)&&(FT.text()&&this.idle<8||global.Hear&&Hear.busy&&Hear.busy()))cl.t=Math.min(cl.max,cl.t+dt*0.8);
   if(rt.ff&&rt.isAuto()&&FT.isOpen()){this.sid++;const s=this.auto();FT.close();this.got({text:s,how:'auto'});}}};

 /* ---------- the picture ---------- */
 g.draw=function(c,t){const rt=this.rt,v=rt.vw,xl=-Math.ceil(v.l)-1,xw=Math.ceil(v.W)+3,ty=this.ty,b=this.b;
  S.back(this,c,this.pic(),{y:this.d.cut||0,over:q=>this.snowSky(q),key:this.place});this.snow(c,t);
  /* the room steps back a little, so the two at the table stand out */
  c.globalAlpha=0.2;R(c,xl,0,xw,ty,'#2a1408');c.globalAlpha=1;
  const talk=rt.speaking>0&&(this.ph==='lines'||this.ph==='ask'||this.ph==='wait'),m=talk?1:this.mood===2?2:this.mood===3&&/^soft/.test(this.who[1])?0:0;
  bust(c,this.who,this.b*0.5+4,ty+2,b,t,m,!!this.d.flip,0.4);bust(c,['Chloe',this.out?HERCOAT:HER],640-this.b*0.5-4,ty+2,b,t,this.hm>0?1:this.cup>=0.99||this.ph==='lines'&&this.mood===2&&!talk?2:0,true,2.1);
  this.table(c,xl,xw,ty,t);if(!(this.pour>0))this.pot(c,212,ty+30,this.z*1.15);
  const w=rt.turn&&!rt.turn.done?S.left(rt):null;this.warm=w==null?Math.min(1,(this.warm==null?1:this.warm)+0.03):w;
  cup(c,320,ty+31,0.05+0.95*(this.level0=this.pour>0?Math.max(0,this.cup-(this.pour>0.25?Math.min(1,(this.pour-0.25)*2)*0.17:0)):this.cup),this.warm,t,this.z);this.pourTea(c,t);this.mark(c,320+27*this.z,ty+31-37*this.z,t);
  /* the talk: the neighbour's line on top, her own last words under it */
  /* the strip is over them while she types on a phone, with the question on it */
  if(FT.isUp()){this.bub=null;return;}
  let y=this.y0;const wMax=this.x1-this.x0-40,fs=this.fs;
  if(this.line){const s=this.line.shown?this.line.s:'',ls=s?wrap(c,s,wMax,fs,4):[];if(s)this.bub=bubble(c,this.x0,y,ls,{fs,fill:'#ffffff',ty:26,ear:true,on:rt.speaking>0,t});else this.bub=bubble(c,this.x0,y,['Listen ...'],{fs,fill:'#ffffff',ty:16,ear:true,on:rt.speaking>0,t,ink:'#8f8375'});y=this.bub.y+this.bub.h+8;}else this.bub=null;
  if(this.her){const room=Math.max(1,Math.floor((ty-16-y)/(fs+4))),ls=wrap(c,this.her.s,wMax,fs,Math.min(3,room));bubble(c,this.x1,Math.max(y,Math.min(ty-22-(ls.length*(fs+4)+13),y+(this.fl>400?40:6))),ls,{fs,fill:'#dcecf7',foot:'#a9c6dc',right:true,ty:18});}
  if(rt.paused||rt.state!=='play')return;};
 g.snowSky=function(q){const w=WIN[this.d.room]||[],dy=S.shift(this.rt,this.d.cut||0);q.save();w.forEach(a=>{this.pane(q,a,dy);if(!a[5]){q.fillStyle='rgba(206,222,238,0.66)';q.fill();return;}
  q.save();q.clip();R(q,a[0],a[1]-dy,a[2],a[3],'#aebfd2');R(q,0,58-dy,300,40,'#bccbdb');R(q,0,84-dy,300,90,'#ccd8e4');
  [[14,112,62],[70,98,58],[122,118,54],[170,92,66],[230,108,50]].forEach(([x,y,b],i)=>{R(q,x,y-dy,b,90,i%2?'#6d7489':'#7d8397');for(let k=0;k<9;k++)R(q,x-5+k*2.4,y-8+k*-1.6-dy,b+10-k*4.8,3,'#f4f8fb');R(q,x-6,y-7-dy,b+12,5,'#ffffff');R(q,x+b*0.3,y+12-dy,8,10,'#f7cf6b');R(q,x+b*0.6,y+12-dy,8,10,i%2?'#f7cf6b':'#545a70');});R(q,0,158-dy,300,14,'#ffffff');q.restore();});q.restore();};
 g.pane=function(q,a,dy){const [x,y0,w,h,arch]=a,y=y0-dy;q.beginPath();if(arch){q.moveTo(x,y+h);q.lineTo(x,y+w*0.5);q.arc(x+w/2,y+w*0.5,w/2,Math.PI,0);q.lineTo(x+w,y+h);}else q.rect(x,y,w,h);q.closePath();};
 g.snow=function(c,t){const w=WIN[this.d.room]||[],dy=S.shift(this.rt,this.d.cut||0);w.forEach((a,j)=>{c.save();this.pane(c,a,dy);c.clip();for(let i=0;i<(a[5]?9:16);i++){const sx=a[0]+((i*37+j*11)%a[2])+Math.sin(t*0.8+i)*3,sy=a[1]-dy+((i*23+t*(12+i%5*3))%(a[3]+6))-3;R(c,sx,sy,i%3?1.5:2.5,i%3?1.5:2.5,'#ffffff');}R(c,a[0],a[1]-dy+a[3]-4,a[2],4,'#ffffff');c.restore();});};
 g.table=function(c,xl,xw,ty,t){const fl=Math.ceil(this.rt.vw.H),d=40;c.globalAlpha=0.35;R(c,xl,ty-4,xw,5,'#1a0c05');c.globalAlpha=1;
  R(c,xl,ty,xw,fl-ty,INK);R(c,xl,ty+1.5,xw,d,'#a9683a');R(c,xl,ty+1.5,xw,2,'#d99a5c');
  for(let i=1;i<4;i++)R(c,xl,ty+1.5+i*10,xw,1,'#8c5230');
  for(let i=0;i<26;i++){const x=xl+((i*97)%xw),y=ty+5+((i*13)%4)*10;R(c,x,y+(i%3),18+(i*7)%26,1,i%2?'#bd7a48':'#96592f');}
  R(c,xl,ty+d,xw,5,'#d08c50');c.save();R(c,xl,ty+d+5,xw,2,INK);R(c,xl,ty+d+7,xw,fl-ty-d-7,'#6e3d20');for(let x=xl;x<xl+xw;x+=80)R(c,x,ty+d+7,1.5,fl-ty-d-7,'#54301c');
  /* a cloth under the tea, in the neighbour's colour */
  const k=this.d.cloth||'#b0527a';c.fillStyle=INK;c.beginPath();c.moveTo(320-86,ty+3);c.lineTo(320+86,ty+3);c.lineTo(320+104,ty+d+14);c.lineTo(320-104,ty+d+14);c.fill();c.fillStyle=k;c.beginPath();c.moveTo(320-84,ty+3);c.lineTo(320+84,ty+3);c.lineTo(320+101.5,ty+d+12);c.lineTo(320-101.5,ty+d+12);c.fill();
  c.strokeStyle='#fff4dc';c.lineWidth=1.5;c.beginPath();c.moveTo(320-78,ty+6);c.lineTo(320+78,ty+6);c.lineTo(320+94,ty+d+8);c.lineTo(320-94,ty+d+8);c.closePath();c.stroke();c.lineWidth=1;c.restore();this.garland(c,xl,xw,ty+d+9);this.plate(c,428,ty+31,this.z*1.15);};
 /* pine and berries along the edge of the table: it is December */
 g.garland=function(c,xl,xw,y){for(let x=Math.floor(xl/64)*64+32;x<xl+xw;x+=64){if(x>200&&x<440)continue;for(let i=-32;i<32;i+=3){const k=y+9-Math.pow(i/32,2)*9;R(c,x+i,k-2,4,6,'#24503a');R(c,x+i+1,k-4+(i&2),3,4,'#3f8a52');if(i%9===0)R(c,x+i,k+2,3,3,'#2f6b46');}
  for(const [i,f] of [[-20,'#cf4436'],[0,'#f2b632'],[19,'#cf4436']]){const k=y+9-Math.pow(i/32,2)*9;R(c,x+i-2.5,k-0.5,7,7,INK);R(c,x+i-1.5,k+0.5,5,5,f);R(c,x+i-1.5,k+0.5,2,2,'#fff4dc');}}};
 /* a good answer: the pot comes over, pours, and goes back */
 g.pourTea=function(c,t){const p=this.pour;if(!(p>0))return;const z=this.z,k=Math.min(1,(1-p)*4,p*4),x=212+(320-34*z-212)*k,y=this.ty+30-46*z*k,a=0.62*k,kz=z*1.15;c.save();c.translate(x,y-12*kz);c.rotate(a);this.pot(c,0,12*kz,kz,true);c.restore();
  if(k>=1){const top=this.ty+30-56*z,bot=this.ty+31-(8+25*this.cup)*z,sx=320-5*z;R(c,sx-1,top+Math.sin(a)*14,3.4*z,bot-top-Math.sin(a)*14,'#cd7422');R(c,sx-1,top+Math.sin(a)*14,1.2*z,bot-top-Math.sin(a)*14,'#f2b85a');for(let i=0;i<3;i++)R(c,sx-5+((t*40+i*7)%12),bot-2-((t*30+i*5)%5),2,2,'#f2b85a');}};
 /* the teapot, and biscuits on a plate */
 g.pot=function(c,x,y,z,up){const r=(a,b,w,h,f)=>{c.fillStyle=f;c.fillRect(x+a*z,y+b*z,w*z,h*z);};if(!up){c.globalAlpha=0.3;step(c,x-19*z,y-2*z,40*z,6*z,'#1a0c05');c.globalAlpha=1;}
  r(-22,-19,4,12,INK);r(-22,-21,8,3,INK);r(-20,-9,6,3,INK);r(15,-19,6,6,INK);r(18,-23,6,6,INK);r(16,-17,4,3,'#4f8aa8');r(19,-22,4,3,'#6fb0cc');r(-14,-24,28,24,INK);r(-16,-20,32,17,INK);r(-14,-19,28,15,'#4f8aa8');r(-12,-22,24,20,'#4f8aa8');r(-12,-22,24,4,'#6fb0cc');r(-14,-18,3,10,'#8cc8de');r(-12,-4,24,2,'#3a6a85');for(let i=0;i<5;i++)r(-12+i*5,-13+(i%2)*2,3,3,'#fff4dc');r(-14,-8,28,1.5,'#d6ecf4');r(-10,-27,20,4,INK);r(-8,-26,16,2,'#6fb0cc');r(-3,-31,6,5,INK);r(-2,-30,4,3,GOLD);};
 g.plate=function(c,x,y,z){const r=(a,b,w,h,f)=>R(c,x+a*z,y+b*z,w*z,h*z,f);c.globalAlpha=0.3;step(c,x-25*z,y-2*z,52*z,6*z,'#1a0c05');c.globalAlpha=1;r(-24,-7,48,8,INK);r(-23,-6,46,5,'#fbf6ec');r(-17,-1,34,2,INK);
  for(const [a,b] of [[-17,-12],[-4,-12],[9,-12],[-11,-18],[3,-18]]){r(a,b,13,7,INK);r(a+1,b+1,11,5,'#d99a5c');r(a+1,b+1,11,1.6,'#f0c080');r(a+3,b+3,2,2,'#6b3f1f');r(a+7,b+2.6,2,2,'#6b3f1f');}};
 /* the question mark on the cup: gold and glowing until she has asked something back */
 g.mark=function(c,x,y,t){const on=this.asked>0,k=on?0:0.5+0.5*Math.sin(t*4.5);if(!on&&this.ph==='wait'){c.globalAlpha=0.25+0.4*k;c.fillStyle=GOLD;c.beginPath();c.arc(x,y,13+k*3,0,7);c.fill();c.globalAlpha=1;}
  step(c,x-9,y-10,18,20,INK);step(c,x-7.5,y-8.5,15,17,on?'#2f9e68':GOLD);if(on)P.tick(c,x-5.5,y-5,1.6);else text(c,'?',x,y+0.5,19,INK,'center','J');};
 /* every line it can speak: [voice, line] */
 g.allLines=function(){const out=[],D=DATA12();for(const id in D){const d=D[id],v=d.who,add=x=>[].concat(x||[]).forEach(s=>{if(typeof s==='string'&&s)out.push([v,s]);});add([d.hello,d.stay,d.cold||'Your tea is getting cold.',d.bye]);add(d.short||SHORT);add(d.nudge||NUDGE);add(FIRST);add(LATER);(d.back||[]).forEach(b=>add(b.line));
   const dg=k=>Object.keys(k||{}).forEach(x=>add(k[x]));dg(Object.assign({},FT.DODGE,d.dodge));(d.turns||[]).forEach(q=>{add(q.ask);add(q.help);add(q.other);add(q.never);dg(q.say);dg(q.dodge);});}return out;};
 return g;});

/* the end of a day's visit is only two friends talking: no hearts, no coins, nothing to win */
const hud0=P.hud;P.hud=function(c,rt){if(!(rt.game&&rt.game.visit&&rt.name==='longtalk')){hud0(c,rt);return;}c.save();c.beginPath();c.rect(470,0,400,80);c.clip();hud0(c,rt);c.restore();};
global.LongTalk={has,names:WHO,
 visit:function(id,o){o=o||{};if(!has(id)||!MG.has||!MG.has('longtalk'))return Promise.resolve(null);
  return new Promise(res=>{const box=o.mount||document.getElementById('box');let rt=null,g=null;try{if(global.UI&&UI.open)UI.open(true);
    MG.start('longtalk',{words:[],ctx:{place:id},mount:box,visit:true,turns:o.turns||3,level:1,watch:false,silent:!!global.TEST,autoplay:!!global.TEST,timeScale:global.TEST?4:1,onDone:r=>res(Object.assign({quit:!(g&&g.result),turns:0,asked:0,right:[]},g&&g.result||{}))});
    rt=MG.active();g=rt&&rt.game;if(rt&&rt.state==='title')rt.begin();}catch(e){console.warn('LongTalk',e);res(null);}});}};
})(window);
