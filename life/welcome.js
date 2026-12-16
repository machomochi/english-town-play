/* Welcome back (game/life/welcome.js): after three or more days away, the day opens with Auntie Fong at her door,
   happy to see her, with food and something that waited for her. That day has no morning quiz.
   Why: plans/research/winning-her-back.md (idea 1, "the way back is five minutes"; idea 4, "things pile up nicely")
   and plans/research/the-long-middle.md (idea 2, "a welcome back, not a catch-up"). Nothing is lost while she is away:
   coins, hearts and words wait (word reviews count game days, not real days, so no pile of reviews builds up).
   No coins for coming back (plans/research/coins-and-rewards.md, idea 8): she gets food and a capsule toy.

   Welcome.check()        main.js, at start: notes today's date and how many days she was away (S.back)
   Welcome.due()          days away when the welcome is still to be played, else 0
   Welcome.play()         the scene (Formats screen, falls back to UI.say); resolves when she has said goodbye
   Saves: S.back = {last: 'Y-M-D' (the last day she opened the game), away: days (0 = nothing waiting)};
   added here when missing, so old saves keep working. An old save without S.back never gets a welcome on its first start.
   Needs: formats/formats.js, ui/parts/speaker.js (Auntie Fong is in Speaker.CAST, levels/01-january.js).
   Lines: game/tools/life-lines.js lists them for recording. Offline, plain script, window.Welcome. */
