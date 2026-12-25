/* EnglishTown: the town, the day, the shops and the saved game. */
(function(){
const D=window.DATA,UI=window.UI,Games=window.Games,$=id=>document.getElementById(id);
// The world is drawn by js/core/ (view, town, rooms, actors, world) on a 640x360 canvas. Positions here stay in map units: 16 per tile, 320x180 on screen.
const W=320,H=180,T=16,cv=$('cv'),c=View.init(cv),K='#2b2b2b',prompt=$('prompt');
const R=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x|0,y|0,w,h)};
function txt(s,x,y,col,size){c.font=(size||8)+'px "Press Start 2P",monospace';c.textAlign='center';c.textBaseline='middle';c.fillStyle=col||'#fff';c.fillText(s,x|0,y|0)}
// the game's day turns at 4 a.m., like the word memory's night (js/core/memory.js dayKey; break test 2, A2)
const today=()=>{if(window.Memory&&Memory.dayKey)return Memory.dayKey();const d=new Date(Date.now()-4*3600000);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};

/* ---------- saved game ---------- */
const SAVE='englishtown.save.v1';
const fresh=()=>({v:1,day:1,phase:'new',visit:0,known:{},vis:{},mistakes:[],lost:[],hp:5,coins:0,stars:0,todayWords:[],todayStars:0,owned:[],worn:[],napDate:'',finished:false,name:'',lang:'',testDone:0,textDone:0,missionDone:0,log:[],carry:false,pickDone:0,diary:{},mem:{},jobs:{},seen:{},capsules:{},capsulePrize:{},wish:'',errand:null,month:1,past:{},story:{},look:null,looks:[]});// look, looks: dress-up (game/dress/looks.js repairs them)
let S=fresh();
// Word memory (js/core/memory.js): only its own field is written while a visit runs, so a half-played visit is never saved.
if(window.Memory)Memory.attach({S:()=>S,day:()=>window.Levels?Levels.yearDay(S.day):S.day,save:()=>{try{const j=JSON.parse(localStorage.getItem(SAVE)||'null');if(j&&typeof j==='object'&&j.v===1){j.mem=S.mem;localStorage.setItem(SAVE,JSON.stringify(j));if(window.SaveWarn)SaveWarn.ok()}}catch(e){if(window.SaveWarn)SaveWarn.fail()}}});
// The save's month picks the live level (levels/levels.js) before the save is repaired, so its days fit that month.
function load(){let j=null;try{j=JSON.parse(localStorage.getItem(SAVE)||'null')}catch(e){}
 if(window.Levels)Levels.use(j&&typeof j==='object'?j.month:1);
 try{if(j&&typeof j==='object'&&j.v===1)S=repair(j)}catch(e){console.warn('Save could not be read, starting fresh.',e)}
 ET.loaded=true;// her save is read: from here on it may be written
 if(!S.past||typeof S.past!=='object'||Array.isArray(S.past))S.past={};
 const lv=window.Levels?Levels.live():1;if(lv>(S.month|0||1)&&window.Levels){Levels.start(S,lv);save()}S.month=lv}
// A damaged or hand-edited save must never stop the game: keep what makes sense, reset the rest.
function repair(j){const s=Object.assign(fresh(),j),f=fresh(),N=D.DAYS.length,isW=id=>!!D.WORDS[id],isI=id=>D.ITEMS.some(it=>it.id===id);
 const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x),num=(x,a,b,d)=>Number.isFinite(x)?Math.max(a,Math.min(b,Math.floor(x))):d,
  list=(x,ok)=>Array.isArray(x)?[...new Set(x.filter(ok))]:[];
 s.day=num(s.day,1,N,1);s.visit=num(s.visit,0,3,0);if(!['new','tasks','nap','asleep'].includes(s.phase))s.phase='new';
 if(s.phase==='tasks'&&s.visit>2&&!(s.free&&s.day>=N))s.phase='nap';// free: the year is over and the street is hers (newYear)
 const kn={};if(obj(s.known))for(const id in s.known)if(isW(id))kn[id]=1;s.known=kn;s.vis=obj(s.vis)?s.vis:{};
 s.mistakes=list(s.mistakes,isW);s.todayWords=list(s.todayWords,isW);s.owned=list(s.owned,isI);s.worn=list(s.worn,id=>s.owned.includes(id));
 const spots=new Set();s.lost=(Array.isArray(s.lost)?s.lost:[]).filter(l=>obj(l)&&isW(l.w)&&Number.isInteger(l.s)&&l.s>=0&&l.s<SPOTS.length&&!spots.has(l.s)&&spots.add(l.s)).slice(0,6);
 s.log=Array.isArray(s.log)?s.log.filter(obj):[];s.hp=num(s.hp,1,5,f.hp);s.coins=num(s.coins,0,1e6,0);s.stars=num(s.stars,0,1e6,0);s.todayStars=num(s.todayStars,0,99,0);
 s.testDone=num(s.testDone,0,N,0);s.pickDone=num(s.pickDone,0,N,0);s.textDone=num(s.textDone,0,N,0);s.missionDone=num(s.missionDone,0,N,0);
 {const dy={};if(obj(s.diary))for(const d in s.diary){const e=s.diary[d],n=+d;if(obj(e)&&Number.isInteger(n)&&n>=1&&n<=N)dy[n]={date:typeof e.date==='string'?e.date:'',words:list(e.words,isW),stars:num(e.stars,0,99,0),line:typeof e.line==='string'?e.line:'',heard:e.heard===true,night:typeof e.night==='string'?e.night.slice(0,40):''}}s.diary=dy}
 s.mem=window.Memory?Memory.repair(s.mem):(obj(s.mem)?s.mem:{});s.name=typeof s.name==='string'?s.name.replace(/[<>]/g,'').trim().slice(0,20):'';s.lang=(window.HelpLang?HelpLang.ids():['zh','en']).includes(s.lang)?s.lang:'';s.at=obj(s.at)&&typeof s.at.s==='string'&&Number.isFinite(s.at.x)&&Number.isFinite(s.at.y)?s.at:null;s.napDate=typeof s.napDate==='string'?s.napDate:'';s.finished=s.finished===true||(s.phase==='asleep'&&s.day>=N);return s}
// Where she is standing is saved too, so closing or refreshing the game puts her back in the same place.
const here=()=>({s:G.scene,x:Math.round(P.x),y:Math.round(P.y),d:P.dir,p:G.place||''});
// a failed save shows a red strip at the top (ui/parts/savewarn.js; break test 2, B2: storage full was silent)
// Nothing is written before her save has been read: on the start screen S is still an empty one, and a part that saved then
// (the calendar, the town's little events when she switched to another app) put it over hers (22 Dec; checks/startsave.js)
function save(){if(!window.ET||!ET.loaded)return;try{S.at=here();localStorage.setItem(SAVE,JSON.stringify(S));if(window.SaveWarn)SaveWarn.ok();if(window.SaveCopy&&!window.TEST)SaveCopy.put(SAVE)}catch(e){if(window.SaveWarn)SaveWarn.fail()}}// SaveCopy: a second copy in IndexedDB (js/core/savecopy.js)
// Only her place is written here, so a half-played shop visit is never saved by accident.
function savePlace(){try{const j=JSON.parse(localStorage.getItem(SAVE)||'null');if(!j||typeof j!=='object')return;const a=here(),b=j.at||{};if(a.s===b.s&&a.x===b.x&&a.y===b.y)return;j.at=a;localStorage.setItem(SAVE,JSON.stringify(j));if(window.SaveWarn)SaveWarn.ok();if(window.SaveCopy&&!window.TEST)SaveCopy.put(SAVE)}catch(e){if(window.SaveWarn)SaveWarn.fail()}}
function restorePlace(){const a=S.at;if(!a)return;try{const room=B.some(b=>b.id===a.s&&b.open);if(a.s!=='out'&&!room)return;
  // a street spot saved in another place, or on the old small street (no place), is not used: she starts at her door
  if(a.s==='out'&&(a.p||'')!==(G.place||''))return;
  if(!World.free(a.s,a.x,a.y)||(room&&Rooms.atExit(a.x,a.y)))return;G.scene=a.s;P.x=a.x;P.y=a.y;if(['up','down','left','right'].includes(a.d))P.dir=a.d}catch(e){}}
const G={scene:'home',busy:false};
const P={x:112,y:140,step:0,dir:'down',moving:false};
const keys={};let target=null;

/* ---------- markers over the world (map units) ---------- */
const pulse=()=>Math.floor(performance.now()/400)%2;
function bubble(x,y,col){y-=pulse();R(x-5,y-6,10,11,K);R(x-4,y-5,8,9,col||'#ffd43b');R(x-1,y-4,2,4,K);R(x-1,y+1,2,2,K)}
// The quest arrow just above a person's head, at the size they are drawn here (painted rooms draw people 1.6x or 1.75x:
// at y-36 it sat on his eyes at home, realism review #9). The door arrow hides while she stands on the doormat under it.
function overHead(fy){const sc=G.scene==='out'?1:(Rooms.scaleOf?Rooms.scaleOf(G.scene):1);return fy-Math.round(32*sc)-4}
function exitArrow(){if(Math.abs(P.x-160)<28&&P.y>Rooms.EXIT_Y-34)return;arrow(160,Rooms.EXIT_Y-6)}
function arrow(x,y){y+=pulse()*2;R(x-3,y-12,6,7,K);R(x-2,y-11,4,6,'#ffd43b');for(let i=0;i<5;i++){R(x-5+i,y-5+i,10-2*i,1,K)}for(let i=0;i<4;i++)R(x-3+i,y-5+i,6-2*i,1,'#ffd43b')}

/* ---------- outdoor world (js/core/town.js draws it) ---------- */
const OW=40,OH=22;
const B=Town.B,DRIVER=Town.DRIVER,BF=Town.BF;
// Doors are shut at night, except home.
Town.isOpen=b=>!!b.open&&(!night()||b.id==='home'||lateOpen(b.id));
const SPOTS0=[[10,9],[19,9],[26,10],[33,9],[22,13],[9,13],[16,14],[30,14],[35,13],[2,10]];
const SPOTS=new Proxy(SPOTS0,{get:(a,k)=>{const L=(window.Town&&Town.lost)||a;return k==='length'?L.length:L[k]}});
function sparkle(x,y){const p=pulse();R(x-1,y-5+p,2,10-2*p,'#ffd43b');R(x-5+p,y-1,10-2*p,2,'#ffd43b');R(x-1,y-1,2,2,'#fff')}

/* ---------- rooms (js/core/rooms.js draws them; walking out of the doorway at the bottom leaves) ---------- */
// The furniture names she sees on the E prompt in her room.
const FURN_NAME={'wardrobe':'Wardrobe','makeup-desk':'Make-up desk','hat-stand':'Hat stand','bag-hooks':'Bag hooks','shoe-rack':'Shoe rack'};

