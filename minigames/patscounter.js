/* EnglishTown mini-game: Pat's Counter (November, the returns desk of The Crossing, with Pat; a paid job).
   Plan: plans/11-november/mini-games.md, 4. Five days she stood in front of this desk and gave reasons; now she sits behind it and
   judges them.
     - Things from seven centuries come along the belt, each with the year of its home on a label. The guest behind it says why.
       The REASON decides, not the thing: the same umbrella is kept once (a gift) and goes back once (it belongs to 2026).
     - In every round one thing comes twice: once to stay, once to go back, get its money or get none.
     - She stamps the ticket: RETURN (from another time), KEEP (a gift), REFUND (it doesn't fit), NO REFUND (damaged, or a part is
       missing). The four rules hang on the wall, in pictures. People talk like people, so the word itself is often not there.
     - Some reasons don't match the thing (he says it's broken, and it isn't; she says 751, and the label says 1937): there is
       no stamp for that. "Could you explain, please?", and the real reason comes out. With an honest guest the question is
       answered too, more plainly, and costs the coin like a hint.
     - Then the answer: the ticket printer has two rows of keys, how the sentence starts and how it ends. "It was a gift, so you
       can keep it.", "You can keep it because it was a gift.", "If it was a gift, you can keep it." are all right. "Because ...,
       so ..." is there every time, and Pat strikes out one word. The printed ticket is what she says to the guest,
       and at the end her own answers lie on the counter.
   Not June's Lost and Found (she looks for a thing there) and not the Guest's Form (she writes down what she hears there): here she
   decides, and says why.
   Levels: 1 the words of the guest written, one false reason; 2 written in the first half, two false reasons, people who begin with
   what it is not; 3 only heard, three false reasons, and Pat's rules are covered (the bulb lifts the cloth).
   Pictures: nov-patscounter.png (tools/draft/november/patscounter.py); hall, counter, keys and bubbles are the hotel's
   (MiniGames.hotel in guestform.js, places/the-crossing-kit.js).
   Needs minigames.js, parts.js, stage.js and guestform.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage||!MiniGames.hotel)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,H=MiniGames.hotel,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,INK}=P,PAL=H.PAL;
const ART='assets/world/nov-patscounter.png',PATID='cxpat',HER='nar';

/* ===================================================== the things ===================================================== */
/* the year of its home; pl: "they"; miss: what is gone when a part is missing (all the others tear or crack) */
const THING={umbrella:{y:'2026'},helmet:{y:'2126'},bear:{y:'2003',miss:'one arm is missing'},shoes:{y:'2003',pl:1,miss:'one shoe is missing'},robe:{y:'1102'},camera:{y:'1937'},vase:{y:'1102'},phone:{y:'2026'},hat:{y:'1937'},kite:{y:'2003'},drum:{y:'751'},bell:{y:'599 BC'},glasses:{y:'2003',pl:1,miss:'one glass is missing'}};
const NAMES=Object.keys(THING);
const thing=(c,name,x,foot,bad,k)=>{const im=pic(ART),i=NAMES.indexOf(name);k=k||2;if(!im||i<0)return;c.imageSmoothingEnabled=false;c.drawImage(im,i*49,bad?45:0,48,44,Math.round(x-24*k),Math.round(foot-43*k),48*k,44*k);};
/* the four stamps; at: where it is on the picture, i its rule on the wall */
const ST=[{id:'RETURN',s:'RETURN',col:'#2f5480',at:[0,90],i:[222,90],k:'T'},{id:'KEEP',s:'KEEP',col:'#2a6a50',at:[55,90],i:[247,90],k:'G'},{id:'REFUND',s:'REFUND',col:'#8a5a12',at:[110,90],i:[272,90],k:'F'},{id:'NO',s:'NO REFUND',col:'#a32638',at:[165,90],i:[297,90],k:'D'}];
const stampOf=k=>ST.find(s=>s.k===k);

/* ===================================================== the guests ===================================================== */
/* ok: what they say when they may keep it or get their money; no: when they don't */
const GUEST={
 hugh:{who:'cxhugh',v:'cxhugh',ok:"Good lady, you're kinder than a king.",no:'Your rules are harder than dragons.'},
 vega:{who:'cxvega',v:'cxvega',ok:'Great! One small step for me.',no:"OK. I'll write that in my ship's book."},
 pirate:{who:'cxpirate',v:'cxpirate',ok:'Ha! I asked nicely, and nobody ran away.',no:'No? My parrot told me so.'},
 li:{who:'cxli',v:'cxli',ok:"I'll write a poem about this desk.",no:"Then I'll write a sad poem. They're better anyway."},
 trader:{who:'song-m1',v:'bjm1',ok:'Good business! Thank you.',no:'Bad business. But you said it nicely.'},
 singer:{who:'si-band3',v:'band3',ok:"Darling, you're wonderful!",no:"Oh well, darling. I'll sing about it."},
 lady:{who:'chu-courta',v:'bjw1',ok:"Thank you. I'll tell my king about you.",no:'At home, nobody says no to me. How interesting.'},
 gent:{who:'shman2',v:'shman2',ok:'Wonderful! Thank you, miss.',no:'Ah, well. My wife was right again.'},
 surfer:{who:'si-surfer',v:'surfer',ok:'Cool! Thank you!',no:'No problem. Is there a beach here?'},
 official:{who:'song-m4',v:'bjm3',ok:'Very good. Could I have a copy for my box?',no:"A clear rule. I like it, and I don't like it."}};

/* ===================================================== the reasons ===================================================== */
/* [who, thing, kind, what they say, the same in plain words, o]
   kind: T from another time, G a gift, F doesn't fit, D damaged or a part missing.
   o.x: the thing is damaged though that isn't the reason; o.tw: he begins with what it is not (level 2 and up) */
