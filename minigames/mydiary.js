/* EnglishTown mini-game: The Diary (September, Kite Hill, 2003). Her room at the inn, at night: an open diary, a pen and one candle. The Conductor
   lets nothing leave Yesterday but what she wrote down, so she writes the day before into her diary, line by line, and every verb has to change.
   How it plays: a pencil sketch waits on the left page. She writes the line that belongs to it; the ink runs, dries, and the sketch gets its colours.
   A wrong verb leaves an ink blot and shows the pair (go, went), never the sentence. The candle is the clock.
     - Levels: 1 the verb is one of four slips of paper; 2 word tiles, one too many; 3 she types the line from three or four jotted words.
     - Little Chloe found the diary (from day 6): every page has a line of hers in red crayon with a mistake in it. Tap the wrong word, then write
       the right one over it. On the first five pages it is a line Chloe wrote half asleep.
     - The last line is the P.S., the joke of the day. A verb she missed comes back in a new line of its own.
     - Pages: one for every day (what really happens is in plans/09-september/lines-evening-to-read.md), and page 0, the night on the train.
     - Day 23 is Daniel's page: she stays in bed, he has the pen, and he asks her about his words on a paper napkin first. Then he writes one line.
   Which page: the live day's yesterday; a second time that day an older page; on the practice page all of them, one after the other.
   Also here, for What Happened? (whathappened.js): MiniGames.pen, the pen kit (handwriting, crayon drawings, word tiles, letter keys, the verbs, and
   the judge of a typed sentence). Needs minigames.js, parts.js and stage.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,INK,GOLD}=P;
const W='assets/world/',H='assets/characters/';
const clamp=(k,a,b)=>Math.max(a,Math.min(b,k)),ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k);},mix=(a,b,k)=>a+(b-a)*k;
const canvas=(w,h)=>{const cv=document.createElement('canvas');cv.width=Math.max(1,Math.ceil(w));cv.height=Math.max(1,Math.ceil(h));return cv;};

/* ===================================================== the pen kit ===================================================== */
const K=MiniGames.pen={};

/* ---------------- the verbs: past form: [the plain form, its word id, the near misses, the likeliest first] ---------------- */
const V=K.verbs={was:['is','was',['were','is','are']],were:['are','were',['was','are','is']],went:['go','went',['goed','go','goes']],saw:['see','saw',['seed','see','sees']],had:['have','had',['haved','have','has']],
 bought:['buy','bought',['buyed','buy','brought']],flew:['fly','flew',['flyed','fly','flies']],took:['take','took',['taked','take','takes']],knew:['know','knew',['knowed','know','knows']],came:['come','came',['comed','come','comes']],
 slept:['sleep','slept',['sleeped','sleep','sleeps']],fell:['fall','fell',['falled','felt','fall']],forgot:['forget','forgot',['forgetted','forget','forgets']],gave:['give','gave',['gived','give','gives']],ate:['eat','ate',['eated','eat','eats']],
 drank:['drink','drank',['drinked','drink','drinks']],said:['say','said',['sayed','say','says']],told:['tell','told',['telled','tell','tells']],heard:['hear','heard',['heared','hear','hears']],made:['make','made',['maked','make','makes']],
 found:['find','found',['finded','find','finds']],sat:['sit','sat',['sitted','sit','sits']],lost:['lose','lost',['losed','lose','loses']],wrote:['write','wrote',['writed','write','writes']],thought:['think','thought',['thinked','think','thinks']],
 got:['get','got',['getted','get','gets']],paid:['pay','paid',['payed','pay','pays']],met:['meet','met',['meeted','meet','meets']],felt:['feel','felt',['feeled','fell','feel']],ran:['run','ran',['runned','run','runs']],brought:['bring','brought',['bringed','bought','bring']],
 sang:['sing','sang',['singed','sing','sings']],held:['hold','held',['holded','hold','holds']],sold:['sell','sell',['selled','sell','sells']],left:['leave','leave',['leaved','leave','leaves']],cut:['cut','cut',['cutted','cuts','was cut']],hurt:['hurt','hurt',['hurted','hurts','was hurt']],
 put:['put','put',['putted','puts','was put']],won:['win','win',['winned','win','wins']],dropped:['drop','drop',['droped','drop','drops']],carried:['carry','carry',['carryed','carry','carries']],stopped:['stop','stop',['stoped','stop','stops']],wanted:['want','want',['wants','want','was want']]};