/* ---------- quest and HUD ---------- */
// target: where the arrow points; stop: today's lesson place. They differ only while today's errand is on (jobs/errand.js).
function quest(){if(S.free&&S.phase==='tasks'&&S.visit>2)return{text:'Happy New Year! Old Street is all yours.',pic:'🌞'};
 if(S.phase==='tasks'){const id=dayList()[S.visit],sh=D.SHOPS[id],er=window.Errand&&Errand.quest(id);if(er)return Object.assign({stop:id},er);return{text:(window.Levels&&Levels.why&&Levels.why(id,S.day))||sh.go,pic:sh.goPic,target:id,stop:id}}
 if(S.phase==='nap'){const pq=window.PickUp&&PickUp.quest(S);if(pq)return pq}// his evening: "Pick Daniel up", or home alone (ui/parts/pickup.js)
 if(S.phase==='nap')return S.carry?{text:"Let's go home. Time to sleep!",pic:'🏠',target:'home',say:"Let's go home."}:{text:"Find him. Let's go home together!",pic:'❤️',target:'bf',say:"Let's go home."};
 if(S.phase==='asleep')return S.finished?{text:monthName()+': clear!',pic:'🏆'}:{text:'See you tomorrow!',pic:'🌙'};return{text:'Good morning!',pic:'🌞'}}
function hud(){$('hp').textContent=S.hp;$('co').textContent=S.coins;$('st').textContent=S.stars;$('dy').textContent='Day '+S.day+'/'+D.DAYS.length;
 $('pl').textContent=G.scene==='out'?((window.Places&&Places.areaAt(Math.floor(P.x/T),Math.floor(P.y/T))||{}).name||Town.title||'Old Street'):UI.nice(((b=>b?b.word||b.name:'')(B.find(b=>b.id===G.scene))));const q=quest();$('quest').textContent=q.text;$('quest-pic').textContent=q.pic||''}
function tellQuest(){const q=quest();hud();return Snd.say(q.say||q.text)}
// Runs one piece of the game from start to end; walking waits until it is over.
// After a talk ends, the same person (or thing) can't be started again for 5 s (Daniel's playtest, 18 Dec: the E that
// closed the last line, pressed once more, started the whole talk again). Other people and doors answer at once.
const COOL_MS=5000,coolKey=t=>G.scene+'|'+t.label;
async function run(fn){if(G.busy)return;G.busy=true;prompt.style.display='none';/* or the last label stays on the screen in between: "Welcome arch" over their bed (July) */const a=G.acted,who=a&&performance.now()-a.t<500?coolKey(a.k):'';G.acted=null;for(const k in keys)keys[k]=false;try{await fn()}catch(e){console.error(e)}finally{Snd.voice=null;G.busy=false;UI.close();save();hud();if(who)G.cool={k:who,t:performance.now()}}}

/* ---------- the day ---------- */
const known=()=>Object.keys(S.known);
function miss(ids){ids.forEach(id=>{if(!S.mistakes.includes(id))S.mistakes.push(id)})}
function addLost(id){if(S.lost.some(l=>l.w===id)||S.lost.length>=6)return;const free=SPOTS.map((_,i)=>i).filter(i=>!S.lost.some(l=>l.s===i));S.lost.push({w:id,s:free[Math.floor(Math.random()*free.length)]})}
// Mistakes first, then what the word memory says is due. A mastered word is never asked again (only his morning check-ups).
function reviewWords(n){if(window.Memory){const m=S.mistakes.filter(id=>S.known[id]&&!Memory.mastered(id));return Games.shuffle(m).concat(Memory.pool(n,{}).filter(id=>!m.includes(id))).slice(0,n)}const m=S.mistakes.filter(id=>S.known[id]),rest=Games.shuffle(known().filter(id=>!m.includes(id)));return Games.shuffle(m).concat(rest).slice(0,n)}
async function beginDay(){G.scene='home';P.x=112;P.y=140;hud();if(window.Snippets&&Snippets.load)Snippets.load();
 // the month's story screen, once, on its first morning (ui/parts/story.js, plans/story.md)
 if(window.Story)await Story.open();
 await UI.say('Day '+S.day,S.name?'Good morning, '+S.name+'!':'Good morning!','nar','🌞');
 if(S.day===1&&!known().length)Alive.walkHint();
 // back after three or more days: a friend at the door and no morning quiz today (life/welcome.js)
 if(window.Welcome&&Welcome.due()){await Welcome.play();S.testDone=S.day;save();hud()}
 // from February: the rent, told on the first morning, reminded when it is close (life/rent.js)
 if(window.Rent)await Rent.morning();
 if(window.Cooking)await Cooking.morning();
 if(S.day>1&&S.testDone<S.day){const mo=window.Memory?Memory.morning(5):null,ws=mo?mo.checks.concat(mo.words):reviewWords(5);let ok=0;
  if(window.Lessons){const r=await Lessons.morning(ws,{known:known()});S.coins+=r.score;r.missed.forEach(w=>{miss([w]);addLost(w)});S.testDone=S.day;save();hud();if(!r.none){const out=Lessons.away&&Lessons.away(S.day);await UI.say(out?'':CONFIG.boyfriendName,r.score===r.total?'Very good!':'Good!',out?'nar':'bf',r.score===r.total?'🌟':'👍')}}
  else{for(let i=0;i<ws.length;i++){const r=await Games.pickRound({title:'Morning test',count:(i+1)+'/'+ws.length,word:ws[i],mode:i%2?'read':'hear',ctx:{known:known()}});if(r){ok++;S.coins+=1}else{miss([ws[i]]);addLost(ws[i])}}
  S.testDone=S.day;save();await UI.say('Morning test',ok+' / '+ws.length,'',ok===ws.length?'🌟':'👍')}}
 if(S.textDone<S.day&&known().length){await phoneText();S.textDone=S.day}
 S.phase='tasks';S.visit=0;S.todayWords=[];S.todayStars=0;save();UI.close();tellQuest()}
// His daily voice text. She hears it (the words stay hidden until she answers) and picks a reply. Replies are words only, no pictures (Daniel, 16 Dec).
function phoneText(){if(window.Lessons&&Lessons.hasText&&Lessons.hasText(S.day))return Lessons.text(S.day).then(r=>{if(r&&r.ok)S.coins+=1;hud();save()});
 return new Promise(res=>{const t=D.TEXTS[S.day-1],used=(t[0]+' '+t[1]).toLowerCase(),cap=w=>w[0].toUpperCase()+w.slice(1)+'.';Snd.voice=null;UI.open(true);UI.head('📱 '+(UI.nice?UI.nice(CONFIG.boyfriendName):CONFIG.boyfriendName));const ph=UI.el('div','','phone');
 const bub=UI.el('div','','bubble',ph),play=UI.el('button','🔊','ico',bub);play.title='Listen';const txt=UI.el('span',Snd.muted?' '+t[0]:' • • •','',bub);play.onclick=()=>Snd.say(t[0],'bf');
 const row=UI.el('div','','row',ph),fb=UI.el('div','','fb',ph);UI.answer=t[1];Snd.say(t[0],'bf');
 const wrong=Games.shuffle(known().filter(id=>id!==t[2]&&!used.includes(D.WORDS[id].t))).slice(0,2).map(id=>[cap(D.WORDS[id].t),id]);
 Games.shuffle([[t[1],t[2]]].concat(wrong)).forEach((o,i)=>{const b=UI.el('button','','opt',row);b.dataset.k=i+1;b.dataset.w=o[0];UI.el('span',o[0],'',b);
  b.onclick=()=>{if(o[0]===t[1]){if(b.classList.contains('right'))return;b.classList.add('right');txt.textContent=' '+t[0];Snd.beep('ok');S.coins+=1;fb.textContent='❤️';Snd.say(t[1]).then(()=>UI.wait(900)).then(res)}
   else{b.classList.add('wrong');b.disabled=true;Snd.beep('no');Snd.say(D.WORDS[o[1]].t)}}})})}

/* ---------- a shop visit ---------- */
const stars3=n=>'★'.repeat(n)+'☆'.repeat(3-n);
// A game is one of Games.* or, if the name is not there, one from the optional add-on file minigames/minigames.js.
// Every game's answers go to the word memory (js/core/memory.js): right[] (or the words she met and never missed) move up,
// missed ones move down. A mastered word that a game still shows doesn't count either way.
function gameMemory(r){if(!window.Memory||!r)return;const ms=Array.isArray(r.missed)?r.missed:[],ok=Array.isArray(r.right)?r.right:Array.isArray(r.words)?r.words.filter(w=>!ms.includes(w)):[];
 ok.forEach(w=>{if(D.WORDS[w]&&!ms.includes(w))Memory.result(w,true,{mode:'game'})});ms.forEach(w=>{if(D.WORDS[w])Memory.result(w,false,{mode:'game'})})}
function startGame(name,pool,ctx){return Promise.resolve(startGame0(name,pool,ctx)).then(r=>{try{gameMemory(r)}catch(e){}return r})}
function startGame0(name,pool,ctx){if(Games[name])return Games[name](pool,ctx);
 if(window.MiniGames&&MiniGames.start)return new Promise(res0=>{const res=r=>{G.mini=false;res0(r)};G.mini=true;UI.open(true);MiniGames.start(name,{words:pool.map(id=>D.WORDS[id]),ctx,mount:$('box'),autoplay:!!window.TEST,timeScale:window.TEST?4:1,silent:!!window.TEST,onDone:r=>res(Object.assign({score:1,total:1,missed:[]},r))})});
 return Games.listen(pool,ctx)}
async function playGame(name,pool,ctx,st){const r=await startGame(name,pool,ctx);miss(r.missed);const rate=r.score/r.total;
 if(r.noHeart)S.coins+=Math.max(0,Math.min(10,r.coins|0));else if(rate>=1&&r.perfect!==false)S.coins+=3;else if(rate>=.7)S.coins+=2;else{S.coins+=1;S.hp--;st.lost=true}
 hud();if(S.hp<=0){await UI.say('','Oh no!','nar','😵');S.hp=2;hud()}return rate>=.7}// fainting never takes coins (plans/economy.md)
// Rewards for a lesson scene, like playGame: Help out coins, then 3/2/1 coins by first-try answers; under 70% costs a heart.
async function lessonReward(r,st){miss(r.missed);S.coins+=r.coins||0;const rate=r.total?r.score/r.total:1;
 if(rate>=1)S.coins+=3;else if(rate>=.7)S.coins+=2;else{S.coins+=1;if(!st.lost)S.hp--;st.lost=true}
 hud();if(S.hp<=0){await UI.say('','Oh no!','nar','😵');S.hp=2;hud()}return rate}
