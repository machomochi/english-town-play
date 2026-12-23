/* EnglishTown: the film's own work on Central Square (March; plans/03-march/mini-games.md sections 7 to 9 and "Where each game opens").
   Data and one small gate; the shift engine is jobs.js. Loaded with March's own files (levels/later.js), after the games and
   game/places/film-set.js, so none of this exists before March. The square's everyday jobs are in jobs/central-square.js, the
   fun breaks (Stay Still at the soldiers' bench, day 18) in jobs/breaks.js.
     extras    the costume tent, Mrs Poon, from day 6      clapper  the camera, Kit, from day 8
     runlines  the fountain steps, Daniel, from day 11     runlines-leo  the gate, Leo in the General's armour, from day 15
   A film job pays a little less than the Terrace. day: the day of March it opens; the film leaves on day 30, and all of it stops.
   ctx: what the game gets besides the usual (who reads the cues). Words: what a shift reviews first when she got them wrong. */
(function(){
'use strict';
if(!window.Jobs)return;
const P='central-square',M=3,LAST=29;
const LIST=[
 {id:'extras',day:6,at:{building:'tent'},title:'Costume helper',boss:'Mrs Poon',voice:'poon',game:'extras',unit:['extra','extras'],
  words:['large','medium','small','soldier','lady','maid','costume','red','blue'],
  offer:'I have two hands and forty soldiers. Can you help me?',later:'The soldiers are waiting. Come back soon.'},
 {id:'clapper',day:8,at:{spot:'camera'},title:'Clapperboard',boss:'Kit',voice:'kit',game:'clapper',unit:['take','takes'],
  words:['thirteen','thirty','fourteen','forty','scene','camera','film'],
  offer:'Can you hold the clapperboard for an hour? I have to be in three places!',later:'OK. Come back when you have a minute.'},
 {id:'runlines',day:11,at:[{person:'daniel'},{spot:'steps'}],pay:false,title:'Run lines',boss:'Daniel',voice:'bf',game:'runlines',
  words:['line','say','again','slowly','ready'],ctx:()=>({partner:'bf'}),
  offer:'Do you have a minute? We can say your lines together.',yes:"Yes, let's go!",no:'Not now. I have to work.',later:'Okay. The pigeons will wait.'},
 {id:'runlines-leo',day:15,at:[{person:'leolin'}],pay:false,title:'Run lines with Leo',boss:'Leo',voice:'leolin',game:'runlines',
  words:['line','gate','sir','please','this'],ctx:()=>({partner:'leolin'}),
  offer:'Do you want to say the gate scene with me? I need it too.',yes:"Yes, let's go!",no:'Not now, sorry.',later:'Any time. I am always at the gate.'}];

const S=()=>window.ET&&ET.S&&ET.S();
const open=j=>{const s=S();return !!s&&((s.month|0)||1)===M&&(s.day|0)>=j.day&&(s.day|0)<=LAST;};
const at=(kind,id)=>LIST.find(j=>[].concat(j.at).some(a=>a[kind]===id));
/* the job of a person or a building of the set today, or null: places/film-set.js asks, because it builds them new every day */
const job=(kind,id)=>{const j=at(kind,id);return j&&open(j)?j.id:null;};
LIST.forEach(j=>Jobs.add(Object.assign({place:P,month:M},j)));
/* a spot answers with its own small line until the job opens (the camera on day 2), and does nothing if it has none */
const pl=window.Places&&Places.get&&Places.get(P);
if(pl)LIST.forEach(j=>[].concat(j.at).forEach(a=>{const s=a.spot&&pl.spots.find(x=>x.id===a.spot);if(!s)return;const line=s.line,name=s.name;
 const hide=(k,yes,no)=>Object.defineProperty(s,k,{configurable:true,enumerable:true,get(){return open(j)?yes:no;},set(){}});
 hide('job',j.id,null);hide('act',()=>Jobs.offer(j.id),line?()=>window.UI&&UI.say(name,line,'nar',''):null);}));
window.FilmJobs={list:LIST,open,job};
if(window.Breaks&&Breaks.attach)Breaks.attach();
})();
