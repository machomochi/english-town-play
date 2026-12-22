/* Rent (game/life/rent.js), Daniel's rule of 16 December: January is her own home, so no rent. From February, when she
   lives in a new place, rent is due every ten days at a set number of coins, told to her on the first morning.
   She pays it at bedtime on day 10, 20 and 30. If she doesn't have enough, she loses: the month starts again from
   day 1. Her words, word memory, coins and belongings stay, so nothing she learned is lost.
   Prices: Rent.TABLE (per ten days, one row per month); a month's level can set its own with level: {rent: {every, amount}}.
   Two more days (February's story, plans/story.md): level: {rent: {grace: {20: 22}, landlord: 'Mr Lau'}} moves that rent
   when its night comes: on day 20 she is told it is due on day 22 instead, and pays then (S.rent.moved = {20: 22})
   (levels/levels.js puts it in DATA.LEVEL). Why these numbers: plans/economy.md, "Rent".

   Rent.now()        {every, amount} for the live month, or null (January)
   Rent.next()       {day, amount} of the next rent to pay, for Today's mission, or null
   Rent.morning()    main.js beginDay: the first morning of a rent month tells her the rent; later mornings remind her
                     from three days before it is due
   Rent.night()      main.js nap: on a rent day takes the rent; resolves 'paid', 'lost' (the page reloads at day 1) or ''
   Saves: S.rent = {month, told: true once she has heard it, paid: {day: 1}}; added here when missing.
   Needs: levels/levels.js (Levels.live, Levels.start), formats/formats.js (falls back to UI.say).
   Lines: game/tools/life-lines.js lists them for recording. Offline, plain script, window.Rent. */