// December (LEVEL.freeTalk): the day's last visit ends with three turns of The Long Talk (minigames/longtalk.js). False when there is none
// for this neighbour, or on the day of the month's present: then the old talk plays, as in every other month.
async function longTalk(sh,id){const L=window.LongTalk;if(!D.LEVEL||!D.LEVEL.freeTalk||!L||!L.has(id)||D.GIFT&&S.day===D.GIFT.day&&id===D.GIFT.shop)return false;
 let r=null;G.mini=true;try{r=await L.visit(id,{turns:3})}catch(e){console.error(e)}G.mini=false;if(!r)return false;gameMemory({right:r.right||[],missed:[]});if(r.turns)S.coins+=3;hud();return true}
async function visit(id){bringForward(id);const sh=D.SHOPS[id],n=S.vis[id]||0,ctx={known:known(),shopWords:sh.words,hints:0},st={lost:false};Snd.voice=sh.voice;
 await Alive.greetSay(sh,id);
 // 3, 3 and 2 new words a day, only words with a picture card (levels/01-january.js); the memory meets them now.
 const newW=window.Levels?Levels.newWords(id,S,S.day,S.visit):D.January?D.January.newWords(id,S,S.day,S.visit):sh.words.filter(w=>!S.known[w]).slice(0,n?2:3);
 if(window.Memory)Memory.teach(newW);
 ctx.known=(window.Memory?Memory.askable(known()):known()).concat(newW);
 const due=window.Memory?S.mistakes.filter(w=>!Memory.mastered(w)).concat(Memory.pool(30,{from:id}),Memory.pool(30,{})):S.mistakes;
 // The visit is one talking scene with the shopkeeper (formats/lessons.js); the old learn + two games stay as the fallback.
 // Pressing anything until it passes does not finish a shop: under half right on the first try means the shopkeeper
 // starts the lesson again (twice at most, so a real beginner is never stuck).
 if(window.Lessons){for(let go=0;;go++){const r=await Lessons.scene(id,{n,newW,known:ctx.known,day:S.day,visit:S.visit,mistakes:due,ctx});const rate=await lessonReward(r,st);
   if(rate>=.5||go>=2)break;await UI.say(sh.npc,"Let's try again!",sh.voice,'💪')}}
 else{if(newW.length){await UI.say(sh.npc,'Listen to this.',sh.voice,'👀');await Games.learn(newW,ctx)}
 let old=sh.words.filter(w=>S.known[w]);old=old.filter(w=>S.mistakes.includes(w)).concat(Games.shuffle(old.filter(w=>!S.mistakes.includes(w))));
 let pool=newW.concat(old.slice(0,6-newW.length));if(pool.length<3)pool=pool.concat(Games.shuffle(known().filter(w=>!pool.includes(w))).slice(0,3-pool.length));
 const L=sh.games.length;for(const g of[sh.games[n%L],sh.games[(n+1)%L]]){const ok=await playGame(g,pool,ctx,st);await UI.say(sh.npc,ok?'Very good!':'Good!',sh.voice,ok?'🌟':'👍')}}
 const last=S.visit>=visitsToday()-1;if(last&&!await longTalk(sh,id))await talk(sh,ctx,newW,D.GIFT?S.day===D.GIFT.day&&id===D.GIFT.shop:S.day===12&&id==='lumi');
 newW.forEach(w=>{S.known[w]=1;S.todayWords.push(w)});S.vis[id]=n+1;const stars=1+(st.lost?0:1)+(ctx.hints?0:1);S.stars+=stars;S.todayStars+=stars;
 S.visit++;if(S.visit>=visitsToday())S.phase='nap';save();Snd.beep('star');await UI.say(({cafe:'Café'})[id]||sh.name,stars3(stars),'','⭐');if(window.Errand&&S.visit===2)await Errand.offer(sh);if(window.Surprise)await Surprise.after(sh,id);if(window.Cooking)await Cooking.after(id);if(window.Jobs&&Jobs.after)await Jobs.after(id);if(((D.LEVEL||{}).noBye||{})[S.day]!==id)await UI.say(sh.npc,'Bye! See you!',sh.voice,'👋');
 if(window.Snippets)await Snippets.after(id);// the place's snippet, once (ui/parts/snippets.js)
 if(S.textDone<S.day){await phoneText();S.textDone=S.day;save()}UI.close();placeBF();tellQuest()}
// A tap on someone who is not today's job asks first, so a tap by mistake never locks her into questions (QA 15 Dec).
async function askFirst(sh,line){if(!window.Formats)return true;const F=Formats,sc=F.screen({who:sh.voice,voice:sh.voice,title:UI.nice(sh.name)});sc.say(line,{voice:sh.voice});
 const r=await F.choose(sc,[{key:'y',text:'Yes, please!',ok:true},{key:'n',text:'Not now.',ok:false}],{kind:'reply',any:true});if(r&&r.picked&&r.picked.key==='y')return true;
 await UI.say(sh.npc,'Bye! See you!',sh.voice,'👋');return false}
async function practice(id,asked){const sh=D.SHOPS[id],have=sh.words.filter(w=>S.known[w]);if(have.length<3){await UI.say(sh.npc,'Hello!',sh.voice,'🙋');return}Snd.voice=sh.voice;
 if(!asked&&!await askFirst(sh,'Hi! Do you want to practice a little?'))return;
 const ctx={known:known(),shopWords:sh.words,hints:0},g=sh.games[Math.floor(Math.random()*sh.games.length)];const r=window.Lessons?await Lessons.practice(id,{known:window.Memory?Memory.askable(known()):known(),focus:S.mistakes}):await startGame(g,Games.shuffle(have).slice(0,6),ctx);miss(r.missed);
 if(r.score/r.total>=.7)S.coins+=1;await UI.say(sh.npc,'Good!',sh.voice,'👍')}
async function heal(){const sh=D.SHOPS.clinic,ws=reviewWords(3);Snd.voice=sh.voice;if(!ws.length){if(window.Jobs&&Jobs.list&&Jobs.list.ears&&window.MiniGames&&MiniGames.has&&MiniGames.has('ears')){await Jobs.offer('ears');return}await UI.say(sh.npc,'Hi! You look fine today!',sh.voice,'🙋');return}// nothing to heal: Amy offers the Hearing Check (jobs/ears.js)
 if(!await askFirst(sh,"Oh, you don't look well. Can I ask you a few questions?"))return;let ok=0;if(window.Alive&&Alive.mouthCheck)await Alive.mouthCheck(sh);
 const healOne=w=>{ok++;S.hp=Math.min(5,S.hp+1);S.mistakes=S.mistakes.filter(x=>x!==w);hud()};
 if(window.Lessons)await Lessons.review(ws,{known:known(),each:(w,r)=>{if(r)healOne(w)}});
 else for(let i=0;i<ws.length;i++){const r=await Games.pickRound({title:'Clinic',count:(i+1)+'/'+ws.length,word:ws[i],mode:'read',ctx:{known:known()}});if(r)healOne(ws[i])}
 await UI.say(sh.npc,"You're all better!",sh.voice,'♥ '+S.hp)}

/* ---------- the conversation ---------- */
// The talk comes after the lesson, so she is already in the shop: nobody says "Hi! Come on in!" again (January audit,
// 16 Dec), unless there is nothing else to say yet. The middle changes from day to day: at most two of the shop's other
// questions, taken in turn, then thank you and bye.
// A task with a day (Mui's "Ask for the red bag" on February's prize day) is only asked that day, and always then.
function talkTasks(sh,newW){const can=sh.talk.filter(t=>(!t.day||t.day===S.day)&&(!t.needs||S.known[t.needs]||newW.includes(t.needs))),end=t=>t.id==='thanks'||t.id==='bye';
 const mid=can.filter(t=>t.id!=='hi'&&!t.day&&!end(t)),k=S.day%Math.max(1,mid.length),pick=mid.length>2?mid.filter((t,i)=>i===k||i===(k+1)%mid.length):mid;
 const out=pick.concat(can.filter(t=>t.day&&!end(t)),can.filter(end));return out.length?out:can}