const C=[
 ['pirate','umbrella','T',"I found this in 2026. My ship has a roof, so it isn't mine.","This umbrella belongs to 2026. I'd like to return it."],
 ['hugh','umbrella','G','It was raining, and a kind lady said, "Take mine." May I keep it?',"It was a gift from a kind lady. I'd like to keep it."],
 ['vega','umbrella','F',"I can't close the door of my ship, because this umbrella is too big.","It doesn't fit in my ship. I'd like a refund, please."],
 ['surfer','umbrella','D','The wind was very strong, and now the rain comes in. Could I have a refund?',"It's damaged. The wind did it."],
 ['singer','umbrella','F',"No, darling, it isn't damaged. It's just longer than my suitcase.","It doesn't fit in my suitcase. I'd like a refund.",{tw:1}],
 ['li','helmet','T',"I drank tea from this for a week. Then I read the label. It isn't from my time.","This helmet belongs to 2126. I'd like to return it."],
 ['pirate','helmet','G','The captain put it on my head and said, "It\'s yours." I cried a little.',"It was a gift from the captain. I'd like to keep it."],
 ['official','helmet','F',"My hat and this helmet can't both go on my head. The hat was here first.","This helmet doesn't fit. My hat is too big."],
 ['hugh','helmet','D','I wore this in a fight with a door. The door won. Could I have my money back?',"It's damaged. I had a fight with a door."],
 ['lady','bear','T','This little animal was asleep in my bed. It wants to go home to 2003.',"This bear belongs to 2003. I'd like to return it."],
 ['li','bear','G','A little girl said I looked sad, and she gave me her bear.',"It was a gift from a little girl. I'd like to keep it."],
 ['gent','bear','F',"I bought it for the baby, but the bear is bigger than the baby's bed.","It doesn't fit in the baby's bed. I'd like a refund."],
 ['singer','bear','D','My dog loved this bear a little too much. Look, darling, he ate an arm!','One arm is missing. My dog ate it.'],
 ['hugh','bear','G',"He has only one arm, I know. But a little girl gave him to me, and we're friends.","It was a gift from a little girl. I'd like to keep it.",{tw:1,x:1}],
 ['trader','shoes','T','I put on the wrong shoes in 2003. Somebody there is walking home in mine.',"These shoes belong to 2003. I'd like to return them."],
 ['lady','shoes','G','A girl danced with me all night. Then she took these off and said, "For you."',"They were a gift from a girl. I'd like to keep them."],
 ['hugh','shoes','F','My toes are in, but the rest of me is still outside.',"These shoes don't fit. My feet are too big."],
 ['pirate','shoes','D','I had two of these this morning. The sea took the other one.','One shoe is missing. The sea took it.'],
 ['surfer','shoes','F',"They weren't a gift. I bought them, and they're two sizes too small.","These shoes don't fit. They're too small.",{tw:1}],
 ['surfer','robe','T','I wore this to a party in 1102, and I forgot to give it back.',"This robe belongs to 1102. I'd like to return it."],
 ['vega','robe','G',"The tailor made it for me, and he didn't want any money.","It was a gift from the tailor. I'd like to keep it."],
 ['singer','robe','F','I bought it for me, darling, but two of me could live in it.',"This robe doesn't fit. It's much too big."],
 ['trader','robe','D','I sat too near the fire, and now my robe has a window.',"It's damaged. There's a hole in it."],
 ['gent','robe','G',"Yes, I know, there's a hole in it. But my wife made it for me.","It was a gift from my wife. I'd like to keep it.",{tw:1,x:1}],
 ['vega','camera','T','Somebody left this on a bench in 1937. They must be looking for it.',"This camera belongs to 1937. I'd like to return it."],
 ['gent','camera','G',"My wife put it in my bag for my birthday. She thinks I don't know.","It was a gift from my wife. I'd like to keep it."],
 ['lady','camera','F',"I carry everything in my sleeves, and this won't go in.","It doesn't fit in my sleeve. I'd like a refund."],
 ['li','camera','D','I wanted a picture of the moon, and I dropped it. The camera, not the moon.',"It's damaged. I dropped it."],
 ['pirate','camera','T',"It isn't broken, and nobody gave it to me. Its owner lives in 1937.","This camera belongs to 1937. I'd like to return it.",{tw:1}],
 ['singer','vase','T',"This was in my room, darling, but it's from 1102. I'm not that old.","This vase belongs to 1102. I'd like to return it."],
 ['surfer','vase','G',"My teacher made it for me, so I don't forget her.","It was a gift from my teacher. I'd like to keep it."],
 ['pirate','vase','F',"There's one shelf on my ship, and this is taller than the shelf.","It doesn't fit on my shelf. I'd like a refund."],
 ['official','vase','D','I always read when I walk. Today I found the stairs.',"It's damaged. I fell down the stairs."],
 ['lady','vase','G',"It broke on the train. But my teacher made it for me, and I'd like to keep it.","It was a gift from my teacher. I'd like to keep it.",{tw:1,x:1}],
 ['hugh','phone','T',"A boy in 2026 left this on the train. It sings, and I can't make it stop.","This phone belongs to 2026. I'd like to return it."],
 ['singer','phone','G',"A boy who loves my songs wanted me to have it. Isn't he sweet?","It was a gift from a boy. I'd like to keep it."],
 ['lady','phone','F',"It's longer than my pocket, and it falls out when I sit down.","It doesn't fit in my pocket. I'd like a refund."],
 ['trader','phone','D','I opened a nut with it. The nut is fine.',"It's damaged. I hit a nut with it."],
 ['pirate','phone','F','Nobody broke it, and nobody gave it to me. My pocket is just too small.',"It doesn't fit in my pocket. I'd like a refund.",{tw:1}],
 ['official','hat','T','This was on my chair in 1937. My own hat is wider, and much older.',"This hat belongs to 1937. I'd like to return it."],
 ['trader','hat','G','I said, "What a nice hat!" So the man gave it to me.',"It was a gift from a nice man. I'd like to keep it."],
 ['lady','hat','F','My hair is much taller than this hat wants it to be.',"This hat doesn't fit. My hair is too tall."],
 ['hugh','hat','D','My horse sat on it. He is very sorry.',"It's damaged. My horse sat on it."],
 ['vega','hat','T','It fits me very well. But somebody in 1937 has a cold head now.',"This hat belongs to 1937. I'd like to return it.",{tw:1}],
 ['gent','kite','T','It came in through my window, all the way from 2003.',"This kite belongs to 2003. I'd like to return it."],
 ['official','kite','G',"An old man made it for me, and he wouldn't take a coin.","It was a gift from an old man. I'd like to keep it."],
 ['vega','kite','F',"I bought it for my ship, but it won't go through the door.","It doesn't fit in my ship. I'd like a refund, please."],
 ['pirate','kite','D','I flew it in a storm. It was beautiful for four seconds.',"It's damaged. I flew it in a storm."],
 ['li','kite','G',"The wind was hungry, and it ate a piece. But a child gave me this, and I love it.","It was a gift from a child. I'd like to keep it.",{tw:1,x:1}],
 ['trader','drum','T','I took this home from 751 by mistake. My back is very sorry.',"This drum belongs to 751. I'd like to return it."],
 ['hugh','drum','G','I played it for the band, and they said, "Please, take it home!"',"It was a gift from the band. I'd like to keep it."],
 ['singer','drum','F',"I bought it for my room, darling, and now I can't open the door.","It doesn't fit in my room. I'd like a refund."],
 ['vega','drum','D',"I only hit it once. I'm stronger than I look.","It's damaged. I hit it too hard."],
 ['official','drum','D',"It fits in my room, and it's very pretty. But my hand goes in at the top.","It's damaged. There's a hole in it.",{tw:1}],
 ['gent','bell','T','It rang in my bag all night. It wants to go home to 599 BC, and I want to sleep.',"This bell belongs to 599 BC. I'd like to return it."],
 ['lady','bell','G','My king said, "This one is for you." Nobody says no to a king.',"It was a gift from the king. I'd like to keep it."],
 ['surfer','bell','F','I bought it for my bike. Then the bike fell over.',"It doesn't fit on my bike. I'd like a refund."],
 ['li','bell','D','It sang so well. Then it met the floor.',"It's damaged. I dropped it."],
 ['trader','bell','T',"I didn't buy it. A man in 599 BC gave me soup, and I took his bell by mistake.","This bell belongs to 599 BC. I'd like to return it.",{tw:1}],
 ['official','glasses','T','The sun is very strong in 2003, and these were lying on the sand.',"These glasses belong to 2003. I'd like to return them."],
 ['pirate','glasses','G','A little boy gave me these, because he liked my parrot.',"They were a gift from a little boy. I'd like to keep them."],
 ['li','glasses','F','These are for a smaller head. Mine is full of poems.',"These glasses don't fit. My head is too big."],
 ['gent','glasses','D','I sat on my bed, and they were there first. Something fell out.','One glass is missing. I sat on it.'],
 ['surfer','glasses','D','They fit me, and I love them. But the sun comes in on one side.','One glass is missing. I lost it.',{tw:1}]
].map(q=>Object.assign({g:q[0],n:q[1],k:q[2],s:q[3],p:q[4]},q[5]||{}));
/* the reasons that don't match the thing. sus: what is strange (dam: nothing is broken, miss: nothing is missing, year: the label says
   another year); k: the real reason, p: how it comes out */
const X=[
 ['trader','vase','dam','F',"It's broken. It's very, very broken. Could I have my money back?","All right, it isn't broken. It doesn't fit on my table."],
 ['gent','helmet','dam','F',"It's damaged. Please don't look at it.","All right, it's fine. It doesn't fit, and I look silly in it."],
 ['pirate','kite','dam','F',"There's a big hole in it. Everybody can see it.","You have good eyes. There's no hole. It doesn't fit in my bag."],
 ['official','phone','dam','T',"This is damaged. It doesn't say a word.","Oh, now it's talking! Then it's fine. It belongs to 2026."],
 ['lady','shoes','miss','F','One shoe is missing. It is very sad.',"Oh, there are two. I only looked at one foot. They don't fit."],
 ['li','bear','miss','T','One arm is missing. A dog told me.',"I can't lie to a bear. It's fine, and it belongs to 2003."],
 ['surfer','camera','year','T',"I'd like to return this, please. It belongs to 751.",'Oh, the label says 1937! Sorry. It belongs to 1937.'],
 ['vega','bell','year','T','This must go back, please. It belongs to 2026.',"You're right, I can't read old numbers. It belongs to 599 BC."],
 ['hugh','hat','year','T',"I'd like to return this. It belongs to 1102, I'm sure of it.","Good lady, I don't read very well. It belongs to 1937."],
 ['li','umbrella','year','T',"I'd like to return this. It belongs to 751, like me.",'Ah. That was my wine talking. It belongs to 2026.'],
 ['singer','drum','year','T','This must go back, darling. It belongs to 2003.','Oh! I read it in the dark. It belongs to 751.']
].map(q=>({g:q[0],n:q[1],sus:q[2],k:q[3],s:q[4],p:q[5]}));