/* the easy -ed ones: worked, looked ... : a slip is the plain form, the -s, or "was" on top of it */
'asked:ask called:call helped:help looked:look listened:listen opened:open painted:paint showed:show waited:wait walked:walk watched:watch washed:wash worked:work cleaned:clean closed:close cooked:cook rained:rain climbed:climb stayed:stay played:play picked:pick:pickup needed:need liked:like finished:finish turned:turn used:use happened:happen talked:talk laughed:laugh kicked:kick started:start brushed:brush'.split(' ').forEach(q=>{const [p,b,id]=q.split(':');V[p]=[b,id||b,[b,b+'s','was '+b]];});
const PAST=v=>{for(const p in V)if(V[p][0]===v&&p!=='were')return p;return v+'ed';};
/* any form she can be asked for -> {base, id, near, pair}: "went", or "didn't go" (the past is in "didn't") */
K.form=v=>{if(/^didn't /.test(v)){const b=v.slice(7),p=PAST(b),q=V[p];return {base:b,id:q?q[1]:b,near:["didn't "+p,'not '+b,"don't "+b],pair:["didn't",b],no:1};}const q=V[v]||[v,v,[v+'s']];return {base:q[0],id:q[1],near:q[2],pair:[q[0],v]};};
/* a turn's word for the runner: her word memory's own, with a speaker for a picture */
K.entry=id=>{const w=S.word(id),e=Object.assign({},w||{id,t:id});if(e.pic!==true)e.draw=S.hearIcon;return e;};

/* ---------------- a line with a gap: "He [dropped] two boxes~, and he said sorry." ---------------- */
/* [ ] the verb she has to know · {a|b} a, the slip somebody made, and b, the right word · ~ only the part with the verb is hers at levels 2 and 3,
   the rest is written for her · _ words that stay together on one tile */
const un=s=>s.replace(/_/g,' '),bare=s=>s.replace(/[.,!?"]/g,'').trim();
K.read=s=>{const sg=s.replace(/([.!?]) (?=[A-Z])/g,'$1~ ').split('~'),i=sg.findIndex(q=>/[\[{]/.test(q)),m=/^(.*?)(?:\[(.+?)\]|\{(.+?)\|(.+?)\})(.*)$/.exec(sg[i]),v=m[2]||m[4],pre=un(sg.slice(0,i).join('')),post=un(sg.slice(i+1).join(''));
 const o={src:s,v,bad:m[3]||null,pre,post,a:m[1],b:m[5],full:pre+un(m[1])+v+un(m[5])+post,wrong:m[3]?pre+un(m[1])+m[3]+un(m[5])+post:null};o.mine=(un(m[1])+v+un(m[5])).trim();const lead=/^\s+/.exec(m[1]);if(lead){o.a=m[1].trimStart();o.pre+=lead[0];}return o;};
const GLUE=/^(a|an|the|my|his|her|our|their|to|in|on|at|of|with|from|for|under|over|next|up|down|about|before|after|very|dad's|daniel's|mum's|until|like|off)$/i;
/* the part she builds, in tiles: "up the hill" is one tile; the verb always stands alone */
K.chunks=q=>{const run=s=>{const o=[];let k='';for(const w of s.trim().split(/ +/)){if(!w)continue;k=k?k+' '+un(w):un(w);if(!GLUE.test(w.split('_').pop())){o.push(k);k='';}}if(k)o.push(k);return o;};
 const a=run(q.a),v=q.v.split(' '),b=run(q.b.replace(/[.,!?]+$/,''));while(a.length+v.length+b.length>7&&b.length>1)b.splice(-2,2,b.slice(-2).join(' '));return {a,v,b,all:a.concat(v,b)};};

/* the other orders that say the same thing: "to the clinic with her", "with her to the clinic"; "In the morning I saw him" */
const ADV=/^((to|in|on|at|with|from|for|under|by|into|down|up|after|before|behind|near) |all (day|night|morning))/i,TIME=/^(yesterday|then|in the (morning|afternoon|evening)|at night|after |before |on (mon|tues|wednes|thurs|fri|satur|sun)day)/i;
K.alts=q=>{const ch=K.chunks(q),o=[ch.all],n=ch.a.length+ch.v.length,at=[];ch.b.forEach((s,i)=>{if(ADV.test(s))at.push(i);});
 const run=at.length>1&&!/^(was|were)/.test(q.v)&&at[at.length-1]===ch.b.length-1&&at[at.length-1]-at[0]===at.length-1?at:[],go=(l,left)=>{if(!left.length){const b=ch.b.slice();run.forEach((k,j)=>{b[k]=l[j];});o.push(ch.a.concat(ch.v,b));return;}left.forEach((s,i)=>go(l.concat(s),left.filter((_,j)=>j!==i)));};if(run.length>1&&run.length<4)go([],run.map(i=>ch.b[i]));
 const t=ch.b[ch.b.length-1];if(t&&TIME.test(t)&&n+ch.b.length>3)o.push([t].concat(ch.all.slice(0,-1)));return o;};
/* tiles set down as a sentence of the page */
K.join=(q,l)=>{let s=l.join(' ');if(!/[a-z,]\s*$/i.test(q.pre))s=s[0].toUpperCase()+s.slice(1);const end=/[.,!?]+$/.exec(q.b);return q.pre+s.replace(/ (The|A|My|His|Her|She|He|We|They|It|Granny'?s?) /g,(m,w)=>/Granny/.test(w)?m:' '+w.toLowerCase()+' ')+(end?end[0]:'')+q.post;};

/* ---------------- handwriting: letter by letter, none quite straight ---------------- */
const HF='"Andika","Segoe UI",system-ui,sans-serif';
const PENS={her:{f:'italic 400 ',col:'#27407e',wet:'#3f6fe0',j:0.45,r:0.02,k:1},him:{f:'400 ',col:'#3c3a40',wet:'#55525c',j:0.9,r:0.05,k:0.98},girl:{f:'700 ',col:'#cf342c',wet:'#e2483e',j:1.7,r:0.13,k:1.04}};
K.pens=PENS;const adv={};
const fontOf=(st,z)=>PENS[st].f+z+'px '+HF;
function wide(c,f,ch){const k=f+ch;let w=adv[k];if(w==null){c.font=f;w=c.measureText(ch).width;if(!document.fonts||!document.fonts.check||document.fonts.check(f))adv[k]=w;}return w;}
K.handW=(c,s,z,st)=>{st=st||'her';const f=fontOf(st,z);let w=0;for(const ch of s)w+=wide(c,f,ch)*PENS[st].k;return w;};
/* o {st: whose hand, n: how many letters are there already, col, seed} -> where the pen is */
K.hand=(c,s,x,y,z,o)=>{o=o||{};const st=o.st||'her',p=PENS[st],f=fontOf(st,z),n=o.n==null?1e9:o.n,sd=o.seed||s.length*7;c.textAlign='left';c.textBaseline='middle';c.fillStyle=o.col||p.col;let X=x;
 for(let i=0;i<s.length&&i<n;i++){const ch=s[i],w=wide(c,f,ch),a=((i*37+sd*13)%11)/5-1,b=((i*53+sd*7)%13)/6-1;c.font=f;if(ch!==' '){if(p.r>0.04){c.save();c.translate(X+w/2,y+a*p.j);c.rotate(b*p.r);if(st==='girl'){const q=1+a*0.1;c.scale(q,q);}c.fillText(ch,-w/2,0);c.restore();}else c.fillText(ch,X,y+a*p.j);}X+=w*p.k;}
 return X;};

/* ---------------- drawings: crayon lines that draw themselves ---------------- */
/* a picture is 100 x 70 and is put together from people and things: "hill 50 40; dad 34 38 30 up; kite 70 14 .8".
   people: who, x and y of the feet, how tall, then words: up, out, wave (one arm), hold (both arms to the right), run, sit, lie, sad, sleep, sing, flip.
   things: name, x, y (their middle), size. A path only has M, L, Q, C and Z; O x y r is a circle. "k,r|": a line in k, filled with r. */
const CO={k:'#43322e',r:'#d8382f',o:'#f08a24',y:'#f2c230',g:'#5fa653',b:'#5b8fd0',n:'#a5703c',w:'#fffdf2',d:'#3a3038',s:'#a39d95',p:'#f0a09a',u:'#f3c79b',v:'#8a6cc0',t:'#2f7f8f'};
const T={
 kite:['k,r|M0 -14L10 -2L0 14L-10 -2Z','k|M0 -14L0 14M-10 -2L10 -2','r|M0 14Q6 18 0 22Q-6 26 1 30'],kiteb:['k,b|M0 -14L10 -2L0 14L-10 -2Z','k|M0 -14L0 14M-10 -2L10 -2','b|M0 14Q6 18 0 22Q-6 26 1 30'],kitey:['k,y|M0 -14L10 -2L0 14L-10 -2Z','k|M0 -14L0 14M-10 -2L10 -2','n|M0 14Q6 18 0 22Q-6 26 1 30'],
 kiteo:['k,r|M0 -14L10 -2L0 14L-10 -2Z','k|M0 -14L0 14M-10 -2L10 -2','r|M0 14Q6 18 0 22Q-3 24 0 26','k,o|O1 31 5'],
 orange:['k,o|O0 0 8','g,g|M0 -8Q5 -15 11 -11Q7 -6 0 -8Z'],half:['k,o|M-11 -3L11 -3Q10 9 0 10Q-10 9 -11 -3Z','w|M0 -1L0 8M-5 -1L-4 6M5 -1L4 6'],peel:['o|M-14 -8Q0 -16 10 -8Q18 2 4 4Q-8 5 -4 -1Q2 -6 8 0','o|M8 0Q14 10 2 14Q-8 16 -14 10'],
 box:['k,n|M-13 -8L13 -8L13 9L-13 9Z','k|M-13 -2L13 -2M-13 4L13 4'],boxo:['k,o|O-7 -9 4','k,o|O1 -11 4','k,o|O8 -9 4','k,n|M-13 -7L13 -7L13 9L-13 9Z','k|M-13 -1L13 -1M-13 4L13 4'],boxup:['k,n|M-13 -8L13 -8L13 7L-13 7Z','k|M-13 -3L13 -3M-13 2L13 2','k,o|O-9 14 4','k,o|O0 18 4','k,o|O9 13 4','s|M-4 11L-4 14M5 10L5 15'],
 bed:['k,n|M-30 12L-30 -14L-26 -14L-26 4L30 4L30 12L26 12L26 9L-26 9L-26 12Z','k,w|M-25 4L-24 -4L-12 -4L-11 4Z'],quilt:['k,b|M-11 4L-9 -5L27 -5L30 4Z'],net:['s|M-28 4L0 -30L28 4M-14 -12L-14 4M0 -30L0 4M14 -12L14 4M-22 -4L22 -4M-10 -18L10 -18'],
 bowl:['k,w|M-12 -3L12 -3Q11 9 0 9Q-11 9 -12 -3Z','y|M-9 -3Q-7 -9 -3 -4Q0 -10 3 -4Q7 -9 9 -3'],steam:['s|M-4 6Q-1 2 -4 -2Q-7 -6 -4 -9M4 6Q7 2 4 -2Q1 -6 4 -9'],empty:['k,w|M-12 -3L12 -3Q11 9 0 9Q-11 9 -12 -3Z','k|M-12 -3Q0 2 12 -3'],rice:['k,w|M-9 -3Q-7 -12 0 -12Q7 -12 9 -3Z','k,b|M-12 -3L12 -3Q11 9 0 9Q-11 9 -12 -3Z'],chop:['n|M-8 12L4 -14M-3 13L10 -13'],
 hill:['g,g|M-48 30Q-24 -10 0 -10Q24 -10 48 30Z'],pine:['k,n|M-2 14L-2 2L2 2L2 14Z','k,g|M0 -16L10 -6L5 -6L13 4L-13 4L-5 -6L-10 -6Z'],tree:['k,n|M-3 18L-2 4L2 4L3 18Z','k,g|M-14 4Q-22 -6 -12 -11Q-8 -21 2 -18Q14 -19 14 -9Q22 -2 13 4Z','k,o|O-8 -6 3','k,o|O2 -11 3','k,o|O8 -2 3'],
 moon:['k,y|O0 0 9'],sun:['k,y|O0 0 8','y|M0 -12L0 -16M0 12L0 16M-12 0L-16 0M12 0L16 0M8 -8L11 -11M-8 8L-11 11M-8 -8L-11 -11M8 8L11 11'],star:['y|M0 -5L0 5M-5 0L5 0'],rain:['b|M-16 -8L-19 0M-4 -10L-7 -2M8 -8L5 0M18 -10L15 -2M-10 4L-13 12M2 4L-1 12M14 5L11 13'],wind:['s|M-20 -5L6 -5Q14 -5 12 -11M-14 3L14 3Q22 3 20 9M-20 10L-2 10'],
 train:['k,g|M-34 8L-34 -10L34 -10L34 8Z','k,w|M-29 -6L-19 -6L-19 1L-29 1Z','k,w|M-13 -6L-3 -6L-3 1L-13 1Z','k,w|M3 -6L13 -6L13 1L3 1Z','k,w|M19 -6L29 -6L29 1L19 1Z','k,d|O-24 10 4','k,d|O-8 10 4','k,d|O8 10 4','k,d|O24 10 4'],rail:['n|M-46 0L46 0'],
 bag:['k,n|M-9 -5L9 -5L11 9L-11 9Z','k|M-5 -5Q0 -14 5 -5'],photo:['k,w|M-10 -12L10 -12L10 12L-10 12Z','k,g|M-7 4L7 -2L7 5L-7 5Z','k,r|M1 -9L4 -5L1 -1L-2 -5Z'],window:['k,n|M-22 -19L22 -19L22 19L-22 19Z','k,b|M-18 -15L18 -15L18 15L-18 15Z'],panes:['k|M0 -15L0 15M-18 0L18 0'],hillin:['g,g|M-18 15Q-6 -5 2 -5Q10 -4 18 13L18 15Z'],
 shoe:['k,w|M-11 6L-11 -6L-3 -6L0 -1L9 1Q13 3 12 6Z','k|M-1 -3L-4 -1M2 -1L-1 1'],sock:['k,w|M-4 -10L4 -10L4 2L10 5Q11 10 6 10L-3 9Q-6 6 -4 0Z','r|M-4 -6L4 -6'],
 egg:['k,w|M0 -8Q7 -1 6 4Q4 9 0 9Q-4 9 -6 4Q-7 -1 0 -8Z'],crack:['k,w|M-13 -4L-9 -7L-6 -3L-3 -7L0 -3Q-1 6 -7 5Q-13 4 -13 -4Z','k,w|M4 0L8 -5L11 -1L14 -5Q17 3 11 5Q5 6 4 0Z','k,y|O0 9 6'],
 coin:['k,y|O0 0 6','n|M-2 -2L2 -2L2 2L-2 2Z'],tin:['k,b|M-12 -4L12 -4L12 9L-12 9Z','k,b|M-13 -9L13 -9L13 -4L-13 -4Z','k|M-5 -7L5 -7'],
 cat:['k,d|M-8 12Q-12 0 -4 -2L6 -2Q12 2 9 12Z','k,d|M-8 -14L-5 -9L3 -9L6 -14L7 -4Q4 2 -1 2Q-7 2 -9 -4Z','k|M9 10Q18 8 15 -2','y|O-4 -5 1.2','y|O3 -5 1.2'],dog:['k,n|M-14 12L-14 0Q-12 -4 -4 -3L6 -3L8 12L4 12L3 5L-8 5L-10 12Z','k,n|M4 -4Q2 -14 10 -14Q15 -13 17 -8Q20 -7 19 -4Q12 0 6 -1Z','k,d|M5 -13Q1 -10 3 -4L7 -7Z','k|M-14 1Q-20 -4 -17 -9','k|O11 -10 .8'],
 flower:['g|M0 12L0 0M0 7Q5 5 6 1','k,p|O0 -9 3.4','k,p|O5 -5 3.4','k,p|O3 0 3.4','k,p|O-3 0 3.4','k,p|O-5 -5 3.4','k,y|O0 -4 2.6'],
 hand:['k,u|M-9 14L-9 0Q-14 -5 -12 -8Q-9 -9 -6 -3L-6 -14Q-4 -17 -2 -14L-2 -5L-1 -16Q1 -19 3 -16L3 -5L5 -14Q7 -16 8 -13L7 -4L10 -9Q13 -10 12 -6L8 5L7 14Z'],wrap:['k,w|M-10 -1L10 -3L9 8L-9 10Z','s|M-10 3L9 1M-9 7L9 5'],bite:['r|M-5 0L-4 3M-1 -1L0 2M3 -1L4 2M-4 7L-3 10M0 7L1 10M4 6L5 9'],
 note:['k,d|O-5 7 3','k,d|O6 5 3','k|M-2 7L-2 -9L9 -11L9 5M-2 -5L9 -7'],say:['k,w|M-16 -10L16 -10L16 6L-2 6L-9 13L-8 6L-16 6Z'],dots:['k|O-7 0 1','k|O0 0 1','k|O7 0 1'],what:['k|M-4 -5Q-3 -10 1 -10Q6 -9 4 -4Q1 -1 1 2M1 6L1 7'],bang:['r|M0 -9L0 2M0 6L0 7'],heart:['r,r|M0 7Q-10 -1 -7 -6Q-3 -10 0 -4Q3 -10 7 -6Q10 -1 0 7Z'],
 clock:['k,w|O0 0 13','k|M0 0L0 -9M0 0L-5 6'],lunch:['k,s|M-13 -7L13 -7L13 8L-13 8Z','k|M-13 -2L13 -2M-4 -7Q0 -13 4 -7','k,r|O0 3 2.4'],sack:['k,b|M-8 -6Q0 -12 8 -6L9 9L-9 9Z','k,y|M-5 1L5 1L5 6L-5 6Z'],
 screen:['k,n|M-32 26L-32 -22M32 26L32 -22','k,w|M-31 -20L31 -20L31 14L-31 14Z'],basket:['k,n|M-13 -2L13 -2L10 12L-10 12Z','k|M-12 3L12 3M-11 7L11 7','n|M-11 -2Q0 -20 11 -2'],key:['k,y|O-7 0 5','k|M-2 0L12 0M8 0L8 5M12 0L12 4'],lamp:['k,b|M-7 8L7 8L9 13L-9 13Z','k,y|M-6 8Q-9 0 -4 -6L4 -6Q9 0 6 8Z','k|M-4 -6Q0 -16 4 -6'],glow:['y|M-14 0L-19 0M14 0L19 0M-11 -9L-15 -13M11 -9L15 -13'],
 cam:['k,n|M-10 -12L8 -12L8 4L-10 4Z','k,d|M8 -14Q18 -10 15 8L8 6Z','k,b|O-12 -4 4','k|M-6 4L-12 20M-1 4L-1 20M4 4L10 20'],ring:['g|O0 3 9','g|O0 3 6.5','k,g|O0 -7 3.4'],shine:['y|M-13 -8L-16 -11M13 -8L16 -11M0 -14L0 -18'],
 bike:['k|O-16 8 9','k|O16 8 9','t|M-16 8L-6 -6L10 -6L16 8M-6 -6L0 8L10 -6M0 8L-16 8','k|M-9 -9L-3 -9M10 -6L9 -12L14 -13'],bell:['k,y|M-9 6Q-8 -9 0 -9Q8 -9 9 6Z','k,y|O0 9 2.4','y|M-14 -4Q-17 0 -14 4M14 -4Q17 0 14 4'],broom:['n|M6 -20L-3 6','k,y|M-7 4L1 7L-3 20L-14 15Z'],
 fish:['k,b|M-14 0Q-4 -10 8 0Q-4 10 -14 0Z','k,b|M8 0L16 -6L15 6Z','k|O-8 -2 1'],cup:['k,w|M-10 -8L10 -8L8 9L-8 9Z','k|M10 -4Q17 -3 9 4'],plate:['k,w|M-18 0Q0 9 18 0Q0 -6 -18 0Z'],table:['k,n|M-30 -4L30 -4L30 1L-30 1Z','n|M-25 1L-25 18M25 1L25 18'],bench:['k,n|M-32 -2L32 -2L32 3L-32 3Z','n|M-26 3L-26 14M26 3L26 14'],stool:['k,n|M-9 -5L9 -5L9 -1L-9 -1Z','n|M-6 -1L-8 9M6 -1L8 9'],
 house:['k,w|M-14 12L-14 -4L14 -4L14 12Z','k,d|M-18 -4L-9 -15L9 -15L18 -4Z','k,n|M-4 12L-4 2L4 2L4 12Z'],door:['k,n|M-11 18L-11 -18L11 -18L11 18Z','k|O6 0 1.4'],sea:['b|M-32 -4Q-26 -10 -20 -4Q-14 2 -8 -4Q-2 -10 4 -4Q10 2 16 -4Q22 -10 28 -4','b|M-26 6Q-20 0 -14 6Q-8 12 -2 6Q4 0 10 6Q16 12 22 6'],ship:['k,w|M-18 2L18 2L12 11L-12 11Z','k,r|M-3 -11L5 -11L5 2L-3 2Z','s|M2 -14Q8 -20 14 -17'],
 brush:['n|M12 -16L0 2','k,o|M-1 0L3 4Q0 12 -9 13Q-7 6 -1 0Z'],ear:['k,u|M4 12Q-8 6 -7 -5Q-5 -14 4 -13Q12 -11 9 -2Q5 2 6 8Q6 12 4 12Z','k|M-2 -4Q0 -9 4 -7Q6 -4 2 0','k,o|O11 8 2.6','k,o|O13 -3 2'],tub:['k,b|M-16 -2L16 -2L12 12L-12 12Z','b|M-10 -5Q-6 -9 -2 -5Q2 -1 6 -5Q9 -8 12 -5'],cabbage:['k,g|O0 0 10','k|M0 -10Q-3 0 0 10M-9 -3Q-3 0 -4 9M9 -3Q3 0 4 9'],
 sweet:['k,p|O0 0 5','k,p|M-5 0L-12 -5L-12 5Z','k,p|M5 0L12 -5L12 5Z'],line:['k|M-46 0Q0 10 46 0'],string:['k|M-20 14Q-8 0 4 2Q12 2 18 -14'],knot:['k|M-10 -4Q0 6 10 -4M-11 0Q0 10 11 0M-10 5Q0 14 10 5M8 4Q18 8 14 18'],hat:['k,b|M-9 2Q-9 -9 0 -9Q9 -9 9 2Z','k,b|M-16 2L16 2L14 6L-14 6Z'],pencil:['k,y|M10 -12L14 -8L-4 10L-8 6Z','k,w|M-8 6L-4 10L-11 13Z'],
 stone:['k,s|M-26 6Q-24 -6 -8 -7L12 -8Q26 -4 26 6Z'],ladder:['n|M-6 22L-2 -22M7 22L6 -22M-5 12L7 12M-4 2L6 2M-3 -8L6 -8'],crown:['k,y|M-9 6L-10 -5L-4 0L0 -8L4 0L10 -5L9 6Z'],shirt:['k,w|M-8 -12L-3 -9L3 -9L8 -12L17 -4L12 2L9 -1L9 13L-9 13L-9 -1L-12 2L-17 -4Z','b|M0 -9L0 13'],coat:['k,g|M-7 -13L7 -13L17 -2L12 3L9 0L10 14L-10 14L-9 0L-12 3L-17 -2Z','k|M0 -13L0 14M4 -5L4 -4M4 2L4 3'],
 egginn:['k,w|M-9 -4L9 -4Q8 6 0 7Q-8 6 -9 -4Z','k,w|M0 -13Q6 -7 5 -4L-5 -4Q-6 -7 0 -13Z'],stall:['k,r|M-30 -20L30 -20L34 -11L-34 -11Z','k|M-29 -11L-29 20M29 -11L29 20','k,n|M-31 6L31 6L31 20L-31 20Z'],kneeup:['k,u|M-19 15L-10 -8Q-6 -17 4 -13L32 5L26 16L3 2L-5 15Z','k,r|M24 1L40 8L36 20L20 14Z','k,r|M-20 12L-4 12L-4 20L-31 20Q-31 14 -20 12Z'],kneeme:['k,u|M-19 15L-10 -8Q-6 -17 4 -13L32 5L26 16L3 2L-5 15Z','k,b|M17 -5L40 8L36 20L10 7Z','k,w|M-20 12L-4 12L-4 20L-31 20Q-31 14 -20 12Z'],cut:['r|M-7 -6L0 -9M-6 -2L2 -4','k,r|M4 0Q8 5 4 7Q0 5 4 0Z'],scar:['r|M-7 -3L5 -3M-4 -6L-4 0M0 -6L0 0M3 -6L3 0'],plasterk:['k,w|M-13 -6L-7 -17L8 -13L14 -7L6 3L1 0L-6 7Z','s|M-11 -3L9 -8M-9 -10L4 -3'],
 bucket:['k,s|M-10 -8L10 -8L7 10L-7 10Z','k|M-10 -8Q0 -20 10 -8'],pot:['k,d|M-16 -4L16 -4L13 12L-13 12Z','k,s|M-18 -8L18 -8L16 -4L-16 -4Z','k|M-3 -8Q0 -13 3 -8'],hotel:['k,b|M-16 24L-16 -20L16 -20L16 24Z','k,y|M-11 -14L-5 -14L-5 -8L-11 -8Z','k,y|M5 -14L11 -14L11 -8L5 -8Z','k,y|M-11 -2L-5 -2L-5 4L-11 4Z','k,y|M5 -2L11 -2L11 4L5 4Z','k,n|M-4 24L-4 12L4 12L4 24Z'],snow:['b|O-30 -14 1.2','b|O-18 4 1.2','b|O-6 -16 1.2','b|O10 -8 1.2','b|O22 6 1.2','b|O32 -12 1.2','b|O0 8 1.2'],
 baby:['k,w|M-13 0Q-14 13 0 13Q14 13 13 0Z','k,u|O0 -5 8','k|M-4 -5L-2 -5M2 -5L4 -5M-1 -1L1 -1'],feet:['k,u|M-14 -10L-6 -10L-5 5Q-5 10 -16 9Q-19 7 -14 2Z','k,u|M14 -10L6 -10L5 5Q5 10 16 9Q19 7 14 2Z'],pencils:[],sq:['k,w|M-14 -10L14 -10L14 10L-14 10Z'],zzz:['s|M-8 -2L-2 -2L-8 5L-2 5M2 -12L10 -12L2 -3L10 -3'],
 duck:['k,w|M-14 2Q-8 12 6 9Q14 6 12 -2L8 -2Q4 4 -14 2Z','k,w|O9 -7 5.5','k,o|M14 -8L20 -6L14 -4Z','k|O10 -8 .8'],pond:['b,b|M-34 0Q-20 -9 0 -8Q24 -9 34 0Q22 9 0 9Q-24 9 -34 0Z'],hen:['k,w|M-12 -2Q-14 10 0 10Q12 9 11 -3Q13 -12 7 -12Q2 -11 2 -3Q-4 -1 -12 -8Z','k,r|M5 -12Q5 -17 8 -14Q11 -17 10 -11Z','k,o|M12 -8L17 -6L11 -5Z','o|M-2 10L-2 15M4 10L4 15','k|O8 -8 .8'],goat:['k,w|M-14 -4L8 -4L8 5L5 14L3 14L2 6L-9 6L-10 14L-12 14Z','k,w|M6 -5L8 -14L17 -9L16 -5L10 -3Z','k|M9 -14Q8 -20 3 -20M15 -4L15 1','k|O12 -9 .8'],bee:['k,y|O0 0 5','k|M-2 -5L-2 5M2 -5L2 5','k,w|O-2 -8 3','k,w|O4 -7 3','k|M-20 8Q-14 -2 -10 6Q-8 10 -6 2'],
 step1:['k,n|M-40 20L-40 10L-14 10L-14 0L12 0L12 -10L40 -10L40 20Z'],boat:['k,n|M-24 0L24 0L16 11L-16 11Z','k|M0 0L0 -24','k,w|M2 -23L18 -4L2 -4Z'],tooth:['k,w|M-6 -8Q0 -4 6 -8Q10 -4 6 3Q5 11 3 10Q1 4 0 4Q-1 4 -3 10Q-5 11 -6 3Q-10 -4 -6 -8Z'],nail:['k,s|M-4 -12L4 -12L1 -9L1 12L-1 12L-1 -9Z'],hammer:['k,n|M-2 -6L2 -6L2 16L-2 16Z','k,s|M-11 -13L9 -13L9 -6L-11 -6Z'],sauce:['k,r|M-6 -4L6 -4L6 14L-6 14Z','k,r|M-3 -12L3 -12L3 -4L-3 -4Z','k,w|M-4 1L4 1L4 8L-4 8Z'],chair:['k,n|M-9 0L9 0L9 4L-9 4Z','n|M-8 4L-9 16M8 4L9 16M-9 0L-11 -18M-4 0L-5 -18','k|M-12 -14L-4 -14'],wall:['k,s|M-40 -6L40 -6L40 14L-40 14Z','k|M-40 4L40 4M-22 -6L-22 4M-4 4L-4 14M14 -6L14 4M28 4L28 14'],drops:['r,r|M0 -5Q4 1 0 3Q-4 1 0 -5Z'],mush:[],flame:['k,o|M0 9Q-8 7 -6 -1Q-3 -4 -2 -11Q6 -5 6 2Q6 8 0 9Z','y,y|M0 8Q-3 5 0 0Q3 4 0 8Z'],puddle:['b,b|M-22 0Q-12 -5 2 -4Q16 -5 22 0Q12 5 -2 4Q-16 5 -22 0Z'],peelb:['k,y|M-14 4Q-6 -8 0 -9Q8 -7 14 4Q8 0 3 -2L1 9L-3 -2Q-8 0 -14 4Z'],sign:['k,n|M-2 18L-2 -2L2 -2L2 18Z','k,w|M-18 -14L18 -14L18 -2L-18 -2Z'],book:['k,b|M-14 -9L0 -6L14 -9L14 9L0 12L-14 9Z','k|M0 -6L0 12'],scissors:['k|M-8 -12L5 8M8 -12L-5 8','k|O-7 11 4','k|O7 11 4'],wheel:['k|O0 0 13','k|O0 0 2','k|M0 -13L0 13M-13 0L13 0M-9 -9L9 9M-9 9L9 -9'],pepper:['k,r|M-12 -6Q-2 -8 4 -1Q8 6 14 8Q4 12 -5 6Q-12 1 -12 -6Z','g|M-12 -6Q-15 -9 -14 -13']};
const WHO={dad:{hair:'short',top:'#9cc2ea',bot:'#3f3944'},mum:{hair:'bun',top:'#f3dca8',skirt:'#4c9a5c'},girl:{hair:'pony',top:'#d8382f',skirt:'#d8382f',tie:'#d8382f',kid:1},yi:{hair:'bob',top:'#7cc98a',bot:'#7a5236',kid:1},me:{hair:'pony',top:'#fff8ea',bot:'#4568ab'},him:{hair:'short',top:'#6d7a45',bot:'#b39468'},
 nurse:{hair:'bob',top:'#ffffff',bot:'#ffffff',cap:'#ffffff'},tao:{hair:'bun',hc:'#b8b2ac',top:'#46599a',skirt:'#7d6a55'},egg:{hair:'pony',top:'#ee8a2b',skirt:'#f3dca8',cap:'#5b8fd0'},farmer:{hair:'short',top:'#a06b3c',bot:'#59603f',cap:'#e8c766'},cond:{hair:'short',top:'#33407a',bot:'#33407a',cap:'#33407a'},pedlar:{hair:'short',hc:'#8d8780',top:'#8a6040',bot:'#59603f',cap:'#5b8fd0'},noodle:{hair:'none',top:'#fff8ea',bot:'#59603f'},film:{hair:'short',top:'#5b8fd0',bot:'#5a4636'},
 photo:{hair:'short',top:'#a9a49c',bot:'#8a5a40'},chen:{hair:'long',top:'#33508a',skirt:'#8a8178'},old:{hair:'none',top:'#a9a49c',bot:'#6d5c4a'},old2:{hair:'none',top:'#4a6fb0',bot:'#6d5c4a'},rice:{hair:'short',hc:'#a9a49c',top:'#f3dca8',bot:'#6b6660'},barber:{hair:'short',hc:'#7a5a44',top:'#fff8ea',bot:'#4568ab'},post:{hair:'bob',top:'#5fa653',bot:'#5fa653',cap:'#4b8a42'},kid1:{hair:'short',top:'#7fb0e0',bot:'#7a5236',kid:1},kid2:{hair:'short',top:'#f2c230',bot:'#5b8fd0',kid:1},kid3:{hair:'bob',top:'#fff8ea',skirt:'#46599a',kid:1},soldier:{hair:'short',top:'#a5703c',bot:'#59603f',cap:'#a39d95'}};
K.whoDraw=WHO;K.things=T;
const n1=v=>Math.round(v*10)/10;
/* a path in a thing's own numbers -> a real one at x, y, size s (f: the other way round) */
const move=(d,x,y,s,f)=>d.replace(/O(-?[\d.]+) (-?[\d.]+) ([\d.]+)/g,(m,a,b,r)=>{const X=n1(x+(f?-a:+a)*s),Y=n1(y+b*s),q=n1(r*s);return '#'+(X-q)+' '+Y+'A'+q+' '+q+' 0 1 1 '+n1(X+q)+' '+Y+'A'+q+' '+q+' 0 1 1 '+n1(X-q)+' '+Y+'Z';}).split(/(#[^Z]*Z)/).map(p=>p[0]==='#'?'M'+p.slice(1):p.replace(/(-?[\d.]+) (-?[\d.]+)/g,(m,a,b)=>n1(x+(f?-a:+a)*s)+' '+n1(y+b*s))).join('');
function person(id,x,y,h,o){const w=WHO[id],u=h/10,out=[],K0=CO.k,f=o.flip?-1:1,has=k=>!!o[k];if(has('lie')){/* lying down, the head on the left */x+=0;}
 const big=w.kid?1.15:1,hr=u*2*big,hx=x+(has('run')?u*0.7*f:0),sitY=has('sit')?u*1.6:0,top=y-h+sitY,hy=top+hr,ny=hy+hr*0.92,hip=y-u*2.4+(has('sit')?u*0.6:0),q=(d,c,fill)=>out.push([c,d,fill]),N=n1;
 const legs=has('run')?'M'+N(x-u*0.4)+' '+N(hip)+'L'+N(x-u*2.4*f)+' '+N(y-u*0.6)+'M'+N(x+u*0.4)+' '+N(hip)+'L'+N(x+u*1.9*f)+' '+N(y-u*0.9)+'L'+N(x+u*2.4*f)+' '+N(y):has('sit')?'M'+N(x-u)+' '+N(hip)+'L'+N(x-u*1.3)+' '+N(y)+'M'+N(x+u)+' '+N(hip)+'L'+N(x+u*1.3)+' '+N(y):'M'+N(x-u*0.8)+' '+N(hip)+'L'+N(x-u*0.9)+' '+N(y)+'M'+N(x+u*0.8)+' '+N(hip)+'L'+N(x+u*0.9)+' '+N(y);
 out.push([w.skirt?CO.u:w.bot==='#ffffff'?CO.s:w.bot,legs,null,u*1.1]);
 const sh=ny+u*0.7,sw=u*1.5;const arm=(s,dx,dy)=>{out.push([K0,'M'+N(hx+s*sw)+' '+N(sh)+'L'+N(hx+s*sw+dx)+' '+N(sh+dy),null,u*0.75]);};
 if(has('up')){arm(-1,-u*1.2,-u*2.6);arm(1,u*1.2,-u*2.6);}else if(has('wave')){arm(-f,-f*u*0.9,u*2);arm(f,f*u*1.4,-u*2.7);}else if(has('hold')){arm(-1,f>0?u*1.6:-u*2,u*0.9);arm(1,f>0?u*2:-u*1.6,u*0.9);}else if(has('out')||has('run')){arm(-1,-u*2,u*0.2);arm(1,u*2,u*0.2);}else{arm(-1,-u*0.8,u*2);arm(1,u*0.8,u*2);}
 q('M'+N(hx-u*1.4)+' '+N(ny)+'L'+N(hx+u*1.4)+' '+N(ny)+'L'+N(x+u*1.6)+' '+N(hip)+'L'+N(x-u*1.6)+' '+N(hip)+'Z',K0,w.top);
 if(w.skirt)q('M'+N(x-u*1.4)+' '+N(hip-u*1.3)+'L'+N(x+u*1.4)+' '+N(hip-u*1.3)+'L'+N(x+u*2.3)+' '+N(hip+u*0.9)+'L'+N(x-u*2.3)+' '+N(hip+u*0.9)+'Z',K0,w.skirt);
 const hc=w.hc||'#33292f',cir=(X,Y,r)=>'M'+N(X-r)+' '+N(Y)+'A'+N(r)+' '+N(r)+' 0 1 1 '+N(X+r)+' '+N(Y)+'A'+N(r)+' '+N(r)+' 0 1 1 '+N(X-r)+' '+N(Y)+'Z',a=N(hx-hr),b=N(hx+hr);
 if(w.hair==='pony')q('M'+N(hx-f*hr*0.8)+' '+N(hy-hr*0.6)+'Q'+N(hx-f*hr*2.2)+' '+N(hy-hr*0.2)+' '+N(hx-f*hr*1.5)+' '+N(hy+hr*1.1)+'Q'+N(hx-f*hr*1.1)+' '+N(hy+hr*0.4)+' '+N(hx-f*hr*0.7)+' '+N(hy)+'Z',K0,hc);
 if(w.hair==='bun')q(cir(hx,hy-hr*1.15,hr*0.45),K0,hc);
 if(w.hair==='bob'||w.hair==='long')q('M'+a+' '+N(hy-hr*0.2)+'L'+N(hx-hr*1.15)+' '+N(hy+hr*(w.hair==='long'?1.6:0.9))+'L'+N(hx+hr*1.15)+' '+N(hy+hr*(w.hair==='long'?1.6:0.9))+'L'+b+' '+N(hy-hr*0.2)+'Z',K0,hc);
 q(cir(hx,hy,hr),K0,CO.u);
 if(w.hair!=='none')q('M'+a+' '+N(hy)+'Q'+N(hx-hr*1.1)+' '+N(hy-hr*1.25)+' '+N(hx)+' '+N(hy-hr*1.15)+'Q'+N(hx+hr*1.1)+' '+N(hy-hr*1.25)+' '+b+' '+N(hy)+'Q'+N(hx+hr*0.6)+' '+N(hy-hr*0.5)+' '+N(hx)+' '+N(hy-hr*0.42)+'Q'+N(hx-hr*0.6)+' '+N(hy-hr*0.5)+' '+a+' '+N(hy)+'Z',K0,hc);
 if(w.cap)q('M'+N(hx-hr*0.95)+' '+N(hy-hr*0.62)+'L'+N(hx-hr*0.7)+' '+N(hy-hr*1.35)+'L'+N(hx+hr*0.7)+' '+N(hy-hr*1.35)+'L'+N(hx+hr*0.95)+' '+N(hy-hr*0.62)+'Z',K0,w.cap);
 const e=hr*0.38;if(has('sleep')||has('laugh'))q('M'+N(hx-e*1.5)+' '+N(hy+hr*0.12)+'L'+N(hx-e*0.5)+' '+N(hy+hr*(has('laugh')?-0.02:0.12))+'M'+N(hx+e*0.5)+' '+N(hy+hr*(has('laugh')?-0.02:0.12))+'L'+N(hx+e*1.5)+' '+N(hy+hr*0.12),K0);else q('M'+N(hx-e)+' '+N(hy)+'L'+N(hx-e)+' '+N(hy+hr*0.2)+'M'+N(hx+e)+' '+N(hy)+'L'+N(hx+e)+' '+N(hy+hr*0.2),K0);
 if(has('sing')||has('laugh'))q('M'+N(hx-e)+' '+N(hy+hr*0.42)+'Q'+N(hx)+' '+N(hy+hr*1.1)+' '+N(hx+e)+' '+N(hy+hr*0.42)+'Z',K0,CO.r);else q('M'+N(hx-e)+' '+N(hy+hr*(has('sad')?0.66:0.48))+'Q'+N(hx)+' '+N(hy+hr*(has('sad')?0.36:0.8))+' '+N(hx+e)+' '+N(hy+hr*(has('sad')?0.66:0.48)),K0);
 return out;}
const built={};
/* a whole picture -> [{c, p (Path2D), n (how long), fill, w}] */
K.sketch=src=>{if(built[src])return built[src];const all=[];
 for(const it of src.split(';')){const a=it.trim().split(/\s+/),id=a[0];if(!id)continue;const x=+a[1],y=+a[2],s=a[3]!=null&&!isNaN(+a[3])?+a[3]:1,o={};a.slice(3).forEach(k=>{if(isNaN(+k))o[k]=1;});
  if(WHO[id]&&+a[3]>8)person(id,x,y,s,o).forEach(q=>all.push(q));
  else(T[id]||[]).forEach(q=>{const [cs,d]=q.split('|'),[l,f]=cs.split(',');all.push([l?CO[l]:null,move(d,x,y,s,o.flip),f?CO[f]:null]);});}
 return built[src]=all.map(q=>{let n=40;try{const e=document.createElementNS('http://www.w3.org/2000/svg','path');e.setAttribute('d',q[1]);n=e.getTotalLength()||40;}catch(e){}return {c:q[0],p:new Path2D(q[1]),n,fill:q[2],w:q[3]||0};});};
/* k 0 to 1: how much of it is there; o {ghost: the pencil sketch, mono: one crayon for everything, wob} */
K.draw=(c,src,x,y,s,k,o)=>{o=o||{};const st=K.sketch(src),tot=st.reduce((a,q)=>a+q.n+12,0);let left=tot*clamp(k,0,1)*1.0001;c.save();c.translate(x,y);c.scale(s,s);c.lineCap=c.lineJoin='round';
 for(const q of st){if(left<=0)break;const f=Math.min(1,left/(q.n+12));left-=q.n+12;if(q.fill&&!o.ghost&&f>0.6){c.globalAlpha=(f-0.6)*2.5*(o.mono?0.35:q.fill==='#ffffff'||q.fill===CO.w?1:0.92);c.fillStyle=o.mono||q.fill;c.fill(q.p);c.globalAlpha=1;}
  if(q.fill&&o.ghost){c.fillStyle=o.paper||'#fdf4dc';c.fill(q.p);}
  if(q.c){c.strokeStyle=o.ghost?'#b5aa9a':o.mono||q.c;c.lineWidth=q.w&&!o.ghost?q.w:(o.mono?2.6:1.7)/Math.max(0.7,s);if(f<1){c.setLineDash([q.n*f,q.n+50]);}c.stroke(q.p);c.setLineDash([]);}}
 c.restore();};

/* ---------------- word tiles on the table ---------------- */
/* tiles [{s, id}] -> set out in rows between x0 and x1, the last row's foot at y */
K.place=(c,tiles,x0,x1,y,z,h)=>{h=h||31;let rows=[[]],w=0;for(const t of tiles){t.z=z;t.w=Math.max(38,textW(c,t.s,z)+20);t.h=h;if(w+t.w>x1-x0){rows.push([]);w=0;}rows[rows.length-1].push(t);w+=t.w+7;}
 rows.forEach((r,j)=>{const sum=r.reduce((a,t)=>a+t.w+7,-7);let x=(x0+x1-sum)/2;for(const t of r){t.x=Math.round(x);t.y=Math.round(y-h-(rows.length-1-j)*(h+5));x+=t.w+7;if(t.a==null)t.a=0;}});return rows.length;};
K.tile=(c,t,o)=>{if(t.used||t.a<=0)return;o=o||{};const y=t.y+(1-ease(t.a))*26,x=t.x+(t.shake>0?Math.sin(t.shake*40)*3:0);c.globalAlpha=Math.min(1,t.a)*(t.gone!=null?clamp(t.gone*3,0,1):1);panel(c,x,y,t.w,t.h,o.glow?'#fff0a0':'#fffbe8',{line:o.glow?'#c9740c':INK});text(c,t.s,x+t.w/2,y+t.h/2-1.5,t.z,INK,'center');c.globalAlpha=1;};
/* go -> went: the pair on a gold plate, never the sentence */
K.pair=(c,p,cx,y)=>{if(!p)return;const z=18,a=textW(c,p.a,z),b=textW(c,p.b,z),w=a+b+62,x=Math.round(cx-w/2);c.globalAlpha=Math.min(1,p.t*3);panel(c,x,y,w,32,GOLD,{foot:'#d99a1c',lip:'#fff0b8'});text(c,p.a,x+14,y+14.5,z,'#7a5a1c');const X=x+14+a+8;R(c,X,y+13,13,3,INK);R(c,X+9,y+10,3,9,INK);R(c,X+12,y+12,3,5,INK);text(c,p.b,X+24,y+14.5,z,'#8a1f22');c.globalAlpha=1;};

/* ---------------- the letter keys ---------------- */
/* three rows, twelve wide: letters, ' , a space, rub out and the button that says she is done */
K.keys=(x,fl,w)=>{const u=w/12,h=29,g=3,y=fl-3*(h+g)-1,o=[],add=(id,s,i,n,j)=>o.push({id,s,x:Math.round(x+i*u)+1,y:y+j*(h+g),w:Math.round(n*u)-3,h});
 'qwertyuiop'.split('').forEach((k,i)=>add(k,k,i,1,0));add('<','',10,2,0);'asdfghjkl'.split('').forEach((k,i)=>add(k,k,i+0.35,1,1));add("'","'",9.35,0.95,1);add('ok','Done',10.3,1.7,1);'zxcvbnm'.split('').forEach((k,i)=>add(k,k,i+0.8,1,2));add(' ','space',7.8,4.2,2);return o;};
K.keyDraw=(c,k,o)=>{o=o||{};const dy=k.down>0?2:0,ok=k.id==='ok',f=ok?(o.ready?'#2f8f73':'#cbb894'):k.s.length>1||k.id==='<'?'#f0dfb8':'#fffbe8';panel(c,k.x,k.y+dy,k.w,k.h,f,Object.assign({flat:!!dy},ok&&o.ready?{lip:'#8fdcc0',foot:'#1c5c49'}:{}));
 const cx=k.x+k.w/2,cy=k.y+k.h/2-1.5+dy;if(k.id==='<'){R(c,cx-5,cy-1.5,13,3,INK);for(let i=0;i<5;i++)R(c,cx-5-i+0,cy-i,2,i*2,INK);R(c,cx-10,cy-0.5,3,1,INK);}else text(c,k.s,cx,cy-(k.s==='g'||k.s==='q'||k.s==='p'||k.s==='y'||k.s==='j'?1:0),k.s.length>1?14:17,ok?'#fff':INK,'center');};
/* a real keyboard: a game that shows the letter keys has g.onType(key); the runner has to hand it the keys */
/* a letter into what she has typed so far; the first one is a capital, and so is "I" */
K.type=(buf,k)=>{if(k==='<')return buf.slice(0,-1);if(k===' ')return !buf||/ $/.test(buf)?buf:buf.replace(/\bi$/,'I')+' ';if(buf.length>52)return buf;return buf+(buf?k:k.toUpperCase());};
/* a jotted word she has begun to spell can be finished with one tap, as on a phone: n -> the nurse. null when it doesn't fit yet */
K.finish=(buf,word)=>{const b=buf.toLowerCase(),w=word.toLowerCase();if(/ $/.test(buf)||!buf)return null;for(let n=Math.min(w.length,b.length);n>0;n--){const at=b.length-n;if((at===0||b[at-1]===' ')&&w.slice(0,n)===b.slice(at))return n===w.length?null:buf.slice(0,at)+word+' ';}
 const last=/([^ ]+)$/.exec(b)[1];if(w.split(' ').some(p=>p.length>2&&p.indexOf(last)===0))return buf.slice(0,b.length-last.length)+word+' ';return null;};

/* ---------------- is the sentence she typed right? ---------------- */
const lev=(a,b)=>{const d=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const q=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=q;}}return d[b.length];};
const toks=s=>s.toLowerCase().replace(/did not/g,"didn't").replace(/[^a-z' ]/g,' ').split(/ +/).filter(Boolean);
let FORMS=null;const forms=()=>{if(FORMS)return FORMS;const past={},base={},bad={};for(const p in V){past[p]=1;const q=V[p];if(q[0]!==p)base[q[0]]=p;q[2].forEach(n=>{if(!/ /.test(n)&&!V[n]&&n!==q[0])bad[n]=p;});}['is','am'].forEach(k=>{base[k]='was';});base.are='were';delete bad.is;delete bad.are;delete bad.am;return FORMS={past,base,bad};};
/* o {mine: the model, v: its verb, notes: the jotted words} -> {ok} or {why: 'verb' (v: which), 'order', 'more' (w: the word that is missing), 'short'}
   Right means: a past verb, said rightly, about what is on her note. A true sentence is never wrong because it isn't the model. */
K.judge=(s,o)=>{const F=forms(),want=toks(o.mine);let t=toks(s);if(!t.length)return {why:'short'};
 /* a small slip in the spelling of a word that is no verb is let go */
 t=t.map(w=>{if(want.indexOf(w)>=0||F.past[w]||F.base[w]||F.bad[w]||w.length<4)return w;const n=want.find(q=>q.length>3&&!F.past[q]&&!F.bad[q]&&lev(w,q)<=(q.length>6?2:1));return n||w;});
 if(t.join(' ')===want.join(' '))return {ok:1};if(o.q&&K.alts(o.q).some(l=>toks(l.join(' ')).join(' ')===t.join(' ')))return {ok:1,free:1};
 /* the model with a slip in its verb: was for were, bought for brought */
 const V1=toks(o.v).join(' '),W1=want.join(' ');for(const n of K.form(o.v).near.concat(V1==='was'||V1==='were'?[]:['was '+V1,'did '+V1]))if(W1.replace(V1,toks(n).join(' '))===t.join(' '))return {why:'verb',v:o.v};
 let verb=0;for(let i=0;i<t.length;i++){const w=t[i],b=t[i-1]||'',b2=t[i-2]||'',after=/^(didn't|did)$/.test(b)||/^(did|didn't)$/.test(b2)&&!F.past[b];
  if(F.bad[w])return {why:'verb',v:F.bad[w]};
  if(w==="don't"||w==="doesn't"||w==='not'&&!/^(was|were|did)$/.test(b))return {why:'verb',v:o.v};
  if(w==="didn't"||w==='did'){verb++;continue;}
  if(F.past[w]&&!(F.base[w])){if(after&&w!=='was'&&w!=='were'&&V[w][0]!==w)return {why:'verb',v:"didn't "+V[w][0]};if(w==='was'&&/^(we|they|you)$/.test(b))return {why:'verb',v:'were'};if(w==='were'&&/^(i|he|she|it)$/.test(b))return {why:'verb',v:'was'};verb++;continue;}
  if(F.base[w]&&!after&&b!=='to'&&want.indexOf(w)<0&&!/^(a|the|my|his|her|one|two|some)$/.test(b))return {why:'verb',v:F.base[w]===PAST(w)||w!=='is'?F.base[w]:o.v};}
 if(!verb)return {why:t.length<3?'short':'verb',v:o.v};
 const no=/^(i|he|she|it|we|they|there|the|a|an|my|his|her|and|then|to|of|in|on|at|didn't)$/,key=want.filter(w=>!no.test(w)&&!F.past[w]),miss=key.filter(w=>t.indexOf(w)<0),same=t.slice().sort().join()===want.slice().sort().join();
 if(same)return {why:'order'};if(t.length<2||F.past[t[0]])return {why:'order'};
 if(key.length&&miss.length===key.length&&t.length<3)return {why:'more',w:miss[0]};
 /* the same verb and only something left out: ask for it, it costs nothing */
 if(miss.length>key.length/2&&t.every(w=>want.indexOf(w)>=0))return {why:'more',w:miss[0]};
 if(key.length&&miss.length===key.length)return {why:'more',w:miss[0]};
 return {ok:1,free:1};};

/* ===================================================== the diary ===================================================== */
const HIM='bf',HER='nar';
/* ---------------- the pages: page n is day n, written the next night. What happened that day is in lines-evening-to-read.md ---------------- */
/* t the heading · s her lines [the line, its drawing] in the order things happened · c the line with a mistake in it: Little Chloe's red crayon
   (pages 1 to 5 and 0: Chloe, half asleep) · p the P.S. · j what Daniel says from the other bed when the page is full, and her answer */
const DAYS=[
{t:'The night train',s:[['We [were] on a train all_night.','moon 84 14; train 50 46 1.2; rail 50 60; star 20 12; star 48 8'],['It [was] very dark outside~, and the train was slow.','window 50 35 1.5; panes 50 35 1.5; star 34 22; moon 66 24 .8; star 60 42'],['Daniel [slept] on my arm.','him 38 66 50 sit sleep; me 62 66 50 sit; bench 50 62 .9; zzz 24 14'],['I [had] two bags_and_one_photo.','bag 26 42 1.5; bag 58 42 1.5; photo 85 36'],['The train [stopped] next to orange trees.','train 40 48 .9; rail 50 58; tree 88 40; tree 72 28 .7']],
 c:['Then I {see|saw} a red kite.','hill 50 42; kite 60 18 .9'],p:['My arm [slept], too.','me 50 66 56 sad; zzz 76 34'],j:["I didn't sleep on the train.",'You slept on my arm.']},
{t:'The hill',s:[['Daniel [waited] for me with two_bags.','him 50 66 54; bag 26 54; bag 74 54'],['My dad [was] on the hill with a red kite.','hill 50 44; dad 40 36 28 up; kite 66 14 .8'],['We [had] a room with one window.','window 50 35 1.6; hillin 50 35 1.6; panes 50 35 1.6'],['The window [was] small~, but the hill was in it.','window 34 34 1.1; hillin 34 34 1.1; panes 34 34 1.1; me 76 66 50'],['The noodles [were] cold~, and I was happy.','bowl 32 48 1.4; bowl 68 48 1.4; heart 50 18']],
 c:['My shoes {was|were} under the bed.','bed 50 34 1.4; shoe 34 58; shoe 60 58'],p:['There [was] a duck in the garden. It is not breakfast.','duck 50 38 1.8; flower 16 54; flower 86 54'],j:['Did you write about the noodles?','They were cold. I wrote that.']},
{t:'The box',s:[["Daniel's bed [was] too short.",'bed 46 40 1.4; quilt 46 40 1.4; feet 90 32 .8'],['The nurse [asked] me about my night.','nurse 34 66 54; say 70 22; what 70 22 .8'],['We [watched] Dad from the noodle shop.','window 44 34 1.6; dad 44 54 34; panes 44 34 1.6; him 88 68 40'],['Daniel [asked] my dad for a job.','him 32 66 50; dad 72 66 54; say 50 14 .8; what 50 14 .6'],['He [had] the box the wrong way up.','him 40 68 50 hold; boxup 66 36 1.2']],
 c:['I {walk|walked} around the room all night.','feet 30 24 .8; feet 56 40 .8; feet 80 24 .8; moon 90 60 .7'],p:["I sing, too, when I count. I [didn't know] that!",'me 50 66 54 sing; note 20 24; note 80 20'],j:['What did you write about the box?','It was the wrong way up. I wrote that.']},
{t:'Six oranges',s:[["Daniel [had] an old shirt from my dad.",'shirt 50 36 2'],['He [dropped] a box on his foot.','him 40 66 52 up sad; box 56 60; bang 80 22'],["My mum [looked] at me~, but she didn't know me.",'mum 34 66 54; me 70 66 54; orange 52 54 .8'],['The oranges [were] small and very sweet.','orange 28 38 1.4; orange 50 48 1.4; orange 73 36 1.4'],['We [sat] on the bench with the Conductor.','bench 50 52 1.2; him 26 62 44 sit; me 50 62 44 sit; cond 74 62 46 sit']],
 c:['We {was|were} at the station, on the bench.','bench 50 44 1.3; orange 34 34 .8; orange 52 34 .8; orange 68 34 .8'],p:['The Conductor [said] he only had one. He had two.','cond 38 66 56; peel 72 30; peel 78 54 .8'],j:['Did you write about my foot?','Your foot has its own line.']},
{t:'Box Man',s:[['Daniel [was] at the stall before seven.','stall 38 40 1.1; clock 82 22'],['Dad [called] him Box Man.','dad 30 66 54 wave; say 62 18; box 62 16 .6; him 80 66 48'],['He [carried] two boxes in the morning.','him 40 68 50 hold; box 66 46; box 66 28'],['Then he [dropped] them next to Dad\'s feet.','box 26 54; boxo 46 58; feet 78 48 1.1; bang 78 18'],['He [was] on the bench~, and he talked to the sky.','bench 50 54 1.4; him 50 62 40 sit sad; sun 84 14 .8'],['I [helped] him up from the bench.','him 38 66 50 sad; me 64 66 50; bench 22 58 .5']],
 c:['The nurse {look|looked} at his back.','nurse 32 66 54; him 68 66 52 sad'],p:['Dad [said] nothing. He only moved his feet.','feet 34 40 1.4; box 74 44 1.2'],j:['Did you write that I was strong?','I wrote that you were early.']},
{t:'Miss',s:[['Mum [gave] Daniel an egg for breakfast.','mum 28 66 54 hold; egg 52 40 1.2; him 78 66 52'],['There [were] new kites on the string.','line 50 14; kite 24 32 .9; kitey 50 38 .9; kiteb 76 32 .9'],['I [walked] up the hill in the wind.','hill 50 44; me 40 38 32; wind 78 14 .8'],['Dad [asked] me about my father.','dad 32 66 54; say 64 20; what 64 20 .8; me 82 66 46'],['Daniel [waited] for me with my coat.','him 38 66 54; coat 70 42 1.2']],
 c:['My coat {were|was} inside out.','coat 50 38 2'],p:["Daniel [saw] it. He didn't tell me!",'him 32 66 54 laugh; me 72 66 52; coat 72 48 .7'],j:['Is my egg in there?','Your egg is on line one.']},
{t:'The step',s:[['Granny Tao [asked] me about everything.','tao 38 66 54; what 66 16; what 78 30; what 66 44'],['Dad [told] a story on the step.','step1 50 48; dad 50 48 40 sit; girl 28 58 26 sit; yi 72 40 24 sit'],['We [listened] from the dark street.','moon 84 12 .8; me 36 66 50; him 62 66 52; star 16 14'],['A girl in the story [bought] a red kite.','girl 38 66 44; kite 68 28 1.2; coin 14 24'],["Daniel's foot [found] a bucket.",'bucket 38 52 1.2; shoe 58 48 1.2; bang 82 20']],
 c:['There {is|was} a cat in the dark.','cat 50 40 1.8; moon 84 14 .7'],p:['Daniel [was] the cat.','him 36 66 54; cat 72 50 1.2'],j:['Miaow.','Go to sleep, cat.']},
{t:'Forty eggs',s:[['I [asked] Auntie Egg for a job.','egg 30 66 54; me 72 66 52; egginn 50 54'],['There [were] a_lot_of eggs_and_customers.','egginn 22 30 1.2; egginn 50 30 1.2; egginn 78 30 1.2; coin 34 56; coin 50 58; coin 66 56'],['There [was] one accident with an egg.','crack 50 38 1.8'],['My dad [was] next to me all_day.','me 36 66 52; dad 62 66 56; heart 49 10 .8'],['He [sang]~, and I sang a little, too.','dad 60 66 54 sing; me 30 66 50; note 82 20; note 12 26 .7'],['Daniel [carried] six_boxes~ and dropped two.','him 24 68 48 hold; box 48 50; box 48 33; box 76 60; box 92 58 .7']],
 c:['I {seed|saw} Big Sister. She is very tall.','me 58 68 62; girl 28 68 34'],p:['A dog [ate] the accident.','dog 46 40 1.7; egg 84 54'],j:['Why is there red crayon in your diary?','I have a helper now.']},
{t:'Mine!',s:[['I [sold] eggs all_morning.','egg 28 66 50; egginn 62 46 1.4; coin 82 26'],['Lao Yi [took] his orange, too.','yi 40 66 44; orange 66 44 1.2'],['There [were] six small holes in his hand.','hand 50 36 1.9; bite 50 44 1.2'],['The bandage [was] very big.','hand 50 36 1.9; wrap 50 40 2.1'],["Dad's story [was] about a painter.",'dad 24 66 52 sit; brush 60 40 1.4; photo 84 30 .9']],
 c:['My sister {sayed|said}, "Mine!"','yi 36 66 48; say 68 20; bang 68 19 .8'],p:["She [didn't say] sorry.",'yi 50 66 56 sad; orange 80 52'],j:['Am I very brave in there?','You have a very big bandage in there.']},
{t:'The wrong way',s:[['Dad [had] only nine oranges.','orange 24 28 .8; orange 40 28 .8; orange 56 28 .8; orange 72 28 .8; orange 32 44 .8; orange 48 44 .8; orange 64 44 .8; orange 40 60 .8; orange 56 60 .8'],['We [went] to the orange trees with two_baskets.','tree 72 34 1.4; me 26 66 46; basket 46 58 .8; basket 12 58 .7'],['I [ate] three~, and he ate four.','peel 24 26; peel 50 24; peel 76 26; farmer 62 68 34; me 34 68 34'],['Daniel [ran] the wrong way with a kite.','hill 50 46; him 60 42 34 run; kite 30 50 .7'],['Then he [fell] on the kite.','hill 50 48; kite 40 44 .9; him 56 48 28 sit sad; star 70 14; star 80 22'],['I [heard] my dad laugh.','dad 50 66 58 laugh; note 18 22; note 82 22']],
 c:['Box Man {falled|fell} four times.','him 36 66 46 sit sad; star 24 14; star 38 8; star 52 14; kite 74 48'],p:['Only two of them [were] accidents.','him 50 66 54 laugh; kite 80 50 .8'],j:['How many times did I fall?','She counted four.']},
{t:'Ten more days',s:[['I [found] our coins in my shoe.','shoe 48 44 2; coin 40 20; coin 54 14; coin 66 24'],['Auntie Egg [paid] me today.','egg 30 66 52 hold; coin 54 42; coin 60 34; me 80 66 50'],['We [gave] Granny Tao the money.','tao 70 66 54; me 28 66 50 hold; coin 48 42'],['Dad [had] a new kite on the hill.','hill 50 46; dad 36 38 32 up; kitey 64 16'],['In his story, it [rained] every day at three.','clock 24 24; rain 66 16 1.2; sea 50 56 1.2; tree 80 42 .8']],
 c:['The new kite {flyed|flew} to the moon.','moon 72 20 1.6; kitey 42 40 1.1'],p:['Daniel [forgot] the number after ten.','him 50 66 54 sad; what 78 22 1.2; coin 18 50; coin 26 60'],j:['What comes after ten?','Good night, Daniel.']},
{t:'Her lunch',s:[['Her lunch [was] on the table at home.','table 50 48 1.3; lunch 50 34 1.2'],['I [ran] to her school with it.','me 40 66 52 run; lunch 72 50; wind 14 26 .6'],['I [saw] forty small faces~, and one was mine.','kid1 20 40 24; kid3 40 40 24; girl 60 40 26 wave; kid2 80 40 24; kid2 30 66 24; kid1 50 66 24; kid3 70 66 24'],['My mum [was] alone with all the customers.','mum 50 60 44; stall 50 44 1.1; old 12 66 34; post 90 66 36'],['Daniel [carried] five school bags.','him 50 66 54; sack 28 40; sack 72 40; sack 32 60 .8; sack 70 60 .8; sack 50 46 .8'],['She [asked] him about me.','girl 28 66 38; say 54 18; what 54 18 .8; him 80 66 52']],
 c:['Big Sister {bringed|brought} me my lunch.','lunch 62 44 1.3; girl 28 66 40 up'],p:['Then Daniel [was] her horse.','him 46 68 48 run; girl 50 34 30 up'],j:["I can't feel my back.",'Good night, horse.']},
{t:'The film',s:[['The film man [bought] eggs from me.','film 72 66 54; egginn 48 50; me 24 66 50'],['Daniel [came] home in his socks.','door 80 40 1.2; sock 32 44 1.3; sock 54 44 1.3'],['There [was] a film on a bed sheet.','screen 50 36 1.2; moon 92 10 .6; dog 50 34 .8'],['The dog in the film [found] his home.','screen 50 36 1.2; house 60 36 .8; dog 38 40 .7'],['I [looked] at my dad all_night.','dad 60 66 54; girl 74 50 26 sleep; me 22 68 44']],
 c:['I {see|saw} the film with my eyes closed.','girl 50 66 54 sleep; zzz 78 22'],p:['The film man [slept] on the film.','bed 46 42 1.4; film 38 50 26 sleep; zzz 76 20'],j:['Did you see my shoes?','They had two very good chairs.']},
{t:'The basket',s:[["Mum's basket [was] very heavy.",'basket 50 40 2'],['I [walked] to the clinic with her.','mum 36 66 54; me 66 66 52; basket 84 58 .7'],['The nurse [listened] to the baby.','nurse 32 66 52; mum 68 66 54; heart 52 26'],['Dad [paid] Daniel with one orange.','dad 30 66 54 hold; orange 54 42; him 78 66 52'],['Daniel [ate] his money.','him 50 66 54 laugh; peel 22 44; peel 80 40']],
 c:['I sang to the baby. She {heared|heard} me!','girl 36 66 42 sing; baby 74 46; note 56 16'],p:["Dad asked a question, and Daniel [ran].",'him 34 66 50 run; dad 80 66 50; what 80 8 .7'],j:['My first pay was delicious.','I wrote that.']},
{t:'The little box',s:[['There [was] a_little_box_of coins under the table.','table 50 28 1.3; tin 50 54 1.2; coin 74 56; coin 28 56'],['Dad [put] a finger on his mouth.','dad 50 66 60; dots 80 20'],['Daniel [ran] on the hill again.','hill 50 46; him 48 42 36 run; kite 20 48 .7'],['The king in the story [slept] for three years.','bed 48 42 1.4; crown 26 26; quilt 48 42 1.4; zzz 78 16'],['Daniel [came] late~, and I told him the story.','moon 86 12 .7; him 70 66 52; me 34 66 50; say 48 12 .8']],
 c:['I {eated|ate} my rice, like the king.','rice 38 44 1.5; girl 76 66 42; crown 76 18 .8'],p:['Dad [said] good night to the cat.','dad 30 66 54 wave; cat 74 50 1.2; moon 60 12 .7'],j:['What did the king say again?','Eat your rice.']},
{t:'The ring',s:[['An old man [came] with a big bag.','pedlar 40 66 54; bag 70 48 1.5'],['Daniel [knew] his face.','him 28 66 52; pedlar 74 66 54; bang 50 20'],['Dad [gave] Mum a small green ring.','dad 28 66 54 hold; ring 52 32 1.1; shine 52 28; mum 76 66 52'],['Then he [had] no money for noodles.','dad 34 66 54 sad; empty 70 48 1.4'],['Daniel [bought] my dad dinner.','him 28 66 52; bowl 52 48 1.2; dad 78 66 54 laugh'],['We [had] one_bowl_and_four chopsticks.','bowl 50 46 1.8; chop 34 26; chop 64 26']],
 c:['Mum {getted|got} a ring. I want one, too.','ring 66 34 1.8; shine 66 28 1.4; girl 28 66 42'],p:['Dad [sang] all the way home.','dad 40 66 54 sing; note 66 18; note 82 32; note 14 24'],j:['Did he really forget the price?','Mum counts. She knows the price.']},
{t:'The big moon',s:[['Daniel [cleaned] the floor before breakfast.','him 38 66 52; broom 66 44 1.2'],['Everybody [wanted] oranges for tonight.','orange 50 40 1.4; mum 16 66 44 up; old2 80 66 46; kid2 34 68 28 up'],["We [sat] at my dad's table.",'table 50 46 1.4; dad 24 62 40 sit; me 50 62 38 sit; him 76 62 40 sit; moon 88 10 .7'],['Mum [gave] me the fish with no bones.','plate 54 46 1.7; fish 54 44 1.4; mum 16 66 46'],['Daniel [ate] three_bowls of rice.','rice 24 46; rice 50 46; rice 76 46'],["They [didn't know]~, and I said nothing.",'moon 50 18 1.4; dad 26 66 44; me 50 66 42; mum 74 66 42']],
 c:['I {drinked|drank} the moon. It was in my cup.','cup 50 42 1.8; moon 48 30 .8; girl 88 68 30'],p:['Number three [was] an accident.','rice 34 48 1.4; him 72 66 52 sad'],j:["I can't sleep. I'm full of rice.",'You said yes three times.']},
{t:'Ten boxes',s:[['I [worked] at two_stalls all_day.','stall 28 40 .8; stall 74 40 .8; me 51 66 40 run'],['There [were] ten boxes on one bike.','bike 50 50 1.2; box 34 34 .8; box 54 34 .8; box 44 20 .8; box 64 20 .8; box 54 6 .7'],['Dad [told] Daniel about all his kites.','dad 24 66 50; kite 48 18 .7; kiteb 66 18 .7; kitey 84 18 .7; him 74 68 46 sad'],['Daniel [said], "Really?" forty_times.','him 36 66 52; say 70 20 1.1; what 70 20'],['I [sat] on the oranges.','bike 50 54 1.1; boxo 40 34 1.1; me 42 30 28 sit'],['Granny Tao [made] hot water for my feet.','tub 44 48 1.5; feet 44 36 .8; steam 76 22 1.2; tao 84 68 40']],
 c:['Dad {maked|made} the bike sing. Ding!','bell 40 34 1.7; note 72 18; note 84 42'],p:["Dad's second kite [was] blue.",'kiteb 50 32 1.6; heart 80 54 .8'],j:['Really?','You can stop now, Daniel.']},
{t:'The knee',s:[['The kite [was] fine~, but she was not.','kite 30 36 1.4; girl 70 66 44 sit sad'],['I [carried] her down the hill.','hill 50 46; me 50 50 46; girl 60 36 28'],['I [told] the nurse everything.','me 30 66 52; nurse 76 66 52; say 52 14 .9; dots 52 14 .9'],['She [held] my finger all the time.','hand 38 40 1.6; hand 70 46 .9 flip'],['Daniel [ran] all the way from the market.','him 42 66 52 run; stall 86 40 .5; wind 14 24 .6'],["He still [had] somebody's cabbage.",'him 34 66 52 hold; cabbage 62 42 1.4']],
 c:['I {haved|had} blood. Real blood!','kneeup 48 42 1.4; drops 42 32 1.3; drops 48 42 .9'],p:['My knee [hurt], too.','kneeme 48 42 1.5; scar 41 34 1.2'],j:['Is your knee okay?',"Yes. It's very old now."]},
{t:'Thank you',s:[['My dad [came] to the inn this morning.','door 76 38 1.4; dad 36 66 56'],['He [brought] me a bag of oranges.','dad 26 66 54 hold; bag 58 46 1.4; orange 54 30 .7; orange 64 30 .7'],['He [called] me Miss again.','dad 30 66 54; say 62 20; me 84 66 50 sad'],['She [showed] Daniel her bandage all_day.','girl 32 66 42 wave; kneeup 72 48 .9; plasterk 71 43 .9'],["The sea [was] in Dad's story.",'sea 50 50 1.4; ship 56 26 1.3'],['I [opened] an orange, the way he does.','peel 40 34 1.6; orange 76 46 1.2']],
 c:['My knee {hurted|hurt} when I saw the sweets.','sweet 30 22 1.2; sweet 70 20 1.2; girl 50 68 42 sad'],p:["Daniel's orange [looked] very sad.",'half 34 42 1.2; peel 66 26 .7; peel 74 48 .6; peel 54 58 .5'],j:['I can hear you eating oranges.',"It's only one more."]},
{t:'Four seconds',s:[['I [paid] Granny Tao for ten more_days.','tao 70 66 54; coin 34 30; coin 44 40; coin 30 48'],['Everybody [asked] about her knee.','old 18 66 46; post 40 66 48; kid2 60 66 32; what 28 10; what 50 12; girl 84 66 40'],['She [got] a clean bandage.','kneeup 48 42 1.5; plasterk 47 35 1.5'],["Daniel's kite [was] in the sky for four_seconds.",'hill 50 50; him 34 42 34 up; kite 66 18'],['He [fell] on the grass~, but he was happy.','hill 50 50; him 50 48 34 sit laugh; star 26 16; star 74 16'],['Dad [said], "Very good, Box Man!"','dad 32 66 54 up; him 74 66 52 laugh']],
 c:['I {gived|gave} the old bandage to a dog.','dog 48 40 1.6; wrap 42 32 .9'],p:['Daniel [was] happy for four hours.','him 50 66 56 up laugh; clock 84 20'],j:['Did you write "four seconds"?','In very big letters.']},
{t:'My plan',s:[["Daniel [didn't sleep] last_night.",'bed 48 42 1.4; quilt 48 42 1.4; him 26 40 30; moon 86 12 .8'],['There [were] forty-one holes over my bed.','bed 50 52 1.2; net 50 42 1.3'],['I [looked] at my dad all_morning.','me 28 66 52; dad 74 66 54; stall 74 30 .8'],['Daniel [listened] to me for a_long_time.','me 28 66 50; say 50 14; dots 50 14; him 74 66 52; bowl 50 56 .7'],["He [didn't eat] his noodles.",'bowl 50 44 1.9; him 88 68 34']],
 c:["Big Sister didn't {heard|hear} me. I said hello five times.",'girl 28 66 40 wave; say 50 18; me 80 66 54 sad'],p:['Then we [ate], very, very fast.','bowl 32 44 1.4; bowl 68 44 1.4; wind 50 14; chop 50 34 .7'],j:["You're writing a lot tonight.","I'm only thinking."]},
{t:'The string',s:[['There [was] a_lot_of wind on the hill.','hill 50 46; pine 64 26 .9; wind 30 16'],['He [sold] eleven kites today.','kite 18 30 .7; kiteb 36 26 .7; kitey 54 30 .7; kite 72 26 .7; dad 86 68 40'],['I [wanted] to say one_word.','me 38 66 54; say 70 20; dots 70 20'],['The kite [was] very strong.','kite 74 18 1.2; string 46 44 1.6; me 18 66 48 hold'],['Daniel [took] my cold hand.','hand 38 40 1.5; hand 66 42 1.4 flip'],['We [walked] home~ and said nothing.','moon 84 12 .7; me 40 66 48; him 60 66 50']],
 c:['I {eated|ate} all my rice. Dad told everybody!','empty 66 48 1.5; girl 30 66 44 up'],p:['Daniel had an orange for me. Then he [ate] it.','him 34 66 52; peel 72 40 1.2'],j:['Is your hand warm now?','Yes.'],q:1},
{t:'',him:1,s:[['I {get|got} soup for her.','bowl 56 42 1.7; steam 56 18; him 18 66 48'],['She {sleeped|slept} all morning.','bed 50 42 1.5; quilt 50 42 1.5; me 28 44 34 sleep; zzz 78 16'],['I {sitted|sat} by the window.','window 66 32 1.2; hillin 66 32 1.2; panes 66 32 1.2; him 28 66 46 sit'],['The soup {were|was} very hot.','bowl 50 46 1.8; steam 42 18; steam 60 18'],["I didn't {went|go} to the stall.",'stall 40 40; box 40 58 .8; what 84 26'],['I {maked|made} the bed. It looks bad.','bed 50 38 1.5; quilt 56 46 1.2; shoe 24 22 .8']],
 p:['Today she {is|was} sad.','me 50 66 54 sad'],end:'Today she was sad. I was here.',pic:'me 36 64 50 sad sit; him 62 64 54 sit; bench 50 62 .9; heart 49 8 .6'},
{t:'It flew!',s:[['Daniel [forgot] his lunch.','lunch 50 40 1.8; him 88 68 32 run'],['I [took] it up the hill.','hill 50 46; me 40 42 34; lunch 58 40 .6'],['His kite [flew] over the pine_tree.','hill 50 50; pine 34 30; kite 66 16 1.1'],["I [saw] them~, but I didn't hear them.",'hill 50 48; dad 60 40 28; him 74 42 27; me 12 68 34'],["Dad's story [had] a new end.",'soldier 66 66 52 laugh; kite 38 30; girl 18 66 34']],
 c:['I {telled|told} Dad, "That\'s not the end!"','girl 30 66 42 up; dad 74 66 52; bang 52 18'],p:['There [was] string around one tree.','pine 50 34 1.8; knot 50 44 1.2'],j:['Did you write about the oranges?','One hour of oranges. Yes.']},
{t:'The orange',s:[['Daniel [told] me about his kite six_times.','him 30 66 52 up laugh; kite 60 16 .7; kite 76 26 .7; me 86 68 42 sleep'],['Granny Tao [gave] me an old brush.','tao 28 66 52 hold; brush 60 36 1.4'],["There [was] paint in Daniel's ear.",'ear 50 38 2.2'],['She [painted] an orange in my hand, too.','hand 50 38 1.9; orange 51 44 1'],['The kite in the story [knew] the way home.','kiteo 34 26 1.1; house 76 46 1.2']],
 c:["I {paint|painted} Box Man's hand. He is an orange now.",'hand 40 38 1.7; orange 41 46; girl 82 68 36'],p:["I [didn't wash] my hand.",'hand 50 38 1.9; orange 51 44; shine 51 22'],j:["There's still paint in my ear.","Leave it. It's pretty."]},
{t:'The photo',s:[['Everybody [washed] their faces.','tub 50 54 1.2; mum 18 66 46; dad 82 66 50; girl 50 40 30'],['I [found] my coins under the bed.','bed 50 34 1.4; coin 38 58; coin 52 60; coin 66 57'],['The camera [had] three legs.','cam 50 36 1.7'],["She [didn't stand] still.",'girl 50 66 46 run; wind 18 28 .7'],['We [had] no money for dinner.','empty 34 46 1.4; empty 68 46 1.4']],
 c:['I {were|was} very still. The camera moved!','cam 66 38 1.3; girl 26 66 42; bang 48 14'],p:['Then Dad [took] her in his arms. That is my photo.','dad 50 68 58 laugh; girl 62 46 30 laugh; heart 28 18'],j:["I'm hungry, Somebody.",'Me too. Go to sleep.']},
{t:'Zero',s:[['Daniel [carried] his last box.','him 38 68 52 hold; box 66 44 1.3; shine 66 38'],["He [didn't drop] it.",'box 50 50 1.6; shine 50 40 1.4; heart 82 22'],['Dad [looked] for his hat.','dad 46 66 54; hat 46 13 1; what 80 22'],['I [said] goodbye to the nurse.','nurse 70 66 54 wave; me 30 66 52 wave'],['Mum [gave] me orange_peel for the train.','mum 26 66 52 hold; bag 56 48; peel 56 26 .8; train 88 54 .7']],
 c:['I {writed|wrote} this. It is a very long word.','pencil 62 36 2; girl 24 66 40'],p:["Dad [didn't see] the box, but Mum did.",'mum 34 66 54; box 66 48 1.2; coin 86 24'],j:['Did you write about my turn?','Yes. And about the zero.']},
{t:'Two cats',s:[['I [went] to the stall~, but I had no job there.','stall 58 42; me 16 66 46; egginn 58 50'],["Dad's story [was] about a hotel in the snow.",'hotel 50 38 1.2; snow 50 32 1.2'],['She [slept] before the end.','girl 44 66 48 sit sleep; zzz 70 20'],['Dad [said] good night to two_cats.','dad 22 66 52 wave; cat 58 52; cat 82 52; moon 74 12 .8'],['He [left] the lamp on for us.','lamp 50 38 1.7; glow 50 34 1.6']],
 c:['I {knowed|knew} the end. Then I slept.','girl 40 66 46 sleep; zzz 66 22; hotel 86 44 .7'],p:['Daniel [was] a very bad cat.','him 34 66 54 sad; cat 74 48 1.4'],j:['When did he know?','When you said miaow.']},
{t:'One basket',s:[['Mum [cooked] for twelve_people.','pot 50 46 1.6; steam 38 16; steam 60 16'],['The basket [had] everything in it.','basket 50 44 1.9; orange 42 34 .7; egg 54 34 .8; bowl 62 36 .6'],['Dad [gave] me half_an_orange.','dad 26 66 54 hold; half 54 38 1.2; me 82 66 50'],['We [sat] on the big stone.','stone 50 58 1.4; dad 38 54 40 sit; me 62 54 38 sit; pine 90 40'],['We [ate]~, and nobody was sad.','basket 50 52; mum 20 66 42 laugh; dad 78 66 44 laugh; girl 36 68 26 laugh; yi 62 68 24 laugh']],
 c:['I {runned|ran} up the hill first. I won!','hill 50 48; girl 52 40 34 run laugh; wind 22 20 .7'],p:["Daniel's kite [was] still in the sky at night.",'moon 74 18 1.4; kite 42 24; him 20 68 42 up; star 60 44; star 90 40'],j:["I can't lift my arms.",'Good night. You flew it all night.']},
{t:'The train',s:[['I [gave] the key to Granny Tao.','key 52 40 1.6; tao 20 66 48; me 86 66 46'],['I [said] goodbye to Auntie Egg.','egg 30 66 52 wave; me 74 66 50 wave; egginn 52 54 .8'],['My family [came] to the train.','train 50 22 1.1; dad 28 68 42; mum 48 68 40; girl 66 68 28; yi 80 68 25'],["Dad [took] Daniel's hand in two_hands.",'dad 34 66 54 hold; him 66 66 54 hold flip'],['She [ran] next to the train.','train 40 26 1.1; rail 50 38; girl 66 66 40 run']],
 c:['I {goed|went} to the train to say bye bye.','girl 36 66 46 wave; train 74 34 .7'],p:['Daniel [was] never late. Not one day.','him 34 66 54; clock 74 28 1.3'],j:['Is your diary full now?','Yes. Every day is in it.']}];
/* a verb she missed comes back in a line that is true on any night */
const AGAIN={was:['My tea [was] cold again.','cup 50 38 1.8'],were:['My hands [were] cold.','hand 34 38 1.4; hand 68 38 1.4 flip'],had:['I [had] a cup of tea in bed.','cup 50 38 1.8; steam 48 12'],went:['We [went] up the stairs at nine.','step1 50 42; clock 82 18 .8'],saw:['I [saw] a star from my bed.','window 50 35 1.5; panes 50 35 1.5; star 60 24 1.6'],came:['The moon [came] over the hill.','hill 50 50; moon 62 20 1.4'],ate:['I [ate] one more orange.','peel 34 34 1.2; orange 68 40 1.3'],
 made:['Daniel [made] tea for us.','him 28 66 52 hold; cup 56 44; cup 80 44'],said:['Daniel [said] good night.','him 34 66 52; say 68 22; dots 68 22'],gave:['Daniel [gave] me his coat.','him 28 66 52; coat 68 38 1.4'],took:['I [took] my shoes off.','shoe 34 44 1.5; shoe 70 44 1.5'],found:['I [found] my pen under the bed.','bed 50 34 1.4; pencil 52 60'],told:['I [told] Daniel everything.','me 30 66 52; him 74 66 52; say 52 14 .9'],
 forgot:['I [forgot] to close the window.','window 50 35 1.5; panes 50 35 1.5; wind 78 50 .7'],fell:['My pen [fell] on the floor.','pencil 50 40 1.6; bang 80 20'],flew:['A bird [flew] past my window.','window 50 35 1.5; panes 50 35 1.5; star 58 24'],ran:['A cat [ran] over the roof.','house 50 44 1.6; cat 54 14 .8'],heard:['I [heard] the wind all night.','wind 50 34 1.6; moon 84 12 .7'],knew:['Daniel [knew] I was tired.','him 32 66 52; me 70 66 50 sleep'],
 thought:['I [thought] about home.','me 34 66 52; house 72 30'],brought:['Daniel [brought] me some tea.','him 34 66 52 hold; cup 62 42'],sang:['Somebody [sang] in the street.','note 30 30; note 52 20; note 74 34'],sat:['I [sat] next to the window.','window 66 32 1.2; panes 66 32 1.2; me 28 66 48 sit'],held:['Daniel [held] the lamp for me.','him 34 66 52 hold; lamp 64 34; glow 64 30'],slept:['Daniel [slept] before me.','bed 48 42 1.4; quilt 48 42 1.4; zzz 78 16'],wrote:['I [wrote] one more line.','pencil 50 36 2'],
 got:['I [got] cold, and I closed the window.','window 50 35 1.5; panes 50 35 1.5'],asked:['Daniel [asked] for more tea.','him 32 66 52; cup 66 44 1.2'],looked:['I [looked] at the photo again.','photo 50 36 1.8'],waited:['Daniel [waited] for me with a lamp.','him 34 66 52; lamp 64 36'],dropped:['I [dropped] my pen.','pencil 50 44 1.6; bang 78 20'],carried:['Daniel [carried] my bag up the stairs.','step1 50 46; bag 30 26; him 56 44 34'],walked:['I [walked] to the window and back.','feet 28 40; feet 56 28; feet 82 40'],listened:['We [listened] to the wind.','wind 50 34 1.6'],opened:['I [opened] the window.','window 50 35 1.5; panes 50 35 1.5; wind 80 50 .6']};
/* what Daniel says from his bed at the start; on his own day he asks for help */
const OPEN=["I can hear your pen.","Are you writing? I'm not asleep.",'Is it a long page tonight?',"Don't write about my hair.",'Do you want more light?','Write something nice about me.','Two minutes, and then you sleep. Okay, ten.'];
const HISDAY=[[HIM,"Don't get up. I have the pen today."],[HIM,'I write on this paper first. Is it right?']],HISEND=[[HIM,'Good. Now I can write it in your diary.']];

/* ---------------- which page tonight ---------------- */
let nth=-1;
const kept=()=>{try{const q=ET.S().games.mydiary;return q||{};}catch(e){return {};}};
function tonight(ctx,o){
 for(const x of [o&&o.page,ctx&&ctx.page])if(x!=null&&DAYS[x])return +x;
 if(window.PRACTICE){if(nth<0)nth=(kept().n|0)%DAYS.length;const p=nth;nth=(nth+1)%DAYS.length;return p;}
 let day=ctx&&+ctx.day||0,mon=9;try{const E=window.ET,s=E&&E.S&&E.S();if(!day&&s)day=s.day|0;if(window.Levels&&Levels.live)mon=Levels.live()|0;else if(s&&s.month)mon=s.month|0;}catch(e){}
 const done=kept().p||[],all=DAYS.map((p,i)=>i).filter(i=>i!==23);if(mon!==9)return pick(all);
 day=clamp(day||1,1,31);if(day===23)return 23;const y=day===24?22:day-1;if(done.indexOf(y)<0)return y;
 const old=all.filter(i=>i<=y),left=old.filter(i=>done.indexOf(i)<0);return pick(left.length?left:old);}

const z0=15,LH=20,BX=14,BW=546,BH=238,TX=BX+223,TW=BW-223-12,PAGE='#fdf4dc';
const NAME={bf:'Daniel',nar:'Chloe'},TAB={bf:'#5a5c3a',nar:'#8a5a86'};
MiniGames.titles.mydiary='The Diary';
MiniGames.register('mydiary',function(){
 const g={rulebook:true,controls:'tap',outro:true,view:{minH:288},voice:HER,capX:372,clock:[0,20,36,60],cfg:{warm:1,rush:4},minWords:1,maxWords:20,title:'THE DIARY',
  card:{face:H+'face-kh-tao.png',host:'Granny Tao',goal:'Write about the day. It is over now, so the words must change.'},pages:DAYS,again:AGAIN};
 g.makeWords=function(list,ctx,opts){this.level=clamp((opts&&opts.level)|0||1,1,3);this.id=tonight(ctx,opts);this.fresh=true;const p=DAYS[this.id];
  return [...new Set(p.s.concat([p.c,p.p].filter(Boolean)).map(l=>K.form(K.read(l[0]).v).id))].map(K.entry);};
 g.init=function(rt){
  this.rt=rt;this.fin=new S.Finger({rt:this.rt,onDown:(x,y)=>{const q=this.targets().find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);if(q)this.pick(q.id);return !!q;}});if(!this.fresh&&window.PRACTICE)this.id=tonight();this.fresh=false;const p=this.pg=DAYS[this.id];this.him=!!p.him;
  /* the evening's lines: four of the day (a different four another time), her helper's line in the middle, the P.S. at the end */
  const lines=shuffle(p.s.map((l,i)=>[l,i])),seen={},few=[];for(const q of lines)if(few.length<(this.him?4:4)&&!seen[K.read(q[0][0]).v]){seen[K.read(q[0][0]).v]=1;few.push(q);}
  for(const q of lines)if(few.length<4&&few.indexOf(q)<0)few.push(q);few.sort((a,b)=>a[1]-b[1]);
  const list=few.map((q,i)=>({kind:this.him?'fix':'line',l:q[0],phase:i?'rush':'warm'}));if(rt.watch&&rt.round===1){list[0].demo=true;list[0].phase='show';list[1].phase='warm';}
  if(p.c)list.splice(3,0,{kind:'fix',l:p.c,phase:'rush'});list.push({kind:this.him?'fix':'ps',l:p.p,phase:'finale',ps:1});
  rt.dir.q=list.map(t=>{const q=K.read(t.l[0]);return Object.assign(t,{q,v:q.v,word:K.entry(K.form(q.v).id)});});rt.dir.finale=true;
  this.items=[];this.it=null;this.ph='open';this.script=null;this.talk=null;this.tiles=[];this.kb=null;this.pair=null;this.blots=[];this.used={};this.left=1;this.gust=0;this.pan=0;this.w=0;this.act=0;this.turnT=0;this.bad=0;this.glow=0;this.pen={x:TX+TW,y:200};this.wax=1;this.wrote=0;this.big=null;this.nap=1;this.toastT=0;
  S.preload([W+'bg-kh-room.png']);try{document.fonts.load('italic 400 15px Andika');document.fonts.load('400 15px Andika');}catch(e){}
  this.onView(rt.vw);if(rt.state==='play')this.start();};
 g.begin=function(){if(!this.script&&this.ph==='open')this.start();};
 g.start=function(){this.lines(this.him?HISDAY:[[HIM,pick(OPEN)]],()=>this.next());};
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot);this.dy=Math.round(Math.max(v.top+44,v.H*0.23));this.by=Math.round(Math.max(v.top+43,Math.min(this.dy+8,fl-BH-70)));this.rb={x:8,y:fl-47,w:624,h:43};this.sc=null;this.tools();};

 /* ---------- what is said; a tap goes on ---------- */
 g.lines=function(list,done){this.script={list:list.slice(),done};this.line();};
 g.line=function(){const q=this.script;if(!q)return;const l=q.list.shift();if(!l){this.script=null;this.talk=null;q.done();return;}
  this.talk={who:l[0],s:l[1],t:0,len:1+l[1].length*0.052};S.speak(this.rt,[[l[0],l[1]]]);};

 /* ---------- a line ---------- */
 g.rowsUsed=function(){return this.items.reduce((a,i)=>Math.max(a,i.top+i.h),32);};
 g.next=function(){
  const rt=this.rt,d=rt.dir;if(rt.ending)return;let t=d.q[0];
  while(t&&t.phase==='again'&&!t.kind){/* a verb she missed: a new line with the same verb, once */const v=this.missV&&this.missV[t.word.id],a=v&&AGAIN[v];if(a&&!this.him&&!this.used[v]&&this.rowsUsed()<172){this.used[v]=1;const q=K.read(a[0]);Object.assign(t,{kind:'again',l:a,q,v:q.v});break;}d.q.shift();t=d.q[0];}
  if(!t){this.finish();return;}
  const it=this.it={kind:t.kind,q:t.q,pic:t.l[1],st:t.kind==='fix'?(this.him?'him':this.id>5?'girl':'her'):'her',ps:t.ps&&!this.him,n:0,k:0,g:0,wet:1,demo:t.demo,got:'',put:[],tired:t.kind==='fix'&&!this.him&&this.id<=5};
  const c=rt.c,used=this.rowsUsed();c.save();const fix=t.kind==='fix';it.top=fix?(this.him?used+(this.items.length?4:6):used):32+Math.ceil((used-32)/LH)*LH;this.setOut(it);c.restore();this.items.push(it);this.ph='lead';this.bad=0;this.w=0.15;this.pair=null;this.tools();};
 /* words set in lines on the page. pieces: [{s, t: ink, gap, pencil, put, caret}] */
 g.flow=function(ps,st){const c=this.rt.c,o=[],sp=K.handW(c,' ',z0,st);let x=0,row=0,ci=0;for(const p of ps){if(p.t==='gap'||p.t==='blank'){if(x+p.w>TW&&x>0){x=0;row++;}o.push(Object.assign({},p,{x,row,ci}));x+=p.w+sp;continue;}
   p.s.split(' ').forEach((s,i)=>{if(!s){return;}const w=K.handW(c,s,z0,st);if(x+w>TW&&x>0){x=0;row++;}o.push({s,t:p.t,ref:p.ref,x,row,w,ci,i});x+=w+sp;ci+=s.length+1;});}o.rows=row+1;return o;};
 g.setOut=function(it){
  const q=it.q,lv=this.level,ink=s=>({s,t:'ink'}),pen=s=>({s,t:'pencil'}),PS=it.ps?'P.S. ':'';let ps;
  if(it.kind==='fix'){ps=[ink(q.wrong)];const w=it.words=this.flow(ps,it.st),head=(q.pre+q.a).trim().split(' ').filter(Boolean).length;it.at=head;it.h=32+(w.rows-1)*LH;return;}
  if(it.done){it.words=this.flow([ink(PS+(it.said||q.full))],'her');it.h=it.words.rows*LH;return;}
  const post=q.post.replace(/^([.,!?])/,'$1'),gw=Math.max(54,K.handW(this.rt.c,q.v,z0,'her')+10);
  if(lv===1){const b=(un(q.b)+q.post);ps=[ink(PS+(q.pre+un(q.a)).trim()),{t:'gap',w:gw},pen(b.trim())];}
  else if(lv===2){ps=[ink((PS+q.pre).trim())].concat(it.put.map(t=>({s:t.s,t:'put',ref:t})));const left=(it.need||[]).length-it.put.length;for(let i=0;i<Math.max(0,left);i++)ps.push({t:'blank',w:it.need?22:0});if(post.trim())ps.push(pen(post.trim()));}
  else ps=[ink((PS+q.pre).trim()),{s:it.got.trim(),t:'put'},{t:'blank',w:it.got?6:90,caret:1}].concat(post.trim()?[pen(post.trim())]:[]);
  it.words=this.flow(ps.filter(p=>p.t!=='ink'&&p.t!=='put'||p.s),'her');it.h=it.words.rows*LH;};
 g.ask=function(){
  const rt=this.rt,t=rt.nextTurn();if(!t)return;const it=this.it;this.act=0;if(it.kind==='fix'){this.ph='spot';S.moreTime(t,this.level===1?1.3:this.level===2?0.9:0.8);}
  else{this.ph='ask';this.tools();}};
 /* the slips of paper, the tiles or the letter keys for this line */
 g.tools=function(){
  const it=this.it,rt=this.rt,fl=this.fl;this.toolY=fl;if(!it||!rt)return;const c=rt.c;
  if(this.ph==='lead'||this.ph==='spot'){this.toolY=fl-(it.kind==='fix'?(this.level===3?122:46):this.level===3?122:this.level===2?80:46);return;}if(this.ph!=='ask')return;
  const q=it.q,f=K.form(q.v),lv=this.level;c.save();
  if(it.tooled!==it.kind){it.tooled=it.kind;it.got='';it.put=[];this.kb=null;this.tiles=[];
   if(lv===3){const ch=K.chunks(q);this.notes=it.kind==='fix'?[]:shuffle(ch.a.concat(ch.b)).map((s,i)=>({id:'n'+i,s,a:0}));if(it.kind!=='fix')this.notes.splice(Math.floor(Math.random()*(this.notes.length+1)),0,{id:'verb',s:(f.no?'not ':'')+f.base,verb:1,a:0});else this.notes=[{id:'verb',s:f.base,verb:1,a:0}];}
   else if(lv===1||it.kind==='fix'){const near=f.near.filter(n=>n!==q.bad);let o=[q.v].concat(it.kind==='fix'&&/didn't /.test(q.pre+q.a)?K.form("didn't "+q.v).near.map(s=>s.split(' ').pop()).filter((s,i,a)=>s!==q.v&&s!==q.bad&&a.indexOf(s)===i).concat(q.v+'s'):near);o=o.filter((s,i,a)=>a.indexOf(s)===i).slice(0,it.kind==='fix'?3:4);this.tiles=shuffle(o).map((s,i)=>({id:'s'+i,s,ok:s===q.v}));}
   else{const ch=K.chunks(q);it.need=ch.all.map(s=>s);const odd=f.no?K.form(q.v).near[0].split(' ')[1]:f.near[0];this.tiles=shuffle(ch.all.map(s=>({s})).concat([{s:odd,odd:1}])).map((o,i)=>Object.assign(o,{id:'c'+i}));}}
  if(lv===3){this.kb=K.keys(9,fl-2,556).map((k,i)=>Object.assign(this.kb&&this.kb[i]||{},k));let x=60;const y=this.kb[0].y-28;for(const n of this.notes){n.z=14;n.w=Math.max(30,textW(c,n.s,14)+16);n.h=25;n.x=x;n.y=y;x+=n.w+6;}this.toolY=y-6;}
  else{K.place(c,this.tiles,16,558,fl-7,lv===2&&it.kind!=='fix'?16:17,32);this.toolY=Math.min(...this.tiles.map(t=>t.y))-6;}
  this.setOut(it);c.restore();};
 g.gapAt=function(){const it=this.it,w=it&&it.words;if(!w||!w.length)return {x:TX,y:this.by+40,w:40};const q=it.kind==='fix'?w[Math.min(it.at,w.length-1)]:w.find(p=>p.t==='gap'||p.caret||p.t==='blank')||w[w.length-1];return {x:TX+q.x,y:this.rowY(it,q.row),w:q.w};};
 g.rowY=function(it,row){return this.by-this.pan+it.top+(it.kind==='fix'?23:10)+row*LH;};
 /* ---------- right ---------- */
 g.good=function(){
  const rt=this.rt,it=this.it,t=rt.turn,q=it.q,gp=this.gapAt();rt.fxRight(TX+TW+2,gp.y+18);/* in the margin, off the words */if(t.demo)rt.combo=0;rt.endTurn(t);this.pair=null;this.glow=0;
  if(it.kind==='fix')it.n2=0;else{const typed=it.got.trim().replace(/[.,!?]$/,'');it.said=it.free?(q.pre+typed.charAt(0).toUpperCase().concat(typed.slice(1))+(/^[.,!?]/.test(q.post)?'':/[!?]$/.exec(q.mine)||'.')+q.post):q.full;it.n=(it.ps?5:0)+q.pre.length+(this.level===1?un(q.a).length:this.level===2?q.mine.length-1:typed.length);}
  it.done=1;it.wet=1;this.setOut(it);this.tiles=this.tiles.filter(x=>x.ok&&this.level===1);this.tiles.forEach(x=>{x.fly=0.01;});this.kb=null;this.ph='ink';this.w=0;this.wrote=0;
  const full=it.kind==='fix'?(q.pre+un(q.a)+q.v+un(q.b)+q.post):it.said;S.speak(rt,[[it.st==='girl'?'khgirl':it.st==='him'?HIM:HER,full]]);};
 g.miss=function(v,x,y){const rt=this.rt,t=rt.turn;this.bad++;rt.fxWrong(x,y);this.missV=this.missV||{};if(!t.demo)this.missV[t.word.id]=this.it.q.v;rt.markMiss(t);this.gust=1;const f=K.form(v||this.it.q.v);this.pair={a:f.pair[0],b:f.pair[1],t:3};
  const gp=this.gapAt();this.blots.push({it:this.it,dx:Math.min(TW-6,gp.x-TX+gp.w/2+(Math.random()*40-20)),dy:gp.y-(this.by-this.pan)+(Math.random()*8-2),r:3.5+Math.random()*3,s:Math.random()*9,a:0});};
 g.finish=function(){
  this.it=null;this.tiles=[];this.kb=null;this.toolY=this.fl;
  if(this.him){this.ph='close';this.lines(HISEND,()=>{this.ph='his';this.w=0;this.big={n:0,k:0};});return;}
  this.ph='full';this.w=1.5;Sound.tone(523,0.2,'triangle',0.05);Sound.tone(784,0.3,'triangle',0.05,null,0.12);};
 g.over=function(){try{const q=ET.S().games.mydiary;if(q){q.p=q.p||[];if(q.p.indexOf(this.id)<0)q.p.push(this.id);}}catch(e){}this.ph='end';this.rt.endRound();};

 /* ---------- her finger ---------- */
 g.live=function(){const t=this.rt.turn;return (this.ph==='ask'||this.ph==='spot')&&!!t&&!t.done&&!this.rt.ending;};
 g.boxes=function(){const it=this.it;return it.words.map((w,i)=>({id:'w'+i,x:TX+w.x-Math.max(3,(26-w.w)/2),y:this.rowY(it,w.row)-14,w:Math.max(26,w.w+6),h:27}));};
 g.targets=function(){if(!this.live())return [];const box=t=>({id:t.id,x:t.x,y:t.y,w:t.w,h:t.h}),it=this.it;if(this.ph==='spot')return this.boxes();
  if(this.kb)return this.kb.map(box).concat(this.notes.filter(n=>n.on).map(box));const o=this.tiles.filter(t=>!t.used&&t.gone==null&&!t.fly).map(box);
  if(it.kind!=='fix'&&this.level===2)it.words.forEach(w=>{if(w.t==='put'&&w.i===0)o.push({id:w.ref.id,x:TX+w.x-3,y:this.rowY(it,w.row)-13,w:Math.max(26,w.w+6),h:26});});return o;};
 g.pick=function(id){
  if(!this.live())return;const rt=this.rt,it=this.it,q=it.q;
  if(this.ph==='spot'){const i=+id.slice(1),w=it.words[i];if(!w)return;if(i===it.at){it.struck=0.01;Sound.pick();this.ph='ask';this.tools();if(rt.turn.clock)rt.turn.clock.t=Math.min(rt.turn.clock.max,rt.turn.clock.t+4);}
   else{this.bad++;rt.fxWrong(TX+w.x+w.w/2,this.rowY(it,w.row));this.missV=this.missV||{};this.missV[rt.turn.word.id]=q.v;rt.markMiss(rt.turn);this.gust=1;this.glow=3;}return;}
  if(this.kb){const n=this.notes.find(k=>k.id===id);if(n){const s=K.finish(it.got,n.s);if(s){it.got=s;Sound.pick();this.typed();}return;}const k=this.kb.find(k=>k.id===id);if(!k)return;k.down=0.14;this.key(k.id);return;}
  const p=this.tiles.find(t=>t.id===id);if(!p)return;
  if(this.level===1||it.kind==='fix'){if(p.ok)this.good();else{p.gone=0.45;this.miss(null,p.x+p.w/2,p.y+4);}return;}
  if(p.used){p.used=false;p.a=0.4;it.put=it.put.filter(t=>t!==p);Sound.pop();this.setOut(it);return;}
  p.used=true;it.put.push(p);Sound.pick();this.setOut(it);if(it.put.length>=it.need.length)this.check();};
 g.check=function(){/* tiles: every word in its place? */const it=this.it,got=it.put.map(p=>p.s),alt=K.alts(it.q).find((l,k)=>k&&l.join('|')===got.join('|'));if(alt){it.said=K.join(it.q,alt);it.put.forEach(p=>{p.ok=1;});this.good();return;}const i=got.findIndex((s,k)=>s!==it.need[k]);if(i<0){it.put.forEach(p=>{p.ok=1;});this.good();return;}
  const odd=it.put.find(p=>p.odd),gp=this.gapAt();this.miss(null,gp.x,gp.y);if(this.rt.failed)return;if(!odd)this.pair=null;else{odd.gone=0.45;this.tiles=this.tiles.filter(p=>p!==odd);}it.put.slice(i).forEach(p=>{p.used=false;p.a=0.3;});it.put=it.put.slice(0,i);this.setOut(it);};
 g.key=function(k){const it=this.it;if(k==='ok'){this.judge();return;}const one=it.kind==='fix';let s=K.type(it.got,k);if(one){if(k===' ')return;s=s.toLowerCase();}if(s===it.got)return;it.got=s;Sound.tone(k==='<'?300:520+Math.random()*60,0.03,'triangle',0.05);this.typed();};
 /* a letter from a real keyboard, if the runner sends it on */
 g.onType=function(k){if(!this.live()||!this.kb)return false;const b=this.kb.find(q=>q.id===(k==='Enter'?'ok':k==='Backspace'?'<':k.toLowerCase()));if(!b)return false;b.down=0.14;this.key(b.id);return true;};
 g.typed=function(){const it=this.it;for(const n of this.notes)n.on=!n.verb&&!!K.finish(it.got,n.s);this.setOut(it);};
 g.judge=function(){
  const it=this.it,q=it.q,rt=this.rt,s=it.got.trim(),gp=this.gapAt();if(!s)return;if(it.kind==='fix'){if(s===q.v){this.good();return;}it.got='';this.miss(null,gp.x+20,gp.y);this.typed();return;}
  const r=K.judge(s,{mine:q.mine,v:q.v,q});if(r.ok){it.free=toks(s).join(' ')!==toks(q.mine).join(' ');if(!it.free)it.got=q.mine;this.good();return;}
  if(r.why==='verb'){this.miss(r.v,gp.x,gp.y);const w=s.split(' '),bad=forms();const i=w.findIndex(x=>bad.bad[x.toLowerCase()]||(bad.base[x.toLowerCase()]&&toks(q.mine).indexOf(x.toLowerCase())<0));if(i>0)it.got=w.slice(0,i).join(' ')+' ';this.typed();return;}
  if(r.why==='order'){this.miss(null,gp.x,gp.y);this.pair=null;S.toast(this,'All the words are there. Not in this order.',2.4);return;}
  rt.slip(rt.turn);Sound.pop();S.toast(this,r.why==='more'?'Write a little more: '+r.w:'Write a little more.',2.4);};
 g.onHint=function(){const rt=this.rt,t=rt.turn;if(!this.live()||t.done)return;rt.hint();this.glow=4;if(this.ph==='ask'){const f=K.form(this.it.q.v);this.pair={a:f.pair[0],b:f.pair[1],t:3.4};}};
 g.onHear=function(){const it=this.it,rt=this.rt;if(this.talk)S.speak(rt,[[this.talk.who,this.talk.s]],true);else if(it&&it.done)S.speak(rt,[[HER,it.said||it.q.full]],true);else if(it)S.speak(rt,[[HER,K.form(it.q.v).base]],true);};
 g.onTimeUp=function(t){/* the candle goes out; when it burns again the line is written */const rt=this.rt,it=this.it;if(rt.failed){rt.endTurn(t);return;}if(this.fin.busy())this.fin.stop();this.missV=this.missV||{};this.missV[t.word.id]=it.q.v;rt.endTurn(t);this.out=1.1;it.done=1;it.wet=1;it.said=it.q.full;if(it.kind==='fix'){it.struck=1;it.n2=0;}else{it.n=0;}
  this.setOut(it);if(it.kind!=='fix')it.n=(it.ps?5:0)+it.q.pre.length+un(it.q.a).length;this.tiles=[];this.kb=null;this.ph='ink';this.w=0;this.late=1.2;};
 g.onDown=function(){if(this.live())return false;if(this.script&&this.talk&&this.talk.t>0.4){this.talk.t=99;this.rt.talkT=0;return true;}if(this.ph==='ink'&&this.w>0.6){this.skip=1;this.rt.talkT=0;return true;}return false;};
 g.onUp=function(){};g.onAct=function(){this.onDown();};

 /* ================= time ================= */
 g.update=function(dt){
  const rt=this.rt,it=this.it,sp=Math.max(0.8,rt.speed());this.turnT+=dt;this.w+=this.ph==='full'?-dt:dt;S.toastStep(this,dt);if(this.pair&&(this.pair.t-=dt)<=0)this.pair=null;if(this.glow>0)this.glow-=dt;if(this.gust>0)this.gust-=dt*1.4;if(this.out>0)this.out-=dt;if(this.late>0)this.late-=dt;
  const lf=this.live()?S.left(rt):null;this.left+=((lf==null?1:lf)-this.left)*Math.min(1,dt*(lf==null?2.5:8));this.wax+=((1-0.72*rt.progress())-this.wax)*Math.min(1,dt);
  for(const t of this.tiles){t.a=Math.min(1,(t.a||0)+dt*5);if(t.gone!=null)t.gone-=dt;if(t.fly)t.fly+=dt*4;}this.tiles=this.tiles.filter(t=>!(t.gone<=0)&&!(t.fly>1));if(this.kb)for(const k of this.kb)if(k.down>0)k.down-=dt;for(const b of this.blots)b.a=Math.min(1,b.a+dt*5);
  for(const i of this.items){if(i.done){i.k=Math.min(1,i.k+dt*(i.kind==='fix'?1.1:0.85));if(i.k>0.5)i.wet=Math.max(0,i.wet-dt*0.7);}else i.g=Math.min(1,i.g+dt*1.3);if(i.struck)i.struck=Math.min(1,i.struck+dt*5);}
  /* the page moves up when the line would lie under her tiles */
  {let to=0;if(!it&&this.script&&this.items.length)/* the last line stands above what they say */to=Math.ceil(Math.max(0,this.by+this.rowsUsed()+8-this.rb.y)/LH)*LH;if(it&&!this.script){const bot=it.top+it.h+4,cell=this.cell(this.items.length-1),most=Math.max(0,it.top-32),need=Math.max(this.by+bot-this.toolY,this.ph==='full'?0:Math.min(this.by+cell.y+cell.h-this.toolY,this.by+bot+42-this.toolY));to=Math.min(most,Math.ceil(Math.max(0,need)/LH)*LH);}this.pan+=(to-this.pan)*Math.min(1,dt*9);if(Math.abs(to-this.pan)<0.4)this.pan=to;}
  if(this.talk){this.talk.t+=dt;if(this.script&&this.talk.t>=this.talk.len&&!(rt.talkT>0)&&!rt.ending)this.line();}
  if(this.ph==='lead'&&this.w>0.3){const end=it.kind==='fix'?it.q.wrong.length:it.words.filter(w=>w.t==='ink').reduce((a,w)=>a+w.s.length+1,0);it.n+=dt*34*Math.min(1.8,sp);this.scratch(dt);if(it.n>=end+3)this.ask();}
  else if(this.ph==='ink'&&!(this.late>0)){this.scratch(dt);const v=dt*(this.skip?160:26)*Math.min(1.8,sp);if(it.kind==='fix'){it.n2+=v;if(it.n2>it.q.v.length+4&&it.k>=1&&!(rt.talkT>0))this.go();}else{it.n+=v;if(it.n>(it.said||it.q.full).length+(it.ps?5:0)+3&&it.k>=1&&!(rt.talkT>0))this.go();}}
  else if(this.ph==='full'){if(this.w<=0&&!(rt.talkT>0)&&!rt.ending){this.ph='close';const j=this.pg.j;this.lines([[HIM,j[0]],[HER,j[1]]],()=>this.over());}}
  else if(this.ph==='his'){const b=this.big;this.nap=Math.max(0,1-this.w/0.7);if(this.w>0.9){const o=Math.floor(b.n);b.n+=dt*11;if(b.n<this.pg.end.length)this.scratch(dt);if(o<1&&b.n>=1)S.speak(rt,[[HIM,this.pg.end]]);b.k=clamp((b.n-10)/26,0,1);if(b.n>this.pg.end.length+26&&!(rt.talkT>0))this.over();}}
  this.auto(dt);this.fin.step(dt);};
 g.go=function(){this.skip=0;if(this.rt.ending)return;this.next();};
 g.scratch=function(dt){this.sT=(this.sT||0)-dt;if(this.sT<=0){this.sT=0.07+Math.random()*0.05;Sound.tone(1500+Math.random()*900,0.022,'triangle',0.006,700);}};
 /* the example and the checks: a finger that does what she would do */
 g.auto=function(dt){
  const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(!this.live()||f.busy()||rt.lockT>0||rt.talkT>0)return;this.act+=dt;const demo=rt.turn.demo,it=this.it,q=it.q;if(this.act<(this.kb&&it.got?0.02:demo?1:0.35))return;this.act=0;let t=null;const slip=rt.auto&&rt.err&&!demo&&Math.random()<rt.err;
  if(this.ph==='spot'){const b=this.boxes();t=slip?pick(b):b[it.at];}
  else if(this.kb){const want=it.kind==='fix'?q.v:q.mine.replace(/[.,!?"-]+/g,' ').replace(/ +/g,' ').trim();let id;if(it.auto==null)it.auto=slip?'x':'';const g0=it.got;if(it.auto==='x'&&it.kind!=='fix'){/* a wrong verb on purpose */const b=want.replace(q.v,K.form(q.v).near[0]);id=g0.length<b.length&&b.toLowerCase().indexOf(g0.toLowerCase())===0?b[g0.length].toLowerCase():'ok';if(id==='ok')it.auto='';}
   else if(want.toLowerCase().indexOf(g0.toLowerCase())===0)id=g0.length>=want.length?'ok':want[g0.length].toLowerCase();else id=g0.trim().toLowerCase()===want.toLowerCase()?'ok':'<';t=this.kb.find(k=>k.id===id)||this.kb.find(k=>k.id==='<');}
  else if(this.level===1||it.kind==='fix'){const free=this.tiles.filter(p=>p.gone==null);t=slip?pick(free):free.find(p=>p.ok);}
  else{const free=this.tiles.filter(p=>!p.used&&p.gone==null);t=slip?pick(free):free.find(p=>!p.odd&&p.s===it.need[it.put.length]);}
  if(t)f.go([[t.x+t.w/2,t.y+t.h/2+2,this.kb?0.02:0.1]],null,demo?300:this.kb?2200:700);if(t&&this.live&&f.busy())f._id=t.id;};

 /* ================= the picture ================= */
 g.countPic=(c,x,y)=>{R(c,x+2,y+1,15,19,INK);R(c,x+3,y+2,13,17,'#3f6fb0');R(c,x+5,y+2,11,17,'#fdf4dc');for(let i=0;i<4;i++)R(c,x+7,y+5+i*3.4,i===3?4:7,1.2,'#6f86b4');R(c,x+3,y+2,2,17,'#2c4f86');};
 const cached=(o,key,w,h,S0,draw)=>{if(o.k===key)return o.cv;const cv=canvas(w*S0,h*S0),q=cv.getContext('2d');q.scale(S0,S0);q.imageSmoothingEnabled=false;draw(q);o.k=key;o.cv=cv;return cv;};
 /* the room at night and the table, once for this screen */
 g.scene=function(){const v=this.rt.vw,im=pic(W+'bg-kh-room.png'),key=[v.W,v.H,v.S,this.dy,im?1:0].join();this.sc=this.sc||{};return cached(this.sc,key,v.W,v.H,v.S,q=>{q.translate(v.l,0);const X0=-Math.ceil(v.l)-2,wide=Math.ceil(v.W)+4,dy=this.dy;R(q,X0,0,wide,v.H+4,'#6a3f24');
   if(im){const put=(x,f)=>{q.save();q.translate(x+(f?640:0),0);q.scale(f?-1:1,1);const up=Math.max(0,Math.min(120,206-dy));q.drawImage(im,0,up,640,dy,0,0,640,dy);for(let y=dy;y<v.H;y+=83)q.drawImage(im,0,275,640,83,0,y,640,83);q.restore();};put(0,0);if(v.l>0)put(-640,1);if(v.r>0)put(640,1);
    q.globalCompositeOperation='multiply';q.fillStyle='#5b5f9c';q.fillRect(X0,0,wide,dy);q.fillStyle='#c99872';q.fillRect(X0,dy,wide,v.H-dy+4);q.globalCompositeOperation='source-over';}
   R(q,X0,dy-3,wide,3,'#2a150c');R(q,X0,dy,wide,2,'#d79a5e');const s=q.createLinearGradient(0,dy,0,dy+16);s.addColorStop(0,'rgba(30,12,4,.35)');s.addColorStop(1,'rgba(30,12,4,0)');q.fillStyle=s;q.fillRect(X0,dy+2,wide,16);});};
 g.book=function(){const v=this.rt.vw,key=v.S+(this.him?'h':'');this.bk=this.bk||{};return cached(this.bk,key,BW+20,BH+34,v.S,q=>{q.translate(10,10);
   q.globalAlpha=0.3;step(q,-5,1,BW+14,BH+10,'#1a0c05');q.globalAlpha=1;step(q,-7,-6,BW+14,BH+13,INK);step(q,-6,-5,BW+12,BH+11,'#2f5a94');R(q,-4,-4,BW+8,2,'#5b8fd0');
   for(let i=3;i>=0;i--){step(q,-i,1+i,BW+i*2,BH-2,i%2?'#d9c79d':'#efe0b8');}step(q,0,0,BW,BH,PAGE);const M=BX+200-BX;
   
   for(let i=0;i<170;i++){q.globalAlpha=0.05;R(q,(i*97)%BW,(i*61)%BH,3,1,'#a07840');}q.globalAlpha=1;
   const s=q.createLinearGradient(M-26,0,M+26,0);s.addColorStop(0,'rgba(120,80,30,0)');s.addColorStop(0.48,'rgba(110,70,26,.34)');s.addColorStop(0.5,'rgba(70,40,14,.55)');s.addColorStop(0.52,'rgba(110,70,26,.3)');s.addColorStop(1,'rgba(120,80,30,0)');q.fillStyle=s;q.fillRect(M-26,0,52,BH);
   R(q,M+6,-6,9,BH+22,'#8e1f22');R(q,M+7,-6,7,BH+20,'#c9343a');q.fillStyle='#8e1f22';q.beginPath();q.moveTo(M+6,BH+16);q.lineTo(M+10.5,BH+10);q.lineTo(M+15,BH+16);q.fill();});};
 g.cell=function(i){const n=Math.max(6,this.items.length),rows=Math.ceil(n/2),h=Math.floor((BH-20)/rows);return {x:8+(i%2)*94,y:10+(i>>1)*h,w:92,h:h-4};};
 g.pages2=function(c,t){
  const by=this.by;c.save();c.drawImage(this.book(),BX-10,by-10,BW+20,BH+34);
  /* the heading */
  const p=this.pg,head=this.him?'':p.t,day=this.id?'Day '+this.id:'The day before';if(!this.him||this.nap<0.5){K.hand(c,day,TX,by+17,16,{col:'#8a5f38'});if(head){const w=K.handW(c,head,16);K.hand(c,head,BX+BW-16-w,by+17,16,{col:'#27407e'});}R(c,TX,by+27,TW,1,'#b79a70');}
  /* Daniel's paper over the page: a napkin with a blue edge */
  if(this.him&&this.nap>0){const x=TX-12+(1-ease(this.nap))*420,y=by+4+(1-ease(this.nap))*30;c.save();c.translate(x+170,y+116);c.rotate(0.012+(1-ease(this.nap))*0.3);c.translate(-170,-116);panel(c,0,0,TW+22,BH-10,'#ffffff',{foot:'#e8e2d4',line:'#6b5a45'});R(c,6,7,TW+10,2,'#7fb0e0');R(c,6,BH-20,TW+10,2,'#7fb0e0');c.restore();}
  if(!this.him){const y0=by+52-(this.pan%LH);for(let y=y0;y<by+BH-8;y+=LH)if(y>by+30)R(c,BX+216,y,BW-226,1,'#c6d5e4');}
  c.save();c.beginPath();c.rect(BX,by+(this.pan>1?2:-8),200,BH-(this.pan>1?4:-16));c.rect(BX+200,by+(this.him?6:32),BW-200,BH-(this.him?14:34));c.clip();this.items.forEach((it,i)=>this.item(c,it,i,t,by-this.pan));for(const b of this.blots)this.blot(c,TX+b.dx,by-this.pan+b.dy,b.r*ease(b.a),b.s);c.restore();
  if(this.big){const s=this.pg.end.split('. ');K.hand(c,s[0]+'.',TX+6,by+88,24,{st:'him',n:this.big.n});K.hand(c,s[1],TX+6,by+124,24,{st:'him',n:Math.max(0,this.big.n-s[0].length-4)});K.draw(c,this.pg.pic,BX+14,by+52,1.72,this.big.k);}
  c.restore();};
 g.blot=(c,x,y,r,s)=>{if(r<=0)return;c.fillStyle='#22335f';c.globalAlpha=0.88;c.beginPath();for(let i=0;i<14;i++){const a=i/14*6.283,q=r*(1+0.35*Math.sin(i*2.7+s*5)+(i%4===0?0.35:0));c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}c.fill();c.fillRect(x+r*1.6,y-r*0.9,1.8,1.8);c.fillRect(x-r*1.8,y+r*0.6,1.4,1.4);c.globalAlpha=1;};
 g.item=function(c,it,i,t,by){
  const ce=this.cell(i),s=Math.min(ce.w/100,ce.h/70)*1.02,dx=BX+ce.x+(ce.w-100*s)/2,dy=by+ce.y+(ce.h-70*s)/2,kid=it.kind==='fix'&&it.st==='girl',big=this.ph==='full'?Math.sin(t*5+i)*1.2:0;
  if(!(this.big&&this.nap<0.05)){c.save();c.globalAlpha=this.big?this.nap:1;if(!it.done||it.k<1)K.draw(c,it.pic,dx,dy,s,it.done?1:it.g,{ghost:1});if(it.done)K.draw(c,it.pic,dx,dy+big,s,it.k,kid?{mono:CO.r}:null);c.restore();}
  if(this.him&&this.nap<1)return;
  const col=it.st==='girl'?PENS.girl.col:null,mixInk=()=>{const w=it.wet;return w>0.02?`rgb(${Math.round(mix(39,58,w))},${Math.round(mix(64,104,w))},${Math.round(mix(126,226,w))})`:PENS.her.col;};
  for(const w of it.words){const x=TX+w.x,y=this.rowY(it,w.row);
   if(it.kind==='fix'){const n=it.n-w.ci;if(n>0){const lit=this.ph==='spot'&&it===this.it;if(lit&&this.glow>0&&w.i===it.at&&w.ci===it.words[it.at].ci){c.globalAlpha=0.55+0.35*Math.sin(t*8);step(c,x-4,y-11,w.w+8,22,'#ffe27a');c.globalAlpha=1;}K.hand(c,w.s,x,y,z0,{st:it.st,n:Math.floor(n),seed:w.ci,col:it.tired?'#5c6f9c':col});}continue;}
   if(w.t==='gap'){const g1=it===this.it&&this.ph==='ask';step(c,x-1,y-10,w.w+1,20,g1?'#c9740c':'#c9b48c');step(c,x+0.5,y-8.5,w.w-2,17,g1?'#fffbe0':'#fff9ea');if(g1)for(let k=0;k<3;k++)R(c,x+w.w/2-9+k*8,y+1,3,3,Math.floor(t*3)%3===k?'#c9740c':'#cbb894');continue;}
   if(w.t==='blank'){if(w.caret){if(Math.sin(t*6)>0&&this.ph==='ask')R(c,x-2,y-8,2,16,'#c9740c');if(!it.got)R(c,x,y+8,80,1.6,'#a08a6c');}else R(c,x,y+8,w.w-3,1.6,'#a08a6c');continue;}
   if(w.t==='pencil'){if(this.ph!=='lead'||it.n>4)K.hand(c,w.s,x,y,z0,{col:'#a79d90',seed:w.ci});continue;}
   if(it.done){if(this.level===1&&it.n<w.ci+w.s.length)K.hand(c,w.s,x,y,z0,{col:it.n>w.ci+0?'rgba(0,0,0,0)':'#cfc6b6',seed:w.ci});const n=it.n-w.ci;if(n>0)K.hand(c,w.s,x,y,z0,{n:Math.floor(n),col:mixInk(),seed:w.ci});}
   else if(w.t==='put')K.hand(c,w.s,x,y,z0,{col:'#3f6fe0',seed:w.ci});
   else{const n=it.n-w.ci;if(n>0)K.hand(c,w.s,x,y,z0,{n:Math.floor(n),seed:w.ci});}}
  if(it.kind==='fix'){const w=it.words[it.at],x=TX+w.x,y=this.rowY(it,w.row);if(it.struck){const k=ease(it.struck);c.strokeStyle=this.him?PENS.him.col:PENS.her.col;c.lineWidth=2;c.beginPath();c.moveTo(x-3,y+2);c.lineTo(x-3+(w.w+6)*k,y-1);c.stroke();c.lineWidth=1;}
   if(it.struck&&(it.n2!=null||it===this.it&&this.kb)){const s1=it.n2!=null?it.q.v:it.got+(Math.sin(t*6)>0?'_':''),X=Math.min(x,TX+TW-K.handW(c,it.q.v,z0));K.hand(c,s1,X,y-15,z0,{n:it.n2!=null?Math.floor(it.n2):99,st:this.him?'him':'her',col:it.n2!=null&&!this.him?mixInk():null});if(it.n2==null)R(c,X,y-8,44,1.4,'#c9740c');}}};
 /* the pen follows the words */
 g.penAt=function(c,t){
  const it=this.it;let x=584,y=this.dy+66,up=1;const end=l=>{const w=it.words.filter(q=>q.s&&q.ci<=l).pop()||it.words[0];if(!w)return {x:TX,y:this.rowY(it,0)+5};return {x:TX+w.x+K.handW(c,w.s||'',z0,it.st)*clamp((l-w.ci)/Math.max(1,(w.s||'').length),0,1),y:this.rowY(it,w.row)+5};};
  if(this.ph==='his'&&this.big){const s=this.pg.end.split('. '),a=this.big.n<=s[0].length+2;if(this.big.n>0&&this.big.n<this.pg.end.length+2){x=TX+6+K.handW(c,(a?s[0]+'.':s[1]).slice(0,Math.max(0,Math.floor(a?this.big.n:this.big.n-s[0].length-4))),24,'him');y=this.by-this.pan+(a?96:132);up=0;}}
  else if(it&&(this.ph==='lead'||this.ph==='ink')&&!(it.kind==='fix'&&this.ph==='lead'&&it.st==='girl')&&!(this.late>0)){if(it.n2!=null){const w=it.words[it.at];x=TX+w.x+K.handW(c,it.q.v.slice(0,Math.floor(it.n2)),z0);y=this.rowY(it,w.row)-11;}else{const e=end(it.n);x=e.x;y=e.y;}up=0;}
  else if(it&&this.ph==='ask'){const q=this.gapAt();x=q.x+(this.kb||this.level===2?4:q.w*0.5);y=q.y+(it.kind==='fix'?-10:6);up=0.35;}
  const p=this.pen;p.x+=(x-p.x)*0.35;p.y+=(y-p.y)*0.35;const wr=up===0?Math.sin(t*38)*1.4:Math.sin(t*2.4)*1.6;c.save();c.translate(p.x+(up===1?0:up*5),p.y+(up===1?0:up*8)+wr);c.rotate(up===1?0.75:2.2);
  if(up<1){c.globalAlpha=0.2;c.fillStyle='#1a0c05';c.fillRect(-9,-44,7,36);c.globalAlpha=1;}c.fillStyle=INK;c.beginPath();c.moveTo(0,0);c.lineTo(-4.5,-11);c.lineTo(-4.5,-52);c.lineTo(4.5,-52);c.lineTo(4.5,-11);c.fill();c.fillStyle='#ffd76a';c.beginPath();c.moveTo(0,-2);c.lineTo(-3,-11);c.lineTo(3,-11);c.fill();R(c,-3.2,-50,6.4,38,'#2c4f86');R(c,-3.2,-50,2,38,'#5b8fd0');R(c,-3.2,-26,6.4,2.4,'#ffd76a');R(c,3.2,-50,2.2,16,'#ffd76a');c.restore();};
 g.candle=function(c,t){
  const x=600,y=Math.min(this.fl-12,this.by+BH+2),h=16+58*this.wax,out=this.out>0,k=out?0:(0.35+0.65*this.left)*(1-0.4*Math.max(0,this.gust))*(0.95+Math.sin(t*9)*0.03+Math.sin(t*23)*0.03),lean=Math.sin(t*3.1)*1.5+(this.gust>0?-7*this.gust:0)+(this.left<0.3?Math.sin(t*17)*2.5:0);
  S.blob(c,x,y+1,25,0.35);c.fillStyle=INK;c.beginPath();c.ellipse(x,y-3,25,8,0,0,7);c.fill();c.fillStyle='#f4f1ea';c.beginPath();c.ellipse(x,y-4,23.5,6.6,0,0,7);c.fill();c.strokeStyle='#4f7fb0';c.lineWidth=1.6;c.beginPath();c.ellipse(x,y-4,21,5.4,0,0,7);c.stroke();c.lineWidth=1;
  const top=y-6-h;step(c,x-9,top,18,h+2,INK);R(c,x-7.5,top+1.5,15,h-1,'#f6e3b4');R(c,x-7.5,top+1.5,4,h-1,'#fff4d6');R(c,x+3.5,top+1.5,4,h-1,'#dcc188');R(c,x-9,top+5,3,Math.min(h-4,15),'#f6e3b4');R(c,x+6,top+3,3.4,Math.min(h-4,24),'#ecd49c');R(c,x-0.8,top-5,1.6,6,INK);
  if(k>0){const f=15*k+5;c.save();c.translate(x,top-3);for(const [w,q,col] of [[1,1,'#f08a24'],[0.66,0.76,'#ffc93c'],[0.34,0.45,'#fff6da']]){c.fillStyle=col;c.beginPath();c.moveTo(0,1);c.quadraticCurveTo(-7*w,-f*0.4*q,lean*q,-f*1.45*q);c.quadraticCurveTo(7*w,-f*0.4*q,0,1);c.fill();}c.restore();
   const gl=c.createRadialGradient(x,top-10,2,x,top-10,30+80*k);gl.addColorStop(0,'rgba(255,222,140,.55)');gl.addColorStop(0.35,'rgba(255,190,90,.2)');gl.addColorStop(1,'rgba(255,170,60,0)');c.fillStyle=gl;c.fillRect(x-112,top-122,224,224);}
  else for(let i=0;i<4;i++){const a=(1.1-this.out)*30+i*9;c.globalAlpha=0.5*(1-i/4);c.fillStyle='#d8d2c8';c.beginPath();c.arc(x+Math.sin(a*0.2+i)*4,top-6-a,3+i,0,7);c.fill();}c.globalAlpha=1;this.cx=x;this.cy=top-10;};
 g.dark=function(c){const v=this.rt.vw,l=this.out>0?0:this.left;if(l>=0.985&&!(this.out>0))return;const R0=mix(170,560,l),a=this.out>0?0.86:0.74*Math.min(1,(1-l)*2.2),X=440,Y=this.by+90,d=c.createRadialGradient(X,Y,R0*0.45,X,Y,R0+90);d.addColorStop(0,'rgba(14,12,38,'+(this.out>0?0.7:0)+')');d.addColorStop(1,'rgba(14,12,38,'+a+')');c.fillStyle=d;c.fillRect(-v.l-2,0,v.W+4,v.H);};
 g.ribbon=function(c,t){const tk=this.talk,r=this.rb;if(!tk||!this.script)return;panel(c,r.x,r.y,r.w,r.h,'#fff7e2');const s=NAME[tk.who];step(c,r.x+4,r.y+4,88,r.h-10,INK);step(c,r.x+5,r.y+5,86,r.h-12,TAB[tk.who]);text(c,s,r.x+48,r.y+r.h/2-1,16,'#fff','center');text(c,tk.s,r.x+104,r.y+r.h/2-1.5,17,INK);if(this.rt.speaking>0)P.speaker(c,r.x+r.w-18,r.y+6,true,t);};
 g.draw=function(c,t){
  const v=this.rt.vw;c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(this.scene(),0,0);c.restore();
  this.pages2(c,t);
  /* the page before turns over as she opens the book */
  if(this.turnT<0.9){const k=ease(this.turnT/0.9),a=Math.cos(k*Math.PI),sx=BX+200,w=(BW-200)*Math.abs(a)*(a>0?1:200/(BW-200)),y=this.by;c.fillStyle=a>0?'#f6eac8':'#fbf1d6';c.beginPath();if(a>0){c.moveTo(sx,y);c.lineTo(sx+w,y-14*Math.sin(k*3.14));c.lineTo(sx+w,y+BH-14*Math.sin(k*3.14));c.lineTo(sx,y+BH);}else{c.moveTo(sx,y);c.lineTo(sx-w,y-14*Math.sin(k*3.14));c.lineTo(sx-w,y+BH-14*Math.sin(k*3.14));c.lineTo(sx,y+BH);}c.fill();c.globalAlpha=0.35;c.strokeStyle='#8a6a40';c.stroke();c.globalAlpha=1;}
  this.candle(c,t);this.dark(c);
  /* what she can tap, always in the light */
  if(this.kb){c.globalAlpha=0.5;R(c,-v.l-2,this.kb[0].y-31,v.l+BX+BW+10,this.fl+40,'#2a150c');/* the candle stays bright: it is the clock */c.globalAlpha=1;this.kb.forEach(k=>K.keyDraw(c,k,{ready:!!this.it.got.trim()}));text(c,this.it.kind==='fix'?'Verb:':'Notes:',12,this.kb[0].y-16,14,'#ffe2a6');
   for(const n of this.notes){n.a=Math.min(1,n.a+0.08);const on=n.on;c.save();c.globalAlpha=n.a;c.translate(n.x+n.w/2,n.y+n.h/2);c.rotate(((n.w*7)%5-2)*0.006);panel(c,-n.w/2,-n.h/2,n.w,n.h,on?'#fff0a0':n.verb?'#ffd9b0':'#f3e6c4',{line:on?'#c9740c':INK,foot:on?'#e5b43a':'#cdb484'});text(c,n.s,0,-1.5,14,n.verb?'#a33a12':INK,'center');c.restore();}}
  else{const next=this.glow>0&&this.it&&this.level===2&&this.it.need?this.it.need[this.it.put.length]:null;for(const p of this.tiles){if(p.fly){const q=this.gapAt(),k=ease(p.fly);c.globalAlpha=1-k*0.8;text(c,p.s,mix(p.x+p.w/2,q.x+q.w/2,k),mix(p.y+14,q.y,k)-Math.sin(k*3.14)*18,16,PENS.her.wet,'center');c.globalAlpha=1;}else K.tile(c,p,{glow:p.s===next});}}
  this.penAt(c,t);
  if(this.ph==='spot'){const s=this.him?'Which word is wrong? Tap it.':this.it.tired?'I was half asleep here. Tap the wrong word.':'Little Chloe wrote here! Tap the wrong word.',w=textW(c,s,16)+28,y=this.fl-38;panel(c,287-w/2,y,w,31,'#fff7e2');text(c,s,287,y+14,16,INK,'center');}
  if(this.pair&&this.it){const y=this.rowY(this.it,(this.it.words.rows||1)-1)+17,a=this.rowY(this.it,0)-52;K.pair(c,this.pair,TX+TW/2-10,y+34<this.toolY+4?y:Math.max(rtTop(this.rt)+40,a));}
  S.toastDraw(c,this,TX+TW/2,this.toolY-32);this.ribbon(c,t);this.fin.draw(c);};
 const rtTop=rt=>rt.vw?rt.vw.top:0;

 /* every line anybody can say here, with its voice */
 g.allLines=function(){const o=[],seen={},add=(v,s)=>{const k=v+'|'+s;if(!seen[k]){seen[k]=1;o.push([v,s]);}},full=l=>K.read(l[0]).full;OPEN.forEach(s=>add(HIM,s));DAYS.forEach((p,i)=>{p.s.forEach(l=>add(p.him?HIM:HER,full(l)));if(p.c)add(i>5?'khgirl':HER,full(p.c));add(p.him?HIM:HER,full(p.p));if(p.j){add(HIM,p.j[0]);add(HER,p.j[1]);}if(p.end)add(HIM,p.end);});for(const k in AGAIN)add(HER,full(AGAIN[k]));HISDAY.concat(HISEND).forEach(l=>add(l[0],l[1]));return o;};
 return g;});
})();
