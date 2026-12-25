/* EnglishTown mini-game: Fix the Wish (December, the wish tree, with Lily; the job "dec-fixwish", days 8, 18 and from 29).
   Everybody on the street has tied a wish to the tree, on red paper. The wind and the wet snow have spoiled a word, or the writer made
   a famous mistake. She takes a paper down (she picks whose), reads it, and writes it again the right way, in her own words
   (freetalk.js): the whole wish, or only the part that was wrong. "I'm going to", "I will" and "I want to" all mend "I going to".
   Then the paper glows, its owner's voice reads it out, and it ties itself back to the tree. The tree gets brighter with every one.
   Some papers have no mistake at all: "It's right!" ties them back as they are.
   The wind is the clock: the paper pulls harder and harder at its string, and when the string goes it flies. Catch it! Caught, she
   goes on where she was; not caught, it is gone over the wall. Now and then a gust takes one before she can hold it.
   Rules: the first miss costs only the coin: Lily shows where to look and what she wrote is still there. The second one costs a heart,
   and the right wish is read out. Hint shows the place and how the right one begins.
   Levels: 1 wet words and easy mistakes; 2 the mistakes everybody makes, with right ones between them; 3 two things in one wish.
   One paper high up in the tree is folded. Lily: "No looking! That's the rule." On day 29 the last paper is empty: it is Chloe's own
   wish, nobody checks it and it is never shown.
   Needs minigames.js, parts.js, stage.js and freetalk.js. Plain script, offline. */