/* ===================================================== the answers ===================================================== */
const cap=s=>s[0].toUpperCase()+s.slice(1);
/* the reason and what follows from it, as two halves of a sentence */
function reasonOf(n,k){const t=THING[n],pl=t.pl;switch(k){case 'T':return (pl?'they belong to ':'it belongs to ')+t.y;case 'G':return pl?'they were a gift':'it was a gift';case 'F':return pl?"they don't fit":"it doesn't fit";}return t.miss||"it's damaged";}
function resultOf(n,k){const pl=THING[n].pl;switch(k){case 'T':return pl?'they must go back':'it must go back';case 'G':return pl?'you can keep them':'you can keep it';case 'F':return 'you can have a refund';}return "there's no refund";}
/* a half: c its first word ('because', 'so', 'if' or none), h what it is ('A' the reason, 'R' the result), no: another guest's result */
const half=(c,h,s,no)=>({c,h,s,no:!!no,label:c?c+' '+s:s});
function join(l,r){/* the whole sentence, as it is printed */const a=cap(l.label);return l.c?a+', '+r.label+'.':r.c==='so'?a+', '+r.label+'.':r.c==='because'?a+' '+r.label+'.':a+'. '+cap(r.label)+'.';}
/* '' = right; or what is wrong with it */
function judge(l,r){if(l.c==='because'&&r.c==='so')return 'both';if(l.c==='if'&&r.c==='so')return 'ifso';if(l.h===r.h)return 'twice';if(r.no)return 'other';if(l.h==='R'&&r.c==='so')return 'round';return '';}
const SAY={hello:'Listen to the reason, dear. The reason decides, not the thing.',strange:"If something is strange, don't stamp it. Ask.",late:'Let me do this one, dear.',end:'Every reason is in my book now, and nobody cried. Thank you, dear!'};
const GOOD=['Now that is a good answer.','You have a good ear, dear.','Very clear, dear. I almost smiled.'];
const BAD={T:"It isn't from your guest's time, dear. It has to go back.",G:'Listen again, dear. Somebody gave it away, and it was a gift.',F:"It's too big or too small, dear. That's a refund.",D:"It's damaged, dear. There's no refund for that.",M:"Something is missing, dear. There's no refund for that.",
 dam:'Look at it, dear. Is it really damaged?',miss:'Look again, dear. Is anything missing?',year:'Read the label, dear. Is that the same year?'};
const JOIN={both:'Because and so together? One of them is enough, dear.',ifso:"After if, you don't need so, dear.",twice:'You said the same thing twice, dear. Where is the reason?',other:"That's another stamp, dear. Look at your ticket.",round:"That's the wrong way round, dear. What comes first?"};
const MINE={explain:'Could you explain, please?',again:'Could you repeat that, please?'};
const WORDS={T:['return','belong','must'],G:['keep','gift'],F:['refund','fit'],D:['refund','damaged'],M:['refund','missing'],X:['explain','reason'],J:['because','so','if']};
const kindOf=q=>q.k==='D'&&THING[q.n].miss?'M':q.k;

/* a rubber stamp's mark in its own colour (hotel.stampMark is always red) */
function mark(c,x,y,s,col,k,z){if(k<=0)return;const w=textW(c,s,z,'J')+16,h=z+12,q=1+(1-Math.min(1,k))*0.5;c.save();c.translate(x,y);c.rotate(-0.1);c.scale(q,q);c.globalAlpha=0.95*Math.min(1,k*1.6);c.strokeStyle=col;c.lineWidth=3;c.strokeRect(-w/2,-h/2,w,h);c.lineWidth=1;text(c,s,0,0.5,z,col,'center','J');
 c.globalAlpha=0.7*Math.min(1,k);for(let i=0;i<14;i++){const e=i%2,a=e?(i*61%w)-w/2:(i%4?w/2-1:-w/2-1),b=e?(i%4>1?h/2-1:-h/2-1):(i*37%h)-h/2;R(c,a,b,i%3?2:3,2,PAL.paper);}c.globalAlpha=1;c.restore();}

