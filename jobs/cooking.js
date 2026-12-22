/* The cooking errand (game/jobs/cooking.js): February's day 28, New Year's Eve dinner (plans/story.md, "The cooking
   errand"; build list E6). Owner: "Break February into build tasks".
   Morning: his text and the budget book open it ("Dinner for three tonight. Budget: ¥60."), and she picks three dishes
   three cards at a time (noodles is always one). Noodles is the plausible wrong one: his mother doesn't want noodles at New Year.
   Then her three lesson stops that day (Mrs Choi's rice shop, Auntie Kam's fish stall, Auntie Ping's vegetables) each
   end with the shopping for the dishes: she asks for the thing and the number, hears the price and pays from the budget
   book, which counts down on screen. Tony's trick ("Too expensive! Ten yuan?") works once per stall. Over budget, the
   keeper offers the cheaper one. Nothing fails: it is the month's showpiece, not a test. What is left of the ¥60 is hers.
   Settings: errand: {day, budget, dishes, wrong, shops} in game/levels/02-february.js (DATA.LEVEL.errand when live).
   Curry needs rice (Mrs Choi), chicken (Kam), potatoes and carrots (Ping); the fish needs a fish (Kam) and garlic (Ping);
   the vegetables need a cabbage and garlic (Ping). Ginger and curry powder are not curriculum words, so they stay out.

   Cooking.morning()   main.js beginDay, after the rent: opens the errand on its day
   Cooking.after(id)   main.js visit, after each lesson: the shopping at that stall on the errand day
   Cooking.dinner()    main.js pickUp, that evening: the dinner itself, before his evening scene (once)
   Cooking.DINNER      its lines; Cooking.spoken() every line here with its voice, for tools/month-lines.js
   Cooking.today()     the save's errand for today, or null
   Saves: S.cook = {day, month, dishes: [ids], spent, left, bought: {item: price}, trick: {stall: 1}, ate}; ignored on other days.
   Plain script, window.Cooking, falls back to UI.say without the lesson screen (formats/formats.js). */
(function(){
'use strict';
const Cooking={};window.Cooking=Cooking;
const ET=()=>window.ET,S=()=>ET()&&ET().S&&ET().S();
const F=()=>window.Formats,TEST=!!window.TEST;
const D=()=>window.DATA||{};
function wait(ms){return new Promise(r=>setTimeout(r,TEST?Math.min(ms,20):ms))}
function save(){try{const e=ET();if(e&&e.save)e.save()}catch(e){}}
function hud(){try{const e=ET();if(e&&e.hud)e.hud()}catch(e){}}
const cash=n=>window.Levels&&Levels.money?Levels.money(n):n+' coins';
const NUM=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen',
 'sixteen','seventeen','eighteen','nineteen','twenty'];
const say=n=>NUM[n]||String(n);
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);

// The dishes (cards by word id) and what each needs from which stall.
const DISHES={
 curry:{name:'Chicken curry',word:'chicken',needs:['rice','chicken','potatoes','carrots']},
 fish:{name:'Steamed fish',word:'fish',needs:['fish','garlic']},
 veg:{name:'Vegetables with garlic',word:'vegetable',needs:['cabbage','garlic']},
 noodles:{name:'Noodles',word:'noodles',needs:[]}};
// What she asks for: the right line, its near misses (plans/02-february/february-plan.md section 5), the first price, the price
// Tony's trick gets, and the cheaper one the keeper offers when the budget is short.
const ITEMS={
 rice:{stall:'rice',word:'rice',ask:'A bag of rice, please.',no:['A rice, please.','Rice a bag, please.'],price:12,deal:10,cheap:{text:'This small bag is cheaper.',price:8}},
 chicken:{stall:'fishmarket',word:'chicken',ask:'A chicken, please.',no:['An chicken, please.','Chicken one, please.'],price:16,deal:13,cheap:{text:'Half a chicken is cheaper.',price:8}},
 fish:{stall:'fishmarket',word:'fish',ask:'A fish, please.',no:['A fishes, please.','An fish, please.'],price:15,deal:12,cheap:{text:'The small fish is cheaper.',price:9}},
 potatoes:{stall:'veg',word:'potato',ask:'Two potatoes, please.',no:['Two potato, please.','Two piece potatoes, please.'],price:4,deal:3},
 carrots:{stall:'veg',word:'carrot',ask:'Two carrots, please.',no:['Two carrot, please.','Carrots two, please.'],price:3,deal:2},
 cabbage:{stall:'veg',word:'cabbage',ask:'A cabbage, please.',no:['An cabbage, please.','A cabbages, please.'],price:6,deal:5,cheap:{text:'This small one is cheaper.',price:3}},
 garlic:{stall:'veg',word:'garlic',ask:'Some garlic, please.',no:['A garlic, please.','Garlics, please.'],price:2,deal:1}};