function talk(sh,ctx,newW,gift){return new Promise(res=>{const tasks=window.Again?Again.tasks(sh,talkTasks(sh,newW)):talkTasks(sh,newW),done={},hist=[];// Again: the same talk on a later day, faster (ui/parts/again.js)
let busy=false,misses=0,tries=0;
 UI.open(true);UI.head('Talk  ·  '+UI.nice(sh.npc));const cols=UI.el('div','','cols'),left=UI.el('div','','',cols),right=UI.el('div','','',cols);
 const PH=!!window.PHONE,log=UI.el('div','','log',left),inp=UI.el('input','','',left);inp.id='talk-input';inp.autocomplete='off';inp.spellcheck=false;inp.placeholder='...';const er=UI.el('div','','fb',left);
 // Every device: three reply buttons, one right for the task she is on and two real lines from other talks, with number
 // caps on a keyboard (ui-spec, Controls 18). With a keyboard the typing box stays as an extra; it takes the keys only
 // once she has clicked into it, so 1 to 3 pick a reply until then.
 const reps=UI.el('div','','replies',left);let typing=false;if(PH){inp.style.display='none';inp.readOnly=true;inp.tabIndex=-1}else inp.addEventListener('focus',()=>{typing=true});const focus=()=>{if(!PH&&typing)inp.focus()};
 // Wrong replies come from this same conversation: lines that answer one of its other questions ("Thank you!" when Amy asks
 // what hurts), never lines from another shop ("Red, please." at the clinic). Small everyday lines fill up when the talk is short.
 const SMALL=[['Hello!','hello'],['Yes!','yes'],['No!','no'],['Thank you!','thankyou'],['Bye!','bye'],['Sorry!','sorry']];
 // Daniel, 16 Dec: the wrong replies must make her think. A task's own near misses come first (no: "Thanks you!",
// "A apple, please.", "Bye!" when May says hi); a tapped near miss is a miss even if it has the right word in it.
const wrongFor=n=>{if(n.no&&n.no.length>1)return Games.shuffle(n.no.slice()).slice(0,2);const a=[];tasks.forEach(t=>{if(t!==n&&t.hint&&!n.re.test(t.hint)&&!a.includes(t.hint))a.push(t.hint)});
  SMALL.forEach(([l,w])=>{if((S.known[w]||newW.includes(w))&&!n.re.test(l)&&!a.includes(l))a.push(l)});return Games.shuffle(a).slice(0,2)};
  // Answer from memory (plans/lessons-plan.md, Pass 3, step 4): from the level's recall day the replies are held back.
  // She says it (the mic hears the hidden replies) or writes it; Hint or two misses show them (formats/recall.js).
  const held={},REC=!!(window.Formats&&Formats.recall&&Formats.recall.on({}));let chs=[],turn=null;
  const showInp=()=>{inp.dataset.write=1;inp.style.display='';inp.readOnly=false;inp.tabIndex=0;typing=true;if(PH&&!left.querySelector('[data-send]')){const ok=UI.el('button','OK','',left);ok.dataset.send=1;ok.onclick=()=>send(inp.value.trim())}setTimeout(()=>inp.focus(),0)};
  const offer=()=>{if(!reps)return;reps.innerHTML='';if(turn){turn.remove();turn=null}tries=0;const n=next();if(!n)return;
   const wrong=wrongFor(n);UI.answer=n.hint;chs=Games.shuffle([n.hint].concat(wrong));
   if(REC&&!held[n.id]){UI.write=n.hint;turn=UI.el('div','','talk-turn',left);UI.el('span','Your turn','tt',turn);
    const wb=UI.el('button','Write it','',turn);wb.dataset.writeOpen=1;UI.cap(wb,'W');wb.onclick=()=>{wb.disabled=true;showInp()};
    const hb2=UI.el('button','Hint','',turn);hb2.dataset.hint=1;UI.cap(hb2,'H');hb2.onclick=()=>{if(busy)return;held[n.id]=1;ctx.hints++;offer()};return}
  chs.forEach((l,i)=>{const b=UI.el('button','','reply',reps);b.dataset.w=l;b.dataset.k=i+1;UI.cap(b,String(i+1));const ear=UI.icon(UI.el('span','','ear',b),'speaker','🔊','Listen');UI.el('span',l,'tx',b);
   ear.onclick=e=>{e.stopPropagation();Snd.say(l)};b.onclick=()=>{if(busy||reps.dataset.lock)return;
    // mic first (Daniel, 16 Dec; formats/mic.js): a tap opens the mic; taps pick after two tries or when the mic can't work
    if(mic&&tries<2&&window.Formats&&Formats.mic&&Formats.mic.can()){tries++;mic.onclick();return}
    reps.dataset.lock=1;b.classList.add('picked');Snd.say(l).then(()=>{delete reps.dataset.lock;send(l,n)})}})};
 const tl=UI.el('div','','',right),ag=window.Again?Again.start(sh,right):null,hb=UI.icon(UI.el('button','','ico',right),'hint','💡','Hint');let mic=null;
 const line=(who,t,cls)=>{UI.el('div',UI.nice(who)+': '+t,cls,log);const k=[...log.children].filter(e=>e.style.display!=='none');for(let i=0;i<k.length-1&&log.scrollHeight>log.clientHeight+1;i++)k[i].style.display='none';log.scrollTop=1e6};
 const npc=async t=>{line(sh.npc,t,'npc');hist.push({role:'assistant',content:t});await Snd.say(t,sh.voice)};
 const next=()=>tasks.find(t=>!done[t.id]);
 // Any natural answer counts (Daniel, 18 Dec). A task may carry: alts [{re, ok}], a reply that fits that kind of answer ("No" to
 // "Better?" is not answered "Good! I'm glad."); more [{re, say}] (above); say, other ways to say it for the mic, with {w}, {W}
 // or {aw} for each word the task takes (ws: her known ones, the hint's word first). The task's re decides what is right.
 const okOf=(t,v)=>((t.alts||[]).find(a=>a.re.test(v))||t).ok;
 const sayOf=n=>{const W=D.WORDS,F=window.Formats,ws=(n.ws||[]).filter(w=>W[w]&&(w===n.needs||S.known[w]||newW.includes(w))).sort((a,b)=>(b===n.needs)-(a===n.needs)).slice(0,4),out=[];
  const put=(s,w)=>s.replace(/\{(a?)(w|W)\}/g,(x,a,k)=>{const t=a&&F&&F.art?F.art(w):W[w].t;return k==='W'?t.charAt(0).toUpperCase()+t.slice(1):t});
  (n.say||[]).forEach(s=>{if(/\{a?[wW]\}/.test(s))ws.forEach(w=>out.push(put(s,w)));else out.push(s)});return out.filter((s,i)=>n.re.test(s)&&out.indexOf(s)===i).slice(0,10)};
 // The task's picture without emoji (text check, 15 Dec): the word card whose emoji matches, else a pixel icon, else none.
 const TICON={'🙋':'person','👋':'person','🤕':'person','😊':'heart','❤️':'heart','❤':'heart','✅':'tick','🎨':'star','☀️':'sun','📱':'phone','👜':'bag'};
 // A task with no picture of its own shows the card of the word it needs (23 Dec: it took the first word with no emoji, a sunrise for "Large or medium?").
 // No picture and no word named (greetings and thanks in Chang'an, her film lines): the card for that kind of task.
 const TID={hi:'hello',thanks:'thankyou',bye:'bye',tea:'tea',what:'understand',again:'again',seats:'chair'},kind=t=>/^line\d/.test(t.id)?'say':TID[t.id]||'say';
 const taskPic=(e,d,t)=>{const sp=UI.el('span','','ico tpic',d),W=D.WORDS,own=t&&typeof t.needs==='string'&&W[t.needs]?(W[t.needs].col?'colour':t.needs):t&&t.id?kind(t):'',id=e?Object.keys(W).find(k=>W[k]&&!W[k].col&&W[k].p===e)||(TICON[e]?'':own):own;
  if(id){const im=document.createElement('img');im.alt='';im.draggable=false;im.onerror=()=>im.remove();im.src='assets/cards/card-'+id+'.png';sp.appendChild(im)}
  else if(window.Icons&&TICON[e]&&(!Icons.names||Icons.names.indexOf(TICON[e])>=0))sp.appendChild(Icons.el(TICON[e],2))};
 const draw=()=>{tl.innerHTML='';tasks.forEach(t=>{const d=UI.el('div','','task'+(done[t.id]?' done':'')+(t===next()?' now':''),tl);if(window.Icons){const bx=UI.el('span','','et-box',d);if(done[t.id])bx.appendChild(Icons.el('tick',1));taskPic(t.pic,d,t)}else UI.el('span',(done[t.id]?'☑ ':'☐ ')+t.pic+' ','ico',d);UI.el('span',t.label,'',d)})};
 const hint=()=>{const n=next();if(!n)return;if(REC&&!held[n.id]){held[n.id]=1;ctx.hints++;offer();return}ctx.hints++;er.className='fb';er.textContent='';if(window.Icons&&Icons.el){er.appendChild(Icons.el('hint',1));er.appendChild(document.createTextNode(' '+n.hint))}else er.textContent='💡 '+n.hint;Snd.say(n.hint);if(reps)[...reps.children].forEach(b=>b.classList.toggle('hinted',b.dataset.w===n.hint));focus()};hb.onclick=hint;
 UI.hint=()=>{const n=next();return n?n.hint:''};
 // only: a tapped reply counts for the question being asked, not for a later one
 const send=async(v,only)=>{if(busy||!v)return;busy=true;inp.value='';er.textContent='';line('ME',v,'me');hist.push({role:'user',content:v});Alive.heard(sh,v);
  // An answer to the question being asked counts for that question only ("No, thank you" to "Something to eat?" is not the thank-you).
  const fits=only&&(only.no||[]).includes(v)?[]:tasks.filter(t=>!done[t.id]&&(!only||t===only)&&t.re.test(v)),cur=next(),soft=cur&&!fits.includes(cur)&&(cur.more||[]).some(a=>a.re.test(v)),hit=fits.includes(cur)?[cur]:soft?[]:fits;
  if(hit.length){hit.forEach(t=>done[t.id]=1);misses=0;Snd.beep('ok');draw();const n=next();
   if(!n){UI.write=null;await npc(okOf(hit[hit.length-1],v));if(ag)await ag.end();if(gift){const pz=prizeItem();await UI.wait(500);await npc(pz?pz.gift||'A gift for you!':'A gift for you!');if(pz&&!S.owned.includes(pz.id)){S.owned.push(pz.id);S.worn.push(pz.id)}}S.coins+=3;await UI.wait(900);res();return}
   const ai=await AI.reply(sh,hist,known().map(w=>D.WORDS[w].t),n);if(ai)await npc(ai);else{await npc(okOf(hit[0],v));await UI.wait(300);await npc(n.ask)}}
  else{const n=next(),m=(n.more||[]).find(a=>a.re.test(v)),ai=await AI.reply(sh,hist,known().map(w=>D.WORDS[w].t),n);
   // more: a natural answer that doesn't finish the task yet ("Yes, please." to "Something to eat?") gets a real reply, not "Sorry?", and is no miss
   if(ai)await npc(ai);else if(m)await npc(m.say);else{await npc('Sorry?');await npc(n.ask)}if(!m)misses++;if(misses>=2){const n2=next();if(n2&&REC&&!held[n2.id])held[n2.id]=1;else hint()}}
  busy=false;focus();offer()};
 inp.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')send(inp.value.trim())};
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 // the mic shows whenever any recognizer can run (Hear.can: the built-in one works offline; it used to need SR and the internet)
 if(window.Hear?Hear.can():SR&&navigator.onLine){mic=UI.icon(UI.el('button','','ico',right),'mic','🎤','Speak');mic.onclick=()=>{if(!window.Hear){er.textContent='The mic is not working. Pick your answer.';return}er.textContent='...';// ui/parts/hear.js: stops by itself when she stops talking; "Listening..." once her sound really flows
  // the replies on offer are the choices: a spoken reply counts exactly like tapping it (a wrong one stays wrong)
  const ch=reps&&reps.children.length?[...reps.children].map(b=>b.dataset.w):chs.slice(),n0=next(),all=ch.concat(n0?sayOf(n0).filter(s=>!ch.includes(s)):[]);
  // said aloud, a missing or wrong a, an or the still counts (Daniel, 19 Dec: the phone often cannot hear it; the tap choices keep teaching it)
  const bare=s=>Hear.norm(s).replace(/\b(a|an|the)\b/g,' ').replace(/\s+/g,' ').trim(),slip=x=>!!(n0&&x&&bare(x)===bare(n0.hint));
  const fitsMe=t=>!!(t&&n0&&n0.re.test(t)&&!(n0.no||[]).some(x=>!slip(x)&&Hear.norm(x)===Hear.norm(t)));   // her own words do the task and are not one of its near misses
  Hear.listen({choices:all,listening:()=>{er.textContent='Listening...'},thinking:()=>{er.textContent='...'},heard:t=>{er.textContent='"'+t+'"'},done:r=>{const own=n0&&n0===next(),said=String(r.heardAs||(r.choice<0&&r.text)||'').trim();
   if(own&&r.choice>=0&&(ch[r.choice]===n0.hint||slip(ch[r.choice])))send(n0.hint,n0);else if(own&&r.choice>=ch.length&&all[r.choice])send(all[r.choice]);else if(own&&fitsMe(said))send(said);
   else if(r.choice>=0&&ch[r.choice]&&own)send(ch[r.choice],n0);else if(r.text)send(r.text.trim());else{er.textContent=Hear.why(r.error);if(/allowed|network|audio|unsupported|broken|none/.test(r.error||''))tries=2/* heard nothing at all: the next tap picks, as in formats/mic.js */}}})}}
 if(!PH){const sb=UI.el('button','Say it','',UI.el('div','','more',right));sb.dataset.send=1;UI.cap(sb,'Enter');sb.onclick=()=>send(inp.value.trim())}// a button with an Enter cap (ui-spec, Controls 19)
draw();offer();npc(next().ask);setTimeout(focus,30)})}

