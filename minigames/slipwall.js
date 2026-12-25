/* EnglishTown mini-game: The Slip Wall (July, the wall by her bed at Auntie Pearl's One Night Inn, in the evening, from day 6).
   The guests and her friends stick café order slips on her wall and she answers them in writing. Nobody talks: it is reading and
   writing. The damp gets at the ink, so a word or two of her own answer is a blue smudge every evening, and she writes it again.
     1. She takes a slip off the wall, the one she likes. Now and then the wind from the door tears one off, and she has to catch it.
     2. She reads the question and her washed-out answer ("Is it raining?" "Yes, it's ~~~~ raining.") and brings the word back: her
        pencil writes it letter by letter. The slip is read aloud in her own voice.
     3. The friend's little drawn thank-you appears on it, and it goes back on the wall.
   The last one is tonight's new slip: a whole line of her own.
   The clock is the evening: the wind rises and the damp creeps over the paper while she thinks. When time is up her pencil writes the
   word for her. A wrong word costs a heart, once a slip; a real word that only doesn't fit here costs the coin the first time.
   Levels: 1 four paper words to choose from, the wrong ones are the real slips ("Have", "much people"); 2 she types it on the keys,
   the first letter is still there and dots show how long it is (first half); 3 the same with no dots, and two smudges on a slip.
   At levels 2 and 3 any word that makes good sense is right (the lists `also` below, plans/07-july/english-check.md).
   Picture: july-inn-wall.png; paper, pencil, keys and the little drawings are drawn here.
   Needs minigames.js, parts.js and stage.js first. Plain script, offline. */