Cooking.DISHES=DISHES;Cooking.ITEMS=ITEMS;
const KEEPER={rice:{name:'Mrs Choi',voice:'choi',hi:'Shopping for the big dinner? Good girl.',bye:'Cook it well. Happy New Year!'},
 fishmarket:{name:'Auntie Kam',voice:'kam',hi:'New Year dinner? You need the best from my stall!',bye:'Fresh for tonight. Happy New Year!'},
 veg:{name:'Auntie Ping',voice:'ping',hi:'My pretty girl is cooking for his mother? Come, come!',bye:'His mother will love you. Happy New Year!'}};

function set(){const e=D().LEVEL&&D().LEVEL.errand;return e&&typeof e==='object'&&+e.day>0?e:null}
function month(){return window.Levels&&Levels.live?Levels.live():1}
Cooking.today=function(){const s=S(),e=set();if(!s||!e||(s.day|0)!==+e.day)return null;
 const c=s.cook;return c&&typeof c==='object'&&!Array.isArray(c)&&c.day===s.day&&c.month===month()?c:null};
function fresh(s,e){return s.cook={day:s.day,month:month(),dishes:[],spent:0,left:Math.max(0,+e.budget||60),bought:{},trick:{},paid:false}}
// what she still has to buy at a stall
function list(c,stall){const need=[];c.dishes.forEach(d=>(DISHES[d]||{needs:[]}).needs.forEach(i=>{if(ITEMS[i]&&ITEMS[i].stall===stall&&!need.includes(i)&&!(i in c.bought))need.push(i)}));return need}

// the budget book: a small panel on the lesson screen
function book(sc,c){if(!F()||!sc)return;let p=sc.area.querySelector('.cook-book');if(p)p.remove();
 p=F().h('div','et-panel cook-book',null,sc.area);p.style.cssText='padding:6px 10px;min-width:170px;max-width:46%;align-self:flex-start';
 F().h('div','et-small',"Budget book",p);
 Object.keys(c.bought).forEach(i=>F().h('div',null,cap(i)+'  '+cash(c.bought[i]),p));
 const l=F().h('div',null,'Left: '+cash(c.left),p);l.style.fontWeight='bold'}

// after a choice or a button: take away the old replies (they stand in #box, formats.js pick) and the old button
function clear(sc){document.querySelectorAll('#box .ls-opts').forEach(x=>x.remove());if(sc&&sc.foot)sc.foot.querySelectorAll('.ls-go').forEach(x=>x.remove())}
async function cont(sc,label){await sc.cont(label);clear(sc)}
async function tell(sc,line,voice){if(sc){sc.say(line,{voice:voice||'nar'});await cont(sc,'OK')}else await UI.say('Dinner',line,voice||'nar')}

