/* The wish list (game/jobs/wish.js): at the wish tree by the temple she picks one thing she is saving for.
   The tree then tells her how close she is, and every payslip shows it too (Wish.line, used by jobs.js).
   Things come from DATA.ITEMS with a price that she doesn't own yet, so new shop items join by themselves.
   Saves: S.wish = item id or ''; added here when missing, so old saves keep working.
   Hooks: the 'wish-tree' spot in game/places/old-town.js. Needs: places.js, formats/formats.js (falls back to UI.say).
   Offline, plain script, window.Wish. Lines are in tools/world-lines.js: change them there too. */
(function(){
'use strict';
const Wish={};window.Wish=Wish;
const ET=()=>window.ET,S=()=>ET()&&ET().S&&ET().S();
const F=()=>window.Formats,TEST=!!window.TEST;
function save(){try{const e=ET();if(e&&e.save)e.save();else{const s=S();if(s)localStorage.setItem('englishtown.save.v1',JSON.stringify(s))}}catch(e){}}
const items=()=>((window.DATA&&DATA.ITEMS)||[]).filter(it=>it&&it.price>0).sort((a,b)=>a.price-b.price);
const owned=(s,id)=>Array.isArray(s.owned)&&s.owned.includes(id);
// The thing she is saving for, or null (also when she has bought it since).
Wish.item=function(){const s=S();if(!s||typeof s.wish!=='string'||!s.wish)return null;const it=items().find(x=>x.id===s.wish);if(!it||owned(s,it.id)){s.wish='';return null}return it};
// One short line for the payslip and the tree: "Blue bag: 32 of 60 coins".
Wish.line=function(){const it=Wish.item(),s=S();if(!it||!s)return '';return it.name+': '+Math.min(s.coins,it.price)+' of '+cash(it.price)};
const cash=n=>window.Levels&&Levels.money?Levels.money(n):n+' coins';
const low=it=>String(it.name||'').toLowerCase();
function wait(ms){return new Promise(r=>setTimeout(r,TEST?Math.min(ms,20):ms))}

Wish.open=async function(){const s=S();if(!s)return;if(typeof s.wish!=='string')s.wish='';
 const cur=Wish.item(),left=items().filter(it=>!owned(s,it.id));
 if(!F()){await UI.say('Wish tree',cur?'You are saving for the '+low(cur)+'.':'Make a wish!','nar');return}
 try{
  const sc=F().screen({name:'Wish tree',title:'Wish tree'});
  const bar=it=>{const p=F().h('div','et-panel wish-card',null,sc.area);F().h('div','wish-name',it.name,p);
   const tr=F().h('div','wish-track',null,p),f=F().h('span','wish-fill',null,tr);f.style.width=Math.round(100*Math.min(1,s.coins/it.price))+'%';
   const n=F().h('div','wish-n',null,p);if(window.Icons)n.appendChild(Icons.el('coin',2));F().h('span',null,Math.min(s.coins,it.price)+' / '+it.price,n);return p};
  if(cur){bar(cur);
   const enough=s.coins>=cur.price;
   const line=enough?'You have enough for the '+low(cur)+'! You can buy it now.':'You are saving for the '+low(cur)+'. You need '+(cur.price-s.coins)+' more coins.';
   sc.say(line,{voice:'nar',spoken:enough?line:'You are saving for the '+low(cur)+'.'});
   const r=await F().choose(sc,[{key:'k',text:'Keep my wish.',ok:true},{key:'c',text:'Change my wish.'}],{kind:'reply',any:true});
   sc.area.textContent='';if(r.picked.key==='k')return;}
  if(!left.length){sc.say('You have everything! New things are coming soon.',{voice:'nar'});await sc.cont('OK');return}
  sc.say('Make a wish! What are you saving for?',{voice:'nar',pre:'You have '+cash(s.coins)});
  const opts=left.slice(0,3).map(it=>({key:it.id,text:it.name+', '+it.price+' coins',ok:false}));
  opts.push({key:'',text:'Nothing for now.',ok:false});opts[0].ok=true;
  const r=await F().choose(sc,opts,{kind:'reply',any:true});
  sc.area.querySelectorAll('.ls-opts').forEach(x=>x.remove());
  if(!r.picked.key)return;
  s.wish=r.picked.key;save();const it=Wish.item();if(!it)return;
  await wait(200);bar(it);
  sc.say('You tie a ribbon on the tree. Good luck with the '+low(it)+'!',{voice:'nar'});await sc.cont('Thank you!');
 }finally{try{UI.close()}catch(e){}}};

function hook(){const pl=window.Places&&Places.get('old-town');if(!pl)return;const sp=pl.spots.find(x=>x.id==='wish-tree');if(sp)sp.act=()=>Wish.open()}
hook();
})();
