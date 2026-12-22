/* EnglishTown mini-game: Who's Who (April, the photo corner in Green Park, with Penny). She is behind the camera.
   Two families are out in the park. One of them asks for a photo: "Can you take a photo of my son and his wife?" She drags a photo
   frame round exactly those people and lifts her finger: click, flash, and the frame turns into a print that is pegged on a string
   over the path. The string fills up through the round. Whoever is inside the frame lights up while she drags.
     - Who is who follows from what she hears and sees: he or she, his or her, and how old they are (an old man's wife is the old
       lady, his son is a grown-up). When two people could fit, the customer says more: "He has glasses." There is always
       exactly one right set (fits() proves it), and those people always stand side by side.
     - He against she, the month's famous slip: two people step up and "She wants a photo, but he doesn't." or "Take her, please, not him!"
     - Somebody extra or missing is the English mistake: a heart, once a question. Penny says who it really was ("That's his daughter.")
       and the words show; after a second one the right people glow.
     - An empty frame, or one that cuts someone in half, is a slip of the hand: time and the coin, never a heart.
     - The light is going: the evening falls as her time runs out. Then Penny takes that photo herself.
   Levels: 1 written, one or two people, family words, five to choose from; 2 written in the first half, his and her, describing
   words; 3 only heard, up to three people, and people change places while she looks.
   Keys: the arrows go from person to person, E takes one in or out, and "Take the photo" is the last thing on the way.
   Words: by id through S.take; the tables below only say who can be asked for with which word. Pictures: the town's painted people,
   children are the painted boy, girl and boy at a child's height; the park path of bg-hopscotch.
   Needs minigames.js, parts.js and stage.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,INK,GOLD}=P;
const A='assets/world/',C='assets/characters/',BG=A+'bg-hopscotch.png',PEN='penny';

/* ---------------- the people ---------------- */
/* k: man or woman (m, f) and old, grown-up or child (3, 2, 1); h: how tall; v: voice; d: what only they have among people of their kind */
const WHO={
 lau:{k:'m3',h:0.9,v:'lau',d:'low'},mrslee:{k:'f3',h:0.92,v:'tao',d:'glasses'},ho:{k:'m2',h:0.98,v:'tom',d:'glasses'},chen:{k:'f2',h:1.06,v:'chen',d:'tall'},
 yip:{k:'f2',h:0.9,v:'yip',d:'glasses'},kwok:{k:'m2',h:1.13,v:'kwok',d:'tall'},tam:{k:'m1',h:0.62,d:'young'},'patient-w':{k:'f1',h:0.68},
 wu:{k:'m3',h:1.09,v:'dean',d:'tall'},fong:{k:'f3',h:0.95,v:'fen',d:'happy'},chan:{k:'m2',h:0.97,v:'reed',d:'hat'},'patient-m':{k:'m1',h:0.8,d:'tall'}};
const IDS=Object.keys(WHO),man=id=>WHO[id].k[0]==='m',kid=id=>WHO[id].k[1]==='1',FIG=id=>C+'figure-'+id+'.png',PENNY=FIG('lily');
const HAS={m:{glasses:'He has glasses.',tall:"He's very tall.",low:"He's not very tall.",hat:'He has a hat.',young:"He's very young."},f:{glasses:'She has glasses.',tall:"She's very tall.",happy:"She's very happy today."}};
/* the word a describing line tests */
const TELLS={tall:'tall',low:'tall',glasses:'glasses',hat:'hat',young:'young',happy:'happy'};
const says=id=>HAS[WHO[id].k[0]][WHO[id].d];
/* who someone is to the person who asks */
const KIN={lau:{mrslee:'wife',ho:'son',yip:'daughter'},mrslee:{lau:'husband',ho:'son',yip:'daughter'},ho:{lau:'father',mrslee:'mother',yip:'sister',chen:'wife',tam:'son','patient-w':'daughter'},
 chen:{ho:'husband',tam:'son','patient-w':'daughter'},yip:{lau:'father',mrslee:'mother',ho:'brother',kwok:'husband'},kwok:{yip:'wife'},wu:{fong:'wife',chan:'son'},chan:{wu:'father',fong:'mother','patient-m':'son'}};

