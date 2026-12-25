/* Small surprises (game/life/surprise.js): now and then, as she leaves a lesson, the person there gives her something
   she couldn't predict: a capsule toy she is missing, a thing for her room, a snack when she is tired, or coins she
   "dropped". Never promised, never shown beforehand, at most one a day, never the same kind twice in a row.
   Why: plans/research/coins-and-rewards.md, idea 1 (promised rewards for doing a task lower the wish to do it;
   unexpected ones don't). Lessons give surprises; jobs give wages (game/jobs/jobs.js).

   Surprise.after(sh, id)   main.js, at the end of a lesson visit, before "Bye! See you!"
   Surprise.give(o)         one surprise now: o = {who, voice, title, kinds} (also used by game/life/presents.js)
   Chance: one in three after the first and the last lesson of a day (the second one has the errand), two in three
   once two days have passed without one. Not on the day the month's prize is given,
   and not in a month that says surprises: false in its level (October: no cookies and no clocks in 599 BC).
   Saves: S.surprise = {day: game day of the last one, kind: its kind, n: how many so far}; added here when missing.
   Needs: formats/formats.js; jobs/capsules.js for toys, js/alive.js's room things (S.alive.decor) for room gifts.
   Lines: game/tools/life-lines.js lists them for recording. Offline, plain script, window.Surprise. */