/* ---------- the morning: the budget and the dishes ---------- */
Cooking.morning=async function(){const s=S(),e=set();if(!s||!e||(s.day|0)!==+e.day||s.phase==='nap')return;
 let c=Cooking.today();if(c&&c.dishes.length)return;c=fresh(s,e);save();
 if(!F()){c.dishes=['curry','fish','veg'];save();await UI.say('Dinner','Dinner for three tonight. Budget: '+cash(c.left)+'.','nar');return}
 const sc=F().screen({name:(window.CONFIG&&CONFIG.boyfriendName)||'Daniel',title:'New Year dinner'});
 try{
  sc.say("Dinner for three tonight. His mother is coming! Here's the budget: "+cash(c.left)+'.',{voice:'bf'});await cont(sc,'Okay!');
  for(let k=0;k<3;k++){
   // three cards at most (four don't fit beside the speaker): two dishes still to pick and the noodles
   const left=Object.keys(DISHES).filter(d=>d!=='noodles'&&!c.dishes.includes(d)).slice(0,2).concat(['noodles']).sort(()=>Math.random()-.5);
   sc.say(k?'And what else?':'What will you cook? Pick three dishes.',{voice:'bf'});// no budget book here: the cards need the room
   const opts=left.map(d=>({key:d,word:DISHES[d].word,text:DISHES[d].name,ok:d!=='noodles'}));
   const r=await F().choose(sc,opts,{kind:'card',say:false,recall:false,onWrong:()=>{sc.say("Not noodles! Mum doesn't want noodles at New Year.",{voice:'bf'});return wait(900)}});
   clear(sc);
   const d=r.picked&&r.picked.key!=='noodles'?r.picked.key:left.filter(x=>x!=='noodles')[0];c.dishes.push(d);save()}
  const shops=[['rice','Mrs Choi'],['fishmarket','Auntie Kam'],['veg','Auntie Ping']].map(([st,who])=>{const n=list(c,st);return n.length?who+': '+n.join(', '):''}).filter(Boolean);
  sc.say('Curry, fish and vegetables. Perfect! The list: '+shops.join('. ')+'.',{voice:'bf',spoken:'Curry, fish and vegetables. Perfect!'});
  await cont(sc,'Got it!');
 }finally{try{UI.close()}catch(err){}}};

/* ---------- at a stall: ask, hear the price, pay ---------- */
Cooking.after=async function(stall){const c=Cooking.today(),K=KEEPER[stall];if(!c||!K||!c.dishes.length)return;
 const need=list(c,stall);if(!need.length)return;
 if(!F()){need.forEach(i=>{const it=ITEMS[i];const p=Math.min(it.price,c.left);c.bought[i]=p;c.spent+=p;c.left-=p});save();await UI.say(K.name,K.bye,K.voice);return}
 const sc=F().screen({name:K.name,title:'New Year dinner'});
 try{
  book(sc,c);sc.say(K.hi,{voice:K.voice});await cont(sc,'Yes!');
  for(const i of need){const it=ITEMS[i];book(sc,c);
   sc.say('What do you need?',{voice:K.voice});
   await F().choose(sc,[{key:'ok',text:it.ask,ok:true}].concat(it.no.map((t,n)=>({key:'no'+n,text:t,ok:false}))),{kind:'reply',recall:false});
   clear(sc);
   let price=it.price;
   sc.say("That's "+say(price)+' yuan.',{voice:K.voice,pre:'Left: '+cash(c.left)});
   if(!c.trick[stall]&&it.deal<price){
    const r=await F().choose(sc,[{key:'pay',text:'Okay. Here you are.',ok:true},{key:'deal',text:'Too expensive! '+cap(say(it.deal))+' yuan?',ok:true}],{kind:'reply',any:true});
    clear(sc);
    if(r.picked&&r.picked.key==='deal'){c.trick[stall]=1;price=it.deal;sc.say('Ha! Okay, '+say(price)+' yuan. Did Tony teach you that?',{voice:K.voice});await wait(400);await cont(sc,'Thank you!')}}
   if(price>c.left&&it.cheap){sc.say("Not enough? "+it.cheap.text+' '+cap(say(it.cheap.price))+' yuan.',{voice:K.voice});price=it.cheap.price;await cont(sc,'Okay, thank you!')}
   if(price>c.left){price=c.left;sc.say("You're short? Okay, "+say(price)+' yuan for you. Happy New Year!',{voice:K.voice});await cont(sc,'Thank you!')}
c.bought[i]=price;c.spent+=price;c.left-=price;save();book(sc,c);
   if(window.Snd&&Snd.beep)Snd.beep('coin');await wait(300)}
  sc.say(K.bye,{voice:K.voice});await cont(sc,'Happy New Year!');
  if(!['rice','fishmarket','veg'].some(st=>list(c,st).length)&&!c.paid){c.paid=true;const s=S();if(s&&c.left>0){s.coins=(s.coins|0)+c.left;hud()}save();
   sc.area.textContent='';book(sc,c);
   sc.say('You have everything for dinner! '+(c.left>0?'There is '+cash(c.left)+' left. He says: keep it!':'Right on budget!'),{voice:'nar'});await cont(sc,'Go home and cook!')}
 }finally{try{UI.close()}catch(err){}}};