/* ---------------- what they ask for ---------------- */
const CAN=s=>'Can you take a photo of '+s+'?',OPEN={ho:s=>'Can I have a photo of '+s+'?',chen:s=>"I'd like a photo of "+s+', please.',chan:s=>'Can I have a photo of '+s+'?'};
/* [who asks, for whom, {person: the word for them}, from level, another word in it (his, her)] */
const ASK=[
 ['lau','my wife',{mrslee:'wife'},1],['lau','my son',{ho:'son'},1],['lau','my daughter',{yip:'daughter'},1],['lau','my son and his wife',{ho:'son',chen:'wife'},2,'his'],
 ['lau','my daughter and her husband',{yip:'daughter',kwok:'husband'},2,'her'],['lau','my son and his children',{ho:'son',tam:'child','patient-w':'child'},3,'his'],
 ['mrslee','my husband',{lau:'husband'},1],['mrslee','my husband and my son',{lau:'husband',ho:'son'},1],['mrslee','my daughter and her husband',{yip:'daughter',kwok:'husband'},2,'her'],
 ['ho','my wife',{chen:'wife'},1],['ho','my father',{lau:'father'},1],['ho','my mother',{mrslee:'mother'},1],['ho','my parents',{lau:'parent',mrslee:'parent'},1],['ho','my daughter',{'patient-w':'daughter'},1],['ho','my sister',{yip:'sister'},1],
 ['ho','my children',{tam:'child','patient-w':'child'},1],['ho','my sister and her husband',{yip:'sister',kwok:'husband'},2,'her'],['ho','my wife and our children',{chen:'wife',tam:'child','patient-w':'child'},3],
 ['chen','my husband',{ho:'husband'},1],['chen','my son',{tam:'son'},1],['chen','my children',{tam:'child','patient-w':'child'},1],['chen','my husband and his sister',{ho:'husband',yip:'sister'},2,'his'],['chen','my husband and his parents',{ho:'husband',lau:'parent',mrslee:'parent'},3,'his'],
 ['yip','my brother',{ho:'brother'},1],['yip','my parents',{lau:'parent',mrslee:'parent'},1],['yip','my brother and his wife',{ho:'brother',chen:'wife'},2,'his'],['yip','my brother and his children',{ho:'brother',tam:'child','patient-w':'child'},3,'his'],
 ['kwok','my wife',{yip:'wife'},1],['kwok','my wife and her brother',{yip:'wife',ho:'brother'},2,'her'],['kwok','my wife and her mother',{yip:'wife',mrslee:'mother'},2,'her'],['kwok','my wife and her parents',{yip:'wife',lau:'parent',mrslee:'parent'},3,'her'],
 ['wu','my wife',{fong:'wife'},1],['wu','my son',{chan:'son'},1],['wu','my son and his son',{chan:'son','patient-m':'son'},2,'his'],
 ['chan','my father',{wu:'father'},1],['chan','my mother',{fong:'mother'},1],['chan','my parents',{wu:'parent',fong:'parent'},1],['chan','my son',{'patient-m':'son'},1]
].map(q=>({c:q[0],s:(OPEN[q[0]]||CAN)(q[1]),by:q[2],set:Object.keys(q[2]),lv:q[3],poss:q[4]}));
/* may the customer say "He has glasses" about this one? Only when it can't be about somebody else in the same photo */
const alone=(q,id)=>!!WHO[id].d&&q.by[id]!=='child'&&!q.set.some(o=>o!==id&&man(o)===man(id))&&IDS.some(o=>o!==id&&o!==q.c&&q.set.indexOf(o)<0&&WHO[o].k===WHO[id].k&&WHO[o].d!==WHO[id].d);
/* two people step up, and only then she hears which of them. kind he: he or she; kind one: the young one, the tall one */
const STEP=[['ho','My parents are here!',['lau','mrslee'],1],['ho','My children are here!',['tam','patient-w'],1],['chan','My parents are here!',['wu','fong'],1],['lau','My son and his wife are here!',['ho','chen'],1],
 ['ho','My father and my son are here!',['lau','tam'],2,'one',{tam:'young',lau:'old'}],['ho','My wife and my sister are here!',['chen','yip'],2,'one',{chen:'tall'}],['chan','My father and my son are here!',['wu','patient-m'],2,'one',{'patient-m':'young',wu:'old'}]]
 .map(q=>({c:q[0],s:q[1],pair:q[2],lv:q[3],one:q[5]||null}));
const WANT={he:"He wants a photo, but she doesn't.",she:"She wants a photo, but he doesn't.",they:'They want a photo together.'},TAKE={he:'Take him, please, not her!',she:'Take her, please, not him!'};
const ONE=w=>'Just the '+w+' one, please!';

/* ---------------- what Penny says ---------------- */
const his=c=>man(c)?'his ':'her ',thats=(c,w)=>"That's "+his(c)+w+'.',wheres=(c,w)=>"Where's "+his(c)+w+'?',NOT={m:'Oh, not him!',f:'Oh, not her!'};
const LOST='Somebody is missing!',EMPTY="There's nobody in it! Try again.",CUT='Careful! You cut someone in half.',LATE="It's getting dark. I'll take this one!",END='Look at all our photos! Thank you so much!';
const NICE={m:'He looks great!',f:'She looks great!',t:'They look so happy!'};

/* ---------------- the words ---------------- */
const KINW=['son','daughter','husband','wife','parent','child'],OLDW=['father','mother','brother','sister'];
const LEVEL={1:{all:KINW.concat(['he','she']),some:OLDW,n:2},2:{all:['he','she','his','her','they','tall'],some:KINW.concat('mother'),n:4},3:{all:['he','she','his','her','tall'],some:KINW.concat('parent','child','young','happy','brother','sister'),n:5}};

/* a person cut out in one colour, a little bigger: the light round whoever is in the frame */
const EDGE={};
function edge(id,col){const k=id+col;if(EDGE[k])return EDGE[k];const im=pic(FIG(id));if(!im)return null;const h=240,w=Math.round(h*im.naturalWidth/im.naturalHeight),m=8,cv=document.createElement('canvas');cv.width=w+m*2;cv.height=h+m*2;
 const c=cv.getContext('2d');c.imageSmoothingQuality='high';for(let i=0;i<16;i++)c.drawImage(im,m+Math.cos(i*Math.PI/8)*6,m+Math.sin(i*Math.PI/8)*6,w,h);c.globalCompositeOperation='source-in';c.fillStyle=col;c.fillRect(0,0,cv.width,cv.height);return EDGE[k]={cv,w,h,m};}
const ease=k=>k<0?0:k>1?1:k*k*(3-2*k),mix=(a,b,k)=>a+(b-a)*k;
/* a print: white paper round a 4 to 3 photo; (x, y) is its middle, w the photo's width */
const PRINT=w=>({w,h:w*0.75,b:w*0.07,f:w*0.17});

