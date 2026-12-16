/* Presents for the neighbours (game/life/presents.js): she buys a treat "to go" (or a flower at Lily's stall), carries it
   in her bag, and gives it to someone in the street. They thank her with the thing's word, and every third present to
   the same person, they give her a surprise back. A friendship only ever warms; nothing sours or runs out.
   Why: plans/research/coins-and-rewards.md, idea 4 (pleasant things that get used up keep coins worth having) and
   plans/research/cozy-daily-return.md, idea 5 (gifts she gives, remembered and thanked with the item's word).
   The coin sink and prices: plans/economy.md.

   Presents.room()        true while her bag has space (three things)
   Presents.put(id)       a word id into her bag (game/jobs/buy.js, "To go, please.")
   Buy.SHOPS.flowers      Lily's flower stall sells flowers (the stall is 'flowers' in game/places/old-town.js)
   Visits.person          wrapped: with something in her bag, she can say "This is for you!" before the usual talk
   Saves: S.bag = [word ids], S.friends = {person id: presents given}, S.gave = {person id: game day};
   added here when missing, so old saves keep working.
   Needs: places/visits.js, jobs/buy.js, formats/formats.js; life/surprise.js for the present back.
   Lines: game/tools/life-lines.js lists them for recording. Offline, plain script, window.Presents. */
(function(){
'use strict';
const BAG=3,BACK_EVERY=3;
const Presents={BAG};window.Presents=Presents;
const ET=()=>window.ET,S=()=>ET()&&ET().S&&ET().S();
const F=()=>window.Formats,TEST=!!window.TEST;
const L=Presents.LINES={
 give:'This is for you!',hello:'Hello!',
 thanks:t=>t+'? For me? Thank you so much!',
 back:'Wait! I have something for you, too.',
 bagged:'You put it in your bag. Give it to a friend!',
 full:'Your bag is full. Give something to a friend first!',
 forHere:'For here or to go?',here:'For here, please.',toGo:'To go, please.'};
function save(){try{const e=ET();if(e&&e.save)e.save()}catch(e){}}
function wait(ms){return new Promise(r=>setTimeout(r,TEST?Math.min(ms,20):ms))}
const okWord=id=>!!(window.DATA&&DATA.WORDS&&DATA.WORDS[id]);
function bag(s){if(!Array.isArray(s.bag))s.bag=[];s.bag=s.bag.filter(x=>typeof x==='string'&&okWord(x)).slice(0,BAG);
 ['friends','gave'].forEach(k=>{if(!s[k]||typeof s[k]!=='object'||Array.isArray(s[k]))s[k]={}});return s.bag}
Presents.room=()=>{const s=S();return !!s&&bag(s).length<BAG};
Presents.put=id=>{const s=S();if(!s||!okWord(id)||bag(s).length>=BAG)return false;s.bag.push(id);save();return true};
Presents.bag=()=>{const s=S();return s?bag(s).slice():[]};
// "A flower? For me?", "Cake? For me?" (no article for cake, bread, rice, noodles, soup: formats.js Formats.art)
const what=id=>{const a=F()&&F().art?F().art(id):((DATA.WORDS[id]||{}).t||id);return a.charAt(0).toUpperCase()+a.slice(1)};
Presents.what=what;

/* Lily's flower stall: a flower always goes in her bag (game/jobs/buy.js reads keep and title) */
if(window.Buy&&window.Buy.SHOPS&&!window.Buy.SHOPS.flowers)window.Buy.SHOPS.flowers={voice:'lily',title:'Flowers',menu:[{id:'flower',price:3,ask:'A flower, please.',keep:true}]};

/* giving, in the street */
function hook(){const V=window.Visits;if(!V||!V.person||V.person._presents)return;const orig=V.person;
 V.person=async function(q){const s=S();if(!s||!q||!bag(s).length||s.gave[q.id]===s.day||!F()||!F().screen)return orig.apply(this,arguments);
  const v=q.voice||q.id,who=window.Speaker&&Speaker.CAST&&Speaker.CAST[v]?v:null,name=window.UI&&UI.nice?UI.nice(q.name||''):q.name;
  let gave=false,back=false,hi=false;
  const sc=F().screen({who,voice:v,name,title:name});
  try{
   const line=[].concat(q.say||'Hello!')[0];sc.say(line,{voice:v});
   const opts=bag(s).map((id,i)=>({key:'g'+i,word:id,text:L.give,ok:true})).concat([{key:'hi',text:L.hello,ok:true}]);
   const r=await F().choose(sc,opts,{kind:'reply',any:true,pic:true});sc.area.querySelectorAll('.ls-opts').forEach(x=>x.remove());
   if(r.picked.key==='hi'){hi=true;return}
   const id=s.bag.splice(+r.picked.key.slice(1),1)[0];sc.her(L.give);gave=true;
   s.gave[q.id]=s.day;s.friends[q.id]=(s.friends[q.id]|0)+1;save();
   sc.pic(id);await wait(400);if(window.Snd&&Snd.beep)Snd.beep('star');sc.react&&sc.react('happy','❤️');
   await sc.say(L.thanks(what(id)),{voice:v});back=s.friends[q.id]%BACK_EVERY===0&&!!window.Surprise&&Surprise.can(['toy','decor']);
   if(back){await sc.say(L.back,{voice:v})}else await sc.cont('Bye!');
  }finally{try{UI.close()}catch(e){}save()}
  if(hi)return orig.call(this,q);// "Hello!": the usual talk (and the job offer, if there is one)
  // every third present, something back (a toy or a thing for her room; life/surprise.js)
  if(gave&&back){await wait(200);await Surprise.give({who,voice:v,name,title:name,kinds:['toy','decor']})}};
 V.person._presents=true}
hook();
})();
