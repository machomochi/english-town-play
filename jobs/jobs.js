/* EnglishTown: jobs and money (plans/world-plan.md, "Jobs and money").
   A job is a mini-game she plays for a boss, who pays her. Jobs never open the next month; lessons do.

   Jobs.add({id, place, at, boss, voice, game, words, unit, offer, pay})
     at     {building:'bakery'} | {person:'lau'} | {spot:'pier'}, or a list of them: where she finds the work
            (ids from that place's file). The boss's name is the person's or building's own, else boss.
     game   a MiniGames name (game/minigames/<name>.js)
     skin   the place whose look and words the game takes (ctx.place in a lesson): 'fong' = Auntie Fong's family cards
     words  the word ids the shift uses; words she got wrong come first
     unit   [one, many] for the payslip: ['letter','letters'] -> "8 letters. Good job!"
     offer  what the boss says: "We're so busy today! Can you help me?"
     pay    false for play just for fun: she keeps the coins in her jar, no payslip, no levels
     payday a day number: the boss keeps the pay until then (Auntie Kam: "I pay at the end of the month."). The shifts'
            pay waits in S.jobs[id].owed; on that day, after the lesson at the job's building, Jobs.after pays it out,
            plus wage for each day she had her lesson there this month (wage, a number). Days: S.jobs[id].days.

   A shift: Trainee pays 10, Staff 20, Star 35 (+3 / +6 / +10 for a perfect shift), plus tips: half the coins in her jar.
   Two good shifts open the next level. The first shift of the day at each job pays double, a fourth shift at the
   same job that day pays half. A bad shift still pays 3. Later places pay more (Jobs.mult).
   Saves: S.jobs[id] = {lv, good, n, stars, day, today}; added here when missing, so old saves keep working.
   Jobs.after(shop) main.js visit, after each lesson: counts her days at a payday job's building and pays on payday.
   Hooks: Visits.jobHook (buildings, people, spots in game/places/visits.js). Needs: places.js, visits.js,
   minigames/minigames.js, formats/formats.js (falls back to UI.say). Offline, plain script, window.Jobs. */
