/* Capsule toy machines (game/jobs/capsules.js): a small way to spend coins and a set to collect.
   Five coins turn the handle; a capsule drops, pops open and shows a little toy. Each place can have its own set
   of eight (Capsules.SETS); the first full set pays a prize. A toy she already has is re-rolled once, so doubles
   are rare but possible, like a real machine.
   Saves: S.capsules = {toyId: count}, S.capsulePrize = {setId: 1}; added here when missing, so old saves keep working.
   Hooks: a spot's act in game/places/<place>.js (Old Town: the 'capsules' spot by the laundromat).
   Needs: places.js, formats/formats.js (falls back to UI.say). Pictures: assets/cards/card-<id>.png.
   Offline, plain script, window.Capsules. Lines are in tools/world-lines.js: change them there too. */
(function(){
'use strict';
const PRICE=5,PRIZE=20;
const NUM=['zero','one','two','three','four','five','six','seven','eight'];
// The machine fills with the next set once she has every toy of the one before (Capsules.current). Toys are word cards.
const Capsules={PRICE,PRIZE,SETS:{
 town:{name:'Town toys',toys:['cat','dog','bird','fish','bus','car','bike','star']},
 food:{name:'Food toys',toys:['apple','banana','orange','lemon','strawberry','egg','cake','cookie']},
 fashion:{name:'Fashion toys',toys:['hat','cap','dress','skirt','scarf','bag','ring','umbrella']},
 home:{name:'Home toys',toys:['chair','bed','table','clock','cup','book','mirror','phone']}}};
window.Capsules=Capsules;
Capsules.NEW='Look! New toys are in the machine!';
const ET=()=>window.ET,S=()=>ET()&&ET().S&&ET().S();
const TEST=!!window.TEST,F=()=>window.Formats;
function wait(ms){return new Promise(r=>setTimeout(r,TEST?Math.min(ms,20):ms))}
function save(){try{const e=ET();if(e&&e.save)e.save();else{const s=S();if(s)localStorage.setItem('englishtown.save.v1',JSON.stringify(s))}}catch(e){}}
function hud(){const s=S();if(!s)return;const e=document.getElementById('co');if(e)e.textContent=s.coins}
function mine(s){if(!s.capsules||typeof s.capsules!=='object'||Array.isArray(s.capsules))s.capsules={};
 if(!s.capsulePrize||typeof s.capsulePrize!=='object'||Array.isArray(s.capsulePrize))s.capsulePrize={};return s.capsules}
Capsules.count=(setId)=>{const s=S(),set=Capsules.SETS[setId];if(!s||!set)return 0;const m=mine(s);return set.toys.filter(t=>m[t]>0).length};
const nm=id=>{const w=window.DATA&&DATA.WORDS&&DATA.WORDS[id];return (w&&w.t)||id};
// The set in the machine now: the first one she hasn't finished (the last one once all are done).
Capsules.current=()=>{const ids=Object.keys(Capsules.SETS);return ids.find(id=>Capsules.count(id)<Capsules.SETS[id].toys.length)||ids[ids.length-1]};

/* the pixel capsule: drawn on a small canvas at 4x, whole pixels only */
const CAPS=[['#e0567a','#f59ab2'],['#2f9e8f','#7fd3c4'],['#f2b632','#f9dc8a'],['#5b6fd6','#a3b0f0']];
function capsule(cv,col,open){const c=cv.getContext('2d');c.imageSmoothingEnabled=false;c.clearRect(0,0,cv.width,cv.height);
 const P=4,px=(x,y,f)=>{c.fillStyle=f;c.fillRect(x*P,y*P,P,P)},cx=10,cy=23,r=8,lift=open?14:0;
 for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const d=x*x+y*y;if(d>r*r+r)continue;const edge=d>(r-1)*(r-1)+r-1,top=y<0;
  const yy=cy+y-(top?lift:0);px(cx+x,yy,edge?'#2b2b2b':top?(x<-3&&y<-3?col[1]:col[0]):(x<-3?'#ffffff':'#e6e2da'))}
 if(!open)for(let x=-r+1;x<r;x++)px(cx+x,cy,'#2b2b2b')}

async function turn(sc,set){const s=S(),m=mine(s);
 s.coins-=PRICE;hud();
 let id=set.toys[Math.floor(Math.random()*set.toys.length)];
 if(m[id])id=set.toys[Math.floor(Math.random()*set.toys.length)];// one re-roll: doubles are rare
 const fresh=!m[id];m[id]=(m[id]|0)+1;save();
 /* the capsule drops, wobbles and pops open */
 const st=sc.stage;st.textContent='';st.classList.remove('open');
 const cv=document.createElement('canvas');cv.width=80;cv.height=128;cv.className='cap-ball';st.appendChild(cv);
 const col=CAPS[Math.floor(Math.random()*CAPS.length)];capsule(cv,col,false);
 if(window.Snd&&Snd.beep)Snd.beep('tap');
 await wait(900);capsule(cv,col,true);st.classList.add('open');
 const img=document.createElement('img');img.className='cap-toy';img.alt=nm(id);img.src='assets/cards/card-'+id+'.png';st.appendChild(img);
 if(window.Snd&&Snd.beep)Snd.beep('star');
 const have=set.toys.filter(t=>m[t]>0).length;
 const line=fresh?'You got a little '+nm(id)+"! That's "+NUM[have]+' of eight.':'Oh, another little '+nm(id)+'. You have this one already.';
 sc.fill();await sc.say(line,{voice:'nar'});
 if(fresh&&have===set.toys.length&&!s.capsulePrize[sc.setId]){s.capsulePrize[sc.setId]=1;s.coins+=PRIZE;hud();save();
  await wait(400);await sc.say('You have all eight! Here is a prize: twenty coins.',{voice:'nar'});}
 return id}

/* the machine screen: her set of eight, then "Five coins for a surprise toy?" */
Capsules.open=async function(setId){setId=setId||Capsules.current();const set=Capsules.SETS[setId],s=S();if(!set||!s)return;mine(s);
 const title=set.name;
 if(!F()){await UI.say('Capsule machine',s.coins>=PRICE?'Five coins for a surprise toy.':'It costs five coins.','nar');return}
 try{
  const sc=F().screen({name:'Capsule machine',title});sc.setId=setId;
  const wrap=F().h('div','et-panel cap-wrap',null,sc.area);
  sc.stage=F().h('div','cap-stage',null,wrap);
  const grid=F().h('div','cap-set',null,wrap);
  sc.fill=()=>{grid.textContent='';const m=mine(s);set.toys.forEach(t=>{const c=F().h('span','cap-slot'+(m[t]?' got':''),null,grid);
   if(m[t]){const i=document.createElement('img');i.src='assets/cards/card-'+t+'.png';i.alt=nm(t);c.appendChild(i);if(m[t]>1)F().h('span','cap-n','x'+m[t],c)}
   else F().h('span','cap-q','?',c)})};
  sc.fill();
  const idle=document.createElement('canvas');idle.width=80;idle.height=128;idle.className='cap-ball';sc.stage.appendChild(idle);capsule(idle,CAPS[0],false);
  const pre=()=>'You have '+(window.Levels&&Levels.money?Levels.money(s.coins):s.coins+' coins');
  if(s.coins<PRICE){const need=PRICE-s.coins;
   sc.say('It costs five coins. You need '+NUM[Math.min(need,8)]+' more.',{voice:'nar',pre:pre()});await sc.cont('OK');return}
  sc.say('Five coins for a surprise toy. There are eight to collect!',{voice:'nar',pre:pre()});
  let again=['Yes, please!','Not now.'];
  for(let n=0;n<30;n++){
   const r=await F().choose(sc,again.map((t,i)=>({key:'c'+i,text:t,ok:i===0})),{kind:'reply',any:true});
   sc.area.querySelectorAll('.ls-opts').forEach(x=>x.remove());
   if(r.picked.key!=='c0')break;
   await wait(200);await turn(sc,set);
   if(Capsules.current()!==setId){await wait(300);sc.say(Capsules.NEW,{voice:'nar',pre:pre()});await sc.cont('Bye!');return}
   if(s.coins<PRICE){await wait(300);sc.say("That's all your coins for now. Come back later!",{voice:'nar',pre:pre()});await sc.cont('Bye!');return}
   sc.show(sc.lineEl.textContent,pre());again=['One more, please!','No, thanks.']}
 }finally{try{UI.close()}catch(e){}}};

/* Old Town: the three machines by the laundromat */
function hook(){const pl=window.Places&&Places.get('old-town');if(!pl)return;const sp=pl.spots.find(x=>x.id==='capsules');if(sp)sp.act=()=>Capsules.open(Capsules.current())}
hook();
})();
