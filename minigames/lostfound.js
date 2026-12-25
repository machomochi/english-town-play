/* EnglishTown mini-game: Lost and Found (June, the lost property counter of the Sun, Shanghai 1937). Her job at the store: people
   come to the counter and say what they lost. Behind her is a big cabinet of lost things, and many look alike: she taps a thing to
   look (a bag or a box opens and shows what is in it, an umbrella goes up), then drags the right one over the counter: "Is this it?"
   Some people tell her everything ("I lost my bag. It's small. My towel is in it."). The others only say what it is, and she has to
   ask: the question lies in two torn halves on the ledger ("What" + "is in it?"), and the right halves join up.
     - Every wrong thing on the shelf differs from the right one in one or two real ways, and the person says which way ("The same,
       but another colour."). The first wrong thing costs time and the coin, the second a heart; a thing of another kind a heart at once.
     - A wrong question ("What it is?", "What in it?") gets "Sorry?" and costs a heart, once a customer. A good question that doesn't
       help gets a true answer ("I don't know! It's lost!") and costs time.
   The things on the shelf stay there from one person to the next, so what she saw in a box helps her later.
   Special moment: someone has lost her cat, and one of the boxes moves.
   Levels: 1 written, half of them she asks; 2 written in the first half, more halves, tags with the floor and the day; 3 voice only,
   two questions for one thing.
   Pictures: tools/draft/june/lostfound.py. Needs minigames.js, parts.js and stage.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,INK,GOLD,RED}=P;
const A='assets/world/',C='assets/characters/',WALL=A+'june-lostfound.png',BITS=A+'june-lostfound-bits.png',HER='nar',MA='shma',GREEN='#2f9e68';
/* the bits on the sheet: x, y, width, height, and where they lie from the thing's own corner (printed by lostfound.py) */
const B={'bag-black-b-back':[258,480,56,27,0,-18],'bag-black-b-front':[524,326,58,39,-1,-1],'bag-black-b-shut':[309,272,58,49,-1,-11],'bag-black-s-back':[219,480,38,27,0,-18],'bag-black-s-front':[408,449,40,29,-1,-1],'bag-black-s-shut':[483,326,40,39,-1,-11],'bag-blue-b-back':[546,480,56,27,0,-18],'bag-blue-b-front':[200,373,58,39,-1,-1],'bag-blue-b-shut':[486,272,58,49,-1,-11],'bag-blue-s-back':[507,480,38,27,0,-18],'bag-blue-s-front':[531,449,40,29,-1,-1],'bag-blue-s-shut':[159,373,40,39,-1,-11],'bag-brown-b-back':[162,480,56,27,0,-18],'bag-brown-b-front':[424,326,58,39,-1,-1],'bag-brown-b-shut':[250,272,58,49,-1,-11],'bag-brown-s-back':[123,480,38,27,0,-18],'bag-brown-s-front':[367,449,40,29,-1,-1],'bag-brown-s-shut':[383,326,40,39,-1,-11],'bag-green-b-back':[450,480,56,27,0,-18],'bag-green-b-front':[100,373,58,39,-1,-1],'bag-green-b-shut':[427,272,58,49,-1,-11],'bag-green-s-back':[411,480,38,27,0,-18],'bag-green-s-front':[490,449,40,29,-1,-1],'bag-green-s-shut':[59,373,40,39,-1,-11],'bag-red-b-back':[354,480,56,27,0,-18],'bag-red-b-front':[0,373,58,39,-1,-1],'bag-red-b-shut':[368,272,58,49,-1,-11],'bag-red-s-back':[315,480,38,27,0,-18],'bag-red-s-front':[449,449,40,29,-1,-1],'bag-red-s-shut':[583,326,40,39,-1,-11],'bell':[603,480,24,22,-12,-21],'board':[156,510,392,15,-1,-1],'box-blue-b-back':[102,449,60,30,-2,-20],'box-blue-b-front':[484,373,58,35,-1,8],'box-blue-b-shut':[169,326,60,44,-2,-1],'box-blue-s-back':[61,449,40,30,-2,-20],'box-blue-s-front':[39,510,38,20,-1,8],'box-blue-s-shut':[0,480,40,29,-2,-1],'box-green-b-back':[306,449,60,30,-2,-20],'box-green-b-front':[0,413,58,35,-1,8],'box-green-b-shut':[291,326,60,44,-2,-1],'box-green-s-back':[265,449,40,30,-2,-20],'box-green-s-front':[117,510,38,20,-1,8],'box-green-s-shut':[82,480,40,29,-2,-1],'box-red-b-back':[0,449,60,30,-2,-20],'box-red-b-front':[425,373,58,35,-1,8],'box-red-b-shut':[108,326,60,44,-2,-1],'box-red-s-back':[579,413,40,30,-2,-20],'box-red-s-front':[0,510,38,20,-1,8],'box-red-s-shut':[572,449,40,29,-2,-1],'box-yellow-b-back':[204,449,60,30,-2,-20],'box-yellow-b-front':[543,373,58,35,-1,8],'box-yellow-b-shut':[230,326,60,44,-2,-1],'box-yellow-s-back':[163,449,40,30,-2,-20],'box-yellow-s-front':[78,510,38,20,-1,8],'box-yellow-s-shut':[41,480,40,29,-2,-1],'counter':[0,0,83,152,-1,-1],'desk':[84,0,320,90,0,0],'hat-girl-blue':[128,413,39,34,-1,-1],'hat-girl-brown':[88,413,39,34,-1,-1],'hat-lady-blue':[246,413,55,33,-1,-1],'hat-lady-brown':[190,413,55,33,-1,-1],'hat-man-black':[464,413,53,32,-1,-1],'hat-man-blue':[356,413,53,32,-1,-1],'hat-man-brown':[302,413,53,32,-1,-1],'hat-man-grey':[410,413,53,32,-1,-1],'in-brush':[409,373,15,36,-1,-1],'in-kitten':[352,326,30,43,-1,-1],'in-paper':[59,413,28,35,-1,-1],'in-penb':[179,413,10,34,-1,-1],'in-penr':[168,413,10,34,-1,-1],'in-soap':[547,413,31,31,-2,-4],'in-towel':[518,413,28,32,-1,-1],'ledger':[0,215,618,56,-1,-1],'train-blue':[309,373,49,37,-1,-3],'train-green':[359,373,49,37,-1,-3],'train-red':[259,373,49,37,-1,-3],'umb-black-b-open':[0,153,69,61,-1,-6],'umb-black-b-shut':[278,153,45,59,4,-17],'umb-black-s-open':[150,272,49,53,-1,-6],'umb-black-s-shut':[36,326,35,46,4,-17],'umb-blue-b-open':[475,0,69,61,-1,-6],'umb-blue-b-shut':[186,153,45,59,4,-17],'umb-blue-s-open':[50,272,49,53,-1,-6],'umb-blue-s-shut':[581,272,35,46,4,-17],'umb-green-b-open':[545,0,69,61,-1,-6],'umb-green-b-shut':[232,153,45,59,4,-17],'umb-green-s-open':[100,272,49,53,-1,-6],'umb-green-s-shut':[0,326,35,46,4,-17],'umb-red-b-open':[405,0,69,61,-1,-6],'umb-red-b-shut':[140,153,45,59,4,-17],'umb-red-s-open':[0,272,49,53,-1,-6],'umb-red-s-shut':[545,272,35,46,4,-17],'umb-yellow-b-open':[70,153,69,61,-1,-6],'umb-yellow-b-shut':[324,153,45,59,4,-17],'umb-yellow-s-open':[200,272,49,53,-1,-6],'umb-yellow-s-shut':[72,326,35,46,4,-17]};