(function(){
'use strict';
const Jobs={list:{},LEVELS:[null,{name:'Trainee',pay:10,tip:3,ask:'An easy shift, please.'},{name:'Staff',pay:20,tip:6,ask:'A busy shift, please!'},{name:'Star',pay:35,tip:10,ask:'The busiest one, please!'}]};
window.Jobs=Jobs;
const ET=()=>window.ET,S=()=>ET()&&ET().S&&ET().S();
const TEST=!!window.TEST;
/* the payslip's look; loaded once, from this folder */
try{if(document.head&&!document.getElementById('et-jobs-css')){const l=document.createElement('link');l.id='et-jobs-css';l.rel='stylesheet';const me=document.currentScript&&document.currentScript.src;l.href=me?me.replace(/[^/]*$/,'jobs.css'):'jobs/jobs.css';document.head.appendChild(l);}}catch(e){}

Jobs.mult=month=>month>=10?3:month>=7?2:month>=4?1.5:1;
Jobs.add=function(j){Jobs.list[j.id]=j;attach(j)};
// A job at one of January's lesson shops (at:{shop:'cafe'}): main.js asks before the shop's practice.
Jobs.forShop=function(id){const here=window.Town&&Town.place;const j=Object.values(Jobs.list).find(j=>(!here||j.place===here)&&[].concat(j.at||[]).some(a=>a&&a.shop===id));return j?j.id:null};
// Mark the building, person or spot in its place's data, so talking to it offers the work.
function attach(j){const pl=window.Places&&Places.get(j.place);if(!pl)return;[].concat(j.at||[]).forEach(a=>{
 if(a.building){const b=pl.B.find(x=>x.id===a.building);if(b)b.job=j.id}
 if(a.person){const q=pl.people.find(x=>x.id===a.person);if(q)q.job=j.id}
 if(a.spot){const s=pl.spots.find(x=>x.id===a.spot);if(s){s.job=j.id;s.act=()=>Jobs.offer(j.id)}}})}
Jobs.state=function(id){const s=S();if(!s)return{lv:1,good:0,n:0,stars:0,day:0,today:0};
 if(!s.jobs||typeof s.jobs!=='object'||Array.isArray(s.jobs))s.jobs={};
 let r=s.jobs[id];if(!r||typeof r!=='object')r=s.jobs[id]={lv:1,good:0,n:0,stars:0,day:0,today:0};
 r.lv=Math.max(1,Math.min(3,r.lv|0||1));r.good=Math.max(0,r.good|0);r.n=Math.max(0,r.n|0);r.stars=Math.max(0,r.stars|0);r.today=Math.max(0,r.today|0);
 if(r.day!==s.day){r.day=s.day;r.today=0}return r};
function save(){try{const e=ET();if(e&&e.save)e.save();else{const s=S();if(s)localStorage.setItem('englishtown.save.v1',JSON.stringify(s))}}catch(e){}}
function hud(){const s=S();if(!s)return;const e=document.getElementById('co');if(e)e.textContent=s.coins}
function wait(ms){return new Promise(r=>setTimeout(r,TEST?Math.min(ms,20):ms))}
// The words for a shift: this job's words she got wrong first, then the rest.
function words(j){const s=S(),mis=new Set((s&&s.mistakes)||[]);return (j.words||[]).slice().sort((a,b)=>(mis.has(b)?1:0)-(mis.has(a)?1:0))}

/* ---------- the screens ---------- */
const F=()=>window.Formats;
// The boss's line and her replies. Resolves the index she picked.
async function ask(name,title,line,replies,pre,voice){
 if(!F()){await UI.say(name,line,voice||'nar');return 0}
 const sc=F().screen({name,title});sc.say(line,{pre,voice:voice||'nar'});
 const r=await F().choose(sc,replies.map((t,i)=>({key:'r'+i,text:t,ok:i===0})),{kind:'reply',any:true});
 await wait(250);return +String(r.picked.key).slice(1)}
// The word for money in what a boss says: 'coins', or the month's own ('shells' in October, DATA.LEVEL.money).
const MW=()=>{const m=window.DATA&&DATA.LEVEL&&DATA.LEVEL.money;return m&&m!=='yuan'?m:'coins'};
// A line from the boss with one button to go on.
async function tell(name,title,line,btn,voice,spoken){
 if(!F()){await UI.say(name,line,voice||'nar');return}
 const sc=F().screen({name,title});sc.say(line,{spoken,voice:voice||'nar'});await sc.cont(btn||'OK')}
// The payslip she can read: what she did, then each part of the pay.
async function payslip(j,name,rows,total,line,spoken){
 if(!F()){await UI.say(name,line+' You earned '+total+' '+MW()+'.',j.voice||'nar');return}
 const sc=F().screen({name,title:'Payslip'});sc.say(line,{spoken,voice:j.voice||'nar'});
 const p=F().h('div','et-panel jobs-slip',null,sc.area);F().h('div','jobs-slip-h',j.title,p);
 rows.forEach(r=>{const row=F().h('div','jobs-row'+(r.dim?' dim':''),null,p);F().h('span',null,r.k,row);F().h('span','n',r.v,row)});
 const tr=F().h('div','jobs-row total',null,p);F().h('span',null,'Total',tr);const n=F().h('span','n',null,tr);
 if(window.Icons)n.appendChild(Icons.el('coin',2));F().h('span',null,String(total),n);
 const wl=window.Wish&&Wish.line&&Wish.line();if(wl)F().h('div','jobs-wish','Saving for '+wl,p);// her wish from the wish tree (wish.js)
 await sc.cont('Thank you!')}

/* ---------- a shift ---------- */
function play(j,level){return new Promise(res=>{const e=ET(),s=S();if(!window.MiniGames||!MiniGames.has||!MiniGames.has(j.game)){res(null);return}
 if(e&&e.G)e.G.mini=true;UI.open(true);
 const box=document.getElementById('box');
 MiniGames.start(j.game,{words:words(j),ctx:Object.assign({known:s?Object.keys(s.known||{}):[],shopWords:j.words||[],voice:j.voice,place:j.skin,day:s?s.day|0:0},typeof j.ctx==='function'?j.ctx(s):j.ctx),level,mount:box,autoplay:TEST,timeScale:TEST?4:1,silent:TEST,
  onDone:r=>{if(e&&e.G)e.G.mini=false;UI.close();res(r)}})})}
function plural(j,n){const u=j.unit||['order','orders'];return n+' '+(n===1?u[0]:u[1])}

// Talk to the boss, maybe work a shift; the screen is closed again at the end.
Jobs.offer=async function(id,who,o){try{return await offer(id,who,o)}finally{try{if(window.UI&&UI.isOpen)UI.close()}catch(e){}}};
async function offer(id,who,o){o=o||{};const j=Jobs.list[id];if(!j)return false;const s=S();if(!s)return false;
 const st=Jobs.state(id),name=j.own&&j.boss||who||j.boss||'',title=j.title||'';
 /* play just for fun: one question, then the game; the jar is hers */
 if(j.pay===false){
  const v=j.voice;const k=await ask(name,title,j.offer||'Do you want to play?',[j.yes||"Yes, let's play!",j.no||'Maybe later.'],'',v);if(k!==0){await tell(name,title,j.later||'Okay! Come back any time.','OK',v);return true}
  const r=await play(j,st.lv);if(!r||r.quit)return true;
  if(window.Errand)Errand.worked(id);// today's errand (errand.js) is done
  const c=Math.max(0,Math.min(10,r.coins|0));s.coins+=c;st.n++;if(r.stars>=2&&!r.failed&&st.lv<3&&++st.good>=2){st.lv++;st.good=0}
  miss(s,r.missed);hud();save();
  const said=r.stars>=3?'Wow, that was great!':r.stars>=2?'Well done!':'Good try! Again next time?';await tell(name,title,said+(c?' You found '+c+(c===1?' '+MW().slice(0,-1)+'.':' '+MW()+'.'):''),'Bye!',v,said);return true}
 /* paid work: the boss offers, she picks how busy (once she has earned it) */
 const L=Jobs.LEVELS,mult=Jobs.mult((window.Places&&Places.get(j.place)&&Places.get(j.place).month)||1),pay=lv=>Math.round(L[lv].pay*mult);
 const choices=[];for(let lv=st.lv;lv>=1;lv--)choices.push(lv);
 const replies=(choices.length>1?choices.map(lv=>L[lv].ask):['Yes, I can help!']).concat(o.extra?[o.extra]:[],['Not today, sorry.']);
 const cash=n=>window.Levels&&Levels.money?Levels.money(n):n+' coins',pre=choices.map(lv=>L[lv].name+' '+cash(pay(lv))).join('   ');
 const v=j.voice,k=await ask(name,title,j.offer||"We're so busy today! Can you help me?",replies,pre,v);
 if(o.extra&&k===choices.length)return 'extra';// e.g. "I just want to practise.": the shop's own lesson goes on
 if(k>=choices.length){await tell(name,title,j.later||'No problem. Come back any time!','OK',v);return true}
 const lv=choices[k];
 const r=await play(j,lv);
 if(!r||r.quit){await tell(name,title,"That's okay. Maybe another time!",'OK',v);return true}
 if(window.Errand)Errand.worked(id);
 /* the pay */
 const good=r.stars>=2&&!r.failed,perfect=r.stars>=3&&!r.failed,first=st.today===0,tired=st.today>=3;
 let base=good?pay(lv):Math.round(3*mult);const rows=[{k:L[lv].name+' pay',v:String(good?pay(lv):base)}];
 if(!good)rows[0].k='Pay (a hard day)';
 if(first){rows.push({k:'First shift today',v:'x2'});base*=2}
 else if(tired){rows.push({k:'Tired (4th shift)',v:'half'});base=Math.round(base/2)}
 const tips=Math.round(Math.max(0,Math.min(10,r.coins|0))/2),bonus=perfect?Math.round(L[lv].tip*mult):0;
 if(tips)rows.push({k:'Tips',v:'+'+tips});if(bonus)rows.push({k:'Perfect shift',v:'+'+bonus});
 const total=base+tips+bonus;
 const held=+j.payday>0&&!payDone(j,s,st);// a payday job: the boss keeps it until payday
 if(held){keep(j,s,st);st.owed+=total;rows.push({k:'Paid on day '+(+j.payday),v:'later'})}else s.coins+=total;
 st.n++;st.today++;if(perfect&&lv===3)st.stars++;
 miss(s,r.missed);
 let up='';if(good&&lv===st.lv&&st.lv<3){if(++st.good>=2){st.lv++;st.good=0;up="You're really good at this! Next time you can do the "+(st.lv===2?'busy':'busiest')+' shift. It pays '+pay(st.lv)+' '+MW()+'.'}}
 hud();save();
 const verdict=perfect?'Perfect! Not one mistake!':good?'Good job!':'Good try! It gets easier.',line=(r.score?plural(j,r.score)+'. ':'')+verdict;
 await payslip(j,name,rows,total,line,verdict);
 if(held&&j.held)await tell(name,title,j.held,'Okay!',v);
 if(up)await tell(name,title,up,'Great!',v);
 return true}
/* ---------- payday jobs: the pay waits for its day (Auntie Kam pays on day 30) ---------- */
const month=()=>window.Levels&&Levels.live?Levels.live():1;
// the month's record for a payday job: owed pay, the days of lessons there, paid yet
function keep(j,s,st){const m=month();if(st.m!==m){st.m=m;st.owed=0;st.days=[];st.paid=false}
 st.owed=Math.max(0,st.owed|0);st.days=Array.isArray(st.days)?st.days.filter(d=>Number.isInteger(d)&&d>0&&d<=31):[];return st}
function payDone(j,s,st){return st.m===month()&&st.paid===true}
function here(j,shop){const pl=window.Town&&Town.place;return (!pl||j.place===pl)&&[].concat(j.at||[]).some(a=>a&&(a.building===shop||a.shop===shop))}
Jobs.after=async function(shop){try{const s=S();if(!s)return;
 for(const j of Object.values(Jobs.list)){if(!(+j.payday>0)||!here(j,shop))continue;const st=keep(j,s,Jobs.state(j.id));
  if(!st.days.includes(s.day|0))st.days.push(s.day|0);save();
  if((s.day|0)<+j.payday||st.paid)continue;
  const wage=Math.max(0,+j.wage||0),n=st.days.length,cash=x=>window.Levels&&Levels.money?Levels.money(x):x+' coins';
  const rows=[];if(wage)rows.push({k:n+(n===1?' day':' days')+' at the stall',v:'+'+wage*n});if(st.owed)rows.push({k:'Extra shifts',v:'+'+st.owed});
  const total=wage*n+st.owed;st.paid=true;st.owed=0;s.coins+=total;hud();save();
  if(window.Snd&&Snd.beep)Snd.beep('coin');
  const name=j.boss||'',line=j.paid||'Here is your pay.';
  await payslip(Object.assign({},j,{title:j.payTitle||j.title}),name,rows,total,line+' '+cash(total)+'.',line)}
 }finally{try{if(window.UI&&UI.isOpen)UI.close()}catch(e){}}};
function miss(s,ids){const D=window.DATA&&DATA.WORDS;if(!Array.isArray(s.mistakes))s.mistakes=[];(ids||[]).forEach(id=>{if((!D||D[id])&&!s.mistakes.includes(id))s.mistakes.push(id)})}

/* buildings, people and spots ask here first (game/places/visits.js) */
if(window.Visits)Visits.jobHook=(x,who)=>x&&x.job?Jobs.offer(x.job,who):false;
})();