(function(){
'use strict';
const MIN_DAYS=3;
const Welcome={MIN_DAYS};window.Welcome=Welcome;
const ET=()=>window.ET,S=()=>ET()&&ET().S&&ET().S();
const F=()=>window.Formats,TEST=!!window.TEST;
const FOOD=['cake','bread','cookie','apple','banana','orange','egg','noodles'];
// The lines, all in one place so tools/life-lines.js can record them.
const L=Welcome.LINES={
 hi:"Oh, you're back! It's so good to see you.",
 hiLong:'There you are! Welcome back, dear. I missed you.',
 her:'Hi, Auntie Fong!',
 food:'I made too much food yesterday. This is for you.',
 thanks:w=>w.charAt(0).toUpperCase()+w.slice(1)+'! Thank you!',
 yum:'Yum! You feel much better.',
 toy:'Oh, and my grandson got two of these. This one is for you.',
 toyGot:(w,n)=>'You got a little '+w+"! That's "+NUM[n]+' of eight.',
 bye:'Take it easy today, okay? See you later!',
 herBye:'See you!'};
const NUM=['zero','one','two','three','four','five','six','seven','eight'];
const ymd=s=>{const m=/^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(s||''));return m?Date.UTC(+m[1],+m[2]-1,+m[3]):NaN};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
Welcome.days=(a,b)=>{const x=ymd(a),y=ymd(b);return Number.isFinite(x)&&Number.isFinite(y)?Math.round((y-x)/864e5):0};
// The continue button, then it goes away (formats.js leaves it in the panel).
async function cont(sc,label){await sc.cont(label);sc.foot.querySelectorAll('.ls-go').forEach(x=>x.remove())}
function wait(ms){return new Promise(r=>setTimeout(r,TEST?Math.min(ms,20):ms))}
function save(){try{const e=ET();if(e&&e.save)e.save()}catch(e){}}
function hud(){try{const e=ET();if(e&&e.hud)e.hud()}catch(e){}}
const wt=id=>{const w=window.DATA&&DATA.WORDS&&DATA.WORDS[id];return (w&&w.t)||id};
function mine(s){const b=s.back;if(!b||typeof b!=='object'||Array.isArray(b))return s.back={last:'',away:0};
 if(typeof b.last!=='string'||!Number.isFinite(ymd(b.last)))b.last='';b.away=Number.isFinite(b.away)?Math.max(0,Math.min(999,Math.floor(b.away))):0;return b}
const played=s=>(s.day|0)>1||Object.keys(s.known||{}).length>0;

Welcome.check=function(){const s=S();if(!s)return 0;const had=!!s.back,b=mine(s),t=today();
 if(had&&b.last&&b.last!==t&&played(s)){const n=Welcome.days(b.last,t);if(n>=MIN_DAYS)b.away=Math.max(b.away,n)}
 b.last=t;return b.away};
Welcome.due=function(){const s=S();return s?mine(s).away:0};

// Her strongest food word: the one the word memory is surest of; a word she hasn't met yet only if she knows none.
function strongFood(s){const k=s.known||{},m=s.mem||{},have=FOOD.filter(w=>k[w]&&window.DATA&&DATA.WORDS[w]);
 if(!have.length)return{id:'cake',known:false};have.sort((a,b)=>((m[b]&&m[b].s)|0)-((m[a]&&m[a].s)|0));return{id:have[0],known:true}}
// A capsule toy she doesn't have yet, from the machine's current set (jobs/capsules.js).
function freeToy(s){const C=window.Capsules;if(!C||!C.SETS)return null;const id=C.current?C.current():'town',set=C.SETS[id];if(!set)return null;
 if(!s.capsules||typeof s.capsules!=='object'||Array.isArray(s.capsules))s.capsules={};const left=set.toys.filter(t=>!(s.capsules[t]>0));
 return left.length?{set:id,toy:left[Math.floor(Math.random()*left.length)],n:set.toys.length-left.length+1}:null}

Welcome.play=async function(){const s=S();if(!s)return;const b=mine(s),away=b.away;if(!away)return;
 b.away=0;save();// played once, even if she closes the game in the middle
 const food=strongFood(s),toy=freeToy(s);
 if(!F()||!F().screen){await UI.say('Auntie Fong',away>=14?L.hiLong:L.hi,'fong');if(s.hp<5){s.hp=5;hud()}save();return}
 const sc=F().screen({who:'fong',voice:'fong',name:'Auntie Fong',title:'Home'});
 try{
  sc.say(away>=14?L.hiLong:L.hi,{voice:'fong'});await cont(sc,L.her);sc.her(L.her);await wait(300);
  sc.pic(food.id);sc.say(L.food,{voice:'fong'});
  if(food.known){// one easy reply with her strongest food word; any pick is fine, the right one gets the tick
   const others=F().shuffle(FOOD.filter(w=>w!==food.id&&s.known&&s.known[w])).slice(0,2);
   if(others.length){const opts=F().shuffle([food.id].concat(others)).map(w=>({key:w,word:w,text:L.thanks(wt(w)),ok:w===food.id}));
    const r=await F().choose(sc,opts,{kind:'reply'});sc.area.querySelectorAll('.ls-opts').forEach(x=>x.remove());sc.her(r.picked.text)}
   else{await cont(sc,L.thanks(wt(food.id)));sc.her(L.thanks(wt(food.id)))}}
  else{await cont(sc,'Thank you!');sc.her('Thank you!')}
  await wait(400);
  if(s.hp<5){s.hp=5;hud();if(window.Snd&&Snd.beep)Snd.beep('star');await sc.say(L.yum,{voice:'nar',fig:null})}
  save();
  if(toy){sc.pic('');await wait(300);sc.pic(toy.toy);await sc.say(L.toy,{voice:'fong'});
   s.capsules[toy.toy]=(s.capsules[toy.toy]|0)+1;save();if(window.Snd&&Snd.beep)Snd.beep('star');
   await sc.say(L.toyGot(wt(toy.toy),toy.n),{voice:'nar',fig:null});await cont(sc,'Thank you!');sc.her('Thank you!')}
  sc.pic('');sc.say(L.bye,{voice:'fong'});await cont(sc,L.herBye);
 }finally{try{UI.close()}catch(e){}save()}};

// A phone left open for days in the background: welcome her when the page comes back, if she is walking about.
document.addEventListener('visibilitychange',()=>{try{if(document.hidden||TEST)return;const e=ET(),s=S();if(!e||!s||e.G.busy||(window.UI&&UI.isOpen))return;
 if(Welcome.check()&&s.phase==='tasks')e.run(()=>Welcome.play());else save()}catch(err){}});
})();