/* ---------------- the people and what they lost ----------------
   v the voice, p who it may be, w the words it is about, o what they say first, T the thing, f what they know: [which way, the line],
   a what she may have to ask for, tw the things that look like it, hold the thing in their hand, lv the lowest level.
   Ways: z size, c colour, in what is in it, who whose, fl the floor and day the day on its tag, as the same as the thing they hold */
const CS=[
 {v:'shlady1',p:['shlady1','shlady3'],w:'towel bag lost small',o:'I lost my bag.',T:{t:'bag',c:'brown',z:'s',in:['towel']},f:[['z',"It's small."],['in','My towel is in it.']],a:['in'],tw:[{in:['paper']},{in:['soap']},{z:'b'}]},
 {v:'shlady1',p:['shlady1'],w:'same umbrella',o:'I lost my umbrella.',T:{t:'umb',c:'green',z:'b'},f:[['c',"It's the same colour as my dress."]],a:['c'],tw:[{c:'blue'},{c:'red'},{c:'black'}]},
 {v:'shlady1',p:['shlady3','shlady1'],w:'box pen lost',o:'I lost a box.',T:{t:'box',c:'red',z:'s',in:['penb']},f:[['c',"It's red."],['in','My pen is in it.']],a:['in','c'],tw:[{c:'blue'},{in:['paper']},{in:['soap']}]},
 {v:'shlady2',p:['shlady2'],w:'hat lost',o:'I lost a hat.',T:{t:'hat',c:'brown',who:'girl'},f:[['c',"It's brown."],['who',"It's my daughter's."]],a:['who'],tw:[{who:'lady'},{who:'man'},{c:'blue'}]},
 {v:'shlady2',p:['shlady2'],w:'different pen bag',o:'I lost my bag.',T:{t:'bag',c:'red',z:'b',in:['penr','penb']},f:[['in','My two pens are in it.'],['in2',"They're different colours."]],a:['in'],tw:[{in:['penb','penb']},{in:['paper','penr']},{in:['towel']}]},
 {v:'shlady2',p:['shlady2'],w:'paper box big',o:'I lost a box.',T:{t:'box',c:'yellow',z:'b',in:['paper']},f:[['z',"It's big."],['in','My papers are in it.']],a:['in','z'],tw:[{in:['towel']},{in:['brush']},{z:'s'}]},
 {v:'shman1',p:['shman1','shman2'],w:'another umbrella',o:'I lost another umbrella!',T:{t:'umb',c:'black',z:'b'},f:[['c',"It's black."]],a:['c'],tw:[{c:'blue'},{c:'red'},{c:'green'}]},
 {v:'shman1',p:['shman1'],w:'pen bag',o:'I lost my bag.',T:{t:'bag',c:'black',z:'b',in:['penr']},f:[['c',"It's black."],['in','My pen is in it.']],a:['in','c'],tw:[{in:['paper']},{in:['towel']},{c:'brown'}]},
 {v:'shman1',p:['shman2'],w:'lost hat',lv:2,o:'I lost my hat.',T:{t:'hat',c:'grey',who:'man',fl:2},f:[['c',"It's grey."],['fl','I lost it on the second floor.']],a:['c'],tw:[{fl:3},{fl:5},{c:'blue'}]},
 {v:'shman3',p:['shman3','shshum'],w:'hat lost',lv:2,o:'I lost my hat.',T:{t:'hat',c:'black',who:'man',day:5},f:[['c',"It's black."],['day','I come here every Friday.']],a:['day'],tw:[{day:1},{day:7},{c:'brown'}]},
 {v:'shman3',p:['shman3'],w:'same box',o:'I lost a box.',hold:{t:'box',c:'blue',z:'b'},T:{t:'box',c:'blue',z:'b',in:['soap']},f:[['as',"It's the same as this one."]],a:[],tw:[{z:'s'},{c:'green'},{c:'yellow'}]},
 {v:'shman3',p:['shshum'],w:'different box',o:'I lost a box.',hold:{t:'box',c:'red',z:'s'},T:{t:'box',c:'green',z:'s',in:['paper']},f:[['z',"It's the same size as this one."],['nc',"But it's a different colour."]],a:[],tw:[{c:'red'},{c:'red',z:'b'},{z:'b'}]},
 {v:'shboy1',p:['shboy1','shboy2'],w:'train lost',o:'I lost my train!',T:{t:'train',c:'red'},f:[['c',"It's red."]],a:['c'],tw:[{c:'blue'},{c:'green'}]},
 {v:'shboy1',p:['shboy2'],w:'toothbrush soap another',o:"I lost my mum's bag.",T:{t:'bag',c:'green',z:'b',in:['brush']},f:[['c',"It's green."],['in','Her toothbrush is in it.']],a:['in'],tw:[{in:['soap']},{in:['towel']},{c:'red'}]},
 {v:'shboy1',p:['shboy1'],w:'small umbrella lost',o:'I lost my umbrella!',T:{t:'umb',c:'yellow',z:'s'},f:[['z',"It's small."],['c',"It's yellow."]],a:['c','z'],tw:[{z:'b'},{c:'red'},{c:'blue'}]},
 {v:'shlady1',p:['shlady3'],w:'',cat:1,o:'I lost my cat!',T:{t:'box',c:'yellow',z:'b',in:['kitten']},f:[['cat',"She's white."],['cat','She likes boxes.']],a:[],tw:[{in:['soap'],c:'blue'},{in:['towel'],c:'red'},{in:['paper'],c:'green'}]}];
const V={shlady1:{yes:'Yes! Thank you so much!',c:'The same, but another colour.',z:'The same, but a different size.',o:"No, that's a different one.",sorry:'Sorry?',idk:"I don't know! It's lost!"},
 shlady2:{yes:"Yes, that's mine! Thank you!",c:"It's the same, but another colour.",z:"It's the same, but a different size.",o:'No, another one, please.',sorry:'Sorry?',idk:"I don't know. It's lost."},
 shman1:{yes:"That's the one! Thank you, miss!",c:'The same, but another colour.',z:'The same, but a different size.',o:"No, that's a different one, miss.",sorry:'Sorry, miss?',idk:"I don't know, miss. It's lost!"},
 shman3:{yes:"Yes! That's mine. Thank you, miss.",c:'The same, but another colour.',z:'The same, but a different size.',o:"No, that isn't mine, miss.",sorry:'Sorry, miss?',idk:"I don't know. I'm old!"},
 shboy1:{yes:'Yes! Thank you, miss!',c:"No, it's another colour!",z:"No, it's a different size!",o:"No, that's a different one!",sorry:'Sorry?',idk:"I don't know! It's lost!"}};
const THIS='Is this it?',END=['Everyone is happy.','Good work today!'];
/* her questions: two halves each. LX, RX the halves that don't fit, the most useful first */
const Q={c:['What colour','is it?'],z:['How big','is it?'],who:['Whose','is it?'],in:['What','is in it?'],day:['When','do you come here?']},
 LX={c:['Where','What','Who','When'],z:['Where','What','Who','When'],who:['Who','Where','When'],in:['Where','Who','When'],day:['Where','What']},
 RX={c:['it is?','it?'],z:['it is?','it?'],who:['it is?','it?'],in:['in it?','is it?'],day:['you come here?','are you come here?']};
