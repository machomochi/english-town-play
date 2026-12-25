/* EnglishTown mini-game: The Exchange Counter (November, the green cloth in the Bank of All Times, with Mr Penny; a paid job).
   Plan: plans/11-november/mini-games.md, 2. A guest from some other century tips his purse out; she turns his old money into dollars.
     1 Sort: he says what he'd like to exchange and what he'd like to keep. She drags (or taps) only that into the brass tray.
     2 Pay: Mr Penny says how much it is, the guest says how he wants it ("Cash, but nothing bigger than a ten", "In my account,
       please"). She fills the tray from the drawer and presses Cash, or she opens the account book and picks the number she heard.
     3 Answer: he asks one thing ("How much is one shell today?"). Three slips of paper, one right; the board on the wall helps.
   A wrong tray, a wrong sum or a wrong answer costs one heart a guest; then Mr Penny says what is wrong, the guest says it again
   slowly, and she puts it right. "Could you repeat that, please?" is always free. A coin dropped beside the tray only rolls back.
   Levels: 1 his words written, one kind to exchange, the till adds up what is in the tray; 2 written in the first half, two kinds,
   "keep one", the most expensive one; 3 only heard, changes of mind, "if", years on the board instead of names, no adding up.
   Not January's Market Counter (scale.js), where she counts coins to a price she hears: here the hard part is a whole wish with
   "and", "but" and "keep" in it, six kinds of money whose price changes every round, and a real answer at the end.
   Pictures: nov-exchange-kit.png (tools/draft/november/exchange.py); the hotel, people, bubbles and keys are MiniGames.hotel (guestform.js).
   Needs minigames.js, parts.js, stage.js and guestform.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage||!MiniGames.hotel)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,H=MiniGames.hotel,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,INK}=P,PAL=H.PAL;
const KITP='assets/world/nov-exchange-kit.png',MC='cxpenny',HER='nar';
const KIT={coin:[0,0,19,19],string:[20,0,29,25],silver:[50,0,30,19],gold:[81,0,18,18],paper:[100,0,32,20],shell:[133,0,19,22],n1:[154,0,17,17],n5:[0,30,32,15],n10:[36,30,35,16],n20:[74,30,37,16],n50:[114,30,39,17],n100:[0,52,41,17],reg:[0,78,60,50],purse0:[64,74,26,28],purse1:[92,80,37,22],cash:[64,106,22,16],book:[88,106,18,16]};
const kit=(c,name,x,y,k)=>{const im=pic(KITP),q=KIT[name];if(!im||!q)return;k=k||2;c.imageSmoothingEnabled=false;c.drawImage(im,q[0],q[1],q[2],q[3],Math.round(x),Math.round(y),q[2]*k,q[3]*k);};

/* the shadow of a thing on the cloth: its own shape, dark */
let dark=null;const shade=(c,name,x,y,k)=>{const im=pic(KITP),q=KIT[name];if(!im||!q)return;if(!dark){dark=document.createElement('canvas');dark.width=im.naturalWidth;dark.height=im.naturalHeight;const d=dark.getContext('2d');d.drawImage(im,0,0);d.globalCompositeOperation='source-in';d.fillStyle='#0a1a14';d.fillRect(0,0,dark.width,dark.height);}c.imageSmoothingEnabled=false;c.drawImage(dark,q[0],q[1],q[2],q[3],Math.round(x),Math.round(y),q[2]*k,q[3]*k);};

/* ===================================================== the money ===================================================== */
const KINDS=['coin','string','silver','gold','paper','shell'],LABEL={coin:'Coins',string:'Strings',silver:'Silver',gold:'Gold',paper:'Paper',shell:'Shells'},YEAR={coin:'751',string:'1102',silver:'1880',gold:'1650',paper:'1937',shell:'599 BC'};
/* name in a sentence, is or are, one of them */
const NAME={coin:['Coins','are','coin'],string:['Strings','are','string'],silver:['Silver','is'],gold:['Gold','is'],paper:['Paper money','is'],shell:['Shells','are','shell']};
const NOTES=[1,5,10,20,50,100],NCOL={1:'#7a4a10',5:'#6a4a86',10:'#a4560f',20:'#2a6644',50:'#a23a52',100:'#23608a'};
const N1=['','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'],N10=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
const say=n=>n<20?N1[n]:n<100?N10[Math.floor(n/10)]+(n%10?'-'+N1[n%10]:''):N1[Math.floor(n/100)]+' hundred'+(n%100?' and '+say(n%100):'');
/* every sum Mr Penny can say, so each one can be recorded */
const SUMS=[8,9,10,12,13,14,15,16,17,18,20,24,25,27,28,30,32,35,36,40,42,45,48,50,54,55,60,64,65,70,72,75,80,84,90,95,100,105,110,115,120,125,130,140,150,160,170,180,190,200],SUM={};SUMS.forEach(n=>SUM[n]=1);
const RATES=[[2,3,4,5],[6,8,10,12],[15,20,25,30]];

/* ===================================================== the guests ===================================================== */
/* ask[level]: [what he says, the kinds in his purse, what goes in the tray]. 'all'; 3: only three of them; -1: all but one of them;
   {best:1} the most expensive, {best:-1} the cheapest, {cheap: [two kinds]} the cheaper of two, {if: [kind, more than, or else]}.
   wish: [how he'd like it, his words, from which level]. ask3: [kind of question, his words, from which level] */
