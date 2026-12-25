/* EnglishTown: the jobs and fun breaks in Stillwater (August; plans/08-august/mini-games.md, "When each game opens"). Data only; the
   shift engine is jobs.js, the model is jobs/central-square.js. month:8 lists the games under August on the practice page.
   Where each one is: building and spot ids of game/places/stillwater.js, the same as the lesson places of levels/08-august.js.
   day: the day of the month it opens; before that the place says nothing about it (gate, as in jobs/changan.js). The games choose their own words; words here are what a
   shift reviews first when she got them wrong. */
(function(){
'use strict';
if(!window.Jobs)return;
const P='stillwater',M=8,LIST=[];
const S=()=>window.ET&&ET.S&&ET.S();
/* open from its day of August, and in every later month */
const open=j=>{const s=S();if(!s)return false;const m=(s.month|0)||1;return m>M||(m===M&&(s.day|0)>=j.day);};
/* jobs.js has marked the building, person or spot with this job: from now on it answers only from the job's day on */
function gate(j){const pl=window.Places&&Places.get&&Places.get(P);if(!pl)return;
 const hide=(x,key,val)=>{if(x)try{Object.defineProperty(x,key,{configurable:true,enumerable:true,get(){return open(j)?val:null;},set(v){}});}catch(e){}};
 [].concat(j.at||[]).forEach(a=>{
  if(a.building)hide((pl.B||[]).find(b=>b.id===a.building),'job',j.id);
  if(a.person)hide((pl.people||[]).find(q=>q.id===a.person),'job',j.id);
  if(a.spot){const s=(pl.spots||[]).find(q=>q.id===a.spot);hide(s,'job',j.id);hide(s,'act',()=>Jobs.offer(j.id));}});}
function add(j){LIST.push(j);Jobs.add(j);gate(j);}
/* paid work */
add({id:'dot-board',place:P,month:8,day:2,at:{building:'phone'},title:'At the switchboard',boss:'Dot',voice:'dot',game:'holdline',unit:['call','calls'],
 words:['monday','tuesday','thursday','friday','goingto','lets','before','after'],
 offer:"The lights won't stop blinking today, love! Can you take some calls for me?",later:"No worries, love. I'll manage."});
add({id:'song-clocks',place:P,month:8,day:5,at:{building:'clocks'},title:"Clockmaker's helper",boss:'Mr Song',voice:'song',game:'setclock',unit:['clock','clocks'],
 words:['oclock','half','before','after','hour','minute'],
 offer:'My clocks have all wandered off again. Can you help me set them right?',later:'No hurry at all, my dear. There never is, here.'});
add({id:'tan-board',place:P,month:8,day:13,at:{building:'station'},title:"Station master's helper",boss:'Mr Tan',voice:'tan',game:'timetable',unit:['train','trains'],
 words:['first','last','before','after','morning','afternoon','evening','half'],
 offer:'I have a whole board to fill, and only one piece of chalk. Will you write it with me?',later:'Quite all right. The board has waited forty years.'});
add({id:'song-tower',place:P,month:8,day:29,at:{building:'tower'},title:'Winding the big clock',boss:'Mr Song',voice:'song',game:'windclock',unit:['job','jobs'],
 words:['first','second','third','last','before','after'],
 offer:"It's time to wind the big clock. Can you give me a hand, my dear?",later:"Then I'll ask the children. They love the big key."});
/* learning games just for the pleasure of it: she keeps the coins she finds */
add({id:'ho-calendar',place:P,month:8,day:9,at:{building:'classroom'},pay:false,title:'The town calendar',boss:'Miss Ho',voice:'missho',game:'towncal',
 words:['january','february','march','april','may','june','july','august','september','october','november','december','first','second','third','last'],
 offer:'The children all want their birthdays on the calendar. Can you help us put them up?',yes:"Yes, I'd love to!",no:'Not today, sorry.'});
add({id:'daniel-line',place:P,month:8,day:10,at:{spot:'booth-two'},pay:false,title:'A bad line',boss:'Daniel',voice:'bf',game:'badline',
 words:['goingto','leave','arrive','maybe','start','finish'],
 offer:"The line's bad today, but I can try him again for you, love. Do you want to talk to him?",yes:'Yes, please!',no:'Maybe later.'});
add({id:'iris-plan',place:P,month:8,day:26,at:{person:'iris'},pay:false,title:'The wedding day',boss:'Iris',voice:'iris',game:'weddingday',
 words:['before','after','first','last','morning','afternoon'],
 offer:"I've got a date! Now I need a whole day to go with it. Can you help me plan it?",yes:"Of course! Let's plan it!",no:'Not now, sorry.'});
add({id:'lin-trays',place:P,month:8,day:2,at:[{building:'home'},{shop:'home'}],pay:false,title:'Late for work',boss:'Master Lin',voice:'lin',game:'latesw',
 words:['getup','shower','brush','gotobed','always','usually','sometimes','never','first','last','before','after'],
 offer:'There goes the bell, and my trays are waiting! Are you up, Chloe?',yes:"Yes! I'm getting ready!",no:'Not yet, sorry.'});
/* fun breaks, no English */
add({id:'stones-paul',place:P,month:8,day:3,at:{spot:'skip-stones'},pay:false,title:'Skipping stones',boss:'Paul',voice:'paul',game:'skipstone',
 offer:'My boat came back again. Do you want to skip some stones while we wait?',yes:'Yes, why not?',no:'Not now, thanks.'});
add({id:'tea-hills',place:P,month:8,day:8,at:{spot:'tea-terrace'},pay:false,title:'Tea picking',boss:'Auntie Fan',voice:'fan',game:'teapick',
 offer:"Take a basket, dear. Only the small, bright leaves. The old ones make terrible tea.",yes:"Okay, I'll try!",no:'Not today, sorry.'});
add({id:'lamp-daniel',place:P,month:8,day:25,at:{spot:'mist-lamp'},pay:false,title:'A lamp in the mist',boss:'Chloe',voice:'nar',game:'lamplight',
 offer:"There's a small light out in the mist. It's him. Do you want to answer?",yes:'Yes!',no:'Not yet.'});
/* her room asks by place (Jobs.forShop): before its day the job is not there */
const forShop=Jobs.forShop;Jobs.forShop=function(id){const r=forShop.call(this,id),j=r&&LIST.find(x=>x.id===r);return j&&!open(j)?null:r;};
/* Her room has no counter, so Master Lin calls up the stairs: standing by them offers Late for Work (main.js asks Alive.target there) */
function stairs(){const A=window.Alive;if(!A||!A.target||A.target.sw)return;const old=A.target;
 A.target=function(scene){const t=old.apply(this,arguments);if(t||scene!=='home'||!window.ET||!ET.P)return t;const s=S(),j=LIST.find(j=>j.id==='lin-trays');
  if(!s||((s.month|0)||1)!==M||s.phase!=='tasks'||!open(j)||Math.hypot(ET.P.x-262,ET.P.y-146)>28)return t;
  return{label:'Master Lin',act:()=>ET.run(()=>Jobs.offer(j.id))}};A.target.sw=true}
stairs();if(window.addEventListener){addEventListener('DOMContentLoaded',stairs);addEventListener('load',stairs);}
window.StillwaterJobs={list:LIST,open,today:()=>{const s=S();return s&&((s.month|0)||1)===M?LIST.filter(j=>j.day===(s.day|0)):[];}};
})();