/* ---------- home: nap, clothes ---------- */
// Tonight's page in the diary (ui/parts/diary.js) replaces the old summary; the old card stays as the fallback.
const diaryRow=()=>{S.diary[S.day]={date:today(),words:S.todayWords.slice(),stars:S.todayStars,line:D.MISSIONS[S.day-1]||'',heard:S.missionDone>=S.day,night:(window.PickUp&&PickUp.on()&&(((PickUp.done(S)||everyNight())&&PickUp.night(S.day))||PickUp.row(S.day))||{}).id||''};save()};
function summary(){diaryRow();
 if(window.Diary)return Diary.tonight({day:S.day,onSaid:()=>{if(S.missionDone<S.day){S.missionDone=S.day;S.coins+=3;S.diary[S.day].heard=true;save();hud()}}});
 return new Promise(res=>{UI.open(true);{const h=UI.head('Day '+S.day);const r=UI.el('span','','',h);UI.stars(r,Math.round(S.todayStars/3),3);const t=UI.el('span','','',r);UI.pix(t,'star','★ ');t.appendChild(document.createTextNode(' '+S.todayStars))}
 const row=UI.el('div','','row words');S.todayWords.forEach(id=>{const b=UI.el('button','','opt',row);UI.pic(id,false,b);UI.el('span',D.WORDS[id].t,'',b);b.onclick=()=>Snd.say(D.WORDS[id].t)});
 const box=UI.el('div','','center');const go=UI.el('button','Good night','',box);go.dataset.go=1;go.onclick=()=>res()})}
/* The evening: when the three shops are done he waits at the day's spot (ui/parts/pickup.js, D.PICKUP in the level file).
   She walks there, the night's snippet plays, and she carries him home and to bed; on a night alone she goes home by herself.
   He says good night, the day is saved, and the next day opens on the next real day (or with the helper button).
   A month with no D.PICKUP table: he comes to her, as before. */
const night=()=>S.phase==='nap'||S.phase==='asleep';
// a month may keep some doors open in the evening (June's ballroom and noodle stall): late: ['paramount'] in its level
const lateOpen=id=>S.phase==='nap'&&((D.LEVEL||{}).late||[]).includes(id);
Town.npcVisible=()=>!night()||lateOpen(G.scene);
function placeBF(){if(S.phase!=='nap'||S.carry||(window.PickUp&&PickUp.done(S))){G.bf=null;return}
 if(window.PickUp&&PickUp.on()){G.bf=PickUp.spot(S,G);if(G.bf)return}
 G.bf=G.scene==='out'?{scene:'out',x:Math.min(OW*T-12,P.x+18),y:P.y}:G.scene==='home'?{scene:'home',x:Math.min(226,P.x+22),y:Math.max(112,P.y)}:null}
async function pickUp(){if(window.PickUp&&PickUp.on()&&PickUp.row(S.day)){if(window.Cooking&&Cooking.dinner)await Cooking.dinner();const r=await PickUp.play(S.day);if(window.Snippets)await Snippets.night(S.day);UI.close();// that evening's snippet, once
  // a night alone: he goes, she walks home by herself (the bed works without him)
  // April's last night ends on the boat with him: straight into the night, no walk and no bed (ui/parts/pickup.js, boat)
  if(r&&r.boat){S.pickDone=S.day;G.bf=null;if(yearEnd())return midnight();save();return nap()}
  if(r&&r.alone){S.pickDone=S.day;G.bf=null;save();
   // a sad night: no walk across town after the card, she is in her room and the night goes on (player review, 17 Dec)
   if(r.sad){if(B.some(b=>b.id===G.scene))leave();G.scene='home';P.x=112;P.y=140;P.dir='up';hud();savePlace();return bed()}return tellQuest()}S.carry=true;G.bf=null;save();Snd.beep('star');return tellQuest()}
 S.carry=true;G.bf=null;save();Snd.beep('star');await UI.say(CONFIG.boyfriendName,"Let's go home!",'bf','❤️');UI.close();tellQuest()}
async function nextDay(){G.inBed=false;S.day++;S.phase='new';S.carry=false;save();return beginDay()}
// A new day is due: she slept and the date (4 a.m.) has turned since. A Home Screen app wakes up where it was, with no
// reload, so the morning must also start when the page comes back, or at her next tap (break test 2, A1).
const newDay=()=>S.phase==='asleep'&&!S.finished&&today()!==S.napDate;
function dayDone(){if(S.finished)return monthDone();let wake=null;
 return new Promise(res=>{wake=()=>{if(!document.hidden&&newDay())res('next')};document.addEventListener('visibilitychange',wake);addEventListener('pageshow',wake);addEventListener('focus',wake);UI.open(true);UI.head('Day '+S.day);{const pc=UI.el('div','','pic');if(window.Icons&&Icons.el){pc.style.cssText='display:grid;place-items:center';pc.appendChild(Icons.el('moon',6))}else pc.textContent='🌙'}UI.el('div','See you tomorrow!','big');const c=UI.el('div','','center');
  const ok=UI.el('button','OK','',c);ok.dataset.go=1;ok.onclick=()=>res(newDay()?'next':null);const nx=UI.el('button','Helper: next day now','',c);nx.id='next-now';nx.style.fontSize='.6em';nx.onclick=()=>res('next');
  Snd.say('See you tomorrow!','bf')}).then(r=>{document.removeEventListener('visibilitychange',wake);removeEventListener('pageshow',wake);removeEventListener('focus',wake);return r==='next'?nextDay():null})}
// a month whose every night has its own caption (May, LEVEL.nights), not only the nights alone: it follows his "Good night!"
// December's last night (ui/parts/lastpage.js): midnight comes straight after the evening, with no bed, no diary and no "clear!".
// The day is put away first and only once, so closing the page in the middle loses nothing: opened again, she goes on where she was.
const yearEnd=()=>!!(window.LastPage&&LastPage.due(S));
async function midnight(){if(!S.finished){diaryRow();S.hp=5;S.log.push({day:S.day,stars:S.todayStars,words:S.todayWords.length});S.phase='asleep';S.carry=false;S.napDate=today();S.finished=true;save()}
 await LastPage.play();return newYear()}
// After the credits there is no next month: she stands on the snowy street in the daylight, every door is open and nothing is due.
function newYear(){S.free=1;S.phase='tasks';S.visit=3;S.carry=false;G.inBed=false;G.bf=null;const pl=window.Places&&Places.get(Town.place),a=pl&&pl.wait&&pl.wait['wish-tree'];G.scene='out';if(a){P.x=a.tx*T+8;P.y=(a.ty+2)*T+12}P.dir='down';UI.close();save();savePlace();return tellQuest()}
const everyNight=()=>!!((D.LEVEL||{}).nights&&window.PickUp&&PickUp.night(S.day));
async function nap(){G.inBed=true;await Alive.dim();const alone=window.PickUp&&PickUp.done(S);if(alone&&PickUp.night(S.day))await PickUp.bed(S.day);else if(!alone){await UI.say(CONFIG.boyfriendName,'Good night!','bf','🌙');if(everyNight())await PickUp.bed(S.day)}await summary();Alive.undim();
 // rent day (from February, life/rent.js): she pays, or the month starts again (the page reloads)
 if(window.Rent&&await Rent.night()==='lost')return;
 // a night's sleep fills her hearts again (Daniel, 18 Dec); the clinic and food are for the day itself
 S.hp=5;S.log.push({day:S.day,stars:S.todayStars,words:S.todayWords.length});S.phase='asleep';S.carry=false;S.napDate=today();if(S.day>=D.DAYS.length)S.finished=true;save();
 if(S.finished&&yearEnd())return midnight();
 if(S.finished){Snd.beep('star');await UI.say(monthName(),monthName()+': clear!','','🏆');if(window.Story)await Story.end();await showMap();await nextMonth()}else await dayDone()}
// The month is clear. When the next month's level is ready (levels/levels.js), she can start it; words, memory, coins and
// belongings carry on, the days start again at 1, and the page reloads so the new month's level is the live one.
const monthName=()=>window.Levels?Levels.name():'January';
async function monthDone(){if(yearEnd())return midnight();await UI.say(monthName(),monthName()+': clear!','','🏆');if(window.Story)await Story.end();return nextMonth()}
function nextMonth(){const n=window.Levels&&Levels.next();if(!n)return Promise.resolve();
 return new Promise(res=>{UI.open(true);UI.head(Levels.name(n));UI.el('div',Levels.name(n)+' is here!','big');const c=UI.el('div','','center');
  const go=UI.el('button','Start '+Levels.name(n),'',c);go.dataset.go=1;go.id='next-month';go.onclick=()=>res(true);
  const no=UI.el('button','Not yet','',c);no.onclick=()=>res(false)}).then(yes=>{UI.close();if(!yes)return;Levels.start(S,n);save();
  // opened with ?month=N (game/tools/months.html): the address moves on with her, or the reload would open the old month again
  const u=new URL(location.href);if(u.searchParams.has('month')){u.searchParams.set('month',n);location.replace(u.href)}else location.reload()})}
async function bed(){if(S.phase==='nap'){if(!S.carry&&!(window.PickUp&&PickUp.done(S))){placeBF();return}return nap()}
 if(S.phase==='asleep'){if(!S.finished&&today()!==S.napDate)return nextDay();return dayDone()}return tellQuest()}