const GUESTS=[
 {id:'li',who:'cxli',v:'cxli',ask:[0,
   [["I'd like to exchange the silver, please, and keep the coins.",'silver coin',{silver:'all'}],['Could you exchange the shells, please? The coins are for wine.','shell coin',{shell:'all'}]],
   [['The silver and the shells, please, but not the coins. Coins buy wine.','silver shell coin',{silver:'all',shell:'all'}],["I'd like to exchange two pieces of silver, please. The rest is for wine.",'silver coin',{silver:2}]],
   [["Everything, please, but I'd like to keep one coin. It's for the moon.",'coin silver shell',{coin:-1,silver:'all',shell:'all'}],["The shells, please. No, sorry, the silver! I'd like to keep the shells.",'silver shell coin',{silver:'all'}]]],
  wish:[['cash',"Cash, please. Poets don't have accounts.",1],['small10','Cash, please, but nothing bigger than a ten.',2],['coins5','Cash, please, with five dollars in coins for the river.',2]],
  q:[['receipt',"Could I have a receipt, please? I'll write a poem on it.",1],['neg',"You don't take poems, do you?",1],['tomorrow','Will I get more tomorrow?',2]],bye:"Thank you. Now I'm rich, until dinner."},
 {id:'hugh',who:'cxhugh',v:'cxhugh',ask:[0,
   [["I'd like to exchange the gold, good lady, and keep the silver.",'gold silver',{gold:'all'}],['Could you exchange the silver, please? The gold is for my king.','silver gold',{silver:'all'}]],
   [["The gold and the silver, please, but I'd like to keep the shells. My horse likes them.",'gold silver shell',{gold:'all',silver:'all'}],["I'd like to exchange two gold coins, please. The rest is for my king.",'gold silver',{gold:2}]],
   [['The silver, please. No, wait, the gold! The silver belongs to my horse.','gold silver shell',{gold:'all'}],['If gold is more than ten dollars today, please exchange it. If not, exchange the silver.','gold silver shell',{if:['gold',10,'silver']}]]],
  wish:[['cash',"Cash, please. My horse can't read an account book.",1],['account','In my account, please. The road is full of bad men.',1],['fifty',"Cash, please, and could I have a fifty? It looks like a king's money.",2]],
  q:[['neg',"You don't take horses, do you?",1],['lose','What if I lose my receipt? My horse eats paper.',2],['rate','How much is one shell today?',1,'shell']],bye:'My purse is light, good lady, and so is my heart.'},
 {id:'vega',who:'cxvega',v:'cxvega',ask:[0,
   [["I'd like to exchange the paper money, please, and keep the coins.",'paper coin',{paper:'all'}],['Could you exchange the coins, please? The shells are for my ship.','coin shell',{coin:'all'}]],
   [["Everything, please, but not the shells. We don't have shells on the moon.",'paper coin shell',{paper:'all',coin:'all'}],["Which is the most expensive today? I'd like to exchange that one, please.",'paper coin shell',{best:1}]],
   [["I'd like to exchange the money from 1937, please, and two shells.",'paper shell coin',{paper:'all',shell:2}],['The coins, please. Oh, sorry, I need those. The paper money and the shells, please.','paper shell coin',{paper:'all',shell:'all'}]]],
  wish:[['account','Could you put it in my account, please? My pockets are closed.',1],['cash',"Cash, please. I'd like to see real money.",1],['small20','Cash, please, but nothing bigger than a twenty.',2]],
  q:[['pen',"Where do I sign? And what is a pen?",1],['meanCash','What does "cash" mean? We only have cards on the moon.',2],['rate','How much is one coin today?',1,'coin']],bye:'Money is so heavy here. On the moon, it floats away.'},
 {id:'pirate',who:'cxpirate',v:'cxpirate',ask:[0,
   [["I'd like to exchange the silver, please. Nobody touches the gold.",'silver gold',{silver:'all'}],['Could you exchange the paper money, please? I like gold better.','paper gold',{paper:'all'}]],
   [["I'd like to exchange the gold, but I'd like to keep one. It's my lucky one.",'gold silver',{gold:-1}],['The silver and the paper money, please. The gold stays with me.','silver paper gold',{silver:'all',paper:'all'}]],
   [['All the silver, please, and two gold coins. No, sorry, three gold coins!','silver gold shell',{silver:'all',gold:3}],["Which is the cheapest today? Exchange that one, please. I'm keeping the good ones.",'silver gold paper',{best:-1}]]],
  wish:[['cash',"Cash, please. I don't trust books.",1],['coins5','Cash, please, with five dollars in coins. I like the sound.',2],['account','Cash, please. No, wait, I know too many pirates. In my account, please.',3]],
  q:[['best',"What's the most expensive money on your board today? I'm only asking.",2],['neg',"You don't take gold teeth, do you?",1],['tomorrow',"I'll come back at night. Will I get more tomorrow?",2]],bye:"Thank you! This is the first bank I've left by the door."},
 {id:'trader',who:'song-m1',v:'bjm1',ask:[0,
   [["I'd like to exchange the strings of coins, please, and keep the silver.",'string silver',{string:'all'}],['Could you exchange the silver, please? The strings are for tea.','silver string',{silver:'all'}]],
   [['The strings and the silver, please. The shells are for my daughter.','string silver shell',{string:'all',silver:'all'}],["I'd like to exchange two strings, please, and keep everything else.",'string silver',{string:2}]],
   [['All the silver, please, and two strings. No, sorry, three strings.','silver string shell',{silver:'all',string:3}],["Which is cheaper today, silver or strings? I'd like to exchange the cheaper one.",'silver string shell',{cheap:['silver','string']}]]],
  wish:[['account',"I'd like to deposit it in my account, please.",1],['cash','Cash, please. My wife likes to count it.',1],['small20','Cash, please, but nothing bigger than a twenty.',2]],
  q:[['rate','How much is one string today? My wife will ask.',1,'string'],['cheap',"What's the cheapest money on your board today?",2],['neg',"You don't take tea, do you?",1]],bye:"You count faster than my wife, but please don't tell her."},
 {id:'singer',who:'si-band3',v:'band3',ask:[0,
   [["I'd like to exchange the paper money, darling, and keep the silver.",'paper silver',{paper:'all'}],["Could you exchange the silver, please? It's too heavy for my bag.",'silver paper',{silver:'all'}]],
   [['Everything, please, but not the gold. It goes with my dress.','paper silver gold',{paper:'all',silver:'all'}],["I'd like to exchange the paper money, but could I keep one? It's from my first show.",'paper silver',{paper:-1}]],
   [['The gold, please. Oh, no, my husband loves it. The silver and the paper money, please.','gold silver paper',{silver:'all',paper:'all'}],["I'd like to keep one of each, darling, and exchange everything else.",'gold silver paper',{gold:-1,silver:-1,paper:-1}]]],
  wish:[['cash','Cash, please, darling.',1],['small20','Cash, please, but nothing bigger than a twenty, darling.',2],['account','Could you put it in my account, please? My husband loves cash.',2]],
  q:[['receipt','Could I have a receipt, please, darling?',1],['best',"What's the most expensive money on your board today?",2],['neg',"You don't take kisses, do you?",1]],bye:'Thank you, darling. Tonight I sing for the bank.'},
 {id:'lady',who:'chu-courta',v:'bjw1',ask:[0,
   [["I'd like to exchange the shells, please, and keep the coins.",'shell coin',{shell:'all'}],['Could you exchange the coins, please? The shells are for my hair.','coin shell',{coin:'all'}]],
   [['The coins and the silver, please, but not the shells. The king gave me those.','coin silver shell',{coin:'all',silver:'all'}],["I'd like to exchange four shells, please. The others are for my hair.",'shell silver',{shell:4}]],
   [["I'd like to exchange the money from 751, please, and all the silver.",'coin silver shell',{coin:'all',silver:'all'}],["Everything, please, but I'd like to keep two shells and one coin.",'shell coin silver',{shell:-2,coin:-1,silver:'all'}]]],
  wish:[['account','In my account, please. My sleeves are full.',1],['cash','Cash, please. What pretty paper!',1],['small10','Cash, please, but nothing bigger than a ten. The small ones are prettier.',2]],
  q:[['meanReceipt','What does "receipt" mean? Is it food?',2],['rate','How much is one shell today?',1,'shell'],['neg',"You don't take silk, do you?",1]],bye:'Thank you. At home, one shell buys a duck.'},
 {id:'gent',who:'shman2',v:'shman2',ask:[0,
   [["I'd like to exchange the silver, please, and keep the paper money.",'silver paper',{silver:'all'}],["Could you exchange the coins, please? There's a hole in my pocket too.",'coin paper',{coin:'all'}]],
   [['The paper money and the coins, please. My wife would like the silver.','paper coin silver',{paper:'all',coin:'all'}],["Which is the cheapest today? I'd like to exchange that one, please.",'paper coin silver',{best:-1}]],
   [['The silver, please. Wait, my wife is calling. The coins, not the silver!','coin silver paper',{coin:'all'}],["I'd like to exchange the money from 1937, but I'd like to keep two.",'paper silver coin',{paper:-2}]]],
  wish:[['cash','Cash, please. My wife is in the shop already.',1],['coins5','Cash, please, with five dollars in coins for the coffee machine.',2],['account','Cash, please. No, my wife says no. In my account, please.',3]],
  q:[['pen',"Where do I sign? Oh no, I don't have a pen.",1],['lose','What if I lose my receipt?',2],['neg',"You don't take old hats, do you?",1]],bye:'Thank you, miss. My wife will spend it very well.'},
 {id:'surfer',who:'si-surfer',v:'surfer',ask:[0,
   [["Could you exchange the paper money, please? It's no good in the sea.",'paper shell',{paper:'all'}],["I'd like to exchange the shells, please. I can find more at home!",'shell coin',{shell:'all'}]],
   [['Everything, please, but not the shells! I found them myself.','paper coin shell',{paper:'all',coin:'all'}],["I'd like to exchange three shells, please, and all the paper money.",'shell paper coin',{shell:3,paper:'all'}]],
   [['The shells, please. Wait, no! Keep the shells, and exchange everything else.','shell paper coin',{paper:'all',coin:'all'}],['If shells are more than five dollars today, please exchange them. If not, exchange the coins.','shell coin paper',{if:['shell',5,'coin']}]]],
  wish:[['cash',"Cash, please! I'd like to buy a hot chocolate.",1],['account','Could you put it in my account, please? Cash gets wet.',1],['small20','Cash, please, but could I have nothing bigger than a twenty?',2]],
  q:[['meanAccount','What does "account" mean?',2],['tomorrow','Will I get more tomorrow?',2],['neg',"You don't take surfboards, do you?",1]],bye:"Thanks! That's three hot chocolates!"},
 {id:'official',who:'song-m4',v:'bjm3',ask:[0,
   [["I'd like to exchange the strings, please, and keep the paper money.",'string paper',{string:'all'}],['Could you exchange the silver, please? The strings are too beautiful.','silver string',{silver:'all'}]],
   [["The strings and the silver, please, but not the paper money. I haven't read it yet.",'string silver paper',{string:'all',silver:'all'}],["I'd like to exchange the silver, but I'd like to keep two for my hat.",'silver string',{silver:-2}]],
   [['Two strings, please, and the silver. No, the hat says three strings.','string silver paper',{string:3,silver:'all'}],["I'd like to exchange the money from 1937, please, and one string.",'paper string silver',{paper:'all',string:1}]]],
  wish:[['account',"I'd like to deposit it in my account, please, and watch you write it.",1],['cash','Cash, please. The hat likes cash.',1],['small10','Cash, please, but nothing bigger than a ten. I like to count.',2],['fifty','Cash, please, and could one of them be a fifty?',2]],
  q:[['lose','What if I lose my receipt? I never lose things, but the hat does.',2],['cheap',"What's the cheapest money on your board today?",2],['neg',"You don't take old letters, do you?",1]],bye:"I'd like to count it again, but my hat is tired."}];

/* what she can answer: the right slip first */
const ANSWERS={
 receipt:[["Of course. Here's your receipt.","Of course. Here's your recipe.",'Of course. Could I have yours?'],['receipt']],
 neg:[["No, we don't. Sorry.","Yes, we don't. Sorry.",'No, we do. Sorry.'],['sorry']],
 tomorrow:[['You might. It changes every day.','You might. It never changes.','No, thank you. I have enough.'],['might','tomorrow']],
 lose:[['If you lose it, we can make a copy.','If you lose it, please bring it back.','You can lose it over there.'],['if','receipt','copy']],
 pen:[['Sign here, please. You can use mine.','Sign here, please. I can use yours.','Use it here, please. You can sign mine.'],['sign']],
 meanCash:[["It's money you can hold in your hand.","It's a paper that says you paid.","It's where the bank keeps your money."],['cash']],
 meanReceipt:[["It's a paper that says you paid.","It's money you can hold in your hand.","It's where the bank keeps your money."],['receipt']],
 meanAccount:[["It's where the bank keeps your money.","It's a paper that says you paid.","It's money you can hold in your hand."],['account']]};
const top=(k,w)=>NAME[k][0]+' '+NAME[k][1]+' the '+(w||'most expensive')+' today.',rateLine=(k,n)=>['One '+NAME[k][2]+' is',say(n)+' dollars today.'];

const SAY={hello:'Listen to our guest, and put the right money in the tray.',hello2:'Then pay out the new dollars. Slowly, please. Money hates running.',talk:'One moment, madam. Our guest is still talking.',empty:'The tray is still empty, madam.',
 many:"That's too many, madam. Our guest is keeping some.",few:'Our guest would like to exchange more than that, madam.',over:"That's too much, madam. Could you count it again?",under:"That isn't enough, madam. Could you count it again?",
 toAccount:'Our guest would like it in the account, madam.',toCash:'Our guest would like cash, madam.',big10:'One of those is too big, madam. Nothing bigger than a ten.',big20:'One of those is too big, madam. Nothing bigger than a twenty.',fifty:'Could you find one fifty, madam?',coins:'Five dollars in coins, madam. The round ones.',
 number:"I'm afraid that isn't the number, madam.",board:'Look at the board, madam.',almost:'Almost, madam. Read them once more.',late:'Let me help you with this one, madam.',end:'Every coin has a new home. Thank you, madam!'};
const KEEP={coin:'Not the coins, madam. Our guest is keeping those.',string:'Not the strings, madam. Our guest is keeping those.',silver:'Not the silver, madam. Our guest is keeping it.',gold:'Not the gold, madam. Our guest is keeping it.',paper:'Not the paper money, madam. Our guest is keeping it.',shell:'Not the shells, madam. Our guest is keeping those.'};
const NEED={coin:'We need the coins, madam.',string:'We need the strings, madam.',silver:'We need the silver, madam.',gold:'We need the gold, madam.',paper:'We need the paper money, madam.',shell:'We need the shells, madam.'};
const GOOD=['Every dollar is right. Very good, madam.','Beautiful counting, madam.','Very careful hands, madam.'],HOW='Cash, or in your account?';
const MINE={first:'Hello! What would you like to exchange?',next:'Hello! How can I help you?',again:'Could you repeat that, please?'};
const sumLine=n=>"That's "+say(n)+' dollars.';

