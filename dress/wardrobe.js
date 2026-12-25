/* EnglishTown: her wardrobe and dress-up screen (plans/dress-up-plan.md). Opens any time from the dress button
   at the top, from the furniture in her room, and at the shops that sell clothes (Lumi, the tailor, the shoe shop)
   and hair (the barber). A big mirror shows her; tap it or the arrows to turn her. Five tabs: Hair, Clothes,
   Skirts (skirts, pants, socks, shoes), Face, Things. Everything she owns can be worn at any time; a thing she
   doesn't own shows its price, she can try it on in the mirror, and buy it right there ("Buy it for 120?").
   A shop opens on its own goods, and its person greets her and thanks her in their voice.

   In a month that dresses her in another world's clothes (DATA.LEVEL.costume), the screen shows and sells only that world's
   (DATA.LEVEL.closet names their slot in looks.js; without it, just what she has on). Her own clothes wait in the save.

   Wardrobe.open({tab, shop, furniture, pick}) → Promise, resolves when she closes it (OK or Esc); pick: the id of a thing to show first
   Also: the new accessories (cap, hat, bow, glasses) are drawn over her here (wraps Actors.worn),
   and the shop counters of the barber, tailor and shoe shop offer a look (wraps Visits.counter).
   Needs: dress/looks.js, dress/paperdoll.js, js/core/view.js, js/core/actors.js, js/games.js (UI), js/audio.js (Snd).
   Plain script, registers window.Wardrobe. */
