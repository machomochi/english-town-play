/* EnglishTown: the jobs in Chang'an (April; plans/04-april/build-notes.md section 5, mini-games.md "Jobs in Chang'an"). Data and
   one small gate; the shift engine is jobs.js, the model is jobs/central-square.js. Loaded with April's own files
   (levels/later.js), after game/places/changan.js. April's fun breaks (Drum Run, chess, kite, polo, dragon boats) are in
   jobs/breaks.js. month:4 lists the games under April on the practice page.
     Paid shifts (the boat fare, dinners at the gate, Daniel's medicine): zhou-fruit, gate-messenger, an-helper, liu-frame, pearl-walker.
     Her maid's work and the class, for the coins she finds: washing, yu-picnic, sword-class.
     Off the Script, no wage either: feng-truth, coco-truth, guard-truth. What they say first is their line from the film, and when she
     says no they simply say it again: that is the blink (plans/04-april/story.md, "The rule of this world"). skin tells the game whose scene it is.
   at: the building, spot and person ids of the place. day: the day of April the work opens; before that the building, person or
   spot does not know about it (the gate below), and in later months it stays open. The games choose their own words; words here
   are what a shift reviews first when she got them wrong. English: April's grammar, two short sentences at most (build notes 1). */
(function(){
'use strict';
if(!window.Jobs)return;
const P='changan',M=4;
const LIST=[
 /* ---------- paid ---------- */
 {id:'gate-messenger',day:2,at:{building:'dogs'},title:'Gate messenger',boss:'Sergeant Guo',voice:'guo',game:'number3',unit:['visitor','visitors'],
  words:['tall','thin','strong','young','funny','shy','kind','he','him'],
  offer:'My gate is full of mothers and wives today! Can you help me, A-Luo?',later:'All right. Mothers can wait. Soldiers can wait.'},
 {id:'zhou-fruit',day:3,at:{building:'fruit'},title:'Fruit seller',boss:'Old Zhou',voice:'zhou',game:'melon',unit:['customer','customers'],
  words:['ripe','sour','heavy','fruit','very','fresh','old','big','small'],
  offer:'The market is open, and look at this line! Can you help me?',later:'No problem. My pears are not in a hurry.'},
 {id:'an-helper',day:11,at:{building:'parkclinic'},title:"Doctor An's helper",boss:'Doctor An',voice:'dran',game:'interpreter',unit:['patient','patients'],
  words:['tired','hurt','fever','headache','stomach','cough','he','she','they','his','her','their'],
  offer:'These people are sick, and they speak no English. Can you speak for them?',later:"That's all right. My door is always open."},
 {id:'liu-frame',day:14,at:{building:'photo'},title:"The painter's helper",boss:'Master Liu',voice:'liu',game:'whoswho',unit:['picture','pictures'],
  words:['son','daughter','husband','wife','parent','child','tall','young','he','she','his','her'],
  offer:'Another big family is here! Can you hold the frame for me?',later:'Very well. My brush needs a rest too.'},
 {id:'pearl-walker',day:17,at:{building:'pavilion'},title:"Pearl's walk",boss:'Lady Wei',voice:'ladywei',game:'maxsit',unit:['command','commands'],
  words:['sit','come','stop','run','go','wait','away'],
  offer:'Pearl is very noisy this morning. Can you take her round the garden?',later:'Another day, then. Quiet, Pearl!'},
 /* ---------- the maid's own work: she keeps the coins she finds ---------- */
 {id:'washing',day:4,at:{spot:'washyard'},pay:false,title:'Washing day',boss:'Auntie Feng',voice:'feng',game:'whose',
  words:['his','her','mine','our','their','clean','dirty'],
  offer:'A-Luo! Look at all this washing! Can you help me?',yes:'Yes, Auntie!',no:'Sorry, Auntie. I am busy.',later:'Busy! Everybody in this house is busy.'},
 {id:'yu-picnic',day:16,at:{building:'picnic'},pay:false,title:'Lunch on the grass',boss:'Auntie Yu',voice:'kiteyu',game:'picnic',
  words:['hungry','thirsty','warm','cool','he','she','we','they','us','them','together'],
  offer:'Lunch is ready, and everybody is hungry! Can you help me, dear?',yes:'Yes, of course!',no:'Not today, sorry.',later:'All right, dear. Come and eat with us later!'},
 {id:'sword-class',day:17,at:{spot:'garden'},pay:false,title:'Sword dance class',boss:'Madam Gongsun',voice:'gongsun',game:'taichi',
  words:['arm','leg','hand','foot','head','left','right','up','down','slow'],
  offer:'Good morning! Your sword is here. Are you ready?',yes:'Yes, I am ready!',no:'Not today, sorry.',later:'Then sit down and watch us.'},
 /* ---------- Off the Script ---------- */
 {id:'feng-truth',day:13,at:[{building:'home'},{shop:'home'}],skin:'feng',pay:false,title:'Talk to Auntie Feng',boss:'Auntie Feng',voice:'feng',game:'offscript',
  words:['tired','kind','busy','proud','am','is','are'],
  offer:'A-Luo! You are late!',yes:'Auntie Feng, are you okay?',no:'Sorry, Auntie!',later:'A-Luo! You are late!'},
 {id:'coco-truth',day:14,at:{building:'silkshop'},skin:'coco',pay:false,title:'Talk to Coco',boss:'Coco',voice:'silkcoco',game:'offscript',
  words:['busy','happy','sad','tired','nervous','am','is','are'],
  offer:'Good morning! Green silk for your lady?',yes:'Coco, are you happy?',no:'Not today, thank you.',later:'Good morning! Green silk for your lady?'},
 {id:'guard-truth',day:25,at:[{building:'palacegate'},{spot:'palacegate'},{person:'guard'}],skin:'guard',pay:false,title:'Talk to the guard',boss:'The guard',voice:'guard',game:'offscript',
  words:['tired','hungry','cool','nervous','they','he','am','is','are'],
  offer:'Stop! No maids at this gate!',yes:'Are you tired, sir?',no:'Okay, okay!',later:'Stop! No maids at this gate!'}];

const S=()=>window.ET&&ET.S&&ET.S();
/* open from its day of April, and in every later month */
const open=j=>{const s=S();if(!s)return false;const m=(s.month|0)||1;return m>M||(m===M&&(s.day|0)>=j.day);};
/* jobs.js has marked the building, person or spot with this job: from now on it answers only from the job's day on */
function gate(j){const pl=window.Places&&Places.get&&Places.get(P);if(!pl)return;
 const hide=(x,key,val)=>{if(x)try{Object.defineProperty(x,key,{configurable:true,enumerable:true,get(){return open(j)?val:null;},set(v){}});}catch(e){}};
 [].concat(j.at||[]).forEach(a=>{
  if(a.building)hide((pl.B||[]).find(b=>b.id===a.building),'job',j.id);
  if(a.person)hide((pl.people||[]).find(q=>q.id===a.person),'job',j.id);
  if(a.spot){const s=(pl.spots||[]).find(q=>q.id===a.spot);hide(s,'job',j.id);hide(s,'act',()=>Jobs.offer(j.id));}});}
LIST.forEach(j=>{Jobs.add(Object.assign({place:P,month:M},j));gate(j);});
/* Jobs.forShop (home, whose counter is main.js's own) asks by place: before its day the job is not there */
const forShop=Jobs.forShop;Jobs.forShop=function(id){const r=forShop.call(this,id),j=r&&LIST.find(x=>x.id===r);return j&&!open(j)?null:r;};
window.ChanganJobs={list:LIST,open,today:()=>{const s=S();return s&&((s.month|0)||1)===M?LIST.filter(j=>j.day===(s.day|0)):[];}};
})();
