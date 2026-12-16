/* Buying food in Old Town (game/jobs/buy.js): the bakery and the noodle shop sell real food for coins.
   At the counter the seller asks "Hi! What would you like?"; she answers with what she wants ("Bread, please."),
   pays, and eats it: one heart back (up to five), so food is a second way to feel better besides the clinic.
   When the shop also has a job, one more reply asks for work ("Do you need any help today?").
   Hooks: Visits.buyHook in game/places/visits.js (buildings with an entry in Buy.SHOPS). Needs: formats/formats.js.
   Offline, plain script, window.Buy. Lines are in tools/world-lines.js: change them there too. */
(function(){
'use strict';
const NUM=['zero','one','two','three','four','five','six','seven','eight','nine','ten'];
const Buy={SHOPS:{
 bakery:{voice:'mrslee',menu:[{id:'bread',price:2,ask:'Bread, please.'},{id:'cookie',price:2,ask:'A cookie, please.'},{id:'cake',price:4,ask:'Cake, please.'}]},
 noodles:{voice:'unclebo',menu:[{id:'noodles',price:4,ask:'Noodles, please.'},{id:'soup',price:3,ask:'Soup, please.'},{id:'rice',price:3,ask:'Rice, please.'}]}}};
window.Buy=Buy;
const ET=()=>window.ET,S=()=>ET()&&ET().S&&ET().S();
const F=()=>window.Formats,TEST=!!window.TEST;
function save(){try{const e=ET();if(e&&e.save)e.save();else{const s=S();if(s)localStorage.setItem('englishtown.save.v1',JSON.stringify(s))}}catch(e){}}
function hud(){const s=S();if(!s)return;const c=document.getElementById('co');if(c)c.textContent=s.coins;const h=document.getElementById('hp');if(h)h.textContent=s.hp}
function wait(ms){return new Promise(r=>setTimeout(r,TEST?Math.min(ms,20):ms))}
const nm=id=>{const w=window.DATA&&DATA.WORDS&&DATA.WORDS[id];return (w&&w.t)||id};
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
Buy.has=id=>!!Buy.SHOPS[id];

// Resolves 'job' when she asks for work instead, else true.
Buy.open=async function(id,who,hasJob){const shop=Buy.SHOPS[id],s=S();if(!shop||!s)return false;
 if(!F()){await UI.say(who,'Hi! What would you like?',shop.voice);return true}
 try{
  const sc=F().screen({name:who,title:shop.title||cap(nm(shop.menu[0].id)==='bread'?'Bakery':'Noodles')});
  let first=true;
  for(let n=0;n<6;n++){
   const pre=shop.menu.map(m=>cap(nm(m.id))+' '+m.price).join('   ')+' coins     You have '+s.coins;
   sc.say(first?'Hi! What would you like?':'Anything else?',{voice:shop.voice,pre});
   const opts=shop.menu.map((m,i)=>({key:'m'+i,word:m.id,text:m.ask,ok:i===0}));
   if(hasJob&&first)opts.push({key:'job',text:'Do you need any help today?'});
   opts.push({key:'no',text:first?'Nothing, thanks.':"That's all, thanks."});
   const r=await F().choose(sc,opts,{kind:'reply',any:true,pic:true});
   sc.area.querySelectorAll('.ls-opts').forEach(x=>x.remove());
   const k=r.picked.key;if(k==='job')return 'job';
   if(k==='no'){if(!first){await sc.say('Thank you! Come again!',{voice:shop.voice});await sc.cont('Bye!')}return true}
   first=false;const m=shop.menu[+k.slice(1)];
   if(s.coins<m.price){await sc.say("Sorry, that's "+NUM[m.price]+' coins. You only have '+(NUM[s.coins]||s.coins)+'.',{voice:shop.voice});await sc.cont('OK');return true}
   // for here (she eats it: a heart back) or to go (into her bag, a present for a neighbour: game/life/presents.js); keep: always to go
   const P=window.Presents;let go=!!m.keep;
   if(go&&!(P&&P.room())){await sc.say(P?P.LINES.full:'Your bag is full.',{voice:'nar',fig:null});await sc.cont('OK');return true}
   if(!go&&P&&P.room()){sc.say(P.LINES.forHere,{voice:shop.voice});const r2=await F().choose(sc,[{key:'here',text:P.LINES.here,ok:true},{key:'go',text:P.LINES.toGo,ok:true}],{kind:'reply',any:true});
    sc.area.querySelectorAll('.ls-opts').forEach(x=>x.remove());go=r2.picked.key==='go';sc.her(go?P.LINES.toGo:P.LINES.here)}
   s.coins-=m.price;hud();if(window.Snd&&Snd.beep)Snd.beep('coin');
   await sc.say("Here you are! That's "+NUM[m.price]+' coins, please.',{voice:shop.voice});sc.pic(m.id);await wait(500);
   if(go){P.put(m.id);await sc.say(P.LINES.bagged,{voice:'nar',fig:null})}
   else if(s.hp<5){s.hp=Math.min(5,(s.hp|0)+1);hud();if(window.Snd&&Snd.beep)Snd.beep('star');await sc.say('Yum! You feel much better.',{voice:'nar',fig:null})}
   else await sc.say('Enjoy!',{voice:shop.voice});
   save();sc.pic('');await wait(300)}
  return true
 }finally{try{UI.close()}catch(e){}}};

if(window.Visits)Visits.buyHook=Object.assign((id,who,hasJob)=>Buy.open(id,who,hasJob),{has:Buy.has});
})();