(function(global){
'use strict';
if(!global.MiniGames||!MiniGames.stage)return;
const MG=MiniGames,L=MG.lib,P=MG.parts,S=MG.stage,{pick,Sound,pic}=L,{R,step,text,textW,panel,INK,GOLD,TEAL,RED}=P;
const C='assets/characters/',W='assets/world/',BG=W+'bg-dec-tree.png',CUT=46;

/* ---------- the wishes ----------
   by: [voice, name on the paper, painted face]; t: the wish: {late} a wet word (its first letter can still be read), [wrong|right] a mistake;
   a: other words that fit in the wet place; ok: other ways to say the wrong part right (after its short forms are opened: I'm = I am);
   no: what must be gone; r: what Lily says when it is back on the tree */
const WHO={wong:['wong','Uncle Wong','face-wong'],mrslee:['mrslee','Mrs Lee','face-mrslee'],bo:['unclebo','Uncle Bo','face-bo'],jo:['jo','Farmer Jo','face-jo'],may:['may','May','face-may'],amy:['amy','Nurse Amy','spring-nurse'],coco:['coco','Coco','face-coco'],ben:['ben','Ben','spring-barista'],
 kwok:['kwok','Mr Kwok','face-kwok'],fong:['fong','Auntie Fong','face-fong'],yip:['yip','Mrs Yip','face-yip'],lau:['lau','Grandpa Lau','face-lau'],mei:['mei','Mei','face-mei'],eric:['eric','Eric','face-eric-winter'],sophie:['sophie','Sophie','face-sophie-winter'],chen:['chen','Miss Chen','face-chen'],ho:['ho','Mr Ho','face-ho'],lily:['lily','Lily','face-lily'],cat:['lily','The town cat','']};
const WISHES=[
 {lv:1,by:'wong',t:'My bus is always {late}. Next year, I want to be on time.',a:'slow',r:'On time? Then who can I be angry with?'},
 {lv:1,by:'mrslee',t:"I want to sleep until seven o'clock. Just {once}!",a:'one|today|tomorrow|sometimes',r:"Bakers get up at three. I'd be angry too."},
 {lv:1,by:'bo',t:"I hope everyone is {hungry} next year. I've got a lot of soup.",a:'here|happy|well|healthy',r:'He means it in a nice way.'},
 {lv:1,by:'jo',t:'Dear tree, I want my hens to lay more {eggs}. Please.',a:'egg',r:'The hens have a wish too. They want a holiday.'},
 {lv:1,by:'may',t:"This year [I learn|I learned] everybody's name. Next year, I'll learn their birthdays.",ok:'i (have |finally )?(learned|learnt|knew|remembered)',r:"Mine is in June. Flowers are fine."},
 {lv:1,by:'amy',t:'I hope nobody is {sick} on my day off.',a:'ill|hurt|late',r:"Nobody ever is. They wait until she's back."},
 {lv:1,by:'coco',t:'[I very like|I really like] my shop. I only want a bigger window!',ok:'i (really |still |do |also |just )?(like|love)|my shop is|like my shop (very much|a lot)',r:'A bigger window? So she can see all of us.'},
 {lv:1,by:'ben',t:"Next year, [I going|I'm going] to drink less coffee.",ok:'i (am going to|will|want to|would like to|hope to|plan to|am planning to|can|must|should|have to)',r:'He told me that last year, with a coffee in his hand.'},
 {lv:1,by:'kwok',t:'[I want find|I want to find] one real mystery. Just a small one.',ok:'want to|would like to|hope to|will|am going to|wish to',r:'Who took my red pen? There. He can start with that.'},
 {lv:1,by:'fong',t:"I want to dance in the {square} again. It's too cold now!",a:'sun|street|spring|summer|snow|rain|park',r:"Twelve ladies in big coats. I'd love to see that."},
 {lv:1,by:'yip',t:'I made forty coats this year, and nobody saw the {pockets}!',a:'pocket|buttons|button',r:'I did! Mine has two on the inside.'},
 {lv:1,by:'lau',t:"I'm eighty, and I [can to|can] still win at chess.",ok:'can|could|will|always|still win|am still',no:'can to',r:"Ask him how many times he lost. He won't tell you."},
 {lv:1,by:'mei',t:'This is my first wish in English. I want to {stay} here.',a:'live|be|work|study|sleep|remain',r:'She wrote it four times. She wanted it to be beautiful.'},
 {lv:1,by:'eric',t:'I want to talk less next year. I really do. Ask anyone.',r:"It's right. It's also a very Eric wish."},
 {lv:1,by:'cat',t:'Fish. Warm boxes. No baths.',r:'He told me, and I wrote it down.'},
 {lv:1,by:'sophie',t:'I hope the phone {rings} less next year. Or I need three hands.',a:'ring|calls|talks|sings',r:'She wrote this one with the phone on her ear.'},

 {lv:2,by:'wong',t:'[I drive|I drove] 312 days this year, and I only got lost once.',ok:'i (only )?(drove|worked|was driving|have driven)',r:'He was two streets from home. It was snowing.'},
 {lv:2,by:'mrslee',t:'I hope [my son come|my son comes] home for New Year. I always make his bed.',ok:'my son (comes|will come|can come|is coming|is going to come|gets)|to see my son|my son is (home|here)',r:'She makes that bed every year. This time he has a ticket!'},
 {lv:2,by:'bo',t:'I love to cook for [much|many] people, and then eat with just one.',ok:'many|a lot of|lots of|so many|all the',no:'much people',r:'With one? Who? Uncle Bo!'},
 {lv:2,by:'jo',t:'When I was young, [I have|I had] a cow called Rose. I still miss her.',ok:'had|my cow was|there was a cow|her name was',r:"There's a picture of Rose in his hat."},
 {lv:2,by:'kwok',t:'I [didn\'t found|didn\'t find] the man with the red scarf. Next year, I will.',ok:'did not (find|catch|see)|could not find|never found|have not found',no:'not found the|did not found',r:"It was his own scarf. Please don't tell him."},
 {lv:2,by:'lau',t:'[My wife like|My wife liked] this tree. We tied a paper here every year.',ok:'my wife (really |also |always )?(liked|loved)|loved by my wife',r:'He still ties two. One is for her.'},
 {lv:2,by:'yip',t:"I'm [more faster|faster] than any machine. Just don't tell the machine!",ok:'faster|quicker|better',no:'more faster|more fast',r:'She raced it in May. She won.'},
 {lv:2,by:'fong',t:'My husband was a quiet man, but [he love|he loved] slow songs.',ok:'he (really |also |always )?(loved|liked|enjoyed|sang|played)',r:'Every Monday she plays one slow song. Now I know why.'},
 {lv:2,by:'may',t:'[There have|There are] three thousand cans in my shop. I want a day with no cans.',ok:'there are|i have|i have got|my shop has|we have|has got',no:'there have|there is|there has',r:'She counted them. Twice.'},
 {lv:2,by:'amy',t:'I tell everyone to rest. Next year, [I must to|I must] rest too.',ok:'must|have to|need to|should|will|want to|am going to',no:'must to|should to',r:'Good. Now somebody has to tell the nurse.'},
 {lv:2,by:'chen',t:'[My students is|My students are] braver than me. I want to be brave too.',ok:'my students (are|were)|braver students|all my students',r:"Miss Chen? The boss? I didn't know she was ever scared."},
 {lv:2,by:'ho',t:'I [am carry|carried] ten thousand boxes this year. Now I want one chair.',ok:'carried|have carried|was carrying|am carrying|moved',no:'am carry|carry ten',r:"There's always a box. He can sit on that."},
 {lv:2,by:'ben',t:"I'd like to see the sun before I open the café. Just one morning.",r:"It's right, and it's a bit sad. Somebody buy him a lamp."},
 {lv:2,by:'coco',t:'I told one lie this year. It was about a dress, and it really was too small.',r:"It's right, and I know which dress."},
 {lv:2,by:'mei',t:"In my old town, I [don't know|didn't know] my neighbours. Here, they know what I had for dinner.",ok:'did not (really |even )?know|never knew|knew nobody|knew no one|had not met',r:'Noodles. It was noodles.'},
 {lv:2,by:'eric',t:"I'm never going to be late again. I [already buy|already bought] three clocks.",ok:'(already |just |have |have already )?(bought|got)|already have|have three clocks',r:'They all say something different.'},

 {lv:3,by:'lau',t:'I [readed|read] the same book for sixty years. Then two people told me it was {true}.',a:'real|right',ok:'read|was reading|have read|have been reading',no:'readed',r:"I don't know who he means. Do you?"},
 {lv:3,by:'mrslee',t:'Two people [runned|ran] away in March. Next time, {tell} me first. I bake for these things!',a:'ask|call|phone|text|visit',ok:'ran|went|left|disappeared|have run',no:'runned',r:"Oh! That's you two."},
 {lv:3,by:'wong',t:'I [never drive|never drove] a train in my life. But sometimes I {dream} about one.',a:'think|talk|read|sing',ok:'never drove|have never driven|did not (ever )?drive|never driven',no:'never drive a',r:'He went very red when he gave me this one.'},
 {lv:3,by:'sophie',t:'If I [will be|am] quiet for one whole day, please give me a {cake}.',a:'cookie|coffee|chocolate|gift|present|prize|star|biscuit|coat|hug|holiday',ok:'if i (am|can be|stay|can stay|keep|could be|was|were|do not talk|say nothing)|when i am',no:'if i will',r:'Your cake is safe, everybody.'},
 {lv:3,by:'kwok',t:'The person [which|who] takes my newspaper has small feet and a {tail}.',a:'tie|toy|cat',ok:'who|that|taking|the thief|person takes',no:'which',r:'The cat again! I told him about the baths.'},
 {lv:3,by:'fong',t:"If I [would have|had] one more dance with him, I'd ask for a {slow} song.",a:'long|love|old|sad|happy|sweet|short|special|soft',ok:'if i (had|could have|have|got)|one more dance with him would',no:'if i would',r:"There's snow in my eye. It's only snow."},
 {lv:3,by:'jo',t:'[The snow make|The snow makes] everything quiet. Only my hens are still {talking}.',a:'loud|noisy|singing|angry|awake|shouting|laughing|working|eating',ok:'snow (always |really )?(makes|made|is making)|everything is quiet|quiet in the snow',r:'I can hear them from here.'},
 {lv:3,by:'yip',t:'Somebody left a small coat in my shop [since ten years|ten years ago]. That child is {big} now.',a:'tall|old|bigger|taller|older|strong|grown',ok:'ten years ago|10 years ago|ten years before',no:'since',r:"I think it's mine. It had a duck on it."},
 {lv:3,by:'bo',t:'Good soup [need|needs] time, and so do people. So come in and sit {down}.',a:'here|inside|with|together|by',ok:'needs|takes|is slow|has to|wants',no:'soup need ',r:"That's the best thing he ever said."},
 {lv:3,by:'amy',t:'I looked at nine hundred cold feet this year. Please [to wear|wear] {warm} socks!',a:'warmer|thick|dry|two|good|long|big|wool|winter',ok:'wear|put on|buy|use',no:'please to|to wear',r:"She isn't joking. She counted the feet."},
 {lv:3,by:'ben',t:'[I am work|I work] in the smallest café in town, but I hear the {biggest} stories.',a:'best|big|funniest|strangest|longest|better|craziest|sweetest|most',ok:'i (work|am working|have worked|worked)|my cafe is',no:'am work ',r:'He does. I tell him half of them.'},
 {lv:3,by:'chen',t:'I [teached|taught] two hundred students this year. One of them {calls} me Mum.',a:'called|likes|thinks',ok:'taught|had|met|have taught|was teaching',no:'teached',r:"That was Eric. And he isn't even a student."},
 {lv:3,by:'lily',t:'I sell the paper, so I get two wishes. The first one is more paper.',r:"That's mine! Of course it's right."},
 {lv:3,by:'mei',t:"I came here with one suitcase. I still have it, but I don't need it now.",r:"It's right. I read it three times, and not for the English."},
 {lv:3,by:'eric',t:"I'd like a meeting with no talking. We can just eat the biscuits.",r:"It's right. And I'd go to that meeting."},
 {lv:3,by:'ho',t:"I'm [so boring|so bored] with apples. Next year, I want to carry {flowers}.",a:'flower|oranges|bananas|cakes|coffee|books|fruit|fish|food|bread|glasses|gifts|presents|chairs|nothing|something',ok:'bored|tired of|fed up',no:'boring',r:"I've got flowers! When can he start?"}
];
/* the famous mistakes, for whatever she writes instead: nobody has to write the wish in the words of this file */
const SLIPS=[/\b(i|we|you|they|he|she|it) (going|happy|sad|tired|hungry|busy|sorry|very|not)\b/,/\b(he|she|it) (want|like|hope|go|have|need|love|make|come|live|know|say|think|eat|take|give)\b/,/\b(am|is|are|was|were) (go|learn|want|like|hope|make|buy|have|work|carry|find|come|know)\b/,/\b(can|must|should|will|could|would) (to |\w+ed\b|went|had|was|found|made|ate)/,
 /\b(want|hope|like|need|love) (learn|go|be|see|buy|make|have|find|eat|sleep|open|meet|get|drink|talk|carry|dance|come)\b/,/\b(did|do|does) not (went|had|ate|found|knew|made|came|was|saw|\w+ed)\b/,/\bto (went|learned|made|ate|saw|found|had|came|was)\b/,/\bmore (better|bigger|smaller|faster|older|taller|braver|slower)\b/,/\bvery (like|love|want|hope|need)\b/,/\bmuch (people|friends|children|boxes|cans|books|students)\b/,/\bmany (money|snow|time|soup|coffee|bread)\b/,
 /\b(runned|goed|readed|teached|buyed|finded|thinked|telled|catched|eated|maked|comed|drived|sleeped)\b/,/\bplease to\b/,/\bif (i|we|he|she|you) (will|would)\b/,/\bthere have\b/,/\b(students|people|hens|cans) (is|was|has)\b/];
const LOOK=['Look at the wet word. What was it?','Almost! Look here.','Hmm. Read it one more time.','Write the whole wish, please.'];
const RULE="No looking! That's the rule.",GUST='The wind! Catch it!',LOST="Oh no, it's over the wall!",ALSO=['It was right already, but yours is nice too.'],GO=['Pick a paper!',"Whose wish is next?","Which one now?"];
const INTRO='The snow spoiled some of these, and some people were in a hurry. Can you mend them?',END="Look at that! The whole street is on one tree.",WHOSE="And that one, at the top? Whose is it?",YOURS="There's one paper left. It's yours. Nobody checks this one.";
const SHOW='Here it is.';
let USED=[];

/* ---------- a wish, taken apart ---------- */
WISHES.forEach((w,i)=>{w.id=i;w.seg=[];w.tok=[];const re=/\[([^|\]]*)\|([^\]]*)\]|\{([^}]*)\}|([^[{]+)/g;let m;while((m=re.exec(w.t))){if(m[4]!=null)w.tok.push({s:m[4],r:m[4],k:-1});else{const k=w.seg.length,wet=m[3]!=null;w.seg.push(wet?{wet:true,right:m[3]}:{wrong:m[1],right:m[2]});w.tok.push({s:wet?m[3]:m[1],r:wet?m[3]:m[2],k,wet});}}
 w.right=w.tok.map(x=>x.r).join('');w.shown=w.tok.map(x=>x.wet?x.s[0]+' _ _ _':x.s).join('');});
/* small letters, short forms opened ("I'm" = "i am"), only words */
function norm(s){return ' '+String(s||'').toLowerCase().replace(/[\u2018\u2019`]/g,"'").replace(/\bcafé\b/g,'cafe').replace(/\b(can)('t|not)\b/g,'can not').replace(/\bwon't\b/g,'will not').replace(/n't\b/g,' not').replace(/'m\b/g,' am').replace(/'re\b/g,' are').replace(/'ve\b/g,' have').replace(/'ll\b/g,' will').replace(/\b(i|he|she|we|you|they)'d\b/g,'$1 would').replace(/\b(he|she|it|that|there|who|what)'s\b/g,'$1 is').replace(/\bgonna\b/g,'going to').replace(/\bwanna\b/g,'want to').replace(/[^a-z0-9' ]+/g,' ').replace(/ +/g,' ').trim()+' ';}
function lev1(a,b){if(a===b)return true;if(Math.abs(a.length-b.length)>1||Math.min(a.length,b.length)<4)return false;let i=0,j=0,e=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue;}if(++e>1)return false;if(a.length>b.length)i++;else if(b.length>a.length)j++;else if(a[i+1]===b[j]&&a[i]===b[j+1]){i+=2;j+=2;}else{i++;j++;}}return e+(a.length-i)+(b.length-j)<=1;}
const count=(l,w)=>l.filter(x=>lev1(x,w)).length,rx=s=>new RegExp('\\b('+s+')\\b');
/* -> {ok, seg: where to look, why: 'wet' 'slip' 'short', whole: she wrote the whole wish} */
function judge(s,w,tries){const n=norm(s),l=n.trim().split(' ').filter(Boolean),rn=norm(w.right),rl=rn.trim().split(' '),vis=norm(w.tok.filter(x=>!x.wet).map(x=>x.s).join(' ')).trim().split(' ');if(!l.length)return {ok:false,seg:0,why:'empty'};
 const segT=norm(w.seg.map(g=>g.right).join(' ')),keys=rl.filter(x=>x.length>3&&segT.indexOf(' '+x+' ')<0),cover=keys.length?keys.filter(k=>count(l,k)).length/keys.length:1;
 /* only the part that was wrong is enough */
 const short=l.length<=4&&l.length<rl.length*0.6,bad=SLIPS.filter(q=>q.test(n)&&!q.test(rn)).length,ft=global.FreeTalk&&!short?FreeTalk.judge(s,{verb:'any',words:[],min:1}):null;
 if(short&&l.some(x=>x.length>3&&rl.indexOf(x)<0&&((w.ok||'')+'|'+(w.a||'')).toLowerCase().indexOf(x)<0&&!rl.some(y=>lev1(x,y))))return {ok:false,seg:w.seg.length?0:-1,why:'short'};
 if(!w.seg.length)return {ok:cover>=0.6&&!bad,seg:-1,why:'slip',whole:true};
 let miss=-1,doubt=false;w.seg.forEach((g,i)=>{if(miss>=0)return;
  if(g.wet){const near=[g.right].concat((w.a||'').split('|')).filter(Boolean).some(x=>count(l,norm(x).trim())>(short?0:count(vis,norm(x).trim())));if(!near){if(tries&&!short&&cover>=0.6&&l.length>=rl.length-1&&!bad&&l.some(x=>vis.indexOf(x)<0))doubt=true;else miss=i;}return;}
  const wn=norm(g.wrong),gn=norm(g.right),no=w.no?rx(w.no).test(n):gn.indexOf(wn)<0&&n.indexOf(wn)>=0,diff=gn.trim().split(' ').filter(x=>wn.indexOf(' '+x+' ')<0);
  if(no){miss=i;return;}if(n.indexOf(gn)>=0||w.ok&&rx(w.ok).test(n))return;if(short&&(diff.length?diff.every(x=>l.indexOf(x)>=0):n.indexOf(gn)>=0))return;
  /* said in another way: right when the wish is still there and nothing in it is a known mistake */
  if(!short&&cover>=0.55&&!bad&&!(ft&&ft.slip)&&n!==norm(w.shown)){doubt=true;return;}miss=i;});
 if(miss>=0)return {ok:false,seg:miss,why:w.seg[miss].wet?'wet':'slip'};if(!short&&cover<0.34)return {ok:false,seg:0,why:'short'};if(!short&&bad)return {ok:false,seg:0,why:'slip'};return {ok:true,seg:-1,why:'ok',whole:!short&&cover>=0.6,doubt};}

/* ---------- drawing ---------- */
/* papers that are painted on the tree, where the finished wishes go: middle, top (in the painting) */
const SLOT=[[298,65],[337,91],[245,87],[392,97],[206,71],[422,73],[475,111],[261,35],[366,17],[439,43]],FOLD=[489,86];
const halo=(c,x,y,r,a)=>{const g=c.createRadialGradient(x,y,2,x,y,r);g.addColorStop(0,'rgba(255,214,110,'+a+')');g.addColorStop(1,'rgba(255,190,80,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);};
/* red paper: a dark line, a gold frame, a string at the top */
function red(c,x,y,w,h,o){o=o||{};step(c,x,y,w,h,INK);step(c,x+1.5,y+1.5,w-3,h-3,o.glow?'#e0402f':'#c92f2b');R(c,x+2,y+h-6,w-4,3.5,'#8e1f24');if(o.frame){c.strokeStyle=o.glow?'#ffe08a':'#e0a63c';c.lineWidth=1.6;c.strokeRect(x+6.5,y+6.5,w-13,h-15);c.lineWidth=1;for(const [a,b] of [[x+4,y+4],[x+w-10,y+4],[x+4,y+h-14],[x+w-10,y+h-14]]){R(c,a,b,6,6,o.glow?'#ffe08a':'#e0a63c');R(c,a+2,b+2,2,2,'#8e1f24');}}}
function bubble(c,s,tx,ty,o){const fs=o.fs||16,lh=fs+4,ls=[];let l='';for(const x of s.split(' ')){const t=l?l+' '+x:x;if(l&&textW(c,t,fs)>o.w){ls.push(l);l=x;}else l=t;}ls.push(l);const w=Math.max(...ls.map(q=>textW(c,q,fs)))+24,h=ls.length*lh+12,x=Math.round(Math.max(o.x0,Math.min(o.x1-w,tx-w/2))),y=Math.round(Math.max(o.y0,ty-h-9));
 panel(c,x,y,w,h,'#ffffff');const q=Math.max(x+14,Math.min(x+w-14,tx));for(let i=0;i<9;i++){R(c,q-8+i,y+h-1.6+i,16-2*i,1.4,INK);if(i<8)R(c,q-6.4+i,y+h-2.4+i,Math.max(0,12.8-2*i),1.4,'#ffffff');}ls.forEach((s,i)=>text(c,s,x+12,y+5+lh/2+i*lh,fs));}
/* wet snow on a word */
function blot(c,x,y,w,h,seed){for(const [o,f] of [[1.6,'#7f9cc4'],[0,'#e8f1fb']]){c.fillStyle=f;c.beginPath();for(let i=0;i<Math.ceil(w/9)+1;i++){const a=x+i*9+((seed*7+i*5)%5)-2,b=y+h/2+((seed*3+i*7)%7)-3,r=h*0.46+((seed+i*3)%4)+o;c.moveTo(a+r,b);c.arc(a,b,r,0,7);}c.fill();}
 R(c,x+w*0.3,y+h*0.8,3,h*0.55,'#e8f1fb');R(c,x+w*0.75,y+h*0.8,2.4,h*0.35,'#e8f1fb');for(let i=0;i<5;i++)R(c,x+((seed*11+i*17)%Math.max(8,w)),y+((seed*5+i*9)%h),3,2,'#ffffff');}

MG.titles.fixwish='Fix the Wish';
MG.register('fixwish',function(){
 const g={view:{minH:288},rulebook:true,controls:'tap',clock:[0,70,64,64],cfg:{warm:1,rush:3},minWords:6,maxWords:9,title:'FIX THE WISH',capX:268,outro:true,typing:true,voice:'lily',card:{host:'Lily',goal:"Find what's wrong in each wish, and write it right."}};
 g.countPic=(c,x,y)=>{R(c,x+8,y,1.5,5,'#e9b949');red(c,x+3,y+3,12,17,{});};
 g.makeWords=function(list,ctx,o){this.level=Math.max(1,Math.min(3,(o&&o.level)|0||1));this.cfg={warm:1,rush:this.level>1?4:3};return S.take(list,ctx,{n:6,month:12}).map(w=>Object.assign(w,{isNew:false}));};
 g.init=function(rt){this.rt=rt;this.ph='';this.tied=[];this.hang=[];this.big=null;this.fly=null;this.sid=(this.sid|0)+1;this.tq=[];this.bub=null;this.said=0;this.wait=0;this.w=0;this.k=0;this.txt='';this.wind=0.25;this.gx=0;this.look=-1;this.ended=false;this.foldT=0;this.lit=0;this.fin=new S.Finger(this);
  S.preload([BG].concat(S.hostPics('lily-winter'),S.hostPics('cx-her'),Object.keys(WHO).map(k=>WHO[k][2]&&C+WHO[k][2]+'.png').filter(Boolean)));this.onView(rt.vw);};
 g.onView=function(v){const fl=Math.round(v.H-v.bot),strip=(global.innerHeight<=340?68:74)/v.u;this.sh=S.shift(this.rt,CUT);this.top=45+v.top;this.sb=Math.round(fl-strip-6);this.fy=Math.round(Math.min(fl-6,332-this.sh+Math.max(0,Math.min(40,(v.H-370)*0.35))));this.fs=v.H>400?22:20;this.bf=v.H>400?18:16;
  this.card0={x:140,y:this.top+8,w:330,h:Math.min(this.sb-this.top-12,v.H>400?250:200)};};
 g.py=function(y){return y-this.sh;};
 g.begin=function(){this.fillHang();this.talk([['lily',INTRO]],()=>this.choose());};
 g.talk=function(list,then){this.tq=list.slice();this.then=then;this.ph='lines';this.nextTalk();};
 g.nextTalk=function(){const rt=this.rt,l=this.tq.shift();if(rt.dead)return;if(!l||rt.failed){const f=this.then;this.then=null;this.bub=null;if(f&&!rt.failed)f();return;}this.say(l[0],l[1]);};
 g.say=function(v,s,quiet){this.bub=quiet?null:{who:v,s};this.said=0;this.wait=(0.7+s.length*0.045)/Math.max(0.85,Math.min(1.4,this.rt.speed()));S.speak(this.rt,[[v,s]]);};

 /* ---------- three papers hang low enough to reach ---------- */
 g.draw1=function(){const lv=this.level,no=this.hang.map(h=>h.w.by).concat(this.last?[this.last.by]:[]);const first=lv>1&&this.k<1?lv-1:lv,ok=w=>w.lv===first&&USED.indexOf(w.id)<0,rightN=this.hang.filter(h=>!h.w.seg.length).length;let l=WISHES.filter(ok);if(l.length<1){USED=USED.filter(id=>WISHES[id].lv!==first);l=WISHES.filter(ok);}
  let m=l.filter(w=>no.indexOf(w.by)<0&&!(rightN&&!w.seg.length));if(this.k===0&&!this.hang.some(h=>h.w.seg.length))m=m.filter(w=>w.seg.length);const w=pick(m.length?m:l);USED.push(w.id);return w;};
 g.fillHang=function(){while(this.hang.length<3){const used=this.hang.map(h=>h.i),i=[0,1,2].filter(q=>used.indexOf(q)<0)[0];this.hang.push({i,w:this.draw1(),t:0});}};
 g.box=function(i){const w=108,h=104;return {x:158+i*114,y:this.top+14+[8,0,11][i],w,h};};
 g.choose=function(){const rt=this.rt;if(rt.dead||rt.failed)return;this.fillHang();this.big=null;this.look=-1;this.txt='';this.ph='pick';this.w=rt.isAuto()?1.2:9;this.bub={who:'lily',s:this.k?GO[1+this.k%2]:GO[0]};this.said=0;};
 g.take=function(h){const rt=this.rt,t=rt.nextTurn();if(!t){this.finish();return;}this.hang=this.hang.filter(x=>x!==h);const w=this.cur=h.w;this.tries=0;this.last=w;this.bub=null;const b=this.box(h.i);if(!t.demo)this.k++;
  const id=w.right.toLowerCase().split(/[^a-z']+/).map(x=>x.replace(/'s$/,'')).filter(x=>x.length>3).find(x=>S.word(x)&&!rt.dir.met.some(m=>m.id===S.word(x).id)),o0=id&&S.word(id);if(o0&&!t.demo){const i=rt.dir.met.indexOf(t.word),o=Object.assign({},o0,o0.pic===true?{}:{draw:S.hearIcon});if(i>=0)rt.dir.met[i]=o;t.word=o;}
  Sound.pick();this.big={w,k:0,from:{x:b.x+b.w/2,y:b.y},state:'read',show:null};if(!t.demo&&(this.k%3===2||this.level>2&&this.k%3===0)){this.takeOff(b.x+b.w/2,b.y+40,'gust');return;}this.open();};
 g.open=function(){this.ph='open';this.w=0.4;};

 /* ---------- the wind takes it ---------- */
 g.takeOff=function(x,y,why){this.sid++;const FT=global.FreeTalk;this.keep=FT&&FT.isOpen()?FT.text():'';if(FT)FT.close();this.ph='fly';this.fly={x,y,x0:x,y0:y,t:0,why,s:Math.random()*6,max:why==='gust'?7:6-this.level*0.4};this.bub={who:'lily',s:GUST};this.said=0;S.speak(this.rt,[['lily',GUST]]);for(let i=0;i<4;i++)Sound.tone(300+i*60,0.35,'sine',0.03,900,i*0.09);};
 g.caught=function(){const f=this.fly,rt=this.rt,cl=rt.turn&&rt.turn.clock;if(!f)return;this.fly=null;this.bub=null;Sound.boing();rt.poof(f.x,f.y);this.big.from={x:f.x,y:f.y};this.big.k=0;if(cl)cl.t=Math.max(cl.t,cl.max*(f.why==='gust'?1:0.45));this.torn=true;this.open();};
 g.gone=function(){const f=this.fly,rt=this.rt;this.fly=null;if(f.why==='gust'){rt.slip();this.big.from={x:320,y:this.sb};this.big.k=0;const cl=rt.turn.clock;if(cl)cl.t=cl.max*0.8;this.bub=null;this.open();return;}
  this.big=null;rt.fxWrong(320,this.top+70);rt.markMiss();if(rt.failed){this.over();return;}rt.endTurn();this.talk([['lily',LOST]],()=>this.choose());};

 /* ---------- she writes ---------- */
 g.openStrip=function(keep){const rt=this.rt,w=this.cur,id=++this.sid,au=rt.isAuto(),sp=rt.timeScale*(rt.ff?6:1);this.ph='read';this.idle=0;this.asIsT=null;if(au&&!w.seg.length&&!(this.bad=this.tries?this.bad:Math.random()<rt.err&&!rt.turn.demo)){this.asIsT=1.3;return;}
  global.FreeTalk.ask({parent:rt.cv.parentNode||document.body,question:w.shown,placeholder:'Write the wish again',samples:[w.right],auto:au?this.auto():false,speed:sp,onHint:()=>this.hinted(),onHear:()=>this.onHear(),onText:s=>{this.idle=0;this.txt=s;}}).then(r=>{if(this.sid===id&&!rt.dead&&r.how!=='closed')this.got(r.text);});
  if(keep){const inp=document.querySelector('.ft-strip input');if(inp){inp.value=keep;inp.dispatchEvent(new Event('input',{bubbles:true}));inp.selectionStart=inp.selectionEnd=keep.length;}}};
 g.auto=function(){const w=this.cur,rt=this.rt;if(!this.tries)this.bad=!rt.turn.demo&&Math.random()<rt.err;if(!this.bad)return w.right;return w.seg.length?w.tok.map(x=>x.wet?'bus':x.s).join(''):'I very like this';};
 g.hinted=function(){const rt=this.rt;if(rt.turn&&!rt.turn.hint){rt.turn.hint=true;rt.ctx.hints=(rt.ctx.hints|0)+1;Sound.pop();}const w=this.cur;this.look=w.seg.length?0:-2;if(!w.seg.length){this.bub={who:'lily',s:'I think this one is fine.'};this.said=0;this.wait=3;}};
 g.onHint=function(){if(this.ph!=='read')return;this.hinted();if(global.FreeTalk.isOpen())global.FreeTalk.hint();};
 g.onHear=function(){if(this.ph==='read'&&!this.bub){this.say('lily',LOOK[2]);this.wait+=1;}};
 /* "It's right!": the paper goes back as it is */
 g.asIs=function(){if(this.ph!=='read')return;this.sid++;const FT=global.FreeTalk,keep=FT.text();FT.close();const w=this.cur;if(!w.seg.length){this.good(null);return;}this.missed({ok:false,seg:-1,why:'again'},keep);};
 g.got=function(s){const rt=this.rt,t=rt.turn;if(rt.ending||rt.failed||!t||t.done||this.ph!=='read')return;const r=judge(s,this.cur,this.tries);if(r.ok)this.good(s,r);else this.missed(r,s);};
 g.missed=function(r,s){const rt=this.rt,t=rt.turn;this.tries++;this.big.shake=0.5;Sound.wrong();rt.slip();if(this.tries<2){if(r.seg>=0)this.look=r.seg;this.say('lily',r.why==='wet'?LOOK[0]:r.why==='again'?LOOK[2]:r.why==='short'?LOOK[3]:this.cur.seg.length?LOOK[1]:LOOK[2]);this.wait+=1.4;if(t.clock)t.clock.t=Math.max(t.clock.t,t.clock.max*0.35);this.openStrip(s);return;}
  this.big.state='show';this.look=-1;this.bub=null;rt.fxWrong(this.card0.x+this.card0.w-10,this.top+40);rt.markMiss(t);if(rt.failed){this.over();return;}this.ph='after';this.queue=[['lily',SHOW],[WHO[this.cur.by][0],this.cur.right,true]];this.fixed=false;this.step1();};
 g.good=function(s,r){const rt=this.rt,t=rt.turn,w=this.cur;this.big.state='good';this.look=-1;this.bub=null;const own=s&&r&&r.whole&&norm(s)!==norm(w.right);if(own)this.big.show=s.charAt(0).toUpperCase()+s.slice(1);rt.fxRight(this.card0.x+this.card0.w-6,this.top+44);if(t.special)rt.fxHearts(305,this.top+40);for(let i=0;i<5;i++)Sound.tone(660+i*110,0.16,'sine',0.035,null,0.15+i*0.09);
  if(!t.demo)w.right.toLowerCase().split(/[^a-z']+/).forEach(x=>{if(x.length>3&&S.word(x))rt.test(x,true);});rt.endTurn();this.ph='after';this.fixed=true;this.queue=[own?null:[WHO[w.by][0],w.right,true],!w.seg.length&&s?['lily',ALSO[0]]:['lily',w.r]].filter(Boolean);this.step1();};
 /* what is said about it, then it goes back to its branch */
 g.step1=function(){const q=this.queue.shift();if(q){this.say(q[0],q[1],q[2]);this.reading=!!q[2];return;}this.reading=false;this.bub=null;if(!this.rt.turn.done)this.rt.endTurn();this.ph='tie';this.w=0.75;const i=this.tied.length%SLOT.length;this.tie={i,k:0,on:this.fixed};Sound.place();};
 g.over=function(){this.sid++;try{global.FreeTalk.close();}catch(e){}this.ph='end';this.bub=null;this.fly=null;};
 g.finish=function(){if(this.ended)return;this.ended=true;this.big=null;this.hang=[];let day=0;try{const l=(global.DATA||{}).LEVEL||{};day=l.freeTalk&&global.ET&&ET.S&&ET.S()?+ET.S().day||0:0;}catch(e){}this.lit=0.001;Sound.star(2);
  const last=()=>this.talk([['nar',WHOSE],['lily',RULE]],()=>{this.foldT=3;this.ph='end';this.rt.fxHearts(FOLD[0],this.py(FOLD[1]));this.rt.endRound();});
  this.talk([['lily',END]],()=>{if(day<29){last();return;}this.talk([['lily',YOURS]],()=>{const rt=this.rt,id=++this.sid;this.big={own:true,k:0,state:'read',from:{x:320,y:this.sb},w:null};this.ph='own';this.txt='';global.FreeTalk.ask({parent:rt.cv.parentNode||document.body,question:'',placeholder:'My wish is ...',starters:['I wish ...','Next year, I want to ...'],limit:rt.isAuto()?0:90000,auto:rt.isAuto()?'Next year, I want to be brave.':false,speed:rt.timeScale,onText:s=>{this.txt=s;}}).then(r=>{if(this.sid!==id||rt.dead||r.how==='closed')return;this.txt='';this.big=null;this.own=true;Sound.star(1);last();});});});};

 /* ---------- her hands ---------- */
 g.rightBox=function(){return {x:506,y:this.sb-50,w:126,h:46};};
 g.onTap=function(x,y){const on=(b,m)=>x>=b.x-m&&x<=b.x+b.w+m&&y>=b.y-m&&y<=b.y+b.h+m,FT=global.FreeTalk;
  if(this.ph==='fly'&&this.fly){if(Math.hypot(x-this.fly.x,y-this.fly.y)<42)this.caught();else Sound.pop();return true;}
  if(this.ph==='pick'){for(const h of this.hang)if(on(this.box(h.i),3)){this.take(h);return true;}}
  if((this.ph==='pick'||this.ph==='read'&&!(FT&&FT.isUp()))&&Math.hypot(x-FOLD[0],y-this.py(FOLD[1])-12)<26){this.foldT=1.5;this.say('lily',RULE);return true;}
  if(this.ph==='read'&&on(this.rightBox(),4)&&!(FT&&FT.isUp())){this.asIs();return true;}
  if((this.ph==='lines'||this.ph==='after')&&this.said>0.4){this.wait=0;this.rt.talkT=0;try{global.Snd&&Snd.stop&&Snd.stop();}catch(e){}return true;}return false;};
 g.onKeyName=function(k){if(this.ph==='pick'){const h=this.hang.slice().sort((a,b)=>a.i-b.i)[0];this.take(h);}else if(this.ph==='fly')this.caught();else if(this.ph==='lines'||this.ph==='after')this.onTap(0,0);return true;};
 g.onDir=function(d){if(this.ph!=='pick')return;const i=d==='left'?0:d==='right'?2:1,h=this.hang.find(q=>q.i===i);if(h)this.take(h);};

 g.update=function(dt){const rt=this.rt,t=rt.turn,FT=global.FreeTalk,cl=t&&t.clock;this.said+=dt;this.gx+=dt*(20+this.wind*150);{const up=this.ph==='pick'||this.ph==='fly'&&this.fly.why==='gust';for(const h of this.hang)h.t=Math.max(0,Math.min(1,h.t+(up?1:-1)*dt*(up?2.6-h.i*0.4:3.4)));}if(this.foldT>0)this.foldT-=dt;if(this.lit>0)this.lit=Math.min(1,this.lit+dt*0.45);if(this.big){this.big.k=Math.min(1,this.big.k+dt*2.6);if(this.big.shake>0)this.big.shake-=dt;}
  const left=S.left(rt),target=this.ph==='fly'?1:this.ph==='read'&&left!=null?0.2+0.75*(1-left):this.ended?0.12:0.25;this.wind+=(target-this.wind)*Math.min(1,dt*2);
  if(rt.failed&&this.ph!=='end'){this.over();return;}
  if(this.ph==='lines'){this.wait-=dt;if(this.wait<=0&&!(rt.talkT>0))this.nextTalk();return;}
  if(this.ph==='pick'){this.w-=dt;if(this.w<=0)this.take(rt.isAuto()?pick(this.hang):this.hang[0]);return;}
  if(this.ph==='open'){this.w-=dt;if(cl)cl.t=Math.min(cl.max,cl.t+dt);if(this.w<=0){const k=this.keep;this.keep='';this.openStrip(k);}return;}
  if(this.ph==='fly'){const f=this.fly;f.t+=dt;if(cl)cl.t=Math.min(cl.max,cl.t+dt);const q=Math.min(1,f.t*1.2),v=0.9+this.level*0.14,a=f.t*v+f.s,tx=320+Math.sin(a*1.3)*235,ty=(this.top+this.sb)/2+10+Math.sin(a*2.7)*52;f.x=f.x0+(tx-f.x0)*q;f.y=f.y0+(ty-f.y0)*q;if(rt.isAuto()&&f.t>1.5){this.caught();return;}if(f.t>f.max)this.gone();return;}
  if(this.ph==='after'){this.wait-=dt;if(this.wait<=0&&!(rt.talkT>0))this.step1();return;}
  if(this.ph==='tie'){this.w-=dt;this.tie.k=Math.min(1,1-this.w/0.75);if(this.w<=0){this.tied.push({i:this.tie.i,on:this.tie.on,t:0,by:this.cur.by});const s=SLOT[this.tie.i];if(this.tie.on)rt.poof(s[0],this.py(s[1]+20));this.tie=null;this.big=null;this.choose();}return;}
  if(this.ph!=='read')return;this.idle=(this.idle||0)+dt;if(this.bub){this.wait-=dt;if(this.wait<=0&&!(rt.talkT>0))this.bub=null;}
  if(this.asIsT!=null){this.asIsT-=dt;if(this.asIsT<=0){this.asIsT=null;this.asIs();}return;}
  const busy=FT&&(FT.text()&&this.idle<7||global.Hear&&Hear.busy&&Hear.busy());if(cl&&!t.done&&!(rt.talkT>0)&&busy)cl.t=Math.min(cl.max,cl.t+dt*0.7);
  if(cl&&!rt.isAuto()&&!t.done&&cl.t<0.3){cl.t=0.5;const c=this.card0;this.takeOff(c.x+c.w/2,c.y+c.h/2,'tear');return;}
  if(rt.ff&&rt.isAuto()&&FT.isOpen()){this.sid++;const s=this.auto();FT.close();this.got(s);}};

 /* ---------- the picture ---------- */
 const CREAM='#fff3d6',GLOW='#ffe08a';
 function face(c,by,x,y,s){const id=WHO[by][2];step(c,x-2,y-2,s+4,s+4,INK);step(c,x,y,s,s,id?'#ffe9c4':'#fff3d6');if(!id){c.fillStyle='#7a4424';for(const [a,b,r] of [[0.5,0.64,0.2],[0.24,0.4,0.09],[0.42,0.25,0.09],[0.62,0.25,0.09],[0.79,0.42,0.09]]){c.beginPath();c.arc(x+s*a,y+s*b,s*r,0,7);c.fill();}return;}
  const im=pic(C+id+'.png');if(!im)return;const w=im.naturalWidth,h=im.naturalHeight,q=Math.min(w,h);c.save();c.beginPath();c.rect(x+1,y+1,s-2,s-2);c.clip();c.imageSmoothingEnabled=true;c.drawImage(im,(w-q)/2,0,q,q,x,y,s,s);c.imageSmoothingEnabled=false;c.restore();}
 const string=(c,x0,y0,x1,y1,sag)=>{for(const [w,f] of [[3.4,INK],[1.5,GOLD]]){c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo((x0+x1)/2+sag,(y0+y1)/2,x1,y1);c.stroke();}c.lineWidth=1;};
 const mini=(c,x,y,on,sw)=>{c.save();c.translate(Math.round(x),Math.round(y));c.rotate(sw);R(c,-0.5,-5,1.5,7,GOLD);R(c,-7,0,14,22,INK);R(c,-6,1,12,20,on?'#ec5140':'#a3262a');R(c,-4,3,8,1.4,on?GLOW:'#c98f42');for(let i=0;i<3;i++)R(c,-3.5,7+i*4,i===2?4:7,1.4,on?'#fff3d6':'#d9a98a');c.restore();};
 g.draw=function(c,t){const rt=this.rt,v=rt.vw,FT=global.FreeTalk,py=y=>this.py(y),talk=w=>this.bub&&this.bub.who===w&&rt.speaking>0,wd=this.wind,x0=-v.l-2,x1=640+v.r+2;
  S.back(this,c,BG,{y:CUT,low:12});
  /* a few lights now, the whole tree at the end */
  const n=this.tied.filter(q=>q.on).length,dark=this.ended?0.2*(1-this.lit):0.2*(1-Math.min(1,n/6));if(dark>0.01){c.globalAlpha=dark;R(c,x0,0,x1-x0,v.H+2,'#1b2450');c.globalAlpha=1;}
  for(const q of this.tied){const s=SLOT[q.i],y=py(s[1]);if(q.on)halo(c,s[0],y+11,30+Math.sin(t*2+q.i)*3,0.55);mini(c,s[0],y,q.on,Math.sin(t*1.6+q.i*2)*(0.04+wd*0.16));}
  if(this.ended){const m=Math.floor(this.lit*SLOT.length+0.01);for(let i=0;i<m;i++){const s=SLOT[i],y=py(s[1]);halo(c,s[0],y+11,40+Math.sin(t*2.4+i)*5,0.6);if(!this.tied.some(q=>q.i===i))mini(c,s[0],y,true,Math.sin(t*1.3+i)*0.05);}if(this.lit>0.5){halo(c,330,py(60),230,0.3*(this.lit-0.5)*2);}}
  this.folded(c,t);if(this.own)this.folded(c,t+0.6,true);
  /* Lily holds the string, Chloe is by the tree */
  S.blob(c,84,this.fy-1,26,0.25);S.host(c,'lily-winter',84,this.fy,2,{talk:talk('lily'),t,row:0});const cx=this.ended?300:478;S.blob(c,cx,this.fy-1,26,0.25);S.host(c,'cx-her',cx,this.fy,2,{talk:talk('nar'),t,row:this.ended&&!talk('nar')?3:0});
  for(const h of this.hang)if(h.t>0.02)this.hung(c,h,t);
  this.blow(c,t,x0,x1,v.H);
  if(this.big&&this.ph!=='tie'&&!this.fly)this.bigPaper(c,t);
  if(this.ph==='tie'&&this.tie&&this.big)this.toTree(c,t);
  if(this.ph==='read'&&!(FT&&FT.isUp())&&this.asIsT==null||this.asIsT!=null)this.rightKey(c,t);
  if(this.bub){const l=this.bub.who==='lily',big=this.big&&!this.fly&&this.ph!=='tie',y=this.fy-(l?118:120);
   if(l)bubble(c,this.bub.s,84,Math.max(this.top+30,y),{x0:4,x1:big?126:640,y0:this.top,w:big?100:this.ph==='pick'||this.ph==='fly'?130:250,fs:big?15:this.bf});
   else if(this.bub.who==='nar')bubble(c,this.bub.s,cx,Math.max(this.top+30,y),{x0:150,x1:636,y0:this.top,w:260,fs:this.bf});}
  if(this.foldT>0&&!this.bub)bubble(c,RULE,FOLD[0],py(FOLD[1])+70,{x0:300,x1:636,y0:py(FOLD[1])+30,w:160,fs:16});
  if(this.ph==='fly'&&this.fly)this.flying(c,t);};
 /* folded twice, tied with a gold string: nobody opens it */
 g.folded=function(c,t,mine){const x=FOLD[0]-(mine?34:0),y=this.py(FOLD[1])+(mine?3:0),hot=this.foldT>0;if(hot||this.ended)halo(c,x,y+12,34,hot?0.7:0.3);c.save();c.translate(x,y);c.rotate(Math.sin(t*1.4)*(0.04+this.wind*0.12)+(hot?Math.sin(t*18)*0.05:0));R(c,-0.5,-6,1.5,8,GOLD);R(c,-10,0,20,22,INK);R(c,-9,1,18,20,'#d63a30');c.fillStyle='#a3262a';c.beginPath();c.moveTo(-9,1);c.lineTo(9,1);c.lineTo(0,12);c.closePath();c.fill();R(c,-9,9.5,18,2,GOLD);R(c,-1,1,2,20,GOLD);R(c,-3,8,6,5,GLOW);c.restore();};
 g.hung=function(c,h,t){const b=this.box(h.i),sw=Math.sin(t*1.7+h.i*2)*(1.5+this.wind*5),x=b.x+sw,on=this.ph==='pick',k=1-h.t,y=b.y+(on?Math.sin(t*3+h.i)*1.2:0)-k*k*(b.y+b.h+12);string(c,b.x+b.w/2-sw*0.5,-4,x+b.w/2,y+2,sw);
  red(c,x,y,b.w,b.h,{frame:true,glow:on});face(c,h.w.by,x+b.w/2-24,y+13,48);const nm=WHO[h.w.by][1];text(c,nm,x+b.w/2,y+b.h-26,textW(c,nm,17,'J')>b.w-16?15:17,CREAM,'center','J');};
 g.blow=function(c,t,x0,x1,H){const w=x1-x0,k=this.wind,m=26+Math.round(k*30);for(let i=0;i<m;i++){const s=1+(i%3)*0.7,x=x0+(((i*97.3-this.gx*s*1.3)%w)+w)%w,y=((i*53.7+t*(22+(i%5)*7))%(H+8))-4;R(c,x,y,1.4+s*0.6+k*(i%3)*2,1.4+s*0.5,i%4?'#ffffff':'#d7e5f7');}
  if(k>0.45){c.globalAlpha=(k-0.45)*0.9;for(let i=0;i<7;i++){const x=x0+(((i*211-this.gx*3.4)%(w+160))+w+160)%(w+160)-80,y=52+i*31;R(c,x,y+Math.sin(t*3+i)*3,60+i%3*26,1.6,'#ffffff');}c.globalAlpha=1;}};
 /* words on the big paper, line by line; words of one mistake stay marked together */
 g.words=function(c,w,W,fs){const show=this.big.state,r=show==='good'||show==='show',src=r&&this.big.show?[{s:this.big.show,k:-1}]:w.tok.map(x=>({s:r?x.r:x.s,k:x.k,wet:x.wet&&!r})),out=[[]];let x=0;const sp=textW(c,'n n',fs)-textW(c,'nn',fs);
  /* pieces that touch without a space are one word on the paper */
  const units=[];let cur=[];for(const q of src)q.s.split(/( )/).forEach(p=>{if(p===' '){if(cur.length)units.push(cur);cur=[];}else if(p)cur.push({s:p,k:q.k,wet:q.wet});});if(cur.length)units.push(cur);
  for(const u of units){const uw=u.reduce((a,p)=>a+(p.w=textW(c,p.s,fs)),0);if(x&&x+uw>W){out.push([]);x=0;}let q=x;for(const p of u){out[out.length-1].push(Object.assign(p,{x:q}));q+=p.w;}x=q+sp;}return out;};
 g.bigPaper=function(c,t){const b=this.big,k=1-Math.pow(1-b.k,3),d=this.card0,wd=this.wind,w=b.w,read=this.ph==='read'||this.ph==='open'||this.ph==='own',sh=b.shake>0?Math.sin(b.shake*60)*4:0,fx=read?Math.sin(t*(3+wd*9))*wd*3.2:0,fyy=read?Math.sin(t*(2+wd*7)+1)*wd*2.4:0,fs=this.fs,lh=Math.round(fs*1.42);
  if(k<0.98){const m=1-k,x=b.from.x*m+(d.x+d.w/2)*k,y=b.from.y*m+(d.y+d.h/2)*k,s=0.3+0.7*k;red(c,x-d.w*s/2,y-d.h*s/2,d.w*s,d.h*s,{frame:s>0.6});return;}
  const lines=w?this.words(c,w,d.w-44,fs):[],need=b.own?120:lines.length*lh+78,h=Math.min(d.h,Math.max(need,130)),FT=global.FreeTalk,up=read&&FT&&FT.isUp(),y=this.cy=(this.cy==null?d.y:this.cy)+((up?Math.max(d.y,96/this.rt.vw.u+8):d.y)-(this.cy==null?d.y:this.cy))*0.3,x=d.x+fx+sh;
  /* its string gets thin when the wind pulls */
  const thin=wd>0.6&&read;string(c,320+Math.sin(t*2)*2,-4,x+d.w/2,y+2,fx*2+(thin?Math.sin(t*30)*2:0));if(b.state==='good')halo(c,x+d.w/2,y+h/2,230,0.55);
  red(c,x,y,d.w,h,{frame:true,glow:b.state==='good'});
  if(b.own){text(c,'My wish',x+22,y+26,18,GLOW,null,'J');const ls=[];let l='';for(const q of this.txt.split(' ')){const s=l?l+' '+q:q;if(l&&textW(c,s,fs)>d.w-44){ls.push(l);l=q;}else l=s;}ls.push(l);ls.slice(-3).forEach((s,i)=>text(c,s,x+22,y+52+i*(fs+5),fs,CREAM));return;}
  const ty=y+16+lh/2+fyy*0.6;lines.forEach((ln,i)=>{const yy=ty+i*lh;let mk=null;for(const p of ln){const px=x+22+p.x;if(p.k>=0&&p.k===this.look&&b.state==='read')mk=mk?[mk[0],px+p.w]:[px,px+p.w];}
   if(mk){const mw=(mk[1]-mk[0])/2+9;c.fillStyle='#8e1f24';c.beginPath();c.ellipse((mk[0]+mk[1])/2,yy,mw,fs*0.76,-0.02,0,7);c.fill();for(const [q,f] of [[5,INK],[2.6,GOLD]]){c.strokeStyle=f;c.lineWidth=q;c.beginPath();c.ellipse((mk[0]+mk[1])/2,yy,mw,fs*0.76+Math.sin(t*5),-0.02,0,7);c.stroke();}c.lineWidth=1;}
   for(const p of ln){const px=x+22+p.x,right=b.state!=='read'&&(p.k>=0||b.show);text(c,p.s,px,yy,fs,right?GLOW:CREAM);
    if(p.wet){const fw=textW(c,p.s[0],fs);blot(c,px+fw+fs*0.62,yy-fs*0.42,Math.max(12,p.w-fw-fs*0.7),fs*0.8,w.id+i);}}});
  const by=w.by,own=this.reading&&this.rt.speaking>0,sy=y+h-54;face(c,by,x+d.w-58,sy-(own?Math.abs(Math.sin(t*9))*4:0),40);text(c,WHO[by][1],x+d.w-68,sy+24,17,GLOW,'right','J');if(b.state==='good'){P.tick&&P.tick(c,x+26,sy+20,2.4);}};
 g.rightKey=function(c,t){const b=this.rightBox(),q=this.asIsT!=null&&this.asIsT<0.35?2:0;step(c,b.x,b.y+3,b.w,b.h,INK);step(c,b.x,b.y+q,b.w,b.h-1,INK);step(c,b.x+2,b.y+2+q,b.w-4,b.h-6,'#2f8f73');R(c,b.x+5,b.y+3+q,b.w-10,2,'#6cc3a4');text(c,"It's right!",b.x+b.w/2,b.y+b.h/2-1+q,20,'#ffffff','center','J');};
 g.flying=function(c,t){const f=this.fly,x=f.x,y=f.y;halo(c,x,y,58,0.6);S.ring(c,x,y,40,t);c.save();c.translate(x,y);c.rotate(Math.sin(t*7)*0.5);const w=42+Math.sin(t*9)*8;red(c,-w/2,-27,w,54,{frame:true,glow:true});for(let i=0;i<3;i++)R(c,-w/2+11,-14+i*8,w-22-(i===2?6:0),2.4,CREAM);c.restore();string(c,x-3,y-27,x-26,y-46+Math.sin(t*8)*6,8);};
 g.toTree=function(c,t){const T=this.tie,k=T.k,e=k*k*(3-2*k),d=this.card0,s=SLOT[T.i],sx=d.x+d.w/2,sy=d.y+60,ex=s[0],ey=this.py(s[1])+11,x=sx+(ex-sx)*e,y=sy+(ey-sy)*e-Math.sin(k*3.14)*26,w=d.w*0.55*(1-e)+14*e,h=80*(1-e)+22*e;if(T.on)halo(c,x,y,50,0.6);red(c,x-w/2,y-h/2,w,h,{frame:w>60,glow:T.on});for(let i=0;i<3;i++)R(c,x-w/2+w*0.16,y-h/2+h*(0.26+i*0.2),w*(i===2?0.4:0.68),Math.max(1.4,h*0.05),T.on?CREAM:'#e9b9a0');};
 g.allLines=function(){const o=[],a=(v,l)=>[].concat(l).forEach(s=>o.push([v,s]));a('lily',[INTRO,END,YOURS,RULE,GUST,LOST,SHOW,'I think this one is fine.'].concat(LOOK,ALSO));a('nar',WHOSE);WISHES.forEach(w=>{a(WHO[w.by][0],w.right);a('lily',w.r);});return o;};
 g.judge=judge;g.wishes=WISHES;g.slips=SLIPS;   /* for the checks */
 return g;});
})(window);