(function(){
'use strict';
const Surprise={};window.Surprise=Surprise;
const ET=()=>window.ET,S=()=>ET()&&ET().S&&ET().S();
const F=()=>window.Formats,TEST=!!window.TEST;
const NUM=['zero','one','two','three','four','five','six','seven','eight'];
// Room things that have a word card (her room's decor in DATA.TOWN.decor, js/alive.js), with the word it shows.
const DECOR_WORD={flowers:'flower',books:'book',clock:'clock'};
const L=Surprise.LINES={
 toy:'My nephew gave me two of these. Do you want one?',
 toyGot:(w,n)=>'You got a little '+w+"! That's "+NUM[n]+' of eight.',
 decor:'We have one too many of these. Take it home for your room!',
 decorGot:w=>'A new '+w+' for your room!',
 snack:'You look tired. Have a cookie!',
 yum:'Yum! You feel much better.',
 coins:'Oh, wait! Is this yours? It was under the table.',
 coinsGot:n=>NUM[n].charAt(0).toUpperCase()+NUM[n].slice(1)+' coins! Lucky you.',
 thanks:'Thank you!',yes:'Yes, please!'};
// The continue button, then it goes away (formats.js leaves it in the panel).
async function cont(sc,label){await sc.cont(label);sc.foot.querySelectorAll('.ls-go').forEach(x=>x.remove())}
function wait(ms){return new Promise(r=>setTimeout(r,TEST?Math.min(ms,20):ms))}
function save(){try{const e=ET();if(e&&e.save)e.save()}catch(e){}}
function hud(){try{const e=ET();if(e&&e.hud)e.hud()}catch(e){}}
const wt=id=>{const w=window.DATA&&DATA.WORDS&&DATA.WORDS[id];return (w&&w.t)||id};
function mine(s){const m=s.surprise;if(!m||typeof m!=='object'||Array.isArray(m))return s.surprise={day:0,kind:'',n:0};
 m.day=Number.isFinite(m.day)?Math.max(0,Math.floor(m.day)):0;m.kind=typeof m.kind==='string'?m.kind:'';m.n=Number.isFinite(m.n)?Math.max(0,Math.floor(m.n)):0;return m}

/* what she could get now */
function toyFor(s){const C=window.Capsules;if(!C||!C.SETS)return null;const set=C.SETS[C.current?C.current():'town'];if(!set)return null;
 const m=s.capsules&&typeof s.capsules==='object'&&!Array.isArray(s.capsules)?s.capsules:{};const left=set.toys.filter(t=>!(m[t]>0));
 return left.length?left[Math.floor(Math.random()*left.length)]:null}
function decorFor(s){const all=(window.DATA&&DATA.TOWN&&DATA.TOWN.decor)||[],a=s.alive&&typeof s.alive==='object'?s.alive:{},have=a.decor&&typeof a.decor==='object'?a.decor:{};
 const left=all.filter(d=>d&&d.price>0&&!d.skin&&DECOR_WORD[d.id]&&!have[d.id]);return left.length?left[Math.floor(Math.random()*left.length)]:null}
function kindsNow(s,wanted){const k=[];if(toyFor(s))k.push('toy');if(decorFor(s))k.push('decor');if((s.hp|0)<5)k.push('snack');k.push('coins');
 return wanted?k.filter(x=>wanted.includes(x)):k}

// true when there is something of these kinds to give now
Surprise.can=kinds=>{const s=S();return !!s&&kindsNow(s,kinds).length>0};
Surprise.after=async function(sh,id){const s=S();if(!s||!sh)return false;const m=mine(s);
 if(m.day===s.day||!(s.visit===1||s.visit===3)||sh.voice==='bf')return false;// not from him: he has his own moments
 const D=window.DATA||{};if(D.GIFT&&s.day===D.GIFT.day||D.LEVEL&&D.LEVEL.surprises===false)return false;
 const chance=s.day-m.day>2?2/3:1/3;if(Math.random()>=chance)return false;
 return Surprise.give({who:sh.voice,voice:sh.voice,name:sh.npc,title:sh.name})};

Surprise.give=async function(o){o=o||{};const s=S();if(!s)return false;const m=mine(s);
 let ks=kindsNow(s,o.kinds);if(ks.length>1)ks=ks.filter(k=>k!==m.kind);if(!ks.length)return false;
 const kind=ks[Math.floor(Math.random()*ks.length)];
 m.day=s.day|0;m.kind=kind;m.n++;save();
 const v=o.voice||'nar',who=o.who&&window.Speaker&&Speaker.CAST&&Speaker.CAST[o.who]?o.who:null;
 if(!F()||!F().screen){await UI.say(o.name||'',L[kind],v);give(s,kind);return true}
 const sc=F().screen({who,voice:v,name:o.name,title:window.UI&&UI.nice?UI.nice(o.title||''):o.title});
 try{await wait(200);await play(sc,s,kind,v)}finally{try{UI.close()}catch(e){}save();hud()}
 return true};

function give(s,kind){if(kind==='toy'){const t=toyFor(s);if(t){if(!s.capsules||typeof s.capsules!=='object'||Array.isArray(s.capsules))s.capsules={};s.capsules[t]=(s.capsules[t]|0)+1}}
 else if(kind==='decor'){const d=decorFor(s);if(d){if(!s.alive||typeof s.alive!=='object')s.alive={};if(!s.alive.decor||typeof s.alive.decor!=='object')s.alive.decor={};s.alive.decor[d.id]=1;place(s,d)}}
 else if(kind==='snack')s.hp=Math.min(5,(s.hp|0)+1);else s.coins=(s.coins|0)+3;save();hud()}

// It goes straight into a free spot in her room, so she sees it tonight (she can move it in Decorate).
function place(s,d){const a=s.alive;if(!a.place||typeof a.place!=='object'||Array.isArray(a.place))a.place={};const slot=(d.slots||[]).find(x=>!a.place[x]);if(slot)a.place[slot]=d.id}
async function play(sc,s,kind,v){const beep=n=>{if(window.Snd&&Snd.beep)Snd.beep(n)};
 if(kind==='toy'){const t=toyFor(s),C=window.Capsules,set=C.SETS[C.current?C.current():'town'];sc.pic(t);await sc.say(L.toy,{voice:v});
  await cont(sc,L.yes);sc.her(L.yes);s.capsules=s.capsules&&typeof s.capsules==='object'&&!Array.isArray(s.capsules)?s.capsules:{};s.capsules[t]=(s.capsules[t]|0)+1;save();beep('star');
  await sc.say(L.toyGot(wt(t),set.toys.filter(x=>s.capsules[x]>0).length),{voice:'nar',fig:null});await cont(sc,L.thanks);return}
 if(kind==='decor'){const d=decorFor(s),w=DECOR_WORD[d.id];sc.pic(w);await sc.say(L.decor,{voice:v});await cont(sc,L.thanks);sc.her(L.thanks);
  if(!s.alive||typeof s.alive!=='object')s.alive={};if(!s.alive.decor||typeof s.alive.decor!=='object'||Array.isArray(s.alive.decor))s.alive.decor={};s.alive.decor[d.id]=1;place(s,d);save();beep('star');
  await sc.say(L.decorGot(wt(w)),{voice:'nar',fig:null});await wait(600);return}
 if(kind==='snack'){sc.pic('cookie');await sc.say(L.snack,{voice:v});await cont(sc,L.thanks);sc.her(L.thanks);s.hp=Math.min(5,(s.hp|0)+1);hud();save();beep('star');
  await sc.say(L.yum,{voice:'nar',fig:null});await wait(600);return}
 const n=3+Math.floor(Math.random()*3);// three to five
 await sc.say(L.coins,{voice:v});await cont(sc,L.thanks);sc.her(L.thanks);s.coins=(s.coins|0)+n;hud();save();beep('coin');
 await sc.say(L.coinsGot(n),{voice:'nar',fig:null});await wait(600)}
})();