/* ---------- the evening: his mother at the table (Daniel, 22 Dec: the story should connect) ---------- */
const DINNER={open:"You all go up to the flat. Soon, the table is full of food.",turns:[
 {line:'You cooked all this? By yourself?',ok:'Yes, I did!',no:['Yes, I do it!','Yes, I am!'],accept:['Yes!','Yes, all of it!','Yes, by myself!']},
 {line:'Mmm! This curry is very good. Can I have some more?',ok:'Of course! Here you are.',no:['Of course! Here are you.','Of course! Here is you.'],accept:['Here you are.','Of course!','Yes, of course!','Yes! Here you are.','Sure! Here you are.']},
 {line:'And what is this little book by the rice?',ok:"It's our budget book.",no:["It's we budget book.","It's our book budget."],accept:['Our budget book.','The budget book.',"It's the budget book.","That's our budget book."]}],
 end:'Rent, rice, bus... every yuan is in here! You take good care of my son, and of yourself.',thanks:'Thank you!'};
Cooking.DINNER=DINNER;
Cooking.dinner=async function(){const c=Cooking.today();if(!c||!c.dishes.length||c.ate||!F())return;
 try{
  let sc=F().screen({title:'New Year dinner',icon:'house'});sc.say(DINNER.open,{voice:'nar',fig:null});await cont(sc,'Sit down');UI.close();
  for(let i=0;i<DINNER.turns.length;i++){const t=DINNER.turns[i];
   sc=F().screen({who:'mother',voice:'mother',title:'New Year dinner',icon:'house',step:i,total:DINNER.turns.length});
   await sc.say(t.line);
   await F().choose(sc,F().shuffle([{key:'ok',text:t.ok,ok:true}].concat(t.no.map((x,n)=>({key:'no'+n,text:x,ok:false})))),{kind:'reply',recall:false,accept:t.accept,ctx:{},onWrong:()=>{sc.react('oops');return sc.say('Sorry?',{keep:true})}});
   await sc.her(t.ok);sc.react('happy');await wait(300);clear(sc);
   // her last line gets a clean screen: a late "I didn't hear you" from the mic sat over her face
   if(i===DINNER.turns.length-1){UI.close();sc=F().screen({who:'mother',voice:'mother',title:'New Year dinner',icon:'house',step:i+1,total:DINNER.turns.length});sc.say(DINNER.end);sc.react('happy','heart');await cont(sc,DINNER.thanks)}}
  c.ate=true;save();
 }finally{try{UI.close()}catch(err){}}};

/* every line spoken here, [voice, text], for the voice list (tools/month-lines.js) */
Cooking.spoken=function(){const out=[],add=(v,...t)=>t.forEach(x=>out.push([v,x])),yuan=NUM;
 add('bf','What will you cook? Pick three dishes.','And what else?',"Not noodles! Mum doesn't want noodles at New Year.",'Curry, fish and vegetables. Perfect!',"Dinner for three tonight. His mother is coming! Here's the budget: ¥60.");
 Object.keys(KEEPER).forEach(st=>{const K=KEEPER[st];add(K.voice,K.hi,K.bye,'What do you need?');
  Object.keys(ITEMS).filter(i=>ITEMS[i].stall===st).forEach(i=>{const it=ITEMS[i];add(K.voice,"That's "+yuan[it.price]+' yuan.','Ha! Okay, '+yuan[it.deal]+' yuan. Did Tony teach you that?');
   if(it.cheap)add(K.voice,'Not enough? '+it.cheap.text+' '+cap(yuan[it.cheap.price])+' yuan.');add('nar',it.ask)})});
 add('nar',DINNER.open);DINNER.turns.forEach(t=>{add('mother',t.line);add('nar',t.ok)});add('mother',DINNER.end,'Sorry?');return out};
})();