(function(){
'use strict';
if(!window.MiniGames||!MiniGames.stage)return;
const L=MiniGames.lib,P=MiniGames.parts,S=MiniGames.stage,{pick,shuffle,Sound,pic}=L,{R,step,text,textW,panel,INK,GOLD,RED}=P;
const A='assets/world/',C='assets/characters/',BG=A+'july-inn-wall.png',HER='nar',GREEN='#2f9e68',LEAD='#2c3f66',WET='#4f7fb8';
/* ---------------- who writes to her: the name under the slip, the colour of their pen, what they draw, what they write back ---------------- */
const WHO={ken:['Ken','#a8441c','camera','Ha! Thanks!'],bao:['Mr Bao','#5a2f7a','note','Thank you!'],joe:['Captain Joe','#1f5a7a','boat','Thank you, miss.'],mimi:['Mimi','#b0452f','cup','Thanks, Chloe!'],bf:['Daniel','#2a5fa8','heart','Love, Daniel'],li:['Old Li','#3a3a3a','moon','Thank you.'],
 dev:['Dev','#1f6b4f','star','Thanks!'],student:['The student','#2a5fa8','smile','Ha ha!'],lady:['The lady','#8a2f5a','flower','Thank you, dear.'],kid:['Island boy','#c4541c','crab','Yes!!!'],pearl:['Auntie Pearl','#7a4a1c','sun','Thank you!'],conch:['Auntie Conch','#1f6b7a','shell','Thank you!'],su:['Cook Su','#5a3a1c','fish','Good!'],office:['The office man','#3a3a5a','brolly','Thank you!']};
/* ---------------- the slips ----------------
   w the word's id, n who, q their question, a her answer: [the washed word]; {a second one at level 3}; also other words that make good
   sense there; x the paper words that don't */
const T=[
 {w:'still',n:'ken',q:'Is it raining?',a:"Yes, {it's} [still] raining.",x:['too','many','much']},
 {w:'forget',n:'pearl',q:'Breakfast is at eight.',a:'Thank you! I {never} [forget] breakfast.',x:['forgets','off','wet']},
 {w:'remember',n:'mimi',q:'What is his name?',a:"Sorry, I {don't} [remember].",also:['recall'],x:['remembers','reading','name']},
 {w:'write',n:'kid',q:'What do you do at night?',a:'I [write] {one} line every night.',x:['writes','writing','pen']},
 {w:'wet',n:'joe',q:'Come and sit on the pier!',a:'No, {thanks}! The bench is [wet].',x:['rain','water','off']},
 {w:'dry',n:'pearl',q:'Is your towel still wet?',a:"No, it's [dry] {now}. Thank you!",x:['wet','sand','sun']},
 {w:'later',n:'joe',q:'Do you want some tea?',a:'Not {now}, thanks. Maybe [later]!',x:['late','slow','long']},
 {w:'everything',n:'bf',q:"What's in your bag?",a:"[Everything]! {Don't} open it!",also:['eggs'],x:['Many','Much','Every']},
 {w:'nothing',n:'dev',q:"What's wrong with the lamp?",a:'[Nothing] is wrong. {It} works!',x:['Not','No','Have']},
 {w:'something',n:'su',q:'Are you hungry?',a:'Yes! I {want} [something] hot.',x:['some','thing','any']},
 {w:'also',n:'student',q:'Are you from the city?',a:'Yes. Daniel is [also] {from} the city.',x:['too','and','very']},
 {w:'only',n:'lady',q:'Do you have two umbrellas?',a:'Sorry, I [only] {have} one.',x:['alone','one','all']},
 {w:'share',n:'ken',q:'My mango is too big!',a:'Yes! {Can} we [share] it?',also:['see','slice'],x:['shares','sharing','sure']},
 {w:'problem',n:'pearl',q:'Is your room okay?',a:'There {is} a [problem] with the roof.',x:['broken','wrong','fix']},
 {w:'a',n:'dev',q:'Is the wifi okay?',a:'No. There is [a] problem.',x:['have','the','any'],lv:1},
 {w:'the',n:'mimi',q:'Where is my umbrella?',a:"It's behind [the] door.",x:['a','have','door'],lv:1},
 {w:'broken',n:'dev',q:'Can I help with your phone?',a:'Yes! {The} screen is [broken].',also:['black','blue','bad'],x:['break','breaks','fix']},
 {w:'fix',n:'bao',q:'My radio is so old.',a:'Dev {can} [fix] it. Ask him!',x:['fixes','broken','fixing']},
 {w:'again',n:'bao',q:'Do you like my song?',a:'I love {it}! Play it [again], please!',x:['also','other','much']},
 {w:'with',n:'ken',q:"I'm going to the beach.",a:'Wait! I {want} to come [with] you!',x:['and','next','at']},
 {w:'because',n:'li',q:'Why do you write so much?',a:"[Because] I {don't} want to forget.",x:['Why','But','What']},
 {w:'under',n:'kid',q:'Where is my shell?',a:"It's [under] {your} chair. Look!",x:['down','up','out']},
 {w:'but',n:'mimi',q:'You look tired!',a:"Yes, I'm tired, [but] {I'm} happy.",x:['or','because','too']},
 {w:'hungry',n:'su',q:'Dinner is ready!',a:"Great! {I'm} so [hungry]!",also:['happy'],x:['eat','food','hand']},
 {w:'tomorrow',n:'joe',q:'You want the ferry? Not today.',a:'Okay. {Maybe} [tomorrow]!',x:['today','late','morning']},
 {w:'favourite',n:'bao',q:'Which song do you like?',a:"The first one. {It's} my [favourite]!",also:['favorite'],x:['very','good','like']},
 {w:'umbrella',n:'office',q:"I'm going for a walk.",a:"Take {your} [umbrella]! It's raining.",x:['under','rain','sand']},
 {w:'these',n:'conch',q:'Which shells do you like?',a:'I {like} [these] two. How much?',also:['those','the'],x:['this','that','them']},
 {w:'many',n:'student',q:'Is your town quiet?',a:'No! There {are} too [many] people.',x:['much','very','have']},
 {w:'much',n:'mimi',q:'Is this tea okay?',a:'There {is} too [much] sugar in it.',x:['many','very','big']},
 {w:'miss',n:'bf',q:'What are you thinking about?',a:'Home. I [miss] {my} sisters.',x:['misses','lose','late']},
 {w:'off',n:'pearl',q:'Your light is still on!',a:"Sorry! I'm turning {it} [off] now.",x:['of','close','down']}];
/* tonight's own slip */
const FIN=['I still remember everything.','I love the sea, but I miss home.',"It's raining again, but I'm happy.",'There is a light on the sea.'],END='Now I remember. Good night.';
/* other good words with the same first letter, for the second smudge and for her own slip */
const ALSO={like:['love'],love:['like'],the:['this','that'],can:['could'],light:['lighthouse','lamp'],sea:['sand','shell','ship','street'],one:['our'],raining:['rainy']};
const norm=s=>s.toLowerCase().replace(/'/g,'');
const plain=s=>s.replace(/[\[\]{}]/g,''),WORDS=T.map(q=>q.w);
/* ---------------- the little thank-you drawings: pencil lines on a 48 x 36 field ---------------- */
const arc=(x,y,a,b,s,e)=>{const o=[],n=14;for(let i=0;i<=n;i++){const q=(s+(e-s)*i/n)*6.2832;o.push([x+Math.cos(q)*a,y+Math.sin(q)*b]);}return o;};
const DOO={heart:[[[24,32],[10,18],[8,11],[12,5],[19,5],[24,11],[29,5],[36,5],[40,11],[38,18],[24,32]]],camera:[[[8,12],[40,12],[40,31],[8,31],[8,12]],arc(24,21,7,7,0,1),[[16,12],[19,7],[29,7],[32,12]],[[35,16],[37,16]]],
 note:[arc(14,28,5,4,0,1),[[19,28],[19,7],[36,4],[36,24]],arc(31,24,5,4,0,1),[[19,12],[36,9]]],boat:[[[6,24],[42,24],[36,32],[12,32],[6,24]],[[24,24],[24,4],[38,19],[24,19]],[[24,8],[13,19],[24,19]]],
 cup:[[[10,13],[33,13],[30,31],[13,31],[10,13]],arc(35,20,6,5,-0.25,0.3),[[17,9],[19,6],[17,3]],[[25,9],[27,6],[25,3]]],moon:[arc(24,18,14,14,0.12,0.88),arc(31,18,11,11,0.2,0.8)],star:[[[24,3],[28,14],[40,14],[30,21],[34,33],[24,25],[14,33],[18,21],[8,14],[20,14],[24,3]]],
 smile:[arc(24,18,15,15,0,1),[[18,12],[18,16]],[[30,12],[30,16]],arc(24,19,8,7,0.05,0.45)],flower:[arc(24,12,4,4,0,1),arc(24,4,4,3.5,0,1),arc(32,11,4,4,0,1),arc(16,11,4,4,0,1),arc(28,19,4,4,0,1),arc(20,19,4,4,0,1),[[24,22],[23,35]],[[23,31],[31,26]]],
 crab:[arc(24,22,12,8,0,1),[[13,17],[6,10],[9,5]],[[6,10],[3,6]],[[35,17],[42,10],[39,5]],[[42,10],[45,6]],[[20,14],[20,10]],[[28,14],[28,10]],[[14,28],[9,33]],[[34,28],[39,33]]],sun:[arc(24,18,8,8,0,1),[[24,6],[24,1]],[[24,30],[24,35]],[[12,18],[6,18]],[[36,18],[42,18]],[[15,9],[11,5]],[[33,9],[37,5]],[[15,27],[11,31]],[[33,27],[37,31]]],
 shell:[[[24,32],[7,17],[10,8],[18,3],[30,3],[38,8],[41,17],[24,32]],[[24,32],[17,5]],[[24,32],[24,3]],[[24,32],[31,5]],[[19,32],[29,32]]],fish:[arc(21,18,14,9,0,1),[[35,18],[44,10],[44,26],[35,18]],[[14,15],[15,16]],arc(20,18,4,7,-0.2,0.2)],brolly:[arc(24,19,17,14,0.5,1),[[7,19],[13,16],[18,19],[24,16],[30,19],[36,16],[41,19]],[[24,16],[24,31],[20,34],[17,31]]]};
const KEYS=['qwertyuiop','asdfghjkl','zxcvbnm'];
const rowsOf=(c,s,z,mw)=>{const o=[];let r='';s.split(' ').forEach(w=>{const q=r?r+' '+w:w;if(r&&textW(c,q,z)>mw){o.push(r);r=w;}else r=q;});o.push(r);if(o.length===2&&o[1].indexOf(' ')<0&&o[0].split(' ').length>2){const a=s.split(' '),k=a.length-2;const p=[a.slice(0,k).join(' '),a.slice(k).join(' ')];if(textW(c,p[1],z)<=mw)return p;}return o;};

MiniGames.titles.slipwall='The Slip Wall';
MiniGames.register('slipwall',function(){
 const g={view:{minH:288},cfg:{warm:2,rush:2},rulebook:true,controls:'tap',clock:[0,60,56,50],minWords:4,maxWords:6,title:'THE SLIP WALL',capX:374,outro:true,voice:HER,
  card:{host:'Chloe',who:'si-her',face:C+'face-si-her.png',goal:'The rain washed my words away. Write them again!'}};
 g.makeWords=function(list,ctx,opts){const lv=this.level=Math.max(1,Math.min(3,(opts&&opts.level)|0||1)),ok=T.filter(q=>!q.lv||lv===1).map(q=>q.w);this.cfg={warm:2,rush:[0,2,2,2][lv]};/* two of the month's own words, the rest from everything she has met, the ones she doesn't know well first: every evening is another wall */
  const all=S.take(list,ctx,{only:w=>ok.indexOf(w.id)>=0,n:30,month:7}),own=shuffle(all.slice(0,5)),l=own.slice(0,2).concat(all.slice(5,9)),k=shuffle(ok.slice());shuffle(l);
  while(l.length<6&&k.length){const id=k.pop();if(!l.some(w=>w.id===id))l.push(Object.assign({id,t:id,draw:S.hearIcon},S.word(id)||{}));}return l;};
 g.init=function(rt){this.rt=rt;S.preload([BG]);this.ph='gap';this.w=0.4;this.wall=[];this.used={};this.n=0;this.cur=null;this.k=0;this.tiles=[];this.wind=0.2;this.gust=0;this.gT=3;this.bits=[];this.pen={x:560,y:300,w:0};this.over=0;this.night=0;this.fin=new S.Finger(this);this.act=0;this.plan=null;this.typing=false;this.fly=null;this.good=0;this.onView(rt.vw);
  /* a keyboard types; the arrows and E pick a key on the paper keys */
  const me=this,proto=Object.getPrototypeOf(rt).onKey;
  rt.onKey=function(e,down){const k=(e.key||'').toLowerCase();if(/^arrow/.test(k)){me.arrows=true;return proto.call(this,e,down);}
   if(!me.typing||this.state!=='play'||this.paused||this.isAuto()||!me.live())return proto.call(this,e,down);if((k==='e'||k==='enter')&&me.arrows&&this.selId!=null)return proto.call(this,e,down);
   if(/^[a-z']$/.test(k)||k==='backspace'||k==='enter'){e.preventDefault();e.stopImmediatePropagation();if(down&&(!e.repeat||k==='backspace')){me.arrows=false;me.key(k==='backspace'?'<':k==='enter'?'ok':k);}return;}return proto.call(this,e,down);};};
 g.begin=function(){const use={},W=this.rt.words;for(const it of this.rt.dir.q){if(!it.demo&&use[it.word.id]){const o=W.find(w=>!use[w.id]);if(o)it.word=o;}use[it.word.id]=1;}this.wall=[];const ids=this.rt.dir.q.map(q=>q.word.id);for(let i=0;i<6;i++)this.wall.push(Object.assign({i,in:1,wob:Math.random()*6},this.fresh(ids[i])));this.onView(this.rt.vw);this.ph='gap';this.w=0.5;};
 /* a slip that is not on the wall yet, for this word if there is one */
 g.fresh=function(id){const lv=this.level,on=this.wall.map(s=>s.q);let b=null,bs=1e9;for(const q of shuffle(T.slice())){if(on.indexOf(q)>=0||q.lv&&lv>1)continue;const s=(q.w===id?0:4)+(this.used[q.w]||0)*9+(on.some(o=>o&&o.n===q.n)?2:0)+(this.rt.words.some(w=>w.id===q.w)?0:3);if(s<bs){bs=s;b=q;}}this.used[b.w]=(this.used[b.w]||0)+1;return {q:b,st:'wet',doo:0};};

 /* ---------- the places on the screen ---------- */
 g.onView=function(v){const fl=this.fl=Math.round(v.H-v.bot),big=fl>=420,small=fl<340;this.by=v.H>=420?60:Math.round((v.H-360)*0.62);const top=this.top=44+v.top,up=Math.max(top,this.by+50),bot=Math.min(this.by+264,fl-6),h=Math.min(118,Math.floor((bot-up-8)/2));
  this.sw=142;this.sh=h;this.spots=[0,1,2,3,4,5].map(i=>({x:166+(i%3)*149+(i>2?3:0),y:up+Math.floor(i/3)*(h+8)+[0,3,1][i%3]}));
  this.kh=big?48:small?33:40;this.kt=fl-3*this.kh-2*4-5;const kw=58,gx=61.8;this.kb=[];KEYS.forEach((r,j)=>r.split('').forEach((ch,i)=>this.kb.push({id:ch,x:12+i*gx+(j>1?gx*0.5:0),y:this.kt+j*(this.kh+4),w:kw,h:this.kh})));this.kb.push({id:'<',x:12+9*gx,y:this.kt+this.kh+4,w:kw,h:this.kh},{id:'ok',x:12+7.5*gx,y:this.kt+2*(this.kh+4),w:gx*2.5-4,h:this.kh});
  this.th=big?64:small?52:56;this.tyy=fl-this.th-6;this.lay();};
 g.lay=function(){const t=this.typing,bot=(t?this.kt:this.tyy)-7,top=this.top-2,H=Math.min(bot-top,t?176:190);this.big={x:70,y:Math.round(top+(bot-top-H)/2),w:500,h:H};const l=this.tiles;if(!l.length)return;const c=this.rt.c;let gap=8,z=22;for(;z>14;z--){const w=l.reduce((a,q)=>a+Math.max(60,textW(c,q.s,z)+30),0);gap=Math.min(16,(614-w)/Math.max(1,l.length-1));if(gap>=8)break;}this.tz=z;let x=320-(l.reduce((a,q)=>a+Math.max(60,textW(c,q.s,z)+30),0)+gap*(l.length-1))/2;l.forEach(q=>{q.w=Math.max(60,textW(c,q.s,z)+30);q.hx=Math.round(x);q.hy=this.tyy;x+=q.w+gap;});};

 /* ---------- the evening goes on ---------- */
 g.turnOn=function(){const rt=this.rt,t=rt.nextTurn();if(!t){this.finish();return;}this.typing=false;this.act=0;this.plan=null;this.tries=0;this.lit=0;
  if(t.special||t.phase==='finale'){this.open({q:{w:t.word.id,n:'me',q:'My slip for tonight',a:pick(FIN)},st:'wet',own:1,i:-1,doo:0});return;}
  const wet=()=>this.wall.filter(s=>s.st==='wet');let i=0;while(wet().length<2+(t.demo?0:1)&&i++<4){const o=this.wall.filter(s=>s.st==='done').sort((a,b)=>a.at-b.at)[0];if(!o)break;const ids=rt.dir.q.map(q=>q.word.id);Object.assign(o,this.fresh(ids[i-1]),{in:-0.25*i});}
  this.n++;if(!t.demo&&(this.n%3===0||this.level>2&&this.n%2===1&&this.n>2)){this.blow(pick(wet()));return;}this.ph='wall';};
 /* the wind from the door takes a slip */
 g.blow=function(s){this.gust=1;this.gT=6;Sound.tone(110,1.1,'sine',0.07,240);Sound.tone(240,0.9,'sine',0.04,130,0.5);const p=this.spots[s.i];this.fly={s,x:p.x+this.sw/2,y:p.y+this.sh/2,t:0,dir:p.x>300?-1:1,x0:p.x+this.sw/2,y0:p.y+this.sh/2};s.loose=1;this.ph='gust';};
 g.caught=function(late){const f=this.fly;this.fly=null;f.s.loose=0;if(!late){Sound.pick();S.toast(this,'Got it!',1);}this.open(f.s,{x:f.x-this.sw/2,y:f.y-this.sh/2});};
 g.open=function(s,from){const rt=this.rt,t=rt.turn,lv=this.level;this.cur=s;this.from=from||(s.i<0?{x:250,y:this.fl+10}:{x:this.spots[s.i].x,y:this.spots[s.i].y});if(!s.own&&!t.demo&&t.word.id!==s.q.w){const o=rt.words.find(w=>w.id===s.q.w);if(o)t.word=o;}
  this.typing=lv>1;this.toks=s.q.a.split(' ').map(w=>{const m=/^([^\[{]*)([\[{])([^\]}]+)[\]}](.*)$/.exec(w);if(s.own){const n=/^(.*?)([.,!]*)$/.exec(w),gap=lv<2||(lv>2?/^(still|remember|everything|love|sea|miss|home|raining|again|happy|light)$/:/^(remember|everything|love|miss|raining|happy|light|sea)$/).test(n[1]);return gap?{g:n[1],pre:'',post:n[2],also:ALSO[n[1]]||[],got:''}:{t:w};}if(!m)return {t:w};if(m[2]==='{'&&(lv<3||t.demo))return {t:m[1]+m[3]+m[4]};return {g:m[3],pre:m[1],post:m[4],also:m[2]==='['?s.q.also||[]:ALSO[m[3].toLowerCase()]||[],got:'',main:m[2]==='['};});
  if(s.own&&lv>1)S.moreTime(t,1.5);this.k=0;this.ph='take';this.at=-1;this.tiles=[];Sound.pop();this.dots=rt.written(t);this.badT=0;this.nextGap();
  if(!this.typing){const l=s.own?this.toks.filter(q=>q.g).map(q=>q.g):[s.q.a.match(/\[(.+?)\]/)[1]].concat(s.q.x.slice(0,3));this.tiles=shuffle(l).map((w,i)=>({s:w,i,x:600,y:this.fl+30+i*9}));}this.lay();this.tiles.forEach((q,i)=>{q.x=q.hx;q.y=this.fl+20+i*14;});};
 g.gap=function(){return this.toks[this.at];};
 g.nextGap=function(){let i=this.at+1;while(this.toks[i]&&!this.toks[i].g)i++;if(!this.toks[i]){this.at=-1;return false;}this.at=i;this.typed=this.typing?this.toks[i].g[0]:'';this.tries=0;this.lit=0;return true;};
 g.live=function(){const rt=this.rt,t=rt.turn;return !!t&&!t.done&&!t.timeUp&&!(rt.lockT>0)&&/^(wall|gust|fill)$/.test(this.ph)&&!(this.wr>0);};
 g.onHear=function(){};
 g.onHint=function(){if(!this.live())return;const G=this.ph==='fill'&&this.gap();if(!G)return;this.rt.hint();this.lit=1;if(this.typing)this.fixTyped(1);};
 /* what is right from the front stays, and a little more when she asks or needs it */
 g.fixTyped=function(more){const w=this.gap().g.replace(/'/g,'');let i=0;while(i<this.typed.length&&this.typed[i].toLowerCase()===w[i].toLowerCase())i++;this.typed=w.slice(0,Math.max(1,Math.min(w.length-1,i+(more||0))));};
 g.oks=function(){const G=this.gap();return [G.g].concat(G.also).map(norm);};

 /* ---------- she writes ---------- */
 g.scratch=()=>{Sound.tone(1500+Math.random()*500,0.03,'triangle',0.035,900);};
 g.key=function(k){if(!this.live()||this.ph!=='fill'||!this.typing)return;const G=this.gap();this.kd=k;this.kdT=0.12;if(k==='<'){if(this.typed.length>1)this.typed=this.typed.slice(0,-1);Sound.pop();return;}
  if(k==='ok'){if(this.typed.length>1||this.oks().indexOf(norm(this.typed))>=0)this.judge();else Sound.pop();return;}if(this.typed.length>=13)return;this.typed+=k;this.scratch();const s=norm(this.typed),l=this.oks();if(l.indexOf(s)>=0&&!l.some(o=>o!==s&&o.indexOf(s)===0))this.wrote(norm(G.g)===s?G.g:this.typed);};
 g.judge=function(){const s=norm(this.typed);if(this.oks().indexOf(s)>=0){this.wrote(norm(this.gap().g)===s?this.gap().g:this.typed);return;}this.wrong(this.typed,this.isWord(s));};
 g.isWord=function(s){const D=window.DATA||{},M=D.MONTH_WORDS||{},has=o=>Object.keys(o||{}).some(k=>String(o[k].t||'').toLowerCase()===s);return has(D.WORDS)||Object.keys(M).some(k=>has(M[k].words));};
 g.wrong=function(w,real){const rt=this.rt,p=this.gx||{x:320,y:120};this.badW=w;this.badT=1.1;this.tries++;if(real&&this.tries<2){rt.slip();S.toast(this,"A good word, but not here.",1.8);Sound.wrong();rt.lockT=Math.max(rt.lockT||0,0.5);}else{if(!rt.turn.missed)rt.markMiss();rt.fxWrong(p.x,p.y+42);}this.shake=0.6;if(this.typing){this.fixTyped(this.tries>1?1:0);if(this.tries>1)this.lit=1;}else if(this.tries>1)this.lit=1;};
 g.tap=function(q){if(q.on)return;if(this.oks().indexOf(norm(q.s))<0){q.shake=0.6;q.red=1.1;this.wrong(q.s,false);return;}q.on=1;this.lit=0;this.wrote(q.s);};
 /* the pencil writes the word (typed letters are there already) */
 g.wrote=function(w){const G=this.gap();G.got=w;G.wr=this.typing?1:0;this.wr=this.typing?0.12:0.1+w.length*0.055;this.wrN=0;this.badT=0;Sound.tone(620,0.1,'triangle',0.05,820);};
 g.next1=function(){if(!this.nextGap())this.mended();};
 g.wait=function(ph,w,then){this.ph=ph;this.w=w;this.then=then;};
 g.line=function(){return this.toks.map(q=>q.g?(q.pre||'')+q.got+(q.post||''):q.t).join(' ');};
 g.mended=function(late){const rt=this.rt,s=this.cur,b=this.big,l=this.line();if(!late){Sound.right(1);rt.fxRight((this.gx||{x:320}).x,b.y+16);if(s.own||rt.turn.special)rt.fxHearts(b.x+b.w-70,b.y+b.h-50);rt.endTurn();this.good++;}
  if(l.toLowerCase()===plain(s.q.a).toLowerCase())S.speak(rt,[[HER,plain(s.q.a)]],late);else rt.talkT=0.9;s.thanks=!late;
  this.wait('read',0.1,()=>{this.wait('thank',late?0.25:s.own?0.5:1.15,()=>{s.st='done';s.at=this.n;if(s.own){this.from={x:24,y:this.by+128};this.mine=1;}this.ph='back';});});};
 g.onTimeUp=function(turn){const rt=this.rt;rt.endTurn(turn);this.lit=0;this.badT=0;if(!this.cur){const s=this.fly?this.fly.s:this.wall.find(q=>q.st==='wet');if(!s){this.wait('gap',0.3,()=>this.turnOn());return;}s.loose=0;this.fly=null;this.open(s);this.k=1;}
  this.tiles=[];this.toks.forEach(q=>{if(q.g&&!q.got){q.got=q.g;q.wr=0;q.auto=1;}});this.at=-1;this.wr=0;this.mended(true);};
 g.finish=function(){if(this.over)return;this.over=1;this.cur=null;this.gust=0;S.speak(this.rt,[[HER,END]]);this.wait('bye',1.2,()=>{this.ph='end';this.rt.endRound();});};

 /* ---------- her fingers ---------- */
 g.inB=(b,x,y,m)=>x>=b.x-m&&x<=b.x+b.w+m&&y>=b.y-m&&y<=b.y+b.h+m;
 g.slipBox=function(s){const p=this.spots[s.i];return {x:p.x,y:p.y,w:this.sw,h:this.sh};};
 g.wets=function(){return this.wall.filter(s=>s.st==='wet'&&s.in>=1);};
 g.onDown=function(x,y){if(!this.live())return false;if(this.ph==='gust'){const f=this.fly;if(f&&Math.abs(x-f.x)<this.sw/2+12&&Math.abs(y-f.y)<this.sh/2+12){this.caught();return true;}return false;}
  if(this.ph==='wall'){const s=this.wets().find(q=>this.inB(this.slipBox(q),x,y,2));if(s){this.open(s);return true;}return false;}
  if(this.typing){const k=this.kb.find(q=>this.inB(q,x,y,1.9));if(k){this.arrows=false;this.key(k.id);return true;}return false;}
  const q=this.tiles.find(z=>!z.on&&this.inB({x:z.hx,y:z.hy,w:z.w,h:this.th},x,y,3));if(q){this.tap(q);return true;}return false;};
 g.onMove=function(){};g.onUp=function(){};
 g.targets=function(){if(!this.live())return [];if(this.ph==='gust'){const f=this.fly;return f?[{id:'fly',x:f.x-this.sw/2,y:f.y-this.sh/2,w:this.sw,h:this.sh}]:[];}if(this.ph==='wall')return this.wets().map(s=>Object.assign({id:'s'+s.i},this.slipBox(s)));if(this.typing)return this.kb.map(k=>({id:'k'+k.id,x:k.x,y:k.y,w:k.w,h:k.h}));return this.tiles.filter(q=>!q.on).map(q=>({id:'t'+q.i,x:q.hx,y:q.hy,w:q.w,h:this.th}));};
 g.pick=function(id){if(!this.live())return;if(id==='fly'){if(this.fly)this.caught();return;}if(id[0]==='s'){const s=this.wall[+id.slice(1)];if(this.ph==='wall'&&s&&s.st==='wet')this.open(s);}else if(id[0]==='k')this.key(id.slice(1));else{const q=this.tiles.find(z=>'t'+z.i===id);if(q&&this.ph==='fill')this.tap(q);}};

 /* ---------- the clockwork ---------- */
 g.left=function(){const l=S.left(this.rt);return l==null?1:l;};
 g.update=function(dt){const rt=this.rt,sp=Math.max(0.9,rt.speed());S.toastStep(this,dt);for(const k of['badT','shake','kdT'])if(this[k]>0)this[k]-=dt;
  if(/^(take|read|thank|back|gap|bye)$/.test(this.ph)&&rt.turn&&!rt.turn.done&&!(rt.talkT>0.05))rt.talkT=0.05;
  const e=1-Math.pow(0.0004,dt);for(const q of this.tiles){if(q.shake>0)q.shake-=dt;if(q.red>0)q.red-=dt;q.x+=(q.hx-q.x)*e;q.y+=(q.hy-q.y)*e;}
  /* the wind: a breath all the time, a gust now and then, stronger as the evening and the question go on */
  const lf=this.left(),pr=this.over?1:rt.progress();this.gT-=dt;if(this.gT<=0){this.gT=5+Math.random()*3-pr*2;this.gust=0.6;Sound.tone(150,0.7,'sine',0.025,230);}this.gust=Math.max(0,this.gust-dt*0.45);const want=0.16+pr*0.2+(1-lf)*0.5+this.gust;this.wind+=(want-this.wind)*Math.min(1,dt*3);this.night+=(pr-this.night)*Math.min(1,dt);
  if(this.over)this.wind*=1-dt;if(Math.random()<dt*this.wind*16)this.bits.push({x:660,y:this.top+Math.random()*190,v:190+this.wind*320,t:0,l:8+Math.random()*22,s:Math.random()*6});for(const b of this.bits){b.t+=dt;b.x-=b.v*dt;}this.bits=this.bits.filter(b=>b.x>-80);
  for(const s of this.wall){if(s.in<1)s.in=Math.min(1,s.in+dt*1.3);if(s.st==='done'&&s!==this.cur)s.doo=1;}
  if(this.fly){const f=this.fly;f.t+=dt;const k=Math.min(1,f.t/6.5);if(f.t<0.35){f.y=f.y0-f.t*30;}else if(f.land){const q=1-Math.pow(0.02,dt);f.x+=(Math.max(250,Math.min(500,f.x))-f.x)*q;f.y+=(Math.min(this.by+300,this.fl-this.sh/2-42)-f.y)*q;}else{const a=(f.t-0.35)*(1.05+this.level*0.12);f.x=320+(f.x0-320)*Math.cos(a)*1+Math.sin(a*2.3)*60*f.dir;f.y=f.y0+(this.by+236-f.y0)*k*k+Math.sin(a*2.9)*34*(1-k*0.7);f.x=Math.max(90,Math.min(552,f.x));f.y=Math.max(this.top+this.sh/2,Math.min(this.fl-this.sh/2-4,f.y));}if(k<1)this.gust=Math.max(this.gust,0.8);else f.land=1;}
  if(this.ph==='take'){this.k=Math.min(1,this.k+dt*3.4);if(this.k>=1){this.ph='fill';this.act=-0.2;}}
  if(this.ph==='back'){this.k-=dt*3;if(this.k<=0){this.k=0;this.cur=null;Sound.place();this.wait('gap',0.12,()=>this.turnOn());}}
  if(this.wr>0){this.wr-=dt;const G=this.gap();if(G&&G.wr<1){const n0=Math.floor(G.wr*G.got.length);G.wr=Math.min(1,G.wr+dt/(G.got.length*0.055));if(Math.floor(G.wr*G.got.length)>n0)this.scratch();if(G.wr<1)this.wr=Math.max(this.wr,0.02);}if(this.wr<=0)this.next1();}
  for(const q of this.toks||[])if(q.auto&&q.wr<1)q.wr=Math.min(1,q.wr+dt/(q.got.length*0.07));
  if(this.ph==='thank'&&this.cur&&this.cur.thanks){this.cur.doo=Math.min(1,(this.cur.doo||0)+dt*1.5);if(Math.random()<dt*14)this.scratch();}
  if(this.ph==='gap'){this.w-=dt*sp;if(this.w<=0){const f=this.then;this.then=null;if(f)f();else this.turnOn();}}
  else if(/^(read|thank|bye)$/.test(this.ph)){if(!(rt.talkT>0.06)){this.w-=dt*Math.min(1.2,sp);if(this.w<=0){const f=this.then;this.then=null;f&&f();}}}
  this.auto(dt);this.fin.step(dt);};
 /* self-play: the same finger */
 g.auto=function(dt){const rt=this.rt,f=this.fin;if(!rt.isAuto()){if(f.busy())f.stop();return;}if(f.busy()||!this.live()||this.badT>0.3)return;const demo=!!rt.turn.demo;this.act+=dt;const ty=this.ph==='fill'&&this.typing;if(this.act<(ty?0.05:demo?0.8:0.4))return;const v=demo?420:ty?900:760,on=b=>[[b.x+b.w/2,b.y+b.h/2,demo&&!ty?0.25:0.05]];
  if(this.ph==='gust'){const q=this.fly;if(q&&q.t>1.1){this.act=0;f.go([[q.x,q.y,0.02]],null,1400);}return;}this.act=0;
  if(this.ph==='wall'){const l=this.wets();if(!l.length)return;const s=l.find(q=>q.q.w===rt.turn.word.id)||l[0];this.plan={bad:!!(rt.auto&&rt.err&&!demo&&Math.random()<rt.err)};f.go(on(this.slipBox(s)),null,v);return;}
  const p=this.plan||(this.plan={bad:!!(rt.auto&&rt.err&&!demo&&Math.random()<rt.err)}),G=this.gap();if(!G)return;
  if(ty){const w=norm(G.g),n=this.typed.length;let k;if(p.bad&&n>2){k='ok';p.bad=false;}else if(p.bad)k=n===1?'x':'z';else k=norm(this.typed)!==w.slice(0,n)?'<':w[n]||'ok';const b=this.kb.find(q=>q.id===k);if(b)f.go(on(b),null,v);return;}
  const l=this.tiles.filter(q=>!q.on),oks=this.oks(),q=p.bad&&l.find(z=>oks.indexOf(norm(z.s))<0)||l.find(z=>oks.indexOf(norm(z.s))>=0);p.bad=false;if(q)f.go(on({x:q.hx,y:q.hy,w:q.w,h:this.th}),null,v);};

 /* ---------- the picture ---------- */
 const line=(c,pts,p,w,col)=>{let n=0;for(let i=1;i<pts.length;i++)n+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);let left=n*p;c.strokeStyle=col;c.lineWidth=w;c.lineJoin=c.lineCap='round';c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length&&left>0;i++){const a=pts[i-1],b=pts[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.min(1,left/(d||1));c.lineTo(a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k);left-=d;}c.stroke();c.lineWidth=1;c.lineCap='butt';c.lineJoin='miter';};
 const doodle=(c,kind,x,y,k,p,col)=>{const l=DOO[kind]||DOO.heart;c.save();c.translate(x,y);c.scale(k,k);l.forEach((q,i)=>{const a=Math.max(0,Math.min(1,p*l.length-i));if(a>0)line(c,q,a,2.2/Math.max(0.8,k),col);});c.restore();};
 /* a blue smudge where a word was: the same one every time for the same place */
 const smudge=(c,x,y,w,h,seed,a)=>{const r=i=>{const q=Math.sin(seed*37.7+i*91.3)*43758.5;return q-Math.floor(q);};c.fillStyle=WET;for(let j=0;j<3;j++){c.globalAlpha=(a||1)*[0.2,0.26,0.3][j];c.beginPath();const n=16;for(let i=0;i<=n;i++){const q=i/n*6.2832,f=1-j*0.2+(r(i%n+j*20)-0.5)*0.34,X=x+w/2+Math.cos(q)*w/2*f*1.06,Y=y+h/2+Math.sin(q)*h/2*f*1.15;i?c.lineTo(X,Y):c.moveTo(X,Y);}c.fill();}c.globalAlpha=(a||1)*0.35;for(let i=0;i<w/9;i++){R(c,x+4+i*9+r(i+50)*4,y+h*0.3+r(i+70)*h*0.3,5,2,'#33598f');R(c,x+3+i*9+r(i+80)*5,y+h*0.75+r(i+90)*4,2,3+r(i+95)*6,WET);}c.globalAlpha=1;};
 /* the paper: a café order slip, its lower corner lifting in the wind */
 g.paper=function(c,w,h,o){const cu=o.curl||0;c.fillStyle='rgba(42,18,6,0.26)';c.fillRect(3+cu*0.3,4+cu*0.25,w,h);c.beginPath();c.moveTo(0,0);c.lineTo(w,0);c.lineTo(w,h-cu);c.lineTo(w-cu,h);c.lineTo(0,h);c.closePath();c.fillStyle='#ffeeb5';c.fill();c.strokeStyle='#a8741c';c.lineWidth=1.2;c.stroke();c.lineWidth=1;R(c,1,1,w-2,o.big?13:8,'#f5d276');for(let i=5;i<w-6;i+=7)R(c,i,o.big?6:4,3,1.2,'#d9a63a');
  if(!o.big||o.rows)for(let y=o.ly||30;y<h-6;y+=o.lh||15)R(c,7,y,w-14-(y>h-cu-6?cu:0),1,'#ecd48e');if(cu>1){c.beginPath();c.moveTo(w-cu,h);c.lineTo(w,h-cu);c.lineTo(w-cu*0.95,h-cu*0.9);c.closePath();c.fillStyle='#e3c06a';c.fill();c.strokeStyle='#a8741c';c.stroke();}
  for(let i=0;i<4;i++){const q=(o.seed||1)*17.3+i*7.7,x=(q*13)%w,y=(q*29)%h;c.globalAlpha=0.10;c.fillStyle='#7a5a1c';c.beginPath();c.ellipse(x,Math.max(16,y),9+i*2,6,0,0,7);c.fill();c.globalAlpha=1;}};
 g.pin=function(c,x,y,col){c.globalAlpha=0.3;R(c,x+1,y+5,6,3,'#2a1206');c.globalAlpha=1;step(c,x-5,y-5,10,10,'#7a1f18');step(c,x-4,y-4,8,8,col||'#e0483c');R(c,x-2,y-3,3,2,'#ffb9a8');};
 g.swing=function(i,t){return Math.sin(t*(2.1+this.wind*2.2)+i*1.7)*(0.008+this.wind*0.06)+this.wind*0.035;};
 g.small=function(c,s,t){const p=this.spots[s.i],w=this.sw,h=this.sh,who=WHO[s.q.n],f=this.fly&&this.fly.s===s?this.fly:null;if(s===this.cur||s.in<=0&&s.in>-1&&!f)return;const k=Math.max(0,Math.min(1,s.in)),e=k*(2-k),cu=6+Math.max(0,Math.sin(t*3.1+s.i*2)*this.wind*16);
  let X=p.x+w/2+(1-e)*480,Y=p.y+5-Math.sin(e*3.14)*50,a=this.swing(s.i,t)+(1-e)*1.4;if(f){X=f.x;Y=f.y-h/2+5;a=f.land?-0.06:Math.sin(f.t*4)*0.22;}c.save();c.translate(X,Y);c.rotate(a);c.translate(-w/2,-5);this.paper(c,w,h,{curl:cu,seed:s.i+s.q.q.length,ly:h>100?36:32,lh:h>100?18:16});
  const rs=rowsOf(c,s.q.q,14,w-14),lh=h>100?18:16;rs.slice(0,3).forEach((r,i)=>text(c,r,8,(h>100?25:22)+i*lh,14,who[1]));
  if(s.st==='done'){if(s.thanks!==false)doodle(c,who[2],w-52,h-40,0.9,1,who[1]);P.tick(c,9,h-22,1.7,GREEN);}
  else{const y=h-23;R(c,8,y+9,16,1.6,LEAD);R(c,12,y+5,8,1.6,LEAD);smudge(c,28,y-1,w-54,15,s.i+s.q.a.length,1);R(c,w-20,y+8,10,1.6,LEAD);}
  c.restore();if(!f&&k>=1)this.pin(c,p.x+w/2,p.y+4);
  if(s.st==='wet'&&k>=1&&!f&&this.ph==='wall'&&!this.cur){const j=Math.abs(Math.sin(t*3+s.i))*3;step(c,p.x+w-13,p.y-6-j,17,17,INK);step(c,p.x+w-12,p.y-5-j,15,15,GOLD);text(c,'?',p.x+w-4.5,p.y+2.5-j,17,RED,'center','J');}};
 /* the slip in her hand: her words flow round the washed ones */
 g.bigSlip=function(c,t){const s=this.cur,b=this.big,q=s.q,k=this.k*this.k*(3-2*this.k),rt=this.rt,sw=this.sw,sh=this.sh,f=this.from,w=sw+(b.w-sw)*k,h=sh+(b.h-sh)*k,x=f.x+(b.x-f.x)*k+(this.shake>0?Math.sin(this.shake*46)*4:0),y=f.y+(b.y-f.y)*k,lf=this.left(),calm=/^(read|thank|back)$/.test(this.ph),who=WHO[q.n]||['Chloe',LEAD,'heart',''];
  c.save();c.translate(x+w/2,y+4);c.rotate(Math.sin(t*(2.4+this.wind*3))*(0.004+(calm?0:this.wind*0.012))*k);c.translate(-w/2,-4);this.paper(c,w,h,{curl:8+Math.max(0,Math.sin(t*4))*this.wind*(calm?6:20),seed:q.q.length,big:1});
  if(k<0.6){c.restore();return;}c.save();c.beginPath();c.rect(0,0,w,h);c.clip();
  /* the damp comes in from the edge while the time goes */
  if(!calm&&rt.turn&&rt.turn.clock&&lf<0.98){const d=(1-lf);c.fillStyle=WET;for(let j=0;j<3;j++){c.globalAlpha=0.10;const r=(60+d*250)*(1-j*0.16);c.beginPath();for(let i=0;i<=20;i++){const q1=3.14+i/20*1.58,m=1+Math.sin(i*2.3+j)*0.06;c.lineTo(w+20+Math.cos(q1)*r*m,h+14+Math.sin(q1)*r*0.6*m);}c.lineTo(w+20,h+14);c.fill();}c.globalAlpha=1;}
  c.restore();
  const big=h>150,z=big?25:22,lh=z+9,pad=18,W=w-pad*2,y1=big?36:30;text(c,s.own?q.q:q.q,pad,y1,big?20:18,who[1]);if(!s.own){const nm=who[0],nw=textW(c,nm,15);text(c,nm,w-pad-nw,y1,15,who[1]);R(c,w-pad-nw-13,y1-1,8,1.6,who[1]);}R(c,pad,y1+13,W,1.2,'#e3c06a');
  /* measure, then write */
  const act=this.at,items=this.toks.map((o,i)=>{if(!o.g)return {o,w:textW(c,o.t,z)};const pre=textW(c,o.pre||'',z),post=textW(c,o.post||'',z);let m;if(o.got&&o.wr>=0&&!(i===act&&this.typing&&o.wr<1))m=textW(c,o.got,z);else if(this.typing){const tx=i===act?this.typed:o.g[0],n=this.dots?o.g.length:0;m=Math.max(textW(c,tx,z)+(i===act?16:0),n?n*z*0.58:92);}else m=Math.max(84,textW(c,o.g,z)+16);return {o,w:pre+m+post,pre,m,post};}),sp=textW(c,' ',z)+1,rows=[[]];let X=0;items.forEach(it=>{if(X&&X+it.w>W){rows.push([]);X=0;}it.x=X;rows[rows.length-1].push(it);X+=it.w+sp;});
  const y0=y1+13+(h-y1-13)/2-(rows.length-1)*lh/2-(s.thanks?0:0)-(big?4:1);let pn=null;
  rows.forEach((r,j)=>r.forEach(it=>{const o=it.o,yy=y0+j*lh,x0=pad+it.x;if(!o.g){text(c,o.t,x0,yy,z,LEAD);return;}if(o.pre)text(c,o.pre,x0,yy,z,LEAD);const gx=x0+it.pre,i=this.toks.indexOf(o);if(o.post)text(c,o.post,gx+it.m,yy,z,LEAD);
   if(o.got){const n=Math.ceil(o.got.length*(o.wr==null?1:o.wr)),tx=o.got.slice(0,n);if(o.wr<1)smudge(c,gx-3,yy-z*0.5,it.m+6,z,i+3,1-o.wr);R(c,gx,yy+z*0.55,it.m,2,o.auto?'#e8743a':'#5fbf8a');text(c,tx,gx,yy,z,o.auto?'#b0452f':'#1f6b4f');if(o.wr<1)pn=[gx+textW(c,tx,z),yy];return;}
   const on=i===act;smudge(c,gx-3,yy-z*0.52,it.m+6,z+2,i+3,on?0.62:1);
   if(this.typing){const tx=on?this.typed:o.g[0];text(c,tx,gx,yy,z,on?LEAD:'#5f7fae');const tw=textW(c,tx,z);if(this.dots)for(let n=tx.length;n<o.g.length;n++)R(c,gx+tw+3+(n-tx.length)*z*0.52,yy+z*0.34,z*0.34,2,LEAD);else R(c,gx,yy+z*0.55,it.m,1.6,LEAD);if(on)pn=[gx+tw+2,yy];}else if(on)pn=[gx+8,yy];
   if(on){this.gx={x:x+gx+it.m/2,y:y+yy-10};if(this.badT>0){const bw=textW(c,this.badW,17)+14,bx=Math.max(4,Math.min(w-bw-4,gx+it.m/2-bw/2));panel(c,bx,yy-z-13,bw,24,'#ffe0d6',{line:'#a8473c',foot:'#d9a596'});text(c,this.badW,bx+7,yy-z-2,17,'#c2261c');R(c,bx+7,yy-z-1,bw-14,2,'#c2261c');}}}));
  if(s.thanks&&!s.own&&/^(read|thank|back)$/.test(this.ph)&&(s.doo>0)){const dk=big?1.35:1.05,dx=w-pad-48*dk,dy=h-8-36*dk-(rows.length>1&&!big?0:2);doodle(c,who[2],dx,dy,dk,s.doo,who[1]);const tx=who[3].slice(0,Math.ceil(who[3].length*Math.min(1,s.doo*1.6)));text(c,tx,dx-8-textW(c,who[3],16),h-18,16,who[1]);}
  if(s.own&&/^(read|thank|back)$/.test(this.ph)&&s.thanks)doodle(c,'heart',w-pad-52,h-46,1,s.doo||0,'#c0392b');
  c.restore();this.pin(c,x+w/2,y+3,s.own?'#2f9e68':0);
  if(this.badT>0&&this.gx)this.penTo=[this.gx.x+110,this.gx.y+40];else if(pn&&/^(fill|read)$/.test(this.ph)){this.penTo=[x+pn[0],y+pn[1]+8];}else if(this.ph==='thank'&&s.thanks&&s.doo<1&&!s.own)this.penTo=[x+w-60+Math.sin(t*17)*16,y+h-26+Math.cos(t*13)*10];else this.penTo=null;};
 g.pencil=function(c,t){const p=this.pen,q=this.penTo||[600,this.fl+60];p.x+=(q[0]-p.x)*0.35;p.y+=(q[1]-p.y)*0.35;if(!this.cur||p.y>this.fl+40)return;const j=this.wr>0?Math.sin(t*50)*1.4:Math.sin(t*3)*0.8;c.save();c.translate(Math.round(p.x+1),Math.round(p.y+j-4));c.rotate(-0.72);
  R(c,0,-4,7,8,INK);R(c,2,-2,6,5,'#f0d2a0');R(c,0,-1,3,2,LEAD);R(c,7,-5,46,10,INK);R(c,8,-4,44,3,'#8fdcd2');R(c,8,-1,44,3,'#2b8f94');R(c,8,2,44,2,'#1d6166');R(c,52,-5,6,10,INK);R(c,53,-4,4,8,'#d9d4c8');R(c,57,-5,9,10,INK);R(c,58,-4,7,8,'#ec7a8a');c.restore();};
 g.room=function(c,t){const im=pic(BG),v=this.rt.vw,l=-v.l,W=v.W,by=this.by;R(c,l,0,W,v.H,'#3a2a22');if(!im)return;const s=Math.ceil(Math.max(v.l,v.r)),row=(sy,h,dy)=>{c.drawImage(im,0,sy,640,h,0,dy,640,h);if(s>0){c.save();c.scale(-1,1);c.drawImage(im,0,sy,s,h,0,dy,s,h);c.drawImage(im,640-s,sy,s,h,-640-s,dy,s,h);c.restore();}};
  for(let y=by-20;y>-20;y-=20)row(1,20,y);for(let y=by+360;y<v.H;y+=12)row(348,12,y);row(0,360,by);
  /* the rain outside, thinner as the evening goes; at the end the moon */
  c.save();c.beginPath();c.rect(40,by+52,76,50);c.rect(40,by+106,76,60);c.clip();const dry=this.night;if(dry>0.55||this.over){const a=Math.min(1,(dry-0.55)*3)+(this.over?0.4:0);c.globalAlpha=Math.min(1,a);c.fillStyle='#fff3c4';c.beginPath();c.arc(98,by+68,8,0,7);c.fill();c.globalAlpha=Math.min(0.5,a*0.5);for(let i=0;i<5;i++)R(c,88+((i*7)%16),by+136+i*5,10+((i*5)%9),1.4,'#fff3c4');c.globalAlpha=1;}
  c.globalAlpha=0.6*(1-dry*0.85)*(this.over?0.2:1);for(let i=0;i<26;i++){const q=(t*(1.5+(i%5)*0.15)+i*0.137)%1;R(c,44+(i*29)%84-q*14*(0.6+this.wind),by+46+q*130,1,8,'#cfe4f4');}c.globalAlpha=1;c.restore();};
 g.light=function(c,t){const v=this.rt.vw,by=this.by,a=0.1+this.night*0.2;c.globalAlpha=a;R(c,-v.l,0,v.W,v.H,'#14204a');c.globalAlpha=1;const fl=1+Math.sin(t*9)*0.012*(1+this.wind*3)+Math.sin(t*2.3)*0.01;c.fillStyle='#ffd98a';for(const [r,k]of[[230,0.05],[165,0.06],[105,0.07],[58,0.10]]){c.globalAlpha=k*(1+this.night);c.beginPath();c.ellipse(64,by+232,r*fl*1.15,r*fl,0,0,7);c.fill();}c.globalAlpha=1;};
 g.keys=function(c,t){const G=this.gap(),w=G?G.g.replace(/'/g,'').toLowerCase():'',nx=this.lit&&G?(norm(this.typed)===w.slice(0,this.typed.length)?w[this.typed.length]:'<'):null,rdy=this.typed.length>1;c.globalAlpha=0.5;R(c,-this.rt.vw.l,this.kt-5,this.rt.vw.W,this.rt.vw.H,'#1c120c');c.globalAlpha=1;
  for(const k of this.kb){const d=this.kd===k.id&&this.kdT>0?2:0,lit=nx===k.id&&Math.sin(t*7)>-0.4,ok=k.id==='ok';panel(c,k.x,k.y+d,k.w,k.h,ok?(rdy?GREEN:'#8d8a7c'):lit?GOLD:'#fff8e6',ok?{lip:rdy?'#a6ecc0':'#bdb9a8',foot:rdy?'#1c5c49':'#66645a'}:lit?{line:'#c9740c',foot:'#d99a1c'}:{});const x=k.x+k.w/2,y=k.y+d+k.h/2-2;if(ok)text(c,'Done',x,y,22,'#fff','center','J');else if(k.id==='<'){for(let i=0;i<8;i++)R(c,x-13+i,y-i*1,1.4,i*2+1,INK);R(c,x-5,y-3,18,7,INK);}else text(c,k.id,x,y-1,22,INK,'center');}};
 g.tile=function(c,q,t){if(q.on||q.y>this.fl+6)return;const lit=this.lit&&this.gap()&&norm(q.s)===norm(this.gap().g),x=q.x+(q.shake>0?Math.sin(q.shake*46)*4:0),y=q.y-(lit?Math.abs(Math.sin(t*5))*3:0);panel(c,x,y,q.w,this.th,q.red>0?'#f3d9cd':lit?'#fff0a0':'#fffdf4',q.red>0?{line:'#a8473c',foot:'#d9a596'}:lit?{line:'#c9740c',foot:'#e5b43a'}:{});text(c,q.s,x+q.w/2,y+this.th/2-2,this.tz,q.red>0?'#c2261c':LEAD,'center');};
 g.draw=function(c,t){const rt=this.rt;this.room(c,t);if(!this.spots)return;for(const s of this.wall)if(!(this.fly&&this.fly.s===s))this.small(c,s,t);
  if(this.mine&&!(this.cur&&this.cur.own)){c.save();c.translate(76,this.by+134);c.rotate(this.swing(8,t));this.paper(c,74,42,{curl:6,seed:3});c.translate(-0,0);for(let i=0;i<2;i++)R(c,8,18+i*9,42-i*8,2,LEAD);doodle(c,'heart',46,14,0.5,1,'#c0392b');c.restore();this.pin(c,113,this.by+138,'#2f9e68');}
  this.light(c,t);
  for(const b of this.bits){c.globalAlpha=0.35*Math.min(1,b.t*3);R(c,b.x,b.y+Math.sin(b.t*4+b.s)*5,b.l,1.3,'#fff');}c.globalAlpha=1;
  if(this.fly)this.small(c,this.fly.s,t);
  if(this.cur){const a=0.42*this.k;c.globalAlpha=a;R(c,-rt.vw.l,0,rt.vw.W,rt.vw.H,'#14102a');c.globalAlpha=1;this.bigSlip(c,t);if(this.ph==='fill'||this.ph==='take'){if(this.typing)this.keys(c,t);else this.tiles.forEach(q=>this.tile(c,q,t));}this.pencil(c,t);}
  const say=this.ph==='gust'&&this.fly?(this.fly.land?'It fell down. Pick it up!':'The wind! Catch your slip!'):this.ph==='wall'?(this.good<2?'Take a wet slip!':''):'';if(say){const w=textW(c,say,18)+28;panel(c,320-w/2,this.fl-38,w,30,'#fff8d6');text(c,say,320,this.fl-24,18,INK,'center');}
  if(this.over){const w=textW(c,END,20)+40,y=this.fl-50;panel(c,320-w/2,y,w,38,'#ffeeb5',{line:'#a8741c',foot:'#e3c06a'});text(c,END,320,y+18,20,LEAD,'center');}
  S.toastDraw(c,this,320,(this.typing?this.kt:this.tyy)-34);this.fin.draw(c);};
 /* what the count in the top bar counts: a slip */
 g.countPic=(c,x,y)=>{step(c,x+2,y+3,16,18,INK);R(c,x+3,y+4,14,15,'#ffeeb5');R(c,x+3,y+4,14,3,'#f5d276');R(c,x+5,y+10,9,1.5,LEAD);R(c,x+5,y+14,6,1.5,LEAD);step(c,x+7,y,6,6,'#e0483c');};
 /* every line this game can say, for the voice builder (tools/minigame-lines.js) */
 g.allLines=function(){return T.map(q=>[HER,plain(q.a)]).concat(FIN.map(s=>[HER,s]),[[HER,END]]);};
 g._T=T;
 return g;
});
})();