const JOB={'is it?':{'What colour':'c','How big':'z',Whose:'who',Where:'where',What:'what'},'is in it?':{What:'in'},'do you come here?':{When:'day'}};
const judge=(l,r)=>(JOB[r]&&JOB[r][l])||'wrong';
const TY={bag:'bag',box:'box',umb:'umbrella',hat:'hat',train:'train'},DAY=['','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const WORDS=['another','different','same','box','paper','pen','towel','lost','soap','toothbrush','train','umbrella','hat','bag','small','big'];

/* ---------------- things ---------------- */
const keyOf=o=>o.t==='hat'?'hat-'+o.who+'-'+o.c:o.t==='train'?'train-'+o.c:o.t+'-'+o.c+'-'+o.z,opens=o=>o.t==='bag'||o.t==='box';
const fam=s=>s.replace(/^pen.$/,'pen'),full=o=>Object.assign({fl:1+Math.floor(Math.random()*5),day:1+Math.floor(Math.random()*7)},opens(o)&&!o.in?{in:[pick(['towel','paper','soap','brush'])]}:{},o);
/* is this true of that thing? */
const says=(o,cs,way)=>{const T=cs.T,i=o.in||[];if(o.t!==T.t)return false;if(way==='as')return o.c===cs.hold.c&&o.z===cs.hold.z;if(way==='nc')return o.c!==cs.hold.c;if(way==='cat')return i[0]==='kitten';
 if(way==='in2')return i.length===2&&i[0]!==i[1];if(way==='in')return T.in.length>1?i.filter(x=>fam(x)==='pen').length===2:i.some(x=>fam(x)===fam(T.in[0]));return o[way]===T[way];};
const fits=(o,cs)=>o.t===cs.T.t&&cs.f.every(f=>says(o,cs,f[0]));
const sameThing=(a,b)=>keyOf(a)===keyOf(b)&&String(a.in||'')===String(b.in||'');

MiniGames.titles.lostfound='Lost and Found';
MiniGames.register('lostfound',function(){
 const g={view:{minH:288},cfg:{warm:2,rush:2},rulebook:true,controls:'tap',clock:[0,40,36,34],minWords:4,maxWords:8,title:'LOST AND FOUND',capX:374,outro:true,voice:MA,
  card:{host:'Mr Ma',face:'assets/characters/face-shma.png',who:MA,goal:'Listen and ask. Find the right thing!'}};
 g.makeWords=function(list,ctx,opts){const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1));this.cfg={warm:2,rush:[0,2,3,4][lv]};return S.take(list,ctx,{only:w=>WORDS.indexOf(w.id)>=0,n:8,month:6});};
 g.init=function(rt){this.rt=rt;S.preload([WALL,BITS].concat(...['shuniform',MA,...new Set([].concat(...CS.map(c=>c.p)))].map(S.hostPics)));
  this.ph='gap';this.w=0.5;this.slots=[];this.cs=null;this.used={};this.kinds={};this.last=null;this.lastP='';this.man=null;this.gone=null;this.open=null;this.openT=0;this.held=null;this.on=null;this.fly=[];this.chips=[];this.sel={};this.join=null;this.need=[];this.told=[];this.asks=0;this.n=0;
  this.done=[];this.talk=null;this.dim=null;this.bads=0;this.nod=0;this.shakeT=0;this.pass=null;this.passT=2;this.dragged=0;this.asked=0;this.fin=new S.Finger(this);this.act=0;this.plan=null;this.herRow=2;this.onView(rt.vw);};
 /* every word once before any comes twice; the shelf is full before the doors open */
 g.begin=function(){const q=this.rt.dir.q,use={},W0=this.rt.words;for(const it of q){if(!it.demo&&use[it.word.id]){const o=W0.find(w=>!use[w.id]);if(o)it.word=o;}use[it.word.id]=(use[it.word.id]||0)+1;}
  this.next=q.slice(0,4).map((x,i)=>this.choose(x.word.id,i===0));this.next.forEach(c=>this.stock(c,true));this.fill();this.slots.forEach(s=>{if(s.o)s.o.pop=1;});this.ph='gap';this.w=0.3;};

 /* ---------- where things are ---------- */
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),t=v.top,k=Math.max(0,Math.min(1,(fl-296)/184));this.dh=Math.round(62+k*24);this.T=fl-this.dh;const T=this.T;this.ly=T+Math.round(7+k*10);
  const n=this.rows=fl>430?4:3,m=this.cols=n>3?5:6,y0=40+t,rh=(T+3-y0)/n,cw=382/m;this.bys=[];for(let i=1;i<=n;i++)this.bys.push(Math.round(y0+rh*i)-13);this.rh=rh;this.cw=cw;
  /* a new screen size keeps the same places (and what lies in them): this.right and this.mine point at them */
  const old=this.slots||[],N=n*m,mine=this.mine||[];this.slots=[];for(let i=0;i<N;i++)this.slots.push(Object.assign(old[i]||{o:null},{i,x:Math.round(12+cw*(i%m+0.5)),y:this.bys[Math.floor(i/m)]}));
  old.slice(N).forEach(s=>{const need=mine.indexOf(s)>=0;if(!s.o&&!need)return;const e=this.slots.find(q=>!q.o)||(need&&this.slots.find(q=>mine.indexOf(q)<0));if(!e)return;const x=e.i;this.slots[x]=Object.assign(s,{i:x,x:e.x,y:e.y});});
  this.fy=T+58;this.hx=441;this.px=598;this.ct={x:474,y:T-45};this.mat={x:515,y:T-34};this.lay();};
 g.cell=function(s){return {x:s.x-this.cw/2+1,y:s.y-Math.min(56,this.rh-10),w:this.cw-2,h:Math.min(56,this.rh-10)+8};};

 /* ---------- the shelf ---------- */
 g.find=function(o,taken){return this.slots.find(s=>s.o&&taken.indexOf(s)<0&&sameThing(s.o,o)&&(!o.fl||s.o.fl===o.fl)&&(!o.day||s.o.day===o.day));};
 g.keepers=function(){const k=[];(this.next||[]).concat(this.cs?[this.cs]:[]).forEach(c=>{[c.T].concat(c.tw.map(x=>Object.assign({},c.T,x))).forEach(o=>{const s=this.find(o,k);if(s)k.push(s);});});return k;};
 g.put=function(o,keep){const free=shuffle(this.slots.filter(s=>!s.o)),s=free[0]||shuffle(this.slots.filter(q=>keep.indexOf(q)<0))[0]||null;if(!s)return null;s.o=full(o);s.o.pop=0.01+Math.random()*-0.3;return s;};
 /* everything this customer needs: the right thing, and the ones that look like it. Nothing else may be true of what they say */
 g.stock=function(cs){const keep=this.keepers(),mine=[];[cs.T].concat(cs.tw.map(x=>Object.assign({},cs.T,x))).forEach((o,i)=>{let s=this.find(o,mine);if(!s)s=this.put(o,keep.concat(mine));if(s){mine.push(s);if(i===0)this.right=s;}});
  for(const s of this.slots)if(s.o&&s!==this.right&&fits(s.o,cs))s.o=null;return mine;};
 g.fill=function(){const cs=this.cs;for(const s of this.slots){if(s.o)continue;for(let k=0;k<20;k++){const n=t=>this.slots.filter(q=>q.o&&q.o.t===t).length,few=Object.keys(TY).filter(t=>n(t)<(t==='train'?2:3)),l=CS.filter(x=>!x.cat&&(k>12||!few.length||few.indexOf(x.T.t)>=0)),c=pick(l),o=full(Object.assign({},c.T,Math.random()<0.6?pick(c.tw):{}));if((cs&&fits(o,cs))||(this.next||[]).some(n=>n&&fits(o,n))||this.slots.some(q=>q.o&&sameThing(q.o,o)))continue;s.o=o;o.pop=0.01-Math.random()*0.3;break;}}};

 /* ---------- a customer ---------- */
 g.choose=function(id,demo){const lv=this.level,ok=c=>!c.cat&&(c.lv||1)<=lv&&(!demo||(c.a[0]==='in'&&c.f.length===2&&c.f[1][0]==='in'));let l=CS.filter(c=>ok(c)&&c.w.split(' ').indexOf(id)>=0);if(!l.length)l=CS.filter(ok);
  let b=null,bs=1e9;for(const c of shuffle(l)){const s=(this.used[CS.indexOf(c)]||0)*4+(this.kinds[c.T.t]||0)*1.5+(this.last&&this.last.v===c.v?1:0)+(this.last&&this.last.T.t===c.T.t?1:0);if(s<bs){bs=s;b=c;}}this.used[CS.indexOf(b)]=(this.used[CS.indexOf(b)]||0)+1;this.kinds[b.T.t]=(this.kinds[b.T.t]||0)+1;this.last=b;return b;};
 g.turnOn=function(){const rt=this.rt,t=rt.nextTurn();if(!t){this.finish();return;}
  const first=this.n===0?this.next.shift():null,bw=rt.words.find(w=>w.id==='box');let cs=null;
  if(t.special&&bw){cs=CS.find(c=>c.cat);t.word=bw;}else{const l=(this.next||[]).findIndex(c=>c&&c.w.split(' ').indexOf(t.word.id)>=0);cs=first||(l>=0?this.next.splice(l,1)[0]:this.choose(t.word.id,false));}
  this.n++;this.cs=cs;const mine=this.stock(cs);this.fill();this.mine=mine;
  const lv=t.demo?1:this.level,ask=cs.a.length>0&&(t.demo||cs.f.length<2&&lv>1||(this.asks<=(this.n-1)*[0,0.45,0.6,0.7][lv]));if(ask&&!t.demo)this.asks++;
  this.need=ask?(lv>2?cs.a.slice(0,2):[t.demo?cs.a[0]:pick(cs.a)]):[];this.told=cs.f.filter(f=>this.need.indexOf(f[0].replace('2',''))<0);
  const p=cs.p.find(w=>w!==this.lastP)||cs.p[0];this.lastP=p;this.man={who:p,x:760,row:1,carry:cs.hold?full(cs.hold):null};this.open=null;this.on=null;this.dim=null;this.bads=0;this.plan=null;this.act=0;this.chips=[];this.sel={};this.join=null;this.talk=null;this.wig=1.2;this.ph='enter';};
 g.lines=function(){const cs=this.cs;return cs?[cs.o].concat(this.told.map(f=>f[1])):[];};
 g.tell=function(){this.nod=0.3;S.speak(this.rt,this.lines().map(s=>[this.cs.v,s]),this.rt.turn.slow||this.rt.dir.slow);};
 g.begins=function(){P.bell();this.ph=this.need.length?'ask':'find';if(this.need.length)this.deal(this.need[0]);this.tell();};
 g.deal=function(w){const lv=this.rt.turn.demo?1:this.level,long=w==='day',ls=shuffle([Q[w][0]].concat(LX[w].slice(0,long?2:[0,2,2,3][lv]))),rs=shuffle([Q[w][1]].concat(RX[w].slice(0,[0,1,2,2][lv])));
  this.sel={};this.join=null;this.miss=0;this.chips=ls.map((s,i)=>({s,side:'l',i,late:0.1+i*0.08})).concat(rs.map((s,i)=>({s,side:'r',i,late:0.35+i*0.08})));this.lay(true);};
 g.lay=function(now){const l=this.chips||[];if(!l.length||!this.rt)return;const c=this.rt.c,h=42,y=this.ly+5;let z=18,pad=30,gap=9,mid=26,w=0;for(const o of[[19,32,11,34],[18,28,10,28],[17,24,8,24],[16,22,7,20],[15,20,6,18],[14,17,5,16]]){[z,pad,gap,mid]=o;w=l.reduce((a,q)=>a+textW(c,q.s,z)+pad,0)+gap*(l.length-2)+mid;if(w<=596)break;}
  this.cz=z;let x=Math.round(320-w/2);l.forEach((q,i)=>{if(i)x+=q.side!==l[i-1].side?mid:gap;q.w=textW(c,q.s,z)+pad;q.h=h;q.hx=x;q.hy=y;x+=q.w;if(now){q.x=q.hx;q.y=this.fl+20;}});};
 g.live=function(){const rt=this.rt,t=rt.turn;return (this.ph==='ask'||this.ph==='find')&&!!t&&!t.done&&!t.timeUp&&!(rt.lockT>0)&&!this.join;};
 g.onHear=function(){if(this.cs&&(this.ph==='ask'||this.ph==='find')){this.talk=null;this.tell();}};
 /* the hint: which two halves; or only two things stay lit, and the words are written */
 g.onHint=function(){if(!this.live())return;this.rt.hint();if(this.ph==='ask')this.show=3;else this.dimAll();};
 g.dimAll=function(){const o=this.mine.filter(s=>s!==this.right&&s.o&&s.o.t===this.cs.T.t&&!s.bad);this.dim=[this.right].concat(shuffle(o).slice(0,1));this.open=null;};

 /* ---------- asking ---------- */
 g.tapChip=function(q){const o=this.sel[q.side];if(o===q){this.sel[q.side]=null;Sound.pop();return;}this.sel[q.side]=q;Sound.pick();this.show=0;if(this.sel.l&&this.sel.r){this.join={l:this.sel.l,r:this.sel.r,t:0};Sound.place();}};
 g.askNow=function(){const j=this.join,cs=this.cs,rt=this.rt,s=j.l.s+' '+j.r.s,v=judge(j.l.s,j.r.s);if(v==='wrong'){this.askWrong(j);return;}
  this.talk={by:'her',s};S.speak(rt,[[HER,s]]);this.wait('said',0.1,()=>{const k=this.need.indexOf(v);if(k>=0){this.need.splice(k,1);const f=cs.f.filter(x=>x[0].replace('2','')===v);this.told=this.told.concat(f);this.asked++;rt.fxRight(this.px-20,this.fy-150);
    this.join=null;this.chips.forEach(q=>{q.away=1;});this.talk={by:'w',ls:f.map(x=>x[1])};this.nod=0.3;S.speak(rt,f.map(x=>[cs.v,x[1]]),rt.dir.slow);if(this.need.length)this.deal(this.need[0]);this.ph=this.need.length?'ask':'find';this.act=0;return;}
   /* a good question, a true answer, and it doesn't help */
   rt.slip();const known=cs.f.filter(x=>x[0]===v)[0],a=v==='where'?V[cs.v].idk:known?known[1]:cs.o;Sound.tone(420,0.12,'triangle',0.06);Sound.tone(330,0.16,'triangle',0.05,null,0.1);this.talk={by:'w',ls:[a],any:1};this.nod=0.3;S.speak(rt,[[cs.v,a]]);
   this.wait('said',0.5,()=>{if(j.l.s!==Q[this.need[0]][0])j.l.away=1;else if(j.r.s!==Q[this.need[0]][1])j.r.away=1;this.back();});});};
 g.askWrong=function(j){const rt=this.rt,w=Q[this.need[0]];if(!rt.turn.missed)rt.markMiss();this.miss++;this.shakeT=0.6;j.bad=1;const lb=j.l.s!==w[0]&&(JOB[j.r.s]?!JOB[j.r.s][j.l.s]:j.l.s!==w[0]),rb=!JOB[j.r.s]||(!lb&&j.r.s!==w[1]);rt.fxWrong(320,this.ly+14);
  this.talk={by:'w',ls:[V[this.cs.v].sorry],any:1};this.nod=0.3;S.speak(rt,[[this.cs.v,V[this.cs.v].sorry]]);this.wait('said',0.6,()=>{if(rb)j.r.away=1;if(lb&&(!rb||this.miss>1))j.l.away=1;if(this.miss>1)this.show=3;this.back();});};
 g.back=function(){this.sel={};this.join=null;this.chips=this.chips.filter(q=>!q.away);this.talk=null;this.lay();this.ph=this.need.length?'ask':'find';this.act=0;};
 g.wait=function(ph,w,then){this.ph=ph;this.w=w;this.then=then;};

 /* ---------- looking and holding up ---------- */
 g.look=function(s){if(this.open===s){this.open=null;Sound.place();return;}this.open=s;this.openT=0;s.o.seen=1;const t=s.o.t;if(t==='umb'){Sound.tone(300,0.12,'triangle',0.06,620);}else if(t==='train'){[0,0.12,0.24].forEach(d=>Sound.tone(190,0.08,'sawtooth',0.035,120,d));Sound.tone(988,0.25,'sine',0.04,null,0.3);}else Sound.tone(420,0.08,'triangle',0.07,560);
  if(s.o.in&&s.o.in[0]==='kitten'){Sound.tone(880,0.16,'sine',0.06,1250);Sound.tone(1250,0.22,'sine',0.05,800,0.16);this.rt.fxHearts(s.x,s.y-74);}};
 g.present=function(s,x,y){const rt=this.rt,o=s.o;this.open=null;s.o=null;this.dragged++;this.on={o,s,x,y,x0:x,y0:y,t:0};this.sel={};this.talk={by:'her',s:THIS};S.speak(rt,[[HER,THIS]]);this.herRow=2;
  this.wait('show',0.12,()=>{if(s===this.right)this.yes();else this.no();});};
 g.yes=function(){const rt=this.rt,t=rt.turn,cs=this.cs;rt.fxRight(this.mat.x,this.mat.y-20);if(t.special||cs.cat)rt.fxHearts(this.px,this.fy-150);rt.endTurn();this.happy=0.8;this.chips.forEach(q=>{q.away=1;});this.thanks();};
 g.thanks=function(){const cs=this.cs,m=this.man;this.need=[];this.done.push(cs.cat?'cat':TY[cs.T.t]);this.talk={by:'w',ls:[V[cs.v].yes],any:1};this.nod=0.3;S.speak(this.rt,[[cs.v,V[cs.v].yes]]);this.wait('said',0.05,()=>{m.carry=this.on?this.on.o:null;this.on=null;m.row=2;m.go=1;this.gone=m;this.man=null;this.talk=null;Sound.place();this.cs=null;this.chips=[];this.wait('gap',0.35,()=>this.turnOn());});};
 /* which way is it different? the first that they know about */
 g.diff=function(o){const cs=this.cs;if(o.t!==cs.T.t)return null;for(const f of cs.f)if(!says(o,cs,f[0]))return f;return cs.f[0];};
 g.no=function(){const rt=this.rt,cs=this.cs,o=this.on.o,f=this.diff(o),W=V[cs.v],known=!f||this.told.indexOf(f)>=0;this.bads++;if(!f||this.bads>1){if(!rt.turn.missed)rt.markMiss();}else rt.slip();rt.fxWrong(this.mat.x,this.mat.y-20);
  const w=f&&f[0],r=w==='c'?W.c:w==='z'&&!cs.hold?W.z:w==='as'?(o.c!==cs.hold.c?W.c:W.z):W.o,ls=w==='nc'?cs.f.map(q=>q[1]):[r].concat(!f?[cs.o]:w==='as'||!known?[]:[f[1]]);this.talk={by:'w',ls,any:1};this.nod=0.3;S.speak(rt,ls.map(s=>[cs.v,s]));
  this.wait('said',0.55,()=>{const q=this.on;this.on=null;q.s.o=q.o;q.s.bad=1;this.fly.push({o:q.o,x:this.mat.x,y:this.mat.y,s:q.s,t:0});q.o.off=1;if(this.bads>1)this.dimAll();this.talk=null;this.ph=this.need.length?'ask':'find';this.act=0;this.plan=null;});};
 g.onTimeUp=function(turn){const rt=this.rt,s=this.right;this.held=null;this.open=null;this.join=null;this.sel={};this.told=this.cs.f.slice();this.chips.forEach(q=>{q.away=1;});rt.endTurn(turn);
  if(this.on){if(this.on.s!==s){const q=this.on;q.s.o=q.o;}this.on=null;}this.dim=[s];this.talk={by:'w',ls:this.lines(),any:1};
  this.wait('said',0.9,()=>{const o=s.o;s.o=null;this.dim=null;this.on={o,s,x:s.x,y:s.y,x0:s.x,y0:s.y,t:0};this.talk={by:'her',s:THIS};S.speak(rt,[[HER,THIS]]);this.wait('show',0.1,()=>{if(this.cs)this.thanks();});});};
 g.finish=function(){if(this.over)return;this.over=true;this.chips=[];this.cs=null;this.talk=null;this.man={who:MA,x:760,row:1};this.wait('gap',0.05,()=>{this.ph='ma';});};
 g.maTalks=function(){this.talk={by:'w',ls:END,any:1};this.nod=0.3;S.speak(this.rt,END.map(s=>[MA,s]));this.happy=1.2;this.wait('said',0.7,()=>{this.ph='end';this.rt.endRound();});};

 /* ---------- her fingers ---------- */
 g.slotAt=function(x,y){let b=null,d=1e9;for(const s of this.slots){if(!s.o||s.o.off)continue;const c=this.cell(s);if(x<c.x-2||x>c.x+c.w+2||y<c.y-6||y>c.y+c.h+5)continue;const q=Math.hypot(x-s.x,y-(s.y-20));if(q<d){d=q;b=s;}}return b;};
 g.chipAt=function(x,y){return this.ph==='ask'?this.chips.find(q=>!q.away&&!(q.late>0)&&x>=q.x-3&&x<=q.x+q.w+3&&y>=q.y-5&&y<=q.y+q.h+6):null;};
 g.onCounter=function(x,y){return x>420&&y<this.T+4;};
 g.onDown=function(x,y){if(!this.live())return false;const q=this.chipAt(x,y);if(q){this.tapChip(q);return true;}const s=this.slotAt(x,y);if(!s)return false;this.held={s,x,y,sx:x,sy:y,dx:s.x-x,dy:s.y-y};return true;};
 g.onMove=function(x,y){const h=this.held;if(!h)return;h.x=x;h.y=y;if(!h.far&&Math.hypot(x-h.sx,y-h.sy)>9){h.far=true;this.open=null;this.herRow=1;Sound.pop();}};
 g.onUp=function(x,y,cancel){const h=this.held;this.held=null;this.herRow=2;if(!h||!h.s.o)return;if(!h.far){if(!cancel)this.look(h.s);return;}if(!cancel&&this.live()&&this.onCounter(x,y-S.holdY()*0.4)){this.present(h.s,x+h.dx*0.4,y-S.holdY()+18);return;}
  Sound.pop();this.fly.push({o:h.s.o,x:x+h.dx,y:y+h.dy-S.holdY(),s:h.s,t:0});h.s.o.off=1;};
 g.targets=function(){if(!this.live())return [];const o=this.slots.filter(s=>s.o).map(s=>Object.assign({id:'s'+s.i},this.cell(s)));if(this.ph==='ask')this.chips.forEach(q=>{if(!q.away)o.push({id:q.side+q.i,x:q.hx,y:q.hy,w:q.w,h:q.h});});return o;};
 /* keys: once to look, once more to hold it up */
 g.pick=function(id){if(!this.live())return;if(id[0]==='s'){const s=this.slots[+id.slice(1)];if(!s||!s.o)return;if(this.open===s)this.present(s,s.x,s.y);else this.look(s);return;}const q=this.chips.find(c=>c.side+c.i===id&&!c.away);if(q)this.tapChip(q);};

 /* ---------- the clockwork ---------- */
 g.left=function(){const l=S.left(this.rt);return l==null?1:l;};
 g.update=function(dt){const rt=this.rt,sp=Math.max(0.9,rt.speed());S.toastStep(this,dt);for(const k of['nod','shakeT','happy','show'])if(this[k]>0)this[k]-=dt;if(this.open)this.openT=Math.min(1,this.openT+dt*5);
  for(const s of this.slots)if(s.o&&s.o.pop<1)s.o.pop+=dt*3.4;const e=1-Math.pow(0.0004,dt);
  for(const q of this.chips){if(q.late>0){q.late-=dt;continue;}if(q.away){q.y+=dt*300;continue;}const j=this.join;let tx=q.hx,ty=q.hy;if(j&&(j.l===q||j.r===q)){const w=j.l.w+j.r.w-13,x0=320-w/2;tx=j.l===q?x0:x0+j.l.w-13;}else if(j)ty=this.fl+24;else if(this.sel[q.side]===q)ty-=5;q.x+=(tx-q.x)*e;q.y+=(ty-q.y)*e;}
  if(this.join&&this.ph==='ask'){this.join.t+=dt;if(this.join.t>0.38){this.ph='said';this.askNow();}}
  for(const f of this.fly){f.t+=dt*3.4;if(f.t>=1){f.o.off=0;f.dead=1;Sound.place();}}this.fly=this.fly.filter(f=>!f.dead);if(this.on&&this.on.t<1)this.on.t=Math.min(1,this.on.t+dt*5);
  const go=(m,to)=>{const d=to-m.x,v=Math.min(Math.abs(d),dt*(m.go?250:330)*Math.min(1.5,sp));m.x+=Math.sign(d)*v;m.d=(m.d||0)+v;return Math.abs(to-m.x)<0.5;};
  if(this.gone&&go(this.gone,780))this.gone=null;
  /* shoppers go by in the store behind */
  if(this.pass){const m=this.pass;m.x+=m.v*dt;m.d+=Math.abs(m.v)*dt;if(m.x<380||m.x>720)this.pass=null;}else{this.passT-=dt;if(this.passT<=0){const l=['shlady1','shlady2','shlady3','shman1','shman2','shboy1'].filter(w=>w!==this.lastP);const r=Math.random()<0.5;this.pass={who:pick(l),x:r?400:700,v:r?22:-22,d:0};this.passT=3+Math.random()*5;}}
  /* the box with the cat in it moves */
  if(this.cs&&this.cs.cat&&this.ph==='find'){this.wig-=dt;if(this.wig<=0){this.wig=2.2;if(this.open!==this.right)Sound.tone(980,0.14,'sine',0.03,1300);}}
  if(/^(enter|said|show)$/.test(this.ph)&&rt.turn&&!rt.turn.done&&!(rt.talkT>0.05))rt.talkT=0.05;
  if(this.ph==='enter'){if(go(this.man,this.px)){this.man.row=0;this.begins();}}
  else if(this.ph==='ma'){if(go(this.man,this.px)){this.man.row=0;this.maTalks();}}
  else if(this.ph==='gap'){this.w-=dt*sp;if(this.w<=0){const f=this.then;this.then=null;if(f)f();else this.turnOn();}}
  else if(this.ph==='said'||this.ph==='show'){if(!(rt.talkT>0.06)&&!(this.join&&this.join.t<0.38)){this.w-=dt*sp;if(this.w<=0){const f=this.then;this.then=null;f&&f();}}}
  else if((this.ph==='ask'||this.ph==='find')&&this.talk&&!(rt.talkT>0))this.talk=null;
  this.auto(dt);this.fin.step(dt);};
 /* self-play: the same finger. It joins two halves, looks into a thing or two, and drags one over the counter */
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(f.busy()||rt.talkT>0||!this.live()||this.chips.some(q=>q.late>0&&!q.away)||this.fly.length)return;
  const demo=!!rt.turn.demo;this.act+=dt;if(this.act<(demo?0.4:0.18))return;this.act=0;const v=demo?380:760;f.x=f.x||320;if(!f.y)f.y=this.T;
  if(!this.plan){const bad=!!(rt.auto&&rt.err&&!demo&&Math.random()<rt.err);this.plan={bad,look:demo?2:Math.random()<0.6?1:0};}const p=this.plan;
  if(this.ph==='ask'){const w=Q[this.need[0]],side=this.sel.l?'r':'l',l=this.chips.filter(q=>q.side===side&&!q.away),good=l.find(q=>q.s===w[side==='l'?0:1]),q=(p.bad&&side==='r'&&l.find(x=>!JOB[x.s]))||good;if(!q)return;if(side==='r')p.bad=false;f.go([[q.hx+q.w/2,q.hy+22,demo?0.3:0.1]],null,v);return;}
  const twins=this.mine.filter(s=>s.o&&s!==this.right&&!s.bad),t=this.right;if(!t.o)return;
  if(p.look>0&&opens(t.o)){const s=p.look>1&&twins.length?twins[0]:t;p.look--;if(this.open!==s){f.go([[s.x,s.y-18,demo?0.5:0.2]],null,v);this.act=demo?-0.7:-0.3;return;}}
  const s=p.bad&&twins.length?pick(twins):t;this.plan=null;f.go([[s.x,s.y-18,0.12],[this.mat.x,this.mat.y+S.holdY()-8,0.12]],null,v);};

 /* ---------- the picture ---------- */
 const bit=(c,n,x,y)=>{const b=B[n],im=pic(BITS);if(b&&im)c.drawImage(im,b[0],b[1],b[2],b[3],Math.round(x),Math.round(y),b[2],b[3]);return b;};
 const shutOf=o=>opens(o)||o.t==='umb'?keyOf(o)+'-shut':keyOf(o);
 /* a thing standing at (x, y): the middle of its foot. k 0 to 1 = how far it is open */
 g.thing=function(c,o,x,y,k){const n=shutOf(o),b=B[n];if(!b)return;const X=Math.round(x-b[2]/2),Y=Math.round(y-b[3]);if(!(k>0)){bit(c,n,X,Y);return;}
  if(opens(o)){const X0=X-b[4],Y0=Y-b[5],kb=B[keyOf(o)+'-back'],kf=B[keyOf(o)+'-front'];bit(c,keyOf(o)+'-back',X0+kb[4],Y0+kb[5]);const l=o.in||[],ws=l.map(i=>B['in-'+i][2]),tw=ws.reduce((a,w)=>a+w+3,-3);let q=x-tw/2,m=Y0+(o.t==='bag'?6:9);
   l.forEach((i,j)=>{const h=B['in-'+i][3],up=Math.round((h-9)*Math.min(1,k)+(k>=1?Math.max(0,Math.sin(this.rt.t*5+j))*1.5:0));c.save();c.beginPath();c.rect(q-3,Y0-80,ws[j]+6,80+(m-Y0)+4);c.clip();bit(c,'in-'+i,q,m-up);c.restore();q+=ws[j]+3;});bit(c,keyOf(o)+'-front',X0+kf[4],Y0+kf[5]);return;}
  if(o.t==='umb'){const q=B[keyOf(o)+'-open'];bit(c,keyOf(o)+'-open',x-q[2]/2,y-q[3]-Math.round(k*4));return;}
  if(o.t==='train'){const t=this.rt.t;bit(c,n,X+Math.round(Math.sin(t*9)*2),Y);for(let i=0;i<3;i++){const a=(t*0.9+i/3)%1;c.globalAlpha=0.9*(1-a);step(c,X+4-a*8,Y-8-a*22,7+a*8,7+a*8,'#eef2ef');}c.globalAlpha=1;return;}
  bit(c,n,X,Y-Math.round(Math.sin(Math.min(1,k)*3.14)*8)-3);};
 /* the paper tag on its string; the big one says the floor and the day */
 g.tagOf=function(c,x,y){R(c,x+2,y-5,1,5,'#e8dcc0');R(c,x-1,y-1,8,11,INK);R(c,x,y,6,9,'#f8f2e0');R(c,x+2,y+1,2,2,'#ce2e32');R(c,x+1,y+5,4,1,'#8b7a62');};
 g.bigTag=function(c,o,x,y){const a='Floor '+o.fl,b=DAY[o.day],w=Math.max(textW(c,a,14),textW(c,b,14))+24,h=42;x=Math.max(4,Math.min(400-w,x));panel(c,x,y,w,h,'#fdf3d6');R(c,x+5,y+h/2-3,6,6,INK);R(c,x+6,y+h/2-2,4,4,'#ce2e32');text(c,a,x+16,y+13,14,INK);text(c,b,x+16,y+29,14,INK);};
 g.person=function(c,who,x,y,row,fr,talk){const v=C+'char-'+who,tk=talk&&!row&&pic(v+'-talk.png'),im=tk||pic(v+'-walk.png'),k=3;if(!im)return;c.imageSmoothingEnabled=false;c.drawImage(im,tk?48*(2+Math.floor(this.rt.t*7)%2):(fr||0)*48,tk?0:(row||0)*64,48,64,Math.round(x-24*k),Math.round(y-64*k),48*k,64*k);};
 /* a speech bubble over someone's head, one to three rows, whole sentences kept together where they fit */
 g.says=function(c,x,y,ls,o){const rt=this.rt,f=o.p!=null,rows=[],mw=f?174:192;if(o.shown){let r='';const big=s=>textW(c,s,14)>mw,two=s=>{const a=s.split(' ');let b=null;for(let i=1;i<a.length;i++){const p=a.slice(0,i).join(' '),q=a.slice(i).join(' '),m=Math.max(textW(c,p,14),textW(c,q,14));if(!b||m<b.m)b={m,l:[p,q]};}return b?b.l:[s];};for(const s of [].concat(...ls.map(s=>big(s)?two(s):[s]))){const q=r?r+' '+s:s;if(r&&textW(c,q,14)>mw){rows.push(r);r=s;}else r=q;}rows.push(r);}
  rt.bubbles[o.shown?'text':'listen']=(rt.bubbles[o.shown?'text':'listen']|0)+1;const w=(rows.length?Math.max(...rows.map(s=>textW(c,s,14)))+34:26)+(f?20:0),h=10+17*Math.max(1,rows.length),bx=Math.round(Math.max(404,Math.min(634-w,x-w/2))),by=Math.max(40+rt.vw.top,Math.round(y-h-6));
  panel(c,bx,by,w,h,'#ffffff');const tx=Math.max(bx+12,Math.min(bx+w-12,x)),ty=by+h;for(let i=0;i<5;i++){R(c,tx-6+i,ty-1.5+i,12-2*i,1.2,INK);if(i<4)R(c,tx-4.6+i,ty-2+i,9.2-2*i,1.2,'#fff');}
  if(f)P.face(c,bx+8+P.faceX(o.p,rt.t),by+6,o.p,15/13);P.speaker(c,bx+w-17,by+h/2-6,rt.speaking>0,rt.t);rows.forEach((s,i)=>text(c,s,bx+8+(f?20:0),by+13+i*17,14,INK));this.bub={x:bx,y:by,w,h};};
 /* one half of a question on torn paper */
 g.half=function(c,q,x,y,o){const w=q.w,h=q.h,l=q.side==='l',z=5,sh=o.bad?Math.round(Math.sin(this.shakeT*50)*3):0;x=Math.round(x+sh);y=Math.round(y);
  const shape=(d,f)=>{c.fillStyle=f;c.beginPath();const a=x+d,b=x+w-d,t=y+d,u=y+h-d,n=6,s=(u-t)/n;if(l){c.moveTo(a,t);c.lineTo(b-z,t);for(let i=0;i<n;i++)c.lineTo(i%2?b-z:b,t+s*(i+1));c.lineTo(b-z,u);c.lineTo(a,u);}else{c.moveTo(b,t);c.lineTo(a,t);for(let i=0;i<n;i++)c.lineTo(i%2?a:a+z,t+s*(i+1));c.lineTo(a+z,u);c.lineTo(b,u);}c.closePath();c.fill();};
  if(!o.flat){c.globalAlpha=0.3;c.save();c.translate(1,4);shape(0,'#1a0c05');c.restore();c.globalAlpha=1;}
  shape(0,o.lit?'#c9740c':o.bad?'#8c1f1a':INK);shape(1.6,o.bad?'#ffd9cf':o.lit?'#fff0a0':l?'#fdf3d6':'#e4f1ee');text(c,q.s,x+w/2+(l?-2:2),y+h/2,this.cz,INK,'center');};
 g.paint=function(){const v=this.rt.vw,w=pic(WALL),bi=pic(BITS),key=[v.W,v.H,v.S,!!w,!!bi].join('|');if(this.bk&&this.bk.key===key)return;
  const cv=document.createElement('canvas');cv.width=Math.ceil(v.W*v.S);cv.height=Math.ceil(v.H*v.S);const c=cv.getContext('2d');c.imageSmoothingEnabled=false;c.setTransform(v.S,0,0,v.S,v.l*v.S,0);const T=this.T,fl=this.fl,x0=-Math.ceil(v.l)-1,W=Math.ceil(v.W)+3;R(c,x0,0,W,v.H,'#302321');
  this.oy=480-fl;if(w)for(const y of fl>480?[0,fl-480]:[fl-480]){c.drawImage(w,0,y);for(const x of[-640,640]){c.save();c.translate(x+640,y);c.scale(-1,1);c.drawImage(w,0,0);c.restore();}}
  /* the boards, a warm light under each, a dark edge where the shelf above throws its shadow */
  this.bys.forEach((y,i)=>{const top=i?this.bys[i-1]+13:Math.max(0,y-this.rh+13);c.globalAlpha=0.4;R(c,10,top,386,7,'#120a08');c.globalAlpha=0.22;R(c,10,top+7,386,5,'#120a08');c.globalAlpha=0.1;R(c,10,y-22,386,22,'#ffce8c');c.globalAlpha=1;bit(c,'board',7,y);});
  this.bk={cv,key};};
 g.draw=function(c,t){const rt=this.rt,v=rt.vw,T=this.T,turn=rt.turn,cs=this.cs,l=-v.l,W=Math.ceil(v.W)+1,sp=rt.talkT>0.06,live=this.ph==='ask'||this.ph==='find';this.paint();this.bub=null;
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(this.bk.cv,0,0);c.restore();c.imageSmoothingEnabled=false;
  /* the store behind the counter */
  if(this.pass){const m=this.pass,y=Math.round(342-this.oy),im=pic(C+'char-'+m.who+'-walk.png');if(im){c.save();c.beginPath();c.rect(432,0,v.W,T);c.clip();S.blob(c,m.x,y-1,10,0.25);c.drawImage(im,(Math.floor(m.d/6)%4)*48,(m.v<0?1:2)*64,48,64,Math.round(m.x-24),y-62,48,64);c.restore();}}
  /* the shelf */
  for(const s of this.slots){const o=s.o;if(!o||o.off||(this.held&&this.held.far&&this.held.s===s)||(this.open===s))continue;if(o.pop<=0)continue;const b=B[shutOf(o)],pp=o.pop<1?Math.round((1-o.pop)*(1-o.pop)*-26):0,dim=this.dim&&this.dim.indexOf(s)<0&&live,cat=cs&&cs.cat&&this.ph==='find'&&s===this.right&&this.wig>1.5?Math.round(Math.sin(t*42)*2):0;
   c.globalAlpha=0.45;R(c,Math.round(s.x-b[2]/2)+2,s.y-1,b[2]+1,3,'#1a0c05');c.globalAlpha=dim?0.3:1;this.thing(c,o,s.x+cat,s.y+1+pp-Math.abs(cat));if(!dim&&!(o.pop<1))this.tagOf(c,Math.round(s.x+b[2]/2)-9,s.y-Math.min(20,b[3]-10));c.globalAlpha=1;
   if(this.dim&&!dim&&live){c.globalAlpha=0.5+0.4*Math.sin(t*6);c.strokeStyle=GOLD;c.lineWidth=2;const q=this.cell(s);c.strokeRect(q.x+1,q.y-1,q.w-2,q.h-4);c.globalAlpha=1;c.lineWidth=1;}}
  /* the counter, the people on both sides of it */
  const tk=this.talk,hers=tk&&tk.by==='her',his=(tk&&tk.by==='w'||live&&!tk)&&sp;S.blob(c,this.hx,this.fy-4,34);
  this.person(c,'shuniform',this.hx,this.fy-Math.round(L.hopY(hers&&sp?0.1:0)),hers&&sp?0:this.held&&this.held.far?1:2,0,hers&&sp);
  const guest=(m,k)=>{const mv=m.x!==this.px||m.go,hop=this.happy>0&&!m.go?Math.abs(Math.sin(this.happy*9))*6:0;this.person(c,m.who,m.x,this.fy-Math.round(L.hopY(k?this.nod:0)+hop),m.row,mv?Math.floor((m.d||0)/16)%4:0,k);if(m.carry)this.thing(c,m.carry,m.x+(m.go?16:m.row===1?-20:-2),this.fy-64-hop+(mv?Math.floor((m.d||0)/16)%2:0));};
  if(this.gone)guest(this.gone,false);if(this.man)guest(this.man,his);
  bit(c,'counter',this.ct.x,this.ct.y);if(!this.on)bit(c,'bell',this.ct.x+30,this.ct.y-13);
  const hot=this.held&&this.held.far&&this.onCounter(this.held.x,this.held.y);
  if(this.held&&this.held.far){c.globalAlpha=0.55+0.35*Math.sin(t*7);c.strokeStyle=hot?'#7ed6a5':GOLD;c.lineWidth=3;c.beginPath();c.ellipse(this.mat.x,this.mat.y-1,hot?42:37,hot?12:10,0,0,7);c.stroke();c.lineWidth=1;c.globalAlpha=1;}
  if(this.on){const q=this.on,e=q.t*(2-q.t);this.thing(c,q.o,q.x0+(this.mat.x-q.x0)*e,q.y0+(this.mat.y+2-q.y0)*e-Math.sin(e*3.14)*18,q.o.in&&q.o.in[0]==='kitten'?1:0);}
  /* the desk, the time left along its edge, and the ledger */
  {const x0=Math.floor(l/320)*320,b=B.desk;for(let x=x0;x<l+W;x+=320)c.drawImage(pic(BITS)||new Image(),b[0],b[1],320,Math.min(b[3],this.dh+2),x,T,320,this.dh+2);}
  c.globalAlpha=0.35;R(c,l,T-3,W,3,'#1a0c05');c.globalAlpha=1;bit(c,'ledger',12,this.ly);
  if(live&&turn&&turn.clock){const lf=this.left();R(c,14,T+1,612,6,INK);R(c,15,T+2,610,4,'#4a2418');R(c,15,T+2,Math.round(610*lf),4,lf>0.5?'#67bb92':lf>0.25?GOLD:Math.sin(t*14)>0?'#ff6a55':'#ce2e32');}
  this.book(c,t);
  for(const q of this.chips){if(q.late>0||q.y>this.fl)continue;const j=this.join&&(this.join.l===q||this.join.r===q),lit=(this.show>0&&this.need.length&&!j&&Q[this.need[0]].indexOf(q.s)>=0&&Math.sin(t*8)>-0.3)||this.sel[q.side]===q&&!j;this.half(c,q,q.x,q.y,{lit,bad:j&&this.join.bad&&this.shakeT>0,flat:j});}
  /* what she is looking at, in front of everything on the shelf */
  if(this.open&&this.open.o&&!(this.held&&this.held.far)){const s=this.open,k=this.openT,wide=B[shutOf(s.o)][2];c.globalAlpha=0.38*k;R(c,10,Math.max(0,this.bys[0]-this.rh+13),386,T-Math.max(0,this.bys[0]-this.rh+13),'#120a08');c.globalAlpha=1;S.blob(c,s.x,s.y+2,wide/2+6,0.5);this.thing(c,s.o,s.x,s.y+2,k);
   if(this.level>1&&!(turn&&turn.demo)&&k>0.6){const right=s.x<300;this.bigTag(c,s.o,right?s.x+wide/2+5:s.x-wide/2-88,s.y-44);}}
  for(const f of this.fly){const e=Math.min(1,f.t);this.thing(c,f.o,f.x+(f.s.x-f.x)*e,f.y+(f.s.y+1-f.y)*e-Math.sin(e*3.14)*24);}
  if(this.held&&this.held.far&&this.held.s.o){const h=this.held,x=h.x+h.dx*0.4,y=h.y-S.holdY()+18;c.globalAlpha=0.3;c.fillStyle='#1a0c05';c.beginPath();c.ellipse(x,y+10,26,6,0,0,7);c.fill();c.globalAlpha=1;this.thing(c,h.s.o,x,y,h.s.o.in&&h.s.o.in[0]==='kitten'&&h.s.o.seen?1:0);}
  /* who says what */
  const head=this.fy-183;if(hers)this.says(c,this.hx+8,head,[tk.s],{shown:true});
  else if(tk&&tk.by==='w'&&this.man)this.says(c,this.px,this.over?head:head,tk.ls,{shown:tk.any||rt.written(turn)});
  else if(live&&this.man)this.says(c,this.px,head,this.lines(),{shown:rt.written(turn),p:turn.clock?this.left():null});
  S.toastDraw(c,this,205,T-34);this.fin.draw(c);};
 /* the ledger: what has gone home today, and at first how to do it */
 g.book=function(c,t){const y=this.ly;if(this.chips.some(q=>!(q.late>0)&&q.y<this.fl-4)||this.ph==='ask')return;let x=32,r=0;const l=this.done.slice(-8);l.forEach((s,i)=>{const w=textW(c,s,14)+22;if(x+w>300){x=32;r++;}if(r>1)return;text(c,s,x,y+17+r*19,14,'#5b4636');P.tick(c,x+w-18,y+12+r*19,1.6,GREEN);x+=w+4;});
  if(!l.length&&!this.cs&&!this.over)return;const s=this.over?'All gone home!':this.ph==='find'&&this.dragged<3?'Tap to look inside.':'',s2=this.ph==='find'&&this.dragged<3?'Drag it to the counter.':'';if(s){text(c,s,466,y+(s2?17:26),s2?14:18,INK,'center');if(s2)text(c,s2,466,y+36,14,INK,'center');}
  else if(this.ph==='find'&&this.cs)text(c,'Which one is it?',466,y+26,18,'#5b4636','center');};
 /* what the count in the top bar counts: a small bag */
 g.countPic=(c,x,y)=>{R(c,x+5,y+3,8,2,INK);R(c,x+5,y+3,2,5,INK);R(c,x+11,y+3,2,5,INK);step(c,x+1,y+7,16,13,INK);step(c,x+2,y+8,14,11,'#ce2e32');R(c,x+2,y+8,14,3,'#e8bc42');R(c,x+8,y+9,2,3,INK);};
 /* every line this game can say, for the voice builder (tools/minigame-lines.js) */
 g.allLines=function(){const o=[],seen={},add=(v,s)=>{if(!seen[v+s]){seen[v+s]=1;o.push([v,s]);}};CS.forEach(c=>{add(c.v,c.o);c.f.forEach(f=>add(c.v,f[1]));});Object.keys(V).forEach(v=>Object.keys(V[v]).forEach(k=>add(v,V[v][k])));Object.keys(Q).forEach(k=>add(HER,Q[k].join(' ')));['Where is it?','What is it?',THIS].forEach(s=>add(HER,s));END.forEach(s=>add(MA,s));return o;};
 g._fits=fits;g._some=(o,cs,fs)=>o.t===cs.T.t&&fs.every(f=>says(o,cs,f[0]));
 return g;
});
})();