(function(){
'use strict';
// Coins per ten days. February to March about a quarter of what two shifts a day bring in; later months follow the
// place's pay (1.5 times from April, 2 from July, 3 from October; game/jobs/jobs.js Jobs.mult).
const TABLE={2:300,3:350,4:450,5:500,6:550,7:650,8:700,9:750,10:950,11:1000,12:1050};
const EVERY=10;
const Rent={TABLE,EVERY};window.Rent=Rent;
const ET=()=>window.ET,S=()=>ET()&&ET().S&&ET().S();
const F=()=>window.Formats,TEST=!!window.TEST,KEY='englishtown.save.v1';
const NUM=['zero','one','two','three','four','five','six','seven','eight','nine','ten'];
const month=()=>window.Levels&&Levels.live?Levels.live():1;
const mname=()=>window.Levels&&Levels.name?Levels.name():'January';
Rent.now=function(){const D=window.DATA||{},lv=D.LEVEL||{},m=month();
 if(lv.rent===false||m<2&&!lv.rent)return null;
 const r=lv.rent&&typeof lv.rent==='object'?lv.rent:{};const every=Math.max(1,Math.floor(+r.every||EVERY)),amount=Math.floor(+r.amount||TABLE[m]||0);
 const grace={};if(r.grace&&typeof r.grace==='object')Object.keys(r.grace).forEach(k=>{const a=Math.floor(+k),b=Math.floor(+r.grace[k]);if(a>0&&b>a)grace[a]=b});
 return amount>0?{every,amount,grace,landlord:typeof r.landlord==='string'?r.landlord:''}:null};
const money=n=>{const sg=window.DATA&&DATA.LEVEL&&DATA.LEVEL.moneySign;return sg?sg+n:n+' coins'};
const L=Rent.LINES={
 title:'Rent',
 intro:(m,a,e)=>'In '+m+', you pay rent: '+a+' every '+(NUM[e]||e)+' days.',
 when:e=>'You pay at bedtime on day '+e+', day '+2*e+' and day '+3*e+'.',
 warn:m=>"If you can't pay, "+m+' starts again from day one.',
 soon:(a,d,c)=>'Rent: '+a+' on day '+d+'. You have '+c+'.',
 tonight:(a,c)=>'Rent is due tonight: '+a+'. You have '+c+'.',
 paid:a=>'Rent day! You pay '+a+'.',
 left:c=>'You have '+c+' left. Well done!',
 grace:(w,a,d)=>'You ask '+(w||'the landlord')+' for two more days. Rent: '+a+' on day '+d+'.',
 short:(a,c)=>'Rent day. You need '+a+', but you have '+c+'.',
 again:m=>m+' starts again from day one. Your words stay with you.',
 ok:'OK',got:'Got it!'};
function wait(ms){return new Promise(r=>setTimeout(r,TEST?Math.min(ms,20):ms))}
function save(){try{const e=ET();if(e&&e.save)e.save()}catch(e){}}
function hud(){try{const e=ET();if(e&&e.hud)e.hud()}catch(e){}}
function mine(s){const m=month();let r=s.rent;if(!r||typeof r!=='object'||Array.isArray(r)||r.month!==m)r=s.rent={month:m,told:false,paid:{}};
 if(!r.paid||typeof r.paid!=='object'||Array.isArray(r.paid))r.paid={};if(!r.moved||typeof r.moved!=='object'||Array.isArray(r.moved))r.moved={};r.told=r.told===true;return r}
// the rent days still to pay after `day`: each due day, or the day it was moved to (grace)
function dueDays(r0,r,last){const out=[];for(let d=r0.every;d<=last;d+=r0.every)if(!r.paid[d])out.push({key:d,day:r.moved[d]||d});return out}
// One screen of narrator lines, each with its own button. Without the lesson screen, plain UI.say.
async function tell(lines,btn){if(!F()||!F().screen){for(const l of lines)await UI.say(L.title,l,'nar');return}
 const sc=F().screen({name:L.title,title:L.title});
 try{for(let i=0;i<lines.length;i++){await sc.say(lines[i],{voice:'nar',fig:null});await sc.cont(i===lines.length-1?btn||L.ok:L.ok);sc.foot.querySelectorAll('.ls-go').forEach(x=>x.remove())}}
 finally{try{UI.close()}catch(e){}}}
const nextDue=(day,e)=>Math.ceil(day/e)*e;

// the next rent still to pay, for Today's mission (ui/parts/mission.js): {day, amount: '¥300'}, or null
Rent.next=function(){const s=S(),r0=Rent.now();if(!s||!r0)return null;const last=((window.DATA&&DATA.DAYS)||[]).length;
 const x=dueDays(r0,mine(s),last).filter(d=>d.day>=(s.day|0))[0];return x?{day:x.day,amount:money(r0.amount)}:null};

Rent.morning=async function(){const s=S(),r0=Rent.now();if(!s||!r0)return;const r=mine(s),a=money(r0.amount),c=money(s.coins|0);
 if(!r.told){r.told=true;save();await tell([L.intro(mname(),a,r0.every),L.when(r0.every),L.warn(mname())],L.got);return}
 const last=((window.DATA&&DATA.DAYS)||[]).length,next=dueDays(r0,r,last).filter(x=>x.day>=(s.day|0))[0];if(!next)return;
 const due=next.day,left=due-(s.day|0);if(left===0)await UI.say(L.title,L.tonight(a,c),'nar');else if(left<=3)await UI.say(L.title,L.soon(a,due,c),'nar')};

Rent.night=async function(){const s=S(),r0=Rent.now();if(!s||!r0)return '';const day=s.day|0;const r=mine(s);
 // tonight's rent: a due day that wasn't moved, or a day a rent was moved to
 const it=dueDays(r0,r,day).filter(x=>x.day===day)[0];if(!it)return r.paid[day]?'paid':'';
 const a=money(r0.amount);
 if(it.key===day&&r0.grace[day]&&!r.moved[day]){r.moved[day]=r0.grace[day];save();await tell([L.grace(r0.landlord,a,r0.grace[day])],L.ok);return 'moved'}
 const key=it.key;
 if((s.coins|0)>=r0.amount){s.coins-=r0.amount;r.paid[key]=1;hud();save();if(window.Snd&&Snd.beep)Snd.beep('coin');
  await tell([L.paid(a),L.left(money(s.coins))],L.ok);return 'paid'}
 if(window.Snd&&Snd.beep)Snd.beep('no');
 await tell([L.short(a,money(s.coins|0)),L.again(mname())],L.ok);
 // lose: the month starts again at day 1; words, memory, coins and belongings stay (levels/levels.js Levels.start)
 const m=month();if(window.Levels&&Levels.start)Levels.start(s,m);else{s.day=1;s.phase='new';s.visit=0;s.napDate='';s.testDone=0;s.textDone=0;s.missionDone=0}
 s.rent={month:m,told:true,paid:{}};s.at=null;
 try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}
 setTimeout(()=>location.reload(),50);return 'lost'};
})();