(function(){
'use strict';
const W={};window.Wardrobe=W;
const L=()=>window.Looks,ET=()=>window.ET,TEST=!!window.TEST;
const $=id=>document.getElementById(id);

/* ---------- shops ---------- */
// voice: the shop person's voice key (DATA.STORES / js/data.js); lines are said in it (recorded, or the offline voice)
W.SHOPS={lumi:{who:'Coco',voice:'coco',tab:'clothes',hi:'Hello! Do you want to try something on?',
  ask:'Would you like to try on some clothes?'},
 barber:{who:'Mr Kwok',voice:'kwok',tab:'hair',hi:'Hello! Take a seat. Which hairstyle would you like?',ask:'Would you like a new hairstyle today?'},
 tailor:{who:'Mrs Yip',voice:'yip',tab:'clothes',hi:'Hello! Have a look. Coats, skirts and pants.',ask:'Would you like to see my coats and skirts?'},
 shoes:{who:'Uncle Ming',voice:'ming',tab:'legs',hi:'Hello! Which shoes do you like?',ask:'Would you like to try on some shoes?'},
 // Chang'an (April): the same Coco, at the silk shop in the East Market
 silkshop:{who:'Coco',voice:'silkcoco',tab:'clothes',hi:'This is my best silk! Which one do you like?',ask:'I have some new dresses. Do you want to try one on?'}};
W.lines=()=>THANKS.concat('Thank you!');// (for the recordings, tools/month-lines.js)
// THANKS is said by the shop person when she buys something
const THANKS=['Here you are. It looks great on you!','Thank you! You look lovely.','Here you go. Very nice!'];
const FURN_TAB={wardrobe:'clothes','makeup-desk':'face','hat-stand':'things','bag-hooks':'things','shoe-rack':'legs',rack:'clothes'};

/* ---------- accessories: groups, so she wears one hat, one pair of glasses, one pin and one bow at a time ---------- */
const GROUPS=[['beret','cap','hat'],['kucci','shades','glasses'],['bagb','bagr'],['hairpin','sunpin','shellclip'],['bow','blueribbon']];
W.wearThing=function(S,id){S.worn=Array.isArray(S.worn)?S.worn:[];if(S.worn.includes(id)){S.worn=S.worn.filter(x=>x!==id);return false}
 const g=GROUPS.find(g=>g.includes(id));if(g)S.worn=S.worn.filter(x=>!g.includes(x));S.worn.push(id);return true};

/* The things she wears (cap, hat, bow, glasses, bags...) are all drawn in js/core/actors.js Actors.worn (realism review, 18 Dec). */

/* ---------- small helpers ---------- */
function el(tag,cls,parent,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;if(parent)parent.appendChild(e);return e}
function icon(name,s){return window.Icons&&Icons.grids[name]?Icons.el(name,s||2,'et-ic'):el('span')}
function save(){const e=ET();if(e&&e.save)e.save();if(e&&e.hud)e.hud()}
// Says a thing's name with the recorded words when each one has a file ("pink" + "dress"), else the offline voice.
function sayName(t){if(!window.Snd)return Promise.resolve();const M=window.VOICE_MANIFEST||{},ws=String(t).toLowerCase().split(/\s+/);
 if(ws.length>1&&ws.every(w=>M['nar|'+w])){let me=Snd.turn;return ws.reduce((p,w)=>p.then(()=>{if(me!==Snd.turn)return;const r=Snd.say(w);me=Snd.turn;return r}),Promise.resolve())}return Snd.say(t)}

// Pixel icons for the tabs and the dress button (added to ui/icons.js's set, same letters and colours).
function addIcons(){const I=window.Icons;if(!I||!I.grids||I.grids['dr-dress'])return;const C=I.colours;C.m=C.m||'#ef8fb6';C.M=C.M||'#b0527a';C.h=C.h||'#3d2a20';C.f=C.f||'#f1c9a5';
 I.grids['dr-dress']=['..kk...kk..','..kmk.kmk..','..kmmkmmk..','..kmmmmmk..','...kmmmk...','...kMMMk...','..kmmmmmk..','..kmmmmmk..','.kmmmmmmmk.','.kmmmmmmMk.','kmmmmmmmmMk','kkkkkkkkkkk'];
 I.grids['dr-hair']=['...kkkkk...','..khhhhhk..','.khhhhhhhk.','khhkkkkkhhk','khkffffkhhk','khkfkfkfkhk','khkffffffhk','khhkfffkhhk','khhkkkkkhhk','khhk...khhk','.kk.....kk.'];
 I.grids['dr-skirt']=['..kkkkkkk..','..kMMMMMk..','..kmmmmmk..','.kmmmmmmmk.','.kmkmmkmmk.','kmmkmmkmmmk','kmmkmmkmmmk','kmmmmmmmmMk','kkkkkkkkkkk'];
 I.grids['dr-face']=['...kkkkk...','..kfffffk..','.kfffffffk.','kffkfffkffk','kfffffffffk','kfmfffffmfk','kfffffffffk','.kffkkkffk.','..kffffffk.','...kkkkk...'];
 I.grids['dr-hat']=['....kkkkk....','...kwggggk...','...kggggGk...','...krrrrrk...','.kkkrrrrrkkk.','kwggggggggGGk','.kkGGGGGGGkk.','...kkkkkkk...'];
 I.grids['dr-turn']=['....kk.....','...kgk.....','..kggkkkk..','.kggggggk..','..kggkkgk..','...kgk.kgk.','....kk..kk.']}

/* ---------- a thing on its own card: the thing alone, large; the mirror shows her with it on ---------- */
// A painted picture the game already has (a word's picture or a shop icon): its drawn part [x, y, width, height], and
// colour steps [canvas blend mode, colour] that make a red bag blue. No pixel is read back: a picture from a file can't be
// read when the game runs by double-click, and the cards went blank the second time this tab opened. A new thing in
// DATA.ITEMS only needs icon: 'assets/outfits/icon-<name>.png' (32x32).
const CARD='assets/cards/card-',ICON='assets/outfits/icon-';
const PIC={kucci:{src:CARD+'glasses.png',box:[1,11,46,26],tint:[['color','#a0522d'],['screen','rgba(120,60,20,.5)']]},
 glasses:{src:CARD+'glasses.png',box:[1,11,46,26]},shades:{src:ICON+'sunglasses.png',box:[1,7,30,17]},scarf:{src:CARD+'scarf.png',box:[6,1,36,46]},
 cap:{src:CARD+'cap.png',box:[1,5,46,37],tint:[['color','#d03030']]},hat:{src:CARD+'hat.png',box:[1,7,46,34],tint:[['multiply','#ffe060'],['screen','rgba(255,220,0,.18)']]},
 bagb:{src:ICON+'red-bag.png',box:[3,1,26,30],tint:[['color','#2f6fd0']]},bagr:{src:ICON+'red-bag.png',box:[3,1,26,30]}};
// What she wears in her hair has no picture of its own, so it is shown on her head: where it sits in her 48x64 frame.
const HAIR={flower:[17,9,6,6],bow:[16,2,14,9],beret:[14,3,21,11]},HEAD=[6,0,36,30];
const loads={};function load(src){return loads[src]||(loads[src]=new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src}))}
const sheet=(w,h)=>{const s=document.createElement('canvas');s.width=w;s.height=h;return s};
const made={};
// -> a promise of a canvas with the thing drawn edge to edge, or null
function thingArt(id){if(made[id])return Promise.resolve(made[id]);
 if(HAIR[id])return load('assets/characters/wear-'+id+'.png').then(im=>{const S=ET()&&ET().S&&ET().S(),f=S&&window.Paperdoll&&Paperdoll.frame(S.look,'down','talk');if(!im||!f)return null;
  const b=inked(f.getContext('2d'),HEAD),o=HAIR[id],x=Math.min(b[0],o[0]),y=Math.min(b[1],o[1]),w=Math.max(b[0]+b[2],o[0]+o[2])-x,h=Math.max(b[1]+b[3],o[1]+o[3])-y,s=sheet(w,h),g=s.getContext('2d');
  g.drawImage(f,x,y,w,h,0,0,w,h);g.drawImage(im,x,y,w,h,0,0,w,h);return s});// (not kept: her hair can change)
 const it=((window.DATA&&DATA.ITEMS)||[]).find(x=>x.id===id),P=PIC[id]||(it&&it.icon?{src:it.icon,box:[0,0,32,32]}:null);if(!P)return Promise.resolve(null);
 return load(P.src).then(im=>{if(!im)return null;const[x,y,w,h]=P.box,s=sheet(w,h),g=s.getContext('2d'),put=()=>g.drawImage(im,x,y,w,h,0,0,w,h);put();
  if(P.tint){P.tint.forEach(([mode,col])=>{g.globalCompositeOperation=mode;g.fillStyle=col;g.fillRect(0,0,w,h)});g.globalCompositeOperation='destination-in';put()}
  return made[id]=s})}