MiniGames.titles.patscounter="Pat's Counter";
MiniGames.register('patscounter',function(){
 const g={rulebook:true,controls:'tap',outro:true,view:{minH:288},voice:PATID,capX:376,clock:[0,38,36,34],cfg:{warm:2,rush:3},minWords:4,maxWords:9,title:"PAT'S COUNTER",
  card:{face:'assets/characters/face-cxpat.png',host:'Pat',goal:'Listen to the reason, stamp it, and say why.'}};
 g.idsFor=function(lv){const o={};['return','keep','refund','fit','damaged','missing','gift','belong','because','so','if'].forEach(w=>o[w]=1);if(lv>1)['must','explain'].forEach(w=>o[w]=1);if(lv>2)o.reason=1;return o;};
 g.wordBy=id=>Object.assign({id,t:id},S.word(id)||{},{draw:S.hearIcon});
 g.wordOf=function(id){return this.rt.words.find(w=>w.id===id)||this.wordBy(id);};
 g.makeWords=function(list,ctx,opts){
  const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1)),ok=this.idsFor(lv),ws=S.take(list,ctx,{n:8,month:11,only:w=>!!ok[w.id]}),ids=shuffle(Object.keys(ok));
  while(ws.length<6&&ids.length){const id=ids.shift();if(!ws.some(w=>w.id===id))ws.push(this.wordBy(id));}
  /* eight things a round: two to warm up, the new words, the last one */const fresh=ws.some(w=>w.isNew!==undefined)?ws.filter(w=>w.isNew).length:2;this.cfg={warm:2,rush:5-Math.min(2,fresh)};return ws;};
 g.init=function(rt){
  this.rt=rt;this.fin=new S.Finger(this);S.preload([ART,H.KITP||'assets/world/nov-guestform-kit.png'].concat([].concat.apply([],Object.values(GUEST).map(q=>S.hostPics(q.who))),S.hostPics(PATID)));
  this.used=[];this.said={};this.n=0;this.people=[];this.next=null;this.now=null;this.q=[];this.cur=null;this.last=null;this.belt=0;this.press=null;this.keys=[];this.left=this.right=null;this.up=0;this.ink='';this.inkN=0;this.wrongN={};this.coins=[];this.kept=[];this.goodN=0;this.cloth=1;this.bot=0;this.ot=0;this.tickT=0;this.done=[];
  /* where the false reasons come: never while she warms up */
  const lv=this.level,a=lv===1?[4+(Math.random()*2|0)]:lv===2?[3,6]:[2,4,6];this.lieAt=a.map(x=>x+(lv>1&&Math.random()<0.4?1:0));
  this.st='in';this.stT=rt.round===1?0.4:0.3;if(rt.round===1&&!rt.auto){this.say(PATID,SAY.hello,{k:'pat'});if(rt.watch||rt.gsave&&rt.gsave.n<5)this.say(PATID,SAY.strange,{k:'pat'});}this.onView(rt.vw);this.bring();};
 /* checks/practice-pics.js waits for this: a thing on the belt and its guest talking */
 Object.defineProperty(g,'word',{get(){return this.st==='judge'&&this.now&&this.now.x>200?this.now.c.k:null;}});

 /* ================= layout ================= */
 g.onView=function(v){
  const fl=this.fl=Math.round(v.H-v.bot),top=this.top=Math.round(41+v.top),kh=this.kh=Math.round(Math.max(33,Math.min(47,33+(fl-290)*0.17)));
  this.mh=kh*2+4+17;this.my=fl-this.mh;/* the ticket printer, or the stamps in front of it */
  this.ty=this.my-36;this.foot=this.my-9;/* where things stand on the belt */
  this.feet=this.ty+Math.max(26,Math.min(46,top+50+124-this.ty));this.head=this.feet-124;
  this.wall=this.ty-6;this.shelf=Math.max(this.wall,top+4+200);
  this.tk={x:290,y:this.my-49,w:346,h:47};this.rules={x:452,y:top+2,w:182,h:Math.min(136,this.tk.y-top-5)};this.rules.y+=Math.max(0,Math.round((this.tk.y-top-this.rules.h)*0.35)-2);
  const sh=80,sy=Math.round(this.my+(fl-this.my-sh)/2+1);this.stamps=ST.map((s,i)=>({id:s.id,x:7+i*115,y:sy,w:108,h:sh}));this.ask1={x:473,y:sy+4,w:161,h:sh-12};
  if(this.L1)this.layKeys();if(this.fin)this.fin.stop();};
 g.layKeys=function(){const y=this.my+12,kh=this.kh,ks=[];this.L1.forEach((o,i)=>ks.push({id:'L'+i,side:0,i,o,x:7,y:y+i*(kh+4),w:204,h:kh}));const n=this.R1.length,w=n>2?204:414;this.R1.forEach((o,i)=>ks.push({id:'R'+i,side:1,i,o,x:219+(n>2?i%2:0)*(w+6),y:y+(n>2?i>>1:i)*(kh+4),w,h:kh}));this.keys=ks;};

 /* ================= who comes next ================= */
 /* one guest and one thing ahead of her: the runner keeps the next question where it is, a missed word comes after it */
 g.choose=function(top){
  const lv=this.level,phase=top?top.phase:'finale',want=top&&top.word?top.word.id:null,u=this.used,l1=u[u.length-1],l2=u[u.length-2],easy=phase==='show'||phase==='warm',i=u.filter(q=>!q.demo).length;
  const lie=!easy&&(this.lieAt[0]<=i),pool=lie?X.filter(q=>lv>1||q.sus!=='year'):C.filter(q=>phase==='show'?q.k==='G'&&!q.tw:easy?!q.tw:lv>1||!q.tw);if(lie)this.lieAt.shift();
  let best=null,bs=-1e9;const pair=u.some(a=>u.some(b=>a.n===b.n&&a.k==='G'&&b.k!=='G'));
  for(const q of pool){let s=Math.random()*2;if(u.some(a=>a.src===q))s-=40;if(l1){if(l1.g===q.g)s-=12;if(l1.n===q.n)s-=9;if(l1.k===q.k)s-=4;if(l2){if(l2.g===q.g)s-=6;if(l2.n===q.n)s-=5;if(l2.k===q.k&&l1.k===q.k)s-=8;}}
   const same=u.find(a=>a.n===q.n&&a!==l1&&a!==l2);if(same)s+=same.k===q.k||same.g===q.g?-9:!pair&&i>=3&&(same.k==='G')!==(q.k==='G')?9:-1.5;s-=u.filter(a=>a.k===q.k).length*0.9+u.filter(a=>a.g===q.g).length*0.8;
   if(want&&WORDS[lie?'X':kindOf(q)].indexOf(want)>=0)s+=3;if(q.tw)s+=lv===3?2.2:0.6;if(s>bs){bs=s;best=q;}}
  const o=Object.assign({src:best,demo:phase==='show',lie:!!best.sus},best);if(easy&&phase==='warm'&&lv===1)o.easy=true;o.bad=o.k==='D'&&!o.sus||!!o.x;u.push(o);return o;};
 g.bring=function(){/* the next guest waits at the left with his thing on the belt */const rt=this.rt,d=rt.dir,skip=this.now&&rt.turn&&!rt.turn.done?0:0,top=d.q[skip];if(this.next||!top&&d.finale)return;const c=this.choose(top);this.next={c,g:GUEST[c.g],x:-60,px:-46,to:50,pto:26,st:'wait',_d:0,phase:top?top.phase:'finale'};this.people.push(this.next);};
 g.ask=function(){
  const rt=this.rt,d=rt.dir;if(!this.next)this.bring();const p=this.next;if(!d.q.length&&d.finale||!p){rt.nextTurn();this.finish();return;}
  const c=p.c,top=d.q[0],ok=this.idsFor(this.level),ws=(c.lie?WORDS.X:[]).concat(WORDS[kindOf(c)]);let want=top&&top.word?top.word.id:null;if(!top){let n=0;for(const id in d.miss)if(d.miss[id]>n){n=d.miss[id];want=id;}}
  const main=want&&(ws.indexOf(want)>=0||WORDS.J.indexOf(want)>=0)?want:ws.filter(w=>ok[w])[0]||ws[0];if(top)top.word=this.wordOf(main);else{d.finale=true;d.q.push({word:this.wordOf(main),phase:'finale',pic:false,text:false,special:true});}
  const t=rt.nextTurn();if(!t)return;this.n++;this.now=p;this.next=null;p.st='come';p.to=226;p.pto=116;this.c=c;this.want=want;this.real=c.lie?null:c.k;this.asked=0;this.press=null;this.mk=null;this.ink='';this.strike=null;this.wrongN={};this.missN=0;this.bot=0;this.botBad=null;this.L1=this.R1=null;this.keys=[];this.left=this.right=null;this.last=null;this.q=[];this.tkx=0;this.tko=0;this.fade=0;t.said=c.s;
  const s=c.easy?c.p:c.s;this.line={v:p.g.v,s,k:'g'};this.st='come';this.stT=0;this.bring();};
 g.say=function(v,s,o){this.q.push(Object.assign({v,s},o||{}));};
 g.talking=function(){return !!this.cur||this.q.length>0;};

 /* lines one after the other; the clock waits for them */
 g.talkStep=function(dt){let l=this.cur;if(l){l.t+=dt;if(l.cut){l.cut=false;this.start(l);return;}if(!(l.t>=l.min&&l.done||l.t>l.max))return;l.over=true;l.w=(l.w||0)+dt;if(l.w<(l.k==='g'?0.15:l.k==='bye'?0.35:0.3))return;if(l.k==='g')this.last=l;this.cur=null;return;}
  if(this.st==='come'||!this.q.length)return;this.start(this.q.shift());};
 g.start=function(l){const rt=this.rt,slow=!!(l.slow||l.k==='g'&&rt.turn&&rt.turn.slow&&this.level<3||rt.dir.slow);this.cur=l;l.t=0;l.w=0;l.over=false;l.done=false;l.min=0.45+l.s.length*0.04;l.max=2.5+l.s.length*0.16;
  S.speak(rt,[[l.v,l.s]],slow).then(()=>{if(rt.paused)l.cut=true;else l.done=true;});};
 g.again=function(slow){if(!this.live()||!this.line)return;this.q=[{v:HER,s:MINE.again,k:'me'},Object.assign({},this.line,{slow:!!slow})];this.cur=null;};

 /* ================= her hands ================= */
 g.live=function(){const t=this.rt.turn;return (this.st==='judge'||this.st==='join')&&!!t&&!t.done&&!this.rt.ending;};
 g.targets=function(){if(!this.live())return [];const o=[];if(this.st==='judge'){for(const s of this.stamps)if(!this.wrongN[s.id])o.push(s);o.push(Object.assign({id:'explain'},this.ask1));}else if(this.up>0.9)for(const k of this.keys)o.push(k);
  const p=this.now;if(p)o.push({id:'guest',x:p.px-42,y:this.head,w:84,h:Math.max(40,this.ty-this.head)});return o;};
 g.hit=function(x,y){let r=null,bd=1e9;for(const q of this.targets()){if(x>=q.x-3&&x<=q.x+q.w+3&&y>=q.y-3&&y<=q.y+q.h+3){const d=Math.hypot(x-q.x-q.w/2,(y-q.y-q.h/2)*1.4);if(d<bd){bd=d;r=q;}}}return r;};
 g.onDown=function(x,y){if(!this.live())return false;const q=this.hit(x,y);if(!q)return false;this.pick(q.id);return true;};
 g.onUp=function(){};g.onMove=function(){};
 g.pick=function(id){if(!this.live()||!id)return;this.bot=0;if(id==='guest'){this.again(true);return;}if(id==='explain'){this.explain();return;}if(this.st==='judge'){if(ST.some(s=>s.id===id)&&!this.wrongN[id])this.stamp(id);return;}const k=this.keys.find(q=>q.id===id);if(k)this.key(k);};
 g.onHear=function(){this.again(true);};
 g.onHint=function(){const t=this.rt.turn;if(!this.live())return;if(!t.hint){t.hint=true;this.rt.ctx.hints=(this.rt.ctx.hints|0)+1;}Sound.pop();if(this.st==='judge'&&!this.cur)this.again(true);};

 /* "Could you explain, please?" */
 g.explain=function(){
  const rt=this.rt,t=rt.turn,c=this.c;if(this.asking)return;Sound.pick();if(!c.lie&&!this.asked)rt.slip(t);this.asked++;this.asking=true;this.line={v:this.now.g.v,s:c.p,k:'g'};this.last=null;this.q=[{v:HER,s:MINE.explain,k:'me'},Object.assign({truth:true},this.line)];this.cur=null;
  if(c.lie&&this.real===null){this.real=c.k;if(!t.missed&&!t.demo)rt.test('explain',true);this.wrongN={};this.sheep=0.5;if(t.clock)t.clock.t=Math.max(t.clock.t,t.clock.max*0.8);}};
 g.stamp=function(id){this.q=[];if(this.cur&&this.cur.k==='g')this.last=this.cur;this.cur=null;this.rt.speaking=0;try{window.Snd&&Snd.stop&&Snd.stop();}catch(e){}this.press={id,t:0};this.st='stamp';this.asking=false;};
 g.stampStep=function(dt){
  const p=this.press,rt=this.rt,t=rt.turn,a=p.t;p.t+=dt*Math.max(1,rt.speed());
  if(a<0.24&&p.t>=0.24){Sound.tone(95,0.16,'square',0.13,48);Sound.tone(1400,0.03,'square',0.03,300);rt.shake(0.1);this.mk={id:p.id,t:0};}
  if(p.t<0.62)return;this.press=null;const right=this.real&&stampOf(this.real).id===p.id;
  if(right){Sound.tone(1047,0.07,'triangle',0.06);Sound.tone(1568,0.1,'triangle',0.05,null,0.07);if(!t.missed&&!t.hint&&!t.demo)WORDS[kindOf(this.c)].forEach(w=>rt.test(w,true));this.open();}
  else this.wrongStamp(p.id);};
 g.miss=function(id){const rt=this.rt,t=rt.turn;this.missN++;if(!t.missed&&!t.demo){if(id&&id!==t.word.id){t.word=this.wordOf(id);if(!rt.dir.met.some(m=>m.id===id))rt.dir.met.push(t.word);}rt.markMiss(t);}if(t.clock)t.clock.t=Math.max(t.clock.t,t.clock.max*0.5);return rt.failed;};
 g.wrongStamp=function(id){
  const rt=this.rt,c=this.c,f=this.tk;rt.fxWrong(f.x+f.w-56,f.y+34);this.mk.no=true;if(!this.real)this.mk.t=0;this.wrongN[id]=1;if(this.miss(this.real?WORDS[kindOf(c)][c.k==='T'?0:1]||null:'explain')){this.q=[];return;}
  this.q=[{v:PATID,s:this.real?BAD[kindOf(c)]:BAD[c.sus],k:'pat'}];this.st='judge';this.stT=0;};

 /* ================= the ticket printer ================= */
 g.open=function(){
  const c=this.c,t=this.rt.turn,A=reasonOf(c.n,c.k),r=resultOf(c.n,c.k),oth=shuffle(['T','G','F','D'].filter(k=>k!==c.k))[0],o=resultOf(c.n,oth),easy=t.demo||t.phase==='warm';
  let f=easy?1:1+(Math.random()*3|0);if(!easy&&this.lastF===f)f=f%3+1;this.lastF=f;
  this.L1=f===1?[half('because','A',A),half('','A',A)]:f===2?[half('because','A',A),half('','R',r)]:[half('if','A',A),half('because','A',A)];
  this.R1=easy?[half('','R',r),half('so','R',r)]:f===2?[half('','R',r),half('so','R',r),half('because','A',A),half('so','A',A)]:[half('','R',r),half('so','R',r),half('','R',o,1),half('so','R',o,1)];
  this.L1=shuffle(this.L1);this.R1=shuffle(this.R1);this.left=this.right=null;this.ink='';this.strike=null;this.st='join';this.bot=0;this.layKeys();Sound.tone(300,0.16,'sawtooth',0.03,620);};
 const click=()=>{Sound.tone(1900,0.018,'square',0.045,700);Sound.tone(210,0.035,'square',0.06,110);};
 g.key=function(k){click();const s=k.side?'right':'left';this[s]=this[s]===k.o?null:k.o;if(this.left&&this.right){this.st='print';this.ink=join(this.left,this.right);this.inkN=0;this.stT=0;this.bad=judge(this.left,this.right);this.q=[];if(this.cur&&this.cur.k==='g')this.last=this.cur;this.cur=null;try{window.Snd&&Snd.stop&&Snd.stop();}catch(e){}if(!this.bad)this.say(HER,this.ink,{k:'mine'});}};
 g.printStep=function(dt){
  const rt=this.rt,t=rt.turn,n0=this.inkN|0;this.inkN=Math.min(this.ink.length,this.inkN+dt*62);if((this.inkN|0)>n0&&(this.inkN|0)%3===0)Sound.tone(1500+((this.inkN|0)%5)*60,0.012,'square',0.025,700);if(this.inkN<this.ink.length)return;this.stT+=dt;
  if(this.bad){if(this.stT<0.25)return;if(!this.strike){this.strike={k:this.bad,t:0};const f=this.tk;rt.fxWrong(f.x+f.w-56,f.y+34);const w=this.bad==='both'?'because':this.bad==='ifso'?'if':this.bad==='round'?'so':WORDS[kindOf(this.c)][0];if(this.miss(w)){this.q=[];return;}this.q=[{v:PATID,s:JOIN[this.bad],k:'pat'}];return;}
   if(!this.talking()&&this.stT>1.1){this.right=null;this.ink='';this.strike=null;if(this.bad!=='other')this.left=null;this.st='join';this.bot=0;}return;}
  if(this.talking())return;
  const f=this.tk;if(!t.missed&&!t.hint&&!t.demo)[this.left.c,this.right.c].forEach(w=>{if(w)rt.test(w,true);});rt.fxRight(f.x+f.w-56,f.y+34);if(t.special)rt.fxHearts(f.x+f.w/2,f.y-6);const clean=!t.missed&&!t.hint;rt.endTurn(t);this.result(clean);};
 /* what happens to the thing */
 g.result=function(clean){
  const c=this.c,p=this.now,t=this.rt.turn;this.st='out';this.stT=0;this.happy=c.k==='G'||c.k==='F';this.done.push({p,k:c.k,n:c.n,bad:c.bad,ink:t.demo?'':this.ink});if(!t.demo&&clean&&(this.goodN++)%3===2)this.say(PATID,GOOD[(this.goodN/3|0)%3],{k:'pat'});this.say(p.g.v,this.happy?p.g.ok:p.g.no,{k:'bye'});
  if(c.k==='F')for(let i=0;i<5;i++)this.coins.push({t:-0.1*i,x:this.tk.x+20,y:this.tk.y+10,to:p.px,ty:this.ty-22});if(c.k==='F')Sound.coin();};
 g.outStep=function(dt){
  const k=this.c.k,p=this.now,a=this.stT;this.stT+=dt;if(k==='G'){p.hold=Math.min(1,this.stT/0.35);if(a<0.35&&this.stT>=0.35){Sound.star(0);this.rt.fxHearts(p.px+48,this.ty-46);}}
  if(this.stT>(k==='G'?1:0.3))this.tko=Math.min(1,this.tko+dt*0.9*Math.max(1,this.rt.speed()));
  if(this.stT>0.9&&!this.talking())this.leave();};
 g.leave=function(){const p=this.now;p.st='go';p.pto=790;p.gone=true;this.line=null;this.last=null;this.st='away';this.stT=0.2;this.tko=1;};
 g.onTimeUp=function(turn){
  const c=this.c;if(this.fin.busy())this.fin.p=null;this.fin.down=false;this.real=c.k;this.press=null;this.mk={id:stampOf(c.k).id,t:0};this.L1=this.R1=null;this.keys=[];this.left=this.right=null;this.strike=null;this.ink=join(half('','A',reasonOf(c.n,c.k)),half('so','R',resultOf(c.n,c.k)));this.inkN=this.ink.length;this.rt.endTurn(turn);this.q=[{v:PATID,s:SAY.late,k:'pat'}];this.cur=null;this.last=null;this.asking=false;this.st='late';this.stT=2.6;};

 /* ================= every moment ================= */
 g.update=function(dt){
  const rt=this.rt,t=rt.turn;if(this.mk)this.mk.t+=dt;if(this.strike)this.strike.t+=dt;if(this.sheep>0)this.sheep-=dt;if(this.tickT>0)this.tickT-=dt;
  const up=(this.st==='join'||this.st==='print')&&this.L1?1:0;this.up+=(up-this.up)*(1-Math.pow(0.00002,dt));if(Math.abs(up-this.up)<0.02)this.up=up;
  const cl=this.level>2&&!(t&&!t.done&&t.hint&&this.st==='judge')?1:0.12;this.cloth+=(cl-this.cloth)*(1-Math.pow(0.002,dt));
  this.coins.forEach(q=>{q.t+=dt;});this.coins=this.coins.filter(q=>q.t<0.6);
  this.moveStep(dt);this.talkStep(dt);if(this.asking&&!this.talking())this.asking=false;
  if(t&&!t.done&&(!this.live()||this.talking()))rt.talkT=Math.max(rt.talkT,0.11);
  if(this.st==='over'){this.end(dt);return;}if(rt.ending)return;
  if(this.st==='in'){if(rt.auto)this.q=[],this.cur=null;if(this.stT>0)this.stT-=dt;else if(!this.talking())this.ask();}
  else if(this.st==='come'){if(this.now.x>=this.now.to-1){this.now.st='here';this.st='judge';this.q=[Object.assign({},this.line)].concat(this.q);}}
  else if(this.st==='stamp')this.stampStep(dt);
  else if(this.st==='print')this.printStep(dt);
  else if(this.st==='out')this.outStep(dt);
  else if(this.st==='late'){this.stT-=dt;if(this.stT<1)this.tko=Math.min(1,this.tko+dt);if(this.stT<=0&&!this.talking())this.leave();}
  else if(this.st==='away'){this.stT-=dt;if(this.stT<=0)this.ask();}
  this.auto(dt);this.fin.step(dt);};
 /* the belt carries the things, the people walk beside them; both get quicker */
 g.moveStep=function(dt){
  const sp=Math.max(0.9,this.rt.speed()),v=330*sp;let run=0;for(const p of this.people){const d=p.to-p.x,m=Math.min(Math.abs(d),v*dt);if(m>0.01){p.x+=d>0?m:-m;run=Math.max(run,m);}const w=p.pto-p.px,q=Math.min(Math.abs(w),(p.st==='go'?320:230)*sp*dt);if(q>0.01){p.px+=w>0?q:-q;p._d+=q;p.mv=w>0?2:1;}else p.mv=0;}
  if((this.st==='out'||this.st==='late'||this.st==='away')&&this.tko>0&&this.tko<1)run=Math.max(run,v*dt);this.belt=(this.belt+run)%16;this.run=run>0;if(this.run){this.hum=(this.hum||0)-dt;if(this.hum<=0){this.hum=0.09/sp;Sound.tone(120,0.03,'square',0.012,90);}}
  this.people=this.people.filter(p=>!(p.st==='go'&&p.px>=785));};

 /* the example and the checks: the same taps she makes */
 g.solve=function(){for(const l of shuffle(this.L1))for(const r of shuffle(this.R1))if(!judge(l,r))return [l,r];return [this.L1[0],this.R1[0]];};
 g.auto=function(dt){
  const rt=this.rt,f=this.fin,t=rt.turn;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.lockT>0)return;this.bot+=dt;if(this.bot<(t.demo?0.5:0.12))return;
  const v=t.demo?380:1100,w=t.demo?0.16:0.05,tap=q=>{this.bot=0;f.go([[q.x+q.w/2,q.y+q.h*0.6,w]],null,v);};
  if(this.botBad===null){this.botBad='';if(rt.auto&&rt.err&&!t.demo&&Math.random()<rt.err)this.botBad=this.c.lie||Math.random()<0.5?'stamp':'join';}
  if(this.st==='judge'){if(this.talking()&&(!rt.auto||this.cur&&this.cur.t<0.6||this.q.length))return;
   if(this.botBad==='stamp'){this.botBad='';const s=this.stamps.find(q=>!this.real||q.id!==stampOf(this.real).id);if(s){tap(s);return;}}
   if(this.real===null){tap(this.ask1);return;}tap(this.stamps.find(s=>s.id===stampOf(this.real).id));return;}
  if(this.up<0.95)return;if(this.botBad==='join'){this.botBad='';const b=[];this.L1.forEach(l=>this.R1.forEach(r=>{if(judge(l,r))b.push([l,r,judge(l,r)==='both'?1:0]);}));b.sort((x,y)=>y[2]-x[2]);this.plan=b.length?b[0]:null;}
  const p=this.plan&&this.L1.indexOf(this.plan[0])>=0?this.plan:(this.plan=t.demo?[this.L1.find(l=>l.c==='because'),this.R1.find(r=>!r.c)]:this.solve());
  if(this.left!==p[0]){tap(this.keys.find(k=>k.o===p[0]));return;}const k=this.keys.find(q=>q.o===p[1]);this.plan=null;tap(k);};

 /* ================= the end: they come back, with what they were allowed to keep ================= */
 g.finish=function(){this.st='over';this.ot=0;this.oi=0;this.rt.cap=null;this.now=null;this.line=null;this.last=null;this.cur=null;this.q=[];this.L1=this.R1=null;this.mk=null;this.tko=1;const seen=[],l=this.done.slice().reverse().sort((a,b)=>'GFTD'.indexOf(a.k)-'GFTD'.indexOf(b.k)).filter(q=>{if(seen.indexOf(q.p.g)>=0)return false;seen.push(q.p.g);return true;}).slice(0,3);
  this.people=this.people.filter(p=>p.st==='go');l.forEach((q,i)=>{const at=[276,158,40][i];this.people.push({c:{n:q.n,bad:q.bad},g:q.p.g,st:'over',x:at-120,to:at+54,px:-60-i*70,pto:at,_d:i*7,none:q.k!=='G',coins:q.k==='F',ov:true});});
  /* one of each stamp first, then the latest */const w=this.done.filter(q=>q.ink).reverse(),o=[];w.forEach(q=>{if(!o.some(z=>z.k===q.k))o.push(q);});w.forEach(q=>{if(o.length<4&&o.indexOf(q)<0)o.push(q);});this.slips=o.slice(0,4).reverse();};
 g.end=function(dt){const rt=this.rt;this.ot+=dt;const a=this.people.filter(p=>p.st==='over');
  if(this.oi===0&&this.ot>0.3){this.oi=1;H.bellSound();}
  if(this.oi===1&&(this.ot>3.4||a.every(p=>p.px===p.pto))){this.oi=2;this.say(PATID,SAY.end,{k:'pat'});Sound.star(2);a.forEach(p=>{if(!p.none)rt.fxHearts(p.px+54,this.ty-46);});this.cheer=1;}
  if(this.oi===2&&!this.talking()&&this.ot>3.6){this.oi=3;rt.endRound();}};

 /* ================= drawing ================= */
 g.draw=function(c,t){
  const rt=this.rt,v=rt.vw,ty=this.ty,sy=Math.round((this.shelf-this.wall)/2),cur=this.cur,busy=cur&&!cur.over;
  H.lobby(this,c,{foot:this.wall,floor:'wood',dark:0.24,key:'pat'+this.shelf,things:[{p:'cx-years',year:2126,x:-144,y:sy},{p:'cx-years',year:1102,x:-45,y:sy},{p:'cx-years',year:1937,x:53,y:sy},{p:'cx-book',x:157,y:Math.round((ty+10-this.wall)/2)},{p:'cx-years',year:2003,x:225,y:sy},{p:'cx-years',year:751,x:323,y:sy}]});
  H.lampLight(c,408,this.head+30,118,t);H.lampLight(c,176,this.head+60,120,t+2);
  this.drawRules(c,t);
  const order=this.people.slice().sort((a,b)=>(a.st==='wait'?0:a.st==='go'?1:2)-(b.st==='wait'?0:b.st==='go'?1:2)||a.px-b.px);
  for(const p of order){const here=p===this.now,talk=here&&busy&&(cur.k==='g'||cur.k==='bye'),hop=p.st==='over'&&this.cheer&&!p.mv||here&&this.st==='out'&&this.happy?Math.abs(Math.sin(t*7+p.px))*6:here&&this.sheep>0?Math.sin(this.sheep/0.5*3.14)*6:0;
   H.person(c,p.g.who,p.px,this.feet-(p.st==='wait'?6:0),{t,talk,row:p.mv||0,fr:p.mv?Math.floor(p._d/20)%4:0,hop});}
  H.person(c,PATID,408,this.feet,{t,talk:busy&&cur.k==='pat',hop:0});
  this.drawCounter(c,v,t);
  /* the things: each in front of its guest, the year of its home on a label */
  for(const p of order){if(p.coins)for(let i=0;i<4;i++)P.coin(c,Math.round(p.px+30+(i%3)*13+(i>2?6:0)),this.foot-15-(i>2?9:0));if(p.none)continue;const here=p===this.now,q=p.c;if(p.st==='go'){if(p.gone&&p.hold)thing(c,q.n,p.px+48,this.ty+2,q.bad);continue;}
   let x=p.x,f=this.foot,off=here&&this.tko&&!p.hold?this.tko*520:0;if(p.hold){const k=p.hold;x=p.x+(p.px+48-p.x)*k;f=this.foot+(this.ty+4-this.foot)*k-Math.sin(k*3.14)*26;}else if(p.ov)f=this.foot;
   if(!p.hold)S.blob(c,x+off,f,38,0.4);const a=p.hold||p.ov||!here?0:Math.max(0,Math.min(1,(p.x-70)/60)),y=THING[q.n].y;if(a){c.globalAlpha=a;this.tag(c,x+off,f,y,true);c.globalAlpha=1;}thing(c,q.n,x+off,f,q.bad);if(a){c.globalAlpha=a;this.tag(c,x+off,f,y);c.globalAlpha=1;}}
  this.drawTicket(c,t);
  if(this.up<0.98&&this.st!=='over')this.drawStamps(c,t);
  if(this.up>0.01)this.drawMachine(c,v,t);
  if(this.st==='over')this.drawSlips(c);
  for(const q of this.coins)if(q.t>0){const k=q.t/0.6;P.coin(c,Math.round(q.x+(q.to-q.x)*k)-6,Math.round(q.y+(q.ty-q.y)*k-Math.sin(k*3.14)*46)-6);}
  this.drawTalk(c,t);this.fin.draw(c);};
 /* a luggage label on a string, the year in big numbers */
 g.tag=function(c,x,f,y,back){const z=20,w=textW(c,y,z,'J')+24,X=Math.round(x-46-w/2),Y=Math.round(f-13);if(back){/* the string, behind the thing */for(let i=0;i<9;i++)R(c,X+w-7+i*3,Y+2-Math.round(Math.sin(i/9*1.7)*13),4,2,'#e6cf9c');return;}
  step(c,X-1.5,Y-1.5,w+3,23,INK);step(c,X,Y,w,20,'#efdcb4');R(c,X+2,Y,w-4,1.5,'#fff8e2');R(c,X+2,Y+18,w-4,2,'#d3b67e');step(c,X+w-9,Y+6,6,6,INK);R(c,X+w-7.5,Y+7.5,3,3,'#8a5a3a');text(c,y,X+7,Y+10.5,z,PAL.redD,'left','J');};
 /* the counter: mahogany, a black belt between two brass rails, green leather on her side */
 g.drawCounter=function(c,v,t){
  const l=-Math.ceil(v.l)-1,W=Math.ceil(v.W)+3,ty=this.ty,y=ty+9,h=this.my-3-y;H.table(c,v,ty,this.fl-ty+Math.ceil(v.bot)+4);
  R(c,l,y-3,W,h+8,'#1a100c');R(c,l,y-2,W,3,PAL.brass);R(c,l,y-2,W,1,PAL.brassL);R(c,l,y+1,W,h-2,'#2b2a30');R(c,l,y+1,W,1.5,'#111014');
  for(let i=-1;i*16<W+16;i++){const x=l+i*16+this.belt;R(c,x,y+2.5,2,h-4,'#1c1b20');R(c,x+2,y+2.5,1.5,h-4,'#45434c');}
  R(c,l,y+h-1,W,4,PAL.brass);R(c,l,y+h-1,W,1.5,PAL.brassL);R(c,l,y+h+3,W,1.5,PAL.brassD);for(let i=10;i<W;i+=64){R(c,l+i,y+h,3,2,PAL.brassD);}};
 /* Pat's four rules on the wall. Level 3: a cloth hangs over them */
 g.drawRules=function(c,t){
  const q=this.rules,im=pic(ART),x=q.x,y=q.y,w=q.w,h=q.h;c.globalAlpha=0.35;R(c,x+4,y+5,w,h,'#0c1c16');c.globalAlpha=1;R(c,x+w/2-1,y-6,2,8,'#c99130');
  R(c,x,y,w,h,INK);R(c,x+1.5,y+1.5,w-3,h-3,PAL.woodL);R(c,x+1.5,y+1.5,w-3,1.5,'#c98a58');R(c,x+5,y+5,w-10,h-10,PAL.brass);R(c,x+6.5,y+6.5,w-13,h-13,PAL.paper);
  const cw=(w-13)/2,ch=(h-13)/2,cx=x+6.5,cy=y+6.5;R(c,x+w/2-0.6,cy+4,1.2,h-21,PAL.line);R(c,cx+4,y+h/2-0.6,w-21,1.2,PAL.line);
  const lit=this.st==='judge'&&this.rt.turn&&this.rt.turn.hint&&this.real?this.real:null;
  ST.forEach((s,i)=>{const X=cx+(i%2)*cw,Y=cy+(i>>1)*ch,m=X+cw/2;if(lit===s.k){c.globalAlpha=0.55+0.35*Math.sin(t*6);R(c,X+2,Y+2,cw-4,ch-4,'#ffe07a');c.globalAlpha=1;}
   if(im){c.imageSmoothingEnabled=false;c.drawImage(im,s.i[0],s.i[1],24,17,Math.round(m-24),Math.round(Y+(ch-19-34)/2+1),48,34);}const z=16,tw=textW(c,s.s,z,'J')+10,by=Math.round(Y+ch-20);R(c,m-tw/2,by,tw,17,s.col);R(c,m-tw/2,by,tw,1,'rgba(255,255,255,.3)');text(c,s.s,m,by+9,z,'#fff','center','J');});
  if(this.level>2){const k=this.cloth,H1=Math.round((h+3)*k),x0=x-5,W=w+10,y0=y-4;R(c,x0-1,y0-1,W+2,H1+2,INK);for(let i=0;i<W;i+=2){const s=Math.sin(i*0.16+0.8)+0.4*Math.sin(i*0.37);R(c,x0+i,y0,2,H1,s>0.7?PAL.greenL:s<-0.7?'#123428':PAL.green);}
   R(c,x0,y0,W,3,PAL.brass);R(c,x0,y0,W,1,PAL.brassL);R(c,x0,y0+H1-7,W,2,PAL.brass);for(let i=1;i<W;i+=4)R(c,x0+i,y0+H1-4,2,5,i%8===1?PAL.brassL:PAL.brass);if(k>0.6)H.kit(c,'crest',x+w/2-26,y0+H1/2-30,2);}};
 /* the ticket: her answer on the left, the stamp on the right. It leaves with the thing */
 g.drawTicket=function(c,t){
  if(this.st==='over'||this.st==='in'||!this.now&&!this.c||this.tko>=1&&this.st!=='come')return;const q=this.tk,k=this.st==='come'?Math.min(1,Math.max(0,(this.now.x-50)/176)):1,x=q.x+Math.round(this.tko*520),y=q.y+Math.round((1-k)*30),w=q.w,h=q.h;if(this.st==='away')return;
  c.save();c.beginPath();c.rect(-60,-10,760,this.my+(this.up>0.01?-1:4)+10);c.clip();c.globalAlpha=0.35;R(c,x+4,y+4,w,h,'#0c0604');c.globalAlpha=1;R(c,x-1.5,y-1.5,w+3,h+3,INK);R(c,x,y,w,h,PAL.paper);R(c,x,y,w,1.5,'#fff');R(c,x+3,y+3,w-6,1,PAL.brass);R(c,x+3,y+h-4,w-6,1,PAL.brass);
  const sx=x+w-106;for(let j=y+5;j<y+h-5;j+=5)R(c,sx,j,1.4,3,PAL.line);
  if(this.ink){const s=this.ink.slice(0,this.inkN|0);let i=this.cut(this.ink),a=s.slice(0,i),b=s.slice(i).replace(/^ /,'');let z=16;while(z>14&&Math.max(textW(c,this.ink.slice(0,i),z),textW(c,this.ink.slice(i),z))>sx-x-18)z--;text(c,a,x+10,y+14.5,z,PAL.typed);text(c,b,x+10,y+33.5,z,PAL.typed);
   if(this.strike){const m=Math.min(1,this.strike.t/0.22),bo=this.strike.k==='both'||this.strike.k==='ifso',ww=textW(c,bo?'so':this.ink.slice(i+1),z);if(bo){R(c,x+8,y+32,(ww+5)*m,3,'#d2363a');R(c,x+8,y+35,(ww+5)*m,1,'#8a1420');}else H.ring(c,x+5,y+23,Math.min(sx-x-8,ww+12),21,m);}}
  else if(this.st==='join'&&(this.left||this.right)){/* the first half she chose stands there already */R(c,x+10,y+(this.left?40:21),sx-x-24,1.2,'#d8c8a0');text(c,this.left?cap(this.left.label):this.right.label,x+10,y+(this.left?14.5:33.5),16,PAL.typed);}
  else{H.kit(c,'crest',x+9,y+11,1);R(c,x+42,y+19,sx-x-56,1.2,'#d8c8a0');R(c,x+42,y+34,sx-x-56,1.2,'#d8c8a0');text(c,'My answer',x+42,y+12,14,'#b39a6c');}
  if(this.mk){const s=ST.find(o=>o.id===this.mk.id),m=this.mk.t/0.1;c.globalAlpha=1;if(this.mk.no){const f=Math.max(0,1-Math.max(0,this.mk.t-1.2)/0.5);if(f>0){c.save();c.globalAlpha=f;mark(c,sx+54,y+h/2,s.s,s.col,f<1?f:Math.min(1,m),20);c.restore();}if(f<=0)this.mk=null;}else mark(c,sx+54,y+h/2,s.s,s.col,Math.min(1,m),20);}
  c.restore();};
 /* the end: her own answers lie on the counter, each with its stamp */
 g.drawSlips=function(c){
  const l=this.slips||[],h=Math.min(47,Math.floor((this.mh-9)/2)),w=309,y0=this.my+Math.round((this.fl-this.my-h*2-5)/2)+1;l.forEach((q,i)=>{const k=Math.max(0,Math.min(1,(this.ot-0.5-i*0.22)/0.25)),e=1-(1-k)*(1-k);if(!k)return;
   const x=8+(i%2)*(w+6),y=y0+(i>>1)*(h+5)+Math.round((1-e)*130),sx=x+w-93,s=stampOf(q.k),j=this.cut(q.ink),a=q.ink.slice(0,j),b=q.ink.slice(j).replace(/^ /,'');let z=16;while(z>14&&Math.max(textW(c,a,z),textW(c,b,z))>sx-x-16)z--;
   c.globalAlpha=0.35;R(c,x+4,y+4,w,h,'#0c0604');c.globalAlpha=1;R(c,x-1.5,y-1.5,w+3,h+3,INK);R(c,x,y,w,h,PAL.paper);R(c,x,y,w,1.5,'#fff');R(c,x+3,y+3,w-6,1,PAL.brass);R(c,x+3,y+h-4,w-6,1,PAL.brass);for(let d=y+5;d<y+h-5;d+=5)R(c,sx,d,1.4,3,PAL.line);
   text(c,a,x+9,y+h/2-8.5,z,PAL.typed);text(c,b,x+9,y+h/2+9,z,PAL.typed);mark(c,sx+47,y+h/2,s.s,s.col,1,s.k==='D'?16:18);});};
 /* where the sentence breaks: between its two halves */
 g.cut=function(s){const i=s.indexOf(', ');if(i>0)return i+1;const j=s.indexOf(' because ');if(j>0)return j;const k=s.indexOf('. ');return k>0?k+1:s.length;};
 g.drawStamps=function(c,t){
  const im=pic(ART),rt=this.rt,dy=Math.round(this.up*(this.fl-this.my+20)),tu=rt.turn,on=this.live()&&this.st==='judge',hint=on&&tu&&tu.hint;if(!im)return;c.save();c.imageSmoothingEnabled=false;
  this.stamps.forEach((b,i)=>{const s=ST[i],fly=this.press&&this.press.id===s.id,no=this.wrongN[s.id],sel=hint&&this.real&&stampOf(this.real).id===s.id||on&&this.missN>1&&this.real&&stampOf(this.real).id===s.id;
   if(!fly){c.globalAlpha=0.4;R(c,b.x+4,b.y+b.h-5+dy,b.w-2,8,'#0c1c16');c.globalAlpha=1;if(sel){c.globalAlpha=0.5+0.3*Math.sin(t*7);step(c,b.x-4,b.y+34+dy,b.w+8,b.h-28,'#ffe07a');c.globalAlpha=1;}if(no)c.globalAlpha=0.38;this.stampAt(c,s,b.x,b.y+dy);c.globalAlpha=1;}});
  /* what she says: "Could you explain, please?" */
  const b=this.ask1,y=b.y+dy,go=hint&&!this.real||on&&this.missN>0&&!this.real,mine=this.cur&&this.cur.s===MINE.explain,dim=this.asking&&!mine;if(go||mine){c.globalAlpha=0.5+0.3*Math.sin(t*7);step(c,b.x-4,y-4,b.w+8,b.h+10,'#ffe07a');c.globalAlpha=1;}
  panel(c,b.x,y,b.w,b.h,mine?'#ffffff':dim?'#b9d3e6':'#dcecf8',{foot:'#a9c9d9'});for(let i=0;i<7;i++){R(c,b.x+22+i,y+b.h-1.5+i,14-2*i,1.2,INK);if(i<6)R(c,b.x+23.4+i,y+b.h-2+i,11.2-2*i,1.2,'#a9c9d9');}
  text(c,'Could you',b.x+b.w/2,y+b.h/2-12,17,INK,'center');text(c,'explain, please?',b.x+b.w/2,y+b.h/2+9,17,INK,'center');c.restore();
  /* the one in her hand: up, across to the ticket, down */
  if(this.press){const p=this.press,i=ST.findIndex(s=>s.id===p.id),b0=this.stamps[i],f=this.tk,X=f.x+f.w-106,Y=f.y-26,k=p.t<0.24?p.t/0.24:p.t<0.34?1:Math.max(0,1-(p.t-0.34)/0.28),e=k*k*(3-2*k);this.stampAt(c,ST[i],b0.x+(X-b0.x)*e,b0.y+(Y-b0.y)*e-Math.sin(e*3.14)*34);}};
 g.stampAt=function(c,s,x,y){const im=pic(ART);if(!im)return;c.imageSmoothingEnabled=false;x=Math.round(x);y=Math.round(y);c.drawImage(im,s.at[0],s.at[1],54,40,x,y,108,80);let z=24;while(z>18&&textW(c,s.s,z,'J')>88)z--;text(c,s.s,x+54,y+56.5,z,s.col,'center','J');};
 /* the ticket printer: black enamel and brass, like the hotel's typewriter */
 g.drawMachine=function(c,v,t){
  const l=-Math.ceil(v.l)-1,W=Math.ceil(v.W)+3,y=this.my,h=this.fl-y+Math.ceil(v.bot),dy=Math.round((1-this.up)*(h+8)),rt=this.rt,tu=rt.turn;c.save();c.translate(0,dy);
  R(c,l,y-2,W,h+6,'#0b0709');R(c,l,y,W,h+4,'#221a1e');R(c,l,y,W,1.5,'#6a5f64');R(c,l,y+1.5,W,2,'#3a3034');R(c,l,y+5,W,1.2,PAL.brass);/* the slot the ticket comes out of */step(c,this.tk.x-8,y-3,this.tk.w+16,7,'#0b0709');R(c,this.tk.x-6,y-2,this.tk.w+12,1.5,PAL.brassL);
  R(c,214,y+10,1.5,h-14,PAL.brassD);
  const live=this.st==='join',show=live&&tu&&(tu.hint||this.missN>1),sol=show?this.L1.map(a=>this.R1.map(b=>judge(a,b)?null:[a,b])).reduce((a,b)=>a.concat(b),[]).filter(Boolean):[];const best=sol.find(q=>q[0]===this.left)||sol[0];
  for(const k of this.keys){const on=k.o===this.left||k.o===this.right,lit=show&&best&&(this.left?k.o===best[1]||k.o===best[0]:k.o===best[0]);H.key(c,k,{label:k.side?k.o.label:cap(k.o.label),down:on,lit:on||lit,t:on?0.23:t,z:this.kh>42?17:16});}
  c.restore();};
 /* one bubble at a time: the guest's stays up while she thinks */
 g.drawTalk=function(c,t){
  const rt=this.rt,cur=this.cur,l=cur||(this.live()||this.st==='stamp'||this.st==='print'?this.last:null);if(rt.state!=='play'||!l||l.k==='mine')return;const x0=4-Math.min(20,rt.vw.l),x1=446,top=this.top-1,on=!!cur&&!cur.over,tu=rt.turn;
  if(l.k==='me'){if(l.s===MINE.explain)return;const q=H.wrap(c,l.s,16,300),w=q.w+20,h=q.h+12,x=Math.round(320-w/2),y=this.my-h-12;panel(c,x,y,w,h,'#dcecf8',{foot:'#a9c9d9'});for(let i=0;i<6;i++){R(c,x+w/2-6+i,y+h-1.5+i,12-2*i,1.2,INK);if(i<5)R(c,x+w/2-4.6+i,y+h-2+i,9.2-2*i,1.2,'#a9c9d9');}H.words(c,q,x+10,y+6,16);return;}
  if(l.k==='pat'){H.bubble(c,rt,{text:l.s,tx:408,y:this.head+4,x0,x1,top,fill:'#fff8d6',on});return;}
  if(!this.now)return;const wr=l.k==='bye'||rt.written(tu)||this.missN>0,p=(this.st==='judge'||this.st==='join')&&tu&&!tu.done?S.left(rt):null;H.bubble(c,rt,{text:l.s.replace(' BC','\u00a0BC'),hide:!wr,tx:this.now.px,y:this.head+2,x0,x1,top,p,on});};
 g.countPic=(c,x,y)=>{R(c,x+1,y+5,17,11,INK);R(c,x+2,y+6,15,9,PAL.paper);R(c,x+4,y+8,5,1,'#a3937a');R(c,x+4,y+11,4,1,'#a3937a');R(c,x+11,y+8,5,5,PAL.redL);R(c,x+12,y+9,3,3,PAL.paper);};

 /* every line they can say, for the voice builder (tools/minigame-lines.js) */
 g.allLines=function(){
  const o=[],n=(v,s)=>o.push([v,s]);C.concat(X).forEach(q=>{const v=GUEST[q.g].v;n(v,q.s);n(v,q.p);});Object.values(GUEST).forEach(q=>{n(q.v,q.ok);n(q.v,q.no);});
  Object.values(SAY).concat(GOOD,Object.values(BAD),Object.values(JOIN)).forEach(s=>n(PATID,s));Object.values(MINE).forEach(s=>n(HER,s));
  NAMES.forEach(m=>['T','G','F','D'].forEach(k=>{const A=reasonOf(m,k),r=resultOf(m,k);[[half('because','A',A),half('','R',r)],[half('if','A',A),half('','R',r)],[half('','A',A),half('so','R',r)],[half('','A',A),half('','R',r)],[half('','R',r),half('because','A',A)]].forEach(p=>n(HER,join(p[0],p[1])));}));
  const seen={};return o.filter(x=>{const k=x.join('|');return seen[k]?false:(seen[k]=true);});};
 return g;
});
})();