// Her things: each piece of furniture opens its own close-up (ui/parts/belongings.js). Lumi's rack sells everything.
// Her clothes, hair and things (game/dress/wardrobe.js); the old close-up only if the wardrobe is missing.
function dress(canBuy,f){if(window.Wardrobe)return Wardrobe.open(canBuy?{shop:'lumi'}:{furniture:f||'wardrobe'});return Belongings.open(canBuy?'rack':(f||'wardrobe'),{S,save,hud,back:View.snapshot()})}
// A small choice popup (Lumi: dress up or play). Back (or Esc, or a tap outside it on a phone) closes it with nothing picked.
function menu(title,opts){return new Promise(res=>{UI.open(false);$('box').classList.add('ph-popup');UI.el('div',UI.nice(title),'nm');const row=UI.el('div','','row');opts.forEach((o,i)=>{const b=UI.el('button',o[0],'opt',row);b.dataset.k=i+1;b.style.minHeight='calc(var(--u) * 52)';b.style.minWidth='calc(var(--u) * 150)';b.onclick=()=>res(o[1])});
 const bk=UI.el('button','Back','',UI.el('div','','center'));bk.dataset.back=1;bk.onclick=()=>res(null);// data-go is for forward buttons only: Enter must not press Back (ui-spec, Controls 13)
UI.onKey=k=>{if(k==='escape'){res(null);return true}}})}

/* ---------- her name: asked once, the very first time (an old save without a name is asked too) ---------- */
function askName(){return new Promise(res=>{UI.open(false);const qn=UI.el('div','What is your name?','big');qn.style.cssText='font-size:24px;font-weight:700;text-align:center;margin:4px 0 10px';const row=UI.el('div','','center');
 const inp=UI.el('input','','',row);inp.id='name-input';inp.maxLength=20;inp.autocomplete='off';inp.spellcheck=false;inp.style.fontSize='20px';inp.style.padding='6px 10px';inp.style.width='12em';
 // No microphone for her name (Daniel, 16 Dec: it kept not hearing her): she types it.
 const ok=UI.el('button','OK','',UI.el('div','','center'));ok.dataset.go=1;ok.style.cssText='min-width:96px;min-height:44px;font-size:20px;margin-top:10px';
 let said=false;/* a second tap on OK goes on: it only started "Hi!" again, and each start waited its full 8 seconds */
 const done=()=>{if(said){Snd.stop();return res()}const v=inp.value.replace(/[<>]/g,'').trim().slice(0,20);if(!v){inp.focus();return}said=true;S.name=v;try{const j=JSON.parse(localStorage.getItem(SAVE)||'null');if(j&&typeof j==='object'&&j.v===1){j.name=v;localStorage.setItem(SAVE,JSON.stringify(j))}else save()}catch(e){}Snd.say('Hi, '+v+'!','bf').then(()=>res())};
 ok.onclick=done;inp.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')done()};UI.onKey=()=>true;
 Snd.say('What is your name?','bf');if(!window.PHONE)setTimeout(()=>inp.focus(),30)})}

/* ---------- map and settings ---------- */
// "My year": the twelve months and her progress. The town map itself is ui/parts/minimap.js (M, or a click on the round minimap).
// The month's prize: the item in DATA.ITEMS whose prize is that month's name (January: the Kucci glasses). i = month index, default this level's.
const MONTH_NAMES=['January','February','March','April','May','June','July','August','September','October','November','December'];
function prizeItem(i){const n=MONTH_NAMES[i==null?((D.LEVEL&&D.LEVEL.month)||1)-1:i];return(D.ITEMS||[]).find(it=>it.prize===n)}
function showMap(){return new Promise(res=>{UI.open(true);{const h=UI.head('My year');const t=UI.el('span','','',h);UI.pix(t,'star','★ ',2);t.appendChild(document.createTextNode(' '+S.stars))}const m=UI.el('div','','map');
 const cur=((D.LEVEL&&D.LEVEL.month)||1)-1;D.MONTHS.forEach((mo,i)=>{const d=UI.el('div',UI.nice(mo),i<cur?'':i===cur?(S.finished?'':'now'):'lock',m);// the prize (DATA.ITEMS, prize: the month's name) drawn in pixels, a dark shape until she has it; months after this one a "?" and a padlock icon
  const pr=i<=((D.LEVEL&&D.LEVEL.month)||1)-1&&window.Belongings&&prizeItem(i);if(pr){const cv=document.createElement('canvas');cv.width=cv.height=96;cv.className='e pz';d.appendChild(cv);const paint=()=>{const k=cv.getContext('2d');k.clearRect(0,0,96,96);Belongings.drawItem(k,pr,0,0,96,S.owned.includes(pr.id))};paint();[250,900,2500].forEach(t=>setTimeout(()=>{if(cv.isConnected)paint()},t))/* a prize whose picture is still loading was blank */}else UI.el('span','?','e q',d);
  const st=UI.el('span',i<cur?'Clear!':i===cur?(S.finished?'Clear!':'Day '+S.day+'/'+D.DAYS.length):'','',d);if(i>cur)UI.pix(st,'lock','',1)});
 {const l=window.LastPage&&LastPage.mapLine();if(l)UI.el('div',l,'center').style.cssText='font-style:italic;overflow-wrap:anywhere'}// her last page, on December's map
 UI.el('div','Words: '+known().length+' / '+Object.keys(D.WORDS).length+(window.Memory?'  ·  Mastered: '+Memory.counts().mastered:''),'center');const c=UI.el('div','','center');const x=UI.el('button','OK','',c);x.dataset.go=1;x.onclick=()=>res();UI.onKey=k=>{if(k==='escape'||k==='m'){res();return true}}})}
const settings=()=>SettingsScreen.open();   // ui/parts/settings.js; gives 'next' when the next day should start now

/* ---------- who or what is in front of her ---------- */
function enter(id){if(window.Visits&&!Rooms.has(id))return run(()=>lessonHere(id)?visit(id):Visits.counter(id));G.scene=id;P.x=160;P.y=150;P.dir='up';hud();savePlace();const sh=D.SHOPS[id];if(sh&&id!=='home'&&quest().target!==id)Snd.say('Hello!',sh.voice)}
function leave(){let b=B.find(b=>b.id===G.scene);// March: home is in Market Lane while the day may have ended on Central Square
 if(!b&&window.Places&&Places.holder){const k=Places.holder(G.scene);if(k){Places.load(k);if(window.Visits)Visits.rooms(Places.get(k));b=B.find(x=>x.id===G.scene)}}if(!b){G.scene='out';hud();return}G.scene='out';P.x=b.dx*T+8;P.y=b.dy*T+10;P.dir='down';for(const k in keys)keys[k]=false;placeBF();hud();savePlace()}
// January's first shops have their own extras here; every other building (lesson place or not) uses places/visits.js:
// the day's store visit, food to buy, its job.
const OWN_COUNTER={cafe:1,mart:1,lumi:1,clinic:1,bus:1,home:1};
async function counter(id){if(lessonHere(id))return visit(id);
 if(window.Visits&&!OWN_COUNTER[id])return Visits.counter(id);
 if(id==='clinic')return heal();
 if(window.Jobs&&Jobs.forShop&&!night()){const jid=Jobs.forShop(id);if(jid){const r=await Jobs.offer(jid,null,{extra:'I just want to practise.'});if(r!=='extra')return}}
 if(id==='lumi'){const pick=await menu('Lumi',[['Try on clothes','dress'],['Play a game','play']]);if(pick==='dress')return dress(true);if(pick==='play')return practice(id,true);return}
 return practice(id)}
async function lostItem(l){const r=window.Lessons?(await Lessons.find(l.w,{known:known()})).ok:await Games.pickRound({title:'Look!',word:l.w,mode:'read',ctx:{known:known()}});if(r){S.lost=S.lost.filter(x=>x!==l);S.mistakes=S.mistakes.filter(w=>w!==l.w);S.coins+=2;Snd.beep('star')}}
/* ---------- January's Home and Street lessons: him in her room, Lily outside, only while that visit is the mission ---------- */
/* Today's stops in any order (Daniel, 18 Dec: he helped Uncle Bo first, got 2 stars, and the list didn't tick it, because
   Lily was first). A stop still to come today counts as here: walking into it starts its lesson, and visit() moves it up to
   now (bringForward), so the list ticks it and the stop she skipped comes next. The order is saved in S.order for the day. */
let ordKey='',ordDays=null;
function visitsToday(){return Math.min(3,dayList().length||3)}// three, but for a month's short days (September: a day with one or two places in its plan)
function dayList(){const k=S.day+'|'+JSON.stringify(S.order||0);
 if(k!==ordKey||ordDays!==D.DAYS){ordKey=k;ordDays=D.DAYS;const o=S.order;
  D.DAYS.forEach((L,i)=>{if(!L._base)L._base=L.slice();const mine=i===S.day-1&&o&&o.day===S.day&&Array.isArray(o.list)&&o.list.length===L._base.length&&o.list.slice().sort().join()===L._base.slice().sort().join();
   const want=mine?o.list:L._base;if(L.join()!==want.join())L.splice(0,L.length,...want)})}
 return D.DAYS[S.day-1]||[]}
const due=id=>{if(S.phase!=='tasks')return false;const L=dayList(),j=L.indexOf(id,S.visit);return D.LEVEL&&D.LEVEL.inOrder?j===S.visit:j>=S.visit};// inOrder: a month whose day is one story in steps (November), a later stop waits for its turn
function bringForward(id){if(S.phase!=='tasks')return;const L=dayList(),j=L.indexOf(id,S.visit);if(j<=S.visit)return;L.splice(j,1);L.splice(S.visit,0,id);S.order={day:S.day,list:L.slice()};save();hud()}
const lessonHere=due;
// A lesson place that is a person outdoors (Grandpa Lau, Auntie Fong; plans/01-january/january-polish.md 1a): the D.SHOPS id is the
// person's id in the place file, or the person's shop field. Talking to them starts the lesson; the arrow is over them.
const lessonOf=q=>q&&(lessonHere(q.id)?q.id:q.shop&&lessonHere(q.shop)?q.shop:null);
function personFor(id){const pl=window.Places&&Places.current&&Places.current();return id&&pl?(pl.people||[]).find(q=>(q.id===id||q.shop===id)&&!(q.when&&!q.when())):null}
function freeNear(scene,x,y){for(const[dx,dy]of[[0,0],[16,0],[-16,0],[0,16],[0,-16],[32,0],[-32,0],[16,16],[-16,16],[32,16],[48,0],[-48,0]])if(World.free(scene,x+dx,y+dy))return{x:x+dx,y:y+dy};return{x,y}}
/* who the talk at home is with: Daniel, or in a month whose home has its own keeper in the room (stand: {x, y, who} in the level file, or a function of the day; July's Auntie Pearl, September's Granny Tao) that person */
const keeperHome=()=>{const k=D.SHOPS.home&&D.SHOPS.home.stand;return typeof k==='function'?k(S.day):k};
function himAtHome(){return keeperHome()||freeNear('home',196,132)}
// The street lesson: Lily steps out in front of her flowers stall (Town.LILY), so the stall shows no seller meanwhile
// (places/kinds.js asks Town.sellerAway) and js/alive.js keeps the walking Lily home.
Town.sellerAway=b=>b.npc==='passer-lily'&&lessonHere('street');
// Lily waits somewhere new each visit, where the visit's words are (plans/01-january/january-polish.md item 3): the pocket park,
// the pier, the mailbox, her flower stand or Banyan Square. Places are Town.spots ids; 'stand' is Town.LILY.
const LILY_SPOTS=[{id:'pocket-park',w:['tree','grass','ball','bird','dog']},{id:'pier',w:['sea','sky','cloud','wind'],at:[49,40]},
 {id:'mailbox',w:['letter'],at:[11,30]},{id:'stand',w:['flower','sun','rain']},{id:'banyan',w:['moon','star','people','cat','bike'],at:[39,24]}];