MiniGames.titles.whoswho="Who's Who";
MiniGames.register('whoswho',function(){
 const g={rulebook:true,controls:'tap',outro:true,view:{minH:288},voice:PEN,capX:375,clock:[0,22,21,19],cfg:{warm:2,rush:6},minWords:6,maxWords:12,title:"WHO'S WHO",
  card:{face:C+'face-lily.png',host:'Penny',goal:'Listen, then drag a frame around the right people.'}};
 g.makeWords=function(list,ctx,opts){
  const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1)),q=LEVEL[lv],may=q.all.concat(q.some),got=S.take(list,ctx,{only:w=>may.indexOf(w.id)>=0,n:30,month:4});
  this.cfg={warm:2,rush:[0,7,7,7][lv]};let n=q.n;return got.filter(w=>q.all.indexOf(w.id)>=0||n-->0);};
 g.init=function(rt){
  this.rt=rt;this.fin=new S.Finger(this);S.preload([BG,PENNY].concat(IDS.map(FIG)));
  this.ps={};IDS.forEach(id=>{this.ps[id]={id,x:-80,y:260,tx:-80,ty:260,hop:0,on:false,d:0};});
  this.row=[];this.c=null;this.q=null;this.ph='gap';this.w=0.3;this.prints=[];this.fr=null;this.flash=0;this.talk=null;this.tries=0;this.show=0;this.bad=null;this.used={};this.act=0;this.sel=[];this.hopP=0;this.learned=false;this.over=false;this.sh=0;
  this.onView(rt.vw);
  /* every word gets its turn: no word more than twice while another has had none */
  const n={},qs=rt.dir.q;qs.forEach(t=>{n[t.word.id]=(n[t.word.id]||0)+1;});for(const t of qs)if(t.phase==='rush'&&n[t.word.id]>2){const w=shuffle(rt.words).find(o=>!n[o.id]);if(!w)break;n[t.word.id]--;n[w.id]=1;t.word=w;}
  /* some of them are in the park already */
  this.line(shuffle(['mrslee','ho','chen','tam','fong','patient-w','wu']).slice(0,[0,5,6,7][this.level]));for(const id of this.row){const p=this.ps[id];p.x=p.tx;p.y=p.ty;p.on=true;}};
 g.onView=function(v){
  const fl=this.fl=Math.round(v.H-v.bot);this.sy=40;this.by=86;/* a tablet has room for two strings of bigger prints */this.two=fl>420;this.pw=this.two?62:fl>340?43:38;this.max=Math.min(178,(fl-147)/1.13);this.x0=100;this.x1=548;
  if(this.ps){this.place();if(this.c)this.stand();/* a turned phone: they stand in their new places at once, not off the screen till they have walked there */for(const id of IDS){const p=this.ps[id];if(p.on&&!p.off){p.x=p.tx;p.y=p.ty;}}}if(this.fr)this.fr=null;if(this.fin)this.fin.stop();};
 /* everyone in the row, side by side; the taller the screen, the more they stand in front of and behind each other */
 g.size=function(id){const im=pic(FIG(id)),h=this.h*WHO[id].h;return {h,w:im?h*im.naturalWidth/im.naturalHeight:h*0.48};};
 g.line=function(ids){this.row=ids;this.place();};
 g.place=function(){
  const RATIO={lau:0.517,mrslee:0.465,ho:0.437,chen:0.42,yip:0.383,kwok:0.447,tam:0.432,'patient-w':0.63,wu:0.485,fong:0.472,chan:0.5,'patient-m':0.637},n=this.row.length,sum=this.row.reduce((a,id)=>a+RATIO[id]*WHO[id].h,0);
  const wide=this.x1-this.x0;this.h=Math.min(this.max,n?(wide-(n-1)*8)/sum:this.max);const gap=n>1?Math.min(34,(wide-sum*this.h)/(n-1)):0;let x=(this.x0+this.x1)/2-(sum*this.h+gap*(n-1))/2;const back=Math.min(16,6+(this.fl-288)*0.08);
  this.row.forEach((id,i)=>{const p=this.ps[id],w=RATIO[id]*WHO[id].h*this.h;p.tx=x+w/2;x+=w+gap;const up=this.q&&this.q.pair&&this.q.pair.indexOf(id)>=0;p.ty=this.fl-(this.fl>330?22:10)-(up?-6:i%2?back:back*0.4);});
  this.top=Math.min(...this.row.map(id=>this.ps[id].ty-this.h*WHO[id].h));};
 g.stand=function(){const p=this.ps[this.c];p.tx=Math.max(44,this.h*WHO[this.c].h*0.27+6);p.ty=this.fl-5;};

 /* ================= a question ================= */
 g.live=function(){const t=this.rt.turn;return this.ph==='ask'&&!!t&&!t.done&&!this.rt.ending;};
 g.entry=function(id){const w=this.rt.words.find(o=>o.id===id);if(w)return w;const o=Object.assign({},S.word(id));if(o.pic!==true)o.draw=S.hearIcon;return o;};
 /* who else in the crowd could be meant by the same word: the same kind of person; a brother or a sister may be a child too, and
    in level 1 nobody has to work out that an old man's son is a grown-up */
 const rival=(q,id,o)=>q.c!==o&&q.set.indexOf(o)<0&&(WHO[o].k===WHO[id].k||q.by&&((q.by[id]==='child'&&kid(o))||((/^(brother|sister)$/.test(q.by[id])||q.easy&&/^(son|daughter)$/.test(q.by[id]))&&man(o)===man(id)&&kid(o))));
 /* a rival is all right only when the customer says something that is not true of him */
 const clear=(q,id,o)=>!rival(q,id,o)||(q.tell.indexOf(id)>=0&&WHO[o].k===WHO[id].k&&WHO[o].d!==WHO[id].d);
 g.fits=function(q,row){if(q.pair)return row.every(o=>q.pair.indexOf(o)>=0||q.pair.every(id=>WHO[id].k!==WHO[o].k));/* only one pair of parents when "my parents" step up */return q.set.every(id=>row.every(o=>clear(q,id,o)));};
 g.words=q=>q.pair?[q.word]:[...new Set(Object.values(q.by))].concat(q.poss?[q.poss]:[],q.tell.map(id=>TELLS[WHO[id].d]));
 /* every question this level can ask for one word */
 g.about=function(w){
  const lv=this.level,out=[];
  for(const a of ASK){if(a.lv>lv)continue;const q={c:a.c,by:a.by,set:a.set,poss:a.poss,tell:[],lines:[a.s],easy:lv===1},more=shuffle(lv>1?a.set.filter(id=>alone(a,id)):[]);
   const has=more.find(id=>TELLS[WHO[id].d]===w);
   if(this.words(q).indexOf(w)<0&&!has)continue;if(has)q.tell.push(has);
   const n=lv===3?(Math.random()<0.4?2:1):Math.random()<0.5?1:0;for(const id of more)if(q.tell.length<n&&q.tell.indexOf(id)<0&&!(a.set.length>2&&q.tell.length))q.tell.push(id);
   q.tell.sort((x,y)=>a.set.indexOf(x)-a.set.indexOf(y));out.push(q);}
  for(const a of STEP){if(a.lv>lv)continue;const q={c:a.c,pair:a.pair,tell:[],word:w};
   if(a.one){const id=Object.keys(a.one).find(k=>a.one[k]===w);if(id){q.set=[id];q.lines=[a.s,ONE(w)];out.push(q);}continue;}
   if(w==='they'){q.set=a.pair.slice();q.lines=[a.s,WANT.they];out.push(q);}
   else if(w==='he'||w==='she'){q.set=[a.pair[w==='he'?0:1]];q.lines=[a.s,(lv===3?TAKE:WANT)[w]];out.push(q);}}
  return out;};
 g.ask=function(){
  const rt=this.rt,t=rt.nextTurn();if(!t){if(rt.noMore)this.finish();return;}
  let o=this.about(t.word.id);if(!o.length)o=this.about('son');if(t.demo&&o.some(q=>q.by&&q.set.length>1))o=o.filter(q=>q.by&&q.set.length>1);
  const key=q=>q.lines[0],few=q=>(this.used[key(q)]||0)*3+(q.c===this.c?2:0)+(this.level>1&&q.by&&q.set.length<2&&!q.tell.length?1.2:0)+(this.level===3&&q.by?q.set.length>2?-1.4:q.set.length<2?0.8:0:0)+Math.random();
  const q=this.q=o.map(q=>[few(q),q]).sort((a,b)=>a[0]-b[0])[0][1];this.used[key(q)]=(this.used[key(q)]||0)+1;
  if(q.by)q.lines=q.lines.concat(q.tell.map(says));q.v=WHO[q.c].v;q.say=q.lines.map(s=>[q.v,s]);
  this.crowd(q);while(rt.dir.met.length>10){const i=rt.dir.met.findIndex(m=>!rt.dir.miss[m.id]&&m!==t.word);if(i<0)break;rt.dir.met.splice(i,1);}
  this.ph='come';this.w=1.6;this.tries=0;this.show=0;this.bad=null;this.talk=null;this.sel=[];this.act=0;this.said=false;this.idle=0;this.sh=3;if(q.set.length>2)S.moreTime(t,1.2);};
 /* who stands there now: the right people side by side, someone to mix them up with, and most of those who were there before */
 g.crowd=function(q){
  const n=[0,5,6,7][this.level],core=q.pair||q.set,row=core.slice(),add=id=>{if(row.length<n&&id!==q.c&&row.indexOf(id)<0&&this.fits(q,[id])){row.push(id);return true;}return false;};
  /* someone of the same kind when the customer says more about them; then a man for a woman, a woman for a man */
  if(!q.pair)for(const id of q.tell)shuffle(IDS.filter(o=>WHO[o].k===WHO[id].k)).some(add);
  for(const id of core)shuffle(IDS.filter(o=>WHO[o].k[1]===WHO[id].k[1]&&man(o)!==man(id))).some(add);
  const here=shuffle(this.row.filter(id=>row.indexOf(id)<0)),gone=this.level===1?1:2;
  here.slice(gone).concat(shuffle(Object.keys(KIN[q.c])),shuffle(IDS.slice())).forEach(add);
  const block=shuffle(core.slice()),rest=shuffle(row.filter(id=>core.indexOf(id)<0)),at=Math.floor(Math.random()*(rest.length+1));
  this.set(q,rest.slice(0,at).concat(block,rest.slice(at)));};
 g.set=function(q,row){
  this.c=q.c;this.line(row);this.stand();const now=row.concat(q.c);
  for(const id of IDS){const p=this.ps[id],on=now.indexOf(id)>=0;if(on&&!p.on){p.on=true;p.x=p.tx>330?700:-60;p.y=p.ty-8;}else if(!on&&p.on){p.tx=p.x>330?720:-80;p.ty=this.fl-26;p.off=true;}if(on)p.off=false;}};
 /* people change places: two neighbours swap, those who belong together stay together */
 g.shift=function(){
  const core=this.q.pair||this.q.set,i=this.row.findIndex(id=>core.indexOf(id)>=0),u=[];this.row.forEach((id,j)=>{if(core.indexOf(id)<0)u.push([id]);else if(j===i)u.push(shuffle(this.row.slice(i,i+core.length)));});
  const a=Math.floor(Math.random()*(u.length-1));[u[a],u[a+1]]=[u[a+1],u[a]];this.line([].concat(...u));Sound.pop();};
 g.still=function(){return this.row.concat(this.c?[this.c]:[]).every(id=>{const p=this.ps[id];return Math.abs(p.x-p.tx)+Math.abs(p.y-p.ty)<3;});};
 g.speakQ=function(slow){S.speak(this.rt,this.q.say,slow);};
 g.onHear=function(){if(this.q&&this.ph==='ask')this.speakQ(true);};
 g.onHint=function(){if(!this.live())return;this.rt.hint();this.show=3;};
 g.words1=function(){return this.rt.written(this.rt.turn)||this.tries>0;};

 /* ================= the frame ================= */
 g.box=function(id){const p=this.ps[id],s=this.size(id);return {x:p.x-s.w/2,y:p.y-s.h,w:s.w,h:s.h,cx:p.x};};
 g.inFrame=function(id,f){const b=this.box(id),v=Math.min(f.y+f.h,b.y+b.h)-Math.max(f.y,b.y);return b.cx>=f.x&&b.cx<=f.x+f.w&&v>=b.h*0.34;};
 /* cut in half: half of them from side to side, or only the top of a head */
 g.edgeOf=function(id,f){const b=this.box(id),w=Math.min(b.w,b.h*0.46),k=(Math.min(f.x+f.w,b.cx+w/2)-Math.max(f.x,b.cx-w/2))/w,v=(Math.min(f.y+f.h,b.y+b.h)-Math.max(f.y,b.y))/b.h;return v>0.08&&(k>0.28&&k<0.72||v<0.34&&k>=0.72);};
 g.caught=function(f){return this.row.concat(this.c).filter(id=>this.inFrame(id,f));};
 const rect=h=>({x:Math.min(h.x0,h.x1),y:Math.min(h.y0,h.y1),w:Math.abs(h.x1-h.x0),h:Math.abs(h.y1-h.y0)});
 g.onDown=function(x,y){if(!this.live()||y<38)return false;this.sel=[];this.fr={x0:x,y0:y,x1:x,y1:y};this.n=0;Sound.pop();return true;};
 g.onMove=function(x,y){const f=this.fr;if(!f)return;const v=this.rt.vw;f.x1=Math.max(4-v.l,Math.min(636+v.r,x));f.y1=Math.max(40,Math.min(this.fl-3,y));const n=this.caught(rect(f)).length;if(n!==this.n){if(n>this.n)Sound.pick();this.n=n;}};
 g.onUp=function(x,y,cancel){const h=this.fr;this.fr=null;if(!h||cancel||!this.live())return;const f=rect(h);if(f.w<22||f.h<22){S.toast(this,'Drag a frame around them!',2.2);return;}this.learned=true;this.snap(f);};
 g.snap=function(f){
  const rt=this.rt,t=rt.turn,q=this.q,got=this.caught(f),miss=q.set.filter(id=>got.indexOf(id)<0),more=got.filter(id=>q.set.indexOf(id)<0);this.flash=1;this.hopP=0.3;this.click();
  if(!miss.length&&!more.length){this.right(f);return;}
  if(!got.length&&!q.set.some(id=>this.edgeOf(id,f))){rt.slip();this.pen(EMPTY);return;}
  if(miss.concat(more).every(id=>this.edgeOf(id,f))){rt.slip();this.pen(CUT);return;}
  /* the mistake: who was it, and which word was it */
  const kin=KIN[q.c]||{},x=more.find(id=>miss.some(m=>WHO[m].k[1]===WHO[id].k[1]))||more[0],b=this.box(x||got[0]||miss[0]);this.tries++;rt.fxWrong(b.cx,Math.max(128,b.y+16));this.bad={ids:more,t:2.6};
  const s=x?(!q.pair&&kin[x]?thats(q.c,kin[x]):NOT[WHO[x].k[0]]):kin[miss[0]]&&!q.pair?wheres(q.c,kin[miss[0]]):LOST;
  if(!t.missed&&!t.demo){const m=miss[0],same=m&&x&&WHO[m].k===WHO[x].k&&q.tell.indexOf(m)>=0,id=q.pair?q.word:same?TELLS[WHO[m].d]:m?q.by[m]:null,w=id&&S.word(id);
   if(w&&id!==t.word.id){t.word=this.entry(id);if(!rt.dir.met.some(o=>o.id===id))rt.dir.met.push(t.word);}rt.markMiss(t);}
  if(rt.failed||rt.ending){this.talk={s,t:3};S.speak(rt,[[PEN,s]]);return;}
  if(this.tries>1)this.show=4;this.talk={s,t:3.4};this.act=-0.6;S.speak(rt,[[PEN,s]].concat(q.say),this.tries>1);};
 g.click=()=>{Sound.tone(2400,0.03,'square',0.05);Sound.tone(900,0.05,'square',0.04,null,0.05);};
 g.pen=function(s){this.talk={s,t:2.6};this.act=-0.4;S.speak(this.rt,[[PEN,s]]);};
 g.right=function(f){
  const rt=this.rt,t=rt.turn,q=this.q;if(!t.missed&&!t.demo&&!t.hint)this.words(q).forEach(w=>{if(w!==t.word.id&&S.word(w))rt.test(w,true);});
  rt.fxRight(f.x+f.w/2,Math.max(124,f.y+8));if(t.special)rt.fxHearts(f.x+f.w/2,f.y+10);q.set.concat(q.c).forEach((id,i)=>{this.ps[id].hop=0.45+i*0.08;});
  this.develop(f);rt.endTurn();const s=NICE[q.set.length>1?'t':WHO[q.set[0]].k[0]];this.talk={s,t:9};this.ph='print';S.speak(rt,[[PEN,s]]);};
 g.onTimeUp=function(turn){
  this.fr=null;if(this.fin.busy())this.fin.stop();const bs=this.q.set.map(id=>this.box(id)),x=Math.min(...bs.map(b=>b.x)),y=Math.min(...bs.map(b=>b.y)),r=Math.max(...bs.map(b=>b.x+b.w)),f={x:x-4,y:y-6,w:r-x+8,h:this.fl-6-y};
  this.show=2;this.talk={s:LATE,t:9};this.ph='late';this.late=f;S.speak(this.rt,[[PEN,LATE]]);this.w=1.3;this.rt.endTurn(turn);};
 /* the print: the park behind them, and only the people she asked for */
 g.develop=function(f){
  const q=this.q,bs=q.set.map(id=>this.box(id)),l=Math.min(...bs.map(b=>b.x)),r=Math.max(...bs.map(b=>b.x+b.w)),top=Math.min(...bs.map(b=>b.y)),w=Math.max(r-l+18,this.h*(q.set.length>1?0.95:0.84)),h=w*0.75,x=(l+r)/2-w/2,y=Math.max(0,top-h*0.09),
   cv=document.createElement('canvas');cv.width=360;cv.height=270;const c=cv.getContext('2d'),k=360/w,b=this._back,v=this.rt.vw;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.fillStyle='#d9b98a';c.fillRect(0,0,360,270);
  if(b)c.drawImage(b.cv,(x+v.l)*v.S,y*v.S,w*v.S,h*v.S,0,0,360,270);
  c.setTransform(k,0,0,k,-x*k,-y*k);q.set.slice().sort((a,o)=>this.ps[a].y-this.ps[o].y).forEach(id=>{const o=this.box(id),im=pic(FIG(id));S.blob(c,o.cx,this.ps[id].y-2,o.w*0.42);if(im)c.drawImage(im,o.x,o.y,o.w,o.h);});
  c.setTransform(1,0,0,1,0,0);this.prints.push({cv,t:0,from:{x:f.x+f.w/2,y:f.y+f.h/2,w:Math.max(60,Math.min(f.w,190))},a:(Math.random()-0.5)*0.12,i:this.prints.length,up:0});};
 g.slot=function(i){const all=Math.max(12,this.prints.length),n=this.two?Math.ceil(all/2):all,m=this.two?54:32,x=m+(i%n)*((640-m*2)/(n-1)),row=this.two&&i>=n?1:0;return {x,y:this.sy+row*82+this.sag(x)+this.pw*0.43+6};};
 g.sag=x=>9*Math.sin(Math.PI*Math.max(0,Math.min(1,x/640)));

 g.finish=function(){if(this.over)return;this.over=true;this.c=null;this.q=null;this.ph='end';this.w=1.5;this.talk={s:END,t:99};this.row.forEach((id,i)=>{this.ps[id].hop=0.4+i*0.12;});S.speak(this.rt,[[PEN,END]]);};

 /* keys: person by person, then the camera */
 g.snapB=function(){return {id:'snap',x:255,y:this.fl-34,w:140,h:30};};
 g.targets=function(){if(!this.live()||this.fr)return [];const o=this.row.map(id=>{const b=this.box(id);return {id,x:b.x,y:b.y,w:Math.max(26,b.w),h:b.h};});if(this.sel.length)o.push(this.snapB());return o;};
 g.pick=function(id){
  if(!this.live())return;if(id!=='snap'){const i=this.sel.indexOf(id);if(i<0)this.sel.push(id);else this.sel.splice(i,1);Sound.pick();return;}
  const bs=this.sel.map(k=>this.box(k));if(!bs.length)return;const x=Math.min(...bs.map(b=>b.x)),y=Math.min(...bs.map(b=>b.y)),r=Math.max(...bs.map(b=>b.x+b.w));this.sel=[];this.learned=true;this.snap({x:x-3,y:y-5,w:r-x+6,h:this.fl-6-y});};

 /* ================= time ================= */
 g.update=function(dt){
  const rt=this.rt,sp=Math.max(0.8,rt.speed());S.toastStep(this,dt);if(this.flash>0)this.flash-=dt*3.2;if(this.hopP>0)this.hopP-=dt;if(this.show>0)this.show-=dt;if(this.bad&&(this.bad.t-=dt)<=0)this.bad=null;
  if(this.talk&&!(rt.talkT>0&&this.talk.t<99&&this.talk.t>3)){this.talk.t-=dt;if(this.talk.t<=0)this.talk=null;}
  for(const id of IDS){const p=this.ps[id];if(!p.on)continue;if(p.hop>0)p.hop-=dt;const dx=p.tx-p.x,dy=p.ty-p.y,d=Math.hypot(dx,dy);
   if(d>0.5){const m=Math.min(d,(p.off||Math.abs(dx)>260?300:190)*sp*dt);p.x+=dx/d*m;p.y+=dy/d*m;p.d+=m;}else{p.d=0;if(p.off){p.on=false;p.off=false;}}}
  for(const p of this.prints)if(p.t<9)p.t+=dt*(p.t>0.45&&p.t<1.5?sp:1);
  if(this.ph==='gap'){this.w-=dt;if(this.w<=0&&!rt.ending)this.ask();}
  else if(this.ph==='come'){this.w-=dt;const p=this.ps[this.c];if(this.w<=0||(Math.abs(p.x-p.tx)<4&&this.still())){this.ph='ask';if(this.q.pair)this.q.pair.forEach((id,i)=>{this.ps[id].hop=0.4+i*0.15;});this.speakQ(rt.turn.slow||rt.dir.slow);}}
  else if(this.ph==='ask'){
   if(this.live()){if(!(rt.talkT>0))this.idle+=dt;
    /* level 3: people don't stand still, and less and less so; never while she is drawing */
    if(this.level===3&&!this.fr&&!this.sel.length&&!this.fin.busy()&&!(rt.talkT>0)&&!(rt.lockT>0)&&!rt.turn.demo&&this.show<=0){this.sh-=dt*sp;if(this.sh<=0){this.sh=4.4;this.shift();}}}}
  else if(this.ph==='late'){if(!(rt.talkT>0)){this.w-=dt;if(this.w<=0){this.flash=1;this.click();this.develop(this.late);this.late=null;this.ph='print';}}}
  else if(this.ph==='print'){const p=this.prints[this.prints.length-1];if(p.t>1.9&&!(rt.talkT>0)){this.talk=null;this.ph='gap';this.w=0.15/sp;}}
  else if(this.ph==='end'){if(!(rt.talkT>0)){this.w-=dt;if(this.w<=0){this.ph='done';rt.endRound();}}}
  this.auto(dt);this.fin.step(dt);};
 /* the example and the checks: the same drag she makes */
 g.auto=function(dt){
  const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.talkT>0||rt.lockT>0||!this.still())return;
  this.act+=dt;if(this.act<(rt.turn.demo?0.7:0.5))return;this.act=0;let ids=this.q.set;
  if(rt.auto&&rt.err&&!rt.turn.demo&&Math.random()<rt.err){const i=this.row.findIndex(id=>ids.indexOf(id)>=0),e=i+ids.length;ids=Math.random()<0.4&&e<this.row.length?this.row.slice(i,e+1):[pick(this.row.filter(id=>this.q.set.indexOf(id)<0))];}
  const bs=ids.map(id=>this.box(id)),x=Math.min(...bs.map(b=>b.x))-3,y=Math.max(44,Math.min(...bs.map(b=>b.y))-6),r=Math.max(...bs.map(b=>b.x+b.w))+3;f.x=x-14;f.y=y-6;f.go([[x,y,0.15],[r,this.fl-7,0.35]],null,rt.turn.demo?230:420);};

 /* ================= the picture ================= */
 g.countPic=(c,x,y)=>{step(c,x,y+5,19,15,INK);step(c,x+5,y+2,9,6,INK);step(c,x+1,y+6,17,13,'#5a6b86');R(c,x+1,y+10,17,2,'#7f92b0');step(c,x+5,y+8,9,9,INK);step(c,x+6,y+9,7,7,'#cfeaf5');R(c,x+7,y+10,2,2,'#fff');R(c,x+14,y+7,3,2,GOLD);};
 /* a speech bubble over someone's head, one or two lines, its tail at tx */
 g.bubble=function(c,o){
  const rt=this.rt,ls=o.lines,f=o.p!=null,tw=ls.length?Math.max(...ls.map(s=>textW(c,s,14))):0,w=Math.round((ls.length?tw+36:34)+(f?20:0)),h=ls.length>1?42:27,x=Math.round(Math.max(6,Math.min(634-w,o.right?634-w:o.tx-26))),y=Math.round(Math.max(this.by,o.y-h)),n=Math.max(6,Math.min(30,Math.round(o.head-y-h-1))),tx=Math.max(x+14,Math.min(x+w-14,o.tx));
  rt.bubbles[ls.length?'text':'listen']=(rt.bubbles[ls.length?'text':'listen']|0)+1;panel(c,x,y,w,h,'#ffffff');for(let i=0;i<n;i++){const u=7*(1-i/n);R(c,tx-u,y+h-1.5+i,u*2,1.2,INK);if(u>1.8)R(c,tx-u+1.4,y+h-2+i,u*2-2.8,1.2,'#fff');}
  if(f)P.face(c,x+8+P.faceX(o.p,rt.t),y+5.5,o.p,15/13);P.speaker(c,x+w-18,y+8,o.on,rt.t);ls.forEach((s,i)=>text(c,s,x+8+(f?20:0),y+13+i*17,14,INK));};
 g.person=function(c,id,o){
  const p=this.ps[id],b=this.box(id),im=pic(FIG(id)),walk=p.d>0?Math.abs(Math.sin(p.d/11))*5:0,up=walk+(p.hop>0?Math.abs(Math.sin(p.hop*8))*9:0);S.blob(c,p.x,p.y-2,b.w*0.4);
  if(o.col){const e=edge(id,o.col);if(e){const k=b.h/e.h;c.globalAlpha=o.a||1;c.imageSmoothingEnabled=true;c.drawImage(e.cv,b.x-e.m*k,b.y-up-e.m*k,e.cv.width*k,e.cv.height*k);c.globalAlpha=1;}}
  if(im)S.cover(c,im,b.x,b.y-up,b.w,b.h);};
 g.print=function(c,cv,x,y,w,a,white){const q=PRINT(w);c.save();c.translate(x,y);c.rotate(a);c.globalAlpha=0.28;step(c,-q.w/2-q.b+2,-q.h/2-q.b+3,q.w+q.b*2,q.h+q.b+q.f,'#1a0c05');c.globalAlpha=1;
  R(c,-q.w/2-q.b-1,-q.h/2-q.b-1,q.w+q.b*2+2,q.h+q.b+q.f+2,INK);R(c,-q.w/2-q.b,-q.h/2-q.b,q.w+q.b*2,q.h+q.b+q.f,'#fffdf6');c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(cv,-q.w/2,-q.h/2,q.w,q.h);if(white>0){c.globalAlpha=Math.min(1,white);R(c,-q.w/2,-q.h/2,q.w,q.h,'#ffffff');c.globalAlpha=1;}c.imageSmoothingEnabled=false;c.restore();};
 g.string=function(c,t){
  const v=this.rt.vw,y=x=>this.sy+this.sag(x);for(let k=0;k<(this.two?2:1);k++){const o=k*82;c.lineWidth=3;c.strokeStyle='#4a2f1c';c.beginPath();c.moveTo(-v.l,y(0)+o);for(let x=0;x<=640;x+=20)c.lineTo(x,y(x)+o);c.lineTo(640+v.r,y(640)+o);c.stroke();c.lineWidth=1.2;c.strokeStyle='#d9b98a';c.stroke();}c.lineWidth=1;
  for(const p of this.prints){if(p.t<2)continue;const s=this.slot(p.i),a=p.a*0.5+Math.sin(t*1.6+p.i)*0.03;this.print(c,p.cv,s.x,s.y,this.pw,a,0);const py=Math.round(s.y-this.pw*0.43-9);R(c,s.x-3,py,6,12,INK);R(c,s.x-2,py+1,4,10,'#e8b566');}};
 g.draw=function(c,t){
  const rt=this.rt,v=rt.vw,fl=this.fl,q=this.q,turn=rt.turn;S.back(this,c,BG,{y:14,low:46});
  const f=this.fr?rect(this.fr):this.ph==='late'?this.late:null,lit=f?this.caught(f):this.sel,glow=0.55+0.45*Math.sin(t*8);
  /* the people, those at the back first; then whoever is asking, and Penny */
  const all=IDS.filter(id=>this.ps[id].on).sort((a,b)=>this.ps[a].y-this.ps[b].y);
  const pw=this.h*0.98,pi=pic(PENNY),px=596;
  for(const id of all){const bad=this.bad&&this.bad.ids.indexOf(id)>=0,on=lit.indexOf(id)>=0,sh=this.show>0&&q&&q.set.indexOf(id)>=0;this.person(c,id,bad?{col:'#e8443a'}:on?{col:'#ffe25a'}:sh?{col:'#ffe25a',a:glow}:{});}
  if(pi){const w=pw*pi.naturalWidth/pi.naturalHeight;S.blob(c,px,fl-6,w*0.4);S.cover(c,pi,px-w/2,fl-4-pw-(this.hopP>0?L.hopY(this.hopP):0),w,pw);}
  /* the light is going */
  const left=this.live()?S.left(rt):null,dk=left==null?0:Math.max(0,1-left/0.6);this.dk=(this.dk||0)+(dk-(this.dk||0))*0.06;
  if(this.dk>0.01){c.globalCompositeOperation='multiply';c.globalAlpha=this.dk*0.62;R(c,-v.l,0,Math.ceil(v.W),Math.ceil(v.H),'#6f5a9c');c.globalAlpha=1;c.globalCompositeOperation='source-over';}
  this.string(c,t);
  if(f)this.finder(c,f,v,lit.length);
  /* what they say */
  if(q&&this.c&&(this.ph==='ask'||this.ph==='late')){const b=this.box(this.c),s=this.words1()&&!(this.talk&&textW(c,q.lines[0],14)+textW(c,this.talk.s,14)>520);this.bubble(c,{tx:this.ps[this.c].x,y:Math.min(this.top,b.y)-7,head:b.y,lines:s?[q.lines[0]].concat(q.lines.length>1?[q.lines.slice(1).join(' ')]:[]):[],p:this.ph==='ask'?left:null,on:rt.speaking>0&&!(this.talk&&rt.speaking>0&&this.act<0)});}
  if(this.talk)this.bubble(c,{tx:px,y:Math.min(this.top,fl-4-pw)-7,head:fl-4-pw,lines:[this.talk.s],p:null,on:rt.speaking>0,right:true});
  if(this.sel.length&&this.live()){const b=this.snapB();panel(c,b.x,b.y,b.w,b.h,GOLD,{foot:'#d99a1c',lip:'#fff0b8'});text(c,'Take the photo',b.x+b.w/2,b.y+b.h/2-1,15,INK,'center');}
  if(!this.learned&&!this.sel.length&&!rt.isAuto()&&this.live()&&!this.fr&&this.idle>1.5)S.toastDraw(c,{_tt:1,_ts:'Drag a frame around them.'},324,fl-30);else S.toastDraw(c,this,324,fl-30);
  /* the flash, and the new print on its way to the string */
  if(this.flash>0){c.globalAlpha=Math.min(1,this.flash)*0.85;R(c,-v.l,0,Math.ceil(v.W),Math.ceil(v.H),'#fffdf2');c.globalAlpha=1;}
  const p=this.prints[this.prints.length-1];if(p&&p.t<2){const s=this.slot(p.i),big=Math.min(210,150+(fl-288)*0.4),my=fl/2+8,a=ease(p.t/0.45),b=ease((p.t-1.5)/0.5),x=mix(mix(p.from.x,320,a),s.x,b),y=mix(mix(p.from.y,my,a),s.y,b);this.print(c,p.cv,x,y,mix(mix(p.from.w,big,a),this.pw,b),p.a*(1-b)*a,1.2-p.t*1.6);}
  this.fin.draw(c);};
 /* the camera's frame: the rest of the park goes dim, four white corners */
 g.finder=function(c,f,v){
  const x=f.x,y=f.y,r=x+f.w,b=y+f.h;c.globalAlpha=0.36*Math.min(1,f.w*f.h/5000);const D='#1d1009';R(c,-v.l,0,Math.ceil(v.W),y,D);R(c,-v.l,b,Math.ceil(v.W),v.H-b,D);R(c,-v.l,y,x+v.l,f.h,D);R(c,r,y,640+v.r-r+2,f.h,D);c.globalAlpha=1;
  c.strokeStyle='rgba(255,255,255,0.75)';c.lineWidth=1.5;c.strokeRect(x,y,f.w,f.h);const m=Math.min(20,f.w/3,f.h/3);for(const [w,col] of[[8,INK],[4.5,'#ffffff']]){c.lineWidth=w;c.strokeStyle=col;c.lineCap='square';c.beginPath();for(const [a,d,sx,sy] of[[x,y,1,1],[r,y,-1,1],[x,b,1,-1],[r,b,-1,-1]]){c.moveTo(a+sx*m,d);c.lineTo(a,d);c.lineTo(a,d+sy*m);}c.stroke();}c.lineWidth=1;c.lineCap='butt';};

 /* every line this game can say, for the voice list (game/tools/minigame-lines.js) */
 g.allLines=function(){
  const seen={},out=[],add=(v,s)=>{const k=v+'|'+s;if(!seen[k]){seen[k]=1;out.push([v,s]);}};
  ASK.forEach(q=>{const v=WHO[q.c].v;add(v,q.s);q.set.forEach(id=>{if(alone(q,id))add(v,says(id));});});
  STEP.forEach(q=>{const v=WHO[q.c].v;add(v,q.s);(q.one?Object.values(q.one).filter(w=>w!=='old').map(ONE):Object.values(WANT).concat(Object.values(TAKE))).forEach(s=>add(v,s));});
  for(const c in KIN)Object.values(KIN[c]).forEach(w=>{add(PEN,thats(c,w));add(PEN,wheres(c,w));});
  Object.values(NOT).concat(Object.values(NICE),[LOST,EMPTY,CUT,LATE,END]).forEach(s=>add(PEN,s));return out;};
 return g;
});
})();