/* ================================================== putting a guest together ================================================== */
const greedy=(n,max)=>{const o=[];for(let i=5;i>=0;i--)while(NOTES[i]<=max&&n>=NOTES[i]){n-=NOTES[i];o.push(NOTES[i]);}return o;};
/* one way to pay it that he will like */
const payFor=(n,w)=>w==='small10'?greedy(n,10):w==='small20'?greedy(n,20):w==='fifty'?[50].concat(greedy(n-50,50)):w==='coins5'?greedy(n-5,100).concat([1,1,1,1,1]):greedy(n,100);
const wishFits=(n,w)=>w==='small10'?n>=20&&n<=60:w==='small20'?n>=50&&n<=130:w==='fifty'?n>=100:w==='coins5'?n%5===0&&n>=15&&n<=130:true;
const mustGo=(x,purse,rate)=>{const o={},ks=Object.keys(purse);ks.forEach(k=>o[k]=0);const all=k=>o[k]=purse[k];
 if(x.best)all(ks.slice().sort((a,b)=>(rate[b]-rate[a])*x.best)[0]);else if(x.cheap)all(x.cheap.slice().sort((a,b)=>rate[a]-rate[b])[0]);else if(x.if)all(rate[x.if[0]]>x.if[1]?x.if[0]:x.if[2]);
 else for(const k in x)o[k]=x[k]==='all'?purse[k]:x[k]<0?purse[k]+x[k]:x[k];return o;};
const near=n=>{const o=[],add=m=>{if(m>5&&m!==n&&m<=200&&o.indexOf(m)<0)o.push(m);},r=n%100,h=n-r;if(r>12&&r<20)add(h+(r-10)*10);if(r>=30&&r%10===0)add(h+10+r/10);if(r>20&&r%10&&r%11)add(h+(r%10)*10+Math.floor(r/10));if(n===100||n===200)add(n===100?110:120);shuffle([n+10,n-10,n+5,n-5,n+1]).forEach(add);return o.slice(0,3);};
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const compose=(q,lv,rate,o)=>{
 let best=null,bs=-1e9;for(let i=0;i<260&&(bs<8||i<40);i++){
  const asks=q.ask[lv],a=asks[rnd(0,asks.length-1)],ks=a[1].split(' '),x=a[2],purse={};if(x.if&&rate[x.if[0]]===x.if[1])continue;
  ks.forEach(k=>{const r=rate[k],n=x[k],c=r>=15?rnd(2,3):r>5?rnd(2,4):rnd(3,5);purse[k]=typeof n==='number'?(n>0?n+rnd(1,2):-n+rnd(r>=15?1:2,r>5?3:5)):c;});
  const go=mustGo(x,purse,rate),n=ks.reduce((s,k)=>s+purse[k],0),total=ks.reduce((s,k)=>s+go[k]*rate[k],0);if(!SUM[total]||n>12||total>[0,100,160,200][lv])continue;
  const ws=q.wish.filter(w=>w[2]<=lv&&wishFits(total,w[0])&&payFor(total,w[0]).length<=9);if(!ws.length)continue;const w=ws[rnd(0,ws.length-1)];
  let s=Math.random()*3+(w[2]>=Math.min(lv,2)?3:0)+(payFor(total,w[0]).length>1?2:0)+(o&&o.seen&&o.seen[w[0]]?-3:0)+(o&&o.want&&(a[0]+' '+w[1]).toLowerCase().indexOf(o.want)>=0?3:0);if(total<12&&lv>1)s-=2;
  if(s>bs){bs=s;best={g:q,ask:a[0],kinds:ks,purse,go,total,wish:w[0],wishLine:w[1]};}}
 return best;};
/* one question he can ask: his words, the slip that is right, two that are not */
const question=(q,lv,rate,used)=>{
 const l=q.q.filter(a=>a[2]<=lv),f=l.filter(a=>!used[a[0].slice(0,4)]),a=pick(f.length?f:l),k=a[0],ks=KINDS.slice().sort((x,y)=>rate[y]-rate[x]);let s,words,speak=null,bad='almost';
 if(k==='rate'){const m=a[3],r=rate[m],o=pick(KINDS.filter(z=>z!==m)),pl=NAME[m][0].toLowerCase();speak=rateLine(m,r);s=[speak.join(' '),say(r)[0].toUpperCase()+say(r).slice(1)+' '+pl+' are one dollar today.',rateLine(m,rate[o]).join(' ')];words=['dollar',m];bad='board';}
 else if(k==='best'||k==='cheap'){const b=k==='best'?ks[0]:ks[5],o=k==='best'?ks[5]:ks[0],w=k==='best'?null:'cheapest';s=[top(b,w),top(ks[rnd(1,3)],w),top(o,k==='best'?'cheapest':null)];words=[k==='best'?'expensive':'cheap'];bad='board';}
 else{s=ANSWERS[k][0].slice();words=ANSWERS[k][1];}
 return {k,s:a[1],right:s[0],speak:speak||[s[0]],slips:shuffle(s.map((x,i)=>({s:x,ok:i===0}))),words,bad};};