let lilyKey='',lilySpot=null;
// The chosen spot is kept in S.alive.lily {key,id}, so a reload keeps it and the next visit avoids it.
// Daniel, 18 Dec (day 5, "Go outside. Lily wants to say hi."): he looked for her at her flower stall and she was in the pocket
// park. She now always waits in front of her stall, where the mission sends her; the spots above stay for later months.
const LILY_AT_STALL=true;
function lilyAt(){const k=S.day+'|'+S.visit+'|'+(Town.place||'');if(k!==lilyKey||!lilySpot){lilyKey=k;const def=Town.LILY;lilySpot=LILY_AT_STALL&&def?freeNear('out',def.tx*T+8,def.ty*T+12):pickLily(k)}return lilySpot}
function pickLily(k){const A=(S.alive&&typeof S.alive==='object')?S.alive:(S.alive={}),mem=A.lily&&typeof A.lily==='object'?A.lily:{},def=Town.LILY||{tx:BF.tx+3,ty:BF.ty},sp=id=>{if(id==='stand')return def;const o=(Town.spots||[]).find(s=>s.id===id);return o?{tx:Math.floor(o.x+o.w/2),ty:Math.floor(o.y+o.h/2)}:null};
 let ws=[];try{ws=window.Levels?Levels.newWords('street',S,S.day,S.visit):D.January?D.January.newWords('street',S,S.day,S.visit):[]}catch(e){}
 const opts=LILY_SPOTS.map((o,i)=>({o,i,at:o.at?{tx:o.at[0],ty:o.at[1]}:sp(o.id),n:ws.filter(w=>o.w.includes(w)).length})).filter(x=>x.at&&(x.o.id==='stand'||(Town.spots||[]).some(s=>s.id===x.o.id)));
 // never last visit's spot; then most of today's words; with none (or a tie), a different spot on each day
 let pick=opts.find(x=>x.o.id===mem.id&&mem.key===k);
 if(!pick){const rot=x=>((x.i-S.day)%5+5)%5;opts.sort((a,b)=>(a.o.id===mem.id)-(b.o.id===mem.id)||b.n-a.n||rot(a)-rot(b));pick=opts[0];if(pick)A.lily={key:k,id:pick.o.id}}
 const l=pick?pick.at:def;return freeNear('out',l.tx*T+8,l.ty*T+12)}
function findTarget(){const tx=Math.floor(P.x/T),ty=Math.floor((P.y-2)/T);
 if(G.scene==='home'&&lessonHere('home')){const h=himAtHome();if(Math.hypot(P.x-h.x,P.y-h.y)<28)return{label:keeperHome()?D.SHOPS.home.npc:UI.nice(CONFIG.boyfriendName)+' ❤️',act:()=>run(()=>visit('home'))}}
 if(G.scene==='out'&&lessonHere('street')){const l=lilyAt();if(Math.hypot(P.x-l.x,P.y-l.y)<26)return{label:'Lily',act:()=>run(()=>visit('street'))}}
 if(G.bf&&G.bf.scene===G.scene&&Math.hypot(P.x-G.bf.x,P.y-G.bf.y)<(window.PickUp&&PickUp.on()?36:26)){const e=window.PickUp&&PickUp.on()&&D.PICKUP&&D.PICKUP[S.day],by=e&&e.by&&window.Speaker&&Speaker.name(e.by);/* an evening when somebody else talks to her about him (October) */return{label:by||UI.nice(CONFIG.boyfriendName)+' ❤️',person:by?1:0,act:()=>run(pickUp)}}
 if(G.scene==='out'){for(const b of B){if(ty===b.dy&&Math.abs(P.x-(b.dx*T+8))<12)return Town.isOpen(b)?{label:UI.nice(b.word||b.name),act:()=>enter(b.id)}:{label:UI.nice(b.word||b.name)+' 🔒',act:()=>run(()=>UI.say('',"Sorry, it's closed right now.",'nar','🌙'))}}
  if(!night()&&Math.hypot(P.x-(DRIVER.tx*T+8),P.y-(DRIVER.ty*T+12))<24)return{label:'Talk',act:()=>run(()=>counter('bus'))};
  if(!night()&&!(window.PickUp&&PickUp.on())&&Math.hypot(P.x-(BF.tx*T+8),P.y-(BF.ty*T+12))<24)return{label:'Talk',act:()=>run(()=>UI.say(CONFIG.boyfriendName,S.phase==='tasks'?'Hello!':'Good job!','bf','❤️'))};
  for(const l of S.lost){const s=SPOTS[l.s];if(s&&Math.hypot(P.x-(s[0]*T+8),P.y-(s[1]*T+12))<16)return{label:'Look',act:()=>run(()=>lostItem(l))}}
  if(window.Places&&window.Visits){const q=!night()&&Places.personNear(P.x,P.y,22),ql=lessonOf(q);if(ql)return{label:UI.nice(q.name),person:1,act:()=>run(()=>visit(ql))};if(q)return{label:'Talk',act:()=>run(()=>Visits.person(q))};
   const e=Places.exitAt(tx,ty);if(e&&!Places.exitOpen(e))return{label:UI.nice(e.name),act:()=>run(()=>Visits.exit(e))};
   if(e)return{label:UI.nice(e.name),act:()=>{Places.travel(e.to);save();hud()}};
   const sp=Places.spotNear(P.x,P.y);if(sp&&!(night()&&sp.job))return{label:UI.nice(sp.label||sp.name),pop:sp.pop||(sp.say&&typeof sp.act!=='function'&&!sp.job?1:0),act:()=>run(()=>Visits.spot(sp))}}
  return Alive.target('out')}
 if(G.scene==='home'){const u=Rooms.use('home',P.x,P.y);if(u==='bed')return{label:'Bed',act:()=>run(bed)};if(u==='calendar'&&window.DayCal)return DayCal.target();if(u==='photo'&&window.DadPhoto)return DadPhoto.target();if(u)return{label:FURN_NAME[u],act:()=>{P.dir='up';run(()=>dress(false,u))}};return Alive.target('home')}
 if(Rooms.atCounter(G.scene,P.x,P.y))return{label:'Talk',act:()=>{P.dir='up';run(()=>counter(G.scene))}};return null}

/* ---------- input ---------- */
const MOVE={w:'u',arrowup:'u',s:'d',arrowdown:'d',a:'l',arrowleft:'l',d:'r',arrowright:'r'};
// Mashing does not help: a second click on the same spot, or the same number key again, is ignored for half a second.
const mash={t:0,x:0,y:0,k:'',kt:0};
$('box').addEventListener('click',e=>{if(window.TEST||G.mini||!e.isTrusted||e.target.closest('input,select,textarea'))return;const n=performance.now();
 if(n-mash.t<500&&Math.hypot(e.clientX-mash.x,e.clientY-mash.y)<14){e.stopPropagation();e.preventDefault();return}mash.t=n;mash.x=e.clientX;mash.y=e.clientY},true);
const mashKey=k=>{if(window.TEST||G.mini||!/^[1-9]$|^enter$|^ $/.test(k))return false;const n=performance.now();if(k===mash.k&&n-mash.kt<500)return true;mash.k=k;mash.kt=n;return false};
window.addEventListener('keydown',e=>{if(/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName))return;const k=e.key.toLowerCase();
 // A held-down key repeats: ignore the repeats, so holding E can't skip lines she hasn't read, and holding T, B, M or I doesn't close what it opened.
 if(UI.isOpen){if((e.repeat&&/^(e|enter| |t|b|m|i)$/.test(k))||mashKey(k)){e.preventDefault();return}if(UI.keys(k))e.preventDefault();return}if(G.busy)return;
 if(MOVE[k]){keys[MOVE[k]]=true;e.preventDefault()}else if((k==='e'||k==='enter')&&target&&!e.repeat){e.preventDefault();target.act()}else if(k==='m')Minimap.open();else if(k==='escape'&&!e.repeat)$('b-set').click()});// Esc while walking: Settings, what the gear opens (ui-spec, Controls 7)
window.addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(MOVE[k])keys[MOVE[k]]=false});
window.addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
$('stage').addEventListener('click',e=>{if(UI.isOpen||G.busy)return;$('stage').focus();if(G.scene!=='out')return;
 const r=cv.getBoundingClientRect(),[x,y]=View.fromScreen((e.clientX-r.left)/r.width*View.W,(e.clientY-r.top)/r.height*View.H);// zoom included
 const b=B.find(b=>x>=b.x*T&&x<(b.x+b.w)*T&&y>=b.y*T&&y<(b.y+b.h)*T);if(b&&b.word)Snd.say(b.word);else if(Math.abs(x-13*T)<24&&Math.abs(y-11.5*T)<12)Snd.say('bus')});
$('b-map').onclick=()=>Minimap.open();
$('b-snd').onclick=()=>{Snd.muted=!Snd.muted;if(Snd.muted)Snd.stop();const bs=$('b-snd');bs.classList.toggle('muted',Snd.muted);bs.setAttribute('aria-pressed',Snd.muted?'true':'false');if(!window.Icons)bs.textContent=Snd.muted?'🔇':'🔊'};
$('b-set').onclick=()=>{if(!G.busy)run(async()=>{if(await settings()==='next')await nextDay()})};