// The drawn pixels inside a part of a canvas, as [x, y, width, height] (the part itself if nothing is drawn there).
function inked(g,[ax,ay,aw,ah]){const d=g.getImageData(ax,ay,aw,ah).data;let x0=aw,y0=ah,x1=-1,y1=-1;
 for(let y=0;y<ah;y++)for(let x=0;x<aw;x++)if(d[(y*aw+x)*4+3]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
 return x1<0?[ax,ay,aw,ah]:[ax+x0,ay+y0,x1-x0+1,y1-y0+1]}
// Draws part of a picture into a canvas on the page, centred, one picture pixel = a whole number of screen pixels.
// m: the margin, 0 to 1; dx: a step to the side, in parts of the canvas's width
function fitIn(cvs,s,x,y,w,h,m,dx){const r=cvs.getBoundingClientRect(),dpr=window.devicePixelRatio||1,CW=Math.max(1,Math.round(r.width*dpr)),CH=Math.max(1,Math.round(r.height*dpr));
 const k=Math.max(1,Math.floor(Math.min(CW*(1-2*m)/w,CH*(1-2*m)/h)));cvs.width=CW;cvs.height=CH;
 const c=cvs.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(s,x,y,w,h,Math.round((CW-w*k)/2+CW*(dx||0)),Math.round((CH-h*k)/2),w*k,h*k)}
// Wardrobe.thing(id, canvas, margin): the thing alone in a canvas that is on the page (her wish in ui/parts/bag.js).
// -> a promise: true when it is drawn, false when the thing has no picture
W.thing=(id,cvs,m)=>thingArt(id).then(s=>{if(!s||!cvs.isConnected||!cvs.getBoundingClientRect().width)return false;fitIn(cvs,s,0,0,s.width,s.height,m||0);return true});

/* ---------- the screen ---------- */
W.open=function(o){o=o||{};return new Promise(res=>{const e=ET(),S=e&&e.S&&e.S(),Lk=L(),UI=window.UI;
 if(!S||!Lk||!UI||!window.Paperdoll||!Paperdoll.ready()){res();return}
 addIcons();Lk.repair(S);S.worn=Array.isArray(S.worn)?S.worn:[];S.owned=Array.isArray(S.owned)?S.owned:[];
 const cos=window.Actors&&Actors.costume&&Actors.costume('her')||'',world=cos?(DATA.LEVEL.closet||'costume'):'';// another world's clothes
 const shop=o.shop&&W.SHOPS[o.shop]?o.shop:null,SH=shop?W.SHOPS[shop]:null;
 const st={tab:o.tab||(o.furniture&&FURN_TAB[o.furniture])||(SH&&SH.tab)||'clothes',dir:'down',sel:0,zone:'grid',trial:null,ask:null,note:'',noteT:0};
 UI.open(true);const box=$('box');box.classList.add('closeup','dressup');
 const root=el('div','dr',box);
 // the mirror
 const mir=el('div','dr-mirror',root),cv=el('canvas','dr-me',mir);cv.setAttribute('aria-label','Mirror: tap to turn');
 const turn=el('div','dr-turn',mir),tl=el('button','et-btn sq dr-tl',turn),tr=el('button','et-btn sq dr-tr',turn);
 tl.setAttribute('aria-label','Turn left');tr.setAttribute('aria-label','Turn right');tl.appendChild(icon('cursor',2));tr.appendChild(icon('cursor',2));
 const side=el('div','dr-side et-panel',root);
 const tabs=el('div','dr-tabs',side);
 const grid=el('div','dr-grid',side);
 // one bar under the cards: the thing's name (or "Buy it for 60?"), her coins, the buttons
 const bar=el('div','dr-bar',side),nm=el('div','dr-name',bar),msg=el('div','dr-msg',bar),coins=el('div','dr-coins',bar),yes=el('button','et-btn red dr-yes',bar,'Yes'),no=el('button','et-btn dr-no',bar,'No'),ok=el('button','et-btn red dr-ok',bar,'OK');ok.dataset.go=1;
 const DIRS=['down','left','up','right'];
 const turnBy=k=>{st.dir=DIRS[(DIRS.indexOf(st.dir)+k+4)%4];if(window.Snd)Snd.beep('tap')};
 tl.onclick=ev=>{ev.stopPropagation();turnBy(1)};tr.onclick=ev=>{ev.stopPropagation();turnBy(-1)};cv.onclick=ev=>{ev.stopPropagation();turnBy(1)};
 // which tabs: a shop shows only the tabs with its goods
 const TABS=world?[{id:'clothes',name:'Clothes',slots:[world]},{id:'things',name:'Things',slots:['things']}].filter(t=>itemsOf(t).length):Lk.TABS.filter(t=>!shop||itemsOf(t).length);
 if(!TABS.some(t=>t.id===st.tab))st.tab=TABS[0].id;
 function itemsOf(t){let list=[];for(const s of t.slots){if(s==='costume')list.push({thing:false,it:{id:'costume',slot:s,name:'My clothes',price:0,sheet:cos}});
   else if(s==='things'&&world)list=list.concat((DATA.ITEMS||[]).filter(it=>it.world===world&&!shop&&S.owned.includes(it.id)).map(it=>({thing:true,it})));
   else if(s==='things'){const D=window.DATA;list=list.concat((D&&D.ITEMS||[]).filter(it=>(!it.old||S.owned.includes(it.id))&&(!shop||it.shop===shop||(shop==='lumi'&&it.price>0&&!it.shop))).map(it=>({thing:true,it})))}
   else list=list.concat(Lk.inSlot(s).filter(it=>!shop||it.shop===shop).map(it=>({thing:false,it})))}return list}
 const tabBtns=TABS.map(t=>{const b=el('button','et-btn dr-tab',tabs);
  b.appendChild(icon('dr-'+(t.id==='clothes'?'dress':t.id==='legs'?'skirt':t.id==='things'?'hat':t.id),2));el('span','',b,t.name);
  b.onclick=ev=>{ev.stopPropagation();st.tab=t.id;st.sel=0;st.zone='grid';st.ask=null;build();if(window.Snd)Snd.beep('tap')};return b});
 // what she sees in the mirror: her look, or the thing she is trying on
 const owns=x=>x.thing?S.owned.includes(x.it.id):x.it.slot==='costume'||Lk.owns(S,x.it.id);
 const wearing=x=>x.thing?S.worn.includes(x.it.id):x.it.slot==='costume'||S.look[x.it.slot]===x.it.id;
 // her whole picture in another world's clothes (one thing, or what she has on)
 const cosSrc=(it,kind)=>'assets/characters/char-'+(it&&it.slot!=='costume'?Lk.costume(S,world,it.id):world==='costume'?cos:Lk.costume(S,world))+'-'+kind+'.png';
 function lookNow(){const l=Object.assign({},S.look);if(st.trial&&!st.trial.thing)l[st.trial.it.slot]=st.trial.it.id;return l}
 function wornNow(){let w=S.worn.slice();if(st.trial&&st.trial.thing){const id=st.trial.it.id,g=GROUPS.find(g=>g.includes(id));if(g)w=w.filter(x=>!g.includes(x));if(!w.includes(id))w.push(id)}return w}
 // the cards
 let cards=[],list=[];
 // A thing is shown alone (thingArt). Clothes, hair and make-up are shown on her: the part of her where they are, the same
 // part for every card in a slot, so the pictures line up, and every one fits wholly inside its part (frame pixels, 48x64,
 // measured from the parts). The picture is then trimmed to her drawn pixels, scaled by a whole number and centred.
 const AREA={hair:[8,0,34,45],hairCol:[8,0,34,45],eyes:[12,2,26,27],lips:[12,2,26,27],cheeks:[12,2,26,27],marks:[12,2,26,27],
  world:[8,0,32,53],top:[9,1,30,57],coat:[9,1,30,57],bottom:[11,30,30,32],socks:[13,47,26,17],shoes:[13,47,26,17]};
 function cardPic(x,cvs){const r=cvs.getBoundingClientRect();if(!r.width||!r.height)return;
  if(x.thing){W.thing(x.it.id,cvs,.12);return}
  if(world){const src=cosSrc(x.it,'talk');cvs.dataset.src=src;load(src).then(im=>{if(im&&cvs.isConnected&&cvs.dataset.src===src)fitIn(cvs,im,...AREA.world,.03,-.04)});return}
  const look=Object.assign({},S.look);look[x.it.slot]=x.it.id;const f=Paperdoll.frame(look,'down','talk');if(!f)return;
  const b=inked(f.getContext('2d'),AREA[x.it.slot]||[0,0,48,64]);fitIn(cvs,f,b[0],b[1],b[2],b[3],.03,b[3]>40?-.04:0)}// (a tall picture stands a little to the left, clear of the price)
 // the cards are redrawn when their size changes (turning the phone, a new window size), so they stay crisp
 // (each row is as tall as a card is wide: the grid alone squeezes the rows to fit the panel)
 let cardSize='';const redraw=()=>{const b=cards[0];if(!b)return;const cw=b.offsetWidth+'px';if(grid.style.gridAutoRows!==cw)grid.style.gridAutoRows=cw;const r=b.getBoundingClientRect(),key=Math.round(r.width*100)+'x'+Math.round(r.height*100)+'@'+(window.devicePixelRatio||1);
  if(key===cardSize)return;cardSize=key;cards.forEach((b,i)=>{try{cardPic(list[i],b.firstChild)}catch(err){}})};
 const RO=window.ResizeObserver?new ResizeObserver(()=>requestAnimationFrame(redraw)):null;if(RO)RO.observe(grid);
 // a soft fade at the bottom of the cards while more are below, so she knows she can scroll down
 const more=()=>{const b=cards[cards.length-1];grid.classList.toggle('dr-more',!!b&&b.getBoundingClientRect().bottom>grid.getBoundingClientRect().bottom+2)};grid.addEventListener('scroll',more,{passive:true});
 function build(){grid.innerHTML='';tabBtns.forEach((b,i)=>{b.classList.toggle('on',TABS[i].id===st.tab);b.setAttribute('aria-pressed',TABS[i].id===st.tab)});
  const t=TABS.find(t=>t.id===st.tab)||TABS[0];list=itemsOf(t);cards=list.map((x,i)=>{const b=el('button','dr-card',grid);b.dataset.id=x.it.id;
   const pc=el('canvas','dr-pic',b);pc.width=pc.height=40;
   if(!owns(x)){b.classList.add('shop');const tag=el('span','dr-price',b);if(x.it.price){tag.appendChild(icon('coin',1));el('span','',tag,String(x.it.price))}else{tag.appendChild(icon('lock',1))}}
   b.onclick=ev=>{ev.stopPropagation();st.sel=i;st.zone='grid';pick(x)};b.setAttribute('aria-label',x.it.name);return b});
  if(st.sel>=cards.length)st.sel=0;grid.scrollTop=0;cardSize='';requestAnimationFrame(()=>{redraw();more()});refresh()}
 function refresh(){cards.forEach((b,i)=>{const x=list[i];b.classList.toggle('on',wearing(x));b.classList.toggle('sel',st.zone==='grid'&&i===st.sel);b.classList.toggle('shop',!owns(x))});
  tabBtns.forEach((b,i)=>b.classList.toggle('sel',st.zone==='tabs'&&TABS[i].id===st.tab));
  coins.textContent='';coins.appendChild(icon('coin',2));el('span','et-num',coins,String(S.coins|0));
  const x=list[st.sel];nm.textContent=st.note&&performance.now()<st.noteT?st.note:(x?x.it.name:'');
  const asking=!!st.ask;yes.style.display=no.style.display=asking?'':'none';msg.style.display=asking?'':'none';nm.style.display=ok.style.display=asking?'none':'';
  if(asking){msg.textContent='';el('span','',msg,'Buy it for ');msg.appendChild(icon('coin',2));el('span','et-num',msg,String(st.ask.it.price));el('span','',msg,'?')}}
 function note(t){st.note=t;st.noteT=performance.now()+2600;refresh();setTimeout(refresh,2700)}
 function pick(x){st.ask=null;const id=x.it.id;if(x.it.slot==='costume'){sayName(x.it.name);refresh();return}
  if(owns(x)){st.trial=null;if(x.thing){W.wearThing(S,id);cardSize=''}else Lk.wear(S,id);if(window.Snd)Snd.beep('tap');sayName(x.it.name);save();refresh();return}
  st.trial=x;sayName(x.it.name);
  if(!x.it.price){note(x.it.prize?'Finish '+x.it.prize+' to win it.':'Not for sale.');return}
  if((S.coins|0)<x.it.price){if(window.Snd)Snd.beep('no');note('You need '+x.it.price+(window.DATA&&DATA.LEVEL&&DATA.LEVEL.money==='shells'?' shells.':' coins.'));return}
  st.ask=x;refresh()}
 function answer(y){const x=st.ask;st.ask=null;if(!x){refresh();return}
  if(y){let paid=false;if(x.thing){if(!S.owned.includes(x.it.id)&&(S.coins|0)>=x.it.price){S.coins-=x.it.price;S.owned.push(x.it.id);W.wearThing(S,x.it.id);if(!S.worn.includes(x.it.id))W.wearThing(S,x.it.id);paid=true}}
   else if(Lk.buy(S,x.it.id)){Lk.wear(S,x.it.id);if(S.look[x.it.slot]!==x.it.id)Lk.wear(S,x.it.id);paid=true}
   if(paid){st.trial=null;if(window.Snd){Snd.beep('star');Snd.say(SH?THANKS[(Math.random()*THANKS.length)|0]:'Thank you!',SH?SH.voice:({tang:'silkcoco',chu:'ladyjin'})[world]||'coco')}save();build();return}}
  st.trial=null;if(window.Snd)Snd.beep('tap');refresh()}
 yes.onclick=ev=>{ev.stopPropagation();answer(true)};no.onclick=ev=>{ev.stopPropagation();answer(false)};
 let done=false,raf=0;const close=()=>{if(done)return;done=true;cancelAnimationFrame(raf);if(RO)RO.disconnect();UI.close();res()};ok.onclick=ev=>{ev.stopPropagation();close()};
 // keys: W A S D or arrows move the gold outline (up from the top row goes to the tabs), E or Enter picks, Esc closes
 const cols=()=>{if(!cards.length)return 1;const t0=cards[0].offsetTop;let n=0;for(const b of cards){if(b.offsetTop!==t0)break;n++}return Math.max(1,n)};
 UI.onKey=k=>{if(st.ask){if(k==='e'||k==='enter'||k==='y'||k===' ')answer(true);else if(k==='escape'||k==='n')answer(false);return true}
  if(k==='escape'){close();return true}
  const m={w:'u',arrowup:'u',s:'d',arrowdown:'d',a:'l',arrowleft:'l',d:'r',arrowright:'r'}[k];
  if(st.zone==='tabs'){const i=TABS.findIndex(t=>t.id===st.tab);
   if(m==='l'||m==='r'){st.tab=TABS[(i+(m==='r'?1:-1)+TABS.length)%TABS.length].id;st.sel=0;build();if(window.Snd)Snd.beep('tap')}
   else if(m==='d'||k==='e'||k==='enter'){st.zone='grid';refresh()}return true}
  if(m){const n=cols();let i=st.sel;if(m==='l')i--;else if(m==='r')i++;else if(m==='d')i+=n;else if(m==='u'){if(i<n){st.zone='tabs';refresh();return true}i-=n}
   st.sel=Math.max(0,Math.min(cards.length-1,i));st.trial=null;refresh();const b=cards[st.sel];if(b&&b.scrollIntoView)b.scrollIntoView({block:'nearest'});const x=list[st.sel];if(x)sayName(x.it.name);return true}
  if(k==='e'||k==='enter'||k===' '){const x=list[st.sel];if(x)pick(x);return true}
  if(k==='q'||k==='r'){turnBy(k==='q'?1:-1);return true}return true};
 // the mirror: her, turning on a tap, blinking now and then
 const c=View.crisp(cv,64,76);
 // Painting a frame costs a little, so the mirror repaints only when something changed.
 let lastKey='';const loop=()=>{if(done)return;if(!cv.isConnected){done=true;if(RO)RO.disconnect();res();return}const wim=world&&View.img(cosSrc(st.trial&&!st.trial.thing?st.trial.it:null,st.dir==='down'?'talk':'walk')),k=JSON.stringify([!!wim,lookNow(),wornNow().map(id=>id+(!world&&!!View.img('assets/characters/wear-'+id+'.png')+(/^(cap|hat|beret)$/.test(id)&&!!View.img('assets/characters/wear-'+id+'-off.png')))),st.dir,cv.clientWidth,cv.clientHeight]);// (again when a worn thing's picture has loaded)
  if(k!==lastKey){lastKey=k;c.fit();
  const look=lookNow(),f=world?null:st.dir==='down'?Paperdoll.frame(look,'down','talk'):Paperdoll.frame(look,st.dir,0);
  c.fillStyle='rgba(40,24,30,.28)';c.fillRect(18,69,28,3);if(wim)c.drawImage(wim,0,st.dir==='down'?0:{left:1,right:2,up:3}[st.dir]*64,48,64,8,8,48,64);if(f){c.save();c.translate(32,71);c.drawImage(window.Actors&&Actors.under?Actors.under(f,wornNow(),'frame',{down:0,left:1,right:2,up:3}[st.dir],0):f,-24,-63,48,64);if(window.Actors)Actors.worn(c,wornNow(),st.dir,0,false);c.restore()}}
  raf=requestAnimationFrame(loop)};
 build();
 // opened from a piece of furniture whose things share a tab (the bag hooks and the hat stand both open Things): start at
 // that furniture's first card and scroll to it (text check, 18 Dec: the bag hooks opened at the glasses, the bags below)
 if(o.furniture){const fi=list.findIndex(x=>x.it&&x.it.furniture===o.furniture);if(fi>0){st.sel=fi;refresh();requestAnimationFrame(()=>{const b=cards[fi];if(b&&b.scrollIntoView)b.scrollIntoView({block:'nearest'});more()})}}
 // opened for one thing (her wish, from the bag): she sees it on in the mirror at once, and "Buy it?" when she has the coins
 if(o.pick){const pi=list.findIndex(x=>x.it&&x.it.id===o.pick),x=list[pi];if(x&&!owns(x)){st.sel=pi;if((S.coins|0)>=x.it.price)pick(x);else{st.trial=x;sayName(x.it.name);refresh()}
  requestAnimationFrame(()=>{const b=cards[pi];if(b&&b.scrollIntoView)b.scrollIntoView({block:'nearest'});more()})}}
 loop();
 if(SH){nm.textContent=SH.hi;if(window.Snd)Snd.say(SH.hi,SH.voice)}
 if(TEST)box.dataset.dress='open'})};

/* ---------- the dress button at the top: open it any time she is walking ---------- */
function addButton(){const tools=document.querySelector('.stage > .tools');if(!tools||$('b-dress'))return;addIcons();
 const b=document.createElement('button');b.id='b-dress';b.className='et-btn sq';b.title='My clothes';b.setAttribute('aria-label','My clothes');
 b.appendChild(icon('dr-dress',2));tools.insertBefore(b,tools.firstChild);
 b.addEventListener('click',ev=>{ev.stopPropagation();const e=ET();if(!e||!window.UI||UI.isOpen||(e.G&&e.G.busy))return;e.run(()=>W.open({}))})}

/* ---------- the shop counters: the barber, the tailor and the shoe shop offer a look ---------- */
const offered={};
function ask(SH){return new Promise(res=>{const UI=window.UI;UI.open(false);UI.el('div',UI.nice?UI.nice(SH.who):SH.who,'nm');UI.el('div',SH.ask,'big');
 const row=UI.el('div','','row');const y=UI.el('button','Yes, please.','et-btn red',row),n=UI.el('button','No, thank you.','et-btn',row);
 y.onclick=ev=>{ev.stopPropagation();UI.close();res(true)};n.onclick=ev=>{ev.stopPropagation();UI.close();res(false)};
 UI.onKey=k=>{if(k==='1'||k==='e'||k==='enter'){UI.close();res(true);return true}if(k==='2'||k==='escape'){UI.close();res(false);return true}return true};
 if(window.Snd)Snd.say(SH.ask,SH.voice)})}
function wrapCounter(){const V=window.Visits;if(!V||V.__dress||!V.counter)return;V.__dress=true;const orig=V.counter;
 V.counter=async function(id){await orig.apply(this,arguments);const SH=W.SHOPS[id];if(!SH||id==='lumi'||TEST)return;
  const e=ET(),S=e&&e.S&&e.S(),day=S?S.day:0;if(offered[id]===day)return;offered[id]=day;
  if(await ask(SH))await W.open({shop:id})}}

function boot(){addButton();wrapCounter();const e=ET(),S=e&&e.S&&e.S();if(S&&L())L().repair(S)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(boot,0));else setTimeout(boot,0);
})();