MiniGames.titles.exchange='The Exchange Counter';
MiniGames.register('exchange',function(){
 const g={rulebook:true,controls:'tap',outro:true,view:{minH:288},voice:MC,capX:346,clock:[0,46,44,42],cfg:{warm:1,rush:1},minWords:4,maxWords:9,title:'THE EXCHANGE COUNTER',
  card:{face:'assets/characters/face-cxpenny.png',host:'Mr Penny',goal:'Exchange the right money, then pay out the dollars.'}};
 g.idsFor=function(lv){const o={};['exchange','keep','money','coin','silver','shell','paper','gold','string','cash','account','dollar'].forEach(w=>o[w]=1);if(lv>1)['everything','expensive','cheap','receipt','sign'].forEach(w=>o[w]=1);if(lv>2)['if','deposit','might'].forEach(w=>o[w]=1);return o;};
 g.wordBy=id=>Object.assign({id,t:id},S.word(id)||{},{draw:S.hearIcon});
 g.wordOf=function(id){return this.rt.words.find(w=>w.id===id)||this.wordBy(id);};
 g.makeWords=function(list,ctx,opts){
  const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1)),ok=this.idsFor(lv),ws=S.take(list,ctx,{n:8,month:11,only:w=>!!ok[w.id]}),ids=shuffle(Object.keys(ok));
  while(ws.length<4&&ids.length){const id=ids.shift();if(!ws.some(w=>w.id===id))ws.push(this.wordBy(id));}
  /* four guests a round, as in The Guest's Form */const fresh=ws.some(w=>w.isNew!==undefined)?ws.filter(w=>w.isNew).length:2;this.cfg={warm:1,rush:Math.max(0,2-Math.min(2,fresh))};return ws;};
 g.init=function(rt){
  this.rt=rt;this.fin=new S.Finger(this);S.preload([KITP].concat([].concat.apply([],GUESTS.map(q=>S.hostPics(q.who))),S.hostPics(MC)));
  this.used={};this.met=[];this.line=shuffle(GUESTS.filter(q=>q.id!=='li'&&q.id!=='official'));this.people=[];this.q=[];this.cur=null;this.last=null;this.o=null;this.pieces=[];this.notes=[];this.slips=[];this.held=null;this.kd=null;this.kdT=0;this.bot=0;this.n=0;this.served=0;this.seenW={};this.seenQ={};this.dr=0;this.bk=0;this.sl=0;this.regT=0;this.okT=0;this.tray=null;this.nid=0;this.stock={};
  this.rate={};const hi=shuffle(RATES[2]),mi=shuffle(RATES[1]),lo=shuffle(RATES[0]),slots=[hi[0],hi[1],mi[0],mi[1],lo[0],lo[1]],gold=Math.random()<0.55?rnd(0,1):rnd(2,3),rest=shuffle(KINDS.filter(k=>k!=='gold'));this.rate.gold=slots.splice(gold,1)[0];rest.forEach((k,i)=>this.rate[k]=slots[i]);this.flipT=1.1;
  this.st='in';this.stT=rt.round===1?0.5:0.3;if(rt.round===1&&!rt.auto){this.say(MC,SAY.hello,{k:'mc'});if(rt.watch)this.say(MC,SAY.hello2,{k:'mc'});}this.queueUp();this.onView(rt.vw);};
 /* checks/practice-pics.js waits for this: money on the cloth and somebody talking */
 Object.defineProperty(g,'word',{get(){return this.st==='sort'&&this.cur&&this.cur.k==='ask'&&this.cur.t>0.9?this.cur.s:null;}});

 /* ================= layout ================= */
 g.onView=function(v){
  const fl=this.fl=Math.round(v.H-v.bot),t=this.top=Math.round(41+v.top),small=fl<330,ex=Math.max(0,fl-296),ch=small?112:Math.round(Math.max(156,112+Math.min(76,ex*0.5)));
  const ty=this.ty=fl-ch;this.feet=ty+28;this.foot=ty-30;this.head=this.feet-124;this.kh=small?37:46;
  this.cloth={x:8,y:ty+7,w:392,h:fl-5-ty-7};this.trayR={x:408,y:ty+7,w:224,h:fl-5-this.kh-7-ty-7};const ky=fl-5-this.kh;
  this.keyX={x:408,y:ky,w:224,h:this.kh};this.keyC={x:408,y:ky,w:99,h:this.kh};this.keyA={x:513,y:ky,w:119,h:this.kh};
  const bh=Math.min(124,Math.max(106,ty-t-28)),by=Math.round(Math.max(t+3,ty-22-bh));this.board={x:422,y:by,w:214,h:bh};this.reg={x:300,y:ty+4-100};this.purse={x:146,y:ty-44};
  const c=this.cloth,cw=(c.w-12)/3,hh=(c.h-12)/2;this.cells=NOTES.map((n,i)=>({n,x:c.x+5+(i%3)*(cw+1),y:c.y+5+Math.floor(i/3)*(hh+2),w:cw,h:hh}));
  const sh=(fl-5-ty-7-6)/3;this.slipR=[0,1,2].map(i=>({x:8,y:ty+7+i*(sh+3),w:624,h:sh}));
  this.bookR=[0,1,2,3].map(i=>{const pw=(c.w-26)/2,rh=(c.h-34)/2;return {x:c.x+8+Math.floor(i/2)*(pw+10)+7,y:c.y+24+(i%2)*(rh+2),w:pw-14,h:rh};});
  if(this.pieces.length)this.spread(false);this.layTray();if(this.held)this.held=null;if(this.fin)this.fin.stop();};
 const size=k=>[KIT[k][2]*2,KIT[k][3]*2];
 /* the money falls into loose rows on the cloth, no two on top of each other */
 g.spread=function(drop){
  const c=this.cloth,n=Math.max(2,Math.min(3,Math.floor((c.h-8)/44))),rows=[];for(let i=0;i<n;i++)rows.push({w:0,a:[]});this.pieces.forEach(p=>{const r=rows.slice().sort((a,b)=>a.w-b.w)[0];r.a.push(p);r.w+=p.w;});
  rows.forEach((r,j)=>{const gap=(c.w-24-r.w)/(r.a.length+1);let x=c.x+12+gap;r.a.forEach(p=>{p.hx=Math.round(x+p.w/2+p.jx*Math.min(1,gap/14));p.hy=Math.round(c.y+(j+0.5)*c.h/n+p.jy);x+=p.w+gap;if(p.at==='cloth'){p.tx=p.hx;p.ty=p.hy;if(!drop){p.x=p.tx;p.y=p.ty;}}});});};
 g.layTray=function(){const r=this.trayR;if(!r)return;const l=this.inTray();if(!l.length)return;const W=r.w-20,g0=5,sum=l.reduce((a,p)=>a+p.w,0)+g0*(l.length-1);let x=r.x+r.w/2-Math.min(sum,W)/2;const lastW=l[l.length-1].w,st=sum>W?(W-lastW)/Math.max(1,l.length-1):0;
  l.forEach((p,i)=>{const X=sum>W?r.x+10+st*i:x;p.tx=Math.round(X+p.w/2);p.ty=Math.round(r.y+r.h/2+(i%2?1:-1));p.vis=sum>W&&i<l.length-1?st:p.w;x+=p.w+g0;});};
 g.inTray=function(){return this.pieces.concat(this.notes).filter(p=>p.at==='tray').sort((a,b)=>a.in-b.in);};
 g.sum=function(){return this.notes.reduce((s,p)=>s+(p.at==='tray'?p.v:0),0);};

 /* ================= who comes, and what he says ================= */
 g.queueUp=function(){while(this.people.filter(p=>p.st==='wait').length<2&&this.line.length){const q=this.line.shift();this.people.push({g:q,st:'wait',x:-90-this.people.length*50,_d:0});}};
 g.ask=function(){
  const rt=this.rt,d=rt.dir;if(!d.q.length&&d.finale){rt.nextTurn();this.finish();return;}
  const tp=d.q[0],phase=tp?tp.phase:'finale',lv=this.level,ok=this.idsFor(lv);let want=tp?tp.word.id:null;if(!tp){let n=0;for(const id in d.miss)if(d.miss[id]>n){n=d.miss[id];want=id;}}
  let p=null;if(phase==='show'||phase==='finale'){const id=phase==='show'?'li':'official';if(!this.used[id]&&(phase==='show'||lv>1||Math.random()<0.7)){p={g:GUESTS.find(q=>q.id===id),st:'wait',x:-70,_d:0};this.people.unshift(p);}}
  if(!p){if(!this.people.some(q=>q.st==='wait')){this.line=shuffle(GUESTS.filter(q=>this.met.slice(-2).indexOf(q)<0));this.queueUp();}p=this.people.find(q=>q.st==='wait');}
  const show=phase==='show';let o=null;for(let l=show?1:lv;l>0&&!o;l--)o=compose(p.g,l,this.rate,{want,seen:this.seenW});if(!o)o=compose(GUESTS[0],1,this.rate)||{g:p.g,ask:p.g.ask[1][0][0],kinds:['silver','coin'],purse:{silver:2,coin:2},go:{silver:2,coin:0},total:this.rate.silver*2,wish:'cash',wishLine:p.g.wish[0][1]};
  this.seenW={[o.wish]:1};/* the first one is short: he has no question */o.q=show||phase==='warm'?null:question(p.g,lv,this.rate,this.seenQ);if(o.q)this.seenQ[o.q.k.slice(0,4)]=1;
  const all=(o.ask+' '+o.wishLine).toLowerCase();o.words=Object.keys(ok).filter(w=>w==='dollar'||new RegExp('\\b'+w+'s?\\b').test(all));if(o.q)o.q.words.forEach(w=>{if(o.words.indexOf(w)<0)o.words.push(w);});
  const main=want&&o.words.indexOf(want)>=0?want:(shuffle(o.words.filter(w=>ok[w]&&w!=='dollar'))[0]||'dollar');
  if(tp)tp.word=this.wordOf(main);else{d.finale=true;d.q.push({word:this.wordOf(main),phase:'finale',pic:false,text:false,special:true});}
  const t=rt.nextTurn();if(!t)return;this.o=o;this.guest=p;p.st='come';this.used[p.g.id]=1;this.met.push(p.g);this.queueUp();t.said=[o.ask,sumLine(o.total),o.wishLine].concat(o.q?[o.q.s]:[]).join(' ');
  this.pieces=[];this.notes=[];this.slips=[];let i=0;const l=[];o.kinds.forEach(k=>{for(let n=0;n<o.purse[k];n++)l.push(k);});shuffle(l).forEach(k=>{const s=size(k);this.pieces.push({id:'P'+i,k,w:s[0],h:s[1],at:'purse',x:0,y:0,tx:0,ty:0,hx:0,hy:0,jx:rnd(-3,3),jy:rnd(-2,2),in:0,d:i++*0.05});});this.spread(true);this.pieces.forEach(q=>{q.x=q.tx=this.purse.x+34;q.y=q.ty=this.purse.y+30;});
  this.tries=0;this.last=null;this.q=[];this.bot=0;this.botBad=null;this.held=null;this.pt=0;this.st='come';this.stT=0.4;
  if(!t.demo)this.say(HER,this.n?MINE.next:MINE.first,{k:'me'});this.n++;this.lines={ask:{v:p.g.v,s:o.ask,k:'ask'},tot:{v:MC,s:sumLine(o.total)+' '+HOW,parts:[[MC,sumLine(o.total)],[MC,HOW]],m:"That's # dollars. "+HOW,k:'tot'},sum:{v:MC,s:sumLine(o.total),m:"That's # dollars.",k:'tot'},wish:{v:p.g.v,s:o.wishLine,k:'wish'},q:o.q?{v:p.g.v,s:o.q.s,k:'q'}:null};
  this.tell(['ask']);};
 g.say=function(v,s,o){this.q.push(Object.assign({v,s},o||{}));};
 g.tell=function(ks,o){ks.forEach(k=>{if(this.lines[k])this.q.push(Object.assign({},this.lines[k],o||{}));});};
 const isGuest=l=>!!l&&(l.k==='ask'||l.k==='wish'||l.k==='q'||l.k==='bye'),isNews=l=>!!l&&!l.rep&&(isGuest(l)||l.k==='tot');
 g.talking=function(){return !!this.cur||this.q.length>0;};
 g.busy=function(){return this.q.some(isNews)||isNews(this.cur)&&!this.cur.over;};
 g.talkStep=function(dt){
  let l=this.cur;if(l){l.t+=dt;if(l.cut){l.cut=false;this.start(l);return;}if(!(l.t>=l.min&&l.done||l.t>l.max))return;if(!l.over){l.over=true;l.w=0;}l.w+=dt;if(l.w<(l.k==='mc'||l.k==='bye'||l.k==='tot'?0.4:0.2))return;if(isGuest(l)||l.k==='tot')this.last=l;this.cur=null;return;}
  if(this.st==='come'||!this.q.length)return;this.start(this.q.shift());};
 g.start=function(l){
  const rt=this.rt,slow=!!(l.slow||rt.turn&&rt.turn.slow&&isGuest(l)&&this.level<3||rt.dir.slow);this.cur=l;l.t=0;l.over=false;l.done=false;l.min=0.5+l.s.length*0.045;l.max=2.5+l.s.length*0.16;
  S.speak(rt,l.parts||[[l.v,l.s]],slow).then(()=>{if(rt.paused)l.cut=true;else l.done=true;});};
 /* what he says again: the words for the step she is at. If he is still talking, he starts over */
 g.again=function(slow){
  if(!this.live())return;const ks=this.st==='sort'?['ask']:this.st==='pay'?['tot','wish']:this.st==='book'?['sum']:['q'],news=this.busy();this.q=[];this.cur=null;this.say(HER,MINE.again,{k:'me'});this.tell(ks,{rep:!news,slow});};

 /* ================= her hands ================= */
 g.live=function(){const t=this.rt.turn;return (this.st==='sort'||this.st==='pay'||this.st==='book'||this.st==='ask')&&!!t&&!t.done&&!this.rt.ending;};
 g.targets=function(){
  if(!this.live())return [];const o=[],add=(id,b)=>o.push({id,x:b.x,y:b.y,w:b.w,h:b.h}),st=this.st;
  if(st==='sort'||st==='pay'){for(const p of this.pieces.concat(this.notes)){if(p.at==='tray')add(p.id,{x:p.tx-p.w/2,y:p.ty-Math.max(30,p.h)/2,w:Math.max(26,p.vis||p.w),h:Math.max(30,p.h)});else if(st==='sort'&&p.at==='cloth')add(p.id,{x:p.tx-Math.max(36,p.w)/2,y:p.ty-Math.max(36,p.h)/2,w:Math.max(36,p.w),h:Math.max(36,p.h)});}}
  if(st==='pay')this.cells.forEach(b=>add('D'+b.n,b));if(st==='sort')add('go',this.keyX);if(st==='pay'){add('cash',this.keyC);add('acc',this.keyA);}
  if(st==='book')this.bookR.forEach((b,i)=>add('B'+i,b));if(st==='ask')this.slips.forEach((s,i)=>{if(!s.out)add('S'+i,this.slipR[i]);});
  add('guest',{x:78,y:this.head+4,w:68,h:this.ty-this.head-8});return o;};
 g.hit=function(x,y){let r=null,bd=1e9;for(const q of this.targets()){if(x>=q.x-6&&x<=q.x+q.w+6&&y>=q.y-5&&y<=q.y+q.h+5){const d=Math.hypot(x-q.x-q.w/2,y-q.y-q.h/2)+(q.id==='guest'?40:0);if(d<bd){bd=d;r=q;}}}return r;};
 g.find=function(id){return this.pieces.concat(this.notes).find(p=>p.id===id);};
 const clink=(p,up)=>{const k=p.k;if(k==='paper'||k[0]==='n'&&k!=='n1'){Sound.tone(up?700:520,0.03,'triangle',0.05,up?900:380);Sound.tone(2600,0.02,'square',0.008,1700);}else if(k==='shell')Sound.tone(up?620:480,0.04,'square',0.03,300);else{const f=k==='silver'?1500:k==='gold'?1760:k==='string'?1250:2090;Sound.tone(f,0.07,'triangle',0.06);Sound.tone(f*1.5,0.05,'sine',0.03,null,0.02);if(k==='string')Sound.tone(f*1.2,0.05,'triangle',0.04,null,0.05);}};
 g.toTray=function(p){if(p.at!=='tray'){p.at='tray';p.in=++this.nid;}p.bad=false;clink(p);this.layTray();};
 g.toHome=function(p){p.bad=false;clink(p,true);if(p.v){const b=this.cells[NOTES.indexOf(p.v)];p.at='back';p.tx=b.x+b.w/2;p.ty=b.y+b.h/2;}else{p.at='cloth';p.tx=p.hx;p.ty=p.hy;}this.layTray();};
 g.take=function(n){if(this.inTray().length>=14){Sound.tone(260,0.08,'triangle',0.05);return null;}const b=this.cells[NOTES.indexOf(n)],k='n'+n,s=size(k),p={id:'N'+(++this.nid),k,v:n,w:s[0],h:s[1],at:'new',x:b.x+b.w/2,y:b.y+b.h/2,tx:b.x+b.w/2,ty:b.y+b.h/2,in:0,d:0};this.notes.push(p);return p;};
 g.onDown=function(x,y){
  if(!this.live())return false;const q=this.hit(x,y);if(!q)return false;this.bot=0;const a=q.id[0];if(a==='P'||a==='N'||a==='D'&&this.st==='pay'){let p=a==='D'?this.take(+q.id.slice(1)):this.find(q.id);if(!p)return true;this.held={p,x0:x,y0:y,ox:a==='D'?0:p.x-x,oy:a==='D'?0:p.y-y,x,y,moved:false,from:p.at};Sound.tone(900,0.015,'square',0.02,600);return true;}
  this.go(q.id);return true;};
 g.onMove=function(x,y){const h=this.held;if(!h)return;h.x=x;h.y=y;if(Math.hypot(x-h.x0,y-h.y0)>9)h.moved=true;if(h.moved){h.p.x=x+h.ox;h.p.y=y+h.oy;}};
 g.onUp=function(x,y,cancelled){
  const h=this.held;if(!h)return;this.held=null;const p=h.p,r=this.trayR,inT=h.x>r.x-14&&h.y>r.y-22&&h.y<r.y+r.h+14;
  if(cancelled||!this.live()){if(h.from==='new')this.notes=this.notes.filter(q=>q!==p);return;}
  if(!h.moved){if(p.at==='tray')this.toHome(p);else this.toTray(p);return;}
  if(inT){this.toTray(p);return;}if(p.at==='tray'){this.toHome(p);return;}
  /* beside the tray: it rolls back, nothing lost */if(p.v){this.toHome(p);return;}Sound.tone(420,0.12,'triangle',0.04,240);if(Math.hypot(x-h.x0,y-h.y0)>60&&!(x<this.cloth.x+this.cloth.w&&y>this.cloth.y))this.rt.slip(this.rt.turn);};
 g.pick=function(id){if(!this.live()||!id)return;const p=this.find(id);if(p){if(p.at==='tray')this.toHome(p);else if(p.at==='cloth')this.toTray(p);return;}if(id[0]==='D'&&this.st==='pay'){const q=this.take(+id.slice(1));if(q)this.toTray(q);return;}this.go(id);};
 g.go=function(id){const a=id[0];if(id==='guest'){this.again(true);return;}this.kd=id;this.kdT=0.14;Sound.tone(210,0.035,'square',0.06,110);Sound.tone(1500,0.015,'square',0.03,700);
  if(id==='go')this.exchange();else if(id==='cash')this.payCash();else if(id==='acc')this.payAccount();else if(a==='B')this.write(+id.slice(1));else if(a==='S')this.answer(+id.slice(1));};
 g.onHear=function(){if(this.live())this.again(true);};
 g.onHint=function(){const t=this.rt.turn;if(!this.live())return;if(!t.hint){t.hint=true;this.rt.ctx.hints=(this.rt.ctx.hints|0)+1;}Sound.pop();this.glow=true;this.again(true);};
 /* a press that is too early costs nothing */
 g.notYet=function(s){const rt=this.rt;if(this.q.some(l=>l.k==='mc')||this.cur&&this.cur.k==='mc')return;rt.slip(rt.turn);if(this.cur&&isNews(this.cur)&&!this.cur.over)this.q.unshift(Object.assign({},this.cur));this.cur=null;this.q.unshift({v:MC,s,k:'mc'});};
 g.wrong=function(x,y,word,line,rep){
  const rt=this.rt,t=rt.turn;this.tries++;this.stepBad++;rt.fxWrong(x,y);
  if(!t.missed&&!t.demo){if(word&&word!==t.word.id){t.word=this.wordOf(word);if(!rt.dir.met.some(m=>m.id===word))rt.dir.met.push(t.word);}rt.markMiss(t);}
  this.q=[];this.cur=null;if(rt.failed)return;this.say(MC,line,{k:'mc'});this.tell(rep,{rep:true,slow:true});if(this.stepBad>1)this.glow=true;if(t.clock)t.clock.t=Math.max(t.clock.t,t.clock.max*0.5);};
 g.mainOf=function(ws){const t=this.rt.turn,ok=this.idsFor(this.level),l=ws.filter(w=>ok[w]);return l.indexOf(t.word.id)>=0?t.word.id:l[0]||null;};
 g.nextStep=function(st){const t=this.rt.turn;this.st=st;this.stT=0;this.bot=0;this.glow=!!(t&&t.hint&&false);this.stepBad=0;if(t&&t.clock)t.clock.t=Math.max(t.clock.t,t.clock.max*0.62);};

 /* 1 sort */
 g.exchange=function(){
  const o=this.o,have={};o.kinds.forEach(k=>have[k]=0);this.pieces.forEach(p=>{if(p.at==='tray')have[p.k]++;});const r=this.trayR,x=r.x+r.w/2,y=r.y+r.h/2;
  if(this.busy()){this.notYet(SAY.talk);return;}if(!this.inTray().length){this.notYet(SAY.empty);return;}
  const bad=o.kinds.find(k=>have[k]>0&&!o.go[k])||o.kinds.find(k=>have[k]>o.go[k])||o.kinds.find(k=>have[k]<o.go[k]);
  if(!bad){this.okT=1;this.nextStep('swap');this.stT=1.15;this.swapped=false;this.q=[];this.cur=null;this.last=null;Sound.tone(660,0.07,'triangle',0.06);Sound.tone(880,0.09,'triangle',0.06,null,0.07);
   this.inTray().forEach((p,i)=>{p.at='till';p.d=0.1+i*0.05;p.tx=this.reg.x+60;p.ty=this.ty-26;});this.pieces.filter(p=>p.at==='cloth').forEach((p,i)=>{p.at='bag';p.d=0.1+i*0.05;p.tx=this.purse.x+26;p.ty=this.purse.y+20;});return;}
  const tooMany=have[bad]>o.go[bad];this.pieces.forEach(p=>{p.bad=p.at==='tray'&&tooMany&&p.k===bad;});
  this.wrong(x,y+34,this.mainOf([bad,o.go[bad]?'exchange':'keep']),tooMany?(o.go[bad]?SAY.many:KEEP[bad]):have[bad]?SAY.few:NEED[bad],['ask']);};
 /* 2 pay */
 g.startPay=function(){this.pieces=[];this.nextStep('pay');this.tell(['tot','wish']);};
 g.payCash=function(){
  const o=this.o,s=this.sum(),l=this.notes.filter(p=>p.at==='tray'),r=this.trayR,x=r.x+r.w/2,y=r.y+r.h/2+34,w=o.wish;if(this.busy()){this.notYet(SAY.talk);return;}
  if(w==='account'){this.wrong(x,y,this.mainOf(['account','deposit']),SAY.toAccount,['wish']);return;}if(!l.length){this.notYet(SAY.empty);return;}
  const lim=w==='small10'?10:w==='small20'?20:0,big=lim&&l.filter(p=>p.v>lim);
  if(big&&big.length){big.forEach(p=>p.bad=true);this.wrong(x,y,'dollar',lim===10?SAY.big10:SAY.big20,['wish']);return;}
  if(s!==o.total){this.wrong(x,y,'dollar',s>o.total?SAY.over:SAY.under,['sum']);return;}
  if(w==='fifty'&&!l.some(p=>p.v===50)){this.wrong(x,y,'dollar',SAY.fifty,['wish']);return;}if(w==='coins5'&&l.filter(p=>p.v===1).length<5){this.wrong(x,y,'dollar',SAY.coins,['wish']);return;}
  this.paid('cash');};
 g.payAccount=function(){
  const o=this.o,k=this.keyA;if(this.busy()){this.notYet(SAY.talk);return;}if(o.wish!=='account'){this.wrong(k.x+k.w/2,k.y,this.mainOf(['cash']),SAY.toCash,['wish']);return;}
  this.notes.forEach(p=>{if(p.at==='tray')this.toHome(p);});this.nums=shuffle([o.total].concat(near(o.total)));this.wrote=null;this.bookBad=[];this.nextStep('book');Sound.tone(340,0.08,'triangle',0.05,520);};
 g.write=function(i){const o=this.o,b=this.bookR[i];if(this.bookBad[i])return;if(this.nums[i]===o.total){this.wrote=i;this.paid('book');return;}this.bookBad[i]=1;this.wrong(b.x+b.w-16,b.y+b.h/2+24,'dollar',SAY.number,['sum']);};
 g.paid=function(how){this.okT=1;this.q=[];this.cur=null;this.last=null;this.how=how;this.nextStep('hand');this.stT=how==='cash'?0.75:0.9;Sound.tone(780,0.07,'triangle',0.06);Sound.tone(1040,0.1,'triangle',0.06,null,0.08);
  this.notes.filter(p=>p.at==='tray').forEach((p,i)=>{p.at='give';p.d=0.05+i*0.05;p.tx=this.guest.x+4;p.ty=this.ty-26;});};
 /* 3 answer */
 g.startAsk=function(){if(!this.o.q){this.done();return;}this.notes=[];this.slips=this.o.q.slips.map(s=>({s:s.s,ok:s.ok,out:false}));this.nextStep('ask');this.tell(['q']);};
 g.answer=function(i){
  const s=this.slips[i],b=this.slipR[i],q=this.o.q;if(!s||s.out)return;if(this.busy()){this.notYet(SAY.talk);return;}
  if(!s.ok){s.out=true;this.wrong(b.x+b.w-40,b.y+b.h/2+24,this.mainOf(q.words)||'dollar',SAY[q.bad],['q']);return;}
  s.on=true;this.okT=1;this.q=[];this.cur=null;this.last=null;this.nextStep('reply');Sound.tone(780,0.07,'triangle',0.06);Sound.tone(1040,0.1,'triangle',0.06,null,0.08);this.q.push({v:HER,s:q.right,parts:q.speak.map(x=>[HER,x]),k:'me'});};
 g.done=function(){
  const rt=this.rt,t=rt.turn,r=this.trayR;if(!t.missed&&!t.hint&&!t.demo)this.o.words.forEach(w=>rt.test(w,true));this.st='bye';this.stT=0.7;this.served++;
  rt.fxRight(r.x+r.w/2,r.y+r.h/2+18);if(t.special)rt.fxHearts(this.guest.x,this.head+20);rt.endTurn(t);if(!t.demo&&(t.special||this.served%2===1))this.say(MC,GOOD[t.special?0:Math.floor(this.served/2)%3],{k:'mc'});this.say(this.guest.g.v,this.guest.g.bye,{k:'bye'});};
 g.leave=function(ok){this.guest.st='go';this.guest.happy=ok;this.st='away';this.stT=0.4;this.slips=[];Sound.tone(300,0.16,'triangle',0.03,500);};
 g.onTimeUp=function(turn){
  if(this.fin.busy())this.fin.p=null;this.fin.down=false;this.held=null;const o=this.o,st=this.st;this.q=[];this.cur=null;this.last=null;
  if(st==='sort'){const n=Object.assign({},o.go);this.pieces.forEach(p=>{p.at='cloth';p.tx=p.hx;p.ty=p.hy;p.bad=false;});this.pieces.forEach(p=>{if(n[p.k]>0){n[p.k]--;p.at='tray';p.in=++this.nid;}});this.layTray();}
  else if(st==='pay'){this.notes.forEach(p=>{if(p.at==='tray')p.at='gone';});if(o.wish!=='account')payFor(o.total,o.wish).forEach(n=>{const p=this.take(n);if(p){p.at='tray';p.in=++this.nid;}});this.layTray();}
  else if(st==='book')this.wrote=this.nums.indexOf(o.total);else if(st==='ask')this.slips.forEach(s=>{if(s.ok)s.on=true;else s.out=true;});
  this.rt.endTurn(turn);this.say(MC,SAY.late,{k:'mc'});this.was=st;this.st='late';this.stT=2.4;};

 /* ================= every moment ================= */
 const ease=(a,b,dt)=>{const v=a+(b-a)*(1-Math.pow(0.0002,dt));return Math.abs(b-v)<0.004?b:v;};
 g.update=function(dt){
  const rt=this.rt,t=rt.turn,st=this.st;if(this.stT>0)this.stT-=dt;if(this.kdT>0)this.kdT-=dt;if(this.okT>0)this.okT-=dt;if(this.regT>0)this.regT-=dt;
  if(this.flipT>0){const a=Math.floor(this.flipT*12);this.flipT-=dt;if(a!==Math.floor(this.flipT*12)&&!rt.auto)Sound.tone(1300+a*20,0.012,'square',0.018,700);}
  const pay=st==='pay'||st==='late'&&this.was==='pay'||st==='hand'&&this.how==='cash',book=st==='book'||st==='late'&&this.was==='book'||st==='hand'&&this.how==='book',slip=st==='ask'||st==='reply'||st==='late'&&this.was==='ask';
  this.dr=ease(this.dr,pay?1:0,dt);this.bk=ease(this.bk,book?1:0,dt);this.sl=ease(this.sl,slip?1:0,dt);
  this.pieces.concat(this.notes).forEach(p=>{if(this.held&&this.held.p===p&&this.held.moved)return;if(p.d>0){p.d-=dt;return;}const k=1-Math.pow(p.at==='till'||p.at==='bag'||p.at==='give'?0.0004:0.000002,dt);p.x+=(p.tx-p.x)*k;p.y+=(p.ty-p.y)*k;if(p.at==='back'&&Math.abs(p.x-p.tx)<6&&Math.abs(p.y-p.ty)<6)p.at='gone';if((p.at==='till'||p.at==='bag'||p.at==='give')&&Math.hypot(p.x-p.tx,p.y-p.ty)<14)p.at='gone';});
  this.notes=this.notes.filter(p=>p.at!=='gone');
  this.walkStep(dt);this.talkStep(dt);if(t&&!t.done&&(!this.live()||this.busy()))rt.talkT=Math.max(rt.talkT,0.11);
  if(st==='over'){this.end(dt);return;}if(rt.ending)return;
  if(st==='in'){if(rt.auto)this.q=[],this.cur=null;if(this.stT<=0&&!this.talking())this.ask();}
  else if(st==='come'){if(this.guest.x>90&&this.stT<=0){this.guest.st='here';this.st='tip';this.stT=0.42;Sound.tone(240,0.06,'triangle',0.06,160);}}
  else if(st==='tip'){if(this.stT<=0){this.nextStep('sort');this.pt=1;this.pieces.forEach(p=>{p.at='cloth';p.tx=p.hx;p.ty=p.hy;});for(let i=0;i<Math.min(9,this.pieces.length);i++)Sound.tone(1500+rnd(0,900),0.05,'triangle',0.035,null,i*0.06);}}
  else if(st==='swap'){if(!this.swapped&&this.stT<0.5){this.swapped=true;this.regT=0.5;Sound.tone(1568,0.06,'square',0.03);Sound.tone(2093,0.35,'triangle',0.07,null,0.05);Sound.tone(180,0.08,'square',0.06,110,0.05);}if(this.stT<=0)this.startPay();}
  else if(st==='hand'){if(this.stT<=0)this.startAsk();}
  else if(st==='reply'){if(!this.talking())this.done();}
  else if(st==='bye'){if(this.stT<=0&&!this.talking())this.leave(true);}
  else if(st==='late'){if(this.stT<=0&&!this.talking())this.leave(false);}
  else if(st==='away'){if(this.stT<=0){this.pieces=[];this.notes=[];this.o=null;this.last=null;this.ask();}}
  this.auto(dt);this.fin.step(dt);};
 g.walkStep=function(dt){
  this.people.filter(p=>p.st==='wait').forEach((p,i)=>{p.to=34-i*58;});
  for(const p of this.people){const to=p.st==='wait'?p.to:p.st==='go'?760:p.st==='over'?p.to:112,v=p.st==='go'?320:260,d=to-p.x;if(Math.abs(d)<1){p.x=to;p.mv=0;continue;}const m=Math.min(Math.abs(d),v*dt);p.x+=d>0?m:-m;p.mv=d>0?2:1;p._d+=m;}
  this.people=this.people.filter(p=>!(p.st==='go'&&p.x>=755));};

 /* the example and the checks: the same drags and taps she makes */
 g.auto=function(dt){
  const rt=this.rt,f=this.fin,t=rt.turn;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.lockT>0)return;this.bot+=dt;if(this.bot<(t.demo?0.35:0.08))return;
  const o=this.o,v=t.demo?330:1100,w=t.demo?0.14:0.05,mid=b=>[b.x+b.w/2,b.y+b.h/2],tap=b=>{this.bot=0;f.go([mid(b).concat(w)],null,v);},drag=(a,b)=>{this.bot=0;f.go([[a[0],a[1],w],[b[0],b[1],w]],null,v);},tr=mid(this.trayR);
  if(this.botBad===null){this.botBad='';if(rt.auto&&rt.err&&!t.demo&&!t.bot){t.bot=1;if(Math.random()<rt.err)this.botBad=pick(o.q?['sort','pay','ask']:['sort','pay']);}}
  const bad=this.botBad===this.st&&!this.stepBad;
  if(this.st==='sort'){
   const have={};o.kinds.forEach(k=>have[k]=0);this.pieces.forEach(p=>{if(p.at==='tray')have[p.k]++;});const go=Object.assign({},o.go);if(bad){const k=o.kinds.find(z=>!o.go[z]);if(k)go[k]=1;else go[o.kinds[0]]=Math.max(0,go[o.kinds[0]]-1);}
   if(t.demo&&this.busy())return;const out=this.pieces.find(p=>p.at==='tray'&&have[p.k]>go[p.k]),p=this.pieces.find(q=>q.at==='cloth'&&have[q.k]<go[q.k]);if(out){tap({x:out.tx-8,y:out.ty-8,w:16,h:16});return;}
   if(p){if(t.demo)drag([p.x,p.y],tr);else tap({x:p.tx-8,y:p.ty-8,w:16,h:16});return;}if(!this.busy())tap(this.keyX);return;}
  if(this.st==='pay'){
   if(t.demo&&this.busy())return;if(o.wish==='account'){if(!this.busy())tap(bad?this.keyC:this.keyA);return;}const want=payFor(o.total,o.wish);if(bad)want[0]=want[0]===1?5:1;const have=this.notes.filter(p=>p.at==='tray'),left=want.slice();let out=null;have.forEach(p=>{const i=left.indexOf(p.v);if(i>=0)left.splice(i,1);else out=p;});
   if(out){tap({x:out.tx-out.w/2+2,y:out.ty-8,w:20,h:16});return;}if(left.length){tap(this.cells[NOTES.indexOf(left[0])]);return;}if(!this.busy())tap(this.keyC);return;}
  if(this.st==='book'){tap(this.bookR[this.nums.indexOf(o.total)]);return;}
  if(this.st==='ask'){if(this.busy())return;const i=this.slips.findIndex(s=>bad?!s.ok:s.ok);tap(this.slipR[i]);}};

 /* ================= the end: they all come back with their new dollars ================= */
 g.finish=function(){this.st='over';this.ot=0;this.oi=0;this.rt.cap=null;this.pieces=[];this.notes=[];this.slips=[];this.o=null;this.cur=null;this.last=null;this.q=[];const seen=[];this.met.slice().reverse().forEach(q=>{if(seen.indexOf(q)<0)seen.push(q);});
  this.people=this.people.filter(p=>p.st==='go');seen.slice(0,4).forEach((q,i)=>this.people.push({g:q,st:'over',x:-60-i*46,to:[174,112,50,-10][i],_d:i*7}));
  /* Mr Penny lays today's old money out on the cloth, one of each */KINDS.concat(['shell','coin']).forEach((k,i)=>{const s=size(k);this.pieces.push({id:'P'+i,k,w:s[0],h:s[1],at:'cloth',x:this.reg.x+60,y:this.ty-20,tx:0,ty:0,hx:0,hy:0,jx:0,jy:0,in:0,d:0.3+i*0.12});});this.spread(true);};
 g.end=function(dt){const rt=this.rt;this.ot+=dt;const a=this.people.filter(p=>p.st==='over');
  if(this.oi===0&&this.ot>0.3){this.oi=1;this.regT=0.5;Sound.tone(2093,0.35,'triangle',0.07);}
  if(this.oi===1&&(this.ot>3||a.every(p=>p.x===p.to))){this.oi=2;this.say(MC,SAY.end,{k:'mc'});Sound.star(2);this.cheer=1;}
  /* the hearts wait until his words are gone, so they never cover them */
  if(this.oi===2&&!this.talking()&&this.ot>3.2){this.oi=3;this.ot=0;a.forEach(p=>{if(p.x>0)rt.fxHearts(p.x,this.head+12);});}
  if(this.oi===3&&this.ot>0.9){this.oi=4;rt.endRound();}};

 /* ================= drawing ================= */
 const THINGS=[{p:'cx-column',x:-34,y:4},{p:'cx-vault',x:8},{p:'cx-column',x:116,y:4},{p:'cx-column',x:186,y:4},{p:'cx-column',x:322,y:4}];
 g.draw=function(c,t){
  const rt=this.rt,v=rt.vw,ty=this.ty;H.lobby(this,c,{foot:this.foot,wall:'marble',floor:'marble',things:THINGS});H.lampLight(c,250,this.foot-70,120,t);H.lampLight(c,528,this.board.y+50,120,t+1);
  this.drawBoard(c,t);
  const cur=this.cur,busy=cur&&!cur.over,order=this.people.slice().sort((a,b)=>(a.st==='wait'?0:a.st==='go'?1:2)-(b.st==='wait'?0:b.st==='go'?1:2)||a.x-b.x);
  for(const p of order){const here=p===this.guest&&p.st!=='go',w=p.st==='wait',hop=p.happy||p.st==='over'&&this.cheer&&!p.mv?Math.abs(Math.sin(t*6+p.x))*5:0,talk=here&&busy&&isGuest(cur);H.person(c,p.g.who,p.x,this.feet-(w?9:0),{t,talk,row:p.mv||0,fr:p.mv?Math.floor(p._d/20)%4:0,hop});}
  H.person(c,MC,248,this.feet,{t,talk:busy&&(cur.k==='mc'||cur.k==='tot')});
  this.drawCounter(c,t);this.drawPieces(c,t);this.drawTalk(c,t);this.fin.draw(c);};
 /* today's rates: a mahogany board with a brass edge; the numbers turn at the start of the round */
 g.drawBoard=function(c,t){
  const b=this.board,cw=(b.w-10)/3,ch=(b.h-10)/2,yr=this.level>2;c.globalAlpha=0.3;R(c,b.x+4,b.y+5,b.w,b.h,'#1c0f12');c.globalAlpha=1;R(c,b.x-1.5,b.y-1.5,b.w+3,b.h+3,INK);R(c,b.x,b.y,b.w,b.h,PAL.brassD);R(c,b.x,b.y,b.w,2,PAL.brassL);R(c,b.x+2,b.y+2,b.w-4,b.h-4,PAL.brass);R(c,b.x+4,b.y+4,b.w-8,b.h-8,'#3a1c1a');
  KINDS.forEach((k,i)=>{const x=b.x+5+(i%3)*cw,y=b.y+5+Math.floor(i/3)*ch,q=KIT[k],on=this.glow&&this.st==='ask'&&this.o&&this.o.q&&this.o.q.bad==='board';R(c,x+1,y+1,cw-2,ch-2,on?'#7a4a2c':'#56302a');R(c,x+1,y+1,cw-2,1.2,'#7c4a3c');
   const my=y+(ch-16)/2+1;kit(c,k,x+Math.max(3,19-q[2]/2),my-q[3]/2,1);const n=this.flipT>0.12*i?pick([2,5,8,12,20,30]):this.rate[k];text(c,'$'+n,x+cw-4,my,n>9?20:22,'#ffe9a8','right','J');text(c,yr?YEAR[k]:LABEL[k],x+cw/2,y+ch-10,14,'#f3e2c4','center');});};
 /* the marble counter, the green cloth, the brass tray, the till */
 g.drawCounter=function(c,t){
  const v=this.rt.vw,l=-Math.ceil(v.l)-1,W=Math.ceil(v.W)+3,ty=this.ty,fl=this.fl,h=fl-ty+Math.ceil(v.bot)+4,cl=this.cloth,tr=this.trayR;
  const f=this.reg;/* the till stands on the counter */
  R(c,l,ty-3,W,h+3,INK);R(c,l,ty-1,W,h,'#f3e9d6');R(c,l,ty-1,W,1.5,'#fffaf0');R(c,l,ty+1.5,W,1.5,PAL.brass);for(let i=0;i<14;i++){const x=l+i*53+(i*29%17),y=ty+6+(i*37%Math.max(20,h-16));R(c,x,y,20,1,'#dccdb2');R(c,x+18,y+1,9,1,'#dccdb2');R(c,x+26,y+2,5,1,'#e6d9c0');}
  c.globalAlpha=0.25;R(c,f.x+6,f.y+97,112,6,'#3a2412');c.globalAlpha=1;const up=this.regT>0.3?-2:0;kit(c,'reg',f.x,f.y+up,2);
  const n=this.level===1&&(this.st==='pay'||this.st==='hand'&&this.how==='cash')?this.shown():null;if(n!=null)text(c,'$'+n,f.x+60,f.y+19+up,20,'#ffd34a','center','J');else for(let i=0;i<3;i++)R(c,f.x+50+i*9,f.y+19+up,3,2,'#7a5c20');
  /* purse */if(this.guest&&this.o&&this.st!=='come'&&this.guest.st!=='go'){const q=this.purse;if(this.st==='sort'||this.st==='tip'&&this.stT<0.2)kit(c,'purse1',q.x-6,q.y+11,2);else if(this.st!=='away')kit(c,'purse0',q.x,q.y-2+(this.st==='tip'?-Math.sin(Math.max(0,this.stT-0.2)*14)*10:0),2);}
  /* cloth with a gold border and a fringe */c.globalAlpha=0.22;R(c,cl.x+2,cl.y+3,cl.w,cl.h,'#3a2412');c.globalAlpha=1;for(let x=cl.x+2;x<cl.x+cl.w-3;x+=6)R(c,x,cl.y+cl.h-1,3,4,'#d8a83c');R(c,cl.x-1.5,cl.y-1.5,cl.w+3,cl.h+2,'#143a2e');R(c,cl.x,cl.y,cl.w,cl.h,'#2f6f58');R(c,cl.x+4,cl.y+4,cl.w-8,1.5,'#d8a83c');R(c,cl.x+4,cl.y+cl.h-5.5,cl.w-8,1.5,'#d8a83c');R(c,cl.x+4,cl.y+4,1.5,cl.h-8,'#d8a83c');R(c,cl.x+cl.w-5.5,cl.y+4,1.5,cl.h-8,'#d8a83c');
  for(let i=0;i<34;i++){const x=cl.x+12+(i*67%(cl.w-26)),y=cl.y+10+(i*41%(cl.h-22));R(c,x,y,3,1,i%2?'#3a8068':'#275f4b');}
  /* tray */c.globalAlpha=0.22;R(c,tr.x+2,tr.y+4,tr.w,tr.h,'#3a2412');c.globalAlpha=1;step(c,tr.x-1.5,tr.y-1.5,tr.w+3,tr.h+3,INK);step(c,tr.x,tr.y,tr.w,tr.h,PAL.brassD);R(c,tr.x+2,tr.y+1,tr.w-4,3,PAL.brassL);R(c,tr.x+1,tr.y+3,3,tr.h-6,'#e2b03c');R(c,tr.x+5,tr.y+5,tr.w-10,tr.h-9,'#8a5f22');R(c,tr.x+6,tr.y+7,tr.w-12,tr.h-12,'#c39544');R(c,tr.x+6,tr.y+7,tr.w-12,2,'#a87a30');for(let i=0;i<8;i++)R(c,tr.x+16+i*26,tr.y+12+(i*17%Math.max(8,tr.h-26)),12,1,'#d3a858');
  const drop=this.held&&this.held.moved&&this.held.p.at!=='tray';if(drop){c.globalAlpha=0.5+0.3*Math.sin(t*8);c.strokeStyle='#fff3b8';c.lineWidth=3;c.strokeRect(tr.x+6,tr.y+6,tr.w-12,tr.h-11);c.globalAlpha=1;c.lineWidth=1;}
  if(this.dr>0.01)this.drawDrawer(c,t);if(this.bk>0.01)this.drawBook(c,t);this.drawKeys(c,t);};
 g.shown=function(){return this.notes.reduce((s,p)=>s+(p.at==='tray'||p.at==='give'?p.v:0),0);};
 const note=(c,k,x,y)=>{kit(c,k,x,y,2);if(k[0]!=='n')return;const v=+k.slice(1),s=size(k);if(v===1)text(c,'1',x+s[0]/2,y+s[1]/2+1,24,NCOL[1],'center','J');else text(c,String(v),x+(v===100?25:v===5?19:21),y+s[1]/2+1,v===100?24:26,NCOL[v],'center','J');};
 g.drawDrawer=function(c,t){
  const cl=this.cloth,off=Math.round((1-this.dr)*(cl.h+12));c.save();c.beginPath();c.rect(cl.x-4,cl.y-3,cl.w+8,cl.h+30);c.clip();c.translate(0,off);R(c,cl.x-2,cl.y-2,cl.w+4,cl.h+5,INK);R(c,cl.x,cl.y,cl.w,cl.h,'#8f5a36');R(c,cl.x,cl.y,cl.w,2,'#c07a4c');R(c,cl.x,cl.y+cl.h-3,cl.w,3,'#5a2c28');
  const next=this.glow&&this.st==='pay'?this.nextNote():0;this.cells.forEach(b=>{R(c,b.x,b.y,b.w,b.h,'#3a201c');R(c,b.x+1.5,b.y+3,b.w-3,b.h-4.5,'#4e2b24');R(c,b.x+1.5,b.y+3,b.w-3,2.5,'#2a1512');const k='n'+b.n,s=size(k),mx=b.x+b.w/2,my=b.y+b.h/2+1,down=this.held&&this.held.p.v===b.n;
   if(b.n===1){for(let i=0;i<4;i++)kit(c,'n1',mx-46+i*20,my-17+(i%2?2:-2),2);note(c,'n1',mx+12,my-17);}else{for(let i=2;i>0;i--){kit(c,k,mx-s[0]/2+i*3,my-s[1]/2-i*2+2,2);}if(!down||true)note(c,k,mx-s[0]/2,my-s[1]/2+3);}
   if(next===b.n){c.globalAlpha=0.6+0.4*Math.sin(t*7);c.strokeStyle='#ffd75e';c.lineWidth=3;c.strokeRect(b.x+2,b.y+2,b.w-4,b.h-4);c.globalAlpha=1;c.lineWidth=1;}});c.restore();};
 /* the next right note, for a hint */
 g.nextNote=function(){const o=this.o;if(!o||o.wish==='account')return 0;const left=payFor(o.total,o.wish);this.notes.forEach(p=>{if(p.at==='tray'){const i=left.indexOf(p.v);if(i>=0)left.splice(i,1);}});return left[0]||0;};
 g.drawBook=function(c,t){
  const cl=this.cloth,off=Math.round((1-this.bk)*(cl.h+12)),o=this.o;if(!this.nums||!o)return;c.save();c.beginPath();c.rect(cl.x-4,cl.y-3,cl.w+8,cl.h+30);c.clip();c.translate(0,off);const m=cl.x+cl.w/2;
  R(c,cl.x-1.5,cl.y-1.5,cl.w+3,cl.h+4,INK);R(c,cl.x,cl.y,cl.w,cl.h+1,PAL.red);R(c,cl.x,cl.y,cl.w,1.5,PAL.redL);[[cl.x+5,m-cl.x-7],[m+2,m-cl.x-7]].forEach((q,i)=>{R(c,q[0],cl.y+4,q[1],cl.h-7,PAL.paper);R(c,q[0]+(i?0:q[1]-5),cl.y+4,5,cl.h-7,'#e6d8b4');for(let y=cl.y+22;y<cl.y+cl.h-6;y+=9)R(c,q[0]+6,y,q[1]-12,1,'#e3d6b8');text(c,i?'How much?':'Account book',q[0]+q[1]/2,cl.y+13,14,PAL.print,'center');});
  this.bookR.forEach((b,i)=>{const n=this.nums[i],out=this.bookBad[i],on=this.wrote===i,gl=this.glow&&n===o.total&&this.st==='book';step(c,b.x-1.5,b.y-0.5,b.w+3,b.h+2,out?'#c4b490':INK);step(c,b.x,b.y+1,b.w,b.h-2,on?'#ffe07a':out?'#eadfc4':'#fffaf0');R(c,b.x+2,b.y+b.h-4,b.w-4,2.5,out?'#dccfb0':'#e2d2a8');text(c,'$'+n,b.x+b.w/2,b.y+b.h/2,26,out?'#a08c6c':PAL.typed,'center','J');
   if(on){step(c,b.x+b.w-24,b.y+b.h/2-8,17,16,'#2f9e68');P.tick(c,b.x+b.w-20,b.y+b.h/2-3,1.3,'#fff');}if(out)R(c,b.x+b.w/2-26,b.y+b.h/2,52,2,'#c8323a');if(gl){c.globalAlpha=0.6+0.4*Math.sin(t*7);c.strokeStyle='#e8a020';c.lineWidth=3;c.strokeRect(b.x+1,b.y+1,b.w-2,b.h-2);c.globalAlpha=1;c.lineWidth=1;}});c.restore();};
 g.drawKeys=function(c,t){
  const pay=this.st==='pay'||this.st==='book'||this.st==='hand'||this.st==='late'&&this.was!=='sort',o=this.o,live=this.live(),z=this.kh>40?19:18,key=(b,id,label,ic,lit)=>{const down=this.kdT>0&&this.kd===id||id==='acc'&&this.st==='book';H.key(c,b,{label:'',down,lit:lit&&live,t});let tw=textW(c,label,z),x=b.x+b.w/2,m=b.y+(b.h-3)/2+(down?2:0);if(ic){const q=KIT[ic],k=1,all=q[2]*k+7+tw;kit(c,ic,x-all/2,m-q[3]*k/2,k);x=x-all/2+q[2]*k+7+tw/2;}text(c,label,x,m+0.5,z,INK,'center');};
  if(this.sl>0.5)return;if(pay){key(this.keyC,'cash','Cash','cash',this.glow&&o&&o.wish!=='account'&&!this.nextNote());key(this.keyA,'acc','Account','book',this.glow&&o&&o.wish==='account'&&this.st==='pay');}
  else{const has=this.st==='sort'&&this.pieces.some(p=>p.at==='tray');key(this.keyX,'go','Exchange',null,has&&!this.busy()&&this.level===1&&this.glow);}};
 g.drawPieces=function(c,t){
  const o=this.o,need=this.glow&&this.st==='sort'&&o?Object.assign({},o.go):null,held=this.held&&this.held.moved?this.held.p:null;if(need)this.pieces.forEach(p=>{if(p.at==='tray'&&need[p.k]>0)need[p.k]--;});
  const l=this.pieces.concat(this.notes).filter(p=>p.at!=='purse'&&p.at!=='gone'&&p!==held).sort((a,b)=>(a.at==='tray'?1:0)-(b.at==='tray'?1:0)||(a.at==='tray'?a.in-b.in:a.y-b.y));if(held)l.push(held);
  l.forEach(p=>{const up=p===held?6:0,sh=p.bad?Math.sin(t*40)*1.5*(this.rt.lockT>0?1:0):0,x=p.x-p.w/2+sh,y=p.y-p.h/2-up;if(need&&p.at==='cloth'&&need[p.k]>0){need[p.k]--;c.fillStyle='#ffe07a';c.globalAlpha=0.35+0.25*Math.sin(t*6);c.beginPath();c.ellipse(p.x,p.y,p.w/2+8,p.h/2+7,0,0,7);c.fill();c.globalAlpha=1;}
   c.globalAlpha=0.32;shade(c,p.k,x+3+up*0.6,y+4+up*1.4,2);c.globalAlpha=1;note(c,p.k,x,y);if(p.bad)H.ring(c,x-3,y-3,p.w+6,p.h+6,1);});
  if(this.sl>0.01)this.drawSlips(c,t);
  /* a step done */if(this.okT>0&&this.st!=='reply'){const r=this.trayR,k=Math.min(1,(1-this.okT)*8);c.globalAlpha=Math.min(1,this.okT*3);step(c,r.x+r.w/2-15,r.y+r.h/2-13-k*3,30,27,INK);step(c,r.x+r.w/2-13.5,r.y+r.h/2-11.5-k*3,27,24,'#2f9e68');P.tick(c,r.x+r.w/2-8,r.y+r.h/2-4-k*3,2.2,'#fff');c.globalAlpha=1;}};
 /* three slips of the bank's paper */
 g.drawSlips=function(c,t){
  const v=this.rt.vw,l=-Math.ceil(v.l)-1,W=Math.ceil(v.W)+3,off=Math.round((1-this.sl)*(this.fl-this.ty+8));c.save();c.beginPath();c.rect(l,this.ty+3,W,this.fl-this.ty+40);c.clip();c.translate(0,off);R(c,l,this.ty+3,W,this.fl-this.ty+40,'#5a2c28');R(c,l,this.ty+3,W,1.5,'#8f5a36');
  this.slips.forEach((s,i)=>{const b=this.slipR[i],down=this.kdT>0&&this.kd==='S'+i,y=b.y+(down?1.5:0),gl=this.glow&&s.ok&&this.st==='ask';if(!down){c.globalAlpha=0.35;R(c,b.x+3,b.y+4,b.w,b.h,'#1a0b08');c.globalAlpha=1;}R(c,b.x-1.5,y-1.5,b.w+3,b.h+2,INK);R(c,b.x,y,b.w,b.h-1,s.on?'#dcf0dc':s.out?'#d9cdb0':PAL.paper);R(c,b.x,y,b.w,1.5,s.out?'#d9cdb0':'#ffffff');R(c,b.x+4,y+4,4,b.h-9,s.out?'#b3a27e':PAL.brass);
   text(c,s.s,b.x+22,y+b.h/2,17,s.out?'#9a8a6c':INK);if(s.out)R(c,b.x+20,y+b.h/2,textW(c,s.s,17)+4,2,'#c8323a');if(s.on){step(c,b.x+b.w-34,y+b.h/2-9,19,18,'#2f9e68');P.tick(c,b.x+b.w-30,y+b.h/2-4,1.5,'#fff');}
   if(gl){c.globalAlpha=0.6+0.4*Math.sin(t*7);c.strokeStyle='#e8a020';c.lineWidth=3;c.strokeRect(b.x+1.5,y+1.5,b.w-3,b.h-4);c.globalAlpha=1;c.lineWidth=1;}});c.restore();};
 g.drawTalk=function(c,t){
  const rt=this.rt,cur=this.cur,l=cur||(this.live()?this.last:null);if(rt.state!=='play'||!l)return;const x0=4-Math.min(20,rt.vw.l),x1=414,tp=this.top-1,on=!!cur&&!cur.over,tu=rt.turn;
  if(l.k==='me'){const q=H.wrap(c,l.s,14,300),w=q.w+18,h=q.h+11,y=this.ty-h-8,x=20;panel(c,x,y,w,h,'#dcecf8',{foot:'#a9c9d9'});for(let i=0;i<6;i++){R(c,x+20+i,y+h-1.5+i,12-2*i,1.2,INK);if(i<5)R(c,x+21.4+i,y+h-2+i,9.2-2*i,1.2,'#a9c9d9');}H.words(c,q,x+9,y+5,14);return;}
  const wr=l.k==='bye'||rt.written(tu)||this.stepBad>1,help=tu&&tu.hint,p=this.live()&&tu&&!tu.done?S.left(rt):null;
  if(l.k==='mc'||l.k==='tot'){H.bubble(c,rt,{text:l.k==='tot'&&!wr&&!help?l.m:l.s,tx:248,y:this.head+4,x0,x1,top:tp,fill:'#fff8d6',on,p:l.k==='tot'?p:null});return;}
  H.bubble(c,rt,{text:l.s,hide:!wr&&!help,tx:this.guest?this.guest.x:112,y:this.head+2,x0,x1,top:tp,p,on});};
 g.countPic=(c,x,y)=>{const im=pic(KITP),q=KIT.coin;if(im){c.imageSmoothingEnabled=false;c.drawImage(im,q[0],q[1],q[2],q[3],x,y+1.5,18,18);}else{step(c,x+1,y+2,16,16,PAL.brass);R(c,x+6,y+7,6,6,INK);}};

 /* every line they can say, for the voice builder (tools/minigame-lines.js) */
 g.allLines=function(){
  const o=[],n=(v,s)=>o.push([v,s]);GUESTS.forEach(q=>{[1,2,3].forEach(l=>q.ask[l].forEach(a=>n(q.v,a[0])));q.wish.forEach(a=>n(q.v,a[1]));q.q.forEach(a=>n(q.v,a[1]));n(q.v,q.bye);});
  Object.values(SAY).concat(Object.values(KEEP),Object.values(NEED),GOOD,[HOW],SUMS.map(sumLine)).forEach(s=>n(MC,s));Object.values(MINE).forEach(s=>n(HER,s));Object.keys(ANSWERS).forEach(k=>n(HER,ANSWERS[k][0][0]));KINDS.forEach(k=>{n(HER,top(k));n(HER,top(k,'cheapest'));});
  ['coin','string','shell'].forEach(k=>n(HER,rateLine(k,2)[0]));[].concat.apply([],RATES).forEach(r=>n(HER,rateLine('coin',r)[1]));const seen={};return o.filter(x=>{const k=x.join('|');return seen[k]?false:(seen[k]=true);});};
 /* for a check without a screen */g._test={compose,question,GUESTS,payFor,near,KINDS,RATES};
 return g;
});
})();