/* ---------- loop ---------- */
let last=0;
// He takes up room at home like anyone else: she stops beside him, not on top of him (realism review #10).
const free=(x,y)=>World.free(G.scene,x,y)&&!(G.scene==='home'&&lessonHere('home')&&(h=>Math.abs(x-h.x)<11&&y>h.y-5&&y<h.y+8)(himAtHome())),camera=()=>World.camera(G.scene,P);
// One bad frame must not freeze the town: report the error once and keep the loop going.
function frame(t){try{tick(t)}catch(e){if(!frame.err){frame.err=1;console.error(e)}}requestAnimationFrame(frame)}
function tick(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;
 if(!UI.isOpen&&!G.busy){let dx=(keys.r?1:0)-(keys.l?1:0),dy=(keys.d?1:0)-(keys.u?1:0);if(dx&&dy){dx*=.707;dy*=.707}const sp=66*dt*(window.PickUp&&PickUp.slow(S)?.65:1),ox=P.x,oy=P.y;
  if(dx){const nx=P.x+dx*sp;if(free(nx,P.y))P.x=nx}if(dy){const ny=P.y+dy*sp;if(free(P.x,ny))P.y=ny}if(dx||dy)G.inBed=false;
  // Her feet keep pace with the ground: one walk frame for every 6 units she really moved (realism review #16:
  // she skated, and walked on the spot against a wall). Diagonally she faces sideways, the way she is going.
  const mx=P.x-ox,my=P.y-oy,md=Math.hypot(mx,my);if(md>0.01)P.step+=md/6;
  // Standing still uses the idle look; the walk plays only while she moves. She faces the way she walks.
  // Never stuck: if she is somewhere she can't walk out of, she moves to the nearest free floor (js/core/world.js).
  World.unstick(G.scene,P);
  P.moving=md>0.01;if(md>0.01)P.dir=Math.abs(mx)>0.01?(mx>0?'right':'left'):(my>0?'down':'up');else if(dx||dy)P.dir=dx?(dx>0?'right':'left'):(dy>0?'down':'up');
  // Walking down through a room's doorway takes her outside, with no key.
  if(G.scene!=='out'&&Rooms.atExit(P.x,P.y)){leave();return draw()}
  target=findTarget();if(target&&!window.TEST&&G.cool&&G.cool.k===coolKey(target)&&performance.now()-G.cool.t<COOL_MS)target=null;/* only a talk she started herself cools down: run() of the morning, a check or a timer never does (QA 19 Dec: her door and his button vanished for 5 s after the next day began) */if(target){const tg=target,go=tg.act;tg.act=(...x)=>{G.acted={k:tg,t:performance.now()};return go(...x)}}if(target){prompt.textContent='';UI.cap(prompt,'E');/* the label keeps its emoji (touch.js picks the action button's icon from it); the prompt shows the pixel icon (text check, 17 Dec) */const em=/\s*(❤️|❤|🔒)$/.exec(target.label);UI.el('span',em?target.label.slice(0,em.index):target.label,'',prompt);if(em&&em[1]==='🔒')UI.el('span','Closed','et-closed',prompt);/* a hanging Closed sign, not a lock (Daniel, 18 Dec) */else if(em&&window.Icons)prompt.appendChild(Icons.el('heart',1.5));prompt.style.display='flex'}else prompt.style.display='none';}
 else P.moving=false;
 draw()}
// One frame: js/core/world.js draws the ground, everything sorted by feet, light and js/alive.js's layers; markers go on top.
function draw(){const q=quest(),out=G.scene==='out',people=[],inBed=G.inBed&&G.scene==='home';
 if(out&&!night()){people.push({who:'driver',x:DRIVER.tx*T+8,y:DRIVER.ty*T+14,dir:'down',seed:1});if(!lessonHere('home')&&!(window.PickUp&&PickUp.on()))people.push({who:'him',x:BF.tx*T+8,y:BF.ty*T+14,dir:'down',seed:2});
  if(lessonHere('street')){const l=lilyAt();people.push({who:'passer-lily',x:l.x,y:l.y+2,dir:'down',seed:9})};
  (Town.people||[]).forEach((q,i)=>people.push({who:q.who,x:q.x*T+8,y:q.y*T+14,dir:q.dir||'down',seed:4+i,after:q.after}))}
 if(G.scene==='home'&&lessonHere('home')){const h=himAtHome();people.push({who:h.who||'him',x:h.x,y:h.y+2,dir:h.x>P.x?'left':'right',seed:2})}
 if(G.bf&&G.bf.scene===G.scene){people.push({who:(window.PickUp&&PickUp.wear&&PickUp.wear())||'him',x:G.bf.x,y:G.bf.y,dir:G.bf.x>P.x?'left':'right',seed:2});if(window.PickUp)PickUp.people(G).forEach(q=>people.push(q))}
 // Carrying him home: he rides piggyback on her shoulders (drawn just behind her). In bed: both tucked in (props.js).
 const he=!inBed&&!G.bf&&window.PickUp&&PickUp.walker&&PickUp.walker(S,G,P);if(he)people.push(he);// a night they walk home side by side (pickup.js, beside)
 const ride=S.carry&&!inBed&&!G.bf&&!he;// the two of them are one sprite then (char-her-carry-walk.png, js/core/actors.js)
 Props.sleepers=inBed?(window.PickUp&&PickUp.done(S)?['her']:['her','him']):null;// a night alone: his pillow stays empty
 World.draw(c,{scene:G.scene,P,worn:ride?[]:S.worn,meWho:ride?'her-carry':null,glow:out&&pulse()?q.target:null,dark:night(),people,hideMe:inBed,under:cc=>{if(window.PickUp)PickUp.under(cc,G)},over:cc=>{
  if(out){S.lost.forEach(l=>sparkle(SPOTS[l.s][0]*T+8,SPOTS[l.s][1]*T+8));
   if(!night()&&q.target==='bus')arrow(DRIVER.tx*T+8,DRIVER.ty*T-20);if(q.target==='street'&&S.phase==='tasks'){const l=lilyAt();arrow(l.x,l.y-36)}
   const pq=!night()&&personFor(q.target);if(pq)arrow(pq.x*T+8,pq.y*T-22);
   B.forEach(b=>{if(q.target===b.id&&!pq)arrow(b.dx*T+8,b.dy*T-20)})/* on the door itself, below the shop sign (it covered "CAFE" and the clinic's cross) */
   // in another place (March: Market Lane and Central Square): the arrow on the way out that leads there
   if(!pq&&q.target&&window.Places&&Places.wayTo&&!B.some(b=>b.id===q.target)){const w=Places.wayTo(q.target==='bf'&&G.bf&&G.bf.place?G.bf.place:q.target);if(w)arrow((w.x+(w.w>>1))*T+8,(w.y+(w.h>>1))*T-12)}}
  else if(G.scene==='home'){if(q.target==='home'&&S.phase==='tasks'){const h=himAtHome();arrow(h.x,overHead(h.y+2))}else if(q.target==='home'){if(!G.inBed){const b=Rooms.mark('home','bed',[98,86]);arrow(b[0],b[1])}}else if(q.target&&!G.busy)exitArrow()}
  // A mark over a shopkeeper means there is something to do here: today's job (arrow), or the nurse when she has lost hearts.
  // With the job somewhere else, the arrow shows the way out.
  else if(Rooms.npcOf(G.scene)){if(q.target===G.scene){const a=Rooms.arrowAt(G.scene);arrow(a[0],a[1])}else{if(G.scene==='clinic'&&S.hp<5&&!night())bubble(Rooms.arrowAt(G.scene)[0],Rooms.arrowAt(G.scene)[1]-2,'#7fe0b0');if(q.target&&!G.busy)exitArrow()}}
  if(G.bf&&G.bf.scene===G.scene)arrow(G.bf.x,overHead(G.bf.y));
}});}

/* ---------- who is speaking (talk frames in js/core/actors.js) ---------- */
Actors.voiceOwner=v=>{if(!v||v==='nar')return null;if(v==='bf')return'him';for(const id in D.SHOPS)if(D.SHOPS[id].voice===v)return Actors.BY_SHOP[id]||null;return null};

/* ---------- start ---------- */
// Only her name is written while asking, so her place and progress in an old save stay exactly as they were.
function boot(){load();if(window.Places){const id=(S.at&&S.at.p&&(Places.isOpen?Places.isOpen(S.at.p):Places.get(S.at.p)))?S.at.p:(Places.first?Places.first():'old-town');Places.load(id);if(window.Visits)Visits.rooms(Places.get(id))}hud();requestAnimationFrame(frame);// first launch: her name, then the language and the voice pack (ui/parts/firstrun.js); each is skipped once answered
 const first=[];if(!S.name&&!window.TEST&&window.FirstRun&&FirstRun.hello)first.push(()=>FirstRun.hello(S));if(!S.name&&!window.TEST)first.push(askName);if(window.FirstRun&&!window.TEST){first.push(()=>FirstRun.lang(S));first.push(()=>FirstRun.pack())}else if(window.FirstRun)FirstRun.apply(S.lang)
 if(first.length){G.busy=true;first.reduce((p,f)=>p.then(()=>f()).then(()=>UI.close()),Promise.resolve()).then(()=>{G.busy=false;boot2()},()=>{G.busy=false;boot2()});return}boot2()}
function boot2(){if(window.Welcome)Welcome.check();// after days away, Auntie Fong at the door (life/welcome.js)
 if(S.phase==='asleep'&&!S.finished&&today()!==S.napDate){S.day++;S.phase='new';S.carry=false}hud();
 if(window.Snippets&&Snippets.load)Snippets.load();
 if(S.phase==='new')run(beginDay);else if(S.phase==='asleep'){G.inBed=true;P.x=112;P.y=140;run(dayDone)}else{restorePlace();placeBF();if(S.phase==='tasks'&&window.Welcome&&Welcome.due())run(async()=>{await Welcome.play();tellQuest()});else tellQuest()}
 setInterval(savePlace,2000);addEventListener('pagehide',savePlace);document.addEventListener('visibilitychange',savePlace);
 // left open overnight with the card already closed: the morning starts when the page comes back or at her next tap
 const wakeUp=()=>{if(!document.hidden&&!G.busy&&newDay())run(nextDay)};document.addEventListener('visibilitychange',wakeUp);addEventListener('pageshow',wakeUp);addEventListener('focus',wakeUp);addEventListener('pointerdown',wakeUp);addEventListener('keydown',wakeUp)}
window.ET={S:()=>S,hud,save,G,P,SPOTS,keys,target:()=>target,quest,run,World,pickUp,dayDone,placeBF,enter,leave,counter,bed,B,T,DRIVER,talk,summary,dress,showMap,settings,phoneText};
const fontReady=(document.fonts&&document.fonts.load)?document.fonts.load('8px "Press Start 2P"'):Promise.resolve();
// On a phone the day waits for the Tap to play screen (ui/parts/touch.js), so the first lines can be heard.
const gate=()=>window.PhoneGate||null;
// a save lost from localStorage comes back from its IndexedDB copy before the game reads it (js/core/savecopy.js)
const restore=()=>window.SaveCopy&&!window.TEST?SaveCopy.restore(SAVE):null;
Promise.race([fontReady,new Promise(r=>setTimeout(r,1500))]).then(gate,gate).then(restore,restore).then(boot,boot);
})();
